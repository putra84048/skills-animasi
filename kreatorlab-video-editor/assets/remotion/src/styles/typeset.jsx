// TYPESET (v4.1) - a typography-led talking-head edit: three type voices and nothing else.
//   a quiet grotesk (Geist) for the running words, ONE serif italic word set big (Playfair Display Italic) for the word
//   that carries the line, a heavy grotesk (Inter Tight) for the rare shout. Light lilac pages and the speaker's own
//   frames carry the cutaways. Flat colours (a light, a dark, one accent), original footage colour, eased motion.
//   stack captions  small words above-left, the key word big in serif italic, the rest tucked under it on the right
//   TypePage        a full page (light | dark): rows of mixed type, the footage folded into a rounded card with spoken
//                   words around it, line icons, a row of the speaker's own frames, a numbered "specimen" list
//   TypeBlur        the frame pushes in and goes soft under a light wash; a line of mixed type lands on it
//   WordScatter     spoken words placed around the speaker (the payoff / CTA beat)
// Every element is a pure function of t.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {bezier, clamp, dirBlur, lerp, prog, shutterBlur} from '../lib/anim.js';
import {Footage, activeCutout, faceOnCanvas} from '../components/Footage.jsx';
import {measureText} from '../components/Depth.jsx';
import {LineIcon} from './reels.jsx';
import {LINE_ICONS} from './line-icons.js';

