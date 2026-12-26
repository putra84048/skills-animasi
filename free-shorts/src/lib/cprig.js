// Crackpot Club character rig: bean body, rubber-hose limbs, the Crackpot face timeline.
// Proportions come from the Blender looks (crackpot-source/engine/actors.py), in metres, scaled so the head
// radius is actor.size px (default 48). Pure JS: the renderer and the self-check share it.
import {DEFAULT as FACE0} from '../draw/crackpot/face.js';
import {resolveFace, GAZE, browPair, eyePair, mouthName} from '../draw/crackpot/faces.js';

const B0 = {head_r: 0.20, leg_len: 0.76, body_w: 0.28, body_h: 0.43, body_top: 0.82, hip_x: 0.05, limb_w: 0.019, outline_w: 0.014};
// body: torso colour; decor: torso clothes; face: resting expression; head: extra face params (hair, hat, seed...)
export const LOOKS = {
  engineer: {...B0, seed: 1.3, body: '#3f7fd0', decor: {kind: 'hivis'}, face: 'neutral', head: {hair: 'brown', hat: 'helmet'}},
  boss: {...B0, head_r: 0.235, leg_len: 0.58, body_w: 0.44, body_h: 0.50, body_top: 0.90, hip_x: 0.07, limb_w: 0.022, outline_w: 0.015,
    seed: 4.2, body: '#1f2c57', decor: {kind: 'suit', lapel: '#141c3c', tie: '#d0342c', tieW: 1.25, chain: '#f2c12e', stripes: '#7f90c4'},
    face: 'smug', head: {hair: null, puffs: '#c9c9cf', cigar: true}},
  rival: {...B0, leg_len: 0.86, body_w: 0.25, body_h: 0.45, body_top: 0.95, hip_x: 0.045, limb_w: 0.017, outline_w: 0.013,
    seed: 6.6, body: '#52298a', decor: {kind: 'suit', lapel: '#121018', shirt: '#1b1924', tie: '#d92a7e', tieW: 0.6, square: '#d92a7e'},
    face: 'calm', head: {hair: 'black', moustache: true}},
  diner1: {...B0, head_r: 0.195, leg_len: 0.74, body_w: 0.27, body_h: 0.44, body_top: 0.74, hip_x: 0.045, limb_w: 0.017, outline_w: 0.013,
    seed: 2.2, body: '#d3324c', decor: {kind: 'dress', pearls: true, belt: '#f2c12e'}, face: 'beam', head: {hair: '#5a3420', long: true}},
  diner2: {...B0, body_w: 0.31, body_h: 0.45, body_top: 0.85, seed: 3.9, body: '#c8935a', decor: {kind: 'open', shirt: '#a9cdf0', lapel: '#a8743f'},
    face: 'happy', head: {hair: 'ginger', glasses: true}},
  diner3: {...B0, head_r: 0.19, leg_len: 0.72, body_w: 0.28, body_h: 0.43, body_top: 0.76, hip_x: 0.045, limb_w: 0.017, outline_w: 0.013,
    seed: 5.1, body: '#1f9e98', decor: {kind: 'dress', dots: '#f4fbfa'}, face: 'beam', head: {hair: 'blonde', bun: true}},
  diner4: {...B0, head_r: 0.205, body_w: 0.32, body_h: 0.46, body_top: 0.86, seed: 7.7, body: '#7d2236', decor: {kind: 'open', shirt: '#f6f4ee', lapel: '#5e1828', bow: '#1b1b22'},
    face: 'happy', head: {hair: 'black'}},
  // general-purpose looks for new stories
  hero: {...B0, seed: 1.9, body: '#3f7fd0', decor: {kind: 'tee'}, face: 'neutral', head: {hair: 'brown'}},
  scientist: {...B0, seed: 2.7, body: '#f4f2ec', decor: {kind: 'coat', shirt: '#9cc3e6', tie: '#2f5fa8'}, face: 'neutral', head: {hair: 'grey', glasses: true}},
  worker: {...B0, seed: 3.3, body: '#e46b2c', decor: {kind: 'hivis', vest: '#e46b2c'}, face: 'neutral', head: {hair: 'black', hat: 'helmet'}},
  chef: {...B0, body_w: 0.34, seed: 5.8, body: '#fbfbf8', decor: {kind: 'coat', shirt: '#fbfbf8'}, face: 'happy', head: {hair: 'brown', hat: 'chef'}},
  kid: {...B0, head_r: 0.21, leg_len: 0.46, body_w: 0.26, body_h: 0.34, seed: 8.8, body: '#f2b51d', decor: {kind: 'tee'}, face: 'happy', head: {hair: 'ginger'}},
  official: {...B0, seed: 9.4, body: '#3b3f4a', decor: {kind: 'suit', lapel: '#23262e', tie: '#2f5fa8', tieW: 0.8}, face: 'calm', head: {hair: 'grey', hat: 'bowler'}},
};
export const LOOK_NAMES = Object.keys(LOOKS);
export const lookOf = (actor) => {
  const base = LOOKS[actor.look];
  if (!base) throw new Error(`Unknown look "${actor.look}" on ${actor.id}. Known: ${LOOK_NAMES.join(', ')}`);
  const o = {...base, ...(actor.lookOver || {})};
  if (actor.body) o.body = actor.body;
  o.head = {...base.head, ...(actor.headOver || {}), ...(actor.hair !== undefined ? {hair: actor.hair} : {}), ...(actor.hat !== undefined ? {hat: actor.hat} : {})};
  if (actor.outfit) o.decor = {...o.decor, ...actor.outfit};
  return o;
};

