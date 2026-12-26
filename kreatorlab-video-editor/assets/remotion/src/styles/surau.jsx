// SURAU (v2.4): a quiet Nusantara-Islamic evening. Emerald, ivory and brass, eight-point star lattices, brass lanterns
// and pointed arches; the warmth of our HIKAYAT look (Kreatorlab Motion Graphics) carried into a mosque courtyard at dusk.
// Our own kit, drawn from scratch in code. No Arabic or Quranic text is ever drawn: ornament is geometry and light only.
// Captions `surau`: Cormorant ivory words that brighten as they are said, a key word set in brass Cinzel capitals that
// glows; a brass rule with a star draws out above each page.
// Layer `Lentera`: a warm light from above, an emerald vignette and slow dust motes in the light.
// Elements (creative.json overlays; times are planner time refs):
//   Mihrab     {title, titleAt}             a pointed arch closes in round the speaker (star lattice outside it), the
//                                           title in brass capitals on the ledge under it
//   Pelita     {text, textAt, side}         a brass lantern drops in on its chain beside the head, swings and settles;
//                                           a small plaque under it lights up with one spoken phrase
//   Waktu      {at, toAt, from, to}         a brass arc over the head: a sun rises at the left end (from, e.g. PAGI) and
//                                           travels to the right end where it turns into a crescent (to, e.g. MALAM)
//   KitabPage  {title, titleAt, lines: [{text, at}]}   full frame: an illuminated manuscript leaf on emerald velvet, the
//                                           speaker in an arched window at the top, each line written in as it is said
//   BintangPage {title, titleAt, sub, subAt}            full frame: a star lattice draws itself out from an eight-point
//                                           star window with the speaker in it, lanterns hang, the title in brass
// Full pages come in through the `arch` transition (plates.jsx): a pointed arch opening from the bottom.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, noise1, prog} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {Cut} from './plates.jsx';
import {original} from './podkit.jsx';
import {qOut, sine} from './zoomkit.js';
import {capCanvas, capEnter, capLines, num, rnd, SpeakerVideo, starPts, swing, twF, wrapF} from './kitbase.jsx';

const C = {
  night: '#06221A', deep: '#0B3A2C', emer: '#13573F', emerL: '#1E7A58', ivory: '#F6EEDC', ivoryD: '#E6D7B6',
  brass: '#C9A45C', brassL: '#EBCD8A', brassD: '#8A672C', ink: '#2B1F12', lamp: '#FFC56E',
};
const TITLE = 'Cinzel', BODY = 'Cormorant';
const brassFill = {background: 'linear-gradient(180deg, #F7E2A6 0%, #E2BE72 42%, #B4883C 80%, #8F6A2C 100%)', WebkitBackgroundClip: 'text',
  backgroundClip: 'text', color: 'transparent'};
const tracked = (s, fs, ls) => twF(s, fs, 700, TITLE) + ls * fs * Math.max(0, String(s).length - 1);

// ------------------------------------------------------------------------------------------------ ornament
// the star lattice: an eight-point star (two squares) per tile, joined to its neighbours, small diamonds at the corners
const LatticeDef = ({id, T = 120, color = C.brass, op = 0.3, sw = 1.6}) => (
  <pattern id={id} width={T} height={T} patternUnits="userSpaceOnUse">
    <g fill="none" stroke={color} strokeWidth={sw} opacity={op}>
      <rect x={T * 0.22} y={T * 0.22} width={T * 0.56} height={T * 0.56} />
      <rect x={T * 0.22} y={T * 0.22} width={T * 0.56} height={T * 0.56} transform={`rotate(45 ${T / 2} ${T / 2})`} />
      <circle cx={T / 2} cy={T / 2} r={T * 0.12} />
      <path d={`M${T / 2} 0 V${T * 0.104} M${T / 2} ${T} V${T * 0.896} M0 ${T / 2} H${T * 0.104} M${T} ${T / 2} H${T * 0.896}`} />
      <path d={`M0 ${T * 0.1} L${T * 0.1} 0 M${T * 0.9} 0 L${T} ${T * 0.1} M${T} ${T * 0.9} L${T * 0.9} ${T} M${T * 0.1} ${T} L0 ${T * 0.9}`} />
    </g>
  </pattern>
);
// a pointed arch: verticals from the bottom to the spring line, two curves meeting in a point at `top`
const archD = (cx, top, bottom, hw, rise) =>
  `M${cx - hw} ${bottom} L${cx - hw} ${top + rise} Q${cx - hw} ${top + rise * 0.36} ${cx} ${top} Q${cx + hw} ${top + rise * 0.36} ${cx + hw} ${top + rise} L${cx + hw} ${bottom} Z`;
