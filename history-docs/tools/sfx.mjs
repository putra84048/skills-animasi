#!/usr/bin/env node
// Desk sounds for the Case File documentary, made in code: paper slap-downs and red pins, typewriter keys on every
// typed tape and card, rubber stamps, the red pen, red strings pulled taut, rolling numbers, the folder turning,
// soft camera air, map pins and routes, and the living props (candle, clock, ship, train, gunshot, snow, compass,
// hourglass, fire, coins), with seamless loops for the props that keep sounding. Plus an optional room tone.
// Every sound is seeded: the same cue always sounds the same, and each hit of a type is a slightly different take.
// A project can swap any cue type for its own file (projects/<slug>/sounds/sounds.json, e.g. from Epidemic Sound).
//
//   node tools/sfx.mjs list              cue types and their Epidemic Sound search words
//   node tools/sfx.mjs preview <dir>     one WAV per cue type (three takes each, loops 8 s) for listening
//   node tools/sfx.mjs credits projects/<slug>   writes the Sounds section of the project's CREDITS.md
//
// API: synth(type, variant, sr, {dur, text, cps, steps}) -> Float32Array
//      cuesFromChapter(ch) -> [{t, type, gain, dur?, text?, cps?, steps?}]   cueSound(cue, take, sr) -> {x, i0}
//      bedLoop(type, variant, sr) -> the seamless loop of a bed      typeLen(text, cps) -> seconds of a typed line
//      buildSfxTrack({chapters, total, sr, projectDir}) -> Float32Array (with .counts and .from)
import {existsSync, readFileSync, writeFileSync, mkdirSync, statSync} from 'node:fs';
import {join, resolve, basename, extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {ffmpeg} from './ff.mjs';
import {measureLufs, readWavF32} from './loud.mjs';

// ---------- the cue types ----------
// lead: seconds from the start of the sound to its hit point (the cue time is the hit)
// level: design loudness in dB against the slap; dur: default length for the stroke-type sounds
// pre: seconds of silence in front of a sound that starts on its hit, so the fade-in never softens the attack
// loop: a bed that runs for the cue's dur, made from a seamless loop (fadeIn / fadeOut in seconds)
export const CUES = {
  slap:    {lead: 0.035, level: 0,   what: 'photo, card or map sheet slaps down on the desk (paper + soft thump)', search: ['photo dropped on desk', 'paper drop on table', 'paper slap']},
  pin:     {lead: 0.003, level: -6,  what: 'red pin pushed in (prints, cards, maps, map places)', search: ['push pin into cork', 'pin board', 'thumbtack']},
  type:    {lead: 0,     pre: 0.004, level: -13, what: 'typewriter keys typing a tape or card, one key per letter; a soft carriage zip after a long line', search: ['typewriter typing', 'typewriter keys', 'old typewriter']},
  stamp:   {lead: 0.008, level: -1,  what: 'rubber stamp thud', search: ['rubber stamp', 'stamp on paper', 'office stamp']},
  ring:    {lead: 0,     level: -9,  dur: 0.45, what: 'red pen circles a detail or underlines a quote', search: ['pen circle on paper', 'marker pen stroke', 'pen scribble']},
  string:  {lead: 0.3,   level: -7,  what: 'red string pulled taut pin to pin (a soft pull, then a short twang)', search: ['string pluck', 'rope twang', 'thread pulled tight']},
  roll:    {lead: 0,     pre: 0.004, level: -7,  dur: 1.4, what: 'a number, year or calendar day rolls to its value', search: ['mechanical counter', 'number wheel spin', 'odometer roll']},
  page:    {lead: 0,     level: -3,  dur: 0.65, what: 'the chapter folder slides away or slides in', search: ['newspaper page turn', 'paper sheet slide', 'page flip']},
  whoosh:  {lead: 0,     level: -13, dur: 1.8, what: 'very soft air under a long camera glide or map flight', search: ['soft air whoosh', 'subtle swish', 'gentle air pass']},
  route:   {lead: 0,     level: -10, dur: 2.0, what: 'red route drawn in pen on the map', search: ['pen writing on paper', 'fountain pen drawing', 'pen scratch on paper']},
  // living props
  match:   {lead: 0.1,   level: -6,  what: 'candle: a match strikes and flares', search: ['match strike', 'match ignite', 'lighting a match']},
  flame:   {lead: 0,     level: -22, loop: true, fadeIn: 0.25, fadeOut: 0.12, what: 'candle: soft flame while it is lit', search: ['candle flame', 'candle burning', 'small flame quiet']},
  blowout: {lead: 0,     level: -8,  what: 'candle: blown out', search: ['blow out candle', 'candle extinguish', 'breath blow']},
  sweep:   {lead: 0,     pre: 0.004, level: -10, dur: 0.7, what: 'clock: the minute hand sweeps to the time', search: ['clock hands winding', 'clock gear ratchet', 'watch winding']},
  tick:    {lead: 0,     pre: 0.004, level: -15, what: 'clock: one tick each second', search: ['clock tick', 'single clock tick', 'pocket watch tick']},
  whirr:   {lead: 0,     level: -10, dur: 1.8, what: 'clock: the hands spin fast (time passing)', search: ['clockwork whirr', 'gear mechanism spin', 'clock spinning fast']},
  creak:   {lead: 0,     level: -12, what: 'ship: the wooden hull creaks', search: ['wooden ship creak', 'wood creak', 'boat hull creak']},
  ship:    {lead: 0,     level: -17, loop: true, fadeIn: 0.4, fadeOut: 0.6, what: 'ship: water laps against the hull', search: ['water lapping boat', 'waves on hull', 'gentle water lap']},
  train:   {lead: 0,     level: -16, loop: true, fadeIn: 0.5, fadeOut: 0.6, what: 'train: steam chug rhythm and rails', search: ['steam train chugging', 'steam locomotive', 'train chug']},
  whistle: {lead: 0,     level: -8,  what: 'train: one steam whistle', search: ['steam train whistle', 'locomotive whistle distant', 'steam whistle']},
  gunshot: {lead: 0,     pre: 0.004, level: -1,  what: 'gunshot: one sharp shot with a short room tail', search: ['old pistol shot', 'single gunshot room', 'revolver shot']},
  wind:    {lead: 0,     level: -17, loop: true, fadeIn: 0.6, fadeOut: 0.8, what: 'snow: soft cold wind', search: ['cold wind', 'winter wind soft', 'snow storm wind']},
  compass: {lead: 0,     pre: 0.004, level: -9,  dur: 0.9, what: 'compass: set down, the needle swings and rattles to rest', search: ['compass needle', 'small metal rattle', 'pocket compass']},
  flip:    {lead: 0.004, level: -6,  what: 'hourglass: flipped over, lands with a clunk', search: ['hourglass turn over', 'glass object set down wood', 'wooden clunk']},
  sand:    {lead: 0,     level: -20, loop: true, fadeIn: 0.15, fadeOut: 0.5, what: 'hourglass: sand runs', search: ['sand pouring hourglass', 'sand trickle', 'falling sand']},
  fire:    {lead: 0,     level: -16, loop: true, fadeIn: 0.2, fadeOut: 0.7, what: 'fire: crackling flames', search: ['fire crackle', 'campfire crackling', 'fireplace']},
  coin:    {lead: 0,     pre: 0.004, level: -8,  what: 'coins: one coin lands with a clink', search: ['coin drop on table', 'single coin clink', 'coin drop wood']},
  room:    {lead: 0,     level: 0,   dur: 4.0, bed: true, what: 'quiet room and paper tone under everything (off unless asked for)', search: ['quiet room tone', 'office room tone', 'library ambience']},
};
// older sounds.json names that still work
const ALIAS = {ticks: 'roll'};
export const TYPE_CPS = 28;      // typewriter letters a second (src/look/casefile.jsx)
const LONG_LINE = 16;            // a line this long ends with the carriage zip
const CREST = 19;
const REF = -26;   // design loudness of a slap (LUFS of the hit), with headroom for overlaps; the mixer sets the real level against the voice
const LOOP_S = 6, LOOP_X = 1;    // bed loops: 6 s, the last second crossfades into the first

// ---------- small DSP kit ----------
const TAU = Math.PI * 2;
const hashStr = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
function rng(seed) {   // mulberry32
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// state-variable filter (topology-preserving), cutoff may change per sample: fc(i) or a number
function svf(x, sr, fc, q = 0.707, mode = 'lp') {
  const y = new Float32Array(x.length), k = 1 / q, dyn = typeof fc === 'function';
  const coef = (f) => { const g = Math.tan(Math.PI * Math.min(f, sr * 0.45) / sr), a1 = 1 / (1 + g * (g + k)); return [a1, g * a1, g * g * a1]; };
  let [a1, a2, a3] = coef(dyn ? fc(0) : fc), ic1 = 0, ic2 = 0;
  for (let i = 0; i < x.length; i++) {
    if (dyn) [a1, a2, a3] = coef(fc(i));
    const v3 = x[i] - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
    ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
    y[i] = mode === 'lp' ? v2 : mode === 'bp' ? v1 : x[i] - k * v1 - v2;
  }
  return y;
}
const white = (n, r) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r() * 2 - 1; return x; };
const band = (n, r, sr, f, q) => svf(white(n, r), sr, f, q, 'bp');
// sparse paper crackle: random little grains that die away in ~2 ms
function crackle(n, r, sr, rate, color = 3000) {
  const x = new Float32Array(n), dec = Math.exp(-1 / (0.002 * sr));
  let a = 0;
  for (let i = 0; i < n; i++) { a *= dec; if (r() < rate(i / sr) / sr) a += 0.4 + 0.6 * r(); x[i] = (r() * 2 - 1) * a; }
  return svf(x, sr, color, 0.9, 'bp');
}
// add src * env(t) into dst from sample i0; env gets seconds since i0
function add(dst, src, i0, env = () => 1, amp = 1) {
  for (let i = 0; i < src.length && i0 + i < dst.length; i++) if (i0 + i >= 0) dst[i0 + i] += src[i] * env(i / SR_) * amp;
}
let SR_ = 48000;   // set by synth() for add()'s envelope clock
const ex = (tau) => (t) => Math.exp(-t / tau);
const hitEnv = (atk, tau) => (t) => (1 - Math.exp(-t / atk)) * Math.exp(-t / tau);
// a pitched thump with a short pitch drop
function thump(n, sr, f0, tau, drop = 0.6) {
  const x = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / sr; ph += TAU * f0 * (1 + drop * Math.exp(-t / 0.012)) / sr; x[i] = Math.sin(ph) * (1 - Math.exp(-t / 0.0015)) * Math.exp(-t / tau); }
  return x;
}
// the gain that puts a sound at its design loudness (REF + level + gainDb), its peak never more than CREST above it
function levelGain(y, sr, type, gainDb) {
  const pad = new Float32Array(Math.max(y.length, Math.round(0.45 * sr))); pad.set(y);
  const L = measureLufs(pad, sr);
  let pk = 0; for (let i = 0; i < y.length; i++) pk = Math.max(pk, Math.abs(y[i]));
  const target = REF + CUES[type].level + gainDb;
  return L > -69 ? Math.min(Math.pow(10, (target - L) / 20), Math.pow(10, (target + CREST) / 20) / (pk || 1)) : 0;
}
// remove DC, fade both ends to silence, set the design loudness (or a given gain)
function finish(x, sr, type, gainDb, fadeIn = 0.002, fadeOut = 0.012, gain = null) {
  let y = svf(x, sr, 35, 0.707, 'hp');
  let m = 0; for (let i = 0; i < y.length; i++) m += y[i]; m /= y.length || 1;
  const a = Math.max(1, Math.round(fadeIn * sr)), b = Math.max(1, Math.round(fadeOut * sr));
  for (let i = 0; i < y.length; i++) {
    let g = 1;
    if (i < a) g *= 0.5 - 0.5 * Math.cos(Math.PI * i / a);
    if (i >= y.length - b) g *= 0.5 - 0.5 * Math.cos(Math.PI * (y.length - 1 - i) / b);
    y[i] = (y[i] - m) * g;
  }
  // the peak stays within CREST dB of the sound's own loudness, so clicks never bite
  const g = gain ?? levelGain(y, sr, type, gainDb);
  for (let i = 0; i < y.length; i++) y[i] *= g;
  return y;
}
// a sine whose frequency may change per sample: f(t) in Hz
function osc(n, sr, f, ph = 0) {
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) { ph += TAU * (typeof f === 'function' ? f(i / sr) : f) / sr; x[i] = Math.sin(ph); }
  return x;
}
// a train of single-sample impulses at the given times (seconds) and amplitudes
function impulses(n, sr, times, amps) {
  const x = new Float32Array(n);
  times.forEach((t, k) => { const i = Math.round(t * sr); if (i >= 0 && i < n) x[i] += amps ? amps[k] : 1; });
  return x;
}
// one typewriter key: the type bar strikes, its metal rings, the key and the platen
function typeKey(x, sr, r, P, i0, a, space) {
  const len = Math.round(0.05 * sr), q = 0.94 + 0.12 * r();
  if (space) {   // the space bar: the escapement trips with a soft click over a duller thunk
    add(x, band(len, r, sr, 3000 * P * q, 1.5), i0, hitEnv(0.0002, 0.0018), 0.6 * a);
    add(x, band(len, r, sr, 700 * P * q, 0.9), i0, hitEnv(0.001, 0.01), 0.3 * a);
    add(x, thump(len, sr, 150 * P * q, 0.015, 0.3), i0, () => 1, 0.22 * a);
    return;
  }
  add(x, band(len, r, sr, 3600 * P * q, 1.3), i0, hitEnv(0.0002, 0.0022), 0.6 * a);
  add(x, band(len, r, sr, 1900 * P * q, 7), i0, hitEnv(0.0004, 0.011), 0.45 * a);
  add(x, svf(white(len, r), sr, 1100 * P, 0.8), i0, hitEnv(0.0006, 0.008), 0.35 * a);
  add(x, thump(len, sr, (200 + 40 * r()) * P, 0.014, 0.4), i0, () => 1, 0.28 * a);
}
// a soft metal click (clock gears, counters, compass pivot)
function click(x, sr, r, P, i0, a, f = 3000, ring = 1300) {
  const len = Math.round(0.025 * sr);
  add(x, band(len, r, sr, f * P, 2.5), i0, hitEnv(0.0002, 0.0018), 0.45 * a);
  add(x, band(len, r, sr, ring * P, 6), i0, hitEnv(0.0004, 0.006), 0.25 * a);
}
// typed length of a line: the last key, its decay, and the carriage zip after a long line
const zipped = (s) => String(s).length >= LONG_LINE;
export const typeLen = (s, cps = TYPE_CPS) => Math.max(0, String(s).length - 1) / cps + 0.06 + (zipped(s) ? 0.38 : 0);

