// PODCAST SCENES (v2.3) - the drawn b-roll of the podcast kit. A podcast has no b-roll, so every cutaway is drawn,
// and it must show what the line says: the places, people and things the speaker names, changing with the script.
// A scene is a ready preset ("lamp", "campus", "debt", ...) or a composition built from parts:
//   {set, time, who: [{pose, x, y, s, face, glow, bag, bowed, hat}], props: [{name, x, y, s, ...}]}
//   set   street road lake ridge dusk crowd room office house school stairs stage city
//         alley jail court sea temple palace colonial field market shop factory ward
//   time  night | dusk | dawn | day (the sky, the window light)
//   pose  stand walk child kneel sit desk arms give bow back point phone cuffed march fist read lie
//   hat   police peci crown helmet hood hat
//   props cap money bills chart boxes books lamp hanging table chair door trophy podium rain spot monitor
//         phone(screen call|chat|transfer|warn) laptop atm bars gavel siren tape cctv car coins sack flag mic map scroll
//         ship counter bed drip ecg(flat)
// x = fraction of the width, y = the feet / the base in px on the 1080 x 1920 canvas (default: the set's floor),
// s = scale (default: the set's figure scale). All motion is a pure function of d (seconds since the shot began).
// Anything the kit lacks is drawn per video (creative mode) as SetX / PropX / PoseX / DrawX exports: see resolveScene below.
import React from 'react';
import {clamp, lerp} from '../lib/anim.js';
import {qOut, sine} from './zoomkit.js';

export const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const INK = '#030405';
export const cl = (v) => Math.max(0, Math.min(1, v));

// ------------------------------------------------------------------------------------------------ figures
// unit box 100 wide; feet at y = H (H = 296 adults, 200 child); facing right for the side poses
const arm = (side, rot = 0) => side < 0
  ? <path d="M28 50 L20 128 Q20 134 25 134 L31 132 L34 64 Z" transform={`rotate(${rot.toFixed(1)} 30 52)`} />
  : <path d="M72 50 L80 128 Q80 134 75 134 L69 132 L66 64 Z" transform={`rotate(${rot.toFixed(1)} 70 52)`} />;
const leg = (side, rot = 0) => side < 0
  ? <path d="M30 148 L33 296 L46 296 L49 160 Z" transform={`rotate(${rot.toFixed(1)} 40 152)`} />
  : <path d="M70 148 L67 296 L54 296 L51 160 Z" transform={`rotate(${rot.toFixed(1)} 60 152)`} />;
const torso = (
  <>
    <rect x="45" y="33" width="10" height="10" />
    <path d="M28 50 Q30 42 42 41 L58 41 Q70 42 72 50 L75 150 L25 150 Z" />
    <path d="M30 148 L70 148 L66 170 L34 170Z" />
  </>
);
export const POSES = {
  stand: {head: [50, 20], H: 296, draw: () => <>{<ellipse cx="50" cy="20" rx="13" ry="17" />}{torso}{arm(-1)}{arm(1)}{leg(-1)}{leg(1)}</>},
  bow: {head: [50, 30], H: 296, draw: () => <><ellipse cx="50" cy="30" rx="13" ry="16" />{torso}{arm(-1, 3)}{arm(1, -3)}{leg(-1)}{leg(1)}</>},
  walk: {head: [50, 20], H: 296, walk: true, draw: (a) => <><ellipse cx="50" cy="20" rx="13" ry="17" />{torso}{arm(-1, -a * 0.8)}{arm(1, a * 0.8)}{leg(-1, a)}{leg(1, -a)}</>},
  arms: {head: [50, 20], H: 296, draw: () => (
    <><ellipse cx="50" cy="20" rx="13" ry="17" />{torso}{leg(-1)}{leg(1)}
      <path d="M30 56 L8 -36 Q6 -44 12 -45 L19 -43 L40 64 Z" /><path d="M70 56 L92 -36 Q94 -44 88 -45 L81 -43 L60 64 Z" /></>)},
  give: {head: [50, 20], H: 296, draw: () => (
    <><ellipse cx="50" cy="20" rx="13" ry="17" />{torso}{arm(-1)}{leg(-1)}{leg(1)}
      <path d="M68 52 L142 80 Q148 84 143 89 L137 90 L66 70 Z" /></>)},
  child: {head: [50, 22], H: 200, walk: true, draw: (a, o) => (
    <>
      {o.bag ? <rect x="24" y="50" width="52" height="60" rx="12" fill="#11151B" /> : null}
      <ellipse cx="50" cy="22" rx="16" ry="19" />
      <rect x="45" y="39" width="10" height="9" />
      <path d="M30 54 Q32 47 42 46 L58 46 Q68 47 70 54 L72 122 L28 122 Z" />
      <path d="M30 56 L23 112 Q23 117 28 117 L33 115 L36 66 Z" transform={`rotate(${(-a * 0.8).toFixed(1)} 31 58)`} />
      <path d="M70 56 L77 112 Q77 117 72 117 L67 115 L64 66 Z" transform={`rotate(${(a * 0.8).toFixed(1)} 69 58)`} />
      <path d="M32 120 L34 200 L46 200 L49 128 Z" transform={`rotate(${a.toFixed(1)} 40 124)`} />
      <path d="M68 120 L66 200 L54 200 L51 128 Z" transform={`rotate(${(-a).toFixed(1)} 60 124)`} />
      {o.bag ? <path d="M36 50 L40 96 M64 50 L60 96" stroke="#11151B" strokeWidth="5" /> : null}
    </>)},
  kneel: {head: [80, 190], H: 296, draw: () => (
    <>
      <path d="M14 296 L22 254 L66 248 L72 262 L40 270 L36 296 Z" />
      <path d="M24 258 Q20 206 52 178 L70 188 Q48 212 56 258 Z" />
      <ellipse cx="80" cy="190" rx="13" ry="15" />
      <path d="M60 192 L98 288 L88 294 L54 204 Z" />
      <path d="M84 289 L106 290 L106 296 L82 296 Z" />
    </>)},
  sit: {head: (o) => (o.bowed ? [62, 110] : [54, 100]), H: 296, draw: (a, o) => (
    <>
      <ellipse cx={o.bowed ? 62 : 54} cy={o.bowed ? 110 : 100} rx="13" ry="16" />
      <rect x="48" y="112" width="10" height="10" />
      <path d="M36 128 Q38 120 50 119 L60 120 Q68 124 66 134 L68 204 L34 204 Z" />
      <path d="M34 192 L96 190 L98 208 L34 210 Z" />
      <path d="M84 196 L98 196 L96 296 L82 296 Z" />
      <path d="M82 288 L110 290 L110 296 L82 296 Z" />
      <path d="M56 130 L84 184 L78 190 L50 140 Z" />
    </>)},
  desk: {head: [60, 102], H: 296, draw: () => (
    <>
      <ellipse cx="60" cy="102" rx="13" ry="16" />
      <rect x="50" y="114" width="10" height="10" />
      <path d="M36 130 Q40 120 52 120 L62 122 Q70 126 68 136 L68 204 L34 204 Z" />
      <path d="M34 192 L96 190 L98 208 L34 210 Z" />
      <path d="M84 196 L98 196 L96 296 L82 296 Z" />
      <path d="M82 288 L110 290 L110 296 L82 296 Z" />
      <path d="M58 132 L112 172 L108 180 L52 144 Z" />
    </>)},
  back: {head: [50, 26], H: 130, draw: () => (
    <><ellipse cx="50" cy="26" rx="14" ry="17" /><rect x="44" y="40" width="12" height="10" /><path d="M22 64 Q24 48 40 46 L60 46 Q76 48 78 64 L84 130 L16 130 Z" /></>)},
  // topic poses (v2.3): pointing, on the phone, handcuffed, marching with a rifle / spear, a raised fist, reading out, lying down
  point: {head: [50, 20], H: 296, draw: () => (
    <><ellipse cx="50" cy="20" rx="13" ry="17" />{torso}{arm(-1)}{leg(-1)}{leg(1)}
      <path d="M68 50 L156 36 Q162 36 160 42 L156 46 L68 70 Z" /></>)},
  phone: {head: [56, 24], H: 296, draw: () => (
    <><ellipse cx="56" cy="24" rx="13" ry="17" />{torso}{arm(-1)}{leg(-1)}{leg(1)}
      <path d="M68 50 L78 104 L71 108 L62 62 Z" /><path d="M77 100 L95 70 L89 64 L70 98 Z" />
      <circle cx="95" cy="58" r="30" fill="#9CC4FF" opacity=".3" filter="url(#scB8)" />
      <rect x="87" y="43" width="17" height="29" rx="3" fill="#0B0E12" /><rect x="89" y="46" width="13" height="23" rx="2" fill="#9CC4FF" /></>)},
  cuffed: {head: [50, 30], H: 296, draw: () => (
    <><ellipse cx="50" cy="30" rx="13" ry="16" />{torso}{leg(-1)}{leg(1)}
      <path d="M28 52 L41 138 L47 136 L36 60 Z" /><path d="M72 52 L59 138 L53 136 L64 60 Z" />
      <circle cx="50" cy="138" r="7" fill="none" stroke="#9AA3AE" strokeWidth="3" /></>)},
  march: {head: [50, 20], H: 296, walk: true, draw: (a) => (
    <><ellipse cx="50" cy="20" rx="13" ry="17" />{torso}{arm(-1, -a * 0.8)}{leg(-1, a)}{leg(1, -a)}
      <path d="M70 52 L74 110 L66 112 L62 62 Z" /><path d="M60 104 L96 -56 L102 -54 L68 108 Z" /></>)},
  fist: {head: [50, 20], H: 296, draw: () => (
    <><ellipse cx="50" cy="20" rx="13" ry="17" />{torso}{arm(-1)}{leg(-1)}{leg(1)}
      <path d="M68 54 L84 -28 L94 -26 L76 60 Z" /><circle cx="89" cy="-34" r="10" /></>)},
  read: {head: [52, 22], H: 296, draw: () => (
    <><ellipse cx="52" cy="22" rx="13" ry="17" />{torso}{leg(-1)}{leg(1)}
      <path d="M30 52 L34 104 L60 98 L58 90 L42 94 L38 58 Z" /><path d="M70 52 L78 100 L70 102 L62 60 Z" />
      <rect x="56" y="74" width="40" height="30" fill="#E8DFC8" transform="rotate(-10 76 89)" /></>)},
  lie: {head: [22, 30], H: 70, draw: () => (
    <><ellipse cx="22" cy="30" rx="16" ry="14" /><path d="M38 22 L190 16 Q208 18 208 34 L208 56 L38 56 Z" /><path d="M200 24 L300 30 L300 52 L200 56 Z" /></>)},
};
export const POSE_NAMES = Object.keys(POSES);
// the kit's body parts, for a new pose drawn per video (PoseX): arm(side, deg), leg(side, deg), torso, head; side -1 = left
export const LIMBS = {arm, leg, torso, head: <ellipse cx="50" cy="20" rx="13" ry="17" />};

// hats sit on the pose's head (police cap, peci, crown, soldier's helmet, hood, a brimmed hat)
export const HATS = {
  police: <><path d="M-16 -8 Q-17 -26 0 -27 Q18 -26 16 -8 Z" /><path d="M-18 -9 L22 -9 L26 -3 L-16 -4 Z" /><circle cx="0" cy="-17" r="3.5" fill="#C9A54A" /></>,
  peci: <path d="M-14 -5 L-13 -24 Q0 -28 13 -24 L14 -5 Z" />,
  crown: <path d="M-15 -11 L-16 -33 L-8 -22 L0 -38 L8 -22 L16 -33 L15 -11 Z" fill="#D7B45A" />,
  helmet: <><path d="M-19 -2 Q-19 -31 0 -31 Q19 -31 19 -2 Z" /><rect x="-23" y="-4" width="46" height="5" rx="2" /></>,
  hood: <path d="M-22 24 Q-27 -22 0 -33 Q27 -22 22 24 Z" />,
  hat: <><rect x="-26" y="-9" width="52" height="5" rx="2" /><path d="M-14 -8 L-12 -26 Q0 -30 12 -26 L14 -8 Z" /></>,
};
export const HAT_NAMES = Object.keys(HATS);