const Star = ({cx, cy, r, fill = C.brass, stroke, sw = 0, rot = 0}) => (
  <polygon points={starPts(cx, cy, r, r * 0.765, 8, rot)} fill={fill} stroke={stroke} strokeWidth={sw} />
);
// a brass rule with a star in the middle, drawn out from the centre (p 0..1)
const Rule = ({cx, y, w, p = 1, color = C.brass}) => {
  const h = (w / 2) * p;
  if (p <= 0.001) return null;
  return (
    <g>
      <path d={`M${cx - 16} ${y} H${cx - 16 - h} M${cx + 16} ${y} H${cx + 16 + h}`} stroke={color} strokeWidth={2} />
      <path d={`M${cx - 22} ${y + 6} H${cx - 22 - h * 0.7} M${cx + 22} ${y + 6} H${cx + 22 + h * 0.7}`} stroke={color} strokeWidth={1} opacity={0.6} />
      <circle cx={cx - 20 - h} cy={y} r={3} fill={color} /><circle cx={cx + 20 + h} cy={y} r={3} fill={color} />
      <Star cx={cx} cy={y} r={11 * clamp(p * 2)} fill={color} />
    </g>
  );
};
// a brass lantern (local coords: the hanging ring at 0,0; about 250 px tall); fl = flame strength
const Lantern = ({id, fl = 1}) => (
  <g>
    <defs>
      <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7A5A24" /><stop offset="0.35" stopColor="#E9CB86" /><stop offset="0.6" stopColor="#C9A45C" /><stop offset="1" stopColor="#6E4F1E" />
      </linearGradient>
      <radialGradient id={`${id}g`} cx="0.5" cy="0.55" r="0.62">
        <stop offset="0" stopColor="#FFF6D2" /><stop offset="0.3" stopColor="#FFD27A" /><stop offset="0.72" stopColor="#E38D34" /><stop offset="1" stopColor="#8E4A1A" />
      </radialGradient>
    </defs>
    <circle cx={0} cy={0} r={7} fill="none" stroke={C.brass} strokeWidth={3} />
    <circle cx={0} cy={13} r={5} fill={`url(#${id}c)`} />
    <path d="M-46 52 Q-44 20 0 16 Q44 20 46 52 Z" fill={`url(#${id}c)`} stroke={C.brassD} strokeWidth={2} />
    {[-24, 0, 24].map((x) => <circle key={x} cx={x} cy={40} r={3} fill="#3A2A10" opacity={0.7} />)}
    <rect x={-52} y={52} width={104} height={12} rx={3} fill={`url(#${id}c)`} />
    <path d="M-42 64 L42 64 L52 124 L38 192 L-38 192 L-52 124 Z" fill={`url(#${id}g)`} />
    <ellipse cx={0} cy={134} rx={22} ry={34} fill="#FFF8DC" opacity={0.55 * fl} />
    <g fill="none" stroke={C.brassD} strokeLinejoin="round">
      <path d="M-42 64 L42 64 L52 124 L38 192 L-38 192 L-52 124 Z" strokeWidth={3} />
      <path d="M-20 64 L-25 124 L-18 192 M20 64 L25 124 L18 192 M0 64 V192" strokeWidth={2} opacity={0.85} />
      <path d="M-52 124 H52" strokeWidth={3} stroke={C.brass} />
      <path d="M-34 120 Q-34 86 -22 76 Q-10 86 -10 120 M10 120 Q10 86 22 76 Q34 86 34 120" strokeWidth={1.5} opacity={0.7} />
    </g>
    <rect x={-40} y={192} width={80} height={10} rx={2} fill={`url(#${id}c)`} />
    <path d="M-28 202 L28 202 L0 236 Z" fill={`url(#${id}c)`} />
    <circle cx={0} cy={242} r={6} fill={C.brass} />
  </g>
);
const Chain = ({y0, y1}) => (
  <g>
    <line x1={0} y1={y0} x2={0} y2={y1} stroke={C.brassD} strokeWidth={5} strokeDasharray="11 5" />
    <line x1={0} y1={y0 + 8} x2={0} y2={y1} stroke={C.brassL} strokeWidth={1.6} strokeDasharray="5 11" />
  </g>
);
const flame = (t, s = 0) => 0.85 + 0.15 * noise1(t * 7 + s, 3 + s);

