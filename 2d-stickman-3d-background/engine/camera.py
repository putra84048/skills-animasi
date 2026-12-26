# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Auto-framing camera: moves are described by subject + framing, never by coordinates.

A take's camera is a list of KEYS (plan.json "camera"):
  {"t": 12.1,                 # absolute seconds
   "subject": "cook" | "cook.head" | "hero.wheel" | ["captain", "cook"],   # actor, actor part, anchor, or several
   "size": "MCU",             # EWS WS FS MS MCU CU ECU, or a number = visible frame height in metres
   "screen": [0, 0.15],       # where the subject's focus point sits: x,y in -1..1 of the half-frame (+y = up)
   "az": 20, "el": 8,         # camera direction from the subject in degrees (az 0 = camera at -Y looking +Y,
                              #   az 90 = camera at +X); el = height angle above the subject
   "lens": 25, "roll": 0,     # mm (36 mm sensor on the 1920 side), degrees
   "path": "orbit",           # how we travel FROM the previous key: orbit (spherical around the moving focus;
                              #   push/pull/orbit/arc/crane) | linear (straight line; fly-through, whip, dolly)
   "ease": "inout",           # inout | in | out | linear | snap (fast whip: most travel in the middle 30%)
   "shake": 0,                # continuous handheld rattle amplitude (deg) at this key
   "dz": 0}                   # raise/lower the focus point in metres (e.g. 1.0 = rail top above a deck anchor)
Take-level extras: "drift": [deg_per_s, push_per_s] (default [1.2, 0.025]) keeps the camera alive on holds,
"shakes": [{"t": 19.7, "amp": 2.0, "dur": 0.4}] impact rattles, "min_z": 0.8 keeps the lens above water.

