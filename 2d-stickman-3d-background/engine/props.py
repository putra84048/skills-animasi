# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""2D hand props for the cutout world (flat camera-facing drawings, ink outline, flat fills, one highlight).

Every prop is built in its parent's local XY plane (x right, y up, z = layer depth toward camera), like the
stopwatch in shots/c4_pilot.py.  Structure:

    root  (Empty; location/scale; COPY_ROTATION to ctx.cam when it has no parent)
     └─ pivot (Empty; in-plane rotation — tilt() and throw() spin this)
         └─ drawing meshes (one mesh per prop, several flat materials) + handles (e.g. 'spout')

    jug = props.make(ctx, 'jug', parent=actor.hands[1], cork=False)
    props.tilt(ctx, jug, [(0.0, 0), (0.4, -115)])          # pour: degrees, clockwise = negative
    props.pour_stream(ctx, props.handle(jug, 'spout'), 0.4, 2.5)
    hook = props.make(ctx, 'hook', loc=(3, 0, 4), rope=0.5)  # free prop: faces the camera itself
    props.throw(ctx, hook, [(3, 0, 4), (1, 0, 3.2), (0, 0, 1.4)], 0.0, 0.8)

Units metres at scale 1.  Absolute times in seconds (ctx.F -> frames).
"""
import math, os, sys
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
_KIT = os.path.join(os.path.dirname(HERE), 'kit')
if _KIT not in sys.path:
    sys.path.insert(0, _KIT)

from look import flat
from cutout import INK, LAYER, _disc, ellipse, bezier2, wobble_circle

OW = 0.010          # prop ink outline width (characters use 0.011-0.015)
SUB = LAYER / 2     # z step between layers inside one prop drawing
EPS = 1e-3          # "invisible" scale (avoid singular matrices)
FONT_HEAVY = '/System/Library/Fonts/Supplemental/Arial Black.ttf'

ROPE = '#c9a26b'
ROPE_DARK = '#8a6a3c'

_count = {}


def uname(base):
    _count[base] = _count.get(base, 0) + 1
    return f'{base}{_count[base]}'


# ================================================================== drawing (one mesh, many flat materials)

class Draw:
    """Accumulate filled polygons and ink strokes into ONE mesh object (material slot per colour)."""

    def __init__(self):
        self.v, self.f, self.fm, self.mats = [], [], [], []

    def _mi(self, col):
        m = col if isinstance(col, bpy.types.Material) else flat(col)
        if m not in self.mats:
            self.mats.append(m)
        return self.mats.index(m)

    def fill(self, pts, col, z):
        mi = self._mi(col)
        b = len(self.v)
        self.v += [(x, y, z) for x, y in pts]
        self.f.append(list(range(b, b + len(pts))))
        self.fm.append(mi)

    def stroke(self, pts, w, col, z, closed=False, caps=True):
        """Thick line: quads per segment + round discs at joints (same as cutout.stroke)."""
        mi = self._mi(col)
        hw = w / 2
        n = len(pts)
        for i in range(n if closed else n - 1):
            a = Vector(pts[i]); b = Vector(pts[(i + 1) % n])
            d = b - a
            if d.length < 1e-9:
                continue
            nr = Vector((-d.y, d.x)).normalized() * hw
            base = len(self.v)
            for p in (a + nr, b + nr, b - nr, a - nr):
                self.v.append((p.x, p.y, z))
            self.f.append([base, base + 1, base + 2, base + 3]); self.fm.append(mi)
        joints = range(n) if (closed or caps) else range(1, n - 1)
        for i in joints:
            base = len(self.v)
            dp = _disc(pts[i][0], pts[i][1], hw, 10)
            self.v += [(x, y, z) for x, y in dp]
            self.f.append(list(range(base, base + len(dp)))); self.fm.append(mi)

    def shape(self, pts, col, z, ow=OW, ink=INK):
        """Filled polygon + closed ink outline one sub-layer above."""
        self.fill(pts, col, z)
        self.stroke(pts, ow, ink, z + SUB, closed=True)

    def inked(self, pts, w, col, z, ow=OW, closed=False):
        """Coloured thick line with an ink border (ink stroke under, colour stroke on top)."""
        self.stroke(pts, w + 2 * ow, INK, z, closed=closed)
        self.stroke(pts, w, col, z + SUB, closed=closed)

    def rope(self, pts, w, z, ow=OW * 0.8, closed=False, col=ROPE, twist=ROPE_DARK):
        """Rope: inked strand + diagonal twist ticks."""
        self.inked(pts, w, col, z, ow, closed)
        P = [Vector(p) for p in pts] + ([Vector(pts[0])] if closed else [])
        step, acc = w * 1.1, w * 0.5
        for a, b in zip(P, P[1:]):
            d = b - a
            L = d.length
            if L < 1e-9:
                continue
            t = d / L
            nrm = Vector((-t.y, t.x))
            s = acc
            while s < L:
                c = a + t * s
                u = (t * 0.35 + nrm * 0.5) * w * 0.8
                self.stroke([tuple(c - u), tuple(c + u)], w * 0.22, twist, z + 2 * SUB, caps=False)
                s += step
            acc = s - L

    def build(self, name, parent, shadow=True):
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.v, [], self.f)
        for m in self.mats:
            me.materials.append(m)
        for poly, mi in zip(me.polygons, self.fm):
            poly.material_index = mi
        me.update()
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        ob.parent = parent
        ob.visible_shadow = shadow
        return ob


def label_text(name, body, parent, loc, size, col, rot=0.0, offset=0.0, font=FONT_HEAVY):
    """Flat text in the parent's XY plane (Arial Black by default). offset>0 fattens glyphs (ink outline copy)."""
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.extrude = 0.0
    cu.offset = offset
    try:
        cu.font = bpy.data.fonts.load(font, check_existing=True)
    except Exception:
        pass
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    ob.location = loc
    ob.rotation_euler = (0, 0, rot)
    ob.data.materials.append(flat(col) if isinstance(col, str) else col)
    ob.visible_shadow = False
    return ob


# ================================================================== geometry helpers

def catmull(ctrl, n=8, closed=False):
    """Smooth polyline through control points (Catmull-Rom)."""
    P = [Vector(p) for p in ctrl]
    m = len(P)
    out = []
    segs = m if closed else m - 1
    for i in range(segs):
        p0 = P[(i - 1) % m] if (closed or i > 0) else P[0]
        p1 = P[i % m]
        p2 = P[(i + 1) % m]
        p3 = P[(i + 2) % m] if (closed or i + 2 < m) else P[-1]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            q = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
            out.append(tuple(q))
    if not closed:
        out.append(tuple(P[-1]))
    return out


def _hw_func(profile):
    """profile = [(halfwidth, y)] ascending y -> f(y) linear interp."""
    def f(y):
        if y <= profile[0][1]:
            return profile[0][0]
        for (wa, ya), (wb, yb) in zip(profile, profile[1:]):
            if y <= yb:
                u = (y - ya) / max(1e-9, yb - ya)
                return wa + (wb - wa) * u
        return profile[-1][0]
    return f


def lathe(profile, n=48):
    """Symmetric outline from a right-half profile [(hw, y)...] bottom->top (smoothed)."""
    sm = catmull([(w, y) for w, y in profile], n=6)
    right = [(w, y) for w, y in sm]
    left = [(-w, y) for w, y in reversed(sm)]
    return right + left, _hw_func(sm)


def shift(pts, dx, dy):
    return [(x + dx, y + dy) for x, y in pts]


def rot2(pts, a, cx=0.0, cy=0.0):
    c, s = math.cos(a), math.sin(a)
    return [(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c) for x, y in pts]


def teardrop(r, tip, cx=0.0, cy=0.0, n=14):
    """Drop with a round bottom (radius r at cx,cy) and a point at height `tip` above the centre."""
    pts = [(cx, cy + tip)]
    for j in range(n + 1):
        a = math.radians(35 - 250 * j / n)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def star(cx, cy, r_out, r_in, n=4, a0=math.pi / 2, jitter=None):
    pts = []
    for i in range(2 * n):
        r = r_out if i % 2 == 0 else r_in
        if jitter:
            r *= jitter[i % len(jitter)]
        a = a0 + math.pi * i / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


# ================================================================== keyframe helpers

class interp:
    """with interp('LINEAR'): keyframe_insert(...)  — sets the interpolation of NEW keys."""

    def __init__(self, mode):
        self.mode = mode

    def __enter__(self):
        e = bpy.context.preferences.edit
        self.old = e.keyframe_new_interpolation_type
        e.keyframe_new_interpolation_type = self.mode

    def __exit__(self, *a):
        bpy.context.preferences.edit.keyframe_new_interpolation_type = self.old


def key_scale(ob, keys, axes='xyz'):
    """keys: [(frame, s)] ; s may be a number (applied to axes) or a tuple."""
    base = tuple(ob.scale)
    for f, s in keys:
        if isinstance(s, (int, float)):
            v = list(base)
            for i, a in enumerate('xyz'):
                if a in axes:
                    v[i] = s
            ob.scale = v
        else:
            ob.scale = s
        ob.keyframe_insert('scale', frame=f)


def key_loc(ob, keys):
    for f, p in keys:
        ob.location = p
        ob.keyframe_insert('location', frame=f)


def key_rotz(ob, keys):
    for f, a in keys:
        ob.rotation_euler.z = a
        ob.keyframe_insert('rotation_euler', index=2, frame=f)


def key_hide(obs, keys):
    """keys: [(frame, hidden_bool)] for every object in obs (constant interpolation)."""
    for ob in obs:
        for f, h in keys:
            ob.hide_render = h
            ob.keyframe_insert('hide_render', frame=f)


def face_cam(ob, ctx):
    c = ob.constraints.new('COPY_ROTATION')
    c.target = ctx.cam
    return c


def follow(ob, at):
    """Place ob at a world point (tuple) or keep it on an Empty/object (COPY_LOCATION)."""
    if isinstance(at, bpy.types.Object):
        c = ob.constraints.new('COPY_LOCATION')
        c.target = at
        c.use_offset = True       # ob.location becomes an offset from the target (world axes)
        ob.location = (0, 0, 0)
    else:
        ob.location = at


def handle(root, name):
    """Find a named handle (e.g. 'spout', 'pivot') under a prop root."""
    if name == 'pivot':
        return root.get('pivot') or root
    for ob in root.children_recursive:
        if ob.name.split('.')[-1] == name or ob.name.endswith('_' + name):
            return ob
    raise KeyError(f'{root.name} has no handle {name!r}')


