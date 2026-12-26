// INTERFACE (v4.2) - the story told through clean, generic app screens (no real brand's UI): the spoken words become
// chat bubbles, a search that types itself, result rows, a notification. The camera keeps pushing toward the newest
// line of text, and a screen can end by diving into a bubble or a word.
//   soft captions   a light grotesk line; words fade up out of a blur, the key word takes the accent
//   AppPage         kind "chat" | "search": a light sheet rises over the footage (the picture steps back), builds on
//                   the spoken words, then drops away, fades, or dives ("bubble": into the accent bubble, "word")
//   Notif           a notification card that drops in from the top over the speaker
// Flat colours (paper, ink, one accent), original footage colour, sine moves.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog} from '../lib/anim.js';
import {Footage, faceOnCanvas} from '../components/Footage.jsx';
import {measureText} from '../components/Depth.jsx';
import {LineIcon} from './reels.jsx';
import {LINE_ICONS} from './line-icons.js';
import {camPath, camStyle, diveCam, hexA, inkPoint, qOut, sine} from './zoomkit.js';
import {Flood, legible, ztok} from './zoomfx.jsx';

const itok = (E) => {
  const K = ztok(E), C = E.style.colors || {};
  return {...K, bg: C.page || '#F4F5F7', surface: C.paper || '#FFFFFF', ink: C.pageInk || '#101216', accent: C.accent || '#2F6BFF',
    tint: C.tint || '#E6EDFF', bubble: C.soft || '#E7E9EE', dim: C.muted || '#8A8F98', rule: C.line || 'rgba(16,18,22,0.09)'};
};

