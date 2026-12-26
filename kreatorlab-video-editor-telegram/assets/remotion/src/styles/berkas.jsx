// BERKAS (v2.4): the talk as a case file on a desk under a warm lamp. Our own kit, drawn from scratch in code.
// Captions: each page typed in Courier Prime on a torn strip of paper, letter by letter as it is said; a key word sits
// under a black redaction bar until it is spoken, then the bar peels off and the word shows in red.
// Elements (creative.json overlays; times are planner time refs):
//   CaseTag   {title, sub, no, stamp, stampAt, y}   a manila folder tab slides in at the top: "BERKAS NO. 07", the
//             title typed on its label; an optional rubber stamp lands on it at stampAt
//   Stamp     {text, sub, at, x, y, rot, size, fade}  a rubber stamp slammed onto the picture (under the face by default);
//             layer "top" + x/y puts it on a full page (end it as the page starts to leave, fade 0.06)
//   BoardPage {title, titleAt, items: [{text, sub, at, from}]}   full frame: a cork board, the speaker still talking
//             in a pinned polaroid, an index card pinned on each spoken item and a red string run to it
//   FilePage  {title, titleAt, no, lines: [{text, at}], circle: {line}, circleAt, stamp: {text, sub}, stampAt}   full frame: a
//             manila folder opens on the desk to a typed report; lines type on their words, a red marker circles
//             one, a stamp lands at the end
// Full pages come in with the `paper` transition (plates.jsx), sounds in styles/berkas.md (overlay_sfx).
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {clamp, lerp, prog, sample} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {Cut} from './plates.jsx';
import {original} from './podkit.jsx';
import {qOut, sine, sineIn, textMetrics} from './zoomkit.js';

const K = {
  desk: '#17120E', wood: '#24190F', manila: '#D9B979', manilaD: '#BE9A58', manilaE: '#9A7738', paper: '#F3EBDC',
  paperD: '#E0D3B8', ink: '#221C16', inkSoft: '#6A5D4F', red: '#B3261E', redHot: '#E0392D', string: '#C42A20',
  cork: '#A87B4D', corkD: '#87603A', corkL: '#C29466', rule: '#9DB7D6', margin: '#D77272', card: '#FBF7EC',
  tape: 'rgba(238,228,192,0.80)', bar: '#141110',
};
const PINS = ['#C8352B', '#E2B23A', '#3F6DB3', '#3E8E5A'];
const TYPE = 'CourierPrime', STAMP = 'Anton', HAND = 'MsMadi';

const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const capCanvas = (E) => (E.captions && E.captions.y) || E.height * 0.8;
const tw = (s, fs, w = 700, f = TYPE) => textMetrics(String(s), f, w, fs).w;
const wrapT = (text, fs, maxW, w = 700, f = TYPE) => {
  const out = [];
  let cur = '';
  String(text || '').split(/\s+/).filter(Boolean).forEach((x) => {
    const nx = cur ? cur + ' ' + x : x;
    if (cur && tw(nx, fs, w, f) > maxW) { out.push(cur); cur = x; } else cur = nx;
  });
  if (cur) out.push(cur);
  return out;
};
// typewriter: one character every 1/cps s from `at`
const typedN = (s, t, at, cps = 36) => (t < at ? 0 : Math.min(String(s).length, Math.floor((t - at) * cps) + 1));
// typed ink: every letter sits a hair off the line with its own pressure; untyped letters keep their room (transparent)
const Inked = ({s, n = 1e9, seed = 0, color = K.ink}) => (
  <>
    {Array.from(String(s), (c, i) => {
      const vis = i < n;
      return <span key={i} style={vis ? {color, opacity: 0.8 + 0.2 * rnd(i + 1, seed), position: 'relative', top: Math.round((rnd(i + 7, seed) - 0.5) * 3)}
        : {color: 'transparent', textShadow: 'none'}}>{c}</span>;
    })}
  </>
);
// an irregular torn edge for a paper strip: polygon points in % of the box
const torn = (seed, j = 1.4) => {
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push(`${(i * 10).toFixed(1)}% ${(rnd(i, seed) * j).toFixed(2)}%`);
  for (let i = 0; i <= 6; i++) pts.push(`${(100 - rnd(i + 20, seed) * j).toFixed(2)}% ${(i * 100 / 6).toFixed(1)}%`);
  for (let i = 10; i >= 0; i--) pts.push(`${(i * 10).toFixed(1)}% ${(100 - rnd(i + 40, seed) * j * 1.6).toFixed(2)}%`);
  for (let i = 6; i >= 0; i--) pts.push(`${(rnd(i + 60, seed) * j).toFixed(2)}% ${(i * 100 / 6).toFixed(1)}%`);
  return `polygon(${pts.join(',')})`;
};

