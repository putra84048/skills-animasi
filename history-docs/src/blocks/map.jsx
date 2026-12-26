// Map station in the Case File look: an aged parchment sheet (burnt edge, ink coastline, faint graticule) pinned to
// the dark desk with a red pin. It slaps down like a print, the red dashed route draws itself with a red dot head and
// then its dashes march slowly; each place pops a red dot on its word, rings ripple out once and a soft ring keeps
// pulsing, and its name types on a small black tape (a tag on red tape; seas in italic serif ink). The title and sub
// type on tapes at the sheet's top-left.
//
// b: resolved block. b.x/y/w/h on the desk; b.chart from tools/mapcut.mjs cutMap(); b.title/b.sub (tapes);
// b.tIn (sheet lands); b.route.t0/t1 (route draws); b.places[i].t (place pops; none = with the sheet).
// Optional: b.sheet {w, h, x, y} from the layout; b.rot (sheet tilt, degrees); b.labelT / b.subT (title tapes).
//
// Named areas (b.chart.areas): every area has its own 2.2 px dark border; the subject area(s) a lighter fill; areas
// with a side get its tint; the aggressor is hatched (22 px, 45 deg, 5 px lines at 0.55, fading in to 60 %); a
// focused area (b.focus[i].t) gets a wash of its side colour to 42 % in 0.45 s, a 26 px glow blurred 14 px that
// pulses 0 -> 1 at 0.35 s and settles to 0.55 by 1.2 s, and a crisp 5 px outline at 95 %.
// Action icons (b.actions, chart.actions) come from mapfx.jsx. People (b.people[i]: img, title, t, stringT) are small
// sepia prints pinned beside the sheet, each with a red string to its place.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, serif, Tape, Pin, typeDur, out3, shadow, SEPIA, tone} from '../look/casefile.jsx';
import {MapActions, sideColor} from './mapfx.jsx';
import {tapeH} from '../engine/layout.js';
import {seeded} from '../engine/rand.js';

export const MAP_PAD = 22;                      // paper margin around the chart
export const MAP_COLORS = {paper: C.parchment, sea: C.parchSea, land: C.parchLand, coast: C.parchCoast, grid: C.parchGrid, route: C.red};
const M = MAP_COLORS;
const SUBJECT_FILL = '#e3d2a6';        // the subject area(s): lighter than the land
const AREA_LINE = 'rgba(52,36,18,.9)';  // area borders

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const inOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const backOut = (u) => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
// the same slap-down as the prints: drops from a little above the desk in 0.3 s, then a tiny settle
const slap = (t, t0) => {
  const u = clamp01((t - t0) / 0.3), settle = clamp01((t - t0 - 0.3) / 0.22);
  return {on: t >= t0, o: Math.min(1, u * 3), s: 1 + 0.07 * (1 - out3(u)) - 0.01 * Math.sin(Math.PI * settle), lift: 1 - u};
};

// the route up to share u of its length, plus the head point
function routeUpTo(pts, u) {
  if (pts.length < 2) return {d: '', head: pts[0] || null};
  const seg = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  let left = u * L, d = `M${pts[0][0]} ${pts[0][1]}`, headPt = pts[0];
  for (let i = 1; i < pts.length; i++) {
    if (left >= seg[i - 1]) { d += `L${pts[i][0]} ${pts[i][1]}`; left -= seg[i - 1]; headPt = pts[i]; continue; }
    const k = seg[i - 1] ? left / seg[i - 1] : 0;
    headPt = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    d += `L${headPt[0].toFixed(1)} ${headPt[1].toFixed(1)}`;
    break;
  }
  return {d, head: headPt};
}

// one place's marks on the chart (svg): red dot pops, three rings ripple out once, then a soft ring pulses every 1.5 s
const PlaceMark = ({p, at, t}) => {
  if (p.x == null || p.kind === 'sea') return null;
  const u = clamp01((t - at) / 0.35);
  if (u <= 0) return null;
  const tag = p.kind === 'tag', s = backOut(u), r0 = tag ? 9 : 7;
  const rings = [0, 1, 2].map((i) => {
    const d = (t - at - 0.08 - i * 0.18) / 0.9;
    if (d <= 0 || d >= 1) return null;
    return <circle key={i} cx={p.x} cy={p.y} r={r0 + 54 * out3(d)} fill="none" stroke={C.red} strokeWidth={1 + 3 * (1 - d)} opacity={0.85 * (1 - d)} />;
  });
  const pd = t - at - 0.9;
  const ph = pd >= 0 ? (pd % 1.5) / 1.5 : -1;
  return (
    <g>
      {rings}
      {ph >= 0 ? <circle cx={p.x} cy={p.y} r={r0 + 4 + 22 * out3(ph)} fill="none" stroke={C.red} strokeWidth={2.2} opacity={0.5 * (1 - ph)} /> : null}
      <circle cx={p.x + 1.5} cy={p.y + 2} r={r0 * s} fill="rgba(40,20,5,.35)" />
      <circle cx={p.x} cy={p.y} r={r0 * s} fill={C.red} stroke={C.string} strokeWidth="1.5" />
      <circle cx={p.x - r0 * 0.3} cy={p.y - r0 * 0.3} r={r0 * 0.32 * s} fill="rgba(255,215,200,.45)" />
    </g>
  );
};