export const Fig = ({pose = 'stand', x, y, s = 1, face, fill = INK, glow, d = 0, i = 0, filter, ...o}) => {
  const P = (pose && typeof pose === 'object') ? pose : (POSES[pose] || POSES.stand); // a drawn pose object works too
  const a = P.walk && o.still !== true ? 16 * Math.sin(d * 6.2 + i * 1.7) : 0;
  const bob = P.walk && o.still !== true ? Math.abs(Math.sin(d * 6.2 + i * 1.7)) * 5 * s : 0;
  const sx = face === 'left' ? -s : s;
  const tx = face === 'left' ? x + 50 * s : x - 50 * s;
  const col = glow || fill;
  return (
    <g>
      {glow ? <ellipse cx={x} cy={y - P.H * s * 0.5} rx={60 * s} ry={P.H * s * 0.56} fill={glow} opacity=".3" filter="url(#scGlow)" /> : null}
      {P.float || o.float ? null : <ellipse cx={x} cy={y + 2} rx={44 * s} ry={7 * s} fill="#000" opacity=".55" />}
      <g transform={`translate(${tx.toFixed(1)} ${(y - P.H * s - bob).toFixed(1)}) scale(${sx.toFixed(3)} ${s.toFixed(3)})`} fill={col} filter={filter}>
        {P.draw(a, {...o, d})}
        {o.hat && HATS[o.hat] && P.head ? (() => { const h = typeof P.head === 'function' ? P.head(o) : P.head; return <g transform={`translate(${h[0]} ${h[1]})`}>{HATS[o.hat]}</g>; })() : null}
      </g>
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ props
const Bill = ({x, y, r = 0, s = 1, op = 1}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s})`} opacity={op}>
    <rect x="-48" y="-23" width="96" height="46" rx="3" fill="#B9C4A2" />
    <rect x="-41" y="-16" width="82" height="32" rx="2" fill="none" stroke="#7D8B68" strokeWidth="2" />
    <circle cx="0" cy="0" r="10" fill="none" stroke="#7D8B68" strokeWidth="2" />
  </g>
);
export const PROPS = {
  cap: ({x, y, s = 1, d, fly}) => {
    const u = fly ? clamp(d / 1.7) : 0;
    const yy = y - (fly ? 440 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.25) : 0);
    const r = fly ? d * 260 : -8;
    return (
      <g transform={`translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s})`}>
        <path d="M-34 8 L34 8 L30 40 Q0 52 -30 40 Z" fill={INK} />
        <path d="M-74 0 L0 -27 L74 0 L0 27 Z" fill="#0A0D12" stroke="#4A5564" strokeWidth="2.5" />
        <path d="M0 0 L46 10 L50 56" stroke="#D7B45A" strokeWidth="3.5" fill="none" />
        <rect x="45" y="54" width="10" height="20" rx="3" fill="#D7B45A" />
      </g>
    );
  },
  money: ({x, y, s = 1}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: 7}, (_, i) => <Bill key={i} x={(hash(i + 4) - 0.5) * 10} y={-24 - i * 13} r={(hash(i) - 0.5) * 6} />)}
      <rect x="-14" y="-118" width="28" height="104" fill="#8E6A3A" opacity=".9" />
    </g>
  ),
  bills: ({x = 540, d, n = 16, spread = 900, s = 1}) => (
    <g>
      {Array.from({length: n}, (_, i) => {
        const sp = 260 + hash(i + 11) * 220;
        const y = ((hash(i + 3) * 2100 + d * sp) % 2100) - 120;
        const xx = x + (hash(i) - 0.5) * spread + Math.sin(d * 2.2 + i) * 40;
        return <Bill key={i} x={xx} y={y} r={Math.sin(d * 3 + i * 1.3) * 40 + hash(i + 7) * 60} s={s * (0.7 + hash(i + 9) * 0.6)} op={0.55 + 0.45 * hash(i + 2)} />;
      })}
    </g>
  ),
  chart: ({dir = 'down', d, color, x0 = 110, x1 = 970, y0 = 430, y1 = 1060}) => {
    const up = dir === 'up';
    const pts = [0.06, 0.12, 0.02, 0.2, 0.14, 0.38, 0.3, 0.62, 0.5, 1].map((v, i, A) => [lerp(x0, x1, i / (A.length - 1)), up ? lerp(y1, y0, v) : lerp(y0, y1, v)]);
    const p = qOut(clamp(d / 1.1));
    const col = color || (up ? '#62D68E' : '#E2433C');
    const [ax, ay] = pts[pts.length - 1], [bx, by] = pts[pts.length - 2];
    const ang = (Math.atan2(ay - by, ax - bx) * 180) / Math.PI;
    return (
      <g>
        {[0, 1, 2, 3].map((k) => <line key={k} x1={x0} x2={x1} y1={lerp(y0, y1, k / 3)} y2={lerp(y0, y1, k / 3)} stroke="#FFFFFF" opacity=".06" strokeWidth="2" />)}
        <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={col} strokeWidth="26" opacity=".25" filter="url(#scGlow)" pathLength="1" strokeDasharray="1" strokeDashoffset={(1 - p).toFixed(4)} />
        <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={col} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={(1 - p).toFixed(4)} />
        <path d="M0 -26 L44 0 L0 26 Z" fill={col} transform={`translate(${ax} ${ay}) rotate(${ang.toFixed(1)})`} opacity={clamp((p - 0.92) * 14)} />
      </g>
    );
  },
  boxes: ({x, y, s = 1}) => {
    const box = (bx, by, w, h, k) => (
      <g key={k}>
        <rect x={bx} y={by} width={w} height={h} fill="#16100B" stroke="#2C2016" strokeWidth="2" />
        <rect x={bx + w / 2 - 9} y={by} width="18" height={h * 0.42} fill="#3B2C1E" />
        <line x1={bx} x2={bx + w} y1={by + 2} y2={by + 2} stroke="#4A3828" strokeWidth="3" />
      </g>
    );
    return <g transform={`translate(${x} ${y}) scale(${s})`}>{box(-210, -150, 180, 150, 0)}{box(-10, -120, 150, 120, 1)}{box(-160, -285, 150, 135, 2)}{box(150, -95, 120, 95, 3)}</g>;
  },
  crate: ({x, y, s = 1, h = 110, w = 170}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#16100B" stroke="#2C2016" strokeWidth="2" />
      <rect x="-9" y={-h} width="18" height={h * 0.42} fill="#3B2C1E" /><line x1={-w / 2} x2={w / 2} y1={-h + 2} y2={-h + 2} stroke="#4A3828" strokeWidth="3" />
    </g>
  ),
  books: ({x, y, s = 1}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[[-70, 120, '#1B1612'], [-60, 104, '#120F0C'], [-76, 128, '#201812'], [-64, 110, '#15110D']].map(([bx, w, c], i) => (
        <g key={i}><rect x={bx} y={-26 - i * 26} width={w} height="24" fill={c} /><rect x={bx} y={-26 - i * 26} width="6" height="24" fill="#6A5236" opacity=".7" /></g>
      ))}
      <path d="M70 -6 L130 -18 L190 -6 L190 0 L70 0 Z" fill="#D9D0BE" opacity=".85" /><line x1="130" y1="-18" x2="130" y2="0" stroke="#8A7F6C" strokeWidth="2" />
    </g>
  ),
  lamp: ({x, y, s = 1, glow = '#FFD59A'}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points="-34,-188 34,-188 150,0 -150,0" fill={glow} opacity=".16" filter="url(#scB8)" />
      <ellipse cx="0" cy="0" rx="170" ry="22" fill={glow} opacity=".22" filter="url(#scB8)" />
      <rect x="-40" y="-8" width="80" height="8" fill={INK} />
      <path d="M-4 -8 L-30 -120 L6 -196 L14 -190 L-18 -120 L6 -8 Z" fill={INK} />
      <path d="M-26 -230 L44 -196 L28 -170 L-36 -204 Z" fill="#0B0D10" />
      <circle cx="8" cy="-186" r="40" fill={glow} opacity=".35" filter="url(#scB8)" />
    </g>
  ),
  hanging: ({x, ly: y = 560, glow = '#FFD59A', floor = 1640}) => (
    <g>
      <line x1={x} x2={x} y1={-10} y2={y - 60} stroke={INK} strokeWidth="4" />
      <polygon points={`${x - 70},${y} ${x + 70},${y} ${x + 420},${floor} ${x - 420},${floor}`} fill={glow} opacity=".1" filter="url(#scB8)" />
      <ellipse cx={x} cy={floor} rx="430" ry="56" fill={glow} opacity=".14" filter="url(#scB8)" />
      <path d={`M${x - 70} ${y} L${x - 26} ${y - 62} L${x + 26} ${y - 62} L${x + 70} ${y} Z`} fill="#0B0D10" />
      <ellipse cx={x} cy={y} rx="60" ry="10" fill={glow} opacity=".9" />
      <circle cx={x} cy={y + 10} r="90" fill={glow} opacity=".22" filter="url(#scB8)" />
    </g>
  ),
  table: ({x, y, s = 1, w = 460, h = 200}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={INK}>
      <rect x={-w / 2} y={-h} width={w} height="18" /><rect x={-w / 2 + 20} y={-h} width="14" height={h} /><rect x={w / 2 - 34} y={-h} width="14" height={h} />
      <line x1={-w / 2} x2={w / 2} y1={-h + 1} y2={-h + 1} stroke="#3A3226" strokeWidth="2" />
    </g>
  ),
  chair: ({x, y, s = 1}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={INK}><rect x="-50" y="-104" width="100" height="14" /><rect x="-46" y="-104" width="10" height="104" /><rect x="36" y="-104" width="10" height="104" /><rect x="-50" y="-250" width="12" height="160" /></g>
  ),
  door: ({x, y, s = 1, glow = '#FFF1D8'}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points="-80,0 80,0 260,240 -260,240" fill={glow} opacity=".14" filter="url(#scB8)" />
      <circle cx="0" cy="-170" r="260" fill={glow} opacity=".16" filter="url(#scB30)" />
      <rect x="-80" y="-340" width="160" height="340" fill={glow} />
      <rect x="-92" y="-352" width="184" height="352" fill="none" stroke={INK} strokeWidth="14" />
    </g>
  ),
  trophy: ({x, y, s = 1}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-130" r="120" fill="#FFD27A" opacity=".18" filter="url(#scB30)" />
      <rect x="-50" y="-30" width="100" height="30" fill="#1A1408" /><rect x="-12" y="-80" width="24" height="52" fill="#2A200C" />
      <path d="M-56 -200 L56 -200 Q54 -100 0 -80 Q-54 -100 -56 -200 Z" fill="#3A2C10" stroke="#E8C06A" strokeWidth="4" />
      <path d="M-56 -184 Q-96 -180 -82 -140 Q-74 -122 -44 -118 M56 -184 Q96 -180 82 -140 Q74 -122 44 -118" stroke="#E8C06A" strokeWidth="6" fill="none" />
    </g>
  ),
  podium: ({x, y, s = 1, h = 220}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-180" y={-h} width="360" height={h} fill="#07090C" /><rect x="-180" y={-h} width="360" height="6" fill="#4A5260" /></g>
  ),
  monitor: ({x, y, s = 1, glow = '#9CC4FF'}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points="-110,-200 110,-200 -260,10 -400,10" fill={glow} opacity=".08" filter="url(#scB8)" />
      <rect x="-12" y="-40" width="24" height="40" fill={INK} /><rect x="-60" y="-6" width="120" height="6" fill={INK} />
      <rect x="-130" y="-210" width="260" height="170" rx="6" fill={INK} /><rect x="-120" y="-200" width="240" height="150" fill={glow} opacity=".85" />
      <circle cx="0" cy="-125" r="200" fill={glow} opacity=".12" filter="url(#scB30)" />
    </g>
  ),
  rain: ({d, n = 140}) => (
    <g opacity=".5">
      {Array.from({length: n}, (_, i) => {
        const x = hash(i) * 1300 - 110 + d * 60, y = ((hash(i + 50) * 2100 + d * 2300) % 2100) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 46 + hash(i + 7) * 30} stroke="#A9BCD2" strokeWidth={1 + hash(i + 3) * 1.6} opacity={0.2 + 0.4 * hash(i + 9)} />;
      })}
    </g>
  ),
  spot: ({x = 540, y = 1500, w = 300, glow = '#E8EEF6'}) => (
    <g>
      <polygon points={`${x - 40},-40 ${x + 40},-40 ${x + w},${y} ${x - w},${y}`} fill={glow} opacity=".13" filter="url(#scB8)" />
      <ellipse cx={x} cy={y} rx={w * 1.05} ry={w * 0.16} fill={glow} opacity=".2" filter="url(#scB8)" />
    </g>
  ),
  // ---- topic props (v2.3): scams and crime, history, business, health
  // glow: a soft light behind a figure (back: true) so a silhouette reads on a dark set
  glow: ({x = 540, y, r = 260, ry, color = '#FFC77A', op = 0.3}) => { const h = ry ?? r * 1.1; return <ellipse cx={x} cy={y - h * 0.8} rx={r} ry={h} fill={color} opacity={op} filter="url(#scB40)" />; },
  // phone: a big phone screen as the hero; screen call (an unknown caller ringing) | chat (messages arriving) | transfer (money sent) | warn (a red alert)
  phone: ({x, y, s = 1, d = 0, screen = 'call', glow}) => {
    const g = glow || {call: '#7FE0A8', chat: '#9CC4FF', transfer: '#7FE0A8', warn: '#FF5A4E'}[screen] || '#9CC4FF';
    const buzz = screen === 'call' && Math.sin(d * 3) > 0.2 ? Math.sin(d * 40) * 3 : 0;
    return (
      <g transform={`translate(${(x + buzz).toFixed(1)} ${y}) scale(${s})`}>
        <circle cx="0" cy="-280" r="320" fill={g} opacity=".16" filter="url(#scB40)" />
        <rect x="-150" y="-580" width="300" height="580" rx="40" fill="#0B0E12" stroke="#2A323E" strokeWidth="4" />
        <rect x="-134" y="-560" width="268" height="540" rx="26" fill="#0D141D" />
        <rect x="-40" y="-552" width="80" height="14" rx="7" fill="#000" />
        {screen === 'call' ? (<>
          {[0, 1, 2].map((k) => { const r = (d * 70 + k * 34) % 100; return <circle key={k} cx="0" cy="-410" r={64 + r} fill="none" stroke={g} strokeWidth="3" opacity={0.6 * (1 - r / 100)} />; })}
          <circle cx="0" cy="-410" r="60" fill="#232C38" /><circle cx="0" cy="-428" r="22" fill="#5A6676" /><path d="M-36 -372 Q0 -406 36 -372 Z" fill="#5A6676" />
          <rect x="-80" y="-300" width="160" height="14" rx="7" fill="#8A96A6" /><rect x="-52" y="-272" width="104" height="10" rx="5" fill="#4A5462" />
          <circle cx="-72" cy="-100" r="36" fill="#E0483E" /><circle cx="72" cy="-100" r="36" fill={g} opacity={0.75 + 0.25 * Math.sin(d * 8)} />
        </>) : null}
        {screen === 'chat' ? Array.from({length: 5}, (_, k) => {
          const t = cl(d * 2.4 - k * 0.9), me = k % 2 === 1, w = 150 + hash(k + 4) * 60;
          return <g key={k} opacity={t} transform={`translate(${me ? 118 - w : -118} ${-500 + k * 90 + (1 - t) * 20})`}>
            <rect width={w} height="70" rx="22" fill={me ? g : '#2A3442'} opacity={me ? 0.85 : 1} />
            <rect x="18" y="20" width={w - 50} height="9" rx="4" fill={me ? '#0D141D' : '#9AA6B6'} opacity=".6" /><rect x="18" y="40" width={(w - 50) * 0.6} height="9" rx="4" fill={me ? '#0D141D' : '#9AA6B6'} opacity=".6" />
          </g>;
        }) : null}
        {screen === 'transfer' ? (<>
          <circle cx="0" cy="-390" r="78" fill="none" stroke={g} strokeWidth="8" />
          <path d={`M-36 -392 L-10 -362 L40 -424`} fill="none" stroke={g} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - cl(d * 2 - 0.3)} />
          <rect x="-96" y="-270" width="192" height="30" rx="8" fill="#E8EEF6" opacity=".85" /><rect x="-64" y="-226" width="128" height="10" rx="5" fill="#4A5462" />
          {[0, 1, 2].map((k) => <rect key={k} x="-100" y={-180 + k * 34} width={200 - k * 40} height="10" rx="5" fill="#2A3442" />)}
        </>) : null}
        {screen === 'warn' ? (<>
          <rect x="-134" y="-560" width="268" height="540" rx="26" fill={g} opacity={0.1 + 0.08 * Math.sin(d * 9)} />
          <path d="M0 -480 L96 -312 L-96 -312 Z" fill="none" stroke={g} strokeWidth="12" strokeLinejoin="round" />
          <rect x="-7" y="-438" width="14" height="70" rx="6" fill={g} /><circle cx="0" cy="-344" r="9" fill={g} />
          {[0, 1, 2].map((k) => <rect key={k} x="-100" y={-250 + k * 40} width={200 - k * 50} height="12" rx="6" fill="#4A2A2A" />)}
        </>) : null}
      </g>
    );
  },
  laptop: ({x, y, s = 1, d = 0, glow = '#7FE0A8'}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points="-120,-190 120,-190 360,10 -360,10" fill={glow} opacity=".08" filter="url(#scB8)" />
      <circle cx="0" cy="-110" r="230" fill={glow} opacity=".14" filter="url(#scB30)" />
      <rect x="-134" y="-206" width="268" height="188" rx="6" fill="#0B0E12" />
      <rect x="-122" y="-194" width="244" height="164" fill="#061009" />
      {Array.from({length: 9}, (_, r) => <rect key={r} x={-108 + (r % 3) * 14} y={-182 + r * 17} width={30 + hash(r * 7 + Math.floor(d * 5)) * 150} height="7" fill={glow} opacity=".8" />)}
      <path d="M-166 -18 L166 -18 L182 0 L-182 0 Z" fill={INK} /><rect x="-182" y="-3" width="364" height="4" fill="#2A323E" />
    </g>
  ),
  atm: ({x, y, s = 1, glow = '#9CC4FF'}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-360" r="280" fill={glow} opacity=".14" filter="url(#scB30)" />
      <rect x="-140" y="-640" width="280" height="640" fill="#0B0E12" stroke="#2A323E" strokeWidth="4" />
      <rect x="-140" y="-640" width="280" height="80" fill="#14304F" /><rect x="-96" y="-614" width="192" height="28" rx="6" fill="#C9D6E4" opacity=".7" />
      <rect x="-100" y="-520" width="200" height="140" fill={glow} opacity=".85" /><rect x="-80" y="-500" width="120" height="12" fill="#0D141D" opacity=".5" /><rect x="-80" y="-476" width="80" height="12" fill="#0D141D" opacity=".5" />
      <rect x="-100" y="-350" width="130" height="90" fill="#1A222C" />
      {Array.from({length: 12}, (_, k) => <rect key={k} x={-92 + (k % 3) * 40} y={-342 + Math.floor(k / 3) * 20} width="30" height="13" fill="#3A4452" />)}
      <rect x="48" y="-340" width="44" height="10" fill="#000" /><rect x="-80" y="-220" width="160" height="16" fill="#000" />
    </g>
  ),
  // bars: a cell's bars across the frame, drawn over the figures
  bars: ({y, top = 0, n = 8}) => (
    <g>
      {Array.from({length: n}, (_, k) => { const bx = (k + 0.5) * (1080 / n); return <g key={k}><rect x={bx - 14} y={top} width="28" height={y - top + 300} fill="#0B0D10" /><rect x={bx - 14} y={top} width="7" height={y - top + 300} fill="#5A6270" opacity=".55" /></g>; })}
      <rect x="0" y={top + 300} width="1080" height="28" fill="#0B0D10" /><rect x="0" y={top + 300} width="1080" height="5" fill="#5A6270" opacity=".5" />
    </g>
  ),
  gavel: ({x, y, s = 1, d = 0}) => {
    const k = cl((d - 0.3) / 0.16), a = -46 + 46 * k * k, hit = d > 0.46 ? cl(1 - (d - 0.46) * 2.2) : 0;
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle cx="-20" cy="-30" r={50 + 200 * (1 - hit)} fill="none" stroke="#FFD59A" strokeWidth="5" opacity={hit * 0.7} />
        <rect x="-96" y="-26" width="192" height="26" rx="6" fill="#2A1A0E" /><rect x="-96" y="-26" width="192" height="5" fill="#6A4A2A" />
        <g transform={`rotate(${a.toFixed(1)} 160 -78)`}>
          <rect x="-8" y="-86" width="176" height="16" rx="7" fill="#4A3018" />
          <rect x="-58" y="-124" width="76" height="98" rx="12" fill="#5A3A1E" /><rect x="-58" y="-112" width="76" height="9" fill="#C9A54A" /><rect x="-58" y="-48" width="76" height="9" fill="#C9A54A" />
        </g>
      </g>
    );
  },
  // siren: red and blue police light washing the scene
  siren: ({d = 0, x = 540, y = 760}) => {
    const p = Math.sin(d * 9) > 0;
    return <g style={{mixBlendMode: 'screen'}}><circle cx={x - 360} cy={y} r="560" fill="#E0322E" opacity={p ? 0.3 : 0.05} filter="url(#scB60)" /><circle cx={x + 360} cy={y} r="560" fill="#2E6BFF" opacity={p ? 0.05 : 0.3} filter="url(#scB60)" /></g>;
  },
  // tape: a yellow police line across the frame, over the figures
  tape: ({y = 1420, r = -7, d = 0}) => (
    <g transform={`rotate(${(r + Math.sin(d * 1.3) * 0.6).toFixed(2)} 540 ${y})`}>
      <rect x="-200" y={y - 30} width="1480" height="60" fill="#E2BE22" />
      {Array.from({length: 26}, (_, k) => { const x0 = -200 + k * 60; return <polygon key={k} points={`${x0},${y - 30} ${x0 + 26},${y - 30} ${x0 - 4},${y + 30} ${x0 - 30},${y + 30}`} fill="#0B0D10" />; })}
    </g>
  ),
  cctv: ({x, y = 640, s = 1, d = 0, face}) => (
    <g transform={`translate(${x} ${y}) scale(${face === 'left' ? -s : s} ${s})`}>
      <rect x="-16" y="-44" width="22" height="88" fill="#14181E" /><rect x="0" y="-7" width="56" height="14" fill="#14181E" />
      <g transform={`rotate(${(28 + Math.sin(d * 0.9) * 12).toFixed(1)} 56 0)`}>
        <polygon points="166,-14 166,14 760,300 760,-170" fill="#C9D6E4" opacity=".07" filter="url(#scB8)" />
        <rect x="46" y="-34" width="126" height="62" rx="8" fill="#1A1F27" /><rect x="40" y="-44" width="140" height="14" fill="#232A33" />
        <circle cx="172" cy="-3" r="17" fill="#05070A" stroke="#2A323E" strokeWidth="3" /><circle cx="66" cy="-14" r="5" fill="#FF3B30" opacity={Math.sin(d * 5) > 0 ? 1 : 0.2} />
      </g>
    </g>
  ),
  car: ({x, y, s = 1, d = 0, siren = true, face}) => {
    const p = Math.sin(d * 9) > 0;
    return (
      <g transform={`translate(${x} ${y}) scale(${face === 'left' ? -s : s} ${s})`}>
        <polygon points="270,-70 290,-70 760,-10 760,-170" fill="#FFF1D8" opacity=".1" filter="url(#scB8)" />
        <path d="M-280 -40 L-272 -112 L-130 -126 L-76 -196 L116 -196 L178 -126 L272 -108 L284 -40 Z" fill={INK} />
        <path d="M-60 -182 L-8 -182 L-8 -130 L-104 -130 Z M10 -182 L104 -182 L156 -130 L10 -130 Z" fill="#141C28" />
        <rect x="-272" y="-92" width="556" height="10" fill="#C9D6E4" opacity=".14" />
        {[-170, 180].map((cx, i) => <g key={i}><circle cx={cx} cy="-34" r="48" fill="#05070A" /><circle cx={cx} cy="-34" r="20" fill="#2A323E" /></g>)}
        <rect x="262" y="-96" width="22" height="14" fill="#FFF1D8" />
        {siren ? <><rect x="-44" y="-216" width="44" height="22" rx="4" fill={p ? '#FF4A3E' : '#5A1A16'} /><rect x="0" y="-216" width="44" height="22" rx="4" fill={p ? '#1A2A5A' : '#3E7BFF'} />
          <circle cx={p ? -22 : 22} cy="-206" r="90" fill={p ? '#FF4A3E' : '#3E7BFF'} opacity=".35" filter="url(#scB30)" /></> : null}
      </g>
    );
  },
  coins: ({x, y, s = 1, d = 0, n = 5, grow = true}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="-160" rx="360" ry="240" fill="#FFD27A" opacity=".12" filter="url(#scB30)" />
      {Array.from({length: n}, (_, c) => {
        const h = 4 + c * 3, shown = grow ? Math.max(0, Math.min(h, Math.floor(d * 12) - c * 2)) : h, cx = (c - (n - 1) / 2) * 112;
        return Array.from({length: shown}, (_, k) => <g key={`${c}-${k}`}><ellipse cx={cx} cy={-k * 20 - 8} rx="48" ry="13" fill="#7A5A1A" /><ellipse cx={cx} cy={-k * 20 - 13} rx="48" ry="13" fill="#D7B45A" /><ellipse cx={cx} cy={-k * 20 - 13} rx="30" ry="7" fill="none" stroke="#9A7A2A" strokeWidth="2" /></g>);
      })}
    </g>
  ),
  sack: ({x, y, s = 1}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-76 0 Q-118 -96 -42 -146 L-30 -168 L30 -168 L42 -146 Q118 -96 76 0 Z" fill="#2A2216" /><rect x="-40" y="-176" width="80" height="16" rx="7" fill="#4A3C26" />
      <circle cx="0" cy="-72" r="30" fill="none" stroke="#C9A54A" strokeWidth="7" /><rect x="-4" y="-96" width="8" height="48" fill="#C9A54A" />
    </g>
  ),
  // flag: a waving flag on a pole; colors top to bottom (default red and white)
  flag: ({x, y, s = 1, d = 0, h = 760, w = 320, colors = ['#C8302C', '#ECE6DA']}) => {
    const fh = w * 0.64, top = -h + 10, n = colors.length;
    const pt = (i, off) => { const xx = 6 + (i / 14) * w; return `${xx.toFixed(1)} ${(top + off + Math.sin(xx / 58 - d * 5) * 14 * (xx / w)).toFixed(1)}`; };
    const band = (a, b) => `M${Array.from({length: 15}, (_, i) => pt(i, a)).join(' L')} L${Array.from({length: 15}, (_, i) => pt(14 - i, b)).join(' L')} Z`;
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x="-6" y={-h} width="12" height={h} fill={INK} /><circle cx="0" cy={-h - 8} r="11" fill="#C9A54A" />
        {colors.map((c, k) => <path key={k} d={band((k * fh) / n, ((k + 1) * fh) / n)} fill={c} />)}
      </g>
    );
  },
  mic: ({x, y, s = 1}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={INK}>
      <rect x="-54" y="-8" width="108" height="8" /><rect x="-4" y="-210" width="8" height="204" /><path d="M-4 -210 L22 -240 L28 -234 L4 -206 Z" />
      <rect x="10" y="-284" width="30" height="56" rx="14" transform="rotate(32 25 -256)" fill="#1A1F27" stroke="#4A5260" strokeWidth="3" />
    </g>
  ),
  // map: an old map with a route drawing itself across it
  map: ({x = 540, y = 1180, s = 1, d = 0}) => {
    const p = cl(d * 0.6);
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx="0" cy="0" rx="480" ry="360" fill="#FFD59A" opacity=".1" filter="url(#scB40)" />
        <path d="M-390 -270 L-130 -300 L130 -258 L390 -290 L390 268 L130 298 L-130 258 L-390 288 Z" fill="#CDBB93" />
        <path d="M-130 -300 L-130 258 M130 -258 L130 298" stroke="#A8946C" strokeWidth="3" />
        <path d="M-330 -150 Q-250 -230 -160 -170 Q-80 -120 -150 -50 Q-230 20 -310 -40 Z M40 40 Q120 -40 230 10 Q330 60 260 160 Q160 220 70 150 Q10 100 40 40 Z M150 -200 Q200 -230 250 -190 Q240 -150 190 -150 Z" fill="#A08C62" />
        <path d="M-250 -110 C-120 -10 -60 120 80 90 S260 -60 210 -180" fill="none" stroke="#9C2A22" strokeWidth="7" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - p} />
        <g opacity={cl(p * 4 - 3)}><path d="M196 -196 L224 -164 M224 -196 L196 -164" stroke="#9C2A22" strokeWidth="8" strokeLinecap="round" /></g>
        <circle cx="-250" cy="-110" r="10" fill="#9C2A22" />
        <g transform="translate(300 200)" opacity=".55"><circle r="44" fill="none" stroke="#6A5A3C" strokeWidth="3" /><path d="M0 -52 L8 0 L0 52 L-8 0 Z" fill="#6A5A3C" /></g>
      </g>
    );
  },
  // scroll: an old document (a letter, a decree, a treaty)
  scroll: ({x, y, s = 1}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-230" r="320" fill="#FFD59A" opacity=".12" filter="url(#scB30)" />
      <rect x="-200" y="-430" width="400" height="410" fill="#D9C9A0" />
      {Array.from({length: 11}, (_, k) => <rect key={k} x="-164" y={-396 + k * 32} width={k === 10 ? 150 : 300 + hash(k) * 28} height="9" fill="#6A5A3C" opacity=".55" />)}
      <rect x="-228" y="-452" width="456" height="36" rx="18" fill="#8A7250" /><rect x="-228" y="-34" width="456" height="36" rx="18" fill="#8A7250" />
      <circle cx="122" cy="-84" r="32" fill="#9C2A22" opacity=".85" />
    </g>
  ),
  ship: ({x, y, s = 1, d = 0, sail = '#0E1116'}) => (
    <g transform={`translate(${x} ${(y + Math.sin(d * 1.3) * 6).toFixed(1)}) rotate(${(Math.sin(d * 1.1) * 1.4).toFixed(2)}) scale(${s})`}>
      <path d="M-330 -80 L320 -80 L270 30 L-250 30 Z" fill={INK} /><path d="M-330 -80 L-390 -128 L-300 -80 Z" fill={INK} /><rect x="180" y="-130" width="150" height="54" fill={INK} />
      {[[-150, 600], [20, 680], [190, 520]].map(([mx, mh], i) => (
        <g key={i}>
          <rect x={mx - 6} y={-80 - mh} width="12" height={mh} fill={INK} />
          {[0, 1, 2].map((k) => { const t = -80 - mh + 50 + k * (mh / 3.3), w = 150 - k * 14 - i * 6; return <path key={k} d={`M${mx - w / 2} ${t} Q${mx} ${t + 30} ${mx + w / 2} ${t} L${mx + w / 2 + 8} ${t + mh / 4} Q${mx} ${t + mh / 4 + 26} ${mx - w / 2 - 8} ${t + mh / 4} Z`} fill={sail} stroke="#1E232B" strokeWidth="2" />; })}
          <path d={`M${mx} ${-86 - mh} L${mx + 40} ${-76 - mh + Math.sin(d * 5 + i) * 4} L${mx} ${-66 - mh} Z`} fill="#8A2A22" />
        </g>
      ))}
      <path d="M-390 -128 L-150 -680 M-150 -680 L20 -760 M20 -760 L190 -600" stroke={INK} strokeWidth="3" />
    </g>
  ),
  counter: ({x, y, s = 1, w = 600, h = 230}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#120D08" /><rect x={-w / 2 - 14} y={-h - 16} width={w + 28} height="18" fill="#2A1E12" /><rect x={-w / 2 - 14} y={-h - 16} width={w + 28} height="4" fill="#6A5236" />
      {[0, 1, 2].map((k) => <rect key={k} x={-w / 2 + 30 + k * ((w - 60) / 3)} y={-h + 30} width={(w - 60) / 3 - 20} height={h - 60} fill="none" stroke="#2A1E12" strokeWidth="4" />)}
    </g>
  ),
  bed: ({x, y, s = 1}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-270" y="-196" width="540" height="40" rx="12" fill="#B9C6D0" opacity=".55" />
      <rect x="-280" y="-158" width="560" height="38" fill={INK} /><rect x="-262" y="-122" width="14" height="122" fill={INK} /><rect x="248" y="-122" width="14" height="122" fill={INK} />
      <rect x="-290" y="-300" width="18" height="180" fill={INK} /><rect x="272" y="-240" width="18" height="120" fill={INK} />
    </g>
  ),
  drip: ({x, y, s = 1}) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={INK}>
      <rect x="-4" y="-560" width="8" height="560" /><rect x="-44" y="-6" width="88" height="6" /><rect x="-34" y="-560" width="68" height="6" />
      <rect x="-30" y="-546" width="44" height="86" rx="12" fill="#C9D6E4" opacity=".45" /><path d="M-8 -460 Q-30 -300 -120 -260" stroke="#C9D6E4" strokeWidth="3" fill="none" opacity=".4" />
    </g>
  ),
  // ecg: a heart monitor; flat: the line stops
  ecg: ({x, y, s = 1, d = 0, glow = '#4BE38A', flat}) => {
    const pts = Array.from({length: 121}, (_, i) => {
      const ph = ((((i / 120) * 2 - d * 1.1) % 1) + 1) % 1;
      const v = flat ? 0 : ph < 0.4 ? 0 : ph < 0.44 ? -((ph - 0.4) / 0.04) * 70 : ph < 0.48 ? -70 + ((ph - 0.44) / 0.04) * 110 : ph < 0.52 ? 40 - ((ph - 0.48) / 0.04) * 40 : 0;
      return `${(-136 + i * 2.27).toFixed(1)} ${(-120 + v).toFixed(1)}`;
    });
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle cx="0" cy="-120" r="220" fill={flat ? '#FF5A4E' : glow} opacity=".14" filter="url(#scB30)" />
        <rect x="-160" y="-230" width="320" height="220" rx="12" fill="#0B0E12" stroke="#2A323E" strokeWidth="4" />
        <path d={`M${pts.join(' L')}`} stroke={flat ? '#FF5A4E' : glow} strokeWidth="4" fill="none" />
        <rect x="-4" y="-10" width="8" height="10" fill={INK} />
      </g>
    );
  },
};
export const PROP_NAMES = Object.keys(PROPS);

// ------------------------------------------------------------------------------------------------ skies
const SKIES = {
  night: ['#02040A', '#0A1220', '#1A2638'],
  dusk: ['#1A110C', '#5A3420', '#D9904E'],
  dawn: ['#18202E', '#4A5468', '#C9A58C'],
  day: ['#4E6276', '#93A6B6', '#D7D2C6'],
};
export const Sky = ({id, time = 'night', y0 = 0, y1 = 1920}) => {
  const c = SKIES[time] || SKIES.night;
  return (
    <>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset=".62" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient></defs>
      <rect x="0" y={y0} width="1080" height={y1 - y0} fill={`url(#${id})`} />
    </>
  );
};
export const Stars = ({d, n = 90, h = 900, seed = 0}) => Array.from({length: n}, (_, i) => (
  <circle key={i} cx={hash(i + seed) * 1080} cy={hash(i + seed + 300) * h} r={0.8 + hash(i + seed + 600) ** 3 * 2.4} fill="#EAF0FF"
    opacity={(0.3 + 0.5 * hash(i + seed + 900)) * (0.7 + 0.3 * Math.sin(d * (1 + hash(i + 50) * 3) + i))} />
));
export const Skyline = ({y, h, n, fill, lit = 0.25, seed = 0, d = 0, win = '#FFD59A'}) => {
  let x = -20;
  const out = [];
  for (let i = 0; x < 1100 && i < n; i++) {
    const w = 70 + hash(i + seed) * 120, bh = h * (0.35 + hash(i + seed + 40) * 0.65);
    out.push(<rect key={`b${i}`} x={x} y={y - bh} width={w} height={bh + 4} fill={fill} />);
    const cols = Math.floor(w / 22), rows = Math.floor(bh / 30);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = i * 97 + r * 13 + c;
      if (hash(k + seed) > lit) continue;
      out.push(<rect key={`w${k}`} x={x + 8 + c * 22} y={y - bh + 10 + r * 30} width="9" height="13" fill={win} opacity={(0.35 + 0.5 * hash(k + 5)) * (hash(k + 8) > 0.92 ? 0.6 + 0.4 * Math.sin(d * 2 + k) : 1)} />);
    }
    x += w + 6;
  }
  return <g>{out}</g>;
};

