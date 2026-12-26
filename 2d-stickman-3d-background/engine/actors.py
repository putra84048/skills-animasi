# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Cast library (original characters) + action vocabulary on top of kit/cutout.py.

plan.json:
  "cast":   {"cook": {"look": "cook"}, "captain": {"look": "captain", "scale": 1.08}, ...}
  take "actors": [{"id": "cook", "at": "hero.rail_port", "offset": [0, 0, 0], "face": "calm"}]
  take "beats":  [{"t": 5.6, "who": "captain", "do": "grab", "side": "r", "target": "cook", "face": "angry", "until": 7.5}]

Faces: preset name (see FACES) or "eyes/brows/mouth" (eyes dot smug happy closed wide angry; brows flat raised angry
worried; mouth flat smirk o smile grin gritted).
Actions ("do"): idle, talk, yell, point, grab, grabbed, pour, hold, present, walk, run, tied, laugh, shock, blow,
wheel, swing, shrug, cheer.  `talk`/`yell` flap the mouth on the VO words between t and until (or "say": [t0, t1]).
More actions: sip, toast, lean, wave_in, bulge, hold side="mouth" (see the block above _prop for params), and
portrait() (a static framed-photo drawing, callable as a plan FX). Looks: engineer boss rival diner1..diner4.
More actions: press, spit_coffee, read, yank, recline (block above _EXTRA_ACTIONS.update). Looks: dentist general general_burnt
president soldier1..soldier3 (bodies and clothes only: heads are seeded, driven by the cast entry's identity dict).
Every actor idles (bob + lean + blinks) for the whole take unless an action overrides the body.
Swappable to drawn PNG parts later: a look is just a Cutout spec (part callbacks); replace the callbacks with
textured planes and keep this file's action API.
"""
import math
import bpy
from mathutils import Vector

import core
from core import F
from look import flat, striped, hexrgb
from cutout import Cutout, fill, stroke, ellipse, bezier2, wobble_circle, INK, LAYER, _disc
from cutout import blob
from look import shaded_head

FACES = {
    'calm': ('smug', 'flat', 'smirk'), 'smug': ('smug', 'raised', 'smirk'), 'angry': ('angry', 'angry', 'gritted'),
    'yell': ('angry', 'angry', 'grin'), 'shock': ('wide', 'worried', 'o'), 'happy': ('happy', 'flat', 'grin'),
    'laugh': ('happy', 'raised', 'grin'), 'worried': ('dot', 'worried', 'flat'), 'neutral': ('dot', 'flat', 'flat'),
    'closed': ('closed', 'flat', 'smirk'), 'blow': ('closed', 'flat', 'o'), 'scared': ('wide', 'worried', 'gritted'),
    'determined': ('dot', 'angry', 'flat'),
    # more actions
    'oh': ('dot', 'worried', 'o'),            # small worried "oh"
    'puffed': ('wide', 'raised', 'flat'),     # cheeks full (bulge)
    'sip': ('closed', 'flat', 'flat'),
    'proud': ('closed', 'raised', 'grin'),
    # (pebble faces; the brow strings are pebble "angle:lift")
    'focused': ('open', '14:-0.3', 'flat'),          # brows down close to the eyes; add "gaze": "down" for the laptop
    'doubtful': ('half:6', 'sceptical', 'flat'),     # both lids half down, one brow up (sceptical keeps one eye open)
    'jawdrop': ('wide', 'shock', 'scream'),          # O O + the huge open mouth
    'sleepless': ('wide', '-4:0.35', 'flat'),        # huge unblinking stare (idle blinks are skipped while it shows)
    'groggy': ('half:-8', '-8:-0.05', 'flat'),       # heavy droopy lids (sunrise; add "bags": 1)
}
STARE_FACES = {'sleepless'}


def parse_face(f):
    if f is None:
        return None
    if f in FACES:
        return FACES[f]
    p = f.split('/')
    return tuple((p + [None, None, None])[:3])


# ------------------------------------------------------------------ looks (original designs)

def _beanie(col, band):
    def f(ch, P, z):
        R = ch.R
        cap = [(R * 1.02 * math.cos(math.radians(a)), R * 1.02 * math.sin(math.radians(a)) + R * 0.08) for a in range(0, 181, 12)]
        cap = [(-R * 1.04, R * 0.32)] + cap[::-1][1:-1][::-1] + [(R * 1.04, R * 0.32)]
        cap = [(x, max(y, R * 0.32)) for x, y in cap]
        fill(f'{ch.name}_beanie', cap + [(R * 1.04, R * 0.32)], flat(col), P, z)
        bandp = [(-R * 1.08, R * 0.22), (R * 1.08, R * 0.22), (R * 1.06, R * 0.46), (-R * 1.06, R * 0.46)]
        fill(f'{ch.name}_band', bandp, flat(band), P, z + LAYER)
        stroke(f'{ch.name}_bandO', bandp, ch.ow * 0.8, flat(INK), P, z + 2 * LAYER, closed=True)
        stroke(f'{ch.name}_beanieO', cap, ch.ow * 0.9, flat(INK), P, z + 2 * LAYER)
        fill(f'{ch.name}_pom', _disc(R * 0.1, R * 1.18, R * 0.16, 16), flat(band), P, z + LAYER)
        stroke(f'{ch.name}_pomO', _disc(R * 0.1, R * 1.18, R * 0.16, 16), ch.ow * 0.8, flat(INK), P, z + 2 * LAYER, closed=True)
    return f


def _tricorn(col, trim):
    def f(ch, P, z):
        R = ch.R
        hat = [(-R * 1.35, R * 0.55), (-R * 0.7, R * 0.72), (-R * 0.45, R * 1.25), (0, R * 1.38), (R * 0.45, R * 1.25),
               (R * 0.7, R * 0.72), (R * 1.35, R * 0.55), (R * 1.1, R * 0.38), (0, R * 0.52), (-R * 1.1, R * 0.38)]
        fill(f'{ch.name}_hat', hat, flat(col), P, z)
        trimp = [(-R * 1.25, R * 0.50), (0, R * 0.62), (R * 1.25, R * 0.50)]
        stroke(f'{ch.name}_hatT', trimp, R * 0.07, flat(trim), P, z + LAYER)
        stroke(f'{ch.name}_hatO', hat, ch.ow, flat(INK), P, z + 2 * LAYER, closed=True)
        fill(f'{ch.name}_cockade', _disc(0, R * 0.95, R * 0.14, 14), flat(trim), P, z + LAYER)
    return f


def _bandana(col, dots='#ffffff', knot_side=1):
    def f(ch, P, z):
        R = ch.R
        cap = [(R * math.cos(math.radians(a)), R * math.sin(math.radians(a))) for a in range(5, 176, 10)]
        cap = [(x * 1.03, y * 1.03 + R * 0.04) for x, y in cap] + [(-R * 1.0, R * 0.30), (R * 1.0, R * 0.30)]
        fill(f'{ch.name}_band', cap, flat(col), P, z)
        stroke(f'{ch.name}_bandO', cap, ch.ow * 0.9, flat(INK), P, z + 2 * LAYER, closed=True)
        for i, (x, y) in enumerate([(-0.5, 0.6), (0.1, 0.8), (0.55, 0.55), (-0.15, 0.45)]):
            fill(f'{ch.name}_bdot{i}', _disc(R * x, R * y, R * 0.06, 8), flat(dots), P, z + LAYER)
        tail = [(knot_side * R * 0.95, R * 0.35), (knot_side * R * 1.45, R * 0.15), (knot_side * R * 1.30, R * 0.02), (knot_side * R * 0.95, R * 0.22)]
        fill(f'{ch.name}_btail', tail, flat(col), P, z - LAYER)
        stroke(f'{ch.name}_btailO', tail, ch.ow * 0.8, flat(INK), P, z, closed=True)
    return f


def _eyepatch(ch, P, z):
    R = ch.R
    stroke(f'{ch.name}_strap', [(-R * 0.98, R * 0.42), (R * 0.98, -R * 0.12)], R * 0.06, flat(INK), P, z)
    fill(f'{ch.name}_patch', ellipse(R * 0.30, R * 0.06, R * 0.17, R * 0.15, 18), flat(INK), P, z + LAYER * 3)


def _beard(col):
    def f(ch, P, z):
        R = ch.R
        pts = [(-R * 0.98, -R * 0.05), (-R * 0.75, -R * 0.62), (-R * 0.30, -R * 1.05), (0, -R * 1.12), (R * 0.30, -R * 1.05),
               (R * 0.75, -R * 0.62), (R * 0.98, -R * 0.05), (R * 0.55, -R * 0.30), (R * 0.25, -R * 0.18), (-R * 0.25, -R * 0.18), (-R * 0.55, -R * 0.30)]
        fill(f'{ch.name}_beard', pts, flat(col), P, z)
        stroke(f'{ch.name}_beardO', pts, ch.ow * 0.8, flat(INK), P, z + LAYER, closed=True)
        # mouth window so the face mouth stays readable
        fill(f'{ch.name}_mwin', ellipse(0.01 * R, -0.33 * R, 0.26 * R, 0.13 * R, 18), flat('#f2ece6'), P, z + 1.5 * LAYER)
        mu = [(-R * 0.45, -R * 0.12), (-R * 0.05, -R * 0.20), (0, -R * 0.15), (R * 0.05, -R * 0.20), (R * 0.45, -R * 0.12), (R * 0.40, -R * 0.24), (0, -R * 0.26), (-R * 0.40, -R * 0.24)]
        fill(f'{ch.name}_mus', mu, flat(col), P, z + 6.5 * LAYER)
    return f


def _sidehair(col):
    def f(ch, P, z):
        R = ch.R
        for s in (-1, 1):
            pts = [(s * R * 0.99, R * 0.30), (s * R * 1.04, -R * 0.05), (s * R * 0.86, -R * 0.15), (s * R * 0.80, R * 0.22)]
            fill(f'{ch.name}_side{s}', pts, flat(col), P, z)
    return f


def _apron(ch, P, z):
    top = ch.body_h * 0.55
    ap = [(-0.10, top), (0.10, top), (0.12, 0.06), (0.0, 0.0), (-0.12, 0.06)]
    fill(f'{ch.name}_apron', ap, flat('#fbfaf6'), P, z)
    stroke(f'{ch.name}_apronO', ap, 0.008, flat(INK), P, z + LAYER, closed=True)
    pk = [(-0.06, top - 0.10), (0.06, top - 0.10), (0.06, top - 0.17), (-0.06, top - 0.17)]
    stroke(f'{ch.name}_apk', pk, 0.006, flat('#c7c3b8'), P, z + LAYER, closed=True)
    stroke(f'{ch.name}_strapL', [(-0.10, top), (-0.08, ch.body_h - 0.03)], 0.012, flat('#fbfaf6'), P, z)
    stroke(f'{ch.name}_strapR', [(0.10, top), (0.08, ch.body_h - 0.03)], 0.012, flat('#fbfaf6'), P, z)


def _coat(col, trim):
    def f(ch, P, z):
        top = ch.body_h - 0.04
        for s in (-1, 1):
            lap = [(s * 0.012, top), (s * 0.10, top - 0.02), (s * 0.06, top - 0.16), (s * 0.015, top - 0.10)]
            fill(f'{ch.name}_lap{s}', lap, flat(trim), P, z)
            stroke(f'{ch.name}_lapO{s}', lap, 0.007, flat(INK), P, z + LAYER, closed=True)
        for k in range(3):
            for s in (-1, 1):
                fill(f'{ch.name}_btn{k}{s}', _disc(s * 0.055, top - 0.20 - k * 0.07, 0.014, 10), flat('#f2c12e'), P, z)
        stroke(f'{ch.name}_belt', [(-0.15, 0.13), (0.15, 0.13)], 0.03, flat('#3a2516'), P, z)
        fill(f'{ch.name}_buckle', [(-0.025, 0.115), (0.025, 0.115), (0.025, 0.145), (-0.025, 0.145)], flat('#f2c12e'), P, z + LAYER)
    return f


def _neckerchief(col):
    def f(ch, P, z):
        top = ch.body_h - 0.04
        tri = [(-0.07, top + 0.01), (0.07, top + 0.01), (0.0, top - 0.10)]
        fill(f'{ch.name}_nk', tri, flat(col), P, z)
        stroke(f'{ch.name}_nkO', tri, 0.007, flat(INK), P, z + LAYER, closed=True)
    return f


def _vest(col):
    def f(ch, P, z):
        top = ch.body_h - 0.03
        for s in (-1, 1):
            v = [(s * 0.03, top), (s * 0.14, top - 0.03), (s * 0.15, 0.04), (s * 0.04, 0.02), (s * 0.06, top - 0.15)]
            fill(f'{ch.name}_vest{s}', v, flat(col), P, z)
            stroke(f'{ch.name}_vestO{s}', v, 0.007, flat(INK), P, z + LAYER, closed=True)
        stroke(f'{ch.name}_sash', [(-0.15, 0.10), (0.15, 0.13)], 0.035, flat('#c0392b'), P, z + 2 * LAYER)
    return f


def _earring(ch, P, z):
    stroke(f'{ch.name}_ear', ellipse(-ch.R * 0.98, -ch.R * 0.15, ch.R * 0.08, ch.R * 0.10, 12), ch.R * 0.035, flat('#f2c12e'), P, z, closed=True)


def _sailor_cap(col):
    def f(ch, P, z):
        R = ch.R
        cap = [(-R * 0.75, R * 0.62), (R * 0.75, R * 0.62), (R * 0.68, R * 0.98), (-R * 0.68, R * 0.98)]
        fill(f'{ch.name}_cap', cap, flat(col), P, z)
        stroke(f'{ch.name}_capO', cap, ch.ow * 0.8, flat(INK), P, z + LAYER, closed=True)
        stroke(f'{ch.name}_capB', [(-R * 0.78, R * 0.66), (R * 0.78, R * 0.66)], R * 0.09, flat('#1f3b73'), P, z + LAYER)
    return f


# ------------------------------------------------------------------ office cast parts
# Torso decor gets z = LAYER*(4+i) and must stay under the arms (LAYER*12): each look uses ONE torso callback that
# layers its own parts in LAYER/2 steps. Head decor (under the head outline) gets LAYER*(1+i); head_top (over the
# outline and the face) LAYER*(12+i).

def _hw_at(ch, y):
    """Half-width of the torso outline at body-local height y."""
    best = 0.0
    pts = ch.torso_pts
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        if (y1 - y) * (y2 - y) <= 0 and abs(y2 - y1) > 1e-9:
            best = max(best, abs(x1 + (x2 - x1) * (y - y1) / (y2 - y1)))
    return best or ch.body_w / 2


def _side_panel(ch, s, y0, y1, inner, n=10, inset=None):
    """Polygon on torso side s (+1 right / -1 left) between heights y0..y1: outer edge follows the outline (inset so
    the torso outline stays visible), inner edge = inner(y) (abs x)."""
    ins = ch.ow * 0.55 if inset is None else inset
    ys = [y0 + (y1 - y0) * i / n for i in range(n + 1)]
    outer = [(s * max(0.0, _hw_at(ch, y) - ins), y) for y in ys]
    inn = [(s * inner(y), y) for y in reversed(ys)]
    return outer + inn


def _pt_in(x, y, poly):
    c = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < x1 + (x2 - x1) * (y - y1) / (y2 - y1):
            c = not c
    return c


def _arcpts(R, a0, a1, r=1.0, cx=0.0, cy=0.0, n=16, rx=None, ry=None):
    rx = R * r if rx is None else rx
    ry = R * r if ry is None else ry
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))),
             cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)]


def _scallop(R, a0, a1, r_out, bumps, depth, n_per=6, cx=0.0, cy=0.0):
    """Bumpy arc (curls / puffs) from a0 to a1 degrees."""
    pts = []
    N = bumps * n_per
    for i in range(N + 1):
        u = i / N
        a = math.radians(a0 + (a1 - a0) * u)
        rr = R * (r_out + depth * abs(math.sin(math.pi * u * bumps)))
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return pts


# ---- hats / hair (head-local, head centre = 0,0, radius R)

def _hardhat(col='#f7c21b', shade='#d8960c', hi='#fff2a6'):
    """Yellow construction hard hat: dome, front ridge, wide brim (above the brows), highlight."""
    def f(ch, P, z):
        R = ch.R
        ink = flat(INK)
        dome = _arcpts(R, 0, 180, cx=0, cy=0.52 * R, rx=0.98 * R, ry=0.66 * R, n=26)
        fill(f'{ch.name}_hat', dome, flat(col), P, z)
        rid = [(-0.15 * R, 0.55 * R), (0.15 * R, 0.55 * R), (0.11 * R, 1.17 * R), (-0.11 * R, 1.17 * R)]
        fill(f'{ch.name}_hatR', rid, flat(shade), P, z + LAYER * 0.5)
        stroke(f'{ch.name}_hatHi', _arcpts(R, 118, 160, cx=0, cy=0.52 * R, rx=0.78 * R, ry=0.50 * R, n=8),
               0.07 * R, flat(hi), P, z + LAYER * 0.5)
        stroke(f'{ch.name}_hatO', dome + [dome[0]], ch.ow * 0.9, ink, P, z + LAYER)
        stroke(f'{ch.name}_hatRO', [(-0.11 * R, 1.16 * R), (-0.15 * R, 0.56 * R)], ch.ow * 0.5, ink, P, z + LAYER)
        stroke(f'{ch.name}_hatRO2', [(0.11 * R, 1.16 * R), (0.15 * R, 0.56 * R)], ch.ow * 0.5, ink, P, z + LAYER)
        brim = catmull_pts([(-1.24 * R, 0.47 * R), (0, 0.42 * R), (1.24 * R, 0.47 * R), (1.20 * R, 0.60 * R),
                            (0, 0.56 * R), (-1.20 * R, 0.60 * R)], closed=True)
        fill(f'{ch.name}_brim', brim, flat(col), P, z + LAYER * 1.5)
        stroke(f'{ch.name}_brimS', [(-1.0 * R, 0.53 * R), (1.0 * R, 0.53 * R)], 0.035 * R, flat(shade), P, z + LAYER * 1.8)
        stroke(f'{ch.name}_brimO', brim, ch.ow * 0.9, ink, P, z + LAYER * 2, closed=True)
    return f


def catmull_pts(ctrl, n=5, closed=False):
    import props
    return [tuple(p[:2]) for p in props.catmull(ctrl, n=n, closed=closed)]


def _tufts(col, top=0.50, bottom=0.02, out=1.07, spikes=3):
    """Short hair tufts at both temples (under a hat), slightly spiky at the outer edge."""
    def f(ch, P, z):
        R = ch.R
        for s in (-1, 1):
            pts = []
            for i in range(spikes * 2 + 1):
                u = i / (spikes * 2)
                y = R * (top + (bottom - top) * u)
                hx = math.sqrt(max(0.0, 1 - (y / R) ** 2))
                r = out if i % 2 == 0 else out - 0.10
                pts.append((s * R * hx * r, y))
            pts += [(s * R * 0.80, R * bottom + 0.05 * R), (s * R * 0.70, R * (top - 0.05))]
            fill(f'{ch.name}_tuft{s}', pts, flat(col), P, z)
    return f


def _grey_puffs(col='#c9ccd3', shade='#9ea3ad'):
    """Boss: bald dome, fluffy grey puffs over the ears (drawn over the head outline)."""
    def f(ch, P, z):
        R = ch.R
        ink = flat(INK)
        for s in (-1, 1):
            arc = [(s * x, y) for x, y in _scallop(R, 28, -40, 0.96, 3, 0.15)]
            inner = [(s * 0.70 * R, -0.50 * R), (s * 0.74 * R, 0.0 * R), (s * 0.80 * R, 0.38 * R)]
            pts = arc + inner
            fill(f'{ch.name}_puff{s}', pts, flat(col), P, z)
            stroke(f'{ch.name}_puffS{s}', [(s * 0.92 * R, 0.18 * R), (s * 1.00 * R, 0.0 * R), (s * 0.93 * R, -0.18 * R)],
                   0.035 * R, flat(shade), P, z + LAYER * 0.5)
            stroke(f'{ch.name}_puffO{s}', arc, ch.ow * 0.8, ink, P, z + LAYER)
    return f


def _boss_face(ch, P, z):
    """Rosy cheeks, two forehead creases, a chin crease (stout + good-natured)."""
    R = ch.R
    for s in (-1, 1):
        fill(f'{ch.name}_blush{s}', ellipse(s * 0.56 * R, -0.20 * R, 0.15 * R, 0.085 * R, 16), flat('#f4a3a3'), P, z)
    for k, y in enumerate((0.62, 0.74)):
        stroke(f'{ch.name}_crease{k}', bezier2((-0.26 * R, y * R), (0, y * R + 0.04 * R), (0.26 * R, y * R), 8),
               0.028 * R, flat('#c9ced6'), P, z)
    stroke(f'{ch.name}_chin', bezier2((-0.22 * R, -0.72 * R), (0, -0.80 * R), (0.22 * R, -0.72 * R), 8),
           0.03 * R, flat('#c3c8d0'), P, z)


def _slick_hair(col='#15151c', shine='#5a6a8a'):
    """Rival: slicked-back black hair with a hard side part and a shine streak (over the outline)."""
    def f(ch, P, z):
        R = ch.R
        ink = flat(INK)
        # crown (slightly taller at the front-right: a slick swept quiff)
        top = [(R * 1.04 * math.cos(math.radians(a)), R * (1.04 + 0.10 * max(0.0, math.sin(math.radians(2 * a - 40))))
                * math.sin(math.radians(a))) for a in range(-12, 193, 6)]
        line = [(-1.02 * R, -0.22 * R), (-0.90 * R, -0.22 * R), (-0.86 * R, 0.30 * R),        # left sideburn
                (-0.60 * R, 0.58 * R), (-0.25 * R, 0.68 * R), (0.0, 0.61 * R),                # slight peak
                (0.25 * R, 0.68 * R), (0.60 * R, 0.58 * R), (0.86 * R, 0.30 * R),
                (0.90 * R, -0.22 * R), (1.02 * R, -0.22 * R)]
        pts = top + line[1:-1]
        fill(f'{ch.name}_hair', pts, flat(col), P, z)
        for k, (a, b_) in enumerate((((-0.45, 0.70), (0.05, 1.02)), ((-0.05, 0.62), (0.45, 1.00)), ((0.35, 0.66), (0.80, 0.84)))):
            stroke(f'{ch.name}_comb{k}', bezier2((a[0] * R, a[1] * R), ((a[0] + b_[0]) / 2 * R - 0.05 * R, (a[1] + b_[1]) / 2 * R + 0.06 * R),
                                                 (b_[0] * R, b_[1] * R), 8), 0.03 * R, flat('#2c3044'), P, z + LAYER * 0.5)
        stroke(f'{ch.name}_hairShine', bezier2((-0.30 * R, 0.95 * R), (0.10 * R, 1.08 * R), (0.50 * R, 0.95 * R), 10),
               0.07 * R, flat(shine), P, z + LAYER * 0.5)
        stroke(f'{ch.name}_hairO', pts, ch.ow * 0.9, ink, P, z + LAYER, closed=True)
    return f


def _moustache(col='#15151c'):
    """Thin pencil moustache with flicked-up ends (under the outline, clear of the mouth)."""
    def f(ch, P, z):
        R = ch.R
        for s in (-1, 1):
            pts = [(s * 0.03 * R, -0.185 * R), (s * 0.15 * R, -0.190 * R), (s * 0.26 * R, -0.195 * R), (s * 0.33 * R, -0.13 * R),
                   (s * 0.29 * R, -0.215 * R), (s * 0.15 * R, -0.235 * R), (s * 0.03 * R, -0.225 * R)]
            fill(f'{ch.name}_mus{s}', pts, flat(col), P, z)
    return f


def _long_hair(col):
    """Long hair falling behind the head onto the shoulders (hair_back)."""
    def f(ch, P, z):
        R = ch.R
        back = [(1.18 * R, -0.30 * R), (1.20 * R, -1.10 * R), (0.95 * R, -1.30 * R), (0.0, -1.0 * R),
                (-0.95 * R, -1.30 * R), (-1.20 * R, -1.10 * R), (-1.18 * R, -0.30 * R)]
        poly = [(x, y + 0.03 * R) for x, y in _arcpts(R, -15, 195, r=1.12, n=26)] + back[::-1]
        fill(f'{ch.name}_hairB', poly, flat(col), P, z)
    return f


def _fringe(col, part=0.25, low=0.30):
    """Hair cap over the top of the head with a swept fringe (head_top, over the outline)."""
    def f(ch, P, z):
        R = ch.R
        top = _arcpts(R, -12, 192, r=1.08, n=30)
        line = [(-1.05 * R, -0.20 * R), (-0.90 * R, low * R), (-0.55 * R, (low + 0.22) * R), (part * R - 0.2 * R, 0.66 * R),
                (part * R, 0.70 * R), (0.45 * R, (low + 0.20) * R), (0.85 * R, (low + 0.05) * R), (1.05 * R, -0.20 * R)]
        pts = top + line[1:-1]
        fill(f'{ch.name}_fringe', pts, flat(col), P, z)
        stroke(f'{ch.name}_fringeO', pts, ch.ow * 0.85, flat(INK), P, z + LAYER, closed=True)
        stroke(f'{ch.name}_fringeHi', bezier2((-0.55 * R, 0.85 * R), (-0.2 * R, 1.0 * R), (0.2 * R, 0.98 * R), 8),
               0.05 * R, flat('#ffffff'), P, z + LAYER * 0.5)
    return f


def _bun(col):
    def f(ch, P, z):
        R = ch.R
        b = _disc(0.05 * R, 1.25 * R, 0.36 * R, 22)
        fill(f'{ch.name}_bun', b, flat(col), P, z)
        stroke(f'{ch.name}_bunO', b, ch.ow * 0.85, flat(INK), P, z + LAYER, closed=True)
        stroke(f'{ch.name}_bunS', bezier2((-0.15 * R, 1.30 * R), (0.05 * R, 1.42 * R), (0.25 * R, 1.30 * R), 8),
               0.04 * R, flat('#b88a1e'), P, z + LAYER)
    return f


def _curls(col):
    def f(ch, P, z):
        R = ch.R
        arc = _scallop(R, -5, 185, 1.02, 9, 0.12)
        line = [(-0.98 * R, 0.10 * R), (-0.60 * R, 0.52 * R), (0, 0.58 * R), (0.60 * R, 0.52 * R), (0.98 * R, 0.10 * R)]
        pts = arc + line[1:-1]
        fill(f'{ch.name}_curls', pts, flat(col), P, z)
        stroke(f'{ch.name}_curlsO', pts, ch.ow * 0.85, flat(INK), P, z + LAYER, closed=True)
    return f


def _glasses(col=INK):
    def f(ch, P, z):
        R = ch.R
        for s in (-1, 1):
            stroke(f'{ch.name}_lens{s}', ellipse(s * 0.30 * R, 0.06 * R, 0.21 * R, 0.19 * R, 24), 0.045 * R, flat(col), P, z,
                   closed=True)
        stroke(f'{ch.name}_bridge', bezier2((-0.10 * R, 0.10 * R), (0, 0.15 * R), (0.10 * R, 0.10 * R), 6), 0.04 * R,
               flat(col), P, z)
    return f


def _earrings(col='#f2c12e'):
    def f(ch, P, z):
        R = ch.R
        for s in (-1, 1):
            fill(f'{ch.name}_earr{s}', _disc(s * 0.99 * R, -0.22 * R, 0.07 * R, 12), flat(col), P, z)
    return f


# ---- clothes (body-local: hip pivot = 0, torso up to body_h)

def _hivis(vest='#ff7a1a', strip='#eef3f5', shirt_dk='#2c5fa8'):
    """Engineer: orange hi-vis vest (open front) with two reflective bands, over the blue shirt; collar + pocket pen."""
    def f(ch, P, z):
        bh, ink = ch.body_h, flat(INK)
        L = LAYER * 0.5
        top = bh - 0.03
        for s in (-1, 1):
            col = [(s * 0.005, top + 0.005), (s * 0.075, top - 0.005), (s * 0.05, top - 0.07)]
            fill(f'{ch.name}_collar{s}', col, flat(shirt_dk), P, z)
            inner = lambda y, s=s: 0.025 + 0.055 * max(0.0, min(1.0, (y - bh * 0.45) / (bh * 0.5)))
            pan = _side_panel(ch, s, 0.03, top - 0.035, inner)
            fill(f'{ch.name}_vest{s}', pan, flat(vest), P, z + L)
            for k, yb in enumerate((0.36, 0.17)):
                y0, y1 = bh * yb, bh * yb + 0.032
                band = _side_panel(ch, s, y0, y1, lambda y, s=s: inner(y) + 0.004, n=3)
                fill(f'{ch.name}_band{s}{k}', band, flat(strip), P, z + 2 * L)
                stroke(f'{ch.name}_bandL{s}{k}', [(s * (inner(y0 + 0.016) + 0.01), y0 + 0.016),
                                                  (s * (_hw_at(ch, y0 + 0.016) - 0.012), y0 + 0.016)],
                       0.004, flat('#c7d3d8'), P, z + 3 * L)
            stroke(f'{ch.name}_vestO{s}', pan, 0.006, ink, P, z + 4 * L, closed=True)
        # pen in the shirt pocket peeking between the panels
        stroke(f'{ch.name}_pen', [(0.0, bh * 0.60), (0.0, bh * 0.70)], 0.012, flat('#d0342c'), P, z + L)
    return f


def _suit(lapel, shirt='#ffffff', tie='#d0342c', tie_w=1.0, square='#ffffff', chain=None, buttons='#20263f',
          peak=False, v_depth=0.42, v_w=0.075):
    """Suit jacket front: shirt V, tie, lapels (notched, or sharp peaked), two buttons, pocket square, optional gold
    watch chain across the belly."""
    def f(ch, P, z):
        bh, ink = ch.body_h, flat(INK)
        L = LAYER * 0.5
        top = bh - 0.025
        vb = bh * v_depth
        vee = [(-v_w, top), (v_w, top), (0.0, vb)]
        fill(f'{ch.name}_shirt', vee, flat(shirt), P, z)
        if tie:
            tw = 0.020 * tie_w
            knot = [(-tw, top - 0.004), (tw, top - 0.004), (tw * 0.7, top - 0.032), (-tw * 0.7, top - 0.032)]
            blade = [(-tw * 0.7, top - 0.030), (tw * 0.7, top - 0.030), (tw * 1.25, vb + 0.03), (0, vb - 0.03),
                     (-tw * 1.25, vb + 0.03)]
            fill(f'{ch.name}_tie', blade, flat(tie), P, z + L)
            fill(f'{ch.name}_knot', knot, flat(tie), P, z + 2 * L)
            stroke(f'{ch.name}_tieO', blade, 0.005, ink, P, z + 2 * L, closed=True)
            stroke(f'{ch.name}_knotO', knot, 0.005, ink, P, z + 3 * L, closed=True)
        for s in (-1, 1):
            if peak:
                lap = [(s * v_w * 0.9, top), (s * (v_w + 0.035), top - 0.01), (s * (v_w + 0.075), top - 0.045),
                       (s * (v_w + 0.03), top - 0.075), (s * 0.012, vb + 0.005)]
            else:
                lap = [(s * v_w * 0.9, top), (s * (v_w + 0.035), top - 0.015), (s * (v_w + 0.045), top - 0.07),
                       (s * (v_w + 0.02), top - 0.07), (s * (v_w + 0.03), top - 0.10), (s * 0.012, vb + 0.005)]
            fill(f'{ch.name}_lap{s}', lap, flat(lapel), P, z + 3 * L)
            stroke(f'{ch.name}_lapO{s}', lap, 0.005, ink, P, z + 4 * L, closed=True)
        # pocket square on the left breast (viewer's right) + buttons + seam
        px, py = 0.42 * ch.body_w * 0.62, bh * 0.66
        sq = [(px - 0.03, py), (px - 0.012, py + 0.028), (px + 0.0, py + 0.01), (px + 0.014, py + 0.03), (px + 0.03, py)]
        if square:
            fill(f'{ch.name}_sq', sq, flat(square), P, z + 3 * L)
            stroke(f'{ch.name}_pkt', [(px - 0.035, py), (px + 0.035, py)], 0.006, ink, P, z + 4 * L)
        for k in range(2):
            fill(f'{ch.name}_btn{k}', _disc(0.0, vb - 0.035 - k * 0.055, 0.010, 10), flat(buttons), P, z + 3 * L)
        stroke(f'{ch.name}_seam', [(0.0, vb - 0.01), (0.0, 0.03)], 0.004, flat('#0b0d18'), P, z + 2 * L)
        if chain:
            pts = bezier2((0.0, vb - 0.09), (-0.07, vb - 0.15), (-0.13, vb - 0.10), 10)
            stroke(f'{ch.name}_chain', pts, 0.006, flat(chain), P, z + 4 * L)
            fill(f'{ch.name}_fob', _disc(-0.13, vb - 0.10, 0.012, 10), flat(chain), P, z + 5 * L)
    return f


def _dress(neck='#f7f7f5', belt=None, pearls=False, dots=None, collar=None):
    """Dress front: a scooped neckline (skin), optional belt, pearl necklace, polka dots (inside the torso)."""
    def f(ch, P, z):
        bh, ink = ch.body_h, flat(INK)
        L = LAYER * 0.5
        top = bh - 0.02
        if dots:
            for i in range(-6, 7):
                for j in range(0, 12):
                    x = i * 0.045 + (0.022 if j % 2 else 0.0)
                    y = 0.03 + j * 0.040
                    if _pt_in(x, y, ch.torso_pts) and _hw_at(ch, y) - abs(x) > 0.02 and y < bh - 0.06:
                        fill(f'{ch.name}_dot{i}_{j}', _disc(x, y, 0.010, 10), flat(dots), P, z)
        sc = ellipse(0, top + 0.005, 0.075, 0.07, 18, math.pi, 2 * math.pi)
        fill(f'{ch.name}_neck', [(-0.075, top + 0.01)] + sc + [(0.075, top + 0.01)], flat(neck), P, z + L)
        stroke(f'{ch.name}_neckO', sc, 0.005, ink, P, z + 2 * L)
        if pearls:
            for k in range(9):
                a = math.pi + math.pi * (k + 0.5) / 9
                fill(f'{ch.name}_pearl{k}', _disc(0.060 * math.cos(a), top - 0.005 + 0.055 * math.sin(a), 0.009, 10),
                     flat('#fbf7ee'), P, z + 3 * L)
        if belt:
            y = bh * 0.30
            stroke(f'{ch.name}_belt', [(-_hw_at(ch, y) + 0.008, y), (_hw_at(ch, y) - 0.008, y)], 0.022, flat(belt), P, z + 2 * L)
    return f


def _open_shirt(shirt, lapel, bow=None):
    """Blazer over an open-collar shirt (or a bow tie)."""
    def f(ch, P, z):
        bh, ink = ch.body_h, flat(INK)
        L = LAYER * 0.5
        top = bh - 0.025
        vb = bh * 0.45
        fill(f'{ch.name}_shirt', [(-0.07, top), (0.07, top), (0.0, vb)], flat(shirt), P, z)
        for s in (-1, 1):
            cl = [(s * 0.008, top - 0.012), (s * 0.06, top + 0.005), (s * 0.04, top - 0.05)]
            fill(f'{ch.name}_coll{s}', cl, flat(shirt), P, z + 3 * L)
            stroke(f'{ch.name}_collO{s}', cl, 0.004, ink, P, z + 4 * L, closed=True)
            lap = [(s * 0.065, top), (s * 0.105, top - 0.02), (s * 0.10, top - 0.08), (s * 0.012, vb + 0.005)]
            fill(f'{ch.name}_lap{s}', lap, flat(lapel), P, z + L)
            stroke(f'{ch.name}_lapO{s}', lap, 0.005, ink, P, z + 2 * L, closed=True)
        if bow:
            for s in (-1, 1):
                w_ = [(0, top - 0.025), (s * 0.045, top - 0.005), (s * 0.045, top - 0.050)]
                fill(f'{ch.name}_bow{s}', w_, flat(bow), P, z + 5 * L)
                stroke(f'{ch.name}_bowO{s}', w_, 0.004, ink, P, z + 6 * L, closed=True)
            fill(f'{ch.name}_bowK', _disc(0, top - 0.027, 0.011, 10), flat(bow), P, z + 6 * L)
        for k in range(2):
            fill(f'{ch.name}_btn{k}', _disc(0.0, vb - 0.04 - k * 0.06, 0.009, 10), flat('#2a2018'), P, z + L)
    return f


def _watch(side=-1, col='#f2c12e'):
    """post_decor: a gold wristwatch ring round the hand dot of one hand (rides the hand)."""
    def f(ch):
        h = ch.hands[side]
        stroke(f'{ch.name}_watch', _disc(0, 0, ch.lw * 1.25 + 0.006, 16), 0.010, flat(col), h, -LAYER * 0.5, closed=True)
        fill(f'{ch.name}_watchF', _disc(side * -0.002, 0.004, 0.005, 8), flat('#ffffff'), h, LAYER * 0.5)
    return f


# ---- uniform cast clothes (body-local: hip pivot = 0, torso up to body_h). Heads are seeded: bodies and clothes only here.

def _soot_patches(ch, P, z, n=11, seed=3, col='#2c2a27', size=0.05):
    """Dark burnt smudges on the CLOTHES (irregular soft-edged patches), inside the torso outline."""
    import random
    rnd = random.Random(seed)
    k = 0
    tries = 0
    while k < n and tries < 200:
        tries += 1
        x = rnd.uniform(-ch.body_w / 2, ch.body_w / 2)
        y = rnd.uniform(0.02, ch.body_h - 0.06)
        if not _pt_in(x, y, ch.torso_pts) or _hw_at(ch, y) - abs(x) < size * 0.7:
            continue
        r = rnd.uniform(0.5, 1.0) * size
        lumps = rnd.choice((5, 6, 7))
        pts = [((r * (0.75 + 0.3 * abs(math.sin(lumps * a + k)))) * math.cos(a) + x,
                (r * 0.7 * (0.75 + 0.3 * abs(math.sin(lumps * a + k)))) * math.sin(a) + y) for a in [2 * math.pi * j / 18 for j in range(18)]]
        fill(f'{ch.name}_soot{k}', pts, flat(col), P, z)
        k += 1


def _dental_tunic(col='#fbfbf7', shade='#c9d0d8', trim='#7fb2c9'):
    """Dentist: white high-collar tunic, buttons up the side, chest pocket with a dental probe and pen."""
    def f(ch, P, z):
        bh, ink = ch.body_h, flat(INK)
        L = LAYER * 0.5
        top = bh - 0.03
        # high stand collar
        col_w = 0.075
        collar = [(-col_w, top + 0.020), (col_w, top + 0.020), (col_w * 0.95, top - 0.035), (-col_w * 0.95, top - 0.035)]
        fill(f'{ch.name}_collar', collar, flat(trim), P, z + L)
        stroke(f'{ch.name}_collarO', collar, 0.006, ink, P, z + 2 * L, closed=True)
        # side-closure: a seam offset to one side with four buttons
        seam = [(0.05, top - 0.035), (0.045, 0.03)]
        stroke(f'{ch.name}_seam', seam, 0.006, flat(shade), P, z)
        for k in range(4):
            fill(f'{ch.name}_btn{k}', _disc(0.066, top - 0.08 - k * 0.075, 0.009, 10), flat('#7d8894'), P, z + L)
        # chest pocket + a probe and a pen
        px, py = -0.075, bh * 0.60
        pocket = [(px - 0.045, py), (px + 0.045, py), (px + 0.042, py - 0.06), (px - 0.042, py - 0.06)]
        fill(f'{ch.name}_pkt', pocket, flat(col), P, z)
        stroke(f'{ch.name}_pktO', pocket, 0.004, flat(shade), P, z + L, closed=True)
        stroke(f'{ch.name}_probe', [(px - 0.012, py + 0.04), (px - 0.014, py - 0.005)], 0.006, flat('#7d8894'), P, z + L)
        fill(f'{ch.name}_probeT', _disc(px - 0.012, py + 0.044, 0.008, 8), flat('#7d8894'), P, z + 2 * L)
        stroke(f'{ch.name}_pen', [(px + 0.016, py + 0.042), (px + 0.015, py - 0.005)], 0.008, flat('#2a6fb5'), P, z + L)
    return f


def _army_uniform(shirt='#a6a783', tie='#3a3b26', belt='#5a3c1e', buckle='#d9b23c', stars=0, medals=True, pockets=True, chest=True):
    """Olive service uniform: open collar over a shirt + tie, pockets with flaps, belt, chest arcs for the barrel, medal rack, shoulder
    stars. Used for the general (big chest) and, with medals off, soldiers."""
    def f(ch, P, z):
        bh, bw, ink = ch.body_h, ch.body_w, flat(INK)
        L = LAYER * 0.5
        top = bh - 0.03
        dk = '#4a5233'
        collar_w = 0.085
        # shirt V and tie
        vb = top - 0.16
        vee = [(-collar_w * 0.8, top), (collar_w * 0.8, top), (0.0, vb)]
        fill(f'{ch.name}_shirt', vee, flat(shirt), P, z)
        tie_b = [(-0.015, top - 0.008), (0.015, top - 0.008), (0.022, vb + 0.02), (0.0, vb - 0.02), (-0.022, vb + 0.02)]
        fill(f'{ch.name}_tie', tie_b, flat(tie), P, z + L)
        for s in (-1, 1):
            lap = [(s * collar_w * 0.85, top + 0.006), (s * (collar_w + 0.05), top - 0.02), (s * 0.03, vb + 0.01)]
            fill(f'{ch.name}_lap{s}', lap, flat(dk), P, z + 2 * L)
            stroke(f'{ch.name}_lapO{s}', lap, 0.0055, ink, P, z + 3 * L, closed=True)
        # placket and buttons
        stroke(f'{ch.name}_placket', [(0.0, vb - 0.02), (0.0, 0.05)], 0.006, flat(dk), P, z)
        for k, yy in enumerate((vb - 0.05, vb - 0.12, vb - 0.19)):
            if yy > 0.05:
                fill(f'{ch.name}_btn{k}', _disc(0.0, yy, 0.011, 10), flat(buckle), P, z + L)
        # barrel chest arcs
        if chest:
            for s in (-1, 1):
                arc = bezier2((s * 0.05, bh * 0.60), (s * bw * 0.34, bh * 0.70), (s * bw * 0.46, bh * 0.50), 12)
                stroke(f'{ch.name}_chest{s}', arc, 0.006, flat(dk), P, z)
        # shoulder boards + stars
        hws = _hw_at(ch, top - 0.05) * 0.94
        for s in (-1, 1):
            bd = [(s * hws * 0.56, top - 0.018), (s * hws, top - 0.045), (s * hws * 0.96, top - 0.085), (s * hws * 0.52, top - 0.055)]
            fill(f'{ch.name}_board{s}', bd, flat(dk), P, z + L)
            stroke(f'{ch.name}_boardO{s}', bd, 0.0045, ink, P, z + 2 * L, closed=True)
            for k in range(stars):
                fill(f'{ch.name}_star{s}{k}', _disc(s * (hws * 0.62 + k * hws * 0.14), top - 0.052 - k * 0.006, 0.0115, 5), flat('#ffd24a'), P, z + 3 * L)
        # breast pockets
        if pockets:
            for s in (-1, 1):
                px = s * bw * 0.27
                py = bh * 0.44
                p_ = [(px - 0.055, py), (px + 0.055, py), (px + 0.05, py - 0.075), (px - 0.05, py - 0.075)]
                stroke(f'{ch.name}_pockO{s}', p_, 0.005, flat(dk), P, z, closed=True)
                fl = [(px - 0.058, py + 0.012), (px + 0.058, py + 0.012), (px, py - 0.02)]
                fill(f'{ch.name}_pocF{s}', fl, flat(dk), P, z + L)
        # belt + buckle
        y = 0.095
        hw = _hw_at(ch, y) - 0.006
        stroke(f'{ch.name}_belt', [(-hw, y), (hw, y)], 0.040, flat(belt), P, z + 3 * L)
        bk = [(-0.040, y - 0.028), (0.040, y - 0.028), (0.040, y + 0.028), (-0.040, y + 0.028)]
        fill(f'{ch.name}_bkl', bk, flat(buckle), P, z + 4 * L)
        stroke(f'{ch.name}_bklO', bk, 0.005, ink, P, z + 5 * L, closed=True)
        # medal rack on the wearer's left (viewer right): ribbons + hanging medals
        if medals:
            colours = ['#c0392b', '#2a6fb5', '#f2c12e', '#1f8a55', '#9b59b6', '#e67e22', '#ecf0f1', '#27408b', '#c0392b', '#16a085', '#f2c12e', '#8e44ad']
            cols, rows = 4, 3
            w_, h_ = 0.044, 0.024
            x0 = bw * 0.10
            y0 = bh * 0.70
            for r_ in range(rows):
                for c_ in range(cols):
                    xx = x0 + c_ * (w_ + 0.003)
                    yy = y0 - r_ * (h_ + 0.003)
                    rb = [(xx, yy), (xx + w_, yy), (xx + w_, yy + h_), (xx, yy + h_)]
                    if _pt_in(xx + w_ / 2, yy + h_ / 2, ch.torso_pts):
                        fill(f'{ch.name}_rb{r_}{c_}', rb, flat(colours[(r_ * 3 + c_) % len(colours)]), P, z + 4 * L)
            for k in range(4):
                xx = x0 + 0.02 + k * 0.05
                yy = y0 - rows * (h_ + 0.003) - 0.018
                fill(f'{ch.name}_medal{k}', _disc(xx, yy, 0.017, 12), flat('#f2c12e'), P, z + 4 * L)
                stroke(f'{ch.name}_medalO{k}', _disc(xx, yy, 0.017, 12), 0.004, ink, P, z + 5 * L, closed=True)
    return f


def _burnt_uniform():
    """The general after the fire: same rig, uniform charred, torn and hanging. Soot on the clothes only; skin stays normal."""
    base = _army_uniform(shirt='#8d8c74', tie='#2c2b21', belt='#3b2a18', buckle='#8b7740', stars=1, medals=False, pockets=False, chest=False)

    def f(ch, P, z):
        base(ch, P, z)
        bh, bw, ink = ch.body_h, ch.body_w, flat(INK)
        L = LAYER * 0.5
        z2 = z + 7 * L
        # charred hem: jagged dark band along the bottom of the jacket
        n = 18
        pts = [(-bw * 0.52, 0.0)]
        for i in range(n + 1):
            x = -bw * 0.52 + i * bw * 1.04 / n
            y = 0.075 + 0.04 * (1 if i % 2 else -0.4) + 0.012 * math.sin(i * 1.7)
            pts.append((x, y))
        pts.append((bw * 0.52, 0.0))
        clipped = [(x, y) for x, y in pts]
        fill(f'{ch.name}_hemC', clipped, flat('#2a2622'), P, z2)
        # rips showing the singed undershirt
        for k, (x, y, r) in enumerate(((-bw * 0.2, bh * 0.42, 0.045), (bw * 0.26, bh * 0.28, 0.038), (bw * 0.05, bh * 0.60, 0.030))):
            if _pt_in(x, y, ch.torso_pts):
                rip = [(x + r * 1.15 * math.cos(a) * (0.7 + 0.35 * abs(math.sin(5 * a))), y + r * 0.8 * math.sin(a) * (0.7 + 0.35 * abs(math.cos(4 * a))))
                       for a in [2 * math.pi * j / 16 for j in range(16)]]
                fill(f'{ch.name}_rip{k}', rip, flat('#c9c0a3'), P, z2 + L)
                stroke(f'{ch.name}_ripO{k}', rip, 0.005, ink, P, z2 + 2 * L, closed=True)
        _soot_patches(ch, P, z2 + 3 * L, n=13, seed=9, size=0.058)
        # one medal hanging on by a thread
        stroke(f'{ch.name}_thread', [(bw * 0.28, bh * 0.60), (bw * 0.34, bh * 0.42)], 0.0035, flat('#d9c7a0'), P, z2 + 4 * L)
        fill(f'{ch.name}_hang', _disc(bw * 0.34, bh * 0.40, 0.02, 12), flat('#b58a30'), P, z2 + 4 * L)
        stroke(f'{ch.name}_hangO', _disc(bw * 0.34, bh * 0.40, 0.02, 12), 0.004, ink, P, z2 + 5 * L, closed=True)
    return f


def _fatigues(strap=False, pouches=True, col='#4a5233'):
    """Soldier: olive fatigues with a webbing belt, pouches and an optional cross-strap. Helmets come from the seeded head (identity)."""
    def f(ch, P, z):
        bh, bw, ink = ch.body_h, ch.body_w, flat(INK)
        L = LAYER * 0.5
        top = bh - 0.03
        vee = [(-0.055, top), (0.055, top), (0.0, top - 0.10)]
        fill(f'{ch.name}_vee', vee, flat('#a6a783'), P, z)
        for s in (-1, 1):
            coll = [(s * 0.055, top + 0.004), (s * 0.10, top - 0.02), (s * 0.03, top - 0.09)]
            fill(f'{ch.name}_coll{s}', coll, flat(col), P, z + L)
            stroke(f'{ch.name}_collO{s}', coll, 0.005, ink, P, z + 2 * L, closed=True)
        for k, yy in enumerate((top - 0.13, top - 0.20, top - 0.27)):
            fill(f'{ch.name}_btn{k}', _disc(0.0, yy, 0.009, 8), flat('#2f3522'), P, z + L)
        for s in (-1, 1):
            px = s * bw * 0.25
            py = bh * 0.50
            pk = [(px - 0.05, py), (px + 0.05, py), (px + 0.045, py - 0.07), (px - 0.045, py - 0.07)]
            stroke(f'{ch.name}_pk{s}', pk, 0.005, flat(col), P, z, closed=True)
        y = 0.10
        hw = _hw_at(ch, y) - 0.006
        stroke(f'{ch.name}_web', [(-hw, y), (hw, y)], 0.034, flat('#7c7a55'), P, z + 3 * L)
        fill(f'{ch.name}_bk', [(-0.022, y - 0.022), (0.022, y - 0.022), (0.022, y + 0.022), (-0.022, y + 0.022)], flat('#d9b23c'), P, z + 4 * L)
        if pouches:
            for s in (-1, 1):
                x = s * (hw * 0.55)
                bx = [(x - 0.03, y - 0.04), (x + 0.03, y - 0.04), (x + 0.03, y + 0.022), (x - 0.03, y + 0.022)]
                fill(f'{ch.name}_pouch{s}', bx, flat('#6a6848'), P, z + 4 * L)
                stroke(f'{ch.name}_pouchO{s}', bx, 0.004, ink, P, z + 5 * L, closed=True)
        if strap:
            stroke(f'{ch.name}_strap', [(-bw * 0.34, top - 0.02), (bw * 0.22, 0.12)], 0.026, flat('#7c7a55'), P, z + 2 * L)
    return f


# ---- Back views (pebble `back`, engine/pebble/body.py). Each torso decor factory carries a `.back` builder with the
# same arguments: what the top looks like from behind (collar back, yoke/seams, belt all round; no buttons, lapels, ties,
# pockets, medals or badges). Same colours as the front. Looks without one get body.auto_back(). Built only when a take
# uses `back`, so plans without it never see these parts.

def _mixh(a, b, t):
    a = [int(a.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    b = [int(b.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def _collar_back(ch, P, z, col, cw=0.08, h=0.040, sliver=None, name='bk_collar'):
    """Collar seen from behind: a band round the back of the neck that sags a little in the middle (seen from above);
    `sliver` = a strip of shirt collar showing above a jacket collar."""
    top = ch.body_h - 0.03
    xs = [cw * (2 * i / 16 - 1) for i in range(17)]
    sag = lambda x: 0.010 * (1 - (x / cw) ** 2)
    if sliver:
        up = [(x * 0.92, top + 0.016 + 0.012 - sag(x)) for x in xs]
        fill(f'{ch.name}_{name}S', up + [(x * 0.92, top + 0.004 - sag(x)) for x in reversed(xs)], flat(sliver), P, z)
    upper = [(x, top + 0.016 - sag(x)) for x in xs]
    lower = [(x, top + 0.016 - h - sag(x) * 1.6) for x in reversed(xs)]
    band = upper + lower
    fill(f'{ch.name}_{name}', band, flat(col), P, z + LAYER * 0.5)
    stroke(f'{ch.name}_{name}O', band, 0.005, flat(INK), P, z + LAYER, closed=True)


def _back_lines(ch, P, z, col, yoke=True, seam=True, vent=False, seam_to=0.03, w=0.005):
    """Yoke seam across the shoulder blades, a centre back seam down to seam_to, and an optional vent at the hem."""
    top = ch.body_h - 0.03
    yy = top - 0.10
    if yoke:
        hw = _hw_at(ch, yy) - 0.014
        stroke(f'{ch.name}_bk_yoke', bezier2((-hw, yy + 0.012), (0.0, yy - 0.024), (hw, yy + 0.012), 14), w, flat(col), P, z)
    if seam:
        stroke(f'{ch.name}_bk_seam', [(0.0, (yy - 0.006) if yoke else top - 0.06), (0.0, seam_to)], w, flat(col), P, z)
    if vent:
        stroke(f'{ch.name}_bk_vent', [(0.006, 0.12), (0.006, 0.02)], w, flat(col), P, z)
        stroke(f'{ch.name}_bk_ventT', [(0.0, 0.12), (0.006, 0.11)], w, flat(col), P, z)


def _belt_back(ch, P, z, col, y, w, loops=None):
    """A belt running round the back: full width, no buckle; optional belt loops."""
    hw = _hw_at(ch, y) - 0.006
    stroke(f'{ch.name}_bk_belt', [(-hw, y), (hw, y)], w, flat(col), P, z)
    if loops:
        for s in (-1, 1):
            x = s * hw * 0.55
            stroke(f'{ch.name}_bk_loop{s}', [(x, y + w * 0.5), (x, y - w * 0.5)], 0.008, flat(loops), P, z + LAYER * 0.5)


def _boards(ch, P, z, dk, stars):
    """Shoulder boards (+ rank stars): they sit on the shoulders, so they show from the front and the back alike."""
    top, ink = ch.body_h - 0.03, flat(INK)
    hws = _hw_at(ch, top - 0.05) * 0.94
    for s in (-1, 1):
        bd = [(s * hws * 0.56, top - 0.018), (s * hws, top - 0.045), (s * hws * 0.96, top - 0.085), (s * hws * 0.52, top - 0.055)]
        fill(f'{ch.name}_bk_board{s}', bd, flat(dk), P, z)
        stroke(f'{ch.name}_bk_boardO{s}', bd, 0.0045, ink, P, z + LAYER * 0.5, closed=True)
        for k in range(stars):
            fill(f'{ch.name}_bk_star{s}{k}', _disc(s * (hws * 0.62 + k * hws * 0.14), top - 0.052 - k * 0.006, 0.0115, 5),
                 flat('#ffd24a'), P, z + LAYER)


def _dental_tunic_back(col='#fbfbf7', shade='#c9d0d8', trim='#7fb2c9'):
    """Tunic from behind: the stand collar's back, a yoke and centre seam in the shade colour, and a half-belt with two
    buttons across the small of the back."""
    def f(ch, P, z):
        L = LAYER * 0.5
        _back_lines(ch, P, z, shade, yoke=True, seam=True, seam_to=0.03)
        _collar_back(ch, P, z + L, trim, cw=0.075, h=0.052)
        y = ch.body_h * 0.34
        hw = _hw_at(ch, y) * 0.62
        tab = [(-hw, y + 0.017), (hw, y + 0.017), (hw, y - 0.017), (-hw, y - 0.017)]
        fill(f'{ch.name}_bk_tab', tab, flat(col), P, z + 2 * L)
        stroke(f'{ch.name}_bk_tabO', tab, 0.004, flat(shade), P, z + 3 * L, closed=True)
        for s in (-1, 1):
            fill(f'{ch.name}_bk_btn{s}', _disc(s * hw * 0.72, y, 0.009, 10), flat('#7d8894'), P, z + 3 * L)
    return f


def _army_uniform_back(shirt='#a6a783', tie='#3a3b26', belt='#5a3c1e', buckle='#d9b23c', stars=0, medals=True, pockets=True, chest=True):
    """Service jacket from behind: collar band, shoulder boards with the stars, centre seam, belt round with two loops."""
    def f(ch, P, z):
        L = LAYER * 0.5
        dk = '#4a5233'
        y = 0.095
        _back_lines(ch, P, z, dk, yoke=False, seam=True, seam_to=y + 0.02, w=0.006)
        _collar_back(ch, P, z + L, dk, cw=0.095, h=0.048)
        _boards(ch, P, z + 2 * L, dk, stars)
        _belt_back(ch, P, z + 3 * L, belt, y, 0.040, loops=_mixh(belt, INK, 0.35))
    return f


def _burnt_uniform_back():
    base = _army_uniform_back(belt='#3b2a18', stars=1)

    def f(ch, P, z):
        base(ch, P, z)
        bh, bw, ink = ch.body_h, ch.body_w, flat(INK)
        L = LAYER * 0.5
        z2 = z + 7 * L
        n = 18
        pts = [(-bw * 0.52, 0.0)]
        for i in range(n + 1):
            x = -bw * 0.52 + i * bw * 1.04 / n
            pts.append((x, 0.075 + 0.04 * (1 if (i + 1) % 2 else -0.4) + 0.012 * math.sin(i * 2.3)))
        pts.append((bw * 0.52, 0.0))
        fill(f'{ch.name}_bk_hemC', pts, flat('#2a2622'), P, z2)
        for k, (x, y, r) in enumerate(((bw * 0.18, bh * 0.50, 0.042), (-bw * 0.24, bh * 0.30, 0.034))):
            if _pt_in(x, y, ch.torso_pts):
                rip = [(x + r * 1.15 * math.cos(a) * (0.7 + 0.35 * abs(math.sin(5 * a + 1))), y + r * 0.8 * math.sin(a) * (0.7 + 0.35 * abs(math.cos(4 * a))))
                       for a in [2 * math.pi * j / 16 for j in range(16)]]
                fill(f'{ch.name}_bk_rip{k}', rip, flat('#c9c0a3'), P, z2 + L)
                stroke(f'{ch.name}_bk_ripO{k}', rip, 0.005, ink, P, z2 + 2 * L, closed=True)
        _soot_patches(ch, P, z2 + 3 * L, n=13, seed=21, size=0.058)
    return f


def _suit_back(lapel, shirt='#ffffff', tie='#d0342c', tie_w=1.0, square='#ffffff', chain=None, buttons='#20263f',
               peak=False, v_depth=0.42, v_w=0.075):
    """Jacket from behind: the collar in the lapel colour with a sliver of shirt collar above, centre seam, a vent."""
    def f(ch, P, z):
        _back_lines(ch, P, z, '#0b0d18', yoke=False, seam=True, vent=True, seam_to=0.12, w=0.004)
        _collar_back(ch, P, z + LAYER * 0.5, lapel, cw=v_w + 0.03, h=0.044, sliver=shirt)
    return f


def _open_shirt_back(shirt, lapel, bow=None):
    return _suit_back(lapel, shirt=shirt)


def _dress_back(neck='#f7f7f5', belt=None, pearls=False, dots=None, collar=None):
    """Dress from behind: the same dots, a shallow back neckline, a zip line, the belt round."""
    def f(ch, P, z):
        bh = ch.body_h
        L = LAYER * 0.5
        top = bh - 0.02
        if dots:
            for i in range(-6, 7):
                for j in range(0, 12):
                    x = i * 0.045 + (0.022 if (j + 1) % 2 else 0.0)
                    y = 0.03 + j * 0.040
                    if _pt_in(x, y, ch.torso_pts) and _hw_at(ch, y) - abs(x) > 0.02 and y < bh - 0.06:
                        fill(f'{ch.name}_bk_dot{i}_{j}', _disc(x, y, 0.010, 10), flat(dots), P, z)
        sc = ellipse(0, top + 0.005, 0.065, 0.035, 18, math.pi, 2 * math.pi)
        fill(f'{ch.name}_bk_neck', [(-0.065, top + 0.01)] + sc + [(0.065, top + 0.01)], flat(neck), P, z + L)
        stroke(f'{ch.name}_bk_neckO', sc, 0.005, flat(INK), P, z + 2 * L)
        stroke(f'{ch.name}_bk_zip', [(0.0, top - 0.035), (0.0, bh * 0.36)], 0.004, flat(INK), P, z + L)
        if belt:
            _belt_back(ch, P, z + 2 * L, belt, bh * 0.30, 0.022)
    return f


def _hivis_back(vest='#ff7a1a', strip='#eef3f5', shirt_dk='#2c5fa8'):
    """Hi-vis from behind: one orange back panel with both reflective bands right across, shirt collar above."""
    def f(ch, P, z):
        bh = ch.body_h
        L = LAYER * 0.5
        top = bh - 0.03
        _collar_back(ch, P, z, shirt_dk, cw=0.07, h=0.036)
        ins = ch.ow * 0.55
        ys = [0.03 + (top - 0.045 - 0.03) * i / 12 for i in range(13)]
        pan = [(max(0.0, _hw_at(ch, y) - ins), y) for y in ys] + [(-max(0.0, _hw_at(ch, y) - ins), y) for y in reversed(ys)]
        fill(f'{ch.name}_bk_vest', pan, flat(vest), P, z + 2 * L)
        stroke(f'{ch.name}_bk_vestO', pan, 0.006, flat(INK), P, z + 4 * L, closed=True)
        for k, yb in enumerate((0.36, 0.17)):
            y0, y1 = bh * yb, bh * yb + 0.032
            band = [(-(_hw_at(ch, y0) - ins), y0), (_hw_at(ch, y0) - ins, y0), (_hw_at(ch, y1) - ins, y1), (-(_hw_at(ch, y1) - ins), y1)]
            fill(f'{ch.name}_bk_band{k}', band, flat(strip), P, z + 3 * L)
    return f


def _vest_back(col):
    """Waistcoat from behind: a back panel in the vest colour, sash round."""
    def f(ch, P, z):
        top = ch.body_h - 0.03
        ins = ch.ow * 0.55
        ys = [0.03 + (top - 0.06 - 0.03) * i / 12 for i in range(13)]
        pan = [(max(0.0, _hw_at(ch, y) - ins), y) for y in ys] + [(-max(0.0, _hw_at(ch, y) - ins), y) for y in reversed(ys)]
        fill(f'{ch.name}_bk_vest', pan, flat(col), P, z)
        stroke(f'{ch.name}_bk_vestO', pan, 0.007, flat(INK), P, z + LAYER * 0.5, closed=True)
        stroke(f'{ch.name}_bk_sash', [(-0.15, 0.13), (0.15, 0.10)], 0.035, flat('#c0392b'), P, z + LAYER)
    return f


def _fatigues_back(strap=False, pouches=True, col='#4a5233'):
    """Fatigues from behind: collar band, yoke, webbing belt round with the pouches on the hips, and the cross-strap
    running the other way."""
    def f(ch, P, z):
        bh, bw, ink = ch.body_h, ch.body_w, flat(INK)
        L = LAYER * 0.5
        top = bh - 0.03
        _back_lines(ch, P, z, col, yoke=True, seam=False)
        _collar_back(ch, P, z + L, col, cw=0.08, h=0.044)
        y = 0.10
        hw = _hw_at(ch, y) - 0.006
        _belt_back(ch, P, z + 3 * L, '#7c7a55', y, 0.034)
        if pouches:
            for s in (-1, 1):
                x = s * (hw * 0.55)
                bx = [(x - 0.03, y - 0.04), (x + 0.03, y - 0.04), (x + 0.03, y + 0.022), (x - 0.03, y + 0.022)]
                fill(f'{ch.name}_bk_pouch{s}', bx, flat('#6a6848'), P, z + 4 * L)
                stroke(f'{ch.name}_bk_pouchO{s}', bx, 0.004, ink, P, z + 5 * L, closed=True)
        if strap:
            stroke(f'{ch.name}_bk_strap', [(bw * 0.34, top - 0.02), (-bw * 0.22, 0.12)], 0.026, flat('#7c7a55'), P, z + 2 * L)
    return f


def _with_back(front, back):
    def make(*a, **k):
        f = front(*a, **k)
        f.back = back(*a, **k)
        return f
    make.__name__ = front.__name__
    return make


_dental_tunic = _with_back(_dental_tunic, _dental_tunic_back)
_army_uniform = _with_back(_army_uniform, _army_uniform_back)
_burnt_uniform = _with_back(_burnt_uniform, _burnt_uniform_back)
_suit = _with_back(_suit, _suit_back)
_open_shirt = _with_back(_open_shirt, _open_shirt_back)
_dress = _with_back(_dress, _dress_back)
_hivis = _with_back(_hivis, _hivis_back)
_vest = _with_back(_vest, _vest_back)
_fatigues = _with_back(_fatigues, _fatigues_back)


UNIFORM_LOOKS = ('dentist', 'general', 'general_burnt', 'president', 'soldier1', 'soldier2', 'soldier3')


def _uniform_looks():
    """Built on request only, so other videos never touch these. Bodies and clothes only: heads are seeded (cast entry `identity`)."""
    olive = '#5b6340'
    return {
        # thin, white high-collar dental tunic, anxious-but-proud
        'dentist': dict(head_r=0.20, leg_len=0.84, body_w=0.25, body_h=0.47, body_top=0.92, hip_x=0.042, limb_w=0.016,
                        outline_w=0.013, seed=1.7, body_mat=flat('#f6f5ef'), torso_decor=[_dental_tunic()],
                        eyes='dot', brows='worried', mouth='flat'),
        # HUGE barrel chest (chest much wider than the hips), olive uniform with medals
        'general': dict(head_r=0.225, leg_len=0.56, body_w=0.56, body_h=0.70, body_top=1.34, hip_x=0.065, limb_w=0.024,
                        outline_w=0.015, seed=2.9, body_mat=flat(olive),
                        torso_decor=[_army_uniform(stars=4, medals=True)], eyes='smug', brows='raised', mouth='grin'),
        # after the fire: same body, ragged and singed uniform; soot marks on the clothes only (skin stays normal)
        'general_burnt': dict(head_r=0.225, leg_len=0.56, body_w=0.56, body_h=0.70, body_top=1.34, hip_x=0.065, limb_w=0.024,
                              outline_w=0.015, seed=2.9, body_mat=flat('#4d5236'), torso_decor=[_burnt_uniform()],
                              eyes='dot', brows='worried', mouth='flat'),
        # an unnamed, original older statesman in a dark suit (no resemblance to anyone real)
        'president': dict(head_r=0.20, leg_len=0.72, body_w=0.37, body_h=0.48, body_top=0.92, hip_x=0.055, limb_w=0.019,
                          outline_w=0.014, seed=5.2, body_mat=flat('#2a2c38'),
                          torso_decor=[_suit('#1a1c26', shirt='#f4f2ea', tie='#7a2230', square='#d8d8d0')],
                          eyes='dot', brows='flat', mouth='smile'),
        # soldiers: olive, helmets on the head (seeded identity), varied builds
        'soldier1': dict(head_r=0.195, leg_len=0.76, body_w=0.31, body_h=0.44, body_top=0.92, hip_x=0.05, limb_w=0.018,
                         outline_w=0.013, seed=8.1, body_mat=flat(olive), torso_decor=[_fatigues()], eyes='dot', brows='flat', mouth='flat'),
        'soldier2': dict(head_r=0.205, leg_len=0.64, body_w=0.40, body_h=0.44, body_top=1.02, hip_x=0.06, limb_w=0.02,
                         outline_w=0.014, seed=8.7, body_mat=flat('#566038'), torso_decor=[_fatigues(strap=True)], eyes='dot', brows='flat', mouth='flat'),
        'soldier3': dict(head_r=0.185, leg_len=0.86, body_w=0.26, body_h=0.46, body_top=0.9, hip_x=0.044, limb_w=0.016,
                         outline_w=0.012, seed=9.3, body_mat=flat('#61683f'), torso_decor=[_fatigues(pouches=False, strap=True)], eyes='dot', brows='flat', mouth='flat'),
    }


# ------------------------------------------------------------------ casual looks: hoodie, beanie guy, cat
#
# Looks: hoodie (alternates hoodie_mustard / _tomato / _green / _teal), beanie_guy
# (+ beanie_guy_a / beanie_guy_b), cat (a round-faced animal card, face_style forced to "round"; never give it a face preset).
# Cast entries pick hair + seed (engine/pebble): "hero": {"look": "hoodie", "pebble": {"hair": "#6b4226", "seed": 0.55}}.
# Extras on a cast entry or take actor: "blink": false (no idle blinks), "bags": 0..1 (eye bags from the start),
# "max_tilt": 90 (the card may lie flat to face a top-down camera: lying in bed).

def _poly_r(pts, ang):
    """Radius of a closed outline (head units) along a direction (radians): for hair that sits exactly on the head line."""
    d = (math.cos(ang), math.sin(ang))
    best = None
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        ex, ey = x2 - x1, y2 - y1
        den = d[0] * ey - d[1] * ex
        if abs(den) < 1e-12:
            continue
        t = (x1 * ey - y1 * ex) / den
        u = (x1 * d[1] - y1 * d[0]) / den
        if t > 0 and -1e-9 <= u <= 1 + 1e-9:
            best = t if best is None else max(best, t)
    return best or 1.0


def _messy_hair(spikes=6, seed=0.0, h=0.20, sweep=0.35, col=None):
    """Messy tufts sticking up over the crown, on top of the pebble hair cap (same colour). The spikes start exactly on
    the head outline (rig.out_pts), so the outline runs on into them; the inner edge stays inside the cap (v > 0.66)."""
    import random

    def f(ch, P, z):
        R = ch.R
        rig = getattr(ch, 'head_rig', None)
        hair = col or getattr(rig, 'hair', None) or '#80522e'
        out = [(x / R, y / R) for x, y in getattr(rig, 'out_pts', None) or wobble_circle(0, 0, R, seed=0.7)]
        rnd = random.Random(seed)
        a0, a1 = 44.0, 136.0
        N = spikes * 2
        edge = []
        for i in range(N + 1):
            u = i / N
            a = math.radians(a0 + (a1 - a0) * u)
            r0 = _poly_r(out, a)
            if i in (0, N):
                edge.append((r0 * math.cos(a), r0 * math.sin(a)))
                continue
            if i % 2:          # tip: out past the outline, leaning with the sweep
                r = r0 + h * (0.45 + 0.55 * rnd.random()) * (0.65 if i in (1, N - 1) else 1.0)
                a += math.radians(sweep * 22 * (1 if rnd.random() < 0.75 else -1))
            else:              # notch between tufts, just outside the line
                r = r0 + 0.03 * rnd.random()
            edge.append((r * math.cos(a), r * math.sin(a)))
        inner_y = 0.74
        xa, xb = edge[-1][0], edge[0][0]
        inner = [(xa + (xb - xa) * k / 6, inner_y - 0.02 * math.sin(math.pi * k / 6)) for k in range(1, 6)]
        poly = [(x * R, y * R) for x, y in edge + inner]
        fill(f'{ch.name}_messy', poly, flat(hair), P, z)
        stroke(f'{ch.name}_messyO', [(x * R, y * R) for x, y in edge], 0.046 * R, flat(INK), P, z + LAYER)
        shine = '#%02x%02x%02x' % tuple(round(c + (255 - c) * 0.55) for c in (int(hair.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)))
        sh = [(0.80 * R * math.cos(math.radians(a)), 0.80 * R * math.sin(math.radians(a))) for a in range(104, 128, 4)]
        stroke(f'{ch.name}_messyS', sh, 0.035 * R, flat(shine), P, z + LAYER * 0.5)
    return f


def _hoodie(col, string='#f4efe6', aglet='#c9ccd3'):
    """Pullover hoodie: the hood bunched round the neck, two drawstrings with metal tips, a kangaroo pocket, ribbed hem."""
    def f(ch, P, z):
        bh, ink = ch.body_h, flat(INK)
        L = LAYER * 0.5
        dk, dk2 = _mixh(col, INK, 0.16), _mixh(col, INK, 0.32)
        top = bh - 0.03
        hwt = _hw_at(ch, top - 0.03)
        # hood roll: outer arc over the shoulders, inner U under the chin
        rx, cy = hwt * 1.02, top - 0.07
        outer = [(rx * math.cos(math.radians(a)), cy + 0.10 * math.sin(math.radians(a))) for a in range(180, -1, -12)]
        inner = [(0.50 * hwt * math.cos(math.radians(b)), top - 0.048 - 0.05 * math.sin(math.radians(b))) for b in range(0, 181, 15)]
        hood = outer + inner
        fill(f'{ch.name}_hood', hood, flat(dk), P, z)
        stroke(f'{ch.name}_hoodO', hood, 0.006, ink, P, z + 2 * L, closed=True)
        for s in (-1, 1):       # bunched folds
            stroke(f'{ch.name}_hoodF{s}', bezier2((s * rx * 0.62, top - 0.02), (s * rx * 0.72, top - 0.045), (s * rx * 0.66, top - 0.075), 8),
                   0.004, flat(dk2), P, z + L)
        # drawstrings with aglets
        for s in (-1, 1):
            pts = bezier2((s * 0.026, top - 0.092), (s * 0.034, top - 0.15), (s * 0.030, top - 0.205), 10)
            stroke(f'{ch.name}_strI{s}', pts, 0.012, ink, P, z + 3 * L)
            stroke(f'{ch.name}_str{s}', pts, 0.0065, flat(string), P, z + 4 * L)
            ax, ay = pts[-1]
            ag = [(ax - 0.0055, ay + 0.002), (ax + 0.0055, ay + 0.002), (ax + 0.0045, ay - 0.016), (ax - 0.0045, ay - 0.016)]
            fill(f'{ch.name}_aglet{s}', ag, flat(aglet), P, z + 5 * L)
            stroke(f'{ch.name}_agletO{s}', ag, 0.0035, ink, P, z + 6 * L, closed=True)
        # kangaroo pocket: straight top, curved side openings
        y0, y1 = bh * 0.07, bh * 0.37
        a, bb = _hw_at(ch, y1) * 0.52, _hw_at(ch, y0) * 0.70
        side = lambda s: [(s * (a + (bb - a) * (1 - math.cos(math.pi / 2 * k / 6))), y1 + (y0 - y1) * math.sin(math.pi / 2 * k / 6)) for k in range(7)]
        pk = [(-a, y1), (a, y1)] + side(1)[1:] + list(reversed(side(-1)))[:-1]
        fill(f'{ch.name}_pocket', pk, flat(_mixh(col, INK, 0.08)), P, z + L)
        stroke(f'{ch.name}_pocketO', pk, 0.0055, ink, P, z + 2 * L, closed=True)
        xs = [-a + 0.012 + i * 0.016 for i in range(int((2 * a - 0.024) / 0.016) + 1)]
        for i, x in enumerate(xs[:-1]):      # dashed stitch under the top edge
            stroke(f'{ch.name}_pkst{i}', [(x, y1 - 0.010), (x + 0.008, y1 - 0.010)], 0.0028, flat(dk2), P, z + 2 * L)
        # ribbed hem band
        hb0, hb1 = 0.004, 0.040
        ins = ch.ow * 0.55
        band = [(-(_hw_at(ch, hb0) - ins), hb0), (_hw_at(ch, hb0) - ins, hb0), (_hw_at(ch, hb1) - ins, hb1), (-(_hw_at(ch, hb1) - ins), hb1)]
        fill(f'{ch.name}_hem', band, flat(dk), P, z + L)
        stroke(f'{ch.name}_hemO', [band[3], band[2]], 0.0045, ink, P, z + 2 * L)
        w = _hw_at(ch, hb1) - ins
        for i in range(int(2 * w / 0.022)):
            x = -w + 0.011 + i * 0.022
            stroke(f'{ch.name}_rib{i}', [(x, hb0 + 0.006), (x, hb1 - 0.006)], 0.0025, flat(dk2), P, z + 2 * L)
    return f


def _hoodie_back(col, string='#f4efe6', aglet='#c9ccd3'):
    """Hoodie from behind: the hood hanging down the back as a pouch, centre seam, ribbed hem; no strings, no pocket."""
    def f(ch, P, z):
        bh, ink = ch.body_h, flat(INK)
        L = LAYER * 0.5
        dk, dk2 = _mixh(col, INK, 0.16), _mixh(col, INK, 0.32)
        top = bh - 0.03
        hwt = _hw_at(ch, top - 0.03)
        hood = catmull_pts([(-0.70 * hwt, top - 0.025), (0.0, top + 0.022), (0.70 * hwt, top - 0.025), (0.62 * hwt, bh * 0.70),
                            (0.30 * hwt, bh * 0.55), (0.0, bh * 0.52), (-0.30 * hwt, bh * 0.55), (-0.62 * hwt, bh * 0.70)], n=5, closed=True)
        fill(f'{ch.name}_bk_hood', hood, flat(dk), P, z)
        stroke(f'{ch.name}_bk_hoodO', hood, 0.006, ink, P, z + 2 * L, closed=True)
        stroke(f'{ch.name}_bk_hoodS', [(0.0, top + 0.012), (0.0, bh * 0.535)], 0.0035, flat(dk2), P, z + L)
        hb0, hb1 = 0.004, 0.040
        ins = ch.ow * 0.55
        band = [(-(_hw_at(ch, hb0) - ins), hb0), (_hw_at(ch, hb0) - ins, hb0), (_hw_at(ch, hb1) - ins, hb1), (-(_hw_at(ch, hb1) - ins), hb1)]
        fill(f'{ch.name}_bk_hem', band, flat(dk), P, z + L)
        stroke(f'{ch.name}_bk_hemO', [band[3], band[2]], 0.0045, ink, P, z + 2 * L)
    return f


_hoodie = _with_back(_hoodie, _hoodie_back)


def _tee(col, band='#ffffff', stripe=None):
    """T-shirt front: a ringer neck band (and an optional chest stripe)."""
    def f(ch, P, z):
        bh, ink = ch.body_h, flat(INK)
        top = bh - 0.03
        nb = [(0.075 * math.cos(math.radians(a)), top + 0.004 - 0.045 * math.sin(math.radians(a))) for a in range(0, 181, 15)]
        nb_in = [(0.052 * math.cos(math.radians(a)), top + 0.004 - 0.026 * math.sin(math.radians(a))) for a in range(180, -1, -15)]
        fill(f'{ch.name}_neckband', nb + nb_in, flat(band), P, z)
        stroke(f'{ch.name}_neckbandO', nb, 0.005, ink, P, z + LAYER)
        if stripe:
            y0, y1 = bh * 0.46, bh * 0.56
            ins = ch.ow * 0.55
            st = [(-(_hw_at(ch, y0) - ins), y0), (_hw_at(ch, y0) - ins, y0), (_hw_at(ch, y1) - ins, y1), (-(_hw_at(ch, y1) - ins), y1)]
            fill(f'{ch.name}_tstripe', st, flat(stripe), P, z + LAYER * 0.5)
    return f


def _tee_back(col, band='#ffffff', stripe=None):
    def f(ch, P, z):
        _collar_back(ch, P, z, band, cw=0.07, h=0.020)
        if stripe:
            bh = ch.body_h
            y0, y1 = bh * 0.46, bh * 0.56
            ins = ch.ow * 0.55
            st = [(-(_hw_at(ch, y0) - ins), y0), (_hw_at(ch, y0) - ins, y0), (_hw_at(ch, y1) - ins, y1), (-(_hw_at(ch, y1) - ins), y1)]
            fill(f'{ch.name}_bk_tstripe', st, flat(stripe), P, z + LAYER * 0.5)
    return f


_tee = _with_back(_tee, _tee_back)


def _sneakers(upper='#f3f2ec', stripe='#e2452f', sole='#ffffff'):
    """post_decor: a sneaker on each foot. The leg is an animated curve, so each shoe rides its end with a Follow Path
    constraint (fixed at the toe end); it takes the card's facing and scale from the curve, so walks, sits and back views
    carry it. Shoes are drawn flat (unlit) like the ink limbs."""
    def f(ch):
        import props
        for side in (-1, 1):
            leg = ch.legs[side]
            leg.data.use_path = True
            s = side
            X = lambda x: s * x
            D = props.Draw()
            body = [(X(-0.082), -0.002), (X(0.010), -0.002), (X(0.020), 0.008), (X(0.014), 0.020), (X(-0.020), 0.030),
                    (X(-0.048), 0.040), (X(-0.072), 0.040), (X(-0.086), 0.026)]
            D.fill(body, upper, 0.0)
            D.fill([(X(-0.086), -0.004), (X(0.022), -0.004), (X(0.022), 0.008), (X(-0.088), 0.008)], sole, LAYER * 0.25)
            D.stroke([(X(-0.062), 0.010), (X(-0.026), 0.026)], 0.006, stripe, LAYER * 0.5)
            D.stroke([(X(-0.050), 0.010), (X(-0.016), 0.022)], 0.006, stripe, LAYER * 0.5)
            D.stroke(body, 0.006, INK, LAYER * 0.75, closed=True)
            D.stroke([(X(-0.086), 0.008), (X(0.020), 0.008)], 0.004, INK, LAYER * 0.75)
            # the constraints sit on a pivot empty and the shoe is its child, so poses.py can key the shoe's own scale.x
            # to -1 (a sit with both feet toward one side mirrors the far leg's shoe so its toe points forward too)
            piv = bpy.data.objects.new(f'{ch.name}_sneakerpiv{side}', None)
            bpy.context.scene.collection.objects.link(piv)
            piv.location = (0, 0, LAYER * 0.5)
            sh = D.build(f'{ch.name}_sneaker{side}', piv)
            c = piv.constraints.new('FOLLOW_PATH')
            c.target = leg
            c.use_fixed_location = True
            c.offset_factor = 1.0
            c.use_curve_follow = False
            for kind in ('COPY_ROTATION', 'COPY_SCALE'):          # the leg's facing + the actor's scale
                cc = piv.constraints.new(kind)
                cc.target = leg
            tag = sh.constraints.new('COPY_LOCATION')            # no effect (influence 0): marks the shoe as the
            tag.name, tag.target, tag.influence = 'owner_tag', leg, 0.0   # actor's own part for the checks.py clash test
            for prop in ('hide_render', 'hide_viewport'):         # hide with the card (dress show/hide keys the card's parts)
                fc = sh.driver_add(prop)
                fc.driver.type = 'AVERAGE'
                v = fc.driver.variables.new()
                v.type = 'SINGLE_PROP'
                v.targets[0].id = leg
                v.targets[0].data_path = prop
            ch.sneakers = getattr(ch, 'sneakers', []) + [sh]
            ch.sneaker_by_side = {**getattr(ch, 'sneaker_by_side', {}), side: sh}
    return f


def _cat_body(fur='#f2913a', chest='#fbe3c4', stripe='#c8621c'):
    """Sitting cat: cream bib, two front legs with white paws, haunch lines and hind paws, tabby stripes on the flanks."""
    def f(ch, P, z):
        bh, ink = ch.body_h, flat(INK)
        L = LAYER * 0.5
        bib = catmull_pts([(0.0, bh - 0.035), (0.055, bh * 0.72), (0.06, bh * 0.45), (0.0, bh * 0.30), (-0.06, bh * 0.45), (-0.055, bh * 0.72)], n=5, closed=True)
        fill(f'{ch.name}_bib', bib, flat(chest), P, z)
        for s in (-1, 1):
            # haunch line + hind paw (behind the front legs)
            stroke(f'{ch.name}_haunch{s}', bezier2((s * 0.095, bh * 0.46), (s * 0.150, bh * 0.20), (s * 0.085, 0.0), 12), 0.006, ink, P, z + L)
            hp = ellipse(s * 0.105, -0.004, 0.034, 0.016, 16)
            fill(f'{ch.name}_hpaw{s}', hp, flat(chest), P, z + L)
            stroke(f'{ch.name}_hpawO{s}', hp, 0.005, ink, P, z + 2 * L, closed=True)
            for k, yy in enumerate((0.58, 0.70, 0.44)):        # flank stripes
                stroke(f'{ch.name}_tab{s}{k}', bezier2((s * (_hw_at(ch, bh * yy) - 0.004), bh * yy + 0.012), (s * (_hw_at(ch, bh * yy) - 0.03), bh * yy),
                                                       (s * (_hw_at(ch, bh * yy) - 0.045), bh * yy - 0.018), 6), 0.009, flat(stripe), P, z + L)
            # front leg: a rounded bar from the chest to the floor, white paw
            x = s * 0.034
            leg = [(x - 0.021, bh * 0.52), (x + 0.021, bh * 0.52), (x + 0.022, 0.012)] + ellipse(x, 0.010, 0.023, 0.014, 12, 0, -math.pi)[1:-1] + [(x - 0.022, 0.012)]
            fill(f'{ch.name}_fleg{s}', leg, flat(fur), P, z + 3 * L)
            paw = ellipse(x, 0.004, 0.025, 0.017, 16)
            fill(f'{ch.name}_fpaw{s}', paw, flat(chest), P, z + 4 * L)
            stroke(f'{ch.name}_flegO{s}', leg[1:] + leg[:1], 0.0055, ink, P, z + 5 * L)
            stroke(f'{ch.name}_fpawO{s}', paw, 0.0055, ink, P, z + 5 * L, closed=True)
            for tx in (-0.008, 0.008):
                stroke(f'{ch.name}_toe{s}{tx}', [(x + tx, 0.0), (x + tx, 0.010)], 0.003, ink, P, z + 6 * L)
    return f


def _cat_ears(fur='#f2913a', inner='#ff9fb0'):
    def f(ch, P, z):
        R, ink = ch.R, flat(INK)
        for s in (-1, 1):
            ear = [(s * 0.40 * R, 0.82 * R), (s * 0.86 * R, 1.42 * R), (s * 0.97 * R, 0.36 * R)]
            fill(f'{ch.name}_ear{s}', ear, flat(fur), P, z)
            stroke(f'{ch.name}_earO{s}', ear, ch.ow * 1.05, ink, P, z + LAYER * 0.25, closed=True)
            inn = [(s * 0.52 * R, 0.82 * R), (s * 0.83 * R, 1.24 * R), (s * 0.88 * R, 0.55 * R)]
            fill(f'{ch.name}_earI{s}', inn, flat(inner), P, z + LAYER * 0.5)
    return f


def _cat_muzzle(chest='#fbe3c4', stripe='#c8621c'):
    """head_decor (under the head outline): cream muzzle and forehead stripes."""
    def f(ch, P, z):
        R = ch.R
        fill(f'{ch.name}_muzzle', ellipse(0, -0.36 * R, 0.46 * R, 0.30 * R, 28), flat(chest), P, z)
        for k, x in enumerate((-0.16, 0.0, 0.16)):
            stroke(f'{ch.name}_fstripe{k}', [(x * R, 0.93 * R), (x * 0.8 * R, 0.66 * R)], 0.07 * R, flat(stripe), P, z)
    return f


def _cat_face(fur='#f2913a', iris='#c7e35a', nose='#ff8fa3'):
    """head_top: wide-awake round eyes (huge dilated pupils, two catchlights), pink nose, w mouth, whiskers, cheek fluff."""
    def f(ch, P, z):
        R, ink = ch.R, flat(INK)
        L = LAYER * 0.5
        for s in (-1, 1):
            fl = [(s * 0.80 * R, 0.10 * R), (s * 1.16 * R, -0.05 * R), (s * 0.98 * R, -0.18 * R), (s * 1.12 * R, -0.34 * R), (s * 0.86 * R, -0.42 * R), (s * 0.70 * R, -0.20 * R)]
            fill(f'{ch.name}_fluff{s}', fl, flat(fur), P, z)
            stroke(f'{ch.name}_fluffO{s}', fl[:5], ch.ow * 0.95, ink, P, z + L)
            cx, cy = s * 0.38 * R, 0.10 * R
            e = ellipse(cx, cy, 0.27 * R, 0.30 * R, 32)
            fill(f'{ch.name}_ceye{s}', e, flat(iris), P, z + 2 * L)
            fill(f'{ch.name}_cpup{s}', ellipse(cx + s * 0.02 * R, cy - 0.01 * R, 0.17 * R, 0.24 * R, 28), ink, P, z + 3 * L)
            fill(f'{ch.name}_cspk{s}', ellipse(cx - 0.07 * R, cy + 0.10 * R, 0.06 * R, 0.065 * R, 14), flat('#ffffff'), P, z + 4 * L)
            fill(f'{ch.name}_cspk2{s}', ellipse(cx + 0.06 * R, cy - 0.10 * R, 0.028 * R, 0.03 * R, 10), flat('#ffffff'), P, z + 4 * L)
            stroke(f'{ch.name}_ceyeO{s}', e, 0.05 * R, ink, P, z + 4 * L, closed=True)
            for k, (yy, ye) in enumerate(((-0.26, -0.14), (-0.33, -0.33), (-0.40, -0.52))):
                stroke(f'{ch.name}_whisk{s}{k}', [(s * 0.40 * R, yy * R), (s * 1.30 * R, ye * R)], 0.016 * R, ink, P, z + 4 * L)
        ns = [(-0.09 * R, -0.18 * R), (0.09 * R, -0.18 * R), (0.0, -0.28 * R)]
        fill(f'{ch.name}_cnose', ns, flat(nose), P, z + 2 * L)
        stroke(f'{ch.name}_cnoseO', ns, 0.03 * R, ink, P, z + 3 * L, closed=True)
        stroke(f'{ch.name}_cmouth', [(-0.20 * R, -0.36 * R), (-0.10 * R, -0.42 * R), (0.0, -0.33 * R), (0.10 * R, -0.42 * R), (0.20 * R, -0.36 * R)],
               0.035 * R, ink, P, z + 3 * L)
        stroke(f'{ch.name}_cmouthV', [(0.0, -0.28 * R), (0.0, -0.33 * R)], 0.03 * R, ink, P, z + 3 * L)
    return f


def _cat_rig(fur='#f2913a', tip='#fbe3c4', stripe='#c8621c'):
    """post_decor: hide the human limbs (front legs are drawn), add the tail with a slow idle swish (frame driver)."""
    def f(ch):
        for o in list(ch.arms.values()) + list(ch.legs.values()):
            o.hide_render = o.hide_viewport = True
            o.visible_shadow = False
        for h in ch.hands.values():
            for c in h.children:
                c.hide_render = c.hide_viewport = True
                c.visible_shadow = False
        piv = bpy.data.objects.new(f'{ch.name}_tailpiv', None)
        bpy.context.scene.collection.objects.link(piv)
        piv.parent = ch.body
        piv.location = (0.10, -0.012, -LAYER * 1.0)
        fc = piv.driver_add('rotation_euler', 2)
        fc.driver.type = 'SCRIPTED'
        fc.driver.expression = '0.10*sin(frame*0.13)+0.04*sin(frame*0.31)'
        from cutout import limb
        pts = [(0.0, 0.0), (0.10, 0.0), (0.17, 0.06), (0.16, 0.16), (0.12, 0.21)]
        limb(f'{ch.name}_tailO', pts, 0.050, piv, z=0.0, col=INK)
        limb(f'{ch.name}_tail', pts, 0.036, piv, z=LAYER * 4, col=fur)
        for k, (a, b) in enumerate((((0.165, 0.10), (0.188, 0.115)), ((0.158, 0.16), (0.180, 0.170)))):
            stroke(f'{ch.name}_tailS{k}', [(a[0] - 0.024, a[1] - 0.012), b], 0.008, flat(stripe), piv, LAYER * 9)
        fill(f'{ch.name}_tailT', ellipse(0.122, 0.205, 0.019, 0.022, 14), flat(tip), piv, LAYER * 9)
        ch.cat_tail = piv
    return f


def _casual_looks():
    def you(col, spikes_seed, hair_h=0.20):
        return dict(head_r=0.21, leg_len=0.78, body_w=0.34, body_h=0.47, body_top=0.88, hip_x=0.05, limb_w=0.019,
                    outline_w=0.014, seed=1.9, body_mat=flat(col), torso_decor=[_hoodie(col)],
                    head_top=[_messy_hair(spikes=6, seed=spikes_seed, h=hair_h)], post_decor=[_sneakers()],
                    eyes='dot', brows='flat', mouth='smile')
    L = {
        'hoodie_mustard': you('#e9a91c', 3.0),
        'hoodie_tomato': you('#e2452f', 5.0),
        'hoodie_green': you('#2f9e57', 7.0, 0.17),
        'hoodie_teal': you('#16a3a3', 11.0, 0.23),
        # the small smug beanie guy (no antenna, no alien head: a small human guy in orange and white)
        'beanie_guy_a': dict(head_r=0.23, leg_len=0.50, body_w=0.32, body_h=0.36, body_top=0.80, hip_x=0.05, limb_w=0.020,
                           outline_w=0.015, seed=3.3, body_mat=flat('#ff5a1f'), torso_decor=[_tee('#ff5a1f', '#ffffff', stripe='#ffffff')],
                           post_decor=[_sneakers('#ffffff', '#ff5a1f')], eyes='smug', brows='smug', mouth='smirk'),
        'beanie_guy_b': dict(head_r=0.23, leg_len=0.50, body_w=0.32, body_h=0.36, body_top=0.80, hip_x=0.05, limb_w=0.020,
                           outline_w=0.015, seed=4.1, body_mat=flat('#fbfaf6'), torso_decor=[_tee('#fbfaf6', '#ff5a1f')],
                           head_top=[_beanie('#ff5a1f', '#ffffff')], post_decor=[_sneakers('#ff5a1f', '#ffffff', '#ffffff')],
                           eyes='smug', brows='smug', mouth='smirk'),
        # the cat: round-faced animal card (never pebble), wide-awake eyes, no blinks, tail swish
        'cat': dict(head_r=0.115, leg_len=0.035, body_w=0.27, body_h=0.25, body_top=0.60, hip_x=0.04, limb_w=0.012,
                    outline_w=0.010, seed=2.4, body_mat=flat('#f2913a'), skin='#f2913a', skin_shade='#d97a28',
                    torso_decor=[_cat_body()], hair_back=[_cat_ears()], head_decor=[_cat_muzzle()], head_top=[_cat_face()],
                    post_decor=[_cat_rig()], hand_dots=False, eyes='none', brows='none', mouth='none',
                    face_style='round', blink=False, max_tilt=35.0),
    }
    L['hoodie'] = L['hoodie_tomato']        # cast pick
    L['beanie_guy'] = L['beanie_guy_a']
    return L


CASUAL_LOOKS = ('hoodie', 'hoodie_mustard', 'hoodie_tomato', 'hoodie_green', 'hoodie_teal',
             'beanie_guy', 'beanie_guy_a', 'beanie_guy_b', 'cat')


def look_spec(look):
    if look in UNIFORM_LOOKS:
        return _uniform_looks()[look]
    if look in CASUAL_LOOKS:
        return dict(_casual_looks()[look])
    L = {
        # hero: the ship's cook — red beanie, sea-blue stripes, white apron. calm, smug, unflappable.
        'cook': dict(head_r=0.21, leg_len=0.74, body_w=0.29, body_h=0.44, body_top=0.80, hip_x=0.05, limb_w=0.020,
                     outline_w=0.014, seed=0.9, body_mat=striped('#f6f4ee', '#2a6fb5', scale=22, angle=0.0, width=0.45, name='cook_stripes'),
                     torso_decor=[_apron], head_decor=[_sidehair('#6b4126')], head_top=[_beanie('#d8402f', '#f0e6d2')],
                     eyes='smug', brows='flat', mouth='smirk'),
        # merchant captain — bottle-green coat, gold buttons, ginger beard, black tricorn
        'captain': dict(head_r=0.22, leg_len=0.80, body_w=0.34, body_h=0.50, body_top=0.82, hip_x=0.06, limb_w=0.022,
                        outline_w=0.015, seed=2.1, body_mat=flat('#1f6b4f'), torso_decor=[_coat('#1f6b4f', '#e8d9b0')],
                        head_decor=[_beard('#c8642a')], head_top=[_tricorn('#1d1d26', '#f2c12e')],
                        eyes='angry', brows='angry', mouth='gritted'),
        # pirates
        'pirate1': dict(head_r=0.20, leg_len=0.70, body_w=0.31, body_h=0.44, body_top=0.85, hip_x=0.05, limb_w=0.020,
                        outline_w=0.014, seed=3.3, body_mat=flat('#7a3fa0'), torso_decor=[_vest('#2b1b14')],
                        head_decor=[_eyepatch, _earring], head_top=[_bandana('#202027', '#e9e9e9', 1)],
                        eyes='happy', brows='raised', mouth='grin', skin='#f3efe9'),
        'pirate2': dict(head_r=0.19, leg_len=0.76, body_w=0.27, body_h=0.42, body_top=0.80, hip_x=0.05, limb_w=0.019,
                        outline_w=0.014, seed=4.7, body_mat=striped('#e8e2d0', '#b23a2e', scale=20, angle=0.0, width=0.5, name='p2_stripes'),
                        head_decor=[_sidehair('#2a1a12')], head_top=[_bandana('#2f8f6a', '#f6e27a', -1)],
                        eyes='smug', brows='angry', mouth='grin'),
        'pirate3': dict(head_r=0.20, leg_len=0.66, body_w=0.34, body_h=0.46, body_top=0.86, hip_x=0.06, limb_w=0.021,
                        outline_w=0.014, seed=5.5, body_mat=flat('#c46a1f'), torso_decor=[_vest('#3a2a5a')],
                        head_decor=[_beard('#2a1a12')], head_top=[_bandana('#b8222c', '#ffffff', 1)],
                        eyes='dot', brows='angry', mouth='grin'),
        'sailor': dict(head_r=0.20, leg_len=0.76, body_w=0.28, body_h=0.42, body_top=0.80, hip_x=0.05, limb_w=0.019,
                       outline_w=0.014, seed=6.1, body_mat=flat('#f4f2ee'), torso_decor=[_neckerchief('#2f5fb0')],
                       head_decor=[_sidehair('#d9a441')], head_top=[_sailor_cap('#ffffff')],
                       eyes='dot', brows='worried', mouth='flat'),
        'sailor2': dict(head_r=0.19, leg_len=0.72, body_w=0.30, body_h=0.43, body_top=0.82, hip_x=0.05, limb_w=0.019,
                        outline_w=0.014, seed=7.4, body_mat=flat('#3f78c8'), torso_decor=[_neckerchief('#e8c33a')],
                        head_decor=[_sidehair('#3b2416')], head_top=[_sailor_cap('#f4f2ee')],
                        eyes='dot', brows='worried', mouth='flat'),
        # ---- office looks
        # hero: the young engineer -- yellow hard hat, orange hi-vis vest over a blue shirt. friendly.
        'engineer': dict(head_r=0.20, leg_len=0.76, body_w=0.28, body_h=0.43, body_top=0.82, hip_x=0.05, limb_w=0.019,
                         outline_w=0.014, seed=1.3, body_mat=flat('#3f7fd0'), torso_decor=[_hivis()],
                         head_decor=[_tufts('#7a4a26')], head_top=[_hardhat()],
                         eyes='dot', brows='flat', mouth='smile'),
        # the boss -- stout, bald dome with grey puffs, navy pinstripes, red tie, gold watch (+ chain). blowhard.
        'boss': dict(head_r=0.235, leg_len=0.58, body_w=0.44, body_h=0.50, body_top=0.90, hip_x=0.07, limb_w=0.022,
                     outline_w=0.015, seed=4.2,
                     body_mat=striped('#1f2c57', '#7f90c4', scale=34, angle=math.pi / 2, width=0.10, name='boss_pinstripe'),
                     torso_decor=[_suit('#141c3c', tie='#d0342c', tie_w=1.25, chain='#f2c12e', v_w=0.085)],
                     head_decor=[_boss_face], head_top=[_grey_puffs()], post_decor=[_watch(-1)],
                     eyes='dot', brows='raised', mouth='grin'),
        # the rival -- slim, slick black hair, pencil moustache, sharp purple suit with black peaked lapels. smug.
        'rival': dict(head_r=0.20, leg_len=0.86, body_w=0.25, body_h=0.45, body_top=0.95, hip_x=0.045, limb_w=0.017,
                      outline_w=0.013, seed=6.6, body_mat=flat('#52298a'),
                      torso_decor=[_suit('#121018', shirt='#1b1924', tie='#d92a7e', tie_w=0.6, square='#d92a7e',
                                         buttons='#121018', peak=True, v_depth=0.38, v_w=0.06)],
                      head_decor=[_moustache()], head_top=[_slick_hair()],
                      eyes='smug', brows='raised', mouth='smirk'),
        # diners (smart casual): red dress + long brown hair / camel blazer + glasses / teal polka-dot dress + blonde
        # bun / maroon blazer + bow tie + black curls
        'diner1': dict(head_r=0.195, leg_len=0.74, body_w=0.27, body_h=0.44, body_top=0.74, hip_x=0.045, limb_w=0.017,
                       outline_w=0.013, seed=2.2, body_mat=flat('#d3324c'),
                       torso_decor=[_dress(pearls=True, belt='#f2c12e')], hair_back=[_long_hair('#5a3420')],
                       head_decor=[_earrings()], head_top=[_fringe('#5a3420', part=0.30)],
                       eyes='happy', brows='flat', mouth='smile'),
        'diner2': dict(head_r=0.20, leg_len=0.78, body_w=0.31, body_h=0.45, body_top=0.85, hip_x=0.05, limb_w=0.019,
                       outline_w=0.014, seed=3.9, body_mat=flat('#c8935a'),
                       torso_decor=[_open_shirt('#a9cdf0', '#a8743f')],
                       head_decor=[_glasses()], head_top=[_fringe('#c8642a', part=-0.25, low=0.45)],
                       eyes='dot', brows='raised', mouth='grin'),
        'diner3': dict(head_r=0.19, leg_len=0.72, body_w=0.28, body_h=0.43, body_top=0.76, hip_x=0.045, limb_w=0.017,
                       outline_w=0.013, seed=5.1, body_mat=flat('#1f9e98'),
                       torso_decor=[_dress(dots='#f4fbfa', belt=None)],
                       head_decor=[], head_top=[_bun('#e9c25a'), _fringe('#e9c25a', part=0.0, low=0.50)],
                       eyes='dot', brows='flat', mouth='smile'),
        'diner4': dict(head_r=0.205, leg_len=0.76, body_w=0.32, body_h=0.46, body_top=0.86, hip_x=0.05, limb_w=0.019,
                       outline_w=0.014, seed=7.7, body_mat=flat('#7d2236'),
                       torso_decor=[_open_shirt('#f6f4ee', '#5e1828', bow='#1b1b22')],
                       head_decor=[], head_top=[_curls('#1e1a1c')],
                       eyes='happy', brows='raised', mouth='grin'),
    }
    # ---- the rival in a magenta hard hat
    L['rival_hat'] = dict(L['rival'], head_top=[_hardhat('#c2187a', '#8a0f55', '#ff9fd2')])
    # control-room staff (crowd at the window)
    L['staff1'] = dict(L['engineer'], seed=7.1, body_mat=flat('#f4f1e6'), torso_decor=[_suit('#f4f1e6', shirt='#f4f1e6', tie='#1f3f8a', tie_w=0.7, buttons='#f4f1e6')], head_top=[], head_decor=[_tufts('#2a1a12')])
    L['staff2'] = dict(L['engineer'], seed=8.4, body_mat=flat('#a9c8e8'), torso_decor=[_suit('#a9c8e8', shirt='#a9c8e8', tie='#8a1f1f', tie_w=0.7, buttons='#a9c8e8')], head_top=[], head_decor=[_tufts('#c8642a')])
    L['staff3'] = dict(L['diner2'], seed=9.2)
    return dict(L[look])


OFFICE_LOOKS = ('engineer', 'boss', 'rival', 'diner1', 'diner2', 'diner3', 'diner4')


# ------------------------------------------------------------------ actor wrapper

class Actor:
    def __init__(self, ctx, aid, cast, spec_in):
        look = cast.get('look', aid)
        self.ctx, self.id = ctx, aid
        spec = look_spec(look)
        style = cast.get('face_style', spec.get('face_style', ctx.plan.get('face_style', 'round')))   # a look may force one (cat)
        mt = (spec_in or {}).get('max_tilt', cast.get('max_tilt'))
        if mt is not None:                            # 90 = the card may lie flat for a top-down camera (lying in bed)
            spec['max_tilt'] = float(mt)
        self.blink = (spec_in or {}).get('blink', cast.get('blink', spec.get('blink', True)))
        self.no_blink = []
        if style == 'pebble':                       # opt-in pebble face
            from pebble import rig as pebble_rig
            spec = pebble_rig.setup(ctx, aid, cast, spec_in, spec)
        elif style != 'round':                        # opt-in generated heads (engine/seeded)
            from seeded import rig as seeded_rig
            if seeded_rig.style_of(ctx, cast) == 'seeded':
                spec = seeded_rig.setup(ctx, aid, cast, spec_in, spec)
        self.ch = Cutout(aid, spec, ctx.cam)
        ch = self.ch
        for fn in ch.spec.get('post_decor', []):     # parts that ride the hands (e.g. the boss's gold watch)
            fn(ch)
        at = spec_in.get('at')
        if at:
            ch.root.parent = ctx.anchors[at]
        ch.root.location = spec_in.get('offset', [0, 0, 0])
        s = cast.get('scale', 1.0) * spec_in.get('scale', 1.0)
        ch.root.scale = (s, s, s)
        self.base_loc = Vector(ch.root.location)
        self.body_busy = []   # (t0, t1) where an action drives the body
        self.arm_busy = {-1: [], 1: []}
        self.leg_busy = []
        self.mouth_busy = []
        self.face0 = self._parse(spec_in.get('face')) or (ch.spec.get('eyes'), ch.spec.get('brows'), ch.spec.get('mouth'))
        if hasattr(getattr(ch, 'head_rig', None), 'face_extras'):
            ch.head_rig.face_extras(spec_in.get('face'), None)
        self.face_now = list(self.face0)
        self.face_log = [(-1e9, tuple(self.face0))]
        ch.set_face(*self.face0, frame=F(ctx.t0) - 20)
        self.shoulder = (ch.body_w * 0.42, ch.body_h * 0.62)
        self.arm_len = 0.36 * ch.body_h / 0.44
        bags0 = (spec_in or {}).get('bags', cast.get('bags'))
        if bags0:
            eye_bags(ctx, self, ctx.t0 - 1.0, bags0, ease=0)
        self.stare_log = [(-1e9, spec_in.get('face') in STARE_FACES)]    # stare faces (sleepless) never blink

    # geometry helpers in card space
    def _clear_of_head(self, ang, reach):
        """Lowers a raised arm until it no longer disappears behind the head (arms are layered behind the head)."""
        if not 30.0 < ang <= 100.0:
            return ang
        ch, L = self.ch, self.arm_len * reach
        sx, sy = self.shoulder
        hx, hy = -sx, ch.body_h - 0.05 + ch.R * 0.92 - sy      # head centre, relative to this shoulder (mirrored)
        need = ch.R * 1.2
        while ang > 30.0:
            a = math.radians(ang)
            dx, dy = math.cos(a), math.sin(a)
            u = max(0.0, min(L, hx * dx + hy * dy))            # nearest point on the arm to the head centre
            if math.hypot(hx - u * dx, hy - u * dy) >= need:
                break
            ang -= 2.0
        return ang

    def arm_pts(self, side, ang, reach=1.0, bend=0.22, clear=True):
        """clear=False: the arm may go behind the head, for a hand that must be overhead (holding a rope)."""
        if clear:
            ang = self._clear_of_head(ang, reach)
        sx, sy = side * self.shoulder[0], self.shoulder[1]
        L = self.arm_len * reach
        a = math.radians(ang)
        hx, hy = sx + side * L * math.cos(a), sy + L * math.sin(a)
        # The two arms are exact mirrors. Raised arms: elbow down and out. Hanging arms: elbow out, never into the body
        # (it used to bow inward on the screen-right arm). The sideways bow fades through zero around -35 deg, so an
        # arm swinging between the two has no jump. Only the elbow depends on this; the hand position does not.
        nx, ny = math.sin(a), -math.cos(a)
        out = max(-1.0, min(1.0, (ang + 35.0) / 25.0))
        mx, my = (sx + hx) / 2 + side * nx * out * bend * L, (sy + hy) / 2 + ny * bend * L
        return [(sx, sy), (mx, my), (hx, hy)]

    def key_arm(self, side, ang, t, reach=1.0, bend=0.22, clear=True):
        self.ch.arm(side, self.arm_pts(side, ang, reach, bend, clear), F(t))

    def rest_arm(self, side, t):
        self.ch.arm(side, self.ch.arm_rest(side), F(t))

    def _parse(self, f):
        rig = getattr(self.ch, 'head_rig', None)
        return rig.parse_face(f) if hasattr(rig, 'parse_face') else parse_face(f)    # pebble adds its own presets

    def face(self, f, t):
        self.stare_log = sorted(getattr(self, 'stare_log', []) + [(t, f in STARE_FACES)], key=lambda x: x[0])
        p = self._parse(f)
        if hasattr(getattr(self.ch, 'head_rig', None), 'face_extras'):
            self.ch.head_rig.face_extras(f, F(t))
        if p:
            self.ch.set_face(*p, frame=F(t))
            self.face_now = list(p)
            self.face_log.append((t, tuple(p)))
            self.face_log.sort(key=lambda x: x[0])

    def face_at(self, t):
        cur = self.face_log[0][1]
        for tt, f in self.face_log:
            if tt <= t + 1e-6:
                cur = f
        return cur

    def mouth(self, m, t):
        self.ch.set_face(None, None, m, F(t))


def _busy(lst, t):
    return any(a - 1e-6 <= t <= b + 1e-6 for a, b in lst)


# ------------------------------------------------------------------ actions

def _flap(A, t0, t1, words, shout=False):
    if getattr(A.ch, 'head_rig', None):
        return A.ch.head_rig.flap(A, t0, t1, words, shout)
    seq = ['grin', 'o', 'smile', 'o', 'grin', 'flat'] if shout else ['o', 'smile', 'o', 'flat', 'grin', 'o']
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


def act(ctx, A, b, t1):
    """Apply one beat to actor A from b['t'] until t1."""
    t0 = b['t']
    do = b.get('do', 'idle')
    side = {'r': 1, 'l': -1, 1: 1, -1: -1}.get(b.get('side', 'r'), 1)
    ch = A.ch
    if getattr(ch, 'head_rig', None):
        ch.head_rig.beat(b, t0, t1)        # generated heads: gaze + laugh windows
    if 'face' in b:
        A.face(b['face'], t0)
    if 'bags' in b:
        eye_bags(ctx, A, t0, b['bags'])
    if b.get('jolt'):
        # startle: a quick hop + stretch over the current pose (sitting keeps its seat base via poses.key_body), 0.4 s
        j = 0.04 if b['jolt'] is True else float(b['jolt'])
        for tt, dy, sy in ((t0, 0.0, 1.0), (t0 + 0.07, j, 1.05), (t0 + 0.2, -0.3 * j, 0.98), (t0 + 0.4, 0.0, 1.0)):
            ch.key_body(F(tt), dy=dy, sx=1.0 + (1.0 - sy) * 0.5, sy=sy)
        A.body_busy.append((t0, t0 + 0.4))
    if b.get('blink') is False:
        A.no_blink.append((t0, t1))
    say = b.get('say')
    if do in ('talk', 'yell') or say:
        st0, st1 = (say if say else (t0, t1))
        _flap(A, st0, st1, ctx.words, shout=(do == 'yell'))
        A.mouth_busy.append((st0, st1))
    if do == 'idle' or do == 'talk':
        return
    if do == 'hold' and b.get('side') == 'mouth':
        _hold_mouth(ctx, A, b, t0, t1)
        return
    import poses
    if poses.handle(ctx, A, b, t0, t1, side):
        return
    if do in _EXTRA_ACTIONS:
        _EXTRA_ACTIONS[do](ctx, A, b, t0, t1, side)
        return
    if do == 'yell':
        A.key_arm(1, 60, t0 + 0.05, 0.95); A.key_arm(-1, 60, t0 + 0.05, 0.95)
        for k, tt in enumerate(_steps(t0, t1, 0.18)):
            ch.key_body(F(tt), dy=0.02 * (k % 2), rot=0.05 * (1 if k % 2 else -1))
            A.key_arm(1, 55 + 15 * (k % 2), tt, 0.95); A.key_arm(-1, 55 + 15 * ((k + 1) % 2), tt, 0.95)
        A.body_busy.append((t0, t1)); A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1))
    elif do == 'point':
        ang = b.get('ang', 60)
        A.key_arm(side, -70, t0 - 0.08)
        A.key_arm(side, ang + 8, t0 + 0.10, 1.15, 0.05)
        A.key_arm(side, ang, t0 + 0.2, 1.15, 0.05)
        A.key_arm(side, ang, t1, 1.15, 0.05)
        A.arm_busy[side].append((t0, t1))
    elif do == 'grab':      # reach to the side toward the target's collar, shake them
        ang, reach = 25, b.get('reach', 1.25)
        tch = ctx.actors.get(b.get('target'))
        if tch is not None and 'reach' not in b:     # aim the hand at the target's collar (card space)
            s_me = ch.root.scale.z
            d = (Vector(tch.root.matrix_world.translation) - Vector(ch.root.matrix_world.translation)).length / s_me
            collar_y = (tch.hip_y + tch.body_h * 0.9) * tch.root.scale.z / s_me - ch.hip_y
            dx = max(0.05, d - tch.body_w * 0.35 - A.shoulder[0])
            dy = collar_y - A.shoulder[1]
            ang = math.degrees(math.atan2(dy, dx))
            reach = min(3.0, math.hypot(dx, dy) / A.arm_len)
        A.key_arm(side, -20, t0 - 0.06, 0.9)
        A.key_arm(side, ang, t0 + 0.10, reach, 0.05)
        A.key_arm(-side, 50, t0 + 0.10, 0.9)
        for k, tt in enumerate(_steps(t0 + 0.1, t1, 0.14)):
            A.key_arm(side, ang + 4 * (k % 2), tt, reach, 0.05)
            ch.key_body(F(tt), dy=0.0, rot=-side * (0.10 + 0.04 * (k % 2)))
        A.arm_busy[side].append((t0, t1)); A.arm_busy[-side].append((t0, t1)); A.body_busy.append((t0, t1))
        tgt = ctx.actors.get(b.get('target'))
        if tgt is not None:
            tgt_A = ctx._actor_objs[b['target']]
            for k, tt in enumerate(_steps(t0 + 0.1, t1, 0.14)):
                tgt.key_body(F(tt), dy=0.10 + 0.02 * (k % 2), rot=side * 0.06 * (1 if k % 2 else -1))
            tgt.key_body(F(t1 + 0.15), 0, 0)
            tgt_A.body_busy.append((t0, t1 + 0.15))
    elif do == 'pour' and b.get('into') == 'sea':
        jug = _prop(ctx, A, 'jug', side, b, t=t0, cork=False)      # a pouring jug is open (no cork)
        _pour_sea(ctx, A, b, t0, t1, side, jug)
    elif do == 'pour':
        import props
        jug = _prop(ctx, A, 'jug', side, b, t=t0, cork=False)
        A.key_arm(side, -25, t0, 0.95, 0.15)
        A.key_arm(side, -25, t1, 0.95, 0.15)
        A.key_arm(-side, 20, t0, 0.8, 0.3); A.key_arm(-side, 20, t1, 0.8, 0.3)
        props.tilt(ctx, jug, [(t0, -15), (t0 + 0.35, -105), (t1, -105), (t1 + 0.25, 0)])
        sp = props.handle(jug, 'spout') or jug
        props.pour_stream(ctx, sp, t0 + 0.3, t1)
        A.arm_busy[side].append((t0, t1)); A.arm_busy[-side].append((t0, t1))
    elif do in ('hold', 'present'):
        import props
        kind = b.get('prop', 'jug')
        pr = _prop(ctx, A, kind, side, b)
        ctx.anchors[f'{A.id}.held'] = pr            # R7 auto check: the prop must not hide behind its holder's card
        if b.get('ripple') and kind == 'coffee':
            props.ripple(ctx, pr, b['ripple'])
        if b.get('smoke') and kind == 'cigar':
            props.smoke(ctx, props.handle(pr, 'ember'), t0, t1)
        _hold_fingers(ctx, A, kind, side, pr, b)
        ang = b.get('ang', 70 if do == 'present' else 10)
        reach = b.get('reach', 0.75 if do == 'present' else 1.0)
        A.key_arm(side, -40, t0 - 0.1, 0.9)
        A.key_arm(side, ang, t0 + 0.12, reach, 0.2)
        A.key_arm(side, ang, t1, reach, 0.2)
        A._hold_pose = getattr(A, '_hold_pose', {})
        A._hold_pose[side] = (ang, reach)        # sip returns to this pose
        if do == 'present':
            ch.key_body(F(t0 + 0.12), dy=0.04, rot=-side * 0.05); ch.key_body(F(t0 + 0.3), 0, -side * 0.04)
        A.arm_busy[side].append((t0, t1))
    elif do in ('walk', 'run'):
        by = Vector(b.get('by', [0, 1.5, 0]))
        p0 = Vector(ch.root.location)
        dur = t1 - t0
        ch.root.location = p0; ch.root.keyframe_insert('location', frame=F(t0))
        ch.root.location = p0 + by; ch.root.keyframe_insert('location', frame=F(t1))
        _walk_cycle(A, t0, t1, 0.26 if do == 'run' else 0.38, 1.4 if do == 'run' else 1.0)
    elif do == 'tied':
        import fx
        to = b.get('to')
        try:
            if to:
                fx.tie_to(ctx, ch, ctx.anchors[to], t0, post_r=b.get('post_r', 0.28), tight=b.get('tight', 0.6),
                          char_r=b.get('char_r'), deep=b.get('deep', 1.0))
            else:
                fx.rope_tie(ctx, ch, t0)
        except Exception as e:
            import traceback; traceback.print_exc()
            print('rope_tie failed', e)
        if to:      # arms pinned flat to the body, inside the cinched loops; only a small struggle wiggle
            bh = ch.body_h
            hw = lambda fr: fx.torso_half_w(ch, bh * fr)
            for sd in (1, -1):
                pts = [(sd * 0.55 * hw(0.62), bh * 0.62), (sd * 0.52 * hw(0.36), bh * 0.36),
                       (sd * 0.38 * hw(0.10), bh * 0.10)]
                ch.arm(sd, pts, F(t0 - 0.04)); ch.arm(sd, pts, F(t1))
            for k, tt in enumerate(_steps(t0, t1, 0.35)):
                ch.key_body(F(tt), dy=0.008 * (k % 2), rot=0.025 * math.sin(k * 1.7))
        else:
            A.key_arm(1, -60, t0, 0.8, 0.1); A.key_arm(-1, -60, t0, 0.8, 0.1)
            for k, tt in enumerate(_steps(t0, t1, 0.5)):
                ch.key_body(F(tt), rot=0.10 * math.sin(k * 1.7))
        A.body_busy.append((t0, t1)); A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1))
    elif do == 'laugh':
        for k, tt in enumerate(_steps(t0, t1, 0.12)):
            ch.key_body(F(tt), dy=0.03 * (k % 2), rot=0.04 * (1 if (k // 2) % 2 else -1))
            A.mouth('grin' if k % 2 else 'o', tt)
        A.key_arm(1, -20, t0 + 0.05, 0.7, 0.5); A.key_arm(-1, -20, t0 + 0.05, 0.7, 0.5)
        A.mouth(A.face_at(t1)[2], t1)
        A.body_busy.append((t0, t1)); A.mouth_busy.append((t0, t1))
    elif do == 'cheer':
        for k, tt in enumerate(_steps(t0, t1, 0.16)):
            ch.key_body(F(tt), dy=0.06 * (k % 2), rot=0.0)
            A.key_arm(1, 46 + 15 * (k % 2), tt, 1.0, 0.1); A.key_arm(-1, 46 + 15 * ((k + 1) % 2), tt, 1.0, 0.1)
        A.body_busy.append((t0, t1)); A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1))
    elif do == 'shock':
        import fx
        ch.key_body(F(t0 - 0.03), dy=0, rot=0)
        ch.key_body(F(t0 + 0.08), dy=0.12, rot=0, sx=0.96, sy=1.06)
        ch.key_body(F(t0 + 0.22), dy=0, rot=0)
        A.key_arm(1, 50, t0 + 0.06, 0.9); A.key_arm(-1, 50, t0 + 0.06, 0.9)
        A.key_arm(1, 45, t1, 0.9); A.key_arm(-1, 45, t1, 0.9)
        if b.get('fx', True):
            try:
                fx.exclaim(ctx, ch.head_obj, t0 + 0.05)
            except Exception as e:
                print('exclaim failed', e)
        A.body_busy.append((t0, t0 + 0.25)); A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1))
    elif do == 'blow':
        for k, tt in enumerate(_steps(t0, t1, 0.2)):
            ch.key_body(F(tt), dy=0, rot=-0.06 - 0.03 * (k % 2))
        A.body_busy.append((t0, t1))
    elif do == 'wheel':      # both hands forward on a wheel, heave left/right
        for k, tt in enumerate(_steps(t0, t1, 0.3)):
            s = 1 if k % 2 else -1
            A.key_arm(1, -5 + 30 * s, tt, 0.95, 0.15); A.key_arm(-1, -5 - 30 * s, tt, 0.95, 0.15)
            ch.key_body(F(tt), dy=0, rot=0.12 * s)
        A.body_busy.append((t0, t1)); A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1))
    elif do == 'shrug':
        A.key_arm(1, 30, t0 + 0.12, 0.8, 0.5); A.key_arm(-1, 30, t0 + 0.12, 0.8, 0.5)
        ch.key_body(F(t0 + 0.12), dy=0.04, rot=0); ch.key_body(F(t0 + 0.4), dy=0, rot=0)
        A.key_arm(1, 30, t1, 0.8, 0.5); A.key_arm(-1, 30, t1, 0.8, 0.5)
        A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1)); A.body_busy.append((t0, t0 + 0.4))
    elif do == 'swing':     # swing on a rope from a pivot anchor along an arc to a landing anchor (world space)
        if b.get('pivot'):
            _swing_pivot(ctx, A, b, t0, t1)
        else:
            _swing(ctx, A, b, t0, t1)
    elif do == 'grabbed':
        A.key_arm(1, 40, t0 + 0.05, 0.9); A.key_arm(-1, 40, t0 + 0.05, 0.9)
        A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1))


# ------------------------------------------------------------------ more actions (sip toast lean wave_in bulge)
#
#   {"t": 4.0, "who": "boss", "do": "hold", "prop": "cigar", "side": "l", "until": 9.0}       # a prop stays in a hand
#   {"t": 4.0, "who": "boss", "do": "hold", "prop": "coffee", "side": "r", "until": 9.0}      # for every beat it spans
#   {"t": 5.0, "who": "boss", "do": "sip", "side": "r", "until": 6.2}                          # (give hold an `until`)
#   {"t": 6.5, "who": "boss", "do": "bulge", "until": 7.6}
#   {"t": 2.0, "who": "rival", "do": "toast", "side": "r", "until": 12.0}, {"t": 10.5, "who": "rival", "face": "oh"}
#   {"t": 3.0, "who": "engineer", "do": "lean", "keys": [[3.0, 0], [3.4, -12], [4.2, -12], [4.6, 14]], "until": 5.2}
#   {"t": 1.0, "who": "engineer", "do": "wave_in", "until": 3.0}
#
# A held prop is created once per (kind, hand) and reused by later beats (hold -> sip -> hold); hand props are visible
# for the whole take (as before). Face-only beats ({"t", "who", "face"}) never touch the arms, so a raised glass stays
# up through them; `toast`/`hold` need an explicit `until` when later beats of the same actor fall inside them
# (build.py otherwise ends a beat at the actor's next beat).

FRONT = LAYER * 20      # depth bump that brings an arm (+ its prop) in front of the face (sip, bulge hand-to-mouth)


def _mouth_xy(A):
    """Mouth centre in body (card) space."""
    if getattr(A.ch, 'head_rig', None):
        return A.ch.head_rig.mouth_xy(A)
    hg = A.ch.head_obj
    return hg.location.x, hg.location.y - 0.32 * A.ch.R


def _arm_to(A, side, target, t, bend=0.30):
    """Key a rubber-hose arm from the shoulder to a card-space point, elbow bowing outward/down."""
    sx, sy = side * A.shoulder[0], A.shoulder[1]
    hx, hy = target
    dx, dy = hx - sx, hy - sy
    L = max(1e-6, math.hypot(dx, dy))
    nx, ny = side * dy / L, -side * dx / L
    off = bend * L * 0.5 + max(0.0, A.arm_len - L) * 0.45
    E = ((sx + hx) / 2 + nx * off, (sy + hy) / 2 + ny * off)
    A.ch.arm(side, [(sx, sy), E, (hx, hy)], F(t))


def _front(A, side, keys, prop=None):
    """keys [(t, on)]: bump the arm curve (and the prop in that hand) toward the camera so it draws over the head."""
    arm = A.ch.arms[side]
    base = getattr(A, '_prop_z', {})
    for t, on in keys:
        arm.location.z = FRONT if on else 0.0
        arm.keyframe_insert('location', index=2, frame=F(t))
        if prop is not None:
            z0 = base.setdefault(prop.name, prop.location.z)
            prop.location.z = z0 + (FRONT if on else 0.0)
            prop.keyframe_insert('location', index=2, frame=F(t))
            prop.location.z = z0
        arm.location.z = 0.0
    A._prop_z = base


# ---- prop visibility windows (merged and keyed once per actor in idle_fill)

def _vis_reg(A, key, root, default):
    A.vis = getattr(A, 'vis', {})
    if key not in A.vis:
        A.vis[key] = {'objs': [root] + list(root.children_recursive), 'default': default, 'ov': []}
    return A.vis[key]


def _vis_ov(A, key, t0, t1, on):
    A.vis[key]['ov'].append((F(t0), F(t1) if t1 < 1e8 else 10 ** 7, on))


def _apply_vis(ctx, A):
    for key, v in getattr(A, 'vis', {}).items():
        if v.get('done'):
            continue
        v['done'] = True
        if not v['ov'] and v['default']:
            continue
        frames = sorted({f for a, b_, _ in v['ov'] for f in (a, b_) if f < 10 ** 7} | {ctx.fr0 - 30})
        objs = [o for o in v['objs'] if o.name in bpy.data.objects]
        for f in frames:
            st = v['default']
            for a, b_, on in v['ov']:
                if a <= f < b_:
                    st = on
            for ob in objs:
                ob.hide_render = not st
                ob.keyframe_insert('hide_render', frame=f)


def _mouth_prop(ctx, A, kind='cigar', scale=1.0):
    """One mouth prop per actor (a cigar parked in the right corner of the mouth, tipped up 10 deg), hidden until a
    `hold side=mouth` / `bulge` window shows it."""
    import props
    A.props = getattr(A, 'props', {})
    key = (kind, 'mouth')
    if key not in A.props:
        R = A.ch.R
        rig = getattr(A.ch, 'head_rig', None)
        mx, my = rig.mouth_corner() if rig else (0.10 * R, -0.35 * R)
        pr = props.make(ctx, kind, parent=A.ch.head_obj, loc=(mx, my, LAYER * 20), scale=scale,
                        grip='mouth')
        pr.rotation_euler.z = math.radians(10)
        A.props[key] = pr
        _vis_reg(A, key, pr, False)
    return A.props[key]


def _hold_mouth(ctx, A, b, t0, t1):
    """{"do": "hold", "side": "mouth", "prop": "cigar"}: the prop sits in the mouth from t0 to until (or to the end of
    the take with "keep": true). "smoke": true -> puffs rise from the ember over the window."""
    import props
    pr = _mouth_prop(ctx, A, b.get('prop', 'cigar'), b.get('prop_scale', 1.0))
    key = (b.get('prop', 'cigar'), 'mouth')
    _vis_ov(A, key, t0, 1e9 if b.get('keep') else t1, True)
    if b.get('smoke'):
        props.smoke(ctx, props.handle(pr, 'ember'), t0, t1)


def _sip(ctx, A, b, t0, t1, side):
    """Cup to the mouth and back. Params: prop ('coffee'), tilt (deg, 32), rest_ang (arm angle before/after, 10 =
    the hand's last `hold` pose, so hold -> sip -> hold is seamless), rest_reach (ditto), lift (s to raise, <= 0.25),
    dx/dy (fine-tune the hand at the lips, m), eyes closed while drinking unless the beat sets `face`,
    ripple ([[t0, t1, amp]] on the coffee)."""
    import props
    ch = A.ch
    kind = b.get('prop', 'coffee')
    pr = _prop(ctx, A, kind, side, b)
    if b.get('ripple') and kind == 'coffee':
        props.ripple(ctx, pr, b['ripple'])
    hp = getattr(A, '_hold_pose', {}).get(side, (10, 1.0))
    ra, rr = b.get('rest_ang', hp[0]), b.get('rest_reach', hp[1])
    up = min(b.get('lift', 0.25), (t1 - t0) * 0.3)
    mx, my = _mouth_xy(A)
    ps = abs(pr.scale.y)
    tgt = (mx + side * b.get('dx', 0.075) * ps, my + b.get('dy', -0.01) * ps)
    A.key_arm(side, ra, t0, rr, 0.2)
    _arm_to(A, side, tgt, t0 + up)
    _arm_to(A, side, (tgt[0], tgt[1] + 0.006), t1 - up)
    A.key_arm(side, ra, t1, rr, 0.2)
    tl = b.get('tilt', 32)
    props.tilt(ctx, pr, [(t0 + up * 0.3, 0), (t0 + up, tl), (t1 - up, tl + 6), (t1 - up * 0.2, 0)])
    _front(A, side, [(t0, False), (t0 + up * 0.45, True), (t1 - up * 0.45, True), (t1, False)], prop=pr)
    if 'face' not in b:
        e = A.face_at(t0)
        A.face(f'closed/{e[1]}/{e[2]}', t0 + up * 0.8)
        A.face('/'.join(e), t1 - up * 0.3)
    A.arm_busy[side].append((t0, t1))


def _toast(ctx, A, b, t0, t1, side):
    """Glass raised high (with a little overshoot) and HELD until t1. Params: prop ('wineglass'), ang (68 deg),
    reach (1.15), sparkle (True: a glint on the glass as it goes up). Face beats inside the window keep it raised."""
    import props, fx
    pr = _prop(ctx, A, b.get('prop', 'wineglass'), side, b)
    ang, reach = b.get('ang', 68), b.get('reach', 1.15)
    A.key_arm(side, ang + 12, t0 + 0.14, reach * 1.05, 0.05)
    A.key_arm(side, ang, t0 + 0.28, reach, 0.08)
    A.key_arm(side, ang, t1, reach, 0.08)
    if b.get('sparkle', True):
        try:
            fx.sparkles(ctx, props.handle(pr, 'bowl') if b.get('prop', 'wineglass') == 'wineglass' else pr,
                        t0 + 0.2, t0 + 0.95, scale=0.45, n=4)
        except Exception as e:
            print('toast sparkle failed', e)
    A.arm_busy[side].append((t0, t1))


def _lean(ctx, A, b, t0, t1, side):
    """Whole-card lean about the FEET (legs included), e.g. standing in a rocking canoe. `ang` degrees, positive =
    lean toward screen-right; eased in over `ease` s (0.3) and back to upright at until (`back`: true). Or explicit
    `keys` [[t, ang], ...] (absolute s). arms (true): arms out for balance, wobbling a little."""
    ch = A.ch
    hy = ch.hip_y
    ang = b.get('ang', 12)
    ease = b.get('ease', 0.3)
    keys = b.get('keys') or ([[t0, 0], [t0 + ease, ang], [t1 - ease, ang], [t1, 0]] if b.get('back', True)
                             else [[t0, 0], [t0 + ease, ang], [t1, ang]])
    keys = sorted(keys)
    for t, g in keys:
        a = -math.radians(g)
        ch.body.location = (-hy * math.sin(a), hy * math.cos(a), 0)
        ch.body.rotation_euler = (0, 0, a)
        ch.body.scale = (1, 1, 1)
        for p in ('location', 'rotation_euler', 'scale'):
            ch.body.keyframe_insert(p, frame=F(t))
    ka, kb = keys[0][0], keys[-1][0]
    A.body_busy.append((ka, kb))
    if b.get('arms', True):
        for k, tt in enumerate(_steps(ka, kb, 0.22)):
            g = core.eval_float(keys, tt)
            w = 7 * math.sin(k * 2.1)
            for s_ in (-1, 1):
                # the arm on the high side reaches up a little more (counterweight)
                A.key_arm(s_, 18 + w * s_ + 0.8 * g * -s_, tt, 0.95, 0.18)
        A.arm_busy[1].append((ka, kb)); A.arm_busy[-1].append((ka, kb))


def _wave_in(ctx, A, b, t0, t1, side):
    """Both arms up, hands pumping toward the actor like a crane banksman guiding a load in from above. Params:
    every (s per pump, 0.42), high (hand height above the shoulder at the top of the pump, 0.46 m * body scale)."""
    ch = A.ch
    sx, sy = A.shoulder
    k_ = ch.body_h / 0.44
    hi = b.get('high', 0.46) * k_
    every = b.get('every', 0.42)
    for k, tt in enumerate(_steps(t0 + 0.12, t1, every / 2)):
        up = (k % 2 == 0)
        for s_ in (-1, 1):
            S = (s_ * sx, sy)
            E = (s_ * (sx + 0.14 * k_), sy + 0.12 * k_)
            H = (s_ * (sx + 0.15 * k_), sy + hi) if up else (s_ * (sx + 0.24 * k_), sy + hi * 0.62)
            ch.arm(s_, [S, E, H], F(tt))
        ch.key_body(F(tt), dy=0.012 * (k % 2), rot=0.0)
    for s_ in (-1, 1):
        A.key_arm(s_, -40, t0 - 0.05, 0.9)
    A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1)); A.body_busy.append((t0, t1))


def _cheeks(ctx, A):
    """Puffed cheeks (built once, hidden via hide_render): head-coloured bulges past the head outline + blush.
    (No near-zero scales on characters: EEVEE's motion-blur velocity tiles smear the whole card around them.)"""
    import props
    if getattr(A, '_cheek', None):
        return A._cheek
    ch = A.ch
    R = ch.R
    hm = bpy.data.objects.get(f'{ch.name}_headF')
    mat = hm.data.materials[0] if hm else flat('#f7f7f5')
    out = []
    for s_ in (-1, 1):
        rig = getattr(ch, 'head_rig', None)
        cx_, cy_ = rig.cheek(s_) if rig else (s_ * 0.80 * R, -0.36 * R)
        pv = props._empty(f'{ch.name}_cheek{s_}', ch.head_obj, (cx_, cy_, LAYER * 7))
        pts = ellipse(0, 0, 0.44 * R, 0.36 * R, 28)
        fill(f'{ch.name}_cheekF{s_}', pts, mat, pv, 0)
        fill(f'{ch.name}_cheekB{s_}', ellipse(-s_ * 0.06 * R, 0.02 * R, 0.17 * R, 0.10 * R, 16), flat('#f29a9a'), pv,
             LAYER * 0.25)
        # outline only on the outer half (the inner half melts into the face)
        stroke(f'{ch.name}_cheekO{s_}', ellipse(0, 0, 0.44 * R, 0.36 * R, 20, -math.pi / 2 if s_ > 0 else math.pi / 2,
                                                 math.pi / 2 if s_ > 0 else 3 * math.pi / 2), ch.ow, flat(INK), pv,
               LAYER * 0.5)
        props.key_hide([pv] + list(pv.children_recursive), [(ctx.fr0 - 30, True)])
        out.append(pv)
    A._cheek = out
    return out


def _bulge(ctx, A, b, t0, t1, side):
    """"Nearly swallows his cigar": the cigar shoots into the mouth (only the glowing tip left), cheeks balloon, the
    head swells, eyes pop, smoke jets out of both ears; at until it pops back out.
    Params: src ('auto' = the hand holding a cigar if any, else the mouth; or 'mouth' / 'r' / 'l'), after (where the
    cigar ends up: defaults to src; 'mouth' or 'hand'), smoke (true), face (default 'puffed'; the previous face comes
    back at until), exclaim (false)."""
    import props, fx
    ch = A.ch
    R = ch.R
    A.props = getattr(A, 'props', {})
    src = b.get('src', 'auto')
    hand = None
    if src == 'auto':
        hand = next((s_ for s_ in (1, -1) if ('cigar', s_) in A.props), None)
    elif src in ('r', 'l'):
        hand = 1 if src == 'r' else -1
        if ('cigar', hand) not in A.props:
            _prop(ctx, A, 'cigar', hand, b)
    after = b.get('after', 'hand' if hand else 'mouth')
    mc = _mouth_prop(ctx, A, 'cigar', b.get('prop_scale', 1.0))
    mkey = ('cigar', 'mouth')
    prev = A.face_at(t0 - 0.02)
    end = t1 + 0.05
    if hand is not None:
        hc = A.props[('cigar', hand)]
        hkey = ('cigar', hand)
        _vis_reg(A, hkey, hc, True)
        mx, my = _mouth_xy(A)
        A.key_arm(hand, 10, t0 - 0.22, 1.0, 0.2)
        _arm_to(A, hand, (mx + hand * 0.20, my), t0 - 0.03)
        _front(A, hand, [(t0 - 0.22, False), (t0 - 0.12, True), (t0 + 0.05, True), (t0 + 0.15, False)])
        if after == 'hand':
            _vis_ov(A, hkey, t0, end, False)
            _vis_ov(A, mkey, t0, end, True)
            _arm_to(A, hand, (mx + hand * 0.20, my), t1 - 0.02)
            _front(A, hand, [(t1 - 0.15, False), (t1 - 0.06, True), (t1 + 0.12, True), (t1 + 0.25, False)])
            A.key_arm(hand, 10, t1 + 0.28, 1.0, 0.2)
        else:
            _vis_ov(A, hkey, t0, 1e9, False)
            _vis_ov(A, mkey, t0, 1e9, True)
    else:
        _vis_ov(A, mkey, t0 - 0.1, 1e9 if after == 'mouth' else end, True)
    # cigar: the drawing squashes toward the lips (origin = mouth end), ember rides the tip
    pv = props.handle(mc, 'pivot')
    draw = next(o for o in pv.children if o.type == 'MESH')
    emb = props.handle(mc, 'ember')
    ex = emb.location.x
    f0, f1 = F(t0), F(t1)
    keys = [(f0 - 1, 1.0), (f0 + 2, 0.18), (f1 - 4, 0.18), (f1 - 1, 1.18), (f1 + 2, 1.0)]
    with props.interp('LINEAR'):
        for f, sx_ in keys:
            draw.scale = (sx_, 1.0 + (0.25 if sx_ < 0.5 else 0.0), 1.0)
            draw.keyframe_insert('scale', frame=f)
            emb.location.x = ex * sx_
            emb.keyframe_insert('location', index=0, frame=f)
    draw.scale = (1, 1, 1)
    emb.location.x = ex
    # cheeks + head swell + body jolt
    for pc in _cheeks(ctx, A):
        props.key_scale(pc, [(f0, 0.35), (f0 + 2, 1.18), (f0 + 4, 0.95), (f0 + 6, 1.0), (f1 - 4, 1.05), (f1, 0.4)])
        props.key_hide([pc] + list(pc.children_recursive), [(f0, False), (f1, True)])
    hg = ch.head_obj
    props.key_scale(hg, [(f0 - 1, (1, 1, 1)), (f0 + 3, (1.12, 0.95, 1)), (f0 + 6, (1.07, 1.0, 1)),
                         (f1 - 3, (1.08, 1.0, 1)), (f1 + 2, (1, 1, 1))])
    ch.key_body(F(t0) - 1, 0, 0)
    ch.key_body(F(t0) + 3, dy=0.07, rot=0, sx=0.97, sy=1.05)
    ch.key_body(F(t0) + 8, dy=0.0, rot=0)
    A.body_busy.append((t0 - 0.05, t0 + 0.3))
    if 'face' not in b:
        A.face(b.get('bulge_face', 'puffed'), t0)
    A.face('/'.join(prev), t1)
    for s_ in ((-1, 1) if hand is None else (-hand,)):
        A.key_arm(s_, 45, t0 + 0.08, 0.9); A.key_arm(s_, 40, t1 - 0.05, 0.9)
        A.arm_busy[s_].append((t0, t1))
    if hand is not None:
        A.key_arm(hand, 45, t0 + 0.18, 0.9); A.key_arm(hand, 40, t1 - 0.2 if after == 'hand' else t1, 0.9)
        A.arm_busy[hand].append((t0 - 0.25, t1 + 0.3 if after == 'hand' else t1))
    if b.get('smoke', True):
        for s_ in (-1, 1):
            props.smoke(ctx, hg, t0 + 0.10, t1 - 0.05, loc=(s_ * 1.02 * R, 0.02 * R, LAYER * 14), direction=(s_, 0.45),
                        every=0.09, dist=0.34, size=0.05, life=0.5, color='#eeeef3', sway=0.02, seed=7 + s_)
        props.smoke(ctx, hg, t1 - 0.02, t1 + 0.5, loc=(0.12 * R, -0.36 * R, LAYER * 22), direction=(0.6, 0.5),
                    every=0.18, dist=0.20, size=0.035, life=0.6, seed=21)
    if b.get('exclaim'):
        fx.exclaim(ctx, hg, t0 + 0.05)



def _slide(ctx, A, b, t0, t1, side):
    """Skid across a tilting floor into something. The card's root moves
    by `by` [dx, dy, dz] (parent-local m) from t0 to t1: it picks up speed, then slows into the obstacle; at t1 a
    squash (`squash` 0.18) + a small rebound (`rebound` m, 0.12), then settles. The body leans back against the motion
    (`lean` deg, 14) and wobbles. Arms are left to other beats (e.g. a toast held through), so props stay up."""
    from mathutils import Vector
    ch = A.ch
    by = Vector(b.get('by', [8.0, 0, 0]))
    p0 = Vector(ch.root.location)
    reb = b.get('rebound', 0.12)
    sq = b.get('squash', 0.18)
    lean = math.radians(b.get('lean', 14)) * (1 if by.x >= 0 else -1)
    hy = ch.hip_y
    n = max(2, int((t1 - t0) * 15))
    for k in range(n + 1):
        u = k / n
        sm = u * u * (3 - 2 * u)                      # speeds up, then slows into the pile
        ch.root.location = p0 + by * sm
        ch.root.keyframe_insert('location', frame=F(t0 + u * (t1 - t0)))
    for tt, off in ((t1 + 0.10, -reb), (t1 + 0.28, -reb * 0.3), (t1 + 0.45, 0.0)):
        ch.root.location = p0 + by + by.normalized() * off
        ch.root.keyframe_insert('location', frame=F(tt))
    def body(t, a, sx=1.0, sy=1.0):
        ch.body.location = (-hy * math.sin(a), hy * math.cos(a), 0)
        ch.body.rotation_euler = (0, 0, a)
        ch.body.scale = (sx, sy, 1)
        for pth in ('location', 'rotation_euler', 'scale'):
            ch.body.keyframe_insert(pth, frame=F(t))
    body(t0, 0.0)
    for k, tt in enumerate(_steps(t0 + 0.15, t1 - 0.05, 0.16)):
        body(tt, lean * (1 + 0.25 * math.sin(k * 2.3)))
    body(t1, -lean * 0.4, 1 + sq, 1 - sq)             # CHPOK: squash into the pile
    body(t1 + 0.12, -lean * 0.2, 1 - sq * 0.4, 1 + sq * 0.4)
    body(t1 + 0.3, 0.0)
    A.body_busy.append((t0, t1 + 0.3))


_EXTRA_ACTIONS = {'sip': _sip, 'toast': _toast, 'lean': _lean, 'wave_in': _wave_in, 'bulge': _bulge, 'slide': _slide}


# ------------------------------------------------------------------ more actions (press spit_coffee read yank recline) + fingers
#
#   press        {"t": 0, "who": "dentist", "do": "press", "target": "desk.button", "sync": 0.0, "until": 3.3}
#   spit_coffee  {"t": 15, "who": "general", "do": "spit_coffee", "target": "dentist.head", "until": 15.8}
#   read         {"t": 21.3, "who": "general", "do": "read", "until": 23.4, "twitch": [22.0, 23.2]}
#   yank         {"t": 41.4, "who": "general", "do": "yank", "target": "hangar.plug", "at": 41.8, "until": 42.6}
#   recline      {"t": 61.8, "who": "general", "do": "recline", "side": "r", "seat_h": 0.55, "until": 66.5}

COFFEE = '#6e4020'


def _hold_fingers(ctx, A, kind, side, pr, b):
    """Short ink fingers over the grip of a one-handed prop: automatic for the 3D props (props.FINGERED), opt-in elsewhere
    ("fingers": true). Created once per (kind, hand) and visible as long as the prop is (a held prop shows for the whole take)."""
    import props, poses
    want = b.get('fingers')
    if want is False or not (want or kind in props.FINGERED):
        return
    A._hold_fingers = getattr(A, '_hold_fingers', set())
    if (kind, side) in A._hold_fingers:
        return
    A._hold_fingers.add((kind, side))
    top = poses._prop_box(pr)[4]
    poses._fingers(ctx, A, side, 'sides', pr.location.z + top + LAYER, ctx.fr0 - 30, ctx.fr1 + 30)


PRESS_PERIOD = 1.6        # seconds (48 frames): one full press-and-lift of the tweezers


def press_height(t, sync=0.0, period=PRESS_PERIOD, amp=0.045):
    """The press motion as a pure function of (t - sync): hand height above contact, in metres. Because it depends on nothing else,
    the last shot of the Short (T21, sync = its cut time) and the first shot (T01, sync = 0) are frame-for-frame the same motion,
    so the loop lands mid-press. Contact for ~40% of each cycle, with a tiny wiggle while it pushes."""
    v = math.cos(2 * math.pi * (t - sync) / period)
    h = amp * max(0.0, (v + 0.3) / 1.3) ** 1.25
    if h < 1e-4:
        h = 0.0025 + 0.0020 * math.sin(2 * math.pi * (t - sync) / period * 5.0) * (-v - 0.3 if v < -0.3 else 0)
    return h


def _world_arm(ctx, A, side, reach, t_in, t_out):
    """Swap one arm for a live rubber-hose arm from the shoulder to `reach` (hand follows it), as the sea pour does, so a card's hand
    meets a real point from any camera. COPY_LOCATION influence keyed in/out so it joins the card arm cleanly."""
    import props, fx
    ch = A.ch
    hand = ch.hands[side]
    cl = hand.constraints.new('COPY_LOCATION')
    cl.target = reach
    fa, fb = F(t_in), F(t_out)
    for f, v in ((fa - 6, 0.0), (fa + 3, 1.0), (fb, 1.0), (fb + 5, 0.0)):
        cl.influence = v
        cl.keyframe_insert('influence', frame=f)
    sx_, sy_ = side * A.shoulder[0], A.shoulder[1]
    sh = props._empty(f'{ch.name}_wshoulder{side}', ch.body, (sx_, sy_, LAYER * 12))
    mid = fx.lerp_empty(f'{ch.name}_welbow{side}', sh, hand, 0.5)
    bow = props._empty(f'{ch.name}_welbowb{side}', mid, (side * 0.05, 0, 0.05))
    warm = fx.rope_curve(f'{ch.name}_warm{side}', hooks=[sh, bow, hand], radius=ch.lw / 2, col=INK, outline=0.0, shadow=True)
    win = (fa - 7, fb + 6)
    props.key_hide([warm], [(fa - 30000, True), (win[0], False), (win[1], True)])
    props.key_hide([ch.arms[side]], [(fa - 30000, False), (win[0], True), (win[1], False)])


def _press(ctx, A, b, t0, t1, side):
    """Tweezers pressing a tiny bomb down, the Short's hook and its loop point.
    Params: target (anchor / actor part / world point: the tips reach exactly this point from any camera, the arm reaches for it; absent =
    card space, hand at `hand` [x, y] body-local), sync (the absolute time that is phase 0 of the press; T01 sync 0, T21 sync 66.5 so the
    motion matches across the cut), period (1.6 s), amp (0.045 m), tilt (deg in the card plane: negative leans the tips toward screen-left;
    default leans toward the body by 48 deg), above (0.08 m: tips aim this far above `target`, i.e. a bat's middle when the target is the surface it
    lies on), front (0.07 m: how far in front of the target the tool sits, so it draws over a bat card lying there),
    prop_scale, bomb (true: a tiny bomb held in the tips; false for the empty-tweezers beat), lower
    ([t_a, t_b, height]: an extra drop from `height` m above, joining the press exactly by t_b, for "lowering it toward the bat")."""
    import props, poses
    ch = A.ch
    b = dict(b)
    b.setdefault('prop_scale', b.get('prop_scale', 1.0))
    if b.get('bomb', True):                      # the blades open just enough to clamp this bomb between them
        b['prop_kw'] = dict(b.get('prop_kw', {}), grip_r=(0.0225 * b.get('bomb_scale', 1.0) + 0.0015) / b['prop_scale'])
    pr = _prop(ctx, A, 'tweezers', side, b)
    _hold_fingers(ctx, A, 'tweezers', side, pr, b)
    sync, period, amp = b.get('sync', t0), b.get('period', PRESS_PERIOD), b.get('amp', 0.045)
    tilt = b.get('tilt', -48 * side)
    pv = props.handle(pr, 'pivot')
    pv.rotation_euler.z = math.radians(tilt)
    tips = props.handle(pr, 'tips')
    a = math.radians(tilt)
    s = abs(pr.scale.x)
    # hand -> tips, hand-local (prop origin sits at (0, 0.02) above the hand)
    tx, ty = -math.sin(a) * tips.location.y * s, math.cos(a) * tips.location.y * s
    px, py = pr.location.x + tx, pr.location.y + ty
    Lh = math.hypot(px, py)
    ax, ay = -px / Lh, -py / Lh                  # unit vector from the tips up the tool, toward the hand (card space)
    lo = b.get('lower')

    def hgt(t):
        h = press_height(t, sync, period, amp)
        if lo:
            ta, tb, up = lo
            if t < tb:
                h += up * (1.0 - core.smooth((t - ta) / max(1e-3, tb - ta)))
        rs = b.get('raise')                      # [t_a, t_b, height]: the mirror of `lower`, lifting the tool at the end so a loop's last frame equals its first
        if rs and t > rs[0]:
            h += rs[2] * core.smooth((t - rs[0]) / max(1e-3, rs[1] - rs[0]))
        return h

    if b.get('bomb', True):
        bm_ = props.make(ctx, 'tiny_bomb', parent=tips, loc=(0, 0.012 / s, 0.0), scale=b.get('bomb_scale', 1.0) / s)
        bm_.rotation_euler.z = -a                 # the bomb stays level whatever the tweezers' tilt
    target = b.get('target')
    fa, fb = F(t0) - 8, F(t1) + 8
    if target is not None:
        tgt = props._resolve(ctx, target)
        holder = props._empty(props.uname(f'{ch.name}_pressat'))
        if isinstance(tgt, bpy.types.Object):
            c = holder.constraints.new('COPY_LOCATION'); c.target = tgt
        else:
            holder.location = tuple(tgt)
        cr = holder.constraints.new('COPY_ROTATION'); cr.target = ch.root
        reach = props._empty(props.uname(f'{ch.name}_reach'), holder)
        with props.interp('LINEAR'):
            for f in range(fa, fb + 1):
                t = f / 30.0
                h = hgt(t)
                reach.location = (-px + ax * h, -py + ay * h + b.get('above', 0.08), b.get('front', 0.07))
                reach.keyframe_insert('location', frame=f)
        _world_arm(ctx, A, side, reach, t0, t1)
    else:
        hand = b.get('hand', (side * (A.shoulder[0] + A.arm_len * 0.55), A.shoulder[1] + A.arm_len * 0.05))
        for f in range(fa, fb + 1, 2):
            t = f / 30.0
            h = hgt(t)
            H = (hand[0] + ax * h, hand[1] + ay * h)
            _arm_to(A, side, H, t, bend=0.25)
    # a small lean into each press (the body takes the same phase, so it matches across the cut too)
    for f in range(F(t0), F(t1) + 1, 4):
        t = f / 30.0
        ch.key_body(f, dy=-0.004 + 0.06 * hgt(t), rot=-side * 0.02 - side * 0.14 * hgt(t))
    A.body_busy.append((t0, t1))
    A.arm_busy[side].append((t0 - 0.2, t1 + 0.2))
    return pr


def _nose_empty(ctx, A, dx=0.0):
    import props
    ch = A.ch
    rig = getattr(ch, 'head_rig', None)
    nx, ny = rig.nose_local() if rig else (0.0, -0.12 * ch.R)
    return props._empty(props.uname(f'{ch.name}_nose'), ch.head_obj, (nx + dx, ny, LAYER * 24))


def _spit_coffee(ctx, A, b, t0, t1, side):
    """Laughs coffee out of the nose: two long jets from the nostrils across to `target`, source and target both readable.
    Params: target (anchor / actor part / world point; absent = `dist` m out to `side` at nose height), dist (1.6), width (0.03), arc (0.28 m),
    t_hit (when the jet reaches the target, default 0.16 s), spray (true: droplets + splat at the target). The body rears back with the laugh."""
    import props, fx
    ch = A.ch
    width = b.get('width', 0.030)
    t_hit = t0 + b.get('t_hit', 0.16)
    nose = [_nose_empty(ctx, A, dx) for dx in (-0.016, 0.016)]
    target = b.get('target')
    arc = b.get('arc', 0.28)
    if target is None:
        d = b.get('dist', 1.6)
        ta = [props._empty(props.uname(f'{ch.name}_spit{i}'), ch.root,
                           (side * d, ch.hip_y + ch.body_h + ch.R * 0.4 - 0.1 + i * 0.09, 0)) for i in (0, 1)]
    else:
        t_ = props._resolve(ctx, target)
        if not isinstance(t_, bpy.types.Object):
            t_ = props._empty(props.uname('spit_tgt'), None, tuple(t_))
        ta = [props._empty(props.uname('spit_tgt'), t_, (i * 0.22, 0.0, 0.05 * i)) for i in (-0.7, 0.7)]
    grow = max(0.1, t_hit - t0)
    fa, fh, fb = F(t0), F(t_hit), F(t1)
    for i, (n_, T_) in enumerate(zip(nose, ta)):
        A_ = fx.lerp_empty(f'{ch.name}_jetA{i}', n_, T_, 0.0)
        B_ = fx.lerp_empty(f'{ch.name}_jetB{i}', n_, T_, 0.0)
        ca, cb = A_.constraints[1], B_.constraints[1]
        for f, va, vb in ((fa - 1, 0.0, 0.0), (fh, 0.0, 1.0), (fb - 6, 0.0, 1.0), (fb, 1.0, 1.0)):
            ca.influence = va
            ca.keyframe_insert('influence', frame=f)
            cb.influence = vb
            cb.keyframe_insert('influence', frame=f)
        hooks, N = [A_], 6
        for j in range(1, N):
            v = j / N
            m = fx.lerp_empty(f'{ch.name}_jet{i}_m{j}', A_, B_, v)
            base_z = arc * 4 * v * (1 - v) + (0.024 if i else 0.0)
            bw = props._empty(f'{ch.name}_jet{i}_b{j}', m, (0, 0, base_z))
            with props.interp('LINEAR'):              # the stream wobbles as it flies, so it reads as liquid, not a rope
                for f in range(fa, fb + 1, 2):
                    bw.location = (0.012 * math.sin(f * 0.9 + j * 1.3 + i), 0.0, base_z + 0.018 * math.sin(f * 1.3 + j * 2.1 + i * 1.7))
                    bw.keyframe_insert('location', frame=f)
            hooks.append(bw)
        hooks.append(B_)
        cu = fx.rope_curve(f'{ch.name}_jet{i}', hooks=hooks, radius=width / 2, col=COFFEE, outline=0.0035, shadow=False)
        hi_hooks = [props._empty(f'{ch.name}_jet{i}_hi{m}', h_, (0, 0, width * 0.32)) for m, h_ in enumerate(hooks)]
        hl = fx.rope_curve(f'{ch.name}_jetH{i}', hooks=hi_hooks, radius=width * 0.16, col='#b07a48', outline=0.0, shadow=False)
        props.key_hide([cu, hl], [(fa - 30000, True), (fa, False), (fb, True)])
    if b.get('spray', True):
        # droplets along the jets + a splat where they land
        import random
        rnd = random.Random(int(t0 * 100) + 7)
        for k in range(22):
            T_ = ta[k % 2]
            ls = t_hit + rnd.uniform(0.0, max(0.05, t1 - t_hit - 0.12))
            fs0, fs1 = F(ls), F(ls) + rnd.randint(8, 14)
            drop = fx.lerp_empty(f'{ch.name}_drop{k}', nose[k % 2], T_, 0.0)
            c2 = drop.constraints[1]
            for f, v in ((fs0 - 1, 0.0), (fs1, 1.0)):
                c2.influence = v
                c2.keyframe_insert('influence', frame=f)
            d = props.Draw()
            r = rnd.uniform(0.016, 0.032)
            d.fill(props.teardrop(r, r * 1.8), COFFEE, 0)
            ob = d.build(f'{ch.name}_dropd{k}', drop, shadow=False)
            props.face_cam(ob, ctx)
            w = rnd.uniform(-0.04, 0.04)
            with props.interp('LINEAR'):
                props.key_loc(ob, [(fs0, (w, 0, 0.05)), (fs0 + (fs1 - fs0) // 2, (w * 1.4, 0, arc * 1.15)), (fs1, (w * 2.2, 0, -0.05))])
            props.key_hide([ob], [(fs0 - 30000, True), (fs0, False), (fs1, True)])
        for T_ in ta:
            sp = props._empty(props.uname(f'{ch.name}_splat'), T_)
            props.face_cam(sp, ctx)
            d = props.Draw()
            R0 = 0.10
            pts = [(R0 * (0.55 + 0.55 * abs(math.sin(a * 3.7 + i_))) * math.cos(a), R0 * (0.55 + 0.55 * abs(math.sin(a * 3.7 + i_))) * math.sin(a)) for i_, a in
                   enumerate(2 * math.pi * j / 26 for j in range(26))]
            d.fill(pts, COFFEE, 0)
            d.stroke(pts, 0.007, INK, SUB_F, closed=True)
            ob = d.build(sp.name + '_d', sp, shadow=False)
            props.key_hide([ob], [(fh - 30000, True), (fh, False), (fb + 12, True)])
            props.key_scale(sp, [(fh, 0.25), (fh + 2, 1.15), (fh + 5, 1.0)])
    # the body rears back and shakes with the laugh; head tips back
    ch.key_body(F(t0) - 2, 0, 0)
    ch.key_body(F(t0) + 3, dy=0.05, rot=side * 0.16)
    for k, tt in enumerate(_steps(t0 + 0.22, t1, 0.13)):
        ch.key_body(F(tt), dy=0.03 * (k % 2), rot=side * (0.13 + 0.04 * ((k + 1) % 2)))
    A.key_arm(1, 30, t0 + 0.08, 0.9, 0.4); A.key_arm(-1, 30, t0 + 0.08, 0.9, 0.4)
    A.key_arm(1, 35, t1, 0.9, 0.4); A.key_arm(-1, 35, t1, 0.9, 0.4)
    if 'face' not in b:
        A.face('laugh', t0)
    A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1)); A.body_busy.append((t0, t1))
    if b.get('stain', False):
        # the coffee runs down the front of the card: shirt first, then the belt, then the trousers
        from cutout import fill, ellipse, LAYER
        mat_ = flat('#5a3418')
        H_ = ch.body_h
        blobs = [(0.02 * side, H_ * 0.74, 0.085, 0.06, 0.0), (-0.07 * side, H_ * 0.60, 0.05, 0.075, 0.12), (0.06 * side, H_ * 0.42, 0.075, 0.06, 0.22),
                 (-0.02 * side, H_ * 0.20, 0.09, 0.055, 0.38), (0.0, -0.10, 0.065, 0.14, 0.62), (0.08 * side, -0.26, 0.03, 0.15, 0.8)]
        for k_, (x_, y_, rx_, ry_, dly) in enumerate(blobs):
            ob_ = fill(f'{ch.name}_stain{k_}', ellipse(0, 0, rx_, ry_, 24), mat_, ch.body, LAYER * 10)
            ob_.location = (x_, y_, LAYER * 10)
            f0_ = fh + round(dly * 30)
            ob_.scale = (0.02, 0.02, 1); ob_.keyframe_insert('scale', frame=f0_ - 1)
            ob_.scale = (1, 1, 1); ob_.keyframe_insert('scale', frame=f0_ + 8)
    if b.get('puddle', False):
        # a coffee puddle spreading on the surface the jets land on
        import random as _r
        loc = t_.matrix_world.translation.copy() if target is not None else None
        if loc is not None:
            rnd = _r.Random(int(t0 * 100) + 11)
            n, R0 = 26, b.get('puddle_r', 0.30)
            verts = [(0.0, 0.0, 0.0)] + [(R0 * (1 + rnd.uniform(-0.22, 0.26)) * math.cos(2 * math.pi * k / n), R0 * (1 + rnd.uniform(-0.22, 0.26)) * 0.72 * math.sin(2 * math.pi * k / n), 0.0) for k in range(n)]
            faces = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)]
            me = bpy.data.meshes.new(props.uname('coffee_puddle')); me.from_pydata(verts, [], faces); me.update()
            from look import paint
            me.materials.append(paint('#3a1f0e', 0.12, 'coffee_puddle'))
            ob = bpy.data.objects.new(me.name, me); bpy.context.scene.collection.objects.link(ob)
            ob.location = (loc.x, loc.y, loc.z + b.get('puddle_dz', 0.012)); ob.scale = (0.02, 0.02, 1)
            ob.keyframe_insert('scale', frame=fh - 1)
            ob.scale = (1, 1, 1); ob.keyframe_insert('scale', frame=fb)

def _read(ctx, A, b, t0, t1, side):
    """Holds the letter up in both hands and reads it (poses.hold2 grip, short fingers on the sheet). Params: prop ('letter'), prop_kw,
    y (hand height), twitch ([t_a, t_b]: the eyes snap shut and open very fast, "eye twitching"), scan (true: small nods along the lines)."""
    import poses
    b2 = dict(b)
    b2['prop'] = b.get('prop', 'letter')
    b2.setdefault('grip', 'sides')
    poses._hold2(ctx, A, b2, t0, t1)
    ch = A.ch
    if b.get('scan', True):
        for k, tt in enumerate(_steps(t0 + 0.2, t1, 0.34)):
            ch.key_body(F(tt), dy=0.006 * (k % 2), rot=0.012 * ((-1) ** k))
        A.body_busy.append((t0, t1))
    if b.get('twitch'):
        ta, tb = b['twitch']
        e0 = A.face_at(ta)[0]
        for k, tt in enumerate(_steps(ta, tb, 0.13)):
            ch.set_face('closed' if k % 2 == 0 else e0, None, None, F(tt))
        ch.set_face(e0, None, None, F(tb) + 2)


def _post(ctx, A, b, t0, t1, side):
    """Posts what the hand is holding into a slot: holds it up, reaches the target by `at`, the prop goes in and is gone, the hand comes back empty.
    One object from start to finish. Params: prop ('letter'), target (anchor), at (default t0 + 0.55), prop_scale, prop_kw."""
    import props
    ch = A.ch
    kind = b.get('prop', 'letter')
    pr = _prop(ctx, A, kind, side, b)
    _hold_fingers(ctx, A, kind, side, pr, b)
    t_in = b.get('at', t0 + 0.55)
    tg = props._resolve(ctx, b['target'])
    ctx.scene.frame_set(F(t_in))                 # aim from where the character will be at the moment of posting
    p = (tg.matrix_world.translation if isinstance(tg, bpy.types.Object) else Vector(tg)) - ch.root.matrix_world.translation
    s_me = ch.root.scale.z
    dx = max(0.05, abs(p.x) / s_me - A.shoulder[0])   # cards face the camera, so only the sideways distance counts
    dy = p.z / s_me - (ch.hip_y + A.shoulder[1])
    ang, reach = math.degrees(math.atan2(dy, dx)), min(3.0, math.hypot(dx, dy) / A.arm_len) * b.get('reach_k', 1.0)
    A.key_arm(side, -40, t0 - 0.1, 0.9)
    A.key_arm(side, 48, t0 + 0.14, 0.8, 0.2)
    A.key_arm(side, 48, t_in - 0.26, 0.8, 0.2)
    A.key_arm(side, ang, t_in, reach, 0.04)
    A.key_arm(side, ang, t_in + 0.14, reach, 0.04)
    A.key_arm(side, -30, t1, 0.9, 0.3)
    s0 = b.get('prop_scale', 1.0)                # it goes in: shrinks into the slot as the hand arrives, then it's gone
    props.key_scale(pr, [(F(t_in - 0.08), s0), (F(t_in + 0.14), s0 * 0.06)])
    props.key_hide([pr] + list(pr.children_recursive), [(F(t0) - 30000, True), (F(t0), False), (F(t_in + 0.16), True)])
    A.arm_busy[side].append((t0, t1))


def _yank(ctx, A, b, t0, t1, side):
    """Pulls a plug: reaches out to it, at `at` jerks it out and leans back hard, staggers. Params: target (anchor; aims the reach, else ang/reach),
    at (default t0 + 0.4), ang (0), reach (1.2), lean (deg back, 22), wham (true: motion lines off the hand)."""
    import fx
    ch = A.ch
    t_yank = b.get('at', t0 + 0.4)
    ang, reach = b.get('ang', 0.0), b.get('reach', 1.25)
    target = b.get('target')
    if target is not None:
        import props
        tg = props._resolve(ctx, target)
        ctx.scene.frame_set(F(t0))
        p = (tg.matrix_world.translation if isinstance(tg, bpy.types.Object) else Vector(tg)) - ch.root.matrix_world.translation
        s_me = ch.root.scale.z
        d = math.hypot(p.x, p.y) / s_me
        dx = max(0.05, d - A.shoulder[0])
        dy = p.z / s_me - (ch.hip_y + A.shoulder[1])
        ang = math.degrees(math.atan2(dy, dx))
        reach = min(3.0, math.hypot(dx, dy) / A.arm_len)
    # reach, brace
    A.key_arm(side, -30, t0 - 0.05, 0.9)
    A.key_arm(side, ang, t0 + 0.22, reach, 0.04)
    A.key_arm(side, ang, t_yank - 0.03, reach, 0.04)
    A.key_arm(-side, 30, t0 + 0.2, 0.9, 0.3)
    A.key_arm(-side, 30, t_yank - 0.03, 0.9, 0.3)
    ch.key_body(F(t0) - 1, 0, 0)
    ch.key_body(F(t_yank) - 2, dy=-0.03, rot=-side * 0.10)
    lean = math.radians(b.get('lean', 22)) * side
    # YANK: the arm flies back, the body throws backward (away from the plug), one foot lifts
    A.key_arm(side, ang - 10, t_yank + 0.04, reach * 0.55, 0.15)
    A.key_arm(side, ang + 20, t_yank + 0.16, 0.65, 0.2)
    A.key_arm(-side, 62, t_yank + 0.08, 0.9, 0.2)
    ch.key_body(F(t_yank) + 2, dy=0.03, rot=lean)
    ch.key_body(F(t_yank) + 7, dy=0.0, rot=lean * 1.2)
    for sd in (-1, 1):
        ch.leg(sd, ch.leg_pts(sd, 0), F(t_yank) - 1)
    hx = ch.spec.get('hip_x', 0.05)
    L = ch.spec.get('leg_len', 0.78)
    ch.leg(side, [(side * hx, 0.02), (side * (hx + 0.10), -L * 0.42), (side * (hx + 0.16), -L * 0.78), (side * (hx + 0.20), -L * 0.76)], F(t_yank) + 4)
    ch.leg(side, ch.leg_pts(side, 0), F(t1))
    ch.key_body(F(t1), dy=0.0, rot=lean * 0.4)
    A.key_arm(side, 20, t1, 0.9, 0.3)
    A.key_arm(-side, 20, t1, 0.9, 0.3)
    A.body_busy.append((t0, t1)); A.arm_busy[1].append((t0 - 0.1, t1)); A.arm_busy[-1].append((t0, t1)); A.leg_busy.append((t_yank - 0.03, t1))
    if b.get('wham', True):
        try:
            import props as pr_
            fx.motion_lines(ctx, ch.hands[side], t_yank, t_yank + 0.3, direction=(-side, 0), scale=0.5)
        except Exception as e:
            print('yank lines failed', e)


def _recline(ctx, A, b, t0, t1, side):
    """Lying back in the dental chair: `side` is the screen side the feet point to; the head goes the other way. The feet end at the actor's
    position (dental.patient_spot = where the feet go), pelvis at seat_h. Params: seat_h (0.58 m above the actor's root), feet_h (0.32),
    ang (how far the torso lies back from upright, 62 deg), head_up (0.6: the head stays closer to upright, so the face reads), hands ('rest' on the
    armrest line | 'grip' clutching). Holds until t1; "rise": true returns to standing over 0.25 s after it."""
    import poses
    ch = A.ch
    scale = ch.root.scale.z or 1.0
    L = ch.spec.get('leg_len', 0.78)
    Hs = b.get('seat_h', 0.58) / scale
    feet_h = b.get('feet_h', 0.32) / scale
    ang = math.radians(b.get('ang', 62))
    px, py = -side * L * 0.92, Hs                         # pelvis, card space (feet at x=0)
    rot = side * ang
    c, s = math.cos(rot), math.sin(rot)

    def to_body(x, y):
        x -= px
        y -= py
        return x * c + y * s, -x * s + y * c

    knee = (px * 0.46, py + 0.13)
    ankle = (0.0, feet_h + 0.03)
    toe = (side * 0.06, feet_h + 0.01)
    t_in = t0 + 0.28
    def body_key(t, x_, y_, r):
        ch.body.location = (x_, y_, 0)
        ch.body.rotation_euler = (0, 0, r)
        ch.body.scale = (1, 1, 1)
        for pth in ('location', 'rotation_euler', 'scale'):
            ch.body.keyframe_insert(pth, frame=F(t))
    body_key(t0, 0.0, ch.hip_y, 0.0)
    body_key(t_in, px, py, rot)
    for k, tt in enumerate(_steps(t_in + 0.3, t1, 0.5)):                     # breathing
        body_key(tt, px, py + 0.004 * ((k % 2) * 2 - 1), rot)
    body_key(t1, px, py, rot)
    for sd in (-1, 1):
        hip = (sd * ch.spec.get('hip_x', 0.05) * 0.8, 0.02)
        ch.leg(sd, ch.leg_pts(sd, 0), F(t0))
        off = sd * 0.02
        pts = [hip, to_body(knee[0] + off, knee[1]), to_body(ankle[0] + off * 0.6, ankle[1]), to_body(toe[0] + off * 0.6, toe[1])]
        ch.leg(sd, pts, F(t_in))
        ch.leg(sd, pts, F(t1))
    # head stays closer to upright; arms rest along the body
    poses._key_head(ch, 0.0, F(t0))
    poses._key_head(ch, -rot * b.get('head_up', 0.6), F(t_in))
    poses._key_head(ch, -rot * b.get('head_up', 0.6), F(t1))
    for sd in (-1, 1):
        S = (sd * A.shoulder[0], A.shoulder[1])
        H_ = (sd * (A.shoulder[0] + 0.03), 0.06)
        E = (sd * (A.shoulder[0] + 0.09), A.shoulder[1] * 0.45)
        ch.arm(sd, ch.arm_rest(sd), F(t0))
        ch.arm(sd, [S, E, H_], F(t_in))
        ch.arm(sd, [S, E, H_], F(t1))
    A.body_busy.append((t0, t1)); A.leg_busy.append((t0, t1)); A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1))
    if b.get('rise'):
        body_key(t1 + 0.25, 0.0, ch.hip_y, 0.0)
        poses._key_head(ch, 0.0, F(t1 + 0.25))
        for sd in (-1, 1):
            ch.leg(sd, ch.leg_pts(sd, 0), F(t1 + 0.25))
            ch.arm(sd, ch.arm_rest(sd), F(t1 + 0.25))


