// TEMPEL (v2.4): the talk as a cut-and-paste zine. The picture is a photo pasted on kraft paper (a torn kraft frame,
// tape at the corners, paper grain), captions are torn strips of white paper, key words are cut from magazines as
// ransom letters, and every paper thing moves like stop motion (12 drawings a second, a slight boil). The scrapbook
// paper and the newspaper clipping are our KLIPING look (Kreatorlab Motion Graphics). Our own kit, drawn from scratch.
// Captions `tempel`: each line a torn white paper strip at a small tilt (DM Serif Display, ink); words not said yet are
// faint, said words are ink; a key word is cut out of coloured paper (Abril Fatface) and pops as it is said.
// Layer `Kraft`: the kraft paper frame with a torn inner edge, tape over the corners, paper grain over the picture.
// Elements (creative.json overlays; times are planner time refs):
//   Guntingan {word, at, lead, leadAt}            ransom letters: the word slapped on letter by letter, each letter cut
//                                                 from a different page; `lead` a marker line above it
//   Cap       {items: [{text, at, color}]}        rubber stamps slammed one by one on an index card under the chin
//   Sobek     {text, tearAt, after, afterAt}      a paper strip taped across the chest is torn in two at tearAt and
//                                                 falls; `after` is written in red marker where it was
//   Pusaran   {text, at}                          a marker spiral drawn around the head; the cut-out words ride it inwards
//   Stiker    {text, items: [{at}]}               the same die-cut sticker slapped around the head on every beat
//   Kliping   {title, cutAt, notes: [{text, at}]} a newspaper story cut out with scissors, taped down; marker notes
//                                                 under it, joined by an arrow
//   TempelPage {title, titleAt, notes: [{text, at}]}   full frame: a zine page on kraft: a torn photo of the speaker
//                                                 (still talking) taped down, a ransom headline, marker notes on strips
// Full pages come in as a torn sheet sliding up (`tear` transition, plates.jsx).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {Cut} from './plates.jsx';
import {original} from './podkit.jsx';
import {qOut} from './zoomkit.js';
import {capCanvas, capLines, num, rnd, SpeakerVideo, twF, wrapF} from './kitbase.jsx';

const K = {kraft: '#C49A6C', kraftD: '#8E6A45', paper: '#F5F0E4', news: '#E6E0CF', ink: '#1B1A17', grey: '#A39C8F',
  red: '#D8342C', yellow: '#F2C230', blue: '#2F5FAE', pink: '#EE8FB0', green: '#3E9B5F', tape: 'rgba(236,224,172,0.84)'};