// ------------------------------------------------------------------------------------------------ sets
// each set: ({d, time}) => {back, front, floor, s}; the figures and props are drawn between back and front
export const SETS = {
  street: ({d}) => {
    const fog = (d * 16) % 1600;
    return {floor: 1428, s: 1.08, x: 0.685, back: (
      <>
        <defs>
          <linearGradient id="scStSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#020407" /><stop offset=".6" stopColor="#0A1018" /><stop offset=".73" stopColor="#0C121A" /><stop offset=".74" stopColor="#040507" /><stop offset="1" stopColor="#010202" /></linearGradient>
          <radialGradient id="scStGlow"><stop offset="0" stopColor="#FFF1D6" stopOpacity="1" /><stop offset=".12" stopColor="#FFE0A8" stopOpacity=".55" /><stop offset=".45" stopColor="#FFD08A" stopOpacity=".12" /><stop offset="1" stopColor="#FFD08A" stopOpacity="0" /></radialGradient>
          <linearGradient id="scStCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE6B8" stopOpacity=".34" /><stop offset="1" stopColor="#FFE6B8" stopOpacity=".05" /></linearGradient>
          <radialGradient id="scStPool"><stop offset="0" stopColor="#FFDCA4" stopOpacity=".5" /><stop offset=".6" stopColor="#FFDCA4" stopOpacity=".12" /><stop offset="1" stopColor="#FFDCA4" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#scStSky)" />
        {[[120, 1318, 9, '#FFC98A'], [210, 1330, 6, '#9FC4FF'], [330, 1322, 7, '#FFD9A0'], [930, 1326, 8, '#FFC98A'], [1010, 1316, 5, '#FFE2B8'], [460, 1334, 4, '#BFD6FF']].map(([x, y, r, c], i) => (
          <circle key={i} cx={x} cy={y} r={r * 2.2} fill={c} opacity={0.22 + 0.06 * Math.sin(d * 1.3 + i)} filter="url(#scB8)" />
        ))}
        <rect x="-100" y="1300" width="1280" height="90" fill="#22303F" opacity=".45" filter="url(#scB40)" />
        <polygon points="736,770 784,770 1010,1424 520,1424" fill="url(#scStCone)" filter="url(#scB8)" />
        <ellipse cx="760" cy="1424" rx="330" ry="66" fill="url(#scStPool)" />
        <rect x="862" y="700" width="16" height="740" fill="#010203" />
        <path d="M870 712 Q870 668 826 670 L780 674" stroke="#010203" strokeWidth="10" fill="none" />
        <path d="M730 672 L800 672 L788 734 L742 734 Z" fill="#06080B" />
        <circle cx="764" cy="742" r="250" fill="url(#scStGlow)" />
      </>),
      front: (
        <>
          <ellipse cx={-300 + fog} cy="1380" rx="560" ry="80" fill="#A9BCD2" opacity=".07" filter="url(#scB40)" />
          <ellipse cx={500 + fog * 0.6} cy="1290" rx="480" ry="60" fill="#A9BCD2" opacity=".05" filter="url(#scB40)" />
        </>)};
  },
  road: ({d, time = 'night'}) => {
    const vx = 540, vy = 960;
    const dash = Array.from({length: 9}, (_, i) => {
      const z = ((i / 9 + d * 0.16) % 1);
      const p = z * z, p2 = Math.min(1, (z + 0.035) ** 2);
      const y1 = vy + (1920 - vy) * p, y2 = vy + (1920 - vy) * p2;
      const w1 = 2 + 22 * p, w2 = 2 + 22 * p2;
      return <polygon key={i} points={`${vx - w1 / 2},${y1} ${vx + w1 / 2},${y1} ${vx + w2 / 2},${y2} ${vx - w2 / 2},${y2}`} fill="#C9C2AE" opacity={0.15 + 0.5 * z} />;
    });
    const lamps = Array.from({length: 7}, (_, i) => {
      const z = ((i / 7 + d * 0.05) % 1), p = z * z;
      return [-1, 1].map((sd) => {
        const x = vx + sd * (30 + 760 * p), y = vy + (1920 - vy) * p * 0.98, h = 20 + 760 * p;
        return (
          <g key={`${i}${sd}`} opacity={clamp(z * 3)}>
            <rect x={x - 1 - 4 * p} y={y - h} width={2 + 8 * p} height={h} fill="#020304" />
            <circle cx={x - sd * (6 + 40 * p)} cy={y - h} r={4 + 60 * p} fill="#FFD9A0" opacity={0.5} filter="url(#scB8)" />
            <circle cx={x - sd * (6 + 40 * p)} cy={y - h} r={1.5 + 8 * p} fill="#FFF3DC" />
          </g>
        );
      });
    });
    return {floor: 1520, s: 0.78, x: 0.5, back: (
      <>
        <defs><linearGradient id="scRdRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#151A20" /><stop offset="1" stopColor="#050607" /></linearGradient></defs>
        <Sky id={`scRdSky${time}`} time={time} y1={vy + 2} />
        <rect x="0" y={vy} width="1080" height={1920 - vy} fill="#040506" />
        <polygon points={`${vx - 14},${vy} ${vx + 14},${vy} 1180,1920 -100,1920`} fill="url(#scRdRoad)" />
        <rect x="-100" y={vy - 40} width="1280" height="80" fill="#55657A" opacity=".18" filter="url(#scB40)" />
        {dash}{lamps}
      </>)};
  },
  lake: ({d}) => {
    const sway = Math.sin(d * 0.9) * 6;
    return {floor: 1458, s: 1.3, x: 0.5, back: (
      <>
        <defs>
          <linearGradient id="scLkSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#04070C" /><stop offset=".5" stopColor="#0E1A27" /><stop offset=".56" stopColor="#1A2938" /></linearGradient>
          <linearGradient id="scLkWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#152331" /><stop offset=".35" stopColor="#0A131C" /><stop offset="1" stopColor="#020406" /></linearGradient>
          <radialGradient id="scLkMoon"><stop offset="0" stopColor="#F2F4F0" stopOpacity=".55" /><stop offset=".3" stopColor="#C9D6E4" stopOpacity=".14" /><stop offset="1" stopColor="#C9D6E4" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#scLkSky)" />
        <circle cx="820" cy="360" r="220" fill="url(#scLkMoon)" />
        <circle cx="820" cy="360" r="40" fill="#EEF1EC" />
        <rect x="0" y="1075" width="1080" height="845" fill="url(#scLkWater)" />
        {Array.from({length: 22}, (_, i) => {
          const y = 1092 + i * i * 1.6, w = 30 + i * 9 + 18 * Math.sin(d * 1.7 + i * 1.3);
          return <rect key={i} x={820 - w / 2 + Math.sin(d * 0.8 + i) * 6} y={y} width={w} height={2 + i * 0.25} fill="#DCE5EC" opacity={clamp(0.5 - i * 0.02) * (0.6 + 0.4 * Math.sin(d * 2.3 + i * 2.1))} />;
        })}
        <path d="M0 1080 L0 1010 L40 1000 L60 970 L80 1002 L120 990 L150 948 L176 994 L220 984 L260 1006 L300 980 L330 940 L356 986 L400 996 L470 1010 L540 1018 L620 1012 L680 990 L720 960 L748 992 L800 1000 L860 976 L900 930 L930 980 L980 990 L1030 960 L1080 990 L1080 1080 Z" fill="#03060A" />
        <rect x="-100" y="1040" width="1280" height="70" fill="#5C7389" opacity=".14" filter="url(#scB30)" />
        <polygon points="372,1920 708,1920 598,1452 482,1452" fill="#05080B" />
        <polygon points="482,1452 598,1452 600,1464 480,1464" fill="#0B1117" />
        {[1500, 1560, 1640, 1740, 1860].map((y, i) => <line key={i} x1={lerp(482, 372, (y - 1452) / 468)} x2={lerp(598, 708, (y - 1452) / 468)} y1={y} y2={y} stroke="#0B1015" strokeWidth={2 + i} />)}
      </>),
      front: (
        <g transform={`translate(${sway} 0)`} fill="#010203">
          <path d="M-40 0 Q160 60 280 220 Q300 250 270 240 Q170 120 -40 90 Z" />
          {Array.from({length: 26}, (_, i) => {
            const u = i / 25, x = lerp(-20, 290, u) + hash(i) * 40, y = lerp(30, 250, u * u) + hash(i + 9) * 60;
            return <ellipse key={i} cx={x} cy={y} rx={10 + hash(i + 3) * 14} ry={5 + hash(i + 5) * 6} transform={`rotate(${(hash(i + 7) * 80 - 40).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})`} />;
          })}
        </g>)};
  },
  ridge: ({d}) => ({floor: 1446, s: 0.4, x: 0.66, back: (
    <>
      <defs><linearGradient id="scRgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#02030A" /><stop offset=".6" stopColor="#0A1426" /><stop offset=".78" stopColor="#1B2940" /></linearGradient></defs>
      <rect width="1080" height="1920" fill="url(#scRgSky)" />
      <ellipse cx="560" cy="700" rx="760" ry="150" transform="rotate(-28 560 700)" fill="#7E8FB8" opacity=".16" filter="url(#scB60)" />
      <Stars d={d} n={150} h={1400} />
      <circle cx="250" cy="300" r="64" fill="#F2F0E6" opacity=".25" filter="url(#scB8)" />
      <path d="M250 246 A54 54 0 1 0 250 354 A42 42 0 1 1 250 246 Z" fill="#F4F1E6" />
      <path d="M-20 1920 L-20 1580 Q200 1530 380 1560 Q560 1510 700 1440 Q760 1420 820 1450 Q960 1520 1100 1500 L1100 1920 Z" fill="#020306" />
    </>)}),
  dusk: ({d}) => {
    const wire = (y0, y1, sag) => `M300 ${y0} Q690 ${y0 + sag} 1120 ${y1}`;
    return {floor: 1492, s: 0.42, x: 0.7, back: (
      <>
        <defs><linearGradient id="scDkSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A120E" /><stop offset=".35" stopColor="#4A2E1C" /><stop offset=".62" stopColor="#B8743E" /><stop offset=".72" stopColor="#E0A060" /></linearGradient></defs>
        <rect width="1080" height="1920" fill="url(#scDkSky)" />
        {[[200, 520, 420, 70], [760, 640, 520, 80], [420, 860, 600, 60], [900, 1060, 380, 50]].map(([x, y, rx, ry], i) => (
          <ellipse key={i} cx={x + Math.sin(d * 0.2 + i) * 20 + d * 6} cy={y} rx={rx} ry={ry} fill="#2A1810" opacity=".38" filter="url(#scB30)" />
        ))}
        <rect x="0" y="1500" width="1080" height="420" fill="#140B07" />
        <path d="M0 1500 Q300 1470 560 1490 Q820 1500 1080 1476 L1080 1520 L0 1520 Z" fill="#140B07" />
        <rect x="282" y="840" width="22" height="1100" fill="#0E0805" />
        <rect x="170" y="880" width="250" height="12" fill="#0E0805" />
        <rect x="196" y="950" width="200" height="10" fill="#0E0805" />
        {[180, 250, 340, 410].map((x, i) => <rect key={i} x={x - 4} y={868} width="8" height="14" fill="#0E0805" />)}
        {[[884, 1004, 90], [884, 1050, 110], [954, 1110, 100]].map(([y0, y1, sag], i) => <path key={i} d={wire(y0, y1, sag)} stroke="#0E0805" strokeWidth="3" fill="none" />)}
        {[[560, 0.42], [640, 0.47], [690, 0.49], [820, 0.53]].map(([x, u], i) => {
          const y = (1 - u) * (1 - u) * 884 + 2 * (1 - u) * u * (884 + 90) + u * u * 1004 - 2;
          return <path key={i} d={`M${x - 9} ${y - 10} Q${x} ${y - 20} ${x + 9} ${y - 10} L${x + 5} ${y} L${x - 5} ${y} Z`} fill="#0E0805" />;
        })}
      </>), fill: '#0E0805'};
  },
  crowd: ({d}) => {
    const row = (n, y, s, fill, speed, seed, filter) => Array.from({length: n}, (_, i) => {
      const span = 1080 + 240;
      const x = (((i * span) / n + hash(i + seed) * 60 + d * speed) % span + span) % span - 120;
      return <Fig key={`${seed}-${i}`} pose="walk" x={x} y={y} s={s * (0.92 + hash(i + seed + 1) * 0.16)} fill={fill} filter={filter} d={d} i={i + seed} face={speed < 0 ? 'left' : undefined} />;
    });
    return {floor: 1462, s: 0.86, x: 0.5, back: (
      <>
        <defs><linearGradient id="scCrSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A0E13" /><stop offset=".55" stopColor="#1C232C" /><stop offset=".62" stopColor="#222A33" /><stop offset="1" stopColor="#07090C" /></linearGradient></defs>
        <rect width="1080" height="1920" fill="url(#scCrSky)" />
        <g>{row(11, 1230, 0.52, '#2E3640', -26, 1, 'url(#scB2)')}</g>
        <g>{row(8, 1460, 0.82, '#151A20', 38, 20)}</g>
      </>),
      front: <g>{row(5, 1960, 1.35, '#05070A', -64, 40, 'url(#scB6)')}</g>};
  },
  room: ({d, time = 'night'}) => {
    const sky = SKIES[time] || SKIES.night, light = time === 'night' ? '#AFC6E4' : '#FFD9A6';
    return {floor: 1640, s: 1.25, x: 0.45, back: (
      <>
        <defs>
          <linearGradient id="scRmWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07090C" /><stop offset="1" stopColor="#141A21" /></linearGradient>
          <linearGradient id={`scRmWin${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset=".7" stopColor={sky[1]} /><stop offset="1" stopColor={sky[2]} /></linearGradient>
        </defs>
        <clipPath id="scRmClip"><rect x="600" y="380" width="340" height="580" /></clipPath>
        <rect width="1080" height="1400" fill="url(#scRmWall)" />
        <g clipPath="url(#scRmClip)">
          <rect x="600" y="380" width="340" height="580" fill={`url(#scRmWin${time})`} />
          {time === 'night' ? <><g transform="translate(600 380) scale(.32)"><Stars d={d} n={40} h={900} seed={7} /></g><circle cx="860" cy="470" r="26" fill="#EEF1EC" opacity=".9" /></> : null}
          <g transform="translate(600 0) scale(.32 1)"><Skyline y={960} h={170} n={14} fill="#05070A" lit={0.18} seed={3} d={d} /></g>
        </g>
        <rect x="590" y="370" width="360" height="600" fill="none" stroke="#020304" strokeWidth="22" />
        <rect x="764" y="370" width="12" height="600" fill="#020304" /><rect x="590" y="664" width="360" height="12" fill="#020304" />
        <polygon points="600,960 940,960 760,1640 180,1640" fill={light} opacity=".09" filter="url(#scB8)" />
        <rect y="1400" width="1080" height="520" fill="#06080A" />
        <rect y="1396" width="1080" height="6" fill="#1C232C" />
      </>)};
  },
  // a desk by a tall city window at night: the figure's head and shoulders against the lit skyline, the monitor's light on them
  office: ({d, time = 'night'}) => ({floor: 1760, s: 1.3, x: 0.3, back: (
    <>
      <Sky id={`scOfSky${time}`} time={time} y0={180} y1={1600} />
      <Stars d={d} n={30} h={500} seed={21} />
      <Skyline y={1600} h={820} n={14} fill="#0B1119" lit={0.14} seed={11} d={d} />
      <Skyline y={1600} h={480} n={14} fill="#06090E" lit={0.22} seed={31} d={d} />
      <rect y="0" width="1080" height="180" fill="#05070A" /><rect y="1600" width="1080" height="320" fill="#05070A" />
      {[30, 560, 1050].map((x, i) => <rect key={i} x={x - 12} y="170" width="24" height="1440" fill="#05070A" />)}
      <rect x="0" y="1596" width="1080" height="8" fill="#141B24" />
      <rect x="392" y="1600" width="540" height="18" fill={INK} /><rect x="420" y="1600" width="16" height="160" fill={INK} /><rect x="890" y="1600" width="16" height="160" fill={INK} />
      {PROPS.monitor({x: 660, y: 1600, s: 1})}
      <circle cx="360" cy="1520" r="150" fill="#9CC4FF" opacity=".1" filter="url(#scB30)" />
    </>)}),
  house: ({d, time = 'night'}) => {
    const win = '#FFC77A';
    return {floor: 1720, s: 1.15, x: 0.5, back: (
      <>
        <Sky id={`scHsSky${time}`} time={time} y1={1600} />
        {time === 'night' ? <><Stars d={d} n={80} h={700} seed={40} /><circle cx="840" cy="320" r="44" fill="#EEF1EC" /><circle cx="840" cy="320" r="160" fill="#C9D6E4" opacity=".12" filter="url(#scB30)" /></> : null}
        <path d="M-20 1500 Q260 1440 540 1470 Q820 1490 1100 1450 L1100 1920 L-20 1920 Z" fill="#05070A" />
        <rect x="250" y="1060" width="580" height="500" fill="#07090C" />
        <path d="M200 1080 L540 790 L880 1080 Z" fill="#07090C" /><rect x="690" y="850" width="56" height="140" fill="#07090C" />
        {[[310, 1150], [650, 1150]].map(([x, y], i) => (
          <g key={i}><circle cx={x + 60} cy={y + 70} r="140" fill={win} opacity=".16" filter="url(#scB30)" /><rect x={x} y={y} width="120" height="140" fill={win} opacity={0.85 + 0.1 * Math.sin(d * 1.1 + i)} />
            <rect x={x + 56} y={y} width="8" height="140" fill="#07090C" /><rect x={x} y={y + 66} width="120" height="8" fill="#07090C" /></g>
        ))}
        <rect x="490" y="1360" width="100" height="200" fill={win} />
        <polygon points="490,1560 590,1560 700,1920 380,1920" fill={win} opacity=".12" filter="url(#scB8)" />
        {Array.from({length: 14}, (_, i) => <rect key={i} x={i * 80 - 10} y="1540" width="10" height="90" fill="#030405" />)}
        <rect x="-10" y="1556" width="1100" height="8" fill="#030405" /><rect x="-10" y="1596" width="1100" height="8" fill="#030405" />
      </>)};
  },
  school: ({d, time = 'dawn'}) => ({floor: 1760, s: 1.05, x: 0.5, back: (
    <>
      <Sky id={`scScSky${time}`} time={time} y1={1500} />
      <circle cx="220" cy="560" r="180" fill="#FFE0B8" opacity=".14" filter="url(#scB60)" />
      <rect x="110" y="900" width="860" height="600" fill="#0B0F14" />
      <rect x="90" y="880" width="900" height="34" fill="#070A0E" />
      <path d="M400 880 L540 760 L680 880 Z" fill="#070A0E" />
      <circle cx="540" cy="836" r="34" fill="#C9C2AE" opacity=".8" /><path d="M540 836 L540 814 M540 836 L556 844" stroke="#0B0F14" strokeWidth="4" />
      {Array.from({length: 12}, (_, k) => {
        const c = k % 6, r = Math.floor(k / 6);
        if (c === 2 || c === 3) return null;
        const x = 160 + c * 132, y = 980 + r * 200, on = hash(k + 2) > 0.45;
        return <rect key={k} x={x} y={y} width="84" height="120" fill={on ? '#FFD59A' : '#141B24'} opacity={on ? 0.7 : 1} />;
      })}
      <rect x="450" y="1230" width="180" height="270" fill="#05070A" />
      {[430, 650].map((x, i) => <rect key={i} x={x} y="1200" width="20" height="300" fill="#141B24" />)}
      <rect x="1000" y="640" width="8" height="860" fill="#05070A" />
      <path d={`M1008 650 Q${1040 + Math.sin(d * 3) * 8} ${660 + Math.sin(d * 4) * 6} 1072 652 L1072 712 Q1040 ${720 + Math.sin(d * 4 + 1) * 6} 1008 710 Z`} fill="#B8332E" />
      <path d="M-20 1500 L1100 1500 L1100 1920 L-20 1920 Z" fill="#06080A" />
      <polygon points="450,1500 630,1500 860,1920 220,1920" fill="#121820" />
      {[[40, 1500, 210], [1040, 1500, 190]].map(([x, y, r], i) => <g key={i} fill="#030405"><rect x={x - 10} y={y - 260} width="20" height="260" /><circle cx={x} cy={y - 300} r={r * 0.6} /><circle cx={x + 50} cy={y - 360} r={r * 0.45} /><circle cx={x - 50} cy={y - 340} r={r * 0.5} /></g>)}
    </>)}),
  stairs: ({d}) => {
    const n = 9, x0 = -60, y0 = 1840, dx = 96, dy = 88; // the door stays under the plate's line (y 0.3)
    return {floor: 1840, s: 0.92, x: 0.5, back: (
      <>
        <defs><radialGradient id="scSrBg" cx=".72" cy=".3" r=".9"><stop offset="0" stopColor="#1A1F28" /><stop offset=".5" stopColor="#090B0F" /><stop offset="1" stopColor="#030405" /></radialGradient></defs>
        <rect width="1080" height="1920" fill="url(#scSrBg)" />
        {PROPS.door({x: 880, y: y0 - n * dy + 2, s: 1})}
        {Array.from({length: n}, (_, i) => (
          <g key={i}>
            <rect x={x0 + i * dx} y={y0 - (i + 1) * dy} width={1200} height={dy + 2} fill={i % 2 ? '#07090C' : '#090C10'} />
            <rect x={x0 + i * dx} y={y0 - (i + 1) * dy} width={1200} height="4" fill="#FFF1D8" opacity={0.08 + 0.3 * (i / n)} />
          </g>
        ))}
      </>), step: (k) => ({x: (x0 + (k + 0.5) * dx) / 1080, y: y0 - (k + 1) * dy})};
  },
  stage: ({d}) => ({floor: 1500, s: 1.15, x: 0.5, back: (
    <>
      <defs><radialGradient id="scSgBg" cx=".5" cy=".55" r=".8"><stop offset="0" stopColor="#11141A" /><stop offset="1" stopColor="#020304" /></radialGradient></defs>
      <rect width="1080" height="1920" fill="url(#scSgBg)" />
      <rect y="1500" width="1080" height="420" fill="#040506" />
      {PROPS.spot({x: 540, y: 1500, w: 320})}
      {Array.from({length: 26}, (_, i) => <circle key={i} cx={540 + (hash(i) - 0.5) * 420 + Math.sin(d * 0.6 + i) * 14} cy={200 + ((hash(i + 3) * 1300 + d * 20) % 1300)} r={1.5 + hash(i + 5) * 2} fill="#E8EEF6" opacity={0.15 + 0.3 * hash(i + 8)} />)}
    </>)}),
  city: ({d, time = 'night'}) => ({floor: 1500, s: 0.9, x: 0.5, back: (
    <>
      <Sky id={`scCtSky${time}`} time={time} y1={1500} />
      {time === 'night' ? <Stars d={d} n={60} h={600} seed={60} /> : null}
      <Skyline y={1500} h={900} n={14} fill="#0C121A" lit={0.14} seed={50} d={d} />
      <Skyline y={1500} h={560} n={14} fill="#070A10" lit={0.22} seed={70} d={d} />
      <ellipse cx="390" cy="1330" rx="300" ry="230" fill="#5A7498" opacity=".42" filter="url(#scB40)" />
      <rect x="-20" y="1500" width="1120" height="420" fill="#020304" />
      <rect x="-20" y="1496" width="1120" height="8" fill="#2A323E" />
      <rect x="880" y="1180" width="8" height="320" fill="#020304" /><circle cx="884" cy="1176" r="5" fill="#FF4A4A" opacity={0.5 + 0.5 * Math.sin(d * 3)} />
    </>)}),
  // ---- topic sets (v2.3)
  // alley: a dark back street, one lit door at the end, wet ground (crime, a deal, someone hiding)
  alley: ({d}) => ({floor: 1700, s: 1.1, x: 0.5, back: (
    <>
      <Sky id="scAlSky" time="night" y1={700} />
      <Stars d={d} n={30} h={500} seed={81} />
      <polygon points="-10,-10 380,560 380,1460 -10,1930" fill="#0A0D11" /><polygon points="1090,-10 700,560 700,1460 1090,1930" fill="#0B0E12" />
      {Array.from({length: 16}, (_, k) => { const Y = k * 130; const yl = 560 + (Y / 1920) * 900; return <g key={k} stroke="#11161C" strokeWidth="3"><line x1="-10" y1={Y} x2="380" y2={yl} /><line x1="1090" y1={Y} x2="700" y2={yl} /></g>; })}
      <rect x="380" y="560" width="320" height="900" fill="#07090C" />
      <rect x="490" y="1180" width="100" height="280" fill="#FFC77A" opacity=".9" /><circle cx="540" cy="1320" r="200" fill="#FFC77A" opacity=".16" filter="url(#scB30)" />
      <circle cx="540" cy="1110" r="10" fill="#FFE2B0" /><circle cx="540" cy="1110" r="70" fill="#FFC77A" opacity=".3" filter="url(#scB8)" />
      {[[110, 760, 1], [220, 1000, 1], [970, 820, -1]].map(([wx, wy, k], i) => <polygon key={i} points={`${wx},${wy} ${wx + 70 * k},${wy + 34} ${wx + 70 * k},${wy + 110} ${wx},${wy + 120}`} fill="#FFD59A" opacity={0.22 + 0.12 * Math.sin(d + i)} />)}
      <polygon points="-10,1930 380,1460 700,1460 1090,1930" fill="#06080A" />
      <polygon points="490,1460 590,1460 720,1930 360,1930" fill="#FFC77A" opacity=".08" filter="url(#scB8)" />
      {Array.from({length: 6}, (_, k) => <ellipse key={k} cx={300 + hash(k + 2) * 480 + Math.sin(d * 0.4 + k) * 30} cy={1500 + hash(k + 7) * 300} rx={160 + hash(k) * 120} ry="40" fill="#8A96A6" opacity=".07" filter="url(#scB30)" />)}
    </>)}),
  // jail: a cell, one high barred window, moonlight on the floor
  jail: ({d}) => ({floor: 1640, s: 1.2, x: 0.45, back: (
    <>
      <defs><linearGradient id="scJlWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#05070A" /><stop offset="1" stopColor="#11161C" /></linearGradient></defs>
      <rect width="1080" height="1920" fill="url(#scJlWall)" />
      {Array.from({length: 22}, (_, r) => <rect key={r} x={r % 2 ? -60 : 0} y={r * 70} width="1200" height="2" fill="#0A0D11" />)}
      <rect x="620" y="820" width="260" height="190" fill="#3A4A62" /><circle cx="750" cy="915" r="170" fill="#AFC6E4" opacity=".22" filter="url(#scB30)" />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={644 + k * 62} y="820" width="14" height="190" fill="#05070A" />)}
      <polygon points="620,1010 880,1010 640,1640 100,1640" fill="#AFC6E4" opacity=".1" filter="url(#scB8)" />
      <rect y="1600" width="1080" height="320" fill="#06080A" /><rect y="1596" width="1080" height="5" fill="#1C232C" />
      <ellipse cx="300" cy="1690" rx="300" ry="50" fill="#AFC6E4" opacity=".1" filter="url(#scB8)" />
    </>)}),
  // court: wood panels, the judge's bench at the right (drawn in front, the judge stands behind it)
  court: ({d}) => ({floor: 1720, s: 1.15, x: 0.26, back: (
    <>
      <defs><linearGradient id="scCoWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A0705" /><stop offset="1" stopColor="#1A120A" /></linearGradient></defs>
      <rect width="1080" height="1920" fill="url(#scCoWall)" />
      {Array.from({length: 8}, (_, k) => <rect key={k} x={k * 140} y="300" width="120" height="1300" fill="#130D08" stroke="#22170E" strokeWidth="3" />)}
      <circle cx="770" cy="760" r="260" fill="#FFD59A" opacity=".14" filter="url(#scB40)" />
      <g transform="translate(770 740)" stroke="#C9A54A" strokeWidth="6" fill="none"><circle r="110" opacity=".6" /><line x1="0" y1="-70" x2="0" y2="70" /><line x1="-70" y1="-40" x2="70" y2="-40" /><path d="M-70 -40 L-92 20 L-48 20 Z M70 -40 L48 20 L92 20 Z" /><line x1="-30" y1="70" x2="30" y2="70" /></g>
      <rect y="1600" width="1080" height="320" fill="#0A0705" /><rect y="1596" width="1080" height="5" fill="#3A2614" />
      <polygon points="200,0 340,0 520,1700 0,1700" fill="#FFD59A" opacity=".08" filter="url(#scB8)" />
      <ellipse cx="270" cy="1720" rx="260" ry="50" fill="#FFD59A" opacity=".14" filter="url(#scB8)" />
    </>), front: (
    <>
      <rect x="470" y="980" width="620" height="640" fill="#1A110A" /><rect x="456" y="964" width="640" height="22" fill="#3A2614" /><rect x="456" y="964" width="640" height="4" fill="#8A6A44" />
      {[0, 1, 2].map((k) => <rect key={k} x={510 + k * 190} y="1030" width="150" height="520" fill="none" stroke="#2A1C10" strokeWidth="5" />)}
    </>)}),
  // sea: open water to the horizon; dusk = a low sun and its road of light, night = the moon
  sea: ({d, time = 'dusk'}) => {
    const sun = time === 'night' ? '#E8EEF6' : '#F2B36A';
    return {floor: 1330, s: 0.9, x: 0.5, back: (
      <>
        <Sky id={`scSeSky${time}`} time={time} y1={1190} />
        {time === 'night' ? <Stars d={d} n={70} h={900} seed={90} /> : null}
        <circle cx="540" cy={time === 'night' ? 520 : 1150} r={time === 'night' ? 46 : 110} fill={sun} opacity=".95" />
        <circle cx="540" cy={time === 'night' ? 520 : 1150} r="320" fill={sun} opacity=".18" filter="url(#scB60)" />
        <defs><linearGradient id="scSeWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141A22" /><stop offset="1" stopColor="#020304" /></linearGradient></defs>
        <rect y="1188" width="1080" height="740" fill="url(#scSeWater)" />
        {Array.from({length: 46}, (_, k) => { const yy = 1196 + (k / 46) ** 1.6 * 720; const w = 30 + (yy - 1190) * 0.5 * hash(k + 3); return <rect key={k} x={540 - w / 2 + Math.sin(d * 1.6 + k) * 18} y={yy} width={w} height={2 + (yy - 1190) / 120} fill={sun} opacity={0.5 * (1 - (yy - 1190) / 760)} />; })}
        {Array.from({length: 30}, (_, k) => { const yy = 1220 + hash(k + 40) * 680; return <rect key={`w${k}`} x={((hash(k) * 1300 + d * 22 * (1 + hash(k + 9))) % 1300) - 110} y={yy} width={60 + (yy - 1190) * 0.3} height="3" fill="#2A3442" opacity=".7" />; })}
      </>)};
  },
  // temple: a stepped stone temple against the dawn, mist at its foot
  temple: ({d, time = 'dawn'}) => ({floor: 1740, s: 0.8, x: 0.5, back: (
    <>
      <Sky id={`scTpSky${time}`} time={time} y1={1500} />
      <circle cx="540" cy="900" r="420" fill="#FFE0B8" opacity=".14" filter="url(#scB60)" />
      <path d="M-20 1280 Q200 1180 420 1260 Q640 1200 860 1250 Q980 1220 1100 1260 L1100 1500 L-20 1500 Z" fill="#1A2030" opacity=".8" />
      <g fill="#07090C">
        <rect x="150" y="1300" width="780" height="200" /><rect x="220" y="1170" width="640" height="140" /><rect x="290" y="1050" width="500" height="130" /><rect x="360" y="950" width="360" height="110" />
        <path d="M400 952 L430 880 L460 880 L480 800 L510 800 L540 640 L570 800 L600 800 L620 880 L650 880 L680 952 Z" />
        {[[180, 1300, 7, 110], [250, 1170, 6, 102], [320, 1050, 5, 90], [390, 950, 4, 76]].map(([x0, yy, n, gap], r) => Array.from({length: n}, (_, k) => <path key={`${r}-${k}`} d={`M${x0 + k * gap} ${yy} Q${x0 + k * gap} ${yy - 44} ${x0 + k * gap + 22} ${yy - 52} Q${x0 + k * gap + 44} ${yy - 44} ${x0 + k * gap + 44} ${yy} Z`} />))}
      </g>
      <rect x="505" y="950" width="70" height="550" fill="#1A2030" opacity=".7" />
      {Array.from({length: 7}, (_, k) => <ellipse key={k} cx={((hash(k) * 1400 + d * 18) % 1400) - 160} cy={1420 + hash(k + 5) * 90} rx={240 + hash(k + 2) * 160} ry="46" fill="#C9C2B4" opacity=".14" filter="url(#scB30)" />)}
      <rect y="1500" width="1080" height="420" fill="#05070A" /><polygon points="490,1500 590,1500 780,1920 300,1920" fill="#161D27" /><ellipse cx="540" cy="1700" rx="300" ry="180" fill="#C9C2B4" opacity=".1" filter="url(#scB30)" />
      {[[70, 1500], [1010, 1500]].map(([px, py], i) => <g key={i} fill="#030405"><rect x={px - 7} y={py - 420} width="14" height="420" transform={`rotate(${i ? -4 : 4} ${px} ${py})`} />{[-60, -20, 20, 60].map((a, k) => <path key={k} d={`M${px} ${py - 420} Q${px + a * 2.4} ${py - 470 + Math.abs(a)} ${px + a * 3.4} ${py - 380 + Math.abs(a) * 0.6}`} stroke="#030405" strokeWidth="14" fill="none" />)}</g>)}
    </>)}),
  // palace: a royal hall (a wide layered roof on pillars), lanterns, warm light inside
  palace: ({d, time = 'dusk'}) => ({floor: 1660, s: 1.0, x: 0.5, back: (
    <>
      <Sky id={`scPlSky${time}`} time={time} y1={1500} />
      {time === 'night' ? <Stars d={d} n={60} h={700} seed={95} /> : null}
      <path d="M-20 1300 Q300 1250 540 1280 Q800 1300 1100 1250 L1100 1520 L-20 1520 Z" fill="#0A0E14" />
      <ellipse cx="540" cy="1260" rx="420" ry="200" fill="#FFC77A" opacity=".18" filter="url(#scB40)" />
      <rect x="170" y="1080" width="740" height="420" fill="#2A1A0C" opacity=".85" />
      <g fill="#07090C">
        <path d="M40 1090 L270 940 L400 700 L680 700 L810 940 L1040 1090 L1010 1100 L540 1060 L70 1100 Z" />
        <path d="M380 700 L540 600 L700 700 Z" /><rect x="430" y="930" width="220" height="14" fill="#1A1208" />
        {[200, 400, 680, 880].map((x, i) => <rect key={i} x={x - 16} y="1070" width="32" height="430" />)}
        <rect x="90" y="1500" width="900" height="40" /><rect x="60" y="1540" width="960" height="40" />
      </g>
      {[300, 780].map((x, i) => <g key={i}><line x1={x} y1="1070" x2={x} y2="1170" stroke="#07090C" strokeWidth="3" /><rect x={x - 22} y="1170" width="44" height="60" rx="10" fill="#FFB860" opacity={0.85 + 0.1 * Math.sin(d * 2 + i)} /><circle cx={x} cy="1200" r="90" fill="#FFB860" opacity=".28" filter="url(#scB30)" /></g>)}
      <rect y="1580" width="1080" height="340" fill="#05070A" />
      <ellipse cx="540" cy="1650" rx="560" ry="110" fill="#FFC77A" opacity=".16" filter="url(#scB30)" />
    </>)}),
  // colonial: an old colonial building with columns, gas lamps, a cobbled street
  colonial: ({d, time = 'dusk'}) => ({floor: 1720, s: 0.95, x: 0.5, back: (
    <>
      <Sky id={`scClSky${time}`} time={time} y1={1520} />
      <g fill="#0B0E12">
        <rect x="110" y="880" width="860" height="640" /><path d="M90 884 L540 650 L990 884 Z" /><rect x="80" y="876" width="920" height="22" fill="#141A21" />
        <rect x="420" y="560" width="240" height="120" /><path d="M400 566 L540 470 L680 566 Z" />
      </g>
      {Array.from({length: 8}, (_, k) => <g key={k}><rect x={150 + k * 108} y="900" width="34" height="600" fill="#1A212A" /><rect x={142 + k * 108} y="900" width="50" height="16" fill="#232B36" /></g>)}
      {Array.from({length: 7}, (_, k) => { const on = hash(k + 11) > 0.4; return <rect key={k} x={196 + k * 108} y="980" width="50" height="200" rx="25" fill={on ? '#FFD59A' : '#11161C'} opacity={on ? 0.55 : 1} />; })}
      <rect x="490" y="1290" width="100" height="210" fill="#FFC77A" opacity=".85" /><circle cx="540" cy="1400" r="200" fill="#FFC77A" opacity=".16" filter="url(#scB30)" />
      <rect x="90" y="1500" width="900" height="30" fill="#141A21" />
      {[70, 1010].map((x, i) => <g key={i}><rect x={x - 6} y="1260" width="12" height="460" fill="#05070A" /><rect x={x - 22} y="1220" width="44" height="50" fill="#05070A" /><rect x={x - 14} y="1230" width="28" height="32" fill="#FFC77A" /><circle cx={x} cy="1246" r="110" fill="#FFC77A" opacity=".25" filter="url(#scB30)" /></g>)}
      <rect y="1520" width="1080" height="400" fill="#06080A" />
      {Array.from({length: 9}, (_, r) => <rect key={r} x="0" y={1540 + r * r * 5 + r * 14} width="1080" height="2" fill="#11161C" />)}
      <polygon points="470,1530 610,1530 900,1920 180,1920" fill="#FFC77A" opacity=".1" filter="url(#scB8)" />
    </>)}),
  // field: a battlefield at dusk: smoke, fires on the horizon, broken trees, wire
  field: ({d, time = 'dusk'}) => ({floor: 1600, s: 0.95, x: 0.5, back: (
    <>
      <Sky id={`scFdSky${time}`} time={time} y1={1420} />
      {Array.from({length: 5}, (_, k) => <ellipse key={k} cx={100 + k * 220 + Math.sin(d * 0.7 + k) * 20} cy="1380" rx="160" ry="60" fill="#E06A2A" opacity={0.25 + 0.1 * Math.sin(d * 3 + k)} filter="url(#scB30)" />)}
      {Array.from({length: 9}, (_, k) => <circle key={k} cx={hash(k) * 1080 + d * 14} cy={1300 - ((d * 30 + k * 120) % 900)} r={120 + hash(k + 3) * 160} fill="#2A2420" opacity=".45" filter="url(#scB40)" />)}
      <path d="M-20 1420 Q150 1380 300 1410 Q480 1440 640 1400 Q820 1370 1100 1420 L1100 1920 L-20 1920 Z" fill="#050607" />
      {[[160, 1400, 260], [880, 1390, 320]].map(([tx, ty, th], i) => <g key={i} stroke="#050607" strokeWidth="14" fill="none" strokeLinecap="round"><path d={`M${tx} ${ty} L${tx + 10} ${ty - th}`} /><path d={`M${tx + 6} ${ty - th * 0.6} L${tx + 70} ${ty - th * 0.85}`} /><path d={`M${tx + 8} ${ty - th * 0.75} L${tx - 50} ${ty - th}`} /></g>)}
      {Array.from({length: 7}, (_, k) => <rect key={k} x={k * 170 - 10} y="1560" width="8" height="90" fill="#030405" />)}
      <path d={`M-20 1580 ${Array.from({length: 24}, (_, k) => `Q${k * 48 + 12} ${1570 + (k % 2) * 22} ${k * 48 + 24} 1584`).join(' ')}`} stroke="#14181E" strokeWidth="3" fill="none" />
    </>), front: <g>{Array.from({length: 4}, (_, k) => <ellipse key={k} cx={((hash(k + 20) * 1500 + d * 40) % 1500) - 200} cy={1820 + hash(k) * 80} rx="320" ry="90" fill="#1A1614" opacity=".55" filter="url(#scB30)" />)}</g>}),
  // market: a row of night stalls under string lights (trade, a market, small business)
  market: ({d, time = 'night'}) => ({floor: 1700, s: 1.05, x: 0.5, back: (
    <>
      <Sky id={`scMkSky${time}`} time={time} y1={1300} />
      {time === 'night' ? <Stars d={d} n={40} h={600} seed={99} /> : null}
      <Skyline y={1300} h={400} n={14} fill="#080B10" lit={0.12} seed={44} d={d} />
      {[[-40, '#5A2A22'], [370, '#24384A'], [780, '#4A3A1E']].map(([sx, c], i) => (
        <g key={i}>
          <rect x={sx} y="1060" width="340" height="480" fill="#0E0B08" />
          <rect x={sx + 10} y="1100" width="320" height="300" fill="#FFC77A" opacity=".16" />
          {Array.from({length: 4}, (_, r) => Array.from({length: 6}, (_, c2) => <rect key={`${r}-${c2}`} x={sx + 30 + c2 * 48} y={1150 + r * 60} width="34" height="40" fill={['#6A4A2A', '#7A3A2A', '#4A5A3A', '#8A6A3A'][(r + c2 + i) % 4]} opacity=".85" />))}
          <path d={`M${sx - 20} 1000 L${sx + 360} 1000 L${sx + 360} 1060 ${Array.from({length: 6}, (_, k) => `Q${sx + 360 - k * 63.3 - 31} 1100 ${sx + 360 - (k + 1) * 63.3} 1060`).join(' ')} Z`} fill={c} />
          <rect x={sx} y="1400" width="340" height="140" fill="#140F0A" /><rect x={sx} y="1400" width="340" height="5" fill="#6A5236" />
        </g>
      ))}
      <path d="M-20 900 Q270 1000 540 920 Q810 1000 1100 900" stroke="#05070A" strokeWidth="3" fill="none" />
      {Array.from({length: 18}, (_, k) => { const a = k < 9 ? [-20, 900, 270, 1000, 540, 920] : [540, 920, 810, 1000, 1100, 900], u = ((k % 9) + 0.5) / 9, q = (i0) => (1 - u) ** 2 * a[i0] + 2 * (1 - u) * u * a[i0 + 2] + u * u * a[i0 + 4], xx = q(0), yy = q(1); return <g key={k}><circle cx={xx} cy={yy + 8} r="7" fill="#FFD59A" opacity={0.7 + 0.3 * Math.sin(d * 3 + k)} /><circle cx={xx} cy={yy + 8} r="30" fill="#FFD59A" opacity=".2" filter="url(#scB8)" /></g>; })}
      <rect y="1540" width="1080" height="380" fill="#06080A" />
      <ellipse cx="540" cy="1690" rx="620" ry="140" fill="#FFC77A" opacity=".13" filter="url(#scB30)" />
    </>)}),
  // shop: a shopfront, shelves of goods behind the opening (a warung, a store)
  shop: ({d, time = 'night'}) => ({floor: 1760, s: 1.1, x: 0.5, back: (
    <>
      <Sky id={`scShSky${time}`} time={time} y1={1000} />
      <rect y="560" width="1080" height="1100" fill="#0B0E12" />
      <rect x="140" y="860" width="800" height="700" fill="#2A1E12" /><circle cx="540" cy="1150" r="360" fill="#FFC77A" opacity=".2" filter="url(#scB60)" />
      {Array.from({length: 4}, (_, r) => <g key={r}><rect x="160" y={940 + r * 140} width="760" height="10" fill="#140E08" />{Array.from({length: 13}, (_, c) => <rect key={c} x={176 + c * 57} y={940 + r * 140 - 34 - hash(r * 13 + c) * 40} width="40" height={34 + hash(r * 13 + c) * 40} fill={['#7A3A2A', '#3A5A6A', '#8A7A3A', '#5A6A3A', '#6A4A5A'][(r * 3 + c) % 5]} opacity=".8" />)}</g>)}
      <rect x="120" y="640" width="840" height="120" fill="#141A21" />
      <path d={`M100 760 L980 760 L980 820 ${Array.from({length: 10}, (_, k) => `Q${980 - k * 88 - 44} 870 ${980 - (k + 1) * 88} 820`).join(' ')} Z`} fill="#7A2A22" />
      {Array.from({length: 5}, (_, k) => <rect key={k} x={100 + k * 176} y="760" width="88" height="60" fill="#E8E2D4" opacity=".75" />)}
      <rect y="1560" width="1080" height="360" fill="#06080A" />
      <polygon points="140,1560 940,1560 1080,1920 0,1920" fill="#FFC77A" opacity=".06" filter="url(#scB8)" />
    </>)}),
  // factory: saw-tooth roofs and chimneys with smoke rising
  factory: ({d, time = 'dusk'}) => ({floor: 1680, s: 0.9, x: 0.5, back: (
    <>
      <Sky id={`scFaSky${time}`} time={time} y1={1440} />
      {Array.from({length: 10}, (_, k) => { const c = k % 2 ? 890 : 750, t = ((d * 0.25 + k * 0.1) % 1); return <circle key={k} cx={c + t * 160 + Math.sin(t * 6 + k) * 20} cy={760 - t * 700} r={50 + t * 170} fill="#3A3634" opacity={0.5 * (1 - t)} filter="url(#scB30)" />; })}
      <g fill="#07090C">
        <rect x="720" y="700" width="60" height="700" /><rect x="860" y="800" width="56" height="600" />
        <path d={`M40 1440 L40 1180 ${Array.from({length: 6}, (_, k) => `L${40 + k * 160} 1080 L${40 + (k + 1) * 160} 1180`).join(' ')} L1000 1440 Z`} />
      </g>
      {Array.from({length: 12}, (_, k) => <rect key={`w${k}`} x={80 + k * 76} y="1260" width="40" height="60" fill={hash(k + 30) > 0.35 ? '#FFD59A' : '#11161C'} opacity=".6" />)}
      <rect y="1440" width="1080" height="480" fill="#05070A" />
      {Array.from({length: 28}, (_, k) => <rect key={`f${k}`} x={k * 40} y="1520" width="6" height="120" fill="#0E1218" />)}<rect y="1530" width="1080" height="5" fill="#0E1218" /><rect y="1600" width="1080" height="5" fill="#0E1218" />
    </>)}),
  // ward: a hospital room, cold light through the blinds
  ward: ({d, time = 'night'}) => ({floor: 1700, s: 1.15, x: 0.5, back: (
    <>
      <defs><linearGradient id="scWdWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060A0C" /><stop offset="1" stopColor="#12191D" /></linearGradient></defs>
      <rect width="1080" height="1920" fill="url(#scWdWall)" />
      <rect x="600" y="420" width="380" height="520" fill={time === 'night' ? '#1E2C3C' : '#9FB4C4'} />
      {Array.from({length: 13}, (_, k) => <rect key={k} x="600" y={430 + k * 40} width="380" height="22" fill="#0A1014" opacity=".9" />)}
      <polygon points="600,940 980,940 860,1700 120,1700" fill="#CFE8F0" opacity=".06" filter="url(#scB8)" />
      <circle cx="400" cy="160" r="260" fill="#CFE8F0" opacity=".12" filter="url(#scB40)" /><rect x="280" y="150" width="240" height="14" fill="#CFE8F0" opacity=".6" />
      <rect x="20" y="360" width="460" height="8" fill="#1A2428" />
      <rect x="40" y="368" width="400" height="1170" fill="#14232A" />
      {Array.from({length: 8}, (_, k) => <rect key={k} x={52 + k * 50 + Math.sin(d * 0.6 + k) * 3} y="368" width="18" height="1170" fill="#0A1418" opacity=".8" />)}
      <rect y="1640" width="1080" height="280" fill="#070A0C" /><rect y="1636" width="1080" height="5" fill="#1C262A" />
    </>)}),
};
export const SET_NAMES = Object.keys(SETS);

