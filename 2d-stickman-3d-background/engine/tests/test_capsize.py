# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Capsize test (sets/capsize.py): a giant wave curls onto the pirate ship, it rolls over to starboard and its three
pirates are flung into the sea.

Run from the kit/:
    blender -b -P engine/tests/test_capsize.py -- [--views wide,close] [--times 62.9,63.25,...] [--save]
Writes engine/tests/out/capsize_<view>_<t>.png (30% / 8 samples).

Staging (absolute times 60.38-64.58): pirate at (-6, -42) heading 8, capsize 63.1-64.5.
The wave's base line is at y -20 when its lip hits (t 63.2), so the curl lands on the pirate deck, then it slumps
(rise 1 -> 0.1) so the astern camera keeps the ship in view.
"""
import math, os, sys, time, argparse
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
ROOT = os.path.dirname(ENGINE)
for p in (ENGINE, os.path.join(ROOT, 'kit')):
    if p not in sys.path:
        sys.path.insert(0, p)

import bpy
import core, setkit
import actors as actlib
from sets import sea, sky, ship, giant_wave, capsize

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument('--views', default=None)
ap.add_argument('--times', default='62.9,63.2,63.4,63.7,64.05,64.5')
ap.add_argument('--pct', type=int, default=30)
ap.add_argument('--samples', type=int, default=8)
ap.add_argument('--storm', type=float, default=0.5)
ap.add_argument('--save', action='store_true')
ap.add_argument('--wavesplash', action='store_true', help="also fire giant_wave's curl_at blob burst (hides the ship)")
A = ap.parse_args(argv)
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

AT, HEAD = (-6.0, -42.0), 8.0
T0, T1 = 63.1, 64.5


def local(p):
    """pirate-local point -> world (ignores bob/roll)."""
    c, s = math.cos(math.radians(HEAD)), math.sin(math.radians(HEAD))
    return (AT[0] + c * p[0] - s * p[1], AT[1] + s * p[0] + c * p[1], p[2])


ctx = core.standalone(60.38, 64.58, storm=A.storm, samples=A.samples, pct=A.pct)
ctx._actor_objs = {}
sea.build(ctx, storm=A.storm)
sky.build(ctx, storm=A.storm)
ship.build(ctx, id='pirate', style='pirate', at=AT, heading=HEAD)
giant_wave.build(ctx, at=(-6, -12), heading=180, height=22, curl_at=True if A.wavesplash else None,
                 keys=[{'t': 61.0, 'y': -6, 'rise': 1.0, 'curl': 0.3}, {'t': 62.6, 'y': 4, 'curl': 0.7},
                       {'t': 63.2, 'y': 8, 'curl': 1.0}, {'t': 63.9, 'y': 10, 'rise': 0.45},
                       {'t': 64.6, 'y': 11, 'rise': 0.1}])

for aid, look, at, off, face in (('p1', 'pirate1', 'pirate.deck', (-0.7, 0.0, 0), 'shock'),
                                 ('p2', 'pirate2', 'pirate.deck', (0.6, 0.4, 0), 'scared'),
                                 ('p3', 'pirate3', 'pirate.helm', (0.6, 0.0, 0), 'angry')):
    Ao = actlib.Actor(ctx, aid, {'look': look}, {'id': aid, 'at': at, 'offset': list(off), 'face': face})
    ctx.actors[aid] = Ao.ch
    ctx._actor_objs[aid] = Ao
bpy.context.scene.frame_set(core.F(ctx.t0))
# an earlier beat that ends before the throw (must not block it)
actlib.act(ctx, ctx._actor_objs['p3'], {'t': 61.0, 'do': 'point', 'side': 'r', 'ang': 50}, 62.4)
for Ao in ctx._actor_objs.values():
    actlib.idle_fill(ctx, Ao)

t = time.time()
capsize.capsize(ctx, 'pirate', T0, T1, side=1, throw=['p1', 'p2', 'p3'])
print(f'capsize built in {time.time() - t:.1f}s')
if A.save:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'capsize.blend'))

views = {   # name: (cam pos, target, lens) -- astern-starboard
    'wide': (local((16.0, -36.0, 11.0)), local((6.0, 0.0, 3.0)), 24),      # astern-starboard: ship + landing zone,
    'close': (local((11.0, -20.0, 5.5)), local((7.0, -1.0, 3.0)), 24),     # the throws run left -> right
    'crew': (local((19.0, -12.0, 4.0)), local((7.0, -1.5, 3.5)), 30),      # medium on the flight + landing zone
}
want = A.views.split(',') if A.views else list(views)
for vname in want:
    pos, tgt, lens = views[vname]
    for tt in [float(x) for x in A.times.split(',')]:
        ctx.cam.animation_data_clear()
        setkit.cam_key(ctx.cam, core.F(tt), pos, tgt, lens=lens)
        t_r = time.time()
        core.render_still(ctx, tt, os.path.join(OUT, f'capsize_{vname}_{tt:.2f}.png'))
        print(f'render {vname}@{tt} {time.time() - t_r:.1f}s')
