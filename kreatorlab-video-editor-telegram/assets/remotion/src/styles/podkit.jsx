// PODCAST KIT (v2.3) - the shared caption looks and colour washes of the six podcast-clip styles:
//   RENUNG  rasi captions    ONE big lowercase word on the chest, the small words around it like a constellation
//   KENANG  rasi + serif     the same, warm: the tail words in a serif italic
//   TINTA   tinta captions   bold sans words with the key run in a crimson serif italic, flowing on one baseline
//   PIJAR   pijar captions   1-3 glowing words on the chest; the key word is a neon tube that ignites
//   KUPAS   kupas captions   a heavy soft serif in Title Case, stacked like a staircase, the key words yellow
//           label captions   (caption zone variant "label") the line in white italic on a red label box
//   SAYUP   sayup captions   a small serif-italic line over ONE heavy sans line (+ a tiny serif footnote)
// plus Wash: the style's colour layers over the footage (style-config pod.wash), dropped for "colour": "original".
// Everything is a pure function of t. Pages and their words come from the planner (edit.json captions).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog, springAt} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {cleanWord, hexA, qOut, sine, textMetrics} from './zoomkit.js';

// ------------------------------------------------------------------------------------------------ tokens
export const ptk = (E) => {
  const C = E.style.colors || {}, F = E.style.fonts || {}, P = E.style.pod || {};
  return {
    key: C.key || C.accent || '#FFFFFF', key2: C.key2 || C.accent2 || '#FFD84A', paper: C.paper || '#FFFFFF',
    page: C.page || '#F2EFE9', pageInk: C.pageInk || '#141414', dark: C.dark || '#08090A', darkInk: C.darkInk || '#F2EFE9',
    muted: C.muted || '#9A958C', crimson: C.crimson || C.accent || '#C3122F', neon: C.neon || '#FF2D46', label: C.label || '#E3152B',
    sepia: C.sepia || '#4E3520', parch: C.parch || '#D9C49C',
    sans: F.body || 'InterTight', sansW: F.bodyWeight || 600, disp: F.display || 'InterTight', dispW: F.displayWeight || 800,
    serif: F.serif || 'PlayfairDisplay', serifW: F.serifWeight || 500, accent: F.accent || 'InstrumentSerif',
    slab: F.slab || 'Fraunces', script: F.script || 'MsMadi',
    plate: P.plate || 'night', glow: P.glow ?? 1,
  };
};
export const original = (E) => E.settings?.colour === 'original';

