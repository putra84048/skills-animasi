// Self-check for a resolved documentary, before anything is rendered. Finds:
//   BARE        more than 0.5 s where the frame shows only bare desk (no piece, headline or chapter page in view)
//   OFF-FRAME   a piece isn't fully in view once it has landed, or a lit piece is cut off at the frame edge at any moment the camera rests
//               (holds, drifts; crops mid-glide are fine). The engine keeps 2.5 % of the frame width clear; under 2 % fails.
//   OVERLAP     two pieces cover each other once a board has settled, or two boards / maps cover each other
//   QUIET       something new appears in the 0.9 s before the camera leaves a framing
//   CLIPPED     a caption is wider than its slip, a headline too long, a highlight word not in its headline
//   FAST        a beat is on screen for under 2 s
//   SOFT        a picture is shown wider on screen than its own pixels (it will look soft)
//   SLOW-OPEN   the chapter page stays up more than 3.5 s into the narration (nothing anchored early enough)
//   LATE        a piece or headline lands under 1.5 s before the page turn (or the closing fade) covers it, or a tape is
//               still typing under TAPE_HOLD before the page turn, the cut or the closing fade
//   CAMERA      the camera has too little time for a move (from the planner)
//   MIDDRAW     the camera leaves a piece while its red pen mark (ring, strike, trace, pen, route) is still drawing
// eventGaps(ch): the longest stretch with nothing new on screen (target: a new event every 1.5-3 s).
// spellCheck(chapters, research): names and dates on the tapes that research.md never spells that way.
// frameMetrics(ch) samples the chapter at 2 frames a second: bare-desk seconds, map share, pieces per frame.
import {camAt, viewRect} from '../src/engine/camera.js';
import {rectAt, litAt} from '../src/engine/motion.js';
import {textWidth} from '../src/engine/text.js';
import {tapesOf, coverOf, TAPE_HOLD} from '../src/engine/resolve.js';
import {cropped, isStage, SAFE_MIN} from '../src/engine/frame.js';

const inside = (b, v, m) => b.x >= v.x + m && b.y >= v.y + m && b.x + b.w <= v.x + v.w - m && b.y + b.h <= v.y + v.h - m;
const overlapArea = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const mmss = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const label = (b) => `${b.type} "${b.title || b.text || b.img || b.label || ''}"`;
export const BARE_MAX = 0.5;

// what is meaningfully in view at t: the chapter page, or a lit piece with at least `share` of it in frame
function seen(ch, t, share) {
  const v = viewRect(camAt(ch.camKeys, t));
  const pageUp = t < ch.page.off + 0.41 || (ch.turnIn != null && t > ch.turnIn + 0.18) || (ch.fadeOut != null && t > ch.fadeOut + 0.16);   // a page at least 20 % in frame
  const lit = ch.items.filter((b) => litAt(b, t)).map((b) => ({b, r: rectAt(b, t)})).filter(({r}) => overlapArea(r, v) >= r.w * r.h * share);
  return {v, pageUp, lit};
}

