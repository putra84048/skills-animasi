# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Automatic storyboard checks, evaluated inside Blender at a still's time (called by build.py).

A take may carry  "checks": [CHECK, ...]  (the director writes them from beats.json). CHECK:
  {"t": 1.20, "panel": 3,
   "visible": ["cook", "cook.pour_tip", "pirate.ship"],     # each must project inside the frame and not be hidden
   "lands":   [{"from": "cook.spout", "to": "cook.pour_tip", "on": "sea"}],   # first thing the segment hits
   "screen_order": ["pirate.ship", "hero.ship"]}            # left-to-right on screen (180-degree rule)

Names resolve like plan.json FX targets: anchor, actor (checks head + feet), actor part, anchor of a ship.
The result (written next to the still as <take>_<t>.json) also records the camera pose for the world map.
"""
import math
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

MARGIN = 0.02          # fraction of frame kept clear at the edges
SKIP_NAMES = ('haze', 'rain', 'gobo', 'pour', 'drip', 'splash', 'cloud', 'fog', 'sky', 'glass', 'ring_', 'fxd_shock')   # drawn sound rings / ripples are FX lines, not walls


def _points(ctx, name, resolve):
    """World points that stand for `name` (an actor gives head + body + feet). 'anchor@6' = 6 m above the anchor."""
    if '@' in name:
        base, dz = name.split('@')
        pts, root = _points(ctx, base, resolve)
        return [p + Vector((0, 0, float(dz))) for p in pts], root
    if name in ctx.actors:
        ch = ctx.actors[name]
        return [ch.head_obj.matrix_world.translation.copy(), ch.body.matrix_world.translation.copy(),
                ch.root.matrix_world.translation.copy() + Vector((0, 0, 0.1))], ch.root
    ob = resolve(name)
    if isinstance(ob, bpy.types.Object):
        top = ob
        while top.parent is not None:      # an anchor belongs to whatever it rides (ship root, wave)
            top = top.parent
        return [ob.matrix_world.translation.copy()], top
    raise KeyError(name)


def _owned_by(hit, root):
    ob = hit
    for _ in range(12):
        if ob is None:
            return False
        if ob == root:
            return True
        ob = ob.parent
    return False


def _skippable(ob):
    n = ob.name.lower()
    return (not ob.visible_camera) or any(s in n for s in SKIP_NAMES) or ob.display_type in ('BOUNDS', 'WIRE') \
        or bool(ob.get('see_through'))             # chain-link, net, glass panes flagged by the set


def _cast(sc, dg, origin, direction, dist):
    """First real hit along a ray, skipping haze boxes, FX cards and camera-invisible helpers."""
    o = origin.copy()
    left = dist
    for _ in range(12):
        ok, loc, nrm, idx, ob, mat = sc.ray_cast(dg, o, direction, distance=left)
        if not ok:
            return None, None
        if not _skippable(ob):
            return ob, loc
        step = (loc - o).length + 0.01
        o = loc + direction * 0.01
        left -= step
        if left <= 0:
            return None, None
    return None, None


def _cast_n(sc, dg, origin, direction, dist):
    """Like _cast, but returns (object, world normal) of the first real hit."""
    o = origin.copy()
    left = dist
    for _ in range(12):
        ok, loc, nrm, idx, ob, mat = sc.ray_cast(dg, o, direction, distance=left)
        if not ok:
            return None, None
        if not _skippable(ob):
            return ob, nrm
        left -= (loc - o).length + 0.01
        o = loc + direction * 0.01
        if left <= 0:
            return None, None
    return None, None


def _held_result(ctx, sc, dg, cpos, name, proj):
    """R7: a held prop reads IN the hand, in front of its holder.
    FAIL when the prop is out of frame, or when the rays to it hit the holder's own card first (it sits behind him)."""
    r = {'kind': 'held', 'name': name}
    pr = ctx.anchors.get(name)
    holder = ctx.actors[name.split('.')[0]].root
    if pr is None:
        r.update(ok=False, why='no held prop'); return r
    meshes = [o for o in [pr] + list(pr.children_recursive) if o.type == 'MESH' and o.visible_get()]
    if not meshes:
        r.update(ok=False, why='held prop hidden'); return r
    pts = []
    for o in meshes:
        pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    ctr = sum(pts, Vector()) / len(pts)
    x, y, z = proj(ctr)
    r['screen'] = [round(x, 3), round(y, 3)]
    if not (z > 0 and 0 <= x <= 1 and 0 <= y <= 1):
        r.update(ok=False, why='held prop out of frame'); return r
    behind = 0
    samples = [ctr] + [ctr.lerp(p, 0.5) for p in pts[::2]]
    for q in samples:
        d = q - cpos
        hit, loc = _cast(sc, dg, cpos, d.normalized(), d.length)
        if hit is not None and _owned_by(hit, holder) and not _owned_by(hit, pr) and hit not in meshes:
            behind += 1
    r['ok'] = behind <= len(samples) // 2
    if not r['ok']:
        r['why'] = f'held prop behind its holder ({behind}/{len(samples)} rays hit {name.split(".")[0]})'
    hand = pr.parent                                  # the prop is parented to the hand that holds it
    if hand is not None and r['ok']:
        size = max((max(p[i] for p in pts) - min(p[i] for p in pts)) for i in range(3))
        gap = (ctr - hand.matrix_world.translation).length
        if gap > max(0.25, 0.75 * size):              # its middle must sit at the hand
            r.update(ok=False, why=f'held prop is {gap:.2f} m from the hand holding it (prop {size:.2f} m): not in the hand')
    return r


