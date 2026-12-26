# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Opt-in lit character cards: plan "char_light": "lit" (or {"mode": "lit", ...}). Default "flat" = today's unlit cards.

Each flat-colour part of a card (skin, hair, clothes, hats) gets a lit material that shades it as if it were rounded:
the normal comes from the blurred silhouette of its group (head, body, hat), the same trick as shade() in the
face drawing, baked once into a small normal-map image per group. Lighting is real EEVEE light (Diffuse ->
Shader to RGB), so the card takes the scene's key colour, its fill/sky on the shadow side, and receives cast shadows.
Then:
    light  = EEVEE light at the card * gain                     (gain: a surface facing the key + sky reads ~1)
    shade  = light lifted to at least `floor` brightness, keeping its hue (coloured shadow side, readable faces)
    colour = base * shade * boost, scaled down so no channel passes `cap` (no blow-outs)
    colour = mix(colour, rim, bounce)                           warm bounce on the edge opposite the key
Ink (outlines, limbs, features) and painted shine strokes stay unlit, as in the 2D prototype.

Options (dict form): floor 0.72, boost 1.0, cap 1.0 (skin/body); hat_floor 0.6, hat_boost 1.35, hat_cap 1.45 (face2d
draws lit hats lighter than flat ones); gain (auto: 1 / (0.368 * strongest sun energy + sky ambient)); rim '#ffbe80',
rim_amt 1.0; res 128; shade_sat 1.0 (lit, non-sun: < 1 pulls the shade's hue toward grey, e.g. 0.3 keeps faces
clean under a cobalt night fill).

