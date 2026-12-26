// The pieces on the desk, drawn in the Case File look. Each gets its resolved block `b` (world position, size,
// cue times) and the chapter time `t` in seconds. Prints land on the dark desk with one of four entrances (slap-down,
// drop, slide-in, toss), a red pin pushes in at the impact, typewriter tapes type their labels, the red pen rings the
// detail, the rubber stamp slams. Once landed nothing is still: prints drift and tilt, the pen line jitters.
// The chapter moves and scales each piece as its board builds (see engine/motion.js); pieces draw at their own size.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, type, serif, mono, SEPIA, tone, TYPE_CPS, CURSOR_HOLD, Tape, typed, typeDur, Pin, ringPath, out3, shadow, spring, bump, RedPen, penLine, penBox} from '../look/casefile.jsx';
import {CLIP_PAD, tapeH} from '../engine/layout.js';
import {seeded} from '../engine/rand.js';
import {MapSheet} from './map.jsx';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const inOutC = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const lit = (t, t0, d = 0.8) => out3(clamp01((t - t0) / d));

// when each entrance hits the desk, in seconds after b.tIn (the engine starts tIn this much before the keyword)
export const ENTER_IMPACT = {slap: 0.3, drop: 0.42, slide: 0.4, toss: 0.38};
export const impactOf = (b) => ENTER_IMPACT[b.entrance] ?? ENTER_IMPACT.slap;

// slap-down: drops from a little above the desk in 0.3 s, then a tiny settle
const slap = (t, t0) => {
  const u = clamp01((t - t0) / 0.3);
  const settle = clamp01((t - t0 - 0.3) / 0.22);
  return {on: t >= t0, o: Math.min(1, u * 3), s: 1 + 0.07 * (1 - out3(u)) - 0.01 * Math.sin(Math.PI * settle), lift: 1 - u, dx: 0, dy: 0, r: 0};
};
const backOut = (u) => { const c = 1.4; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
// the beat's entrance: slap (default), drop (falls from higher, deeper shadow), slide (slides in along the desk
// from the side it lands on), toss (spins in from a small angle)
export const enter = (b, t, t0 = b.tIn) => {
  if (t < t0) return {on: false};
  const dir = b.enterDir || [1, 0], dl = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / dl, uy = dir[1] / dl;
  if (b.entrance === 'drop') {
    const u = clamp01((t - t0) / 0.42), e = out3(u), settle = clamp01((t - t0 - 0.42) / 0.24);
    return {on: true, o: Math.min(1, u * 2.5), s: 1 + 0.2 * (1 - e) - 0.012 * Math.sin(Math.PI * settle), lift: 1.4 * (1 - e), dx: 0, dy: -40 * (1 - e), r: 0};
  }
  if (b.entrance === 'slide') {
    const u = clamp01((t - t0) / 0.4), e = out3(u);
    return {on: true, o: Math.min(1, u * 3), s: 1, lift: 0.5 * (1 - e), dx: ux * 260 * (1 - e), dy: uy * 260 * (1 - e), r: (ux >= 0 ? 4 : -4) * (1 - e)};
  }
  if (b.entrance === 'toss') {
    const u = clamp01((t - t0) / 0.38), e = backOut(u), sg = ux >= 0 ? 1 : -1;
    return {on: true, o: Math.min(1, u * 3), s: 1 + 0.06 * (1 - out3(u)), lift: 1 - out3(u), dx: sg * 110 * (1 - e), dy: -70 * (1 - e), r: sg * 9 * (1 - e)};
  }
  return slap(t, t0);
};
const moveOf = (s) => `translate(${s.dx.toFixed(1)}px, ${s.dy.toFixed(1)}px)`;

// the slow living drift of a landed piece: tilt within ±amp degrees and a few px of travel, periods 6-9 s
export const drift = (seed, t, amp = 1) => {
  const r = seeded(Math.round(seed || 1) * 7919 + 13);
  const p1 = 6 + 3 * r(), p2 = 6 + 3 * r(), p3 = 6 + 3 * r(), a = r() * 6.28, b2 = r() * 6.28, c = r() * 6.28;
  const k = (2 * Math.PI) * t;
  return {r: amp * Math.sin(k / p1 + a), dx: 3 * amp * Math.sin(k / p2 + b2), dy: 2.5 * amp * Math.sin(k / p3 + c)};
};
const idOf = (b, tag) => `${tag}-${String(b.id || 'x').replace(/[^A-Za-z0-9_-]/g, '_')}`;
const seedOf = (b) => b.seed ?? (String(b.id || 'x').split('').reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % 97);

// faint paper fibre over a sheet (multiply, so it darkens a little and never lightens)
const PaperGrain = ({id, seed = 1, opacity = 0.28, freq = 0.9}) => (
  <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'multiply', opacity, pointerEvents: 'none'}}>
    <filter id={id}><feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={3} seed={seed} stitchTiles="stitch" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.52  0 0 0 0 0.38  0 0 0 -1.4 1.1" /></filter>
    <rect width="100%" height="100%" filter={`url(#${id})`} />
  </svg>
);
// the lamp from above: paper lighter at the top, a shade darker at the bottom
const LAMP = 'linear-gradient(180deg, rgba(255,226,170,.10) 0%, rgba(255,226,170,0) 38%, rgba(40,26,10,.16) 100%)';

