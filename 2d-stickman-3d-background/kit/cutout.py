# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""2D cutout characters living in 3D (kit grammar).

A character is a root Empty at its feet that copies the camera rotation (always frontal card).
Children live in the root's local XY plane (x right, y up); local z is layer depth toward camera.
Parts: filled shapes + ink outlines (meshes), rubber-hose limbs (NURBS curves with bevel, keyframable
points), and swappable face parts (eyes/brows/mouth sets toggled with constant keyframes).

Units: metres. Head radius R ~0.21 for an adult.
"""
import math
import bpy
import bmesh
from mathutils import Vector

from look import flat, shaded_head, hexrgb

INK = '#1b1b22'
LAYER = 0.004  # z step between layers

# ---------------------------------------------------------------- 2D geometry

def _mesh_obj(name, verts, faces, mat, parent, z=0.0):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x, y, z) for x, y in verts], [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if mat:
        ob.data.materials.append(mat)
    ob.parent = parent
    return ob


def fill(name, pts, mat, parent, z=0.0):
    """Filled simple polygon (concave ok)."""
    return _mesh_obj(name, pts, [list(range(len(pts)))], mat, parent, z)


def _disc(cx, cy, r, n=14):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def stroke(name, pts, width, mat, parent, z=0.0, closed=False, caps=True):
    """Thick ink line: quads per segment + round discs at joints/caps (overlap is invisible)."""
    verts, faces = [], []
    hw = width / 2
    n = len(pts)
    segs = range(n if closed else n - 1)
    for i in segs:
        a = Vector(pts[i]); b = Vector(pts[(i + 1) % n])
        d = b - a
        if d.length < 1e-9:
            continue
        nrm = Vector((-d.y, d.x)).normalized() * hw
        base = len(verts)
        for p in (a + nrm, b + nrm, b - nrm, a - nrm):
            verts.append((p.x, p.y))
        faces.append([base, base + 1, base + 2, base + 3])
    joints = range(n) if (closed or caps) else range(1, n - 1)
    for i in joints:
        base = len(verts)
        dp = _disc(pts[i][0], pts[i][1], hw, 10)
        verts += dp
        faces.append(list(range(base, base + len(dp))))
    return _mesh_obj(name, verts, faces, mat, parent, z)


def wobble_circle(cx, cy, r, n=72, amp=0.012, seed=0.0, sx=1.0, sy=1.0):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        k = 1 + amp * math.sin(3 * t + seed) + amp * 0.6 * math.sin(5 * t + 2 * seed) + amp * 0.4 * math.sin(2 * t + 1.3 * seed)
        pts.append((cx + r * sx * k * math.cos(t), cy + r * sy * k * math.sin(t)))
    return pts


def ellipse(cx, cy, rx, ry, n=24, a0=0.0, a1=2 * math.pi):
    return [(cx + rx * math.cos(a0 + (a1 - a0) * i / (n - 1 if a1 - a0 < 6.28 else n)),
             cy + ry * math.sin(a0 + (a1 - a0) * i / (n - 1 if a1 - a0 < 6.28 else n))) for i in range(n)]


def bezier2(p0, p1, p2, n=16):
    out = []
    for i in range(n):
        t = i / (n - 1)
        out.append(((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
                    (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]))
    return out


def blob(cx, cy, w, h, top=0.85, bottom=1.0, n=60, pinch=0.0):
    """Bean/pear body: superellipse-ish, wider at the bottom."""
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        c, s = math.cos(t), math.sin(t)
        widen = top if s > 0 else bottom
        x = cx + (w / 2) * widen * (abs(c) ** 0.85) * (1 if c >= 0 else -1)
        y = cy + (h / 2) * (abs(s) ** 0.9) * (1 if s >= 0 else -1)
        pts.append((x, y))
    return pts


# ---------------------------------------------------------------- limbs

def limb(name, pts, width, parent, z=0.0, col=INK):
    """Rubber-hose limb: NURBS curve (order 3, endpoint) with round-ish bevel. Points keyframable."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = width / 2
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (p[0], p[1], z, 1)
    sp.use_endpoint_u = True
    sp.order_u = 3
    sp.resolution_u = 12
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(flat(col))
    ob.parent = parent
    return ob


def key_limb(ob, pts, frame):
    sp = ob.data.splines[0]
    for i, p in enumerate(pts):
        z = sp.points[i].co[2]
        sp.points[i].co = (p[0], p[1], z, 1)
        sp.points[i].keyframe_insert('co', frame=frame)


# ---------------------------------------------------------------- face library

