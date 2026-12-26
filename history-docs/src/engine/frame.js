// No crops while the camera rests: at every camera key (each one is a framing the camera holds or drifts through),
// every lit piece is either fully inside the frame with a safe margin, or fully outside it. A piece caught at the edge
// is pushed out with a small shift when that keeps everything else in view, otherwise the framing widens to take it in.
// Crops while the camera glides between boards are fine (the frame is moving).
import {W, H} from './camera.js';
import {rectAt, litAt} from './motion.js';

export const SAFE = 0.025;   // safe margin: 2.5 % of the frame width, on every side
const view = (v) => ({x: v.x - W / 2 / v.z, y: v.y - H / 2 / v.z, w: W / v.z, h: H / v.z});
const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
export const insideSafe = (r, V, z, frac = SAFE) => { const m = (frac * W) / z; return r.x >= V.x + m && r.y >= V.y + m && r.x + r.w <= V.x + V.w - m && r.y + r.h <= V.y + V.h - m; };
export const cropped = (r, V, z, frac = SAFE) => overlap(r, V) > 0 && !insideSafe(r, V, z, frac);
// a map the camera has pushed into (a country focus): the sheet is the stage, its edges may leave the frame
export const isStage = (b, r, V) => b.type === 'map' && V.x + V.w / 2 > r.x && V.x + V.w / 2 < r.x + r.w && V.y + V.h / 2 > r.y && V.y + V.h / 2 < r.y + r.h && (V.w < r.w * 0.98 || V.h < r.h * 0.98);
export const SAFE_MIN = 0.02;   // the self-check fails a piece closer than 2 % to the edge (the engine aims for 2.5 %)

// keys: camera keys; items: pieces with pose keys; skip(b, t): pieces to ignore at t (e.g. a headline waiting while a map is up)
export function containKeys(keys, items, skip = () => false, zmax = 1.7) {
  const fixes = [];
  // the times a key answers for: the key itself, plus 0.1 s samples of the rest segments (drift / dolly) on either side,
  // so a piece that lands mid-hold or changes pose between two keys is framed too
  const times = (i) => {
    const ts = [keys[i].t];
    const seg = (a, b) => { if (!b || b.ease === 'glide' || !a) return; for (let t = a.t + 0.1; t < b.t; t += 0.1) ts.push(t); };
    seg(keys[i - 1], keys[i]);
    seg(keys[i], keys[i + 1]);
    return ts;
  };
  const contain = (i, v) => {
    const ts = times(i), k = keys[i];
    for (let pass = 0; pass < 8; pass++) {
      const V = view(v);
      const lit = ts.flatMap((t) => items.filter((b) => litAt(b, t) && !skip(b, t)).map((b) => ({b, r: rectAt(b, t)}))).filter(({b, r}) => !isStage(b, r, V));
      const bad = lit.filter(({r}) => cropped(r, V, v.z));
      if (!bad.length) break;
      const keep = lit.filter(({r}) => insideSafe(r, V, v.z));
      const m = (SAFE * W) / v.z;
      // a) a piece mostly out of frame: shift it out on the axis that needs the least move, if all else stays in
      const out = bad.find(({r}) => overlap(r, V) < 0.5 * r.w * r.h);
      if (out) {
        const r = out.r;
        const opts = [{dx: r.x + r.w - V.x + m}, {dx: -(V.x + V.w - r.x + m)}, {dy: r.y + r.h - V.y + m}, {dy: -(V.y + V.h - r.y + m)}]
          .map((o) => ({...o, n: Math.abs(o.dx ?? o.dy)})).sort((p, q) => p.n - q.n);
        const o = opts.find((o) => o.n <= 0.15 * (o.dx != null ? V.w : V.h) && (() => { const nv = {...v, x: v.x + (o.dx ?? 0), y: v.y + (o.dy ?? 0)}, NV = view(nv); return keep.every(({r: q}) => insideSafe(q, NV, nv.z)); })());
        if (o) { v = {...v, x: v.x + (o.dx ?? 0), y: v.y + (o.dy ?? 0)}; fixes.push({t: k.t, id: out.b.id, how: 'shift'}); continue; }
      }
      // b) widen to take in every piece at the edge, with everything that was already in
      const all = [...bad, ...keep].map((x) => x.r);
      const x0 = Math.min(...all.map((q) => q.x)), y0 = Math.min(...all.map((q) => q.y));
      const x1 = Math.max(...all.map((q) => q.x + q.w)), y1 = Math.max(...all.map((q) => q.y + q.h));
      const pad = 2 * SAFE * W * 1.1;                                       // the margin on both sides, in screen px
      const fz = Math.max(0.2, Math.min(zmax, (W - pad) / (x1 - x0), (H - pad) / (y1 - y0)));
      v = {...v, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: Math.min(v.z, fz)};
      fixes.push({t: k.t, id: bad.map((x) => x.b.id).join(','), how: 'widen'});
    }
    return v;
  };
  // two passes: a key's fix changes the hold segments its neighbours answer for
  for (let pass = 0; pass < 2; pass++) keys.forEach((k, i) => {
    if (k.t <= 0.01) return;                       // the opening framing sits under the chapter page
    k.v = contain(i, {...k.v});
    // a hold whose two ends came out the same would stand still: give it a slow pull-back instead (never crops what is in)
    const p = keys[i - 1];
    if (k.ease === 'drift' && p && Math.abs(k.v.z - p.v.z) / p.v.z < 0.015 && Math.hypot(k.v.x - p.v.x, k.v.y - p.v.y) * k.v.z < 20) {
      k.v = contain(i, {...p.v, z: p.v.z * 0.96});
      fixes.push({t: k.t, id: '', how: 'pull-back'});
    }
  });
  return fixes;
}
