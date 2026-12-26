# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Chunky 1940s twin-engine bomber: olive drab, high wing, glass nose, twin fins, a rear ramp and belly doors.

    build(ctx, id='bomber', at=(x, y, z), heading=0, path=None, gear=True, ramp=False, doors_open=None, prop_spin=True,
          gags=())

id           name prefix of the objects and anchors.
at, heading  fixed placement when `path` is absent: z is the height of the wheels' contact point (ground = 0).
             heading in degrees; 0 = nose toward +Y (camera az 0 sees the tail), +90 = nose toward -X.
path         [[t, x, y, z], ...] flies along it (linear between keys); `heading` still sets the fixed nose direction unless
             heading is None (then the nose follows the path in plan view).
gear         False retracts the wheels (flying).
ramp         True: rear ramp lowered to the ground, the cargo hold showing behind it.
doors_open   t: the two belly doors swing open at t; None stays shut.
prop_spin    False stops the propellers.
gags         accepted for parity with the other sets; this one has none.

About 22 m span, 16 m long. Everything hangs off the root Empty `<id>_root`; wheels contact z = 0 in its local space.
Anchors: <id>.body 10 | <id>.belly 4 (centre of the bay, on the underside) | <id>.ramp 3 (top surface of the lowered ramp,
half way up) | <id>.ramp_top 2 (cargo floor just inside the ramp). All ride the path.
"""
import math

import bmesh
import bpy
from mathutils import Vector

import core
import look
from look import hexrgb
from sets.parts import MB, metal, glass_mat

Z_C = 3.15                                 # fuselage centreline height above the wheels' contact point
FLOOR = Z_C - 1.3                          # top of the cargo floor (the ramp hinges here)
N = 40                                     # points around the fuselage hoop
RAMP_LEN = 4.6


def _panel_paint():
    """Olive drab with panel lines, chalky fade and scuffs (object space, metres)."""
    m = bpy.data.materials.new('plane_olive')
    m.use_nodes = True
    nt = m.node_tree
    N_, L = nt.nodes, nt.links
    b = N_['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.62
    b.inputs['Specular IOR Level'].default_value = 0.35
    tc = N_.new('ShaderNodeTexCoord')
    nz = N_.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 0.8
    nz.inputs['Detail'].default_value = 5
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    mix = N_.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs[6].default_value = hexrgb('#4f5a30')
    mix.inputs[7].default_value = hexrgb('#6a7446')
    L.new(nz.outputs['Fac'], mix.inputs[0])
    # panel lines along Y every 1.6 m, plus hoops
    sep = N_.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Object'], sep.inputs[0])
    def lines(axis, period, width):
        d = N_.new('ShaderNodeMath'); d.operation = 'MULTIPLY'; d.inputs[1].default_value = 1.0 / period
        L.new(sep.outputs[axis], d.inputs[0])
        f = N_.new('ShaderNodeMath'); f.operation = 'FRACT'
        L.new(d.outputs[0], f.inputs[0])
        lt = N_.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = width
        L.new(f.outputs[0], lt.inputs[0])
        return lt
    a = lines('Y', 1.6, 0.012)
    c = lines('Z', 1.15, 0.016)
    mx = N_.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'
    L.new(a.outputs[0], mx.inputs[0])
    L.new(c.outputs[0], mx.inputs[1])
    lm = N_.new('ShaderNodeMix'); lm.data_type = 'RGBA'
    lm.inputs[7].default_value = hexrgb('#2e3419')
    L.new(mx.outputs[0], lm.inputs[0])
    L.new(mix.outputs[2], lm.inputs[6])
    L.new(lm.outputs[2], b.inputs['Base Color'])
    return m


# ------------------------------------------------------------------ fuselage shape
STATIONS = [            # y, half-width, centre z offset, half-height (nose at +Y)
    (8.05, 0.04, -0.28, 0.04), (7.85, 0.5, -0.26, 0.46), (7.45, 0.95, -0.2, 0.92), (6.7, 1.3, -0.1, 1.3), (5.5, 1.52, 0.0, 1.58),
    (3.5, 1.6, 0.0, 1.72), (1.0, 1.62, 0.0, 1.75), (-1.5, 1.6, 0.0, 1.72), (-3.5, 1.48, 0.12, 1.55), (-5.2, 1.18, 0.34, 1.2),
    (-6.8, 0.82, 0.62, 0.8), (-8.0, 0.42, 0.86, 0.44), (-8.6, 0.06, 0.95, 0.08),
]


def _section(y):
    S = STATIONS
    if y >= S[0][0]:
        return S[0][1:]
    if y <= S[-1][0]:
        return S[-1][1:]
    for a, b in zip(S, S[1:]):
        if a[0] >= y >= b[0]:
            u = (a[0] - y) / (a[0] - b[0])
            u = u * u * (3 - 2 * u) * 0.25 + u * 0.75
            return tuple(a[i] + (b[i] - a[i]) * u for i in (1, 2, 3))
    return S[-1][1:]


def hull_point(y, phi, lift=0.0):
    """Point on the skin. phi = angle round the hoop: 0 = +X side, 90 deg = top, -90 deg = belly."""
    hw, oz, hh = _section(y)
    c, s = math.cos(phi), math.sin(phi)
    x = math.copysign(abs(c) ** 0.72, c)
    z = math.copysign(abs(s) ** 0.82, s)
    return Vector((x * (hw + lift), y, Z_C + oz + z * (hh + lift)))


BAY = dict(y0=-0.2, y1=3.4, phi=math.radians(46))         # belly doors (centre on phi = -90 deg)
RAMP = dict(y0=-6.35, y1=-3.15, phi=math.radians(56))     # rear ramp opening


def _skin(mb, olive, dark, ribs_mat, with_ramp):
    """Fuselage skin with real holes at the bay (always) and the ramp (when lowered), and a dark inner liner behind them.
    The liner is cut at the holes too, so the hold reads as a real empty space."""
    ys = []
    y, ny = STATIONS[0][0], 64
    y_end = STATIONS[-1][0]
    for k in range(ny + 1):
        ys.append(y + (y_end - y) * k / ny)
    ys += [BAY['y0'], BAY['y1'], RAMP['y0'], RAMP['y1']]
    ys = sorted(set(round(v, 5) for v in ys), reverse=True)
    def near(y):
        return (BAY['y0'] - 0.2 <= y <= BAY['y1'] + 0.2) or (RAMP['y0'] - 0.2 <= y <= RAMP['y1'] + 0.2)
    V = [[mb.bm.verts.new(hull_point(yv, 2 * math.pi * i / N)) for i in range(N)] for yv in ys]
    idx = mb.mi(olive)
    def hole(y_mid, phi_mid):
        d = (phi_mid + math.pi / 2)
        d = (d + math.pi) % (2 * math.pi) - math.pi
        for cut in ((BAY, RAMP) if with_ramp else (BAY,)):
            if cut['y0'] <= y_mid <= cut['y1'] and abs(d) < cut['phi']:
                return True
        return False
    for b in range(len(ys) - 1):
        ymid = (ys[b] + ys[b + 1]) / 2
        for i in range(N):
            phi = 2 * math.pi * (i + 0.5) / N
            if hole(ymid, phi):
                continue
            f = mb.bm.faces.new((V[b][i], V[b][(i + 1) % N], V[b + 1][(i + 1) % N], V[b + 1][i]))
            f.material_index = idx
            f.smooth = True
    # caps
    mb.bm.faces.new(V[0]).material_index = idx
    mb.bm.faces.new(list(reversed(V[-1]))).material_index = idx
    # dark inner liner, ribs and a cargo floor visible through the openings
    lv = [yv for yv in ys if yv <= 4.2 and yv >= -6.9]
    W = [[mb.bm.verts.new(hull_point(yv, 2 * math.pi * i / N, lift=-0.1)) for i in range(N)] for yv in lv]
    di = mb.mi(dark)
    for b in range(len(lv) - 1):
        ymid = (lv[b] + lv[b + 1]) / 2
        for i in range(N):
            if hole(ymid, 2 * math.pi * (i + 0.5) / N):
                continue
            f = mb.bm.faces.new((W[b][i], W[b][(i + 1) % N], W[b + 1][(i + 1) % N], W[b + 1][i]))
            f.material_index = di
    for yr in (0.1, 1.1, 2.1, 3.1, -3.6, -4.8, -6.0):
        pts = [hull_point(yr, 2 * math.pi * i / N, lift=-0.12) for i in range(N)]
        ring_o = [[p.x, yr + 0.05, p.z] for p in pts]
        ring_i = [[p.x * 0.9, yr + 0.05, Z_C + (p.z - Z_C) * 0.92] for p in pts]
        ring_o2 = [[p.x, yr - 0.05, p.z] for p in pts]
        ring_i2 = [[p.x * 0.9, yr - 0.05, Z_C + (p.z - Z_C) * 0.92] for p in pts]
        mb.loft([ring_o, ring_o2, ring_i2, ring_i], ribs_mat, caps=(False, False))
    # cargo floor: forward of and behind the belly bay (open, so what falls leaves through the doors), ending at the ramp hinge
    deck = look.paint('#3a3f2c', 0.8, 'plane_floor')
    mb.box(-1.25, 1.25, BAY['y1'] + 0.08, 3.9, FLOOR - 0.1, FLOOR, deck)
    mb.box(-1.25, 1.25, RAMP['y1'], BAY['y0'] - 0.08, FLOOR - 0.1, FLOOR, deck)


def _hoop_strip(mb, y0, y1, phi0, phi1, mat, lift=0.012, nu=10, nv=6):
    """A rectangle of skin (for roundels and markings) that hugs the hull."""
    V = [[mb.bm.verts.new(hull_point(y0 + (y1 - y0) * j / nv, phi0 + (phi1 - phi0) * i / nu, lift=lift)) for i in range(nu + 1)]
         for j in range(nv + 1)]
    idx = mb.mi(mat)
    for j in range(nv):
        for i in range(nu):
            f = mb.bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
            f.material_index = idx
            f.smooth = True


def _us_star(mb, mapper, white, blue, R):
    """US Army Air Forces insignia: white bars, blue disc, white five-point star. mapper(u, v, lift) -> world point, v = up."""
    def poly(pts_uv, mat, lift):
        cu = sum(p[0] for p in pts_uv) / len(pts_uv); cv = sum(p[1] for p in pts_uv) / len(pts_uv)
        c = mb.bm.verts.new(mapper(cu, cv, lift))
        ring = [mb.bm.verts.new(mapper(u, v, lift)) for u, v in pts_uv]
        idx = mb.mi(mat)
        for i in range(len(ring)):
            f = mb.bm.faces.new((c, ring[i], ring[(i + 1) % len(ring)]))
            f.material_index = idx
    def bar(sgn):
        ua, ub, hv = sgn * R * 0.72, sgn * R * 1.95, R * 0.34
        # edge segments so the bar hugs a curved hull
        top = [(ua + (ub - ua) * k / 6, hv) for k in range(7)]
        bot = [(ub - (ub - ua) * k / 6, -hv) for k in range(7)]
        return top + bot
    poly(bar(1), white, 0.012); poly(bar(-1), white, 0.012)
    poly([(R * math.cos(2 * math.pi * i / 36), R * math.sin(2 * math.pi * i / 36)) for i in range(36)], blue, 0.018)
    pts = []
    for q in range(10):
        r = R * (0.94 if q % 2 == 0 else 0.36)
        a = math.pi / 2 + q * math.pi / 5
        pts.append((r * math.cos(a), r * math.sin(a)))
    poly(pts, white, 0.024)


def _roundel(mb, yc, side, white, blue):
    """US star and bar on the fuselage side. side = +1 (+X) or -1 (-X)."""
    phi0 = 0.32 if side > 0 else math.pi - 0.32
    k = max(0.6, abs(_section(yc)[2]))
    up = 1 if side > 0 else -1             # phi grows upward on the +X side, downward on the -X side
    _us_star(mb, lambda u, v, lift: hull_point(yc + u, phi0 + up * v / k, lift=lift), white, blue, 0.85)


def _wing_roundel(mb, cx, cy, z, white, blue, under=True):
    sgn = -1.0 if under else 1.0
    _us_star(mb, lambda u, v, lift: (cx + u, cy + v, z + sgn * lift), white, blue, 1.0)


# ------------------------------------------------------------------ wing, tail, engines
WING_Z = Z_C + 1.42


def _wing_loop(x, chord, y_le, t, z):
    """Flat-bottomed section at span station x, leading edge at +Y."""
    pts = [(0.0, 0.0), (0.04, 0.45), (0.12, 0.8), (0.28, 1.0), (0.5, 0.88), (0.75, 0.5), (1.0, 0.0), (0.72, -0.04), (0.45, -0.05), (0.2, -0.05), (0.06, -0.03)]
    return [(x, y_le - c * chord, z + h * t) for c, h in pts]


def _wing(mb, olive, dark):
    span = 11.0
    root_ch, tip_ch = 3.5, 1.45
    loops = []
    for s, f in ((-1, (1.0, 0.86, 0.5, 0.16, 0.0)), (1, (0.0, 0.16, 0.5, 0.86, 1.0))):
        pass
    xs = [-span + 0.05, -span + 0.5, -10.0, -8.0, -5.2, -2.6, 0.0, 2.6, 5.2, 8.0, 10.0, span - 0.5, span - 0.05]
    for x in xs:
        u = abs(x) / span
        ch = root_ch + (tip_ch - root_ch) * u ** 0.9
        ch *= 1.0 if abs(x) < span - 0.6 else 0.72
        y_le = 1.75 - u * 0.45
        t = 0.62 * (1 - 0.55 * u) * (1.0 if abs(x) < span - 0.6 else 0.5)
        loops.append([(px, py, pz) for px, py, pz in _wing_loop(x, ch, y_le, t, WING_Z)])
    mb.loft(loops, olive, caps=(True, True), smooth=True)
    # flap line and aileron gaps painted as thin dark strips on the underside (real offset)
    for s in (-1, 1):
        mb.box(s * 1.8 if s > 0 else -8.8, 8.8 if s > 0 else -1.8, -0.68, -0.64, WING_Z - 0.06, WING_Z - 0.02, dark)


def _tail(mb, olive, red, cream):
    # tailplane
    yle, ch = -6.6, 2.3
    span = 4.6
    loops = []
    for x in (-span + 0.02, -span + 0.4, -3.0, 0.0, 3.0, span - 0.4, span - 0.02):
        u = abs(x) / span
        c = ch * (1 - 0.35 * u) * (1.0 if abs(x) < span - 0.3 else 0.75)
        t = 0.22 * (1 - 0.5 * u)
        loops.append(_wing_loop(x, c, yle, t, Z_C + 1.05))
    mb.loft(loops, olive, caps=(True, True), smooth=True)
    # twin fins: rounded, red-and-white top bands
    for s in (-1, 1):
        x = s * 4.45
        for k, (z0, z1, m) in enumerate(((0.0, 1.6, olive), (1.6, 1.96, red), (1.96, 2.32, cream), (2.32, 2.68, red))):
            za, zb = Z_C + 1.1 + z0, Z_C + 1.1 + z1
            def outline(z):
                u = max(0.0, min(1.0, (z - (Z_C + 1.1)) / 2.7))
                c = 2.3 * (1 - 0.3 * u)
                return [(0.0, 0.0), (-0.12, 0.09), (-0.5, 0.11), (-1.0, 0.04), (-0.5, -0.11), (-0.12, -0.09)], c
            pa, ca = outline(za)
            pb, cb = outline(zb)
            loop_a = [(x + 0.0 + yw * 1.4, yle + 0.15 + (px * ca), za) for px, yw in pa]
            loop_b = [(x + 0.0 + yw * 1.4, yle + 0.15 + (px * cb), zb) for px, yw in pb]
            mb.loft([loop_a, loop_b], m, caps=(k == 0, k == 3))


def _nacelle(mb, s, olive, dark, metal_c):
    cx, cy_ = s * 5.2, 2.6
    z = WING_Z - 0.55
    # cowling + nacelle tail, axis along Y (nose toward +Y)
    y0, y1 = cy_ - 4.6, cy_ + 2.0
    loops = []
    for yy, r, oz in ((y1 + 0.25, 0.02, 0.0), (y1 + 0.12, 0.6, 0.0), (y1 - 0.05, 0.92, 0.0), (y1 - 1.0, 0.98, -0.02), (y1 - 2.5, 0.86, 0.02),
                      (y0 + 1.6, 0.56, 0.12), (y0 + 0.2, 0.24, 0.3), (y0, 0.03, 0.34)):
        loops.append([(cx + r * math.cos(2 * math.pi * k / 20), yy, z + oz + 0.96 * r * math.sin(2 * math.pi * k / 20)) for k in range(20)])
    mb.loft(loops, olive, caps=(True, True), smooth=True)
    # dark cooling ring and exhaust stubs
    ring = [[(cx + (0.96 + w) * math.cos(2 * math.pi * k / 20), y1 - 0.12 - d, z + (0.96 + w) * 0.96 * math.sin(2 * math.pi * k / 20)) for k in range(20)]
            for w, d in ((0.012, 0.0), (0.012, 0.24))]
    mb.loft(ring, dark, caps=(False, False), smooth=True)
    for sx in (-1, 1):
        mb.cyl((cx + sx * 0.75, y1 - 0.9, z - 0.55), (cx + sx * 0.92, y1 - 1.5, z - 0.62), 0.09, metal_c, seg=8)
    return (cx, y1 + 0.27, z)


def _propeller(root, name, c, spin, ctx, seed):
    dark = look.paint('#1a1b1c', 0.6, 'plane_prop')
    tip = look.paint('#e4c23a', 0.5, 'plane_prop_tip')
    steel = metal('#9fa39c', 0.35, 0.8, 'plane_spinner')
    mb = MB()
    mb.lathe([(0.0, 0.34), (0.08, 0.31), (0.22, 0.05), (0.28, -0.2), (0.0, -0.22)], steel, seg=18)
    for k in range(3):
        a = 2 * math.pi * k / 3 + 0.5
        d = Vector((math.cos(a), math.sin(a), 0))
        side = Vector((-d.y, d.x, 0))
        for j, (r0, r1, w) in enumerate(((0.26, 0.9, 0.17), (0.9, 1.72, 0.2), (1.72, 1.92, 0.14))):
            m = dark if j < 2 else tip
            twist = (0.5 - 0.3 * (r0 / 1.9))
            n = Vector((0, 0, 1))
            v0 = d * r0 + side * w + n * twist * w
            v1 = d * r0 - side * w - n * twist * w
            v2 = d * r1 - side * w - n * twist * w
            v3 = d * r1 + side * w + n * twist * w
            bv = [mb.bm.verts.new(p) for p in (v0 + n * 0.02, v1 + n * 0.02, v2 + n * 0.02, v3 + n * 0.02,
                                               v0 - n * 0.02, v1 - n * 0.02, v2 - n * 0.02, v3 - n * 0.02)]
            idx = mb.mi(m)
            for q in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
                f = mb.bm.faces.new([bv[i] for i in q])
                f.material_index = idx
    ob = mb.obj(name, root)
    # the local rotation axis (Z) points forward (+Y): spin about local Z with a linear ramp
    ob.rotation_mode = 'XYZ'
    ob.location = c
    ob.rotation_euler = (-math.pi / 2, 0, seed)
    if spin:
        rate = 2 * math.pi * 6.5 / 30.0            # rad per frame: fast enough to blur, slow enough to not strobe
        fa, fb = ctx.fr0 - 10, ctx.fr1 + 10
        ob.rotation_euler = (-math.pi / 2, 0, seed + fa * rate)
        ob.keyframe_insert('rotation_euler', index=2, frame=fa)
        ob.rotation_euler = (-math.pi / 2, 0, seed + fb * rate)
        ob.keyframe_insert('rotation_euler', index=2, frame=fb)
        ad = ob.animation_data
        if ad and ad.action:
            try:
                for fc in _fcurves(ad.action):
                    for kp in fc.keyframe_points:
                        kp.interpolation = 'LINEAR'
            except Exception as e:
                print('[plane] prop interpolation', e)
    return ob


def _fcurves(action):
    if hasattr(action, 'fcurves'):
        return list(action.fcurves)
    out = []
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                out.extend(bag.fcurves)
    return out


def _glass_nose(mb, frame, gl_mb, glass):
    """Framed glazing on the nose and the cockpit greenhouse: dark frames in `mb`, panes in `gl_mb`."""
    # nose: stations 6.7 .. 8.0, upper 2/3 of the hoop in glass panes
    ys = [6.7, 7.1, 7.5, 7.85]
    phis = [math.radians(-45 + 54 * i) for i in range(6)]
    for b in range(len(ys) - 1):
        for i in range(len(phis) - 1):
            a0, a1 = phis[i], phis[i + 1]
            pts = [hull_point(ys[b], a0, 0.012), hull_point(ys[b], a1, 0.012), hull_point(ys[b + 1], a1, 0.012), hull_point(ys[b + 1], a0, 0.012)]
            vs = [gl_mb.bm.verts.new(p) for p in pts]
            f = gl_mb.bm.faces.new(vs)
            f.material_index = gl_mb.mi(glass)
    for y in ys:
        for i in range(10):
            a0, a1 = phis[0] + (phis[-1] - phis[0]) * i / 10, phis[0] + (phis[-1] - phis[0]) * (i + 1) / 10
            mb.seg(hull_point(y, a0, 0.02), hull_point(y, a1, 0.02), 0.035, 0.03, frame)
    for a in phis:
        for b in range(len(ys) - 1):
            mb.seg(hull_point(ys[b], a, 0.02), hull_point(ys[b + 1], a, 0.02), 0.035, 0.03, frame)
    # cockpit greenhouse on the back of the fuselage
    gy0, gy1 = 3.9, 6.05
    hw0 = 1.0
    z_base = Z_C + 1.25
    h = 0.78
    slope = [(0.0, 0.0), (0.3, 0.7), (0.65, 1.0), (1.0, 1.0)]
    for side in (-1, 1):
        for a, b in zip(slope, slope[1:]):
            pa = (gy1 - a[0] * (gy1 - gy0) * 0.4, side * hw0 * (1 - 0.3 * a[1]))
            pb = (gy1 - b[0] * (gy1 - gy0) * 0.4, side * hw0 * (1 - 0.3 * b[1]))
            vs = [gl_mb.bm.verts.new(p) for p in ((pa[1], pa[0], z_base + a[1] * h), (pb[1], pb[0], z_base + b[1] * h),
                                                  (pb[1], gy0, z_base + b[1] * h), (pa[1], gy0, z_base + a[1] * h))]
            f = gl_mb.bm.faces.new(vs)
            f.material_index = gl_mb.mi(glass)
    vs = [gl_mb.bm.verts.new(p) for p in ((-hw0 * 0.72, gy0, z_base + h), (hw0 * 0.72, gy0, z_base + h),
                                          (hw0 * 0.72, gy1 - (gy1 - gy0) * 0.4, z_base + h), (-hw0 * 0.72, gy1 - (gy1 - gy0) * 0.4, z_base + h))]
    gl_mb.bm.faces.new(vs).material_index = gl_mb.mi(glass)
    # greenhouse frames (dark): posts + roof rails
    for x in (-hw0 * 0.72, hw0 * 0.72):
        mb.seg((x, gy0, z_base + h), (x, gy1 - 0.86, z_base + h), 0.05, 0.05, frame)
    for x in (-hw0, hw0):
        mb.seg((x, gy1, z_base), (x * 0.72, gy1 - 0.86, z_base + h), 0.05, 0.05, frame)
        mb.seg((x, gy0, z_base), (x * 0.72, gy0, z_base + h), 0.05, 0.05, frame)
    mb.seg((-hw0, gy0, z_base), (hw0, gy0, z_base), 0.05, 0.05, frame)
    mb.seg((-hw0, gy1, z_base), (hw0, gy1, z_base), 0.05, 0.05, frame)
    mb.seg((-hw0 * 0.72, gy1 - 0.86, z_base + h), (hw0 * 0.72, gy1 - 0.86, z_base + h), 0.05, 0.05, frame)
    # solid windshield frame base
    mb.box(-hw0 - 0.04, hw0 + 0.04, gy0 - 0.02, gy1 + 0.02, z_base - 0.04, z_base + 0.02, frame)


def _gear(mb, xs, y, z_top, rubber, strut, hub, name_w):
    w = 0.3
    r = 0.66
    z = r
    for x in xs:
        for off in (-0.42, 0.42):
            loops = []
            prof = [(0.1, -w), (0.48, -w), (0.6, -w * 0.72), (r, -w * 0.25), (r, w * 0.25), (0.6, w * 0.72), (0.48, w), (0.1, w)]
            for rr, d in prof:
                loops.append([(x + off + d, y + rr * math.cos(2 * math.pi * k / 22), z + rr * math.sin(2 * math.pi * k / 22)) for k in range(22)])
            mb.loft(loops, rubber, caps=(True, True), smooth=True)
            mb.cyl((x + off - w * 1.08, y, z), (x + off + w * 1.08, y, z), 0.28, hub, seg=14)
        mb.cyl((x, y, z_top), (x, y, z + 0.08), 0.1, strut, seg=10)
        mb.cyl((x, y + 0.14, z_top - 0.4), (x, y - 0.14, z + 0.5), 0.05, strut, seg=8)
        mb.box(x - 0.55, x + 0.55, y - 0.1, y + 0.1, z - 0.06, z + 0.06, strut)


def _nose_gear(mb, y, z_top, rubber, strut, hub):
    r = 0.5
    w = 0.2
    z = r
    loops = []
    for rr, d in [(0.1, -w), (0.36, -w), (0.46, -w * 0.6), (r, -w * 0.2), (r, w * 0.2), (0.46, w * 0.6), (0.36, w), (0.1, w)]:
        loops.append([(d, y + rr * math.cos(2 * math.pi * k / 20), z + rr * math.sin(2 * math.pi * k / 20)) for k in range(20)])
    mb.loft(loops, rubber, caps=(True, True), smooth=True)
    mb.cyl((-w * 1.1, y, z), (w * 1.1, y, z), 0.2, hub, seg=12)
    mb.cyl((0, y, z_top), (0, y, z + 0.1), 0.085, strut, seg=10)


# ------------------------------------------------------------------ doors and ramp
def _hull_panel(y0, y1, phi0, phi1, nu=10, nv=2, lift=0.0):
    """Quad-grid of hull points as a panel (list of rows of Vectors), rows along y, columns along phi."""
    return [[hull_point(y0 + (y1 - y0) * j / nv, phi0 + (phi1 - phi0) * i / nu, lift=lift) for i in range(nu + 1)] for j in range(nv + 1)]


def _panel_mesh(mb, grid, mat):
    V = [[mb.bm.verts.new(p) for p in row] for row in grid]
    idx = mb.mi(mat)
    for j in range(len(V) - 1):
        for i in range(len(V[0]) - 1):
            f = mb.bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
            f.material_index = idx
            f.smooth = True


def _bay_doors(root, ident, olive, dark, doors_open, ctx):
    # hinge along each side of the bay; the doors swing down and out
    dy0, dy1 = BAY['y0'], BAY['y1']
    out = []
    for side, phi_edge in ((1, -math.pi / 2 + BAY['phi']), (-1, -math.pi / 2 - BAY['phi'])):
        phi_centre = -math.pi / 2
        hinge = hull_point((dy0 + dy1) / 2, phi_edge, 0.0)
        hinge_ob = bpy.data.objects.new(f'{ident}_door_hinge_{side:+d}', None)
        bpy.context.scene.collection.objects.link(hinge_ob)
        hinge_ob.parent = root
        hinge_ob.location = (hinge.x, (dy0 + dy1) / 2, hinge.z)
        mb = MB()
        grid = [[hull_point(y, phi_centre + (phi_edge - phi_centre) * (1 - i / 10), lift=0.0) - Vector((hinge.x, (dy0 + dy1) / 2, hinge.z))
                 for i in range(11)] for y in (dy0, (dy0 + dy1) / 2, dy1)]
        _panel_mesh(mb, grid, olive)
        inner = [[p + Vector((0, 0, 0.08)) for p in row] for row in grid]
        _panel_mesh(mb, inner, dark)
        ob = mb.obj(f'{ident}_door_{side:+d}', hinge_ob)
        if doors_open is not None:
            f0 = core.F(doors_open)
            fmin, fmax = ctx.fr0 - 10, ctx.fr1 + 10
            if f0 + 12 < fmin:                         # already open for this whole take
                hinge_ob.rotation_euler = (0, -side * math.radians(86), 0)
            else:
                for f, deg in ((f0 - 1, 0), (f0, 0), (f0 + 8, 92), (f0 + 12, 86)):
                    if fmin <= f <= fmax:
                        hinge_ob.rotation_euler = (0, -side * math.radians(deg), 0)
                        hinge_ob.keyframe_insert('rotation_euler', index=1, frame=f)
        out.append(hinge_ob)
    return out


def _ramp(mb, olive, dark, tread):
    """Flat rear ramp, hinged at the aft end of the cargo floor and resting on the ground."""
    hy = RAMP['y1']
    gy = hy - math.sqrt(max(0.01, RAMP_LEN ** 2 - FLOOR ** 2))
    p0, p1 = Vector((0.0, hy, FLOOR)), Vector((0.0, gy, 0.06))
    d = (p1 - p0).normalized()
    side = Vector((1, 0, 0))
    up = side.cross(d).normalized()
    if up.z < 0:
        up = -up
    half = 0.98
    mb.seg(p0 - up * 0.07, p1 - up * 0.07, half * 2, 0.08, olive)
    mb.seg(p0, p1, half * 2 - 0.1, 0.05, tread)
    for k in range(13):
        q = p0 + d * (0.25 + k * (RAMP_LEN - 0.4) / 13) + up * 0.028
        mb.seg(q - side * (half - 0.12), q + side * (half - 0.12), 0.05, 0.02, dark)
    for s_ in (-1, 1):
        mb.seg(p0 + side * s_ * half, p1 + side * s_ * half, 0.08, 0.12, dark)
    return gy


# ------------------------------------------------------------------ build
def _root(ident, at):
    r = bpy.data.objects.new(f'{ident}_root', None)
    bpy.context.scene.collection.objects.link(r)
    r.location = (float(at[0]), float(at[1]), float(at[2]) if len(at) > 2 else 0.0)
    return r


def _key_path(ctx, root, path, heading):
    """Key the root along [[t,x,y,z],...] (linear), inside the render window plus margin."""
    pts = sorted(path)
    fmin, fmax = ctx.fr0 - 10, ctx.fr1 + 10
    def sample(t):
        return tuple(core.eval_float([[p[0], p[i + 1]] for p in pts], t) for i in range(3))
    keys = sorted({max(fmin, min(fmax, core.F(p[0]))) for p in pts} | {fmin, fmax})
    prev_yaw = None
    for f in keys:
        t = f / 30.0
        x, y, z = sample(t)
        root.location = (x, y, z)
        root.keyframe_insert('location', frame=f)
        if heading is None:
            x2, y2, _ = sample(t + 0.1)
            dx, dy = x2 - x, y2 - y
            if abs(dx) + abs(dy) > 1e-4:
                yaw = math.atan2(-dx, dy)
                if prev_yaw is not None:
                    while yaw - prev_yaw > math.pi:
                        yaw -= 2 * math.pi
                    while yaw - prev_yaw < -math.pi:
                        yaw += 2 * math.pi
                prev_yaw = yaw
                root.rotation_euler = (0, 0, yaw)
                root.keyframe_insert('rotation_euler', index=2, frame=f)
    ad = root.animation_data
    if ad and ad.action:
        for fc in _fcurves(ad.action):
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'


def build(ctx, id='bomber', at=(0.0, 0.0, 0.0), heading=0, path=None, gear=True, ramp=False, doors_open=None, prop_spin=True,
          gags=(), **_ignored):
    ident = str(id)
    root = _root(ident, at)
    if heading is not None:
        root.rotation_euler = (0, 0, math.radians(float(heading)))

    olive = _panel_paint()
    dark = look.paint('#1a1c16', 0.8, 'plane_dark')
    interior = look.paint('#2c2e26', 0.8, 'plane_interior')
    ribs = look.paint('#3e4032', 0.75, 'plane_ribs')
    frame = look.paint('#2f3323', 0.7, 'plane_frame')
    white = look.paint('#ece8da', 0.7, 'plane_white')
    red = look.paint('#b92e28', 0.55, 'plane_red')
    blue = look.paint('#1f3a78', 0.55, 'plane_blue')
    cream = look.paint('#e8e1c8', 0.6, 'plane_cream')
    rubber = look.paint('#17171a', 0.75, 'plane_rubber')
    strut = metal('#7f8380', 0.35, 0.85, 'plane_strut')
    hub = metal('#a7aaa4', 0.4, 0.75, 'plane_hub')
    tread = look.paint('#3c4030', 0.85, 'plane_ramp_deck')
    glass = glass_mat(f'{ident}_glass_mat', tint='#bcd4e0', alpha=0.28, edge=0.5, rough=0.05)

    mb = MB()
    _skin(mb, olive, interior, ribs, bool(ramp))
    _wing(mb, olive, dark)
    _tail(mb, olive, red, cream)
    # roundels: fuselage sides aft of the bay, and under each wing
    for side in (-1, 1):
        _roundel(mb, -2.25, side, white, blue)
    for x in (-7.4, 7.4):
        _wing_roundel(mb, x, 0.2, WING_Z - 0.05, white, blue, under=True)
    # engines + nose/main gear
    prop_c = []
    for s in (-1, 1):
        prop_c.append((s, _nacelle(mb, s, olive, dark, strut)))
    if gear:
        _gear(mb, (-5.2, 5.2), 0.9, WING_Z - 0.55, rubber, strut, hub, ident)
        _nose_gear(mb, 6.3, Z_C - 1.4, rubber, strut, hub)
    # glazing (frames in the main mesh, panes on their own object named glass)
    glb = MB()
    _glass_nose(mb, frame, glb, glass)
    gob = glb.obj(f'{ident}_glass', root)
    gy = _ramp(mb, olive, dark, tread) if ramp else RAMP['y0']
    body = mb.obj(f'{ident}_body', root)
    for s, c in prop_c:
        _propeller(root, f'{ident}_prop_{"L" if s < 0 else "R"}', c, prop_spin, ctx, seed=0.7 * s)
    _bay_doors(root, ident, olive, dark, doors_open, ctx)
    if path:
        _key_path(ctx, root, path, heading)

    # anchors (all local to the root, so they ride the path)
    ybay = (BAY['y0'] + BAY['y1']) / 2
    zbelly = hull_point(ybay, -math.pi / 2).z
    y_h = RAMP['y1']
    mid = ((y_h + gy) / 2, FLOOR / 2 + 0.04) if ramp else (y_h - 1.2, Z_C - 0.9)
    ctx.anchor(f'{ident}.body', (0.0, 0.0, Z_C), 10, parent=root)
    ctx.anchor(f'{ident}.belly', (0.0, ybay, zbelly - 0.05), 4, parent=root)
    ctx.anchor(f'{ident}.ramp', (0.0, mid[0], mid[1]), 3, parent=root)
    ctx.anchor(f'{ident}.ramp_top', (0.0, y_h + 0.4, FLOOR), 2, parent=root)
    return dict(root=root, body=body, glass=gob)
