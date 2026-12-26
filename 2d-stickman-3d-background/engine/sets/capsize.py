# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Capsize: a ship rolls over about its long axis and sinks; chosen crew are flung over the side into the sea.

plan.json FX call (after the sets and actors exist):
    {"call": "sets.capsize.capsize", "ship_id": "pirate", "t0": 63.1, "t1": 64.5, "side": 1, "throw": ["p1", "p2"]}

capsize(ctx, ship_id, t0, t1, side=1, angle=165, sink=1.5, throw=None, throw_t=None, seed=11,
        pivot_z=0.6, drift=1.5, splash=True, splash_scale=7.0)
  side      +1 = rolls to starboard (masts go down on the +X side), -1 = to port. People are flung toward that side.
  angle     final roll (deg). Ease: a fast start as the wave hits (~70 deg by 24% of the time), a ~3%
            overshoot, then it settles at `angle`.
  sink      metres the hull settles by t1. drift: metres it is shoved sideways toward `side`.
  pivot_z   roll axis height in ship-local metres (waterline 0, keel -1.5, deck 2.4). 0.6 leaves the upturned keel
            ~1 m proud of the sea with sink 1.5.
  throw     actor ids to fling overboard. throw_t: absolute seconds, a list (one per actor) or one number (first
            throw, the rest follow 0.12 s apart). Default: staggered over the first 40% of [t0, t1], capped at the
            moment the roll passes 70 deg (~24% with the default ease), so nobody launches from under water.
  splash    fx.splash bursts along the rail as it goes under (~45 deg) and where the masts slap the sea (~95 deg).

How it works
  * Ship: a new Empty `<id>_capsize` is put between the root `<id>_ship` and all of its children (hull, kit, wheel,
    anchors ... and so the actors standing on those anchors). The root keeps ship.py's bob/pitch/roll/lift keys
    untouched; the layer adds the capsize roll (about ship-local Y through (0, 0, pivot_z)), sink and drift. At rest
    the layer is identity, so anything that sampled the ship before (rail checks) is still right.
  * Thrown actor: its card is unparented for the whole take and keyed in WORLD space every frame: riding its deck
    anchor (sampled, so it follows bob/roll/capsize) until its throw time, then a ballistic arc (apex 1.6-2.6 m above
    the launch point, ~0.9 s flight) up and out over the `side` rail, landing 4-10 m off the hull on the sea. In flight the card
    spins in its own plane (one whole turn, so it lands upright), arms and legs flail, the face goes shock ->
    scared. On impact: fx.splash + a squash, a dip, then it bobs waist-deep waving its arms (and follows the sea's
    surface when a `sea` set exists). Idle / blink keys from idle_fill inside the window are removed first.
  * A thrown actor must not be mid-beat at its throw time: if it is, the throw waits for that beat to end (WARN),
    or the actor is skipped when the beat outlasts t1.
