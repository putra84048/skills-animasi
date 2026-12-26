import React from 'react';
import {skeleton, holdAt} from '../lib/rig.js';

const INK = '#0b0b0b';
const LIGHT = [0.6, -0.8]; // sun up and to the right

const pathOf = (pts) => 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L');

function Tube({pts, w, fill, shade}) {
  const d = pathOf(pts);
  const o = 0.15 * w;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={d} stroke={INK} strokeWidth={1.42 * w} />
      <path d={d} stroke={shade} strokeWidth={w} />
      <path d={d} stroke={fill} strokeWidth={0.66 * w} transform={`translate(${LIGHT[0] * o},${LIGHT[1] * o})`} />
    </g>
  );
}
function Foot({at, face, w, fill, shade}) {
  const cx = at[0] + face * 0.28 * w, cy = at[1];
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={0.95 * w} ry={0.62 * w} fill={INK} />
      <ellipse cx={cx} cy={cy} rx={0.95 * w - 0.21 * w} ry={0.62 * w - 0.21 * w} fill={shade} />
      <ellipse cx={cx + LIGHT[0] * 0.1 * w} cy={cy + LIGHT[1] * 0.1 * w} rx={0.6 * w} ry={0.3 * w} fill={fill} />
    </g>
  );
}
function Head({sk, fill, shade}) {
  const {r, w, head} = sk;
  return (
    <g>
      <circle cx={head[0]} cy={head[1]} r={r + 0.21 * w} fill={INK} />
      <circle cx={head[0]} cy={head[1]} r={r} fill={shade} />
      <circle cx={head[0] + LIGHT[0] * 0.13 * r} cy={head[1] + LIGHT[1] * 0.13 * r} r={0.87 * r} fill={fill} />
    </g>
  );
}

// ---------- outfits ----------
function Hat({sk, kind, color}) {
  const {head, r, D, face} = sk;
  const rot = sk.neckAngle + 90; // hat "up" follows the neck
  const g = (children) => <g transform={`translate(${head[0]},${head[1]}) rotate(${rot})`}>{children}</g>;
  if (kind === 'tophat') {
    const c = color || '#1d1b1f';
    return g(<>
      <rect x={-0.42 * D} y={-r * 0.78 - 1.0 * D} width={0.84 * D} height={1.0 * D} rx={4} fill={c} stroke={INK} strokeWidth={5} />
      <rect x={-0.42 * D} y={-r * 0.78 - 0.32 * D} width={0.84 * D} height={0.16 * D} fill="#8b1e2b" />
      <rect x={-0.68 * D} y={-r * 0.78 - 0.1 * D} width={1.36 * D} height={0.14 * D} rx={6} fill={c} stroke={INK} strokeWidth={5} />
    </>);
  }
  if (kind === 'cap') {
    const c = color || '#d64545';
    return g(<>
      <path d={`M${-0.52 * D},${-0.12 * D} A${0.52 * D},${0.5 * D} 0 0 1 ${0.52 * D},${-0.12 * D} Z`} fill={c} stroke={INK} strokeWidth={5} />
      <rect x={face > 0 ? 0.3 * D : -0.95 * D} y={-0.2 * D} width={0.65 * D} height={0.12 * D} rx={5} fill={c} stroke={INK} strokeWidth={5} />
    </>);
  }
  if (kind === 'hardhat') {
    const c = color || '#f2c230';
    return g(<>
      <path d={`M${-0.55 * D},${-0.1 * D} A${0.55 * D},${0.55 * D} 0 0 1 ${0.55 * D},${-0.1 * D} Z`} fill={c} stroke={INK} strokeWidth={5} />
      <rect x={-0.7 * D} y={-0.16 * D} width={1.4 * D} height={0.12 * D} rx={5} fill={c} stroke={INK} strokeWidth={5} />
    </>);
  }
  if (kind === 'bowler') {
    const c = color || '#2b2522';
    return g(<>
      <path d={`M${-0.42 * D},${-0.3 * D} A${0.42 * D},${0.45 * D} 0 0 1 ${0.42 * D},${-0.3 * D} Z`} fill={c} stroke={INK} strokeWidth={5} />
      <rect x={-0.6 * D} y={-0.34 * D} width={1.2 * D} height={0.1 * D} rx={5} fill={c} stroke={INK} strokeWidth={5} />
    </>);
  }
  if (kind === 'crown') {
    const c = color || '#f5c542', y = -r * 0.7, h = 0.5 * D, x = 0.42 * D;
    return g(<path d={`M${-x},${y} L${-x},${y - h} L${-x / 2},${y - h * 0.55} L0,${y - h} L${x / 2},${y - h * 0.55} L${x},${y - h} L${x},${y} Z`} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />);
  }
  return null;
}
function Torso({sk, kind, color}) {
  const {sh, hip, D, w, face} = sk;
  const vx = sh[0] - hip[0], vy = sh[1] - hip[1], L = Math.hypot(vx, vy);
  const ux = vx / L, uy = vy / L, px = -uy, py = ux;
  const at = (k, side) => [hip[0] + vx * k + px * side, hip[1] + vy * k + py * side];
  if (kind === 'waistcoat') {
    const c = color || '#6b3f22', hw = 0.36 * D;
    const pts = [at(0.92, hw * 0.8), at(0.92, -hw * 0.8), at(0.05, -hw), at(-0.02, 0), at(0.05, hw)];
    const b = [0.3, 0.5, 0.7].map((k) => at(k, -face * 0.0));
    return <g>
      <path d={pathOf(pts) + 'Z'} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {b.map((q, i) => <circle key={i} cx={q[0] + face * 0.12 * D} cy={q[1]} r={0.06 * D} fill="#e9c46a" stroke={INK} strokeWidth={2} />)}
      <path d={`M${at(0.45, face * 0.15 * D).join(',')} Q${at(0.35, face * 0.3 * D).join(',')} ${at(0.3, face * 0.05 * D).join(',')}`} stroke="#e9c46a" strokeWidth={4} fill="none" />
    </g>;
  }
  if (kind === 'labcoat') {
    const c = color || '#fbfbf8', hw = 0.42 * D;
    const pts = [at(0.95, hw * 0.7), at(0.95, -hw * 0.7), at(-0.55, -hw * 1.05), at(-0.55, hw * 1.05)];
    return <path d={pathOf(pts) + 'Z'} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  }
  if (kind === 'tie' || kind === 'bowtie') {
    const c = color || '#c0392b';
    if (kind === 'bowtie') { const q = at(0.9, face * 0.1 * D); return <path d={`M${q[0]},${q[1]} l${-0.18 * D},${-0.1 * D} l0,${0.2 * D} Z M${q[0]},${q[1]} l${0.18 * D},${-0.1 * D} l0,${0.2 * D} Z`} fill={c} stroke={INK} strokeWidth={3} />; }
    const pts = [at(0.92, face * 0.05 * D), at(0.4, face * 0.12 * D), at(0.32, face * 0.05 * D), at(0.4, face * -0.02 * D)];
    return <path d={pathOf(pts) + 'Z'} fill={c} stroke={INK} strokeWidth={3} />;
  }
  if (kind === 'shirt') {
    const c = color || '#3a7bd5', hw = 0.3 * D;
    const pts = [at(0.95, hw), at(0.95, -hw), at(0.02, -hw), at(0.02, hw)];
    return <path d={pathOf(pts) + 'Z'} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  }
  return null;
}

