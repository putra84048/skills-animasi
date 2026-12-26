// Crackpot Club character: bean body, rubber-hose limbs (elbows bow outward), lit Crackpot head.
import React from 'react';
import {CrackpotHead, Stroke, pathOf} from './Face.jsx';
import {INK} from './face.js';
import {cpFaceAt, lookOf} from '../../lib/cprig.js';
import {skeleton, holdAt} from '../../lib/rig.js';
import {Held} from '../Stickman.jsx';

// bean / pear torso (kit/cutout.py blob): wider at the bottom
function blob(cx, cy, w, h, top, bottom = 1, n = 60) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n, c = Math.cos(t), s = Math.sin(t);
    const widen = s > 0 ? top : bottom;
    pts.push([cx + (w / 2) * widen * Math.pow(Math.abs(c), 0.85) * Math.sign(c || 1), cy + (h / 2) * Math.pow(Math.abs(s), 0.9) * Math.sign(s || 1)]);
  }
  return pts;
}
// rubber hose through 3 points: the curve bows outward past the middle point
function hose(a, b, c, bowDir, amt) {
  const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
  const ctrl = [2 * b[0] - mx + bowDir[0] * amt, 2 * b[1] - my + bowDir[1] * amt];
  return `M${a[0]} ${a[1]} Q${ctrl[0]} ${ctrl[1]} ${c[0]} ${c[1]}`;
}

function Torso({look, uid, light, S}) {
  // drawn in body-local px: hip at 0,0, y DOWN
  const bw = look.body_w * S, bh = look.body_h * S, ow = look.outline_w * S;
  const tor = blob(0, -(bh / 2 - 0.02 * S), bw, bh, look.body_top).map(([x, y]) => [x, y]);
  const d = pathOf(tor), dec = look.decor || {}, top = -bh + 0.02 * S, neckY = top + 0.02 * S;
  const parts = [];
  const V = (w, depth, col, key) => <path key={key} d={`M${-w * bw} ${neckY} L0 ${neckY + depth * bh} L${w * bw} ${neckY} Z`} fill={col} />;
  if (dec.kind === 'suit' || dec.kind === 'coat' || dec.kind === 'open') {
    parts.push(V(0.17, dec.kind === 'open' ? 0.42 : 0.38, dec.shirt || '#f6f4ee', 'shirt'));
    if (dec.tie) {
      const tw = 0.05 * bw * (dec.tieW || 1);
      parts.push(<path key="tie" d={`M${-tw} ${neckY + 0.02 * bh} L${tw} ${neckY + 0.02 * bh} L${tw * 1.3} ${neckY + 0.34 * bh} L0 ${neckY + 0.42 * bh} L${-tw * 1.3} ${neckY + 0.34 * bh} Z`} fill={dec.tie} stroke={INK} strokeWidth={ow * 0.6} strokeLinejoin="round" />);
    }
    if (dec.bow) parts.push(<path key="bow" d={`M0 ${neckY + 0.06 * bh} l${-0.12 * bw} ${-0.05 * bh} l0 ${0.1 * bh} Z M0 ${neckY + 0.06 * bh} l${0.12 * bw} ${-0.05 * bh} l0 ${0.1 * bh} Z`} fill={dec.bow} />);
    const lap = dec.lapel || '#141c3c';
    for (const sd of [-1, 1]) parts.push(<path key={'lap' + sd} d={`M${sd * 0.17 * bw} ${neckY} L${sd * 0.02 * bw} ${neckY + 0.4 * bh} L${sd * 0.2 * bw} ${neckY + 0.22 * bh} L${sd * 0.3 * bw} ${neckY + 0.04 * bh} Z`} fill={lap} />);
    if (dec.square) parts.push(<path key="sq" d={`M${0.18 * bw} ${neckY + 0.45 * bh} l${0.1 * bw} 0 l${-0.02 * bw} ${0.07 * bh} Z`} fill={dec.square} />);
    if (dec.chain) parts.push(<path key="ch" d={`M${-0.3 * bw} ${-0.32 * bh} Q${-0.1 * bw} ${-0.18 * bh} ${0.05 * bw} ${-0.3 * bh}`} fill="none" stroke={dec.chain} strokeWidth={ow * 0.8} strokeLinecap="round" />);
    if (dec.kind !== 'open') for (const k of [0.55, 0.7]) parts.push(<circle key={'bt' + k} cx={0} cy={top + k * bh} r={0.025 * bw} fill={INK} />);
  }
  if (dec.kind === 'hivis') {
    const vest = dec.vest || '#ff7a1a';
    for (const sd of [-1, 1]) parts.push(<path key={'v' + sd} d={`M${sd * 0.12 * bw} ${neckY} L${sd * 0.6 * bw} ${-0.1 * bh} L${sd * 0.6 * bw} ${0.05 * bh} L${sd * 0.1 * bw} ${0.05 * bh} Z`} fill={vest} />);
    for (const k of [0.45, 0.72]) parts.push(<rect key={'st' + k} x={-0.6 * bw} y={top + k * bh} width={1.2 * bw} height={0.07 * bh} fill="#f4e04d" />);
    parts.push(<rect key="gap" x={-0.1 * bw} y={top} width={0.2 * bw} height={bh} fill={look.body} />);
  }
  if (dec.kind === 'dress') {
    if (dec.dots) for (let i = 0; i < 14; i++) parts.push(<circle key={'d' + i} cx={((i * 37) % 9 - 4) * 0.11 * bw} cy={top + (0.12 + ((i * 53) % 11) * 0.08) * bh} r={0.035 * bw} fill={dec.dots} />);
    if (dec.belt) parts.push(<rect key="belt" x={-0.6 * bw} y={top + 0.5 * bh} width={1.2 * bw} height={0.06 * bh} fill={dec.belt} />);
    if (dec.pearls) for (let i = -3; i <= 3; i++) parts.push(<circle key={'p' + i} cx={i * 0.045 * bw} cy={neckY + 0.06 * bh - Math.abs(i) * -0.004 * bh + Math.pow(i / 3, 2) * -0.04 * bh} r={0.022 * bw} fill="#fbfaf4" />);
  }
  if (dec.kind === 'tee') parts.push(<path key="neck" d={`M${-0.13 * bw} ${neckY} Q0 ${neckY + 0.14 * bh} ${0.13 * bw} ${neckY}`} fill="none" stroke={INK} strokeWidth={ow * 0.7} />);
  if (dec.kind === 'coat') parts.push(<line key="cl" x1={0} y1={neckY + 0.38 * bh} x2={0} y2={-0.02 * S} stroke="#c9c6bd" strokeWidth={ow * 0.8} />);
  const id = `${uid}-tor`;
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath>
        {light ? <linearGradient id={id + 'g'} x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.55" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor={light} stopOpacity={0.55} /></linearGradient> : null}
      </defs>
      <path d={d} fill={look.body} />
      <g clipPath={`url(#${id})`}>
        {dec.stripes ? Array.from({length: 13}, (_, i) => <line key={i} x1={(-0.6 + i * 0.1) * bw} y1={top} x2={(-0.6 + i * 0.1) * bw} y2={0} stroke={dec.stripes} strokeWidth={ow * 0.35} />) : null}
        {parts}
        {light ? <path d={d} fill={`url(#${id}g)`} style={{mixBlendMode: 'multiply'}} /> : null}
        {light ? <path d={d} fill={`url(#${id}g)`} style={{mixBlendMode: 'multiply'}} opacity={0.5} /> : null}
        {/* rim light on the key side */}
        <path d={d} fill="none" stroke="#fff8e6" strokeWidth={ow * 1.6} opacity={0.45} transform={`translate(${-0.06 * bw} ${0.02 * bh})`} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={ow} strokeLinejoin="round" />
    </g>
  );
}