def _face_parts(ch, R, z):
    """Build every face option once; returns dict kind->{option: [objs]}"""
    P = ch.head_obj  # parent faces to the head group
    ink = flat(INK)
    white = flat('#ffffff')
    ex, ey = 0.30 * R, 0.06 * R  # eye centre offsets from head centre
    parts = {'eyes': {}, 'brows': {}, 'mouth': {}}

    def add(kind, opt, ob):
        parts[kind].setdefault(opt, []).append(ob)

    for side in (-1, 1):
        cx = side * ex
        # dot eyes (tall ovals)
        add('eyes', 'dot', fill(f'{ch.name}_eye_dot{side}', ellipse(cx, ey, 0.085 * R, 0.115 * R), ink, P, z))
        # half-lidded smug: lower half ellipse + lid line
        lid_y = ey + 0.015 * R
        half = [(cx - 0.10 * R, lid_y)] + ellipse(cx, lid_y, 0.10 * R, 0.10 * R, 14, math.pi, 2 * math.pi)[1:-1] + [(cx + 0.10 * R, lid_y)]
        add('eyes', 'smug', fill(f'{ch.name}_eye_smug{side}', half, ink, P, z))
        add('eyes', 'smug', stroke(f'{ch.name}_lid{side}', [(cx - 0.15 * R, lid_y + 0.005 * R), (cx + 0.14 * R, lid_y + 0.01 * R)], 0.045 * R, ink, P, z + LAYER))
        # happy arcs
        add('eyes', 'happy', stroke(f'{ch.name}_eye_hap{side}', ellipse(cx, ey - 0.03 * R, 0.10 * R, 0.08 * R, 10, 0.15, math.pi - 0.15), 0.05 * R, ink, P, z))
        # closed lines
        add('eyes', 'closed', stroke(f'{ch.name}_eye_cl{side}', [(cx - 0.10 * R, ey), (cx + 0.10 * R, ey)], 0.05 * R, ink, P, z))
        # wide O O
        add('eyes', 'wide', fill(f'{ch.name}_eye_wW{side}', ellipse(cx, ey + 0.02 * R, 0.16 * R, 0.17 * R, 28), white, P, z))
        add('eyes', 'wide', stroke(f'{ch.name}_eye_wO{side}', ellipse(cx, ey + 0.02 * R, 0.16 * R, 0.17 * R, 28), 0.045 * R, ink, P, z + LAYER, closed=True))
        add('eyes', 'wide', fill(f'{ch.name}_eye_wP{side}', ellipse(cx, ey + 0.0 * R, 0.06 * R, 0.07 * R), ink, P, z + 2 * LAYER))
        # brows
        by = ey + 0.27 * R
        add('brows', 'flat', stroke(f'{ch.name}_brow_f{side}', [(cx - 0.11 * R, by), (cx + 0.11 * R, by + 0.01 * R)], 0.065 * R, ink, P, z))
        lift = 0.07 * R if side > 0 else 0.0
        add('brows', 'raised', stroke(f'{ch.name}_brow_r{side}', [(cx - 0.11 * R, by + lift - 0.01 * R), (cx + 0.11 * R, by + lift + 0.02 * R * side)], 0.065 * R, ink, P, z))
        add('brows', 'angry', stroke(f'{ch.name}_brow_a{side}', [(cx + side * 0.12 * R, by + 0.05 * R), (cx - side * 0.10 * R, by - 0.05 * R)], 0.07 * R, ink, P, z))
        add('brows', 'worried', stroke(f'{ch.name}_brow_w{side}', [(cx + side * 0.12 * R, by - 0.03 * R), (cx - side * 0.10 * R, by + 0.05 * R)], 0.06 * R, ink, P, z))

    my = -0.32 * R
    add('mouth', 'flat', stroke(f'{ch.name}_m_flat', [(-0.07 * R, my), (0.08 * R, my + 0.005 * R)], 0.045 * R, ink, P, z))
    add('mouth', 'smirk', stroke(f'{ch.name}_m_smirk', bezier2((-0.08 * R, my + 0.01 * R), (0.03 * R, my - 0.025 * R), (0.11 * R, my + 0.03 * R), 10), 0.045 * R, ink, P, z))
    add('mouth', 'o', fill(f'{ch.name}_m_o', ellipse(0.01 * R, my, 0.055 * R, 0.065 * R, 18), ink, P, z))
    add('mouth', 'smile', stroke(f'{ch.name}_m_smile', ellipse(0, my + 0.07 * R, 0.17 * R, 0.10 * R, 14, math.pi + 0.35, 2 * math.pi - 0.35), 0.045 * R, ink, P, z))
    # grin: D shape with teeth
    grin = ellipse(0, my + 0.05 * R, 0.24 * R, 0.17 * R, 24, math.pi, 2 * math.pi)
    add('mouth', 'grin', fill(f'{ch.name}_m_grinI', grin, ink, P, z))
    add('mouth', 'grin', fill(f'{ch.name}_m_grinT', [(-0.19 * R, my + 0.045 * R), (0.19 * R, my + 0.045 * R), (0.17 * R, my - 0.03 * R), (-0.17 * R, my - 0.03 * R)], white, P, z + LAYER))
    add('mouth', 'grin', stroke(f'{ch.name}_m_grinL', [(-0.24 * R, my + 0.05 * R), (0.24 * R, my + 0.05 * R)], 0.04 * R, ink, P, z + 2 * LAYER))
    # gritted teeth
    gr = [(-0.15 * R, my + 0.06 * R), (0.15 * R, my + 0.06 * R), (0.15 * R, my - 0.06 * R), (-0.15 * R, my - 0.06 * R)]
    add('mouth', 'gritted', fill(f'{ch.name}_m_grW', gr, white, P, z))
    add('mouth', 'gritted', stroke(f'{ch.name}_m_grO', gr, 0.04 * R, ink, P, z + LAYER, closed=True))
    for xx in (-0.05, 0.05):
        add('mouth', 'gritted', stroke(f'{ch.name}_m_grV{xx}', [(xx * R, my + 0.06 * R), (xx * R, my - 0.06 * R)], 0.025 * R, ink, P, z + LAYER))
    add('mouth', 'gritted', stroke(f'{ch.name}_m_grH', [(-0.15 * R, my), (0.15 * R, my)], 0.025 * R, ink, P, z + LAYER))
    return parts