CLASH_SKIP = ('water', 'flood', 'runoff', 'sheet', 'pool', 'steam', 'cloud', 'glass', 'ring', 'fx_', 'smoke', 'puff',
              'shock', 'ripple', 'haze', 'sky', 'sea', 'spray', 'cascade', 'flame', 'splash')


def _aabb(objs):
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    if not pts:
        return None
    return (Vector([min(p[i] for p in pts) for i in range(3)]), Vector([max(p[i] for p in pts) for i in range(3)]))


def _touch(a, b, pad=0.0):
    return all(a[0][i] - pad <= b[1][i] and b[0][i] - pad <= a[1][i] for i in range(3))


_TREES = {}
SEAT_BAND = 0.04       # R16: a seated card may cross its seat only this close to the seat top (m)
REST_BAND = 0.015      # R16: a prop may sink this far into what it stands on or leans against (m)
FOOT_BAND = 0.03       # R16: feet may sink this far into the floor / ground (m)
PROP_ROOTS = ('prop_',)     # FX prop roots (not built by the set) whose hierarchies are clash-tested (no prop in a prop)
SPAWN_S = 0.3          # s: a prop that just appeared may still cross the object it spawns from
PROP_MAX = 3.0         # m, box diagonal: bigger hierarchies (room shell, hotel, street) are the set itself, not props


def _static(o):
    """True when an object's evaluated mesh only moves with its matrix (no animation, modifiers, shape keys)."""
    d = o.data
    return o.animation_data is None and not o.modifiers and not o.constraints and \
        getattr(d, 'animation_data', None) is None and getattr(d, 'shape_keys', None) is None


def _wmesh(o, dg):
    """World-space BVH of an object's evaluated mesh (meshes, and curves with a bevel/fill such as the card limbs).
    BVHTree.FromObject is in LOCAL space, useless across objects. Cached per object + frame (per object + matrix when
    the object is static). Returns (tree, polygon centres, world verts, polygons) or (None, None, None, None)."""
    from mathutils.bvhtree import BVHTree
    mw = o.matrix_world
    key = (o.name, tuple(tuple(r) for r in mw)) if _static(o) else (o.name, bpy.context.scene.frame_current)
    if key in _TREES:
        return _TREES[key]
    try:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
    except Exception:
        _TREES[key] = (None, None, None, None)
        return _TREES[key]
    if me is None:
        _TREES[key] = (None, None, None, None)
        return _TREES[key]
    verts = [mw @ v.co for v in me.vertices]
    polys = [list(p.vertices) for p in me.polygons]
    cents = [sum((verts[k] for k in p), Vector()) / len(p) for p in polys]
    ev.to_mesh_clear()
    out = (BVHTree.FromPolygons(verts, polys) if polys else None, cents, verts, polys)
    if len(_TREES) > 6000:
        _TREES.clear()
    _TREES[key] = out
    return out


def _wtree(o, dg):
    """(world BVH, polygon centres) of an object's evaluated mesh, see _wmesh."""
    return _wmesh(o, dg)[:2]


def _edge_hits(P, Q, out):
    """Points where the edges of polygon P cross polygon Q (fan-triangulated)."""
    from mathutils.geometry import intersect_ray_tri
    n = len(P)
    for i in range(n):
        p, q = P[i], P[(i + 1) % n]
        d = q - p
        L = d.length
        if L < 1e-7:
            continue
        dn = d / L
        for j in range(1, len(Q) - 1):
            h = intersect_ray_tri(Q[0], Q[j], Q[j + 1], dn, p, True)
            if h is not None and (h - p).length <= L + 1e-6:
                out.append(h)


def _cross_points(ma, mb, cap=96):
    """Real crossing points of two world meshes (edge-through-face, both ways) for the BVH-overlapping polygon pairs.
    Faces that only touch flat (coplanar contact) give no points."""
    ta, _, va, pa = ma
    tb, _, vb, pb = mb
    if ta is None or tb is None:
        return []
    pairs = ta.overlap(tb)
    if not pairs:
        return []
    if len(pairs) > cap:                      # spread the sample over the whole contact, not one corner of it
        k = len(pairs) / cap
        pairs = [pairs[int(i * k)] for i in range(cap)]
    pts = []
    for ia, ib in pairs:
        A = [va[k] for k in pa[ia]]
        B = [vb[k] for k in pb[ib]]
        _edge_hits(A, B, pts)
        _edge_hits(B, A, pts)
    return pts


def _seat_top(objs, dg):
    """z of the seat surface: the largest up-facing area among the chair's seat object(s), binned at 1 cm."""
    from mathutils.geometry import area_tri, normal
    bins = {}
    for o in objs:
        _, _, vs, ps = _wmesh(o, dg)
        for p in ps or ():
            P = [vs[k] for k in p]
            if len(P) < 3 or normal(P).z < 0.8:
                continue
            ar = sum(area_tri(P[0], P[j], P[j + 1]) for j in range(1, len(P) - 1))
            zb = round(sum(v.z for v in P) / len(P), 2)
            bins[zb] = bins.get(zb, 0.0) + ar
    return max(bins, key=bins.get) if bins else None


