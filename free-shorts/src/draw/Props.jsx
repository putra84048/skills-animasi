import React from 'react';
import {propAt} from '../lib/scene.js';
import {TrophyShape} from './Stickman.jsx';

const INK = '#0b0b0b';
const FONT = 'Arial Black, Arial, Helvetica, sans-serif';

// Seeded pseudo-random so every render of a shot is identical.
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

// n dent centres (unit circle), on a hex grid, nearest to the centre first
function dentGrid(n) {
  if (!n) return [];
  const step = Math.sqrt(2.6 / (n + 4)), pts = [];
  for (let y = -1; y <= 1; y += step * 0.87) for (let x = -1; x <= 1; x += step) { const xx = x + (Math.round(y / (step * 0.87)) % 2 ? step / 2 : 0); if (xx * xx + y * y < 0.72) pts.push([xx, y]); }
  return pts.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2).slice(0, n);
}

export function Prop({prop, t}) {
  const s = propAt(prop, t);
  if (!s.show) return null;
  const k = prop.kind;
  const tr = `translate(${s.x},${s.y}) rotate(${s.rot}) scale(${s.scale})`;
  const S = prop.size || 1;
  let body = null;
  if (k === 'golfball') {
    const r = 22 * S;
    const dents = prop.dents ? (typeof prop.dents === 'number' ? prop.dents : 14) : 0;
    body = <g>
      <circle r={r} fill="#fdfdfb" stroke={INK} strokeWidth={4} />
      <path d={`M${-r * 0.6},${r * 0.35} A${r},${r} 0 0 0 ${r * 0.75},${r * 0.3}`} stroke="#c9c9c4" strokeWidth={r * 0.25} fill="none" />
      {dentGrid(dents).map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * Math.max(0.06, 0.5 / Math.sqrt(dents + 4))} fill="#a9a9a2" />)}
    </g>;
  } else if (k === 'trophy') {
    body = <TrophyShape D={76 * S} color={prop.color} />;
  } else if (k === 'flag') {
    const h = 300 * S;
    body = <g>
      <line x1={0} y1={0} x2={0} y2={-h} stroke={INK} strokeWidth={8} />
      <line x1={0} y1={0} x2={0} y2={-h} stroke="#f4f4f4" strokeWidth={4} />
      <path d={`M0,${-h} L${110 * S},${-h + 34 * S + Math.sin(t * 6) * 6} L0,${-h + 70 * S} Z`} fill={prop.color || '#e63946'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {prop.text ? <text x={40 * S} y={-h + 42 * S} fontFamily={FONT} fontSize={30 * S} fill="#fff" textAnchor="middle">{prop.text}</text> : null}
      <ellipse cx={0} cy={2} rx={26 * S} ry={7 * S} fill="#1d3b22" />
    </g>;
  } else if (k === 'marker') {
    body = <g>
      <rect x={-38 * S} y={-150 * S} width={76 * S} height={150 * S} rx={6} fill="#f7f3e8" stroke={INK} strokeWidth={5} />
      <text x={0} y={-90 * S} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontSize={34 * S} fill={INK}>{prop.text}</text>
    </g>;
  } else if (k === 'sign') {
    const w = (prop.w || 420) * S, h = (prop.h || 180) * S;
    body = <g>
      {prop.post !== false ? <rect x={-8} y={-h * 0.2} width={16} height={h * 0.2 + (prop.postH ?? 120)} fill="#6b4a2b" stroke={INK} strokeWidth={4} /> : null}
      <rect x={-w / 2} y={-h * 1.2} width={w} height={h} rx={12} fill={prop.color || '#fff7e0'} stroke={INK} strokeWidth={6} />
      <text x={0} y={-h * 0.7} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontSize={prop.fontSize || h * 0.42} fill={prop.textColor || INK}>{prop.text}</text>
    </g>;
  } else if (k === 'text') {
    body = <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontSize={(prop.fontSize || 110) * S} fill={prop.color || '#fff'} stroke={INK} strokeWidth={(prop.fontSize || 110) * S * 0.12} paintOrder="stroke" strokeLinejoin="round">{prop.text}</text>;
  } else if (k === 'tee') {
    body = <path d={`M-14,0 L14,0 L4,8 L2,40 L-2,40 L-4,8 Z`} fill="#f4d35e" stroke={INK} strokeWidth={3} transform="translate(0,-40)" />;
  } else if (k === 'bucket') {
    body = <g><path d={`M-40,-90 L40,-90 L32,0 L-32,0 Z`} fill={prop.color || '#9fb4c7'} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={-42} y={-96} width={84} height={14} rx={5} fill={prop.paint || '#111'} stroke={INK} strokeWidth={4} /></g>;
  } else if (k === 'box') {
    const w = prop.w || 160, h = prop.h || 120;
    body = <g><rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={prop.color || '#c8a46b'} stroke={INK} strokeWidth={5} />{prop.text ? <text x={0} y={-h / 2} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontSize={Math.min(h * 0.45, (w / Math.max(1, String(prop.text).length)) * 1.4)} fill={INK}>{prop.text}</text> : null}</g>;
  } else if (k === 'cow') {
    body = <Cow t={t} stripes={prop.stripes} flies={prop.flies} face={prop.face ?? 1} S={S} />;
  } else if (k === 'flies') {
    const n = prop.count || 8, R = (prop.radius || 120) * S;
    body = <g>{Array.from({length: n}).map((_, i) => {
      const a = t * (3 + rnd(i) * 4) + rnd(i + 9) * 6.28, rr = R * (0.4 + rnd(i + 3) * 0.6);
      const x = Math.cos(a) * rr, y = Math.sin(a * 1.3) * rr * 0.6;
      return <g key={i} transform={`translate(${x},${y})`}><ellipse rx={7} ry={5} fill="#141414" /><ellipse cx={-3} cy={-6} rx={5} ry={3} fill="#cfd8dc" opacity={0.8 + 0.2 * Math.sin(t * 90 + i)} /></g>;
    })}</g>;
  } else if (k === 'pow') {
    const R = 90 * S;
    body = <g>{Array.from({length: 10}).map((_, i) => { const a = (i / 10) * 6.283; return <line key={i} x1={Math.cos(a) * R * 0.45} y1={Math.sin(a) * R * 0.45} x2={Math.cos(a) * R} y2={Math.sin(a) * R} stroke={prop.color || '#ffd166'} strokeWidth={10} strokeLinecap="round" />; })}</g>;
  } else if (k === 'airflow') {
    // streamlines past a ball of radius R. hug=true: the air clings and the wake is thin (dimples);
    // hug=false: the air peels off early and leaves a big swirling wake (smooth ball).
    const R = (prop.r || 150) * S, hug = !!prop.hug, L = 900 * S;
    const lines = [-2.2, -1.5, -1.05, 1.05, 1.5, 2.2];
    const wake = hug ? 0.35 : 1.0;
    body = <g fill="none" strokeLinecap="round">
      {lines.map((k, i) => {
        const y0 = k * R * 0.55, side = Math.sign(k);
        const near = Math.abs(k) < 1.2;
        const peel = near ? (hug ? R * 0.9 : R * 0.15) : R * 0.6;
        const yb = side * (near ? R * 1.08 : Math.abs(y0) + R * 0.4);
        const d = `M${-L},${y0} C${-R * 1.6},${y0} ${-R * 1.2},${yb} 0,${yb} C${peel},${yb} ${R * 1.4},${y0 * (hug ? 0.55 : 1.25)} ${L},${y0 * (hug ? 0.45 : 1.3)}`;
        return <path key={i} d={d} stroke="#ffffff" strokeWidth={10} strokeDasharray="40 30" strokeDashoffset={-t * 260} opacity={0.95} />;
      })}
      {Array.from({length: hug ? 2 : 5}).map((_, i) => {
        const cx = R * (1.4 + i * 0.75), r = R * wake * (0.5 + 0.12 * i), a = t * 200 * (i % 2 ? 1 : -1);
        return <g key={'w' + i} transform={`translate(${cx},${(i % 2 ? 1 : -1) * R * 0.15 * wake}) rotate(${a})`}><path d={`M${r},0 A${r},${r} 0 1 1 ${-r * 0.3},${-r * 0.95}`} stroke="#ff8a65" strokeWidth={9} strokeDasharray="22 18" /></g>;
      })}
    </g>;
  } else if (k === 'trail') {
    // dotted flight trail from `from` to the target prop position, drawn by the renderer
    return null;
  } else if (k === 'rock' || k === 'coin') {
    body = k === 'coin' ? <circle r={30 * S} fill="#f2c230" stroke={INK} strokeWidth={5} /> : <ellipse rx={60 * S} ry={34 * S} cy={-30 * S} fill="#8d8a84" stroke={INK} strokeWidth={5} />;
  } else {
    throw new Error(`Unknown prop kind "${k}"`);
  }
  return <g transform={tr} opacity={prop.opacity ?? 1}>{body}</g>;
}

