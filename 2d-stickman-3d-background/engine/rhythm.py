#!/usr/bin/env python3
# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Camera rhythm check [auto] for R0 (h): too many short camera moves with no hold between them reads as jerky.

Measures camera motion from the rendered video itself with optical flow (works on greybox previs and finals),
so it needs no rebuild. Speed is the median flow, in % of frame width per second, on the upper 80 % of the frame
(the caption band is skipped). A "move" is >= 0.15 s above 25 %/s; dips under 0.15 s inside a move are merged; a "hold" is the gap between two moves.

Usage:  .venv/bin/python -I engine/rhythm.py <video.mp4> [more.mp4 ...]
Targets:
  moves per minute <= 24; median hold >= 1.1 s; holds under 1 s <= 10 per minute 
Example: 29.8 moves/min with a median hold of 0.83 s FAILs (reads jerky); 20.2 moves/min with 1.43 s holds PASSes.
"""
import sys
import cv2
import numpy as np

THR, MINLEN, MERGE = 25.0, 0.15, 0.15
MAX_MOVES_PM, MIN_HOLD_MED, MAX_SHORT_HOLDS_PM = 24.0, 1.1, 10.0


def speeds(path):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    prev, sp = None, []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        h, w = g.shape
        g = cv2.resize(g, (108, int(108 * h / w)))
        g = g[: int(g.shape[0] * 0.8)]
        if prev is not None:
            fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
            sp.append(float(np.median(np.hypot(fl[..., 0], fl[..., 1]))) / 108 * 100 * fps)
        prev = g
    return np.array(sp), fps


def moves(sp, fps):
    out, i, mv = [], 0, sp > THR
    while i < len(mv):
        if mv[i]:
            j = i
            while j < len(mv) and mv[j]:
                j += 1
            if out and i / fps - (out[-1][0] + out[-1][1]) < MERGE:      # a 1-4 frame dip inside one move is not a hold
                s0 = out.pop()[0]
                out.append((s0, j / fps - s0))
            elif (j - i) / fps >= MINLEN:
                out.append((i / fps, (j - i) / fps))
            i = j
        else:
            i += 1
    return out


def check(path):
    sp, fps = speeds(path)
    dur = max(len(sp) / fps, 1e-6)
    m = moves(sp, fps)
    holds = [b[0] - (a[0] + a[1]) for a, b in zip(m, m[1:])]
    holds = [h for h in holds if h > 0]
    mpm = len(m) / dur * 60
    hmed = float(np.median(holds)) if holds else dur
    short = sum(h < 1.0 for h in holds) / dur * 60
    ok = mpm <= MAX_MOVES_PM and hmed >= MIN_HOLD_MED and short <= MAX_SHORT_HOLDS_PM
    worst = sorted(((b[0] - (a[0] + a[1]), a[0]) for a, b in zip(m, m[1:])))[:5]
    print(f"{'PASS' if ok else 'FAIL'} {path}: {dur:.1f}s, {mpm:.1f} moves/min (<= {MAX_MOVES_PM:.0f}), "
          f"median hold {hmed:.2f}s (>= {MIN_HOLD_MED}), {short:.1f} holds under 1 s per min (<= {MAX_SHORT_HOLDS_PM:.0f})")
    if not ok:
        print("  shortest holds (s, at): " + ", ".join(f"{h:.2f} @ {t:.1f}" for h, t in worst))
    return ok


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    sys.exit(0 if all([check(p) for p in sys.argv[1:]]) else 1)
