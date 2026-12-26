// Sizes of the pieces and the board solver. Each chapter is laid out as one or more boards on the desk. A board
// collects its pieces one step at a time: the newest piece lands full size in free space, the one before it shrinks
// to REST and slides aside, and every earlier piece stays where it settled. Each board has one headline slot on
// top whose words change per beat. Maps get their own station beside their board.
// World units are pixels of a 1920x1080 frame at zoom 1.
import {wrap, textWidth} from './text.js';
import {seeded, hash} from './rand.js';

export const CLIP_PAD = 20;           // cream print border
export const SLIP_H = 108, SLIP_OVER = 26;
export const MAP_PAD = 22;            // paper margin around a map's chart
export const MAP_PX = {small: [700, 440], normal: [960, 600], large: [1100, 690]};   // chart size handed to the map cutter
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// a typewriter tape's box at font size `size`
export const tapeW = (s, size) => textWidth(String(s || '').toUpperCase() + '_', size, 'type', 0.14) + size;
export const tapeH = (size) => Math.round(size * 1.58);
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
// "5 December 1914" / "December 5, 1914" / "April 1916" / "1915" -> {day, month, year}
export function parseDate(s) {
  const t = String(s).toLowerCase();
  const m = MONTHS.find((x) => t.includes(x) || t.includes(x.slice(0, 3) + ' ') || t.includes(x.slice(0, 3) + '.'));
  const y = (t.match(/\b(\d{3,4})\b/) || [])[1];
  const d = (t.replace(/\b\d{3,4}\b/, '').match(/\b(\d{1,2})(st|nd|rd|th)?\b/) || [])[1];
  return {day: d ? +d : null, month: m ? m[0].toUpperCase() + m.slice(1) : null, year: y ? +y : null};
}

