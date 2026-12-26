# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Stylised sky: gradient world, sun + blue fill, puffy low-poly clouds, camera-parented rain, lightning, haze box.

    sky.build(ctx, storm=None, sun=True, clouds=True, rain=None, lightning=None, sun_dir=(55, 0, 30), haze=None)

storm: 0..1 or [[t, v], ...] (keyframes world/sun/fill/cloud colours).
rain: None/0..1 density, or a curve [[t, v], ...] (count from the max, visibility keyframed).
lightning: list of seconds -> 4-frame flash (world strength, a flash sun, a bolt in the sky).
haze: None = auto (light in calm, thicker in storm) or a density; bounded volume box over the action area.
City-scale options:
cloud_z: [z0, z1] height band for the cloud ring + bank bases (scalar z = band z..z+30).
cloud_r: [r0, r1] ring radius band (scalar R scales the old 300..460 ring); cloud_center: ring centre (0, -15).
cloud_scale: multiplies cloud width/height (and the bank spacing); cloud_n: ring cloud count (18).
bank_dist: distance of the 5-cloud main bank along bank_heading (old: 170 storm / 380 calm).
haze_box: [x0, x1, y0, y1, z0, z1] haze volume bounds (old: -130..130, -160..110, -1..45).
deck: True / z / {"z", "r", "at"}: dark lumpy storm-cloud ceiling that fades in and sinks with the storm
      (default z = cloud_z band bottom); the lightning bolt then drops from the cloud base.
sun_gain: multiplies the sun energy; ambient: scales the sky's lighting share in calm (back to full at storm 1;
      the camera still sees the full sky)
      e.g. sun_gain 1.5 + ambient 0.55 for crisp city shadows.
grade: "day" = compositor exposure -0.3 EV, log contrast and saturation for daylight exteriors (look.GRADES), eased off
      to neutral inside any ctx.interiors box the sets register (control rooms, ...); bloom: [threshold, strength].
Anchors: sky.clouds (main cloud bank, size 30), sky.sun (point toward the sun), sky.deck (if deck, size 60).
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector, Matrix

from look import hexrgb
import core
import setkit
from sets.sea import (PAL, N, L, mix_rgb, pal_socket, storm_node, math_node, map_range, storm_keys, storm_mean,
                      key_value, set_interp, ensure_clip, fcurves_of)


# ---------------------------------------------------------------- world
def _world(ctx, keys, flash_keys, ambient=None):
    w = bpy.data.worlds.new('sky_world')
    ctx.scene.world = w
    nt = w.node_tree
    nt.nodes.clear()
    out = N(nt, 'ShaderNodeOutputWorld')
    S = storm_node(nt, keys)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    L(nt, tc.outputs['Generated'], sep.inputs[0])
    up = map_range(nt, sep.outputs['Z'], -0.02, 0.55, smooth=False)
    ramp = N(nt, 'ShaderNodeValToRGB')
    L(nt, up, ramp.inputs[0])
    ramp.color_ramp.interpolation = 'EASE'
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.0, (0, 0, 0, 1)
    e[1].position, e[1].color = 1.0, (1, 1, 1, 1)
    col = mix_rgb(nt, ramp.outputs['Color'], pal_socket(nt, 'haze', S), pal_socket(nt, 'sky_top', S))
    bg = nt.nodes.new('ShaderNodeBackground')
    L(nt, col, bg.inputs['Color'])
    # strength: camera sees the gradient at 1.0; lighting gets an ambient share; lightning multiplies both
    lp = nt.nodes.new('ShaderNodeLightPath')
    amb = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', S, -0.35), 0.95)
    if ambient is not None:                 # city: less sky fill in sun so cast shadows read; full fill in storm
        g = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', S, 1.0 - float(ambient)), float(ambient))
        amb = math_node(nt, 'MULTIPLY', amb, g)
    mx = nt.nodes.new('ShaderNodeMix')
    mx.data_type = 'FLOAT'
    L(nt, lp.outputs['Is Camera Ray'], mx.inputs[0])
    L(nt, amb, mx.inputs[2])
    mx.inputs[3].default_value = 1.0
    fl = nt.nodes.new('ShaderNodeValue')
    fl.label = 'flash'
    fl.outputs[0].default_value = 0.0
    _key_flash(fl.outputs[0], 'default_value', flash_keys, 1.8)
    tot = math_node(nt, 'MULTIPLY', mx.outputs[0], math_node(nt, 'ADD', fl.outputs[0], 1.0))
    L(nt, tot, bg.inputs['Strength'])
    L(nt, bg.outputs[0], out.inputs['Surface'])
    set_interp(nt, 'LINEAR')
    return w


