# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Physical-action tests (actors.py / props.py / fx.py on the ship set): pour into the sea, rope swing from a real
yard, crew tied to the mast, grappling hook with a rope.

Run from the kit/:
    blender -b -P engine/tests/test_physical.py -- --only pourbow     # pour | pourbow | swing | tied | hook (default: all)
            [--pct 30] [--samples 8] [--views outboard,inboard] [--times 1.5] [--storm 0.8]
            [--norender]   # tied: run only the fx.rope_depth_ok checks (exit 1 on any FAIL)
Writes engine/tests/out/phys_<test>_<view>_<t>.png (30% / 8 samples).

Staging: hero merchant at (0, 0) heading 0; pirate at (-8, -8) heading 0 (on the hero's port quarter, its main
yard's starboard tip overhangs the gap at y ~ -6.7). Wind from starboard, so the cook pours over the STARBOARD rail.
"""
import os, sys, time, argparse
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
ROOT = os.path.dirname(ENGINE)
for p in (ENGINE, os.path.join(ROOT, 'kit')):
    if p not in sys.path:
        sys.path.insert(0, p)

import bpy
import core, setkit
import actors as actlib
from sets import ship, sea, sky

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument('--only', default='pour,pourbow,swing,tied,hook')
ap.add_argument('--pct', type=int, default=30)
ap.add_argument('--samples', type=int, default=8)
ap.add_argument('--views', default=None)
ap.add_argument('--times', default=None)
ap.add_argument('--save', action='store_true')
ap.add_argument('--norender', action='store_true', help='tied: run the rope_depth_ok checks only')
ap.add_argument('--storm', type=float, default=None, help='swing / tied test: storm level (ship roll)')
ap.add_argument('--dur', type=float, default=1.5, help='swing test: p1 swing beat length (s)')
A = ap.parse_args(argv)
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)


def scene(t1, storm=0.2, pirate=True, t0=0.0):
    ctx = core.standalone(t0, t1, storm=storm, samples=A.samples, pct=A.pct)
    import look
    look._cache.clear()          # several tests in one process: the factory reset freed the cached materials
    ctx._actor_objs = {}
    sea.build(ctx, storm=storm)
    sky.build(ctx, storm=storm)
    ship.build(ctx, id='hero', style='merchant', at=(0, 0), heading=0.0)
    if pirate:
        ship.build(ctx, id='pirate', style='pirate', at=(-8, -8), heading=0.0)
    return ctx


def cast(ctx, aid, look, at, offset=(0, 0, 0), face=None):
    spec = {'id': aid, 'at': at, 'offset': list(offset)}
    if face:
        spec['face'] = face
    Ao = actlib.Actor(ctx, aid, {'look': look}, spec)
    ctx.actors[aid] = Ao.ch
    ctx._actor_objs[aid] = Ao
    return Ao


def beats(ctx, bl):
    bpy.context.scene.frame_set(core.F(ctx.t0))
    for b in sorted(bl, key=lambda b: b['t']):
        actlib.act(ctx, ctx._actor_objs[b['who']], dict(b), b['until'])
    for Ao in ctx._actor_objs.values():
        actlib.idle_fill(ctx, Ao)


def shoot(ctx, name, views, times):
    want = A.views.split(',') if A.views else None
    ts = [float(x) for x in A.times.split(',')] if A.times else times
    if A.save:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f'phys_{name}.blend'))
    for vname, (pos, tgt, lens) in views.items():
        if want and vname not in want:
            continue
        for t in ts:
            ctx.cam.animation_data_clear()
            setkit.cam_key(ctx.cam, core.F(t), pos, tgt, lens=lens)
            t_r = time.time()
            core.render_still(ctx, t, os.path.join(OUT, f'phys_{name}_{vname}_{t:.1f}.png'))
            print(f'render {name}/{vname}@{t} {time.time() - t_r:.1f}s')


def test_pour():
    ctx = scene(3.4, storm=0.25, pirate=False)
    cast(ctx, 'cook', 'cook', 'hero.pour_starboard', face='calm')
    beats(ctx, [{'t': 0.3, 'who': 'cook', 'do': 'pour', 'into': 'sea', 'side': 'r', 'slick': True, 'until': 3.2}])
    tip = ctx.anchors['cook.pour_tip']
    print('pour_tip', tuple(round(v, 2) for v in tip.matrix_world.translation))
    shoot(ctx, 'pour', {
        'outboard': ((9.5, -2.6, 0.9), (2.9, -1.0, 2.1), 25),      # low over the starboard water, looking at the hull
        'inboard': ((-0.2, -2.7, 4.5), (3.3, -0.6, 1.9), 25),      # on deck behind the cook, looking out to sea
        'close': ((6.2, -2.2, 3.4), (2.7, -0.9, 2.9), 30),          # outboard, close on the cook and jug
        'bow': ((4.6, 6.5, 4.4), (2.9, -1.0, 2.0), 25),             # from forward, along the starboard side
    }, [1.6, 2.6])


def _solve_view(ctx, subject, size, az, el, lens, t, screen=(0, 0.12)):
    """Camera (pos, aim, lens) the way camera.py frames a key (subject + size + az/el), at time t."""
    import camera
    bpy.context.scene.frame_set(core.F(t))
    focus, vis = camera.subject_focus(ctx, subject, size)
    pos, aim, _ = camera.solve(focus, vis, az, el, lens, screen)
    return tuple(pos), tuple(aim), lens


def test_pourbow():
    """Cook at the forward (windward) pour spot, open jug, stream straight down with the default wind drift (aft)."""
    ctx = scene(3.4, storm=0.25, pirate=False)
    cast(ctx, 'cook', 'cook', 'hero.pour_bow_starboard', face='calm')
    beats(ctx, [{'t': 0.3, 'who': 'cook', 'do': 'pour', 'into': 'sea', 'side': 'r', 'slick': True, 'until': 3.2}])
    bpy.context.scene.frame_set(core.F(1.6))
    tip = ctx.anchors['cook.pour_tip'].matrix_world.translation
    sp = ctx.anchors['cook.spout'].matrix_world.translation
    print('spout', tuple(round(v, 2) for v in sp), 'pour_tip', tuple(round(v, 2) for v in tip))
    shoot(ctx, 'pourbow', {
        'outboard': ((10.5, 1.2, 1.3), (2.6, 3.3, 1.85), 24),        # low over the starboard water, whole stream
        'ahead': _solve_view(ctx, 'cook', 'MS', 115, 18, 30, 1.6),   # ahead-starboard MS on the cook
        'jug': _solve_view(ctx, 'cook.hand_r', 0.9, 100, 8, 40, 1.6, screen=(0, 0.0)),   # close on the open jug
        'outclose': ((6.8, 2.6, 2.6), (2.7, 3.6, 2.9), 30),          # outboard, cook + jug + upper stream
        'aheadfs': _solve_view(ctx, 'cook', 'FS', 115, 18, 30, 1.6),
        'aheadgrp': _solve_view(ctx, ['cook', 'cook.spout'], 'MS', 115, 18, 30, 1.6),
        'ahead150': _solve_view(ctx, 'cook', 'MS', 150, 18, 30, 1.6),
    }, [1.6, 2.6])


def test_swing():
    ctx = scene(3.2, storm=0.2 if A.storm is None else A.storm)
    cast(ctx, 'p1', 'pirate1', 'pirate.shroud_starboard', face='yell')
    cast(ctx, 'p2', 'pirate2', 'pirate.shroud_starboard', offset=(0, 1.3, 0), face='happy')
    beats(ctx, [
        {'t': 0.5, 'who': 'p1', 'do': 'swing', 'pivot': 'pirate.yard_starboard', 'to': 'hero.quarterdeck_port', 'until': 0.5 + A.dur},
        {'t': 0.9, 'who': 'p2', 'do': 'swing', 'pivot': 'pirate.yard_starboard', 'to': 'hero.quarterdeck_port',
         'to_offset': [0, 1.2, 0], 'until': 0.9 + A.dur},
    ])
    shoot(ctx, 'swing', {
        'astern': ((-3.0, -27.0, 13.0), (-3.6, -6.5, 5.8), 30),     # astern + high, both ships in frame
        'near': ((-1.5, -19.0, 9.0), (-3.9, -7.2, 6.4), 32),        # astern-high, closer on the gap
    }, [0.4, 0.9, 1.3, 1.65, 1.95, 2.9])


def test_swingboard():
    """Ship-deck staging (storm 0.9, absolute times): regression for the rail-clearance check."""
    ctx = scene(38.6, storm=0.9, t0=36.55)
    cast(ctx, 'p1', 'pirate1', 'pirate.shroud_starboard', face='angry')
    cast(ctx, 'p2', 'pirate2', 'pirate.shroud_starboard', offset=(0, 1.3, 0), face='yell')
    beats(ctx, [
        {'t': 37.4, 'who': 'p1', 'do': 'swing', 'pivot': 'pirate.yard_starboard', 'to': 'hero.quarterdeck_port', 'until': 38.35},
        {'t': 37.7, 'who': 'p2', 'do': 'swing', 'pivot': 'pirate.yard_starboard', 'to': 'hero.quarterdeck_port',
         'to_offset': [0, 1.2, 0], 'until': 38.6},
    ])
    shoot(ctx, 'swingboard', {
        'near': ((-1.5, -19.0, 9.0), (-3.9, -7.2, 6.4), 32),
    }, [37.3, 37.75, 38.0, 38.3, 38.55])


def test_tied():
    """Crew tied to the mast, staged on deck (offsets +-0.5, -0.45; storm 0.8). The loops must read as
    the person INSIDE the rope: near arc over the body, far arc hidden behind it, from every az/el the engine uses.
    Each view also runs fx.rope_depth_ok (ray casts on the far arc) and prints PASS/FAIL; any FAIL exits non-zero."""
    storm = A.storm if A.storm is not None else 0.8
    ctx = scene(2.4, storm=storm, pirate=False)
    cast(ctx, 's1', 'sailor', 'hero.mast', offset=(0.5, -0.45, 0), face='scared')
    cast(ctx, 's2', 'sailor2', 'hero.mast', offset=(-0.5, -0.45, 0), face='scared')
    beats(ctx, [{'t': 0.4, 'who': 's1', 'do': 'tied', 'to': 'hero.mast', 'until': 2.4},
                {'t': 0.5, 'who': 's2', 'do': 'tied', 'to': 'hero.mast', 'until': 2.4}])
    import fx
    both = ['s1', 's2']
    views = {'az0el28': (both, 'FS', 0, 28), 'az30el10': (both, 'FS', 30, 10), 'az90el15': (both, 'FS', 90, 15),
             'az180el20': (both, 'FS', 180, 20), 'az-40el35': (both, 'FS', -40, 35),
             's1mcu_az0el28': (['s1'], 'MCU', 0, 28), 's2mcu_az30el10': (['s2'], 'MCU', 30, 10),
             's1mcu_az90el15': (['s1'], 'MCU', 90, 15)}
    want = A.views.split(',') if A.views else None
    ts = [float(x) for x in A.times.split(',')] if A.times else [1.5]
    fails = []
    for vname, (subj, size, az, el) in views.items():
        if want and vname not in want:
            continue
        for t in ts:
            pos, aim, lens = _solve_view(ctx, subj, size, az, el, 25, t)
            ctx.cam.animation_data_clear()
            setkit.cam_key(ctx.cam, core.F(t), pos, aim, lens=lens)
            for aid in ('s1', 's2'):
                ok, nb = fx.rope_depth_ok(ctx, aid, t, verbose=True)
                print(f'[tied] {vname} t={t} {aid}: {"PASS" if ok else "FAIL"} (bad {nb})')
                if not ok:
                    fails.append((vname, t, aid, nb))
            if not A.norender:
                t_r = time.time()
                core.render_still(ctx, t, os.path.join(OUT, f'phys_tied_{vname}_{t:.1f}.png'))
                print(f'render tied/{vname}@{t} {time.time() - t_r:.1f}s')
    print('[tied] rope_depth', 'ALL PASS' if not fails else f'FAILS {fails}')
    if fails:
        sys.exit(1)


def test_hook():
    ctx = scene(2.6, storm=0.2)
    cast(ctx, 'p1', 'pirate1', 'pirate.rail_starboard', offset=(0, 1.2, 0), face='yell')
    beats(ctx, [{'t': 0.2, 'who': 'p1', 'do': 'point', 'side': 'r', 'ang': 50, 'until': 2.6}])
    import props, fx
    hook = props.make(ctx, 'hook', loc=(0, 0, 0), scale=1.4)
    bpy.context.scene.frame_set(core.F(0.6))
    a = ctx.actors['p1'].hands[1].matrix_world.translation.copy()
    b = ctx.anchors['hero.rail_port'].matrix_world.translation.copy()
    b.z += 1.05
    props.throw(ctx, hook, [a, b], 0.6, 1.5, spin=1.5, arc=1.6, rope_from='p1.hand_r')
    fx.impact(ctx, ctx.anchors['hero.rail_port'], 1.5, text='CLANG').location = (0, 0, 1.05)
    shoot(ctx, 'hook', {
        'astern': ((-4.5, -15.0, 6.5), (-3.8, -3.6, 3.6), 28),
    }, [1.0, 1.55, 2.3])


def test_legacy():
    """v1 params (no into/pivot/to/rope_from) must still build: straight-down pour, lerp swing, torso-band tie,
    2-point throw."""
    ctx = scene(3.0, storm=0.2)
    cast(ctx, 'cook', 'cook', 'hero.rail_port', face='calm')
    cast(ctx, 'p1', 'pirate1', 'pirate.rail_starboard', face='laugh')
    cast(ctx, 's1', 'sailor', 'hero.mast', offset=(-0.45, -0.5, 0))
    beats(ctx, [{'t': 0.2, 'who': 'cook', 'do': 'pour', 'side': 'r', 'until': 2.8},
                {'t': 0.4, 'who': 'p1', 'do': 'swing', 'to': 'hero.rail_port', 'until': 1.6},
                {'t': 0.3, 'who': 's1', 'do': 'tied', 'until': 2.8}])
    import props
    props.pour_stream(ctx, ctx.anchors['hero.wheel'], 0.5, 1.5, 1.0)
    props.throw(ctx, props.make(ctx, 'hook'), [ctx.anchors['pirate.bow'].matrix_world.translation,
                                              ctx.anchors['hero.rail_stern'].matrix_world.translation], 0.5, 1.2)
    shoot(ctx, 'legacy', {'wide': ((9.0, -14.0, 8.0), (-2.5, -2.0, 3.0), 25)}, [1.0])


for name in A.only.split(','):
    t = time.time()
    globals()['test_' + name]()
    print(f'[{name}] done in {time.time() - t:.1f}s')
