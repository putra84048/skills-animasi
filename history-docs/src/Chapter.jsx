// One chapter = one stretch of dark desk under a lamp, with its boards and maps. The camera travels over the prints
// (with a small roll on map flights); each piece moves and shrinks as its board builds; red strings run pin to pin.
// The chapter opens on a manila case folder with its title that slides away, and ends as the next folder slides over.
// Light: a warm lamp pool that breathes and swells on big landings, a strong vignette (corners at 0.35 of the
// centre, measured from the reference), film grain.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, type, serif, mono, Grain, lampAt} from './look/casefile.jsx';
import {camAt, viewRect, W, H} from './engine/camera.js';
import {EXHIBIT} from './blocks/exhibits.jsx';
import {StampPiece, Myth, Timeline} from './blocks/verdict.jsx';
import {Prop, ScreenFx} from './blocks/props.jsx';
import {poseAt, litAt} from './engine/motion.js';
import {impactT} from './engine/props.js';
import {FilmGrain, Dust, DeskMottle, flickerAt, weaveAt, motionBlur, BlurFilter, hitShake, burnAt, Burn, shutterAt} from './look/film.jsx';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const inOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const out3 = (u) => 1 - Math.pow(1 - clamp01(u), 3);
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const PIECES = {...EXHIBIT, prop: Prop, stamp: StampPiece, myth: Myth, timeline: Timeline};

// the manila case folder that carries the chapter title (screen space); x = horizontal offset in px.
// Never still: it pushes in slowly while up, the rules draw, the title words rise one by one, the kicker types on.
const Folder = ({p, x, showText, t}) => {
  const u = (a, d) => inOut(clamp01((t - a) / d));
  const words = String(p.title).split(/\s+/).filter(Boolean);
  const push = 1 + 0.016 * Math.max(0, t);
  const rule = (a) => ({transformOrigin: '0 50%', transform: `scaleX(${u(a, 0.5)})`});
  const kT = 0.35 + words.length * 0.14, kick = String(p.kicker || '');
  const kn = Math.max(0, Math.min(kick.length, Math.floor((t - kT) * 28) + 1));
  return (
    <AbsoluteFill style={{transform: `translateX(${x}px) rotate(${x ? -1.2 : 0}deg) scale(${showText ? push : 1})`,
      background: 'radial-gradient(ellipse at 45% 40%, #c7a568 0%, #a98a52 60%, #6f5a34 100%)', boxShadow: '-24px 0 50px rgba(0,0,0,.6)'}}>
      <Grain id="folder" opacity={0.3} />
      {/* the folder tab */}
      <div style={{position: 'absolute', left: 150, top: 120, padding: '14px 34px', background: '#e6dac0', fontFamily: type, fontSize: 30, letterSpacing: '0.18em', color: C.ink, boxShadow: '0 3px 8px rgba(0,0,0,.35)', transform: 'rotate(-1deg)'}}>
        {`FILE No. ${ROMAN[p.numeral] || p.numeral}`}
      </div>
      {showText ? <div style={{position: 'absolute', left: 150, right: 150, top: 300}}>
        <div style={{borderTop: `3px solid ${C.ink}`, opacity: 0.8, ...rule(0)}} />
        <div style={{padding: '12px 0', display: 'flex', justifyContent: 'space-between', fontFamily: type, fontSize: 26, letterSpacing: '0.12em', color: '#3a2f1f', opacity: u(0.1, 0.3)}}>
          <span>{p.docTitle ? String(p.docTitle).toUpperCase() : ''}</span><span>{`CHAPTER ${ROMAN[p.numeral] || p.numeral}`}</span>
        </div>
        <div style={{borderTop: `1px solid ${C.ink}`, opacity: 0.8, ...rule(0.15)}} />
        <div style={{fontFamily: serif, fontWeight: 700, fontSize: 170, lineHeight: 1.0, color: '#1f1810', marginTop: 40}}>
          {words.map((w, i) => { const k = u(0.2 + i * 0.14, 0.45); return (
            <span key={i} style={{display: 'inline-block', marginRight: '0.24em', opacity: k, transform: `translateY(${(1 - k) * 60}px)`}}>{w}</span>); })}
          <span style={{color: C.red, opacity: u(0.2 + words.length * 0.14, 0.3)}}>.</span>
        </div>
        {kick ? <div style={{fontFamily: mono, fontSize: 38, color: '#3a2f1f', marginTop: 26}}>{t >= kT ? kick.slice(0, kn) + (Math.floor(t * 5) % 2 ? '_' : '') : ''}</div> : null}
        <div style={{borderTop: `1px solid ${C.ink}`, opacity: 0.8, marginTop: 40, ...rule(0.5 + words.length * 0.14)}} />
      </div> : null}
    </AbsoluteFill>
  );
};

// the pin of a print in world space (top centre of its cream border)
const pinOf = (b, p) => ({x: p.x + ((b.w - (b.clip ? b.clip.w : b.w)) / 2 + (b.clip ? b.clip.w : b.w) / 2) * p.s, y: p.y + 10 * p.s});

