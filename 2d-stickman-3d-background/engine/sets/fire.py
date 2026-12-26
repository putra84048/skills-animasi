# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Realistic fire FX, EEVEE-cheap: shaded emissive blobs for body and silhouette, soft shader cards for
flame tongues, smoke and dust. No volumes. Every function is callable from a plan: {"call": "sets.fire.<fn>", ...}.

erupt(ctx, t, at=(0, 45, 11), scale=1.0, throw=None, soldiers=8, debris=56, flash=True, ground_z=0.0, seed=7, life=5.0)
    Fuel-tank blast. scale 1 = a tank of radius 10 m (fireball about 60 m wide, rolling mushroom rising past 70 m by t+2).
    at        centre of the thing that blows up: anchor (`tank.body`), [x, y, z] or Object.
    throw     actor ids to fling (flail, spin, land sprawled, thrown when the shock front reaches them, stays down).
    soldiers  extra generic soldier cards thrown on the camera side of the blast (0 = none).
    flash     one-frame white-out (keyed scene exposure, about 5 frames, returns to 0).
    Timeline: t white core; t+0.2 fireball about 40 m wide, dust ring leaving; t+0.5 full width, debris arcing;
    t+1 rolling orange cap with soot starting; t+2 mushroom with black crown and orange inside.

flame_wall(ctx, t0, t1, start, direction, width=70, speed=30, height=16, scorch=True, ground_z=0.0, seed=21)
    A rolling front of fire travelling from `start` along `direction` ([dx, dy]) between t0 and t1, leaving ground
    flames, rising black smoke and a scorched strip (revealed by the front, z = ground + 0.22).

smoke(ctx, t0, t1, at, n=18, clear_at=None, spread=6.0, size=9.0, rise=4.0, wind=(1.2, 0.3), tint='#1c1a1a', seed=31)
    Dark drifting smoke; already running at t0. clear_at: fades out over 1.2 s from then. `at`: one point or a list.

smoulder(ctx, at_list=None, t0=None, t1=None, scale=1.0, at=None, embers=6, seed=41)
    Small flames and rising embers at each point (anchors, [x, y, z] or Objects). Times default to the whole take.

