// Sprites (T9) and graphics (T10) drawn in code on top of the stills, cued to words (all times in frames
// relative to the shot). Measured on Voggle: research/MOTION_GAP.md.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {loadFont as hand} from '@remotion/google-fonts/Caveat';
import {loadFont as fell} from '@remotion/google-fonts/IMFellEnglish';
import {EASE, noise} from './motion.js';

const HAND = hand('normal', {weights: ['700']}).fontFamily;
const SERIF = fell('normal', {weights: ['400']}).fontFamily;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const G = 2600; // gravity, px/s²

// one sprite picture (or a drawn glyph) centred on (x, y), `size` px tall
const Piece = ({sp, x, y, size, rot = 0, sx = 1, op = 1}) => {
  const style = {position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sx}, 1)`, opacity: op};
  if (sp.img) {
    const w = size * sp.img.iw / sp.img.ih;
    return <Img src={staticFile(sp.img.src)} style={{...style, width: w, height: size, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.35))'}} />;
  }
  if (sp.glyph === 'sweat') return (
    <svg width={size * 0.6} height={size} viewBox="-30 -50 60 100" style={style}>
      <path d="M 0 -46 C 14 -18 26 0 26 18 A 26 26 0 0 1 -26 18 C -26 0 -14 -18 0 -46 Z" fill="#bfe6ff" stroke="#111" strokeWidth="5" />
    </svg>);
  // a drawn glyph (♪, ♫, !, ?, ✚): white with a black outline, like the captions
  return <div style={{...style, fontFamily: SERIF, fontSize: size, lineHeight: 1, color: sp.color || '#fff', WebkitTextStroke: `${size * 0.05}px #000`, paintOrder: 'stroke fill'}}>{sp.glyph}</div>;
};

export const Sprites = ({S, f, fps}) => (
  <>
    {(S.fx || []).map((sp, i) => {
      const k = f - sp.f;
      if (k < 0 || k >= sp.n + (sp.hold || 0)) return null;
      const t = k / fps, T = sp.n / fps, u = clamp01(k / sp.n);
      const size = sp.size || 160;
      // puff: grows to 1.5x and fades over 0.3-0.5 s (dust at a strike or a landing)
      if (sp.type === 'puff') return <Piece key={i} sp={sp} x={sp.x} y={sp.y} size={size * (1 + 0.5 * EASE.out(u))} op={0.95 * (1 - u)} />;
      // bloom: a splash or burst picture scales 0.3 -> 1 in 0.25 s, holds, then fades
      if (sp.type === 'bloom') { const g = clamp01(t / 0.25); return <Piece key={i} sp={sp} x={sp.x} y={sp.y} size={size * (0.3 + 0.7 * EASE.out(g))} op={k > sp.n ? 1 - (k - sp.n) / Math.max(1, sp.hold) : 1} />; }
      // toss: one piece on an arc from -> to, spinning (a coin spins with scaleX)
      if (sp.type === 'toss') {
        const e = (EASE[sp.ease] || EASE.linear)(u);
        const x = sp.from[0] + (sp.to[0] - sp.from[0]) * e, y = sp.from[1] + (sp.to[1] - sp.from[1]) * e - (sp.arc ?? 300) * 4 * u * (1 - u);
        return <Piece key={i} sp={sp} x={x} y={y} size={size} rot={sp.coin ? 0 : (sp.spin ?? 540) * u} sx={sp.coin ? Math.cos(t * 26) : 1} />;
      }
      // burst (thrown up and out, then falls) / rain (falls from the top) / fall (slow, swaying: feathers, paper, leaves) / rise (notes float up)
      const n = sp.count || 8, out = [];
      for (let j = 0; j < n; j++) {
        const r1 = noise(sp.seed + j, 1), r2 = noise(sp.seed + j, 2), r3 = noise(sp.seed + j, 3);
        const t0 = sp.type === 'burst' ? j * 0.01 : ((j + 0.5) / n) * T * 0.65 + r3 * 0.05;
        const tj = t - t0; if (tj < 0) continue;
        const sz = size * (0.75 + 0.25 * r2), fade = clamp01((T - t) / 0.25);
        let x, y, rot;
        if (sp.type === 'burst') {
          const ang = (-90 + r1 * (sp.spread ?? 55)) * Math.PI / 180, v = (sp.speed ?? 1100) * (0.7 + 0.3 * r2);
          x = sp.x + Math.cos(ang) * v * tj; y = sp.y + Math.sin(ang) * v * tj + 0.5 * G * tj * tj; rot = r3 * 720 * tj;
        } else if (sp.type === 'rise') {
          x = sp.x + r1 * 160 + Math.sin(tj * 6 + j) * 30; y = sp.y - 420 * tj; rot = Math.sin(tj * 5 + j) * 18;
        } else {
          const slow = sp.type === 'fall', x0 = (sp.x0 ?? 60) + (j + 0.5 + r1 * 0.4) / n * ((sp.x1 ?? 1020) - (sp.x0 ?? 60));
          const v = slow ? 280 + 60 * r2 : 1000 + 300 * r2;
          x = x0 + Math.sin(tj * (slow ? 3 : 5) + j) * (slow ? 70 : 20); y = (sp.y0 ?? -sz) + v * tj; rot = (slow ? 40 : 300) * r3 * tj + (slow ? Math.sin(tj * 3 + j) * 30 : 0);
        }
        out.push(<Piece key={j} sp={sp} x={x} y={y} size={sz} rot={rot} op={fade} sx={sp.coin ? Math.cos(tj * 22 + j) : 1} />);
      }
      return <React.Fragment key={i}>{out}</React.Fragment>;
    })}
  </>
);