def _flash_keys(ctx, lightning):
    """{frame: 0..1} pulse pattern per strike (flash, dip, flash, fade)."""
    k = {}
    for t in lightning or []:
        f = core.F(t)
        for df, v in ((-1, 0.0), (0, 1.0), (1, 0.35), (2, 0.9), (4, 0.0)):
            k[f + df] = max(k.get(f + df, 0.0), v)
    return sorted(k.items())


def _key_flash(owner, path, fkeys, gain, base=0.0):
    for f, v in fkeys:
        setattr(owner, path, base + v * gain)
        owner.keyframe_insert(path, frame=f)
    if not fkeys:
        setattr(owner, path, base)


# ---------------------------------------------------------------- clouds
def _cloud_mesh(name, rng, w, h, n):
    """Chunky cumulus: union of smooth icospheres with a flat bottom (local base at z=0)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    for i in range(n):
        u = (i + 0.5) / n - 0.5
        r = h * rng.uniform(0.45, 0.8) * (1.0 - 0.9 * abs(u) ** 1.6)
        x = u * w + rng.uniform(-0.06, 0.06) * w
        y = rng.uniform(-0.15, 0.15) * h
        z = r * rng.uniform(0.2, 0.6)
        m = Matrix.Translation((x, y, z)) @ Matrix.Diagonal((r, r * 0.85, r * 0.9, 1))
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0, matrix=m)
    for v in bm.verts:
        if v.co.z < 0:
            v.co.z = 0.0
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    return me


def _cloud_material(keys):
    m = bpy.data.materials.new('cloud_mat')
    nt = m.node_tree
    nt.nodes.clear()
    out = N(nt, 'ShaderNodeOutputMaterial')
    S = storm_node(nt, keys)
    body = mix_rgb(nt, S, hexrgb('#ffffff'), hexrgb('#232a80'))
    bsdf = N(nt, 'ShaderNodeBsdfPrincipled', Roughness=0.9)
    bsdf.inputs['Specular IOR Level'].default_value = 0.1
    L(nt, body, bsdf.inputs['Base Color'])
    # self-lit share (bright puffy calm clouds) + lit rims (storm)
    lw = N(nt, 'ShaderNodeLayerWeight', Blend=0.45)
    rim = map_range(nt, lw.outputs['Facing'], 0.6, 1.0, 0.0, 0.7)
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    L(nt, geo.outputs['Normal'], sep.inputs[0])
    top = map_range(nt, sep.outputs['Z'], -0.2, 0.9)
    shade = mix_rgb(nt, top, mix_rgb(nt, S, hexrgb('#a9c8f0'), hexrgb('#0e1048')), body)
    ecol = mix_rgb(nt, rim, shade, mix_rgb(nt, S, hexrgb('#ffffff'), hexrgb('#5f7cf0')))
    L(nt, ecol, bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = 0.75
    # gentle distance fog toward the horizon colour (never fully)
    cam = nt.nodes.new('ShaderNodeCameraData')
    fog = map_range(nt, cam.outputs['View Distance'], 120, 900, 0.0, 0.55)
    em = N(nt, 'ShaderNodeEmission')
    L(nt, pal_socket(nt, 'haze', S), em.inputs['Color'])
    ms = N(nt, 'ShaderNodeMixShader')
    L(nt, fog, ms.inputs[0])
    L(nt, bsdf.outputs[0], ms.inputs[1])
    L(nt, em.outputs[0], ms.inputs[2])
    L(nt, ms.outputs[0], out.inputs['Surface'])
    set_interp(nt, 'LINEAR')
    return m


def _band(v, lo, hi, spec):
    """Remap a value drawn from [lo, hi] into spec: None = unchanged, [a, b] = that band, scalar = band from it."""
    if spec is None:
        return v
    if isinstance(spec, (int, float)):
        a, b = float(spec), float(spec) + (hi - lo) * 0.5
    else:
        a, b = float(spec[0]), float(spec[1])
    return a + (v - lo) / (hi - lo) * (b - a)


def _clouds(ctx, keys, smax, bank_heading=0.0, cloud_z=None, cloud_r=None, cloud_scale=None, cloud_n=None,
            bank_dist=None, center=(0, -15)):
    """All the extra params default to None = the default layout (same random draws, same result).
    cloud_z [z0, z1] band for ring + bank bases; cloud_r [r0, r1] ring radii (scalar R = R * the old 300..460/380);
    cloud_scale multiplies cloud width/height; cloud_n ring count; bank_dist the bank's distance ahead."""
    mat = _cloud_material(keys)
    rng = random.Random(11)
    col = []
    cs = 1.0 if cloud_scale is None else float(cloud_scale)
    if isinstance(cloud_r, (int, float)):
        cloud_r = (cloud_r * 300 / 380.0, cloud_r * 460 / 380.0)

    def add(name, loc, w, h, n, rotz):
        ob = bpy.data.objects.new(name, _cloud_mesh(name, rng, w * cs, h * cs, n))
        ctx.scene.collection.objects.link(ob)
        ob.data.materials.append(mat)
        ob.location = loc
        ob.rotation_euler = (0, 0, rotz)
        ob.visible_shadow = False
        col.append(ob)
        return ob

    # scattered ring of cumulus all around (reads in any vertical frame looking out to sea)
    nr = 18 if cloud_n is None else int(cloud_n)
    cx, cy = center
    for i in range(nr):
        a = i / nr * 2 * math.pi + rng.uniform(-0.12, 0.12)
        r = _band(rng.uniform(300, 460), 300, 460, cloud_r)
        x, y = cx + math.sin(a) * r, cy + math.cos(a) * r
        add(f'cloud_{i:02d}', (x, y, _band(rng.uniform(35, 95), 35, 95, cloud_z)), rng.uniform(70, 140),
            rng.uniform(26, 44), rng.randint(6, 10), a + math.pi / 2)
    # the main bank ahead (+Y): low and close in storm, a distant white wall in calm
    near = smax > 0.05
    by = (170 if near else 380) if bank_dist is None else float(bank_dist)
    bz = (18 if near else 40) if cloud_z is None else _band(36, 35, 95, cloud_z)
    bank = []
    for k in range(5):
        x = (k - 2) * 55 * cs + rng.uniform(-10, 10)
        h = math.radians(bank_heading)          # 0 = ahead (+Y), -90 = to port (-X)
        yy = by + rng.uniform(-15, 25)
        bx, byy = x * math.cos(h) + yy * math.sin(h), -x * math.sin(h) + yy * math.cos(h)
        bank.append(add(f'cloud_bank_{k}', (bx, byy, bz + rng.uniform(-4, 8)),
                        rng.uniform(80, 110), rng.uniform(30, 42), 9, rng.uniform(-0.15, 0.15) - h))
    h = math.radians(bank_heading)
    return (by * math.sin(h), by * math.cos(h), bz + 25), col