// ---------- the sounds ----------
// each: (n samples, sr, rng, pitch per take, dur, opts) -> Float32Array. Loops get opts.period (seconds): anything
// periodic in them repeats a whole number of times per period, so the loop seam only has to blend the noise.
const SOUNDS = {
  slap(n, sr, r, P) {
    const x = new Float32Array(n), i0 = Math.round(CUES.slap.lead * sr);
    add(x, svf(white(i0, r), sr, 900, 0.7), 0, (t) => Math.pow(t / CUES.slap.lead, 2) * 0.12);   // air under the falling paper
    add(x, band(n, r, sr, 2500 * P, 0.8), i0, hitEnv(0.0006, 0.012), 0.6);                       // the paper face hitting
    add(x, band(n, r, sr, 5200 * P, 1.0), i0, hitEnv(0.0004, 0.004), 0.22);                      // crisp edge
    add(x, svf(white(n, r), sr, 650 * P, 0.8), i0, hitEnv(0.001, 0.03), 0.55);                   // body
    add(x, thump(n, sr, 92 * P, 0.05), i0, () => 1, 0.5);                                        // soft desk thump
    add(x, crackle(n, r, sr, (t) => (t < 0.03 ? 0 : 260 * Math.exp(-t / 0.08)), 1900 * P), i0, () => 1, 0.18);   // settle rustle
    return x;
  },
  pin(n, sr, r, P) {
    const x = new Float32Array(n), i0 = Math.round(CUES.pin.lead * sr);
    add(x, band(n, r, sr, 4500 * P, 3), i0, hitEnv(0.0003, 0.003), 0.4);
    add(x, osc(n, sr, 2900 * P), i0, ex(0.006), 0.05);
    add(x, svf(white(n, r), sr, 350, 0.8), i0, hitEnv(0.001, 0.025), 0.4);
    add(x, thump(n, sr, 210 * P, 0.03, 0.3), i0, () => 1, 0.25);
    return x;
  },
  // one key per letter at opts.cps, every key a little different; the first is a touch firmer
  type(n, sr, r, P, dur, o) {
    const x = new Float32Array(n), s = String(o.text || ''), cps = o.cps || TYPE_CPS;
    let last = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '\n') continue;
      const tk = i / cps + (i ? (r() - 0.5) * 0.002 : 0);
      last = tk;
      const a = (0.8 + 0.4 * r()) * (i === 0 ? 1.45 : 1) * (/[\p{L}\p{N} ]/u.test(ch) ? 1 : 0.75);   // punctuation is a lighter touch
      typeKey(x, sr, r, P, Math.round(tk * sr), a, ch === ' ');
    }
    if (zipped(s)) {   // the carriage: a soft ratchet zip and a stop
      const z0 = last + 0.09, zl = 0.24;
      for (let k = 0; k < 11; k++) { const u = k / 10; click(x, sr, r, P, Math.round((z0 + zl * (1 - Math.pow(1 - u, 1.6))) * sr), 0.32 * (1 - 0.4 * u), 2600, 1500); }
      const m = Math.round(zl * sr);
      add(x, svf(white(m, r), sr, (i) => (900 + 1600 * i / m) * P, 1.2, 'bp'), Math.round(z0 * sr), (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t / zl)), 2), 0.08);
    }
    return x;
  },
  stamp(n, sr, r, P) {
    const x = new Float32Array(n), i0 = Math.round(CUES.stamp.lead * sr);
    add(x, thump(n, sr, 118 * P, 0.07, 0.5), i0, () => 1, 0.7);
    add(x, band(n, r, sr, 820 * P, 1.2), i0, hitEnv(0.0008, 0.018), 0.55);
    add(x, band(n, r, sr, 1800 * P, 1.0), i0, hitEnv(0.0005, 0.006), 0.3);
    add(x, crackle(n, r, sr, (t) => (t < 0.02 ? 0 : 200 * Math.exp(-t / 0.06)), 2400), i0, () => 1, 0.1);
    return x;
  },
  ring(n, sr, r, P, dur) {
    const x = new Float32Array(n), tooth = svf(white(n, r), sr, 220, 0.7), ph0 = r() * TAU;
    const env = (t) => { const u = Math.min(1, t / dur); return (0.25 + 0.75 * (1 - u) * (1 - u)) * Math.min(1, t / 0.01, (dur - t) / 0.04) * (1 + 0.15 * Math.sin(TAU * 2 * u + ph0)); };
    const hi = band(n, r, sr, 4200 * P, 0.9), lo = band(n, r, sr, 1400 * P, 1.0);
    for (let i = 0; i < n; i++) { const t = i / sr, g = Math.max(0, env(t)) * (0.55 + 4 * Math.abs(tooth[i])); x[i] = (hi[i] * 0.4 + lo[i] * 0.18) * g; }
    return x;
  },
  // the thread runs through the fingers, then goes taut: a short damped pluck (Karplus-Strong) and the pins take it
  string(n, sr, r, P) {
    const x = new Float32Array(n), L = CUES.string.lead, i0 = Math.round(L * sr);
    add(x, band(i0, r, sr, 2200 * P, 0.8), 0, (t) => Math.pow(Math.sin(Math.PI / 2 * Math.min(1, t / L)), 2) * (1 - Math.pow(t / L, 8)), 0.07);
    const m = n - i0, per = Math.max(2, Math.round(sr / ((175 + 40 * r()) * P))), ks = new Float32Array(m), seed = svf(white(per, r), sr, 3000, 0.7);
    for (let i = 0; i < m; i++) ks[i] = i < per ? seed[i] : 0.5 * (ks[i - per] + ks[i - per - 1 < 0 ? 0 : i - per - 1]) * 0.993;
    add(x, ks, i0, hitEnv(0.0006, 0.09), 0.6);
    add(x, svf(white(m, r), sr, 600, 0.8), i0, hitEnv(0.0008, 0.012), 0.35);
    add(x, thump(m, sr, 120 * P, 0.03, 0.4), i0, () => 1, 0.3);
    return x;
  },
  // number wheels: one click per step, fast first and slowing (the number follows out3), a whirr under the fast
  // part, then the wheel settles with a clack
  roll(n, sr, r, P, dur, o) {
    const x = new Float32Array(n), N = Math.max(3, Math.min(40, Math.round(o.steps ?? 24))), span = Math.max(0.05, dur - 0.02);
    for (let i = 0; i < N; i++) {
      const u = 1 - Math.pow(1 - i / N, 1 / 3);
      click(x, sr, r, P, Math.round((u * span + (i ? (r() - 0.5) * 0.002 : 0)) * sr), 0.7 + 0.3 * r(), 3200, 1400);
    }
    add(x, band(n, r, sr, 900 * P, 1.2), 0, (t) => (t < dur ? Math.pow(1 - t / dur, 2) * Math.min(1, t / 0.01) : 0), 0.06);
    const i1 = Math.round(dur * sr), m = n - i1;
    if (m > 0) {
      add(x, band(m, r, sr, 2200 * P, 3), i1, hitEnv(0.0003, 0.004), 0.6);
      add(x, thump(m, sr, 260 * P, 0.02, 0.3), i1, () => 1, 0.3);
    }
    return x;
  },
  page(n, sr, r, P, dur) {
    const x = new Float32Array(n), N = white(n, r), fl0 = 16 + 4 * r();
    const env = (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t / dur)), 2);
    const air = svf(N, sr, (i) => (600 + 2600 * env(i / sr)) * P, 0.6);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, u = Math.min(1, t / dur);
      ph += TAU * (fl0 - 8 * u) / sr;
      x[i] = air[i] * env(t) * (1 + 0.35 * Math.sin(ph)) * 0.6;
    }
    add(x, crackle(n, r, sr, (t) => 300 * env(t), 3000 * P), 0, () => 1, 0.14);              // paper edge
    add(x, svf(white(n, r), sr, 500, 0.8), Math.round(dur * 0.9 * sr), hitEnv(0.003, 0.03), 0.22);   // soft landing flap
    return x;
  },
  whoosh(n, sr, r, P, dur) {
    const x = new Float32Array(n), pk = 0.42 + 0.1 * r();
    const env = (t) => { const u = Math.min(1, t / dur); return Math.pow(Math.sin(Math.PI * (u < pk ? 0.5 * u / pk : 0.5 + 0.5 * (u - pk) / (1 - pk))), 2); };
    const a = svf(white(n, r), sr, (i) => (250 + 650 * env(i / sr)) * P, 0.6);
    const b = band(n, r, sr, 1200 * P, 0.8);
    for (let i = 0; i < n; i++) { const e = env(i / sr); x[i] = (a[i] * 0.5 + b[i] * 0.1 * e) * e; }
    return x;
  },
  route(n, sr, r, P, dur) {
    const x = new Float32Array(n), press = svf(white(n, r), sr, 4, 0.7), ph0 = r() * TAU;
    const nib = band(n, r, sr, 2600 * P, 1.1), scr = band(n, r, sr, 6000 * P, 1.5), tooth = svf(white(n, r), sr, 90, 0.7);
    for (let i = 0; i < n; i++) {
      const t = i / sr, e = Math.min(1, t / 0.02, (dur - t) / 0.06) * (1 + 0.2 * Math.sin(TAU * 3 * t + ph0) + 2 * press[i]);
      x[i] = (nib[i] * 0.35 + scr[i] * 0.08 * (0.5 + 4 * Math.abs(tooth[i]))) * Math.max(0, e);
    }
    return x;
  },

  // ----- living props -----
  // the match head scrapes (fading to nothing at the hit), then flares: a soft rising fff and a few sparks
  match(n, sr, r, P) {
    const x = new Float32Array(n), L = CUES.match.lead, i0 = Math.round(L * sr), S = L * 0.8;
    const scrape = (t) => (t < S ? Math.sin(Math.PI * t / S) : 0);
    add(x, crackle(i0, r, sr, () => 2500, 3500 * P), 0, scrape, 0.35);
    add(x, band(i0, r, sr, 2500 * P, 0.7), 0, scrape, 0.12);
    add(x, band(n - i0, r, sr, 1800 * P, 0.8), i0, hitEnv(0.0008, 0.03), 0.8);   // the head catches: a bright pop
    add(x, svf(white(n - i0, r), sr, (i) => (900 + 2500 * Math.exp(-i / sr / 0.06)) * P, 0.7), i0, hitEnv(0.004, 0.18), 0.6);
    add(x, crackle(n - i0, r, sr, (t) => 300 * Math.exp(-t / 0.1), 2500 * P), i0, () => 1, 0.15);
    return x;
  },
  flame(n, sr, r, P, dur, o) {
    const per = o.period, ph = [r() * TAU, r() * TAU], flick = svf(white(n, r), sr, 3, 0.7);
    const low = svf(white(n, r), sr, 260, 0.7), air = band(n, r, sr, 1200, 0.6), x = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / sr, k = 1 + 0.35 * Math.sin(TAU * 3 * t / per + ph[0]) + 0.2 * Math.sin(TAU * 7 * t / per + ph[1]) + 6 * flick[i];
      x[i] = (low[i] + 0.05 * air[i]) * Math.max(0.2, k);
    }
    add(x, crackle(n, r, sr, () => 2, 2500), 0, () => 1, 0.3);
    return x;
  },
  blowout(n, sr, r, P) {
    const x = new Float32Array(n);
    add(x, band(n, r, sr, 1100 * P, 0.5), 0, (t) => Math.min(1, t / 0.02) * Math.pow(Math.max(0, Math.cos(Math.PI / 2 * Math.min(1, t / 0.3))), 2), 0.45);
    add(x, svf(white(n, r), sr, 300, 0.7), Math.round(0.16 * sr), hitEnv(0.01, 0.06), 0.5);
    add(x, crackle(n, r, sr, (t) => (t < 0.15 ? 0 : 120 * Math.exp(-(t - 0.15) / 0.08)), 2000 * P), 0, () => 1, 0.15);
    return x;
  },
  // the minute hand sweeps: gear clicks follow its ease (slow, fast, slow) over the whirr of the wheels
  sweep(n, sr, r, P, dur) {
    const x = new Float32Array(n), N = 22, span = dur - 0.03;
    const inv = (v) => (v < 0.5 ? Math.cbrt(v / 4) : 1 - Math.cbrt(2 * (1 - v)) / 2);
    for (let i = 0; i <= N; i++) click(x, sr, r, P, Math.round(inv(i / N) * span * sr), (i === N ? 1.2 : 0.6 + 0.3 * r()), 2800, 1300);
    add(x, band(n, r, sr, 700 * P, 1), 0, (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t / span)), 2), 0.05);
    return x;
  },
  // tick and tock alternate (odd takes a little lower)
  tick(n, sr, r, P, dur, o) {
    const x = new Float32Array(n), lo = o.variant % 2 ? 0.86 : 1;
    add(x, band(n, r, sr, 3400 * P * lo, 4), 0, hitEnv(0.0002, 0.0025), 0.5);
    add(x, band(n, r, sr, 1500 * P * lo, 10), 0, hitEnv(0.0005, 0.012), 0.35);
    add(x, thump(n, sr, 400 * P * lo, 0.008, 0.3), 0, () => 1, 0.15);
    return x;
  },
  // the hands spinning: a gear train buzzing at 45-62 clicks a second
  whirr(n, sr, r, P, dur) {
    const times = [], amps = [];
    for (let t = 0, ph = 0; t < dur; t += 1 / sr) { ph += (45 + 17 * Math.min(1, t / (dur * 0.6))) * P / sr; if (ph >= 1) { ph -= 1; times.push(t); amps.push(0.7 + 0.3 * r()); } }
    const imp = impulses(n, sr, times, amps), env = (t) => Math.max(0, Math.min(1, t / 0.15, (dur - t) / 0.25));
    const x = new Float32Array(n), a = svf(imp, sr, 2400 * P, 2, 'bp'), b = svf(imp, sr, 900 * P, 5, 'bp'), w = band(n, r, sr, 1400 * P, 3);
    for (let i = 0; i < n; i++) { const e = env(i / sr); x[i] = (a[i] * 2.2 + b[i] * 1.4 + w[i] * 0.04) * e; }
    return x;
  },
  // stick-slip on wood: a wandering pulse train through the hull's resonances
  creak(n, sr, r, P, dur) {
    const times = [], amps = [], f0 = 55 + 20 * r();
    for (let t = 0, ph = 0; t < dur; t += 1 / sr) { const u = t / dur; ph += (f0 + 35 * Math.sin(Math.PI * u)) * P / sr; if (ph >= 1) { ph -= 1 - (r() - 0.5) * 0.1; times.push(t); amps.push(Math.pow(Math.sin(Math.PI * u), 1.5) * (0.6 + 0.4 * r())); } }
    const imp = impulses(n, sr, times, amps), x = new Float32Array(n);
    const a = svf(imp, sr, 420 * P, 8, 'bp'), b = svf(imp, sr, 950 * P, 10, 'bp'), c = svf(imp, sr, 1750 * P, 12, 'bp'), f = band(n, r, sr, 1500, 1);
    for (let i = 0; i < n; i++) { const u = Math.min(1, i / sr / dur); x[i] = a[i] + b[i] * 0.6 + c[i] * 0.3 + f[i] * 0.03 * Math.sin(Math.PI * u); }
    return x;
  },
  // water against a hull: slow swells, a brighter lap and a few bubbles at each crest
  ship(n, sr, r, P, dur, o) {
    const per = o.period, ph = [r() * TAU, r() * TAU];
    const sw = (t) => { const s = 0.5 + 0.35 * Math.sin(TAU * 2 * t / per + ph[0]) + 0.15 * Math.sin(TAU * 5 * t / per + ph[1]); return Math.max(0, s); };
    const lowN = white(n, r), lo = svf(lowN, sr, (i) => (280 + 500 * Math.pow(sw(i / sr), 3)) * P, 0.8), hi = band(n, r, sr, 2400 * P, 0.7);
    const bub = crackle(n, r, sr, (t) => 60 * Math.pow(sw(t), 3), 3000), x = new Float32Array(n);
    for (let i = 0; i < n; i++) { const s = sw(i / sr), lap = s * s * s; x[i] = lo[i] * (0.3 + lap) + hi[i] * 0.25 * lap * s + bub[i] * 0.3; }
    return x;
  },
  // steam: four chugs a bar (the first the strongest), the rails clacking twice a bar, a low rumble
  train(n, sr, r, P, dur, o) {
    const per = o.period, beats = 4 * Math.max(1, Math.round(per * 2.4 / 4)), bt = per / beats, acc = [1, 0.6, 0.8, 0.55];
    const x = new Float32Array(n), len = Math.round(0.16 * sr);
    for (let k = 0; k * bt < dur; k++) {
      const i0 = Math.round(k * bt * sr), a = acc[k % 4] * (0.9 + 0.2 * r());
      add(x, band(len, r, sr, 1100, 0.6), i0, hitEnv(0.006, 0.07), 0.55 * a);
      add(x, svf(white(len, r), sr, 350, 0.7), i0, hitEnv(0.005, 0.09), 0.5 * a);
      if (k % 4 === 1 || k % 4 === 3) {
        const c0 = i0 + Math.round(bt * 0.45 * sr);
        add(x, band(len, r, sr, 2200, 4), c0, hitEnv(0.0003, 0.004), 0.25);
        add(x, thump(len, sr, 180, 0.02, 0.2), c0, () => 1, 0.15);
      }
    }
    add(x, svf(white(n, r), sr, 120, 0.7), 0, () => 1, 0.4);
    return x;
  },
  // three breathy partials, a slight droop, heard from a distance
  whistle(n, sr, r, P) {
    const x = new Float32Array(n), env = (t) => Math.min(1, t / 0.06) * (t < 0.75 ? 1 : Math.exp(-(t - 0.75) / 0.12)), v0 = r() * TAU;
    [[392, 0.5], [494, 0.35], [587, 0.25]].forEach(([f, a]) => add(x, osc(n, sr, (t) => f * P * (1 - 0.015 * t) * (1 + 0.004 * Math.sin(TAU * 5.5 * t + v0)), r() * TAU), 0, env, a));
    add(x, band(n, r, sr, 1500 * P, 1), 0, env, 0.12);
    return svf(x, sr, 3000, 0.7);
  },
  // the crack, the boom, three early reflections and a short room tail
  gunshot(n, sr, r, P) {
    const dry = new Float32Array(n);
    add(dry, svf(white(n, r), sr, 2500 * P, 0.5, 'bp'), 0, hitEnv(0.0001, 0.0025), 1.6);
    add(dry, thump(n, sr, 75 * P, 0.09, 1.2), 0, () => 1, 0.9);
    add(dry, svf(white(n, r), sr, 900 * P, 0.7), 0, hitEnv(0.0005, 0.03), 0.8);
    const x = Float32Array.from(dry), soft = svf(dry, sr, 2500, 0.7);
    [[0.011, 0.35], [0.019, 0.25], [0.031, 0.18]].forEach(([d, g]) => add(x, soft, Math.round(d * sr), () => 1, g));
    add(x, svf(white(n, r), sr, 2500, 0.7), Math.round(0.006 * sr), hitEnv(0.01, 0.16), 0.22);
    return x;
  },
  // cold wind: gusts that repeat with the loop, a thin whistle on the strong ones
  wind(n, sr, r, P, dur, o) {
    const per = o.period, ph = [0, 1, 2, 3].map(() => r() * TAU);
    const gust = (t) => 0.55 + 0.22 * Math.sin(TAU * t / per + ph[0]) + 0.15 * Math.sin(TAU * 3 * t / per + ph[1]) + 0.08 * Math.sin(TAU * 7 * t / per + ph[2]);
    const base = svf(white(n, r), sr, (i) => (380 + 420 * gust(i / sr)) * P, 0.7, 'bp');
    const wh = svf(white(n, r), sr, (i) => (850 + 250 * Math.sin(TAU * 2 * i / sr / per + ph[3])) * P, 9, 'bp'), low = svf(white(n, r), sr, 150, 0.7), x = new Float32Array(n);
    for (let i = 0; i < n; i++) { const g = gust(i / sr); x[i] = base[i] * g + wh[i] * 0.5 * g * g + low[i] * 0.3; }
    return x;
  },
  // set down with a small clack, then the needle swings back and forth: a pivot tick at each turn, getting softer
  compass(n, sr, r, P, dur) {
    const x = new Float32Array(n), len = Math.round(0.03 * sr);
    add(x, band(len, r, sr, 1800 * P, 2), 0, hitEnv(0.0004, 0.004), 0.6);
    add(x, thump(len, sr, 300 * P, 0.01, 0.3), 0, () => 1, 0.3);
    for (let k = 0, t = 0.09; t < dur - 0.04 && k < 8; k++) {
      const a = Math.pow(0.72, k);
      click(x, sr, r, P, Math.round(t * sr), 0.7 * a, 4200, 2600);
      if (r() < 0.6) click(x, sr, r, P, Math.round((t + 0.012 + 0.01 * r()) * sr), 0.3 * a, 5000, 3100);
      t += 0.1 * (1 + 0.12 * k);
    }
    return x;
  },
  flip(n, sr, r, P) {
    const x = new Float32Array(n), i0 = Math.round(CUES.flip.lead * sr);
    add(x, thump(n, sr, 140 * P, 0.05, 0.5), i0, () => 1, 0.7);
    add(x, band(n, r, sr, 700 * P, 1.2), i0, hitEnv(0.0008, 0.02), 0.5);
    add(x, osc(n, sr, 2300 * P), i0, hitEnv(0.0005, 0.08), 0.06);
    add(x, osc(n, sr, 3700 * P), i0, hitEnv(0.0005, 0.05), 0.04);
    add(x, crackle(n, r, sr, (t) => 800 * Math.exp(-t / 0.05), 5000), i0, () => 1, 0.1);
    return x;
  },
  sand(n, sr, r, P, dur, o) {
    const per = o.period, ph = r() * TAU, g = crackle(n, r, sr, () => 2500, 5200), h = band(n, r, sr, 3500, 0.6), x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = (g[i] + h[i] * 0.1) * (1 + 0.1 * Math.sin(TAU * 3 * i / sr / per + ph));
    return x;
  },
  // a low roar that flickers, a hiss, and pops in little clusters
  fire(n, sr, r, P, dur, o) {
    const per = o.period, ph = r() * TAU, flick = svf(white(n, r), sr, 4, 0.7), roar = svf(white(n, r), sr, 300, 0.7), hiss = band(n, r, sr, 2500, 0.5), x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = roar[i] * 0.6 * Math.max(0.2, 1 + 5 * flick[i]) + hiss[i] * 0.06;
    const len = Math.round(0.02 * sr);
    for (let t = 0; t < dur; ) {
      const rate = 5 + 3 * Math.sin(TAU * 2 * t / per + ph);
      t += -Math.log(1 - r() * 0.999) / rate;
      const burst = r() < 0.3 ? 2 + Math.floor(r() * 3) : 1;
      for (let b = 0; b < burst; b++) add(x, band(len, r, sr, 1500 + 2500 * r(), 1.5), Math.round((t + b * 0.012 * r()) * sr), hitEnv(0.0002, 0.004), 0.3 + 0.7 * r());
    }
    return x;
  },
  // a coin lands: a contact click, its ringing partials, and one small bounce
  coin(n, sr, r, P) {
    const x = new Float32Array(n), f = (2000 + 900 * r()) * P, len = Math.round(0.02 * sr);
    const ring = (i0, g) => [[1, 0.5, 0.12], [2.76, 0.35, 0.07], [5.4, 0.2, 0.04], [8.93, 0.1, 0.025]].forEach(([k, a, d]) => add(x, osc(n - i0, sr, f * k * (1 + (r() - 0.5) * 0.004)), i0, hitEnv(0.0002, d), a * g));
    add(x, band(len, r, sr, 5000, 1), 0, hitEnv(0.0001, 0.001), 0.4);
    add(x, thump(len, sr, 600, 0.01, 0.2), 0, () => 1, 0.1);
    ring(0, 0.5);
    const b0 = Math.round((0.05 + 0.04 * r()) * sr);
    if (b0 < n) { add(x, band(len, r, sr, 5000, 1), b0, hitEnv(0.0001, 0.001), 0.15); ring(b0, 0.18); }
    return x;
  },
  room(n, sr, r) {
    const x = new Float32Array(n); let b = 0;
    for (let i = 0; i < n; i++) { b = 0.998 * b + 0.02 * (r() * 2 - 1); x[i] = b; }
    const y = svf(x, sr, 450, 0.7), air = band(n, r, sr, 3000, 0.7), drift = svf(white(n, r), sr, 0.3, 0.7);
    for (let i = 0; i < n; i++) y[i] = (y[i] * 1.0 + air[i] * 0.02) * (1 + 3 * drift[i]);
    return y;
  },
};
// seconds, before the per-take stretch
const FIXED = {slap: 0.42, stamp: 0.42, pin: 0.26, string: 0.7, match: 0.6, blowout: 0.45, tick: 0.12, creak: 0.8, whistle: 1.1, gunshot: 0.9, flip: 0.35, coin: 0.32};
// seconds after a stroke for its last sound to die away
const TAIL = {page: 0.12, roll: 0.08, sweep: 0.05, compass: 0.05};

