# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Body poses: sit, crouch, kneel, bend, stance (whole-body) and hip, hold2 (arms). A plan that uses none of these builds exactly as before: nothing here runs until a beat
asks for one of them.

Beats (see plan_schema.md):
  {"t": 2.0, "who": "a", "do": "sit", "seat_h": 0.45}                  feet on the floor, knees bent
  {"t": 2.0, "who": "a", "do": "sit", "seat_h": 1.05}                  seat above leg length: legs dangle and swing
  {"t": 2.0, "who": "a", "do": "sit", "seat_h": 0.48, "legs": "out", "side": "r"}   profile sit: thighs level toward
                                                                        side, shins down, both shoes toward side
                                                                        (optional "thigh" 0.46 x leg_len, "knee_dy" -0.03)
  {"t": 2.0, "who": "a", "do": "sit", ..., "shift": [-0.24, 0, 0], "in": 0.35}   sits down backward: the root moves by shift
                                                                        (parent-local m) over the ease-in ("in" s, default 0.16)
  {"t": 2.0, "who": "a", "do": "crouch", "lean": 12, "side": "r"}      knees out, optional forward lean
  {"t": 2.0, "who": "a", "do": "kneel", "side": "r"}                   one knee down; `side` is the leg in front
  {"t": 2.0, "who": "a", "do": "bend", "side": "r", "ang": 55}         folds at the hips toward `side`, arms hang
  {"t": 2.0, "who": "a", "do": "stance", "style": "wide"}              wide | step | knock | cross
  {"t": 2.0, "who": "a", "do": "hip", "side": "both", "until": 4.0}    r | l | both
  {"t": 2.0, "who": "a", "do": "hold2", "prop": "blueprint", "until": 4.0}  both hands in front, prop optional

Whole-body poses stay on through later beats (faces, talk, point, laugh) until their `until`, the actor's next
whole-body pose, a walk/run/swing/slide, or the end of the take. hip and hold2 are arm actions and follow the same rule
as hold and toast: without `until` they end at the actor's next beat.

