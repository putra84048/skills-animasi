// ZOOM KIT (v4.2) - shared maths for the four "zoom" styles (MARKER, GRAPHITE, INTERFACE, PRESS):
//   inkPoint   the most "inside" point of a word's ink (centre of its fattest stroke) + the word's real width, so a
//              camera can dive INTO a letter until that stroke fills the frame
//   diveCam    the dive itself: exponential zoom (constant perceived speed, eased in) about that point, drifting to
//              the frame centre; reports when the stroke covers the whole frame (the flood)
//   camPath    a smooth camera over a page: keys {at, dur, s, x, y} blended with a sine curve in log-scale
// Everything is a pure function of t.
import {bezier, clamp, lerp, prog} from '../lib/anim.js';

export const qOut = bezier(0.22, 1, 0.36, 1);
export const sine = (p) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(p));
export const sineIn = (p) => 1 - Math.cos((Math.PI / 2) * clamp(p));
export const speedOf = (f, t) => Math.abs(f(t + 1 / 120) - f(t - 1 / 120)) * 60;
export const hexA = (hex, a) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return hex;
  const n = parseInt(m[1], 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
export const cleanWord = (s) => String(s || '').replace(/^[“"']+|[.,!?;:”"']+$/g, '');

// inline mixed type for page lines: *word* = key colour, _word_ = serif italic, ~word~ = muted
export const richParts = (text) => {
  const out = []; let mode = null;
  for (const raw of String(text || '').split(/\s+/).filter(Boolean)) {
    let w = raw, m = mode;
    const open = /^[*_~]/.exec(w);
    if (!m && open) { m = {'*': 'key', '_': 'serif', '~': 'muted'}[open[0]]; w = w.slice(1); }
    const close = /[*_~]([.,!?;:]*)$/.exec(w);
    let next = m;
    if (m && close) { w = w.slice(0, close.index) + close[1]; next = null; }
    out.push({t: w, key: m === 'key', serif: m === 'serif', muted: m === 'muted'});
    mode = next;
  }
  return out;
};
export const plainText = (text) => richParts(text).map((w) => w.t).join(' ');

// ------------------------------------------------------------------------------------------------ text metrics
// Real canvas metrics for one line of text set with `line-height: <size>px` and letter-spacing 0.
// -> {w (advance width), base (baseline y from the top of the line box)}
let _cv = null;
const _tm = new Map();
const fontStr = (family, weight, size, italic) => `${italic ? 'italic ' : ''}${weight} ${size}px "${family}"`;
export const textMetrics = (text, family, weight, size, italic = false) => {
  const key = `${family}|${weight}|${size}|${italic ? 1 : 0}|${text}`;
  if (_tm.has(key)) return _tm.get(key);
  let out = {w: String(text).length * size * 0.56, base: size * 0.8, real: false};
  try {
    if (!_cv && typeof document !== 'undefined') _cv = document.createElement('canvas');
    if (_cv) {
      const c = _cv.getContext('2d'); c.font = fontStr(family, weight, size, italic);
      const m = c.measureText(String(text));
      const A = m.fontBoundingBoxAscent ?? size * 0.9, D = m.fontBoundingBoxDescent ?? size * 0.25;
      const real = !document.fonts || document.fonts.check(fontStr(family, weight, size, italic));
      out = {w: m.width, base: (size - (A + D)) / 2 + A, real};
    }
  } catch (e) { /* estimate */ }
  if (out.real) _tm.set(key, out);
  return out;
};

// The point deepest inside the ink of `text` (largest inscribed circle, preferring letters near the word's middle).
// -> {x, y (px from the left / top of the line box at `size`), r (radius of the inscribed circle), w, base}
const _ip = new Map();
export const inkPoint = (text, family, weight, size, italic = false) => {
  const key = `${family}|${weight}|${italic ? 1 : 0}|${text}`;
  let n = _ip.get(key);
  if (!n) {
    n = {x: 0.5, y: 0.5, r: 0.06, w: String(text).length * 0.56, base: 0.8, real: false};   // in em
    try {
      const S = 160, P = 24;
      const cv = document.createElement('canvas');
      const c0 = cv.getContext('2d'); c0.font = fontStr(family, weight, S, italic);
      const m = c0.measureText(String(text));
      const A = m.fontBoundingBoxAscent ?? S * 0.9, D = m.fontBoundingBoxDescent ?? S * 0.25;
      const base = (S - (A + D)) / 2 + A;
      const cw = Math.ceil(m.width) + P * 2, ch = S + P * 2;
      cv.width = cw; cv.height = ch;
      const c = cv.getContext('2d', {willReadFrequently: true});
      c.font = fontStr(family, weight, S, italic); c.fillStyle = '#000'; c.textBaseline = 'alphabetic';
      c.fillText(String(text), P, P + base);
      const px = c.getImageData(0, 0, cw, ch).data;
      // two-pass chamfer distance transform (distance to the nearest non-ink pixel)
      const d = new Float32Array(cw * ch);
      const INF = 1e6;
      for (let i = 0; i < cw * ch; i++) d[i] = px[i * 4 + 3] > 128 ? INF : 0;
      for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++) {
        const i = y * cw + x; if (!d[i]) continue;
        d[i] = Math.min(d[i], d[i - 1] + 1, d[i - cw] + 1, d[i - cw - 1] + 1.414, d[i - cw + 1] + 1.414);
      }
      for (let y = ch - 2; y > 0; y--) for (let x = cw - 2; x > 0; x--) {
        const i = y * cw + x; if (!d[i]) continue;
        d[i] = Math.min(d[i], d[i + 1] + 1, d[i + cw] + 1, d[i + cw + 1] + 1.414, d[i + cw - 1] + 1.414);
      }
      let best = -1, bx = cw / 2, by = ch / 2, br = 1;
      const mid = P + m.width / 2, half = Math.max(1, m.width / 2);
      for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++) {
        const v = d[y * cw + x]; if (v < 2 || v >= INF) continue;
        const score = v * (1 - 0.3 * Math.abs(x - mid) / half);
        if (score > best) { best = score; bx = x; by = y; br = v; }
      }
      const real = !document.fonts || document.fonts.check(fontStr(family, weight, S, italic));
      n = {x: (bx - P) / S, y: (by - P) / S, r: Math.max(0.02, (br - 1) / S), w: m.width / S, base: base / S, real: real && best > 0};
    } catch (e) { /* fallback */ }
    if (n.real) _ip.set(key, n);
  }
  return {x: n.x * size, y: n.y * size, r: n.r * size, w: n.w * size, base: n.base * size};
};

// ------------------------------------------------------------------------------------------------ the dive
// F = the ink point on screen at scale 1, r = its inscribed radius. p runs 0..1 over the dive.
// -> {s, tx, ty} for `transform: translate(tx, ty) scale(s)` with origin 0 0 on the layer that holds the text,
//    flood = true once the stroke covers the whole frame (draw a solid fill instead of the layer).
export const diveCam = ({p, F, r, W, H, drift = 0.9}) => {
  if (p <= 0) return {s: 1, tx: 0, ty: 0, flood: false};
  const m = sine(Math.min(1, p * 1.25)) * drift;
  const fx = lerp(F.x, W / 2, m), fy = lerp(F.y, H / 2, m);
  const far = Math.hypot(Math.max(fx, W - fx), Math.max(fy, H - fy));
  const Z = Math.max(6, (1.3 * Math.hypot(W, H) * 0.56) / Math.max(2, r));
  const s = Math.exp(Math.log(Z) * sineIn(p));
  return {s, tx: fx - s * F.x, ty: fy - s * F.y, flood: s * r >= far * 1.02};
};
// when (0..1 of the dive) the flood is reached, for sound / hand-over timing
export const floodAt = ({F, r, W, H}) => {
  for (let i = 1; i <= 100; i++) if (diveCam({p: i / 100, F, r, W, H}).flood) return i / 100;
  return 1;
};

// ------------------------------------------------------------------------------------------------ page camera
// keys: [{at, dur (0.9), s, x, y}] - the page point (x, y) sits at the frame centre at scale s once the move ends.
// Moves blend with a sine curve; scale is blended in log space so a push feels even from start to end.
export const camPath = (keys, t) => {
  if (!keys || !keys.length) return {s: 1, x: 0, y: 0, v: 0};
  const at = (tt) => {
    let st = {s: keys[0].s, x: keys[0].x, y: keys[0].y};
    for (let i = 1; i < keys.length; i++) {
      const k = keys[i];
      const d = k.dur ?? 0.9;
      const p = sine(prog(tt, k.at, k.at + d));
      if (p <= 0) break;
      st = {s: Math.exp(lerp(Math.log(st.s), Math.log(k.s), p)), x: lerp(st.x, k.x, p), y: lerp(st.y, k.y, p)};
    }
    return st;
  };
  const a = at(t), b = at(t + 1 / 120), c = at(t - 1 / 120);
  return {...a, v: Math.hypot((b.x - c.x) * a.s, (b.y - c.y) * a.s) * 60};
};
export const camStyle = (cam, W, H) => ({
  transform: `translate(${(W / 2 - cam.s * cam.x).toFixed(2)}px, ${(H / 2 - cam.s * cam.y).toFixed(2)}px) scale(${cam.s.toFixed(5)})`,
  transformOrigin: '0 0',
});
