# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Render settings + material helpers for the kit-style look (Blender 5.2, EEVEE)."""
import os

import bpy

TEX_DIR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'textures'))


def hexrgb(h, a=1.0):
    h = h.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    # sRGB -> linear
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b), a)


_cache = {}


def flat(hexcol, name=None, strength=1.0):
    """Unlit flat colour (character ink / paint). Casts shadows, ignores lights."""
    key = ('flat', hexcol, strength)
    if key in _cache:
        return _cache[key]
    m = bpy.data.materials.new(name or f"flat_{hexcol}")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = hexrgb(hexcol)
    em.inputs['Strength'].default_value = strength
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    _cache[key] = m
    return m


def shaded_head(base='#f7f7f5', shade='#cfd3da', name='head_mat'):
    """White head with a soft grey falloff toward the lower-left edge (as in the refs)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Location'].default_value = (-0.10, -0.06, 0)  # light centre right of middle
    grad = nt.nodes.new('ShaderNodeTexGradient')
    grad.gradient_type = 'SPHERICAL'
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    # spherical gradient = 1 at centre, 0 at radius 1 (object units; head radius ~0.21 m)
    mp.inputs['Scale'].default_value = (4.2, 4.2, 1)
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = hexrgb(shade)
    ramp.color_ramp.elements[1].position = 0.42
    ramp.color_ramp.elements[1].color = hexrgb(base)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs[0], grad.inputs['Vector'])
    nt.links.new(grad.outputs['Color'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m


def striped(base, stripe, scale=14.0, angle=0.6, width=0.35, name='stripes'):
    """Flat diagonal stripes in object space (ties, caps, jumpsuits)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0, 0, angle)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    math1 = nt.nodes.new('ShaderNodeMath'); math1.operation = 'MULTIPLY'; math1.inputs[1].default_value = scale
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'
    st = nt.nodes.new('ShaderNodeMath'); st.operation = 'LESS_THAN'; st.inputs[1].default_value = width
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs[6].default_value = hexrgb(base)
    mix.inputs[7].default_value = hexrgb(stripe)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs[0], sep.inputs[0])
    nt.links.new(sep.outputs[1], math1.inputs[0])
    nt.links.new(math1.outputs[0], fr.inputs[0])
    nt.links.new(fr.outputs[0], st.inputs[0])
    nt.links.new(st.outputs[0], mix.inputs[0])
    nt.links.new(mix.outputs[2], em.inputs['Color'])
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m


