import React from 'react';

const INK = '#0b0b0b';
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

// Scene presets: colours and default scenery. A shot's scene can add `items` or override any field.
export const PRESETS = {
  golf: {sky: ['#7cc6f2', '#d7f0fb'], ground: '#5cb85c', ground2: '#4fa64f', stripes: true, horizon: '#3f8f46',
    items: [{kind: 'sun', x: 860, y: 380}, {kind: 'cloud', x: 200, y: 420}, {kind: 'cloud', x: 1500, y: 300}, {kind: 'hill', x: -200, w: 1400, h: 260, color: '#73c26b'}, {kind: 'hill', x: 1300, w: 1800, h: 330, color: '#6bb963'}, {kind: 'tree', x: -120}, {kind: 'tree', x: 1180, s: 1.2}, {kind: 'tree', x: 2400, s: 0.9}]},
  farm: {sky: ['#8fd3f4', '#f1f8e9'], ground: '#9ccc65', ground2: '#8bc34a', stripes: false, horizon: '#7cb342',
    items: [{kind: 'sun', x: 220, y: 360}, {kind: 'cloud', x: 760, y: 330}, {kind: 'hill', x: -300, w: 1600, h: 220, color: '#aed581'}, {kind: 'barn', x: 900, w: 360, h: 300}, {kind: 'fence', x0: -400, x1: 3000}]},
  city: {sky: ['#90a4ae', '#eceff1'], ground: '#9e9e9e', ground2: '#8f8f8f', stripes: false, horizon: '#757575',
    items: [{kind: 'building', x: -100, w: 300, h: 700, color: '#b0bec5'}, {kind: 'building', x: 260, w: 260, h: 520, color: '#cfd8dc'}, {kind: 'building', x: 600, w: 340, h: 860, color: '#b0bec5'}, {kind: 'building', x: 1000, w: 300, h: 600, color: '#cfd8dc'}]},
  lab: {sky: ['#e8eef3', '#f7f9fb'], ground: '#cfd8dc', ground2: '#c5cfd4', stripes: false, horizon: '#b0bec5', indoor: true,
    items: [{kind: 'table', x: 760, w: 380}]},
  stage: {sky: ['#1b1b22', '#2e2e3a'], ground: '#3b2f2f', ground2: '#352a2a', stripes: false, horizon: '#2a2020', indoor: true,
    items: [{kind: 'spot', x: 540}]},
};

export function resolveScene(scene = {}) {
  const base = PRESETS[scene.preset || 'golf'] || PRESETS.golf;
  return {...base, ...scene, items: [...(scene.replaceItems ? [] : base.items), ...(scene.items || [])]};
}

export function Sky({scene, uid = 'x'}) {
  const s = resolveScene(scene);
  return <>
    <defs>
      <linearGradient id={"sky-" + uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.sky[0]} /><stop offset="1" stopColor={s.sky[1]} /></linearGradient>
      <radialGradient id={"vig-" + uid} cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.28" /></radialGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill={`url(#sky-${uid})`} />
  </>;
}

export function World({scene, t, groundY}) {
  const s = resolveScene(scene);
  const items = s.items.slice().sort((a, b) => (a.z || 0) - (b.z || 0));
  const g = groundY;
  return <g>
    {items.filter((i) => i.kind !== 'table').map((it, idx) => <Item key={idx} it={it} t={t} g={g} />)}
    <rect x={-6000} y={g - 8} width={14000} height={2400} fill={s.ground} />
    {s.stripes ? Array.from({length: 40}).map((_, i) => <rect key={i} x={-6000 + i * 350} y={g - 8} width={175} height={2400} fill={s.ground2} />) : null}
    <rect x={-6000} y={g - 14} width={14000} height={10} fill={s.horizon} />
    {items.filter((i) => i.kind === 'table').map((it, idx) => <Item key={'t' + idx} it={it} t={t} g={g} />)}
  </g>;
}

