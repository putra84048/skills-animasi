# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Render a transparent kit-style caption layer (1080x1920, 30 fps).

Look: white fill, black outline, soft offset
drop shadow, centred, baseline fixed at y=1377 (ink centre ~70% of height), ascender height 55 px.
One word per caption; short function words are grouped (see group_words) or you give the
grouping explicitly with '|' in a script file.

Usage:
  .venv/bin/python -I captions.py WORDS.json --t0 14.6 --t1 22.4 \
      [--script SCRIPT.txt] [--offset 0] [--sync -0.08] [--out out/captions_pink] [--mov]

  WORDS.json  [[start,end,word],...] or whisper-cli -ojf output.
  --t0/--t1   timeline range to render (absolute seconds on the edit timeline).
  --offset    where the audio sits on the timeline: timeline_t = word_t + offset.
  --sync      caption swap relative to the word start. -0.08 is the house timing when the
              timings come from whisper (whisper onsets run late); try +0.05 for exact TTS
              alignment timestamps.
  --script    text file with the correct casing/punctuation/numbers. Optional '|' marks caption
              breaks; without any '|' the automatic grouping is used.
  --captions-json  skip word timings and render an explicit list [{"text","start","end"}]
              (a JSON list of caption switch times).

Output (in --out): frames/####.png (absolute timeline frame numbers, symlinks to unique/),
unique/*.png, captions.json (the caption list), and captions.mov (ProRes 4444 alpha) with --mov.
"""
import argparse, difflib, json, os, re, subprocess
from dataclasses import dataclass, field
from typing import Optional

from PIL import Image, ImageDraw, ImageFont, ImageFilter

FPS = 30
W, H = 1080, 1920
FFMPEG = os.environ.get('FFMPEG') or __import__('shutil').which('ffmpeg') or 'ffmpeg'
HOME = os.path.expanduser('~')


@dataclass
class CaptionStyle:
    font_path: str = '/System/Library/Fonts/Supplemental/Arial Black.ttf'
    font_index: int = 0
    font_variation: Optional[str] = None
    ascender_px: float = 55.0      # height of 'l' (ascender top to baseline) at 1080 wide
    tracking_px: float = -3.0      # extra space between letters (ref is set tight; -3 matches width)
    baseline_y: float = 1377.0     # ref "thrilled." baseline; ink centre ~ 0.70 * 1920
    fill: tuple = (255, 255, 255, 255)
    fill_bold_px: int = 0          # embolden the fill (stroke the glyph in white)
    outline_px: int = 5
    outline: tuple = (0, 0, 0, 255)
    shadow_dx: int = 4
    shadow_dy: int = 5
    shadow_blur: float = 2.0
    shadow_opacity: float = 0.9
    max_width_px: int = 960        # shrink a long group to fit
    _font_cache: dict = field(default_factory=dict, repr=False)

    def font(self, size=None):
        if size is None:
            size = self.font_size()
        size = int(round(size))
        if size not in self._font_cache:
            f = ImageFont.truetype(self.font_path, size, index=self.font_index)
            if self.font_variation:
                f.set_variation_by_name(self.font_variation)
            self._font_cache[size] = f
        return self._font_cache[size]

    def font_size(self):
        if '_size' not in self._font_cache:
            f = ImageFont.truetype(self.font_path, 200, index=self.font_index)
            if self.font_variation:
                f.set_variation_by_name(self.font_variation)
            l, t, r, b = f.getbbox('l', anchor='ls')
            self._font_cache['_size'] = 200 * self.ascender_px / (b - t)
        return self._font_cache['_size']


def set_size(w, h):
    """Frame format for this process: (1080, 1920) Shorts default, (1920, 1080) long-form."""
    global W, H
    W, H = int(w), int(h)


def style_for_size(w, h, **kw):
    """Caption style for the frame size. 9:16 = the house caption spec; 16:9 = same look scaled for a landscape
    phone view: cap ~4.3 % of frame height, ink centred ~72 % down (INTRO_BEATS 16:9 notes)."""
    if w > h:
        kw = dict(dict(ascender_px=46.0, baseline_y=0.72 * h + 21, outline_px=4, shadow_dx=3, shadow_dy=4,
                       max_width_px=int(0.55 * w)), **kw)
    return CaptionStyle(**kw)


def _text_width(font, text, tracking):
    return sum(font.getlength(c) for c in text) + tracking * (len(text) - 1)


def render_caption_rgba(text, style: CaptionStyle):
    """Return a W x H RGBA image with the caption drawn in the house caption style."""
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if not text:
        return layer
    size = style.font_size()
    font = style.font(size)
    tw = _text_width(font, text, style.tracking_px)
    if tw > style.max_width_px:
        size *= style.max_width_px / tw
        font = style.font(size)
        tw = _text_width(font, text, style.tracking_px)
    scale = size / style.font_size()
    stroke = max(1, int(round(style.outline_px * scale)))
    x = W / 2 - tw / 2
    y = style.baseline_y

    # alpha of the stroked glyphs (outline + fill) and of the fill only
    stroke_a = Image.new('L', (W, H), 0)
    fill_a = Image.new('L', (W, H), 0)
    ds, df = ImageDraw.Draw(stroke_a), ImageDraw.Draw(fill_a)
    cx = x
    for c in text:
        ds.text((cx, y), c, font=font, fill=255, anchor='ls', stroke_width=stroke + style.fill_bold_px, stroke_fill=255)
        df.text((cx, y), c, font=font, fill=255, anchor='ls', stroke_width=style.fill_bold_px, stroke_fill=255)
        cx += font.getlength(c) + style.tracking_px

    # shadow: offset + blurred copy of the stroked shape
    sh = Image.new('L', (W, H), 0)
    sh.paste(stroke_a, (int(round(style.shadow_dx * scale)), int(round(style.shadow_dy * scale))))
    if style.shadow_blur > 0:
        sh = sh.filter(ImageFilter.GaussianBlur(style.shadow_blur * scale))
    sh = sh.point(lambda v: int(v * style.shadow_opacity))
    black = Image.new('RGBA', (W, H), style.outline[:3] + (255,))
    shadow_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    shadow_layer.paste(black, (0, 0), sh)
    outline_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    outline_layer.paste(black, (0, 0), stroke_a)
    fill_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    fill_layer.paste(Image.new('RGBA', (W, H), style.fill), (0, 0), fill_a)
    layer = Image.alpha_composite(layer, shadow_layer)
    layer = Image.alpha_composite(layer, outline_layer)
    layer = Image.alpha_composite(layer, fill_layer)
    return layer


# ---------------------------------------------------------------- words / text

def load_words(path):
    """[[start, end, word], ...] from a clean list or whisper-cli -ojf JSON (tokens merged)."""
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


def norm(w):
    return re.sub(r"[^a-z0-9']", '', w.lower())


def apply_script(words, script_text):
    """Replace word text with the script's spelling; return (words, breaks set or None).
    breaks = indices i where a new caption must start at word i (from '|' markers)."""
    raw = script_text.replace('|', ' | ').split()
    has_bars = '|' in raw
    stoks, bar_before = [], set()
    for t in raw:
        if t == '|':
            bar_before.add(len(stoks))
        else:
            stoks.append(t)
    a = [norm(w) for _, _, w in words]
    b = [norm(t) for t in stoks]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    out = list(words)
    breaks = set()
    matched = 0
    covered = set()
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal' or (tag == 'replace' and i2 - i1 == j2 - j1):
            for k in range(i2 - i1):
                s, e, _ = words[i1 + k]
                out[i1 + k] = (s, e, stoks[j1 + k])
                if j1 + k in bar_before:
                    breaks.add(i1 + k)
                matched += 1
                covered.add(i1 + k)
    print(f'script alignment: {matched}/{len(words)} transcript words matched to script')
    if not has_bars:
        return out, None
    # words the script does not cover keep automatic grouping
    return out, {'breaks': breaks, 'covered': covered}


ARTICLES = {'a', 'an', 'the', 'every', 'each', 'his', 'her', 'their', 'my', 'your', 'our', 'its',
            'this', 'these', 'those', 'some', 'no'}
FWD_SHORT = {'he', 'she', 'they', 'we', 'i', 'you', 'at', 'to', 'of', 'on', 'into', 'for', 'by',
             'from', 'in', 'as', 'is'}
BACK_PARTICLES = {'in', 'out', 'up', 'down', 'off', 'on'}
BACK_OBJECTS = {'them', 'him', 'me', 'us', 'it'}


def group_words(words, breaks=None, min_dur=0.12, max_words=3, max_chars=16):
    """Return list of groups, each a list of word indices.
    breaks: None (automatic) or {'breaks': set, 'covered': set} from apply_script ('|' markers)."""
    if breaks is not None:
        groups, run = [], []
        def flush_run():
            if run:
                sub = group_words([words[k] for k in run], None, min_dur, max_words, max_chars)
                groups.extend([[run[k] for k in g] for g in sub])
                run.clear()
        for i in range(len(words)):
            if i not in breaks['covered']:
                run.append(i)
                continue
            flush_run()
            if i in breaks['breaks'] or not groups or groups[-1][-1] != i - 1 or (i - 1) not in breaks['covered']:
                groups.append([i])
            else:
                groups[-1].append(i)
        flush_run()
        return groups

    def ends_punct(w):
        return bool(re.search(r'[.,!?;:]$', w))

    groups, pending = [], []
    for i, (s, e, w) in enumerate(words):
        n = norm(w)
        dur = e - s
        cur = pending + [i]
        # backward merge of a short particle / object pronoun into the previous group
        if not pending and groups and (
                (n in BACK_PARTICLES and dur < 0.15) or (n in BACK_OBJECTS and dur < 0.35)):
            prev = groups[-1]
            ptxt = ' '.join(words[k][2] for k in prev)
            if len(prev) < max_words and not ends_punct(ptxt) and len(ptxt) + 1 + len(w) <= max_chars:
                prev.append(i)
                continue
        forward = (not ends_punct(w)) and (
            n in ARTICLES or (n in FWD_SHORT and dur < 0.2) or dur < min_dur)
        txt = ' '.join(words[k][2] for k in cur)
        if forward and len(cur) < max_words and len(txt) < max_chars and i + 1 < len(words):
            pending = cur
            continue
        groups.append(cur)
        pending = []
    if pending:
        groups.append(pending)
    return groups


def build_captions(words, groups, offset=0.0, sync=-0.08, tail=0.4):
    caps = []
    for gi, g in enumerate(groups):
        start = words[g[0]][0] + offset + sync
        end_word = words[g[-1]][1] + offset
        caps.append({'text': ' '.join(words[k][2] for k in g), 'start': round(start, 3),
                     'word_end': round(end_word, 3)})
    for k, c in enumerate(caps):
        c['end'] = caps[k + 1]['start'] if k + 1 < len(caps) else round(c['word_end'] + tail, 3)
    return caps


def caption_at(caps, t):
    for c in caps:
        if c['start'] <= t < c['end']:
            return c
    return None


def render_layer(caps, t0, t1, outdir, style=None, mov=False):
    style = style or CaptionStyle()
    uniq_dir = os.path.join(outdir, 'unique')
    fr_dir = os.path.join(outdir, 'frames')
    for d in (uniq_dir, fr_dir):
        os.makedirs(d, exist_ok=True)
        for f in os.listdir(d):
            os.remove(os.path.join(d, f))
    blank = os.path.join(uniq_dir, 'blank.png')
    Image.new('RGBA', (W, H), (0, 0, 0, 0)).save(blank)
    rendered = {}
    f0, f1 = round(t0 * FPS), round(t1 * FPS)
    for f in range(f0, f1):
        c = caption_at(caps, f / FPS)
        if c is None:
            src = blank
        else:
            key = caps.index(c)
            if key not in rendered:
                p = os.path.join(uniq_dir, f'cap{key:03d}.png')
                render_caption_rgba(c['text'], style).save(p)
                rendered[key] = p
            src = rendered[key]
        os.symlink(os.path.relpath(src, fr_dir), os.path.join(fr_dir, f'{f:04d}.png'))
    json.dump({'t0': t0, 't1': t1, 'fps': FPS, 'first_frame': f0, 'captions': caps},
              open(os.path.join(outdir, 'captions.json'), 'w'), indent=1)
    if mov:
        subprocess.run([FFMPEG, '-v', 'error', '-y', '-framerate', str(FPS), '-start_number', str(f0),
                        '-i', os.path.join(fr_dir, '%04d.png'), '-c:v', 'prores_ks', '-profile:v', '4444',
                        '-pix_fmt', 'yuva444p10le', os.path.join(outdir, 'captions.mov')], check=True)
    return f0, f1


def make_captions(words_path=None, script=None, offset=0.0, sync=-0.08, captions_json=None, t0=None, t1=None):
    """Caption list from word timings (+ optional script), or from a hand-made caption JSON
    ({"captions":[{"text","start","end"},...]} or a bare list; times are timeline seconds, offset added)."""
    if captions_json:
        d = json.load(open(captions_json))
        caps = d['captions'] if isinstance(d, dict) else d
        caps = [dict(c, start=c['start'] + offset, end=c['end'] + offset) for c in caps]
    else:
        words = load_words(words_path)
        breaks = None
        if script:
            words, breaks = apply_script(words, open(script).read())
        caps = build_captions(words, group_words(words, breaks), offset, sync)
    if t0 is not None:
        caps = [c for c in caps if c['end'] > t0 and c['start'] < t1]
    return caps


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('words', nargs='?', help='word timing JSON (omit when using --captions-json)')
    ap.add_argument('--t0', type=float, required=True)
    ap.add_argument('--t1', type=float, required=True)
    ap.add_argument('--offset', type=float, default=0.0)
    ap.add_argument('--sync', type=float, default=-0.08)
    ap.add_argument('--script')
    ap.add_argument('--captions-json', help='explicit caption list instead of word timings')
    ap.add_argument('--out', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'captions'))
    ap.add_argument('--mov', action='store_true')
    ap.add_argument('--font', help='override font path')
    a = ap.parse_args()
    caps = make_captions(a.words, a.script, a.offset, a.sync, a.captions_json, a.t0, a.t1)
    for c in caps:
        print(f"{c['start']:7.3f}-{c['end']:7.3f}  {c['text']}")
    style = CaptionStyle(font_path=a.font) if a.font else CaptionStyle()
    f0, f1 = render_layer(caps, a.t0, a.t1, a.out, style, a.mov)
    print(f'wrote frames {f0:04d}..{f1 - 1:04d} to {a.out}')


if __name__ == '__main__':
    main()
