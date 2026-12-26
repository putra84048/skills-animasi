# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Oil slick: a smooth glossy patch on the sea with a rainbow/golden sheen toward its edge.

    slick.build(ctx, at=(-4, 0), r=9, appear=None)

appear: [t0, t1] seconds -> grows from 0 to full radius (oil spreading from the pour).
Also calms the sea under it (sea.add_flat_zone, works whether sea is built before or after).
Anchor: slick.center (size r*2).
"""
import math

import bmesh
import bpy

from look import hexrgb
import core
from sets.sea import N, L, mix_rgb, math_node, map_range, set_interp, add_flat_zone


def sheen(nt, vec, rad):
    """Oil thin-film colour nodes, shared with giant_wave's oil_zone. vec = 3D coordinate scaled so the slick radius
    is 1 (drives the swirl noise); rad = radial distance in the same units. Returns (colour, rim) sockets:
    golden in the middle, rainbow film bands toward the rim (rim 0..1)."""
    nz = N(nt, 'ShaderNodeTexNoise', Scale=2.2, Detail=3.0, Distortion=1.5)
    L(nt, vec, nz.inputs['Vector'])
    radn = math_node(nt, 'ADD', rad, math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', nz.outputs['Factor'], 0.5), 0.35))
    # thin-film rainbow bands, denser near the rim
    film = math_node(nt, 'FRACT', math_node(nt, 'MULTIPLY', radn, 2.4))
    rb = N(nt, 'ShaderNodeValToRGB')
    L(nt, film, rb.inputs[0])
    els = rb.color_ramp.elements
    stops = [(0.0, '#ffcf3a'), (0.2, '#ff5fae'), (0.4, '#8a5cff'), (0.6, '#33d1ff'), (0.8, '#5cff9a'), (1.0, '#ffcf3a')]
    els[0].position, els[0].color = stops[0][0], hexrgb(stops[0][1])
    els[1].position, els[1].color = stops[-1][0], hexrgb(stops[-1][1])
    for p, c in stops[1:-1]:
        e = els.new(p)
        e.color = hexrgb(c)
    rim = map_range(nt, radn, 0.45, 0.85)
    gold = hexrgb('#ffc43d')
    col = mix_rgb(nt, rim, gold, rb.outputs['Color'])
    return col, rim


SHEEN_ALPHA = (0.6, 0.25)     # sheen opacity = a + b * rim (the sea shows through the middle)


def _material():
    m = bpy.data.materials.new('slick_mat')
    nt = m.node_tree
    nt.nodes.clear()
    out = N(nt, 'ShaderNodeOutputMaterial')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    # swirl-distorted radial coordinate (object space, disc radius 1)
    vm = nt.nodes.new('ShaderNodeVectorMath')
    vm.operation = 'LENGTH'
    L(nt, tc.outputs['Object'], vm.inputs[0])
    rad = vm.outputs['Value']
    col, rim = sheen(nt, tc.outputs['Object'], rad)
    bsdf = N(nt, 'ShaderNodeBsdfPrincipled', Roughness=0.06)
    bsdf.inputs['Specular IOR Level'].default_value = 1.0
    bsdf.inputs['Coat Weight'].default_value = 1.0
    bsdf.inputs['Coat Roughness'].default_value = 0.03
    L(nt, col, bsdf.inputs['Base Color'])
    L(nt, col, bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = 0.45
    # translucent: centre lets the sea show through, sheen ring more opaque, soft outer edge
    alpha = math_node(nt, 'ADD', SHEEN_ALPHA[0], math_node(nt, 'MULTIPLY', rim, SHEEN_ALPHA[1]))
    alpha = math_node(nt, 'MULTIPLY', alpha, map_range(nt, rad, 1.0, 0.86))
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    ms = N(nt, 'ShaderNodeMixShader')
    L(nt, alpha, ms.inputs[0])
    L(nt, tr.outputs[0], ms.inputs[1])
    L(nt, bsdf.outputs[0], ms.inputs[2])
    L(nt, ms.outputs[0], out.inputs['Surface'])
    try:
        m.surface_render_method = 'BLENDED'
    except Exception:
        pass
    return m


def patch(ctx, at=(-4, 0), r=9, appear=None, name='slick', calm=True):
    """The slick disc itself (no anchor): used by build() and by actors.py pour "slick": true.
    at = world (x, y); appear = [t0, t1] grows it from 0 to r. Returns the object."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    # wobbly-edged disc (oil never spreads perfectly round), radius ~1 in object space
    segs = 48
    vs = []
    for i in range(segs):
        a = i / segs * 2 * math.pi
        k = 1.0 + 0.05 * math.sin(3 * a + 0.7) + 0.035 * math.sin(7 * a + 2.1)
        vs.append(bm.verts.new((math.cos(a) * k, math.sin(a) * k, 0)))
    f = bm.faces.new(vs)
    bmesh.ops.poke(bm, faces=[f])
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    ctx.scene.collection.objects.link(ob)
    ob.location = (at[0], at[1], 0.05)
    ob.visible_shadow = False
    me.materials.append(_material())
    if appear:
        f0, f1 = core.F(appear[0]), core.F(appear[1])
        ob.scale = (0.001, 0.001, 1)
        ob.keyframe_insert('scale', frame=f0)
        ob.scale = (r, r, 1)
        ob.keyframe_insert('scale', frame=f1)
        set_interp(ob, 'BEZIER')
    else:
        ob.scale = (r, r, 1)
    if calm:
        add_flat_zone(ctx, at, r * 1.05, appear)
    return ob


def build(ctx, at=(-4, 0), r=9, appear=None):
    ob = patch(ctx, at, r, appear)
    ctx.anchor('slick.center', (at[0], at[1], 0), r * 2)
    return ob