# ------------------------------------------------------------------ more actions (cross_arms point2 lie) + eye bags
#
#   {"t": 30.1, "who": "you", "do": "cross_arms", "side": "r", "until": 32.0}       side = the forearm on top
#   {"t": 9.6, "who": "you", "do": "point2", "side": "r", "ang": 15, "until": 11.0}  both hands point to screen side r;
#        "dir": "up" = both arms up in a V instead (mirror), "ang" = height of the point in degrees
#   {"t": 50.0, "who": "you_bed", "do": "lie", "until": 58.0}   lying stiff: arms flat at the sides, legs together, a slow
#        breath, no idle sway. For a top-down shot give the take actor "max_tilt": 90 (the card then lies flat facing the
#        camera; camera el ~89 with az set so the head points up-frame) and put its feet at the bed foot at pillow height.
#   any beat: "jolt": true or metres (startle hop over the current pose, 0.4 s; default 0.04),
#        "bags": 0..1 (pebble faces: eye bags ease in over 0.2 s; 0 removes them), "blink": false (no blinks until
#        `until`). Face presets: focused doubtful jawdrop sleepless groggy (+ pebble's sceptical aghast ...).

def eye_bags(ctx, A, t, v, ease=6):
    """Puffy mauve bags under both eyes (pebble rigs): built once, riding the eyes (far-side squash, gaze), hidden in the
    back view. pv["bags"] scales them (0 = gone); keyed here, eased over `ease` frames."""
    rig = getattr(A.ch, 'head_rig', None)
    if rig is None or not hasattr(rig, 'eye_e'):
        print(f'[actors] bags on {A.id}: pebble faces only, ignored')
        return
    from pebble import rig as cpr
    pv, R, nm = rig.pv, rig.R, A.ch.name
    if not getattr(rig, '_bags_v', None):
        rig._bags_v = [0.0]
        pv['bags'] = 0.0
        for side, tag in ((-1, 'l'), (1, 'r')):
            e = cpr._empty(f'{nm}_cpbags_{tag}', rig.eye_e[side], (0, 0, -LAYER * 0.5))
            for ax in (0, 1):
                cpr._drive(e, 'scale', ax, 'b*(1-k)', pv, names=('b', 'k'), props={'b': 'bags', 'k': 'back'})
            xs = [i / 10 for i in range(-10, 11)]
            top = [(u * 0.125, -0.150 - 0.030 * (1 - u * u)) for u in xs]
            bot = [(u * 0.125, -0.150 - 0.085 * (1 - u * u)) for u in reversed(xs)]
            rig._mesh(f'{nm}_cpbagsF_{tag}', [('bag', 'fill', top + bot[1:-1], 0, 0)], e, 0, feature=False,
                      mats={'bag': flat('#c9a9c9')})
            rig._mesh(f'{nm}_cpbagsL_{tag}', [('ink', 'line', [(u * 0.115, -0.150 - 0.085 * (1 - u * u)) for u in xs[2:-2]], 0.026, 0.026),
                                              ('ink', 'line', [(u * 0.07 + side * 0.01, -0.262 - 0.03 * (1 - u * u)) for u in xs[4:-4]], 0.018, 0.018)],
                      e, LAYER * 0.25)
        pv.keyframe_insert('["bags"]', frame=ctx.fr0 - 40)
    f = F(t)
    prev = rig._bags_v[-1]
    if ease:
        pv['bags'] = float(prev)
        pv.keyframe_insert('["bags"]', frame=f)
    pv['bags'] = float(v)
    pv.keyframe_insert('["bags"]', frame=f + ease)
    rig._bags_v.append(float(v))


