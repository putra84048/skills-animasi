# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Canoe analogy set (R5): a warm, sunny, calm lake with a pine shore, a dock, a cabin and a bright red canoe.

    canoe.build(ctx, tip=None, at=(0, 0), heading=0.0, idle=0.6, sky=True, ripples=True, splash=True)

tip      [[t, roll_deg], ...] (absolute seconds) or a constant. Keys are joined with smoothstep easing, so every key is
         a turning point (zero roll speed) - put a key at each extreme of the rock. roll_deg < 0 tips the canoe
         toward SCREEN-LEFT for a camera at azimuth `heading` (default az 0: camera at -Y looking +Y), roll_deg > 0
         toward screen-right. Script beat "It tips left, you lean right, and it settles": e.g.
         [[t, 0], [t+0.7, -15], [t+1.5, 8], [t+2.3, -3], [t+3.0, 0]].
idle     gentle extra rock in degrees (sine, 3.3 s) so the boat is never dead still; 0 for exact angles.
sky      True: this set provides its own world gradient, warm sun and clouds (it is a separate take). False if the
         plan adds a sky set.
ripples  soft ripple rings run out from the hull (stronger while it rocks); splash: droplet bursts + a foam patch on
         the dipping side at every tip extreme of 5 deg or more.
Layout (set-local, root at `at`, rotated by `heading`): lake surface z = 0. The canoe (4.5 m, bow toward +Y) sits at
the origin; its long axis points AWAY from an az-0 camera so the roll reads as a clear left/right tilt with the
canoe receding in perspective. Shore across the lake at y ~ 24..34 (pines, beach, cabin on the left), dock at
x ~ +9 reaching out to y ~ 20, distant hazy hills at y ~ 150+.
Hierarchy: canoe_root (static) > canoe_roll (keyed: rotation y = roll, small heave z) > hull, gunwales, seats ...
Anchors: canoe.boat (size 4, on canoe_roll), canoe.stand (floor at the canoe's middle, on canoe_roll so a character
standing there rides the roll; size 1.6), lake.shore (shore centre, size 20, on the root).
The water hides itself inside the hull analytically (shader mask in canoe_roll space), so feet on the floor show.
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector, Matrix

import look
import setkit
from look import hexrgb

TAU = 2 * math.pi
FPS = 30

# hull (canoe_roll space; z = 0 is the resting waterline)
HL = 2.25          # half length
HB = 0.44          # half beam at the gunwale, midships
HG = 0.23          # gunwale height above water, midships
SHEER = 0.24       # extra gunwale height at the stems
DRAFT = 0.13       # keel depth below water, midships
ROCKER = 0.09      # keel rise at the stems
PW = 2.6           # section super-ellipse power (higher = boxier, flatter floor)
SKIN = 0.035       # hull thickness


def _b(s):
    return HB * max(0.0, 1.0 - s * s) ** 0.7


def _zg(s):
    return HG + SHEER * s ** 4


def _zk(s):
    return -DRAFT + ROCKER * s * s


def _half_at(s, z, inset=0.0):
    """Half width of the hull section at height z (super-ellipse hanging from the gunwale)."""
    b, zg = _b(s) - inset, _zg(s)
    d = zg - _zk(s) - inset
    q = abs(z - zg) / max(d, 1e-6)
    if q >= 1 or b <= 0:
        return 0.0
    return b * (1 - q ** PW) ** (1 / PW)


def _sec(s, u, inset=0.0):
    """Section point, u in [-pi/2, pi/2] (left gunwale .. keel .. right gunwale)."""
    b, zg = max(0.0, _b(s) - inset), _zg(s)
    d = zg - _zk(s) - inset
    su, cu = math.sin(u), math.cos(u)
    x = b * math.copysign(abs(su) ** (2 / PW), su)
    z = zg - d * abs(cu) ** (2 / PW)
    return x, z


def _link(ob, parent=None):
    bpy.context.scene.collection.objects.link(ob)
    if parent is not None:
        ob.parent = parent
    return ob


def _mesh_ob(name, bm, mats, parent, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        me.shade_smooth()
    ob = _link(bpy.data.objects.new(name, me), parent)
    for m in mats:
        me.materials.append(m)
    return ob


def _boxes(name, boxes, mats, parent, bevel=0.0):
    """Many boxes in ONE mesh: boxes = [(x0,x1,y0,y1,z0,z1, mat_index)]."""
    bm = bmesh.new()
    for x0, x1, y0, y1, z0, z1, mi in boxes:
        r = bmesh.ops.create_cube(bm, size=1.0)
        for v in r['verts']:
            v.co.x = x0 + (v.co.x + 0.5) * (x1 - x0)
            v.co.y = y0 + (v.co.y + 0.5) * (y1 - y0)
            v.co.z = z0 + (v.co.z + 0.5) * (z1 - z0)
        for f in {f for v in r['verts'] for f in v.link_faces}:
            f.material_index = mi
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=1, affect='EDGES')
    return _mesh_ob(name, bm, mats, parent)


def _tube(name, pts, r, mat, parent, res=2):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts):
        p.co = (c[0], c[1], c[2], 1)
    ob = _link(bpy.data.objects.new(name, cu), parent)
    cu.materials.append(mat)
    return ob


def _paint(hexcol, rough=0.7, name=None, **kw):
    return look.paint(hexcol, rough=rough, name=name, **kw)


