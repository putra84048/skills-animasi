// Crackpot Club worlds, drawn in code as 2.5D layered sets (parallax by depth k: 0 = far sky, 1 = the floor the
// characters stand on, >1 = foreground). Colour targets from STYLE_BIBLE: deep cobalt sky #0753d4 -> horizon #6aa6ee,
// one strong hue per set, warm light, blue/violet shadows, night = saturated cobalt (never grey).
// Each set: {floorY, light, cam (a good default), layers(sc, t) -> [{k, el, front}]}. sc = the shot's scene params.
import React from 'react';
import {INK} from './face.js';

export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// a scene value can be a number or keys [[t, v], ...] eased between keys
export function keyed(v, t, d = 0) {
  if (v == null) return d;
  if (!Array.isArray(v)) return v;
  if (t <= v[0][0]) return v[0][1];
  for (let i = 1; i < v.length; i++) {
    if (t <= v[i][0]) { const [t0, a] = v[i - 1], [t1, b] = v[i]; const x = (t - t0) / (t1 - t0 || 1); return a + (b - a) * x * x * (3 - 2 * x); }
  }
  return v[v.length - 1][1];
}
const SKY = {day: ['#0753d4', '#3d86ea', '#6aa6ee'], dusk: ['#2a2fa8', '#c2559e', '#ffb36b'], night: ['#061a6e', '#0d2f9e', '#2a56c8'], storm: ['#0a1a5e', '#1b2f86', '#3a4f9e']};
const sw = (w) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round'});

function Sky({mode = 'day', x0 = -3000, x1 = 5000, y0 = -3000, y1 = 2600, uid, t = 0, clouds = true}) {
  const c = SKY[mode] || SKY.day;
  const id = `sky-${uid}`;
  const night = mode === 'night' || mode === 'storm';
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="0.6" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient></defs>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={`url(#${id})`} />
      {night ? Array.from({length: 60}, (_, i) => <circle key={i} cx={x0 + rnd(i) * (x1 - x0)} cy={y0 + rnd(i + 99) * (y1 - y0) * 0.5} r={2 + rnd(i + 7) * 3} fill="#cfe0ff" opacity={mode === 'storm' ? 0.15 : 0.7} />) : null}
      {clouds ? Array.from({length: 9}, (_, i) => {
        const cx = x0 + ((rnd(i + 3) * (x1 - x0) + t * 14 * (1 + rnd(i))) % (x1 - x0)), cy = y0 + 600 + rnd(i + 11) * (y1 - y0) * 0.45, s = 0.7 + rnd(i + 5) * 0.9;
        const col = mode === 'storm' ? '#27357a' : night ? '#22398f' : '#ffffff';
        return <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`} opacity={mode === 'storm' ? 0.95 : night ? 0.6 : 0.92}>
          <ellipse cx={0} cy={0} rx={170} ry={58} fill={col} /><ellipse cx={-70} cy={-36} rx={80} ry={62} fill={col} /><ellipse cx={50} cy={-52} rx={96} ry={80} fill={col} />
          {mode === 'day' ? <ellipse cx={10} cy={34} rx={160} ry={22} fill="#d2e2fb" /> : null}
        </g>;
      }) : null}
    </g>
  );
}

// a block of city: deterministic boxes with window grids
function City({x0, x1, base, hMin, hMax, seed, col, win, lit = 0, n = 14}) {
  const out = [];
  let x = x0;
  for (let i = 0; x < x1; i++) {
    const w = 110 + rnd(seed + i) * 170, h = hMin + rnd(seed + i * 3) * (hMax - hMin);
    out.push(<rect key={'b' + i} x={x} y={base - h} width={w - 14} height={h + 600} fill={col[i % col.length]} />);
    for (let r = 0; r < Math.floor(h / 60); r++) for (let c = 0; c < Math.floor((w - 40) / 40); c++) {
      const on = rnd(seed * 7 + i * 31 + r * 5 + c) < lit;
      out.push(<rect key={`w${i}-${r}-${c}`} x={x + 14 + c * 40} y={base - h + 22 + r * 60} width={22} height={30} fill={on ? '#ffd76a' : win} opacity={on ? 0.95 : 0.55} />);
    }
    x += w;
    if (out.length > n * 60) break;
  }
  return <g>{out}</g>;
}

// ---------------------------------------------------------------- props a set or a story can place
export function GiantBall({x, y, r, swing = 0, label = '660 T', dark = false}) {
  // hangs from cables at (x, y - r - 700); swing in degrees about the top
  const top = y - r - 700;
  const body = dark ? '#3b4256' : '#c7ccd6', ring = dark ? '#262b3a' : '#9aa1b0', hi = dark ? '#6a7390' : '#eef1f6';
  return (
    <g transform={`rotate(${swing} ${x} ${top})`}>
      {[-0.55, -0.2, 0.2, 0.55].map((u, i) => <line key={i} x1={x + u * r * 0.9} y1={top - 2000} x2={x + u * r * 0.7} y2={y - r * 0.8} stroke="#59606f" strokeWidth={14} />)}
      <circle cx={x} cy={y} r={r} fill={body} {...sw(10)} />
      {Array.from({length: 9}, (_, i) => { const v = -0.85 + i * 0.2; const hw = Math.sqrt(1 - v * v) * r; return <path key={i} d={`M${x - hw} ${y + v * r} Q${x} ${y + v * r + r * 0.09} ${x + hw} ${y + v * r}`} fill="none" stroke={ring} strokeWidth={6} />; })}
      <ellipse cx={x - r * 0.38} cy={y - r * 0.45} rx={r * 0.28} ry={r * 0.16} fill={hi} opacity={0.8} transform={`rotate(-28 ${x - r * 0.38} ${y - r * 0.45})`} />
      <path d={`M${x - r * 0.985} ${y - r * 0.12} Q${x} ${y + r * 0.02} ${x + r * 0.985} ${y - r * 0.12} L${x + r * 0.97} ${y + r * 0.2} Q${x} ${y + r * 0.34} ${x - r * 0.97} ${y + r * 0.2} Z`} fill="#e7b62c" {...sw(8)} />
      <text x={x} y={y + r * 0.17} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={r * 0.26} fill="#3a2a08" opacity={0.85}>{label}</text>
      <ellipse cx={x} cy={y + r * 0.93} rx={r * 0.32} ry={r * 0.1} fill="#30343f" {...sw(6)} />
    </g>
  );
}

export function Chandelier({x, y, swing = 0, drop = 260, s = 1}) {
  return (
    <g transform={`rotate(${swing} ${x} ${y}) translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={-1200} x2={0} y2={drop} stroke="#d9b54a" strokeWidth={6} />
      <path d={`M-120 ${drop} Q0 ${drop + 120} 120 ${drop} Z`} fill="#f2cf5b" {...sw(5)} />
      {[-110, -55, 0, 55, 110].map((u, i) => <g key={i}><line x1={u} y1={drop + 10} x2={u * 1.1} y2={drop + 70} stroke="#f7e7a8" strokeWidth={4} /><circle cx={u * 1.1} cy={drop + 80} r={14} fill="#fff6c8" stroke="#f2cf5b" strokeWidth={4} /></g>)}
      <circle cx={0} cy={drop + 40} r={60} fill="#fff3b0" opacity={0.35} />
    </g>
  );
}

export function Table({x, y, s = 1, cloth = '#fbfaf5', glass = true, cup = false, ripple = 0}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={10} rx={150} ry={30} fill="#1a1440" opacity={0.25} />
      <rect x={-12} y={-130} width={24} height={130} fill="#c9a24a" {...sw(5)} />
      <path d={`M-160 -150 Q0 -190 160 -150 L150 -70 Q0 -40 -150 -70 Z`} fill={cloth} {...sw(6)} />
      <ellipse cx={0} cy={-152} rx={160} ry={32} fill={cloth} {...sw(6)} />
      {glass ? <g><path d="M40 -230 L80 -230 L66 -190 L54 -190 Z" fill="#cfe8ff" {...sw(4)} /><line x1={60} y1={-190} x2={60} y2={-162} {...sw(4)} /><path d="M44 -220 L76 -220 L68 -198 L52 -198 Z" fill="#c2185b" /></g> : null}
      {cup ? <g><ellipse cx={-40} cy={-160} rx={40} ry={9} fill="#f4efe6" {...sw(4)} /><path d="M-66 -205 L-14 -205 L-20 -165 L-60 -165 Z" fill="#fbf8f2" {...sw(5)} /><ellipse cx={-40} cy={-205} rx={26} ry={6} fill="#6b3d1f" /><ellipse cx={-40} cy={-205} rx={10 + ripple * 14} ry={(10 + ripple * 14) * 0.25} fill="none" stroke="#9a6a40" strokeWidth={2} opacity={ripple ? 0.9 : 0} /></g> : null}
    </g>
  );
}

// font size so a line of Arial Black caps fits a width (average cap is about 0.78 em wide)
export const fit = (text, width, max) => Math.min(max, Math.floor(width / (0.78 * Math.max(1, String(text).length))));

export function RoadSign({x, y, text = 'TYPHOON ZONE', s = 1, sub}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-150} y={-560} width={16} height={560} fill="#7a7f8c" {...sw(5)} /><rect x={134} y={-560} width={16} height={560} fill="#7a7f8c" {...sw(5)} />
      <rect x={-230} y={-700} width={460} height={260} rx={14} fill="#f7d417" {...sw(10)} />
      <rect x={-212} y={-682} width={424} height={224} rx={8} fill="none" stroke={INK} strokeWidth={5} />
      <text x={0} y={sub ? -585 : -555} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={fit(text, 380, 68)} fill={INK}>{text}</text>
      {sub ? <text x={0} y={-505} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={fit(sub, 380, 60)} fill="#c2201a">{sub}</text> : null}
    </g>
  );
}

