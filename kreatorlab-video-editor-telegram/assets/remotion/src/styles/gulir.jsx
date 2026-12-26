// GULIR (v2.4): a black-and-white feed. The talking head in high-contrast monochrome under frosted glass panels, every
// word typed in JetBrains Mono with a block cursor (the TERMINAL look of Kreatorlab Motion Graphics), key words
// inverted. Our own kit, drawn from scratch in code.
// Captions `gulir`: a glass panel at the caption line, a grey prompt mark, the words typed letter by letter as they are
// said, the cursor riding the end; an emphasised word is inverted (white block, black letters).
// Layer `Kaca`: a dark vignette and a thin scroll bar at the right edge whose thumb runs down the video.
// Elements (creative.json overlays; times are planner time refs):
//   Hook     {lines: [{text, at}], y}        the opening line as a block of capitals, each line fitted to the same
//                                            width, warped in (stretched, blurred) on its word; the picture dims
//   Counter  {from, to, at, toAt, label}     an odometer in a glass panel rolls from `from` to `to` (slowing down), the
//                                            label typed under it
//   Roller   {lead, leadAt, items: [{text, at}]}   a glass panel: the lead typed, under it a slot reel that spins and
//                                            lands on each item as it is said ("kerja dua kali lebih [PINTAR]")
//   Prompt   {text, at}                      one typed line in a glass pill at the top, a cursor blinking after it
//   Ask      {text, at, choices: [{text, at}], pick, pickAt}   a glass dialog: the question typed, a button per choice,
//                                            a pointer wanders to the first, then glides to `pick` and clicks it
//   FeedPage {lines: [{text, at, key}]}      full frame: the speaker in a rounded card at the top, a glass card per
//                                            line rising in under it like a feed (key: true inverts the card)
// Full pages scroll in from the bottom and away to the top (`scroll` transition, plates.jsx).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog} from '../lib/anim.js';
import {Cut} from './plates.jsx';
import {original} from './podkit.jsx';
import {qOut, sine} from './zoomkit.js';
import {capCanvas, capEnter, num, rnd, SpeakerVideo, twF, typedN, wrapF} from './kitbase.jsx';

const K = {black: '#0A0A0A', ink: '#111111', white: '#F4F4F1', grey: '#8C8C8C', dim: '#5A5A5A'};
const MONO = 'JetBrainsMono';
const ADV = 0.6;  // JetBrains Mono advance per em
const glass = (r = 22, a = 0.12) => ({borderRadius: r, background: `linear-gradient(160deg, rgba(255,255,255,${a + 0.06}) 0%, rgba(255,255,255,${a * 0.4}) 100%)`,
  backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1.5px solid rgba(255,255,255,0.28)',
  boxShadow: '0 18px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.22)'});
const blink = (t) => (Math.floor(t * 2.4) % 2 === 0 ? 1 : 0.15);
const Cursor = ({fs, on = 1, color = K.white}) => (
  <span style={{display: 'inline-block', width: fs * 0.55, height: fs * 0.95, marginLeft: fs * 0.06, verticalAlign: `-${(fs * 0.14).toFixed(1)}px`,
    background: color, opacity: on}} />
);
// a typed line with its cursor (n letters shown)
const Typed = ({s, n, fs, cursor = true, t, color = K.white}) => (
  <>
    <span style={{color}}>{String(s).slice(0, n)}</span>
    {cursor ? <Cursor fs={fs} on={n < String(s).length ? 1 : blink(t)} color={color} /> : null}
  </>
);

