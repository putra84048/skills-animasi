# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""blender -b -P engine/tests/test_fire.py   (from the kit/)  -> engine/tests/out/fire_*.png

Erupt at tank scale from a portrait camera, frames across the eruption; flame wall, smoke and smoulder.
ONLY=erupt or ONLY=wall,smoke renders a subset. Stand-ins: sand ground, sky, tank, huts, a dummy actor.
"""
import math, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.dirname(HERE)
sys.path.insert(0, ENGINE)
import core  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402
import look, setkit  # noqa: E402
from sets import fire  # noqa: E402

OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)
ONLY = os.environ.get('ONLY', '')
want = lambda n: not ONLY or any(o in n for o in ONLY.split(','))
T = 5.0


def base(ctx):
    setkit.world('#b9d7f0', 1.0)
    setkit.sun('sun', (60, 0, 30), 3.2, color='#fff1dc')
    sand = look.paint('#d8b47e', rough=0.95, name='t_sand', noise=0.12, noise_scale=0.3)
    setkit.box('t_ground', -400, 400, -200, 400, -1, 0, sand)


def stand_in_tank(ctx, hide_at):
    w = look.paint('#ece7da', rough=0.5, name='t_tank')
    r = look.paint('#a93428', rough=0.5, name='t_band')
    steel = look.paint('#555a60', rough=0.5, name='t_leg')
    parts = [setkit.cyl('t_tank', 0, 45, 3.5, 19.5, 10, w, verts=48),
             setkit.cyl('t_band1', 0, 45, 8, 10, 10.05, r, verts=48), setkit.cyl('t_band2', 0, 45, 14, 16, 10.05, r, verts=48)]
    for i in range(8):
        a = i * math.pi / 4
        parts.append(setkit.cyl(f't_leg{i}', 9 * math.cos(a), 45 + 9 * math.sin(a), 0, 3.5, 0.35, steel))
    for p in parts:
        p.hide_render = False
        p.keyframe_insert('hide_render', frame=core.F(hide_at) - 1)
        p.hide_render = True
        p.keyframe_insert('hide_render', frame=core.F(hide_at))
    hut = look.paint('#b9a57a', rough=0.8, name='t_hut')
    for yc in (0, 15, 30):
        setkit.box(f't_hut{yc}', 20, 44, yc - 4, yc + 4, 0, 5, hut)
    setkit.box('t_hangar', -60, -20, -5, 30, 0, 14, look.paint('#8b8a70', rough=0.7, name='t_hangar'))


def shoot(ctx, name, t, pos, tgt, lens=25):
    ctx.cam.location = pos
    ctx.cam.rotation_euler = setkit.look_rot(pos, tgt)
    ctx.cam.data.lens = lens
    ctx.cam.data.clip_end = 900
    t0 = time.time()
    core.render_still(ctx, t, os.path.join(OUT, f'fire_{name}.png'))
    print(f'render {name}: {time.time() - t0:.1f}s')


if want('erupt'):
    ctx = core.standalone(t0=T - 0.5, t1=T + 3.0, samples=8, pct=30)
    ctx._actor_objs = {}
    ctx.scene.render.use_motion_blur = False
    base(ctx)
    stand_in_tank(ctx, T)
    throw = []
    try:
        import actors
        LOOK = 'soldier1'
        try:
            actors.look_spec(LOOK)
        except Exception:
            LOOK = 'captain'
        for i, (aid, off) in enumerate((('sol_a', (-9, 12, 0)), ('sol_b', (7, 6, 0)))):
            Ao = actors.Actor(ctx, aid, {'look': LOOK}, {'offset': list(off)})
            ctx.actors[aid] = Ao.ch
            ctx._actor_objs[aid] = Ao
            throw.append(aid)
    except Exception as ex:
        print('[test_fire] no actors for throw test:', ex)
    t_build = time.time()
    fire.erupt(ctx, T, at=(0, 45, 11), scale=1.0, throw=throw)
    print(f'erupt built in {time.time() - t_build:.1f}s')
    fr = lambda dt: f'{int(round(dt * 100)):03d}'
    for dt in (-0.2, 0.0, 0.2, 0.5, 1.0, 2.0):
        if dt < 0:
            name = 'before'
        else:
            name = 't' + fr(dt)
        shoot(ctx, 'erupt_' + name, T + dt, (0, -20, 3), (0, 45, 30))
    shoot(ctx, 'erupt_low_t050', T + 0.5, (3, -6, 1.6), (0, 45, 36), lens=20)

if want('wall'):
    ctx = core.standalone(t0=9.5, t1=14.5, samples=8, pct=30)
    ctx.scene.render.use_motion_blur = False
    base(ctx)
    stand_in_tank(ctx, 9.0)
    fire.flame_wall(ctx, 10.0, 13.0, start=(0, 40, 0), direction=(0, -1), width=90, speed=20, height=18)
    for dt in (0.4, 1.4, 2.6):
        shoot(ctx, f'wall_{int(dt * 10):02d}', 10.0 + dt, (0, -72, 5), (0, 15, 16), lens=24)
    shoot(ctx, 'wall_after', 13.8, (0, -72, 14), (0, 15, 2), lens=24)
    shoot(ctx, 'wall_behind', 13.4, (0, 78, 34), (0, 10, 0), lens=24)
    shoot(ctx, 'wall_above_end', 14.4, (55, -30, 70), (0, 10, 0), lens=24)

if want('smoke') or want('smoulder'):
    ctx = core.standalone(t0=0.0, t1=6.0, samples=8, pct=30)
    ctx.scene.render.use_motion_blur = False
    base(ctx)
    wreck = look.paint('#141210', rough=0.9, name='t_char')
    setkit.box('t_wreck', -4, 4, 18, 22, 0, 3, wreck)
    fire.smoke(ctx, 0.0, 6.0, (0, 22, 2), n=20, clear_at=4.0, spread=8, size=9)
    fire.smoulder(ctx, [(-3, 16, 0), (2, 15, 0), (0, 18, 3.2), (5, 17, 0.1)], t0=0.0, t1=6.0, scale=1.2)
    shoot(ctx, 'smoke_t1', 1.0, (0, 2, 3.5), (0, 20, 5), lens=25)
    shoot(ctx, 'smoke_clearing', 4.6, (0, 2, 3.5), (0, 20, 5), lens=25)
    shoot(ctx, 'smoke_clear', 5.6, (0, 2, 3.5), (0, 20, 5), lens=25)
