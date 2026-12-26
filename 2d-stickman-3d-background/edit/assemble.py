# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Assemble rendered camera takes + audio + captions into a finished 1080x1920 30 fps short.

Usage:  .venv/bin/python -I assemble.py EDIT.json

EDIT.json (paths are relative to the JSON file's folder unless absolute):
{
  "t0": 14.6, "t1": 22.4,              // output range on the timeline (absolute seconds)
  "dissolve_frames": 6,                 // default join length (4-8); 0 = hard cut
  "takes": [
    {"frames_dir": "../renders/pilot_c4/T1", "t_start": 14.6, "t_end": 17.6},
    {"frames_dir": "../renders/pilot_c4/T2", "t_start": 17.2, "t_end": 20.4, "dissolve_frames": 8},
    {"video": "some_take.mp4", "video_t0": 0.0, "t_start": 20.0, "t_end": 22.4}
  ],
  "audio": {"path": "vo.mp3", "offset": 0.0},   // timeline_t = audio_t + offset
  "captions": {"words": "words.json", "script": "transcript.txt",
               "sync": -0.08, "offset": 0.0},
  //  or {"captions_json": "captions.json"}  or  {"dir": "out/captions"}  or null
  "lufs": -14, "true_peak": -2,
  "out": "out/pilot.mp4"
}

Takes: frames_dir holds ####.png named by ABSOLUTE timeline frame (frame = round(t*30)).
"video" takes are decoded to a temp frame folder first; video_t0 = time inside the video file
of the take's first frame (t_start). A take's frames are used from t_start to t_end.
Joins: consecutive takes are dissolved over N frames centred on the middle of their overlap
[next.t_start, prev.t_end]; if the overlap is shorter than N the dissolve is shortened, if there is
no overlap it becomes a hard cut at next.t_start (a warning is printed in both cases).
"""
import json, os, subprocess, sys, tempfile, shutil
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import captions as C

FPS, W, H = 30, 1080, 1920
FFMPEG = os.environ.get('FFMPEG') or __import__('shutil').which('ffmpeg') or 'ffmpeg'


def rel(base, p):
    return p if p is None or os.path.isabs(p) else os.path.normpath(os.path.join(base, p))


def frame_of(t):
    return int(round(t * FPS))


class Take:
    def __init__(self, d, base, tmp):
        self.t_start, self.t_end = float(d['t_start']), float(d['t_end'])
        self.f_start, self.f_end = frame_of(self.t_start), frame_of(self.t_end)  # [f_start, f_end)
        self.dissolve = d.get('dissolve_frames')
        self.white = int(d.get('white_frames') or 0)    # join "white": dip to white over n frames each side of the cut
        if 'frames_dir' in d:
            self.dir = rel(base, d['frames_dir'])
        else:
            src = rel(base, d['video'])
            self.dir = tempfile.mkdtemp(prefix='take_', dir=tmp)
            vt0 = float(d.get('video_t0', 0.0))
            subprocess.run([FFMPEG, '-v', 'error', '-y', '-ss', f'{vt0:.4f}', '-i', src, '-map', '0:v:0',
                            '-frames:v', str(self.f_end - self.f_start), '-vf', f'fps={FPS},scale={W}:{H}',
                            '-start_number', str(self.f_start), os.path.join(self.dir, '%04d.png')], check=True)
        avail = sorted(int(f[:-4]) for f in os.listdir(self.dir) if f[:-4].isdigit() and f.endswith('.png'))
        if not avail:
            raise SystemExit(f'no ####.png frames in {self.dir}')
        self.avail = np.array(avail)
        self.name = os.path.basename(d.get('frames_dir', d.get('video', '')).rstrip('/'))
        self.warned = False

    def load(self, f):
        p = os.path.join(self.dir, f'{f:04d}.png')
        if not os.path.exists(p):
            near = int(self.avail[np.abs(self.avail - f).argmin()])
            if not self.warned:
                print(f'  WARNING take {self.name}: frame {f:04d} missing, holding nearest ({near:04d}); '
                      f'available {self.avail[0]:04d}..{self.avail[-1]:04d}')
                self.warned = True
            p = os.path.join(self.dir, f'{near:04d}.png')
        im = Image.open(p).convert('RGB')
        if im.size != (W, H):
            im = im.resize((W, H), Image.LANCZOS)
        return np.asarray(im, dtype=np.float32)


def plan_joins(takes, default_n):
    """For each join i (takes[i] -> takes[i+1]) return (first_frame, n). Frame k of the dissolve
    (k=0..n-1, at first_frame+k) shows the next take with weight (k+0.5)/n."""
    joins = []
    for a, b in zip(takes, takes[1:]):
        n = b.dissolve if b.dissolve is not None else default_n
        ov0, ov1 = b.f_start, a.f_end           # frames both takes cover: [ov0, ov1)
        b.cut = int(round((ov0 + ov1) / 2)) if ov1 > ov0 else b.f_start   # the real take boundary (pads are pre/post-roll)
        if n <= 0 or ov1 <= ov0:
            if n > 0:
                print(f'  WARNING no overlap between {a.name} (ends {a.t_end}) and {b.name} '
                      f'(starts {b.t_start}): hard cut at frame {b.f_start}')
            joins.append((b.cut, 0))           # a hard cut lands on the boundary, not at the start of B's pre-roll
            continue
        if ov1 - ov0 < n:
            print(f'  WARNING overlap {a.name}->{b.name} is {ov1 - ov0} frames < {n}: dissolve shortened')
            n = ov1 - ov0
        mid = (ov0 + ov1) / 2
        first = int(round(mid - n / 2))
        joins.append((first, n))
    return joins


def white_at(f, takes):
    """0..1 white veil at timeline frame f from "white" joins (eased ramp in before the cut, out after it)."""
    w = 0.0
    for b in takes:
        n, s = b.white, getattr(b, 'cut', b.f_start)
        if n and s - n <= f < s:
            x = (f - (s - n) + 1) / n
        elif n and s <= f < s + n:
            x = 1 - (f - s) / n
        else:
            continue
        w = max(w, x * x * (3 - 2 * x))
    return w


def weights_at(f, takes, joins):
    """[(take, weight)] for timeline frame f."""
    # which take segment owns f (between joins)
    idx = 0
    for i, (first, n) in enumerate(joins):
        if f >= first + n:
            idx = i + 1
    if idx < len(joins):
        first, n = joins[idx]
        if n and first <= f < first + n:
            w = (f - first + 0.5) / n
            return [(takes[idx], 1 - w), (takes[idx + 1], w)]
    return [(takes[idx], 1.0)]


def mix_sfx(raw, sfx, base, t0, tmp):
    """Mix SFX cues [{"t": timeline_s, "file": path, "gain_db": -8, "ss": skip_s, "dur": s, "fade_in": s, "fade_out": s}]
    under the VO (before loudnorm). ss/dur/fades are optional (for long ambience beds)."""
    cues = [c for c in sfx if os.path.exists(rel(base, c['file']))]
    for c in sfx:
        if c not in cues:
            print(f"  WARNING sfx missing: {c['file']}")
    if not cues:
        return raw
    out = os.path.join(tmp, 'audio_sfx.wav')
    cmd = [FFMPEG, '-v', 'error', '-y', '-i', raw]
    flt = []
    for i, c in enumerate(cues, 1):
        cmd += ['-i', rel(base, c['file'])]
        d = max(0, int((c['t'] - t0) * 1000))
        ch = f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo"
        if c.get('ss') or c.get('dur'):          # optional: skip into / cut a long bed (ambience, rain loop)
            ch += f",atrim=start={c.get('ss', 0)}" + (f":duration={c['dur']}" if c.get('dur') else '') + ',asetpts=PTS-STARTPTS'
        # every cue fades in (default 3 ms) so no SFX starts on a non-zero sample: a click
        ch += f",afade=t=in:d={c.get('fade_in') or 0.003}"
        if not (c.get('fade_out') and c.get('dur')):
            ch += ",areverse,afade=t=in:d=0.003,areverse"      # and ends on zero (3 ms) when no fade-out is given
        if c.get('fade_out') and c.get('dur'):
            ch += f",afade=t=out:st={max(0, c['dur'] - c['fade_out'])}:d={c['fade_out']}"
        flt.append(ch + f",volume={c.get('gain_db', -8)}dB,adelay={d}:all=1[s{i}]")
    flt.append('[0:a]' + ''.join(f'[s{i}]' for i in range(1, len(cues) + 1)) +
               f'amix=inputs={len(cues) + 1}:duration=first:normalize=0[o]')
    subprocess.run(cmd + ['-filter_complex', ';'.join(flt), '-map', '[o]', '-ar', '48000', out], check=True)
    print(f'  sfx: mixed {len(cues)} cues')
    return out


def audio_track(cfg, base, t0, t1, tmp, lufs, tp, sfx=None):
    dur = t1 - t0
    out = os.path.join(tmp, 'audio.wav')
    if not cfg:
        subprocess.run([FFMPEG, '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
                        '-t', f'{dur:.4f}', out], check=True)
        return out
    src = rel(base, cfg['path'])
    a0 = t0 - float(cfg.get('offset', 0.0))     # time inside the audio file at t0
    pre = max(0.0, -a0)
    stream = cfg.get('stream', '0:a:0')
    raw = os.path.join(tmp, 'audio_raw.wav')
    af = f'adelay={int(pre * 1000)}:all=1,apad,atrim=0:{dur:.4f}' if pre > 0 else f'apad,atrim=0:{dur:.4f}'
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-ss', f'{max(a0, 0):.4f}', '-i', src, '-map', stream,
                    '-t', f'{dur - pre:.4f}', '-af', af, '-ar', '48000', '-ac', '2', raw], check=True)
    if sfx:
        raw = mix_sfx(raw, sfx, base, t0, tmp)
    # two-pass loudnorm
    r = subprocess.run([FFMPEG, '-hide_banner', '-i', raw, '-af',
                        f'loudnorm=I={lufs}:TP={tp}:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True)
    js = r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1]
    m = json.loads(js)
    flt = (f"loudnorm=I={lufs}:TP={tp}:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
           f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', raw, '-af', flt + ',aresample=48000', '-ar', '48000', out],
                   check=True)
    print(f"  audio: {src} from {a0:.3f}s, measured {m['input_i']} LUFS -> target {lufs}")
    return out


def caption_source(cfg, base, t0, t1):
    """Return function frame -> RGBA PIL image or None."""
    if not cfg:
        return lambda f: None
    if 'dir' in cfg:
        d = os.path.join(rel(base, cfg['dir']), 'frames')
        def get(f):
            p = os.path.join(d, f'{f:04d}.png')
            return Image.open(p).convert('RGBA') if os.path.exists(p) else None
        return get
    caps = C.make_captions(rel(base, cfg.get('words')), rel(base, cfg.get('script')),
                           float(cfg.get('offset', 0.0)), float(cfg.get('sync', -0.08)),
                           rel(base, cfg.get('captions_json')), t0, t1)
    style = C.style_for_size(W, H)
    cache = {}
    def get(f):
        c = C.caption_at(caps, f / FPS)
        if c is None:
            return None
        if c['text'] not in cache:
            cache[c['text']] = C.render_caption_rgba(c['text'], style)
        return cache[c['text']]
    for c in caps:
        print(f"  caption {c['start']:7.3f}-{c['end']:7.3f}  {c['text']}")
    return get


def main(path):
    base = os.path.dirname(os.path.abspath(path))
    E = json.load(open(path))
    global FPS
    FPS = int(E.get('fps', FPS))
    global W, H
    W, H = E.get('size', (W, H))                    # [1920, 1080] for a 16:9 plan ("format"), else the 9:16 default
    C.set_size(W, H)
    t0, t1 = float(E['t0']), float(E['t1'])
    f0, f1 = frame_of(t0), frame_of(t1)
    out = rel(base, E.get('out', 'out/assembled.mp4'))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    tmp = tempfile.mkdtemp(prefix='assemble_')
    try:
        takes = sorted((Take(d, base, tmp) for d in E['takes']), key=lambda t: t.f_start)
        joins = plan_joins(takes, int(E.get('dissolve_frames', 6)))
        for a, b, (first, n) in zip(takes, takes[1:], joins):
            print(f'  join {a.name} -> {b.name}: frames {first:04d}..{first + n - 1:04d} ({n} frames)'
                  if n else f'  join {a.name} -> {b.name}: hard cut at {first:04d}'
                  + (f' through white ({b.white} frames each side)' if b.white else ''))
        cap = caption_source(E.get('captions'), base, t0, t1)
        audio = audio_track(E.get('audio'), base, t0, t1, tmp, E.get('lufs', -14), E.get('true_peak', -2), E.get('sfx'))
        enc = subprocess.Popen([FFMPEG, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                                '-r', str(FPS), '-i', '-', '-i', audio, '-map', '0:v', '-map', '1:a',
                                *(['-vf', E['grade']] if E.get('grade') else []),
                                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
                                '-profile:v', 'high', '-movflags', '+faststart',
                                '-c:a', 'aac', '-b:a', '192k', '-shortest', out], stdin=subprocess.PIPE)
        for f in range(f0, f1):
            ws = [(tk, w) for tk, w in weights_at(f, takes, joins) if w > 0]
            frame = sum(tk.load(f) * w for tk, w in ws)
            ww = white_at(f, takes)
            if ww > 0:
                frame = frame * (1 - ww) + 255.0 * ww
            img = Image.fromarray(np.clip(frame + 0.5, 0, 255).astype(np.uint8), 'RGB')
            c = cap(f)
            if c is not None:
                img = Image.alpha_composite(img.convert('RGBA'), c).convert('RGB')
            enc.stdin.write(img.tobytes())
        enc.stdin.close()
        if enc.wait() != 0:
            raise SystemExit('ffmpeg encode failed')
        print(f'wrote {out}  ({f1 - f0} frames, {t0}-{t1} s)')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)
    main(sys.argv[1])