// ---------- held props ----------
export function Held({sk, hold}) {
  if (!hold) return null;
  const h = typeof hold === 'string' ? {kind: hold} : hold;
  const {ha, D, handAngle, face} = sk;
  const g = (children) => <g transform={`translate(${ha[0]},${ha[1]}) rotate(${handAngle + (h.angle || 0) * face})`}>{children}</g>;
  if (h.kind === 'club') {
    const L = (h.len || 1.9) * D;
    return g(<>
      <line x1={-0.1 * D} y1={0} x2={L} y2={0} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={-0.1 * D} y1={0} x2={L} y2={0} stroke="#c9c9c9" strokeWidth={4} strokeLinecap="round" />
      <rect x={L - 8} y={face > 0 ? -2 : -0.28 * D + 2} width={0.22 * D} height={0.3 * D} rx={6} fill="#9aa3ad" stroke={INK} strokeWidth={4} transform={`rotate(${face > 0 ? 70 : -70} ${L} 0)`} />
    </>);
  }
  if (h.kind === 'hammer') {
    const L = 1.0 * D;
    return g(<>
      <line x1={-0.1 * D} y1={0} x2={L} y2={0} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <line x1={-0.1 * D} y1={0} x2={L} y2={0} stroke="#a0703c" strokeWidth={7} strokeLinecap="round" />
      <rect x={L - 0.12 * D} y={-0.32 * D} width={0.3 * D} height={0.64 * D} rx={5} fill="#5d6670" stroke={INK} strokeWidth={4} />
    </>);
  }
  if (h.kind === 'brush') {
    const L = 0.9 * D;
    return g(<>
      <line x1={-0.05 * D} y1={0} x2={L} y2={0} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <line x1={-0.05 * D} y1={0} x2={L} y2={0} stroke="#b07a46" strokeWidth={5} strokeLinecap="round" />
      <rect x={L} y={-0.12 * D} width={0.32 * D} height={0.24 * D} rx={4} fill={h.color || '#111'} stroke={INK} strokeWidth={3} />
    </>);
  }
  if (h.kind === 'sign') {
    const tw = (h.w || 2.4) * D, th = (h.h || 1.1) * D;
    return <g transform={`translate(${ha[0]},${ha[1]})`}>
      <line x1={0} y1={0.3 * D} x2={0} y2={-1.0 * D} stroke={INK} strokeWidth={10} />
      <rect x={-tw / 2} y={-1.0 * D - th} width={tw} height={th} rx={8} fill={h.color || '#fff7e0'} stroke={INK} strokeWidth={6} />
      <text x={0} y={-1.0 * D - th / 2} textAnchor="middle" dominantBaseline="central" fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight={900} fontSize={h.size || 0.62 * D} fill={INK}>{h.text}</text>
    </g>;
  }
  if (h.kind === 'bucket') {
    return <g transform={`translate(${ha[0]},${ha[1]})`}>
      <path d={`M${-0.35 * D},${0.15 * D} L${0.35 * D},${0.15 * D} L${0.28 * D},${0.85 * D} L${-0.28 * D},${0.85 * D} Z`} fill={h.color || '#9fb4c7'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${-0.35 * D},${0.15 * D} Q0,${-0.35 * D} ${0.35 * D},${0.15 * D}`} stroke={INK} strokeWidth={4} fill="none" />
    </g>;
  }
  if (h.kind === 'trophy') {
    return <g transform={`translate(${ha[0]},${ha[1] - 0.2 * D})`}><TrophyShape D={D} /></g>;
  }
  if (h.kind === 'glass') {   // wine glass held upright
    const k = D / 76;
    return <g transform={`translate(${ha[0]},${ha[1]}) scale(${k})`}>
      <path d="M-16 -64 L16 -64 L10 -30 Q0 -22 -10 -30 Z" fill="#d8ecff" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M-13 -52 L13 -52 L9 -33 Q0 -27 -9 -33 Z" fill={h.color || '#c2185b'} />
      <line x1={0} y1={-26} x2={0} y2={-4} stroke={INK} strokeWidth={3.5} /><line x1={-9} y1={-3} x2={9} y2={-3} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
    </g>;
  }
  if (h.kind === 'phone' || h.kind === 'cup') {
    return g(<rect x={0} y={-0.25 * D} width={0.3 * D} height={0.5 * D} rx={5} fill={h.kind === 'cup' ? '#f4efe6' : '#222'} stroke={INK} strokeWidth={4} />);
  }
  return null;
}
export function TrophyShape({D, color = '#f2c230'}) {
  return <g>
    <path d={`M${-0.45 * D},${-1.1 * D} L${0.45 * D},${-1.1 * D} Q${0.45 * D},${-0.35 * D} 0,${-0.3 * D} Q${-0.45 * D},${-0.35 * D} ${-0.45 * D},${-1.1 * D} Z`} fill={color} stroke={INK} strokeWidth={5} />
    <path d={`M${-0.45 * D},${-0.95 * D} q${-0.3 * D},0 ${-0.15 * D},${0.35 * D} M${0.45 * D},${-0.95 * D} q${0.3 * D},0 ${0.15 * D},${0.35 * D}`} stroke={INK} strokeWidth={5} fill="none" />
    <rect x={-0.08 * D} y={-0.3 * D} width={0.16 * D} height={0.2 * D} fill={color} stroke={INK} strokeWidth={4} />
    <rect x={-0.3 * D} y={-0.12 * D} width={0.6 * D} height={0.14 * D} rx={4} fill="#6b4a2b" stroke={INK} strokeWidth={4} />
  </g>;
}

export function Stickman({actor, t, groundY, outfit}) {
  const sk = skeleton(actor, t, groundY);
  const fill = actor.fill || '#f3f3f3', shade = actor.shade || '#bdbcb9';
  const farFill = actor.farFill || '#d6d6d4', farShade = actor.farShade || '#a9a9a7';
  const o = outfit || {};
  const {w, face} = sk;
  return (
    <g transform={sk.tilt ? `rotate(${sk.tilt} ${sk.hip[0]} ${sk.hip[1]})` : undefined}>
      <Tube pts={[sk.hip, sk.kn2, sk.an2]} w={w} fill={farFill} shade={farShade} />
      <Foot at={sk.an2} face={face} w={w} fill={farFill} shade={farShade} />
      <Tube pts={[sk.sh, sk.el2, sk.ha2]} w={w} fill={farFill} shade={farShade} />
      {o.torso === 'labcoat' ? <Torso sk={sk} kind="labcoat" color={o.torsoColor} /> : null}
      <Tube pts={[sk.hip, sk.sh]} w={w * 1.08} fill={fill} shade={shade} />
      {o.torso && o.torso !== 'labcoat' ? <Torso sk={sk} kind={o.torso} color={o.torsoColor} /> : null}
      {o.tie ? <Torso sk={sk} kind={o.tie === 'bow' ? 'bowtie' : 'tie'} color={o.tieColor} /> : null}
      <Tube pts={[sk.hip, sk.kn, sk.an]} w={w} fill={fill} shade={shade} />
      <Foot at={sk.an} face={face} w={w} fill={fill} shade={shade} />
      <Head sk={sk} fill={fill} shade={shade} />
      {o.hat ? <Hat sk={sk} kind={o.hat} color={o.hatColor} /> : null}
      <Held sk={sk} hold={holdAt(actor, t)} />
      <Tube pts={[sk.sh, sk.el, sk.ha]} w={w} fill={fill} shade={shade} />
    </g>
  );
}