How it works: legs and head are children of the body, so a pose lowers/tilts the body, then keys the legs so the feet
stay where they should be. Cutout.key_body is wrapped per actor, only once that actor has a pose, so other actions and
the idle bob add on top of the pose instead of snapping the body back to standing.
"""
import math

from core import F
from cutout import LAYER

FINGER_LEN, FINGER_GAP = 0.052, 0.024   # metres; fingers stay this size whatever the prop's size, like the hands
IN, OUT = 0.16, 0.16        # seconds into and out of a pose
HOLD_AMP = 0.5              # idle bob and action bounces are halved while posed, so planted feet don't skate
KNEE_W = 30.0               # NURBS weight on knee + ankle control points for a sharp knee (sit legs:"out")
BODY_POSES = ('sit', 'crouch', 'kneel', 'bend', 'stance')
ENDS_POSE = ('walk', 'run', 'swing', 'slide')


# ---------------------------------------------------------------- body offset, active only for posed actors

def _smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def _weight(w, f):
    if f <= w['f0'] or f >= w['f3']:
        return 0.0
    if f < w['f1']:
        return _smooth((f - w['f0']) / max(1, w['f1'] - w['f0']))
    if f <= w['f2']:
        return 1.0
    return 1.0 - _smooth((f - w['f2']) / max(1, w['f3'] - w['f2']))


def _base(A, f):
    dy = rot = k = 0.0
    for w in A._pose_w:
        c = _weight(w, f)
        dy += c * w['dy']
        rot += c * w['rot']
        k += c
    return dy, rot, min(1.0, k)


def _install(A):
    if getattr(A, '_pose_w', None) is not None:
        return
    A._pose_w = []
    A._pose_open = None
    orig = A.ch.key_body

    def key_body(frame, dy=0.0, rot=0.0, sx=1.0, sy=1.0):
        bdy, brot, k = _base(A, frame)
        amp = 1.0 - (1.0 - HOLD_AMP) * k
        orig(frame, dy * amp + bdy, rot * amp + brot, sx, sy)

    A.ch.key_body = key_body


# ---------------------------------------------------------------- card space <-> body space

def _to_body(ch, w, x, y):
    """A point in card space (feet at y=0) -> body-local, for a body lowered by dy and turned by rot."""
    y -= ch.hip_y + w['dy']
    c, s = math.cos(-w['rot']), math.sin(-w['rot'])
    return x * c - y * s, x * s + y * c


def _to_card(ch, w, x, y):
    c, s = math.cos(w['rot']), math.sin(w['rot'])
    return x * c - y * s, x * s + y * c + ch.hip_y + w['dy']


def _leg_body(ch, w, sd, knee, ankle, toe):
    hip = (sd * ch.spec.get('hip_x', 0.05), 0.02)
    return [hip] + [_to_body(ch, w, *p) for p in (knee, ankle, toe)]


# ---------------------------------------------------------------- pose shapes (card space; sd = -1 or 1)

def _foot(sd, x, y=0.02, toe=0.055):
    return (sd * x, y), (sd * (x + toe), y - 0.02)


def _sit(ch, b, side):
    L, hx = ch.hip_y, ch.spec.get('hip_x', 0.05)
    scale = ch.root.scale.z or 1.0
    H = b['seat_h'] / scale + 0.02 if 'seat_h' in b else L * 0.58
    w = {'dy': H - L, 'rot': math.radians(b.get('lean', 0)) * -side, 'dangle': H >= L * 0.98}
    legs = {}
    if b.get('legs') == 'out':
        # legs "out": a profile sit on a flat card. Both thighs run level
        # from the hip toward the beat's `side` (+1 = card right) over the seat front, shins drop to the floor, feet
        # forward. Place the card just in front of the seat as the camera sees it (take actor offset) so the chair
        # sits behind the body instead of through it.
        # A leg is an order-3 NURBS whose knee and ankle are control points, so at weight 1 the curve never reaches
        # them (one swoop from hip to mid-shin, no knee). KNEE_W on both inner points pulls it onto the polyline
        # hip-knee-ankle-toe with small rounded corners. The far leg's shoe is mirrored so both toes point to `side`.
        th = b.get('thigh', 0.46) * L
        for sd, dx in ((-side, -side * 0.035), (side, 0.0)):
            kx = side * (hx + th) + dx
            ax = kx + side * 0.02
            # knee_dy: knee height vs the hip line; -0.03 lets the thighs droop over a seat lip in front of the card,
            # ~0.005 rests them on top of a seat the card stands in (else they sink into the cushion)
            legs[sd] = ((kx, H + b.get('knee_dy', -0.03)), (ax, 0.06), (ax + side * 0.075, 0.0))
        w['dangle'] = False
        w['leg_wt'] = (1.0, KNEE_W, KNEE_W, 1.0)
        w['flip'] = -side
        return w, legs
    for sd in (-1, 1):
        if w['dangle']:
            ankle_y = H - L * 0.74
            legs[sd] = ((sd * (hx + 0.05), H - L * 0.38), (sd * (hx + 0.02), ankle_y),
                        (sd * (hx + 0.06), ankle_y - 0.03))
        else:
            ankle, toe = _foot(sd, hx + 0.05)
            legs[sd] = ((sd * (hx + 0.10), H * 0.52), ankle, toe)
    return w, legs


def _crouch(ch, b, side):
    L, hx = ch.hip_y, ch.spec.get('hip_x', 0.05)
    H = L * b.get('height', 0.55)
    w = {'dy': H - L, 'rot': math.radians(b.get('lean', 0)) * -side}
    legs = {}
    for sd in (-1, 1):
        ankle, toe = _foot(sd, hx + 0.10)
        legs[sd] = ((sd * (hx + 0.27), H * 0.86), ankle, toe)
    return w, legs


def _kneel(ch, b, side):
    L, hx = ch.hip_y, ch.spec.get('hip_x', 0.05)
    H = L * b.get('height', 0.30)
    w = {'dy': H - L, 'rot': math.radians(b.get('lean', 0)) * -side}
    ankle, toe = _foot(side, hx + 0.15)
    legs = {side: ((side * (hx + 0.24), H * 1.02), ankle, toe),
            -side: ((-side * 0.01, 0.0), (-side * (hx + 0.16), 0.03), (-side * (hx + 0.23), 0.0))}
    return w, legs


def _bend(ch, b, side):
    L, hx = ch.hip_y, ch.spec.get('hip_x', 0.05)
    w = {'dy': -L * 0.06, 'rot': -side * math.radians(b.get('ang', 55))}
    w['head'] = -w['rot'] * b.get('head_up', 0.6)     # the head stays closer to upright than the torso
    legs = {}
    for sd in (-1, 1):
        ankle, toe = _foot(sd, hx + 0.04)
        legs[sd] = ((sd * hx - side * 0.05, L * 0.50), ankle, toe)
    return w, legs


def _stance(ch, b, side):
    L, hx = ch.hip_y, ch.spec.get('hip_x', 0.05)
    style = b.get('style', 'wide')
    if style == 'wide':
        w, spread = {'dy': -0.02, 'rot': 0.0}, {-1: 0.13, 1: 0.13}
        return w, {sd: ((sd * (hx + 0.09), L * 0.5), *_foot(sd, hx + spread[sd])) for sd in (-1, 1)}
    if style == 'step':
        w = {'dy': -0.015, 'rot': -side * 0.04}
        return w, {side: ((side * (hx + 0.09), L * 0.52), *_foot(side, hx + 0.19)),
                   -side: ((-side * (hx + 0.01), L * 0.5), *_foot(-side, hx - 0.03))}
    if style == 'knock':
        w = {'dy': -0.012, 'rot': 0.0}
        return w, {sd: ((sd * (hx - 0.07), L * 0.5), *_foot(sd, hx + 0.08, toe=-0.04)) for sd in (-1, 1)}
    if style == 'cross':
        w = {'dy': -0.008, 'rot': side * 0.05}
        return w, {side: ((side * (hx - 0.02), L * 0.5), *_foot(-side, hx + 0.05)),
                   -side: ((-side * (hx - 0.01), L * 0.5), *_foot(-side, hx - 0.02))}
    raise ValueError(f"stance style {style!r}: use wide, step, knock or cross")


SHAPES = {'sit': _sit, 'crouch': _crouch, 'kneel': _kneel, 'bend': _bend, 'stance': _stance}


# ---------------------------------------------------------------- opening and closing a pose

def _legs_now(A, w):
    return {sd: _leg_body(A.ch, w, sd, *w['legs'][sd]) for sd in (-1, 1)}


def _key_leg(ch, w, sd, pts, frame):
    """ch.leg, plus the pose's NURBS weights (w['leg_wt']) when it has them; weight 1 keys stay exactly as before."""
    wt = w.get('leg_wt') if w else None
    if not wt:
        ch.leg(sd, pts, frame)
        return
    sp = ch.legs[sd].data.splines[0]
    for i, p in enumerate(pts):
        sp.points[i].co = (p[0], p[1], sp.points[i].co[2], wt[i])
        sp.points[i].keyframe_insert('co', frame=frame)