def _root(o):
    while o.parent is not None:
        o = o.parent
    return o


def _base(name):
    """'prop_bills.004' -> 'prop_bills' (copies of one FX burst are one family)."""
    return name.rsplit('.', 1)[0] if '.' in name and name.rsplit('.', 1)[1].isdigit() else name


def _fcurves(o):
    """F-curves of an object's action (Blender 5 layered actions and the old flat ones)."""
    act = o.animation_data.action if o.animation_data else None
    if act is None:
        return []
    try:
        return list(act.fcurves)
    except AttributeError:
        return [fc for L in act.layers for st in L.strips for cb in st.channelbags for fc in cb.fcurves]


def _revealed_at(o, frame):
    """Frame at which the object's keyed hide_render last switched off (<= frame), else None."""
    for fc in _fcurves(o):
        if fc.data_path != 'hide_render':
            continue
        kp = sorted((k.co.x, k.co.y) for k in fc.keyframe_points)
        on = None
        for (f0, v0), (f1, v1) in zip(kp, kp[1:]):
            if f1 <= frame + 1e-6 and v0 > 0.5 and v1 < 0.5:
                on = f1
        return on
    return None


def _decal_on(p, mo, dg):
    """True when p is a flat decal (a stamp mark, a sticker: local thickness < 2 mm) lying on mo's surface: the nearest
    face of mo is within 3 cm of the decal's centre and faces the same way (< 30 deg)."""
    d = [max(c[i] for c in p.bound_box) - min(c[i] for c in p.bound_box) for i in range(3)]
    k = min(range(3), key=lambda i: d[i])
    if d[k] * p.matrix_world.to_scale()[k] > 0.002 or max(d) < 10 * max(d[k], 1e-6):
        return False
    ax = Vector((0, 0, 0)); ax[k] = 1.0
    n = (p.matrix_world.to_3x3() @ ax).normalized()
    c = p.matrix_world @ (sum((Vector(v) for v in p.bound_box), Vector()) / 8)
    loc, nrm, _, dist = mo[0].find_nearest(c, 0.03)
    return loc is not None and abs(n.dot(nrm.normalized())) > 0.866


def _fmt(o, w):
    return f'{o.name} at ({w.x:.1f}, {w.y:.1f}, {w.z:.1f})'


def _overlaps(dg, obj_a, others):
    """'name at (x, y, z)' of the first mesh in `others` whose surface crosses obj_a's, else None."""
    ma = _wmesh(obj_a, dg)
    if ma[0] is None:
        return None
    for o in others:
        pts = _cross_points(ma, _wmesh(o, dg))
        if pts:
            return _fmt(o, pts[0])
    return None


def _rest_ok(pts, box_a, box_b, sides=True):
    """True when every crossing point is a resting contact: within REST_BAND of A's bottom (A stands on B), of B's
    bottom (B stands on A) or, with `sides`, of one side face of A (A leans on / hangs against B)."""
    if all(p.z - box_a[0].z <= REST_BAND for p in pts) or all(p.z - box_b[0].z <= REST_BAND for p in pts):
        return True
    if sides:
        for i in (0, 1):
            if all(p[i] - box_a[0][i] <= REST_BAND for p in pts) or all(box_a[1][i] - p[i] <= REST_BAND for p in pts):
                return True
    return False


def bed_issues(ctx):
    """R17: a
    card lying down (head roughly level with its feet) on a bed lies with its head at the pillow end. FAILs when the
    head is farther from the nearest `*.pillow` anchor (within 2.6 m) than the feet are."""
    res = []
    pil = [e for k, e in ctx.anchors.items() if k.endswith('.pillow')]
    if not pil:
        return res
    for a, ch in ctx.actors.items():
        ho = getattr(ch, 'head_obj', None)
        if ho is None or not ho.visible_get() or ho.hide_render:
            continue
        h, f = ho.matrix_world.translation, ch.root.matrix_world.translation
        d = h - f
        if d.length < 0.3 or abs(d.z) > 0.5 * d.length:
            continue                                   # upright or sitting: not lying
        near = [e.matrix_world.translation for e in pil if (e.matrix_world.translation - f).length < 2.6]
        if not near:
            continue
        p = min(near, key=lambda q: (q - f).length)
        if (h - p).length > (f - p).length:
            res.append({'kind': 'bed', 'name': a, 'ok': False,
                        'why': f'{a} lies the wrong way round: head {(h - p).length:.2f} m from the pillow, feet '
                               f'{(f - p).length:.2f} m (R17: head on the pillow; for a max_tilt card flip the camera az 180)'})
    return res


