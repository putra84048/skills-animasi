# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Orchestrate a plan.json: preview stills, render takes, assemble the short.

  PY=.venv/bin/python
  $PY -I engine/run.py videos/<slug>/plan.json stills  [--takes T01,T02] [--pct 30]      # mid + beat stills, contact sheet
  $PY -I engine/run.py videos/<slug>/plan.json render  [--takes ..] [--pct 30] [--step 2] [--samples 8]
  $PY -I engine/run.py videos/<slug>/plan.json edit    [--pct 30] [--out out/x.mp4]     # edit.json + assemble
  $PY -I engine/run.py videos/<slug>/plan.json edit --pct 100 --clips <folder>/   # from per-take clips
  $PY -I engine/run.py videos/<slug>/plan.json all     [--pct 30] [--step 2]             # render + edit
  $PY -I engine/run.py videos/<slug>/plan.json all --previs --pct 50 --out out/x_previs.mp4   # greybox previs

Takes render sequentially (one Blender per take; logs in <video>/renders/logs/).
"""
import argparse, json, os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BLENDER = os.environ.get('BLENDER', 'blender')
FPS = 30


def takes_of(P, sel):
    ids = [t['id'] for t in P['takes']]
    return ids if not sel else [i for i in sel.split(',') if i in ids]


def blender(plan, take, extra, log):
    cmd = [BLENDER, '-b', '--factory-startup', '-P', os.path.join(HERE, 'build.py'), '--', plan, '--take', take] + extra
    t = time.time()
    with open(log, 'w') as fh:
        r = subprocess.run(cmd, stdout=fh, stderr=subprocess.STDOUT)
    tail = open(log).read().splitlines()
    msg = [l for l in tail if l.startswith(('[build]', '[render]', 'FX FAILED', 'Traceback', 'Error', 'KeyError'))]
    print(f'  {take}: exit {r.returncode} in {time.time() - t:.0f}s', *msg[-4:], sep='\n    ')
    return r.returncode


def clip_for(clips, tid):
    """Per-take clip: <take>_f<first frame>.mp4."""
    import glob, re
    hits = sorted(glob.glob(os.path.join(clips, f'{tid}_f*.mp4')))
    if not hits:
        raise SystemExit(f'no clip for {tid} in {clips}')
    return hits[-1], int(re.search(r'_f(\d+)\.mp4$', hits[-1]).group(1))


def write_edit(P, vdir, quality, out, clips=None):
    pad = int(P.get('pad_frames', 5))
    takes = []
    for i, t in enumerate(P['takes']):
        d = {'frames_dir': f'renders/{quality}/{t["id"]}',
             't_start': max(0.0, t['t0'] - (pad / FPS if i else 0)),
             't_end': t['t1'] + (pad / FPS if i < len(P['takes']) - 1 else 0)}
        if clips:
            path, first = clip_for(clips, t['id'])
            d = {'video': os.path.relpath(path, vdir), 't_start': d['t_start'], 't_end': d['t_end'],
                 'video_t0': max(0, round(d['t_start'] * FPS) - first) / FPS}
        j = t.get('join', 'dissolve')
        d['dissolve_frames'] = 0 if j in ('cut', 'white') else int(t.get('dissolve_frames', P.get('dissolve_frames', 6)))
        if j == 'white':      # match-zoom through white (cloud, spray, bubbles): hard cut hidden inside a dip to white
            d['white_frames'] = int(t.get('white_frames', 6))
        takes.append(d)
    ofps = int(P.get('output_fps', FPS))
    for d in takes:
        d['dissolve_frames'] = int(d['dissolve_frames'] * ofps / FPS)
        if 'white_frames' in d:
            d['white_frames'] = max(1, int(d['white_frames'] * ofps / FPS))
    E = {'t0': 0.0, 't1': P['duration'], 'fps': ofps, 'dissolve_frames': P.get('dissolve_frames', 6), 'takes': takes,
         'audio': {'path': P.get('audio', 'vo.mp3'), 'offset': 0.0},
         'captions': {'words': P.get('words', 'words.json'), 'sync': P.get('caption_sync', -0.08), 'offset': 0.0,
                      **({'script': P['caption_script']} if P.get('caption_script') else {})},
         'lufs': -14, 'true_peak': -2, 'out': out,
         'size': [1920, 1080] if P.get('format') == '16:9' else [1080, 1920]}
    if not os.path.exists(os.path.join(vdir, E['audio']['path'])):
        print(f"  no {E['audio']['path']} yet: the edit runs silent (add the voiceover and run edit again)")
        E['audio'] = None
    if not os.path.exists(os.path.join(vdir, E['captions']['words'])):
        print(f"  no {E['captions']['words']} yet: no captions")
        E['captions'] = None
    if P.get('sfx'):
        E['sfx'] = P['sfx']
    if P.get('grade'):
        E['grade'] = P['grade']
    path = os.path.join(vdir, f'edit_{quality}.json')
    json.dump(E, open(path, 'w'), indent=1)
    return path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('plan')
    ap.add_argument('cmd', choices=['stills', 'render', 'edit', 'all'])
    ap.add_argument('--takes', default=None)
    ap.add_argument('--pct', type=int, default=30)
    ap.add_argument('--samples', type=int, default=None)
    ap.add_argument('--step', type=int, default=1)
    ap.add_argument('--at', default='beats', help='stills: mid | beats | comma list of seconds')
    ap.add_argument('--out', default=None)
    ap.add_argument('--clips', default=None, help='edit from per-take clips <take>_f<first>.mp4 in this folder')
    ap.add_argument('--previs', action='store_true', help='Workbench greybox previs at --pct (default 50), frames in renders/previs/')
    a = ap.parse_args()
    plan = os.path.abspath(a.plan)
    vdir = os.path.dirname(plan)
    P = json.load(open(plan))
    logs = os.path.join(vdir, 'renders', 'logs'); os.makedirs(logs, exist_ok=True)
    quality = 'previs' if a.previs else ('final' if a.pct >= 100 else f'p{a.pct}')
    samples = a.samples or 8          # locked final preset: 8 spp for finals too (was 16)
    sel = takes_of(P, a.takes)
    if a.cmd in ('stills', 'render', 'all') and not a.previs and (P.get('face_style') == 'seeded' or any(c.get('face_style') == 'seeded' for c in P.get('cast', {}).values())):
        subprocess.run([sys.executable, '-I', os.path.join(HERE, 'seeded_heads.py'), plan], check=True)   # opt-in: heads are drawn before Blender
    if a.cmd == 'stills':
        for tid in sel:
            t = next(x for x in P['takes'] if x['id'] == tid)
            if a.at == 'mid':
                ts = [round((t['t0'] + t['t1']) / 2, 2)]
            elif a.at == 'beats':
                ks = sorted({round(k['t'], 2) for k in t['camera'] if 't' in k} | {round(k.get('t0', t['t0']), 2) for k in t['camera']})
                ts = sorted({round(t['t0'] + 0.1, 2), round(t['t1'] - 0.1, 2)} | {x for x in ks if t['t0'] < x < t['t1']})
            else:
                ts = [float(x) for x in a.at.split(',')]
            blender(plan, tid, ['--still', *map(str, ts), '--pct', str(a.pct), '--samples', str(samples)],
                    os.path.join(logs, f'{tid}_stills.log'))
        sheet(vdir, sel)
    if a.cmd in ('render', 'all'):
        for tid in sel:
            blender(plan, tid, ['--pct', str(a.pct), '--samples', str(samples), '--step', str(a.step)] + (['--previs'] if a.previs else []),
                    os.path.join(logs, f'{tid}_{quality}.log'))
    if a.cmd in ('edit', 'all'):
        out = a.out or f'out/{P["slug"]}_{quality}.mp4'
        ej = write_edit(P, vdir, quality, out, clips=os.path.abspath(a.clips) if a.clips else None)
        py = sys.executable
        subprocess.run([py, '-I', os.path.join(ROOT, 'edit', 'assemble.py'), ej], check=True)


def sheet(vdir, sel):
    from PIL import Image
    sd = os.path.join(vdir, 'renders', 'stills')
    files = sorted(f for f in os.listdir(sd) if f.endswith('.png') and f.split('_')[0] in sel)
    if not files:
        return
    ims = [Image.open(os.path.join(sd, f)).convert('RGB') for f in files]
    w, h = 216, 384
    cols = 8
    rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (cols * w, rows * (h + 18)), 'white')
    from PIL import ImageDraw
    d = ImageDraw.Draw(S)
    for i, (im, f) in enumerate(zip(ims, files)):
        x, y = (i % cols) * w, (i // cols) * (h + 18)
        S.paste(im.resize((w, h)), (x, y + 18))
        d.text((x + 3, y + 3), f[:-4], fill='black')
    p = os.path.join(vdir, 'renders', 'sheet.jpg')
    S.save(p, quality=85)
    print('sheet', p)


if __name__ == '__main__':
    main()