def _key_shoe(ch, sd, flipped, frame):
    sh = getattr(ch, 'sneaker_by_side', {}).get(sd)
    if sh is None:
        return
    sh.scale = (-1.0 if flipped else 1.0, 1.0, 1.0)
    sh.keyframe_insert('scale', index=0, frame=frame)


def _swing_legs(A, w, t_end):
    """A dangling seat: small alternating kicks while the pose holds."""
    if not w.get('dangle'):
        return
    ch, t, k = A.ch, w['t_in'] + 0.3, 0
    base = _legs_now(A, w)
    while t < t_end - 0.2:
        for sd in (-1, 1):
            off = 0.028 * sd * (1 if k % 2 else -1)
            pts = [base[sd][0], base[sd][1]] + [(x + off, y) for x, y in base[sd][2:]]
            ch.leg(sd, pts, F(t))
        t += 0.55
        k += 1


def _hang_arms(A, w, t0, t_in):
    """bend: hands hang straight down from the turned shoulders."""
    ch = A.ch
    pts = {}
    for sd in (-1, 1):
        S = (sd * A.shoulder[0], A.shoulder[1])
        sx, sy = _to_card(ch, w, *S)
        hx, hy = _to_body(ch, w, sx, sy - A.arm_len * 0.95)
        mx, my = _to_body(ch, w, sx + sd * 0.03, sy - A.arm_len * 0.5)
        pts[sd] = [S, (mx, my), (hx, hy)]
        ch.arm(sd, pts[sd], F(t_in))
        entry = [t0, t_in + 1e6]
        A.arm_busy[sd].append(entry)
        w.setdefault('arm_busy', []).append((sd, entry))
    w['arm_pts'] = pts


def _key_head(ch, ang, frame):
    ch.head_obj.rotation_euler = (0, 0, ang)
    ch.head_obj.keyframe_insert('rotation_euler', index=2, frame=frame)


def _end(A, w, t_end, rest=True):
    """Write the keys that hold a pose until t_end and, unless another pose takes over, return to standing."""
    ch = A.ch
    w['f2'], w['f3'] = F(t_end), F(t_end + OUT)
    _swing_legs(A, w, t_end)
    legs = _legs_now(A, w)
    for sd, pts in legs.items():
        _key_leg(ch, w, sd, pts, F(t_end))
        if rest:
            ch.leg(sd, ch.leg_pts(sd, 0), F(t_end + OUT))
    if w.get('flip'):
        _key_shoe(ch, w['flip'], True, F(t_end))
        if rest:
            _key_shoe(ch, w['flip'], False, F(t_end + OUT))
    for sd, entry in w.get('arm_busy', []):
        entry[1] = t_end
        ch.arm(sd, w['arm_pts'][sd], F(t_end))
    if w.get('head'):
        _key_head(ch, w['head'], F(t_end))
        _key_head(ch, 0.0, F(t_end + OUT))
    ch.key_body(F(t_end))
    if rest:
        ch.key_body(F(t_end + OUT))