def _deck(ctx, keys, z=178.0, radius=900.0, center=(0, 0)):
    """Storm-cloud deck: one wide lumpy dark ceiling whose LOWEST point is z (lumps bulge 10..16 m up from it to a
    flat lid at z+20); fades in and sinks from +45 m with the storm value and casts (transparent) shadows, so the
    city goes overcast. Not built when the storm never rises above 0.02."""
    if max(v for _, v in keys) <= 0.02:
        return None
    rng = random.Random(23)
    bm = bmesh.new()
    sp = 62.0
    n = int(radius / sp)
    for i in range(-n, n + 1):
        for j in range(-n, n + 1):
            x, y = i * sp + rng.uniform(-18, 18), j * sp + rng.uniform(-18, 18)
            d = math.hypot(x, y)
            if d > radius:
                continue
            r = rng.uniform(42, 66)
            m = Matrix.Translation((x, y, r * 0.24 + rng.uniform(0, 5))) @ Matrix.Diagonal((r, r * rng.uniform(0.8, 1.2), r * 0.24, 1))
            bmesh.ops.create_icosphere(bm, subdivisions=2 if d < 420 else 1, radius=1.0, matrix=m)
    # flat lid so no sky leaks between the lumps
    bmesh.ops.create_circle(bm, cap_ends=True, segments=48, radius=radius + 60,
                            matrix=Matrix.Translation((0, 0, 20.0)))
    me = bpy.data.meshes.new('cloud_deck')
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    ob = bpy.data.objects.new('cloud_deck', me)
    ctx.scene.collection.objects.link(ob)
    ob.location = (center[0], center[1], z)

    m = bpy.data.materials.new('cloud_deck_mat')
    try:
        m.use_transparent_shadow = True
    except Exception:
        pass
    nt = m.node_tree
    nt.nodes.clear()
    out = N(nt, 'ShaderNodeOutputMaterial')
    S = storm_node(nt, keys)
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    L(nt, geo.outputs['Normal'], sep.inputs[0])
    # underside lumps: dark belly, slightly lighter flanks catching the lightning / horizon
    side = map_range(nt, sep.outputs['Z'], -1.0, -0.2)
    body = mix_rgb(nt, side, hexrgb('#161a55'), hexrgb('#3a44a0'))
    em = N(nt, 'ShaderNodeEmission', Strength=1.0)
    L(nt, body, em.inputs['Color'])
    cam = nt.nodes.new('ShaderNodeCameraData')
    fog = map_range(nt, cam.outputs['View Distance'], 150, 1100, 0.0, 0.85)
    fem = N(nt, 'ShaderNodeEmission')
    L(nt, pal_socket(nt, 'haze', S), fem.inputs['Color'])
    ms = N(nt, 'ShaderNodeMixShader')
    L(nt, fog, ms.inputs[0])
    L(nt, em.outputs[0], ms.inputs[1])
    L(nt, fem.outputs[0], ms.inputs[2])
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    ms2 = N(nt, 'ShaderNodeMixShader')
    L(nt, map_range(nt, S, 0.05, 0.7), ms2.inputs[0])
    L(nt, tr.outputs[0], ms2.inputs[1])
    L(nt, ms.outputs[0], ms2.inputs[2])
    L(nt, ms2.outputs[0], out.inputs['Surface'])
    set_interp(nt, 'LINEAR')
    me.materials.append(m)
    # sink into place with the storm (constant storm: just sits at z)
    key_value(ob, 'location', keys, lambda v: z + 45.0 * (1.0 - min(1.0, v / 0.8)), index=2)
    set_interp(ob, 'LINEAR')
    return ob


