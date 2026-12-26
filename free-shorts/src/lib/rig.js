// Stickman rig: poses, forward kinematics and the actor timeline.
// Pure JS (no React) so the renderer AND the self-check use the same maths.

import {cpSkeleton} from './cprig.js';

export const BONES = {torso: 2.3, uarm: 1.05, farm: 0.98, thigh: 1.55, shin: 1.5, neck: 0.62};

// Angles in degrees, absolute, for a figure FACING RIGHT. 0 = right, -90 = up, 90 = down.
// "2" = the far limb. Missing far limbs copy the near one with a small offset.
export const POSES = {
  stand:          {torso: -90, uarm: 95, farm: 92, uarm2: 85, farm2: 88, thigh: 92, shin: 90, thigh2: 88, shin2: 90},
  'walk-a':       {torso: -88, uarm: 115, farm: 100, uarm2: 65, farm2: 55, thigh: 68, shin: 100, thigh2: 112, shin2: 95},
  'walk-b':       {torso: -88, uarm: 65, farm: 55, uarm2: 115, farm2: 100, thigh: 112, shin: 95, thigh2: 68, shin2: 100},
  point:          {torso: -90, uarm: -8, farm: -12, uarm2: 85, farm2: 88, thigh: 92, shin: 90, thigh2: 88, shin2: 90},
  'arms-crossed': {torso: -90, uarm: 75, farm: -175, uarm2: 70, farm2: -170, thigh: 94, shin: 90, thigh2: 86, shin2: 90},
  'laugh-a':      {torso: -100, neck: -118, uarm: 55, farm: 165, uarm2: 60, farm2: 170, thigh: 95, shin: 90, thigh2: 85, shin2: 90},
  'laugh-b':      {torso: -84, neck: -70, uarm: 50, farm: 160, uarm2: 55, farm2: 165, thigh: 95, shin: 90, thigh2: 85, shin2: 90},
  crouch:         {torso: -55, neck: -35, uarm: 70, farm: 60, uarm2: 80, farm2: 70, thigh: 25, shin: 112, thigh2: 50, shin2: 120},
  'hammer-up':    {torso: -60, neck: -30, uarm: -95, farm: -130, uarm2: 70, farm2: 55, thigh: 25, shin: 112, thigh2: 50, shin2: 120},
  'hammer-down':  {torso: -50, neck: -25, uarm: 35, farm: 75, uarm2: 70, farm2: 55, thigh: 25, shin: 112, thigh2: 50, shin2: 120},
  address:        {torso: -62, neck: -40, uarm: 82, farm: 92, uarm2: 78, farm2: 90, thigh: 80, shin: 95, thigh2: 100, shin2: 85},
  'swing-back':   {torso: -78, neck: -45, uarm: -150, farm: -170, uarm2: -140, farm2: -165, thigh: 82, shin: 92, thigh2: 98, shin2: 88},
  'swing-through':{torso: -98, neck: -60, uarm: -35, farm: -15, uarm2: -45, farm2: -20, thigh: 82, shin: 90, thigh2: 112, shin2: 62},
  cheer:          {torso: -92, neck: -100, uarm: -50, farm: -75, uarm2: -125, farm2: -105, thigh: 96, shin: 90, thigh2: 84, shin2: 90},
  slump:          {torso: -72, neck: -20, uarm: 92, farm: 96, uarm2: 88, farm2: 94, thigh: 95, shin: 90, thigh2: 85, shin2: 90},
  think:          {torso: -90, neck: -80, uarm: 100, farm: -80, uarm2: 85, farm2: 88, thigh: 92, shin: 90, thigh2: 88, shin2: 90},
  shock:          {torso: -96, neck: -105, uarm: -130, farm: -100, uarm2: -55, farm2: -80, thigh: 100, shin: 90, thigh2: 80, shin2: 90},
  proud:          {torso: -95, neck: -108, uarm: 140, farm: 40, uarm2: 130, farm2: 50, thigh: 96, shin: 90, thigh2: 84, shin2: 90},
  'trip':         {torso: -25, neck: -5, uarm: 20, farm: 10, uarm2: 40, farm2: 25, thigh: 125, shin: 150, thigh2: 60, shin2: 110},
  fallen:         {torso: 2, neck: 0, uarm: 30, farm: 0, uarm2: 15, farm2: -5, thigh: 178, shin: 180, thigh2: 172, shin2: 178},
  kneel:          {torso: -78, neck: -55, uarm: 88, farm: 80, uarm2: 92, farm2: 85, thigh: 0, shin: 90, thigh2: 92, shin2: 180},
  'kneel-up':     {torso: -88, neck: -80, uarm: 70, farm: 40, uarm2: 92, farm2: 85, thigh: -2, shin: 90, thigh2: 95, shin2: 175},
  'sit-floor':    {torso: -84, uarm: 70, farm: 10, uarm2: 75, farm2: 15, thigh: 0, shin: 0, thigh2: -4, shin2: -3},
  paint:          {torso: -88, uarm: 20, farm: -25, uarm2: 85, farm2: 88, thigh: 92, shin: 90, thigh2: 88, shin2: 90},
  wave:           {torso: -90, uarm: -60, farm: -100, uarm2: 85, farm2: 88, thigh: 92, shin: 90, thigh2: 88, shin2: 90},
  hold:           {torso: -90, uarm: 75, farm: 5, uarm2: 80, farm2: 10, thigh: 92, shin: 90, thigh2: 88, shin2: 90},
};
export const JOINTS = ['torso', 'neck', 'uarm', 'farm', 'uarm2', 'farm2', 'thigh', 'shin', 'thigh2', 'shin2'];