// ------------------------------------------------------------------------------------------------ textures
// cork: warm base, a deterministic speckle tile (no turbulence filter: cheap per frame) and a dark frame edge
const CorkBg = ({W, H}) => {
  const dots = [];
  for (let i = 0; i < 140; i++) {
    const c = i % 3 === 0 ? K.corkD : i % 3 === 1 ? K.corkL : '#6E4A2B';
    dots.push(<ellipse key={i} cx={rnd(i, 3) * 160} cy={rnd(i, 9) * 160} rx={0.8 + rnd(i, 5) * 2.4} ry={0.6 + rnd(i, 6) * 1.6} fill={c} opacity={0.35 + rnd(i, 8) * 0.45} />);
  }
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs><pattern id="bkcork" width="160" height="160" patternUnits="userSpaceOnUse"><rect width="160" height="160" fill={K.cork} />{dots}</pattern></defs>
        <rect width={W} height={H} fill="url(#bkcork)" />
      </svg>
      <AbsoluteFill style={{boxShadow: 'inset 0 0 0 22px #5B3B22, inset 0 0 0 26px #3B2514, inset 0 0 160px rgba(40,22,8,0.55)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 60% 30%, rgba(255,214,150,0.22) 0%, rgba(255,214,150,0) 70%)'}} />
    </>
  );
};
// the desk under the lamp: dark wood grain, a warm pool of light
const DeskBg = ({W, H}) => (
  <>
    <AbsoluteFill style={{background: `repeating-linear-gradient(94deg, ${K.wood} 0px, #1E150D 9px, ${K.wood} 23px, #2B1E13 31px, ${K.wood} 44px)`}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 55% at 55% 42%, rgba(255,190,110,0.30) 0%, rgba(255,170,90,0.08) 55%, rgba(0,0,0,0) 75%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(8,5,2,0.7) 100%)'}} />
  </>
);
// a push pin seen from above (head, highlight, a short shadow)
const Pin = ({x, y, c = PINS[0], s = 1}) => (
  <svg width={60 * s} height={60 * s} viewBox="0 0 60 60" style={{position: 'absolute', left: x - 30 * s, top: y - 30 * s, overflow: 'visible'}}>
    <ellipse cx="36" cy="38" rx="15" ry="9" fill="rgba(0,0,0,0.35)" />
    <circle cx="30" cy="28" r="16" fill={c} />
    <circle cx="30" cy="28" r="16" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="2" />
    <circle cx="25" cy="22" r="5.5" fill="rgba(255,255,255,0.55)" />
  </svg>
);
// a rubber stamp: double frame + condensed caps, the ink broken by specks (a mask, unique id per use)
const StampMark = ({id, text, sub, fs = 120, color = K.red}) => {
  const ls = fs * 0.07;
  const tW = textMetrics(String(text), STAMP, 400, fs).w + ls * Math.max(0, String(text).length - 1);
  const sW = sub ? tw(sub, fs * 0.26, 700) : 0;
  const w = Math.max(tW, sW) + fs * 0.8, h = fs * 1.36 + (sub ? fs * 0.36 : 0);
  const specks = [];
  for (let i = 0; i < 90; i++) specks.push(<circle key={i} cx={rnd(i, id.length + 2) * w} cy={rnd(i + 99, id.length + 5) * h} r={0.8 + rnd(i, 13) * (i % 9 === 0 ? 6 : 2.6)} fill="black" />);
  return (
    <svg width={w} height={h} style={{overflow: 'visible', display: 'block'}}>
      <defs><mask id={id}><rect width={w} height={h} fill="white" />{specks}</mask></defs>
      <g mask={`url(#${id})`}>
        <rect x={fs * 0.05} y={fs * 0.05} width={w - fs * 0.1} height={h - fs * 0.1} rx={fs * 0.1} fill="none" stroke={color} strokeWidth={fs * 0.075} />
        <rect x={fs * 0.17} y={fs * 0.17} width={w - fs * 0.34} height={h - fs * 0.34} rx={fs * 0.05} fill="none" stroke={color} strokeWidth={fs * 0.03} />
        <text x={w / 2 + ls / 2} y={fs * 0.69} dominantBaseline="central" textAnchor="middle" fill={color} style={{fontFamily: STAMP, fontSize: fs, letterSpacing: ls}}>{text}</text>
        {sub ? <text x={w / 2} y={fs * 1.33} dominantBaseline="central" textAnchor="middle" fill={color} style={{fontFamily: TYPE, fontWeight: 700, fontSize: fs * 0.26, letterSpacing: fs * 0.02}}>{sub}</text> : null}
      </g>
    </svg>
  );
};
// slam: falls from 1.9x in 0.1 s, a short shake on impact; returns {s, op, dx, dy}
const slam = (t, at, end, fade = 0.25) => {
  const p = prog(t, at - 0.1, at);
  const sh = 1 - prog(t, at, at + 0.16);
  const out = end != null ? 1 - sine(prog(t, end - fade, end)) : 1;
  return {s: lerp(1.9, 1, p * p), op: clamp(p * 3) * out, dx: Math.sin((t - at) * 95) * 7 * sh * (t >= at ? 1 : 0), dy: Math.cos((t - at) * 83) * 4 * sh * (t >= at ? 1 : 0)};
};
// the speaker, still talking, framed on their face (a polaroid or a clipped photo)
const SpeakerPhoto = ({E, at, w, h, filter}) => {
  const vw = E.footage.width || 1080, vh = E.footage.height || 1920;
  const f = sample(E.faces, at) || [0.5, 0.4, 0.2];
  const sc = Math.max((h * 0.5) / ((f[2] || 0.2) * vh), w / vw, h / vh);
  const dw = vw * sc, dh = vh * sc;
  const left = clamp(w / 2 - f[0] * dw, w - dw, 0), top = clamp(h * 0.44 - f[1] * dh, h - dh, 0);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#1A1512'}}>
      <OffthreadVideo src={staticFile(E.footage.src)} muted style={{position: 'absolute', left, top, width: dw, height: dh, maxWidth: 'none',
        filter: original(E) ? 'none' : (filter || 'sepia(0.28) contrast(1.08) saturate(0.82) brightness(1.03)')}} />
      <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 60px rgba(30,18,6,0.45)'}} />
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ captions
const BerkasCaption = ({E, t, page, pi, S, size, fadeOut}) => {
  const W = E.width;
  const fs = size || 60, lh = Math.round(fs * 1.3);
  const maxW = Math.min(W * 0.78, 1100);
  const sp = tw(' ', fs);
  const lines = [];
  let cur = [], cw = 0;
  page.words.forEach((w) => {
    const ww = tw(w.text, fs);
    if (cur.length && cw + sp + ww > maxW) { lines.push(cur); cur = []; cw = 0; }
    cur.push(w); cw += (cw ? sp : 0) + ww;
  });
  if (cur.length) lines.push(cur);
  const L = lines.slice(0, 3);
  const lw = Math.max(...L.map((ln) => ln.reduce((a, w, k) => a + tw(w.text, fs) + (k ? sp : 0), 0)));
  const padX = 40, padY = 24;
  const bw = Math.max(lw + 2 * padX, W * 0.36), bh = L.length * lh + 2 * padY;
  const y0 = capCanvas(E);
  const pages = (E.captions && E.captions.pages) || [];
  const prev = pages[pi - 1];
  const after = prev ? page.start - prev.end : 9;
  const qIn = after > 0.12 ? qOut(prog(t, page.start - 0.14, page.start)) : 1;
  const q = Math.min(qIn, fadeOut ?? 1);
  if (q <= 0.001) return null;
  const rot = [-1.3, 0.9, -0.5, 1.2, -0.9][pi % 5];
  const key = S.key || K.red;
  return (
    <div style={{position: 'absolute', left: 0, top: -y0, width: E.width, height: E.height, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: W / 2 - bw / 2, top: y0 - bh / 2, width: bw, height: bh, opacity: clamp(q * 1.6),
        transform: `translateY(${((1 - q) * 28).toFixed(1)}px) rotate(${rot}deg) scale(${(1 + 0.05 * (1 - q)).toFixed(4)})`}}>
        <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.5))'}}>
          <div style={{position: 'absolute', inset: 0, clipPath: torn(pi + 3), background: `linear-gradient(176deg, ${K.paper} 0%, #EEE4D1 62%, ${K.paperD} 100%)`}} />
        </div>
        <div style={{position: 'absolute', left: bw / 2 - 70, top: -20, width: 140, height: 40, background: K.tape, transform: `rotate(${pi % 2 ? 4 : -5}deg)`,
          boxShadow: '0 1px 3px rgba(0,0,0,0.18)'}} />
        <div style={{position: 'absolute', left: padX, top: padY, fontFamily: TYPE, fontWeight: 700, fontSize: fs, lineHeight: `${lh}px`, color: S.text || K.ink,
          textShadow: '0 0 1px rgba(34,28,22,0.55)'}}>
          {L.map((ln, li) => (
            <div key={li} style={{whiteSpace: 'nowrap', height: lh}}>
              {ln.map((w, k) => {
                const s = w.text, tail = k < ln.length - 1 ? ' ' : '';
                if (w.emph) {  // redacted until said: the bar peels off to the right, the word stays red
                  const rp = qOut(prog(t, w.start - 0.05, w.start + 0.18));
                  return (
                    <span key={k}>
                      <span style={{position: 'relative', color: key}}>
                        {s}
                        {rp < 1 ? <span style={{position: 'absolute', left: -6, right: -6, top: '14%', bottom: '6%', background: K.bar, transform: `scaleX(${(1 - rp).toFixed(3)})`,
                          transformOrigin: '100% 50%', boxShadow: '0 1px 0 rgba(0,0,0,0.3)'}} /> : null}
                      </span>
                      {tail}
                    </span>
                  );
                }
                const cps = Math.max(26, s.length / Math.max(0.12, (w.end - w.start) * 0.8));
                return <span key={k}><Inked s={s} n={typedN(s, t, w.start - 0.02, cps)} seed={pi * 31 + li * 7 + k} color={S.text || K.ink} />{tail}</span>;
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer: the lamp
// a warm pool of desk-lamp light from the upper right and a brown vignette over the talking head
const Lamp = ({E}) => (original(E) ? null : (
  <>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 45% at 72% 16%, rgba(255,186,110,0.20) 0%, rgba(255,186,110,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 52%, rgba(26,14,4,0.55) 100%)'}} />
  </>
));

// ------------------------------------------------------------------------------------------------ CaseTag
const CaseTag = ({E, t, o}) => {
  const W = E.width, H = E.height, wide = W > H;
  const a = o.start, b = num(o.end, a + 3);
  if (t < a || t > b) return null;
  const pin = qOut(prog(t, a, a + 0.34)), pout = sineIn(prog(t, b - 0.26, b));
  const cw = Math.min(W * (wide ? 0.42 : 0.7), 760), pad = 30;
  const tfs = 62, tl = wrapT(o.title || '', tfs, cw - 2 * pad - 20).slice(0, 2);
  const sub = o.sub ? String(o.sub) : '';
  const ta = num(o.titleAt, a + 0.25);
  const labelH = 48 + tl.length * 70 + (sub ? 50 : 0) + 18;
  const ch = 46 + pad * 0.6 + labelH + pad * 0.8;
  const x0 = wide ? 80 : 54, y0 = H * (o.y ?? (wide ? 0.08 : 0.075));
  const tx = -(1 - pin) * (cw + 160) - pout * (cw + 160);
  const rot = lerp(-9, -1.6, pin) - pout * 6;
  const sa = num(o.stampAt, null);
  const st = o.stamp && sa != null ? slam(t, sa) : null;
  const shake = st && t >= sa ? {dx: st.dx * 0.5, dy: st.dy * 0.5} : {dx: 0, dy: 0};
  const no = `BERKAS NO. ${o.no ?? '07'}`;
  return (
    <div style={{position: 'absolute', left: x0, top: y0, width: cw, height: ch, transform: `translate(${(tx + shake.dx).toFixed(1)}px, ${shake.dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`,
      transformOrigin: '0% 0%', filter: 'drop-shadow(0 16px 18px rgba(0,0,0,0.5))'}}>
      <svg width={cw} height={ch} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={`M0 46 V${ch - 14} Q0 ${ch} 14 ${ch} H${cw - 14} Q${cw} ${ch} ${cw} ${ch - 14} V60 Q${cw} 46 ${cw - 14} 46 H262 L236 8 Q232 0 222 0 H14 Q0 0 0 14 Z`} fill={K.manila} />
        <path d={`M0 46 H${cw}`} stroke={K.manilaE} strokeWidth="2" opacity="0.5" />
        <text x="22" y="30" style={{fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 3}} fill={K.manilaE}>ARSIP</text>
      </svg>
      <div style={{position: 'absolute', left: pad * 0.7, top: 46 + pad * 0.6, width: cw - pad * 1.4, height: labelH, background: K.paper, boxShadow: '0 1px 2px rgba(0,0,0,0.25)'}}>
        <div style={{position: 'absolute', left: 20, top: 14, fontFamily: TYPE, fontWeight: 400, fontSize: 28, letterSpacing: 4, color: K.inkSoft}}>
          <Inked s={no} n={typedN(no, t, a + 0.12, 60)} seed={5} color={K.inkSoft} />
        </div>
        <div style={{position: 'absolute', left: 20, top: 50, width: 20, height: 0}} />
        {tl.map((l, i) => (
          <div key={i} style={{position: 'absolute', left: 20, top: 52 + i * 70, fontFamily: TYPE, fontWeight: 700, fontSize: tfs, color: K.ink, whiteSpace: 'nowrap', textShadow: '0 0 1px rgba(34,28,22,0.5)'}}>
            <Inked s={l} n={typedN(l, t, ta + i * 0.35, 30)} seed={11 + i} />
          </div>
        ))}
        {sub ? <div style={{position: 'absolute', left: 20, top: 52 + tl.length * 70 + 6, fontFamily: TYPE, fontWeight: 400, fontSize: 34, color: K.inkSoft, whiteSpace: 'nowrap'}}>
          <Inked s={sub} n={typedN(sub, t, ta + tl.length * 0.35 + 0.1, 34)} seed={19} color={K.inkSoft} />
        </div> : null}
      </div>
      <svg width="40" height="90" viewBox="0 0 40 90" style={{position: 'absolute', left: cw - 74, top: 20, overflow: 'visible'}}>
        <path d="M12 70 V14 Q12 4 20 4 Q28 4 28 14 V62 Q28 72 20 72 Q14 72 14 64 V22" fill="none" stroke="#8D8F93" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
      {st && t >= sa - 0.1 ? (
        <div style={{position: 'absolute', right: 34, top: 46 + pad * 0.6 + 16, opacity: st.op * 0.92, transform: `rotate(-11deg) scale(${st.s.toFixed(3)})`, transformOrigin: '50% 50%'}}>
          <StampMark id={`bkct${Math.round(a * 100)}`} text={String(o.stamp).toUpperCase()} fs={62} />
        </div>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ Stamp
const Stamp = ({E, t, o}) => {
  const W = E.width, H = E.height;
  const at = num(o.at, o.start + 0.1), b = num(o.end, at + 1.8);
  if (t < at - 0.1 || t > b) return null;
  const fs = o.size ?? (W > H ? 110 : 132);
  let cx = W * (o.x ?? 0.5), cy;
  if (o.y != null) cy = H * o.y;
  else {
    const f = faceOnCanvas(E, at);
    // the caption strip's top (2 lines) minus the turned stamp's half height
    const text0 = String(o.text || '');
    const sw0 = textMetrics(text0.toUpperCase(), STAMP, 400, fs).w + fs * 0.07 * text0.length + fs * 0.8;
    const half = fs * 0.68 + (sw0 / 2) * Math.abs(Math.sin(((o.rot ?? -9) * Math.PI) / 180));
    const lim = capCanvas(E) - 120 - 24 - half;
    cy = Math.min(f ? f.y + f.h * 1.15 + fs * 0.6 : H * 0.56, lim);
  }
  const st = slam(t, at, b, num(o.fade, 0.25));
  const text = String(o.text || '').toUpperCase();
  return (
    <div style={{position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) translate(${st.dx.toFixed(1)}px, ${st.dy.toFixed(1)}px) rotate(${o.rot ?? -9}deg) scale(${st.s.toFixed(3)})`,
      opacity: st.op * 0.95, filter: 'drop-shadow(0 0 10px rgba(0,0,0,0.55))'}}>
      <StampMark id={`bkst${Math.round(at * 100)}`} text={text} sub={o.sub ? String(o.sub).toUpperCase() : ''} fs={fs} color={o.color || K.redHot} />
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ BoardPage
// what else is pinned on the board (no words, only scribble lines): a lined note, a newspaper cutting, a sticky note,
// a scrap of map with a red ring; at the edges, clear of the polaroid and the card rows
const SCRAPS = [
  {x: 0.035, y: 0.07, w: 0.17, h: 0.12, r: -6, k: 'note'}, {x: 0.8, y: 0.06, w: 0.17, h: 0.17, r: 5, k: 'news'},
  {x: 0.04, y: 0.27, w: 0.15, h: 0.085, r: 5, k: 'sticky'}, {x: 0.81, y: 0.3, w: 0.16, h: 0.11, r: -4, k: 'map'},
];
const SCRAPS_WIDE = [
  {x: 0.03, y: 0.08, w: 0.09, h: 0.2, r: -5, k: 'note'}, {x: 0.04, y: 0.62, w: 0.08, h: 0.24, r: 4, k: 'news'},
  {x: 0.42, y: 0.72, w: 0.06, h: 0.13, r: -6, k: 'sticky'},
];
const Scrap = ({W, H, d, i}) => {
  const w = W * d.w, h = H * d.h;
  const bars = (n, top, gap, c, x0 = 14, wmax = w - 28) => Array.from({length: n}, (_, j) => (
    <div key={j} style={{position: 'absolute', left: x0, top: top + j * gap, height: 5, borderRadius: 3, background: c, width: wmax * (0.55 + 0.45 * rnd(j + i * 9, 21))}} />
  ));
  let body;
  if (d.k === 'news') body = (
    <div style={{position: 'absolute', inset: 0, background: '#E9E3D3'}}>
      <div style={{position: 'absolute', left: 12, right: 12, top: 12, height: 16, background: '#3B3631'}} />
      {bars(Math.floor((h - 50) / 13), 40, 13, 'rgba(60,55,50,0.45)', 12, w / 2 - 20)}
      <div style={{position: 'absolute', left: w / 2 + 2, top: 40, width: w / 2 - 14, height: h * 0.36, background: '#B9B2A2'}} />
    </div>);
  else if (d.k === 'sticky') body = <div style={{position: 'absolute', inset: 0, background: '#EED36A'}}>{bars(3, h * 0.25, h * 0.2, 'rgba(40,52,90,0.45)')}</div>;
  else if (d.k === 'map') body = (
    <div style={{position: 'absolute', inset: 0, background: '#DCD3B8'}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
        <path d={`M0 ${h * 0.7} C${w * 0.3} ${h * 0.5} ${w * 0.5} ${h * 0.9} ${w} ${h * 0.4}`} stroke="#9AA6A0" strokeWidth="6" fill="none" />
        <path d={`M${w * 0.2} 0 C${w * 0.3} ${h * 0.4} ${w * 0.1} ${h * 0.6} ${w * 0.35} ${h}`} stroke="#B7AE93" strokeWidth="4" fill="none" />
        <circle cx={w * 0.62} cy={h * 0.45} r={Math.min(w, h) * 0.17} stroke={K.red} strokeWidth="4" fill="none" />
      </svg>
    </div>);
  else body = (
    <div style={{position: 'absolute', inset: 0, background: '#F6F2E8', backgroundImage: `repeating-linear-gradient(180deg, transparent 0px, transparent 20px, ${K.rule} 20px, ${K.rule} 22px)`}}>
      {bars(Math.floor((h - 30) / 22), 16, 22, 'rgba(40,40,60,0.38)')}
    </div>);
  return (
    <>
      <div style={{position: 'absolute', left: W * d.x, top: H * d.y, width: w, height: h, transform: `rotate(${d.r}deg)`, boxShadow: '0 8px 14px rgba(0,0,0,0.35)', overflow: 'hidden'}}>{body}</div>
      <Pin x={W * d.x + w / 2} y={H * d.y + 14} c={['#7D8C9A', '#C8A04A', '#8A5A4A', '#6F8F6F'][i % 4]} s={0.7} />
    </>
  );
};
const BoardPage = ({E, t, o}) => {
  const W = E.width, H = E.height, wide = W > H;
  const a = o.start;
  const items = (o.items || []).filter((x) => x && x.text).slice(0, 6);
  // the polaroid (top centre; on the left in a wide frame)
  const pw = wide ? H * 0.5 : W * 0.54, pad = 24;
  const photoW = pw - 2 * pad, photoH = photoW * (wide ? 0.95 : 1.08), pmb = 112;
  const ph = pad + photoH + pmb;
  const px = wide ? W * 0.25 - pw / 2 : W / 2 - pw / 2, py = wide ? H * 0.16 : H * 0.075;
  const pland = qOut(prog(t, a + 0.05, a + 0.4));
  const ta = num(o.titleAt, a + 0.45);
  const title = String(o.title || '');
  const anchor = {x: px + pw / 2, y: py + ph + 2};
  // the cards: two columns under the polaroid (a lone last card is centred); in a wide frame, on the right
  const n = items.length, rows = Math.ceil(n / 2);
  const cw = wide ? W * 0.25 : W * 0.44;
  const top = wide ? H * 0.1 : py + ph + 60, bottom = wide ? H * 0.92 : H * 0.9;
  const rowH = (bottom - top) / Math.max(1, rows);
  const fs0 = wide ? 44 : 52;
  const cards = items.map((it, i) => {
    const r = Math.floor(i / 2), col = i % 2;
    const lone = i === n - 1 && n % 2 === 1;
    const cx = wide ? (lone ? W * 0.7 : W * (col ? 0.83 : 0.57)) : (lone ? W / 2 : W * (col ? 0.745 : 0.255));
    const cy = top + rowH * (r + 0.5);
    let fs = fs0, tl = wrapT(it.text, fs, cw - 56);
    if (tl.length > 3) { fs = fs0 * 0.85; tl = wrapT(it.text, fs, cw - 56).slice(0, 4); }
    const lh = Math.round(fs * 1.22);
    const h = 64 + tl.length * lh + (it.sub ? 44 : 0) + 26;
    const at = num(it.at, a + 0.6 + i * 0.6);
    return {it, i, cx, cy, h, fs, lh, tl, at, rot: (rnd(i, 4) - 0.5) * 6, pin: {x: cx + (rnd(i, 7) - 0.5) * 40, y: cy - h / 2 + 22}};
  });
  return (
    <Cut E={E} t={t} o={o} style={{background: K.cork}}>
      <CorkBg W={W} H={H} />
      {(wide ? SCRAPS_WIDE : SCRAPS).map((d, i) => <Scrap key={i} W={W} H={H} d={d} i={i} />)}
      {/* strings under the cards and the pins */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {cards.map((c) => {
          const sp = qOut(prog(t, c.at + 0.12, c.at + 0.5));
          if (sp <= 0) return null;
          const f = typeof c.it.from === 'number' && cards[c.it.from] ? cards[c.it.from].pin : anchor;
          const mx = (f.x + c.pin.x) / 2, my = (f.y + c.pin.y) / 2 + 40 + Math.abs(f.x - c.pin.x) * 0.08;
          const d = `M${f.x.toFixed(1)} ${f.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${c.pin.x.toFixed(1)} ${c.pin.y.toFixed(1)}`;
          return (
            <g key={c.i}>
              <path d={d} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth="5" transform="translate(3 5)" pathLength="1" strokeDasharray="1" strokeDashoffset={(1 - sp).toFixed(4)} />
              <path d={d} fill="none" stroke={K.string} strokeWidth="4.5" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={(1 - sp).toFixed(4)} />
            </g>
          );
        })}
      </svg>
      {/* the polaroid */}
      <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, background: '#F8F5EE', opacity: clamp(pland * 2),
        transform: `rotate(${lerp(-7, -2.2, pland).toFixed(2)}deg) scale(${lerp(1.12, 1, pland).toFixed(4)})`, boxShadow: '0 18px 30px rgba(0,0,0,0.45)'}}>
        <div style={{position: 'absolute', left: pad, top: pad, width: photoW, height: photoH}}>
          <SpeakerPhoto E={E} at={a} w={photoW} h={photoH} />
        </div>
        {title ? <div style={{position: 'absolute', left: 0, width: pw, top: pad + photoH + 8, textAlign: 'center', fontFamily: HAND, fontSize: wide ? 64 : 78, color: '#26303F', whiteSpace: 'nowrap',
          clipPath: `inset(0 ${(100 - 100 * sine(prog(t, ta, ta + 0.7))).toFixed(1)}% 0 0)`}}>{title}</div> : null}
      </div>
      <Pin x={px + pw / 2} y={py + 12} c={PINS[0]} s={1.1} />
      {cards.length ? <Pin x={anchor.x} y={anchor.y} c={PINS[1]} s={0.9} /> : null}
      {/* the index cards */}
      {cards.map((c) => {
        const q = qOut(prog(t, c.at - 0.06, c.at + 0.22));
        if (q <= 0) return null;
        const sub = c.it.sub ? String(c.it.sub) : '';
        return (
          <React.Fragment key={c.i}>
            <div style={{position: 'absolute', left: c.cx - cw / 2, top: c.cy - c.h / 2, width: cw, height: c.h, opacity: clamp(q * 2),
              transform: `rotate(${c.rot.toFixed(2)}deg) scale(${lerp(1.2, 1, q).toFixed(4)})`, boxShadow: `0 ${lerp(30, 10, q).toFixed(0)}px ${lerp(40, 16, q).toFixed(0)}px rgba(0,0,0,0.42)`,
              background: `linear-gradient(180deg, ${K.card} 0px, ${K.card} 50px, ${K.margin} 50px, ${K.margin} 53px, ${K.card} 53px)`}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 53, bottom: 0, backgroundImage: `repeating-linear-gradient(180deg, transparent 0px, transparent ${c.lh - 2}px, ${K.rule} ${c.lh - 2}px, ${K.rule} ${c.lh}px)`, opacity: 0.55}} />
              {c.tl.map((l, k) => (
                <div key={k} style={{position: 'absolute', left: 28, top: 62 + k * c.lh, fontFamily: TYPE, fontWeight: 700, fontSize: c.fs, lineHeight: `${c.lh}px`, color: K.ink, whiteSpace: 'nowrap',
                  textShadow: '0 0 1px rgba(34,28,22,0.5)'}}>
                  <Inked s={l} n={typedN(l, t, c.at + 0.04 + k * 0.3, 40)} seed={c.i * 13 + k} />
                </div>
              ))}
              {sub ? <div style={{position: 'absolute', left: 28, top: 62 + c.tl.length * c.lh + 6, fontFamily: TYPE, fontSize: c.fs * 0.66, color: K.inkSoft, whiteSpace: 'nowrap'}}>
                <Inked s={sub} n={typedN(sub, t, c.at + 0.3 + c.tl.length * 0.3, 40)} seed={c.i * 17} color={K.inkSoft} />
              </div> : null}
            </div>
            {q > 0.6 ? <Pin x={c.pin.x} y={c.pin.y} c={PINS[(c.i + 2) % PINS.length]} s={0.9} /> : null}
          </React.Fragment>
        );
      })}
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ FilePage
// a hand-drawn marker loop around a box (two passes, a little off), drawn as it is said
const loopPath = (x, y, w, h, seed) => {
  const rx = w / 2 * 1.12 + 18, ry = h / 2 * 1.3 + 12, cx = x + w / 2, cy = y + h / 2;
  const pts = [];
  for (let i = 0; i <= 30; i++) {
    const a = -Math.PI * 0.62 + (i / 30) * Math.PI * 2.25;
    const k = 1 + (rnd(i, seed) - 0.5) * 0.05 + (i / 30) * 0.06;
    pts.push(`${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
};
const FilePage = ({E, t, o}) => {
  const W = E.width, H = E.height, wide = W > H;
  const a = o.start, b = num(o.end, a + 4);
  const fw = wide ? H * 0.82 : W * 0.9;
  const sw = fw - 60, pad = wide ? 50 : 60;
  const photo = o.photo !== false;
  const phW = wide ? 220 : 250, phH = Math.round(phW * 1.16);
  const title = String(o.title || '');
  const ta = num(o.titleAt, a + 0.55);
  const textW = sw - 2 * pad - (photo ? phW + 36 : 0);
  let tfs = wide ? 58 : 72;
  let tl = wrapT(title, tfs, textW);
  if (tl.length > 2) { tfs *= 0.82; tl = wrapT(title, tfs, textW).slice(0, 3); }
  const tLH = Math.round(tfs * 1.14);
  const headH = 84;
  const topBlock = Math.max(tl.length * tLH + 10, photo ? phH + 6 : 0);
  const rows = (o.lines || []).filter((x) => x && x.text).slice(0, 7);
  const stampRoom = o.stamp ? 200 : 20;
  const maxSheet = (wide ? H * 0.86 : H * 0.72) - 90;
  let fs = wide ? 46 : 54, lh, wrapped, total;
  for (let k = 0; k < 8; k++) {
    lh = Math.round(fs * 1.42);
    wrapped = rows.map((r) => wrapT(r.text, fs, sw - 2 * pad - fs * 1.5));
    total = wrapped.reduce((acc, w) => acc + w.length * lh + 16, 0);
    if (pad * 2 + headH + topBlock + 44 + total + stampRoom <= maxSheet) break;
    fs *= 0.9;
  }
  const sh = Math.max(pad * 2 + headH + topBlock + 44 + total + stampRoom, wide ? H * 0.5 : H * 0.4);
  const fh = sh + 90;
  const fx = (W - fw) / 2, fy = Math.max(H * 0.08, (H - fh) / 2 - H * 0.02);
  const sx = fx + 30, sy = fy + 64;
  const open = qOut(prog(t, a + 0.16, a + 0.56));
  const numW = fs * 1.5;
  let yy = pad + headH + topBlock + 44;
  const placed = rows.map((r, i) => {
    const at = num(r.at, a + 0.9 + i * 0.7);
    const y = yy;
    yy += wrapped[i].length * lh + 16;
    return {r, i, at, y, ls: wrapped[i]};
  });
  const ci = o.circle && typeof o.circle.line === 'number' ? placed[o.circle.line] : null;
  const ca = ci ? num(o.circleAt, num(o.circle.at, ci.at + 0.4)) : null;
  const stp = o.stamp ? {text: String(o.stamp.text || o.stamp).toUpperCase(), sub: o.stamp.sub ? String(o.stamp.sub).toUpperCase() : '', at: num(o.stampAt, num(o.stamp.at, b - 1))} : null;
  const st = stp ? slam(t, stp.at) : null;
  const no = `NO. ${o.no ?? '07'}`;
  const shake = st && t >= stp.at ? {dx: st.dx * 0.35, dy: st.dy * 0.35} : {dx: 0, dy: 0};
  const ink = {fontFamily: TYPE, fontWeight: 700, color: K.ink, whiteSpace: 'nowrap', textShadow: '0 0 1px rgba(34,28,22,0.5)'};
  return (
    <Cut E={E} t={t} o={o} style={{background: K.desk}}>
      <DeskBg W={W} H={H} />
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shake.dx.toFixed(1)}px, ${shake.dy.toFixed(1)}px)`}}>
        {/* the folder's back (inside) with its tab */}
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 26px 30px rgba(0,0,0,0.55))'}}>
          <path d={`M${fx} ${fy + 40} V${fy + fh - 16} Q${fx} ${fy + fh} ${fx + 16} ${fy + fh} H${fx + fw - 16} Q${fx + fw} ${fy + fh} ${fx + fw} ${fy + fh - 16} V${fy + 56} Q${fx + fw} ${fy + 40} ${fx + fw - 16} ${fy + 40} H${fx + fw * 0.42} L${fx + fw * 0.39} ${fy + 6} Q${fx + fw * 0.385} ${fy} ${fx + fw * 0.37} ${fy} H${fx + 16} Q${fx} ${fy} ${fx} ${fy + 16} Z`} fill={K.manilaD} />
        </svg>
        {/* the report */}
        <div style={{position: 'absolute', left: sx, top: sy, width: sw, height: sh, background: `linear-gradient(180deg, ${K.paper} 0%, #EFE6D4 100%)`, transform: 'rotate(0.6deg)',
          boxShadow: '0 4px 10px rgba(0,0,0,0.3)'}}>
          <div style={{position: 'absolute', left: pad, right: pad, top: pad, display: 'flex', justifyContent: 'space-between', fontFamily: TYPE, fontWeight: 700, fontSize: wide ? 32 : 38,
            letterSpacing: 5, color: K.inkSoft}}>
            <span>LAPORAN KASUS</span><span>{no}</span>
          </div>
          <div style={{position: 'absolute', left: pad, right: pad, top: pad + 56, height: 7, borderTop: `3px solid ${K.ink}`, borderBottom: `1.5px solid ${K.ink}`, opacity: 0.8}} />
          {tl.map((l, i) => (
            <div key={i} style={{...ink, position: 'absolute', left: pad, top: pad + headH + 6 + i * tLH, fontSize: tfs}}>
              <Inked s={l} n={typedN(l, t, ta + i * 0.4, 30)} seed={70 + i} />
            </div>
          ))}
          {photo ? (
            <div style={{position: 'absolute', right: pad - 6, top: pad + headH - 4, width: phW, height: phH, background: '#F8F5EE', transform: 'rotate(2.6deg)', boxShadow: '0 6px 12px rgba(0,0,0,0.3)'}}>
              <div style={{position: 'absolute', left: 12, top: 12, width: phW - 24, height: phH - 52}}><SpeakerPhoto E={E} at={a} w={phW - 24} h={phH - 52} /></div>
            </div>
          ) : null}
          {placed.map((p) => (t < p.at - 0.02 ? null : (
            <React.Fragment key={p.i}>
              <div style={{position: 'absolute', left: pad, top: p.y, fontFamily: TYPE, fontWeight: 700, fontSize: fs, lineHeight: `${lh}px`, color: K.red}}>{`${p.i + 1}.`}</div>
              {p.ls.map((l, k) => (
                <div key={k} style={{...ink, position: 'absolute', left: pad + numW, top: p.y + k * lh, fontSize: fs, lineHeight: `${lh}px`}}>
                  <Inked s={l} n={typedN(l, t, p.at + k * 0.28, 38)} seed={p.i * 9 + k} />
                </div>
              ))}
            </React.Fragment>
          )))}
          {ci && t >= ca ? (() => {
            const w0 = Math.max(...ci.ls.map((l) => tw(l, fs))) + numW, h0 = ci.ls.length * lh;
            const cp = sine(prog(t, ca, ca + 0.42));
            return (
              <svg width={sw} height={sh} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                <path d={loopPath(pad - 6, ci.y, w0 + 6, h0, 3)} fill="none" stroke={K.red} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.88"
                  pathLength="1" strokeDasharray="1" strokeDashoffset={(1 - cp).toFixed(4)} />
              </svg>
            );
          })() : null}
          {stp && t >= stp.at - 0.1 ? (
            <div style={{position: 'absolute', right: pad - 10, bottom: pad - 20, opacity: st.op * 0.9, transform: `rotate(-12deg) scale(${st.s.toFixed(3)})`, transformOrigin: '50% 50%'}}>
              <StampMark id={`bkfp${Math.round(a * 100)}`} text={stp.text} sub={stp.sub} fs={wide ? 92 : 108} />
            </div>
          ) : null}
        </div>
        {/* paper clips: on the report, and holding the photo */}
        <svg width="56" height="150" viewBox="0 0 40 110" style={{position: 'absolute', left: sx + sw * 0.42, top: sy - 44, overflow: 'visible'}}>
          <path d="M12 90 V16 Q12 4 21 4 Q30 4 30 16 V80 Q30 94 20 94 Q14 94 14 84 V26" fill="none" stroke="#9A9CA0" strokeWidth="4" strokeLinecap="round" />
        </svg>
        {photo ? (
          <svg width="56" height="150" viewBox="0 0 40 110" style={{position: 'absolute', left: sx + sw - pad - phW / 2 - 22, top: sy + pad + headH - 52, overflow: 'visible'}}>
            <path d="M12 90 V16 Q12 4 21 4 Q30 4 30 16 V80 Q30 94 20 94 Q14 94 14 84 V26" fill="none" stroke="#9A9CA0" strokeWidth="4" strokeLinecap="round" />
          </svg>
        ) : null}
        {/* the cover: hinged at the top, it flips up and away from the camera and is gone edge-on */}
        {open < 0.98 ? (
          <div style={{position: 'absolute', left: fx, top: fy + 40, width: fw, height: fh - 40, transformOrigin: '50% 0%',
            transform: `perspective(2400px) rotateX(${(-open * 92).toFixed(2)}deg)`, background: `linear-gradient(180deg, ${K.manila} 0%, #D2B06E 100%)`, borderRadius: 14,
            boxShadow: '0 10px 24px rgba(0,0,0,0.4)', filter: `brightness(${(1 - open * 0.25).toFixed(3)})`}}>
            <div style={{position: 'absolute', left: fw * 0.12, right: fw * 0.12, top: fh * 0.22, padding: '26px 30px', background: K.paper, boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
              fontFamily: TYPE, fontWeight: 700, fontSize: wide ? 44 : 54, color: K.ink, textAlign: 'center'}}>
              <div style={{fontSize: wide ? 26 : 32, letterSpacing: 6, color: K.inkSoft, marginBottom: 10}}>{`BERKAS ${no}`}</div>
              {tl.length ? tl[0] : 'BERKAS'}
            </div>
            <div style={{position: 'absolute', left: '50%', top: fh * 0.5, transform: 'translateX(-50%) rotate(-8deg)', opacity: 0.85}}>
              <StampMark id={`bkfc${Math.round(a * 100)}`} text="RAHASIA" fs={wide ? 80 : 100} />
            </div>
          </div>
        ) : null}
      </div>
    </Cut>
  );
};

export const OVERLAYS = {CaseTag, Stamp, BoardPage, FilePage};
export const CAPTIONS = {berkas: BerkasCaption};
export const LAYERS = {berkas: {under: Lamp}};
export const FOOTAGE = {};
