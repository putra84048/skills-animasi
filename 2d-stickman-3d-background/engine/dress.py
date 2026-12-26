# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""R0 (e) set dressing: a prop or character appears, disappears or is swapped ONLY while it is out of frame
(or hidden inside a whip's motion blur), so the camera can push in, let the next thing be placed beside the subject,
pull back, and it is simply there.

plan take (or world.json, merged into every take whose time range holds t):
  "dress": [{"t": 31.2, "show": ["sign_today"], "hide": ["sign_3days"]},
            {"t": 40.0, "swap": [["duck_dry", "duck_wet"]]}]
Targets: an actor id (the whole card), a set item key ("use" or "use:id") or id, or a Blender object name / name
prefix (matches "name", "name.001", "name_xyz"); children come along. The first event on a target sets its state
before t (shown at t -> hidden before; hidden at t -> shown before).

Check (build log `[check] dress ...`, the board's red panels and `director.py scan`): at the frame before and the frame
of each switch, every switched object is sampled (bbox centre + 8 corners); a sample inside the frame with a clear line
of sight from the camera is a POP-IN ON SCREEN. A switch while the camera turns faster than WHIP_DEG per frame counts
as hidden in the whip's blur (R0 f) and passes.
"""
import math

import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

WHIP_DEG = 4.0


def _targets(ctx, name):
    if name in ctx.actors:
        ch = ctx.actors[name]
        return [ch.root] + list(ch.root.children_recursive)
    so = getattr(ctx, 'set_objs', {})
    if name in so:
        return list(so[name])
    out = []
    for o in bpy.data.objects:
        n = o.name
        if n == name or n.startswith(name + '.') or n.startswith(name + '_'):
            if not any(c.name == '_tmpl' for c in o.users_collection):
                out.append(o)
    full = set(out)
    for o in out:
        full.update(o.children_recursive)
    return list(full)


def _key(o, f, hidden):
    o.hide_render = o.hide_viewport = hidden
    o.keyframe_insert('hide_render', frame=f)
    o.keyframe_insert('hide_viewport', frame=f)


def _fcurves(o):
    """F-curves of an object's action (Blender 5 layered actions and the old flat ones)."""
    act = o.animation_data.action if o.animation_data else None
    if act is None:
        return []
    try:
        return list(act.fcurves)
    except AttributeError:
        return [fc for L in act.layers for st in L.strips for cb in st.channelbags for fc in cb.fcurves]


def _own_keys(o):
    """(frame, value) keys an object already has on hide_render (a face rig's expression swaps), before dress keys it."""
    for fc in _fcurves(o):
        if fc.data_path == 'hide_render':
            return [(kp.co[0], kp.co[1]) for kp in fc.keyframe_points]
    return []


def _rig_value(keys, f, default):
    v = default
    for k, val in sorted(keys):
        if k <= f + 1e-6:
            v = bool(val)
    return v


def _dress_wins(ctx, own, states):
    """Parts that key their
    own visibility (face swap meshes) kept those keys inside a dress-hidden stretch and showed. While dress says hidden,
    every such part is hidden; at each dress show it gets back the state its own keys give at that frame."""
    for name, keys in own.items():
        o = bpy.data.objects.get(name)
        if o is None or not keys:
            continue
        st = sorted(states[name])
        hid = lambda f: [h for ff, h in st if ff <= f + 1e-6][-1] if any(ff <= f + 1e-6 for ff, _ in st) else False
        for prop in ('hide_render', 'hide_viewport'):
            for fc in _fcurves(o):
                if fc.data_path != prop:
                    continue
                dress_frames = {ff for ff, _ in st}
                for kp in fc.keyframe_points:
                    f = kp.co[0]
                    if f in dress_frames:
                        if not hid(f):                       # a dress show: hand back to the part's own state
                            kp.co[1] = float(_rig_value(keys, f, False))
                    elif hid(f):
                        kp.co[1] = 1.0
                    kp.interpolation = 'CONSTANT'
                fc.update()


def apply(ctx, events):
    ctx.dress_events = []
    first = {}
    own, states = {}, {}
    for ev in sorted(events, key=lambda e: e['t']):
        acts = [(n, False) for n in ev.get('show', [])] + [(n, True) for n in ev.get('hide', [])]
        for a, b in ev.get('swap', []):
            acts += [(a, True), (b, False)]
        for name, hidden in acts:
            objs = _targets(ctx, name)
            if not objs:
                print(f'[dress] WARN no object matches {name!r}')
                continue
            f = round(ev['t'] * 30)
            for o in objs:
                if o.name not in first:
                    first[o.name] = True
                    own[o.name] = _own_keys(o)
                    f0 = min(ctx.fr0 - 30, f - 1)
                    states[o.name] = [(f0, not hidden)]
                    _key(o, f0, not hidden)   # the state before its first switch
                states[o.name].append((f, hidden))
                _key(o, f, hidden)
            ctx.dress_events.append((ev['t'], 'show' if not hidden else 'hide', name, objs))
    _dress_wins(ctx, own, states)


def _cam_turn(ctx, f):
    sc = ctx.scene
    dirs = []
    for ff in (f - 1, f + 1):
        sc.frame_set(ff)
        dirs.append((ctx.cam.matrix_world.to_3x3() @ Vector((0, 0, -1))).normalized())
    return math.degrees(dirs[0].angle(dirs[1], 0.0)) / 2


def _on_screen(ctx, objs, f):
    """Samples of objs that are inside the frame with nothing nearer in the way (objs themselves may be hidden)."""
    sc = ctx.scene
    sc.frame_set(f)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    cam = ctx.cam
    cpos = cam.matrix_world.translation
    hits = 0
    for o in objs:
        if o.type not in ('MESH', 'CURVE', 'FONT', 'SURFACE', 'META'):
            continue
        mw = o.matrix_world
        pts = [mw @ Vector(c) for c in o.bound_box]
        pts.append(sum(pts, Vector()) / 8)
        for p in pts:
            v = world_to_camera_view(sc, cam, p)
            if not (0.0 <= v.x <= 1.0 and 0.0 <= v.y <= 1.0 and v.z > 0):
                continue
            d = p - cpos
            dist = d.length
            ok, loc, n, i, hob, m = sc.ray_cast(dg, cpos, d.normalized(), distance=dist)
            if ok and (loc - cpos).length < dist - max(0.05, 0.02 * dist) and hob not in objs and hob.original not in objs:
                continue                                   # something nearer hides this sample
            hits += 1
    return hits


def issues(ctx):
    out = []
    for t, kind, name, objs in getattr(ctx, 'dress_events', []):
        f = round(t * 30)
        if not (ctx.fr0 <= f <= ctx.fr1):
            continue
        turn = _cam_turn(ctx, f)
        if turn >= WHIP_DEG:
            continue
        n = max(_on_screen(ctx, objs, f - 1), _on_screen(ctx, objs, f))
        if n:
            out.append({'t': round(t, 2), 'kind': 'dress', 'name': name,
                        'why': f'{kind} at {t:.2f}s while ON SCREEN ({n} visible samples, camera turning {turn:.1f} deg/frame): '
                               'switch it while the camera is tight elsewhere or mid-whip (R0 e)'})
    return out


def report(ctx):
    msgs = []
    bad = {(d['t'], d['name']) for d in issues(ctx)}
    for t, kind, name, objs in getattr(ctx, 'dress_events', []):
        if not (ctx.fr0 <= round(t * 30) <= ctx.fr1):
            continue                               # an earlier/later world event: it only sets this take's state
        ok = (round(t, 2), name) not in bad
        msgs.append(f'[check] dress {kind} {name} at {t:.2f}s: ' + ('off screen OK' if ok else 'POP-IN ON SCREEN (R0 e)'))
    return msgs
