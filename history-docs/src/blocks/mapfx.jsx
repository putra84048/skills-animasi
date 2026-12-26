// Map action icons, drawn inside the map sheet's chart SVG (chart pixels): curved arrows, tanks, bombers, bursts,
// warships, missiles, fire on a city and marching troops. Each pops in with a bouncy spring (stiffness 220,
// damping 9, mass 0.6) and then keeps moving (bob, flicker, propeller blur, drifting smoke).
//
// MapActions gets the resolved map block b (b.actions[i]: kind, t, t1, count, bend, side, size) and the chart
// (chart.actions[i]: a = [x, y] start or spot, b = [x, y] end) from tools/mapcut.mjs.
import React from 'react';
import {C} from '../look/casefile.jsx';

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const inOut3 = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const inOutQ = (u) => { u = clamp01(u); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
const inOutS = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
const out3 = (u) => 1 - Math.pow(1 - clamp01(u), 3);
const backOut = (u, c = 1.7) => { u = clamp01(u); return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const deg = (r) => (r * 180) / Math.PI;
const f1 = (v) => (Math.round(v * 10) / 10).toString();

// nation tints by side
export const SIDE_RGB = {aggressor: [168, 44, 40], defender: [58, 108, 168], ally: [64, 138, 84], neutral: [196, 160, 70]};
export const sideColor = (s, a = 1) => (SIDE_RGB[s] ? `rgba(${SIDE_RGB[s].join(',')},${a})` : null);

// the icon pop: an underdamped spring, stiffness 220, damping 9, mass 0.6 (0 -> 1 with a 26 % overshoot)
const SW0 = Math.sqrt(220 / 0.6), SZ = 9 / (2 * Math.sqrt(220 * 0.6)), SWD = SW0 * Math.sqrt(1 - SZ * SZ);
export const pop = (dt) => (dt <= 0 ? 0 : 1 - Math.exp(-SZ * SW0 * dt) * (Math.cos(SWD * dt) + ((SZ * SW0) / SWD) * Math.sin(SWD * dt)));

// quadratic curves: control point offset sideways from the midpoint by `bend` x the length
const ctrlOf = (a, b, bend) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend];
};
const qAt = (a, c, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };
const qTan = (a, c, b, u) => [2 * (1 - u) * (c[0] - a[0]) + 2 * u * (b[0] - c[0]), 2 * (1 - u) * (c[1] - a[1]) + 2 * u * (b[1] - c[1])];
function arcTable(a, c, b, n = 48) {
  const L = [0];
  let p = a;
  for (let i = 1; i <= n; i++) { const q = qAt(a, c, b, i / n); L.push(L[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; }
  return L;
}
const uAtLen = (tab, s) => {
  const n = tab.length - 1;
  if (s <= 0) return 0;
  if (s >= tab[n]) return 1;
  let i = 1; while (tab[i] < s) i++;
  return (i - 1 + (s - tab[i - 1]) / (tab[i] - tab[i - 1] || 1)) / n;
};
// shift a segment sideways (units of a group travel side by side)
const shift = (a, b, off) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * off, ny = dx / L * off;
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]];
};
// side-view icons face their travel and flip when heading left (never upside down)
const facing = (dx, dy, tilt = true) => (dx >= 0 ? {rot: tilt ? deg(Math.atan2(dy, dx)) : 0, sx: 1} : {rot: tilt ? deg(Math.atan2(-dy, -dx)) : 0, sx: -1});
const unitsOf = (act) => Math.max(1, Math.min(6, Math.round(act.count || 1)));
const lateral = (k, n, gap) => (k - (n - 1) / 2) * gap;

const INK = '#1f1c16', HULL = '#4b4838', SMOKE = '#4e463c';
const star = (n, R, r, rot = 0) => {
  let d = '';
  for (let i = 0; i < 2 * n; i++) { const a = rot + (Math.PI * i) / n - Math.PI / 2, rr = i % 2 ? r : R; d += `${i ? 'L' : 'M'}${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)}`; }
  return d + 'Z';
};