// a tape whose wrapper is positioned; `anchor` right puts its right edge at `right`
const TapeAt = ({style, ...p}) => <div style={{position: 'absolute', zIndex: 4, ...style}}><Tape {...p} /></div>;

// the red rubber stamp: a 6 px rule box with a 2 px rule 5 px outside it, mono bold caps (tracking 0.12 em), ink
// broken by a noise mask. It springs from 2.2x to 1x (stiffness 420, damping 14, mass 0.5: it overshoots and settles),
// its ink reaching 0.92 in the first 40 % of the slam, turned -9 degrees. On paper it prints with multiply.
export const STAMP_SPRING = {stiffness: 420, damping: 14, mass: 0.5};
export const STAMP_IMPACT = 0.08;   // the spring first reaches full size this long after the slam starts
export const Stamp = ({id, text, t, t0, fs, seed, onPaper = true, rot = -9, color = C.stamp}) => {
  const sd = t - t0;
  if (sd < 0) return null;
  const T = String(text).toUpperCase();
  const tw = T.length * fs * 0.6 * 1.12, padX = fs * 0.62, padY = fs * 0.42;
  const lw1 = Math.max(3, fs * 0.094), lw2 = Math.max(1.5, fs * 0.031), g = Math.max(3, fs * 0.078);
  const w = tw + 2 * padX, h = fs + 2 * padY;
  const sc = 2.2 - 1.2 * spring(sd, STAMP_SPRING);
  const o = 0.92 * Math.min(1, sd / 0.14);
  return (
    <svg width={w} height={h} viewBox={`${-g - lw2} ${-g - lw2} ${w + 2 * (g + lw2)} ${h + 2 * (g + lw2)}`} style={{position: 'absolute', left: -w / 2 - g - lw2, top: -h / 2 - g - lw2,
      width: w + 2 * (g + lw2), height: h + 2 * (g + lw2), overflow: 'visible', opacity: o, transform: `rotate(${rot}deg) scale(${sc.toFixed(3)})`, mixBlendMode: onPaper ? 'multiply' : 'normal'}}>
      <defs>
        <filter id={id} x="-15%" y="-25%" width="130%" height="150%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed={seed} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.2 0 0 0 2.95" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>
        <rect x={lw1 / 2} y={lw1 / 2} width={w - lw1} height={h - lw1} fill="none" stroke={color} strokeWidth={lw1} />
        <rect x={-g} y={-g} width={w + 2 * g} height={h + 2 * g} fill="none" stroke={color} strokeWidth={lw2} />
        <text x={w / 2} y={h / 2 + fs * 0.36} textAnchor="middle" fontFamily={mono} fontWeight="700" fontSize={fs} fill={color} letterSpacing={`${0.12 * fs}px`} textLength={tw} lengthAdjust="spacingAndGlyphs">{T}</text>
      </g>
    </svg>
  );
};

