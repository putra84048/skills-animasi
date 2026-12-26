# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""blender -b -P engine/tests/test_canoe.py   (from the kit/)  -> engine/tests/out/canoe_*.png

Side MS (looking along the canoe from behind, so the roll reads left/right) at roll 0, -15 (tips left), +8 (tips
right), plus a WS establishing the lake. A 1.5 m placeholder card stands at canoe.stand, leaning opposite the tip.
CANOE_VIEWS=ms_0,ws limits the stills."""
import math, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
sys.path.insert(0, ENGINE)
import core  # noqa: E402  (adds kit/ to sys.path)
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402
import look, setkit  # noqa: E402
from sets import canoe  # noqa: E402

OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

TIP = [[0.0, 0.0], [1.0, 0.0], [2.0, -15.0], [3.0, 8.0], [4.0, 0.0]]
ctx = core.standalone(t0=0.0, t1=4.5, storm=0.0)
sc = ctx.scene
t0 = time.time()
canoe.build(ctx, tip=TIP, idle=0.0)
print(f'build {time.time() - t0:.2f}s')

# stand-in character card (feet at the pivot), placed upright at the anchor each still, leaning opposite the tip
card = setkit.box('char_card', -0.25, 0.25, -0.01, 0.01, 0, 1.5, look.flat('#f4f4f2'))
card.visible_shadow = True

MS = ((0.2, -4.3, 1.6), (0.0, 0.6, 0.62))
views = {   # name: (time, cam pos, target, lens)
    'ms_0': (1.0, MS[0], MS[1], 28),
    'ms_m15': (2.0, MS[0], MS[1], 28),
    'ms_p8': (3.0, MS[0], MS[1], 28),
    'ws': (2.0, (-3.5, -13.0, 5.0), (-1.0, 12.0, 1.8), 22),
}
only = os.environ.get('CANOE_VIEWS')
for name, (t, pos, tgt, lens) in views.items():
    if only and name not in only.split(','):
        continue
    sc.frame_set(core.F(t))
    roll = math.degrees(bpy.data.objects['canoe_roll'].rotation_euler[1])
    card.location = ctx.world_pos('canoe.stand')
    card.rotation_euler = (0, math.radians(-roll * 0.8), 0)
    cam = setkit.camera('cam_' + name, lens=lens)
    cam.data.clip_end = 400
    setkit.cam_key(cam, core.F(t), pos, tgt)
    sc.camera = cam
    t1 = time.time()
    core.render_still(ctx, t, os.path.join(OUT, f'canoe_{name}.png'))
    print(f'render {name}: roll {roll:+.1f} deg, {time.time() - t1:.1f}s')
for n in ('canoe.boat', 'canoe.stand', 'lake.shore'):
    sc.frame_set(core.F(2.0))
    print(n, tuple(round(v, 3) for v in ctx.world_pos(n)))
