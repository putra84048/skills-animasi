# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Stylised sunny city around two open plazas for hero buildings (street along Y at x = 0, plazas at x = -32 / +32).

    city.build(ctx, seed=7, extent=250, sea=True, cars=True, trees=True, skyline=True, sign_text='', storm=None)

Layout (metres, ground z = 0): main street road x -10..+10, sidewalks to +-14; a grid of side streets
(x = +-75, +-150, +-225 ..., y = +-50, +-120, +-190 ...); blocks densely filled with 1-8 storey (3-25 m)
apartment blocks with painted window bands, rooftop water tanks / AC boxes / stair huts, a few parks with trees,
shop awnings on the main street, a few cars; a taller hazy skyline ring (r 290..620) beyond; promenade + sea
strip on -X (x < -258). The two plazas (x -53..-11 and +13..+51, y -21..21) and the street are kept clear.
storm: 0..1 or [[t, v], ...] (only darkens the distance fog colour; lighting comes from sky.py).
sign_text: text on the street-side sign at (12, -30) ('' = blank face; '\\n' for two lines).

Cheap to render: everything is merged into a handful of meshes (buildings / skyline share ONE material that
reads per-face colour attributes; props share one vertex-colour material). Pair with sky.build(ctx, ...,
cloud_z=[176, 205], haze_box=[...]) (see engine/tests/test_city.py for the tested sky settings).
Anchors: city.street (0,-40,0; 30), city.ground (0,0,0; 200), city.skyline (0,0,80; 250), city.sea (-300,0,0; 100),
         city.corner (0,-25,0; 6), city.sign (sign face centre, (12,-30,2.6); 4).