export function fullPose(p) {
  const q = {...p};
  if (q.neck == null) q.neck = q.torso;
  if (q.uarm2 == null) q.uarm2 = q.uarm + 8;
  if (q.farm2 == null) q.farm2 = q.farm + 6;
  if (q.thigh2 == null) q.thigh2 = q.thigh - 4;
  if (q.shin2 == null) q.shin2 = q.shin - 3;
  return q;
}
export const getPose = (name) => {
  if (typeof name === 'object') return fullPose(name);
  const p = POSES[name];
  if (!p) throw new Error(`Unknown pose "${name}". Known: ${Object.keys(POSES).join(', ')}`);
  return fullPose(p);
};

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const lerp = (a, b, t) => a + (b - a) * t;
const mirror = (a, face) => (face >= 0 ? a : 180 - a);
const dir = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

// What the actor holds at time t: `hold` on the actor, changed by acts like {at, hold: 'hammer'} (null = empty hands).
export function holdAt(actor, t) {
  let h = actor.hold || null;
  for (const a of (actor.acts || []).slice().sort((x, y) => x.at - y.at)) { if (a.at > t) break; if ('hold' in a) h = a.hold; }
  return h;
}

// Pose of an actor at time t (seconds from shot start).
export function poseAt(actor, t) {
  const acts = (actor.acts || []).filter((a) => a.pose || a.cycle).sort((a, b) => a.at - b.at);
  let cur = getPose(actor.pose || 'stand');
  for (const a of acts) {
    if (a.at > t) break;
    let target;
    if (a.cycle) {
      const every = a.every || 0.3;
      const until = a.until ?? Infinity;
      const k = Math.floor((Math.min(t, until) - a.at) / every);
      target = getPose(a.cycle[k % a.cycle.length]);
      const prev = getPose(a.cycle[(k + a.cycle.length - 1) % a.cycle.length]);
      const local = ease(((Math.min(t, until) - a.at) % every) / Math.min(every, a.dur ?? every * 0.6));
      const from = k === 0 ? cur : prev;
      cur = blend(from, target, t > until ? 1 : local);
      continue;
    }
    target = getPose(a.pose);
    const d = a.dur ?? 0.25;
    cur = blend(cur, target, d <= 0 ? 1 : ease((t - a.at) / d));
  }
  // walking overrides legs + free arms while the actor is moving
  const m = moveState(actor, t);
  if (m.walking) {
    const ph = (t * (actor.stride || 3.2)) % 1; // cycles per second
    const wa = getPose('walk-a'), wb = getPose('walk-b');
    const s = (Math.sin(ph * 2 * Math.PI) + 1) / 2;
    for (const j of ['thigh', 'shin', 'thigh2', 'shin2']) cur[j] = lerp(wa[j], wb[j], s);
    if (!holdAt(actor, t)) for (const j of ['uarm', 'farm', 'uarm2', 'farm2']) cur[j] = lerp(wa[j], wb[j], s);
  }
  return cur;
}
function blend(a, b, k) {
  const o = {};
  for (const j of JOINTS) o[j] = lerp(a[j], b[j], k);
  return o;
}

