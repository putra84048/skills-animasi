// PRESS (v4.2) - a warm editorial edit: the talk becomes a printed page. The live picture pulls back and turns out to
// be the photograph on a newspaper page; the camera travels to the headline, to the lines being read (each one inks
// in as it is spoken), then pushes back into the photograph until it is the frame again.
//   drift captions  a small grotesk line + ONE serif-italic key, set beside the speaker - left, right, centre in turn
//   PressPage       the page: headline, dek, the live photo (9:16), pull-quote lines; a sine camera between them
// Flat paper and ink (no texture overlays), original footage colour.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog} from '../lib/anim.js';
import {Footage, faceOnCanvas} from '../components/Footage.jsx';
import {measureText} from '../components/Depth.jsx';
import {camPath, cleanWord, qOut, sine, textMetrics} from './zoomkit.js';
import {legible, ztok} from './zoomfx.jsx';

const ptok = (E) => {
  const K = ztok(E), C = E.style.colors || {}, F = E.style.fonts || {};
  return {...K, paper: C.page || '#EFECE4', ink: C.pageInk || '#171614', bar: C.bar || '#CFCABD', rule: C.rule || '#171614',
    head: F.head || 'PlayfairDisplay', headW: F.headWeight || 600, accentSerif: F.accent || 'InstrumentSerif'};
};

