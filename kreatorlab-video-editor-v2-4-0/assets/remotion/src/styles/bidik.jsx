// BIDIK (v2.4): the talk as a home video shot on a 90s camcorder, played back on tape. The viewfinder sits over the
// picture (REC, battery, running timecode, corner brackets), the image carries tape softness and scanlines, and the
// things the speaker remembers are drawn on the tape in children's crayon. The warm tape colour is our KASET look
// (Kreatorlab Motion Graphics). Our own kit, drawn from scratch in code.
// Captions `bidik`: camcorder title-generator capitals (VT323): each word appears on its beat, white with a hard
// black shadow and a slight colour fringe; a key word in title yellow.
// Layer `Jendela`: the viewfinder: REC dot, battery, timecode, corner brackets, a centre mark, scanlines, a tracking
// line that rolls down now and then.
// Elements (creative.json overlays; times are planner time refs):
//   Fokus    {at, text}                          autofocus hunts and locks: the picture goes soft, a box closes on the
//                                                face and blinks twice as it sharpens
//   Coret    {items: [{icon, at, label, labelAt, cross, x, y, size, color}], layout}   crayon doodles drawn on the tape beside
//                                                the head; each next item gets a crayon arrow from the last; `cross`
//                                                scribbles one out. Icons: kursi kastil roket bintang matahari rumah
//                                                hati mahkota awan bulan. layout `right` starts on the right of the head
//   Kaset    {title, titleAt}                    a cassette slides in at the top, its label handwritten, reels turning
//   Tracking {at, dur, mode}                     fast-forward (`ff`) or rewind (`rew`): tracking bands roll over the
//                                                picture under a big ▶▶ / ◀◀
//   TvPage   {lines: [{text, at}], offAt}        full frame: an old wooden CRT television in a dim room plays the
//                                                speaker; lines come up as subtitles; at offAt the set switches off
//                                                (the picture collapses to a line, then a dot)
// Full pages roll in like a tape losing vertical hold (`rewind` transition, plates.jsx).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, noise1, prog} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {Cut} from './plates.jsx';
import {original} from './podkit.jsx';
import {qOut, sine} from './zoomkit.js';
import {capCanvas, capEnter, capLines, num, rnd, SpeakerVideo, wrapF} from './kitbase.jsx';

const K = {yellow: '#FFE14D', red: '#FF3B30', white: '#F7F7F2', black: '#0B0B0B', osd: '#F2F2EA', wood: '#6B4426', woodD: '#3E2614',
  crayon: ['#E8473C', '#2F6FD6', '#F2B92C', '#3FA34D', '#8E4FC9', '#F07A2A']};