# ---------------------------------------------------------------- rain (camera parented, looping)
def _rain(ctx, rain):
    if ctx.cam is None:
        print('sky: no ctx.cam, rain skipped')
        return
    rkeys = storm_keys(ctx, rain)
    rmax = max(v for _, v in rkeys)
    if rmax <= 0:
        return
    mat = bpy.data.materials.new('rain_mat')
    nt = mat.node_tree
    nt.nodes.clear()
    out = N(nt, 'ShaderNodeOutputMaterial')
    em = N(nt, 'ShaderNodeEmission', Strength=1.6)
    em.inputs['Color'].default_value = hexrgb('#dfe8ff')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    uv = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    L(nt, uv.outputs['UV'], sep.inputs[0])
    # streak fades in from its top (v=1) to a bright head (v=0)
    alpha = math_node(nt, 'SUBTRACT', 1.0, sep.outputs['Y'])
    dens = nt.nodes.new('ShaderNodeValue')
    key_value(dens.outputs[0], 'default_value', rkeys, lambda v: v / rmax * 0.4)
    alpha = math_node(nt, 'MULTIPLY', alpha, dens.outputs[0])
    ms = N(nt, 'ShaderNodeMixShader')
    L(nt, alpha, ms.inputs[0])
    L(nt, tr.outputs[0], ms.inputs[1])
    L(nt, em.outputs[0], ms.inputs[2])
    L(nt, ms.outputs[0], out.inputs['Surface'])
    set_interp(nt, 'LINEAR')
    try:
        mat.surface_render_method = 'BLENDED'
    except Exception:
        pass

    rng = random.Random(5)
    speed = 16.0           # m/s fall
    slant = math.radians(14)
    tanv = math.tan(math.atan(18 / max(1e-3, ctx.cam.data.lens))) * 1.05   # half-height / depth (vertical frame)
    for bi, (d0, d1, n) in enumerate(((2.0, 6.0, 45), (6.0, 12.0, 70), (12.0, 25.0, 110))):
        P = 2 * tanv * d1                 # loop period = frame height at the band's far edge
        me = bpy.data.meshes.new(f'rain_{bi}')
        bm = bmesh.new()
        uvl = bm.loops.layers.uv.new('UVMap')
        cnt = max(1, int(n * rmax))
        for _ in range(cnt):
            d = rng.uniform(d0, d1)
            x = rng.uniform(-0.62, 0.62) * tanv * d
            y = rng.uniform(-P / 2, P / 2)
            ln = 0.065 * d * rng.uniform(0.6, 1.3)
            wd = 0.0016 * d
            for yy in (y, y + P):
                dx, dy = math.sin(slant) * ln, math.cos(slant) * ln
                vs = [bm.verts.new(co) for co in ((x - wd, yy, -d), (x + wd, yy, -d),
                                                   (x + wd + dx, yy + dy, -d), (x - wd + dx, yy + dy, -d))]
                f = bm.faces.new(vs)
                for lp, uvc in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
                    lp[uvl].uv = uvc
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(f'rain_{bi}', me)
        ctx.scene.collection.objects.link(ob)
        me.materials.append(mat)
        ob.parent = ctx.cam
        ob.visible_shadow = False
        ob.location = (0, 0, 0)
        f0 = ctx.fr0 - 10
        T = P / speed * core.FPS
        ob.keyframe_insert('location', frame=f0, index=1)
        ob.location = (0, -P, 0)
        ob.keyframe_insert('location', frame=f0 + T, index=1)
        for fc in fcurves_of(ob):
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'
            fc.modifiers.new('CYCLES')