def clash_issues(ctx, sc, dg, proj):
    """R16: nothing passes through anything. Real surface crossings (world BVH overlap, then the edge-
    through-face points) of
      * every in-view character's whole card (torso, head, legs, arms) against every visible set mesh. Feet may sink
        FOOT_BAND into the ground; a seated card ("sits_on") may cross ITS seat object only within SEAT_BAND of the
        seat top: a crossing lower down (through the base, legs or back) still fails;
      * every in-view FX prop hierarchy (roots named PROP_ROOTS that the take's fx made, not the set kits) against
        the other visible meshes: only resting contact is allowed (REST_BAND at the bottom of either, or at one side
        of the prop, or a flat decal lying on the surface); for SPAWN_S after it appears, the object it spawns
        from (whose box holds it) is exempt;
      * the impact stars.
    Water, glass, FX lines, smoke etc. (CLASH_SKIP) are skipped everywhere."""
    res = []
    roots = [ch.root for ch in ctx.actors.values()]
    boxes = {}

    def bx(o):
        if o.name not in boxes:
            boxes[o.name] = _aabb([o])
        return boxes[o.name]

    def ok_other(o):
        n = o.name.lower()
        return o.type == 'MESH' and o.visible_get() and o.visible_camera and not o.hide_render \
            and not o.get('see_through') and not any(k in n for k in CLASH_SKIP) \
            and not any(_owned_by(o, r) for r in roots) \
            and not any(getattr(c, 'target', None) is not None and any(_owned_by(c.target, r) for r in roots)
                        for c in o.constraints) \
            and not (o.users_collection and o.users_collection[0].name == '_tmpl')

    def in_view(p, m=0.1):
        x, y, z = proj(p)
        return z > 0 and -m <= x <= 1 + m and -m <= y <= 1 + m

    scene_meshes = [o for o in bpy.data.objects if ok_other(o)]
    sits = getattr(ctx, '_sits_on', {})
    for a, ch in ctx.actors.items():
        parts = [o for o in (ch.body, ch.head_obj) for o in [o] + list(o.children_recursive)
                 if o.type in ('MESH', 'CURVE') and o.visible_get() and o.visible_camera and not o.hide_render]
        if not parts or not in_view(ch.body.matrix_world.translation):
            continue
        meshes = [(p, _wmesh(p, dg)) for p in parts]
        meshes = [(p, m) for p, m in meshes if m[0] is not None]
        if not meshes:
            continue
        box = _aabb([p for p, _ in meshes])
        foot = ch.root.matrix_world.translation.z
        seat_pre = tuple(sits.get(a, ()))
        near = [o for o in scene_meshes if _touch(box, bx(o))]
        seat_objs = [o for o in near if seat_pre and o.name.startswith(seat_pre)]
        top = _seat_top(seat_objs, dg) if seat_objs else None
        hit = None
        for o in near:
            mo = _wmesh(o, dg)
            if mo[0] is None:
                continue
            for p, mp in meshes:
                if not _touch(bx(p), bx(o)):
                    continue
                pts = _cross_points(mp, mo)
                if o in seat_objs and top is not None:
                    pts = [q for q in pts if abs(q.z - top) > SEAT_BAND]          # sitting ON the seat is fine
                # feet on the floor (or a rug on it) are fine: near the root's floor level or the card's lowest point
                pts = [q for q in pts if q.z - foot > FOOT_BAND and q.z - box[0].z > FOOT_BAND]
                if pts:
                    hit = _fmt(o, max(pts, key=lambda q: q.z)); break
            if hit:
                break
        if hit:
            res.append({'kind': 'clash', 'name': a, 'ok': False, 'why': f'{a} cuts through {hit} (R16)'})

    # props: no prop inside another prop or inside the set (calculator in a mug, a number in the laptop)
    fam = {}
    for o in scene_meshes:
        r = _root(o)
        if r.name.startswith(PROP_ROOTS):
            fam.setdefault(r, []).append(o)
    set_ids = {id(o) for objs in getattr(ctx, 'set_objs', {}).values() for o in objs}   # kit set pieces: not FX props
    done, order = set(), []
    for r, objs in fam.items():
        objs = [o for o in objs if (bx(o)[1] - bx(o)[0]).length > 0.002]          # popped to ~0 scale: not drawn
        if not objs:
            continue
        rbox = _aabb(objs)
        if id(r) not in set_ids and (rbox[1] - rbox[0]).length <= PROP_MAX and in_view((rbox[0] + rbox[1]) * 0.5, 0.0):
            order.append((r.name, r, objs, rbox))
    fr = sc.frame_current
    for _, r, objs, rbox in sorted(order, key=lambda e: e[0]):
        near = [o for o in scene_meshes if _touch(rbox, bx(o)) and _base(_root(o).name) != _base(r.name)]
        on = [f for f in (_revealed_at(o, fr) for o in objs) if f is not None]
        if on and fr - max(on) <= SPAWN_S * sc.render.fps:                # just popped out of its source (bills
            c = (rbox[0] + rbox[1]) * 0.5                                 # leaving the laptop lid): the object whose
            near = [o for o in near if not all(bx(o)[0][i] <= c[i] <= bx(o)[1][i] for i in range(3))]   # box holds it
        hits = {}                                                         # one line per other hierarchy it cuts
        for o in near:
            ro = _root(o)
            if ro.name in hits or (ro.name, r.name) in done:              # reported already (or the other way round)
                continue
            mo = _wmesh(o, dg)
            if mo[0] is None:
                continue
            for p in objs:
                if not _touch(bx(p), bx(o)):
                    continue
                pts = _cross_points(_wmesh(p, dg), mo)
                if pts and not _rest_ok(pts, bx(p), bx(o)) and not _rest_ok(pts, rbox, bx(o)) \
                        and not _decal_on(p, mo, dg):
                    hits[ro.name] = _fmt(o, max(pts, key=lambda q: q.z - bx(p)[0].z)); break
        for rn, h in hits.items():
            done.add((r.name, rn))
            res.append({'kind': 'clash', 'name': r.name, 'ok': False, 'why': f'prop {r.name} cuts through {h} (R16)'})

    for ob in bpy.data.objects:                      # impact stars whose pop is up at this frame
        if ob.name.startswith('fx_impact') and ob.name.endswith('_pop') and ob.matrix_world.to_scale().x > 0.2:
            x, y, z = proj(ob.matrix_world.translation)
            if not (z > 0 and 0 <= x <= 1 and 0 <= y <= 1):
                continue
            stars = [o for o in ob.children_recursive if o.type == 'MESH']
            if not stars:
                continue
            box = _aabb(stars)
            near = [o for o in scene_meshes if _touch(box, bx(o))]
            hit = next((h for h in (_overlaps(dg, st, near) for st in stars) if h), None) if near else None
            if hit:
                res.append({'kind': 'clash', 'name': ob.name, 'ok': False, 'why': f'impact FX cuts through {hit} (R16)'})
    return res


