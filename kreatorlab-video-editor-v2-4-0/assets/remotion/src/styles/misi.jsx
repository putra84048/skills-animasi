// MISI (v2.4) - the speaker plays the hero of a 16-bit RPG. Our PIKSEL look (Kreatorlab Motion Graphics) ported to JSX:
// the PIKSEL-16 palette, notched dithered windows, crisp pixel sprites on a 4x grid (1080x1920 = 270x480 logical px).
//   captions  misi       the RPG dialog box low on the frame: letters type in on their words, key words gold, a ▼ blinks when the page is done
//   layer     Hud        an LV / HP / XP window top-left: one XP cell per key word, a LevelUp fills it and raises the LV
//   QuestCard {title, titleAt, items: [{text, at, doneAt}], clearAt, y}   a quest log over the chest; boxes tick on their words; QUEST CLEAR
//   LevelUp   {at, text, lv, y}                                          a LEVEL UP! banner with sparkles and one line under it
//   ItemGet   {at, item, icon}                                           an item sprite pops up beside the head with its name
//   PixelPage full-frame pages (they come in with the pixel-block transition, pod.cut "pixel"):
//             mode title  {kicker, title, titleAt, sub, subAt, icon, iconAt}
//             mode choice {title, titleAt, options: [{text, at, pickAt}], result, resultAt}
//             mode stats  {title, titleAt, bars: [{label, value 0..1, at, num}]}
//             mode map    {title, titleAt, stops: [{text, at, icon}]}  a path on a world map; each stop is built on its word and the hero hops on
// Icons (icon / stops[].icon): coin star heart crystal medal scroll book check key potion brick wall house castle hero.
// Rules of the look: whole logical px only; sprite cycles 4-8 fps; blinks <= 4 Hz; windows open and close vertically in steps.
// Every element is a pure function of t; every word comes from the plan (the speaker's own words, word-timed).
import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, prog} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {Cut} from './plates.jsx';
import {textMetrics} from './zoomkit.js';

// ------------------------------------------------------------------------------------------------ palette + basics
// PIKSEL-16: an original 16-colour palette (night navy, berry, coral, honey, mint, ocean blues, warm paper white)
export const P = {
  ink: '#171A30', plum: '#63285F', red: '#BC4258', orange: '#F4865B', yellow: '#FFD47C', lime: '#B2F06C', green: '#3CBB6B', teal: '#27757F',
  deep: '#2B3A76', blue: '#4062D0', sky: '#46ACF4', cyan: '#80F1F0', white: '#F7F3EA', g1: '#9BB3C5', g2: '#5A6F8B', g3: '#363E5C',
};
const CH = {k: P.ink, p: P.plum, r: P.red, o: P.orange, y: P.yellow, l: P.lime, g: P.green, t: P.teal, d: P.deep, b: P.blue, s: P.sky,
  c: P.cyan, w: P.white, 1: P.g1, 2: P.g2, 3: P.g3};
const HEAD = 'PressStart2P';   // UI titles, numbers (an 8-px grid: sizes 8 / 16 / 24)
const TEXT = 'PixelifySans';   // dialog, labels
const PX = 4;
const sn = Math.round;
const step = (t, fps) => Math.floor(t * fps);
const lg = (E) => ({LW: Math.round(E.width / PX), LH: Math.round(E.height / PX), wide: E.width > E.height});
const stepQ = (q, n = 3) => (q <= 0 ? 0 : q >= 1 ? 1 : Math.ceil(q * n) / n);
// a window opening at a (vertical grow in 3 steps) and closing at b
const openAt = (t, a, b, dIn = 0.12, dOut = 0.1) => stepQ(Math.min(prog(t, a, a + dIn), b == null ? 1 : 1 - prog(t, b - dOut, b)));
// a stepped pop: up h px for 4 frames, h/2 for 4 frames, then rest
const hop = (t, at, h = 3) => (t < at ? 0 : t < at + 0.07 ? -h : t < at + 0.14 ? -Math.ceil(h / 2) : 0);
// letters of s typed from at (ticks at 30 Hz)
const typedN = (s, t, at, cps = 30) => (t < at ? 0 : Math.min(String(s).length, Math.floor(Math.floor(t * 30) / 30 * cps - at * cps) + 1));
const typed = (s, t, at, cps = 30) => String(s || '').slice(0, Math.max(0, typedN(s || '', t, at, cps)));
const up = (s) => String(s || '').toUpperCase();
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

// ------------------------------------------------------------------------------------------------ pixel maps
const pixW = (m) => Math.max(...m.map((r) => r.length));
const pixH = (m) => m.length;
// a 1-px outline (4-neighbour) around a fill-only map; grows the map by 1 px on every side
const outline = (fill, c = 'k') => {
  const h = fill.length, w = pixW(fill);
  const at = (x, y) => (y >= 0 && y < h && x >= 0 && x < fill[y].length ? fill[y][x] : '.');
  const out = [];
  for (let y = -1; y <= h; y++) {
    let row = '';
    for (let x = -1; x <= w; x++) {
      const ch = at(x, y);
      if (ch !== '.') row += ch;
      else row += [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const n = at(x + dx, y + dy); return n !== '.' && n !== c; }) ? c : '.';
    }
    out.push(row);
  }
  return out;
};
class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.g = Array.from({length: h}, () => Array(w).fill('.')); }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.g[y][x] = c; return this; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); return this; }
  ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) this.set(x, y, typeof c === 'string' ? c : c(x, y));
    }
    return this;
  }
  rows() { return this.g.map((r) => r.join('')); }
}