// pieces are sized for the Case File look: prints are the heroes; text pieces are small typed things
export function sizeBlock(b, pics, nPrints, propSize) {
  const rnd = seeded(hash(JSON.stringify(b)));
  if (b.type === 'print') {
    const p = pics[b.img];
    if (!p) throw new Error(`picture "${b.img}" is not in pictures/ (run: node tools/pictures.mjs fetch <project>)`);
    const a = p.w / p.h;
    const area = (b.size === 'small' ? 230000 : b.size === 'large' ? 560000 : 420000) * (nPrints > 1 ? 0.8 : 1);
    let ph = Math.sqrt(area / a), pw = a * ph;
    const s = Math.min(1, 1100 / pw, 760 / ph);
    pw = Math.round(pw * s); ph = Math.round(ph * s);
    const cw = pw + 2 * CLIP_PAD, chh = ph + 2 * CLIP_PAD;
    // the title tape hangs over the top-left corner: room above for half a tape
    return {...b, photo: {w: pw, h: ph}, src: {w: p.w, h: p.h}, clip: {w: cw, h: chh}, aspect: a, rot: +((rnd() - 0.5) * 4).toFixed(2), seed: hash(b.img) % 97,
      w: Math.max(cw, b.title ? tapeW(b.title, 26) - 14 : 0), h: chh};
  }
  if (b.type === 'date') {
    const d = parseDate(b.text);
    const k = b.kicker ? tapeH(22) + 14 : 0;
    // a year alone (or "card": "hero") is the hero date card: the day typed over a 190 px rolling year with rules
    const hero = !d.month || b.card === 'hero';
    let w, h;
    if (hero) { w = textWidth(String(d.year || b.text) + '.', 190, 'serif') + 2 * (260 + 30) + 20; h = Math.round(190 * 1.04) + (d.day || d.month ? 58 : 0); }
    else if (d.day && d.month) { w = 320; h = 370; }
    else { w = Math.max(360, textWidth(d.month, 96, 'serif') + 60); h = 300; }
    w = Math.max(w, b.kicker ? tapeW(b.kicker, 22) : 0);
    return {...b, date: d, hero, size: hero ? 190 : 150, w: Math.round(w), h: Math.round(h + k), rot: +((rnd() - 0.5) * 5).toFixed(2)};
  }
  if (b.type === 'stamp') {
    const fs = b.fs || 64, T = String(b.text || '').toUpperCase();
    const w = T.length * fs * 0.672 + fs * 1.24 + 2 * fs * 0.11, h = fs * 1.84 + 2 * fs * 0.11;
    // the box is turned -9 degrees: room for the turn
    return {...b, fs, w: Math.round(w * 0.99 + h * 0.16), h: Math.round(h * 0.99 + w * 0.16)};
  }
  if (b.type === 'myth') {
    const fs = 34, claim = String(b.text || '').toUpperCase();
    const cw = Math.max(textWidth(claim, fs, 'mono') + 80, tapeW(b.truth || '', 30) + 40, 420);
    return {...b, fs, w: Math.round(cw), cardH: 130, h: 130 + tapeH(30), rot: +((rnd() - 0.5) * 3).toFixed(2)};
  }
  if (b.type === 'timeline') {
    const items = b.items || [];
    if (!items.length) throw new Error('a timeline needs "items": [{"img", "date", "at"}, ...]');
    for (const it of items) if (!pics[it.img]) throw new Error(`picture "${it.img}" is not in pictures/ (run: node tools/pictures.mjs fetch <project>)`);
    const n = items.length;
    return {...b, w: n * (260 + 24 + 70), h: 30 + 190 + 24 + 100};
  }
  if (b.type === 'plate') {
    const w = clamp(Math.max(textWidth(String(b.title || '').toUpperCase(), 34, 'mono') , textWidth(b.sub || '', 24, 'mono')) + 90, 440, 760);
    return {...b, w: Math.round(w), h: b.sub ? 260 : 200, need: Math.round(w), rot: +((rnd() - 0.5) * 4).toFixed(2)};
  }
  if (b.type === 'quote') {
    const w = 820, size = 30;
    const lines = wrap(`“${b.text}”`, size, w - 120, 'mono');
    return {...b, size, lines, w, h: Math.round(96 + lines.length * size * 1.5 + (b.by ? 60 : 0)), rot: +((rnd() - 0.5) * 3).toFixed(2), seed: hash(b.text) % 97};
  }
  if (b.type === 'counter') {
    const str = (b.prefix || '') + Math.round(b.value).toLocaleString('en-GB') + (b.suffix || '') + '.';
    const size = 160;
    const w = Math.max(textWidth(str, size, 'serif'), b.label ? tapeW(b.label, 24) : 0) + 30;
    return {...b, size, w: Math.round(Math.max(300, w)), h: Math.round(size * 1.05 + (b.label ? tapeH(24) + 16 : 0))};
  }
  if (b.type === 'map') {
    // a parchment sheet; its title tapes sit on the sheet itself
    const c = b.chart || {W: MAP_PX[b.size || 'normal'][0], H: MAP_PX[b.size || 'normal'][1]};
    const sw = Math.round(c.W + 2 * MAP_PAD), sh = Math.round(c.H + 2 * MAP_PAD);
    // people prints pinned beside the sheet: a column left and/or right (by the side of the sheet their place is on);
    // the block grows to hold them (src/blocks/map.jsx People places them with the same rule)
    if (b.people && b.people.length) {
      for (const q of b.people) if (pics && Object.keys(pics).length && !pics[q.img]) throw new Error(`map people: picture "${q.img}" is not in pictures/ (run: node tools/pictures.mjs fetch <project>)`);
      const pp = (c.people || []).map((q) => q && q.xy);
      const left = b.people.filter((_, i) => pp[i] && pp[i][0] < c.W / 2).length, right = b.people.length - left;
      const ml = left ? 260 : 0, mr = right ? 260 : 0, h = Math.max(sh, Math.max(left, right) * 230) + 40;
      return {...b, w: sw + ml + mr, h, sheet: {w: sw, h: sh, x: ml, y: Math.round((h - sh) / 2)}, rot: +((rnd() - 0.5) * 2.4).toFixed(2), seed: hash(b.title || 'map') % 97};
    }
    return {...b, w: sw, h: sh, sheet: {w: sw, h: sh}, rot: +((rnd() - 0.5) * 2.4).toFixed(2), seed: hash(b.title || 'map') % 97};
  }
  if (b.type === 'prop') {
    if (!propSize) throw new Error('props need src/engine/props.js');
    const {w, h} = propSize(b);
    return {...b, w: Math.round(w), h: Math.round(h), rot: +((rnd() - 0.5) * 4).toFixed(2), seed: hash(JSON.stringify(b)) % 97};
  }
  throw new Error(`unknown block type "${b.type}"`);
}

