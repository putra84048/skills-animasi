// ZOOM FX (v4.2) - the "camera dives into the text" device shared by MARKER, GRAPHITE, INTERFACE and PRESS.
//   Flood      the solid colour the frame becomes once a letter's stroke covers it, and how it opens again
//              ("fade": dissolves, "iris": a round hole opens from the centre)
//   TextZoom   a spoken word set big over the softened frame; the camera pushes into one of its letters until the
//              letter IS the frame, then the colour opens onto the next shot
// Pure functions of t; sine / exponential moves only (nothing snaps, nothing blinks).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog} from '../lib/anim.js';
import {Footage, faceOnCanvas} from '../components/Footage.jsx';
import {diveCam, hexA, inkPoint, qOut, sine} from './zoomkit.js';

// style tokens with fallbacks, so every element renders in every style
export const ztok = (E) => {
  const C = E.style.colors || {}, F = E.style.fonts || {}, Z = E.style.zoom || {};
  return {
    page: C.page || '#F4F2EC', pageInk: C.pageInk || '#141414', dark: C.dark || '#0B0B0C', darkInk: C.darkInk || '#F4F2EC',
    key: C.key || C.accent || '#FFE14A', pageKey: C.pageKey || C.accent || '#141414', hi: C.hi || C.key || '#FFE14A', hiInk: C.hiInk || '#111111',
    muted: C.muted || '#8C8C8C', mutedDark: C.mutedDark || '#7E8086', paper: C.paper || '#FFFFFF', accent: C.accent || '#FFE14A',
    line: C.line || 'rgba(0,0,0,0.12)', soft: C.soft || '#E9EAEE',
    sans: F.body || 'InterTight', sansW: F.bodyWeight || 700, disp: F.display || 'InterTight', dispW: F.displayWeight || 900,
    serif: F.serif || 'PlayfairDisplay', serifW: F.serifWeight || 500, ui: F.ui || F.body || 'Geist',
    shade: Z.shade ?? 0.8, glow: Z.glow ?? 0,
  };
};
export const legible = (a, size = 48) => (a > 0 ? `0 1px 2px rgba(0,0,0,${(0.45 * a).toFixed(2)}), 0 ${(size * 0.05).toFixed(0)}px ${(size * 0.32).toFixed(0)}px rgba(0,0,0,${(0.45 * a).toFixed(2)})` : 'none');
export const famOf = (K, font) => (font === 'serif' ? [K.serif, K.serifW, true] : font === 'display' ? [K.disp, K.dispW, false] : [K.sans, K.sansW, false]);
export const colOf = (K, c, fallback) => (c === 'key' ? K.key : c === 'paper' ? K.paper : c === 'ink' ? K.pageInk : c === 'muted' ? K.muted
  : c === 'hi' ? K.hi : (typeof c === 'string' && c.startsWith('#')) ? c : fallback);

// ------------------------------------------------------------------------------------------------ Flood
// p = 0..1 of the opening. "fade": the colour dissolves; "iris": a hole opens from (cx, cy).
export const Flood = ({color, p, mode = 'fade', W, H, cx, cy}) => {
  if (p >= 1) return null;
  if (mode === 'iris') {
    const x = cx ?? W / 2, y = cy ?? H / 2;
    const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 4;
    const R = far * sine(p);
    return (
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path fillRule="evenodd" fill={color}
          d={`M0 0H${W}V${H}H0Z M${(x - R).toFixed(2)} ${y.toFixed(2)}a${R.toFixed(2)} ${R.toFixed(2)} 0 1 0 ${(2 * R).toFixed(2)} 0a${R.toFixed(2)} ${R.toFixed(2)} 0 1 0 ${(-2 * R).toFixed(2)} 0Z`} />
      </svg>
    );
  }
  return <AbsoluteFill style={{background: color, opacity: 1 - sine(p)}} />;
};

