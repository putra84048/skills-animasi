# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Body poses test (engine/poses.py): one still per pose, plus a sequence check.

Run from the kit/:
    blender -b -P engine/tests/test_poses.py -- [--pct 40] [--samples 8]
Writes engine/tests/out/poses_sheet.png (all poses) and poses_seq_<t>.png (pose changes on one actor).
"""
import os, sys, argparse
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
ROOT = os.path.dirname(ENGINE)
for p in (ENGINE, os.path.join(ROOT, 'kit')):
    if p not in sys.path:
        sys.path.insert(0, p)

import bpy
import core, setkit
import actors as actlib
from look import paint

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument('--pct', type=int, default=40)
ap.add_argument('--samples', type=int, default=8)
A_ = ap.parse_args(argv)
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

ctx = core.standalone(0.0, 6.2, samples=A_.samples, pct=A_.pct)
ctx._actor_objs = {}
ctx.scene.render.use_motion_blur = False
setkit.world('#9fd8f5', 1.0)
setkit.sun('sun', (50, 0, 30), 3.0)
setkit.box('ground', -12, 90, -6, 10, -0.2, 0.0, paint('#c9b58f'))
setkit.box('backdrop', -12, 90, 1.6, 1.8, 0.0, 4.0, paint('#f1e6cf'))
wood = paint('#8a5a3a')


def cast(aid, look, x, y=0.0, face='calm'):
    Ao = actlib.Actor(ctx, aid, {'look': look}, {'id': aid, 'offset': [x, y, 0], 'face': face})
    ctx.actors[aid] = Ao.ch
    ctx._actor_objs[aid] = Ao
    return Ao


ROW = [
    ('stand', 'engineer', None),
    ('sit_chair', 'engineer', {'do': 'sit', 'seat_h': 0.46}),
    ('sit_stool', 'rival', {'do': 'sit', 'seat_h': 0.98}),
    ('crouch', 'boss', {'do': 'crouch'}),
    ('kneel_r', 'engineer', {'do': 'kneel', 'side': 'r'}),
    ('kneel_l', 'rival', {'do': 'kneel', 'side': 'l'}),
    ('bend_r', 'engineer', {'do': 'bend', 'side': 'r'}),
    ('bend_l', 'boss', {'do': 'bend', 'side': 'l', 'ang': 42}),
    ('wide', 'engineer', {'do': 'stance', 'style': 'wide'}),
    ('step', 'rival', {'do': 'stance', 'style': 'step'}),
    ('knock', 'engineer', {'do': 'stance', 'style': 'knock'}),
    ('cross', 'boss', {'do': 'stance', 'style': 'cross'}),
    ('hip_r', 'boss', {'do': 'hip', 'side': 'r', 'until': 6.0}),
    ('hip_both', 'rival', {'do': 'hip', 'side': 'both', 'until': 6.0}),
    ('hold2', 'engineer', {'do': 'hold2', 'until': 6.0}),
    ('hold2_sides', 'engineer', {'do': 'hold2', 'prop': 'blueprint', 'prop_kw': {'grip': 'center'}, 'until': 6.0}),
    ('hold2_bottom', 'boss', {'do': 'hold2', 'prop': 'blueprint', 'grip': 'bottom', 'prop_kw': {'grip': 'center'}, 'until': 6.0}),
    ('hold2_small', 'rival', {'do': 'hold2', 'prop': 'blueprint', 'prop_scale': 0.55, 'prop_kw': {'grip': 'center', 'text': ''}, 'until': 6.0}),
    ('hold2_ball', 'engineer', {'do': 'hold2', 'prop': 'cannonball', 'until': 6.0}),
    ('hold2_wide', 'boss', {'do': 'hold2', 'prop': 'blueprint', 'prop_kw': {'grip': 'center', 'w': 1.1, 'text': ''}, 'until': 6.0}),
    # existing arm gestures: the elbows must mirror and never bow into the body
    ('point_r', 'engineer', {'do': 'point', 'side': 'r', 'until': 6.0}),
    ('point_l', 'rival', {'do': 'point', 'side': 'l', 'until': 6.0}),
    ('shrug', 'boss', {'do': 'shrug', 'until': 6.0}),
    ('cheer', 'engineer', {'do': 'cheer', 'until': 6.0}),
    ('shock', 'rival', {'do': 'shock', 'until': 6.0}),
    ('hold_r', 'engineer', {'do': 'hold', 'side': 'r', 'prop': 'coffee', 'until': 6.0}),
    ('hold_l', 'boss', {'do': 'hold', 'side': 'l', 'prop': 'coffee', 'until': 6.0}),
    ('yell', 'boss', {'do': 'yell', 'until': 6.0}),
    # raised arms stay clear of the head on every body shape
    ('cheer_rival', 'rival', {'do': 'cheer', 'until': 6.0}),
    ('cheer_boss', 'boss', {'do': 'cheer', 'until': 6.0}),
    ('shock_eng', 'engineer', {'do': 'shock', 'until': 6.0}),
    ('shock_boss', 'boss', {'do': 'shock', 'until': 6.0}),
]
BEATS = []
SPACING = 1.5
for i, (name, look, pose) in enumerate(ROW):
    x = i * SPACING
    cast(name, look, x)
    if name.startswith('sit_'):
        h = pose['seat_h']
        setkit.box(f'seat{i}', x - 0.3, x + 0.3, 0.04, 0.5, 0.0, h, wood)
    if pose:
        BEATS.append(dict(pose, t=0.2, who=name))

# sequence on one actor: face and talk during a held pose, then pose -> pose -> walk
SX = 70.0
cast('seq', 'engineer', SX)
BEATS += [
    {'t': 0.2, 'who': 'seq', 'do': 'sit', 'seat_h': 0.46},
    {'t': 0.9, 'who': 'seq', 'do': 'laugh', 'until': 1.4, 'face': 'happy'},
    {'t': 1.6, 'who': 'seq', 'do': 'point', 'side': 'r', 'until': 2.2},
    {'t': 2.4, 'who': 'seq', 'do': 'kneel', 'side': 'l'},
    {'t': 3.4, 'who': 'seq', 'do': 'bend', 'side': 'r', 'until': 4.4},
    {'t': 5.0, 'who': 'seq', 'do': 'walk', 'by': [0.6, 0, 0], 'until': 6.0},
]
setkit.box('seq_seat', SX - 0.3, SX + 0.3, 0.04, 0.5, 0.0, 0.46, wood)

for b in sorted(BEATS, key=lambda b: b['t']):
    actlib.act(ctx, ctx._actor_objs[b['who']], dict(b), b.get('until', ctx.t1 + 0.2))
for Ao in ctx._actor_objs.values():
    actlib.idle_fill(ctx, Ao)


def shot(name, t, pos, tgt, lens=30, res=None):
    sc = ctx.scene
    rx, ry = sc.render.resolution_x, sc.render.resolution_y
    if res:
        sc.render.resolution_x, sc.render.resolution_y = res
    ctx.cam.animation_data_clear()
    setkit.cam_key(ctx.cam, core.F(t), pos, tgt, lens=lens)
    core.render_still(ctx, t, os.path.join(OUT, name + '.png'))
    sc.render.resolution_x, sc.render.resolution_y = rx, ry


# rows of four, so each character stays large; poses_sheet.jpg is assembled from these with the labels
PER = 4
for r in range(0, len(ROW), PER):
    cx = (r + (min(len(ROW), r + PER) - 1 - r) / 2) * SPACING
    shot(f'poses_row{r // PER + 1}', 1.5, (cx, -8.5, 0.95), (cx, 0, 0.8), lens=45, res=(3200, 1300))
for t in (0.6, 1.1, 1.9, 2.3, 3.0, 3.8, 4.7, 5.5):
    shot(f'poses_seq_{t}', t, (SX, -4.0, 1.0), (SX, 0, 0.75), lens=35)