# ------------------------------------------------------------------ roll curve
def _eval(keys, t):
    if not keys:
        return 0.0
    if t <= keys[0][0]:
        return keys[0][1]
    for (ta, va), (tb, vb) in zip(keys, keys[1:]):
        if t <= tb:
            u = (t - ta) / max(1e-6, tb - ta)
            return va + (vb - va) * u * u * (3 - 2 * u)
    return keys[-1][1]


def _tip_keys(tip):
    if tip is None:
        return [(0.0, 0.0)]
    if isinstance(tip, (int, float)):
        return [(0.0, float(tip))]
    return sorted((float(t), float(v)) for t, v in tip)


def _extremes(keys, thresh=5.0):
    """[(t, side)] for keys that are turning points with |roll| >= thresh (side +1 = dips toward +X)."""
    out = []
    for i, (t, v) in enumerate(keys):
        if abs(v) < thresh:
            continue
        pv = keys[i - 1][1] if i > 0 else 0.0
        nv = keys[i + 1][1] if i + 1 < len(keys) else 0.0
        if (v - pv) * (nv - v) <= 0:
            out.append((t, 1 if v > 0 else -1))
    return out


# ------------------------------------------------------------------ materials
def _water_mat(roll_ob):
    """Calm stylised lake: teal, lighter at grazing angles, sun-glint dashes; transparent inside the canoe hull."""
    m = bpy.data.materials.new('lake_water')
    nt = m.node_tree
    N, Lk = nt.nodes, nt.links
    N.clear()

    def node(kind, **kw):
        n = N.new(kind)
        for k, v in kw.items():
            n.inputs[k].default_value = v
        return n

    def op(o, a, b=None, clamp=False):
        n = N.new('ShaderNodeMath')
        n.operation = o
        n.use_clamp = clamp
        for i, x in enumerate((a, b)):
            if x is None:
                continue
            if isinstance(x, (int, float)):
                n.inputs[i].default_value = x
            else:
                Lk.new(x, n.inputs[i])
        return n.outputs[0]

    def mix(fac, a, b):
        n = N.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        for idx, val in ((6, a), (7, b)):
            if isinstance(val, tuple):
                n.inputs[idx].default_value = val
            else:
                Lk.new(val, n.inputs[idx])
        Lk.new(fac, n.inputs[0])
        return n.outputs[2]

    out = N.new('ShaderNodeOutputMaterial')
    geo = N.new('ShaderNodeNewGeometry')
    lw = node('ShaderNodeLayerWeight', Blend=0.4)
    fr = N.new('ShaderNodeMapRange')
    fr.inputs['From Min'].default_value = 0.35
    fr.inputs['From Max'].default_value = 0.95
    Lk.new(lw.outputs['Facing'], fr.inputs['Value'])
    base = mix(fr.outputs[0], hexrgb('#138fc4'), hexrgb('#7fdcec'))
    # big soft colour drift so the lake is not one flat colour
    nzb = node('ShaderNodeTexNoise', Scale=0.025, Detail=1.0)
    Lk.new(geo.outputs['Position'], nzb.inputs['Vector'])
    base = mix(op('MULTIPLY', op('SUBTRACT', nzb.outputs['Fac'], 0.35, clamp=True), 0.8), base, hexrgb('#1fb0c8'))
    # glint dashes: short horizontal white strokes (stylised sun sparkle)
    mp = N.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (0.9, 6.0, 1.0)
    Lk.new(geo.outputs['Position'], mp.inputs['Vector'])
    nzg = node('ShaderNodeTexNoise', Scale=0.6, Detail=1.0)
    Lk.new(mp.outputs[0], nzg.inputs['Vector'])
    g = N.new('ShaderNodeMapRange')
    g.inputs['From Min'].default_value = 0.68
    g.inputs['From Max'].default_value = 0.72
    Lk.new(nzg.outputs['Fac'], g.inputs['Value'])
    cd = N.new('ShaderNodeCameraData')          # no giant glints right under the lens
    near = N.new('ShaderNodeMapRange')
    near.inputs['From Min'].default_value = 5.0
    near.inputs['From Max'].default_value = 14.0
    Lk.new(cd.outputs['View Distance'], near.inputs['Value'])
    col = mix(op('MULTIPLY', g.outputs[0], near.outputs[0]), base, hexrgb('#f4fdff'))
    bsdf = N.new('ShaderNodeBsdfPrincipled')
    Lk.new(col, bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.1
    bsdf.inputs['Specular IOR Level'].default_value = 0.5
    Lk.new(col, bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = 0.35
    nzr = node('ShaderNodeTexNoise', Scale=1.6, Detail=2.0)
    Lk.new(geo.outputs['Position'], nzr.inputs['Vector'])
    bump = node('ShaderNodeBump', Strength=0.08, Distance=0.2)
    Lk.new(nzr.outputs['Fac'], bump.inputs['Height'])
    Lk.new(bump.outputs['Normal'], bsdf.inputs['Normal'])

    # --- hull mask, in canoe_roll space: inside if |x/b|^P + |(z-zg)/D|^P < 1, |s| < 1, z < zg
    tc = N.new('ShaderNodeTexCoord')
    tc.object = roll_ob
    sep = N.new('ShaderNodeSeparateXYZ')
    Lk.new(tc.outputs['Object'], sep.inputs[0])
    x, y, z = sep.outputs['X'], sep.outputs['Y'], sep.outputs['Z']
    s = op('DIVIDE', y, HL)
    s2 = op('MULTIPLY', s, s)
    b = op('ADD', op('MULTIPLY', op('POWER', op('MAXIMUM', op('SUBTRACT', 1.0, s2), 0.0), 0.7), HB), 1e-4)
    zg = op('ADD', op('MULTIPLY', op('MULTIPLY', s2, s2), SHEER), HG)
    zk = op('ADD', op('MULTIPLY', s2, ROCKER), -DRAFT)
    d = op('SUBTRACT', zg, zk)
    v1 = op('POWER', op('DIVIDE', op('ABSOLUTE', x), b), PW)
    v2 = op('POWER', op('DIVIDE', op('ABSOLUTE', op('SUBTRACT', z, zg)), d), PW)
    inside = op('LESS_THAN', op('ADD', v1, v2), 0.995)
    inside = op('MULTIPLY', inside, op('LESS_THAN', s2, 1.0))
    inside = op('MULTIPLY', inside, op('LESS_THAN', z, zg))
    tr = N.new('ShaderNodeBsdfTransparent')
    ms = N.new('ShaderNodeMixShader')
    Lk.new(inside, ms.inputs[0])
    Lk.new(bsdf.outputs[0], ms.inputs[1])
    Lk.new(tr.outputs[0], ms.inputs[2])
    Lk.new(ms.outputs[0], out.inputs['Surface'])
    return m


def _fade_mat(name, hexcol, strength=1.0):
    """White-ish self-lit FX (ripple rings, foam) whose opacity is the object's colour alpha (keyframed)."""
    m = bpy.data.materials.new(name)
    try:
        m.surface_render_method = 'BLENDED'
    except Exception:
        pass
    nt = m.node_tree
    N, Lk = nt.nodes, nt.links
    N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    em = N.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = hexrgb(hexcol)
    em.inputs['Strength'].default_value = strength
    tr = N.new('ShaderNodeBsdfTransparent')
    oi = N.new('ShaderNodeObjectInfo')
    ms = N.new('ShaderNodeMixShader')
    Lk.new(oi.outputs['Alpha'], ms.inputs[0])
    Lk.new(tr.outputs[0], ms.inputs[1])
    Lk.new(em.outputs[0], ms.inputs[2])
    Lk.new(ms.outputs[0], out.inputs['Surface'])
    return m


def _ground_mat():
    """Wet sand -> dry sand -> grass -> darker forest floor by height (object z)."""
    m = bpy.data.materials.new('lake_ground')
    nt = m.node_tree
    N, Lk = nt.nodes, nt.links
    b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.9
    b.inputs['Specular IOR Level'].default_value = 0.2
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ')
    Lk.new(tc.outputs['Object'], sep.inputs[0])
    nz = N.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 0.12
    Lk.new(tc.outputs['Object'], nz.inputs['Vector'])
    add = N.new('ShaderNodeMath')
    add.operation = 'MULTIPLY_ADD'
    Lk.new(nz.outputs['Fac'], add.inputs[0])
    add.inputs[1].default_value = 0.5
    Lk.new(sep.outputs['Z'], add.inputs[2])
    ramp = N.new('ShaderNodeValToRGB')
    cr = ramp.color_ramp
    cr.interpolation = 'CONSTANT'
    stops = [(0.0, '#d9b877'), (0.30, '#f6dc9c'), (0.95, '#8cc84f'), (1.6, '#7cbd45'), (3.5, '#6aaa3e'),
             (8.0, '#5e9c3a')]
    lo, hi = -0.2, 12.0
    cr.elements[0].position, cr.elements[0].color = 0.0, hexrgb(stops[0][1])
    cr.elements[1].position, cr.elements[1].color = 1.0, hexrgb(stops[-1][1])
    for zz, c in stops[1:-1]:
        e = cr.elements.new((zz - lo) / (hi - lo))
        e.color = hexrgb(c)
    mr = N.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = lo
    mr.inputs['From Max'].default_value = hi
    Lk.new(add.outputs[0], mr.inputs['Value'])
    Lk.new(mr.outputs[0], ramp.inputs['Fac'])
    Lk.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m


# ------------------------------------------------------------------ canoe
def _hull(roll, red, liner, rim):
    NS, NU = 56, 22
    bm = bmesh.new()
    grid = []
    for i in range(NS):
        w = -1 + 2 * i / (NS - 1)
        s = math.sin(w * math.pi / 2)
        row = []
        for j in range(NU):
            u = -math.pi / 2 + math.pi * j / (NU - 1)
            x, z = _sec(s, u)
            row.append(bm.verts.new((x, s * HL, z)))
        grid.append(row)
    for i in range(NS - 1):
        for j in range(NU - 1):
            bm.faces.new((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bm.normal_update()
    # outward normals: the face nearest the midships keel must point down
    f0 = min(bm.faces, key=lambda f: (f.calc_center_median() - Vector((0, 0, -DRAFT))).length)
    if f0.normal.z > 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    ob = _mesh_ob('canoe_hull', bm, [red, liner, rim], roll, smooth=True)
    sol = ob.modifiers.new('skin', 'SOLIDIFY')
    sol.thickness = SKIN
    sol.offset = -1.0
    sol.use_even_offset = True
    sol.material_offset = 1
    sol.material_offset_rim = 2
    return ob


def _canoe(roll):
    red = _paint('#e8302a', rough=0.38, name='canoe_red')
    liner = _paint('#eab676', rough=0.6, name='canoe_liner', noise=0.12, noise_scale=40)
    wood = _paint('#7a3f1d', rough=0.55, name='canoe_gunwale')
    rib = _paint('#c27a3e', rough=0.6, name='canoe_rib')
    cream = _paint('#fff4dc', rough=0.4, name='canoe_stripe')
    cane = _paint('#f2cf86', rough=0.7, name='canoe_cane')
    _hull(roll, red, liner, wood)
    ss = [math.sin((-1 + 2 * k / 40) * math.pi / 2) * 0.995 for k in range(41)]
    for side in (-1, 1):
        _tube(f'canoe_gunwale_{side}', [(side * (_b(s) + 0.004), s * HL, _zg(s) + 0.01) for s in ss], 0.026, wood,
              roll)
        _tube(f'canoe_stripe_{side}', [(side * (_half_at(s, _zg(s) - 0.075) + 0.006), s * HL, _zg(s) - 0.075)
                                       for s in ss[2:-2]], 0.014, cream, roll)
    # ribs on the liner
    for k in range(-6, 7):
        s = k * 0.125
        pts = []
        for j in range(15):
            u = -math.pi / 2 + 0.08 + (math.pi - 0.16) * j / 14
            x, z = _sec(s, u, inset=SKIN + 0.004)
            pts.append((x, s * HL, z))
        _tube(f'canoe_rib_{k}', pts, 0.011, rib, roll, res=1)
    # seats (bow + stern) and the yoke (ahead of the stander)
    bx = []
    for s, w in ((-0.62, 0.15), (0.62, 0.13)):
        z = _zg(s) - 0.10
        hw = _half_at(s, z, SKIN) - 0.01
        y = s * HL
        bx.append((-hw, hw, y - w, y + w, z - 0.03, z, 0))
        bx.append((-hw + 0.05, hw - 0.05, y - w + 0.04, y + w - 0.04, z, z + 0.012, 1))
    s = 0.27
    z = _zg(s) - 0.035
    hw = _half_at(s, z, SKIN) - 0.005
    bx.append((-hw, hw, s * HL - 0.04, s * HL + 0.04, z - 0.03, z, 0))
    _boxes('canoe_seats', bx, [wood, cane], roll, bevel=0.008)
    # paddle resting on the bow seat
    yel = _paint('#f6c24a', rough=0.5, name='paddle_blade')
    p0, p1 = Vector((-0.17, 0.30, _zk(0.13) + SKIN + 0.03)), Vector((-0.12, 1.55, _zg(0.62) - 0.06))
    d = p1 - p0
    piv = _link(bpy.data.objects.new('paddle', None), roll)
    piv.location = p0
    piv.rotation_euler = d.to_track_quat('Z', 'X').to_euler()
    sh = setkit.cyl('paddle_shaft', 0, 0, -0.08, d.length, 0.017, wood, verts=10)
    sh.parent = piv
    grip = setkit.cyl('paddle_grip', 0, 0, -0.12, -0.06, 0.03, wood, verts=10)
    grip.parent = piv
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=1.0,
                              matrix=Matrix.Translation((0, 0, d.length + 0.25)) @ Matrix.Diagonal((0.10, 0.016, 0.3, 1)))
    _mesh_ob('paddle_blade', bm, [yel], piv, smooth=True)
    # little pennant on the bow
    zb = _zg(1.0)
    setkit.cyl('canoe_flagpole', 0, HL - 0.06, zb - 0.05, zb + 0.42, 0.012, wood, verts=8).parent = roll
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in ((0, HL - 0.06, zb + 0.41), (0, HL - 0.06, zb + 0.25), (0, HL + 0.22, zb + 0.34))]
    bm.faces.new(vs)
    fl = _mesh_ob('canoe_flag', bm, [_paint('#ffd23a', rough=0.6, name='canoe_flag')], roll)
    fl.modifiers.new('thick', 'SOLIDIFY').thickness = 0.01


# ------------------------------------------------------------------ lake, shore, dock
def _ys(x):
    """Shoreline y as a function of x (bay curving toward the camera on both sides)."""
    return 27.0 + 3.5 * math.sin(x / 11.0 + 1.0) + 1.8 * math.sin(x / 4.7) - 0.0055 * x * x


def _height(x, y):
    d = y - _ys(x)
    if d < 0:
        return max(-3.0, d * 0.3)
    if d < 7:
        return d * 0.12
    h = 0.84 + (d - 7) * 0.05
    k = min(1.0, max(0.0, (d - 12) / 40))
    h += k * 7.0 * (1 + math.sin(x / 19.0 + 0.6) * math.cos(y / 15.0))
    return h


def _ground(root):
    step = 2.5
    xs = [-170 + step * i for i in range(int(340 / step) + 1)]
    ys = [-120 + step * j for j in range(int(300 / step) + 1)]
    bm = bmesh.new()
    vv = [[bm.verts.new((x, y, _height(x, y))) for x in xs] for y in ys]
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            bm.faces.new((vv[j][i], vv[j][i + 1], vv[j + 1][i + 1], vv[j + 1][i]))
    ob = _mesh_ob('lake_ground', bm, [_ground_mat()], root, smooth=True)
    return ob


def _pines(root, dock_x):
    rng = random.Random(23)
    greens = [_paint(c, rough=0.8, name=f'pine_{i}') for i, c in enumerate(('#2f8a3e', '#3fa04a', '#257a3c'))]
    trunk = _paint('#7a4a26', rough=0.85, name='pine_trunk')
    bm = bmesh.new()
    placed = []
    tries = 0
    while len(placed) < 260 and tries < 6000:
        tries += 1
        x = rng.uniform(-165, 165)
        y = rng.uniform(-110, 175)
        d = y - _ys(x)
        if d < 8 or (abs(x - dock_x) < 6 and d < 16) or (abs(x + 14) < 7 and d < 20):
            continue
        if d < 20 and rng.random() < 0.35:
            continue
        if any((x - px) ** 2 + (y - py) ** 2 < 9 for px, py, _ in placed):
            continue
        hgt = rng.uniform(6.0, 12.0) * (1.15 if d > 30 else 1.0)
        placed.append((x, y, hgt))
    for x, y, H in placed:
        z0 = _height(x, y) - 0.2
        gi = rng.randrange(3)
        R = H * rng.uniform(0.26, 0.32)
        r = bmesh.ops.create_cone(bm, cap_ends=True, segments=7, radius1=H * 0.035, radius2=H * 0.03,
                                  depth=H * 0.3, matrix=Matrix.Translation((x, y, z0 + H * 0.15)))
        for f in {f for v in r['verts'] for f in v.link_faces}:
            f.material_index = 3
        for k in range(3):
            rk = R * (1 - 0.24 * k)
            hk = H * 0.42 * (1 - 0.1 * k)
            zc = z0 + H * (0.22 + 0.24 * k) + hk / 2
            r = bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=rk, radius2=0.0, depth=hk,
                                      matrix=Matrix.Translation((x, y, zc)) @ Matrix.Rotation(rng.uniform(0, 1), 4, 'Z'))
            for f in {f for v in r['verts'] for f in v.link_faces}:
                f.material_index = gi
    _mesh_ob('pines', bm, greens + [trunk], root)
    return placed


def _dock(root, dx):
    plank = [_paint('#d4955a', rough=0.7, name='dock_plank_a'), _paint('#c0804a', rough=0.7, name='dock_plank_b')]
    post = _paint('#6e3c1c', rough=0.8, name='dock_post')
    y_shore = _ys(dx)
    y0, y1 = y_shore - 13.0, y_shore + 2.5
    top = 0.62
    bx = []
    y = y0
    k = 0
    while y < y1:
        bx.append((dx - 1.15, dx + 1.15, y + 0.02, min(y1, y + 0.3) - 0.02, top - 0.07, top, k % 2))
        y += 0.32
        k += 1
    for side in (-1, 1):   # stringers
        bx.append((dx + side * 1.05 - 0.08, dx + side * 1.05 + 0.08, y0, y1, top - 0.25, top - 0.07, 2))
    _boxes('dock_deck', bx, plank + [post], root, bevel=0.012)
    posts = []
    yy = y0 + 0.15
    while yy < y1:
        for side in (-1, 1):
            hi = top + (0.45 if yy < y0 + 0.5 else 0.12)
            c = setkit.cyl('dock_post', dx + side * 1.2, yy, -1.5, hi, 0.13, post, verts=10)
            c.parent = root
            posts.append(c)
        yy += 2.6
    # ladder at the end
    lad = []
    for side in (-1, 1):
        lad.append((dx + side * 0.3 - 0.04, dx + side * 0.3 + 0.04, y0 - 0.12, y0 - 0.04, -0.8, top + 0.5, 0))
    for z in (-0.4, 0.0, 0.35):
        lad.append((dx - 0.3, dx + 0.3, y0 - 0.12, y0 - 0.06, z - 0.025, z + 0.025, 0))
    _boxes('dock_ladder', lad, [_paint('#d8dde4', rough=0.35, name='ladder_steel')], root)
    # life ring on the end post, rope coil on the deck, a bucket
    bpy.ops.mesh.primitive_torus_add(major_radius=0.3, minor_radius=0.075, major_segments=32, minor_segments=10)
    t = bpy.context.active_object
    t.name = 'life_ring'
    t.data.materials.append(_paint('#f4f1ea', rough=0.5, name='ring_white'))
    t.data.materials.append(_paint('#e8302a', rough=0.5, name='ring_red'))
    for p in t.data.polygons:
        a = math.atan2(p.center.y, p.center.x)
        p.material_index = int(((a + math.pi) / TAU) * 8) % 2
    t.data.shade_smooth()
    t.parent = root
    t.rotation_euler = (math.pi / 2, 0, 0)
    t.location = (dx - 1.2, y0 + 0.15 - 0.22, top + 0.1)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.045, major_segments=24, minor_segments=8)
    r = bpy.context.active_object
    r.name = 'rope_coil'
    r.data.materials.append(_paint('#e6c98a', rough=0.9, name='rope'))
    r.data.shade_smooth()
    r.parent = root
    r.location = (dx + 0.6, y0 + 1.1, top + 0.045)
    r.scale = (1, 1, 0.7)
    b = setkit.cyl('bucket', dx - 0.55, y0 + 1.9, top, top + 0.32, 0.16, _paint('#3d8fd8', rough=0.4, name='bucket'),
                   verts=16)
    b.parent = root
    return (dx, y0, top)