def _cross_arms(ctx, A, b, t0, t1, side):
    """Arms folded across the chest; `side` = the screen side whose forearm lies on top (it sits a little higher)."""
    ch = A.ch
    sx, sy = A.shoulder
    k = ch.body_h / 0.44
    for sd in (-1, 1):
        top = sd == side
        rest = ch.arm_rest(sd)
        ch.arm(sd, rest, F(t0 - 0.04))
        yh = sy - (0.045 if top else 0.070) * k
        pts = [(sd * sx, sy), (sd * (sx + 0.050 * k), sy - 0.125 * k), (-sd * 0.080 * k, yh)]
        ch.arm(sd, pts, F(t0 + 0.18))
        ch.arm(sd, pts, F(t1))
        A.arm_busy[sd].append((t0, t1))
    ch.key_body(F(t0 + 0.18), dy=0.015, rot=0.0)
    ch.key_body(F(t0 + 0.32), dy=0.0, rot=0.0)
    A.body_busy.append((t0 + 0.1, t0 + 0.32))


def _point2(ctx, A, b, t0, t1, side):
    """Both hands point the same way: the near arm straight out to screen side `side`, the far arm crossing in front of the
    body to a point just under it ("dir": "up" = both up in a V). Small lean and bounce into it."""
    ch = A.ch
    ang = b.get('ang', 15 if b.get('dir') != 'up' else 62)
    reach = b.get('reach', 1.15)
    A.key_arm(1, -70, t0 - 0.08); A.key_arm(-1, -70, t0 - 0.08)
    if b.get('dir') == 'up':
        for sd in (-1, 1):
            A.key_arm(sd, ang + 8, t0 + 0.10, reach, 0.05)
            A.key_arm(sd, ang, t0 + 0.2, reach, 0.05)
            A.key_arm(sd, ang, t1, reach, 0.05)
            A.arm_busy[sd].append((t0, t1))
        ch.key_body(F(t0 + 0.10), dy=0.04, rot=0.0)
        ch.key_body(F(t0 + 0.26), dy=0.0, rot=0.0)
        A.body_busy.append((t0, t0 + 0.26))
        return
    sx, sy = A.shoulder
    L = A.arm_len * reach
    for tt, a_ in ((t0 + 0.10, ang + 8), (t0 + 0.2, ang), (t1, ang)):
        A.key_arm(side, a_, tt, reach, 0.05)
        a = math.radians(a_)
        hx, hy = side * sx + side * L * math.cos(a), sy + L * math.sin(a)
        tx, ty = hx - side * 0.045, hy - 0.055
        dx, dy = tx + side * sx, ty - sy
        a2 = math.degrees(math.atan2(dy, -side * dx))
        A.key_arm(-side, a2, tt, math.hypot(dx, dy) / A.arm_len, 0.06, clear=False)
    A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1))
    ch.key_body(F(t0 + 0.10), dy=0.03, rot=-side * 0.07)
    ch.key_body(F(t0 + 0.30), dy=0.0, rot=-side * 0.05)
    ch.key_body(F(t1), dy=0.0, rot=-side * 0.05)
    A.body_busy.append((t0, t1))


