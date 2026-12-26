# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Test sea / sky / slick sets.  Run from the kit/:
    blender -b -P engine/tests/test_sea.py                 # all shots
    blender -b -P engine/tests/test_sea.py -- --storm 0    # only calm shots (--storm 1: only storm shots)
    blender -b -P engine/tests/test_sea.py -- --only slick_storm
Writes 30% / 8-sample stills to engine/tests/out/sea_*.png and prints render seconds per still.
"""
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import core  # noqa: E402  (adds kit/ and engine/ to sys.path)
import bpy  # noqa: E402
import look, setkit  # noqa: E402
from sets import sea, sky, slick  # noqa: E402

OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
want_storm = float(argv[argv.index('--storm') + 1]) if '--storm' in argv else None
only = argv[argv.index('--only') + 1] if '--only' in argv else None
full = '--full' in argv          # 100% / 16 samples timing check


def ship_box():
    hull = setkit.box('ship_standin', -2.2, 2.2, -9, 9, -1.2, 2.2, look.paint('#b8452a'), bevel=0.3)
    setkit.box('ship_cabin', -1.6, 1.6, -7.5, -3.5, 2.2, 4.2, look.paint('#e9d6a8'), bevel=0.15)
    setkit.cyl('ship_mast', 0, 1.5, 2.2, 13, 0.25, look.paint('#7a4a22'))
    return hull


SHOTS = [
    # name, storm, sky kwargs, slick kwargs, camera pos, target, time
    ('calm_wide', 0.0, {}, None, (12, -30, 6), (0, 12, 1.5), 1.0),
    ('storm_wide', 1.0, {'rain': 0.8, 'lightning': [1.0]}, None, (12, -30, 6), (0, 12, 1.5), 0.6),
    ('storm_wide_flash', 1.0, {'rain': 0.8, 'lightning': [1.0]}, None, (12, -30, 6), (0, 12, 1.5), 1.0),
    ('storm_low', 1.0, {'rain': 0.8}, None, (7, -16, 2.0), (0, 14, 3.0), 1.0),
    ('transition_mid', [[0, 0], [2, 1]], {'rain': [[0, 0], [2, 0.8]]}, None, (12, -30, 6), (0, 12, 1.5), 1.0),
    ('storm_aerial', 1.0, {'rain': 0.6}, None, (35, -62, 32), (0, 5, 0), 1.0),
    ('calm_aerial', 0.0, {}, None, (35, -62, 32), (0, 5, 0), 1.0),
    ('slick_storm', 1.0, {'rain': 0.5}, {'at': (-4, 0), 'r': 9, 'appear': [0.2, 1.0]}, (14, -24, 15), (-3, 2, 0), 1.5),
]

times = {}
for name, storm, skykw, slickkw, pos, tgt, t in SHOTS:
    if want_storm is not None and (not isinstance(storm, float) or abs(storm - want_storm) > 1e-6):
        continue
    if only and name != only:
        continue
    t_build = time.time()
    ctx = core.standalone(t0=0.0, t1=2.0, storm=storm if isinstance(storm, float) else 0.0,
                          samples=16 if full else 8, pct=100 if full else 30)
    setkit.cam_key(ctx.cam, ctx.F(t), pos, tgt, lens=25)
    sea.build(ctx, storm=storm)
    sky.build(ctx, storm=storm, **skykw)
    if slickkw:
        slick.build(ctx, **slickkw)
    ship_box()
    t_build = time.time() - t_build
    t_r = time.time()
    core.render_still(ctx, t, os.path.join(OUT, f'sea_{name}{"_full" if full else ""}.png'))
    times[name] = (round(t_build, 2), round(time.time() - t_r, 2))

for k, (b, r) in times.items():
    print(f'TIMING {k}: build {b}s render {r}s ({"100%, 16" if full else "30%, 8"} samples)')