// a photo as a sepia print in a cream border under the lamp, pinned at the top; tapes, pen ring and stamp on it
export const Print = ({b, t}) => {
  const s = enter(b, t);
  if (!s.on) return null;
  const imp = b.tIn + impactOf(b);
  const cw = b.clip.w, chh = b.clip.h, pw = b.photo.w, ph = b.photo.h;
  const ox = (cw - pw) / 2 || CLIP_PAD, oy = (chh - ph) / 2 || CLIP_PAD;
  const cx = (b.w - cw) / 2;
  const seed = seedOf(b);
  const dr = drift(seed, t, 1);
  // label times (resolve sets them on the words; fall back to just after the impact)
  const labelT = b.labelT ?? imp + 0.1;
  const subT = b.subT ?? labelT + typeDur(b.title || '') + 0.15;
  const keyT = b.keyT ?? (b.sub ? subT + typeDur(b.sub) : labelT + typeDur(b.title || '')) + 0.3;
  const stampT = b.stampT ?? imp + 0.7;
  // the stamp's slam jolts the print 3 px
  const jd = b.stamp ? t - stampT - 0.08 : -1;
  const jolt = jd >= 0 && jd < 0.22 ? 3 * Math.cos((jd / 0.22) * Math.PI * 2.5) * (1 - jd / 0.22) : 0;
  // the pen ring: draws over 0.45 s, then the ink line jitters a little (steps of 0.1 s)
  const ru = b.ring ? clamp01((t - b.ring.t) / 0.45) : 0;
  const q = Math.floor(t * 10);
  const jx = ru >= 1 ? 0.9 * Math.sin(q * 1.7 + seed) : 0, jy = ru >= 1 ? 0.9 * Math.cos(q * 2.3 + seed) : 0;
  const pinU = clamp01((t - imp + 0.05) / 0.15);
  const pinSize = Math.max(22, Math.min(30, pw / 34));
  // a close-up inside the photo: it zooms to s around (x, y) over 0.8 s (the pen marks zoom with it)
  const zu = b.zoom ? inOutC(clamp01((t - b.zoom.t) / 0.8)) : 0;
  const zs = 1 + ((b.zoom && b.zoom.s) || 1.8) * zu - zu;
  const zT = b.zoom ? `scale(${zs.toFixed(4)})` : undefined, zO = b.zoom ? `${(b.zoom.x ?? 0.5) * 100}% ${(b.zoom.y ?? 0.5) * 100}%` : undefined;
  // the pen on the photo: strike (0.3 s), trace round a region (0.6 s, 7 px), a free path
  const pens = [];
  if (b.strike) { const k = b.strike; pens.push({d: penLine((k.x0 ?? 0.08) * pw, (k.y0 ?? 0.5) * ph, (k.x1 ?? 0.92) * pw, (k.y1 ?? (k.y0 ?? 0.5) - 0.04) * ph, seed), u: clamp01((t - k.t) / 0.3), w: Math.max(7, pw / 80)}); }
  if (b.trace) { const k = b.trace; pens.push({d: penBox((k.x ?? 0.03) * pw, (k.y ?? 0.03) * ph, (k.w ?? 0.94) * pw, (k.h ?? 0.94) * ph, seed), u: clamp01((t - k.t) / 0.6), w: 7}); }
  if (b.pen) { const k = b.pen; pens.push({d: k.points.map((q, i) => `${i ? 'L' : 'M'}${(q[0] * pw).toFixed(1)} ${(q[1] * ph).toFixed(1)}`).join(''), u: clamp01((t - k.t) / (k.dur || 0.6)), w: 5}); }
  const th = tapeH(26), sh2 = tapeH(20);
  // the stamp sits low on the picture, away from a ringed detail
  const stampFs = Math.max(34, Math.min(64, pw / 13));
  const ringRight = b.ring && b.ring.x > 0.5 && b.ring.y > 0.45;
  const scx = ox + pw * (ringRight ? 0.3 : 0.7), scy = oy + ph * 0.8;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h}}>
      <div style={{position: 'absolute', left: cx, top: 0, width: cw, height: chh, opacity: s.o,
        transform: `${moveOf(s)} translate(${dr.dx.toFixed(2)}px, ${(dr.dy + jolt).toFixed(2)}px) rotate(${(b.rot || 0) + s.r + dr.r}deg) scale(${s.s})`, filter: shadow(s.lift)}}>
        {/* cream border, lit from above */}
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${C.borderTop} 0%, ${C.border} 45%, ${C.borderBottom} 100%)`,
          boxShadow: 'inset 0 0 0 1px rgba(90,70,40,.25), inset 0 -10px 18px rgba(60,40,15,.12)'}}>
          <PaperGrain id={idOf(b, 'pg')} seed={seed} opacity={0.3} />
        </div>
        <div style={{position: 'absolute', left: ox, top: oy, width: pw, height: ph, overflow: b.zoom ? 'hidden' : 'visible', boxShadow: 'inset 0 0 0 1px rgba(40,28,12,.35)'}}>
          <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, transform: zT, transformOrigin: zO}}>
              <Img src={staticFile(`pictures/${b.img}`)} style={{width: pw, height: ph, objectFit: 'cover', objectPosition: b.pos || '50% 50%', filter: tone(b), display: 'block'}} />
            </div>
            <div style={{position: 'absolute', inset: 0, background: LAMP}} />
            <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${Math.round(pw / 9)}px rgba(40,24,8,.35)`}} />
          </div>
          {ru > 0 || pens.some((q) => q.u > 0) ? <svg viewBox={`0 0 ${pw} ${ph}`} style={{position: 'absolute', left: 0, top: 0, width: pw, height: ph, overflow: 'visible', transform: zT, transformOrigin: zO}}>
            <g transform={`translate(${jx.toFixed(2)} ${jy.toFixed(2)})`}>
              {ru > 0 ? <RedPen d={ringPath(b.ring.x * pw, b.ring.y * ph, b.ring.r * pw, b.ring.r * pw * 0.85, seed)} u={ru} width={Math.max(6, pw / 110)} ease={out3} /> : null}
              {pens.map((q, i) => <RedPen key={i} d={q.d} u={q.u} width={q.w} />)}
            </g>
          </svg> : null}
        </div>
        {b.stamp ? <div style={{position: 'absolute', left: scx, top: scy, width: 0, height: 0}}>
          <Stamp id={idOf(b, 'st')} text={b.stamp} t={t} t0={stampT} fs={stampFs} seed={seed + 3} />
        </div> : null}
        {/* the pin sits at local (b.w/2, 10): the chapter's red strings meet it there */}
        <div style={{position: 'absolute', left: cw / 2 - pinSize * 0.8, top: 10 - pinSize * 0.8, zIndex: 5}}><Pin size={pinSize} u={pinU} /></div>
        {b.title ? <TapeAt style={{left: -14, top: -0.55 * th}} text={b.title} t={t} t0={labelT} size={26} rot={-2} cps={b.titleCps} roll={b.titleRoll} /> : null}
        {b.sub ? <TapeAt style={{left: -6, top: 0.45 * th + 6}} text={b.sub} t={t} t0={subT} size={20} rot={-1} cps={b.subCps} roll={b.subRoll} /> : null}
        {b.key ? <TapeAt style={{right: -18, bottom: -0.5 * tapeH(24)}} text={b.key} t={t} t0={keyT} size={24} rot={1.5} red cps={b.keyCps} /> : null}
      </div>
    </div>
  );
};