// ---------- map action sounds (map blocks: planes, tanks, bursts, arrows; src/blocks/mapfx.jsx) ----------
Object.assign(CUES, {
  flyover:  {lead: 0,     level: -17, dur: 1.8, what: 'map: a plane flies over (engine drone with a Doppler bend)', search: ['propeller plane flyby', 'ww2 bomber flyover', 'airplane pass by']},
  tank:     {lead: 0,     level: -19, dur: 1.5, what: 'map: a tank rolls (engine rumble and track clanks)', search: ['tank tracks moving', 'tank engine rumble', 'armoured vehicle tracks']},
  mapburst: {lead: 0,     pre: 0.004, level: -16, what: 'map: an explosion burst (a pop and crackle)', search: ['distant explosion', 'small explosion pop', 'artillery impact']},
  whip:     {lead: 0,     level: -14, what: 'map: an arrow sweeps across the map (a short whip)', search: ['whoosh swipe short', 'whip swish', 'fast swoosh']},
});
Object.assign(FIXED, {mapburst: 0.7, whip: 0.28});
Object.assign(SOUNDS, {
  // a propeller engine stack that swells as it passes, its pitch bending down past the listener, with air rushing
  flyover(n, sr, r, P, dur) {
    const tc = dur * (0.42 + 0.1 * r()), f0 = 78 * P;
    const bend = (t) => 1 + 0.07 * Math.tanh(-(t - tc) / 0.28);
    const near = (t) => 1 / (1 + Math.pow((t - tc) / 0.42, 2));
    const x = new Float32Array(n);
    for (let k = 1; k <= 5; k++) {
      const a = osc(n, sr, (t) => f0 * k * bend(t), r() * TAU), b = osc(n, sr, (t) => f0 * k * 1.013 * bend(t), r() * TAU);
      for (let i = 0; i < n; i++) x[i] += (a[i] + 0.6 * b[i]) * (0.5 / k);
    }
    const air = svf(white(n, r), sr, (i) => (500 + 1900 * near(i / sr)) * P, 0.8);
    for (let i = 0; i < n; i++) { const t = i / sr, e = near(t) * Math.min(1, t / 0.25) * Math.min(1, (dur - t) / 0.3); x[i] = (x[i] * 0.7 + air[i] * 1.4) * Math.max(0, e); }
    return x;
  },
  // a low engine rumble under metal track clanks at 9 a second
  tank(n, sr, r, P, dur) {
    const x = new Float32Array(n), rum = svf(white(n, r), sr, 110 * P, 0.9), eng = osc(n, sr, (t) => 42 * P * (1 + 0.03 * Math.sin(TAU * 1.3 * t)));
    for (let i = 0; i < n; i++) x[i] = rum[i] * 1.6 + eng[i] * 0.25;
    const len = Math.round(0.03 * sr);
    for (let t = 0.03; t < dur - 0.03; t += 1 / 9 + (r() - 0.5) * 0.016) {
      const i0 = Math.round(t * sr), a = 0.35 + 0.25 * r();
      add(x, band(len, r, sr, (1300 + 700 * r()) * P, 4), i0, hitEnv(0.0003, 0.012), a);
      add(x, thump(len, sr, 170 * P, 0.012, 0.3), i0, () => 1, a * 0.4);
    }
    for (let i = 0; i < n; i++) { const t = i / sr; x[i] *= Math.min(1, t / 0.15) * Math.min(1, Math.max(0, (dur - t) / 0.25)); }
    return x;
  },
  // the pop (a low boom, a noise blast and a crack), then a crackle and a low tail
  mapburst(n, sr, r, P) {
    const x = new Float32Array(n);
    add(x, thump(n, sr, 58 * P, 0.12, 1.4), 0, () => 1, 1);
    add(x, svf(white(n, r), sr, 1800 * P, 0.7), 0, hitEnv(0.0005, 0.05), 0.9);
    add(x, band(n, r, sr, 3000 * P, 1), 0, hitEnv(0.0001, 0.004), 0.5);
    add(x, svf(white(n, r), sr, 200, 0.7), 0, hitEnv(0.005, 0.2), 0.6);
    add(x, crackle(n, r, sr, (t) => (t < 0.04 ? 0 : 900 * Math.exp(-t / 0.18)), 2600 * P), 0, () => 1, 0.5);
    return x;
  },
  // a band of air sweeping up in pitch, then a small snap as the arrow lands
  whip(n, sr, r, P) {
    const sw = svf(white(n, r), sr, (i) => (500 + 3000 * Math.pow(Math.min(1, i / sr / 0.2), 2)) * P, 1.6, 'bp'), x = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / sr; x[i] = sw[i] * (t < 0.17 ? Math.pow(t / 0.17, 2) : Math.exp(-(t - 0.17) / 0.03)); }
    add(x, band(Math.round(0.02 * sr), r, sr, 4500 * P, 1.5), Math.round(0.19 * sr), hitEnv(0.0001, 0.003), 0.35);
    return x;
  },
});

