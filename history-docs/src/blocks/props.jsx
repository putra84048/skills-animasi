// Living props on the Case File desk: code-drawn SVG objects that land on their cue word and never stop moving.
// Each prop gets its resolved block `b` (world box x, y, w, h; tIn; options; `...T` times) and the chapter time `t`.
// IMPACT (engine/props.js) is the time from tIn to the moment the prop visibly lands or acts; the cue word sits there.
// Screen-space effects (snow, the gunshot flash) come from ScreenFx; shakeAt gives the camera jolt after a shot.
import React from 'react';
import {C, serif, shadow, lampAt} from '../look/casefile.jsx';
import {hash, seeded} from '../engine/rand.js';
import {impactT, PROP_SIZE} from '../engine/props.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const out3 = (u) => 1 - Math.pow(1 - clamp01(u), 3);
const inOut = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const backOut = (u, c = 1.7) => { u = clamp01(u); return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const TAU = Math.PI * 2;

// smooth value noise in -1..1 (seeded), for flames, smoke and tremble
const h1 = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (h1(i, s) * (1 - u) + h1(i + 1, s) * u) * 2 - 1; };
const seedOf = (b) => (b.seed ?? hash(String(b.id ?? b.kind))) % 9973;
const uidOf = (b) => 'pr' + String(b.id ?? `${b.kind}${seedOf(b)}`).replace(/[^A-Za-z0-9_-]/g, '');

// set down on the desk: falls 46 px in 0.35 s, a small squash, the shadow tightens as it lands
const land = (t, t0, d = 0.35) => {
  if (t < t0) return null;
  const u = clamp01((t - t0) / d), e = out3(u), st = clamp01((t - t0 - d) / 0.2);
  return {o: Math.min(1, u * 3), dy: -46 * (1 - e), s: 1 + 0.08 * (1 - e) - 0.012 * Math.sin(Math.PI * st), lift: 1 - e};
};
const bodyT = (l, ox, oy) => `translate(0 ${f1(l.dy)}) translate(${ox} ${oy}) scale(${l.s.toFixed(4)}) translate(${-ox} ${-oy})`;

// the prop's own drawing space is its nominal size; the box may be scaled (size / scale options)
const Stage = ({b, kind, children, style}) => {
  const [W, H] = PROP_SIZE[kind];
  return (
    <svg style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'visible', ...style}} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {children}
    </svg>
  );
};
// a soft contact shadow on the desk (lamp from above): wider and fainter while the prop is in the air
const SoftShadow = ({id, cx, cy, rx, ry, l, k = 0.6}) => (
  <>
    <defs>
      <radialGradient id={id}><stop offset="0" stopColor="#000" stopOpacity={k} /><stop offset="0.6" stopColor="#000" stopOpacity={k * 0.45} /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
    </defs>
    <ellipse cx={cx} cy={cy} rx={rx * (1 + 0.35 * l.lift)} ry={ry * (1 + 0.35 * l.lift)} fill={`url(#${id})`} opacity={l.o * (1 - 0.45 * l.lift)} />
  </>
);

// a flame outline: round base at (cx, by), tip at height h, tip swayed by dx; bend bows the middle
const flamePath = (cx, by, w, h, dx, bend = 0) => {
  const tx = cx + dx, ty = by - h;
  return `M${f1(cx - w * 0.5)} ${f1(by)}C${f1(cx - w * 0.62)} ${f1(by - h * 0.32)} ${f1(cx + dx * 0.35 - w * 0.34 + bend)} ${f1(by - h * 0.66)} ${f1(tx)} ${f1(ty)}` +
    `C${f1(cx + dx * 0.35 + w * 0.34 + bend)} ${f1(by - h * 0.66)} ${f1(cx + w * 0.62)} ${f1(by - h * 0.32)} ${f1(cx + w * 0.5)} ${f1(by)}` +
    `C${f1(cx + w * 0.42)} ${f1(by + w * 0.5)} ${f1(cx - w * 0.42)} ${f1(by + w * 0.5)} ${f1(cx - w * 0.5)} ${f1(by)}Z`;
};
// a curling smoke thread from (x0, y0) up `len` px
const smokeD = (x0, y0, t, len, seed, amp = 14, n = 22) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const q = i / n, y = y0 - q * len;
    const x = x0 + Math.pow(q, 1.2) * amp * Math.sin(i * 0.55 - t * 2.4 + seed) + 6 * q * noise(t * 0.7 + i * 0.18, seed) + q * q * amp * 0.6;
    d += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y);
  }
  return d;
};
const Smoke = ({id, x, y, t, len, seed, op, amp, w = 3}) => (op <= 0.005 ? null : (
  <g opacity={op}>
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2={y - len}>
        <stop offset="0" stopColor="#d9d0c0" stopOpacity="0.9" /><stop offset="0.5" stopColor="#bdb3a3" stopOpacity="0.5" /><stop offset="1" stopColor="#a89e8f" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={smokeD(x, y, t, len, seed, amp)} fill="none" stroke={`url(#${id})`} strokeWidth={w * 3.2} strokeLinecap="round" opacity="0.25" />
    <path d={smokeD(x, y, t, len, seed, amp)} fill="none" stroke={`url(#${id})`} strokeWidth={w} strokeLinecap="round" />
  </g>
));
// brass, lit from above
const BrassGrad = ({id, x1 = 0, y1 = 0, x2 = 0, y2 = 1}) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    <stop offset="0" stopColor="#f0d48e" /><stop offset="0.28" stopColor="#c9a052" /><stop offset="0.62" stopColor="#8a6428" /><stop offset="1" stopColor="#4f3812" />
  </linearGradient>
);