// arrange one step's pieces (those that land together) as one unit around (0,0)
export function arrangeStation(blocks, flip) {
  const prints = blocks.filter((b) => b.type === 'print');
  const texts = blocks.filter((b) => b.type !== 'print');
  const GAP_ROW = 80, GAP_COL = 110, GAP_STACK = 56;
  const rowW = prints.reduce((n, b) => n + b.w, 0) + Math.max(0, prints.length - 1) * GAP_ROW;
  const rowH = prints.reduce((n, b) => Math.max(n, b.h), 0);
  const colW = texts.reduce((n, b) => Math.max(n, b.w), 0);
  const colH = texts.reduce((n, b) => n + b.h, 0) + Math.max(0, texts.length - 1) * GAP_STACK;
  const placed = [];
  const putRow = (x0, y0) => { let x = x0; for (const b of prints) { placed.push({...b, x, y: y0 + (rowH - b.h) / 2}); x += b.w + GAP_ROW; } };
  const putCol = (x0, y0, center) => { let y = y0; for (const b of texts) { placed.push({...b, x: center ? x0 + (colW - b.w) / 2 : x0, y}); y += b.h + GAP_STACK; } };
  const putBelow = () => { let x = (rowW - (texts.reduce((n, b) => n + b.w, 0) + (texts.length - 1) * GAP_ROW)) / 2; for (const b of texts) { placed.push({...b, x, y: rowH + 80}); x += b.w + GAP_ROW; } };
  if (!prints.length) putCol(0, 0, true);
  else if (!texts.length) putRow(0, 0);
  else if (rowW > 1500) { putRow(0, 0); putBelow(); }
  else if (flip) { putCol(0, Math.max(0, (rowH - colH) / 2), false); putRow(colW + GAP_COL, Math.max(0, (colH - rowH) / 2)); }
  else { putRow(0, Math.max(0, (colH - rowH) / 2)); putCol(rowW + GAP_COL, Math.max(0, (rowH - colH) / 2), false); }
  return placed;
}

// an evidence board: the first piece in the centre, the others round it on an ellipse (strings run centre -> each)
export function arrangeAround(blocks) {
  const [c, ...rest] = blocks;
  const placed = [{...c, x: -c.w / 2, y: -c.h / 2}];
  const n = rest.length;
  if (!n) return placed;
  const mw = Math.max(...rest.map((b) => b.w)), mh = Math.max(...rest.map((b) => b.h));
  const rx = c.w / 2 + mw / 2 + 110, ry = c.h / 2 + mh / 2 + 70;
  // one piece: to the right; two: left and right; more: round the ellipse from the upper left, clockwise
  rest.forEach((b, k) => {
    const ang = n === 1 ? 0 : n === 2 ? (k ? 0 : Math.PI) : -Math.PI * 0.8 + (k * 2 * Math.PI) / n;
    placed.push({...b, x: Math.cos(ang) * rx - b.w / 2, y: Math.sin(ang) * ry - b.h / 2});
  });
  // push apart any two that still touch
  for (let it = 0; it < 30; it++) {
    let moved = false;
    for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) {
      const A = placed[i], B = placed[j], g = 50;
      if (A.x < B.x + B.w + g && A.x + A.w + g > B.x && A.y < B.y + B.h + g && A.y + A.h + g > B.y) {
        const dx = (B.x + B.w / 2) - (A.x + A.w / 2) || 1, dy = (B.y + B.h / 2) - (A.y + A.h / 2) || 1, L = Math.hypot(dx, dy);
        const m = i === 0 ? 0 : 12;
        A.x -= (dx / L) * m; A.y -= (dy / L) * m; B.x += (dx / L) * 12; B.y += (dy / L) * 12; moved = true;
      }
    }
    if (!moved) break;
  }
  return placed;
}

export const bbox = (bs) => {
  const x0 = Math.min(...bs.map((b) => b.x)), y0 = Math.min(...bs.map((b) => b.y));
  return {x0, y0, x1: Math.max(...bs.map((b) => b.x + b.w)), y1: Math.max(...bs.map((b) => b.y + b.h))};
};

// the beat's board label: one typewriter tape line (the key word on red tape), a small typed date line above
export function sizeHeadline(h) {
  const txt = String(h.text).toUpperCase(), size = 30;
  const w = Math.max(tapeW(txt, size) + 24, textWidth(h.kicker || '', 22, 'mono'));
  return {type: 'headline', ...h, text: txt, hi: String(h.hi || '').toUpperCase(), size, w: Math.round(w), h: Math.round(tapeH(size) + (h.kicker ? 34 : 0))};
}


// ---------- boards ----------
export const REST = 0.56;            // a piece that is no longer the newest shrinks to this
export const MAX_ON_BOARD = 3;       // pieces per board; more starts a second board on the same desk
const GAP = 64;                      // free desk between pieces on a board
const hitG = (a, b, g) => a.x < b.x + b.w + g && a.x + a.w + g > b.x && a.y < b.y + b.h + g && a.y + a.h + g > b.y;
const lerpR = (a, b, u) => ({x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, w: a.w + (b.w - a.w) * u, h: a.h + (b.h - a.h) * u});
const ctr = (r) => [r.x + r.w / 2, r.y + r.h / 2];
const boxOf = (rs) => { const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y)); return {x: x0, y: y0, w: Math.max(...rs.map((r) => r.x + r.w)) - x0, h: Math.max(...rs.map((r) => r.y + r.h)) - y0}; };
const norm2 = ([x, y]) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
// a board that reads well in a 16:9 frame: small, close to 16:9
const compactCost = (rs) => { const b = boxOf(rs); return (b.w * b.h) / 1e6 * (1 + 0.7 * Math.abs(Math.log((b.w / b.h) / 1.78))); };