function Item({it, t, g}) {
  const k = it.kind, s = it.s || 1;
  if (k === 'sun') return <g><circle cx={it.x} cy={it.y} r={110 * s} fill="#fff3b0" opacity={0.45} /><circle cx={it.x} cy={it.y} r={78 * s} fill="#ffe066" stroke={INK} strokeWidth={5} /></g>;
  if (k === 'cloud') { const x = it.x + t * (it.speed ?? 12); return <g transform={`translate(${x},${it.y}) scale(${s})`} fill="#fff" stroke={INK} strokeWidth={5}><ellipse cx={0} cy={0} rx={120} ry={46} /><ellipse cx={-50} cy={-30} rx={60} ry={50} /><ellipse cx={40} cy={-40} rx={70} ry={58} /><ellipse cx={0} cy={0} rx={118} ry={44} stroke="none" /></g>; }
  if (k === 'hill') return <ellipse cx={it.x + it.w / 2} cy={g} rx={it.w / 2} ry={it.h} fill={it.color || '#73c26b'} stroke={INK} strokeWidth={5} />;
  if (k === 'tree') { const h = 330 * s; return <g transform={`translate(${it.x},${g})`}><rect x={-18 * s} y={-h * 0.55} width={36 * s} height={h * 0.55} fill="#7b5233" stroke={INK} strokeWidth={5} /><circle cx={0} cy={-h * 0.7} r={110 * s} fill="#3e8e41" stroke={INK} strokeWidth={5} /><circle cx={-60 * s} cy={-h * 0.55} r={70 * s} fill="#3e8e41" stroke={INK} strokeWidth={5} /><circle cx={65 * s} cy={-h * 0.58} r={75 * s} fill="#3e8e41" stroke={INK} strokeWidth={5} /><circle cx={0} cy={-h * 0.62} r={95 * s} fill="#3e8e41" /></g>; }
  if (k === 'building') return <g><rect x={it.x} y={g - it.h} width={it.w} height={it.h} fill={it.color || '#b0bec5'} stroke={INK} strokeWidth={5} />{Array.from({length: Math.floor(it.h / 110)}).map((_, r) => Array.from({length: Math.floor(it.w / 90)}).map((__, c) => <rect key={r + '-' + c} x={it.x + 25 + c * 90} y={g - it.h + 30 + r * 110} width={50} height={64} fill={rnd(r * 7 + c + it.x) > 0.6 ? '#ffe39a' : '#5f7480'} stroke={INK} strokeWidth={3} />))}</g>;
  if (k === 'clubhouse') { const w = it.w || 420, h = it.h || 240; return <g transform={`translate(${it.x},${g})`}><rect x={0} y={-h} width={w} height={h} fill="#f1e3c6" stroke={INK} strokeWidth={5} /><path d={`M-30,${-h} L${w / 2},${-h - 140} L${w + 30},${-h} Z`} fill="#b5523b" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={w / 2 - 40} y={-120} width={80} height={120} fill="#7b5233" stroke={INK} strokeWidth={4} /></g>; }
  if (k === 'barn') { const w = it.w || 360, h = it.h || 300; return <g transform={`translate(${it.x},${g})`}><rect x={0} y={-h} width={w} height={h} fill="#c0392b" stroke={INK} strokeWidth={5} /><path d={`M-25,${-h} L${w / 2},${-h - 150} L${w + 25},${-h} Z`} fill="#8e2b20" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={w / 2 - 70} y={-170} width={140} height={170} fill="#f5f0e6" stroke={INK} strokeWidth={5} /><path d={`M${w / 2 - 70},-170 L${w / 2 + 70},0 M${w / 2 + 70},-170 L${w / 2 - 70},0`} stroke={INK} strokeWidth={5} /></g>; }
  if (k === 'fence') { const n = Math.floor((it.x1 - it.x0) / 160); return <g>{Array.from({length: n}).map((_, i) => <rect key={i} x={it.x0 + i * 160} y={g - 150} width={22} height={150} fill="#d7b98e" stroke={INK} strokeWidth={4} />)}<rect x={it.x0} y={g - 130} width={it.x1 - it.x0} height={18} fill="#d7b98e" stroke={INK} strokeWidth={4} /><rect x={it.x0} y={g - 75} width={it.x1 - it.x0} height={18} fill="#d7b98e" stroke={INK} strokeWidth={4} /></g>; }
  if (k === 'bunker') return <ellipse cx={it.x} cy={g + 40} rx={it.w || 220} ry={40} fill="#f2dfa7" stroke={INK} strokeWidth={4} />;
  if (k === 'table') { const w = it.w || 360; return <g transform={`translate(${it.x},${g})`}><rect x={-w / 2} y={-210} width={w} height={26} fill="#a1887f" stroke={INK} strokeWidth={5} /><rect x={-w / 2 + 20} y={-184} width={20} height={184} fill="#8d6e63" stroke={INK} strokeWidth={4} /><rect x={w / 2 - 40} y={-184} width={20} height={184} fill="#8d6e63" stroke={INK} strokeWidth={4} /></g>; }
  if (k === 'spot') return <path d={`M${it.x - 60},0 L${it.x + 60},0 L${it.x + 420},${g} L${it.x - 420},${g} Z`} fill="#fff8d6" opacity={0.18} />;
  if (k === 'rails') return <g>{Array.from({length: 60}).map((_, i) => <rect key={i} x={-2000 + i * 110} y={g + 20} width={30} height={60} fill="#7b5233" />)}<rect x={-2000} y={g + 26} width={8000} height={10} fill="#555" /><rect x={-2000} y={g + 62} width={8000} height={10} fill="#555" /></g>;
  return null;
}

export const Vignette = ({uid = 'x'}) => <rect x={0} y={0} width={1080} height={1920} fill={`url(#vig-${uid})`} />;
