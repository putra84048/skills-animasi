# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Giant stylised storm wave: a curl profile swept along its width, shape-keyed rise + curl, optional splash burst.

build(ctx, at=(0, 60), heading=180, width=400, height=22, keys=None, curl_at=None, oil_zone=None, taper=None,
      id='wave')
  at       world (x, y) of the wave base line centre when travel offset y = 0.
  heading  compass direction the wave TRAVELS: 0 = toward +Y, 90 = toward +X, 180 = toward -Y.
  width    length of the ridge along its crest (m). Default 400: an ocean-scale swell whose ends are far off-frame.
  taper    metres over which EACH end of the ridge fades into the sea (a value <= 1 is a fraction of the width).
           Default max(0.25 * width, 1.5 * height). Over the taper the height falls smoothly to 0, the profile relaxes from the steep /
           curling shape to a rounded swell (the curl fades out first, so the shoulders "spill" rather than break),
           the white lip / foam bands fade to plain water, and the last metres sink below the sea. The middle
           (width - 2 * taper) keeps the full shape. There are no end caps: nothing boxy is ever visible.
  id       name for anchors and for ships that `ride` this wave (default 'wave' -> wave.crest ...). Other ids give
           '<id>.crest' etc., so several waves can share a take.
  keys     [{"t": s, "y": travel_m, "rise": 0..1, "curl": 0..1}, ...]  (missing fields carry the previous value;
           default = one static key, rise 1 / curl 0). Travel is linear, rise/curl ease.
  curl_at  (x, y[, z]) world point for a splash burst that fires at the first key where curl reaches 1
           (True = at the lip tip). Blobs fly up and fall over ~2 s.
  oil_zone {"at": [x, y], "r": m, "soft": m} (world xy; or a list of them): wherever the wave surface's WORLD position
           lies inside the disc (soft edge ~r +- soft/2, default soft = r/4) the wave takes the oil-slick look
           (slick.py sheen: golden middle, thin-film rainbow toward the rim, glassy clear-coat) with no foam streaks,
           no white lip band and no splash blobs. The mask is computed per shading point from world position, so
           the slick appears to ride over the face and back as the wave travels through it. Shape (low, unbroken)
           comes from the rise/curl keys. Absent = the normal foamy wave, unchanged.
Anchors: wave.crest (top of lip, size=height), wave.face (mid face, size=height*0.6), wave.base (front toe, size=height).
All anchors are parented to the moving wave and driven by the rise/curl shape-key values, so they track it exactly.
Ships with `"ride": true` (sets/ship.py) sample the wave's surface every frame via surface_z() below: it evaluates
the same vertex states the shape keys blend (exact, no frame_set or ray casts needed).