"""
import math
import random

import bmesh
import bpy
from mathutils import Matrix, Vector

import look
from look import hexrgb
from sets.sea import (PAL, N, L, mix_rgb, pal_socket, storm_node, math_node, map_range, storm_keys, set_interp,
                      ensure_clip)
import setkit

# ---------------------------------------------------------------- palette
WALLS = ['#f3e3c3', '#f7efe1', '#e48a5e', '#f2b38a', '#a9cdea', '#acd9bb', '#f3d27a', '#ee9f9a', '#f6d7b0',
         '#d9e7c6', '#c8dff0', '#efc49c']
ROOFS = ['#e8dcc6', '#d8cfbf', '#c9653f', '#bcc6cc']
WINS = ['#4f86c6', '#3d6fae', '#6aa6d9', '#5a7fb8']
TRIM = '#fbf6ec'
SKY_WALLS = ['#e9dcc8', '#d5e2ee', '#efd2b8', '#cfe0d2', '#f1e6d2', '#c9d5e6']
PAVE = '#e7dcc6'
PLAZA = '#efe7d6'
ASPHALT = '#5d6474'
FAR_GROUND = '#ddd3bf'
GRASS = ['#86c25c', '#79b752', '#94c96a']
LEAF = ['#5fa746', '#4f9a3e', '#78b955', '#69ad4a']
CARS = ['#e4493b', '#f5c430', '#3f80d2', '#f7f4ee', '#53b48f', '#f08a3c', '#7d5bc4']
AWN = ['#e4493b', '#2f8f6f', '#f08a3c', '#3f80d2']

FLOOR = 3.0
RESERVE = [(-53.0, -11.0, -21.0, 21.0), (13.0, 51.0, -21.0, 21.0)]   # hero-building plazas (x0, x1, y0, y1)
SIGN_AT = (12.0, -30.0)


def _hit(rects, x0, x1, y0, y1, pad=0.0):
    return any(x0 < b + pad and x1 > a - pad and y0 < d + pad and y1 > c - pad for a, b, c, d in rects)


# ---------------------------------------------------------------- one-bmesh builder with colour attributes
class MeshB:
    """Collects boxes/cylinders/blobs in one bmesh; per-loop float-colour layers carry the paint."""

    def __init__(self, layers=('col',), floats=()):
        self.bm = bmesh.new()
        self.L = {n: self.bm.loops.layers.float_color.new(n) for n in layers}
        self.F = {n: self.bm.loops.layers.float.new(n) for n in floats}
        self.dead = []

    def _paint(self, faces, side=None, top=None, extra=None, smooth=False):
        for f in faces:
            f.smooth = smooth
            up = f.normal.z > 0.5
            for name, (cs, ct) in (side or {}).items():
                c = ct if (up and ct is not None) else cs
                for lp in f.loops:
                    lp[self.L[name]] = c
            for name, v in (extra or {}).items():
                for lp in f.loops:
                    lp[self.F[name]] = v

    def poly(self, pts, faces, cols, extra=None, smooth=False, skip_bottom=False):
        """Add a convex shell from points + face index tuples (winding fixed outward from the centroid).
        Built with verts.new/faces.new: bmesh.ops scale with the whole mesh and get slow on big merged sets."""
        bm = self.bm
        vs = [bm.verts.new(c) for c in pts]
        n = len(pts)
        cen = Vector((sum(p[0] for p in pts) / n, sum(p[1] for p in pts) / n, sum(p[2] for p in pts) / n))
        fs = []
        for idx in faces:
            f = bm.faces.new([vs[i] for i in idx])
            f.normal_update()
            if f.normal.dot(f.calc_center_median() - cen) < 0:
                f.normal_flip()
            if skip_bottom and f.normal.z < -0.5:
                self.dead.append(f)
                continue
            fs.append(f)
        self._paint(fs, cols, extra=extra, smooth=smooth)
        return fs

    def box(self, x0, x1, y0, y1, z0, z1, cols, extra=None, bottom=False):
        pts = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
               (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
        faces = [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        if bottom:
            faces.append((0, 3, 2, 1))
        return self.poly(pts, faces, cols, extra=extra)

    def cyl(self, x, y, z0, z1, r, cols, seg=10, r2=None, smooth=False):
        r2 = r if r2 is None else r2
        pts = [(x + r * math.cos(2 * math.pi * i / seg), y + r * math.sin(2 * math.pi * i / seg), z0) for i in range(seg)]
        pts += [(x + r2 * math.cos(2 * math.pi * i / seg), y + r2 * math.sin(2 * math.pi * i / seg), z1) for i in range(seg)]
        faces = [(i, (i + 1) % seg, seg + (i + 1) % seg, seg + i) for i in range(seg)]
        faces.append(tuple(range(seg, 2 * seg)))
        self.poly(pts, faces, cols, smooth=smooth)

    _ico = {}

    def blob(self, x, y, z, rx, ry, rz, cols, sub=1):
        if sub not in MeshB._ico:
            t = bmesh.new()
            bmesh.ops.create_icosphere(t, subdivisions=sub, radius=1.0)
            t.verts.index_update()
            MeshB._ico[sub] = ([tuple(v.co) for v in t.verts], [tuple(v.index for v in f.verts) for f in t.faces])
            t.free()
        P, Fc = MeshB._ico[sub]
        self.poly([(x + px * rx, y + py * ry, z + pz * rz) for px, py, pz in P], Fc, cols, smooth=True)

    def gable(self, x0, x1, y0, y1, z0, h, cols, along_x=True):
        """Pitched roof prism over a footprint (ridge along x or y)."""
        if along_x:
            ym = (y0 + y1) / 2
            p = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, ym, z0 + h), (x1, ym, z0 + h)]
            faces = [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)]
        else:
            xm = (x0 + x1) / 2
            p = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (xm, y0, z0 + h), (xm, y1, z0 + h)]
            faces = [(1, 2, 5, 4), (3, 0, 4, 5), (0, 1, 4), (2, 3, 5)]
        self.poly(p, faces, cols)

    def finish(self, name, mats, parent=None):
        me = bpy.data.meshes.new(name)
        if self.dead:
            bmesh.ops.delete(self.bm, geom=self.dead, context='FACES_ONLY')
        self.bm.to_mesh(me)
        self.bm.free()
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        for m in mats:
            me.materials.append(m)
        if parent is not None:
            ob.parent = parent
        return ob


def C(h):
    return hexrgb(h)


# ---------------------------------------------------------------- materials
def _fog_out(nt, shader, S, near=(260.0, 1500.0), storm_near=(110.0, 650.0), top=0.8):
    """Mix a surface shader toward the haze colour by camera distance (closer fog in storm)."""
    cam = nt.nodes.new('ShaderNodeCameraData')
    lo = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', S, storm_near[0] - near[0]), near[0])
    hi = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', S, storm_near[1] - near[1]), near[1])
    fog = math_node(nt, 'MULTIPLY', map_range(nt, cam.outputs['View Distance'], lo, hi), top)
    em = N(nt, 'ShaderNodeEmission')
    L(nt, pal_socket(nt, 'haze', S), em.inputs['Color'])
    ms = N(nt, 'ShaderNodeMixShader')
    L(nt, fog, ms.inputs[0])
    L(nt, shader, ms.inputs[1])
    L(nt, em.outputs[0], ms.inputs[2])
    out = N(nt, 'ShaderNodeOutputMaterial')
    L(nt, ms.outputs[0], out.inputs['Surface'])


def _attr(nt, name, kind='Color'):
    a = nt.nodes.new('ShaderNodeAttribute')
    a.attribute_name = name
    return a.outputs[kind]


def _window_mat(keys, name='city_blocks_mat', floor=FLOOR):
    """Painted walls + window bands from world position. Attributes: wall (side colour, roof colour on top faces),
    win (window colour; alpha 1 = ribbon windows, 0 = punched windows), top (roof z, no windows above top-0.7)."""
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    S = storm_node(nt, keys)
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    pos = nt.nodes.new('ShaderNodeSeparateXYZ')
    L(nt, geo.outputs['Position'], pos.inputs[0])
    nrm = nt.nodes.new('ShaderNodeSeparateXYZ')
    L(nt, geo.outputs['Normal'], nrm.inputs[0])
    side = math_node(nt, 'LESS_THAN', math_node(nt, 'ABSOLUTE', nrm.outputs['Z']), 0.5)
    z = pos.outputs['Z']
    fz = math_node(nt, 'FRACT', math_node(nt, 'DIVIDE', z, floor))
    band = math_node(nt, 'MULTIPLY', math_node(nt, 'GREATER_THAN', fz, 0.34), math_node(nt, 'LESS_THAN', fz, 0.80))
    sill = math_node(nt, 'MULTIPLY', math_node(nt, 'GREATER_THAN', fz, 0.27), math_node(nt, 'LESS_THAN', fz, 0.34))
    # columns: punched windows along the face (x + y works for faces facing X or Y)
    u = math_node(nt, 'FRACT', math_node(nt, 'DIVIDE', math_node(nt, 'ADD', pos.outputs['X'], pos.outputs['Y']), 2.7))
    colm = math_node(nt, 'MULTIPLY', math_node(nt, 'GREATER_THAN', u, 0.22), math_node(nt, 'LESS_THAN', u, 0.78))
    win = nt.nodes.new('ShaderNodeAttribute')
    win.attribute_name = 'win'
    colm = math_node(nt, 'MAXIMUM', colm, win.outputs['Alpha'])
    top = _attr(nt, 'top', 'Fac')
    below = math_node(nt, 'LESS_THAN', z, math_node(nt, 'SUBTRACT', top, 0.7))
    above_gf = math_node(nt, 'GREATER_THAN', z, floor)
    upper = math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', band, colm), above_gf)
    # ground floor: tall shop windows
    gf = math_node(nt, 'MULTIPLY', math_node(nt, 'GREATER_THAN', z, 0.5), math_node(nt, 'LESS_THAN', z, 2.45))
    ug = math_node(nt, 'FRACT', math_node(nt, 'DIVIDE', math_node(nt, 'ADD', pos.outputs['X'], pos.outputs['Y']), 5.4))
    gf = math_node(nt, 'MULTIPLY', gf, math_node(nt, 'MULTIPLY', math_node(nt, 'GREATER_THAN', ug, 0.1),
                                                 math_node(nt, 'LESS_THAN', ug, 0.9)))
    wmask = math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', math_node(nt, 'MAXIMUM', upper, gf), below), side)
    smask = math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', sill, above_gf), below), side)
    wall = _attr(nt, 'wall')
    wallc = mix_rgb(nt, smask, wall, C(TRIM))
    # windows: glass colour, a little lighter toward the top of each pane (painted sky reflection)
    wv = map_range(nt, fz, 0.34, 0.80)
    glass = mix_rgb(nt, math_node(nt, 'MULTIPLY', wv, 0.45), win.outputs['Color'], C('#cfe6fb'))
    base = mix_rgb(nt, wmask, wallc, glass)
    bsdf = N(nt, 'ShaderNodeBsdfPrincipled')
    L(nt, base, bsdf.inputs['Base Color'])
    L(nt, map_range(nt, wmask, 0, 1, 0.85, 0.35, smooth=False), bsdf.inputs['Roughness'])
    bsdf.inputs['Specular IOR Level'].default_value = 0.25
    _fog_out(nt, bsdf.outputs[0], S)
    set_interp(nt, 'LINEAR')
    return m


def _vc_mat(keys, name='city_props_mat', rough=0.8):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    S = storm_node(nt, keys)
    bsdf = N(nt, 'ShaderNodeBsdfPrincipled', Roughness=rough)
    bsdf.inputs['Specular IOR Level'].default_value = 0.25
    L(nt, _attr(nt, 'col'), bsdf.inputs['Base Color'])
    _fog_out(nt, bsdf.outputs[0], S)
    set_interp(nt, 'LINEAR')
    return m


def _sea_mat(keys):
    """Flat stylised sea: deep-to-light blue by distance, painted wave dashes, fog at the horizon."""
    m = bpy.data.materials.new('city_sea_mat')
    nt = m.node_tree
    nt.nodes.clear()
    S = storm_node(nt, keys)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (0.03, 0.09, 1)
    L(nt, tc.outputs['Object'], mp.inputs['Vector'])
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.inputs['Scale'].default_value = 1.0
    wv.inputs['Distortion'].default_value = 6.0
    wv.inputs['Detail'].default_value = 1.0
    L(nt, mp.outputs[0], wv.inputs['Vector'])
    dash = map_range(nt, wv.outputs['Fac'], 0.86, 0.95)
    deep = pal_socket(nt, 'deep', S)
    lite = pal_socket(nt, 'light', S)
    col = mix_rgb(nt, 0.35, deep, lite)
    col = mix_rgb(nt, math_node(nt, 'MULTIPLY', dash, 0.6), col, C('#e8fbff'))
    bsdf = N(nt, 'ShaderNodeBsdfPrincipled', Roughness=0.25)
    L(nt, col, bsdf.inputs['Base Color'])
    _fog_out(nt, bsdf.outputs[0], S, near=(200.0, 1600.0), storm_near=(90.0, 600.0), top=0.9)
    set_interp(nt, 'LINEAR')
    return m


# ---------------------------------------------------------------- layout
def _streets(extent):
    """X positions of streets running along Y, Y positions of streets running along X, with half widths
    (road half width, sidewalk)."""
    xs = [(0.0, 10.0, 4.0)]
    k = 1
    while 75 * k < extent - 20:
        xs += [(75.0 * k, 5.0, 3.0), (-75.0 * k, 5.0, 3.0)]
        k += 1
    ys = []
    k = 0
    while 50 + 70 * k < extent - 20:
        ys += [(50.0 + 70 * k, 5.0, 3.0), (-50.0 - 70 * k, 5.0, 3.0)]
        k += 1
    return sorted(xs), sorted(ys)


def _blocks(extent, xs, ys, west):
    """Block rects between road edges -> [(x0, x1, y0, y1, sidewalk per side (w, e, s, n))]."""
    xe = [(west, None, 3.0)] + [(c - h, c + h, s) for c, h, s in xs] + [(extent, None, 3.0)]
    ye = [(-extent, None, 3.0)] + [(c - h, c + h, s) for c, h, s in ys] + [(extent, None, 3.0)]

    def spans(edges):
        out = []
        for a, b in zip(edges, edges[1:]):
            lo = a[1] if a[1] is not None else a[0]
            hi = b[0]
            out.append((lo, hi, a[2], b[2]))
        return out

    res = []
    for x0, x1, sw, se in spans(xe):
        for y0, y1, ss, sn in spans(ye):
            res.append((x0, x1, y0, y1, (sw, se, ss, sn)))
    return res


def _split(rng, x0, x1, y0, y1, lots, lo=11.0, hi=26.0):
    w, h = x1 - x0, y1 - y0
    if w <= hi and h <= hi:
        lots.append((x0, x1, y0, y1))
        return
    if w >= h:
        c = x0 + w * rng.uniform(0.35, 0.65)
        c = min(max(c, x0 + lo), x1 - lo) if w > 2 * lo else x0 + w / 2
        _split(rng, x0, c, y0, y1, lots, lo, hi)
        _split(rng, c, x1, y0, y1, lots, lo, hi)
    else:
        c = y0 + h * rng.uniform(0.35, 0.65)
        c = min(max(c, y0 + lo), y1 - lo) if h > 2 * lo else y0 + h / 2
        _split(rng, x0, x1, y0, c, lots, lo, hi)
        _split(rng, x0, x1, c, y1, lots, lo, hi)


# ---------------------------------------------------------------- pieces
def _building(B, P, rng, x0, x1, y0, y1, floors, walls=WALLS, floor_h=FLOOR, details=True, main_face=None):
    wall = C(rng.choice(walls))
    roof = C(rng.choice(ROOFS))
    win = list(C(rng.choice(WINS)))
    win[3] = 1.0 if rng.random() < 0.22 else 0.0           # ribbon windows on some blocks
    win = tuple(win)
    H = floors * floor_h + 0.6
    pitched = floors <= 3 and rng.random() < 0.35 and details
    B.box(x0, x1, y0, y1, 0.0, H, {'wall': (wall, roof), 'win': (win, win)}, extra={'top': H})
    if not details:
        return H
    trim = C(TRIM) if rng.random() < 0.6 else roof
    if pitched:
        along_x = (x1 - x0) >= (y1 - y0)
        P.gable(x0 - 0.4, x1 + 0.4, y0 - 0.4, y1 + 0.4, H, min(x1 - x0, y1 - y0) * 0.32,
                {'col': (C('#c9653f'), C('#c9653f'))}, along_x)
        return H
    # parapet lip
    t = 0.35
    for bx in ((x0, x1, y0, y0 + t), (x0, x1, y1 - t, y1), (x0, x0 + t, y0, y1), (x1 - t, x1, y0, y1)):
        P.box(*bx, H, H + 0.55, {'col': (trim, trim)})
    w, d = x1 - x0, y1 - y0
    # setback top floor on some bigger blocks
    if floors >= 4 and w > 12 and d > 12 and rng.random() < 0.35:
        ix, iy = w * rng.uniform(0.2, 0.3), d * rng.uniform(0.2, 0.3)
        H2 = H + floor_h
        B.box(x0 + ix, x1 - ix, y0 + iy, y1 - iy, H, H2, {'wall': (wall, roof), 'win': (win, win)},
              extra={'top': H2})
        H_top = H2
    else:
        H_top = H
        ix = iy = 0.0
    # rooftop kit
    cx0, cx1, cy0, cy1 = x0 + 1.5, x1 - 1.5, y0 + 1.5, y1 - 1.5
    if cx1 - cx0 > 4 and cy1 - cy0 > 4:
        grey = C('#d6d9dc')
        for _ in range(rng.randint(1, 3)):
            ax, ay = rng.uniform(cx0, cx1 - 1.4), rng.uniform(cy0, cy1 - 1.0)
            P.box(ax, ax + 1.4, ay, ay + 1.0, H_top if ix == 0 or not (x0 + ix < ax < x1 - ix) else H_top, H_top + 0.9,
                  {'col': (grey, C('#eceeef'))})
        if rng.random() < 0.45:
            tx, ty = rng.uniform(cx0 + 1.4, cx1 - 1.4), rng.uniform(cy0 + 1.4, cy1 - 1.4)
            tc = C(rng.choice(['#4f86c6', '#c9653f', '#e8e2d4', '#7aa7c7']))
            leg = C('#6e6a66')
            for lx, ly in ((-0.8, -0.8), (0.8, -0.8), (-0.8, 0.8), (0.8, 0.8)):
                P.box(tx + lx - 0.12, tx + lx + 0.12, ty + ly - 0.12, ty + ly + 0.12, H_top, H_top + 1.4,
                      {'col': (leg, leg)})
            P.cyl(tx, ty, H_top + 1.4, H_top + 3.6, 1.25, {'col': (tc, tc)}, seg=12, smooth=False)
            P.cyl(tx, ty, H_top + 3.6, H_top + 4.2, 1.25, {'col': (tc, tc)}, seg=12, r2=0.25)
        if rng.random() < 0.3:
            sx, sy = rng.uniform(cx0, cx1 - 3), rng.uniform(cy0, cy1 - 2.5)
            P.box(sx, sx + 3, sy, sy + 2.5, H_top, H_top + 2.6, {'col': (wall, roof)})
    # shop awning on the main-street face
    if main_face:
        side, fx = main_face
        ac = C(rng.choice(AWN))
        if side > 0:   # face at x = fx facing +X
            P.box(fx, fx + 1.6, y0 + 1, y1 - 1, 2.55, 2.85, {'col': (ac, ac)}, bottom=True)
        else:
            P.box(fx - 1.6, fx, y0 + 1, y1 - 1, 2.55, 2.85, {'col': (ac, ac)}, bottom=True)
    return H_top


def _tree(P, rng, x, y, s=1.0):
    trunk = C('#8a5a3a')
    P.cyl(x, y, 0.15, 2.6 * s, 0.22 * s, {'col': (trunk, trunk)}, seg=6)
    g = C(rng.choice(LEAF))
    r = rng.uniform(1.9, 2.5) * s
    P.blob(x, y, 2.6 * s + r * 0.7, r, r, r * 0.95, {'col': (g, g)}, sub=2)


def _car(P, rng, x, y, along_y=True):
    body = C(rng.choice(CARS))
    glass = C('#3a5a86')
    tyre = C('#2a2b30')
    L_, W = 4.3, 1.9
    if along_y:
        bx = (x - W / 2, x + W / 2, y - L_ / 2, y + L_ / 2)
        cb = (x - W / 2 + 0.15, x + W / 2 - 0.15, y - 1.0, y + 1.1)
    else:
        bx = (x - L_ / 2, x + L_ / 2, y - W / 2, y + W / 2)
        cb = (x - 1.0, x + 1.1, y - W / 2 + 0.15, y + W / 2 - 0.15)
    P.box(*bx, 0.35, 1.15, {'col': (body, body)})
    P.box(*cb, 1.15, 1.85, {'col': (glass, body)})
    for a in (-1, 1):
        for b in (-1, 1):
            if along_y:
                cx, cy = x + a * (W / 2 - 0.05), y + b * 1.35
                P.box(cx - 0.18, cx + 0.18, cy - 0.4, cy + 0.4, 0.0, 0.75, {'col': (tyre, tyre)})
            else:
                cx, cy = x + b * 1.35, y + a * (W / 2 - 0.05)
                P.box(cx - 0.4, cx + 0.4, cy - 0.18, cy + 0.18, 0.0, 0.75, {'col': (tyre, tyre)})


def _sign(ctx, text, mat_text, lit=False):
    x, y = SIGN_AT
    post = look_mat('#5b6270')
    face = look.paint('#f7c948', 0.6, name='city_sign_lit', emit=1.1, emit_col='#f7c948') if lit else look_mat('#f7c948')   # lit: reads in a storm
    edge = look_mat('#2f3440')
    setkit.cyl('city_sign_post_l', x - 1.15, y, 0.0, 3.5, 0.07, post, verts=8)
    setkit.cyl('city_sign_post_r', x + 1.15, y, 0.0, 3.5, 0.07, post, verts=8)
    setkit.box('city_sign_edge', x - 1.4, x + 1.4, y - 0.03, y + 0.06, 1.85, 3.45, edge)
    setkit.box('city_sign_face', x - 1.3, x + 1.3, y - 0.07, y + 0.05, 1.95, 3.35, face)
    if text:
        tob = setkit.text('city_sign_text', text, (x, y - 0.075, 2.65), 0.5, mat_text)
        bpy.context.view_layer.update()
        dx, dz = tob.dimensions.x, tob.dimensions.y
        s = min(2.3 / max(dx, 1e-3), 1.15 / max(dz, 1e-3), 1.0)
        tob.scale = (s, s, 1.0)
    ctx.anchor('city.sign', (x, y, 2.65), 4)


_mcache = {}


def look_mat(h):
    try:
        ok = h in _mcache and _mcache[h].name in bpy.data.materials
    except ReferenceError:              # scene was reset (factory settings) since it was cached
        ok = False
    if not ok:
        m = bpy.data.materials.new(f'city_{h}')
        nt = m.node_tree
        b = nt.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = C(h)
        b.inputs['Roughness'].default_value = 0.6
        _mcache[h] = m
    return _mcache[h]


# ---------------------------------------------------------------- build
def build(ctx, seed=7, extent=250, sea=True, cars=True, trees=True, skyline=True, sign_text='', storm=None, sign_lit=False):
    keys = storm_keys(ctx, storm)
    ensure_clip(ctx, 2600.0)
    rng = random.Random(seed)
    west = -245.0 if (sea and extent >= 245) else -float(extent)
    xs, ys = _streets(extent)

    B = MeshB(layers=('wall', 'win'), floats=('top',))     # buildings
    P = MeshB(layers=('col',))                              # ground slabs, markings, roof kit, trees, cars

    # ---- ground: far plain, asphalt over the city, raised block slabs (sidewalks) -----------------
    far = C(FAR_GROUND)
    P.box(-258.0 if sea else -2500, 2500, -2500, 2500, -0.3, -0.05, {'col': (far, far)})
    asp = C(ASPHALT)
    P.box(west - 10, extent + 8, -extent - 8, extent + 8, -0.1, 0.0, {'col': (asp, asp)})
    P.box(-10, 10, -900, 900, -0.1, 0.0, {'col': (asp, asp)})          # main street runs on to the horizon
    pave, plaza = C(PAVE), C(PLAZA)
    lots = []
    for x0, x1, y0, y1, (sw, se, ss, sn) in _blocks(extent, xs, ys, west):
        if x1 - x0 < 6 or y1 - y0 < 6:
            continue
        P.box(x0, x1, y0, y1, 0.0, 0.18, {'col': (pave, pave)})
        sw_ = 4.0 if abs(x0 - 10) < 0.1 else sw
        se_ = 4.0 if abs(x1 + 10) < 0.1 else se
        ix0, ix1, iy0, iy1 = x0 + sw_, x1 - se_, y0 + ss, y1 - sn
        sub = []
        _split(rng, ix0, ix1, iy0, iy1, sub)
        for lx0, lx1, ly0, ly1 in sub:
            lots.append((lx0, lx1, ly0, ly1, abs(x0 - 10) < 0.1, abs(x1 + 10) < 0.1))
    # tower plazas
    for a, b, c, d in RESERVE:
        P.box(a, b, c, d, 0.18, 0.24, {'col': (plaza, plaza)})
        for k in range(1, 6):                                                # paving joints
            yy = c + (d - c) * k / 6
            P.box(a + 0.5, b - 0.5, yy - 0.06, yy + 0.06, 0.24, 0.245, {'col': (pave, pave)})

    # ---- road markings ---------------------------------------------------------------------------
    white, yel = C('#f6f4ee'), C('#f2c94c')
    L0 = -900
    for sx in (-0.25, 0.25):
        P.box(sx - 0.09, sx + 0.09, -900, 900, 0.0, 0.03, {'col': (yel, yel)})
    for lx in (-5.0, 5.0):
        y = L0
        while y < 900:
            P.box(lx - 0.09, lx + 0.09, y, y + 3.0, 0.0, 0.03, {'col': (white, white)})
            y += 9.0
    for cy, h, _ in ys:                      # zebra crossings over the main street
        for yy in (cy - h - 2.6, cy + h + 0.6):
            for k in range(9):
                xx = -9 + k * 2.1
                P.box(xx, xx + 1.0, yy, yy + 2.0, 0.0, 0.03, {'col': (white, white)})
    for cx, h, _ in xs:                      # centre dashes on side streets
        if cx == 0:
            continue
        y = -extent
        while y < extent:
            P.box(cx - 0.08, cx + 0.08, y, y + 2.5, 0.0, 0.03, {'col': (white, white)})
            y += 7.0

    # ---- buildings -------------------------------------------------------------------------------
    n_build = n_park = 0
    for lx0, lx1, ly0, ly1, west_main, east_main in lots:
        g = rng.uniform(1.0, 1.8)
        x0, x1, y0, y1 = lx0 + g / 2, lx1 - g / 2, ly0 + g / 2, ly1 - g / 2
        if x1 - x0 < 5 or y1 - y0 < 5:
            continue
        if _hit(RESERVE, x0, x1, y0, y1, pad=2.5):
            continue
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        d = math.hypot(cx, cy)
        near_tower = abs(cy) < 48 and abs(cx) < 72
        if rng.random() < (0.05 if d < 120 else 0.09) and not near_tower:
            gcol = C(rng.choice(GRASS))
            P.box(lx0, lx1, ly0, ly1, 0.18, 0.28, {'col': (gcol, gcol)})
            if trees:
                for _ in range(int((lx1 - lx0) * (ly1 - ly0) / 45) + 1):
                    _tree(P, rng, rng.uniform(lx0 + 2, lx1 - 2), rng.uniform(ly0 + 2, ly1 - 2), rng.uniform(0.9, 1.3))
            n_park += 1
            continue
        # height: 1..8 floors (3..25 m), a little taller toward the centre, low on the waterfront
        bias = 1.0 - min(1.0, d / 260)
        fl = 1 + int(rng.betavariate(1.6, 2.6) * 6 + bias * rng.uniform(0, 2.4))
        if near_tower:
            fl = min(fl, 4)
        if cx < -215:
            fl = min(fl, 3)
        fl = max(1, min(8, fl))
        # main-street faces: lots east of the street (west_main) face -X at x0; lots west of it face +X at x1
        mf = (-1, x0) if west_main else ((1, x1) if east_main else None)
        _building(B, P, rng, x0, x1, y0, y1, fl, main_face=mf if fl >= 2 and rng.random() < 0.6 else None)
        n_build += 1

    # ---- street trees (main street sidewalks) ------------------------------------------------------
    if trees:
        for sx in (-12.6, 12.6):
            y = -extent + 6
            while y < extent:
                clear = (abs(y) < 23) or any(abs(y - c) < h + 4 for c, h, _ in ys) or \
                    (abs(sx - SIGN_AT[0]) < 1 and abs(y - SIGN_AT[1]) < 5)
                if not clear:
                    _tree(P, rng, sx, y, rng.uniform(0.85, 1.05))
                y += 11.0

    # ---- cars ---------------------------------------------------------------------------------------
    if cars:
        lanes = (-7.5, -2.6, 2.6, 7.5)
        for k in range(12):
            y = rng.uniform(-extent + 10, extent - 10)
            if abs(y - SIGN_AT[1]) < 8 or -32 < y < -20:
                y += 18
            _car(P, rng, rng.choice(lanes), y)
        for k in range(14):
            cy, h, _ = rng.choice(ys)
            x = rng.uniform(-extent + 10, extent - 10)
            if abs(x) < 16:
                x += 30
            _car(P, rng, x, cy + rng.choice((-2.4, 2.4)), along_y=False)

    # ---- sea + promenade ---------------------------------------------------------------------------
    sea_ob = None
    if sea:
        prom = C('#f1e4c8')
        P.box(-258, west - 10, -2500, 2500, -0.6, 0.25, {'col': (prom, prom)}, bottom=True)
        rail = C('#f6f4ee')
        P.box(-258, -257.6, -2500, 2500, 0.25, 1.1, {'col': (rail, rail)})
        if trees:
            y = -extent
            while y < extent:
                _tree(P, rng, -253.0, y, 1.1)
                y += 14
        sea_ob = setkit.box('city_sea', -3000, -258, -3000, 3000, -1.2, -0.7, _sea_mat(keys))
        sea_ob.visible_shadow = False

    blocks_ob = B.finish('city_blocks', [_window_mat(keys)])
    props_ob = P.finish('city_props', [_vc_mat(keys)])

    # ---- distant skyline ring ----------------------------------------------------------------------
    sky_ob = None
    if skyline:
        S = MeshB(layers=('wall', 'win'), floats=('top',))
        SP = MeshB(layers=('col',))
        srng = random.Random(seed * 31 + 1)
        placed = []
        for _ in range(900):
            a = srng.uniform(0, 2 * math.pi)
            r = srng.uniform(extent + 40, extent + 370)
            x, y = math.sin(a) * r, math.cos(a) * r
            if sea and x < -270:
                continue
            w, d = srng.uniform(14, 30), srng.uniform(14, 30)
            if _hit(placed, x - w / 2, x + w / 2, y - d / 2, y + d / 2, pad=3):
                continue
            if abs(x) < 16:          # keep the main-street vista open
                continue
            placed.append((x - w / 2, x + w / 2, y - d / 2, y + d / 2))
            t = (r - extent - 40) / 370.0
            fl = int(srng.uniform(8, 16) + t * srng.uniform(0, 14) + (srng.random() < 0.15) * srng.uniform(4, 10))
            _building(S, SP, srng, x - w / 2, x + w / 2, y - d / 2, y + d / 2, fl, walls=SKY_WALLS,
                      floor_h=3.5, details=srng.random() < 0.5)
            if len(placed) > 260:
                break
        sky_ob = S.finish('city_skyline', [_window_mat(keys, 'city_skyline_mat', floor=3.5)])
        SP.finish('city_skyline_props', [props_ob.data.materials[0]])

    _sign(ctx, sign_text, look_mat('#1f2430'), lit=sign_lit)

    ctx.anchor('city.street', (0, -40, 0), 30)
    ctx.anchor('city.ground', (0, 0, 0), 200)
    ctx.anchor('city.skyline', (0, 0, 80), 250)
    ctx.anchor('city.sea', (-300, 0, 0), 100)
    ctx.anchor('city.corner', (0, -25, 0), 6)
    print(f'city: {n_build} buildings, {n_park} parks, {len(blocks_ob.data.polygons) + len(props_ob.data.polygons)} faces'
          + (f', skyline {len(sky_ob.data.polygons)}' if sky_ob else ''))
    return blocks_ob
