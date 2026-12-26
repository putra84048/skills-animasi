// short.json + words.json + faces -> a plan in frames that the Remotion engine draws.
// Every check that can be done before rendering lives here, so problems show up in seconds.
// 2D motion fields (wobble, walk, stretch, loop, smears, props, sprites, graphics, light) follow research/MOTION_GAP.md;
// tools/direct.mjs adds them from the script's words where the plan doesn't set them (references/motion.md).
import {readFileSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import {direct} from './direct.mjs';

export const FPS = 30, W = 1080, H = 1920;
export const CAPTION_Y = 0.53 * H;            // keep in step with src/Caption.jsx
export const norm = (w) => w.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
const toks = (s) => s.split(/\s+/).filter((w) => norm(w));

// numbers the voice says as words: "20" may be timed as "twenty"; match on either
const NUM = {0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve', 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty'};
const same = (a, b) => a === b || NUM[a] === b || NUM[b] === a;
// length (s) of the one-shot wobble presets (src/motion.js); the others run until told to stop
const PRESET_LEN = {shake: 0.78, knock: 0.7, laugh: 1.0, settle: 0.6, press: 0.5};
// default lengths (s) of sprite kinds
const FX_LEN = {puff: 0.4, bloom: 0.25, toss: 0.6, burst: 1.0, rain: 2.2, fall: 2.6, rise: 1.2};

export function resolvePlan(short, words, imagesInfo) {
  const errors = [], warnings = [];
  const fr = (t) => Math.round(t * FPS);
  // 1. map each shot's spoken text onto the timed words, in order
  let wi = 0;
  const shots = short.shots.map((s, si) => {
    const id = s.id || `s${String(si + 1).padStart(2, '0')}`;
    const said = toks(s.say || '');
    if (!said.length) { errors.push(`${id}: "say" is empty`); return null; }
    const first = wi;
    for (const t of said) {
      if (wi >= words.length) { errors.push(`${id}: the voice ends before "${t}"`); break; }
      if (!same(norm(t), norm(words[wi].w))) {
        errors.push(`${id}: expected "${t}" but the voice says "${words[wi].w}" at ${words[wi].s.toFixed(2)} s (word ${wi + 1}). The shot texts must be the script, in order, every word once.`);
        break;
      }
      wi++;
    }
    return {id, s, first, last: wi - 1};
  }).filter(Boolean);
  if (!errors.length && wi < words.length) errors.push(`the shots stop at word ${wi} of ${words.length} ("${words[wi].w}" at ${words[wi].s.toFixed(2)} s): every spoken word needs a shot`);
  if (errors.length) return {errors, warnings};

  const total = fr(words[words.length - 1].e + (short.tail ?? 0.7));
  const img = (key, where) => {
    const i = imagesInfo[key];
    if (!i) { errors.push(`${where}: unknown image "${key}" (add it to "images")`); return null; }
    return i;
  };
  const out = [];
  const sfx = [];
  const auto = {state: {}, log: []};
  shots.forEach((sh, k) => {
    const {id} = sh;
    const from = k === 0 ? 0 : fr(words[sh.first].s - (sh.s.lead ?? 0.04));
    const to = k + 1 < shots.length ? fr(words[shots[k + 1].first].s - (shots[k + 1].s.lead ?? 0.04)) : total;
    const dur = to - from;
    const shotWords = words.slice(sh.first, sh.last + 1);
    // the auto-director adds 2D motion cued from this shot's words (only what the plan leaves out)
    const s = short.direct === false ? sh.s : direct(sh.s, {id, index: k, t0: from / FPS, dur: dur / FPS, words: shotWords.map((w) => ({w: w.w, s: w.s - from / FPS, e: w.e - from / FPS})), images: imagesInfo, short, auto});
    // cue -> frame relative to the shot start. "word", "word#2", "word+0.3", "start+0.2", "end-0.3", 1.2 (seconds)
    const cue = (c, where) => {
      if (typeof c === 'number') return fr(c);
      const m = String(c).match(/^([^+\-#]+)(?:#(\d+))?([+-][\d.]+)?$/);
      if (!m) { errors.push(`${id} ${where}: can't read cue "${c}"`); return 0; }
      const off = m[3] ? parseFloat(m[3]) : 0;
      if (m[1] === 'start') return fr(off);
      if (m[1] === 'end') return dur + fr(off);
      const want = norm(m[1]); let n = parseInt(m[2] || '1', 10);
      for (const w of shotWords) if (same(norm(w.w), want) && --n === 0) return fr(w.s + off) - from;
      errors.push(`${id} ${where}: cue word "${m[1]}" is not spoken in this shot ("${s.say}")`);
      return 0;
    };
    // camera keys: [[x,y,zoom], [x,y,zoom]] = start and end; or [{at, v:[x,y,z]}]
    // default: push in 1.7 %/s about a point 0.4 H down (on the faces); Voggle medians 1.1-2.1 %/s (MOTION_GAP row 13)
    const zEnd = 1 + 0.017 * (dur / FPS);
    let cam = s.cam || [[540, 960, 1.0], [540, 960 - (960 - 768) * (1 - 1 / zEnd), zEnd]];
    if (Array.isArray(cam[0])) cam = cam.length === 1 ? [{f: 0, v: cam[0]}, {f: dur, v: cam[0]}] : cam.map((v, i) => ({f: Math.round((i / (cam.length - 1)) * dur), v}));
    else cam = cam.map((c) => ({f: cue(c.at, 'cam'), v: c.v, cut: c.cut}));
    const set = s.set ? img(s.set, id + ' set') : null;
    const [bx, by] = set ? [30, 50] : [0, 0];
    const clampCam = (v) => {
      const [x, y, z] = v; if (z < 1) return v;
      const hw = W / 2 / z, hh = H / 2 / z;
      return [Math.min(Math.max(x, hw - bx), W - hw + bx), Math.min(Math.max(y, hh - by), H - hh + by), z];
    };
    cam.forEach((c) => (c.v = clampCam(c.v)));
    const layers = (s.layers || []).map((L, li) => resolveLayer(L, li, {id, k, dur, cue, fr, img, warnings})).filter(Boolean);
    const punches = (s.punch || []).map((p) => typeof p === 'string' ? {f: cue(p, 'punch'), amt: 0.14} : {f: cue(p.at, 'punch'), amt: p.amt ?? 0.14, auto: p.auto});
    const shake = (s.shake || []).map((p) => ({f: cue(p.at, 'shake'), amt: p.amt ?? 18, dur: fr(p.dur ?? 0.35)}));
    for (const x of s.sfx || []) sfx.push({f: from + cue(x.at ?? 'start', 'sfx'), src: x.file, volume: x.volume ?? 0.5, dur: fr(x.dur ?? 3)});
    // sprites (T9)
    const fx = (s.fx || []).map((x, i) => {
      const f = cue(x.at ?? 'start', 'fx');
      const pic = x.img ? img(x.img, `${id} fx`) : null;
      return {...x, img: pic, f, n: Math.max(2, fr(x.dur ?? FX_LEN[x.type] ?? 1)), hold: x.hold != null ? fr(x.hold) : x.type === 'bloom' ? fr(0.8) : 0, seed: k * 100 + i + 7};
    });
    // graphics (T10): pins, route lines, handwriting with a pen, stamps
    const gfx = (s.gfx || []).map((g) => ({...g, f: cue(g.at ?? 'start', 'gfx'), n: Math.max(2, fr(g.dur ?? (g.type === 'write' ? 1.0 : 1.2))), pen: g.pen ? img(g.pen, `${id} pen`) : null}));
    // light events (T11) and whole-frame jolts (T13)
    const light = (s.light || []).map((l) => ({...l, f: cue(l.at ?? 'start', 'light'), n: Math.max(1, fr(l.dur ?? 0.6))}));
    const jolts = (s.jolt || []).map((j, i) => ({f: cue(j.at, 'jolt'), n: j.frames ?? 2, dir: j.dir || 'h', side: i % 2 ? -1 : 1}));
    const setSwap = (s.setSwap || []).length ? [{f: 0, v: null}, ...s.setSwap.map((x) => ({f: cue(x.at, 'setSwap'), v: img(x.set, `${id} setSwap`), cut: true}))] : null;
    // white flashes are not in the reference (MOTION_GAP row 16): a flash join becomes a smear jolt unless the story allows it
    let join = s.join || 'cut';
    if (join === 'flash' && !short.allowFlash) { join = 'cut'; jolts.push({f: 0, n: 3, dir: 'h', side: 1}); }
    out.push({id, from, dur, set, setSwap, layers, cam, punches, shake, join, whipDir: s.whipDir || 1, grade: s.grade || short.look?.grade || 'warm', say: s.say, fx, gfx, light, jolts});
    if (dur / FPS > 4.5) warnings.push(`${id}: ${(dur / FPS).toFixed(1)} s on one shot; the style cuts every ~1.5-3 s (split it, or add a punch/move)`);
    for (const L of layers) checkLayer(L, cam, id, warnings);
  });
  const wordsF = words.map((w) => ({w: w.w, f: fr(w.s), fe: fr(w.e)}));
  const plan = {title: short.title, durationInFrames: total, fps: FPS, look: short.look || {}, shots: out, words: wordsF, captions: short.captions !== false,
    audio: {voice: short.voice, music: short.music || null, sfx}};
  const rates = measureRates(plan);
  warnings.push(...rates.warnings);
  return {errors, warnings, plan, rates, autoLog: auto.log};
}

function resolveLayer(L, li, {id, k, dur, cue, fr, img}) {
  const base = img(L.img, `${id} layer ${li + 1}`);
  if (!base) return null;
  const h = L.h ?? 1200, x = L.x ?? 540, y = L.y ?? 1900, rot = L.rot ?? 0;
  const wOf = (hh) => (base.iw ? (base.iw * hh) / base.ih : hh * 0.67);
  // every motion segment: {t (frames), n, to: [x,y,h,rot], ease, arc}; built into position keys in time order
  const segs = [];
  let start = [x, y, h, rot];
  if (L.enter) {
    const t = cue(L.enterAt ?? 'start', 'enter');
    if (L.enter === 'pop') {               // bloom / pop in: 0.3 -> 1 with overshoot (T8)
      start = [x, y, h * 0.001, rot];
      segs.push({t, n: 1, to: [x, y, h * 0.3, rot], cut: true}, {t: t + 1, n: 6, to: [x, y, h, rot], ease: 'back'});
    } else {
      // start fully off frame (the whole picture, plus 60 px), whatever its size and place
      const w = wOf(h);
      const off = {left: [-(x + w / 2 + 60), 0], right: [W - (x - w / 2) + 60, 0], bottom: [0, H - (y - h) + 60], top: [0, -(y + 60)], drop: [0, -(y + 60)]}[L.enter] || [0, 0];
      start = [x + off[0], y + off[1], h, rot + (L.enterRot ?? 0)];
      segs.push({t, n: fr(L.enterDur ?? (L.enter === 'drop' ? 0.17 : 0.25)), to: [x, y, h, rot], ease: L.enterEase || (L.enter === 'drop' ? 'in' : 'out')});
    }
  }
  for (const mv of L.moves || []) segs.push({t: cue(mv.at, 'move'), n: Math.max(1, fr(mv.dur ?? 0.35)), to: mv.to, ease: mv.ease, arc: mv.arc, cut: mv.cut});
  const wob = [];
  // T3 fake walk: scale (toward or away) + side drift, linear, with a step wobble on top
  for (const wk of L.walk || []) {
    const t = cue(wk.at ?? 'start', 'walk'), n = Math.max(2, fr(wk.dur ?? 0.84));
    const sc = wk.scale ?? 1.1;
    segs.push({t, n, rel: {h: sc, dx: (wk.dx ?? 0) * W, dy: (wk.dy ?? 0) * H}, to: wk.to, ease: wk.ease || 'linear'});
    wob.push({preset: 'step', f0: t, f1: t + n, amt: wk.amt ?? 0.8, walk: true});
  }
  if (L.exit) {
    const t = cue(L.exitAt ?? 'end-0.4', 'exit');
    const n = Math.max(2, fr(L.exitDur ?? {flyat: 0.42, shrink: 1.4}[L.exit] ?? 0.3));
    segs.push({t, n, exit: L.exit, ease: L.exit === 'shrink' ? 'inout' : 'in'});
    if (L.exit === 'shrink') wob.push({preset: 'step', f0: t, f1: t + n, amt: 0.6, walk: true});
  }
  segs.sort((a, b) => a.t - b.t);
  const pos = [{f: 0, v: start}];
  let last = start;
  for (const sg of segs) {
    const t = Math.max(sg.t, pos[pos.length - 1].f);
    let nv;
    if (sg.exit) {
      const w = wOf(last[2]);
      nv = {left: [-w, last[1], last[2], last[3] - 12], right: [W + w, last[1], last[2], last[3] + 12], up: [last[0], -40, last[2], last[3]], down: [last[0], H + last[2], last[2], last[3]],
        flyat: [W / 2 + (last[0] - W / 2) * 3, last[1] + last[2] * 4, last[2] * 9, last[3] + 25], shrink: [last[0], last[1] - last[2] * 0.35, last[2] * 0.25, last[3]]}[sg.exit] || last;
    } else if (sg.rel) {
      nv = [last[0] + sg.rel.dx, last[1] + sg.rel.dy, last[2] * sg.rel.h, last[3]];
      if (sg.to) nv = [sg.to.x ?? nv[0], sg.to.y ?? nv[1], sg.to.h ?? nv[2], sg.to.rot ?? nv[3]];
    } else nv = Array.isArray(sg.to) ? sg.to : [sg.to.x ?? last[0], sg.to.y ?? last[1], sg.to.h ?? last[2], sg.to.rot ?? last[3]];
    pos.push({f: t, v: last}, {f: t + sg.n, v: nv, cut: sg.cut, ease: sg.ease, arc: sg.arc});
    last = nv;
  }
  // T2 wobble presets: "rock" (whole shot) or [{preset, at, until | dur, amt, pivot}]
  const wl = typeof L.wobble === 'string' ? [{preset: L.wobble}] : L.wobble || [];
  for (const wb of wl) {
    const f0 = wb.at != null ? cue(wb.at, 'wobble') : 0;
    const f1 = wb.until != null ? cue(wb.until, 'wobble') : wb.dur != null ? f0 + fr(wb.dur) : PRESET_LEN[wb.preset] ? f0 + fr(PRESET_LEN[wb.preset]) : dur;
    wob.push({preset: wb.preset, f0, f1, amt: wb.amt, pivot: wb.pivot, seed: k * 10 + li + 3, auto: wb.auto});
  }
  // T1 pose swaps, each behind a 2-frame smear (T13) unless "smear": false
  const smears = [];
  const swaps = (L.swap || []).length ? [{f: 0, v: null}, ...L.swap.map((sw, i) => {
    const t = cue(sw.at, 'swap');
    if (sw.smear !== false) smears.push({f: t, n: sw.smearFrames ?? 2, dir: sw.dir || 'h', side: i % 2 ? -1 : 1});
    return {f: t, v: sw.img === L.img ? null : img(sw.img, `${id} swap`), cut: true, auto: sw.auto};
  })] : null;
  const expr = (L.expr || []).length ? [{f: 0, v: L.eyes || 'neutral'}, ...L.expr.map((e) => ({f: cue(e.at, 'expr'), v: e.eyes, cut: true, auto: e.auto}))] : null;
  // T12 mouths: [{at, mouth}] (a flap is several of these, one per word); "none" = the real mouth
  const mouths = (L.mouths || []).length ? [{f: 0, v: L.mouth || null}, ...L.mouths.map((m) => ({f: cue(m.at, 'mouth'), v: m.mouth, cut: true, auto: m.auto}))] : null;
  // T4 stretch pulses: region = [x0, y0, x1, y1] as fractions of the picture; count/every repeat it (tugs)
  const stretch = [];
  (L.stretch || []).forEach((st, g) => {
    const t0 = cue(st.at ?? 'start', 'stretch');
    for (let c = 0; c < (st.count ?? 1); c++) stretch.push({g, f: t0 + c * fr(st.every ?? 0.25), n: Math.max(2, fr(st.dur ?? 0.3)), region: st.region, sx: st.sx ?? 1.1, sy: st.sy ?? 1.1, dx: st.dx || 0, dy: st.dy || 0, snap: st.snap ?? 3, auto: st.auto});
  });
  // T5 two-drawing loop (flipbook): alternates with another picture every `every` s
  const loop = L.loop ? {alt: img(L.loop.img, `${id} loop`), every: Math.max(2, fr(L.loop.every ?? 0.15)), f0: L.loop.at != null ? cue(L.loop.at, 'loop') : 0, f1: L.loop.until != null ? cue(L.loop.until, 'loop') : dur, auto: L.loop.auto} : null;
  return {...base, x, y, h, rot, flip: !!L.flip, pos, swaps, expr, mouths, eyes: L.eyes || 'neutral', mouth: L.mouth, bob: L.bob, shadow: L.shadow, zi: L.z, seed: k * 10 + li + 1, fade: L.fade,
    wob, smears, stretch, loop, fg: !!L.fg, prop: !!L.prop, auto: L.auto};
}

// faces under the caption, faces off frame, eyes too small to read
function checkLayer(L, cam, id, warnings) {
  if (!L.faces || !L.faces.length || L.eyes === 'none' || L.fg) return;
  const big = Math.max(...L.faces.map((f) => f.eyeGap));
  if (!L.video && !L.manualFaces && L.faces.length <= 3) for (const fc of L.faces) if (fc.eyeGap < 0.5 * big)
    warnings.push(`${id}: "${L.key}" has a face much smaller than its main face (eye gap ${fc.eyeGap.toFixed(0)} vs ${big.toFixed(0)}); likely a hand or a pattern: remove it in media/img/${L.key}.faces.json and set "manual": true`);
  for (const k of [cam[0], cam[cam.length - 1]]) checkFaces(L, k.v, id, warnings, k === cam[0] ? 'starts' : 'ends');
}
function checkFaces(L, [cx, cy, z], id, warnings, when) {
  const s = L.h / L.ih;
  for (const fc of L.faces) {
    const fx = L.x - (L.iw * s) / 2 + ((fc.leftEye.x + fc.rightEye.x) / 2) * s * (L.flip ? -1 : 1) + (L.flip ? L.iw * s : 0);
    const fy = L.y - L.h + ((fc.leftEye.y + fc.rightEye.y) / 2) * s;
    const sx = W / 2 + (fx - cx) * z, sy = H / 2 + (fy - cy) * z;
    const gap = fc.eyeGap * s * z;
    if (Math.abs(sy - CAPTION_Y) < 90 + gap * 0.5 && sx > 200 && sx < 880) warnings.push(`${id}: a face in "${L.key}" ${when} on the caption line (eyes at y=${Math.round(sy)}); move it up or down`);
    if (sx < 0 || sx > W || sy < 0 || sy > H) if (when === 'starts' && !L.auto) warnings.push(`${id}: a face in "${L.key}" starts off frame (${Math.round(sx)}, ${Math.round(sy)})`);
    if (gap < 18 && when === 'starts') warnings.push(`${id}: a face in "${L.key}" is tiny on screen (eye gap ${gap.toFixed(0)} px); its eyes won't read`);
  }
}

// per-minute counts of every effect kind against Voggle's measured range (MOTION_GAP.md: min-max of Julius,
// Mike, Horse, Mincemeat). Counted from the plan, so the numbers are exact for what is drawn.
export const VOGGLE = {
  'T1 pose / face / eye swaps': [11, 17],
  'T2 wobble presets': [1.3, 8.3],
  'T3/T8 fake walk, scale, fly-at': [0.4, 3.9],
  'T4/T5 local stretch and loops': [0, 5.4],
  'T7 hand and prop layer moves': [3.1, 13.7],
  'T9 sprites': [0, 6.6],
  'T10 pins, arrows, text, prop drops': [2.1, 11.7],
  'T12 mouth changes': [4, 11],
  'T13 smears and jolts (in shot)': [1.6, 8.4],
  'T11 light events': [1.3, 4.9],
  'Foreground layer shots': [0.7, 3.4],
  'Punch-ins': [0.8, 4.4],
  'Shakes': [0, 0.7],
  'White flashes': [0, 0],
  'Whip transitions': [2, 8.4],
};
export function measureRates(plan) {
  const c = Object.fromEntries(Object.keys(VOGGLE).map((k) => [k, 0]));
  const add = (k, n = 1) => (c[k] += n);
  const events = [];   // in-picture events (frames, absolute) for the gap check
  for (const S of plan.shots) {
    const ev = (f) => events.push(S.from + f);
    for (const L of S.layers) {
      if (L.swaps) for (const s of L.swaps.slice(1)) { add('T1 pose / face / eye swaps'); ev(s.f); }
      if (L.expr) {
        const swapF = new Set((L.swaps || []).map((s) => s.f));
        for (const e of L.expr.slice(1)) if (!swapF.has(e.f)) { add('T1 pose / face / eye swaps'); ev(e.f); }
      }
      if (L.mouths) for (const m of L.mouths.slice(1)) { add('T12 mouth changes'); ev(m.f); }
      for (const w of L.wob) if (!w.walk) { add('T2 wobble presets'); ev(w.f0); }
      for (let i = 1; i < L.pos.length; i++) {
        // a segment that changes height = walk / scale / fly-at; any move of a prop or hand = a layer move
        const prev = L.pos[i - 1], p = L.pos[i];
        if (p.f === prev.f || !p.v.some((x, j) => Math.abs(x - prev.v[j]) > 1)) continue;
        if (L.prop) { add('T7 hand and prop layer moves'); ev(prev.f); }
        else if (Math.abs(p.v[2] - prev.v[2]) > prev.v[2] * 0.05 && !p.cut) { add('T3/T8 fake walk, scale, fly-at'); ev(prev.f); }
      }
      add('T4/T5 local stretch and loops', new Set(L.stretch.map((x) => x.g)).size + (L.loop ? 1 : 0));
      for (const s of L.stretch) ev(s.f);
      if (L.loop) ev(L.loop.f0);
      if (L.fg) add('Foreground layer shots');
      if (!L.prop && L.pos.length > 1 && L.pos[1].f > 0) ev(L.pos[1].f);
    }
    for (const x of S.fx) { add('T9 sprites'); ev(x.f); }
    for (const g of S.gfx) { add('T10 pins, arrows, text, prop drops'); ev(g.f); }
    for (const l of S.light) { add('T11 light events'); ev(l.f); }
    for (const L of S.layers) for (const s of L.smears) { add('T13 smears and jolts (in shot)'); }
    for (const j of S.jolts) if (j.f > 0) { add('T13 smears and jolts (in shot)'); ev(j.f); }
    add('Punch-ins', S.punches.length); add('Shakes', S.shake.length);
    if (S.join === 'flash') add('White flashes');
    if (S.join === 'whip') add('Whip transitions');
  }
  const min = plan.durationInFrames / FPS / 60;
  const rows = [], warnings = [];
  for (const [k, [lo, hi]] of Object.entries(VOGGLE)) {
    const r = c[k] / min;
    const flag = r < lo - 1e-9 ? 'LOW' : r > hi + 1e-9 ? 'HIGH' : 'ok';
    rows.push({k, n: c[k], r, lo, hi, flag});
    if (flag !== 'ok') warnings.push(`rates: ${k} ${r.toFixed(1)}/min is ${flag} against Voggle's ${lo}-${hi}/min (out/EFFECTS.md)`);
  }
  // no stretch of more than ~3.4 s without an in-picture event (camera moves don't count)
  events.sort((a, b) => a - b);
  const pts = [0, ...events, plan.durationInFrames];
  for (let i = 1; i < pts.length; i++) if (pts[i] - pts[i - 1] > 3.4 * FPS) warnings.push(`rates: ${((pts[i] - pts[i - 1]) / FPS).toFixed(1)} s with no in-picture event from ${(pts[i - 1] / FPS).toFixed(1)} s`);
  const perShot = plan.shots.map((S) => events.filter((e) => e >= S.from && e < S.from + S.dur).length);
  return {rows, warnings, minutes: min, eventsPerShot: perShot, shotsWithout: plan.shots.filter((S, i) => !perShot[i]).map((S) => S.id)};
}

export function loadImages(P, short) {
  const info = {};
  for (const [key, rel] of Object.entries(short.images || {})) {
    const f = join(P, rel);
    const fj = f.replace(/\.[a-z0-9]+$/i, '.faces.json');
    if (!existsSync(f)) { info[key] = null; continue; }
    const d = existsSync(fj) ? JSON.parse(readFileSync(fj, 'utf8')) : null;
    info[key] = {key, src: rel, iw: d?.width, ih: d?.height, faces: d?.faces || [], manualFaces: !!d?.manual, video: /\.(mp4|mov|webm)$/i.test(rel), track: d?.track || null};
  }
  return info;
}