// ------------------------------------------------------------------------------------------------ ready scenes
// presets = compositions; the old six keep their look
export const PRESETS = {
  lamp: {set: 'street', who: [{pose: 'stand', x: 0.685}]},
  lake: {set: 'lake', who: [{pose: 'back', x: 0.5}]},
  crowd: {set: 'crowd', who: [{pose: 'stand', x: 0.5, glow: '#B81A26'}]},
  road: {set: 'road', who: [{pose: 'walk', x: 0.5}]},
  sky: {set: 'ridge', who: [{pose: 'stand', x: 0.66}]},
  pole: {set: 'dusk', who: [{pose: 'stand', x: 0.7}]},
  behind: {set: 'road', who: [{pose: 'walk', x: 0.44, y: 1110, s: 0.3, face: 'left'}, {pose: 'walk', x: 0.52, y: 1090, s: 0.27}, {pose: 'walk', x: 0.58, y: 1130, s: 0.32},
    {pose: 'walk', x: 0.47, y: 1180, s: 0.36}, {pose: 'walk', x: 0.5, y: 1640, s: 0.9, slow: true}]},
  campus: {set: 'school', time: 'dawn', who: [{pose: 'arms', x: 0.5, y: 1780, s: 1.1}], props: [{name: 'cap', x: 0.43, y: 1290, fly: true}]},
  office: {set: 'office', who: [{pose: 'desk', x: 0.3}]},
  home: {set: 'house', who: [{pose: 'stand', x: 0.44, s: 1.1}, {pose: 'child', x: 0.56, s: 1.1, bag: true}]},
  boxes: {set: 'room', who: [{pose: 'sit', x: 0.3, bowed: true}], props: [{name: 'crate', x: 0.3, h: 112, under: true}, {name: 'boxes', x: 0.74, y: 1720, s: 1.15}]},
  stairs: {set: 'stairs', who: [{pose: 'walk', step: 5}]},
  crash: {set: 'stage', who: [{pose: 'kneel', x: 0.47}], props: [{name: 'chart', dir: 'down', back: true}]},
  rise: {set: 'stage', who: [{pose: 'arms', x: 0.5}], props: [{name: 'chart', dir: 'up', back: true}]},
  debt: {set: 'room', time: 'night', who: [{pose: 'give', x: 0.27, s: 1.2}, {pose: 'stand', x: 0.76, s: 1.12, face: 'left'}],
    props: [{name: 'hanging', x: 0.5, ly: 620}, {name: 'table', x: 0.5, w: 320, h: 200, under: true}, {name: 'money', x: 0.5, y: 1440, s: 0.9}]},
  school: {set: 'school', time: 'dawn', who: [{pose: 'child', x: 0.5, y: 1820, s: 1.4, bag: true}]},
  peak: {set: 'stage', who: [{pose: 'stand', x: 0.5, y: 1280}], props: [{name: 'podium', x: 0.5, y: 1500, h: 220, back: true}]},
  fallen: {set: 'stage', who: [{pose: 'kneel', x: 0.47}], props: [{name: 'rain'}]},
  study: {set: 'room', time: 'night', who: [{pose: 'desk', x: 0.3}], props: [{name: 'table', x: 0.6, y: 1640}, {name: 'lamp', x: 0.74, y: 1440, s: 0.9}, {name: 'books', x: 0.52, y: 1440, s: 0.9}]},
  money: {set: 'stage', who: [{pose: 'arms', x: 0.5}], props: [{name: 'bills', n: 22}]},
  rooftop: {set: 'city', who: [{pose: 'stand', x: 0.36, s: 1.15}]},
  trophy: {set: 'stage', who: [{pose: 'stand', x: 0.36}], props: [{name: 'table', x: 0.66, y: 1500, w: 260, h: 230}, {name: 'trophy', x: 0.66, y: 1270, s: 1.1}]},
  // ---- topic scenes (v2.3). Scams and crime:
  scamcall: {set: 'room', time: 'night', who: [{pose: 'phone', x: 0.22, s: 1.3, hat: 'hood'}], props: [{name: 'glow', x: 0.22, color: '#7FE0A8', op: 0.3, r: 240, back: true}, {name: 'phone', screen: 'call', x: 0.68, y: 1580}]},
  scamchat: {set: 'room', time: 'night', who: [{pose: 'sit', x: 0.22, s: 1.35}], props: [{name: 'glow', x: 0.22, color: '#9CC4FF', op: 0.3, r: 240, back: true}, {name: 'crate', x: 0.22, h: 112, under: true}, {name: 'phone', screen: 'chat', x: 0.68, y: 1580}]},
  hacker: {set: 'room', time: 'night', who: [{pose: 'desk', x: 0.3, s: 1.35, hat: 'hood'}], props: [{name: 'glow', x: 0.34, color: '#7FE0A8', op: 0.34, r: 240, back: true}, {name: 'table', x: 0.62, y: 1640}, {name: 'laptop', x: 0.64, y: 1440}]},
  transfer: {set: 'room', time: 'night', who: [{pose: 'phone', x: 0.22, s: 1.3}], props: [{name: 'glow', x: 0.22, color: '#7FE0A8', op: 0.3, r: 240, back: true}, {name: 'phone', screen: 'transfer', x: 0.68, y: 1580}, {name: 'bills', n: 12, s: 0.8}]},
  victim: {set: 'room', time: 'night', who: [{pose: 'sit', x: 0.36, s: 1.4, bowed: true}], props: [{name: 'glow', x: 0.36, color: '#FF5A4E', op: 0.22, r: 280, back: true}, {name: 'crate', x: 0.36, h: 112, under: true}, {name: 'phone', screen: 'warn', x: 0.72, y: 1660, s: 0.42}]},
  alert: {set: 'stage', props: [{name: 'phone', screen: 'warn', x: 0.5, y: 1520, s: 1.15}]},
  arrest: {set: 'alley', who: [{pose: 'cuffed', x: 0.42}, {pose: 'stand', x: 0.6, hat: 'police', face: 'left'}], props: [{name: 'siren', back: true}]},
  police: {set: 'city', who: [{pose: 'stand', x: 0.15, hat: 'police'}], props: [{name: 'siren', back: true}, {name: 'car', x: 0.6, y: 1500, s: 1.05}]},
  jail: {set: 'jail', who: [{pose: 'sit', x: 0.4, s: 1.3, bowed: true}], props: [{name: 'glow', x: 0.4, color: '#AFC6E4', op: 0.26, r: 260, back: true}, {name: 'crate', x: 0.4, h: 112, w: 260, under: true}, {name: 'bars'}]},
  court: {set: 'court', who: [{pose: 'stand', x: 0.71, y: 1100, s: 1.1, face: 'left'}, {pose: 'cuffed', x: 0.22, s: 1.2}], props: [{name: 'gavel', x: 0.89, y: 966, s: 0.8}]},
  crime: {set: 'alley', who: [{pose: 'stand', x: 0.5, y: 1540, s: 0.8, hat: 'police'}], props: [{name: 'siren', back: true}, {name: 'tape', y: 1560}]},
  cctv: {set: 'alley', who: [{pose: 'walk', x: 0.46, hat: 'hood', slow: true}], props: [{name: 'cctv', x: 0.82, y: 760, face: 'left'}]},
  fled: {set: 'alley', who: [{pose: 'walk', x: 0.5, hat: 'hood'}], props: [{name: 'bills', n: 10, s: 0.7}]},
  atm: {set: 'city', who: [{pose: 'stand', x: 0.3, s: 1.05}], props: [{name: 'atm', x: 0.64, y: 1500, s: 0.9}]},
  // history:
  king: {set: 'palace', time: 'dusk', who: [{pose: 'stand', x: 0.5, y: 1500, s: 1.05, hat: 'crown'}, {pose: 'kneel', x: 0.2, s: 0.8}, {pose: 'kneel', x: 0.8, s: 0.8, face: 'left'}]},
  temple: {set: 'temple', time: 'dawn', who: [{pose: 'back', x: 0.5, y: 1940, s: 2.4}]},
  ship: {set: 'sea', time: 'dusk', props: [{name: 'ship', x: 0.56, y: 1300, s: 0.8}]},
  soldiers: {set: 'field', time: 'dusk', who: [{pose: 'march', x: 0.24, hat: 'helmet', s: 0.85, y: 1580}, {pose: 'march', x: 0.5, hat: 'helmet', y: 1610}, {pose: 'march', x: 0.77, hat: 'helmet', s: 1.1, y: 1650}]},
  struggle: {set: 'field', time: 'dusk', who: [{pose: 'fist', x: 0.4, s: 1.15, y: 1650, hat: 'peci'}], props: [{name: 'flag', x: 0.64, y: 1650, h: 900, back: true}]},
  colonial: {set: 'colonial', time: 'dusk', who: [{pose: 'walk', x: 0.36, s: 1.15, y: 1800, hat: 'hat', slow: true}, {pose: 'stand', x: 0.68, hat: 'hat', face: 'left'}]},
  speech: {set: 'stage', who: [{pose: 'read', x: 0.4, hat: 'peci'}], props: [{name: 'flag', x: 0.74, h: 980, w: 240, back: true}, {name: 'mic', x: 0.56}]},
  map: {set: 'stage', props: [{name: 'map', x: 0.5, y: 1160, s: 1.2}]},
  document: {set: 'stage', props: [{name: 'scroll', x: 0.5, y: 1500, s: 1.35}]},
  market: {set: 'market', time: 'night', who: [{pose: 'walk', x: 0.28, s: 1.2, y: 1790, slow: true}, {pose: 'child', x: 0.4, s: 1.2, y: 1790}, {pose: 'stand', x: 0.74, face: 'left'}]},
  // business and work:
  shop: {set: 'shop', time: 'night', who: [{pose: 'stand', x: 0.62, y: 1600, s: 1.0, face: 'left'}, {pose: 'stand', x: 0.18, s: 1.15}], props: [{name: 'counter', x: 0.62, y: 1760, w: 560}]},
  factory: {set: 'factory', time: 'dusk', who: [{pose: 'walk', x: 0.4, s: 1.2, y: 1760, hat: 'helmet', slow: true}, {pose: 'walk', x: 0.68, hat: 'helmet', s: 0.9, y: 1640, face: 'left'}], props: [{name: 'glow', x: 0.5, y: 1760, r: 520, ry: 260, color: '#E8955A', op: 0.22, back: true}]},
  invest: {set: 'stage', props: [{name: 'chart', dir: 'up', back: true}, {name: 'coins', x: 0.5, y: 1500, s: 1.25}]},
  // health:
  hospital: {set: 'ward', time: 'night', who: [{pose: 'lie', x: 0.33, y: 1504}, {pose: 'stand', x: 0.86, s: 1.05, face: 'left'}], props: [{name: 'glow', x: 0.86, color: '#CFE8F0', op: 0.2, r: 200, back: true}, {name: 'bed', x: 0.42, y: 1700, under: true}, {name: 'drip', x: 0.1, y: 1700}, {name: 'ecg', x: 0.66, y: 1300, s: 0.75, back: true}]},
  pulse: {set: 'ward', time: 'night', props: [{name: 'ecg', x: 0.5, y: 1500, s: 2.2}]},
  flatline: {set: 'ward', time: 'night', props: [{name: 'ecg', x: 0.5, y: 1500, s: 2.2, flat: true}]},
};
export const SCENE_NAMES = Object.keys(PRESETS);