def _lie(ctx, A, b, t0, t1, side):
    """Lying stiff on the back: arms straight down by the sides, legs together, a slow breath; no idle sway."""
    ch = A.ch
    sx, sy = A.shoulder
    for sd in (-1, 1):
        H = (sd * (sx + 0.012), sy - A.arm_len * 0.97)
        pts = [(sd * sx, sy), (sd * (sx + 0.022), (sy + H[1]) / 2), H]
        ch.arm(sd, pts, F(t0))
        ch.arm(sd, pts, F(t1))
        A.arm_busy[sd].append((t0, t1))
        hx = sd * ch.spec.get('hip_x', 0.05) * 0.6
        Lg = ch.spec.get('leg_len', 0.78)
        lp = [(sd * ch.spec.get('hip_x', 0.05), 0.02), (hx, -Lg * 0.5), (hx, -Lg + 0.02), (hx + 0.05 * sd, -Lg)]
        ch.leg(sd, lp, F(t0)); ch.leg(sd, lp, F(t1))
    for k, tt in enumerate(_steps(t0, t1, 1.1)):
        ch.key_body(F(tt), dy=0.0, rot=0.0, sx=1.0 + 0.014 * (k % 2), sy=1.0)
    ch.key_body(F(t1), dy=0.0, rot=0.0)
    A.body_busy.append((t0, t1)); A.leg_busy.append((t0, t1))