// codes: k ink · p plum · r red · o orange · y yellow · l lime · g green · t teal · d deep · b blue · s sky · c cyan · w white · 1/2/3 greys
const POINTER = ['kk......', 'kwk.....', 'kwwk....', 'kwywk...', 'kwyywk..', 'kwyyywk.', 'kwyyyywk', 'kwyyywk.', 'kwyywk..', 'kwywk...', 'kwwk....', 'kwk.....', 'kk......'];
const DOWN_ARROW = ['kkkkkkkkk', 'kyyyyyyyk', '.kyyyyyk.', '..kyyyk..', '...kyk...', '....k....'];
const SPARK_A = ['..y..', '..y..', 'yywyy', '..y..', '..y..'];
const SPARK_B = ['.....', '..w..', '.wyw.', '..w..', '.....'];
const CHECK = outline(['.......gg', '......ggl', '.....ggl.', 'gg..ggl..', 'lgggggl..', '.lgggl...', '..lgl....']);
const HEART = outline(['.rr.rr.', 'rwrrrrr', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...']);
const SCROLL = outline(['.oyyyyyyyo.', 'oywwwwwwwyo', '.y1111111y.', '.ywwwwwwwy.', '.y11111wwy.', '.ywwwwwwwy.', 'oywwwwwwwyo', '.oyyyyyyyo.']);
const KEY = outline(['.yyy..........', 'yo.oy.........', 'y...yyyyyyyyyy', 'yo.oy.....y.yy', '.yyy......y.y.']);
const POTION = outline(['...222...', '...w1w...', '...w.w...', '..ww.ww..', '.wrrrrrw.', 'wrrwrrrrw', 'wrwrrrrrw', 'wrrrrrrpw', 'wrrrrrppw', '.wrrrppw.', '..wwwww..']);
const COIN = (() => {
  const g = new Grid(20, 20);
  g.ell(10, 10, 10, 10, (x, y) => (Math.hypot(x + 0.5 - 10, y + 0.5 - 10) > 8.2 ? 'o' : 'y'));
  g.rect(9, 5, 2, 10, 'o'); g.set(5, 5, 'w'); g.set(6, 4, 'w'); g.set(4, 6, 'w');
  return outline(g.rows());
})();
const STAR = (() => {
  const S = 24, g = new Grid(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x + 0.5 - S / 2, dy = y + 0.5 - S / 2, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    if (r <= (S / 2) * (0.72 + 0.28 * Math.cos(8 * th))) g.set(x, y, dx + dy > 6 ? 'o' : 'y');
  }
  return outline(g.rows());
})();
const CRYSTAL = (() => {
  const g = new Grid(13, 19);
  for (let y = 0; y < 19; y++) for (let x = 0; x < 13; x++) {
    const dx = (x + 0.5 - 6.5) / 6.5, dy = (y + 0.5 - 9.5) / 9.5;
    if (Math.abs(dx) + Math.abs(dy) <= 1) g.set(x, y, dy < -0.35 && dx < 0.2 ? 'w' : dx < 0 ? 'c' : dy > 0.3 ? 'b' : 's');
  }
  return outline(g.rows());
})();
const MEDAL = (() => {
  const g = new Grid(26, 34);
  for (let r = 18; r < 34; r++) {
    const k = r - 18;
    g.rect(5 + Math.floor(k / 3), r, 6, 1, k > 13 && k % 2 ? '.' : 'r');
    g.rect(15 - Math.floor(k / 3), r, 6, 1, k > 13 && k % 2 ? '.' : 'p');
  }
  g.ell(13, 12, 12, 12, (x, y) => (Math.hypot(x + 0.5 - 13, y + 0.5 - 12) > 9.6 ? 'o' : 'y'));
  g.set(8, 5, 'w'); g.set(7, 6, 'w');
  return outline(g.rows());
})();
const BOOK = (() => {
  const g = new Grid(22, 16);
  g.rect(0, 0, 22, 14, 'b'); g.rect(0, 0, 3, 14, 'd'); g.rect(3, 13, 19, 3, 'w'); g.rect(3, 15, 19, 1, '1');
  g.rect(7, 3, 11, 1, 'y'); g.rect(7, 6, 11, 4, 's'); g.rect(8, 7, 9, 2, 'c'); g.rect(7, 11, 11, 1, 'y');
  return outline(g.rows());
})();
// the building stops of the map: one brick, a wall, a house, a castle
const BRICK = (() => {
  const g = new Grid(12, 7);
  g.rect(0, 0, 12, 7, 'o'); g.rect(0, 0, 12, 1, 'y'); g.rect(0, 6, 12, 1, 'r'); g.set(1, 1, 'y'); g.set(2, 1, 'y');
  return outline(g.rows());
})();
const WALL = (() => {
  const g = new Grid(24, 16);
  for (let r = 0; r < 4; r++) {
    const y = r * 4;
    g.rect(0, y, 24, 3, 'o'); g.rect(0, y, 24, 1, 'y'); g.rect(0, y + 3, 24, 1, '1');
    for (let x = r % 2 ? 4 : 0; x < 24; x += 8) g.rect(x, y, 1, 3, '1');
  }
  return outline(g.rows());
})();
const HOUSE = (() => {
  const g = new Grid(26, 24);
  g.rect(18, 1, 3, 6, '2'); g.rect(18, 1, 3, 1, '1');
  for (let y = 0; y < 10; y++) {
    const x0 = Math.max(0, 12 - y - 1), x1 = Math.min(25, 13 + y + 1);
    g.rect(x0, y, x1 - x0 + 1, 1, y === 9 ? 'p' : 'r');
    g.set(x0, y, 'o');
  }
  g.rect(2, 10, 22, 14, 'w'); g.rect(20, 10, 4, 14, '1');
  g.rect(11, 15, 5, 9, 'p'); g.set(14, 19, 'y');
  for (const wx of [4, 18]) { g.rect(wx, 13, 5, 5, 'c'); g.rect(wx + 2, 13, 1, 5, 's'); g.rect(wx, 15, 5, 1, 's'); }
  return outline(g.rows());
})();
const CASTLE = (() => {
  const g = new Grid(36, 36);
  for (const x0 of [0, 28]) {
    g.rect(x0, 8, 8, 28, '1'); g.rect(x0 + 6, 8, 2, 28, '2');
    for (const bx of [0, 3, 6]) g.rect(x0 + bx, 6, 2, 2, '1');
    g.rect(x0 + 3, 12, 2, 5, 'k');
    g.rect(x0 + 3, 0, 1, 6, '2'); g.rect(x0 + 4, 0, 3, 2, 'r'); g.rect(x0 + 4, 2, 2, 1, 'r');
  }
  g.rect(8, 14, 20, 22, '1'); g.rect(8, 14, 20, 1, 'w');
  for (let x = 8; x < 28; x += 4) g.rect(x, 12, 2, 2, '1');
  for (let y = 18; y < 34; y += 4) for (let x = 9 + ((y / 4) % 2) * 3; x < 27; x += 6) g.rect(x, y, 3, 1, '2');
  g.rect(14, 24, 8, 12, 'p'); g.rect(15, 23, 6, 1, 'p'); g.rect(16, 22, 4, 1, 'p'); g.rect(17, 26, 2, 10, 'k');
  return outline(g.rows());
})();
const HERO_TOP = ['....rrrrr.....', '...rrrrrrr....', '..rrrrrrrrrrr.', '..ppyyyyyy....', '..pyyyyyky....', '..pyyyyyky....', '..oyyyyyyy....',
  '...oyyyyo.....', '....oyy.......', '.obbbbbbbb....', 'oobbbbbbbbb...', 'oobdbbbbbby...', '.ydbbbbbbby...', '..dddddddd....'];
const HERO_A = outline([...HERO_TOP, '..ddd..ddd....', '..ddd..ddd....', '..ddd..ddd....', '.www...www....', '.www...www....']);
const HERO_B = outline([...HERO_TOP, '..ddd...ddd...', '.ddd.....ddd..', '.dd.......dd..', 'www.......www.', '..............']);
const HERO_CHEER = outline(['y...rrrrr...y.', 'y..rrrrrrr..y.', 'yyrrrrrrrrrry.', '.yppyyyyyyy...', '..pyykyykyy...', '..pyyyyyyyy...', '..oyyykkyyy...',
  '...oyyyyo.....', '....oyy.......', '.obbbbbbbb....', 'oobbbbbbbb....', 'oobdbbbbbb....', '.odbbbbbbb....', '..dddddddd....', '..ddd..ddd....',
  '..ddd..ddd....', '..ddd..ddd....', '.www...www....', '.www...www....']);
const TREE = (() => {
  const g = new Grid(20, 26);
  g.rect(8, 16, 4, 10, 'p'); g.rect(8, 16, 1, 10, 'r');
  g.ell(10, 9, 9.6, 9, (x, y) => (x + y < 12 ? 'l' : x + y > 22 ? 't' : 'g'));
  return outline(g.rows());
})();
export const ICONS = {coin: COIN, star: STAR, heart: HEART, crystal: CRYSTAL, gem: CRYSTAL, medal: MEDAL, scroll: SCROLL, book: BOOK, check: CHECK,
  key: KEY, potion: POTION, brick: BRICK, wall: WALL, house: HOUSE, castle: CASTLE, hero: HERO_A};
const iconOf = (n) => ICONS[String(n || '').toLowerCase()] || null;

const runCache = new WeakMap();
const runsOf = (map) => {
  const hit = runCache.get(map);
  if (hit) return hit;
  const out = [];
  map.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') { x++; continue; }
      let e = x + 1;
      while (e < row.length && row[e] === ch) e++;
      out.push({x, y, w: e - x, ch});
      x = e;
    }
  });
  runCache.set(map, out);
  return out;
};
// a pixel sprite; tint paints every pixel one colour (a hit flash / silhouette)
const Spr = ({m, x, y, s = 1, flip = false, tint}) => {
  const W = pixW(m);
  return (
    <g transform={`translate(${sn(x)} ${sn(y)}) scale(${s})`}>
      {runsOf(m).map((r, i) => <rect key={i} x={flip ? W - r.x - r.w : r.x} y={r.y} width={r.w} height={1} fill={tint ?? CH[r.ch] ?? P.ink} />)}
    </g>
  );
};
const Sparkle = ({x, y, t, at, dur = 0.5}) => (t < at || t > at + dur ? null : <Spr m={step(t - at, 8) % 2 ? SPARK_B : SPARK_A} x={x} y={y} />);