// ---- poses: arm = [elbow x, y, hand x, y] from the shoulder; leg = [knee x, y, ankle x, y] from the hip.
// Units: head radii, y UP, x toward the way the character faces. "n" = near arm/leg (facing side), "f" = far one.
const A = {
  rest: [0.35, -0.85, 0.25, -1.65], point: [0.95, 0.2, 1.8, 0.45], up: [0.55, 0.8, 0.75, 1.7], wave: [0.85, 0.35, 0.75, 1.3],
  hip: [0.9, -0.45, 0.25, -0.95], fist: [0.75, 0.55, 0.55, 1.25], forward: [0.7, -0.6, 1.35, -0.45], cross: [0.5, -0.75, -0.5, -0.5],
  glass: [0.8, -0.3, 0.85, 0.6], mouth: [0.6, -0.45, -0.25, 1.0], chin: [0.65, -0.5, -0.35, 0.65], shrug: [0.8, -0.2, 1.05, 0.4],
  spread: [0.95, 0.25, 1.65, 0.95], swing: [0.8, -0.9, 1.4, -1.2], back: [-0.3, -0.85, -0.4, -1.6], lift: [0.75, 0.1, 0.6, 0.9],
  facepalm: [0.65, -0.35, -0.45, 1.55], grab: [0.85, -0.2, 1.55, 0.1], hold: [0.6, -0.75, 0.95, -0.95],
};
const LG = {
  stand: [0.05, -1.9, 0.15, -3.7], wide: [0.35, -1.85, 0.7, -3.6], 'walk-a': [0.55, -1.8, 0.45, -3.6], 'walk-b': [-0.35, -1.85, -0.75, -3.45],
  sit: [1.75, -0.15, 1.75, -1.95], kneel: [0.9, -1.25, -0.55, -1.9], 'kneel-up': [0.2, -1.9, 1.25, -1.9],
  run: [1.2, -1.15, 0.85, -2.95], 'run-b': [-0.5, -1.7, -1.5, -2.9], tiptoe: [0.05, -1.95, 0.05, -3.85],
};
// whole-body poses: [near arm, far arm, near leg, far leg, lean degrees (+ = toward facing)]
export const CP_POSES = {
  stand: ['rest', 'rest', 'stand', 'stand', 0], point: ['point', 'rest', 'stand', 'stand', 3], wave: ['wave', 'rest', 'stand', 'stand', 0],
  cheer: ['up', 'up', 'wide', 'wide', 0], shock: ['spread', 'spread', 'wide', 'wide', -6], proud: ['hip', 'hip', 'wide', 'wide', -3],
  shrug: ['shrug', 'shrug', 'stand', 'stand', 0], hold2: ['forward', 'forward', 'stand', 'stand', 2], crossed: ['cross', 'cross', 'stand', 'stand', -2],
  fist: ['fist', 'hip', 'wide', 'wide', 4], toast: ['glass', 'rest', 'stand', 'stand', -2], smoke: ['mouth', 'hip', 'stand', 'stand', -3],
  sip: ['mouth', 'rest', 'stand', 'stand', 0], think: ['chin', 'cross', 'stand', 'stand', 0], facepalm: ['facepalm', 'rest', 'stand', 'stand', 6],
  sit: ['forward', 'hold', 'sit', 'sit', 0], 'sit-rest': ['hold', 'hold', 'sit', 'sit', 0], kneel: ['rest', 'rest', 'kneel', 'kneel-up', 4],
  lift: ['lift', 'lift', 'wide', 'wide', 0], grab: ['grab', 'grab', 'wide', 'stand', 10], hold: ['hold', 'rest', 'stand', 'stand', 0],
  lean: ['back', 'back', 'wide', 'stand', -14], brace: ['spread', 'forward', 'wide', 'wide', 14], slide: ['up', 'spread', 'run', 'run-b', -16],
  run: ['swing', 'back', 'run', 'run-b', 12], tiptoe: ['shrug', 'rest', 'tiptoe', 'tiptoe', 0], 'arms-up': ['up', 'up', 'stand', 'stand', 0],
  angry: ['fist', 'fist', 'wide', 'wide', 6], laugh: ['hip', 'hip', 'wide', 'wide', -8], slump: ['rest', 'rest', 'stand', 'stand', 10],
};
export const CP_POSE_NAMES = Object.keys(CP_POSES);
const FRONT_HANDS = new Set(['mouth', 'chin', 'facepalm']);   // hands drawn over the face
const DIRECTIONAL = new Set(['forward', 'point', 'grab', 'hold', 'swing', 'back', 'glass', 'mouth', 'chin', 'facepalm']);

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const lerp = (a, b, k) => a + (b - a) * k;
const lerpV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