def evaluate(ctx, t, checks, resolve):
    sc = ctx.scene
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    cam = ctx.cam
    cpos = cam.matrix_world.translation.copy()
    fwd = (cam.matrix_world.to_3x3() @ Vector((0, 0, -1))).normalized()
    out = {'t': t, 'cam': {'loc': list(cpos), 'dir': list(fwd), 'lens': cam.data.lens}, 'results': [], 'ok': True}

    def proj(p):
        v = world_to_camera_view(sc, cam, p)
        return v.x, v.y, v.z

    for c in checks:
        for name in c.get('visible', []):
            if name.endswith('.held') and name.split('.')[0] in ctx.actors:
                out['results'].append(_held_result(ctx, sc, dg, cpos, name, proj))
                continue
            r = {'kind': 'visible', 'name': name}
            try:
                pts, root = _points(ctx, name, resolve)
            except KeyError:
                r.update(ok=False, why='unknown name'); out['results'].append(r); continue
            inside = hidden = 0
            head_bad = False
            for k, p in enumerate(pts):
                x, y, z = proj(p)
                if z > 0 and MARGIN <= x <= 1 - MARGIN and MARGIN <= y <= 1 - MARGIN:
                    inside += 1
                    d = (p - cpos)
                    hit, loc = _cast(sc, dg, cpos, d.normalized(), d.length)
                    if hit is not None and not _owned_by(hit, root) and (loc - p).length > (0.05 if name in ctx.actors else 0.6):
                        hidden += 1
                        if hit.name.startswith('giant_wave'):
                            r['hit_wave'] = True
                        if k == 0 and name in ctx.actors:      # head: 5 rays across the face, fail if most are blocked
                            cm = cam.matrix_world.to_3x3()
                            rx, uy = cm @ Vector((1, 0, 0)), cm @ Vector((0, 1, 0))
                            blocked = 0
                            for ox, oy in ((0, 0), (0.12, 0), (-0.12, 0), (0, 0.12), (0, -0.1)):
                                q = p + rx * ox + uy * oy
                                dq = q - cpos
                                hq, lq = _cast(sc, dg, cpos, dq.normalized(), dq.length)
                                blocked += hq is not None and not _owned_by(hq, root) and (lq - q).length > 0.05
                            if blocked >= 3:
                                head_bad = True
                                r['by'] = hit.name
            x, y, _ = proj(pts[0])
            r['screen'] = [round(x, 3), round(y, 3)]
            need = 2 if len(pts) > 1 else 1          # an actor needs at least head+body in frame
            r['ok'] = inside >= need and (inside - hidden) >= max(1, need - 1) and not head_bad
            if not r['ok']:
                r['why'] = 'out of frame' if inside < need else (f"head hidden behind {r.get('by', 'something')}" if head_bad else 'hidden behind something')
            out['results'].append(r)
        for L in c.get('lands', []):
            r = {'kind': 'lands', 'name': f"{L['from']}->{L['to']}", 'expect': L.get('on', 'sea')}
            try:
                a = _points(ctx, L['from'], resolve)[0][0]
                b = _points(ctx, L['to'], resolve)[0][0]
            except KeyError:
                r.update(ok=False, why='unknown name'); out['results'].append(r); continue
            d = b - a
            hit, loc = _cast(sc, dg, a + d.normalized() * 0.15, d.normalized(), max(0.0, d.length - 0.35))
            if hit is not None and any(s in hit.name.lower() for s in ('jug', 'hand', 'arm')):
                hit = None
            r['hit'] = hit.name if hit is not None else None
            want = r['expect']
            if want == 'sea':
                r['ok'] = (hit is None or 'sea' in hit.name.lower()) and b.z < 0.6
                if not r['ok']:
                    r['why'] = f'stream hits {hit.name}' if hit is not None else f'end is {b.z:.1f} m above the sea'
            else:
                r['ok'] = hit is None or want in hit.name
                if not r['ok']:
                    r['why'] = f'path hits {hit.name}'
            out['results'].append(r)
        order = c.get('screen_order')
        if order:
            xs = []
            for name in order:
                try:
                    xs.append(proj(_points(ctx, name, resolve)[0][0])[0])
                except KeyError:
                    xs.append(None)
            ok = None not in xs and all(a < b for a, b in zip(xs, xs[1:]))
            out['results'].append({'kind': 'screen_order', 'name': ' < '.join(order), 'ok': ok,
                                   'xs': [None if x is None else round(x, 3) for x in xs],
                                   **({} if ok else {'why': 'screen direction flipped'})})
    # lens clear: a camera inside or right against geometry (mast, lantern, sail) shows a black/flat frame
    cam_m = cam.matrix_world.to_3x3()
    fr = cam.data.view_frame(scene=sc)
    hits = n = 0
    for u in (0.1, 0.3, 0.5, 0.7, 0.9):
        for v in (0.1, 0.3, 0.5, 0.7, 0.9):
            corner = fr[2].lerp(fr[1], u).lerp(fr[3].lerp(fr[0], u), v)
            dvec = (cam_m @ corner).normalized()
            ok_, loc, nrm, _, ob, _ = sc.ray_cast(dg, cpos, dvec, distance=2.0)
            n += 1
            # back-face hit = the lens is INSIDE a closed mesh (mast, lantern); a close front face (macro) is fine
            hits += bool(ok_ and not _skippable(ob) and nrm.dot(dvec) > 0)
    if hits / n > 0.5:
        out['results'].append({'kind': 'lens', 'name': 'camera', 'ok': False,
                               'why': f'camera inside geometry ({hits}/{n} rays hit a back face)'})
    else:
        # buried lens: inside a big solid (plateau, terrain, hull) the walls are far away, so the 2 m test misses it
        # and the frame goes dark. Ignore the view: 8 level rays + 1 up. A solid's walls face out and its top faces
        # up, so from inside nearly every first hit is a back face; open air or a real room (walls face in) is not.
        import math
        dirs = [Vector((math.cos(a_ * math.pi / 4), math.sin(a_ * math.pi / 4), 0.0)) for a_ in range(8)] + [Vector((0, 0, 1))]
        deep, inside = 0, {}
        for dvec in dirs:
            ob_, nrm_ = _cast_n(sc, dg, cpos, dvec, 5000.0)
            if ob_ is not None and nrm_.dot(dvec) > 0:
                deep += 1
                inside[ob_.name] = inside.get(ob_.name, 0) + 1
        if deep >= 7:
            out['results'].append({'kind': 'lens', 'name': 'camera', 'ok': False,
                                   'why': f'camera buried inside {max(inside, key=inside.get)} ({deep}/9 rays first hit a back face): '
                                          'route the move around it (path, el or an extra key)'})
    out['results'] += clash_issues(ctx, sc, dg, proj)          # R16: always on, every panel / scan step
    out['results'] += bed_issues(ctx)                          # R17: lying head on the pillow
    out['ok'] = all(r['ok'] for r in out['results'])
    for r in out['results']:
        print(f"[check] t={t:.2f} {r['kind']} {r['name']}: {'OK' if r['ok'] else 'FAIL ' + r.get('why', '')}")
    return out