// ------------------------------------------------------------------------------------------------ svg root, dither, text, windows
const Pid = createContext('mx');
const fillD = (id, k, n = 50) => `url(#${id}-d${n}-${k})`;
const Defs = ({id}) => (
  <defs>
    {Object.keys(P).map((k) => (
      <React.Fragment key={k}>
        <pattern id={`${id}-d50-${k}`} width={2} height={2} patternUnits="userSpaceOnUse">
          <rect x={0} y={0} width={1} height={1} fill={P[k]} />
          <rect x={1} y={1} width={1} height={1} fill={P[k]} />
        </pattern>
        <pattern id={`${id}-d25-${k}`} width={2} height={2} patternUnits="userSpaceOnUse">
          <rect x={0} y={0} width={1} height={1} fill={P[k]} />
        </pattern>
      </React.Fragment>
    ))}
  </defs>
);
// one svg over the whole canvas, viewBox = the logical grid, crisp edges; `id` keeps its dither patterns apart
const PxSvg = ({E, id, children, style}) => {
  const {LW, LH} = lg(E);
  return (
    <svg width={E.width} height={E.height} viewBox={`0 0 ${LW} ${LH}`} shapeRendering="crispEdges"
      style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', ...style}}>
      <Defs id={id} />
      <Pid.Provider value={id}>{children}</Pid.Provider>
    </svg>
  );
};

const OFF8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
// pixel text; (x, y) = top-left of the cap box. ol = a 1-px outline, sh = a 1-px drop shadow
const Tx = ({x, y, s = 8, c = P.white, a = 'start', f = HEAD, sh, ol, w = 400, children}) => {
  const base = {fontFamily: f, fontSize: s, textAnchor: a, fontWeight: w};
  const yb = sn(y) + (f === TEXT ? Math.round(s * 0.78) : s), xx = sn(x);
  const d = s >= 16 ? 2 : 1;
  return (
    <g>
      {ol ? OFF8.map(([dx, dy], i) => <text key={i} x={xx + dx} y={yb + dy} fill={ol} {...base}>{children}</text>) : null}
      {sh ? <text x={xx + d} y={yb + d} fill={sh} {...base}>{children}</text> : null}
      <text x={xx} y={yb} fill={c} {...base}>{children}</text>
    </g>
  );
};
// width of a line in logical px (Press Start 2P is 1 em per glyph)
const txW = (s, size, f = HEAD) => (f === HEAD ? String(s).length * size : textMetrics(String(s), f, 600, size).w);
// wrap a text into lines of at most maxW logical px
const wrap = (text, size, maxW, f = TEXT) => {
  const words = String(text || '').split(/\s+/).filter(Boolean), out = [];
  let cur = '';
  for (const w of words) {
    const nx = cur ? cur + ' ' + w : w;
    if (cur && txW(nx, size, f) > maxW) { out.push(cur); cur = w; } else cur = nx;
  }
  if (cur) out.push(cur);
  return out;
};
// fit a title: Press Start 16 when it is short, else Pixelify 16 on up to 2 lines
const fitTitle = (text, maxW) => {
  const T = up(text);
  if (txW(T, 16) <= maxW) return {f: HEAD, s: 16, lines: [T], lh: 20};
  if (txW(T, 8) <= maxW && T.length <= 26) return {f: HEAD, s: 8, lines: [T], lh: 12};
  const lines = wrap(text, 16, maxW).slice(0, 2);
  return {f: TEXT, s: 16, lines, lh: 18};
};

const TONE = {
  blue: [P.blue, P.deep, 'deep', P.sky],
  dark: [P.g3, P.ink, 'ink', P.g2],
  red: [P.red, P.plum, 'plum', P.orange],
  teal: [P.teal, P.deep, 'deep', P.green],
  gold: [P.yellow, P.orange, 'orange', P.white],
};
// an RPG window: ink outline with notched corners, light rim, two-tone dithered fill. open 0..1 grows it from its middle line
const Win = ({x, y, w, h, open = 1, tone = 'blue', rim = P.white, shadow = true, children}) => {
  const id = useContext(Pid);
  const q = clamp(open);
  if (q <= 0) return null;
  x = sn(x); y = sn(y); w = sn(w); h = sn(h);
  const hh = q >= 1 ? h : Math.max(6, 2 * Math.round((h * q) / 2));
  const yy = y + Math.round((h - hh) / 2);
  const [top, bot, dk, bevel] = TONE[tone] || TONE.blue;
  const band = Math.max(1, Math.round((hh - 6) * 0.42));
  const rest = hh - 6 - band - 4;
  return (
    <g>
      {shadow ? <rect x={x + 2} y={yy + 2} width={w} height={hh} fill={fillD(id, 'ink')} /> : null}
      <rect x={x + 1} y={yy} width={w - 2} height={hh} fill={P.ink} />
      <rect x={x} y={yy + 1} width={w} height={hh - 2} fill={P.ink} />
      <rect x={x + 2} y={yy + 1} width={w - 4} height={hh - 2} fill={rim} />
      <rect x={x + 1} y={yy + 2} width={w - 2} height={hh - 4} fill={rim} />
      <rect x={x + 2} y={yy + 2} width={w - 4} height={hh - 4} fill={P.ink} />
      <rect x={x + 3} y={yy + 3} width={w - 6} height={hh - 6} fill={top} />
      {hh > 14 ? <rect x={x + 3} y={yy + 3 + band} width={w - 6} height={Math.min(4, hh - 6 - band)} fill={fillD(id, dk)} /> : null}
      {rest > 0 ? <rect x={x + 3} y={yy + 7 + band} width={w - 6} height={rest} fill={bot} /> : null}
      {hh > 10 ? <rect x={x + 3} y={yy + 3} width={w - 6} height={1} fill={bevel} /> : null}
      {q >= 1 ? children : null}
    </g>
  );
};
const Bar = ({x, y, w, h, q, c, back = P.g3, hi}) => {
  const fw = sn(w * clamp(q));
  return (
    <g>
      <rect x={x - 1} y={y - 1} width={w + 2} height={h + 2} fill={P.ink} />
      <rect x={x} y={y} width={w} height={h} fill={back} />
      {fw > 0 ? <rect x={x} y={y} width={fw} height={h} fill={c} /> : null}
      {fw > 0 && hi ? <rect x={x} y={y} width={fw} height={1} fill={hi} /> : null}
    </g>
  );
};
const Cells = ({x, y, n, cw, h, color}) => (
  <g>
    <rect x={x - 1} y={y - 1} width={n * (cw + 1) + 1} height={h + 2} fill={P.ink} />
    {Array.from({length: n}).map((_, i) => <rect key={i} x={x + i * (cw + 1)} y={y} width={cw} height={h} fill={color(i)} />)}
  </g>
);

