# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Director stage: beats.json + world.json + board_plan.json -> storyboard (real engine stills) -> user gate -> plan.json.

  PY=.venv/bin/python
  $PY -I engine/director.py videos/<slug> words                 # numbered word timings, to write beats.json
  $PY -I engine/director.py videos/<slug> map                   # world_map.png (adds board cameras once boarded)
  $PY -I engine/director.py videos/<slug> board [--panels 3,7] [--jobs 3]   # stills + checks + storyboard pages
  $PY -I engine/director.py videos/<slug> promote               # ONLY after the user approves: board -> plan.json
  $PY -I engine/director.py videos/<slug> scan [--step 0.25] [--takes T04,T06]    # previs gate: checks every 0.25 s; --takes re-checks only those takes
  $PY -I engine/director.py videos/<slug> look [--panels 3,7]   # richness check: final-quality panel stills vs the
                                                                 # STYLE_BIBLE 5 targets -> board/look_checks.txt

Files in videos/<slug>/ (see engine/DIRECTOR_RULES.md for how to write them):
  beats.json       {"beats": [{n, t0, t1, line, point, visual, subject, rules[], take, t_board, checks{}}]}
  world.json       top-down layout: objects (+ time keys), wind, conventions; takes with "set": "@world" are built
                   from it at the take's mid time, so every take agrees with the map.
  board_plan.json  the director's draft plan (plan_schema.md); compiled to board/plan_board.json.
Outputs in videos/<slug>/board/: renders/stills/<take>_<t>.png|.json, storyboard_p<N>.jpg, world_map.png, checks.txt
"""
import argparse, json, os, subprocess, sys, textwrap, time, math

HERE = os.path.dirname(os.path.abspath(__file__))
BLENDER = os.environ.get('BLENDER', 'blender')
FONT_DIR = '/System/Library/Fonts/Supplemental'


# ------------------------------------------------------------------ world
def world_items_at(W, t):
    """Set items for time t: static objects + each keyed object's latest key <= t (ships don't sail mid-take)."""
    out = [dict(x) for x in W.get('always', [])]
    for ob in W.get('objects', []):
        if t < ob.get('from_t', -1e9) or t > ob.get('until_t', 1e9):
            continue
        it = {k: v for k, v in ob.items() if k not in ('keys', 'from_t', 'until_t', 'label', 'note', 'map_color')}
        for k in sorted(ob.get('keys', []), key=lambda k: k['t']):
            if k['t'] <= t + 1e-6:
                it.update({a: b for a, b in k.items() if a not in ('t', 'note')})
        out.append(it)
    return out


def world_checks(W):
    """R10: the remedy (slick) sits upwind of the hero and between the hero and the threat (giant wave)."""
    out = []
    wind = W.get('wind')
    obs = W.get('objects', [])
    hero = next((o for o in obs if o.get('id') == 'hero'), None)
    slick = next((o for o in obs if o['use'] == 'slick'), None)
    waves = [o for o in obs if o['use'] == 'giant_wave']
    if not (hero and slick):
        return out
    hx, hy = hero.get('at', [0, 0])
    k = sorted(slick.get('keys', [slick]), key=lambda k: k.get('t', 0))[-1]
    sx, sy = k.get('at', slick.get('at', [0, 0]))
    if wind:
        a = math.radians(wind['from_deg'])
        fx, fy = math.sin(a), math.cos(a)                 # unit vector pointing to where the wind comes FROM
        up = (sx - hx) * fx + (sy - hy) * fy
        out.append(f"{'OK  ' if up > 0 else 'FAIL'} slick is {'upwind' if up > 0 else 'DOWNWIND'} of the hero ({up:+.1f} m along the wind)")
    for w in waves:
        wx, wy = w.get('at', [0, 0])
        d_hw = math.hypot(wx - hx, wy - hy)
        tx, ty = (wx - hx) / d_hw, (wy - hy) / d_hw
        along = (sx - hx) * tx + (sy - hy) * ty
        ok = 0 < along < d_hw
        out.append(f"{'OK  ' if ok else 'FAIL'} slick is {'between' if ok else 'NOT between'} the hero and '{w.get('label', 'wave')}' ({along:.1f} of {d_hw:.1f} m)")
    return out


WEATHER_WORDS = ('typhoon', 'storm', 'hurricane', 'gale', 'tempest', 'blizzard')
ARRIVE_WORDS = ('hits', 'hit ', 'arrives', 'rolls in', 'strikes', 'breaks', 'comes', 'blows in', 'starts')


def arc_checks(W, B):
    """R10 weather follows the script's arc; R14 readable motion cycles; R4 exaggerated contrast."""
    out = []
    sky = next((x for x in W.get('always', []) + W.get('objects', []) if x.get('use') == 'sky'), None)
    # the weather turns on the beat flagged "weather": "on", else the first line where it ARRIVES (word + verb)
    first = next((b for b in B['beats'] if b.get('weather') == 'on'), None) or next(
        (b for b in B['beats'] if any(w in b['line'].lower() for w in WEATHER_WORDS)
         and any(v in b['line'].lower() for v in ARRIVE_WORDS)), None)
    if sky is not None and first is not None and isinstance(sky.get('storm'), list):
        pts = sorted(sky['storm'])
        rise = next((ta for (ta, va), (tb, vb) in zip(pts, pts[1:]) if vb > va + 0.05), None)
        if rise is None:
            out.append(f"FAIL weather: the line '{first['line'][:40]}…' names the weather but the sky's storm curve never rises")
        else:
            dt = rise - first['t0']
            ok = -1.0 <= dt <= 0.7
            out.append(f"{'OK  ' if ok else 'FAIL'} weather turns at {rise:.2f}s, {dt:+.2f}s from beat {first['n']} ('{first['line'][:30]}…')")
    elif sky is not None and first is not None and not sky.get('storm'):
        out.append(f"FAIL weather: beat {first['n']} names the weather but the sky has no storm curve")
    objs = {o.get('id'): o for o in W.get('objects', []) if o.get('id')}
    for o in W.get('objects', []):
        ln = o.get('lean')
        if isinstance(ln, dict) and ln.get('period'):
            ok = 2.5 <= ln['period'] <= 4.5
            out.append(f"{'OK  ' if ok else 'WARN'} {o.get('id', o['use'])} lean period {ln['period']} s ({'readable' if ok else 'outside 2.5-4.5 s: jitter or too slow'})")
        other = objs.get(o.get('contrast_of'))
        if other and isinstance(ln, dict) and isinstance(other.get('lean'), dict):
            r = ln.get('amp', 0) / max(1e-6, other['lean'].get('amp', 0))
            out.append(f"{'OK  ' if r >= 3 else 'WARN'} contrast {o['id']} vs {other['id']}: lean x{r:.1f} ({'exaggerated' if r >= 3 else 'too close to read as a contrast'})")
    return out


