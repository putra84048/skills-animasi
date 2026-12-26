// Shared helpers for the v2.4 theme kits (SURAU, GULIR, BIDIK, TEMPEL, LIPUTAN, MANIS, UBIN, GORES). Our own code.
import React from 'react';
import {OffthreadVideo, staticFile} from 'remotion';
import {clamp, prog, sample} from '../lib/anim.js';
import {original} from './podkit.jsx';
import {qOut, textMetrics} from './zoomkit.js';

export const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
// a deterministic hash in 0..1
export const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
// the caption line on the canvas (the caption wrapper is drawn with its origin there)
export const capCanvas = (E) => (E.captions && E.captions.y) || E.height * 0.8;
export const twF = (s, fs, w, f) => textMetrics(String(s), f, w, fs).w;
// greedy word wrap with real font metrics
export const wrapF = (text, fs, maxW, w, f) => {
  const out = [];
  let cur = '';
  String(text || '').split(/\s+/).filter(Boolean).forEach((x) => {
    const nx = cur ? cur + ' ' + x : x;
    if (cur && twF(nx, fs, w, f) > maxW) { out.push(cur); cur = x; } else cur = nx;
  });
  if (cur) out.push(cur);
  return out;
};
// caption page words into lines (max `maxLines`), measuring each word with `wfs` (word -> [font, weight, size])
export const capLines = (words, maxW, wfs, maxLines = 3) => {
  const lines = [];
  let cur = [], cw = 0;
  words.forEach((w) => {
    const [f, wt, fs] = wfs(w);
    const ww = twF(w.text, fs, wt, f), sp = twF(' ', fs, wt, f);
    if (cur.length && cw + sp + ww > maxW) { lines.push({words: cur, w: cw}); cur = []; cw = 0; }
    cur.push({...w, ww, sp}); cw += (cw ? sp : 0) + ww;
  });
  if (cur.length) lines.push({words: cur, w: cw});
  return lines.slice(0, maxLines);
};
// how far a caption page has come in (0..1): a fresh page after a pause eases in, a page right after another snaps
export const capEnter = (E, t, page, pi, dur = 0.16) => {
  const pages = (E.captions && E.captions.pages) || [];
  const prev = pages[pi - 1];
  const after = prev ? page.start - prev.end : 9;
  return after > 0.12 ? qOut(prog(t, page.start - dur, page.start)) : 1;
};
// typewriter: characters shown at time t
export const typedN = (s, t, at, cps = 36) => (t < at ? 0 : Math.min(String(s).length, Math.floor((t - at) * cps) + 1));
// a damped swing (radians), e.g. a lantern or a hanging sign settling after it drops in
export const swing = (t, at, amp = 0.35, w = 7, k = 1.6) => (t < at ? 0 : amp * Math.exp(-k * (t - at)) * Math.sin(w * (t - at)));
// the face on the source footage at time t: [x, y, h] (fractions of the source frame)
export const faceAt = (E, t) => sample(E.faces, t) || [0.5, 0.4, 0.2];
// the speaker, still talking, framed on their face inside a w x h box (fy = where the face sits, 0..1 of the box)
export const SpeakerVideo = ({E, at, w, h, filter, fy = 0.44, zoom = 1, bg = '#111'}) => {
  const vw = E.footage.width || 1080, vh = E.footage.height || 1920;
  const f = sample(E.faces, at) || [0.5, 0.4, 0.2];
  const sc = Math.max((h * 0.5 * zoom) / ((f[2] || 0.2) * vh), w / vw, h / vh);
  const dw = vw * sc, dh = vh * sc;
  const left = clamp(w / 2 - f[0] * dw, w - dw, 0), top = clamp(h * fy - f[1] * dh, h - dh, 0);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: bg}}>
      <OffthreadVideo src={staticFile(E.footage.src)} muted style={{position: 'absolute', left, top, width: dw, height: dh, maxWidth: 'none',
        filter: original(E) ? 'none' : filter}} />
    </div>
  );
};
// an n-point star polygon (outer radius r, inner ri) as SVG points around (cx, cy)
export const starPts = (cx, cy, r, ri, n = 8, rot = 0) => {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (Math.PI * i) / n - Math.PI / 2, rr = i % 2 ? ri : r;
    p.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return p.join(' ');
};
// the fraction of a text revealed left to right while it is said (a word list with start/end), for strokes and wipes
export const sayProg = (t, a, b) => clamp((t - a) / Math.max(0.2, b - a));
