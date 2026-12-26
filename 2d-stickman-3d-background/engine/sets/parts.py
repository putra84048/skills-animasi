# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Shared set-building helpers: MB (mesh builder), metal paint, see-through glass."""
import math

import bmesh
import bpy
from mathutils import Vector, Matrix

import look
from look import hexrgb

TAU = 2 * math.pi


class MB:
    """Many primitives -> ONE mesh object with several materials (keeps object count low)."""

    def __init__(self):
        self.bm = bmesh.new()
        self.mats = []

    def mi(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def _tag(self, faces, mat, smooth=False):
        idx = self.mi(mat)
        for f in faces:
            f.material_index = idx
            f.smooth = smooth

    def _faces_of(self, verts):
        fs = set()
        for v in verts:
            fs.update(v.link_faces)
        return fs

    def box(self, x0, x1, y0, y1, z0, z1, mat):
        M = Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)) @ \
            Matrix.Diagonal((abs(x1 - x0), abs(y1 - y0), abs(z1 - z0), 1))
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        self._tag(self._faces_of(r['verts']), mat)

    def seg(self, p0, p1, w, h, mat):
        """Box beam from p0 to p1 (w horizontal across, h the other way)."""
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        L = d.length
        if L < 1e-6:
            return
        a = d / L
        up = Vector((0, 0, 1)) if abs(a.z) < 0.95 else Vector((1, 0, 0))
        side = up.cross(a).normalized()
        up2 = a.cross(side).normalized()
        R = Matrix((a * L, side * w, up2 * h)).transposed()
        M = Matrix.Translation((p0 + p1) / 2) @ R.to_4x4()
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        self._tag(self._faces_of(r['verts']), mat)

    def cyl(self, p0, p1, r, mat, seg=16, r1=None, smooth=True):
        """Cylinder/cone from p0 (radius r) to p1 (radius r1)."""
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        L = d.length
        if L < 1e-6:
            return
        q = d.normalized().to_track_quat('Z', 'Y')
        M = Matrix.Translation((p0 + p1) / 2) @ q.to_matrix().to_4x4()
        res = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r,
                                    radius2=r if r1 is None else r1, depth=L, matrix=M)
        fs = self._faces_of(res['verts'])
        idx = self.mi(mat)
        for f in fs:
            f.material_index = idx
            f.smooth = smooth and len(f.verts) == 4
        return fs

    def sphere(self, c, r, mat, seg=24, rings=12, smooth=True):
        M = Matrix.Translation(Vector(c))
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=rings, radius=r, matrix=M)
        self._tag(self._faces_of(res['verts']), mat, smooth)

    def loft(self, loops, mat, caps=(True, True), side_mats=None, smooth=False, cap_mat=None):
        """Loops = list of [Vector, ...] (equal counts, CCW seen from +Z). Side quads between loops, optional caps.
        side_mats: optional per-band material list (len(loops)-1)."""
        V = [[self.bm.verts.new(Vector(p)) for p in lp] for lp in loops]
        n = len(V[0])
        for b in range(len(V) - 1):
            idx = self.mi(side_mats[b] if side_mats else mat)
            for k in range(n):
                f = self.bm.faces.new((V[b][k], V[b][(k + 1) % n], V[b + 1][(k + 1) % n], V[b + 1][k]))
                f.material_index = idx
                f.smooth = smooth
        ci = self.mi(cap_mat or mat)
        if caps[0]:
            f = self.bm.faces.new(list(reversed(V[0])))
            f.material_index = ci
        if caps[1]:
            f = self.bm.faces.new(V[-1])
            f.material_index = ci
        return V

    def prism(self, pts, z0, z1, mat, cap_mat=None, caps=(True, True), smooth=False):
        return self.loft([[(x, y, z0) for x, y in pts], [(x, y, z1) for x, y in pts]], mat, caps=caps,
                         smooth=smooth, cap_mat=cap_mat)

    def slab_ring(self, outer, inner, z0, z1, mat, edge_mat=None, hole_mat=None):
        """Flat slab with a hole: outer/inner outlines from ring_pts (matched counts)."""
        n = len(outer)
        Ob = [self.bm.verts.new((x, y, z0)) for x, y in outer]
        Ot = [self.bm.verts.new((x, y, z1)) for x, y in outer]
        Ib = [self.bm.verts.new((x, y, z0)) for x, y in inner]
        It = [self.bm.verts.new((x, y, z1)) for x, y in inner]
        im, ie, ih = self.mi(mat), self.mi(edge_mat or mat), self.mi(hole_mat or mat)
        for k in range(n):
            j = (k + 1) % n
            for quad, idx in (((Ot[k], Ot[j], It[j], It[k]), im), ((Ob[j], Ob[k], Ib[k], Ib[j]), im),
                              ((Ob[k], Ob[j], Ot[j], Ot[k]), ie), ((Ib[j], Ib[k], It[k], It[j]), ih)):
                f = self.bm.faces.new(quad)
                f.material_index = idx

    def lathe(self, prof, mat, c=(0, 0, 0), seg=32, smooth=True, cap_top=False, cap_bot=False):
        """Revolve (r, z) profile around Z at c."""
        cx, cy, cz = c
        loops = [[(cx + r * math.cos(TAU * k / seg), cy + r * math.sin(TAU * k / seg), cz + z) for k in range(seg)]
                 for r, z in prof]
        return self.loft(loops, mat, caps=(cap_bot, cap_top), smooth=smooth)

    def torus(self, c, R, r, mat, seg=48, rseg=6):
        cx, cy, cz = c
        ring = []
        for i in range(seg):
            a = TAU * i / seg
            ring.append([self.bm.verts.new((cx + (R + r * math.cos(TAU * j / rseg)) * math.cos(a),
                                            cy + (R + r * math.cos(TAU * j / rseg)) * math.sin(a),
                                            cz + r * math.sin(TAU * j / rseg))) for j in range(rseg)])
        idx = self.mi(mat)
        for i in range(seg):
            for j in range(rseg):
                f = self.bm.faces.new((ring[i][j], ring[(i + 1) % seg][j], ring[(i + 1) % seg][(j + 1) % rseg],
                                       ring[i][(j + 1) % rseg]))
                f.material_index = idx
                f.smooth = True

    def obj(self, name, parent=None, coll=None):
        me = bpy.data.meshes.new(name)
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces[:])
        self.bm.normal_update()
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        ob = bpy.data.objects.new(name, me)
        (coll or bpy.context.scene.collection).objects.link(ob)
        ob.parent = parent
        return ob


def metal(hexcol, rough=0.35, metallic=0.7, name=None, emit=0.0):
    m = look.paint(hexcol, rough, name)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Specular IOR Level'].default_value = 0.5
    if emit:
        b.inputs['Emission Color'].default_value = hexrgb(hexcol)
        b.inputs['Emission Strength'].default_value = emit
    return m


def glass_mat(name, tint='#bfeff2', alpha=0.14, edge=0.45, rough=0.04):
    """See-through EEVEE glass: blended, mostly transparent face-on, a bit more reflective at grazing angles."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    try:
        m.surface_render_method = 'BLENDED'
    except Exception:
        pass
    try:
        m.use_backface_culling = False
        m.use_transparency_overlap = True
    except Exception:
        pass
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = hexrgb(tint)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = 0.5
    lw = N.new('ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.35
    mr = N.new('ShaderNodeMapRange')
    mr.inputs['To Min'].default_value = alpha
    mr.inputs['To Max'].default_value = alpha + edge
    L.new(lw.outputs['Fresnel'], mr.inputs['Value'])
    L.new(mr.outputs[0], b.inputs['Alpha'])
    return m
