// The film layer and the hits: what makes every frame look projected. All of it is driven by the frame number and a
// per-video seed, so a re-render is identical and two videos never share a grain or desk pattern.
//   grain      4 chunky noise tiles (gaussian, sigma 38 around mid grey, drawn at half size and blown up blocky),
//              cycled every frame, overlay at 0.22
//   flicker    the whole frame's brightness changes every frame within ±2.5 %, with a warm wash on the bright frames
//   dust       3 chances a frame, each 28 %: a cream speck, radius 1–3.5 px, at 0.35
//   scratch    a new chance every 3 frames, 14 %: a vertical hairline 1.5 px wide, slanting 4 px, at 0.10
//   weave      the whole picture jitters ±0.6 px in x and y every frame (the projector gate)
//   desk       6-octave fBm mottle (gamma 1.3) under the wood grain, a new seed per video, drifting ±12 px / ±8 px
//   blur       camera motion blur from screen speed: min(4, speed / 30) px along the move, on above 0.4 px
//   shake      every hit shakes the frame 14 px / 10 px, dying away with k² over 0.45 s
//   burn       a warm light-burn (255,226,180) blooms to 0.9 at a hit or a chapter change and is gone `dur` after
//   shutter    a black blink from 0.07 s before a cut to 0.03 s after it
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {seeded} from '../engine/rand.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const FILM = {grain: 0.22, grainSigma: 38, flicker: 0.025, dust: 3, dustP: 0.28, scratchP: 0.14, weave: 0.6};
export const HIT = {x: 14, y: 10, dur: 0.45};
export const BURN = {peak: 0.9, dur: 0.35, chapterDur: 0.5};

// ---- per-frame random numbers (same frame + seed = same numbers)
const rnd = (seed, frame, salt) => seeded(((seed * 7919) ^ (frame * 104729) ^ (salt * 15485863)) >>> 0);

// ---- chunky grain: 4 tiles at 960 x 540, made once per page
const GW = 960, GH = 540;
let TILES = null;
function grainTiles(seed) {
  if (TILES && TILES.seed === seed) return TILES.list;
  const list = [];
  for (let k = 0; k < 4; k++) {
    const r = seeded(seed * 31 + k * 977 + 5), px = new Uint8ClampedArray(GW * GH * 4);
    for (let i = 0; i < GW * GH; i++) {
      // Box-Muller: one gaussian per pixel, sigma 38 around 128
      const u = Math.max(1e-9, r()), v = r();
      const g = 128 + FILM.grainSigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v);
      px[4 * i] = px[4 * i + 1] = px[4 * i + 2] = g; px[4 * i + 3] = 255;
    }
    list.push(px);
  }
  TILES = {seed, list};
  return list;
}
export const FilmGrain = ({frame, seed, opacity = FILM.grain}) => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    ctx.putImageData(new ImageData(grainTiles(seed)[frame % 4], GW, GH), 0, 0);
  }, [frame, seed]);
  return <canvas ref={ref} width={GW} height={GH} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, imageRendering: 'pixelated',
    mixBlendMode: 'overlay', opacity, pointerEvents: 'none'}} />;
};

// ---- flicker: brightness factor for this frame, and the warm wash on bright frames
export const flickerAt = (seed, frame) => {
  const r = rnd(seed, frame, 1);
  const f = 1 + FILM.flicker * (2 * r() - 1);
  return {bright: f, wash: Math.max(0, (f - 1) * 0.6 + 0.012)};
};
export const weaveAt = (seed, frame) => { const r = rnd(seed, frame, 2); return {x: FILM.weave * (2 * r() - 1), y: FILM.weave * (2 * r() - 1)}; };

// ---- dust specks and the hairline scratch (screen space, on the film)
export const Dust = ({seed, frame}) => {
  const r = rnd(seed, frame, 3), specks = [];
  for (let i = 0; i < FILM.dust; i++) {
    const on = r() < FILM.dustP, x = r() * 1920, y = r() * 1080, rad = 1 + 2.5 * r(), sx = 0.6 + 0.8 * r(), a = r() * 180;
    if (on) specks.push(<ellipse key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} rx={rad.toFixed(2)} ry={(rad * sx).toFixed(2)} transform={`rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`} fill="#f0e4cc" opacity="0.35" />);
  }
  const win = Math.floor(frame / 3), q = rnd(seed, win, 4);
  let scratch = null;
  if (q() < FILM.scratchP) {
    const x = 60 + q() * 1800, slant = (q() < 0.5 ? -1 : 1) * 4, y0 = q() * 300, y1 = 780 + q() * 300;
    scratch = <line x1={x} y1={y0} x2={x + slant} y2={y1} stroke="#f3ead8" strokeWidth="1.5" opacity="0.10" />;
  }
  if (!specks.length && !scratch) return null;
  return <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>{scratch}{specks}</svg>;
};