export function moveState(actor, t) {
  let x = actor.x ?? 540, y = 0, face = typeof actor.face === 'number' ? actor.face : (actor.dir ?? 1), walking = false, lift = 0, tilt = 0;
  const evs = (actor.acts || []).slice().sort((a, b) => a.at - b.at);
  for (const a of evs) {
    if (a.at > t) break;
    if (typeof a.face === 'number') face = a.face;
    if (a.dir != null) face = a.dir;
    if (a.to != null) {
      const d = a.dur ?? 1;
      const k = ease((t - a.at) / d);
      const nx = lerp(x, a.to, a.linear ? Math.min(1, (t - a.at) / d) : k);
      if (t < a.at + d && Math.abs(a.to - x) > 20 && a.walk !== false) walking = true;
      x = nx;
    }
    if (a.lift != null) {
      const d = a.dur ?? 0.4;
      const p = Math.min(1, (t - a.at) / d);
      lift = Math.sin(p * Math.PI) * a.lift; // a hop
    }
    if (a.shake != null) {
      const d = a.dur ?? 0.5;
      if (t < a.at + d) tilt = Math.sin((t - a.at) * 40) * a.shake;
    }
  }
  return {x, face, walking, lift, tilt};
}

// Forward kinematics. Returns joint points in world px, hip placed so the lowest part touches the ground.
export function skeleton(actor, t, groundY) {
  if (actor.look) return cpSkeleton(actor, t, groundY, moveState(actor, t));
  const D = actor.D || 76;
  const r = D / 2, w = 0.34 * D;
  const p = poseAt(actor, t);
  const m = moveState(actor, t);
  const f = m.face;
  const A = (k) => mirror(p[k], f);
  const add = (o, deg, len) => {
    const [c, s] = dir(deg);
    return [o[0] + c * len * D, o[1] + s * len * D];
  };
  const hip0 = [0, 0];
  const sh = add(hip0, A('torso'), BONES.torso);
  const head = add(sh, A('neck'), BONES.neck);
  const el = add(sh, A('uarm'), BONES.uarm), ha = add(el, A('farm'), BONES.farm);
  const el2 = add(sh, A('uarm2'), BONES.uarm), ha2 = add(el2, A('farm2'), BONES.farm);
  const kn = add(hip0, A('thigh'), BONES.thigh), an = add(kn, A('shin'), BONES.shin);
  const kn2 = add(hip0, A('thigh2'), BONES.thigh), an2 = add(kn2, A('shin2'), BONES.shin);
  // lowest point rests on the ground (feet, knees, head, hands, torso ends)
  const low = Math.max(an[1] + 0.31 * w, an2[1] + 0.31 * w, kn[1] + w / 2, kn2[1] + w / 2, head[1] + r, sh[1] + w / 2, w / 2, ha[1] + w / 2, ha2[1] + w / 2);
  const hipY = (actor.y ?? groundY) - low - m.lift;
  const T = (q) => [q[0] + m.x, q[1] + hipY];
  return {
    D, r, w, face: f, tilt: m.tilt, pose: p,
    hip: T(hip0), sh: T(sh), head: T(head), el: T(el), ha: T(ha), el2: T(el2), ha2: T(ha2),
    kn: T(kn), an: T(an), kn2: T(kn2), an2: T(an2),
    handAngle: A('farm'), handAngle2: A('farm2'), torsoAngle: A('torso'), neckAngle: A('neck'),
  };
}

export function actorBox(sk) {
  const pts = [sk.hip, sk.sh, sk.el, sk.ha, sk.el2, sk.ha2, sk.kn, sk.an, sk.kn2, sk.an2];
  let x0 = Math.min(...pts.map((p) => p[0]), sk.head[0] - sk.r), x1 = Math.max(...pts.map((p) => p[0]), sk.head[0] + sk.r);
  let y0 = Math.min(...pts.map((p) => p[1]), sk.head[1] - sk.r), y1 = Math.max(...pts.map((p) => p[1]));
  return {x0, y0, x1, y1};
}
