// Crackpot Club face, ported 1:1 from our own spec (crackpot-source/face-design/face2d.py) to plain geometry.
// Units: head radius = 1, u to the right, v UP, head centre at (0, 0). The SVG layer (Face.jsx) maps it to pixels.
// Pure JS: the renderer and the self-check share it.

export const INK = '#1a1a1f', SKIN = '#f8f7f3', WHITE = '#fcfcfa', SPARK = '#ffffff', RED = '#e24654', BLUSH = '#ff808c';
export const HAIR = {brown: '#80522e', grey: '#9c9ca2', black: '#2c2c32', ginger: '#c4682c', blonde: '#d9a441', white: '#e9e6e0'};
export const HAT = '#3e3f48';
export const EYE_STATES = ['open', 'half', 'closed', 'happy', 'squint', 'wide'];
export const MOUTHS = ['flat', 'smirk', 'smile', 'frown', 'o', 'grin', 'gritted', 'shout', 'laugh', 'wobble', 'scream'];

// key colour, shadow colour, bounce/rim colour, light direction (x right, y up, z to camera)
export const LIGHTS = {
  day: ['#fff9ee', '#d6dcf0', '#ffbe80', [-0.55, 0.60, 0.58]],
  hall: ['#e2ecfa', '#a6b6de', '#78d2e1', [0.45, 0.65, 0.60]],
  pink: ['#fff2f8', '#ecc8e2', '#ff8ccb', [-0.30, 0.75, 0.58]],
  night: ['#e4e8ff', '#8a92d8', '#7fb4ff', [0.40, 0.70, 0.60]],
};

export const DEFAULT = {turn: 0, tilt: 0, gx: 0, gy: 0, eyes: ['open', 'open'], brows: [[0, 0], [0, 0]], mouth: 'flat',
  nose: true, blush: 0, hair: 'brown', hat: null, back: false, seed: 0.3, light: 'flat', bars: false};

const PI = Math.PI;
export const lin = (a, b, n) => Array.from({length: n}, (_, i) => a + ((b - a) * i) / (n - 1));
export const ell = (u, v, rx, ry, n = 48, a0 = 0, a1 = 2 * PI) =>
  Array.from({length: n + 1}, (_, i) => [u + rx * Math.cos(a0 + ((a1 - a0) * i) / n), v + ry * Math.sin(a0 + ((a1 - a0) * i) / n)]);

// keep the part of a polygon below the line through c at angle ang (radians, v up)
function clipBelow(poly, c, ang) {
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const side = (p) => (p[0] - c[0]) * nx + (p[1] - c[1]) * ny;
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
    if (sa <= 0) out.push(a);
    if ((sa <= 0) !== (sb <= 0)) { const k = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  }
  return out;
}

// The pebble silhouette: outer edge and inner edge (the ink ring is heavier on the shadow side).
export function outline(seed, tilt) {
  const out = [], inn = [];
  for (let i = 0; i < 180; i++) {
    const a = (2 * PI * i) / 180;
    const r = 1 + 0.030 * Math.sin(2 * a + 0.7 + seed * 3) + 0.018 * Math.sin(3 * a + 1.9 + seed * 5) + 0.010 * Math.sin(5 * a + seed * 7);
    let u = r * Math.cos(a);
    const v = r * Math.sin(a) * 1.04;
    if (v > 0) u *= 1 - 0.05 * v;
    const w = 0.042 + 0.030 * Math.max(0, Math.cos(a + tilt + 0.8));
    const m = Math.hypot(u, v);
    out.push([u, v]);
    inn.push([(u * (m - w)) / m, (v * (m - w)) / m]);
  }
  return {out, inn};
}

// Each primitive: {layer: white|ink|spark|red|blush, kind: fill|line, pts, w0, w1, a}
const F = (layer, pts) => ({layer, kind: 'fill', pts});
const L = (layer, pts, w0, w1 = w0) => ({layer, kind: 'line', pts, w0, w1});

