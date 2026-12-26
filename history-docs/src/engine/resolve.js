// doc.json + picture sizes + voice timing -> everything the renderer and the self-check need:
// per chapter its time range, the pieces with their cue times and pose keys, the boards, the camera events and keys.
import {norm, sentencesOf, wordsOf} from './text.js';
import {sizeBlock, sizeHeadline, arrangeStation, arrangeAround, bbox, packBoard, rectBox, REST, MAX_ON_BOARD, MAP_PAD} from './layout.js';
import {planDeps, buildKeys, fitRect, focusView, union} from './camera.js';
import {pickCombo, layoutDir} from './variety.js';
import {containKeys} from './frame.js';
import {seeded, hash} from './rand.js';
import {propSize, IMPACT as PROP_IMPACT} from './props.js';

// how long each entrance takes to hit the desk: a piece starts this much before its keyword, so the impact is ON the word
export const ENTER_IMPACT = {slap: 0.3, drop: 0.42, slide: 0.4, toss: 0.38};
export const TYPE_CPS = 28;
const LEAD_HIT = 0.05;   // impacts lead the word start by this much (the eye reads the hit as on the word)
export const STAMP_IMPACT = 0.08;   // a verdict stamp's spring first reaches full size this long after it starts
export const HERO_ROLL = 0.8;       // a hero year rolls this long and lands on its word
export const impactOf = (b) => b.type === 'headline' ? 0 : b.type === 'prop' ? (PROP_IMPACT[b.kind] ?? 0.3) : b.type === 'stamp' ? STAMP_IMPACT
  : b.type === 'date' && b.hero ? HERO_ROLL : b.type === 'timeline' ? 0 : (ENTER_IMPACT[b.entrance] ?? 0.3);
// typing speed of a label: 12-34 letters a second by its length (a short label types slowly, a long one fast), and
// fast enough to finish 0.1 s before `limit` (the next beat)
const naturalCps = (n) => Math.max(12, Math.min(34, n / 0.9));
const cpsFit = (text, t0, limit) => {
  const n = String(text ?? '').length;
  if (!n) return TYPE_CPS;
  let c = naturalCps(n);
  if (limit != null && t0 + n / c > limit - 0.1) c = Math.max(c, Math.min(34, n / Math.max(0.05, limit - 0.1 - t0)));
  return +c.toFixed(1);
};

export const FPS = 30;
// No dead air: the voice starts 0.3 s into the film, and a chapter change adds 0.25 s between two chunks (each chunk
// already ends and starts close to its words, see voice.mjs), so the soundtrack never pauses for more than 0.5 s.
export const LEAD_FIRST = 0.3, LEAD = 0.15, TAIL = 0.1;   // seconds of picture before / after each chapter's voice
export const END_HOLD = 0.3;                                // the last chapter ends this long after the last word
export const FADE = 0.6, TURN = 0.45;                       // the closing fade and the page turn
// The end of a chapter: every tape of its last beat finishes typing and holds this long before the page turn, the cut
// or the closing fade covers it. A last chapter whose final tape can't finish at its own typing speed gets a longer
// ending (the film holds on the finished board) instead of a rushed or covered tape.
export const TAPE_HOLD = 0.5;

// every typed tape of a piece: {what, text, t (first letter), cps}
export function tapesOf(b) {
  const out = [];
  const add = (what, text, t, cps) => { if (text != null && String(text).length && t != null && cps) out.push({what, text: String(text), t, cps}); };
  if (b.type === 'headline') add('headline', b.text, b.tIn, b.cps);
  if (b.type === 'print' || b.type === 'plate' || b.type === 'map') {
    add('title', b.type === 'plate' ? String(b.title || '').toUpperCase() : b.title, b.labelT, b.titleCps);
    add('sub', b.sub, b.subT, b.subCps);
    add('key', b.key, b.keyT, b.keyCps);
  }
  if (b.type === 'counter') add('label', b.label, b.labelT, b.labelCps);
  if (b.type === 'date' && b.kicker) add('kicker', b.kicker, b.tIn, b.kickerCps);
  if (b.type === 'myth') { add('text', b.text, b.labelT, b.textCps); add('truth', b.truth, b.truthT, b.truthCps); }
  if (b.type === 'timeline') (b.items || []).forEach((it, i) => add(`item ${i + 1}`, it.date, it.t + 0.45, it.cps));
  return out.map((x) => ({...x, end: +(x.t + x.text.length / x.cps).toFixed(3)}));
}
// when a chapter's last pieces are covered: the page turn, the closing fade, or the cut of a whip/slide/flash/shutter
export const coverOf = (ch) => ch.turnIn ?? ch.fadeOut ?? ch.dur;
const STEP_GAP = 2.0;          // pieces whose words are closer than this land together as one step

// voice chunk offsets on the joined track (one chunk per chapter)
export function chunkOffsets(durs) {
  const off = [];
  let t = LEAD_FIRST;
  durs.forEach((d, i) => { off.push(+t.toFixed(3)); t += d + TAIL + LEAD; });
  return off;
}