// a paper piece that lands and then drifts (plate, quote)
const Paper = ({b, t, rot = 0, amp = 0.7, children}) => {
  const s = enter(b, t);
  if (!s.on) return null;
  const dr = drift(seedOf(b), t, amp);
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, opacity: s.o,
      transform: `${moveOf(s)} translate(${dr.dx.toFixed(2)}px, ${dr.dy.toFixed(2)}px) rotate(${rot + s.r + dr.r}deg) scale(${s.s})`, filter: shadow(s.lift)}}>
      {children}
    </div>
  );
};

// typed text with an underscore cursor, at a given speed (chars per second)
const typedAt = (str, t, t0, cps) => {
  if (t < t0) return {txt: '', cur: false, n: 0};
  const n = Math.min(str.length, Math.floor((t - t0) * cps) + 1);
  const tEnd = t0 + str.length / cps;
  return {txt: str.slice(0, n), n, cur: t < tEnd + CURSOR_HOLD && (t < tEnd || Math.floor((t - t0) * 5) % 2 === 0)};
};
// a mono font size that keeps `s` inside width `w`
const fitMono = (s, size, w) => Math.min(size, w / Math.max(1, String(s).length * 0.6));

// a name card: an index card with faint rules and a red top rule; the name typed in bold, the line under it after
export const Plate = ({b, t}) => {
  const imp = b.tIn + impactOf(b);
  const title = String(b.title || '').toUpperCase();
  const tT = b.labelT ?? imp + 0.1;
  const sT = b.subT ?? tT + title.length / (b.titleCps || TYPE_CPS) + 0.15;
  const kT = b.keyT ?? (b.sub ? sT + typeDur(b.sub, b.subCps) : tT + typeDur(title, b.titleCps)) + 0.3;
  const padX = 36, inner = b.w - 2 * padX;
  const ts = fitMono(title, 34, inner), ss = fitMono(b.sub || '', 24, inner);
  const ruleY = Math.round(b.h * 0.42);
  const a = typed(title, t, tT, b.titleCps), c = typed(b.sub || '', t, sT, b.subCps);
  const lineGap = 34;
  return (
    <Paper b={b} t={t} rot={b.rot || 0}>
      <div style={{position: 'absolute', inset: 0, background: C.card, overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgba(90,70,40,.22), inset 0 0 26px rgba(120,90,50,.22)',
        backgroundImage: `repeating-linear-gradient(180deg, transparent 0, transparent ${lineGap - 2}px, ${C.cardLine} ${lineGap - 2}px, ${C.cardLine} ${lineGap}px)`,
        backgroundPosition: `0 ${ruleY + 4}px`, backgroundSize: `100% ${b.h - ruleY}px`, backgroundRepeat: 'no-repeat'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: ruleY, background: C.card}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: ruleY, height: 3, background: C.red, opacity: 0.85}} />
        <div style={{position: 'absolute', inset: 0, background: LAMP}} />
        <PaperGrain id={idOf(b, 'pl')} seed={seedOf(b)} opacity={0.32} />
        <div style={{position: 'absolute', left: padX, bottom: b.h - ruleY + 12, fontFamily: mono, fontWeight: 700, fontSize: ts, color: C.ink, whiteSpace: 'nowrap', lineHeight: 1}}>
          {a.txt}{a.cur ? '_' : ''}
        </div>
        {b.sub ? <div style={{position: 'absolute', left: padX, top: ruleY + 4 + lineGap - ss * 1.05, fontFamily: mono, fontSize: ss, color: C.ink, opacity: 0.85, whiteSpace: 'nowrap', lineHeight: 1}}>
          {c.txt}{c.cur ? '_' : ''}
        </div> : null}
      </div>
      {/* the pin sits at local (b.w/2, 10): the chapter's red strings meet it there */}
      <div style={{position: 'absolute', left: b.w / 2 - 22 * 0.8, top: 10 - 22 * 0.8, zIndex: 5}}><Pin size={22} u={clamp01((t - imp + 0.05) / 0.15)} /></div>
      {b.key ? <TapeAt style={{right: -18, bottom: -0.5 * tapeH(24)}} text={b.key} t={t} t0={kT} size={24} rot={1.5} red cps={b.keyCps} /> : null}
    </Paper>
  );
};