# ---------------------------------------------------------------- character

class Cutout:
    """Build with a spec dict; animate with pose()/face()/move()."""

    def __init__(self, name, spec, camera, location=(0, 0, 0)):
        self.name = name
        self.spec = spec
        R = self.R = spec.get('head_r', 0.21)
        root = self.root = bpy.data.objects.new(name, None)
        bpy.context.scene.collection.objects.link(root)
        root.location = location
        c = root.constraints.new('COPY_ROTATION')
        c.target = camera
        # cap the lean: a steep camera would tilt the card back around its feet and swing the head ~1 m
        # into walls/rigging behind it. Keep the card within max_tilt of upright.
        mt = math.radians(spec.get('max_tilt', 20.0))
        lim = root.constraints.new('LIMIT_ROTATION')
        lim.use_limit_x = True
        lim.min_x, lim.max_x = math.pi / 2 - mt, math.pi / 2 + mt
        lim.owner_space = 'WORLD'
        self.body =bpy.data.objects.new(name + '_body', None)  # sway pivot at hips
        bpy.context.scene.collection.objects.link(self.body)
        self.body.parent = root
        hip_y = self.hip_y = spec.get('leg_len', 0.78)
        self.body.location = (0, hip_y, 0)
        ink = flat(INK)
        lw = self.lw = spec.get('limb_w', 0.016)
        ow = self.ow = spec.get('outline_w', 0.011)

        # --- legs (behind body)
        self.legs = {}
        for side in (-1, 1):
            hx = side * spec.get('hip_x', 0.045)
            pts = self.leg_pts(side, 0.0)
            self.legs[side] = limb(f'{name}_leg{side}', pts, lw, self.body, z=-LAYER * 2)

        # --- torso
        bw, bh = spec.get('body_w', 0.30), spec.get('body_h', 0.42)
        by = bh / 2 - 0.02
        tor = blob(0, by, bw, bh, top=spec.get('body_top', 0.78), bottom=1.0)
        fill(f'{name}_torso', tor, spec['body_mat'], self.body, z=0)
        stroke(f'{name}_torsoO', tor, ow, ink, self.body, z=LAYER * 3, closed=True)
        self.torso_pts = tor
        self.body_w, self.body_h = bw, bh
        n_before = set(bpy.data.objects.keys())
        for i, dec in enumerate(spec.get('torso_decor', [])):
            dec(self, self.body, LAYER * (4 + i))
        self.decor_names = [n for n in bpy.data.objects.keys() if n not in n_before]   # front clothes (back views hide them)

        # --- arms (in front of torso)
        self.arms = {}
        for side in (-1, 1):
            self.arms[side] = limb(f'{name}_arm{side}', self.arm_rest(side), lw, self.body, z=LAYER * 12)
        self.hands = {}
        for side in (-1, 1):
            hb = bpy.data.objects.new(f'{name}_hand{side}', None)
            bpy.context.scene.collection.objects.link(hb)
            hb.parent = self.body
            hb.location = (*self.arm_rest(side)[-1], LAYER * 13)
            self.hands[side] = hb
            if spec.get('hand_dots', True):
                d = fill(f'{name}_handdot{side}', _disc(0, 0, lw * 1.25, 14), ink, hb, 0)

        # --- head group (pivot at neck)
        hg = self.head_obj = bpy.data.objects.new(name + '_head', None)
        bpy.context.scene.collection.objects.link(hg)
        hg.parent = self.body
        neck = bh - 0.05
        hg.location = (0, neck + R * 0.92, LAYER * 16)
        rig = spec.get('head_rig')         # opt-in generated head (engine/seeded); no rig = the round head below, as ever
        if rig:
            rig.build(self)
            return
        hp = wobble_circle(0, 0, R, seed=spec.get('seed', 0.7))
        hmat = shaded_head(spec.get('skin', '#f7f7f5'), spec.get('skin_shade', '#d5d9df'), name + '_skin')
        for back in spec.get('hair_back', []):
            back(self, hg, -LAYER)
        fill(f'{name}_headF', hp, hmat, hg, 0)
        for i, hd in enumerate(spec.get('head_decor', [])):
            hd(self, hg, LAYER * (1 + i))
        stroke(f'{name}_headO', hp, ow * 1.05, ink, hg, LAYER * 6, closed=True)
        self.face = _face_parts(self, R, LAYER * 8)
        for i, hd in enumerate(spec.get('head_top', [])):
            hd(self, hg, LAYER * (12 + i))
        self.set_face(spec.get('eyes', 'dot'), spec.get('brows', 'flat'), spec.get('mouth', 'flat'), None)

    # ---- default poses
    def leg_pts(self, side, phase):
        L = self.spec.get('leg_len', 0.78)
        hx = side * self.spec.get('hip_x', 0.05)
        fx = hx + side * 0.03 + math.sin(phase) * 0.10 * side * 0
        return [(hx, 0.02), (hx + side * 0.01, -L * 0.5), (fx, -L + 0.02), (fx + 0.055 * side, -L)]

    def arm_rest(self, side):
        sx = side * self.body_w * 0.42
        sy = self.body_h * 0.62
        return [(sx, sy), (sx + side * 0.07, sy - 0.17), (sx + side * 0.05, sy - 0.33)]

    # ---- animation API
    def set_face(self, eyes=None, brows=None, mouth=None, frame=None):
        want = {'eyes': eyes, 'brows': brows, 'mouth': mouth}
        for kind, opts in self.face.items():
            sel = want[kind]
            if sel is None and frame is not None:
                continue
            for opt, obs in opts.items():
                hide = (opt != sel)
                for ob in obs:
                    ob.hide_render = hide
                    ob.hide_viewport = hide
                    if frame is not None:
                        ob.keyframe_insert('hide_render', frame=frame)
                        ob.keyframe_insert('hide_viewport', frame=frame)

    def arm(self, side, pts, frame):
        key_limb(self.arms[side], pts, frame)
        h = self.hands[side]
        h.location = (pts[-1][0], pts[-1][1], h.location.z)
        h.keyframe_insert('location', frame=frame)

    def leg(self, side, pts, frame):
        key_limb(self.legs[side], pts, frame)

    def key_root(self, frame, loc=None, rot=None):
        if loc is not None:
            self.root.location = loc
            self.root.keyframe_insert('location', frame=frame)
        if rot is not None:  # in-plane lean of the card (radians) applied to body pivot
            self.body.rotation_euler = (0, 0, rot)
            self.body.keyframe_insert('rotation_euler', frame=frame)

    def key_body(self, frame, dy=0.0, rot=0.0, sx=1.0, sy=1.0):
        self.body.location = (0, self.hip_y + dy, 0)
        self.body.rotation_euler = (0, 0, rot)
        self.body.scale = (sx, sy, 1)
        self.body.keyframe_insert('location', frame=frame)
        self.body.keyframe_insert('rotation_euler', frame=frame)
        self.body.keyframe_insert('scale', frame=frame)

    def visible(self, on, frame):
        for ob in [self.root] + list(self.root.children_recursive):
            ob.hide_render = not on
            ob.keyframe_insert('hide_render', frame=frame)
