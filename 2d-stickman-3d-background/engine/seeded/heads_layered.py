# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
# Engine copy of face-test/heads_layered.py (itself a layered copy of face-source/test/heads.py), with brow mixing,
# per-character shock, per-role talk shapes and head geometry export. Never use TYCOON or STATESMAN below.
# Layered, for rigging: head() returns named layers, every layer has its own
# random stream (so swapping eyes or a mouth cannot move the hair), plus a blink and two talking mouths.
# Seeded caricature head generator (three-quarter view), plain SVG.
# Two seeds: `ident` fixes WHO the character is (proportions, nose, hair, beard, how many wrinkles),
# `hand` is the draw-to-draw wobble (uneven ovals, wrinkle breaks, line ends), so every drawing differs a little
# but the character stays recognisable. Expressions swap eyes, brows, mouth and extra lines on the same head.
import math, random

INK = '#151413'; SKIN = '#eceae4'; SKIN_SH = '#cfccc4'
# hats: 'hood' is parked (reads as a fin in three-quarter view)
HAIR_STYLES = ['centre', 'side', 'fringe', 'slick', 'receding', 'messy', 'curly', 'bald', 'tufts']
HAIRS = ['#3a2416', '#5b3a22', '#9a5a2c', '#2b2420', '#7d6a55', '#b8b2a8', '#6b2f1c']


# ---------- geometry helpers
def bez(p, t):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = p
    u = 1 - t
    return (u**3*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t**3*x3, u**3*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t**3*y3)