def _cabin(root):
    x = -14.0
    y = _ys(x) + 12.0
    z = _height(x, y) - 0.1
    logs = [_paint('#a5582a', rough=0.75, name='cabin_log_a'), _paint('#8e4a22', rough=0.75, name='cabin_log_b')]
    bx = []
    k = 0
    zz = z
    while zz < z + 2.6:
        bx.append((x - 2.6, x + 2.6, y - 2.0, y + 2.0, zz, zz + 0.26, k % 2))
        zz += 0.26
        k += 1
    bx.append((x - 0.45, x + 0.45, y - 2.06, y - 1.98, z, z + 1.9, 2))       # door
    bx.append((x + 1.0, x + 2.0, y - 2.06, y - 1.98, z + 1.0, z + 1.8, 3))   # window
    bx.append((x - 2.0, x - 1.0, y - 2.06, y - 1.98, z + 1.0, z + 1.8, 3))
    bx.append((x + 1.4, x + 1.9, y + 0.3, y + 0.8, z + 2.6, z + 4.6, 4))     # chimney
    mats = logs + [_paint('#5a2e14', name='cabin_door'), _paint('#ffd88a', name='cabin_window', emit=1.2,
                                                                  emit_col='#ffcf70'),
                   _paint('#9a9aa4', rough=0.8, name='cabin_stone')]
    _boxes('cabin', bx, mats, root, bevel=0.02)
    roof = _paint('#e04a36', rough=0.6, name='cabin_roof')
    for side in (-1, 1):
        rb = setkit.box(f'cabin_roof_{side}', -2.95, 2.95, 0, 2.5, -0.09, 0.09, roof, bevel=0.03)
        rb.parent = root
        rb.location = (x, y, z + 3.55)
        rb.rotation_euler = (math.radians(-33), 0, 0 if side > 0 else math.pi)
    # gable triangles
    bm = bmesh.new()
    for yy in (y - 1.98, y + 1.98):
        vs = [bm.verts.new(p) for p in ((x - 2.6, yy, z + 2.6), (x + 2.6, yy, z + 2.6), (x, yy, z + 3.55))]
        bm.faces.new(vs)
    gb = _mesh_ob('cabin_gable', bm, [logs[0]], root)
    gb.modifiers.new('thick', 'SOLIDIFY').thickness = 0.1


