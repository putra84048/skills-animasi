// One shot in the Crackpot look: a layered set, Crackpot characters, an always-moving camera with motion blur on
// fast moves, white dips, one-word captions. Pure view of the shot at time t (also used by the contact sheet).
import React from 'react';
import {SETS, keyed, Rain, GiantBall, Chandelier, Table, RoadSign, Canoe, Easel} from './draw/crackpot/sets.jsx';
import {Character} from './draw/crackpot/Character.jsx';
import {Prop} from './draw/Props.jsx';
import {propAt, cpCamera} from './lib/scene.js';
import {cpWordAt, CP_CAPTION} from './lib/captions.js';

// haze colour per lighting mode (the sky's horizon tone)
const HAZE = {day: '#a9c8f2', dusk: '#f0a6b8', night: '#3a5fc8', storm: '#4a5c9e'};
const KINDS = {
  ball: (p, s, t) => <GiantBall x={s.x} y={s.y} r={(p.r ?? 560) * s.scale} swing={keyed(p.swing, t)} label={p.label} dark={p.dark} />,
  chandelier: (p, s, t) => <Chandelier x={s.x} y={s.y} swing={keyed(p.swing, t)} drop={p.drop ?? 300} s={s.scale} />,
  table: (p, s, t) => <Table x={s.x} y={s.y} s={s.scale} cloth={p.cloth} glass={p.glass !== false} cup={p.cup} ripple={keyed(p.ripple, t)} />,
  roadsign: (p, s) => <RoadSign x={s.x} y={s.y} text={p.text} sub={p.sub} s={s.scale} />,
  canoe: (p, s, t) => <Canoe x={s.x} y={s.y} tip={keyed(p.tip, t)} s={s.scale * (p.size ?? 1)} />,
  board: (p, s) => <Easel x={s.x} y={s.y} s={s.scale * (p.size ?? 1)} lines={p.lines} sketch={p.sketch} />,
};
function CpProp({prop, t}) {
  const s = propAt(prop, t);
  if (!s.show) return null;
  const f = KINDS[prop.kind];
  if (f) return <g transform={s.rot ? `rotate(${s.rot} ${s.x} ${s.y})` : undefined}>{f(prop, s, t)}</g>;
  return <Prop prop={prop} t={t} />;
}