// ------------------------------------------------------------------------------------------------ soft captions
// style.captions: size (54), weight (500), keyWeight (700), text, key (accent over footage), shade.
const SoftCaption = ({E, t, page, S, size, maxW, fadeOut}) => {
  const K = itok(E);
  const shade = S.shade ?? K.shade;
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: size * 0.25, rowGap: size * 0.1, maxWidth: maxW,
      fontFamily: K.sans, fontWeight: S.weight || 500, fontSize: size, lineHeight: 1.18, letterSpacing: '-0.012em', opacity: fadeOut, textShadow: legible(shade, size)}}>
      {page.words.map((w, k) => {
        const p = qOut(prog(t, w.start - 0.06, w.start + 0.26));
        if (p <= 0) return <span key={k} style={{opacity: 0}}>{w.text}</span>;
        return (
          <span key={k} style={{display: 'inline-block', opacity: p, color: w.emph ? (S.key || K.key) : (S.text || '#FFFFFF'), fontWeight: w.emph ? (S.keyWeight || 700) : undefined,
            transform: `translateY(${((1 - p) * size * 0.16).toFixed(1)}px)`, filter: p < 0.98 ? `blur(${((1 - p) * 6).toFixed(1)}px)` : 'none'}}>{w.text}</span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ AppPage
// common: {start, end, kind, push (1.14: how far the camera pushes in by the end), enter "sheet" | "fade", exit "sheet" | "fade" | "dive" | "cut",
//          dive: {into "bubble" | "word", at (end - 1.3), dur (0.85), reveal "iris" | "fade"}}
// chat:   {messages: [{text (spoken), at, side "me" | "them"}], avatar (true: the speaker's live face in the header), size (50)}
// search: {query (spoken, typed letter by letter), at, typeDur, fieldY (0.2 H), items: [{icon, text (spoken), sub (spoken), at}], size (50)}
// Layer: top. Captions step aside for its window.
const SheetShell = ({E, t, K, W, H, start, end, enter, exit, eD, xD, children}) => {
  const pin = enter === 'sheet' ? sine(prog(t, start, start + eD)) : 1;
  const pout = exit === 'sheet' ? sine(prog(t, end - xD, end)) : 0;
  const m = pin * (1 - pout);
  const fade = (enter === 'fade' ? sine(prog(t, start, start + eD)) : 1) * (exit === 'fade' ? 1 - sine(prog(t, end - xD, end)) : 1);
  const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.4};
  const sheetMoves = (enter === 'sheet' && pin < 1) || (exit === 'sheet' && pout > 0);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: fade}}>
      {sheetMoves ? (
        <>
          {/* the picture steps back behind the rising sheet */}
          <AbsoluteFill style={{background: '#000000'}} />
          <AbsoluteFill style={{transform: `scale(${lerp(1, 0.93, m).toFixed(5)})`, transformOrigin: `${f.x.toFixed(0)}px ${(H * 0.5).toFixed(0)}px`,
            borderRadius: 48 * m, overflow: 'hidden'}}>
            <Footage E={E} t={t} />
            <AbsoluteFill style={{background: '#000000', opacity: 0.32 * m}} />
          </AbsoluteFill>
        </>
      ) : null}
      <AbsoluteFill style={{transform: `translateY(${((1 - m) * (H + 40)).toFixed(1)}px)`, borderRadius: sheetMoves ? `${(64 * (1 - m * m)).toFixed(1)}px ${(64 * (1 - m * m)).toFixed(1)}px 0 0` : 0,
        overflow: 'hidden', background: K.bg}}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Avatar = ({E, t, D, W, H}) => {
  const f = faceOnCanvas(E, t) || {x: W / 2, y: H * 0.4, h: 360};
  const s = clamp((D * 0.9) / Math.max(80, f.h * 1.5), 0.05, 1.2);
  return (
    <div style={{width: D, height: D, borderRadius: '50%', overflow: 'hidden', position: 'relative', background: '#222'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(${(D / 2 - s * f.x).toFixed(2)}px, ${(D / 2 + D * 0.04 - s * f.y).toFixed(2)}px) scale(${s.toFixed(5)})`, transformOrigin: '0 0'}}>
        <Footage E={E} t={t} />
      </div>
    </div>
  );
};

export const AppPage = ({E, t, o}) => {
  const K = itok(E), W = E.width, H = E.height;
  const start = o.start, end = o.end ?? start + 3.5;
  if (t < start || t > end + 0.001) return null;
  const enter = o.enter || 'sheet';
  const dv = o.exit === 'dive' || o.dive ? (o.dive || {}) : null;
  const exit = dv ? 'dive' : (o.exit || 'sheet');
  const eD = o.enterDur ?? (enter === 'sheet' ? 0.7 : 0.45), xD = exit === 'cut' ? 0 : (o.exitDur ?? (exit === 'sheet' ? 0.65 : 0.45));
  const ready = start + eD * 0.7;
  const size = o.size || (o.kind === 'search' ? 58 : 60);
  const push = Math.min(o.push ?? 1.1, 1.11);
  const dDur = dv ? (dv.dur ?? 0.85) : 0;
  const dAt = dv ? (dv.at ?? end - dDur - 0.5) : 1e9;
  const pd = dv ? prog(t, dAt, dAt + dDur) : 0;
  let body = null, keys = [{at: start, s: 1, x: W / 2, y: H / 2}], target = null;   // target: {x, y, r, color} for the dive (page coords)
  const camY = (y, s) => Math.max(H / (2 * s), y);   // never show above the top of the sheet

  if (o.kind === 'search') {
    const fy = o.fieldY ?? H * 0.22, fw = W - 210, fh = 140, fx = 105;
    const q = String(o.query || '');
    const a = Math.max(o.at ?? ready, ready);
    const tD = o.typeDur ?? Math.max(0.5, q.length * 0.055);
    const nCh = Math.round(q.length * prog(t, a, a + tD));
    const typed = q.slice(0, nCh);
    const qs = o.querySize || 64, qw = 700;
    const tx = fx + 118, ty = fy + (fh - qs) / 2;
    const tw = inkPoint(typed || ' ', K.sans, qw, qs).w;
    const items = (o.items || []).filter(Boolean);
    const rowH = 214, y0 = fy + fh + 76;
    const pf = qOut(prog(t, ready - 0.25, ready + 0.25));
    if (q) keys.push({at: a - 0.15, dur: tD + 0.4, s: lerp(1, push, 0.55), x: W / 2, y: camY(fy + fh / 2 + 240, lerp(1, push, 0.55))});
    items.forEach((it, j) => {
      const s = lerp(1, push, 0.55 + 0.45 * (j + 1) / items.length);
      keys.push({at: Math.max(it.at ?? ready + 0.6 + j * 0.6, ready) - 0.2, dur: 0.8, s, x: W / 2, y: camY(y0 + rowH * (j + 0.5) - 120, s)});
    });
    if (dv && q) {
      const ip = inkPoint(q, K.sans, qw, qs);
      target = {x: tx + ip.x, y: ty + ip.y, r: ip.r, color: K.ink};
    }
    body = (
      <>
        <div style={{position: 'absolute', left: fx, top: fy, width: fw, height: fh, borderRadius: fh / 2, background: K.surface, boxShadow: `inset 0 0 0 2px ${K.rule}, 0 14px 30px rgba(16,18,22,0.06)`,
          opacity: pf, transform: `translateY(${((1 - pf) * 18).toFixed(1)}px)`}} />
        <div style={{position: 'absolute', left: fx + 40, top: fy + (fh - 52) / 2, opacity: pf * (1 - clamp(pd * 6))}}><LineIcon name="search" size={52} color={K.dim} p={1} stroke={2} /></div>
        <div style={{position: 'absolute', left: tx, top: ty, height: qs, lineHeight: `${qs}px`, fontFamily: K.sans, fontWeight: qw, fontSize: qs, letterSpacing: 0, color: K.ink, whiteSpace: 'pre'}}>{typed}</div>
        {/* caret: steady while typing, then it fades (no blinking) */}
        {t >= a - 0.2 ? <div style={{position: 'absolute', left: tx + (typed ? tw : 0) + 6, top: ty + qs * 0.08, width: 4, height: qs * 0.86, borderRadius: 2, background: K.accent,
          opacity: (1 - sine(prog(t, a + tD + 0.25, a + tD + 0.7))) * sine(prog(t, a - 0.2, a)) * (1 - clamp(pd * 6))}} /> : null}
        {items.map((it, j) => {
          const ia = Math.max(it.at ?? ready + 0.6 + j * 0.6, ready);
          const p = qOut(prog(t, ia - 0.06, ia + 0.45));
          if (p <= 0) return null;
          const y = y0 + j * rowH;
          return (
            <div key={j} style={{position: 'absolute', left: fx, top: y, width: fw, height: rowH, opacity: p * (1 - clamp(pd * 6)), transform: `translateY(${((1 - p) * 26).toFixed(1)}px)`,
              filter: p < 0.98 ? `blur(${((1 - p) * 6).toFixed(1)}px)` : 'none'}}>
              {j > 0 ? <div style={{position: 'absolute', left: 158, right: 0, top: 0, height: 2, background: K.rule}} /> : null}
              <div style={{position: 'absolute', left: 0, top: (rowH - 124) / 2, width: 124, height: 124, borderRadius: 36, background: K.tint, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                {LINE_ICONS[it.icon] ? <LineIcon name={it.icon} size={66} color={K.accent} p={sine(prog(t, ia, ia + 0.6))} stroke={1.9} /> : null}
              </div>
              <div style={{position: 'absolute', left: 158, top: it.sub ? rowH / 2 - size * 1.02 : rowH / 2 - size * 0.6, fontFamily: K.sans, fontWeight: 700, fontSize: size, lineHeight: 1.2, color: K.ink, whiteSpace: 'nowrap', letterSpacing: '-0.012em'}}>{it.text}</div>
              {it.sub ? <div style={{position: 'absolute', left: 158, top: rowH / 2 + size * 0.14, fontFamily: K.sans, fontWeight: 500, fontSize: size * 0.78, lineHeight: 1.2, color: K.dim, whiteSpace: 'nowrap'}}>{it.sub}</div> : null}
            </div>
          );
        })}
      </>
    );
  } else {
    // ---- chat
    const msgs = (o.messages || []).filter((m) => m && m.text);
    const padX = size * 0.72, padY = size * 0.5, maxT = 640, lhh = size * 1.26, gapY = 24, y0 = 400, mx = 105;
    let yy = y0;
    const geo = msgs.map((m) => {
      // one measurement decides both the bubble's width and its line count (so a bubble is never a line too tall)
      const raw = measureText(m.text, K.sans, 500, size);
      const lines = Math.max(1, Math.ceil(raw / maxT));
      const tw = (lines > 1 ? maxT : raw) + 8;
      const w = tw + padX * 2, h = lines * lhh + padY * 2;
      const me = (m.side || 'me') === 'me';
      const g = {m, w, h, y: yy, x: me ? W - mx - w : mx, me};
      yy += h + gapY;
      return g;
    });
    geo.forEach((g, j) => {
      const s = lerp(1, push, (j + 1) / geo.length);
      keys.push({at: Math.max(g.m.at ?? ready + j * 0.8, ready) - 0.25, dur: 0.85, s, x: W / 2, y: camY(g.y + g.h / 2 + 150 / s, s)});
    });
    if (dv && geo.length) {
      const g = [...geo].reverse().find((x) => x.me) || geo[geo.length - 1];
      if (dv.into === 'word') {
        // the widest word of a one-line bubble
        const ip = inkPoint(g.m.text, K.sans, 500, size);
        target = {x: g.x + padX + ip.x, y: g.y + padY + (lhh - size) / 2 + ip.y, r: ip.r, color: g.me ? '#FFFFFF' : K.ink};
      } else target = {x: g.x + g.w / 2, y: g.y + g.h / 2, r: g.h / 2 - 4, color: g.me ? K.accent : K.bubble, hideText: true};
    }
    const ph = qOut(prog(t, ready - 0.3, ready + 0.2));
    body = (
      <>
        <div style={{position: 'absolute', left: 0, width: W, top: 104, display: 'flex', justifyContent: 'center', opacity: ph * (1 - clamp(pd * 6))}}>
          {o.avatar === false ? <div style={{width: 150, height: 150, borderRadius: '50%', background: K.bubble}} /> : <Avatar E={E} t={t} D={150} W={W} H={H} />}
        </div>
        <div style={{position: 'absolute', left: W / 2 - 56, top: 278, width: 112, height: 14, borderRadius: 6, background: K.bubble, opacity: ph * (1 - clamp(pd * 6))}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, height: 2, background: K.rule, opacity: ph * (1 - clamp(pd * 6))}} />
        {/* the message field (no words): completes the screen */}
        <div style={{position: 'absolute', left: mx, top: H - 330, width: W - mx * 2 - 150, height: 116, borderRadius: 58, boxShadow: `inset 0 0 0 2px ${K.rule}`, background: K.surface, opacity: ph * (1 - clamp(pd * 6))}} />
        <div style={{position: 'absolute', left: W - mx - 116, top: H - 330, width: 116, height: 116, borderRadius: 58, background: K.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ph * (1 - clamp(pd * 6))}}>
          <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></svg>
        </div>
        {geo.map((g, j) => {
          const a = Math.max(g.m.at ?? ready + j * 0.8, ready);
          const p = qOut(prog(t, a - 0.06, a + 0.34));
          // "them": three typing dots wait in a small bubble until the words arrive
          const pdots = !g.me ? sine(prog(t, a - 0.6, a - 0.4)) * (1 - sine(prog(t, a - 0.12, a + 0.05))) : 0;
          const col = g.me ? K.accent : K.bubble, ink = g.me ? '#FFFFFF' : K.ink;
          const isTarget = target && target.hideText && Math.abs(target.x - (g.x + g.w / 2)) < 1 && Math.abs(target.y - (g.y + g.h / 2)) < 1;
          return (
            <React.Fragment key={j}>
              {pdots > 0 ? (
                <div style={{position: 'absolute', left: g.x, top: g.y, width: 150, height: 92, borderRadius: 46, background: col, opacity: pdots, display: 'flex', alignItems: 'center', justifyContent: 'center', columnGap: 12}}>
                  {[0, 1, 2].map((d) => <div key={d} style={{width: 16, height: 16, borderRadius: 8, background: K.dim, opacity: 0.6 + 0.4 * (0.5 - 0.5 * Math.cos(2 * Math.PI * (t * 1.4 + d * 0.22)))}} />)}
                </div>
              ) : null}
              {p > 0 ? (
                <div style={{position: 'absolute', left: g.x, top: g.y, width: g.w, height: g.h, borderRadius: Math.min(g.h / 2, size * 0.92), background: col,
                  transform: pd > 0 ? 'none' : `translateY(${((1 - p) * 22).toFixed(1)}px) scale(${lerp(0.9, 1, p).toFixed(4)})`, transformOrigin: g.me ? '100% 100%' : '0% 100%',
                  opacity: isTarget ? clamp(p * 2) : clamp(p * 2) * (1 - clamp(pd * 6))}}>
                  <div style={{position: 'absolute', left: padX, top: padY, width: g.w - padX * 2, whiteSpace: g.h < lhh * 1.5 + padY * 2 ? 'nowrap' : 'normal', fontFamily: K.sans, fontWeight: 500, fontSize: size, lineHeight: `${lhh}px`, color: ink,
                    letterSpacing: 0, opacity: isTarget ? 1 - clamp(pd * 5) : 1}}>{g.m.text}</div>
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </>
    );
  }
  // ---- camera: a smooth path toward the newest text, then (optionally) the dive
  const cam0 = camPath(keys, Math.min(t, dAt));
  // a slow drift on top of the path (~0.7 % per second, 7 % at most) so the screen is never a frozen picture
  const cs = cam0.s * (1 + Math.min(0.07, 0.007 * Math.max(0, Math.min(t, dAt) - start)));
  const base = {s: cs, tx: W / 2 - cs * cam0.x, ty: H / 2 - cs * Math.max(H / (2 * cs), cam0.y)};
  let st = `translate(${base.tx.toFixed(2)}px, ${base.ty.toFixed(2)}px) scale(${base.s.toFixed(5)})`;
  if (dv && target) {
    // the target on screen under the page camera, then the dive composed on top of it
    const F = {x: base.tx + base.s * target.x, y: base.ty + base.s * target.y};
    const c = diveCam({p: pd, F, r: target.r * base.s, W, H});
    if (c.flood || pd >= 1) return <Flood color={target.color} p={prog(t, dAt + dDur, end)} mode={dv.reveal || 'iris'} W={W} H={H} />;
    st = `translate(${c.tx.toFixed(2)}px, ${c.ty.toFixed(2)}px) scale(${c.s.toFixed(5)}) ` + st;
  }
  return (
    <SheetShell E={E} t={t} K={K} W={W} H={H} start={start} end={end} enter={enter} exit={exit === 'dive' || exit === 'cut' ? 'none' : exit} eD={eD} xD={xD}>
      <AbsoluteFill style={{transform: st, transformOrigin: '0 0'}}>{body}</AbsoluteFill>
    </SheetShell>
  );
};

// ------------------------------------------------------------------------------------------------ Notif
// {start, end, icon, title (spoken), text (spoken), at, y (top edge, 150), tone "light" | "dark"}
// A notification card: drops in from the top on its word, lifts away at the end. Layer: above.
export const Notif = ({E, t, o}) => {
  const K = itok(E), W = E.width;
  const end = o.end ?? o.start + 2.6;
  const a = o.at ?? o.start;
  const p = qOut(prog(t, a - 0.05, a + 0.55)), out = sine(prog(t, end - 0.45, end));
  if (p <= 0 || out >= 1) return null;
  const dark = o.tone === 'dark';
  const y = o.y ?? 150, h = 190, x = 56;
  const ts = o.size || 46;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: W - x * 2, height: h, borderRadius: 50, background: dark ? '#17191C' : K.surface,
      boxShadow: '0 22px 48px rgba(0,0,0,0.26), 0 2px 6px rgba(0,0,0,0.12)', opacity: clamp(p * 2) * (1 - out),
      transform: `translateY(${((1 - p) * -(y + h + 20) - out * 60).toFixed(1)}px) scale(${lerp(0.96, 1, p).toFixed(4)})`, transformOrigin: '50% 0%'}}>
      <div style={{position: 'absolute', left: 36, top: (h - 112) / 2, width: 112, height: 112, borderRadius: 32, background: K.accent, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {LINE_ICONS[o.icon] ? <LineIcon name={o.icon} size={60} color="#FFFFFF" p={sine(prog(t, a + 0.15, a + 0.8))} stroke={2} /> : null}
      </div>
      <div style={{position: 'absolute', left: 178, top: o.text ? h / 2 - ts * 1.12 : h / 2 - ts * 0.6, fontFamily: K.sans, fontWeight: 700, fontSize: ts, lineHeight: 1.2, color: dark ? '#FFFFFF' : K.ink,
        whiteSpace: 'nowrap', letterSpacing: '-0.012em'}}>{o.title}</div>
      {o.text ? <div style={{position: 'absolute', left: 178, top: h / 2 + ts * 0.1, fontFamily: K.sans, fontWeight: 500, fontSize: ts * 0.84, lineHeight: 1.2, color: dark ? hexA('#FFFFFF', 0.7) : K.dim,
        whiteSpace: 'nowrap', opacity: qOut(prog(t, (o.textAt ?? a + 0.3) - 0.05, (o.textAt ?? a + 0.3) + 0.35))}}>{o.text}</div> : null}
    </div>
  );
};

export const OVERLAYS = {AppPage, Notif};
export const CAPTIONS = {soft: SoftCaption};
export const LAYERS = {};
export const FOOTAGE = {};
