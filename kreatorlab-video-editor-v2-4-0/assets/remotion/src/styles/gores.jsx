// GORES (v2.4): one line tells the story. A darker, quieter picture, and a single chalk line that is never lifted
// from the board: it draws a small pictogram beside the speaker and then turns into the next one as they speak (a
// heart becomes a flame, the flame shrinks, a drop of water falls on it, an arrow climbs). The line glows in the
// colour of what it is (ember for fire, blue for water, chalk for the rest). The full page is a black board: the
// speaker in a circle the line drew, and the one line changing shape under them. Words that are wrong get crossed
// out; proof gets a tick in a box. The one-line pictograms come from our PIKTO look (Kreatorlab Motion Graphics).
// Drawn from scratch in code.
// Captions `gores`: Inter Tight in white, a chalk line runs under the words as they are said; key words in ember.
// Layer `Gelap`: a deep vignette and a low gradient so the line and the words glow.
// Elements (creative.json overlays; times are planner time refs):
//   GarisPage {items: [{shape, text, at, tremble}]}   full frame: a black board, the speaker in a drawn circle, one
//                                         big line that becomes each shape on its word, the spoken label under it
//   Gores     {shape, at, text, textAt, shape2, shape2At, text2, text2At, layout}   a pictogram drawn in one
//                                         stroke with a label; with `shape2` it turns into a second shape on
//                                         `shape2At`. layout center (under the chin, label beside it, the default),
//                                         left / right (beside the face, label under it)
//   Coret     {kicker, kickerAt, text, at, strikeAt}   a word written by hand, then crossed out by the line
//   Bukti     {text, at, text2, text2At}  a hand-drawn box, a tick drawn into it on the word, the word beside it
// Shapes: api apiKecil apiBesar hati tetes naik orang bintang buku centang rumah garis
// Full pages open with the pen sweeping the frame in rows (`scan` transition, plates.jsx).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {Cut} from './plates.jsx';
import {original} from './podkit.jsx';
import {qOut} from './zoomkit.js';
import {capCanvas, capLines, num, rnd, SpeakerVideo, twF} from './kitbase.jsx';

const K = {board: '#0B0B0C', chalk: '#F4F1EA', dim: '#8E8A82', ember: '#FF8A3D', water: '#7CC4FF', grey: 'rgba(244,241,234,0.42)'};
const CAP = 'InterTight', LABEL = 'InstrumentSerif', MONO = 'GeistMono';