export function checkChapter(ch) {
  const out = [];
  const g = (t) => mmss(ch.gStart + t);
  const items = ch.items;
  const onBoard = (bd) => items.filter((b) => b.board === bd && b.type !== 'map');
  for (const b of items) {
    // off-frame: once it has landed and the camera has settled
    const t = b.tIn + 0.9;
    const onMap = b.type === 'headline' && (ch.events.filter((e) => e.arrive <= t).pop() || {loc: ''}).loc.startsWith('M');   // headlines wait on their board while a map is up
    if (t < ch.dur - 0.3 && litAt(b, t) && !onMap && !(ch.turnIn != null && t > ch.turnIn)) {
      const v = viewRect(camAt(ch.camKeys, t));
      if (!inside(rectAt(b, t), v, 8)) out.push({type: 'OFF-FRAME', id: b.id, t: g(t), msg: `${label(b)} is not fully in view when it lands`});
    }
    if (b.type === 'print' && b.slip && b.slip.need > b.slip.w) out.push({type: 'CLIPPED', id: b.id, t: g(b.tIn), msg: `caption text needs ${b.slip.need}px, slip is ${b.slip.w}px: shorten the title or sub`});
    if (b.type === 'headline' && b.text.length > 34) out.push({type: 'CLIPPED', id: b.id, t: g(b.tIn), msg: `headline "${b.text}" is too long for its slot; keep it to 2–5 words`});
    if (b.type === 'headline' && b.hi && !b.text.split(/\s+/).some((w) => w.replace(/[^A-Z0-9'’]/g, '') === b.hi.replace(/[^A-Z0-9'’]/g, ''))) out.push({type: 'CLIPPED', id: b.id, t: g(b.tIn), msg: `highlight word "${b.hi}" is not in the headline "${b.text}"`});
    if (b.type === 'plate' && b.need > b.w) out.push({type: 'CLIPPED', id: b.id, t: g(b.tIn), msg: `caption text needs ${b.need}px, slip is ${b.w}px: shorten it`});
    if (b.type === 'quote' && b.lines.length > 6) out.push({type: 'CLIPPED', id: b.id, t: g(b.tIn), msg: `quote runs to ${b.lines.length} lines; keep it under 6 (about 40 words)`});
    if (b.type === 'quote' && b.lines.some((l) => textWidth(l, b.size, 'textItalic') > b.w - 110)) out.push({type: 'CLIPPED', id: b.id, t: g(b.tIn), msg: 'a quote line is wider than its card'});
    if (b.type === 'date' && b.w > 1400) out.push({type: 'CLIPPED', id: b.id, t: g(b.tIn), msg: 'date text is too long for a date card; keep dates short'});
    if (b.type === 'print' && b.src) {
      // widest it gets on screen while it is in view (pushes and slow pushes included)
      let shown = 0;
      for (let u = b.tIn; u <= ch.dur; u += 0.25) {
        const c = camAt(ch.camKeys, u), r = rectAt(b, u);
        if (overlapArea(r, viewRect(c)) > r.w * r.h * 0.3) shown = Math.max(shown, b.photo.w * r.s * c.z);
      }
      shown = Math.round(shown);
      if (b.src.w < shown) out.push({type: 'SOFT', id: b.id, t: g(b.tIn), msg: `picture "${b.img}" is ${b.src.w} px wide but shown ${shown} px wide: set "size": "small", drop "push", or find a bigger scan`});
    }
  }
  // the pulled-back view of a board shows everything lit on it
  for (const e of ch.events) {
    if (e.board == null || e.arrive == null) continue;
    const t = Math.max(0, e.arrive + 0.05);
    const v = viewRect(camAt(ch.camKeys, t));
    for (const b of onBoard(e.board)) {
      if (!litAt(b, t) || b.tIn > e.arrive) continue;
      if (!inside(rectAt(b, t), v, 4)) out.push({type: 'OFF-FRAME', id: b.id, t: g(t), msg: `${label(b)} is cut off when the camera pulls back to its board (beat ${e.beat})`});
    }
  }
  // overlaps once each board state has settled
  const settle = [...new Set([...ch.events.map((e) => (e.arrive ?? 0) + 0.4), ch.dur - 0.1])].filter((t) => t > 0 && t < ch.dur);
  const seenPair = new Set();
  for (const t of settle) {
    const lit = items.filter((b) => litAt(b, t) && t > b.tIn + 0.4).map((b) => ({b, r: rectAt(b, t)}));
    for (let i = 0; i < lit.length; i++) for (let j = i + 1; j < lit.length; j++) {
      const a = lit[i], c = lit[j], key = a.b.id + '|' + c.b.id;
      if (seenPair.has(key) || overlapArea(a.r, c.r) <= 0) continue;
      seenPair.add(key);
      out.push({type: 'OVERLAP', id: a.b.id, t: g(t), msg: `${a.b.id} overlaps ${c.b.id}`});
    }
  }
  const zones = [...ch.boards.map((b) => ({id: `board ${b.index + 1}`, r: b.box})), ...items.filter((b) => b.type === 'map').map((b) => ({id: `map ${b.id}`, r: b}))];
  zones.forEach((a, i) => zones.slice(i + 1).forEach((c) => { if (overlapArea(a.r, c.r) > 0) out.push({type: 'OVERLAP', id: '', t: '', msg: `${a.id} overlaps ${c.id}`}); }));
  // quiet zone before the camera leaves
  const locOf = (b) => (b.type === 'map' ? `M${b.id}` : `B${b.board}`);
  const appear = items.flatMap((b) => [[b.tIn, b], [b.ring?.t, b], [b.markT, b], [b.type === 'headline' ? b.hiT : null, b]]).filter(([x]) => x != null);
  ch.events.forEach((e, i) => {
    if (e.dep == null || !i) return;
    const from = ch.events[i - 1].loc;
    const hitA = appear.find(([a, b]) => a > e.dep - 0.9 && a <= e.dep && locOf(b) === from);
    if (hitA) out.push({type: 'QUIET', id: hitA[1].id, t: g(hitA[0]), msg: `${label(hitA[1])} appears ${(e.dep - hitA[0]).toFixed(1)} s before the camera leaves for beat ${e.beat}: anchor it earlier or the next piece later`});
  });
  ch.beats.forEach((b, i) => {
    const next = ch.beats[i + 1];
    const on = (next ? next.firstIn : ch.dur) - b.firstIn;
    if (on < 2.0) out.push({type: 'FAST', id: b.id, t: g(b.firstIn), msg: `beat on screen only ${on.toFixed(1)} s; give the beat more words or merge it with the next`});
  });
  // off-frame during holds: while the camera rests, a lit piece is fully in (with the safe margin) or fully out
  {
    const first = Math.min(...items.map((b) => b.tIn)), pageUntil = ch.page.off + 0.4;
    const seenCrop = new Set();
    for (let t = Math.max(pageUntil, first); t < (ch.turnIn ?? ch.fadeOut ?? ch.dur); t += 0.1) {
      const c = camAt(ch.camKeys, t);
      if (c.moving) continue;
      const V = viewRect(c);
      for (const b of items) {
        if (!litAt(b, t) || seenCrop.has(b.id)) continue;
        const r = rectAt(b, t);
        if (!isStage(b, r, V) && cropped(r, V, c.z, SAFE_MIN)) { seenCrop.add(b.id); out.push({type: 'OFF-FRAME', id: b.id, t: g(t), msg: `${label(b)} is cut off at the frame edge while the camera holds: the framing must take it in or leave it out`}); }
      }
    }
  }
  // chapters follow each other within 0.5 s (no dead air), so the last pieces of a chapter need time before the page turn
  const cover = ch.turnIn ?? ch.fadeOut;
  if (cover != null) for (const b of ch.items) if (b.tIn > cover - 1.5 && b.tIn < ch.dur) out.push({type: 'LATE', id: b.id, t: g(b.tIn), msg: `${b.type} lands ${(cover - b.tIn).toFixed(1)} s before the ${ch.turnIn != null ? 'page turn' : 'closing fade'} covers it: anchor it to an earlier word of its beat`});
  // every tape finishes typing and holds before the chapter's end covers it
  {
    const end = coverOf(ch), what = ch.turnIn != null ? 'page turn' : ch.fadeOut != null ? 'closing fade' : 'cut';
    for (const b of ch.items) for (const tp of tapesOf(b)) if (tp.t < ch.dur && tp.end > end - TAPE_HOLD + 0.02)
      out.push({type: 'LATE', id: b.id, t: g(tp.t), msg: `the ${tp.what} tape "${tp.text}" is still typing ${(tp.end - (end - TAPE_HOLD)).toFixed(2)} s into the last ${TAPE_HOLD} s before the ${what}: anchor it to an earlier word or shorten it`});
  }
  if (ch.page.off > ch.voiceIn + 3.5) out.push({type: 'SLOW-OPEN', id: ch.beats[0]?.id || '', t: g(ch.page.off), msg: `the chapter page stays up ${(ch.page.off - ch.voiceIn).toFixed(1)} s into the narration: anchor the first headline or piece to an earlier word`});
  // bare desk: every 1/15 s
  let from = null;
  const flush = (t) => { if (from != null && t - from > BARE_MAX) out.push({type: 'BARE', id: beatAt(ch, from), t: g(from), msg: `${(t - from).toFixed(2)} s of bare desk: anchor a piece earlier, or a headline to an earlier word`}); from = null; };
  for (let f = 0; f / 15 < ch.dur; f++) {
    const t = f / 15, s = seen(ch, t, 0.2);
    if (!s.pageUp && !s.lit.length) { if (from == null) from = t; } else flush(t);
  }
  flush(ch.dur);
  // half-drawn marks: each pen mark must still be in view when it finishes drawing
  for (const b of items) {
    const marks = [];
    if (b.ring && b.ring.t != null) marks.push(['ring', b.ring.t + 0.45]);
    for (const [k, d] of [['strike', 0.3], ['trace', 0.6], ['pen', null]]) if (b[k] && b[k].t != null) marks.push([k, b[k].t + (d ?? b[k].dur ?? 0.6)]);
    if (b.type === 'myth' && b.strikeT != null) marks.push(['strike', b.strikeT + 0.3]);
    if (b.type === 'map' && b.route && b.route.t1 != null) marks.push(['route', b.route.t1]);
    for (const [k, te] of marks) {
      if (te >= (ch.turnIn ?? ch.fadeOut ?? ch.dur)) continue;
      const V = viewRect(camAt(ch.camKeys, te)), r = rectAt(b, te);
      if (r.x + r.w < V.x || r.x > V.x + V.w || r.y + r.h < V.y || r.y > V.y + V.h) out.push({type: 'MIDDRAW', id: b.id, t: g(te), msg: `the camera has left ${label(b)} before its ${k} finishes drawing: anchor the ${k} earlier, or the next piece later`});
    }
  }
  return out;
}