SUB_F = LAYER / 2

_EXTRA_ACTIONS.update({'post': _post, 'press': _press, 'spit_coffee': _spit_coffee, 'read': _read, 'yank': _yank, 'recline': _recline})
_EXTRA_ACTIONS.update({'cross_arms': _cross_arms, 'point2': _point2, 'lie': _lie})


# ------------------------------------------------------------------ portrait (framed photo on a wall)

class _PCh:
    """Minimal stand-in for a Cutout so the look callbacks can draw a static head-and-shoulders picture."""

    def __init__(self, name, spec):
        self.name, self.spec = name, spec
        self.R = spec.get('head_r', 0.21)
        self.ow = spec.get('outline_w', 0.011)
        self.lw = spec.get('limb_w', 0.016)
        self.body_w, self.body_h = spec.get('body_w', 0.30), spec.get('body_h', 0.42)
        self.hip_y = spec.get('leg_len', 0.78)
        self.head_obj = None
        self.torso_pts = []


def _chain_matrix(ob, base):
    from mathutils import Matrix
    M = Matrix.Identity(4)
    p = ob
    while p is not None and p != base:
        M = p.matrix_basis @ M
        p = p.parent
    return M


def _clip(objs, base, rect):
    """Cut every mesh in objs to the rectangle (x0, x1, y0, y1) of base's local XY (bmesh bisect)."""
    import bmesh
    x0, x1, y0, y1 = rect
    planes = [((0, y0, 0), (0, 1, 0)), ((0, y1, 0), (0, -1, 0)), ((x0, 0, 0), (1, 0, 0)), ((x1, 0, 0), (-1, 0, 0))]
    for ob in objs:
        if ob.type != 'MESH':
            continue
        M = _chain_matrix(ob, base)
        Mi = M.inverted()
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        for co, no in planes:
            pc = Mi @ Vector(co)
            pn = (M.to_3x3().transposed() @ Vector(no)).normalized()
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=pc, plane_no=pn,
                                   clear_inner=True)
        bm.to_mesh(ob.data)
        bm.free()


