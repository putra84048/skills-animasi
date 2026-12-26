// Loudness to the Shorts target, in plain JS (Remotion's slim ffmpeg has no limiter or meter).
// measureLufs: ITU-R BS.1770 integrated loudness (K-weighting, 400 ms blocks, -70 / -10 LU gates), mono.
// truePeak: 4x interpolated peak estimate. normalize: gain to the target, then a look-ahead peak limiter so the
// true peak stays under the ceiling, repeated until the loudness lands within 0.2 LU of the target.

function biquad(x, b0, b1, b2, a0, a1, a2) {
  const y = new Float32Array(x.length);
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
function kWeight(x, sr) {
  let G = 3.99984385397, Q = 0.7071752369554193, fc = 1681.9744509555319;
  let A = Math.pow(10, G / 40), w = (2 * Math.PI * fc) / sr, al = Math.sin(w) / (2 * Q), c = Math.cos(w), sA = Math.sqrt(A);
  const y = biquad(x, A * ((A + 1) + (A - 1) * c + 2 * sA * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * sA * al),
    (A + 1) - (A - 1) * c + 2 * sA * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * sA * al);
  Q = 0.5003270373253953; fc = 38.13547087613982; w = (2 * Math.PI * fc) / sr; al = Math.sin(w) / (2 * Q); c = Math.cos(w);
  return biquad(y, (1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al);
}

export function measureLufs(x, sr) {
  const k = kWeight(x, sr), B = Math.round(0.4 * sr), step = Math.round(0.1 * sr), z = [];
  for (let s = 0; s + B <= k.length; s += step) { let e = 0; for (let i = s; i < s + B; i++) e += k[i] * k[i]; z.push(e / B); }
  const L = (m) => -0.691 + 10 * Math.log10(m);
  const g1 = z.filter((v) => L(v) > -70);
  if (!g1.length) return -70;
  const rel = L(g1.reduce((a, b) => a + b, 0) / g1.length) - 10;
  const g2 = g1.filter((v) => L(v) > rel);
  return L(g2.reduce((a, b) => a + b, 0) / g2.length);
}

// peak including 3 interpolated points between samples (Catmull-Rom), as dBFS
function tpAt(x, i) {
  let p = Math.abs(x[i]);
  if (i > 0 && i + 2 < x.length) {
    const a = x[i - 1], b = x[i], c = x[i + 1], d = x[i + 2];
    for (const u of [0.25, 0.5, 0.75]) {
      const v = 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
      if (Math.abs(v) > p) p = Math.abs(v);
    }
  }
  return p;
}
export function truePeak(x) { let p = 0; for (let i = 0; i < x.length; i++) { const v = tpAt(x, i); if (v > p) p = v; } return 20 * Math.log10(p || 1e-9); }

// look-ahead limiter: gain never above what keeps each (interpolated) peak under the ceiling, eased in over
// ~3 ms before the peak and released over ~80 ms, so no clicks
export function limit(x, sr, ceilingDb) {
  const ceil = Math.pow(10, ceilingDb / 20), n = x.length, L = Math.max(1, Math.round(0.003 * sr));
  const req = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = tpAt(x, i); req[i] = p > ceil ? ceil / p : 1; }
  // min over [i-L, i+L] (simple deque-free scan; L is small)
  const mn = new Float32Array(n);
  for (let i = 0; i < n; i++) { let m = 1; const a = Math.max(0, i - L), b = Math.min(n - 1, i + L); for (let j = a; j <= b; j++) if (req[j] < m) m = req[j]; mn[i] = m; }
  // box average over L (stays <= req inside the window), then release
  const g = new Float32Array(n), rel = 1 - Math.exp(-1 / (0.08 * sr));
  let acc = 0, prev = 1;
  for (let i = 0; i < n; i++) {
    acc += mn[i]; if (i >= L) acc -= mn[i - L];
    const box = acc / Math.min(i + 1, L);
    const v = Math.min(box, mn[i], prev + (1 - prev) * rel);
    g[i] = v; prev = v;
  }
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) y[i] = x[i] * g[i];
  return y;
}

export function normalize(x, sr, {target = -14, ceiling = -2.8} = {}) {
  const before = measureLufs(x, sr);
  let y = x, I = before;
  for (let pass = 0; pass < 8; pass++) {
    const gain = Math.pow(10, ((target - I) * (pass ? 1.4 : 1)) / 20);   // the limiter eats some of each boost, so later passes overshoot a little
    const z = new Float32Array(y.length);
    for (let i = 0; i < y.length; i++) z[i] = y[i] * gain;
    y = limit(z, sr, ceiling);
    I = measureLufs(y, sr);
    if (Math.abs(I - target) <= 0.15) break;
  }
  return {y, before, after: I, tp: truePeak(y)};
}

// read a float32 (or 16-bit) mono WAV written by ffmpeg into a Float32Array
import {readFileSync} from 'node:fs';
export function readWavF32(file) {
  const b = readFileSync(file);
  let o = 12, fmt = 3, bits = 32;
  while (o + 8 <= b.length) {
    const id = b.toString('ascii', o, o + 4), len = b.readUInt32LE(o + 4);
    if (id === 'fmt ') { fmt = b.readUInt16LE(o + 8); bits = b.readUInt16LE(o + 22); if (fmt === 0xfffe) fmt = b.readUInt16LE(o + 32); }
    if (id === 'data') {
      const n = Math.floor(Math.min(len, b.length - o - 8) / (bits / 8)), x = new Float32Array(n);
      for (let i = 0; i < n; i++) x[i] = fmt === 3 ? b.readFloatLE(o + 8 + i * 4) : b.readInt16LE(o + 8 + i * 2) / 32768;
      return x;
    }
    o += 8 + len + (len & 1);
  }
  throw new Error(`no audio data in ${file}`);
}
