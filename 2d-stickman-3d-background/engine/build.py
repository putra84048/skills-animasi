# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Build + render ONE take of a plan.json in Blender.

  blender -b -P engine/build.py -- videos/<slug>/plan.json --take T03 [--still 11.2 12.0] [--pct 30]
          [--samples 8] [--step 1] [--out DIR] [--save] [--nomblur]

Frames are ABSOLUTE timeline frames (round(t*30)) written to <video>/renders/<quality>/<take>/####.png where
quality = 'final' when --pct 100 else f'p{pct}'. Stills go to <video>/renders/stills/<take>_<t>.png.
"""
import sys, os, json, argparse, math, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import core  # noqa: E402  (adds kit/ to sys.path)
import bpy  # noqa: E402

import look, setkit  # noqa: E402
import sets as setlib  # noqa: E402
import actors as actlib  # noqa: E402
import camera as camlib  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument('plan')
ap.add_argument('--take', required=True)
ap.add_argument('--still', type=float, nargs='*', default=None)
ap.add_argument('--pct', type=int, default=30)
ap.add_argument('--samples', type=int, default=8, help='8 = the locked final preset (STYLE_BIBLE 9); also used for previews')
ap.add_argument('--sub', type=int, default=1, help='images per 30 fps engine frame: 2 = 60 fps output')
ap.add_argument('--haze', type=int, default=16, help='volumetric (haze/smoke) samples; 16 = locked preset (was 48)')
ap.add_argument('--step', type=int, default=1, help='render every Nth frame (animatic)')
ap.add_argument('--out', default=None)
ap.add_argument('--save', action='store_true')
ap.add_argument('--nomblur', action='store_true')
ap.add_argument('--haze-shadows', type=int, default=0, help='volumetric shadows: 0 = locked preset (no visible change), 1 = old')
ap.add_argument('--rt-res', default='4', help='ray-tracing resolution scale 1/2/4/8 (higher = cheaper); 4 = locked preset (was 2)')
ap.add_argument('--range', type=float, nargs=2, default=None, help='render only frames between these seconds (tests)')
ap.add_argument('--scan', type=float, default=None, help='no render: run the checks every SCAN seconds across the take -> renders/scan/<take>.json')
ap.add_argument('--campath', default=None, help='no render: write the solved camera + actor positions per frame to this JSON (dressing keep-outs)')
ap.add_argument('--previs', action='store_true', help='greybox previs: Workbench flat colours, no blur, renders/previs/')
ap.add_argument('--faces-only', action='store_true', help='seeded faces: no render, write the face states this take uses (engine/seeded_heads.py)')
A = ap.parse_args(argv)

PLAN_PATH = os.path.abspath(A.plan)
VDIR = os.path.dirname(PLAN_PATH)
P = json.load(open(PLAN_PATH))
take = next(t for t in P['takes'] if t['id'] == A.take)
PAD = int(P.get('pad_frames', 5))


def load_words(path):
    d = json.load(open(path))
    if isinstance(d, list):
        return [(float(s), float(e), str(w).strip()) for s, e, w in d if str(w).strip()]
    words = []
    for seg in d['transcription']:
        for tok in seg.get('tokens', []):
            t = tok['text']
            if t.startswith('[_') or not t.strip():
                continue
            s, e = tok['offsets']['from'] / 1000, tok['offsets']['to'] / 1000
            if words and not t.startswith(' '):
                ps, pe, pw = words[-1]
                words[-1] = (ps, e, pw + t)
            else:
                words.append((s, e, t.strip()))
    return words


t_build = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
look.set_format(P.get('format'))                    # "16:9" long-form option; Shorts default to 9:16
look.setup_render(sc, samples=take.get('samples', A.samples) if not A.previs else A.samples, mblur=not A.nomblur, haze_samples=A.haze,
                 haze_shadows=bool(A.haze_shadows), rt_res=A.rt_res)   # a take may ask for more samples (see-through ice close-ups grain at 8)
sc.render.resolution_percentage = A.pct
if A.pct == 67:                                     # quick feedback round: exact 720p (66.67% isn't a whole percent, and 67% gives odd sizes that H.264 rejects)
    sc.render.resolution_x, sc.render.resolution_y = (720, 1280) if look.RES[1] > look.RES[0] else (1280, 720)
    sc.render.resolution_percentage = 100
words = load_words(os.path.join(VDIR, P.get('words', 'words.json')))
ctx = core.Ctx(take['t0'], take['t1'], storm=take.get('storm', P.get('storm', 0.0)), pad=PAD, plan=P, take=take, words=words)
ctx._actor_objs = {}
ctx.vdir = VDIR                          # where a video's pre-generated heads live (seeded faces)
ctx.face_mode = 'dry' if A.faces_only else ('none' if (A.scan or A.previs or A.campath) else 'render')
P['_plan_path'] = os.path.relpath(PLAN_PATH)
ctx.cam = setkit.camera('cam', lens=25)
if P.get('clip_end'):                    # city-scale worlds: EWS of 170 m towers needs a far clip
    ctx.cam.data.clip_end = float(P['clip_end'])

# ---------------------------------------------------------------- sets
def expand_set(items):
    out = []
    for it in ([items] if isinstance(items, str) else items):
        if isinstance(it, str):
            out += expand_set(P.get('set_presets', {})[it])
        else:
            out.append(it)
    return out


set_items = expand_set(take.get('set', [])) + expand_set(take.get('set_add', []))
over = take.get('set_override', {})      # {"ship:pirate": {"at": [-14, -8]}, "sky": {"lightning": [12.9]}}
ctx.set_objs = {}                        # set item key -> the objects it built (dress targets, R0 e)
for item in set_items:
    key = item['use'] + (':' + item['id'] if 'id' in item else '')
    item = dict(item, **over.get(key, {}), **over.get(item['use'], {}) if key != item['use'] else {})
    _before = set(bpy.data.objects)
    setlib.build(ctx, item)
    _new = [o for o in bpy.data.objects if o not in _before]
    ctx.set_objs[key] = _new
    if 'id' in item:
        ctx.set_objs.setdefault(item['id'], _new)

# ---------------------------------------------------------------- actors
cast = P.get('cast', {})
for a in take.get('actors', []):
    Ao = actlib.Actor(ctx, a['id'], cast.get(a['id'], {}), a)
    ctx.actors[a['id']] = Ao.ch
    ctx._actor_objs[a['id']] = Ao
    ctx._char_parts = getattr(ctx, '_char_parts', {})
    ctx._char_parts[a['id']] = {o.name for o in Ao.ch.root.children_recursive}    # the card itself (lit cards; not props)
    if a.get('sits_on'):                    # R16: a seated card passes through its own chair; that object (prefix) is exempt
        ctx._sits_on = getattr(ctx, '_sits_on', {})
        ctx._sits_on[a['id']] = [a['sits_on']] if isinstance(a['sits_on'], str) else list(a['sits_on'])

sc.frame_set(core.F(ctx.t0))
bpy.context.view_layer.update()
beats = sorted(take.get('beats', []), key=lambda b: b['t'])
for i, b in enumerate(beats):
    who = b['who'] if isinstance(b['who'], list) else [b['who']]
    for w in who:
        Ao = ctx._actor_objs[w]
        nxt = next((bb['t'] for bb in beats[i + 1:]
                    if w in (bb['who'] if isinstance(bb['who'], list) else [bb['who']])), None)
        until = b.get('until', nxt if nxt is not None else ctx.t1 + 0.2)
        actlib.act(ctx, Ao, dict(b), until)
for Ao in ctx._actor_objs.values():
    actlib.idle_fill(ctx, Ao)


# ---------------------------------------------------------------- fx / calls
def resolve(v):
    if isinstance(v, str) and v.startswith('@'):       # "@hook" -> a fresh free-standing prop
        import props
        return props.make(ctx, v[1:])
    if isinstance(v, str):
        base, _, part = v.partition('.')
        if v in ctx.anchors:
            return ctx.anchors[v]
        if base in ctx.actors:
            ch = ctx.actors[base]
            return {'head': ch.head_obj, 'body': ch.body, 'hand_r': ch.hands[1], 'hand_l': ch.hands[-1]}.get(part, ch.root)
    return v


for e in take.get('fx', []):
    e = dict(e)
    try:
        if 'call' in e:
            mod, fn = e.pop('call').rsplit('.', 1)
            import importlib
            f = getattr(importlib.import_module(mod), fn)
        else:
            import fx, props
            kind = e.pop('type')
            f = getattr(fx, kind, None) or getattr(props, kind)
        for k in ('at', 'spout', 'obj', 'target'):
            if k in e:
                e[k] = resolve(e[k])
        poff = e.pop('path_offset', [0, 0, 0])
        off = e.pop('offset', None)
        if 'path' in e:
            sc.frame_set(core.F(e.get('t0', ctx.t0)))
            from mathutils import Vector
            e['path'] = [(resolve(p).matrix_world.translation.copy() if isinstance(resolve(p), bpy.types.Object) else Vector(p)) + Vector(poff)
                         for p in e['path']]
        if 'actor' in e:
            e['actor'] = ctx.actors[e['actor']]
        ret = f(ctx, **e)
        if off is not None and isinstance(ret, bpy.types.Object):
            ret.location = off
    except Exception as ex:
        import traceback
        traceback.print_exc()
        print('FX FAILED', e, ex)

# ---------------------------------------------------------------- generated heads (seeded faces): faces are final now
if getattr(ctx, '_seeded_rigs', None):
    from seeded import rig as seeded_rig
    seeded_rig.finish_all(ctx)
if getattr(ctx, '_pebble_rigs', None):          # opt-in Pebble face: shapes + eased channel keys
    from pebble import rig as pebble_rig
    pebble_rig.finish_all(ctx)

# ---------------------------------------------------------------- set dressing (R0 e): timed show / hide / swap
# After the face rigs finish: pebble finish_all builds and keys the face swap meshes, so dress
# applied before it never hid them and a dress-hidden character's face floated on screen.
import dress as dresslib  # noqa: E402
dresslib.apply(ctx, take.get('dress', []))
if A.faces_only:
    from seeded import rig as seeded_rig
    seeded_rig.dump_used(ctx, VDIR, A.take)
    print(f'[faces-only] {A.take}: done')
    sys.exit(0)

# ---------------------------------------------------------------- camera
camlib.animate(ctx, ctx.cam, take['camera'], take)


def key_near_clip():
    """Depth precision follows the near clip. A fixed 2 cm near clip makes surfaces a few cm apart fight in wide shots
   , so key it per frame: a quarter of the distance to the subject, 2 cm to 1 m."""
    if P.get('auto_near', True) is False:
        return
    keys = camlib.keys_from_plan(take['camera'])
    cd = ctx.cam.data
    for f in ctx.frames():
        sc.frame_set(f)
        a, b, u = camlib._bracket(keys, f / core.FPS)
        k = a if u < 0.5 else b
        focus, _ = camlib.subject_focus(ctx, k['subject'], k.get('size', 'MS'))
        cd.clip_start = max(0.02, min(1.0, 0.25 * (ctx.cam.matrix_world.translation - focus).length))
        cd.keyframe_insert('clip_start', frame=f)


key_near_clip()


def key_grade():
    """Daylight grade (sky `grade`): neutral while the camera is inside a box a set registered in ctx.interiors,
    eased over ~0.3 s either side so a fly-through-the-window move doesn't pop."""
    lg = take.get('look_grade', P.get('look_grade'))     # plan/take grade without a sky item
    if lg:
        ctx.grade = {'preset': lg['preset'], 'bloom': tuple(lg.get('bloom', (0.75, 0.6))), 'to': lg.get('to')}
    g = getattr(ctx, 'grade', None)
    if not g or A.previs:
        return
    to = None
    if g.get('to'):                                    # {"preset": "sunrise", "keys": [[t, 0..1], ...]} on seconds
        to = (g['to']['preset'], [(core.F(t), float(v)) for t, v in g['to']['keys']])
    if look.GRADES[g['preset']].get('inside'):         # night/sunrise: graded indoors too
        look.grade(sc, g['preset'], bloom=g['bloom'], to=to)
        return
    boxes = getattr(ctx, 'interiors', [])
    raw = {}
    for f in range(ctx.fr0 - 12, ctx.fr1 + 13):
        sc.frame_set(f)
        p = ctx.cam.matrix_world.translation
        raw[f] = 1.0 if any(all(lo[i] <= p[i] <= hi[i] for i in range(3)) for _, lo, hi in boxes) else 0.0
    keys = []
    for f in range(ctx.fr0, ctx.fr1 + 1):
        win = [raw[k] for k in range(f - 5, f + 6)]
        keys.append((f, sum(win) / len(win)))
    keys = [k for i, k in enumerate(keys) if i in (0, len(keys) - 1) or k[1] != keys[i - 1][1] or k[1] != keys[i + 1][1]]
    look.grade(sc, g['preset'], bloom=g['bloom'], interior=keys if any(v for _, v in keys) else None, to=to)