// a red string pulled from one pin to another: it runs out in 0.45 s, sags, then pulls nearly taut and sways a little
const RedString = ({a, b, t0, t, z}) => {
  if (t < t0) return null;
  const u = out3((t - t0) / 0.45);
  const ex = a.x + (b.x - a.x) * u, ey = a.y + (b.y - a.y) * u;
  const len = Math.hypot(ex - a.x, ey - a.y);
  const sag = len * (0.12 - 0.08 * out3((t - t0 - 0.35) / 0.5)) + 4 * Math.sin(t * 1.7 + a.x * 0.01);
  const mx = (a.x + ex) / 2, my = (a.y + ey) / 2 + sag;
  const w = Math.max(2.4, 3.2 / Math.sqrt(z));
  return (
    <g>
      <path d={`M${a.x} ${a.y + 6} Q${mx} ${my + 6} ${ex} ${ey + 6}`} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth={w * 1.4} strokeLinecap="round" />
      <path d={`M${a.x} ${a.y} Q${mx} ${my} ${ex} ${ey}`} fill="none" stroke={C.string} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
};

// chapter shells (doc.json chapter "transition"): how the cut INTO a chapter plays. folder (default): the next case
// folder slides over; whip: the frame whips left 2000 px with a 30 px blur and the next comes in from the right;
// slide: up 1100 px; flash: a light-burn at the cut; shutter: a black blink. In 0.32 s out-expo, out 0.32 s cubic-in.
const SHELL = 0.32;
const outExpo = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u));
const shellAt = (ch, t) => {
  let x = 0, y = 0, blur = 0;
  const tin = ch.shellIn, tout = ch.shellOut;
  if ((tin === 'whip' || tin === 'slide') && t < SHELL) {
    const k = 1 - outExpo(clamp01(t / SHELL));
    if (tin === 'whip') { x = 2000 * k; blur = 30 * k; } else y = 1100 * k;
  }
  if ((tout === 'whip' || tout === 'slide') && t > ch.dur - SHELL) {
    const u = clamp01((t - (ch.dur - SHELL)) / SHELL), k = u * u * u;
    if (tout === 'whip') { x = -2000 * k; blur = Math.max(blur, 30 * k); } else y = -1100 * k;
  }
  return {x, y, blur};
};

// the muzzle glow on a print when a gun fires: orange (255,170,80), r 160, blur 30; up in 0.08 s, gone by 0.7 s.
// Our prints are pale, so the glow is laid on (a screen blend would vanish on cream paper) under a screen bloom.
const MuzzleGlow = ({at, t, x, y}) => {
  const d = t - at;
  if (d < 0 || d > 0.7) return null;
  const a = d < 0.08 ? d / 0.08 : 1 - (d - 0.08) / 0.62;
  const disc = (blend, k) => <div style={{position: 'absolute', left: x - 190, top: y - 190, width: 380, height: 380, borderRadius: '50%', mixBlendMode: blend, opacity: k * a * a,
    background: 'radial-gradient(circle, rgba(255,170,80,1) 0%, rgba(255,170,80,.75) 30%, rgba(255,170,80,0) 72%)', filter: 'blur(30px)'}} />;
  return <>{disc('multiply', 0.55)}{disc('screen', 1)}</>;
};

