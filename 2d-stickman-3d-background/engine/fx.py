# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""2D FX overlay sprites (STYLE_BIBLE §4): splash, sparkles, sweat, steam, motion lines, impact star, lightning
bolt, anger vein, '!' pop, rope ties.

Every effect is a camera-facing card (COPY_ROTATION to ctx.cam) drawn with flat unlit colours (look.flat) and ink
outlines like the characters, animated only with keyframes (scale pops, location, hide_render) — no alpha.

    at     world point (x, y, z) or an Object to follow (COPY_LOCATION, e.g. actor.head_obj or a hand Empty)
    t...   absolute seconds (ctx.F -> frames)
    scale  uniform size multiplier (sizes below are at scale 1, in metres; a head is ~0.42 m wide)

Each function returns the effect's root Empty.
"""
import math, random
import bpy
from mathutils import Vector, Matrix

from props import (Draw, label_text, catmull, rot2, star, teardrop, interp, key_scale, key_loc, key_rotz,
                   key_hide, face_cam, follow, uname, _empty, EPS, SUB, OW)
from cutout import INK, LAYER, _disc, ellipse, bezier2, wobble_circle
from look import flat

WATER, FOAM = '#8fd6ff', '#ffffff'


def _sprite(ctx, at, base, scale=1.0):
    """root (position + camera facing + size) -> returns root. Children are built in root-local XY."""
    root = _empty(uname('fx_' + base))
    follow(root, at)
    face_cam(root, ctx)
    root.scale = (scale, scale, scale)
    return root


def _pop(ob, f0, f_out, peak=1.25, out_len=4, hidden_before=True):
    """Scale pop: EPS -> overshoot -> 1 at f0..f0+6, hold, shrink to EPS over out_len frames ending f_out."""
    keys = []
    if hidden_before:
        keys.append((f0 - 1, EPS))
    keys += [(f0 + 2, peak), (f0 + 4, 0.94), (f0 + 6, 1.0)]
    if f_out is not None:
        keys += [(max(f0 + 7, f_out - out_len), 1.0), (max(f0 + 8, f_out), EPS)]
    key_scale(ob, keys)


# ================================================================== splash

def splash(ctx, at, t, scale=1.0, seed=3):
    """White/light-blue water burst: a crown that shoots up and sinks + droplets flying out and falling (~0.8 s)."""
    rnd = random.Random(seed)
    root = _sprite(ctx, at, 'splash', scale)
    f = ctx.F(t)
    fps = ctx.scene.render.fps
    # crown
    crown = _empty(root.name + '_crown', root)
    tips = [(-0.19, 0.20), (-0.085, 0.33), (0.025, 0.25), (0.13, 0.36), (0.225, 0.17)]
    ctrl = [(-0.30, 0.0), (-0.27, 0.06)]
    for x, h in tips:
        ctrl += [(x - 0.048, h * 0.55), (x - 0.034, h * 0.93), (x, h), (x + 0.034, h * 0.93), (x + 0.048, h * 0.55)]
    ctrl += [(0.30, 0.05), (0.31, 0.0), (0.0, -0.065)]
    pts = catmull(ctrl, n=4, closed=True)
    blobs = [(x + 0.012 * (1 if i % 3 else -1), h + 0.075, 0.024)
             for i, (x, h) in enumerate(tips) if i in (1, 3)]
    d = Draw()
    d.fill(pts, WATER, 0)
    inner = [(x * 0.72 + 0.01, y * 0.70 - 0.005) for x, y in pts]
    d.fill(inner, FOAM, SUB)
    d.stroke(pts, OW * 1.1, INK, 2 * SUB, closed=True)
    for bx, by, br in blobs:
        d.shape(_disc(bx, by, br, 16), WATER, 3 * SUB, ow=OW * 0.8)
    d.build(crown.name + '_d', crown, shadow=False)
    key_scale(crown, [(f - 1, (0.4, EPS, 1)), (f + 3, (1.15, 1.25, 1)), (f + 6, (1.0, 1.0, 1)),
                      (f + 14, (1.08, 0.85, 1)), (f + 22, (0.8, EPS, 1))])
    # droplets: ballistic, tail pointing back along the velocity
    n = 9
    life = 0.75
    g = 5.5
    for i in range(n):
        ang = math.radians(25 + 130 * i / (n - 1) + rnd.uniform(-8, 8))
        sp = rnd.uniform(1.6, 2.4)
        vx, vy = sp * math.cos(ang), sp * math.sin(ang) + 0.4
        r = rnd.uniform(0.018, 0.032)
        dd = Draw()
        tp = teardrop(r, r * 2.3)
        dd.fill(tp, WATER, 0)
        dd.fill(_disc(-r * 0.3, r * 0.25, r * 0.32, 8), FOAM, SUB)
        dd.stroke(tp, OW * 0.7, INK, 2 * SUB, closed=True)
        ob = dd.build(f'{root.name}_drop{i}', root, shadow=False)
        x0, y0 = 0.25 * math.cos(ang) * 0.6, 0.08 + 0.15 * math.sin(ang)
        f_end = f + int(life * fps)
        ob.scale = (EPS,) * 3
        ob.keyframe_insert('scale', frame=f - 1)
        with interp('LINEAR'):
            for k in range(0, int(life * fps) + 1, 2):
                tt = k / fps
                vy_t = vy - g * tt
                ob.location = (x0 + vx * tt * 0.35, y0 + (vy * tt - 0.5 * g * tt * tt) * 0.35, 3 * SUB)
                ob.rotation_euler.z = math.atan2(-vy_t, -vx) + math.pi / 2 + math.pi
                ob.keyframe_insert('location', frame=f + k)
                ob.keyframe_insert('rotation_euler', index=2, frame=f + k)
            key_scale(ob, [(f + 1, 1.0), (f_end - 6, 1.0), (f_end, EPS)])
    return root


# ================================================================== sparkles

def sparkles(ctx, at, t0, t1, scale=1.0, color='#fff6a0', n=6, radius=0.26, seed=5):
    """4-point twinkle stars popping in sequence (each ~0.4 s, spinning 45 deg) between t0 and t1."""
    rnd = random.Random(seed)
    root = _sprite(ctx, at, 'sparkles', scale)
    fps = ctx.scene.render.fps
    gap = 0.12
    life = int(0.42 * fps)
    period = max(n * gap, 0.5)
    for i in range(n):
        a = 2 * math.pi * i / n + rnd.uniform(-0.4, 0.4)
        rr = radius * rnd.uniform(0.35, 1.0)
        s = rnd.uniform(0.7, 1.25)
        st = _empty(f'{root.name}_s{i}', root, (rr * math.cos(a), rr * math.sin(a), (i % 3) * 3 * SUB))
        d = Draw()
        pts = star(0, 0, 0.085 * s, 0.017 * s, 4)
        d.fill(pts, color, 0)
        d.fill(_disc(0, 0, 0.010 * s, 10), '#ffffff', SUB)
        d.stroke(pts, OW * 0.6, INK, 2 * SUB, closed=True)
        d.build(st.name + '_d', st, shadow=False)
        st.scale = (EPS,) * 3
        st.keyframe_insert('scale', frame=ctx.F(t0) - 1)
        ts = t0 + i * gap
        while ts < t1:
            fa = ctx.F(ts)
            key_scale(st, [(fa, EPS), (fa + life // 2, 1.2), (fa + life, EPS)])
            key_rotz(st, [(fa, 0.0), (fa + life, -math.pi / 4)])
            ts += period
    return root


# ================================================================== sweat

def sweat(ctx, at, t, scale=1.0, slide=0.10, hold=0.9):
    """Light-blue sweat drop: pops in at t, slides down `slide` m, shrinks away after `hold` s."""
    root = _sprite(ctx, at, 'sweat', scale)
    f = ctx.F(t)
    fps = ctx.scene.render.fps
    dr = _empty(root.name + '_drop', root)
    d = Draw()
    tp = teardrop(0.030, 0.072, n=18)
    d.fill(tp, '#9ddcff', 0)
    d.fill(rot2(ellipse(-0.012, 0.004, 0.006, 0.013, 10), 0.35, -0.012, 0.004), '#ffffff', SUB)
    d.stroke(tp, OW * 0.75, INK, 2 * SUB, closed=True)
    d.build(dr.name + '_d', dr, shadow=False)
    f_out = f + int(hold * fps)
    _pop(dr, f, f_out, peak=1.3)
    key_loc(dr, [(f + 3, (0, 0, 0)), (f_out, (0, -slide, 0))])
    return root


# ================================================================== steam

def steam(ctx, at, t0, t1, scale=1.0, every=0.22, rise=0.42, life=1.0, seed=7):
    """White puffs rising, swaying and shrinking away (spawned every `every` s between t0 and t1)."""
    rnd = random.Random(seed)
    root = _sprite(ctx, at, 'steam', scale)
    fps = ctx.scene.render.fps
    i = 0
    ts = t0
    while ts < t1:
        fa, fb = ctx.F(ts), ctx.F(ts + life)
        r0 = rnd.uniform(0.050, 0.075)
        k = rnd.choice((4, 5))
        pts = []
        for j in range(48):
            th = 2 * math.pi * j / 48
            rr = r0 * (0.80 + 0.26 * abs(math.sin(k * th / 2 + i)))
            pts.append((rr * math.cos(th), rr * math.sin(th)))
        d = Draw()
        d.fill(pts, '#ffffff', 0)
        d.fill(rot2(ellipse(-r0 * 0.3, r0 * 0.25, r0 * 0.25, r0 * 0.12, 10), 0.6, -r0 * 0.3, r0 * 0.25), '#e9f4ff', SUB)
        d.stroke(pts, OW * 0.65, INK, 2 * SUB, closed=True)
        ob = d.build(f'{root.name}_p{i}', root, shadow=False)
        x0 = rnd.uniform(-0.03, 0.03)
        sway = rnd.uniform(0.03, 0.06) * (1 if i % 2 else -1)
        ob.scale = (EPS,) * 3
        ob.keyframe_insert('scale', frame=fa - 1)
        key_scale(ob, [(fa, 0.3), (fa + (fb - fa) // 2, 1.0), (fb, EPS)])
        with interp('LINEAR'):
            for m in range(0, fb - fa + 1, 3):
                u = m / max(1, fb - fa)
                ob.location = (x0 + sway * math.sin(u * math.pi * 1.5), rise * (1 - (1 - u) ** 1.6), (i % 4) * 3 * SUB)
                ob.keyframe_insert('location', frame=fa + m)
        ts += every
        i += 1
    return root


# ================================================================== motion lines

def motion_lines(ctx, at, t0, t1, direction=(1, 0), scale=1.0, n=5, length=0.5, spread=0.4, seed=11):
    """Speed / wind lines streaking across in `direction` (2D in the camera plane, or a 3D world vector which is
    projected onto the camera plane). Each line grows from a point, streaks, and vanishes; repeats until t1."""
    rnd = random.Random(seed)
    root = _sprite(ctx, at, 'motion', scale)
    if len(direction) == 3:
        m = ctx.cam.rotation_euler.to_matrix()
        dv = Vector(direction)
        dx, dy = dv.dot(m.col[0]), dv.dot(m.col[1])
    else:
        dx, dy = direction
    pv = _empty(root.name + '_dir', root)
    pv.rotation_euler.z = math.atan2(dy, dx)
    fps = ctx.scene.render.fps
    travel = int(0.32 * fps)
    for i in range(n):
        y = -spread / 2 + spread * (i + rnd.uniform(-0.25, 0.25)) / max(1, n - 1)
        L = length * rnd.uniform(0.6, 1.0)
        ln = _empty(f'{root.name}_l{i}', pv, (0, y, (i % 3) * 2 * SUB))
        d = Draw()
        d.stroke([(-L / 2, 0), (L / 2, 0)], 0.030, INK, 0)
        d.stroke([(-L / 2, 0), (L / 2, 0)], 0.015, '#ffffff', SUB)
        d.build(ln.name + '_d', ln, shadow=False)
        ln.scale = (EPS, EPS, 1)
        ln.keyframe_insert('scale', frame=ctx.F(t0) - 1)
        ts = t0 + rnd.uniform(0, 0.3)
        with interp('LINEAR'):
            while ts < t1:
                fa = ctx.F(ts)
                key_loc(ln, [(fa, (-length * 0.9, y, ln.location.z)), (fa + travel, (length * 0.9, y, ln.location.z))])
                key_scale(ln, [(fa, (EPS, EPS, 1)), (fa + travel // 2, (1, 1, 1)), (fa + travel, (EPS, EPS, 1))])
                ts += travel / fps + rnd.uniform(0.05, 0.2)
    return root


# ================================================================== impact star

def impact(ctx, at, t, scale=1.0, text=None, hold=0.45, seed=13, text_col='#ff3b2f'):
    """Comic impact star burst (yellow / white, thick ink), optional word (e.g. 'CLANG') in Arial Black."""
    rnd = random.Random(seed)
    root = _sprite(ctx, at, 'impact', scale)
    f = ctx.F(t)
    fps = ctx.scene.render.fps
    pv = _empty(root.name + '_pop', root)
    jit = [rnd.uniform(0.8, 1.18) for _ in range(24)]
    outer = star(0, 0, 0.32, 0.15, 12, a0=0.13, jitter=jit)
    inner = star(0, 0, 0.19, 0.09, 12, a0=0.13 + 0.12, jitter=jit[5:] + jit[:5])
    d = Draw()
    d.fill(outer, '#ffd23f', 0)
    d.fill(inner, '#ffffff', SUB)
    d.stroke(outer, OW * 1.4, INK, 2 * SUB, closed=True)
    d.build(pv.name + '_d', pv, shadow=False)
    if text:
        sz = 0.17 if len(text) <= 5 else 0.85 / len(text)
        label_text(pv.name + '_tinkO', text, pv, (0, -0.005, 3 * SUB), sz, INK, rot=0.12, offset=sz * 0.07)
        label_text(pv.name + '_txt', text, pv, (0, 0, 5 * SUB), sz, text_col, rot=0.12)
    f_out = f + int(hold * fps)
    key_scale(pv, [(f - 1, EPS), (f + 2, 1.3), (f + 4, 0.92), (f + 6, 1.0), (f_out - 4, 1.04), (f_out, EPS)])
    key_rotz(pv, [(f, -0.08), (f + 6, 0.0)])
    return root


# ================================================================== lightning bolt

def bolt(ctx, at, t, scale=1.0, frames=3):
    """Jagged lightning bolt (~1 m tall at scale 1, emissive so it blooms), visible for `frames` frames."""
    root = _sprite(ctx, at, 'bolt', scale)
    f = ctx.F(t)
    core = [(-0.10, 0.50), (0.12, 0.50), (0.02, 0.13), (0.15, 0.13), (-0.10, -0.50), (-0.02, -0.06), (-0.16, -0.06)]
    glow = [(x * 1.35, y * 1.12) for x, y in core]
    d = Draw()
    d.fill(glow, flat('#9fdcff', strength=2.0), 0)
    d.fill(core, flat('#fffbd0', strength=4.0), SUB)
    d.stroke(core, OW * 1.2, INK, 2 * SUB, closed=True)
    ob = d.build(root.name + '_d', root, shadow=False)
    key_hide([ob], [(f - 1, True), (f, False), (f + frames, True)])
    return root


# ================================================================== anger vein

def anger(ctx, at, t0, t1, scale=1.0, pulse=0.2):
    """Classic red anger-vein cross mark, pulsing every `pulse` s between t0 and t1."""
    root = _sprite(ctx, at, 'anger', scale)
    pv = _empty(root.name + '_pulse', root)
    d = Draw()
    for q in range(4):
        a = q * math.pi / 2
        arc = bezier2((0.022, 0.105), (0.030, 0.030), (0.105, 0.022), 10)
        arc = rot2(arc, a)
        d.stroke(arc, 0.030 + 2 * OW, INK, 0)
    for q in range(4):
        arc = rot2(bezier2((0.022, 0.105), (0.030, 0.030), (0.105, 0.022), 10), q * math.pi / 2)
        d.stroke(arc, 0.030, '#ff2e2e', SUB)
        d.stroke(rot2(bezier2((0.030, 0.085), (0.036, 0.040), (0.060, 0.034), 6), q * math.pi / 2), 0.007, '#ff9a9a', 2 * SUB)
    d.build(pv.name + '_d', pv, shadow=False)
    f0, f1 = ctx.F(t0), ctx.F(t1)
    p = max(2, int(pulse * ctx.scene.render.fps))
    keys = [(f0 - 1, EPS), (f0 + 2, 1.25)]
    f = f0 + 2 + p
    big = False
    while f < f1 - 3:
        keys.append((f, 1.22 if big else 0.95))
        big = not big
        f += p
    keys += [(f1 - 3, 1.0), (f1, EPS)]
    key_scale(pv, keys)
    return root


# ================================================================== exclamation

def exclaim(ctx, at, t, scale=1.0, hold=0.8, color='#ff3b30'):
    """A '!' that pops in with a little hop and shrinks away after `hold` s (~0.26 m tall)."""
    root = _sprite(ctx, at, 'exclaim', scale)
    f = ctx.F(t)
    pv = _empty(root.name + '_pop', root)
    bar = catmull([(-0.038, 0.20), (0.038, 0.20), (0.020, 0.02), (-0.020, 0.02)], n=3, closed=True)
    dot = _disc(0, -0.045, 0.030, 20)
    d = Draw()
    d.shape(bar, color, 0, ow=OW * 1.2)
    d.shape(dot, color, 0, ow=OW * 1.2)
    d.stroke([(-0.016, 0.175), (-0.010, 0.07)], 0.009, '#ffc2bd', 2 * SUB)
    d.build(pv.name + '_d', pv, shadow=False)
    f_out = f + int(hold * ctx.scene.render.fps)
    _pop(pv, f, f_out, peak=1.35)
    key_loc(pv, [(f, (0, -0.03, 0)), (f + 3, (0, 0.04, 0)), (f + 6, (0, 0, 0))])
    key_rotz(pv, [(f, 0.25), (f + 3, -0.12), (f + 6, 0.0)])
    return root


# ================================================================== rope tie

def rope_tie(ctx, actor, t, bands=(0.30, 0.62), tail=(-0.30, 0.0), width=0.026):
    """Rope loops across a Cutout's torso (over the arms), with a knot and an end running off to `tail`
    (local offset from the left edge, e.g. toward the mast). Parented to actor.body; wraps on at t."""
    body = actor.body
    pts = actor.torso_pts
    root = _empty(uname(actor.name + '_ropetie'), body, (0, 0, LAYER * 14))

    def half_w(y):
        xs = [abs(x) for x, py in pts if abs(py - y) < actor.body_h * 0.06]
        return max(xs) if xs else actor.body_w / 2

    d = Draw()
    bh = actor.body_h
    for k, frac in enumerate(bands):
        y = bh * frac
        hw = half_w(y) * 1.10
        for j, dy in enumerate((0.0, -width * 1.05)):
            band = bezier2((-hw, y + dy + 0.012), (0, y + dy - 0.035), (hw, y + dy + 0.012), 14)
            d.rope(band, width, (k * 6 + j * 3) * SUB)
    # knot on the right of the upper band + two short ends
    y = bh * bands[-1] - width * 0.5
    kx = half_w(y) * 0.55
    d.shape(wobble_circle(kx, y, width * 0.95, n=24, amp=0.08), '#c9a26b', 14 * SUB, ow=OW * 0.8)
    for s in (-1, 1):
        d.rope(bezier2((kx, y - 0.01), (kx + s * 0.02, y - 0.05), (kx + s * 0.035, y - 0.085), 6), width * 0.8, 12 * SUB)
    # end running off to the anchor (behind the body)
    if tail:
        y0 = bh * bands[0]
        x0 = -half_w(y0) * 1.05
        d.rope(bezier2((x0, y0), (x0 + tail[0] * 0.5, y0 + tail[1] * 0.5 - 0.02), (x0 + tail[0], y0 + tail[1]), 8),
               width, 0)
    d.build(root.name + '_d', root, shadow=True)
    f = ctx.F(t)
    key_scale(root, [(f - 1, (EPS, 1, 1)), (f + 3, (1.08, 1, 1)), (f + 5, (1, 1, 1))])
    return root


# ================================================================== 3D ropes (tube + ink outline)
# Used where a rope must physically connect two things in the world (swing rope, mast ties, grappling line).
# Flat rope colour (same as rope_tie / props.ROPE) + an inverted-hull ink outline (Solidify shell with flipped
# normals and a back-face-culled ink material), so the tube reads as a 2D inked strand from any angle.

ROPE_COL = '#c9a26b'
_ink_hull = {}


def _rope_ink_mat():
    if 'm' in _ink_hull:
        try:
            _ink_hull['m'].name
            return _ink_hull['m']
        except ReferenceError:        # a new scene (read_factory_settings) freed it
            pass
    m = bpy.data.materials.new('rope_ink_hull')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    from look import hexrgb
    em.inputs['Color'].default_value = hexrgb(INK)
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    m.use_backface_culling = True
    try:
        m.use_backface_culling_shadow = True
    except Exception:
        pass
    _ink_hull['m'] = m
    return m


def rope_curve(name, pts=None, hooks=None, radius=0.022, cyclic=False, parent=None, outline=0.011,
               col=ROPE_COL, order=3, shadow=True):
    """Rope tube. Either static points `pts` (local to `parent`; a bevelled NURBS curve + Solidify ink shell) or
    `hooks`: one Object per point — the rope then passes through those objects' live positions every frame
    (Geometry Nodes: Object Info -> Catmull-Rom curve -> tube + flipped ink shell), so it follows constraints and
    camera-facing cards at render time. Returns the object."""
    if hooks:
        return _rope_gn(name, hooks, radius, outline, col, parent, cyclic, shadow)
    n = len(pts)
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = radius
    cu.bevel_resolution = 2
    cu.use_fill_caps = True
    sp = cu.splines.new('NURBS')
    sp.points.add(n - 1)
    for i in range(n):
        p = tuple(pts[i])
        sp.points[i].co = (p[0], p[1], p[2], 1)
    sp.order_u = min(order, n)
    sp.use_endpoint_u = not cyclic
    sp.use_cyclic_u = cyclic
    sp.resolution_u = 10
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    cu.materials.append(flat(col))
    cu.materials.append(_rope_ink_mat())
    if outline:
        sol = ob.modifiers.new('ink', 'SOLIDIFY')
        sol.thickness = outline
        sol.offset = 1.0
        sol.use_flip_normals = True
        sol.use_rim = False
        sol.material_offset = 1
        sol.use_even_offset = True
    ob.visible_shadow = shadow
    return ob


def _rope_gn(name, objs, radius, outline, col, parent, cyclic, shadow):
    n = len(objs)
    me = bpy.data.meshes.new(name)
    me.from_pydata([(0.0, 0.0, 0.0)] * n, [(i, i + 1) for i in range(n - 1)] + ([(n - 1, 0)] if cyclic else []), [])
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    ng = bpy.data.node_groups.new(name + '_gn', 'GeometryNodeTree')
    ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    N_ = ng.nodes.new
    L_ = ng.links.new
    gi, go = N_('NodeGroupInput'), N_('NodeGroupOutput')
    sw = N_('GeometryNodeIndexSwitch')
    sw.data_type = 'VECTOR'
    while len(sw.index_switch_items) < n:
        sw.index_switch_items.new()
    idx = N_('GeometryNodeInputIndex')
    L_(idx.outputs[0], sw.inputs['Index'])
    for i, o in enumerate(objs):
        oi = N_('GeometryNodeObjectInfo')
        oi.transform_space = 'RELATIVE'
        oi.inputs['Object'].default_value = o
        L_(oi.outputs['Location'], sw.inputs[i + 1])
    sp = N_('GeometryNodeSetPosition')
    L_(gi.outputs[0], sp.inputs['Geometry'])
    L_(sw.outputs[0], sp.inputs['Position'])
    m2c = N_('GeometryNodeMeshToCurve')
    L_(sp.outputs[0], m2c.inputs['Mesh'])
    st = N_('GeometryNodeCurveSplineType')
    st.spline_type = 'CATMULL_ROM'
    L_(m2c.outputs[0], st.inputs['Curve'])
    res = N_('GeometryNodeSetSplineResolution')
    res.inputs['Resolution'].default_value = 8
    L_(st.outputs[0], res.inputs['Geometry'])
    join = N_('GeometryNodeJoinGeometry')

    def tube(r, mat, flip):
        circ = N_('GeometryNodeCurvePrimitiveCircle')
        circ.inputs['Resolution'].default_value = 10
        circ.inputs['Radius'].default_value = r
        c2m = N_('GeometryNodeCurveToMesh')
        L_(res.outputs[0], c2m.inputs['Curve'])
        L_(circ.outputs['Curve'], c2m.inputs['Profile Curve'])
        if 'Fill Caps' in c2m.inputs:
            c2m.inputs['Fill Caps'].default_value = True
        out = c2m.outputs[0]
        if flip:
            ff = N_('GeometryNodeFlipFaces')
            L_(out, ff.inputs['Mesh'])
            out = ff.outputs[0]
        sm = N_('GeometryNodeSetMaterial')
        sm.inputs['Material'].default_value = mat
        L_(out, sm.inputs['Geometry'])
        L_(sm.outputs[0], join.inputs[0])

    tube(radius, flat(col), False)
    if outline:
        tube(radius + outline, _rope_ink_mat(), True)
    L_(join.outputs[0], go.inputs[0])
    md = ob.modifiers.new('rope', 'NODES')
    md.node_group = ng
    me.materials.append(flat(col))
    me.materials.append(_rope_ink_mat())
    ob.visible_shadow = shadow
    return ob


def lerp_empty(name, a, b, u):
    """Empty that sits at lerp(a, b, u) of two objects' world positions (stacked COPY_LOCATION)."""
    e = _empty(name)
    c1 = e.constraints.new('COPY_LOCATION'); c1.target = a
    c2 = e.constraints.new('COPY_LOCATION'); c2.target = b; c2.influence = u
    return e