key_grade()


def dump_campath(path):
    """--campath: per frame, the solved camera (location, 3x3 rotation, lens, sensor), its focus point and every actor's
    feet + head. Set-dressing keep-outs read these (engine/sets/launch_dress.py) so nothing blocks a shot or a face."""
    keys = camlib.keys_from_plan(take['camera'])
    cd = ctx.cam.data
    rows = []
    for f in range(ctx.fr0, ctx.fr1 + 1):
        sc.frame_set(f)
        a, b, u = camlib._bracket(keys, f / core.FPS)
        k = a if u < 0.5 else b
        focus, _ = camlib.subject_focus(ctx, k['subject'], k.get('size', 'MS'))
        m = ctx.cam.matrix_world
        rows.append({'f': f, 't': round(f / core.FPS, 3), 'loc': list(m.translation), 'rot': [list(r) for r in m.to_3x3()],
                     'lens': cd.lens, 'sensor': cd.sensor_width, 'focus': list(focus),
                     'actors': {n: {'feet': list(ch.root.matrix_world.translation), 'head': list(ch.head_obj.matrix_world.translation)}
                                for n, ch in ctx.actors.items()}})
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump({'take': A.take, 'res': [sc.render.resolution_x, sc.render.resolution_y], 'frames': rows}, open(path, 'w'))
    print(f'[campath] {A.take}: {len(rows)} frames -> {path}')


