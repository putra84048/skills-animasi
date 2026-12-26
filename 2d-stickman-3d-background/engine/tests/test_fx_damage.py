# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Visual test for engine/fx_damage.py (smoke_trail + steel_shockwave), at launch-site scale.

Run from the kit/:
    blender -b --factory-startup -P engine/tests/test_fx_damage.py -- [--pct 40] [--samples 8] [--only smoke,shock] [--clip]
Writes renders/fx_damage/smoke_trail_t<t>.png, shockwave_t<t>.png (and smoke_clip/####.png with --clip).
Scene: a grey steel deck; a 4-box "stack" (40 m tall) that judders, then rises and accelerates, with 4 emitter Empties
on its sides and base (+Z = emission direction); a camera framing the climb from the south.
"""
import argparse, math, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
ROOT = os.path.dirname(ENGINE)
for p in (ENGINE, os.path.join(ROOT, 'kit')):
    if p not in sys.path:
        sys.path.insert(0, p)

import bpy
from mathutils import Euler
import core, setkit, fx_damage
from look import paint

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument('--pct', type=int, default=40)
ap.add_argument('--samples', type=int, default=8)
ap.add_argument('--only', default='smoke,shock')
ap.add_argument('--clip', action='store_true')
A = ap.parse_args(argv)
OUT = os.path.join(ROOT, 'renders', 'fx_damage')
os.makedirs(OUT, exist_ok=True)
DECK = 2.0


def scene(t1):
    ctx = core.standalone(0.0, t1, samples=A.samples, pct=A.pct)
    ctx.cam.data.clip_end = 2000
    setkit.world('#7fc3f0', 1.0)
    setkit.sun('sun', (50, 10, 35), 3.5)
    steel = paint('#8e98a6', rough=0.35, noise=0.12, noise_scale=0.6)
    steel.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.6
    setkit.box('deck', -30, 30, -30, 30, 0, DECK, steel)
    setkit.box('ground', -400, 400, -400, 400, -0.5, 0, paint('#c9a27a'))
    return ctx


def stack(ctx):
    """Rig Empty: judders 0.3-1.2 s on the deck, then rises (accelerating) 1.2 -> 4.5 s with judder; 4 emitters."""
    rig = bpy.data.objects.new('stack_test', None)
    ctx.scene.collection.objects.link(rig)
    rnd = random.Random(4)
    for f in range(0, ctx.F(4.6) + 1, 2):
        t = f / 30
        u = max(0.0, t - 1.2)
        z = DECK + 9.0 * u * u                       # ~98 m up by 4.5 s
        j = 0.35 if t > 0.3 else 0.0
        rig.location = (rnd.uniform(-j, j), rnd.uniform(-j, j), z)
        rig.rotation_euler = (0, math.radians(rnd.uniform(-1.2, 1.2) * (j > 0)), 0)
        rig.keyframe_insert('location', frame=f)
        rig.keyframe_insert('rotation_euler', frame=f)
    cols = ['#e8e4dc', '#d26a2a', '#e8e4dc', '#e8e4dc']
    for i, (x0, x1, y0, y1, z0, z1) in enumerate([(-3, 3, -3, 3, 0, 40), (4, 8, -2, 2, 0, 34), (-8, -4, -2, 2, 0, 34),
                                                   (-2.5, 2.5, -2.5, 2.5, 40, 46)]):
        setkit.box(f'stack_part{i}', x0, x1, y0, y1, z0, z1, paint(cols[i]), parent=rig)
    em = []
    # (local loc, local rotation): +Z of each Empty = the way its smoke pours
    for k, (loc, rot) in enumerate([((-3.1, -1.5, 14), (0, -90, 0)),      # left belly seam -> out -X
                                    ((3.1, -1.5, 22), (0, 90, 0)),        # right seam -> out +X
                                    ((0, -3.1, 8), (90, 0, 0)),           # front seam -> toward camera (-Y)
                                    ((0, 0, -0.3), (180, 0, 0))]):        # engine/base -> down
        e = bpy.data.objects.new(f'smoke_{k + 1:02d}', None)
        ctx.scene.collection.objects.link(e)
        e.empty_display_type = 'SINGLE_ARROW'
        e.parent = rig
        e.location = loc
        e.rotation_euler = Euler([math.radians(a) for a in rot])
        em.append(e)
    return rig, em


if 'smoke' in A.only:
    ctx = scene(4.6)
    rig, em = stack(ctx)
    G = fx_damage.smoke_trail(ctx, 'smoke_*', 0.4, 4.5, root=rig)
    setkit.cam_key(ctx.cam, 0, (10, -120, 30), (0, 0, 42), lens=26)
    for t in (1.4, 2.6, 3.6):
        core.render_still(ctx, t, os.path.join(OUT, f'smoke_trail_t{t:.1f}.png'))
    if A.clip:
        sc = ctx.scene
        sc.frame_start, sc.frame_end = 0, ctx.F(4.5)
        sc.render.filepath = os.path.join(OUT, 'smoke_clip', '')
        sc.render.resolution_percentage = 25
        bpy.ops.render.render(animation=True)
        os.system(f'ffmpeg -y -loglevel error -framerate 30 -i "{OUT}/smoke_clip/%04d.png" -pix_fmt yuv420p '
                  f'-vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" "{OUT}/smoke_trail_clip.mp4"')

if 'shock' in A.only:
    ctx = scene(3.0)
    rig, em = stack(ctx)                           # stack sits on the deck juddering (rises after 1.2 s)
    fx_damage.steel_shockwave(ctx, (0, 0, DECK), 0.2, 1.4, every=0.6, r_max=24)
    setkit.cam_key(ctx.cam, 0, (0, -70, 38), (0, 0, 4), lens=26)
    for t in (0.45, 0.85):
        core.render_still(ctx, t, os.path.join(OUT, f'shockwave_t{t:.2f}.png'))