// a sea name: italic serif ink that fades up on its word
const SeaName = ({p, at, t}) => {
  const L = p.label;
  if (!L) return null;
  const su = out3(clamp01((t - at) / 0.7));
  if (su <= 0) return null;
  const size = L.size * 0.8;
  return <text x={L.x} y={L.y + (1 - su) * 8} textAnchor="middle" fontFamily={serif} fontStyle="italic" fontSize={size} fill={M.coast} letterSpacing={L.track * 0.6}
    opacity={0.85 * su}>{p.name}</text>;
};

// a place's label tape (html, over the chart): placed on the label box the cutter chose, typing on after the dot
const PlaceTape = ({p, at, t, k}) => {
  const L = p.label;
  if (p.x == null || !L || p.kind === 'sea' || t < at) return null;
  const [bx, by, bw, bh] = L.box;
  const tag = p.kind === 'tag';
  const size = 22;
  let left, tx;
  if (L.anchor === 'end') { left = (bx + bw) * k; tx = '-100%'; }
  else if (L.anchor === 'middle') { left = (bx + bw / 2) * k; tx = '-50%'; }
  else { left = bx * k; tx = '0'; }
  return (
    <div style={{position: 'absolute', left, top: (by + bh / 2) * k, transform: `translate(${tx}, -50%)`, zIndex: 3}}>
      <Tape text={p.name} t={t} t0={at + 0.15} size={size} red={tag} rot={tag ? 1 : -1} />
    </div>
  );
};

// the named areas: fills, side tints, the aggressor's hatching, the focus wash / glow / outline, borders
const Areas = ({b, m, t, uid}) => {
  const tintT = b.tIn + 0.5;
  const focusT = (a) => (a.focus != null ? (b.focus && b.focus[a.focus] && b.focus[a.focus].t != null ? b.focus[a.focus].t : b.tIn + 0.8 + 0.4 * a.focus) : null);
  const sideOf = (a) => a.side || (a.focus != null && b.focus && b.focus[a.focus] && b.focus[a.focus].side) || null;
  const aggr = m.areas.map((a, i) => ({a, i})).filter(({a}) => sideOf(a) === 'aggressor');
  const focused = m.areas.map((a, i) => ({a, i, ft: focusT(a)})).filter(({ft}) => ft != null && t >= ft);
  return (
    <g>
      <defs>
        <pattern id={`${uid}-hatch`} patternUnits="userSpaceOnUse" width="22" height="22" patternTransform="rotate(45)">
          <rect x="0" y="0" width="5" height="22" fill="rgba(30,18,8,0.55)" />
        </pattern>
        <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14" /></filter>
        {aggr.map(({a, i}) => <clipPath key={i} id={`${uid}-ar${i}`}><path d={a.d} clipRule="evenodd" /></clipPath>)}
      </defs>
      {m.areas.map((a, i) => {
        const side = sideOf(a), ft = focusT(a);
        const tint = side ? (ft != null ? 0.18 * out3((t - tintT) / 0.45) + (0.42 - 0.18) * out3((t - ft) / 0.45) : 0.3 * out3((t - tintT) / 0.45)) : 0;
        return (
          <g key={i}>
            <path d={a.d} fill={a.subject ? SUBJECT_FILL : M.land} fillRule="evenodd" />
            {tint > 0 ? <path d={a.d} fill={sideColor(side)} fillOpacity={tint.toFixed(3)} fillRule="evenodd" /> : null}
          </g>
        );
      })}
      {aggr.map(({a, i}) => {
        const ft = focusT(a), h0 = ft != null ? ft : tintT + 0.2, ho = 0.6 * out3((t - h0) / 0.6);
        return ho > 0 ? <g key={'h' + i} clipPath={`url(#${uid}-ar${i})`} opacity={ho.toFixed(3)}><rect x="-40" y="-40" width={m.W + 80} height={m.H + 80} fill={`url(#${uid}-hatch)`} /></g> : null;
      })}
      {m.areas.map((a, i) => <path key={'b' + i} d={a.d} fill="none" stroke={AREA_LINE} strokeWidth="2.2" strokeLinejoin="round" />)}
      {focused.map(({a, i, ft}) => {
        const dt = t - ft, col = sideColor(sideOf(a) || 'defender');
        const glow = dt < 0.35 ? out3(dt / 0.35) : dt < 1.2 ? 1 - 0.45 * (0.5 - 0.5 * Math.cos(Math.PI * (dt - 0.35) / 0.85)) : 0.55 + 0.05 * Math.sin(2 * Math.PI * 0.6 * (dt - 1.2));
        return (
          <g key={'f' + i}>
            <path d={a.d} fill="none" stroke={col} strokeWidth="26" strokeLinejoin="round" opacity={glow.toFixed(3)} filter={`url(#${uid}-glow)`} />
            <path d={a.d} fill="none" stroke={col} strokeWidth="5" strokeLinejoin="round" opacity={(0.95 * out3(dt / 0.2)).toFixed(3)} />
          </g>
        );
      })}
    </g>
  );
};

