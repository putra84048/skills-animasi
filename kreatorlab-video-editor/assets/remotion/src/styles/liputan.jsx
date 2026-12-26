// LIPUTAN (v2.4): the talk cut like a short documentary. Letterbox bars and a cool, slightly flat grade over the
// picture, plain documentary subtitles on a dark band, and the story drawn as a reporter would show it: a chapter
// title, a location tag, a route on a night map with the rain coming in, a comparison, a timeline, a calendar. The
// dark map and the data pages are our PETA look (Kreatorlab Motion Graphics). Our own kit, drawn from scratch in code.
// Captions `liputan`: documentary subtitles: Barlow Condensed on a translucent dark band, each word fading in on its
// beat, a key word in doc yellow.
// Layer `Lensa`: letterbox bars, a soft vignette.
// Elements (creative.json overlays; times are planner time refs):
//   Judul       {kicker, kickerAt, title, at}       chapter title over the picture: a kicker types in, the title rises
//                                                   from behind a rule (lower left, above the subtitles)
//   Lokasi      {text, at}                          location tag at the top left: a map pin drops, the place types in
//   Banding     {items: [{text, at}, {text, at}]}   two bars slide in from opposite sides, a car and a motorbike drawn
//                                                   beside them (what they see, then what they have)
//   Kalender    {items: [{text, at}], stamp, stampAt}   a desk calendar under the chin: the month on its header, pages
//                                                   flip on each item, days get crossed off, a red stamp on stampAt
//   RutePage    {kicker, kickerAt, stops: [{text, at}], rainAt}   full frame: a night map; the route is drawn stop to
//                                                   stop on the spoken times, the rider is a light on it, rain from
//                                                   rainAt, a red light at the last stop; the speaker in a round inset
//   LinimasaPage {title, titleAt, items: [{text, at, miss}]}   full frame: the speaker in a 16:9 interview frame, a
//                                                   timeline below; each milestone lands on its word; a `miss` item
//                                                   is the one that never came (red, broken line)
// Full pages come in like a film frame slipping through the gate (`slip` transition, plates.jsx).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {Cut} from './plates.jsx';
import {original} from './podkit.jsx';
import {qOut} from './zoomkit.js';
import {capCanvas, capLines, num, rnd, SpeakerVideo, twF, typedN} from './kitbase.jsx';

const K = {night: '#0E1726', block: '#14213A', road: '#22334F', main: '#2E4568', river: '#122E4C', white: '#F4F6F8', grey: '#9AA6B8',
  yellow: '#FFD23F', red: '#E5484D', black: '#07090D'};
const BAR = 'BarlowCondensed', BIG = 'BebasNeue';
const ease = (p) => qOut(clamp(p));