def _shore_details(root, dock_x):
    rng = random.Random(41)
    rock = _paint('#a7a9b4', rough=0.85, name='rock')
    bm = bmesh.new()
    for i in range(16):
        x = rng.uniform(-60, 50)
        if abs(x - dock_x) < 4:
            continue
        y = _ys(x) + rng.uniform(-0.5, 3)
        r = rng.uniform(0.35, 1.1)
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0,
                                   matrix=Matrix.Translation((x, y, _height(x, y))) @ Matrix.Diagonal((r * 1.2, r, r * 0.6, 1)))
    _mesh_ob('rocks', bm, [rock], root)
    # reeds + cattails on the left shore
    reed = _paint('#6fa83a', rough=0.8, name='reed')
    tail = _paint('#6b3a1c', rough=0.8, name='cattail')
    bm = bmesh.new()
    for i in range(70):
        x = rng.uniform(-30, -18) if i % 2 else rng.uniform(16, 24)
        y = _ys(x) + rng.uniform(-2.5, 0.5)
        h = rng.uniform(0.9, 1.7)
        r = bmesh.ops.create_cone(bm, cap_ends=True, segments=5, radius1=0.035, radius2=0.01, depth=h,
                                  matrix=Matrix.Translation((x, y, h / 2 - 0.1)) @
                                  Matrix.Rotation(rng.uniform(-0.15, 0.15), 4, 'X'))
        if i % 3 == 0:
            r = bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=0.05, radius2=0.05, depth=0.22,
                                      matrix=Matrix.Translation((x, y, h - 0.05)))
            for f in {f for v in r['verts'] for f in v.link_faces}:
                f.material_index = 1
    _mesh_ob('reeds', bm, [reed, tail], root)
    # lily pads (+ a few pink flowers) near the dock
    pad = _paint('#5fae3e', rough=0.6, name='lily_pad')
    pink = _paint('#ff8fb8', rough=0.5, name='lily_flower', emit=0.2)
    bm = bmesh.new()
    for i in range(14):
        x = dock_x + rng.uniform(-6.5, -2.0)
        y = _ys(dock_x) + rng.uniform(-11, -3)
        r = rng.uniform(0.25, 0.45)
        rr = bmesh.ops.create_circle(bm, cap_ends=True, segments=14, radius=r,
                                     matrix=Matrix.Translation((x, y, 0.012)) @ Matrix.Rotation(rng.uniform(0, TAU), 4, 'Z'))
        if i % 4 == 0:
            rr = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.09,
                                            matrix=Matrix.Translation((x, y, 0.06)) @ Matrix.Diagonal((1, 1, 0.6, 1)))
            for f in {f for v in rr['verts'] for f in v.link_faces}:
                f.material_index = 1
    ob = _mesh_ob('lily_pads', bm, [pad, pink], root)
    ob.visible_shadow = False