// days of the month roll up fast and settle on the value; `f` is the fractional position of the roll
const Roll = ({f, size, lh, fmt = (v) => v, style}) => {
  const cur = Math.floor(f + 1e-6), frac = f - cur;
  return (
    <div style={{position: 'relative', height: lh, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%)', ...style}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: -frac * lh, height: lh, lineHeight: `${lh}px`, textAlign: 'center'}}>{fmt(cur)}</div>
      {frac > 0.001 ? <div style={{position: 'absolute', left: 0, right: 0, top: (1 - frac) * lh, height: lh, lineHeight: `${lh}px`, textAlign: 'center'}}>{fmt(cur + 1)}</div> : null}
    </div>
  );
};

// a date: a tear-off calendar leaf (day, month, year), a leaf with the month (month, year) or a big rolling year
export const DateCard = ({b, t}) => {
  const u = lit(t, b.tIn, 0.3);
  if (u <= 0) return null;
  const s = enter(b, t);
  const d = b.date || {};
  const kh = b.kicker ? tapeH(22) + 14 : 0;
  const dr = drift(seedOf(b) + 5, t, 0.8);
  const wrap = {position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, opacity: u,
    transform: `translate(${(0.5 * s.dx + dr.dx).toFixed(1)}px, ${(0.5 * s.dy + dr.dy).toFixed(1)}px) rotate(${0.5 * s.r}deg) scale(${s.s})`};
  const kicker = b.kicker ? <TapeAt style={{left: 0, top: 0}} text={b.kicker} t={t} t0={b.tIn} size={22} rot={-1.5} cps={b.kickerCps} /> : null;
  const H = b.h - kh;
  const rollT = (t - b.tIn) / 0.9;

  if (b.hero) return <HeroDate b={b} t={t} kicker={kicker} kh={kh} dr={dr} />;
  if (d.month) {
    // the calendar leaf
    const W = Math.min(b.w, Math.round(H * 0.86)), lx = (b.w - W) / 2, hb = Math.round(H * 0.24), curl = Math.round(W * 0.17);
    const head = d.day ? `${d.month} ${d.year ?? ''}`.trim() : String(d.year ?? '');
    const headSize = Math.min(H * 0.085, (W - 30) / Math.max(1, head.length * 0.76));
    let body;
    if (d.day) {
      const start = Math.max(1, d.day - 17);
      const f = start + (d.day - start) * out3(clamp01(rollT));
      body = <Roll f={f} size={H * 0.5} lh={Math.round(H * 0.56)} style={{fontFamily: serif, fontWeight: 700, fontSize: H * 0.5, color: C.ink}} />;
    } else {
      const ms = Math.min(H * 0.3, (W - 40) / Math.max(1, d.month.length * 0.58));
      const mu = out3(clamp01((t - b.tIn - 0.1) / 0.4));
      body = <div style={{fontFamily: serif, fontWeight: 700, fontSize: ms, color: C.ink, textAlign: 'center', lineHeight: 1, opacity: mu, transform: `translateY(${(1 - mu) * 18}px)`}}>{d.month}</div>;
    }
    return (
      <div style={wrap}>
        {kicker}
        <div style={{position: 'absolute', left: lx, top: kh, width: W, height: H, transform: `rotate(${(b.rot || 0) + dr.r}deg)`, filter: shadow(s.lift || 0)}}>
          <div style={{position: 'absolute', inset: 0, background: C.card, overflow: 'hidden', clipPath: `polygon(0 0, 100% 0, 100% ${H - curl}px, ${W - curl}px 100%, 0 100%)`,
            boxShadow: 'inset 0 0 22px rgba(120,90,50,.25)'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: hb, background: C.tapeRed, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: type, fontSize: headSize, letterSpacing: '0.14em', color: C.tapeText, whiteSpace: 'nowrap'}}>{head.toUpperCase()}</div>
            {/* perforation under the band */}
            <div style={{position: 'absolute', left: 8, right: 8, top: hb + 6, height: 0, borderTop: '3px dotted rgba(70,50,25,.35)'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: hb + (H - hb) * 0.5 - H * 0.28, display: 'flex', justifyContent: 'center', alignItems: 'center', height: H * 0.56}}>
              <div style={{width: '100%'}}>{body}</div>
            </div>
            <div style={{position: 'absolute', inset: 0, background: LAMP}} />
            <PaperGrain id={idOf(b, 'dl')} seed={seedOf(b)} opacity={0.3} />
            {/* the curl's shadow on the page */}
            <div style={{position: 'absolute', right: 0, bottom: 0, width: curl * 1.6, height: curl * 1.6, background: 'linear-gradient(135deg, rgba(0,0,0,0) 55%, rgba(50,30,10,.28) 100%)'}} />
          </div>
          {/* the curled corner, turned up */}
          <div style={{position: 'absolute', left: W - curl, top: H - curl, width: curl, height: curl, clipPath: 'polygon(0 0, 100% 0, 0 100%)',
            background: `linear-gradient(135deg, ${C.paperDark} 0%, ${C.card} 55%, ${C.borderBottom} 100%)`, filter: 'drop-shadow(-2px -2px 3px rgba(0,0,0,.3))'}} />
          <div style={{position: 'absolute', left: W / 2 - 22 * 0.8, top: -10, zIndex: 5}}><Pin size={22} u={clamp01((t - b.tIn - impactOf(b) + 0.05) / 0.15)} /></div>
        </div>
      </div>
    );
  }

  return null;
};

// the hero date card on the bare desk: the day and month typed (34 px, 14 letters a second) over a huge serif year
// (190 px) that fades up in 0.17 s and rolls up through the years in 0.8 s (out-quad); on its landing it bumps
// 1.08 -> 1, the red full stop fades in (0.12 s), two hairlines grow out 260 px each (0.45 s, 0.55 alpha) and the frame
// takes a stamp thump. The year's shadow is 6 px down, 30 px soft.
export const HERO = {year: 190, day: 34, dayCps: 14, fade: 0.17, roll: 0.8, rule: 260, ruleDur: 0.45, stopFade: 0.12};
const outQuad = (u) => 1 - (1 - u) * (1 - u);
const HeroDate = ({b, t, kicker, kh, dr}) => {
  const d = b.date || {};
  const Y = +d.year || +String(b.text).replace(/\D/g, '') || 0;
  const from = b.from != null ? +b.from : Math.max(0, Y - 24);
  const land = b.landT ?? b.tIn + HERO.roll;
  const ru = clamp01((t - (land - HERO.roll)) / HERO.roll);
  const val = Math.round(from + (Y - from) * outQuad(ru));
  const fo = clamp01((t - (land - HERO.roll)) / HERO.fade);
  const fs = HERO.year, lh = Math.round(fs * 1.04);
  const dayTxt = [d.day, d.month].filter(Boolean).join(' ').toUpperCase();
  const dt = dayTxt ? typed(dayTxt, t, b.tIn, HERO.dayCps) : null;
  const dayH = dayTxt ? 58 : 0;
  const rl = out3(clamp01((t - land) / HERO.ruleDur));
  const stop = clamp01((t - land) / HERO.stopFade);
  const bs = bump(t, land);
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, opacity: Math.max(fo, dt && dt.txt ? 1 : 0),
      transform: `translate(${dr.dx.toFixed(1)}px, ${dr.dy.toFixed(1)}px) rotate(${(dr.r * 0.4).toFixed(3)}deg)`}}>
      {kicker}
      {dayTxt ? <div style={{position: 'absolute', left: 0, right: 0, top: kh, height: dayH, textAlign: 'center', fontFamily: mono, fontWeight: 700, fontSize: HERO.day,
        letterSpacing: '0.18em', color: C.tapeText, opacity: 0.9, whiteSpace: 'pre', textShadow: '0 3px 10px rgba(0,0,0,.6)'}}>{dt.txt}{dt.cur ? '_' : ''}</div> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: kh + dayH, height: lh, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: HERO.rule, height: 2, background: C.tapeText, opacity: 0.55, transform: `scaleX(${rl})`, transformOrigin: '100% 50%', marginRight: 30}} />
        <div style={{fontFamily: serif, fontWeight: 700, fontSize: fs, lineHeight: `${lh}px`, color: C.card, opacity: fo, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums lining-nums',
          textShadow: '0 6px 30px rgba(0,0,0,.7)', transform: `scale(${bs.toFixed(4)})`}}>
          {val}<span style={{color: C.red, opacity: stop}}>.</span>
        </div>
        <div style={{width: HERO.rule, height: 2, background: C.tapeText, opacity: 0.55, transform: `scaleX(${rl})`, transformOrigin: '0 50%', marginLeft: 30}} />
      </div>
    </div>
  );
};

