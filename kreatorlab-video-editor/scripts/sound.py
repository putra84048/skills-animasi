#!/usr/bin/env python3
"""kreatorlab-video-editor · sound.py

Licence-free sound design, generated from code (no downloaded samples):
  * SFX palette: whoosh, swoosh, pop, click, tick, impact, riser, ding, shimmer, snap, scribble, glitch, paper, page,
    shutter, focus, servo, recbeep, printer, register, clack, clock, projector, burn, boom, typekey, carriage, scratch,
    static, pin, stamp, notify, crackle, mic, flap (+ looped typing / typewriter)
  * Procedural music bed per style (impact / editorial / system) that follows bpm, has an intro filter
    sweep, an optional break + final hit, and ends cleanly on the last bar
  * Mixer: voice clean-up (HPF, presence EQ, compression), music ducking under the voice,
    SFX placement, then two-pass EBU R128 loudness normalisation (-14 LUFS, -1 dBTP) with ffmpeg.

Used by render-video.py. Can be run on its own to audition sounds:
  python3 sound.py --demo palette.wav
  python3 sound.py --bed impact --dur 20 bed.wav
"""
import argparse, json, math, subprocess, sys, tempfile, wave
from pathlib import Path

import numpy as np

SR = 48000
TAU = 2 * np.pi


# ------------------------------------------------------------------------------------------- DSP basics
def t_(d):
    return np.arange(int(SR * d)) / SR


def rng(seed):
    return np.random.default_rng(int(seed) & 0x7FFFFFFF)


def biquad(x, kind, f, q=0.707, gain_db=0.0):
    from scipy.signal import lfilter
    w = TAU * min(max(f, 10.0), SR * 0.45) / SR
    c, s = math.cos(w), math.sin(w); al = s / (2 * q); A = 10 ** (gain_db / 40)
    if kind == "lp": b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]
    elif kind == "hp": b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
    elif kind == "bp": b = [al, 0, -al]; a = [1 + al, -2 * c, 1 - al]
    else:  # peak
        b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x)


def sweep_bp(x, f0, f1, q=1.2, blocks=48):
    """Band-pass with exponentially sweeping centre frequency, processed in short crossfaded blocks."""
    n = len(x); out = np.zeros(n); edges = np.linspace(0, n, blocks + 1).astype(int)
    for k in range(blocks):
        a, b = edges[k], edges[k + 1]
        f = f0 * (f1 / f0) ** ((k + 0.5) / blocks)
        lo, hi = max(0, a - 256), min(n, b + 256)
        seg = biquad(x[lo:hi], "bp", f, q)
        out[a:b] += seg[a - lo:a - lo + (b - a)]
    return out


def env_ad(n, attack, decay_tau):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(attack, 1e-4)) * np.exp(-np.maximum(0, t - attack) / decay_tau)
    return e


def stereo(x, pan=0.0):
    """pan -1..1 (constant power). pan may be an array."""
    p = (np.asarray(pan) + 1) * np.pi / 4
    return np.stack([x * np.cos(p), x * np.sin(p)], 1)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x * (peak / m)


# ------------------------------------------------------------------------------------------- SFX palette
def sfx_whoosh(dur=0.5, direction=1, seed=1, bright=1.0):
    n = int(SR * dur); r = rng(seed)
    noise = r.standard_normal(n)
    body = sweep_bp(noise, 350 * bright, 4200 * bright, q=0.9)
    tail = sweep_bp(noise, 3000 * bright, 900 * bright, q=0.7)
    x_ = np.linspace(0, 1, n)
    peak = 0.62
    e = np.where(x_ < peak, (x_ / peak) ** 2.2, np.exp(-(x_ - peak) / 0.14))
    sig = (0.8 * body * np.where(x_ < peak, 1, 0.6) + 0.5 * tail * np.where(x_ < peak, 0.2, 1)) * e
    tone = np.sin(TAU * np.cumsum(90 + 140 * x_) / SR) * e * 0.15
    pan = direction * (x_ * 1.4 - 0.7)
    return norm(stereo(sig + tone, pan), 0.8)


def sfx_swoosh(seed=2):
    return sfx_whoosh(0.28, direction=1, seed=seed, bright=1.4) * 0.8


def sfx_pop(pitch=1.0, seed=3):
    d = 0.14; t = t_(d)
    f = 320 * pitch + 700 * pitch * np.exp(-t / 0.018)
    body = np.sin(TAU * np.cumsum(f) / SR) * env_ad(len(t), 0.002, 0.045)
    click = rng(seed).standard_normal(len(t)) * env_ad(len(t), 0.0005, 0.004) * 0.5
    return norm(stereo(body + biquad(click, "hp", 2500)), 0.7)


def sfx_click(seed=4, pitch=1.0):
    d = 0.06; t = t_(d)
    n_ = rng(seed).standard_normal(len(t)) * env_ad(len(t), 0.0003, 0.006)
    tone = np.sin(TAU * 2400 * pitch * t) * env_ad(len(t), 0.0005, 0.012) * 0.6
    return norm(stereo(biquad(n_, "bp", 3500 * pitch, 1.5) + tone), 0.55)


def sfx_tick(seed=5):
    r = rng(seed)
    d = 0.045; t = t_(d)
    n_ = r.standard_normal(len(t)) * env_ad(len(t), 0.0002, 0.004)
    tone = np.sin(TAU * (1700 + 500 * r.random()) * t) * env_ad(len(t), 0.0003, 0.006) * 0.4
    return norm(stereo(biquad(n_, "bp", 2800 + 1200 * r.random(), 2.0) + tone, r.uniform(-0.2, 0.2)), 0.35)


def sfx_impact(seed=6):
    d = 0.9; t = t_(d)
    f = 42 + 70 * np.exp(-t / 0.05)
    sub = np.sin(TAU * np.cumsum(f) / SR) * env_ad(len(t), 0.002, 0.28)
    thump = biquad(rng(seed).standard_normal(len(t)), "lp", 900) * env_ad(len(t), 0.001, 0.05) * 0.9
    snap = biquad(rng(seed + 1).standard_normal(len(t)), "hp", 3000) * env_ad(len(t), 0.0005, 0.02) * 0.35
    x = np.tanh((sub * 1.4 + thump + snap) * 1.6)
    return norm(stereo(x), 0.85)


def sfx_riser(dur=1.2, seed=7):
    n = int(SR * dur); x_ = np.linspace(0, 1, n)
    noise = sweep_bp(rng(seed).standard_normal(n), 400, 7000, q=1.4)
    tone = np.sin(TAU * np.cumsum(220 * 2 ** (2 * x_)) / SR) * 0.25
    e = x_ ** 2.5
    return norm(stereo((noise + tone) * e, (x_ - 0.5) * 0.6), 0.6)


def sfx_ding(seed=8, pitch=1.0):
    d = 1.1; t = t_(d)
    out = np.zeros(len(t))
    for f, a, tau in [(1318.5, 1.0, 0.35), (1975.5, 0.55, 0.25), (2637, 0.25, 0.15), (3951, 0.12, 0.08)]:
        out += a * np.sin(TAU * f * pitch * t) * env_ad(len(t), 0.002, tau)
    second = np.zeros(len(t)); k = int(0.09 * SR)
    for f, a, tau in [(1760, 0.8, 0.4), (2637, 0.4, 0.25)]:
        second[k:] += a * np.sin(TAU * f * pitch * t[:-k]) * env_ad(len(t) - k, 0.002, tau)
    return norm(stereo(out * 0.6 + second * 0.6), 0.45)


def sfx_shimmer(seed=9, dur=1.2):
    r = rng(seed); n = int(SR * dur); t = np.arange(n) / SR; out = np.zeros(n)
    for k in range(26):
        st = int(r.uniform(0, 0.55) * SR); f = r.uniform(3500, 9000)
        seg = np.sin(TAU * f * t[: n - st]) * env_ad(n - st, 0.003, r.uniform(0.05, 0.22)) * r.uniform(0.3, 1)
        out[st:] += seg
    return norm(stereo(out, np.sin(t * 9) * 0.5), 0.3)


def sfx_snap(seed=10):
    d = 0.12; t = t_(d)
    n_ = biquad(rng(seed).standard_normal(len(t)), "bp", 1800, 0.9) * env_ad(len(t), 0.0005, 0.018)
    return norm(stereo(n_), 0.6)


def sfx_scribble(dur=0.4, seed=11):
    """Marker on paper: band-passed noise with stroke-rate amplitude wobble (pen scratch), soft attack and tail."""
    r = rng(seed); n = int(SR * max(0.15, dur)); x_ = np.linspace(0, 1, n)
    noise = biquad(r.standard_normal(n), "bp", 2600 + 900 * r.random(), 0.8)
    strokes = 0.55 + 0.45 * np.abs(np.sin(TAU * (7 + 4 * r.random()) * x_ * dur + r.random() * 3))
    grit = biquad(r.standard_normal(n), "hp", 5200) * 0.25
    e = np.minimum(1, x_ / 0.08) * np.minimum(1, (1 - x_) / 0.2)
    return norm(stereo((noise + grit) * strokes * e, r.uniform(-0.25, 0.25)), 0.32)


def sfx_glitch(dur=0.3, seed=12):
    """Digital glitch: gated square bursts at random pitches + bit-crushed noise, chopped at ~30 Hz."""
    r = rng(seed); n = int(SR * max(0.12, dur)); t = np.arange(n) / SR
    out = np.zeros(n); blk = int(SR / 30)
    for k in range(0, n, blk):
        if r.random() < 0.3: continue
        f = r.choice([180, 360, 720, 1440, 2880]) * r.uniform(0.95, 1.05)
        seg = np.sign(np.sin(TAU * f * t[: min(blk, n - k)])) * r.uniform(0.3, 1.0)
        out[k:k + len(seg)] += seg
    crush = np.round(r.standard_normal(n) * 3) / 3 * 0.35
    e = np.exp(-t / (dur * 0.7))
    return norm(stereo(biquad(out * 0.6 + crush, "hp", 220) * e, np.sin(t * 60) * 0.5), 0.5)


def sfx_paper(seed=13, pitch=1.0):
    """A paper tag placed on a page: a short dry slide (band-passed noise, fast decay) and a soft low tap as it lands."""
    r = rng(seed); d = 0.16; n = int(SR * d); t = np.arange(n) / SR
    slide = biquad(r.standard_normal(n), "bp", (2300 + 700 * r.random()) * pitch, 0.7) * env_ad(n, 0.004, 0.035)
    grit = biquad(r.standard_normal(n), "hp", 5500) * env_ad(n, 0.002, 0.012) * 0.35
    tap = np.sin(TAU * np.cumsum(170 * pitch + 140 * np.exp(-t / 0.01)) / SR) * env_ad(n, 0.001, 0.022) * 0.55
    return norm(stereo(slide + grit + tap, r.uniform(-0.2, 0.2)), 0.5)


def sfx_page(seed=14, dur=0.42):
    """A sheet of paper sliding over the frame: soft low-passed swish with a papery top, gentle swell and a quick tail."""
    r = rng(seed); n = int(SR * dur); x_ = np.linspace(0, 1, n)
    body = sweep_bp(r.standard_normal(n), 900, 2600, q=0.6)
    top = biquad(r.standard_normal(n), "hp", 4200) * 0.25
    e = np.where(x_ < 0.55, (x_ / 0.55) ** 1.6, np.exp(-(x_ - 0.55) / 0.12))
    flutter = 0.75 + 0.25 * np.sin(TAU * 23 * x_ * dur + r.random() * 3)
    return norm(stereo((body + top) * e * flutter, (x_ - 0.5) * 0.5), 0.55)



# ---- v4 palette: the sounds Reels editors reach for most (camera, money, clocks, maps, film, tape) - all synthesised
def sfx_shutter(seed=15, pitch=1.0):
    """Camera shutter: the first curtain click, a short mirror slap and the second curtain ~70 ms later."""
    r = rng(seed); d = 0.26; n = int(SR * d); t = np.arange(n) / SR; out = np.zeros(n)
    for at, g, f in ((0.0, 1.0, 3200), (0.012, 0.55, 1400), (0.072, 0.85, 2900)):
        k = int(at * SR); m = n - k
        click = biquad(r.standard_normal(m), "bp", f * pitch, 1.1) * env_ad(m, 0.0004, 0.011)
        body = np.sin(TAU * (520 * pitch) * t[:m]) * env_ad(m, 0.0005, 0.018) * 0.35
        out[k:] += (click + body) * g
    slap = biquad(r.standard_normal(n), "lp", 900) * env_ad(n, 0.001, 0.03) * 0.5
    return norm(stereo(out + slap), 0.75)


