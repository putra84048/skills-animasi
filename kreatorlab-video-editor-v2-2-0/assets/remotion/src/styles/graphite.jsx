// GRAPHITE (v4.2) - a numbers-and-proof edit on graphite pages: one heavy key word in a single signal colour, small
// white support words, and a few flat "product" widgets that build on the spoken words.
//   DeckPage   a graphite page the camera pushes INTO (the shot zooms toward the speaker and darkens into the page while
//              the page's type grows into place - one camera move) and pulls back out of: rows of mixed type, a counting
//              number, a segmented bar that fills part by part, pill chips, an orbit of icons. It can also end by
//              diving into its number / key word, which turns into a window onto the next shot.
//   ChipPop    pill chips (line icon + spoken word) that pop beside the speaker
// Captions: the Reels kit's `duo` look (small line + one heavy key word). Flat colours, original footage colour.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog} from '../lib/anim.js';
import {Footage, faceOnCanvas} from '../components/Footage.jsx';
import {measureText} from '../components/Depth.jsx';
import {LineIcon} from './reels.jsx';
import {LINE_ICONS} from './line-icons.js';
import {diveCam, hexA, inkPoint, plainText, qOut, richParts, sine} from './zoomkit.js';
import {Flood, GlyphWindow, inkOp, windowOp, ztok} from './zoomfx.jsx';

const gtok = (E) => {
  const K = ztok(E), C = E.style.colors || {};
  return {...K, bg: C.dark || '#17191C', ink: C.darkInk || '#F5F5F2', card: C.card || '#23262B', edge: C.edge || 'rgba(255,255,255,0.09)',
    dim: C.mutedDark || '#8D9096', seg: C.seg || '#5B6068'};
};
const Pill = ({K, icon, text, size, p, tone}) => (
  <div style={{display: 'flex', alignItems: 'center', columnGap: size * 0.32, height: size * 2.1, padding: `0 ${size * 0.8}px 0 ${size * 0.62}px`, borderRadius: size * 1.05,
    background: tone === 'key' ? K.key : K.card, boxShadow: tone === 'key' ? 'none' : `inset 0 0 0 1.5px ${K.edge}`, opacity: clamp(p * 2.2),
    transform: `translateY(${((1 - qOut(p)) * 16).toFixed(1)}px) scale(${lerp(0.92, 1, qOut(p)).toFixed(4)})`, whiteSpace: 'nowrap'}}>
    {icon && LINE_ICONS[icon] ? <LineIcon name={icon} size={size * 1.05} color={tone === 'key' ? '#111111' : K.key} p={sine(clamp(p * 1.4))} stroke={1.9} /> : null}
    <span style={{fontFamily: K.sans, fontWeight: 700, fontSize: size, color: tone === 'key' ? '#111111' : K.ink, letterSpacing: '-0.01em'}}>{text}</span>
  </div>
);