function Plant({x, y, s = 1}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-45 0 L45 0 L35 -80 L-35 -80 Z" fill="#c8693a" {...sw(5)} />
    {[[-30, -150, 60], [25, -170, 64], [0, -215, 58], [-45, -205, 44], [45, -220, 40]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? '#3fae4a' : '#2f9a3e'} {...sw(5)} />)}
  </g>;
}
function Tree({x, y, s = 1, pine = false}) {
  if (pine) return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-14} y={-60} width={28} height={60} fill="#7a4a26" /><path d="M0 -420 L110 -60 L-110 -60 Z" fill="#1f8a4c" /><path d="M0 -420 L110 -60 L0 -60 Z" fill="#17703c" /></g>;
  return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-22} y={-260} width={44} height={260} fill="#7a4a26" {...sw(6)} />
    {[[-90, -330, 110], [80, -350, 120], [0, -450, 130]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={i === 2 ? '#3cbf4a' : '#2ea63c'} {...sw(6)} />)}</g>;
}

// Towers: hero = warm teal glass grid with a stepped top; rival = dark violet with magenta edges and a glass dome
function HeroTower({x, base, top, w, night, lean = 0, cutaway = false, ballSwing = 0}) {
  const rows = Math.floor((base - top) / 70), cols = 6;
  return (
    <g transform={`rotate(${lean} ${x} ${base})`}>
      <rect x={x - w / 2} y={top} width={w} height={base - top} fill={night ? '#143a7a' : '#2bb3c4'} {...sw(10)} />
      <rect x={x - w / 2} y={top} width={w * 0.3} height={base - top} fill={night ? '#0e2c63' : '#1f93a8'} />
      {Array.from({length: rows}, (_, r) => Array.from({length: cols}, (_, c) => <rect key={r + '-' + c} x={x - w / 2 + 18 + c * ((w - 30) / cols)} y={top + 30 + r * 70} width={(w - 30) / cols - 14} height={40} fill={night ? (rnd(r * 9 + c) < 0.55 ? '#ffd76a' : '#24508f') : (r % 2 ? '#bdf0f5' : '#e9fbff')} opacity={0.9} />))}
      {[0, 1, 2].map((i) => <rect key={i} x={x - w / 2 + 20 + i * 18} y={top - 70 - i * 70} width={w - 40 - i * 36} height={72} fill={night ? '#1d4a92' : '#3fc6d4'} {...sw(8)} />)}
      <rect x={x - w * 0.28} y={top - 120} width={w * 0.56} height={110} fill={night ? '#ffd76a' : '#fdf1c4'} opacity={0.95} {...sw(6)} />
      <circle cx={x} cy={top - 65} r={42} fill="#9aa1b0" {...sw(5)} />
      <line x1={x} y1={top - 210} x2={x} y2={top - 470} {...sw(10)} /><circle cx={x} cy={top - 480} r={10} fill="#ff3b3b" />
      {cutaway ? <TowerCutaway x={x} top={top} w={w} swing={ballSwing} night={night} /> : null}
    </g>
  );
}
function RivalTower({x, base, top, w, night, lean = 0}) {
  const rows = Math.floor((base - top) / 70);
  return (
    <g transform={`rotate(${lean} ${x} ${base})`}>
      <rect x={x - w / 2} y={top} width={w} height={base - top} fill={night ? '#2a1160' : '#4a1f8f'} {...sw(10)} />
      <rect x={x + w * 0.2} y={top} width={w * 0.3} height={base - top} fill={night ? '#1d0b45' : '#371570'} />
      {Array.from({length: rows}, (_, r) => [0, 1, 2, 3].map((c) => <rect key={r + '-' + c} x={x - w / 2 + 24 + c * ((w - 40) / 4)} y={top + 30 + r * 70} width={(w - 40) / 4 - 20} height={36} fill={night && rnd(r * 5 + c + 40) < 0.5 ? '#ff7ad9' : '#7d5bd0'} opacity={0.85} />))}
      <line x1={x - w / 2} y1={top} x2={x - w / 2} y2={base} stroke="#ff3fb4" strokeWidth={8} /><line x1={x + w / 2} y1={top} x2={x + w / 2} y2={base} stroke="#ff3fb4" strokeWidth={8} />
      <rect x={x - w / 2 - 20} y={top - 40} width={w + 40} height={50} fill="#ff3fb4" {...sw(8)} />
      <path d={`M${x - w / 2 - 10} ${top - 40} Q${x} ${top - w * 1.15} ${x + w / 2 + 10} ${top - 40} Z`} fill={night ? '#c8a8ff' : '#d9c6ff'} opacity={0.9} {...sw(8)} />
      {[-0.3, 0, 0.3].map((u, i) => <path key={i} d={`M${x + u * w} ${top - 40} Q${x + u * w * 0.6} ${top - w * 0.7} ${x} ${top - w * 0.72}`} fill="none" stroke="#7a4fd0" strokeWidth={5} />)}
      <line x1={x} y1={top - w * 0.72} x2={x} y2={top - w * 1.2} {...sw(8)} />
    </g>
  );
}

