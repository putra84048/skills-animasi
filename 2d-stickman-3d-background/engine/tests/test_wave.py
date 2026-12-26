# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""blender -b -P engine/tests/test_wave.py   (from the kit/)  -> engine/tests/out/wave_*.png"""
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
sys.path.insert(0, ENGINE)
import core  # noqa: E402  (adds kit/ to sys.path)
import bpy  # noqa: E402
import look, setkit  # noqa: E402
from sets import giant_wave  # noqa: E402

OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

ctx = core.standalone(t0=0.0, t1=4.0, storm=1.0)
sc = ctx.scene
setkit.world('#2a2f8a', 0.9)
setkit.sun('sun', (50, 0, 160), 2.2, color='#cfd8ff')
# stand-ins: sea plane, hero ship box at origin (bow +Y), pirate box at (-8, -35)
sea = look.paint('#1b2a9e', rough=0.4, name='sea_standin')
setkit.box('sea', -300, 300, -300, 300, -0.2, 0.0, sea)
setkit.box('hero_standin', -2.5, 2.5, -9, 9, -1, 2.5, look.paint('#b8462e', name='hero_col'))
setkit.box('pirate_standin', -10.5, -5.5, -44, -26, -1, 2.5, look.paint('#3a2a22', name='pirate_col'))

# rise .5/curl 0 at t=0, rise 1/curl 0 at t=1, rise 1/curl 1 at t=2 (splash from t=2)
keys = [{'t': 0.0, 'y': 15, 'rise': 0.5, 'curl': 0},
        {'t': 1.0, 'y': 20, 'rise': 1.0, 'curl': 0},
        {'t': 2.0, 'y': 25, 'rise': 1.0, 'curl': 1}]
giant_wave.build(ctx, at=(0, 60), heading=180, width=120, height=22, keys=keys, curl_at=(-6, 16, 1.0))

aerial = ctx.cam
setkit.cam_key(aerial, 0, (-62, -38, 34), (0, 30, 6))
deck = setkit.camera('cam_deck', lens=25)
setkit.cam_key(deck, 0, (1.5, -3.0, 3.6), (0, 22, 14))

side = setkit.camera('cam_side', lens=25)
setkit.cam_key(side, 0, (75, 20, 10), (0, 28, 9))
sc.camera = side
core.render_still(ctx, 2.0, os.path.join(OUT, 'wave_curl1_side.png'))
for t, tag in ((0.0, 'rise05'), (1.0, 'rise1'), (2.0, 'curl1'), (2.5, 'splash')):
    for cam, view in ((aerial, 'aerial'), (deck, 'deck')):
        sc.camera = cam
        t0 = time.time()
        core.render_still(ctx, t, os.path.join(OUT, f'wave_{tag}_{view}.png'))
        print(f'render {tag}_{view}: {time.time() - t0:.1f}s')
sc.frame_set(core.F(2.0))
for n in ('wave.crest', 'wave.face', 'wave.base'):
    print(n, tuple(round(c, 2) for c in ctx.world_pos(n)))