def sfx_focus(seed=16, pitch=1.0):
    """Autofocus confirm: two short square-ish beeps (the 'bip-bip' of a camera locking focus)."""
    d = 0.2; n = int(SR * d); t = np.arange(n) / SR; out = np.zeros(n)
    for at in (0.0, 0.085):
        k = int(at * SR); m = int(0.055 * SR); tt = t[:m]
        tone = np.tanh(np.sin(TAU * 2700 * pitch * tt) * 2.2) * np.minimum(1, tt / 0.002) * np.minimum(1, (0.055 - tt) / 0.006)
        out[k:k + m] += tone
    return norm(stereo(biquad(out, "lp", 7000)), 0.22)


def sfx_servo(dur=0.5, seed=17):
    """Lens zoom motor: a geared whir that rises and settles (zooms, focus pulls)."""
    r = rng(seed); n = int(SR * dur); x_ = np.linspace(0, 1, n); t = np.arange(n) / SR
    f = 150 + 90 * np.sin(np.pi * x_)
    whir = saw(f, t, 0.01) * 0.6 + np.sin(TAU * np.cumsum(f * 4.02) / SR) * 0.25
    gears = biquad(r.standard_normal(n), "bp", 2400, 2.5) * (0.5 + 0.5 * np.sin(TAU * np.cumsum(f * 0.5) / SR))
    e = np.minimum(1, x_ / 0.08) * np.minimum(1, (1 - x_) / 0.12)
    return norm(stereo(biquad(whir + gears * 0.35, "bp", 900, 0.6) * e), 0.32)


def sfx_rec(seed=18):
    """Record start: a relay click and one clean beep."""
    d = 0.3; n = int(SR * d); t = np.arange(n) / SR
    relay = biquad(rng(seed).standard_normal(n), "bp", 1800, 1.4) * env_ad(n, 0.0004, 0.008)
    k = int(0.03 * SR); m = int(0.16 * SR); beep = np.zeros(n)
    beep[k:k + m] = np.sin(TAU * 1975 * t[:m]) * np.minimum(1, t[:m] / 0.003) * np.minimum(1, (0.16 - t[:m]) / 0.02)
    return norm(stereo(relay * 0.8 + beep * 0.5), 0.3)


def sfx_printer(dur=0.5, seed=19):
    """Receipt printer: a motor hum under rapid dot-line chatter, a soft tear at the end."""
    r = rng(seed); n = int(SR * max(0.2, dur)); t = np.arange(n) / SR
    hum = biquad(saw(118, t, 0.002), "lp", 600) * 0.3
    chatter = np.zeros(n); step = int(SR / 62)
    for k in range(0, n - step, step):
        m = int(0.009 * SR)
        chatter[k:k + m] += biquad(r.standard_normal(m), "bp", 3300 + 400 * r.random(), 1.6) * env_ad(m, 0.0003, 0.003) * r.uniform(0.6, 1)
    e = np.minimum(1, t / 0.02) * np.minimum(1, (t[-1] - t + 1e-3) / 0.03)
    return norm(stereo((hum + chatter) * e), 0.38)


def sfx_register(seed=20):
    """Cash register 'ka-ching': a drawer clunk then a bright bell."""
    r = rng(seed); d = 1.1; n = int(SR * d); t = np.arange(n) / SR
    clunk = biquad(r.standard_normal(n), "lp", 1100) * env_ad(n, 0.001, 0.035)
    clunk += np.sin(TAU * np.cumsum(140 + 120 * np.exp(-t / 0.012)) / SR) * env_ad(n, 0.001, 0.05) * 0.7
    k = int(0.075 * SR); bell = np.zeros(n)
    for f, a, tau in [(2093, 1.0, 0.42), (3136, 0.6, 0.3), (4186, 0.35, 0.2), (5274, 0.2, 0.12)]:
        bell[k:] += a * np.sin(TAU * f * t[: n - k]) * env_ad(n - k, 0.0015, tau)
    trem = 1 + 0.12 * np.sin(TAU * 13 * t)
    return norm(stereo(clunk * 0.9 + bell * 0.45 * trem), 0.6)


def sfx_clack(seed=21, pitch=1.0):
    """Mechanical counter / split-flap: a dry plastic clack."""
    r = rng(seed); d = 0.07; n = int(SR * d); t = np.arange(n) / SR
    x = biquad(r.standard_normal(n), "bp", (1500 + 300 * r.random()) * pitch, 2.2) * env_ad(n, 0.0003, 0.007)
    body = np.sin(TAU * 820 * pitch * t) * env_ad(n, 0.0004, 0.01) * 0.4
    return norm(stereo(x + body, r.uniform(-0.15, 0.15)), 0.45)


def sfx_clock(dur=1.0, seed=22):
    """Clock: alternating tick / tock once per half second."""
    n = int(SR * dur); out = np.zeros(n); k = 0; i = 0
    while k < n:
        x = sfx_clack(seed + i, 1.35 if i % 2 == 0 else 1.0)[:, 0]
        e = min(n, k + len(x)); out[k:e] += x[: e - k]
        k += int(0.5 * SR); i += 1
    return norm(stereo(out), 0.4)


def sfx_projector(dur=1.5, seed=23):
    """Film projector: a 24 fps shutter clatter over a motor hum, fading in and out."""
    r = rng(seed); n = int(SR * dur); t = np.arange(n) / SR
    hum = biquad(saw(60, t, 0.004) + 0.4 * np.sin(TAU * 120 * t), "lp", 400) * 0.35
    clat = np.zeros(n); step = SR / 24.0; k = 0.0
    while int(k) < n - 600:
        m = int(0.012 * SR); i = int(k)
        clat[i:i + m] += biquad(r.standard_normal(m), "bp", 1300 + 300 * r.random(), 1.4) * env_ad(m, 0.0004, 0.004) * r.uniform(0.5, 1)
        k += step
    e = np.minimum(1, t / 0.25) * np.minimum(1, (t[-1] - t + 1e-3) / 0.35)
    return norm(stereo((hum + clat * 0.8) * e), 0.32)


def sfx_burn(dur=0.8, seed=24):
    """Film burn: a warm filtered swell with crackle (for flare/burn transitions)."""
    r = rng(seed); n = int(SR * dur); x_ = np.linspace(0, 1, n)
    swell = sweep_bp(r.standard_normal(n), 300, 1800, q=0.6) * np.sin(np.pi * x_) ** 1.5
    crk = np.zeros(n)
    for _ in range(int(40 * dur)):
        k = int(r.uniform(0, n - 300)); m = int(0.003 * SR)
        crk[k:k + m] += r.uniform(-1, 1) * env_ad(m, 0.0001, 0.0008)
    return norm(stereo(swell + biquad(crk, "hp", 2000) * 0.6, (x_ - 0.5) * 0.4), 0.45)


def sfx_boom(seed=25):
    """Cinematic sub boom with a long tail (reveals, the line that lands)."""
    d = 2.2; t = t_(d)
    f = 34 + 46 * np.exp(-t / 0.09)
    sub = np.sin(TAU * np.cumsum(f) / SR) * env_ad(len(t), 0.004, 0.75)
    air = biquad(rng(seed).standard_normal(len(t)), "lp", 420) * env_ad(len(t), 0.01, 0.5) * 0.5
    return norm(stereo(np.tanh((sub * 1.3 + air) * 1.3)), 0.85)


def sfx_typekey(seed=26, pitch=1.0):
    """One typewriter key strike: the type bar hitting the platen."""
    r = rng(seed); d = 0.09; n = int(SR * d); t = np.arange(n) / SR
    strike = biquad(r.standard_normal(n), "bp", (1100 + 500 * r.random()) * pitch, 1.0) * env_ad(n, 0.0003, 0.012)
    thud = np.sin(TAU * np.cumsum(210 + 160 * np.exp(-t / 0.006)) / SR) * env_ad(n, 0.0005, 0.02) * 0.6
    return norm(stereo(strike + thud, r.uniform(-0.2, 0.2)), 0.5)


def sfx_carriage(seed=27):
    """Typewriter bell + carriage return (end of a typed line)."""
    d = 0.9; n = int(SR * d); t = np.arange(n) / SR
    bell = sum(a * np.sin(TAU * f * t) * env_ad(n, 0.001, tau) for f, a, tau in [(2489, 1.0, 0.35), (3729, 0.4, 0.2)])
    k = int(0.18 * SR); m = n - k
    slide = sweep_bp(rng(seed).standard_normal(m), 1400, 600, q=1.2) * np.linspace(1, 0, m) ** 2 * 0.6
    out = bell * 0.4; out[k:] += slide
    return norm(stereo(out), 0.45)


def sfx_scratch(seed=28):
    """Record scratch ('wait - rewind'): a pitch sweep down and back on noisy tone."""
    r = rng(seed); d = 0.45; n = int(SR * d); x_ = np.linspace(0, 1, n)
    f = 600 * (1 - 0.8 * np.sin(np.pi * x_) ** 0.7) + 80
    tone = saw(1.0, np.cumsum(f) / SR) * 0.5 + np.sin(TAU * np.cumsum(f * 2) / SR) * 0.3
    hiss = biquad(r.standard_normal(n), "bp", 2200, 0.8) * 0.4
    e = np.minimum(1, x_ / 0.02) * np.exp(-x_ * 2.2)
    return norm(stereo(biquad((tone + hiss) * e, "lp", 5000)), 0.6)


def sfx_static(dur=0.6, seed=29):
    """Signal lost: radio static with dropouts and a tuning chirp."""
    r = rng(seed); n = int(SR * dur); t = np.arange(n) / SR
    hiss = biquad(r.standard_normal(n), "bp", 3000, 0.5)
    gate = np.repeat(r.random(int(np.ceil(n / 600))) > 0.25, 600)[:n].astype(float)
    chirp = np.sin(TAU * np.cumsum(1400 - 900 * t / max(dur, 0.1)) / SR) * 0.25
    e = np.minimum(1, t / 0.02) * np.minimum(1, (t[-1] - t + 1e-3) / 0.08)
    return norm(stereo((hiss * gate + chirp) * e), 0.38)


def sfx_pin(seed=30):
    """Map pin drop: a tight pop and a soft landing thud."""
    d = 0.22; t = t_(d)
    pop = np.sin(TAU * np.cumsum(500 + 900 * np.exp(-t / 0.012)) / SR) * env_ad(len(t), 0.001, 0.03)
    k = int(0.05 * SR); thud = np.zeros(len(t))
    thud[k:] = np.sin(TAU * np.cumsum(120 + 90 * np.exp(-t[:-k] / 0.01)) / SR) * env_ad(len(t) - k, 0.001, 0.05) * 0.8
    return norm(stereo(pop * 0.7 + thud), 0.55)


def sfx_stamp(seed=31):
    """Rubber stamp: a padded thump with a papery smack."""
    r = rng(seed); d = 0.25; n = int(SR * d); t = np.arange(n) / SR
    thump = np.sin(TAU * np.cumsum(90 + 80 * np.exp(-t / 0.01)) / SR) * env_ad(n, 0.001, 0.06)
    smack = biquad(r.standard_normal(n), "bp", 1600, 0.8) * env_ad(n, 0.0005, 0.018) * 0.7
    return norm(stereo(thump + smack), 0.65)


def sfx_notify(seed=32, pitch=1.0):
    """Soft two-note marimba notification (a fact lands, a tip, a 'ding' that isn't a bell)."""
    d = 0.7; n = int(SR * d); t = np.arange(n) / SR; out = np.zeros(n)
    for at, f in ((0.0, 1046.5), (0.11, 1568.0)):
        k = int(at * SR); m = n - k; tt = t[:m]
        out[k:] += (np.sin(TAU * f * pitch * tt) + 0.25 * np.sin(TAU * 4 * f * pitch * tt) * np.exp(-tt / 0.01)) * env_ad(m, 0.001, 0.16)
    return norm(stereo(out), 0.4)


def sfx_crackle(dur=1.5, seed=33):
    """Vinyl / film crackle bed (sparse pops over a soft hiss)."""
    r = rng(seed); n = int(SR * dur); out = biquad(r.standard_normal(n), "bp", 5000, 0.5) * 0.04
    for _ in range(int(55 * dur)):
        k = int(r.uniform(0, n - 400)); m = int(r.uniform(0.0005, 0.003) * SR)
        out[k:k + m] += r.uniform(-1, 1) * env_ad(m, 0.0001, 0.0006)
    e = np.minimum(1, np.arange(n) / SR / 0.2) * np.minimum(1, (n - np.arange(n)) / SR / 0.3)
    return norm(stereo(biquad(out, "hp", 900) * e), 0.25)