function poseVec(name) {
  const p = CP_POSES[name];
  if (!p) throw new Error(`Unknown pose "${name}". Known: ${CP_POSE_NAMES.join(', ')}`);
    // the far arm: symmetric shapes mirror to the far side; directional ones (forward, point...) go the same way as the near arm
  const far = DIRECTIONAL.has(p[1]) ? A[p[1]] : [-A[p[1]][0], A[p[1]][1], -A[p[1]][2], A[p[1]][3]];
  const farLeg = p[3] === 'wide' ? [-LG.wide[0], LG.wide[1], -LG.wide[2], LG.wide[3]] : LG[p[3]];
  return {v: [...A[p[0]], ...far, ...LG[p[2]], ...farLeg, p[4]], front: [FRONT_HANDS.has(p[0]), FRONT_HANDS.has(p[1])]};
}

export function cpPoseAt(actor, t, walking) {
  let cur = poseVec(actor.pose || 'stand');
  for (const a of (actor.acts || []).filter((x) => x.pose).sort((x, y) => x.at - y.at)) {
    if (a.at > t) break;
    const tgt = poseVec(a.pose);
    const k = ease((t - a.at) / (a.dur ?? 0.3));
    cur = {v: lerpV(cur.v, tgt.v, k), front: k > 0.5 ? tgt.front : cur.front};
  }
  if (walking) {   // legs swing; free arms swing opposite
    const s = (Math.sin(t * (actor.stride || 2.6) * 2 * Math.PI) + 1) / 2;
    const la = lerpV(LG['walk-a'], LG['walk-b'], s), lb = lerpV(LG['walk-b'], LG['walk-a'], s);
    for (let i = 0; i < 4; i++) { cur.v[8 + i] = la[i]; cur.v[12 + i] = lb[i]; }
  }
  return cur;
}

// ---- face timeline: shapes snap, continuous channels ease (Blender: 3-8 frames)
const EASE_S = {turn: 0.2, gx: 0.1, gy: 0.1, tilt: 0.17, blush: 0.2, brows: 0.13};
export function cpFaceAt(actor, t, look, words = []) {
  const base = resolveFace(typeof actor.face === 'string' ? actor.face : look.face || 'neutral');
  const p = {...FACE0, ...look.head, seed: look.seed, ...base};
  const cont = {turn: actor.turn ?? 0, gx: 0, gy: 0, tilt: 0, blush: base.blush ?? 0};
  if (actor.gaze) [cont.gx, cont.gy] = GAZE[actor.gaze] ?? actor.gaze;
  let brows = p.brows;
  const evs = (actor.acts || []).slice().sort((a, b) => a.at - b.at);
  const track = (key, val, at) => {
    const k = ease((t - at) / EASE_S[key]);
    cont[key] = lerp(cont[key], val, k);
  };
  for (const a of evs) {
    if (a.at > t) break;
    if (typeof a.face === 'string') {
      const f = resolveFace(a.face);
      if (f.eyes) p.eyes = f.eyes;
      if (f.mouth) p.mouth = f.mouth;
      if (f.brows) { const k = ease((t - a.at) / EASE_S.brows); brows = brows.map((b, i) => lerpV(b, f.brows[i], k)); }
      track('blush', f.blush ?? 0, a.at);
    }
    if (a.eyes) p.eyes = eyePair(a.eyes);
    if (a.mouth) p.mouth = mouthName(a.mouth);
    if (a.brows) { const nb = browPair(a.brows), k = ease((t - a.at) / EASE_S.brows); brows = brows.map((b, i) => lerpV(b, nb[i], k)); }
    if (a.turn != null) track('turn', Math.max(-1, Math.min(1, a.turn)), a.at);
    if (a.gaze != null) { const g = GAZE[a.gaze] ?? a.gaze; track('gx', g[0], a.at); track('gy', g[1], a.at); }
    if (a.tilt != null) track('tilt', (a.tilt * Math.PI) / 180, a.at);
    if (a.blush != null) track('blush', a.blush, a.at);
    if (a.back != null) p.back = !!a.back;
    if (a.blink && t < a.at + 0.12) p.eyes = ['closed', 'closed'];
  }
  // talking: the mouth flaps per word inside each say window; shout = bigger shapes
  const says = [...(actor.say ? [actor.say] : []), ...evs.filter((a) => a.say).map((a) => a.say)];
  for (const s of says) {
    const [t0, t1, mode] = s;
    if (t < t0 - 0.02 || t > t1 + 0.04) continue;
    const seq = mode === 'shout' ? ['shout', 'o', 'shout', 'gritted', 'shout', 'flat'] : ['o', 'smile', 'o', 'flat', 'grin', 'o'];
    let k = -1, m = null;
    words.forEach((w) => { if (w.t0 >= t0 - 0.02 && w.t0 <= t1 && w.t0 <= t) { k++; m = seq[k % seq.length]; if (w.t1 - w.t0 > 0.32 && t > w.t0 + (w.t1 - w.t0) * 0.5) m = t > w.t0 + (w.t1 - w.t0) * 0.7 ? seq[(k + 1) % seq.length] : 'flat'; if (t > w.t1) m = 'flat'; } });
    if (m) p.mouth = m;
  }
  // idle life: a blink every ~3.1 s (skipped while eyes are closed/happy)
  const ph = (t + (look.seed || 0) * 1.7) % 3.1;
  if (ph < 0.1 && !actor.noBlink && p.eyes.every((e) => /^(open|half|wide)/.test(e))) p.eyes = ['closed', 'closed'];
  return {...p, ...cont, brows};
}