def portrait(ctx, at, look='boss', size=1.0, face='happy', bg='#bcd8ee', bg2='#e4f0f8', aspect=0.8, lift=0.012,
             crop=0.40, name=None, **kw):
    """STATIC flat head-and-shoulders drawing of a cast look (not camera-facing), laid on the plane of `at`, for a
    framed photo on a wall. Plan FX: {"call": "actors.portrait", "at": "lounge.photo", "look": "boss"}.

    at: anchor Object whose local XZ plane is the picture, facing its local -Y (identity rotation = facing world -Y);
        or a world point (x, y, z) for a picture facing -Y. The drawing is centred on it, `lift` m toward -Y (in front
        of the frame backing).
    size: picture height = size * at['size'] (anchor framing size; 1.0 if absent). aspect = width / height.
    face: FACES preset or "eyes/brows/mouth". bg / bg2: backdrop + soft halo behind the head (bg=None: no backdrop).
    crop: where the shoulders are cut (fraction of the torso height); everything is clipped to the picture rectangle.
    Returns the portrait root Empty."""
    import props
    if ctx.plan.get('face_style', 'round') != 'round' or any(c.get('face_style', 'round') != 'round' for c in ctx.plan.get('cast', {}).values()):
        from seeded import rig as seeded_rig       # opt-in: portraits of seeded cast members use their generated head
        drawn = seeded_rig.portrait(ctx, at, look, size, face, bg, bg2, aspect, lift, crop, name)
        if drawn is not None:
            return drawn
    spec = look_spec(look)
    nm = name or props.uname('portrait_' + look)
    if isinstance(at, bpy.types.Object):
        parent, H = at, size * float(at.get('size', 1.0))
        loc = (0.0, -lift, 0.0)
    else:
        parent, H = None, size
        loc = tuple(Vector(at) + Vector((0, -lift, 0)))
    root = props._empty(nm, parent, loc)
    root.rotation_euler = (math.pi / 2, 0, 0)       # drawing XY -> anchor XZ, drawing +Z -> anchor -Y
    draw = props._empty(nm + '_draw', root)
    pc = _PCh(nm, spec)
    R, bw, bh = pc.R, pc.body_w, pc.body_h
    body = props._empty(nm + '_body', draw)
    tor = blob(0, bh / 2 - 0.02, bw, bh, top=spec.get('body_top', 0.78), bottom=1.0)
    fill(f'{nm}_torso', tor, spec['body_mat'], body, 0)
    stroke(f'{nm}_torsoO', tor, pc.ow, flat(INK), body, LAYER * 3, closed=True)
    pc.torso_pts = tor
    for i, dec in enumerate(spec.get('torso_decor', [])):
        dec(pc, body, LAYER * (4 + i))
    hy = bh - 0.05 + R * 0.92
    hg = props._empty(nm + '_head', body, (0, hy, LAYER * 16))
    pc.head_obj = hg
    for back in spec.get('hair_back', []):
        back(pc, hg, -LAYER)
    hp = wobble_circle(0, 0, R, seed=spec.get('seed', 0.7))
    fill(f'{nm}_headF', hp, shaded_head(spec.get('skin', '#f7f7f5'), spec.get('skin_shade', '#d5d9df'), nm + '_skin'), hg, 0)
    for i, hd in enumerate(spec.get('head_decor', [])):
        hd(pc, hg, LAYER * (1 + i))
    stroke(f'{nm}_headO', hp, pc.ow * 1.05, flat(INK), hg, LAYER * 6, closed=True)
    from cutout import _face_parts
    parts = _face_parts(pc, R, LAYER * 8)
    want = dict(zip(('eyes', 'brows', 'mouth'), parse_face(face) or (spec.get('eyes'), spec.get('brows'), spec.get('mouth'))))
    for kind, opts in parts.items():
        for opt, obs in opts.items():
            if opt != want[kind]:
                for ob in obs:
                    bpy.data.objects.remove(ob, do_unlink=True)
    for i, hd in enumerate(spec.get('head_top', [])):
        hd(pc, hg, LAYER * (12 + i))
    # framing: shoulders cut at crop*bh sit on the picture's bottom edge, head top ~8% under the top edge
    y_cut = bh * crop
    top = hy + R * 1.22
    k = 0.94 * H / (top - y_cut)
    draw.scale = (k, k, k)
    draw.location = (0, -H / 2 - k * y_cut, 0)
    W = aspect * H
    rect = (-W / 2 / k, W / 2 / k, y_cut, y_cut + H / k)
    if bg:
        fill(f'{nm}_bg', [(rect[0], rect[2]), (rect[1], rect[2]), (rect[1], rect[3]), (rect[0], rect[3])], flat(bg), draw,
             -LAYER * 3)
        fill(f'{nm}_halo', ellipse(0, hy - 0.02, R * 1.9, R * 1.75, 40), flat(bg2), draw, -LAYER * 2)
    objs = list(draw.children_recursive)
    _clip(objs, draw, rect)
    for ob in objs:
        ob.visible_shadow = False
    root['look'] = look
    return root