// graphics inside the picture (they push with the camera): pins, route lines, handwriting with a pen
export const Graphics = ({S, f, fps}) => (
  <>
    {(S.gfx || []).map((g, i) => {
      const k = f - g.f;
      if (k < 0) return null;
      // map pin: drops in and pops with overshoot over 5 frames
      if (g.type === 'pin') {
        const u = clamp01(k / 5), s = EASE.back(u), dy = (1 - EASE.out(u)) * -70;
        return (
          <svg key={i} width={90} height={130} viewBox="-45 -110 90 130" style={{position: 'absolute', left: g.x - 45, top: g.y - 110 + dy, transform: `scale(${s})`, transformOrigin: '50% 85%', overflow: 'visible'}}>
            <ellipse cx="4" cy="6" rx="16" ry="5" fill="rgba(0,0,0,0.35)" />
            <line x1="0" y1="0" x2="0" y2="-60" stroke="#3a3a3a" strokeWidth="6" strokeLinecap="round" />
            <circle cx="0" cy="-74" r="28" fill={g.color || '#d4281d'} stroke="#111" strokeWidth="5" />
            <circle cx="-9" cy="-84" r="8" fill="rgba(255,255,255,0.7)" />
          </svg>);
      }
      // route line: a dashed red path that draws over n frames, then an arrowhead
      if (g.type === 'route') {
        const u = EASE.inout(clamp01(k / g.n)), [x0, y0] = g.from, [x1, y1] = g.to;
        const mx = (x0 + x1) / 2 + (g.bend ?? 0.25) * (y1 - y0), my = (y0 + y1) / 2 - (g.bend ?? 0.25) * (x1 - x0);
        const pt = (s) => [(1 - s) ** 2 * x0 + 2 * (1 - s) * s * mx + s * s * x1, (1 - s) ** 2 * y0 + 2 * (1 - s) * s * my + s * s * y1];
        const pts = Array.from({length: 41}, (_, j) => pt(j / 40 * u));
        const [ex, ey] = pts[40], [px, py] = pts[38];
        const ang = Math.atan2(ey - py, ex - px) * 180 / Math.PI;
        return (
          <svg key={i} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#111" strokeWidth="17" strokeDasharray="30 18" strokeLinecap="round" />
            <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={g.color || '#d4281d'} strokeWidth="10" strokeDasharray="30 18" strokeLinecap="round" />
            {u > 0.97 && <path transform={`translate(${ex} ${ey}) rotate(${ang})`} d="M 10 0 L -26 -20 L -18 0 L -26 20 Z" fill={g.color || '#d4281d'} stroke="#111" strokeWidth="5" strokeLinejoin="round" />}
          </svg>);
      }
      // handwriting: the text writes on letter by letter in sync with a pen picture moving along it
      if (g.type === 'write') {
        const u = clamp01(k / g.n), text = g.text, shown = text.slice(0, Math.ceil(text.length * u));
        const size = g.size || 120, cw = size * 0.44;
        const tipX = g.x + shown.length * cw, tipY = g.y + size * 0.15 + Math.sin(k * 1.3) * size * 0.06;
        const penH = size * 3.2, penW = g.pen ? penH * g.pen.iw / g.pen.ih : 0;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: g.x, top: g.y - size * 0.8, fontFamily: HAND, fontWeight: 700, fontSize: size, lineHeight: 1, color: g.color || '#2b1709', whiteSpace: 'nowrap', transform: `rotate(${g.rot ?? -4}deg)`, transformOrigin: '0 50%'}}>{shown}</div>
            {g.pen && u < 1 && <Img src={staticFile(g.pen.src)} style={{position: 'absolute', left: tipX - penW * 0.08, top: tipY - penH * 0.92, width: penW, height: penH, filter: 'drop-shadow(0 14px 14px rgba(0,0,0,0.35))'}} />}
          </React.Fragment>);
      }
      return null;
    })}
  </>
);

// stamps sit on the screen (not in the picture): pop from 1.8x in 3 frames, rotated, like a seal or a verdict
export const Stamps = ({S, f}) => (
  <>
    {(S.gfx || []).filter((g) => g.type === 'stamp').map((g, i) => {
      const k = f - g.f;
      if (k < 0) return null;
      const u = clamp01(k / 3), s = 1.8 - 0.8 * EASE.out(u);
      const size = g.size || 110;
      return (
        <div key={i} style={{position: 'absolute', left: g.x, top: g.y, transform: `translate(-50%, -50%) rotate(${g.rot ?? -9}deg) scale(${s})`, opacity: clamp01(k / 2 + 0.3),
          fontFamily: SERIF, fontSize: size, lineHeight: 1, color: g.color || '#c9201a', border: `${size * 0.09}px solid ${g.color || '#c9201a'}`, padding: `${size * 0.12}px ${size * 0.25}px`, borderRadius: size * 0.08,
          whiteSpace: 'nowrap', background: 'rgba(255,245,225,0.08)', textTransform: 'uppercase', letterSpacing: size * 0.04, mixBlendMode: 'multiply'}}>{g.text}</div>);
    })}
  </>
);