function eye(kind, lid, x, y, sx, side, p) {
  const P = (pts) => pts.map(([u, v]) => [x + u * sx, y + v]);
  if (kind === 'open') return [F('ink', P(ell(0, 0, 0.088, 0.128))), F('spark', P(ell(-0.028, 0.045, 0.024, 0.026, 20)))];
  if (kind === 'half') {
    const t = ((lid ?? 8) * PI / 180) * side, ly = 0.012;
    const body = clipBelow(P(ell(0, -0.01, 0.088, 0.128)), [x, y + ly], t);
    return [F('ink', body), L('ink', [[x - 0.125 * Math.cos(t), y + ly - 0.125 * Math.sin(t)], [x + 0.115 * Math.cos(t), y + ly + 0.115 * Math.sin(t)]], 0.048)];
  }
  if (kind === 'closed') return [L('ink', P(lin(-1, 1, 9).map((u) => [u * 0.1, -0.035 * (1 - u * u)])), 0.048)];
  if (kind === 'happy') return [L('ink', P(lin(-1, 1, 9).map((u) => [u * 0.1, -0.015 + 0.05 * (1 - u * u)])), 0.05)];
  if (kind === 'squint') { const d = -side; return [L('ink', P([[-d * 0.075, 0.065], [d * 0.065, 0], [-d * 0.075, -0.065]]), 0.05)]; }
  if (kind === 'wide') {
    const e = P(ell(0, 0.02, 0.135, 0.15));
    const px = x + p.gx * 0.06 * sx, py = y + 0.02 + p.gy * 0.06;
    return [F('white', e), L('ink', e, 0.042), F('ink', ell(px, py, 0.048 * sx, 0.055, 32)), F('spark', ell(px - 0.016, py + 0.02, 0.014, 0.015, 16))];
  }
  throw new Error(`[crackpot] unknown eye "${kind}"; use one of ${EYE_STATES.join(', ')} (or "half:8", "left,right")`);
}

