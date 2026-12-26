// Moving pieces: a piece carries pose keys [{t, x, y, s}] (top-left in world px, scale). Between two keys it
// eases in and out; before the first key it sits at the first. Used by the renderer and the self-check alike.
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const inOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

export function poseAt(b, t) {
  const k = b.keys;
  if (!k || !k.length) return {x: b.x, y: b.y, s: 1};
  if (t <= k[0].t) return k[0];
  for (let j = 1; j < k.length; j++) {
    if (t <= k[j].t) {
      const a = k[j - 1], c = k[j], e = inOut(clamp01((t - a.t) / Math.max(1e-6, c.t - a.t)));
      return {x: a.x + (c.x - a.x) * e, y: a.y + (c.y - a.y) * e, s: a.s + (c.s - a.s) * e};
    }
  }
  return k[k.length - 1];
}

export const rectAt = (b, t) => { const p = poseAt(b, t); return {x: p.x, y: p.y, w: b.w * p.s, h: b.h * p.s, s: p.s}; };
// lit = on the desk at time t (headlines leave their slot when the next beat's headline comes)
export const litAt = (b, t) => t >= b.tIn && (b.tOut == null || t < b.tOut);
