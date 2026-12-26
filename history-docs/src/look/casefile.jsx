// Look: "Case File". A dark desk under one warm lamp: sepia prints in cream borders, pinned with a red pin;
// small typewriter tapes (black = name, place, date; red = the fact that matters) that type on their word with an
// underscore cursor; one red family for pen, stamps, strings and routes. Values measured from the reference frames
// (REF_LIFE.md §1): desk #28231B centre to #0F0D0A corners (vignette 0.35), border #D6C8AB, typing 28 chars/s.
import React from 'react';
import {seeded} from '../engine/rand.js';
import {TYPE, SERIF, MONO} from './fonts.js';   // bundled with the skill (no network at render)

export const type = TYPE;     // typewriter tapes and cards
export const serif = SERIF;   // years, numbers, calendar days (400, 700, italic)
export const mono = MONO;     // typed notes, letters (400, 700)

export const C = {
  desk: '#28231b', deskEdge: '#0f0d0a', lamp: 'rgba(255,196,120,', // lamp + alpha)
  border: '#d6c8ab', borderTop: '#e0d0b0', borderBottom: '#b5a891',
  card: '#e6dac0', cardLine: 'rgba(120,96,60,.22)', paperDark: '#c9b78f',
  ink: '#1c1813', tapeBlack: '#37322f', tapeRed: '#b82c33', tapeText: '#f1e8d6',
  red: '#a93138', stamp: '#a92e2f', string: '#8a2b2d', pin: '#9d3535',
  parchment: '#dcc79a', parchSea: '#d3bd8c', parchLand: '#c5a86f', parchCoast: '#5b4426', parchGrid: 'rgba(110,80,40,.28)',
  brass: '#b08a45', wax: '#efe6d0', flame: '#ffcf6a',
};
// sepia print grade (photos are drawn through this filter)
export const SEPIA = 'grayscale(1) sepia(0.62) contrast(1.1) brightness(0.93)';
// a colour or colorized print (e.g. the 1970s-90s): saturation 0.75 and a warm cast (multiply 1.04 / 1.0 / 0.9) instead of sepia
export const FADED = 'saturate(0.75) sepia(0.12) contrast(1.04) brightness(0.97)';
export const tone = (o) => (o && (o.colour || o.color) ? FADED : SEPIA);
export const TYPE_CPS = 28;            // typewriter characters per second
export const CURSOR_HOLD = 0.4;        // the underscore stays this long after the last letter

const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const out3 = (u) => 1 - Math.pow(1 - clamp01(u), 3);
export const shadow = (lift = 0) => `drop-shadow(0 ${4 + 12 * lift}px ${3 + 9 * lift}px rgba(0,0,0,${0.55 - 0.15 * lift})) drop-shadow(0 ${16 + 18 * lift}px ${22 + 16 * lift}px rgba(0,0,0,.4))`;

// typed text at time t: how many letters show, and whether the cursor shows (it blinks 2.5x a second while typing
// and for CURSOR_HOLD after, then goes). `cps` = letters a second (the engine picks 12-34 by the label's length).
export const typed = (s, t, t0, cps = TYPE_CPS) => {
  const str = String(s);
  if (t < t0) return {txt: '', cur: false, done: false};
  const n = Math.min(str.length, Math.floor((t - t0) * cps) + 1);
  const tEnd = t0 + str.length / cps;
  const cur = t < tEnd + CURSOR_HOLD && (t < tEnd || Math.floor((t - t0) * 5) % 2 === 0);
  return {txt: str.slice(0, n), cur, done: n >= str.length};
};
export const typeDur = (s, cps = TYPE_CPS) => String(s).length / cps;

// a damped spring 0 -> 1 (with overshoot) at time d after its start; stiffness / damping / mass as in a physics spring
export const spring = (d, {stiffness = 140, damping = 15, mass = 0.9} = {}) => {
  if (d <= 0) return 0;
  const w0 = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));
  if (z >= 1) return 1 - Math.exp(-w0 * d) * (1 + w0 * d);
  const wd = w0 * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w0 * d) * (Math.cos(wd * d) + ((z * w0) / wd) * Math.sin(wd * d));
};
// the landing bump of a number: 1.08 -> 1 over 0.25 s from its landing
export const bump = (t, tLand) => { const d = t - tLand; return d < 0 || d > 0.25 ? 1 : 1 + 0.08 * (1 - out3(d / 0.25)); };