// ------------------------------------------------------------------------------------------------ captions
const SurauCaption = ({E, t, page, pi, S, size, fadeOut}) => {
  const W = E.width;
  const fs = size || 64, efs = Math.round(fs * 0.84), lh = Math.round(fs * 1.2);
  const words = page.words.map((w) => (w.emph ? {...w, text: String(w.text).toUpperCase()} : w));
  const L = capLines(words, Math.min(W * 0.84, 1180), (w) => (w.emph ? [TITLE, 700, efs] : [BODY, 700, fs]));
  const q = Math.min(capEnter(E, t, page, pi, 0.2), fadeOut ?? 1);
  if (q <= 0.001 || !L.length) return null;
  const y0 = capCanvas(E);
  const lw = Math.max(...L.map((l) => l.w)), bh = L.length * lh, top = y0 - bh / 2;
  const rp = qOut(prog(t, page.start - 0.18, page.start + 0.3));
  return (
    <div style={{position: 'absolute', left: 0, top: -y0, width: W, height: E.height, pointerEvents: 'none', opacity: clamp(q * 1.5)}}>
      <div style={{position: 'absolute', left: W / 2 - lw / 2 - 180, top: top - 110, width: lw + 360, height: bh + 210,
        background: 'radial-gradient(closest-side, rgba(4,26,19,0.66), rgba(4,26,19,0.38) 55%, rgba(4,26,19,0))'}} />
      <svg width={W} height={40} style={{position: 'absolute', left: 0, top: top - 34}}><Rule cx={W / 2} y={14} w={Math.min(lw + 40, W * 0.8)} p={rp} /></svg>
      {L.map((ln, li) => (
        <div key={li} style={{position: 'absolute', left: W / 2 - ln.w / 2, top: top + li * lh, height: lh, whiteSpace: 'nowrap',
          transform: `translateY(${((1 - q) * 14).toFixed(1)}px)`}}>
          {ln.words.map((w, k) => {
            const a = qOut(prog(t, w.start - 0.08, w.start + 0.16));
            const mr = k < ln.words.length - 1 ? w.sp : 0;
            if (w.emph) {
              return (
                <span key={k} style={{display: 'inline-block', marginRight: mr, fontFamily: TITLE, fontWeight: 700, fontSize: efs, lineHeight: `${lh}px`,
                  opacity: 0.45 + 0.55 * a, transform: `translateY(${((1 - a) * 8).toFixed(1)}px)`,
                  filter: `drop-shadow(0 0 ${(4 + 14 * a).toFixed(1)}px rgba(255,197,110,${(0.25 + 0.45 * a).toFixed(2)})) drop-shadow(0 2px 4px rgba(0,0,0,0.6))`}}>
                  <span style={brassFill}>{w.text}</span>
                </span>
              );
            }
            return (
              <span key={k} style={{display: 'inline-block', marginRight: mr, fontFamily: BODY, fontWeight: 700, fontSize: fs, lineHeight: `${lh}px`,
                color: S.text || C.ivory, opacity: 0.42 + 0.58 * a, transform: `translateY(${((1 - a) * 8).toFixed(1)}px)`,
                textShadow: '0 2px 10px rgba(0,0,0,0.6), 0 0 2px rgba(0,0,0,0.4)'}}>{w.text}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer
// warm light from above, an emerald vignette, slow dust in the light
const Lentera = ({E, t}) => {
  if (original(E)) return null;
  const W = E.width, H = E.height;
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 42% at 50% 0%, rgba(255,197,110,0.2) 0%, rgba(255,197,110,0) 72%)', mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 50%, rgba(3,30,21,0.62) 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
        {Array.from({length: 16}, (_, i) => {
          const sp = 0.012 * (0.5 + rnd(i, 3));
          const y = (((rnd(i, 2) - t * sp) % 1) + 1) % 1;
          const x = rnd(i, 1) * W + Math.sin(t * 0.4 + i) * 18;
          return <circle key={i} cx={x} cy={H * (0.04 + 0.62 * y)} r={1.4 + rnd(i, 4) * 2.2} fill={C.lamp}
            opacity={(0.16 + 0.24 * rnd(i, 5)) * (0.6 + 0.4 * Math.sin(t * 1.7 + i * 2.1))} />;
        })}
      </svg>
    </>
  );
};

// ------------------------------------------------------------------------------------------------ Mihrab
const Mihrab = ({E, t, o}) => {
  const W = E.width, H = E.height;
  const a = o.start, b = num(o.end, a + 3);
  const pin = qOut(prog(t, a, a + 0.55)), pout = sine(prog(t, b - 0.35, b));
  const vis = pin * (1 - pout);
  if (vis <= 0.002) return null;
  const k = 1 + 0.45 * (1 - pin) + 0.18 * pout;
  const y0 = capCanvas(E);
  const cx = W / 2, top = H * 0.085, bottom = Math.min(H * 0.655, y0 - 250), hw = Math.min(W * 0.4, H * 0.26), rise = hw * 0.72;
  const inner = archD(cx, top, bottom, hw, rise), band = archD(cx, top - 26, bottom + 2, hw + 24, rise + 6);
  const id = `mh${Math.round(a * 100)}`;
  const title = String(o.title || '').toUpperCase();
  const tAt = num(o.titleAt, a + 0.3);
  const tp = qOut(prog(t, tAt - 0.05, tAt + 0.5));
  const tfs = Math.min(76, (W * 0.8) / Math.max(1, title.length * 0.78));
  const ls = lerp(0.32, 0.08, tp);
  const ty = bottom + 58;
  const draw = prog(t, a + 0.1, a + 0.9);
  return (
    <AbsoluteFill style={{opacity: clamp(vis * 1.3), transform: `scale(${k.toFixed(4)})`, transformOrigin: `${cx}px ${H * 0.38}px`}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <LatticeDef id={`${id}p`} op={0.42} />
          <radialGradient id={`${id}g`} cx="0.5" cy="0.4" r="0.75"><stop offset="0" stopColor={C.emer} /><stop offset="1" stopColor={C.night} /></radialGradient>
        </defs>
        <path d={`M0 0 H${W} V${H} H0 Z ${inner}`} fillRule="evenodd" fill={`url(#${id}g)`} />
        <path d={`M0 0 H${W} V${H} H0 Z ${band}`} fillRule="evenodd" fill={`url(#${id}p)`} />
        <path d={band} fill="none" stroke={C.brassD} strokeWidth={3} />
        <path d={inner} fill="none" stroke={C.brassL} strokeWidth={5} pathLength={1} strokeDasharray={`${draw} 1`} />
        <path d={archD(cx, top - 13, bottom + 1, hw + 12, rise + 3)} fill="none" stroke={C.brass} strokeWidth={3} strokeDasharray="0 15" strokeLinecap="round" />
        <Star cx={cx} cy={top - 13} r={22} fill={C.brassL} stroke={C.brassD} sw={2} rot={t * 0.3} />
        <path d={`M${cx - hw - 40} ${bottom + 4} H${cx + hw + 40}`} stroke={C.brass} strokeWidth={4} />
        <path d={`M${cx - hw - 30} ${bottom + 14} H${cx + hw + 30}`} stroke={C.brassD} strokeWidth={2} />
        {tp > 0 ? <Rule cx={cx} y={ty + tfs * 0.95} w={Math.min(W * 0.6, tracked(title, tfs, ls) + 40)} p={tp} /> : null}
      </svg>
      {title ? (
        <div style={{position: 'absolute', left: 0, width: W, top: ty - tfs * 0.62, textAlign: 'center', fontFamily: TITLE, fontWeight: 700, fontSize: tfs,
          letterSpacing: `${ls}em`, opacity: tp, filter: `drop-shadow(0 0 ${(16 * tp).toFixed(1)}px rgba(255,197,110,0.45)) drop-shadow(0 3px 4px rgba(0,0,0,0.6))`}}>
          <span style={brassFill}>{title}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Pelita
const Pelita = ({E, t, o}) => {
  const W = E.width, H = E.height;
  const a = o.start, b = num(o.end, a + 3);
  const pin = qOut(prog(t, a, a + 0.7)), pout = sine(prog(t, b - 0.4, b));
  if (pin <= 0.001 || pout >= 0.999) return null;
  const f = faceOnCanvas(E, a);
  const side = o.side || (f && f.x > W / 2 ? 'left' : 'right');
  const text = String(o.text || '').toUpperCase();
  const tfs = 44;
  const lines = text ? wrapF(text, tfs, 300, 700, TITLE) : [];
  const pw = lines.length ? Math.max(...lines.map((l) => tracked(l, tfs, 0.08))) + 56 : 0;
  const x = clamp(side === 'left' ? W * 0.17 : W * 0.83, pw / 2 + 36, W - pw / 2 - 36);
  const L = H * 0.1;  // chain length (ceiling to ring)
  const drop = (1 - pin) * (L + 330) + pout * (L + 330) * 0.9;
  const ang = swing(t, a + 0.45, 0.12, 6.2, 1.4) * (1 - pout) + Math.sin(t * 1.3) * 0.01;
  const deg = (ang * 180) / Math.PI;
  const fl = flame(t, 2) * clamp(prog(t, a + 0.3, a + 0.8));
  const tAt = num(o.textAt, a + 0.6);
  const tp = qOut(prog(t, tAt - 0.05, tAt + 0.4));
  const lx = x + Math.sin(ang) * (L + 130), ly = Math.cos(ang) * (L + 130) - drop;
  const id = `pl${Math.round(a * 100)}`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle 420px at ${lx.toFixed(0)}px ${ly.toFixed(0)}px, rgba(255,190,100,${(0.3 * fl).toFixed(3)}) 0%, rgba(255,190,100,0) 100%)`,
        mixBlendMode: 'screen'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <g transform={`translate(${x.toFixed(1)} ${(-drop).toFixed(1)}) rotate(${deg.toFixed(2)})`} style={{filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.5))'}}>
          <Chain y0={-400} y1={L - 6} />
          <g transform={`translate(0 ${L})`}>
            <Lantern id={id} fl={fl} />
            {lines.length ? (
              <g opacity={clamp(tp * 1.6)} transform={`translate(0 248) scale(${(0.7 + 0.3 * tp).toFixed(3)}) translate(0 -248)`}>
                <path d={`M0 248 L${-pw / 2 + 14} 286 M0 248 L${pw / 2 - 14} 286`} stroke={C.brassD} strokeWidth={2} />
                <rect x={-pw / 2} y={284} width={pw} height={lines.length * 50 + 34} rx={6} fill={C.deep} stroke={C.brass} strokeWidth={3} />
                <rect x={-pw / 2 + 8} y={292} width={pw - 16} height={lines.length * 50 + 18} rx={3} fill="none" stroke={C.brassD} strokeWidth={1.2} />
              </g>
            ) : null}
          </g>
        </g>
      </svg>
      {lines.length ? (
        <div style={{position: 'absolute', left: x - pw / 2, top: L - drop + 300, width: pw, transform: `rotate(${deg.toFixed(2)}deg)`,
          transformOrigin: `${pw / 2}px ${-(L + 300)}px`, textAlign: 'center', fontFamily: TITLE, fontWeight: 700, fontSize: tfs, lineHeight: '50px',
          letterSpacing: '0.08em', opacity: tp, filter: `drop-shadow(0 0 ${(12 * tp).toFixed(1)}px rgba(255,197,110,0.6))`}}>
          {lines.map((l, i) => <div key={i}><span style={brassFill}>{l}</span></div>)}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Waktu
const Waktu = ({E, t, o}) => {
  const W = E.width, H = E.height;
  const a = o.start, b = num(o.end, a + 3);
  const at = num(o.at, a + 0.3), toAt = num(o.toAt, at + 1.5);
  const vis = qOut(prog(t, a, a + 0.4)) * (1 - sine(prog(t, b - 0.35, b)));
  if (vis <= 0.002) return null;
  const c = Math.min(W * 0.36, 390), s = 140, R = (c * c + s * s) / (2 * s);
  const apexY = H * 0.17, cy = apexY + R, cx = W / 2, th0 = Math.asin(c / R);
  const pt = (u) => { const th = -th0 + 2 * th0 * u; return [cx + R * Math.sin(th), cy - R * Math.cos(th)]; };
  const draw = qOut(prog(t, a, a + 0.6));
  const t1 = Math.max(toAt, at + 0.9);  // the crossing takes at least 0.9 s
  const u = sine(prog(t, at - 0.15, t1));
  const m = sine(prog(t, t1 - 0.3, t1 + 0.1));
  const [sx, sy] = pt(u);
  const pop = qOut(prog(t, at - 0.1, at + 0.25));
  const id = `wk${Math.round(a * 100)}`;
  const [lx, ly] = pt(0), [rx, ry] = pt(1);
  const lab = (txt, x, y, p) => (txt ? (
    <div style={{position: 'absolute', left: x - 200, width: 400, top: y + 44, textAlign: 'center', fontFamily: TITLE, fontWeight: 700, fontSize: 48,
      letterSpacing: '0.14em', color: C.ivory, opacity: p, transform: `translateY(${((1 - p) * 10).toFixed(1)}px)`,
      textShadow: '0 2px 10px rgba(0,0,0,0.7), 0 0 18px rgba(255,197,110,0.35)'}}>{String(txt).toUpperCase()}</div>) : null);
  const sun = m < 1 ? '#FFD27A' : C.ivory;
  return (
    <AbsoluteFill style={{opacity: vis}}>
      {original(E) ? null : <AbsoluteFill style={{background: `rgba(${Math.round(lerp(255, 18, u))},${Math.round(lerp(170, 48, u))},${Math.round(lerp(80, 86, u))},${(0.1 + 0.08 * u).toFixed(3)})`}} />}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs>
          <mask id={`${id}m`}><rect x={-60} y={-60} width={120} height={120} fill="#fff" /><circle cx={lerp(70, 18, m)} cy={lerp(-50, -10, m)} r={30} fill="#000" /></mask>
          <radialGradient id={`${id}h`}><stop offset="0" stopColor={sun} stopOpacity="0.55" /><stop offset="1" stopColor={sun} stopOpacity="0" /></radialGradient>
        </defs>
        <path d={`M${lx} ${ly} A${R} ${R} 0 0 1 ${rx} ${ry}`} fill="none" stroke={C.brassL} strokeWidth={3} pathLength={1} strokeDasharray={`${draw} 1`}
          style={{filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))'}} />
        <path d={`M${lx} ${ly + 12} A${R - 12} ${R - 12} 0 0 1 ${rx} ${ry + 12}`} fill="none" stroke={C.brass} strokeWidth={2.5} strokeDasharray="0 14" strokeLinecap="round"
          opacity={draw} transform={`translate(0 0)`} />
        <Star cx={lx} cy={ly} r={9} fill={C.brassL} /><Star cx={rx} cy={ry} r={9} fill={C.brassL} />
        {pop > 0 ? (
          <g transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${pop.toFixed(3)})`}>
            <circle r={90} fill={`url(#${id}h)`} />
            {Array.from({length: 12}, (_, i) => {
              const an = (i / 12) * Math.PI * 2 + t * 0.6, r0 = 44, r1 = 44 + 22 * (1 - m);
              return (1 - m) > 0.02 ? <line key={i} x1={Math.cos(an) * r0} y1={Math.sin(an) * r0} x2={Math.cos(an) * r1} y2={Math.sin(an) * r1} stroke="#FFD27A" strokeWidth={4} strokeLinecap="round" /> : null;
            })}
            <circle r={34} fill={sun} mask={`url(#${id}m)`} style={{filter: 'drop-shadow(0 0 10px rgba(255,210,122,0.8))'}} />
          </g>
        ) : null}
        {m > 0 ? Array.from({length: 6}, (_, i) => {
          const tw_ = clamp(prog(t, t1 + i * 0.08, t1 + i * 0.08 + 0.3)) * (0.6 + 0.4 * Math.sin(t * 4 + i * 2));
          const px = rx - 40 - rnd(i, 7) * 300, py = ry - 120 + rnd(i, 8) * 110;
          return <polygon key={i} points={starPts(px, py, 9 * tw_ + 0.01, 2.5 * tw_ + 0.01, 4)} fill={C.ivory} opacity={tw_} />;
        }) : null}
      </svg>
      {lab(o.from, lx, ly, qOut(prog(t, at - 0.05, at + 0.35)))}
      {lab(o.to, rx, ry, qOut(prog(t, t1 - 0.1, t1 + 0.3)))}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ pages
const Velvet = ({W, H, id}) => (
  <>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, ${C.emer} 0%, ${C.deep} 50%, ${C.night} 100%)`}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><defs><LatticeDef id={id} T={150} op={0.13} /></defs><rect width={W} height={H} fill={`url(#${id})`} /></svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 40% at 50% 0%, rgba(255,197,110,0.16), rgba(255,197,110,0) 70%)', mixBlendMode: 'screen'}} />
  </>
);

const KitabPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start;
  const pw = Math.min(W - 120, 960), px = (W - pw) / 2;
  const ww = Math.min(600, pw * 0.64), wh = ww * 1.12, wx = pw / 2 - ww / 2, wy = 104;
  const id = `kt${Math.round(a * 100)}`;
  const title = String(o.title || '').toUpperCase();
  const tfs = 56, tl = wrapF(title, tfs, pw - 200, 700, TITLE).slice(0, 2);
  const tAt = num(o.titleAt, a + 0.4), tp = qOut(prog(t, tAt - 0.05, tAt + 0.45));
  const ty = wy + wh + 76;
  const lfs = 66, llh = 78, maxW = pw - 190;
  let y = ty + tl.length * 68 + 80;
  const rows = (o.lines || []).slice(0, 4).map((ln, i) => {
    const ls = wrapF(String(ln.text || ''), lfs, maxW, 600, BODY);
    const r = {ls, y, at: num(ln.at, a + 0.8 + i * 1.2), i};
    y += ls.length * llh + 70;
    return r;
  });
  const ph = Math.min(H - 200, Math.max(H * 0.62, y + 50)), py = (H - ph) / 2 + 10;
  const winIn = qOut(prog(t, a + 0.15, a + 0.7));
  return (
    <Cut E={E} t={t} o={o}>
      <Velvet W={W} H={H} id={`${id}v`} />
      <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, transform: 'rotate(-0.5deg)', borderRadius: 6,
        background: `radial-gradient(ellipse at 50% 40%, #FBF5E6 0%, ${C.ivory} 55%, ${C.ivoryD} 100%)`,
        boxShadow: '0 30px 70px rgba(0,0,0,0.55), inset 0 0 70px rgba(140,100,40,0.28)'}}>
        <svg width={pw} height={ph} style={{position: 'absolute', inset: 0}}>
          <rect x={26} y={26} width={pw - 52} height={ph - 52} fill="none" stroke={C.brassD} strokeWidth={3} />
          <rect x={38} y={38} width={pw - 76} height={ph - 76} fill="none" stroke={C.brass} strokeWidth={1.5} />
          <rect x={46} y={46} width={pw - 92} height={ph - 92} fill="none" stroke={C.brass} strokeWidth={1} strokeDasharray="0 10" strokeLinecap="round" />
          {[[32, 32], [pw - 32, 32], [32, ph - 32], [pw - 32, ph - 32]].map(([cx, cy], i) => <Star key={i} cx={cx} cy={cy} r={18} fill={C.brass} stroke={C.brassD} sw={1.5} />)}
          <Star cx={pw / 2} cy={ph - 32} r={14} fill={C.emer} stroke={C.brassD} sw={1.5} />
          <path d={archD(pw / 2, wy - 18, wy + wh + 10, ww / 2 + 16, ww * 0.42)} fill="none" stroke={C.brassD} strokeWidth={3} />
        </svg>
        <div style={{position: 'absolute', left: wx, top: wy, width: ww, height: wh, clipPath: `path('${archD(ww / 2, 0, wh, ww / 2, ww * 0.4)}')`,
          opacity: winIn, transform: `scale(${(0.94 + 0.06 * winIn).toFixed(4)})`}}>
          <SpeakerVideo E={E} at={a + 0.5} w={ww} h={wh} fy={0.5} filter="sepia(0.16) saturate(0.9) contrast(1.05) brightness(1.03)" />
          <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 50px rgba(60,40,10,0.45)'}} />
        </div>
        <svg width={pw} height={ph} style={{position: 'absolute', inset: 0}}>
          <path d={archD(pw / 2, wy, wy + wh, ww / 2, ww * 0.4)} fill="none" stroke={C.brass} strokeWidth={5} />
          <Star cx={pw / 2} cy={wy - 18} r={16} fill={C.brassL} stroke={C.brassD} sw={1.5} />
          {tp > 0 ? <Rule cx={pw / 2} y={ty - 40} w={pw * 0.5} p={tp} color={C.brassD} /> : null}
          {rows.map((r, i) => (i > 0 ? <Star key={i} cx={pw / 2} cy={r.y - 36} r={10 * qOut(prog(t, r.at - 0.1, r.at + 0.2))} fill={C.brass} /> : null))}
        </svg>
        {tl.map((l, i) => (
          <div key={i} style={{position: 'absolute', left: 0, width: pw, top: ty + i * 68, textAlign: 'center', fontFamily: TITLE, fontWeight: 700, fontSize: tfs,
            lineHeight: '68px', letterSpacing: `${lerp(0.24, 0.06, tp)}em`, color: C.deep, opacity: tp}}>{l}</div>
        ))}
        {rows.map((r) => {
          const p = prog(t, r.at - 0.05, r.at + Math.max(0.45, r.ls.join(' ').length * 0.04));
          return r.ls.map((l, k) => {
            const pk = clamp(p * r.ls.length - k);
            return (
              <div key={`${r.i}-${k}`} style={{position: 'absolute', left: 0, width: pw, top: r.y + k * llh, textAlign: 'center', fontFamily: BODY, fontStyle: 'italic',
                fontWeight: 600, fontSize: lfs, lineHeight: `${llh}px`, color: C.ink, clipPath: `inset(-10% ${((1 - pk) * 100).toFixed(1)}% -10% 0)`}}>
                <span style={{opacity: 0.25 + 0.75 * pk}}>{l}</span>
              </div>
            );
          });
        })}
      </div>
    </Cut>
  );
};

const BintangPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start;
  const cx = W / 2, cy = H * 0.35, R = Math.min(W * 0.36, 390);
  const id = `bt${Math.round(a * 100)}`;
  const grow = qOut(prog(t, a + 0.1, a + 1.6));
  const win = qOut(prog(t, a + 0.2, a + 0.8));
  const title = String(o.title || '').toUpperCase();
  const tfs = Math.min(92, (W * 0.88) / Math.max(6, Math.min(title.length, 14) * 0.74));
  const tl = wrapF(title, tfs, W * 0.86, 700, TITLE).slice(0, 2);
  const tAt = num(o.titleAt, a + 0.5);
  const ty = cy + R + 110;
  const sub = String(o.sub || ''), sAt = num(o.subAt, tAt + 0.8);
  const sl = wrapF(sub, 60, W * 0.8, 600, BODY).slice(0, 2);
  const sy = ty + tl.length * tfs * 1.12 + 70;
  const sp = prog(t, sAt - 0.05, sAt + Math.max(0.5, sub.length * 0.035));
  const ri = R * 0.765;
  const winPts = starPts(R, R, R * 0.9, R * 0.9 * 0.765, 8).split(' ').map((p) => p.split(',').map((v) => `${v}px`).join(' ')).join(',');
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 36%, ${C.emer} 0%, ${C.deep} 45%, ${C.night} 100%)`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <LatticeDef id={`${id}p`} T={136} op={0.5} sw={1.8} />
          <radialGradient id={`${id}m`} cx={cx} cy={cy} r={H * 1.05 * grow + 1} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="0.82" stopColor="#fff" stopOpacity="0.55" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id={`${id}k`}><rect width={W} height={H} fill={`url(#${id}m)`} /></mask>
        </defs>
        <rect width={W} height={H} fill={`url(#${id}p)`} mask={`url(#${id}k)`} />
        <circle cx={cx} cy={cy} r={R + 70} fill={C.night} opacity={0.65} />
        <g transform={`rotate(${(t * 5).toFixed(2)} ${cx} ${cy})`} opacity={grow}>
          <circle cx={cx} cy={cy} r={R + 46} fill="none" stroke={C.brass} strokeWidth={2} strokeDasharray="0 16" strokeLinecap="round" />
          <polygon points={starPts(cx, cy, R + 40, (R + 40) * 0.765, 8, Math.PI / 8)} fill="none" stroke={C.brassD} strokeWidth={2} />
        </g>
        <circle cx={cx} cy={cy} r={R + 24} fill="none" stroke={C.brassL} strokeWidth={2.5} pathLength={1} strokeDasharray={`${grow} 1`} />
        <polygon points={starPts(cx, cy, R * 0.9 + 14, (R * 0.9 + 14) * 0.765, 8)} fill={C.deep} stroke={C.brass} strokeWidth={8} strokeLinejoin="round" opacity={win} />
      </svg>
      <div style={{position: 'absolute', left: cx - R, top: cy - R, width: 2 * R, height: 2 * R, clipPath: `polygon(${winPts})`, opacity: win,
        transform: `scale(${(0.8 + 0.2 * win).toFixed(4)})`}}>
        <SpeakerVideo E={E} at={a + 0.5} w={2 * R} h={2 * R} fy={0.5} zoom={1.3} filter="saturate(0.92) contrast(1.04) sepia(0.08)" />
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(0,0,0,0) 55%, rgba(6,34,26,0.55) 100%)'}} />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <polygon points={starPts(cx, cy, R * 0.9, ri * 0.9, 8)} fill="none" stroke={C.brassL} strokeWidth={3} strokeLinejoin="round" opacity={win} />
        {[[W * 0.13, H * 0.1, 0.62, 0], [W * 0.87, H * 0.14, 0.7, 1]].map(([x, l, s, i]) => {
          const ang = swing(t, a + 0.3, 0.12, 4.6, 0.7) * (i ? -1 : 1) + Math.sin(t * 1.1 + i) * 0.02;
          return (
            <g key={i} transform={`translate(${x} 0) rotate(${(ang * 180 / Math.PI).toFixed(2)})`}>
              <Chain y0={-40} y1={l - 6} />
              <g transform={`translate(0 ${l}) scale(${s})`}><Lantern id={`${id}l${i}`} fl={flame(t, i * 3)} /></g>
            </g>
          );
        })}
        <Rule cx={cx} y={sy - 44} w={W * 0.4} p={qOut(prog(t, sAt - 0.2, sAt + 0.3))} />
      </svg>
      {tl.map((l, li) => (
        <div key={li} style={{position: 'absolute', left: 0, width: W, top: ty + li * tfs * 1.12, textAlign: 'center', fontFamily: TITLE, fontWeight: 700, fontSize: tfs,
          lineHeight: `${tfs * 1.12}px`, letterSpacing: '0.05em', whiteSpace: 'nowrap'}}>
          {Array.from(l, (ch, k) => {
            const p = qOut(prog(t, tAt + (li * l.length + k) * 0.025, tAt + (li * l.length + k) * 0.025 + 0.35));
            return <span key={k} style={{display: 'inline-block', opacity: p, transform: `translateY(${((1 - p) * 18).toFixed(1)}px)`,
              filter: `drop-shadow(0 0 ${(18 * p).toFixed(1)}px rgba(255,197,110,0.5)) drop-shadow(0 3px 4px rgba(0,0,0,0.6))`}}><span style={brassFill}>{ch === ' ' ? ' ' : ch}</span></span>;
          })}
        </div>
      ))}
      {sl.map((l, k) => {
        const pk = clamp(sp * sl.length - k);
        return (
          <div key={k} style={{position: 'absolute', left: 0, width: W, top: sy + k * 72, textAlign: 'center', fontFamily: BODY, fontStyle: 'italic', fontWeight: 600,
            fontSize: 60, lineHeight: '72px', color: C.ivory, clipPath: `inset(-20% ${((1 - pk) * 100).toFixed(1)}% -20% 0)`, textShadow: '0 2px 10px rgba(0,0,0,0.6)'}}>{l}</div>
        );
      })}
    </Cut>
  );
};

export const OVERLAYS = {Mihrab, Pelita, Waktu, KitabPage, BintangPage};
export const CAPTIONS = {surau: SurauCaption};
export const LAYERS = {surau: {under: Lentera}};
export const FOOTAGE = {};