const SHADOW = {day: '#9aa7d8', hall: '#8796c8', pink: '#c98fbe', night: '#6f78c8'};

export function Character({actor, t, groundY, words, light}) {
  const sk = skeleton(actor, t, groundY);
  const look = lookOf(actor);
  const S = sk.s, lw = look.limb_w * S, f = sk.face;
  const face = cpFaceAt(actor, t, look, words);
  const lean = (sk.lean * 180) / Math.PI;
  const uid = `cp-${actor.id}`;
  const L = actor.light ?? light;
  const limb = (a, b, c, bow) => <path d={hose(a, b, c, bow, lw * 1.2)} fill="none" stroke={INK} strokeWidth={lw} strokeLinecap="round" />;
  const foot = (an, dir) => <path d={`M${an[0]} ${an[1]} l${dir * 0.06 * S} ${0.004 * S}`} stroke={INK} strokeWidth={lw * 1.9} strokeLinecap="round" />;
  const handDot = (p) => <circle cx={p[0]} cy={p[1]} r={lw * 1.25} fill={INK} />;
  const arm = (A, side) => {
    const out = [(A.el[0] - A.sh[0]) > 0 ? 1 : -1, 0];
    return <g>{limb(A.sh, A.el, A.ha, out)}{handDot(A.ha)}</g>;
  };
  const hold = holdAt(actor, t);
  const front = sk.frontHands || [false, false];
  return (
    <g>
      {/* ground shadow */}
      {/* cast shadow: a long soft shadow thrown away from the key light, plus a dark contact shadow under the feet */}
      <ellipse cx={sk.hip[0] + look.body_w * S * 0.9} cy={(actor.y ?? groundY) + 4} rx={look.body_w * S * 1.5} ry={look.body_w * S * 0.16} fill="#120f3a" opacity={0.2} />
      <ellipse cx={sk.hip[0]} cy={(actor.y ?? groundY) + 2} rx={look.body_w * S * 0.75} ry={look.body_w * S * 0.14} fill="#120f3a" opacity={0.42} />
      {limb(sk.legF.hp, sk.legF.kn, sk.legF.an, [0, 0])}{foot(sk.legF.an, -f)}
      {limb(sk.legN.hp, sk.legN.kn, sk.legN.an, [0, 0])}{foot(sk.legN.an, f)}
      <g transform={`translate(${sk.hip[0]} ${sk.hip[1]}) rotate(${lean})`}>
        <Torso look={look} uid={uid} light={L && L !== 'flat' ? SHADOW[L] : null} S={S} />
      </g>
      {!front[1] ? arm(sk.armF, -1) : null}
      {!front[0] ? arm(sk.armN, 1) : null}
      {hold ? <Held sk={sk} hold={hold} /> : null}
      <CrackpotHead x={sk.head[0]} y={sk.head[1]} R={sk.R} p={face} uid={uid} lightOverride={L} />
      {front[1] ? arm(sk.armF, -1) : null}
      {front[0] ? arm(sk.armN, 1) : null}
    </g>
  );
}
export const _lookOf = lookOf;