// a number inside a tape that rolls (e.g. the day of a date: 1 -> 3) and turns light red; 0.42 s
export const TAPE_ROLL = {dur: 0.42, color: '#ff8a80'};
const RollDigits = ({from, to, u, size}) => {
  const f = from + (to - from) * out3(u), cur = Math.floor(f + 1e-6), frac = f - cur;
  const pad = (v) => String(v).padStart(String(to).length, ' ');
  const lh = size;
  return (
    <span style={{display: 'inline-block', position: 'relative', height: lh, overflow: 'hidden', verticalAlign: 'top', color: u > 0 ? TAPE_ROLL.color : undefined}}>
      <span style={{visibility: 'hidden'}}>{pad(to)}</span>
      <span style={{position: 'absolute', left: 0, top: -frac * lh}}>{pad(cur)}</span>
      {frac > 0.001 ? <span style={{position: 'absolute', left: 0, top: (1 - frac) * lh}}>{pad(cur + 1)}</span> : null}
    </span>
  );
};

// a typewriter tape label: spaced mono caps on black (or red) tape; pops on (4 frames), then types.
// roll {from, t}: the first number in the text is typed as `from`, then rolls to its value at t and turns light red.
export const Tape = ({text, t, t0, red = false, size = 26, rot = 0, cps = TYPE_CPS, roll, style}) => {
  if (t < t0 - 0.12) return null;
  const pop = out3((t - t0 + 0.12) / 0.12);
  const T = String(text).toUpperCase();
  const m = roll ? T.match(/\d+/) : null;
  let shown = T;
  if (m) shown = T.slice(0, m.index) + String(roll.from).padStart(m[0].length, ' ').slice(-m[0].length) + T.slice(m.index + m[0].length);
  const {txt, cur, done} = typed(shown, t, t0, cps);
  let body = txt;
  if (m && done && roll.t != null && t >= roll.t) {
    const u = Math.min(1, (t - roll.t) / TAPE_ROLL.dur);
    body = <>{T.slice(0, m.index)}<RollDigits from={+roll.from} to={+m[0]} u={u} size={size} />{T.slice(m.index + m[0].length)}</>;
  }
  return (
    <div style={{display: 'inline-block', position: 'relative', background: red ? C.tapeRed : C.tapeBlack, color: C.tapeText, fontFamily: type, fontSize: size,
      letterSpacing: '0.14em', lineHeight: 1, padding: `${size * 0.32}px ${size * 0.5}px ${size * 0.26}px`, whiteSpace: 'pre', transform: `rotate(${rot}deg) scaleX(${0.6 + 0.4 * pop})`,
      transformOrigin: '0 50%', opacity: pop, boxShadow: '0 3px 6px rgba(0,0,0,.45)', ...style}}>
      <span style={{visibility: 'hidden'}}>{T}_</span>
      <span style={{position: 'absolute', left: size * 0.5, top: size * 0.32}}>{body}{cur ? '_' : ''}</span>
    </div>
  );
};

// the red map pin / print pin, seen from above: a sphere with its highlight at 35 % / 35 %, a dark rim and a cast
// shadow (2 / 4 px, 5 px soft); `u` 0..1 pushes it in (bigger -> its size)
export const Pin = ({size = 22, u = 1}) => (
  <svg width={size * 1.6} height={size * 1.6} viewBox="-16 -16 32 32" style={{overflow: 'visible', transform: `scale(${1 + 0.5 * (1 - out3(u))})`, opacity: Math.min(1, u * 3)}}>
    <defs>
      <radialGradient id="pinBall" cx="35%" cy="35%" r="70%"><stop offset="0" stopColor="#f2a497" /><stop offset="0.28" stopColor="#c44a46" /><stop offset="0.7" stopColor={C.pin} /><stop offset="1" stopColor="#4a1414" /></radialGradient>
      <filter id="pinShadow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.5" /></filter>
    </defs>
    <ellipse cx="2" cy="4" rx="9" ry="7" fill="rgba(0,0,0,.55)" filter="url(#pinShadow)" />
    <circle cx="0" cy="0" r="9" fill="url(#pinBall)" stroke="#3d0f0f" strokeWidth="1.1" />
    <circle cx="-3.2" cy="-3.4" r="2.1" fill="rgba(255,236,228,.75)" />
  </svg>
);