MOTION_VERBS = ('slid', 'slide', 'sliding', 'run', 'running', 'jump', 'fall', 'falling', 'swing', 'swinging', 'skid', 'tumble')
MOTION_DO = ('slide', 'walk', 'run', 'swing', 'lean', 'shock', 'jump', 'fall')


def solo_checks(P, B):
    """R4: when a line singles out a character doing a motion ("his rival sliding with it"), that character gets their
    OWN motion beat on the words (not just riding the group effect), so we watch them do it."""
    out = []
    cast = set(P.get('cast', {}))
    for b in B['beats']:
        words = b['line'].lower().replace(',', ' ').replace('.', ' ').split()
        who = [w for w in words if w in cast]
        if not who or not any(v in words for v in MOTION_VERBS):
            continue
        T = next((x for x in P['takes'] if x['id'] == b['take']), {})
        for w in who:
            hit = [bb for bb in T.get('beats', []) if w in (bb['who'] if isinstance(bb['who'], list) else [bb['who']])
                   and bb.get('do') in MOTION_DO and b['t0'] - 0.7 <= bb['t'] <= b['t1']]
            out.append(f"{'OK  ' if hit else 'FAIL'} beat {b['n']}: '{w}' moves on his own words" +
                       ('' if hit else f" -> add a {'/'.join(MOTION_DO[:3])} beat for {w} inside {b['t0']:.2f}-{b['t1']:.2f}s"))
    return out