// units: [{w, h}] in arrival order; dirs[k]: where unit k lands relative to unit k-1.
// Returns hero[k] (full size, while it is the newest) and rest[k] (shrunk, once the next unit has landed).
export function packBoard(units, slot, dirs, slotAlign = 'left') {
  const hero = [], rest = [];
  if (!units.length) return {hero, rest};
  const u0 = units[0];
  hero[0] = {x: slotAlign === 'center' ? Math.round((slot.w - u0.w) / 2) : 0, y: slot.y + slot.h + 70, w: u0.w, h: u0.h};
  const obst = [slot];
  for (let k = 1; k < units.length; k++) {
    const H = hero[k - 1], d = norm2(dirs[k]), [hx, hy] = ctr(H);
    const rw = Math.round(H.w * REST), rh = Math.round(H.h * REST);
    // 1. where the current piece shrinks and slides to: away from where the next one will land, 300-500 px
    const restC = [];
    for (const ax of [0, 0.5, 1]) for (const ay of [0, 0.5, 1]) {
      const bx = H.x + (H.w - rw) * ax, by = H.y + (H.h - rh) * ay;
      for (const dist of [0, 140, 280, 420]) for (let a = 0; a < 8; a++) {
        if (!dist && a) continue;
        const r = {x: Math.round(bx + Math.cos(a * Math.PI / 4) * dist), y: Math.round(by + Math.sin(a * Math.PI / 4) * dist), w: rw, h: rh};
        if (r.y < 0 || obst.some((o) => hitG(r, o, GAP))) continue;
        if ([0.33, 0.66].some((u) => obst.some((o) => hitG(lerpR(H, r, u), o, 0)))) continue;   // the slide must not cross a piece
        const [rx, ry] = ctr(r), dv = [rx - hx, ry - hy], disp = Math.hypot(...dv);
        const away = disp > 1 ? (1 + (dv[0] * d[0] + dv[1] * d[1]) / disp) / 2 : 0.5;   // 0 = straight away from the next piece
        const dispPen = disp < 300 ? (300 - disp) / 300 : disp > 520 ? (disp - 520) / 300 : 0;
        restC.push({r, cost: 0.9 * away + 1.5 * dispPen + compactCost([...obst, r, H])});
      }
    }
    restC.sort((a, b) => a.cost - b.cost);
    // 2. where the next piece lands: in free space next to what is on the board, in the beat's direction
    const U = units[k];
    let best = null;
    for (const rc of restC.slice(0, 10)) {
      const ob = [...obst, rc.r];
      for (const o of ob) for (const side of ['r', 'l', 'b', 't']) for (const al of [0, 0.5, 1]) {
        let x, y;
        if (side === 'r' || side === 'l') { x = side === 'r' ? o.x + o.w + GAP : o.x - GAP - U.w; y = o.y + (o.h - U.h) * al; }
        else { y = side === 'b' ? o.y + o.h + GAP : o.y - GAP - U.h; x = o.x + (o.w - U.w) * al; }
        const h = {x: Math.round(x), y: Math.round(y), w: U.w, h: U.h};
        if (h.y < 0 || ob.some((q) => hitG(h, q, GAP - 2))) continue;
        const [cx, cy] = ctr(h), dv = [cx - hx, cy - hy], dist = Math.hypot(...dv) || 1;
        const along = (1 - (dv[0] * d[0] + dv[1] * d[1]) / dist) / 2;   // 0 = exactly in the beat's direction
        const cost = rc.cost + 1.1 * along + 0.25 * dist / 1000 + compactCost([...ob, h]) * 1.4;
        if (!best || cost < best.cost) best = {cost, r: rc.r, h};
      }
    }
    if (!best) {   // nothing fits: below everything
      const b = boxOf([...obst, H]);
      best = {r: {x: H.x, y: b.y + b.h + GAP, w: rw, h: rh}, h: {x: b.x, y: b.y + b.h + GAP + rh + GAP, w: U.w, h: U.h}};
    }
    rest[k - 1] = best.r; hero[k] = best.h;
    obst.push(best.r);
  }
  return {hero, rest};
}

export const rectBox = boxOf;