const qOut = bezier(0.22, 1, 0.36, 1);
const sine = (p) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(p));
const speed = (f, t) => Math.abs(f(t + 1 / 120) - f(t - 1 / 120)) * 60;
const hexA = (hex, a) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return hex;
  const n = parseInt(m[1], 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const clean = (s) => String(s || '').replace(/^[“"']+|[.,!?;:”"']+$/g, '');

const tok = (E) => {
  const C = E.style.colors || {}, F = E.style.fonts || {}, T = E.style.typeset || {};
  return {
    page: C.page || '#F6F4FB', pageInk: C.pageInk || C.ink || '#111111', dark: C.dark || '#111111', darkInk: C.darkInk || '#F6F4FB',
    accent: C.accent || '#7C5CFF', soft: C.accentSoft || '#A894FF', muted: C.muted || '#8A8696', mutedDark: C.mutedDark || '#8E8A9C',
    paper: C.paper || '#FFFFFF',
    sans: F.body || 'Geist', sansW: F.bodyWeight || 500, serif: F.serif || 'PlayfairDisplay', serifW: F.serifWeight || 600,
    heavy: F.display || 'InterTight', heavyW: F.displayWeight || 800, script: F.script || 'MsMadi',
    shade: T.shade ?? 0.75, glow: T.glow ?? 0.3,
  };
};
// legibility over footage: a soft dark halo, never a box
const halo = (a, size = 44) => (a > 0 ? `0 1px 2px rgba(0,0,0,${(0.42 * a).toFixed(2)}), 0 ${(size * 0.05).toFixed(0)}px ${(size * 0.3).toFixed(0)}px rgba(0,0,0,${(0.42 * a).toFixed(2)})` : 'none');
const famOf = (K, font) => (font === 'serif' ? [K.serif, K.serifW, 'italic'] : font === 'heavy' ? [K.heavy, K.heavyW, 'normal']
  : font === 'script' ? [K.script, 400, 'normal'] : [K.sans, K.sansW, 'normal']);

// ------------------------------------------------------------------------------------------------ stack captions
// The page's emphasis run (creative.json "emphasize") is the KEY: big serif italic in the soft accent. Words before it sit
// small above its left half, words after it tuck under its right half (the lines overlap a little, like set type).
// A page with no key is one quiet line. style.captions: small (44), size (key, 124), hookSize, plain (50), key colour.
const splitKey = (words) => {
  const a = words.findIndex((w) => w.emph);
  if (a < 0) return {pre: words, key: [], post: []};
  let b = a; while (b + 1 < words.length && words[b + 1].emph) b++;
  return {pre: words.slice(0, a), key: words.slice(a, b + 1), post: words.slice(b + 1)};
};
const SmallWords = ({t, words, size, K, color, shade, style}) => (
  <div style={{display: 'flex', columnGap: size * 0.26, whiteSpace: 'nowrap', fontFamily: K.sans, fontWeight: K.sansW, fontSize: size, lineHeight: 1.1,
    color, letterSpacing: '-0.01em', textShadow: halo(shade, size), ...style}}>
    {words.map((w, k) => {
      const p = qOut(prog(t, w.start - 0.06, w.start + 0.2));
      return (
        <span key={k} style={{display: 'inline-block', opacity: p, transform: `translateY(${((1 - p) * size * 0.32).toFixed(1)}px)`,
          filter: p > 0.01 && p < 0.98 ? `blur(${((1 - p) * 5).toFixed(1)}px)` : 'none'}}>{w.text}</span>
      );
    })}
  </div>
);
const StackCaption = ({E, t, page, S, size, maxW, fadeOut, isHook}) => {
  const K = tok(E);
  const shade = S.shade ?? K.shade;
  const txt = S.text || '#FFFFFF';
  const {pre, key, post} = splitKey(page.words);
  if (!key.length) {
    const ps = S.plain ?? 50;
    return (
      <div style={{opacity: fadeOut, display: 'flex', justifyContent: 'center', maxWidth: maxW}}>
        <SmallWords t={t} words={page.words} size={ps} K={K} color={txt} shade={shade} style={{flexWrap: 'wrap', justifyContent: 'center', whiteSpace: 'normal'}} />
      </div>
    );
  }
  const small = S.small ?? 44;
  const keyWords = key.map((w) => ({...w, text: clean(w.text)}));
  const keyTxt = keyWords.map((w) => w.text).join(' ');
  let ks = isHook ? (S.hookSize ?? size * 1.1) : size;
  let kw = measureText(keyTxt, K.serif, K.serifW, ks) * 1.05;
  if (kw > maxW) { ks *= maxW / kw; kw = maxW; }
  const preTxt = pre.map((w) => w.text).join(' '), postTxt = post.map((w) => w.text).join(' ');
  const preW = pre.length ? measureText(preTxt, K.sans, K.sansW, small) * 1.04 + small * 0.26 * (pre.length - 1) * 0.2 : 0;
  const postW = post.length ? measureText(postTxt, K.sans, K.sansW, small * 0.94) * 1.04 : 0;
  const boxW = Math.min(maxW, Math.max(kw, preW, postW));
  const kx = (boxW - kw) / 2;
  const preX = preW <= kw * 0.9 ? kx + kw * 0.06 : Math.max(0, (boxW - preW) / 2);
  const postX = postW <= kw * 0.9 ? kx + kw - postW - kw * 0.03 : Math.max(0, (boxW - postW) / 2);
  const preH = pre.length ? small * 1.1 : 0;
  const keyTop = pre.length ? preH - ks * 0.2 : 0;
  const postTop = keyTop + ks * 0.98 - small * 0.25;
  const H = post.length ? postTop + small * 1.1 : keyTop + ks * 1.06;
  // over a Cutout colour field the soft accent loses contrast: the key word turns white (keyOnField)
  const onField = !!(activeCutout(E, t) || activeCutout(E, page.start));
  const kc = onField ? (S.keyOnField || '#FFFFFF') : (S.key || K.soft);
  const glow = S.glow ?? K.glow;
  return (
    <div style={{position: 'relative', width: boxW, height: H, opacity: fadeOut}}>
      <div style={{position: 'absolute', left: kx, top: keyTop, display: 'flex', columnGap: ks * 0.22, whiteSpace: 'nowrap', fontFamily: K.serif,
        fontWeight: K.serifW, fontStyle: 'italic', fontSize: ks, lineHeight: 1, color: kc, letterSpacing: '-0.015em'}}>
        {keyWords.map((w, k) => {
          const p = prog(t, w.start - 0.1, w.start + 0.34), pe = qOut(p);
          const sh = [`0 2px 3px rgba(0,0,0,${(0.3 * shade).toFixed(2)})`, `0 ${(ks * 0.05).toFixed(0)}px ${(ks * 0.22).toFixed(0)}px rgba(0,0,0,${(0.34 * shade).toFixed(2)})`,
            glow > 0 ? `0 0 ${(ks * 0.16).toFixed(0)}px ${hexA(K.accent, 0.42 * glow)}` : null].filter(Boolean).join(', ');
          return (
            <span key={k} style={{display: 'inline-block', opacity: clamp(p * 1.8), textShadow: sh,
              transform: `translateX(${((1 - pe) * -ks * 0.1).toFixed(1)}px) scale(${lerp(0.94, 1, pe).toFixed(4)})`, transformOrigin: '0% 80%',
              filter: pe < 0.97 && p > 0 ? `blur(${((1 - pe) * 11).toFixed(1)}px)` : 'none'}}>{w.text}</span>
          );
        })}
      </div>
      {pre.length ? <SmallWords t={t} words={pre} size={small} K={K} color={txt} shade={shade} style={{position: 'absolute', left: preX, top: 0}} /> : null}
      {post.length ? <SmallWords t={t} words={post} size={small * 0.94} K={K} color={txt} shade={shade} style={{position: 'absolute', left: postX, top: postTop}} /> : null}
    </div>
  );
};

// inline mixed type for page lines: *word* = accent, _word_ = serif italic, ~word~ = muted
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
const lineWidth = (K, l, size) => {
  const [fam, wt] = famOf(K, l.font);
  return richParts(l.text).reduce((acc, w) => acc + measureText(w.t, w.serif ? K.serif : fam, w.serif ? K.serifW : wt, w.serif && l.font !== 'serif' ? size * 1.12 : size)
    + size * 0.26, -size * 0.26);
};
// one line of mixed type that rises out of a soft blur on its word
const TypeLine = ({K, l, size, t, a0, ink, keyC, mutedC, out = 1, align = 'center', shadow = 'none', W}) => {
  const p = qOut(prog(t, a0 - 0.05, a0 + 0.42));
  if (p <= 0) return null;
  const [fam, wt, st] = famOf(K, l.font);
  const base = l.color === 'key' ? keyC : l.color === 'muted' ? mutedC : (l.color && l.color.startsWith('#') ? l.color : ink);
  return (
    <div style={{display: 'flex', justifyContent: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center', alignItems: 'baseline',
      columnGap: size * 0.26, width: W, opacity: p * out, transform: `translateY(${((1 - p) * size * 0.3).toFixed(1)}px)`,
      filter: p < 0.98 ? `blur(${((1 - p) * 8).toFixed(1)}px)` : 'none', fontFamily: fam, fontWeight: l.weight || wt, fontStyle: l.italic === false ? 'normal' : st,
      fontSize: size, lineHeight: 1.04, color: base, letterSpacing: l.font === 'serif' || l.font === 'script' ? '-0.01em' : '-0.025em', whiteSpace: 'nowrap',
      textShadow: shadow}}>
      {richParts(l.text).map((w, j) => (
        <span key={j} style={{color: w.key ? keyC : w.muted ? mutedC : undefined, fontFamily: w.serif ? K.serif : undefined, fontStyle: w.serif ? 'italic' : undefined,
          fontWeight: w.serif ? K.serifW : undefined, fontSize: w.serif && l.font !== 'serif' ? size * 1.12 : undefined}}>{w.t}</span>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ TypePage
// {start, end, tone "light" | "dark", y (block centre, 0.46 H), gap (34),
//  rows:[ {kind: "text", text (spoken; *accent*, _serif_, ~muted~), at, size (64), font "sans" | "serif" | "heavy" | "script", color "ink" | "key" | "muted" | hex}
//       | {kind: "face", size (560), radius (0.13), tags:[{text, at, side "left" | "right"}], note:{text, at}, name:{text, at, copy:"user"}}
//       | {kind: "icons", items:[{name, at}], size (118)}
//       | {kind: "frames", items:[{frame (source s) | src, at}], w (290), h (370)}
//       | {kind: "spec", label (spoken), labelAt, items:[{text (spoken), at}], size (124), font "serif" | "heavy"} ],
//  enter "card" (the footage folds into the face card; default with a face row) | "fade", exit "card" | "fade"}
// Layer: top. Captions step aside for its window.
export const TypePage = ({E, t, o}) => {
  const K = tok(E), W = E.width, H = E.height;
  const start = o.start, end = o.end ?? start + 3;
  if (t < start || t > end + 0.001) return null;
  const dark = o.tone === 'dark';
  const bg = o.bg || (dark ? K.dark : K.page), ink = dark ? K.darkInk : K.pageInk;
  const keyC = dark ? K.soft : K.accent, mutedC = dark ? K.mutedDark : K.muted;
  const rows = (o.rows || []).filter(Boolean);
  const faceI = rows.findIndex((r) => r.kind === 'face');
  const hasFace = faceI >= 0;
  const enter = o.enter || (hasFace ? 'card' : 'fade'), exit = o.exit || (hasFace ? 'card' : 'fade');
  const eD = o.enterDur ?? (enter === 'card' ? 0.8 : 0.45), xD = o.exitDur ?? (exit === 'card' ? 0.75 : 0.42);
  const pinF = (x) => sine(prog(x, start, start + eD)), poutF = (x) => sine(prog(x, end - xD, end));
  const pin = pinF(t), pout = poutF(t);
  const ready = start + eD * (enter === 'card' ? 0.85 : 0.5);   // words wait for the fold
  const tOut = exit === 'card' ? 1 - sine(prog(t, end - xD - 0.35, end - xD + 0.02)) : 1;
  // ---- measure + stack the rows around y
  const hOf = (r) => {
    if (r.kind === 'face') return (r.size || 560) + ((r.tags || []).length ? 64 : 0);
    if (r.kind === 'icons') return r.size || 118;
    if (r.kind === 'frames') return r.h || 370;
    if (r.kind === 'spec') return (r.size || 124) * 1.12 + (r.label ? 64 : 0);
    return (r.size || 64) * 1.1;
  };
  const gap = o.gap ?? 34;
  const total = rows.reduce((a, r) => a + hOf(r), 0) + gap * Math.max(0, rows.length - 1);
  let yy = (o.y ?? H * 0.46) - total / 2;
  const placed = rows.map((r) => { const y = yy; yy += hOf(r) + gap; return {r, y, h: hOf(r)}; });
  // ---- the footage folded into the rounded card
  let card = null;
  if (hasFace) {
    const pr = placed[faceI], F = pr.r;
    const D = F.size || 560, rr = D * (F.radius ?? 0.13);
    const cx = W / 2, cy = pr.y + (pr.h - D) + D / 2;
    const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.42, h: 360};
    const s1 = clamp(Math.max((D * 1.04) / W, (D * 0.95) / Math.max(80, f.h * 2.5)), 0.2, 1.4);
    const mF = (x) => (enter === 'card' ? pinF(x) : 1) * (exit === 'card' ? 1 - poutF(x) : 1);
    const m = mF(t);
    const s = lerp(1, s1, m);
    const fx = lerp(f.x, cx, m), fy = lerp(f.y, cy - D * 0.08, m);
    const tx = fx - s * f.x, ty = fy - s * f.y;
    let x0 = lerp(0, cx - D / 2, m), y0 = lerp(0, cy - D / 2, m), x1 = lerp(W, cx + D / 2, m), y1 = lerp(H, cy + D / 2, m);
    x0 = Math.max(x0, tx); y0 = Math.max(y0, ty); x1 = Math.min(x1, tx + s * W); y1 = Math.min(y1, ty + s * H);
    const rad = lerp(0, rr, Math.pow(m, 1.4));
    const mv = speed(mF, t) * Math.hypot(cx - f.x, cy - f.y);
    const sh = clamp((m - 0.55) / 0.45);
    const tagSize = F.tagSize || 48;
    card = (
      <>
        {sh > 0 ? <div style={{position: 'absolute', left: cx - D / 2, top: cy - D / 2, width: D, height: D, borderRadius: rr,
          boxShadow: dark ? `0 0 0 2px ${hexA(K.soft, 0.25 * sh)}` : `0 ${(D * 0.04).toFixed(0)}px ${(D * 0.1).toFixed(0)}px rgba(40,28,80,${(0.2 * sh).toFixed(3)}), 0 0 0 2px ${hexA(K.accent, 0.16 * sh)}`}} /> : null}
        <AbsoluteFill style={{clipPath: `inset(${y0.toFixed(1)}px ${(W - x1).toFixed(1)}px ${(H - y1).toFixed(1)}px ${x0.toFixed(1)}px round ${rad.toFixed(1)}px)`,
          filter: mv > 500 ? dirBlur(0, Math.min(14, shutterBlur(mv) * 0.5)) : 'none'}}>
          <AbsoluteFill style={{transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(5)})`, transformOrigin: '0 0'}}>
            <Footage E={E} t={t} />
          </AbsoluteFill>
        </AbsoluteFill>
        {(F.tags || []).map((g, j) => {
          const a = Math.max(g.at ?? ready + j * 0.3, ready);
          const p = qOut(prog(t, a - 0.05, a + 0.4));
          if (p <= 0) return null;
          // left tags sit on the card's top edge (left), right tags under its bottom edge (right): never colliding
          const right = g.side === 'right' || (g.side == null && j % 2 === 1);
          return (
            <div key={j} style={{position: 'absolute', top: right ? cy + D / 2 + tagSize * 0.18 : cy - D / 2 - tagSize * 1.16, [right ? 'right' : 'left']: W / 2 - D / 2 + D * 0.04,
              fontFamily: K.sans, fontWeight: K.sansW, fontSize: tagSize, color: keyC, letterSpacing: '-0.01em', whiteSpace: 'nowrap',
              opacity: p * tOut, transform: `translateY(${((1 - p) * 18).toFixed(1)}px)`, filter: p < 0.98 ? `blur(${((1 - p) * 6).toFixed(1)}px)` : 'none'}}>{g.text}</div>
          );
        })}
        {F.note && F.note.text ? (() => {
          const a = Math.max(F.note.at ?? ready + 0.4, ready);
          const p = qOut(prog(t, a - 0.05, a + 0.4));
          if (p <= 0) return null;
          const ns = Math.min(F.noteSize || 40, (F.noteSize || 40) * (D * 0.9) / Math.max(1, measureText(F.note.text, K.sans, K.sansW, F.noteSize || 40)));
          return (
            <div style={{position: 'absolute', left: cx - D / 2, width: D, top: cy + D * 0.3, textAlign: 'center', fontFamily: K.sans, fontWeight: K.sansW,
              fontSize: ns, color: '#FFFFFF', whiteSpace: 'nowrap', textShadow: halo(0.9, ns), opacity: p * tOut,
              transform: `translateY(${((1 - p) * 14).toFixed(1)}px)`}}>{F.note.text}</div>
          );
        })() : null}
        {F.name && F.name.text ? (() => {
          const a = Math.max(F.name.at ?? ready + 0.3, ready);
          const p = qOut(prog(t, a - 0.05, a + 0.6));
          if (p <= 0) return null;
          const ns = F.nameSize || 150;
          return (
            <div style={{position: 'absolute', left: cx - D / 2 - D * 0.08, top: cy + D / 2 - ns * 0.95, fontFamily: K.script, fontSize: ns, lineHeight: 1,
              color: '#FFFFFF', whiteSpace: 'nowrap', textShadow: `0 3px 0 ${hexA(K.accent, 0.55)}, 0 8px 24px rgba(30,20,70,0.35)`, opacity: p * tOut,
              clipPath: `inset(-30% ${((1 - p) * 100).toFixed(1)}% -30% -10%)`}}>{F.name.text}</div>
          );
        })() : null}
      </>
    );
  }
  const wholeOp = (enter === 'fade' ? pin : 1) * (exit === 'fade' ? 1 - pout : 1);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: wholeOp}}>
      <AbsoluteFill style={{background: bg}} />
      {card}
      {placed.map(({r, y, h}, n) => {
        if (r.kind === 'text') {
          const want = r.size || 64;
          const size = Math.min(want, want * (W - 130) / Math.max(1, lineWidth(K, r, want) * 1.04));
          return (
            <div key={n} style={{position: 'absolute', left: 0, top: y, height: h, width: W, display: 'flex', alignItems: 'center'}}>
              <TypeLine K={K} l={r} size={size} t={t} a0={Math.max(r.at ?? ready, ready)} ink={ink} keyC={keyC} mutedC={mutedC} out={tOut} W={W} />
            </div>
          );
        }
        if (r.kind === 'icons') {
          const items = (r.items || []).filter((i) => LINE_ICONS[i.name]);
          const sz = r.size || 118, gp = r.gap ?? sz * 0.55;
          const rowW = items.length * sz + gp * Math.max(0, items.length - 1);
          return (
            <div key={n} style={{position: 'absolute', left: W / 2 - rowW / 2, top: y, display: 'flex', columnGap: gp, opacity: tOut}}>
              {items.map((ic, j) => {
                const a = Math.max(ic.at ?? ready + j * 0.25, ready);
                const p = prog(t, a - 0.05, a + 0.55);
                return (
                  <div key={j} style={{width: sz, height: sz, opacity: clamp(p * 3), transform: `translateY(${((1 - qOut(p)) * 18).toFixed(1)}px)`}}>
                    {p > 0 ? <LineIcon name={ic.name} size={sz} color={ic.color === 'ink' ? ink : keyC} p={sine(p)} stroke={r.stroke ?? 1.5} /> : null}
                  </div>
                );
              })}
            </div>
          );
        }
        if (r.kind === 'frames') {
          const items = (r.items || []).filter((i) => i && i.file);
          const fw = r.w || 290, fh = r.h || 370, gp = r.gap ?? 26;
          const rowW = items.length * fw + gp * Math.max(0, items.length - 1);
          return (
            <div key={n} style={{position: 'absolute', left: W / 2 - rowW / 2, top: y, display: 'flex', columnGap: gp, opacity: tOut}}>
              {items.map((it, j) => {
                const a = Math.max(it.at ?? ready + j * 0.18, ready);
                const pf = (x) => qOut(prog(x, a - 0.05, a + 0.5));
                const p = pf(t);
                const v = speed(pf, t) * 120;
                return (
                  <div key={j} style={{width: fw, height: fh, borderRadius: fw * 0.1, overflow: 'hidden', opacity: clamp(p * 2.2),
                    transform: `translateY(${((1 - p) * 70).toFixed(1)}px) scale(${lerp(0.92, 1, p).toFixed(4)})`,
                    boxShadow: dark ? 'none' : '0 18px 36px rgba(40,28,80,0.18)', filter: v > 80 ? dirBlur(0, Math.min(12, v * 0.04)) : 'none', background: '#222'}}>
                    {p > 0 ? <Img src={staticFile(it.file)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : null}
                  </div>
                );
              })}
            </div>
          );
        }
        if (r.kind === 'spec') {
          const items = (r.items || []).filter((i) => i && i.text);
          const size = r.size || 124;
          const [fam, wt, st] = famOf(K, r.font || 'serif');
          const la = Math.max(r.labelAt ?? ready, ready);
          const lp = qOut(prog(t, la - 0.05, la + 0.4));
          const x = r.x ?? 110;
          return (
            <div key={n} style={{position: 'absolute', left: 0, top: y, width: W, height: h, opacity: tOut}}>
              {r.label && lp > 0 ? <div style={{position: 'absolute', left: x, top: 0, fontFamily: K.sans, fontWeight: K.sansW, fontSize: 40, color: mutedC,
                whiteSpace: 'nowrap', opacity: lp, transform: `translateY(${((1 - lp) * 12).toFixed(1)}px)`}}>{r.label}</div> : null}
              {items.map((it, j) => {
                const a = Math.max(it.at ?? ready + j, ready);
                const nx = items[j + 1] ? Math.max(items[j + 1].at, ready) : 1e9;
                const pi = qOut(prog(t, a - 0.06, a + 0.4)), po = sine(prog(t, nx - 0.08, nx + 0.26));
                if (pi <= 0 || po >= 1) return null;
                const ws = Math.min(size, size * (W - x - 170) / Math.max(1, measureText(it.text, fam, wt, size) * 1.04));
                const top = r.label ? 64 : 0;
                return (
                  <React.Fragment key={j}>
                    <div style={{position: 'absolute', left: x, top: top + (size - ws) * 0.5, fontFamily: fam, fontWeight: wt, fontStyle: st, fontSize: ws, lineHeight: 1.06,
                      color: r.color === 'ink' ? ink : keyC, whiteSpace: 'nowrap', letterSpacing: '-0.015em', opacity: pi * (1 - po),
                      transform: `translateY(${((1 - pi) * 30 - po * 26).toFixed(1)}px)`, filter: pi < 0.98 || po > 0.02 ? `blur(${((1 - pi) * 9 + po * 9).toFixed(1)}px)` : 'none'}}>{it.text}</div>
                    <div style={{position: 'absolute', left: Math.min(W - 150, x + measureText(it.text, fam, wt, ws) * 1.04 + 24), top: top + size * 0.92,
                      fontFamily: K.sans, fontWeight: 600, fontSize: 40, color: keyC, opacity: pi * (1 - po)}}>{String(j + 1).padStart(2, '0')}</div>
                  </React.Fragment>
                );
              })}
            </div>
          );
        }
        return null;
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ TypeBlur
// {start, end (1.2-2.4 s), lines:[{text, at, size, font, color}], wash (0.55, the page colour over the soft frame), blur (26), zoom (1.07), y (0.47 H)}
// Layer: above. Captions step aside for its window.
export const TypeBlur = ({E, t, o}) => {
  const K = tok(E), W = E.width, H = E.height;
  const start = o.start, end = o.end ?? start + 1.6;
  const pin = sine(prog(t, start, start + (o.inDur ?? 0.5))), pout = sine(prog(t, end - (o.outDur ?? 0.45), end));
  const k = pin * (1 - pout);
  if (k <= 0.002) return null;
  const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.4};
  const z = 1 + ((o.zoom ?? 1.07) - 1) * k;
  const lines = (o.lines || []).filter((l) => l && l.text);
  const sizes = lines.map((l) => { const want = l.size || 60; return Math.min(want, want * (W - 130) / Math.max(1, lineWidth(K, l, want) * 1.04)); });
  const total = sizes.reduce((a, s) => a + s * 1.06, 0) + 6 * Math.max(0, lines.length - 1);
  let yy = (o.y ?? H * 0.47) - total / 2;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{opacity: clamp(k * 2.5), transform: `scale(${z.toFixed(4)})`, transformOrigin: `${f.x.toFixed(0)}px ${f.y.toFixed(0)}px`,
        filter: `blur(${((o.blur ?? 26) * k).toFixed(1)}px)`}}>
        <Footage E={E} t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: o.tone === 'dark' ? K.dark : K.page, opacity: (o.wash ?? 0.55) * k}} />
      {lines.map((l, i) => {
        const y = yy; yy += sizes[i] * 1.06 + 6;
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: y, width: W}}>
            <TypeLine K={K} l={l} size={sizes[i]} t={t} a0={Math.max(l.at ?? start + 0.2 + i * 0.25, start + 0.18)} ink={o.tone === 'dark' ? K.darkInk : K.pageInk}
              keyC={o.tone === 'dark' ? K.soft : K.accent} mutedC={K.muted} out={1 - pout} W={W} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ WordScatter
// {start, end, items:[{text (spoken), at, dx, dy (offset of the word centre from the face centre, in face heights), size (52),
//  font "sans" | "serif" | "heavy", color "paper" | "key" | "soft" | hex, align "left" | "center" | "right"}]}
// Spoken words placed around the speaker, each rising in on its word; they leave together. Layer: above.
export const WordScatter = ({E, t, o}) => {
  const K = tok(E), W = E.width, H = E.height;
  const end = o.end ?? o.start + 3;
  const out = sine(prog(t, end - 0.4, end));
  if (t < o.start || out >= 1) return null;
  const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.4, h: 380};
  const fh = Math.min(f.h, 520);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      {(o.items || []).map((it, i) => {
        const size = it.size || 52;
        const [fam, wt, st] = famOf(K, it.font);
        const col = it.color === 'key' ? K.accent : it.color === 'soft' ? K.soft : it.color && it.color.startsWith('#') ? it.color : '#FFFFFF';
        const w = measureText(String(it.text), fam, wt, size) * 1.05;
        const cx = clamp(f.x + (it.dx ?? 0) * fh, w / 2 + 50, W - w / 2 - 50), cy = f.y + (it.dy ?? 0) * fh;
        const a = it.at ?? o.start + i * 0.3;
        const p = qOut(prog(t, a - 0.08, a + 0.36));
        if (p <= 0) return null;
        const big = it.font === 'serif' && size > 80;
        const sh = [halo(K.shade, size), big ? `0 0 ${(size * 0.16).toFixed(0)}px ${hexA(K.accent, 0.4 * K.glow)}` : null].filter(Boolean).join(', ');
        return (
          <div key={i} style={{position: 'absolute', left: cx - w / 2, top: cy - size * 0.55, width: w, textAlign: 'center', fontFamily: fam, fontWeight: wt, fontStyle: st,
            fontSize: size, lineHeight: 1.04, color: col, whiteSpace: 'nowrap', letterSpacing: it.font === 'serif' ? '-0.015em' : '-0.01em', textShadow: sh,
            opacity: clamp(p * 1.6), transform: `translateY(${((1 - p) * size * 0.35).toFixed(1)}px) scale(${lerp(0.95, 1, p).toFixed(4)})`,
            filter: p < 0.97 ? `blur(${((1 - p) * (big ? 11 : 6)).toFixed(1)}px)` : 'none'}}>{it.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};

export const OVERLAYS = {TypePage, TypeBlur, WordScatter};
export const CAPTIONS = {stack: StackCaption};
export const LAYERS = {};
export const FOOTAGE = {};