// 1. candle: wax candle in a brass holder; match strike on the word, flickering flame, the desk glows with it
const Candle = ({b, t}) => {
  const l = land(t, b.tIn);
  if (!l) return null;
  const id = uidOf(b), sd = seedOf(b), tI = impactT(b);
  const k = lampAt(t).k;
  const grow = out3((t - tI) / 0.25);
  const outT = b.outT ?? Infinity;
  const go = out3((t - outT) / 0.35);
  const g = grow * (1 - go);
  const n1 = noise(t * 7.3, sd), n2 = noise(t * 11.1 + 5, sd + 1), n3 = noise(t * 2.9, sd + 2);
  const fh = 92 * g * (1 + 0.13 * n1 + 0.05 * Math.sin(t * 17)), fw = 27 * Math.max(0.35, g) * (1 + 0.08 * n2);
  const fdx = (9 * n3 + 4 * n1) * g, fx = 130, fy = 182;
  const glow = g * (0.85 + 0.15 * n1) * k;
  const strike = t >= tI && t < tI + 0.16 ? 1 - (t - tI) / 0.16 : 0;
  const rnd = seeded(sd + 11);
  const sparks = Array.from({length: 7}, () => ({a: -Math.PI / 2 + (rnd() - 0.5) * 2.2, v: 90 + rnd() * 120}));
  const sd2 = t - tI;
  const outD = t - outT;
  const smokeOp = outD < 0 ? 0 : outD < 1.5 ? 0.85 * clamp01(outD / 0.15) - 0.45 * (outD / 1.5) : 0.32 + 0.06 * Math.sin(t * 1.7);
  const smokeLen = outD < 0 ? 0 : Math.min(150, 40 + outD * 120);
  const ember = outD < 0 ? 0 : Math.max(0.22, 1 - outD / 1.6) * (0.75 + 0.25 * Math.sin(t * 6.1));
  return (
    <Stage b={b} kind="candle">
      <defs>
        <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#ffb860" stopOpacity="0.42" /><stop offset="0.35" stopColor="#ff9a40" stopOpacity="0.18" /><stop offset="1" stopColor="#ff8a30" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-halo`}><stop offset="0" stopColor="#fff2c4" stopOpacity="0.85" /><stop offset="0.3" stopColor="#ffc870" stopOpacity="0.35" /><stop offset="1" stopColor="#ff9a40" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-wax`} x1="0" x2="1"><stop offset="0" stopColor="#a89878" /><stop offset="0.3" stopColor="#e9dfc6" /><stop offset="0.55" stopColor="#f4ecd8" /><stop offset="1" stopColor="#8f8064" /></linearGradient>
        <linearGradient id={`${id}-waxlit`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd28a" stopOpacity="0.55" /><stop offset="1" stopColor="#ffd28a" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}-fl`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff7a1a" /><stop offset="0.45" stopColor="#ffab3d" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0.85" /></linearGradient>
        <BrassGrad id={`${id}-br`} />
      </defs>
      {/* the warm pool the flame throws on the desk, breathing with it */}
      <ellipse cx={130} cy={300} rx={380} ry={300} fill={`url(#${id}-glow)`} opacity={glow} />
      <SoftShadow id={`${id}-sh`} cx={136} cy={394} rx={118} ry={24} l={l} />
      <g transform={bodyT(l, 130, 390)} opacity={l.o}>
        {/* brass dish and ring handle */}
        <ellipse cx={226} cy={368} rx={20} ry={13} fill="none" stroke={`url(#${id}-br)`} strokeWidth={7} />
        <path d="M28 370 L40 390 Q130 404 220 390 L232 370 Z" fill={`url(#${id}-br)`} />
        <ellipse cx={130} cy={370} rx={102} ry={24} fill={`url(#${id}-br)`} />
        <ellipse cx={130} cy={370} rx={84} ry={18} fill="#6e5020" opacity="0.55" />
        <path d="M44 362 Q130 342 216 362" fill="none" stroke="#ffe6a8" strokeWidth={2} opacity={0.35 + 0.25 * glow} />
        {/* socket */}
        <path d="M100 352 L100 370 Q130 378 160 370 L160 352 Z" fill={`url(#${id}-br)`} />
        <ellipse cx={130} cy={352} rx={30} ry={7} fill="#d8b366" />
        {/* the candle */}
        <path d="M104 190 L104 354 Q130 360 156 354 L156 190 Z" fill={`url(#${id}-wax)`} />
        <path d="M104 190 L104 354 Q130 360 156 354 L156 190 Z" fill={`url(#${id}-waxlit)`} opacity={glow} />
        <path d="M106 192 Q104 214 108 226 Q111 232 112 222 Q112 206 114 194 Z" fill="#efe5cd" />
        <path d="M146 192 Q150 208 147 236 Q144 244 142 234 Q141 212 140 194 Z" fill="#e6dcc2" />
        <ellipse cx={130} cy={190} rx={26} ry={7} fill="#ddd1b4" />
        <ellipse cx={130} cy={191} rx={20} ry={4.5} fill="#c9bb98" />
        <path d={`M130 191 Q${f1(132 + fdx * 0.1)} 184 ${f1(129 + fdx * 0.15)} 176`} stroke="#1c140d" strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* the ember on the wick, after it goes out */}
        {ember > 0 ? <circle cx={129} cy={177} r={3.2} fill="#ff7a2a" opacity={ember} /> : null}
        {/* match strike: a flare and a few sparks */}
        {strike > 0 ? <circle cx={fx} cy={fy - 10} r={10 + 34 * (1 - strike)} fill={`url(#${id}-halo)`} opacity={strike} /> : null}
        {sd2 >= 0 && sd2 < 0.35 ? sparks.map((s, i) => {
          const a = sd2;
          return <circle key={i} cx={f1(fx + Math.cos(s.a) * s.v * a)} cy={f1(fy - 6 + Math.sin(s.a) * s.v * a + 160 * a * a)} r={1.8} fill="#ffe2a0" opacity={1 - a / 0.35} />;
        }) : null}
        {/* the flame: halo, outer flame, inner core, blue root */}
        {g > 0.01 ? <g>
          <circle cx={fx + fdx * 0.4} cy={fy - fh * 0.42} r={86 + 14 * n1} fill={`url(#${id}-halo)`} opacity={0.8 * glow} />
          <path d={flamePath(fx, fy, fw, fh, fdx)} fill={`url(#${id}-fl)`} />
          <path d={flamePath(fx, fy + 2, fw * 0.5, fh * 0.56, fdx * 0.45)} fill="#fff6d8" opacity="0.95" />
          <ellipse cx={fx} cy={fy + fw * 0.3} rx={fw * 0.3} ry={fw * 0.16} fill="#6a78d8" opacity={0.3 * g} />
        </g> : null}
      </g>
      {smokeOp > 0 ? <Smoke id={`${id}-sm`} x={129 + fdx * 0} y={174} t={t} len={smokeLen} seed={sd} op={smokeOp} amp={16} w={2.6} /> : null}
    </Stage>
  );
};

// 2. clock: cream face in brass; on the word the minute hand sweeps to `time` and a pale red wedge fills the span.
//    `spin: true` keeps the hands turning (time passing); otherwise the second hand ticks every second.
const parseHM = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? (+m[1] % 12) * 60 + +m[2] : null; };
const Clock = ({b, t}) => {
  const l = land(t, b.tIn);
  if (!l) return null;
  const id = uidOf(b), sd = seedOf(b), tI = impactT(b);
  const cx = 180, cy = 172, R = 150;
  const rnd = seeded(sd + 3);
  const to0 = parseHM(b.time);
  const from = parseHM(b.from) ?? (to0 != null ? to0 - (b.mins ?? 15) : Math.floor(rnd() * 600) + 60);
  const to = to0 ?? from + (b.mins ?? 15);
  const d = t - tI;
  let mins;
  if (b.spin) mins = from + (d <= 0 ? 0 : d < 0.6 ? 24 * d * d / 1.2 : 24 * (d - 0.3));
  else mins = from + (to - from) * inOut(d / 0.7);
  const mA = (mins / 60) * 360, hA = (mins / 720) * 360;
  const fromA = (from / 60) * 360;
  // the second hand: one tick a second with a small recoil
  const st = t - b.tIn, sn = Math.floor(st), sf = st - sn;
  const sA = 6 * (Math.floor(rnd() * 60) + sn + backOut(sf / 0.14, 2.4));
  const wedge = !b.spin && d > 0 ? (() => {
    const a1 = fromA, a2 = Math.min(fromA + 359.5, mA), r = 132;
    const p = (a) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
    const [x1, y1] = p(a1), [x2, y2] = p(a2);
    return `M${cx} ${cy}L${f1(x1)} ${f1(y1)}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${f1(x2)} ${f1(y2)}Z`;
  })() : null;
  const wOp = 0.34 + 0.08 * Math.sin(t * 2.4 + sd);
  const glint = 10 * Math.sin(t * 0.9 + sd) + 4 * noise(t * 0.6, sd);
  const k = lampAt(t).k;
  return (
    <Stage b={b} kind="clock">
      <defs>
        <BrassGrad id={`${id}-br`} />
        <radialGradient id={`${id}-face`} cx="0.5" cy="0.42" r="0.6"><stop offset="0" stopColor="#f4ead2" /><stop offset="0.75" stopColor="#e6d8b6" /><stop offset="1" stopColor="#c8b68c" /></radialGradient>
        <linearGradient id={`${id}-gl`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff8e6" stopOpacity="0.55" /><stop offset="1" stopColor="#fff8e6" stopOpacity="0" /></linearGradient>
      </defs>
      <SoftShadow id={`${id}-sh`} cx={186} cy={344} rx={150} ry={22} l={l} />
      <g transform={bodyT(l, 180, 340)} opacity={l.o}>
        {/* feet and the winding ring */}
        <path d="M96 300 L74 342 L96 342 L116 312 Z" fill={`url(#${id}-br)`} />
        <path d="M264 300 L286 342 L264 342 L244 312 Z" fill={`url(#${id}-br)`} />
        <circle cx={cx} cy={10} r={13} fill="none" stroke={`url(#${id}-br)`} strokeWidth={6} />
        <rect x={172} y={16} width={16} height={10} rx={3} fill="#a07c3a" />
        {/* case and face */}
        <circle cx={cx} cy={cy} r={168} fill={`url(#${id}-br)`} />
        <circle cx={cx} cy={cy} r={160} fill="none" stroke="#ffe7a8" strokeWidth={2} opacity={0.45 * k} />
        <circle cx={cx} cy={cy} r={R + 2} fill="#3d2c10" />
        <circle cx={cx} cy={cy} r={R} fill={`url(#${id}-face)`} />
        {wedge ? <path d={wedge} fill={C.red} opacity={wOp} /> : null}
        {Array.from({length: 60}, (_, i) => {
          const a = (i * 6 * Math.PI) / 180, big = i % 5 === 0, r0 = big ? 124 : 132, r1 = 140;
          return <line key={i} x1={f1(cx + r0 * Math.sin(a))} y1={f1(cy - r0 * Math.cos(a))} x2={f1(cx + r1 * Math.sin(a))} y2={f1(cy - r1 * Math.cos(a))} stroke={C.ink} strokeWidth={big ? 4 : 1.6} />;
        })}
        {Array.from({length: 12}, (_, i) => {
          const a = ((i + 1) * 30 * Math.PI) / 180, r = 104;
          return <text key={i} x={f1(cx + r * Math.sin(a))} y={f1(cy - r * Math.cos(a) + 9)} textAnchor="middle" fontFamily={serif} fontSize={27} fill={C.ink}>{i + 1}</text>;
        })}
        {/* hands */}
        <g transform={`translate(${cx} ${cy}) rotate(${f1(hA)})`}><path d="M-6 16 L-5 -46 L0 -66 L5 -46 L6 16 Z" fill={C.ink} /></g>
        <g transform={`translate(${cx} ${cy}) rotate(${f1(mA)})`}><path d="M-4 20 L-3.2 -108 L0 -124 L3.2 -108 L4 20 Z" fill={C.ink} /></g>
        {b.spin ? null : <g transform={`translate(${cx} ${cy}) rotate(${f1(sA)})`}>
          <line x1={0} y1={30} x2={0} y2={-128} stroke={C.red} strokeWidth={2.2} /><circle cx={0} cy={22} r={6} fill={C.red} />
        </g>}
        <circle cx={cx} cy={cy} r={8} fill="#c9a052" /><circle cx={cx - 2} cy={cy - 2} r={3} fill="#f6dc98" />
        {/* the glass: a lamp reflection that drifts */}
        <g transform={`rotate(${f1(glint)} ${cx} ${cy})`}>
          <path d={`M${cx - 118} ${cy - 40} A ${R - 10} ${R - 10} 0 0 1 ${cx + 40} ${cy - 118} A ${R + 30} ${R + 30} 0 0 0 ${cx - 118} ${cy - 40} Z`} fill={`url(#${id}-gl)`} opacity={0.5 * k} />
        </g>
      </g>
    </Stage>
  );
};

// a card for the silhouette props (ship, train): aged card in a cream border, lit from above, foxing spots
const CARD = {x: 26, y: 26, w: 588, h: 348};
const Card = ({b, t, kind, l, children}) => {
  const id = uidOf(b), sd = seedOf(b);
  const rnd = seeded(sd + 17);
  const spots = Array.from({length: 14}, () => ({x: 30 + rnd() * 580, y: 30 + rnd() * 340, r: 3 + rnd() * 16, o: 0.05 + rnd() * 0.1}));
  return (
    <Stage b={b} kind={kind} style={{opacity: l.o, transform: `translateY(${f1(l.dy)}px) scale(${l.s.toFixed(4)})`, transformOrigin: '50% 80%', filter: shadow(l.lift)}}>
      <defs>
        <linearGradient id={`${id}-bd`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.borderTop} /><stop offset="0.45" stopColor={C.border} /><stop offset="1" stopColor={C.borderBottom} /></linearGradient>
        <linearGradient id={`${id}-cd`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eadcb9" /><stop offset="1" stopColor="#d2bf95" /></linearGradient>
        <radialGradient id={`${id}-vg`} cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#5a3d14" stopOpacity="0" /><stop offset="1" stopColor="#5a3d14" stopOpacity="0.32" /></radialGradient>
        <clipPath id={`${id}-clip`}><rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} /></clipPath>
      </defs>
      <rect x={0} y={0} width={640} height={400} rx={4} fill={`url(#${id}-bd)`} />
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} fill={`url(#${id}-cd)`} />
      {spots.map((s, i) => <circle key={i} cx={f1(s.x)} cy={f1(s.y)} r={f1(s.r)} fill="#8a5a20" opacity={f1(s.o * 100) / 100} />)}
      <g clipPath={`url(#${id}-clip)`}>{children}</g>
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} fill={`url(#${id}-vg)`} />
      <rect x={CARD.x + 8} y={CARD.y + 8} width={CARD.w - 16} height={CARD.h - 16} fill="none" stroke={C.ink} strokeWidth={1.4} opacity="0.5" />
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} fill="none" stroke="rgba(40,28,12,.35)" strokeWidth={1} />
    </Stage>
  );
};
// a row of wave crests at height y, scrolling
const waveRow = (y, t, speed, wl, amp, x0 = 0, x1 = 640) => {
  const off = ((t * speed) % wl + wl) % wl;
  let d = '';
  for (let x = x0 - wl + off; x < x1 + wl; x += wl) {
    d += `M${f1(x)} ${f1(y)}Q${f1(x + wl * 0.25)} ${f1(y - amp)} ${f1(x + wl * 0.5)} ${f1(y)}Q${f1(x + wl * 0.7)} ${f1(y + amp * 0.35)} ${f1(x + wl)} ${f1(y)}`;
  }
  return d;
};

