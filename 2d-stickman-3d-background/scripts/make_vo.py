# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Voiceover: one TTS take per line -> trimmed, sped up, loudness-matched, stitched with zero pauses -> vo.mp3 + words.json.

    .venv/bin/python -I scripts/make_vo.py videos/<slug>            # uses videos/<slug>/vo_lines.json
    .venv/bin/python -I scripts/make_vo.py videos/<slug> --redo 3,7  # fetch lines 3 and 7 again

vo_lines.json, one entry per spoken line in order:
    [{"role": "narrator", "text": "[excited] She slashed every loaf before it went in the oven."},
     {"role": "rival", "text": "[smug] Bread doesn't need a haircut."}]

Voices come from voices.json at the kit root: {"model": "...", "voices": {"narrator": "<voice id>", "rival": "..."}}.
Takes are fetched from ElevenLabs text-to-speech with the API key in the ELEVENLABS_API_KEY environment variable and
cached as videos/<slug>/vo_takes/NN_<role>.mp3. To use any other TTS, put your own files there with those names and the
script skips the fetch.

Processing (the house voice recipe):
  * trim leading/trailing silence below -45 dB (keeps 0.12 s of tail);
  * narration x1.2 speed, character lines x1.08 (voices.json "speed" overrides per role);
  * every line gain-matched to the narration's loudness (within 1 LU), stitched with zero pauses;
  * the master normalised to -14 LUFS integrated, true peak -2 dBTP -> vo.mp3;
  * whisper-cli (if on PATH, model in WHISPER_MODEL or ~/.cache/whisper-models/ggml-large-v3-turbo-q5_0.bin) writes
    words.json with word timings; transcript.txt gets the plain text for caption casing.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FF = os.environ.get('FFMPEG', 'ffmpeg')
SPEED = {'narrator': 1.2}
CHAR_SPEED = 1.08


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, capture_output=True, text=True, **kw)


def fetch(text, voice, model, out):
    key = os.environ.get('ELEVENLABS_API_KEY')
    if not key:
        sys.exit(f'missing {out}: set ELEVENLABS_API_KEY, or put your own take at that path')
    req = urllib.request.Request(
        f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128',
        data=json.dumps({'text': text, 'model_id': model}).encode(),
        headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
    with urllib.request.urlopen(req) as r, open(out, 'wb') as fh:
        fh.write(r.read())


def loudness(path):
    r = subprocess.run([FF, '-hide_banner', '-i', path, '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True)
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)
    return float(m[-1]) if m else -23.0


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    vdir = os.path.abspath(sys.argv[1])
    redo = set()
    if '--redo' in sys.argv:
        redo = {int(x) for x in sys.argv[sys.argv.index('--redo') + 1].split(',')}
    lines = json.load(open(os.path.join(vdir, 'vo_lines.json')))
    cfg = json.load(open(os.path.join(ROOT, 'voices.json')))
    takes = os.path.join(vdir, 'vo_takes')
    work = os.path.join(takes, 'work')
    os.makedirs(work, exist_ok=True)
    proc = []
    for i, ln in enumerate(lines, 1):
        role = ln['role']
        raw = os.path.join(takes, f'{i:02d}_{role}.mp3')
        if not os.path.exists(raw) or i in redo:
            voice = cfg.get('voices', {}).get(role)
            if not voice:
                sys.exit(f'voices.json has no voice id for role "{role}"')
            print(f'  fetch {i:02d} {role}: {ln["text"][:50]}')
            fetch(ln['text'], voice, cfg.get('model', 'eleven_v3'), raw)
        sp = float(cfg.get('speed', {}).get(role, SPEED.get(role, CHAR_SPEED)))
        out = os.path.join(work, f'{i:02d}.wav')
        af = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,'
              'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,'
              f'atempo={sp:.3f}')
        run([FF, '-v', 'error', '-y', '-i', raw, '-af', af, '-ar', '48000', '-ac', '1', out])
        proc.append((role, out))
    ref = next((loudness(p) for r, p in proc if r == 'narrator'), loudness(proc[0][1]))
    listf = os.path.join(work, 'list.txt')
    with open(listf, 'w') as fh:
        for i, (role, p) in enumerate(proc, 1):
            g = ref - loudness(p)
            gp = os.path.join(work, f'{i:02d}_g.wav')
            run([FF, '-v', 'error', '-y', '-i', p, '-af', f'volume={g:.2f}dB', gp])
            fh.write(f"file '{gp}'\n")
    joined = os.path.join(work, 'joined.wav')
    run([FF, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listf, joined])
    r = subprocess.run([FF, '-hide_banner', '-i', joined, '-af', 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json',
                        '-f', 'null', '-'], capture_output=True, text=True)
    m = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
    flt = (f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
           f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    vo = os.path.join(vdir, 'vo.mp3')
    run([FF, '-v', 'error', '-y', '-i', joined, '-af', flt, '-ar', '48000', '-b:a', '192k', vo])
    text = ' '.join(re.sub(r'\[[^\]]*\]\s*', '', ln['text']).strip() for ln in lines)
    open(os.path.join(vdir, 'transcript.txt'), 'w').write(text + '\n')
    print(f'  vo.mp3 written ({len(lines)} lines, loudness matched to {ref:.1f} LUFS, master -14 LUFS / -2 dBTP)')
    wc = shutil.which('whisper-cli')
    model = os.environ.get('WHISPER_MODEL', os.path.expanduser('~/.cache/whisper-models/ggml-large-v3-turbo-q5_0.bin'))
    if wc and os.path.exists(model):
        wav = os.path.join(work, 'vo16k.wav')
        run([FF, '-v', 'error', '-y', '-i', vo, '-ar', '16000', '-ac', '1', wav])
        run([wc, '-m', model, '-ojf', '-of', os.path.join(vdir, 'words'), wav])
        print('  words.json written (whisper-cli word timings)')
    else:
        print('  next: word timings -> words.json (install whisper.cpp: brew install whisper-cpp, see README)')


if __name__ == '__main__':
    main()