const OSD = 'VT323', SMALL = 'ShareTechMono', HAND = 'Kalam';
const fringe = (s = 2) => `${-s}px 0 0 rgba(255,40,60,0.55), ${s}px 0 0 rgba(40,220,255,0.5), 3px 4px 0 #000, 0 0 2px #000`;
const tc = (t) => {
  const f = Math.floor(t * 30) % 30, s = Math.floor(t) % 60, m = Math.floor(t / 60);
  return `${m}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
};

// ------------------------------------------------------------------------------------------------ captions
const BidikCaption = ({E, t, page, pi, S, size, fadeOut}) => {
  const W = E.width;
  const fs = size || 84, lh = Math.round(fs * 0.98);
  const words = page.words.map((w) => ({...w, text: String(w.text).toUpperCase()}));
  const L = capLines(words, Math.min(W * 0.86, 1300), () => [OSD, 400, fs]);
  const q = Math.min(t >= page.start - 0.05 ? 1 : 0, fadeOut ?? 1);
  if (q <= 0.001 || !L.length) return null;
  const y0 = capCanvas(E), top = y0 - (L.length * lh) / 2;
  const jit = Math.round((noise1(t * 9, 4) - 0.5) * 3);
  return (
    <div style={{position: 'absolute', left: 0, top: -y0, width: W, height: E.height, pointerEvents: 'none', opacity: q}}>
      {L.map((ln, li) => (
        <div key={li} style={{position: 'absolute', left: W / 2 - ln.w / 2 + jit, top: top + li * lh, height: lh, whiteSpace: 'nowrap'}}>
          {ln.words.map((w, k) => {
            const on = t >= w.start - 0.04;
            return (
              <span key={k} style={{display: 'inline-block', marginRight: k < ln.words.length - 1 ? w.sp : 0, fontFamily: OSD, fontSize: fs, lineHeight: `${lh}px`,
                color: on ? (w.emph ? (S.key || K.yellow) : K.white) : 'transparent', textShadow: on ? fringe(2) : 'none'}}>{w.text}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer: viewfinder
const Jendela = ({E, t}) => {
  const W = E.width, H = E.height;
  const m = Math.round(Math.min(W, H) * 0.06), bl = 70;
  const corner = (x, y, sx, sy) => <path d={`M${x} ${y + sy * bl} V${y} H${x + sx * bl}`} fill="none" stroke={K.osd} strokeWidth={5} />;
  // a tracking line rolls down every few seconds
  const cyc = 6.5, ph = (t % cyc) / cyc, k = Math.floor(t / cyc);
  const roll = ph < 0.16 ? ph / 0.16 : -1;
  const osdTop = H * 0.075;
  return (
    <>
      {original(E) ? null : (
        <>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,0,0.55) 100%)'}} />
          <AbsoluteFill style={{background: 'repeating-linear-gradient(180deg, rgba(0,0,0,0.13) 0px, rgba(0,0,0,0.13) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)'}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,170,90,0.06), rgba(60,120,255,0.04))', mixBlendMode: 'screen'}} />
        </>
      )}
      {roll >= 0 ? (
        <div style={{position: 'absolute', left: 0, top: lerp(-60, H, roll), width: W, height: 26 + 20 * rnd(k, 3),
          background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.05) 7px, rgba(255,255,255,0.3) 11px, rgba(255,255,255,0) 19px)',
          filter: 'blur(1.5px)', mixBlendMode: 'screen'}} />
      ) : null}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(2px 2px 0 rgba(0,0,0,0.65))'}}>
        {corner(m, m + 30, 1, 1)}{corner(W - m, m + 30, -1, 1)}{corner(m, H - m - 30, 1, -1)}{corner(W - m, H - m - 30, -1, -1)}
        <path d={`M${W / 2 - 22} ${H * 0.4} H${W / 2 + 22} M${W / 2} ${H * 0.4 - 22} V${H * 0.4 + 22}`} stroke={K.osd} strokeWidth={3} opacity={0.55} />
        <circle cx={m + 42} cy={osdTop} r={15} fill={K.red} opacity={Math.floor(t * 1.6) % 2 === 0 ? 1 : 0.15} />
        <g transform={`translate(${W - m - 120} ${osdTop - 20})`}>
          <rect x={0} y={0} width={92} height={40} rx={5} fill="none" stroke={K.osd} strokeWidth={4} />
          <rect x={92} y={12} width={8} height={16} fill={K.osd} />
          {[0, 1, 2].map((i) => <rect key={i} x={8 + i * 28} y={8} width={20} height={24} fill={K.osd} />)}
        </g>
      </svg>
      <div style={{position: 'absolute', left: m + 68, top: osdTop - 34, fontFamily: OSD, fontSize: 64, lineHeight: '68px', color: K.osd, textShadow: '2px 2px 0 #000'}}>REC</div>
      <div style={{position: 'absolute', left: m + 26, top: H - m - 140, fontFamily: OSD, fontSize: 60, lineHeight: '60px', color: K.osd, textShadow: '2px 2px 0 #000'}}>{tc(t)}</div>
    </>
  );
};
// tape playback: a hair of softness, warm tape colour and a slow sideways wobble
const bidikFootage = (E, t) => ({
  transform: `translateX(${((noise1(t * 1.7, 9) - 0.5) * 3).toFixed(2)}px)`,
  filter: 'saturate(1.12) contrast(0.95) brightness(1.03) sepia(0.08) blur(0.5px)',
});

// ------------------------------------------------------------------------------------------------ Fokus
const Fokus = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 2);
  const at = num(o.at, a + 0.5);
  if (t < a || t > b) return null;
  const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.38, h: H * 0.2};
  // soft until the lock, hunting (in, out, in) on the way
  const hunt = t < at ? 6 + 5 * Math.sin((t - a) * 9) : 9 * (1 - qOut(prog(t, at, at + 0.22)));
  const p = qOut(prog(t, a, at));
  const box = f.h * lerp(1.9, 1.05, p);
  const on = t < at ? 1 : (Math.floor((t - at) / 0.12) % 2 === 0 || t > at + 0.5 ? 1 : 0.1);
  const out = 1 - sine(prog(t, b - 0.2, b));
  const bl = box * 0.22, x = f.x - box / 2, y = f.y - box / 2, col = t >= at ? '#7CFF6B' : K.osd;
  return (
    <AbsoluteFill style={{opacity: out}}>
      {hunt > 0.3 ? <AbsoluteFill style={{backdropFilter: `blur(${hunt.toFixed(1)}px)`, WebkitBackdropFilter: `blur(${hunt.toFixed(1)}px)`}} /> : null}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: on, filter: 'drop-shadow(2px 2px 0 rgba(0,0,0,0.7))'}}>
        <path d={`M${x} ${y + bl} V${y} H${x + bl} M${x + box - bl} ${y} H${x + box} V${y + bl} M${x + box} ${y + box - bl} V${y + box} H${x + box - bl} M${x + bl} ${y + box} H${x} V${y + box - bl}`}
          fill="none" stroke={col} strokeWidth={6} />
      </svg>
      {o.text ? <div style={{position: 'absolute', left: f.x - 300, width: 600, top: y + box + 18, textAlign: 'center', fontFamily: OSD, fontSize: 60, color: K.osd,
        textShadow: fringe(2), opacity: t >= at ? 1 : 0}}>{String(o.text).toUpperCase()}</div> : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Coret: crayon doodles
// each icon: [color index, path] strokes in a 200 x 200 box
const ICONS = {
  kursi: [[1, 'M58 28 V122 M88 28 V108 M58 28 H88 M58 74 H88'], [1, 'M50 122 H156 V136 H50 Z'], [1, 'M58 136 V184 M148 136 V184 M70 136 V176 M136 136 V176'],
    [4, 'M40 30 Q100 6 160 34 L172 122 Q120 108 52 126 Z']],
  kastil: [[0, 'M25 185 V70 H38 V58 H48 V70 H58 V58 H68 V70 H75 V185'], [0, 'M125 185 V70 H132 V58 H142 V70 H152 V58 H162 V70 H175 V185'],
    [1, 'M75 185 V105 H88 V95 H100 V105 H112 V95 H125 V105'], [1, 'M18 186 H182'], [2, 'M88 185 V152 Q100 132 112 152 V185'],
    [3, 'M100 95 V38 M100 40 L130 50 L100 62'], [1, 'M45 110 V126 M155 110 V126']],
  roket: [[1, 'M100 18 Q134 52 130 124 H70 Q66 52 100 18 Z'], [2, 'M100 58 m-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0'], [0, 'M70 98 L46 138 L70 126 M130 98 L154 138 L130 126'],
    [5, 'M82 126 Q90 160 100 178 Q110 160 118 126'], [2, 'M92 128 Q100 150 108 128']],
  bintang: [[2, 'M100 20 L122 76 L182 78 L134 114 L152 172 L100 138 L48 172 L66 114 L18 78 L78 76 Z']],
  matahari: [[2, 'M100 100 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0'], [5, 'M100 18 V42 M100 158 V182 M18 100 H42 M158 100 H182 M42 42 L58 58 M142 142 L158 158 M158 42 L142 58 M58 142 L42 158']],
  rumah: [[0, 'M22 96 L100 28 L178 96'], [5, 'M40 82 V180 H160 V82'], [1, 'M86 180 V128 H114 V180'], [1, 'M52 104 H76 V128 H52 Z M124 104 H148 V128 H124 Z']],
  hati: [[0, 'M100 176 C40 130 16 96 30 64 C44 34 84 34 100 66 C116 34 156 34 170 64 C184 96 160 130 100 176 Z']],
  mahkota: [[2, 'M30 150 L22 62 L66 104 L100 42 L134 104 L178 62 L170 150 Z'], [0, 'M30 166 H170'], [1, 'M100 112 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0']],
  awan: [[1, 'M44 140 Q16 138 20 112 Q24 86 54 92 Q58 52 98 56 Q132 58 136 88 Q176 80 180 112 Q182 140 152 140 Z']],
  bulan: [[2, 'M128 26 Q60 34 56 100 Q60 166 128 174 Q84 150 82 100 Q84 50 128 26 Z'], [2, 'M150 60 L156 74 L170 76 L158 84 L162 98 L150 90 L138 98 L142 84 L130 76 L144 74 Z']],
};
const Crayon = ({id}) => (
  <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed="3" result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
  </filter>
);
const Coret = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 3);
  const out = 1 - sine(prog(t, b - 0.3, b));
  if (t < a || out <= 0.002) return null;
  const f = faceOnCanvas(E, a) || {x: W / 2, y: H * 0.36, h: H * 0.2};
  const slots = o.layout === 'right' ? [[1, -0.35], [-1, -0.35], [1, 0.55], [-1, 0.55]] : [[-1, -0.35], [1, -0.35], [-1, 0.55], [1, 0.55]];
  const items = (o.items || []).slice(0, 4).map((it, i) => {
    const sz = num(it.size, Math.min(W * 0.3, 300));
    const [sx, sy] = slots[i % slots.length];
    const x = it.x != null ? it.x * W : clamp(f.x + sx * (f.h * 0.62 + sz * 0.52), sz * 0.5 + 30, W - sz * 0.5 - 30);
    const y = it.y != null ? it.y * H : clamp(f.y + sy * f.h * 1.1, H * 0.1 + sz * 0.5, H * 0.62);
    const at = num(it.at, a + 0.3 + i);
    return {...it, i, sz, x, y, at, labelAt: num(it.labelAt, at + 0.35), cross: it.cross != null ? num(it.cross, null) : null, col: it.color};
  });
  const id = `ct${Math.round(a * 100)}`;
  return (
    <AbsoluteFill style={{opacity: out}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs><Crayon id={id} /></defs>
        <g filter={`url(#${id})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
          {items.map((it) => {
            const strokes = ICONS[it.icon] || ICONS.bintang;
            const dur = 0.75, sc = it.sz / 200;
            return (
              <g key={it.i} transform={`translate(${(it.x - it.sz / 2).toFixed(1)} ${(it.y - it.sz / 2).toFixed(1)}) scale(${sc.toFixed(3)}) rotate(${((rnd(it.i, 4) - 0.5) * 10).toFixed(1)} 100 100)`}>
                {strokes.map(([ci, d], k) => {
                  const p = prog(t, it.at - 0.1 + (k / strokes.length) * dur, it.at - 0.1 + ((k + 1) / strokes.length) * dur);
                  if (p <= 0) return null;
                  const c = it.col || K.crayon[ci % K.crayon.length];
                  return (
                    <g key={k}>
                      <path d={d} stroke={c} strokeWidth={9 / sc} pathLength={1} strokeDasharray={`${p} 1`} opacity={0.92} />
                      <path d={d} stroke={c} strokeWidth={4 / sc} pathLength={1} strokeDasharray={`${p} 1`} opacity={0.5} transform="translate(3 -2)" />
                    </g>
                  );
                })}
                {it.cross != null ? (() => {
                  const p = prog(t, it.cross - 0.05, it.cross + 0.4);
                  return p > 0 ? <path d="M20 40 L180 60 L24 90 L176 112 L22 140 L178 162" stroke="#1A1A1A" strokeWidth={10 / sc} pathLength={1} strokeDasharray={`${p} 1`} opacity={0.85} /> : null;
                })() : null}
              </g>
            );
          })}
          {items.slice(1).map((it, k) => {
            const pr = items[k], p = prog(t, it.at - 0.45, it.at - 0.1);
            if (p <= 0) return null;
            const x0 = pr.x + Math.sign(it.x - pr.x) * pr.sz * 0.42, y0 = pr.y + pr.sz * 0.1, x1 = it.x - Math.sign(it.x - pr.x) * it.sz * 0.42, y1 = it.y + it.sz * 0.1;
            const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 110;
            const ang = Math.atan2(y1 - my, x1 - mx);
            const hd = `M${x1 - 34 * Math.cos(ang - 0.5)} ${y1 - 34 * Math.sin(ang - 0.5)} L${x1} ${y1} L${x1 - 34 * Math.cos(ang + 0.5)} ${y1 - 34 * Math.sin(ang + 0.5)}`;
            return (
              <g key={`a${k}`} stroke={K.crayon[0]} strokeWidth={8}>
                <path d={`M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}`} pathLength={1} strokeDasharray={`${p} 1`} />
                {p >= 1 ? <path d={hd} /> : null}
              </g>
            );
          })}
        </g>
      </svg>
      {items.map((it) => {
        if (!it.label) return null;
        const p = prog(t, it.labelAt - 0.05, it.labelAt + 0.35);
        const s = String(it.label);
        return (
          <div key={`l${it.i}`} style={{position: 'absolute', left: it.x - 260, width: 520, top: it.y + it.sz * 0.5 + 4, textAlign: 'center', fontFamily: HAND, fontWeight: 700,
            fontSize: 64, lineHeight: '70px', color: it.col || K.crayon[(it.i + 1) % K.crayon.length], transform: `rotate(${((rnd(it.i, 9) - 0.5) * 8).toFixed(1)}deg)`,
            clipPath: `inset(-20% ${((1 - p) * 100).toFixed(1)}% -20% 0)`, textShadow: '0 0 1px rgba(0,0,0,0.4), 2px 2px 0 rgba(0,0,0,0.35)'}}>{s}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Kaset
const Kaset = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 3);
  const pin = qOut(prog(t, a, a + 0.45)), pout = sine(prog(t, b - 0.3, b));
  if (pin <= 0.001 || pout >= 0.999) return null;
  const cw = Math.min(W * 0.56, 620), ch = cw * 0.63;
  // under the chin (over the chest), clear of the mouth; its label is the line, so the caption steps aside
  const f = faceOnCanvas(E, a) || {x: W / 2, y: H * 0.36, h: H * 0.2};
  const x = W / 2 - cw / 2 + (1 - pin) * -W + pout * W, y = clamp(f.y + f.h + 30, H * 0.3, H * 0.8 - ch);   // the caption hides while it shows (hide_captions)
  const title = String(o.title || '');
  const tAt = num(o.titleAt, a + 0.4), tp = prog(t, tAt - 0.05, tAt + Math.max(0.5, title.length * 0.04));
  const tl = wrapF(title, 58, cw * 0.74, 700, HAND).slice(0, 2);
  const spin = (t - a) * 220;
  const reel = (cx) => (
    <g transform={`translate(${cx} ${ch * 0.58}) rotate(${spin.toFixed(1)})`}>
      <circle r={ch * 0.13} fill="#F5EFE2" stroke="#2A2622" strokeWidth={4} />
      {[0, 60, 120, 180, 240, 300].map((d) => <rect key={d} x={-5} y={-ch * 0.11} width={10} height={ch * 0.06} fill="#2A2622" transform={`rotate(${d})`} />)}
      <circle r={ch * 0.035} fill="#2A2622" />
    </g>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, width: cw, height: ch, transform: `rotate(${lerp(-6, -2, pin).toFixed(2)}deg)`,
      filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.55))'}}>
      <svg width={cw} height={ch} style={{position: 'absolute', inset: 0}}>
        <rect x={0} y={0} width={cw} height={ch} rx={22} fill="#24211E" />
        <rect x={10} y={10} width={cw - 20} height={ch - 20} rx={16} fill="none" stroke="#3A3530" strokeWidth={3} />
        <rect x={cw * 0.07} y={ch * 0.08} width={cw * 0.86} height={ch * 0.7} rx={10} fill="#EDE3CE" />
        <rect x={cw * 0.07} y={ch * 0.08} width={cw * 0.86} height={ch * 0.11} rx={10} fill="#E05A3A" />
        <rect x={cw * 0.07} y={ch * 0.17} width={cw * 0.86} height={ch * 0.03} fill="#F2B92C" />
        {[0.3, 0.38].map((v) => <line key={v} x1={cw * 0.12} x2={cw * 0.88} y1={ch * v} y2={ch * v} stroke="#C9BBA0" strokeWidth={2} />)}
        <rect x={cw * 0.24} y={ch * 0.45} width={cw * 0.52} height={ch * 0.26} rx={ch * 0.13} fill="#3A332C" />
        <rect x={cw * 0.4} y={ch * 0.5} width={cw * 0.2} height={ch * 0.16} fill="#6B5A46" opacity={0.7} />
        {reel(cw * 0.32)}{reel(cw * 0.68)}
        <path d={`M${cw * 0.2} ${ch} L${cw * 0.26} ${ch * 0.82} H${cw * 0.74} L${cw * 0.8} ${ch}`} fill="#1B1917" />
        {[0.34, 0.5, 0.66].map((v) => <circle key={v} cx={cw * v} cy={ch * 0.92} r={7} fill="#0E0D0C" />)}
      </svg>
      {tl.map((l, i) => {
        const pk = clamp(tp * tl.length - i);
        return (
          <div key={i} style={{position: 'absolute', left: cw * 0.1, width: cw * 0.8, top: ch * 0.2 + i * 58 - (tl.length - 1) * 10, textAlign: 'center', fontFamily: HAND, fontWeight: 700,
            fontSize: 58, lineHeight: '62px', color: '#1E3A8A', clipPath: `inset(-20% ${((1 - pk) * 100).toFixed(1)}% -20% 0)`, transform: 'rotate(-1.5deg)'}}>{l}</div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ Tracking (FF / REW)
const Tracking = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 1.2);
  if (t < a || t > b) return null;
  const rew = o.mode === 'rew';
  const k = Math.floor(t * 30);
  const amt = Math.sin(Math.PI * prog(t, a, b));
  return (
    <AbsoluteFill>
      {Array.from({length: 5}, (_, i) => {
        const y = ((rnd(k + i * 13, 2) + (rew ? -1 : 1) * (t - a) * 1.6) % 1 + 1) % 1;
        const hh = 18 + 60 * rnd(k + i, 5);
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: y * H, width: W, height: hh, backdropFilter: `blur(3px) brightness(1.5)`, WebkitBackdropFilter: 'blur(3px) brightness(1.5)',
            transform: `translateX(${((rnd(k + i, 7) - 0.5) * 60 * amt).toFixed(1)}px)`, opacity: amt,
            background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.25) 0px, rgba(255,255,255,0) 6px, rgba(255,255,255,0.18) 13px, rgba(255,255,255,0) 21px)'}} />
        );
      })}
      <div style={{position: 'absolute', left: 0, width: W, top: H * 0.16, textAlign: 'center', fontFamily: OSD, fontSize: 150, lineHeight: '150px', color: K.osd,
        textShadow: fringe(3), opacity: Math.floor(t * 4) % 2 === 0 ? 1 : 0.4}}>{rew ? '◀◀' : '▶▶'}</div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ TvPage
const TvPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start;
  const tw_ = Math.min(W * 0.94, 1010), th = tw_ * 0.98, tx = W / 2 - tw_ / 2, ty = H * 0.22;
  const fy = ty + th + 4;  // the top of the low table the set stands on
  const sw = tw_ * 0.74, sh = th * 0.74, sx = tx + tw_ * 0.06, sy = ty + th * 0.08;
  const off = num(o.offAt, 1e9);
  const c1 = prog(t, off, off + 0.12), c2 = prog(t, off + 0.12, off + 0.28), c3 = prog(t, off + 0.28, off + 0.9);
  const isOn = t < off + 0.28;
  const lines = (o.lines || []).slice(0, 6).map((l, i) => ({s: String(l.text || '').toUpperCase(), at: num(l.at, a + 0.6 + i * 1.2)}));
  const cur = lines.reduce((acc, l, i) => (t >= l.at - 0.05 ? i : acc), -1);
  const dim = 1 - 0.35 * c2;
  const knob = (cx, cy, r, rot) => (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <circle r={r} fill="#2B2420" stroke="#120E0B" strokeWidth={4} /><rect x={-3} y={-r + 4} width={6} height={r * 0.6} fill="#CFC5B5" />
    </g>
  );
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{background: `linear-gradient(180deg, #3A2A1E 0%, #2A1D14 80%, #1C130D 80%, #150E09 100%)`, filter: `brightness(${dim.toFixed(3)})`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: `brightness(${dim.toFixed(3)})`}}>
        {Array.from({length: 14}, (_, i) => <line key={i} x1={(i + 0.5) * W / 14} x2={(i + 0.5) * W / 14} y1={0} y2={H * 0.8} stroke="#000" strokeWidth={3} opacity={0.18} />)}
        <rect x={0} y={fy + 160} width={W} height={10} fill="#4A3423" />
        <rect x={W * 0.03} y={fy} width={W * 0.94} height={26} rx={6} fill="#5A3A20" />
        <rect x={W * 0.05} y={fy + 26} width={W * 0.9} height={170} fill="#3E2614" />
        {[0.07, 0.52].map((v) => <rect key={v} x={W * v} y={fy + 44} width={W * 0.41} height={130} rx={6} fill="#4A2E18" stroke="#2A190C" strokeWidth={4} />)}
        {[0.27, 0.72].map((v) => <circle key={v} cx={W * v} cy={fy + 109} r={9} fill="#C9A45C" />)}
        <rect x={W * 0.1} y={fy - 34} width={190} height={34} rx={4} fill="#1A1A1A" /><rect x={W * 0.1 + 20} y={fy - 28} width={150} height={20} fill="#E9E1CF" />
        <path d={`M${W / 2 - 18} ${ty - 6} L${W / 2 - 150} ${ty - 230} M${W / 2 + 18} ${ty - 6} L${W / 2 + 170} ${ty - 250}`} stroke="#9A9A9A" strokeWidth={6} strokeLinecap="round" />
        <circle cx={W / 2 - 150} cy={ty - 230} r={9} fill="#BDBDBD" /><circle cx={W / 2 + 170} cy={ty - 250} r={9} fill="#BDBDBD" />
        <ellipse cx={W / 2} cy={ty - 4} rx={46} ry={24} fill="#2A2420" />
        <defs>
          <linearGradient id="tvwood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7A4E2C" /><stop offset="0.5" stopColor={K.wood} /><stop offset="1" stopColor={K.woodD} /></linearGradient>
        </defs>
        <rect x={tx} y={ty} width={tw_} height={th} rx={34} fill="url(#tvwood)" />
        {Array.from({length: 9}, (_, i) => <path key={i} d={`M${tx + 20} ${ty + 30 + i * th / 9} Q${tx + tw_ / 2} ${ty + 22 + i * th / 9 + (i % 2 ? 10 : -8)} ${tx + tw_ - 20} ${ty + 30 + i * th / 9}`} stroke="#3A2312" strokeWidth={2} fill="none" opacity={0.35} />)}
        <rect x={sx - 22} y={sy - 22} width={sw + 44} height={sh + 44} rx={48} fill="#1E1C1A" />
        <rect x={tx + tw_ * 0.83} y={sy} width={tw_ * 0.13} height={sh} rx={12} fill="#2A2420" />
        {knob(tx + tw_ * 0.895, sy + sh * 0.16, 30, 30 + (t - a) * 0)}{knob(tx + tw_ * 0.895, sy + sh * 0.4, 30, -40)}
        {Array.from({length: 7}, (_, i) => <line key={i} x1={tx + tw_ * 0.855} x2={tx + tw_ * 0.935} y1={sy + sh * 0.6 + i * 18} y2={sy + sh * 0.6 + i * 18} stroke="#0E0C0A" strokeWidth={6} />)}
        <circle cx={tx + tw_ * 0.895} cy={sy + sh * 0.97} r={8} fill={isOn ? '#E8473C' : '#4A1A16'} />
        <rect x={tx + 40} y={ty + th - 6} width={60} height={28} fill="#1C130D" /><rect x={tx + tw_ - 100} y={ty + th - 6} width={60} height={28} fill="#1C130D" />
      </svg>
      <div style={{position: 'absolute', left: sx, top: sy, width: sw, height: sh, borderRadius: 40, overflow: 'hidden', background: '#0D100F'}}>
        {isOn ? (
          <div style={{position: 'absolute', inset: 0, transform: `scaleY(${(1 - 0.995 * c1).toFixed(4)}) scaleX(${(1 - 0.985 * c2).toFixed(4)})`,
            filter: c1 > 0 ? `brightness(${(1 + 3 * c1).toFixed(2)})` : undefined}}>
            <SpeakerVideo E={E} at={a + 0.5} w={sw} h={sh} fy={0.45} filter="saturate(1.2) contrast(1.08) brightness(1.05) blur(0.6px)" />
            <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(180deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)'}} />
            {cur >= 0 ? (
              <div style={{position: 'absolute', left: 0, width: sw, bottom: 34, textAlign: 'center'}}>
                {wrapF(lines[cur].s, 64, sw - 80, 400, OSD).map((l, i) => (
                  <div key={`${cur}-${i}`}><span style={{display: 'inline-block', background: 'rgba(0,0,0,0.72)', padding: '0 16px', fontFamily: OSD, fontSize: 64, lineHeight: '70px',
                    color: i === 0 && cur === lines.length - 1 ? K.yellow : K.white, textShadow: '0 0 6px rgba(255,255,255,0.4)'}}>{l}</span></div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
        {c3 > 0 && c3 < 1 ? <div style={{position: 'absolute', left: sw / 2 - 8, top: sh / 2 - 8, width: 16, height: 16, borderRadius: 8, background: '#fff',
          boxShadow: '0 0 30px 10px rgba(255,255,255,0.8)', opacity: 1 - c3}} /> : null}
        <div style={{position: 'absolute', inset: 0, borderRadius: 40, boxShadow: 'inset 0 0 90px rgba(0,0,0,0.75)',
          background: 'radial-gradient(ellipse 60% 35% at 30% 20%, rgba(255,255,255,0.14), rgba(255,255,255,0) 70%)'}} />
      </div>
    </Cut>
  );
};

export const OVERLAYS = {Fokus, Coret, Kaset, Tracking, TvPage};
export const CAPTIONS = {bidik: BidikCaption};
export const LAYERS = {bidik: {under: Jendela}};
export const FOOTAGE = {bidik: bidikFootage};
