# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""blender -b -P engine/tests/test_plane.py   (from the kit/)  -> engine/tests/out/plane_*.png

Two bombers: one parked with the ramp down, one flying with belly doors opening (seen from below). Portrait stills."""
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
sys.path.insert(0, ENGINE)
import core  # noqa: E402
import bpy  # noqa: E402
import look, setkit  # noqa: E402
from sets import plane  # noqa: E402

OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)
ONLY = os.environ.get('ONLY', '')


def main():
    ctx = core.standalone(t0=0.0, t1=4.0, samples=int(os.environ.get('SAMPLES', 8)), pct=int(os.environ.get('PCT', 30)))
    sc = ctx.scene
    look._cache.clear()
    setkit.world('#a9d0ef', 0.9)
    setkit.sun('sun', (52, 0, 28), 4.0)
    setkit.box('ground', -300, 300, -300, 300, -0.3, 0.0, look.paint('#c9a877', 0.9, 'sand'))
    t = time.time()
    plane.build(ctx, id='bomber', at=(0, 20, 0), heading=0, gear=True, ramp=True, prop_spin=False)
    plane.build(ctx, id='flyer', at=(0, 0, 0), heading=90, path=[[0.0, 40, 70, 40], [4.0, -40, 70, 40]], gear=False,
                doors_open=2.0, prop_spin=True)
    print(f'build {time.time() - t:.1f}s')
    shots = {
        'parked_rear': (0.5, (-7, 3.5, 2.6), (0, 14, 3.0), 26),
        'parked_34': (0.5, (24, 2, 4.0), (0, 20, 3.2), 28),
        'parked_side': (0.5, (34, 20, 5.0), (0, 20, 3.0), 30),
        'ramp_low': (0.5, (-0.5, 7.5, 1.0), (0, 15.5, 2.0), 22),
        'flyby_up': (3.0, (-20, 60, 2), (-20, 70, 40), 20),
        'flyby_side': (3.0, (-20, 22, 34), (-20, 70, 40), 40),
    }
    for name, (t_s, pos, tgt, lens) in shots.items():
        if ONLY and name not in ONLY.split(','):
            continue
        cam = setkit.camera('cam_' + name, lens=lens)
        cam.data.clip_end = 600
        setkit.cam_key(cam, core.F(t_s), pos, tgt)
        sc.camera = cam
        t = time.time()
        core.render_still(ctx, t_s, os.path.join(OUT, f'plane_{name}{os.environ.get("SUFFIX", "")}.png'))
        print(f'{name}: {time.time() - t:.1f}s')
    for n in sorted(ctx.anchors):
        print(n, tuple(round(v, 2) for v in ctx.world_pos(n)))


main()