Shared shaders: `_mat_fireball` reads heat from Object Color R; `_mat_flame` scrolls fbm on a card; `_mat_smoke` reads tint and
opacity from Object Color. Keys only inside [ctx.fr0-10, ctx.fr1+10]; everything is seeded.
"""
import math
import random

import bpy
import bmesh
from mathutils import Vector, noise

import core
import look
from core import F
from look import hexrgb
from sets.sea import N, L, math_node, map_range, set_interp, fcurves_of
from sets.capsize import _del_keys, _busy_end

FPS = 30
TAU = 2 * math.pi
EPS = 1e-3
G = 9.8


# ------------------------------------------------------------------ small helpers
def _xyz(ctx, v):
    if isinstance(v, str):
        v = ctx.anchors[v] if v in ctx.anchors else ctx.actors[v].root
    if isinstance(v, bpy.types.Object):
        bpy.context.view_layer.update()
        return v.matrix_world.translation.copy()
    v = list(v)
    return Vector((v[0], v[1], v[2] if len(v) > 2 else 0.0))


def _E(tau, k):
    return 1.0 - math.exp(-max(0.0, tau) / k)


def _coll(ctx):
    return ctx.scene.collection


def _empty(ctx, name, parent=None):
    e = bpy.data.objects.new(name, None)
    _coll(ctx).objects.link(e)
    e.parent = parent
    return e


def _window(ctx, f0, f1):
    """Clamp [f0, f1] to the keyable window; None if they do not overlap."""
    a, b = max(f0, ctx.fr0 - 10), min(f1, ctx.fr1 + 10)
    return (a, b) if b >= a else None


def _sample_frames(ctx, f0, life_frames, dense=15, mid=30):
    """Every frame just after the event, sparser later (fast expansion needs the detail, slow rolling does not)."""
    fs = []
    f = f0
    while f <= f0 + life_frames:
        fs.append(f)
        k = f - f0
        f += 1 if k < dense else (2 if k < dense + mid else 3)
    w = _window(ctx, f0, f0 + life_frames)
    if w is None:
        return []
    return [x for x in fs if w[0] <= x <= w[1]]


def _hide_until(ob, ctx, f_on):
    """Hidden before f_on (keys clamped to the take window)."""
    a = max(ctx.fr0 - 10, f_on - 1)
    ob.hide_render = True
    ob.keyframe_insert('hide_render', frame=a)
    if f_on >= ctx.fr0 - 10:
        ob.hide_render = False
        ob.keyframe_insert('hide_render', frame=max(a + 1, f_on))
    for fc in fcurves_of(ob):
        if fc.data_path == 'hide_render':
            for kp in fc.keyframe_points:
                kp.interpolation = 'CONSTANT'


def _face_cam(ob, ctx):
    c = ob.constraints.new('COPY_ROTATION')
    c.target = ctx.cam


def _blended(m):
    try:
        m.surface_render_method = 'BLENDED'
    except Exception:
        m.blend_method = 'BLEND'
    m.use_backface_culling = False
    try:
        m.use_transparent_shadow = True
    except Exception:
        pass


def _ramp(nt, fac, stops):
    r = nt.nodes.new('ShaderNodeValToRGB')
    cr = r.color_ramp
    while len(cr.elements) > 1:
        cr.elements.remove(cr.elements[-1])
    cr.elements[0].position = stops[0][0]
    cr.elements[0].color = (*stops[0][1], 1)
    for p, c in stops[1:]:
        e = cr.elements.new(p)
        e.color = (*c, 1)
    L(nt, fac, r.inputs[0])
    return r.outputs[0]


def _uv_rand(nt, rand_mult):
    """(separated UV, Object Random * rand_mult) for card shaders."""
    uv = nt.nodes.new('ShaderNodeUVMap').outputs[0]
    sep = N(nt, 'ShaderNodeSeparateXYZ')
    L(nt, uv, sep.inputs[0])
    oi = N(nt, 'ShaderNodeObjectInfo')
    return sep.outputs[0], sep.outputs[1], math_node(nt, 'MULTIPLY', oi.outputs['Random'], rand_mult), oi


def _fbm(nt, x, y, z, scale, detail=5.0, rough=0.55, w=None):
    cb = N(nt, 'ShaderNodeCombineXYZ')
    L(nt, x, cb.inputs[0]) if not isinstance(x, (int, float)) else setattr(cb.inputs[0], 'default_value', x)
    L(nt, y, cb.inputs[1]) if not isinstance(y, (int, float)) else setattr(cb.inputs[1], 'default_value', y)
    L(nt, z, cb.inputs[2]) if not isinstance(z, (int, float)) else setattr(cb.inputs[2], 'default_value', z)
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = scale
    nz.inputs['Detail'].default_value = detail
    nz.inputs['Roughness'].default_value = rough
    L(nt, cb.outputs[0], nz.inputs['Vector'])
    if w is not None:
        nz.noise_dimensions = '4D'
        L(nt, w, nz.inputs['W'])
    return nz.outputs['Fac'] if 'Fac' in nz.outputs else nz.outputs[0]


# ------------------------------------------------------------------ materials
def _mat_fireball(ctx):
    """Opaque rolling fire. Object Color R = heat (1 white hot, 0.6 orange, 0.35 dark red, 0 smoke); G = 10 / fire radius.
    Noise lives in world space and boils in 4D, so neighbouring blobs share one continuous surface: blobs only cut the silhouette."""
    m = bpy.data.materials.get('fire_ball')
    if m:
        return m
    m = bpy.data.materials.new('fire_ball')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = N(nt, 'ShaderNodeOutputMaterial')
    oi = N(nt, 'ShaderNodeObjectInfo')
    geo = N(nt, 'ShaderNodeNewGeometry')
    sc0 = N(nt, 'ShaderNodeSeparateColor')
    L(nt, oi.outputs['Color'], sc0.inputs[0])
    k = math_node(nt, 'MULTIPLY', sc0.outputs[1], 0.1)
    sep = N(nt, 'ShaderNodeSeparateXYZ')
    L(nt, geo.outputs['Position'], sep.inputs[0])
    tv = nt.nodes.new('ShaderNodeValue')
    for f in (ctx.fr0 - 10, ctx.fr1 + 10):
        tv.outputs[0].default_value = f / FPS * 0.9
        tv.outputs[0].keyframe_insert('default_value', frame=f)
    set_interp(nt, 'LINEAR')
    x = math_node(nt, 'MULTIPLY', sep.outputs[0], k)
    y = math_node(nt, 'MULTIPLY', sep.outputs[1], k)
    z = math_node(nt, 'MULTIPLY', sep.outputs[2], k)
    big = _fbm(nt, x, y, z, 1.7, 7.0, 0.62, w=tv.outputs[0])
    fine = _fbm(nt, y, z, x, 6.0, 4.0, 0.55, w=tv.outputs[0])
    cb = N(nt, 'ShaderNodeCombineXYZ')
    L(nt, x, cb.inputs[0]); L(nt, y, cb.inputs[1]); L(nt, z, cb.inputs[2])
    vo = nt.nodes.new('ShaderNodeTexVoronoi')
    vo.feature = 'SMOOTH_F1'
    vo.inputs['Scale'].default_value = 2.4
    L(nt, cb.outputs[0], vo.inputs['Vector'])
    bump = math_node(nt, 'SUBTRACT', 1.0, vo.outputs['Distance'])
    lw = N(nt, 'ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.45
    heat = sc0.outputs[0]
    fac = math_node(nt, 'SUBTRACT', math_node(nt, 'MULTIPLY', heat, 1.18), 0.16)
    fac = math_node(nt, 'ADD', fac, math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', big, 0.5), 1.45))
    fac = math_node(nt, 'ADD', fac, math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', fine, 0.5), 0.22))
    fac = math_node(nt, 'ADD', fac, math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', bump, 0.55), 0.3))
    fac = math_node(nt, 'SUBTRACT', fac, math_node(nt, 'MULTIPLY', lw.outputs['Facing'], 0.05), clamp=True)
    col = _ramp(nt, fac, [
        (0.00, (0.018, 0.016, 0.016)), (0.20, (0.05, 0.036, 0.028)), (0.33, (0.14, 0.024, 0.006)),
        (0.45, (0.82, 0.13, 0.010)), (0.60, (1.00, 0.33, 0.022)), (0.75, (1.0, 0.60, 0.085)),
        (0.90, (1.0, 0.84, 0.34)), (1.00, (1.0, 0.98, 0.82))])
    em = N(nt, 'ShaderNodeEmission')
    L(nt, col, em.inputs['Color'])
    L(nt, map_range(nt, fac, 0.62, 1.0, 1.0, 1.9), em.inputs['Strength'])
    L(nt, em.outputs[0], out.inputs['Surface'])
    return m


def _mat_flame(ctx):
    """Soft flame tongue on a card: scrolling fbm eating a tapered silhouette; base hot, tips deep red."""
    m = bpy.data.materials.get('fire_flame')
    if m:
        return m
    m = bpy.data.materials.new('fire_flame')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    _blended(m)
    out = N(nt, 'ShaderNodeOutputMaterial')
    u, v, r, oi = _uv_rand(nt, 53.0)
    tv = nt.nodes.new('ShaderNodeValue')
    a, b = ctx.fr0 - 10, ctx.fr1 + 10
    for f in (a, b):
        tv.outputs[0].default_value = f / FPS * 1.7
        tv.outputs[0].keyframe_insert('default_value', frame=f)
    set_interp(nt, 'LINEAR')
    y = math_node(nt, 'SUBTRACT', math_node(nt, 'MULTIPLY', v, 1.2), tv.outputs[0])
    wob = _fbm(nt, math_node(nt, 'ADD', u, r), y, 0.3, 1.6, 2.0, 0.4)
    x = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', u, 0.5), 2.0),
                  math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', wob, 0.5), math_node(nt, 'MULTIPLY', v, 2.1)))
    wid = math_node(nt, 'POWER', math_node(nt, 'MAXIMUM', math_node(nt, 'SUBTRACT', 1.02, v), 0.001), 0.55)
    env = math_node(nt, 'SUBTRACT', 1.0, math_node(nt, 'DIVIDE', math_node(nt, 'ABSOLUTE', x), wid))
    fb = _fbm(nt, math_node(nt, 'MULTIPLY', math_node(nt, 'ADD', u, r), 1.6), y, r, 3.1, 6.0, 0.6)
    f = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', env, 1.05), math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', fb, 0.5), 1.7))
    f = math_node(nt, 'SUBTRACT', f, math_node(nt, 'MULTIPLY', v, 0.42))
    base = map_range(nt, v, 0.0, 0.2)
    f = math_node(nt, 'MULTIPLY', f, base, clamp=True)
    alpha = map_range(nt, f, 0.05, 0.24)
    alpha = math_node(nt, 'MULTIPLY', alpha, oi.outputs['Alpha'])
    col = _ramp(nt, f, [(0.0, (0.5, 0.03, 0.004)), (0.16, (0.95, 0.12, 0.008)), (0.34, (1.0, 0.32, 0.02)),
                        (0.56, (1.0, 0.60, 0.08)), (0.80, (1.0, 0.82, 0.3)), (1.0, (1.0, 0.95, 0.7))])
    em = N(nt, 'ShaderNodeEmission')
    L(nt, col, em.inputs['Color'])
    em.inputs['Strength'].default_value = 1.35
    tr = N(nt, 'ShaderNodeBsdfTransparent')
    mx = N(nt, 'ShaderNodeMixShader')
    L(nt, alpha, mx.inputs[0])
    L(nt, tr.outputs[0], mx.inputs[1])
    L(nt, em.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs['Surface'])
    return m


def _mat_smoke():
    """Soft billow card (unlit, shading baked in). Object Color RGB = tint, Object Color A = opacity."""
    m = bpy.data.materials.get('fire_smoke')
    if m:
        return m
    m = bpy.data.materials.new('fire_smoke')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    _blended(m)
    out = N(nt, 'ShaderNodeOutputMaterial')
    u, v, r, oi = _uv_rand(nt, 61.0)
    du = math_node(nt, 'SUBTRACT', u, 0.5)
    dv = math_node(nt, 'SUBTRACT', v, 0.5)
    rad = math_node(nt, 'MULTIPLY', math_node(nt, 'SQRT', math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', du, du),
                                                                   math_node(nt, 'MULTIPLY', dv, dv))), 2.0)
    n1 = _fbm(nt, math_node(nt, 'ADD', u, r), v, r, 3.4, 6.0, 0.58)
    n2 = _fbm(nt, v, math_node(nt, 'ADD', u, r), r, 8.0, 3.0, 0.5)
    f = math_node(nt, 'ADD', math_node(nt, 'SUBTRACT', 1.0, rad), math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', n1, 0.5), 1.15))
    alpha = map_range(nt, f, 0.02, 0.42)
    alpha = math_node(nt, 'MULTIPLY', alpha, oi.outputs['Alpha'])
    cam = nt.nodes.new('ShaderNodeCameraData')
    alpha = math_node(nt, 'MULTIPLY', alpha, map_range(nt, cam.outputs['View Z Depth'], 6.0, 22.0))   # never veils the lens
    # baked shading: lighter on the upper left of each billow, darker below
    sh = math_node(nt, 'ADD', 0.55, math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', v, 0.3), 0.55))
    sh = math_node(nt, 'ADD', sh, math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', n2, 0.5), 0.5))
    mul = N(nt, 'ShaderNodeVectorMath')
    mul.operation = 'SCALE'
    L(nt, oi.outputs['Color'], mul.inputs[0])
    L(nt, sh, mul.inputs['Scale'])
    em = N(nt, 'ShaderNodeEmission')
    L(nt, mul.outputs[0], em.inputs['Color'])
    em.inputs['Strength'].default_value = 1.0
    tr = N(nt, 'ShaderNodeBsdfTransparent')
    mx = N(nt, 'ShaderNodeMixShader')
    L(nt, alpha, mx.inputs[0])
    L(nt, tr.outputs[0], mx.inputs[1])
    L(nt, em.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs['Surface'])
    return m


# ------------------------------------------------------------------ shared meshes
def _blob_meshes(ctx):
    """Four lumpy unit spheres shared by all fire blobs."""
    out = []
    for k in range(4):
        name = f'fire_blob_{k}'
        me = bpy.data.meshes.get(name)
        if me is None:
            me = bpy.data.meshes.new(name)
            bm = bmesh.new()
            bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.0)
            off = Vector((13.1 * k + 3.3, 7.7 * k + 1.1, 5.9 * k + 9.4))
            for v in bm.verts:
                d = v.co.normalized()
                a = noise.fractal(d * 2.1 + off, 1.0, 2.0, 4)
                v.co = d * (1.0 + 0.3 * a)
            for f in bm.faces:
                f.smooth = True
            bm.normal_update()
            bm.to_mesh(me)
            bm.free()
            me.materials.append(_mat_fireball(ctx))
        out.append(me)
    return out


def _card_mesh(name, mat):
    me = bpy.data.meshes.get(name)
    if me is None:
        me = bpy.data.meshes.new(name)
        bm = bmesh.new()
        uvl = bm.loops.layers.uv.new('UVMap')
        vs = [bm.verts.new(p) for p in ((-.5, 0, 0), (.5, 0, 0), (.5, 1, 0), (-.5, 1, 0))]
        fc = bm.faces.new(vs)
        for lp, uv in zip(fc.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
            lp[uvl].uv = uv
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat)
    return me


def _centre_card_mesh(name, mat):
    me = bpy.data.meshes.get(name)
    if me is None:
        me = bpy.data.meshes.new(name)
        bm = bmesh.new()
        uvl = bm.loops.layers.uv.new('UVMap')
        vs = [bm.verts.new(p) for p in ((-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0))]
        fc = bm.faces.new(vs)
        for lp, uv in zip(fc.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
            lp[uvl].uv = uv
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat)
    return me


def _new_ob(ctx, name, mesh, parent=None):
    ob = bpy.data.objects.new(name, mesh)
    _coll(ctx).objects.link(ob)
    ob.parent = parent
    ob.visible_shadow = False
    return ob


def _key_vec(ob, attr, frame, val):
    setattr(ob, attr, val)
    ob.keyframe_insert(attr, frame=frame)


def _key_color(ob, frame, rgba):
    ob.color = rgba
    ob.keyframe_insert('color', frame=frame)


def _point_light(ctx, name, parent, r=2.0, color=(1.0, 0.45, 0.12), shadow=False):
    ld = bpy.data.lights.new(name, 'POINT')
    ld.color = color
    ld.shadow_soft_size = r
    ld.use_shadow = shadow
    ob = bpy.data.objects.new(name, ld)
    _coll(ctx).objects.link(ob)
    ob.parent = parent
    return ob


# ------------------------------------------------------------------ erupt
def erupt(ctx, t, at=(0, 45, 11), scale=1.0, throw=None, soldiers=8, debris=56, flash=True, ground_z=0.0, seed=7, life=5.0,
          **_ignored):
    P = _xyz(ctx, at)
    S = 10.0 * scale
    rng = random.Random(seed)
    F0 = F(t)
    LF = int(life * FPS)
    if _window(ctx, F0 - 1, F0 + LF) is None:
        return None
    root = _empty(ctx, f'fire_erupt_{seed}')
    meshes = _blob_meshes(ctx)
    frames = _sample_frames(ctx, F0, LF)
    rise = lambda tau: S * 1.0 * max(0.0, tau - 0.1) ** 1.1
    wind = lambda tau: Vector((1.6 * tau, 0.4 * tau, 0))

    # ---------------------------------------------------------- body: one list of (pos(tau), size(tau), heat(tau), appear)
    def heat_at(p, tau, h0):
        """Temperature as a smooth field: white early, cooling first at the top and rim, so no blob stands out from its neighbours."""
        hgt = max(0.0, (p.z - P.z) / S)
        rad = max(0.0, math.hypot(p.x - P.x, p.y - P.y) / S - 1.0)
        return 0.92 * h0 * math.exp(-tau / 3.4) - tau * (0.035 * hgt + 0.035 * rad) + 0.07

    specs = []
    for i in range(90):                                                   # core ball
        d = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1) + 0.15)).normalized()
        rf = rng.uniform(0.25, 1.0)
        h0, s0 = rng.uniform(0.92, 1.0), rng.uniform(0.75, 1.25)
        specs.append(((lambda d, rf: lambda tau: P + d * S * (0.35 + rf * 1.75 * _E(tau, 0.13)) + Vector((0, 0, 0.85 * (S * 1.5 * _E(tau, 0.2) + rise(tau) * 1.25))) + wind(tau))(d, rf),
                      (lambda s0: lambda tau: S * s0 * (0.17 + 0.28 * _E(tau, 0.12)) * (1 + 0.14 * tau))(s0), h0, 0.0))
    for i in range(110):                                                  # rolling ring-vortex cap
        ph, th0, w = TAU * i / 110 + rng.uniform(-0.1, 0.1), rng.uniform(0, TAU), rng.uniform(1.1, 1.8)
        h0, s0, rj = rng.uniform(0.9, 1.0), rng.uniform(0.75, 1.25), rng.uniform(0.75, 1.1)
        def pos(tau, ph=ph, th0=th0, w=w, rj=rj):
            ring = S * (0.55 + 0.85 * _E(tau, 0.35))
            tube = S * (0.42 + 0.62 * _E(tau, 0.42)) * rj
            zc = P.z + S * 1.5 * _E(tau, 0.2) + rise(tau) * 1.25
            th = th0 + w * tau
            rad = ring + tube * math.cos(th)
            return Vector((P.x + rad * math.cos(ph), P.y + rad * math.sin(ph), zc + tube * math.sin(th))) + wind(tau)
        specs.append((pos, (lambda s0: lambda tau: S * s0 * (0.17 + 0.26 * _E(tau, 0.25)) * (1 + 0.1 * tau))(s0), h0, 0.03))
    for i in range(34):                                                   # column feeding the cap
        u = rng.uniform(0.0, 1.0)
        d2 = Vector((rng.gauss(0, 1), rng.gauss(0, 1), 0)).normalized()
        def pos(tau, u=u, d2=d2):
            zc = P.z + S * 1.5 * _E(tau, 0.2) + rise(tau) * 1.25
            z = ground_z + 3.0 + u * max(1.0, zc - ground_z - 3.0)
            return Vector((P.x, P.y, z)) + d2 * S * (0.22 + 0.3 * _E(tau, 0.35)) * (1.1 - 0.5 * u) + wind(tau) * u
        specs.append((pos, (lambda: lambda tau: S * (0.19 + 0.24 * _E(tau, 0.3)))(), rng.uniform(0.95, 1.05), 0.05))
    for i in range(44):                                                   # ground skirt of flame running outwards, gone by t+2
        ph, k, zk = TAU * i / 44 + rng.uniform(-0.12, 0.12), rng.uniform(0.75, 1.1), rng.uniform(0.15, 0.5)
        def pos(tau, ph=ph, k=k, zk=zk):
            r = S * k * (0.9 + 2.0 * _E(tau, 0.24))
            return Vector((P.x + r * math.cos(ph), P.y + r * math.sin(ph), ground_z + S * zk * (0.4 + 0.5 * _E(tau, 0.4)))) + wind(tau)
        specs.append((pos, (lambda k: lambda tau: S * k * (0.13 + 0.16 * _E(tau, 0.2)) * max(EPS, 1.0 - core.smooth((tau - 0.7) / 1.3)))(k),
                      1.0, 0.02))
    for i in range(26):                                                   # soot crown over the cap
        ph, th0, a0, s0 = rng.uniform(0, TAU), rng.uniform(0.3, math.pi - 0.3), rng.uniform(0.8, 1.5), rng.uniform(0.7, 1.1)
        def pos(tau, ph=ph, th0=th0):
            ring = S * (0.55 + 0.85 * _E(tau, 0.35))
            tube = S * (0.45 + 0.75 * _E(tau, 0.6))
            zc = P.z + S * 1.5 * _E(tau, 0.2) + rise(tau) * 1.25
            th = th0 + 0.9 * tau
            rad = ring + tube * math.cos(th) * 0.9
            return Vector((P.x + rad * math.cos(ph), P.y + rad * math.sin(ph), zc + tube * abs(math.sin(th)) + S * 0.3)) + wind(tau) * 1.5
        def sz(tau, a0=a0, s0=s0):
            return S * s0 * 0.42 * core.smooth((tau - a0) / 0.5) * (1 + 0.2 * tau)
        specs.append((pos, sz, 0.42, a0))

    for i, (pos, size, heat, appear) in enumerate(specs):
        ob = _new_ob(ctx, f'fire_b{seed}_{i}', meshes[i % 4], root)
        ob.rotation_mode = 'XYZ'
        fon = F0 + int(appear * FPS)
        _hide_until(ob, ctx, fon)
        ob.scale = (EPS,) * 3
        r0 = (rng.uniform(0, TAU), rng.uniform(0, TAU), rng.uniform(0, TAU))
        rv = (rng.uniform(-1.6, 1.6), rng.uniform(-1.6, 1.6), rng.uniform(-1.6, 1.6))
        for f in frames:
            if f < fon - 1:
                continue
            tau = (f - F0) / FPS
            p_now = pos(tau)
            ob.location = p_now
            ob.keyframe_insert('location', frame=f)
            s = max(EPS, size(tau))
            ob.scale = (s, s, s)
            ob.keyframe_insert('scale', frame=f)
            _key_color(ob, f, (max(0.0, min(1.0, heat_at(p_now, tau, heat))), 10.0 / S, 0, 1))
        for f in (frames[0], frames[-1]):                                 # the surface rolls: noise lives in object space
            tau = (f - F0) / FPS
            ob.rotation_euler = tuple(a + b * tau for a, b in zip(r0, rv))
            ob.keyframe_insert('rotation_euler', frame=f)
        set_interp(ob, 'LINEAR')

    # ---------------------------------------------------------- soft flame tongues ragged along the silhouette
    flame_me = _card_mesh('fire_flame_card', _mat_flame(ctx))
    for i in range(46):
        ph = rng.uniform(0.08, math.pi - 0.08)                            # +Y half only: tips show around the rim, never pasted on its face
        ty = rng.uniform(0.2, 1.0)
        H = rng.uniform(0.9, 1.7)
        ob = _new_ob(ctx, f'fire_t{seed}_{i}', flame_me, root)
        _face_cam(ob, ctx)
        _hide_until(ob, ctx, F0 + 2)
        for f in frames:
            tau = (f - F0) / FPS
            ring = S * (0.55 + 1.15 * _E(tau, 0.32)) + S * (0.42 + 0.62 * _E(tau, 0.42)) * 0.7
            zc = P.z + 0.85 * (S * 1.5 * _E(tau, 0.2) + rise(tau) * 1.25) + S * (ty - 0.5) * 2.2 * _E(tau, 0.3)
            _key_vec(ob, 'location', f, Vector((P.x + ring * math.cos(ph), P.y + ring * math.sin(ph), zc)) + wind(tau))
            s = S * H * (0.25 + 0.4 * _E(tau, 0.25)) * max(0.05, 1.0 - 0.3 * max(0.0, tau - 1.0))
            ob.scale = (s * 0.7, s, s)
            ob.keyframe_insert('scale', frame=f)
            a = 1.0 if tau < 1.2 else max(0.0, 1.0 - (tau - 1.2) / 2.0)
            _key_color(ob, f, (1, 1, 1, a))
        set_interp(ob, 'LINEAR')

    # ---------------------------------------------------------- shock ring of dust racing out along the ground
    smoke_me = _centre_card_mesh('fire_smoke_card', _mat_smoke())
    for i in range(48):
        ph = TAU * i / 48 + rng.uniform(-0.08, 0.08)
        k = rng.uniform(0.8, 1.1)
        sz0 = rng.uniform(0.9, 1.5)
        hz = rng.uniform(0.15, 0.55)
        ob = _new_ob(ctx, f'fire_dust{seed}_{i}', smoke_me, root)
        _face_cam(ob, ctx)
        _hide_until(ob, ctx, F0 + 1)
        fs = [f for f in frames if f >= F0]
        base = hexrgb(rng.choice(('#c9a97c', '#b8935f', '#d6bb8e')))
        for f in fs:
            tau = (f - F0) / FPS
            r = S * k * (1.2 + 3.8 * _E(tau, 0.5))
            z = ground_z + S * hz * (0.35 + 0.45 * _E(tau, 0.8))
            s = S * sz0 * (0.28 + 0.6 * _E(tau, 0.5))
            z = max(z, ground_z + 0.42 * s)
            _key_vec(ob, 'location', f, Vector((P.x + r * math.cos(ph), P.y + r * math.sin(ph), z)))
            ob.scale = (s, s, s)
            ob.keyframe_insert('scale', frame=f)
            a = min(1.0, tau / 0.1) * (1.0 if tau < 1.0 else max(0.0, 1.0 - (tau - 1.0) / 3.5)) * 0.62
            _key_color(ob, f, (*base[:3], a))
        set_interp(ob, 'LINEAR')

    # ---------------------------------------------------------- debris: tumbling plates and beams, big ones trail fire + smoke
    _build_debris(ctx, root, P, S, t, debris, life, ground_z, smoke_me, rng, seed)

    # ---------------------------------------------------------- light
    main = _point_light(ctx, f'fire_light{seed}', root, r=S, shadow=True)
    low = _point_light(ctx, f'fire_light_low{seed}', root, r=S, shadow=False)
    pw = 1.3e5 * scale * scale
    for f in frames:
        tau = (f - F0) / FPS
        zc = P.z + S * 1.2 * _E(tau, 0.2) + rise(tau) * 0.9
        _key_vec(main, 'location', f, Vector((P.x, P.y - S * 2.2, zc)))
        _key_vec(low, 'location', f, Vector((P.x, P.y - S * 3.0, ground_z + S * 1.2)))
        e = pw * (0.45 + 2.4 * math.exp(-tau / 0.14)) * max(0.25, math.exp(-tau / 3.5))
        fl = 1.0 + 0.1 * math.sin(tau * 31) + 0.06 * math.sin(tau * 53 + 1.0)
        main.data.energy = e * fl
        main.data.keyframe_insert('energy', frame=f)
        low.data.energy = e * 0.05 * fl
        low.data.keyframe_insert('energy', frame=f)
    for lt in (main, low):
        _hide_until(lt, ctx, F0)
        set_interp(lt.data, 'LINEAR')

    if flash:
        vs = 'view_settings.exposure'
        for f, val in ((F0 - 1, 0.0), (F0, 1.5), (F0 + 1, 1.0), (F0 + 2, 0.55), (F0 + 3, 0.25), (F0 + 5, 0.0)):
            if _window(ctx, f, f):
                ctx.scene.view_settings.exposure = val
                ctx.scene.keyframe_insert(vs, frame=f)
        ctx.scene.view_settings.exposure = 0.0

    # ---------------------------------------------------------- soldiers
    _throw_cards(ctx, root, P, S, t, soldiers, life, ground_z, rng, seed)
    throw = [throw] if isinstance(throw, str) else list(throw or [])
    objs = getattr(ctx, '_actor_objs', {})
    for k, aid in enumerate(throw):
        Ao = objs.get(aid)
        if Ao is None:
            print(f'[fire] WARN: no actor {aid!r} to throw (known: {sorted(objs)})')
            continue
        _throw_actor(ctx, Ao, P, S, t, ground_z, rng, k)
    print(f'[fire] erupt t={t} at {tuple(round(v, 1) for v in P)} scale {scale}: {len(specs)} blobs, thrown {throw}, generic soldiers {soldiers}')
    return root


def _debris_meshes(mats):
    """Curved tank plates, beams and jagged scraps."""
    out = []
    for k, (kind, mat) in enumerate((('plate', mats['paint']), ('plate', mats['band']), ('plate', mats['burnt']),
                                     ('beam', mats['burnt']), ('scrap', mats['burnt']), ('scrap', mats['paint']))):
        me = bpy.data.meshes.new(f'fire_debris_{k}')
        bm = bmesh.new()
        if kind == 'plate':
            sx, sy, curve = 8, 5, 0.25 + 0.1 * k
            grid = []
            for i in range(sx + 1):
                row = []
                for j in range(sy + 1):
                    x, y = i / sx - 0.5, j / sy - 0.5
                    edge = 0.14 * noise.noise(Vector((i * 1.7 + k, j * 2.3, 0.5)))
                    row.append(bm.verts.new((x + (edge if i in (0, sx) else 0), y + (edge if j in (0, sy) else 0),
                                             curve * (x * x + y * y * 0.4))))
                grid.append(row)
            for i in range(sx):
                for j in range(sy):
                    bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]))
            res = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces))
            for v in [g for g in res['geom'] if isinstance(g, bmesh.types.BMVert)]:
                v.co.z -= 0.05
        elif kind == 'beam':
            bmesh.ops.create_cube(bm, size=1.0)
            for v in bm.verts:
                v.co = Vector((v.co.x * 1.4, v.co.y * 0.12, v.co.z * 0.12))
        else:
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.6)
            for v in bm.verts:
                n = noise.noise(v.co * 3 + Vector((k, 2, 1)))
                v.co *= 0.75 + 0.6 * n
                v.co.z *= 0.55
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat)
        out.append(me)
    return out


def _build_debris(ctx, root, P, S, t, n, life, ground_z, smoke_me, rng, seed):
    if n <= 0:
        return
    mats = dict(paint=look.paint('#d9d4c8', rough=0.6, name='fire_deb_paint', noise=0.25, noise_scale=9),
                band=look.paint('#a02a22', rough=0.65, name='fire_deb_band', noise=0.2, noise_scale=9),
                burnt=look.paint('#1b1816', rough=0.9, name='fire_deb_burnt', noise=0.4, noise_scale=14))
    meshes = _debris_meshes(mats)
    F0 = F(t)
    frames = _sample_frames(ctx, F0, int(life * FPS), dense=20, mid=45)
    if not frames:
        return
    blob_me = _blob_meshes(ctx)[1]
    for i in range(n):
        big = i < 16
        sz = S * (rng.uniform(0.26, 0.5) if big else rng.uniform(0.04, 0.16))
        spd = (S * 4.6 * rng.uniform(0.55, 1.1)) if big else (S * 5.6 * rng.uniform(0.3, 1.2))
        ang = rng.uniform(0, TAU)
        el = math.radians(rng.uniform(32, 82))
        v = Vector((math.cos(ang) * math.cos(el), math.sin(ang) * math.cos(el) * 0.75, math.sin(el))) * spd
        p0 = P + Vector((math.cos(ang), math.sin(ang), rng.uniform(-0.6, 0.8))) * S * rng.uniform(0.3, 0.9)
        ob = _new_ob(ctx, f'fire_deb{seed}_{i}', meshes[(i * 5 + (0 if big else 3)) % 6], root)
        ob.visible_shadow = True
        ob.scale = (sz, sz, sz)
        ob.rotation_mode = 'XYZ'
        r0 = tuple(rng.uniform(0, TAU) for _ in range(3))
        rv = tuple(rng.uniform(-9, 9) * (0.5 if big else 1.0) for _ in range(3))
        _hide_until(ob, ctx, F0 + 1)
        t_land = None
        last = None
        for f in frames:
            tau = (f - F0) / FPS
            p = p0 + v * tau + Vector((0, 0, -0.5 * G * tau * tau))
            if p.z < ground_z + 0.2 * sz:
                if t_land is None:
                    t_land = tau
                    last = Vector((p.x, p.y, ground_z + 0.2 * sz))
                p = last
            _key_vec(ob, 'location', f, p)
            tr = tau if t_land is None else t_land
            ob.rotation_euler = tuple(a + b * tr for a, b in zip(r0, rv))
            ob.keyframe_insert('rotation_euler', frame=f)
        set_interp(ob, 'LINEAR')
        if big:                                                           # burning scrap: flame blob + arcing smoke trail
            fb = _new_ob(ctx, f'fire_deb{seed}_{i}_f', blob_me, ob)
            fb.scale = (0.75, 0.75, 0.75)
            _hide_until(fb, ctx, F0 + 1)
            _key_color(fb, frames[0], (0.82, 1.0, 0, 1))
            _key_color(fb, frames[-1], (0.45, 1.0, 0, 1))
            for k in range(26):
                tk = 0.1 + k * 0.08
                p = p0 + v * tk + Vector((0, 0, -0.5 * G * tk * tk))
                if p.z <= ground_z + 1.0:
                    break
                c = _new_ob(ctx, f'fire_trail{seed}_{i}_{k}', smoke_me, root)
                _face_cam(c, ctx)
                c.location = p
                fa = F0 + int(tk * FPS)
                _hide_until(c, ctx, fa)
                for f2, s, a in ((fa, 0.3, 0.7), (fa + 6, 0.7, 0.55), (fa + 40, 1.5, 0.0)):
                    if _window(ctx, f2, f2):
                        sd = S * 0.55 * s
                        c.scale = (sd, sd, sd)
                        c.keyframe_insert('scale', frame=f2)
                        _key_color(c, f2, (0.06, 0.055, 0.05, a))
                set_interp(c, 'LINEAR')


def _soldier_mesh():
    """Generic flat soldier silhouette: arms flung out, about 1.5 m tall, card-local (x, y)."""
    me = bpy.data.meshes.get('fire_soldier_card')
    if me:
        return me
    me = bpy.data.meshes.new('fire_soldier_card')
    bm = bmesh.new()
    ink, olive, skin, helm = look.flat('#1a1a1f'), look.flat('#5a6a34'), look.flat('#f2e7da'), look.flat('#3f4d24')
    for m in (ink, olive, skin, helm):
        me.materials.append(m)
    def poly(pts, mi, z):
        f = bm.faces.new([bm.verts.new((x, y, z)) for x, y in pts])
        f.material_index = mi
    def limb(a, b, w, mi, z):
        ax, ay = a; bx, by = b
        dx, dy = bx - ax, by - ay
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L * w, dx / L * w
        poly([(ax + nx, ay + ny), (bx + nx, by + ny), (bx - nx, by - ny), (ax - nx, ay - ny)], mi, z)
    limb((-0.1, 0.25), (-0.34, -0.45), 0.04, 0, 0.0)
    limb((0.1, 0.25), (0.28, -0.47), 0.04, 0, 0.0)
    limb((-0.18, 0.75), (-0.7, 1.02), 0.04, 0, 0.0)
    limb((0.18, 0.75), (0.68, 1.1), 0.04, 0, 0.0)
    torso = [(0.21 * math.cos(a * TAU / 16), 0.5 + 0.34 * math.sin(a * TAU / 16)) for a in range(16)]
    poly(torso, 1, 0.002)
    poly([(0.22 * math.cos(a * TAU / 20), 1.02 + 0.22 * math.sin(a * TAU / 20)) for a in range(20)], 2, 0.004)
    poly([(0.26 * math.cos(a * TAU / 20), 1.07 + 0.2 * max(0.0, math.sin(a * TAU / 20))) for a in range(20)], 3, 0.006)
    bm.to_mesh(me)
    bm.free()
    return me


def _throw_cards(ctx, root, P, S, t, n, life, ground_z, rng, seed):
    if n <= 0:
        return
    me = _soldier_mesh()
    F0 = F(t)
    for i in range(n):
        side = (i / max(1, n - 1) - 0.5) * 2.2
        r = S * (2.0 + 3.0 * rng.random())
        p0 = Vector((P.x + r * math.sin(side), P.y - r * math.cos(side), ground_z))
        away = (p0 - Vector((P.x, P.y, p0.z))).normalized()
        h = rng.uniform(5.0, 16.0)
        dist = rng.uniform(10.0, 30.0)
        vz = math.sqrt(2 * G * h)
        T = 2.0 * vz / G
        tt = t + max(0.03, (r - S) / (S * 14.0))
        ft = F(tt)
        flight = max(8, int(T * FPS))
        land = p0 + away * dist
        spin = rng.choice((-1, 1)) * rng.uniform(1.5, 2.6)
        ob = _new_ob(ctx, f'fire_soldier{seed}_{i}', me, root)
        ob.visible_shadow = True
        _face_cam(ob, ctx)
        ob.scale = (1.5, 1.5, 1.5)
        pivot = _empty(ctx, ob.name + '_p', root)
        ob.parent = pivot
        ob.location = (0, 0, 0)
        ob.scale = (1.5, 1.5, 1.5)
        pivot.location = p0
        w = _window(ctx, ctx.fr0 - 10, F0 + int(life * FPS))
        if not w:
            continue
        for f in range(w[0], w[1] + 1):
            if f < ft:
                loc = p0
            elif f <= ft + flight:
                u = (f - ft) / flight
                tau = (f - ft) / FPS
                loc = p0.lerp(land, u) + Vector((0, 0, vz * tau - 0.5 * G * tau * tau))
            else:
                loc = land + Vector((0, 0, 0.08))
            _key_vec(pivot, 'location', f, loc)
            if f >= ft:
                a = TAU * spin * min(1.0, (f - ft) / flight)
                ob.rotation_mode = 'XYZ'
                ob.rotation_euler = (0, 0, a if f <= ft + flight else math.radians(90) * (1 if spin > 0 else -1))
                ob.keyframe_insert('rotation_euler', index=2, frame=f)
        set_interp(pivot, 'LINEAR')
        set_interp(ob, 'LINEAR')


def _throw_actor(ctx, Ao, P, S, t, ground_z, rng, k):
    """Fling a plan actor outward from the blast, flailing, and leave him sprawled on the ground."""
    ch = Ao.ch
    rt = ch.root
    sc = ctx.scene
    fA, fB = ctx.fr0 - 10, ctx.fr1 + 10
    sc.frame_set(max(fA, min(fB, F(t))))
    bpy.context.view_layer.update()
    mw0 = rt.matrix_world.copy()
    p0 = mw0.translation.copy()
    s_w = mw0.to_scale().z
    dv = Vector((p0.x - P.x, p0.y - P.y, 0))
    r = dv.length
    away = dv.normalized() if r > 1e-3 else Vector((0, -1, 0))
    tt = t + max(0.03, (r - S) / (S * 14.0))
    ft = max(fA + 1, min(fB - 2, F(tt)))
    be = _busy_end(Ao, tt)
    f_own = max(fA, ft - 2)
    if be is not None:
        f_own = min(ft, max(f_own, F(be)))
    if rt.parent is not None:                                             # ride the anchor keys until thrown: sample world pos
        locs = {}
        for f in range(fA, ft + 1):
            sc.frame_set(f)
            locs[f] = rt.matrix_world.translation.copy()
    else:
        locs = None
    rt.parent = None
    rt.matrix_parent_inverse.identity()
    rt.scale = (s_w, s_w, s_w)
    _del_keys(rt, fA - 50, fB + 50, ['location'])
    for f in range(fA, ft + 1):
        rt.location = locs[f] if locs else p0
        rt.keyframe_insert('location', frame=f)
    h = rng.uniform(5.0, 12.0)
    vz = math.sqrt(2 * G * h)
    dist = rng.uniform(12.0, 26.0)
    T = 2 * vz / G
    fl = ft + max(6, int(T * FPS))
    land = p0 + away * dist
    land.z = ground_z
    for f in range(ft + 1, min(fB, fl) + 1):
        tau = (f - ft) / FPS
        u = tau / T
        rt.location = p0.lerp(land, min(1.0, u)) + Vector((0, 0, max(0.0, vz * tau - 0.5 * G * tau * tau)))
        rt.keyframe_insert('location', frame=f)
    for f in range(fl + 1, fB + 1):
        rt.location = land
        rt.keyframe_insert('location', frame=f)
    set_interp(rt, 'LINEAR', 'location')
    _del_keys(ch.body, f_own, fB + 50)
    for sd in (-1, 1):
        _del_keys(ch.arms[sd].data, f_own, fB + 50)
        _del_keys(ch.hands[sd], f_own, fB + 50, ['location'])
        _del_keys(ch.legs[sd].data, f_own, fB + 50)
    t_own, t_end = f_own / FPS, fB / FPS
    Ao.body_busy.append((t_own, t_end))
    Ao.arm_busy[1].append((t_own, t_end)); Ao.arm_busy[-1].append((t_own, t_end))
    Ao.leg_busy.append((t_own, t_end)); Ao.mouth_busy.append((t_own, t_end))
    Ao.face('shock', t_own)
    turns = 1 if k % 2 else -1
    L = ch.spec.get('leg_len', 0.78)
    hx = ch.spec.get('hip_x', 0.05)
    n = max(1, fl - ft)
    for i, f in enumerate(range(ft, min(fB, fl) + 1, 2)):
        u = (f - ft) / n
        ch.key_body(f, 0.0, TAU * turns * u * 1.5, 1.0, 1.0)
        w = 1 if i % 2 else -1
        Ao.key_arm(1, 35 + 30 * w, f / FPS, 1.1, 0.35)
        Ao.key_arm(-1, 35 - 30 * w, f / FPS, 1.1, 0.35)
        for sd in (-1, 1):
            q = 0.9 * w * sd
            ch.leg(sd, [(sd * hx, 0.02), (sd * hx + sd * 0.06 + q * 0.10, -L * 0.45),
                        (sd * hx + sd * 0.12 + q * 0.20, -L * 0.85 + abs(q) * 0.12),
                        (sd * hx + sd * 0.18 + q * 0.22, -L * 0.85 + abs(q) * 0.12)], f)
    Ao.face('scared', tt + 0.05)
    if fl <= fB:                                                          # lies flat on the ground: the card rotated 90 deg
        ch.key_body(fl, -ch.hip_y * 0.8, (math.pi / 2) * turns, 1.0, 1.0)
        ch.key_body(fB, -ch.hip_y * 0.8, (math.pi / 2) * turns, 1.0, 1.0)


# ------------------------------------------------------------------ flame wall
def flame_wall(ctx, t0, t1, start, direction, width=70.0, speed=30.0, height=16.0, scorch=True, ground_z=0.0, seed=21, light=1.0, **_ignored):
    A = _xyz(ctx, start)
    d = Vector((direction[0], direction[1], 0)).normalized()
    perp = Vector((-d.y, d.x, 0))
    F0, F1 = F(t0), F(t1)
    if _window(ctx, F0 - 1, F1 + 120) is None:
        return None
    rng = random.Random(seed)
    root = _empty(ctx, f'fire_wall_{seed}')
    D = speed * (t1 - t0)
    front = lambda t: A + d * speed * max(0.0, min(t1 - t0, t - t0))
    meshes = _blob_meshes(ctx)
    flame_me = _card_mesh('fire_flame_card', _mat_flame(ctx))
    smoke_me = _centre_card_mesh('fire_smoke_card', _mat_smoke())
    fs_all = _sample_frames(ctx, F0, F1 - F0 + 60, dense=9999, mid=0)
    fs_all = [f for i, f in enumerate(fs_all) if i % 2 == 0]
    env = lambda t: core.smooth((t - t0) / 0.35) * (1.0 - core.smooth((t - t1 - 0.5) / 1.2))

    # rolling crest: opaque blobs circulating forward over the top of the wall
    nb = max(12, int(width / 2.8))
    for row in range(3):
        for i in range(nb):
            lat = (-0.5 + (i + rng.random()) / nb) * width
            ph0 = rng.uniform(0, TAU)
            s0 = rng.uniform(0.15, 0.27) * height
            ob = _new_ob(ctx, f'fire_w{seed}_{row}_{i}', meshes[(i + row) % 4], root)
            ob.rotation_mode = 'XYZ'
            _hide_until(ob, ctx, F0)
            om = rng.uniform(2.0, 3.2)
            for f in fs_all:
                t = f / FPS
                p = front(t) + perp * lat
                th = ph0 + om * (t - t0)
                R = height * 0.46
                loc = p + d * (R * math.cos(th) - row * 4.0) + Vector((0, 0, ground_z + height * 0.42 + R * math.sin(th)))
                _key_vec(ob, 'location', f, loc)
                s = max(EPS, s0 * env(t) * (0.8 + 0.2 * math.sin(th)))
                ob.scale = (s, s, s)
                ob.keyframe_insert('scale', frame=f)
                h = 0.82 + 0.1 * math.sin(th * 1.3 + i) - 0.32 * max(0.0, math.sin(th))        # cooler over the top
                _key_color(ob, f, (max(0.0, h), 10.0 / height, 0, 1))
            ob.rotation_euler = (rng.uniform(0, TAU), rng.uniform(0, TAU), rng.uniform(0, TAU))
            ob.keyframe_insert('rotation_euler', frame=fs_all[0])
            e = tuple(a + rng.uniform(-3, 3) * (fs_all[-1] - fs_all[0]) / FPS for a in ob.rotation_euler)
            ob.rotation_euler = e
            ob.keyframe_insert('rotation_euler', frame=fs_all[-1])
            set_interp(ob, 'LINEAR')

    # tall flame tongues riding just behind the crest: the ragged top edge
    n = max(14, int(width / 2.6))
    for i in range(n):
        lat = (-0.5 + (i + rng.random()) / n) * width
        back = rng.uniform(1.0, 12.0)
        H = height * rng.uniform(1.1, 2.0)
        ob = _new_ob(ctx, f'fire_wt{seed}_{i}', flame_me, root)
        _face_cam(ob, ctx)
        _hide_until(ob, ctx, F0)
        ob.scale = (H * 0.75, H, H)
        for f in (fs_all[0], fs_all[-1]):
            t = f / FPS
            _key_vec(ob, 'location', f, front(t) + perp * lat - d * back + Vector((0, 0, ground_z)))
        for f in fs_all[::4]:
            t = f / FPS
            q = H * max(0.02, env(t)) * (1.0 + 0.12 * math.sin(f * 0.37 + i))
            ob.scale = (q * 0.75, q, q)
            ob.keyframe_insert('scale', frame=f)
        set_interp(ob, 'LINEAR')

    # ground flames and rising black smoke left behind the front
    spanw, spand = 6.0, 9.0
    nw, nd = max(4, int(width / spanw)), max(2, int(D / spand))
    for i in range(nw):
        for j in range(nd):
            lat = (-0.5 + (i + rng.random()) / nw) * width
            along = D * (j + rng.random()) / nd
            t_p = t0 + along / speed + rng.uniform(0.05, 0.25)
            fp = F(t_p)
            if _window(ctx, fp, fp + 75) is None:
                continue
            base = A + d * along + perp * lat + Vector((0, 0, ground_z))
            H = rng.uniform(4.0, 9.0)
            ob = _new_ob(ctx, f'fire_wg{seed}_{i}_{j}', flame_me, root)
            _face_cam(ob, ctx)
            ob.location = base
            _hide_until(ob, ctx, fp)
            for f, s in ((fp, EPS), (fp + 4, 1.0), (fp + 42, 0.75), (fp + 75, EPS)):
                if _window(ctx, f, f):
                    q = H * s
                    ob.scale = (q * 0.8, q, q)
                    ob.keyframe_insert('scale', frame=f)
            set_interp(ob, 'LINEAR')
            if (i + j) % 2 == 0:                                          # black smoke pillar from every other patch
                c = _new_ob(ctx, f'fire_ws{seed}_{i}_{j}', smoke_me, root)
                _face_cam(c, ctx)
                _hide_until(c, ctx, fp)
                drift = Vector((rng.uniform(-3, 3), rng.uniform(-3, 3), rng.uniform(16, 26)))
                sz = rng.uniform(10, 18)
                for f, u, a in ((fp, 0.0, 0.0), (fp + 8, 0.2, 0.9), (fp + 48, 0.65, 0.9), (fp + 96, 1.0, 0.0)):
                    if _window(ctx, f, f):
                        _key_vec(c, 'location', f, base + Vector((0, 0, 5)) + drift * u)
                        s = sz * (0.4 + 0.9 * u)
                        c.scale = (s, s, s)
                        c.keyframe_insert('scale', frame=f)
                        _key_color(c, f, (0.05, 0.045, 0.042, a))
                set_interp(c, 'LINEAR')

    # lights travelling with the front
    pw = 4.0e4 * height * height / 256.0 * light   # light < 1: stops the ground washing out to flat yellow
    for k in range(3):
        lat = (-0.33 + 0.33 * k) * width
        lt = _point_light(ctx, f'fire_wl{seed}_{k}', root, r=8.0)
        _hide_until(lt, ctx, F0)
        for f in fs_all:
            t = f / FPS
            _key_vec(lt, 'location', f, front(t) + perp * lat - d * 8.0 + Vector((0, 0, ground_z + height * 0.7)))
            lt.data.energy = pw * env(t) * (1 + 0.15 * math.sin(f * 0.71 + k * 2))
            lt.data.keyframe_insert('energy', frame=f)
        set_interp(lt.data, 'LINEAR')

    if scorch:
        _scorch(ctx, root, A, d, perp, width, D, ground_z, F0, F1, seed)
    print(f'[fire] flame_wall {t0}-{t1}: {D:.0f} m travel, {width} m wide')
    return root


def _scorch(ctx, root, A, d, perp, width, D, ground_z, F0, F1, seed):
    """Burnt strip the front uncovers as it passes: char, soft noisy edges, a glowing line at the leading edge."""
    m = bpy.data.materials.new(f'fire_scorch_{seed}')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    _blended(m)
    out = N(nt, 'ShaderNodeOutputMaterial')
    geo = N(nt, 'ShaderNodeNewGeometry')
    sep = N(nt, 'ShaderNodeSeparateXYZ')
    L(nt, geo.outputs['Position'], sep.inputs[0])
    along = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', sep.outputs[0], A.x), d.x),
                      math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', sep.outputs[1], A.y), d.y))
    lat = math_node(nt, 'ABSOLUTE', math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', sep.outputs[0], A.x), perp.x),
                                              math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', sep.outputs[1], A.y), perp.y)))
    fv = nt.nodes.new('ShaderNodeValue')
    for f, v in ((max(ctx.fr0 - 10, F0), 0.0), (min(ctx.fr1 + 10, F1), D)):
        tt = (f - F0) / max(1, F1 - F0)
        fv.outputs[0].default_value = D * tt
        fv.outputs[0].keyframe_insert('default_value', frame=f)
    set_interp(nt, 'LINEAR')
    nz = _fbm(nt, sep.outputs[0], sep.outputs[1], 0.5, 0.11, 5.0, 0.55)
    wob = math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', nz, 0.5), 9.0)
    margin = math_node(nt, 'ADD', math_node(nt, 'SUBTRACT', fv.outputs[0], along), wob)
    a_front = map_range(nt, margin, 0.0, 3.0)
    a_side = map_range(nt, math_node(nt, 'ADD', math_node(nt, 'SUBTRACT', width * 0.5, lat), wob), 0.0, 5.0)
    alpha = math_node(nt, 'MULTIPLY', a_front, a_side)
    alpha = math_node(nt, 'MULTIPLY', alpha, map_range(nt, math_node(nt, 'ADD', along, wob), -3.0, 2.0))
    char = _ramp(nt, nz, [(0.3, (0.012, 0.010, 0.009)), (0.55, (0.04, 0.032, 0.026)), (0.75, (0.14, 0.10, 0.07))])
    glow = map_range(nt, margin, 0.0, 2.5, 3.0, 0.0)
    em = N(nt, 'ShaderNodeEmission')
    mix = N(nt, 'ShaderNodeMix')
    mix.data_type = 'RGBA'
    L(nt, glow, mix.inputs[0])
    L(nt, char, mix.inputs[6])
    mix.inputs[7].default_value = (1.0, 0.25, 0.02, 1.0)
    L(nt, mix.outputs[2], em.inputs['Color'])
    em.inputs['Strength'].default_value = 1.0
    tr = N(nt, 'ShaderNodeBsdfTransparent')
    mx = N(nt, 'ShaderNodeMixShader')
    L(nt, alpha, mx.inputs[0])
    L(nt, tr.outputs[0], mx.inputs[1])
    L(nt, em.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs['Surface'])
    me = bpy.data.meshes.new(f'fire_scorch_{seed}')
    bm = bmesh.new()
    z = ground_z + 0.22
    hw = width * 0.5 + 8
    p = [A - d * 4 - perp * hw, A + d * (D + 4) - perp * hw, A + d * (D + 4) + perp * hw, A - d * 4 + perp * hw]
    bm.faces.new([bm.verts.new((v.x, v.y, z)) for v in p])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(m)
    ob = bpy.data.objects.new(f'fire_scorch_{seed}', me)
    _coll(ctx).objects.link(ob)
    ob.parent = root
    ob.visible_shadow = False
    return ob


# ------------------------------------------------------------------ smoke
def smoke(ctx, t0, t1, at, n=18, clear_at=None, spread=6.0, size=9.0, rise=4.0, wind=(1.2, 0.3), tint='#1c1a1a', seed=31, life=4.5, **_ignored):
    """Dark drifting smoke, already running at t0. clear_at: fades to nothing over the next 1.2 s."""
    pts = at if isinstance(at, (list, tuple)) and at and isinstance(at[0], (list, tuple, Vector, str, bpy.types.Object)) else [at]
    pts = [_xyz(ctx, p) for p in pts]
    rng = random.Random(seed)
    root = _empty(ctx, f'fire_smoke_{seed}')
    me = _centre_card_mesh('fire_smoke_card', _mat_smoke())
    col = hexrgb(tint)
    fa, fb = ctx.fr0 - 10, ctx.fr1 + 10
    fA, fB = max(fa, F(t0) - 5), min(fb, F(t1) + 5)
    if fB < fA:
        return root
    for i in range(n):
        base = pts[i % len(pts)] + Vector((rng.uniform(-spread, spread), rng.uniform(-spread, spread) * 0.6, rng.uniform(-0.5, 1.5)))
        ph = rng.uniform(0, life)
        sz = size * rng.uniform(0.7, 1.3)
        ob = _new_ob(ctx, f'fire_smoke{seed}_{i}', me, root)
        _face_cam(ob, ctx)
        ob.scale = (EPS,) * 3
        # one continuous rising loop per card, cut into cycles that fade at both ends; sampled on a grid so clear_at always lands
        for f in range(fA, fB + 1, 4):
            tt = f / FPS
            u = ((tt - ph) / life) % 1.0
            a = 0.85 * min(1.0, u / 0.16) * min(1.0, (1.0 - u) / 0.28)
            if clear_at is not None:
                a *= 1.0 - core.smooth((tt - clear_at) / 1.2)
            _key_vec(ob, 'location', f, base + Vector((wind[0] * u * life, wind[1] * u * life, rise * u * life)))
            s = sz * (0.45 + 0.9 * u)
            ob.scale = (s, s, s)
            ob.keyframe_insert('scale', frame=f)
            _key_color(ob, f, (*col[:3], a))
        set_interp(ob, 'LINEAR')
    print(f'[fire] smoke {t0}-{t1}: {n} cards at {len(pts)} points, clear_at={clear_at}')
    return root


# ------------------------------------------------------------------ smoulder
def smoulder(ctx, at_list=None, t0=None, t1=None, scale=1.0, at=None, embers=6, seed=41, **_ignored):
    """Small flames and rising embers at each point."""
    pts = at_list if at_list is not None else at
    if pts is None:
        return None
    if not (isinstance(pts, (list, tuple)) and pts and isinstance(pts[0], (list, tuple, Vector, str, bpy.types.Object))):
        pts = [pts]
    t0 = ctx.t0 if t0 is None else t0
    t1 = ctx.t1 if t1 is None else t1
    rng = random.Random(seed)
    root = _empty(ctx, f'fire_smoulder_{seed}')
    flame_me = _card_mesh('fire_flame_card', _mat_flame(ctx))
    ember_mat = look.flat('#ff7a20', 'fire_ember', strength=2.5)
    me_em = bpy.data.meshes.get('fire_ember')
    if me_em is None:
        me_em = bpy.data.meshes.new('fire_ember')
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
        bm.to_mesh(me_em)
        bm.free()
        me_em.materials.append(ember_mat)
    fA, fB = max(ctx.fr0 - 10, F(t0) - 5), min(ctx.fr1 + 10, F(t1) + 5)
    if fB < fA:
        return root
    for i, p in enumerate(pts):
        p = _xyz(ctx, p)
        for j in range(rng.randint(2, 3)):
            ob = _new_ob(ctx, f'fire_sm{seed}_{i}_{j}', flame_me, root)
            _face_cam(ob, ctx)
            ob.location = p + Vector((rng.uniform(-0.5, 0.5), rng.uniform(-0.3, 0.3), 0)) * scale
            H = rng.uniform(0.7, 1.7) * scale
            ob.scale = (H * 0.8, H, H)
            for f in range(fA, fB + 1, 5):
                q = H * (0.85 + 0.15 * math.sin(f * 0.6 + j * 2 + i))
                ob.scale = (q * 0.8, q, q)
                ob.keyframe_insert('scale', frame=f)
            set_interp(ob, 'LINEAR')
        for k in range(embers):
            e = _new_ob(ctx, f'fire_em{seed}_{i}_{k}', me_em, root)
            s = rng.uniform(0.02, 0.05) * scale
            e.scale = (s, s, s)
            ph = rng.uniform(0, 2.0)
            xy = Vector((rng.uniform(-0.6, 0.6), rng.uniform(-0.4, 0.4), 0)) * scale
            for c in range(int((fB - fA) / 60) + 2):
                ts = fA / FPS + ph + c * 2.0
                for u in (0.0, 1.0):
                    f = int(round((ts + u * 2.0) * FPS))
                    if fA <= f <= fB:
                        _key_vec(e, 'location', f, p + xy + Vector((0.4 * u, 0.2 * u, 0.1 + 3.4 * u)) * scale)
            set_interp(e, 'LINEAR')
    lt = _point_light(ctx, f'fire_sm_l{seed}', root, r=1.0)
    lt.data.energy = 50.0 * scale * len(pts)
    lt.location = _xyz(ctx, pts[0]) + Vector((0, -0.5, 1.5))
    print(f'[fire] smoulder at {len(pts)} points')
    return root
