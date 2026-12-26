// 2D motion on stills (no AI video). Every value here was measured on Voggle's Shorts
// (research/MOTION_GAP.md, toolkit T1-T13). Units: fractions of the 1080x1920 frame (W, H), degrees, seconds.
import {Easing} from 'remotion';

export const W = 1080, H = 1920;
export const EASE = {
  inout: Easing.bezier(0.33, 0, 0.2, 1),
  out: Easing.out(Easing.cubic),
  in: Easing.in(Easing.cubic),
  linear: (t) => t,
  back: Easing.out(Easing.back(1.7)),
};

// deterministic noise: same seed + step -> same value (-1..1)
export const noise = (seed, step) => {
  let s = Math.abs(Math.floor(seed * 7919 + step * 104729)) % 2147483647 || 1;
  for (let i = 0; i < 3; i++) s = (s * 16807) % 2147483647;
  return (s / 2147483647) * 2 - 1;
};

const TAU = Math.PI * 2;
// fade a periodic preset in and out over `edge` s so it never starts or stops on a jump (unless hard)
const env = (t, T, edge = 0.1) => Math.max(0, Math.min(1, t / edge, (T - t) / edge));

// T2 wobble presets: one still, rotation or offset about a pivot. Returns {x, y (fractions of W, H), r (deg)}.
// t = seconds since the preset started, T = its length, a = amount multiplier, seed for the random ones.
export const PRESETS = {
  // Julius periodic rock: 1.85 Hz, ±2 % W, slight tilt, pivot low (feet)
  rock: {pivot: 'feet', fn: (t, T, a) => { const e = env(t, T, 0.15), s = Math.sin(TAU * 1.85 * t); return {x: 0.02 * a * s * e, y: 0, r: 2 * a * s * e}; }},
  // Horse owner rock: ±3° about the feet, 0.7 s per step
  rockfeet: {pivot: 'feet', fn: (t, T, a) => ({x: 0, y: 0, r: 3 * a * Math.sin(TAU * t / 0.7) * env(t, T, 0.12)})},
  // Mike hop run: up 3 % H decaying over 5 hops, 0.38 s each, tilt -9° at the apex to +4° on landing, 2.1 % W side jolt on landing
  hop: {pivot: 'feet', fn: (t, T, a) => {
    const p = 0.38, k = Math.floor(t / p), u = (t % p) / p, decay = Math.max(0.25, 1 - k * 0.15);
    const up = Math.sin(Math.PI * u) * 0.03 * decay * a;
    const land = u > 0.85 || u < 0.12 ? (k % 2 ? 1 : -1) * 0.021 * a * decay : 0;
    return {x: land, y: -up, r: (u < 0.5 ? -9 * Math.sin(Math.PI * u) : 4 * (u - 0.5) * 2) * a * decay};
  }},
  // Mike hover bob: 2.8 Hz, y 3.6 % H p2p, tilt ±6°, slow drift 8 % W and back
  hover: {pivot: 'center', fn: (t, T, a) => ({x: 0.04 * a * Math.sin(Math.PI * t / Math.max(T, 0.1)), y: 0.018 * a * Math.sin(TAU * 2.8 * t), r: 6 * a * Math.sin(TAU * 2.8 * t + 1)})},
  // head shake "no": ±5.5° about the neck, 3.2 Hz, 2.5 cycles (0.75 s), hard start, dead stop
  shake: {pivot: 'face', len: 0.75, fn: (t, T, a) => ({x: 0, y: 0, r: t < 0.78 ? 5.5 * a * Math.sin(TAU * 3.2 * t) : 0})},
  // knock jolts: 5.5° about the face, 3 frames each, 5 frames apart, ×3 (24 fps frames -> seconds)
  knock: {pivot: 'face', len: 0.7, fn: (t, T, a) => { const p = 5 / 24, k = Math.floor(t / p), u = (t % p) / (3 / 24); return {x: 0, y: 0, r: k < 3 && u < 1 ? 5.5 * a * Math.sin(Math.PI * u) : 0}; }},
  // laugh pulses: rotation about the face + 1.6 % H down bob, 5 frames each, 8 apart, ×3, eased
  laugh: {pivot: 'face', len: 1.0, fn: (t, T, a) => { const p = 8 / 24, k = Math.floor(t / p), u = (t % p) / (5 / 24); const v = k < 3 && u < 1 ? Math.sin(Math.PI * u) : 0; return {x: 0, y: 0.016 * a * v, r: 4 * a * v}; }},
  // slow sway: ±3.3 % W at the chest, 1.3 % H bob, 1.3 s, continuous
  sway: {pivot: 'feet', fn: (t, T, a) => { const e = env(t, T, 0.2), s = Math.sin(TAU * t / 1.3); return {x: 0.033 * a * s * e * 0.5, y: 0.0065 * a * Math.abs(Math.sin(TAU * t / 1.3)) * e, r: 1.6 * a * s * e}; }},
  // pendulum: ±3.3° about the top (a hanging thing, a fist), 0.92 s
  pendulum: {pivot: 'top', fn: (t, T, a) => ({x: 0, y: 0, r: 3.3 * a * Math.sin(TAU * t / 0.92) * env(t, T, 0.12)})},
  // poster sway ±1.6 % W, 0.75 s
  poster: {pivot: 'top', fn: (t, T, a) => ({x: 0.016 * a * Math.sin(TAU * t / 0.75) * env(t, T), y: 0, r: 0})},
  // walk in place: ±2.5 % W, 0.6 s, with a step bob
  step: {pivot: 'feet', fn: (t, T, a) => { const e = env(t, T, 0.1); return {x: 0.025 * a * Math.sin(TAU * t / 0.6) * e, y: -0.01 * a * Math.abs(Math.sin(TAU * t / 0.6)) * e, r: 1.5 * a * Math.sin(TAU * t / 0.6) * e}; }},
  // gentle sway ±0.7 % W, 0.75 s
  gentle: {pivot: 'feet', fn: (t, T, a) => ({x: 0.007 * a * Math.sin(TAU * t / 0.75) * env(t, T, 0.2), y: 0, r: 0.6 * a * Math.sin(TAU * t / 0.75) * env(t, T, 0.2)})},
  // settle after a drop: damped spring 3.8 -> 1.8 -> 1 % W, half-periods of 2-3 frames
  settle: {pivot: 'feet', len: 0.6, fn: (t, T, a) => ({x: 0.038 * a * Math.exp(-t / 0.18) * Math.cos(TAU * t / 0.21), y: 0, r: 2 * a * Math.exp(-t / 0.18) * Math.sin(TAU * t / 0.21)})},
  // random jitters, a new offset every 1-2 frames (gurgle), 1-2 frames with rotation (thrash), 3-5 frames bigger (panic)
  jitter: {pivot: 'center', fn: (t, T, a, seed) => { const k = Math.floor(t * 15); return {x: 0.011 * a * noise(seed, k), y: 0.004 * a * noise(seed + 3, k), r: 0}; }},
  thrash: {pivot: 'center', fn: (t, T, a, seed) => { const k = Math.floor(t * 18); return {x: 0.025 * a * noise(seed, k), y: 0.008 * a * noise(seed + 5, k), r: 4 * a * noise(seed + 9, k)}; }},
  panic: {pivot: 'center', fn: (t, T, a, seed) => { const k = Math.floor(t * 6); return {x: 0.03 * a * noise(seed, k), y: 0, r: 1.5 * a * noise(seed + 2, k)}; }},
  // hands and props: bob ±1 % H at 0.35 s; pump = triangle 2.2 % H p2p at 5 Hz; press = 2 % H down and back ×2
  bob: {pivot: 'center', fn: (t, T, a) => ({x: 0, y: 0.01 * a * Math.sin(TAU * t / 0.35) * env(t, T), r: 0})},
  pump: {pivot: 'center', fn: (t, T, a) => { const u = (t * 5) % 1; return {x: 0, y: 0.011 * a * (u < 0.5 ? u * 4 - 1 : 3 - u * 4) * env(t, T, 0.05), r: 0}; }},
  press: {pivot: 'center', len: 0.5, fn: (t, T, a) => ({x: 0, y: t < 0.5 ? 0.02 * a * Math.max(0, Math.sin(TAU * t / 0.25)) : 0, r: 0})},
};

// T4 stretch pulse envelope: snap in over `snap` frames (ease-out), hold, ease back out over the rest
export const pulse = (k, n, snap = 3) => {
  if (k < 0 || k >= n) return 0;
  if (k < snap) return EASE.out((k + 1) / snap);
  const rest = Math.max(1, n - snap);
  return 1 - EASE.inout((k - snap) / rest);
};
