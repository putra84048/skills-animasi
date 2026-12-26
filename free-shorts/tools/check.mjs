// Self-check: finds the obvious defects from the same maths the renderer uses.
//  - LATE CUE: an action meant for a word happens after it (or after the shot ends)
//  - OFF-FRAME: a character's head is cut by the frame edge, or hidden under the Shorts buttons
//  - TEXT OVERLAP: the caption covers a sign, a number, or a face
// Fixable ones carry a `fix` the make script can apply to story.json with --fix.
import {skeleton, holdAt} from '../src/lib/rig.js';
import {cameraAt, cpCamera, groundOf, propAt, toScreen} from '../src/lib/scene.js';
import {chunks, captionBox, cpWordAt, CP_CAPTION} from '../src/lib/captions.js';

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const inter = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

function textBoxes(shot, t, cam) {
  const out = [];
  for (const p of shot.props || []) {
    const s = propAt(p, t);
    if (!s.show || !['sign', 'marker', 'text'].includes(p.kind)) continue;
    const S = (p.size || 1) * s.scale;
    let w, h, cy;
    if (p.kind === 'sign') { w = (p.w || 420) * S; h = (p.h || 180) * S; cy = s.y - h * 0.7; }
    else if (p.kind === 'marker') { w = 76 * S; h = 150 * S; cy = s.y - 75 * S; }
    else { const fs = (p.fontSize || 110) * S; w = String(p.text).length * fs * 0.7; h = fs; cy = s.y; }
    const a = toScreen(cam, [s.x - w / 2, cy - h / 2]), b = toScreen(cam, [s.x + w / 2, cy + h / 2]);
    out.push({what: `${p.kind} "${p.text}"`, x0: a[0], y0: a[1], x1: b[0], y1: b[1]});
  }
  for (const a of shot.actors || []) {
    const sk = skeleton(a, t, groundOf(shot));
    const hc = toScreen(cam, sk.head), r = sk.r * cam.zoom;
    out.push({what: `${a.id}'s head`, x0: hc[0] - r, y0: hc[1] - r, x1: hc[0] + r, y1: hc[1] + r, head: true});
    const hd = holdAt(a, t); if (hd && (hd.kind || hd) === 'sign') {
      const D = sk.D, tw = (hd.w || 2.4) * D, th = (hd.h || 1.1) * D;
      const p0 = toScreen(cam, [sk.ha[0] - tw / 2, sk.ha[1] - D - th]), p1 = toScreen(cam, [sk.ha[0] + tw / 2, sk.ha[1] - D]);
      out.push({what: `${a.id}'s sign "${hd.text}"`, x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1]});
    }
  }
  return out;
}

