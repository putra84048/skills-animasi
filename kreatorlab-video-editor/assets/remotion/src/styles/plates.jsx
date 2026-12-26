// PODCAST PLATES (v2.3) - the cutaways of the six podcast-clip styles (RENUNG, TINTA, PIJAR, KUPAS, KENANG, SAYUP).
// Talking-head podcasts have no b-roll, so the cutaways are drawn (scenes.jsx: places, people and things that show what
// the line says, changing with the script) or full pages (ink, neon, parchment), plus treatments of the speaker's own
// picture (the whole wide frame, black and white, a name card). Every full-frame cutaway comes in and leaves with a
// transition (`Cut`: o.enter / o.exit, else the style's pod.cut); the planner adds the sounds and chains them.
//   Plate      a drawn scene {scene (a preset or {set, time, who, props}, kit parts or SetX/PropX/PoseX/DrawX drawn per video), word, wordAt, lead {text, at}, tail {text, at},
//              tone night|amber, y, size, push} or a montage {shots: [{at, scene, lead, word, wordAt, tail}], shotCut};
//              frame "print" (or pod.frame): photo prints dropped on the style's page, the line under them
//   Wide       the whole source frame (contain) low in the canvas, dark above it, a RasiBlock line above   {word, wordAt, lead, tail, frameY, y}
//   Mono       black and white footage with a slow push (layer "below": the captions stay)                 {push, contrast, bright}
//   Statement  black and white footage + a tracked-in title and a byline (a name card for a person, a claim) {title, titleAt, byline, bylineAt, y}
//   InkPage    a paper page: mode words (lines, *key* crimson italic) | disc (a crimson disc with the word) | strike (was struck out -> now)
//   NeonPage   a dark page: a neon line icon that ignites, lines with a *neon* key word
//   ParchPage  an old parchment page: mode ring (an icon with words around it) | title (icon, one big word, a tail)
//   DuoPage    two lines against each other: a {text, at} then b {text, at} (a dims at cutAt)
//   Signature  a handwritten sign-off over the picture {text (the user's own name / handle), sub, at, y}
// Every element is a pure function of t; all words come from the plan (the speaker's own words, word-timed).
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile} from 'remotion';
import {clamp, lerp, prog, springAt} from '../lib/anim.js';
import {Footage, faceOnCanvas, gradeFilter} from '../components/Footage.jsx';
import {cleanWord, hexA, qOut, richParts, sine, textMetrics} from './zoomkit.js';
import {LINE_ICONS} from './line-icons.js';
import {Scene, resolveScene} from './scenes.jsx';
import {CUSTOM} from '../components/custom/index.js';
import {LineIcon} from './reels.jsx';
import {RasiBlock, WashLayers, ignite, original, ptk} from './podkit.jsx';

// ------------------------------------------------------------------------------------------------ shared
// in / out of the small elements (Mono, Signature): "cut" or "fade"
const env = (t, o, inD = 0.2, outD = 0.2) => {
  const a = o.start, b = o.end ?? a + 3;
  const i = (o.enter || 'cut') === 'fade' ? sine(prog(t, a, a + inD)) : 1;
  const u = (o.exit || 'cut') === 'fade' ? 1 - sine(prog(t, b - outD, b)) : 1;
  return Math.min(i, u);
};
// a short text line -> timed words (one every `gap` s from `at`)
export const timed = (x, fallback, gap = 0.12) => {
  if (!x) return [];
  const text = typeof x === 'string' ? x : x.text;
  const at = (typeof x === 'object' && x.at != null) ? x.at : fallback;
  return String(text || '').split(/\s+/).filter(Boolean).map((w, k) => ({text: w, start: at + k * gap}));
};
const plateText = (E, t, o, R = {}) => {
  const a = o.start;
  const wordAt = o.wordAt ?? a + 0.35;
  const pre = timed(o.lead, a + 0.08), key = timed(o.word, wordAt, 0.2), post = timed(o.tail, wordAt + 0.5);
  if (!key.length) return null;
  return <RasiBlock E={E} t={t} pre={pre} keyw={key} post={post} cx={E.width / 2} cy={E.height * (o.y ?? 0.3)} ks={o.size ?? 170} t0={a} t1={o.end ?? a + 3}
    R={{keyColor: '#F3EFE6', keyOpacity: 0.95, smallColor: 'rgba(255,255,255,0.86)', postSerif: R.postSerif ?? !!o.tailSerif, ...R}} />;
};

// ------------------------------------------------------------------------------------------------ transitions
// How a full-frame cutaway comes in over the speaker and leaves again (o.enter / o.exit, else the style's pod.cut):
//   slide (a sheet slides up over the speaker)  zoom (blur-zoom)  whip (a fast push from the side)  flicker (a neon tube
//   powering on)  dissolve (a soft blur fade)  flash (a warm burst of light)  iris (a circle opens)  fade  cut
//   pixel (MISI: squares of 60 px grow cell by cell along the diagonal)  paper (BERKAS: a sheet tossed onto the desk, turning flat)
//   arch (SURAU: a pointed arch opens from the bottom, a warm glow as it passes)  scroll (GULIR: flicked up from the bottom like a feed, a small overshoot)
//   rewind (BIDIK: rolls in like a tape losing vertical hold, flickering, then locks)
//   tear (TEMPEL: a sheet with a torn top edge slides up over the frame; out: torn off and pulled away up and right)
//   slip (LIPUTAN: a film frame slipping through the gate: it drops in a few jerky steps, a flash of exposure)
//   heart (MANIS: a heart opens from the middle until it holds the frame; out: it closes back)
//   tiles (UBIN: the frame is laid down as a grid of rounded tiles, top-left first; out: they lift off in the same order)
//   scan (GORES: one pen sweeps the frame in rows, left to right then back, and leaves the picture behind it)
//   hold (exit only: the next cutaway comes in over this one - the planner sets it on chained cutaways)
export const CUT_DUR = {slide: [0.34, 0.3], zoom: [0.32, 0.26], whip: [0.26, 0.24], flicker: [0.32, 0.22], dissolve: [0.5, 0.4],
  flash: [0.32, 0.3], iris: [0.42, 0.32], fade: [0.22, 0.22], cut: [0, 0], hold: [0, 0], pixel: [0.42, 0.36], paper: [0.4, 0.34],
  arch: [0.5, 0.4], scroll: [0.36, 0.3],
  rewind: [0.42, 0.32], tear: [0.42, 0.34], slip: [0.36, 0.3], heart: [0.46, 0.36],
  tiles: [0.5, 0.4], scan: [0.5, 0.4]};