def _close_open(A, t, rest=True):
    w = getattr(A, '_pose_open', None)
    if w is None:
        return None
    A._pose_open = None
    end = t if w['until'] is None else min(w['until'], t)
    if w['until'] is not None and w['until'] + OUT <= t:
        _end(A, w, w['until'], rest=True)          # it finished by itself before this beat
        return None
    _end(A, w, end, rest=rest)
    return w


def _open(ctx, A, b, t0, side):
    _install(A)
    ch = A.ch
    prev = _close_open(A, t0, rest=False)
    w, legs = SHAPES[b['do']](ch, b, side)
    t_in = t0 + b.get('in', IN)
    if b.get('shift'):                 # sit down backward onto a seat behind the feet: the root moves by `shift` (parent-local m)
        from mathutils import Vector   # while the pose eases in (a flat card standing at the seat's own depth cuts the chair)
        p0 = Vector(ch.root.location)
        ch.root.keyframe_insert('location', frame=F(t0))
        ch.root.location = p0 + Vector(b['shift'])
        ch.root.keyframe_insert('location', frame=F(t_in))
    until = b.get('until')
    if until is not None and until <= t_in:
        until = t_in + 0.04
    w.update(legs=legs, until=until, t_in=t_in, f0=F(t0), f1=F(t_in), f2=F(until) if until else 10 ** 7,
             f3=F(until + OUT) if until else 10 ** 7 + 1)
    A._pose_w.append(w)
    A._pose_open = w
    if prev is None:
        for sd in (-1, 1):
            ch.leg(sd, ch.leg_pts(sd, 0), F(t0))
    ch.key_body(F(t0))
    for sd, pts in _legs_now(A, w).items():
        _key_leg(ch, w, sd, pts, F(t_in))
    ch.key_body(F(t_in))
    was, now = (prev or {}).get('flip'), w.get('flip')
    for sd in (-1, 1):
        if (sd == was) != (sd == now):
            _key_shoe(ch, sd, sd == was, F(t0))
            _key_shoe(ch, sd, sd == now, F(t_in))
    if w.get('head'):
        _key_head(ch, 0.0, F(t0))
        _key_head(ch, w['head'], F(t_in))
    if b['do'] == 'bend' and b.get('arms', True):
        _hang_arms(A, w, t0, t_in)
    A.leg_busy.append((t0, until if until else ctx.t1 + 0.3))


def finalize(ctx, A):
    """Called by idle_fill: closes a pose left open or ending by itself, before idle keys are written."""
    w = getattr(A, '_pose_open', None)
    if w is None:
        return
    A._pose_open = None
    if w['until'] is None:
        _swing_legs(A, w, ctx.t1 + 0.3)
        w['f2'], w['f3'] = 10 ** 7, 10 ** 7 + 1
        for sd, entry in w.get('arm_busy', []):
            entry[1] = ctx.t1 + 0.3
    else:
        _end(A, w, w['until'], rest=True)


# ---------------------------------------------------------------- arm actions

def _sides(b):
    s = b.get('side', 'r')
    return (-1, 1) if s == 'both' else ({'r': 1, 'l': -1, 1: 1, -1: -1}[s],)


def _hip(ctx, A, b, t0, t1):
    ch = A.ch
    for sd in _sides(b):
        S = (sd * A.shoulder[0], A.shoulder[1])
        hand = (sd * ch.body_w * 0.50, ch.body_h * 0.20)
        elbow = (sd * (A.shoulder[0] + A.arm_len * 0.95), ch.body_h * 0.42)
        pts = [S, elbow, hand]
        ch.arm(sd, pts, F(t0 + 0.12))
        ch.arm(sd, pts, F(t1))
        A.arm_busy[sd].append((t0, t1))