// the red pen: any path drawn on by its dash offset (in-out quad), round caps, a faint red glow under the ink
const inOutQuad = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
export const RedPen = ({d, u, width = 5, glow = true, ease = inOutQuad, opacity = 0.92}) => {
  if (u <= 0) return null;
  const e = ease(Math.min(1, u));
  return (
    <g>
      {glow ? <path d={d} fill="none" stroke={C.red} strokeWidth={width * 3} strokeLinecap="round" strokeLinejoin="round" opacity={0.16} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - e} style={{filter: `blur(${width * 0.9}px)`}} /> : null}
      <path d={d} fill="none" stroke={C.red} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - e} />
    </g>
  );
};
// a hand-drawn straight stroke from (x0,y0) to (x1,y1): a slight belly and a small hook at the end
export const penLine = (x0, y0, x1, y1, seed = 1) => {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, b = (((seed * 37) % 7) - 3) * 0.004 * L;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${((x0 + x1) / 2 + nx * b).toFixed(1)} ${((y0 + y1) / 2 + ny * b).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};
// a trace round a box (x, y, w, h), starting top-left, a little past the start, with a wobble
export const penBox = (x, y, w, h, seed = 1) => {
  const r = seeded(seed * 13 + 1), j = () => (r() - 0.5) * Math.min(w, h) * 0.02;
  const pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y], [x + w * 0.08, y]];
  return pts.map((p, i) => `${i ? 'L' : 'M'}${(p[0] + j()).toFixed(1)} ${(p[1] + j()).toFixed(1)}`).join('');
};

// a hand-drawn red pen ring that overshoots its start (u 0..1 draws it)
export const ringPath = (cx, cy, rx, ry, seed = 3) => {
  const rnd = seeded(seed), k1 = rnd() * 6, k2 = rnd() * 6, start = -Math.PI * (0.6 + rnd() * 0.3);
  let d = '';
  for (let i = 0; i <= 90; i++) {
    const a = start + (i / 90) * Math.PI * 2 * 1.15;
    const w = 1 + 0.07 * Math.sin(a * 2 + k1) + 0.04 * Math.sin(a * 3 + k2) + (i / 90) * 0.06;
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rx * w).toFixed(1) + ' ' + (cy + Math.sin(a) * ry * w).toFixed(1);
  }
  return d;
};

// film grain, re-seeded every 2 frames
export const Grain = ({id, frame = 0, opacity = 0.22}) => (
  <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'overlay', opacity, pointerEvents: 'none'}}>
    <filter id={id}><feTurbulence type="fractalNoise" baseFrequency={0.8} numOctaves={2} seed={1 + (Math.floor(frame / 2) % 9)} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="100%" height="100%" filter={`url(#${id})`} />
  </svg>
);

// the lamp: brightness at time t. A slow breathing flicker (never still), plus a halo pulse after each `pulses` time
export const lampAt = (t, pulses = []) => {
  const flick = 0.035 * Math.sin(t * 2.1) + 0.02 * Math.sin(t * 5.3 + 1.3) + 0.012 * Math.sin(t * 13.7 + 0.4);
  let halo = 0;
  for (const p of pulses) { const d = t - p; if (d >= 0 && d < 1.2) halo = Math.max(halo, Math.sin(Math.PI * Math.min(1, d / 1.2)) * (d < 0.25 ? d / 0.25 : 1)); }
  return {k: 1 + flick, halo};
};