def paint(hexcol, rough=0.75, name=None, noise=0.0, noise_scale=6.0, emit=0.0, emit_col=None):
    """Lit stylised set paint (Principled), optional subtle noise variation."""
    m = bpy.data.materials.new(name or f"paint_{hexcol}")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Specular IOR Level'].default_value = 0.3
    if noise > 0:
        nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = noise_scale
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        c = hexrgb(hexcol)
        mix.inputs[6].default_value = tuple(x * (1 - noise) for x in c[:3]) + (1,)
        mix.inputs[7].default_value = tuple(min(1, x * (1 + noise)) for x in c[:3]) + (1,)
        nt.links.new(nz.outputs['Factor'], mix.inputs[0])
        nt.links.new(mix.outputs[2], bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = hexrgb(hexcol)
    if emit > 0:
        bsdf.inputs['Emission Color'].default_value = hexrgb(emit_col or hexcol)
        bsdf.inputs['Emission Strength'].default_value = emit
    return m


def blocks(mortar, brick_a, brick_b, w=0.40, h=0.20, rough=0.8, bump=0.25, name='blocks', offset=0.5, mortar_size=0.012):
    """Cinder-block / glazed-tile wall via Brick Texture in object space (face must be in XZ plane)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    # wall face lies in world XZ: map (x,z) -> brick (u,v)
    mp.inputs['Rotation'].default_value = (1.5708, 0, 0)
    br = nt.nodes.new('ShaderNodeTexBrick')
    br.offset = offset
    br.inputs['Scale'].default_value = 1.0
    br.inputs['Brick Width'].default_value = w
    br.inputs['Row Height'].default_value = h
    br.inputs['Mortar Size'].default_value = mortar_size
    br.inputs['Mortar Smooth'].default_value = 0.2
    br.inputs['Color1'].default_value = hexrgb(brick_a)
    br.inputs['Color2'].default_value = hexrgb(brick_b)
    br.inputs['Mortar'].default_value = hexrgb(mortar)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs[0], br.inputs['Vector'])
    nt.links.new(br.outputs['Color'], bsdf.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = bump
    bp.invert = True
    nt.links.new(br.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], bsdf.inputs['Normal'])
    return m


# Locked final-render preset: about 40-47% faster than 16 samples, no extra shimmer on
# thin lattice / chain-link in motion. Shadows, lights, haze, blur, bloom unchanged.
FINAL = dict(samples=8, haze_samples=16, haze_shadows=False, rt_res='4')

# Frame format (plan key "format"): Shorts stay 9:16 by default; "16:9" is the long-form option.
FORMATS = {'9:16': (1080, 1920), '16:9': (1920, 1080)}
RES = FORMATS['9:16']


def set_format(fmt):
    """Select the frame format for this process (build.py calls it from the plan before anything is framed)."""
    global RES
    RES = FORMATS[fmt or '9:16']
    return RES


def frame_tans(lens):
    """(tan of half the horizontal fov, tan of half the vertical fov) for a 36 mm sensor fitted to the LONG side
    (setkit.camera uses sensor_fit AUTO), in the current format."""
    w, h = RES
    t = 18.0 / lens
    return (t, t * h / w) if w >= h else (t * w / h, t)


def setup_render(scene, res=None, samples=FINAL['samples'], fps=30, mblur=True, bloom=True,
                 haze_samples=FINAL['haze_samples'], haze_shadows=FINAL['haze_shadows'], rt_res=FINAL['rt_res']):
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x, scene.render.resolution_y = res or RES
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    ee = scene.eevee
    ee.taa_render_samples = samples
    try:
        ee.use_shadows = True
        ee.shadow_resolution_scale = 0.5   # 'medium' shadows: stays inside the shadow budget, no frame-to-frame flicker
        ee.shadow_ray_count = 2
        ee.shadow_step_count = 8
    except Exception:
        pass
    try:
        ee.use_raytracing = True
        ee.ray_tracing_options.resolution_scale = str(rt_res)
    except Exception:
        pass
    try:
        ee.volumetric_tile_size = '4'
        ee.volumetric_samples = haze_samples
        ee.use_volumetric_shadows = haze_shadows
        ee.volumetric_end = 40
    except Exception:
        pass
    scene.render.use_motion_blur = mblur
    scene.render.motion_blur_shutter = 0.5
    vs = scene.view_settings
    vs.view_transform = 'Standard'
    vs.look = 'None'
    vs.exposure = 0.0
    vs.gamma = 1.0
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    if bloom:
        add_bloom(scene)


def add_bloom(scene, threshold=0.92, mix=-0.75, size=7):
    """Compositor glare (bloom) — Blender 5 compositor uses a node-group tree."""
    try:
        tree = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
        scene.compositing_node_group = tree
        rl = tree.nodes.new('CompositorNodeRLayers')
        gl = tree.nodes.new('CompositorNodeGlare')
        out = tree.nodes.new('NodeGroupOutput')
        tree.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        # Blender 5 glare node: inputs are sockets
        for k, v in (('Type', 'Bloom'),):
            pass
        try:
            gl.glare_type = 'BLOOM'
        except Exception:
            pass
        for name, val in (('Threshold', threshold), ('Strength', 0.35), ('Size', 0.6)):
            if name in gl.inputs:
                gl.inputs[name].default_value = val
        if 'Type' in gl.inputs:
            try:
                gl.inputs['Type'].default_value = 'Bloom'
            except Exception:
                pass
        tree.links.new(rl.outputs['Image'], gl.inputs['Image'])
        tree.links.new(gl.outputs['Image'], out.inputs[0])
    except Exception as e:
        print('bloom setup failed:', e)


# ---------------------------------------------------------------- daylight grade
GRADES = {
    # exposure (EV), contrast (log-space slope around 0.18 grey), saturation, bloom threshold / strength
    'day': dict(ev=-0.3, contrast=1.22, sat=1.12),
    'interior': dict(ev=0.0, contrast=1.0, sat=1.0),
    # Night interiors and the sunrise, graded everywhere (inside=True: no easing to neutral indoors).
    # mul = RGB gain after the contrast (the colour cast), add = RGB lift (keeps the darks cobalt, never grey-black).
    'night': dict(ev=0.45, contrast=1.04, sat=1.06, mul=(0.95, 0.98, 1.06), add=(0.0, 0.004, 0.016), inside=True),
    'sunrise': dict(ev=0.3, contrast=1.08, sat=1.08, mul=(1.06, 0.98, 0.96), add=(0.012, 0.002, 0.012), inside=True),
}


def _grade_chain(tree, src, g):
    """exposure -> log contrast round 18 % grey -> RGB gain/lift -> saturation; returns the output socket."""
    ex = tree.nodes.new('CompositorNodeExposure')
    ex.inputs['Exposure'].default_value = g['ev']
    tree.links.new(src, ex.inputs['Image'])
    # log-space contrast around 18% grey: out = 0.18 * (in / 0.18) ** k   (keeps black at 0, pushes darks down)
    def mix(sock, rgb, blend):
        n = tree.nodes.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        n.blend_type = blend
        n.inputs['Factor'].default_value = 1.0
        tree.links.new(sock, n.inputs[6])
        n.inputs[7].default_value = (*rgb, 1)
        return n.outputs[2]
    gm = tree.nodes.new('ShaderNodeGamma')
    gm.inputs['Gamma'].default_value = g['contrast']
    tree.links.new(mix(ex.outputs['Image'], (1 / 0.18,) * 3, 'MULTIPLY'), gm.inputs['Color'])
    con = mix(gm.outputs['Color'], (0.18,) * 3, 'MULTIPLY')
    if g.get('mul'):
        con = mix(con, g['mul'], 'MULTIPLY')
    if g.get('add'):
        con = mix(con, g['add'], 'ADD')
    hs = tree.nodes.new('CompositorNodeHueSat')
    hs.inputs['Saturation'].default_value = g['sat']
    tree.links.new(con, hs.inputs['Image'])
    return hs.outputs['Image']


def grade(scene, preset='day', bloom=(0.75, 0.6), interior=None, to=None):
    """Compositor grade: exposure + contrast (+ colour gain/lift) + saturation, then bloom. `interior` = [(frame, 0..1)]
    keys the mix from the graded image (0) to the neutral interior grade (1) per frame, so a take that flies through a
    window eases between them. `to` = (preset_b, [(frame, 0..1)]) keys a blend from `preset` to `preset_b` (night ->
    sunrise inside one take). The grade is built in the compositor (not the view 'look') so it can be keyed."""
    tree = scene.compositing_node_group
    if tree is None:
        tree = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
        scene.compositing_node_group = tree
        tree.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    tree.nodes.clear()
    rl = tree.nodes.new('CompositorNodeRLayers')
    out = tree.nodes.new('NodeGroupOutput')
    graded = _grade_chain(tree, rl.outputs['Image'], GRADES[preset])

    def keyed_mix(a, b, keys):
        mx = tree.nodes.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        tree.links.new(a, mx.inputs[6])
        tree.links.new(b, mx.inputs[7])
        for f, v in keys:
            mx.inputs[0].default_value = v
            mx.inputs[0].keyframe_insert('default_value', frame=f)
        return mx.outputs[2]
    if to:
        graded = keyed_mix(graded, _grade_chain(tree, rl.outputs['Image'], GRADES[to[0]]), to[1])
    if interior:
        graded = keyed_mix(graded, rl.outputs['Image'], interior)        # interior = ungraded (neutral)
    gl = tree.nodes.new('CompositorNodeGlare')
    try:
        gl.inputs['Type'].default_value = 'Bloom'
    except Exception:
        try:
            gl.glare_type = 'BLOOM'
        except Exception:
            pass
    for name, val in (('Threshold', bloom[0]), ('Strength', bloom[1]), ('Size', 0.6)):
        if name in gl.inputs:
            gl.inputs[name].default_value = val
    tree.links.new(graded, gl.inputs['Image'])
    tree.links.new(gl.outputs['Image'], out.inputs[0])
    return tree


# ---------------------------------------------------------------- stylised texture maps
def _tex_image(path, data):
    im = bpy.data.images.load(path, check_existing=True)
    if data:
        im.colorspace_settings.name = 'Non-Color'
    return im


def tex_maps(nt, kind, size=4.0, coord=None, blend=0.3, maps=('Color', 'Displacement', 'Roughness')):
    """Box-projected ambientCG maps from assets/textures/<kind> in WORLD space (size = metres per tile), so scaled or
    stretched GLB parts keep a true-size grain. Returns {map name: Color socket}."""
    folder = os.path.join(TEX_DIR, kind)
    files = {f.rsplit('_', 1)[-1].split('.')[0]: os.path.join(folder, f) for f in os.listdir(folder) if f.endswith('.jpg')}
    if coord is None:
        coord = nt.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / size,) * 3
    nt.links.new(coord, mp.inputs['Vector'])
    out = {}
    for k in maps:
        if k not in files:
            continue
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = _tex_image(files[k], k != 'Color')
        n.projection = 'BOX'
        n.projection_blend = blend
        nt.links.new(mp.outputs[0], n.inputs['Vector'])
        out[k] = n.outputs['Color']
    return out


def tex_detail(nt, kind, size=4.0, amount=0.35, coord=None, bump=0.3, bump_dist=0.05):
    """Stylised use of a photo texture: only its LIGHTNESS is kept, squeezed to 1 +/- amount (multiply this onto a
    palette colour), plus a bump from its height map. Colour always comes from our palette, never the photo.
    Returns (detail factor socket, normal socket or None, roughness socket or None)."""
    mp = tex_maps(nt, kind, size, coord)
    bw = nt.nodes.new('ShaderNodeRGBToBW')
    nt.links.new(mp['Color'], bw.inputs[0])
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = 0.15
    mr.inputs['From Max'].default_value = 0.75
    mr.inputs['To Min'].default_value = 1 - amount
    mr.inputs['To Max'].default_value = 1 + amount * 0.6
    nt.links.new(bw.outputs[0], mr.inputs['Value'])
    nrm = None
    if 'Displacement' in mp and bump > 0:
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump
        bp.inputs['Distance'].default_value = bump_dist
        nt.links.new(mp['Displacement'], bp.inputs['Height'])
        nrm = bp.outputs['Normal']
    return mr.outputs['Result'], nrm, mp.get('Roughness')