def sfx_flap(dur=0.5, seed=35):
    """Split-flap board rattle: a fast run of flap clacks that slows into the last one (departure-board flip)."""
    r = rng(seed); n = int(SR * max(0.15, dur)); out = np.zeros(n); t = 0.0; k = 0
    while t < dur - 0.03:
        x = sfx_clack(seed * 31 + k, r.uniform(1.1, 1.5))[:, 0]
        st = int(t * SR); e = min(n, st + len(x)); out[st:e] += x[: e - st] * r.uniform(0.45, 0.8)
        t += 0.028 + 0.06 * (t / max(dur, 0.1)) ** 2 * r.uniform(0.8, 1.2); k += 1
    x = sfx_clack(seed * 31 + 999, 1.0)[:, 0]; st = max(0, n - len(x) - int(0.005 * SR)); out[st:st + len(x)] += x * 1.0
    return norm(stereo(out), 0.5)


def sfx_mic(seed=34):
    """Mic bump: a low handling thump (podcast cold open, a hard cut to the guest)."""
    d = 0.35; t = t_(d)
    x = np.sin(TAU * np.cumsum(70 + 60 * np.exp(-t / 0.02)) / SR) * env_ad(len(t), 0.002, 0.08)
    x += biquad(rng(seed).standard_normal(len(t)), "lp", 300) * env_ad(len(t), 0.002, 0.05) * 0.6
    return norm(stereo(x), 0.6)



# ---- reels palette (v4.0): the soft, airy sounds of today's talking-head Reels edits. Nothing tonal or harsh: noise
# shaped like moving air, a low sub instead of a hit, short rounded taps. Peaks sit where the motion is fastest.
def pink(n, seed):
    """Pink-ish noise (-3 dB/oct): white noise through a 1st-order low shelf cascade; reads as 'air', not hiss."""
    from scipy.signal import lfilter
    w = rng(seed).standard_normal(n)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]; a = [1, -2.494956002, 2.017265875, -0.522189400]
    return lfilter(b, a, w)


def raised(n, peak=0.55, sharp=1.0):
    """Smooth swell envelope: sin^2 rise to `peak` (0..1 of the length), sin^2 fall after it."""
    x = np.linspace(0, 1, n)
    up = np.sin(np.pi / 2 * np.clip(x / peak, 0, 1)) ** (2 * sharp)
    dn = np.cos(np.pi / 2 * np.clip((x - peak) / max(1e-6, 1 - peak), 0, 1)) ** (2 * sharp)
    return np.where(x < peak, up, dn)


def sfx_air(dur=0.6, direction=1, seed=41, bright=1.0):
    """Soft air whoosh: pink noise in a band that opens then closes, sin^2 swell peaking at 55 %, gentle pan."""
    n = int(SR * dur); x_ = np.linspace(0, 1, n)
    src = pink(n, seed)
    rise = sweep_bp(src, 500 * bright, 3600 * bright, q=0.55, blocks=40)
    fall = sweep_bp(src, 3200 * bright, 1100 * bright, q=0.5, blocks=40)
    mix_ = np.where(x_ < 0.55, 1.0, 0.0)
    sig = (rise * mix_ + fall * (1 - mix_) * 0.9)
    sig = biquad(biquad(sig, "lp", 9000 * bright), "hp", 260) * raised(n, 0.55)
    pan = direction * (x_ - 0.5) * 0.8
    return norm(stereo(sig, pan), 0.7)


def sfx_swish(seed=42, dur=0.22, pitch=1.0):
    """Short airy swish for an item landing (list rows, icons): high band, quick symmetric swell."""
    n = int(SR * dur)
    sig = sweep_bp(pink(n, seed), 1800 * pitch, 6500 * pitch, q=0.7, blocks=20) * raised(n, 0.45)
    return norm(stereo(biquad(sig, "lp", 11000), rng(seed).uniform(-0.25, 0.25)), 0.5)


def sfx_swell(dur=0.9, seed=43):
    """Reverse-cymbal swell into a moment: bright noise rising (x^3) with a few soft partials, a 25 ms close at the end."""
    n = int(SR * dur); x_ = np.linspace(0, 1, n); r = rng(seed)
    noise = sweep_bp(biquad(pink(n, seed), "hp", 1500), 2500, 9000, q=0.6, blocks=36)
    env = x_ ** 3
    close = np.clip((n - np.arange(n)) / (0.025 * SR), 0, 1)
    return norm(stereo(noise * env * close, (x_ - 0.5) * 0.4), 0.55)


def sfx_sub(seed=44, pitch=1.0):
    """Soft sub drop under a key word: a sine that glides 72 -> 40 Hz, rounded attack, no click, no distortion."""
    d = 0.9; t = t_(d)
    f = (40 + 32 * np.exp(-t / 0.12)) * pitch
    body = np.sin(TAU * np.cumsum(f) / SR) * env_ad(len(t), 0.012, 0.32)
    air = biquad(pink(len(t), seed), "lp", 500) * env_ad(len(t), 0.004, 0.06) * 0.25
    return norm(stereo(body + air), 0.8)


def sfx_bubble(seed=45, pitch=1.0):
    """Rounded 'bloop' for an icon or a word chip: sine gliding up an octave in 45 ms, warm 2nd harmonic, 90 ms tail."""
    d = 0.16; t = t_(d)
    f = (360 + 420 * (1 - np.exp(-t / 0.018))) * pitch
    ph = TAU * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.18 * np.sin(2 * ph)) * env_ad(len(t), 0.004, 0.05)
    return norm(stereo(biquad(x, "lp", 4000), rng(seed).uniform(-0.15, 0.15)), 0.5)


def sfx_tap(seed=46, pitch=1.0):
    """Soft UI tap: a short warm click (band-passed noise + a 15 ms 900 Hz body) - the quiet tick under a key word."""
    d = 0.07; t = t_(d)
    n_ = biquad(rng(seed).standard_normal(len(t)), "bp", 1900 * pitch, 1.8) * env_ad(len(t), 0.0008, 0.006)
    body = np.sin(TAU * 900 * pitch * t) * env_ad(len(t), 0.001, 0.015) * 0.5
    return norm(stereo(n_ + body), 0.45)


def sfx_mouse(seed=47):
    """Mouse click: press and release 70 ms apart (UI moments, a cursor 'choosing' something)."""
    d = 0.14; n = int(SR * d); out = np.zeros(n)
    for k, (st, g) in enumerate([(0.0, 1.0), (0.07, 0.6)]):
        m = int(0.02 * SR); t = np.arange(m) / SR
        c = biquad(rng(seed + k).standard_normal(m), "bp", 3200, 2.2) * env_ad(m, 0.0003, 0.0025)
        c += np.sin(TAU * 2600 * t) * env_ad(m, 0.0004, 0.004) * 0.4
        a = int(st * SR); out[a:a + m] += c * g
    return norm(stereo(out), 0.45)


def sfx_swipe(seed=48, dur=0.32):
    """Phone-style swipe: a mid band sliding up quickly with a soft tail (strips, labels sliding in)."""
    n = int(SR * dur); x_ = np.linspace(0, 1, n)
    sig = biquad(sweep_bp(pink(n, seed), 900, 5200, q=0.8, blocks=24), "hp", 300) * raised(n, 0.35)
    return norm(stereo(sig, (x_ - 0.5) * 0.9), 0.5)


# ---- chip palette (v2.4, MISI): square and triangle voices like an old game console, playing our own short figures.
# Every square is low-passed a little so it never fizzes over a voice.
def _midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def pulse(freq, n, duty=0.5):
    """Square / pulse wave; freq is a number or an array of n values (sweeps)."""
    f = np.broadcast_to(np.asarray(freq, dtype=float), (n,))
    ph = (np.cumsum(f) / SR) % 1.0
    return np.where(ph < duty, 1.0, -1.0)


def tri(freq, n):
    f = np.broadcast_to(np.asarray(freq, dtype=float), (n,))
    ph = (np.cumsum(f) / SR) % 1.0
    return 4 * np.abs(ph - 0.5) - 1


def chip(notes, dur, duty=0.5, lp=6000, decay=0.6):
    """notes: [(at s, length s, midi note, volume)] -> mono: a 2 ms attack, a gentle decay, a 6 ms release (no clicks)."""
    n = int(SR * dur); out = np.zeros(n)
    for at, ln, nn, v in notes:
        st = int(at * SR); m = min(n - st, int(ln * SR))
        if m <= 0: continue
        tt = np.arange(m) / SR
        e = np.minimum(1, tt / 0.002) * np.exp(-tt / decay)
        r = min(m, int(0.006 * SR)); e[-r:] *= np.linspace(1, 0, r)
        out[st:st + m] += pulse(_midi(nn), m, duty) * e * v
    return biquad(out, "lp", lp, 0.7)


def sfx_blip(seed=60, pitch=1.0):
    """Dialog blip: one short square note (a word types in, a menu line appears)."""
    n_ = 81 + 2 * int(rng(seed).integers(0, 3)) + 12 * math.log2(pitch)
    return norm(stereo(chip([(0, 0.045, n_, 0.8)], 0.06)), 0.35)


def sfx_coin(seed=61, pitch=1.0):
    """Coin / XP: two quick notes up a fourth, the second ringing."""
    k = 12 * math.log2(pitch)
    return norm(stereo(chip([(0, 0.07, 83 + k, 0.8), (0.07, 0.32, 88 + k, 0.8)], 0.42, decay=0.18)), 0.45)


def sfx_jump(seed=62):
    """A hop: a pulse sliding up (an icon pops, the hero hops to the next stop)."""
    m = int(0.18 * SR); tt = np.arange(m) / SR
    x = pulse(240 * (1 + 2.6 * (tt / 0.18) ** 0.8), m, 0.25) * np.minimum(1, tt / 0.002) * np.exp(-tt / 0.1)
    return norm(stereo(biquad(x, "lp", 5200, 0.7)), 0.4)


def sfx_levelup(seed=63):
    """LEVEL UP: a six-note arpeggio up two octaves, then the chord held."""
    notes = [(i * 0.055, 0.06, n_, 0.7) for i, n_ in enumerate([72, 76, 79, 84, 88, 91])]
    notes += [(0.34, 0.5, n_, 0.34) for n_ in (84, 88, 91)]
    return norm(stereo(chip(notes, 0.9, decay=0.35)), 0.5)


def sfx_select(seed=64):
    """Menu cursor: a tiny thin tick."""
    return norm(stereo(chip([(0, 0.035, 81, 0.7)], 0.045, duty=0.25)), 0.3)


def sfx_confirm(seed=65):
    """Menu confirm: two quick notes up a fifth."""
    return norm(stereo(chip([(0, 0.05, 88, 0.7), (0.05, 0.1, 95, 0.7)], 0.16, decay=0.2)), 0.4)


def sfx_warp(dur=0.4, direction=1, seed=66):
    """Screen warp: a stepped pulse sweep (40 steps a second) up three octaves, or down with direction -1."""
    m = int(dur * SR); tt = np.arange(m) / SR
    u = np.floor(tt * 40) / max(1.0, dur * 40)
    u = u if direction > 0 else 1 - u
    x = pulse(180 * 8 ** u * (1 + 0.012 * np.sin(TAU * 11 * tt)), m, 0.125)
    e = np.minimum(1, tt / 0.03) * np.minimum(1, (dur - tt) / 0.05)
    return norm(stereo(biquad(x * e, "lp", 4800, 0.7), (u - 0.5) * 0.6), 0.35)