def compile_plan(vdir):
    B = json.load(open(os.path.join(vdir, 'beats.json')))
    W = json.load(open(os.path.join(vdir, 'world.json')))
    P = json.load(open(os.path.join(vdir, 'board_plan.json')))
    P['words'] = '../' + P.get('words', 'words.json')
    if P.get('caption_script'):
        P['caption_script'] = '../' + P['caption_script']
    P['audio'] = '../' + P.get('audio', 'vo.mp3')
    P.setdefault('set_presets', {})
    for T in P['takes']:
        if W.get('dress'):                     # R0 (e): world-level set dressing; every take gets the whole timeline so
            T['dress'] = T.get('dress', []) + W['dress']   # its state is right, and only switches inside a take are checked
        if T.get('set') == '@world':
            name = f'@world_{T["id"]}'
            P['set_presets'][name] = world_items_at(W, 0.5 * (T['t0'] + T['t1']))
            T['set'] = name
        T['checks'] = []
    for b in B['beats']:
        T = next((x for x in P['takes'] if x['id'] == b['take']), None)
        if T is None:
            sys.exit(f'beat {b["n"]}: unknown take {b["take"]}')
        if not (T['t0'] - 0.01 <= b['t_board'] <= T['t1'] + 0.01):
            print(f'  WARN beat {b["n"]}: t_board {b["t_board"]} outside {T["id"]} {T["t0"]}-{T["t1"]}')
        ck = {k: list(v) if isinstance(v, list) else v for k, v in b.get('checks', {}).items()}
        for bb in T.get('beats', []):          # R2: any pour running at the panel time must show spout -> sea
            if bb.get('do') == 'pour' and bb.get('into') == 'sea' and bb['t'] <= b['t_board'] <= bb.get('until', T['t1']):
                for w in (bb['who'] if isinstance(bb['who'], list) else [bb['who']]):
                    if w not in ck.get('visible', []) or 'R2' not in b.get('rules', []):   # panels that show the pourer AND claim R2
                        continue
                    vis = ck.setdefault('visible', [])
                    vis += [n for n in (f'{w}.spout', f'{w}.pour_tip') if n not in vis]
                    L = ck.setdefault('lands', [])
                    if not any(x.get('to') == f'{w}.pour_tip' for x in L):
                        L.append({'from': f'{w}.spout', 'to': f'{w}.pour_tip', 'on': 'sea'})
        for bb in T.get('beats', []):          # R7: a held prop must read IN the hand, in front of the body
            if bb.get('do') in ('hold', 'present', 'hold2') and bb.get('prop') and \
                    bb['t'] <= b['t_board'] <= bb.get('until', T['t1']):
                for w in (bb['who'] if isinstance(bb['who'], list) else [bb['who']]):
                    vis = ck.get('visible', [])
                    if w in vis and f'{w}.held' not in vis:
                        vis.append(f'{w}.held')
        T['checks'].append(dict(ck, t=b['t_board'], panel=b['n']))
    bdir = os.path.join(vdir, 'board')
    os.makedirs(bdir, exist_ok=True)
    for T in P['takes']:                     # R9: a wave narrower than ~4x its height reads as a box ("garage")
        st = T.get('set')
        items = (list(P['set_presets'].get(st, [])) if isinstance(st, str) else list(st or [])) + list(T.get('set_add', []))
        for it in items:
            if it.get('use') == 'giant_wave':
                w = dict(it, **T.get('set_override', {}).get('giant_wave', {}))
                if w.get('width', 400) < 4 * w.get('height', 22):
                    print(f"  WARN {T['id']}: giant_wave width {w.get('width')} < 4x height {w.get('height', 22)}: reads as a box, widen it and lift the camera")
    for T in P['takes']:                     # a brand-new action shown for under a second reads as a flash
        if T['t1'] - T['t0'] < 1.0 and T.get('join') not in ('cut', 'white'):
            print(f"  WARN {T['id']}: only {T['t1'] - T['t0']:.2f} s on screen, too short to read a new action: extend it or stay on the previous shot")
    for T in P['takes']:                     # a zoom onto something held must aim at the thing, not the fist on its edge
        held = [b for b in T.get('beats', []) if b.get('do') == 'hold2' and b.get('prop')]
        for k in T.get('camera', []):
            subs = k.get('subject') if isinstance(k.get('subject'), list) else [k.get('subject')]
            for b in held:
                if f"{b['who']}.hand_r" in subs or f"{b['who']}.hand_l" in subs:
                    print(f"  WARN {T['id']}: camera at {k.get('t')} aims at {b['who']}'s hand while it holds {b['prop']}: use subject \"{b['who']}.held\"")
    for A_, B_ in zip(P['takes'], P['takes'][1:]):   # same view on both sides of a cut reads as a glitch: make it one continuous take
        ka, kb = A_['camera'][-1], B_['camera'][0]
        sa, sb = ka.get('subject'), kb.get('subject')
        if sa == sb and isinstance(ka.get('size'), (int, float)) and isinstance(kb.get('size'), (int, float)) and B_.get('join') not in ('cut', 'white') \
                and abs(ka['size'] - kb['size']) < 0.2 * ka['size'] and abs(ka.get('az', 0) - kb.get('az', 0)) < 25:
            print(f"  WARN {A_['id']}/{B_['id']}: same subject and framing either side of the cut: make it one continuous take")
    def _tight(k):                                   # a frame-filling close-up: ECU, or an object a metre or less across
        return k.get('size') in ('ECU', 'CU') or (isinstance(k.get('size'), (int, float)) and k['size'] <= 1.5)
    for A_, B_ in zip(P['takes'], P['takes'][1:]):   # R0 (g): a hard cut that changes place needs a match-zoom or a reason
        ka, kb = A_['camera'][-1], B_['camera'][0]
        same = ka.get('subject') == kb.get('subject') and ka.get('size') == kb.get('size') and ka.get('az') == kb.get('az')
        if same or B_.get('cut_reason'):
            continue                                 # camera continues across the take boundary, or the cut is earned
        if _tight(ka) and _tight(kb):
            continue                                 # match-zoom: tight on A's object, tight on B's object
        print(f"  WARN {A_['id']}/{B_['id']}: hard cut from {ka.get('subject')} to {kb.get('subject')} without a match-zoom "
              f"(R0 g): push both ends tight on matching objects, continue the camera, or give the take a \"cut_reason\"")
    avg_ = P['duration'] / max(1, len(P['takes']))     # R0 continuity first
    if avg_ < 4.0:
        print(f"  WARN continuity: {len(P['takes'])} takes, one every {avg_:.1f} s: join takes so the camera floats between things (R0, aim for 4.5 s or more)")
    if P.get('dissolve_frames', 6) > 0:
        print(f"  WARN continuity: cross dissolves are on ({P.get('dissolve_frames', 6)} frames): set dissolve_frames to 0 unless the user asked for them (R0)")
    wc = world_checks(W) + arc_checks(W, B) + solo_checks(P, B)
    for msg in wc:
        print('  WORLD', msg)
    open(os.path.join(bdir, 'world_checks.txt'), 'w').write('\n'.join(wc) + '\n')
    path = os.path.join(bdir, 'plan_board.json')
    json.dump(P, open(path, 'w'), indent=1)
    return path, P, B, W


