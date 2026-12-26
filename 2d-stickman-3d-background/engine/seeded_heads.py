# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Seeded faces, the steps that run BEFORE Blender (they need Chrome).

  PY=.venv/bin/python
  $PY -I engine/seeded_heads.py videos/<slug>/plan.json [--force]       # generate the head images this plan uses
  $PY -I engine/seeded_heads.py sheet videos/<slug>/plan.json --role boss [--n 16] [--start 2000]   # candidates to pick a seed
  $PY -I engine/seeded_heads.py sheet --brief old,pompous,dumb --name Boss --out sheet.png         # no plan needed

Head images are cached per character in videos/<slug>/heads/<id>-<hash>/ (hash = identity + generator version), so a
second run only draws what is new. engine/run.py runs the first command for you when a plan uses seeded faces.
"""
import argparse
import glob
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from seeded import casting, layers  # noqa: E402
from seeded import heads_layered as H  # noqa: E402

BLENDER = os.environ.get('BLENDER', 'blender')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
JOBS = 3
ORDER = layers.LAYER_PARTS['under'] + ['wrinkles', 'eyes'] + layers.LAYER_PARTS['mid'] + layers.MOUTH_PARTS + layers.LAYER_PARTS['top'] + ['brows']


def uses_seeded(P):
    return P.get('face_style') == 'seeded' or any(c.get('face_style') == 'seeded' for c in P.get('cast', {}).values())


def chrome_png(html, png, w, h):
    tmp = tempfile.mkdtemp(prefix='seeded_chrome_')
    try:
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={tmp}',
                        '--default-background-color=00000000', f'--window-size={w},{h}', '--force-device-scale-factor=1',
                        f'--screenshot={png}', 'file://' + html], check=True, capture_output=True, timeout=180)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    if not os.path.isfile(png):
        raise SystemExit(f'[seeded] Chrome did not write {png}')


def svg_page(body, w, h, vw, vh, bg='transparent'):
    return (f'<!doctype html><html><body style="margin:0;background:{bg}"><svg xmlns="http://www.w3.org/2000/svg" '
            f'width="{w}" height="{h}" viewBox="0 0 {vw} {vh}">{body}</svg></body></html>')


def scan_plan(plan, P, vdir, force):
    """Blender dry run over every take: which layers does each character really use?"""
    used_dir = os.path.join(vdir, 'heads', 'used')
    os.makedirs(used_dir, exist_ok=True)
    deps = [plan, os.path.join(HERE, 'actors.py')] + [os.path.join(HERE, 'seeded', f) for f in ('heads_layered.py', 'casting.py', 'rig.py', 'layers.py')]
    plan_t = max(os.path.getmtime(p) for p in deps)   # any change to the plan or the generator re-scans
    todo = []
    for t in P['takes']:
        out = os.path.join(used_dir, f"{t['id']}.json")
        if force or not os.path.isfile(out) or os.path.getmtime(out) < plan_t:
            todo.append(t['id'])
    if not todo:
        print('[seeded] plan unchanged, using the last scan')
        return
    print(f'[seeded] scanning {len(todo)} take(s) for the face states they use...')
    running, t0 = [], time.time()
    errors = []
    while todo or running:
        while todo and len(running) < JOBS:
            tid = todo.pop(0)
            log = os.path.join(used_dir, f'{tid}.log')
            fh = open(log, 'w')
            p = subprocess.Popen([BLENDER, '-b', '--factory-startup', '-P', os.path.join(HERE, 'build.py'), '--', plan, '--take', tid, '--faces-only'],
                                 stdout=fh, stderr=subprocess.STDOUT)
            running.append((tid, p, fh, log))
        time.sleep(0.3)
        for r in running[:]:
            if r[1].poll() is None:
                continue
            running.remove(r)
            r[2].close()
            txt = open(r[3]).read()
            msgs = [l for l in txt.splitlines() if l.startswith('[seeded]')]
            if r[1].returncode != 0 or msgs:
                errors.append(f'{r[0]}: ' + (msgs[-1] if msgs else f'failed, see {r[3]}'))
    print(f'[seeded] scan done in {time.time() - t0:.0f}s')
    if errors:
        raise SystemExit('[seeded] scan failed:\n  ' + '\n  '.join(errors))


def gather(vdir):
    chars = {}
    for f in glob.glob(os.path.join(vdir, 'heads', 'used', '*.json')):
        for cid, d in json.load(open(f)).items():
            c = chars.setdefault(d['dir'], dict(cid=cid, I=d['I'], hand=d['hand'], layers=set()))
            c['layers'] |= set(d['layers'])
    return chars


def generate(vdir, chars):
    from PIL import Image
    t0 = time.time()
    drawn = 0
    C = layers
    for dirname, c in sorted(chars.items()):
        out = os.path.join(vdir, 'heads', dirname)
        os.makedirs(out, exist_ok=True)
        need = sorted(k for k in c['layers'] if not os.path.isfile(os.path.join(out, k + '.png')))
        if not need:
            continue
        drawn += len(need)
        # atlases (Chrome copes with about 10000 px a side): 8 columns, up to 8 rows
        for a in range(0, len(need), 64):
            chunk = need[a:a + 64]
            cols = min(8, len(chunk))
            rows = math.ceil(len(chunk) / cols)
            cells = [(k, i % cols, i // cols) for i, k in enumerate(chunk)]
            parts = ''.join(C.draw_layer(c['I'], c['hand'], k, cx * C.CW + C.CW / 2, cy * C.CH + C.CH / 2) for k, cx, cy in cells)
            wpx, hpx = round(cols * C.CW * C.SCALE), round(rows * C.CH * C.SCALE)
            with tempfile.TemporaryDirectory() as td:
                html, png = os.path.join(td, 'a.html'), os.path.join(td, 'a.png')
                open(html, 'w').write(svg_page(parts, wpx, hpx, cols * C.CW, rows * C.CH))
                chrome_png(html, png, wpx, hpx)
                sheet = Image.open(png).convert('RGBA')
                cw, ch = round(C.CW * C.SCALE), round(C.CH * C.SCALE)
                for k, cx, cy in cells:
                    sheet.crop((cx * cw, cy * ch, (cx + 1) * cw, (cy + 1) * ch)).save(os.path.join(out, k + '.png'), optimize=True)
        print(f"[seeded] {c['cid']}: drew {len(need)} new layer(s) -> heads/{dirname}/")
    print(f'[seeded] {len(chars)} character(s) ready, {drawn} new layer(s), {time.time() - t0:.0f}s')


def cmd_prep(a):
    plan = os.path.abspath(a.plan)
    P = json.load(open(plan))
    if not uses_seeded(P):
        print('[seeded] this plan has no seeded characters; nothing to do')
        return
    vdir = os.path.dirname(plan)
    scan_plan(plan, P, vdir, a.force)
    generate(vdir, gather(vdir))


# ------------------------------------------------------------------ candidate sheets

def full_head(I, hand, expr, x, y, s, **kw):
    L = H.head(I, expr, hand, layers.YAW, x, y, s, False, **kw)
    return L['_open'] + ''.join(L[n] for n in ORDER) + '</g>'


def role_sheet(title, traits, role_key, base, out, n=16, start=2000, cols=8, identity=None):
    W, HH, band = 240, 340, 40
    rows = (n + cols - 1) // cols
    o, lab = [], []
    for i in range(n):
        seed = start + i
        cx, cy = i % cols, i // cols
        x0, y0 = cx * W, cy * (HH + 14) + band
        I = casting.cast(traits, seed, role_key)
        I.update(identity or {})
        o.append(full_head(I, seed, base, x0 + W / 2, y0 + 135, 0.82, gaze='camera'))
        for j, (kw, sx) in enumerate(((dict(expr='shocked', gaze='camera'), -56), (dict(expr=base, mouth='talk_a'), 56))):
            o.append(full_head(I, seed, kw.pop('expr'), x0 + W / 2 + sx, y0 + 280, 0.34, **kw))
        lab.append(f'<text x="{x0 + 8}" y="{y0 + 20}" font-family="Arial" font-weight="bold" font-size="18" fill="#151413">{seed}</text>')
    head_ = (f'<rect x="0" y="0" width="{cols * W}" height="{band}" fill="#151413"/>'
             f'<text x="12" y="27" font-family="Arial" font-weight="bold" font-size="20" fill="#f2d48a">{title}  ({" + ".join(traits)})'
             f'  pick a seed: big = resting, small left = shocked, small right = talking</text>')
    WW, TT = cols * W, band + rows * (HH + 14)
    with tempfile.TemporaryDirectory() as td:
        html = os.path.join(td, 's.html')
        open(html, 'w').write(svg_page(''.join(o) + head_ + ''.join(lab), WW, TT, WW, TT, bg='#e3ddd0'))
        chrome_png(html, out, WW, TT)
    print(f'[seeded] sheet: {out}')


def cmd_sheet(a):
    if a.plan:
        plan = os.path.abspath(a.plan)
        P = json.load(open(plan))
        if not a.role or a.role not in P.get('cast', {}):
            raise SystemExit(f"[seeded] --role must be a cast id in this plan: {sorted(P.get('cast', {}))}")
        entry = P['cast'][a.role]
        if not entry.get('brief'):
            raise SystemExit(f"[seeded] cast '{a.role}' has no \"brief\" (extras are random; give a brief to pick a seed)")
        traits, name, key, base = list(entry['brief']), a.role, entry.get('role', a.role), entry.get('base') or casting.base_of(entry['brief'])
        out = a.out or os.path.join(os.path.dirname(plan), 'heads', 'sheets', f'{a.role}.png')
    else:
        if not a.brief:
            raise SystemExit('[seeded] give a plan and --role, or --brief traits (comma separated)')
        traits, name = a.brief.split(','), a.name or 'Candidates'
        key, base, out = name, casting.base_of(traits), a.out or f'{name}.png'
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    role_sheet(name, traits, key, base, os.path.abspath(out), a.n, a.start, identity=entry.get('identity') if a.plan else None)


def main():
    if len(sys.argv) > 1 and sys.argv[1] == 'sheet':
        ap = argparse.ArgumentParser(prog='seeded_heads.py sheet')
        ap.add_argument('plan', nargs='?', default=None)
        ap.add_argument('--role', default=None)
        ap.add_argument('--brief', default=None)
        ap.add_argument('--name', default=None)
        ap.add_argument('--n', type=int, default=16)
        ap.add_argument('--start', type=int, default=2000)
        ap.add_argument('--out', default=None)
        return cmd_sheet(ap.parse_args(sys.argv[2:]))
    ap = argparse.ArgumentParser()
    ap.add_argument('plan')
    ap.add_argument('--force', action='store_true')
    cmd_prep(ap.parse_args())


if __name__ == '__main__':
    main()
