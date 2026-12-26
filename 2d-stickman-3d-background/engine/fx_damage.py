# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Damage FX for a machine in trouble (script 07 rows 9, 14-15; DIRECTOR_RULES R4 "the loser's machine visibly struggles"):

    smoke_trail      cartoon grey-black puffs pouring from emitters on a MOVING object and trailing behind it
    steel_shockwave  drawn ripple rings spreading across a flat steel deck as the roar hits it

Same look as fx.steam / props.smoke (flat cutout puffs with ink outlines, camera-facing, no alpha) and the launch
site's drawn sound rings (white, a little emission, no ink). Times are absolute seconds (ctx.F -> frames).
Both functions sample animated objects with scene.frame_set, so call them AFTER the moving thing is keyed
(e.g. after launch_site.build). The current frame is restored afterwards.

Object budgets (both use a pool: an object is reused for a later puff/ring once its last one has ended):
    smoke_trail     about emitters * (life / every + 1) puffs on screen at once; capped by max_objects (default 120).
                    4 s burst, 6 emitters, defaults (every 0.10, life 1.8) -> ~240 puffs drawn by ~115 objects
                    (+ 6 shared meshes, 4 materials).
    steel_shockwave rings * (life / every + 1) objects; one burst = `rings` objects (default 4).
"""
import fnmatch
import math
import random

import bpy
from mathutils import Vector

from props import Draw, interp, key_hide, face_cam, uname, _empty, _resolve
from cutout import INK
from look import flat, hexrgb


# ================================================================== shared helpers

def _objects(ctx, spec, root=None):
    """Emitters/centres -> list of Objects or world Vectors. spec: Object, anchor/actor name, object name,
    glob ('smoke_*', matched against bpy.data.objects, optionally only under `root`), world point, or a list of these."""
    if spec is None:
        return []
    if isinstance(spec, (bpy.types.Object, str)) or (isinstance(spec, (tuple, list, Vector)) and len(spec) == 3
                                                    and all(isinstance(c, (int, float)) for c in spec)):
        spec = [spec]
    pool = None
    if root is not None:
        r = _resolve(ctx, root) if not isinstance(root, bpy.types.Object) else root
        pool = [r] + list(r.children_recursive)
    out = []
    for s in spec:
        if isinstance(s, str) and s not in ctx.anchors and s.partition('.')[0] not in ctx.actors:
            cands = pool if pool is not None else list(bpy.data.objects)
            hits = sorted((o for o in cands if fnmatch.fnmatchcase(o.name, s)
                           or fnmatch.fnmatchcase(o.name.split('.')[0], s)), key=lambda o: o.name)
            if not hits:
                raise KeyError(f'no object matches {s!r}' + (f' under {root!r}' if root else ''))
            out += hits
        else:
            out.append(_resolve(ctx, s))
    return out


def _sample(ctx, objs, frames):
    """{frame: [matrix_world per obj]} for animated/parented objects (one frame_set per frame)."""
    sc = ctx.scene
    keep = sc.frame_current
    res = {}
    for f in sorted(set(frames)):
        sc.frame_set(f)
        res[f] = [o.matrix_world.copy() if isinstance(o, bpy.types.Object) else None for o in objs]
    sc.frame_set(keep)
    return res


class _Pool:
    """Greedy object reuse: a slot is free for a new life starting at fa when its last life ended at fb <= fa - 2
    (the hidden frame in between holds the jump, so motion blur never smears a teleport)."""

    def __init__(self, make, cap):
        self.make, self.cap, self.slots = make, cap, []   # slots: [obj, end_frame]

    def get(self, fa, fb):
        for s in self.slots:
            if s[1] <= fa - 2:
                s[1] = fb
                return s[0], False
        if len(self.slots) >= self.cap:
            return None, False
        ob = self.make(len(self.slots))
        self.slots.append([ob, fb])
        return ob, True


def _key(ob, path, frame, value, index=-1):
    if index >= 0:
        getattr(ob, path)[index] = value
    else:
        setattr(ob, path, value)
    ob.keyframe_insert(path, index=index, frame=frame)


# ================================================================== smoke trail

def _objcol_mat(name, mode):
    """Flat (unlit) material whose colour is the OBJECT colour (ob.color, keyframed per puff).
    mode: 'body' = as is, 'lite' = toward white, 'dark' = darker (shadow crescent)."""
    m = bpy.data.materials.get(name)
    if m is not None:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    oi = nt.nodes.new('ShaderNodeObjectInfo')
    src = oi.outputs['Color']
    if mode != 'body':
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MIX' if mode == 'lite' else 'MULTIPLY'
        mix.inputs['Factor'].default_value = 0.30 if mode == 'lite' else 1.0
        nt.links.new(src, mix.inputs[6])
        mix.inputs[7].default_value = (1, 1, 1, 1) if mode == 'lite' else (0.55, 0.55, 0.60, 1)
        src = mix.outputs[2]
    nt.links.new(src, em.inputs['Color'])
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m


def _puff_meshes(n_var, seed, outline):
    """n_var lumpy unit-radius puff meshes (shadow crescent, body, highlight, ink outline), shared by all puffs."""
    rnd = random.Random(seed)
    body, lite, dark = (_objcol_mat('fxd_smoke_' + k, k) for k in ('body', 'lite', 'dark'))
    meshes = []
    for v in range(n_var):
        k = rnd.choice((4, 5, 6, 7))
        ph = rnd.uniform(0, math.pi)
        pts = []
        for j in range(56):
            th = 2 * math.pi * j / 56
            rr = 0.80 + 0.24 * abs(math.sin(k * th / 2 + ph))
            pts.append((rr * math.cos(th), rr * math.sin(th)))
        L = 0.012                                       # layer step in unit space (x puff radius in metres)
        d = Draw()
        d.fill(pts, dark, 0)                                                       # shadow crescent (lower right)
        d.fill([(-0.06 + 0.88 * x, 0.06 + 0.88 * y) for x, y in pts], body, L)    # body
        bx, by, br = -0.30, 0.30, 0.30                                             # highlight blob (upper left)
        d.fill([(bx + br * 1.15 * math.cos(a) * (0.9 + 0.12 * math.sin(3 * a + ph)),
                 by + br * 0.70 * math.sin(a)) for a in [2 * math.pi * j / 20 for j in range(20)]], lite, 2 * L)
        if outline:
            d.stroke(pts, outline, INK, 3 * L, closed=True)
        ob = d.build(f'fxd_puffmesh{v}', None, shadow=False)
        me = ob.data
        bpy.data.objects.remove(ob)
        meshes.append(me)
    return meshes


def smoke_trail(ctx, emitters, t0, t1, every=0.10, life=1.8, size=1.8, grow=2.4, colors=('#1c1c22', '#6e6e78'),
                lighten=0.45, direction=None, speed=6.0, rise=3.0, wind=(0, 0, 0), wobble=0.8, spread=0.5,
                jitter=0.25, spin=0.6, max_objects=120, root=None, outline=0.075, seed=21):
    """Grey-black cartoon smoke pouring from `emitters` and trailing behind them as they move.

    Each puff is born at its emitter's WORLD position at its spawn time (sampled from the animated / parented emitter),
    then lives in world space (not parented), so a moving source leaves a trail. It drifts along the emitter's local
    +Z (or `direction`, a world vector) at `speed` m/s slowing with drag, rises with buoyancy (`rise` m/s, gaining),
    sways sideways by `wobble` m, grows from 0.6*size to grow*size radius, lightens from its dark start toward
    the light end of `colors` (by `lighten`), then shrinks away in the last quarter of its life and hides.

    emitters  Object, name, glob ('smoke_*') or world point, or a list; `root` limits name/glob lookup to one
              object's hierarchy.
    every     seconds between puffs per emitter (x0.75..1.25 jitter by `jitter`); life = seconds per puff.
    size      start radius in metres at full growth = size*grow.
    colors    (darkest, lightest) hex range; each puff picks a shade inside it.
    spread    random spawn offset (m) around the emitter.  max_objects caps the pool (extra puffs are skipped).
    Returns the group Empty (puffs are its children only by name: they are unparented world objects).

        fx_damage.smoke_trail(ctx, 'smoke_*', 57.2, 63.0, root='stack_rival', every=0.08)
    """
    rnd = random.Random(seed)
    E = _objects(ctx, emitters, root)
    if not E:
        raise ValueError('smoke_trail: no emitters')
    G = _empty(uname('fxd_smoke'))
    meshes = _puff_meshes(6, seed, outline)
    fps = ctx.scene.render.fps
    lo, hi = Vector(hexrgb(colors[0])[:3]), Vector(hexrgb(colors[1])[:3])

    # spawn schedule per emitter (phase-offset so emitters don't puff in sync)
    spawns = []                                   # (frame, emitter index)
    for ei in range(len(E)):
        ts = t0 + rnd.uniform(0, every)
        while ts < t1:
            spawns.append((ctx.F(ts), ei))
            ts += every * rnd.uniform(1 - jitter, 1 + jitter)
    spawns.sort()
    M = _sample(ctx, E, [f for f, _ in spawns])

    def make(i):
        ob = bpy.data.objects.new(f'{G.name}_p{i}', meshes[i % len(meshes)])
        ctx.scene.collection.objects.link(ob)
        ob.visible_shadow = False
        c = face_cam(ob, ctx)
        c.mix_mode = 'BEFORE'                     # own rotation_euler.z spins the puff in the camera plane
        ob['fx_group'] = G.name
        ob.hide_render = True
        ob.keyframe_insert('hide_render', frame=ctx.fr0 - 30)
        return ob

    pool = _Pool(make, max_objects)
    n_puffs = skipped = 0
    up = Vector((0, 0, 1))
    wv = Vector(wind)
    for k, (fa, ei) in enumerate(spawns):
        L = life * rnd.uniform(0.85, 1.15)
        fb = fa + max(4, int(L * fps))
        ob, _ = pool.get(fa, fb)
        if ob is None:
            skipped += 1
            continue
        n_puffs += 1
        mw = M[fa][ei]
        if mw is None:
            p0, dz = Vector(E[ei]), Vector(direction or (0, 0, 1)).normalized()
        else:
            p0 = mw.translation.copy()
            dz = Vector(direction).normalized() if direction else (mw.to_3x3() @ Vector((0, 0, 1))).normalized()
        side = dz.cross(up)
        if side.length < 1e-3:
            side = Vector((1, 0, 0))
        side.normalize()
        p0 = p0 + side * rnd.uniform(-spread, spread) + dz.cross(side) * rnd.uniform(-spread, spread) * 0.5
        sp = speed * rnd.uniform(0.75, 1.25)
        wob = wobble * rnd.uniform(0.5, 1.0) * (1 if k % 2 else -1)
        r_end = size * grow * rnd.uniform(0.8, 1.2)
        shade = rnd.uniform(0.0, 1.0)
        c0 = lo.lerp(hi, shade * 0.6)                  # dark when fresh ...
        c1 = c0.lerp(hi, lighten)                      # ... greys out as it ages
        a0, da = rnd.uniform(0, 2 * math.pi), spin * rnd.uniform(-1, 1)
        span = fb - fa
        T = span / fps
        with interp('LINEAR'):
            # hidden frame before birth: jump to the spawn pose (keeps motion blur clean on reused objects)
            _key(ob, 'location', fa - 1, p0)
            _key(ob, 'scale', fa - 1, (size * 0.6,) * 3)
            for m in list(range(0, span, 2)) + [span]:
                u = m / span
                drag = 1 - (1 - u) ** 2.2
                pos = (p0 + dz * (sp * T * 0.55 * drag) + up * (rise * T * u ** 1.5) + wv * (T * u)
                       + side * (wob * math.sin(u * math.pi * 1.3)))
                g = 1 - (1 - min(1.0, u / 0.7)) ** 2
                r = size * 0.6 + (r_end - size * 0.6) * g
                if u > 0.75:
                    r *= 1 - 0.7 * ((u - 0.75) / 0.25) ** 1.5
                _key(ob, 'location', fa + m, pos)
                _key(ob, 'scale', fa + m, (r, r, r))
                _key(ob, 'rotation_euler', fa + m, a0 + da * u * T, index=2)
            for m, u in ((-1, 0.0), (0, 0.0), (span // 2, 0.5), (span, 1.0)):
                c = c0.lerp(c1, u)
                _key(ob, 'color', fa + m, (c.x, c.y, c.z, 1.0))
        key_hide([ob], [(fa - 1, True), (fa, False), (fb, True)])
    G['puffs'] = n_puffs
    G['objects'] = len(pool.slots)
    print(f'[fx_damage.smoke_trail] {len(E)} emitters, {n_puffs} puffs, {len(pool.slots)} objects'
          + (f', {skipped} skipped (max_objects={max_objects})' if skipped else ''))
    return G


# ================================================================== steel shockwave

def _ring_mat(color, emit):
    name = f'fxd_ring_{color}_{emit}'
    m = bpy.data.materials.get(name)
    if m is not None:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexrgb(color)
    b.inputs['Roughness'].default_value = 0.4
    b.inputs['Emission Color'].default_value = hexrgb(color)
    b.inputs['Emission Strength'].default_value = emit
    return m


def _ring_mesh(name, r0, r1, w0, w1, mats, seg=128, wob=0.018, seed=0):
    """Flat drawn ring in local XY: a white core band plus a thin pale-cyan outer edge line. Shape key 'grow'
    moves it from radius r0 (core width w0) to r1 (core width w1), so the line width does not scale with the radius.
    A small hand-drawn wobble in the radius."""
    rnd = random.Random(seed)
    k, ph = rnd.choice((3, 4, 5)), rnd.uniform(0, 6.3)
    me = bpy.data.meshes.new(name)

    def bands(R, w):
        # (inner, outer, material) radii; edge line sits just outside the core with a small gap
        return [(R - w / 2, R + w / 2, 0), (R + w / 2 + 0.45 * w, R + w / 2 + 0.8 * w, 1)]

    verts, faces, fm = [], [], []
    for (a, b, mi) in bands(r0, w0):
        base = len(verts)
        for j in range(seg):
            th = 2 * math.pi * j / seg
            q = 1 + wob * math.sin(k * th + ph)
            verts += [(a * q * math.cos(th), a * q * math.sin(th), 0.0), (b * q * math.cos(th), b * q * math.sin(th), 0.0)]
        for j in range(seg):
            i0, i1 = base + 2 * j, base + 2 * ((j + 1) % seg)
            faces.append((i0, i1, i1 + 1, i0 + 1))
            fm.append(mi)
    me.from_pydata(verts, [], faces)
    for m in mats:
        me.materials.append(m)
    for p, mi in zip(me.polygons, fm):
        p.material_index = mi
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.shape_key_add(name='Basis')
    sk = ob.shape_key_add(name='grow')
    vi = 0
    for (a, b, mi) in bands(r1, w1):
        for j in range(seg):
            th = 2 * math.pi * j / seg
            q = 1 + wob * math.sin(k * th + ph)
            sk.data[vi].co = (a * q * math.cos(th), a * q * math.sin(th), 0.0)
            sk.data[vi + 1].co = (b * q * math.cos(th), b * q * math.sin(th), 0.0)
            vi += 2
    return ob, sk


def steel_shockwave(ctx, center, t0, t1=None, every=0.7, rings=4, stagger=0.15, life=0.9, r0=1.0, r_max=16.0,
                    width=0.6, width_end=0.22, color='#ffffff', edge='#8fe6ff', emit=1.6, normal=(0, 0, 1),
                    lift=0.06, spin=0.0, seed=31):
    """Drawn shockwave ripples spreading across a flat steel deck as the roar hits it.

    One burst = `rings` concentric flat rings (white core line + thin pale-cyan edge line, a little emission, like the
    launch site's sound rings) laid on the deck plane `lift` m above it, born `stagger` s apart, each racing from r0 to
    r_max m (fast, then slowing) over `life` s while its line thins from `width` to `width_end` m, then hiding.
    With t1 a new burst starts every `every` s in [t0, t1).

    center  world point, anchor / actor name, Object (its world position is sampled at each burst; a juddering deck
            is followed), or an object name.
    normal  deck normal (world); default flat ground. spin = degrees the ring set turns per burst (variety).
    Returns the group Empty.

        fx_damage.steel_shockwave(ctx, (72, 0, 29.65), 56.0, 59.0, every=0.6, r_max=18)
    """
    rnd = random.Random(seed)
    C = _objects(ctx, center)[0]
    G = _empty(uname('fxd_shock'))
    fps = ctx.scene.render.fps
    bursts = []
    t = t0
    while True:
        bursts.append(t)
        t += every
        if t1 is None or t >= t1:
            break
    frames = [ctx.F(b) for b in bursts]
    M = _sample(ctx, [C], frames) if isinstance(C, bpy.types.Object) else None
    nq = Vector(normal).normalized().to_track_quat('Z', 'Y')
    mats = [_ring_mat(color, emit), _ring_mat(edge, emit * 0.8)]

    def make(i):
        ob, sk = _ring_mesh(f'{G.name}_r{i}', r0, r_max, width, width_end, mats, seed=seed + i)
        ob.visible_shadow = False
        ob['fx_group'] = G.name
        ob.hide_render = True
        ob.keyframe_insert('hide_render', frame=ctx.fr0 - 30)
        return ob

    pool = _Pool(make, 10 ** 6)
    n = 0
    for bi, (tb, fb0) in enumerate(zip(bursts, frames)):
        c = M[fb0][0].translation.copy() if M else Vector(C)
        c = c + (nq @ Vector((0, 0, lift)))
        for j in range(rings):
            fa = ctx.F(tb + j * stagger)
            L = life * (1 - 0.08 * j)
            fe = fa + max(4, int(L * fps))
            ob, _ = pool.get(fa, fe)
            n += 1
            sk = ob.data.shape_keys.key_blocks['grow']
            rot = nq.to_euler()
            rot.rotate_axis('Z', math.radians(spin * bi + rnd.uniform(-20, 20)))
            with interp('LINEAR'):
                for f in (fa - 1, fa):
                    _key(ob, 'location', f, c)
                    _key(ob, 'rotation_euler', f, rot)
                span = fe - fa
                sk.value = 0.0
                sk.keyframe_insert('value', frame=fa - 1)
                for m in list(range(0, span, 2)) + [span]:
                    u = m / span
                    sk.value = 1 - (1 - u) ** 2.4          # shock: fast, then slowing
                    sk.keyframe_insert('value', frame=fa + m)
            key_hide([ob], [(fa - 1, True), (fa, False), (fe, True)])
    G['rings'] = n
    G['objects'] = len(pool.slots)
    print(f'[fx_damage.steel_shockwave] {len(bursts)} bursts, {n} rings, {len(pool.slots)} objects')
    return G