// ------------------------------------------------------------------------------------------------ drift captions
// The emphasis run is the key (serif italic, big); the words before / after it are the small line(s). The whole block
// sits beside the speaker and changes side from page to page. style.captions: small (44), size (key, 104), key colour.
const splitKey = (words) => {
  const a = words.findIndex((w) => w.emph);
  if (a < 0) return {pre: words, key: [], post: []};
  let b = a; while (b + 1 < words.length && words[b + 1].emph) b++;
  return {pre: words.slice(0, a), key: words.slice(a, b + 1), post: words.slice(b + 1)};
};
const DriftCaption = ({E, t, page, pi, S, size, fadeOut, isHook}) => {
  const K = ptok(E), W = E.width, H = E.height;
  const shade = S.shade ?? K.shade;
  const f = faceOnCanvas(E, page.start) || {x: W / 2, y: H * 0.4, h: 380};
  const fh = clamp(f.h, 260, 520);
  const {pre, key, post} = splitKey(page.words);
  const small = S.small ?? 44;
  let ks = isHook ? (S.hookSize ?? size * 1.1) : size;
  const keyTxt = key.map((w) => cleanWord(w.text)).join(' ');
  const maxKey = W * 0.62;
  const kw = keyTxt ? measureText(keyTxt, K.accentSerif, 400, ks) * 1.04 : 0;
  if (kw > maxKey) ks *= maxKey / kw;
  // three anchors beside / under the speaker; a page without a key sits in the centre
  const slot = key.length ? [0, 1, 2, 1][pi % 4] : 2;
  const align = slot === 0 ? 'left' : slot === 1 ? 'right' : 'center';
  const top = clamp(f.y + fh * (slot === 2 ? 1.55 : slot === 0 ? 1.2 : 1.32), H * 0.5, H * 0.78);
  const y0 = (E.captions && E.captions.y) || H * 0.8;
  const line = (words, sz, fam, wt, italic, col, big) => (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center', columnGap: sz * 0.25, rowGap: 0,
      fontFamily: fam, fontWeight: wt, fontStyle: italic ? 'italic' : 'normal', fontSize: sz, lineHeight: big ? 1.0 : 1.16, color: col, letterSpacing: big ? '-0.01em' : '-0.012em',
      textShadow: legible(shade, sz * (big ? 0.6 : 1))}}>
      {words.map((w, k) => {
        const p = qOut(prog(t, w.start - (big ? 0.1 : 0.06), w.start + (big ? 0.36 : 0.22)));
        const txt = big ? cleanWord(w.text) : w.text;
        if (p <= 0) return <span key={k} style={{opacity: 0}}>{txt}</span>;
        return <span key={k} style={{display: 'inline-block', opacity: p, transform: `translateY(${((1 - p) * sz * (big ? 0.18 : 0.26)).toFixed(1)}px)`,
          filter: p < 0.98 ? `blur(${((1 - p) * (big ? 9 : 5)).toFixed(1)}px)` : 'none'}}>{txt}</span>;
      })}
    </div>
  );
  const boxW = align === 'center' ? W - 160 : W * 0.66;
  return (
    <div style={{position: 'absolute', top: top - y0, [align === 'right' ? 'right' : 'left']: align === 'center' ? 80 : 76, width: boxW, opacity: fadeOut,
      display: 'flex', flexDirection: 'column', rowGap: small * 0.08, alignItems: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center'}}>
      {pre.length ? line(pre, key.length ? small : (S.plain ?? 50), K.sans, S.weight || 600, false, S.text || '#FFFFFF', false) : null}
      {key.length ? line(key, ks, K.accentSerif, 400, true, S.key || K.key, true) : null}
      {post.length ? line(post, small * 0.96, K.sans, S.weight || 600, false, S.text || '#FFFFFF', false) : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ PressPage
// {start, end, headline (spoken), headlineAt, dek (spoken, the serif-italic standfirst beside the photo), dekAt,
//  lines: [{text (spoken), at}] (pull-quote lines; each inks in on its `at`), photo "left" | "right",
//  enter "photo" (the live frame pulls back into the photograph) | "fade", exit "photo" (the camera pushes into the
//  photograph until it is the frame) | "fade",
//  cam: [{at, to "page" | "headline" | "dek" | "lines" | "photo", s, dur}] (optional; planned from the timings when omitted)}
// Layer: top. Captions step aside for its window.
const greyBars = (K, x, y, w, h, seed = 0, lh = 26) => {
  const n = Math.max(0, Math.floor(h / lh));
  return Array.from({length: n}).map((_, r) => (
    <div key={`${x}-${y}-${r}`} style={{position: 'absolute', left: x, top: y + r * lh, height: 9, borderRadius: 2, background: K.bar,
      width: w * [1, 0.96, 0.9, 1, 0.93, 0.72][(r * 7 + seed * 3) % 6] * (r === n - 1 ? 0.6 : 1), opacity: (r + seed) % 9 === 8 ? 0 : 1}} />
  ));
};
const fitHeadline = (K, text, maxW, want) => {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const wOf = (ws, s) => textMetrics(ws.join(' '), K.head, K.headW, s).w;
  let best = {lines: [words], size: Math.min(want, want * maxW / Math.max(1, wOf(words, want)))};
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k), b = words.slice(k);
    const size = Math.min(want, want * maxW / Math.max(1, wOf(a, want), wOf(b, want)));
    const bal = Math.abs(wOf(a, want) - wOf(b, want));
    if (best.lines.length === 1 ? size > best.size * 1.02 : (size > best.size * 1.02 || (size > best.size * 0.98 && bal < best.bal))) best = {lines: [a, b], size, bal};
  }
  return best;
};
export const PressPage = ({E, t, o}) => {
  const K = ptok(E), W = E.width, H = E.height;
  const start = o.start, end = o.end ?? start + 6;
  if (t < start || t > end + 0.001) return null;
  const enter = o.enter || 'photo', exit = o.exit || 'photo';
  const M = 70, CW = W - M * 2;
  // ---- layout (page space = the canvas at camera scale 1)
  const hl = fitHeadline(K, o.headline, CW, o.headlineSize || 150);
  const hs = hl.size, hTop = 196, hH = hl.lines.length * hs * 1.03;
  const y1 = hTop + hH + 58;                               // photo row
  const PW = 396, PH = 704, ps = PW / W;                   // the live photograph, 9:16
  const right = o.photo === 'right';
  const px = right ? W - M - PW : M, cx = right ? M : M + PW + 40, cw = CW - PW - 40;
  const dekS = o.dekSize || 60;
  const dekWords = String(o.dek || '').split(/\s+/).filter(Boolean);
  const dekLines = []; { let cur = []; for (const w of dekWords) { const tr = [...cur, w]; if (cur.length && measureText(tr.join(' '), K.accentSerif, 400, dekS) > cw) { dekLines.push(cur); cur = [w]; } else cur = tr; } if (cur.length) dekLines.push(cur); }
  const dekH = dekLines.length * dekS * 1.12;
  const y2 = y1 + PH + 54;                                 // pull-quote lines
  const lines = (o.lines || []).filter((l) => l && l.text);
  const qS0 = o.lineSize || 62;
  const qS = Math.min(qS0, ...lines.map((l) => qS0 * (CW * 0.72) / Math.max(1, textMetrics(l.text, K.head, K.headW, qS0).w)));
  const qMax = Math.max(1, ...lines.map((l) => textMetrics(l.text, K.head, K.headW, qS).w)) + qS * 0.28;
  const hlW = Math.max(1, ...hl.lines.map((ws) => textMetrics(ws.join(' '), K.head, K.headW, hl.size).w));
  const qLH = qS * 1.3, qH = lines.length * qLH;
  const y3 = y2 + 26 + qH + 30;
  // ---- camera
  const sFull = W / PW;
  // each stop frames its text whole (never cropped) and stays inside the page
  const stop = (s, x, y) => ({s, x: clamp(x, W / (2 * s), W - W / (2 * s)), y: clamp(y, H / (2 * s), H - H / (2 * s))});
  const P = {
    page: {s: 1, x: W / 2, y: H / 2},
    photo: {s: sFull, x: px + PW / 2, y: y1 + PH / 2},
    headline: stop(clamp((W - 80) / hlW, 1, 1.3), M + hlW / 2, hTop + hH / 2 + 300),
    dek: stop(clamp((W - 70) / (cw + 30), 1, 1.7), cx + cw / 2, y1 + Math.max(dekH, 200) / 2 + 170),
    lines: stop(clamp((W - 90) / qMax, 1, 1.55), M + qMax / 2, y2 + 26 + qH / 2 - 150),
  };
  let keys;
  const exitDur = o.exitDur ?? 1.05, enterDur = o.enterDur ?? 1.05;
  if (Array.isArray(o.cam) && o.cam.length) {
    keys = [enter === 'photo' ? {at: start, ...P.photo} : {at: start, ...P.page}];
    for (const k of o.cam) { const b = P[k.to] || P.page; keys.push({at: k.at, dur: k.dur ?? 1.0, s: k.s ?? b.s, x: b.x, y: b.y}); }
  } else {
    keys = [enter === 'photo' ? {at: start, ...P.photo} : {at: start, ...P.page}];
    const first = o.headline ? P.headline : P.page;
    keys.push({at: start, dur: enterDur, ...(enter === 'photo' ? first : P.page)});
    if (o.dek) keys.push({at: (o.dekAt ?? start + 2) - 0.35, dur: 1.0, ...P.dek});
    if (lines.length) keys.push({at: (lines[0].at ?? start + 3) - 0.45, dur: 1.0, ...P.lines});
  }
  const xAt = end - exitDur;
  if (exit === 'photo') keys.push({at: xAt, dur: exitDur, ...P.photo});
  const cam0 = camPath(keys, t);
  // a slow continuous push while the page is held (never static); it is released before the exit move
  const holdEnd = exit === 'photo' ? xAt : end;
  const breathe = 1 + 0.03 * prog(t, start + enterDur * 0.6, holdEnd) * (exit === 'photo' ? 1 - sine(prog(t, xAt, xAt + exitDur * 0.5)) : 1);
  const s = cam0.s * breathe;
  const fadeOp = (enter === 'fade' ? sine(prog(t, start, start + 0.45)) : 1) * (exit === 'fade' ? 1 - sine(prog(t, end - 0.45, end)) : 1);
  const ready = start + (enter === 'photo' ? enterDur * 0.45 : 0.25);
  const hA = Math.max(o.headlineAt ?? ready, ready);
  const dA = Math.max(o.dekAt ?? hA + 0.8, ready);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: fadeOp, background: K.paper}}>
      <AbsoluteFill style={{transform: `translate(${(W / 2 - s * cam0.x).toFixed(2)}px, ${(H / 2 - s * cam0.y).toFixed(2)}px) scale(${s.toFixed(5)})`, transformOrigin: '0 0'}}>
        {/* folio + rules */}
        <div style={{position: 'absolute', left: M, top: 92, width: 150, height: 10, borderRadius: 2, background: K.bar}} />
        <div style={{position: 'absolute', left: W - M - 110, top: 92, width: 110, height: 10, borderRadius: 2, background: K.bar}} />
        <div style={{position: 'absolute', left: M, top: 128, width: CW, height: 8, background: K.rule}} />
        <div style={{position: 'absolute', left: M, top: 144, width: CW, height: 2, background: K.rule}} />
        {/* headline: sets line by line on its word */}
        {hl.lines.map((ws, i) => {
          const p = qOut(prog(t, hA + i * 0.22 - 0.06, hA + i * 0.22 + 0.5));
          if (p <= 0) return null;
          return <div key={i} style={{position: 'absolute', left: M, top: hTop + i * hs * 1.03, height: hs, lineHeight: `${hs}px`, fontFamily: K.head, fontWeight: K.headW, fontSize: hs,
            letterSpacing: '-0.01em', color: K.ink, whiteSpace: 'nowrap', opacity: p, clipPath: `inset(-10% ${((1 - p) * 100).toFixed(2)}% -15% 0)`}}>{ws.join(' ')}</div>;
        })}
        <div style={{position: 'absolute', left: M, top: y1 - 30, width: CW, height: 2, background: K.rule}} />
        {/* the live photograph */}
        <div style={{position: 'absolute', left: px, top: y1, width: PW, height: PH, overflow: 'hidden', boxShadow: `0 0 0 2px ${K.rule}`, background: '#222'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${ps.toFixed(6)})`, transformOrigin: '0 0'}}><Footage E={E} t={t} /></div>
        </div>
        {/* dek + column */}
        {dekLines.map((ws, i) => {
          const a = dA + i * 0.28;
          const p = qOut(prog(t, a - 0.06, a + 0.45));
          if (p <= 0) return null;
          return <div key={i} style={{position: 'absolute', left: cx, top: y1 + i * dekS * 1.12, fontFamily: K.accentSerif, fontStyle: 'italic', fontWeight: 400, fontSize: dekS, lineHeight: 1.12,
            color: K.ink, whiteSpace: 'nowrap', opacity: p, transform: `translateY(${((1 - p) * 14).toFixed(1)}px)`, filter: p < 0.98 ? `blur(${((1 - p) * 5).toFixed(1)}px)` : 'none'}}>{ws.join(' ')}</div>;
        })}
        {greyBars(K, cx, y1 + dekH + (dekH ? 34 : 6), cw, PH - dekH - (dekH ? 34 : 6), 1)}
        <div style={{position: 'absolute', left: M, top: y2 - 2, width: CW, height: 2, background: K.rule}} />
        {/* pull-quote lines: each inks in (paper on ink) as it is read */}
        {lines.map((l, i) => {
          const a = Math.max(l.at ?? dA + 1 + i * 0.8, ready);
          const pIn = qOut(prog(t, a - 0.5, a - 0.1));
          const w = textMetrics(l.text, K.head, K.headW, qS).w;
          const pad = qS * 0.14, bw = w + pad * 2;
          const q = qOut(prog(t, a - 0.02, a + 0.3 + 0.012 * l.text.length));
          const top = y2 + 26 + i * qLH;
          const base = {position: 'absolute', left: M + pad, top: top + (qLH - qS) / 2, height: qS, lineHeight: `${qS}px`, fontFamily: K.head, fontWeight: K.headW, fontSize: qS,
            letterSpacing: 0, whiteSpace: 'nowrap'};
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: M, top: top + qLH * 0.06, width: bw, height: qLH * 0.9, background: K.ink, clipPath: `inset(0 ${((1 - q) * bw).toFixed(1)}px 0 0)`}} />
              <div style={{...base, color: K.ink, opacity: Math.max(pIn * 0.34, 0), clipPath: `inset(-20% 0 -20% ${Math.max(0, q * bw - pad).toFixed(1)}px)`}}>{l.text}</div>
              {q > 0 ? <div style={{...base, color: K.paper, clipPath: `inset(-20% ${Math.max(0, w - (q * bw - pad)).toFixed(1)}px -20% 0)`}}>{l.text}</div> : null}
            </React.Fragment>
          );
        })}
        {y3 < H - 110 ? <div style={{position: 'absolute', left: M, top: y3 - 4, width: CW, height: 2, background: K.rule}} /> : null}
        {y3 < H - 110 ? [0, 1, 2].map((c) => greyBars(K, M + c * (CW + 30) / 3, y3 + 26, (CW - 60) / 3, H - 70 - y3 - 26, c + 2)) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const OVERLAYS = {PressPage};
export const CAPTIONS = {drift: DriftCaption};
export const LAYERS = {};
export const FOOTAGE = {};