// ---------- verdict and film sounds (stamp boom, carriage bell, burn riser) ----------
Object.assign(CUES, {
  boom:  {lead: 0,     pre: 0.004, level: -12, what: 'a low boom layered under a verdict stamp or a hero date landing (a falling sub and a rumble)', search: ['cinematic boom', 'low impact boom', 'deep hit']},
  bell:  {lead: 0,     level: -18, what: 'typewriter: the carriage bell at the end of a long label', search: ['typewriter bell', 'typewriter ding', 'small desk bell']},
  riser: {lead: 0,     level: -14, dur: 0.6, what: 'a rising air into a light-burn or a cut (stamps, hero dates, chapter changes)', search: ['short riser whoosh', 'reverse whoosh', 'rising swell short']},
});
Object.assign(FIXED, {boom: 1.6, bell: 0.7});
Object.assign(SOUNDS, {
  // a sub falling 108 -> 38 Hz under a soft blast and a long low rumble
  boom(n, sr, r, P) {
    const x = new Float32Array(n), sub = osc(n, sr, (t) => (38 + 70 * Math.exp(-t / 0.18)) * P);
    for (let i = 0; i < n; i++) { const t = i / sr; x[i] = sub[i] * (1 - Math.exp(-t / 0.004)) * Math.exp(-t / 0.42); }
    add(x, svf(white(n, r), sr, 380 * P, 0.7), 0, hitEnv(0.002, 0.09), 0.8);
    add(x, svf(white(n, r), sr, 90, 0.7), 0, hitEnv(0.01, 0.5), 1.1);
    return x;
  },
  // two bell partials (2093 + 4186 Hz) with a slight beat, struck once
  bell(n, sr, r, P) {
    const x = new Float32Array(n);
    add(x, osc(n, sr, 2093 * P), 0, hitEnv(0.0005, 0.32), 0.7);
    add(x, osc(n, sr, 2099 * P, 1.1), 0, hitEnv(0.0005, 0.28), 0.35);
    add(x, osc(n, sr, 4186 * P, 0.4), 0, hitEnv(0.0003, 0.12), 0.3);
    add(x, band(n, r, sr, 5200 * P, 3), 0, hitEnv(0.0001, 0.002), 0.25);
    return x;
  },
  // noise rising through the bands into the burn, cut on the hit
  riser(n, sr, r, P, dur) {
    const y = svf(white(n, r), sr, (i) => (400 + 5200 * Math.pow(Math.min(1, i / sr / dur), 2)) * P, 1.1, 'bp'), x = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / sr, u = Math.min(1, t / dur); x[i] = y[i] * Math.pow(u, 2.2) * (t < dur ? 1 : Math.exp(-(t - dur) / 0.015)); }
    return x;
  },
});