// 3. ship: a three-master in dark ink, rocking on scrolling waves; sails billow, the pennant flies
const Ship = ({b, t}) => {
  const l = land(t, b.tIn, 0.4);
  if (!l) return null;
  const sd = seedOf(b);
  const ph = TAU * t / 3.4;
  const rock = 3 * Math.sin(ph + sd) + 0.6 * noise(t * 0.8, sd);
  const bob = 4 * Math.sin(ph + sd + 1.2);
  const sail = (x, yT, yB, w, p) => {
    const bl = 7 + 3.5 * Math.sin(t * 2.6 + p) + 1.5 * noise(t * 3 + p, sd);
    const m = (yT + yB) / 2;
    return `M${x - w / 2} ${yT}L${x + w / 2} ${yT}Q${f1(x + w / 2 + bl)} ${m} ${x + w / 2 - 3} ${yB}Q${x} ${f1(yB + 5 + bl * 0.5)} ${x - w / 2 + 3} ${yB}Q${f1(x - w / 2 + bl * 0.6)} ${m} ${x - w / 2} ${yT}Z`;
  };
  const masts = [{x: -78, h: 150, p: 0}, {x: 4, h: 192, p: 1.3}, {x: 82, h: 152, p: 2.6}];
  const flag = () => {
    let top = '', bot = '';
    for (let i = 0; i <= 10; i++) {
      const q = i / 10, x = q * 44, y = Math.sin(q * 5 - t * 9 + sd) * 4 * q;
      top += `${i ? 'L' : 'M'}${f1(x)} ${f1(y - 5 * (1 - q * 0.7))}`;
      bot = `L${f1(x)} ${f1(y + 5 * (1 - q * 0.7))}` + bot;
    }
    return top + bot + 'Z';
  };
  return (
    <Card b={b} t={t} kind="ship" l={l}>
      {/* sky hatching and the horizon */}
      {Array.from({length: 7}, (_, i) => <line key={i} x1={40} y1={70 + i * 14} x2={600} y2={70 + i * 14} stroke={C.ink} strokeWidth={0.8} opacity={0.1 - i * 0.01} />)}
      <circle cx={500} cy={112} r={34} fill="none" stroke={C.ink} strokeWidth={1.2} opacity="0.25" />
      <line x1={26} y1={262} x2={614} y2={262} stroke={C.ink} strokeWidth={1.2} opacity="0.4" />
      {[268, 278].map((y, i) => <path key={y} d={waveRow(y, t, 16 + 6 * i, 46, 2.5)} fill="none" stroke={C.ink} strokeWidth={1} opacity={0.35 + 0.1 * i} />)}
      {/* the ship */}
      <g transform={`translate(320 ${f1(292 + bob)}) rotate(${f1(rock)})`}>
        {masts.map((m) => <line key={m.x} x1={m.x} y1={-10} x2={m.x} y2={-m.h} stroke={C.ink} strokeWidth={4} />)}
        {/* stays and shrouds */}
        <path d={`M-150 -30 L-78 -150 M-150 -30 L-78 -100 M4 -192 L-78 -150 M4 -192 L82 -152 M82 -152 L196 -40 M82 -110 L176 -34 M4 -192 L-40 -14 M4 -192 L48 -14`} stroke={C.ink} strokeWidth={1} opacity="0.75" fill="none" />
        {masts.map((m) => (
          <g key={`s${m.x}`} fill="#2b241d">
            <path d={sail(m.x, -m.h * 0.38, -20, m.h * 0.5, m.p)} />
            <path d={sail(m.x, -m.h * 0.66, -m.h * 0.43, m.h * 0.42, m.p + 0.7)} />
            <path d={sail(m.x, -m.h * 0.9, -m.h * 0.71, m.h * 0.3, m.p + 1.4)} />
          </g>
        ))}
        {/* jibs to the bowsprit */}
        <path d={`M82 -136 L190 -42 L${f1(100 + 2 * Math.sin(t * 2.2))} -40 Z`} fill="#2b241d" />
        <path d={`M82 -104 L168 -36 L${f1(92 + 2 * Math.sin(t * 2.2 + 1))} -32 Z`} fill="#2b241d" opacity="0.95" />
        {/* hull with a painted band and gunports */}
        <path d="M-150 -34 L-104 -34 L-100 -16 L138 -16 L200 -44 L204 -40 L164 -14 Q152 10 112 22 L-118 22 Q-146 10 -150 -16 Z" fill={C.ink} />
        <path d="M-142 -6 L150 -6" stroke="#cdb88d" strokeWidth={3} opacity="0.7" />
        {Array.from({length: 9}, (_, i) => <rect key={i} x={-120 + i * 28} y={-4} width={9} height={7} fill={C.ink} />)}
        <g transform={`translate(4 -196)`}><path d={flag()} fill={C.red} /></g>
      </g>
      {/* water in front of the hull */}
      {[300, 314, 330, 348, 366].map((y, i) => <path key={y} d={waveRow(y, t, 22 + 9 * i, 54 + 8 * i, 3.5 + i * 0.8)} fill="none" stroke={C.ink} strokeWidth={1.3 + 0.35 * i} opacity={0.5 + 0.08 * i} />)}
      <path d={waveRow(306, t, 26, 60, 3)} fill="none" stroke="#efe3c6" strokeWidth={2} opacity="0.6" />
    </Card>
  );
};