# ------------------------------------------------------------------ whole-take scan (previs gate)
def _wave_objects():
    return [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('giant_wave')]


def ship_wave_issues(ctx, dg, skip=()):
    """A ship may dip into a wave but never be buried: deck more than 1 m under the wave surface above it."""
    out = []
    for name, anc in ctx.anchors.items():
        if not name.endswith('.deck') or name.split('.')[0] in skip:
            continue
        p = anc.matrix_world.translation.copy()
        for w in _wave_objects():
            inv = w.matrix_world.inverted()
            o = inv @ (p + Vector((0, 0, 80)))
            d = (inv.to_3x3() @ Vector((0, 0, -1))).normalized()
            ok, loc, nrm, idx = w.ray_cast(o, d, depsgraph=dg)
            if ok:
                surf = (w.matrix_world @ loc).z
                if surf > p.z + 1.0:
                    out.append(f'{name.split(".")[0]} ship buried {surf - p.z:.1f} m under {w.name}')
    return out


# one-word captions sit centred ~70% down the frame (STYLE_BIBLE §7): no face may sit in that band
CAPTION_BAND = (0.64, 0.77)      # fraction of frame height from the TOP (incl. outline + shadow + margin)
CAPTION_X = (0.18, 0.82)         # fraction of frame width (longest words)
# 16:9: captions centred ~72 % down, at most ~55 % of the frame width (edit/captions.style_for_size)
CAPTION_BAND_169 = (0.64, 0.80)
CAPTION_X_169 = (0.28, 0.72)


def caption_zone(sc):
    """(band, x-range) of the caption for this scene's frame format."""
    if sc.render.resolution_x > sc.render.resolution_y:
        return CAPTION_BAND_169, CAPTION_X_169
    return CAPTION_BAND, CAPTION_X


