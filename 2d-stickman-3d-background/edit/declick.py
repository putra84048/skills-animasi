# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Declick a voice track at its joins without moving a single sample.
Every hard cut gets a short equal-power fade: the 2 ms before the cut fades down (cos), the FADE_MS after it fades up
(sin), so the track never jumps from one sample value to another. Joins = (a) every hard onset found automatically
(quiet <= QUIET dBFS in the 10 ms before, a step >= RATIO x the local median |diff|, >= 15 dB louder after: gap
trims that cut into a word), (b) the splice times given with --at (largest step within 15 ms), (c) the file edges.
Usage: python edit/declick.py in.wav out.wav [--at 20.03,28.27,...]
For a NEW assembly prefer real overlap crossfades (5-10 ms, equal power) at every splice; this tool is the repair when
the sources' extra material isn't available or timing must not change."""
import argparse
import numpy as np
import soundfile as sf

QUIET, RATIO, PRE_MS, FADE_MS = -40.0, 15.0, 2.0, 4.0


def db(a):
    return 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9)


def onsets(x, sr):
    d = np.abs(np.diff(x)); w = int(0.01 * sr); out = []
    for n in np.where(d > 0.005)[0]:
        loc = np.concatenate([d[max(0, n - w):max(0, n - 1)], d[n + 2:n + w]])
        if d[n] / (np.median(loc) + 1e-4) < RATIO:
            continue
        a, b = db(x[max(0, n - w):n + 1]), db(x[n + 1:n + 1 + w])
        if a <= QUIET and b >= a + 15:
            if not out or n + 1 - out[-1] > int(0.005 * sr):
                out.append(n + 1)
    return out


def at_step(x, sr, t):
    a, b = max(1, int((t - 0.015) * sr)), min(len(x) - 1, int((t + 0.015) * sr))
    return a + int(np.argmax(np.abs(np.diff(x[a - 1:b]))))


def fade_cut(y, sr, n):
    p, f = int(PRE_MS / 1000 * sr), int(FADE_MS / 1000 * sr)
    p = min(p, n); f = min(f, len(y) - n)
    y[n - p:n] *= np.cos(np.linspace(0, np.pi / 2, p + 1)[1:])      # down to 0 at the cut
    y[n:n + f] *= np.sin(np.linspace(0, np.pi / 2, f + 1)[:-1])      # up from 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('dst'); ap.add_argument('--at', default='')
    a = ap.parse_args()
    x, sr = sf.read(a.src)
    info = sf.info(a.src)
    cuts = onsets(x, sr) + [at_step(x, sr, float(t)) for t in a.at.split(',') if t]
    cuts = sorted(set(cuts))
    y = x.copy()
    for n in cuts:
        fade_cut(y, sr, n)
    e = int(0.005 * sr)
    y[:e] *= np.sin(np.linspace(0, np.pi / 2, e)); y[-e:] *= np.cos(np.linspace(0, np.pi / 2, e))
    sf.write(a.dst, y, sr, subtype=info.subtype)
    print(f'{len(cuts)} joins faded ({len(x)} samples in = {len(y)} out):', ', '.join(f'{n / sr:.4f}' for n in cuts))