// 4. train: an engine and two carriages roll across on rails; wheels and coupling rods turn, smoke puffs rise and fade
const TRAIN_LEN = 500, TRAIN_V = 120, TRAIN_P = CARD.w + TRAIN_LEN + 80;
const trainHead = (b, t) => {
  const run = CARD.x + 40 + TRAIN_V * (t - b.tIn);           // the head enters from the left as the card lands
  return ((run - CARD.x) % TRAIN_P + TRAIN_P) % TRAIN_P + CARD.x;
};
const Wheel = ({x, y, r, a, spokes = 8}) => (
  <g transform={`translate(${f1(x)} ${y}) rotate(${f1(a)})`}>
    <circle r={r} fill="none" stroke={C.ink} strokeWidth={r > 15 ? 4.5 : 3.5} />
    {Array.from({length: spokes}, (_, i) => { const q = (i / spokes) * TAU; return <line key={i} x1={0} y1={0} x2={f1(Math.cos(q) * r)} y2={f1(Math.sin(q) * r)} stroke={C.ink} strokeWidth={2} />; })}
    <circle r={r * 0.28} fill={C.ink} />
  </g>
);
const Train = ({b, t}) => {
  const l = land(t, b.tIn, 0.4);
  if (!l) return null;
  const id = uidOf(b);
  const R = 318;                                              // rail top
  const xh = trainHead(b, t);
  const dist = TRAIN_V * (t - b.tIn);
  const chug = 0.9 * Math.sin(t * 38);
  const loco = (x) => {
    const aD = (dist / 20) * (180 / Math.PI), aS = (dist / 12) * (180 / Math.PI);
    const cr = (aD * Math.PI) / 180, px = 11 * Math.cos(cr), py = 11 * Math.sin(cr);
    return (
      <g key={`l${x}`}>
        <g transform={`translate(${f1(x)} ${f1(chug)})`}>
          <path d="M0 316 L-16 300 L-16 316 Z" fill={C.ink} />
          <rect x={-178} y={288} width={174} height={10} fill={C.ink} />
          <rect x={-128} y={250} width={108} height={40} rx={6} fill={C.ink} />
          <rect x={-26} y={246} width={14} height={46} rx={4} fill={C.ink} />
          <path d="M-48 252 L-46 224 L-52 214 L-24 214 L-30 224 L-28 252 Z" fill={C.ink} />
          <path d="M-96 252 Q-96 236 -84 236 Q-72 236 -72 252 Z" fill={C.ink} />
          <rect x={-176} y={226} width={50} height={66} fill={C.ink} />
          <rect x={-180} y={220} width={58} height={8} fill={C.ink} />
          <rect x={-166} y={236} width={28} height={20} fill="#e6b45c" />
          <line x1={-120} y1={262} x2={-28} y2={262} stroke="#cdb88d" strokeWidth={1.6} opacity="0.55" />
        </g>
        <Wheel x={x - 30} y={R - 12} r={12} a={aS} spokes={6} />
        <Wheel x={x - 76} y={R - 20} r={20} a={aD} />
        <Wheel x={x - 122} y={R - 20} r={20} a={aD} />
        <Wheel x={x - 160} y={R - 12} r={12} a={aS} spokes={6} />
        <line x1={f1(x - 76 + px)} y1={f1(R - 20 + py)} x2={f1(x - 122 + px)} y2={f1(R - 20 + py)} stroke="#4a3f33" strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  };
  const carriage = (x0, key) => {
    const aW = (dist / 11) * (180 / Math.PI);
    return (
      <g key={key}>
        <line x1={x0 + 2} y1={292} x2={x0 + 14} y2={292} stroke={C.ink} strokeWidth={3} />
        <rect x={x0 - 145} y={250} width={145} height={44} fill={C.ink} />
        <path d={`M${x0 - 149} 252 Q${x0 - 72} 234 ${x0 + 4} 252 Z`} fill={C.ink} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={x0 - 134 + i * 34} y={258} width={22} height={16} fill="#e6b45c" opacity={0.92} />)}
        <Wheel x={x0 - 120} y={R - 11} r={11} a={aW} spokes={6} />
        <Wheel x={x0 - 26} y={R - 11} r={11} a={aW} spokes={6} />
      </g>
    );
  };
  // smoke: a puff every 0.2 s from the chimney, left where it was blown, rising and fading over 2.4 s
  const puffs = [];
  const n0 = Math.max(0, Math.floor((t - b.tIn - 2.4) / 0.2)), n1 = Math.floor((t - b.tIn) / 0.2);
  for (let k = n0; k <= n1; k++) {
    const te = b.tIn + k * 0.2, a = t - te;
    if (a < 0 || a > 2.4) continue;
    const cx0 = trainHead(b, te) - 38;
    if (cx0 < CARD.x - 30 || cx0 > CARD.x + CARD.w + 30) continue;
    const jr = h1(k, 5);
    puffs.push({x: cx0 - 22 * a - 5 * a * a + (jr - 0.5) * 10, y: 210 - 92 * (1 - Math.exp(-1.3 * a)) - 8 * a, r: 7 + 24 * Math.pow(a, 0.65) * (0.8 + 0.4 * jr), o: 0.62 * Math.pow(1 - a / 2.4, 1.4), k});
  }
  const heads = [xh, xh - TRAIN_P].filter((x) => x - TRAIN_LEN < CARD.x + CARD.w && x > CARD.x - 20);
  return (
    <Card b={b} t={t} kind="train" l={l}>
      <defs>
        <radialGradient id={`${id}-puff`}><stop offset="0" stopColor="#3c342b" stopOpacity="0.8" /><stop offset="0.6" stopColor="#4a4136" stopOpacity="0.45" /><stop offset="1" stopColor="#4a4136" stopOpacity="0" /></radialGradient>
      </defs>
      {/* hills, telegraph poles and wire */}
      <path d="M26 252 Q120 214 210 238 Q300 260 390 226 Q480 196 614 236 L614 320 L26 320 Z" fill={C.ink} opacity="0.12" />
      {[90, 250, 410, 570].map((x) => <line key={x} x1={x} y1={196} x2={x} y2={316} stroke={C.ink} strokeWidth={2.4} opacity="0.35" />)}
      {[90, 250, 410, 570].map((x) => <line key={`c${x}`} x1={x - 12} y1={204} x2={x + 12} y2={204} stroke={C.ink} strokeWidth={2} opacity="0.35" />)}
      <path d="M26 212 Q90 196 90 204 Q170 222 250 204 Q330 222 410 204 Q490 222 570 204 Q600 212 614 214" fill="none" stroke={C.ink} strokeWidth={1} opacity="0.35" />
      {/* rails and sleepers */}
      <line x1={26} y1={R} x2={614} y2={R} stroke={C.ink} strokeWidth={3} />
      {Array.from({length: 28}, (_, i) => <rect key={i} x={30 + i * 22} y={R + 2} width={10} height={7} fill={C.ink} opacity="0.75" />)}
      <line x1={26} y1={R + 10} x2={614} y2={R + 10} stroke={C.ink} strokeWidth={1.5} opacity="0.6" />
      {Array.from({length: 40}, (_, i) => <line key={`h${i}`} x1={28 + i * 15} y1={R + 22} x2={20 + i * 15} y2={R + 40} stroke={C.ink} strokeWidth={1} opacity="0.25" />)}
      {puffs.map((p) => <circle key={p.k} cx={f1(p.x)} cy={f1(p.y)} r={f1(p.r)} fill={`url(#${id}-puff)`} opacity={f1(p.o * 100) / 100} />)}
      {heads.map((x) => (
        <g key={`t${Math.round(x)}`}>
          {carriage(x - 196, `a${Math.round(x)}`)}
          {carriage(x - 356, `b${Math.round(x)}`)}
          {loco(x)}
        </g>
      ))}
    </Card>
  );
};