function Cow({t, stripes, face, S}) {
  const b = '#fbfaf6';
  const legs = [-95, -55, 55, 95];
  return <g transform={`scale(${face * S},${S})`}>
    {legs.map((x, i) => <rect key={i} x={x - 13} y={-120} width={26} height={120} rx={8} fill={b} stroke={INK} strokeWidth={5} />)}
    <path d="M-150,-130 q-30,10 -38,60" stroke={INK} strokeWidth={7} fill="none" />
    <rect x={-150} y={-250} width={300} height={150} rx={60} fill={b} stroke={INK} strokeWidth={6} />
    {stripes ? [-110, -60, -10, 40, 90].map((x, i) => <path key={i} d={`M${x},-246 q12,70 -4,142 l22,0 q16,-72 4,-142 Z`} fill="#141414" />) :
      <g fill="#141414"><ellipse cx={-70} cy={-200} rx={42} ry={28} /><ellipse cx={45} cy={-150} rx={36} ry={24} /></g>}
    <rect x={-150} y={-250} width={300} height={150} rx={60} fill="none" stroke={INK} strokeWidth={6} />
    <g transform={`translate(160,-250) rotate(${Math.sin(t * 2) * 4})`}>
      <rect x={-20} y={-40} width={100} height={110} rx={36} fill={b} stroke={INK} strokeWidth={6} />
      <rect x={20} y={30} width={70} height={46} rx={20} fill="#f4b6c2" stroke={INK} strokeWidth={5} />
      <path d="M0,-40 q-10,-30 -30,-34 M60,-40 q10,-30 30,-34" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  </g>;
}