Local frame of the wave mesh: +Y = travel direction (the face side), X = along the width, Z up.
"""
import math, random
import bpy
from mathutils import Vector, noise

import look
from look import hexrgb

# --- profile key points in units of H: (forward, up). 0 back toe -> 3 crest -> 4 lip tip -> 5 lip underside
#     -> 6 face upper / tube -> 7 face low -> 8 front toe.  Same count for every state (shape keys).
STEEP = [(-2.2, 0.0), (-1.3, 0.26), (-0.55, 0.74), (-0.05, 1.0), (0.22, 0.93), (0.17, 0.80),
         (0.20, 0.58), (0.40, 0.22), (0.85, 0.0)]
CURL = [(-2.2, 0.0), (-1.3, 0.28), (-0.30, 0.92), (0.55, 1.02), (1.00, 0.40), (0.74, 0.52),
        (0.30, 0.54), (0.42, 0.16), (0.92, 0.0)]
# rounded swell (no overhang, gentle front): what the profile relaxes to toward the tapered ends of the ridge
SWELL = [(-2.2, 0.0), (-1.45, 0.26), (-0.8, 0.68), (-0.15, 0.95), (0.2, 0.92), (0.5, 0.74),
         (0.8, 0.5), (1.1, 0.22), (1.5, 0.0)]
SUB = 7            # samples per profile segment
SINK = 2.5         # how far below the sea the flattened (rise 0) wave sits


def _catmull(pts, sub):
    """Open Catmull-Rom through pts -> list of (point, u) where u = fractional key index."""
    out = []
    n = len(pts)
    P = [Vector(p) for p in pts]
    for i in range(n - 1):
        p0 = P[max(0, i - 1)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[min(n - 1, i + 2)]
        for k in range(sub):
            s = k / sub
            s2, s3 = s * s, s * s * s
            v = 0.5 * ((2 * p1) + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (-p0 + 3 * p1 - 3 * p2 + p3) * s3)
            out.append((v, i + s))
    out.append((P[-1], n - 1.0))
    return out


def _smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def _zones(oil_zone):
    """oil_zone dict (or list of dicts) -> [(x, y, r, soft)]"""
    if not oil_zone:
        return []
    zs = oil_zone if isinstance(oil_zone, (list, tuple)) else [oil_zone]
    out = []
    for z in zs:
        r = float(z.get('r', 10.0))
        out.append((float(z['at'][0]), float(z['at'][1]), r, float(z.get('soft', max(1.0, 0.25 * r)))))
    return out


def _oil_nodes(nt, zones):
    """World-position oil mask + sheen colour for the wave material (tracks the moving wave because it reads the
    shading point's WORLD position). Returns (mask, colour, alpha) sockets: mask 1 inside the slick disc, 0 outside
    (soft, slightly wobbly edge); colour/alpha = the slick.py thin-film sheen at that world point."""
    from sets.sea import math_node, map_range, mix_rgb
    from sets import slick
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    pos = geo.outputs['Position']
    # edge wobble (oil never spreads perfectly round), same for every zone
    wz = nt.nodes.new('ShaderNodeTexNoise')
    wz.inputs['Scale'].default_value = 0.08
    wz.inputs['Detail'].default_value = 2.0
    nt.links.new(pos, wz.inputs['Vector'])
    wob = math_node(nt, 'SUBTRACT', wz.outputs['Factor'], 0.5)
    mask = col = alpha = None
    for (x, y, r, soft) in zones:
        sub = nt.nodes.new('ShaderNodeVectorMath'); sub.operation = 'SUBTRACT'
        nt.links.new(pos, sub.inputs[0]); sub.inputs[1].default_value = (x, y, 0.0)
        sc = nt.nodes.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'
        nt.links.new(sub.outputs[0], sc.inputs[0]); sc.inputs['Scale'].default_value = 1.0 / r
        flat = nt.nodes.new('ShaderNodeVectorMath'); flat.operation = 'MULTIPLY'
        nt.links.new(sc.outputs[0], flat.inputs[0]); flat.inputs[1].default_value = (1.0, 1.0, 0.0)
        ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
        nt.links.new(flat.outputs[0], ln.inputs[0])
        rad = ln.outputs['Value']                                  # 0 centre .. 1 at the slick radius
        d = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', rad, r), math_node(nt, 'MULTIPLY', wob, soft * 1.4))
        m = map_range(nt, d, r + 0.5 * soft, r - 0.5 * soft)
        c, rim = slick.sheen(nt, sc.outputs[0], rad)
        a = math_node(nt, 'ADD', slick.SHEEN_ALPHA[0], math_node(nt, 'MULTIPLY', rim, slick.SHEEN_ALPHA[1]))
        if mask is None:
            mask, col, alpha = m, c, a
        else:
            col = mix_rgb(nt, m, col, c)
            alpha = math_node(nt, 'ADD', alpha, math_node(nt, 'MULTIPLY', m, math_node(nt, 'SUBTRACT', a, alpha)))
            mask = math_node(nt, 'MAXIMUM', mask, m)
    return mask, col, alpha


OIL_OPACITY = 1.2           # how strongly the sheen covers the wave water (x the slick's own 0.6..0.85 alpha, clamped)


def _wave_mat(oil_zone=None):
    m = bpy.data.materials.new('wave_water')
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    bsdf = N['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = 0.35
    bsdf.inputs['Specular IOR Level'].default_value = 0.5
    uv = N.new('ShaderNodeUVMap')
    sep = N.new('ShaderNodeSeparateXYZ')
    L.new(uv.outputs['UV'], sep.inputs[0])
    # body colour by profile position (V = key index / 8)
    ramp = N.new('ShaderNodeValToRGB')
    cr = ramp.color_ramp
    stops = [(0.00, '#16208a'), (0.20, '#1d2fb4'), (0.33, '#3160e0'), (0.42, '#4f8cf2'), (0.455, '#cfe6ff'),
             (0.47, '#f4f9ff'), (0.55, '#f4f9ff'), (0.585, '#5d96f2'), (0.63, '#2a54d6'), (0.70, '#2f5ee0'), (0.80, '#2340c8'),
             (0.90, '#1c30b0'), (0.95, '#5e8ef0'), (1.00, '#dbe9ff')]
    cr.elements[0].position, cr.elements[0].color = stops[0][0], hexrgb(stops[0][1])
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], hexrgb(stops[-1][1])
    for p, c in stops[1:-1]:
        e = cr.elements.new(p); e.color = hexrgb(c)
    L.new(sep.outputs['Y'], ramp.inputs['Fac'])
    # foam streaks: noise stretched along the profile (V) so streaks run down the face / back
    mp = N.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (90.0, 4.0, 1.0)
    L.new(uv.outputs['UV'], mp.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.0
    nz.inputs['Detail'].default_value = 3.0
    L.new(mp.outputs[0], nz.inputs['Vector'])
    sr = N.new('ShaderNodeValToRGB')
    sr.color_ramp.elements[0].position = 0.58; sr.color_ramp.elements[0].color = (0, 0, 0, 1)
    sr.color_ramp.elements[1].position = 0.66; sr.color_ramp.elements[1].color = (1, 1, 1, 1)
    L.new(nz.outputs['Factor'], sr.inputs['Fac'])
    # where streaks are allowed (face + back slope, not on the solid white lip)
    mask = N.new('ShaderNodeValToRGB')
    mc = mask.color_ramp
    mc.elements[0].position = 0.0; mc.elements[0].color = (0.35, 0.35, 0.35, 1)
    mc.elements[1].position = 1.0; mc.elements[1].color = (1, 1, 1, 1)
    for p, v in ((0.40, 0.8), (0.46, 0.0), (0.56, 0.0), (0.60, 0.8)):
        e = mc.elements.new(p); e.color = (v, v, v, 1)
    L.new(sep.outputs['Y'], mask.inputs['Fac'])
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
    L.new(sr.outputs['Color'], mul.inputs[0]); L.new(mask.outputs['Color'], mul.inputs[1])
    # tapered ends of the ridge (mesh attribute 'taper': 1 middle .. 0 ends): the white lip / toe foam bands give way
    # to plain water and the streaks thin out, so the shoulders read as open-ocean swell, not a white-trimmed lump
    from sets.sea import math_node, mix_rgb
    tap = N.new('ShaderNodeAttribute'); tap.attribute_type = 'GEOMETRY'; tap.attribute_name = 'taper'
    tf = math_node(nt, 'POWER', tap.outputs['Fac'], 2.0)         # foam bands go before the height does
    streaks = math_node(nt, 'MULTIPLY', mul.outputs[0], math_node(nt, 'ADD', 0.35, math_node(nt, 'MULTIPLY', tf, 0.65)))
    body_col = mix_rgb(nt, tf, _calm_ramp(nt, sep), ramp.outputs['Color'])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    L.new(streaks, mix.inputs[0])
    L.new(body_col, mix.inputs[6])
    mix.inputs[7].default_value = hexrgb('#eaf3ff')
    L.new(mix.outputs[2], bsdf.inputs['Base Color'])
    # fake translucency / foam glow: emission strength by profile position + streaks
    em = N.new('ShaderNodeValToRGB')
    ec = em.color_ramp
    ec.elements[0].position = 0.0; ec.elements[0].color = (0, 0, 0, 1)
    ec.elements[1].position = 1.0; ec.elements[1].color = (0.25, 0.25, 0.25, 1)
    for p, v in ((0.25, 0.0), (0.34, 0.15), (0.42, 0.22), (0.47, 0.6), (0.55, 0.6), (0.59, 0.25), (0.64, 0.12), (0.72, 0.06)):
        e = ec.elements.new(p); e.color = (v, v, v, 1)
    L.new(sep.outputs['Y'], em.inputs['Fac'])
    add = N.new('ShaderNodeMath'); add.operation = 'MULTIPLY_ADD'
    L.new(streaks, add.inputs[0]); add.inputs[1].default_value = 0.35
    L.new(math_node(nt, 'MULTIPLY', em.outputs['Color'], math_node(nt, 'ADD', 0.3, math_node(nt, 'MULTIPLY', tf, 0.7))),
          add.inputs[2])
    L.new(mix.outputs[2], bsdf.inputs['Emission Color'])
    L.new(add.outputs[0], bsdf.inputs['Emission Strength'])
    zones = _zones(oil_zone)
    if zones:
        _oil_over(nt, bsdf, zones, sep, streaks, mix, add.outputs[0])
    return m


def _calm_ramp(nt, sep):
    """The wave's blues with the white lip / toe foam bands replaced by light water (oil zone, tapered ends)."""
    sm = nt.nodes.new('ShaderNodeValToRGB')
    cr = sm.color_ramp
    calm = [(0.0, '#16208a'), (0.25, '#1f36bc'), (0.45, '#3f78ea'), (0.52, '#5a92f2'), (0.62, '#2f5ee0'),
            (0.85, '#2442c8'), (1.0, '#2a50d0')]
    cr.elements[0].position, cr.elements[0].color = calm[0][0], hexrgb(calm[0][1])
    cr.elements[1].position, cr.elements[1].color = calm[-1][0], hexrgb(calm[-1][1])
    for p, c in calm[1:-1]:
        e = cr.elements.new(p); e.color = hexrgb(c)
    nt.links.new(sep.outputs['Y'], sm.inputs['Fac'])
    return sm.outputs['Color']


def _oil_over(nt, bsdf, zones, sep, streaks, body_mix, emit):
    """Blend the slick.py oil look into the wave inside the oil zone(s): no foam streaks, no white lip band, the
    golden / thin-film sheen laid over smooth glassy water (low roughness + clear coat)."""
    from sets.sea import math_node, mix_rgb
    N, L = nt.nodes, nt.links
    mask, col, alpha = _oil_nodes(nt, zones)
    inv = math_node(nt, 'SUBTRACT', 1.0, mask)
    # foam streaks off inside the zone
    L.new(math_node(nt, 'MULTIPLY', streaks, inv), body_mix.inputs[0])
    # smooth body ramp: the same blues with the white lip / toe foam bands replaced by light water
    water = mix_rgb(nt, mask, body_mix.outputs[2], _calm_ramp(nt, sep))
    # the sheen rides over it
    cover = math_node(nt, 'MINIMUM', math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', mask, alpha), OIL_OPACITY), 1.0)
    base = mix_rgb(nt, cover, water, col)
    L.new(base, bsdf.inputs['Base Color'])
    L.new(base, bsdf.inputs['Emission Color'])
    # emission: the wave's lip / streak glow fades out, the slick's flat 0.45 glow fades in
    L.new(math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', emit, inv), math_node(nt, 'MULTIPLY', mask, 0.45)),
          bsdf.inputs['Emission Strength'])
    # glassy: low roughness + clear coat, stronger specular
    L.new(math_node(nt, 'ADD', 0.35, math_node(nt, 'MULTIPLY', mask, -0.29)), bsdf.inputs['Roughness'])
    L.new(math_node(nt, 'ADD', 0.5, math_node(nt, 'MULTIPLY', mask, 0.5)), bsdf.inputs['Specular IOR Level'])
    L.new(mask, bsdf.inputs['Coat Weight'])
    bsdf.inputs['Coat Roughness'].default_value = 0.03


TAPER_H = 1.5      # default taper is at least this many wave heights per end (short tapers look like a lump)


def _taper_m(width, taper, H=0.0):
    if taper is None:
        return max(0.25 * width, TAPER_H * H)
    taper = float(taper)
    return max(1e-3, taper * width if taper <= 1.0 else taper)


def _build_mesh(width, H, seed=7, taper=None):
    prof_s = _catmull(STEEP, SUB)
    prof_c = _catmull(CURL, SUB)
    prof_w = _catmull(SWELL, SUB)
    np_ = len(prof_s)
    nx = min(800, max(40, int(width / 1.0)))
    tl = min(_taper_m(width, taper, H), 0.5 * width)
    if width - 2 * tl < H:
        print(f'[giant_wave] WARN: width {width:g} m is narrow for height {H:g} m: the ends taper over the whole '
              f'ridge, so it reads as a lone hump. Use width >= {2 * TAPER_H + 1:g} x height (default 400 m) and '
              f'keep the ends off-frame.')
    off = Vector((seed * 13.1, seed * 7.7, 0))
    states = {'basis': [], 'rise': [], 'curl': []}
    uvs, fade = [], []
    for ix in range(nx + 1):
        fx = ix / nx
        x = (fx - 0.5) * width
        d_end = (0.5 - abs(fx - 0.5)) * width             # metres from the nearer end of the ridge
        w = _smooth(d_end / tl)                           # 1 in the middle .. 0 at the ends
        hf = w * w * (3 - 2 * w) if w < 1 else 1.0        # height: a little slower off the ends (soft shoulder)
        wc = w * w                                        # curl fades first -> the shoulders spill, never arch
        hvar = 1.0 + 0.14 * noise.noise(Vector((x * 0.035, 0.3, 0)) + off)
        reach = 0.10 * noise.noise(Vector((x * 0.05, 4.1, 0)) + off)   # lip reach varies along the width
        for (ps, u), (pc, _), (pw, _) in zip(prof_s, prof_c, prof_w):
            lipw = _smooth((u - 2.6) / 1.2) * (1 - _smooth((u - 6.5) / 1.0))
            lump = 1.0 + 2.0 * _smooth((u - 3.3) / 0.5) * (1 - _smooth((u - 5.0) / 0.6))
            jit = lump * Vector((noise.noise(Vector((x * 0.11, u * 0.7, 1.3)) + off),
                          noise.noise(Vector((x * 0.11, u * 0.7, 5.9)) + off),
                          noise.noise(Vector((x * 0.11, u * 0.7, 9.2)) + off))) * (0.012 * H)
            for key, p in (('rise', pw.lerp(ps, w)), ('curl', pw.lerp(pc, wc))):
                y = (p.x + reach * lipw * wc) * H
                z = p.y * H * hvar * hf - (1 - hf) * SINK
                states[key].append(Vector((x, y, z)) + jit * hf)
            states['basis'].append(Vector((x, ps.x * H, ps.y * H * 0.03 - SINK)))
            uvs.append((fx * width / 20.0, u / 8.0))
            fade.append(w)
    faces = []
    for ix in range(nx):
        for j in range(np_ - 1):
            a = ix * np_ + j
            b = (ix + 1) * np_ + j
            faces.append((a, a + 1, b + 1, b))
    me = bpy.data.meshes.new('giant_wave')
    me.from_pydata([tuple(v) for v in states['basis']], [], faces)
    uvl = me.uv_layers.new(name='UVMap')
    vidx = [0] * len(me.loops)
    me.loops.foreach_get('vertex_index', vidx)
    uvl.data.foreach_set('uv', [c for vi in vidx for c in uvs[vi]])
    # per-vertex 'taper' (1 middle .. 0 ends): the material fades the white lip / foam to plain water there
    at = me.attributes.new('taper', 'FLOAT', 'POINT')
    at.data.foreach_set('value', fade)
    me.shade_smooth()
    return me, states, np_, nx


def _keys(ctx, keys):
    if not keys:
        keys = [{'t': ctx.t0, 'y': 0.0, 'rise': 1.0, 'curl': 0.0}]
    out, cur = [], {'y': 0.0, 'rise': 1.0, 'curl': 0.0}
    for k in sorted(keys, key=lambda k: k['t']):
        cur = {f: float(k.get(f, cur[f])) for f in ('y', 'rise', 'curl')}
        out.append((float(k['t']), dict(cur)))
    return out


def _driver(ob, idx, key, base, dr, dc):
    fc = ob.driver_add('location', idx)
    d = fc.driver
    d.type = 'SCRIPTED'
    for nm, kb in (('rise', 'Rise'), ('curl', 'Curl')):
        v = d.variables.new(); v.name = nm; v.type = 'SINGLE_PROP'
        v.targets[0].id_type = 'KEY'; v.targets[0].id = key
        v.targets[0].data_path = f'key_blocks["{kb}"].value'
    d.expression = f'{base:.4f} + {dr:.4f}*rise + {dc:.4f}*curl'


def _splash(ctx, origin, t_hit, H, seed=3, zones=()):
    rng = random.Random(seed)
    mat = look.paint('#f4f9ff', rough=0.6, name='splash_foam', emit=0.55, emit_col='#e6f1ff')
    mat2 = look.paint('#cfe2ff', rough=0.6, name='splash_foam2', emit=0.35, emit_col='#cfe2ff')
    g = 18.0
    f_hit = ctx.F(t_hit)
    lo, hi = ctx.fr0 - 10, ctx.fr1 + 10
    ox, oy, oz = origin
    nblob = 46
    for i in range(nblob):
        big = i < 8
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0)
        ob = bpy.context.active_object
        ob.name = f'splash_{i:02d}'
        ob.data.materials.append(mat if i % 3 else mat2)
        bpy.ops.object.shade_smooth()
        r = (rng.uniform(0.16, 0.26) if big else rng.uniform(0.05, 0.12)) * H
        sx = H * 0.7
        p0 = Vector((ox + rng.uniform(-sx, sx), oy + rng.uniform(-0.15, 0.15) * H, oz))
        if any(math.hypot(p0.x - zx, p0.y - zy) < zr for zx, zy, zr, _s in zones):
            bpy.data.objects.remove(ob)          # no lip spray inside the oil slick
            continue
        ang = rng.uniform(0, 2 * math.pi)
        hsp = rng.uniform(0.1, 0.45) * H * (0.4 if big else 1.0)
        vz = rng.uniform(0.9, 1.5) * H * (0.7 if big else 1.0)
        v = Vector((math.cos(ang) * hsp, math.sin(ang) * hsp * 0.6, vz))
        delay = rng.uniform(0, 0.25)
        life = 2.0 * vz / g + 0.4
        squash = Vector((rng.uniform(0.8, 1.3), rng.uniform(0.8, 1.3), rng.uniform(0.8, 1.2)))
        ob.rotation_euler = (rng.uniform(0, 3), rng.uniform(0, 3), rng.uniform(0, 3))
        steps = list(range(0, int((delay + life) * 30) + 2, 2))
        for s in [-1] + steps:
            fr = f_hit + s
            if fr < lo or fr > hi:
                continue
            tt = s / 30.0 - delay
            if tt < 0:
                ob.location = p0; ob.scale = (0, 0, 0)
            else:
                ob.location = p0 + v * tt + Vector((0, 0, -0.5 * g * tt * tt))
                grow = min(1.0, tt / 0.18)
                fade = 1.0 - _smooth((tt - life * 0.6) / (life * 0.4))
                k = r * grow * fade * (1.0 + 0.4 * min(1.0, tt))
                ob.scale = squash * k
            ob.keyframe_insert('location', frame=fr)
            ob.keyframe_insert('scale', frame=fr)


def build(ctx, at=(0, 60), heading=180, width=400, height=22, keys=None, curl_at=None, seed=7, oil_zone=None,
          taper=None, id='wave', **_ignored):
    H = float(height)
    wid = str(id or 'wave')
    pre = '' if wid == 'wave' else wid + '_'
    root = bpy.data.objects.new(pre + 'wave_root', None)
    ctx.scene.collection.objects.link(root)
    root.location = (at[0], at[1], 0.0)
    root.rotation_euler = (0, 0, -math.radians(heading))

    me, st, np_, nx = _build_mesh(float(width), H, seed, taper)
    ob = bpy.data.objects.new(pre + 'giant_wave', me)
    ctx.scene.collection.objects.link(ob)
    ob.parent = root
    me.materials.append(_wave_mat(oil_zone))

    ob.shape_key_add(name='Basis', from_mix=False)
    kr = ob.shape_key_add(name='Rise', from_mix=False)
    kc = ob.shape_key_add(name='Curl', from_mix=False)
    kc.relative_key = kr
    kr.data.foreach_set('co', [c for v in st['rise'] for c in v])
    kc.data.foreach_set('co', [c for v in st['curl'] for c in v])
    key = me.shape_keys

    # keyframes: travel (linear) + rise / curl (eased)
    ks = _keys(ctx, keys)
    for t, k in ks:
        f = ctx.F(t)
        ob.location = (0, k['y'], 0)
        ob.keyframe_insert('location', frame=f)
        kr.value = k['rise']; kr.keyframe_insert('value', frame=f)
        kc.value = k['curl']; kc.keyframe_insert('value', frame=f)
    if ob.animation_data and ob.animation_data.action:
        for fc in _fcurves(ob.animation_data.action):
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'
            fc.extrapolation = 'CONSTANT'

    # anchors (centre column), driven by shape-key values so they follow rise/curl exactly
    c0 = (nx // 2) * np_
    def prof_index(u):
        return int(round(u * SUB))
    def at_u(state, u_list):
        vs = [st[state][c0 + prof_index(u)] for u in u_list]
        return sum(vs, Vector()) / len(vs)
    for name, ul, size in (('crest', [3], H), ('face', [6, 7], H * 0.6), ('base', [8], H)):
        b, r, c = at_u('basis', ul), at_u('rise', ul), at_u('curl', ul)
        a = ctx.anchor(f'{wid}.{name}', tuple(b), size, parent=ob)
        for i in range(3):
            _driver(a, i, key, b[i], r[i] - b[i], c[i] - r[i])

    # splash burst at curl == 1
    if curl_at:
        hit = next(((t, k) for t, k in ks if k['curl'] >= 0.999), None)
        if hit is not None:
            t_hit, k = hit
            if curl_at is True:
                ctx.scene.frame_set(ctx.F(t_hit))
                tip = ob.matrix_world @ at_u('curl', [4])
                origin = (tip.x, tip.y, 1.0)
            else:
                origin = (curl_at[0], curl_at[1], curl_at[2] if len(curl_at) > 2 else 1.5)
            _splash(ctx, origin, t_hit, H, zones=_zones(oil_zone))

    # register for ships that ride waves (sets/ship.py `ride`), then (re)solve any ride already waiting
    import numpy as np
    shp = (nx + 1, np_, 3)
    ctx.giant_waves = getattr(ctx, 'giant_waves', {})
    ctx.giant_waves[wid] = dict(
        id=wid, ob=ob, root=root, key=key, width=float(width), nx=nx, np=np_, H=H,
        B=np.array([tuple(v) for v in st['basis']], dtype=np.float64).reshape(shp),
        R=np.array([tuple(v) for v in st['rise']], dtype=np.float64).reshape(shp),
        C=np.array([tuple(v) for v in st['curl']], dtype=np.float64).reshape(shp))
    from sets import ship as _ship
    _ship.ride_update(ctx)
    return ob


# ------------------------------------------------------------------ surface sampling (for ships that ride)
def _fc_value(id_data, path, index, frame, default):
    from sets.sea import fcurves_of
    for fc in fcurves_of(id_data):
        if fc.data_path == path and fc.array_index == index:
            return fc.evaluate(frame)
    return default


def wave_state(info, frame):
    """(travel y, rise, curl) of a registered wave at an absolute frame, from its fcurves (no frame_set)."""
    ob, key = info['ob'], info['key']
    y = _fc_value(ob, 'location', 1, frame, ob.location[1])
    r = _fc_value(key, 'key_blocks["Rise"].value', 0, frame, key.key_blocks['Rise'].value)
    c = _fc_value(key, 'key_blocks["Curl"].value', 0, frame, key.key_blocks['Curl'].value)
    return y, r, c


def _column_top(P, ly):
    """Highest z where the profile polyline P (np, 3) crosses forward coordinate ly; -inf if it doesn't."""
    import numpy as np
    ya, yb = P[:-1, 1], P[1:, 1]
    za, zb = P[:-1, 2], P[1:, 2]
    hit = (ya - ly) * (yb - ly) <= 0.0
    if not hit.any():
        return -np.inf
    dy = yb - ya
    u = np.where(np.abs(dy) > 1e-9, (ly - ya) / np.where(np.abs(dy) > 1e-9, dy, 1.0), 0.5)
    z = za + (zb - za) * np.clip(u, 0.0, 1.0)
    return float(z[hit].max())


def surface_z(info, frame, pts):
    """Top surface height (world z) of a registered giant wave at world points pts [(x, y), ...] for an absolute
    frame. Uses the exact vertex states the shape keys blend (Basis + rise*(Rise-Basis) + curl*(Curl-Rise)) and the
    travel / shape-key fcurves, so it matches the rendered mesh without a frame_set or a ray cast. Where several
    surface layers overlap (an overhanging lip) the highest one counts. -inf where the wave is not under the point."""
    import numpy as np
    ty, r, c = wave_state(info, frame)
    V = info['B'] + r * (info['R'] - info['B']) + c * (info['C'] - info['R'])
    inv = info['root'].matrix_basis.inverted()          # root is unparented + static: basis == world, always current
    nx, W = info['nx'], info['width']
    out = []
    for p in pts:
        lp = inv @ Vector((p[0], p[1], 0.0))
        lx, ly = lp.x, lp.y - ty
        fx = lx / W + 0.5
        if fx < 0.0 or fx > 1.0:
            out.append(-np.inf)
            continue
        fi = fx * nx
        i0 = min(nx - 1, int(math.floor(fi)))
        t = fi - i0
        za, zb = _column_top(V[i0], ly), _column_top(V[i0 + 1], ly)
        if za == -np.inf or zb == -np.inf:
            out.append(max(za, zb))
        else:
            out.append(za + (zb - za) * t)
    return np.array(out)


def _fcurves(action):
    """Blender 5 layered actions: fcurves live in layers/strips/channelbags."""
    out = []
    try:
        for layer in action.layers:
            for strip in layer.strips:
                for cb in strip.channelbags:
                    out.extend(cb.fcurves)
    except AttributeError:
        out = list(action.fcurves)
    return out