function Rain({t, amount = 1, uid}) {   // screen-space overlay (k = 0)
  const n = Math.round(140 * amount);
  return <g opacity={0.75}>{Array.from({length: n}, (_, i) => {
    const x = (rnd(i) * 1400 + t * 300) % 1400 - 160, y = ((rnd(i + 50) * 2200 + t * 2400 * (0.8 + rnd(i + 9) * 0.4)) % 2200) - 140;
    return <line key={i} x1={x} y1={y} x2={x - 26} y2={y + 110} stroke="#cfe0ff" strokeWidth={3} strokeLinecap="round" />;
  })}</g>;
}

// ---------------------------------------------------------------- the sets
export const SETS = {
  // the hero tower's top floors: the giant ball hangs in an atrium of balconies
  atrium: {
    floorY: 1500, light: 'day', cam: {x: 1080, y: 1150, zoom: 1},
    layers: (sc, t, uid) => {
      const lean = keyed(sc.lean, t), sw0 = keyed(sc.swing, t), night = sc.mode === 'night' || sc.mode === 'storm';
      return [
        {k: 0.3, el: <g><Sky mode={sc.mode || 'day'} uid={uid} t={t} x0={-1500} x1={3800} y0={-1500} y1={2000} />
          <g transform={`rotate(${lean * 0.3} 1080 2000)`}><City x0={-1500} x1={3800} base={1500} hMin={150} hMax={600} seed={3} col={night ? ['#13306e', '#1a3a82'] : ['#7fb0e8', '#93c0f0', '#6ea2e0']} win={night ? '#24508f' : '#d9ecff'} lit={night ? 0.4 : 0} /></g></g>},
        {k: 0.65, el: <g>
          <path fillRule="evenodd" d={`M-1400 -1600 H3600 V2200 H-1400 Z ${Array.from({length: 9}, (_, i) => `M${-1100 + i * 520} 820 h420 v560 h-420 Z`).join(' ')}`} fill={night ? '#3a3f8f' : '#f3e2bd'} />
          {Array.from({length: 9}, (_, i) => <g key={i}><rect x={-1100 + i * 520} y={820} width={420} height={560} fill="none" {...sw(10)} /><line x1={-890 + i * 520} y1={820} x2={-890 + i * 520} y2={1380} {...sw(6)} /><line x1={-1100 + i * 520} y1={1100} x2={-680 + i * 520} y2={1100} {...sw(5)} />
            <rect x={-1170 + i * 520} y={760} width={50} height={640} fill={night ? '#2f3480' : '#e6cf9c'} {...sw(5)} /><rect x={-1185 + i * 520} y={740} width={80} height={36} fill={night ? '#2f3480' : '#d9bd82'} {...sw(5)} /></g>)}
          {Array.from({length: 9}, (_, i) => <path key={'lamp' + i} d={`M${-890 + i * 520} 600 v90 m-40 0 h80 l-20 40 h-40 Z`} fill="#ffd76a" {...sw(5)} />)}
          <rect x={-1400} y={1380} width={5000} height={60} fill={night ? '#2b2f73' : '#d9c495'} />
        </g>},
        {k: 0.85, el: <g>{[220, 470, 700].map((y, i) => <g key={i}>
          <path d={`M-1400 ${y} Q1080 ${y + 140} 3600 ${y} V${y + 70} Q1080 ${y + 210} -1400 ${y + 70} Z`} fill={night ? '#272b6e' : '#f7ecd3'} {...sw(8)} />
          <path d={`M-1400 ${y + 70} Q1080 ${y + 210} 3600 ${y + 70} V${y + 110} Q1080 ${y + 250} -1400 ${y + 110} Z`} fill={night ? '#1c1f55' : '#c9b58c'} />
          <path d={`M-1400 ${y - 60} Q1080 ${y + 80} 3600 ${y - 60}`} fill="none" stroke="#e2a92c" strokeWidth={10} />
          {Array.from({length: 24}, (_, j) => { const x = -1300 + j * 210; const yy = y - 60 + 140 * (1 - Math.pow((x - 1080) / 2500, 2)); return <line key={j} x1={x} y1={yy} x2={x} y2={yy + 62 + 0} stroke="#e2a92c" strokeWidth={5} />; })}
        </g>)}</g>},
        {k: 1, el: <g>
          <ellipse cx={1080} cy={1720} rx={2600} ry={460} fill={night ? '#155c6a' : '#169a8f'} />
          <ellipse cx={1080} cy={1700} rx={1500} ry={250} fill={night ? '#1a6c7a' : '#21b2a4'} />
          {[1.25, 1.6, 2.0].map((k) => <ellipse key={k} cx={1080} cy={1700} rx={1500 * k} ry={250 * k} fill="none" stroke={night ? '#0f4e5a' : '#128a80'} strokeWidth={6} />)}
          {Array.from({length: 16}, (_, i) => { const a = Math.PI * (i / 15); return <line key={'sp' + i} x1={1080 + Math.cos(a) * 1500} y1={1700 + Math.sin(a) * 250} x2={1080 + Math.cos(a) * 3000} y2={1700 + Math.sin(a) * 500} stroke={night ? '#0f4e5a' : '#128a80'} strokeWidth={5} />; })}
          <ellipse cx={sc.ballX ?? 1080} cy={1530} rx={420} ry={80} fill="#fdfbf2" opacity={0.85} /><ellipse cx={sc.ballX ?? 1080} cy={1530} rx={330} ry={58} fill="#21b2a4" />
          {sc.desk !== false ? <g transform={`translate(${sc.deskX ?? 1900} 1500)`}>
            <rect x={-330} y={-200} width={660} height={200} fill="#a84e1f" {...sw(8)} /><rect x={-350} y={-230} width={700} height={40} fill="#6e3313" {...sw(6)} />
            <rect x={-150} y={-170} width={300} height={90} fill="#5a2a10" {...sw(4)} /><text x={0} y={-108} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={66} fill="#f2c12e">BOSS</text>
            <rect x={200} y={-560} width={180} height={220} fill="#e2a92c" {...sw(8)} /><rect x={225} y={-535} width={130} height={170} fill="#f6e7c1" /><circle cx={290} cy={-470} r={34} fill="#fbf8f0" {...sw(4)} />
          </g> : null}
          <Plant x={sc.plantX ?? 120} y={1500} s={1.1} /><Plant x={(sc.plantX ?? 120) + 2950} y={1500} s={0.9} />
          {sc.ball !== false ? <g transform={`rotate(${lean} 1080 2400)`}><GiantBall x={sc.ballX ?? 1080} y={sc.ballY ?? 520} r={sc.ballR ?? 560} swing={sw0} dark={night} /></g> : null}
        </g>},
        sc.fg === false ? null : {k: 1.35, el: <g><FgRail x0={-40} x1={520} y={1830} /><FgPlant x={2010} y={2060} s={1.5} /></g>},
      ];
    },
  },
  // outside: the two towers across the street, city around them
  skyline: {
    floorY: 2600, light: 'day', cam: {x: 1080, y: 900, zoom: 0.55},
    layers: (sc, t, uid) => {
      const mode = sc.mode || 'day', night = mode === 'night' || mode === 'storm', lean = keyed(sc.lean, t), rl = keyed(sc.rivalLean, t, lean);
      return [
        {k: 0.15, el: <Sky mode={mode} uid={uid} t={t} x0={-4000} x1={6000} y0={-4000} y1={3500} />},
        {k: 0.35, el: <City x0={-4000} x1={6000} base={2300} hMin={300} hMax={900} seed={11} col={night ? ['#0f2a66', '#142f74'] : ['#86b6ec', '#9cc5f2']} win={night ? '#1d4486' : '#dcefff'} lit={night ? 0.3 : 0} />},
        {k: 0.6, el: <City x0={-4000} x1={6000} base={2500} hMin={400} hMax={1300} seed={23} col={night ? ['#17337a', '#1b3d8a', '#122c6c'] : ['#5f9be0', '#4f8bd6', '#76aee8']} win={night ? '#24508f' : '#cfe6ff'} lit={night ? 0.45 : 0} />},
        {k: 1, el: <g>
          <rect x={-4000} y={2500} width={10000} height={900} fill={night ? '#1a2350' : '#5d6b86'} />
          <rect x={-4000} y={2560} width={10000} height={30} fill={night ? '#3a467e' : '#f4f1e6'} />
          <HeroTower x={sc.heroX ?? 560} base={2560} top={sc.heroTop ?? 0} w={560} night={night} lean={lean} cutaway={sc.cutaway} ballSwing={keyed(sc.ballSwing, t)} />
          <RivalTower x={sc.rivalX ?? 1640} base={2560} top={keyed(sc.rivalTop, t, 200)} w={460} night={night} lean={rl} />
        </g>},
        sc.fg === false ? null : {k: 1.35, el: <g fill="#070b2e"><path d="M-200 1720 H430 V1660 H470 V1720 H520 V3200 H-200 Z" /><rect x={60} y={1560} width={120} height={160} /><path d="M40 1560 h160 l-80 -70 Z" />
          <rect x={1980} y={1300} width={26} height={1900} /><path d="M1993 1300 l-90 260 M1993 1300 l90 260 M1993 1500 l-120 300 M1993 1500 l120 300" stroke="#070b2e" strokeWidth={12} /><circle cx={1993} cy={1290} r={14} fill="#ff3b3b" /></g>},
      ];
    },
  },
  // street level at the foot of the tower: sign, tree, glass lobby
  street: {
    floorY: 1600, light: 'day', cam: {x: 760, y: 1150, zoom: 1},
    layers: (sc, t, uid) => {
      const mode = sc.mode || 'day', night = mode === 'night' || mode === 'storm';
      return [
        {k: 0.2, el: <Sky mode={mode} uid={uid} t={t} x0={-2000} x1={3500} y0={-2000} y1={2300} />},
        {k: 0.5, el: <City x0={-2000} x1={3500} base={1450} hMin={300} hMax={1100} seed={41} col={night ? ['#17337a', '#122c6c'] : ['#7fb0e8', '#93c0f0']} win={night ? '#24508f' : '#e2f1ff'} lit={night ? 0.4 : 0} />},
        {k: 1, el: <g>
          <rect x={1100} y={-1600} width={1500} height={3200} fill={night ? '#143a7a' : '#2bb3c4'} {...sw(10)} />
          {Array.from({length: 22}, (_, r) => Array.from({length: 6}, (_, c) => <rect key={r + '-' + c} x={1140 + c * 230} y={-1560 + r * 140} width={190} height={100} fill={night ? '#24508f' : '#d6f6fb'} opacity={0.9} />))}
          <rect x={-2000} y={1600} width={6000} height={800} fill={night ? '#3a4470' : '#f0ead8'} /><rect x={-2000} y={1600} width={6000} height={26} fill={night ? '#2a3360' : '#cfc6ad'} />
          <rect x={1160} y={1280} width={560} height={320} fill={night ? '#0e2c63' : '#9fe3ec'} {...sw(8)} /><line x1={1440} y1={1280} x2={1440} y2={1600} {...sw(6)} /><rect x={1140} y={1240} width={600} height={50} fill={night ? '#1d4a92' : '#3fc6d4'} {...sw(6)} />
          {Array.from({length: 30}, (_, i) => <rect key={'cd' + i} x={-1900 + i * 200} y={1700} width={110} height={14} fill={night ? '#5a6494' : '#d9cfb3'} />)}
          {[-420, 980, 2300].map((x) => <g key={'lp' + x}><rect x={x - 9} y={1100} width={18} height={500} fill="#3a3f55" {...sw(4)} /><path d={`M${x} 1100 q0 -60 70 -60`} fill="none" stroke="#3a3f55" strokeWidth={14} /><ellipse cx={x + 80} cy={1050} rx={34} ry={16} fill="#ffe08a" {...sw(4)} /></g>)}
          <g transform="translate(-160 1600)"><rect x={-130} y={-70} width={260} height={18} fill="#a0632e" {...sw(4)} /><rect x={-130} y={-120} width={260} height={18} fill="#a0632e" {...sw(4)} /><rect x={-110} y={-70} width={14} height={70} fill="#3a3f55" /><rect x={96} y={-70} width={14} height={70} fill="#3a3f55" /></g>
          <Tree x={sc.treeX ?? 180} y={1610} s={1.2} />
          {sc.sign !== false ? <RoadSign x={sc.signX ?? 700} y={1640} text={sc.signText ?? 'TYPHOON ZONE'} sub={sc.signSub} s={1.25} /> : null}
        </g>},
        sc.fg === false ? null : {k: 1.35, el: <g fill="#0a1030">{[-80, 60, 1500, 1640].map((x) => <g key={x}><rect x={x} y={1560} width={56} height={400} rx={10} stroke="#000" strokeWidth={6} /><rect x={x + 8} y={1572} width={10} height={360} rx={5} fill="#3a4470" /><rect x={x - 8} y={1600} width={72} height={20} fill="#f2c12e" stroke="#000" strokeWidth={4} /></g>)}
          </g>},
      ];
    },
  },
  // the rival's sky restaurant: violet glass dome, round tables, chandeliers
  restaurant: {
    floorY: 1520, light: 'pink', mode: 'night', cam: {x: 1080, y: 1100, zoom: 1},
    layers: (sc, t, uid) => {
      const mode = sc.mode || 'night', sw0 = keyed(sc.swing, t), tilt = keyed(sc.tilt, t), night = mode !== 'day';
      return [
        {k: 0.3, el: <g transform={`rotate(${tilt * 0.4} 1080 1500)`}><Sky mode={mode} uid={uid} t={t} x0={-1500} x1={3800} y0={-1500} y1={2000} /><City x0={-1500} x1={3800} base={1450} hMin={100} hMax={500} seed={57} col={night ? ['#13306e', '#1a3a82'] : ['#7fb0e8', '#93c0f0']} win="#24508f" lit={night ? 0.5 : 0} /></g>},
        {k: 0.7, tilt, el: <g>
          <path fillRule="evenodd" d={`M-1400 -1600 H3600 V2200 H-1400 Z M-1300 1400 Q1080 -900 3500 1400 Z`} fill="#3b1b7a" />
          {Array.from({length: 11}, (_, i) => { const u = -1 + i * 0.2; return <path key={i} d={`M${1080 + u * 2400} 1400 Q${1080 + u * 900} -350 1080 -120`} fill="none" stroke="#6d3fd0" strokeWidth={14} />; })}
          <path d="M-1300 1400 Q1080 -900 3500 1400" fill="none" stroke="#ff3fb4" strokeWidth={18} />
          <rect x={-1400} y={1380} width={5000} height={60} fill="#ff3fb4" />
          <rect x={-200} y={1180} width={2560} height={200} fill="#24104f" {...sw(8)} /><rect x={-220} y={1160} width={2600} height={30} fill="#c9a24a" {...sw(5)} />
          {Array.from({length: 46}, (_, i) => <g key={'bt' + i}><rect x={-160 + i * 55} y={1090 - (i % 3) * 14} width={22} height={70 + (i % 3) * 14} rx={6} fill={['#2fbf71', '#ffb02e', '#e8417a', '#5ec8ff'][i % 4]} {...sw(3)} /><rect x={-154 + i * 55} y={1074 - (i % 3) * 14} width={10} height={22} fill="#1a0b38" /></g>)}
        </g>},
        {k: 1, tilt, el: <g>
          <ellipse cx={1080} cy={1760} rx={2600} ry={480} fill="#4b2a8c" />
          <ellipse cx={1080} cy={1720} rx={900} ry={150} fill="none" stroke="#e7b62c" strokeWidth={10} />
          {[1.5, 2.1].map((k) => <ellipse key={k} cx={1080} cy={1720} rx={900 * k} ry={150 * k} fill="none" stroke="#6b45b8" strokeWidth={7} />)}
          <path d="M1080 1610 L1120 1700 L1220 1705 L1140 1760 L1170 1850 L1080 1795 L990 1850 L1020 1760 L940 1705 L1040 1700 Z" fill="#e7b62c" opacity={0.85} />
          {(sc.chandeliers ?? [250, 700, 1460, 1910]).map((x, i) => <Chandelier key={i} x={x} y={sc.chandelierY ?? 120} drop={360} swing={sw0 * (i % 2 ? -0.8 : 1)} />)}
          <g transform={`translate(1080 ${sc.signY ?? 520})`}><rect x={-230} y={-90} width={460} height={150} rx={20} fill="#2a0f5c" stroke="#ff3fb4" strokeWidth={10} /><text x={0} y={30} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={120} fill="#ffd1f2" stroke="#ff3fb4" strokeWidth={4}>SKY</text></g>
        </g>},
        sc.fg === false ? null : {k: 1.35, tilt, el: <g fill="#12082e">{[380, 1800].map((x) => <g key={x} transform={`translate(${x} 1960) scale(1.5)`}>
          <ellipse cx={0} cy={-152} rx={170} ry={36} /><path d="M-170 -150 L-150 -40 H150 L170 -150 Z" /><rect x={-14} y={-60} width={28} height={80} />
          <path d={`M${x < 1000 ? 60 : -90} -235 h36 l-12 40 h-12 Z`} /><rect x={x < 1000 ? 74 : -76} y={-198} width={8} height={40} /></g>)}</g>},
      ];
    },
  },
  // the canoe analogy: lake, pines, cabin
  lake: {
    floorY: 1500, light: 'day', cam: {x: 1080, y: 1200, zoom: 1},
    layers: (sc, t, uid) => [
      {k: 0.2, el: <Sky mode="day" uid={uid} t={t} x0={-2000} x1={4000} y0={-2000} y1={1400} />},
      {k: 0.5, el: <g><path d="M-2000 1150 Q-600 950 600 1120 Q1500 980 2400 1100 Q3200 1000 4000 1120 V1400 H-2000 Z" fill="#4fa860" />
        {Array.from({length: 26}, (_, i) => <Tree key={i} x={-1900 + i * 230 + rnd(i) * 80} y={1260} s={0.7 + rnd(i + 3) * 0.5} pine />)}
        <g transform="translate(1700 1262)"><rect x={-260} y={-16} width={520} height={24} fill="#a0632e" {...sw(5)} />{[-220, -60, 100, 240].map((u) => <rect key={u} x={u} y={0} width={18} height={60} fill="#6e3d1a" />)}</g>
        {[[-300, 1268, 60], [-200, 1275, 40], [2500, 1270, 70]].map(([x, y, r], i) => <ellipse key={'rk' + i} cx={x} cy={y} rx={r} ry={r * 0.5} fill="#8a93a6" {...sw(5)} />)}
        <g transform="translate(300 1250)"><rect x={-100} y={-120} width={50} height={40} fill="#ffe08a" {...sw(4)} /><rect x={-130} y={-150} width={260} height={150} fill="#b0532c" {...sw(6)} /><path d="M-160 -150 L0 -260 L160 -150 Z" fill="#7a2f1a" {...sw(6)} /><rect x={-30} y={-90} width={60} height={90} fill="#5a2210" /></g></g>},
      {k: 1, el: <g><rect x={-2000} y={1250} width={6000} height={1800} fill="#2fa6e0" />
        {Array.from({length: 30}, (_, i) => <path key={i} d={`M${-1800 + rnd(i) * 5000 + Math.sin(t * 2 + i) * 20} ${1320 + rnd(i + 5) * 900} q60 -14 120 0`} fill="none" stroke="#bfe9ff" strokeWidth={6} strokeLinecap="round" />)}
        {sc.shore ? <Shore y={sc.shore === true ? 1440 : sc.shore} /> : null}</g>},
      sc.fg === false ? null : {k: 1.35, el: <g><FgReeds x={200} y={1760} /><FgReeds x={1980} y={1800} s={0.9} /></g>},
    ],
  },
};
export const SET_NAMES = Object.keys(SETS);