def rope_between(ctx, name, a, b, n=7, radius=0.022):
    """Rope from object a to object b through n points; the n-2 inner points are lerp Empties each with a child
    '<name>_bow<i>' Empty (world-axis offset, key its location for sag/bow). Returns (curve, [bow empties], [v])."""
    bows, vs, hooks = [], [], [a]
    for i in range(1, n - 1):
        v = i / (n - 1)
        m = lerp_empty(f'{name}_m{i}', a, b, v)
        bw = _empty(f'{name}_bow{i}', m)
        bows.append(bw); vs.append(v); hooks.append(bw)
    hooks.append(b)
    cu = rope_curve(name, hooks=hooks, radius=radius)
    return cu, bows, vs


def _hull2d(pts):
    pts = sorted(set((round(x, 5), round(y, 5)) for x, y in pts))
    if len(pts) < 3:
        return pts

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0:
            up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def _resample_loop(loop, n):
    P = [Vector((x, y)) for x, y in loop]
    P.append(P[0])
    cum = [0.0]
    for a, b in zip(P, P[1:]):
        cum.append(cum[-1] + (b - a).length)
    tot = cum[-1]
    out, j = [], 0
    for k in range(n):
        s = tot * k / n
        while cum[j + 1] < s:
            j += 1
        u = (s - cum[j]) / max(1e-9, cum[j + 1] - cum[j])
        out.append(P[j].lerp(P[j + 1], u))
    return out


