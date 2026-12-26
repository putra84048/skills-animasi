# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Blender side of the pebble face (opt-in: "face_style": "pebble").

Every proportion below is face2d.py's, in head-radius units (u right, v up, head centre at 0). One head pivot carries the
continuous channels as custom properties, keyframed with eased Bezier keys:

    turn -1..1, gx gy -1..1 (gaze), tilt (radians), blush 0..1, bl_a bl_l / br_a br_l (screen-left / screen-right brow
    angle in degrees and lift -1..1), back (0/1, held)

Features are plain meshes whose transforms follow those channels through simple-expression drivers (no Python needed
at render time), so they slide with turn, compress on the far side and move with gaze. Shape states (each eye, mouth)
are swap meshes keyed on and off with hide_render, exactly like the round face. The hair cap is a mask in the head
fill's shader, so its far side follows turn continuously and the back view is the same mask lowered.

The rig never builds the round head: kit/cutout.py hands the head over through spec['head_rig'] (same hook as seeded
faces). set_face() only records; finish() (called from engine/build.py) builds the shapes each actor used and keys them.
"""
import math

import bpy

from core import F
from look import flat, hexrgb
from cutout import LAYER, INK, fill, stroke, _disc
from pebble import body

SKIN = '#f8f7f3'
HAIR = {'brown': '#80522e', 'grey': '#9c9ca2', 'black': '#2c2c32', 'ginger': '#c4682c'}
HAT = '#3e3f48'
WHITE = '#fcfcfa'
SPARK = '#ffffff'
RED = '#e24654'
BLUSH = '#ff808c'

EYE_STATES = ('open', 'half', 'closed', 'happy', 'squint', 'wide')
MOUTHS = ('flat', 'smirk', 'smile', 'frown', 'o', 'grin', 'gritted', 'shout', 'laugh', 'wobble', 'scream')
# old round-face (and seeded) names -> pebble parts, so every existing plan keeps working
EYE_MAP = {'dot': 'open', 'smug': 'half:8', 'angry': 'open', 'manic': 'wide', 'shocked': 'wide', 'blink': 'closed',
           'laugh': 'happy', 'grin': 'happy', 'warm': 'happy', 'sad': 'half:-8', 'pout': 'open'}
MOUTH_MAP = {'small_o': 'o', 'gasp': 'o', 'grimace': 'gritted', 'pout': 'frown', 'talk_a': 'o',
             'talk_b': 'smile', 'yell_a': 'shout', 'yell_b': 'o'}
BROWS = {'flat': ((0, 0), (0, 0)), 'raised': ((-6, 0.15), (-10, 0.6)), 'angry': ((30, -0.35), (30, -0.35)),
         'worried': ((-26, 0.3), (-26, 0.3)), 'shock': ((-4, 1.0), (-4, 1.0)), 'manic': ((28, -0.2), (28, -0.2)),
         'up': ((-8, 0.6), (-8, 0.6)), 'down': ((-12, -0.2), (-12, -0.2)), 'smug': ((-4, 0.1), (12, 0.3)),
         'sceptical': ((-18, 0.8), (22, -0.2)), 'happy': ((-12, 0.45), (-12, 0.45)), 'panic': ((-26, 0.6), (-26, 0.6)),
         'furious': ((34, -0.2), (34, -0.2)), 'wink': ((-8, 0.55), (14, -0.1)), 'laugh': ((-16, 0.6), (-16, 0.6))}
# new expressions (face2d.py ROWS); old preset names (calm smug angry ... in actors.FACES) keep their old meaning
FACES = {
    'furious': ('squint', 'furious', 'gritted', 0.0), 'wink': ('open,happy', 'wink', 'smirk', 0.0),
    'sceptical': ('open,half:-6', 'sceptical', 'flat', 0.0), 'panic': ('wide', 'panic', 'gritted', 0.0),
    'evil': ('half:-14', 'manic', 'grin', 0.0), 'glare': ('open', 'angry', 'frown', 0.0),
    'beam': ('happy', 'happy', 'smile', 0.8), 'giggle': ('happy', 'laugh', 'laugh', 0.5),
    'aghast': ('wide', 'shock', 'o', 0.0), 'fret': ('open', 'worried', 'wobble', 0.0),
}
GAZE = {'center': (0.0, 0.0), 'camera': (0.0, 0.0), 'left': (-0.85, 0.0), 'right': (0.85, 0.0), 'up': (0.0, 1.0),
        'down': (0.0, -1.0), 'up_left': (-0.7, 0.6), 'up_right': (0.7, 0.6), 'down_left': (-0.7, -0.6),
        'down_right': (0.7, -0.6)}
EASE = {'turn': None, 'gx': 3, 'gy': 3, 'tilt': 5, 'blush': 6, 'bl_a': 4, 'bl_l': 4, 'br_a': 4, 'br_l': 4}
CONT = ('turn', 'gx', 'gy', 'tilt', 'blush', 'bl_a', 'bl_l', 'br_a', 'br_l', 'back')
REPLACED = {'_sidehair', '_tufts', '_grey_puffs', '_boss_face', '_slick_hair', '_fringe', '_curls', '_long_hair', '_bun'}
ACC_FROM_LOOK = {'_glasses': 'glasses', '_moustache': 'moustache', '_beard': 'beard'}   # redrawn on the pebble face
HATS = ('bowler', 'peaked', 'helmet', 'head_mirror')
TILT_K = 0.25          # outline shape keys: heavy side turned by this many radians at value 1


def _hex(v, default):
    if v is None:
        return None
    return HAIR.get(v, v if str(v).startswith('#') else default)


# ---------------------------------------------------------------- 2D helpers (head units; scaled to metres on build)

def ell(u, v, rx, ry, n=48, a0=0.0, a1=2 * math.pi, closed=True):
    m = n if closed and abs(a1 - a0 - 2 * math.pi) < 1e-6 else n + 1
    return [(u + rx * math.cos(a0 + (a1 - a0) * i / n), v + ry * math.sin(a0 + (a1 - a0) * i / n)) for i in range(m)]


def lin(a, b, n):
    return [a + (b - a) * i / (n - 1) for i in range(n)]


def outline(seed, rot=0.0):
    """face2d Head.outline(): soft pebble, heavier line bottom-right. rot: turn the heavy side (head tilted by -rot
    keeps it bottom-right on screen)."""
    out, inn = [], []
    for i in range(180):
        a = 2 * math.pi * i / 180
        r = 1 + 0.030 * math.sin(2 * a + 0.7 + seed * 3) + 0.018 * math.sin(3 * a + 1.9 + seed * 5) + 0.010 * math.sin(5 * a + seed * 7)
        u, v = r * math.cos(a), r * math.sin(a) * 1.04
        if v > 0:
            u *= 1 - 0.05 * v
        w = 0.042 + 0.030 * max(0.0, math.cos(a + rot + 0.8))
        m = math.hypot(u, v)
        out.append((u, v))
        inn.append((u * (m - w) / m, v * (m - w) / m))
    return out, inn


def clip_below(poly, c, ang):
    """Keep the part of a convex polygon below the line through c at angle ang (Sutherland-Hodgman, one plane)."""
    nx, ny = -math.sin(ang), math.cos(ang)
    side = lambda p: (p[0] - c[0]) * nx + (p[1] - c[1]) * ny
    out = []
    for i in range(len(poly)):
        p, q = poly[i], poly[(i + 1) % len(poly)]
        sp, sq = side(p), side(q)
        if sp <= 0:
            out.append(p)
        if (sp < 0) != (sq < 0):
            t = sp / (sp - sq)
            out.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
    return out


def brush_mesh(pts, w0, w1=None, per_seg=10, disc_n=12):
    """face2d brush(): round dabs along a polyline, width w0 -> w1 by length. Fixed vertex count for a given point count
    (so two shapes of the same stroke can be shape keys). Returns (verts, faces)."""
    w1 = w0 if w1 is None else w1
    if len(pts) == 1:
        d = _disc(pts[0][0], pts[0][1], w0 / 2, disc_n)
        return d, [list(range(len(d)))]
    L = [0.0]
    for i in range(1, len(pts)):
        L.append(L[-1] + math.dist(pts[i - 1], pts[i]))
    tot = L[-1] or 1.0
    samp = []
    for i in range(len(pts) - 1):
        for k in range(per_seg + (1 if i == len(pts) - 2 else 0)):
            f = k / per_seg
            x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f
            y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f
            d = L[i] + (L[i + 1] - L[i]) * f
            samp.append((x, y, (w0 + (w1 - w0) * d / tot) / 2))
    verts, faces = [], []
    for (x, y, r) in samp:
        b = len(verts)
        verts += _disc(x, y, r, disc_n)
        faces.append(list(range(b, b + disc_n)))
    for (x0, y0, r0), (x1, y1, r1) in zip(samp, samp[1:]):
        dx, dy = x1 - x0, y1 - y0
        ln = math.hypot(dx, dy) or 1e-9
        nx, ny = -dy / ln, dx / ln
        b = len(verts)
        verts += [(x0 + nx * r0, y0 + ny * r0), (x1 + nx * r1, y1 + ny * r1), (x1 - nx * r1, y1 - ny * r1), (x0 - nx * r0, y0 - ny * r0)]
        faces.append([b, b + 1, b + 2, b + 3])
    return verts, faces


# ---------------------------------------------------------------- feature shapes (face2d eye()/mouth()/brow()/nose())
# each returns [(layer, kind, pts, w0, w1)]; layer = colour name, kind 'fill' | 'line' | 'ring'

def eye_shape(state, side, lid):
    if state == 'open':
        return [('ink', 'fill', ell(0, 0, 0.088, 0.128), 0, 0), ('spark', 'fill', ell(-0.028, 0.045, 0.024, 0.026, 20), 0, 0)]
    if state == 'half':
        t = math.radians(lid) * side
        ly = 0.012
        body = clip_below(ell(0, -0.01, 0.088, 0.128), (0, ly), t)
        lid_l = [(-0.125 * math.cos(t), ly - 0.125 * math.sin(t)), (0.115 * math.cos(t), ly + 0.115 * math.sin(t))]
        return [('ink', 'fill', body, 0, 0), ('ink', 'line', lid_l, 0.048, 0.048)]
    if state == 'closed':
        return [('ink', 'line', [(u * 0.1, -0.035 * (1 - u * u)) for u in lin(-1, 1, 9)], 0.048, 0.048)]
    if state == 'happy':
        return [('ink', 'line', [(u * 0.1, -0.015 + 0.05 * (1 - u * u)) for u in lin(-1, 1, 9)], 0.05, 0.05)]
    if state == 'squint':
        d = -side
        return [('ink', 'line', [(-d * 0.075, 0.065), (d * 0.065, 0), (-d * 0.075, -0.065)], 0.05, 0.05)]
    if state == 'wide':        # the pupil is separate (it follows gaze inside the white)
        e = ell(0, 0.02, 0.135, 0.15)
        return [('white', 'fill', e, 0, 0), ('ink', 'ring', e, 0.042, 0.042)]
    raise SystemExit(f'[pebble] unknown eye state {state!r}; use one of {EYE_STATES}')


def mouth_shape(kind):
    X = lambda a: a
    if kind == 'flat':
        return [('ink', 'line', [(-0.07, 0), (0.075, 0.004)], 0.045, 0.045)]
    if kind == 'smirk':
        return [('ink', 'line', [(-0.08, 0.008), (0.0, -0.016), (0.06, -0.005), (0.105, 0.035)], 0.045, 0.045)]
    if kind == 'smile':
        return [('ink', 'line', [(a * 0.14, -0.06 * (1 - a * a) + 0.02) for a in lin(-1, 1, 11)], 0.045, 0.045)]
    if kind == 'frown':
        pts = [(a * 0.075, 0.045 * (1 - a * a) - 0.02) for a in lin(-1, 1, 13)]
        return [('ink', 'fill', pts + [(0.06, -0.025), (-0.06, -0.025)], 0, 0)]
    if kind == 'o':
        return [('ink', 'fill', ell(0.01, -0.01, 0.05, 0.062, 32), 0, 0)]
    if kind == 'wobble':
        return [('ink', 'line', [(a * 0.1, 0.014 * math.sin(a * 9)) for a in lin(-1, 1, 15)], 0.04, 0.04)]
    if kind == 'grin':
        top = [(X(-0.21), 0.04), (X(0.21), 0.04)]
        bot = [(a * 0.21, 0.04 - 0.16 * math.sqrt(max(0, 1 - a * a))) for a in lin(1, -1, 21)]
        return [('ink', 'fill', top + bot[1:-1], 0, 0),
                ('spark', 'fill', [(-0.17, 0.022), (0.17, 0.022), (0.15, -0.035), (-0.15, -0.035)], 0, 0)]
    if kind == 'gritted':
        box = [(-0.14, 0.055), (0.14, 0.055), (0.14, -0.055), (-0.14, -0.055)]
        out = [('white', 'fill', box, 0, 0), ('ink', 'ring', box, 0.04, 0.04), ('ink', 'line', [(-0.14, 0), (0.14, 0)], 0.024, 0.024)]
        out += [('ink', 'line', [(a, 0.055), (a, -0.055)], 0.022, 0.022) for a in (-0.07, 0.0, 0.07)]
        return out
    if kind in ('shout', 'laugh'):
        w = 0.16 if kind == 'shout' else 0.2
        top = [(a * w, 0.05 + (0.02 * (1 - a * a) if kind == 'shout' else 0)) for a in lin(-1, 1, 11)]
        bot = [(a * w, 0.05 - 0.22 * math.sqrt(max(0, 1 - a * a))) for a in lin(1, -1, 21)]
        out = [('ink', 'fill', top + bot[1:-1], 0, 0), ('red', 'fill', ell(0.0, -0.12, 0.10, 0.055, 32), 0, 0)]
        if kind == 'laugh':
            out.append(('spark', 'fill', [(-0.16, 0.04), (0.16, 0.04), (0.14, 0.0), (-0.14, 0.0)], 0, 0))
        return out
    if kind == 'scream':       # top-of-the-lungs: a huge tall open mouth with a tongue
        return [('ink', 'fill', ell(0.0, -0.13, 0.23, 0.31, 40), 0, 0),
                ('red', 'fill', ell(0.0, -0.32, 0.15, 0.09, 32), 0, 0)]
    raise SystemExit(f'[pebble] unknown mouth {kind!r}; use one of {MOUTHS}')


def nose_pts(k):
    return [(0, 0.045), (0.035 * k, 0.012), (0.012, -0.02), (-0.012, -0.024)]


# ---------------------------------------------------------------- materials

def hair_mask_material(name, skin, hair, pv, R):
    """Head fill: skin with the hair cap as a mask in head space (face2d hair()). Inputs driven by the pivot's channels."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    out = N('ShaderNodeOutputMaterial')
    em = N('ShaderNodeEmission')
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    if hair is None:
        em.inputs['Color'].default_value = hexrgb(skin)
        return m
    tc = N('ShaderNodeTexCoord')
    tc.object = pv
    sep = N('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs[0])

    def op(kind, a, b=None, c=None):
        n = N('ShaderNodeMath')
        n.operation = kind
        for i, v in enumerate((a, b, c)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                nt.links.new(v, n.inputs[i])
        return n.outputs[0]

    def val(nm, prop, expr):
        n = N('ShaderNodeValue')
        n.name = n.label = nm
        fc = n.outputs[0].driver_add('default_value')
        d = fc.driver
        d.type = 'SCRIPTED'
        v = d.variables.new()
        v.name = 'x'
        v.targets[0].id = pv
        v.targets[0].data_path = f'["{prop}"]'
        d.expression = expr
        return n.outputs[0]

    u = op('DIVIDE', sep.outputs[0], R)
    v = op('DIVIDE', sep.outputs[1], R)
    far = val('far', 'turn', '-1 if x>0 else 1')
    k = val('k', 'turn', 'min(1.0,abs(x)*1.6)')
    back = val('back', 'back', 'x')
    uf = op('MULTIPLY', u, far)
    reach = op('MINIMUM', op('MAXIMUM', op('DIVIDE', op('SUBTRACT', uf, 0.30), 0.6), 0.0), 1.0)
    side = op('MULTIPLY', op('MULTIPLY', op('POWER', reach, 1.3), k), 0.95)
    fringe = op('ADD', op('SUBTRACT', 0.66, op('MULTIPLY', uf, 0.07)), op('MULTIPLY', op('SINE', op('MULTIPLY', u, 17.0)), 0.025))
    edge_f = op('SUBTRACT', fringe, side)
    edge_b = op('ADD', -0.42, op('MULTIPLY', op('SINE', op('MULTIPLY', u, 14.0)), 0.05))
    edge = op('ADD', op('MULTIPLY', edge_f, op('SUBTRACT', 1.0, back)), op('MULTIPLY', edge_b, back))
    mask = op('GREATER_THAN', v, edge)
    mix = N('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs[6].default_value = hexrgb(skin)
    mix.inputs[7].default_value = hexrgb(hair)
    nt.links.new(mask, mix.inputs[0])
    nt.links.new(mix.outputs[2], em.inputs['Color'])
    m['cp_skin'] = skin
    return m


def blush_material(name, skin, pv):
    """Opaque disc that fades to plain skin at its edge: colour = mix(skin, pink, 0.55 * blush * falloff)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    out = N('ShaderNodeOutputMaterial')
    em = N('ShaderNodeEmission')
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    uv = N('ShaderNodeTexCoord')
    sep = N('ShaderNodeSeparateXYZ')
    nt.links.new(uv.outputs['UV'], sep.inputs[0])
    # UV: the disc's verts carry their normalised radius in U (set on build)
    ramp = N('ShaderNodeMapRange')
    ramp.interpolation_type = 'SMOOTHSTEP'
    ramp.inputs['From Min'].default_value = 1.3
    ramp.inputs['From Max'].default_value = 0.6
    nt.links.new(sep.outputs[0], ramp.inputs['Value'])
    amt = N('ShaderNodeValue')
    fc = amt.outputs[0].driver_add('default_value')
    d = fc.driver
    d.type = 'SCRIPTED'
    var = d.variables.new()
    var.name = 'b'
    var.targets[0].id = pv
    var.targets[0].data_path = '["blush"]'
    d.expression = 'b*0.55'
    mul = N('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    nt.links.new(ramp.outputs[0], mul.inputs[0])
    nt.links.new(amt.outputs[0], mul.inputs[1])
    mix = N('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs[6].default_value = hexrgb(skin)
    mix.inputs[7].default_value = hexrgb(BLUSH)
    nt.links.new(mul.outputs[0], mix.inputs[0])
    nt.links.new(mix.outputs[2], em.inputs['Color'])
    return m


def _empty(name, parent, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.parent = parent
    e.location = loc
    return e


def _drive(ob, path, index, expr, pv, names=('t', 'gx', 'gy'), props=None):
    """Simple-expression driver reading the pivot's channels (variable name -> custom property via props)."""
    props = dict({'t': 'turn'}, **(props or {}))
    fc = ob.driver_add(path, index) if index is not None else ob.driver_add(path)
    d = fc.driver
    d.type = 'SCRIPTED'
    for n in names:
        v = d.variables.new()
        v.name = n
        v.targets[0].id = pv
        v.targets[0].data_path = f'["{props.get(n, n)}"]'
    d.expression = expr
    if not d.is_simple_expression:
        raise SystemExit(f'[pebble] driver is not a simple expression: {expr}')
    return fc


# ---------------------------------------------------------------- the rig

class PebbleRig:
    def __init__(self, ctx, cid, entry, spec_in, spec):
        self.ctx, self.cid = ctx, cid
        cfg = dict(ctx.plan.get('pebble', {}) if isinstance(ctx.plan.get('pebble'), dict) else {})
        cfg.update(entry.get('pebble', {}))
        cfg.update((spec_in or {}).get('pebble', {}))
        self.cfg = cfg
        self.R = spec.get('head_r', 0.21)
        self.skin = cfg.get('skin', SKIN)
        self.hair = _hex(cfg.get('hair', 'brown'), HAIR['brown'])
        self.hat = cfg.get('hat')
        self.seed = float(cfg.get('seed', 0.3))
        self.has_nose = cfg.get('nose', True)
        self.hair_shine = cfg.get('hair_shine')         # None = only on lit cards (char_light), True/False forces it
        si = spec_in or {}
        facing = si.get('facing', entry.get('facing'))
        turn0 = {'left': -0.35, 'right': 0.35}.get(facing, 0.0)
        self.d0 = dict(turn=float(cfg.get('turn', turn0)), gx=0.0, gy=0.0, tilt=0.0, blush=0.0, bl_a=0.0, bl_l=0.0,
                       br_a=0.0, br_l=0.0, back=0.0, eye_l='open', eye_r='open', mouth='flat')
        g = si.get('gaze')
        if g is not None:
            self.d0['gx'], self.d0['gy'] = self.gaze_xy(g)
        self.ev = {k: {} for k in self.d0}
        self.laughs = []
        # the look's head parts: hats/glasses/beards stay (drawn around a head of radius R), hair styles are replaced
        self.head_extra = []
        self.acc = {}            # pebble-drawn accessories: look callbacks and the seeded identity map onto these
        for key in ('head_decor', 'head_top'):
            for i, fn in enumerate(spec.get(key, [])):
                n = getattr(fn, '__qualname__', repr(fn)).split('.')[0]
                cells = [c.cell_contents for c in (getattr(fn, '__closure__', None) or ())]
                col = next((c for c in cells if isinstance(c, str) and c.startswith('#')), None)
                if n in ACC_FROM_LOOK:
                    self.acc[ACC_FROM_LOOK[n]] = col
                elif n not in REPLACED:
                    self.head_extra.append(fn)
        idn = dict(entry.get('identity') or {})
        idn.update((spec_in or {}).get('identity') or {})
        if self.hat is None and idn.get('hat') not in (None, 'none'):
            self.hat = idn['hat']
        if idn.get('beard') in ('moustache', 'full', 'goatee'):
            self.acc.setdefault({'moustache': 'moustache', 'full': 'beard', 'goatee': 'goatee'}[idn['beard']], idn.get('beard_col'))
            if idn['beard'] == 'full':
                self.acc.setdefault('moustache', idn.get('beard_col'))
            self.stache_k = float(idn.get('stache_k', 1.0))
        if idn.get('glasses'):
            self.acc.setdefault('glasses', None)
        for k in ('moustache', 'beard', 'goatee', 'glasses'):
            if k in cfg:
                if cfg[k]:
                    self.acc[k] = cfg[k] if isinstance(cfg[k], str) else self.acc.get(k)
                else:
                    self.acc.pop(k, None)
        spec['head_decor'], spec['head_top'], spec['hair_back'] = [], [], []
        self.parts = []          # every object the rig makes (charlight converts the non-feature ones)
        self.options = {}        # (slot, token) -> [objects]

    # ---- Cutout hook
    def build(self, ch):
        self.ch = ch
        ch.head_rig = self
        ch.face = {}
        ch.set_face = self.set_face
        R, nm = self.R, ch.name
        pv = self.pv = _empty(f'{nm}_cpk', ch.head_obj)
        for k in CONT:
            pv[k] = float(self.d0[k])
        _drive(pv, 'rotation_euler', 2, 'tilt', pv, names=('tilt',))
        out, inn = outline(self.seed)
        self.out_pts = [(u * R, v * R) for u, v in out]
        mat = hair_mask_material(f'{nm}_cpskin', self.skin, self.hair, pv, R)
        head = fill(f'{nm}_headF', self.out_pts, mat, pv, 0.0)
        self.parts.append(head)
        n = len(out)
        verts = [(u * R, v * R) for u, v in out] + [(u * R, v * R) for u, v in inn]
        faces = [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
        me = bpy.data.meshes.new(f'{nm}_headO')
        me.from_pydata([(x, y, LAYER * 6) for x, y in verts], [], faces)
        ring = bpy.data.objects.new(f'{nm}_headO', me)
        bpy.context.scene.collection.objects.link(ring)
        ring.data.materials.append(flat(INK))
        ring.parent = pv
        ring['cp_feature'] = 1
        # screen-fixed heaviness (face2d): shape keys turn the heavy side against the tilt
        ring.shape_key_add(name='Basis')
        for nm_k, r in (('tilt_p', TILT_K), ('tilt_n', -TILT_K)):
            _, inn_k = outline(self.seed, r)
            sk = ring.shape_key_add(name=nm_k)
            sk.slider_max = 4.0
            for i, (u, v) in enumerate(inn_k):
                sk.data[n + i].co = (u * R, v * R, LAYER * 6)
            _drive(sk, 'value', None, f'max(0.0, {"" if r > 0 else "-"}tilt/{TILT_K})', pv, names=('tilt',))
        self.parts.append(ring)
        self._features(ch)
        for i, fn in enumerate(self.head_extra):
            fn(ch, pv, LAYER * (12 + i))
        self.face_items = []     # hidden in the back view, like the features
        self._face_acc()
        if self.hat == 'bowler':
            self._bowler()
        elif self.hat in HATS:
            getattr(self, '_' + self.hat)()
        elif self.hat:
            print(f"[pebble] hat {self.hat!r} has no pebble drawing yet ({', '.join(HATS)}): left off")
        self.set_face(ch.spec.get('eyes', 'dot'), ch.spec.get('brows', 'flat'), ch.spec.get('mouth', 'flat'), None)

    def _mesh(self, name, shapes, parent, z, feature=True, R=None, mats=None):
        """Meshes for [(layer, kind, pts, w0, w1)] in head units, one object per layer entry."""
        R = R or self.R
        cols = {'ink': INK, 'white': WHITE, 'spark': SPARK, 'red': RED}
        cols.update(mats or {})
        obs = []
        for i, (layer, kind, pts, w0, w1) in enumerate(shapes):
            P = [(x * R, y * R) for x, y in pts]
            mat = flat(cols[layer]) if isinstance(cols[layer], str) else cols[layer]
            zz = z + LAYER * 0.25 * i
            if kind == 'fill':
                ob = fill(f'{name}_{i}', P, mat, parent, zz)
            elif kind == 'ring':
                ob = stroke(f'{name}_{i}', P, w0 * R, mat, parent, zz, closed=True)
            else:
                v, f = brush_mesh(P, w0 * R, w1 * R)
                me = bpy.data.meshes.new(f'{name}_{i}')
                me.from_pydata([(x, y, zz) for x, y in v], [], f)
                ob = bpy.data.objects.new(f'{name}_{i}', me)
                bpy.context.scene.collection.objects.link(ob)
                ob.data.materials.append(mat)
                ob.parent = parent
            if feature:
                ob['cp_feature'] = 1
            obs.append(ob)
            self.parts.append(ob)
        return obs

    def _features(self, ch):
        R, pv, nm = self.R, self.pv, ch.name
        z = LAYER * 3
        self.eye_e, self.pupil, self.brow_e = {}, {}, {}
        fu = 't*0.30+gx*0.03'
        for side, tag in ((-1, 'l'), (1, 'r')):
            e = self.eye_e[side] = _empty(f'{nm}_cpeye_{tag}', pv, (0, 0, z))
            _drive(e, 'location', 0, f'{R}*({fu}+({side})*0.29*(1-0.22*abs(t))+gx*0.045)', pv)
            _drive(e, 'location', 1, f'{R}*(0.04+gy*0.065)', pv)
            far = 't>0' if side > 0 else 't<0'
            _drive(e, 'scale', 0, f'(1-0.30*abs(t)) if {far} else 1.0', pv)
            p = self.pupil[side] = _empty(f'{nm}_cppupil_{tag}', e, (0, 0, LAYER * 1.0))
            _drive(p, 'location', 0, f'{R}*gx*0.06', pv)
            _drive(p, 'location', 1, f'{R}*(0.02+gy*0.06)', pv)
            b = self.brow_e[side] = _empty(f'{nm}_cpbrow_{tag}', pv, (0, 0, z))
            a, l = ('bl_a', 'bl_l') if side < 0 else ('br_a', 'br_l')
            _drive(b, 'location', 0, f'{R}*({fu}+({side})*0.29*(1-0.22*abs(t))+gx*0.015)', pv)
            _drive(b, 'location', 1, f'{R}*(0.275+gy*0.035+l*0.075)', pv, names=('gy', 'l'), props={'l': l})
            _drive(b, 'rotation_euler', 2, f'({side})*a*0.0174533', pv, names=('a',), props={'a': a})
            _drive(b, 'scale', 0, f'(1-0.30*abs(t)) if {far} else 1.0', pv)
            self._mesh(f'{nm}_cpbrowM_{tag}', [('ink', 'line', [(-side * 0.12, 0), (0, 0.014), (side * 0.12, 0)], 0.09, 0.055)], b, 0)
            # blush rides the eye (far-side squash included); an opaque disc fading to skin
            bl = _empty(f'{nm}_cpblush_{tag}', e, (side * 0.03 * R, -0.19 * R, -LAYER * 2))
            self.blush_mat = getattr(self, 'blush_mat', None) or blush_material(f'{nm}_cpblush', self.skin, pv)
            rx, ry, n = 0.095 * R * 1.5, 0.05 * R * 1.5, 32
            me = bpy.data.meshes.new(f'{nm}_cpblushM_{tag}')
            me.from_pydata([(0, 0, 0)] + [(rx * math.cos(2 * math.pi * i / n), ry * math.sin(2 * math.pi * i / n), 0) for i in range(n)], [],
                           [[0, 1 + i, 1 + (i + 1) % n] for i in range(n)])
            uvl = me.uv_layers.new()
            for poly in me.polygons:
                for li in poly.loop_indices:
                    vi = me.loops[li].vertex_index
                    uvl.data[li].uv = (0.0 if vi == 0 else 1.5, 0.0)
            ob = bpy.data.objects.new(f'{nm}_cpblushM_{tag}', me)
            bpy.context.scene.collection.objects.link(ob)
            ob.data.materials.append(self.blush_mat)
            ob.parent = bl
            self.parts.append(ob)
            self.blush_obs = getattr(self, 'blush_obs', []) + [ob]
        # nose: points the way the head turns; its bump grows with the turn (shape key)
        self.nose_e = None
        if self.has_nose:
            ne = self.nose_e = _empty(f'{nm}_cpnose', pv, (0, 0, z))
            _drive(ne, 'location', 0, f'{R}*({fu}+t*0.10)', pv)
            _drive(ne, 'location', 1, f'{R}*(-0.14+gy*0.025)', pv)
            _drive(ne, 'scale', 0, '1 if t>=0 else -1', pv)
            ob = self._mesh(f'{nm}_cpnoseM', [('ink', 'line', [(x, y) for x, y in nose_pts(0.45)], 0.034, 0.028)], ne, 0)[0]
            v1, _ = brush_mesh([(x * R, y * R) for x, y in nose_pts(1.0)], 0.034 * R, 0.028 * R)
            ob.shape_key_add(name='Basis')
            sk = ob.shape_key_add(name='k1')
            for i, (x, y) in enumerate(v1):
                sk.data[i].co = (x, y, sk.data[i].co.z)
            _drive(sk, 'value', None, '(min(1.0,0.45+abs(t))-0.45)/0.55', pv)
        me_ = self.mouth_e = _empty(f'{nm}_cpmouth', pv, (0, 0, z))
        _drive(me_, 'location', 0, f'{R}*({fu}+t*0.06)', pv)
        _drive(me_, 'location', 1, f'{R}*(-0.35+gy*0.025)', pv)
        _drive(me_, 'scale', 0, '1-0.22*abs(t)', pv)

    def _bowler(self):
        R, pv, nm = self.R, self.pv, self.ch.name
        hp = self.hat_e = _empty(f'{nm}_cphat', pv, (0, 0, LAYER * 10))
        crown = ell(0, 0.66, 0.68, 0.80, 48, 0, math.pi, closed=False)
        brim = ell(0, 0.64, 1.0, 0.15, 64)
        self.hat_pts = [(x * R, y * R) for x, y in crown] + [(x * R, y * R) for x, y in brim[32:] + brim[:1]]
        hm = flat(HAT)
        sh = flat(self._mixhex(HAT, '#ffffff', 0.75))
        obs = self._mesh(f'{nm}_cphatF', [('hat', 'fill', crown, 0, 0), ('hat', 'fill', brim, 0, 0)], hp, 0, feature=False, mats={'hat': hm})
        for o in obs:
            o['cp_hat'] = 1
        self._mesh(f'{nm}_cphatS', [('sh', 'line', ell(0, 0.70, 0.56, 0.54, 20, math.radians(112), math.radians(150), closed=False), 0.045, 0.045),
                                     ('sh', 'line', [(-0.86, 0.71), (-0.55, 0.755)], 0.022, 0.022),
                                     ('sh', 'line', [(-0.40, 0.77), (-0.28, 0.775)], 0.018, 0.018)], hp, LAYER, mats={'sh': sh})
        self._mesh(f'{nm}_cphatO', [('ink', 'line', crown, 0.046, 0.046), ('ink', 'ring', brim, 0.046, 0.046)], hp, LAYER * 2)

    # ---- hats beyond the bowler: same drawing rules (thick ink 0.046, painted shine, lit shading via cp_hat)
    def _slide(self, name, parent, k=0.22, y=0.0, z=0.0, squash=0.0):
        """Empty that slides with the turn (k * t head units), for the front-facing bits of hats."""
        e = _empty(name, parent, (0, y * self.R, z))
        _drive(e, 'location', 0, f'{self.R}*(t*{k}+gx*0.02)', self.pv)
        if squash:
            _drive(e, 'scale', 0, f'1-{squash}*abs(t)', self.pv)
        return e

    def _hat_fills(self, name, shapes, parent, z, col):
        obs = self._mesh(name, shapes, parent, z, feature=False, mats={'hat': flat(col)})
        for o in obs:
            o['cp_hat'] = 1
        return obs

    def _peaked(self):
        """Army officer's peaked cap: olive crown flaring over a dark band, black visor, gold cord and badge."""
        R, pv, nm = self.R, self.pv, self.ch.name
        hp = self.hat_e = _empty(f'{nm}_cphat', pv, (0, 0, LAYER * 10))
        top = ell(0, 1.00, 1.10, 0.24, 32, math.pi, 0, closed=False)
        crown = [(-0.80, 0.60)] + top + [(0.80, 0.60)]
        band = [(-0.82, 0.44), (-0.80, 0.64), (0.0, 0.68), (0.80, 0.64), (0.82, 0.44), (0.0, 0.40)]
        self.hat_pts = [(x * R, y * R) for x, y in crown]
        self.hat_polys = [self.hat_pts, [(x * R, y * R) for x, y in band]]
        col, dk = self.cfg.get('hat_col', '#5d6638'), '#2a2d1c'
        cm = {'hat': flat(col), 'band': flat(dk)}
        self._hat_fills(f'{nm}_cpcapF', [('hat', 'fill', crown, 0, 0)], hp, 0, col)
        for o in self._mesh(f'{nm}_cpcapB', [('band', 'fill', band, 0, 0)], hp, LAYER * 0.5, feature=False, mats=cm):
            o['cp_hat'] = 1
        self._mesh(f'{nm}_cpcapO', [('ink', 'line', crown, 0.046, 0.046), ('ink', 'ring', band, 0.040, 0.040)], hp, LAYER * 2)
        self._mesh(f'{nm}_cpcapS', [('sh', 'line', [(-0.80, 1.02), (-0.55, 1.13), (-0.30, 1.17)], 0.045, 0.03)], hp, LAYER * 1.5,
                   mats={'sh': flat(self._mixhex(col, '#ffffff', 0.6))})
        # visor, cord and badge face the camera: they slide with the turn
        fe = self._slide(f'{nm}_cpcapV', hp, k=0.20, z=LAYER * 3, squash=0.15)
        n0 = len(self.parts)
        visor = [(-0.74, 0.46)] + ell(0, 0.46, 0.74, 0.24, 24, math.pi, 2 * math.pi, closed=False)[1:-1] + [(0.74, 0.46), (0.0, 0.43)]
        self._mesh(f'{nm}_cpcapVis', [('vis', 'fill', visor, 0, 0), ('ink', 'ring', visor, 0.044, 0.044),
                                       ('shv', 'line', [(-0.42, 0.33), (-0.10, 0.27), (0.12, 0.27)], 0.035, 0.02)], fe, 0, feature=False,
                   mats={'vis': flat('#1b1a18'), 'shv': flat('#6a6965')})
        self._mesh(f'{nm}_cpcapC', [('gold', 'line', [(-0.66, 0.58), (-0.2, 0.55), (0.2, 0.55), (0.66, 0.58)], 0.05, 0.05)], fe, LAYER * 1.5,
                   feature=False, mats={'gold': flat('#d9a92f')})
        shield = [(-0.15, 1.00), (0.15, 1.00), (0.13, 0.84), (0.0, 0.74), (-0.13, 0.84)]
        star = [(0.08 * (1 if q % 2 == 0 else 0.42) * math.sin(q * math.pi / 5), 0.885 + 0.08 * (1 if q % 2 == 0 else 0.42) * math.cos(q * math.pi / 5)) for q in range(10)]
        self._mesh(f'{nm}_cpcapBdg', [('gold', 'fill', shield, 0, 0), ('ink', 'ring', shield, 0.028, 0.028), ('star', 'fill', star, 0, 0)], fe, LAYER * 2,
                   feature=False, mats={'gold': flat('#e2b23c'), 'star': flat('#fbf0c4')})
        self.face_items += self.parts[n0:]          # the front of the cap: hidden from behind

    def _helmet(self):
        """Plain steel helmet: olive dome over a darker rim."""
        R, pv, nm = self.R, self.pv, self.ch.name
        hp = self.hat_e = _empty(f'{nm}_cphat', pv, (0, 0, LAYER * 10))
        dome = ell(0, 0.42, 1.10, 0.98, 48, 0, math.pi, closed=False)
        rim = ell(0, 0.42, 1.24, 0.14, 64)
        self.hat_pts = [(x * R, y * R) for x, y in dome]
        self.hat_polys = [self.hat_pts, [(x * R, y * R) for x, y in rim]]
        col = self.cfg.get('hat_col', '#535c37')
        self._hat_fills(f'{nm}_cphelF', [('hat', 'fill', dome, 0, 0)], hp, 0, col)
        for o in self._mesh(f'{nm}_cphelR', [('rim', 'fill', rim, 0, 0)], hp, LAYER * 0.5, feature=False, mats={'rim': flat('#3f472a')}):
            o['cp_hat'] = 1
        self._mesh(f'{nm}_cphelS', [('sh', 'line', ell(0, 0.46, 0.80, 0.74, 20, math.radians(108), math.radians(148), closed=False), 0.05, 0.05),
                                     ('sh', 'line', [(-0.95, 0.47), (-0.62, 0.50)], 0.022, 0.022)], hp, LAYER,
                   mats={'sh': flat(self._mixhex(col, '#ffffff', 0.55))})
        self._mesh(f'{nm}_cphelO', [('ink', 'line', dome, 0.046, 0.046), ('ink', 'ring', rim, 0.046, 0.046)], hp, LAYER * 2)

    def _head_mirror(self):
        """Dentist's head mirror: a dark headband across the brow, a round mirror on the front that slides with the turn."""
        R, pv, nm = self.R, self.pv, self.ch.name
        hp = self.hat_e = _empty(f'{nm}_cphat', pv, (0, 0, LAYER * 10))
        band = [(-0.99, 0.50), (-0.5, 0.60), (0.0, 0.62), (0.5, 0.60), (0.99, 0.50)]
        self._mesh(f'{nm}_cpmirB', [('band', 'line', band, 0.10, 0.10)], hp, 0, feature=False, mats={'band': flat('#2b2a28')})
        fe = self._slide(f'{nm}_cpmirE', hp, k=0.26, z=LAYER * 2, squash=0.3)
        disc = ell(0, 0.80, 0.30, 0.33, 40)
        self._mesh(f'{nm}_cpmirF', [('m', 'fill', disc, 0, 0)], fe, 0, feature=False, mats={'m': flat('#cfd6da')})   # lit as the head
        self._mesh(f'{nm}_cpmirD', [('hl', 'fill', ell(-0.09, 0.90, 0.12, 0.10, 20), 0, 0), ('hole', 'fill', ell(0, 0.80, 0.065, 0.075, 16), 0, 0),
                                     ('ink', 'ring', disc, 0.046, 0.046)], fe, LAYER, mats={'hl': flat('#f6fafb'), 'hole': flat('#26282a')})
        self.face_items += [o for o in self.parts if o.parent is fe]

    # ---- face accessories: ride the features (slide with turn and gaze, squash a little)
    def _face_acc(self):
        R, pv, nm, A = self.R, self.pv, self.ch.name, self.acc
        if not A:
            return
        fu = 't*0.30+gx*0.03'
        hair = self.hair or HAIR['brown']
        z = LAYER * 3
        n0 = len(self.parts)
        if 'beard' in A or 'goatee' in A:
            col = A.get('beard') or A.get('goatee') or hair
            be = _empty(f'{nm}_cpbeard', pv, (0, 0, LAYER * 2))
            if 'beard' in A:      # the head's own lower outline (the head ring inks it), up to a soft inner edge
                out, _ = outline(self.seed)
                y0 = -0.02                                    # sideburn height; the edge dips under the nose
                k0 = next(i for i in range(len(out)) if out[i][1] < y0 <= out[i - 1][1])
                low = []
                for j in range(len(out)):
                    q = out[(k0 + j) % len(out)]
                    if q[1] >= y0:
                        break
                    low.append((q[0] * 1.01, q[1] * 1.01))
                xa, xb = low[0][0], low[-1][0]
                inner = [(xb + (xa - xb) * i / 16, y0 - 0.30 * math.sin(math.pi * i / 16)) for i in range(1, 16)]
                pts = low + inner
                self._mesh(f'{nm}_cpbeardM', [('b', 'fill', pts, 0, 0), ('ink', 'ring', pts, 0.036, 0.036)], be, 0, mats={'b': flat(col)})
            else:
                _drive(be, 'location', 0, f'{R}*(t*0.20)', pv)
                pts = [(-0.20, -0.52), (0.20, -0.52), (0.16, -0.78), (0.0, -0.88), (-0.16, -0.78)]
                self._mesh(f'{nm}_cpbeardM', [('b', 'fill', pts, 0, 0), ('ink', 'ring', pts, 0.036, 0.036)], be, 0, mats={'b': flat(col)})
            mw = _empty(f'{nm}_cpmwin', pv, (0, 0, LAYER * 2.6))       # skin window keeps the mouth readable
            _drive(mw, 'location', 0, f'{R}*({fu}+t*0.06)', pv)
            _drive(mw, 'scale', 0, '1-0.22*abs(t)', pv)
            self._mesh(f'{nm}_cpmwinM', [('skin', 'fill', ell(0, -0.36, 0.30, 0.13, 24), 0, 0)], mw, 0, mats={'skin': flat(self.skin)})
        if 'moustache' in A:
            col = A.get('moustache') or A.get('beard') or hair
            k = getattr(self, 'stache_k', 1.0)
            w = 0.18 + 0.14 * min(1.0, k)
            me = _empty(f'{nm}_cpstache', pv, (0, 0, LAYER * 4))
            _drive(me, 'location', 0, f'{R}*({fu}+t*0.08)', pv)
            _drive(me, 'location', 1, f'{R}*(-0.245+gy*0.025)', pv)
            _drive(me, 'scale', 0, '1-0.22*abs(t)', pv)
            pts = [(-w, -0.035), (-w * 0.62, 0.035), (-0.05, 0.03), (0.0, 0.0), (0.05, 0.03), (w * 0.62, 0.035), (w, -0.035), (w * 0.55, -0.045), (0.0, -0.02), (-w * 0.55, -0.045)]
            self._mesh(f'{nm}_cpstacheM', [('m', 'fill', pts, 0, 0), ('ink', 'ring', pts, 0.026, 0.026)], me, 0, mats={'m': flat(col)})
        if 'glasses' in A:
            col = A.get('glasses') or INK
            for side, tag in ((-1, 'l'), (1, 'r')):
                self._mesh(f'{nm}_cpglass_{tag}', [('g', 'ring', ell(0, 0.02, 0.17, 0.155, 28), 0.034, 0.034)], self.eye_e[side], LAYER * 1.5,
                           mats={'g': flat(col)})
            ge = _empty(f'{nm}_cpbridge', pv, (0, 0, LAYER * 4.5))
            _drive(ge, 'location', 0, f'{R}*({fu}+gx*0.045)', pv)
            _drive(ge, 'scale', 0, '1-0.30*abs(t)', pv)
            self._mesh(f'{nm}_cpbridgeM', [('g', 'line', [(-0.12, 0.06), (0.0, 0.10), (0.12, 0.06)], 0.03, 0.03)], ge, 0, mats={'g': flat(col)})
        self.face_items += self.parts[n0:]

    def add_hair_shine(self):
        """Painted shine on the hair cap (lit cards): a short white streak on the crown, always upper-left."""
        if self.hair is None or self.hat or getattr(self, '_shine', None):
            return
        R = self.R
        col = flat(self._mixhex(self.hair, '#ffffff', 0.6))
        self._shine = self._mesh(f'{self.ch.name}_cphairS', [('s', 'line', ell(0, 0.0, 0.86, 0.86, 16, math.radians(97), math.radians(124), closed=False), 0.04, 0.03)],
                                 self.pv, LAYER * 2, mats={'s': col})

    @staticmethod
    def _mixhex(a, b, t):
        A = [int(a.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
        B = [int(b.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
        return '#' + ''.join(f'{round(x + (y - x) * t):02x}' for x, y in zip(A, B))

    # ---- positions props and actions need (head-local, front pose)
    def mouth_local(self):
        return 0.0, -0.35 * self.R

    def mouth_xy(self, A):
        hg = A.ch.head_obj
        x, y = self.mouth_local()
        return hg.location.x + x, hg.location.y + y

    def mouth_corner(self):
        return 0.11 * self.R, -0.36 * self.R

    def nose_local(self):
        return 0.0, -0.14 * self.R

    def cheek(self, side):
        return side * 0.62 * self.R, -0.22 * self.R

    # ---- channels
    @staticmethod
    def gaze_xy(g):
        if isinstance(g, (list, tuple)):
            return float(g[0]), float(g[1])
        if g not in GAZE:
            raise SystemExit(f'[pebble] unknown gaze {g!r}; use [x, y] or one of {sorted(GAZE)}')
        return GAZE[g]

    def _put(self, ch_, frame, v):
        if frame is None:
            self.d0[ch_] = v
        else:
            self.ev[ch_][frame] = v

    def value_at(self, ch_, frame):
        cur = self.d0[ch_]
        for f in sorted(self.ev[ch_]):
            if f <= frame:
                cur = self.ev[ch_][f]
        return cur

    @staticmethod
    def eye_pair(tok):
        if tok is None:
            return None
        parts = [p.strip() for p in str(tok).split(',')]
        if len(parts) == 1:
            parts = parts * 2
        out = []
        for p in parts[:2]:
            p = EYE_MAP.get(p, p)
            st = p.split(':')[0]
            if st not in EYE_STATES:
                raise SystemExit(f'[pebble] unknown eye state {p!r}; use one of {EYE_STATES} (or "left,right", "half:8")')
            if st == 'half' and ':' not in p:
                p = 'half:8'
            out.append(p)
        return out

    @staticmethod
    def brow_pair(tok):
        if tok is None:
            return None
        if isinstance(tok, (list, tuple)):
            if isinstance(tok[0], (int, float)):
                return [tuple(tok), tuple(tok)]
            return [tuple(tok[0]), tuple(tok[1])]
        if tok in BROWS:
            return [tuple(b) for b in BROWS[tok]]
        try:        # "a:l" or "a:l,a:l"
            ps = [tuple(float(x) for x in p.split(':')) for p in tok.split(',')]
            return ps * 2 if len(ps) == 1 else ps[:2]
        except ValueError:
            raise SystemExit(f'[pebble] unknown brows {tok!r}; use a name {sorted(BROWS)}, "angle:lift" or "a:l,a:l"')

    @staticmethod
    def mouth_name(m):
        if m is None:
            return None
        m = MOUTH_MAP.get(m, m)
        if m not in MOUTHS:
            raise SystemExit(f'[pebble] unknown mouth {m!r}; use one of {MOUTHS}')
        return m

    def set_face(self, eyes=None, brows=None, mouth=None, frame=None):
        e = self.eye_pair(eyes)
        if e:
            self._put('eye_l', frame, e[0])
            self._put('eye_r', frame, e[1])
        b = self.brow_pair(brows)
        if b:
            for (a, l), (ka, kl) in zip(b, (('bl_a', 'bl_l'), ('br_a', 'br_l'))):
                self._put(ka, frame, float(a))
                self._put(kl, frame, float(l))
        m = self.mouth_name(mouth)
        if m:
            if frame is not None and eyes is None and brows is None and m == 'grin' and any(f0 <= frame < f1 for f0, f1 in self.laughs):
                m = 'laugh'
            self._put('mouth', frame, m)

    def parse_face(self, f):
        import actors
        if f in FACES:
            return FACES[f][:3]
        return actors.parse_face(f)

    def face_extras(self, f, frame):
        if f in FACES:
            self._put('blush', frame, FACES[f][3])

    def beat(self, b, t0, t1):
        f0 = F(t0)
        if 'turn' in b:
            self._put('turn', f0, max(-1.0, min(1.0, float(b['turn']))))
        if 'gaze' in b:
            gx, gy = self.gaze_xy(b['gaze'])
            self._put('gx', f0, gx)
            self._put('gy', f0, gy)
        if 'tilt' in b:
            self._put('tilt', f0, math.radians(float(b['tilt'])))
        if 'blush' in b:
            self._put('blush', f0, float(b['blush']))
        if 'back' in b:
            self._put('back', f0, 1.0 if b['back'] else 0.0)
        if 'brows' in b:
            self.set_face(None, b['brows'], None, f0)
        for tag, ka, kl in (('l', 'bl_a', 'bl_l'), ('r', 'br_a', 'br_l')):
            if f'brow_{tag}' in b:
                a, l = self.brow_pair(b[f'brow_{tag}'])[0]
                self._put(ka, f0, float(a))
                self._put(kl, f0, float(l))
            if f'eye_{tag}' in b:
                self._put(f'eye_{tag}', f0, self.eye_pair(b[f'eye_{tag}'])[0])
        if 'wink' in b:
            tag = 'r' if b['wink'] in ('r', True, 1) else 'l'
            dur = float(b.get('wink_dur', 0.45))
            ka, kl = ('br_a', 'br_l') if tag == 'r' else ('bl_a', 'bl_l')
            f1 = F(t0 + dur)
            prev = (self.value_at(f'eye_{tag}', f0), self.value_at(ka, f0), self.value_at(kl, f0))
            self._put(f'eye_{tag}', f0, 'happy')
            self._put(ka, f0, 14.0)
            self._put(kl, f0, -0.1)
            self._put(f'eye_{tag}', f1, prev[0])
            self._put(ka, f1, prev[1])
            self._put(kl, f1, prev[2])
        if b.get('do') == 'laugh':
            self.laughs.append((F(t0), F(t1)))

    def flap(self, A, t0, t1, words, shout=False):
        seq = ['shout', 'o', 'grin', 'o', 'shout', 'flat'] if shout else ['o', 'smile', 'o', 'flat', 'grin', 'o']
        k = 0
        for s, e, w in words:
            if s < t0 - 0.02 or s > t1:
                continue
            A.mouth(seq[k % len(seq)], s)
            k += 1
            if e - s > 0.32:
                A.mouth('flat' if not shout else 'gritted', s + (e - s) * 0.5)
                A.mouth(seq[k % len(seq)], s + (e - s) * 0.7)
                k += 1
        A.mouth(A.face_at(t1 + 0.05)[2], t1 + 0.05)

    # ---- finish: build the shapes this take uses, key everything
    def option(self, slot, tok):
        key = (slot, tok)
        if key in self.options:
            return self.options[key]
        nm = self.ch.name
        if slot in ('eye_l', 'eye_r'):
            side = -1 if slot == 'eye_l' else 1
            st, _, lid = tok.partition(':')
            par = self.eye_e[side]
            obs = self._mesh(f'{nm}_cp{slot}_{st}{lid}', eye_shape(st, side, float(lid or 0)), par, 0)
            if st == 'wide':
                obs += self._mesh(f'{nm}_cp{slot}_pupil', [('ink', 'fill', ell(0, 0, 0.048, 0.055, 32), 0, 0),
                                                           ('spark', 'fill', ell(-0.016, 0.02, 0.014, 0.015, 16), 0, 0)],
                                  self.pupil[side], LAYER * 0.5)
        else:
            obs = self._mesh(f'{nm}_cpm_{tok}', mouth_shape(tok), self.mouth_e, 0)
        for o in obs:
            o.hide_render = o.hide_viewport = True
        self.options[key] = obs
        return obs

    def _timeline(self, ch_):
        return [(f, self.ev[ch_][f]) for f in sorted(self.ev[ch_])]

    def finish(self, f_start=None):
        f_start = f_start if f_start is not None else self.ctx.fr0 - 30
        pv = self.pv
        self._profile_swaps()
        if self.hair_shine or (self.hair_shine is None and self.ctx.plan.get('char_light') not in (None, 'flat')):
            self.add_hair_shine()
        # continuous channels: hold, then ease to the new value over a few frames
        for ch_ in CONT:
            cur = self.d0[ch_]
            pv[ch_] = float(cur)
            pv.keyframe_insert(f'["{ch_}"]', frame=f_start)
            ev = self._timeline(ch_)
            for i, (f, v) in enumerate(ev):
                if abs(v - cur) < 1e-6:
                    continue
                if ch_ == 'back':
                    n = 0
                elif ch_ == 'turn':
                    n = round(4 + 4 * min(1.0, abs(v - cur)))
                else:
                    n = EASE[ch_]
                nxt = ev[i + 1][0] if i + 1 < len(ev) else None
                if nxt is not None:
                    n = min(n, max(1, nxt - f - 1))
                pv[ch_] = float(cur)
                pv.keyframe_insert(f'["{ch_}"]', frame=f - 1 if ch_ == 'back' else f)
                pv[ch_] = float(v)
                pv.keyframe_insert(f'["{ch_}"]', frame=f if ch_ == 'back' else f + max(1, n))   # back: hair swaps with the features
                cur = v
            fc = next((c for c in _all_fcurves(pv) if c.data_path == f'["{ch_}"]'), None)
            if fc is not None:
                for kp in fc.keyframe_points:
                    kp.interpolation = 'CONSTANT' if ch_ == 'back' else 'BEZIER'
                    if ch_ != 'back':
                        kp.handle_left_type = kp.handle_right_type = 'AUTO_CLAMPED'
                fc.update()
        # discrete shapes (back view hides every feature)
        back = [(f_start, self.d0['back'] > 0.5)] + [(f, v > 0.5) for f, v in self._timeline('back')]
        back_at = lambda fr: [b for f, b in back if f <= fr][-1] if any(f <= fr for f, _ in back) else back[0][1]
        for slot in ('eye_l', 'eye_r', 'mouth'):
            tl = [(f_start, self.d0[slot])] + self._timeline(slot)
            frames = sorted({f for f, _ in tl} | {f for f, _ in back})
            state = lambda fr: [v for f, v in tl if f <= fr][-1]
            for tok in {v for _, v in tl}:
                self.option(slot, tok)
            for (s, tok), obs in self.options.items():
                if s != slot:
                    continue
                for fr in frames:
                    hide = state(fr) != tok or back_at(fr)
                    for o in obs:
                        o.hide_render = o.hide_viewport = hide
                        o.keyframe_insert('hide_render', frame=fr)
                        o.keyframe_insert('hide_viewport', frame=fr)
        static = [o for o in self.parts if o.parent in (list(self.brow_e.values()) + ([self.nose_e] if self.nose_e else []))] + list(getattr(self, 'blush_obs', [])) + list(getattr(self, 'face_items', []))
        for o in static:
            for f, b in back:
                o.hide_render = o.hide_viewport = b
                o.keyframe_insert('hide_render', frame=f)
                o.keyframe_insert('hide_viewport', frame=f)
        body.key(self, back)        # the whole character turns: clothes, arms, feet swap on the same frames

    def _profile_swaps(self):
        """A `back` swap that lands on the same frame as a turn moves to the middle of that turn's ease, where the head
        passes through profile, so head and body swap there together."""
        moved = {}
        for f, v in sorted(self.ev['back'].items()):
            if f in self.ev['turn']:
                cur = self.value_at('turn', f - 1)
                n = round(4 + 4 * min(1.0, abs(self.ev['turn'][f] - cur)))
                moved[f + n // 2] = v
            else:
                moved[f] = v
        self.ev['back'] = moved

    def is_back(self, frame):
        return self.value_at('back', frame) > 0.5

    # ---- sheet / stills: pose one frame directly (no keys)
    def pose(self, **p):
        for k in CONT:
            if k in p:
                self.pv[k] = float(p[k])
        if 'eyes' in p:
            e = self.eye_pair(p['eyes'])
            self.d0['eye_l'], self.d0['eye_r'] = e
        if 'brows' in p:
            for (a, l), (ka, kl) in zip(self.brow_pair(p['brows']), (('bl_a', 'bl_l'), ('br_a', 'br_l'))):
                self.pv[ka], self.pv[kl] = float(a), float(l)
        if 'mouth' in p:
            self.d0['mouth'] = self.mouth_name(p['mouth'])
        back = bool(p.get('back'))
        self.pv['back'] = 1.0 if back else 0.0
        for slot in ('eye_l', 'eye_r', 'mouth'):
            self.option(slot, self.d0[slot])
        for (s, tok), obs in self.options.items():
            for o in obs:
                o.hide_render = o.hide_viewport = back or self.d0[s] != tok
        static = [o for o in self.parts if o.parent in (list(self.brow_e.values()) + ([self.nose_e] if self.nose_e else []))] + list(getattr(self, 'blush_obs', [])) + list(getattr(self, 'face_items', []))
        for o in static:
            o.hide_render = o.hide_viewport = back
        body.pose(self, back)


def _all_fcurves(ob):
    """Blender 5 keeps fcurves in layered actions (channelbags)."""
    ad = ob.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    out = list(getattr(act, 'fcurves', []) or [])
    for layer in getattr(act, 'layers', []):
        for strip in layer.strips:
            for cb in getattr(strip, 'channelbags', []):
                out += list(cb.fcurves)
    return out


# ------------------------------------------------------------------ actor / build hooks

def setup(ctx, aid, cast, spec_in, spec):
    rig = PebbleRig(ctx, aid, cast, spec_in, spec)
    ctx._pebble_rigs = getattr(ctx, '_pebble_rigs', {})
    ctx._pebble_rigs[aid] = rig
    spec['head_rig'] = rig
    return spec


def finish_all(ctx):
    for rig in getattr(ctx, '_pebble_rigs', {}).values():
        rig.finish()