# ------------------------------------------------------------------ stills
def render_boards(path, P, B, panels, jobs, pct=30, samples=8, out=None):
    bdir = os.path.dirname(path)
    if P.get('face_style') == 'seeded' or any(c.get('face_style') == 'seeded' for c in P.get('cast', {}).values()):
        subprocess.run([sys.executable, '-I', os.path.join(HERE, 'seeded_heads.py'), path], check=True)   # opt-in generated heads
    logs = os.path.join(out or os.path.join(bdir, 'renders'), 'logs'); os.makedirs(logs, exist_ok=True)
    want = {}
    for b in B['beats']:
        if panels and b['n'] not in panels:
            continue
        want.setdefault(b['take'], set()).add(round(b['t_board'], 2))
    queue = [(tid, sorted(ts)) for tid, ts in want.items()]
    running, t0 = [], time.time()
    while queue or running:
        while queue and len(running) < jobs:
            tid, ts = queue.pop(0)
            log = open(os.path.join(logs, f'{tid}_board.log'), 'w')
            cmd = [BLENDER, '-b', '--factory-startup', '-P', os.path.join(HERE, 'build.py'), '--', path, '--take', tid,
                   '--still', *map(str, ts), '--pct', str(pct), '--samples', str(samples)] + (['--out', out] if out else [])
            running.append((tid, subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT), log))
        time.sleep(0.5)
        for r in running[:]:
            if r[1].poll() is not None:
                r[2].close(); running.remove(r)
                txt = open(r[2].name).read()
                n_sb = txt.count('Shadow buffer full')   # shadows dropped = frame-to-frame flicker: budget blown
                if n_sb:
                    print(f'  FAIL {r[0]}: shadow budget exceeded ({n_sb} "Shadow buffer full"): lower shadow_resolution_scale or shadow-casting lights')
                bad = [l for l in txt.splitlines() if 'Shadow buffer full' not in l and (l.startswith(('FX FAILED', '[check]', '[swing]')) or 'Error' in l) and not l.endswith('OK')]
                print(f'  {r[0]}: exit {r[1].returncode}', *bad[:6], sep='\n    ')
    print(f'boards rendered in {time.time() - t0:.0f}s')