// ---------- the projector sound (under the whole film unless "projector": false) and the highlight beep ----------
Object.assign(CUES, {
  projector: {lead: 0, level: 0, dur: 4.0, bed: true, what: 'film projector under everything: a soft gate clatter 18 times a second, mains hum and hiss (on by default; "projector": false turns it off)', search: ['film projector running', 'old projector loop', '16mm projector']},
  beep:      {lead: 0, pre: 0.002, level: -20, what: 'a small beep as the red highlight word of a board label types', search: ['ui beep short', 'soft beep', 'small electronic beep']},
});
Object.assign(FIXED, {beep: 0.12});
Object.assign(SOUNDS, {
  projector(n, sr, r) {
    const x = new Float32Array(n), hum = osc(n, sr, 50), h2 = osc(n, sr, 100, 0.7), h3 = osc(n, sr, 150, 1.9);
    const hiss = band(n, r, sr, 3200, 0.6), wob = svf(white(n, r), sr, 0.4, 0.7);
    for (let i = 0; i < n; i++) x[i] = (hum[i] * 0.5 + h2[i] * 0.22 + h3[i] * 0.1) * 0.35 + hiss[i] * 0.05;
    const len = Math.round(0.02 * sr);
    for (let t = 0.01; t < n / sr - 0.03; t += 1 / 18 + (r() - 0.5) * 0.002) add(x, band(len, r, sr, 1400 + 500 * r(), 2), Math.round(t * sr), hitEnv(0.0004, 0.006), 0.5 + 0.2 * r());
    for (let i = 0; i < n; i++) x[i] *= 1 + 2.5 * wob[i];
    return x;
  },
  // a 1.32 kHz square, soft-edged, 0.12 s
  beep(n, sr) {
    const x = new Float32Array(n), d = 0.12;
    for (let i = 0; i < n; i++) { const t = i / sr; x[i] = (Math.sin(TAU * 1320 * t) > 0 ? 1 : -1) * Math.min(1, t / 0.004, Math.max(0, (d - t) / 0.01)) * 0.5; }
    return svf(x, sr, 5000, 0.7);
  },
});