// ------------------------------------------------------------------------------------------------ GlyphWindow
// The shot behind, seen THROUGH the letters of `txt`: an SVG clip path that follows the dive camera. While the camera
// dives into a stroke, the stroke stops being a colour and becomes a window; when it covers the frame the dive has
// landed on the footage itself - no flat colour, no wipe. (left, top) = the line box of the word before the camera.
export const GlyphWindow = ({E, t, id, txt, fam, wt, italic, size, left, top, base, cam, op, pre = ''}) => {
  if (op <= 0) return null;
  return (
    <>
      <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
        <defs>
          <clipPath id={id} clipPathUnits="userSpaceOnUse">
            <text x={left} y={top + base} transform={`translate(${cam.tx.toFixed(2)} ${cam.ty.toFixed(2)}) scale(${cam.s.toFixed(5)}) ${pre}`}
              fontFamily={fam} fontWeight={wt} fontStyle={italic ? 'italic' : 'normal'} fontSize={size} style={{letterSpacing: 0, whiteSpace: 'pre'}}>{txt}</text>
          </clipPath>
        </defs>
      </svg>
      <AbsoluteFill style={{clipPath: `url(#${id})`, opacity: op}}>
        <Footage E={E} t={t} />
      </AbsoluteFill>
    </>
  );
};
// how far the letter has turned from colour into window, over the dive (0..1)
export const windowOp = (pd) => sine(prog(pd, 0.16, 0.6));
// the coloured letter under the window leaves once the window is complete (HTML and SVG glyph edges differ by a
// fraction of a pixel, which the dive would magnify into a coloured rim)
export const inkOp = (pd) => 1 - sine(prog(pd, 0.6, 0.72));