// a typed letter on aged paper; lines type one after another, the source after them; `mark` gets a red pen underline
export const Quote = ({b, t}) => {
  const imp = b.tIn + impactOf(b);
  const size = b.size || 30, lh = Math.round(size * 1.5), padX = 60, top = 52;
  const lines = b.lines || [];
  const cps = 2 * TYPE_CPS, t0 = b.labelT ?? imp + 0.1;
  const joined = lines.join('\n');
  const n = t < t0 ? 0 : Math.min(joined.length, Math.floor((t - t0) * cps) + 1);
  const tEnd = t0 + joined.length / cps;
  const by = b.by ? `— ${b.by}` : '';
  const byT = tEnd + 0.15, bs = fitMono(by, 22, b.w - 2 * padX);
  const byTy = typedAt(by, t, byT, cps);
  const curOn = (tE) => t < tE + CURSOR_HOLD && (t < tE || Math.floor(t * 5) % 2 === 0);
  // the marked words: a char range in the joined lines
  let mk = null;
  if (b.mark) {
    const i = joined.toLowerCase().replace(/\n/g, ' ').indexOf(String(b.mark).toLowerCase());
    if (i >= 0) mk = [i, i + String(b.mark).length];
  }
  const mu = mk ? clamp01((t - (b.markT ?? tEnd + 0.3)) / 0.35) : 0;
  // struck words: the pen crosses them out in 0.3 s
  let sk = null;
  if (b.strike) {
    const i = joined.toLowerCase().replace(/\n/g, ' ').indexOf(String(b.strike).toLowerCase());
    if (i >= 0) sk = [i, i + String(b.strike).length];
  }
  const su = sk ? clamp01((t - (b.strikeT ?? tEnd + 0.3)) / 0.3) : 0;
  const cwid = size * 0.6;
  let off = 0;
  const seed = seedOf(b);
  return (
    <Paper b={b} t={t} rot={b.rot || 0} amp={0.6}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: `radial-gradient(ellipse at 50% 42%, ${C.card} 52%, ${C.paperDark} 100%)`,
        boxShadow: 'inset 0 0 0 1px rgba(90,70,40,.25), inset 0 0 40px rgba(90,60,25,.35)'}}>
        <div style={{position: 'absolute', inset: 0, background: LAMP}} />
        <PaperGrain id={idOf(b, 'qg')} seed={seed} opacity={0.38} freq={0.7} />
        <div style={{position: 'absolute', left: padX, right: padX, top}}>
          {lines.map((l, i) => {
            const s0 = off;
            off += l.length + 1;
            const shown = Math.max(0, Math.min(l.length, n - s0));
            const isCur = n < joined.length ? n >= s0 && n <= s0 + l.length : i === lines.length - 1;
            let pen = null;
            if (mk && mu > 0 && mk[0] < s0 + l.length && mk[1] > s0) {
              const a = Math.max(mk[0], s0) - s0, z = Math.min(mk[1], s0 + l.length) - s0;
              const x0 = a * cwid - 4, x1 = z * cwid + 4, y = size * 1.12, wv = (x1 - x0);
              const d = `M${x0} ${y + 2} C${x0 + wv * 0.3} ${y - 3} ${x0 + wv * 0.62} ${y + 5} ${x1} ${y - 1}`;
              pen = <svg style={{position: 'absolute', left: 0, top: 0, width: '100%', height: lh + 10, overflow: 'visible'}}>
                <path d={d} fill="none" stroke={C.red} strokeWidth={Math.max(4, size * 0.16)} strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - out3(mu)} opacity="0.92" />
              </svg>;
            }
            let strike = null;
            if (sk && su > 0 && sk[0] < s0 + l.length && sk[1] > s0) {
              const a = Math.max(sk[0], s0) - s0, z = Math.min(sk[1], s0 + l.length) - s0;
              strike = <svg style={{position: 'absolute', left: 0, top: 0, width: '100%', height: lh, overflow: 'visible'}}>
                <RedPen d={penLine(a * cwid - 6, lh * 0.55, z * cwid + 6, lh * 0.5, seed + i)} u={su} width={Math.max(4, size * 0.16)} />
              </svg>;
            }
            return (
              <div key={i} style={{position: 'relative', height: lh, fontFamily: mono, fontSize: size, lineHeight: `${lh}px`, color: C.ink, whiteSpace: 'pre'}}>
                {l.slice(0, shown)}{isCur && curOn(tEnd) && shown <= l.length ? '_' : ''}{pen}{strike}
              </div>
            );
          })}
          {by ? <div style={{fontFamily: mono, fontSize: bs, fontVariant: 'small-caps', letterSpacing: '0.04em', color: C.ink, opacity: 0.8, marginTop: 14, whiteSpace: 'nowrap'}}>
            {byTy.txt}{byTy.cur ? '_' : ''}
          </div> : null}
        </div>
      </div>
      <div style={{position: 'absolute', left: b.w / 2 - 22 * 0.8, top: -8, zIndex: 5}}><Pin size={22} u={clamp01((t - imp + 0.05) / 0.15)} /></div>
    </Paper>
  );
};