def sfx_hit8(seed=67):
    """A chip hit: held-sample noise and a square dropping low (a stamp, a fail)."""
    r = rng(seed); m = int(0.24 * SR); tt = np.arange(m) / SR
    nz = np.repeat(r.choice([-1.0, 1.0], m // 8 + 1), 8)[:m] * np.exp(-tt / 0.05)
    sq = pulse(420 * np.exp(-tt / 0.06) + 60, m, 0.5) * np.exp(-tt / 0.09) * 0.7
    return norm(stereo(biquad(nz * 0.6 + sq, "lp", 5000, 0.7)), 0.5)


def sfx_fanfare(seed=68):
    """QUEST CLEAR: three quick notes up into a held note with its third under it, then two sparkle blips."""
    notes = [(0.0, 0.08, 79, 0.7), (0.09, 0.08, 84, 0.7), (0.18, 0.08, 88, 0.7), (0.28, 0.55, 91, 0.6), (0.28, 0.55, 88, 0.32),
             (0.74, 0.04, 98, 0.35), (0.8, 0.05, 103, 0.3)]
    return norm(stereo(chip(notes, 1.0, decay=0.45)), 0.5)


def sfx_item(seed=69):
    """Item get: four notes up an A major chord, the last one shimmering (12 Hz tremolo)."""
    x = chip([(i * 0.07, 0.07, n_, 0.7) for i, n_ in enumerate([81, 85, 88])] + [(0.21, 0.5, 93, 0.7)], 0.75, decay=0.4)
    tt = np.arange(len(x)) / SR
    x *= np.where(tt > 0.21, 0.75 + 0.25 * np.sin(TAU * 12 * tt), 1.0)
    return norm(stereo(x), 0.45)


# ---- case-file palette (v2.4, BERKAS): paper on a desk, a red string pulled taut (the rest: typekey, carriage, stamp, pin...)
def sfx_slap(seed=70):
    """A sheet / folder landing flat on a desk: a soft papery thump with a short slap on top."""
    r = rng(seed); m = int(0.3 * SR); tt = np.arange(m) / SR
    thump = biquad(r.standard_normal(m), "lp", 520, 0.8) * np.minimum(1, tt / 0.002) * np.exp(-tt / 0.045) * 1.6
    slap = biquad(r.standard_normal(m), "bp", 2400, 0.9) * np.exp(-tt / 0.012) * 0.6
    body = np.sin(TAU * np.cumsum(140 + 60 * np.exp(-tt / 0.01)) / SR) * np.exp(-tt / 0.05) * 0.5
    return norm(stereo(thump + slap + body), 0.55)


def sfx_string(dur=0.45, seed=71):
    """Red string pulled from pin to pin: a fibrous rub that tightens, ending on a low twang."""
    r = rng(seed); m = int(max(0.2, dur) * SR); tt = np.arange(m) / SR
    rub = sweep_bp(r.standard_normal(m), 1800, 4200, q=1.6, blocks=24) * np.minimum(1, tt / 0.04) * 0.5
    k = int(m * 0.78); tw = np.zeros(m); tk = np.arange(m - k) / SR
    tw[k:] = (np.sin(TAU * 118 * tk) + 0.4 * np.sin(TAU * 236 * tk)) * np.exp(-tk / 0.12)
    rub[k:] *= np.exp(-tk / 0.02)
    return norm(stereo(rub + tw * 0.9), 0.45)


# ---- surau palette (v2.4, SURAU): a mosque drum, a frame drum, a bamboo slit drum, a lantern chain
def sfx_bedug(seed=72, pitch=1.0):
    """Bedug: a big low barrel drum, the pitch sagging as the skin settles, a long dark ring and a room tail."""
    r = rng(seed); m = int(1.6 * SR); tt = np.arange(m) / SR
    f = (50 + 42 * np.exp(-tt / 0.07)) * pitch
    body = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-tt / 0.55)
    body += 0.3 * np.sin(TAU * np.cumsum(f * 1.59) / SR) * np.exp(-tt / 0.22)
    skin = biquad(r.standard_normal(m), "lp", 320, 0.8) * np.exp(-tt / 0.03) * 0.9
    x = body + skin
    for d, g in ((0.031, 0.22), (0.067, 0.14), (0.113, 0.08)):
        k = int(d * SR); x[k:] += x[:-k] * g
    return norm(stereo(biquad(x, "lp", 1400, 0.7)), 0.7)


def sfx_rebana(seed=73, pitch=1.0):
    """Rebana (frame drum): pitch >= 0.7 a bright 'tak' slap at the rim, below that a round 'dum' in the middle."""
    r = rng(seed)
    if pitch < 0.7:
        m = int(0.4 * SR); tt = np.arange(m) / SR
        f = (92 + 60 * np.exp(-tt / 0.03)) * (pitch / 0.5)
        x = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-tt / 0.16) + biquad(r.standard_normal(m), "lp", 500, 0.8) * np.exp(-tt / 0.02) * 0.5
        return norm(stereo(x), 0.55)
    m = int(0.18 * SR); tt = np.arange(m) / SR
    x = biquad(r.standard_normal(m), "bp", 1250 * pitch, 1.3) * np.exp(-tt / 0.035) * 1.2
    x += np.sin(TAU * 390 * pitch * tt) * np.exp(-tt / 0.05) * 0.5
    return norm(stereo(x), 0.45)


def sfx_kentongan(seed=74, pitch=1.0):
    """Kentongan: a hollow bamboo slit drum struck once: two wooden modes, a tube resonance, a dry click."""
    r = rng(seed); m = int(0.45 * SR); tt = np.arange(m) / SR
    x = (np.sin(TAU * 640 * pitch * tt) * np.exp(-tt / 0.09) + 0.45 * np.sin(TAU * 1530 * pitch * tt) * np.exp(-tt / 0.045)
         + 0.35 * np.sin(TAU * 318 * pitch * tt) * np.exp(-tt / 0.16))
    x += biquad(r.standard_normal(m), "bp", 3200, 1.0) * np.exp(-tt / 0.004) * 0.6
    return norm(stereo(x * np.minimum(1, tt / 0.0015)), 0.5)


def sfx_chain(seed=75, dur=0.45):
    """A brass lantern chain: a handful of small metal links knocking, settling."""
    r = rng(seed); m = int(max(0.2, dur) * SR + 0.2 * SR); out = np.zeros(m)
    t = 0.0
    for i in range(9):
        k = int(t * SR); ln = int(0.09 * SR)
        if k + ln > m: break
        tk = np.arange(ln) / SR
        f0 = r.uniform(2600, 3600)
        ping = sum(np.sin(TAU * f0 * q * tk) * np.exp(-tk / (0.05 / q)) for q in (1.0, 1.47, 2.09)) / 3
        out[k:k + ln] += ping * r.uniform(0.4, 1.0) * np.exp(-t / max(0.1, dur * 0.6))
        t += r.uniform(0.025, 0.07)
    out += biquad(r.standard_normal(m), "hp", 3500) * np.exp(-np.arange(m) / SR / 0.12) * 0.08
    return norm(stereo(out), 0.4)


