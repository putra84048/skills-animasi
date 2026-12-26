// story.json + voice timing -> fully numeric shots, plus the plan check.
import {getPose as stickPose} from '../src/lib/rig.js';
import {CP_POSES, CP_POSE_NAMES, lookOf} from '../src/lib/cprig.js';
import {resolveFace} from '../src/draw/crackpot/faces.js';
import {targetPoint} from '../src/lib/scene.js';

export const FPS = 30;
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

export function resolveStory(story, timing) {
  const errors = [], warnings = [...(timing.warnings || [])];
  const N = story.sentences.length;
  if (timing.sentences.length !== N) errors.push(`Timing has ${timing.sentences.length} sentences, story has ${N}. Re-run timing.`);
  // every sentence covered once, in order
  const covered = [];
  story.shots.forEach((s) => (s.say || []).forEach((i) => covered.push(i)));
  story.shots.forEach((s) => { if (!s.cont && !(s.say || []).length) errors.push(`Shot ${s.id} says no sentence (use "cont": true after a "cutAt" shot)`); });
  for (let i = 0; i < N; i++) if (!covered.includes(i)) errors.push(`Sentence ${i} ("${story.sentences[i].slice(0, 40)}…") is in no shot.`);
  if (covered.some((v, k) => k && v <= covered[k - 1])) errors.push(`Shots must cover sentences in order, each once (got ${covered.join(',')}).`);
  const ids = new Set();
  story.shots.forEach((s) => { if (ids.has(s.id)) errors.push(`Duplicate shot id ${s.id}`); ids.add(s.id); });
  if (errors.length) return {errors, warnings, shots: []};

  // shot boundaries in frames (the picture follows the voice; the voice is never cut)
  // a shot can cut inside its last sentence: "cutAt": "word" ends it there, and the next shot ({"say": [], "cont": true})
  // carries on with the rest of that sentence (for a place change in the middle of a line)
  const absWords = story.shots.map((s) => (s.say || []).flatMap((i) => timing.sentences[i].words));
  const cutT = story.shots.map((s, k) => {
    if (!s.cutAt) return null;
    const w = absWords[k].find((x) => norm(x.w) === norm(s.cutAt)) || absWords[k].find((x) => norm(x.w).startsWith(norm(s.cutAt)));
    if (!w) { errors.push(`${s.id}: cutAt word "${s.cutAt}" is not spoken in this shot`); return null; }
    return w.t0 - 0.03;
  });
  story.shots.forEach((s, k) => { if (s.cont) { if (!k || cutT[k - 1] == null) errors.push(`${s.id}: "cont" needs the shot before it to have "cutAt"`); else absWords[k] = absWords[k - 1].filter((w) => w.t0 >= cutT[k - 1]); } });
  story.shots.forEach((s, k) => { if (cutT[k] != null) absWords[k] = absWords[k].filter((w) => w.t0 < cutT[k]); });
  if (errors.length) return {errors, warnings, shots: []};
  const starts = story.shots.map((s, k) => (k === 0 ? 0 : s.cont ? cutT[k - 1] : timing.sentences[s.say[0]].t0));
  const end = timing.duration + (story.tail ?? 0.5);
  const F = starts.map((t) => Math.round(t * FPS));
  F.push(Math.round(end * FPS));
  const shots = story.shots.map((raw, k) => {
    const s = structuredClone(raw);
    const t0 = F[k] / FPS;
    s.start = t0; s.frames = F[k + 1] - F[k]; s.duration = s.frames / FPS;
    s.words = absWords[k].map((w) => ({w: w.w, t0: +(w.t0 - t0).toFixed(3), t1: +(w.t1 - t0).toFixed(3)}));
    s.text = s.words.map((w) => w.w).join(' ');
    if (story.captions === false && s.captions == null) s.captions = false;
    const T = (ref, where) => {
      if (ref == null) return ref;
      if (typeof ref === 'number') return ref;
      const m = String(ref).trim().match(/^([^#+\-]+?)(?:#(\d+))?\s*([+-]\s*[\d.]+)?$/);
      if (!m) { errors.push(`${s.id} ${where}: can't read time "${ref}"`); return 0; }
      const off = m[3] ? parseFloat(m[3].replace(/\s/g, '')) : 0;
      if (m[1] === 'start') return off;
      if (m[1] === 'end') return s.duration + off;
      const want = norm(m[1]), nth = m[2] ? +m[2] : 1;
      let hits = s.words.filter((w) => norm(w.w) === want);
      if (!hits.length) hits = s.words.filter((w) => norm(w.w).startsWith(want));
      if (hits.length < nth) { errors.push(`${s.id} ${where}: cue word "${m[1]}" is not spoken in this shot ("${s.text.slice(0, 60)}…")`); return 0; }
      return +(hits[nth - 1].t0 + off).toFixed(3);
    };
    s.sfx = (s.sfx || []).map((x) => ({...x, at: T(x.at, 'sfx')}));
    // keyed values anywhere in the scene or on props: [[cue, value], ...] -> [[seconds, value], ...]
    const keys = (v, where) => (Array.isArray(v) && v.length && Array.isArray(v[0]) ? v.map(([c, x]) => [T(c, where), x]) : v);
    if (s.scene) { s.scene = {...s.scene}; for (const k of Object.keys(s.scene)) s.scene[k] = keys(s.scene[k], `scene.${k}`); if (s.scene.flash) s.scene.flash = s.scene.flash.map((c) => T(c, 'scene.flash')); }
    // actors: cast defaults + shot overrides
    s.actors = (s.actors || []).map((a) => {
      const cast = (story.cast || {})[a.id] || {};
      const outfit = {...(cast.outfit || {}), ...(a.outfit || {})};
      const o = {...cast, ...a, outfit};
      const getPose = (n) => { if (!o.look) return stickPose(n); if (!CP_POSES[n]) throw new Error(`Unknown pose "${n}". Known: ${CP_POSE_NAMES.join(', ')}`); };
      if (o.look) { try { lookOf(o); if (typeof o.face === 'string') resolveFace(o.face); } catch (e) { errors.push(`${s.id}: ${e.message}`); } }
      if (o.tiltBody != null) o.tiltBody = keys(o.tiltBody, `${a.id}.tiltBody`);
      o.acts = (o.acts || []).map((x, j) => {
        const y = {...x, at: T(x.at ?? 0, `${a.id} act ${j}`)};
        if (y.until != null) y.until = T(y.until, `${a.id} act ${j} until`);
        if (y.say) y.say = [T(y.say[0], `${a.id} say`), T(y.say[1], `${a.id} say`), y.say[2]];
        if (typeof y.face === 'string' && o.look) { try { resolveFace(y.face); } catch (e) { errors.push(`${s.id}: ${e.message}`); } }
        if (y.pose) { try { getPose(y.pose); } catch (e) { errors.push(`${s.id}: ${e.message}`); } }
        if (y.cycle) y.cycle.forEach((p) => { try { getPose(p); } catch (e) { errors.push(`${s.id}: ${e.message}`); } });
        if (y.sfx) s.sfx.push({name: y.sfx, at: y.at + (y.sfxDelay || 0)});
        return y;
      });
      if (o.pose) { try { getPose(o.pose); } catch (e) { errors.push(`${s.id}: ${e.message}`); } }
      return o;
    });
    s.props = (s.props || []).map((p0) => {
      let p = p0;
      for (const k of ['swing', 'tip', 'ripple']) if (p[k] != null) p = {...p, [k]: keys(p[k], `${p.id}.${k}`)};
      const q = {...p, moves: (p.moves || []).map((m, j) => ({...m, at: T(m.at ?? 0, `${p.id} move ${j}`)}))};
      q.moves.forEach((m) => { if (m.sfx) s.sfx.push({name: m.sfx, at: m.at + (m.sfxDelay || 0)}); });
      if (q.appear != null) q.appear = T(q.appear, `${p.id} appear`);
      if (q.startAt) { try { const pt = targetPoint(s, q.startAt, q.appear ?? 0); q.x = pt[0]; q.y = pt[1]; } catch (e) { errors.push(`${s.id}: ${e.message}`); } delete q.startAt; }
      if (q.trail) q.trail = {from: T(q.trail.from, `${p.id} trail`), to: q.trail.to != null ? T(q.trail.to, `${p.id} trail`) : undefined};
      return q;
    });
    s.camera = {...(s.camera || {}), moves: ((s.camera || {}).moves || []).map((m, j) => ({...m, at: T(m.at ?? 0, `camera move ${j}`)}))};
    s.camera.moves.forEach((m) => { if (m.sfx) s.sfx.push({name: m.sfx, at: m.at}); });
    return s;
  });
  shots.forEach((s, k) => { if (s.join === 'white') { s.whiteIn = true; if (k) shots[k - 1].whiteOut = true; } if (s.join === 'zoom') { s.zoomIn = true; if (k) shots[k - 1].zoomOut = true; } });
  return {errors, warnings, shots};
}