// ---- skeleton in world px (same fields the stickman skeleton has, so camera targets and checks work)
export function cpSkeleton(actor, t, groundY, m) {
  const look = lookOf(actor);
  const R = actor.size ?? 48, s = R / look.head_r;     // px per metre
  const u = R;                                          // pose units = head radii
  const f = m.face >= 0 ? 1 : -1;
  const pose = cpPoseAt(actor, t, m.walking);
  const v = pose.v;
  const legK = look.leg_len / 0.76, armK = look.body_h / 0.43;
  const hipY = (actor.y ?? groundY) - look.leg_len * s - m.lift;
  const lean = ((v[16] + (m.tilt || 0)) * Math.PI) / 180 * f;
  const hip = [m.x, hipY];
  const rot = (dx, dy) => [hip[0] + dx * Math.cos(lean) + dy * Math.sin(lean), hip[1] - dy * Math.cos(lean) + dx * Math.sin(lean)];   // dy up
  const bob = actor.bob ? Math.abs(Math.sin(t * 2 * Math.PI * 0.6)) * 0.06 * R : 0;
  const shY = look.body_h * 0.62 * s, shX = look.body_w * 0.42 * s;
  const headY = (look.body_h - 0.05) * s + look.head_r * 0.92 * s + bob;
  const arm = (i, side) => {   // side: +1 near (facing side), -1 far
    const o = [side * f * shX, shY];
    const q = v.slice(i, i + 4);
    const xs = (x) => x * f;
    return {sh: rot(o[0], o[1]), el: rot(o[0] + xs(q[0]) * u * armK, o[1] + q[1] * u * armK), ha: rot(o[0] + xs(q[2]) * u * armK, o[1] + q[3] * u * armK)};
  };
  const leg = (i, side) => {
    const o = [side * f * look.hip_x * s, 0.02 * s];
    const q = v.slice(i, i + 4);
    const xs = (x) => x * f;
    return {hp: [hip[0] + o[0], hip[1] - o[1]], kn: [hip[0] + o[0] + xs(q[0]) * u, hip[1] - q[1] * u * legK], an: [hip[0] + o[0] + xs(q[2]) * u, hip[1] - q[3] * u * legK]};
  };
  const an = arm(0, 1), af = arm(4, -1), ln = leg(8, 1), lf = leg(12, -1);
  const head = rot(0, headY);
  const hand = an.ha, forearm = Math.atan2(an.ha[1] - an.el[1], an.ha[0] - an.el[0]) * 180 / Math.PI;
  const forearm2 = Math.atan2(af.ha[1] - af.el[1], af.ha[0] - af.el[0]) * 180 / Math.PI;
  return {
    kind: 'crackpot', look, R, s, D: 2 * R, r: R * 1.04, w: look.limb_w * s, face: f, lean, pose,
    hip, sh: [(an.sh[0] + af.sh[0]) / 2, (an.sh[1] + af.sh[1]) / 2], head, armN: an, armF: af, legN: ln, legF: lf,
    el: an.el, ha: hand, el2: af.el, ha2: af.ha, kn: ln.kn, an: ln.an, kn2: lf.kn, an2: lf.an,
    handAngle: forearm, handAngle2: forearm2, frontHands: pose.front, rot,
  };
}