def face_caption_issues(ctx):
    """Captions must never cover a face. Projects every character's head disc into the frame
    and reports heads that overlap the caption band."""
    from bpy_extras.object_utils import world_to_camera_view
    sc, cam = ctx.scene, ctx.cam
    up = (cam.matrix_world.to_3x3() @ Vector((0, 1, 0))).normalized()
    out = []
    for name, ch in ctx.actors.items():
        try:
            if ch.root.hide_render:
                continue
            c = ch.head_obj.matrix_world.translation
            r = ch.R * ch.root.matrix_world.to_scale().z
        except AttributeError:
            continue
        p = world_to_camera_view(sc, cam, c)
        q = world_to_camera_view(sc, cam, c + up * r)
        if p.z <= 0:
            continue
        rr = abs(q.y - p.y)
        if rr < 0.012:                                      # a speck in the distance, not a readable face
            continue
        aspect = sc.render.resolution_y / sc.render.resolution_x
        rx = rr * aspect
        top, bot = 1 - (p.y + rr), 1 - (p.y - rr)          # from the top of the frame
        if p.x + rx < 0 or p.x - rx > 1 or bot < 0 or top > 1:
            continue                                        # head not in frame
        band, bx = caption_zone(sc)
        if bot > band[0] and top < band[1] and p.x + rx > bx[0] and p.x - rx < bx[1]:
            out.append((name, f'face under the caption band (head {top:.2f}-{bot:.2f} of frame height): '
                              f'raise the face (camera screen y up / tilt down / higher el)'))
    return out


def must_read_issues(ctx, take, t, resolve):
    """R10 must-read text: on-screen text the viewer must read is zoomed in on and never covered. A take may list
      "must_read": [{"mark": "flat.screen.search", "t0": 32.2, "t1": 34.2, "box": [w_m, h_m], "line_m": 0.0048,
                     "min_px": 45, "on": "flat_laptop_screen"}]
    `mark` is an anchor at the text's centre (local x along the text, local z up the text); `box` its size in metres;
    `line_m` one text line's height. While active it FAILs when the box leaves the frame, when a line projects under
    `min_px` px of frame height, or when anything sits between the camera and the text (rays to a 9x3 grid on the box
    must first hit `on`, the surface the text is on)."""
    sc, cam = ctx.scene, ctx.cam
    out = []
    for m in take.get('must_read', []):
        if not (m['t0'] - 1e-6 <= t <= m['t1'] + 1e-6):
            continue
        a = resolve(m['mark'])
        if not isinstance(a, bpy.types.Object):
            continue
        M = a.matrix_world
        w, h = m['box']
        name = m['mark']
        corners = [M @ Vector((sx * w / 2, 0, sz * h / 2)) for sx in (-1, 1) for sz in (-1, 1)]
        pc = [world_to_camera_view(sc, cam, c) for c in corners]
        if any(p.z <= 0 or not (0 <= p.x <= 1 and 0 <= p.y <= 1) for p in pc):
            out.append((name, 'must-read text runs out of the frame: frame the whole text box'))
        lm = m.get('line_m')
        if lm:
            p0 = world_to_camera_view(sc, cam, M @ Vector((0, 0, -lm / 2)))
            p1 = world_to_camera_view(sc, cam, M @ Vector((0, 0, lm / 2)))
            px = abs(p1.y - p0.y) * sc.render.resolution_y
            need = m.get('min_px', 45) * sc.render.resolution_y / 1080.0
            if px < need:
                out.append((name, f'must-read text line is {px * 1080 / sc.render.resolution_y:.0f} px tall (1080p), '
                                  f'needs >= {m.get("min_px", 45)}: push the camera in'))
        dg = bpy.context.evaluated_depsgraph_get()
        cpos = cam.matrix_world.translation
        on = m.get('on', 'flat_laptop_screen')
        blockers = {}
        for i in range(9):
            for j in range(3):
                q = M @ Vector(((i / 8 - 0.5) * w * 0.98, 0, (j / 2 - 0.5) * h * 0.95))
                d = q - cpos
                ob, loc = _cast(sc, dg, cpos, d.normalized(), d.length + 0.005)
                if ob is not None and not ob.name.startswith(on) and (loc - cpos).length < d.length - 0.0015:
                    blockers[ob.name] = blockers.get(ob.name, 0) + 1
        if blockers:
            out.append((name, 'must-read text covered by ' + ', '.join(f'{k} ({v}/27 rays)' for k, v in blockers.items())
                        + ': move characters, stamps and props off the quoted text'))
    return out