export const Chapter = ({ch}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const seed = ch.seed ?? 1, gf = frame + (ch.f0 || 0);       // film randomness runs on the film's own frame count
  const cam0 = camAt(ch.camKeys, t);
  const props = [...ch.items.filter((b) => b.type === 'prop'), ...(ch.fx || [])];
  const sh = hitShake(ch.hits, t, fps);
  const cam = {...cam0, x: cam0.x + sh.dx / cam0.z, y: cam0.y + sh.dy / cam0.z};
  const camPrev = frame > 0 ? camAt(ch.camKeys, (frame - 1) / fps) : null;
  const shell = shellAt(ch, t);
  const blur = motionBlur(cam0, camPrev, fps);
  const view = viewRect(cam);
  const pad = 420 / cam.z;
  const near = {x: view.x - pad, y: view.y - pad, w: view.w + 2 * pad, h: view.h + 2 * pad};
  const posed = ch.items.map((b) => ({b, p: poseAt(b, t)}));
  const blocks = posed.filter(({b, p}) => litAt(b, t) && hit({x: p.x, y: p.y, w: b.w * p.s, h: b.h * p.s}, near));
  const byId = Object.fromEntries(posed.map((x) => [x.b.id, x]));
  const lamp = lampAt(t, ch.pulses || []);
  const lx = 50 + 3 * Math.sin(t * 0.23), ly = 44 + 2.5 * Math.sin(t * 0.31 + 1);
  // page turn: this chapter's folder slides off to the left at page.off; the next folder slides in at turnIn
  const offU = inOut(clamp01((t - ch.page.off) / 0.65));
  const inU = ch.turnIn != null ? inOut(clamp01((t - ch.turnIn) / 0.45)) : 0;
  const fade = ch.fadeOut != null ? clamp01((t - ch.fadeOut) / 0.6) : 0;
  const flick = flickerAt(seed, gf), weave = weaveAt(seed, gf);
  const burn = burnAt(ch.burns, t);
  const shut = shutterAt(ch.cuts, t);
  const glows = props.filter((b) => b.kind === 'gunshot').map((b) => {
    const target = byId[b.glowOn] || posed.find(({b: x}) => x.beat === b.beat && x.type === 'print');
    if (!target) return null;
    const {b: tb, p} = target;
    return {at: impactT(b), x: p.x + (tb.w * p.s) / 2, y: p.y + (tb.h * p.s) / 2, id: b.id};
  }).filter(Boolean);
  const world = `translate(${W / 2}px, ${H / 2}px) rotate(${cam.rot}deg) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`;
  const mb = blur || shell.blur ? `mb-${ch.index}` : null;
  return (
    <AbsoluteFill style={{background: C.deskEdge, overflow: 'hidden'}}>
      {mb ? <BlurFilter id={mb} blur={{sx: Math.max(blur ? blur.sx : 0, shell.blur), sy: blur ? blur.sy : 0}} /> : null}
      <AbsoluteFill style={{transform: `translate(${(weave.x + shell.x).toFixed(2)}px, ${(weave.y + shell.y).toFixed(2)}px) scale(1.002)`, filter: `brightness(${flick.bright.toFixed(4)})`}}>
        <AbsoluteFill style={{filter: mb ? `url(#${mb})` : undefined}}>
          <DeskMottle cam={cam} frame={gf} seed={ch.deskSeed ?? seed} />
          <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: world}}>
            {/* the desk's wood grain lives in the world, so it travels with the camera (the mottle under it drifts) */}
            <svg style={{position: 'absolute', left: near.x, top: near.y, width: near.w, height: near.h, overflow: 'visible'}} viewBox={`${near.x} ${near.y} ${near.w} ${near.h}`}>
              <filter id={`wood-${ch.index}`} filterUnits="userSpaceOnUse" x={near.x} y={near.y} width={near.w} height={near.h}>
                <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.022" numOctaves="3" seed={(ch.deskSeed ?? 4) % 997} />
                <feColorMatrix type="matrix" values="0 0 0 0 0.11  0 0 0 0 0.085  0 0 0 0 0.06  0 0 0 0.55 -0.18" />
              </filter>
              <rect x={near.x} y={near.y} width={near.w} height={near.h} filter={`url(#wood-${ch.index})`} />
            </svg>
            {blocks.map(({b, p}) => { const Cmp = PIECES[b.type]; return Cmp ? (
              <div key={b.id} style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${p.x}px, ${p.y}px) scale(${p.s})`}}>
                <Cmp b={{...b, x: 0, y: 0}} t={t} />
              </div>) : null; })}
            <svg style={{position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'visible'}}>
              {(ch.strings || []).map((s, i) => {
                const A = byId[s.a], B = byId[s.b];
                if (!A || !B || !litAt(A.b, t) || !litAt(B.b, t)) return null;
                return <RedString key={i} a={pinOf(A.b, A.p)} b={pinOf(B.b, B.p)} t0={s.t} t={t} z={cam.z} />;
              })}
            </svg>
            {glows.map((g) => <MuzzleGlow key={g.id} at={g.at} t={t} x={g.x} y={g.y} />)}
          </div>
        </AbsoluteFill>
        {/* the lamp: a warm pool that breathes and swells when something big lands */}
        <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'soft-light',
          background: `radial-gradient(ellipse 62% 70% at ${lx}% ${ly}%, ${C.lamp}${(0.55 * lamp.k + 0.25 * lamp.halo).toFixed(3)}) 0%, ${C.lamp}0) 70%)`}} />
        <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen',
          background: `radial-gradient(ellipse 40% 46% at ${lx}% ${ly}%, rgba(255,190,110,${(0.06 * lamp.k + 0.1 * lamp.halo).toFixed(3)}) 0%, rgba(255,190,110,0) 100%)`}} />
        {/* film vignette: ellipse 72 % x 68 % at 50 % / 48 %, clear to 35 %, 0.85 black at the edge */}
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 72% 68% at 50% 48%, rgba(8,6,4,0) 35%, rgba(8,6,4,.5) 76%, rgba(6,4,3,.85) 100%)'}} />
        <ScreenFx items={props} t={t} />
        {offU < 1 ? <Folder p={ch.page} x={-offU * (W + 140)} showText t={t} /> : null}
        {inU > 0 ? <Folder p={ch.page} x={(1 - inU) * (W + 140)} showText={false} t={t} /> : null}
        {/* the projector: a warm wash on bright frames, the chunky grain, dust and the odd scratch */}
        <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', background: `rgba(255,236,200,${flick.wash.toFixed(4)})`}} />
        <FilmGrain frame={gf} seed={seed} />
        <Dust seed={seed} frame={gf} />
      </AbsoluteFill>
      <Burn a={burn} />
      {shut ? <AbsoluteFill style={{background: '#000'}} /> : null}
      {fade > 0 ? <AbsoluteFill style={{background: '#0b0907', opacity: fade}} /> : null}
    </AbsoluteFill>
  );
};