Named moves (push, pull, orbit, arc, crane, whip, fly, rattle) are just patterns of these keys; see
`expand_move()` for shorthands that plan.json may use instead of writing two keys by hand.
"""
import math
from mathutils import Vector, Euler, Matrix

import core
import look                                 # frame format (look.RES, look.frame_tans): 9:16 default, 16:9 option

SIZES_ACTOR = {   # visible height as multiple of the character height, focus height as fraction of it
    'EWS': (7.0, 0.5), 'WS': (3.0, 0.5), 'FS': (1.45, 0.52), 'MS': (0.95, 0.66),
    'MCU': (0.62, 0.75), 'CU': (0.40, 0.82), 'ECU': (0.22, 0.85)}
SIZES_THING = {'EWS': 8.0, 'WS': 3.5, 'FS': 2.0, 'MS': 1.6, 'MCU': 1.3, 'CU': 1.0, 'ECU': 0.6}


def ease(u, kind='inout'):
    u = max(0.0, min(1.0, u))
    if kind == 'linear':
        return u
    if kind == 'in':
        return u * u
    if kind == 'out':
        return 1 - (1 - u) ** 2
    if kind == 'snap':          # whip: slow-fast-slow, most travel in the middle
        lo, hi = 1 / (1 + math.exp(7)), 1 / (1 + math.exp(-7))
        return (1 / (1 + math.exp(-14 * (u - 0.5))) - lo) / (hi - lo)
    return u * u * (3 - 2 * u)


def _actor_height(ch):
    s = ch.spec
    return (s.get('leg_len', 0.78) + s.get('body_h', 0.42) + 2 * s.get('head_r', 0.21)) * ch.root.scale.z


def subject_focus(ctx, subject, size):
    """-> (focus world Vector, visible height m) at the current evaluated frame."""
    subs = subject if isinstance(subject, list) else [subject]
    pts, vis = [], []
    for s in subs:
        base, _, part = s.partition('.') if s not in ctx.anchors else (s, '', '')
        if base in ctx.actors and s not in ctx.anchors:
            ch = ctx.actors[base]
            H = _actor_height(ch)
            feet = ch.root.matrix_world.translation
            if part == 'head':
                p = ch.head_obj.matrix_world.translation.copy()
                k = {'EWS': 30, 'WS': 10, 'FS': 6, 'MS': 4, 'MCU': 2.6, 'CU': 1.7, 'ECU': 1.0}
                v = k.get(size, 1.7) * 2 * ch.R if isinstance(size, str) else float(size)
            elif part in ('hand_l', 'hand_r'):
                p = ch.hands[-1 if part == 'hand_l' else 1].matrix_world.translation.copy()
                v = (SIZES_THING.get(size, 1.0) * 0.5) if isinstance(size, str) else float(size)
            else:
                mult, fh = SIZES_ACTOR.get(size, (0.95, 0.66)) if isinstance(size, str) else (float(size) / H, 0.66)
                p = feet + Vector((0, 0, H * fh))
                v = mult * H
        else:
            a = ctx.anchors[s]
            p = a.matrix_world.translation.copy()
            sz = a.get('size', 1.0)
            v = SIZES_THING.get(size, 1.6) * sz if isinstance(size, str) else float(size)
        pts.append(p)
        vis.append(v)
    focus = sum(pts, Vector()) / len(pts)
    v = max(vis)
    if len(pts) > 1:   # make room for everybody: spread across the narrow (horizontal) frame axis
        spread = max((p - q).length for p in pts for q in pts)
        W, H = look.RES
        v = max(v, spread * (H / W) * 1.35, spread * 1.5 if H > W else 0.0)
    return focus, v


def solve(focus, vis, az, el, lens, screen=(0, 0.12), roll=0.0):
    """Camera position + rotation that frames `vis` metres of height around `focus` at screen position."""
    th, tv = look.frame_tans(lens)         # tan(hfov/2), tan(vfov/2); 36 mm sensor on the long side
    d = (vis / 2) / tv
    a, e = math.radians(az), math.radians(el)
    off = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    pos = focus + off * d
    fwd = (focus - pos).normalized()
    right = fwd.cross(Vector((0, 0, 1)))
    if right.length < 1e-6:
        right = Vector((1, 0, 0))
    right.normalize()
    up = right.cross(fwd)
    aim = focus - right * (screen[0] * th * d) - up * (screen[1] * tv * d)
    return pos, aim, roll


def look_euler(pos, aim, roll_deg=0.0):
    q = (aim - pos).to_track_quat('-Z', 'Y')
    e = q.to_euler()
    if roll_deg:
        e.rotate_axis('Z', math.radians(roll_deg))
    return e


def _lerp(a, b, u):
    return a + (b - a) * u


def _noise(t, seed):
    return (math.sin(t * 7.3 + seed) * 0.5 + math.sin(t * 13.1 + 2.1 * seed) * 0.3 + math.sin(t * 23.7 + 0.7 * seed) * 0.2)


DEFAULTS = dict(size='MS', screen=[0, 0.12], az=0.0, el=6.0, lens=25.0, roll=0.0, path='orbit', ease='inout', shake=0.0)


def _fill_keys(keys):
    """Each key inherits missing fields from the previous key (so plan keys can be terse)."""
    out, prev = [], dict(DEFAULTS)
    for k in sorted(keys, key=lambda k: k['t']):
        kk = dict(prev)
        kk.update(k)
        if 'path' not in k:     # after a pan, later keys keep panning from the same spot unless they say otherwise
            kk['path'] = 'pan' if prev.get('path') == 'pan' and 'az' not in k and 'el' not in k else 'orbit'
        if 'ease' not in k:
            kk['ease'] = 'inout'
        out.append(kk)
        prev = kk
    return out


def expand_move(m):
    """Shorthand: {"move": "push", "t0":.., "t1":.., "subject":.., "from": "MS", "to": "MCU", ...} -> 2 keys.
    Moves: push / pull (size change), orbit (az by 'deg'), arc (az+el), crane (el up + optional new subject),
    whip (new subject, snap ease, linear path), fly (linear path to a new subject)."""
    mv = m['move']
    base = {k: v for k, v in m.items() if k not in ('move', 't0', 't1', 'from', 'to', 'deg', 'rise', 'to_subject')}
    a = dict(base, t=m['t0'])
    b = dict(base, t=m['t1'])
    if mv in ('push', 'pull'):
        a['size'], b['size'] = m.get('from', 'MS'), m.get('to', 'MCU')
    elif mv == 'orbit':
        b['az'] = base.get('az', 0) + m.get('deg', 60)
    elif mv == 'arc':
        b['az'] = base.get('az', 0) + m.get('deg', 35)
        b['el'] = base.get('el', 6) + m.get('rise', 10)
    elif mv == 'crane':
        b['el'] = base.get('el', 6) + m.get('rise', 35)
        if 'to' in m:
            b['size'] = m['to']
        if 'to_subject' in m:
            b['subject'] = m['to_subject']
    elif mv in ('whip', 'fly', 'pan'):
        b['subject'] = m['to_subject']
        b['path'] = 'linear' if mv == 'fly' else 'pan'
        b['ease'] = 'snap' if mv == 'whip' else 'inout'
        if 'to' in m:
            b['size'] = m['to']
    if 'from' in m and mv not in ('push', 'pull'):
        a['size'] = m['from']
    return [a, b]


def keys_from_plan(cam_spec):
    keys = []
    for k in cam_spec:
        keys += expand_move(k) if 'move' in k else [k]
    # a later key at the same time as an earlier one replaces it (moves chain: end of one = start of next)
    by_t = {}
    for k in keys:
        if k['t'] in by_t:
            merged = dict(by_t[k['t']]); merged.update(k); by_t[k['t']] = merged
        else:
            by_t[k['t']] = k
    return _fill_keys(list(by_t.values()))


def _bracket(keys, t):
    if t <= keys[0]['t']:
        return keys[0], keys[0], 0.0
    if t >= keys[-1]['t']:
        return keys[-1], keys[-1], 0.0
    for A, B in zip(keys, keys[1:]):
        if A['t'] <= t <= B['t']:
            return A, B, ease((t - A['t']) / max(1e-6, B['t'] - A['t']), B['ease'])
    return keys[-1], keys[-1], 0.0


def _vis_of(ctx, k):
    f, v = subject_focus(ctx, k['subject'], k['size'])
    if k.get('dz'):                      # look a little above/below the subject's natural focus (e.g. rail top)
        f = f + Vector((0, 0, float(k['dz'])))
    return f, v


def _orbit_pos(ctx, k, t, drift, tmid):
    f, v = _vis_of(ctx, k)
    dz = drift[0] * (t - tmid)
    push = math.exp(-drift[1] * (t - tmid))
    pos, aim, _ = solve(f, v * push, k['az'] + dz, k['el'], k['lens'], k['screen'])
    return pos, aim, f, v


def _pan_aim(ctx, k, pos, t, drift, tmid):
    """Aim from a fixed position at k's subject; lens zooms so k's size fills the frame."""
    f, v = _vis_of(ctx, k)
    push = math.exp(-drift[1] * (t - tmid))
    dist = max(0.3, (f - pos).length)
    vfit = look.frame_tans(18.0)[1]           # vertical tan at lens 18 = the 36 mm sensor's vertical share
    lens = max(12.0, min(150.0, 18.0 * vfit / ((v * push / 2) / dist)))
    fwd = (f - pos).normalized()
    right = fwd.cross(Vector((0, 0, 1))).normalized()
    up = right.cross(fwd)
    th, tv = look.frame_tans(lens)
    aim = f - right * (k['screen'][0] * th * dist) - up * (k['screen'][1] * tv * dist)
    return aim, lens


def _solve_frame(ctx, keys, t, drift, tmid, min_z):
    A, B, u = _bracket(keys, t)
    P = {k: _lerp(float(A[k]), float(B[k]), u) for k in ('az', 'el', 'lens', 'roll')}
    if A['path'] == 'pan' or (B['path'] == 'pan' and B is not A):
        # camera holds the position of the last non-pan key; re-aims (and zooms) toward the subjects
        i = keys.index(A)
        base = next(k for k in reversed(keys[:i + 1]) if k['path'] != 'pan') if any(k['path'] != 'pan' for k in keys[:i + 1]) else A
        pos, aim0, _, _ = _orbit_pos(ctx, base, t, drift, tmid)
        if A['path'] == 'pan':
            aa, la = _pan_aim(ctx, A, pos, t, drift, tmid)
        else:
            aa, la = aim0, float(A['lens'])
        ab, lb = _pan_aim(ctx, B, pos, t, drift, tmid) if B is not A else (aa, la)
        # interpolate the aim DIRECTION (not the point) so whips sweep evenly
        da, db = (aa - pos).normalized(), (ab - pos).normalized()
        d = da.slerp(db, u) if hasattr(da, 'slerp') else da.lerp(db, u)
        aim = pos + d * 10.0
        P['lens'] = math.exp(_lerp(math.log(la), math.log(lb), u))
    else:
        pa, aa, fa, va = _orbit_pos(ctx, A, t, drift, tmid)
        if B is A:
            pos, aim = pa, aa
        elif B['path'] == 'linear':
            pb, ab, fb, vb = _orbit_pos(ctx, B, t, drift, tmid)
            pos, aim = pa.lerp(pb, u), aa.lerp(ab, u)
        else:
            fb, vb = _vis_of(ctx, B)
            dz = drift[0] * (t - tmid)
            push = math.exp(-drift[1] * (t - tmid))
            scr = [_lerp(A['screen'][i], B['screen'][i], u) for i in (0, 1)]
            vis = math.exp(_lerp(math.log(va), math.log(vb), u)) * push
            pos, aim, _ = solve(fa.lerp(fb, u), vis, P['az'] + dz, P['el'], P['lens'], scr)
    if min_z is not None and pos.z < min_z:
        aim = aim + Vector((0, 0, min_z - pos.z)) * 0.5
        pos.z = min_z
    return pos, aim, P

def animate(ctx, cam, cam_spec, take):
    """Solve and keyframe the camera for every frame of the take."""
    import bpy
    keys = keys_from_plan(cam_spec)
    drift = take.get('drift', [1.2, 0.025])
    shakes = take.get('shakes', [])
    min_z = take.get('min_z', None)
    tmid = 0.5 * (ctx.t0 + ctx.t1)
    sc = ctx.scene
    for m in ctx._solve_hidden:
        m.show_viewport = False
    seed = sum(ord(c) for c in take.get('id', 'T'))
    results = []
    last = None
    for f in ctx.frames():
        if last is not None:            # cards copy the camera rotation: evaluate them facing the camera
            cam.location, cam.rotation_euler = last
        sc.frame_set(f)
        t = f / core.FPS
        for it in range(2 if last is not None else 3):
            if it:
                cam.location, cam.rotation_euler = pos, look_euler(pos, aim, 0.0)
                bpy.context.view_layer.update()
            pos, aim, P = _solve_frame(ctx, keys, t, drift, tmid, min_z)
        last = (pos.copy(), look_euler(pos, aim, 0.0))
        A, B, u = _bracket(keys, t)
        shake = _lerp(float(A['shake']), float(B['shake']), u)
        for s in shakes:
            dt = t - s['t']
            if 0 <= dt <= s.get('dur', 0.4):
                shake += s.get('amp', 2.0) * (1 - dt / s.get('dur', 0.4)) ** 2
        rot = look_euler(pos, aim, P['roll'])
        if shake:
            rot.x += math.radians(shake * _noise(t * 2.2, seed))
            rot.z += math.radians(shake * _noise(t * 2.2, seed + 5.0))
        results.append((f, pos.copy(), rot.copy(), P['lens']))
    for m in ctx._solve_hidden:
        m.show_viewport = True
    prev = None
    for f, pos, rot, lens in results:
        if prev is not None:
            rot.make_compatible(prev)
        prev = rot
        cam.location = pos
        cam.rotation_euler = rot
        cam.data.lens = lens
        cam.keyframe_insert('location', frame=f)
        cam.keyframe_insert('rotation_euler', frame=f)
        cam.data.keyframe_insert('lens', frame=f)
    return results