export const caseOf = (s, mode) => {
  const x = String(s || '');
  if (mode === 'upper') return x.toUpperCase();
  if (mode === 'lower') return x.toLowerCase();
  if (mode === 'title') return x.replace(/(^|[\s\-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  return x;
};

// function words never become the big word of a page
const STOP = new Set(('yang di ke dari dan atau itu ini ada lu lo gue gua aku kamu kita kami dia mereka nya juga aja saja sih deh dong kok kan ya ' +
  'nih tuh tapi kalau kalo karena untuk buat sama dengan bisa udah sudah akan lagi pun jadi pas gitu gini oh eh nah lah kah ' +
  'the a an to of and or in on is are it you i we that this for with be so do at as but my your').split(' '));

// pre / key / post of a page. The key is the emphasised run; a page without one gets its longest content word when
// `auto` (the podcast looks always have one word that carries the line).
export const splitKey = (words, auto = true) => {
  let a = words.findIndex((w) => w.emph);
  if (a < 0) {
    if (!auto || !words.length) return {pre: words, key: [], post: []};
    let best = words.length - 1, bl = -1e9;
    words.forEach((w, k) => {
      const c = cleanWord(w.text).toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '');
      const L = c.length - (STOP.has(c) ? 20 : 0) + k * 0.01;
      if (L > bl) { bl = L; best = k; }
    });
    return {pre: words.slice(0, best), key: [words[best]], post: words.slice(best + 1)};
  }
  let b = a;
  while (b + 1 < words.length && words[b + 1].emph) b++;
  return {pre: words.slice(0, a), key: words.slice(a, b + 1), post: words.slice(b + 1)};
};

// where the chest is (the caption block sits on it): face centre + k face heights, clamped to the frame band
export const chestAt = (E, t, k = 1.45, lo = 0.5, hi = 0.72) => {
  const W = E.width, H = E.height;
  const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.36, h: 300};
  const fh = clamp(f.h, 200, 560);
  return {x: f.x, y: clamp(f.y + fh * k, H * lo, H * hi), fh, face: f};
};

// a word arriving out of a soft blur with a short rise
export const riseStyle = (t, at, {dur = 0.32, dist = 16, blur = 8, lead = 0.06} = {}) => {
  const p = qOut(prog(t, at - lead, at - lead + dur));
  return {p, style: {opacity: p, transform: `translateY(${((1 - p) * dist).toFixed(1)}px)`, filter: p < 0.98 ? `blur(${((1 - p) * blur).toFixed(1)}px)` : 'none'}};
};
const shade = (a, size) => (a > 0 ? `0 1px 2px rgba(0,0,0,${(0.4 * a).toFixed(2)}), 0 ${(size * 0.04).toFixed(0)}px ${(size * 0.3).toFixed(0)}px rgba(0,0,0,${(0.42 * a).toFixed(2)})` : 'none');
// the caption container sits at the caption line (top: y, translated up by its own height): pack captions draw on
// the whole canvas from (0, 0) instead
const Canvas = ({E, children, op = 1}) => {
  const y0 = (E.captions && E.captions.y) || E.height * 0.8;
  return <div style={{position: 'absolute', left: 0, top: -y0, width: E.width, height: E.height, opacity: op, pointerEvents: 'none'}}>{children}</div>;
};

// ------------------------------------------------------------------------------------------------ RasiBlock
// ONE big word with the small words around it: the words before it sit above its left edge, the words after it under
// its right edge (like "nggak / DINILAI / dari"). Used by the rasi captions and by Plate / Wide.
// pre/key/post: [{text, start}] · cx, cy = centre of the big word · ks = its size · R = look:
//   {keyFont, keyWeight, keyColor, keyOpacity, keyCase, small, smallFont, smallWeight, smallColor, postSerif, postFont, postScale,
//    postColor, shadow, drift}
export const RasiBlock = ({E, t, pre = [], keyw = [], post = [], cx, cy, ks, R = {}, t0, t1, op = 1, maxW}) => {
  const K = ptk(E), W = E.width;
  const kf = R.keyFont || K.disp, kwt = R.keyWeight || K.dispW;
  const kc = R.keyCase || 'lower';
  const keyTxt = caseOf(keyw.map((w) => cleanWord(w.text)).join(' '), kc);
  let size = ks;
  const lim = maxW ?? W * 0.86;
  const nat = textMetrics(keyTxt, kf, kwt, size).w;
  if (nat > lim) size *= lim / nat;
  const kW = textMetrics(keyTxt, kf, kwt, size).w;
  const x0 = clamp(cx - kW / 2, (W - lim) / 2, W - (W - lim) / 2 - kW);
  const top = cy - size * 0.5;
  const small = R.small ?? Math.round(size * 0.27);
  const sf = R.smallFont || K.sans, sw = R.smallWeight || 500;
  const sc = R.smallColor || 'rgba(255,255,255,0.86)';
  const pf = R.postSerif ? (R.postFont || K.accent) : sf;
  const ps = R.postSerif ? small * (R.postScale ?? 1.55) : small;
  const drift = R.drift ?? 0.025;
  const dz = 1 + drift * sine(prog(t, t0 ?? (keyw[0]?.start ?? 0), t1 ?? ((keyw[0]?.start ?? 0) + 2.4)));
  const sh = R.shadow ?? 0.7;
  const wordsOf = (ws, fam, wt, sz, col, italic) => ws.map((w, k) => {
    const r = riseStyle(t, w.start, {dur: 0.36, dist: sz * 0.3, blur: 6});
    return <span key={k} style={{display: 'inline-block', marginRight: k < ws.length - 1 ? sz * 0.26 : 0, fontFamily: fam, fontWeight: wt, fontSize: sz,
      fontStyle: italic ? 'italic' : 'normal', color: col, whiteSpace: 'nowrap', textShadow: shade(sh, sz), ...r.style}}>{w.text.replace(/[.,!?;:]+$/, '')}</span>;
  });
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: E.width, height: E.height, opacity: op, pointerEvents: 'none'}}>
      {pre.length ? (
        <div style={{position: 'absolute', left: x0 + size * 0.05, top: top - small * 1.02, lineHeight: 1, whiteSpace: 'nowrap'}}>
          {wordsOf(pre, sf, sw, small, sc, false)}
        </div>
      ) : null}
      <div style={{position: 'absolute', left: x0, top, height: size, lineHeight: `${size}px`, whiteSpace: 'nowrap', fontFamily: kf, fontWeight: kwt,
        fontSize: size, letterSpacing: '-0.03em', transform: `scale(${dz.toFixed(4)})`, transformOrigin: `${(kW / 2).toFixed(0)}px 50%`}}>
        {keyw.map((w, k) => {
          const r = riseStyle(t, w.start, {dur: 0.42, dist: size * 0.12, blur: 14, lead: 0.08});
          return <span key={k} style={{display: 'inline-block', marginRight: k < keyw.length - 1 ? size * 0.22 : 0, color: R.keyColor || '#F4F1EA',
            opacity: r.p * (R.keyOpacity ?? 0.95), transform: r.style.transform, filter: r.style.filter,
            textShadow: `0 0 ${(size * 0.22).toFixed(0)}px rgba(0,0,0,${(0.3 * sh).toFixed(2)})`}}>{caseOf(cleanWord(w.text), kc)}</span>;
        })}
      </div>
      {post.length ? (
        <div style={{position: 'absolute', left: x0, width: kW, top: top + size * (R.postSerif ? 0.92 : 0.98), display: 'flex', justifyContent: 'flex-end',
          lineHeight: 1, whiteSpace: 'nowrap'}}>
          {wordsOf(post, pf, R.postSerif ? 400 : sw, ps, R.postColor || sc, !!R.postSerif)}
        </div>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ rasi captions
// style.captions: size (big word, 150), hookSize, small (40), keyCase (lower), keyColor, keyOpacity, keyFont/keyWeight,
// postSerif (KENANG), postColor, chest (1.45 face heights under the face centre), y band.
const RasiCaption = ({E, t, page, S, size, fadeOut, isHook}) => {
  const {pre, key, post} = splitKey(page.words, S.autoKey !== false);
  const c = chestAt(E, page.start, S.chest ?? 1.45, S.lo ?? 0.5, S.hi ?? 0.7);
  const ks = isHook ? (S.hookSize ?? size * 1.1) : size;
  const W = E.width;
  return (
    <Canvas E={E} op={fadeOut}>
      <RasiBlock E={E} t={t} pre={pre} keyw={key} post={post} cx={W / 2 + (c.x - W / 2) * 0.35} cy={c.y} ks={ks} t0={page.start} t1={page.end + 0.6}
        R={{keyFont: S.keyFont, keyWeight: S.keyWeight, keyColor: S.keyColor, keyOpacity: S.keyOpacity, keyCase: S.keyCase, small: S.small,
          smallFont: S.smallFont, smallWeight: S.smallWeight, smallColor: S.smallColor, postSerif: S.postSerif, postFont: S.postFont,
          postScale: S.postScale, postColor: S.postColor, shadow: S.shade, drift: S.drift}} />
    </Canvas>
  );
};

// ------------------------------------------------------------------------------------------------ tinta captions
// Words flow centred on the chest on one baseline: bold sans in white, the key run in a big crimson serif italic that
// inks in left to right. style.captions: size (sans, 62), keyScale (1.9), key (crimson), keyFont, weight, shade.
const TintaCaption = ({E, t, page, S, size, fadeOut, isHook}) => {
  const K = ptk(E), W = E.width;
  const {pre, key, post} = splitKey(page.words, S.autoKey !== false);
  const c = chestAt(E, page.start, S.chest ?? 1.5, S.lo ?? 0.52, S.hi ?? 0.7);
  const sz = isHook ? (S.hookSize ?? size * 1.12) : size;
  const kf = S.keyFont || K.serif, kwt = S.keyWeight || 600;
  let ksz = sz * (S.keyScale ?? 1.9);
  const keyTxt = key.map((w) => cleanWord(w.text)).join(' ');
  const kw = textMetrics(keyTxt, kf, kwt, ksz, true).w;
  if (kw > W * 0.8) ksz *= (W * 0.8) / kw;
  const sh = S.shade ?? 0.75;
  const plain = (w, k) => {
    const r = riseStyle(t, w.start, {dur: 0.28, dist: sz * 0.25, blur: 5});
    return <span key={`p${k}`} style={{display: 'inline-block', fontFamily: S.font || K.sans, fontWeight: S.weight || 700, fontSize: sz, color: S.text || '#FFFFFF',
      letterSpacing: '-0.02em', textShadow: shade(sh, sz), ...r.style}}>{w.text.replace(/[,;:]+$/, '')}</span>;
  };
  const inked = (w, k) => {
    const q = qOut(prog(t, w.start - 0.05, w.start + 0.34));
    if (q <= 0) return <span key={`k${k}`} style={{display: 'inline-block', opacity: 0, fontFamily: kf, fontStyle: 'italic', fontWeight: kwt, fontSize: ksz}}>{cleanWord(w.text)}</span>;
    return <span key={`k${k}`} style={{display: 'inline-block', fontFamily: kf, fontStyle: 'italic', fontWeight: kwt, fontSize: ksz, lineHeight: 0.9, color: S.key || K.crimson,
      letterSpacing: '-0.01em', padding: '0 0.04em', clipPath: `inset(-30% ${((1 - q) * 100).toFixed(2)}% -30% -10%)`, filter: q < 0.97 ? `blur(${((1 - q) * 5).toFixed(1)}px)` : 'none',
      textShadow: `0 2px 18px rgba(0,0,0,${(0.35 * sh).toFixed(2)})`}}>{cleanWord(w.text)}</span>;
  };
  return (
    <Canvas E={E} op={fadeOut}>
      <div style={{position: 'absolute', left: W * 0.08, width: W * 0.84, top: c.y, transform: 'translateY(-50%)', display: 'flex', flexWrap: 'wrap',
        justifyContent: 'center', alignItems: 'baseline', columnGap: sz * 0.24, rowGap: 0, lineHeight: 1.02}}>
        {pre.map(plain)}{key.map(inked)}{post.map((w, k) => plain(w, k + 100))}
      </div>
    </Canvas>
  );
};

// ------------------------------------------------------------------------------------------------ pijar captions
// 1-3 words at a time on the chest, white with a soft glow; the key word is a neon tube (light core, coloured bloom) that
// ignites with a short stutter, then hums. style.captions: size (60), keyScale (1.85), neon (#FF2D46), neonGlow (1), keyLook "red" | "yellow".
const neonGlow = (col, s, k = 1) => [`0 0 ${(s * 0.03).toFixed(1)}px rgba(255,255,255,${(0.9 * k).toFixed(2)})`, `0 0 ${(s * 0.09).toFixed(1)}px ${hexA(col, 0.95 * k)}`,
  `0 0 ${(s * 0.2).toFixed(1)}px ${hexA(col, 0.85 * k)}`, `0 0 ${(s * 0.42).toFixed(1)}px ${hexA(col, 0.6 * k)}`, `0 0 ${(s * 0.8).toFixed(1)}px ${hexA(col, 0.35 * k)}`].join(', ');
// ignition: on, dip, on, small dip, steady (deterministic, ~0.2 s), then a 2 % hum
export const ignite = (t, at) => {
  const d = t - at;
  if (d < 0) return 0;
  const steps = [[0.0, 0.55], [0.045, 0.12], [0.085, 0.85], [0.13, 0.45], [0.17, 1]];
  let v = 0; for (const [x, y] of steps) if (d >= x) v = y;
  return d > 0.17 ? 0.985 + 0.015 * Math.sin(t * 37) : v;
};
const PijarCaption = ({E, t, page, S, size, fadeOut, isHook}) => {
  const K = ptk(E), W = E.width;
  const {pre, key, post} = splitKey(page.words, S.autoKey !== false);
  const c = chestAt(E, page.start, S.chest ?? 1.5, S.lo ?? 0.52, S.hi ?? 0.7);
  const sz = isHook ? (S.hookSize ?? size * 1.1) : size;
  const yellow = (S.keyLook || 'red') === 'yellow';
  const neon = S.neon || (yellow ? '#FFC21A' : K.neon);
  const kf = S.keyFont || (yellow ? 'Archivo' : K.serif), kwt = S.keyWeight || (yellow ? 900 : 600), kItal = !yellow;
  let ksz = sz * (S.keyScale ?? 1.85);
  const keyTxt = key.map((w) => cleanWord(w.text)).join(' ');
  const kw = textMetrics(keyTxt, kf, kwt, ksz, kItal).w;
  if (kw > W * 0.84) ksz *= (W * 0.84) / kw;
  const soft = `0 0 ${(sz * 0.14).toFixed(0)}px rgba(255,255,255,0.5), 0 0 ${(sz * 0.4).toFixed(0)}px rgba(255,255,255,0.22), 0 2px 4px rgba(0,0,0,0.45)`;
  const line = (ws, base) => (
    <div style={{display: 'flex', justifyContent: 'center', columnGap: sz * 0.26, whiteSpace: 'nowrap'}}>
      {ws.map((w, k) => {
        const r = riseStyle(t, w.start, {dur: 0.26, dist: sz * 0.2, blur: 6});
        return <span key={base + k} style={{display: 'inline-block', fontFamily: S.font || K.sans, fontWeight: S.weight || 700, fontSize: sz, color: '#FFFFFF',
          textShadow: soft, ...r.style}}>{w.text.replace(/[,;:]+$/, '')}</span>;
      })}
    </div>
  );
  return (
    <Canvas E={E} op={fadeOut}>
      <div style={{position: 'absolute', left: 0, width: W, top: c.y, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center',
        rowGap: sz * 0.02, lineHeight: 1.0}}>
        {pre.length ? line(pre, 'a') : null}
        {key.length ? (
          <div style={{display: 'flex', justifyContent: 'center', columnGap: ksz * 0.2, whiteSpace: 'nowrap', margin: `${(-ksz * 0.08).toFixed(0)}px 0`}}>
            {key.map((w, k) => {
              const g = ignite(t, w.start - 0.04);
              return <span key={`k${k}`} style={{display: 'inline-block', fontFamily: kf, fontWeight: kwt, fontStyle: kItal ? 'italic' : 'normal', fontSize: ksz,
                lineHeight: 1.0, color: yellow ? '#FFF6CF' : '#FFE9EC', opacity: g > 0 ? 0.35 + 0.65 * g : 0, letterSpacing: yellow ? '-0.01em' : '0',
                textShadow: g > 0 ? neonGlow(neon, ksz, (S.neonGlow ?? 1) * g) : 'none'}}>{cleanWord(w.text)}</span>;
            })}
          </div>
        ) : null}
        {post.length ? line(post, 'b') : null}
      </div>
    </Canvas>
  );
};

// ------------------------------------------------------------------------------------------------ kupas captions
// Title Case words in a heavy soft serif, stacked in short lines like a staircase (each line steps in a little), white
// with the key words yellow, a hard drop shadow; the block sits low on one side and changes side every two pages.
// style.captions: size (84), key (#FFD21F), lineChars (12), font (Fraunces), side "auto" | "left" | "right".
const linesOf = (ws, maxChars, maxWords = 3) => {
  const out = []; let cur = [], n = 0;
  for (const w of ws) {
    const L = cleanWord(w.text).length;
    if (cur.length && (n + L > maxChars || cur.length >= maxWords)) { out.push(cur); cur = []; n = 0; }
    cur.push(w); n += L + 1;
  }
  if (cur.length) out.push(cur);
  return out;
};
const KupasCaption = ({E, t, page, pi, S, size, fadeOut, isHook}) => {
  const K = ptk(E), W = E.width, H = E.height;
  const sz = isHook ? (S.hookSize ?? size * 1.12) : size;
  const fam = S.font || K.slab, wt = S.weight || 900;
  const side = S.side && S.side !== 'auto' ? S.side : (Math.floor(pi / 2) % 2 ? 'right' : 'left');
  const words = page.words;
  const autoKey = !words.some((w) => w.emph) && S.autoKey !== false ? splitKey(words, true).key[0] : null;
  const lines = linesOf(words, S.lineChars ?? 12, 3);
  // fit the widest line
  const lw = (ln, s) => ln.reduce((a, w) => a + textMetrics(caseOf(cleanWord(w.text), 'title'), fam, wt, s).w, 0) + s * 0.24 * (ln.length - 1);
  const step = sz * 0.42;
  let s2 = sz;
  const widest = Math.max(...lines.map((ln, i) => lw(ln, sz) + i * step));
  if (widest > W * 0.86) s2 = sz * (W * 0.86) / widest;
  const c = chestAt(E, page.start, S.chest ?? 1.25, S.lo ?? 0.5, S.hi ?? 0.66);
  const lh = s2 * 1.02;
  const top = c.y - (lines.length * lh) / 2;
  const margin = S.margin ?? 70;
  const sh = `0 ${(s2 * 0.06).toFixed(1)}px 0 rgba(0,0,0,0.32), 0 ${(s2 * 0.1).toFixed(0)}px ${(s2 * 0.32).toFixed(0)}px rgba(0,0,0,0.5)`;
  return (
    <Canvas E={E} op={fadeOut}>
      {lines.map((ln, i) => {
        const off = i * s2 * 0.42;
        return (
          <div key={i} style={{position: 'absolute', top: top + i * lh, [side]: margin + off, display: 'flex', columnGap: s2 * 0.24, whiteSpace: 'nowrap',
            flexDirection: 'row', lineHeight: `${lh}px`, height: lh}}>
            {ln.map((w, k) => {
              const a = w.start - 0.05;
              const sp = springAt(t, a, E.fps, {damping: 11, stiffness: 260});
              if (t < a) return <span key={k} style={{opacity: 0, fontFamily: fam, fontWeight: wt, fontSize: s2}}>{caseOf(cleanWord(w.text), 'title')}</span>;
              const isKey = w.emph || w === autoKey;
              return <span key={k} style={{display: 'inline-block', fontFamily: fam, fontWeight: wt, fontSize: s2, color: isKey ? (S.key || K.key2) : (S.text || '#FFFFFF'),
                opacity: clamp(sp * 2.2), transform: `translateY(${((1 - Math.min(1, sp)) * s2 * 0.22).toFixed(1)}px) scale(${(0.72 + 0.28 * sp).toFixed(3)})`,
                transformOrigin: '50% 80%', textShadow: sh, letterSpacing: '-0.01em'}}>{caseOf(w.text.replace(/[.,!?;:]+$/, ''), 'title')}</span>;
            })}
          </div>
        );
      })}
    </Canvas>
  );
};

// label: the whole page in white italic on a red label box that wipes open left to right (KUPAS zone variant)
const LabelCaption = ({E, t, page, S, size, fadeOut}) => {
  const K = ptk(E), W = E.width;
  const c = chestAt(E, page.start, S.chest ?? 1.35, 0.5, 0.68);
  const sz = (S.labelSize ?? size * 0.66);
  const fam = S.labelFont || K.sans;
  const txt = page.words.map((w) => w.text.replace(/[.,!?;:]+$/, '')).join(' ');
  let s2 = sz;
  const w0 = textMetrics(txt, fam, 700, sz).w;
  if (w0 > W * 0.8) s2 = sz * (W * 0.8) / w0;
  const bw = textMetrics(txt, fam, 700, s2).w * 1.06 + s2 * 0.7;
  const q = qOut(prog(t, page.start - 0.04, page.start + 0.24));
  return (
    <Canvas E={E} op={fadeOut}>
      <div style={{position: 'absolute', left: W / 2 - bw / 2, top: c.y - s2 * 0.72, width: bw, height: s2 * 1.44, background: S.label || K.label,
        clipPath: `inset(0 ${((1 - q) * 100).toFixed(2)}% 0 0)`, boxShadow: '0 10px 30px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        columnGap: s2 * 0.24, transform: 'rotate(-1.2deg)'}}>
        {page.words.map((w, k) => {
          const p = qOut(prog(t, w.start - 0.05, w.start + 0.18));
          return <span key={k} style={{fontFamily: fam, fontWeight: 700, fontStyle: 'italic', fontSize: s2, color: '#FFFFFF', opacity: 0.25 + 0.75 * p, whiteSpace: 'nowrap'}}>{w.text.replace(/[.,!?;:]+$/, '')}</span>;
        })}
      </div>
    </Canvas>
  );
};

// ------------------------------------------------------------------------------------------------ sayup captions
// A small serif-italic line (the words before the key), ONE heavy sans line (the key run) and a tiny serif footnote
// (the words after it), centred low on the chest; every word drifts in out of a slow blur. style.captions: size (110),
// small (56), foot (36), font (heavy sans), serif (italic).
const SayupCaption = ({E, t, page, S, size, fadeOut, isHook}) => {
  const K = ptk(E), W = E.width;
  const {pre, key, post} = splitKey(page.words, S.autoKey !== false);
  const c = chestAt(E, page.start, S.chest ?? 1.6, S.lo ?? 0.55, S.hi ?? 0.7);
  let ks = isHook ? (S.hookSize ?? size * 1.08) : size;
  const kf = S.font || K.disp, kwt = S.weight || 800;
  const keyTxt = key.map((w) => cleanWord(w.text)).join(' ');
  const kw = textMetrics(keyTxt, kf, kwt, ks).w;
  if (kw > W * 0.86) ks *= (W * 0.86) / kw;
  const small = S.small ?? 56, foot = S.foot ?? 36;
  const sf = S.serif || K.accent;
  const slow = {dur: 0.5, blur: 10, lead: 0.08};
  const row = (ws, fam, wt, sz, italic, col, sh) => (
    <div style={{display: 'flex', justifyContent: 'center', columnGap: sz * 0.24, whiteSpace: 'nowrap', lineHeight: 1}}>
      {ws.map((w, k) => {
        const r = riseStyle(t, w.start, {...slow, dist: sz * 0.18});
        return <span key={k} style={{display: 'inline-block', fontFamily: fam, fontWeight: wt, fontStyle: italic ? 'italic' : 'normal', fontSize: sz, color: col,
          letterSpacing: italic ? '0' : '-0.025em', textShadow: shade(sh, sz), ...r.style}}>{italic ? w.text.replace(/[,;:]+$/, '') : cleanWord(w.text)}</span>;
      })}
    </div>
  );
  return (
    <Canvas E={E} op={fadeOut}>
      <div style={{position: 'absolute', left: 0, width: W, top: c.y, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', rowGap: 6}}>
        {pre.length ? row(pre, sf, 400, small, true, S.smallColor || 'rgba(255,255,255,0.92)', 0.6) : null}
        {key.length ? row(key, kf, kwt, ks, false, S.text || '#FFFFFF', S.shade ?? 0.7) : null}
        {post.length ? row(post, sf, 400, foot, true, S.footColor || 'rgba(255,255,255,0.78)', 0.5) : null}
      </div>
    </Canvas>
  );
};

// ------------------------------------------------------------------------------------------------ Wash
// The style's colour layers over the footage (style-config pod.wash: [{bg (CSS background), blend, op}]), between the
// picture and the captions. "colour": "original" draws nothing.
export const WashLayers = ({E}) => {
  if (original(E)) return null;
  const L = (E.style.pod && E.style.pod.wash) || [];
  return <>{L.map((l, i) => <AbsoluteFill key={i} style={{background: l.bg, mixBlendMode: l.blend || 'normal', opacity: l.op ?? 1, pointerEvents: 'none'}} />)}</>;
};
const Wash = ({E}) => <AbsoluteFill style={{pointerEvents: 'none'}}><WashLayers E={E} /></AbsoluteFill>;

export const OVERLAYS = {};
export const CAPTIONS = {rasi: RasiCaption, tinta: TintaCaption, pijar: PijarCaption, kupas: KupasCaption, label: LabelCaption, sayup: SayupCaption};
export const LAYERS = {renung: {under: Wash}, kenang: {under: Wash}, tinta: {under: Wash}, pijar: {under: Wash}, kupas: {under: Wash}, sayup: {under: Wash}};
export const FOOTAGE = {};