# ---------------------------------------------------------------- lightning bolt
def _bolt(ctx, lightning, fkeys):
    rng = random.Random(3)
    me = bpy.data.meshes.new('bolt')
    bm = bmesh.new()

    def strip(pts, w):
        prev = None
        for (x, z) in pts:
            a = bm.verts.new((x - w, 0, z))
            b = bm.verts.new((x + w, 0, z))
            if prev:
                bm.faces.new((prev[0], prev[1], b, a))
            prev = (a, b)

    pts, x = [], 0.0
    for i in range(14):
        z = 150 - i * 11
        pts.append((x, z))
        x += rng.uniform(-9, 9)
    strip(pts, 1.4)
    bx, br = pts[5]
    strip([(bx + j * rng.uniform(4, 9), br - j * 10) for j in range(5)], 0.8)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('bolt', me)
    ctx.scene.collection.objects.link(ob)
    ob.visible_shadow = False
    mat = bpy.data.materials.new('bolt_mat')
    nt = mat.node_tree
    nt.nodes.clear()
    out = N(nt, 'ShaderNodeOutputMaterial')
    em = N(nt, 'ShaderNodeEmission', Strength=12.0)
    em.inputs['Color'].default_value = hexrgb('#eef3ff')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    v = nt.nodes.new('ShaderNodeValue')
    _key_flash(v.outputs[0], 'default_value', fkeys, 1.0)
    ms = N(nt, 'ShaderNodeMixShader')
    L(nt, math_node(nt, 'MULTIPLY', v.outputs[0], 1.5, clamp=True), ms.inputs[0])
    L(nt, tr.outputs[0], ms.inputs[1])
    L(nt, em.outputs[0], ms.inputs[2])
    L(nt, ms.outputs[0], out.inputs['Surface'])
    set_interp(nt, 'LINEAR')
    me.materials.append(mat)
    # one bolt, hopping to a new spot per strike (constant keys)
    for i, t in enumerate(lightning):
        ob.location = (rng.uniform(-50, 50), 200 + rng.uniform(-20, 40), 0)
        ob.keyframe_insert('location', frame=core.F(t) - 1)
    set_interp(ob, 'CONSTANT')
    return ob


