# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Click scan: sample-to-sample steps against
the local level. A step counts as a click when |x[n]-x[n-1]| is > RATIO x the median |diff| of the 10 ms on each side
and > FLOOR (absolute). Usage: python edit/click_scan.py file.wav [--at t1,t2,...] [--top 20]
--at prints the largest step (and its ratio) within +-15 ms of each time (the known splice points)."""
import sys, argparse
import numpy as np
import soundfile as sf

RATIO, FLOOR = 6.0, 0.01


def steps(x, sr):
    d = np.abs(np.diff(x))
    w = int(0.010 * sr)
    out = []
    cand = np.where(d > FLOOR)[0]
    for n in cand:
        loc = np.concatenate([d[max(0, n - w):max(0, n - 2)], d[n + 2:n + w]])
        m = np.median(loc) if len(loc) else 0.0
        r = d[n] / (m + 1e-4)
        if r > RATIO:
            out.append((n + 1, float(d[n]), float(r)))
    return out


def near(x, sr, t, win=0.015):
    a, b = max(1, int((t - win) * sr)), min(len(x) - 1, int((t + win) * sr))
    d = np.abs(np.diff(x[a - 1:b]))
    k = int(np.argmax(d))
    n = a - 1 + k
    w = int(0.010 * sr)
    dd = np.abs(np.diff(x))
    loc = np.concatenate([dd[max(0, n - w):max(0, n - 2)], dd[n + 2:n + w]])
    return (n + 1) / sr, float(d[k]), float(d[k] / (np.median(loc) + 1e-4))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('wav'); ap.add_argument('--at', default=''); ap.add_argument('--top', type=int, default=20)
    a = ap.parse_args()
    x, sr = sf.read(a.wav)
    if x.ndim > 1:
        x = x.mean(axis=1)
    print(f'{a.wav}: first sample {x[0]:+.4f}, last {x[-1]:+.4f}')
    if a.at:
        print('splice points (largest step within 15 ms):')
        for t in [float(v) for v in a.at.split(',')]:
            tt, s, r = near(x, sr, t)
            print(f'  {t:7.3f}s -> step {s:.4f} at {tt:.4f}s, {r:5.1f}x local')
    st = steps(x, sr)
    print(f'clicks (step > {FLOOR} and > {RATIO}x local): {len(st)}')
    for n, s, r in sorted(st, key=lambda v: -v[2])[:a.top]:
        print(f'  {n / sr:8.4f}s step {s:.4f} {r:6.1f}x')