def ks(freq, dur, seed=0, bright=0.6, damp=0.995):
    """A plucked string (Karplus-Strong, computed one period at a time)."""
    n = int(dur * SR); N = max(2, int(round(SR / freq)))
    blk = rng(seed).uniform(-1, 1, N); blk -= blk.mean()
    for _ in range(int((1 - bright) * 4)): blk = 0.5 * (blk + np.roll(blk, 1))
    out = np.empty((n // N + 2) * N)
    for k in range(len(out) // N):
        out[k * N:(k + 1) * N] = blk
        blk = damp * 0.5 * (blk + np.roll(blk, -1))
    return out[:n]


# ---- feed palette (v2.4, GULIR): a slot reel winding down, a reel locking in place
def sfx_ratchet(seed=76, dur=0.5):
    """A slot reel / odometer: clicks that start fast and slow down, each a hard plastic tick."""
    r = rng(seed); d = max(0.15, dur); m = int(d * SR + 0.05 * SR); out = np.zeros(m)
    t = 0.0; k_ = 0
    while t < d:
        k = int(t * SR); ln = int(0.012 * SR)
        if k + ln > m: break
        tk = np.arange(ln) / SR
        out[k:k + ln] += biquad(r.standard_normal(ln), "bp", 2600 + 400 * r.uniform(), 1.4) * np.exp(-tk / 0.003) * (0.6 + 0.4 * r.uniform())
        rate = lerp_(38, 9, (t / d) ** 0.8); t += 1 / rate; k_ += 1
    return norm(stereo(out), 0.4)


def lerp_(a, b, p):
    return a + (b - a) * p


def sfx_lock(seed=77):
    """A reel locking: a dull thunk, a click and a short bright ring."""
    r = rng(seed); m = int(0.35 * SR); tt = np.arange(m) / SR
    th = np.sin(TAU * np.cumsum(120 + 80 * np.exp(-tt / 0.01)) / SR) * np.exp(-tt / 0.05)
    ck = biquad(r.standard_normal(m), "bp", 3400, 1.2) * np.exp(-tt / 0.004) * 0.8
    ring = np.sin(TAU * 1760 * tt) * np.exp(-tt / 0.08) * 0.18
    return norm(stereo(th + ck + ring), 0.5)


# ---- camcorder palette (v2.4, BIDIK): tape winding, a cassette going in, a tube television switching off
def sfx_rewind(seed=78, dur=0.5):
    """Tape rewinding: a motor whine that climbs with flutter, tape hiss under it, a clunk as it stops."""
    r = rng(seed); d = max(0.2, dur); m = int(d * SR + 0.12 * SR); tt = np.arange(m) / SR
    u = np.clip(tt / d, 0, 1)
    f = (380 + 1100 * u ** 0.7) * (1 + 0.015 * np.sin(TAU * 13 * tt))
    ph = TAU * np.cumsum(f) / SR
    wh = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.where(tt < d, np.minimum(1, tt / 0.04), np.exp(-(tt - d) / 0.02)) * 0.35
    hs = biquad(r.standard_normal(m), "bp", 5000, 0.8) * np.where(tt < d, 0.25, 0.0)
    k = int(d * SR); cl = np.zeros(m); tk = np.arange(m - k) / SR
    cl[k:] = biquad(r.standard_normal(m - k), "bp", 1800, 1.0) * np.exp(-tk / 0.012) + np.sin(TAU * 140 * tk) * np.exp(-tk / 0.04) * 0.6
    return norm(stereo(wh + hs + cl), 0.45)


def sfx_cassette(seed=79):
    """A cassette pushed into a deck: two hard plastic clacks and the door thump."""
    r = rng(seed); m = int(0.3 * SR); tt = np.arange(m) / SR; out = np.zeros(m)
    for d, g in ((0.0, 0.8), (0.045, 1.0)):
        k = int(d * SR); tk = np.arange(m - k) / SR
        out[k:] += biquad(r.standard_normal(m - k), "bp", 2800, 1.3) * np.exp(-tk / 0.006) * g
    out += np.sin(TAU * np.cumsum(110 + 60 * np.exp(-tt / 0.01)) / SR) * np.exp(-tt / 0.05) * 0.5 * (tt > 0.05)
    return norm(stereo(out), 0.5)


def sfx_tvoff(seed=80):
    """A tube television switched off: a soft thump, a high whine that dies, a little crackle of static."""
    r = rng(seed); m = int(0.9 * SR); tt = np.arange(m) / SR
    th = np.sin(TAU * np.cumsum(70 + 50 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.08) * 0.8
    wh = np.sin(TAU * np.cumsum(9200 - 3000 * tt) / SR) * np.exp(-tt / 0.25) * 0.12
    cr = biquad(r.standard_normal(m), "hp", 2500) * (r.uniform(size=m) > 0.985) * np.exp(-tt / 0.3) * 0.8
    st = biquad(r.standard_normal(m), "bp", 4000, 0.7) * np.exp(-tt / 0.04) * 0.4
    return norm(stereo(th + wh + cr + st), 0.5)


# ---- zine palette (v2.4, TEMPEL): paper torn, scissors snipping, a strip of tape pulled off the roll and pressed down
def sfx_rip(seed=81, dur=0.45):
    """Paper torn by hand: a crackle of tiny fibre snaps riding a rough mid-band hiss that rises, then a quick release."""
    r = rng(seed); d = max(0.15, dur); m = int((d + 0.08) * SR); tt = np.arange(m) / SR; x_ = np.clip(tt / d, 0, 1)
    hiss = biquad(r.standard_normal(m), "bp", 1700 + 1500 * r.random(), 0.6) * (0.35 + 0.65 * x_)
    snaps = (r.uniform(size=m) > 0.93 - 0.05 * x_) * r.standard_normal(m)
    snaps = biquad(snaps, "hp", 1800) * 1.6
    e = np.minimum(1, tt / 0.02) * np.where(tt < d, 1.0, np.exp(-(tt - d) / 0.025))
    return norm(stereo((hiss + snaps) * e, r.uniform(-0.3, 0.3)), 0.5)


def sfx_snip(seed=82):
    """Scissors: two blades closing (a metal scrape that ends in a sharp click), twice."""
    r = rng(seed); m = int(0.36 * SR); out = np.zeros(m)
    for k0 in (0.0, 0.17):
        k = int(k0 * SR); ln = int(0.12 * SR); tk = np.arange(ln) / SR
        scrape = biquad(r.standard_normal(ln), "bp", 5200 + 800 * r.random(), 1.2) * np.minimum(1, tk / 0.06) * 0.5
        click = np.zeros(ln); c = int(0.07 * SR)
        click[c:] = (np.sin(TAU * 3100 * tk[:ln - c]) * 0.6 + biquad(r.standard_normal(ln - c), "hp", 3000)) * np.exp(-tk[:ln - c] / 0.006)
        out[k:k + ln] += (scrape * (tk < 0.075) + click) * (1.0 if k0 == 0 else 0.8)
    return norm(stereo(out, r.uniform(-0.2, 0.2)), 0.5)


def sfx_tape(seed=83, dur=0.35):
    """Sticky tape: the strip pulled off the roll (a ripping, sticky crackle) and a soft pat as it is pressed down."""
    r = rng(seed); d = max(0.12, dur); m = int((d + 0.12) * SR); tt = np.arange(m) / SR
    am = 0.5 + 0.5 * np.sign(np.sin(TAU * (60 + 30 * tt / d) * tt))
    pull = biquad(r.standard_normal(m), "bp", 2400, 0.9) * am * (tt < d) * np.minimum(1, tt / 0.03) * 0.8
    pat = np.zeros(m); k = int(d * SR); tk = tt[: m - k]
    pat[k:] = np.sin(TAU * np.cumsum(150 + 120 * np.exp(-tk / 0.008)) / SR) * np.exp(-tk / 0.03) * 0.7
    return norm(stereo(pull + pat), 0.5)



# ---- documentary palette (v2.4, LIPUTAN): rain coming in on the map
def sfx_rain(seed=84, dur=2.0):
    """Rain: a soft wash (low-passed noise that swells in) and a scatter of drops hitting (short band-passed ticks)."""
    r = rng(seed); d = max(0.5, dur); m = int((d + 0.4) * SR); tt = np.arange(m) / SR
    wash = biquad(r.standard_normal(m), "lp", 3200, 0.6) * 0.5 + biquad(r.standard_normal(m), "bp", 7000, 0.5) * 0.15
    drops = biquad((r.uniform(size=m) > 0.9975) * r.standard_normal(m), "bp", 2600, 1.6) * 2.2
    e = np.minimum(1, tt / 0.5) * np.where(tt < d, 1.0, np.exp(-(tt - d) / 0.15))
    return norm(stereo((wash + drops) * e, np.sin(tt * 1.3) * 0.4), 0.42)



# ---- candy palette (v2.4, MANIS): a soft rounded boop, a little run of bells
def sfx_boop(seed=85, pitch=1.0):
    """A soft cartoon boop: a round sine that bends up a fifth with a gentle bounce, no click."""
    m = int(0.24 * SR); tt = np.arange(m) / SR
    f = 520 * pitch * (1 + 0.5 * (1 - np.exp(-tt / 0.035)))
    x = np.sin(TAU * np.cumsum(f) / SR) * np.minimum(1, tt / 0.006) * np.exp(-tt / 0.07)
    return norm(stereo(x + 0.25 * np.sin(TAU * np.cumsum(2 * f) / SR) * np.exp(-tt / 0.03)), 0.45)


def sfx_tile(seed=87, pitch=1.0):
    """A ceramic tile set down on a board: a dry knock, a short low thud and two glassy partials that ring for a moment."""
    r = rng(seed); m = int(0.32 * SR); tt = np.arange(m) / SR
    knock = biquad(r.standard_normal(m), "bp", 1700 * pitch, 1.2) * np.exp(-tt / 0.006)
    thud = np.sin(TAU * np.cumsum(150 * pitch + 90 * np.exp(-tt / 0.01)) / SR) * np.exp(-tt / 0.035)
    ring = sum(np.sin(TAU * f0 * pitch * tt + r.random() * 6) * np.exp(-tt / d) * g for f0, d, g in ((2380, 0.07, 0.3), (3910, 0.045, 0.18)))
    return norm(stereo((knock * 0.9 + thud * 0.7 + ring) * np.minimum(1, tt / 0.0008)), 0.5)


def sfx_flip(seed=88):
    """A card turned over: a quick rising swish of air that ends in a soft paper slap."""
    r = rng(seed); m = int(0.26 * SR); tt = np.arange(m) / SR
    k = np.minimum(1, tt / 0.16)
    sw = biquad(pink(m, seed), "bp", 900, 0.8) * np.sin(np.pi * np.minimum(1, tt / 0.18)) ** 2 * (0.5 + 0.5 * k)
    st = int(0.17 * SR); slap = np.zeros(m); ln = m - st; t2 = np.arange(ln) / SR
    slap[st:] = biquad(r.standard_normal(ln), "bp", 2300, 0.9) * np.exp(-t2 / 0.012) * 1.3
    return norm(stereo(sw * 0.6 + slap, np.sin(tt * 30) * 0.3), 0.42)


def sfx_gores(seed=89, dur=0.6):
    """One line drawn in chalk: a dry gritty scrape whose grain comes in uneven bursts, brighter as the hand speeds up."""
    r = rng(seed); m = int(max(0.12, dur) * SR); tt = np.arange(m) / SR
    grit = biquad(r.standard_normal(m), "bp", 3200, 0.7)
    am = np.clip(biquad(r.standard_normal(m), "lp", 40, 0.7) * 4 + 0.6, 0, None)  # the stick and slip of chalk
    body = biquad(r.standard_normal(m), "bp", 900, 1.2) * 0.35
    env = np.minimum(1, tt / 0.03) * np.minimum(1, (m / SR - tt) / 0.06) * (0.7 + 0.3 * np.sin(np.pi * tt / (m / SR)))
    return norm(stereo((grit * am + body) * env, np.sin(tt * 4) * 0.35), 0.38)


def sfx_morph(seed=90, pitch=1.0):
    """A shape turning into another: two soft detuned sines gliding up a fifth under a breath of air, then settling."""
    m = int(0.7 * SR); tt = np.arange(m) / SR
    g = 1 + 0.5 * (1 - np.exp(-tt / 0.18))
    f = 330 * pitch * g
    tone = np.sin(TAU * np.cumsum(f) / SR) + 0.7 * np.sin(TAU * np.cumsum(f * 1.006) / SR) + 0.25 * np.sin(TAU * np.cumsum(f * 2) / SR)
    air = biquad(pink(m, seed), "bp", 1400, 0.6) * 0.5
    env = np.sin(np.pi * np.minimum(1, tt / 0.7)) ** 1.5
    return norm(stereo((tone * 0.5 + air) * env, np.sin(tt * 3) * 0.4), 0.34)


def sfx_twinkle(seed=86):
    """A sparkle: four little glockenspiel notes running up a major chord, each with a bright inharmonic ring."""
    r = rng(seed); m = int(0.9 * SR); out = np.zeros(m)
    for i, st in enumerate((0, 4, 7, 12)):
        k = int(i * 0.065 * SR); ln = m - k; tk = np.arange(ln) / SR; f0 = 1568 * 2 ** (st / 12)
        out[k:] += sum(np.sin(TAU * f0 * q * tk) * np.exp(-tk / (0.32 / q)) * g for q, g in ((1, 1), (2.76, 0.35), (5.4, 0.12))) * (0.7 + 0.3 * r.random())
    return norm(stereo(out, np.sin(np.arange(m) / SR * 7) * 0.4), 0.36)


SFX = {
    "paper": lambda s, **k: sfx_paper(s, k.get("pitch", 1.0)),
    "page": lambda s, **k: sfx_page(s, k.get("dur", 0.42)),
    "whoosh": lambda s, **k: sfx_whoosh(k.get("dur", 0.5), k.get("dir", 1), s),
    "swoosh": lambda s, **k: sfx_swoosh(s),
    "pop": lambda s, **k: sfx_pop(k.get("pitch", 1.0), s),
    "click": lambda s, **k: sfx_click(s, k.get("pitch", 1.0)),
    "tick": lambda s, **k: sfx_tick(s),
    "impact": lambda s, **k: sfx_impact(s),
    "riser": lambda s, **k: sfx_riser(k.get("dur", 1.2), s),
    "ding": lambda s, **k: sfx_ding(s, k.get("pitch", 1.0)),
    "shimmer": lambda s, **k: sfx_shimmer(s, k.get("dur", 1.2)),
    "snap": lambda s, **k: sfx_snap(s),
    "scribble": lambda s, **k: sfx_scribble(k.get("dur", 0.4), s),
    "glitch": lambda s, **k: sfx_glitch(k.get("dur", 0.3), s),
    # v4 palette
    "shutter": lambda s, **k: sfx_shutter(s, k.get("pitch", 1.0)),
    "focus": lambda s, **k: sfx_focus(s, k.get("pitch", 1.0)),
    "servo": lambda s, **k: sfx_servo(k.get("dur", 0.5), s),
    "recbeep": lambda s, **k: sfx_rec(s),
    "printer": lambda s, **k: sfx_printer(k.get("dur", 0.5), s),
    "register": lambda s, **k: sfx_register(s),
    "clack": lambda s, **k: sfx_clack(s, k.get("pitch", 1.0)),
    "clock": lambda s, **k: sfx_clock(k.get("dur", 1.0), s),
    "projector": lambda s, **k: sfx_projector(k.get("dur", 1.5), s),
    "burn": lambda s, **k: sfx_burn(k.get("dur", 0.8), s),
    "boom": lambda s, **k: sfx_boom(s),
    "typekey": lambda s, **k: sfx_typekey(s, k.get("pitch", 1.0)),
    "carriage": lambda s, **k: sfx_carriage(s),
    "scratch": lambda s, **k: sfx_scratch(s),
    "static": lambda s, **k: sfx_static(k.get("dur", 0.6), s),
    "pin": lambda s, **k: sfx_pin(s),
    "stamp": lambda s, **k: sfx_stamp(s),
    "notify": lambda s, **k: sfx_notify(s, k.get("pitch", 1.0)),
    "crackle": lambda s, **k: sfx_crackle(k.get("dur", 1.5), s),
    "mic": lambda s, **k: sfx_mic(s),
    "flap": lambda s, **k: sfx_flap(k.get("dur", 0.5), s),
    # reels palette (v4.0)
    "air": lambda s, **k: sfx_air(k.get("dur", 0.6), k.get("dir", 1), s, k.get("bright", 1.0)),
    "swish": lambda s, **k: sfx_swish(s, k.get("dur", 0.22), k.get("pitch", 1.0)),
    "swell": lambda s, **k: sfx_swell(k.get("dur", 0.9), s),
    "sub": lambda s, **k: sfx_sub(s, k.get("pitch", 1.0)),
    "bubble": lambda s, **k: sfx_bubble(s, k.get("pitch", 1.0)),
    "tap": lambda s, **k: sfx_tap(s, k.get("pitch", 1.0)),
    "mouse": lambda s, **k: sfx_mouse(s),
    "swipe": lambda s, **k: sfx_swipe(s, k.get("dur", 0.32)),
    # chip palette (v2.4, MISI)
    "blip": lambda s, **k: sfx_blip(s, k.get("pitch", 1.0)),
    "coin": lambda s, **k: sfx_coin(s, k.get("pitch", 1.0)),
    "jump": lambda s, **k: sfx_jump(s),
    "levelup": lambda s, **k: sfx_levelup(s),
    "select": lambda s, **k: sfx_select(s),
    "confirm": lambda s, **k: sfx_confirm(s),
    "warp": lambda s, **k: sfx_warp(k.get("dur", 0.4), k.get("dir", 1), s),
    "hit8": lambda s, **k: sfx_hit8(s),
    "fanfare": lambda s, **k: sfx_fanfare(s),
    "item": lambda s, **k: sfx_item(s),
    # case-file palette (v2.4, BERKAS)
    "slap": lambda s, **k: sfx_slap(s),
    "string": lambda s, **k: sfx_string(k.get("dur", 0.45), s),
    # surau palette (v2.4, SURAU)
    "bedug": lambda s, **k: sfx_bedug(s, k.get("pitch", 1.0)),
    "rebana": lambda s, **k: sfx_rebana(s, k.get("pitch", 1.0)),
    "kentongan": lambda s, **k: sfx_kentongan(s, k.get("pitch", 1.0)),
    "chain": lambda s, **k: sfx_chain(s, k.get("dur", 0.45)),
    # feed palette (v2.4, GULIR)
    "ratchet": lambda s, **k: sfx_ratchet(s, k.get("dur", 0.5)),
    "lock": lambda s, **k: sfx_lock(s),
    # camcorder palette (v2.4, BIDIK)
    "rewind": lambda s, **k: sfx_rewind(s, k.get("dur", 0.5)),
    "cassette": lambda s, **k: sfx_cassette(s),
    "tvoff": lambda s, **k: sfx_tvoff(s),
    # zine palette (v2.4, TEMPEL)
    "rip": lambda s, **k: sfx_rip(s, k.get("dur", 0.45)),
    "snip": lambda s, **k: sfx_snip(s),
    "tape": lambda s, **k: sfx_tape(s, k.get("dur", 0.35)),
    # documentary palette (v2.4, LIPUTAN)
    "rain": lambda s, **k: sfx_rain(s, k.get("dur", 2.0)),
    # candy palette (v2.4, MANIS)
    "boop": lambda s, **k: sfx_boop(s, k.get("pitch", 1.0)),
    "twinkle": lambda s, **k: sfx_twinkle(s),
    "tile": lambda s, **k: sfx_tile(s, k.get("pitch", 1.0)),
    "gores": lambda s, **k: sfx_gores(s, k.get("dur", 0.6)),
    "morph": lambda s, **k: sfx_morph(s, k.get("pitch", 1.0)),
    "flip": lambda s, **k: sfx_flip(s),
}
# Some SFX are "anticipatory": their energy peak sits late, so they start before the visual hit.
PRE_ROLL = {"whoosh": 0.62, "swoosh": 0.62, "riser": 1.0, "page": 0.5, "burn": 0.45,
            "air": 0.55, "swish": 0.45, "swell": 1.0, "swipe": 0.35}
# natural length of the anticipatory sounds when a cue gives no "dur" (the pre-roll is a fraction of it)
DEF_DUR = {"riser": 1.2, "air": 0.6, "swish": 0.22, "swell": 0.9, "swipe": 0.32, "whoosh": 0.5, "swoosh": 0.28}


def render_sfx(cues, total, intensity=1.0):
    """cues: [{t, kind, gain_db?, dur?, dir?, pitch?, typing_until?}] -> stereo buffer."""
    out = np.zeros((int(SR * total) + SR, 2))
    for i, c in enumerate(cues):
        kind = c["kind"]
        if kind not in SFX: continue
        if kind in ("typing", "typewriter"):
            continue
        extra = {k: c[k] for k in ("dur", "dir", "pitch") if k in c}
        x = SFX[kind](c.get("seed", 100 + i), **extra)
        tl = min(len(x), int(0.012 * SR)); x = x.copy(); x[-tl:] *= np.linspace(1, 0, tl)[:, None]  # no click where a sound is cut off
        g = 10 ** (c.get("gain_db", 0) / 20) * intensity
        pre = PRE_ROLL.get(kind, 0) * (c.get("dur", DEF_DUR.get(kind, 0.5)))
        st = int((c["t"] - pre) * SR)
        if st < 0: x = x[-st:]; st = 0
        e = min(len(out), st + len(x)); out[st:e] += x[: e - st] * g
    # typing: a burst of ticks between t and until
    for i, c in enumerate(cues):
        if c["kind"] != "typing": continue
        r = rng(500 + i); t = c["t"]; g = 10 ** (c.get("gain_db", -4) / 20) * intensity
        until = c.get("until", t + c.get("dur", 0.8))  # a looped cue without `until` types for `dur` (0.8 s)
        while t < until:
            x = sfx_tick(int(r.integers(1, 1e6))); st = int(t * SR); e = min(len(out), st + len(x))
            out[st:e] += x[: e - st] * g * r.uniform(0.6, 1.0)
            t += r.uniform(0.055, 0.11)
    # typewriter: heavier key strikes, slower and uneven, a carriage bell when the line ends (typewriter_bell: true)
    for i, c in enumerate(cues):
        if c["kind"] != "typewriter": continue
        r = rng(700 + i); t = c["t"]; g = 10 ** (c.get("gain_db", -6) / 20) * intensity
        c = {**c, "until": c.get("until", t + c.get("dur", 0.8))}
        while t < c["until"]:
            x = sfx_typekey(int(r.integers(1, 1e6)), r.uniform(0.9, 1.1)); st = int(t * SR); e = min(len(out), st + len(x))
            out[st:e] += x[: e - st] * g * r.uniform(0.65, 1.0)
            t += r.uniform(0.085, 0.16)
        if c.get("bell"):
            x = sfx_carriage(800 + i); st = int(c["until"] * SR); e = min(len(out), st + len(x)); out[st:e] += x[: e - st] * g * 0.8
    return out[: int(SR * total)]


# ------------------------------------------------------------------------------------------- music bed
BED_PRESETS = {
    # chords as semitone offsets from A2 (110 Hz) root; progression vi-IV-I-V in C
    "impact": {"bpm": 118, "prog": [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]], "kick": "four", "hat": 16,
               "pluck": True, "pad": 0.35, "bass": 0.55},
    "system": {"bpm": 110, "prog": [[0, 3, 7, 12], [-4, 3, 7, 11], [-7, 0, 4, 9], [-2, 5, 9, 12]], "kick": "four", "hat": 8,
               "pluck": True, "pad": 0.25, "bass": 0.5},
    # STORYTELLER: slow minor i-VI-III-VII, heartbeat kick, no claps or hats, wide pad (suspense under narration)
    "cinematic": {"bpm": 76, "prog": [[0, 3, 7, 12], [-4, 0, 3, 8], [3, 7, 10, 15], [-2, 2, 5, 10]], "kick": "half", "hat": 0,
                  "pluck": False, "pad": 0.8, "bass": 0.3, "clap": False},
    # MOGRAPH MIX: bright major I-V-vi-IV, bouncy plucks
    "playful": {"bpm": 124, "prog": [[3, 7, 10, 15], [-2, 2, 5, 10], [0, 3, 7, 12], [-4, 0, 3, 8]], "kick": "four", "hat": 16,
                "pluck": True, "pad": 0.3, "bass": 0.5},
    # LUMEN: warm premium groove, major 7ths / 9ths, half-time kick, soft plucks and a wide pad
    "lumen": {"bpm": 96, "prog": [[3, 7, 10, 14], [-2, 2, 5, 9], [-4, 0, 3, 10], [-7, -3, 0, 7]], "kick": "half", "hat": 8,
              "pluck": True, "pad": 0.6, "bass": 0.45},
    # DEPTH: modern minimal groove, minor 9ths, half-time kick with claps, soft plucks (premium Reels bed)
    "depth": {"bpm": 100, "prog": [[0, 3, 7, 14], [-4, 0, 7, 10], [-7, 0, 3, 10], [-2, 2, 9, 12]], "kick": "half", "hat": 8,
              "pluck": True, "pad": 0.45, "bass": 0.5},
    # NOTED: unhurried notebook groove, maj7/9 colours, half-time kick, soft hats and plucks, a light pad (lo-fi study feel)
    "note": {"bpm": 86, "prog": [[3, 7, 10, 14], [-4, 0, 3, 10], [-2, 2, 5, 9], [0, 3, 7, 12]], "kick": "half", "hat": 8,
             "pluck": True, "pad": 0.5, "bass": 0.4},
    # ---- v4 beds
    # REC: moody vlog groove, minor 7ths, half-time kick, soft plucks (behind-the-scenes / creator talk)
    "rec": {"bpm": 98, "prog": [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -3, 0, 5], [-2, 2, 5, 9]], "kick": "half", "hat": 8,
                   "pluck": True, "pad": 0.3, "bass": 0.45, "clap": True},
    # ESSAY: documentary pulse, plucked ostinato over a low pad, no hats or claps (explainer narration)
    "essay": {"bpm": 88, "prog": [[0, 3, 7, 12], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]], "kick": "half", "hat": 0,
              "pluck": True, "pad": 0.45, "bass": 0.35, "clap": False, "tick": False},
    # ANALOG: slow electric-piano chords on tape (wow, flutter, hiss), no drums (memories, reflection)
    "analog": {"bpm": 72, "prog": [[3, 7, 10, 14], [-4, 0, 3, 10], [0, 3, 7, 10], [-2, 2, 5, 9]], "kick": "none", "hat": 0,
               "pluck": False, "pad": 0.2, "bass": 0.25, "clap": False, "keys": "ep", "tape": 0.7},
    # TALLY: tight counting groove, clock-tick woodblock on the 8ths, staccato bass (numbers, time, money)
    "tally": {"bpm": 112, "prog": [[0, 3, 7, 10], [0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9]], "kick": "half", "hat": 8,
              "pluck": True, "pad": 0.2, "bass": 0.55, "clap": False, "tick": True},
    # PODCAST: laid-back studio groove, electric piano, half-time kick, very light (sits far under conversation)
    "podcast": {"bpm": 84, "prog": [[3, 7, 10, 14], [-2, 2, 5, 9], [0, 3, 7, 12], [-4, 0, 3, 10]], "kick": "half", "hat": 8,
                "pluck": False, "pad": 0.25, "bass": 0.4, "clap": True, "keys": "ep", "tape": 0.25},
    # ---- v2.3 podcast-clip beds
    # REFLECT (RENUNG): slow minor electric-piano chords over a wide pad, no drums, a little tape (quiet reflection)
    "reflect": {"bpm": 68, "prog": [[0, 3, 7, 14], [-4, 0, 3, 10], [3, 7, 10, 14], [-2, 2, 5, 12]], "kick": "none", "hat": 0,
                "pluck": False, "pad": 0.75, "bass": 0.25, "clap": False, "keys": "ep", "tape": 0.2},
    # NIGHT (PIJAR): dark minor 9ths, half-time kick, no claps, a deep pad and bass (neon night drive)
    "night": {"bpm": 90, "prog": [[0, 3, 7, 14], [-4, 0, 7, 10], [-7, -3, 0, 7], [-2, 2, 5, 10]], "kick": "half", "hat": 8,
              "pluck": False, "pad": 0.7, "bass": 0.55, "clap": False},
    "editorial": {"bpm": 92, "prog": [[3, 7, 10, 14], [-4, 0, 3, 7], [0, 3, 7, 10], [-2, 2, 5, 9]], "kick": "half", "hat": 8,
                  "pluck": False, "pad": 0.55, "bass": 0.35},
    # ---- v2.4 theme beds
    # QUEST (MISI): a bright chip-tune groove, major I-V-vi-IV, a pulse arpeggio on 16ths over a triangle bass, half-time kick
    "quest": {"bpm": 118, "prog": [[3, 7, 10, 15], [-2, 2, 5, 10], [0, 3, 7, 12], [-4, 0, 3, 8]], "kick": "half", "hat": 8,
              "pluck": False, "pad": 0.0, "bass": 0.42, "clap": True, "chip": True},
    # CASE (BERKAS): slow minor tension, i-VI-iv-V, a clock woodblock on the 8ths, a heartbeat kick, dark electric piano
    "case": {"bpm": 84, "prog": [[0, 3, 7, 12], [-4, 0, 3, 8], [-7, -4, 0, 5], [-5, -1, 2, 7]], "kick": "half", "hat": 0,
             "pluck": False, "pad": 0.5, "bass": 0.4, "clap": False, "tick": True, "keys": "ep", "tape": 0.15},
    # SURAU: an evening courtyard: Hijaz colour (I-bII-vii-I on A), a plucked oud arpeggio, a soft rebana dum-tak, a warm pad
    "surau": {"bpm": 80, "prog": [[0, 4, 7, 12], [1, 5, 8, 13], [-2, 1, 5, 10], [0, 4, 7, 12]], "kick": "none", "hat": 0,
              "pluck": False, "pad": 0.42, "bass": 0.18, "clap": False, "oud": True, "rebana": True},
    # SCROLL (GULIR): a clean minimal groove, four-on-the-floor, tight hats on the 16ths, a clock tick, mono plucks, little pad
    "scroll": {"bpm": 122, "prog": [[0, 3, 7, 10], [0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9]], "kick": "four", "hat": 16,
               "pluck": True, "pad": 0.12, "bass": 0.5, "clap": True, "tick": True},
    # ZINE (TEMPEL): a bedroom DIY groove: a strummed nylon guitar (down, down-up, up-down-up), a dry kick and claps, a round bass
    "zine": {"bpm": 104, "prog": [[3, 7, 10, 15], [-2, 2, 5, 10], [0, 3, 7, 12], [-4, 0, 3, 8]], "kick": "half", "hat": 8,
             "pluck": False, "pad": 0.1, "bass": 0.34, "clap": True, "strum": True, "tape": 0.3},
    # DOCU (LIPUTAN): a documentary underscore: a felt piano figure on the 8ths, a low pulse, a wide pad, no drums but a soft tick
    "docu": {"bpm": 88, "prog": [[0, 3, 7, 14], [-4, 0, 7, 10], [3, 7, 10, 14], [-2, 2, 5, 9]], "kick": "none", "hat": 0,
             "pluck": False, "pad": 0.38, "bass": 0.3, "clap": False, "felt": True, "tick": True},
    # CANDY (MANIS): a sweet bedroom-pop groove: glockenspiel on the 8ths, a bouncy bass, soft claps, a light pad
    "candy": {"bpm": 112, "prog": [[3, 7, 10, 15], [-2, 2, 5, 10], [0, 3, 7, 12], [-4, 0, 3, 8]], "kick": "half", "hat": 8,
              "pluck": False, "pad": 0.2, "bass": 0.38, "clap": True, "bell": True},
    # BENTO (UBIN): a clean product-tour groove: a marimba figure on the 8ths, a round bass, a light kick and rim ticks
    "bento": {"bpm": 100, "prog": [[0, 4, 7, 11], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7]], "kick": "half", "hat": 0,
              "pluck": False, "pad": 0.14, "bass": 0.36, "clap": False, "mallet": True, "tick": True},
    # GARIS (GORES): a quiet night underscore: a slow heartbeat (lub-dub) instead of drums, glass notes on the half bar,
    # a dark pad and a low bass
    "garis": {"bpm": 72, "prog": [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -3, 0, 5], [-2, 2, 5, 9]], "kick": "none", "hat": 0,
              "pluck": False, "pad": 0.4, "bass": 0.22, "clap": False, "glass": True, "heartbeat": True},
    # HOME (BIDIK): a home-video lo-fi groove on worn tape: electric piano, half-time kick, soft claps, heavy wow and hiss
    "home": {"bpm": 82, "prog": [[3, 7, 10, 14], [-2, 2, 5, 9], [-4, 0, 3, 10], [0, 3, 7, 12]], "kick": "half", "hat": 8,
             "pluck": False, "pad": 0.3, "bass": 0.4, "clap": True, "keys": "ep", "tape": 0.9},
}