def _hills(root):
    """Distant hazy hills (pre-hazed colours; no fog volume)."""
    rng = random.Random(7)
    mats = [_paint(c, rough=0.9, name=f'hill_{i}', emit=0.55, emit_col=c) for i, c in
            enumerate(('#9fc2d8', '#b3cfe0', '#8db5cf'))]
    bm = bmesh.new()
    for i in range(14):
        a = math.radians(-70 + 140 * i / 13 + rng.uniform(-4, 4))
        dist = rng.uniform(150, 175)
        x, y = dist * math.sin(a), dist * math.cos(a)
        r = rng.uniform(30, 55)
        h = rng.uniform(22, 42)
        res = bmesh.ops.create_cone(bm, cap_ends=False, segments=9, radius1=r, radius2=r * 0.12, depth=h,
                                    matrix=Matrix.Translation((x, y, h / 2 - 2)) @ Matrix.Rotation(rng.uniform(0, 1), 4, 'Z'))
        for f in {f for v in res['verts'] for f in v.link_faces}:
            f.material_index = i % 3
    ob = _mesh_ob('hills', bm, mats, root)
    ob.visible_shadow = False


# ------------------------------------------------------------------ sky
def _sky(ctx, root):
    w = bpy.data.worlds.new('lake_sky')
    ctx.scene.world = w
    nt = w.node_tree
    N, Lk = nt.nodes, nt.links
    N.clear()
    out = N.new('ShaderNodeOutputWorld')
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ')
    Lk.new(tc.outputs['Generated'], sep.inputs[0])
    ramp = N.new('ShaderNodeValToRGB')
    cr = ramp.color_ramp
    cr.interpolation = 'EASE'
    cr.elements[0].position, cr.elements[0].color = 0.0, hexrgb('#fff0cf')
    cr.elements[1].position, cr.elements[1].color = 0.55, hexrgb('#3d98ea')
    e = cr.elements.new(0.12)
    e.color = hexrgb('#a9dcf6')
    Lk.new(sep.outputs['Z'], ramp.inputs['Fac'])
    bg = N.new('ShaderNodeBackground')
    Lk.new(ramp.outputs['Color'], bg.inputs['Color'])
    lp = N.new('ShaderNodeLightPath')
    mx = N.new('ShaderNodeMix')
    mx.data_type = 'FLOAT'
    Lk.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
    mx.inputs[2].default_value = 0.8       # ambient share for lighting
    mx.inputs[3].default_value = 1.0
    Lk.new(mx.outputs[0], bg.inputs['Strength'])
    Lk.new(bg.outputs[0], out.inputs['Surface'])
    sun = setkit.sun('lake_sun', (48, 0, 32), 3.6, color='#ffdcaa', angle_deg=1.5)
    sun.parent = root
    # puffy clouds
    rng = random.Random(3)
    cm = _paint('#ffffff', rough=0.9, name='lake_cloud', emit=0.6, emit_col='#fffaf0')
    bm = bmesh.new()
    for i in range(7):
        a = math.radians(-55 + 110 * i / 6 + rng.uniform(-6, 6))
        dist = rng.uniform(135, 175)
        cx, cy, cz = dist * math.sin(a), dist * math.cos(a), rng.uniform(32, 58)
        wd, ht = rng.uniform(18, 34), rng.uniform(6, 10)
        n = 5
        for k in range(n):
            u = (k + 0.5) / n - 0.5
            r = ht * rng.uniform(0.55, 0.85) * (1.0 - 0.8 * abs(u) ** 1.5)
            m = Matrix.Translation((cx + u * wd, cy + rng.uniform(-2, 2), cz + r * 0.3)) @ \
                Matrix.Diagonal((r * 1.1, r * 0.8, r * 0.85, 1))
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0, matrix=m)
    ob = _mesh_ob('lake_clouds', bm, [cm], root, smooth=True)
    ob.visible_shadow = False