// lake "shore": a sand bank across the front so people can stand at the water's edge (the lake floor is water).
// y = top edge of the bank; people stand at the set's floorY (1500), so keep y between 1300 and 1480.
function Shore({y}) {
  const top = Array.from({length: 31}, (_, i) => `L${-2000 + i * 200} ${y + Math.sin(i * 1.7) * 14}`).join(' ');
  return <g>
    <path d={`M-2000 ${y} ${top} V3200 H-2000 Z`} fill="#e9cf94" />
    <path d={`M-2000 ${y - 6} ${top}`} fill="none" stroke="#f7ecd0" strokeWidth={10} />
    <path d={`M-2000 ${y + 26} ${top.replace(/L(-?\d+) (-?[\d.]+)/g, (m, x, yy) => `L${x} ${+yy + 26}`)}`} fill="none" stroke="#cfae6c" strokeWidth={8} opacity={0.7} />
    {Array.from({length: 40}, (_, i) => <ellipse key={i} cx={-1900 + rnd(i + 11) * 5800} cy={y + 70 + rnd(i + 17) * 700} rx={14 + rnd(i) * 22} ry={8 + rnd(i + 2) * 10} fill={i % 3 ? '#b9a88a' : '#8a93a6'} />)}
    {Array.from({length: 24}, (_, i) => <path key={'g' + i} d={`M${-1900 + rnd(i + 31) * 5800} ${y + 120 + rnd(i + 37) * 600} l-10 -34 m10 34 l6 -40 m-6 40 l18 -30`} stroke="#5a9a4a" strokeWidth={6} strokeLinecap="round" fill="none" />)}
  </g>;
}

