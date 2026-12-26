// Camera planner. The camera works in "events": a step on a board (one or more pieces landing together), a
// breather or headline on a board, or a map. Between events it moves in one of four ways:
//   seq     same board: about 1 s before the next piece's word the camera pulls back to the whole board while
//           the current piece shrinks aside, the next piece drops in on its word, the camera pushes in on it
//   glide   same board, short: starts 0.3-0.5 s before the word and lands on it
//   flight  to or from a map: leaves, passes the midpoint at z 0.55 with a 2 degree roll, lands on the map at 1.4-1.7
//   long    to the next board: a long pull-back across the desk
// Every framing gets a slow 3-7 % push that never eases to a stop (no still second inside a hold). Nothing new appears in the 0.9 s before the camera leaves a framing.
export const W = 1920, H = 1080;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const fitRect = (r, fill = 0.84, zmin = 0.3, zmax = 1.5) => ({
  x: r.x + r.w / 2, y: r.y + r.h / 2,
  z: clamp(Math.min((W * fill) / r.w, (H * fill) / r.h), zmin, zmax), rot: 0,
});
export const union = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return {x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y}; };

const easeGlide = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeDolly = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);
// a hold's slow push: mostly straight, so it never slows to a stop (an eased drift reads as a still frame for its first second)
const easeDrift = (u) => 0.75 * u + 0.25 * (0.5 - 0.5 * Math.cos(Math.PI * u));

export const LEAD = {seq: 1.0, glide: 0.45, flight: 1.75, long: 2.1};
const DUR = {seq: [0.6, 1.8], glide: [0.3, 1.2], flight: [1.2, 2.6], long: [1.4, 3.0]};
const QUIET = 0.9;

// a view (x, y, z) as a world rectangle
const rectOfView = (v) => ({x: v.x - W / 2 / v.z, y: v.y - H / 2 / v.z, w: W / v.z, h: H / v.z});

// the focus view: the group, at most 1.25x the board view, kept inside the board view; `move` leans it a little
export function focusView(group, board, move, zmax = 1.5) {
  const fz = fitRect(group, 0.86, 0.3, zmax).z;
  let z = Math.min(fz, board.z * 1.45);
  if (z < board.z * 1.06) z = Math.min(fitRect(group, 0.95, 0.3, zmax).z, board.z * 1.08);   // a big group: a gentler push
  if (z < board.z * 1.04) return null;
  const P = rectOfView(board), fw = W / z, fh = H / z;
  const lean = move === 'drift-left' ? -0.06 : move === 'drift-right' ? 0.06 : 0;
  const rise = move === 'rise' ? -0.05 : 0;
  const axis = (g0, gl, p0, pl, f, off) => {
    let lo = Math.max(g0 + gl - f / 2, p0 + f / 2), hi = Math.min(g0 + f / 2, p0 + pl - f / 2);
    const want = g0 + gl / 2 + off * f;
    if (lo > hi) { lo = hi = clamp(g0 + gl / 2, p0 + f / 2, p0 + pl - f / 2); }
    return clamp(want, lo, hi);
  };
  return {x: axis(group.x, group.w, P.x, P.w, fw, lean), y: axis(group.y, group.h, P.y, P.h, fh, rise), z, rot: 0};
}

// events: [{T, loc, kind, view, arriveLate}] sorted by T. appear: [{t, loc}] every time something new appears, and where.
// Sets e.dep (when the camera leaves the previous framing), e.arrive and e.move.
export function planDeps(events, appear) {
  const warnings = [];
  events.forEach((e, i) => {
    if (i === 0) { e.dep = null; e.arrive = e.T - 0.05; e.tk = 'start'; return; }
    const p = events[i - 1];
    const tk = e.loc === p.loc ? (e.kind === 'item' && e.k > 0 ? 'seq' : 'glide')
      : (e.loc.startsWith('M') || p.loc.startsWith('M')) ? 'flight' : 'long';
    e.tk = tk;
    e.arrive = e.T + (e.arriveLate && (tk === 'flight' || tk === 'long') ? 0.3 : -0.05);   // landing on an empty spot: the piece lands as the camera settles
    const [dmin, dmax] = DUR[tk];
    const earliest = p.arrive + 0.35;
    const nominal = e.arrive - LEAD[tk];
    const here = appear.filter((a) => a.loc === p.loc).map((a) => a.t);   // only what is in the framing being left counts
    const conflict = (dep) => here.some((a) => a >= dep - QUIET && a <= dep + 0.2 && a < e.arrive - 0.15);
    const cands = [nominal];
    for (const a of here) if (a > nominal - 3 && a < e.arrive) cands.push(a - 0.25, a + QUIET + 0.01);
    let best = null;
    for (const dep of cands) {
      const d = e.arrive - dep;
      if (dep < earliest || d < dmin || d > dmax || conflict(dep)) continue;
      const cost = Math.abs(dep - nominal);
      if (!best || cost < best.cost) best = {dep, cost};
    }
    if (!best) {
      e.dep = Math.max(earliest, Math.min(nominal, e.arrive - dmin));
      if (e.arrive - e.dep < dmin - 0.01) warnings.push({beat: e.beat, t: e.T, msg: `only ${(e.arrive - e.dep).toFixed(1)} s for the camera to get here: give the beat before it more words, or anchor this piece a little later`});
      else if (conflict(e.dep)) warnings.push({beat: e.beat, t: e.T, msg: 'something appears just before the camera leaves for this piece: anchor that piece earlier, or this one later'});
    } else e.dep = best.dep;
  });
  return warnings;
}