const beatAt = (ch, t) => (ch.beats.filter((b) => b.firstIn <= t + 0.5).pop() || ch.beats[0] || {}).id || '';

export function frameMetrics(ch) {
  let n = 0, bare = 0, map = 0, pieces = 0;
  for (let t = 0; t < ch.dur; t += 0.5) {
    n++;
    const s = seen(ch, t, 0);
    const va = s.v.w * s.v.h;
    if (!s.pageUp && !s.lit.some(({r}) => overlapArea(r, s.v) >= r.w * r.h * 0.2)) bare++;
    if (s.lit.some(({b, r}) => b.type === 'map' && overlapArea(r, s.v) >= va * 0.25)) map++;
    pieces += s.lit.filter(({b, r}) => b.type !== 'headline' && overlapArea(r, s.v) >= r.w * r.h * 0.5).length;
  }
  return {samples: n, bareSec: bare * 0.5, mapSamples: map, pieces};
}

export const sumMetrics = (ms) => {
  const m = ms.reduce((a, x) => ({samples: a.samples + x.samples, bareSec: a.bareSec + x.bareSec, mapSamples: a.mapSamples + x.mapSamples, pieces: a.pieces + x.pieces}), {samples: 0, bareSec: 0, mapSamples: 0, pieces: 0});
  return {...m, mapShare: m.samples ? m.mapSamples / m.samples : 0, perFrame: m.samples ? m.pieces / m.samples : 0};
};