// 5. gunshot: a bullet hole on its spot at the word (dark centre, torn ring, radial cracks drawn out in 0.1 s),
//    a flash spark, flying chips, then a thin thread of smoke and a cooling rim that never quite stops glowing
const Gunshot = ({b, t}) => {
  const tI = impactT(b), d = t - tI;
  if (d < 0) return null;
  const id = uidOf(b), sd = seedOf(b);
  const rnd = seeded(sd + 29);
  const cx = 130, cy = 130;
  const ring = Array.from({length: 26}, (_, i) => { const a = (i / 26) * TAU, r = 16 + rnd() * 11; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const hole = Array.from({length: 18}, (_, i) => { const a = (i / 18) * TAU, r = 9.5 + rnd() * 4; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const poly = (ps) => ps.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('') + 'Z';
  const nC = 6 + Math.floor(rnd() * 5);
  const cracks = Array.from({length: nC}, (_, i) => {
    let a = (i / nC) * TAU + (rnd() - 0.5) * 0.5, r = 20, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), len = 0;
    const L = 50 + rnd() * 62, pts = [[x, y]];
    for (let s = 0; s < 6; s++) { a += (rnd() - 0.5) * 0.55; const st = L / 6; x += st * Math.cos(a); y += st * Math.sin(a); len += st; pts.push([x, y]); }
    const br = rnd() < 0.5 ? (() => { const [bx, by] = pts[3]; const ba = a + (rnd() < 0.5 ? 0.7 : -0.7); return {x0: bx, y0: by, x1: bx + 26 * Math.cos(ba), y1: by + 26 * Math.sin(ba)}; })() : null;
    return {d: pts.map(([px, py], j) => `${j ? 'L' : 'M'}${f1(px)} ${f1(py)}`).join(''), len, br};
  });
  const u = clamp01(d / 0.1);
  const chips = Array.from({length: 10}, () => ({a: rnd() * TAU, v: 160 + rnd() * 220, r: 1.5 + rnd() * 2.5, dark: rnd() < 0.5}));
  const flash = d < 0.1 ? 1 - d / 0.1 : 0;
  const rim = 0.85 * Math.exp(-d / 0.6) + 0.16 + 0.08 * Math.sin(t * 5.2 + sd);
  const puff = d < 0.9 ? d / 0.9 : 1;
  const smokeOp = d < 0.15 ? d / 0.15 * 0.7 : Math.max(0.36, 0.7 - (d - 0.15) * 0.25) + 0.05 * Math.sin(t * 1.9);
  return (
    <Stage b={b} kind="gunshot">
      <defs>
        <radialGradient id={`${id}-sc`}><stop offset="0" stopColor="#140c06" stopOpacity="0.85" /><stop offset="0.5" stopColor="#2a180a" stopOpacity="0.45" /><stop offset="1" stopColor="#2a180a" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-fl`}><stop offset="0" stopColor="#fffbe8" /><stop offset="0.3" stopColor="#ffd98a" stopOpacity="0.8" /><stop offset="1" stopColor="#ff9a40" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-pf`}><stop offset="0" stopColor="#cfc6b6" stopOpacity="0.6" /><stop offset="1" stopColor="#cfc6b6" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={50} fill={`url(#${id}-sc)`} opacity={Math.min(1, u * 1.5)} />
      {cracks.map((c, i) => (
        <g key={i}>
          <path d={c.d} fill="none" stroke="#16100a" strokeWidth={3} strokeLinecap="round" strokeDasharray={f1(c.len)} strokeDashoffset={f1(c.len * (1 - u))} />
          <path d={c.d} fill="none" stroke="#f3e8cf" strokeWidth={1} strokeLinecap="round" opacity="0.35" transform="translate(1.2 1.2)" strokeDasharray={f1(c.len)} strokeDashoffset={f1(c.len * (1 - u))} />
          {c.br && u >= 1 ? <line x1={f1(c.br.x0)} y1={f1(c.br.y0)} x2={f1(c.br.x1)} y2={f1(c.br.y1)} stroke="#16100a" strokeWidth={1.4} strokeLinecap="round" /> : null}
        </g>
      ))}
      <path d={poly(ring)} fill="#f3e9d2" />
      <path d={poly(ring)} fill="none" stroke="#7a5a30" strokeWidth={1.2} opacity="0.7" />
      <circle cx={cx} cy={cy} r={17} fill="none" stroke={`rgb(255,${130 + 40 * rim | 0},50)`} strokeWidth={3} opacity={Math.min(1, rim)} />
      <path d={poly(hole)} fill="#090705" />
      <circle cx={cx - 2} cy={cy - 2} r={6} fill="#000" />
      {/* the shot itself: spark flash, chips flying, a puff */}
      {flash > 0 ? <circle cx={cx} cy={cy} r={20 + 70 * (1 - flash)} fill={`url(#${id}-fl)`} opacity={flash} /> : null}
      {d < 0.6 ? chips.map((c, i) => {
        const x = cx + Math.cos(c.a) * c.v * d, y = cy + Math.sin(c.a) * c.v * d + 300 * d * d;
        return <rect key={i} x={f1(x)} y={f1(y)} width={f1(c.r * 1.6)} height={f1(c.r)} fill={c.dark ? '#2a1d10' : '#efe2c4'} opacity={1 - d / 0.6} transform={`rotate(${f1(d * 900 + i * 40)} ${f1(x)} ${f1(y)})`} />;
      }) : null}
      {puff < 1 ? <circle cx={cx + 10 * puff} cy={cy - 36 * puff} r={12 + 60 * puff} fill={`url(#${id}-pf)`} opacity={1 - puff} /> : null}
      <Smoke id={`${id}-sm`} x={cx + 3} y={cy - 8} t={t} len={Math.min(120, 30 + d * 160)} seed={sd} op={smokeOp} amp={18} w={3} />
    </Stage>
  );
};

// 7. compass: brass compass with a rose card; the needle swings, overshoots and settles on `bearing`, then trembles
const Compass = ({b, t}) => {
  const l = land(t, b.tIn);
  if (!l) return null;
  const id = uidOf(b), sd = seedOf(b), tI = impactT(b);
  const cx = 190, cy = 196;
  const bearing = b.bearing ?? 200;
  const start = bearing + (sd % 2 ? 140 : -140);
  const d = t - tI;
  const tremble = 1.1 * Math.sin(t * 11.3 + sd) + 0.7 * Math.sin(t * 6.7 + 1) + 0.9 * noise(t * 3.1, sd);
  const swing = d <= 0 ? start : bearing + (start - bearing) * Math.exp(-2.7 * d) * Math.cos(TAU * 1.05 * d);
  const a = swing + tremble;
  const k = lampAt(t).k;
  const glint = 8 * Math.sin(t * 0.8 + sd);
  const pts = Array.from({length: 8}, (_, i) => ({a: i * 45, L: i % 2 ? 72 : 108, w: i % 2 ? 11 : 15}));
  return (
    <Stage b={b} kind="compass">
      <defs>
        <BrassGrad id={`${id}-br`} x1="0.2" y1="0" x2="0.8" y2="1" />
        <radialGradient id={`${id}-card`} cx="0.5" cy="0.42" r="0.62"><stop offset="0" stopColor="#f3e8cc" /><stop offset="0.8" stopColor="#e1d0a8" /><stop offset="1" stopColor="#bda775" /></radialGradient>
        <linearGradient id={`${id}-gl`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fffaf0" stopOpacity="0.5" /><stop offset="0.45" stopColor="#fffaf0" stopOpacity="0" /></linearGradient>
      </defs>
      <SoftShadow id={`${id}-sh`} cx={198} cy={360} rx={168} ry={28} l={l} />
      <g transform={bodyT(l, 190, 360)} opacity={l.o}>
        <circle cx={cx} cy={16} r={14} fill="none" stroke={`url(#${id}-br)`} strokeWidth={6} />
        <rect x={180} y={24} width={20} height={14} rx={4} fill="#a07c3a" />
        <circle cx={cx} cy={cy} r={170} fill={`url(#${id}-br)`} />
        <circle cx={cx} cy={cy} r={161} fill="none" stroke="#ffe7a8" strokeWidth={2.4} opacity={0.5 * k} />
        <circle cx={cx} cy={cy} r={150} fill="#3d2c10" />
        <circle cx={cx} cy={cy} r={147} fill={`url(#${id}-card)`} />
        {Array.from({length: 72}, (_, i) => {
          const q = (i * 5 * Math.PI) / 180, big = i % 6 === 0, r0 = big ? 128 : 135;
          return <line key={i} x1={f1(cx + r0 * Math.sin(q))} y1={f1(cy - r0 * Math.cos(q))} x2={f1(cx + 143 * Math.sin(q))} y2={f1(cy - 143 * Math.cos(q))} stroke={C.ink} strokeWidth={big ? 2.4 : 1} />;
        })}
        <circle cx={cx} cy={cy} r={124} fill="none" stroke={C.ink} strokeWidth={1} opacity="0.6" />
        {['N', 'E', 'S', 'W'].map((s, i) => {
          const q = (i * 90 * Math.PI) / 180, r = 112;
          return <text key={s} x={f1(cx + r * Math.sin(q))} y={f1(cy - r * Math.cos(q) + 9)} textAnchor="middle" fontFamily={serif} fontWeight={700} fontSize={26} fill={i === 0 ? C.red : C.ink}>{s}</text>;
        })}
        {/* the rose: diagonals under the cardinals, each point split light / dark */}
        {[...pts.filter((p) => p.L < 100), ...pts.filter((p) => p.L >= 100)].map((p) => (
          <g key={p.a} transform={`translate(${cx} ${cy}) rotate(${p.a})`}>
            <path d={`M0 0 L0 ${-p.L} L${-p.w} ${-p.w}Z`} fill={C.ink} opacity="0.85" />
            <path d={`M0 0 L0 ${-p.L} L${p.w} ${-p.w}Z`} fill="#b9a57c" />
          </g>
        ))}
        <circle cx={cx} cy={cy} r={26} fill="none" stroke={C.ink} strokeWidth={1} opacity="0.6" />
        {/* the needle */}
        <g transform={`translate(${cx} ${cy}) rotate(${f1(a)})`}>
          <path d="M0 -122 L10 0 L-10 0 Z" fill={C.red} />
          <path d="M0 -122 L10 0 L0 0 Z" fill="#7d1f25" />
          <path d="M0 122 L10 0 L-10 0 Z" fill="#2a2622" />
          <path d="M0 122 L-10 0 L0 0 Z" fill="#4c4640" />
        </g>
        <circle cx={cx} cy={cy} r={10} fill="#c9a052" /><circle cx={cx - 3} cy={cy - 3} r={4} fill="#f6dc98" />
        <g transform={`rotate(${f1(glint)} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy} r={147} fill={`url(#${id}-gl)`} opacity={0.55 * k} />
        </g>
      </g>
    </Stage>
  );
};

// 8. hourglass: wood and glass; it flips on the word (0.4 s) and the sand drains in a falling stream; when the top is
//    empty it flips again
const HG_TOP = 'M62 50 L178 50 C182 120 140 175 126 210 L114 210 C100 175 58 120 62 50 Z';
const HG_BOT = 'M114 210 L126 210 C140 245 182 300 178 370 L62 370 C58 300 100 245 114 210 Z';
const HG_GLASS = 'M62 50 L178 50 C182 120 140 175 126 210 C140 245 182 300 178 370 L62 370 C58 300 100 245 114 210 C100 175 58 120 62 50 Z';
const Hourglass = ({b, t}) => {
  const l = land(t, b.tIn);
  if (!l) return null;
  const id = uidOf(b), tI = impactT(b);
  const D = b.drain ?? 9, FL = 0.4, cyc = FL + D;
  const d = t - tI;
  let rot = 0, u = 1, flipU = -1, lift = 0;
  if (d >= 0) {
    const c = d % cyc;
    if (c < FL) { flipU = c / FL; rot = 180 * backOut(flipU, 0.9); lift = -22 * Math.sin(Math.PI * flipU); u = 1; } else u = (c - FL) / D;
  }
  // during a flip the drained pile turns over, then the full top takes its place
  const top = flipU >= 0 ? 0 : 1 - u, bot = flipU >= 0 ? 1 : u;
  const levelY = 92 + 116 * (1 - top);
  const yb = 366 - 92 * bot, peak = 10 + 10 * Math.min(1, bot * 3);
  const swap = flipU >= 0 ? clamp01((flipU - 0.7) / 0.3) : 0;
  const streaming = flipU < 0 && top > 0.002;
  const k = lampAt(t).k;
  const sand = '#d8b679', sandDk = '#a8854c';
  return (
    <Stage b={b} kind="hourglass">
      <defs>
        <linearGradient id={`${id}-wd`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9784a" /><stop offset="0.4" stopColor="#7a4f2a" /><stop offset="1" stopColor="#3e2512" /></linearGradient>
        <linearGradient id={`${id}-post`} x1="0" x2="1"><stop offset="0" stopColor="#3e2512" /><stop offset="0.4" stopColor="#9a6a3e" /><stop offset="1" stopColor="#3a220f" /></linearGradient>
        <linearGradient id={`${id}-gl`} x1="0" x2="1"><stop offset="0" stopColor="#fff8e8" stopOpacity="0.32" /><stop offset="0.25" stopColor="#fff8e8" stopOpacity="0.05" /><stop offset="0.8" stopColor="#fff8e8" stopOpacity="0.02" /><stop offset="1" stopColor="#fff8e8" stopOpacity="0.2" /></linearGradient>
        <clipPath id={`${id}-ct`}><path d={HG_TOP} /></clipPath>
        <clipPath id={`${id}-cb`}><path d={HG_BOT} /></clipPath>
      </defs>
      <SoftShadow id={`${id}-sh`} cx={126} cy={404} rx={118} ry={18} l={l} />
      <g transform={bodyT(l, 120, 402)} opacity={l.o}>
        <g transform={`translate(0 ${f1(lift)}) rotate(${f1(rot)} 120 210)`}>
          <path d={HG_GLASS} fill="#d8e0e0" opacity="0.08" />
          {/* sand on top */}
          <g clipPath={`url(#${id}-ct)`} opacity={1 - swap}>
            {flipU < 0 && top > 0.002 ? <path d={`M40 ${f1(levelY)} L105 ${f1(levelY)} L120 ${f1(levelY + 10 + 8 * (1 - top))} L135 ${f1(levelY)} L200 ${f1(levelY)} L200 214 L40 214 Z`} fill={sand} /> : null}
          </g>
          {swap > 0 ? <g clipPath={`url(#${id}-ct)`} opacity={swap}><rect x={40} y={92} width={160} height={122} fill={sand} /></g> : null}
          {/* the pile below */}
          <g clipPath={`url(#${id}-cb)`} opacity={1 - swap}>
            {bot > 0.002 ? <path d={`M50 374 L50 ${f1(yb)} C78 ${f1(yb)} 104 ${f1(yb - peak)} 120 ${f1(yb - peak)} C136 ${f1(yb - peak)} 162 ${f1(yb)} 190 ${f1(yb)} L190 374 Z`} fill={sand} /> : null}
            {bot > 0.002 ? <path d={`M50 ${f1(yb + 6)} C80 ${f1(yb + 6)} 104 ${f1(yb - peak + 8)} 120 ${f1(yb - peak + 8)}`} fill="none" stroke={sandDk} strokeWidth={2} opacity="0.5" /> : null}
          </g>
          {/* the falling stream, with grains running down it */}
          {streaming ? <g>
            <line x1={120} y1={206} x2={120} y2={f1(yb - peak)} stroke={sand} strokeWidth={2.6} />
            {Array.from({length: 7}, (_, i) => {
              const len = yb - peak - 206, y = 206 + (((t * 260 + i * len / 7) % len) + len) % len;
              return <circle key={i} cx={120 + (i % 2 ? 1.2 : -1.2)} cy={f1(y)} r={1.6} fill="#f3dca8" />;
            })}
          </g> : null}
          <path d={HG_GLASS} fill={`url(#${id}-gl)`} />
          <path d={HG_GLASS} fill="none" stroke="#f4ead2" strokeWidth={2.2} opacity={0.55 * k} />
          <path d="M70 60 C70 120 100 160 112 190" fill="none" stroke="#fffaf0" strokeWidth={3} opacity={0.35 * k} strokeLinecap="round" />
          {/* posts and plates */}
          {[30, 196].map((x) => (
            <g key={x}>
              <rect x={x} y={44} width={14} height={332} fill={`url(#${id}-post)`} />
              {[60, 210, 360].map((y) => <ellipse key={y} cx={x + 7} cy={y} rx={11} ry={8} fill={`url(#${id}-post)`} />)}
            </g>
          ))}
          <rect x={14} y={18} width={212} height={28} rx={7} fill={`url(#${id}-wd)`} />
          <rect x={14} y={374} width={212} height={28} rx={7} fill={`url(#${id}-wd)`} />
          <path d="M22 22 L218 22" stroke="#e2b27a" strokeWidth={2} opacity={0.45 * k} />
          <path d="M22 378 L218 378" stroke="#e2b27a" strokeWidth={2} opacity={0.45 * k} />
        </g>
      </g>
    </Stage>
  );
};

// 9. fire: flames on a bed of glowing coals; 5 layered tongues flicker orange to deep red, sparks rise, the desk glows
const Fire = ({b, t}) => {
  const l = land(t, b.tIn, 0.25);
  if (!l) return null;
  const id = uidOf(b), sd = seedOf(b), tI = impactT(b);
  const d = t - tI;
  const grow = d <= 0 ? 0.08 * clamp01((t - b.tIn) / 0.3) : Math.min(1, backOut(d / 0.35, 1.3));
  const fl = 0.85 + 0.15 * noise(t * 6, sd);
  const tongues = [{x: 170, w: 78, h: 150}, {x: 214, w: 96, h: 218}, {x: 262, w: 118, h: 282}, {x: 310, w: 96, h: 206}, {x: 352, w: 74, h: 146}];
  const base = 336;
  const T = tongues.map((g, i) => {
    const h = g.h * grow * (0.8 + 0.24 * noise(t * 3.2 + i * 7, sd) + 0.06 * Math.sin(t * 13 + i));
    const dx = 26 * noise(t * 2.1 + i * 3, sd + 1) + 9 * noise(t * 6.3 + i, sd + 2);
    const bend = 10 * noise(t * 2.7 + i * 5, sd + 3);
    return {x: g.x + 4 * noise(t * 1.3 + i, sd), w: g.w * (0.9 + 0.1 * noise(t * 4 + i, sd + 4)), h, dx, bend};
  });
  const rnd = seeded(sd + 41);
  const sparks = Array.from({length: 26}, () => ({x: 180 + rnd() * 170, p: 1.1 + rnd() * 1.1, ph: rnd(), dr: (rnd() - 0.5) * 70, r: 1.4 + rnd() * 1.8}));
  const lumps = Array.from({length: 13}, (_, i) => {
    const x = 150 + i * 18 + (rnd() - 0.5) * 10, y = 340 + Math.abs(i - 6) * 1.5 + (rnd() - 0.5) * 6, r = 16 + rnd() * 12;
    return {pts: Array.from({length: 7}, (_, j) => { const a = (j / 7) * TAU, rr = r * (0.7 + rnd() * 0.4); return `${j ? 'L' : 'M'}${f1(x + rr * Math.cos(a))} ${f1(y + rr * 0.55 * Math.sin(a))}`; }).join('') + 'Z', x, y, r, s: rnd() * 9};
  });
  const glow = (0.35 + 0.65 * grow) * fl * lampAt(t).k;
  return (
    <Stage b={b} kind="fire">
      <defs>
        <radialGradient id={`${id}-gl`}><stop offset="0" stopColor="#ff9a3c" stopOpacity="0.5" /><stop offset="0.4" stopColor="#ff7a2a" stopOpacity="0.2" /><stop offset="1" stopColor="#ff6a20" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-bed`}><stop offset="0" stopColor="#ffb040" stopOpacity="0.9" /><stop offset="0.5" stopColor="#ff6a1a" stopOpacity="0.5" /><stop offset="1" stopColor="#b02a0a" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-o`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#c8380e" /><stop offset="1" stopColor="#7a160a" stopOpacity="0.85" /></linearGradient>
        <linearGradient id={`${id}-m`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff8a1c" /><stop offset="1" stopColor="#e2501a" stopOpacity="0.9" /></linearGradient>
        <linearGradient id={`${id}-y`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffe08a" /><stop offset="1" stopColor="#ffa832" /></linearGradient>
      </defs>
      <ellipse cx={260} cy={300} rx={420} ry={300} fill={`url(#${id}-gl)`} opacity={glow} />
      <ellipse cx={260} cy={356} rx={170} ry={26} fill="#000" opacity={0.45 * l.o} />
      <g transform={bodyT(l, 260, 350)} opacity={l.o}>
        <ellipse cx={260} cy={340} rx={150} ry={34} fill={`url(#${id}-bed)`} opacity={0.6 + 0.4 * glow} />
        {T.map((g, i) => <path key={`o${i}`} d={flamePath(g.x, base, g.w, g.h, g.dx, g.bend)} fill={`url(#${id}-o)`} />)}
        {T.map((g, i) => <path key={`m${i}`} d={flamePath(g.x, base + 2, g.w * 0.76, g.h * 0.78, g.dx * 0.8, g.bend * 0.8)} fill={`url(#${id}-m)`} />)}
        {T.map((g, i) => <path key={`y${i}`} d={flamePath(g.x, base + 4, g.w * 0.5, g.h * 0.5, g.dx * 0.55, g.bend * 0.5)} fill={`url(#${id}-y)`} />)}
        {T.filter((_, i) => i > 0 && i < 4).map((g, i) => <path key={`c${i}`} d={flamePath(g.x, base + 6, g.w * 0.3, g.h * 0.26, g.dx * 0.3)} fill="#fff1c8" opacity="0.9" />)}
        {/* licks that break off the tips and vanish */}
        {d > 0 ? [0, 1, 2].map((i) => {
          const P = 0.7 + i * 0.13, a = ((t + i * 0.31) % P) / P, g = T[1 + i];
          const y = base - g.h * 0.85 - 70 * a, x = g.x + g.dx + 10 * Math.sin(a * 4 + i);
          return <path key={`w${i}`} d={flamePath(x, y, 20 * (1 - a), 34 * (1 - a), 4)} fill="#ff8a24" opacity={(1 - a) * 0.85} />;
        }) : null}
        {/* coals with glowing seams */}
        {lumps.map((m, i) => (
          <g key={`c${i}`}>
            <path d={m.pts} fill="#1b120b" />
            <path d={m.pts} fill="none" stroke="#ff7a24" strokeWidth={2} opacity={f1(50 + 45 * noise(t * 2.2 + m.s, sd)) / 100} />
          </g>
        ))}
        {d > 0 ? sparks.map((s, i) => {
          const a = ((t - tI) / s.p + s.ph) % 1;
          const x = s.x + s.dr * a + 8 * Math.sin(a * 9 + i), y = 300 - 300 * a;
          return <circle key={`s${i}`} cx={f1(x)} cy={f1(y)} r={f1(s.r * (1 - a * 0.6))} fill={a < 0.4 ? '#ffe7a0' : '#ff9a3a'} opacity={f1((1 - a) * 100 * Math.min(1, d * 3)) / 100} />;
        }) : null}
      </g>
    </Stage>
  );
};

// 10. coins: 3-6 gold coins drop one by one onto a stack (the first lands on the word), clink and settle;
//     then a glint sweeps across the stack, over and over
const Coins = ({b, t}) => {
  if (t < b.tIn) return null;
  const id = uidOf(b), sd = seedOf(b), tI = impactT(b);
  const n = Math.max(3, Math.min(6, b.count ?? 5));
  const rnd = seeded(sd + 53);
  const cx = 160, baseY = 196, rx = 90, ry = 28, th = 13;
  const coins = Array.from({length: n}, (_, i) => {
    const t0 = b.tIn + i * 0.18, tl = tI + i * 0.18, dd = t - t0;
    const jx = (rnd() - 0.5) * 12, spin = (rnd() - 0.5) * 10;
    if (dd < 0) return null;
    let y = 0, r = 0;
    if (t < tl) { const q = dd / (tl - t0); y = -300 * (1 - q * q); r = spin * (1 - q); }
    else {
      const a = t - tl;
      if (a < 0.12) y = -12 * Math.sin((Math.PI * a) / 0.12);
      else if (a < 0.2) y = -3.5 * Math.sin((Math.PI * (a - 0.12)) / 0.08);
      r = 5 * Math.exp(-7 * a) * Math.sin(a * 34);
    }
    return {i, x: cx + jx, y: baseY - i * th + y, r, o: Math.min(1, dd / 0.06)};
  }).filter(Boolean);
  const landed = coins.filter((c) => t >= tI + c.i * 0.18).length;
  const k = lampAt(t).k;
  const gp = 1.7, ga = (((t - tI) % gp) + gp) % gp / gp;
  const gx = 20 + ga * 260, gx2 = 20 + ((ga + 0.5) % 1) * 260;          // two bands, always over the stack
  const coinSide = (c) => `M${f1(c.x - rx)} ${f1(c.y)}L${f1(c.x - rx)} ${f1(c.y + th)}A${rx} ${ry} 0 0 0 ${f1(c.x + rx)} ${f1(c.y + th)}L${f1(c.x + rx)} ${f1(c.y)}Z`;
  const star = (x, y) => Array.from({length: 10}, (_, j) => { const a = (j / 10) * TAU - Math.PI / 2, r = j % 2 ? 9 : 23; return `${j ? 'L' : 'M'}${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a) * (ry / rx))}`; }).join('') + 'Z';
  return (
    <Stage b={b} kind="coins">
      <defs>
        <linearGradient id={`${id}-side`} x1="0" x2="1"><stop offset="0" stopColor="#5e420f" /><stop offset="0.35" stopColor="#c99a3c" /><stop offset="0.5" stopColor="#e9c46a" /><stop offset="1" stopColor="#5a3e10" /></linearGradient>
        <radialGradient id={`${id}-face`} cx="0.42" cy="0.35" r="0.7"><stop offset="0" stopColor="#f7dc90" /><stop offset="0.6" stopColor="#d6a944" /><stop offset="1" stopColor="#9a7224" /></radialGradient>
        <linearGradient id={`${id}-gs`} x1="0" x2="1"><stop offset="0" stopColor="#fff6d6" stopOpacity="0" /><stop offset="0.5" stopColor="#fff6d6" stopOpacity="0.8" /><stop offset="1" stopColor="#fff6d6" stopOpacity="0" /></linearGradient>
        {/* a clipPath takes shapes only (no <g>) */}
        <clipPath id={`${id}-clip`}>{coins.map((c) => <React.Fragment key={c.i}><path d={coinSide(c)} transform={`rotate(${f1(c.r)} ${f1(c.x)} ${f1(c.y)})`} /><ellipse cx={f1(c.x)} cy={f1(c.y)} rx={rx} ry={ry} transform={`rotate(${f1(c.r)} ${f1(c.x)} ${f1(c.y)})`} /></React.Fragment>)}</clipPath>
      </defs>
      <ellipse cx={170} cy={baseY + 30} rx={118 + 6 * Math.max(0, 3 - landed)} ry={28} fill="#000" opacity={0.35 + 0.1 * Math.min(landed, 3)} />
      {coins.map((c) => (
        <g key={c.i} transform={`rotate(${f1(c.r)} ${f1(c.x)} ${f1(c.y)})`} opacity={c.o}>
          <path d={coinSide(c)} fill={`url(#${id}-side)`} />
          {Array.from({length: 22}, (_, j) => { const a = Math.PI * (j + 0.5) / 22, x = c.x - rx * Math.cos(a); return <line key={j} x1={f1(x)} y1={f1(c.y + ry * Math.sin(a) + 1)} x2={f1(x)} y2={f1(c.y + th + ry * Math.sin(a) - 1)} stroke="#4a330b" strokeWidth={1} opacity="0.45" />; })}
          <ellipse cx={f1(c.x)} cy={f1(c.y)} rx={rx} ry={ry} fill={`url(#${id}-face)`} />
          <ellipse cx={f1(c.x)} cy={f1(c.y)} rx={rx * 0.8} ry={ry * 0.8} fill="none" stroke="#9a7224" strokeWidth={1.6} />
          <path d={star(c.x, c.y)} fill="#b8892e" opacity="0.8" />
          <path d={`M${f1(c.x - rx + 6)} ${f1(c.y - 4)} A${rx} ${ry} 0 0 1 ${f1(c.x + rx - 6)} ${f1(c.y - 4)}`} fill="none" stroke="#fff3c4" strokeWidth={1.6} opacity={0.55 * k} />
        </g>
      ))}
      <g clipPath={`url(#${id}-clip)`}>
        <rect x={f1(gx)} y={-200} width={60} height={600} fill={`url(#${id}-gs)`} transform={`rotate(22 ${f1(gx + 30)} 200)`} opacity={0.85 * Math.min(1, landed / n + 0.3)} />
        <rect x={f1(gx2)} y={-200} width={26} height={600} fill={`url(#${id}-gs)`} transform={`rotate(22 ${f1(gx2 + 13)} 200)`} opacity={0.5 * Math.min(1, landed / n + 0.3)} />
      </g>
    </Stage>
  );
};

// 6. snow: the effect is ScreenFx; the prop leaves no mark on the desk
const Snow = () => null;

const KINDS = {candle: Candle, clock: Clock, ship: Ship, train: Train, gunshot: Gunshot, snow: Snow, compass: Compass, hourglass: Hourglass, fire: Fire, coins: Coins};
export const Prop = ({b, t}) => { const K = KINDS[b.kind]; return K ? <K b={b} t={t} /> : null; };

// ---- screen space ------------------------------------------------------------------------------------------------
const isProp = (b) => b && (b.type === 'prop' || b.type == null) && b.kind;
const SW = 1920, SH = 1080;

// falling snow over the frame for a `snow` prop: three depth layers, drift and sway, fades in on the word
const SnowFx = ({b, t}) => {
  const tA = b.tIn, tB = b.untilT ?? (b.tIn + (b.for ?? 8));
  if (t < tA || t > tB + 1) return null;
  const al = clamp01((t - tA) / 0.6) * (1 - clamp01((t - tB) / 0.9));
  const rnd = seeded(seedOf(b) + 71);
  const N = Math.max(80, Math.min(150, b.flakes ?? 120));
  const tt = t - tA + 40;                                   // 40 s in: the flakes are spread over the whole frame
  const layers = [[], [], []];
  for (let i = 0; i < N; i++) {
    const q = rnd(), L = q < 0.6 ? 0 : q < 0.88 ? 1 : 2;
    const [r0, r1, v0, v1, op] = [[1.4, 2.4, 42, 66, 0.5], [2.6, 3.8, 86, 124, 0.72], [5, 8, 165, 225, 0.8]][L];
    const r = r0 + rnd() * (r1 - r0), v = v0 + rnd() * (v1 - v0), x0 = rnd() * (SW + 80), y0 = rnd() * (SH + 80);
    const sw = 10 + rnd() * 24, sf = 0.6 + rnd() * 0.9, ph = rnd() * TAU, wind = 14 + L * 10;
    const x = ((x0 + wind * tt + sw * Math.sin(tt * sf + ph)) % (SW + 80) + SW + 80) % (SW + 80) - 40;
    const y = ((y0 + v * tt) % (SH + 80)) - 40;
    layers[L].push(<circle key={i} cx={f1(x)} cy={f1(y)} r={f1(r)} fill="#f4ecdc" opacity={op} />);
  }
  return (
    <>
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, opacity: al}}>{layers[0]}{layers[1]}</svg>
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, opacity: al, filter: 'blur(1.6px)'}}>{layers[2]}</svg>
    </>
  );
};
// the muzzle flash: 3 frames of warm white over the whole frame, fading
const Flash = ({b, t}) => {
  const d = t - impactT(b);
  if (d < 0 || d >= 0.1) return null;
  return <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, #fffaf0 0%, #ffe9c4 60%, #ffd9a0 100%)', opacity: 0.72 * (1 - d / 0.1)}} />;
};
export const ScreenFx = ({items, t}) => {
  const props = (items || []).filter(isProp);
  if (!props.length) return null;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'}}>
      {props.filter((b) => b.kind === 'snow').map((b) => <SnowFx key={b.id ?? 'snow'} b={b} t={t} />)}
      {props.filter((b) => b.kind === 'gunshot').map((b) => <Flash key={b.id ?? 'shot'} b={b} t={t} />)}
    </div>
  );
};
// the camera jolt after a shot: 0.18 s, at most 8 px, decaying; zero otherwise
export const shakeAt = (items, t) => {
  let dx = 0, dy = 0;
  for (const b of items || []) {
    if (!isProp(b) || b.kind !== 'gunshot') continue;
    const d = t - impactT(b);
    if (d < 0 || d >= 0.18) continue;
    const a = 8 * (1 - d / 0.18), s = seedOf(b);
    dx += a * Math.sin(d * 95 + s);
    dy += a * Math.cos(d * 77 + s * 1.3);
  }
  const m = Math.hypot(dx, dy);
  if (m > 8) { dx *= 8 / m; dy *= 8 / m; }
  return {dx, dy};
};