def _prop(ctx, A, kind, side, b, t=None, **kw):
    """One prop per (kind, hand): pour then present reuses the same jug (it stays uncorked). kw go to props.make
    (e.g. cork=False). If an earlier beat already drew the prop corked and this one wants it open, an uncorked twin
    takes over from t (the corked one hides)."""
    import props
    A.props = getattr(A, 'props', {})
    key = (kind, side)
    kw = dict(b.get('prop_kw', {}), **kw)            # e.g. {"col": "#ffffff"} for a mug, {"fill": 0.7} for a glass
    if kind in props.HANDED and side == -1:
        kw.setdefault('flip', True)
    mk = lambda: props.make(ctx, kind, parent=A.ch.hands[side], loc=(0, 0.02, LAYER * b.get('prop_layer', 3)),
                            scale=b.get('prop_scale', 1.0), **kw)
    old = A.props.get(key)
    if old is None:
        A.props[key] = mk()
    elif kw.get('cork') is False and old.get('cork', False):
        new = mk()
        f = F(t if t is not None else b['t'])
        props.key_hide([old] + list(old.children_recursive), [(f - 30000, False), (f, True)])
        props.key_hide([new] + list(new.children_recursive), [(f - 30000, True), (f, False)])
        A.props[key] = new
    return A.props[key]