def torso_half_w(actor, y):
    """Half-width of a Cutout's torso outline at body-local height y (hip pivot = 0)."""
    pts = actor.torso_pts
    best = 0.0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        if (y1 - y) * (y2 - y) <= 0 and abs(y2 - y1) > 1e-9:
            best = max(best, abs(x1 + (x2 - x1) * (y - y1) / (y2 - y1)))
    return best or actor.body_w / 2




# ------------------------------------------------------------------ tied to a post (live belt loops)
#
# Why live: a Cutout is a card that COPIES THE CAMERA ROTATION and pivots at its feet, so at camera elevation `el` its
# chest leans back by h*sin(el) (~0.5 m at el 28), and on a rolling ship the world-upright card drifts sideways from
# the ship-parented rope by h*sin(roll). A loop fixed in ship space round the actor's FEET therefore sat wholly in
# front of the card at high angles (both arcs drawn over the body). Each loop is now a Geometry-Nodes "belt": the
# convex hull of the post circle and an ellipse that rides two trackers on the card (band centre + band centre one
# unit along the card normal), re-evaluated every frame, so the ellipse is always centred ON the card: near arc in
# front of the body, far arc behind it, for any camera az/el, roll or camera move built after the tie.

def _belt_eval(u, C, N, rp, a, b):
    """Python twin of the belt GN (loop-local 2D). u: unit direction, C: ellipse centre (xy), N: unit card-normal
    (xy). Returns the hull's support point in direction u."""
    R = Vector((-N.y, N.x))
    ur, un = u.dot(R), u.dot(N)
    q = math.sqrt((a * ur) ** 2 + (b * un) ** 2) or 1e-9
    if C.dot(u) + q > rp:
        return C + (R * (a * a * ur) + N * (b * b * un)) / q
    return u * rp


