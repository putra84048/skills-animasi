import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, Easing, staticFile} from 'remotion';

// GELAP helpers (v2.3): motion, noise, camera, fonts, word captions and the grading pass shared by the dark looks
// TEDUH, HENING, LIDI, TEMARAM, PIKTO (reflective) and LILIN, JELAGA (horror): src/styles/<look>/kit.tsx.
// camXf: in a 16:9 frame the same world is shown at 0.7 × the portrait scale (never below 0.5), so a portrait pose
// keeps its height band and shows more of the set at the sides.

const OUTC = Easing.out(Easing.cubic), INOUT = Easing.inOut(Easing.cubic);
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lin = (t: number, a: number, b: number) => (b <= a ? (t >= b ? 1 : 0) : cl((t - a) / (b - a)));
export const eio = (t: number, a: number, b: number) => INOUT(lin(t, a, b));
export const eout = (t: number, a: number, b: number) => OUTC(lin(t, a, b));
export const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
export const srnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const drift = (t: number, f: number, seed = 1) => 0.6 * Math.sin(t * f * 6.283 + seed * 1.7) + 0.4 * Math.sin(t * f * 6.283 * 0.53 + seed * 4.1);
export const flicker = (t: number, seed = 1) => (0.92 + 0.06 * Math.sin(t * 2.1 + seed)) * (srnd(Math.floor(t * 9) * 3.1 + seed * 17) > 0.86 ? 0.88 : 1);
export const mixHex = (a: string, b: string, q: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, cl(q))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

/** Tileable grey noise as a CSS background image (rasterised once). `slope` > 1 raises contrast. */
export const noiseURL = (freq: number, oct: number, seed: number, size: number, slope: number) => {
  const ic = (0.5 - slope * 0.5).toFixed(3);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${oct}' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1'/><feComponentTransfer><feFuncR type='linear' slope='${slope}' intercept='${ic}'/><feFuncG type='linear' slope='${slope}' intercept='${ic}'/><feFuncB type='linear' slope='${slope}' intercept='${ic}'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

/** Camera transform for an SVG world group: world point (x, y) at the centre of a W × H frame, scale s, slow push. */
export const camXf = (W: number, H: number, x: number, y: number, s: number, t: number, opt: {from?: number; to?: number; push?: number; seed?: number; float?: number} = {}) => {
  const {from = 0, to = from + 6, push = 0.06, seed = 1, float = 4} = opt;
  const k = (W > H ? Math.max(0.5, s * 0.7) : s) * (1 + push * eio(t, from, to));
  return `translate(${(W / 2 + drift(t, 0.1, seed) * float - x * k).toFixed(2)} ${(H / 2 + drift(t, 0.08, seed + 3) * float * 0.7 - y * k).toFixed(2)}) scale(${k.toFixed(5)})`;
};

export const FontFaces: React.FC<{faces: Array<[string, string, string]>}> = ({faces}) => (
  <style>{faces.map(([fam, file, w]) => `@font-face {font-family:'${fam}';src:url('${staticFile('fonts/' + file)}') format('truetype');font-weight:${w};}`).join('\n')}</style>
);
export const useFonts = (probes: string[]) => {
  const [handle] = useState(() => delayRender('look fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all(probes.map((f) => document.fonts.load(f))).then(() => setReady(true)).catch(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  return ready;
};

/** Hand-timed caption lines for the look studies (a real episode uses word timing instead). */
export type Line = {from: number; to: number; text: string; hot?: string[]; seram?: string[]};
export const lineAt = (t: number, lines: Line[]) => lines.find((l) => t >= l.from && t < l.to) ?? null;

/** Word-timed caption line for episodes: words appear as spoken; `hot` / `seram` colour key words. */
export type Pg = {start: number; end: number; words: Array<{i: number; word: string; start: number; end: number}>};
const nrm = (w: string) => w.toLowerCase().replace(/[^a-z0-9à-ÿ-]/gi, '');
export const pgAt = (t: number, pages: Pg[]) => [...pages].reverse().find((p) => t >= p.start - 0.08 && t < p.end + 0.3) ?? null;
export const Kata: React.FC<{t: number; pages: Pg[]; hot?: string[]; seram?: string[]; hotColor?: string; seramColor?: string; dim?: number; fade?: number}> = ({t, pages, hot = [], seram = [], hotColor = '#FFC23A', seramColor = '#F0564A', dim = 0.38, fade = 0.14}) => {
  const pg = pgAt(t, pages);
  if (!pg) return null;
  const H = new Set(hot.map(nrm)), S = new Set(seram.map(nrm));
  const q = pg.start < 0.1 ? 1 : eout(t, pg.start - 0.08, pg.start + fade);
  return (
    <span style={{opacity: q}}>
      {pg.words.map((w, i) => {
        const k = nrm(w.word);
        const txt = i === pg.words.length - 1 ? w.word.replace(/[,;:]+$/, '') : w.word;
        return <span key={w.i} style={{opacity: t >= w.start - 0.03 ? 1 : dim, color: S.has(k) ? seramColor : H.has(k) ? hotColor : undefined}}>{txt}{i < pg.words.length - 1 ? ' ' : ''}</span>;
      })}
    </span>
  );
};

// ---------- grading (shared by the galau look studies) ----------
const GRAIN_URL = noiseURL(0.85, 2, 5, 360, 1.7);
/** Finishing pass over a whole frame: film grain, a soft vignette, an optional colour wash and lifted blacks.
 *  `tint` = CSS colour multiplied over the picture, `lift` = CSS colour screened in very low (milky shadows). */
export const Grade: React.FC<{grain?: number; vignette?: number; tint?: string; tintAmount?: number; lift?: string; liftAmount?: number; edge?: string; cy?: number}> = ({
  grain = 0.3, vignette = 0.8, tint, tintAmount = 0.25, lift, liftAmount = 0.12, edge = '0,0,0', cy = 46,
}) => (
  <>
    {tint && <div style={{position: 'absolute', inset: 0, background: tint, mixBlendMode: 'multiply', opacity: tintAmount, pointerEvents: 'none'}} />}
    {lift && <div style={{position: 'absolute', inset: 0, background: lift, mixBlendMode: 'screen', opacity: liftAmount, pointerEvents: 'none'}} />}
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: `radial-gradient(ellipse 82% 64% at 50% ${cy}%, rgba(${edge},0) 38%, rgba(${edge},${(0.55 * vignette).toFixed(3)}) 82%, rgba(${edge},${(0.9 * vignette).toFixed(3)}) 100%)`}} />
    {grain > 0.01 && <div style={{position: 'absolute', inset: 0, backgroundImage: GRAIN_URL, backgroundSize: '360px', mixBlendMode: 'overlay', opacity: grain, pointerEvents: 'none'}} />}
  </>
);
/** A soft pool / cone of light as a CSS layer (screen-blended): centre (x, y) px, radii rx × ry px. */
export const Sorot: React.FC<{x: number; y: number; rx: number; ry: number; color?: string; level?: number}> = ({x, y, rx, ry, color = '255,214,150', level = 1}) => (
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen',
    background: `radial-gradient(ellipse ${rx}px ${ry}px at ${x}px ${y}px, rgba(${color},${(0.5 * level).toFixed(3)}) 0%, rgba(${color},${(0.18 * level).toFixed(3)}) 45%, rgba(${color},0) 100%)`}} />
);