// ------------------------------------------------------------------------------------------------ captions
const GulirCaption = ({E, t, page, pi, S, size, fadeOut}) => {
  const W = E.width;
  const fs = size || 56, lh = Math.round(fs * 1.34), cw = fs * ADV;
  const maxC = Math.floor(Math.min(W * 0.8, 980) / cw) - 2;
  const lines = [];
  let cur = [], n = 0;
  page.words.forEach((w) => {
    const s = String(w.text).toLowerCase(), l = s.length;
    if (cur.length && n + 1 + l > maxC) { lines.push(cur); cur = []; n = 0; }
    cur.push({...w, s}); n += (n ? 1 : 0) + l;
  });
  if (cur.length) lines.push(cur);
  const L = lines.slice(0, 3);
  const q = Math.min(capEnter(E, t, page, pi, 0.14), fadeOut ?? 1);
  if (q <= 0.001 || !L.length) return null;
  const y0 = capCanvas(E);
  const chars = Math.max(...L.map((ln) => ln.reduce((a, w, k) => a + w.s.length + (k ? 1 : 0), 0)));
  const pad = 30, bw = (chars + 2.2) * cw + 2 * pad, bh = L.length * lh + 2 * pad - 10;
  // the last word that has started typing carries the cursor
  let last = null;
  L.forEach((ln, li) => ln.forEach((w, k) => { if (t >= w.start - 0.03) last = `${li}-${k}`; }));
  return (
    <div style={{position: 'absolute', left: 0, top: -y0, width: W, height: E.height, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: W / 2 - bw / 2, top: y0 - bh / 2, width: bw, height: bh, ...glass(24, 0.1),
        opacity: clamp(q * 1.4), transform: `translateY(${((1 - q) * 30).toFixed(1)}px) scale(${(0.96 + 0.04 * q).toFixed(4)})`}}>
        <div style={{position: 'absolute', left: pad, top: pad - 5, fontFamily: MONO, fontWeight: 700, fontSize: fs, lineHeight: `${lh}px`, whiteSpace: 'pre'}}>
          {L.map((ln, li) => (
            <div key={li} style={{height: lh}}>
              <span style={{color: K.grey}}>{li === 0 ? '› ' : '  '}</span>
              {ln.map((w, k) => {
                const dur = Math.max(0.1, (w.end - w.start) * 0.85);
                const nn = typedN(w.s, t, w.start - 0.03, Math.max(22, w.s.length / dur));
                const tail = k < ln.length - 1 ? ' ' : '';
                const isLast = last === `${li}-${k}`;
                if (w.emph) {
                  const p = qOut(prog(t, w.start - 0.03, w.start + 0.14));
                  return (
                    <span key={k}>
                      <span style={{position: 'relative'}}>
                        <span style={{position: 'absolute', left: -cw * 0.15, right: -cw * 0.15, top: lh * 0.12, bottom: lh * 0.1, background: K.white,
                          transform: `scaleX(${p.toFixed(3)})`, transformOrigin: '0 50%'}} />
                        <span style={{position: 'relative', color: p > 0.5 ? K.black : 'transparent'}}>{w.s}</span>
                      </span>
                      {isLast ? <Cursor fs={fs} on={blink(t)} /> : null}{tail}
                    </span>
                  );
                }
                return <span key={k}><Typed s={w.s} n={nn} fs={fs} t={t} cursor={isLast} />{nn < w.s.length ? <span style={{color: 'transparent'}}>{w.s.slice(nn)}</span> : null}{tail}</span>;
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer
const Kaca = ({E, t}) => {
  const W = E.width, H = E.height;
  const D = E.duration || 30;
  const th = H * 0.1, y0 = H * 0.2, y1 = H * 0.78;
  const ty = lerp(y0, y1 - th, clamp(t / D));
  return (
    <>
      {original(E) ? null : <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.6) 100%)'}} />}
      <div style={{position: 'absolute', left: W - 20, top: y0, width: 5, height: y1 - y0, borderRadius: 3, background: 'rgba(255,255,255,0.12)'}} />
      <div style={{position: 'absolute', left: W - 21, top: ty, width: 7, height: th, borderRadius: 4, background: 'rgba(255,255,255,0.55)'}} />
    </>
  );
};

// ------------------------------------------------------------------------------------------------ Hook
const Hook = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 2.5);
  const vis = qOut(prog(t, a, a + 0.2)) * (1 - sine(prog(t, b - 0.25, b)));
  if (vis <= 0.002) return null;
  const BW = Math.min(W * 0.86, 1500);
  const lines = (o.lines || []).slice(0, 4).map((l, i) => {
    const s = String(l.text || '').toUpperCase();
    const fs = Math.min(230, BW / Math.max(1, s.length * ADV));
    return {s, fs, at: num(l.at, a + 0.1 + i * 0.5)};
  });
  const tot = lines.reduce((acc, l) => acc + l.fs * 0.98, 0);
  let y = H * (o.y ?? 0.62) - tot / 2;
  return (
    <AbsoluteFill style={{opacity: vis}}>
      {original(E) ? null : <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.7) 100%)'}} />}
      {lines.map((l, i) => {
        const top = y; y += l.fs * 0.98;
        const p = qOut(prog(t, l.at - 0.04, l.at + 0.3));
        if (p <= 0.001) return null;
        const u = 1 - p;
        return (
          <div key={i} style={{position: 'absolute', left: W / 2 - BW / 2, top, width: BW, height: l.fs * 0.98, textAlign: 'center', fontFamily: MONO, fontWeight: 800,
            fontSize: l.fs, lineHeight: `${(l.fs * 0.98).toFixed(1)}px`, color: K.white, whiteSpace: 'nowrap', opacity: clamp(p * 1.5),
            transform: `translateY(${(-u * 80).toFixed(1)}px) scaleY(${(1 + 2.4 * u).toFixed(3)}) scaleX(${(1 - 0.35 * u).toFixed(3)})`, transformOrigin: '50% 0%',
            filter: u > 0.02 ? `blur(${(u * 16).toFixed(1)}px)` : undefined, textShadow: '0 6px 30px rgba(0,0,0,0.5)'}}>{l.s}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Counter
const Counter = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 2.5);
  const vis = qOut(prog(t, a, a + 0.3)) * (1 - sine(prog(t, b - 0.25, b)));
  if (vis <= 0.002) return null;
  const from = Math.round(num(o.from, 0)), to = Math.round(num(o.to, 100));
  const at = num(o.at, a + 0.2), toAt = Math.max(num(o.toAt, at + 1.2), at + 0.8);
  const e = (p) => 1 - (1 - p) ** 3;
  const v = from + (to - from) * e(prog(t, at, toAt));
  const vd = (to - from) * 3 * (1 - prog(t, at, toAt)) ** 2 / (toAt - at);  // speed in units per second
  const nd = Math.max(String(Math.abs(to)).length, String(Math.abs(from)).length);
  const fs = Math.min(170, (W * 0.62) / (nd * ADV)), dh = fs * 1.05, dw = fs * ADV;
  const done = t >= toAt;
  const land = qOut(prog(t, toAt, toAt + 0.25));
  const label = String(o.label || '').toUpperCase();
  const ln = typedN(label, t, toAt - 0.2, 30);
  const pw = nd * dw + 90, ph = dh + 60 + (label ? 76 : 0);
  const cy = H * (o.y ?? 0.17);
  return (
    <div style={{position: 'absolute', left: W / 2 - pw / 2, top: cy - ph / 2, width: pw, height: ph, ...glass(28, 0.1), opacity: vis,
      transform: `translateY(${((1 - vis) * -30).toFixed(1)}px) scale(${(1 + 0.04 * Math.sin(Math.PI * land)).toFixed(4)})`,
      boxShadow: `0 18px 50px rgba(0,0,0,0.45), 0 0 ${(40 * Math.sin(Math.PI * land)).toFixed(1)}px rgba(255,255,255,0.35)`}}>
      <div style={{position: 'absolute', left: 45, top: 30, width: nd * dw, height: dh, overflow: 'hidden', fontFamily: MONO, fontWeight: 800, fontSize: fs, lineHeight: `${dh}px`}}>
        {Array.from({length: nd}, (_, i) => {
          // an odometer: the ones wheel turns all the time, a higher wheel only rolls while everything under it passes 9..0
          const pw10 = 10 ** (nd - 1 - i);
          const dig = Math.floor(v / pw10) % 10;
          const fr = done ? 0 : pw10 === 1 ? v % 1 : clamp((v % pw10) - (pw10 - 1));
          const lead = i < nd - 1 && Math.floor(v) < pw10;
          const sp = Math.abs(vd) / pw10;
          return (
            <div key={i} style={{position: 'absolute', left: i * dw, top: 0, width: dw, height: dh, filter: sp > 6 && !done ? `blur(${Math.min(8, sp / 6).toFixed(1)}px)` : undefined}}>
              {[0, 1].map((k) => (
                <div key={k} style={{position: 'absolute', left: 0, top: (k - fr) * dh, width: dw, textAlign: 'center',
                  color: lead && !(k === 1 && fr > 0.5) ? K.dim : K.white}}>{(dig + k) % 10}</div>
              ))}
            </div>
          );
        })}
      </div>
      {label ? (
        <div style={{position: 'absolute', left: 0, width: pw, top: dh + 52, textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 38,
          letterSpacing: '0.16em', whiteSpace: 'pre'}}><Typed s={label} n={ln} fs={38} t={t} color={K.white} cursor={ln > 0} /></div>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ Roller
const Roller = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 4);
  const vis = qOut(prog(t, a, a + 0.3)) * (1 - sine(prog(t, b - 0.3, b)));
  if (vis <= 0.002) return null;
  const items = (o.items || []).slice(0, 6).map((it, i) => ({s: String(it.text || '').toUpperCase(), at: num(it.at, a + 0.6 + i)}));
  const n = Math.max(1, items.length);
  const lead = String(o.lead || '').toLowerCase(), leadAt = num(o.leadAt, a + 0.05);
  const lfs = 50, ifs = Math.min(128, (W * 0.74) / (Math.max(...items.map((x) => x.s.length), 4) * ADV));
  const rh = ifs * 1.2;
  const iw = Math.max(...items.map((x) => x.s.length), 4) * ifs * ADV + 70;
  const pw = Math.max(iw, (lead.length + 2) * lfs * ADV) + 70, ph = lfs * 1.4 + rh + 110;
  const cy = Math.min(capCanvas(E) - 60, H * (o.y ?? 0.7));
  // reel position (in items): spins before the first word, then rolls one full turn plus a step onto each next item
  const k = items.reduce((acc, x, i) => (t >= x.at - 0.32 ? i : acc), -1);
  let pos, sp = 0;
  if (k < 0) { pos = (t - a) * 9; sp = 9; }
  else {
    const it = items[k], p = prog(t, it.at - 0.32, it.at);
    const startPos = k === 0 ? (it.at - 0.32 - a) * 9 : k - 1 + n;
    const target = k + n * Math.ceil((startPos - k) / n + 1);
    const ease = 1 - (1 - p) ** 3;
    const over = Math.sin(clamp(prog(t, it.at, it.at + 0.3)) * Math.PI) * 0.12 * (1 - prog(t, it.at, it.at + 0.3));
    pos = lerp(startPos, target, ease) - over;
    sp = p < 1 ? (target - startPos) * 3 * (1 - p) ** 2 / 0.32 : 0;
  }
  const land = k >= 0 ? Math.sin(Math.PI * clamp(prog(t, items[k].at, items[k].at + 0.25))) : 0;
  const base = Math.floor(pos), fr = pos - base;
  const ln = typedN(lead, t, leadAt, 34);
  return (
    <div style={{position: 'absolute', left: W / 2 - pw / 2, top: cy - ph / 2, width: pw, height: ph, ...glass(30, 0.1), opacity: vis,
      transform: `translateY(${((1 - vis) * 40).toFixed(1)}px)`}}>
      <div style={{position: 'absolute', left: 0, width: pw, top: 34, textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: lfs, lineHeight: `${lfs * 1.3}px`, whiteSpace: 'pre'}}>
        <span style={{color: K.grey}}>› </span><Typed s={lead} n={ln} fs={lfs} t={t} cursor={k < 0} />
      </div>
      <div style={{position: 'absolute', left: pw / 2 - iw / 2, top: lfs * 1.4 + 56, width: iw, height: rh, borderRadius: 16, overflow: 'hidden',
        background: K.white, boxShadow: `0 0 ${(50 * land).toFixed(1)}px rgba(255,255,255,0.6)`}}>
        <div style={{position: 'absolute', inset: 0, filter: sp > 2 ? `blur(${Math.min(10, sp * 0.5).toFixed(1)}px)` : undefined}}>
          {[-1, 0, 1].map((d) => {
            const idx = (((base + d) % n) + n) % n;
            return (
              <div key={d} style={{position: 'absolute', left: 0, width: iw, top: (d - fr) * rh, height: rh, textAlign: 'center', fontFamily: MONO, fontWeight: 800,
                fontSize: ifs, lineHeight: `${rh}px`, color: K.black}}>{items[idx] ? items[idx].s : ''}</div>
            );
          })}
        </div>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 78%, rgba(0,0,0,0.35) 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: pw / 2 - iw / 2 - 26, top: lfs * 1.4 + 56 + rh / 2 - 12, width: 0, height: 0, borderTop: '12px solid transparent',
        borderBottom: '12px solid transparent', borderLeft: `16px solid ${K.white}`}} />
      <div style={{position: 'absolute', left: pw / 2 + iw / 2 + 10, top: lfs * 1.4 + 56 + rh / 2 - 12, width: 0, height: 0, borderTop: '12px solid transparent',
        borderBottom: '12px solid transparent', borderRight: `16px solid ${K.white}`}} />
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ Prompt
const Prompt = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 2.5);
  const vis = qOut(prog(t, a, a + 0.25)) * (1 - sine(prog(t, b - 0.25, b)));
  if (vis <= 0.002) return null;
  const s = String(o.text || '').toLowerCase(), at = num(o.at, a + 0.1);
  const fs = 46, lines = wrapF(s, fs, W * 0.74, 600, MONO).slice(0, 3);
  const chars = Math.max(...lines.map((l) => l.length));
  const pw = (chars + 3.5) * fs * ADV + 56, ph = lines.length * fs * 1.35 + 52;
  let n = typedN(s, t, at, 30);
  return (
    <div style={{position: 'absolute', left: W / 2 - pw / 2, top: H * (o.y ?? 0.15) - ph / 2, width: pw, height: ph, ...glass(ph > 120 ? 28 : ph / 2, 0.12),
      opacity: vis, transform: `translateY(${((1 - vis) * -24).toFixed(1)}px)`}}>
      <div style={{position: 'absolute', left: 28, top: 26, fontFamily: MONO, fontWeight: 600, fontSize: fs, lineHeight: `${fs * 1.35}px`, whiteSpace: 'pre'}}>
        {lines.map((l, i) => {
          const m = clamp(n, 0, l.length); n -= l.length + 1;
          const curHere = m < l.length || i === lines.length - 1;
          return <div key={i}><span style={{color: K.grey}}>{i === 0 ? '› ' : '  '}</span><Typed s={l} n={m} fs={fs} t={t} cursor={curHere && (m > 0 || i === 0) && (i === lines.length - 1 || m < l.length)} /></div>;
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ Ask
const Arrow = ({x, y, s = 1, down = 0}) => (
  <svg width={60} height={70} style={{position: 'absolute', left: x - 6, top: y - 4, transform: `scale(${(s * (1 - 0.12 * down)).toFixed(3)})`, transformOrigin: '6px 4px',
    filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.55))'}}>
    <path d="M6 4 L6 52 L18 41 L27 62 L36 58 L27 37 L44 37 Z" fill={K.white} stroke={K.black} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);
const Ask = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 4);
  const vis = qOut(prog(t, a, a + 0.3)) * (1 - sine(prog(t, b - 0.3, b)));
  if (vis <= 0.002) return null;
  const q = String(o.text || '').toLowerCase(), at = num(o.at, a + 0.1);
  const fs = 50, ql = wrapF(q, fs, W * 0.7, 700, MONO).slice(0, 3);
  const ch = (o.choices || []).slice(0, 3).map((c, i) => ({s: String(c.text || '').toUpperCase(), at: num(c.at, a + 0.4 + i * 0.3)}));
  const pick = clamp(Math.round(num(o.pick, ch.length - 1)), 0, Math.max(0, ch.length - 1));
  const pickAt = num(o.pickAt, b - 0.6);
  const bfs = 52, bh = 108, gap = 36;
  const bws = ch.map((c) => Math.max(c.s.length * bfs * ADV + 90, 220));
  const rowW = bws.reduce((x, y) => x + y, 0) + gap * Math.max(0, ch.length - 1);
  const pw = Math.max(rowW + 90, Math.max(...ql.map((l) => l.length + 3)) * fs * ADV + 80);
  const ph = ql.length * fs * 1.35 + bh + 140;
  const px = W / 2 - pw / 2, py = H * (o.y ?? 0.6) - ph / 2;
  const by = py + ql.length * fs * 1.35 + 80;
  let bx = W / 2 - rowW / 2;
  const btn = ch.map((c, i) => { const r = {x: bx, w: bws[i], cx: bx + bws[i] / 2, cy: by + bh / 2}; bx += bws[i] + gap; return r; });
  let n = typedN(q, t, at, 32);
  // the pointer: in from the lower right, to the first button, a beat of doubt, then to the pick
  const tIn = ch.length ? Math.max(...ch.map((c) => c.at)) + 0.15 : at + 1;
  const tDoubt = Math.min(pickAt - 0.55, tIn + 0.6);
  let px_ = W * 0.9, py_ = H * 0.95;
  if (btn.length) {
    const p1 = sine(prog(t, tIn, tIn + 0.5)), p2 = sine(prog(t, tDoubt, pickAt - 0.08));
    const first = btn[0], dest = btn[pick];
    px_ = lerp(lerp(W * 0.9, first.cx + 20, p1), dest.cx + 20, p2) + Math.sin(t * 3) * 4 * (1 - p2);
    py_ = lerp(lerp(H * 0.95, first.cy + 10, p1), dest.cy + 10, p2) - Math.sin(Math.PI * p2) * 40;
  }
  const down = prog(t, pickAt - 0.04, pickAt) * (1 - prog(t, pickAt + 0.08, pickAt + 0.18));
  const clicked = t >= pickAt;
  const ripple = prog(t, pickAt, pickAt + 0.45);
  return (
    <AbsoluteFill style={{opacity: vis}}>
      <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, ...glass(30, 0.12), transform: `scale(${(0.95 + 0.05 * vis).toFixed(4)})`}}>
        <div style={{position: 'absolute', left: 40, top: 40, fontFamily: MONO, fontWeight: 700, fontSize: fs, lineHeight: `${fs * 1.35}px`, whiteSpace: 'pre'}}>
          {ql.map((l, i) => {
            const m = clamp(n, 0, l.length); n -= l.length + 1;
            return <div key={i}><span style={{color: K.grey}}>{i === 0 ? '? ' : '  '}</span><Typed s={l} n={m} fs={fs} t={t} cursor={m > 0 && m < l.length || (i === ql.length - 1 && m === l.length)} /></div>;
          })}
        </div>
      </div>
      {ch.map((c, i) => {
        const p = qOut(prog(t, c.at - 0.05, c.at + 0.2));
        if (p <= 0.001) return null;
        const r = btn[i];
        const hover = Math.hypot(px_ - (r.cx + 20), py_ - (r.cy + 10)) < r.w / 2;
        const on = clicked && i === pick;
        return (
          <div key={i} style={{position: 'absolute', left: r.x, top: by, width: r.w, height: bh, borderRadius: bh / 2, border: `3px solid ${K.white}`,
            background: on ? K.white : hover ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.04)', color: on ? K.black : K.white,
            fontFamily: MONO, fontWeight: 800, fontSize: bfs, lineHeight: `${bh - 6}px`, textAlign: 'center', opacity: p,
            transform: `scale(${(0.8 + 0.2 * p - (on ? 0.06 * down : 0)).toFixed(4)})`}}>
            {c.s}
            {on && ripple < 1 ? <div style={{position: 'absolute', inset: -3, borderRadius: bh / 2, border: '3px solid #fff', opacity: 1 - ripple,
              transform: `scale(${(1 + 0.35 * ripple).toFixed(3)})`}} /> : null}
          </div>
        );
      })}
      {btn.length && t >= tIn ? <Arrow x={px_} y={py_} down={down} /> : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ FeedPage
const FeedPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start;
  const vw = Math.min(W * 0.66, 720), vh = Math.min(H * 0.36, vw * 1.05), vx = W / 2 - vw / 2, vy = H * 0.07;
  const fs = 54, cw = Math.min(W * 0.84, 920);
  const rows = (o.lines || []).slice(0, 4).map((l, i) => {
    const s = String(l.text || '').toLowerCase();
    const ls = wrapF(s, fs, cw - 110, 700, MONO);
    return {s, ls, at: num(l.at, a + 0.5 + i * 0.9), key: !!l.key, h: ls.length * fs * 1.3 + 64};
  });
  // the feed scrolls so the newest card stays in view
  const top0 = vy + vh + 44, bottomMax = H * 0.84;
  let y = top0;
  const ys = rows.map((r) => { const yy = y; y += r.h + 26; return yy; });
  const shown = rows.reduce((acc, r, i) => (t >= r.at - 0.15 ? i : acc), -1);
  const need = (i) => (i < 0 ? 0 : Math.max(0, ys[i] + rows[i].h - bottomMax));
  let scroll = 0;
  rows.forEach((r, i) => { if (t >= r.at - 0.15) scroll = lerp(need(i - 1), need(i), qOut(prog(t, r.at - 0.15, r.at + 0.25))); });
  const vin = qOut(prog(t, a + 0.1, a + 0.5));
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{background: K.black}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs><pattern id={`gf${Math.round(a * 100)}`} width={36} height={36} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={1.6} fill="#ffffff" opacity={0.09} /></pattern></defs>
        <rect width={W} height={H} fill={`url(#gf${Math.round(a * 100)})`} />
      </svg>
      <div style={{position: 'absolute', left: 0, top: -scroll, width: W, height: H}}>
        <div style={{position: 'absolute', left: vx, top: vy, width: vw, height: vh, borderRadius: 36, overflow: 'hidden', opacity: vin,
          transform: `scale(${(0.94 + 0.06 * vin).toFixed(4)})`, border: '1.5px solid rgba(255,255,255,0.3)', boxShadow: '0 24px 60px rgba(0,0,0,0.6)'}}>
          <SpeakerVideo E={E} at={a + 0.5} w={vw} h={vh} fy={0.46} filter="grayscale(1) contrast(1.18) brightness(1.02)" />
        </div>
        {rows.map((r, i) => {
          if (i > shown) return null;
          const p = qOut(prog(t, r.at - 0.15, r.at + 0.25));
          let n = typedN(r.s, t, r.at - 0.05, Math.max(26, r.s.length / 0.9));
          return (
            <div key={i} style={{position: 'absolute', left: W / 2 - cw / 2, top: ys[i], width: cw, height: r.h, ...(r.key ? {borderRadius: 26, background: K.white,
              boxShadow: '0 18px 50px rgba(0,0,0,0.5)'} : glass(26, 0.1)), opacity: clamp(p * 1.4), transform: `translateY(${((1 - p) * 140).toFixed(1)}px)`}}>
              <div style={{position: 'absolute', left: 36, top: 32, fontFamily: MONO, fontWeight: 700, fontSize: fs, lineHeight: `${fs * 1.3}px`, whiteSpace: 'pre'}}>
                {r.ls.map((l, k) => {
                  const m = clamp(n, 0, l.length); n -= l.length + 1;
                  const c = r.key ? K.black : K.white;
                  return <div key={k}><span style={{color: r.key ? K.dim : K.grey}}>{k === 0 ? '› ' : '  '}</span><Typed s={l} n={m} fs={fs} t={t} color={c}
                    cursor={i === shown && ((m > 0 && m < l.length) || (k === r.ls.length - 1 && m === l.length))} /></div>;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Cut>
  );
};

export const OVERLAYS = {Hook, Counter, Roller, Prompt, Ask, FeedPage};
export const CAPTIONS = {gulir: GulirCaption};
export const LAYERS = {gulir: {under: Kaca}};
export const FOOTAGE = {};