// ---------- loops for the beds ----------
// the tail's last LOOP_X seconds crossfade (equal power) into the head, so the loop repeats with no seam
function seamless(raw, L, X) {
  const y = raw.slice(0, L);
  for (let i = 0; i < X; i++) { const a = (i / X) * Math.PI / 2; y[i] = raw[i] * Math.sin(a) + raw[L + i] * Math.cos(a); }
  return y;
}
const LOOPS = new Map();
// bedLoop(type, variant, sr): the seamless loop of a bed at its design loudness (LOOP_S seconds)
export function bedLoop(type, variant = 0, sr = 48000) {
  const key = `${type}:${variant}:${sr}`;
  if (LOOPS.has(key)) return LOOPS.get(key);
  SR_ = sr;
  const r = rng(hashStr(type) ^ Math.imul(variant + 1, 2654435761));
  const L = Math.round(LOOP_S * sr), X = Math.round(LOOP_X * sr), pre = Math.round(0.4 * sr), n = pre + L + X;
  const raw = svf(SOUNDS[type](n, sr, r, 1, n / sr, {period: LOOP_S, variant}), sr, 35, 0.707, 'hp').subarray(pre);   // the filters settle in the pre-roll
  const y = seamless(raw, L, X);
  let m = 0; for (let i = 0; i < L; i++) m += y[i]; m /= L;
  const g = levelGain(y.map((v) => v - m), sr, type, 0);
  for (let i = 0; i < L; i++) y[i] = (y[i] - m) * g;
  LOOPS.set(key, y);
  return y;
}
// a loop laid for n samples from a seeded point in it, faded in and out
function placeLoop(loop, n, sr, c, r) {
  const L = loop.length, off = Math.floor(r() * L), y = new Float32Array(n);
  const a = Math.max(1, Math.min(n / 2, Math.round((c.fadeIn ?? 0.4) * sr))), b = Math.max(1, Math.min(n / 2, Math.round((c.fadeOut ?? 0.5) * sr)));
  for (let i = 0; i < n; i++) {
    let g = 1;
    if (i < a) g *= 0.5 - 0.5 * Math.cos(Math.PI * i / a);
    if (i >= n - b) g *= 0.5 - 0.5 * Math.cos(Math.PI * (n - 1 - i) / b);
    y[i] = loop[(off + i) % L] * g;
  }
  return y;
}
// a project file as a loop: its last second (or a quarter) crossfades into its start
function fileLoop(x, sr) {
  const X = Math.max(1, Math.min(Math.round(LOOP_X * sr), Math.floor(x.length / 4)));
  return x.length > 2 * X ? seamless(x, x.length - X, X) : x;
}

// the typewriter's gain is fixed from one reference line, so every key has the same level whatever the line's length
const TYPE_GAIN = new Map();
function typeGain(sr) {
  if (!TYPE_GAIN.has(sr)) {
    const o = {text: 'RAM PRASAD BISMIL, SHAHJAHANPUR', cps: TYPE_CPS, variant: 0}, dur = typeLen(o.text);
    const y = svf(SOUNDS.type(Math.round(dur * sr), sr, rng(hashStr('type')), 1, dur, o), sr, 35, 0.707, 'hp');
    TYPE_GAIN.set(sr, levelGain(y, sr, 'type', 0));
  }
  return TYPE_GAIN.get(sr);
}

// synth(type, variant, sr, {dur, text, cps, steps}): one take of a cue type. Same type + variant + opts -> the same samples.
// type takes text (and cps); roll takes steps (how many numbers it rolls through); a loop type takes dur (its length).
export function synth(type, variant = 0, sr = 48000, opts = {}) {
  const c = CUES[type];
  if (!c) throw new Error(`unknown cue type "${type}". Known: ${Object.keys(CUES).join(' ')}`);
  SR_ = sr;
  const r = rng(hashStr(type) ^ Math.imul(variant + 1, 2654435761));
  const steady = c.bed || c.loop;
  const P = steady ? 1 : 0.93 + 0.14 * r();                   // pitch per take
  const gainDb = steady ? 0 : (r() - 0.5) * 2.4;              // level per take, +-1.2 dB
  const stretch = 0.9 + 0.2 * r();
  if (c.loop) return placeLoop(bedLoop(type, variant, sr), Math.round(Math.max(0.12, opts.dur ?? LOOP_S) * sr), sr, c, r);
  const o = {...opts, variant};
  const dur = type === 'type' ? typeLen(o.text || ' ', o.cps) : Math.max(0.12, opts.dur ?? (c.dur != null ? c.dur : FIXED[type] * stretch));
  const tail = TAIL[type] ?? (c.dur != null ? 0.03 : 0);
  const n = Math.round((dur + tail) * sr);
  let x = SOUNDS[type](n, sr, r, P, dur, o);
  const pre = Math.round((c.pre || 0) * sr);
  if (pre) { const y = new Float32Array(pre + n); y.set(x, pre); x = y; }
  if (type === 'type') return finish(x, sr, type, 0, 0.002, 0.015, typeGain(sr) * Math.pow(10, gainDb / 20));
  return c.bed ? finish(x, sr, type, 0, 0.5, 0.5) : finish(x, sr, type, gainDb, c.lead || c.pre ? 0.002 : 0.006, 0.015);
}