def _belt_gn(name, parent, trk, trk2, rp, a, b, n, seed, radius, outline, col, shadow):
    """One live belt loop (see above). Base mesh = n verts on the unit circle (xy = direction u, z = wiggle)."""
    verts = [(math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n),
              0.006 * math.sin(3 * i * 2 * math.pi / n + seed)) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [(i, (i + 1) % n) for i in range(n)], [])
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    ng = bpy.data.node_groups.new(name + '_gn', 'GeometryNodeTree')
    ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    N_, L_ = ng.nodes.new, ng.links.new
    gi, go = N_('NodeGroupInput'), N_('NodeGroupOutput')

    def vm(op, x, y=None, s=None):
        nd = N_('ShaderNodeVectorMath'); nd.operation = op
        for k, v in enumerate((x, y)):
            if v is None:
                continue
            if isinstance(v, (tuple, list)):
                nd.inputs[k].default_value = v
            else:
                L_(v, nd.inputs[k])
        if s is not None:
            if isinstance(s, (int, float)):
                nd.inputs['Scale'].default_value = s
            else:
                L_(s, nd.inputs['Scale'])
        return nd.outputs['Value'] if op in ('DOT_PRODUCT', 'LENGTH') else nd.outputs['Vector']

    def fm(op, x, y=None):
        nd = N_('ShaderNodeMath'); nd.operation = op
        for k, v in enumerate((x, y)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                nd.inputs[k].default_value = v
            else:
                L_(v, nd.inputs[k])
        return nd.outputs[0]

    def comb(x, y, z):
        nd = N_('ShaderNodeCombineXYZ')
        for k, v in enumerate((x, y, z)):
            if isinstance(v, (int, float)):
                nd.inputs[k].default_value = v
            else:
                L_(v, nd.inputs[k])
        return nd.outputs[0]

    def oinfo(o):
        nd = N_('GeometryNodeObjectInfo'); nd.transform_space = 'RELATIVE'
        nd.inputs['Object'].default_value = o
        return nd.outputs['Location']

    XY = (1.0, 1.0, 0.0)
    pos = N_('GeometryNodeInputPosition').outputs[0]
    sep = N_('ShaderNodeSeparateXYZ'); L_(pos, sep.inputs[0])
    u = vm('MULTIPLY', pos, XY)
    C3 = oinfo(trk)
    sepC = N_('ShaderNodeSeparateXYZ'); L_(C3, sepC.inputs[0])
    C = vm('MULTIPLY', C3, XY)
    Nr = vm('ADD', vm('MULTIPLY', vm('SUBTRACT', oinfo(trk2), C3), XY), (1e-5, 0.0, 0.0))
    Nn = vm('NORMALIZE', Nr)
    R = vm('CROSS_PRODUCT', (0.0, 0.0, 1.0), Nn)
    ur, un = vm('DOT_PRODUCT', u, R), vm('DOT_PRODUCT', u, Nn)
    q = vm('LENGTH', comb(fm('MULTIPLY', ur, a), fm('MULTIPLY', un, b), 0.0))
    off = vm('ADD', vm('SCALE', R, s=fm('MULTIPLY', ur, a * a)), vm('SCALE', Nn, s=fm('MULTIPLY', un, b * b)))
    charp = vm('ADD', C, vm('SCALE', off, s=fm('DIVIDE', 1.0, fm('MAXIMUM', q, 1e-9))))
    postp = vm('SCALE', u, s=rp)
    sC = fm('ADD', vm('DOT_PRODUCT', C, u), q)
    cmp = N_('FunctionNodeCompare'); cmp.data_type = 'FLOAT'; cmp.operation = 'GREATER_THAN'
    L_(sC, cmp.inputs['A']); cmp.inputs['B'].default_value = rp
    sw = N_('GeometryNodeSwitch'); sw.input_type = 'VECTOR'
    L_(cmp.outputs[0], sw.inputs['Switch'])
    L_(postp, sw.inputs['False']); L_(charp, sw.inputs['True'])
    final = vm('ADD', sw.outputs[0], comb(0.0, 0.0, fm('ADD', sepC.outputs['Z'], sep.outputs['Z'])))
    sp = N_('GeometryNodeSetPosition')
    L_(gi.outputs[0], sp.inputs['Geometry']); L_(final, sp.inputs['Position'])
    m2c = N_('GeometryNodeMeshToCurve'); L_(sp.outputs[0], m2c.inputs['Mesh'])
    st = N_('GeometryNodeCurveSplineType'); st.spline_type = 'POLY'    # poly: no Catmull-Rom overshoot at the
    L_(m2c.outputs[0], st.inputs['Curve'])                              # arc -> tangent-line corners
    join = N_('GeometryNodeJoinGeometry')
    for r, mat, flip in ((radius, flat(col), False), (radius + outline, _rope_ink_mat(), True)):
        if r <= radius and flip:
            continue
        circ = N_('GeometryNodeCurvePrimitiveCircle')
        circ.inputs['Resolution'].default_value = 10
        circ.inputs['Radius'].default_value = r
        c2m = N_('GeometryNodeCurveToMesh')
        L_(st.outputs[0], c2m.inputs['Curve']); L_(circ.outputs['Curve'], c2m.inputs['Profile Curve'])
        out = c2m.outputs[0]
        if flip:
            ff = N_('GeometryNodeFlipFaces'); L_(out, ff.inputs['Mesh']); out = ff.outputs[0]
        sm = N_('GeometryNodeSetMaterial'); sm.inputs['Material'].default_value = mat
        L_(out, sm.inputs['Geometry']); L_(sm.outputs[0], join.inputs[0])
    L_(join.outputs[0], go.inputs[0])
    md = ob.modifiers.new('belt', 'NODES')
    md.node_group = ng
    me.materials.append(flat(col)); me.materials.append(_rope_ink_mat())
    ob.visible_shadow = shadow
    return ob


def tie_to(ctx, actor, post, t, post_r=0.3, char_r=None, bands=(0.28, 0.60), width=0.026, wrap=0.2, tight=0.6,
           deep=1.0):
    """Tie a Cutout to a post (mast, rail post, barrel anchor) with two rope loops (waist + chest band) parented to
    the post's parent (the ship root, so the post side rides the roll). Each loop is a live belt (see `_belt_gn`):
    the convex hull of a circle round the post (post_r) and an ellipse centred ON the card's band, re-evaluated every
    frame, so the near arc crosses in front of the body and the far arc is hidden behind it from any camera az/el.
    The ellipse CINCHES the body: across the card its half-width is `tight` x the torso half-width at that band
    (char_r, in m, overrides), so the card pokes out past the rope at the sides; through the card (along its normal)
    its half-depth is `deep` x the torso half-width, so the near arc clears the pinned arms and the far arc sits well
    behind the card. Knot + two ends ride the near arc. Loops wrap on at t (scale out from the post).
    Registers ctx._ties[actor.name] for rope_depth_ok()."""
    sc = ctx.scene
    sc.frame_set(ctx.F(t))
    par = post.parent
    inv = par.matrix_world.inverted() if par is not None else Matrix()
    pp = inv @ post.matrix_world.translation
    s_world = actor.root.matrix_world.to_scale().z
    s_par = par.matrix_world.to_scale().z if par is not None else 1.0
    s = s_world / s_par
    # several characters on one post: nest the loops so they don't z-fight
    reg = ctx.__dict__.setdefault('_tie_count', {})
    k = reg.get(post.name, 0)
    reg[post.name] = k + 1
    pr = post_r + 0.035 * k
    root = _empty(uname(actor.name + '_tieto'), par, (pp.x, pp.y, pp.z))
    loops = []
    for bi, frac in enumerate(bands):
        y = actor.body_h * frac
        hw = torso_half_w(actor, y)
        a = char_r if char_r is not None else tight * hw * s
        b = max(a, deep * hw * s)
        t1 = _empty(f'{root.name}_trk{bi}', actor.body, (0.0, y, 0.0))
        t2 = _empty(f'{root.name}_trkN{bi}', actor.body, (0.0, y, 1.0))
        ob = _belt_gn(f'{root.name}_loop{bi}', root, t1, t2, pr, a, b, 160, bi, width / 2, 0.011, ROPE_COL, True)
        loops.append(dict(obj=ob, trk=t1, trkN=t2, rp=pr, a=a, b=b, n=160))
    # knot on the chest loop's near arc, a little off-centre (away from the post at tie time)
    lp = loops[-1]
    hold = _empty(root.name + '_knotH', root)
    c = hold.constraints.new('COPY_LOCATION'); c.target = lp['trk']
    c = hold.constraints.new('LOCKED_TRACK'); c.target = lp['trkN']; c.track_axis = 'TRACK_Y'; c.lock_axis = 'LOCK_Z'
    bpy.context.view_layer.update()
    side = 1.0
    try:
        hm = hold.matrix_world
        to_post = (post.matrix_world.translation - hm.translation)
        side = -1.0 if to_post.dot(hm.to_3x3() @ Vector((1, 0, 0))) > 0 else 1.0
    except Exception:
        pass
    phi = math.radians(32)
    knot_at = Vector((side * lp['a'] * math.sin(phi), lp['b'] * math.cos(phi), 0.0))
    import bmesh
    me = bpy.data.meshes.new(root.name + '_knot')
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=width * 1.15)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(flat(ROPE_COL)); me.materials.append(_rope_ink_mat())
    kn = bpy.data.objects.new(root.name + '_knot', me)
    sc.collection.objects.link(kn)
    kn.parent = hold
    kn.location = knot_at
    kn.scale = (1.0, 1.0, 0.8)
    sol = kn.modifiers.new('ink', 'SOLIDIFY')
    sol.thickness = 0.011; sol.offset = 1.0; sol.use_flip_normals = True; sol.use_rim = False; sol.material_offset = 1
    dn = Vector((0, 1, 0))
    sd = Vector((1, 0, 0))
    tails = []
    for sgn in (-1, 1):
        tail = [knot_at, knot_at + sd * sgn * 0.02 + Vector((0, 0, -0.08)) + dn * 0.02,
                knot_at + sd * sgn * 0.035 + Vector((0, 0, -0.17)) + dn * 0.03]
        tails.append(rope_curve(f'{root.name}_tail{sgn}', pts=tail, radius=width * 0.42, parent=hold))
    f = ctx.F(t)
    nw = max(3, int(wrap * ctx.scene.render.fps))
    key_scale(root, [(f - 1, (EPS, EPS, 1)), (f + nw, (1.08, 1.08, 1)), (f + nw + 3, (1, 1, 1))])
    ctx.__dict__.setdefault('_ties', {})[actor.name] = dict(actor=actor, root=root, loops=loops, knot=kn, tails=tails,
                                                            t=t)
    return root


