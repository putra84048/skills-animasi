// REELS KIT (v4.0) - the grammar of today's talking-head Reels edits, kept simple and elegant:
//   duo captions    a small phrase line + ONE key word set big (the word that carries the line), word-synced
//   PageCut         a clean cutaway page (light or dark): the footage shrinks into a circle, a few words in mixed type,
//                   simple line icons; it grows back into the frame
//   BlurBeat        the frame pushes in and goes soft, one word lands in a solid box (the emphasis beat)
//   IconRow         two to four line icons drawn on their words, over the speaker
//   NameStrip       a quiet name / role strip (user copy only)
// Shared by CLEAN, SPOTLIGHT, BOLD, CALM and PODCAST - each style gives it different colours, type and pacing.
// Every element is a pure function of t; no gradients as decoration; motion eased with real motion blur where it moves fast.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {bezier, clamp, dirBlur, ease, lerp, prog, shutterBlur} from '../lib/anim.js';
import {Footage, faceOnCanvas} from '../components/Footage.jsx';
import {measureText} from '../components/Depth.jsx';
import {originalColour} from '../lib/kit.js';
import {LINE_ICONS} from './line-icons.js';

const qOut = bezier(0.22, 1, 0.36, 1);
const qIn = bezier(0.64, 0, 0.78, 0);
const inOut = bezier(0.65, 0, 0.35, 1);
// page morphs, fades and zooms use the sine in-out curve: peak speed only 1.57x the average, so nothing reads as a snap
const sine = (p) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(p));
const speed = (f, t) => Math.abs(f(t + 1 / 120) - f(t - 1 / 120)) * 60;