def _steps(t0, t1, dt):
    out, t = [], t0
    while t <= t1 + 1e-6:
        out.append(t)
        t += dt
    return out


def _walk_cycle(A, t0, t1, period, amp):
    ch = A.ch
    L = ch.spec.get('leg_len', 0.78)
    hx = ch.spec.get('hip_x', 0.05)
    rig = getattr(ch, 'head_rig', None)
    for k, tt in enumerate(_steps(t0, t1, period / 4)):
        ph = k * math.pi / 2
        s = math.sin(ph)
        away = hasattr(rig, 'is_back') and rig.is_back(F(tt))     # pebble back view: walking away from us
        for side in (-1, 1):
            sw = s * side * amp
            if away:     # seen from behind: legs stay under the hips, the lifting leg's lower half folds up behind it
                up = max(0.0, sw) * 0.15
                x = side * hx + side * 0.006
                ch.leg(side, [(side * hx, 0.02), (side * hx + side * (0.012 + 0.2 * up), -L * 0.5 + up * 0.2),
                              (x, -L + 0.03 + up), (x, -L + 0.004 + up)], F(tt))
            else:
                ch.leg(side, [(side * hx, 0.02), (side * hx + sw * 0.06, -L * 0.5 + abs(s) * 0.03),
                              (side * hx + sw * 0.13, -L + 0.02 + max(0, sw) * 0.06), (side * hx + sw * 0.13 + 0.05, -L + max(0, sw) * 0.06)], F(tt))
            A.key_arm(side, -75 - 18 * sw, tt, 0.95, 0.15)
        ch.key_body(F(tt), dy=0.025 * abs(math.cos(ph)), rot=0.06 * s)
    for side in (-1, 1):
        ch.leg(side, ch.leg_pts(side, 0), F(t1 + 0.05))
    A.body_busy.append((t0, t1)); A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1)); A.leg_busy.append((t0, t1))


def _swing(ctx, A, b, t0, t1):
    ch = A.ch
    sc = ctx.scene
    sc.frame_set(F(t0))
    p0 = ch.root.matrix_world.translation.copy()
    land = ctx.anchors[b['to']].matrix_world.translation.copy() + Vector(b.get('to_offset', [0, 0, 0]))
    pivot = (p0 + land) / 2 + Vector((0, 0, b.get('pivot_h', 9.0)))
    mw = ch.root.matrix_world.copy()
    ch.root.parent = None
    ch.root.matrix_world = mw
    ch.root.scale = mw.to_scale()
    n = max(2, int((t1 - t0) * 30 / 2))
    rope_pts = []
    for i in range(n + 1):
        u = i / n
        e = u * u * (3 - 2 * u)
        p = p0.lerp(land, e) + Vector((0, 0, -math.sin(math.pi * e) * b.get('sag', 2.5)))
        ch.root.location = p
        ch.root.keyframe_insert('location', frame=F(t0) + int(round(u * (F(t1) - F(t0)))))
        rope_pts.append((F(t0) + int(round(u * (F(t1) - F(t0)))), p))
    A.key_arm(1, 80, t0, 1.1, 0.05, clear=False); A.key_arm(1, 80, t1, 1.1, 0.05, clear=False)
    A.key_arm(-1, 20, t0, 0.9, 0.4); A.key_arm(-1, 20, t1, 0.9, 0.4)
    for side in (-1, 1):
        ch.leg(side, [(side * 0.05, 0.02), (side * 0.12, -0.25), (side * 0.10, -0.45), (side * 0.16, -0.50)], F(t0 + 0.1))
    A.arm_busy[1].append((t0, t1)); A.arm_busy[-1].append((t0, t1)); A.leg_busy.append((t0, t1))
    # rope: a 2-point world-space curve from pivot to the raised hand
    cu = bpy.data.curves.new(ch.name + '_rope', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.018
    sp = cu.splines.new('POLY'); sp.points.add(1)
    ob = bpy.data.objects.new(ch.name + '_rope', cu); sc.collection.objects.link(ob)
    ob.data.materials.append(flat('#8a5a2b'))
    H = (ch.spec.get('leg_len', .78) + ch.spec.get('body_h', .42)) * ch.root.scale.z + 0.3
    for f, p in rope_pts:
        sp.points[0].co = (*pivot, 1); sp.points[1].co = (p.x, p.y, p.z + H, 1)
        sp.points[0].keyframe_insert('co', frame=f); sp.points[1].keyframe_insert('co', frame=f)


# ------------------------------------------------------------------ physical actions (ship-aware)

def _ship_of(ob):
    """(ship root, ship id) of the ship an object stands on (walks the parent chain: anchor -> '<id>_ship')."""
    p = ob
    while p is not None:
        if p.parent is None and p.name.endswith('_ship'):
            return p, p.name[:-5]
        p = p.parent
    return None, None


def _ship_roots(ctx):
    out = {}
    for k, a in ctx.anchors.items():
        if k.endswith('.ship') and a.parent is not None:
            out[k[:-5]] = a.parent
    return out


class _Sampler:
    """World matrices of objects at many frames (one frame_set per frame; heavy sea modifiers muted)."""

    def __init__(self, ctx, objs, frames):
        sc = ctx.scene
        cur = sc.frame_current
        mods = [(m, m.show_viewport) for m in ctx._solve_hidden]
        for m, _ in mods:
            m.show_viewport = False
        self.m = {id(o): {} for o in objs}
        for f in frames:
            sc.frame_set(f)
            for o in objs:
                self.m[id(o)][f] = o.matrix_world.copy()
        for m, v in mods:
            m.show_viewport = v
        sc.frame_set(cur)

    def mat(self, o, f):
        return self.m[id(o)][f]

    def pos(self, o, f):
        return self.m[id(o)][f].translation.copy()


def _pour_sea(ctx, A, b, t0, t1, side, jug):
    """Pour over the side, straight down into the sea. The hand reaches out over the rail (rubber-hose arm hooked to a
    ship-space reach point) far enough that a vertical stream clears the hull, cap and rail at every height; the open
    jug is tipped mouth-down and the stream falls from its mouth to <actor>.pour_tip = the point on the sea under the
    spout + a small wind drift (b['drift'] = [dx, dy] ship-local metres at sea level, default [0, -0.7]: 0.7 m aft,
    since the wind blows from ahead). The tip follows the spout, so the stream stays vertical whatever the camera
    does to the card holding the jug."""
    import props, fx
    from sets import ship as shp
    ch = A.ch
    sc = ctx.scene
    root, sid = _ship_of(ch.root)
    if root is None:
        print(f'[pour] {A.id}: not standing on a ship; falling back to the straight-down pour')
        b = dict(b); b.pop('into')
        return act(ctx, A, dict(b, t=t0), t1)
    sc.frame_set(F(t0))
    bpy.context.view_layer.update()
    inv = root.matrix_world.inverted()
    pl = inv @ ch.root.matrix_world.translation             # feet, ship-local
    sgn = -1.0 if pl.x < 0 else 1.0
    s_loc = ch.root.matrix_world.to_scale().z / root.matrix_world.to_scale().z
    dx, dy = (list(b.get('drift', [0.0, -0.7])) + [0.0, 0.0])[:2]
    ps = jug.scale.x
    # 1. reach point: hand_z above the feet; outboard so that the stream from the spout (hanging ~0.21 m under the
    #    grip when the jug is tipped 135 deg) clears the hull over the whole y range the reach point can slide in.
    #    Its ship-local y follows the screen side of the pouring arm (a ghost hand in card space), clamped to
    #    +-0.45 m, so the jug is never hidden behind the body.
    hand_z = pl.z + b.get('reach_h', 1.3) * s_loc
    spout_z = hand_z - 0.23 * ps * s_loc
    yspan = 0.45
    margin = b.get('clear', 0.3)
    need = shp.pour_clear_x(pl.y - yspan, pl.y + yspan, spout_z, drift=(sgn * dx, dy), margin=margin)
    hand_x = need + b.get('reach_out', 0.08)                  # slack for the spout's small in-card offset / lean
    reach = props._empty(f'{ch.name}_reach', root, (sgn * hand_x, pl.y, hand_z))
    ghost = props._empty(f'{ch.name}_ghosthand', ch.body, (side * 0.45, A.shoulder[1] + 0.05, 0))
    mw = root.matrix_world
    X0, Y0 = mw.translation.x, mw.translation.y
    hz = root.rotation_euler.z
    S0 = mw.to_scale().y
    fc = reach.driver_add('location', 1)
    drv = fc.driver
    drv.type = 'SCRIPTED'
    for nm_, ax in (('gx', 'LOC_X'), ('gy', 'LOC_Y')):
        v = drv.variables.new(); v.name = nm_; v.type = 'TRANSFORMS'
        v.targets[0].id = ghost; v.targets[0].transform_type = ax; v.targets[0].transform_space = 'WORLD_SPACE'
    ly = f'(({-math.sin(hz):.6f})*(gx-({X0:.5f}))+({math.cos(hz):.6f})*(gy-({Y0:.5f})))/{S0:.5f}'
    drv.expression = f'{pl.y:.5f}+min({yspan},max(-{yspan},{ly}-({pl.y:.5f})))'
    # 2. the hand follows the reach point (constraint influence keyed in/out); the card's own arm is swapped for a
    #    world-space rubber-hose arm (shoulder on the card -> hand) for the pour, since hooks don't deform a curve
    #    parented to a camera-facing card reliably.
    hand = ch.hands[side]
    cl = hand.constraints.new('COPY_LOCATION'); cl.target = reach
    fa, fb = F(t0), F(t1)
    for f, v in [(fa - 1, 0.0), (fa + 7, 1.0), (fb, 1.0), (fb + 7, 0.0)]:
        cl.influence = v; cl.keyframe_insert('influence', frame=f)
    sx_, sy_ = side * A.shoulder[0], A.shoulder[1]
    sh = props._empty(f'{ch.name}_wshoulder{side}', ch.body, (sx_, sy_, LAYER * 12))
    mid = fx.lerp_empty(f'{ch.name}_welbow{side}', sh, hand, 0.5)
    bow = props._empty(f'{ch.name}_welbowb{side}', mid, (0, 0, 0.06))
    warm = fx.rope_curve(f'{ch.name}_warm{side}', hooks=[sh, bow, hand], radius=ch.lw / 2, col=INK, outline=0.0,
                         shadow=True)
    win = (fa - 2, fb + 8)
    props.key_hide([warm], [(fa - 30000, True), (win[0], False), (win[1], True)])
    props.key_hide([ch.arms[side]], [(fa - 30000, False), (win[0], True), (win[1], False)])
    A.key_arm(side, 10, t0 - 0.05, 1.0, 0.15); A.key_arm(side, 10, t1 + 0.3, 1.0, 0.15)
    A.key_arm(-side, 20, t0, 0.8, 0.3); A.key_arm(-side, 20, t1, 0.8, 0.3)
    for k, tt in enumerate(_steps(t0 + 0.2, t1, 0.4)):       # lean toward the rail a little
        ch.key_body(F(tt), dy=0.0, rot=-side * (0.06 + 0.015 * (k % 2)))
    A.body_busy.append((t0, t1))
    # 3. tip the open jug mouth-down (135 deg: the mouth hangs right under the grip, body beside the hand)
    tl = -b.get('tilt', 135)
    props.tilt(ctx, jug, [(t0, -15), (t0 + 0.35, tl), (t1, tl), (t1 + 0.25, 0)])
    sp = props.handle(jug, 'spout') or jug
    sp['size'] = 0.8
    ctx.anchors[f'{A.id}.spout'] = sp
    # 4. the target on the sea: under the spout (world x, y) + the wind drift (ship heading applied), z = 0
    wdx = (dx * math.cos(hz) - dy * math.sin(hz)) * S0
    wdy = (dx * math.sin(hz) + dy * math.cos(hz)) * S0
    tip = ctx.anchor(f'{A.id}.pour_tip', (wdx, wdy, 0.0), 1.5)
    ct = tip.constraints.new('COPY_LOCATION'); ct.target = sp
    ct.use_z = False; ct.use_offset = True
    props.pour_stream(ctx, sp, t0 + 0.3, t1, target=tip, length=b.get('length'), width=b.get('stream_w', 0.06))
    # 5. splashes where it hits the water, optional slick spreading from there
    k = 0
    for ts in _steps(t0 + 0.55, t1 - 0.1, b.get('splash_every', 0.6)):
        fx.splash(ctx, tip, ts, scale=b.get('splash_scale', 0.9), seed=3 + k)
        k += 1
    nominal = mw @ Vector((sgn * hand_x + dx, pl.y + dy, 0.0))
    if b.get('slick'):
        from sets import slick
        slick.patch(ctx, at=(nominal.x, nominal.y), r=b.get('slick_r', 2.5), appear=[t0 + 0.5, t1 + 0.5],
                    name=f'{A.id}_slick')
    A.arm_busy[side].append((t0, t1 + 0.3)); A.arm_busy[-side].append((t0, t1))
    print(f'[pour] {A.id}: straight down into the sea on {"port" if sgn < 0 else "starboard"} of {sid}; hand '
          f'ship-local ({sgn * hand_x:.2f}, {pl.y:.2f}+-{yspan}, {hand_z:.2f}), drift ({dx:.2f}, {dy:.2f}), '
          f'stream clears hull/rail by >= {margin + hand_x - need:.2f} m (minus the spout\'s in-card offset)')


def _swing_pivot(ctx, A, b, t0, t1):
    """Rope swing from a real pivot (e.g. pirate.yard_starboard): pendulum on a circle of radius |grip - pivot| in
    the vertical plane through the pivot toward the landing anchor, release over the landing deck, short ballistic
    drop + squash. Rope = pivot -> hand while swinging; afterwards its end swings back and hangs below the pivot."""
    import props, fx
    from sets import ship as shp
    ch = A.ch
    side = {'r': 1, 'l': -1, 1: 1, -1: -1}.get(b.get('side', 'r'), 1)
    piv = ctx.anchors[b['pivot']]
    land_a = ctx.anchors[b['to']]
    off = Vector(b.get('to_offset', [0, 0, 0]))
    ships = _ship_roots(ctx)
    fA, fB = ctx.fr0 - 10, ctx.fr1 + 10
    frames = list(range(fA, fB + 1))
    start_parent = ch.root.parent
    objs = [piv, land_a] + ([start_parent] if start_parent is not None else []) + list(ships.values())
    smp = _Sampler(ctx, objs, frames)
    s = (start_parent.matrix_world.to_scale().z if start_parent is not None else 1.0) * ch.root.scale.z
    loc0 = Vector(ch.root.location)

    def feet0(f):        # where the actor stands before the swing (riding its start anchor)
        return (smp.mat(start_parent, f) @ loc0) if start_parent is not None else loc0.copy()

    g_ang, g_reach = 82, 1.15
    hp = A.arm_pts(side, g_ang, g_reach, 0.05, clear=False)[-1]
    Hg = (ch.hip_y + hp[1]) * s
    drop = b.get('drop', 0.36)
    rel = b.get('release')
    if rel is None:
        t_rel = max(t0 + 0.45, t1 - drop - 0.1)
    elif rel <= 1.0:
        t_rel = t0 + rel * (t1 - t0)
    else:
        t_rel = float(rel)
    f0, fr = F(t0), F(t_rel)
    fl = F(t_rel + drop)
    P0 = smp.pos(piv, f0)
    grip0 = feet0(f0) + Vector((0, 0, Hg))
    L0 = smp.pos(land_a, f0) + off
    d = Vector((L0.x - P0.x, L0.y - P0.y, 0)).normalized()
    n = Vector((-d.y, d.x, 0))
    rv = grip0 - P0
    R = rv.length
    h0, l0, v0 = rv.dot(d), rv.dot(n), rv.z
    rp0 = math.hypot(h0, v0)
    th0 = math.atan2(h0, -v0)
    # release is planned in the frame of the release moment (the pivot rides its ship's roll; storms move a yard tip
    # by metres): first point along the swing line that is >= 0.6 m inside the landing ship's bulwark
    Pr = smp.pos(piv, fr)
    Lr = smp.pos(land_a, fr) + off
    h_land = (Lr - Pr).dot(d)
    lroot, lsid = _ship_of(land_a)
    lm = smp.mat(lroot, fr).inverted() if lroot is not None else None
    carry = b.get('carry', 0.45)
    ys, yb = shp.y_range()

    def plan(inb, lift=0.0):
        h06 = None
        if lm is not None:
            for i in range(-200, 400):
                h = i * 0.02
                q = lm @ (Pr + d * h + Vector((0, 0, Lr.z - Pr.z)))
                if abs(q.x) <= shp.hull_x(q.y, shp.rail_top(q.y)) - inb:
                    h06 = h
                    break
        h_r = max(h06 if h06 is not None else h_land - 0.3, h_land - carry)
        h_r = min(h_r, h_land) if inb <= 0.6 else h_r
        kmax = 0.97
        Re = R - lift
        th_r = math.asin(min(kmax, h_r / Re))
        stretch = max(1.0, h_r / (Re * kmax))
        Amp = max(abs(th0), abs(th_r) + 0.05)
        ph0 = math.acos(max(-1, min(1, -th0 / Amp)))
        ph1 = math.acos(max(-1, min(1, -th_r / Amp)))

        def grip_at(f):
            u = min(1.0, max(0.0, (f - f0) / max(1, fr - f0)))
            th = -Amp * math.cos(ph0 + (ph1 - ph0) * u)
            l = l0 * (1 - core.smooth(u))
            rp = (math.sqrt(max(0.01, R * R - l * l)) - lift * core.smooth(min(1.0, 2 * u))) * (1 + (stretch - 1) * core.smooth(u))
            P = smp.pos(piv, f)
            return P + d * (rp * math.sin(th)) + n * l + Vector((0, 0, -rp * math.cos(th)))

        feet = {}
        Fr = grip_at(fr) - Vector((0, 0, Hg))
        for f in frames:
            if f <= f0:
                feet[f] = feet0(f)
            elif f <= fr:
                feet[f] = grip_at(f) - Vector((0, 0, Hg))
            elif f <= fl:
                u = (f - fr) / max(1, fl - fr)
                Lf = smp.pos(land_a, f) + off
                p = Fr.lerp(Lf, u)
                p.z = Fr.z + (Lf.z - Fr.z) * u * u + 0.35 * u * (1 - u)
                feet[f] = p
            else:
                feet[f] = smp.pos(land_a, f) + off
        # clearance check against every ship's rails (ship-local, at each frame)
        worst, warn, need = 9.0, [], 0.0
        for sid_, sroot in ships.items():
            prev = None
            for f in range(f0, fl + 1):
                q = smp.mat(sroot, f).inverted() @ feet[f]
                inside_y = ys + 0.2 < q.y < yb - 0.2
                hx = shp.hull_x(q.y, shp.rail_top(q.y)) if inside_y else 0.0
                ins = inside_y and abs(q.x) < hx + 0.12
                if prev is not None and ins != prev and inside_y:     # crossing this ship's side
                    m_ = q.z - shp.rail_top(q.y)
                    worst = min(worst, m_)
                    if m_ < 0.15:
                        warn.append(f'crosses {sid_} rail {m_:+.2f} m at frame {f}')
                        if f <= fr:
                            need = max(need, 0.25 - m_)
                if ins and abs(q.x) < hx - 0.1 and q.z < shp.deck_z(q.y) - 0.05 and f < fl:
                    warn.append(f'inside {sid_} hull at frame {f} (z {q.z:.2f})')
                prev = ins
        return feet, warn, worst, th_r, stretch, grip_at, need

    # cartoon licence when the ships' roll/bob would drag the arc through a rail: the boarder hauls himself up the
    # rope mid-swing (rope effectively shortened by `lift` at the bottom of the arc), release further inboard
    lift = 0.0
    for attempt in range(4):
        for inb in (0.6, 0.9, 1.2, 1.6, 2.0):
            feet, warn, worst, th_r, stretch, grip_at, need = plan(inb, lift)
            if not warn or need > 0:
                break
        if not warn or need <= 0:
            break
        lift = min(R * 0.5, lift + need)
    if stretch > 1.25:
        print(f'[swing] WARN {A.id}: landing too far for the rope (needs x{stretch:.2f} reach)')
    if warn:
        print(f'[swing] WARN {A.id}: ' + '; '.join(warn[:4]))
    else:
        print(f'[swing] {A.id}: path clear of all rails (min margin {worst:.2f} m), R={R:.2f} m, release at '
              f'{t_rel:.2f}s ({math.degrees(th_r):.0f} deg, {inb:.1f} m inboard), lands {t_rel + drop:.2f}s'
              + (f', hauls up {lift:.2f} m mid-swing' if lift else ''))
    # body in world space for the whole take (keyed per frame)
    ch.root.parent = None
    ch.root.scale = (s, s, s)
    with props.interp('LINEAR'):
        for f in frames:
            ch.root.location = feet[f]
            ch.root.keyframe_insert('location', frame=f)
    # ---- pose
    t_land = t_rel + drop
    tA = min(t0 - 0.3, ctx.t0 - 0.3)
    A.key_arm(side, g_ang, tA, g_reach, 0.05, clear=False); A.key_arm(side, g_ang, t_rel, g_reach, 0.05, clear=False)
    A.key_arm(-side, 20, t0 - 0.05, 0.9, 0.4); A.key_arm(-side, 35, t_rel, 0.9, 0.4)
    A.key_arm(side, 60, t_rel + 0.12, 1.0, 0.2); A.key_arm(-side, 60, t_rel + 0.12, 1.0, 0.2)
    A.key_arm(side, 45, t_land + 0.15, 0.95, 0.2); A.key_arm(-side, 45, t_land + 0.15, 0.95, 0.2)
    for sd in (-1, 1):
        ch.leg(sd, ch.leg_pts(sd, 0), F(t0) - 2)
        ch.leg(sd, [(sd * 0.05, 0.02), (sd * 0.12, -0.25), (sd * 0.10, -0.45), (sd * 0.16, -0.50)], F(t0) + 4)
        ch.leg(sd, [(sd * 0.05, 0.02), (sd * 0.10, -0.30), (sd * 0.07, -0.58), (sd * 0.13, -0.62)], fl - 3)
        ch.leg(sd, ch.leg_pts(sd, 0), fl)
    ch.key_body(F(t0) - 2, 0, 0)
    for k, tt in enumerate(_steps(t0, t_rel, 0.25)):
        ch.key_body(F(tt), dy=0, rot=-0.10 * side * math.cos(k))
    ch.key_body(fl - 1, dy=0, rot=0)
    ch.key_body(fl + 1, dy=-0.06, rot=0, sx=1.14, sy=0.80)
    ch.key_body(fl + 5, dy=0.07, rot=0, sx=0.95, sy=1.06)
    ch.key_body(fl + 9, dy=0, rot=0)
    A.arm_busy[1].append((tA, t_land + 0.15)); A.arm_busy[-1].append((tA, t_land + 0.15))
    A.leg_busy.append((t0, t_land)); A.body_busy.append((t0 - 0.1, t_land + 0.3))
    # ---- rope: pivot -> (hand | free end swinging back)
    sc = ctx.scene
    hand = ch.hands[side]
    end = props._empty(uname_rope(ch.name + '_ropeend'))
    cl = end.constraints.new('COPY_LOCATION'); cl.target = hand
    cl.influence = 1.0; cl.keyframe_insert('influence', frame=fr)
    cl.influence = 0.0; cl.keyframe_insert('influence', frame=fr + 1)
    w = math.sqrt(9.8 / max(0.5, R)) * 1.25
    epos = {}
    for f in frames:
        P = smp.pos(piv, f)
        if f <= fr:
            epos[f] = grip_at(f)
        else:
            tau = (f - fr) / 30.0
            psi = th_r * math.cos(w * tau) * math.exp(-tau / 1.4)
            epos[f] = P + d * (R * math.sin(psi)) + Vector((0, 0, -R * math.cos(psi)))
    cu, bows, vs = fx.rope_between(ctx, uname_rope(ch.name + '_swingrope'), piv, end, n=7, radius=b.get('rope_r', 0.024))
    with props.interp('LINEAR'):
        for f in frames:
            end.location = epos[f]
            end.keyframe_insert('location', frame=f)
            if f <= fr:
                vel = Vector((0, 0, 0))
                sag = 0.03 * R
            else:
                vel = (epos.get(f + 1, epos[f]) - epos.get(f - 1, epos[f])) * 0.5
                sag = 0.05 * R
            for bw, v in zip(bows, vs):
                bow = (-vel * 2.2 + Vector((0, 0, -sag))) * (4 * v * (1 - v))
                if bow.length > 0.6:
                    bow = bow.normalized() * 0.6
                bw.location = bow
                bw.keyframe_insert('location', frame=f)
    ctx.anchors[f'{A.id}.rope_pivot'] = piv
    return cu


_rope_n = {}


def uname_rope(base):
    _rope_n[base] = _rope_n.get(base, 0) + 1
    return f'{base}{_rope_n[base]}'


def idle_fill(ctx, A):
    """Bob/lean/arm-sway + blinks wherever no action owns the body/arms."""
    ch = A.ch
    import poses
    poses.finalize(ctx, A)
    _apply_vis(ctx, A)
    k = 0
    ph = (hash(A.id) % 100) / 15.0
    for tt in _steps(ctx.t0 - 0.3, ctx.t1 + 0.3, 0.3):
        if not _busy(A.body_busy, tt):
            ch.key_body(F(tt), dy=0.008 * math.sin(k * 1.7 + ph), rot=0.03 * math.sin(k * 0.9 + ph))
        for side in (-1, 1):
            if not _busy(A.arm_busy[side], tt):
                A.key_arm(side, -78 + 4 * math.sin(k * 0.8 + side + ph), tt, 0.95, 0.15)
        k += 1
    # blinks (none for "blink": false actors, inside "blink": false beats, or while a stare face shows)
    t = ctx.t0 + 0.7 + (hash(A.id) % 7) * 0.2
    stare = lambda tt: [v for t_, v in getattr(A, 'stare_log', [(0, False)]) if t_ <= tt + 1e-6][-1:] == [True]
    while t < ctx.t1:
        e0, e1 = A.face_at(t)[0], A.face_at(t + 0.1)[0]
        if not getattr(A, 'blink', True) or _busy(getattr(A, 'no_blink', []), t) or stare(t) or stare(t + 0.1):
            pass
        elif e0 == e1 and e0 not in ('closed', 'happy') and not any(abs(tt - t) < 0.25 for tt, _ in A.face_log):
            A.ch.set_face('closed', None, None, F(t))
            A.ch.set_face(e0, None, None, F(t + 0.1))
        t += 2.3 + (hash(A.id + str(int(t))) % 10) * 0.1