// The canoe a character can stand in (story prop kind "canoe"; draw it "front": true so the hull hides the feet).
// tip in degrees. A real canoe: pointed raised ends, far gunwale and the dark inside showing, wood ribs and a seat,
// near hull side with a cream gunwale, a paddle across it and a waterline that hides the keel.
export function Canoe({x, y, tip = 0, s = 1, water = '#2fa6e0'}) {
  const hull = '#c8321f', hullDk = '#8f2114', wood = '#e7b97a';
  return <g transform={`rotate(${tip} ${x} ${y}) translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={70} rx={430} ry={40} fill="#0c3a66" opacity={0.35} />
    {/* inside of the canoe: far gunwale, dark hull interior, ribs, seat */}
    <path d="M-420 -120 Q-300 -60 0 -62 Q300 -60 420 -120 Q330 -20 0 -14 Q-330 -20 -420 -120 Z" fill="#5a160d" />
    <path d="M-420 -120 Q-300 -60 0 -62 Q300 -60 420 -120" fill="none" stroke={wood} strokeWidth={12} strokeLinecap="round" />
    {[-260, -150, -40, 70, 180, 280].map((u, i) => <path key={i} d={`M${u} ${-60 + Math.abs(u) * 0.06} Q${u + 6} -30 ${u} ${-18}`} fill="none" stroke="#a5652e" strokeWidth={9} />)}
    <rect x={-210} y={-58} width={46} height={28} fill={wood} {...sw(5)} /><rect x={150} y={-58} width={46} height={28} fill={wood} {...sw(5)} />
    {/* near hull side */}
    <path d="M-440 -132 Q-380 -10 -250 40 Q0 92 250 40 Q380 -10 440 -132 Q330 -22 0 -12 Q-330 -22 -440 -132 Z" fill={hull} {...sw(9)} />
    <path d="M-250 40 Q0 92 250 40 Q150 72 0 76 Q-150 72 -250 40 Z" fill={hullDk} />
    <path d="M-440 -132 Q-330 -22 0 -12 Q330 -22 440 -132" fill="none" stroke="#f6e2b4" strokeWidth={14} strokeLinecap="round" />
    <path d="M-440 -132 Q-330 -22 0 -12 Q330 -22 440 -132" fill="none" stroke={INK} strokeWidth={4} transform="translate(0 9)" opacity={0.6} />
    {/* paddle resting across */}
    <g transform="rotate(-14 260 -40)"><rect x={60} y={-52} width={330} height={14} rx={7} fill="#d49a52" {...sw(4)} /><ellipse cx={420} cy={-45} rx={60} ry={24} fill="#d49a52" {...sw(5)} /></g>
    {/* the waterline in front of the keel */}
    <path d={`M-520 40 Q-260 20 0 46 Q260 20 520 40 V140 H-520 Z`} fill={water} opacity={0.92} />
    <path d="M-470 44 q60 -16 120 0 M-120 50 q60 -16 120 0 M240 46 q60 -16 120 0" fill="none" stroke="#bfe9ff" strokeWidth={7} strokeLinecap="round" />
  </g>;
}

// An easel board with a sketch (story prop kind "board"): the boss's SKY RESTAURANT plan. lines = text lines.
export function Easel({x, y, s = 1, lines = ['SKY', 'RESTAURANT'], sketch = 'dome'}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <line x1={-150} y1={0} x2={-60} y2={-640} {...sw(12)} /><line x1={150} y1={0} x2={60} y2={-640} {...sw(12)} /><line x1={0} y1={-40} x2={0} y2={-560} {...sw(10)} />
    <line x1={-150} y1={0} x2={-60} y2={-640} stroke="#9b6a3a" strokeWidth={6} /><line x1={150} y1={0} x2={60} y2={-640} stroke="#9b6a3a" strokeWidth={6} />
    <rect x={-230} y={-700} width={460} height={420} rx={10} fill="#fbf7ec" {...sw(9)} />
    <rect x={-240} y={-290} width={480} height={26} fill="#9b6a3a" {...sw(6)} />
    {sketch === 'dome' ? <g transform="translate(0 -610) scale(0.72)">
      <rect x={-70} y={10} width={140} height={110} fill="#d9c6ff" stroke="#4a1f8f" strokeWidth={7} />
      <path d="M-95 10 Q0 -130 95 10 Z" fill="#c8a8ff" stroke="#4a1f8f" strokeWidth={7} />
      <path d="M-95 10 H95" stroke="#ff3fb4" strokeWidth={10} />
      {[-40, 0, 40].map((u) => <path key={u} d={`M${u} 10 Q${u * 0.6} -60 0 -66`} fill="none" stroke="#7a4fd0" strokeWidth={4} />)}
      <path d="M150 -60 l18 30 l-36 0 Z" fill="#ffc21a" stroke={INK} strokeWidth={4} /><path d="M-160 -40 l14 24 l-28 0 Z" fill="#ffc21a" stroke={INK} strokeWidth={4} />
    </g> : null}
    {lines.map((l, i) => <text key={i} x={0} y={-312 - (lines.length - 1 - i) * 66} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={fit(l, 400, 60)} fill={i ? '#c2185b' : '#4a1f8f'}>{l}</text>)}
  </g>;
}

// Dark foreground pieces at the frame corners (parallax k 1.35, softened): depth and real darks in wide shots.
// They sit far below/beside the action so close-ups never see them. sc.fg = false turns them off.
function FgRail({x0, x1, y, col = '#0b0f38'}) {
  return <g>
    <rect x={x0} y={y} width={x1 - x0} height={34} fill={col} />
    <rect x={x0} y={y + 300} width={x1 - x0} height={600} fill={col} />
    {Array.from({length: Math.ceil((x1 - x0) / 70)}, (_, i) => <rect key={i} x={x0 + 20 + i * 70} y={y} width={22} height={320} fill={col} />)}
  </g>;
}
function FgPlant({x, y, s = 1}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-40, -200, 80], [35, -230, 86], [0, -290, 78], [-70, -270, 58], [70, -300, 54]].map(([cx, cy, r], i) => <g key={i}>
      <circle cx={cx} cy={cy} r={r} fill={i % 2 ? '#0f4a2a' : '#0c3d23'} stroke="#04140c" strokeWidth={8} />
      <path d={`M${cx - r * 0.6} ${cy - r * 0.55} Q${cx} ${cy - r * 1.02} ${cx + r * 0.6} ${cy - r * 0.55}`} fill="none" stroke="#2f8a52" strokeWidth={9} strokeLinecap="round" />
      <path d={`M${cx} ${cy + r * 0.2} L${cx} ${cy - r * 0.6}`} stroke="#04140c" strokeWidth={5} /></g>)}
    <path d="M-62 0 L62 0 L50 -112 L-50 -112 Z" fill="#5a2414" stroke="#1a0904" strokeWidth={8} />
    <rect x={-70} y={-128} width={140} height={26} rx={6} fill="#7a3420" stroke="#1a0904" strokeWidth={7} />
  </g>;
}
function FgReeds({x, y, s = 1, col = '#0c2a1e'}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={16} strokeLinecap="round" fill="none">
    {Array.from({length: 11}, (_, i) => { const u = -200 + i * 40, h = 380 + rnd(i + 2) * 260, b = (rnd(i) - 0.5) * 120; return <g key={i}><path d={`M${u} 0 Q${u + b * 0.3} ${-h * 0.5} ${u + b} ${-h}`} />{i % 3 === 0 ? <ellipse cx={u + b} cy={-h + 40} rx={14} ry={50} fill={col} stroke="none" /> : null}</g>; })}
  </g>;
}

// Hero tower in cutaway (scene "cutaway": true on skyline): the top floors are opened up and the giant ball hangs
// inside, swinging by "ballSwing" (degrees; make it opposite to "lean").
function TowerCutaway({x, top, w, swing = 0, night}) {
  const h = 520, y0 = top + 40;
  return <g>
    <rect x={x - w / 2 + 26} y={y0} width={w - 52} height={h} fill={night ? '#f3dca6' : '#f3e2bd'} {...sw(8)} />
    {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={x - w / 2 + 26} y1={y0 + h * k} x2={x + w / 2 - 26} y2={y0 + h * k} stroke="#c9b58c" strokeWidth={6} />)}
    <rect x={x - w / 2 + 26} y={y0 + h - 30} width={w - 52} height={30} fill="#169a8f" />
    <defs><clipPath id={`cut-${x}`}><rect x={x - w / 2 + 26} y={y0} width={w - 52} height={h} /></clipPath></defs>
    <g clipPath={`url(#cut-${x})`}><GiantBall x={x} y={y0 + 300} r={w * 0.24} swing={swing} label="660 T" /></g>
    <rect x={x - w / 2 + 26} y={y0} width={w - 52} height={h} fill="none" stroke="#ffd76a" strokeWidth={10} opacity={0.9} />
  </g>;
}
export {Rain};