// ------------------------------------------------------------------------------------------------ one-line shapes
// each is one continuous stroke in a 200 x 200 box (M once, then L / C / Q / Z); a line may run back over itself
const SRC = {
  api: 'M100 192 C52 192 34 158 42 122 C48 96 66 84 66 56 C84 68 92 82 92 98 C104 72 108 42 98 12 C140 40 166 86 162 132 '
    + 'C159 168 136 192 100 192 C80 186 74 162 84 142 C91 128 98 120 100 104 C112 124 122 140 119 160 C116 178 110 188 100 192',
  hati: 'M100 176 C40 136 16 96 36 62 C53 34 88 36 100 66 C112 36 147 34 164 62 C184 96 160 136 100 176 Z',
  tetes: 'M100 18 C121 60 156 94 156 130 C156 166 130 188 100 188 C70 188 44 166 44 130 C44 94 79 60 100 18 Z',
  naik: 'M18 172 L68 122 L102 148 L172 62 L140 64 L172 62 L170 94',
  orang: 'M70 190 L100 128 L130 190 L100 128 L100 84 L62 106 L100 84 L138 106 L100 84 L100 74 C78 74 78 32 100 32 C122 32 122 74 100 74',
  bintang: 'M100 14 L122 74 L186 76 L136 116 L154 178 L100 142 L46 178 L64 116 L14 76 L78 74 Z',
  buku: 'M100 62 C80 46 46 46 24 56 L24 160 C46 150 80 150 100 166 C120 150 154 150 176 160 L176 56 C154 46 120 46 100 62 L100 166',
  centang: 'M36 104 L82 150 L166 50',
  rumah: 'M80 180 L30 180 L30 90 L100 30 L170 90 L170 180 L120 180 L120 130 L80 130 L80 180',
  garis: 'M20 100 L180 100',
};
// named shapes: [source, scale, pivot y, colour]; fire scales from its base so a small flame still sits on the ground
const SHAPES = {
  api: ['api', 0.85, 192, 'ember'], apiKecil: ['api', 0.55, 192, 'ember'], apiBesar: ['api', 1.0, 192, 'ember'],
  hati: ['hati', 1, 100, 'ember'], tetes: ['tetes', 0.9, 100, 'water'], naik: ['naik', 1, 100, 'chalk'], orang: ['orang', 1, 100, 'chalk'],
  bintang: ['bintang', 1, 100, 'chalk'], buku: ['buku', 1, 100, 'chalk'], centang: ['centang', 1, 100, 'ember'], rumah: ['rumah', 1, 100, 'chalk'],
  garis: ['garis', 1, 100, 'chalk'],
};
const N = 180;
// parse one stroke into dense points, then resample N points evenly along its length (so any two shapes can blend)
const sampleSrc = (d) => {
  const tok = d.match(/[MLCQZ]|-?\d*\.?\d+/g) || [];
  const pts = [];
  let i = 0, cmd = '', cx = 0, cy = 0, sx = 0, sy = 0;
  const nx = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[MLCQZ]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') { cx = nx(); cy = nx(); sx = cx; sy = cy; pts.push([cx, cy]); cmd = 'L'; }
    else if (cmd === 'L') { const x = nx(), y = nx(); for (let k = 1; k <= 12; k++) pts.push([lerp(cx, x, k / 12), lerp(cy, y, k / 12)]); cx = x; cy = y; }
    else if (cmd === 'C') {
      const x1 = nx(), y1 = nx(), x2 = nx(), y2 = nx(), x = nx(), y = nx();
      for (let k = 1; k <= 24; k++) {
        const u = k / 24, v = 1 - u;
        pts.push([v * v * v * cx + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x, v * v * v * cy + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y]);
      }
      cx = x; cy = y;
    } else if (cmd === 'Q') {
      const x1 = nx(), y1 = nx(), x = nx(), y = nx();
      for (let k = 1; k <= 18; k++) { const u = k / 18, v = 1 - u; pts.push([v * v * cx + 2 * v * u * x1 + u * u * x, v * v * cy + 2 * v * u * y1 + u * u * y]); }
      cx = x; cy = y;
    } else if (cmd === 'Z') { for (let k = 1; k <= 12; k++) pts.push([lerp(cx, sx, k / 12), lerp(cy, sy, k / 12)]); cx = sx; cy = sy; cmd = ''; }
    else i++;
  }
  const acc = [0];
  for (let k = 1; k < pts.length; k++) acc.push(acc[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const L = acc[acc.length - 1] || 1, out = [];
  let j = 0;
  for (let k = 0; k < N; k++) {
    const s = (k / (N - 1)) * L;
    while (j < acc.length - 2 && acc[j + 1] < s) j++;
    const f = (s - acc[j]) / Math.max(1e-6, acc[j + 1] - acc[j]);
    out.push([lerp(pts[j][0], pts[j + 1][0], clamp(f)), lerp(pts[j][1], pts[j + 1][1], clamp(f))]);
  }
  return out;
};
const CACHE = {};
const shapePts = (name) => {
  const key = SHAPES[name] ? name : 'garis';
  if (CACHE[key]) return CACHE[key];
  const [src, s, py] = SHAPES[key];
  CACHE[key] = sampleSrc(SRC[src]).map(([x, y]) => [100 + (x - 100) * s, py + (y - py) * s]);
  return CACHE[key];
};
const shapeCol = (name) => K[(SHAPES[name] || SHAPES.garis)[3]];
const isFire = (name) => /^api/.test(String(name));
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixHex = (a, b, f) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], f))).join(',')})`;
};
// a smooth in-out for the morph itself
const sm = (p) => p * p * (3 - 2 * p);

// the line at time t for a list of {shape, at}: drawn on from `drawAt`, then each shape blends into the next
const lineAt = (seq, t, drawAt) => {
  let i = -1;
  seq.forEach((s, k) => { if (t >= s.at - 0.02) i = k; });
  const cur = seq[Math.max(0, i)], prev = i > 0 ? seq[i - 1] : cur;
  const m = i > 0 ? sm(clamp((t - cur.at) / 0.6)) : 1;
  const A = shapePts(prev.shape), B = shapePts(cur.shape);
  const fire = lerp(isFire(prev.shape) ? 1 : 0, isFire(cur.shape) ? 1 : 0, m), tremble = cur.tremble ? 1 : 0;
  const pts = A.map((a, k) => {
    let x = lerp(a[0], B[k][0], m), y = lerp(a[1], B[k][1], m);
    if (fire > 0) {  // the flame licks: points move more the higher they are
      const h = clamp((196 - y) / 190);
      x += Math.sin(t * 6.3 + k * 0.4) * 3.2 * h * fire;
      y -= (Math.sin(t * 9.1 + k * 0.25) * 0.5 + 0.5) * 6 * h * h * fire;
    }
    if (tremble) { x += Math.sin(t * 43 + k) * 1.6; y += Math.cos(t * 37 + k * 1.3) * 1.2; }
    return [x, y];
  });
  return {pts, color: mixHex(shapeCol(prev.shape), shapeCol(cur.shape), m), draw: clamp((t - drawAt) / 0.7)};
};
// draws a point list as one stroke (s = scale from the 200 box); `draw` 0..1 reveals it along its length with a pen tip
const Stroke = ({pts, color, draw = 1, s = 1, x = 0, y = 0, w = 7, glow = true}) => {
  const n = Math.max(2, Math.round(pts.length * clamp(draw)));
  if (draw <= 0) return null;
  const d = pts.slice(0, n).map((p, k) => `${k ? 'L' : 'M'}${(x + p[0] * s).toFixed(1)} ${(y + p[1] * s).toFixed(1)}`).join('');
  const tip = pts[n - 1];
  return (
    <g style={glow ? {filter: `drop-shadow(0 0 ${(8 * Math.max(1, s * 0.6)).toFixed(0)}px ${color})`} : undefined}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {draw < 1 ? <circle cx={x + tip[0] * s} cy={y + tip[1] * s} r={w * 0.9} fill="#FFFFFF" /> : null}
    </g>
  );
};
const faceOr = (E, a) => faceOnCanvas(E, a) || {x: E.width / 2, y: E.height * 0.36, h: E.height * 0.18};

// ------------------------------------------------------------------------------------------------ captions
const GoresCaption = ({E, t, page, pi, S, size, fadeOut, inPage}) => {
  const W = E.width;
  const fs = size || 66, lh = Math.round(fs * 1.34);
  const L = capLines(page.words, Math.min(W * 0.82, 1200), () => [CAP, 700, fs], 2);
  const q = Math.min(clamp((t - page.start + 0.1) / 0.1), fadeOut ?? 1);
  if (q <= 0.001 || !L.length) return null;
  const y0 = capCanvas(E), top = inPage ? 0 : y0 - (L.length * lh) / 2;
  return (
    <div style={{position: 'absolute', left: 0, top: inPage ? 0 : -y0, width: W, height: E.height, pointerEvents: 'none', opacity: q}}>
      {L.map((ln, li) => {
        const x0 = W / 2 - ln.w / 2, y = top + li * lh;
        // the chalk line runs under the words already said
        let said = 0, acc = 0;
        ln.words.forEach((w, k) => { if (t >= w.start - 0.05) said = acc + w.ww * clamp((t - w.start + 0.05) / 0.18); acc += w.ww + (k < ln.words.length - 1 ? w.sp : 0); });
        const uy = y + lh * 0.92, segs = Math.max(2, Math.round(said / 24));
        const ud = Array.from({length: segs + 1}, (_, k) => `${k ? 'L' : 'M'}${(x0 + (said * k) / segs).toFixed(1)} ${(uy + Math.sin(k * 1.7 + pi) * 1.8).toFixed(1)}`).join('');
        return (
          <div key={li}>
            <svg width={W} height={E.height} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              {said > 2 ? <path d={ud} fill="none" stroke={K.chalk} strokeWidth={5} strokeLinecap="round" opacity={0.85} /> : null}
            </svg>
            <div style={{position: 'absolute', left: x0, top: y, height: lh, whiteSpace: 'nowrap'}}>
              {ln.words.map((w, k) => (
                <span key={k} style={{display: 'inline-block', marginRight: k < ln.words.length - 1 ? w.sp : 0, fontFamily: CAP, fontWeight: 700, fontSize: fs,
                  lineHeight: `${lh}px`, color: w.emph ? K.ember : K.chalk, opacity: t >= w.start - 0.05 ? 1 : 0.38,
                  textShadow: w.emph && t >= w.start ? `0 0 18px rgba(255,138,61,0.55), 0 2px 8px rgba(0,0,0,0.6)` : '0 2px 10px rgba(0,0,0,0.65)'}}>{w.text}</span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer: the dark
const Gelap = ({E}) => (original(E) ? null : (
  <>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 78% 58% at 50% 40%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 100%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
  </>
));
const goresFootage = () => ({filter: 'saturate(0.72) contrast(1.08) brightness(0.86)'});

// ------------------------------------------------------------------------------------------------ GarisPage
const PageSubs = ({E, t, y}) => {
  const pages = (E.captions && E.captions.pages) || [];
  const pi = pages.findIndex((p) => t >= p.start - 0.08 && t < p.end);
  if (pi < 0) return null;
  const S = (E.style && E.style.captions) || {};
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: E.width}}>
      <GoresCaption E={E} t={t} page={pages[pi]} pi={pi} S={S} size={Math.min(S.size || 66, 60)} inPage />
    </div>
  );
};
const GarisPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start;
  const seq = (o.items || []).slice(0, 6).map((it, i) => ({shape: SHAPES[it.shape] ? it.shape : 'garis', s: String(it.text || ''), at: num(it.at, a + 0.6 + i * 1.5), tremble: !!it.tremble}));
  if (!seq.length) seq.push({shape: 'garis', s: '', at: a + 0.3});
  const r = 196, ccx = W / 2, ccy = 390;
  const circ = clamp((t - a - 0.05) / 0.6);
  const L = lineAt(seq, t, Math.max(a + 0.35, seq[0].at - 0.5));
  const sc = 3.1, px = W / 2 - 100 * sc, py = 610;
  const cur = seq.reduce((acc, s, k) => (t >= s.at - 0.02 ? k : acc), -1);
  const circD = Array.from({length: 73}, (_, k) => {
    const ang = -Math.PI / 2 + (k / 72) * Math.PI * 2 * circ, wob = 1 + Math.sin(k * 0.9) * 0.006;
    return `${k ? 'L' : 'M'}${(ccx + Math.cos(ang) * r * wob).toFixed(1)} ${(ccy + Math.sin(ang) * r * wob).toFixed(1)}`;
  }).join('');
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 50% at 50% 46%, #18181A, ${K.board})`}} />
      <div style={{position: 'absolute', left: ccx - r + 8, top: ccy - r + 8, width: (r - 8) * 2, height: (r - 8) * 2, borderRadius: '50%', overflow: 'hidden',
        opacity: clamp((t - a - 0.25) / 0.3)}}>
        <SpeakerVideo E={E} at={a + 0.4} w={(r - 8) * 2} h={(r - 8) * 2} fy={0.46} zoom={1.15} filter="saturate(0.72) contrast(1.08) brightness(0.9)" />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d={circD} fill="none" stroke={K.chalk} strokeWidth={6} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${K.chalk})`}} />
        <Stroke pts={L.pts} color={L.color} draw={L.draw} s={sc} x={px} y={py} w={11} />
      </svg>
      {seq.map((s, k) => {
        if (!s.s) return null;
        // the old label leaves quickly before the new one is written, so two words never sit on top of each other
        const on = clamp((t - s.at - (k ? 0.16 : 0)) / 0.3), off = k < seq.length - 1 ? clamp((t - seq[k + 1].at) / 0.14) : 0;
        if (k > cur || off >= 1) return null;
        return (
          <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 1236, textAlign: 'center', fontFamily: LABEL, fontStyle: 'italic', fontSize: 104, lineHeight: '120px',
            color: K.chalk, whiteSpace: 'nowrap', opacity: on * (1 - off), clipPath: `inset(0 ${((1 - qOut(on)) * 100).toFixed(1)}% 0 0)`}}>{s.s}</div>
        );
      })}
      <PageSubs E={E} t={t} y={1480} />
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ Gores
const Gores = ({E, t, o}) => {
  const W = E.width, a = o.start, at = num(o.at, a + 0.1), textAt = num(o.textAt, at + 0.2);
  const seq = [{shape: SHAPES[o.shape] ? o.shape : 'garis', at}];
  if (o.shape2 && SHAPES[o.shape2]) seq.push({shape: o.shape2, at: num(o.shape2At, at + 1.2)});
  const at2 = num(o.text2At, seq[1] ? seq[1].at : at + 1.2);
  const s1 = String(o.text || ''), s2 = String(o.text2 || '');
  const L = lineAt(seq, t, at);
  const side = o.layout === 'left' || o.layout === 'right' ? o.layout : '';
  const f = faceOr(E, a), swap = s2 ? clamp((t - at2 - 0.16) / 0.3) : 0;
  let box, fs, x0, y, lx, ly, lwMax, align;
  if (side) {
    // beside the face: the pictogram at eye height in the free side of the frame, the label under it
    box = 230; fs = 70;
    const room = side === 'left' ? f.x - f.h * 0.5 : E.width - (f.x + f.h * 0.5);
    const cx = side === 'left' ? Math.max(box / 2 + 30, room / 2) : W - Math.max(box / 2 + 30, room / 2);
    x0 = cx - box / 2; y = clamp(f.y - box * 0.55, E.height * 0.1, E.height * 0.5); lwMax = Math.max(box + 40, room - 20);
    lx = cx - lwMax / 2; ly = y + box + 14; align = 'center';
  } else {
    box = 250; fs = 86;
    const lw = Math.max(twF(s1, fs, 400, LABEL), s2 ? twF(s2, fs, 400, LABEL) : 0), total = box + 30 + lw;
    x0 = W / 2 - total / 2; y = clamp(f.y + f.h * 0.6, E.height * 0.3, capCanvas(E) - box - 70); lx = x0 + box + 30; ly = y; lwMax = lw + 10; align = 'left';
  }
  const sc = box / 200;
  const lbl = (s, q) => (
    <div style={{position: 'absolute', left: 0, top: 0, width: lwMax, textAlign: align, fontFamily: LABEL, fontStyle: 'italic', fontSize: fs,
      lineHeight: side ? `${Math.round(fs * 1.1)}px` : `${box}px`, color: K.chalk, whiteSpace: side ? 'normal' : 'nowrap',
      opacity: q, clipPath: `inset(-10% ${((1 - qOut(q)) * 100).toFixed(1)}% -10% 0)`, textShadow: '0 2px 14px rgba(0,0,0,0.8)'}}>{s}</div>
  );
  return (
    <AbsoluteFill>
      <svg width={W} height={E.height} style={{position: 'absolute', inset: 0}}>
        <Stroke pts={L.pts} color={L.color} draw={L.draw} s={sc} x={x0} y={y} w={7} />
      </svg>
      <div style={{position: 'absolute', left: lx, top: ly, width: lwMax, height: side ? fs * 2.4 : box}}>
        {lbl(s1, clamp((t - textAt) / 0.35) * (1 - (s2 ? clamp((t - at2) / 0.14) : 0)))}
        {s2 ? lbl(s2, swap) : null}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Coret
const Coret = ({E, t, o}) => {
  const W = E.width, a = o.start, at = num(o.at, a + 0.3), kAt = num(o.kickerAt, a + 0.05), strikeAt = num(o.strikeAt, at + 0.9);
  const s = String(o.text || ''), kicker = String(o.kicker || '');
  const fs = Math.min(170, (W - 200) / Math.max(1, twF(s, 100, 400, LABEL)) * 100), tw = twF(s, fs, 400, LABEL);
  const f = faceOr(E, a), y = clamp(f.y + f.h * 0.7, E.height * 0.32, E.height * 0.78 - fs * 1.4);
  const x0 = W / 2 - tw / 2, write = qOut(clamp((t - at) / 0.55)), st = clamp((t - strikeAt) / 0.4);
  // three passes back and forth across the word, a little uneven, like a hand crossing it out fast
  const sy = y + fs * 0.62, pass = [[x0 - 30, sy + 6], [x0 + tw + 30, sy - 14], [x0 - 10, sy + 10], [x0 + tw + 20, sy - 4], [x0 + 10, sy + 16]];
  const dense = [];
  pass.forEach((p, k) => { if (k) for (let j = 1; j <= 20; j++) dense.push([lerp(pass[k - 1][0], p[0], j / 20), lerp(pass[k - 1][1], p[1], j / 20)]); else dense.push(p); });
  return (
    <AbsoluteFill>
      {kicker ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: y - 70, textAlign: 'center', fontFamily: MONO, fontWeight: 500, fontSize: 40, letterSpacing: 10,
          color: K.ember, opacity: clamp((t - kAt) / 0.25), textTransform: 'uppercase'}}>{kicker}</div>
      ) : null}
      <div style={{position: 'absolute', left: x0, top: y, fontFamily: LABEL, fontStyle: 'italic', fontSize: fs, lineHeight: `${Math.round(fs * 1.2)}px`, color: K.chalk,
        whiteSpace: 'nowrap', clipPath: `inset(-20% ${((1 - write) * 100).toFixed(1)}% -20% -5%)`, opacity: lerp(1, 0.45, st), textShadow: '0 2px 18px rgba(0,0,0,0.7)'}}>{s}</div>
      <svg width={W} height={E.height} style={{position: 'absolute', inset: 0}}>
        <Stroke pts={dense} color={K.ember} draw={st} w={9} />
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Bukti
const Bukti = ({E, t, o}) => {
  const W = E.width, a = o.start, at = num(o.at, a + 0.9), at2 = num(o.text2At, at + 0.8);
  const s1 = String(o.text || ''), s2 = String(o.text2 || '');
  const box = 210, fs = 130, lw = Math.max(twF(s1, fs, 400, LABEL), 10), total = box + 44 + lw;
  const x0 = W / 2 - total / 2, f = faceOr(E, a), y = clamp(f.y + f.h * 0.66, E.height * 0.32, E.height * 0.8 - box - 90);
  // a square drawn by hand: corners overshoot a little and the last side does not quite close
  const sq = [[6, 10], [204, 4], [200, 206], [2, 200], [8, 22]];
  const sqPts = [];
  sq.forEach((p, k) => { if (k) for (let j = 1; j <= 30; j++) sqPts.push([lerp(sq[k - 1][0], p[0], j / 30), lerp(sq[k - 1][1], p[1], j / 30)]); else sqPts.push(p); });
  const tick = shapePts('centang').map(([x, y_]) => [x * 1.0, y_ * 1.0]);
  return (
    <AbsoluteFill>
      <svg width={W} height={E.height} style={{position: 'absolute', inset: 0}}>
        <Stroke pts={sqPts} color={K.chalk} draw={clamp((t - a - 0.05) / 0.7)} x={x0} y={y} w={7} />
        <Stroke pts={tick} color={K.ember} draw={qOut(clamp((t - at) / 0.35))} s={box / 200} x={x0} y={y} w={13} />
      </svg>
      <div style={{position: 'absolute', left: x0 + box + 44, top: y, height: box, lineHeight: `${box}px`, fontFamily: LABEL, fontStyle: 'italic', fontSize: fs, color: K.chalk,
        whiteSpace: 'nowrap', opacity: clamp((t - at) / 0.2), clipPath: `inset(-20% ${((1 - qOut(clamp((t - at) / 0.45))) * 100).toFixed(1)}% -20% -5%)`,
        textShadow: '0 2px 18px rgba(0,0,0,0.7)'}}>{s1}</div>
      {s2 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: y + box + 26, textAlign: 'center', fontFamily: CAP, fontWeight: 700, fontSize: 52, color: K.chalk,
          opacity: clamp((t - at2) / 0.25), letterSpacing: 1, textShadow: '0 2px 10px rgba(0,0,0,0.7)'}}>{s2}</div>
      ) : null}
    </AbsoluteFill>
  );
};

export const OVERLAYS = {GarisPage, Gores, Coret, Bukti};
export const CAPTIONS = {gores: GoresCaption};
export const LAYERS = {gores: {under: Gelap}};
export const FOOTAGE = {gores: goresFootage};