# ------------------------------------------------------------------ water FX
def _ring_mesh(name, a0, b0, a1, b1, w0, w1, seg=96):
    bm = bmesh.new()
    inner, outer = [], []
    for k in range(seg):
        t = TAU * k / seg
        c, s = math.cos(t), math.sin(t)
        inner.append(bm.verts.new((a0 * c, b0 * s, 0)))
        outer.append(bm.verts.new(((a0 + w0) * c, (b0 + w0) * s, 0)))
    for k in range(seg):
        bm.faces.new((inner[k], outer[k], outer[(k + 1) % seg], inner[(k + 1) % seg]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.shape_key_add(name='Basis')
    grow = ob.shape_key_add(name='grow')
    for k in range(seg):
        t = TAU * k / seg
        c, s = math.cos(t), math.sin(t)
        grow.data[2 * k].co = (a1 * c, b1 * s, 0)
        grow.data[2 * k + 1].co = ((a1 + w1) * c, (b1 + w1) * s, 0)
    return ob


def _ripples(ctx, root, keys, idle, n=4, period=2.0):
    mat = _fade_mat('ripple_ring', '#effcff', 1.0)
    bw = _half_at(0.0, 0.0)
    lo, hi = ctx.fr0 - 10, ctx.fr1 + 10
    rings = []
    for i in range(n):
        ob = _ring_mesh(f'ripple_{i}', HL + 0.05, bw + 0.05, HL + 1.4, bw + 1.9, 0.07, 0.14)
        _link(ob, root)
        ob.location.z = 0.006
        ob.data.materials.append(mat)
        ob.visible_shadow = False
        rings.append(ob)
    for f in range(lo, hi + 1):
        t = f / FPS
        om = abs(_eval(keys, t + 0.5 / FPS) - _eval(keys, t - 0.5 / FPS)) * FPS      # deg/s
        om += abs(idle) * TAU / 3.3 * abs(math.cos(TAU * t / 3.3))
        amp = min(1.0, 0.3 + om / 22.0)
        for i, ob in enumerate(rings):
            u = ((t / period) + i / n) % 1.0
            g = 1 - (1 - u) ** 2
            kb = ob.data.shape_keys.key_blocks['grow']
            kb.value = g
            kb.keyframe_insert('value', frame=f)
            ob.color = (1, 1, 1, amp * min(1.0, u * 8) * (1 - u) ** 1.4)
            ob.keyframe_insert('color', index=3, frame=f)
    return rings


def _splashes(ctx, root, keys):
    ext = _extremes(keys)
    if not ext:
        return
    rng = random.Random(17)
    drop = _paint('#f2fcff', rough=0.2, name='splash_drop', emit=0.6, emit_col='#ffffff')
    foam_m = _fade_mat('splash_foam', '#ffffff', 1.3)
    bw = _half_at(0.0, 0.0)
    lo, hi = ctx.fr0 - 10, ctx.fr1 + 10
    for n, (te, side) in enumerate(ext):
        ts = te - 0.22
        f0 = ctx.F(ts)
        if f0 > hi or f0 + 24 < lo:
            continue
        # foam patch on the dipping side
        bm = bmesh.new()
        segs = 24                      # outward half-annulus (a crescent hugging the dipping side, never inside)
        ins, outs = [], []
        for k in range(segs + 1):
            a = -math.pi / 2 + math.pi * k / segs
            w = 0.25 * math.cos(a) ** 0.5   # thick in the middle, pointed tips
            ins.append(bm.verts.new(((1 - w) * math.cos(a), math.sin(a), 0)))
            outs.append(bm.verts.new((math.cos(a), math.sin(a), 0)))
        for k in range(segs):
            bm.faces.new((ins[k], outs[k], outs[k + 1], ins[k + 1]))
        fo = _mesh_ob(f'splash_foam_{n}', bm, [foam_m], root)
        fo.visible_shadow = False
        fo.location = (side * (bw - 0.02), 0.0, 0.008)
        for df in range(-1, 31):
            u = max(0.0, df / 30)
            fo.scale = (side * (0.2 + 0.6 * u), 1.3 + 0.7 * u, 1)
            fo.color = (1, 1, 1, 0.0 if df < 0 else min(1.0, df / 2) * (1 - u) ** 0.7 * (1.0 if u < 0.85 else (1 - u) / 0.15))
            fo.keyframe_insert('scale', frame=f0 + df)
            fo.keyframe_insert('color', index=3, frame=f0 + df)
        # droplets on ballistic arcs
        for k in range(14):
            r = rng.uniform(0.04, 0.08)
            bm = bmesh.new()
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)
            ob = _mesh_ob(f'splash_{n}_{k}', bm, [drop], root, smooth=True)
            y = rng.uniform(-1.3, 1.3)
            x0 = side * (bw + rng.uniform(0.0, 0.1))
            vx = side * rng.uniform(0.5, 1.4)
            vy = rng.uniform(-0.3, 0.3)
            vz = rng.uniform(2.0, 3.0)
            delay = rng.uniform(0.0, 0.1)
            T = 2 * vz / 9.8
            fs = f0 + int(round(delay * FPS))
            fe = fs + int(math.ceil(T * FPS))
            ob.scale = (0, 0, 0)
            ob.location = (x0, y, 0)
            ob.keyframe_insert('scale', frame=fs - 1)
            ob.keyframe_insert('location', frame=fs - 1)
            for f in range(fs, fe + 1):
                tt = (f - fs) / FPS
                ob.location = (x0 + vx * tt, y + vy * tt, vz * tt - 4.9 * tt * tt)
                sc = 1.0 if tt < T * 0.75 else max(0.0, (T - tt) / (T * 0.25))
                ob.scale = (sc, sc, sc * 1.3)
                ob.keyframe_insert('location', frame=f)
                ob.keyframe_insert('scale', frame=f)
            ob.scale = (0, 0, 0)
            ob.keyframe_insert('scale', frame=fe + 1)


# ------------------------------------------------------------------ build
def build(ctx, tip=None, at=(0, 0), heading=0.0, idle=0.6, sky=True, ripples=True, splash=True):
    at = tuple(at) + (0,) * (3 - len(at))
    root = _link(bpy.data.objects.new('canoe_root', None))
    root.location = at
    root.rotation_euler = (0, 0, math.radians(heading))
    roll = _link(bpy.data.objects.new('canoe_roll', None), root)
    roll.rotation_mode = 'XYZ'

    if sky:
        _sky(ctx, root)
    if ctx.cam is not None and ctx.cam.data.clip_end < 400:
        ctx.cam.data.clip_end = 400

    water = setkit.box('lake_water', -260, 260, -260, 260, -0.02, 0.0, _water_mat(roll), parent=root)
    water.visible_shadow = False
    _ground(root)
    dock_x = 9.0
    _pines(root, dock_x)
    _dock(root, dock_x)
    _cabin(root)
    _shore_details(root, dock_x)
    _hills(root)
    _canoe(roll)

    # roll (about the canoe's long axis, +Y) + a little heave; keyed every frame of the take window
    keys = _tip_keys(tip)
    for f in range(ctx.fr0 - 10, ctx.fr1 + 11):
        t = f / FPS
        r = _eval(keys, t) + idle * math.sin(TAU * t / 3.3)
        roll.rotation_euler = (0, math.radians(r), 0)
        roll.location = (0, 0, -0.025 * min(1.0, abs(r) / 15) + 0.008 * math.sin(TAU * t / 2.1))
        roll.keyframe_insert('rotation_euler', index=1, frame=f)
        roll.keyframe_insert('location', index=2, frame=f)

    if ripples:
        _ripples(ctx, root, keys, idle)
    if splash:
        _splashes(ctx, root, keys)

    ctx.anchor('canoe.boat', (0.0, 0.0, 0.15), 4.0, parent=roll)
    ctx.anchor('canoe.stand', (0.0, 0.0, _zk(0.0) + SKIN), 1.6, parent=roll)
    ctx.anchor('lake.shore', (0.0, _ys(0.0) + 3.0, 1.0), 20.0, parent=root)
    return dict(root=root, roll=roll, water=water)