const cutOf = (E, o, side) => {
  const k = side === 'in' ? o.enter : o.exit;
  if (CUT_DUR[k]) return k;
  const d = (E.style.pod || {}).cut;
  return CUT_DUR[d] ? d : 'zoom';
};
const qIn = (p) => p * p * p;
const FLICK = [[0, 0], [0.12, 0.85], [0.2, 0.1], [0.34, 0.95], [0.46, 0.3], [0.6, 1], [1, 1]];
const flick = (p) => {
  for (let i = 1; i < FLICK.length; i++) if (p <= FLICK[i][0]) { const [a, va] = FLICK[i - 1], [b, vb] = FLICK[i]; return lerp(va, vb, (p - a) / (b - a)); }
  return 1;
};
// pixel: a blocky diagonal reveal (in: top-left first; out: the top-left goes first too), stepped like a game screen
const pixelClip = (p, W, H, side) => {
  const C = 60, cols = Math.ceil(W / C), rows = Math.ceil(H / C);
  const q = Math.floor(clamp(p) * 10) / 10;
  let d = '';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const k0 = (i / cols) * 0.4 + (j / rows) * 0.6, k = side === 'out' ? 1 - k0 : k0;
    const s = (Math.round(clamp(q * 2 - k) * 5) / 5) * C;
    if (s <= 0) continue;
    const x = i * C + (C - s) / 2, y = j * C + (C - s) / 2;
    d += `M${x} ${y}h${s}v${s}h${-s}z`;
  }
  return d ? `path('${d}')` : 'inset(50% 50% 50% 50%)';
};
// tiles: a 4 x 7 grid of rounded tiles; each grows from its centre on a diagonal delay, its corners squaring off as
// it lands so the last frame is the whole picture with no gaps
const tilesClip = (p, W, H) => {
  const cols = 4, rows = 7, cw = W / cols, chh = H / rows;
  let d = '';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const k = (i / (cols - 1)) * 0.3 + (j / (rows - 1)) * 0.7, tp = clamp((p - k * 0.45) / 0.55);
    if (tp <= 0) continue;
    const e = 1 + 1.4 * (tp - 1) ** 3 + 0.4 * (tp - 1) ** 2, sw = (cw + 2) * e, sh = (chh + 2) * e;  // a small overshoot
    const r = Math.min(sw, sh) * 0.16 * (1 - tp), x = i * cw + (cw - sw) / 2, y = j * chh + (chh - sh) / 2;
    d += `M${(x + r).toFixed(1)} ${y.toFixed(1)}h${(sw - 2 * r).toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${r.toFixed(1)} ${r.toFixed(1)}`
      + `v${(sh - 2 * r).toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(-r).toFixed(1)} ${r.toFixed(1)}h${(-(sw - 2 * r)).toFixed(1)}`
      + `a${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(-r).toFixed(1)} ${(-r).toFixed(1)}v${(-(sh - 2 * r)).toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${r.toFixed(1)} ${(-r).toFixed(1)}z`;
  }
  return d ? `path('${d}')` : 'inset(50% 50% 50% 50%)';
};
// scan: 9 rows swept in turn (boustrophedon: even rows left to right, odd rows right to left); the row being drawn has
// a rounded pen-width head
const scanClip = (p, W, H) => {
  const rows = 9, rh = H / rows, u = clamp(p) * rows, full = Math.floor(u), fr = u - full;
  let d = full > 0 ? `M0 0H${W}V${(full * rh).toFixed(1)}H0Z` : '';
  if (full < rows && fr > 0) {
    const y = full * rh, w = fr * W, r = Math.min(rh / 2, w / 2);
    d += full % 2 === 0
      ? `M0 ${y.toFixed(1)}H${(w - r).toFixed(1)}A${r.toFixed(1)} ${(rh / 2).toFixed(1)} 0 0 1 ${(w - r).toFixed(1)} ${(y + rh).toFixed(1)}H0Z`
      : `M${W} ${y.toFixed(1)}H${(W - w + r).toFixed(1)}A${r.toFixed(1)} ${(rh / 2).toFixed(1)} 0 0 0 ${(W - w + r).toFixed(1)} ${(y + rh).toFixed(1)}H${W}Z`;
  }
  return d ? `path('${d}')` : 'inset(50% 50% 50% 50%)';
};
// tear: a torn paper edge across the width at y0 (fixed teeth, so it does not boil); dir +1 teeth point down, -1 up
const tornEdge = (W, y0, dir, amp, n = 36) => Array.from({length: n + 1}, (_, i) => {
  const h = Math.sin(i * 127.1 + 311.7) * 43758.5453, r = h - Math.floor(h);
  return `${((i / n) * W).toFixed(1)}px ${(y0 + dir * amp * (0.15 + r)).toFixed(1)}px`;
});
// one side of a move; p = 0 (gone) .. 1 (in place)
const move = (kind, p, W, H, side) => {
  const q = qOut(p), u = 1 - p;
  switch (kind) {
    case 'slide': return side === 'in' ? {tr: `translateY(${((1 - q) * H).toFixed(1)}px) rotate(${((1 - q) * 2.2).toFixed(2)}deg)`, blur: (1 - q) * 5, shadow: true}
      : {tr: `translateY(${(-qIn(u) * H).toFixed(1)}px)`, blur: qIn(u) * 6, shadow: true};
    case 'zoom': return side === 'in' ? {tr: `scale(${(1 + 0.32 * (1 - q)).toFixed(4)})`, op: sine(p * 1.4), blur: (1 - q) * 18}
      : {tr: `scale(${(1 + 0.14 * qIn(u)).toFixed(4)})`, op: 1 - sine(u), blur: sine(u) * 14};
    case 'whip': return side === 'in' ? {tr: `translateX(${((1 - q) * W * 1.05).toFixed(1)}px)`, blur: (1 - q) * 26}
      : {tr: `translateX(${(-qIn(u) * W * 1.05).toFixed(1)}px)`, blur: qIn(u) * 26};
    case 'flicker': return {op: flick(p), tr: side === 'in' ? `scale(${(1 + 0.04 * (1 - q)).toFixed(4)})` : undefined};
    case 'dissolve': return {op: sine(p), blur: (1 - sine(p)) * 24, tr: side === 'in' ? `scale(${(1 + 0.05 * (1 - q)).toFixed(4)})` : undefined};
    // a short warm burst (peaks at 0.62, never a full white-out) while the picture cross-fades under it
    case 'flash': return {op: sine(clamp((p - 0.3) / 0.4)), flash: 0.5 * Math.sin(Math.PI * p) ** 3};
    case 'iris': return {clip: `circle(${(q * 78).toFixed(2)}% at 50% 46%)`};
    case 'fade': return {op: sine(p)};
    case 'pixel': return {clip: pixelClip(p, W, H, side)};
    // a sheet tossed in from the left, turning flat as it lands (with a desk shadow); it leaves to the right
    case 'paper': return side === 'in' ? {tr: `translate(${(-(1 - q) * W * 1.1).toFixed(1)}px, ${((1 - q) * H * 0.06).toFixed(1)}px) rotate(${(-(1 - q) * 14).toFixed(2)}deg)`, shadow: true}
      : {tr: `translate(${(qIn(u) * W * 1.1).toFixed(1)}px, ${(qIn(u) * H * 0.04).toFixed(1)}px) rotate(${(qIn(u) * 10).toFixed(2)}deg)`, shadow: true};
    // a pointed arch rising from the bottom centre until it holds the whole frame (out: it sinks back), with a warm glow
    case 'arch': {
      const hw = q * W * 1.1, ys = H + 10 - q * H * 0.95, hh = hw * 1.25;
      return {clip: `path('M${(W / 2 - hw).toFixed(1)} ${H + 10} L${(W / 2 - hw).toFixed(1)} ${ys.toFixed(1)} Q${(W / 2 - hw).toFixed(1)} ${(ys - hh * 0.62).toFixed(1)} ${W / 2} ${(ys - hh).toFixed(1)} `
        + `Q${(W / 2 + hw).toFixed(1)} ${(ys - hh * 0.62).toFixed(1)} ${(W / 2 + hw).toFixed(1)} ${ys.toFixed(1)} L${(W / 2 + hw).toFixed(1)} ${H + 10} Z')`, flash: 0.22 * Math.sin(Math.PI * p) ** 2};
    }
    // flicked up like a feed: a fast rise that overshoots a hair and settles; out: flicked away to the top
    case 'scroll': {
      if (side === 'in') {
        const e = 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;  // back-out: about 10 % past, then home
        return {tr: `translateY(${((1 - e) * H).toFixed(1)}px)`, blur: (1 - q) * 14, shadow: true};
      }
      return {tr: `translateY(${(-qIn(u) * H).toFixed(1)}px)`, blur: qIn(u) * 16, shadow: true};
    }
    // a tape losing vertical hold: the picture rolls in from above, flickers and skews, then locks
    case 'rewind': {
      const r = side === 'in' ? 1 - q : qIn(u), d = side === 'in' ? -1 : 1;
      return {tr: `translateY(${(d * r * H * 0.55).toFixed(1)}px) skewX(${(Math.sin(p * 47) * 7 * r).toFixed(2)}deg)`,
        op: Math.floor(p * 14) % 2 ? 1 : 0.55 + 0.45 * (1 - r), blur: r * 5, flash: 0.12 * Math.sin(Math.PI * p)};
    }
    // a sheet of paper with a torn top edge slides up over the frame (the tear fades out as it lands); out: torn off upwards
    case 'tear': {
      const amp = 26 * Math.min(1, (1 - q) * 5);
      if (side === 'in') {
        const pts = tornEdge(W, 0, 1, amp).concat([`${W}px ${H + 40}px`, `0px ${H + 40}px`]);
        return {tr: `translateY(${((1 - q) * H * 1.04).toFixed(1)}px) rotate(${(-(1 - q) * 3).toFixed(2)}deg)`, clip: `polygon(${pts.join(', ')})`, shadow: true};
      }
      const a2 = 26 * Math.min(1, qIn(u) * 5);
      const pts = ['0px -40px', `${W}px -40px`].concat(tornEdge(W, H, -1, a2).reverse());
      return {tr: `translate(${(qIn(u) * W * 0.2).toFixed(1)}px, ${(-qIn(u) * H * 1.05).toFixed(1)}px) rotate(${(qIn(u) * 5).toFixed(2)}deg)`,
        clip: `polygon(${pts.join(', ')})`, shadow: true};
    }
    // a film frame slipping through the projector gate: it drops in from the top in a few jerks (6 steps), the
    // exposure flares as it settles; out: it slips on down
    case 'slip': {
      const k = side === 'in' ? 1 - p : u, s = Math.floor(k * 6) / 6;  // a few frames of travel, not a smooth glide
      const d = side === 'in' ? -1 : 1;
      return {tr: `translateY(${(d * s * H * 0.6).toFixed(1)}px)`, op: side === 'in' ? Math.min(1, 0.4 + p) : 1, flash: 0.18 * Math.sin(Math.PI * p),
        blur: s * 3, shadow: true};
    }
    // a heart opening from the middle (it is 4 frame-heights tall at the end, so it covers the corners); out: closing
    case 'heart': {
      const s = Math.max(2, q * H * 4), cx = W / 2, cy = H * 0.5;
      const d = `M${cx} ${(cy + 0.32 * s).toFixed(1)} C${(cx - 0.6 * s).toFixed(1)} ${(cy - 0.08 * s).toFixed(1)} ${(cx - 0.42 * s).toFixed(1)} ${(cy - 0.62 * s).toFixed(1)} ${cx} ${(cy - 0.3 * s).toFixed(1)} `
        + `C${(cx + 0.42 * s).toFixed(1)} ${(cy - 0.62 * s).toFixed(1)} ${(cx + 0.6 * s).toFixed(1)} ${(cy - 0.08 * s).toFixed(1)} ${cx} ${(cy + 0.32 * s).toFixed(1)} Z`;
      return {clip: `path('${d}')`};
    }
    case 'tiles': return {clip: tilesClip(p, W, H)};
    case 'scan': return {clip: scanClip(p, W, H), flash: 0.08 * Math.sin(Math.PI * p)};
    default: return {};
  }
};
const cutState = (E, t, o) => {
  const a = o.start, b = o.end ?? a + 3;
  const ki = cutOf(E, o, 'in'), ko = cutOf(E, o, 'out');
  const di = o.inDur ?? CUT_DUR[ki][0], dO = o.outDur ?? CUT_DUR[ko][1];
  const pin = di > 0 ? clamp((t - a) / di) : 1, pout = dO > 0 ? clamp((b - t) / dO) : 1;
  if (pin < 1) return move(ki, pin, E.width, E.height, 'in');
  if (pout < 1) return move(ko, pout, E.width, E.height, 'out');
  return {};
};
// the wrapper every full-frame cutaway draws in
export const Cut = ({E, t, o, style = {}, children}) => {
  const m = cutState(E, t, o);
  const op = m.op ?? 1;
  const fc = (E.style.pod || {}).flash || '#FFE6C4';
  return (
    <>
      {op > 0.002 ? (
        <AbsoluteFill style={{overflow: 'hidden', ...style, opacity: op, transform: m.tr, filter: m.blur > 0.3 ? `blur(${m.blur.toFixed(1)}px)` : undefined,
          clipPath: m.clip, boxShadow: m.shadow ? '0 0 90px rgba(0,0,0,0.55)' : undefined}}>{children}</AbsoluteFill>
      ) : null}
      {m.flash > 0.002 ? <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #FFFFFF 0%, ${fc} 55%, ${hexA(fc, 0.8)} 100%)`, opacity: m.flash, mixBlendMode: 'screen'}} /> : null}
    </>
  );
};

// ------------------------------------------------------------------------------------------------ Plate
// One cutaway = one or more drawn shots that show what is said. `scene` (a ready scene or a composition, scenes.jsx)
// for one picture; `shots` [{at, scene, lead, word, wordAt, tail, tone, push, focus}] to change the picture on the
// words (the first shot starts with the plate). frame "full" (the scene fills the frame, the line in its sky) |
// "print" (a photo print dropped on the style's page, the line under it: TINTA, KUPAS). Between shots: `shotCut`
// cut | dissolve | whip | flash (default the style's pod.shot).
// A shot can be a real photo instead of a drawing: {photo} (find-photos.py; the planner copies it in as photoFile and
// adds its credit). It pans slowly (pan, focusX, focusY), graded to the style (pod.photo: night | warm | mono | soft | neon);
// in a print frame it becomes the style's B/W or sepia print, the credit written on the print's margin.
// fit "card" (the planner sets it when a face would sit under the line) frames a person's photo lower, on its own
// blur; own: true = the user's own photo, no credit.
const PHOTO_GRADE = {
  night: 'brightness(0.8) contrast(1.1) saturate(0.72)',
  warm: 'sepia(0.32) saturate(1.05) brightness(0.84) contrast(1.06)',
  mono: 'grayscale(1) contrast(1.15) brightness(0.86)',
  soft: 'brightness(0.95) contrast(0.95) saturate(0.8)',
  neon: 'brightness(0.72) contrast(1.22) saturate(0.85) hue-rotate(-8deg)',
};
const PHOTO_PRINT = {mono: 'grayscale(1) contrast(1.12) brightness(1.04)', sepia: 'sepia(0.8) contrast(1.05) brightness(1.02) saturate(0.9)'};
const SHOT_DUR = {cut: 0, dissolve: 0.26, whip: 0.22, flash: 0.26};
const ROT = [-1.6, 1.3, -0.9, 1.7, -1.2];
// a drawn scene printed sepia / B&W: the night kit (stairs, ridge, rooms) sits in the bottom 10% of the tones and
// turns to one flat brown. Lift and open the shadows first (a print of a dark negative), keep the highlights.
// printLift (shot, plate or pod): 1 = full (default), 0 = off for a scene already drawn in mid-tones for the print.
const PRINT_LIFT = [0.06, 0.3, 0.42, 0.51, 0.59, 0.66, 0.73, 0.8, 0.87, 0.94, 1];
const liftDefs = (k) => {
  const id = `pkLift${Math.round(k * 100)}`, tv = PRINT_LIFT.map((v, i) => lerp(i / 10, v, k).toFixed(3)).join(' ');
  return {id, defs: (
    <defs>
      <filter id={id} filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920" colorInterpolationFilters="sRGB">
        <feComponentTransfer><feFuncR type="table" tableValues={tv} /><feFuncG type="table" tableValues={tv} /><feFuncB type="table" tableValues={tv} /></feComponentTransfer>
      </filter>
    </defs>)};
};
const PRINT_W = 0.76, PRINT_H = 0.43; // a print's picture, as a fraction of the canvas (the line sits under it, inside the safe zone)
// a shot's {draw: 'DrawX'} is a whole picture Claude drew for this video (creative mode, scenes.jsx resolveScene)
const shotsOf = (o) => (o.shots && o.shots.length ? o.shots : [{scene: o.scene, draw: o.draw}]).map((s, i, A) => ({
  ...s, scene: s.draw ? {draw: s.draw} : s.scene, at: i === 0 ? o.start : (s.at ?? o.start + i * 1.2), i, n: A.length,
}));
const parchBg = (K) => (
  <>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #EAD9B6 0%, ${K.parch} 45%, #A98657 82%, #5E4426 100%)`}} />
    <AbsoluteFill style={{opacity: 0.22, mixBlendMode: 'multiply', backgroundImage: 'radial-gradient(rgba(90,60,30,0.6) 1px, transparent 1.6px), radial-gradient(rgba(90,60,30,0.4) 1.4px, transparent 2px)',
      backgroundSize: '7px 7px, 23px 19px', backgroundPosition: '0 0, 11px 5px'}} />
    <AbsoluteFill style={{opacity: 0.18, mixBlendMode: 'multiply', background: 'repeating-linear-gradient(96deg, rgba(110,80,40,0.25) 0 2px, transparent 2px 40px)'}} />
  </>
);
export const Plate = ({E, t, o}) => {
  const K = ptk(E), W = E.width, H = E.height, P = E.style.pod || {};
  const shots = shotsOf(o);
  const kind = SHOT_DUR[o.shotCut] != null ? o.shotCut : (SHOT_DUR[P.shot] != null ? P.shot : 'dissolve');
  const sd = SHOT_DUR[kind];
  let cur = 0;
  shots.forEach((s, i) => { if (i > 0 && t >= s.at - sd / 2) cur = i; });
  const s1 = shots[cur], s0 = cur > 0 ? shots[cur - 1] : null;
  const p = s0 && sd > 0 ? clamp((t - (s1.at - sd / 2)) / sd) : 1;
  const end = o.end ?? o.start + 3;
  const print = (o.frame || P.frame) === 'print';
  // a shot with its own word carries its own line (never the plate's lead / tail / word time)
  const textOf = (s) => (s.word ? {...o, lead: s.lead, tail: s.tail, word: s.word, wordAt: s.wordAt ?? s.at, tailSerif: s.tailSerif ?? o.tailSerif,
    start: s.at, end: shots[s.i + 1] ? shots[s.i + 1].at : end} : o);
  // the picture of one shot
  const picture = (s) => {
    const R = resolveScene(s.scene, CUSTOM);
    const d = t - s.at, until = shots[s.i + 1] ? shots[s.i + 1].at + sd : end;
    const z = 1 + (s.push ?? o.push ?? 0.06) * sine(prog(t, s.at, until));
    if (s.photoFile) {
      // a real photo: a slow pan across it (alternating direction shot to shot) on top of the push
      const fx = clamp((s.focusX ?? 0.5) + (s.i % 2 ? -1 : 1) * (s.pan ?? 0.14) * (sine(prog(t, s.at, until)) - 0.5));
      const img = <Img src={staticFile(s.photoFile)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
        objectPosition: `${(fx * 100).toFixed(2)}% ${((s.focusY ?? 0.45) * 100).toFixed(1)}%`}} />;
      if (print) {
        const f = original(E) ? 'none' : PHOTO_PRINT[P.print === 'sepia' ? 'sepia' : 'mono'];
        return (
          <div style={{position: 'absolute', left: 0, top: 0, width: W * PRINT_W, height: H * PRINT_H, overflow: 'hidden', background: '#111'}}>
            <div style={{position: 'absolute', inset: 0, transform: `scale(${z.toFixed(4)})`, filter: f}}>{img}</div>
          </div>
        );
      }
      const tone = s.tone || o.tone || K.plate;
      const f = original(E) ? 'none' : PHOTO_GRADE[tone === 'amber' ? 'warm' : (P.photo || 'night')] || PHOTO_GRADE.night;
      if (s.fit === 'card') {
        // a person: the photo framed lower in the frame (face clear of the line), its own blur filling the frame behind
        const a = clamp(s.aspect || 0.8, 0.7, 1.35), cw = Math.min(W * 0.8, H * 0.44 * a), ch = cw / a;
        const top = H * 0.43 + (H * 0.44 - ch) * 0.35, rise = (1 - qOut(prog(t, s.at, s.at + 0.6))) * 46;
        const card = <Img src={staticFile(s.photoFile)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
          objectPosition: `${((s.focusX ?? 0.5) * 100).toFixed(1)}% ${((s.focusY ?? 0.4) * 100).toFixed(1)}%`}} />;
        return (
          <AbsoluteFill style={{background: '#020304'}}>
            <AbsoluteFill style={{transform: 'scale(1.18)', filter: `${f === 'none' ? '' : f} blur(38px) brightness(0.42)`}}>{img}</AbsoluteFill>
            <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)'}} />
            <div style={{position: 'absolute', left: (W - cw) / 2, top: top + rise, width: cw, height: ch, overflow: 'hidden', borderRadius: 6,
              boxShadow: '0 40px 90px rgba(0,0,0,0.65)', outline: '1px solid rgba(255,255,255,0.16)'}}>
              <div style={{position: 'absolute', inset: 0, transform: `scale(${z.toFixed(4)})`, filter: f}}>{card}</div>
            </div>
            {s.credit ? <div style={{position: 'absolute', left: 56, right: 56, top: top + rise + ch + 20, textAlign: 'center', fontFamily: K.sans, fontWeight: 500,
              fontSize: 21, color: 'rgba(255,255,255,0.62)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{s.credit}</div> : null}
          </AbsoluteFill>
        );
      }
      return (
        <AbsoluteFill style={{background: '#020304'}}>
          <AbsoluteFill style={{transform: `scale(${z.toFixed(4)})`, filter: f}}>{img}</AbsoluteFill>
          {/* the line sits in the top third: darken a bright sky under it */}
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.66) 0%, rgba(0,0,0,0.34) 34%, rgba(0,0,0,0) 54%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.42) 100%)'}} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} />
          {s.credit ? <div style={{position: 'absolute', left: 56, right: 56, top: H * 0.63, fontFamily: K.sans, fontWeight: 500, fontSize: 21, color: 'rgba(255,255,255,0.7)',
            textShadow: '0 1px 4px rgba(0,0,0,0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{s.credit}</div> : null}
        </AbsoluteFill>
      );
    }
    const amber = !print && R.set !== 'dusk' && (s.tone || o.tone || K.plate) === 'amber';
    const warm = amber && !original(E);
    const filter = print ? (original(E) ? 'none' : P.print === 'sepia' ? 'sepia(0.85) contrast(1.08) brightness(1.12) saturate(0.9)' : 'grayscale(1) contrast(1.22) brightness(1.2)')
      : warm ? 'sepia(0.9) saturate(2.1) hue-rotate(-14deg) brightness(1.12) contrast(1.04)' : 'none';
    if (print) {
      const pw = W * PRINT_W, ph = H * PRINT_H, vh = 1080 * ph / pw;
      const vy = clamp((s.focus ?? o.focus ?? 0.66) * 1920 - vh / 2, 0, 1920 - vh);
      const lift = original(E) ? 0 : clamp(s.printLift ?? o.printLift ?? P.printLift ?? 1), L = lift > 0 ? liftDefs(lift) : null;
      return (
        <div style={{position: 'absolute', left: 0, top: 0, width: pw, height: ph, overflow: 'hidden', background: '#111'}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${z.toFixed(4)})`, transformOrigin: '50% 60%', filter}}>
            <svg width={pw} height={ph} viewBox={`0 ${vy.toFixed(1)} 1080 ${vh.toFixed(1)}`} preserveAspectRatio="xMidYMid slice">
              {L ? L.defs : null}
              <g filter={L ? `url(#${L.id})` : undefined}><Scene spec={s.scene} d={d} lib={CUSTOM} /></g>
            </svg>
          </div>
        </div>
      );
    }
    return (
      <AbsoluteFill style={{background: '#020304'}}>
        <AbsoluteFill style={{transform: `scale(${z.toFixed(4)})`, transformOrigin: '50% 62%', filter}}>
          <svg width={W} height={H} viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0}}><Scene spec={s.scene} d={d} lib={CUSTOM} /></svg>
        </AbsoluteFill>
        {warm ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 40%, rgba(255,170,80,0.26) 0%, rgba(255,120,40,0.08) 60%, rgba(0,0,0,0) 100%)', mixBlendMode: 'screen'}} /> : null}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)'}} />
      </AbsoluteFill>
    );
  };
  if (print) {
    // photo prints dropped on the page, one per shot; the earlier ones stay under it
    const pw = W * PRINT_W, ph = H * PRINT_H, px = (W - pw) / 2, py = H * (o.printY ?? 0.08);
    const parch = (P.paper || 'ink') === 'parch';
    const printEl = (s, k, drop) => {
      const r = ROT[s.i % ROT.length] + (drop ? (1 - qOut(drop)) * 7 : 0);
      const dy = drop ? -(1 - qOut(drop)) * H * 0.7 : 0;
      return (
        <div key={k} style={{position: 'absolute', left: px - 18, top: py - 18 + dy, width: pw + 36, height: ph + 92, background: parch ? '#EFE4CC' : '#FBFAF7',
          transform: `rotate(${r.toFixed(2)}deg)`, boxShadow: '0 24px 60px rgba(0,0,0,0.28), 0 4px 10px rgba(0,0,0,0.18)'}}>
          <div style={{position: 'absolute', left: 18, top: 18, width: pw, height: ph}}>{picture(s)}</div>
          {s.credit ? <div style={{position: 'absolute', left: 22, right: 22, top: ph + 30, fontFamily: K.sans, fontWeight: 500, fontSize: 19,
            color: parch ? 'rgba(90,64,36,0.75)' : 'rgba(40,40,40,0.55)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{s.credit}</div> : null}
        </div>
      );
    };
    const drop = s0 ? p : (shots.length > 1 ? 1 : null);
    const key = P.printKey || (parch ? K.sepia : K.crimson);
    const ink = parch ? K.sepia : K.pageInk;
    const ts = textOf(s1);
    return (
      <Cut E={E} t={t} o={o} style={{background: parch ? undefined : K.page}}>
        {parch ? parchBg(K) : <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.35) 0%, rgba(0,0,0,0) 60%, rgba(60,40,20,0.12) 100%)'}} />}
        {shots.slice(Math.max(0, cur - 2), cur).map((s) => printEl(s, `u${s.i}`, null))}
        {printEl(s1, `c${s1.i}`, s0 ? p : null)}
        {plateText(E, t, {...ts, y: o.y ?? 0.635, size: o.size ?? 140},
          {keyColor: key, keyOpacity: 1, smallColor: ink, shadow: 0, keyFont: P.printFont === 'slab' ? K.slab : K.serif, keyWeight: P.printFont === 'slab' ? 900 : 600, keyCase: P.printCase || 'lower'})}
        {parch ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(40,24,8,0.45) 100%)'}} /> : null}
      </Cut>
    );
  }
  // full frame: the new shot comes over the last one
  const tr = (() => {
    if (!s0 || p >= 1) return {a: null, b: {}};
    const q = qOut(p);
    if (kind === 'whip') return {a: {transform: `translateX(${(-q * W).toFixed(1)}px)`, filter: `blur(${(q * 20).toFixed(1)}px)`}, b: {transform: `translateX(${((1 - q) * W).toFixed(1)}px)`, filter: `blur(${((1 - q) * 20).toFixed(1)}px)`}};
    if (kind === 'flash') return {a: {}, b: {opacity: sine(clamp((p - 0.3) / 0.4))}, flash: 0.45 * Math.sin(Math.PI * p) ** 3};
    return {a: {}, b: {opacity: sine(p), filter: `blur(${((1 - sine(p)) * 10).toFixed(1)}px)`}};
  })();
  const ta = s0 && p < 1 ? textOf(s0) : null, tb = textOf(s1);
  const fc = P.flash || '#FFE6C4';
  return (
    <Cut E={E} t={t} o={o} style={{background: '#020304'}}>
      {tr.a ? <AbsoluteFill style={tr.a}>{picture(s0)}</AbsoluteFill> : null}
      <AbsoluteFill style={tr.b}>{picture(s1)}</AbsoluteFill>
      {/* the old line is gone before the new one comes (two words in one place never overlap) */}
      {ta && ta !== tb && p < 0.4 ? <AbsoluteFill style={{opacity: 1 - p / 0.4}}>{plateText(E, t, ta)}</AbsoluteFill> : null}
      <AbsoluteFill style={{opacity: ta && ta !== tb ? clamp((p - 0.45) / 0.45) : 1}}>{plateText(E, t, tb)}</AbsoluteFill>
      {tr.flash > 0.002 ? <AbsoluteFill style={{background: fc, opacity: tr.flash, mixBlendMode: 'screen'}} /> : null}
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ Wide
// The whole source frame, low in the canvas, faded at its edges into the dark; the line sits in the dark above it.
export const Wide = ({E, t, o}) => {
  const W = E.width, H = E.height;
    const vw = E.footage.width || 1920, vh = E.footage.height || 1080;
  let fw = W * (o.scale ?? 1.12), fh = fw * vh / vw;
  if (fh > H * 0.62) { fh = H * 0.62; fw = fh * vw / vh; }
  const cy = H * (o.frameY ?? 0.64);
  const z = 1 + (o.push ?? 0.05) * sine(prog(t, o.start, o.end ?? o.start + 3));
  const filt = original(E) ? 'none' : gradeFilter(1, E.style.grade);
  const mask = 'linear-gradient(180deg, transparent 0%, #000 16%, #000 80%, transparent 100%), linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)';
  return (
    <Cut E={E} t={t} o={o} style={{background: o.bg || '#060708', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: (W - fw) / 2, top: cy - fh / 2, width: fw, height: fh, overflow: 'hidden', WebkitMaskImage: mask, maskImage: mask,
        WebkitMaskComposite: 'source-in', maskComposite: 'intersect'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${z.toFixed(4)})`, transformOrigin: '50% 45%'}}>
          <OffthreadVideo src={staticFile(E.footage.src)} muted style={{position: 'absolute', left: 0, top: 0, width: fw, height: fh, filter: filt, maxWidth: 'none'}} />
          <WashLayers E={E} />
        </div>
      </div>
      {plateText(E, t, {...o, y: o.y ?? 0.27})}
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ Mono
// Black and white with a slow push towards the face (the captions stay on top: default layer "below").
export const Mono = ({E, t, o}) => {
  const k = env(t, {...o, enter: o.enter || 'fade', exit: o.exit || 'fade'}, 0.14, 0.14);
  if (k <= 0.001 || original(E)) return null;
  const f = faceOnCanvas(E, t) || {x: E.width / 2, y: E.height * 0.38};
  const z = 1 + (o.push ?? 0.05) * sine(prog(t, o.start, o.end ?? o.start + 3));
  return (
    <AbsoluteFill style={{opacity: k, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${z.toFixed(4)})`, transformOrigin: `${f.x.toFixed(0)}px ${f.y.toFixed(0)}px`,
        filter: `grayscale(1) contrast(${o.contrast ?? 1.18}) brightness(${o.bright ?? 0.92})`}}>
        <Footage E={E} t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Statement
// The footage in black and white, darkened, with a title that tracks in (letters closing up) and a byline under a rule.
export const Statement = ({E, t, o}) => {
  const K = ptk(E), W = E.width, H = E.height;
    const a = o.titleAt ?? o.start + 0.15, b = o.bylineAt ?? a + 0.5;
  const title = String(o.title || '').toUpperCase();
  const fam = o.font || K.disp, wt = o.weight || 800;
  let sz = o.size ?? 118;
  const w0 = textMetrics(title, fam, wt, sz).w * (1 + 0.08 * title.length / Math.max(1, title.length));
  if (w0 > W * 0.84) sz *= (W * 0.84) / w0;
  const p = qOut(prog(t, a - 0.05, a + 0.9));
  const ls = lerp(0.42, 0.06, p);
  const rule = qOut(prog(t, a + 0.25, a + 0.85));
  const pb = qOut(prog(t, b - 0.05, b + 0.45));
  const cy = H * (o.y ?? 0.66);
  const z = 1 + 0.04 * sine(prog(t, o.start, o.end ?? o.start + 3));
  return (
    <Cut E={E} t={t} o={o} style={{overflow: 'hidden', background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${z.toFixed(4)})`, filter: original(E) ? 'brightness(0.62)' : 'grayscale(1) contrast(1.15) brightness(0.62)'}}>
        <Footage E={E} t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.78) 100%)'}} />
      <div style={{position: 'absolute', left: 0, width: W, top: cy - sz * 0.6, textAlign: 'center', fontFamily: fam, fontWeight: wt, fontSize: sz, lineHeight: 1.1,
        letterSpacing: `${ls.toFixed(3)}em`, paddingLeft: `${ls.toFixed(3)}em`, color: '#F4F1EA', opacity: p, filter: p < 0.97 ? `blur(${((1 - p) * 8).toFixed(1)}px)` : 'none',
        whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.5)'}}>{title}</div>
      <div style={{position: 'absolute', left: W / 2 - 150 * rule, width: 300 * rule, top: cy + sz * 0.68, height: 3, background: o.rule || '#F4F1EA', opacity: 0.8}} />
      {o.byline ? (
        <div style={{position: 'absolute', left: 0, width: W, top: cy + sz * 0.68 + 26, textAlign: 'center', fontFamily: o.bylineFont || K.accent, fontStyle: 'italic',
          fontSize: o.bylineSize ?? 54, color: 'rgba(244,241,234,0.9)', opacity: pb, transform: `translateY(${((1 - pb) * 14).toFixed(1)}px)`}}>{o.byline}</div>
      ) : null}
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ InkPage
const inkWords = (E, t, line, K, base, opts = {}) => {
  const parts = richParts(line.text);
  const gap = line.gap ?? opts.gap ?? 0.14;
  const sz = line.size ?? opts.size ?? 92;
  return parts.map((w, k) => {
    const at = (line.at ?? base) + k * gap;
    const q = qOut(prog(t, at - 0.04, at + (w.key ? 0.36 : 0.26)));
    const big = w.key ? sz * (opts.keyScale ?? 1.45) : sz;
    const st = w.key
      ? {fontFamily: opts.keyFont || K.serif, fontStyle: 'italic', fontWeight: 600, color: opts.key || K.crimson, fontSize: big, clipPath: `inset(-30% ${((1 - q) * 100).toFixed(1)}% -30% -10%)`}
      : w.serif ? {fontFamily: K.accent, fontStyle: 'italic', fontWeight: 400, color: opts.ink, fontSize: sz * 1.1, opacity: q}
        : {fontFamily: opts.font || K.sans, fontWeight: opts.weight || 800, color: w.muted ? hexA(opts.ink, 0.45) : opts.ink, fontSize: sz, opacity: q, letterSpacing: '-0.025em',
          transform: `translateY(${((1 - q) * sz * 0.22).toFixed(1)}px)`};
    return <span key={k} style={{display: 'inline-block', lineHeight: 1.02, whiteSpace: 'nowrap', padding: w.key ? '0 0.04em' : 0, ...st}}>{w.t}</span>;
  });
};
export const InkPage = ({E, t, o}) => {
  const K = ptk(E), W = E.width, H = E.height;
    const dark = o.tone === 'dark';
  const bg = o.bg || (dark ? K.dark : K.page), ink = dark ? K.darkInk : K.pageInk, key = o.key || K.crimson;
  const mode = o.mode || 'words';
  const cy = H * (o.y ?? 0.46);
  const paper = dark ? null : <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.35) 0%, rgba(0,0,0,0) 60%, rgba(60,40,20,0.12) 100%)'}} />;
  let body = null;
  if (mode === 'disc') {
    const at = o.wordAt ?? o.start + 0.3;
    const sp = springAt(t, at - 0.08, E.fps, {damping: 14, stiffness: 170});
    const word = cleanWord(o.word || '');
    const R = o.radius ?? 300;
    let ws = o.size ?? 150;
    const tw = textMetrics(word, K.serif, 600, ws, true).w;
    if (tw > R * 1.7) ws *= (R * 1.7) / tw;
    const lead = timed(o.lead, o.start + 0.05), tail = timed(o.tail, at + 0.5);
    const small = (ws2, list, top) => (
      <div style={{position: 'absolute', left: 0, width: W, top, display: 'flex', justifyContent: 'center', columnGap: ws2 * 0.26}}>
        {list.map((w, i) => { const q = qOut(prog(t, w.start - 0.04, w.start + 0.24)); return <span key={i} style={{fontFamily: K.sans, fontWeight: 700, fontSize: ws2, color: ink, opacity: q, transform: `translateY(${((1 - q) * 10).toFixed(1)}px)`}}>{w.text}</span>; })}
      </div>
    );
    body = (
      <>
        {small(o.smallSize ?? 54, lead, cy - R - 120)}
        <div style={{position: 'absolute', left: W / 2 - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: '50%', background: key, transform: `scale(${Math.max(0, sp).toFixed(4)})`,
          boxShadow: '0 30px 80px rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <span style={{fontFamily: K.serif, fontStyle: 'italic', fontWeight: 600, fontSize: ws, color: bg, opacity: clamp(sp * 1.4), whiteSpace: 'nowrap'}}>{word}</span>
        </div>
        {small(o.smallSize ?? 54, tail, cy + R + 60)}
      </>
    );
  } else if (mode === 'strike') {
    const fa = o.wasAt ?? o.start + 0.1, sa = o.strikeAt ?? fa + 0.8, ta = o.nowAt ?? sa + 0.45;
    const from = cleanWord(o.was || ''), to = cleanWord(o.now || '');
    let fs = o.size ?? 150;
    const fw0 = textMetrics(from, K.disp, 900, fs).w;
    if (fw0 > W * 0.84) fs *= (W * 0.84) / fw0;
    const fw = textMetrics(from, K.disp, 900, fs).w;
    const qf = qOut(prog(t, fa - 0.04, fa + 0.3)), qs = qOut(prog(t, sa, sa + 0.32)), qt = qOut(prog(t, ta - 0.04, ta + 0.4));
    let ts = fs * 0.95;
    const tw0 = textMetrics(to, K.serif, 600, ts, true).w;
    if (tw0 > W * 0.84) ts *= (W * 0.84) / tw0;
    const lead = timed(o.lead, o.start + 0.02);
    body = (
      <>
        {lead.length ? <div style={{position: 'absolute', left: 0, width: W, top: cy - fs * 1.35, textAlign: 'center', fontFamily: K.sans, fontWeight: 700, fontSize: o.smallSize ?? 54, color: ink,
          opacity: qOut(prog(t, lead[0].start - 0.04, lead[0].start + 0.3))}}>{lead.map((w) => w.text).join(' ')}</div> : null}
        <div style={{position: 'absolute', left: 0, width: W, top: cy - fs * 0.62, textAlign: 'center', fontFamily: K.disp, fontWeight: 900, fontSize: fs, lineHeight: 1.1, letterSpacing: '-0.035em',
          color: qs > 0.5 ? hexA(ink, lerp(1, 0.38, (qs - 0.5) * 2)) : ink, opacity: qf, transform: `translateY(${((1 - qf) * 20).toFixed(1)}px)`}}>{from}</div>
        <div style={{position: 'absolute', left: W / 2 - fw / 2 - 16, top: cy - fs * 0.02, width: (fw + 32) * qs, height: Math.max(8, fs * 0.075), background: key, transform: 'rotate(-3deg)', transformOrigin: '0 50%'}} />
        <div style={{position: 'absolute', left: 0, width: W, top: cy + fs * 0.55, textAlign: 'center', fontFamily: K.serif, fontStyle: 'italic', fontWeight: 600, fontSize: ts, color: key, lineHeight: 1.1,
          clipPath: `inset(-30% ${((1 - qt) * 100).toFixed(1)}% -30% -10%)`}}>{to}</div>
      </>
    );
  } else {
    const lines = (o.lines || []).filter((l) => l && l.text);
    const sz = o.lineSize ?? 92;
    // fit each line to the page
    const fitted = lines.map((l) => {
      const parts = richParts(l.text);
      const s0 = l.size ?? sz;
      const w = parts.reduce((a, w) => a + textMetrics(w.t, w.key ? K.serif : K.sans, w.key ? 600 : 800, w.key ? s0 * 1.45 : s0, w.key).w, 0) + s0 * 0.24 * (parts.length - 1);
      return {...l, size: w > W * 0.86 ? s0 * (W * 0.86) / w : s0};
    });
    const lh = fitted.map((l) => l.size * (richParts(l.text).some((w) => w.key) ? 1.5 : 1.12));
    const tot = lh.reduce((a, b) => a + b, 0);
    let y = cy - tot / 2;
    body = fitted.map((l, i) => {
      const top = y; y += lh[i];
      return <div key={i} style={{position: 'absolute', left: 0, width: W, top, height: lh[i], display: 'flex', justifyContent: 'center', alignItems: 'baseline', columnGap: l.size * 0.24}}>
        {inkWords(E, t, l, K, o.start + 0.1 + i * 0.6, {ink, key, gap: o.gap})}
      </div>;
    });
  }
  return (
    <Cut E={E} t={t} o={o} style={{background: bg, overflow: 'hidden'}}>
      {paper}
      {body}
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ NeonPage
export const NeonPage = ({E, t, o}) => {
  const K = ptk(E), W = E.width, H = E.height;
    const neon = o.neon || K.neon;
  const ic = o.icon && LINE_ICONS[o.icon.name || o.icon] ? {name: o.icon.name || o.icon, at: o.icon.at ?? o.start + 0.1} : null;
  const g = ic ? ignite(t, ic.at) : 0;
  const iy = H * (o.iconY ?? 0.33), isz = o.iconSize ?? 300;
  const ring = o.ring !== false && ic;
  const rp = ring ? sine(prog(t, ic.at + 0.1, ic.at + 0.9)) : 0;
  const lines = (o.lines || []).filter((l) => l && l.text);
  const sz = o.lineSize ?? 76;
  let y = H * (o.y ?? (ic ? 0.58 : 0.46)) - (lines.length * sz * 1.5) / 2;
  const glowTxt = `0 0 ${(sz * 0.12).toFixed(0)}px rgba(255,255,255,0.45), 0 0 ${(sz * 0.36).toFixed(0)}px rgba(255,255,255,0.18)`;
  return (
    <Cut E={E} t={t} o={o} style={{background: o.bg || 'radial-gradient(ellipse at 50% 38%, #15101A 0%, #07060A 55%, #030305 100%)', overflow: 'hidden'}}>
      {ic ? (
        <div style={{position: 'absolute', left: W / 2 - isz / 2, top: iy - isz / 2, width: isz, height: isz, opacity: g > 0 ? 0.3 + 0.7 * g : 0,
          filter: `drop-shadow(0 0 6px ${hexA('#FFFFFF', 0.8 * g)}) drop-shadow(0 0 22px ${hexA(neon, 0.9 * g)}) drop-shadow(0 0 60px ${hexA(neon, 0.6 * g)})`}}>
          <LineIcon name={ic.name} size={isz} color={'#FFE4E8'} p={1} stroke={1.3} />
        </div>
      ) : null}
      {ring ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `drop-shadow(0 0 10px ${hexA(neon, 0.9)}) drop-shadow(0 0 30px ${hexA(neon, 0.5)})`}}>
          <circle cx={W / 2} cy={iy} r={isz * 0.82} fill="none" stroke="#FFD6DC" strokeWidth="4" pathLength="1" strokeDasharray="1" strokeDashoffset={(1 - rp).toFixed(4)}
            transform={`rotate(-90 ${W / 2} ${iy})`} strokeLinecap="round" />
        </svg>
      ) : null}
      {lines.map((l, i) => {
        const parts = richParts(l.text);
        const base = l.at ?? o.start + 0.4 + i * 0.6;
        const top = y; y += sz * 1.5;
        return (
          <div key={i} style={{position: 'absolute', left: 0, width: W, top, display: 'flex', justifyContent: 'center', alignItems: 'baseline', columnGap: sz * 0.26}}>
            {parts.map((w, j) => {
              const at = base + j * (l.gap ?? o.gap ?? 0.14);
              if (w.key) {
                const gg = ignite(t, at - 0.03);
                return <span key={j} style={{fontFamily: K.serif, fontStyle: 'italic', fontWeight: 600, fontSize: sz * 1.5, color: '#FFE9EC', opacity: gg > 0 ? 0.35 + 0.65 * gg : 0,
                  textShadow: gg > 0 ? `0 0 4px #FFFFFF, 0 0 ${(sz * 0.14).toFixed(0)}px ${hexA(neon, gg)}, 0 0 ${(sz * 0.32).toFixed(0)}px ${hexA(neon, 0.85 * gg)}, 0 0 ${(sz * 0.7).toFixed(0)}px ${hexA(neon, 0.5 * gg)}` : 'none',
                  whiteSpace: 'nowrap', lineHeight: 1}}>{w.t}</span>;
              }
              const q = qOut(prog(t, at - 0.04, at + 0.26));
              return <span key={j} style={{fontFamily: K.sans, fontWeight: 700, fontSize: sz, color: '#FFFFFF', opacity: q, textShadow: glowTxt, whiteSpace: 'nowrap',
                transform: `translateY(${((1 - q) * 12).toFixed(1)}px)`, display: 'inline-block'}}>{w.t}</span>;
            })}
          </div>
        );
      })}
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ ParchPage
export const ParchPage = ({E, t, o}) => {
  const K = ptk(E), W = E.width, H = E.height;
    const ink = o.ink || K.sepia;
  const mode = o.mode || 'title';
  const ic = o.icon && LINE_ICONS[o.icon.name || o.icon] ? {name: o.icon.name || o.icon, at: o.icon.at ?? o.start + 0.1} : null;
  const bg = parchBg(K);
  let body;
  if (mode === 'ring') {
    const cy = H * (o.y ?? 0.45), R = o.radius ?? 370, cr = o.circle ?? 200;
    const ip = ic ? sine(prog(t, ic.at, ic.at + 0.8)) : 0;
    const cp = sine(prog(t, o.start + 0.05, o.start + 0.7));
    const ring = (o.ring || []).filter((r) => r && r.text);
    // each word sits on its angle, pushed out until its box clears the circle (a long word at 30 deg used to be
    // pulled in over the circle by the canvas edge), kept inside the canvas; the dashed line runs to the box edge
    const place = (r, i) => {
      const ang = ((r.angle ?? (i * 360) / ring.length - 90) * Math.PI) / 180, ca = Math.cos(ang), sa = Math.sin(ang);
      const fs = r.size ?? 84, tw = textMetrics(String(r.text), K.slab, 900, fs).w;
      const hw = Math.min(tw / 2 + 10, W / 2 - 30), hh = fs * 0.56, gap = o.gap ?? 34;
      let x = W / 2, y = cy;
      for (let dd = R; dd < R + 600; dd += 4) {
        x = clamp(W / 2 + ca * dd, 30 + hw, W - 30 - hw); y = cy + sa * dd;
        const ex = Math.max(0, Math.abs(x - W / 2) - hw), ey = Math.max(0, Math.abs(y - cy) - hh);
        if (Math.hypot(ex, ey) >= cr + gap) break;
      }
      const vx = x - W / 2, vy = y - cy, vl = Math.hypot(vx, vy) || 1, ux = vx / vl, uy = vy / vl;
      const edge = Math.min(Math.abs(ux) > 1e-3 ? hw / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-3 ? hh / Math.abs(uy) : 1e9);
      const l0 = cr + 14, l1 = Math.max(l0, vl - edge - 12);
      return {fs, x, y, hw, x1: W / 2 + ux * l0, y1: cy + uy * l0, x2: W / 2 + ux * l1, y2: cy + uy * l1};
    };
    const spots = ring.map(place);
    body = (
      <>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <circle cx={W / 2} cy={cy} r={cr} fill="none" stroke={ink} strokeWidth="5" pathLength="1" strokeDasharray="1" strokeDashoffset={(1 - cp).toFixed(4)} transform={`rotate(-90 ${W / 2} ${cy})`} />
          {ring.map((r, i) => {
            const at = r.at ?? o.start + 0.4 + i * 0.4;
            const lp = sine(prog(t, at - 0.2, at + 0.2));
            const {x1, y1, x2, y2} = spots[i];
            return <line key={i} x1={x1} y1={y1} x2={lerp(x1, x2, lp)} y2={lerp(y1, y2, lp)} stroke={ink} strokeWidth="3" strokeDasharray="10 9" />;
          })}
        </svg>
        {ic ? <div style={{position: 'absolute', left: W / 2 - cr * 0.62, top: cy - cr * 0.62, opacity: clamp(ip * 10)}}><LineIcon name={ic.name} size={cr * 1.24} color={ink} p={ip} stroke={1.5} /></div> : null}
        {ring.map((r, i) => {
          const at = r.at ?? o.start + 0.4 + i * 0.4;
          const q = qOut(prog(t, at - 0.04, at + 0.34));
          const {x, y, fs} = spots[i];
          return <div key={i} style={{position: 'absolute', left: x - 400, width: 800, top: y - fs * 0.6, textAlign: 'center', fontFamily: K.slab, fontWeight: 900, fontSize: fs,
            color: ink, opacity: q, transform: `scale(${(0.85 + 0.15 * q).toFixed(3)})`, whiteSpace: 'nowrap', lineHeight: 1.1}}>{r.text}</div>;
        })}
      </>
    );
  } else {
    const at = o.wordAt ?? o.start + 0.35;
    const word = cleanWord(o.word || '');
    let ws = o.size ?? 190;
    const tw = textMetrics(word, K.slab, 900, ws).w;
    if (tw > W * 0.84) ws *= (W * 0.84) / tw;
    const sp = springAt(t, at - 0.06, E.fps, {damping: 13, stiffness: 200});
    const ip = ic ? sine(prog(t, ic.at, ic.at + 0.8)) : 0;
    const tail = timed(o.tail, at + 0.5), lead = timed(o.lead, o.start + 0.05);
    const cy = H * (o.y ?? 0.5);
    body = (
      <>
        {ic ? <div style={{position: 'absolute', left: W / 2 - 110, top: cy - ws * 0.6 - (lead.length ? (o.smallSize ?? 60) * 1.3 + 40 : 0) - 290, opacity: clamp(ip * 10)}}><LineIcon name={ic.name} size={220} color={ink} p={ip} stroke={1.4} /></div> : null}
        {lead.length ? <div style={{position: 'absolute', left: 0, width: W, top: cy - ws * 0.6 - 40 - (ic ? 0 : 20), textAlign: 'center', fontFamily: K.accent, fontStyle: 'italic', fontSize: o.smallSize ?? 60, color: ink,
          opacity: qOut(prog(t, lead[0].start - 0.04, lead[0].start + 0.35)), transform: 'translateY(-100%)'}}>{lead.map((w) => w.text).join(' ')}</div> : null}
        <div style={{position: 'absolute', left: 0, width: W, top: cy - ws * 0.6, textAlign: 'center', fontFamily: K.slab, fontWeight: 900, fontSize: ws, color: ink, lineHeight: 1.15,
          opacity: clamp(sp * 2), transform: `scale(${(0.8 + 0.2 * Math.min(1.05, sp)).toFixed(4)})`, letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>{caseTitle(word)}</div>
        {tail.length ? <div style={{position: 'absolute', left: 0, width: W, top: cy + ws * 0.62 + 10, textAlign: 'center', fontFamily: K.accent, fontStyle: 'italic', fontSize: o.smallSize ?? 60, color: ink,
          opacity: qOut(prog(t, tail[0].start - 0.04, tail[0].start + 0.35))}}>{tail.map((w) => w.text).join(' ')}</div> : null}
      </>
    );
  }
  return (
    <Cut E={E} t={t} o={o} style={{overflow: 'hidden'}}>
      {bg}
      {body}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(40,24,8,0.45) 100%)'}} />
    </Cut>
  );
};
const caseTitle = (s) => String(s || '').replace(/(^|[\s\-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

// ------------------------------------------------------------------------------------------------ DuoPage
export const DuoPage = ({E, t, o}) => {
  const K = ptk(E), W = E.width, H = E.height;
    const a = o.a || {}, b = o.b || {};
  const aAt = a.at ?? o.start + 0.1, bAt = b.at ?? o.cutAt ?? o.start + 1.2, cut = o.cutAt ?? bAt;
  const fam = o.font || K.disp, wt = o.weight || 800;
  const fit = (txt, s0, italic, f2 = fam, w2 = wt) => { const w = textMetrics(txt, f2, w2, s0, italic).w; return w > W * 0.84 ? s0 * (W * 0.84) / w : s0; };
  const at = String(a.text || ''), bt = String(b.text || '');
  const sa = fit(at, o.size ?? 120, false), sb = fit(bt, (o.size ?? 120) * 1.1, true, K.serif, 600);
  const qa = qOut(prog(t, aAt - 0.04, aAt + 0.3)), qb = qOut(prog(t, bAt - 0.04, bAt + 0.36));
  const dim = lerp(1, 0.34, sine(prog(t, cut, cut + 0.3)));
  const lp = sine(prog(t, cut - 0.1, cut + 0.35));
  const dark = o.tone !== 'light';
  const ink = dark ? '#F3F0EA' : K.pageInk, key = o.key || (dark ? K.key2 : K.crimson);
  return (
    <Cut E={E} t={t} o={o} style={{background: o.bg || (dark ? '#09090B' : K.page), overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, width: W, top: H * 0.36 - sa * 0.6, textAlign: 'center', fontFamily: fam, fontWeight: wt, fontSize: sa, color: ink, letterSpacing: '-0.03em',
        opacity: qa * dim, transform: `translateY(${((1 - qa) * 20).toFixed(1)}px)`, whiteSpace: 'nowrap', lineHeight: 1.2}}>{at}</div>
      <div style={{position: 'absolute', left: W / 2 - 190 * lp, width: 380 * lp, top: H * 0.5 - 2, height: 4, background: key}} />
      <div style={{position: 'absolute', left: 0, width: W, top: H * 0.62 - sb * 0.6, textAlign: 'center', fontFamily: K.serif, fontStyle: 'italic', fontWeight: 600, fontSize: sb, color: key,
        clipPath: `inset(-30% ${((1 - qb) * 100).toFixed(1)}% -30% -10%)`, whiteSpace: 'nowrap', lineHeight: 1.2}}>{bt}</div>
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ Signature
export const Signature = ({E, t, o}) => {
  const K = ptk(E), W = E.width, H = E.height;
  const at = o.at ?? o.start + 0.2;
  const k = env(t, {...o, exit: o.exit || 'fade'});
  if (k <= 0.001 || !o.text) return null;
  const q = sine(prog(t, at, at + (o.dur ?? 1.3)));
  const qs = qOut(prog(t, at + 0.8, at + 1.3));
  let fs = o.size ?? 190;
  const tw = textMetrics(o.text, K.script, 400, fs).w;
  if (tw > W * 0.84) fs *= (W * 0.84) / tw;
  const cy = H * (o.y ?? 0.72);
  return (
    <AbsoluteFill style={{opacity: k, pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.5) 100%)'}} />
      <div style={{position: 'absolute', left: 0, width: W, top: cy - fs * 0.6, textAlign: 'center', fontFamily: K.script, fontSize: fs, color: '#FFFFFF', lineHeight: 1.2,
        clipPath: `inset(-40% ${((1 - q) * 100).toFixed(1)}% -40% -10%)`, textShadow: '0 4px 24px rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>{o.text}</div>
      {o.sub ? <div style={{position: 'absolute', left: 0, width: W, top: cy + fs * 0.58, textAlign: 'center', fontFamily: K.sans, fontWeight: 600, fontSize: 34, letterSpacing: '0.32em',
        color: 'rgba(255,255,255,0.85)', opacity: qs, textTransform: 'uppercase'}}>{o.sub}</div> : null}
    </AbsoluteFill>
  );
};

export const OVERLAYS = {Plate, Wide, Mono, Statement, InkPage, NeonPage, ParchPage, DuoPage, Signature};
export const CAPTIONS = {};
export const LAYERS = {};
export const FOOTAGE = {};
