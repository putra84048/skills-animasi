# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Visual test for engine/props.py + engine/fx.py.

Run from ROOT:  blender -b -P engine/tests/test_props_fx.py -- [--pct 30] [--samples 8] [--times 0.6,1.0,1.6]
Writes engine/tests/out/propsfx_<t>.png
"""
import os, sys, math, argparse
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
ROOT = os.path.dirname(ENGINE)
for p in (ENGINE, os.path.join(ROOT, 'kit')):
    if p not in sys.path:
        sys.path.insert(0, p)

import bpy
import core, props, fx, setkit
from look import flat, paint
from cutout import Cutout, fill, stroke, bezier2, INK, LAYER

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument('--pct', type=int, default=30)
ap.add_argument('--samples', type=int, default=8)
ap.add_argument('--times', default='0.6,1.0,1.6')
A = ap.parse_args(argv)

ctx = core.standalone(0.0, 3.0, samples=A.samples, pct=A.pct)
F = ctx.F
setkit.world('#9fd8f5', 1.0)
setkit.sun('sun', (50, 0, 30), 3.0)
setkit.box('ground', -12, 12, -2, 30, -0.2, 0.0, paint('#9a9a9a'))
CAM = ((0, -3.4, 1.75), (0, 0, 1.75))
setkit.cam_key(ctx.cam, 0, *CAM)


# ---- character (spec copied from shots/c4_pilot.py pri_spec, simplified)
def pri_hair(ch, P, z):
    Rp = ch.R
    pts = []
    n = 9
    for i in range(n + 1):
        a = math.radians(200 - 220 * i / n)
        rr = Rp * (1.22 if i % 2 else 0.98)
        pts.append((rr * math.cos(a), rr * math.sin(a) + Rp * 0.05))
    pts += [(Rp * 0.80, Rp * 0.30), (Rp * 0.3, Rp * 0.45), (-Rp * 0.3, Rp * 0.42), (-Rp * 0.85, Rp * 0.28)]
    fill(f'{ch.name}_hair', pts, flat('#f1c232'), P, z)
    stroke(f'{ch.name}_hairO', pts[:n + 1], ch.ow * 0.9, flat(INK), P, z + 6 * LAYER)


spec = dict(head_r=0.19, leg_len=0.62, body_w=0.29, body_h=0.40, body_top=0.82, hip_x=0.055,
            limb_w=0.020, outline_w=0.014, seed=2.6, body_mat=flat('#7f95bb'),
            head_decor=[pri_hair], eyes='dot', brows='worried', mouth='o')
cook = Cutout('cook', spec, ctx.cam, location=(-0.85, 0, 0))
sx, sy = cook.body_w * 0.42, cook.body_h * 0.62
cook.arm(1, [(sx, sy), (sx + 0.16, sy - 0.04), (sx + 0.27, sy + 0.06)], F(0))

# ---- jug in hand, tilting to pour
jug = props.make(ctx, 'jug', parent=cook.hands[1], cork=False)
props.tilt(ctx, jug, [(0.0, 0), (0.35, -118)])
props.pour_stream(ctx, props.handle(jug, 'spout'), 0.35, 1.45, length=1.0)
fx.rope_tie(ctx, cook, 0.5)
fx.sweat(ctx, cook.head_obj, 0.4, scale=1.0)
fx.sparkles(ctx, props.handle(jug, 'spout'), 0.5, 2.5, scale=0.5, color='#ffe680')

# ---- props laid out (bottom right), all free -> face camera themselves
props.make(ctx, 'cannonball', loc=(0.15, 0, 0.12))
props.make(ctx, 'rope_coil', loc=(0.75, 0, 0.08))
props.make(ctx, 'spyglass', loc=(0.35, 0, 0.50))
props.make(ctx, 'bottle', loc=(0.95, 0, 0.55))
props.make(ctx, 'spoon', loc=(1.20, 0, 0.30))
props.make(ctx, 'jug', loc=(0.30, 0, 0.95))
props.make(ctx, 'hook', loc=(0.80, 0, 1.15), rope=0.25)
# thrown hook flies in from the top right and clangs at t=0.8
props.throw(ctx, props.make(ctx, 'hook', loc=(1.8, 0, 4.4), scale=1.2, rope=0.35),
            [(1.8, 0, 4.4), (1.2, 0, 2.6), (0.85, 0, 1.75)], 0.0, 0.8, spin=1.5)

# ---- FX grid (three rows above the props)
C = (-0.8, 0.0, 0.8)
fx.splash(ctx, (C[0], 0, 3.35), 0.45, scale=1.2)
fx.sparkles(ctx, (C[1], 0, 3.6), 0.1, 2.8, scale=1.3)
fx.steam(ctx, (C[2], 0, 3.25), 0.0, 3.0, scale=1.4)
fx.motion_lines(ctx, (C[0], 0, 2.65), 0.0, 3.0, direction=(1, 0.15), scale=1.1)
fx.bolt(ctx, (C[1], -0.05, 2.7), 0.95, scale=0.8)
fx.bolt(ctx, (C[1], -0.05, 2.7), 1.58, scale=0.6)
fx.anger(ctx, (C[2], 0, 2.6), 0.2, 2.8, scale=1.4)
fx.exclaim(ctx, (C[0] + 0.05, 0, 1.95), 0.5, scale=1.3)
fx.impact(ctx, (0.85, -0.05, 1.75), 0.8, scale=1.1, text='CLANG')

out = os.path.join(HERE, 'out')
os.makedirs(out, exist_ok=True)
for t in [float(s) for s in A.times.split(',')]:
    core.render_still(ctx, t, os.path.join(out, f'propsfx_{t:.1f}.png'))
# close-up on the pour (checks the jug, stream and rope tie at full card size)
ctx.cam.animation_data_clear()
setkit.cam_key(ctx.cam, 0, (-0.45, -1.5, 1.0), (-0.45, 0, 0.75))
core.render_still(ctx, 1.0, os.path.join(out, 'propsfx_close_1.0.png'))