if A.campath:
    dump_campath(A.campath)
    sys.exit(0)
for _m in dresslib.report(ctx):          # pop-in on screen? (also run by director.py scan)
    print(_m)
print(f'[build] {A.take}: built in {time.time() - t_build:.1f}s, anchors={len(ctx.anchors)} actors={list(ctx.actors)}')

# ---------------------------------------------------------------- previs (Workbench, flat material colours)
def previs_setup(sc):
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.render.use_motion_blur = False
    sh = sc.display.shading
    sh.light = 'FLAT'
    sh.color_type = 'MATERIAL'
    sh.show_object_outline = True
    sh.object_outline_color = (0.05, 0.05, 0.07)
    sh.show_shadows = False
    for m in bpy.data.materials:
        col = None
        if m.use_nodes and m.node_tree:
            for n in m.node_tree.nodes:
                key = {'EMISSION': 'Color', 'BSDF_PRINCIPLED': 'Base Color', 'BSDF_DIFFUSE': 'Color'}.get(n.type)
                if key and key in n.inputs and not n.inputs[key].is_linked:
                    col = n.inputs[key].default_value; break
                if n.type == 'RGB':
                    col = n.outputs[0].default_value; break
        if col is None:                      # procedural materials: colour by name so the previs stays readable
            n = m.name.lower()
            pir = n.startswith('pirate')
            table = [('sea', (0.10, 0.28, 0.62)), ('wave', (0.45, 0.70, 0.95)), ('slick', (0.95, 0.72, 0.20)),
                     ('cloud', (0.80, 0.82, 0.88)), ('skin', (0.97, 0.97, 0.97)),
                     ('hull_band', (0.48, 0.25, 0.72) if pir else (0.97, 0.91, 0.77)),
                     ('hull_bottom', (0.12, 0.09, 0.13) if pir else (0.50, 0.17, 0.13)),
                     ('hull_top', (0.36, 0.23, 0.16) if pir else (0.66, 0.35, 0.16)),
                     ('hull', (0.20, 0.16, 0.23) if pir else (0.85, 0.26, 0.18)),
                     ('deck', (0.75, 0.48, 0.26) if pir else (0.94, 0.61, 0.31)), ('wall', (0.56, 0.35, 0.20) if pir else (0.79, 0.48, 0.24)),
                     ('crate', (0.84, 0.60, 0.33)), ('grate', (0.35, 0.20, 0.10))]
            col = next((c for k, c in table if k in n), (0.6, 0.6, 0.6))
        m.diffuse_color = (col[0], col[1], col[2], 1.0)
    for ob in bpy.data.objects:
        if any(k in ob.name.lower() for k in ('haze', 'fog', 'volume')):
            ob.hide_render = True
        if ob.get('see_through') or ('glass' in ob.name.lower() and 'wineglass' not in ob.name.lower()):   # Workbench draws panes opaque: drop them, keep held glasses
            ob.hide_render = True
    if sc.world is None:
        sc.world = bpy.data.worlds.new('previs')
    sc.world.color = (0.42, 0.58, 0.78)