const hexA = (hex, a) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return hex;
  const n = parseInt(m[1], 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
// style tokens with fallbacks, so every element renders in every style
const tok = (E) => {
  const C = E.style.colors || {}, F = E.style.fonts || {}, R = E.style.reels || {};
  return {
    page: C.page || '#F5F4F0', pageInk: C.pageInk || '#1E2421', dark: C.dark || '#111312', darkInk: C.darkInk || '#F3F0EA',
    key: C.key || C.accent || '#FFD84D', accent: C.accent || '#FFD84D', box: C.box || '#E23B2E', boxInk: C.boxInk || '#FFFFFF',
    muted: C.muted || '#8B908D', paper: C.paper || '#FFFFFF',
    sans: F.body || 'Montserrat', sansW: F.bodyWeight || 600, disp: F.display || 'Montserrat', dispW: F.displayWeight || 800,
    serif: F.serif || 'InstrumentSerif',
    pageKey: C.pageKey || C.accent || '#2F6B5E',   // the key colour on a LIGHT page (yellow does not read on white)
    glow: R.glow ?? 0.5, shade: R.shade ?? 0.5, pageTone: R.page || 'light', iconStroke: R.iconStroke ?? 1.6,
    iconTone: R.iconTone || 'paper', beatDim: R.beatDim ?? 0.3,
  };
};
const legible = (a) => (a > 0 ? [`0 2px ${(10 * a + 4).toFixed(0)}px rgba(0,0,0,${(0.5 * a).toFixed(2)})`, `0 1px 2px rgba(0,0,0,${(0.35 * a).toFixed(2)})`,
  a >= 0.8 ? `0 0 3px rgba(0,0,0,${(0.45 * a).toFixed(2)})` : null].filter(Boolean).join(', ') : 'none');
const clean = (s) => String(s || '').replace(/^[“"']+|[.,!?;:”"']+$/g, '');

// ------------------------------------------------------------------------------------------------ duo captions
// The page's emphasis run (consecutive `emph` words, from "emphasize" in creative.json) is the KEY: set big in the key
// colour (optional glow) between the small words before and after it. A page with no key is one small line.
// Style keys (style.captions): small (40), size (key, 92), hookSize, plain (50), smallFont "sans" | "serif",
// smallItalic, keyCase "upper" | "asis", keyTrack, glow (0..1, style.reels.glow), shade (legibility shadow 0..1).
const splitKey = (words) => {
  const a = words.findIndex((w) => w.emph);
  if (a < 0) return {pre: words, key: [], post: []};
  let b = a; while (b + 1 < words.length && words[b + 1].emph) b++;
  return {pre: words.slice(0, a), key: words.slice(a, b + 1), post: words.slice(b + 1)};
};
const WordsLine = ({t, words, size, family, weight, italic, color, shade, maxW, upper}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.27, rowGap: 0, maxWidth: maxW,
    fontFamily: family, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.12, color,
    textShadow: legible(shade), letterSpacing: '-0.005em'}}>
    {words.map((w, k) => {
      const p = qOut(prog(t, w.start - 0.05, w.start + 0.17));
      if (p <= 0) return <span key={k} style={{opacity: 0}}>{upper ? w.text.toUpperCase() : w.text}</span>;
      return (
        <span key={k} style={{display: 'inline-block', opacity: p, transform: `translateY(${((1 - p) * size * 0.3).toFixed(1)}px)`,
          filter: p < 0.98 ? `blur(${((1 - p) * 5).toFixed(1)}px)` : 'none'}}>{upper ? w.text.toUpperCase() : w.text}</span>
      );
    })}
  </div>
);
const DuoCaption = ({E, t, page, S, size, maxW, fadeOut, isHook}) => {
  const K = tok(E);
  const shade = S.shade ?? K.shade;
  const {pre, key, post} = splitKey(page.words);
  const sFam = S.smallFont === 'serif' ? K.serif : K.sans;
  const sW = S.smallFont === 'serif' ? 400 : (S.smallWeight || K.sansW);
  const small = (S.small ?? 46) * (S.smallFont === 'serif' ? 1.14 : 1);   // serif x-height is smaller: set it larger
  if (!key.length) {
    return (
      <div style={{opacity: fadeOut}}>
        <WordsLine t={t} words={page.words} size={S.plain ?? 54} family={K.sans} weight={S.plainWeight || 700} color={S.text || '#FFFFFF'}
          shade={shade} maxW={maxW} />
      </div>
    );
  }
  const upper = (S.keyCase || 'upper') === 'upper';
  // keyFont "serif": the key word in the style's serif (e.g. Playfair Display Italic over a plain sans line)
  const kFam = S.keyFont === 'serif' ? K.serif : K.disp;
  const kW = S.keyFont === 'serif' ? (S.keyWeight || (E.style.fonts || {}).serifWeight || 600) : (S.keyWeight || K.dispW);
  const keyWords = key.map((w) => ({...w, text: clean(w.text)}));
  const keyTxt = keyWords.map((w) => (upper ? w.text.toUpperCase() : w.text)).join(' ');
  let ks = isHook ? (S.hookSize ?? size * 1.12) : size;
  const kw = measureText(keyTxt, kFam, kW, ks) * (upper ? 1.04 : 1) * (S.keyItalic ? 1.04 : 1);
  if (kw > maxW) ks = ks * maxW / kw;
  const glow = S.glow ?? K.glow;
  const k0 = keyWords[0].start;
  const flash = 1 - ease.out(prog(t, k0 + 0.05, k0 + 0.7));   // the glow blooms as the word lands, then settles
  const kc = S.key || K.key;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: fadeOut, rowGap: small * 0.12}}>
      {pre.length ? <WordsLine t={t} words={pre} size={small} family={sFam} weight={sW} italic={S.smallItalic} color={S.text || '#FFFFFF'}
        shade={shade} maxW={maxW} /> : null}
      <div style={{display: 'flex', justifyContent: 'center', columnGap: ks * 0.24, fontFamily: kFam, fontWeight: kW, fontSize: ks,
        lineHeight: 0.98, color: kc, letterSpacing: S.keyTrack ?? (upper ? '0.005em' : '-0.015em'), whiteSpace: 'nowrap',
        fontStyle: S.keyItalic ? 'italic' : 'normal'}}>
        {keyWords.map((w, k) => {
          const p = prog(t, w.start - 0.08, w.start + 0.3);
          const pe = qOut(p);
          if (p <= 0) return <span key={k} style={{opacity: 0}}>{upper ? w.text.toUpperCase() : w.text}</span>;
          const g = glow * (0.85 + 0.25 * flash);
          const sh = [glow > 0 ? `0 0 ${(ks * 0.2).toFixed(0)}px ${hexA(kc, 0.42 * g)}` : null, glow > 0 ? `0 0 ${(ks * 0.05).toFixed(0)}px ${hexA(kc, 0.5 * g)}` : null,
            shade > 0 ? `0 ${(ks * 0.03).toFixed(0)}px ${(ks * 0.1).toFixed(0)}px rgba(0,0,0,${(0.42 * shade).toFixed(2)})` : null].filter(Boolean).join(', ');
          return (
            <span key={k} style={{display: 'inline-block', opacity: clamp(p * 2), transform: `scale(${lerp(0.88, 1, pe).toFixed(4)})`,
              transformOrigin: '50% 70%', filter: pe < 0.97 ? `blur(${((1 - pe) * 8).toFixed(1)}px)` : 'none', textShadow: sh || 'none'}}>
              {upper ? w.text.toUpperCase() : w.text}
            </span>
          );
        })}
      </div>
      {post.length ? <WordsLine t={t} words={post} size={small * 0.92} family={sFam} weight={sW} italic={S.smallItalic} color={S.text || '#FFFFFF'}
        shade={shade} maxW={maxW} /> : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ line icons
// Lucide line icons (ISC). Drawn on: every stroke writes itself in `draw` s, then holds.
export const LineIcon = ({name, size = 96, color = '#FFFFFF', p = 1, stroke = 1.6, glow = 0}) => {
  const nodes = LINE_ICONS[name];
  if (!nodes) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      style={{overflow: 'visible', filter: glow > 0 ? `drop-shadow(0 0 ${(size * 0.08 * glow).toFixed(1)}px ${hexA(color, 0.55)})` : 'none'}}>
      {nodes.map(([tag, attrs], k) => React.createElement(tag, {key: k, ...attrs, pathLength: 1, strokeDasharray: 1,
        strokeDashoffset: (1 - clamp(p)).toFixed(4)}))}
    </svg>
  );
};

