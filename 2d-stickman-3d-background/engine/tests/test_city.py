# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""blender -b -P engine/tests/test_city.py [-- --only ews]   (from the kit/) -> engine/tests/out/city_*.png
Builds city + sky with two placeholder tower boxes for scale; 30% / 8-sample stills."""
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import core  # noqa: E402
import bpy  # noqa: E402
import look, setkit  # noqa: E402
from sets import city, sky  # noqa: E402

OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
only = argv[argv.index('--only') + 1] if '--only' in argv else None

# city sky: clouds just above the ~170 m tower tops, haze over the whole city, storm deck
SKY = dict(cloud_z=[178, 206], cloud_r=[130, 400], cloud_scale=1.0, cloud_n=14, bank_dist=60,
           cloud_center=(0, 60), haze_box=[-700, 700, -700, 700, -1, 230], haze=0.0005, sun_dir=(50, 0, -35),
           sun_gain=1.5, ambient=0.55)
STORM = dict(storm=[[0.0, 1.0], [2.0, 1.0]], rain=0.9, lightning=[1.0], deck=True)


def towers():
    setkit.box('tower_hero_standin', -49, -15, -17, 17, 0, 165, look.paint('#efe4cf'), bevel=1.5)
    setkit.box('tower_rival_standin', 17, 47, -15, 15, 0, 155, look.paint('#2f2f4a'), bevel=0.5)


SHOTS = [
    # name, storm?, cam pos, target, lens, t
    ('ews', False, (0, -235, 38), (0, 0, 108), 25, 1.0),
    ('aerial', False, (210, -330, 150), (0, 0, 20), 25, 1.0),
    ('street', False, (-2, -57, 1.6), (3, 20, 80), 16, 1.0),
    ('ews_storm', True, (0, -235, 38), (0, 0, 108), 25, 0.5),
    ('ews_storm_flash', True, (0, -235, 38), (0, 0, 108), 25, 1.0),
]
times = {}
for name, storm, pos, tgt, lens, t in SHOTS:
    if only and name != only:
        continue
    tb = time.time()
    ctx = core.standalone(t0=0.0, t1=2.0, storm=1.0 if storm else 0.0)
    setkit.cam_key(ctx.cam, ctx.F(t), pos, tgt, lens=lens)
    city.build(ctx, sign_text='TYPHOON 200 MPH' if name == 'street' else '', storm=1.0 if storm else 0.0)
    kw = dict(SKY)
    if storm:
        kw.update(STORM)
    else:
        kw['storm'] = 0.0
    sky.build(ctx, **kw)
    towers()
    tb = time.time() - tb
    tr = time.time()
    core.render_still(ctx, t, os.path.join(OUT, f'city_{name}.png'))
    times[name] = (round(tb, 2), round(time.time() - tr, 2))
for k, (b, r) in times.items():
    print(f'TIMING {k}: build {b}s render {r}s (30%, 8 samples)')