// ------------------------------------------------------------------------------------------------ TextZoom
// {start, end, text (spoken, 1-3 words), at, size (260), font "display" | "serif" | "sans", upper (display: true),
//  color "paper" | "key" | "ink" | hex, lead: {text, at, size (54)} (a small spoken line above),
//  wash "dark" | "light" | "none" (the frame softens under a wash of the page colour), washOp (0.6), blur (16),
//  y (word centre, 0.46 H), diveAt (end - 1.3), diveDur (0.85), reveal "fade" | "iris" | "through"}
// reveal "through": the letters turn into a window onto the sharp footage while the camera dives; the overlay ends the
// moment the stroke covers the frame (diveAt defaults to end - diveDur).
// The word lands on its `at`, holds, then the camera dives into its fattest stroke; the frame becomes the word's colour
// and opens onto the footage. Layer: top. Captions step aside.
export const TextZoom = ({E, t, o}) => {
  const K = ztok(E), W = E.width, H = E.height;
  const start = o.start, end = o.end ?? start + 2.6;
  if (t < start || t > end + 0.001) return null;
  const dDur = o.diveDur ?? 0.85;
  const through = o.reveal === 'through';
  const dAt = o.diveAt ?? end - dDur - (through ? 0 : 0.45);
  const light = o.wash === 'light';
  const [fam, wt, italic] = famOf(K, o.font || 'display');
  const upper = o.upper ?? (o.font == null || o.font === 'display');
  const txt = upper ? String(o.text || '').toUpperCase() : String(o.text || '');
  const col = colOf(K, o.color, light ? K.pageInk : K.paper);
  let size = o.size || 260;
  const w0 = inkPoint(txt, fam, wt, size, italic).w;
  if (w0 > W - 150) size *= (W - 150) / w0;
  const ip = inkPoint(txt, fam, wt, size, italic);
  const y = o.y ?? H * 0.46;
  const left = (W - ip.w) / 2, top = y - size / 2;
  const F = {x: left + ip.x, y: top + ip.y};
  const pd = prog(t, dAt, dAt + dDur);
  const cam = diveCam({p: pd, F, r: ip.r, W, H});
  const pr = prog(t, dAt + dDur, end);
  if (through && (cam.flood || pd >= 1)) return null;   // the stroke covers the frame: we are on the footage
  if (!through && (cam.flood || pd >= 1)) return <Flood color={col} p={pr} mode={o.reveal || 'fade'} W={W} H={H} />;
  const pin = sine(prog(t, start, start + 0.5));
  const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.4};
  const at = o.at ?? start + 0.3;
  const pw = qOut(prog(t, at - 0.06, at + 0.42));
  const z = 1 + 0.06 * pin + 0.22 * sine(pd);
  const lead = o.lead && o.lead.text ? o.lead : null;
  const ls = lead ? (lead.size || 54) : 0;
  const pl = lead ? qOut(prog(t, (lead.at ?? start + 0.2) - 0.05, (lead.at ?? start + 0.2) + 0.4)) * (1 - sine(prog(t, dAt - 0.1, dAt + 0.25))) : 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {o.wash !== 'none' ? (
        <>
          <AbsoluteFill style={{opacity: clamp(pin * 2.5), transform: `scale(${z.toFixed(4)})`, transformOrigin: `${f.x.toFixed(0)}px ${f.y.toFixed(0)}px`,
            filter: `blur(${((o.blur ?? 16) * pin).toFixed(1)}px)`}}>
            <Footage E={E} t={t} />
          </AbsoluteFill>
          <AbsoluteFill style={{background: light ? K.page : K.dark, opacity: (o.washOp ?? (light ? 0.88 : 0.6)) * pin}} />
        </>
      ) : null}
      {lead && pl > 0 ? (
        <div style={{position: 'absolute', left: 0, width: W, top: top - ls * 1.25, textAlign: 'center', fontFamily: K.sans, fontWeight: K.sansW, fontSize: ls,
          lineHeight: 1.1, color: light ? K.pageInk : K.paper, opacity: pl, transform: `translateY(${((1 - Math.min(1, pl)) * 14).toFixed(1)}px)`,
          textShadow: light || o.wash !== 'none' ? 'none' : legible(K.shade, ls), whiteSpace: 'nowrap'}}>{lead.text}</div>
      ) : null}
      {o.sub && o.sub.text ? (() => {
        const sa = o.sub.at ?? at + 0.4, ss = o.sub.size || 58;
        const ps = qOut(prog(t, sa - 0.05, sa + 0.4)) * (1 - sine(prog(t, dAt - 0.1, dAt + 0.25)));
        if (ps <= 0) return null;
        return (
          <div style={{position: 'absolute', left: 0, width: W, top: top + size * 1.04, textAlign: 'center', fontFamily: o.sub.font === 'serif' ? K.serif : K.sans,
            fontStyle: o.sub.font === 'serif' ? 'italic' : 'normal', fontWeight: o.sub.font === 'serif' ? K.serifW : K.sansW, fontSize: ss, lineHeight: 1.1,
            color: light ? K.pageInk : K.paper, opacity: ps, transform: `translateY(${((1 - Math.min(1, ps)) * 14).toFixed(1)}px)`, whiteSpace: 'nowrap'}}>{o.sub.text}</div>
        );
      })() : null}
      {pw > 0 ? (
        <AbsoluteFill style={{transform: `translate(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px) scale(${cam.s.toFixed(5)})`, transformOrigin: '0 0'}}>
          <div style={{position: 'absolute', left, top, height: size, lineHeight: `${size}px`, fontFamily: fam, fontWeight: wt, fontStyle: italic ? 'italic' : 'normal',
            fontSize: size, color: col, whiteSpace: 'nowrap', letterSpacing: 0, opacity: clamp(pw * 1.6) * (through ? inkOp(pd) : 1),
            transform: pd > 0 ? 'none' : `translateY(${((1 - pw) * size * 0.16).toFixed(1)}px) scale(${lerp(0.94, 1, pw).toFixed(4)})`,
            filter: pw < 0.98 && pd <= 0 ? `blur(${((1 - pw) * 12).toFixed(1)}px)` : 'none',
            textShadow: o.wash === 'none' && pd <= 0 ? legible(K.shade, size * 0.5) : 'none'}}>{txt}</div>
        </AbsoluteFill>
      ) : null}
      {through && pd > 0 ? <GlyphWindow E={E} t={t} id={`gw${Math.round(start * 1000)}`} txt={txt} fam={fam} wt={wt} italic={italic} size={size}
        left={left} top={top} base={ip.base} cam={cam} op={windowOp(pd)} /> : null}
    </AbsoluteFill>
  );
};

export const OVERLAYS = {TextZoom};
export const CAPTIONS = {};
export const LAYERS = {};
export const FOOTAGE = {};
// re-exported for the style packs
export {hexA};