def _empty(name, parent=None, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.empty_display_size = 0.05
    e.parent = parent
    e.location = loc
    return e


# ================================================================== the props

def _jug(P, nm, cork=True, label='OIL', grip_dot=None, **kw):
    """Stoneware crock jug ~0.35 m, origin at the handle grip; body extends to +x."""
    d = Draw()
    prof = [(0.080, 0.0), (0.104, 0.045), (0.115, 0.10), (0.106, 0.155), (0.080, 0.195),
            (0.048, 0.225), (0.038, 0.250), (0.038, 0.268), (0.050, 0.275), (0.050, 0.292)]
    body, hw = lathe(prof)
    ox, oy = 0.152, -0.150                       # body centre axis relative to the grip
    B = lambda pts: shift(pts, ox, oy)
    # handle (behind the body): inked loop on the -x side
    hpts = catmull([(-0.090, 0.200), (-0.140, 0.205), (-0.158, 0.150), (-0.140, 0.090), (-0.105, 0.075)], n=6)
    d.inked(B(hpts), 0.020, '#d8c49c', 0.0, OW)
    # body
    d.fill(B(body), '#e2cfa6', 3 * SUB)
    # brown dip glaze on the top with a wavy drip edge
    yg = 0.165
    gl = [(hw(y), y) for y in [yg + (0.292 - yg) * i / 12 for i in range(13)]]
    gl += [(-w, y) for w, y in reversed(gl)]
    edge = []
    for i in range(21):
        x = -hw(yg) + 2 * hw(yg) * i / 20
        edge.append((x, yg - 0.010 - 0.012 * abs(math.sin(i * 1.3)) * (1 if i % 3 else 1.8)))
    d.fill(B(gl + edge), '#8b5a32', 4 * SUB)
    # glaze highlight + body highlight (one highlight family, left-upper)
    d.stroke(B(bezier2((-0.070, 0.205), (-0.085, 0.175), (-0.090, 0.150), 8)), 0.010, '#b98552', 5 * SUB)
    d.stroke(B(bezier2((-0.085, 0.120), (-0.098, 0.070), (-0.078, 0.030), 10)), 0.013, '#fbf3e0', 5 * SUB)
    # mouth (open) / cork
    if cork:
        ck = [(-0.032, 0.288), (0.032, 0.288), (0.036, 0.336), (0.030, 0.344), (-0.030, 0.344), (-0.036, 0.336)]
        d.shape(B(ck), '#b47a45', 1 * SUB)
        d.stroke(B([(-0.012, 0.300), (-0.014, 0.330)]), 0.007, '#d9a874', 2 * SUB + SUB / 2)
    else:   # open mouth: a dark lip-ring opening with golden oil showing inside (reads as "open" when tipped)
        d.fill(B(ellipse(0, 0.290, 0.044, 0.013, 20)), '#2a1a0c', 6 * SUB)
        d.fill(B(ellipse(0, 0.288, 0.030, 0.008, 18)), '#e8b830', 6 * SUB + SUB / 2)
    # outline over everything
    d.stroke(B(body), OW * 1.15, INK, 7 * SUB, closed=True)
    # painted label patch (hand-painted, slightly crooked)
    lab = [(-0.066, 0.052), (0.064, 0.048), (0.068, 0.122), (-0.062, 0.128)]
    lab = rot2(catmull(lab, n=3, closed=True), -0.05, 0, 0.09)
    d.shape(B(lab), '#f4e7c3', 8 * SUB, ow=OW * 0.7)
    if grip_dot:
        d.fill(_disc(0, 0, grip_dot, 16), INK, 14 * SUB)
    ob = d.build(nm + '_draw', P)
    if label:
        label_text(nm + '_label', label, P, (ox + 0.002, oy + 0.087, 10 * SUB), 0.050, '#a3281b', rot=-0.05)
    # spout handle: the cork top when corked; just inside the open mouth otherwise, so a pour stream (drawn behind
    # the jug) visibly comes out of the neck rather than starting on the lip
    _empty(nm + '_spout', P, (ox, oy + (0.296 if cork else 0.282), 0))
    return ob


def _hook(P, nm, rope=0.0, **kw):
    """Three-pronged grappling hook ~0.4 m; origin at the shaft centre; ring on top (+y)."""
    d = Draw()
    iron, hi = '#5d6b78', '#a9bac7'
    w = 0.026
    # optional trailing rope from the ring (behind)
    if rope:
        rp = catmull([(0, 0.21), (0.03, 0.21 + rope * 0.35), (-0.03, 0.21 + rope * 0.7), (0.01, 0.21 + rope)], n=6)
        d.rope(rp, 0.022, 0.0)
    # ring + short shank
    d.inked(ellipse(0, 0.205, 0.040, 0.040, 24), 0.016, iron, 3 * SUB, closed=True)
    d.inked([(0, 0.168), (0, -0.090)], w, iron, 3 * SUB)
    # four tines curling tightly upward like a claw: outer pair in front, inner pair (darker) behind
    dark = '#46525d'
    for s_ in (-1, 1):
        inner = catmull([(0, -0.085), (s_ * 0.030, -0.135), (s_ * 0.062, -0.120), (s_ * 0.070, -0.040)], n=6)
        d.inked(inner, w * 0.8, dark, 0)
        d.shape([(s_ * 0.070, -0.005), (s_ * 0.052, -0.050), (s_ * 0.088, -0.048)], dark, 1 * SUB)
    for s_ in (-1, 1):
        outer = catmull([(0, -0.090), (s_ * 0.060, -0.150), (s_ * 0.120, -0.128), (s_ * 0.135, -0.030)], n=6)
        d.inked(outer, w * 0.95, iron, 5 * SUB)
        d.shape([(s_ * 0.130, 0.025), (s_ * 0.112, -0.035), (s_ * 0.160, -0.030)], iron, 7 * SUB)
    # crown boss + highlights
    d.shape(_disc(0, -0.100, 0.030, 18), iron, 9 * SUB)
    d.stroke([(-0.006, 0.150), (-0.006, -0.070)], 0.006, hi, 9 * SUB)
    d.stroke(ellipse(0, 0.205, 0.040, 0.040, 10, 2.0, 3.0), 0.005, hi, 9 * SUB)
    d.stroke(ellipse(-0.006, -0.094, 0.016, 0.016, 8, 2.0, 3.4), 0.005, hi, 11 * SUB)
    return d.build(nm + '_draw', P)


def _cannonball(P, nm, r=0.09, **kw):
    d = Draw()
    d.fill(_disc(0, 0, r, 40), '#2b2c34', 0)
    d.fill(ellipse(0.012, -0.012, r * 0.86, r * 0.86, 36), '#3b3e4a', SUB)          # rim light
    d.fill(ellipse(0, 0, r * 0.84, r * 0.84, 36), '#2b2c34', 2 * SUB)
    hl = rot2(ellipse(-0.034, 0.036, 0.026, 0.014, 18), 0.75, -0.034, 0.036)
    d.fill(hl, '#ffffff', 3 * SUB)
    d.fill(_disc(-0.010, 0.056, 0.006, 10), '#ffffff', 3 * SUB)
    d.stroke(_disc(0, 0, r, 40), OW * 1.1, '#101015', 4 * SUB, closed=True)
    return d.build(nm + '_draw', P)


def _rope_coil(P, nm, **kw):
    d = Draw()
    w = 0.026
    d.fill(ellipse(0, 0.06, 0.10, 0.030, 24), '#4a3520', 0)                          # dark hole
    for k, (rx, ry, y) in enumerate([(0.175, 0.062, 0.000), (0.168, 0.058, 0.030), (0.160, 0.054, 0.060)]):
        d.rope(ellipse(0, y, rx, ry, 40), w, (1 + 4 * k) * SUB, closed=True)
    tail = catmull([(0.15, 0.03), (0.22, -0.01), (0.26, -0.05), (0.31, -0.04)], n=5)
    d.rope(tail, w, 14 * SUB)
    d.stroke(bezier2((-0.12, 0.095), (-0.05, 0.115), (0.03, 0.112), 8), 0.006, '#f1d9a8', 17 * SUB)
    return d.build(nm + '_draw', P)


def _spyglass(P, nm, **kw):
    d = Draw()
    brass, dark, hi = '#e0aa35', '#9c6a1a', '#fff0b0'
    segs = [(-0.19, -0.04, 0.036), (-0.04, 0.08, 0.029), (0.08, 0.18, 0.022)]
    for i, (x0, x1, r) in enumerate(segs):
        z = (i * 4) * SUB
        d.shape([(x0, -r), (x1, -r), (x1, r), (x0, r)], brass, z)
        d.shape([(x1 - 0.016, -r - 0.004), (x1, -r - 0.004), (x1, r + 0.004), (x1 - 0.016, r + 0.004)], dark, z + 2 * SUB, ow=OW * 0.6)
        d.stroke([(x0 + 0.012, r * 0.45), (x1 - 0.024, r * 0.45)], 0.006, hi, z + 2 * SUB)
    # objective lens end + eyepiece
    d.shape(ellipse(-0.19, 0, 0.012, 0.036, 16), '#9fe0ff', 13 * SUB, ow=OW * 0.7)
    d.shape([(0.18, -0.014), (0.205, -0.012), (0.205, 0.012), (0.18, 0.014)], dark, 13 * SUB, ow=OW * 0.7)
    return d.build(nm + '_draw', P)


def _spoon(P, nm, **kw):
    """Wooden spoon ~0.30 m, origin at the grip (lower handle); bowl up."""
    d = Draw()
    wood, inner, hi = '#cf9152', '#a96e36', '#f3c992'
    hd = [(-0.010, -0.090), (0.010, -0.090), (0.012, 0.105), (-0.012, 0.105)]
    d.shape(catmull(hd, n=3, closed=True), wood, 0)
    bowl = wobble_circle(0, 0.150, 0.046, n=40, amp=0.02, sy=1.35)
    d.shape(bowl, wood, 2 * SUB)
    d.fill(wobble_circle(0.002, 0.146, 0.032, n=32, amp=0.02, sy=1.30), inner, 4 * SUB)
    d.stroke([(-0.003, -0.07), (-0.003, 0.09)], 0.005, hi, 4 * SUB)
    d.stroke(bezier2((-0.022, 0.170), (-0.026, 0.150), (-0.020, 0.130), 6), 0.006, hi, 5 * SUB)
    return d.build(nm + '_draw', P)


def _bottle(P, nm, cork=True, **kw):
    """Green glass bottle ~0.32 m, origin at the body centre."""
    d = Draw()
    prof = [(0.050, 0.0), (0.056, 0.012), (0.056, 0.160), (0.046, 0.200), (0.022, 0.235),
            (0.019, 0.280), (0.024, 0.286), (0.024, 0.298)]
    body, hw = lathe(prof)
    B = lambda pts: shift(pts, 0, -0.12)
    if cork:
        d.shape(B([(-0.017, 0.290), (0.017, 0.290), (0.019, 0.325), (-0.019, 0.325)]), '#b47a45', 0)
    d.fill(B(body), '#3f9e5d', 2 * SUB)
    d.fill(B([(-0.050, 0.012), (0.050, 0.012), (0.054, 0.105), (-0.054, 0.105)]), '#2f7d48', 3 * SUB)   # liquid
    d.shape(B([(-0.040, 0.040), (0.040, 0.040), (0.040, 0.095), (-0.040, 0.095)]), '#f4e7c3', 4 * SUB, ow=OW * 0.6)
    d.stroke(B(bezier2((-0.036, 0.150), (-0.040, 0.120), (-0.038, 0.110), 6)), 0.010, '#d9ffe6', 6 * SUB)
    d.stroke(B([(-0.010, 0.245), (-0.011, 0.275)]), 0.006, '#d9ffe6', 6 * SUB)
    d.stroke(B(body), OW, INK, 7 * SUB, closed=True)
    return d.build(nm + '_draw', P)


# ------------------------------------------------------------------ office props (cigar, coffee, wineglass, blueprint)
# Hand props below are drawn in the RIGHT-HAND convention (origin = grip; the "business end" of a cup faces the body
# centre, -x; a cigar's ember points outward, +x). make(..., flip=True) mirrors them for the left hand (actors.py
# does this automatically for HANDED kinds held in the left hand).

EMBER = '#ff5a14'


def _cigar(P, nm, grip='hand', grip_dot=None, **kw):
    """Fat cartoon cigar ~0.17 m: brown leaf wrap, red/gold band at the mouth end, grey ash, glowing ember (bloom).
    grip='hand': origin ~1/3 along (between the fingers); grip='mouth': origin at the mouth end (for the head).
    Handles: 'ember' (the lit tip; smoke rises from here)."""
    d = Draw()
    x0, x1, r = -0.050, 0.120, 0.019
    if grip == 'mouth':
        x0, x1 = 0.0, 0.170
    leaf, dark, hi = '#7b4a28', '#5a3219', '#b07a4a'
    d.fill(ellipse(x0 + 0.004, 0, 0.006, r * 0.86, 12, math.pi / 2, 3 * math.pi / 2) +
           [(x1 - 0.024, -r), (x1 - 0.024, r)], leaf, 0)
    # leaf wrap: diagonal darker ticks
    k = 0
    xx = x0 + 0.030
    while xx < x1 - 0.034:
        d.stroke([(xx - 0.006, -r * 0.85), (xx + 0.008, r * 0.85)], 0.0035, dark, 2 * SUB, caps=False)
        xx += 0.022
        k += 1
    d.stroke([(x0 + 0.010, r * 0.45), (x1 - 0.030, r * 0.45)], 0.005, hi, 2 * SUB)
    # band (red with gold edges) near the mouth end
    bx = x0 + 0.016
    d.fill([(bx, -r * 0.95), (bx + 0.020, -r), (bx + 0.020, r), (bx, r * 0.95)], '#c4302b', 3 * SUB)
    d.stroke([(bx, -r * 0.95), (bx, r * 0.95)], 0.004, '#f2c12e', 4 * SUB, caps=False)
    d.stroke([(bx + 0.020, -r), (bx + 0.020, r)], 0.004, '#f2c12e', 4 * SUB, caps=False)
    d.fill(_disc(bx + 0.010, 0, 0.0055, 10), '#f2c12e', 4 * SUB)
    # ash + ember
    ax = x1 - 0.024
    d.shape([(ax, -r), (x1 - 0.004, -r * 0.95), (x1 - 0.004, r * 0.95), (ax, r)], '#a7a7ae', 1 * SUB, ow=OW * 0.8)
    d.stroke([(ax + 0.006, -r * 0.6), (ax + 0.006, r * 0.4)], 0.003, '#7d7d86', 3 * SUB, caps=False)
    d.fill(ellipse(x1 - 0.002, 0, 0.012, r * 0.95, 16), '#ffb347', 5 * SUB)
    d.fill(ellipse(x1, 0, 0.008, r * 0.75, 14), flat(EMBER, strength=4.0), 6 * SUB)
    # outline of the leaf body (over the band so the band reads as wrapped)
    out = [(x0 + 0.004, -r * 0.85), (ax, -r), (ax, r), (x0 + 0.004, r * 0.85)]
    d.stroke(out, OW, INK, 7 * SUB, closed=False)
    d.stroke(ellipse(x0 + 0.004, 0, 0.006, r * 0.86, 10, math.pi / 2, 3 * math.pi / 2), OW, INK, 7 * SUB)
    if grip_dot:
        d.fill(_disc(0, 0, grip_dot, 16), INK, 9 * SUB)
    ob = d.build(nm + '_draw', P)
    _empty(nm + '_ember', P, (x1 + 0.004, 0.006, 0))
    return ob


def _coffee(P, nm, col='#f4f1ea', band='#d0342c', grip_dot=None, **kw):
    """Coffee mug ~0.09 m wide, origin at the handle grip, body toward -x (right-hand convention). Seen a little from
    above so the coffee surface reads: the 'liquid' Empty holds the brown disc + two ripple rings ('ring0', 'ring1',
    hidden until ripple() keys them)."""
    d = Draw()
    cx, w, yb, yt = -0.066, 0.044, -0.052, 0.042
    # handle loop (behind the body)
    hp = catmull([(cx + w - 0.004, 0.026), (cx + w + 0.030, 0.024), (cx + w + 0.036, -0.006), (cx + w + 0.024, -0.030),
                  (cx + w - 0.004, -0.030)], n=5)
    d.inked(hp, 0.013, col, 0, OW)
    body = ([(cx - w, yt)] + ellipse(cx, yb + 0.006, w, 0.010, 14, math.pi, 2 * math.pi)[1:-1] + [(cx + w, yt)])
    d.fill(body, col, 2 * SUB)
    d.fill([(cx - w, -0.012), (cx + w, -0.012), (cx + w, 0.004), (cx - w, 0.004)], band, 3 * SUB)
    d.stroke(bezier2((cx - w * 0.72, 0.030), (cx - w * 0.86, -0.005), (cx - w * 0.70, -0.040), 8), 0.007, '#ffffff', 4 * SUB)
    d.stroke(body + [body[0]], OW, INK, 5 * SUB)
    # rim: dark inner ring with the coffee inside
    d.fill(ellipse(cx, yt, w, 0.013, 24), '#3a2414', 6 * SUB)
    d.stroke(ellipse(cx, yt, w, 0.013, 28), OW * 0.9, INK, 7 * SUB, closed=True)
    if grip_dot:
        d.fill(_disc(0, 0, grip_dot, 16), INK, 9 * SUB)
    ob = d.build(nm + '_draw', P)
    liq = _empty(nm + '_liquid', P, (cx, yt - 0.001, 8 * SUB))
    dl = Draw()
    dl.fill(ellipse(0, 0, w * 0.86, 0.0098, 24), '#6e4020', 0)
    dl.fill(rot2(ellipse(-w * 0.35, 0.002, w * 0.22, 0.0028, 12), 0.04), '#a8703f', SUB)
    dl.build(nm + '_liqd', liq, shadow=False)
    for i in range(2):
        rg = _empty(f'{nm}_ring{i}', liq, (0, 0, 2 * SUB))
        dr = Draw()
        dr.stroke(ellipse(0, 0, w * 0.80, 0.0088, 28), 0.0028, '#c08a55', 0, closed=True)
        rd = dr.build(f'{nm}_ringd{i}', rg, shadow=False)
        rd.hide_render = True           # ripple() keys it visible inside its windows
    return ob


def _wineglass(P, nm, fill=0.5, grip_dot=None, **kw):
    """Red-wine glass ~0.20 m, origin on the stem (where the fingers hold it). fill = wine level 0..1 of the bowl."""
    d = Draw()
    prof = [(0.005, 0.0), (0.024, 0.010), (0.040, 0.035), (0.045, 0.065), (0.042, 0.095), (0.036, 0.120)]
    bowl, hw = lathe(prof)
    B = lambda pts: shift(pts, 0, 0.012)
    glass = '#e3f3fb'
    # foot + stem
    d.shape(ellipse(0, -0.082, 0.038, 0.009, 22), glass, 0, ow=OW * 0.85)
    d.inked([(0, -0.080), (0, 0.016)], 0.006, glass, 0, OW * 0.8)
    d.fill(B(bowl), glass, 2 * SUB)
    # wine: the bowl profile below the fill line
    yl = 0.012 + 0.120 * max(0.05, min(0.95, fill))
    lv = [(hw(y - 0.012) * 0.92, y) for y in [0.016 + (yl - 0.016) * i / 10 for i in range(11)]]
    wine = [(x, y) for x, y in lv] + [(-x, y) for x, y in reversed(lv)]
    d.fill(wine, '#8c0f2e', 3 * SUB)
    d.fill(ellipse(0, yl, hw(yl - 0.012) * 0.92, 0.007, 20), '#b3203f', 4 * SUB)
    d.stroke(bezier2((-0.024, yl - 0.012), (-0.030, yl - 0.035), (-0.016, yl - 0.050), 8), 0.005, '#d65a72', 4 * SUB)
    # glass highlight + rim + outline
    d.stroke(bezier2((-0.030, 0.118), (-0.040, 0.085), (-0.030, 0.050), 8), 0.006, '#ffffff', 5 * SUB)
    d.stroke(ellipse(0, 0.132, 0.036, 0.006, 20), OW * 0.7, INK, 6 * SUB, closed=True)
    d.stroke(B(bowl), OW, INK, 6 * SUB, closed=True)
    if grip_dot:
        d.fill(_disc(0, 0, grip_dot, 16), INK, 9 * SUB)
    ob = d.build(nm + '_draw', P)
    _empty(nm + '_bowl', P, (0, 0.085, 0))
    return ob


def _blueprint(P, nm, rolled=False, text='NEW PLAN', w=0.56, h=0.38, grip='left', **kw):
    """Blueprint sheet. rolled=False: unrolled sheet w x h with a roll at each end, white grid + a tower-with-dome
    drawing and `text` across the top; origin = centre of the LEFT roll (grip='left', hold it in the right hand and the
    sheet opens outward) or the sheet centre (grip='center'). rolled=True: a tube ~0.42 m with a rubber band, origin
    at its middle."""
    d = Draw()
    blue, deep, line, white = '#2f6fc4', '#22519a', '#6b9fe0', '#f4f8ff'
    if rolled:
        L, r = 0.42, 0.034
        d.shape([(-L / 2, -r), (L / 2, -r), (L / 2, r), (-L / 2, r)], blue, 0)
        d.shape(ellipse(L / 2, 0, 0.012, r, 18), deep, 2 * SUB, ow=OW * 0.8)
        d.fill(ellipse(L / 2, 0, 0.005, r * 0.45, 12), '#173a70', 4 * SUB)
        for xx in (-0.12, -0.02, 0.09):
            d.stroke([(xx, -r * 0.9), (xx + 0.03, r * 0.9)], 0.003, line, 2 * SUB, caps=False)
        d.stroke([(-L / 2 + 0.02, r * 0.45), (L / 2 - 0.03, r * 0.45)], 0.006, '#8cb8f0', 2 * SUB)
        d.fill([(0.04, -r - 0.003), (0.056, -r - 0.003), (0.056, r + 0.003), (0.04, r + 0.003)], '#d0342c', 4 * SUB)
        return d.build(nm + '_draw', P)
    ox = 0.0 if grip == 'left' else -w / 2
    S = lambda pts: shift(pts, ox, 0)
    d.shape(S([(0, -h / 2), (w, -h / 2), (w, h / 2), (0, h / 2)]), blue, 0)
    gz = 2 * SUB
    for i in range(1, 12):
        x = w * i / 12
        d.stroke(S([(x, -h / 2 + 0.01), (x, h / 2 - 0.01)]), 0.0022, line, gz, caps=False)
    for j in range(1, 8):
        y = -h / 2 + h * j / 8
        d.stroke(S([(0.01, y), (w - 0.01, y)]), 0.0022, line, gz, caps=False)
    # the drawing: a slim tower with a dome restaurant on top, dimension lines
    tx, tb, tt = w * 0.26, -h / 2 + 0.035, h / 2 - 0.205
    lw = 0.0055
    d.stroke(S([(tx - 0.040, tb), (tx - 0.030, tt), (tx + 0.030, tt), (tx + 0.040, tb)]), lw, white, 3 * SUB)
    d.stroke(S(ellipse(tx, tt, 0.052, 0.040, 16, 0.0, math.pi)), lw, white, 3 * SUB)
    d.stroke(S([(tx - 0.058, tt), (tx + 0.058, tt)]), lw, white, 3 * SUB)
    d.stroke(S([(tx, tt + 0.040), (tx, tt + 0.062)]), lw * 0.8, white, 3 * SUB)
    for k in range(4):
        yy = tb + (tt - tb) * (k + 1) / 5
        d.stroke(S([(tx - 0.036 + 0.002 * k, yy), (tx + 0.036 - 0.002 * k, yy)]), 0.003, white, 3 * SUB, caps=False)
    d.stroke(S([(tx + 0.075, tb), (tx + 0.075, tt + 0.04)]), 0.0025, white, 3 * SUB)
    for yy in (tb, tt + 0.04):
        d.stroke(S([(tx + 0.068, yy), (tx + 0.082, yy)]), 0.0025, white, 3 * SUB)
    # note lines (fake small text) on the right half
    for k in range(4):
        yy = -0.005 - 0.032 * k
        d.stroke(S([(w * 0.56, yy), (w * (0.88 - 0.06 * (k % 3)), yy)]), 0.006, white, 3 * SUB)
    d.shape(S([(w * 0.55, -h / 2 + 0.03), (w * 0.93, -h / 2 + 0.03), (w * 0.93, -h / 2 + 0.075), (w * 0.55, -h / 2 + 0.075)]),
            deep, 3 * SUB, ow=OW * 0.5, ink=white)
    # rolls at both ends
    for xr in (0.0, w):
        roll = S([(xr - 0.022, -h / 2 - 0.016), (xr + 0.022, -h / 2 - 0.016), (xr + 0.022, h / 2 + 0.016),
                  (xr - 0.022, h / 2 + 0.016)])
        d.shape(roll, deep, 6 * SUB)
        d.stroke(S([(xr - 0.010, -h / 2 - 0.006), (xr - 0.010, h / 2 + 0.006)]), 0.006, '#5f92dc', 8 * SUB)
        d.shape(S(ellipse(xr, h / 2 + 0.016, 0.022, 0.007, 14)), '#173a70', 8 * SUB, ow=OW * 0.7)
    ob = d.build(nm + '_draw', P)
    if text:      # big title; two lines when it has a space ("SKY" / "RESTAURANT")
        words = text.split(' ', 1)
        if len(words) == 2:
            l1, l2 = words
            label_text(nm + '_title', l1, P, (ox + w / 2, h / 2 - 0.060, 4 * SUB),
                       min(0.085, 0.9 * w / max(1, len(l1)) * 1.3), white)
            label_text(nm + '_title2', l2, P, (ox + w / 2, h / 2 - 0.130, 4 * SUB),
                       min(0.060, 0.9 * w / max(1, len(l2)) * 1.3), white)
        else:
            label_text(nm + '_title', text, P, (ox + w / 2, h / 2 - 0.070, 4 * SUB),
                       min(0.070, 0.9 * w / max(1, len(text)) * 1.3), white)
    return ob


KINDS = {'jug': _jug, 'hook': _hook, 'cannonball': _cannonball, 'rope_coil': _rope_coil,
         'spyglass': _spyglass, 'spoon': _spoon, 'bottle': _bottle,
         'cigar': _cigar, 'coffee': _coffee, 'wineglass': _wineglass, 'blueprint': _blueprint}
HANDED = {'cigar', 'coffee', 'wineglass'}       # mirrored (flip=True) when held in the left hand
GRIPPED = {'jug', 'cigar', 'coffee', 'wineglass'}   # hand dot redrawn over the grip when parented to a hand


def make(ctx, kind, parent=None, loc=(0, 0, 0), scale=1.0, at=None, flip=False, billboard=True, **kw):
    """Build a 2D prop; returns its root Empty.  root['pivot'] is the in-plane rotation Empty.

    parent: e.g. actor.hands[1] (prop then inherits the card facing) or None (prop faces ctx.cam itself).
    loc: local to parent (or world when parent is None).  kw per kind:
      jug: cork=True, label='OIL', grip_dot=None (radius: redraw the hand dot over the handle, e.g. 0.025)
           cork=False draws an open mouth (dark opening + oil) and puts the 'spout' handle just inside it
      hook: rope=0.0 (trailing rope length, m)       bottle: cork=True
      cigar: grip='hand'|'mouth', smoke=False (True or [t0, t1]: puffs rise from the ember; True = whole take)
      coffee: col, band (mug colours), ripple=None ([[t0, t1, amp], ...] see ripple()), steam=False ([t0, t1] or True)
      wineglass: fill=0.5 (wine level)      blueprint: rolled=False, text='NEW PLAN', w, h, grip='left'|'center'
    at: an Object (anchor) for a FREE prop to ride (COPY_LOCATION; `loc` becomes a world-axes offset from it).
    flip: mirror the drawing (left-hand version of a HANDED prop).  Handles: 'spout' (jug), 'ember' (cigar),
    'liquid' (coffee).
    billboard: False = a free prop stands still in the world instead of turning to the camera; its
    drawing plane is set upright facing world -Y, turned `yaw` degrees about world Z.  See the 3D props block at the end of
    this file for tweezers, tiny_bomb, enamel_mug, letter, stamp, glue_brush, marshmallow_stick."""
    if kind not in KINDS:
        raise KeyError(f'unknown prop {kind!r}; kinds: {sorted(KINDS)}')
    nm = uname('prop_' + kind)
    root = _empty(nm, parent, loc)
    if parent is None:
        if billboard:
            face_cam(root, ctx)
        else:
            root.rotation_euler = (math.pi / 2, 0, math.radians(kw.pop('yaw', 0.0)))
        if isinstance(at, bpy.types.Object):
            follow(root, at)
            root.location = loc
    s = scale if isinstance(scale, (tuple, list)) else (scale, scale, scale)
    if flip:
        s = (-s[0], s[1], s[2])
    root.scale = s
    pv = _empty(nm + '_pivot', root)
    root['pivot'] = pv
    root['kind'] = kind
    if kind in ('jug', 'bottle'):
        root['cork'] = bool(kw.get('cork', True))
    if kind in GRIPPED and parent is not None and 'grip_dot' not in kw and kw.get('grip') != 'mouth':
        kw['grip_dot'] = 0.025 / max(1e-6, abs(s[0]))
    KINDS[kind](pv, nm, **kw)
    if kind == 'cigar' and kw.get('smoke'):
        sm = kw['smoke']
        t0, t1 = (sm if isinstance(sm, (list, tuple)) else (ctx.t0 - 0.6, ctx.t1 + 0.3))
        smoke(ctx, handle(root, 'ember'), t0, t1)
    if kind == 'coffee':
        if kw.get('ripple'):
            ripple(ctx, root, kw['ripple'])
        if kw.get('steam'):
            import fx
            st = kw['steam']
            t0, t1 = (st if isinstance(st, (list, tuple)) else (ctx.t0 - 0.6, ctx.t1 + 0.3))
            fx.steam(ctx, handle(root, 'liquid'), t0, t1, scale=0.35 * abs(s[0]), every=0.3, rise=0.30)
    return root


def smoke(ctx, at, t0, t1, loc=(0, 0, 0), direction=(0.15, 1.0), every=0.45, dist=0.28, size=0.030, life=1.4,
          color='#e4e4ea', sway=0.03, seed=3, outline=True):
    """Soft puffs drifting from `at` (an Object; puffs live in ITS local XY plane, so on a hand/head they face the
    camera with the card) along `direction` (2D, normalised) by `dist` m over `life` s, growing then shrinking away.
    One puff every `every` s between t0 and t1. Cigar smoke: defaults. Ear smoke (bulge): every 0.1, life 0.5,
    sideways direction, bigger size. Returns the puff group Empty."""
    import random
    rnd = random.Random(seed)
    G = _empty(uname('smoke'), at, loc)
    dx, dy = direction
    n_ = math.hypot(dx, dy) or 1.0
    dx, dy = dx / n_, dy / n_
    px, py = -dy, dx
    fps = ctx.scene.render.fps
    ts, i = t0, 0
    while ts < t1:
        fa, fb = ctx.F(ts), ctx.F(ts + life)
        r0 = size * rnd.uniform(0.8, 1.2)
        k = rnd.choice((4, 5, 6))
        pts = [(r0 * (0.82 + 0.22 * abs(math.sin(k * th / 2 + i))) * math.cos(th),
                r0 * (0.82 + 0.22 * abs(math.sin(k * th / 2 + i))) * math.sin(th))
               for th in [2 * math.pi * j / 40 for j in range(40)]]
        d = Draw()
        d.fill(pts, color, 0)
        d.fill(ellipse(-r0 * 0.28, r0 * 0.25, r0 * 0.30, r0 * 0.16, 10), '#ffffff', SUB)
        if outline:
            d.stroke(pts, OW * 0.55, '#6d6d78', 2 * SUB, closed=True)
        ob = d.build(f'{G.name}_p{i}', G, shadow=False)
        sw = sway * (1 if i % 2 else -1) * rnd.uniform(0.6, 1.2)
        # hidden with hide_render outside its life (no near-zero scales: they wreck EEVEE motion-blur velocities)
        key_hide([ob], [(fa - 1, True), (fa, False), (fb, True)])
        with interp('LINEAR'):
            key_scale(ob, [(fa, 0.3), (fa + max(1, (fb - fa) // 2), 1.0), (fb, 0.2)])
            for m in range(0, fb - fa + 1, 2):
                u = m / max(1, fb - fa)
                e = 1 - (1 - u) ** 1.7
                w = sw * math.sin(u * math.pi * 1.6)
                ob.location = (dx * dist * e + px * w, dy * dist * e + py * w, (i % 4) * 3 * SUB)
                ob.keyframe_insert('location', frame=fa + m)
        ts += every * rnd.uniform(0.85, 1.15)
        i += 1
    return G


def ripple(ctx, prop, windows, period=0.55):
    """Coffee ripples: windows [[t0, t1, amp], ...] (amp 0..1; 1 = rings reach the rim and the surface sloshes ~6 deg;
    0.2-0.3 = "barely ripples"; [t0, t1] alone = amp 0.3). Outside the windows the coffee is dead calm.
    Two rings expand from the centre in turn (out of phase) + the surface rocks a little."""
    liq = handle(prop, 'liquid')
    rings = [handle(prop, f'ring{i}') for i in range(2)]
    fps = ctx.scene.render.fps
    P = max(4, int(period * fps))
    first = min(ctx.F(w[0]) for w in windows)
    for rg in rings:
        key_hide(list(rg.children), [(min(first, ctx.fr0) - 30, True)])
    for w in windows:
        t0, t1 = w[0], w[1]
        amp = w[2] if len(w) > 2 else 0.3
        f0, f1 = ctx.F(t0), ctx.F(t1)
        lo = 0.12 * amp + 0.05
        with interp('LINEAR'):
            for i, rg in enumerate(rings):
                fa = f0 + i * P // 2
                start, last = fa, fa
                while fa + P <= f1 + P // 2:
                    key_scale(rg, [(fa, lo), (fa + P - 1, max(0.25, min(1.0, amp * 1.15)))])
                    last = fa + P
                    fa += P
                key_scale(rg, [(last, lo)])
                key_hide(list(rg.children), [(start, False), (last, True)])
            # slosh: the surface rocks and breathes
            kk = []
            for j, f in enumerate(range(f0, f1 + 1, max(3, P // 2))):
                fade = min(1.0, (f - f0) / max(1, P), (f1 - f) / max(1, P))
                kk.append((f, ((-1) ** j) * math.radians(6.0) * amp * max(0.0, fade)))
            key_rotz(liq, [(f0 - 1, 0.0)] + kk + [(f1 + P // 2, 0.0)])
            key_scale(liq, [(f0 - 1, (1, 1, 1))] + [(f, (1.0, 1.0 + 0.35 * amp * ((j % 2) * 2 - 1), 1.0))
                                                    for j, (f, _) in enumerate(kk)] + [(f1 + P // 2, (1, 1, 1))])
    return prop


def tilt(ctx, prop, keys):
    """keys [(t_seconds, degrees)] in-plane rotation of the prop pivot (negative = clockwise)."""
    pv = handle(prop, 'pivot')
    key_rotz(pv, [(ctx.F(t), math.radians(a)) for t, a in keys])


# ================================================================== pour stream

def _stream_poly(L, w0, w1, seed):
    n = 18
    left, right = [], []
    for i in range(n + 1):
        u = i / n
        y = -L * u
        w = (w0 + (w1 - w0) * u) / 2
        wob = 0.010 * math.sin(u * 9 + seed) * (0.3 + u) + 0.005 * math.sin(u * 23 + 2 * seed)
        right.append((wob + w * (1 + 0.15 * math.sin(u * 17 + seed)), y))
        left.append((wob - w * (1 + 0.15 * math.sin(u * 13 + 3 * seed)), y))
    tip = ellipse(right[-1][0] - (right[-1][0] - left[-1][0]) / 2, -L, (right[-1][0] - left[-1][0]) / 2, w1 * 0.6, 8, 0, -math.pi)
    return right + tip[1:-1] + list(reversed(left))


def pour_stream(ctx, spout, t0, t1, length=None, color='#e8b830', width=0.030, target=None):
    """Golden stream from a spout Empty, cylindrically billboarded to the camera (it turns about its own axis to
    face the lens). Grows in from t0 (0.25 s), boils (3 drawings cycled), tail falls away at t1. Returns its root.

    target=None: falls straight down (world -Z), `length` m (default 1.6) — the v1 behaviour.
    target=<Object>: a straight slant from the spout to that object (e.g. a point on the sea outboard of the hull):
      root COPY_LOCATION spout -> DAMPED_TRACK local -Y at target -> LOCKED_TRACK camera about local Y.
      Without `length` the stream is stretched every frame to the live spout->target distance (driver), so it always
      ends exactly on the target whatever the camera does to the card holding the jug."""
    nm = uname('pour')
    S = _empty(nm)
    c = S.constraints.new('COPY_LOCATION'); c.target = spout
    D = S
    if target is None:
        L = 1.6 if length is None else length
        S.rotation_euler = (math.pi / 2, 0, 0)          # local +Y = world up, local -Y = down
    else:
        dt = S.constraints.new('DAMPED_TRACK'); dt.target = target; dt.track_axis = 'TRACK_NEGATIVE_Y'
        if length is not None:
            L = length
        else:
            ctx.scene.frame_set(ctx.F(t0))
            L = max(0.5, (spout.matrix_world.translation - target.matrix_world.translation).length)
            D = _empty(nm + '_len', S)
            fc = D.driver_add('scale', 1)
            drv = fc.driver
            drv.type = 'SCRIPTED'
            v = drv.variables.new(); v.name = 'd'; v.type = 'LOC_DIFF'
            v.targets[0].id = spout; v.targets[1].id = target
            drv.expression = f'max(0.05, d / {L:.5f})'
    lt = S.constraints.new('LOCKED_TRACK')
    lt.target = ctx.cam; lt.track_axis = 'TRACK_Z'; lt.lock_axis = 'LOCK_Y'
    S['length_est'] = L
    G = _empty(nm + '_grow', D)
    f0, f1 = ctx.F(t0), ctx.F(t1)
    hi = '#fff4b8'
    variants = []
    for k in range(3):
        d = Draw()
        poly = _stream_poly(L, width, width * 0.75, seed=1.7 * k)
        d.fill(poly, color, 0)
        d.stroke(poly, OW * 0.8, INK, SUB, closed=True)
        xs = [p[0] for p in poly[:19]]
        d.stroke([(xs[i] - width * 0.42, -L * i / 18) for i in range(1, 12)], 0.006, hi, 2 * SUB, caps=True)
        variants.append(d.build(f'{nm}_v{k}', G, shadow=False))
    # grow / fall-away (scale about the spout; at t1 the top drops while the tip stays)
    g_in = max(4, int(0.25 * ctx.scene.render.fps))
    with interp('LINEAR'):
        key_scale(G, [(f0 - 1, (1, EPS, 1)), (f0 + g_in, (1, 1, 1)), (f1, (1, 1, 1)), (f1 + g_in, (1, EPS, 1))])
        key_loc(G, [(f1, (0, 0, 0)), (f1 + g_in, (0, -L, 0))])
    # boil: cycle drawings every 2 frames
    for ob in variants:
        ob.hide_render = True
    end = f1 + g_in + 2
    for f in range(f0 - 2, end + 1, 2):
        on = ((f - f0) // 2) % 3
        for k, ob in enumerate(variants):
            ob.hide_render = (k != on) or f >= end or f < f0 - 1
            ob.keyframe_insert('hide_render', frame=f)
    # drip blobs falling from the stream body
    period = 0.30
    n = max(3, int((t1 - t0) / period))
    for i in range(n):
        ts = t0 + 0.2 + i * period + (0.07 * (i % 3))
        if ts > t1:
            break
        fa = ctx.F(ts)
        fb = fa + 12
        x = (0.028 if i % 2 else -0.030) * (1 + 0.3 * (i % 3))
        y0 = -L * (0.25 + 0.5 * ((i * 0.37) % 1.0))
        dd = Draw()
        drop = teardrop(0.016, 0.030)
        dd.fill(drop, color, 0)
        dd.stroke(drop, OW * 0.6, INK, SUB, closed=True)
        ob = dd.build(f'{nm}_drip{i}', S, shadow=False)
        ob.location = (x, y0, 2 * SUB)
        ob.scale = (EPS, EPS, EPS)
        ob.keyframe_insert('scale', frame=fa - 1)
        with interp('LINEAR'):
            key_scale(ob, [(fa, 1.0), (fb - 3, 0.9), (fb, EPS)])
            key_loc(ob, [(fa, (x, y0, 2 * SUB)), (fb, (x * 1.6, y0 - 0.45, 2 * SUB))])
    return S


# ================================================================== throw

def _resolve(ctx, v):
    """Anchor name / actor / actor part ('p1.hand_r') / Object / world point -> Object or Vector."""
    if isinstance(v, bpy.types.Object):
        return v
    if isinstance(v, str):
        if v in ctx.anchors:
            return ctx.anchors[v]
        base, _, part = v.partition('.')
        if base in ctx.actors:
            ch = ctx.actors[base]
            return {'head': ch.head_obj, 'body': ch.body, 'hand_r': ch.hands[1], 'hand_l': ch.hands[-1]}.get(part, ch.root)
        raise KeyError(f'unknown anchor/actor {v!r}')
    return Vector(v)


def throw(ctx, obj, path, t0, t1, spin=2.0, arc=0.0, rope_from=None, rope_sag=0.22, rope_r=0.018):
    """Fly a FREE prop (root without parent) through world points (smooth Catmull-Rom, constant speed),
    spinning `spin` turns in the card plane (positive = clockwise). Keys every frame, linear.

    arc: metres of extra lob height at mid-flight (bends a 2-point path into an arc; 0 = v1 behaviour).
    rope_from: anchor / actor part ('p1.hand_r') / world point: draws a 3D rope from there to the prop's ring,
      sagging (catenary-ish, `rope_sag` x chord at launch) and tightening to near-straight on arrival; it stays
      taut after t1."""
    if obj.parent is not None:
        print(f'[props.throw] warning: {obj.name} has a parent; path is treated as parent-local')
    P = [Vector(p) for p in path]
    if arc and len(P) == 2:
        P = [P[0], P[0].lerp(P[1], 0.5) + Vector((0, 0, arc)), P[1]]
    elif arc:
        P = [p + Vector((0, 0, arc * math.sin(math.pi * i / (len(P) - 1)))) for i, p in enumerate(P)]
    pts = catmull3(P, 10)
    cum = [0.0]
    for a, b in zip(pts, pts[1:]):
        cum.append(cum[-1] + (b - a).length)
    total = max(1e-9, cum[-1])
    f0, f1 = ctx.F(t0), ctx.F(t1)
    locs = {}
    with interp('LINEAR'):
        for f in range(f0, f1 + 1):
            s = total * (f - f0) / max(1, f1 - f0)
            j = 0
            while j < len(cum) - 2 and cum[j + 1] < s:
                j += 1
            u = (s - cum[j]) / max(1e-9, cum[j + 1] - cum[j])
            obj.location = pts[j].lerp(pts[j + 1], min(1.0, u))
            obj.keyframe_insert('location', frame=f)
            locs[f] = obj.location.copy()
        if spin:
            pv = handle(obj, 'pivot')
            r0 = pv.rotation_euler.z
            key_rotz(pv, [(f0, r0), (f1, r0 - spin * 2 * math.pi)])
    if rope_from is not None:
        _throw_rope(ctx, obj, rope_from, locs, f0, f1, rope_sag, rope_r)


def _throw_rope(ctx, obj, rope_from, locs, f0, f1, sag0, radius):
    import fx
    src = _resolve(ctx, rope_from)
    if not isinstance(src, bpy.types.Object):
        src = _empty(uname('ropefrom'), None, src)
    ctx.scene.frame_set(f0)
    p_src = src.matrix_world.translation.copy()
    ring = _empty(obj.name + '_ring', handle(obj, 'pivot'), (0, 0.205 if obj.get('kind') == 'hook' else 0.0, 0))
    cu, bows, vs = fx.rope_between(ctx, uname('throwrope'), src, ring, n=8, radius=radius)
    key_hide([cu], [(f0 - 1, True), (f0, False)])
    fend = max(f1 + 1, ctx.fr1 + 10)
    with interp('LINEAR'):
        for f in list(range(f0, f1 + 3)) + list(range(f1 + 3, fend + 1, 3)):
            u = min(1.0, (f - f0) / max(1, f1 - f0))
            chord = (locs[min(f, f1)] - p_src).length
            sag = chord * (sag0 * (1 - u) ** 1.5 + 0.02)
            for bw, v in zip(bows, vs):
                bw.location = (0, 0, -sag * 4 * v * (1 - v))
                bw.keyframe_insert('location', frame=f)
    return cu


def catmull3(P, n=10):
    if len(P) < 3:
        return [P[0].lerp(P[-1], i / n) for i in range(n + 1)]
    out = []
    m = len(P)
    for i in range(m - 1):
        p0 = P[max(0, i - 1)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[min(m - 1, i + 2)]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                              + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t))
    out.append(P[-1].copy())
    return out


# ================================================================== 3D props (real 3D geometry, lit materials)
# Characters stay flat cartoon cards; these lean realistic (STYLE_BIBLE §5). Same conventions as the drawings above:
# built in the parent's local XY plane (x right, y up, +z toward the camera), origin = the grip, so props.make, hold,
# present, sip and tilt all work unchanged. Free props face the camera unless make(..., billboard=False).
#
#   tweezers        origin = where the fingers pinch, tips point -y. Handle 'tips'. ~0.27 m.
#   tiny_bomb       origin = centre, nose +x, tail fins -x. Handles 'timer' (the small readout box), 'top'. l=0.13 (length).
#   enamel_mug      big steel enamel mug, army green, text='BEST BOSS'. Right-hand convention like coffee: origin = handle grip,
#                   body toward -x. Handle 'rim'.
#   glue_brush      origin = grip, bristles point -y. Handle 'tip'. glue=True (wet glue, a drip)
#   letter          paper; text = list of lines (default a short note). origin = bottom centre, grip = bottom edge.
#   stamp           big rubber stamp; text='APPROVED'; origin = grip on the knob, pad faces -y. Handle 'pad'.
#   marshmallow_stick  origin = grip, marshmallow up +y. Handle 'tip'.
# Fingers: beats holding one of FINGERED get short ink fingers over the grip automatically; any other prop with "fingers": true.

import bmesh
from look import hexrgb

FINGERED = {'tweezers', 'tiny_bomb', 'enamel_mug', 'glue_brush', 'letter', 'stamp', 'marshmallow_stick'}

_mat3 = {}


def _bsdf(hexcol, rough=0.5, metal=0.0, spec=0.4, name=None):
    key = (hexcol, rough, metal, spec)
    if key in _mat3:
        return _mat3[key]
    m = bpy.data.materials.new(name or f'prop3d_{hexcol}')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexrgb(hexcol)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    _mat3[key] = m
    return m


def _bm_obj(name, parent, bm, mats, loc=(0, 0, 0), shadow=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    ob.location = loc
    ob.visible_shadow = shadow
    return ob


def _lathe3(bm, prof, axis='y', segs=32, center=(0, 0, 0), mat=0, smooth=True, caps=True):
    """Revolve [(radius, u)] about local Y (or X): adds to bm."""
    cx, cy, cz = center
    rings = []
    for r, u in prof:
        ring = []
        for i in range(segs):
            a = 2 * math.pi * i / segs
            c, s = math.cos(a), math.sin(a)
            p = (cx + r * c, cy + u, cz + r * s) if axis == 'y' else (cx + u, cy + r * c, cz + r * s)
            ring.append(bm.verts.new(p))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(segs):
            j = (i + 1) % segs
            f = bm.faces.new((a[i], a[j], b[j], b[i]))
            f.material_index = mat
            f.smooth = smooth
    if caps:
        for ring in (rings[0], rings[-1]):
            f = bm.faces.new(ring)
            f.material_index = mat
    return rings


def _poly3(bm, pts, z0, z1, mat=0):
    """Extrude an outline (x, y) from z0 to z1 (flat shaded)."""
    v0 = [bm.verts.new((x, y, z0)) for x, y in pts]
    v1 = [bm.verts.new((x, y, z1)) for x, y in pts]
    n = len(pts)
    faces = [bm.faces.new(v0), bm.faces.new(v1)]
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((v0[i], v0[j], v1[j], v1[i])))
    for f in faces:
        f.material_index = mat
    return faces


def _box3(bm, x0, x1, y0, y1, z0, z1, mat=0):
    return _poly3(bm, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, mat)


def _worn_steel(name, dark, bright, y_tip, y_wear, rough_dark=0.58, rough_bright=0.26):
    """Dark matte steel that wears to bright bare metal toward the tips (object-space Y), broken up by noise, with fine
    scratches in the bump."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs[0])
    ramp = nt.nodes.new('ShaderNodeMapRange')
    ramp.inputs['From Min'].default_value, ramp.inputs['From Max'].default_value = y_wear, y_tip
    ramp.inputs['To Min'].default_value, ramp.inputs['To Max'].default_value = 0.0, 1.0
    nt.links.new(sep.outputs['Y'], ramp.inputs['Value'])
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 110.0
    nz.inputs['Detail'].default_value = 6.0
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    add = nt.nodes.new('ShaderNodeMath')
    add.operation = 'ADD'
    nt.links.new(ramp.outputs[0], add.inputs[0])
    sub = nt.nodes.new('ShaderNodeMath')
    sub.operation = 'SUBTRACT'
    sub.inputs[1].default_value = 0.55
    nt.links.new(nz.outputs['Fac'] if 'Fac' in nz.outputs else nz.outputs[0], sub.inputs[0])
    nt.links.new(sub.outputs[0], add.inputs[1])
    cl = nt.nodes.new('ShaderNodeMapRange')          # only well inside the worn zone: the rest of the arm stays dark and matte
    cl.inputs['From Min'].default_value, cl.inputs['From Max'].default_value = 0.34, 0.62
    cl.inputs['To Min'].default_value, cl.inputs['To Max'].default_value = 0.0, 1.0
    nt.links.new(add.outputs[0], cl.inputs['Value'])
    col = nt.nodes.new('ShaderNodeMix')
    col.data_type = 'RGBA'
    col.inputs[6].default_value = hexrgb(dark)
    col.inputs[7].default_value = hexrgb(bright)
    nt.links.new(cl.outputs['Result'], col.inputs[0])
    nt.links.new(col.outputs[2], b.inputs['Base Color'])
    r = nt.nodes.new('ShaderNodeMix')
    r.data_type = 'FLOAT'
    r.inputs[2].default_value = rough_dark
    r.inputs[3].default_value = rough_bright
    nt.links.new(cl.outputs['Result'], r.inputs[0])
    nt.links.new(r.outputs[0], b.inputs['Roughness'])
    b.inputs['Metallic'].default_value = 0.95
    # fine scratches: noise stretched along the arm
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (900.0, 30.0, 900.0)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    sc = nt.nodes.new('ShaderNodeTexNoise')
    sc.inputs['Scale'].default_value = 1.0
    nt.links.new(mp.outputs[0], sc.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.14
    nt.links.new(sc.outputs['Fac'] if 'Fac' in sc.outputs else sc.outputs[0], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def _tweezers(P, nm, grip_r=0.0, **kw):
    """grip_r > 0: the two blades sit one in front of the other, opened at the tips by grip_r, so whatever is held at the tips is sandwiched
    between them (front blade, object, back blade) from any camera in front of the card."""
    bm = bmesh.new()
    TIP = -0.205
    stations = [(0.060, 0.0075, 0.0080), (0.040, 0.0150, 0.0100), (0.012, 0.0270, 0.0103), (-0.030, 0.0360, 0.0098),
                (-0.085, 0.0305, 0.0084), (-0.140, 0.0175, 0.0064), (-0.190, 0.0068, 0.0037)]
    t = 0.0026                                    # half thickness
    for s in (-1, 1):
        before = set(bm.verts)
        cf = 0.0 if grip_r else 1.0                 # gripping: both blades on the centre line, separated in depth instead
        outer = catmull([(s * (cf * c + w), y) for y, c, w in stations], n=6)
        inner = catmull([(s * (cf * c - w), y) for y, c, w in stations], n=6)
        # flat angled tip: the outer corner reaches furthest, the end is cut on a slant
        outer.append((s * (0.0102 if not grip_r else 0.0052), TIP))
        inner.append((s * (0.0030 if not grip_r else -0.0052), TIP + (0.0075 if not grip_r else 0.003)))
        pts = [tuple(p) for p in outer] + [tuple(p) for p in reversed(inner)]
        if s < 0:
            pts.reverse()
        _poly3(bm, pts, -t, t, 0)
        for k in range(7):                          # grip ridges where the fingers pinch
            y = -0.058 + k * 0.0078
            c = 0.0315 - abs(y + 0.03) * 0.04
            _box3(bm, s * cf * c - 0.0092, s * cf * c + 0.0092, y - 0.0013, y + 0.0013, t, t + 0.0012, 0)
        if grip_r:
            for v in set(bm.verts) - before:
                v.co.z += s * grip_r * max(0.0, min(1.0, (0.06 - v.co.y) / (0.06 - TIP)))
    # the spring joint at the tail
    _poly3(bm, [(-0.0155, 0.052), (0.0155, 0.052), (0.0165, 0.070), (0.010, 0.0785), (-0.010, 0.0785), (-0.0165, 0.070)],
           -t * 1.6, t * 1.6, 0)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.00065, segments=1, affect='EDGES', clamp_overlap=True)
    mat = _worn_steel(nm + '_steel', '#3f4249', '#dfe2e5', TIP, TIP + 0.052)
    ob = _bm_obj(nm + '_draw', P, bm, [mat])
    _empty(nm + '_tips', P, (0, TIP, 0))
    return ob


def _tiny_bomb(P, nm, l=0.13, timer=True, straps=False, **kw):
    """Realistic aircraft bomb in miniature: olive-drab teardrop body, yellow bands, sheet-metal tail fins, small timer box."""
    k = l / 0.13
    bm = bmesh.new()
    olive, band, steel, dark, ember = 0, 1, 2, 3, 4
    r0, xN, xT = 0.0225 * k, 0.062 * k, -0.068 * k
    prof = [(0.0035 * k, xN), (0.0090 * k, xN - 0.004 * k), (0.0150 * k, xN - 0.013 * k), (0.0200 * k, xN - 0.030 * k),
            (r0, xN - 0.050 * k), (r0, -0.018 * k), (0.0190 * k, -0.040 * k), (0.0125 * k, -0.056 * k), (0.0100 * k, xT)]
    _lathe3(bm, catmull(prof, n=5), axis='x', segs=28, mat=olive)
    # painted yellow bands: thin rings just proud of the body
    for ux, ur in ((0.046 * k, 0.0178 * k), (0.038 * k, 0.0208 * k), (-0.010 * k, r0)):
        _lathe3(bm, [(ur + 0.0009 * k, ux - 0.003 * k), (ur + 0.0009 * k, ux + 0.003 * k)], axis='x', segs=28, mat=band,
                caps=False)
    # tail ring + four fins
    _lathe3(bm, [(0.0165 * k, xT - 0.016 * k), (0.0165 * k, xT - 0.008 * k)], axis='x', segs=24, mat=steel)
    for a in (0.0, 90.0, 180.0, 270.0):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        rr0, rr1 = 0.008 * k, 0.0165 * k
        x0, x1 = xT + 0.004 * k, xT - 0.016 * k
        quad = [(x0, rr0), (x0, rr0 + 0.002 * k), (x1, rr1), (x1, rr0 * 0.8)]
        ts = 0.0007 * k
        for w_ in (ts, -ts):
            vs = [bm.verts.new((x, ca * r_ - sa * w_, sa * r_ + ca * w_)) for x, r_ in quad]
            f = bm.faces.new(vs)
            f.material_index = steel
    # timer box on the top
    top = r0 * 0.92
    tb = _box3(bm, -0.012 * k, 0.012 * k, top, top + 0.010 * k, -0.009 * k, 0.009 * k, dark)
    # a thin bright readout face toward the camera (timers() can sit on the 'timer' handle)
    _box3(bm, -0.0085 * k, 0.0085 * k, top + 0.002 * k, top + 0.008 * k, 0.0091 * k, 0.0097 * k, ember)
    if straps:
        for ux in (-0.020 * k, 0.018 * k):
            _lathe3(bm, [(r0 + 0.0016 * k, ux - 0.0035 * k), (r0 + 0.0016 * k, ux + 0.0035 * k)], axis='x', segs=28,
                    mat=dark, caps=False)
    mats = [_bsdf('#55603a', 0.42, 0.15), _bsdf('#e8c220', 0.38, 0.1), _bsdf('#8d9096', 0.35, 0.95),
            _bsdf('#23201e', 0.6), bpy.data.materials.get('bomb_ember') or None]
    if mats[-1] is None:
        ember_m = bpy.data.materials.new('bomb_ember')
        ember_m.use_nodes = True
        nt = ember_m.node_tree
        nt.nodes.clear()
        o_, e_ = nt.nodes.new('ShaderNodeOutputMaterial'), nt.nodes.new('ShaderNodeEmission')
        e_.inputs['Color'].default_value = hexrgb('#ff3a20')
        e_.inputs['Strength'].default_value = 2.5
        nt.links.new(e_.outputs[0], o_.inputs['Surface'])
        mats[-1] = ember_m
    ob = _bm_obj(nm + '_draw', P, bm, mats)
    _empty(nm + '_timer', P, (0, top + 0.005 * k, 0.0102 * k))
    _empty(nm + '_top', P, (0, r0, 0))
    return ob


def _wrap_text(name, body, parent, center, R, y, size, mat, flip=False):
    """Text wrapped round a cylinder of radius R (axis local Y) at center (x, z), reading toward +z."""
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body, cu.size, cu.align_x, cu.align_y = body, size, 'CENTER', 'CENTER'
    try:
        cu.font = bpy.data.fonts.load(FONT_HEAVY, check_existing=True)
    except Exception:
        pass
    tmp = bpy.data.objects.new(name + '_tmp', cu)
    bpy.context.scene.collection.objects.link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp, do_unlink=True)
    me.name = name
    for v in me.vertices:
        a = v.co.x / R
        v.co = (R * math.sin(a), v.co.y, R * math.cos(a))
    me.update()
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    ob.location = (center[0], y, center[1])
    ob.visible_shadow = False
    if flip:
        ob.scale.x = -1
        ob.location.x = center[0]
    return ob


def _enamel_mug(P, nm, text='BEST BOSS', grip_dot=None, **kw):
    """Big steel enamel mug, army green, chipped steel rim, cream lettering."""
    R, H_ = 0.066, 0.118
    cx = -0.094
    bm = bmesh.new()
    enamel, steel, inner = 0, 1, 2
    prof = [(R * 0.90, -H_ / 2), (R * 0.985, -H_ / 2 + 0.004), (R, -H_ / 2 + 0.012), (R, H_ / 2 - 0.006)]
    _lathe3(bm, prof, axis='y', segs=40, center=(cx, 0, 0), mat=enamel, caps=False)
    rim = [(R, H_ / 2 - 0.006), (R + 0.0015, H_ / 2 - 0.002), (R + 0.0015, H_ / 2 + 0.0005), (R - 0.004, H_ / 2 + 0.0015),
           (R - 0.0045, H_ / 2 - 0.004)]
    _lathe3(bm, rim, axis='y', segs=40, center=(cx, 0, 0), mat=steel, caps=False)
    _lathe3(bm, [(R - 0.0045, H_ / 2 - 0.004), (R - 0.005, -H_ / 2 + 0.01)], axis='y', segs=40, center=(cx, 0, 0), mat=inner,
            caps=False)
    bot = _lathe3(bm, [(R * 0.90, -H_ / 2), (R * 0.70, -H_ / 2 - 0.0005), (0.002, -H_ / 2 - 0.0005)], axis='y', segs=40,
                  center=(cx, 0, 0), mat=steel, caps=False)
    # coffee surface
    _lathe3(bm, [(R - 0.0045, H_ / 2 - 0.008), (0.002, H_ / 2 - 0.008)], axis='y', segs=40, center=(cx, 0, 0), mat=3, caps=False)
    enamel_mat = _bsdf('#5c6b38', 0.34, 0.0, 0.4, name='enamel_green')
    # chips of bare steel: noise cut into the enamel near the rim
    nt = enamel_mat.node_tree
    if not nt.nodes.get('chip_noise'):
        b = nt.nodes['Principled BSDF']
        tc = nt.nodes.new('ShaderNodeTexCoord')
        nz = nt.nodes.new('ShaderNodeTexNoise'); nz.name = 'chip_noise'
        nz.inputs['Scale'].default_value = 26.0
        nz.inputs['Detail'].default_value = 4.0
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        thr = nt.nodes.new('ShaderNodeMath'); thr.operation = 'GREATER_THAN'; thr.inputs[1].default_value = 0.70
        nt.links.new(nz.outputs[0], thr.inputs[0])
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        mx.inputs[6].default_value = hexrgb('#5c6b38')
        mx.inputs[7].default_value = hexrgb('#b9bcbf')
        nt.links.new(thr.outputs[0], mx.inputs[0])
        nt.links.new(mx.outputs[2], b.inputs['Base Color'])
        rr = nt.nodes.new('ShaderNodeMix'); rr.data_type = 'FLOAT'
        rr.inputs[2].default_value = 0.32; rr.inputs[3].default_value = 0.5
        nt.links.new(thr.outputs[0], rr.inputs[0])
        nt.links.new(rr.outputs[0], b.inputs['Roughness'])
    ob = _bm_obj(nm + '_draw', P, bm, [enamel_mat, _bsdf('#a8abb0', 0.3, 0.95), _bsdf('#d8d5c8', 0.4), _bsdf('#3a2212', 0.2)])
    # handle: a thick enamelled tube on the +x side
    hc = bpy.data.curves.new(nm + '_handle', 'CURVE')
    hc.dimensions, hc.bevel_depth, hc.bevel_resolution, hc.use_fill_caps = '3D', 0.0078, 3, True
    pts = [(cx + R - 0.002, 0.040), (cx + R + 0.020, 0.040), (cx + R + 0.038, 0.020), (cx + R + 0.038, -0.020),
           (cx + R + 0.020, -0.040), (cx + R - 0.002, -0.040)]
    sp = hc.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts):
        sp.points[i].co = (x, y, 0, 1)
    sp.use_endpoint_u, sp.order_u, sp.resolution_u = True, 3, 12
    h_ob = bpy.data.objects.new(nm + '_handle', hc)
    bpy.context.scene.collection.objects.link(h_ob)
    h_ob.parent = P
    hc.materials.append(enamel_mat)
    # lettering wrapped on the mug; on a mirrored (left-hand) mug the lettering is un-mirrored so it still reads
    mirrored = P.parent is not None and P.parent.scale.x < 0
    words = text.split(' ', 1) if ' ' in text else [text]
    cream = _bsdf('#efe6c9', 0.5, name='mug_letter')
    if len(words) == 2:
        _wrap_text(nm + '_txt1', words[0], P, (cx, 0.0), R + 0.0012, 0.022, 0.030, cream, flip=mirrored)
        _wrap_text(nm + '_txt2', words[1], P, (cx, 0.0), R + 0.0012, -0.012, 0.0215, cream, flip=mirrored)
    else:
        _wrap_text(nm + '_txt1', text, P, (cx, 0.0), R + 0.0012, 0.0, 0.028, cream, flip=mirrored)
    if grip_dot:
        dd = Draw()
        dd.fill(_disc(0, 0, grip_dot, 16), INK, 0)
        dd.build(nm + '_grip', P, shadow=False).location.z = 0.012
    _empty(nm + '_rim', P, (cx, H_ / 2, 0))
    return ob


def _glue_brush(P, nm, glue=True, **kw):
    bm = bmesh.new()
    wood, ferrule, bristle = 0, 1, 2
    _lathe3(bm, catmull([(0.008, 0.085), (0.0105, 0.05), (0.0115, 0.0), (0.009, -0.052)], n=5), axis='y', segs=18, mat=wood)
    _lathe3(bm, [(0.0098, -0.050), (0.0108, -0.054), (0.0108, -0.074), (0.0098, -0.078)], axis='y', segs=18, mat=ferrule)
    pts = [(-0.0105, -0.076), (0.0105, -0.076), (0.015, -0.128), (0.009, -0.141), (0.0, -0.137), (-0.009, -0.141), (-0.015, -0.128)]
    _poly3(bm, pts, -0.0075, 0.0075, bristle)
    mats = [_bsdf('#8a5b34', 0.55), _bsdf('#b9bcc0', 0.3, 0.9), _bsdf('#d9c28d', 0.8)]
    if glue:
        _lathe3(bm, catmull([(0.0005, -0.170), (0.0065, -0.160), (0.0058, -0.148), (0.0026, -0.142)], n=4), axis='y', segs=12, mat=3)
        _poly3(bm, [(-0.0125, -0.124), (0.0125, -0.124), (0.0145, -0.138), (-0.0145, -0.138)], -0.0078, 0.0078, 3)
        mats.append(_bsdf('#e8d8a0', 0.12, 0.0, 0.6))
    ob = _bm_obj(nm + '_draw', P, bm, mats)
    _empty(nm + '_tip', P, (0, -0.14, 0))
    return ob


LETTER_LINES = ['Dear Boss,', 'it works.', 'Yours, the new guy.']


def _letter(P, nm, text=None, w=0.40, h=0.30, **kw):
    """Paper note, legible at phone size: the middle line is big. Origin = bottom centre of the sheet."""
    lines = list(text) if text else list(LETTER_LINES)
    bm = bmesh.new()
    _poly3(bm, [(-w / 2, 0.0), (w / 2, 0.0), (w / 2 + 0.002, h * 0.99), (-w / 2 - 0.004, h)], -0.0012, 0.0012, 0)
    m = _bsdf('#cfc29a', 0.82, 0.0, 0.2, name='letter_paper')   # darker than it looks: under bright sets a near-white sheet blows out and loses its text
    ob = _bm_obj(nm + '_draw', P, bm, [m])
    # fold creases: faint lines drawn just above the surface
    dc = Draw()
    for fr in (0.34, 0.67):
        dc.stroke([(-w / 2 + 0.004, h * fr), (w / 2 - 0.004, h * fr)], 0.0028, '#d7cfba', 0, caps=False)
    dc.build(nm + '_creases', P, shadow=False).location.z = 0.0016
    ys = (h * 0.80, h * 0.50, h * 0.18)
    sizes = (min(0.032, 0.86 * w / (max(1, len(lines[0])) * 0.60)), min(0.12, 0.86 * w / (max(1, len(lines[1])) * 0.62)),
             min(0.030, 0.86 * w / (max(1, len(lines[2])) * 0.60)))
    for i, (ln, y, sz) in enumerate(zip(lines, ys, sizes)):
        label_text(f'{nm}_ln{i}', ln, P, (0.0, y, 0.0021), sz, '#22242f')
    return ob


def _stamp(P, nm, text='APPROVED', **kw):
    """Big rubber stamp: turned wooden knob, neck, block, red rubber pad; pad faces -y. Origin = grip on the knob."""
    bm = bmesh.new()
    wood, brass, rubber = 0, 1, 2
    _lathe3(bm, catmull([(0.008, 0.042), (0.040, 0.035), (0.044, 0.010), (0.022, -0.032), (0.018, -0.062)], n=6), axis='y',
            segs=32, mat=wood)
    _lathe3(bm, [(0.020, -0.062), (0.026, -0.070), (0.026, -0.080)], axis='y', segs=32, mat=brass)
    pts = [(-0.098, -0.128), (0.098, -0.128), (0.104, -0.122), (0.104, -0.086), (0.098, -0.080), (-0.098, -0.080),
           (-0.104, -0.086), (-0.104, -0.122)]
    _poly3(bm, pts, -0.056, 0.056, wood)
    _box3(bm, -0.094, 0.094, -0.142, -0.128, -0.050, 0.050, rubber)
    mats = [_bsdf('#7a4a26', 0.48, 0.0, 0.35, name='stamp_wood'), _bsdf('#c9a23a', 0.3, 0.9), _bsdf('#b5231e', 0.62)]
    ob = _bm_obj(nm + '_draw', P, bm, mats)
    sz = min(0.044, 0.178 / (max(1, len(text)) * 0.62))
    label_text(nm + '_txt', text, P, (0, -0.104, 0.0568), sz, '#fff2c8')
    _empty(nm + '_pad', P, (0, -0.145, 0))
    return ob


def _marshmallow_stick(P, nm, **kw):
    bm = bmesh.new()
    _lathe3(bm, [(0.0052, -0.22), (0.0058, 0.0), (0.0042, 0.34)], axis='y', segs=10, mat=0)
    _lathe3(bm, catmull([(0.0055, 0.333), (0.030, 0.336), (0.036, 0.350), (0.035, 0.392), (0.024, 0.405), (0.003, 0.409)], n=5),
            axis='y', segs=20, mat=1, caps=False)
    m = bpy.data.materials.new(nm + '_toast')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs[0])
    mp = nt.nodes.new('ShaderNodeMapRange')
    mp.inputs['From Min'].default_value, mp.inputs['From Max'].default_value = 0.350, 0.405
    nt.links.new(sep.outputs['Y'], mp.inputs['Value'])
    rp = nt.nodes.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].position, rp.color_ramp.elements[0].color = 0.0, hexrgb('#f5efe2')
    el = rp.color_ramp.elements.new(0.45)
    el.color = hexrgb('#b5763a')
    rp.color_ramp.elements[1].position, rp.color_ramp.elements[1].color = 0.95, hexrgb('#3a2414')
    nt.links.new(mp.outputs[0], rp.inputs['Fac'])
    nt.links.new(rp.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.7
    ob = _bm_obj(nm + '_draw', P, bm, [_bsdf('#8a6a48', 0.7), m])
    _empty(nm + '_tip', P, (0, 0.415, 0))
    return ob


KINDS.update({'tweezers': _tweezers, 'tiny_bomb': _tiny_bomb, 'enamel_mug': _enamel_mug, 'glue_brush': _glue_brush,
              'letter': _letter, 'stamp': _stamp, 'marshmallow_stick': _marshmallow_stick})
HANDED.add('enamel_mug')


# ---------------------------------------------------------------- model slots: held props with a built stand-in
# Drop your own model at assets/models/<slot>.glb (or .gltf / .fbx / .obj) and the prop uses it; with no file there the
# engine builds its own stand-in, so every plan renders with no downloads. Slots: see assets/models/MODELS.md.
MODEL_DIR = os.path.normpath(os.path.join(HERE, '..', 'assets', 'models'))
_SLOT = {}


def slot_path(slot):
    """assets/models/<slot>.(glb|gltf|fbx|obj) if the user dropped one in, else None."""
    for ext in ('.glb', '.gltf', '.fbx', '.obj'):
        p = os.path.join(MODEL_DIR, slot + ext)
        if os.path.isfile(p):
            return p
    return None


def _import_slot(path):
    """Import a model file once, join its meshes into one object, centre it on its bounding box, unlink it from the
    scene (copies are linked per use). Keeps the scene's frame range and fps, which some importers reset."""
    sc = bpy.context.scene
    keep = (sc.frame_start, sc.frame_end, sc.frame_current, sc.render.fps)
    before = set(bpy.data.objects)
    ext = os.path.splitext(path)[1].lower()
    if ext in ('.glb', '.gltf'):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == '.fbx':
        bpy.ops.import_scene.fbx(filepath=path)
    else:
        bpy.ops.wm.obj_import(filepath=path)
    sc.frame_start, sc.frame_end, sc.render.fps = keep[0], keep[1], keep[3]
    sc.frame_current = keep[2]
    new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == 'MESH']
    from mathutils import Vector as _V, Matrix as _M
    src = meshes[0]
    if len(meshes) > 1:
        bm = bmesh.new()
        for o in meshes:
            tmp = o.data.copy()
            tmp.transform(o.matrix_world)
            bm.from_mesh(tmp)
            bpy.data.meshes.remove(tmp)
        me = bpy.data.meshes.new(os.path.basename(path) + '_joined')
        bm.to_mesh(me)
        bm.free()
        for o in meshes:
            for m in o.data.materials:
                if m and m.name not in me.materials:
                    me.materials.append(m)
        src = bpy.data.objects.new(me.name, me)
    else:
        src.data.transform(src.matrix_world)
        src.matrix_world = _M.Identity(4)
    cs = [_V(c) for c in src.bound_box]
    src.data.transform(_M.Translation(-(sum(cs, _V()) / 8)))     # centre it, or it draws beside the hand instead of in it
    for o in new:
        for c in list(o.users_collection):
            c.objects.unlink(o)
    for c in list(src.users_collection):
        c.objects.unlink(src)
    return src


def _mesh_obj(name, bm, mats):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    for pl in me.polygons:
        pl.use_smooth = True
    return bpy.data.objects.new(name, me)


def _ellipsoid(bm, center, radii, mat_index=0, segs=24, rings=12):
    r = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0)
    for v in r['verts']:
        v.co = Vector((center[0] + v.co.x * radii[0], center[1] + v.co.y * radii[1], center[2] + v.co.z * radii[2]))
    for f in {f for v in r['verts'] for f in v.link_faces}:
        f.material_index = mat_index


def _duck_standin():
    """Built rubber duck (Z up, beak along +X, about 0.45 m long before scaling): yellow body, head, orange beak,
    black eyes. Lit paint, so it shades like the set."""
    from look import paint
    bm = bmesh.new()
    _ellipsoid(bm, (0, 0, 0.11), (0.21, 0.155, 0.12))                       # body
    _ellipsoid(bm, (-0.17, 0, 0.17), (0.06, 0.07, 0.07))                     # tail tuft
    _ellipsoid(bm, (0.12, 0, 0.29), (0.105, 0.10, 0.10))                     # head
    _ellipsoid(bm, (0.235, 0, 0.27), (0.07, 0.055, 0.022), mat_index=1)     # beak
    for sy in (-1, 1):
        _ellipsoid(bm, (0.195, sy * 0.062, 0.32), (0.018, 0.012, 0.022), mat_index=2, segs=10, rings=6)   # eyes
    return _mesh_obj('duck_standin', bm, [paint('#ffcf1a', 0.35, 'duck_yellow'), paint('#ff7a1a', 0.4, 'duck_beak'),
                                          paint('#15151a', 0.2, 'duck_eye')])


def _pillow_standin():
    """Built cream pillow (thin along Y, about 0.6 x 0.16 x 0.42 m): a puffed, softened slab."""
    from look import paint
    bm = bmesh.new()
    r = bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=6, use_grid_fill=True)
    for v in bm.verts:
        x, y, z = v.co.x * 2, v.co.y * 2, v.co.z * 2                        # -1..1
        puff = (1 - x * x) * (1 - z * z)
        v.co = Vector((x * 0.30, y * (0.025 + 0.06 * puff), z * 0.21))
    return _mesh_obj('pillow_standin', bm, [paint('#f3e7cf', 0.8, 'pillow_cream')])


def _slot_source(slot, build):
    src = _SLOT.get(slot)
    try:
        src and src.name
    except ReferenceError:
        src = None
    if src is None:
        path = slot_path(slot)
        src = _import_slot(path) if path else build()
        _SLOT[slot] = src
    return src


def _rubber_duck(P, nm, size=0.30, squeak=None, yaw=-70.0, **kw):
    """A rubber duck held in the hand (model slot `rubber_duck`, Z up, beak along +X; built stand-in otherwise).
    size = beak-to-tail length in m. squeak = [t, ...]: a 0.15 s squash (and back) at each t."""
    src = _slot_source('rubber_duck', _duck_standin)
    d = src.copy()
    bpy.context.scene.collection.objects.link(d)
    k = size / (max(src.dimensions) or 0.45)
    hold = _empty(nm + '_duckhold', P)
    hold.rotation_euler = (math.radians(-90), 0, 0)           # model Z-up -> card Y-up
    d.parent = hold
    d.matrix_parent_inverse.identity()
    d.location = (0, 0, 0)
    d.rotation_euler = (0, 0, math.radians(yaw))
    d.scale = (k, k, k)
    d.name = nm + '_duck'
    for t in (squeak or []):
        f = round(t * 30)
        for ff, s in ((f - 1, (1, 1, 1)), (f + 2, (1.18, 1.18, 0.62)), (f + 5, (1, 1, 1))):
            d.scale = tuple(k * v for v in s)
            d.keyframe_insert('scale', frame=ff)
    d.scale = (k, k, k)
    P['handles'] = {'duck': d.name}


KINDS['rubber_duck'] = _rubber_duck


def _pillow(P, nm, size=0.55, **kw):
    """A cream pillow held in both hands (model slot `pillow`, Z up, thin along Y; built stand-in otherwise)."""
    src = _slot_source('pillow', _pillow_standin)
    d = src.copy()
    bpy.context.scene.collection.objects.link(d)
    k = size / (max(src.dimensions) or 0.6)
    hold = _empty(nm + '_pillowhold', P)
    hold.rotation_euler = (math.radians(90), 0, 0)            # model -Y face -> toward the camera in card space
    d.parent = hold
    d.matrix_parent_inverse.identity()
    d.location = (0, 0, 0)
    d.rotation_euler = (0, 0, 0)
    d.scale = (k, k, k)
    d.name = nm + '_pillow'


KINDS['pillow'] = _pillow


# ================================================================== desk props (calculator, big numbers, stamp, bills)
#
# Plan FX (engine/build.py resolves "at" / "path"; "offset" sets the returned root's location):
#   {"type": "calculator", "at": "flat.desk", "loc": [0, 0, 0.0], "yaw": 15, "t0": 40.0,
#    "display": [[40.2, "6000000"], [41.0, "x0.17"], [41.6, "÷1000"], [42.3, "$1,020"], [44.0, "$30,600"]],
#    "tape": [[40.2, 0.0], [44.0, 1.6]], "keys": [40.3, 40.45, 40.6, [41.0, "×"], [41.6, "÷"], [42.3, "="]],
#    "run": 0.25, "drop": 0.76, "slam": 40.0}
#   {"type": "big_number", "text": "35M", "at": "flat.desk", "size": 0.35, "col": "#ffcf1a", "drop": [12.0, 12.35, 1.2]}
#   {"type": "big_number", "text": "6,000,000", "at": "flat.screen", "billboard": true, "pop": 20.1,
#    "pos": [[20.1, [0, 0, 0]], [21.0, [0, -1.2, 0.2]]], "scale": [[20.1, 0.5], [21.0, 1.4]]}
#   {"type": "bills_burst", "t": 43.0, "at": "flat.laptop", "n": 14, "toward": [0.3, 1, 0.6], "floor": 120.0}
#   {"type": "sheep_hop", "t0": 50.0, "path": ["flat.bed", "flat.bed"], "path_offset": [0, 0, 0.3], "n": 3, "gap": 0.8}
#   {"type": "stamp_slam", "t": 33.2, "at": "flat.screen", "text": "$0.17", "size": 0.6}
# Hand props: "do": "hold", "prop": "bill" (or "sheep_bill").

import random as _random

_FONT_DIRS = ('/System/Library/Fonts/Supplemental', '/Library/Fonts', '/System/Library/Fonts')


def _font(*names):
    for n in names:
        for d in _FONT_DIRS:
            p = os.path.join(d, n)
            if os.path.exists(p):
                return p
    return FONT_HEAVY


def _mixh(a, b, t):
    A = [int(a.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    B = [int(b.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(A, B))


def _fcurves(idb):
    """fcurves of an ID (Blender 5 layered actions too)."""
    ad = getattr(idb, 'animation_data', None)
    if not ad or not ad.action:
        return []
    act = ad.action
    out = list(getattr(act, 'fcurves', []) or [])
    for layer in getattr(act, 'layers', []):
        for strip in layer.strips:
            for cb in getattr(strip, 'channelbags', []):
                out += list(cb.fcurves)
    return out


def _interp(idb, path, mode='LINEAR', easing=None, frames=None):
    for fc in _fcurves(idb):
        if fc.data_path != path:
            continue
        for kp in fc.keyframe_points:
            if frames is None or round(kp.co.x) in frames:
                kp.interpolation = mode
                if easing:
                    kp.easing = easing


def face_count(root):
    """Evaluated polygon count of every mesh / curve / text object under root (what the renderer draws)."""
    dg = bpy.context.evaluated_depsgraph_get()
    n = 0
    for ob in [root] + list(root.children_recursive):
        if ob.type in ('MESH', 'CURVE', 'FONT'):
            ev = ob.evaluated_get(dg)
            try:
                me = ev.to_mesh()
            except RuntimeError:
                continue
            if me is not None:
                n += len(me.polygons)
                ev.to_mesh_clear()
    return n


def _text_curve(name, body, parent, loc, size, mat, align='CENTER', valign='CENTER', font=None, extrude=0.0, res=4, rot=(0, 0, 0)):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.align_y = valign
    cu.extrude = extrude
    cu.resolution_u = res
    try:
        cu.font = bpy.data.fonts.load(font or FONT_HEAVY, check_existing=True)
    except Exception:
        pass
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    ob.location = loc
    ob.rotation_euler = rot
    ob.data.materials.append(mat)
    return ob


# ---------------------------------------------------------------- materials

def _worn_plastic(name, base, aged, grime, rough=0.48, scale=9.0):
    """Old desk-calculator plastic: cream that yellows in blotches (noise), darker grime toward the bottom, fine scratches."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, Lk = nt.nodes.new, nt.links.new
    b = nt.nodes['Principled BSDF']
    tc = N('ShaderNodeTexCoord')
    nz = N('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = scale
    nz.inputs['Detail'].default_value = 6.0
    Lk(tc.outputs['Object'], nz.inputs['Vector'])
    ramp = N('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.38
    ramp.color_ramp.elements[0].color = hexrgb(base)
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = hexrgb(aged)
    Lk(nz.outputs['Fac'], ramp.inputs['Fac'])
    sep = N('ShaderNodeSeparateXYZ')
    Lk(tc.outputs['Object'], sep.inputs[0])
    gy = N('ShaderNodeMapRange')            # grime: local y (up) 0 -> 0.03 fades out
    gy.inputs['From Min'].default_value = 0.0
    gy.inputs['From Max'].default_value = 0.035
    gy.inputs['To Min'].default_value = 0.55
    gy.inputs['To Max'].default_value = 0.0
    Lk(sep.outputs['Y'], gy.inputs['Value'])
    mix = N('ShaderNodeMix')
    mix.data_type = 'RGBA'
    Lk(gy.outputs[0], mix.inputs[0])
    Lk(ramp.outputs['Color'], mix.inputs[6])
    mix.inputs[7].default_value = hexrgb(grime)
    Lk(mix.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = 0.45
    # scratches: stretched high-frequency noise in the bump
    sc = N('ShaderNodeTexNoise')
    sc.inputs['Scale'].default_value = 260.0
    sc.inputs['Detail'].default_value = 2.0
    mp = N('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.0, 1.0, 14.0)
    Lk(tc.outputs['Object'], mp.inputs['Vector'])
    Lk(mp.outputs[0], sc.inputs['Vector'])
    bump = N('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.12
    bump.inputs['Distance'].default_value = 0.0004
    Lk(sc.outputs['Fac'], bump.inputs['Height'])
    Lk(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def _glow(col, strength=3.0, name=None):
    m = bpy.data.materials.new(name or f'glow_{col}')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = hexrgb(col)
    e.inputs['Strength'].default_value = strength
    nt.links.new(e.outputs[0], o.inputs['Surface'])
    return m


def _vivid(col, emit=0.25, rough=0.32, name=None):
    """Lit vivid plastic-paint for 3D type: keeps its colour in night grades through a little emission."""
    m = bpy.data.materials.new(name or f'vivid_{col}')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexrgb(col)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = 0.5
    b.inputs['Emission Color'].default_value = hexrgb(col)
    b.inputs['Emission Strength'].default_value = emit
    return m


def _ink_hull(col=INK):
    m = bpy.data.materials.new(f'inkhull_{col}')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = hexrgb(col)
    nt.links.new(e.outputs[0], o.inputs['Surface'])
    m.use_backface_culling = True
    try:
        m.use_backface_culling_shadow = True
    except AttributeError:
        pass
    return m


# ---------------------------------------------------------------- calculator (hero prop)

def _prism_x(bm, prof, x0, x1, mat=0):
    """Extrude a side profile [(z, y)] (prop-local: y up, z front) from x0 to x1; returns the new faces."""
    a = [bm.verts.new((x0, y, z)) for z, y in prof]
    b = [bm.verts.new((x1, y, z)) for z, y in prof]
    n = len(prof)
    fs = [bm.faces.new(list(reversed(a))), bm.faces.new(b)]
    for i in range(n):
        j = (i + 1) % n
        fs.append(bm.faces.new((a[i], a[j], b[j], b[i])))
    for f in fs:
        f.material_index = mat
    return fs


def _bevel_all(bm, offset, segs):
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=offset, segments=segs, profile=0.5, affect='EDGES', clamp_overlap=True)


CALC_KEYS = [   # rows back -> front: (label, col, row, span_cols, span_rows, kind)
    ('C', 0, 0, 1, 1, 'clear'), ('CE', 1, 0, 1, 1, 'op'), ('%', 2, 0, 1, 1, 'op'), ('÷', 3, 0, 1, 1, 'op'), ('MR', 4, 0, 1, 1, 'mem'),
    ('7', 0, 1, 1, 1, 'num'), ('8', 1, 1, 1, 1, 'num'), ('9', 2, 1, 1, 1, 'num'), ('×', 3, 1, 1, 1, 'op'), ('M+', 4, 1, 1, 1, 'mem'),
    ('4', 0, 2, 1, 1, 'num'), ('5', 1, 2, 1, 1, 'num'), ('6', 2, 2, 1, 1, 'num'), ('−', 3, 2, 1, 1, 'op'), ('M−', 4, 2, 1, 1, 'mem'),
    ('1', 0, 3, 1, 1, 'num'), ('2', 1, 3, 1, 1, 'num'), ('3', 2, 3, 1, 1, 'num'), ('+', 3, 3, 1, 2, 'op'), ('=', 4, 3, 1, 2, 'eq'),
    ('0', 0, 4, 2, 1, 'num'), ('.', 2, 4, 1, 1, 'num'),
]
CALC_KEY_COL = {'num': ('#efe6cf', '#2a2a2e'), 'op': ('#5b5650', '#f2ede0'), 'mem': ('#a59d8f', '#24242a'),
                'clear': ('#c8372d', '#fff3e6'), 'eq': ('#e47a1e', '#2a1a10')}
CALC_WORN = {'0', '5', '=', '+', '1', '6'}            # most-pressed keys: faded legends, shinier caps
_KEY_ALIAS = {'x': '×', '*': '×', '/': '÷', '-': '−', 'm-': 'M−', ',': None, '$': None, ' ': None}


def _calculator(P, nm, calc_ctx=None, display=None, tape=None, keys=None, run=0.25, drop=0.76, floor_run=0.45,
                decimate=1.0, tape_w=0.058, vfd='#4dffbd', **kw):
    """Huge worn printing desk calculator, modelled (about 10k faces at decimate 1). Prop-local: y up, z toward the front
    (root faces world -Y before `yaw`); origin = centre of the base on the desk. 0.34 m wide, 0.30 deep (scale it up).
    display [[t, "text"], ...]: the green VFD readout from t until the next entry ("0." before the first).
    tape [[t, metres]]: visible paper tape length (linear between keys). It leaves the printer slot, curls over the roll,
    drops behind the case onto the desk, runs `run` m back to the desk edge, falls `drop` m and coils `floor_run` m along
    the floor (all along local -z: yaw the calculator so its back faces the desk edge). The print rows move with the paper.
    keys [t | [t, "label"], ...]: key dips (bare times walk through "6000000×.17÷1000="). decimate < 1: detail ladder."""
    ctx = calc_ctx
    mats = {
        'body': _worn_plastic(nm + '_body', '#e8dcbb', '#cdb57c', '#6a5a3e'),
        'dark': _worn_plastic(nm + '_dark', '#4c4842', '#3d3934', '#1f1d1a', rough=0.55),
        'glass': _bsdf('#0b1612', 0.12, 0.0, 0.6, name=nm + '_glass'),
        'bezel': _bsdf('#262422', 0.5, 0.0, 0.3, name=nm + '_bezel'),
        'metal': _bsdf('#b9bcbe', 0.28, 1.0, 0.5, name=nm + '_metal'),
        'rubber': _bsdf('#191817', 0.85, 0.0, 0.2, name=nm + '_rubber'),
        'core': _bsdf('#6b5a44', 0.7, 0.0, 0.3, name=nm + '_core'),
    }
    paper_base = '#f3eee0'
    parts = []

    def obj(name, bm, mlist, parent=P, loc=(0, 0, 0)):
        o = _bm_obj(name, parent, bm, mlist, loc)
        parts.append(o)
        return o

    # --- lower shell: front lip, key slope, flat back deck
    bm = bmesh.new()
    body = [(0.150, 0.0), (0.150, 0.024), (0.142, 0.032), (-0.040, 0.062), (-0.150, 0.064), (-0.150, 0.0)]
    _prism_x(bm, body, -0.170, 0.170, 0)
    _bevel_all(bm, 0.006, 8)
    obj(nm + '_shell', bm, [mats['body']])
    # seam groove + rubber feet + brand plate
    bm = bmesh.new()
    _box3(bm, -0.171, 0.171, 0.010, 0.0135, -0.151, 0.151, 0)
    obj(nm + '_seam', bm, [mats['dark']])
    bm = bmesh.new()
    for fx in (-0.14, 0.14):
        for fz in (-0.12, 0.12):
            _lathe3(bm, [(0.0, -0.004), (0.014, -0.004), (0.016, 0.0)], axis='y', segs=16, center=(fx, 0, fz), mat=0)
    obj(nm + '_feet', bm, [mats['rubber']])
    bm = bmesh.new()                       # case screws in the slope's corners and on the housing top
    slope_y = lambda z: 0.032 + (0.142 - z) / 0.182 * 0.030
    for sx_, sz_, y_ in ((-0.150, 0.110, None), (0.150, 0.110, None), (-0.150, -0.020, None), (0.150, -0.020, None),
                         (-0.145, -0.125, 0.104), (0.145, -0.125, 0.104)):
        yy = (slope_y(sz_) if y_ is None else y_) - 0.0004
        _lathe3(bm, [(0.0, 0.0024), (0.0045, 0.0020), (0.0055, 0.0004), (0.0055, -0.002)], axis='y', segs=20, center=(sx_, yy, sz_), mat=0)
    obj(nm + '_screws', bm, [mats['metal']])
    bm = bmesh.new()                       # vent slots on the housing top (left of the roll)
    for i in range(7):
        x0 = -0.150 + i * 0.0105
        v = [bm.verts.new(p) for p in ((x0, 0.1042, -0.136), (x0 + 0.005, 0.1042, -0.136), (x0 + 0.005, 0.1042, -0.096), (x0, 0.1042, -0.096))]
        f = bm.faces.new(v)
        r = bmesh.ops.inset_region(bm, faces=[f], thickness=0.0012, depth=-0.0015)
    obj(nm + '_vents', bm, [mats['dark']])
    cord = Vector((0.172, 0.022, -0.120))
    cpts = [cord, cord + Vector((0.03, -0.004, -0.01)), cord + Vector((0.07, -0.018, -0.05)), cord + Vector((0.09, -0.020, -0.16)),
            cord + Vector((0.07, -0.020, -0.30))]
    cps = catmull3(cpts, n=8)
    bm = bmesh.new()
    rings = []
    for i, c in enumerate(cps):
        d = (cps[min(i + 1, len(cps) - 1)] - cps[max(i - 1, 0)]).normalized()
        u = d.cross(Vector((0, 1, 0)))
        u = u.normalized() if u.length > 1e-6 else Vector((1, 0, 0))
        v = d.cross(u).normalized()
        rings.append([bm.verts.new(c + (u * math.cos(a) + v * math.sin(a)) * 0.0045) for a in [2 * math.pi * k / 10 for k in range(10)]])
    for r0, r1 in zip(rings, rings[1:]):
        for k in range(10):
            f = bm.faces.new((r0[k], r0[(k + 1) % 10], r1[(k + 1) % 10], r1[k]))
            f.smooth = True
    obj(nm + '_cord', bm, [mats['rubber']])
    # --- printer housing on the back deck: slanted display face, flat top, paper slot
    bm = bmesh.new()
    house = [(-0.040, 0.060), (-0.075, 0.098), (-0.082, 0.104), (-0.148, 0.104), (-0.148, 0.060)]
    _prism_x(bm, house, -0.160, 0.160, 0)
    _bevel_all(bm, 0.005, 8)
    obj(nm + '_house', bm, [mats['body']])
    # display: bezel + dark glass on the slanted face, VFD text in front
    th = math.radians(-42.7)
    de = _empty(nm + '_disp', P, (-0.020, 0.0795, -0.0565))
    de.rotation_euler = (th, 0, 0)
    bm = bmesh.new()
    _box3(bm, -0.128, 0.098, -0.0205, 0.0205, -0.002, 0.0015, 0)
    _bevel_all(bm, 0.0015, 2)
    obj(nm + '_bezel', bm, [mats['bezel']], parent=de)
    bm = bmesh.new()
    _box3(bm, -0.118, 0.088, -0.0145, 0.0145, 0.0, 0.0022, 0)
    obj(nm + '_glass', bm, [mats['glass']], parent=de)
    fnt = _font('Arial Narrow Bold.ttf', 'DIN Alternate Bold.ttf', 'Impact.ttf')
    vmat = _glow(vfd, 4.0, name=nm + '_vfd')
    ghost = _glow(vfd, 0.10, name=nm + '_vfdghost')
    tres = max(1, round(8 * decimate)) if decimate < 1 else 8
    entries = sorted([(float(t), str(s)) for t, s in (display or [])])
    if not entries or (ctx is not None and entries[0][0] > ctx.t0 - 1):
        entries = [(-1e6, '0.')] + entries
    disp_obs = []
    for i, (t, s) in enumerate(entries):
        sz = min(0.026, 0.19 / max(1.0, 0.50 * len(s)))
        o = _text_curve(f'{nm}_vfd{i}', s, de, (0.083, -0.0005, 0.0030), sz, vmat, align='RIGHT', valign='CENTER', font=fnt, res=tres)
        o.visible_shadow = False
        disp_obs.append(o)
        parts.append(o)
    if ctx is not None:
        for i, o in enumerate(disp_obs):
            t0 = entries[i][0]
            t1 = entries[i + 1][0] if i + 1 < len(entries) else 1e6
            f0, f1 = (round(t0 * 30) if t0 > -1e5 else -100000), (round(t1 * 30) if t1 < 1e5 else 100000)
            key_hide([o], [(-100001, True), (f0, False), (f1, True)])
            _interp(o, 'hide_render', 'CONSTANT')
    for k, lab in enumerate(('M', 'GT', 'K')):          # dim status marks on the left of the readout
        o = _text_curve(f'{nm}_ind{k}', lab, de, (-0.110, 0.0065 - k * 0.0068, 0.0028), 0.0055, ghost, align='LEFT', font=fnt, res=2)
        o.visible_shadow = False
        parts.append(o)
    # brand plate on the front lip (an invented brand)
    lab = _text_curve(nm + '_brand', 'TALLYMASTER 12', P, (-0.118, 0.016, 0.1506), 0.0085, _bsdf('#c9c3b2', 0.3, 0.8), align='LEFT',
                      font=_font('Arial Bold.ttf'), res=2)
    parts.append(lab)
    # tear bar (serrated metal) + slot
    bm = bmesh.new()
    zig = [(-0.040 + i * 0.004, 0.122 if i % 2 else 0.118) for i in range(21)]
    pts = [(-0.040, 0.104)] + zig + [(0.040, 0.104)]
    a = [bm.verts.new((x, y, -0.0935)) for x, y in pts]
    b2 = [bm.verts.new((x, y, -0.0955)) for x, y in pts]
    bm.faces.new(a); bm.faces.new(list(reversed(b2)))
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        bm.faces.new((a[i], a[j], b2[j], b2[i]))
    obj(nm + '_tearbar', bm, [mats['metal']], loc=(-0.07, 0, 0))
    bm = bmesh.new()
    _box3(bm, -0.034, 0.034, 0.1035, 0.1045, -0.090, -0.084, 0)
    obj(nm + '_slot', bm, [mats['rubber']], loc=(-0.07, 0, 0))
    # paper roll in its cradle
    rx, ry, rz, rr = -0.070, 0.140, -0.118, 0.032
    roll_e = _empty(nm + '_roll', P, (rx, ry, rz))
    bm = bmesh.new()
    _lathe3(bm, [(0.008, -0.034), (rr - 0.001, -0.034), (rr, -0.032), (rr, 0.032), (rr - 0.001, 0.034), (0.008, 0.034)], axis='x', segs=72, mat=0)
    _lathe3(bm, [(0.0075, -0.0345), (0.0075, 0.0345)], axis='x', segs=24, mat=1)
    roll = _bm_obj(nm + '_rollM', roll_e, bm, [_bsdf(paper_base, 0.75, name=nm + '_rollpaper'), mats['core']])
    parts.append(roll)
    bm = bmesh.new()
    for sx in (-0.041, 0.037):
        a = [bm.verts.new((sx, y, z)) for z, y in ((-0.142, 0.104), (-0.094, 0.104), (-0.110, 0.145), (-0.126, 0.145))]
        b3 = [bm.verts.new((sx + 0.004, y, z)) for z, y in ((-0.142, 0.104), (-0.094, 0.104), (-0.110, 0.145), (-0.126, 0.145))]
        bm.faces.new(list(reversed(a))); bm.faces.new(b3)
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((a[i], a[j], b3[j], b3[i]))
    _bevel_all(bm, 0.0012, 2)
    obj(nm + '_cradle', bm, [mats['dark']], loc=(rx, 0, 0))
    # --- keys on the slope
    th_k = math.atan2(0.030, 0.182)
    kp = _empty(nm + '_keyplate', P, (0.0, 0.047 + 0.0015, 0.051))
    kp.rotation_euler = (th_k, 0, 0)
    kfont = _font('Arial Bold.ttf', 'Arial Black.ttf')
    keymap = {}
    cap_cache = {}
    pitch_x, pitch_z = 0.058, 0.034
    for label, c, r, cs, rs, kind in CALC_KEYS:
        w = pitch_x * cs - 0.010
        d = pitch_z * rs - 0.008
        x = -0.116 + pitch_x * (c + (cs - 1) / 2)
        z = -0.068 + pitch_z * (r + (rs - 1) / 2)
        ke = _empty(f'{nm}_key_{label}', kp, (x, 0.0, z))
        cap, ink = CALC_KEY_COL[kind]
        worn = label in CALC_WORN
        ck = (w, d)
        bm = bmesh.new()
        h = 0.012
        v = [bm.verts.new(p) for p in ((-w / 2, 0, -d / 2), (w / 2, 0, -d / 2), (w / 2, 0, d / 2), (-w / 2, 0, d / 2),
                                         (-w / 2 + 0.003, h, -d / 2 + 0.0035), (w / 2 - 0.003, h, -d / 2 + 0.0035),
                                         (w / 2 - 0.003, h, d / 2 - 0.0025), (-w / 2 + 0.003, h, d / 2 - 0.0025))]
        for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
            bm.faces.new([v[i] for i in f])
        bmesh.ops.bevel(bm, geom=[e for e in bm.edges if all(vv.co.y > h * 0.5 for vv in e.verts) or
                                  (abs(e.verts[0].co.y - e.verts[1].co.y) > h * 0.5)], offset=0.0022, segments=4, profile=0.6,
                        affect='EDGES', clamp_overlap=True)
        cm = cap_cache.get((cap, worn))
        if cm is None:
            cm = cap_cache[(cap, worn)] = _worn_plastic(f'{nm}_cap{len(cap_cache)}', cap, _mixh(cap, '#b99a52', 0.35) if kind == 'num' else _mixh(cap, '#2a2622', 0.25),
                                                        _mixh(cap, '#3a3024', 0.6), rough=0.30 if worn else 0.42, scale=30.0)
        co = _bm_obj(f'{nm}_cap_{label}', ke, bm, [cm])
        parts.append(co)
        lm = _bsdf(_mixh(ink, cap, 0.45) if worn else ink, 0.5, name=f'{nm}_leg_{label}')
        sz = 0.016 if len(label) == 1 else 0.0105
        lo = _text_curve(f'{nm}_lg_{label}', label, ke, (0.0, h + 0.0004, 0.0), sz, lm, font=kfont, res=tres, rot=(math.radians(-90), 0, 0))
        lo.visible_shadow = False
        parts.append(lo)
        keymap[label] = ke
    # --- tape: a strip along a path in the y-z plane at x = rx, revealed from the slot by a keyed length
    pts = [(0.104, -0.090), (0.140, -0.090), (0.170, -0.098), (0.182, -0.116), (0.176, -0.140), (0.150, -0.158),
           (0.100, -0.166), (0.040, -0.170), (0.010, -0.185), (0.0015, -0.215), (0.0015, -0.150 - run + 0.01)]
    ze = -0.150 - run
    pts += [(-0.006, ze - 0.012), (-0.03, ze - 0.02), (-0.20, ze - 0.024)]
    pts += [(-drop * (k / 6), ze - 0.024 - 0.01 * math.sin(math.pi * k / 6)) for k in range(2, 6)]
    pts += [(-drop + 0.04, ze - 0.03), (-drop + 0.003, ze - 0.06)]
    path = [(p[0], p[1]) for p in catmull(pts, n=10)]       # (y, z) samples
    zf = path[-1][1]
    a_, b_ = 0.035, 0.055
    for i in range(1, int(floor_run / a_ * 12 / math.pi) + 1):       # loose curls on the floor (prolate cycloid)
        th_ = i * (math.pi / 12)
        path.append((-drop + 0.003 + b_ * (1 - math.cos(th_)), zf - (a_ * th_ - b_ * math.sin(th_))))
    # dense, evenly spaced samples
    dense = [path[0]]
    for p in path[1:]:
        q = dense[-1]
        L = math.hypot(p[0] - q[0], p[1] - q[1])
        n = max(1, int(L / 0.006))
        for k in range(1, n + 1):
            dense.append((q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n))
    bm = bmesh.new()
    lay_u = bm.verts.layers.float.new('u')
    lay_v = bm.verts.layers.float.new('v')
    acc, prev, rows = 0.0, None, []
    for (y, z) in dense:
        if prev is not None:
            acc += math.hypot(y - prev[0], z - prev[1])
        prev = (y, z)
        row = []
        for side, vv in ((-1, 0.0), (1, 1.0)):
            vt = bm.verts.new((rx + side * tape_w / 2, y, z))
            vt[lay_u] = acc
            vt[lay_v] = vv
            row.append(vt)
        rows.append(row)
    for r0, r1 in zip(rows, rows[1:]):
        bm.faces.new((r0[0], r0[1], r1[1], r1[0]))
    total = acc
    tm = _tape_material(nm + '_tape', paper_base)
    tape_ob = _bm_obj(nm + '_tape', P, bm, [tm])
    tape_ob.data.polygons.foreach_set('use_smooth', [True] * len(tape_ob.data.polygons))
    parts.append(tape_ob)
    Lnode = tm.node_tree.nodes['tapeL']
    tkeys = sorted([(float(t), float(m)) for t, m in (tape or [])]) or [(0.0, 0.0)]
    for t, m in tkeys:
        Lnode.outputs[0].default_value = min(m, total)
        Lnode.outputs[0].keyframe_insert('default_value', frame=round(t * 30))
        roll.rotation_euler = (min(m, total) / rr, 0, 0)
        roll.keyframe_insert('rotation_euler', index=0, frame=round(t * 30))
    _interp(tm.node_tree, 'nodes["tapeL"].outputs[0].default_value', 'LINEAR')
    _interp(roll, 'rotation_euler', 'LINEAR')
    P['tape_total'] = total
    # --- key presses
    seq = [c for c in '6000000×.17÷1000=']
    for i, kk in enumerate(keys or []):
        t, lab = (kk, seq[i % len(seq)]) if isinstance(kk, (int, float)) else (kk[0], kk[1])
        lab = _KEY_ALIAS.get(lab, lab) if lab not in keymap else lab
        ke = keymap.get(lab)
        if ke is None:
            continue
        f = round(float(t) * 30)
        for ff, dy in ((f - 1, 0.0), (f + 1, -0.0055), (f + 3, -0.0055), (f + 6, 0.0)):
            ke.location.y = dy
            ke.keyframe_insert('location', index=1, frame=ff)
        ke.location.y = 0.0
    if decimate < 1.0:
        for o in parts:
            if o.type == 'MESH' and o is not tape_ob:
                md = o.modifiers.new('ladder', 'DECIMATE')
                md.ratio = decimate
    P['parts'] = [o.name for o in parts]
    return parts[0]


def _tape_material(name, paper):
    """Printing-calculator paper: off-white, rows of grey print that ride with the paper (coordinate = L - u), right
    aligned and of random length; everything past the keyed length L is cut away (dithered alpha, shadows follow)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, Lk = nt.nodes.new, nt.links.new
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.8
    out = nt.nodes['Material Output']
    au = N('ShaderNodeAttribute'); au.attribute_name = 'u'
    av = N('ShaderNodeAttribute'); av.attribute_name = 'v'
    Ln = N('ShaderNodeValue'); Ln.name = Ln.label = 'tapeL'

    def op(kind, a, bb=None, clamp=False):
        n = N('ShaderNodeMath')
        n.operation = kind
        n.use_clamp = clamp
        for i, v in enumerate((a, bb)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                Lk(v, n.inputs[i])
        return n.outputs[0]
    p = op('SUBTRACT', Ln.outputs[0], au.outputs['Fac'])          # paper coordinate from the free end
    row = op('DIVIDE', p, 0.0105)
    inrow = op('LESS_THAN', op('FRACT', row), 0.42)
    idx = op('FLOOR', row)
    wn = N('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '1D'
    Lk(idx, wn.inputs['W'])
    start = op('ADD', op('MULTIPLY', wn.outputs['Value'], 0.55), 0.18)
    rightish = op('MULTIPLY', op('GREATER_THAN', av.outputs['Fac'], start), op('LESS_THAN', av.outputs['Fac'], 0.90))
    printed = op('MULTIPLY', op('MULTIPLY', inrow, rightish), op('GREATER_THAN', p, 0.012))
    mix = N('ShaderNodeMix'); mix.data_type = 'RGBA'
    Lk(printed, mix.inputs[0])
    mix.inputs[6].default_value = hexrgb(paper)
    mix.inputs[7].default_value = hexrgb('#6a6b72')
    Lk(mix.outputs[2], b.inputs['Base Color'])
    vis = op('LESS_THAN', au.outputs['Fac'], Ln.outputs[0])
    tr = N('ShaderNodeBsdfTransparent')
    ms = N('ShaderNodeMixShader')
    Lk(vis, ms.inputs[0])
    Lk(tr.outputs[0], ms.inputs[1])
    Lk(b.outputs[0], ms.inputs[2])
    Lk(ms.outputs[0], out.inputs['Surface'])
    try:
        m.surface_render_method = 'DITHERED'
    except (AttributeError, TypeError):
        m.blend_method = 'HASHED'
    try:
        m.use_transparent_shadow = True
    except AttributeError:
        pass
    return m


KINDS['calculator'] = _calculator


def _at_loc(at, loc):
    """An "at" that is a point (not an anchor object) becomes the location."""
    if at is not None and not isinstance(at, bpy.types.Object):
        return None, tuple(Vector(at) + Vector(loc))
    return at, tuple(loc)


def calculator(ctx, at=None, loc=(0, 0, 0), yaw=0.0, scale=1.0, pos=None, slam=None, **kw):
    """FX entry: the calculator standing on a surface (see _calculator for display / tape / keys). pos [[t, [dx, dy, dz]]]
    world-axis offsets (drag it out); slam t: drops 0.10 m onto the surface at t with a squash."""
    at, loc = _at_loc(at, loc)
    root = make(ctx, 'calculator', loc=loc, at=at, billboard=False, yaw=yaw, scale=scale, calc_ctx=ctx, **kw)
    base = Vector(loc)
    if pos:
        for t, d in sorted(pos, key=lambda k: k[0]):
            root.location = base + Vector(d)
            root.keyframe_insert('location', frame=round(t * 30))
    if slam is not None:
        f = round(slam * 30)
        last = Vector(root.location)
        for ff, dz in ((f - 5, 0.10 * scale), (f, 0.0)):
            root.location = last + Vector((0, 0, dz))
            root.keyframe_insert('location', frame=ff)
        _interp(root, 'location', 'QUAD', 'EASE_IN', frames={f - 5})
        pv = root['pivot']
        for ff, s in ((f - 1, (1, 1, 1)), (f + 1, (1.05, 0.88, 1.05)), (f + 4, (0.98, 1.04, 0.98)), (f + 7, (1, 1, 1))):
            pv.scale = s
            pv.keyframe_insert('scale', frame=ff)
    _calc_anchors(ctx, root, scale)
    return root


def _calc_anchors(ctx, root, scale):
    """Camera anchors: calc.body, calc.display, calc.keys, calc.tape at the bbox centres of the matching
    parts, parented to the root so they ride the drag / slam. Sizes = CU frame heights."""
    bpy.context.view_layer.update()
    inv = root.matrix_world.inverted()
    def kids(o):
        for c in o.children:
            yield c
            yield from kids(c)
    groups = {'display': ('display', 'lcd', 'readout', 'vfd', '_disp', 'bezel'), 'keys': ('cap_', 'keyplate'), 'tape': ('tape', 'paper')}
    allpts = []
    found = {}
    for ob in kids(root):
        if ob.type != 'MESH':
            continue
        pts = [inv @ (ob.matrix_world @ Vector(c)) for c in ob.bound_box]
        allpts += pts
        for g, keys in groups.items():
            if any(k in ob.name.lower() for k in keys):
                found.setdefault(g, []).extend(pts)
    def centre(pts):
        lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
        hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
        return (lo + hi) / 2, max((hi - lo).length, 1e-3)
    if allpts:
        c, d = centre(allpts)
        ctx.anchor('calc.body', tuple(c), 0.9 * d * scale, parent=root)
    for g, pts in found.items():
        c, d = centre(pts)
        ctx.anchor('calc.' + g, tuple(c), max(0.06, 1.3 * d) * scale if g != 'tape' else 0.5, parent=root)
    for g in groups:                         # a part not found by name: fall back to the body centre (and say so)
        if g not in found and allpts:
            c, d = centre(allpts)
            ctx.anchor('calc.' + g, tuple(c), 0.5 * d * scale, parent=root)
    print('[calculator] anchors from parts:', sorted(found), '| names:', sorted({o.name.split('.')[0] for o in kids(root)})[:40])


# ---------------------------------------------------------------- big 3D numbers

def _big_number(P, nm, text='35M', size=0.3, col='#ffcf1a', ink=INK, depth=0.32, bevel=0.035, outline=0.03, emit=0.25,
                font=None, **kw):
    """Chunky extruded type (Arial Black), bevelled, vivid lit paint, ink-dark inverted-hull outline. Bottom-centre
    origin; the face looks +z (the camera with billboard, else world -Y before yaw)."""
    cu = bpy.data.curves.new(nm + '_crv', 'FONT')
    cu.body = text
    cu.size = size
    cu.align_x = 'CENTER'
    cu.align_y = 'BOTTOM'
    cu.extrude = depth * size / 2
    cu.bevel_depth = bevel * size
    cu.bevel_resolution = 2
    cu.resolution_u = 4
    try:
        cu.font = bpy.data.fonts.load(font or _font('Arial Black.ttf'), check_existing=True)
    except Exception:
        pass
    tmp = bpy.data.objects.new(nm + '_tmp', cu)
    bpy.context.scene.collection.objects.link(tmp)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(cu)
    me.materials.clear()
    me.materials.append(_vivid(col, emit))
    me.materials.append(_ink_hull(ink))
    ob = bpy.data.objects.new(nm + '_num', me)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = P
    ob.location = (0, bevel * size, 0)
    bmc = bmesh.new()
    bmc.from_mesh(me)
    bmesh.ops.remove_doubles(bmc, verts=bmc.verts, dist=size * 1e-4)
    bmesh.ops.recalc_face_normals(bmc, faces=bmc.faces)
    bmc.to_mesh(me)
    bmc.free()
    for poly in me.polygons:
        poly.use_smooth = False
    sol = ob.modifiers.new('outline', 'SOLIDIFY')
    sol.thickness = outline * size
    sol.offset = 1.0
    sol.use_flip_normals = True
    sol.use_even_offset = False
    sol.use_quality_normals = True
    sol.material_offset = 1
    sol.use_rim = False
    return ob


KINDS['big_number'] = _big_number


def _key_vec(ob, path, keys, base=None, scalar=False):
    for t, v in sorted(keys, key=lambda k: k[0]):
        if scalar and isinstance(v, (int, float)):
            v = (v, v, v)
        val = Vector(v) if base is None else base + Vector(v)
        setattr(ob, path, val if path != 'rotation_euler' else tuple(math.radians(a) for a in v))
        ob.keyframe_insert(path, frame=round(t * 30))


def big_number(ctx, text='35M', at=None, loc=(0, 0, 0), size=0.3, col='#ffcf1a', billboard=False, yaw=0.0, pos=None, scale=None,
               rot=None, pop=None, drop=None, show=None, **kw):
    """FX entry. pos [[t, [dx, dy, dz]]] (world-axis offsets from loc / the anchor), scale [[t, s]], rot [[t, [rx, ry, rz]]]
    (degrees, the number's own axes), pop t (springs in from nothing), drop [t0, t1, h] (falls h m under gravity, lands at
    t1 with a squash), show [t0, t1] (visible only then). Lift-off-a-screen: billboard + pop + pos + scale growing; past the
    lens: pos toward the camera with scale up; onto a desk: billboard false + drop."""
    at, loc = _at_loc(at, loc)
    root = make(ctx, 'big_number', loc=loc, at=at, billboard=billboard, yaw=yaw, text=text, size=size, col=col, **kw)
    pv = root['pivot']
    if pos:
        _key_vec(root, 'location', pos, base=Vector(loc))
    if scale:
        _key_vec(root, 'scale', scale, scalar=True)
    if rot:
        _key_vec(pv, 'rotation_euler', rot)
    if pop is not None:
        f = round(pop * 30)
        for ff, s in ((f - 1, EPS), (f, 0.15), (f + 4, 1.18), (f + 7, 0.95), (f + 10, 1.0)):
            pv.scale = (s, s, s)
            pv.keyframe_insert('scale', frame=ff)
    if drop:
        t0, t1 = drop[0], drop[1]
        h = drop[2] if len(drop) > 2 else 1.0
        f0, f1 = round(t0 * 30), round(t1 * 30)
        for ff, y in ((f0, h), (f1, 0.0)):
            pv.location = (0, y, 0)
            pv.keyframe_insert('location', frame=ff)
        _interp(pv, 'location', 'QUAD', 'EASE_IN', frames={f0})
        for ff, s in ((f1 - 1, (0.94, 1.08, 0.94)), (f1 + 1, (1.16, 0.78, 1.16)), (f1 + 4, (0.96, 1.05, 0.96)), (f1 + 7, (1, 1, 1))):
            pv.scale = s
            pv.keyframe_insert('scale', frame=ff)
    if show:
        obs = [root] + list(root.children_recursive)
        key_hide(obs, [(-100000, True), (round(show[0] * 30), False), (round(show[1] * 30), True)])
        for o in obs:
            _interp(o, 'hide_render', 'CONSTANT')
    return root


# ---------------------------------------------------------------- dollar bills

def _bill_material(name, col='#a9dba0', dark='#3c8a4a', light='#dcf1cf'):
    """UV-drawn cartoon bill: light green, darker inner border, ink edge, pale oval in the middle (the $ sits on it)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, Lk = nt.nodes.new, nt.links.new
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.7
    tc = N('ShaderNodeTexCoord')
    sep = N('ShaderNodeSeparateXYZ')
    Lk(tc.outputs['UV'], sep.inputs[0])

    def op(kind, a, bb=None):
        n = N('ShaderNodeMath')
        n.operation = kind
        for i, v in enumerate((a, bb)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                Lk(v, n.inputs[i])
        return n.outputs[0]
    du = op('ABSOLUTE', op('SUBTRACT', sep.outputs['X'], 0.5))
    dv = op('ABSOLUTE', op('SUBTRACT', sep.outputs['Y'], 0.5))
    edge_u = op('MULTIPLY', op('SUBTRACT', 0.5, du), 2.35)          # bill is ~2.35x wider than tall: same border width
    edge = op('MINIMUM', edge_u, op('SUBTRACT', 0.5, dv))
    ink_m = op('LESS_THAN', edge, 0.035)
    band = op('MULTIPLY', op('LESS_THAN', edge, 0.13), op('GREATER_THAN', edge, 0.085))
    oval = op('LESS_THAN', op('ADD', op('POWER', op('DIVIDE', du, 0.20), 2.0), op('POWER', op('DIVIDE', dv, 0.36), 2.0)), 1.0)
    m1 = N('ShaderNodeMix'); m1.data_type = 'RGBA'
    Lk(band, m1.inputs[0]); m1.inputs[6].default_value = hexrgb(col); m1.inputs[7].default_value = hexrgb(dark)
    m2 = N('ShaderNodeMix'); m2.data_type = 'RGBA'
    Lk(oval, m2.inputs[0]); Lk(m1.outputs[2], m2.inputs[6]); m2.inputs[7].default_value = hexrgb(light)
    m3 = N('ShaderNodeMix'); m3.data_type = 'RGBA'
    Lk(ink_m, m3.inputs[0]); Lk(m2.outputs[2], m3.inputs[6]); m3.inputs[7].default_value = hexrgb(INK)
    Lk(m3.outputs[2], b.inputs['Base Color'])
    Lk(m3.outputs[2], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 0.12
    return m


_BILL_MAT = {}


def _bill(P, nm, w=0.16, h=0.068, grip_dot=None, **kw):
    """Cartoon dollar bill card: a 10x4 grid (so it can curl), UV-drawn face, a '$' on the oval, small corner circles.
    Handle 'bend' = the curl modifier's object (bills_burst keys its angle)."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    nx, ny = 10, 4
    vs = [[bm.verts.new(((i / nx - 0.5) * w, (j / ny - 0.5) * h, 0.0)) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
            for lp, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                lp[uv].uv = (a / nx, b / ny)
    key = (round(w, 4), round(h, 4))
    m = _BILL_MAT.get('m')
    try:
        m and m.name
    except ReferenceError:
        m = None
    if m is None:
        m = _BILL_MAT['m'] = _bill_material('bill_mat')
    ob = _bm_obj(nm + '_bill', P, bm, [m])
    sd = ob.modifiers.new('curl', 'SIMPLE_DEFORM')
    sd.deform_method = 'BEND'
    sd.deform_axis = 'Y'
    sd.angle = 0.0
    dk = flat('#2f6b3a')
    t = label_text(nm + '_usd', '$', ob, (0, -h * 0.02, 0.0008), h * 0.55, dk)
    t2 = label_text(nm + '_usdB', '$', ob, (0, -h * 0.02, -0.0008), h * 0.55, dk, rot=0.0)
    t2.rotation_euler = (0, math.pi, 0)
    for sx in (-1, 1):
        for sy in (-1, 1):
            c = label_text(f'{nm}_one{sx}{sy}', '1', ob, (sx * w * 0.40, sy * h * 0.30, 0.0008), h * 0.20, dk)
    return ob


KINDS['bill'] = _bill


def bill(ctx, at=None, loc=(0, 0, 0), scale=1.0, billboard=True, flutter=None, **kw):
    """FX entry: one bill (billboard by default). flutter [t0, t1]: a gentle in-place sway and curl."""
    at, loc = _at_loc(at, loc)
    root = make(ctx, 'bill', loc=loc, at=at, billboard=billboard, scale=scale, **kw)
    if flutter:
        ob = next(o for o in root.children_recursive if o.name.endswith('_bill'))
        pv = root['pivot']
        f0, f1 = round(flutter[0] * 30), round(flutter[1] * 30)
        for k, f in enumerate(range(f0, f1 + 1, 4)):
            ob.modifiers['curl'].angle = 0.5 * math.sin(k * 0.9)
            ob.keyframe_insert('modifiers["curl"].angle', frame=f)
            pv.rotation_euler = (0.25 * math.sin(k * 0.7), 0.0, 0.18 * math.sin(k * 0.5))
            pv.keyframe_insert('rotation_euler', frame=f)
    return root


def bills_burst(ctx, t, at=None, loc=(0, 0, 0), n=12, toward=(0, 0, 1), spread=40.0, speed=1.6, gravity=1.4, drag=2.2,
                flutter=0.35, floor=None, dur=2.6, scale=1.0, seed=7):
    """FX: puff N bills out of a point (an anchor/object or `loc`) at t; they shoot out in a cone round `toward` (world),
    slow down, then tumble and flutter down (terminal ~gravity/drag m/s, sideways sway, curling paper). `floor` (world z):
    they land and lie there. Keyed every 2 frames for `dur` s; hidden before t."""
    rnd = _random.Random(seed)
    sc = bpy.context.scene
    if isinstance(at, bpy.types.Object):
        sc.frame_set(round(t * 30))
        p0 = at.matrix_world.translation.copy() + Vector(loc)
    else:
        p0 = Vector(at if at is not None else loc)
    d0 = Vector(toward).normalized()
    a0 = d0.orthogonal().normalized()
    b0 = d0.cross(a0)
    roots = []
    f0 = round(t * 30)
    for i in range(n):
        r = make(ctx, 'bill', loc=tuple(p0), billboard=False, scale=scale * (0.85 + 0.3 * rnd.random()))
        ob = next(o for o in r.children_recursive if o.name.endswith('_bill'))
        ang = math.radians(spread) * math.sqrt(rnd.random())
        ph = rnd.random() * 2 * math.pi
        v = (d0 * math.cos(ang) + (a0 * math.cos(ph) + b0 * math.sin(ph)) * math.sin(ang)) * speed * (0.6 + 0.6 * rnd.random())
        p = Vector(p0)
        rot = Vector((rnd.random() * 6.28, rnd.random() * 6.28, rnd.random() * 6.28))
        w = Vector(((rnd.random() - 0.5) * 9, (rnd.random() - 0.5) * 9, (rnd.random() - 0.5) * 6))
        hz = Vector((math.cos(ph * 1.7), math.sin(ph * 1.7), 0))
        om, ph2 = 3.0 + 2.0 * rnd.random(), rnd.random() * 6.28
        landed = False
        s_full = Vector(r.scale)
        key_hide([r] + list(r.children_recursive), [(-100000, True), (f0 + (i % 3), False)])
        for o in [r] + list(r.children_recursive):
            _interp(o, 'hide_render', 'CONSTANT')
        steps = int(dur * 30)
        for k in range(steps + 1):
            tt = k / 30.0
            if k % 2 == 0 or k == steps:
                f = f0 + (i % 3) + k
                r.location = p
                r.rotation_euler = rot
                r.keyframe_insert('location', frame=f)
                r.keyframe_insert('rotation_euler', frame=f)
                if k <= 4:
                    s = 0.2 + 0.8 * min(1.0, k / 4)
                    r.scale = s_full * s
                    r.keyframe_insert('scale', frame=f)
                ob.modifiers['curl'].angle = 0.0 if landed else 0.7 * math.sin(om * 1.3 * tt + ph2)
                ob.keyframe_insert('modifiers["curl"].angle', frame=f)
            if landed:
                continue
            dt = 1 / 30.0
            v += (Vector((0, 0, -gravity)) - v * drag + hz * flutter * math.sin(om * tt + ph2) * 3.0) * dt
            p = p + v * dt
            rot = rot + w * dt
            w *= 0.995
            if floor is not None and p.z <= floor + 0.002:
                p.z = floor + 0.002
                rot = Vector((0.0, 0.0, rot.z))
                landed = True
        roots.append(r)
    return roots


# ---------------------------------------------------------------- sheep carrying a bill

def _sheep_bill(P, nm, wide=True, **kw):
    """Cartoon sheep cutout (faces +x) with a dollar bill in its mouth: scalloped wool, dark face, wide-awake eyes."""
    D = Draw()
    dark, wool, woolS = '#3a3340', '#f7f4ec', '#d9d4ca'
    for x in (-0.095, -0.05, 0.05, 0.095):
        D.stroke([(x, 0.07), (x + 0.004, 0.006)], 0.024, dark, 0.0)
        D.fill(ellipse(x + 0.006, 0.004, 0.016, 0.008, 10), INK, SUB)
    body = []
    nb = 12
    for i in range(nb * 6 + 1):
        u = i / (nb * 6)
        a = 2 * math.pi * u
        rr = 1.0 + 0.10 * abs(math.sin(math.pi * u * nb))
        body.append((0.155 * rr * math.cos(a), 0.15 + 0.095 * rr * math.sin(a)))
    D.shape(body[:-1], wool, 2 * SUB)
    D.stroke([(-0.11, 0.20), (-0.04, 0.225)], 0.010, woolS, 4 * SUB)
    D.stroke([(0.11, 0.0 + 0.11), (0.06, 0.09)], 0.010, woolS, 4 * SUB)
    hx, hy = 0.16, 0.205
    head = [(hx + 0.058 * math.cos(a) * (1 + 0.15 * math.cos(a)), hy + 0.072 * math.sin(a)) for a in [2 * math.pi * k / 28 for k in range(28)]]
    for s in (-1, 1):
        ear = ellipse(hx + 0.012 * s - 0.03, hy + 0.045, 0.038, 0.015, 12)
        ear = rot2(ear, 0.5 * s, hx - 0.03, hy + 0.045)
        D.shape(ear, dark, 5 * SUB)
    D.shape(head, dark, 6 * SUB)
    tuft = [(hx - 0.04 + 0.08 * k / 10, hy + 0.06 + 0.02 * abs(math.sin(math.pi * k / 2.5))) for k in range(11)] + [(hx + 0.035, hy + 0.045), (hx - 0.035, hy + 0.045)]
    D.shape(tuft, wool, 8 * SUB)
    for k, ex in enumerate((hx - 0.018, hx + 0.026)):
        er = 0.020 if wide else 0.014
        D.shape(ellipse(ex, hy + 0.012, er, er * 1.1, 16), '#ffffff', 10 * SUB, ow=OW * 0.6)
        D.fill(ellipse(ex + 0.004, hy + 0.010, er * 0.45, er * 0.5, 12), INK, 12 * SUB)
    # the bill in its mouth
    bill_pts = rot2([(-0.05, -0.02), (0.05, -0.02), (0.05, 0.02), (-0.05, 0.02)], -0.25, 0, 0)
    bill_pts = shift(bill_pts, hx + 0.055, hy - 0.06)
    D.shape(bill_pts, '#a9dba0', 14 * SUB)
    D.stroke(shift(rot2([(-0.043, -0.013), (0.043, -0.013), (0.043, 0.013), (-0.043, 0.013)], -0.25, 0, 0), hx + 0.055, hy - 0.06),
             0.004, '#3c8a4a', 15 * SUB, closed=True)
    ob = D.build(nm + '_sheep', P)
    t = label_text(nm + '_sheepusd', '$', P, (hx + 0.055, hy - 0.062, 16 * SUB), 0.024, '#2f6b3a', rot=-0.25)
    return ob


KINDS['sheep_bill'] = _sheep_bill


def sheep_bill(ctx, at=None, loc=(0, 0, 0), scale=1.0, flip=False, **kw):
    at, loc = _at_loc(at, loc)
    return make(ctx, 'sheep_bill', loc=loc, at=at, scale=scale, flip=flip, **kw)


def sheep_hop(ctx, t0, path, n=3, gap=0.7, hop=0.6, h=0.35, scale=1.0, hide_after=True, flip=False):
    """FX: n sheep hop one after another from path[0] to path[-1] (world points; build.py resolves anchors and
    path_offset) on a parabola h m high, taking `hop` s, squashing at take-off and landing and tipping nose-up then
    nose-down. Billboard cutouts. Hidden before their hop (and after it with hide_after)."""
    a, b = Vector(path[0]), Vector(path[-1])
    roots = []
    for i in range(n):
        r = make(ctx, 'sheep_bill', loc=tuple(a), scale=scale, flip=flip)
        pv = r['pivot']
        ts = t0 + i * gap
        f0, f1 = round(ts * 30), round((ts + hop) * 30)
        obs = [r] + list(r.children_recursive)
        keys = [(-100000, True), (f0 - 3, False)] + ([(f1 + 4, True)] if hide_after else [])
        key_hide(obs, keys)
        for o in obs:
            _interp(o, 'hide_render', 'CONSTANT')
        for f in range(f0 - 3, f1 + 4):
            u = max(0.0, min(1.0, (f - f0) / max(1, f1 - f0)))
            p = a.lerp(b, u) + Vector((0, 0, 4 * h * u * (1 - u)))
            r.location = p
            r.keyframe_insert('location', frame=f)
            tip = -0.45 * (u - 0.5) * 2 if 0 < u < 1 else 0.0
            pv.rotation_euler = (0, 0, tip * (-1 if flip else 1))
            pv.keyframe_insert('rotation_euler', frame=f)
        for ff, s in ((f0 - 3, (1, 1, 1)), (f0 - 1, (1.12, 0.84, 1)), (f0 + 2, (0.92, 1.12, 1)), (f0 + 6, (1, 1, 1)),
                      (f1 - 1, (1, 1, 1)), (f1 + 1, (1.14, 0.82, 1)), (f1 + 4, (1, 1, 1))):
            pv.scale = s
            pv.keyframe_insert('scale', frame=ff)
        roots.append(r)
    return roots


# ---------------------------------------------------------------- "$0.17" rubber-stamp mark

def _grunge_ink(col, name=None, cut=0.22):
    """Stamp ink: flat colour with speckled gaps (noise threshold -> transparent), so it reads as a real stamp."""
    m = bpy.data.materials.new(name or f'stampink_{col}')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N, Lk = nt.nodes.new, nt.links.new
    o = N('ShaderNodeOutputMaterial')
    e = N('ShaderNodeEmission')
    e.inputs['Color'].default_value = hexrgb(col)
    e.inputs['Strength'].default_value = 1.0
    tr = N('ShaderNodeBsdfTransparent')
    tc = N('ShaderNodeTexCoord')
    nz = N('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 55.0
    nz.inputs['Detail'].default_value = 8.0
    nz.inputs['Roughness'].default_value = 0.7
    Lk(tc.outputs['Object'], nz.inputs['Vector'])
    ramp = N('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = cut
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].position = cut + 0.04
    ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    Lk(nz.outputs['Fac'], ramp.inputs['Fac'])
    ms = N('ShaderNodeMixShader')
    Lk(ramp.outputs['Color'], ms.inputs[0])
    Lk(tr.outputs[0], ms.inputs[1])
    Lk(e.outputs[0], ms.inputs[2])
    Lk(ms.outputs[0], o.inputs['Surface'])
    try:
        m.surface_render_method = 'DITHERED'
    except (AttributeError, TypeError):
        m.blend_method = 'HASHED'
    return m


def _stamp_mark(P, nm, text='$0.17', w=0.26, h=0.12, col='#d8262e', ang=-8.0, **kw):
    """Rubber-stamp mark: double rounded frame + heavy text, speckled red ink, tilted `ang` degrees."""
    ink = _grunge_ink(col, nm + '_ink')
    D = Draw()
    rr = h * 0.18

    def rrect(W, H, r):
        pts = []
        for cx, cy, a0 in ((W / 2 - r, H / 2 - r, 0), (-W / 2 + r, H / 2 - r, 90), (-W / 2 + r, -H / 2 + r, 180), (W / 2 - r, -H / 2 + r, 270)):
            pts += [(cx + r * math.cos(math.radians(a0 + 90 * k / 6)), cy + r * math.sin(math.radians(a0 + 90 * k / 6))) for k in range(7)]
        return pts
    D.stroke(rrect(w, h, rr), h * 0.10, ink, 0.0, closed=True)
    D.stroke(rrect(w - h * 0.22, h * 0.78, rr * 0.6), h * 0.03, ink, SUB, closed=True)
    ob = D.build(nm + '_mark', P, shadow=False)
    P.rotation_euler = (0, 0, math.radians(ang))
    tx = label_text(nm + '_txt', text, P, (0, -h * 0.05, SUB * 2), h * 0.78, ink, offset=h * 0.015, font=_font('Impact.ttf', 'Arial Black.ttf'))
    return ob


KINDS['stamp_mark'] = _stamp_mark


def stamp_slam(ctx, t, at=None, loc=(0, 0, 0), text='$0.17', size=1.0, billboard=True, rot=None, tool=True, ang=-8.0,
               lead=0.20, lift=0.30, col='#d8262e'):
    """FX: a rubber stamp slams down along the mark's normal and leaves the "$0.17" mark at t (pop 1.25 -> 1), then lifts
    away. billboard: the mark faces the camera (screen inserts); else rot [rx, ry, rz] degrees sets its plane (default:
    lying flat on a desk, facing up)."""
    root = _empty(uname('stamp_slam'))
    if billboard:
        face_cam(root, ctx)
    else:
        root.rotation_euler = tuple(math.radians(a) for a in (rot or (0, 0, 0)))
    if isinstance(at, bpy.types.Object):
        follow(root, at)
        root.location = loc
    else:
        root.location = at if at is not None else loc
    root.scale = (size, size, size)
    mark = make(ctx, 'stamp_mark', parent=root, loc=(0, 0, 0.001), text=text, ang=ang, col=col)
    f = round(t * 30)
    for ff, s in ((f - 1, EPS), (f, 1.25), (f + 2, 0.94), (f + 4, 1.0)):
        mark.scale = (s, s, s)
        mark.keyframe_insert('scale', frame=ff)
    _interp(mark, 'scale', 'CONSTANT', frames={f - 1})
    if tool:
        tl = make(ctx, 'stamp', parent=root, loc=(0, 0, lift), text=text, scale=1.6)
        tl.rotation_euler = (math.radians(90), 0, math.radians(ang))
        touch = 0.145 * 1.6 + 0.002
        fl0, fl1 = round((t - lead) * 30), round((t + 0.35) * 30)
        for ff, z in ((fl0, lift + touch), (f, touch), (f + 3, touch), (fl1, lift + touch + 0.05)):
            tl.location = (0, 0, z)
            tl.keyframe_insert('location', frame=ff)
        _interp(tl, 'location', 'QUAD', 'EASE_IN', frames={fl0})
        obs = [tl] + list(tl.children_recursive)
        key_hide(obs, [(-100000, True), (fl0 - 1, False), (fl1 + 1, True)])
        for o in obs:
            _interp(o, 'hide_render', 'CONSTANT')
    return root