// ------------------------------------------------------------------------------------------------ backgrounds (full pages)
const MenuBg = ({E, t}) => {
  const id = useContext(Pid), {LW, LH} = lg(E);
  const o = step(t, 6) % 8;
  return (
    <g>
      <defs>
        <pattern id={`${id}-dots`} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform={`translate(${o} ${o})`}>
          <rect x={0} y={0} width={1} height={1} fill={P.deep} />
          <rect x={4} y={4} width={1} height={1} fill={P.g3} />
        </pattern>
      </defs>
      <rect x={0} y={0} width={LW} height={LH} fill={P.ink} />
      <rect x={0} y={0} width={LW} height={LH} fill={`url(#${id}-dots)`} />
      <rect x={0} y={0} width={LW} height={22} fill={fillD(id, 'deep', 25)} />
      <rect x={0} y={LH - 44} width={LW} height={44} fill={fillD(id, 'deep', 25)} />
    </g>
  );
};
const RaysBg = ({E, t, cx, cy}) => {
  const id = useContext(Pid), {LW, LH} = lg(E);
  const rot = step(t, 2) * 2;
  return (
    <g>
      <rect x={0} y={0} width={LW} height={LH} fill={P.deep} />
      {Array.from({length: 12}).map((_, i) => {
        const a0 = ((i * 30 + rot) * Math.PI) / 180, a1 = ((i * 30 + 15 + rot) * Math.PI) / 180, R = 700;
        return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} ${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R}`} fill={P.blue} />;
      })}
      <rect x={0} y={0} width={LW} height={LH} fill={fillD(id, 'ink', 25)} />
    </g>
  );
};
// a world-map field: grass with a dithered texture, trees round the edge
const FieldBg = ({E}) => {
  const id = useContext(Pid), {LW, LH} = lg(E);
  const trees = [[6, 0.16], [LW - 30, 0.2], [4, 0.52], [LW - 26, 0.6], [10, 0.86], [LW - 34, 0.9]];
  return (
    <g>
      <rect x={0} y={0} width={LW} height={LH} fill={P.green} />
      <rect x={0} y={0} width={LW} height={LH} fill={fillD(id, 'teal', 25)} opacity={0.55} />
      {Array.from({length: 40}).map((_, i) => {
        const x = (i * 53) % (LW - 8) + 4, y = (i * 97) % (LH - 20) + 10;
        return <rect key={i} x={x} y={y} width={3} height={1} fill={P.lime} />;
      })}
      {trees.map(([x, fy], i) => <Spr key={i} m={TREE} x={x} y={sn(LH * fy)} />)}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ captions: the dialog box
// The page types into an RPG dialog box low on the frame (fixed, like a game): every word's letters type in from its
// own start, key words gold; when the page is fully said a ▼ blinks. The box opens after a pause and closes before one.
// style.captions: size (56, screen px), boxY (0.69 of the height, the box top), name (an optional name tag), key (gold).
const capCanvas = (E) => (E.captions && E.captions.y) || E.height * 0.8;
const MisiCaption = ({E, t, page, pi, S, size, fadeOut}) => {
  const {LW, LH, wide} = lg(E);
  const fs = size || 56, lh = Math.round(fs * 1.24);
  const bx = wide ? 60 : 10, bw = LW - 2 * bx;
  const padX = 9 * PX, padY = 9 * PX;
  const maxW = bw * PX - 2 * padX - 40;
  const words = page.words;
  const gap = fs * 0.3;
  const lines = [];
  let cur = [], cw = 0;
  words.forEach((w) => {
    const ww = textMetrics(w.text, TEXT, 600, fs).w;
    if (cur.length && cw + gap + ww > maxW) { lines.push(cur); cur = []; cw = 0; }
    cur.push(w); cw += (cw ? gap : 0) + ww;
  });
  if (cur.length) lines.push(cur);
  const nL = Math.max(2, Math.min(3, lines.length));
  const bh = Math.ceil((nL * lh + 2 * padY) / PX);
  const by = sn(LH * (S.boxY ?? 0.69));
  const pages = (E.captions && E.captions.pages) || [];
  const prev = pages[pi - 1];
  const after = prev ? page.start - prev.end : 9;
  const qIn = after > 0.12 ? stepQ(prog(t, page.start - 0.12, page.start)) : 1;
  const q = Math.min(qIn, stepQ(fadeOut));
  if (q <= 0) return null;
  const last = words[words.length - 1];
  const done = last && t >= last.end;
  const name = S.name ? up(S.name) : '';
  const nw = name.length * 8 + 14;
  const key = S.key || P.yellow;
  const y0 = capCanvas(E);
  return (
    <div style={{position: 'absolute', left: 0, top: -y0, width: E.width, height: E.height, pointerEvents: 'none'}}>
      <PxSvg E={E} id="mcap">
        <Win x={bx} y={by} w={bw} h={bh} open={q} tone="blue">
          {done && step(t - last.end, 4) % 2 === 0 ? <Spr m={DOWN_ARROW} x={bx + bw - 18} y={by + bh - 12 + (step(t, 8) % 2)} /> : null}
        </Win>
        {name && q >= 1 ? (
          <Win x={bx + 6} y={by - 11} w={nw} h={17} tone="red" shadow={false}>
            <Tx x={bx + 6 + nw / 2} y={by - 6} a="middle" c={P.yellow}>{name}</Tx>
          </Win>
        ) : null}
      </PxSvg>
      {q >= 1 ? (
        <div style={{position: 'absolute', left: bx * PX + padX, top: by * PX + padY, width: maxW, fontFamily: TEXT, fontWeight: 600, fontSize: fs,
          lineHeight: `${lh}px`, color: S.text || P.white, textShadow: `4px 4px 0 ${P.ink}`, letterSpacing: 1}}>
          {lines.slice(0, 3).map((ln, li) => (
            <div key={li} style={{whiteSpace: 'nowrap', height: lh}}>
              {ln.map((w, k) => {
                const s = w.text;
                const cps = Math.max(24, s.length / Math.max(0.12, (w.end - w.start) * 0.8));
                const n = typedN(s, t, w.start - 0.02, cps);
                const vis = s.slice(0, Math.max(0, n));
                return (
                  <span key={k} style={{color: w.emph ? key : undefined}}>
                    {vis}<span style={{color: 'transparent', textShadow: 'none'}}>{s.slice(vis.length)}</span>{k < ln.length - 1 ? ' ' : ''}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer: the HUD
// LV / HP / XP top-left over the talking head. XP gains one cell per key word (the planner's emphasis); a LevelUp fills
// the bar, flashes it and raises the LV. Hidden under a full page and the end card. style.hud: false | {lv (start), cells}.
const FULL = new Set(['PixelPage', 'EndCard']);
const Hud = ({E, t}) => {
  const H0 = E.style.hud;
  if (H0 === false) return null;
  const ovs = E.overlays || [];
  if (ovs.some((o) => FULL.has(o.type) && t >= o.start && t <= num(o.end, o.start + 3))) return null;
  const {LW, LH, wide} = lg(E);
  const x = wide ? 14 : 8, y = wide ? 12 : sn(LH * 0.085), w = 108, h = 30;
  const q = stepQ(prog(t, 0.1, 0.22));
  if (q <= 0) return null;
  const cells = (H0 && H0.cells) || 5;
  const ups = ovs.filter((o) => o.type === 'LevelUp').map((o) => num(o.at, o.start)).sort((a, b) => a - b);
  const keys = ((E.captions && E.captions.pages) || []).flatMap((p) => p.words.filter((w) => w.emph).map((w) => w.start));
  const past = ups.filter((u) => u <= t);
  const lastUp = past.length ? past[past.length - 1] : -1;
  const nextUp = ups.find((u) => u > t);
  let lv = ((H0 && H0.lv) || 1) + past.length;
  const lvExplicit = ovs.filter((o) => o.type === 'LevelUp' && num(o.at, o.start) <= t && typeof o.lv === 'number');
  if (lvExplicit.length) lv = lvExplicit[lvExplicit.length - 1].lv;
  let xp = Math.min(cells, keys.filter((k) => k > lastUp && k <= t).length);
  const filling = nextUp != null && t >= nextUp - 0.3;
  if (filling) xp = cells;
  const blink = filling && step(t, 8) % 2;
  const lastKey = keys.filter((k) => k <= t).pop();
  const lvHop = lastUp >= 0 ? hop(t, lastUp, 3) : 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <PxSvg E={E} id="mhud">
        <Win x={x} y={y} w={w} h={h} open={q} tone="blue">
          <Tx x={x + 7} y={y + 6} c={P.white} sh={P.ink}>LV</Tx>
          <g transform={`translate(0 ${lvHop})`}><Tx x={x + 7} y={y + 17} c={P.yellow} sh={P.ink}>{String(lv)}</Tx></g>
          <Tx x={x + 40} y={y + 6} c={P.white} sh={P.ink}>HP</Tx>
          <Bar x={x + 62} y={y + 7} w={39} h={5} q={1} c={P.lime} hi={P.white} />
          <Tx x={x + 40} y={y + 17} c={P.white} sh={P.ink}>XP</Tx>
          <g transform={`translate(0 ${lastKey != null && lastKey > lastUp ? hop(t, lastKey, 1) : 0})`}>
            <Cells x={x + 62} y={y + 18} n={cells} cw={7} h={5} color={(i) => (i < xp ? (blink ? P.yellow : P.sky) : P.g3)} />
          </g>
        </Win>
        {lastUp >= 0 ? <Sparkle x={x + 22} y={y + 12} t={t} at={lastUp} dur={0.5} /> : null}
      </PxSvg>
    </AbsoluteFill>
  );
};
// a light navy vignette under the UI (the windows read better on it); dropped for "colour": "original"
const Vignette = ({E}) => (E.settings?.colour === 'original' ? null
  : <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 70% at 50% 40%, rgba(23,26,48,0) 55%, rgba(23,26,48,0.34) 100%)'}} />);

// ------------------------------------------------------------------------------------------------ QuestCard
export const QuestCard = ({E, t, o}) => {
  const {LW, LH, wide} = lg(E);
  const items = (o.items || []).filter((it) => it && it.text).slice(0, 5);
  const x = wide ? sn(LW * 0.55) : 12, w = wide ? sn(LW * 0.4) : LW - 24;
  const rowH = 17, head = 22;
  const h = head + items.length * rowH + 7;
  const boxTop = sn(LH * ((E.style.captions && E.style.captions.boxY) ?? 0.69));
  const y = o.y != null ? sn(LH * o.y) : Math.min(sn(LH * 0.5), boxTop - 8 - h);
  const q = openAt(t, o.start, num(o.end, o.start + 4));
  if (q <= 0) return null;
  const ta = num(o.titleAt, o.start + 0.1);
  const title = o.title ? String(o.title) : '';
  const ca = typeof o.clearAt === 'number' ? o.clearAt : null;
  const bw = 12 * 16 + 20, bxx = x + (w - bw) / 2, byy = y + sn(h / 2) - 14;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <PxSvg E={E} id={`mq${sn(o.start * 100)}`}>
        <Win x={x} y={y} w={w} h={h} open={q} tone="blue">
          <Spr m={SCROLL} x={x + 7} y={y + 6} />
          <Tx x={x + 23} y={y + 8} c={P.yellow} sh={P.ink}>QUEST</Tx>
          {title ? <Tx x={x + 68} y={y + 5} f={TEXT} s={14} w={600} c={P.white} sh={P.ink}>{typed(title, t, ta)}</Tx> : null}
          <rect x={x + 6} y={y + head - 3} width={w - 12} height={1} fill={P.sky} />
          {items.map((it, i) => {
            const yy = y + head + i * rowH;
            const a = num(it.at, o.start + 0.3 + i * 0.5);
            if (t < a) return null;
            const d = typeof it.doneAt === 'number' && t >= it.doneAt;
            return (
              <g key={i}>
                <rect x={x + 8} y={yy + 3} width={9} height={9} fill={P.ink} />
                <rect x={x + 9} y={yy + 4} width={7} height={7} fill={d ? P.ink : P.deep} />
                {d ? <g transform={`translate(0 ${hop(t, it.doneAt, 2)})`}><Spr m={CHECK} x={x + 7} y={yy + 1} /></g> : null}
                <Tx x={x + 23} y={yy + 1} f={TEXT} s={14} w={600} c={d ? P.g1 : P.white} sh={P.ink}>{typed(it.text, t, a)}</Tx>
                {d ? <Sparkle x={x + 14} y={yy - 2} t={t} at={it.doneAt} dur={0.4} /> : null}
              </g>
            );
          })}
        </Win>
        {ca != null && t >= ca && q >= 1 ? (
          <g transform={`translate(0 ${hop(t, ca, 4)})`}>
            <Win x={bxx} y={byy} w={bw} h={28} tone="red">
              <Tx x={bxx + bw / 2} y={byy + 6} s={16} a="middle" c={P.yellow} ol={P.ink} sh={P.plum}>QUEST CLEAR</Tx>
            </Win>
            <Sparkle x={bxx - 4} y={byy - 4} t={t} at={ca} dur={0.6} />
            <Sparkle x={bxx + bw - 2} y={byy + 22} t={t} at={ca + 0.12} dur={0.6} />
          </g>
        ) : null}
      </PxSvg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ LevelUp
export const LevelUp = ({E, t, o}) => {
  const {LW, LH} = lg(E);
  const a = num(o.at, o.start + 0.05), b = num(o.end, a + 1.8);
  const q = openAt(t, a, b);
  if (q <= 0) return null;
  const line = o.text ? String(o.text) : (typeof o.lv === 'number' ? `LV ${o.lv - 1} > ${o.lv}` : '');
  const w = LW - 40, x = 20, y = sn(LH * (o.y ?? 0.5));
  const two = !!line;
  const h = two ? 48 : 30;
  const ray = prog(t, a, a + 0.36);
  const cx = x + w / 2, cy = y + h / 2;
  const lf = line ? (txW(up(line), 8) <= w - 20 ? {f: HEAD, s: 8} : {f: TEXT, s: 14}) : null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <PxSvg E={E} id={`ml${sn(a * 100)}`}>
        {ray > 0 && ray < 1 ? Array.from({length: 8}).map((_, i) => {
          const ang = (i * Math.PI) / 4, r0 = 20 + stepQ(ray, 4) * 70, r1 = r0 + 14;
          const x0 = sn(cx + Math.cos(ang) * r0), y0 = sn(cy + Math.sin(ang) * r0 * 0.6), x1 = sn(cx + Math.cos(ang) * r1), y1 = sn(cy + Math.sin(ang) * r1 * 0.6);
          return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={P.yellow} strokeWidth={2} />;
        }) : null}
        <g transform={`translate(0 ${hop(t, a, 4)})`}>
          <Win x={x} y={y} w={w} h={h} open={q} tone="gold">
            <Tx x={cx} y={y + 7} s={16} a="middle" c={P.white} ol={P.ink} sh={P.plum}>LEVEL UP!</Tx>
            {line ? <Tx x={cx} y={y + 29} s={lf.s} f={lf.f} w={600} a="middle" c={P.plum}>{lf.f === HEAD ? up(typed(line, t, a + 0.25)) : typed(line, t, a + 0.25)}</Tx> : null}
          </Win>
        </g>
        <Sparkle x={x - 2} y={y - 6} t={t} at={a + 0.05} dur={0.6} />
        <Sparkle x={x + w - 4} y={y - 4} t={t} at={a + 0.18} dur={0.6} />
        <Sparkle x={x + 12} y={y + h + 2} t={t} at={a + 0.3} dur={0.6} />
        <Sparkle x={x + w - 16} y={y + h + 1} t={t} at={a + 0.1} dur={0.6} />
      </PxSvg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ ItemGet
export const ItemGet = ({E, t, o}) => {
  const {LW, LH, wide} = lg(E);
  const a = num(o.at, o.start + 0.05), b = num(o.end, a + 1.6);
  if (t < a || t > b) return null;
  const m = iconOf(o.icon) || COIN;
  const s = Math.max(2, Math.min(3, Math.floor(48 / Math.max(pixW(m), pixH(m)))));
  const iw = pixW(m) * s, ih = pixH(m) * s;
  const f = faceOnCanvas(E, t) || {x: E.width / 2, y: E.height * 0.32, h: 420};
  const hudBottom = wide ? 46 : sn(LH * 0.085) + 34;
  // over the head when there is room under the HUD, else beside the head at eye level; the name sits above the item
  let ix = sn(f.x / PX - iw / 2), iy = sn((f.y - f.h * 0.62) / PX) - ih - 6;
  if (iy - 24 < hudBottom) { ix = sn(f.x / PX + f.h / PX * 0.5 + 6); iy = sn(f.y / PX) - ih - 4; }
  ix = clamp(ix, 6, LW - iw - 6);
  const rise = stepQ(prog(t, a, a + 0.2), 4);
  const dy = sn((1 - rise) * 12);
  const close = stepQ(prog(t, b - 0.12, b));
  if (close >= 1) return null;
  const label = up(o.item || '');
  const lf = label.length > 10 ? {f: TEXT, s: 13} : {f: HEAD, s: 8};
  const lw = Math.max(sn(txW(label, lf.s, lf.f)) + 14, 30);
  const lx = clamp(sn(ix + iw - lw), 6, LW - lw - 6), ly = iy - 24;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <PxSvg E={E} id={`mi${sn(a * 100)}`}>
        <g transform={`translate(0 ${dy + (step(t - a, 3) % 2 && t > a + 0.3 ? -1 : 0)})`} opacity={1 - close}>
          <Spr m={m} x={ix} y={iy} s={s} />
        </g>
        <Sparkle x={ix - 6} y={iy - 2} t={t} at={a + 0.15} dur={0.5} />
        <Sparkle x={ix + iw + 1} y={iy + 6} t={t} at={a + 0.3} dur={0.5} />
        {label && t >= a + 0.15 ? (
          <Win x={lx} y={ly} w={lw} h={18} open={stepQ(prog(t, a + 0.15, a + 0.27)) * (1 - close)} tone="red" shadow={false}>
            <Tx x={lx + lw / 2} y={ly + (lf.f === HEAD ? 5 : 3)} s={lf.s} f={lf.f} w={600} a="middle" c={P.yellow}>{label}</Tx>
          </Win>
        ) : null}
      </PxSvg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ PixelPage
const TitleMode = ({E, t, o}) => {
  const {LW, LH} = lg(E);
  const m = iconOf(o.icon);
  const ia = num(o.iconAt, o.start + 0.15), ta = num(o.titleAt, o.start + 0.3), sa = num(o.subAt, ta + 0.5);
  const s = m ? Math.max(2, Math.min(5, Math.floor(96 / Math.max(pixW(m), pixH(m))))) : 1;
  const iw = m ? pixW(m) * s : 0, ih = m ? pixH(m) * s : 0;
  const icy = sn(LH * 0.34);
  const ft = fitTitle(o.title || '', LW - 44);
  const bh = ft.lines.length * ft.lh + 14, by = sn(LH * 0.52), bx = 16, bw = LW - 32;
  const sub = o.sub ? wrap(o.sub, 14, LW - 40).slice(0, 2) : [];
  return (
    <>
      <RaysBg E={E} t={t} cx={LW / 2} cy={icy} />
      {o.kicker ? (
        <Win x={LW / 2 - (txW(up(o.kicker), 8) + 16) / 2} y={sn(LH * 0.13)} w={txW(up(o.kicker), 8) + 16} h={18} tone="red" open={stepQ(prog(t, o.start + 0.05, o.start + 0.17))}>
          <Tx x={LW / 2} y={sn(LH * 0.13) + 5} a="middle" c={P.yellow}>{up(o.kicker)}</Tx>
        </Win>
      ) : null}
      {m && t >= ia ? (
        <g transform={`translate(0 ${hop(t, ia, 6) + (step(t, 2) % 2)})`}>
          <Spr m={m} x={LW / 2 - iw / 2} y={icy - ih / 2} s={s} />
        </g>
      ) : null}
      {m ? <><Sparkle x={LW / 2 - iw / 2 - 8} y={icy - ih / 2} t={t} at={ia + 0.1} dur={0.6} /><Sparkle x={LW / 2 + iw / 2 + 2} y={icy + ih / 2 - 8} t={t} at={ia + 0.25} dur={0.6} /></> : null}
      <Win x={bx} y={by} w={bw} h={bh} tone="blue" open={stepQ(prog(t, ta - 0.06, ta + 0.06))}>
        {ft.lines.map((l, i) => <Tx key={i} x={LW / 2} y={by + 7 + i * ft.lh} s={ft.s} f={ft.f} w={600} a="middle" c={P.white} ol={P.ink} sh={P.deep}>{typed(l, t, ta + i * 0.2, 40)}</Tx>)}
      </Win>
      {sub.map((l, i) => <Tx key={i} x={LW / 2} y={by + bh + 10 + i * 17} s={14} f={TEXT} w={600} a="middle" c={P.yellow} ol={P.ink}>{typed(l, t, sa + i * 0.3)}</Tx>)}
    </>
  );
};

const ChoiceMode = ({E, t, o}) => {
  const {LW, LH} = lg(E);
  const ta = num(o.titleAt, o.start + 0.1);
  const tl = wrap(o.title || '', 16, LW - 48).slice(0, 2);
  const qy = sn(LH * 0.16), qh = tl.length * 19 + 14;
  const opts = (o.options || []).filter((x) => x && x.text).slice(0, 5);
  const rowH = 26, ox = 22, ow = LW - 44, oy = qy + qh + 12, oh = opts.length * rowH + 12;
  const at = (x, i) => num(x.at, ta + 0.4 + i * 0.35);
  const picks = opts.map((x, i) => ({i, at: typeof x.pickAt === 'number' ? x.pickAt : null})).filter((p) => p.at != null).sort((a, b) => a.at - b.at);
  // the pointer: on the first option, then it steps to each pick 0.24 s before it is picked (one row per 0.08 s)
  let cur = 0, from = 0;
  for (const p of picks) {
    const go = p.at - 0.24;
    if (t >= go) {
      const k = Math.min(Math.abs(p.i - from), Math.floor((t - go) / 0.08));
      cur = from + Math.sign(p.i - from) * k;
      if (t >= p.at) { from = p.i; cur = p.i; }
    }
  }
  const ra = num(o.resultAt, null);
  const rt = o.result ? String(o.result) : '';
  const rf = rt ? fitTitle(rt, LW - 52) : null;
  const ry = oy + oh + 14, rh = rf ? rf.lines.length * rf.lh + 14 : 0;
  // the hero under the menu: thinks ("?" blinks at 2 Hz) until the first pick, hops on each pick, cheers after the last
  const lastPick = picks.length ? picks[picks.length - 1].at : null;
  const cheer = lastPick != null && t >= lastPick + 0.15;
  const hs = 4, hx = sn(LW / 2 - 7 * hs), hy = sn(LH * 0.83) - 21 * hs;
  const hhop = picks.reduce((acc, p) => acc + hop(t, p.at, 4), 0);
  const thinking = !picks.length || t < picks[0].at;
  const open0 = stepQ(prog(t, o.start + 0.08, o.start + 0.2));
  return (
    <>
      <MenuBg E={E} t={t} />
      <Win x={16} y={qy} w={LW - 32} h={qh} tone="dark" open={stepQ(prog(t, o.start + 0.02, o.start + 0.14))}>
        {tl.map((l, i) => <Tx key={i} x={28} y={qy + 7 + i * 19} s={16} f={TEXT} w={600} c={P.white} sh={P.ink}>{typed(l, t, ta + i * 0.4)}</Tx>)}
      </Win>
      {opts.length ? (
        <Win x={ox} y={oy} w={ow} h={oh} tone="blue" open={open0}>
          {opts.map((x, i) => {
            const yy = oy + 7 + i * rowH;
            const pk = typeof x.pickAt === 'number' && t >= x.pickAt;
            const flash = pk && t < x.pickAt + 0.5 && step(t - x.pickAt, 8) % 2 === 0;
            if (t < at(x, i)) {  // an empty slot: a dashed line as long as the option, filled when it is spoken
              const n = Math.max(3, Math.min(14, Math.round(String(x.text).length * 0.8)));
              return <g key={i}>{Array.from({length: n}, (_, k) => <rect key={k} x={ox + 26 + k * 10} y={yy + 9} width={6} height={2} fill={P.sky} />)}</g>;
            }
            return (
              <g key={i}>
                {flash ? <rect x={ox + 4} y={yy - 2} width={ow - 8} height={rowH - 4} fill={P.sky} /> : null}
                <Tx x={ox + 26} y={yy + 2} s={17} f={TEXT} w={600} c={pk ? P.yellow : P.white} sh={P.ink}>{typed(x.text, t, at(x, i))}</Tx>
                {pk ? <g transform={`translate(0 ${hop(t, x.pickAt, 3)})`}><Spr m={CHECK} x={ox + ow - 24} y={yy + 3} /></g> : null}
              </g>
            );
          })}
          <Spr m={POINTER} x={ox + 8 + (step(t, 4) % 2)} y={oy + 7 + cur * rowH + 2} />
        </Win>
      ) : null}
      {rf && ra != null && t >= ra ? (
        <g transform={`translate(0 ${hop(t, ra, 4)})`}>
          <Win x={20} y={ry} w={LW - 40} h={rh} tone="red" open={stepQ(prog(t, ra, ra + 0.12))}>
            {rf.lines.map((l, i) => <Tx key={i} x={LW / 2} y={ry + 7 + i * rf.lh} s={rf.s} f={rf.f} w={600} a="middle" c={P.yellow} ol={P.ink} sh={P.plum}>{l}</Tx>)}
          </Win>
          <Sparkle x={16} y={ry - 6} t={t} at={ra + 0.08} dur={0.6} />
          <Sparkle x={LW - 22} y={ry + rh - 2} t={t} at={ra + 0.2} dur={0.6} />
        </g>
      ) : null}
      <rect x={hx - 10} y={hy + 21 * hs - 2} width={14 * hs + 20} height={6} fill={P.deep} />
      <rect x={hx - 4} y={hy + 21 * hs - 3} width={14 * hs + 8} height={8} fill={P.deep} />
      <g transform={`translate(0 ${hhop + (cheer ? 0 : step(t, 2) % 2)})`}>
        <Spr m={cheer ? HERO_CHEER : HERO_A} x={hx} y={cheer ? hy - 2 * hs : hy} s={hs} />
      </g>
      {thinking && step(t, 4) % 2 === 0 ? (
        <Win x={hx + 14 * hs - 4} y={hy - 26} w={22} h={24} tone="dark" shadow={false}>
          <Tx x={hx + 14 * hs + 7} y={hy - 22} s={16} a="middle" c={P.yellow}>?</Tx>
        </Win>
      ) : null}
      {picks.map((p, k) => <Sparkle key={k} x={hx + (k % 2 ? 14 * hs + 4 : -10)} y={hy + 10} t={t} at={p.at} dur={0.45} />)}
    </>
  );
};

const BAR_C = [P.lime, P.sky, P.orange, P.red, P.cyan];
const StatsMode = ({E, t, o}) => {
  const {LW, LH} = lg(E);
  const ta = num(o.titleAt, o.start + 0.1);
  const ft = fitTitle(o.title || 'STATUS', LW - 40);
  const ty = sn(LH * 0.16), th = ft.lines.length * ft.lh + 14;
  const bars = (o.bars || []).filter((x) => x && x.label).slice(0, 6);
  const rowH = 34, wy = ty + th + 18, wh = bars.length * rowH + 14, wx = 16, ww = LW - 32;
  return (
    <>
      <MenuBg E={E} t={t} />
      <Win x={wx} y={ty} w={ww} h={th} tone="red" open={stepQ(prog(t, o.start + 0.02, o.start + 0.14))}>
        {ft.lines.map((l, i) => <Tx key={i} x={LW / 2} y={ty + 7 + i * ft.lh} s={ft.s} f={ft.f} w={600} a="middle" c={P.yellow} ol={P.ink}>{typed(l, t, ta, 40)}</Tx>)}
      </Win>
      {bars.length ? (
        <Win x={wx} y={wy} w={ww} h={wh} tone="blue" open={stepQ(prog(t, o.start + 0.12, o.start + 0.24))}>
          {bars.map((x, i) => {
            const a = num(x.at, ta + 0.4 + i * 0.4);
            if (t < a) return null;
            const yy = wy + 8 + i * rowH;
            const v = clamp(num(x.value, 1)), f0 = clamp(num(x.from, 0));
            const qv = f0 + (v - f0) * (Math.floor(prog(t, a, a + 0.6) * 20) / 20);
            const label = typed(x.label, t, a);
            const nm = x.num != null ? String(x.num) : String(Math.round(qv * 100));
            return (
              <g key={i}>
                <Tx x={wx + 10} y={yy} s={14} f={TEXT} w={600} c={P.white} sh={P.ink}>{label}</Tx>
                <Bar x={wx + 10} y={yy + 18} w={ww - 64} h={7} q={qv} c={x.color ? (CH[x.color] || x.color) : BAR_C[i % BAR_C.length]} hi={P.white} />
                <Tx x={wx + ww - 12} y={yy + 17} a="end" c={P.yellow} sh={P.ink}>{nm}</Tx>
              </g>
            );
          })}
        </Win>
      ) : null}
    </>
  );
};

const MapMode = ({E, t, o}) => {
  const {LW, LH} = lg(E);
  const stops = (o.stops || []).filter((x) => x && x.text).slice(0, 5);
  const n = stops.length;
  const ta = num(o.titleAt, o.start + 0.1);
  const at = (x, i) => num(x.at, ta + 0.5 + i * 0.8);
  const pos = stops.map((_, i) => ({x: sn(LW * (i % 2 ? 0.68 : 0.32)), y: sn(LH * (n > 1 ? 0.8 - (0.5 * i) / (n - 1) : 0.6))}));
  const built = stops.filter((x, i) => t >= at(x, i)).length;
  // the hero walks from one stop to the next in the 0.45 s before the next is built (6 steps a second)
  let hx = pos[0] ? pos[0].x : LW / 2, hy = pos[0] ? pos[0].y : LH / 2, walking = false;
  for (let i = 1; i < n; i++) {
    const a = at(stops[i], i) - 0.45, b = at(stops[i], i) - 0.05;
    if (t >= b) { hx = pos[i].x; hy = pos[i].y; } else if (t >= a) {
      const k = Math.floor(((t - a) / (b - a)) * 6) / 6;
      hx = sn(pos[i - 1].x + (pos[i].x - pos[i - 1].x) * k); hy = sn(pos[i - 1].y + (pos[i].y - pos[i - 1].y) * k); walking = true;
    }
  }
  const last = n ? at(stops[n - 1], n - 1) : 0;
  const cheer = n && t >= last + 0.25;
  const heroM = cheer ? HERO_CHEER : walking ? (step(t, 6) % 2 ? HERO_B : HERO_A) : HERO_A;
  // standing: beside the stop's building (left of it); walking: on the path
  const here = Math.max(0, built - 1), hm = stops[here] ? iconOf(stops[here].icon) : null;
  const hs = hm ? Math.max(2, Math.min(3, Math.floor(44 / Math.max(pixW(hm), pixH(hm))))) : 2;
  const heroX = walking ? hx - 16 : hx - (hm ? (pixW(hm) * hs) / 2 : 14) - 34;
  const heroFlip = walking && pos[here + 1] && pos[here + 1].x < pos[here].x;
  const ft = o.title ? fitTitle(o.title, LW - 40) : null;
  const ty = 18, th = ft ? ft.lines.length * ft.lh + 14 : 0;
  return (
    <>
      <FieldBg E={E} />
      {pos.slice(1).map((p, i) => {
        const a = pos[i];
        const r = Math.floor(prog(t, at(stops[i + 1], i + 1) - 0.5, at(stops[i + 1], i + 1) - 0.1) * 8) / 8;
        const len = Math.hypot(p.x - a.x, p.y - a.y), nd = Math.floor(len / 7);
        return Array.from({length: nd}).map((_, k) => {
          if (k / nd > r) return null;
          const u = (k + 0.5) / nd;
          return <rect key={`${i}-${k}`} x={sn(a.x + (p.x - a.x) * u) - 1} y={sn(a.y + (p.y - a.y) * u) - 1} width={3} height={2} fill={P.yellow} />;
        });
      })}
      {stops.map((x, i) => {
        const p = pos[i], a = at(x, i), m = iconOf(x.icon);
        const s = m ? Math.max(2, Math.min(3, Math.floor(44 / Math.max(pixW(m), pixH(m))))) : 1;
        const iw = m ? pixW(m) * s : 0, ih = m ? pixH(m) * s : 0;
        const on = t >= a;
        const lab = typed(up(x.text), t, a + 0.08, 40);
        return (
          <g key={i}>
            <rect x={p.x - 20} y={p.y - 2} width={40} height={5} fill={P.teal} />
            <rect x={p.x - 16} y={p.y - 3} width={32} height={7} fill={P.teal} />
            {!on ? <Tx x={p.x} y={p.y - 12} a="middle" c={P.g1} sh={P.ink}>?</Tx> : null}
            {on && m ? <g transform={`translate(0 ${hop(t, a, 5)})`}><Spr m={m} x={p.x - iw / 2} y={p.y - ih} s={s} /></g> : null}
            {on && !m ? <g transform={`translate(0 ${hop(t, a, 5)})`}><Spr m={STAR} x={p.x - 13} y={p.y - 28} /></g> : null}
            {on ? <Sparkle x={p.x + iw / 2 - 2} y={p.y - ih - 4} t={t} at={a + 0.05} dur={0.5} /> : null}
            {on ? <Tx x={p.x} y={p.y + 8} a="middle" c={P.white} ol={P.ink}>{lab}</Tx> : null}
          </g>
        );
      })}
      {n ? <Spr m={heroM} x={heroX} y={hy - pixH(heroM) * 2 + 2} s={2} flip={!!heroFlip} /> : null}
      {ft ? (
        <Win x={20} y={ty} w={LW - 40} h={th} tone="blue" open={stepQ(prog(t, o.start + 0.02, o.start + 0.14))}>
          {ft.lines.map((l, i) => <Tx key={i} x={LW / 2} y={ty + 7 + i * ft.lh} s={ft.s} f={ft.f} w={600} a="middle" c={P.white} ol={P.ink}>{typed(l, t, ta, 40)}</Tx>)}
        </Win>
      ) : null}
    </>
  );
};

const MODES = {title: TitleMode, choice: ChoiceMode, stats: StatsMode, map: MapMode};
export const PixelPage = ({E, t, o}) => {
  const M = MODES[o.mode] || TitleMode;
  return (
    <Cut E={E} t={t} o={o} style={{background: P.ink}}>
      <PxSvg E={E} id={`mp${sn(o.start * 100)}`}>
        <M E={E} t={t} o={o} />
      </PxSvg>
    </Cut>
  );
};

export const OVERLAYS = {QuestCard, LevelUp, ItemGet, PixelPage};
export const CAPTIONS = {misi: MisiCaption};
export const LAYERS = {misi: {under: Vignette, over: Hud}};
export const FOOTAGE = {};