// people pinned beside the sheet: small sepia prints in a column left and/or right of the sheet (by the side of the
// sheet their place is on, the same rule as layout.js), each slapping down on its word, then a red string from its
// pin to the place's dot (sag 60 px, drawn in 0.4 s out-cubic), swaying a little after
const PW = 220, PHOTO_H = 150, PH = 12 + PHOTO_H + 30;
const People = ({b, m, t, sheet}) => {
  const {x: sx0, y: sy0, w: sw, h: sh, k, P, rot, dX, dY, s} = sheet;
  // a chart point -> block coords, through the sheet's own transform (origin at its centre)
  const ox = sx0 + sw / 2, oy = sy0 + sh / 2, ca = Math.cos((rot * Math.PI) / 180), sa = Math.sin((rot * Math.PI) / 180);
  const onSheet = ([x, y]) => { const px = (P + x * k - sw / 2) * s, py = (P + y * k - sh / 2) * s; return [ox + dX + px * ca - py * sa, oy + dY + px * sa + py * ca]; };
  const rows = b.people.map((p, i) => ({p, i, xy: m.people[i] && m.people[i].xy})).filter((r) => r.xy);
  const slots = [];
  for (const left of [true, false]) {
    const col = rows.filter((r) => (r.xy[0] < m.W / 2) === left).sort((a, c) => a.xy[1] - c.xy[1]);
    let y = -Infinity;
    const ys = col.map((r) => { const want = sy0 + P + r.xy[1] * k - PH / 2; y = Math.max(want, y + PH + 38); return y; });
    const over = ys.length ? ys[ys.length - 1] + PH + 10 - b.h : 0;
    col.forEach((r, j) => slots.push({...r, x: left ? sx0 - PW - 36 : sx0 + sw + 36, y: Math.max(14, ys[j] - Math.max(0, over))}));
  }
  slots.sort((a, c) => a.i - c.i);
  const strings = [], pins = [];
  const prints = slots.map(({p, i, x, y, xy}) => {
    const t0 = (p.t ?? b.tIn + 1) - 0.3, sl = slap(t, t0);
    if (!sl.on) return null;
    const r0 = ((i * 37) % 7) - 3, sway = 0.6 * Math.sin((2 * Math.PI * t) / 5.2 + i * 1.3), rr = r0 + sway;
    const pin = (() => { const a = (rr * Math.PI) / 180, lx = 0, ly = 10 - PH / 2; return [x + PW / 2 + lx * Math.cos(a) - ly * Math.sin(a), y + PH / 2 + lx * Math.sin(a) + ly * Math.cos(a)]; })();
    pins.push(<div key={'pin' + i} style={{position: 'absolute', left: pin[0] - 22 * 0.8, top: pin[1] - 22 * 0.8, zIndex: 9}}><Pin size={22} u={clamp01((t - t0 - 0.25) / 0.15)} /></div>);
    const st = p.stringT ?? t0 + 0.65, su = out3((t - st) / 0.4);
    if (su > 0) {
      const dot = onSheet(xy), mx = (pin[0] + dot[0]) / 2, my = (pin[1] + dot[1]) / 2;
      const cxp = mx + 6 * Math.sin((2 * Math.PI * t) / 3.3 + i), cyp = my + 120 + 4 * Math.sin((2 * Math.PI * t) / 2.7 + i * 0.7);
      const L = Math.hypot(dot[0] - pin[0], dot[1] - pin[1]) * 1.15 + 120;
      const d = `M${pin[0].toFixed(1)} ${pin[1].toFixed(1)}Q${cxp.toFixed(1)} ${cyp.toFixed(1)} ${dot[0].toFixed(1)} ${dot[1].toFixed(1)}`;
      strings.push(
        <g key={'s' + i}>
          <path d={d} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="3" strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - su)} transform="translate(2 4)" />
          <path d={d} fill="none" stroke={C.string} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - su)} />
          {su >= 1 ? <circle cx={dot[0]} cy={dot[1]} r="4" fill={C.string} /> : null}
        </g>
      );
    }
    return (
      <div key={'pr' + i} style={{position: 'absolute', left: x, top: y, width: PW, height: PH, zIndex: 7, opacity: sl.o,
        transform: `rotate(${rr.toFixed(2)}deg) scale(${sl.s})`, filter: shadow(sl.lift)}}>
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${C.borderTop}, ${C.border} 45%, ${C.borderBottom})`}} />
        <div style={{position: 'absolute', left: 12, top: 12, width: PW - 24, height: PHOTO_H, overflow: 'hidden', background: '#6f5c42'}}>
          <Img src={staticFile('pictures/' + p.img)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: tone(p)}} />
        </div>
        {p.title ? <div style={{position: 'absolute', left: 10, top: PH - 30}}><Tape text={p.title} t={t} t0={t0 + 0.4} size={18} rot={-1.5} /></div> : null}
      </div>
    );
  });
  return (
    <>
      {prints}
      <svg style={{position: 'absolute', left: 0, top: 0, width: b.w, height: b.h, overflow: 'visible', zIndex: 8, pointerEvents: 'none'}}>{strings}</svg>
      {pins}
    </>
  );
};

export const MapSheet = ({b, t}) => {
  const m = b.chart;
  const s = slap(t, b.tIn);
  if (!s.on || !m) return null;
  const uid = 'map-' + String(b.id || 'x').replace(/[^A-Za-z0-9_-]/g, '_');
  const P = MAP_PAD, aspect = m.W / m.H;

  // the sheet fills the block (the layout passes it as b.sheet)
  let sw, sh;
  if (b.sheet) { sw = b.sheet.w; sh = b.sheet.h; }
  else {
    sw = b.w; sh = (sw - 2 * P) / aspect + 2 * P;
    if (sh > b.h) { sh = b.h; sw = (sh - 2 * P) * aspect + 2 * P; }
  }
  const cx = b.sheet && b.sheet.x != null ? b.sheet.x : (b.w - sw) / 2, cy = b.sheet && b.sheet.y != null ? b.sheet.y : 0;
  const rot = b.rot ?? -1.2;
  const k = (sw - 2 * P) / m.W;
  const seed = b.seed || 11;

  // the slow living drift of the sheet (smaller than a print's: it is big)
  const rr = seeded(seed * 131 + 7), p1 = 7 + 2 * rr(), p2 = 7 + 2 * rr(), a1 = rr() * 6.28, a2 = rr() * 6.28;
  const dRot = 0.4 * Math.sin((2 * Math.PI * t) / p1 + a1), dX = 2 * Math.sin((2 * Math.PI * t) / p2 + a2), dY = 1.6 * Math.sin((2 * Math.PI * t) / (p1 * 1.17) + a2);

  // route timing: draws from t0 to t1 (at least 1 s), eased; then the dashes march slowly
  const r = m.route || [];
  const rt0 = b.route && b.route.t0 != null ? b.route.t0 : b.tIn + 0.7;
  const rt1 = Math.max(rt0 + 1.0, b.route && b.route.t1 != null ? b.route.t1 : rt0 + 2.2);
  const ru = r.length > 1 ? inOut(clamp01((t - rt0) / (rt1 - rt0))) : 0;
  const drawn = ru > 0 ? routeUpTo(r, ru) : null;
  const march = -Math.max(0, t - rt1) * 9;

  const places = (m.places || []).map((p, i) => ({p, at: (b.places && b.places[i] && b.places[i].t != null) ? b.places[i].t : b.tIn + 0.45 + i * 0.15}));
  const pinU = clamp01((t - b.tIn - 0.25) / 0.15);
  const title = String(b.title || ''), th = tapeH(26);
  const labelT = b.labelT ?? b.tIn + 0.45;
  const subT = b.subT ?? labelT + typeDur(title) + 0.15;

  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h}}>
      <div style={{position: 'absolute', left: cx, top: cy, width: sw, height: sh, opacity: s.o,
        transform: `translate(${dX.toFixed(2)}px, ${dY.toFixed(2)}px) rotate(${(rot + dRot).toFixed(3)}deg) scale(${s.s})`, filter: shadow(s.lift)}}>
        <div style={{position: 'absolute', inset: 0, background: M.paper, overflow: 'hidden'}}>
          <svg viewBox={`0 0 ${m.W} ${m.H}`} width={sw - 2 * P} height={sh - 2 * P} style={{position: 'absolute', left: P, top: P, display: 'block'}}>
            <defs><clipPath id={`${uid}-clip`}><rect x="0" y="0" width={m.W} height={m.H} /></clipPath></defs>
            <g clipPath={`url(#${uid}-clip)`}>
              <rect x="0" y="0" width={m.W} height={m.H} fill={M.sea} />
              {/* old-map water lines: the coast repeated in widening, fading ink strokes */}
              {[5, 12, 21].map((w, i) => (
                <path key={i} d={m.land} fill="none" stroke={M.coast} strokeWidth={w} strokeOpacity={0.13 - i * 0.035} strokeLinejoin="round" />
              ))}
              {m.grid ? <path d={m.grid} fill="none" stroke={M.grid} strokeWidth="1" strokeDasharray="2 3" /> : null}
              <path d={m.land} fill={M.land} fillRule="evenodd" stroke={M.coast} strokeWidth="1.6" strokeLinejoin="round" />
              {m.areas ? <Areas b={b} m={m} t={t} uid={uid} /> : null}
              {places.filter(({p}) => p.kind === 'sea').map(({p, at}, i) => <SeaName key={'s' + i} p={p} at={at} t={t} />)}
              {drawn ? <path d={drawn.d} fill="none" stroke={M.route} strokeWidth="4.2" strokeDasharray="16 11" strokeDashoffset={march} strokeLinejoin="round" /> : null}
              {drawn && drawn.head ? (ru < 1
                ? <g><circle cx={drawn.head[0]} cy={drawn.head[1]} r="15" fill={C.red} opacity="0.2" /><circle cx={drawn.head[0]} cy={drawn.head[1]} r="7.5" fill={C.red} stroke={C.card} strokeWidth="2" /></g>
                : <circle cx={drawn.head[0]} cy={drawn.head[1]} r="6" fill={C.red} />) : null}
              {places.map(({p, at}, i) => <PlaceMark key={'p' + i} p={p} at={at} t={t} />)}
              {m.actions ? <MapActions b={b} chart={m} t={t} uid={uid} /> : null}
            </g>
            <rect x="1" y="1" width={m.W - 2} height={m.H - 2} fill="none" stroke={M.coast} strokeWidth="1.5" opacity="0.7" />
          </svg>
          {/* lamp from above, aged paper fibre and the burnt edge */}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,226,170,.10) 0%, rgba(255,226,170,0) 40%, rgba(40,26,10,.14) 100%)'}} />
          <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'multiply', opacity: 0.4}}>
            <filter id={`${uid}-fib`}><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="4" seed={seed} />
              <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.45  0 0 0 0 0.28  0 0 0 -1.6 1.15" /></filter>
            <rect width="100%" height="100%" filter={`url(#${uid}-fib)`} />
          </svg>
          <div style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply',
            background: 'radial-gradient(ellipse 75% 75% at 50% 48%, rgba(0,0,0,0) 62%, rgba(120,78,30,.35) 86%, rgba(60,32,8,.8) 100%)'}} />
          <div style={{position: 'absolute', left: P, top: P, width: m.W * k, height: m.H * k}}>
            {places.map(({p, at}, i) => <PlaceTape key={'l' + i} p={p} at={at} t={t} k={k} />)}
          </div>
        </div>
        <div style={{position: 'absolute', left: sw / 2 - 26 * 0.8, top: P / 2 - 26 * 0.8, zIndex: 5}}><Pin size={26} u={pinU} /></div>
        {title ? <div style={{position: 'absolute', left: -14, top: -0.55 * th, zIndex: 6}}><Tape text={title} t={t} t0={labelT} size={26} rot={-2} cps={b.titleCps} roll={b.titleRoll} /></div> : null}
        {b.sub ? <div style={{position: 'absolute', left: -6, top: 0.45 * th + 6, zIndex: 6}}><Tape text={b.sub} t={t} t0={subT} size={20} rot={-1} cps={b.subCps} roll={b.subRoll} /></div> : null}
      </div>
      {b.people && b.people.length && m.people ? (
        <People b={b} m={m} t={t} sheet={{x: cx, y: cy, w: sw, h: sh, k, P, rot: rot + dRot, dX, dY, s: s.s}} places={places} />
      ) : null}
    </div>
  );
};