export function checkShot(shot) {
  const issues = [];
  const dt = 1 / 15;
  // LATE CUE
  for (const a of shot.actors || []) (a.acts || []).forEach((x, j) => {
    if (x.at > shot.duration - 0.05) issues.push({type: 'LATE CUE', shot: shot.id, msg: `${a.id} act ${j} (${x.pose || x.cycle || 'move'}) starts at ${x.at.toFixed(2)} s, at the end of the shot (it ends at ${shot.duration.toFixed(2)} s), so it never shows. Cue it on an earlier word or end-0.3, or delete it`});
    if (x.on) {
      const w = shot.words.find((y) => norm(y.w) === norm(x.on)) || shot.words.find((y) => norm(y.w).startsWith(norm(x.on)));
      if (w && x.at > w.t0 + 0.25) issues.push({type: 'LATE CUE', shot: shot.id, msg: `${a.id} "${x.pose || 'move'}" is meant for "${x.on}" (${w.t0.toFixed(2)} s) but starts at ${x.at.toFixed(2)} s`, fix: {kind: 'cue', actor: a.id, act: j, word: x.on}});
    }
  });
  for (const p of shot.props || []) (p.moves || []).forEach((m, j) => {
    if (m.at > shot.duration - 0.05) issues.push({type: 'LATE CUE', shot: shot.id, msg: `${p.id} move ${j} starts at ${m.at.toFixed(2)} s, at the end of the shot (it ends at ${shot.duration.toFixed(2)} s), so it never shows. Cue it on an earlier word or end-0.3, or delete it`});
    if (m.on) {
      const w = shot.words.find((y) => norm(y.w) === norm(m.on)) || shot.words.find((y) => norm(y.w).startsWith(norm(m.on)));
      if (w && m.at > w.t0 + 0.25) issues.push({type: 'LATE CUE', shot: shot.id, msg: `${p.id} move is meant for "${m.on}" (${w.t0.toFixed(2)} s) but starts at ${m.at.toFixed(2)} s`, fix: {kind: 'propcue', prop: p.id, move: j, word: m.on}});
    }
  });
  for (const m of (shot.camera?.moves || [])) {
    const endT = m.at + (m.dur ?? 1);
    if (m.type !== 'shake' && endT > shot.duration + 0.1) issues.push({type: 'LATE CUE', shot: shot.id, msg: `camera ${m.type} ends at ${endT.toFixed(2)} s but the shot cuts at ${shot.duration.toFixed(2)} s, so the move never finishes. Start it earlier or shorten it.`});
  }
  // OFF-FRAME and TEXT OVERLAP, sampled
  const cut = {}, ui = {}, over = {}, lastX = {};
  const cp = !!shot.scene?.set;
  const cs = shot.captions === false || cp ? [] : chunks(shot.words || []);
  const band = {}, need = {};
  const B0 = CP_CAPTION.band[0] * 1920, B1 = CP_CAPTION.band[1] * 1920;
  for (let t = 0; t < shot.duration; t += dt) {
    const cam = cp ? cpCamera(shot, t) : cameraAt(shot, t);
    for (const a of shot.actors || []) {
      if (a.hidden) continue;
      const sk = skeleton(a, t, groundOf(shot));
      const [hx, hy] = toScreen(cam, sk.head), r = sk.r * cam.zoom;
      const inside = hx - r >= 0 && hx + r <= 1080 && hy - r >= 0 && hy + r <= 1920;
      const gone = hx + r < 0 || hx - r > 1080 || hy + r < 0 || hy - r > 1920;
      if (!inside && !gone && r < 400) cut[a.id] = (cut[a.id] || 0) + dt;
      // Crackpot rule: faces never sit in the caption band (64-77 % of the frame height)
      if (cp && shot.captions !== false && inside && hy + r * 0.6 > B0 && hy - r * 0.6 < B1) { band[a.id] = (band[a.id] || 0) + dt; need[a.id] = Math.max(need[a.id] || 0, (hy + r * 0.6 - B0 + 20) / cam.zoom); }
      if (inside && (hy > 1600 || (hx > 960 && hy > 1000 && hy < 1650))) ui[a.id] = (ui[a.id] || 0) + dt;
    }
    const tb = textBoxes(shot, t, cam);
    for (const b of tb) {
      if (b.head || b.what.includes("'s sign")) continue;
      for (const h of tb.filter((x) => x.head)) if (inter(b, h) > 0.2 * (h.x1 - h.x0) * (h.y1 - h.y0)) over[`${b.what} over ${h.what}`] = (over[`${b.what} over ${h.what}`] || 0) + dt;
    }
    for (const b of tb) {
      if (b.head) continue;
      const cutBox = (b.x0 < 0 || b.x1 > 1080 || b.y0 < 0 || b.y1 > 1920) && !(b.x1 < 0 || b.x0 > 1080 || b.y1 < 0 || b.y0 > 1920);
      const cx = (b.x0 + b.x1) / 2, passing = lastX[b.what] != null && Math.abs(cx - lastX[b.what]) / dt > 300; // sliding past on a camera move is fine
      lastX[b.what] = cx;
      if (cutBox && !passing) cut['TEXT ' + b.what] = (cut['TEXT ' + b.what] || 0) + dt;
    }
    if (cp && shot.captions !== false) {
      const w = cpWordAt(shot.words || [], t);
      if (w) {
        const hw = w.length * CP_CAPTION.size * 0.36, cb = {x0: 540 - hw, x1: 540 + hw, y0: CP_CAPTION.y - CP_CAPTION.size * 0.8, y1: CP_CAPTION.y + 10};
        for (const b of tb) if (!b.head && inter(cb, b) > 0.05 * Math.min((b.x1 - b.x0) * (b.y1 - b.y0), (cb.x1 - cb.x0) * (cb.y1 - cb.y0))) over[b.what] = (over[b.what] || 0) + dt;
      }
    }
    const c = cs.find((x) => t >= x.start && t < x.end);
    if (c) {
      const cb = captionBox(c, shot.captionPos);
      for (const b of textBoxes(shot, t, cam)) {
        const area = inter(cb, b);
        if (area > (b.head ? 0.25 : 0.05) * Math.min((b.x1 - b.x0) * (b.y1 - b.y0), (cb.x1 - cb.x0) * (cb.y1 - cb.y0))) over[b.what] = (over[b.what] || 0) + dt;
      }
    }
  }
  for (const [id, s] of Object.entries(cut)) if (s > 0.4) issues.push({type: 'OFF-FRAME', shot: shot.id, msg: id.startsWith('TEXT ') ? `${id.slice(5)} is cut by the frame edge for ${s.toFixed(1)} s. Move it toward the centre or zoom less.` : `${id}'s head is cut by the frame edge for ${s.toFixed(1)} s. Move ${id}, or change the camera start/zoom.`});
  for (const [id, s] of Object.entries(ui)) if (s > 0.6) issues.push({type: 'OFF-FRAME', shot: shot.id, msg: `${id}'s head sits under the Shorts buttons/caption zone for ${s.toFixed(1)} s. Raise the camera (bigger camera y) or move ${id}.`});
  for (const [what, s] of Object.entries(over)) if (s > 0.15) issues.push(what.includes(' over ') ? {type: 'TEXT OVERLAP', shot: shot.id, msg: `${what} for ${s.toFixed(1)} s. Move the text away from the face.`} : {type: 'TEXT OVERLAP', shot: shot.id, msg: `the caption covers ${what} for ${s.toFixed(1)} s`, fix: cp || shot.captionPos === 'top' ? null : {kind: 'caption-top'}});
  for (const [id, s] of Object.entries(band)) if (s > 0.3) issues.push({type: 'FACE IN CAPTIONS', shot: shot.id, msg: `${id}'s face sits in the caption band (64-77 % down) for ${s.toFixed(1)} s. Frame the face higher (raise camera y by about ${Math.ceil(need[id])}).`, fix: {kind: 'cam-shift', dy: Math.ceil(need[id])}});
  return issues;
}