# ---------------------------------------------------------------- build
def build(ctx, storm=None, sun=True, clouds=True, rain=None, lightning=None, sun_dir=(55, 0, 30), haze=None, bank_heading=0.0,
          cloud_z=None, cloud_r=None, cloud_scale=None, cloud_n=None, bank_dist=None, cloud_center=None,
          haze_box=None, deck=False, sun_gain=None, ambient=None, sky_top=None, horizon=None, fill_gain=1.0, fill_color='#7f9cff',
          grade=None, bloom=None):
    if grade:                                    # opt-in compositor grade (look.grade), applied by build.py after the camera:
        ctx.grade = {'preset': grade, 'bloom': tuple(bloom or (0.75, 0.6))}   # interiors the sets register stay neutral
    keys = storm_keys(ctx, storm)
    smean = storm_mean(keys)
    smax = max(v for _, v in keys)
    ensure_clip(ctx)
    lightning = [t for t in (lightning or []) if ctx.fr0 - 6 <= core.F(t) <= ctx.fr1 + 6]   # keys stay in window
    fkeys = _flash_keys(ctx, lightning)
    if sky_top:                                  # per-video calm sky colours (the storm colour stays)
        PAL['sky_top'] = (sky_top, PAL['sky_top'][1])
    if horizon:
        PAL['haze'] = (horizon, PAL['haze'][1])
    _world(ctx, keys, fkeys, ambient)

    if sun:
        s = setkit.sun('sky_sun', sun_dir, 4.0, angle_deg=1.5)
        if sun_gain is None:
            key_value(s.data, 'energy', keys, lambda v: 4.2 - 2.2 * v)
        else:
            key_value(s.data, 'energy', keys, lambda v: (4.2 - 2.2 * v) * float(sun_gain))
        cols = [(f, v) for f, v in keys]
        for f, v in cols:
            s.data.color = (lambda c: c[:3])(_mixhex('#fff0d2', '#b9c8ff', v))
            if f is not None:
                s.data.keyframe_insert('color', frame=f)
        fill = setkit.sun('sky_fill', (sun_dir[0] - 10, 0, sun_dir[2] + 180), 0.8, color=fill_color, angle_deg=20)
        fill.data.use_shadow = False
        key_value(fill.data, 'energy', keys, lambda v: (0.6 + 0.9 * v) * fill_gain)
        set_interp(s.data, 'LINEAR')
        set_interp(fill.data, 'LINEAR')
        d = s.rotation_euler.to_matrix() @ Vector((0, 0, 1))
        ctx.anchor('sky.sun', tuple(d * 400), 40)
    else:
        ctx.anchor('sky.sun', (0, 400, 200), 40)

    if lightning:
        fl = setkit.sun('sky_flash', (25, 0, 160), 0.0, color='#e8eeff', angle_deg=5)
        fl.data.use_shadow = False
        _key_flash(fl.data, 'energy', fkeys, 9.0)
        set_interp(fl.data, 'LINEAR')
        bolt = _bolt(ctx, lightning, fkeys)
        if cloud_z is not None or deck:      # city scale: bolt drops from the cloud base, not from z 150
            top = _band(35, 35, 95, cloud_z) if cloud_z is not None else 150.0
            if isinstance(deck, dict) and 'z' in deck:
                top = float(deck['z'])
            elif deck and not isinstance(deck, bool):
                top = float(deck)
            bolt.scale = (top / 150.0,) * 3

    if clouds:
        bank_loc, _ = _clouds(ctx, keys, smax, bank_heading, cloud_z, cloud_r, cloud_scale, cloud_n, bank_dist,
                              (0, -15) if cloud_center is None else tuple(cloud_center))
    else:
        bank_loc = (0, 170, 40)
    ctx.anchor('sky.clouds', bank_loc, 30)
    if deck:
        dk = deck if isinstance(deck, dict) else ({'z': float(deck)} if not isinstance(deck, bool) else {})
        dz = dk.get('z', _band(35, 35, 95, cloud_z) if cloud_z is not None else 60.0)
        dob = _deck(ctx, keys, z=dz, radius=dk.get('r', 900.0), center=dk.get('at', (0, 0)))
        if dob is not None:
            ctx.anchor('sky.deck', (0, 0, dz), 60)

    if rain:
        _rain(ctx, rain)

    dens = (0.0015 + 0.006 * smean) if haze is None else float(haze)
    if dens > 0:
        _haze(ctx, keys, dens, haze_box)


def _mixhex(a, b, s):
    ca, cb = hexrgb(a), hexrgb(b)
    return tuple(ca[i] + (cb[i] - ca[i]) * s for i in range(4))


def _haze(ctx, keys, dens, box=None):
    """Bounded volume box over the action area (no world volume: it kills the sun).
    box = [x0, x1, y0, y1, z0, z1]; a custom box also pushes EEVEE's volumetric
    end distance out so the haze reaches across it."""
    if box is None:
        box = (-130, 130, -160, 110, -1, 45)
    else:
        x0, x1, y0, y1, z0, z1 = box
        reach = math.sqrt((x1 - x0) ** 2 + (y1 - y0) ** 2 + (z1 - z0) ** 2)
        try:
            ctx.scene.eevee.volumetric_end = max(ctx.scene.eevee.volumetric_end, min(reach, 1500.0))
        except Exception:
            pass
    ob = setkit.box('sky_haze', *box, None)
    ob.visible_shadow = False
    m = bpy.data.materials.new('haze_mat')
    nt = m.node_tree
    nt.nodes.clear()
    out = N(nt, 'ShaderNodeOutputMaterial')
    S = storm_node(nt, keys)
    pv = N(nt, 'ShaderNodeVolumePrincipled', Density=dens, Anisotropy=0.3)
    L(nt, pal_socket(nt, 'haze', S), pv.inputs['Color'])
    L(nt, pv.outputs[0], out.inputs['Volume'])
    set_interp(nt, 'LINEAR')
    ob.data.materials.append(m)
    ob.display_type = 'BOUNDS'