def _prop_box(pr):
    """The drawn extent of a prop in its own root space, scale included: (centre x, centre y, half w, half h, top z)."""
    xs, ys, zs = [], [], []
    for ob in pr.children_recursive:
        if ob.type != 'MESH' or not ob.data.vertices:
            continue
        ox = oy = oz = 0.0
        o = ob
        while o is not pr:
            ox, oy, oz = ox + o.location.x, oy + o.location.y, oz + o.location.z
            o = o.parent
        for v in ob.data.vertices:
            xs.append(v.co.x + ox)
            ys.append(v.co.y + oy)
            zs.append(v.co.z + oz)
    sx, sy = pr.scale.x, abs(pr.scale.y)
    x0, x1 = sorted((min(xs) * sx, max(xs) * sx))
    y0, y1 = min(ys) * sy, max(ys) * sy
    return (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, max(zs) * abs(pr.scale.z)


def _fingers(ctx, A, sd, grip, z, f_on, f_off):
    """Three short ink fingers over the prop's edge, drawn in front of it; the hand dot stays behind."""
    import bpy, props
    from cutout import INK
    d = props.Draw()
    L, sp, w = FINGER_LEN, FINGER_GAP, A.ch.lw * 0.9
    for k in (-1, 0, 1):
        if grip == 'sides':
            d.stroke([(sd * 0.004, k * sp), (-sd * L * 0.6, k * sp * 1.04), (-sd * (L - abs(k) * 0.006), k * sp * 1.1)], w, INK, 0)
        else:
            d.stroke([(k * sp, -0.004), (k * sp * 1.04, L * 0.6), (k * sp * 1.1, L - abs(k) * 0.006)], w, INK, 0)
    root = props._empty(props.uname(f'{A.ch.name}_fingers{sd}'), A.ch.hands[sd], (0, 0, z))
    ob = d.build(root.name + '_draw', root)
    props.key_hide([root, ob], [(f_on - 30000, True), (f_on, False), (f_off, True)])
    return root


def _hold2(ctx, A, b, t0, t1):
    """Both hands in front. With a prop, the hands go to the prop's measured edges, so any size works: grip 'sides'
    (default) or 'bottom'. Too wide to reach by the sides = bottom automatically. The prop shows from t0 to t1."""
    import props
    ch = A.ch
    reach = A.shoulder[0] + A.arm_len * 0.95
    pr, box, grip = None, None, None
    y = b.get('y', ch.body_h * (0.34 if b.get('prop') else 0.55))
    gap = b.get('gap', 0.19)
    if b.get('prop'):
        kw = dict(b.get('prop_kw', {}))
        pr = props.make(ctx, b['prop'], parent=ch.hands[1], loc=(0, 0, LAYER * 3), scale=b.get('prop_scale', 1.0), **kw)
        cx, cy, hw, hh, top = box = _prop_box(pr)
        grip = b.get('grip', 'sides')
        if grip not in ('sides', 'bottom'):
            raise ValueError(f"hold2 grip {grip!r}: use sides or bottom")
        if grip == 'sides' and hw > reach:
            grip = 'bottom'
        yc = y + b.get('prop_y', 0.02)
        if grip == 'sides':
            gap = b.get('gap', hw)
            y = yc
        else:
            gap = b.get('gap', min(hw * 0.62, reach))
            y = yc - hh
        pr.location.x = -gap - cx                  # centred between the hands
        pr.location.y = yc - y - cy
    f_on, f_off = F(t0 + 0.14), F(t1)
    for sd in (-1, 1):
        S = (sd * A.shoulder[0], A.shoulder[1])
        hand = (sd * gap, y)
        elbow = (sd * (max(A.shoulder[0], gap) + A.arm_len * 0.34), y - A.arm_len * 0.42)
        pts = [S, elbow, hand]
        ch.arm(sd, pts, f_on)
        ch.arm(sd, pts, f_off)
        A.arm_busy[sd].append((t0, t1))
        if pr is not None and b.get('fingers', True):
            _fingers(ctx, A, sd, grip, LAYER * 3 + box[4] + LAYER, f_on, f_off)
    if pr is not None:
        ctx.anchors[f'{A.id}.held'] = pr            # camera subject "<actor>.held": frame the prop, not the hand gripping its edge
        props.key_hide([pr] + list(pr.children_recursive), [(F(t0) - 30000, True), (F(t0), False), (f_off, True)])


ARM_ACTIONS = {'hip': _hip, 'hold2': _hold2}


def handle(ctx, A, b, t0, t1, side):
    """actors.act() entry. True if this beat was a pose. A beat that moves the whole actor first ends an open pose."""
    do = b.get('do')
    if do in BODY_POSES:
        _open(ctx, A, b, t0, side)
        return True
    if do in ARM_ACTIONS:
        ARM_ACTIONS[do](ctx, A, b, t0, t1)
        return True
    if do in ENDS_POSE and getattr(A, '_pose_open', None) is not None:
        _close_open(A, t0, rest=True)
    return False
