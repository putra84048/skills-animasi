// Props, targets and the camera. Pure JS, shared by renderer and self-check.
import {skeleton, lerp} from './rig.js';

export const W = 1080, H = 1920;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const easeIn = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x);

export const groundOf = (shot) => shot.scene?.floorY ?? 1500;

// Free prop position at time t. moves: [{at, to:[x,y], dur, arc, spin, linear}]
export function propAt(prop, t) {
  let x = prop.x ?? 540, y = prop.y ?? 1500, rot = prop.rot ?? 0, show = true, scale = prop.scale ?? 1;
  const evs = (prop.moves || []).slice().sort((a, b) => a.at - b.at);
  for (const m of evs) {
    if (m.at > t) break;
    if (m.hide) { show = false; continue; }
    if (m.show) { show = true; continue; }
    if (m.scale != null) { const k = ease((t - m.at) / (m.dur ?? 0.3)); scale = lerp(scale, m.scale, k); continue; }
    if (!m.to) continue;
    const d = m.dur ?? 1;
    const raw = Math.min(1, Math.max(0, (t - m.at) / d));
    const k = m.linear || m.arc ? raw : ease(raw);
    const nx = lerp(x, m.to[0], k), ny = lerp(y, m.to[1], k) - (m.arc ? Math.sin(raw * Math.PI) * m.arc : 0);
    rot += (m.spin || 0) * raw;
    x = nx; y = ny;
  }
  if (prop.appear != null && t < prop.appear) show = false;
  return {x, y, rot, show, scale};
}

// Resolve "hero.head", "hero", "ball", [x,y] to a world point at time t.
export function targetPoint(shot, target, t) {
  if (Array.isArray(target)) return target;
  const [id, part] = String(target).split('.');
  const actor = (shot.actors || []).find((a) => a.id === id);
  if (actor) {
    const sk = skeleton(actor, t, groundOf(shot));
    if (part === 'head') return sk.head;
    if (part === 'feet') return [sk.hip[0], groundOf(shot)];
    if (part === 'hand') return sk.ha;
    return [(sk.hip[0] + sk.sh[0]) / 2, (sk.hip[1] + sk.sh[1]) / 2];
  }
  const prop = (shot.props || []).find((p) => p.id === id);
  if (prop) { const s = propAt(prop, t); return [s.x, s.y]; }
  throw new Error(`Camera target "${target}" not found in shot ${shot.id}`);
}

// Camera: {start:{x,y,zoom} | {on, zoom}, moves:[{type, at, dur, ...}]}
// types: push (zoom to `zoom` centred on `on`), pan (to x,y), follow (track `on` until at+dur), shake.
export function cameraAt(shot, t) {
  const cam = shot.camera || {};
  const st = cam.start || {};
  let c;
  if (st.on) { const p = targetPoint(shot, st.on, 0); c = {x: p[0] + (st.dx || 0), y: p[1] + (st.dy || 0), zoom: st.zoom ?? 1}; }
  else c = {x: st.x ?? 540, y: st.y ?? 1250, zoom: st.zoom ?? 1.45};
  let shake = 0;
  for (const m of (cam.moves || []).slice().sort((a, b) => a.at - b.at)) {
    if (m.at > t) break;
    const d = m.dur ?? 1;
    if (m.type === 'shake') { if (t < m.at + d) shake = (m.amount ?? 14) * (1 - (t - m.at) / d); continue; }
    let gx = m.x ?? c.x, gy = m.y ?? c.y, gz = m.zoom ?? c.zoom;
    if (m.on) {
      const tt = m.type === 'follow' ? Math.min(t, m.at + d) : Math.min(t, m.at + d);
      const p = targetPoint(shot, m.on, m.type === 'follow' ? tt : m.at + d);
      gx = p[0] + (m.dx || 0); gy = p[1] + (m.dy || 0);
    }
    let k;
    if (m.type === 'follow') k = ease((t - m.at) / (m.ramp ?? Math.min(0.5, d)));
    else k = m.slow ? easeIn((t - m.at) / d) * 0.3 + ease((t - m.at) / d) * 0.7 : ease((t - m.at) / d);
    c = {x: lerp(c.x, gx, k), y: lerp(c.y, gy, k), zoom: lerp(c.zoom, gz, k)};
  }
  if (shake) { c.x += Math.sin(t * 61) * shake; c.y += Math.cos(t * 47) * shake; }
  return c;
}

// world -> screen
export const toScreen = (c, p) => [(p[0] - c.x) * c.zoom + W / 2, (p[1] - c.y) * c.zoom + H / 2];

// Crackpot camera: the plan's camera plus always-on drift (the camera never stops: slow sway + gentle push-in)
// and camera.shiftY (set by the self-check's --fix to lift a face out of the caption band).
export function cpCamera(shot, t) {
  const c = cameraAt(shot, t);
  const d = shot.camera?.drift ?? 1;
  if (d) {
    const ph = shot.start ?? 0;
    c.x += d * 16 * Math.sin(0.5 * (t + ph));
    c.y += d * 10 * Math.sin(0.37 * (t + ph) + 1.3);
    c.zoom *= 1 + d * 0.012 * t;
  }
  c.y += shot.camera?.shiftY || 0;
  return c;
}