const fmt = (v) => Math.round(v).toLocaleString('en-GB');
// a big serif number that rolls to its value, a red full stop after it, its label a red tape when the roll ends
export const Counter = ({b, t}) => {
  const u = lit(t, b.tIn, 0.3);
  if (u <= 0) return null;
  // the roll starts as the counter appears (never a held 0) and lands 1.4 s later with a 1.08 -> 1 bump
  const t0 = b.tIn, land = t0 + 1.4;
  const c = out3(clamp01((t - t0) / 1.4));
  const s = enter(b, t);
  const dr = drift(seedOf(b) + 9, t, 0.7);
  const v = (b.from || 0) + (b.value - (b.from || 0)) * c;
  const str = (b.prefix || '') + fmt(t > t0 && b.value >= 1 ? Math.max(1, v) : v) + (b.suffix || '');
  const full = (b.prefix || '') + fmt(b.value) + (b.suffix || '') + '.';
  const fs = Math.min(b.size || 160, (b.w - 20) / Math.max(1, full.length * 0.58));
  const labelT = b.labelT ?? land;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, opacity: u,
      transform: `translate(${(0.5 * s.dx + dr.dx).toFixed(1)}px, ${(0.5 * s.dy + dr.dy).toFixed(1)}px) rotate(${0.5 * s.r + dr.r * 0.6}deg) scale(${s.s})`}}>
      <div style={{fontFamily: serif, fontWeight: 700, fontSize: fs, lineHeight: 1.05, color: C.card, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums lining-nums',
        textShadow: '0 4px 14px rgba(0,0,0,.6)', transform: `scale(${bump(t, land).toFixed(4)})`, transformOrigin: '0 60%'}}>
        {str}<span style={{color: C.red}}>.</span>
      </div>
      {b.label ? <div style={{position: 'relative', marginTop: 16}}><Tape text={b.label} t={t} t0={labelT} size={24} rot={-1} red cps={b.labelCps} /></div> : null}
    </div>
  );
};