const BODY = 'DMSerifDisplay', MARK = 'CaveatBrush', STAMP = 'Bungee';
// ransom letters: every letter cut from a different page (font, paper colour)
const RANSOM = [['AbrilFatface', 400, 1], ['Bungee', 400, 0.86], ['DMSerifDisplay', 400, 1.04], ['BebasNeue', 400, 1.22], ['BarlowCondensed', 800, 1.12]];
const CHIPS = [[K.paper, K.ink], [K.yellow, K.ink], [K.ink, K.paper], [K.red, K.paper], [K.news, K.ink], [K.blue, K.paper], [K.pink, K.ink]];
// stop motion: paper moves at 12 drawings a second; a slow boil of a fraction of a degree, 8 times a second
const sm = (t) => Math.floor(t * 12) / 12;
const boil = (t, i, deg = 0.7) => (rnd(Math.floor(t * 8) + i * 31, 7) - 0.5) * 2 * deg;
const up = (s) => String(s || '').toUpperCase();
const svgUri = (s) => `url("data:image/svg+xml;utf8,${encodeURIComponent(s)}")`;
// paper grain (fine dark speckle) and kraft fibres (long streaks), as tiles the browser rasterises once
const GRAIN = svgUri(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 0.1 0 0 0 0 0.08 0 0 0 0 0.05 0 0 0 0.32 0'/></filter><rect width='260' height='260' filter='url(#n)'/></svg>`);
const FIBRE = svgUri(`<svg xmlns='http://www.w3.org/2000/svg' width='640' height='640'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='0.006 0.08' numOctaves='3' seed='8'/><feColorMatrix values='0 0 0 0 0.36 0 0 0 0 0.24 0 0 0 0 0.12 0 0 0 0.55 0'/></filter><rect width='640' height='640' filter='url(#f)'/></svg>`);
// rubber-stamp ink: a speckled mask so the stamp misses the paper in places
const INK = svgUri(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='s'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='11'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 6.2'/></filter><rect width='300' height='300' filter='url(#s)'/></svg>`);

// a torn paper outline (CSS polygon in px): rough top and bottom, small nicks on the sides
const torn = (w, h, seed, amp = 7, step = 22) => {
  const n = Math.max(3, Math.round(w / step)), m = Math.max(2, Math.round(h / step)), P = [];
  for (let i = 0; i <= n; i++) P.push([(i / n) * w, rnd(i, seed) * amp]);
  for (let j = 1; j < m; j++) P.push([w - rnd(j, seed + 3) * amp * 0.5, (j / m) * h]);
  for (let i = n; i >= 0; i--) P.push([(i / n) * w, h - rnd(i, seed + 5) * amp]);
  for (let j = m - 1; j > 0; j--) P.push([rnd(j, seed + 9) * amp * 0.5, (j / m) * h]);
  return `polygon(${P.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`;
};
// a strip of sticky tape: straight long edges, zig-zag ends where it was torn off the roll
const tapeClip = (w, h) => {
  const z = 8, n = Math.max(3, Math.round(h / 9)), P = [];
  for (let j = 0; j <= n; j++) P.push([j % 2 ? z : 0, (j / n) * h]);
  for (let j = n; j >= 0; j--) P.push([w - (j % 2 ? z : 0), (j / n) * h]);
  return `polygon(${P.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`;
};
const Tape = ({x, y, w = 150, h = 46, rot = 0, op = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, opacity: op,
    clipPath: tapeClip(w, h), background: `linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%, rgba(0,0,0,0.05)), ${K.tape}`}} />
);
// a piece of paper with a torn outline, a soft shadow and grain
const Sheet = ({w, h, seed, color = K.paper, style, children, grain = true, amp = 7}) => (
  <div style={{position: 'absolute', width: w, height: h, filter: 'drop-shadow(3px 7px 5px rgba(0,0,0,0.38))', ...style}}>
    <div style={{position: 'absolute', inset: 0, clipPath: torn(w, h, seed, amp), backgroundColor: color, backgroundImage: grain ? GRAIN : undefined}} />
    {children}
  </div>
);
// felt-tip writing that wipes on left to right in a few stop-motion steps
const Marker = ({text, x, y, size = 84, color = K.paper, t, at, dur = 0.4, rot = 0, shadow = true, align = 'center'}) => {
  const p = Math.floor(clamp((t - at) / dur) * 6) / 6;
  if (t < at) return null;
  const w = twF(text, size, 400, MARK) + 20;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return (
    <div style={{position: 'absolute', left, top: y - size * 0.62, width: w, transform: `rotate(${rot}deg)`, whiteSpace: 'nowrap',
      fontFamily: MARK, fontSize: size, lineHeight: `${Math.round(size * 1.2)}px`, color, clipPath: `inset(-20% ${((1 - p) * 100).toFixed(1)}% -20% -5%)`,
      textShadow: shadow ? '2px 3px 0 rgba(0,0,0,0.55), 0 0 10px rgba(0,0,0,0.35)' : 'none'}}>{text}</div>
  );
};

// ------------------------------------------------------------------------------------------------ ransom letters
const ransomLayout = (word, fs, seed) => [...String(word)].map((c, i) => {
  const [f, wgt, k] = RANSOM[Math.floor(rnd(i, seed) * RANSOM.length)];
  const sz = fs * (0.84 + 0.3 * rnd(i, seed + 1)) * k;
  const pal = CHIPS[Math.floor(rnd(i, seed + 2) * CHIPS.length)];
  const cw = c === ' ' ? fs * 0.34 : twF(c, sz, wgt, f) + fs * 0.24;
  return {c, f, wgt, sz, cw, ch: fs * 1.18, bg: pal[0], fg: pal[1], rot: (rnd(i, seed + 3) - 0.5) * 14, dy: (rnd(i, seed + 4) - 0.5) * fs * 0.16};
});
// a word in ransom letters centred on (cx, cy); letters land one by one from `at` (each a two-step stop-motion slap)
const Ransom = ({word, fs, seed = 1, t, at, cx, cy, maxW, step = 0.06}) => {
  const L = ransomLayout(word, fs, seed);
  const gap = fs * 0.03, tw = L.reduce((s, l) => s + l.cw + gap, -gap);
  const k = maxW && tw > maxW ? maxW / tw : 1;
  let x = 0;
  return (
    <div style={{position: 'absolute', left: cx - tw / 2, top: cy - fs * 0.59, width: tw, height: fs * 1.18, transform: `scale(${k.toFixed(4)})`}}>
      {L.map((l, i) => {
        const x0 = x; x += l.cw + gap;
        const a = at + i * step;
        if (l.c === ' ' || t < a) return null;
        const pop = t < a + 1 / 12 ? 1.3 : 1;
        return (
          <div key={i} style={{position: 'absolute', left: x0, top: l.dy, width: l.cw, height: l.ch, filter: 'drop-shadow(2px 4px 2px rgba(0,0,0,0.4))',
            transform: `rotate(${(l.rot + boil(t, i, 1.2)).toFixed(2)}deg) scale(${pop})`}}>
            <div style={{position: 'absolute', inset: 0, clipPath: torn(l.cw, l.ch, i + 3, 4, 14), backgroundColor: l.bg, backgroundImage: GRAIN}} />
            <div style={{position: 'absolute', inset: 0, textAlign: 'center', fontFamily: l.f, fontWeight: l.wgt, fontSize: l.sz, lineHeight: `${l.ch}px`, color: l.fg}}>{l.c}</div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ captions
const TempelCaption = ({E, t, page, pi, S, size, fadeOut}) => {
  const W = E.width, ts = sm(t);
  const fs = size || 72, lh = Math.round(fs * 1.34), padX = fs * 0.42;
  const L = capLines(page.words, Math.min(W * 0.8, 1200), (w) => (w.emph ? ['AbrilFatface', 400, fs * 1.04] : [BODY, 400, fs]));
  const q = Math.min(ts >= page.start - 0.04 ? 1 : 0, fadeOut ?? 1);
  if (q <= 0.001 || !L.length) return null;
  const y0 = capCanvas(E), top = y0 - (L.length * (lh + 10)) / 2;
  const slap = ts < page.start + 1 / 12 ? 1.08 : 1;
  return (
    <div style={{position: 'absolute', left: 0, top: -y0, width: W, height: E.height, pointerEvents: 'none', opacity: q}}>
      {L.map((ln, li) => {
        const sw = ln.w + padX * 2, rot = (rnd(pi * 3 + li, 5) - 0.5) * 3.2 + boil(t, li, 0.35);
        const sx = W / 2 - sw / 2 + (rnd(pi * 3 + li, 6) - 0.5) * 40;
        return (
          <div key={li} style={{position: 'absolute', left: sx, top: top + li * (lh + 10), width: sw, height: lh, transform: `rotate(${rot.toFixed(2)}deg) scale(${slap})`,
            filter: 'drop-shadow(2px 5px 3px rgba(0,0,0,0.45))'}}>
            <div style={{position: 'absolute', inset: 0, clipPath: torn(sw, lh, pi * 7 + li, 6, 18), backgroundColor: K.paper, backgroundImage: GRAIN}} />
            <div style={{position: 'absolute', left: padX, top: 0, height: lh, whiteSpace: 'nowrap'}}>
              {ln.words.map((w, k) => {
                const on = ts >= w.start - 0.04;
                if (w.emph) {
                  const ew = w.ww + fs * 0.24, pop = on && ts < w.start + 1 / 12 ? 1.25 : 1;
                  const pal = [[K.yellow, K.ink], [K.red, K.paper], [K.ink, K.yellow]][(pi + k) % 3];
                  return (
                    <span key={k} style={{position: 'relative', display: 'inline-block', marginRight: k < ln.words.length - 1 ? w.sp : 0, width: w.ww, height: lh, verticalAlign: 'top'}}>
                      <span style={{position: 'absolute', left: -fs * 0.12, top: lh * 0.06, width: ew, height: lh * 0.88, opacity: on ? 1 : 0.25,
                        transform: `rotate(${((rnd(pi + k, 9) - 0.5) * 8).toFixed(2)}deg) scale(${pop})`, filter: on ? 'drop-shadow(2px 3px 1px rgba(0,0,0,0.35))' : undefined}}>
                        <span style={{position: 'absolute', inset: 0, clipPath: torn(ew, lh * 0.88, pi + k, 4, 14), backgroundColor: pal[0]}} />
                        <span style={{position: 'absolute', inset: 0, textAlign: 'center', fontFamily: 'AbrilFatface', fontSize: fs * 1.04, lineHeight: `${lh * 0.88}px`, color: pal[1]}}>{w.text}</span>
                      </span>
                    </span>
                  );
                }
                return (
                  <span key={k} style={{display: 'inline-block', marginRight: k < ln.words.length - 1 ? w.sp : 0, fontFamily: BODY, fontSize: fs, lineHeight: `${lh}px`,
                    color: on ? K.ink : K.grey, opacity: on ? 1 : 0.55}}>{w.text}</span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer: kraft frame
const frameHole = (W, H, m) => {
  const P = [], st = 26, a = 9;
  for (let x = m; x <= W - m; x += st) P.push([x, m + (rnd(x, 2) - 0.5) * a]);
  for (let y = m; y <= H - m; y += st) P.push([W - m + (rnd(y, 4) - 0.5) * a, y]);
  for (let x = W - m; x >= m; x -= st) P.push([x, H - m + (rnd(x, 6) - 0.5) * a]);
  for (let y = H - m; y >= m; y -= st) P.push([m + (rnd(y, 8) - 0.5) * a, y]);
  return 'M' + P.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + ' Z';
};
const Kraft = ({E, t}) => {
  const W = E.width, H = E.height, m = 30;
  const hole = frameHole(W, H, m);
  return (
    <>
      {original(E) ? null : (
        <>
          <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.55, mixBlendMode: 'multiply'}} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 60%, rgba(40,22,6,0.4) 100%)'}} />
        </>
      )}
      <AbsoluteFill style={{filter: 'drop-shadow(0 0 7px rgba(0,0,0,0.55))'}}>
        <AbsoluteFill style={{clipPath: `path(evenodd, 'M0 0 H${W} V${H} H0 Z ${hole}')`, backgroundColor: K.kraft, backgroundImage: `${GRAIN}, ${FIBRE}`}} />
      </AbsoluteFill>
      <Tape x={m + 30} y={m + 26} w={170} h={50} rot={-38} />
      <Tape x={W - m - 30} y={m + 26} w={170} h={50} rot={38} />
      <Tape x={m + 30} y={H - m - 26} w={170} h={50} rot={36} />
      <Tape x={W - m - 30} y={H - m - 26} w={170} h={50} rot={-36} />
    </>
  );
};
// a printed photo: slightly flatter, a hair warmer
const tempelFootage = () => ({filter: 'saturate(0.94) contrast(1.05) sepia(0.06)'});

// the face (canvas px) at an element's start, or a sensible stand-in
const faceOr = (E, a) => faceOnCanvas(E, a) || {x: E.width / 2, y: E.height * 0.36, h: E.height * 0.18};
// stop-motion slide in from below / out downwards (0..1 each)
const inOut = (t, a, b, din = 0.25, dout = 0.25) => [qOut(prog(sm(t), a, a + din)), prog(sm(t), b - dout, b)];

// ------------------------------------------------------------------------------------------------ Guntingan
const Guntingan = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 2.5), ts = sm(t);
  const at = num(o.at, a + 0.15), leadAt = num(o.leadAt, a);
  const [, out] = inOut(t, a, b);
  const f = faceOr(E, a);
  const fs = 184, cy = clamp(f.y + f.h * 1.2, H * 0.32, capCanvas(E) - 320);
  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${(out * 60).toFixed(1)}px)`}}>
      {o.lead ? <Marker text={String(o.lead)} x={W / 2} y={cy - fs * 0.95} size={88} t={ts} at={leadAt} rot={-3} /> : null}
      <Ransom word={up(o.word)} fs={fs} seed={7} t={ts} at={at} cx={W / 2} cy={cy} maxW={W * 0.88} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Cap (rubber stamps)
const Cap = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 3), ts = sm(t);
  const items = (o.items || []).slice(0, 3).map((it, i) => ({s: up(it.text), at: num(it.at, a + 0.3 + i * 0.8), c: it.color || [K.red, K.blue, K.ink][i % 3]}));
  const cw = Math.min(W * 0.8, 860), rowH = 190, ch = 70 + items.length * rowH;
  const f = faceOr(E, a);
  const y = clamp(f.y + f.h + 30, H * 0.3, H * 0.82 - ch), x = W / 2 - cw / 2;
  const [pin, out] = inOut(t, a, b);
  const dy = (1 - pin) * H * 0.55 + out * H * 0.55;
  return (
    <AbsoluteFill>
      <Sheet w={cw} h={ch} seed={21} style={{left: x, top: y + dy, transform: `rotate(${(-2 + boil(t, 1, 0.4)).toFixed(2)}deg)`}}>
        <div style={{position: 'absolute', inset: 14, background: `repeating-linear-gradient(180deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 46px, rgba(47,95,174,0.28) 46px, rgba(47,95,174,0.28) 48px)`}} />
        <div style={{position: 'absolute', left: 92, top: 10, bottom: 10, width: 3, background: 'rgba(216,52,44,0.45)'}} />
        <Tape x={cw / 2} y={4} w={200} h={52} rot={-3} />
        {items.map((it, i) => {
          if (ts < it.at) return null;
          const k = ts < it.at + 1 / 12 ? 1.55 : 1;
          const fs = Math.min(104, (cw - 190) / Math.max(4, it.s.length * 0.8));
          const bw = twF(it.s, fs, 400, STAMP) + 70;
          return (
            <div key={i} style={{position: 'absolute', left: cw / 2 - bw / 2 + (i % 2 ? 40 : -30), top: 54 + i * rowH, width: bw, height: rowH - 40,
              transform: `rotate(${((rnd(i, 13) - 0.5) * 14).toFixed(2)}deg) scale(${k})`, opacity: k > 1 ? 0.6 : 0.9,
              WebkitMaskImage: INK, maskImage: INK, border: `8px solid ${it.c}`, borderRadius: 10, boxShadow: `inset 0 0 0 5px ${K.paper}, inset 0 0 0 9px ${it.c}`,
              textAlign: 'center', fontFamily: STAMP, fontSize: fs, lineHeight: `${rowH - 56}px`, color: it.c}}>{it.s}</div>
          );
        })}
      </Sheet>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Sobek (torn strip)
const Sobek = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 3.5), ts = sm(t);
  const text = String(o.text || ''), tearAt = num(o.tearAt, a + 1.6), afterAt = num(o.afterAt, tearAt + 0.6);
  const fs = 104, sw = Math.min(W * 0.88, twF(text, fs, 400, BODY) + 150), sh = 190;
  const f = faceOr(E, a);
  const cy = clamp(f.y + f.h * 1.15, H * 0.34, capCanvas(E) - 240), x = W / 2 - sw / 2, y = cy - sh / 2;  // clear of the captions
  const [pin, out] = inOut(t, a, b);
  // the tear line: a jagged vertical edge near the middle
  const ys = Array.from({length: 15}, (_, j) => [sw * 0.5 + (rnd(j, 17) - 0.5) * 36, (j / 14) * (sh + 20) - 10]);
  const half = (side) => {
    const edge = ys.map(([px, py]) => `${px.toFixed(1)}px ${py.toFixed(1)}px`);
    return side < 0 ? `polygon(-20px -20px, ${edge.join(', ')}, -20px ${sh + 20}px)` : `polygon(${sw + 20}px -20px, ${sw + 20}px ${sh + 20}px, ${[...edge].reverse().join(', ')})`;
  };
  const dt = Math.max(0, ts - tearAt);
  const strip = (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, clipPath: torn(sw, sh, 31, 8, 20), backgroundColor: K.paper, backgroundImage: GRAIN}} />
      <div style={{position: 'absolute', inset: 0, textAlign: 'center', fontFamily: BODY, fontSize: fs, lineHeight: `${sh}px`, color: K.ink}}>{text}</div>
      <Tape x={20} y={sh / 2} w={130} h={46} rot={-80} />
      <Tape x={sw - 20} y={sh / 2} w={130} h={46} rot={84} />
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      {ts < afterAt + 1.5 ? (dt > 0 ? [-1, 1] : [-1]).map((s) => {
        const tx = (1 - pin) * -W * 0.9 * (s < 0 ? 1 : 0.9) + s * dt * (s < 0 ? 240 : 280), ty = dt * dt * (s < 0 ? 1500 : 1800);
        const rot = -2 + s * dt * (s < 0 ? 40 : 55) + boil(t, s + 2, 0.4);
        return (
          <div key={s} style={{position: 'absolute', left: x, top: y, width: sw, height: sh, transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`,
            transformOrigin: s < 0 ? '0% 50%' : '100% 50%', clipPath: dt > 0 ? half(s) : undefined, filter: 'drop-shadow(3px 7px 5px rgba(0,0,0,0.4))'}}>{strip}</div>
        );
      }) : null}
      {o.after ? <Marker text={String(o.after)} x={W / 2} y={cy} size={150} color={K.red} t={ts} at={afterAt} rot={-4} /> : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Pusaran (spiral)
const Pusaran = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 2.5), ts = sm(t);
  const at = num(o.at, a + 0.2);
  const f = faceOr(E, a);
  const cs = Math.min(W * 0.56, 600), cx = W / 2, cy = clamp(f.y + f.h * 0.62 + cs / 2, H * 0.3 + cs / 2, H * 0.86 - cs / 2);
  const R = cs * 0.42, r0 = cs * 0.04, turns = 3.2, N = 260;
  const pts = Array.from({length: N + 1}, (_, i) => {
    const u = i / N, ang = -Math.PI * 0.95 + u * turns * Math.PI * 2, r = lerp(R, r0, Math.pow(u, 0.9));  // from the upper left, clockwise, inwards
    return [cs / 2 + r * Math.cos(ang), cs / 2 + r * Math.sin(ang)];
  });
  const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
  const len = pts.reduce((s_, p, i) => (i ? s_ + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  const draw = Math.floor(clamp((ts - a) / 0.5) * 8) / 8;
  const spin = (ts - a) * 50;  // degrees, in stop-motion steps
  const [pin, out] = inOut(t, a, b, 0.2, 0.3);
  const id = `pus${Math.round(a * 100)}`;
  // the words ride the spiral inwards from its outer end
  const ride = clamp((ts - at) / Math.max(0.8, b - at - 0.3));
  return (
    <AbsoluteFill>
      <Sheet w={cs} h={cs} seed={61} style={{left: cx - cs / 2, top: cy - cs / 2 + ((1 - pin) + out) * H * 0.55, transform: `rotate(${(3 + boil(t, 4, 0.4)).toFixed(2)}deg)`}}>
        <svg width={cs} height={cs} style={{position: 'absolute', inset: 0, overflow: 'visible', transform: `rotate(${spin.toFixed(1)}deg)`}}>
          <defs><path id={id} d={d} /></defs>
          <path d={d} fill="none" stroke={K.ink} strokeWidth={11} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
          {ts >= at ? (
            <text fontFamily={STAMP} fontSize={52} fill={K.red} dy={-14}>
              <textPath href={`#${id}`} startOffset={`${(1 + ride * 24).toFixed(2)}%`}>{up(o.text)}</textPath>
            </text>
          ) : null}
        </svg>
        <Tape x={cs / 2} y={2} w={190} h={52} rot={-4} />
      </Sheet>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Stiker
const STK = [[K.yellow, K.ink], [K.red, K.paper], [K.blue, K.paper], [K.pink, K.ink], [K.green, K.paper], [K.ink, K.yellow]];
const Stiker = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 2), ts = sm(t);
  const text = up(o.text);
  const items = (o.items || []).slice(0, 6).map((it, i) => num(it.at, a + 0.1 + i * 0.3));
  const f = faceOr(E, a);
  const fs = 76, sw = twF(text, fs, 400, STAMP) + 70, sh = fs * 1.6;
  const ANG = [-150, -30, 150, 30, -100, 100];
  const [, out] = inOut(t, a, b, 0.2, 0.2);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      {items.map((at, i) => {
        if (ts < at) return null;
        const ang = (ANG[i % ANG.length] * Math.PI) / 180, rr = f.h * (1.2 + 0.12 * (i % 2));
        const cx = clamp(f.x + Math.cos(ang) * (rr + sw * 0.4), sw / 2 + 50, W - sw / 2 - 50);
        const cy = clamp(f.y + Math.sin(ang) * rr * 0.95, sh / 2 + 120, capCanvas(E) - sh);
        const k = ts < at + 1 / 12 ? 1.45 : 1, pal = STK[i % STK.length];
        return (
          <div key={i} style={{position: 'absolute', left: cx - sw / 2, top: cy - sh / 2, width: sw, height: sh, borderRadius: sh / 2, background: '#FFFFFF', padding: 9,
            boxSizing: 'border-box', transform: `rotate(${((rnd(i, 23) - 0.5) * 26 + boil(t, i, 0.5)).toFixed(2)}deg) scale(${k})`, boxShadow: '3px 7px 6px rgba(0,0,0,0.4)'}}>
            <div style={{width: '100%', height: '100%', borderRadius: sh / 2, background: pal[0], textAlign: 'center', fontFamily: STAMP, fontSize: fs, lineHeight: `${sh - 18}px`, color: pal[1]}}>{text}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Kliping (scissors)
const Scissors = ({x, y, ang, open}) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    {[-1, 1].map((s) => (
      <g key={s} transform={`rotate(${s * open})`}>
        <path d={`M0 0 L74 ${s * 6} L78 ${s * 2} Z`} fill="#D9DCE0" stroke={K.ink} strokeWidth={3} />
        <ellipse cx={-34} cy={s * 16} rx={22} ry={13} fill="none" stroke={s < 0 ? K.red : K.ink} strokeWidth={9} />
      </g>
    ))}
    <circle r={5} fill={K.ink} />
  </g>
);
const Kliping = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 3.5), ts = sm(t);
  const cutAt = num(o.cutAt, a + 1.2), cut0 = a + 0.25;
  const title = String(o.title || '');
  const notes = (o.notes || []).slice(0, 2).map((n, i) => ({s: String(n.text || ''), at: num(n.at, cutAt + 0.6 + i * 0.8)}));
  const cw = Math.min(W * 0.82, 880), tfs = 86, TL = wrapF(title, tfs, cw - 90, 400, BODY).slice(0, 2);
  const ch = 60 + TL.length * tfs * 1.08 + 250;
  const f = faceOr(E, a);
  const y = clamp(f.y + f.h * 0.95, H * 0.3, H * 0.8 - ch - (notes.length ? 150 : 0)), x = W / 2 - cw / 2;
  const [pin, out] = inOut(t, a, b);
  // the outer newspaper page around the story, until it is cut free
  const cutP = clamp((ts - cut0) / Math.max(0.3, cutAt - cut0));
  const freed = ts >= cutAt;
  const lift = freed ? Math.min(1, (ts - cutAt) * 6) : 0;
  const perim = 2 * (cw + ch), s = cutP * perim;
  const sp = s < cw ? [s, 0, 0] : s < cw + ch ? [cw, s - cw, 90] : s < 2 * cw + ch ? [cw - (s - cw - ch), ch, 180] : [0, ch - (s - 2 * cw - ch), 270];
  const cols = [0, 1, 2], colW = (cw - 90 - 40) / 3;
  const story = (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, backgroundColor: K.news, backgroundImage: GRAIN}} />
      {TL.map((l, i) => <div key={i} style={{position: 'absolute', left: 45, top: 36 + i * tfs * 1.08, fontFamily: BODY, fontSize: tfs, lineHeight: `${tfs * 1.08}px`, color: K.ink, whiteSpace: 'nowrap'}}>{l}</div>)}
      <div style={{position: 'absolute', left: 45, right: 45, top: 50 + TL.length * tfs * 1.08, height: 4, background: K.ink}} />
      {cols.map((c) => Array.from({length: 9}, (_, j) => (
        <div key={`${c}-${j}`} style={{position: 'absolute', left: 45 + c * (colW + 20), top: 76 + TL.length * tfs * 1.08 + j * 22, width: colW * (j === 8 ? 0.5 : 0.82 + 0.18 * rnd(j + c * 9, 3)), height: 9, background: 'rgba(27,26,23,0.42)'}} />
      )))}
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${((1 - pin) * H * 0.6 + out * H * 0.6).toFixed(1)}px)`}}>
      {!freed ? (
        <div style={{position: 'absolute', left: x - 60, top: y - 70, width: cw + 120, height: ch + 140, backgroundColor: K.news, backgroundImage: GRAIN, boxShadow: '3px 8px 10px rgba(0,0,0,0.4)'}}>
          {Array.from({length: 3}, (_, j) => <div key={j} style={{position: 'absolute', left: 30, right: 30, top: 18 + j * 16, height: 7, background: 'rgba(27,26,23,0.3)'}} />)}
          {Array.from({length: 3}, (_, j) => <div key={j} style={{position: 'absolute', left: 30, right: 30, bottom: 18 + j * 16, height: 7, background: 'rgba(27,26,23,0.3)'}} />)}
        </div>
      ) : null}
      <div style={{position: 'absolute', left: x, top: y, width: cw, height: ch, transform: `rotate(${(-2.5 * lift + boil(t, 5, 0.3)).toFixed(2)}deg) translateY(${(-10 * lift).toFixed(1)}px)`,
        filter: `drop-shadow(${(2 + 4 * lift).toFixed(1)}px ${(3 + 9 * lift).toFixed(1)}px ${(3 + 5 * lift).toFixed(1)}px rgba(0,0,0,0.42))`}}>
        {story}
        {freed ? <><Tape x={20} y={10} w={150} h={46} rot={-40} /><Tape x={cw - 20} y={ch - 10} w={150} h={46} rot={-40} /></> : null}
      </div>
      {!freed && ts >= cut0 ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <rect x={x} y={y} width={cw} height={ch} fill="none" stroke={K.ink} strokeWidth={4} strokeDasharray="16 12" opacity={0.7} />
          <Scissors x={x + sp[0]} y={y + sp[1]} ang={sp[2]} open={8 + 10 * Math.abs(Math.sin(ts * 22))} />
        </svg>
      ) : null}
      {notes.map((n, i) => {
        const nx = notes.length > 1 ? (i ? W * 0.72 : W * 0.28) : W / 2;
        return <Marker key={i} text={n.s} x={nx} y={y + ch + 95} size={96} t={ts} at={n.at} rot={i ? 3 : -3} />;
      })}
      {notes.length > 1 && ts >= notes[1].at - 0.1 ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(2px 3px 0 rgba(0,0,0,0.5))'}}>
          <path d={`M${W * 0.44} ${y + ch + 100} Q${W / 2} ${y + ch + 70} ${W * 0.56} ${y + ch + 100} M${W * 0.53} ${y + ch + 80} L${W * 0.565} ${y + ch + 101} L${W * 0.535} ${y + ch + 122}`}
            fill="none" stroke={K.paper} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ TempelPage
const TempelPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, ts = sm(t);
  const titleAt = num(o.titleAt, a + 0.4);
  const notes = (o.notes || []).slice(0, 3).map((n, i) => ({s: String(n.text || ''), at: num(n.at, a + 1.2 + i * 1.2)}));
  const pw = Math.min(W * 0.78, 840), ph = pw * 1.06, px = W / 2 - pw / 2, py = H * 0.2;
  const drop = ts < a + 0.15 ? 0 : ts < a + 0.15 + 1 / 12 ? 1.08 : 1;
  const angry = Math.floor(clamp((ts - titleAt - 0.3) / 0.3) * 4) / 4;
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{backgroundColor: K.kraft, backgroundImage: `${GRAIN}, ${FIBRE}`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(40,22,6,0.45) 100%)'}} />
      {drop ? (
        <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, transform: `rotate(${(-2.5 + boil(t, 1, 0.3)).toFixed(2)}deg) scale(${drop})`,
          filter: 'drop-shadow(4px 10px 8px rgba(0,0,0,0.45))'}}>
          <div style={{position: 'absolute', inset: 0, clipPath: torn(pw, ph, 41, 12, 26), backgroundColor: K.paper}} />
          <div style={{position: 'absolute', left: 26, top: 26, width: pw - 52, height: ph - 52, clipPath: torn(pw - 52, ph - 52, 43, 10, 24)}}>
            <SpeakerVideo E={E} at={a + 0.4} w={pw - 52} h={ph - 52} fy={0.42} filter="saturate(0.9) contrast(1.08) sepia(0.08)" />
            <div style={{position: 'absolute', inset: 0, backgroundImage: GRAIN, opacity: 0.5, mixBlendMode: 'multiply'}} />
          </div>
          <Tape x={30} y={20} w={180} h={54} rot={-34} />
          <Tape x={pw - 30} y={20} w={180} h={54} rot={34} />
          <Tape x={pw / 2} y={ph - 4} w={200} h={54} rot={3} />
        </div>
      ) : null}
      <Ransom word={up(o.title)} fs={150} seed={11} t={ts} at={titleAt} cx={W / 2} cy={H * 0.11} maxW={W * 0.9} />
      {angry > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(2px 3px 0 rgba(0,0,0,0.35))'}}>
          {[[-1, 0], [-1, 1], [-1, 2], [1, 0], [1, 1], [1, 2]].map(([s, i]) => {
            const ox = W / 2 + s * (pw / 2 + 30), oy = py + 70 + i * 60, l = 70 * angry;
            const ang = (s < 0 ? 200 : -20) + (i - 1) * 24;
            return <line key={`${s}${i}`} x1={ox} y1={oy} x2={ox + Math.cos((ang * Math.PI) / 180) * l} y2={oy + Math.sin((ang * Math.PI) / 180) * l} stroke={K.red} strokeWidth={12} strokeLinecap="round" />;
          })}
        </svg>
      ) : null}
      {notes.map((n, i) => {
        if (ts < n.at) return null;
        const fs = 96, sw = twF(n.s, fs, 400, MARK) + 110, sh = 150;
        const nx = W / 2 - sw / 2 + (i % 2 ? 70 : -70), ny = py + ph + 50 + i * 175;
        const k = ts < n.at + 1 / 12 ? 1.15 : 1;
        return (
          <Sheet key={i} w={sw} h={sh} seed={51 + i} color={i % 2 ? K.yellow : K.paper} style={{left: nx, top: ny, transform: `rotate(${((i % 2 ? 3 : -3) + boil(t, i + 7, 0.4)).toFixed(2)}deg) scale(${k})`}}>
            <div style={{position: 'absolute', inset: 0, textAlign: 'center', fontFamily: MARK, fontSize: fs, lineHeight: `${sh}px`, color: K.ink}}>{n.s}</div>
            <Tape x={i % 2 ? sw - 10 : 10} y={12} w={120} h={42} rot={i % 2 ? 40 : -40} />
          </Sheet>
        );
      })}
    </Cut>
  );
};

export const OVERLAYS = {Guntingan, Cap, Sobek, Pusaran, Stiker, Kliping, TempelPage};
export const CAPTIONS = {tempel: TempelCaption};
export const LAYERS = {tempel: {under: Kraft}};
export const FOOTAGE = {tempel: tempelFootage};