Self-shadowing: a card is one flat object in the refs, but our parts are stacked a few mm apart, so a hat or an arm
would throw a large shadow onto the face/body behind it. In lit mode every part stops casting, and a camera-invisible
copy of it, pushed just behind the card, casts instead: ground and other characters still get the card's shadow, the
card still receives everyone else's, and never its own.
"""
import math

import bpy
import numpy as np
from mathutils import Vector

from look import hexrgb

DEF = dict(floor=0.72, boost=1.0, cap=1.0, hat_floor=0.6, hat_boost=1.35, hat_cap=1.45, gain=None, rim='#ffbe80', rim_amt=1.0, res=128,
           key='auto', sun_min=1.5, key_col=None, key_warm=0.5, sun_boost=1.08, shadow=None, shadow_lum=0.88, cast=0.83, bias=0.58, hat_lo=0.35, hat_hi=1.05,
           shade_sat=1.0)


# ---------------------------------------------------------------- normal maps from silhouettes

def _raster(poly, x0, y0, sx, sy, res):
    xs = x0 + (np.arange(res) + 0.5) * sx
    ys = y0 + (np.arange(res) + 0.5) * sy
    X, Y = np.meshgrid(xs, ys)          # row 0 = bottom (Blender image rows go up)
    inside = np.zeros_like(X, dtype=bool)
    P = np.asarray(poly, dtype=np.float64)
    xa, ya = P[:, 0], P[:, 1]
    xb, yb = np.roll(xa, -1), np.roll(ya, -1)
    for i in range(len(P)):
        c = ((ya[i] > Y) != (yb[i] > Y))
        xi = (xb[i] - xa[i]) * (Y - ya[i]) / ((yb[i] - ya[i]) or 1e-12) + xa[i]
        inside ^= c & (X < xi)
    return inside.astype(np.float32)


def _blur(a, sigma):
    r = max(1, int(sigma * 3))
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    p = np.pad(a, r, mode='constant')
    p = np.apply_along_axis(lambda m: np.convolve(m, k, mode='valid'), 1, p)
    p = np.apply_along_axis(lambda m: np.convolve(m, k, mode='valid'), 0, p)
    return p


_img_cache = {}


def normal_image(key, polys, res):
    """Puffy normal map for a group: blurred silhouette as height, normals from its slope (face2d shade())."""
    if key in _img_cache:
        return _img_cache[key]
    pts = [p for poly in polys for p in poly]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    m = 0.18 * max(w, h)
    x0, y0, size = min(xs) - m, min(ys) - m, max(w, h) + 2 * m
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    x0, y0 = cx - size / 2, cy - size / 2
    s = size / res
    mask = np.zeros((res, res), np.float32)
    for poly in polys:
        mask = np.maximum(mask, _raster(poly, x0, y0, s, s, res))
    Rpx = 0.5 * min(w, h) / s                   # group "radius" in pixels (the head's R for heads)
    hgt = _blur(mask, Rpx * 0.28)
    gy, gx = np.gradient(hgt)                   # rows go up: +gy = height rises upward
    k = Rpx * 1.1
    nx, ny, nz = -gx * k, -gy * k, np.ones_like(hgt)
    n = np.sqrt(nx * nx + ny * ny + nz * nz)
    rgba = np.stack([nx / n * 0.5 + 0.5, ny / n * 0.5 + 0.5, nz / n * 0.5 + 0.5, np.ones_like(n)], -1)
    img = bpy.data.images.new(f'cl_n_{key}', res, res, alpha=True, float_buffer=False)
    img.colorspace_settings.name = 'Non-Color'
    img.pixels.foreach_set(rgba.astype(np.float32).ravel())
    img.pack()
    _img_cache[key] = (img, (x0, y0, size))
    return _img_cache[key]


# ---------------------------------------------------------------- the shading group

def _group():
    g = bpy.data.node_groups.get('CharLit')
    if g:
        return g
    g = bpy.data.node_groups.new('CharLit', 'ShaderNodeTree')
    I = g.interface
    for nm, t in (('Color', 'NodeSocketColor'), ('Nimg', 'NodeSocketColor'), ('Floor', 'NodeSocketFloat'), ('Boost', 'NodeSocketFloat'), ('Cap', 'NodeSocketFloat'),
                  ('Gain', 'NodeSocketFloat'), ('Rim', 'NodeSocketColor'), ('RimDir', 'NodeSocketVector'), ('RimAmt', 'NodeSocketFloat'),
                  ('Sat', 'NodeSocketFloat')):
        sk = I.new_socket(nm, in_out='INPUT', socket_type=t)
        if nm == 'Sat':
            sk.default_value = 1.0
    I.new_socket('Color', in_out='OUTPUT', socket_type='NodeSocketColor')
    N, L = g.nodes.new, g.links.new
    gi, go = N('NodeGroupInput'), N('NodeGroupOutput')

    def vm(op, a, b=None, c=None, out=0):
        n = N('ShaderNodeVectorMath')
        n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None:
                continue
            if isinstance(v, (int, float, tuple)):
                n.inputs[i].default_value = v if isinstance(v, tuple) else (v, v, v)
            else:
                L(v, n.inputs[i])
        return n.outputs[out]

    def m(op, a, b=None):
        n = N('ShaderNodeMath')
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L(v, n.inputs[i])
        return n.outputs[0]

    n_obj = vm('MULTIPLY_ADD', gi.outputs['Nimg'], (2.0, 2.0, 2.0), (-1.0, -1.0, -1.0))
    vt = N('ShaderNodeVectorTransform')
    vt.vector_type = 'NORMAL'
    vt.convert_from, vt.convert_to = 'OBJECT', 'WORLD'
    L(n_obj, vt.inputs[0])
    n_w = vm('NORMALIZE', vt.outputs[0])
    df = N('ShaderNodeBsdfDiffuse')
    df.inputs['Color'].default_value = (1, 1, 1, 1)
    L(n_w, df.inputs['Normal'])
    s2r = N('ShaderNodeShaderToRGB')
    L(df.outputs[0], s2r.inputs[0])
    def scale(v, by):
        n = N('ShaderNodeVectorMath')
        n.operation = 'SCALE'
        L(v, n.inputs[0])
        L(by, n.inputs['Scale'])
        return n.outputs[0]

    # light at the card, normalised so a surface facing the key (plus sky) is ~1
    lg = scale(s2r.outputs['Color'], gi.outputs['Gain'])
    lum = vm('DOT_PRODUCT', lg, (0.2126, 0.7152, 0.0722), out=1)
    lift = m('MAXIMUM', m('DIVIDE', gi.outputs['Floor'], m('MAXIMUM', lum, 0.001)), 1.0)      # floor keeps the hue
    sh = scale(scale(lg, lift), gi.outputs['Boost'])
    # shade_sat: pull the shade's hue toward neutral (1 = the light's full colour, 0 = grey). Night rooms: the cobalt
    # fill on the shadow side would otherwise turn the lower half of a face blue.
    shl = vm('DOT_PRODUCT', sh, (0.2126, 0.7152, 0.0722), out=1)
    cx = N('ShaderNodeCombineXYZ')
    for i in range(3):
        L(shl, cx.inputs[i])
    sh = vm('ADD', scale(vm('SUBTRACT', sh, cx.outputs[0]), gi.outputs['Sat']), cx.outputs[0])
    sp = N('ShaderNodeSeparateXYZ')
    L(sh, sp.inputs[0])
    mx = m('MAXIMUM', m('MAXIMUM', sp.outputs[0], sp.outputs[1]), sp.outputs[2])
    shade = scale(sh, m('DIVIDE', 1.0, m('MAXIMUM', m('DIVIDE', mx, gi.outputs['Cap']), 1.0)))   # never blows out
    col = vm('MULTIPLY', gi.outputs['Color'], shade)
    # bounce rim (face2d: clip(n.rdir,0,1)^2 * (1 - nz), at most 0.25)
    sep = N('ShaderNodeSeparateXYZ')
    L(n_obj, sep.inputs[0])
    e = m('MULTIPLY', m('POWER', m('MAXIMUM', vm('DOT_PRODUCT', n_w, gi.outputs['RimDir'], out=1), 0.0), 2.0), m('SUBTRACT', 1.0, sep.outputs[2]))
    fac = m('MULTIPLY', m('MINIMUM', m('MULTIPLY', e, 1.2), 0.25), gi.outputs['RimAmt'])
    mix = N('ShaderNodeMix')
    mix.data_type = 'RGBA'
    L(fac, mix.inputs[0])
    L(col, mix.inputs[6])
    L(gi.outputs['Rim'], mix.inputs[7])
    L(mix.outputs[2], go.inputs['Color'])
    return g


def _sun_group():
    """Sunny exteriors: face2d shade() itself, keyed by the sun but aimed toward the camera, with real cast shadows.

    Works in face2d's sRGB terms (key/shadow/cast as sRGB multipliers), then converts the multiplier to linear (^2.2),
    which equals face2d's maths on the sRGB colour. The scene's sky never tints the lit side: it only sets the shadow
    colour, which shows on the narrow far edge. EEVEE supplies the shadow term only.
    """
    g = bpy.data.node_groups.get('CharLitSun')
    if g:
        return g
    g = bpy.data.node_groups.new('CharLitSun', 'ShaderNodeTree')
    I = g.interface
    for nm, t in (('Color', 'NodeSocketColor'), ('Nimg', 'NodeSocketColor'), ('Key', 'NodeSocketVector'), ('Shadow', 'NodeSocketVector'),
                  ('Cast', 'NodeSocketVector'), ('Lw', 'NodeSocketVector'), ('S', 'NodeSocketFloat'), ('A', 'NodeSocketFloat'),
                  ('Bxy', 'NodeSocketFloat'), ('Bz', 'NodeSocketFloat'), ('Lo', 'NodeSocketFloat'), ('Hi', 'NodeSocketFloat'),
                  ('Boost', 'NodeSocketFloat'), ('Rim', 'NodeSocketColor'), ('RimAmt', 'NodeSocketFloat')):
        I.new_socket(nm, in_out='INPUT', socket_type=t)
    I.new_socket('Color', in_out='OUTPUT', socket_type='NodeSocketColor')
    N, L = g.nodes.new, g.links.new
    gi, go = N('NodeGroupInput'), N('NodeGroupOutput')

    def put(n, i, v):
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v if n.inputs[i].type == 'VALUE' else (v, v, v)
        elif isinstance(v, tuple):
            n.inputs[i].default_value = v
        else:
            L(v, n.inputs[i])

    def vm(op, a, b=None, c=None, out=0):
        n = N('ShaderNodeVectorMath')
        n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is not None:
                put(n, i, v)
        return n.outputs[out]

    def scale(v, by):
        n = N('ShaderNodeVectorMath')
        n.operation = 'SCALE'
        put(n, 0, v)
        put(n, 3, by)
        return n.outputs[0]

    def m(op, a, b=None):
        n = N('ShaderNodeMath')
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is not None:
                put(n, i, v)
        return n.outputs[0]

    def smooth(x, e0, e1):
        n = N('ShaderNodeMapRange')
        n.interpolation_type = 'SMOOTHSTEP'
        L(x, n.inputs['Value'])
        n.inputs['From Min'].default_value, n.inputs['From Max'].default_value = e0, e1
        return n.outputs['Result']

    def xyz(v):
        n = N('ShaderNodeSeparateXYZ')
        L(v, n.inputs[0])
        return n.outputs

    def vt(v, kind, a, b):
        n = N('ShaderNodeVectorTransform')
        n.vector_type, n.convert_from, n.convert_to = kind, a, b
        L(v, n.inputs[0])
        return n.outputs[0]

    n_obj = vm('MULTIPLY_ADD', gi.outputs['Nimg'], (2.0, 2.0, 2.0), (-1.0, -1.0, -1.0))
    # world space throughout; V = toward the camera, so the sun's on-screen side survives and its depth is replaced
    n_cam = vm('NORMALIZE', vt(n_obj, 'NORMAL', 'OBJECT', 'WORLD'))
    V = N('ShaderNodeNewGeometry').outputs['Incoming']
    Lw = gi.outputs['Lw']
    xyn = vm('NORMALIZE', vm('SUBTRACT', Lw, scale(V, vm('DOT_PRODUCT', Lw, V, out=1))))
    lb = vm('ADD', scale(xyn, gi.outputs['Bxy']), scale(V, gi.outputs['Bz']))      # key biased to camera
    d = vm('DOT_PRODUCT', n_cam, lb, out=1)
    s = smooth(d, 0.0, 0.62)
    shade = vm('MULTIPLY_ADD', vm('SUBTRACT', gi.outputs['Key'], gi.outputs['Shadow']), scale((1.0, 1.0, 1.0), s), gi.outputs['Shadow'])
    # cast shadows: the sun's share of EEVEE light on a surface facing the sun
    df = N('ShaderNodeBsdfDiffuse')
    df.inputs['Color'].default_value = (1, 1, 1, 1)
    L(gi.outputs['Lw'], df.inputs['Normal'])
    s2r = N('ShaderNodeShaderToRGB')
    L(df.outputs[0], s2r.inputs[0])
    lum = vm('DOT_PRODUCT', s2r.outputs['Color'], (0.2126, 0.7152, 0.0722), out=1)
    vis = smooth(m('DIVIDE', m('SUBTRACT', lum, gi.outputs['A']), m('MAXIMUM', gi.outputs['S'], 1e-4)), 0.05, 0.95)
    castm = vm('MULTIPLY_ADD', vm('SUBTRACT', (1.0, 1.0, 1.0), gi.outputs['Cast']), scale((1.0, 1.0, 1.0), vis), gi.outputs['Cast'])
    mul = vm('MULTIPLY', shade, castm)
    mul = scale(vm('ADD', scale(mul, gi.outputs['Hi']), scale((1.0, 1.0, 1.0), gi.outputs['Lo'])), gi.outputs['Boost'])
    c = xyz(mul)
    cmb = N('ShaderNodeCombineXYZ')
    for i in range(3):
        L(m('POWER', m('MAXIMUM', c[i], 0.0), 2.2), cmb.inputs[i])
    col = vm('MULTIPLY', gi.outputs['Color'], cmb.outputs[0])
    cc = xyz(col)
    mx = m('MAXIMUM', m('MAXIMUM', cc[0], cc[1]), cc[2])
    col = scale(col, m('DIVIDE', 1.0, m('MAXIMUM', mx, 1.0)))                                       # never blows out
    # warm bounce: face2d rdir = (-l.x, -l.y*0.9, 0.15); clip(n.rdir,0,1)^2 * (1 - nz), at most 0.25
    rd = vm('NORMALIZE', vm('ADD', scale(xyn, -1.0), scale(V, 0.15)))
    nz = xyz(n_obj)[2]
    e = m('MULTIPLY', m('POWER', m('MAXIMUM', vm('DOT_PRODUCT', n_cam, rd, out=1), 0.0), 2.0), m('SUBTRACT', 1.0, nz))
    fac = m('MULTIPLY', m('MINIMUM', m('MULTIPLY', e, 1.2), 0.25), gi.outputs['RimAmt'])
    mix = N('ShaderNodeMix')
    mix.data_type = 'RGBA'
    L(fac, mix.inputs[0])
    L(col, mix.inputs[6])
    L(gi.outputs['Rim'], mix.inputs[7])
    L(mix.outputs[2], go.inputs['Color'])
    import os
    dbg = os.environ.get('CHARLIT_DEBUG')
    if dbg:     # 'lum': raw sun-facing light / (A + S); 'vis': the shadow term
        v = m('DIVIDE', lum, m('ADD', gi.outputs['A'], gi.outputs['S'])) if dbg == 'lum' else vis
        L(scale((1.0, 1.0, 1.0), v), go.inputs['Color'])
    return g


# ---------------------------------------------------------------- per material

def _emission(m):
    if not m or not m.use_nodes:
        return None
    nt = m.node_tree
    if any(n.type == 'TEX_IMAGE' for n in nt.nodes):
        return None                                          # image parts (seeded heads) stay as drawn
    outs = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL']
    if not outs or not outs[0].inputs['Surface'].links:
        return None
    em = outs[0].inputs['Surface'].links[0].from_node
    if em.type != 'EMISSION':
        return None
    sock = em.inputs['Color']
    if not sock.links and max(sock.default_value[:3]) < 0.015:
        return None                                          # ink stays ink
    return em


_mat_cache = {}


def lit_material(m, gkey, ref, img, box, P, floor):
    key = (m.name, gkey)
    if key in _mat_cache:
        return _mat_cache[key]
    lm = m.copy()
    lm.name = f'{m.name}_lit_{gkey}'
    lm['char_lit'] = 1
    nt = lm.node_tree
    em = _emission(lm)
    N, L = nt.nodes.new, nt.links.new
    sock = em.inputs['Color']
    ramp = sock.links[0].from_node if sock.links else None
    if ramp is not None and ramp.type == 'VALTORGB' and m.name.endswith('_skin'):
        base = None                                          # round head's painted gradient -> its plain skin colour
        col = tuple(ramp.color_ramp.elements[-1].color)
    else:
        base = sock.links[0].from_socket if sock.links else None
        col = tuple(sock.default_value)
    grp = N('ShaderNodeGroup')
    grp.node_tree = _sun_group() if P.get('sun') else _group()
    if base is not None:
        L(base, grp.inputs['Color'])
    else:
        grp.inputs['Color'].default_value = col
    tc = N('ShaderNodeTexCoord')
    tc.object = ref
    mp = N('ShaderNodeMapping')
    x0, y0, size = box
    mp.inputs['Location'].default_value = (-x0 / size, -y0 / size, 0)
    mp.inputs['Scale'].default_value = (1 / size, 1 / size, 1)
    tx = N('ShaderNodeTexImage')
    tx.image = img
    tx.extension = 'EXTEND'
    L(tc.outputs['Object'], mp.inputs['Vector'])
    L(mp.outputs[0], tx.inputs['Vector'])
    L(tx.outputs['Color'], grp.inputs['Nimg'])
    if P.get('sun'):
        Q = P['sun']
        for k in ('Key', 'Shadow', 'Cast', 'Lw', 'S', 'A', 'Bxy', 'Bz'):
            grp.inputs[k].default_value = Q[k]
        grp.inputs['Lo'].default_value, grp.inputs['Hi'].default_value, grp.inputs['Boost'].default_value = floor
    else:
        grp.inputs['Floor'].default_value, grp.inputs['Boost'].default_value, grp.inputs['Cap'].default_value = floor
        grp.inputs['Gain'].default_value = P['gain']
        grp.inputs['RimDir'].default_value = P['rim_dir']
        grp.inputs['Sat'].default_value = P['shade_sat']
    grp.inputs['Rim'].default_value = hexrgb(P['rim'])
    grp.inputs['RimAmt'].default_value = P['rim_amt']
    L(grp.outputs['Color'], sock)
    _mat_cache[key] = lm
    return lm


def _key_sun(ctx):
    sc = bpy.context.scene
    f0 = sc.frame_current
    sc.frame_set(int((ctx.fr0 + ctx.fr1) / 2))
    suns = [o for o in sc.objects if o.type == 'LIGHT' and o.data.type == 'SUN' and not o.hide_render]
    best = max(suns, key=lambda o: o.data.energy, default=None)
    E = best.data.energy if best else None
    d = (best.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized() if best else Vector((-0.4, -0.5, 0.75)).normalized()
    sc.frame_set(f0)
    return best, E, d


def _ambient():
    """Rough diffuse light from the world: a plain Background colour * strength, else (sky gradients) 0.25."""
    w = bpy.context.scene.world
    bg = next((n for n in w.node_tree.nodes if n.type == 'BACKGROUND'), None) if w and w.use_nodes else None
    if bg is None or bg.inputs['Color'].links or bg.inputs['Strength'].links:
        return 0.25
    c = bg.inputs['Color'].default_value
    return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) * bg.inputs['Strength'].default_value


def _srgb(c):
    return tuple(12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055 for x in c[:3])


def _hex_srgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def _lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def _sun_params(sun, E, ldir, P):
    """Sun-key inputs (sRGB multipliers): key = the sun's colour (brightest channel 1), shadow = the sky's hue at
    shadow_lum of the key's brightness, cast = (shadow / key) * cast (face2d's bars: (0.70, 0.72, 0.88) by day)."""
    if P.get('key_col'):
        key = _hex_srgb(P['key_col'])
    else:
        key = _srgb(sun.data.color)
        key = tuple(1 - (1 - x / max(key)) * P['key_warm'] for x in key)     # the sun's tint, eased toward cream
    if P.get('shadow'):
        sh = _hex_srgb(P['shadow'])
    else:
        w = bpy.context.scene.world
        bg = next((n for n in w.node_tree.nodes if n.type == 'BACKGROUND'), None) if w and w.use_nodes else None
        if bg is not None and not bg.inputs['Color'].links and max(bg.inputs['Color'].default_value[:3]) > 0.002:
            hue = _srgb(bg.inputs['Color'].default_value)
        else:
            hue = _hex_srgb('#d6dcf0')                     # face2d day shadow: soft lavender
        sh = tuple(x * P['shadow_lum'] * _lum(key) / max(_lum(hue), 1e-4) for x in hue)
        sh = tuple(min(x, 1.0) for x in sh)
    cast = tuple(min(1.0, a / max(b, 1e-3) * P['cast']) for a, b in zip(sh, key))
    # EEVEE: a white diffuse surface facing a sun of strength E returns 0.2546 * E * colour (measured, Blender 5.2)
    S = 0.2546 * E * _lum(sun.data.color)
    A = _ambient()
    for o in bpy.context.scene.objects:
        if o is not sun and o.type == 'LIGHT' and o.data.type == 'SUN' and not o.hide_render:
            dd = (o.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized()
            A += 0.2546 * o.data.energy * _lum(o.data.color) * max(0.0, dd.dot(ldir))
    bz = P['bias']
    return dict(Key=key, Shadow=sh, Cast=cast, Lw=tuple(ldir), S=S, A=A, Bxy=math.sqrt(1 - bz * bz), Bz=bz)


def apply(ctx, opt):
    P = dict(DEF)
    if isinstance(opt, dict):
        if opt.get('mode', 'lit') == 'flat':
            return
        P.update({k: v for k, v in opt.items() if k != 'mode'})
    elif opt != 'lit':
        raise SystemExit(f'[charlight] unknown char_light {opt!r} (use "flat", "lit" or a dict)')
    sun, E, ldir = _key_sun(ctx)
    if sun is not None and P['key'] != 'scene' and (P['key'] == 'sun' or E >= P['sun_min']):
        P['sun'] = _sun_params(sun, E, ldir, P)
        print(f"[charlight] sun key {sun.name} energy {E}: key {P['sun']['Key']} shadow {P['sun']['Shadow']} S {P['sun']['S']:.3f} A {P['sun']['A']:.3f}")
    if P['gain'] is None:
        P['gain'] = 1.0 / (0.368 * E * 0.62 + _ambient()) if E else 1.0      # full key from n.l 0.62 up (face2d's ramp)
        if not E:
            print('[charlight] no sun in this set: gain 1.0 (set char_light.gain for interiors)')
    P['rim_dir'] = tuple(-ldir)
    print(f"[charlight] key {sun.name if sun else None} energy {E} gain {P['gain']:.3f}")
    from cutout import wobble_circle
    n = 0
    for aid, ch in ctx.actors.items():
        rig = getattr(ch, 'head_rig', None)
        names = set(getattr(ctx, '_char_parts', {}).get(aid, set()))
        if rig is not None and hasattr(rig, 'parts'):
            names |= {o.name for o in rig.parts}
        groups = {'body': (ch.body, [ch.torso_pts])}
        if rig is not None and hasattr(rig, 'out_pts'):
            groups['head'] = (rig.pv, [rig.out_pts])
            if getattr(rig, 'hat_pts', None):
                groups['hat'] = (rig.hat_e, getattr(rig, 'hat_polys', None) or [rig.hat_pts])
        elif rig is None:
            groups['head'] = (ch.head_obj, [wobble_circle(0, 0, ch.R, seed=ch.spec.get('seed', 0.7))])
        head_set = set(ch.head_obj.children_recursive)
        for ob in list(ch.root.children_recursive):
            if ob.type != 'MESH' or ob.name not in names or ob.get('cp_feature'):
                continue
            g = 'hat' if ob.get('cp_hat') else ('head' if ob in head_set else 'body')
            if g not in groups:
                continue
            ref, polys = groups[g]
            img, box = normal_image(f'{aid}_{g}', polys, P['res'])
            if P.get('sun'):      # face2d: body/skin colour * shade; hats * (0.35 + 1.05 * shade)
                fl = (P['hat_lo'], P['hat_hi'], P['sun_boost']) if g == 'hat' else (0.0, 1.0, P['sun_boost'])
            else:
                fl = (P['hat_floor'], P['hat_boost'], P['hat_cap']) if g == 'hat' else (P['floor'], P['boost'], P['cap'])
            for i, slot in enumerate(ob.material_slots):
                if _emission(slot.material) is None:
                    continue
                ob.material_slots[i].material = lit_material(slot.material, f'{aid}_{g}', ref, img, box, P, fl)
                n += 1
        _shadow_proxies(ch, names)
    print(f'[charlight] {n} card parts lit')


def _shadow_proxies(ch, names):
    from cutout import LAYER
    inv = ch.root.matrix_world.inverted()
    for ob in list(ch.root.children_recursive):
        if ob.name not in names or ob.type not in ('MESH', 'CURVE') or not ob.visible_shadow:
            continue
        if ob.type == 'MESH':
            if not ob.data.vertices:
                continue
            v0 = ob.data.vertices[0].co
        else:
            sp = ob.data.splines[0] if ob.data.splines else None
            if sp is None:
                continue
            v0 = (sp.points[0].co if sp.type == 'NURBS' else sp.bezier_points[0].co).to_3d()
        zc = (inv @ ob.matrix_world @ Vector(v0)).z
        px = ob.copy()
        px.name = ob.name + '_shd'
        bpy.context.scene.collection.objects.link(px)
        px.parent = ob.parent
        px.matrix_parent_inverse = ob.matrix_parent_inverse.copy()
        px.location.z = ob.location.z - zc - LAYER * 1.5
        px.visible_camera = px.visible_diffuse = px.visible_glossy = px.visible_transmission = px.visible_volume_scatter = False
        px.visible_shadow = True
        ob.visible_shadow = False