// ------------------------------------------------------------------------------------------------ captions
const LiputanCaption = ({E, t, page, pi, S, size, fadeOut}) => {
  const W = E.width;
  const fs = size || 66, lh = Math.round(fs * 1.22), pad = Math.round(fs * 0.3);
  const L = capLines(page.words, Math.min(W * 0.84, 1300), () => [BAR, 600, fs], 2);
  const q = Math.min(clamp((t - page.start + 0.08) / 0.12), fadeOut ?? 1);
  if (q <= 0.001 || !L.length) return null;
  const y0 = capCanvas(E), top = y0 - (L.length * lh) / 2;
  return (
    <div style={{position: 'absolute', left: 0, top: -y0, width: W, height: E.height, pointerEvents: 'none', opacity: q}}>
      {L.map((ln, li) => (
        <div key={li} style={{position: 'absolute', left: W / 2 - ln.w / 2 - pad, top: top + li * lh, height: lh, padding: `0 ${pad}px`, whiteSpace: 'nowrap',
          background: 'rgba(7,9,13,0.62)'}}>
          {ln.words.map((w, k) => {
            const p = clamp((t - w.start + 0.06) / 0.12);
            return (
              <span key={k} style={{display: 'inline-block', marginRight: k < ln.words.length - 1 ? w.sp : 0, fontFamily: BAR, fontWeight: 600, fontSize: fs,
                lineHeight: `${lh}px`, color: w.emph ? (S.key || K.yellow) : K.white, opacity: 0.28 + 0.72 * p}}>{w.text}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer: letterbox
const Lensa = ({E}) => {
  const W = E.width, H = E.height, bar = Math.round(H * 0.035);
  return (
    <>
      {original(E) ? null : <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(0,8,20,0.5) 100%)'}} />}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: bar, background: K.black}} />
      <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: bar, background: K.black}} />
    </>
  );
};
// a documentary grade: cooler shadows, a little flatter
const liputanFootage = () => ({filter: 'saturate(0.86) contrast(1.06) brightness(0.98) hue-rotate(-4deg)'});

const faceOr = (E, a) => faceOnCanvas(E, a) || {x: E.width / 2, y: E.height * 0.36, h: E.height * 0.18};
// a short typed line (Barlow Condensed caps) with a blinking-free caret while it types
const Typed = ({s, t, at, fs, color = K.white, weight = 800, cps = 26, track = 0.04}) => {
  const n = typedN(s, t, at, cps);
  return <span style={{fontFamily: BAR, fontWeight: weight, fontSize: fs, color, letterSpacing: `${track}em`, whiteSpace: 'nowrap'}}>{s.slice(0, n)}</span>;
};

// ------------------------------------------------------------------------------------------------ Judul
const Judul = ({E, t, o}) => {
  const W = E.width, a = o.start, b = num(o.end, a + 2.2);
  const at = num(o.at, a + 0.35), kAt = num(o.kickerAt, a);
  const out = prog(t, b - 0.3, b);
  const x = 80, y = capCanvas(E) - 330;
  const title = String(o.title || '').toUpperCase(), kicker = String(o.kicker || '').toUpperCase();
  const fs = Math.min(190, (W - 160) / Math.max(4, title.length * 0.42));
  const rule = ease((t - a) / 0.4), rise = ease((t - at) / 0.4);
  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${(out * -20).toFixed(1)}px)`}}>
      {kicker ? <div style={{position: 'absolute', left: x, top: y - 70, height: 60, lineHeight: '60px'}}><Typed s={kicker} t={t} at={kAt} fs={48} color={K.yellow} track={0.18} /></div> : null}
      <div style={{position: 'absolute', left: x, top: y, width: (W - 2 * x) * rule, height: 5, background: K.white}} />
      <div style={{position: 'absolute', left: x, top: y + 14, height: fs * 1.02, overflow: 'hidden'}}>
        <div style={{fontFamily: BIG, fontSize: fs, lineHeight: `${fs * 1.02}px`, color: K.white, whiteSpace: 'nowrap', transform: `translateY(${((1 - rise) * fs * 1.05).toFixed(1)}px)`,
          textShadow: '0 6px 24px rgba(0,0,0,0.45)'}}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Lokasi
const Pin = ({x, y, s = 1, color = K.red}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 C-26 -34 -30 -48 -30 -60 A30 30 0 1 1 30 -60 C30 -48 26 -34 0 0 Z" fill={color} />
    <circle cx={0} cy={-60} r={11} fill={K.night} />
  </g>
);
const Lokasi = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 2.2);
  const at = num(o.at, a + 0.2), out = prog(t, b - 0.3, b);
  const s = String(o.text || '').toUpperCase(), fs = 76;
  const drop = ease((t - a) / 0.3), ring = clamp((t - a - 0.25) / 0.8);
  const x = 80, y = H * 0.085, tw = twF(s, fs, 800, BAR) * 1.04;
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <svg width={W} height={260} style={{position: 'absolute', left: 0, top: y - 40, overflow: 'visible', filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.45))'}}>
        <ellipse cx={x + 34} cy={124} rx={14 + 40 * ring} ry={(14 + 40 * ring) * 0.35} fill="none" stroke={K.red} strokeWidth={4} opacity={1 - ring} />
        <Pin x={x + 34} y={124 - (1 - drop) * 80} s={0.9} />
        <rect x={x + 92} y={128} width={tw * ease((t - at) / 0.5)} height={6} fill={K.yellow} />
      </svg>
      <div style={{position: 'absolute', left: x + 92, top: y - 2, height: 90, lineHeight: '90px', textShadow: '0 3px 14px rgba(0,0,0,0.6)'}}>
        <Typed s={s} t={t} at={at} fs={fs} />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Banding
const CarIcon = ({c = K.night}) => (
  <svg width={120} height={70} viewBox="0 0 120 70">
    <path d="M6 48 L10 34 Q14 28 24 27 L38 14 Q42 10 50 10 L80 10 Q88 10 94 16 L104 27 Q114 29 116 38 L116 48 Z" fill={c} />
    <circle cx={32} cy={50} r={11} fill={c} stroke={K.yellow} strokeWidth={5} /><circle cx={92} cy={50} r={11} fill={c} stroke={K.yellow} strokeWidth={5} />
    <path d="M44 16 L56 16 L56 27 L34 27 Z M62 16 L80 16 L90 27 L62 27 Z" fill={K.yellow} opacity={0.85} />
  </svg>
);
const MotorIcon = ({c = K.white}) => (
  <svg width={120} height={70} viewBox="0 0 120 70">
    <circle cx={24} cy={50} r={15} fill="none" stroke={c} strokeWidth={6} /><circle cx={96} cy={50} r={15} fill="none" stroke={c} strokeWidth={6} />
    <path d="M24 50 L48 30 L78 30 L96 50 M48 30 L58 46 L78 30 M74 20 L86 20 L96 50" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M50 24 L74 24" stroke={c} strokeWidth={9} strokeLinecap="round" />
  </svg>
);
const Banding = ({E, t, o}) => {
  const W = E.width, a = o.start, b = num(o.end, a + 3);
  const [A, B] = [0, 1].map((i) => {
    const it = (o.items || [])[i] || {};
    return {s: String(it.text || '').toUpperCase(), at: num(it.at, a + 0.2 + i * 1.2)};
  });
  const out = prog(t, b - 0.3, b);
  const y0 = capCanvas(E) - 360, bh = 120, fs = 64;
  const bar = (it, i) => {
    const p = ease((t - it.at + 0.1) / 0.35);
    if (p <= 0) return null;
    const bw = Math.min(W - 120, twF(it.s, fs, 800, BAR) * 1.03 + 220), dir = i ? 1 : -1;
    const x = i ? W - 60 - bw : 60;
    return (
      <div key={i} style={{position: 'absolute', left: x + dir * (1 - p) * (bw + 80), top: y0 + i * (bh + 18), width: bw, height: bh, display: 'flex', alignItems: 'center',
        background: i ? 'rgba(7,9,13,0.88)' : K.white, boxShadow: '0 8px 24px rgba(0,0,0,0.35)', borderLeft: `10px solid ${i ? K.red : K.yellow}`}}>
        <div style={{width: 150, display: 'flex', justifyContent: 'center'}}>{i ? <MotorIcon /> : <CarIcon />}</div>
        <span style={{fontFamily: BAR, fontWeight: 800, fontSize: fs, color: i ? K.white : K.night, whiteSpace: 'nowrap', letterSpacing: '0.02em'}}>{it.s}</span>
      </div>
    );
  };
  return <AbsoluteFill style={{opacity: 1 - out}}>{[A, B].map(bar)}</AbsoluteFill>;
};

// ------------------------------------------------------------------------------------------------ Kalender
const Kalender = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 3.5);
  const items = (o.items || []).slice(0, 4).map((it, i) => ({s: String(it.text || '').toUpperCase(), at: num(it.at, a + 0.2 + i * 1.2)}));
  const stampAt = num(o.stampAt, 1e9), stamp = String(o.stamp || '').toUpperCase();
  const cw = Math.min(W * 0.66, 700), ch = cw * 0.84;
  const f = faceOr(E, a);
  const x = W / 2 - cw / 2, y = clamp(f.y + f.h * 0.75, H * 0.3, H * 0.86 - ch);
  const pin = ease((t - a) / 0.4), out = prog(t, b - 0.3, b);
  const cur = items.reduce((acc, it, i) => (t >= it.at - 0.05 ? i : acc), 0);
  const flip = cur > 0 ? clamp((t - items[cur].at + 0.05) / 0.35) : 1;
  const days = 35, crossed = Math.floor(clamp((t - a) / Math.max(1, b - a - 0.5)) * 26);
  const hh = 120, gx = 40, gy = hh + 40, cs = (cw - 2 * gx) / 7, rs = (ch - gy - 30) / 5;
  const page = (label, k, withX) => (
    <div style={{position: 'absolute', inset: 0, background: K.white, borderRadius: 14, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: cw, height: hh, background: K.red, textAlign: 'center', fontFamily: BAR, fontWeight: 800, fontSize: 70,
        lineHeight: `${hh}px`, color: K.white, letterSpacing: '0.06em'}}>{label}</div>
      <svg width={cw} height={ch} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: days}, (_, d) => {
          const cx = gx + (d % 7) * cs, cy = gy + Math.floor(d / 7) * rs;
          return (
            <g key={d}>
              <rect x={cx + 6} y={cy + 6} width={cs - 12} height={rs - 12} rx={6} fill="#E6EAF0" />
              {withX && d < crossed ? <path d={`M${cx + 16} ${cy + 16} L${cx + cs - 16} ${cy + rs - 16} M${cx + cs - 16} ${cy + 16} L${cx + 16} ${cy + rs - 16}`} stroke={K.red} strokeWidth={6} strokeLinecap="round" /> : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
  const sk = t < stampAt ? 0 : t < stampAt + 0.08 ? 1.6 : 1;
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <div style={{position: 'absolute', left: x, top: y + (1 - pin) * H * 0.5 + out * 60, width: cw, height: ch, perspective: 1400, filter: 'drop-shadow(0 14px 24px rgba(0,0,0,0.5))'}}>
        {page(items[cur] ? items[cur].s : '', cur, true)}
        {cur > 0 && flip < 1 ? (
          <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0%', transform: `rotateX(${(flip * 160).toFixed(1)}deg)`, backfaceVisibility: 'hidden'}}>
            {page(items[cur - 1].s, cur - 1, true)}
          </div>
        ) : null}
        {Array.from({length: 9}, (_, i) => <div key={i} style={{position: 'absolute', left: cw * 0.1 + i * cw * 0.1, top: -16, width: 14, height: 34, borderRadius: 7, background: '#B8C0CC', border: '3px solid #59636F'}} />)}
        {sk ? (
          <div style={{position: 'absolute', left: cw / 2 - 210, top: ch * 0.42, width: 420, height: 150, border: `9px solid ${K.red}`, borderRadius: 10, transform: `rotate(-9deg) scale(${sk})`,
            textAlign: 'center', fontFamily: BIG, fontSize: 130, lineHeight: '132px', color: K.red, background: 'rgba(255,255,255,0.82)', opacity: sk > 1 ? 0.6 : 0.95}}>{stamp}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ RutePage (night map)
// the map is drawn on a fixed 1080 x 1920 board and scaled to the frame
const ROUTE = [[170, 1060], [170, 840], [450, 770], [500, 520], [800, 440], [860, 400]];  // clear of the subtitles and the inset
const STOPS_AT = [0, 0.46, 0.86];  // where on the route the three stops sit (fraction of its length)
const MAIN_ROADS = ['M-40 960 L1120 880', 'M470 -40 L430 1960', 'M-40 1500 Q520 1380 1120 1460', 'M760 -40 Q740 900 820 1960', 'M-40 420 Q600 520 1120 380'];
const routeLen = ROUTE.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - ROUTE[i - 1][0], p[1] - ROUTE[i - 1][1]) : 0), 0);
const routeAt = (u) => {
  let d = u * routeLen;
  for (let i = 1; i < ROUTE.length; i++) {
    const [ax, ay] = ROUTE[i - 1], [bx, by] = ROUTE[i], l = Math.hypot(bx - ax, by - ay);
    if (d <= l) return [ax + ((bx - ax) * d) / l, ay + ((by - ay) * d) / l];
    d -= l;
  }
  return ROUTE[ROUTE.length - 1];
};
// the subtitle of the moment drawn inside a full page (pages sit above the caption layer, a documentary keeps its subtitles)
const PageSubs = ({E, t}) => {
  const pages = (E.captions && E.captions.pages) || [];
  const pi = pages.findIndex((p) => t >= p.start - 0.08 && t < p.end);
  if (pi < 0) return null;
  const S = (E.style && E.style.captions) || {};
  return (
    <div style={{position: 'absolute', left: 0, top: capCanvas(E), width: E.width}}>
      <LiputanCaption E={E} t={t} page={pages[pi]} pi={pi} S={S} size={S.size} />
    </div>
  );
};
const RutePage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, sc = W / 1080;
  const stops = (o.stops || []).slice(0, 3).map((s, i) => ({s: String(s.text || '').toUpperCase(), at: num(s.at, a + 0.6 + i * 1.6), u: STOPS_AT[i]}));
  const rainAt = num(o.rainAt, 1e9), kAt = num(o.kickerAt, a + 0.2);
  // the rider reaches each stop on its spoken time (eased between stops), and waits at the last
  let u = 0;
  stops.forEach((s, i) => {
    if (i === 0) { u = t >= s.at ? s.u : 0; return; }
    const p = stops[i - 1];
    if (t >= p.at) u = lerp(p.u, s.u, qOut(clamp((t - p.at) / Math.max(0.3, s.at - p.at))));
  });
  const [rx, ry] = routeAt(u);
  const rain = clamp((t - rainAt) / 0.4);
  const last = stops[stops.length - 1];
  const red = last && t >= last.at - 0.3;
  const blocks = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 15; j++) {
    if (rnd(i * 15 + j, 3) < 0.25) continue;
    blocks.push(<rect key={`${i}-${j}`} x={-60 + i * 140 + 14} y={-60 + j * 140 + 14} width={112 - 30 * rnd(i, j)} height={112 - 30 * rnd(j, i + 2)} rx={6} fill={K.block} />);
  }
  const routeD = 'M' + ROUTE.map(([x, y]) => `${x} ${y}`).join(' L');
  const push = 1 + 0.07 * clamp((t - a) / Math.max(1, num(o.end, a + 6) - a));  // a slow push in on the map
  const drawn = Math.max(u, 0.0001);
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{background: K.night}} />
      <svg width={W} height={H} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 45%'}}>
        <g transform="rotate(-8 540 960)">
          {blocks}
          {Array.from({length: 10}, (_, i) => <line key={`v${i}`} x1={-60 + i * 140} y1={-80} x2={-60 + i * 140} y2={2000} stroke={K.road} strokeWidth={14} />)}
          {Array.from({length: 16}, (_, j) => <line key={`h${j}`} x1={-80} y1={-60 + j * 140} x2={1160} y2={-60 + j * 140} stroke={K.road} strokeWidth={14} />)}
        </g>
        <path d="M-40 1240 Q300 1180 520 1300 T1120 1220" fill="none" stroke={K.river} strokeWidth={70} />
        {MAIN_ROADS.map((d, i) => <path key={i} d={d} fill="none" stroke={K.main} strokeWidth={30} />)}
        <path d={routeD} fill="none" stroke={K.yellow} strokeWidth={34} opacity={0.18} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${drawn} 2`} />
        <path d={routeD} fill="none" stroke={K.yellow} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${drawn} 2`} />
        {stops.map((s, i) => {
          if (t < s.at - 0.05) return null;
          const [sx, sy] = routeAt(s.u), p = ease((t - s.at + 0.05) / 0.3), fs = 62, tw = twF(s.s, fs, 800, BAR) * 1.04 + 50;
          const lx = i === 2 ? sx - tw - 50 : sx + 44, ly = sy - 46;
          return (
            <g key={i} opacity={p}>
              <circle cx={sx} cy={sy} r={22} fill={K.night} stroke={K.white} strokeWidth={7} />
              <rect x={lx} y={ly} width={tw} height={92} rx={6} fill="rgba(7,9,13,0.9)" stroke={K.white} strokeWidth={2} />
              <rect x={lx} y={ly} width={12} height={92} fill={K.yellow} />
              <text x={lx + 30} y={ly + 69} fontFamily={BAR} fontWeight={800} fontSize={fs} fill={K.white} letterSpacing="1.5">{s.s}</text>
            </g>
          );
        })}
        {red ? (
          <g transform={`translate(${routeAt(last.u)[0] + 34} ${routeAt(last.u)[1] + 30})`}>
            <rect x={0} y={0} width={56} height={150} rx={12} fill="#1B2230" stroke="#3A4558" strokeWidth={4} />
            <circle cx={28} cy={28} r={18} fill={K.red} /><circle cx={28} cy={28} r={34} fill={K.red} opacity={0.25} />
            <circle cx={28} cy={75} r={16} fill="#3B3220" /><circle cx={28} cy={120} r={16} fill="#1E3326" />
          </g>
        ) : null}
        <circle cx={rx} cy={ry} r={40} fill={K.white} opacity={0.18} />
        <circle cx={rx} cy={ry} r={19} fill={K.white} />
        {rain > 0 ? (
          <g opacity={rain * 0.75}>
            {Array.from({length: 140}, (_, i) => {
              const sp = 2100 * (0.8 + 0.4 * rnd(i, 5)), x0 = rnd(i, 1) * 1240 - 80;
              const yy = ((rnd(i, 2) * 2100 + (t - rainAt) * sp) % 2100) - 90;
              return <line key={i} x1={x0 + yy * 0.18} y1={yy} x2={x0 + yy * 0.18 + 9} y2={yy + 48} stroke="#B9D4F0" strokeWidth={3} opacity={0.35 + 0.4 * rnd(i, 4)} />;
            })}
          </g>
        ) : null}
      </svg>
      {rain > 0 ? <AbsoluteFill style={{background: 'rgba(30,60,100,0.22)', opacity: rain}} /> : null}
      {o.kicker ? (
        <div style={{position: 'absolute', left: 70, top: H * 0.07, height: 110, lineHeight: '110px', textShadow: '0 4px 16px rgba(0,0,0,0.6)'}}>
          <Typed s={String(o.kicker).toUpperCase()} t={t} at={kAt} fs={104} track={0.06} cps={20} />
        </div>
      ) : null}
      <div style={{position: 'absolute', left: W - 70 - 300 * sc, top: capCanvas(E) - 120 - 340 * sc, width: 300 * sc, height: 300 * sc, borderRadius: '50%', overflow: 'hidden',
        border: `6px solid ${K.white}`, boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>
        <SpeakerVideo E={E} at={a + 0.4} w={300 * sc} h={300 * sc} fy={0.48} zoom={1.25} filter="saturate(0.86) contrast(1.06)" />
      </div>
      <PageSubs E={E} t={t} />
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ LinimasaPage
const LinimasaPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start;
  const titleAt = num(o.titleAt, a + 0.3);
  const items = (o.items || []).slice(0, 5).map((it, i) => ({s: String(it.text || '').toUpperCase(), at: num(it.at, a + 0.8 + i * 1.2), miss: !!it.miss}));
  const fw = W - 100, fh = fw * 9 / 16, fx = 50, fy = H * 0.055;
  const title = String(o.title || '').toUpperCase();
  const ty = fy + fh + 60, lx = 150, l0 = ty + 200, step = Math.min(250, (H * 0.93 - l0) / Math.max(1, items.length));
  const lastOn = items.reduce((acc, it, i) => (t >= it.at - 0.05 ? i : acc), -1);
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{background: `linear-gradient(180deg, #101B2D, ${K.night})`}} />
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.035) 2px, transparent 2px)',
        backgroundSize: '90px 90px'}} />
      <div style={{position: 'absolute', left: fx, top: fy, width: fw, height: fh, overflow: 'hidden', border: `4px solid ${K.white}`, boxShadow: '0 16px 40px rgba(0,0,0,0.5)'}}>
        <SpeakerVideo E={E} at={a + 0.4} w={fw} h={fh} fy={0.45} zoom={0.9} filter="saturate(0.86) contrast(1.06)" />
      </div>
      <div style={{position: 'absolute', left: lx - 40, top: ty, height: 130, lineHeight: '130px', fontFamily: BIG, fontSize: 120, color: K.white, whiteSpace: 'nowrap',
        clipPath: `inset(0 ${((1 - ease((t - titleAt) / 0.45)) * 100).toFixed(1)}% 0 0)`}}>{title}</div>
      <div style={{position: 'absolute', left: lx - 40, top: ty + 128, width: (W - 2 * lx + 80) * ease((t - titleAt - 0.2) / 0.5), height: 6, background: K.yellow}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {items.map((it, i) => {
          if (i === 0 || t < it.at - 0.3) return null;
          const y1 = l0 + (i - 1) * step, y2 = l0 + i * step, p = ease((t - it.at + 0.3) / 0.3);
          return <line key={`l${i}`} x1={lx} y1={y1} x2={lx} y2={lerp(y1, y2, p)} stroke={it.miss ? K.red : K.grey} strokeWidth={6} strokeDasharray={it.miss ? '14 12' : undefined} />;
        })}
        {items.map((it, i) => {
          if (t < it.at - 0.05) return null;
          const y = l0 + i * step, p = ease((t - it.at + 0.05) / 0.25), c = it.miss ? K.red : i === lastOn ? K.yellow : K.white;
          return (
            <g key={`d${i}`} transform={`translate(${lx} ${y}) scale(${(0.4 + 0.6 * p).toFixed(3)})`}>
              <circle r={24} fill={K.night} stroke={c} strokeWidth={7} />
              {it.miss ? <path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke={c} strokeWidth={6} strokeLinecap="round" /> : <circle r={10} fill={c} />}
            </g>
          );
        })}
      </svg>
      {items.map((it, i) => {
        if (t < it.at - 0.05) return null;
        const y = l0 + i * step, p = ease((t - it.at + 0.05) / 0.3);
        return (
          <div key={i} style={{position: 'absolute', left: lx + 60, top: y - 52, height: 104, lineHeight: '104px', fontFamily: BAR, fontWeight: 800, fontSize: 84, whiteSpace: 'nowrap',
            color: it.miss ? K.red : i === lastOn ? K.yellow : K.white, opacity: p, transform: `translateX(${((1 - p) * -40).toFixed(1)}px)`, letterSpacing: '0.02em'}}>{it.s}</div>
        );
      })}
    </Cut>
  );
};

export const OVERLAYS = {Judul, Lokasi, Banding, Kalender, RutePage, LinimasaPage};
export const CAPTIONS = {liputan: LiputanCaption};
export const LAYERS = {liputan: {under: Lensa}};
export const FOOTAGE = {liputan: liputanFootage};