// ---- row 43: curved arrow drawn on, head following the tip along the tangent
const Arrow = ({act, pt, t, i}) => {
  const n = unitsOf(act);
  return <g>{Array.from({length: n}, (_, k) => {
    const t0 = act.t + 0.14 * k, dt = t - t0;
    if (dt < 0 || !pt.b) return null;
    const [a, b] = shift(pt.a, pt.b, lateral(k, n, 40));
    const w = act.width ?? 12.5, head = 2.6 * w, color = sideColor(act.side) || C.red;
    const c = ctrlOf(a, b, act.bend ?? 0.22), tab = arcTable(a, c, b), L = tab[tab.length - 1];
    const pr = Math.min(0.985, inOut3(dt / 0.55)), s = pr * L, u = uAtLen(tab, s);
    const tip = qAt(a, c, b, u), tg = qTan(a, c, b, u), ang = deg(Math.atan2(tg[1], tg[0]));
    const line = Math.max(0, s - head * 0.75);
    const d = `M${f1(a[0])} ${f1(a[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(b[0])} ${f1(b[1])}`;
    const idle = dt - 0.55, hs = pop(dt) * (idle > 0 ? 1 + 0.05 * Math.sin(TAU * 1.1 * idle) : 1);
    const ph = idle > 0 ? ((idle / 1.8 + i * 0.23) % 1) : -1;
    const tri = `M0 0L${f1(-head)} ${f1(-head * 0.5)}L${f1(-head * 0.72)} 0L${f1(-head)} ${f1(head * 0.5)}Z`;
    return (
      <g key={k} opacity={0.92}>
        <path d={d} fill="none" stroke="rgba(40,20,5,.28)" strokeWidth={w} strokeLinecap="round" strokeDasharray={`${f1(L)} ${f1(L)}`} strokeDashoffset={f1(L - line)} transform="translate(2 3)" />
        <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${f1(L)} ${f1(L)}`} strokeDashoffset={f1(L - line)} />
        {ph >= 0 && line > 60 ? <path d={d} fill="none" stroke="rgba(255,226,205,.4)" strokeWidth={w * 0.32} strokeLinecap="round" strokeDasharray={`34 ${f1(L * 3)}`} strokeDashoffset={f1(-ph * (line - 34))} /> : null}
        <g transform={`translate(${f1(tip[0] + 2)} ${f1(tip[1] + 3)}) rotate(${f1(ang)}) scale(${hs.toFixed(3)})`}><path d={tri} fill="rgba(40,20,5,.28)" /></g>
        <g transform={`translate(${f1(tip[0])} ${f1(tip[1])}) rotate(${f1(ang)}) scale(${hs.toFixed(3)})`}><path d={tri} fill={color} /></g>
      </g>
    );
  })}</g>;
};

// ---- row 58: tank rolling along a curved route (u 0.25 -> 0.92, in-out quad), 90 px, 5 cream wheels, red dot
const TankBody = ({mark, roll}) => (
  <g>
    <rect x="-44" y="3" width="88" height="17" rx="8.5" fill="#2a261f" />
    {[-32, -16, 0, 16, 32].map((x) => (
      <g key={x} transform={`translate(${x} 11.5) rotate(${f1(roll)})`}>
        <circle r="6.2" fill={C.wax} stroke="#2a261f" strokeWidth="1.4" />
        <path d="M-4.4 0H4.4M0 -4.4V4.4" stroke="#8b7f66" strokeWidth="1.3" />
      </g>
    ))}
    <path d="M-41 4L-36 -8L37 -8L46 4Z" fill={HULL} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    <rect x="12" y="-16.6" width="34" height="4.6" rx="1.5" fill={HULL} stroke={INK} strokeWidth="1" />
    <rect x="-16" y="-20" width="30" height="13" rx="5" fill={HULL} stroke={INK} strokeWidth="1.2" />
    <path d="M-34 -6.2H34" stroke="rgba(255,240,210,.22)" strokeWidth="1.5" />
    <circle cx="-1" cy="-13.5" r="4.4" fill={mark} stroke={C.wax} strokeWidth="1.3" />
  </g>
);
const Tank = ({act, pt, t}) => {
  if (!pt.b) return null;
  const n = unitsOf(act), sc = (act.size ?? 90) / 90, t1 = act.t1 ?? act.t + 2.6;
  const units = Array.from({length: n}, (_, k) => {
    const tk = act.t + 0.14 * k, dt = t - tk;
    if (dt < 0) return null;
    const [a, b] = shift(pt.a, pt.b, lateral(k, n, 46 * sc));
    const c = ctrlOf(a, b, act.bend ?? 0.15), tab = arcTable(a, c, b);
    const u = uAtLen(tab, (0.25 + 0.67 * inOutQ((t - tk) / Math.max(0.3, t1 - tk))) * tab[tab.length - 1]);
    const p = qAt(a, c, b, u), tg = qTan(a, c, b, u), {rot, sx} = facing(tg[0], tg[1]);
    const dist = u * tab[tab.length - 1];
    const bob = 1.5 * Math.sin(TAU * 3.2 * t + k * 1.7), s = pop(dt) * sc;
    return {y: p[1], el: (
      <g key={k}>
        <ellipse cx={f1(p[0] + 3)} cy={f1(p[1] + 20 * s)} rx={f1(48 * s)} ry={f1(7.5 * s)} fill="rgba(40,22,6,.32)" />
        <g transform={`translate(${f1(p[0])} ${f1(p[1] + bob)}) rotate(${f1(rot)}) scale(${(sx * s).toFixed(3)} ${s.toFixed(3)})`}>
          <TankBody mark={sideColor(act.side) || C.red} roll={(dist / 6.2) * 57.3} />
        </g>
      </g>
    )};
  }).filter(Boolean).sort((p, q) => p.y - q.y);
  return <g>{units.map((x) => x.el)}</g>;
};

// ---- row 59: bomber a -> b (top view), 120 px; propeller blur pulses, blurred ground shadow +40/+60 at 28 %
const PlaneShape = ({fill, stroke, mark, t, blur}) => (
  <g>
    <path d="M14 -6L3 -60L-9 -60L-8 -6ZM14 6L3 60L-9 60L-8 6Z" fill={fill} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M-37 -4L-44 -22L-50 -22L-49 -4ZM-37 4L-44 22L-50 22L-49 4Z" fill={fill} stroke={stroke} strokeWidth="1.1" strokeLinejoin="round" />
    <path d="M50 0C46 -5 30 -6.5 10 -6.5L-40 -4.5L-50 -2L-50 2L-40 4.5L10 6.5C30 6.5 46 5 50 0Z" fill={fill} stroke={stroke} strokeWidth="1.2" />
    {[-42, -22, 22, 42].map((y) => <rect key={y} x="1" y={y - 3.5} width="18" height="7" rx="3" fill={fill} stroke={stroke} strokeWidth="1" />)}
    {mark ? [-44, 44].map((y) => <circle key={y} cx="-3" cy={y * 0.86} r="5" fill={mark} stroke={C.wax} strokeWidth="1.2" />) : null}
    {blur ? [-42, -22, 22, 42].map((y, j) => <ellipse key={'p' + y} cx="21" cy={y} rx="2.4" ry="10" fill={`rgba(236,226,206,${(0.28 + 0.3 * (0.5 + 0.5 * Math.sin(TAU * 9 * t + j * 1.3))).toFixed(3)})`} />) : null}
    {stroke ? <path d="M44 -2.2H14" stroke="rgba(255,240,210,.3)" strokeWidth="1.4" /> : null}
  </g>
);
const Plane = ({act, pt, t, uid, shadowOnly}) => {
  if (!pt.b) return null;
  const n = unitsOf(act), D = Math.max(0.4, (act.t1 ?? act.t + 2.4) - act.t), base = act.size ?? 120;
  const ang = deg(Math.atan2(pt.b[1] - pt.a[1], pt.b[0] - pt.a[0]));
  return <g>{Array.from({length: n}, (_, k) => {
    const tk = act.t + 0.25 * k, dt = t - tk, uu = dt / D;
    if (dt < 0 || uu > 1) return null;
    const [a, b] = shift(pt.a, pt.b, k ? (k % 2 ? 1 : -1) * 64 * Math.ceil(k / 2) : 0);
    const u = 0.15 * inOutS(uu) + 0.85 * uu, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + 3 * Math.sin(TAU * 1.2 * t + k * 2);
    const s = pop(dt) * (k ? base * 0.875 : base) / 120, o = clamp01((D - dt) / 0.25) * clamp01(dt / 0.08);
    if (shadowOnly) return (
      <g key={k} opacity={(0.28 * o).toFixed(3)} filter={`url(#${uid}-pshadow)`} transform={`translate(${f1(x + 40)} ${f1(y + 60)}) rotate(${f1(ang)}) scale(${(s * 0.92).toFixed(3)})`}>
        <PlaneShape fill="#1a1208" stroke="none" t={t} />
      </g>
    );
    return (
      <g key={k} opacity={o.toFixed(3)} transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${s.toFixed(3)})`}>
        <PlaneShape fill="#56544a" stroke={INK} mark={sideColor(act.side) || C.red} t={t} blur />
      </g>
    );
  })}</g>;
};

// ---- row 60: burst, a 10-point red star (R60 / r30) over an 8-point amber star and a white core; 3 smoke puffs
// rising 40 px/s; fades 0.5 -> 1.3 s; a scorch and a thin smoke wisp stay
const Burst = ({act, pt, t, i}) => {
  if (!pt.a) return null;
  const n = unitsOf(act), sc = (act.size ?? 120) / 120;
  return <g>{Array.from({length: n}, (_, k) => {
    const tk = act.t + 0.14 * k, dt = t - tk;
    if (dt < 0) return null;
    const ox = k ? Math.sin(k * 2.4 + i) * 46 : 0, oy = k ? Math.cos(k * 1.9 + i) * 30 : 0;
    const s = pop(dt) * sc, o = 1 - clamp01((dt - 0.5) / 0.8), rot = (i * 0.7 + k) + dt * 0.12;
    const puffs = dt < 1.8 ? [-20, 2, 22].map((x, j) => (
      <circle key={j} cx={f1(x * sc)} cy={f1((-8 - j * 6) * sc - 40 * dt)} r={f1((11 + 16 * dt) * sc)} fill={SMOKE} opacity={(0.6 * clamp01(1 - dt / 1.8) * clamp01(dt / 0.12)).toFixed(3)} />
    )) : null;
    const wisp = dt > 0.9 ? [0, 1].map((j) => {
      const ph = ((dt + j * 1.1) % 2.2) / 2.2;
      return <circle key={'w' + j} cx={f1((4 * Math.sin(TAU * ph + j) + 3) * sc)} cy={f1((-10 - 52 * ph) * sc)} r={f1((6 + 10 * ph) * sc)} fill={SMOKE} opacity={(0.3 * (1 - ph) * clamp01((dt - 0.9) / 0.6)).toFixed(3)} />;
    }) : null;
    return (
      <g key={k} transform={`translate(${f1(pt.a[0] + ox)} ${f1(pt.a[1] + oy)})`}>
        <ellipse cx="0" cy={f1(6 * sc)} rx={f1(24 * sc)} ry={f1(9 * sc)} fill="rgba(40,22,8,.38)" opacity={clamp01((dt - 0.3) / 0.4).toFixed(3)} />
        {puffs}{wisp}
        {o > 0 ? (
          <g opacity={o.toFixed(3)} transform={`rotate(${f1(deg(rot))}) scale(${s.toFixed(3)})`}>
            <path d={star(10, 60, 30)} fill="#c8392f" stroke="#7d1f1c" strokeWidth="1.5" strokeLinejoin="round" />
            <path d={star(8, 40, 21, 0.2)} fill="#f2a53a" />
            <circle r="13" fill="#fff4dc" />
          </g>
        ) : null}
      </g>
    );
  })}</g>;
};

// ---- row 61: warship silhouette, bob +-2 px (~1 s), flips with heading, 110 px
const ShipBody = ({mark}) => (
  <g>
    <path d="M-26 -2V-12H20V-2ZM-6 -12V-21H6V-12Z" fill="#3f3c33" stroke={INK} strokeWidth="1.1" />
    <path d="M12 -2L13 -23H19L20 -2ZM-22 -12L-21 -19H-16L-15 -12Z" fill="#3f3c33" stroke={INK} strokeWidth="1" />
    <rect x="12.7" y="-20" width="6.6" height="3" fill={mark} />
    <path d="M0 -21V-34M-6 -30H6" stroke={INK} strokeWidth="1.4" />
    <path d="M26 -8H36V-2H26ZM36 -6.6H49M-44 -8H-34V-2H-44ZM-44 -6.6H-57" stroke={INK} strokeWidth="1.6" fill="#3f3c33" />
    <path d="M-55 -2L50 -4L57 -10L50 9L-50 9Z" fill="#37342c" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M-50 3.5L52 2" stroke="rgba(255,240,210,.25)" strokeWidth="1.3" />
  </g>
);
const Ship = ({act, pt, t}) => {
  const n = unitsOf(act), sc = (act.size ?? 110) / 110;
  return <g>{Array.from({length: n}, (_, k) => {
    const tk = act.t + 0.14 * k, dt = t - tk;
    if (dt < 0) return null;
    const off = lateral(k, n, 40);
    const [a, b] = pt.b ? shift(pt.a, pt.b, off) : [[pt.a[0] + off, pt.a[1] + off * 0.4], null];
    const D = Math.max(0.4, (act.t1 ?? act.t + 2.4) - tk), u = b ? inOutS(dt / D) : 0;
    const x = b ? a[0] + (b[0] - a[0]) * u : a[0], y = b ? a[1] + (b[1] - a[1]) * u : a[1];
    const speed = b && dt < D ? Math.sin(Math.PI * clamp01(dt / D)) : 0;
    const {sx} = b ? facing(b[0] - a[0], b[1] - a[1], false) : {sx: act.facing === 'left' ? -1 : 1};
    const bob = 2 * Math.sin(TAU * t / 1.0 + k), roll = 1.5 * Math.sin(TAU * t / 1.0 + 0.8 + k), s = pop(dt) * sc;
    const rip = (t * 0.6 + k * 0.3) % 1;
    return (
      <g key={k} transform={`translate(${f1(x)} ${f1(y)}) scale(${(sx * s).toFixed(3)} ${s.toFixed(3)})`}>
        <path d="M-52 10L-96 4M-52 10L-96 18" stroke="rgba(250,240,220,.7)" strokeWidth="2.2" strokeLinecap="round" opacity={speed.toFixed(3)} />
        {[0, 1, 2].map((j) => { const p = (rip + j / 3) % 1; return <path key={j} d={`M${f1(-60 + 120 * p)} 11.5h${f1(14 * (1 - p) + 4)}`} stroke="rgba(250,240,220,.55)" strokeWidth="1.8" strokeLinecap="round" opacity={(Math.sin(Math.PI * p)).toFixed(3)} />; })}
        <g transform={`translate(0 ${f1(bob)}) rotate(${f1(roll)})`}><ShipBody mark={sideColor(act.side) || C.red} /></g>
      </g>
    );
  })}</g>;
};

// ---- row 62: missile on an arc (height 35 % of the distance), in-quad, 10 trailing smoke puffs growing and fading
const Missile = ({act, pt, t}) => {
  if (!pt.b) return null;
  const n = unitsOf(act), D = Math.max(0.3, (act.t1 ?? act.t + 1.4) - act.t), sc = (act.size ?? 44) / 36;
  return <g>{Array.from({length: n}, (_, k) => {
    const tk = act.t + 0.14 * k, dt = t - tk;
    if (dt < 0 || dt > D + 0.9) return null;
    const [a, b] = shift(pt.a, pt.b, lateral(k, n, 30));
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.7 * dist];
    const tt = Math.min(dt, D), fade = clamp01(1 - (dt - D) / 0.9);
    const puffs = Array.from({length: 10}, (_, j) => {
      const tj = tt - 0.05 * (j + 1);
      if (tj < 0) return null;
      const q = qAt(a, c, b, Math.pow(clamp01(tj / D), 2)), age = dt - tj;
      return <circle key={j} cx={f1(q[0])} cy={f1(q[1] - 6 * age)} r={f1((4 + 1.6 * (j + 1)) * sc + 5 * Math.max(0, age - 0.5))} fill="#d6cdb9" stroke="rgba(60,48,32,.35)" strokeWidth="1" opacity={(0.8 * (1 - (j + 1) / 11) * fade).toFixed(3)} />;
    });
    let body = null;
    if (dt < D) {
      const u = Math.pow(dt / D, 2), p = qAt(a, c, b, u), tg = qTan(a, c, b, u), s = pop(dt) * sc;
      body = (
        <g transform={`translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(deg(Math.atan2(tg[1], tg[0])))}) scale(${s.toFixed(3)})`}>
          <ellipse cx="-22" cy="0" rx={f1(6 + 2 * Math.sin(TAU * 13 * t))} ry="3.2" fill="#f2a53a" />
          <path d="M-14 -4L-19 -9L-19 9L-14 4Z" fill={INK} />
          <path d="M18 0L10 -4L-15 -4L-15 4L10 4Z" fill={C.wax} stroke={INK} strokeWidth="1.1" />
          <path d="M18 0L10 -4L10 4Z" fill={sideColor(act.side) || C.red} />
        </g>
      );
    }
    return <g key={k}>{puffs}{body}</g>;
  })}</g>;
};

// ---- row 63: fire on a city, two-layer flame, height flicker 8 % + 5 % on two sines, pop 0.3 s, 80 px
const flame = (H, W, sway) => `M0 0C${f1(-W)} 0 ${f1(-W * 0.9)} ${f1(-H * 0.45)} ${f1(-W * 0.36 + sway * 0.4)} ${f1(-H * 0.64)}C${f1(-W * 0.18 + sway * 0.7)} ${f1(-H * 0.76)} ${f1(-W * 0.08 + sway)} ${f1(-H * 0.88)} ${f1(sway)} ${f1(-H)}C${f1(W * 0.3 + sway * 0.6)} ${f1(-H * 0.78)} ${f1(W * 0.95)} ${f1(-H * 0.5)} ${f1(W * 0.85)} ${f1(-H * 0.2)}C${f1(W * 0.8)} -4 ${f1(W * 0.5)} 0 0 0Z`;
const Fire = ({act, pt, t, i}) => {
  if (!pt.a) return null;
  const n = unitsOf(act), sc = (act.size ?? 80) / 80;
  return <g>{Array.from({length: n}, (_, k) => {
    const tk = act.t + 0.14 * k, dt = t - tk;
    if (dt < 0) return null;
    const out = act.t1 != null ? clamp01(1 - (t - act.t1) / 0.5) : 1;   // `untilAt` / `for` puts it out
    if (out <= 0) return null;
    const ph = i * 1.7 + k * 2.3, s = backOut(dt / 0.3) * sc;
    const h = 1 + 0.08 * Math.sin(TAU * 2.3 * t + ph) + 0.05 * Math.sin(TAU * 5.7 * t + ph * 1.9);
    const sway = 4 * Math.sin(TAU * 1.7 * t + ph);
    const ox = k ? Math.sin(k * 2.1 + i) * 40 : 0, oy = k ? Math.cos(k * 1.3 + i) * 24 : 0;
    const wisp = [0, 1].map((j) => {
      const p = ((t * 0.45 + j * 0.5 + ph) % 1);
      return <circle key={j} cx={f1(sway + 6 * Math.sin(TAU * p + j))} cy={f1(-84 * sc - 46 * p)} r={f1((7 + 12 * p) * sc)} fill={SMOKE} opacity={(0.32 * Math.sin(Math.PI * p) * clamp01(dt / 0.6)).toFixed(3)} />;
    });
    return (
      <g key={k} opacity={out.toFixed(3)} transform={`translate(${f1(pt.a[0] + ox)} ${f1(pt.a[1] + 6 + oy)})`}>
        <ellipse cx="0" cy="0" rx={f1(30 * s)} ry={f1(9 * s)} fill="#f08c32" opacity={(0.3 + 0.08 * Math.sin(TAU * 3.1 * t + ph)).toFixed(3)} />
        {wisp}
        <g transform={`scale(${s.toFixed(3)})`}>
          <path d={flame(80 * h, 24, sway)} fill="#d9502e" stroke="#8a2a1c" strokeWidth="1.2" />
          <path d={flame(48 * (2 - h) * 0.98, 13, sway * 0.7)} fill="#f7b844" />
        </g>
      </g>
    );
  })}</g>;
};

// ---- row 64: troops, 3 helmets marching a -> b, each bobbing +-4 px out of phase, 70 px
const Troops = ({act, pt, t}) => {
  if (!pt.b) return null;
  const n = unitsOf(act), sc = (act.size ?? 70) / 70, D = Math.max(0.4, (act.t1 ?? act.t + 3) - act.t);
  return <g>{Array.from({length: n}, (_, k) => {
    const tk = act.t + 0.14 * k, dt = t - tk;
    if (dt < 0) return null;
    const [a, b] = shift(pt.a, pt.b, lateral(k, n, 40 * sc));
    const u = clamp01(dt / D), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
    const {sx} = facing(b[0] - a[0], b[1] - a[1], false), s = pop(dt) * sc;
    const rate = u < 1 ? 2.2 : 0.9, color = HULL, mark = sideColor(act.side) || C.red;
    return (
      <g key={k} transform={`translate(${f1(x)} ${f1(y)}) scale(${(sx * s).toFixed(3)} ${s.toFixed(3)})`}>
        {[-24, 0, 24].map((hx, j) => {
          const bob = 4 * Math.sin(TAU * rate * t + (j * TAU) / 3);
          return (
            <g key={j}>
              <ellipse cx={hx + 1} cy="16" rx="11" ry="3.2" fill="rgba(40,22,6,.3)" />
              <g transform={`translate(${hx} ${f1(bob - 2)})`}>
                <rect x="-6" y="1" width="12" height="13" rx="4" fill="#3f3d30" stroke={INK} strokeWidth="1" />
                <path d="M-11 1A11 10 0 0 1 11 1L13 3L-13 3Z" fill={color} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
                <circle cx="2" cy="-4" r="2.2" fill={mark} />
              </g>
            </g>
          );
        })}
      </g>
    );
  })}</g>;
};

const DRAW = {arrow: Arrow, fire: Fire, troops: Troops, tank: Tank, ship: Ship, burst: Burst, missile: Missile, plane: Plane};
const ORDER = ['arrow', 'fire', 'troops', 'tank', 'ship', 'burst', 'missile', 'plane'];

// every action of a map block, in draw order (ground first, plane shadows, then planes over everything)
export const MapActions = ({b, chart, t, uid}) => {
  const acts = (b.actions || []).map((act, i) => ({act, pt: (chart.actions || [])[i], i})).filter((x) => x.pt && x.act.t != null && DRAW[x.act.kind]);
  if (!acts.length) return null;
  const by = (kind) => acts.filter((x) => x.act.kind === kind);
  return (
    <g>
      <defs><filter id={`${uid}-pshadow`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" /></filter></defs>
      {ORDER.filter((k) => k !== 'plane').flatMap((kind) => by(kind).map(({act, pt, i}) => { const D = DRAW[kind]; return <D key={i} act={act} pt={pt} t={t} i={i} uid={uid} />; }))}
      {by('plane').map(({act, pt, i}) => <Plane key={'s' + i} act={act} pt={pt} t={t} uid={uid} shadowOnly />)}
      {by('plane').map(({act, pt, i}) => <Plane key={i} act={act} pt={pt} t={t} uid={uid} />)}
    </g>
  );
};
