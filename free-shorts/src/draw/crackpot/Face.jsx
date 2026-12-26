// SVG drawing of the Crackpot Club head. Geometry lives in face.js (head-radius units, v up).
import React from 'react';
import {INK, SKIN, WHITE, SPARK, RED, BLUSH, HAIR, HAT, LIGHTS, DEFAULT, outline, features, hairPoly, hatParts, ell} from './face.js';

const f4 = (n) => Math.round(n * 10000) / 10000;
export const pathOf = (pts, close = true) => 'M' + pts.map((p) => f4(p[0]) + ' ' + f4(p[1])).join('L') + (close ? 'Z' : '');
const COL = {white: WHITE, ink: INK, spark: SPARK, red: RED};

// A polyline stroke with round ends; a tapered one (w0 != w1) is drawn as short pieces of changing width.
export function Stroke({pts, w0, w1 = w0, color, opacity}) {
  if (Math.abs(w0 - w1) < 1e-6) return <path d={pathOf(pts, false)} fill="none" stroke={color} strokeWidth={w0} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />;
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = 6;
    for (let k = 0; k < n; k++) {
      const p = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], q = [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n];
      const mid = (acc + (len * (k + 0.5)) / n) / (tot || 1);
      seg.push(<line key={i + '-' + k} x1={f4(p[0])} y1={f4(p[1])} x2={f4(q[0])} y2={f4(q[1])} stroke={color} strokeWidth={w0 + (w1 - w0) * mid} strokeLinecap="round" opacity={opacity} />);
    }
    acc += len;
  }
  return <g>{seg}</g>;
}

function Prim({p}) {
  if (p.layer === 'blush') return null;
  const color = p.col ?? COL[p.layer];
  return p.kind === 'fill' ? <path d={pathOf(p.pts)} fill={color} /> : <Stroke pts={p.pts} w0={p.w0} w1={p.w1} color={color} />;
}

// Head of radius R centred at (x, y) in the parent's pixels. `p` = face params (see face.js DEFAULT). uid must be unique.
export function CrackpotHead({x, y, R, p: pin, uid, lightOverride}) {
  const p = {...DEFAULT, ...pin};
  const light = lightOverride ?? p.light;
  const {out, inn} = outline(p.seed, p.tilt);
  const prims = features(p);
  const tiltDeg = (p.tilt * 180) / Math.PI;
  const id = (s) => `${uid}-${s}`;
  const L = light && light !== 'flat' ? LIGHTS[light] : null;
  let lx = 0, ly = 0;
  if (L) {   // light direction in the head's own (tilted) frame
    const d = L[3], n = Math.hypot(d[0], d[1]) || 1, c = Math.cos(-p.tilt), s = Math.sin(-p.tilt);
    lx = (d[0] / n) * c - (d[1] / n) * s; ly = (d[0] / n) * s + (d[1] / n) * c;
  }
  const hair = p.hair && p.hair !== 'none' ? HAIR[p.hair] ?? p.hair : null;
  const hat = hatParts(p.hat);
  const layer = (name) => prims.filter((q) => q.layer === name).map((q, i) => <Prim key={name + i} p={q} />);
  return (
    <g transform={`translate(${f4(x)} ${f4(y)}) scale(${f4(R)} ${f4(-R)}) rotate(${f4(tiltDeg)})`}>
      <defs>
        <clipPath id={id('in')}><path d={pathOf(inn)} /></clipPath>
        <clipPath id={id('out')}><path d={pathOf(out)} /></clipPath>
        {L ? (
          <>
            <radialGradient id={id('sh')} gradientUnits="userSpaceOnUse" cx={f4(lx * 0.42)} cy={f4(ly * 0.42)} r={1.3}>
              <stop offset="0" stopColor={L[0]} /><stop offset="0.35" stopColor={L[0]} /><stop offset="0.85" stopColor={L[1]} /><stop offset="1" stopColor={L[1]} />
            </radialGradient>
            <radialGradient id={id('rim')} gradientUnits="userSpaceOnUse" cx={f4(lx * 0.5)} cy={f4(ly * 0.5)} r={1.5}>
              <stop offset="0" stopColor={L[2]} stopOpacity={0} /><stop offset="0.78" stopColor={L[2]} stopOpacity={0} /><stop offset="1" stopColor={L[2]} stopOpacity={0.32} />
            </radialGradient>
          </>
        ) : null}
        <radialGradient id={id('bl')}><stop offset="0" stopColor={BLUSH} stopOpacity={0.55} /><stop offset="0.7" stopColor={BLUSH} stopOpacity={0.55} /><stop offset="1" stopColor={BLUSH} stopOpacity={0} /></radialGradient>
      </defs>
      {hair && p.long && !p.back ? <path d={pathOf([[-1.02, 0.4], ...ell(0, 0.2, 1.08, 1.0, 30, Math.PI, 0).map(([u, v]) => [u, v]), [1.02, 0.4], [1.12, -1.25], [-1.12, -1.25]])} fill={hair} stroke={INK} strokeWidth={0.045} strokeLinejoin="round" /> : null}
      {hair && p.bun ? <path d={pathOf(ell(0, 1.12, 0.38, 0.32, 32))} fill={hair} stroke={INK} strokeWidth={0.045} /> : null}
      {p.puffs ? [-1, 1].map((sd) => <g key={sd}>{[[0.98, 0.32, 0.24], [1.04, 0.05, 0.26], [0.92, 0.55, 0.18]].map(([u, v, r], i) => <circle key={i} cx={sd * u} cy={v} r={r} fill={p.puffs} stroke={INK} strokeWidth={0.04} />)}</g>) : null}
      <path d={pathOf(out)} fill={INK} />
      <path d={pathOf(inn)} fill={SKIN} />
      <g clipPath={`url(#${id('in')})`}>
        {hair ? <path d={pathOf(hairPoly(p))} fill={hair} /> : null}
        {L ? <path d={pathOf(inn)} fill={`url(#${id('sh')})`} style={{mixBlendMode: 'multiply'}} /> : null}
        {L ? <path d={pathOf(inn)} fill={`url(#${id('rim')})`} /> : null}
        {prims.filter((q) => q.layer === 'blush').map((q, i) => <path key={'b' + i} d={pathOf(q.pts)} fill={`url(#${id('bl')})`} opacity={q.a} />)}
        {p.bars ? (
          <g transform={`rotate(${f4((Math.atan2(-0.35, 0.8) * 180) / Math.PI)})`} style={{mixBlendMode: 'multiply'}}>
            {Array.from({length: 9}, (_, k) => <rect key={k} x={-2.2 + k * 0.48} y={-2} width={0.48 * 0.38} height={4} fill="#b3b8e0" />)}
          </g>
        ) : null}
      </g>
      <g clipPath={`url(#${id('out')})`}>
        {layer('white')}{layer('ink')}{layer('spark')}{layer('red')}
      </g>
      {hat ? (
        <g>
          {hat.fills.map((f, i) => <path key={'hf' + i} d={pathOf(f)} fill={hat.colour ?? HAT} />)}
          {hat.band ? <path d={pathOf(hat.band)} fill="#5a2430" /> : null}
          {hat.ink.map((f, i) => <Stroke key={'hi' + i} pts={f} w0={0.046} color={INK} />)}
          {hat.shine.map((f, i) => <Stroke key={'hs' + i} pts={f} w0={hat.shineW[i]} color="#fff" opacity={0.75} />)}
        </g>
      ) : null}
    </g>
  );
}