// the longest stretch with nothing new on screen: pieces landing, tapes typing, pen marks, map places / focus / icons,
// people, strings, and the camera arriving somewhere new
export function eventGaps(ch) {
  const ts = [];
  for (const b of ch.items) {
    ts.push(b.tIn + (b.impact ?? 0));
    for (const k of ['labelT', 'subT', 'keyT', 'stampT', 'markT', 'strikeT', 'truthT', 'landT', 'hiT']) if (b[k] != null) ts.push(b[k]);
    for (const k of ['ring', 'zoom', 'strike', 'trace', 'pen', 'titleRoll', 'subRoll']) if (b[k] && b[k].t != null) ts.push(b[k].t);
    for (const p of [...(b.places || []), ...(b.focus || []), ...(b.actions || []), ...(b.people || []), ...(b.items || [])]) if (p && p.t != null) ts.push(p.t);
  }
  for (const s of ch.strings || []) if (s.t != null) ts.push(s.t);
  for (const k of ch.camKeys || []) if (k.ease === 'glide') ts.push(k.t);
  const end = ch.turnIn ?? ch.fadeOut ?? ch.dur, from = ch.page ? ch.page.off : 0;
  const xs = [from, ...ts.filter((t) => t > from && t < end), end].sort((a, b) => a - b);
  let worst = {gap: 0, t: 0}, over3 = 0;
  for (let i = 1; i < xs.length; i++) { const d = xs[i] - xs[i - 1]; if (d > worst.gap) worst = {gap: d, t: xs[i - 1]}; if (d > 3) over3++; }
  return {gap: +worst.gap.toFixed(2), t: ch.gStart + worst.t, over3, events: xs.length - 2};
}

// names and dates typed on the tapes, checked against research.md: a capitalised word or a year the research never
// writes that way is listed (a misspelt name, a wrong year)
export function spellCheck(chapters, research) {
  const R = String(research || '').toLowerCase(), out = [];
  if (!R) return out;
  const seen = new Set();
  for (const ch of chapters) for (const b of ch.items) {
    const texts = [b.title, b.sub, b.key, b.text, b.kicker, b.label, ...(b.places || []).map((p) => p.name), ...(b.people || []).map((p) => p.title), ...(b.items || []).map((i) => i && i.date)];
    for (const t of texts) for (const w of String(t ?? '').match(/\b(?:[A-Z][a-z\u00C0-\u024F]{3,}|1[0-9]{3}|20[0-9]{2})\b/g) || []) {
      const k = w.toLowerCase();
      if (seen.has(k) || R.includes(k)) continue;
      seen.add(k);
      out.push({type: 'SPELLING', id: b.id, t: mmss(ch.gStart + b.tIn), msg: `"${w}" on ${label(b)} is not in research.md: check the spelling or the date against the sources`});
    }
  }
  return out;
}