def hz(semi):
    return 110.0 * 2 ** (semi / 12)


def kick(n):
    t = np.arange(n) / SR
    f = 48 + 110 * np.exp(-t / 0.035)
    return np.sin(TAU * np.cumsum(f) / SR) * env_ad(n, 0.001, 0.18)


def clap(n, seed):
    x = biquad(rng(seed).standard_normal(n), "bp", 1500, 0.8)
    e = env_ad(n, 0.001, 0.06)
    for d in (0.008, 0.017):  # flam
        k = int(d * SR); e[k:] += env_ad(n - k, 0.001, 0.05) * 0.6
    return x * e * 0.6


def hat(n, seed, open_=False):
    x = biquad(biquad(rng(seed).standard_normal(n), "hp", 6500), "lp", 11000)
    return x * env_ad(n, 0.0005, 0.09 if open_ else 0.022) * 0.16


def saw(f, t, detune=0.0):
    out = np.zeros_like(t)
    for d in (-detune, 0, detune):
        ph = (f * (1 + d) * t) % 1.0
        out += 2 * ph - 1
    return out / 3


def make_bed(style, total, hit_at=None, break_at=None, seed=11):
    p = BED_PRESETS.get(style, BED_PRESETS["impact"])
    bpm = p["bpm"]; beat = 60 / bpm; bar = 4 * beat
    n = int(SR * (total + 2)); L = np.zeros(n); R = np.zeros(n)
    drums = np.zeros(n); music = np.zeros(n); bass_bus = np.zeros(n); chipb = np.zeros(n)
    r = rng(seed)
    nbeats = int(total / beat) + 2
    end_drums = break_at if break_at is not None else total + 9
    for b in range(nbeats):
        t0 = b * beat
        if t0 >= end_drums and (hit_at is None or t0 < hit_at): continue
        if hit_at is not None and t0 > hit_at + 0.01: break
        st = int(t0 * SR)
        if p["kick"] == "four" or (p["kick"] == "half" and b % 2 == 0):
            k = kick(int(0.4 * SR)); e = min(n, st + len(k)); drums[st:e] += k[: e - st] * 0.75
        if p.get("heartbeat") and b % 2 == 0:  # lub-dub: a soft low kick and a lighter one a sixth of a beat later
            for off, g in ((0.0, 0.55), (beat * 0.32, 0.36)):
                ss = st + int(off * SR); k = biquad(kick(int(0.35 * SR)), "lp", 220, 0.7); e = min(n, ss + len(k))
                if e > ss: drums[ss:e] += k[: e - ss] * g
        if p.get("clap", True) and b % 4 in (1, 3):
            c = clap(int(0.3 * SR), seed + b); e = min(n, st + len(c)); drums[st:e] += c[: e - st] * 0.4
        steps = p["hat"] // 4
        for s in range(steps):
            ts = t0 + s * beat / steps; ss = int(ts * SR)
            h = hat(int(0.12 * SR), seed * 7 + b * 16 + s, open_=(steps >= 2 and s == steps // 2 and b % 2 == 1))
            vel = (0.55 if s % 2 else 0.85) * r.uniform(0.85, 1)
            e = min(n, ss + len(h)); drums[ss:e] += h[: e - ss] * vel
    nbars = int(total / bar) + 2
    for k in range(nbars):
        ch = p["prog"][k % len(p["prog"])]
        t0 = k * bar; st = int(t0 * SR); ln = int(bar * SR)
        if st >= n: break
        ln = min(ln, n - st); t = np.arange(ln) / SR
        pad = sum(saw(hz(s + 12), t, 0.004) for s in ch) / len(ch)
        pad = biquad(pad, "lp", 1800, 0.6) * np.minimum(1, t / 0.25) * p["pad"] * 2.2
        music[st:st + ln] += pad
        # bass: 8th-note pulses on the root (chip beds: a triangle on root / octave instead, below)
        for q in range(0 if p.get("chip") else 8):
            qs = int(q * beat / 2 * SR); ql = int(beat / 2 * SR)
            if qs + ql > ln: break
            tq = np.arange(ql) / SR
            f = hz(ch[0] - 12)
            note = (np.sin(TAU * f * tq) + 0.3 * np.sin(TAU * 2 * f * tq)) * env_ad(ql, 0.004, 0.16)
            bass_bus[st + qs: st + qs + ql] += note * p["bass"]
        if p.get("keys") == "ep":  # electric piano comping: chord on 1 and the "and" of 2, FM bell attack, long decay
            for at, vel in ((0.0, 1.0), (beat * 1.5, 0.7), (beat * 3.0, 0.55)):
                qs = int(at * SR); ql = min(int(beat * 2.2 * SR), ln - qs)
                if ql <= 0: continue
                tq = np.arange(ql) / SR
                for j, sn in enumerate(ch):
                    f = hz(sn + 12)
                    mod = 1.3 * np.exp(-tq / 0.25) * np.sin(TAU * f * tq)
                    note = (np.sin(TAU * f * tq + mod) + 0.18 * np.sin(TAU * 2 * f * tq)) * env_ad(ql, 0.004 + 0.006 * j, 0.85)
                    music[st + qs: st + qs + ql] += note * 0.32 * vel / len(ch) * 2.4
        if p.get("tick"):  # clock woodblock on every 8th, accent on the beat
            for q in range(8):
                qs = int(q * beat / 2 * SR); ql = int(0.05 * SR)
                if qs + ql > ln: break
                x = sfx_clack(seed * 13 + k * 8 + q, 1.25 if q % 2 == 0 else 1.0)[:ql, 0]
                music[st + qs: st + qs + len(x)] += x * (0.32 if q % 2 == 0 else 0.2)
        if p.get("oud"):  # plucked oud: the chord tones in a slow figure, an octave up, some notes softer
            for bt, ix, vel in ((0, 0, 1.0), (0.5, 2, 0.55), (1.0, 1, 0.75), (2.0, 3, 0.85), (2.5, 2, 0.5), (3.0, 1, 0.7), (3.5, 0, 0.45)):
                qs = int(bt * beat * SR); ql = min(int(beat * 1.8 * SR), ln - qs)
                if ql <= 0: continue
                nt = ks(hz(ch[ix % len(ch)] + 12), ql / SR, seed * 31 + k * 8 + int(bt * 2), 0.55, 0.993)
                nt = biquad(nt, "lp", 3400, 0.7) + 0.4 * biquad(nt, "bp", 420, 1.0)
                music[st + qs: st + qs + ql] += nt * 0.34 * vel
        if p.get("rebana"):  # frame drum: dum . tak tak dum . tak (tak)
            for bt, pt, vel in ((0, 0.5, 1.0), (1, 1.0, 0.75), (1.5, 1.05, 0.45), (2, 0.5, 0.8), (3, 1.0, 0.75), (3.5, 1.05, 0.4)):
                qs = int(bt * beat * SR)
                x = sfx_rebana(seed * 17 + k * 8 + int(bt * 2), pt)[:, 0]
                e = min(len(x), ln - qs)
                if e > 0: drums[st + qs: st + qs + e] += x[:e] * 0.45 * vel
        if p.get("bell"):  # glockenspiel: chord tones two octaves up on the 8ths (a rising figure), bright inharmonic partials
            for q, ix in enumerate((0, 1, 2, 3, 2, 1, 2, 0)):
                if q in (3, 7) and k % 2: continue
                qs = int(q * beat / 2 * SR); ql = min(int(0.7 * SR), ln - qs)
                if ql <= 0: continue
                tt_ = np.arange(ql) / SR; f0 = hz(ch[ix % len(ch)] + 24)
                nt = sum(np.sin(TAU * f0 * qq * tt_) * np.exp(-tt_ / (0.35 / qq)) * g for qq, g in ((1, 1), (2.76, 0.3), (5.4, 0.08)))
                music[st + qs: st + qs + ql] += nt * np.minimum(1, tt_ / 0.002) * (0.16 if q % 2 else 0.21)
        if p.get("glass"):  # glass: a pure sine two octaves up on beats 1 and 3, a slow ring with a faint inharmonic shimmer
            for q, ix in ((0, 2), (2, 3)):
                qs = int(q * beat * SR); ql = min(int(beat * 2.4 * SR), ln - qs)
                if ql <= 0: continue
                tt_ = np.arange(ql) / SR; f0 = hz(ch[ix % len(ch)] + 24)
                nt = (np.sin(TAU * f0 * tt_) + 0.12 * np.sin(TAU * f0 * 2.98 * tt_) * np.exp(-tt_ / 0.4)) * np.exp(-tt_ / 1.1) * np.minimum(1, tt_ / 0.004)
                music[st + qs: st + qs + ql] += nt * (0.16 if q else 0.2)
        if p.get("mallet"):  # marimba: wooden bars, a bright 4th-partial strike over a short round tone, a skipping figure
            for q, ix in enumerate((0, 2, 1, 3, 0, 2, 3, 1)):
                if q == 5 and k % 2 == 0: continue
                qs = int(q * beat / 2 * SR); ql = min(int(0.6 * SR), ln - qs)
                if ql <= 0: continue
                tt_ = np.arange(ql) / SR; f0 = hz(ch[ix % len(ch)] + 12)
                nt = np.sin(TAU * f0 * tt_) * np.exp(-tt_ / 0.28) + 0.4 * np.sin(TAU * 3.93 * f0 * tt_) * np.exp(-tt_ / 0.025)
                music[st + qs: st + qs + ql] += nt * np.minimum(1, tt_ / 0.0015) * (0.2 if q % 2 else 0.26)
        if p.get("felt"):  # felt piano: chord tones in a rising-falling 8th-note figure, soft hammer, quick damping
            for q, ix in enumerate((0, 2, 1, 3, 2, 1, 3, 2)):
                qs = int(q * beat / 2 * SR); ql = min(int(beat * 1.4 * SR), ln - qs)
                if ql <= 0: continue
                tt_ = np.arange(ql) / SR; f0 = hz(ch[ix % len(ch)] + 12)
                nt = (np.sin(TAU * f0 * tt_) + 0.35 * np.sin(TAU * 2 * f0 * tt_) + 0.1 * np.sin(TAU * 3 * f0 * tt_)) * np.exp(-tt_ / 0.55) * np.minimum(1, tt_ / 0.012)
                music[st + qs: st + qs + ql] += biquad(nt, "lp", 1800, 0.7) * (0.2 if q % 2 else 0.27)
        if p.get("strum"):  # strummed guitar: each stroke = the chord tones a few ms apart (down = low to high, up = reversed)
            for bt, dn, vel in ((0, 1, 1.0), (1.0, 1, 0.75), (1.5, 0, 0.5), (2.5, 0, 0.55), (3.0, 1, 0.8), (3.5, 0, 0.5)):
                qs0 = int(bt * beat * SR)
                tones = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[1] + 24]
                for j, sn_ in enumerate(tones if dn else tones[::-1][:3]):
                    qs = qs0 + int(j * 0.012 * SR); ql = min(int(beat * 1.6 * SR), ln - qs)
                    if ql <= 0: continue
                    nt = ks(hz(sn_), (ql + 2) / SR, seed * 41 + k * 16 + int(bt * 2) * 5 + j, 0.5, 0.992)[:ql]
                    nt = biquad(nt, "lp", 2900, 0.7) + 0.3 * biquad(nt, "bp", 260, 0.9)
                    music[st + qs: st + qs + ql] += nt * 0.4 * vel
        if p.get("chip"):  # chip-tune: a pulse (25 %) arpeggio on the 16ths two octaves up, a triangle bass on the 8ths
            for q in range(16):
                qs = int(q * beat / 4 * SR); ql = int(beat / 4 * SR * 0.9)
                if qs + ql > ln: break
                sn_ = ch[[0, 1, 2, 3, 2, 1, 2, 3][q % 8] % len(ch)] + 24
                chipb[st + qs: st + qs + ql] += pulse(hz(sn_), ql, 0.25) * env_ad(ql, 0.002, 0.07) * 0.16
            for q in range(8):
                qs = int(q * beat / 2 * SR); ql = int(beat / 2 * SR * 0.85)
                if qs + ql > ln: break
                x = tri(hz(ch[0] + (12 if q % 2 else 0)), ql) * np.minimum(1, np.arange(ql) / SR / 0.003)
                rl = int(0.01 * SR); x[-rl:] *= np.linspace(1, 0, rl)
                bass_bus[st + qs: st + qs + ql] += x * p["bass"]
        if p["pluck"]:
            pattern = [0, 2, 1, 3, 2, 1, 3, 2]
            for q in range(8):
                qs = int((q * beat / 2 + beat / 4) * SR) if q % 2 else int(q * beat / 2 * SR)
                ql = int(0.35 * SR)
                if qs + ql > ln: break
                tq = np.arange(ql) / SR
                f = hz(ch[pattern[q] % len(ch)] + 24)
                note = (saw(f, tq) * 0.6 + np.sin(TAU * f * tq) * 0.4) * env_ad(ql, 0.002, 0.07)
                music[st + qs: st + qs + ql] += biquad(note, "lp", 3600, 0.8) * 0.5
    if p.get("chip"): music += biquad(chipb, "lp", 5200, 0.7)
    # sidechain "pump" on music+bass from the kick grid
    tt = np.arange(n) / SR
    ph = (tt % beat) / beat
    pump = 0.45 + 0.55 * np.minimum(1, ph / 0.42) ** 1.4
    if p["kick"] == "half": pump = 0.7 + 0.3 * pump
    music *= pump; bass_bus *= pump
    mix = drums * 0.8 + music + bass_bus
    # intro: low-pass sweep over the first bar so the hook breathes, then full
    intro = min(bar, total * 0.25)
    k_end = int(intro * SR)
    if k_end > 0:
        lp = biquad(mix[:k_end], "lp", 900, 0.7)
        w = np.clip(np.arange(k_end) / k_end, 0, 1) ** 1.5
        mix[:k_end] = lp * (1 - w) + mix[:k_end] * w
    # final hit + ring out
    if hit_at is not None:
        hs = int(hit_at * SR)
        mix[hs:] *= np.exp(-np.arange(n - hs) / SR / 0.25)
        ch = p["prog"][0]
        ring_len = int(min(2.5, total - hit_at + 0.6) * SR)
        if ring_len > 0:
            t = np.arange(ring_len) / SR
            ring = (sum(pulse(hz(s + 24), ring_len, 0.5) for s in ch) * 0.6 if p.get("chip") else sum(saw(hz(s + 12), t, 0.005) for s in ch)) / len(ch)
            ring = biquad(ring, "lp", 2200, 0.6) * env_ad(ring_len, 0.005, 0.9) * 0.6
            ring += kick(ring_len) * 1.0
            e = min(n, hs + ring_len); mix[hs:e] += ring[: e - hs]
    if p.get("tape"):  # tape: slow wow + flutter via a modulated delay line, gentle top roll-off, hiss
        amt = float(p["tape"]); tt_ = np.arange(n) / SR
        d = 22 + amt * (14 * np.sin(TAU * 0.55 * tt_) + 3 * np.sin(TAU * 6.3 * tt_))
        idx = np.clip(np.arange(n) - d, 0, n - 1); i0 = np.floor(idx).astype(int); fr = idx - i0
        mix = mix[i0] * (1 - fr) + mix[np.minimum(i0 + 1, n - 1)] * fr
        mix = biquad(mix, "lp", 7600 - 2400 * amt, 0.6)
        mix += biquad(rng(seed + 99).standard_normal(n), "hp", 3500) * 0.012 * amt
    mix = mix[: int(total * SR)]
    fade = int(0.4 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade) ** 2
    st = stereo(mix)
    # light stereo width from a short delay on the right channel
    d = int(0.011 * SR); st[d:, 1] = 0.85 * st[d:, 1] + 0.15 * st[:-d, 0]
    return norm(st, 0.8), bpm


# ------------------------------------------------------------------------------------------- I/O + mix
def read_wav(path):
    """Any audio -> float32 stereo @48k via ffmpeg."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(pcm.shape[1] if pcm.ndim == 2 else 1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def ffmpeg_af(src, dst, af):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", af, "-ar", str(SR), str(dst)], check=True)


def loudnorm(src, dst, target=-14.0, tp=-1.0, lra=11.0):
    """Two-pass EBU R128 normalisation (linear when possible)."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af",
                        f"loudnorm=I={target}:TP={tp}:LRA={lra}:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    js = r.stderr[r.stderr.rfind("{"): r.stderr.rfind("}") + 1]
    m = json.loads(js)
    af = (f"loudnorm=I={target}:TP={tp}:LRA={lra}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    ffmpeg_af(src, dst, af + f",aresample={SR}")
    return m


def lufs_of(x, tmp):
    """Integrated loudness (EBU R128) of a buffer, measured by ffmpeg."""
    f = Path(tmp) / "_meter.wav"
    write_wav(f, x / max(1.0, float(np.max(np.abs(x)))))
    scale = max(1.0, float(np.max(np.abs(x))))
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    vals = [l for l in r.stderr.splitlines() if l.strip().startswith("I:")]
    val = float(vals[-1].split()[1]) if vals else -70.0
    return val + 20 * math.log10(scale)


def envelope(x, attack=0.02, release=0.25):
    mono = np.abs(x).mean(1) if x.ndim == 2 else np.abs(x)
    hop = 240; n = len(mono) // hop
    fr = mono[: n * hop].reshape(n, hop).max(1)
    e = np.zeros(n); a = math.exp(-hop / (attack * SR)); r_ = math.exp(-hop / (release * SR)); s = 0
    for i, v in enumerate(fr):
        s = a * s + (1 - a) * v if v > s else r_ * s + (1 - r_) * v
        e[i] = s
    out = np.repeat(e, hop) if n else np.zeros(0)
    if len(out) < len(mono): out = np.pad(out, (0, len(mono) - len(out)), mode="edge" if len(out) else "constant")
    return out[: len(mono)]


def load_music_file(path, total, tmp):
    """User-supplied track (their licence): decoded to 48 kHz stereo, looped if short, 0.4 s fade-in,
    1.5 s fade-out at the end of the edit."""
    dst = Path(tmp) / "user_music.wav"
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s16le", str(dst)],
                       capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"could not decode music file {path}: {r.stderr[-400:]}")
    x = read_wav(dst)
    n = int(total * SR)
    if len(x) < n:
        reps = int(np.ceil(n / max(1, len(x))))
        x = np.concatenate([x] * reps)
    x = x[:n].copy()
    fi, fo = int(0.4 * SR), int(min(1.5, total / 3) * SR)
    x[:fi] *= np.linspace(0, 1, fi)[:, None]
    x[n - fo:] *= np.linspace(1, 0, fo)[:, None]
    return x


def mix(voice_wav, total, cues, out_wav, style="impact", music=True, music_db=-17.0, sfx_db=-6.0,
        sfx_intensity=1.0, music_hit_at=None, music_break_at=None, voice_offset=0.0, lufs=-14.0, tmp=None, music_file=None):
    tmp = Path(tmp or tempfile.mkdtemp()); tmp.mkdir(parents=True, exist_ok=True)
    # 1) voice clean-up chain (keeps the original voice, only cleans and levels it)
    vclean = tmp / "voice_clean.wav"
    ffmpeg_af(voice_wav, vclean, "highpass=f=75,equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.0:g=2.5,"
                                 "acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=3dB,"
                                 "alimiter=limit=0.95:level=false")
    v = read_wav(vclean)
    n = int(total * SR)
    voice = np.zeros((n, 2)); off = int(voice_offset * SR)
    e = min(n, off + len(v)); voice[off:e] = v[: e - off]
    vrms = np.sqrt(np.mean(voice[np.abs(voice).mean(1) > 1e-3] ** 2)) if np.any(np.abs(voice) > 1e-3) else 0.1
    bus = voice.copy()
    info = {"voice_rms_dbfs": round(20 * math.log10(vrms + 1e-9), 2)}
    if music:
        if music_file:
            bed, bpm = load_music_file(music_file, total, tmp), None
        else:
            bed, bpm = make_bed(style, total, hit_at=music_hit_at, break_at=music_break_at)
        bed = bed[:n] if len(bed) >= n else np.pad(bed, ((0, n - len(bed)), (0, 0)))
        # level the bed by perceived loudness (LUFS), not RMS: the kick/bass dominate RMS but barely count to the ear
        v_l, b_l = lufs_of(voice, tmp), lufs_of(bed, tmp)
        bed *= 10 ** ((v_l + music_db - b_l) / 20)
        env = envelope(voice); env = env / (np.percentile(env[env > 1e-4], 90) + 1e-9) if np.any(env > 1e-4) else env
        duck = 1 - 0.45 * np.clip(env, 0, 1)  # about -5 dB more while the person speaks
        bus += bed * duck[:, None]
        info.update({"music": ("user file " + Path(music_file).name) if music_file else style, "bpm": bpm, "music_lu_rel_voice_unducked": music_db, "voice_lufs_pre": round(v_l, 1)})
    if cues:
        fx = render_sfx(cues, total, sfx_intensity)
        frms = np.sqrt(np.mean(fx[np.abs(fx).mean(1) > 1e-3] ** 2)) + 1e-9 if np.any(np.abs(fx) > 1e-3) else 1
        bus += fx * (vrms / frms) * 10 ** (sfx_db / 20)
        info["sfx_cues"] = len(cues)
    pre = tmp / "premix.wav"; write_wav(pre, bus / max(1.0, np.max(np.abs(bus)) / 0.98))
    # peak control before loudness: when a burst (boom, burn, impact) would sit above -2.5 dBTP once the mix is raised to
    # the target, a 4x-oversampled limiter shaves just those peaks, so loudnorm stays linear and reaches -14 LUFS
    pre_l = lufs_of(read_wav(pre), tmp)
    ceiling = -2.5 - (lufs - pre_l)  # dBFS on the premix that lands at -2.5 dBTP after the gain
    if ceiling < 0:
        lim = tmp / "premix_lim.wav"
        ffmpeg_af(pre, lim, f"aresample=192000,alimiter=limit={10 ** (ceiling / 20):.4f}:attack=1:release=60:level=false,aresample={SR}")
        pre = lim; info["peak_limit_db"] = round(ceiling, 2)
    # -1.6 dBTP on the WAV leaves headroom for the AAC encoder's inter-sample overshoot (delivered file stays <= -1 dBTP)
    m = loudnorm(pre, out_wav, target=lufs, tp=-1.6)
    info["premix_lufs"] = float(m["input_i"])
    return info


def demo(out):
    parts = []
    for k in ["whoosh", "swoosh", "pop", "click", "tick", "impact", "riser", "ding", "shimmer", "snap", "scribble", "glitch", "paper", "page"]:
        x = SFX[k](42); parts += [x, np.zeros((int(0.35 * SR), 2))]
    write_wav(out, np.concatenate(parts) * 0.9)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--demo"); ap.add_argument("--bed"); ap.add_argument("--dur", type=float, default=16)
    ap.add_argument("out", nargs="?")
    a = ap.parse_args()
    if a.demo: demo(a.demo); print("wrote", a.demo); return
    if a.bed and a.out:
        x, bpm = make_bed(a.bed, a.dur, hit_at=a.dur - 1.6); write_wav(a.out, x); print("wrote", a.out, bpm, "bpm"); return
    ap.print_help()


if __name__ == "__main__":
    main()