// one line of joined tape segments (black, the key word red) typing left to right from t0
const TapeLine = ({segs, t, t0, size, cps = TYPE_CPS}) => {
  if (t < t0 - 0.12) return null;
  const all = segs.map((g) => g.text).join('');
  const n = t < t0 ? 0 : Math.min(all.length, Math.floor((t - t0) * cps) + 1);
  const tEnd = t0 + all.length / cps;
  const cur = t < tEnd + CURSOR_HOLD && (t < tEnd || Math.floor((t - t0) * 5) % 2 === 0);
  const pop = out3((t - t0 + 0.12) / 0.12);
  let off = 0;
  const last = segs.length - 1;
  return (
    <div style={{display: 'inline-flex', transform: `scaleX(${0.6 + 0.4 * pop})`, transformOrigin: '0 50%', opacity: pop, boxShadow: '0 3px 6px rgba(0,0,0,.45)'}}>
      {segs.map((g, i) => {
        const s0 = off;
        off += g.text.length;
        const shown = Math.max(0, Math.min(g.text.length, n - s0));
        // a segment's tape lays down when the typing reaches it; the first is there with the pop
        const on = i === 0 || n > s0;
        const here = cur && ((n < all.length && n > s0 && n <= s0 + g.text.length) || (n >= all.length && i === last));
        const padL = i === 0 ? size * 0.5 : size * 0.18, padR = i === last ? size * 0.5 : size * 0.18;
        return (
          <div key={i} style={{position: 'relative', background: g.red ? C.tapeRed : C.tapeBlack, color: C.tapeText, fontFamily: type, fontSize: size, letterSpacing: '0.14em', lineHeight: 1,
            padding: `${size * 0.32}px ${padR}px ${size * 0.26}px ${padL}px`, whiteSpace: 'pre', opacity: on ? 1 : 0}}>
            <span style={{visibility: 'hidden'}}>{g.text}{i === last ? '_' : ''}</span>
            <span style={{position: 'absolute', left: padL, top: size * 0.32}}>{g.text.slice(0, shown)}{here ? '_' : ''}</span>
          </div>
        );
      })}
    </div>
  );
};

// the beat's board label: a small typed line above, one tape line with the key word on red tape.
// When the next beat's label comes, this one lifts away (0.2 s) and the new one types in.
export const Headline = ({b, t}) => {
  if (t < b.tIn - 0.12 || (b.tOut != null && t >= b.tOut)) return null;
  const x = b.tOut != null ? clamp01((t - (b.tOut - 0.2)) / 0.2) : 0;
  const size = Math.min(b.size || 30, 48);
  const txt = String(b.text).toUpperCase(), hi = String(b.hi || '').toUpperCase().trim();
  // split into black / red / black segments around the first whole-word match of hi
  let segs = [{text: txt, red: false}];
  if (hi) {
    const words = txt.split(/(\s+)/);
    const key = (w) => w.replace(/[^A-Z0-9'’]/g, '');
    const wi = words.findIndex((w) => w.trim() && key(w) === key(hi));
    if (wi >= 0) {
      const before = words.slice(0, wi).join(''), after = words.slice(wi + 1).join('');
      segs = [before && {text: before.replace(/\s+$/, '') + ' ', red: false}, {text: words[wi], red: true}, after && {text: ' ' + after.replace(/^\s+/, ''), red: false}].filter(Boolean);
    }
  }
  const dr = drift((b.seed ?? 3) + 17, t, 0.35);
  const kick = b.kicker ? typedAt(String(b.kicker), t, b.tIn, 2 * TYPE_CPS) : null;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, opacity: 1 - x,
      transform: `translate(${dr.dx.toFixed(2)}px, ${(dr.dy * 0.6 - x * 10).toFixed(2)}px) rotate(${(dr.r - 0.6).toFixed(3)}deg)`}}>
      {b.kicker ? <div style={{height: 34, fontFamily: mono, fontSize: 22, color: C.tapeText, opacity: 0.7, whiteSpace: 'nowrap', lineHeight: '26px'}}>{kick.txt}{kick.cur ? '_' : ''}</div> : null}
      <TapeLine segs={segs} t={t} t0={b.tIn} size={size} cps={b.cps} />
    </div>
  );
};

export const EXHIBIT = {print: Print, plate: Plate, date: DateCard, quote: Quote, counter: Counter, headline: Headline, map: MapSheet};