if A.previs:
    previs_setup(sc)
elif P.get('char_light', 'flat') != 'flat':     # opt-in lit character cards (engine/charlight.py); default stays unlit
    import charlight
    charlight.apply(ctx, P['char_light'])

if A.scan:
    import checks as chk
    issues = chk.scan(ctx, take, A.scan, resolve)
    os.makedirs(os.path.join(VDIR, 'renders', 'scan'), exist_ok=True)
    json.dump(issues, open(os.path.join(VDIR, 'renders', 'scan', f'{A.take}.json'), 'w'), indent=1)
    print(f'[scan] {A.take}: {len(issues)} issue samples')
    sys.exit(0)

# ---------------------------------------------------------------- render
quality = 'previs' if A.previs else ('final' if A.pct >= 100 else f'p{A.pct}')
out = A.out or os.path.join(VDIR, 'renders', quality, A.take)
if A.save:
    os.makedirs(os.path.join(VDIR, 'renders', 'blend'), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(VDIR, 'renders', 'blend', f'{A.take}.blend'))
if A.still is not None:
    sdir = A.out or os.path.join(VDIR, 'renders', 'stills')      # --out: e.g. the final-quality look check
    os.makedirs(sdir, exist_ok=True)
    ts = A.still or [0.5 * (ctx.t0 + ctx.t1)]
    import checks as chk
    _pop = [{'kind': 'dress', 'name': d['name'], 'ok': False, 'why': d['why']} for d in dresslib.issues(ctx)]
    for t in ts:
        core.render_still(ctx, t, os.path.join(sdir, f'{A.take}_{t:06.2f}.png'))
        side = chk.evaluate(ctx, t, [c for c in take.get('checks', []) if abs(c.get('t', t) - t) < 0.02], resolve)
        side.setdefault('results', []).extend(_pop)        # a pop-in anywhere in the take turns its panels red (R0 e)
        sc.frame_set(core.F(t))
        _p = ctx.cam.matrix_world.translation
        side['interior'] = any(all(lo[i] <= _p[i] <= hi[i] for i in range(3)) for _, lo, hi in getattr(ctx, 'interiors', []))
        json.dump(side, open(os.path.join(sdir, f'{A.take}_{t:06.2f}.json'), 'w'), indent=1)
else:
    os.makedirs(out, exist_ok=True)
    t_r = time.time()
    n = 0
    sc.render.motion_blur_shutter = sc.render.motion_blur_shutter / A.sub      # keep the same real-time shutter at 60 fps
    f0, f1 = (core.F(A.range[0]), core.F(A.range[1])) if A.range else (ctx.fr0, ctx.fr1)
    for f in range(f0, f1 + 1, A.step):
        for k in range(A.sub):
            p = os.path.join(out, f'{(f if A.sub == 1 else ctx.fr0 + (f - ctx.fr0) * A.sub + k):04d}.png')
            sc.frame_set(f, subframe=k / A.sub)
            sc.render.filepath = p
            bpy.ops.render.render(write_still=True)
            n += 1
    print(f'[render] {A.take}: {n} frames in {time.time() - t_r:.0f}s ({(time.time() - t_r) / max(1, n):.2f}s/frame) -> {out}')