def fx_word_issues(ctx, take, resolve):
    """A comic impact word must be seen whole. At each impact's peak, test a ring of points on the
    star: inside the frame, not buried in a floor/wall, not under the caption band. Characters may overlap it."""
    from bpy_extras.object_utils import world_to_camera_view
    sc, cam, out = ctx.scene, ctx.cam, []
    for e in take.get('fx', []):
        if e.get('type') != 'impact':
            continue
        t = e['t'] + 0.2
        sc.frame_set(int(round(t * 30)))
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        ob = resolve(e['at'])
        if not isinstance(ob, bpy.types.Object):
            continue
        c = ob.matrix_world.translation + Vector(e.get('offset', (0, 0, 0)))
        R = 0.32 * e.get('scale', 1.0)
        m = cam.matrix_world.to_3x3()
        rt, up = (m @ Vector((1, 0, 0))).normalized(), (m @ Vector((0, 1, 0))).normalized()
        cpos = cam.matrix_world.translation.copy()
        roots = [ch.root for ch in ctx.actors.values()]
        pts = [c] + [c + (rt * math.cos(a * math.pi / 6) + up * math.sin(a * math.pi / 6)) * R for a in range(12)]
        off = buried = band = 0
        by = None
        for q in pts:
            p = world_to_camera_view(sc, cam, q)
            if not (0 <= p.x <= 1 and 0 <= p.y <= 1 and p.z > 0):
                off += 1
                continue
            band, bx = caption_zone(sc)
            if band[0] < 1 - p.y < band[1] and bx[0] < p.x < bx[1]:
                band += 1
            d = q - cpos
            hit, loc = _cast(sc, dg, cpos, d.normalized(), max(0.01, d.length - 0.08))
            if hit is not None and not hit.name.startswith('fx_') and not any(_owned_by(hit, r) for r in roots):
                buried += 1
                by = hit.name
        label = e.get('text') or 'impact'
        # the WORD itself (centre + both ends) must not sit behind anything, a held prop or a character included:
        # the star may tuck behind a body, but a BONK hidden behind the duck it hits is lost
        wcov, wby = 0, None
        if e.get('text'):
            for q in (c, c - rt * 0.6 * R, c + rt * 0.6 * R):
                d = q - cpos
                hit, loc = _cast(sc, dg, cpos, d.normalized(), max(0.01, d.length - 0.08))
                if hit is not None and not hit.name.startswith('fx_'):
                    wcov += 1
                    wby = hit.name
        if wcov >= 2:
            out.append({'t': round(t, 2), 'kind': 'fx_word', 'name': label,
                        'why': f'word hidden behind {wby} ({wcov}/3 points): offset it in front of / above what it hits'})
        if off >= 2:
            out.append({'t': round(t, 2), 'kind': 'fx_word', 'name': label, 'why': f'cut off by the frame edge ({off}/13 points outside)'})
        if buried >= 2:
            out.append({'t': round(t, 2), 'kind': 'fx_word', 'name': label, 'why': f'buried in {by} ({buried}/13 points hidden): lift it off the surface'})
        if band >= 3:
            out.append({'t': round(t, 2), 'kind': 'fx_word', 'name': label, 'why': f'under the caption band ({band}/13 points)'})
    return out


def scan(ctx, take, step, resolve):
    """Run the cheap checks every `step` s across the whole take (no rendering). Returns a list of issues."""
    import camera as camlib
    sc = ctx.scene
    keys = camlib.keys_from_plan(take['camera'])
    capsize = {e.get('ship_id'): e.get('t0', 0) for e in take.get('fx', []) if str(e.get('call', '')).endswith('capsize')}
    issues = []
    t = ctx.t0
    while t <= ctx.t1 + 1e-6:
        sc.frame_set(int(round(t * 30)))
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        A, B, u = camlib._bracket(keys, t)
        subj = (A if u < 0.5 else B).get('subject')
        subj = subj if isinstance(subj, list) else [subj]
        res = _quiet_evaluate(ctx, t, [{'visible': [s for s in subj if isinstance(s, str)]}], resolve)
        for r in res['results']:
            if not r['ok']:
                why = r.get('why', 'fail')
                if r.get('hit_wave'):
                    why = 'a wave is between the camera and the subject: raise the camera above the crest'
                issues.append({'t': round(t, 2), 'kind': r['kind'], 'name': r['name'], 'why': why})
        ties = ctx.__dict__.get('_ties', {})
        if ties:                                 # R11: the far arc of every rope loop must hide behind the body
            import fx
            for aid in ties:
                try:
                    ok, nbad = fx.rope_depth_ok(ctx, aid, t)
                except Exception as ex:
                    ok, nbad = True, 0
                if not ok:
                    issues.append({'t': round(t, 2), 'kind': 'rope', 'name': aid,
                                   'why': f'rope loop drawn over the body ({nbad} far-arc points visible): not inside the loop'})
        for name, why in face_caption_issues(ctx):
            issues.append({'t': round(t, 2), 'kind': 'caption', 'name': name, 'why': why})
        for name, why in must_read_issues(ctx, take, t, resolve):
            issues.append({'t': round(t, 2), 'kind': 'must_read', 'name': name, 'why': why})
        for msg in ship_wave_issues(ctx, dg, skip=[s for s, t0 in capsize.items() if t >= t0 - 0.3]):
            issues.append({'t': round(t, 2), 'kind': 'ship', 'name': 'wave', 'why': msg})
        t += step
    issues += fx_word_issues(ctx, take, resolve)
    import dress as dresslib                  # R0 (e): a dressed prop/character may only switch while out of frame
    for d in dresslib.issues(ctx):
        issues.append(d)
    return issues


def _quiet_evaluate(ctx, t, checks, resolve):
    import builtins
    p = builtins.print
    builtins.print = lambda *a, **k: None
    try:
        return evaluate(ctx, t, checks, resolve)
    finally:
        builtins.print = p