# ------------------------------------------------------------------ automatic depth check

def _pt_in_poly(x, y, poly):
    inside = False
    n = len(poly)
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            inside = not inside
    return inside


def tie_loop_points(ctx, actor_id, bi, world=True):
    """Centre line of tie loop `bi` of actor_id at the CURRENT frame (Python twin of the belt GN), world or
    loop-local. A loop entry without trackers (a static rope_curve) returns its spline points."""
    L = ctx._ties[actor_id]['loops'][bi]
    ob = L['obj']
    if 'trk' not in L:
        pts = [Vector(p.co[:3]) for p in ob.data.splines[0].points]
        return [ob.matrix_world @ v for v in pts] if world else pts
    inv = ob.matrix_world.inverted()
    C3 = inv @ L['trk'].matrix_world.translation
    N3 = inv @ L['trkN'].matrix_world.translation - C3
    C = Vector((C3.x, C3.y))
    N = (Vector((N3.x, N3.y)) + Vector((1e-5, 0))).normalized()
    out = []
    for i in range(L['n']):
        th = 2 * math.pi * i / L['n']
        p = _belt_eval(Vector((math.cos(th), math.sin(th))), C, N, L['rp'], L['a'], L['b'])
        v = Vector((p.x, p.y, C3.z))
        out.append(ob.matrix_world @ v if world else v)
    return out