// ---------- cues from a resolved chapter ----------
// The one place that knows the engine's field names. Times are global (ch.gStart + chapter time); t is the hit.
// The fallbacks follow the renderers (src/blocks/*.jsx) so a piece without a resolved time still sounds on its picture.
const STAMP_FALL = 0.08;   // the stamp slams this long after stampT (it springs from 2.2x and first reaches full size here)
const PIN_SEAT = 0.05;     // a pin seats this long after its piece hits the desk
const STRING_PULL = 0.45;  // a red string is taut this long after its t
const PROP_FOR = 8;        // a looping prop sounds this long unless it has untilT (or `for`)
const BELL_AFTER = 0.05;   // the carriage bell rings this long after the last letter of a long label
const BELL_GAP = 5;        // seconds between two bells at least
const RISER = 0.6;         // a burn riser starts this long before its light-burn
const HERO_ROLL_S = 0.8;   // a hero year rolls this long (src/blocks/exhibits.jsx HERO.roll)
const TAPE_ROLL_S = 0.42;  // a digit rolling inside a tape (src/look/casefile.jsx TAPE_ROLL.dur)
export function cuesFromChapter(ch) {
  const out = [], g0 = ch.gStart || 0, CPS = TYPE_CPS;
  const tMax = Number.isFinite(ch.dur) ? ch.dur : Infinity;
  const cue = (type, t, gain = 1, dur, extra) => { if (Number.isFinite(t)) out.push({t: +(g0 + t).toFixed(4), type, gain, ...(dur ? {dur: +dur.toFixed(4)} : {}), ...extra}); };
  // a typed line at its own speed; a long label (16+ letters) ends with the carriage bell
  const typeLine = (text, t, gain = 1, cps = CPS, bell = true) => {
    const s = String(text ?? ''); if (!s.trim()) return;
    cps = cps || CPS;
    cue('type', t, gain, typeLen(s, cps), {text: s, cps});
    if (bell && s.length >= LONG_LINE) cue('bell', t + (s.length - 1) / cps + BELL_AFTER, 0.8 * gain);
  };
  // the red pen strokes on a print (strike 0.3 s, trace 0.6 s, a free path), and a digit rolling inside a tape
  const penStrokes = (b) => {
    if (b.strike && b.strike.t != null) cue('ring', b.strike.t, 0.9, 0.3);
    if (b.trace && b.trace.t != null) cue('ring', b.trace.t, 1, 0.6);
    if (b.pen && b.pen.t != null) cue('ring', b.pen.t, 0.9, b.pen.dur || 0.6);
    if (b.zoom && b.zoom.t != null) cue('whoosh', b.zoom.t, 0.35, 0.8);
    for (const k of ['titleRoll', 'subRoll']) if (b[k] && b[k].t != null) cue('roll', b[k].t, 0.8, TAPE_ROLL_S, {steps: 6});
  };
  const bed = (type, t0, t1, gain = 1) => { const e = Math.min(t1, tMax); if (e - t0 > 0.15) cue(type, t0, gain, e - t0); };
  const len = (s) => String(s ?? '').length;
  // page turns: this chapter's folder slides away, the next one slides in at the end
  if (ch.page && ch.page.off != null) cue('page', ch.page.off, 1, 0.65);
  if (ch.turnIn != null) cue('page', ch.turnIn, 0.8, 0.5);
  // long camera glides (and map flights): soft air for the length of the move
  (ch.camKeys || []).forEach((k, i) => {
    const p = ch.camKeys[i - 1];
    if (!p || (k.ease !== 'glide' && k.ease !== 'flight') || !(k.k >= 0.12 || k.ease === 'flight')) return;
    cue('whoosh', p.t, Math.min(1, 0.5 + (k.k || 0.2) * 2.5), Math.max(0.6, k.t - p.t));
    // a fast move (a map flight or a long pull-back across the desk) also gets a whip at its fastest point
    if (k.ease === 'flight' || (k.k || 0) >= 0.3) cue('whip', (p.t + k.t) / 2 - 0.17, 0.55);
  });
  for (const b of ch.items || (ch.stations || []).flatMap((s) => s.blocks || [])) {
    const tIn = b.tIn, hit = tIn + (b.impact ?? 0.3);
    if (b.type === 'print') {
      cue('slap', hit);
      cue('pin', hit + PIN_SEAT, 0.9);
      const title = String(b.title || ''), lT = b.labelT ?? hit + 0.1, sT = b.subT ?? lT + len(title) / (b.titleCps || CPS) + 0.15;
      typeLine(title, lT, 1, b.titleCps);
      typeLine(String(b.sub || ''), sT, 0.9, b.subCps);
      if (b.key) typeLine(String(b.key), b.keyT ?? (b.sub ? sT + len(b.sub) / (b.subCps || CPS) : lT + len(title) / (b.titleCps || CPS)) + 0.3, 1, b.keyCps);
      if (b.ring && b.ring.t != null) cue('ring', b.ring.t, 1, 0.45);
      penStrokes(b);
      if (b.stamp) cue('stamp', (b.stampT ?? hit + 0.7) + STAMP_FALL);
    } else if (b.type === 'plate') {
      cue('slap', hit, 0.8);
      cue('pin', hit + PIN_SEAT, 0.8);
      const title = String(b.title || '').toUpperCase(), lT = b.labelT ?? hit + 0.1, sT = b.subT ?? lT + len(title) / (b.titleCps || CPS) + 0.15;
      typeLine(title, lT, 1, b.titleCps);
      typeLine(b.sub, sT, 0.9, b.subCps);
      if (b.key) typeLine(String(b.key), b.keyT ?? (b.sub ? sT + len(b.sub) / (b.subCps || CPS) : lT + len(title) / (b.titleCps || CPS)) + 0.3, 1, b.keyCps);
      penStrokes(b);
    } else if (b.type === 'quote') {
      cue('slap', hit, 0.8);
      cue('pin', hit + PIN_SEAT, 0.8);
      // the lines type one after another at twice the tape speed (a newline counts as a letter), the source after
      const cps = 2 * CPS, lines = b.lines || [b.text || ''], t0 = b.labelT ?? hit + 0.1;
      let off = 0;
      lines.forEach((l) => { typeLine(l, t0 + off / cps, 0.85, cps, false); off += len(l) + 1; });
      const tEnd = t0 + (off - 1) / cps;
      if (b.by) typeLine(`— ${b.by}`, tEnd + 0.15, 0.8, cps);
      if (b.mark) cue('ring', b.markT ?? tEnd + 0.3, 0.85, 0.35);
      if (b.strike) cue('ring', b.strikeT ?? tEnd + 0.3, 0.9, 0.3);
    } else if (b.type === 'date') {
      const d = b.date || {};
      typeLine(String(b.kicker || '').toUpperCase(), tIn, 1, b.kickerCps);
      if (b.hero) {    // hero date: the day types at 14/s, the year rolls 0.8 s and lands with a stamp and a boom
        const land = b.landT ?? tIn + HERO_ROLL_S, Y = +d.year || +String(b.text || '').replace(/\D/g, '') || 0;
        const day = [d.day, d.month].filter(Boolean).join(' ').toUpperCase();
        if (day) typeLine(day, tIn, 0.9, 14);
        cue('roll', land - HERO_ROLL_S, 1, HERO_ROLL_S, {steps: Math.min(24, Math.max(6, Y - (b.from != null ? +b.from : Y - 24)))});
        cue('stamp', land, 0.9);
        cue('boom', land, 0.7);
      } else if (d.month) {   // the calendar leaf: lands and is pinned; its day rolls up over 0.9 s
        cue('slap', hit, 0.7);
        cue('pin', hit + PIN_SEAT, 0.8);
        if (d.day) cue('roll', b.rollT ?? tIn, 1, 0.9, {steps: d.day - Math.max(1, d.day - 17)});
      } else {         // a big year: three steps up to it, 0.45 s apart, each a 0.22 s roll
        for (let k = 0; k < 3; k++) cue('roll', (b.rollT ?? tIn) + k * 0.45, 0.8, 0.22, {steps: 1});
      }
    } else if (b.type === 'counter') {
      // the roll starts as the counter appears (src/blocks/exhibits.jsx Counter) and lands 1.4 s later
      cue('roll', tIn, 1, 1.4, {steps: Math.abs((b.value ?? 0) - (b.from ?? 0))});
      typeLine(String(b.label || '').toUpperCase(), b.labelT ?? tIn + 1.4, 1, b.labelCps);
    } else if (b.type === 'headline') {
      typeLine(String(b.text || '').toUpperCase(), tIn, 1, b.cps, false);
      if (b.hi && b.hiT != null) cue('beep', b.hiT + 0.1, 0.8);
    } else if (b.type === 'stamp') {   // the verdict stamp: the spring reaches full size, stamp + a boom under it
      const t = tIn + (b.impact ?? 0.08);
      cue('stamp', t);
      cue('boom', t, 0.9);
    } else if (b.type === 'myth') {    // NOT X. Y.: the card lands, the claim types, the pen strikes it, the truth types
      cue('slap', hit, 0.8);
      cue('pin', hit + PIN_SEAT, 0.8);
      const claim = String(b.text || '').toUpperCase(), lT = b.labelT ?? hit + 0.1, tc = b.textCps || CPS;
      typeLine(claim, lT, 1, tc, false);
      const sT = b.strikeT ?? lT + len(claim) / tc + 0.3;
      cue('ring', sT, 1, 0.3);
      cue('stamp', sT + 0.3, 0.45);
      typeLine(String(b.truth || '').replace(/\.*$/, '.'), b.truthT ?? sT + 0.6, 1, b.truthCps);
    } else if (b.type === 'timeline') {   // the string draws, then each small print drops, pins and its date types
      cue('string', tIn + 0.6 - STRING_PULL, 0.8);
      (b.items || []).forEach((it, i) => {
        const tt = it.t ?? tIn + 0.4 + i * 0.5;
        cue('slap', tt + 0.42, 0.6);
        cue('pin', tt + 0.3 + PIN_SEAT, 0.7);
        typeLine(String(it.date || ''), tt + 0.45, 0.8, it.cps);
      });
    } else if (b.type === 'map') {
      cue('slap', hit, 0.7);
      cue('pin', hit + PIN_SEAT, 0.8);
      const title = String(b.title || '').toUpperCase(), lT = b.labelT ?? tIn + 0.45;
      typeLine(title, lT, 1, b.titleCps);
      typeLine(String(b.sub || '').toUpperCase(), b.subT ?? lT + len(title) / (b.titleCps || CPS) + 0.15, 0.9, b.subCps);
      for (const r of [b.route, ...(b.routes || [])].filter(Boolean)) {
        const r0 = r.t0 ?? tIn + 0.7, r1 = Math.max(r0 + 1.0, r.t1 ?? r0 + 2.2);
        cue('route', r0, 1, r1 - r0);
      }
      (b.places || []).forEach((p, i) => {
        const at = p.t ?? tIn + 0.45 + i * 0.15, name = (b.chart && b.chart.places && b.chart.places[i] || p).name;
        if (p.kind === 'sea') return;
        cue('pin', at, 0.9);
        typeLine(String(name || '').toUpperCase(), at + 0.15, 0.8);
      });
      // action icons (src/blocks/mapfx.jsx): a whip per arrow, a flyover per plane, tank rumble, bursts, ship creak,
      // a soft air for a missile's flight and the fire bed on a burning city
      (b.actions || []).forEach((a) => {
        if (a.t == null) return;
        const n = Math.max(1, Math.min(6, Math.round(a.count || 1)));
        switch (a.kind) {
          case 'arrow': for (let k = 0; k < n; k++) cue('whip', a.t + 0.14 * k, 0.9); break;
          case 'plane': for (let k = 0; k < n; k++) cue('flyover', a.t + 0.25 * k, k ? 0.75 : 1, 1.8); break;
          case 'tank': cue('tank', a.t, 1, 1.5); break;
          case 'burst': for (let k = 0; k < n; k++) cue('mapburst', a.t + 0.14 * k, 1 - 0.1 * k); break;
          case 'missile': if (a.t1 != null && a.t1 - a.t > 0.3) cue('whoosh', a.t, 0.8, a.t1 - a.t); break;
          case 'ship': cue('creak', a.t, 0.6); break;
          case 'fire': bed('fire', a.t, a.t1 ?? a.t + PROP_FOR, 0.6); break;
        }
      });
      // people prints: each slaps down and pins, its name types, then its red string goes taut
      (b.people || []).forEach((p) => {
        if (p.t == null) return;
        cue('slap', p.t, 0.5);
        cue('pin', p.t + PIN_SEAT, 0.7);
        if (p.title) typeLine(String(p.title).toUpperCase(), p.t + 0.1, 0.7);
        if (p.stringT != null) cue('string', p.stringT + 0.4, 0.8);
      });
    } else if (b.type === 'prop') {
      const end = b.untilT ?? tIn + (b.for ?? PROP_FOR);
      switch (b.kind) {
        case 'candle':
          cue('match', hit);
          bed('flame', hit + 0.05, b.outT ?? end);
          if (b.outT != null && b.outT > hit) cue('blowout', b.outT);
          break;
        case 'clock':
          if (b.spin) cue('whirr', hit, 1, Math.max(0.6, Math.min(2.0, Math.min(end, tMax) - hit)));
          else {
            cue('sweep', hit, 1, 0.7);
            for (let t = hit + 1; t < Math.min(end, tMax) - 0.05; t += 1) cue('tick', t);
          }
          break;
        case 'ship': {
          bed('ship', hit, end);
          const rr = rng(hashStr(b.id || 'ship'));
          for (let t = hit; t < Math.min(end, tMax) - 0.8; t += 3.2 + 0.8 * rr()) cue('creak', t, t === hit ? 1 : 0.7);
          break;
        }
        case 'train':
          bed('train', tIn, end);
          cue('whistle', hit);
          break;
        case 'gunshot':   // the crack, with a boom layered under it; a cannon ("cannon": true) is all boom
          cue('gunshot', hit, b.cannon ? 0.7 : 1);
          cue('boom', hit, b.cannon ? 1.6 : 0.6);
          break;
        case 'snow':
          bed('wind', tIn, end);
          break;
        case 'compass':
          cue('compass', hit, 1, 0.9);
          break;
        case 'hourglass':
          cue('flip', hit + 0.4);
          bed('sand', hit + 0.4, end);
          break;
        case 'fire':
          bed('fire', hit, end);
          break;
        case 'coins': {
          const n = Math.max(3, Math.min(6, Math.round(b.count ?? b.n ?? 3 + hashStr(b.id || 'coins') % 4)));
          for (let i = 0; i < n; i++) cue('coin', hit + i * 0.18, 1 - 0.08 * i);
          break;
        }
      }
    }
  }
  // red strings: a soft pull, then the twang as the string goes taut
  for (const s of ch.strings || []) if (s.t != null) cue('string', s.t + STRING_PULL);
  // scene shells: a whip or slide cut sweeps air across the cut, a shutter clacks
  if (ch.shellIn === 'whip' || ch.shellIn === 'slide') cue('whip', -0.17, ch.shellIn === 'whip' ? 1 : 0.7);
  if (ch.shellIn === 'shutter') cue('flip', -0.004, 0.6);
  // light-burns: a rising air into every big burn (stamps, hero dates, chapter changes; not the small map bursts)
  for (const bn of ch.burns || []) if ((bn.k ?? 1) >= 0.45) cue('riser', bn.t - RISER, 0.6 + 0.4 * Math.min(1, bn.k ?? 1), RISER);
  // the bell is a punctuation mark, not a pattern: at most one every BELL_GAP seconds
  let lastBell = -Infinity;
  return out.sort((a, b) => a.t - b.t).filter((c) => c.type !== 'bell' || (c.t - lastBell >= BELL_GAP && (lastBell = c.t, true)));
}

