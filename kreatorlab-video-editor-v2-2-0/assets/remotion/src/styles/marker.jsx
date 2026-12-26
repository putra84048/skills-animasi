// MARKER (v4.2) - a dark, direct opinion edit: heavy white captions, the words that matter run over with a highlighter.
//   mark captions   heavy grotesk, sentence case; the emphasis run is swept by a flat highlighter bar (ink text on it)
//   VoidPage        the room falls away to a near-black page: spoken lines set left, each swept by the highlighter,
//                   one line icon, a slow push; it can END by diving into one of its words (the "zoom into the text")
//   SerifDrift      one or two huge serif-italic words drifting slowly across the lower frame, over the speaker
// Flat colours (black, paper white, one highlighter), original footage colour, sine moves.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog} from '../lib/anim.js';
import {Footage, faceOnCanvas} from '../components/Footage.jsx';
import {LineIcon} from './reels.jsx';
import {LINE_ICONS} from './line-icons.js';
import {cleanWord, diveCam, inkPoint, qOut, sine, textMetrics} from './zoomkit.js';
import {Flood, colOf, famOf, legible, ztok} from './zoomfx.jsx';

// ------------------------------------------------------------------------------------------------ mark captions
// style.captions: size (62), hookSize (74), weight (800), text (#FFF), hi (highlighter), hiInk, shade.
const MarkWord = ({t, w, size, K, S, shade}) => {
  const txt = w.text;
  const p = qOut(prog(t, w.start - 0.05, w.start + 0.18));
  if (p <= 0) return <span style={{opacity: 0}}>{txt}</span>;
  const rise = {opacity: p, transform: `translateY(${((1 - p) * size * 0.22).toFixed(1)}px)`, filter: p < 0.98 ? `blur(${((1 - p) * 4).toFixed(1)}px)` : 'none'};
  if (!w.emph) return <span style={{display: 'inline-block', color: S.text || '#FFFFFF', textShadow: legible(shade, size), ...rise}}>{txt}</span>;
  const q = qOut(prog(t, w.start - 0.02, w.start + 0.26));
  const cut = ((1 - q) * 100).toFixed(2);
  return (
    <span style={{position: 'relative', display: 'inline-block', ...rise}}>
      <span style={{position: 'absolute', left: '-0.14em', right: '-0.14em', top: '0.03em', bottom: '0.0em', background: S.hi || K.hi, borderRadius: '0.05em',
        clipPath: `inset(0 ${cut}% 0 0)`}} />
      <span style={{position: 'relative', color: S.text || '#FFFFFF', textShadow: q < 1 ? legible(shade, size) : 'none', clipPath: `inset(-20% 0 -20% ${(q * 100).toFixed(2)}%)`}}>{txt}</span>
      <span style={{position: 'absolute', left: 0, top: 0, color: S.hiInk || K.hiInk, clipPath: `inset(-20% ${cut}% -20% 0)`, whiteSpace: 'nowrap'}}>{txt}</span>
    </span>
  );
};
const MarkCaption = ({E, t, page, S, size, maxW, fadeOut}) => {
  const K = ztok(E);
  const shade = S.shade ?? K.shade;
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: size * 0.27, rowGap: size * 0.14, maxWidth: maxW,
      fontFamily: K.sans, fontWeight: S.weight || 800, fontSize: size, lineHeight: 1.14, letterSpacing: '-0.012em', opacity: fadeOut}}>
      {page.words.map((w, k) => <MarkWord key={k} t={t} w={w} size={size} K={K} S={S} shade={shade} />)}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ VoidPage