function brow(x, y, sx, side, ang, lift) {
  const by = y + 0.235 + lift * 0.075, Lb = 0.12 * sx, a = (ang * PI) / 180;
  const inner = [x - side * Lb * Math.cos(a), by - Lb * Math.sin(a)];
  const outer = [x + side * Lb * Math.cos(a), by + Lb * Math.sin(a)];
  const mid = [(inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2 + 0.014];
  return [L('ink', [inner, mid, outer], 0.09, 0.055)];
}

function mouth(kind, u, v, sx) {
  const X = (a) => u + a * sx;
  switch (kind) {
    case 'flat': return [L('ink', [[X(-0.07), v], [X(0.075), v + 0.004]], 0.045)];
    case 'smirk': return [L('ink', [[X(-0.08), v + 0.008], [X(0), v - 0.016], [X(0.06), v - 0.005], [X(0.105), v + 0.035]], 0.045)];
    case 'smile': return [L('ink', lin(-1, 1, 11).map((a) => [X(a * 0.14), v - 0.06 * (1 - a * a) + 0.02]), 0.045)];
    case 'frown': return [F('ink', [...lin(-1, 1, 13).map((a) => [X(a * 0.075), v + 0.045 * (1 - a * a) - 0.02]), [X(0.06), v - 0.025], [X(-0.06), v - 0.025]])];
    case 'o': return [F('ink', ell(X(0.01), v - 0.01, 0.05 * sx, 0.062, 32))];
    case 'wobble': return [L('ink', lin(-1, 1, 15).map((a) => [X(a * 0.1), v + 0.014 * Math.sin(a * 9)]), 0.04)];
    case 'grin': {
      const bot = lin(1, -1, 21).map((a) => [X(a * 0.21), v + 0.04 - 0.16 * Math.sqrt(Math.max(0, 1 - a * a))]);
      return [F('ink', [[X(-0.21), v + 0.04], [X(0.21), v + 0.04], ...bot]),
        F('spark', [[X(-0.17), v + 0.022], [X(0.17), v + 0.022], [X(0.15), v - 0.035], [X(-0.15), v - 0.035]])];
    }
    case 'gritted': {
      const box = [[X(-0.14), v + 0.055], [X(0.14), v + 0.055], [X(0.14), v - 0.055], [X(-0.14), v - 0.055]];
      return [F('white', box), L('ink', [...box, box[0]], 0.04), L('ink', [[X(-0.14), v], [X(0.14), v]], 0.024),
        ...[-0.07, 0, 0.07].map((a) => L('ink', [[X(a), v + 0.055], [X(a), v - 0.055]], 0.022))];
    }
    case 'shout': case 'laugh': {
      const w = kind === 'shout' ? 0.16 : 0.2;
      const top = lin(-1, 1, 11).map((a) => [X(a * w), v + 0.05 + (kind === 'shout' ? 0.02 * (1 - a * a) : 0)]);
      const bot = lin(1, -1, 21).map((a) => [X(a * w), v + 0.05 - 0.22 * Math.sqrt(Math.max(0, 1 - a * a))]);
      const o = [F('ink', [...top, ...bot]), F('red', ell(X(0), v - 0.12, 0.10 * sx, 0.055))];
      if (kind === 'laugh') o.push(F('spark', [[X(-0.16), v + 0.04], [X(0.16), v + 0.04], [X(0.14), v], [X(-0.14), v]]));
      return o;
    }
    case 'scream': return [F('ink', ell(X(0), v - 0.13, 0.23 * sx, 0.31, 40)), F('red', ell(X(0), v - 0.32, 0.15 * sx, 0.09, 32))];
    default: throw new Error(`[crackpot] unknown mouth "${kind}"; use one of ${MOUTHS.join(', ')}`);
  }
}

function nose(u, v, turn) {
  const d = turn >= 0 ? 1 : -1, k = Math.min(1, 0.45 + Math.abs(turn));
  return [L('ink', [[u, v + 0.045], [u + d * 0.035 * k, v + 0.012], [u + d * 0.012, v - 0.02], [u - d * 0.012, v - 0.024]], 0.034, 0.028)];
}

// hair cap with a side-swept fringe; on a turned head it runs down the far side; back view = hair down to the neck
export function hairPoly(p) {
  if (p.back) return [[-1.2, 1.3], [1.2, 1.3], ...lin(1.2, -1.2, 40).map((a) => [a, -0.42 + 0.05 * Math.sin(a * 14)])];
  const t = p.turn, far = t > 0 ? -1 : 1, k = Math.min(1, Math.abs(t) * 1.6);
  const edge = lin(-1.25, 1.25, 61).map((u) => {
    let v = 0.66 - 0.07 * u * far + 0.025 * Math.sin(u * 17);
    const reach = (u * far - 0.30) / 0.6;
    if (reach > 0) v -= k * 0.95 * Math.pow(Math.min(1, reach), 1.3);
    return [u, v];
  });
  return [[-1.3, 1.4], [1.3, 1.4], ...edge.reverse()];
}

export function hatParts(kind) {
  if (!kind) return null;
  if (kind === 'bowler') {
    const crown = ell(0, 0.66, 0.68, 0.80, 48, 0, PI);
    const brim = ell(0, 0.64, 1.0, 0.15, 64);
    return {fills: [crown, brim], ink: [crown, brim], shine: [ell(0, 0.70, 0.56, 0.54, 20, (112 * PI) / 180, (150 * PI) / 180), [[-0.86, 0.71], [-0.55, 0.755]], [[-0.40, 0.77], [-0.28, 0.775]]], shineW: [0.045, 0.022, 0.018]};
  }
  if (kind === 'tophat') {   // 1800s top hat (tall crown, narrow brim)
    const crown = [[-0.62, 0.62], [-0.58, 1.75], [0.58, 1.75], [0.62, 0.62]];
    const brim = ell(0, 0.62, 0.98, 0.13, 64);
    return {fills: [crown, brim], ink: [[...crown, crown[0]], brim], shine: [[[-0.42, 0.85], [-0.40, 1.6]]], shineW: [0.05], band: [[-0.61, 0.66], [-0.60, 0.86], [0.60, 0.86], [0.61, 0.66]]};
  }
  if (kind === 'helmet' || kind === 'hardhat') {
    const dome = ell(0, 0.45, 0.92, 0.78, 48, 0, PI);
    const brim = ell(0, 0.45, 1.12, 0.10, 64);
    return {fills: [dome, brim], ink: [dome, brim], shine: [ell(0, 0.5, 0.7, 0.6, 20, (110 * PI) / 180, (150 * PI) / 180)], shineW: [0.05], colour: '#f2b51d'};
  }
  if (kind === 'chef') {
    const band = [[-0.72, 0.55], [-0.72, 1.0], [0.72, 1.0], [0.72, 0.55]];
    return {fills: [band, ell(0, 1.25, 0.9, 0.48)], ink: [[...band, band[0]], ell(0, 1.25, 0.9, 0.48)], shine: [], shineW: [], colour: '#fbfbf8'};
  }
  throw new Error(`[crackpot] unknown hat "${kind}"; use bowler, tophat, helmet or chef`);
}

// Everything drawn on the face, in layer order. p must be a full param object (see DEFAULT).
export function features(p) {
  const prims = [];
  if (!p.back) {
    const t = p.turn, fu = t * 0.30 + p.gx * 0.03, fv = -0.02 + p.gy * 0.025;
    [-1, 1].forEach((side, i) => {
      const edge = side * t > 0;
      const sx = edge ? 1 - 0.30 * Math.abs(t) : 1.0;
      const x = fu + side * 0.29 * (1 - 0.22 * Math.abs(t)) + p.gx * 0.045;
      const y = fv + 0.06 + p.gy * 0.04;
      const [kind, lid] = parseEye(p.eyes[i]);
      prims.push(...eye(kind, lid, x, y, sx, side, p));
      const [ang, lift] = p.brows[i];
      prims.push(...brow(x - p.gx * 0.03, y - p.gy * 0.03, sx, side, ang, lift));
      if (p.blush > 0) prims.push({layer: 'blush', kind: 'fill', pts: ell(x + side * 0.03, y - 0.19, 0.095 * sx, 0.05), a: p.blush});
    });
    if (p.glasses) {
      [-1, 1].forEach((side) => {
        const sx = side * t > 0 ? 1 - 0.30 * Math.abs(t) : 1.0, x = fu + side * 0.29 * (1 - 0.22 * Math.abs(t)) + p.gx * 0.045, y = fv + 0.06 + p.gy * 0.04;
        prims.push(L('ink', ell(x, y, 0.17 * sx, 0.15, 32), 0.035));
      });
      const y = fv + 0.08;
      prims.push(L('ink', [[fu - 0.29 * (1 - 0.22 * Math.abs(t)) + 0.17, y], [fu + 0.29 * (1 - 0.22 * Math.abs(t)) - 0.17, y]], 0.03));
    }
    if (p.nose) prims.push(...nose(fu + t * 0.10, fv - 0.12, t));
    if (p.moustache) {
      const mu = fu + t * 0.07, mv = fv - 0.2, sx = 1 - 0.22 * Math.abs(t);
      prims.push(F('ink', [[mu - 0.17 * sx, mv - 0.03], [mu - 0.06 * sx, mv + 0.035], [mu, mv + 0.01], [mu + 0.06 * sx, mv + 0.035], [mu + 0.17 * sx, mv - 0.03], [mu + 0.05 * sx, mv - 0.005], [mu, mv - 0.02], [mu - 0.05 * sx, mv - 0.005]]));
    }
    prims.push(...mouth(p.mouth, fu + t * 0.06, fv - 0.33, 1 - 0.22 * Math.abs(t)));
    if (p.cigar && !['shout', 'scream', 'laugh'].includes(p.mouth)) {   // QA v1: the cigar stays on the 'o' mouth (s03)
      const cu = fu + t * 0.06 + 0.08, cv = fv - 0.34, d = 1;
      prims.push({layer: 'ink', kind: 'fill', pts: [[cu, cv + 0.035], [cu + d * 0.36, cv + 0.075], [cu + d * 0.37, cv + 0.005], [cu, cv - 0.03]], col: '#8a4b22'});
      prims.push(L('ink', [[cu, cv + 0.035], [cu + d * 0.36, cv + 0.075], [cu + d * 0.37, cv + 0.005], [cu, cv - 0.03]], 0.025));
      prims.push({layer: 'red', kind: 'fill', pts: ell(cu + d * 0.375, cv + 0.04, 0.025, 0.035, 12), col: '#ff7a1a'});
    }
  }
  return prims;
}

export function parseEye(tok) {
  const [k, lid] = String(tok).split(':');
  if (!EYE_STATES.includes(k)) throw new Error(`[crackpot] unknown eye "${tok}"; use one of ${EYE_STATES.join(', ')}`);
  return [k, lid != null ? Number(lid) : 8];
}