// Apply the safe fixes to the raw story (not the resolved one). Returns the list of what changed.
export function applyFixes(story, issues) {
  const done = [];
  for (const i of issues) {
    if (!i.fix) continue;
    const shot = story.shots.find((s) => s.id === i.shot);
    if (i.fix.kind === 'cam-shift') { shot.camera = shot.camera || {}; shot.camera.shiftY = Math.round((shot.camera.shiftY || 0) + i.fix.dy); done.push(`${i.shot}: camera raised ${i.fix.dy} px so the face clears the captions`); continue; }
    if (i.fix.kind === 'caption-top' && shot.captionPos !== 'top') { shot.captionPos = 'top'; done.push(`${i.shot}: caption moved to the top (it covered something)`); }
    if (i.fix.kind === 'cue') { const a = shot.actors.find((x) => x.id === i.fix.actor); a.acts[i.fix.act].at = i.fix.word; done.push(`${i.shot}: ${i.fix.actor} act now starts on the word "${i.fix.word}"`); }
    if (i.fix.kind === 'propcue') { const p = shot.props.find((x) => x.id === i.fix.prop); p.moves[i.fix.move].at = i.fix.word; done.push(`${i.shot}: ${i.fix.prop} move now starts on the word "${i.fix.word}"`); }
  }
  return done;
}