// ------------------------------------------------------------------------------------------------ the scene
export const SceneDefs = () => (
  <defs>
    <filter id="scB2"><feGaussianBlur stdDeviation="2.2" /></filter>
    <filter id="scB6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
    <filter id="scB8" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="scB30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
    <filter id="scB40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40" /></filter>
    <filter id="scB60" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60" /></filter>
    <filter id="scGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
  </defs>
);
// Claude-drawn parts (creative mode): a custom_components file can export new places, things, poses and whole pictures,
// and a scene uses them by their export name exactly like kit parts - lib is that registry (CUSTOM, passed by Plate):
//   SetX  = ({d, time}) => ({back, front?, floor, s, x?})       a place, same shape as a kit set
//   PropX = ({x, y, s, d, floor, ...}) => <g>...</g>             a thing (x in px, y = its base)
//   PoseX = {H, head: [x, y], walk?, draw: (a, o) => <>...</>}   a body in the 100-wide unit box, feet at y = H (LIMBS;
//                                                                  a = walk swing, o = the figure's fields + d;
//                                                                  float: true = no ground shadow)
//   DrawX = ({d, spec}) => <>...</>                               a whole 1080 x 1920 picture (SceneDefs filters are there)
const DRAWN = /^(Set|Prop|Pose|Draw)[A-Z0-9_]/;
export const resolveScene = (spec, lib = {}) => {
  if (!spec) return PRESETS.lamp;
  if (typeof spec === 'string') {
    if (PRESETS[spec]) return PRESETS[spec];
    if (SETS[spec] || (/^Set/.test(spec) && lib[spec])) return {set: spec};
    if (/^Draw/.test(spec) && lib[spec]) return {draw: spec};
    return PRESETS.lamp;
  }
  const base = spec.preset ? PRESETS[spec.preset] || {} : {};
  return {...base, ...spec, set: spec.set || base.set || 'stage'};
};
const part = (kit, lib, name) => kit[name] || (DRAWN.test(name || '') ? lib[name] : undefined);
export const Scene = ({spec, d = 0, lib = {}}) => {
  const S = resolveScene(spec, lib);
  if (S.draw) {
    const D = lib[S.draw];
    return <><SceneDefs />{D ? <D d={d} spec={S} /> : null}</>;
  }
  const st = (part(SETS, lib, S.set) || SETS.stage)({d, time: S.time});
  const fig = (w, i) => {
    let x = (w.x ?? st.x ?? 0.5) * 1080, y = w.y ?? st.floor;
    if (w.step != null && st.step) { const p = st.step(w.step); x = p.x * 1080; y = p.y; }
    const s = w.s ?? st.s ?? 1;
    const walkD = w.slow ? d * 0.55 : d;
    return <Fig key={`f${i}`} {...w} pose={part(POSES, lib, w.pose) || w.pose} x={x} y={y} s={s} d={walkD} i={i} fill={w.fill || st.fill || INK} />;
  };
  const prop = (p, i) => {
    const P = part(PROPS, lib, p.name);
    if (!P) return null;
    return <g key={`p${i}`}>{P({...p, x: p.x != null ? p.x * 1080 : undefined, y: p.y ?? st.floor, floor: st.floor, d})}</g>;
  };
  const props = S.props || [];
  return (
    <>
      <SceneDefs />
      {st.back}
      {props.filter((p) => p.back).map(prop)}
      {props.filter((p) => p.under).map(prop)}
      {(S.who || []).map(fig)}
      {props.filter((p) => !p.back && !p.under).map(prop)}
      {st.front || null}
    </>
  );
};
