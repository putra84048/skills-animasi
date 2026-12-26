# blender -b -P engine/run.py -- <scene.py> [--frames 1-30 | 1,15,30] [--scale 0.5] [--out dir] [--samples N] [--save file.blend]
# The scene module defines build(ctx) -> (first_frame, last_frame); ctx has cz, char, args. Renders PNG frames.
import sys, os, importlib.util, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy
import cz, char, cam

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
scene_file = argv[0]
opt = {}
i = 1
while i < len(argv):
    if argv[i].startswith('--'):
        k = argv[i][2:]; v = argv[i + 1] if i + 1 < len(argv) and not argv[i + 1].startswith('--') else '1'
        opt[k] = v; i += 2 if v != '1' or (i + 1 < len(argv) and argv[i + 1] == '1') else 1
    else: i += 1


class Ctx: pass
ctx = Ctx(); ctx.cz = cz; ctx.char = char; ctx.cam = cam; ctx.args = opt; ctx.lab = cz.LAB
t0 = time.time()
cz.reset()
ctx.dir = cz.use_scene(scene_file); ctx.words = cz.words      # the film's folder, its narration's words
spec = importlib.util.spec_from_file_location('scene', scene_file); mod = importlib.util.module_from_spec(spec)
sys.path.insert(0, os.path.dirname(os.path.abspath(scene_file)))
spec.loader.exec_module(mod)
f0, f1 = mod.build(ctx)
sc = bpy.context.scene
print(f'CZ built in {time.time() - t0:.1f}s frames {f0}-{f1}')
# contact check on every render (legs in seats, arms through tables): CZ_CLIPCHECK=0 skips it
if os.environ.get('CZ_CLIPCHECK', '1') != '0' and char.ALL:
    import clipcheck
    t1 = time.time()
    try: clipcheck.clip_check(char.ALL, f0, f1, step=int(os.environ.get('CZ_CLIPSTEP', '4')))
    except Exception as e: print('CZ CLIPCHECK error', e)
    print(f'CZ clipcheck {time.time() - t1:.1f}s')
# --check: build + the contact report only, no frames (boris3d's check_shot tool reads the CZ lines)
if 'check' in opt:
    print(f'CZ CHECKED frames {f0}-{f1} in {time.time() - t0:.1f}s'); sys.exit(0)
if 'samples' in opt: sc.eevee.taa_render_samples = int(opt['samples'])
sc.render.resolution_percentage = int(float(opt.get('scale', '1')) * 100)
if 'save' in opt: bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(opt['save']))
out = os.path.abspath(opt.get('out', os.path.join(cz.LAB if not cz.GEN else ctx.dir, 'renders', os.path.splitext(os.path.basename(scene_file))[0])))
os.makedirs(out, exist_ok=True)
fr = opt.get('frames', f'{f0}-{f1}')
frames = []
for part in fr.split(','):
    if '-' in part: a, b = part.split('-'); frames += list(range(int(a), int(b) + 1))
    else: frames.append(int(part))
for f in frames:
    tf = time.time()
    sc.frame_set(f)
    sc.render.filepath = os.path.join(out, f'{f:04d}.png')
    bpy.ops.render.render(write_still=True)
    print(f'CZ frame {f} {time.time() - tf:.2f}s')      # the first one includes EEVEE's shader compile (tools/bench.py)
print(f'CZ rendered {len(frames)} frames to {out} in {time.time() - t0:.1f}s')