# ------------------------------------------------------------------ pages
def _font(size, bold=False):
    from PIL import ImageFont
    for f in (['Arial Black.ttf', 'Arial Bold.ttf'] if bold else ['Arial.ttf', 'Arial Unicode.ttf']):
        p = os.path.join(FONT_DIR, f)
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def _wrap(d, text, font, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        s = (cur + ' ' + w).strip()
        if d.textlength(s, font=font) <= width:
            cur = s
        else:
            lines.append(cur); cur = w
    if cur:
        lines.append(cur)
    return lines


def _sidecar(bdir, b):
    p = os.path.join(bdir, 'renders', 'stills', f'{b["take"]}_{b["t_board"]:06.2f}')
    s = json.load(open(p + '.json')) if os.path.exists(p + '.json') else None
    return p + '.png', s


def compose(vdir, P, B, per_page=12, cols=4):
    from PIL import Image, ImageDraw
    bdir = os.path.join(vdir, 'board')
    W, H, TXT, M = 324, 576, 250, 18
    if P.get('format') == '16:9':                 # landscape panels: 3 columns of 16:9 stills
        W, H, cols = 560, 315, 3
    fN, fL, fP, fS = _font(30, True), _font(19, True), _font(16), _font(14)
    beats = B['beats']
    pages, report = [], []
    for pg in range(0, len(beats), per_page):
        chunk = beats[pg:pg + per_page]
        rows = (len(chunk) + cols - 1) // cols
        S = Image.new('RGB', (cols * (W + M) + M, 70 + rows * (H + TXT + M) + M), '#f4f1ea')
        d = ImageDraw.Draw(S)
        d.text((M, 18), f'{P.get("title", P.get("slug"))}: storyboard {pg // per_page + 1}/{(len(beats) + per_page - 1) // per_page}'
               '  —  reply with panel numbers + a short note for any wrong panel', font=_font(22, True), fill='#1a1a1f')
        for i, b in enumerate(chunk):
            x = M + (i % cols) * (W + M)
            y = 70 + (i // cols) * (H + TXT + M)
            png, side = _sidecar(bdir, b)
            if os.path.exists(png):
                S.paste(Image.open(png).convert('RGB').resize((W, H)), (x, y))
            else:
                d.rectangle([x, y, x + W, y + H], fill='#cccccc'); d.text((x + 20, y + H // 2), 'no still', font=fL, fill='black')
            fails = [r for r in (side or {}).get('results', []) if not r['ok']]
            col = '#d23a2a' if fails else '#1f8a4c'
            d.rectangle([x, y, x + 64, y + 46], fill=col)
            d.text((x + 8, y + 5), str(b['n']), font=fN, fill='white')
            d.text((x + 72, y + 8), f'{b["t0"]:.1f}–{b["t1"]:.1f}s  {b["take"]}', font=fS, fill='white', stroke_width=2, stroke_fill='black')
            ty = y + H + 6
            for ln in _wrap(d, f'“{b["line"]}”', fL, W)[:4]:
                d.text((x, ty), ln, font=fL, fill='#1a1a1f'); ty += 23
            ty += 3
            for ln in _wrap(d, b['point'], fP, W)[:4]:
                d.text((x, ty), ln, font=fP, fill='#4a4a55'); ty += 19
            ty += 3
            tags = ' '.join(b.get('rules', []))
            chk = 'checks: ' + ('—' if side is None else ('all OK' if not fails else '; '.join(f'{r["name"]}: {r.get("why", "fail")}' for r in fails)))
            for ln in _wrap(d, (tags + '  ' if tags else '') + chk, fS, W)[:3]:
                d.text((x, ty), ln, font=fS, fill=col); ty += 17
            report.append(f'{b["n"]:>2} {b["take"]} t={b["t_board"]:.2f} ' + ('NO STILL' if side is None else ('OK' if not fails else
                          'FAIL ' + '; '.join(f'{r["kind"]} {r["name"]}: {r.get("why", "")}' for r in fails))))
        p = os.path.join(bdir, f'storyboard_p{pg // per_page + 1}.jpg')
        S.save(p, quality=86)
        pages.append(p)
        print('page', p, f'{os.path.getsize(p) / 1e6:.1f} MB')
    open(os.path.join(bdir, 'checks.txt'), 'w').write('\n'.join(report) + '\n')
    print('\n'.join(report))
    return pages


# ------------------------------------------------------------------ world map
def draw_map(vdir, B=None, size=1400):
    from PIL import Image, ImageDraw
    W = json.load(open(os.path.join(vdir, 'world.json')))
    bdir = os.path.join(vdir, 'board'); os.makedirs(bdir, exist_ok=True)
    x0, x1, y0, y1 = W.get('map_extent', [-40, 40, -60, 40])
    sx = size / (x1 - x0)
    Hh = int((y1 - y0) * sx)
    S = Image.new('RGB', (size, Hh + 160), '#bfe0ea')
    d = ImageDraw.Draw(S)
    f, fb, fs = _font(18), _font(20, True), _font(14)

    def P(x, y):
        return ((x - x0) * sx, (y1 - y) * sx)

    for gx in range(int(x0) // 10 * 10, int(x1) + 1, 10):
        d.line([P(gx, y0), P(gx, y1)], fill='#a9d0dc')
    for gy in range(int(y0) // 10 * 10, int(y1) + 1, 10):
        d.line([P(x0, gy), P(x1, gy)], fill='#a9d0dc')
        d.text((4, P(0, gy)[1] - 16), f'{gy} m', font=fs, fill='#5a8a9a')

    def ship(at, heading, col, label, ghost=False):
        hl, hw = 9.0, 2.75
        pts = [(0, hl + 1.5), (hw * 0.8, hl - 2), (hw, 0), (hw * 0.85, -hl), (-hw * 0.85, -hl), (-hw, 0), (-hw * 0.8, hl - 2)]
        a = math.radians(heading)
        out = [P(at[0] + px * math.cos(a) - py * math.sin(a), at[1] + px * math.sin(a) + py * math.cos(a)) for px, py in pts]
        d.polygon(out, fill=None if ghost else col, outline=col, width=3)
        bx, by = P(at[0] - (hl + 5) * math.sin(a), at[1] + (hl + 5) * math.cos(a))
        cx, cy = P(*at)
        d.line([(cx, cy), (bx, by)], fill=col, width=2)
        d.text((cx + hw * sx + 6, cy - 10), label, font=fs if ghost else fb, fill=col)

    for ob in W.get('objects', []):
        col = ob.get('map_color', '#333')
        if ob['use'] == 'ship':
            keys = sorted(ob.get('keys', []), key=lambda k: k['t']) or [{'t': ob.get('from_t', 0)}]
            prev = None
            for i, k in enumerate(keys):
                at = k.get('at', ob.get('at', [0, 0]))
                last = i == len(keys) - 1
                tr = f'{k["t"]:.0f}s' + (f'–{keys[i + 1]["t"]:.0f}s' if not last else '+')
                ship(at, k.get('heading', ob.get('heading', 0)), col, f'{ob.get("label", ob["id"])} {tr}', ghost=len(keys) > 1 and not last)
                if prev:
                    d.line([P(*prev), P(*at)], fill=col, width=2)
                prev = at
        elif ob['use'] in ('slick', 'giant_wave'):
            for k in (ob.get('keys') or [ob]):
                at = k.get('at', ob.get('at'))
                if at is None:
                    continue
                cx, cy = P(*at)
                if ob['use'] == 'slick':
                    r = k.get('r', ob.get('r', 8)) * sx
                    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline='#b38a12', width=3)
                else:
                    w = ob.get('width', 60) * sx / 2
                    d.line([(cx - w, cy), (cx + w, cy)], fill='#1d4f8a', width=6)
                d.text((cx + 8, cy + 6), ob.get('label', ob['use']) + (f' {k["t"]:.0f}s' if 't' in k else ''), font=fs, fill='#1d4f8a')
        elif ob.get('map_rect'):          # buildings / zones: [x0, x1, y0, y1] footprint + label
            rx0, rx1, ry0, ry1 = ob['map_rect']
            (ax, ay), (bx, by) = P(rx0, ry1), P(rx1, ry0)
            d.rectangle([ax, ay, bx, by], outline=col, width=4)
            d.text((ax + 6, ay + 6), ob.get('label', ob.get('id', ob['use'])), font=fb, fill=col)
    for z in W.get('map_zones', []):        # extra labelled rectangles that are not set items (street, sea)
        rx0, rx1, ry0, ry1 = z['rect']
        (ax, ay), (bx, by) = P(rx0, ry1), P(rx1, ry0)
        d.rectangle([ax, ay, bx, by], outline=z.get('color', '#777'), width=2)
        d.text((ax + 6, by - 24), z['label'], font=fs, fill=z.get('color', '#777'))
    wind = W.get('wind')
    if wind:     # from_deg: compass bearing the wind blows FROM (0 = +Y/ahead, 90 = +X/starboard)
        a = math.radians(wind['from_deg'])
        cx, cy = size - 150, 120
        dx, dy = math.sin(a), -math.cos(a)
        d.line([(cx + dx * 70, cy + dy * 70), (cx - dx * 70, cy - dy * 70)], fill='#222', width=5)
        hx, hy = cx - dx * 70, cy - dy * 70
        d.polygon([(hx, hy), (hx + dx * 22 - dy * 12, hy + dy * 22 + dx * 12), (hx + dx * 22 + dy * 12, hy + dy * 22 - dx * 12)], fill='#222')
        d.text((cx - 90, cy + 80), wind.get('label', 'wind'), font=f, fill='#222')
    # board cameras (from still sidecars)
    if B:
        for b in B['beats']:
            png, side = _sidecar(bdir, b)
            if not side or b.get('map') is False:
                continue
            (cx, cy, cz), (fx, fy, fz) = side['cam']['loc'], side['cam']['dir']
            if not (x0 <= cx <= x1 and y0 <= cy <= y1):
                continue
            px, py = P(cx, cy)
            n = math.hypot(fx, fy) or 1
            d.line([(px, py), (px + fx / n * 34, py - fy / n * 34)], fill='#c0392b', width=3)
            d.ellipse([px - 11, py - 11, px + 11, py + 11], fill='#c0392b')
            d.text((px - 7 if b['n'] < 10 else px - 10, py - 9), str(b['n']), font=fs, fill='white')
    ty = Hh + 10
    d.text((14, ty), 'World map (top-down, metres; +Y = ahead). Red dots = storyboard cameras (panel no.) with view direction.', font=f, fill='#111')
    for c in W.get('conventions', [])[:5]:
        ty += 26
        d.text((14, ty), '• ' + c, font=f, fill='#111')
    p = os.path.join(bdir, 'world_map.png')
    S.save(p)
    print('map', p)
    return p


# ------------------------------------------------------------------ misc
def list_words(vdir):
    sys.path.insert(0, HERE)
    P = json.load(open(os.path.join(vdir, 'board_plan.json' if os.path.exists(os.path.join(vdir, 'board_plan.json')) else 'plan.json')))
    d = json.load(open(os.path.join(vdir, P.get('words', 'words.json'))))
    words = []
    for seg in d['transcription'] if isinstance(d, dict) else []:
        for tok in seg.get('tokens', []):
            t = tok['text']
            if t.startswith('[_') or not t.strip():
                continue
            s, e = tok['offsets']['from'] / 1000, tok['offsets']['to'] / 1000
            if words and not t.startswith(' '):
                words[-1][1] = e; words[-1][2] += t
            else:
                words.append([s, e, t.strip()])
    if isinstance(d, list):
        words = d
    print(' '.join(f'{w}@{s:.2f}' for s, e, w in words))


def scan(vdir, plan_name, step, jobs, only=None):
    """Previs gate: run the checks every `step` s through every take of the plan; group runs of failures.
    `only` (set of take ids, from --takes) rebuilds just those takes; the report still merges every take's last result.
    Run a full scan once after changing a check (to catch false alarms elsewhere) and before signing off the gate."""
    plan = os.path.join(vdir, plan_name)
    P = json.load(open(plan))
    sdir = os.path.join(os.path.dirname(plan), 'renders', 'scan'); os.makedirs(sdir, exist_ok=True)
    ids = [t['id'] for t in P['takes']]
    if only:
        bad = only - set(ids)
        if bad:
            sys.exit(f'scan: unknown take(s) {sorted(bad)}; plan has {ids}')
    queue, running = [i for i in ids if not only or i in only], []
    while queue or running:
        while queue and len(running) < jobs:
            tid = queue.pop(0)
            log = open(os.path.join(sdir, f'{tid}.log'), 'w')
            cmd = [BLENDER, '-b', '--factory-startup', '-P', os.path.join(HERE, 'build.py'), '--', plan, '--take', tid, '--scan', str(step)]
            running.append((tid, subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT), log))
        time.sleep(0.5)
        for r in running[:]:
            if r[1].poll() is not None:
                r[2].close(); running.remove(r)
    lines = []
    for T in P['takes']:
        p = os.path.join(sdir, f'{T["id"]}.json')
        if not os.path.exists(p):
            lines.append(f'{T["id"]}: SCAN FAILED (see {T["id"]}.log)'); continue
        runs = {}
        for i in json.load(open(p)):
            key = (i['kind'], i['name'], i['why'])
            runs.setdefault(key, []).append(i['t'])
        for (kind, name, why), ts in sorted(runs.items(), key=lambda kv: kv[1][0]):
            if why == 'out of frame' and len(ts) < 3:      # brief exits during whips/flies are normal
                continue
            lines.append(f'{T["id"]} {min(ts):6.2f}-{max(ts):6.2f}s ({len(ts)} samples) {kind} {name}: {why}')
    rep = os.path.join(sdir, 'scan.txt')
    open(rep, 'w').write('\n'.join(lines) + '\n')
    print('\n'.join(lines) or 'scan: no issues')
    print('report', rep)


def look_check(vdir, panels, jobs):
    """STYLE_BIBLE 5 richness check [auto]: final-quality stills (100 %, the locked 8 spp preset, the real grade) of the board panels ->
    board/renders/final/, measured with engine/look_metrics.py against the bible's targets -> board/look_checks.txt."""
    path, P, B, W = compile_plan(vdir)
    out = os.path.join(vdir, 'board', 'renders', 'final')
    os.makedirs(out, exist_ok=True)
    render_boards(path, P, B, panels, jobs, pct=100, samples=8, out=out)
    sys.path.insert(0, HERE)
    import look_metrics as lm

    rows = []
    for b in B['beats']:
        if panels and b['n'] not in panels:
            continue
        p = os.path.join(out, f'{b["take"]}_{b["t_board"]:06.2f}.png')
        if os.path.exists(p):
            side = json.load(open(p[:-4] + '.json')) if os.path.exists(p[:-4] + '.json') else {}
            rows.append((b['n'], p, bool(side.get('interior')), lm.metrics(p)))
    lines = lm.judge(rows)
    open(os.path.join(vdir, 'board', 'look_checks.txt'), 'w').write('\n'.join(lines) + '\n')
    print('\n'.join(lines))


def promote(vdir):
    src = os.path.join(vdir, 'board', 'plan_board.json')
    P = json.load(open(src))
    for k in ('words', 'audio', 'caption_script'):
        if isinstance(P.get(k), str) and P[k].startswith('../'):
            P[k] = P[k][3:]
    for T in P['takes']:
        T.pop('checks', None)
    dst = os.path.join(vdir, 'plan.json')
    if os.path.exists(dst):
        n = 1
        while os.path.exists(os.path.join(vdir, f'plan_v{n}.json')):
            n += 1
        os.rename(dst, os.path.join(vdir, f'plan_v{n}.json'))
        print('backed up old plan ->', f'plan_v{n}.json')
    json.dump(P, open(dst, 'w'), indent=1)
    print('wrote', dst)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('vdir')
    ap.add_argument('cmd', choices=['words', 'map', 'board', 'pages', 'promote', 'scan', 'look'])
    ap.add_argument('--plan', default='plan.json')
    ap.add_argument('--step', type=float, default=0.25)
    ap.add_argument('--panels', default=None)
    ap.add_argument('--jobs', type=int, default=3)
    ap.add_argument('--takes', default=None, help='scan only: comma-separated take ids to rebuild (e.g. T04,T06); others keep their last result')
    a = ap.parse_args()
    vdir = os.path.abspath(a.vdir)
    if a.cmd == 'words':
        return list_words(vdir)
    if a.cmd == 'promote':
        return promote(vdir)
    if a.cmd == 'scan':
        return scan(vdir, a.plan, a.step, a.jobs, set(a.takes.split(',')) if a.takes else None)
    if a.cmd == 'look':
        return look_check(vdir, {int(x) for x in a.panels.split(',')} if a.panels else None, a.jobs)
    if a.cmd == 'map':
        B = json.load(open(os.path.join(vdir, 'beats.json'))) if os.path.exists(os.path.join(vdir, 'beats.json')) else None
        return draw_map(vdir, B)
    path, P, B, W = compile_plan(vdir)
    if a.cmd == 'board':
        panels = {int(x) for x in a.panels.split(',')} if a.panels else None
        render_boards(path, P, B, panels, a.jobs)
    compose(vdir, P, B)
    draw_map(vdir, B)


if __name__ == '__main__':
    main()
