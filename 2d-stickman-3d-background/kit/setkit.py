# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Primitive set-building helpers (boxes, text, lights, camera moves)."""
import math
import bpy
import bmesh
from mathutils import Vector, Euler

from look import hexrgb


def box(name, x0, x1, y0, y1, z0, z1, mat, bevel=0.0, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x = x0 + (v.co.x + 0.5) * (x1 - x0)
        v.co.y = y0 + (v.co.y + 0.5) * (y1 - y0)
        v.co.z = z0 + (v.co.z + 0.5) * (z1 - z0)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bevel, segments=2, affect='EDGES')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if mat:
        ob.data.materials.append(mat)
    if parent:
        ob.parent = parent
    return ob


def cyl(name, x, y, z0, z1, r, mat, verts=16, axis='Z'):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=(z1 - z0))
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = (x, y, (z0 + z1) / 2)
    if axis == 'Y':
        ob.rotation_euler = (math.pi / 2, 0, 0)
    if mat:
        ob.data.materials.append(mat)
    return ob


def text(name, body, loc, size, mat, rot=(math.pi / 2, 0, 0), align='CENTER', extrude=0.003):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.align_y = 'CENTER'
    cu.extrude = extrude
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    ob.data.materials.append(mat)
    return ob


def sun(name, rot_deg, strength, color='#fff3e0', angle_deg=0.6):
    ld = bpy.data.lights.new(name, 'SUN')
    ld.energy = strength
    ld.color = hexrgb(color)[:3]
    ld.angle = math.radians(angle_deg)
    ob = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(ob)
    ob.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    return ob


def area(name, loc, rot_deg, size, power, color='#ffffff', shape='RECTANGLE', size_y=None):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy = power
    ld.color = hexrgb(color)[:3]
    ld.shape = shape
    ld.size = size
    if size_y:
        ld.size_y = size_y
    ob = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    return ob


def point(name, loc, power, color='#ffffff', radius=0.1):
    ld = bpy.data.lights.new(name, 'POINT')
    ld.energy = power
    ld.color = hexrgb(color)[:3]
    ld.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    return ob


def world(color, strength, volume_density=0.0, volume_color='#ffffff', anisotropy=0.3):
    w = bpy.data.worlds.new('World')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    bg.inputs['Color'].default_value = hexrgb(color)
    bg.inputs['Strength'].default_value = strength
    if volume_density > 0:
        vs = nt.nodes.new('ShaderNodeVolumeScatter')
        vs.inputs['Color'].default_value = hexrgb(volume_color)
        vs.inputs['Density'].default_value = volume_density
        vs.inputs['Anisotropy'].default_value = anisotropy
        nt.links.new(vs.outputs[0], nt.nodes['World Output'].inputs['Volume'])
    return w


def camera(name, lens=22.0):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_fit = 'AUTO'
    cd.sensor_width = 36
    cd.clip_start = 0.02
    cd.clip_end = 200
    ob = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    return ob


def look_rot(pos, target, roll=0.0):
    d = Vector(target) - Vector(pos)
    q = d.to_track_quat('-Z', 'Y')
    e = q.to_euler()
    if roll:
        e.rotate_axis('Z', roll)
    return e


def cam_key(cam, frame, pos, target, roll=0.0, lens=None):
    cam.location = pos
    e = look_rot(pos, target, roll)
    # keep euler continuous with previous key
    prev = cam.get('_prev_e')
    if prev is not None:
        e.make_compatible(Euler(prev))
    cam.rotation_euler = e
    cam['_prev_e'] = tuple(e)
    cam.keyframe_insert('location', frame=frame)
    cam.keyframe_insert('rotation_euler', frame=frame)
    if lens is not None:
        cam.data.lens = lens
        cam.data.keyframe_insert('lens', frame=frame)


def bold(ob, path='/System/Library/Fonts/Supplemental/Arial Black.ttf'):
    """Switch a text object to a heavy face (falls back to Blender's default font)."""
    import os
    if os.path.exists(path) and ob.type == 'FONT':
        f = bpy.data.fonts.get('ArialBlack') or bpy.data.fonts.load(path)
        f.name = 'ArialBlack'
        ob.data.font = f
    return ob


def fit(ob, max_w, max_h=None):
    """R10: shrink a text object so it never runs off its board: width <= max_w (and height <= max_h) in its own
    units. Returns the scale applied (1.0 when it already fits)."""
    bpy.context.view_layer.update()
    w, h = ob.dimensions.x, ob.dimensions.y
    k = 1.0
    if w > max_w > 0:
        k = min(k, max_w / w)
    if max_h and h > max_h:
        k = min(k, max_h / h)
    if k < 1.0:
        ob.scale = tuple(c * k for c in ob.scale)
    ob['fit_box'] = [max_w, max_h or 0]
    return k