// ------------------------------------------------------------------------------------------------ DeckPage
// {start, end, y (block centre, 0.46 H), gap (40), origin: {x, y} (the iris centre; the speaker's face by default),
//  rows: [ {kind: "text", text (spoken; *key words* big-coloured, ~muted~), at, size (60), font "sans" | "display", color "ink" | "key" | "muted"}
//        | {kind: "count", from (0), to, at, dur (0.9), size (330), prefix, suffix, unit (spoken, small, beside the number), unitAt}
//        | {kind: "bar", total, w (880), h (70), items: [{value, text (spoken), sub (spoken), at, tone "paper" | "seg" | "key"}]}
//        | {kind: "chips", size (40), items: [{icon, text (spoken), at, tone}]}
//        | {kind: "orbit", size (560), icon, items: [{icon, at}]} ],
//  enter "zoom" | "fade" | "iris" | "cut", exit "zoom" | "fade" | "iris" | "dive" | "cut", zoom (1.7: how far the camera travels),
//  dive: {row (index of a "count" or single-font "text" row), at (end - dur), dur (0.85), reveal "through" | "fade" | "iris"}}
// "zoom" is ONE camera move through two pictures: the shot scales up toward the speaker (speed-blurred) and darkens
// into the page while the page's rows scale up into place on the same curve; the exit is the same move backwards and
// ends pixel-identical to the footage. dive "through": the number becomes a window onto the footage (overlay ends on
// the landing); "fade" / "iris": the frame becomes the number's colour first (end = landing + 0.45).
// Layer: top. Captions step aside for its window.
export const DeckPage = ({E, t, o}) => {
  const K = gtok(E), W = E.width, H = E.height;
  const start = o.start, end = o.end ?? start + 3.2;
  if (t < start || t > end + 0.001) return null;
  const rows = (o.rows || []).filter(Boolean);
  const enter = o.enter || 'zoom';
  const dv = o.exit === 'dive' || o.dive ? (o.dive || {}) : null;
  const exit = dv ? 'dive' : (o.exit || 'zoom');
  const through = dv ? (dv.reveal || 'through') === 'through' : false;
  const eD = enter === 'cut' ? 0 : o.enterDur ?? (enter === 'zoom' ? 0.8 : enter === 'iris' ? 0.65 : 0.45);
  const xD = exit === 'cut' ? 0 : o.exitDur ?? (exit === 'zoom' ? 0.75 : exit === 'iris' ? 0.6 : 0.45);
  const pin = eD > 0 ? sine(prog(t, start, start + eD)) : 1, pout = exit === 'dive' || xD <= 0 ? 0 : sine(prog(t, end - xD, end));
  const ready = start + eD * 0.6;
  // ---- layout
  const hOf = (r) => (r.kind === 'count' ? (r.size || 380) * 0.9 + (r.unit ? (r.unitSize || 62) * 1.5 : 0) : r.kind === 'bar' ? (r.h || 86) + 170 : r.kind === 'chips' ? (r.size || 44) * 2.1
    : r.kind === 'orbit' ? (r.size || 600) : (r.size || 72) * 1.14);
  const gap = o.gap ?? 40;
  const total = rows.reduce((a, r) => a + hOf(r), 0) + gap * Math.max(0, rows.length - 1);
  let yy = (o.y ?? H * 0.46) - total / 2;
  const placed = rows.map((r) => { const y = yy; yy += hOf(r) + gap; return {r, y, h: hOf(r)}; });
  const countTxt = (r, v) => `${r.prefix || ''}${v}${r.suffix || ''}`;
  // ---- the dive (into a count or a single-font text row)
  const dDur = dv ? (dv.dur ?? 0.85) : 0;
  const dAt = dv ? (dv.at ?? end - dDur - (through ? 0 : 0.45)) : 1e9;
  const pd = dv ? prog(t, dAt, dAt + dDur) : 0;
  let cam = {s: 1, tx: 0, ty: 0, flood: false}, floodCol = K.key, diveRow = -1, diveGeo = null;
  // slow push while the page is up (~1.1 % per second), held from the dive on; the dive aims through it (no snap)
  const pcx = W / 2, pcy = o.y ?? H * 0.46;
  const push = 1 + Math.min(0.09, 0.011 * Math.max(0, Math.min(t, dAt) - start));
  if (dv && placed.length) {
    diveRow = clamp(dv.row ?? placed.findIndex((p_) => p_.r.kind === 'count'), 0, placed.length - 1);
    const P = placed[diveRow], r = P.r;
    const isCount = r.kind === 'count';
    const fam = isCount || r.font === 'display' ? K.disp : K.sans, wt = isCount || r.font === 'display' ? K.dispW : K.sansW;
    const txt = isCount ? countTxt(r, r.to) : plainText(r.text).toUpperCase();
    let size = isCount ? (r.size || 380) : (r.size || 72);
    const w0 = inkPoint(txt, fam, wt, size).w;
    if (w0 > W - 140) size *= (W - 140) / w0;
    const ip = inkPoint(txt, fam, wt, size);
    const left = (W - ip.w) / 2, top = isCount ? P.y - size * 0.05 : P.y + (P.h - size) / 2;
    diveGeo = {txt, fam, wt, size, left, top, base: ip.base};
    cam = diveCam({p: pd, F: {x: pcx + push * (left + ip.x - pcx), y: pcy + push * (top + ip.y - pcy)}, r: ip.r * push, W, H});
    floodCol = r.color === 'ink' ? K.ink : K.key;
  }
  if (dv && through && (cam.flood || pd >= 1)) return null;   // the stroke covers the frame: we are on the footage
  if (dv && !through && (cam.flood || pd >= 1)) return <Flood color={floodCol} p={prog(t, dAt + dDur, end)} mode={dv.reveal || 'fade'} W={W} H={H} />;
  // ---- zoom transition: k = how far the camera is INTO the page (0 = on the footage, 1 = on the page)
  const zin = enter === 'zoom' && t < start + eD, zout = exit === 'zoom' && t > end - xD;
  const k = zin ? pin : zout ? 1 - pout : 1;
  const LZ = Math.log(o.zoom ?? 1.7);
  const zs = zin || zout ? Math.exp(LZ * (k - 1)) : 1;            // the page's rows: 1 / zoom -> 1
  const fs = Math.exp(LZ * k);                                     // the footage copy: 1 -> zoom
  const bgOp = zin || zout ? sine(prog(k, 0.1, 0.56)) : 1, rowOp = zin || zout ? sine(prog(k, 0.52, 0.95)) : 1;
  const zp = zin ? prog(t, start, start + eD) : zout ? prog(t, end - xD, end) : 0;
  const zBlur = 9 * Math.sin(Math.PI * zp);                       // follows the speed of the move
  const fz = zin || zout ? (faceOnCanvas(E, zin ? start : end) || {x: W / 2, y: H * 0.4}) : null;
  // ---- iris geometry
  const f0 = faceOnCanvas(E, start) || {x: W / 2, y: H * 0.4};
  const org = o.origin || {x: f0.x, y: f0.y};
  const xo = o.exitOrigin || {x: W / 2, y: o.y ?? H * 0.46};
  const farOf = (p_) => Math.hypot(Math.max(p_.x, W - p_.x), Math.max(p_.y, H - p_.y)) + 6;
  let clip = 'none', op = 1;
  if (enter === 'iris' && pin < 1) clip = `circle(${(farOf(org) * pin).toFixed(1)}px at ${org.x.toFixed(1)}px ${org.y.toFixed(1)}px)`;
  else if (enter === 'fade') op = pin;
  if (exit === 'iris' && pout > 0) clip = `circle(${(farOf(xo) * (1 - pout)).toFixed(1)}px at ${xo.x.toFixed(1)}px ${xo.y.toFixed(1)}px)`;
  else if (exit === 'fade') op *= 1 - pout;
  const tOut = exit === 'iris' ? 1 - sine(prog(t, end - xD - 0.2, end - xD * 0.55)) : 1;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', clipPath: clip, opacity: op}}>
      {fz && bgOp < 1 ? (
        <AbsoluteFill style={{transform: `scale(${fs.toFixed(5)})`, transformOrigin: `${fz.x.toFixed(0)}px ${fz.y.toFixed(0)}px`,
          filter: zBlur > 0.4 ? `blur(${zBlur.toFixed(1)}px)` : 'none'}}>
          <Footage E={E} t={t} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{background: K.bg, opacity: bgOp}} />
      <AbsoluteFill style={{opacity: (1 - clamp(pd * 4)) * bgOp, backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1.6px, rgba(255,255,255,0) 2px)', backgroundSize: '46px 46px', backgroundPosition: '23px 23px'}} />
      <AbsoluteFill style={{transform: `translate(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px) scale(${cam.s.toFixed(5)})`, transformOrigin: '0 0'}}>
        <AbsoluteFill style={{transform: `scale(${(push * zs).toFixed(5)})`, transformOrigin: `${pcx}px ${pcy.toFixed(0)}px`, opacity: tOut * rowOp}}>
          {placed.map(({r, y, h}, n) => {
            if (r.kind === 'text') {
              const a = Math.max(r.at ?? ready + n * 0.2, ready);
              const p = qOut(prog(t, a - 0.05, a + 0.42));
              if (p <= 0) return null;
              if (n === diveRow && diveGeo) {
                const g = diveGeo;
                return <div key={n} style={{position: 'absolute', left: g.left, top: g.top, height: g.size, lineHeight: `${g.size}px`, fontFamily: g.fam, fontWeight: g.wt, fontSize: g.size,
                  letterSpacing: 0, color: r.color === 'ink' ? K.ink : K.key, whiteSpace: 'nowrap', opacity: p * (through ? inkOp(pd) : 1), transform: pd > 0 ? 'none' : `translateY(${((1 - p) * 22).toFixed(1)}px)`}}>{g.txt}</div>;
              }
              const disp = r.font === 'display';
              const fam = disp ? K.disp : K.sans, wt = r.weight || (disp ? K.dispW : 600);
              const want = r.size || 72;
              const parts = richParts(r.text);
              const nat = parts.reduce((acc, w) => acc + measureText(w.key || disp ? w.t.toUpperCase() : w.t, w.key ? K.disp : fam, w.key ? K.dispW : wt, w.key && !disp ? want * 1.0 : want) + want * 0.27, 0) * 1.04;
              const size = Math.min(want, want * (W - 150) / Math.max(1, nat));
              const base = r.color === 'key' ? K.key : r.color === 'muted' ? K.dim : K.ink;
              return (
                <div key={n} style={{position: 'absolute', left: 0, width: W, top: y, height: h, display: 'flex', justifyContent: 'center', alignItems: 'center', columnGap: size * 0.27,
                  fontFamily: fam, fontWeight: wt, fontSize: size, lineHeight: 1, color: base, whiteSpace: 'nowrap', letterSpacing: disp ? '0' : '-0.012em', opacity: p * (1 - clamp(pd * 3.2)),
                  transform: `translateY(${((1 - p) * 22).toFixed(1)}px)`, filter: p < 0.98 ? `blur(${((1 - p) * 7).toFixed(1)}px)` : 'none'}}>
                  {parts.map((w, j) => <span key={j} style={w.key ? {color: K.key, fontFamily: K.disp, fontWeight: K.dispW} : w.muted ? {color: K.dim} : undefined}>{w.key || disp ? w.t.toUpperCase() : w.t}</span>)}
                </div>
              );
            }
            if (r.kind === 'count') {
              const a = Math.max(r.at ?? ready, ready);
              const p = qOut(prog(t, a - 0.06, a + 0.4));
              if (p <= 0) return null;
              // The number counts in STEPS of 1/10 s: each step is a short slide-and-fade from one value to the next, spread
              // over several frames. (Rolling through every integer changed the picture faster than 60 fps can show: the
              // frames alternated between a sharp number and a double image, which reads as flicker.)
              const HZ = 10;
              const xOf = (tt) => lerp(r.from ?? 0, r.to ?? 0, sine(prog(tt, a, a + (r.dur ?? 0.9))));
              const down = (r.to ?? 0) < (r.from ?? 0);
              const kStep = Math.floor(Math.max(0, t - a) * HZ);
              const vOut = Math.round(xOf(a + kStep / HZ)), vIn = Math.round(xOf(a + (kStep + 1) / HZ));
              const fr = sine(Math.max(0, t - a) * HZ - kStep);
              const rollBlur = vOut === vIn ? 0 : 5 * Math.sin(Math.PI * fr);
              const want = r.size || 380;
              const final = countTxt(r, r.to);
              const size = diveGeo && n === diveRow ? diveGeo.size : Math.min(want, want * (W - 140) / Math.max(1, inkPoint(final, K.disp, K.dispW, want).w));
              const fw = inkPoint(final, K.disp, K.dispW, size).w;
              const top = y - size * 0.05;
              const ua = Math.max(r.unitAt ?? a + 0.3, ready);
              const pu = r.unit ? qOut(prog(t, ua - 0.05, ua + 0.4)) : 0;
              const us = r.unitSize || 62;
              return (
                <React.Fragment key={n}>
                  {/* left-anchored on the final width so the settled number is exactly where the dive expects it */}
                  <div style={{position: 'absolute', left: (W - fw) / 2 - 200, top, width: fw + 400, height: size, opacity: clamp(p * 1.6) * (through && n === diveRow ? inkOp(pd) : 1),
                    transform: pd > 0 ? 'none' : `translateY(${((1 - p) * 30).toFixed(1)}px) scale(${lerp(0.94, 1, p).toFixed(4)})`,
                    filter: p < 0.98 && pd <= 0 ? `blur(${((1 - p) * 10).toFixed(1)}px)` : 'none'}}>
                    {(vOut === vIn ? [[vIn, 1, 0]] : [[vOut, 1 - fr, (down ? 1 : -1) * fr], [vIn, fr, (down ? -1 : 1) * (1 - fr)]]).map(([val, op, off], q) => (
                      <div key={q} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: size, lineHeight: `${size}px`, textAlign: 'center', fontFamily: K.disp, fontWeight: K.dispW,
                        fontSize: size, letterSpacing: 0, color: K.key, whiteSpace: 'nowrap', opacity: op, transform: `translateY(${(off * size * 0.14).toFixed(1)}px)`,
                        filter: rollBlur > 0.6 ? `blur(${rollBlur.toFixed(1)}px)` : 'none'}}>{countTxt(r, val)}</div>
                    ))}
                  </div>
                  {r.unit && pu > 0 ? <div style={{position: 'absolute', left: 0, width: W, top: top + size * 0.95, textAlign: 'center', fontFamily: K.sans, fontWeight: 600, fontSize: us,
                    color: K.ink, opacity: pu * (1 - clamp(pd * 4)), transform: `translateY(${((1 - pu) * 14).toFixed(1)}px)`, whiteSpace: 'nowrap'}}>{r.unit}</div> : null}
                </React.Fragment>
              );
            }
            if (r.kind === 'bar') {
              const items = (r.items || []).filter((i) => i && i.value > 0);
              const bw = r.w || 920, bh = r.h || 86, x0 = (W - bw) / 2, g = 8;
              const tot = r.total || items.reduce((acc, i) => acc + i.value, 0);
              const pa = sine(prog(t, ready - 0.1, ready + 0.4));
              let x = x0;
              return (
                <div key={n} style={{position: 'absolute', left: 0, top: y, width: W, height: h, opacity: pa}}>
                  <div style={{position: 'absolute', left: x0, top: 0, width: bw, height: bh, borderRadius: bh * 0.28, background: K.card, boxShadow: `inset 0 0 0 1.5px ${K.edge}`}} />
                  {items.map((it, j) => {
                    const sw = (it.value / tot) * bw - (j < items.length - 1 ? g : 0);
                    const sx = x; x += (it.value / tot) * bw;
                    const a = Math.max(it.at ?? ready + j * 0.6, ready);
                    const p = sine(prog(t, a - 0.05, a + 0.6));
                    if (p <= 0) return null;
                    const col = it.tone === 'key' ? K.key : it.tone === 'paper' ? K.ink : K.seg;
                    const pl = qOut(prog(t, a + 0.1, a + 0.5));
                    return (
                      <React.Fragment key={j}>
                        <div style={{position: 'absolute', left: sx, top: 0, width: sw * p, height: bh, borderRadius: bh * 0.28, background: col}} />
                        <div style={{position: 'absolute', left: sx + sw / 2 - 200, width: 400, top: bh + 28, textAlign: 'center', opacity: pl, transform: `translateY(${((1 - pl) * 12).toFixed(1)}px)`}}>
                          <div style={{fontFamily: K.sans, fontWeight: 700, fontSize: r.labelSize || 50, lineHeight: 1.1, color: it.tone === 'key' ? K.key : K.ink, whiteSpace: 'nowrap'}}>{it.text}</div>
                          {it.sub ? <div style={{marginTop: 6, fontFamily: K.sans, fontWeight: 600, fontSize: (r.labelSize || 50) * 0.78, color: K.dim, whiteSpace: 'nowrap'}}>{it.sub}</div> : null}
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              );
            }
            if (r.kind === 'chips') {
              const size = r.size || 44;
              return (
                <div key={n} style={{position: 'absolute', left: 60, right: 60, top: y, height: h, display: 'flex', justifyContent: 'center', columnGap: 18}}>
                  {(r.items || []).map((it, j) => {
                    const a = Math.max(it.at ?? ready + j * 0.3, ready);
                    const p = prog(t, a - 0.05, a + 0.4);
                    return p <= 0 ? null : <Pill key={j} K={K} icon={it.icon} text={it.text} size={size} p={p} tone={it.tone} />;
                  })}
                </div>
              );
            }
            if (r.kind === 'orbit') {
              const D = r.size || 560, cx = W / 2, cy = y + D / 2;
              const pa = sine(prog(t, ready - 0.1, ready + 0.6));
              const sats = (r.items || []).filter((i) => i && LINE_ICONS[i.icon]);
              const rings = [0.24, 0.37, 0.5];
              return (
                <div key={n} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}}>
                  {rings.map((k, j) => <div key={j} style={{position: 'absolute', left: cx - D * k * pa, top: cy - D * k * pa, width: D * k * 2 * pa, height: D * k * 2 * pa, borderRadius: '50%',
                    boxShadow: `inset 0 0 0 1.5px ${hexA('#FFFFFF', 0.1 * pa)}`}} />)}
                  {r.icon && LINE_ICONS[r.icon] ? <div style={{position: 'absolute', left: cx - D * 0.11, top: cy - D * 0.11, width: D * 0.22, height: D * 0.22, borderRadius: '50%', background: K.card,
                    boxShadow: `inset 0 0 0 1.5px ${K.edge}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pa}}>
                    <LineIcon name={r.icon} size={D * 0.12} color={K.ink} p={pa} stroke={1.7} /></div> : null}
                  {sats.map((s, j) => {
                    const a = Math.max(s.at ?? ready + 0.4 + j * 0.3, ready);
                    const p = qOut(prog(t, a - 0.05, a + 0.45));
                    if (p <= 0) return null;
                    const ring = rings[1 + (j % 2)];
                    const ang = (j * 137.5 - 60 + t * 7 * (j % 2 ? -1 : 1)) * Math.PI / 180;
                    const sx = cx + Math.cos(ang) * D * ring, sy = cy + Math.sin(ang) * D * ring, sd = D * 0.15;
                    return (
                      <div key={j} style={{position: 'absolute', left: sx - sd / 2, top: sy - sd / 2, width: sd, height: sd, borderRadius: '50%', background: s.tone === 'key' ? K.key : K.card,
                        boxShadow: s.tone === 'key' ? 'none' : `inset 0 0 0 1.5px ${K.edge}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp(p * 2),
                        transform: `scale(${lerp(0.7, 1, p).toFixed(4)})`}}>
                        <LineIcon name={s.icon} size={sd * 0.52} color={s.tone === 'key' ? '#111111' : K.key} p={sine(p)} stroke={1.9} />
                      </div>
                    );
                  })}
                </div>
              );
            }
            return null;
          })}
        </AbsoluteFill>
      </AbsoluteFill>
      {dv && through && pd > 0 && diveGeo ? <GlyphWindow E={E} t={t} id={`gw${Math.round(start * 1000)}`} txt={diveGeo.txt} fam={diveGeo.fam} wt={diveGeo.wt}
        size={diveGeo.size} left={diveGeo.left} top={diveGeo.top} base={diveGeo.base} cam={cam} op={windowOp(pd)}
        pre={`translate(${pcx} ${pcy.toFixed(2)}) scale(${push.toFixed(5)}) translate(${-pcx} ${(-pcy).toFixed(2)})`} /> : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ ChipPop
// {start, end, size (38), items: [{icon, text (spoken), at, dx, dy (chip centre from the face centre, in face heights), tone "key"}]}
// Pill chips that pop beside the speaker on their words and leave together. Layer: below.
export const ChipPop = ({E, t, o}) => {
  const K = gtok(E), W = E.width, H = E.height;
  const end = o.end ?? o.start + 3;
  const out = sine(prog(t, end - 0.4, end));
  if (t < o.start || out >= 1) return null;
  const f = faceOnCanvas(E, o.start + 0.05) || faceOnCanvas(E, t) || {x: W / 2, y: H * 0.4, h: 380};
  const fh = Math.min(f.h, 520), size = o.size || 44;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      {(o.items || []).map((it, i) => {
        const a = it.at ?? o.start + i * 0.3;
        const p = prog(t, a - 0.05, a + 0.4);
        if (p <= 0) return null;
        const w = measureText(String(it.text), K.sans, 700, size) + size * 2.6;
        const cx = clamp(f.x + (it.dx ?? 0) * fh, w / 2 + 44, W - w / 2 - 44), cy = f.y + (it.dy ?? 1.1) * fh;
        return (
          <div key={i} style={{position: 'absolute', left: cx - w / 2, top: cy - size * 1.05, width: w, display: 'flex', justifyContent: 'center',
            filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.28))'}}>
            <Pill K={K} icon={it.icon} text={it.text} size={size} p={p} tone={it.tone} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const OVERLAYS = {DeckPage, ChipPop};
export const CAPTIONS = {};
export const LAYERS = {};
export const FOOTAGE = {};
