# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Ship set test: blender -b -P engine/tests/test_ship.py  (from the kit/)
Builds the merchant hero at (0,0) and the pirate at (-8,-35) heading 10, writes 30% / 8-sample stills."""
import math, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
ROOT = os.path.dirname(ENGINE)
for p in (ENGINE, os.path.join(ROOT, 'kit')):
    if p not in sys.path:
        sys.path.insert(0, p)

import bpy
from mathutils import Vector, Matrix
import core
import setkit, look
from sets import ship

OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

ctx = core.standalone(t0=0.0, t1=2.0, storm=0.15, samples=8, pct=30)
setkit.world('#8fc8ff', 1.0)
sun = setkit.sun('sun', (48, 0, 135), 4.0)
sea = setkit.box('sea', -300, 300, -300, 300, -0.05, 0.0, look.paint('#2e8fe0', rough=0.25))

t0 = time.time()
hero = ship.build(ctx, id='hero', style='merchant', at=(0, 0), heading=0.0)
pir = ship.build(ctx, id='pirate', style='pirate', at=(-8, -35), heading=10.0, storm=0.3)
ship.spin_wheel(ctx, 'hero', 0.5, 1.5, 0.5)
print(f'build {time.time() - t0:.2f}s')


def local(at, heading, p):
    """Ship-local point -> world (ignores bob/roll)."""
    c, s = math.cos(math.radians(heading)), math.sin(math.radians(heading))
    return (at[0] + c * p[0] - s * p[1], at[1] + s * p[0] + c * p[1], p[2])


views = {   # name: (cam pos, target, sun z-rotation so the camera side is lit)
    'hero_wide': (local((0, 0), 0, (-14.5, 17.5, 7.5)), local((0, 0), 0, (0, 0.0, 6.2)), -150),
    'hero_helm': (local((0, 0), 0, (0.35, -8.7, 5.3)), local((0, 0), 0, (0, 2.0, 4.6)), -150),
    'pirate_wide': (local((-8, -35), 10, (16, 16, 7)), local((-8, -35), 10, (0, 0.0, 6.2)), 150),
    'hero_rail': (local((0, 0), 0, (-1.7, -3.5, 3.5)), local((0, 0), 0, (-2.5, 6.0, 3.2)), -150),
}
only = os.environ.get('SHIP_VIEWS')
cam = ctx.cam
for name, (pos, tgt, sunz) in views.items():
    sun.rotation_euler[2] = math.radians(sunz)
    if only and name not in only.split(','):
        continue
    cam.animation_data_clear()
    if '_prev_e' in cam:
        del cam['_prev_e']
    setkit.cam_key(cam, core.F(1.0), pos, tgt, lens=25)
    t = time.time()
    core.render_still(ctx, 1.0, os.path.join(OUT, f'ship_{name}.png'))
    print(f'render {name} {time.time() - t:.1f}s')