// find a word or phrase in a beat's timed words; "phrase#2" = second time it is said
function findAnchor(at, words) {
  const m = String(at).match(/^(.*?)(?:#(\d+))?$/);
  const toks = wordsOf(m[1]).map(norm).filter(Boolean);
  let nth = +(m[2] || 1);
  for (let i = 0; i + toks.length <= words.length; i++) {
    if (toks.every((tk, k) => norm(words[i + k].w) === tk) && --nth === 0) return words[i];
  }
  return null;
}

const shift = (r, dx, dy) => (r ? {...r, x: r.x + dx, y: r.y + dy} : r);
const center = (r) => [r.x + r.w / 2, r.y + r.h / 2];
// the focused countries of a map in desk px (padded, at least 30 % of the chart each way) and the first focus word
const mapFocusBox = (m) => {
  const c = m.chart;
  if (!c || !c.areas || !m.focus || !m.focus.length) return null;
  const fa = c.areas.filter((a) => a.focus != null && a.box);
  if (!fa.length) return null;
  const sw = (m.sheet && m.sheet.w) || m.w, k = (sw - 2 * MAP_PAD) / c.W;
  const ox = m.x + (m.sheet && m.sheet.x != null ? m.sheet.x : (m.w - sw) / 2) + MAP_PAD, oy = m.y + (m.sheet && m.sheet.y != null ? m.sheet.y : 0) + MAP_PAD;
  let x0 = Math.min(...fa.map((a) => a.box[0])), y0 = Math.min(...fa.map((a) => a.box[1]));
  let x1 = Math.max(...fa.map((a) => a.box[0] + a.box[2])), y1 = Math.max(...fa.map((a) => a.box[1] + a.box[3]));
  const grow = (a0, a1, full) => { const mid = (a0 + a1) / 2, half = Math.max((a1 - a0) * 0.65, full * 0.15); return [Math.max(0, mid - half), Math.min(full, mid + half)]; };
  [x0, x1] = grow(x0, x1, c.W); [y0, y1] = grow(y0, y1, c.H);
  const t = Math.min(...m.focus.map((f) => f.t).filter(Number.isFinite));
  return {x: ox + x0 * k, y: oy + y0 * k, w: (x1 - x0) * k, h: (y1 - y0) * k, t: Number.isFinite(t) ? t : m.tIn + 0.8};
};

// The film's ending is timed in a second pass: if the last beat's tapes can't finish at their own speed and hold
// before the closing fade, the last chapter is lengthened by what they need and resolved again.
export function resolveDoc(doc, pics, timing) {
  let extra = 0, r = resolveOnce(doc, pics, timing, 0);
  for (let pass = 0; pass < 3 && !r.errors.length && r.chapters.length; pass++) {
    const last = r.chapters[r.chapters.length - 1];
    const lastBeat = last.beats[last.beats.length - 1];
    const ends = last.items.filter((b) => b.beat === lastBeat?.id).flatMap(tapesOf).map((x) => x.t + x.text.length / naturalCps(x.text.length));
    const need = (ends.length ? Math.max(...ends) : 0) + TAPE_HOLD + FADE - last.dur;
    if (need <= 0.5 / FPS) break;
    extra += Math.ceil(need * FPS) / FPS;
    r = resolveOnce(doc, pics, timing, extra);
    r.endExtra = +extra.toFixed(3);
  }
  return r;
}

function resolveOnce(doc, pics, timing, endExtra) {
  const errors = [], warnings = [];
  const chapters = [];
  const nCh = doc.chapters.length;
  const slug = doc.slug || doc.title || 'doc';
  if (!timing || timing.chapters.length !== nCh) {
    errors.push(`the voice has ${timing ? timing.chapters.length : 0} chapter chunk(s) but doc.json has ${nCh} chapter(s)`);
    return {errors, warnings, chapters};
  }
  let prevCombo = null;
  doc.chapters.forEach((ch, ci) => {
    const T = timing.chapters[ci];
    const gStart = ci === 0 ? 0 : T.offset - LEAD;
    const gEnd = ci < nCh - 1 ? timing.chapters[ci + 1].offset - LEAD : T.offset + T.dur + END_HOLD + endExtra;
    const f0 = Math.round(gStart * FPS), f1 = Math.round(gEnd * FPS);
    const o = f0 / FPS;                                   // chapter-local time origin
    const dur = (f1 - f0) / FPS;
    // the chapter's last tapes finish TAPE_HOLD before what covers them (see coverOf); cpsFit finishes 0.1 s before its limit
    const SHELLS_ = ['folder', 'whip', 'slide', 'flash', 'shutter'];
    const nextShell = ci < nCh - 1 ? (SHELLS_.includes(doc.chapters[ci + 1].transition) ? doc.chapters[ci + 1].transition : 'folder') : null;
    const endLimit = (ci === nCh - 1 ? dur - FADE : nextShell === 'folder' ? dur - TURN : dur) - TAPE_HOLD + 0.1;
    // words per beat (local times)
    let si = 0;
    const beatWords = ch.beats.map((beat) => {
      const n = sentencesOf(beat.text).length;
      const ws = T.sentences.slice(si, si + n).flatMap((s) => s.words.map((w) => ({w: w.w, t0: w.t0 - o, t1: w.t1 - o})));
      si += n;
      return ws;
    });
    if (si !== T.sentences.length) errors.push(`chapter ${ci + 1}: the timing has ${T.sentences.length} sentences but the beats have ${si}`);

    // 1. every piece: its size and the word that brings it in
    const beats = [];
    const nextBeatT = (bi) => (beatWords[bi + 1] && beatWords[bi + 1].length ? beatWords[bi + 1][0].t0 : endLimit);
    let fail = false;
    ch.beats.forEach((beat, bi) => {
      const ws = beatWords[bi];
      if (!ws || !ws.length) { errors.push(`beat ${beat.id}: no words timed`); fail = true; return; }
      const bt0 = ws[0].t0, bt1 = ws[ws.length - 1].t1;
      const combo = pickCombo(slug, beat.id, prevCombo);
      prevCombo = combo;
      const evidence = beat.board === 'evidence';
      const raw = (beat.blocks || []).map((b, k) => (evidence && k > 0 && b.type === 'print' && !b.size ? {...b, size: 'small'} : b));
      const nPrints = raw.filter((b) => b.type === 'print').length;
      let sized;
      try { sized = raw.map((b) => sizeBlock(b, pics, nPrints, propSize)); } catch (e) { errors.push(`chapter ${ci + 1}, beat ${beat.id}: ${e.message}`); fail = true; return; }
      const word = (at, what) => {
        const w = findAnchor(at, ws);
        if (!w) errors.push(`beat ${beat.id}: ${what} anchors to "${at}", which the narration of this beat doesn't say. Its words: ${ws.map((x) => x.w).join(' ')}`);
        return w;
      };
      const nextT = beatWords[bi + 1] && beatWords[bi + 1].length ? beatWords[bi + 1][0].t0 : endLimit;
      sized.forEach((b, k) => {
        b.k = k;
        let tw = null;
        if (typeof b.at === 'number') tw = bt0 + b.at;
        else if (b.at) { const w = word(b.at, `block ${k + 1} (${b.type})`); tw = w ? w.t0 : null; }
        else { tw = bt0 + 0.3 + k * 0.6; warnings.push(`chapter ${ci + 1}, beat ${beat.id}: block ${k + 1} (${b.type}) has no keyword ("at"), so it can't land on a word`); }
        b.tWord = tw ?? bt0;
        b.id = `${beat.id}.${k + 1}`;
        b.beat = beat.id;
        b.entrance = b.entrance || combo.entrance;
        b.impact = impactOf(b);
        b.tIn = Math.max(0, b.tWord - b.impact - LEAD_HIT);
        // any option named xxxAt is a keyword: it becomes the time xxxT (stampAt, labelAt, keyAt, outAt, untilAt, stringAt ...)
        for (const key of Object.keys(b)) {
          if (!/^[a-z]+At$/.test(key) || ['markAt', 'hiAt'].includes(key) || typeof b[key] !== 'string') continue;
          const w = word(b[key], `${b.type} ${key}`);
          if (w) b[key.replace(/At$/, 'T')] = w.t0 - LEAD_HIT;
        }
        // pen marks, a close-up and a rolling tape number may each carry their own keyword {"at": "..."}
        const DEF = {strike: 0.6, trace: 0.6, pen: 0.6, zoom: 0.8, titleRoll: 1.2, subRoll: 1.2};
        for (const key of Object.keys(DEF)) {
          if (!b[key] || typeof b[key] !== 'object') continue;
          const v = {...b[key]};
          const w = v.at ? word(v.at, `${b.type} ${key}`) : null;
          v.t = w ? w.t0 - LEAD_HIT : b.tIn + b.impact + DEF[key];
          b[key] = v;
        }
        const hit = b.tIn + b.impact;
        if (b.type === 'print' || b.type === 'plate') {
          const title = b.type === 'plate' ? String(b.title || '').toUpperCase() : String(b.title || '');
          b.labelT = b.labelT ?? hit + 0.1;
          b.titleCps = cpsFit(title, b.labelT, nextT);
          b.subT = b.subT ?? b.labelT + (title.length + 1) / b.titleCps + 0.15;
          b.subCps = cpsFit(b.sub, b.subT, nextT);
          if (b.key) { b.keyT = b.keyT ?? b.subT + (String(b.sub || '').length + 1) / b.subCps + 0.2; b.keyCps = cpsFit(b.key, b.keyT, nextT); }
          if (b.stamp) b.stampT = b.stampT ?? hit + 0.7;
        }
        if (b.type === 'counter') { b.labelT = b.labelT ?? b.tIn + 1.4; b.labelCps = cpsFit(b.label, b.labelT, nextT); }
        if (b.type === 'date') { if (b.kicker) b.kickerCps = cpsFit(b.kicker, b.tIn, nextT); if (b.hero) b.landT = b.tIn + HERO_ROLL; }
        if (b.type === 'map') {
          b.labelT = b.labelT ?? b.tIn + 0.45;
          b.titleCps = cpsFit(b.title, b.labelT, nextT);
          b.subT = b.subT ?? b.labelT + (String(b.title || '').length + 1) / b.titleCps + 0.15;
          b.subCps = cpsFit(b.sub, b.subT, nextT);
        }
        if (b.type === 'myth') {
          b.labelT = b.labelT ?? hit + 0.1;
          b.textCps = cpsFit(b.text, b.labelT, nextT);
          b.strikeT = b.strikeT ?? b.labelT + String(b.text || '').length / b.textCps + 0.3;
          b.truthT = b.truthT ?? b.strikeT + 0.6;
          b.truthCps = cpsFit(b.truth, b.truthT, nextT);
        }
        if (b.type === 'timeline') {
          b.items = (b.items || []).map((it, i) => {
            const w = it.at ? word(it.at, `timeline item ${i + 1}`) : null;
            const tt = w ? w.t0 - 0.35 : b.tIn + 0.4 + i * 0.5;
            return {...it, t: +tt.toFixed(3), cps: cpsFit(it.date, tt + 0.45, nextT)};
          });
        }
        if (b.lantern && !b.ring) b.ring = b.lantern;   // older name
        if (b.emboss && !b.stamp) b.stamp = b.emboss;
        if (b.ring) {
          const lw = b.ring.at ? findAnchor(b.ring.at, ws) : null;
          if (b.ring.at && !lw) errors.push(`beat ${beat.id}: ring anchors to "${b.ring.at}", which isn't said in this beat`);
          b.ring = {x: 0.5, y: 0.45, r: 0.3, ...b.ring, t: lw ? lw.t0 - 0.1 : b.tIn + b.impact + 0.5};
        }
        if (b.mark) {
          const mw = findAnchor(b.markAt || b.mark, ws);
          b.markT = mw ? mw.t0 : b.tIn + 1.2;
        }
        if (b.type === 'map') {
          // places pop on their words (untimed ones come in with the sheet); the route draws from `at` to `to`
          b.places = (b.places || []).map((p) => {
            const pw = p.at ? word(p.at, `map place "${p.name}"`) : null;
            return pw ? {...p, t: pw.t0 - 0.1} : {...p};
          });
          if (b.route) {
            const rw = b.route.at ? word(b.route.at, 'map route') : null;
            const tw2 = b.route.to ? word(b.route.to, 'map route end') : null;
            const r = {...b.route};
            if (rw) r.t0 = rw.t0 - 0.1;
            if (tw2) r.t1 = Math.max((r.t0 ?? b.tIn + 0.7) + 1.0, tw2.t0);
            b.route = r;
          }
          // country focus: the wash, glow and outline start on the word
          // QA: the highlighted country must be one the beat names
          for (const f of b.focus || []) if (f.name && !norm(beat.text).includes(norm(String(f.name)).slice(0, 5))) warnings.push(`chapter ${ci + 1}, beat ${beat.id}: map focus "${f.name}" is never said in this beat (highlight only the countries spoken)`);
          if (b.focus) b.focus = b.focus.map((f, i) => {
            const fw = f.at ? word(f.at, `map focus "${f.name}"`) : null;
            return {...f, t: fw ? fw.t0 - 0.1 : f.t ?? b.tIn + 0.8 + 0.4 * i};
          });
          // action icons: t = start (pop), t1 = arrival (untilAt word, `for` seconds or the kind's own time); arrows on
          // one word stagger 0.14 s; `count` units start 0.14 s apart (planes 0.25 s) and tanks all arrive together;
          // `after: i` starts 0.08 s after action i ends. b.hits = burst and missile impact times (screen shake).
          if (b.actions) {
            const DUR = {arrow: 0.55, tank: 2.6, plane: 2.4, ship: 2.4, missile: 1.4, troops: 3.0, burst: 1.3, fire: null};
            const gapOf = (a) => (a.kind === 'plane' ? 0.25 : 0.14);
            const onWord = {};
            const acts = b.actions.map((a, i) => {
              const aw = a.at && typeof a.at === 'string' ? word(a.at, `map action ${i + 1} (${a.kind})`) : null;
              let t = aw ? aw.t0 - 0.1 : typeof a.at === 'number' ? bt0 + a.at : b.tIn + 0.9 + 0.35 * i;
              if (a.kind === 'arrow' && a.at) { const k = onWord[a.at] = (onWord[a.at] ?? -1) + 1; t += 0.14 * k; }
              const uw = a.untilAt ? word(a.untilAt, `map action ${i + 1} untilAt`) : null;
              return {...a, t, untilT: uw ? uw.t0 : null};
            });
            const timeOf = (a) => {
              const d = DUR[a.kind];
              a.t1 = a.untilT != null ? Math.max(a.t + 0.3, a.untilT) : a.for != null ? a.t + a.for : d != null ? a.t + d : null;
              const n = Math.max(1, Math.round(a.count || 1));
              a.tEnd = a.t1 == null ? null : a.kind === 'tank' ? a.t1 : a.t1 + gapOf(a) * (n - 1);
            };
            acts.forEach(timeOf);
            for (let pass = 0; pass < acts.length; pass++) acts.forEach((a) => {
              const p = a.after != null ? acts[a.after] : null;
              if (p && p.tEnd != null && Math.abs(a.t - (p.tEnd + 0.08)) > 1e-6) { a.t = p.tEnd + 0.08; timeOf(a); }
            });
            b.actions = acts.map(({untilT, ...a}) => a);
            b.hits = acts.flatMap((a) => {
              const n = Math.max(1, Math.round(a.count || 1));
              if (a.kind === 'burst') return Array.from({length: n}, (_, k) => a.t + 0.14 * k);
              if (a.kind === 'missile') return Array.from({length: n}, (_, k) => a.t1 + 0.14 * k);
              return [];
            }).sort((x, y) => x - y).map((x) => +x.toFixed(3));
          }
          // people pinned round the sheet: each print lands on its word (prints on one word 0.15 s apart), then
          // its red string draws to the place 0.35 s later
          if (b.people) {
            const onWord = {};
            b.people = b.people.map((p, i) => {
              const pw = p.at ? word(p.at, `map person "${p.title || p.img}"`) : null;
              let t = pw ? pw.t0 : b.tIn + 1.0 + 0.45 * i;
              if (p.at) { const k = onWord[p.at] = (onWord[p.at] ?? -1) + 1; t += 0.15 * k; }
              return {...p, t, stringT: t + 0.35};
            });
          }
        }
      });
      let hl = null;
      if (beat.headline) {
        hl = sizeHeadline(beat.headline);
        const w = hl.at ? word(hl.at, 'headline') : null;
        hl.tWord = typeof hl.at === 'number' ? bt0 + hl.at : w ? w.t0 : bt0;
        hl.tIn = Math.max(0, hl.tWord - LEAD_HIT);   // the first letter types on the word
        const hw = hl.hiAt ? findAnchor(hl.hiAt, ws) : null;
        hl.hiT = hw ? hw.t0 - 0.1 : hl.tIn + 0.45;
        hl.cps = cpsFit(hl.text, hl.tIn, nextBeatT(bi));
        hl.id = `${beat.id}.0`;
        hl.beat = beat.id;
      }
      // screen-wide effects (snow) take no place on the desk
      const isFx = (b) => b.type === 'prop' && b.kind === 'snow';
      beats.push({id: beat.id, t0: bt0, t1: bt1, combo, blocks: sized.filter((b) => !isFx(b)), fx: sized.filter(isFx), headline: hl, flip: beat.flip, evidence});
    });
    if (fail || errors.length) return;

    // 2. boards: consecutive beats, at most MAX_ON_BOARD pieces each (maps have their own station)
    const boards = [];
    let cur = null;
    beats.forEach((bt) => {
      const n = bt.blocks.filter((b) => b.type !== 'map').length;
      // an evidence board is a board of its own
      if (!cur || (cur.count > 0 && (cur.count + n > MAX_ON_BOARD || (bt.evidence && n)))) { cur = {index: boards.length, beats: [], count: 0}; boards.push(cur); }
      cur.beats.push(bt); cur.count += bt.evidence && n ? 99 : n; bt.board = cur.index;
    });

    // 3. per board: steps (pieces that land together), each arranged as one unit, then packed
    boards.forEach((B) => {
      const items = B.beats.flatMap((bt) => bt.blocks.filter((b) => b.type !== 'map')).sort((a, b) => a.tIn - b.tIn);
      const steps = [];
      for (const b of items) {
        const last = steps[steps.length - 1], bt = beats.find((x) => x.id === b.beat);
        const join = last && (bt.evidence ? last.beat === bt : !last.beat.evidence && b.tIn - last.items[last.items.length - 1].tIn < STEP_GAP);
        if (join) last.items.push(b);
        else steps.push({items: [b], beat: bt});
      }
      steps.forEach((s) => {
        const flip = s.beat.flip ?? (s.beat.combo.layout === 'left');
        if (s.beat.evidence) s.items.sort((a, b) => a.k - b.k);
        const placed = s.beat.evidence ? arrangeAround(s.items) : arrangeStation(s.items, flip);
        const bb = bbox(placed);
        s.items.forEach((b) => { const p = placed.find((q) => q.id === b.id); b.lx = p.x - bb.x0; b.ly = p.y - bb.y0; });
        s.w = Math.round(bb.x1 - bb.x0); s.h = Math.round(bb.y1 - bb.y0);
      });
      const hls = B.beats.map((bt) => bt.headline).filter(Boolean);
      B.slot = {x: 0, y: 0, w: Math.max(400, ...hls.map((h) => h.w)), h: Math.max(100, ...hls.map((h) => h.h))};
      B.slotAlign = seeded(hash(`${slug}:board:${ci}:${B.index}`))() < 0.5 ? 'left' : 'center';
      const dirs = steps.map((s, k) => layoutDir(s.beat.combo.layout, k));
      const {hero, rest} = packBoard(steps, B.slot, dirs, B.slotAlign);
      steps.forEach((s, k) => { s.k = k; s.hero = hero[k]; s.rest = rest[k] || null; s.dir = dirs[k]; });
      B.steps = steps;
      B.headlines = hls;
      B.box = rectBox([B.slot, ...hero, ...rest.filter(Boolean)]);
    });

    // 4. the desk: boards left to right, each board's maps beside it, then the next board
    let X = 0;
    const side = seeded(hash(`${slug}:desk:${ci}`))() < 0.5 ? 1 : -1;
    const maps = [];
    boards.forEach((B, bi) => {
      const dx = X - B.box.x, dy = (bi ? (bi % 2 ? side : -side) * 180 : 0) - (B.box.y + B.box.h / 2);
      B.slot = shift(B.slot, dx, dy); B.box = shift(B.box, dx, dy);
      B.steps.forEach((s) => { s.hero = shift(s.hero, dx, dy); s.rest = shift(s.rest, dx, dy); });
      X = B.box.x + B.box.w;
      const bmaps = B.beats.flatMap((bt) => bt.blocks.filter((b) => b.type === 'map'));
      if (bmaps.length) {
        let y = B.box.y + 40, mw = 0;
        const mx = X + 260;
        bmaps.forEach((m) => { m.x = mx; m.y = y; y += m.h + 140; mw = Math.max(mw, m.w); m.board = B.index; maps.push(m); });
        X = mx + mw;
      }
      X += 420;
      // headlines sit in the board's slot
      B.headlines.forEach((h) => { h.x = Math.round(B.slot.x + (B.slotAlign === 'center' ? (B.slot.w - h.w) / 2 : 0)); h.y = Math.round(B.slot.y + B.slot.h - h.h); h.board = B.index; });
      B.headlines.forEach((h, i) => { h.tOut = B.headlines[i + 1] ? B.headlines[i + 1].tIn : null; });
      // pieces: full size where their step lands
      B.steps.forEach((s) => s.items.forEach((b) => { b.x = Math.round(s.hero.x + b.lx); b.y = Math.round(s.hero.y + b.ly); b.board = B.index; b.step = s.k; b.enterDir = s.dir; }));
    });
    const stateRects = (B, j) => [B.slot, ...B.steps.slice(0, j).map((s) => s.rest), B.steps[j] ? B.steps[j].hero : null].filter(Boolean);
    const boardView = (B, j) => fitRect(rectBox(stateRects(B, Math.max(0, j))), 0.88, 0.3, 1.2);
    const landedBy = (B, t) => B.steps.filter((s) => s.items[0].tIn <= t + 0.01).length;

    // 5. camera events
    let events = [];
    boards.forEach((B) => B.steps.forEach((s) => events.push({kind: 'item', T: s.items[0].tWord, land: s.items[0].tWord, loc: `B${B.index}`, board: B, step: s, k: s.k, beat: s.beat.id, move: s.beat.combo.move})));
    maps.forEach((m) => events.push({kind: 'map', T: m.tWord, loc: `M${m.id}`, map: m, beat: m.beat, move: 'push'}));
    beats.filter((bt) => !bt.blocks.length && bt.headline).forEach((bt) => events.push({kind: 'breather', T: bt.headline.tWord, loc: `B${bt.board}`, board: boards[bt.board], beat: bt.id, move: 'settle'}));
    const byT = (a, b) => a.T - b.T || (a.kind === 'item') - (b.kind === 'item');
    events.sort(byT);
    // a headline that comes while the camera is on another board brings the camera to its board
    // (on a map it waits: the map carries its own title, and the camera finds the new headline on its way back)
    for (const bt of beats) {
      if (!bt.headline || !bt.blocks.length) continue;
      const h = bt.headline.tWord, loc = `B${bt.board}`;
      const before = [...events].reverse().find((e) => e.T <= h + 0.3) || events[0];
      if (!before || before.loc === loc || before.loc.startsWith('M')) continue;
      const nextHere = events.find((e) => e.loc === loc && e.T > h);
      if (nextHere && nextHere.kind === 'item' && nextHere.T - h < 1.0) { nextHere.T = h; continue; }   // the step's own move brings it
      events.push({kind: 'headline', T: h, loc, board: boards[bt.board], beat: bt.id, move: 'settle'});
      events.sort(byT);
    }
    events.sort(byT);
    events = events.filter((e, i) => !(i && e.kind !== 'item' && e.kind !== 'map' && events[i - 1].loc === e.loc && e.T - events[i - 1].T < 0.6));
    events.forEach((e) => {
      if (e.kind === 'map') {
        e.view = fitRect(e.map, 0.88, 1.4, 1.7); e.toward = center(e.map); e.arriveLate = true;
        // a country focus: the camera lands on the whole sheet, then pushes in to the focused country on its word
        const fb = mapFocusBox(e.map);
        if (fb) { const v = focusView(fb, e.view, 'push', 2.6); if (v) { e.focus = v; e.pushAt = fb.t; e.toward = center(fb); } }
        return;
      }
      const B = e.board;
      if (e.kind === 'item') { e.view = boardView(B, e.k); e.state = e.k; }
      else { const n = landedBy(B, e.T); e.state = Math.max(0, n - 1); e.view = boardView(B, e.state); e.toward = center(B.slot); }
      e.arriveLate = e.kind === 'item' && e.k === 0 && !B.headlines.some((h) => h.tIn <= e.T);
    });
    // everything that appears, for the quiet zone before each move
    const all = [...beats.flatMap((bt) => [...bt.blocks, ...(bt.headline ? [bt.headline] : [])])];
    const appear = all.flatMap((b) => {
      const loc = b.type === 'map' ? `M${b.id}` : `B${b.board}`;
      return [b.tIn, b.ring?.t, b.markT, b.type === 'headline' ? b.hiT : null, ...(b.places || []).map((p, i) => p.t ?? b.tIn + 0.45 + 0.15 * i), b.type === 'map' ? (b.route?.t0 ?? b.tIn + 0.7) : null,
        ...(b.type === 'map' ? [...(b.focus || []).map((f) => f.t), ...(b.actions || []).map((a) => a.t), ...(b.people || []).map((p) => p.t)] : [])]
        .filter((x) => x != null).map((t) => ({t, loc}));
    }).sort((a, b) => a.t - b.t);
    planDeps(events, appear).forEach((w) => warnings.push(`chapter ${ci + 1}, beat ${w.beat}: ${w.msg}`));
    // focus views (the push-in after a step lands)
    events.forEach((e, i) => {
      if (e.kind !== 'item') return;
      const s = e.step, B = e.board;
      const hold0 = e.dep ?? 0, hold1 = events[i + 1] ? events[i + 1].dep : dur;
      const pushB = s.items.find((b) => b.push || b.focus);
      let group = pushB ? {x: pushB.x, y: pushB.y, w: pushB.w, h: pushB.h} : s.hero;
      // a headline that comes now must be seen: wait for it at the board view if it comes soon, else keep its slot in the push
      let pushAt = (e.land ?? e.T) + 0.15;
      for (const h of B.headlines) {
        if (h.tIn < hold0 - 0.2 || h.tIn >= hold1) continue;
        if (h.tIn + 0.95 <= pushAt + 0.6) pushAt = Math.max(pushAt, h.tIn + 0.95);
        else group = union(group, B.slot);
      }
      e.pushAt = pushAt;
      // keep the headline slot in the push when that still leaves a real push (1.15x or more)
      const withSlot = group === s.hero || pushB ? focusView(union(group, B.slot), e.view, e.move) : null;
      e.focus = withSlot && withSlot.z >= e.view.z * 1.15 && !pushB ? withSlot : focusView(group, e.view, e.move);
      e.toward = center(group);
    });
    const camKeys = buildKeys(events, dur, hash(`${slug}:${ci}`));

    // 6. pose keys: when the next step on a board moves in, the step before it shrinks to REST and slides aside
    boards.forEach((B) => B.steps.forEach((s, k) => {
      s.items.forEach((b) => { b.keys = [{t: 0, x: b.x, y: b.y, s: 1}]; });
      const nx = B.steps[k + 1];
      if (!nx) return;
      const e = events.find((x) => x.kind === 'item' && x.step === nx);
      const d0 = e.dep ?? (nx.items[0].tIn - 1.0);
      const d1 = d0 + Math.max(0.35, Math.min(0.8, nx.items[0].tIn - 0.05 - d0));
      s.items.forEach((b) => { b.keys.push({t: +d0.toFixed(3), x: b.x, y: b.y, s: 1}, {t: +d1.toFixed(3), x: Math.round(s.rest.x + b.lx * REST), y: Math.round(s.rest.y + b.ly * REST), s: REST}); });
    }));

    // 6b. no crops while the camera rests: every lit piece fully in frame (with a safe margin) or fully out
    {
      const all = beats.flatMap((bt) => [...(bt.headline ? [bt.headline] : []), ...bt.blocks]);
      const first = Math.min(...all.map((b) => b.tIn));
      const pageUntil = Math.max(0.9, first - 0.55) + 0.4;
      containKeys(camKeys, all, (b, t) => t < pageUntil);
    }

    // 7. what the renderer and the self-check get
    const items = [...beats.flatMap((bt) => [...(bt.headline ? [bt.headline] : []), ...bt.blocks])];
    const depAfter = (t) => Math.min(dur, ...events.filter((e) => e.dep != null && e.dep > t).map((e) => e.dep));
    const beatsOut = beats.map((bt) => {
      const ins = [...bt.blocks, ...(bt.headline ? [bt.headline] : [])].map((b) => b.tIn);
      const last = bt.blocks.length ? Math.max(...bt.blocks.map((b) => b.tIn)) : (bt.headline ? bt.headline.tIn : bt.t0);
      const sheetT = Math.max(last + 0.35, Math.min(last + (bt.blocks.some((b) => b.type === 'map') ? 1.1 : 0.9), depAfter(last + 0.3) - 0.05));
      return {id: bt.id, t0: bt.t0, t1: bt.t1, firstIn: ins.length ? Math.min(...ins) : bt.t0, lastIn: last, sheetT: Math.min(dur - 0.1, sheetT), combo: bt.combo, board: bt.board};
    });
    // red strings: a print with "string" ("prev" = the print before it on its board, or a block/beat id) is tied to that
    // print, pin to pin; the string pulls taut on its keyword (stringAt) or 0.4 s after the print lands
    const prints = items.filter((b) => b.type === 'print' || b.type === 'plate');
    const strings = [];
    prints.forEach((b) => {
      if (!b.string) return;
      let to = null;
      if (b.string === 'prev') to = [...prints].reverse().find((x) => x.board === b.board && x.tIn < b.tIn);
      else to = prints.find((x) => x.id === b.string || x.beat === b.string);
      if (!to) { warnings.push(`chapter ${ci + 1}, ${b.id}: string to "${b.string}" finds no print${b.string === 'prev' ? ' before it on its board' : ''}`); return; }
      if (to.board !== b.board) warnings.push(`chapter ${ci + 1}, ${b.id}: its string goes to a print on another board (${to.id}); it will run off the frame`);
      strings.push({a: to.id, b: b.id, t: b.stringT ?? b.tIn + b.impact + 0.4});
    });
    // an evidence board: a string from the centre card to each piece round it as that piece lands
    beats.filter((bt) => bt.evidence && bt.blocks.length > 1).forEach((bt) => {
      const [c, ...rest] = [...bt.blocks].sort((a, b) => a.k - b.k);
      rest.forEach((b) => { if (!b.string) strings.push({a: c.id, b: b.id, t: Math.max(c.tIn + c.impact, b.tIn + b.impact) + 0.15}); });
    });
    // the lamp reacts to big landings: prints, maps and stamps
    const pulses = [...items.filter((b) => b.type === 'print' || b.type === 'map').map((b) => b.tIn + b.impact), ...items.filter((b) => b.stampT != null).map((b) => b.stampT)]
      .sort((a, b) => a - b).map((x) => +x.toFixed(3));
    // hits shake the frame (14 / 10 px, 0.45 s) and the big ones bloom a light-burn: stamps, shots, a hero year landing,
    // bursts on a map. Any piece can add its own with "hit": true (on its impact) or "hitAt": "word".
    const hits = [], burns = [];
    for (const b of items) {
      const imp = b.tIn + (b.impact ?? 0);
      if (b.stampT != null && b.stamp) { hits.push(b.stampT + STAMP_IMPACT); burns.push({t: b.stampT + STAMP_IMPACT, k: 0.55}); }
      if (b.type === 'stamp') { hits.push(imp); burns.push({t: imp, k: 0.8}); }
      if (b.type === 'prop' && b.kind === 'gunshot') hits.push(b.tIn + (b.impact ?? 0));
      if (b.type === 'date' && b.landT != null) { hits.push(b.landT); burns.push({t: b.landT, k: 0.45}); }
      if (b.type === 'map' && Array.isArray(b.hits)) b.hits.forEach((h) => { hits.push(h); burns.push({t: h, k: 0.4, dur: 0.3}); });
      if (b.hit === true) hits.push(imp);
      if (b.hitT != null) hits.push(b.hitT);
    }
    const firstContent = Math.min(...items.map((b) => b.tIn));
    const pageOff = +Math.max(0.9, firstContent - 0.55).toFixed(3);   // the page leaves as the first piece lands: no bare desk in between
    // the cut into this chapter and out of it (chapter "transition"): folder (default), whip, slide, flash, shutter
    const SHELLS = ['folder', 'whip', 'slide', 'flash', 'shutter'];
    const shellOf = (c) => (c && SHELLS.includes(c.transition) ? c.transition : 'folder');
    if (ch.transition && !SHELLS.includes(ch.transition)) warnings.push(`chapter ${ci + 1}: transition "${ch.transition}" is not one of ${SHELLS.join(', ')}; using folder`);
    const shellIn = ci > 0 ? shellOf(ch) : 'folder', shellOut = ci < nCh - 1 ? shellOf(doc.chapters[ci + 1]) : null;
    // a chapter change blooms one light-burn: as the folder uncovers the new desk, or at the cut itself
    if (ci > 0 && shellIn !== 'shutter') burns.push(shellIn === 'folder' ? {t: pageOff + 0.25, k: 0.6, dur: 0.5} : {t: 0, dur: 0.5});
    if (shellOut && shellOut !== 'folder' && shellOut !== 'shutter') burns.push({t: dur, dur: 0.5});
    const cuts = [...(shellIn === 'shutter' ? [0] : []), ...(shellOut === 'shutter' ? [dur] : [])];
    chapters.push({
      id: ch.id || `c${ci + 1}`, index: ci, title: ch.title, gStart: o, f0, f1, frames: f1 - f0, dur,
      voiceIn: T.offset - o, voiceOut: T.offset + T.dur - o,
      page: {title: ch.title, kicker: ch.kicker || '', numeral: ci + 1, docTitle: ci === 0 ? doc.title : null, docKicker: ci === 0 ? (doc.kicker || '') : null, off: pageOff, last: ci === nCh - 1},
      items: items.map(({lx, ly, ...b}) => b),
      boards: boards.map((B) => ({index: B.index, box: B.box, slot: B.slot, beats: B.beats.map((bt) => bt.id)})),
      events: events.map((e) => ({kind: e.kind, T: e.T, dep: e.dep, arrive: e.arrive, tk: e.tk, loc: e.loc, beat: e.beat, k: e.k, view: e.view, focus: e.focus || null, board: e.board ? e.board.index : null, state: e.state ?? null})),
      beats: beatsOut, camKeys, strings, pulses, fx: beats.flatMap((bt) => bt.fx || []),
      seed: hash(slug) % 100000, deskSeed: hash(`${slug}:desk`) % 100000,
      hits: hits.sort((a, b) => a - b).map((x) => +x.toFixed(3)), burns, cuts, shellIn, shellOut,
      turnIn: shellOut === 'folder' ? dur - TURN : null, fadeOut: ci === nCh - 1 ? dur - FADE : null,
    });
  });
  return {errors, warnings, chapters};
}