// slow push (3-7 %) over a hold, leaning by the beat's camera move
const drift = (v, move, pct, toward) => {
  const z = v.z * (1 + pct);
  let x = v.x, y = v.y;
  if (toward) { x += (toward[0] - x) * 0.15; y += (toward[1] - y) * 0.15; }
  if (move === 'drift-left') x -= 60 / v.z;
  else if (move === 'drift-right') x += 60 / v.z;
  else if (move === 'rise') y -= 40 / v.z;
  else if (move === 'settle') y += 30 / v.z;
  return {x, y, z, rot: 0};
};

// events with dep/arrive/view/focus -> camera keys [{t, v: {x, y, z, rot}, ease, k, roll}]
export function buildKeys(events, dur, seed = 1) {
  const keys = [];
  let roll = seed % 2 ? 2 : -2;
  const e0 = events[0];
  keys.push({t: 0, v: {...e0.view, z: e0.view.z * 0.97}});
  if (e0.arrive > 0.05) keys.push({t: e0.arrive, v: e0.view, ease: 'dolly'});
  const push = (k) => { if (k.t > keys[keys.length - 1].t + 0.02) keys.push(k); };
  events.forEach((e, i) => {
    const next = events[i + 1];
    const holdEnd = next ? next.dep : dur;
    let cur = e.view, curT = Math.max(e.arrive, keys[keys.length - 1].t);
    if (e.focus) {
      const p0 = Math.max(e.pushAt ?? (e.land ?? e.T) + 0.15, curT + 0.05), p1 = Math.min(p0 + 1.3, holdEnd - 0.05);
      if (p1 - p0 >= 0.6) {
        // a long wait before the push (a map waiting for its country's word) drifts slowly toward it, never still
        const wait = p0 - curT, w = wait > 0.8 ? drift(cur, null, 0.025 * Math.min(1, wait / 3), e.toward) : cur;
        push({t: p0, v: w, ease: wait > 0.8 ? 'drift' : 'dolly'}); push({t: p1, v: e.focus, ease: 'glide'}); cur = e.focus; curT = p1;
      }
    }
    const pct = 0.03 + 0.04 * clamp((holdEnd - curT) / 6, 0, 1);
    const held = drift(cur, e.move, pct, e.toward);
    push({t: holdEnd, v: held, ease: 'drift'});
    if (next) {
      const a = held, b = next.view;
      let k = 0, r = 0;
      if (next.tk === 'flight') { k = Math.max(0, 1 - 0.55 / Math.sqrt(a.z * b.z)); r = roll; roll = -roll; }
      else if (next.tk === 'long') { const zm = Math.max(0.4, next.midZ ?? 0.5); k = Math.max(0, 1 - zm / Math.sqrt(a.z * b.z)); }
      else if (next.tk === 'glide') k = 0.02;
      push({t: next.arrive, v: b, ease: 'glide', k, roll: r});
    }
  });
  return keys;
}

export function camAt(keys, t) {
  if (t <= keys[0].t) return {...keys[0].v, rot: keys[0].v.rot || 0, moving: 0};
  for (let j = 1; j < keys.length; j++) {
    const a = keys[j - 1], b = keys[j];
    if (t <= b.t) {
      const u = (t - a.t) / Math.max(1e-6, b.t - a.t);
      const glide = b.ease === 'glide';
      const e = glide ? easeGlide(u) : b.ease === 'drift' ? easeDrift(u) : easeDolly(u);
      const s = Math.sin(Math.PI * u);
      const z = a.v.z * Math.pow(b.v.z / a.v.z, e) * (glide ? 1 - (b.k || 0) * s : 1);
      const rot = (a.v.rot || 0) + ((b.v.rot || 0) - (a.v.rot || 0)) * e + (b.roll || 0) * s;
      return {x: a.v.x + (b.v.x - a.v.x) * e, y: a.v.y + (b.v.y - a.v.y) * e, z, rot, moving: glide ? s : 0, u: glide ? u : null};
    }
  }
  const l = keys[keys.length - 1].v;
  return {...l, rot: l.rot || 0, moving: 0};
}

// the world rectangle the camera sees (with a roll: the axis-aligned box around the turned frame)
export const viewRect = (c) => {
  const r = Math.abs((c.rot || 0) * Math.PI / 180), cs = Math.cos(r), sn = Math.sin(r);
  const w = (W * cs + H * sn) / c.z, h = (W * sn + H * cs) / c.z;
  return {x: c.x - w / 2, y: c.y - h / 2, w, h};
};