// ---- the desk: one seamless 6-octave fBm tile (512 px for 1024 world px), drawn through the camera each frame
const TILE = 512, TILE_WORLD = 1024;
let DESK = null;
function deskTile(seed, lo, hi) {
  const key = `${seed}:${lo}:${hi}`;
  if (DESK && DESK.key === key) return DESK.canvas;
  const val = new Float32Array(TILE * TILE);
  let amp = 1, tot = 0;
  for (let o = 0; o < 6; o++) {
    const P = 3 << o, r = seeded(seed * 131 + o * 7 + 1), g = new Float32Array(P * P);
    for (let i = 0; i < g.length; i++) g[i] = r();
    for (let y = 0; y < TILE; y++) {
      const fy = (y / TILE) * P, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty), y0 = iy % P, y1 = (iy + 1) % P;
      for (let x = 0; x < TILE; x++) {
        const fx = (x / TILE) * P, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), x0 = ix % P, x1 = (ix + 1) % P;
        const a = g[y0 * P + x0] + (g[y0 * P + x1] - g[y0 * P + x0]) * sx, b = g[y1 * P + x0] + (g[y1 * P + x1] - g[y1 * P + x0]) * sx;
        val[y * TILE + x] += amp * (a + (b - a) * sy);
      }
    }
    tot += amp; amp *= 0.5;
  }
  const c = document.createElement('canvas'); c.width = c.height = TILE;
  const ctx = c.getContext('2d'), img = ctx.createImageData(TILE, TILE);
  for (let i = 0; i < val.length; i++) {
    const v = Math.pow(clamp01((val[i] / tot - 0.18) / 0.64), 1.3);
    for (let k = 0; k < 3; k++) img.data[4 * i + k] = lo[k] + (hi[k] - lo[k]) * v;
    img.data[4 * i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  DESK = {key, canvas: c};
  return c;
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// cam: {x, y, z, rot}; drift in screen px
export const DeskMottle = ({cam, frame, seed, lo = '#16130e', hi = '#403829'}) => {
  const ref = useRef(null);
  const dx = 12 * Math.sin(frame / 90), dy = 8 * Math.cos(frame / 110);
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    const pat = ctx.createPattern(deskTile(seed, hex(lo), hex(hi)), 'repeat');
    const k = TILE_WORLD / TILE;   // world px per tile px
    // half-size canvas: screen = (world - cam) * z rotated, + centre, + drift; all / 2
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(480 + dx / 2, 270 + dy / 2);
    ctx.rotate(((cam.rot || 0) * Math.PI) / 180);
    ctx.scale(cam.z / 2, cam.z / 2);
    ctx.translate(-cam.x, -cam.y);
    ctx.scale(k, k);
    ctx.fillStyle = pat;
    const w = 2400 / cam.z / k, h = 1500 / cam.z / k;
    ctx.fillRect(cam.x / k - w / 2, cam.y / k - h / 2, w, h);
  }, [cam.x, cam.y, cam.z, cam.rot, frame, seed, lo, hi]);
  return <canvas ref={ref} width={960} height={540} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />;
};

// ---- camera motion blur: screen speed (px/s) from the camera now and one frame back
export const motionBlur = (camNow, camPrev, fps) => {
  if (!camPrev) return null;
  const vx = (camNow.x - camPrev.x) * camNow.z * fps, vy = (camNow.y - camPrev.y) * camNow.z * fps;
  const vz = Math.abs(camNow.z - camPrev.z) / camNow.z * fps * 1200;
  const speed = Math.hypot(vx, vy) + vz;
  const px = Math.min(4, speed / 30);
  if (px <= 0.4) return null;
  const lin = Math.hypot(vx, vy), share = speed ? lin / speed : 0;
  const ax = lin ? Math.abs(vx) / lin : 0, ay = lin ? Math.abs(vy) / lin : 0;
  // along the move for a pan; a zoom smears less (a radial streak, kept soft)
  return {sx: +(px * (share * ax + 0.35 * (1 - share))).toFixed(2), sy: +(px * (share * ay + 0.35 * (1 - share))).toFixed(2)};
};
export const BlurFilter = ({id, blur}) => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={blur ? `${blur.sx} ${blur.sy}` : '0'} edgeMode="duplicate" /></filter>
  </svg>
);

// ---- hits: frame shake (screen px) from a list of hit times (seconds)
export const hitShake = (hits, t, fps) => {
  let dx = 0, dy = 0;
  const f = t * fps;
  for (const h of hits || []) {
    const d = t - h;
    if (d < 0 || d >= HIT.dur) continue;
    const k = 1 - d / HIT.dur, k2 = k * k;
    dx += HIT.x * k2 * Math.sin(f * 2.1);
    dy += HIT.y * k2 * Math.cos(f * 2.7);
  }
  return {dx, dy};
};
// ---- light-burn: strength at t from [{t, dur}]
export const burnAt = (burns, t) => {
  let a = 0;
  for (const b of burns || []) {
    const dur = b.dur ?? BURN.dur, d = t - b.t;
    if (d < -0.4 * dur || d > dur) continue;
    const v = d < 0 ? 1 + d / (0.4 * dur) : 1 - d / dur;
    a = Math.max(a, BURN.peak * (b.k ?? 1) * v * v * (3 - 2 * v));
  }
  return a;
};
export const Burn = ({a}) => (a > 0.003 ? <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: a,
  background: 'radial-gradient(ellipse 70% 80% at 40% 50%, rgba(255,226,180,1) 0%, rgba(255,226,180,.55) 45%, rgba(255,226,180,0) 100%)'}} /> : null);
// ---- shutter: black from 0.07 s before a cut to 0.03 s after
export const shutterAt = (cuts, t) => (cuts || []).some((c) => t >= c - 0.07 && t < c + 0.03);
