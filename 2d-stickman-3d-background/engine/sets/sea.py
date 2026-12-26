# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Stylised sea: Blender Ocean modifier (DISPLACE on our own grid) + GN mask (flat zones, edge fade) + far plane.

    sea.build(ctx, storm=None, size=220, center=(0, -15), time_speed=1.0, flat_zones=None)

storm: 0..1 or a curve [[t_seconds, value], ...] (keyframes wave_scale, choppiness, foam and material colour).
flat_zones: [{"at": [x, y], "r": 9, "appear": [t0, t1]?}, ...] circles where waves are calmed (oil slick).
Other modules may call add_flat_zone(ctx, ...) before or after build (slick.py does).

Also holds small helpers shared by sky.py / slick.py (palette, storm keys, node helpers, fcurve interpolation).
Anchors: sea.surface (0,0,0 size 6), sea.horizon (far point along +Y, z 5, size 40).
"""
import json
import math

import bmesh
import bpy

from look import hexrgb
import core

# ---------------------------------------------------------------- palette (calm, storm)
PAL = {
    'deep':    ('#0a86d0', '#0b1470'),   # wave troughs
    'light':   ('#3fe6ee', '#4a78ff'),   # wave crests / facing
    'glint':   ('#e8fbff', '#9fb4ff'),   # grazing sky reflection
    'haze':    ('#bfe8fb', '#2f3fb8'),   # horizon / distance fog (== sky horizon colour)
    'sky_top': ('#2d8be8', '#080a3e'),
    'foam':    ('#ffffff', '#e4ecff'),
}
CLIP_END = 1200.0
FAR_FOG = (60.0, 700.0)          # view-distance fog start/end (calm); storm is closer
STORM_FOG = (25.0, 380.0)


def mixc(a, b, s):
    ca, cb = hexrgb(a), hexrgb(b)
    return tuple(ca[i] + (cb[i] - ca[i]) * s for i in range(4))


# ---------------------------------------------------------------- storm / keyframe helpers
def storm_keys(ctx, spec):
    """Return [(frame, value)] for a constant or [[t, v], ...] curve, clamped to the take's key window.
    Constants return [(None, v)]."""
    if spec is None:
        spec = ctx.storm
    if isinstance(spec, (int, float)):
        return [(None, float(spec))]
    lo, hi = ctx.fr0 - 10, ctx.fr1 + 10
    keys = {lo: core.eval_float(spec, lo / core.FPS), hi: core.eval_float(spec, hi / core.FPS)}
    for t, v in spec:
        f = core.F(t)
        if lo < f < hi:
            keys[f] = float(v)
    return sorted(keys.items())


def storm_mean(keys):
    return sum(v for _, v in keys) / len(keys)


def key_value(owner, path, keys, fn=lambda s: s, index=-1):
    """Set owner.path = fn(value) (constant) or keyframe it at each (frame, value)."""
    for f, v in keys:
        val = fn(v)
        if index >= 0:
            getattr(owner, path)[index] = val
        else:
            setattr(owner, path, val)
        if f is not None:
            owner.keyframe_insert(path, frame=f, index=index)


def fcurves_of(id_data):
    ad = id_data.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    try:
        return list(act.fcurves)
    except AttributeError:
        from bpy_extras import anim_utils
        cb = anim_utils.action_get_channelbag_for_slot(act, ad.action_slot)
        return list(cb.fcurves) if cb else []


def set_interp(id_data, interp='LINEAR', match=None):
    for fc in fcurves_of(id_data):
        if match and match not in fc.data_path:
            continue
        for kp in fc.keyframe_points:
            kp.interpolation = interp


def ensure_clip(ctx, far=CLIP_END):
    if ctx.cam is not None and ctx.cam.data.clip_end < far:
        ctx.cam.data.clip_end = far


# ---------------------------------------------------------------- shader node helpers
def N(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        if k.startswith('_'):
            setattr(n, k[1:], v)
        else:
            n.inputs[k].default_value = v
    return n


def L(nt, a, b):
    nt.links.new(a, b)


def mix_rgb(nt, fac, a, b):
    """Mix two colours (sockets or tuples) by fac (socket or float); returns output socket."""
    m = nt.nodes.new('ShaderNodeMix')
    m.data_type = 'RGBA'
    for idx, val in ((6, a), (7, b)):
        if isinstance(val, tuple):
            m.inputs[idx].default_value = val
        else:
            L(nt, val, m.inputs[idx])
    if isinstance(fac, (int, float)):
        m.inputs[0].default_value = fac
    else:
        L(nt, fac, m.inputs[0])
    return m.outputs[2]


def pal_socket(nt, key, s_sock):
    """Palette colour mixed calm->storm by the storm value socket."""
    a, b = PAL[key]
    return mix_rgb(nt, s_sock, hexrgb(a), hexrgb(b))


def storm_node(nt, keys, label='storm'):
    """Value node holding the storm level (keyframed when keys carry frames)."""
    v = nt.nodes.new('ShaderNodeValue')
    v.label = label
    key_value(v.outputs[0], 'default_value', keys)
    return v.outputs[0]


def math_node(nt, op, a, b=None, clamp=False):
    m = nt.nodes.new('ShaderNodeMath')
    m.operation = op
    m.use_clamp = clamp
    for i, x in enumerate((a, b)):
        if x is None:
            continue
        if isinstance(x, (int, float)):
            m.inputs[i].default_value = x
        else:
            L(nt, x, m.inputs[i])
    return m.outputs[0]


def map_range(nt, val, a, b, c=0.0, d=1.0, smooth=True):
    m = nt.nodes.new('ShaderNodeMapRange')
    m.clamp = True
    if smooth:
        m.interpolation_type = 'SMOOTHSTEP'
    for name, x in (('Value', val), ('From Min', a), ('From Max', b), ('To Min', c), ('To Max', d)):
        if isinstance(x, (int, float)):
            m.inputs[name].default_value = x
        else:
            L(nt, x, m.inputs[name])
    return m.outputs['Result']


def fog_factor(nt, s_sock):
    """0 near .. 1 far, by camera view distance; closer fog in storm."""
    cam = nt.nodes.new('ShaderNodeCameraData')
    lo = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', s_sock, STORM_FOG[0] - FAR_FOG[0]), FAR_FOG[0])
    hi = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', s_sock, STORM_FOG[1] - FAR_FOG[1]), FAR_FOG[1])
    return map_range(nt, cam.outputs['View Distance'], lo, hi)


# ---------------------------------------------------------------- sea material
def sea_material(keys):
    m = bpy.data.materials.new('sea_mat')
    nt = m.node_tree
    nt.nodes.clear()
    out = N(nt, 'ShaderNodeOutputMaterial')
    S = storm_node(nt, keys)
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    L(nt, geo.outputs['Position'], sep.inputs[0])
    z = sep.outputs['Z']
    amp = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', S, 3.4), 0.4)       # ~wave half-height
    hn = map_range(nt, z, math_node(nt, 'MULTIPLY', amp, -0.8), amp, smooth=False)
    # small ripple noise to break the bands (world xy)
    nz = N(nt, 'ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 0.09
    nz.inputs['Detail'].default_value = 3.0
    L(nt, geo.outputs['Position'], nz.inputs['Vector'])
    hn2 = math_node(nt, 'ADD', hn, math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', nz.outputs['Factor'], 0.5), 0.5))
    ramp = N(nt, 'ShaderNodeValToRGB')
    L(nt, hn2, ramp.inputs[0])
    ramp.color_ramp.interpolation = 'EASE'
    ramp.color_ramp.elements[0].position = 0.15
    ramp.color_ramp.elements[1].position = 0.95
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    base = mix_rgb(nt, ramp.outputs['Color'], pal_socket(nt, 'deep', S), pal_socket(nt, 'light', S))
    # grazing angle -> sky glint
    lw = N(nt, 'ShaderNodeLayerWeight', Blend=0.35)
    graze = map_range(nt, lw.outputs['Facing'], 0.7, 1.0, 0.0, 0.4)
    base = mix_rgb(nt, graze, base, pal_socket(nt, 'glint', S))
    # foam: ocean foam layer + high crests broken by stretched noise, killed in calm zones
    fa = N(nt, 'ShaderNodeAttribute', _attribute_name='foam')
    ca = N(nt, 'ShaderNodeAttribute', _attribute_name='calm')
    foam = map_range(nt, fa.outputs['Factor'], 0.5, 0.85)
    nz2 = N(nt, 'ShaderNodeTexNoise')
    nz2.inputs['Scale'].default_value = 0.9
    nz2.inputs['Detail'].default_value = 4.0
    mp = N(nt, 'ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.0, 0.22, 1.0)        # streaks stretched along Y
    L(nt, geo.outputs['Position'], mp.inputs['Vector'])
    L(nt, mp.outputs[0], nz2.inputs['Vector'])
    # thin streak lines (white crest streaks), only on the upper part of the waves
    streak = map_range(nt, nz2.outputs['Factor'], 0.5, 0.58)
    streak = math_node(nt, 'MULTIPLY', streak, map_range(nt, nz2.outputs['Factor'], 0.74, 0.64))
    crest = math_node(nt, 'MULTIPLY', streak, map_range(nt, hn, 0.45, 0.85))
    crest = math_node(nt, 'MULTIPLY', crest, map_range(nt, S, 0.25, 0.8))   # crest streaks only in rough sea
    foam = math_node(nt, 'MULTIPLY', foam, map_range(nt, nz2.outputs['Factor'], 0.35, 0.55))  # break foam plates
    foam = math_node(nt, 'MAXIMUM', foam, crest)
    foam = math_node(nt, 'MULTIPLY', foam, math_node(nt, 'SUBTRACT', 1.0, ca.outputs['Factor']), clamp=True)
    # calm sparkle: short white glint dashes (stylised sun highlights), fading out as the storm rises
    nz4 = N(nt, 'ShaderNodeTexNoise')
    nz4.inputs['Scale'].default_value = 0.35
    nz4.inputs['Detail'].default_value = 1.0
    mp4 = N(nt, 'ShaderNodeMapping')
    mp4.inputs['Scale'].default_value = (0.35, 2.4, 1.0)
    L(nt, geo.outputs['Position'], mp4.inputs['Vector'])
    L(nt, mp4.outputs[0], nz4.inputs['Vector'])
    spark = map_range(nt, nz4.outputs['Factor'], 0.66, 0.70)
    spark = math_node(nt, 'MULTIPLY', spark, map_range(nt, S, 0.6, 0.0, 0.0, 0.85))
    foam = math_node(nt, 'MAXIMUM', foam, spark)
    col = mix_rgb(nt, foam, base, pal_socket(nt, 'foam', S))
    bsdf = N(nt, 'ShaderNodeBsdfPrincipled')
    L(nt, col, bsdf.inputs['Base Color'])
    L(nt, math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', foam, 0.6), 0.16), bsdf.inputs['Roughness'])
    bsdf.inputs['Specular IOR Level'].default_value = 0.6
    # emission keeps it bright & saturated (stylised): a share of the base colour self-lit
    L(nt, col, bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = 0.35
    # ripple bump (calm sparkle) -- fine noise in world space
    nz3 = N(nt, 'ShaderNodeTexNoise')
    nz3.inputs['Scale'].default_value = 1.4
    nz3.inputs['Detail'].default_value = 2.0
    L(nt, geo.outputs['Position'], nz3.inputs['Vector'])
    bump = N(nt, 'ShaderNodeBump', Strength=0.18, Distance=0.3)
    L(nt, nz3.outputs['Factor'], bump.inputs['Height'])
    L(nt, bump.outputs['Normal'], bsdf.inputs['Normal'])
    # distance fog -> horizon colour (emission so it matches the sky exactly)
    em = N(nt, 'ShaderNodeEmission')
    L(nt, pal_socket(nt, 'haze', S), em.inputs['Color'])
    ms = N(nt, 'ShaderNodeMixShader')
    L(nt, fog_factor(nt, S), ms.inputs[0])
    L(nt, bsdf.outputs[0], ms.inputs[1])
    L(nt, em.outputs[0], ms.inputs[2])
    L(nt, ms.outputs[0], out.inputs['Surface'])
    set_interp(nt, 'LINEAR')
    return m


# ---------------------------------------------------------------- flat-zone / edge-fade geometry nodes
def _zone_tree(ob):
    """(Re)build the GN mask tree from ob['zones'] (JSON). Edge fade + calm circles; stores 'calm'."""
    zones = json.loads(ob.get('zones', '[]'))
    half = ob['half']
    cx, cy = ob.location.x, ob.location.y
    old = ob.modifiers.get('sea_mask')
    ng = bpy.data.node_groups.new('sea_mask', 'GeometryNodeTree')
    ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    gi = ng.nodes.new('NodeGroupInput')
    go = ng.nodes.new('NodeGroupOutput')
    rest = ng.nodes.new('GeometryNodeInputNamedAttribute')
    rest.data_type = 'FLOAT_VECTOR'
    rest.inputs['Name'].default_value = 'rest'
    pos = ng.nodes.new('GeometryNodeInputPosition')
    sep = ng.nodes.new('ShaderNodeSeparateXYZ')
    L(ng, rest.outputs['Attribute'], sep.inputs[0])
    fade = list(ob.get('fade', []))
    edge = None
    if fade:
        edge = math_node(ng, 'MAXIMUM', math_node(ng, 'ABSOLUTE', sep.outputs['X']), math_node(ng, 'ABSOLUTE', sep.outputs['Y']))
        edge = map_range(ng, edge, fade[0], fade[1])
    calm = None
    for i, z in enumerate(zones):
        ax, ay = z['at'][0] - cx, z['at'][1] - cy
        rv = ng.nodes.new('ShaderNodeValue')
        rv.label = f'zone{i}_r'
        r = float(z.get('r', 9))
        ap = z.get('appear')
        if ap:
            for f, v in ((core.F(ap[0]), 0.0), (core.F(ap[1]), r)):
                rv.outputs[0].default_value = v
                rv.outputs[0].keyframe_insert('default_value', frame=f)
        else:
            rv.outputs[0].default_value = r
        d = ng.nodes.new('ShaderNodeVectorMath')
        d.operation = 'DISTANCE'
        cxyz = ng.nodes.new('ShaderNodeCombineXYZ')
        L(ng, sep.outputs['X'], cxyz.inputs['X'])
        L(ng, sep.outputs['Y'], cxyz.inputs['Y'])
        L(ng, cxyz.outputs[0], d.inputs[0])
        d.inputs[1].default_value = (ax, ay, 0)
        r_in = math_node(ng, 'MULTIPLY', rv.outputs[0], 1.05)
        r_out = math_node(ng, 'ADD', math_node(ng, 'MULTIPLY', rv.outputs[0], 1.8), 0.01)
        zm = map_range(ng, d.outputs['Value'], r_in, r_out, 1.0, 0.0)
        calm = zm if calm is None else math_node(ng, 'MAXIMUM', calm, zm)
    if edge is None and calm is None:
        mask = 0.0
    elif edge is None:
        mask = calm
    elif calm is None:
        mask = edge
    else:
        mask = math_node(ng, 'MAXIMUM', edge, calm)
    sub = ng.nodes.new('ShaderNodeVectorMath')
    sub.operation = 'SUBTRACT'
    L(ng, rest.outputs['Attribute'], sub.inputs[0])
    L(ng, pos.outputs['Position'], sub.inputs[1])
    sc = ng.nodes.new('ShaderNodeVectorMath')
    sc.operation = 'SCALE'
    L(ng, sub.outputs['Vector'], sc.inputs[0])
    if isinstance(mask, float):
        sc.inputs['Scale'].default_value = mask
    else:
        L(ng, mask, sc.inputs['Scale'])
    sp = ng.nodes.new('GeometryNodeSetPosition')
    L(ng, gi.outputs[0], sp.inputs['Geometry'])
    L(ng, sc.outputs['Vector'], sp.inputs['Offset'])
    st = ng.nodes.new('GeometryNodeStoreNamedAttribute')
    st.data_type = 'FLOAT'
    st.domain = 'POINT'
    st.inputs['Name'].default_value = 'calm'
    L(ng, sp.outputs[0], st.inputs['Geometry'])
    if calm is not None:
        L(ng, calm, st.inputs['Value'])
    else:
        st.inputs['Value'].default_value = 0.0
    L(ng, st.outputs[0], go.inputs[0])
    set_interp(ng, 'BEZIER')
    if old is None:
        old = ob.modifiers.new('sea_mask', 'NODES')
    else:
        prev = old.node_group
        old.node_group = None
        if prev:
            bpy.data.node_groups.remove(prev)
    old.node_group = ng


def add_flat_zone(ctx, at, r=9.0, appear=None):
    """Calm the waves in a circle. Works before or after sea.build (pending zones are kept on ctx)."""
    z = {'at': [float(at[0]), float(at[1])], 'r': float(r)}
    if appear:
        z['appear'] = [float(appear[0]), float(appear[1])]
    ob = getattr(ctx, 'sea_obj', None)
    if ob is None:
        ctx.__dict__.setdefault('_pending_flat_zones', []).append(z)
        return
    for o in getattr(ctx, 'sea_objs', [ob]):
        zones = json.loads(o.get('zones', '[]'))
        zones.append(z)
        o['zones'] = json.dumps(zones)
        _zone_tree(o)


def surface_z(ctx, x, y):
    """Evaluated sea height at world (x, y) at the current frame (nearest vertex; for placing props)."""
    ob = getattr(ctx, 'sea_obj', None)
    if ob is None:
        return 0.0
    dg = bpy.context.evaluated_depsgraph_get()
    e = ob.evaluated_get(dg)
    me = e.to_mesh()
    seg = ob['seg']
    half = ob['half']
    i = round((x - ob.location.x + half) / (2 * half) * seg)
    j = round((y - ob.location.y + half) / (2 * half) * seg)
    i, j = max(0, min(seg, i)), max(0, min(seg, j))
    z = me.vertices[j * (seg + 1) + i].co.z
    e.to_mesh_clear()
    return z


# ---------------------------------------------------------------- build
def _ocean_object(ctx, name, half, spacing, keys, center, time_speed, ocean_res, hole=0.0, fade=None):
    """Grid (optionally with a square hole) + Ocean (DISPLACE, shared seed => same wave field everywhere) + GN mask."""
    seg = int(min(320, max(40, 2 * half / spacing)))
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=seg, y_segments=seg, size=half)
    if hole > 0:
        dead = [f for f in bm.faces if all(abs(v.co.x) < hole and abs(v.co.y) < hole for v in f.verts)]
        bmesh.ops.delete(bm, geom=dead, context='FACES')
    bm.to_mesh(me)
    bm.free()
    a = me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT')
    a.data.foreach_set('vector', [c for v in me.vertices for c in v.co])
    me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    ctx.scene.collection.objects.link(ob)
    ob.location = (center[0], center[1], 0)
    ob['half'] = half
    ob['seg'] = seg
    ob['fade'] = list(fade) if fade else []
    ob.visible_shadow = False

    oc = ob.modifiers.new('ocean', 'OCEAN')
    oc.geometry_mode = 'DISPLACE'
    oc.resolution = ocean_res
    oc.viewport_resolution = 5
    oc.spatial_size = 90
    oc.depth = 200
    oc.wind_velocity = 24
    oc.wave_alignment = 0.55
    oc.wave_direction = math.radians(70)
    oc.damping = 0.6
    oc.wave_scale_min = 0.02
    oc.random_seed = 7
    oc.use_normals = False
    oc.use_foam = True
    oc.foam_layer_name = 'foam'
    key_value(oc, 'wave_scale', keys, lambda s: 0.45 + 3.6 * s)
    key_value(oc, 'choppiness', keys, lambda s: 0.5 + 1.1 * s)
    key_value(oc, 'foam_coverage', keys, lambda s: -0.2 + 0.4 * s)
    lo, hi = ctx.fr0 - 10, ctx.fr1 + 10
    for f in (lo, hi):
        oc.time = f / core.FPS * time_speed
        oc.keyframe_insert('time', frame=f)
    set_interp(ob, 'LINEAR')
    ctx.solve_hide(oc)
    return ob


def build(ctx, storm=None, size=220, center=(0, -15), time_speed=1.0, flat_zones=None,
          spacing=1.0, ocean_res=10, ring=3.2):
    """size: the fine (1 m) ocean square; a coarse ocean ring (same wave field) extends it to size*ring,
    fading flat at its outer edge, then a flat far plane runs to the horizon fog."""
    keys = storm_keys(ctx, storm)
    half = size / 2.0
    ensure_clip(ctx)
    ob = _ocean_object(ctx, 'sea', half, spacing, keys, center, time_speed, ocean_res)
    outer = half * ring
    objs = [ob]
    if ring > 1.05:
        objs.append(_ocean_object(ctx, 'sea_ring', outer, spacing * 3.5, keys, center, time_speed,
                                  max(7, ocean_res - 2), hole=half * 0.96, fade=(0.62 * outer, 0.95 * outer)))
    ctx.sea_obj = ob
    ctx.sea_objs = objs
    zones = list(flat_zones or []) + ctx.__dict__.pop('_pending_flat_zones', [])
    zj = json.dumps([{'at': list(z['at']), 'r': float(z.get('r', 9)),
                      **({'appear': list(z['appear'])} if z.get('appear') else {})} for z in zones])
    mat = sea_material(keys)
    for o in objs:
        o['zones'] = zj
        _zone_tree(o)
        o.data.materials.append(mat)

    # far plane: square ring around the ocean out to the horizon fog, same material
    far = CLIP_END * 0.85
    fm = bpy.data.meshes.new('sea_far')
    bm = bmesh.new()
    inner = objs[-1]['half'] * 0.97
    vs = []
    for r in (inner, far):
        vs.append([bm.verts.new((center[0] + x * r, center[1] + y * r, -0.03))
                   for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    for k in range(4):
        bm.faces.new((vs[0][k], vs[1][k], vs[1][(k + 1) % 4], vs[0][(k + 1) % 4]))
    # subdivide so view-distance fog interpolates smoothly
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=6, use_grid_fill=True)
    bm.to_mesh(fm)
    bm.free()
    fo = bpy.data.objects.new('sea_far', fm)
    ctx.scene.collection.objects.link(fo)
    fm.materials.append(mat)
    fo.visible_shadow = False

    ctx.anchor('sea.surface', (0, 0, 0), 6)
    ctx.anchor('sea.horizon', (center[0], 400, 5), 40)
    return ob