// ---------- project files (e.g. Epidemic Sound) ----------
// projects/<slug>/sounds/sounds.json: {"slap": {"file": "slap.wav", "title": "...", "id": "..."}, ...}
// A cue may also list several files ([{file,...}, ...]); the takes rotate through them.
function projectSounds(projectDir, sr) {
  const dir = projectDir ? join(projectDir, 'sounds') : null, jf = dir && join(dir, 'sounds.json');
  if (!jf || !existsSync(jf)) return {};
  const meta = JSON.parse(readFileSync(jf, 'utf8')), out = {};
  const cache = join(dir, '.decoded');
  for (const [name, v] of Object.entries(meta)) {
    const type = ALIAS[name] || name;
    if (!CUES[type]) continue;
    const takes = [];
    for (const e of [].concat(v)) {
      const src = join(dir, e.file || '');
      if (!e.file || !existsSync(src)) continue;
      mkdirSync(cache, {recursive: true});
      const dec = join(cache, `${basename(e.file, extname(e.file))}-${statSync(src).size}-${sr}.wav`);
      if (!existsSync(dec)) ffmpeg(['-i', src, '-vn', '-ac', '1', '-ar', String(sr), '-c:a', 'pcm_s16le', dec]);
      takes.push(prepFile(readWavF32(dec), sr, type));
    }
    if (takes.length) out[type] = (out[type] || []).concat(takes);
  }
  return out;
}
// trim the silence in front, find the hit, match the level of the code-made sound of the same type
function prepFile(x, sr, type) {
  let pk = 0; for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
  const th = pk * 0.03; let on = 0; while (on < x.length && Math.abs(x[on]) < th) on++;
  const s = Math.max(0, on - Math.round(0.004 * sr));
  const y = x.slice(s);
  // the hit: the attack of the loudest moment in the first 0.3 s (the first sample at half its peak)
  let pi = 0; const look = Math.min(y.length, Math.round(0.3 * sr)); for (let i = 1; i < look; i++) if (Math.abs(y[i]) > Math.abs(y[pi])) pi = i;
  const half = 0.5 * Math.abs(y[pi]); for (let i = Math.max(0, pi - Math.round(0.03 * sr)); i < pi; i++) if (Math.abs(y[i]) >= half) { pi = i; break; }
  const pad = new Float32Array(Math.max(y.length, Math.round(0.45 * sr))); pad.set(y);
  const L = measureLufs(pad, sr), g = L > -69 ? Math.pow(10, (REF + CUES[type].level - L) / 20) : 0;
  for (let i = 0; i < y.length; i++) y[i] *= g;
  const c = CUES[type];
  return c.loop ? {x: y, loop: fileLoop(y, sr), lead: 0} : {x: y, lead: c.lead ? pi / sr : c.pre ? (on - s) / sr : 0};
}
// a stroke-type file is cut to the length of the stroke, a hit to 1.2 s, each with a short fade
function fitTake(x, sr, dur) {
  const n = Math.min(x.length, Math.round((dur ? dur + 0.12 : 1.2) * sr)), y = x.slice(0, n), f = Math.min(n, Math.round(0.04 * sr));
  for (let i = 0; i < f; i++) y[n - 1 - i] *= i / f;
  return y;
}

// ---------- the whole track ----------
export const MIN_GAP = 0.12;   // no two hits of one type closer than this (typing and beds may overlap)
// cueSound(cue, take, sr, files): the samples of one cue and the sample where they start on the track
export function cueSound(c, k, sr, files = {}) {
  const C = CUES[c.type], f = files[c.type] && files[c.type][(k - 1) % files[c.type].length];
  let x, lead;
  if (f && C.loop) { x = placeLoop(f.loop, Math.round(c.dur * sr), sr, C, rng(Math.imul(k, 2654435761))); lead = 0; }
  else if (f) { x = fitTake(f.x, sr, c.dur); lead = f.lead; }
  else { x = synth(c.type, k, sr, {dur: c.dur, text: c.text, cps: c.cps, steps: c.steps}); lead = C.lead + (C.pre || 0); }
  return {x, i0: Math.round((c.t - lead) * sr), from: f ? 'project file' : 'made by the skill'};
}
// room: 'projector' (the default bed), 'room' (a quiet room tone) or false (no bed)
export function buildSfxTrack({chapters, total, sr = 48000, projectDir = null, room = false}) {
  if (room === true) room = 'room';
  const n = Math.ceil(total * sr), track = new Float32Array(n);
  const files = projectSounds(projectDir, sr);
  const cues = chapters.flatMap((ch) => cuesFromChapter(ch)).sort((a, b) => a.t - b.t);
  const last = {}, counts = {}, from = {};
  for (const c of cues) {
    const free = c.type === 'type' || CUES[c.type].loop;
    if (!free && last[c.type] != null && c.t - last[c.type] < MIN_GAP) continue;
    last[c.type] = c.t;
    const k = counts[c.type] = (counts[c.type] || 0) + 1;
    const {x, i0, from: src} = cueSound(c, k, sr, files);
    from[c.type] = src;
    for (let i = 0; i < x.length; i++) { const j = i0 + i; if (j >= 0 && j < n) track[j] += x[i] * c.gain; }
  }
  track.counts = counts; track.from = from; track.cues = cues.length;
  // the room tone travels beside the hits (track.bed) so the mixer can set its level on its own
  if (room) {
    const bed = new Float32Array(n), src = files[room] ? files[room][0].x : synth(room, 0, sr, {dur: total});
    const L = src.length, X = Math.min(Math.round(1.5 * sr), Math.floor(L / 3)), Pd = L - X;   // a short file loops with a crossfade
    for (let i = 0; i < n; i++) {
      let v;
      if (L >= n) v = src[i];
      else { const j = i % Pd; v = j < X && i >= Pd ? src[j] * (j / X) + src[j + Pd] * (1 - j / X) : src[j]; }
      bed[i] = v * Math.min(1, i / sr / 1.5, (n - i) / sr / 1.5);
    }
    track.bed = bed; track.bedDb = room === 'projector' ? -30 : -34; counts[room] = 1; from[room] = files[room] ? 'project file' : 'made by the skill';
  }
  return track;
}

// the "## Sounds" section of the project's CREDITS.md, rewritten from sounds.json (pictures.mjs rewrites the rest)
export function writeSoundCredits(projectDir) {
  const jf = join(projectDir, 'sounds', 'sounds.json'), cf = join(projectDir, 'CREDITS.md');
  const meta = existsSync(jf) ? JSON.parse(readFileSync(jf, 'utf8')) : {};
  const rows = Object.entries(meta).filter(([k]) => CUES[ALIAS[k] || k]).flatMap(([k, v]) => [].concat(v).filter((e) => e.file && existsSync(join(projectDir, 'sounds', e.file)))
    .map((e) => `| ${k} | sounds/${e.file} | ${String(e.title || '').replace(/\|/g, '/')} | ${e.source || 'Epidemic Sound'} | ${e.id || ''} |`));
  const sec = ['## Sounds', ''];
  if (rows.length) {
    const used = new Set(Object.keys(meta).map((k) => ALIAS[k] || k));
    sec.push('| Cue | File | Title | Source | Id |', '|---|---|---|---|---|', ...rows, '');
    const rest = Object.keys(CUES).filter((k) => !used.has(k) && !CUES[k].bed);
    if (rest.length) sec.push(`Sounds made by the skill: ${rest.join(', ')}.`);
  } else sec.push('Sounds made by the skill.');
  const old = existsSync(cf) ? readFileSync(cf, 'utf8') : '# Credits\n';
  const a = old.indexOf('\n## Sounds');
  let head = old, tail = '';
  if (a >= 0) { const b = old.indexOf('\n## ', a + 3); head = old.slice(0, a); tail = b >= 0 ? old.slice(b) : ''; }
  writeFileSync(cf, head.replace(/\s*$/, '\n\n') + sec.join('\n') + '\n' + tail);
  return rows.length;
}

// 16-bit mono WAV
export function writeWav(file, x, sr) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  writeFileSync(file, b);
}

// ---------- CLI ----------
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'list') {
    for (const [k, c] of Object.entries(CUES)) console.log(`${k.padEnd(10)} ${c.what}\n${''.padEnd(10)} Epidemic search: ${c.search.map((s) => `"${s}"`).join(', ')}`);
  } else if (cmd === 'preview') {
    const PREVIEW = {type: {text: 'RAM PRASAD BISMIL, 1897', cps: TYPE_CPS}, roll: {steps: 17, dur: 0.9}};
    const dir = resolve(arg || 'sfx-preview'), sr = 48000;
    mkdirSync(dir, {recursive: true});
    const clips = Object.keys(CUES).map((type) => {
      const c = CUES[type], po = PREVIEW[type] || {};
      const takes = c.bed ? [synth(type, 0, sr)] : c.loop ? [synth(type, 0, sr, {dur: 8})] : [1, 2, 3].map((v) => synth(type, v, sr, po));
      const gap = Math.round(0.45 * sr), len = takes.reduce((a, x) => a + x.length + gap, gap), y = new Float32Array(len);
      let o = gap; for (const x of takes) { y.set(x, o); o += x.length + gap; }
      return {type, y};
    });
    // one common scale so the files keep their levels against each other
    let pk = 0; for (const {y} of clips) for (let i = 0; i < y.length; i++) pk = Math.max(pk, Math.abs(y[i]));
    const g = 0.7 / pk;
    for (const {type, y} of clips) { for (let i = 0; i < y.length; i++) y[i] *= g; writeWav(join(dir, `${type}.wav`), y, sr); }
    console.log(`${clips.length} previews -> ${dir}`);
  } else if (cmd === 'credits' && arg) {
    const n = writeSoundCredits(resolve(arg));
    console.log(`${n} project sound file(s) listed; credits -> ${join(resolve(arg), 'CREDITS.md')}`);
  } else {
    console.log('usage: node tools/sfx.mjs list | preview <dir> | credits projects/<slug>');
  }
}