export const CrackpotView = ({shot, t, width = 1080}) => {
  const sc = shot.scene || {};
  const set = SETS[sc.set];
  if (!set) throw new Error(`Unknown set "${sc.set}" in ${shot.id}. Known: ${Object.keys(SETS).join(', ')}`);
  const g = sc.floorY ?? set.floorY;
  const cam = cpCamera(shot, t), prev = cpCamera(shot, Math.max(0, t - 1 / 30));
  const anchor = {...set.cam, ...(sc.anchor || {})};
  const uid = shot.id;
  const layers = set.layers(sc, t, uid).filter(Boolean);
  const lt = (k) => {   // parallax: depth k follows the camera k times as much as the floor does
    const z = anchor.zoom * Math.pow(cam.zoom / anchor.zoom, k), x = anchor.x + (cam.x - anchor.x) * k, y = anchor.y + (cam.y - anchor.y) * k;
    return `translate(540 960) scale(${z}) translate(${-x} ${-y})`;
  };
  // motion blur from camera speed (px per frame on screen)
  const vx = Math.abs(cam.x - prev.x) * cam.zoom, vy = Math.abs(cam.y - prev.y) * cam.zoom;
  const vz = Math.abs(cam.zoom - prev.zoom) / cam.zoom * 900;
  const blur = vx + vy + vz > 14 && t > 0.02 ? [Math.min(40, vx * 0.35 + vz * 0.12), Math.min(40, vy * 0.35 + vz * 0.12)] : null;
  const flash = (sc.flash || []).some((f) => t >= f && t < f + 0.12) ? Math.min(0.5, sc.flashMax ?? 0.5) : 0;   // QA v1: a lightning flash never goes past half white
  const wIn = shot.whiteIn ? Math.max(0, 1 - t / 0.2) : 0, wOut = shot.whiteOut ? Math.max(0, 1 - (shot.duration - t) / 0.14) : 0;
  // "join": "zoom" = a punch-zoom through the cut: the old shot rushes in for its last 0.22 s, the new one lands from a rush-in
  const ZD = 0.22, zIn = shot.zoomIn ? Math.max(0, 1 - t / ZD) : 0, zOut = shot.zoomOut ? Math.max(0, 1 - (shot.duration - t) / ZD) : 0;
  const zu = Math.max(zIn, zOut), zs = 1 + 0.9 * zu * zu;
  const hazeOn = sc.haze !== false && set.haze !== false, hazeAmt = typeof sc.haze === 'number' ? sc.haze : 0.38, haze = sc.hazeColor ?? set.hazeColor ?? HAZE[sc.mode || set.mode || 'day'] ?? HAZE.day;
  const zb = zu ? 14 * zu : 0;
  const blurXY = blur || zb ? [Math.min(40, (blur ? blur[0] : 0) + zb), Math.min(40, (blur ? blur[1] : 0) + zb)] : null;
  const light = sc.light ?? set.light;
  const tilt = keyed(sc.tilt, t);
  const props = shot.props || [];
  const actors = (shot.actors || []).filter((a) => !a.hidden);
  const world = (
    <g>
      {layers.filter((L) => L.k < 1).map((L, i) => {
        // depth: far layers are softened (blur) and every layer in front adds a little haze over everything behind it
        const fb = L.k < 0.5 && hazeOn ? (1.4 + 3.2 * (0.5 - L.k) / 0.5) : 0;
        const el = <g transform={lt(L.k)}>{L.tilt ? <g transform={`rotate(${L.tilt} 1080 1500)`}>{L.el}</g> : L.el}</g>;
        return <g key={'L' + i}>
          {fb ? <g filter={`url(#fb${i}-${uid})`}>{el}</g> : el}
          {hazeOn ? <rect width={1080} height={1920} fill={haze} opacity={hazeAmt * (1 - L.k)} /> : null}
        </g>;
      })}
      <g transform={lt(1)}>
        <g transform={tilt ? `rotate(${tilt} 1080 1500)` : undefined}>
          {layers.filter((L) => L.k === 1).map((L, i) => <g key={'F' + i}>{L.el}</g>)}
          {props.filter((p) => !p.front).map((p) => <CpProp key={p.id} prop={p} t={t} />)}
          {actors.map((a) => {
            if (!a.look) return null;
            let ch = <Character key={a.id} actor={a} t={t} groundY={g} words={shot.words || []} light={light} />;
            // "tiltBody" (keyed degrees): the whole body leans from the feet, e.g. leaning against a tipping canoe
            const tb = keyed(a.tiltBody, t);
            if (tb) ch = <g key={a.id + 'tb'} transform={`rotate(${tb} ${a.x ?? 540} ${a.y ?? g})`}>{ch}</g>;
            const boat = a.ride && props.find((p) => p.id === a.ride);
            if (!boat) return ch;
            const s = propAt(boat, t);   // riding a canoe/cart: the character tips with it
            return <g key={a.id} transform={`rotate(${keyed(boat.tip, t)} ${s.x} ${s.y})`}>{ch}</g>;
          })}
          {props.filter((p) => p.front).map((p) => <CpProp key={p.id} prop={p} t={t} />)}
        </g>
      </g>
      {layers.filter((L) => L.k > 1).map((L, i) => <g key={'N' + i} filter={hazeOn ? `url(#fg-${uid})` : undefined}><g transform={lt(L.k)}>{L.tilt ? <g transform={`rotate(${L.tilt} 1080 1500)`}>{L.el}</g> : L.el}</g></g>)}
    </g>
  );

  const white = Math.max(wIn, wOut, flash);
  const word = shot.captions === false ? null : cpWordAt(shot.words || [], t);
  return (
    <svg width={width} height={(width * 16) / 9} viewBox="0 0 1080 1920" style={{display: 'block'}}>
      <defs>
        {blurXY ? <filter id={`mb-${uid}`} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={`${blurXY[0].toFixed(1)} ${blurXY[1].toFixed(1)}`} /></filter> : null}
        {layers.map((L, i) => (L.k < 0.5 ? <filter key={i} id={`fb${i}-${uid}`} x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation={(1.4 + 3.2 * (0.5 - L.k) / 0.5).toFixed(2)} /></filter> : null))}
        <filter id={`fg-${uid}`} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5" /></filter>
        <linearGradient id={`fl-${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.72" stopColor="#05052a" stopOpacity="0" /><stop offset="1" stopColor="#05052a" stopOpacity="0.32" /></linearGradient>
        <filter id={`cs-${uid}`} x="-20%" y="-40%" width="140%" height="180%"><feDropShadow dx="4" dy="5" stdDeviation="2" floodColor="#000" floodOpacity="0.9" /></filter>
        <radialGradient id={`vg-${uid}`} cx="50%" cy="46%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05052e" stopOpacity="0.72" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#0753d4" />
      <g filter={blurXY ? `url(#mb-${uid})` : undefined}>{zu ? <g transform={`translate(540 960) scale(${zs.toFixed(4)}) translate(-540 -960)`}>{world}</g> : world}</g>
      {sc.rain ? <Rain t={t} amount={keyed(sc.rain, t)} uid={uid} /> : null}
      <rect width={1080} height={1920} fill={`url(#vg-${uid})`} />
      <rect width={1080} height={1920} fill={`url(#fl-${uid})`} />
      {white > 0 ? <rect width={1080} height={1920} fill="#fff" opacity={white} /> : null}
      {word ? (
        <text x={540} y={CP_CAPTION.y} textAnchor="middle" fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight={900} fontSize={CP_CAPTION.size} letterSpacing={-3}
          fill="#fff" stroke="#000" strokeWidth={10} strokeLinejoin="round" paintOrder="stroke" filter={`url(#cs-${uid})`}>{word}</text>
      ) : null}
    </svg>
  );
};