def taper(p, w, col=INK, t0=0.0, t1=1.0, ends=(0.1, 0.1), n=18):
    """ink stroke along the cubic p from t0 to t1, thick in the middle, thin at the tips"""
    pts = [bez(p, t0 + (t1 - t0) * i / n) for i in range(n + 1)]
    L, R = [], []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(n, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        t = i / n
        k = max(math.sin(math.pi * t) ** 0.7, ends[0] if t < .5 else ends[1])
        L.append((x + nx * w * k / 2, y + ny * w * k / 2)); R.append((x - nx * w * k / 2, y - ny * w * k / 2))
    return '<path d="M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in L + R[::-1]) + f'Z" fill="{col}"/>'

def broken(p, w, rng, pieces=None, col=INK):
    """the same line drawn as 1-3 pieces with small gaps: reads as a quick hand stroke"""
    w *= INNER
    k = pieces or rng.choice([1, 2, 2, 3])
    cuts = sorted(rng.uniform(0.25, 0.75) for _ in range(k - 1))
    edges = [0.0] + cuts + [1.0]; out = []
    for i in range(k):
        a = edges[i] + (rng.uniform(0.03, 0.08) if i else rng.uniform(0, 0.06))
        b = edges[i + 1] - (rng.uniform(0.03, 0.08) if i < k - 1 else rng.uniform(0, 0.06))
        if b - a > 0.08: out.append(taper(p, w * rng.uniform(0.85, 1.15), col, a, b))
    return ''.join(out)

def darker(hexc, f=0.55):
    c = [int(hexc[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join(f'{int(v * f):02x}' for v in c)

def weird(pts, rng, n, amp=9, cx=0, cy=0):
    """push a few outline points out or in (bumps, notches, a stray tuft): the 'slightly odd' hand outline"""
    pts = list(pts)
    for i in rng.sample(range(1, len(pts) - 1), min(n, len(pts) - 2)):
        x, y = pts[i]; dx, dy = x - cx, y - cy; l = math.hypot(dx, dy) or 1
        a = rng.choice([1, 1, -0.6]) * rng.uniform(0.6, 1) * amp
        pts[i] = (x + dx / l * a, y + dy / l * a)
    return pts

def smooth(pts, closed=True):
    """Catmull-Rom through pts -> cubic path"""
    n = len(pts); d = f'M{pts[0][0]:.1f},{pts[0][1]:.1f}'
    rng_ = range(n) if closed else range(n - 1)
    for i in rng_:
        p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        if not closed:
            p0 = pts[max(i - 1, 0)]; p3 = pts[min(i + 2, n - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
    return d + ('Z' if closed else '')

def blob(cx, cy, rx, ry, rng, wob=0.12, n=10, rot=0.0):
    """uneven oval: an ellipse whose radius wobbles a little at each of n points"""
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = 1 + rng.uniform(-wob, wob)
        x, y = rx * r * math.cos(a), ry * r * math.sin(a)
        pts.append((cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)))
    return pts


def _samples(pts, closed=True, per=10):
    """Catmull-Rom through pts as a dense polyline (the same curve smooth() draws)"""
    n = len(pts); out = []
    for i in (range(n) if closed else range(n - 1)):
        p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        if not closed:
            p0 = pts[max(i - 1, 0)]; p3 = pts[min(i + 2, n - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        out += [bez((p1, c1, c2, p2), j / per) for j in range(per)]
    return out

def marker(pts, w, rng, col=INK):
    """Closed felt-tip outline: heavier on bends and where the pen lands, thinner on long fast runs, with a slow wobble."""
    w *= OUTER
    s = _samples(pts); n = len(s)
    turn = []
    for i in range(n):
        ax, ay = s[i][0] - s[i - 4][0], s[i][1] - s[i - 4][1]; bx, by = s[(i + 4) % n][0] - s[i][0], s[(i + 4) % n][1] - s[i][1]
        turn.append(abs(math.atan2(ax * by - ay * bx, ax * bx + ay * by)))
    top = max(turn) or 1
    soft = [sum(turn[(i + d) % n] for d in range(-8, 9)) / 17 / top for i in range(n)]    # 0 on straights, towards 1 on bends
    ph = [rng.uniform(0, 6.28) for _ in range(3)]; start = rng.randrange(n)
    outer, inner = [], []
    for i in range(n):
        a, b = s[i - 2], s[(i + 2) % n]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1
        t = 2 * math.pi * i / n
        slow = 0.09 * math.sin(2 * t + ph[0]) + 0.06 * math.sin(5 * t + ph[1]) + 0.04 * math.sin(9 * t + ph[2])
        d = min((i - start) % n, (start - i) % n) / n
        land = 0.38 * math.exp(-(d / 0.018) ** 2)                                                  # where the pen touched down
        k = max(0.55, 0.74 + 0.85 * soft[i] + slow + land)
        hw_ = w * k / 2
        outer.append((s[i][0] - dy / l * hw_, s[i][1] + dx / l * hw_)); inner.append((s[i][0] + dy / l * hw_, s[i][1] - dx / l * hw_))
    ring = lambda q: 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in q) + 'Z'
    return f'<path d="{ring(outer)}{ring(inner[::-1])}" fill="{col}" fill-rule="evenodd"/>'

MARKER = True
PUPIL = 1.6       # bigger pupils read on a phone
OUTER = 1.28      # silhouette lines (face, hair, ear, beard) get heavier
INNER = 0.78      # creases and wrinkles get finer
BROW_K = 1.35     # thicker brows
BROW_GAP = 9      # distance from eye to brow (was 16)

# ---------- identity
def identity(seed, **over):
    r = random.Random(seed)
    I = dict(
        rx=r.uniform(64, 96), ry=r.uniform(100, 138), jaw=r.uniform(0.6, 1.12), chin=r.uniform(-8, 18), fore=r.uniform(0.85, 1.15),
        nose=r.uniform(28, 72), nose_hook=r.uniform(-0.3, 0.8), nose_type=r.choice(['hook', 'hook', 'bulb', 'long', 'button']),
        eye_y=r.uniform(-40, -8), eye_gap=r.uniform(0.34, 0.5),
        eye_w=r.uniform(15, 26), eye_h=r.uniform(7, 13), pupil=r.uniform(3.0, 5.0), brow_w=r.uniform(5, 13),
        bulge=r.uniform(0.6, 1.0) if r.random() < 0.45 else r.uniform(0, 0.3),
        mouth_w=r.uniform(22, 46), mouth_y=r.uniform(58, 84), lip=r.uniform(0, 1),
        teeth=r.choice(['none', 'none', 'none', 'top', 'bottom']), teeth_n=r.choice([2, 2, 3]), teeth_seed=r.randrange(10**6),
        wr=r.choice([2, 3]), bags=r.choice([1, 2]), age=r.uniform(0.3, 1.0),
        hair=r.choice(HAIRS), hair_style=r.choice(HAIR_STYLES), hair_len=r.choice(['short', 'short', 'mid', 'long']),
        vol=r.uniform(4, 16), hair_weird=r.choice([1, 2, 3]),
        beard=r.choice(['none', 'none', 'full', 'goatee', 'moustache', 'stubble']),
        hat=r.choice(['none'] * 9 + ['cap']), ear=r.uniform(0.9, 1.15), crown=False,
        asym=r.uniform(-4, 4), skin=SKIN, skin_sh=SKIN_SH,
    )
    I.update(over); return I

KING = dict(rx=84, ry=118, jaw=0.9, chin=6, nose=40, nose_hook=0.45, eye_y=-20, eye_gap=0.42, eye_w=22, eye_h=10,
            pupil=4.4, brow_w=10, mouth_w=34, mouth_y=72, lip=0.6, wr=3, bags=2, age=0.9, hair='#3a2416',
            hair_style='centre', hair_len='long', vol=10, hair_weird=2, beard='full', hat='none', ear=1.0, crown=True, asym=2, fore=1.0, nose_type='hook', bulge=0.25,
            teeth='none', teeth_n=2, teeth_seed=1)

EXPR = {
    'smug':    dict(lid=0.55, lid_far=0.62, brow=(10, -2), look=(0.45, 0.1), mouth='smirk', wide=False),
    'angry':   dict(lid=0.42, lid_far=0.42, brow=(-12, -12), look=(0.2, -0.1), mouth='grimace', wide=False, furrow=True, vein=True),
    'shocked': dict(lid=0.0, lid_far=0.0, brow=(16, 14), look=(0.0, 0.0), mouth='scream', wide=True),
    'laugh':   dict(lid=1.0, lid_far=1.0, brow=(8, 8), look=(0, 0), mouth='laugh', wide=False, closed=True),
    'sad':     dict(lid=0.35, lid_far=0.35, brow=(-6, 14), look=(-0.3, 0.4), mouth='frown', wide=False),
    'pout':    dict(lid=0.45, lid_far=0.5, brow=(-4, -7), look=(0.35, 0.0), mouth='pout', wide=False),
    'manic':   dict(lid=0.0, lid_far=0.72, brow=(20, -10), look=(0.0, 0.0), mouth='grin', wide=False, wide_side='near'),
    'warm':    dict(lid=0.12, lid_far=0.16, brow=(10, 8), look=(0.2, 0.0), mouth='smile', wide=False),
    'grin':    dict(lid=0.3, lid_far=0.35, brow=(6, 4), look=(0.2, 0.0), mouth='grin', wide=False),
}


# brow poses that can be mixed onto any eyes (expr names still work: 'angry' etc. keep their furrow and vein)
BROWS = {'flat': dict(brow=(4, 2)), 'raised': dict(brow=(10, -2)), 'angry': dict(brow=(-12, -12), furrow=True, vein=True),
         'worried': dict(brow=(-6, 14)), 'shock': dict(brow=(16, 14)), 'manic': dict(brow=(20, -10))}


def head(I, expr='smug', hand=0, yaw=0.55, x=0, y=0, s=1.0, flip=False, eyes=None, mouth=None, gaze=None, brow=None):
    rng = random.Random(f'{hand}:shape')
    marks = []
    def sec(name):
        nonlocal rng
        rng = random.Random(f'{hand}:{name}')
        marks.append((name, len(o)))
    J = lambda v, a=2.2: v + rng.uniform(-a, a)
    E = dict(EXPR[expr])
    if eyes == 'blink': E['blink'] = True
    if mouth: E['mouth'] = mouth
    if brow:
        E.pop('furrow', None); E.pop('vein', None)
        E.update(BROWS[brow])
    S = I.get('shock') if E.get('wide') else None   # shocked differs per character: eye size, pupils, brows, mouth
    if S and brow in (None, 'shock'): E['brow'] = tuple(S['brow'])
    ink = lambda name: random.Random(f'{hand}:ink:{name}')
    GAZE = {'forward': (0.85, 0.0), 'back': (-0.85, 0.0), 'up': (0.0, -0.75), 'down': (0.0, 0.8)}
    if gaze in GAZE: E['look'] = GAZE[gaze]
    rx, ry = I['rx'], I['ry']
    sy, cy_ = math.sin(yaw), math.cos(yaw)
    # face half-width at height y (egg: wider at the cheekbones, narrower at the jaw)
    def hw(yy):
        t = max(-1, min(1, yy / ry))
        base = math.sqrt(max(0.0, 1 - t * t)) if t < 0 else (1 - t ** 2.2) ** 0.5
        if t > 0.2: base *= 1 - (1 - I['jaw']) * (t - 0.2) / 0.8
        if t < 0: base *= 1 + (I['fore'] - 1) * min(1, -t * 1.5)
        return rx * max(base, 0.05)
    def px(phi, yy):  # point on the face at longitude phi, height yy
        return hw(yy) * math.sin(phi + yaw)
    mid = lambda yy: px(0, yy)
    o = []
    tr = f'translate({x},{y}) scale({-s if flip else s},{s})'
    o.append(f'<g transform="{tr}">')

    # ---- outline points: near side smooth (left), far side carries the profile bumps (right)
    near, far = [], []
    for k in range(15):
        yy = -ry + 2 * ry * k / 14
        nx = -hw(yy) * (0.98 + 0.08 * cy_ - 0.06)
        fx = hw(yy) * 0.97
        t = yy / ry
        fx += 7 * math.exp(-((t + 0.33) / 0.09) ** 2) * sy * 1.6       # brow ridge
        fx -= 6 * math.exp(-((t - I['eye_y'] / ry) / 0.07) ** 2) * sy * 1.6  # eye socket
        fx += 6 * math.exp(-((t - 0.12) / 0.10) ** 2) * sy * 1.4       # cheekbone
        fx -= 5 * math.exp(-((t - 0.45) / 0.10) ** 2) * sy * 1.4       # cheek hollow
        if t > 0.75: fx += (mid(yy) - fx) * (t - 0.75) * 1.6 + I['chin'] * (t - 0.75) * 2
        near.append((J(nx), J(yy))); far.append((J(fx), J(yy)))
    chin_pt = (J(mid(ry) * 0.6 + I['chin'] * 0.5 + 6), ry + J(4))
    outline = [(J(mid(-ry) * 0.3), -ry - 2)] + far[1:-1] + [chin_pt] + near[1:-1][::-1]
    face_d = smooth(outline)

    sec('backhair')
    # ---- hair behind: a back mass whose length comes from hair_len (curly = scalloped and bigger)
    hc = I['hair']; hs = I['hair_style']; vol = I['vol'] * (0.3 if hs == 'crop' else 1.8 if hs == 'curly' else 0.5 if hs == 'receding' else 0.25 if hs == 'slick' else 1)
    if hs not in ('bald', 'tufts', 'crop'):
        L = {'short': -ry * 0.05, 'mid': ry * 0.5, 'long': ry * 1.1}[I['hair_len'] if hs not in ('receding', 'slick') else 'short']
        top = [(-rx * 1.18 - vol, -ry * 0.25), (-rx * 1.05 - vol, -ry * 0.75), (-rx * 0.5, -ry * 1.08 - vol), (mid(-ry) * 0.3, -ry * 1.1 - vol),
               (rx * 0.6, -ry * 1.0 - vol), (rx * 1.05 + vol * 0.6, -ry * 0.6), (rx * 1.12 + vol * 0.6, -ry * 0.1)]
        if hs == 'messy':
            arc = []
            for k in range(len(top) - 1):
                (a1, b1), (a2, b2) = top[k], top[k + 1]
                arc += [(a1, b1), ((a1 + a2) / 2 * rng.uniform(1.1, 1.22), (b1 + b2) / 2 * rng.uniform(1.08, 1.2) - 6)]
            top = arc + [top[-1]]
        if hs == 'curly':
            arc = []
            for k in range(len(top) - 1):
                (a1, b1), (a2, b2) = top[k], top[k + 1]
                arc += [(a1, b1), ((a1 + a2) / 2 * 1.08, (b1 + b2) / 2 * 1.06 - 6)]
            top = arc + [top[-1]]
            top = [(x * 1.05, y - 8) if k % 2 else (x, y) for k, (x, y) in enumerate(top)]
        low = []
        if L > ry * 0.2:
            for k in range(6):  # wavy bottom edge, far side to near side
                t = k / 5
                low.append((rx * 1.05 - t * rx * 2.35, L * (0.85 + 0.15 * math.sin(t * 3)) + (10 if k % 2 else 0)))
        else:
            low = [(rx * 1.0, ry * 0.05), (-rx * 0.6, ry * 0.15), (-rx * 1.1, ry * 0.1)]
        pts = weird([(J(a, 3), J(b, 3)) for a, b in top + low], rng, I['hair_weird'], 8, 0, -ry * 0.2)
        o.append(f'<path d="{smooth(pts)}" fill="{hc}"/>' + marker(pts, 4.0, ink('backhair')) if MARKER else f'<path d="{smooth(pts)}" fill="{hc}" stroke="{INK}" stroke-width="4"/>')
        if L > ry * 0.2:
            for i in range(7):
                bx = rng.uniform(-rx * 1.15, -rx * 0.8); by = rng.uniform(-ry * 0.1, L * 0.8)
                o.append(taper(((bx, by), (bx - 5, by + 14), (bx + 3, by + 26), (bx - 3, by + 40)), 2.6, darker(hc)))
    elif I['hair_style'] == 'tufts':
        for sx in (-1, 1):
            cx = (-rx * 1.0) if sx < 0 else rx * 0.98
            pts = blob(cx, -ry * 0.05, 20, 34, rng, 0.25, 8)
            o.append(f'<path d="{smooth(pts)}" fill="{hc}" stroke="{INK}" stroke-width="3.6"/>')
    sec('ear')
    # ---- ear on the near side
    ex, ey = -hw(0) * 0.86, I['eye_y'] + 22
    ew, eh = 15 * I['ear'], 26 * I['ear']
    ear = [(ex + 2, ey - eh), (ex - ew, ey - eh * 0.8), (ex - ew * 1.2, ey), (ex - ew * 0.7, ey + eh * 0.9), (ex + 2, ey + eh * 0.8)]
    ear_pts = [(J(a), J(b)) for a, b in ear]
    o.append(f'<path d="{smooth(ear_pts)}" fill="{I["skin"]}"/>' + marker(ear_pts, 3.6, ink('ear')) if MARKER else f'<path d="{smooth(ear_pts)}" fill="{I["skin"]}" stroke="{INK}" stroke-width="3.6"/>')
    o.append(taper(((ex - 4, ey - eh * 0.5), (ex - ew * 0.8, ey - eh * 0.4), (ex - ew * 0.7, ey + eh * 0.3), (ex - 3, ey + eh * 0.4)), 2.6))

    if I['ear'] > 1.3:  # big ears also stick out past the far side
        fx_, fy_ = hw(I['eye_y'] + 22) * 0.93, I['eye_y'] + 22; ew2, eh2 = 11 * I['ear'], 24 * I['ear']
        fe = [(fx_ - 4, fy_ - eh2 * 0.7), (fx_ + ew2 * 0.9, fy_ - eh2 * 0.8), (fx_ + ew2 * 1.1, fy_), (fx_ + ew2 * 0.6, fy_ + eh2 * 0.8), (fx_ - 4, fy_ + eh2 * 0.6)]
        o.append(f'<path d="{smooth([(J(a), J(b)) for a, b in fe])}" fill="{I["skin_sh"]}" stroke="{INK}" stroke-width="3.6"/>')
    sec('skin')
    # ---- face fill, cel shadow down the far side, outline
    cid = f'f{hand}_{int(x)}_{int(y)}'
    o.append(f'<clipPath id="{cid}"><path d="{face_d}"/></clipPath>')
    o.append(f'<path d="{face_d}" fill="{I["skin"]}"/>')
    sh = [(p[0] - J(20 + 10 * sy, 4), p[1]) for p in far[2:-2]]
    sh_d = smooth([(rx * 2, -ry * 2)] + sh + [(rx * 2, ry * 2)])
    o.append(f'<g clip-path="url(#{cid})"><path d="{sh_d}" fill="{I["skin_sh"]}"/></g>')
    o.append(marker(outline, 4.4, ink('face')) if MARKER else f'<path d="{face_d}" fill="none" stroke="{INK}" stroke-width="4.4" stroke-linejoin="round"/>')

    if I.get('goggle'):  # paler skin around the eyes
        for phi in (-I['eye_gap'], I['eye_gap']):
            fs = max(0.35, math.cos(phi + yaw)) ** 0.8
            gx = px(phi, I['eye_y']); gx = min(gx, hw(I['eye_y']) * 0.8) if phi > 0 else gx
            o.append(f'<g clip-path="url(#{cid})"><path d="{smooth(blob(gx, I["eye_y"] + 2, I["eye_w"] * fs * 1.9, I["eye_h"] * 2.6, rng, 0.08, 10))}" fill="{I["goggle"]}"/></g>')
    sec('wrinkles')
    if I.get('soot'):
        # soot is soft smudges and ash specks on NORMAL skin, weighted to the edges of the face. Never an all-dark face (reads as blackface).
        sr = random.Random(f'{hand}:soot')
        fid = f'{cid}sb'
        soft = [(-.62, -.62, .34, .15, .55), (-.68, .30, .32, .24, .62), (.05, .92, .42, .13, .55), (.70, -.20, .20, .24, .5), (.15, -.92, .34, .10, .45), (-.92, -.12, .12, .22, .55)]
        o.append(f'<filter id="{fid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>'
                 f'<filter id="{fid}2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4"/></filter>'
                 f'<clipPath id="{cid}s"><path d="{face_d}"/></clipPath><g clip-path="url(#{cid}s)">')
        for u, v, a_, b_, op in soft:
            o.append(f'<path d="{smooth(blob(u * rx, v * ry, a_ * rx, b_ * ry, sr, 0.22, 11, sr.uniform(-.5, .5)))}" fill="#3b342d" opacity="{op}" filter="url(#{fid})"/>')
        for u, v, a_, b_, op in ((-.45, .40, .20, .05, .55), (-.62, -.48, .18, .04, .5), (.45, -.05, .10, .10, .4), (.28, .78, .22, .04, .5)):
            o.append(f'<path d="{smooth(blob(u * rx, v * ry, a_ * rx, b_ * ry, sr, 0.3, 9, sr.uniform(-.7, .7)))}" fill="#2a2520" opacity="{op}" filter="url(#{fid}2)"/>')
        for k in range(34):
            ang = sr.uniform(0, 6.28); r_ = sr.uniform(.55, .98)
            o.append(f'<circle cx="{math.cos(ang) * r_ * rx:.1f}" cy="{math.sin(ang) * r_ * ry:.1f}" r="{sr.uniform(.9, 2.4):.1f}" fill="#26221e" opacity="{sr.uniform(.45, .85):.2f}"/>')
        o.append('</g>')
    # ---- forehead wrinkles: 2 or 3 broken lines (more when shocked)
    n_wr = I['wr'] + (1 if E.get('wide') else 0)
    for k in range(n_wr):
        yy = J(-ry * 0.62 + k * 11, 2); a = px(-0.55, yy) + J(6, 5); b = px(0.55, yy) - J(4, 5)
        lift = J(-7 if E.get('wide') else -3, 3)
        o.append(broken(((a, yy + 3), (a + (b - a) * .33, yy + lift), (a + (b - a) * .66, yy + lift), (b, yy + 3)), 3.2 - k * 0.3, rng))

    sec('eyes')
    # ---- eyes: uneven ovals, far eye foreshortened
    lookx, looky = E['look']
    eyes_ = []
    # the two eyes never touch: measure them at resting size, slide the near eye away if the gap is too small
    def eye_rest(side, phi):
        fs = max(0.35, math.cos(phi + yaw)) ** 0.8; bg = I['bulge']; big = 1 + 0.5 * max(0, bg - 0.4)
        w = I['eye_w'] * fs * big; cy = I['eye_y'] + (I['asym'] * 0.4 if side == 'far' else 0)
        cx = px(phi, I['eye_y']) + (I['asym'] if side == 'far' else 0)
        if side == 'far':
            cx = min(cx, hw(cy) * 0.86 - w) if bg < 0.5 else hw(cy) * (0.72 + 0.22 * bg) - w * 0.3
        return cx, cy, w
    n_cx, n_cy, n_w = eye_rest('near', -I['eye_gap']); f_cx, f_cy, f_w = eye_rest('far', I['eye_gap'])
    eye_space = max(13, 0.75 * min(n_w, f_w)) + (0.28 * (n_w + f_w) if I['bulge'] >= 0.5 else 0)    # bulging eyes carry a wider socket
    lack = eye_space - ((f_cx - f_w) - (n_cx + n_w))
    near_shift = min(lack, max(0.0, (n_cx - n_w) + hw(n_cy) * 0.84)) if lack > 0 else 0.0
    gap_mid = ((n_cx - near_shift + n_w) + (f_cx - f_w)) / 2
    for side, phi in (('near', -I['eye_gap']), ('far', I['eye_gap'])):
        fs = max(0.35, math.cos(phi + yaw)) ** 0.8
        cx = px(phi, I['eye_y']) + (I['asym'] if side == 'far' else 0); cy = I['eye_y'] + (I['asym'] * 0.4 if side == 'far' else 0)
        bg = I['bulge']; big = 1 + 0.5 * max(0, bg - 0.4)
        wd = E.get('wide') or E.get('wide_side') == side   # big moments can open one eye and squint the other
        w = I['eye_w'] * fs * big * (1.25 if wd else 1) * (S['eye_w'] if S else 1); h = I['eye_h'] * big * (2.2 if wd else 1) * (S['eye_h'] if S else 1)
        if side == 'far':
            # flat eyes stay inside the face; bulging eyes sit on the far contour and break the silhouette
            cx = min(cx, hw(cy) * 0.86 - w) if bg < 0.5 else hw(cy) * (0.72 + 0.22 * bg) - w * 0.3
        else:
            cx -= near_shift
        w = max(8.0, min(w, abs(cx - gap_mid) - eye_space * 0.35))    # big eyes (shocked) stop at the nose bridge
        if bg >= 0.5 and not E.get('closed'):  # eyeball bump: a skin lid-socket around the eye, outlined
            sock = blob(cx + (2 if side == 'far' else 0), cy - 1, w * 1.28, h * 1.45 + 3, rng, 0.06, 10)
            o.append(f'<path d="{smooth(sock)}" fill="{I["skin_sh"] if side == "far" else I["skin"]}" stroke="{INK}" stroke-width="3.2"/>')
        eyes_.append((side, cx, cy, w, h, fs))
        if E.get('blink'):  # plain shut lid, unlike the happy arc of 'closed'
            o.append(taper(((cx - w * 1.05, cy + 2), (cx - w * .4, cy + 4), (cx + w * .4, cy + 4), (cx + w * 1.05, cy + 1)), 4.6))
            continue
        if E.get('closed'):
            o.append(taper(((cx - w, cy + 2), (cx - w * .4, cy - h * 1.1), (cx + w * .4, cy - h * 1.1), (cx + w, cy + 2)), 4.2))
            o.append(broken(((cx - w * .8, cy + 9), (cx - w * .3, cy + 14), (cx + w * .3, cy + 14), (cx + w * .8, cy + 9)), 2.4, rng))
            continue
        pts = blob(cx, cy, w, h, rng, 0.10, 10, rng.uniform(-0.12, 0.12))
        o.append(f'<path d="{smooth(pts)}" fill="#fbfaf6" stroke="{INK}" stroke-width="2.6"/>')
        pr = I['pupil'] * (0.65 if wd else 1) * PUPIL * (S['pupil'] if S else 1)
        if gaze == 'camera':   # the pupil sits on the part of the eyeball facing the viewer, even though the head is turned
            lookx = -math.sin(phi + yaw) * 1.05
        ppx = cx + lookx * w * 0.55 + J(0, 1); ppy = cy + looky * h * 0.5 + J(0, 0.8)
        o.append(f'<path d="{smooth(blob(ppx, ppy, pr, pr * 1.05, rng, 0.08, 7))}" fill="{INK}"/>')
        lid = E['lid_far'] if side == 'far' else E['lid']
        top = cy - h * 1.15
        if lid > 0:  # skin lid drops over the top of the eye, heavy lid line on its edge
            ly = top + 2 * h * 1.15 * lid * 0.9
            o.append(f'<path d="M{cx - w * 1.3:.1f},{top - 6:.1f} L{cx + w * 1.3:.1f},{top - 6:.1f} L{cx + w * 1.3:.1f},{ly - 1:.1f} L{cx - w * 1.3:.1f},{ly + 1:.1f}Z" fill="{I["skin_sh"] if side == "far" else I["skin"]}" clip-path="url(#{cid}e{side})"/>')
            o.insert(-1, f'<clipPath id="{cid}e{side}"><path d="{smooth(blob(cx, cy, w + 2, h + 2, random.Random(1), 0, 10))}"/></clipPath>')
            o.append(taper(((cx - w * 1.1, ly + 1), (cx - w * .4, ly - 2), (cx + w * .4, ly - 2), (cx + w * 1.1, ly)), 4.6))
        else:
            o.append(taper(((cx - w * 1.05, cy - 1), (cx - w * .5, top - 2), (cx + w * .5, top - 2), (cx + w * 1.05, cy - 2)), 4.4, ends=(0.2, 0.05)))
        # bags under the eye: 1-2 broken arcs
        for b in range(I['bags']):
            by = cy + h + 5 + b * 6
            o.append(broken(((cx - w * .8, by - 2), (cx - w * .3, by + 4), (cx + w * .3, by + 4), (cx + w * .8, by - 2)), 2.6 - b * 0.4, rng))
        # crow's feet on the outer corner, more with age
        ox = cx + (w if side == 'far' else -w) * 1.05; sgn = 1 if side == 'far' else -1
        for c in range((0 if I.get('clean') else 1) + int(I['age'] * 1.8)):
            ang = -0.4 + c * 0.45
            L = J(9, 2)
            o.append(taper(((ox, cy + c * 3), (ox + sgn * L * .4, cy + c * 3 + ang * 4), (ox + sgn * L * .7, cy + c * 3 + ang * 7), (ox + sgn * L, cy + c * 3 + ang * 10)), 2.2, ends=(0.4, 0.05)))

    sec('brows')
    # ---- brows: tapered wedges, hair colour; brow[0] near, brow[1] far (positive = raised)
    for (side, cx, cy, w, h, fs), lift in zip(eyes_, E['brow']):
        squint = E.get('wide_side') and side != E['wide_side']   # the squinting eye's brow stays clear of it (reads at phone size)
        by = cy - h - BROW_GAP - lift * 0.6 - (7 if squint else 0)
        inner = 1 if side == 'near' else -1  # direction towards the nose
        x_in, x_out = cx + inner * w * 0.9, cx - inner * w * 1.2
        y_in = by + (-lift * 0.5 if lift < 0 else lift * 0.2) + (8 if lift < -5 else 0)
        y_out = by - (4 if lift >= 0 else -2)
        p = ((x_out, J(y_out)), (x_out + (x_in - x_out) * .3, J(by - 8 * (1 if lift >= 0 else 0.2))), (x_out + (x_in - x_out) * .7, J(by - 6)), (x_in, J(y_in)))
        bw_ = I['brow_w'] * BROW_K * (1.2 if lift < -5 else 1) * (0.8 if squint else 1)
        ends_ = (0.15, 0.35) if side == 'near' else (0.35, 0.15)
        o.append(taper(p, bw_ + 3.4, I['skin'], ends=ends_))   # a thin skin halo keeps dark brows visible over dark hair
        o.append(taper(p, bw_, I.get('brow_col', I['hair'] if I['hair_style'] != 'bald' else '#6d655c'), ends=ends_))
    if E.get('furrow'):
        m = mid(I['eye_y'] - 26)
        for k in range(2):
            o.append(broken(((m - 6 + k * 8, I['eye_y'] - 46), (m - 4 + k * 8, I['eye_y'] - 38), (m - 3 + k * 8, I['eye_y'] - 32), (m - 5 + k * 8, I['eye_y'] - 24)), 2.6, rng, 1))
    if E.get('vein'):
        vx, vy = px(-0.35, -ry * 0.55), -ry * 0.55
        for dx_ in (-7, 7):
            o.append(taper(((vx, vy + 12), (vx + dx_ * .3, vy + 2), (vx + dx_ * .8, vy - 4), (vx + dx_, vy - 12)), 4.6, '#8a3a40', ends=(0.5, 0.1)))
        o.append(taper(((vx, vy + 22), (vx + 1, vy + 18), (vx, vy + 14), (vx, vy + 10)), 4.6, '#8a3a40', ends=(0.1, 0.5)))

    sec('nose')
    # ---- nose: bridge from between the eyes, out past the midline toward the facing side, hook back under
    nt = I['nose_type']; nl = I['nose'] * (1.25 if nt == 'long' else 0.45 if nt == 'button' else 1)
    nl = min(nl, (I['mouth_y'] - 26 - I['eye_y'] - 8) / (1.1 if nt == 'long' else 1.0))     # a nose never reaches the mouth
    def nose_clear(d_):
        """Inside the nose shape only: paint out the face line and fill what sticks past the face, in the shaded skin tone."""
        nid = f'{cid}n{len(o)}'
        return (f'<clipPath id="{nid}"><path d="{d_}"/></clipPath><g clip-path="url(#{nid})">'
                f'<path d="M-2000,-2000 H2000 V2000 H-2000Z {face_d}" fill-rule="evenodd" fill="{I["skin_sh"]}"/>'
                f'<path d="{face_d}" fill="none" stroke="{I["skin_sh"]}" stroke-width="10"/></g>')
    bx = gap_mid; tip = (bx + nl * sy * (0.6 if nt == 'long' else 0.8), I['eye_y'] + nl * (1.1 if nt == 'long' else 1) + 8)
    if nt == 'bulb':   # a fleshy tip that melts into the face: no full ring
        r_ = 6 + nl * 0.17
        tip = (tip[0] - 4, tip[1] - 3)
        o.append(nose_clear(f'M{bx:.1f},{I["eye_y"] + 4:.1f} C{bx + 3:.1f},{I["eye_y"] + 14:.1f} {tip[0] - r_ * .5:.1f},{tip[1] - r_ * 1.7:.1f} {tip[0] + r_:.1f},{tip[1] - r_:.1f} L{tip[0] - r_ * 1.5:.1f},{tip[1] + r_ * .5:.1f}Z'))
        o.append(f'<path d="{smooth(blob(tip[0], tip[1], r_ * 1.12, r_, rng, 0.06, 9))}" fill="{I["skin"]}"/>')
        o.append(taper(((bx, I['eye_y'] + 4), (bx + 3, I['eye_y'] + 14), (tip[0] - r_ * .5, tip[1] - r_ * 1.7), (tip[0] - r_ * .35, tip[1] - r_ * .95)), 3.6, ends=(0.05, 0.4)))
        o.append(taper(((tip[0] - r_ * .35, tip[1] - r_ * .95), (tip[0] + r_ * 1.55, tip[1] - r_ * 1.3), (tip[0] + r_ * 1.6, tip[1] + r_ * 1.25), (tip[0] - r_ * .5, tip[1] + r_ * .98)), 3.9, ends=(0.4, 0.2)))
        o.append(taper(((tip[0] - r_ * 1.75, tip[1] - 1), (tip[0] - r_ * 2.05, tip[1] + 5), (tip[0] - r_ * 1.7, tip[1] + r_ * .95), (tip[0] - r_ * .95, tip[1] + r_ * .85)), 3.0))
    elif nt == 'button':
        o.append(nose_clear(f'M{tip[0] - 2:.1f},{tip[1] - 12:.1f} C{tip[0] + 6:.1f},{tip[1] - 4:.1f} {tip[0] + 4:.1f},{tip[1] + 6:.1f} {tip[0] - 8:.1f},{tip[1] + 6:.1f}Z'))
        o.append(taper(((tip[0] - 2, tip[1] - 12), (tip[0] + 6, tip[1] - 4), (tip[0] + 4, tip[1] + 6), (tip[0] - 8, tip[1] + 6)), 3.4))
        o.append(taper(((tip[0] - 16, tip[1] + 1), (tip[0] - 19, tip[1] + 5), (tip[0] - 16, tip[1] + 8), (tip[0] - 11, tip[1] + 7)), 2.6))
    else:
        hk = I['nose_hook'] * (12 if nt == 'long' else 8)
        ub_ = 3 - (6 if nt == 'long' else 0)
        o.append(nose_clear(f'M{bx:.1f},{I["eye_y"] + 4:.1f} C{bx + 4:.1f},{I["eye_y"] + 18:.1f} {tip[0] - 4 + hk * .4:.1f},{tip[1] - 14 - hk:.1f} {tip[0]:.1f},{tip[1]:.1f} C{tip[0] + ub_:.1f},{tip[1] + 8:.1f} {tip[0] - 10:.1f},{tip[1] + 12:.1f} {tip[0] - 20:.1f},{tip[1] + 6:.1f} L{tip[0] - 22:.1f},{tip[1] - 8:.1f}Z'))
        o.append(taper(((bx, I['eye_y'] + 4), (bx + 4, I['eye_y'] + 18), (tip[0] - 4 + hk * .4, tip[1] - 14 - hk), tip), 3.8, ends=(0.05, 0.6)))
        o.append(taper((tip, (tip[0] + 3 - (6 if nt == 'long' else 0), tip[1] + 8), (tip[0] - 10, tip[1] + 12), (tip[0] - 20, tip[1] + 6)), 3.6, ends=(0.6, 0.1)))
        o.append(taper(((tip[0] - 26, tip[1] - 4), (tip[0] - 32, tip[1] + 2), (tip[0] - 30, tip[1] + 8), (tip[0] - 22, tip[1] + 9)), 3.0))
    philtrum = tip[0] - (2 if nt == 'bulb' else 4 if nt == 'button' else 14)    # where a moustache centres: under the nose
    tip = (tip[0], max(tip[1], I['eye_y'] + 30))
    # nasolabial folds (the near one longer)
    for phi, L in (() if I.get('clean') else ((-0.5, 1.0), (0.42, 0.6))):
        sx_, sy_ = px(phi, tip[1] - 6), tip[1] - 2
        o.append(broken(((sx_, sy_), (sx_ - 6 * (1 if phi < 0 else -1), sy_ + 14 * L), (sx_ - 7 * (1 if phi < 0 else -1), sy_ + 26 * L), (sx_ - 3 * (1 if phi < 0 else -1), sy_ + 36 * L)), 3.0, rng, rng.choice([1, 2])))

    sec('beard')
    # ---- beard (behind the mouth)
    my = I['mouth_y']; mx = mid(my) + 4; mw = I['mouth_w']
    # three-quarter mouth: the far half is foreshortened and stops short of the cheek edge (same for every expression,
    # so beards and moustaches keep their place); only big laughs and grins may run out to the edge
    edge = hw(my) * 0.97; far_k = 0.55 + 0.25 * cy_; BIG = ('laugh', 'grin')
    mx = min(mx, edge - 11 - mw * 0.75 * far_k)
    if I['beard'] in ('full', 'goatee'):
        if I['beard'] == 'full':
            bpts = [(px(-1.12, my - 34), my - 34), (px(-1.1, my + 6), my + 8), (px(-0.8, ry * 0.92), ry * 1.0), (chin_pt[0] - 10, ry + 26),
                    (chin_pt[0] + 6, ry + 34), (chin_pt[0] + 20, ry + 22), (px(0.85, 95) + 6, 96), (px(1.0, my - 14), my - 14),
                    (mx + mw * 0.9, my + 2), (mx, my - 6), (mx - mw * 0.9, my - 2), (px(-0.85, my - 20), my - 18)]
        else:
            bpts = [(mx - mw * 0.5, my + 12), (mx - mw * 0.6, my + 30), (chin_pt[0] - 6, ry + 22), (chin_pt[0] + 8, ry + 20), (mx + mw * 0.6, my + 28), (mx + mw * 0.5, my + 12)]
        beard_pts = [(J(a, 3), J(b, 3)) for a, b in bpts]
        o.append(f'<path d="{smooth(beard_pts)}" fill="{I["hair"]}"/>' + marker(beard_pts, 3.8, ink('beard')) if MARKER else f'<path d="{smooth(beard_pts)}" fill="{I["hair"]}" stroke="{INK}" stroke-width="3.8"/>')
        for i in range(12 if I['beard'] == 'full' else 5):
            hx = rng.uniform(mx - mw, mx + mw * 0.8); hy = rng.uniform(my + 18, ry + 20)
            o.append(taper(((hx, hy), (hx + 2, hy + 7), (hx - 1, hy + 12), (hx + 1, hy + 18)), 2.4, '#140c08'))
    elif I['beard'] == 'stubble':
        for i in range(26):
            hx = rng.uniform(px(-0.7, 80), px(0.7, 80)); hy = rng.uniform(my - 2, ry * 0.95)
            o.append(f'<circle cx="{hx:.1f}" cy="{hy:.1f}" r="1.3" fill="#6a625a"/>')

    sec('mouth')
    # ---- mouth
    m = E['mouth']; ml, mr = mx - mw * 0.75, mx + mw * 0.75 * far_k
    if m in BIG: mr = min(edge - 3, mx + mw * 0.75 * (0.75 + 0.25 * cy_))
    if m in BIG:   # big moment: the smile pushes the far cheek out past the face line
        p0, p3 = (edge - 2, my - 28), (edge - 3, my + 20)
        arc_ = (p0, (edge + 9, my - 18), (edge + 11, my + 8), p3)
        o.append(f'<path d="M{p0[0]:.1f},{p0[1]:.1f} C{arc_[1][0]:.1f},{arc_[1][1]:.1f} {arc_[2][0]:.1f},{arc_[2][1]:.1f} {p3[0]:.1f},{p3[1]:.1f} L{p3[0] - 14:.1f},{p3[1]:.1f} L{p0[0] - 14:.1f},{p0[1]:.1f}Z" fill="{I["skin_sh"]}"/>')
        o.append(taper(arc_, 4.4 * OUTER, ends=(0.5, 0.5)))
    if m == 'pout':  # small pursed O with pucker ticks
        o.append(f'<path d="{smooth(blob(mx, my + 4, mw * 0.42, 10, rng, 0.1, 9))}" fill="#5a1d20" stroke="{INK}" stroke-width="3.2"/>')
        for k in range(5):
            a = -0.6 + k * 0.55 + rng.uniform(-0.1, 0.1); r0, r1 = mw * 0.55, mw * 0.78
            x0_, y0_ = mx + r0 * math.sin(a) * 1.2, my + 4 - r0 * math.cos(a) * 0.7
            x1_, y1_ = mx + r1 * math.sin(a) * 1.2, my + 4 - r1 * math.cos(a) * 0.7
            o.append(taper(((x0_, y0_), (x0_ + (x1_ - x0_) * .3, y0_ + (y1_ - y0_) * .3), (x0_ + (x1_ - x0_) * .7, y0_ + (y1_ - y0_) * .7), (x1_, y1_)), 2.2))
        o.append(taper(((mx - mw * .35, my + 14), (mx - mw * .1, my + 19), (mx + mw * .1, my + 19), (mx + mw * .35, my + 14)), 3.0))
    elif m == 'grin':  # wide closed-teeth smile with deep cheek lines
        g = [(ml - 8, my - 4), (mx, my), (mr + 8, my - 7), (mr + 3, my + 8), (mx, my + 20), (ml - 3, my + 9)]
        o.append(f'<path d="{smooth([(J(a, 1.2), J(b, 1.2)) for a, b in g])}" fill="#4e1519" stroke="{INK}" stroke-width="3.4"/>')
        o.append(f'<path d="M{ml - 4:.1f},{my - 1:.1f} C{mx - 8:.1f},{my + 3:.1f} {mx + 8:.1f},{my + 2:.1f} {mr + 4:.1f},{my - 4:.1f} L{mr + 1:.1f},{my + 6:.1f} C{mx + 6:.1f},{my + 13:.1f} {mx - 8:.1f},{my + 13:.1f} {ml:.1f},{my + 6:.1f}Z" fill="#f5f2e8" stroke="{INK}" stroke-width="2.2"/>')
        for k in range(1, 6):
            tx = ml + (mr - ml) * k / 6; o.append(taper(((tx, my + 1), (tx, my + 4), (tx, my + 7), (tx, my + 10)), 1.8))
        for sgn in (-1, 1):
            cx_ = (ml - 12) if sgn < 0 else (mr + 12)
            o.append(taper(((cx_ + sgn * 2, my - 26), (cx_ + sgn * 8, my - 12), (cx_ + sgn * 7, my + 2), (cx_ + sgn * 1, my + 14)), 3.2))
    elif m == 'smile':  # friendly closed smile with small cheek ticks
        o.append(taper(((ml - 3, my - 6), (ml + mw * .4, my + 13), (mr - mw * .4, my + 13), (mr + 3, my - 7)), 4.6, ends=(0.35, 0.35)))
        for sgn, cx_ in ((-1, ml - 5), (1, mr + 5)):
            o.append(taper(((cx_, my - 12), (cx_ + sgn * 3, my - 8), (cx_ + sgn * 3, my - 4), (cx_, my)), 2.6, ends=(0.2, 0.2)))
    elif m == 'smirk':
        o.append(f'<path d="{smooth([(ml, my + 2), (mx, my + 8), (mr + 2, my - 6), (mr - 6, my + 3), (mx, my + 12), (ml + 4, my + 6)])}" fill="#5a1d20" stroke="{INK}" stroke-width="3"/>')
        o.append(taper(((mr, my - 4), (mr + 4, my - 8), (mr + 7, my - 9), (mr + 10, my - 9)), 2.8, ends=(0.5, 0.05)))
    elif m == 'frown':
        o.append(taper(((ml, my + 8), (ml + mw * .4, my - 2), (mr - mw * .4, my - 2), (mr, my + 8)), 4.0))
        o.append(broken(((mx - 8, my + 18), (mx - 3, my + 21), (mx + 3, my + 21), (mx + 8, my + 18)), 2.4, rng, 1))
    elif m == 'grimace':
        g = [(ml - 4, my - 2), (mr + 2, my - 6), (mr + 4, my + 12), (ml - 2, my + 16)]
        o.append(f'<path d="{smooth([(J(a, 1.5), J(b, 1.5)) for a, b in g])}" fill="#f4f1e8" stroke="{INK}" stroke-width="3.4"/>')
        o.append(taper(((ml, my + 5), (mx - 6, my + 3), (mx + 6, my + 3), (mr + 2, my + 3)), 2.4))
        for k in range(1, 5):
            tx = ml + (mr - ml) * k / 5; o.append(taper(((tx, my - 2), (tx, my + 3), (tx, my + 8), (tx + 1, my + 13)), 2.0))
    elif m == 'flat':   # plain closed line
        o.append(taper(((ml + 2, my + 3), (ml + mw * .4, my + 5), (mr - mw * .4, my + 5), (mr - 1, my + 2)), 4.2, ends=(0.35, 0.35)))
    elif m == 'small_o':   # small worried 'oh'
        o.append(f'<path d="{smooth(blob(mx, my + 6, mw * 0.27, 9, rng, 0.08, 9))}" fill="#4e1519" stroke="{INK}" stroke-width="3.2"/>')
    elif m == 'gasp':   # tall open O, no teeth (one of the per-character shocked mouths)
        o.append(f'<path d="{smooth(blob(mx, my + 13, mw * 0.46, 25 * I.get("shock", {}).get("mouth_k", 1), rng, 0.07, 10))}" fill="#4e1519" stroke="{INK}" stroke-width="3.4"/>')
    elif m in ('talk_a', 'talk_b'):  # speech shapes, one set per role: a = open, b = smaller (see casting.TALK)
        talk = I.get('talk', 'plain'); open_ = m == 'talk_a'
        mouth_col = '#4e1519'
        def teeth_strip(cx_, tw, top_y):
            return f'<path d="M{cx_ - tw:.1f},{top_y:.1f} C{cx_ - tw * .4:.1f},{top_y - 4:.1f} {cx_ + tw * .4:.1f},{top_y - 4:.1f} {cx_ + tw:.1f},{top_y:.1f} L{cx_ + tw * .9:.1f},{top_y + 6:.1f} C{cx_:.1f},{top_y + 4:.1f} {cx_:.1f},{top_y + 4:.1f} {cx_ - tw * .9:.1f},{top_y + 6:.1f}Z" fill="#f5f2e8" stroke="{INK}" stroke-width="2.2"/>'
        if talk == 'smiley':     # corners up, a friendly D shape
            hh = 22 if open_ else 15; d_ = mw * (0.60 if open_ else 0.46)
            pts = [(mx - d_, my - 2), (mx - d_ * .4, my + 2), (mx + d_ * .4, my + 2), (mx + d_ * far_k * 1.1, my - 3), (mx + d_ * far_k * .7, my + hh * .7), (mx, my + hh), (mx - d_ * .7, my + hh * .7)]
            o.append(f'<path d="{smooth([(J(a, 1), J(b, 1)) for a, b in pts])}" fill="{mouth_col}" stroke="{INK}" stroke-width="3.4"/>')
            if open_: o.append(teeth_strip(mx, mw * 0.36, my + 3))
            for sgn in (-1, 1):
                cx_ = mx + sgn * d_ * (far_k * 1.15 if sgn > 0 else 1.05)
                o.append(taper(((cx_, my - 8), (cx_ + sgn * 3, my - 5), (cx_ + sgn * 3, my - 1), (cx_, my + 2)), 2.4, ends=(0.2, 0.2)))
        elif talk == 'sneer':    # one corner hitches up, teeth show on that side only
            hh = 18 if open_ else 12; d_ = mw * (0.50 if open_ else 0.38)
            pts = [(mx - d_, my + 7), (mx, my + 3), (mx + d_ * far_k * 1.2, my - 9), (mx + d_ * far_k * .9, my + hh * .55), (mx, my + hh), (mx - d_ * .6, my + hh * .9)]
            o.append(f'<path d="{smooth([(J(a, 1), J(b, 1)) for a, b in pts])}" fill="{mouth_col}" stroke="{INK}" stroke-width="3.4"/>')
            if open_: o.append(teeth_strip(mx + d_ * .45, d_ * .55, my - 1))
            o.append(taper(((mx + d_ * far_k * 1.2, my - 9), (mx + d_ * far_k * 1.5, my - 13), (mx + d_ * far_k * 1.7, my - 14), (mx + d_ * far_k * 1.9, my - 14)), 2.8, ends=(0.5, 0.05)))
        elif talk == 'bellow':   # big square jaw-drop, pompous
            hh = 28 if open_ else 18
            o.append(f'<path d="{smooth(blob(mx, my + hh * 0.5, mw * (0.66 if open_ else 0.5), hh * 0.68, rng, 0.05, 9))}" fill="{mouth_col}" stroke="{INK}" stroke-width="3.6"/>')
            if open_: o.append(teeth_strip(mx, mw * 0.5, my + 1))
            o.append(taper(((mx - mw * .3, my + hh + 7), (mx - mw * .1, my + hh + 11), (mx + mw * .1, my + hh + 11), (mx + mw * .3, my + hh + 7)), 3.0))
        elif talk == 'gape':     # slack, off-centre, tongue showing
            hh = 24 if open_ else 15
            o.append(f'<path d="{smooth(blob(mx - 3, my + hh * 0.62, mw * (0.54 if open_ else 0.4), hh * 0.68, rng, 0.1, 9, -0.12))}" fill="{mouth_col}" stroke="{INK}" stroke-width="3.4"/>')
            o.append(f'<path d="{smooth(blob(mx - 2, my + hh * 0.98, mw * (0.3 if open_ else 0.2), hh * 0.26, rng, 0.1, 8))}" fill="#b4545c"/>')
        else:                    # plain: open with a strip of top teeth, small and round
            hh = 20 if open_ else 16
            o.append(f'<path d="{smooth(blob(mx, my + hh * 0.45, mw * (0.52 if open_ else 0.42), hh * 0.62, rng, 0.08, 9, 0.05))}" fill="{mouth_col}" stroke="{INK}" stroke-width="3.4"/>')
            if open_: o.append(teeth_strip(mx, mw * 0.36, my + 1))
    elif m in ('scream', 'laugh'):
        hh = (34 if m == 'scream' else 22) * (I.get('shock', {}).get('mouth_k', 1) if m == 'scream' else 1)
        pts = blob(mx, my + hh * 0.45, mw * (0.62 if m == 'scream' else 0.9), hh * 0.6, rng, 0.08, 9, 0.05)
        if m == 'laugh': pts = [(a, max(b, my - 2)) for a, b in pts]
        o.append(f'<path d="{smooth(pts)}" fill="#4e1519" stroke="{INK}" stroke-width="3.4"/>')
        tw = mw * (0.5 if m == 'scream' else 0.75)
        o.append(f'<path d="M{mx - tw:.1f},{my + 1:.1f} C{mx - tw * .4:.1f},{my - 4:.1f} {mx + tw * .4:.1f},{my - 4:.1f} {mx + tw:.1f},{my + 1:.1f} L{mx + tw * .9:.1f},{my + 9:.1f} C{mx:.1f},{my + 6:.1f} {mx:.1f},{my + 6:.1f} {mx - tw * .9:.1f},{my + 9:.1f}Z" fill="#f5f2e8" stroke="{INK}" stroke-width="2.2"/>')
        if m == 'laugh':
            for sgn in (-1, 1):
                cx_ = mx + sgn * mw * 0.95
                o.append(taper(((cx_, my - 18), (cx_ + sgn * 8, my - 8), (cx_ + sgn * 8, my + 4), (cx_ + sgn * 2, my + 12)), 3.0))
    sec('stache')
    if I['beard'] in ('full', 'moustache'):
        # a moustache sits directly under the nose, and a small one is one flat bar under it
        sk_ = I.get('stache_k', 1.0); edge_ = edge - 3
        cx_ = min(philtrum, edge_ - 8)
        if sk_ < 1:
            W_ = max(26, mw * 1.35 * sk_); top_ = min(my - 16, tip[1] + 12)
            xl, xr = cx_ - W_ * 0.55, min(cx_ + W_ * 0.45, edge_)
            mp = [(xl, top_ + 6), (xl + (cx_ - xl) * .5, top_ + 1), (cx_, top_ + 3), (cx_ + (xr - cx_) * .5, top_ + 1), (xr, top_ + 5),
                  (cx_ + (xr - cx_) * .6, top_ + 9), (cx_, top_ + 8), (xl + (cx_ - xl) * .4, top_ + 10)]
            o.append(f'<path d="{smooth([(J(p, 0.8), J(q, 0.8)) for p, q in mp])}" fill="{I["hair"]}" stroke="{INK}" stroke-width="3"/>')
        else:
            for sgn in (-1, 1):
                a = cx_ + sgn * 2; w_ = mw * (0.85 if sgn < 0 else min(0.7, far_k * 0.75))
                if sgn > 0: w_ = min(w_, (edge_ - a) / 1.05)
                mp = [(a, my - 16), (a + sgn * w_ * .5, my - 20), (a + sgn * w_, my - 8), (a + sgn * w_ * 1.05, my + 2), (a + sgn * w_ * .6, my - 6), (a, my - 6)]
                o.append(f'<path d="{smooth([(J(p, 1.5), J(q, 1.5)) for p, q in mp])}" fill="{I["hair"]}" stroke="{INK}" stroke-width="3"/>')
    sec('lip')
    # thick lower lip on some people, under-lip and chin crease (broken)
    if I['lip'] > 0.6 and m in ('smirk', 'frown') and I['beard'] != 'full':
        o.append(taper(((ml + 4, my + 9), (ml + mw * .5, my + 17), (mr - mw * .5, my + 17), (mr - 2, my + 8)), 5.5 * I['lip'], ends=(0.1, 0.1)))
    if I['lip'] > 0.4 and m not in ('scream', 'laugh', 'talk_a', 'talk_b') and I['beard'] not in ('full', 'goatee'):
        o.append(broken(((mx - 9, my + 22), (mx - 3, my + 26), (mx + 3, my + 26), (mx + 9, my + 22)), 2.6, rng, 1))
    sec('teeth')
    # identity option `front`: big = two big buck teeth, gap = the two front teeth missing, rotten = horrible yellow teeth
    front_ = I.get('front')
    OPEN_ = ('grin', 'laugh', 'talk_a', 'talk_b', 'scream', 'gasp', 'grimace')
    if front_ == 'big':
        tw_ = max(13, mw * 0.36); th_ = 25
        for sgn in (-1, 1):
            tx = mx + sgn * (tw_ / 2 + 0.3)
            o.append(f'<rect x="{tx - tw_ / 2:.1f}" y="{my - 3:.1f}" width="{tw_:.1f}" height="{th_:.1f}" rx="3.2" fill="#fbf8ea" stroke="{INK}" stroke-width="3" transform="rotate({sgn * 1.5:.1f} {tx:.1f} {my + 9:.1f})"/>')
    elif front_ == 'gap' and m in OPEN_:
        tw_ = max(13, mw * 0.36); gh = 15 if m in ('laugh', 'grin', 'talk_a', 'bellow') else 12
        o.append(f'<path d="M{mx - tw_:.1f},{my - 3:.1f} L{mx + tw_:.1f},{my - 3:.1f} L{mx + tw_ - 1:.1f},{my + gh:.1f} L{mx - tw_ + 1:.1f},{my + gh:.1f}Z" fill="#1c0b0c" stroke="{INK}" stroke-width="2.6"/>')
        for sgn in (-1, 1):
            xa = mx + sgn * (tw_ * 0.5)
            o.append(f'<path d="M{xa - 4:.1f},{my - 3:.1f} L{xa:.1f},{my + 5:.1f} L{xa + 4:.1f},{my - 3:.1f}Z" fill="#f3efdc" stroke="{INK}" stroke-width="1.8"/>')
    elif front_ == 'rotten' and m in OPEN_:
        # horrible teeth stay inside the open mouth
        tr_ = random.Random(I.get('teeth_seed', 3)); cols_ = ['#c9b35e', '#8a7a3a', '#e0d28c', '#6a5a2a', '#d6c678']
        span_ = {'grin': 1.0, 'laugh': 0.85, 'grimace': 0.9, 'scream': 0.5, 'gasp': 0.34, 'talk_a': 0.46, 'talk_b': 0.34}[m]
        cap_ = {'grin': 14, 'laugh': 15, 'grimace': 13, 'scream': 20, 'gasp': 17, 'talk_a': 16, 'talk_b': 10}[m]
        lo_, hi_ = mx - (mx - ml) * span_, mx + (mr - mx) * span_
        for k in range(7):
            if k in (1, 4): continue
            tx = lo_ + (hi_ - lo_) * (k + 0.5) / 7 + tr_.uniform(-1, 1); tw_ = tr_.uniform(7, 10) * (0.55 + 0.45 * span_); th_ = min(tr_.uniform(12, 22), cap_); rot = tr_.uniform(-14, 14) * (0.5 + 0.5 * span_)
            o.append(f'<rect x="{tx - tw_ / 2:.1f}" y="{my - 3:.1f}" width="{tw_:.1f}" height="{th_:.1f}" rx="2" fill="{tr_.choice(cols_)}" stroke="{INK}" stroke-width="2.6" transform="rotate({rot:.1f} {tx:.1f} {my + 6:.1f})"/>')
    # stray teeth: 2-3 crooked teeth sticking out above (buck) or below (underbite); fixed per character
    if I['teeth'] != 'none':
        tr_ = random.Random(I['teeth_seed'])
        slots = sorted(tr_.sample(range(5), I['teeth_n']))
        for k in slots:
            tx = ml + 4 + (mr - ml - 8) * (k + 0.5) / 5 + tr_.uniform(-2, 2)
            tw_, th_ = tr_.uniform(6, 9), tr_.uniform(9, 15); rot = tr_.uniform(-14, 14) + J(0, 2)
            if m in ('scream', 'laugh') or (m in ('talk_a', 'talk_b') and I['teeth'] == 'bottom'):
                if I['teeth'] == 'top': continue
                base = my + {'scream': 34, 'laugh': 22, 'talk_a': 20, 'talk_b': 13}[m] * 1.0 - 2; y0, y1 = base - th_, base   # bottom row only

            elif I['teeth'] == 'top': y0, y1 = my - 2, my - 2 + th_
            else: y0, y1 = my + 6 - th_, my + 6
            o.append(f'<rect x="{tx - tw_ / 2:.1f}" y="{y0:.1f}" width="{tw_:.1f}" height="{y1 - y0:.1f}" rx="2.5" fill="#f3efdc" stroke="{INK}" stroke-width="2.4" transform="rotate({rot:.1f} {tx:.1f} {(y0 + y1) / 2:.1f})"/>')

    sec('top')
    # ---- front hair / hat / crown on top
    if I.get('jowls'):
        for sgn, L in ((-1, 1.0), (1, 0.7)):
            ax = mx + sgn * mw * 0.85
            o.append(broken(((ax, my + 4), (ax + sgn * 8, my + 18 * L), (ax + sgn * 10, my + 32 * L), (ax + sgn * 6, my + 44 * L)), 3.0, rng, 1))
        o.append(broken(((px(-0.55, ry * .8), ry * .78), (px(-0.2, ry * .9), ry * .9), (chin_pt[0] - 6, ry * .9), (chin_pt[0] + 10, ry * .82)), 3.0, rng, 2))
    # ---- front hair: top arc follows the scalp (pushed out by volume, with a few odd bumps/notches),
    # the hairline below it comes from the style: centre part, side part, fringe, slicked, receding, messy, curly
    if hs not in ('bald', 'tufts'):
        cyc = -ry * 0.15
        arc = [near[k] for k in (5, 4, 3, 2, 1)] + [outline[0]] + [far[k] for k in (1, 2, 3, 4, 5)]
        arc = [(x + (x - mid(cyc)) / (math.hypot(x - mid(cyc), y - cyc) or 1) * vol, y + (y - cyc) / (math.hypot(x - mid(cyc), y - cyc) or 1) * vol) for x, y in arc]
        if hs == 'messy':
            arc = [(x + (x - mid(cyc)) * (rng.uniform(0.12, 0.25) if k % 2 else 0), y + (y - cyc) * (rng.uniform(0.12, 0.25) if k % 2 else 0)) for k, (x, y) in enumerate(arc)]
        if hs == 'curly':
            arc = [(x + (x - mid(cyc)) * (0.1 if k % 2 else 0), y + (y - cyc) * (0.1 if k % 2 else 0)) for k, (x, y) in enumerate(arc)]
        arc = weird(arc, rng, I['hair_weird'], 10, mid(cyc), cyc)
        P = None
        if hs in ('centre', 'curly'):
            P = (mid(-ry * 0.82), -ry * 0.82)
            line = [(px(0.85, -ry * .4), -ry * .3), (px(0.5, -ry * .55), -ry * .44), (px(0.15, -ry * .7), -ry * .62), P, (px(-0.25, -ry * .7), -ry * .6), (px(-0.6, -ry * .55), -ry * .42), (px(-0.95, -ry * .4), -ry * .3)]
            # the part also notches the top of the hair
            ti = min(range(1, len(arc) - 1), key=lambda i: abs(arc[i][0] - P[0]))
            arc[ti] = (arc[ti][0], arc[ti][1] + vol + 8)
        elif hs in ('side', 'messy'):
            P = (px(-0.55, -ry * 0.9), -ry * 0.88)
            line = [(px(0.8, -ry * .45), -ry * .38), (px(0.2, -ry * .6), -ry * .52), (px(-0.3, -ry * .75), -ry * .7), P, (px(-0.9, -ry * .6), -ry * .5)]
        elif hs == 'swoop':  # big volume combed forward, ending in a flick past the face on the facing side
            ey_ = I['eye_y']
            line = [(px(1.3, -ry * .45) + 24, -ry * .36), (px(1.0, -ry * .5) - 2, ey_ - 30), (px(0.4, ey_ - 34), ey_ - 36),
                    (px(-0.3, ey_ - 40), ey_ - 42), (px(-0.95, -ry * .4), -ry * .36)]
        elif hs == 'crop':  # close-cropped, temples receding a little
            line = [(px(0.95, -ry * .55), -ry * .5), (px(0.6, -ry * .75) + 2, -ry * .66), (px(0.1, -ry * .8), -ry * .74), (px(-0.5, -ry * .78), -ry * .72), (px(-0.98, -ry * .5), -ry * .42)]
        elif hs == 'fringe':
            yf = I['eye_y'] - 26
            line = [(px(0.95 - 1.95 * k / 7, yf), yf - (8 if k % 2 else 0) + rng.uniform(-2, 2)) for k in range(8)]
        elif hs == 'slick':
            line = [(px(0.9, -ry * .55), -ry * .6), (px(0.3, -ry * .8), -ry * .8), (mid(-ry * .8), -ry * .78), (px(-0.5, -ry * .8), -ry * .75), (px(-1.0, -ry * .55), -ry * .52)]
        else:  # receding, with a widow's peak
            line = [(px(0.85, -ry * .62), -ry * .64), (px(0.5, -ry * .92), -ry * .94), (mid(-ry * .8), -ry * .74), (px(-0.4, -ry * .92), -ry * .92), (px(-0.95, -ry * .62), -ry * .6)]
        line = [(J(a, 2.5), J(b, 2.5)) for a, b in line]
        fd = smooth(arc + line)
        o.append(f'<path d="{fd}" fill="{hc}"/>' + marker(arc + line, 3.8, ink('fronthair')) if MARKER else f'<path d="{fd}" fill="{hc}" stroke="{INK}" stroke-width="3.8" stroke-linejoin="round"/>')
        o.append(f'<clipPath id="{cid}h"><path d="{fd}"/></clipPath><g clip-path="url(#{cid}h)">')  # strands stay inside the hair
        dk = darker(hc)
        if P:  # part line and strands combed away from the part
            o.append(taper((P, (P[0] - 2, P[1] - 8), (P[0] - 3, P[1] - 14), (P[0] - 5, P[1] - 20)), 3.0, dk, ends=(0.5, 0.05)))
            for k in range(rng.choice([3, 4, 5])):
                side = 1 if k % 2 == 0 else -1; t = rng.uniform(0.25, 0.9)
                ex_ = line[0] if side > 0 else line[-1]
                a = (P[0] + (ex_[0] - P[0]) * 0.1, P[1] - 6 - k * 2)
                b = (P[0] + (ex_[0] - P[0]) * t, P[1] + (ex_[1] - P[1]) * t - 10)
                o.append(taper((a, (a[0] + (b[0] - a[0]) * .4, a[1] - 6), (a[0] + (b[0] - a[0]) * .8, b[1] - 4), b), 2.4, dk))
        elif hs == 'swoop':
            for k in range(6):
                y_ = -ry * (0.98 - k * 0.08); x_ = px(-1.0, y_)
                o.append(taper(((x_, y_), (x_ + rx * .5, y_ - 10), (x_ + rx * 1.2, y_ - 4 + k * 3), (x_ + rx * 1.7, y_ + 10 + k * 4)), 2.6, dk))
        elif hs == 'crop':  # stipple, with grey flecks when greying
            for k in range(40):
                xx = rng.uniform(px(-1.0, -ry * .8), px(0.9, -ry * .8)); yy = rng.uniform(-ry * 1.02, -ry * 0.72)
                o.append(f'<circle cx="{xx:.1f}" cy="{yy:.1f}" r="1.4" fill="{"#9a948c" if I.get("grey") and k % 3 == 0 else dk}"/>')
        elif hs == 'slick':
            for k in range(4):
                xx = px(-0.6 + 0.35 * k, -ry * .9); o.append(taper(((xx, -ry * .8), (xx - 6, -ry * .9), (xx - 14, -ry * .98), (xx - 24, -ry * 1.02)), 2.4, dk))
        else:
            for k in range(4):
                xx = px(rng.uniform(-0.9, 0.8), -ry * .8); yy = rng.uniform(-ry * 1.0, -ry * 0.75)
                o.append(taper(((xx, yy), (xx + 6, yy + 3), (xx + 12, yy + 8), (xx + 16, yy + 14)), 2.4, dk))
        o.append('</g>')
    if I['hat'] == 'cap':
        cp = [(px(-1.25, -ry * .4), -ry * .42), (px(-1.35, -ry * .75) - 4, -ry * .8), (px(-0.9, -ry) - 4, -ry - 14), (px(-0.2, -ry), -ry - 26),
              (px(0.6, -ry) + 6, -ry - 22), (px(1.2, -ry * .8) + 16, -ry * .85), (px(1.35, -ry * .55) + 24, -ry * .45), (px(1.2, -ry * .45) + 6, -ry * .4), (mid(-ry * .5), -ry * .46)]
        o.append(f'<path d="{smooth([(J(a, 3), J(b, 3)) for a, b in cp])}" fill="#7a2a2a" stroke="{INK}" stroke-width="3.8"/>')
    elif I['hat'] == 'hood':
        hp = [(px(-1.4, 0), 14), (px(-1.45, -ry * .6), -ry * .7), (px(-0.9, -ry) - 6, -ry - 14), (mid(-ry) + 6, -ry - 22), (px(0.9, -ry) + 10, -ry - 8),
              (px(1.35, -ry * .6), -ry * .6), (px(1.3, 0), 4), (px(1.0, -ry * .4), -ry * .5), (mid(-ry * .7), -ry * .74), (px(-0.9, -ry * .5), -ry * .55)]
        o.append(f'<path d="{smooth([(J(a, 3), J(b, 3)) for a, b in hp])}" fill="#5d5b49" stroke="{INK}" stroke-width="3.8"/>')
    elif I['hat'] == 'peaked':   # military service cap
        yb = -ry * 0.84; hb = hw(yb); cx_ = mid(yb)
        col, dk_ = I.get('hat_col', '#5d6638'), '#3f4628'
        crown_ = [(-hb * 1.02, yb - 2), (-rx * 1.16, yb - 40), (-rx * 0.82, yb - 68), (cx_ + rx * 0.02, yb - 84), (rx * 0.82, yb - 70), (rx * 1.10, yb - 42), (hb * 1.02, yb - 4)]
        crown_ = [(J(a_, 1.6), J(b_, 1.6)) for a_, b_ in crown_]
        o.append(f'<path d="{smooth(crown_ + [(cx_, yb + 8)])}" fill="{col}"/>' + marker(crown_ + [(cx_, yb + 8)], 4.0, ink('capcrown')))
        o.append(f'<path d="{smooth([(rx * 0.25, yb - 66), (rx * 0.92, yb - 66), (rx * 1.10, yb - 42), (rx * 0.5, yb - 30)])}" fill="{dk_}" opacity="0.55"/>')   # far-side shade
        band = [(-hb * 1.03, yb - 12), (cx_, yb - 22), (hb * 1.03, yb - 12), (hb * 1.02, yb + 14), (cx_, yb + 20), (-hb * 1.02, yb + 14)]
        o.append(f'<path d="{smooth(band)}" fill="#2a2d1c" stroke="{INK}" stroke-width="3.6"/>')
        o.append(taper(((-hb * 1.0, yb + 1), (cx_ - rx * 0.4, yb - 5), (cx_ + rx * 0.4, yb - 5), (hb * 1.0, yb + 1)), 9, '#d9a92f', ends=(0.7, 0.7)))
        vis = [(cx_ - rx * 0.58, yb + 15), (cx_ - rx * 0.2, yb + 34), (cx_ + rx * 0.45, yb + 37), (hb * 1.08, yb + 24), (hb * 1.02, yb + 12), (cx_ + rx * 0.2, yb + 18)]
        o.append(f'<path d="{smooth([(J(a_, 1.2), J(b_, 1.2)) for a_, b_ in vis])}" fill="#1b1a18" stroke="{INK}" stroke-width="3.6"/>')
        o.append(taper(((cx_ - rx * 0.3, yb + 24), (cx_ - rx * 0.05, yb + 29), (cx_ + rx * 0.35, yb + 29), (hb * 0.92, yb + 21)), 3.4, '#6a6965', ends=(0.1, 0.1)))
        for t_ in (0.2, 0.5, 0.8):     # gold leaves on the peak
            lx, ly = cx_ - rx * 0.4 + t_ * rx * 1.1, yb + 20 + 6 * math.sin(math.pi * t_)
            o.append(f'<path d="{smooth(blob(lx, ly, 9, 3.6, rng, 0.1, 7, -0.5 + t_ * 0.9))}" fill="#e2b23c" stroke="{INK}" stroke-width="1.5"/>')
        bx_ = cx_ + 6; by_ = yb - 46     # badge: an original star-on-shield device
        o.append(f'<path d="M{bx_ - 17:.1f},{by_ - 18:.1f} L{bx_ + 17:.1f},{by_ - 18:.1f} L{bx_ + 15:.1f},{by_ + 8:.1f} L{bx_:.1f},{by_ + 22:.1f} L{bx_ - 15:.1f},{by_ + 8:.1f}Z" fill="#e2b23c" stroke="{INK}" stroke-width="3"/>')
        pts5 = ' '.join(f'{bx_ + (9 if q % 2 == 0 else 3.8) * math.sin(q * math.pi / 5):.1f},{by_ - 3 - (9 if q % 2 == 0 else 3.8) * math.cos(q * math.pi / 5):.1f}' for q in range(10))
        o.append(f'<polygon points="{pts5}" fill="#fbf0c4" stroke="{INK}" stroke-width="1.4"/>')
    elif I['hat'] == 'helmet':   # steel helmet, olive
        yr = -ry * 0.66; hr_ = hw(yr)
        dome = [(-hr_ * 1.14, yr + 2), (-rx * 1.22, yr - 44), (-rx * 0.92, -ry * 1.12), (mid(-ry) * 0.2, -ry - 40), (rx * 0.92, -ry * 1.09), (rx * 1.20, yr - 42), (hr_ * 1.12, yr + 2)]
        dome = [(J(a_, 1.6), J(b_, 1.6)) for a_, b_ in dome]
        o.append(f'<path d="{smooth(dome + [(mid(yr), yr + 12)])}" fill="#535c37"/>' + marker(dome + [(mid(yr), yr + 12)], 4.2, ink('helmet')))
        o.append(f'<path d="{smooth([(-rx * 0.7, -ry * 0.82), (-rx * 0.1, -ry * 0.98), (rx * 0.1, -ry * 0.72), (-rx * 0.6, -ry * 0.55)])}" fill="#7d8755" opacity="0.8"/>')
        rim = [(-hr_ * 1.20, yr - 2), (mid(yr), yr + 14), (hr_ * 1.18, yr - 2), (hr_ * 1.16, yr + 13), (mid(yr), yr + 30), (-hr_ * 1.18, yr + 13)]
        o.append(f'<path d="{smooth(rim)}" fill="#3f472a" stroke="{INK}" stroke-width="3.6"/>')
    elif I['hat'] == 'head_mirror':   # dentist's round mirror on a headband
        yb = -ry * 0.72
        o.append(taper(((px(-1.05, yb), yb + 3), (px(-0.45, yb) , yb - 4), (px(0.45, yb), yb - 4), (px(1.0, yb), yb + 1)), 10, '#2b2a28', ends=(0.8, 0.8)))
        cx_ = mid(yb) + 2
        o.append(f'<ellipse cx="{cx_:.1f}" cy="{yb - 12:.1f}" rx="30" ry="34" fill="#cfd6da" stroke="{INK}" stroke-width="4"/>')
        o.append(f'<ellipse cx="{cx_ - 7:.1f}" cy="{yb - 22:.1f}" rx="12" ry="10" fill="#f6fafb"/>')
        o.append(f'<ellipse cx="{cx_:.1f}" cy="{yb - 12:.1f}" rx="6.5" ry="7.5" fill="#26282a"/>')
    if I['crown']:
        cyb = -ry * 0.70; cx0 = mid(cyb); half = rx * 0.92
        pts = []
        for k in range(9):
            t = k / 8; xx = cx0 - half + 2 * half * t; xx = cx0 + (xx - cx0) * (1 - 0.15 * (t - 0.5) * (1 if True else 0))
            yy = cyb - (40 if k % 2 == 0 else 16) - 6 * math.sin(math.pi * t)
            pts.append((J(xx, 2.5), J(yy, 3)))
        band_top = [(cx0 + half, cyb - 14), (cx0, cyb - 22), (cx0 - half, cyb - 12)]
        d = f'M{cx0 - half:.1f},{cyb + 6:.1f} L' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in pts) + f' L{cx0 + half:.1f},{cyb + 4:.1f} C{cx0 + half * .4:.1f},{cyb - 8:.1f} {cx0 - half * .4:.1f},{cyb - 6:.1f} {cx0 - half:.1f},{cyb + 6:.1f}Z'
        o.append(f'<path d="{d}" fill="#e2b23c" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>')
        o.append(f'<path d="M{cx0 - half:.1f},{cyb + 6:.1f} C{cx0 - half * .4:.1f},{cyb - 6:.1f} {cx0 + half * .4:.1f},{cyb - 8:.1f} {cx0 + half:.1f},{cyb + 4:.1f} L{cx0 + half - 2:.1f},{cyb + 22:.1f} C{cx0 + half * .4:.1f},{cyb + 10:.1f} {cx0 - half * .4:.1f},{cyb + 12:.1f} {cx0 - half + 2:.1f},{cyb + 24:.1f}Z" fill="#c8932a" stroke="{INK}" stroke-width="3.6"/>')
        for k, c in enumerate(('#2f6fb5', '#b52b2b', '#2f8f5b')):
            t = (k + 1) / 4; jx = cx0 - half + 2 * half * t
            o.append(f'<path d="{smooth(blob(jx, cyb + 9, 7 * (0.7 + 0.3 * (1 - t)), 5.5, rng, 0.12, 6))}" fill="{c}" stroke="{INK}" stroke-width="2.4"/>')
    pts_ = marks + [('_end', len(o))]
    out = {n: ''.join(o[a:b]) for (n, a), (_, b) in zip(pts_, pts_[1:])}
    out['_open'] = o[0]
    # head geometry in generator units (y down, head centre at 0,0) for the engine: mouth position, cheeks, crown
    out['_geo'] = dict(mx=mx, my=my, mw=mw, ml=mx - mw * 0.75, mr=mx + mw * 0.75 * far_k, rx=rx, ry=ry, cheek=hw(my), crown=-ry - vol, forehead=mid(-ry * 0.8), nx=tip[0], ny=tip[1])
    return out


def suit(x, y, s, flip=False, jacket='#1f2a44', tie='#c0272d'):
    t = f'translate({x},{y}) scale({-s if flip else s},{s})'
    return (f'<g transform="{t}"><path d="M-90,150 C-70,118 80,118 100,150 L110,220 L-100,220Z" fill="{jacket}" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M-22,124 L8,170 L40,124 C20,118 -4,118 -22,124Z" fill="#f4f2ec" stroke="{INK}" stroke-width="3.4"/>'
            f'<path d="M2,132 L14,132 L20,148 L12,220 L-2,220 L-6,148Z" fill="{tie}" stroke="{INK}" stroke-width="3.2"/></g>')


def neck(x, y, s, flip=False, col='#8e1f24'):
    t = f'translate({x},{y}) scale({-s if flip else s},{s})'
    return (f'<g transform="{t}"><path d="M-70,150 C-60,120 60,120 80,150 L90,220 L-80,220Z" fill="{col}" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M5,110 L5,150" stroke="{INK}" stroke-width="6" stroke-linecap="round"/></g>')


# Hand-set caricatures (no seed needed): every identity field can be fixed by hand like this.
TYCOON = dict(rx=96, ry=118, jaw=1.1, chin=-2, fore=0.9, nose=34, nose_type='hook', nose_hook=0.0, eye_y=-16, eye_gap=0.42,
              eye_w=15, eye_h=7, pupil=3.2, brow_w=8, bulge=0.0, mouth_w=26, mouth_y=70, lip=0.7, teeth='none', teeth_n=2, teeth_seed=1,
              wr=2, bags=2, age=0.8, hair='#e8c25a', brow_col='#d9b04e', hair_style='swoop', hair_len='short', vol=22, hair_weird=1,
              beard='none', hat='none', ear=1.0, crown=False, asym=1, skin='#eaa86a', skin_sh='#cf8a4f', goggle='#f4d7ac', jowls=True)
STATESMAN = dict(rx=74, ry=128, jaw=0.82, chin=10, fore=0.95, nose=32, nose_type='hook', nose_hook=-0.2, eye_y=-20, eye_gap=0.42,
                 eye_w=16, eye_h=8, pupil=3.6, brow_w=7, bulge=0.0, mouth_w=40, mouth_y=74, lip=0.5, teeth='none', teeth_n=2, teeth_seed=1,
                 wr=2, bags=1, age=0.6, hair='#2b2724', brow_col='#1e1a18', hair_style='crop', hair_len='short', vol=4, hair_weird=1, grey=True,
                 beard='none', hat='none', ear=1.55, crown=False, asym=1, skin='#8d5c3d', skin_sh='#6f4630')