def rope_depth_ok(ctx, actor_id, t, inset=0.85, eps=0.03, see=0.03, verbose=False):
    """Automatic check that a `tied ... to:` character reads as INSIDE its rope loops at time t (seconds).
    Two tests per loop, both in the card's own frame (the card plane through the body pivot, normal = card +z):

    1. Encloses: the loop is convex in its plane, so it encloses the body's centre line iff it crosses the card
       plane exactly twice with the two crossings on opposite sides of the body centre (card-local x < 0 and > 0;
       the far one may lie out along the belt towards the post). A loop that sits wholly in front of / behind the
       card or beside it fails; it then adds the number of its samples that project into the
       torso silhouette (min 1) to n_bad.
    2. Far arc hidden: every centre-line sample more than `eps` (3 cm = rope radius + ink) BEHIND the card plane
       whose camera ray crosses the card inside the torso silhouette (outline shrunk to `inset` about its centre)
       gets a scene.ray_cast from the camera (evaluated depsgraph). BAD = no hit, or the first hit is this tie's
       rope less than `see` (3 cm) in front of the sample along the ray, i.e. the camera sees the far arc itself
       (show-through, layer offsets, a card that is not really between). A hit on the character, the near arc or
       any occluder (mast, other actor) is fine.

    Returns (ok, n_bad); ok = n_bad == 0. verbose=True prints what was tested and each failure. The camera must
    already be keyed at t (call it after camera.animate, e.g. from checks.py at a still/scan time). Actors without
    a `to:` tie -> (True, 0)."""
    ties = ctx.__dict__.get('_ties', {})
    if actor_id not in ties:
        return True, 0
    T = ties[actor_id]
    ch = T['actor']
    sc = ctx.scene
    sc.frame_set(ctx.F(t))
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    cam = ctx.cam.matrix_world.translation.copy()
    rope = {T['root'].name} | {o.name for o in T['root'].children_recursive}
    org = ch.body.matrix_world.translation.copy()
    nrm = (ch.root.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized()
    if nrm.dot(cam - org) < 0:
        nrm = -nrm
    binv = ch.body.matrix_world.inverted()
    tor = ch.torso_pts
    cx = sum(p[0] for p in tor) / len(tor); cy = sum(p[1] for p in tor) / len(tor)
    poly = [(cx + (x - cx) * inset, cy + (y - cy) * inset) for x, y in tor]
    n_bad = n_test = 0
    for bi in range(len(T['loops'])):
        pts = tie_loop_points(ctx, actor_id, bi)
        dep = [(p - org).dot(nrm) for p in pts]
        # 1. encloses the body
        xs = []
        for j in range(len(pts)):
            a, b = dep[j - 1], dep[j]
            if (a > 0) != (b > 0) and a != b:
                c = pts[j - 1].lerp(pts[j], a / (a - b))
                q = binv @ c
                xs.append((q.x, q.y))
        encl = len(xs) == 2 and xs[0][0] * xs[1][0] < 0      # convex loop: C inside <=> crossings straddle it
        # samples that project into the silhouette
        inside = []
        for p, dp in zip(pts, dep):
            d = p - cam
            dist = d.length
            d.normalize()
            den = nrm.dot(d)
            if abs(den) < 1e-6:
                continue
            s_pl = nrm.dot(org - cam) / den
            if s_pl <= 0:
                continue
            q = binv @ (cam + d * s_pl)
            if _pt_in_poly(q.x, q.y, poly):
                inside.append((dist, p, d, q, dp))
        if not encl:
            nb = max(1, len(inside))
            n_bad += nb
            if verbose:
                print(f'   bad: {actor_id} loop{bi} does not enclose the body (card-plane crossings '
                      f'{[(round(x, 3), round(y, 3)) for x, y in xs]}), {len(inside)} samples over the torso')
            continue
        # 2. far arc hidden
        for dist, p, d, q, dp in inside:
            if dp > -eps:
                continue
            n_test += 1
            hit, loc, _n, _i, ob, _m = sc.ray_cast(dg, cam, d, distance=dist + 0.1)
            nm = ob.original.name if (hit and ob is not None) else None
            if hit and not (nm in rope and dist - (loc - cam).length < see):
                continue
            n_bad += 1
            if verbose:
                print(f'   bad: {actor_id} loop{bi} far arc visible at card-local ({q.x:.3f}, {q.y:.3f}), first hit {nm}')
    if verbose:
        print(f'[rope_depth] {actor_id} t={t:.2f}: {len(T["loops"])} loops, tested {n_test} far-arc samples, bad {n_bad}')
    return n_bad == 0, n_bad


# ================================================================== water ripples

def water_ripples(ctx, at, t0, t1, z=None, on_water=False, every=0.9, rings=2, life=1.6, r_max=0.9, width=0.05,
                  seed=41, **kw):
    """Calm rings spreading on a water surface (people standing in the runoff, sound hitting the hero's flooded deck).
    `at`: an Object (actor root, anchor, a surface-riding empty: followed per burst) or a world point.
    on_water=True (for actors): the water surface under it is found once by a ray cast down beside its feet, so the
    rings sit ON the water, not at the shoes. z: fixed surface height instead.
    Uses fx_damage.steel_shockwave with a soft white/aqua line, no ink."""
    import fx_damage
    from mathutils import Vector
    import bpy
    centre = at
    if on_water or z is not None:
        sc = ctx.scene
        keep = sc.frame_current
        sc.frame_set(ctx.F(t0))
        p = at.matrix_world.translation.copy() if isinstance(at, bpy.types.Object) else Vector(at)
        if z is None:
            dg = bpy.context.evaluated_depsgraph_get()
            hit, loc, *_ = sc.ray_cast(dg, p + Vector((0.55, -0.2, 2.5)), Vector((0, 0, -1)), distance=6)
            z = (loc.z if hit else p.z) + 0.02
        sc.frame_set(keep)
        centre = (p.x, p.y, z)
    return fx_damage.steel_shockwave(ctx, centre, t0, t1, every=every, rings=rings, stagger=0.3, life=life,
                                     r0=0.15 * r_max, r_max=r_max, width=width, width_end=width * 0.4,
                                     color='#f6fcff', edge='#9fdcff', emit=0.8, lift=0.0, seed=seed, **kw)