// inline mixed type for page lines: *word* = key colour, _word_ = serif italic, ~word~ = muted
const richParts = (text) => {
  const out = []; let mode = null;
  for (const raw of String(text || '').split(/\s+/).filter(Boolean)) {
    let w = raw, m = mode;
    const open = /^[*_~]/.exec(w);
    if (!m && open) { m = {'*': 'key', '_': 'serif', '~': 'muted'}[open[0]]; w = w.slice(1); }
    const close = /[*_~]([.,!?;:]*)$/.exec(w);
    let next = m;
    if (m && close) { w = w.slice(0, close.index) + close[1]; next = null; }
    out.push({t: w, key: m === 'key', serif: m === 'serif', muted: m === 'muted'});
    mode = next;
  }
  return out;
};

// ------------------------------------------------------------------------------------------------ PageCut
// {start, end, tone "light" | "dark" (style default), bg (hex), y (centre of the block, 0.44 H),
//  lines:[{text (spoken words; *key words*, _serif words_, ~muted words~), at, size (64), weight, font "sans" | "serif" | "display",
//          italic, color "ink" | "key" | "muted" | hex}],
//  face: {size (440), pos (row index among the lines where the circle sits, 1)} | false,
//  icons:[{name, at, label?}], iconSize (120), iconsPos (row index, end),
//  enter "shrink" (the footage folds into the circle; default with a face) | "fade" | "cut", exit "grow" | "fade" | "cut"}
// Layer: top. The captions step aside for its window (style-config hide_captions).
const labelW = (K, txt, size) => (txt ? measureText(txt, K.sans, 600, size) + 24 : 0);
const IconCell = ({K, ic, size, col, p, glow, labelSize, w}) => (
  <div style={{width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: clamp(p * 3),
    transform: `translateY(${((1 - qOut(p)) * 16).toFixed(1)}px)`}}>
    <LineIcon name={ic.name} size={size} color={col} p={ease.smooth(p)} stroke={K.iconStroke} glow={glow} />
    {ic.label ? <div style={{marginTop: 14, fontFamily: K.sans, fontWeight: 600, fontSize: labelSize, color: col, whiteSpace: 'nowrap',
      opacity: clamp((p - 0.35) * 2.5)}}>{ic.label}</div> : null}
  </div>
);
export const PageCut = ({E, t, o}) => {
  const K = tok(E), W = E.width, H = E.height;
  const start = o.start, end = o.end ?? start + 2.6;
  const dark = (o.tone || K.pageTone) === 'dark';
  const bg = o.bg || (dark ? K.dark : K.page), ink = o.ink || (dark ? K.darkInk : K.pageInk);
  const keyC = dark ? K.key : K.pageKey;
  const hasFace = o.face !== false && o.face != null;
  const enter = o.enter || (hasFace ? 'shrink' : 'fade');
  const exit = o.exit || (hasFace ? 'grow' : 'fade');
  const eD = enter === 'cut' ? 0 : (o.enterDur ?? (enter === 'shrink' ? 0.8 : 0.45));
  const xD = exit === 'cut' ? 0 : (o.exitDur ?? (exit === 'grow' ? 0.75 : 0.42));
  const pinF = (x) => (eD ? sine(prog(x, start, start + eD)) : (x >= start ? 1 : 0));
  const poutF = (x) => (xD ? sine(prog(x, end - xD, end)) : (x >= end ? 1 : 0));
  const pin = pinF(t), pout = poutF(t);
  if (t < start || t > end + 0.001) return null;
  // ---- rows: lines, the face circle and the icon row, stacked and centred on y
  const lines = (o.lines || []).filter((l) => l && l.text);
  const F = o.face && typeof o.face === 'object' ? o.face : {};
  const D = F.size || 520;
  const icons = (o.icons || []).filter((i) => i && LINE_ICONS[i.name]);
  const isz = o.iconSize || 120, ils = o.labelSize || 38;
  const rows = lines.map((l, i) => ({kind: 'line', l, i}));
  if (hasFace) rows.splice(clamp(F.pos ?? 1, 0, rows.length), 0, {kind: 'face'});
  if (icons.length) rows.splice(clamp(o.iconsPos ?? rows.length, 0, rows.length), 0, {kind: 'icons'});
  const lh = (l) => (l.size || 64) * 1.14;
  const hOf = (r) => (r.kind === 'face' ? D : r.kind === 'icons' ? isz + (icons.some((i) => i.label) ? ils + 16 : 0) : lh(r.l));
  const gap = o.gap ?? 30;
  const total = rows.reduce((acc, r) => acc + hOf(r), 0) + gap * Math.max(0, rows.length - 1);
  let yy = (o.y ?? H * 0.44) - total / 2;
  const placed = rows.map((r) => { const y = yy; yy += hOf(r) + gap; return {...r, y, h: hOf(r)}; });
  const faceRow = placed.find((r) => r.kind === 'face');
  // text leaves BEFORE the picture grows back (never under the moving footage)
  // grow: the words leave first and are gone just as the picture starts to open (never fading over the face);
  // fade/cut: the whole page leaves together
  const tOut = exit === 'grow' ? 1 - sine(prog(t, end - xD - 0.35, end - xD + 0.05)) : 1;
  // ---- the footage copy: the full frame folds into a rounded card, the card into the circle (and back)
  let footage = null;
  if (hasFace) {
    const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.4, h: 300};
    const r = D / 2, cx = W / 2, cy = faceRow.y + r;
    const s1 = clamp((D * 0.92) / Math.max(60, f.h * 1.55), 0.08, 1.6);
    const mF = (x) => (enter === 'shrink' ? pinF(x) : 1) * (exit === 'grow' ? 1 - poutF(x) : 1);
    const m = mF(t);
    const s = lerp(1, s1, m);
    const fx = lerp(f.x, cx, m), fy = lerp(f.y, cy + r * 0.05, m);       // where the face point lands
    const tx = fx - s * f.x, ty = fy - s * f.y;                          // footage transform
    // card (screen coords) shrinks from the frame to the circle's box; kept inside the footage so no edge shows
    const mc = m;   // the card and the picture inside it move on the same curve (no card racing ahead of the footage)
    let x0 = lerp(0, cx - r, mc), y0 = lerp(0, cy - r, mc), x1 = lerp(W, cx + r, mc), y1 = lerp(H, cy + r, mc);
    x0 = Math.max(x0, tx); y0 = Math.max(y0, ty); x1 = Math.min(x1, tx + s * W); y1 = Math.min(y1, ty + s * H);
    const rad = lerp(0, Math.min(x1 - x0, y1 - y0) / 2, Math.pow(m, 1.6));
    const mv = speed(mF, t) * Math.hypot(cx - f.x, cy - f.y);
    footage = (
      <>
        {m > 0.6 && !dark ? <div style={{position: 'absolute', left: cx - r, top: cy - r, width: D, height: D, borderRadius: '50%',
          boxShadow: `0 ${(D * 0.035).toFixed(0)}px ${(D * 0.08).toFixed(0)}px rgba(20,24,22,${(0.14 * clamp((m - 0.6) / 0.4)).toFixed(3)})`}} /> : null}
        <AbsoluteFill style={{clipPath: `inset(${y0.toFixed(1)}px ${(W - x1).toFixed(1)}px ${(H - y1).toFixed(1)}px ${x0.toFixed(1)}px round ${rad.toFixed(1)}px)`,
          filter: mv > 500 ? dirBlur(0, Math.min(14, shutterBlur(mv) * 0.5)) : 'none'}}>
          <AbsoluteFill style={{transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(5)})`, transformOrigin: '0 0'}}>
            <Footage E={E} t={t} />
          </AbsoluteFill>
        </AbsoluteFill>
      </>
    );
  }
  // The page is opaque from its first frame when the footage folds into it: at m = 0 the card IS the full frame, so the
  // page behind it is hidden, and nothing ghosts through a half-faded page. Fades fade the whole page (picture included).
  const wholeOp = (enter === 'fade' ? pin : 1) * (exit === 'fade' ? 1 - pout : 1);
  const vig = dark ? 'rgba(255,255,255,0.045)' : null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: wholeOp}}>
      <AbsoluteFill style={{background: bg}}>
        {/* a barely-there pool of light behind the words, like a lit backdrop (not a decorative gradient) */}
        {vig ? <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 45% at 50% ${((o.y ?? H * 0.44) / H * 100).toFixed(0)}%, ${vig}, rgba(0,0,0,0) 70%)`}} /> : null}
      </AbsoluteFill>
      {footage}
      {placed.map((r, n) => {
        if (r.kind === 'line') {
          const l = r.l;
          const at = l.at ?? start + 0.3 + r.i * 0.22;
          const a0 = Math.max(at, start + eD * (enter === 'shrink' ? 0.88 : 0.6));   // never over the card while it is still folding
          const p = qOut(prog(t, a0 - 0.04, a0 + 0.4));
          if (p <= 0) return null;
          const fam = l.font === 'serif' ? K.serif : l.font === 'display' ? K.disp : K.sans;
          const wt = l.weight || (l.font === 'serif' ? 400 : l.font === 'display' ? K.dispW : 700);
          const plain = richParts(l.text).map((w) => w.t).join(' ');
          const nat = measureText(plain, fam, wt, l.size || 64) * 1.06;
          const size = Math.min(l.size || 64, (l.size || 64) * (W - 150) / Math.max(1, nat));
          const base = l.color === 'key' ? keyC : l.color === 'muted' ? K.muted : (l.color && l.color.startsWith('#') ? l.color : ink);
          return (
            <div key={n} style={{position: 'absolute', left: 60, right: 60, top: r.y, height: r.h, display: 'flex', justifyContent: 'center',
              alignItems: 'center', columnGap: size * 0.26, opacity: p * tOut, transform: `translateY(${((1 - p) * 24).toFixed(1)}px)`,
              filter: p < 0.98 ? `blur(${((1 - p) * 7).toFixed(1)}px)` : 'none', fontFamily: fam, fontWeight: wt, fontSize: size, lineHeight: 1,
              fontStyle: l.italic ? 'italic' : 'normal', color: base, letterSpacing: l.font === 'serif' ? '0' : '-0.015em', whiteSpace: 'nowrap'}}>
              {richParts(l.text).map((w, j) => (
                <span key={j} style={{color: w.key ? keyC : w.muted ? K.muted : undefined,
                  fontFamily: w.serif ? K.serif : undefined, fontStyle: w.serif ? 'italic' : undefined, fontWeight: w.serif ? 400 : undefined,
                  fontSize: w.serif && l.font !== 'serif' ? size * 1.08 : undefined,
                  textShadow: w.key && dark && K.glow > 0 ? `0 0 ${(size * 0.22).toFixed(0)}px ${hexA(keyC, 0.4 * K.glow)}` : 'none'}}>{w.t}</span>
              ))}
            </div>
          );
        }
        if (r.kind === 'icons') {
          const ws = icons.map((ic) => Math.max(isz, labelW(K, ic.label, ils)));
          const gp = o.iconGap ?? isz * 0.35;
          const rowW = ws.reduce((x, y) => x + y, 0) + gp * (ws.length - 1);
          return (
            <div key={n} style={{position: 'absolute', left: W / 2 - rowW / 2, top: r.y, display: 'flex', columnGap: gp, opacity: tOut}}>
              {icons.map((ic, j) => {
                const at = Math.max(ic.at ?? start + 0.4 + j * 0.25, start + eD * (enter === 'shrink' ? 0.88 : 0.6));
                const p = prog(t, at - 0.05, at + 0.5);
                const col = ic.color === 'key' ? keyC : ic.color === 'muted' ? K.muted : ink;
                return p <= 0 ? <div key={j} style={{width: ws[j]}} />
                  : <IconCell key={j} K={K} ic={ic} size={isz} col={col} p={p} glow={dark ? K.glow : 0} labelSize={ils} w={ws[j]} />;
              })}
            </div>
          );
        }
        return null;
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ BlurBeat
// {start, end (~1-1.6 s), text (spoken, the box line), textAt, big (spoken, set huge under it), bigAt, y (0.47 H),
//  zoom (1.2), blur (24), size (58), bigSize (150), tone "box" (solid box colour) | "key" (box in the key colour)}
// Layer: above (under the captions? no - the captions step aside for its window).
export const BlurBeat = ({E, t, o}) => {
  const K = tok(E), W = E.width, H = E.height;
  const start = o.start, end = o.end ?? start + 1.3;
  const pin = sine(prog(t, start, start + (o.inDur ?? 0.5))), pout = sine(prog(t, end - (o.outDur ?? 0.42), end));
  const k = pin * (1 - pout);
  if (k <= 0.002) return null;
  const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.4};
  const z = 1 + ((o.zoom ?? 1.08) - 1) * k;
  const bl = (o.blur ?? 18) * k;
  const dim = originalColour(E) ? 1 : 1 - (o.dim ?? K.beatDim) * k;
  const y = o.y ?? H * 0.47;
  const size = o.size || 64, bs = o.bigSize || 150;
  const boxC = o.tone === 'key' ? K.key : K.box, boxInk = o.tone === 'key' ? '#111111' : K.boxInk;
  const ta = o.textAt ?? start + 0.12;
  const pt = qOut(prog(t, ta, ta + 0.26));
  const txt = String(o.text || '');
  const tw = txt ? measureText(txt, K.disp, 800, size) * 1.06 + size * 0.7 : 0;
  const ba = o.bigAt ?? ta + 0.25;
  const pb = prog(t, ba - 0.04, ba + 0.32), pbe = ease.snappy(pb);
  const big = String(o.big || '');
  let bsz = bs; const bw = big ? measureText(big.toUpperCase(), K.disp, K.dispW, bs) * 1.04 : 0;
  if (bw > W - 120) bsz = bs * (W - 120) / bw;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: clamp(k * 2.5)}}>
      <AbsoluteFill style={{transform: `scale(${z.toFixed(4)})`, transformOrigin: `${f.x.toFixed(0)}px ${f.y.toFixed(0)}px`,
        filter: `blur(${bl.toFixed(1)}px) brightness(${dim.toFixed(3)})`}}>
        <Footage E={E} t={t} />
      </AbsoluteFill>
      {txt && pt > 0 ? (
        <div style={{position: 'absolute', left: W / 2 - tw / 2, top: y - size * 0.78, width: tw, height: size * 1.4,
          clipPath: `inset(0 ${((1 - pt) * 100).toFixed(2)}% 0 0)`, background: boxC, display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: 1 - pout}}>
          <span style={{fontFamily: K.disp, fontWeight: 800, fontStyle: 'italic', fontSize: size, color: boxInk, whiteSpace: 'nowrap',
            transform: `translateX(${((1 - pt) * -18).toFixed(1)}px)`}}>{txt}</span>
        </div>
      ) : null}
      {big && pb > 0 ? (
        <div style={{position: 'absolute', left: 0, width: W, top: y + size * 0.95, textAlign: 'center', fontFamily: K.disp, fontWeight: K.dispW,
          fontSize: bsz, lineHeight: 1, color: K.key, opacity: clamp(pb * 2.2) * (1 - pout), transform: `scale(${lerp(0.86, 1, pbe).toFixed(4)})`,
          filter: pbe < 0.97 ? `blur(${((1 - pbe) * 10).toFixed(1)}px)` : 'none',
          textShadow: [K.glow > 0 ? `0 0 ${(bsz * 0.16).toFixed(0)}px ${hexA(K.key, 0.45 * K.glow)}` : null, legible(Math.max(0.6, K.shade))].filter(Boolean).join(', ')}}>{big.toUpperCase()}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ IconRow
// {start, end, items:[{name, at, label?}], y (top; default above the head), size (120), gap, labelSize (38),
//  tone "paper" | "key" | "ink" (style reels.iconTone), glow (style)} - simple line icons for a spoken list. Layer: below.
export const IconRow = ({E, t, o}) => {
  const K = tok(E), W = E.width, H = E.height;
  const items = (o.items || []).filter((i) => i && LINE_ICONS[i.name]);
  if (!items.length) return null;
  const end = o.end ?? E.duration;
  const out = sine(prog(t, end - 0.4, end));
  const size = o.size || 120, ls = o.labelSize || 38;
  const ws = items.map((ic) => Math.max(size, labelW(K, ic.label, ls)));
  const gap = o.gap ?? size * 0.3;
  const rowW = ws.reduce((x, y) => x + y, 0) + gap * (ws.length - 1);
  const y = o.y ?? 300;
  const tone = o.tone || K.iconTone;
  const col = tone === 'key' ? K.key : tone === 'ink' ? K.pageInk : K.paper;
  return (
    <div style={{position: 'absolute', left: W / 2 - rowW / 2, top: y, display: 'flex', columnGap: gap, opacity: 1 - out,
      transform: `translateY(${(out * -16).toFixed(1)}px)`, filter: tone === 'paper' ? `drop-shadow(0 2px 8px rgba(0,0,0,${(0.35 * K.shade).toFixed(2)}))` : 'none'}}>
      {items.map((ic, j) => {
        const at = ic.at ?? o.start + j * 0.3;
        const p = prog(t, at - 0.05, at + 0.5);
        return p <= 0 ? <div key={j} style={{width: ws[j]}} />
          : <IconCell key={j} K={K} ic={ic} size={size} col={col} p={p} glow={tone === 'ink' ? 0 : (o.glow ?? K.glow)} labelSize={ls} w={ws[j]} />;
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ NameStrip
// {start, end, name, role?, copy: "user", side "left" | "right", y (0.6 H)} - the speaker's name as they typed it.
export const NameStrip = ({E, t, o}) => {
  const K = tok(E), W = E.width, H = E.height;
  const end = o.end ?? o.start + 3;
  const p = qOut(prog(t, o.start, o.start + 0.5)), out = sine(prog(t, end - 0.4, end));
  if (p <= 0 || out >= 1) return null;
  const right = o.side === 'right';
  const ns = o.size || 46, rs = Math.round(ns * 0.62);
  const y = o.y ?? H * 0.6;
  return (
    <div style={{position: 'absolute', [right ? 'right' : 'left']: 66, top: y, display: 'flex', flexDirection: 'column',
      alignItems: right ? 'flex-end' : 'flex-start', opacity: 1 - out, clipPath: `inset(-20% ${right ? 0 : (1 - p) * 100}% -20% ${right ? (1 - p) * 100 : 0}%)`}}>
      <div style={{display: 'flex', alignItems: 'center', columnGap: 14}}>
        {!right ? <div style={{width: 6, height: ns * 0.95, background: K.key}} /> : null}
        <span style={{fontFamily: K.disp, fontWeight: 800, fontSize: ns, color: '#FFFFFF', textShadow: legible(0.7), whiteSpace: 'nowrap'}}>{o.name}</span>
        {right ? <div style={{width: 6, height: ns * 0.95, background: K.key}} /> : null}
      </div>
      {o.role ? <span style={{marginTop: 6, [right ? 'marginRight' : 'marginLeft']: 20, fontFamily: K.sans, fontWeight: 500, fontSize: rs,
        color: 'rgba(255,255,255,0.86)', textShadow: legible(0.7), whiteSpace: 'nowrap'}}>{o.role}</span> : null}
    </div>
  );
};

export const OVERLAYS = {PageCut, BlurBeat, IconRow, NameStrip};
export const CAPTIONS = {duo: DuoCaption};
export const LAYERS = {};
export const FOOTAGE = {};