Actors on the ship that are not thrown ride the deck over and go under with it.
"""
import math
import random

import bpy
from mathutils import Vector, Matrix

import core
from core import F
from sets.sea import fcurves_of, set_interp

FPS = 30
TAU = 2 * math.pi
HB = 2.75            # ship.py half beam
G = 28.0             # cartoon gravity: snappy arcs that land in ~0.9 s from deck height


# ------------------------------------------------------------------ easing
def _roll_ease(u):
    """0..1: fast start (ease-out, slope 2), ~3% overshoot near u 0.88, settles at 1."""
    if u <= 0.0:
        return 0.0
    if u >= 1.0:
        return 1.0
    return 1.0 - (1.0 - u) ** 2 + 0.5 * u * u * (1.0 - u)


def _u_for(frac):
    """First u where _roll_ease(u) >= frac."""
    for i in range(1001):
        if _roll_ease(i / 1000) >= frac:
            return i / 1000
    return 1.0


# ------------------------------------------------------------------ helpers
def _layer(root, sid):
    """`<id>_capsize` Empty under the root, or under ship.py's `<id>_ride` layer when the ship rides a wave
    (root bob/roll -> ride lift/pitch -> capsize roll), so a riding ship still capsizes about its own keel."""
    name = f'{sid}_capsize'
    ride = bpy.data.objects.get(f'{sid}_ride')
    host = ride if (ride is not None and ride.parent is root) else root
    lay = bpy.data.objects.get(name)
    if lay is not None and lay.parent is host:
        return lay
    lay = bpy.data.objects.new(name, None)
    for c in root.users_collection:
        c.objects.link(lay)
    lay.empty_display_size = 2.0
    lay.parent = host
    for ch in list(host.children):
        if ch is lay:
            continue
        mpi = ch.matrix_parent_inverse.copy()
        ch.parent = lay
        ch.matrix_parent_inverse = mpi          # layer is identity at rest -> world transforms unchanged
    return lay


def _del_keys(id_data, f_a, f_b, prefixes=None):
    """Remove keyframes in [f_a, f_b] (optionally only on data paths starting with one of `prefixes`)."""
    if id_data is None:
        return
    for fc in fcurves_of(id_data):
        if prefixes and not any(fc.data_path.startswith(p) for p in prefixes):
            continue
        kps = fc.keyframe_points
        for i in range(len(kps) - 1, -1, -1):
            if f_a - 0.5 <= kps[i].co.x <= f_b + 0.5:
                kps.remove(kps[i])
        fc.update()


class _Samp:
    """World matrices of objects per frame (one frame_set per frame, heavy sea modifiers muted)."""

    def __init__(self, ctx, objs, frames):
        sc = ctx.scene
        cur = sc.frame_current
        mods = [(m, m.show_viewport) for m in getattr(ctx, '_solve_hidden', [])]
        for m, _ in mods:
            m.show_viewport = False
        self.m = {o.name: {} for o in objs}
        for f in frames:
            sc.frame_set(f)
            for o in objs:
                self.m[o.name][f] = o.matrix_world.copy()
        for m, v in mods:
            m.show_viewport = v
        sc.frame_set(cur)

    def mat(self, o, f):
        return self.m[o.name][f]


def _busy_end(Ao, t):
    """End time of an action beat running at t (body / arms / legs), else None."""
    ends = [b for lst in (Ao.body_busy, Ao.arm_busy[1], Ao.arm_busy[-1], Ao.leg_busy) for a, b in lst
            if a + 1e-3 < t < b - 1e-3]
    return max(ends) if ends else None


def _sea_heights(ctx, xy, frames):
    """Sea surface z at world xy for frames (sampled every 3rd frame, linear between). 0 without a sea."""
    if getattr(ctx, 'sea_obj', None) is None:
        return {f: 0.0 for f in frames}
    from sets import sea
    sc = ctx.scene
    cur = sc.frame_current
    fs = frames[::3] + ([frames[-1]] if (len(frames) - 1) % 3 else [])
    zs = {}
    for f in fs:
        sc.frame_set(f)
        zs[f] = sea.surface_z(ctx, xy[0], xy[1])
    sc.frame_set(cur)
    out = {}
    for f in frames:
        a = max(k for k in fs if k <= f)
        b = min(k for k in fs if k >= f)
        out[f] = zs[a] if a == b else zs[a] + (zs[b] - zs[a]) * (f - a) / (b - a)
    return out


# ------------------------------------------------------------------ main
def capsize(ctx, ship_id, t0, t1, side=1, angle=165, sink=1.5, throw=None, throw_t=None, seed=11,
            pivot_z=0.6, drift=1.5, splash=True, splash_scale=7.0, **_ignored):
    sid = ship_id
    root = bpy.data.objects.get(f'{sid}_ship')
    if root is None:
        raise KeyError(f'capsize: no ship {sid!r}')
    side = 1 if float(side) >= 0 else -1
    rng = random.Random(seed)
    lay = _layer(root, sid)
    fA, fB = ctx.fr0 - 10, ctx.fr1 + 10
    f0, f1 = F(t0), F(t1)
    D = max(1e-3, t1 - t0)

    # ---------------------------------------------------------- the ship: roll + sink + drift on the layer
    piv = Vector((0.0, 0.0, pivot_z))
    lay.rotation_mode = 'XYZ'
    for f in range(min(fA, f0 - 1), max(fB, f1 + 1) + 1):
        u = (f / FPS - t0) / D
        e = _roll_ease(u)
        a = math.radians(side * angle * e)
        R = Matrix.Rotation(a, 3, 'Y')
        s = core.smooth(u)                                   # sink / drift: plain ease
        loc = piv - R @ piv + Vector((side * drift * s, 0.0, -sink * s))
        lay.location = loc
        lay.rotation_euler = (0.0, a, 0.0)
        lay.keyframe_insert('location', frame=f)
        lay.keyframe_insert('rotation_euler', index=1, frame=f)
    set_interp(lay, 'LINEAR')

    # ---------------------------------------------------------- slam splashes
    if splash:
        import fx
        hits = []
        u_rail = _u_for(min(0.9, 45.0 / angle))          # the rail goes under at ~45 deg
        u_mast = _u_for(min(1.0, 95.0 / angle))          # the masts slap the sea at ~95 deg, ~12 m out
        for y, k in ((-5.5, 0.85), (0.0, 1.0), (5.0, 0.8)):
            hits.append((t0 + u_rail * D, Vector((side * (HB + 1.0), y, 0.3)), splash_scale * k))
        for y, x, k in ((1.0, 12.0, 1.15), (5.6, 10.0, 0.9)):
            hits.append((t0 + u_mast * D, Vector((side * x, y, 0.3)), splash_scale * k))
        ctx.scene.frame_set(F(t0))
        for t_h, p_loc, scl in hits:
            ctx.scene.frame_set(F(t_h))
            M = root.matrix_world.copy()
            p = M @ p_loc
            p.z = 0.3
            fx.splash(ctx, p, t_h, scale=scl, seed=rng.randint(1, 999))
        ctx.scene.frame_set(F(t0))

    # ---------------------------------------------------------- crew overboard
    throw = [throw] if isinstance(throw, str) else list(throw or [])
    objs = getattr(ctx, '_actor_objs', {})
    plan = []
    n = len(throw)
    for i, aid in enumerate(throw):
        Ao = objs.get(aid)
        if Ao is None:
            print(f'[capsize] WARN: no actor {aid!r} to throw (known: {sorted(objs)})')
            continue
        if isinstance(throw_t, (list, tuple)):
            tt = float(throw_t[i] if i < len(throw_t) else throw_t[-1] + 0.12 * (i - len(throw_t) + 1))
        elif throw_t is not None:
            tt = float(throw_t) + 0.12 * i
        else:   # across the first 40%, but all gone before the deck passes ~70 deg (later = launched from under water)
            t_last = t0 + min(0.4, _u_for(min(1.0, 70.0 / max(1.0, angle)))) * D
            t_first = t0 + 0.04 * D
            tt = t_first + (t_last - t_first) * (i / max(1, n - 1) if n > 1 else 0.0)
        be = _busy_end(Ao, tt)
        if be is not None:
            if be < t1:
                print(f'[capsize] WARN: {aid} is mid-beat at {tt:.2f}s; throw delayed to {be + 0.03:.2f}s')
                tt = be + 0.03
            else:
                print(f'[capsize] WARN: {aid} is mid-beat until {be:.2f}s (past t1); not thrown')
                continue
        plan.append((aid, Ao, tt))
    if not plan:
        return lay

    frames = list(range(fA, fB + 1))
    roots = [Ao.ch.root for _, Ao, _ in plan]
    smp = _Samp(ctx, roots + [root], frames)
    out_sea = []
    for k, (aid, Ao, tt) in enumerate(plan):
        out_sea.append(_throw_one(ctx, Ao, tt, t0, side, smp, root, frames, rng, k, len(plan)))
    print(f'[capsize] {sid}: roll {side * angle:+.0f} deg {t0:.2f}-{t1:.2f}s, thrown '
          + ', '.join(f'{aid}@{tt:.2f}s->{d:.1f}m' for (aid, _, tt), d in zip(plan, out_sea)))
    return lay


def _throw_one(ctx, Ao, tt, t0, side, smp, ship_root, frames, rng, k, n):
    import fx
    ch = Ao.ch
    rt = ch.root
    fA, fB = frames[0], frames[-1]
    ft = max(fA + 1, min(fB - 2, F(tt)))
    f_own = max(fA, F(t0) - 2)                     # from here on this module owns the pose
    be0 = _busy_end(Ao, t0)
    if be0 is not None:
        f_own = max(f_own, F(be0))
    f_own = min(f_own, ft)

    # ---- unparent, keep the world transform: ride the deck (sampled) until the throw
    mw0 = smp.mat(rt, ft)
    s_w = mw0.to_scale().z
    rt.parent = None
    rt.matrix_parent_inverse = Matrix.Identity(4)
    rt.scale = (s_w, s_w, s_w)
    _del_keys(rt, fA - 50, fB + 50, ['location'])
    for f in range(fA, ft + 1):
        rt.location = smp.mat(rt, f).translation
        rt.keyframe_insert('location', frame=f)

    # ---- ballistic arc: up and out over the `side` rail, landing 4-10 m off the hull
    p0 = smp.mat(rt, ft).translation.copy()
    if p0.z < 0.3:
        print(f'[capsize] WARN: {Ao.id} is already under water ({p0.z:.1f} m) at its throw time {tt:.2f}s; throw earlier')
    M = smp.mat(ship_root, ft)
    ctr = M.translation.copy()
    ax = (M.to_3x3() @ Vector((1, 0, 0)))
    ax.z = 0
    ax = ax.normalized() * side                   # outboard
    al = Vector((-ax.y, ax.x, 0)).normalized()    # along the ship
    along = (p0 - ctr).dot(al)
    dist = 4.0 + 6.0 * (k + rng.uniform(0.15, 0.85)) / max(1, n)
    hb = HB * M.to_scale().x
    land = ctr + ax * (hb + dist) + al * (along + rng.uniform(-1.2, 1.2))
    land.z = 0.0
    h = rng.uniform(1.6, 2.6)
    vz = math.sqrt(2 * G * h)
    T = (vz + math.sqrt(max(0.0, vz * vz + 2 * G * (p0.z - land.z)))) / G
    vxy = Vector((land.x - p0.x, land.y - p0.y, 0)) / T
    fl = ft + max(6, int(round(T * FPS)))
    T = (fl - ft) / FPS
    vxy = Vector((land.x - p0.x, land.y - p0.y, 0)) / T
    vz = (land.z - p0.z + 0.5 * G * T * T) / T
    for f in range(ft + 1, fl + 1):
        tau = (f - ft) / FPS
        rt.location = p0 + vxy * tau + Vector((0, 0, vz * tau - 0.5 * G * tau * tau))
        rt.keyframe_insert('location', frame=f)

    # ---- in the sea: dip, pop up, bob waist-deep (riding the sea surface when there is one)
    hip = ch.hip_y * s_w
    wf = [f for f in range(fl + 1, fB + 1)]
    seaz = _sea_heights(ctx, (land.x, land.y), wf) if wf else {}
    ph = rng.uniform(0, TAU)
    for f in wf:
        tau = (f - fl) / FPS
        dip = -0.55 * math.exp(-tau * 5.0) * math.sin(min(math.pi, tau * 7.0))
        settle = -(hip * 0.95) * (1 - math.exp(-tau * 9.0))
        bob = 0.08 * math.sin(TAU * tau / 1.3 + ph) * min(1.0, tau * 2)
        drift = ax * 0.25 * (1 - math.exp(-tau * 2))
        rt.location = land + drift + Vector((0, 0, seaz.get(f, 0.0) + settle + dip + bob))
        rt.keyframe_insert('location', frame=f)
    set_interp(rt, 'LINEAR', 'location')

    # ---- clear idle / blink / mouth keys in the owned window, then pose
    _del_keys(ch.body, f_own, fB + 50)
    for sd in (-1, 1):
        _del_keys(ch.arms[sd].data, f_own, fB + 50)
        _del_keys(ch.hands[sd], f_own, fB + 50, ['location'])
        _del_keys(ch.legs[sd].data, f_own, fB + 50)
    for kind, opts in ch.face.items():
        for obs in opts.values():
            for ob in obs:
                _del_keys(ob, f_own, fB + 50, ['hide_render', 'hide_viewport'])
    Ao.face_log = [x for x in Ao.face_log if x[0] < f_own / FPS - 1e-6]
    t_own = f_own / FPS
    t_fl = fl / FPS
    t_end = fB / FPS
    Ao.body_busy.append((t_own, t_end))
    Ao.arm_busy[1].append((t_own, t_end)); Ao.arm_busy[-1].append((t_own, t_end))
    Ao.leg_busy.append((t_own, t_end)); Ao.mouth_busy.append((t_own, t_end))

    L = ch.spec.get('leg_len', 0.78)
    hx = ch.spec.get('hip_x', 0.05)

    def legs(f, kick):
        for sd in (-1, 1):
            q = kick * sd
            ch.leg(sd, [(sd * hx, 0.02), (sd * hx + sd * 0.06 + q * 0.10, -L * 0.45),
                        (sd * hx + sd * 0.12 + q * 0.20, -L * 0.85 + abs(q) * 0.12),
                        (sd * hx + sd * 0.18 + q * 0.22, -L * 0.85 + abs(q) * 0.12)], f)

    # wave hits: shock, arms thrown up, a stagger toward the roll
    Ao.face('shock', t_own)
    for sd in (-1, 1):
        Ao.key_arm(sd, 55, t_own + 0.04, 1.05, 0.2)        # up and OUT: straight up hides behind the head
    ch.key_body(f_own, 0.0, 0.0)
    if ft - f_own > 3:
        ch.key_body(ft - 1, -0.03, 0.18 * (1 if k % 2 else -1))
        legs(ft - 1, 0.0)
    # flight: spin in the card plane (whole turns -> lands upright), flail
    turns = 1 if k % 2 else -1                     # one whole turn: lands upright, stays readable under motion blur
    Ao.face('scared', tt + 0.06)
    nfl = fl - ft
    for i, f in enumerate(range(ft, fl + 1, 2)):
        u = (f - ft) / max(1, nfl)
        e = u * (2 - u) * 0.15 + u * 0.85                 # a quick whip off the deck, then steady spin
        ch.key_body(f, 0.0, TAU * turns * e, 1.0, 1.0)
        w = 1 if i % 2 else -1
        Ao.key_arm(1, 35 + 30 * w, f / FPS, 1.1, 0.35)
        Ao.key_arm(-1, 35 - 30 * w, f / FPS, 1.1, 0.35)
        legs(f, 0.9 * w)
    ch.key_body(fl, 0.0, TAU * turns, 1.0, 1.0)
    # splash + squash on impact
    fx.splash(ctx, Vector((land.x, land.y, seaz.get(fl + 1, 0.0) + 0.05)), t_fl, scale=2.2, seed=rng.randint(1, 999))
    ch.key_body(fl + 2, -0.06, TAU * turns, 1.25, 0.78)
    ch.key_body(fl + 6, 0.0, TAU * turns, 0.95, 1.06)
    Ao.face('scared', t_fl + 0.03)
    # waist-deep: arms waving for help, little rock
    for i, f in enumerate(range(fl + 8, fB + 1, 6)):
        w = 1 if i % 2 else -1
        ch.key_body(f, 0.0, TAU * turns + 0.07 * w, 1.0, 1.0)
        Ao.key_arm(1, 50 + 15 * w, f / FPS, 1.1, 0.2)
        Ao.key_arm(-1, 50 - 15 * w, f / FPS, 1.1, 0.2)
        legs(f, 0.4 * w)
        if i % 4 == 2:
            Ao.mouth('o', f / FPS)
        elif i % 4 == 0 and i:
            Ao.mouth('gritted', f / FPS)
    return dist + hb