// {start, end, y (block centre, 0.47 H), x (left edge, 96), align "left" | "center", gap (18), bg,
//  lines: [{text (spoken), at, size (78), font "sans" | "serif" | "display", hl (true for sans / display; false = plain),
//           color "paper" | "key" | "muted" | hex}],
//  icon: {name, at, size (190), color "paper" | "key"},
//  enter "fade" (default; the frame pushes in and softens as the page takes over), exit "fade" | "dive",
//  dive: {line (index, last), word (index in that line; the fattest word by default), at (end - 1.3), dur (0.85), reveal "fade" | "iris"}}
// Layer: top. Captions step aside for its window.
export const VoidPage = ({E, t, o}) => {
  const K = ztok(E), W = E.width, H = E.height;
  const start = o.start, end = o.end ?? start + 3;
  if (t < start || t > end + 0.001) return null;
  const bg = o.bg || K.dark;
  const eD = o.enterDur ?? 0.55;
  const pin = sine(prog(t, start, start + eD));
  const lines = (o.lines || []).filter((l) => l && l.text);
  const x0 = o.x ?? 96, gap = o.gap ?? 18, center = o.align === 'center';
  // ---- measure every word (real canvas metrics: the dive needs the exact place of a letter)
  const laid = lines.map((l) => {
    const [fam, wt, italic] = famOf(K, l.font || 'sans');
    let size = l.size || 96;
    const words = String(l.text).split(/\s+/).filter(Boolean);
    const sp = (s) => s * 0.27;
    const wOf = (s) => words.reduce((a, w) => a + textMetrics(w, fam, wt, s, italic).w, 0) + sp(s) * (words.length - 1);
    const maxW = W - x0 * 2;
    if (wOf(size) > maxW) size *= maxW / wOf(size);
    let x = 0;
    const ws = words.map((w) => { const m = textMetrics(w, fam, wt, size, italic); const r = {t: w, x, w: m.w}; x += m.w + sp(size); return r; });
    const width = x - sp(size);
    const hl = l.hl ?? (l.font !== 'serif');
    return {l, fam, wt, italic, size, ws, width, hl};
  });
  const ic = o.icon && LINE_ICONS[o.icon.name] ? o.icon : null;
  const isz = ic ? (ic.size || 210) : 0;
  const lh = (L) => L.size * 1.24;
  const total = (ic ? isz + 44 : 0) + laid.reduce((a, L) => a + lh(L), 0) + gap * Math.max(0, laid.length - 1);
  let yy = (o.y ?? H * 0.47) - total / 2;
  const iconY = yy; if (ic) yy += isz + 44;
  const rows = laid.map((L) => { const top = yy; yy += lh(L) + gap; return {...L, top, left: center ? (W - L.width) / 2 : x0}; });
  // ---- the dive
  const dv = o.exit === 'dive' || o.dive ? (o.dive || {}) : null;
  const dDur = dv ? (dv.dur ?? 0.85) : 0;
  const dAt = dv ? (dv.at ?? end - dDur - 0.45) : 1e9;
  // a slow push on the whole block while it is up (alive, never static): ~1.1 % per second, held from the dive on
  // (the dive aims THROUGH it, so nothing snaps when the dive starts)
  const cx = center ? W / 2 : x0 + 260, cy = o.y ?? H * 0.47;
  const push = 1 + Math.min(0.09, 0.011 * Math.max(0, Math.min(t, dAt) - start));
  const thru = (p_) => ({x: cx + push * (p_.x - cx), y: cy + push * (p_.y - cy)});
  const pd = dv ? prog(t, dAt, dAt + dDur) : 0;
  let cam = {s: 1, tx: 0, ty: 0, flood: false}, floodCol = K.paper;
  if (dv && rows.length) {
    const R = rows[clamp(dv.line ?? rows.length - 1, 0, rows.length - 1)];
    let wi = dv.word;
    if (wi == null) { wi = 0; R.ws.forEach((w, k) => { if (w.w > R.ws[wi].w) wi = k; }); }
    const wd = R.ws[clamp(wi, 0, R.ws.length - 1)];
    const ip = inkPoint(wd.t, R.fam, R.wt, R.size, R.italic);
    const F = thru({x: R.left + wd.x + ip.x, y: R.top + (lh(R) - R.size) / 2 + ip.y});
    cam = diveCam({p: pd, F, r: ip.r * push, W, H});
    floodCol = R.hl ? K.hiInk : colOf(K, R.l.color, K.darkInk);
  }
  if (dv && (cam.flood || pd >= 1)) return <Flood color={floodCol} p={prog(t, dAt + dDur, end)} mode={dv.reveal || 'fade'} W={W} H={H} />;
  const xD = o.exitDur ?? 0.45;
  const pout = dv ? 0 : sine(prog(t, end - xD, end));
  const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.4};
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - pout}}>
      {/* the room falls away: the frame pushes in and softens while the page takes over */}
      {pin < 1 ? (
        <AbsoluteFill style={{transform: `scale(${(1 + 0.07 * pin).toFixed(4)})`, transformOrigin: `${f.x.toFixed(0)}px ${f.y.toFixed(0)}px`, filter: `blur(${(14 * pin).toFixed(1)}px)`}}>
          <Footage E={E} t={t} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{background: bg, opacity: pin}} />
      {/* a barely-there pool of light behind the words, like a lit backdrop */}
      <AbsoluteFill style={{opacity: pin * (1 - clamp(pd * 3)), background: `radial-gradient(ellipse 80% 42% at ${(cx / W * 100).toFixed(0)}% ${(cy / H * 100).toFixed(0)}%, rgba(255,255,255,0.05), rgba(255,255,255,0) 70%)`}} />
      <AbsoluteFill style={{transform: `translate(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px) scale(${cam.s.toFixed(5)})`, transformOrigin: '0 0'}}>
        <AbsoluteFill style={{transform: `scale(${push.toFixed(5)})`, transformOrigin: `${cx}px ${cy}px`}}>
          {ic ? (() => {
            const a = Math.max(ic.at ?? start + 0.35, start + eD * 0.55);
            const p = prog(t, a - 0.05, a + 0.7);
            if (p <= 0) return null;
            return (
              <div style={{position: 'absolute', left: center ? W / 2 - isz / 2 : x0 - isz * 0.04, top: iconY, opacity: clamp(p * 3),
                transform: `translateY(${((1 - qOut(p)) * 18).toFixed(1)}px)`}}>
                <LineIcon name={ic.name} size={isz} color={colOf(K, ic.color, K.darkInk)} p={sine(p)} stroke={ic.stroke ?? 1.25} />
              </div>
            );
          })() : null}
          {rows.map((R, n) => {
            const a = Math.max(R.l.at ?? start + 0.35 + n * 0.3, start + eD * 0.55);
            const col = colOf(K, R.l.color, K.darkInk);
            const top = R.top + (lh(R) - R.size) / 2;
            // the highlighter runs across the line just behind the words as they land
            const sweepDur = 0.26 + 0.07 * R.ws.length;
            const q = R.hl ? qOut(prog(t, a + 0.05, a + 0.05 + sweepDur)) : 0;
            const padX = R.size * 0.14;
            const barW = R.width + padX * 2;
            const edge = q * barW;   // the bar's leading edge, px from its left
            return (
              <React.Fragment key={n}>
                {R.hl && q > 0 ? <div style={{position: 'absolute', left: R.left - padX, top: top + R.size * 0.02, width: barW, height: R.size * 1.06, background: K.hi,
                  borderRadius: R.size * 0.04, clipPath: `inset(0 ${(barW - edge).toFixed(1)}px 0 0)`}} /> : null}
                {R.ws.map((w, k) => {
                  const wa = a + k * 0.07;
                  const p = qOut(prog(t, wa - 0.04, wa + 0.3));
                  if (p <= 0) return null;
                  // the part of this word the bar has reached turns to ink
                  const inked = R.hl ? clamp((edge - padX - w.x) / Math.max(1, w.w)) : 0;
                  const base = {position: 'absolute', left: R.left + w.x, top, height: R.size, lineHeight: `${R.size}px`, fontFamily: R.fam, fontWeight: R.wt,
                    fontStyle: R.italic ? 'italic' : 'normal', fontSize: R.size, whiteSpace: 'nowrap', letterSpacing: 0, opacity: p,
                    transform: pd > 0 ? 'none' : `translateY(${((1 - p) * R.size * 0.22).toFixed(1)}px)`, filter: p < 0.98 && pd <= 0 ? `blur(${((1 - p) * 6).toFixed(1)}px)` : 'none'};
                  return (
                    <React.Fragment key={k}>
                      {inked < 1 ? <div style={{...base, color: col, clipPath: `inset(-20% -10% -20% ${(inked * 100).toFixed(2)}%)`}}>{w.t}</div> : null}
                      {inked > 0 ? <div style={{...base, color: K.hiInk, clipPath: `inset(-20% ${((1 - inked) * 100).toFixed(2)}% -20% -10%)`}}>{w.t}</div> : null}
                    </React.Fragment>
                  );
                })}
              </React.Fragment>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ SerifDrift
// {start, end, lines: [{text (spoken), at}], size (230), y (centre of the block, 0.7 H), color "key" | "paper" | hex,
//  speed (14 px/s), indent (0.22 of the frame, second line)}
// Huge serif-italic words that drift slowly sideways across the lower frame, over the speaker. Layer: above.
export const SerifDrift = ({E, t, o}) => {
  const K = ztok(E), W = E.width, H = E.height;
  const end = o.end ?? o.start + 3;
  const out = sine(prog(t, end - 0.5, end));
  if (t < o.start || out >= 1) return null;
  const lines = (o.lines || []).filter((l) => l && l.text);
  const col = colOf(K, o.color, K.key);
  let size = o.size || 230;
  const widest = Math.max(...lines.map((l) => textMetrics(cleanWord(l.text), K.serif, K.serifW, size, true).w), 1);
  if (widest > W * 1.02) size *= (W * 1.02) / widest;
  const y = (o.y ?? H * 0.7) - (lines.length * size * 1.0) / 2;
  const sp = o.speed ?? 14;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      {lines.map((l, i) => {
        const a = l.at ?? o.start + i * 0.35;
        const p = qOut(prog(t, a - 0.08, a + 0.6));
        if (p <= 0) return null;
        const dir = i % 2 ? -1 : 1;
        const w = textMetrics(cleanWord(l.text), K.serif, K.serifW, size, true).w;
        const x = (i % 2 ? W - w - 40 + W * 0.0 : 44) + dir * sp * (t - a) + (1 - p) * -dir * 70;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y + i * size * 1.0, fontFamily: K.serif, fontWeight: K.serifW, fontStyle: 'italic', fontSize: size,
            lineHeight: 1, color: col, whiteSpace: 'nowrap', letterSpacing: '-0.02em', opacity: clamp(p * 1.5),
            filter: p < 0.97 ? `blur(${((1 - p) * 12).toFixed(1)}px)` : 'none', textShadow: `0 2px 3px rgba(0,0,0,0.3), 0 ${(size * 0.04).toFixed(0)}px ${(size * 0.2).toFixed(0)}px rgba(0,0,0,0.35)`}}>
            {cleanWord(l.text)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const OVERLAYS = {VoidPage, SerifDrift};
export const CAPTIONS = {mark: MarkCaption};
export const LAYERS = {};
export const FOOTAGE = {};
