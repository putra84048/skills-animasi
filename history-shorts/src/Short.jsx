// The whole Short: shots (set + cut-outs + eyes + camera), 2D motion on stills (research/MOTION_GAP.md T1-T13),
// sprites and graphics, one-word captions, grade, sound. No AI video: every move is a still moved, stretched or swapped.
// Input is the resolved plan written by tools/make.mjs (all times already in frames).
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {FaceOverlay} from './Eyes.jsx';
import {Caption} from './Caption.jsx';
import {Sprites, Graphics, Stamps} from './Fx.jsx';
import {W, H, EASE, PRESETS, pulse} from './motion.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// grades as numbers, so a grade can ramp inside a shot (T11): saturate, contrast, sepia, brightness, tint rgba
const GRADES = {
  natural: [1.02, 1.04, 0, 1, [0, 0, 0, 0]],
  warm: [1.08, 1.06, 0.12, 1, [255, 170, 80, 0.07]],
  gold: [1.15, 1.08, 0.22, 1, [255, 150, 40, 0.10]],
  cold: [0.75, 1.08, 0, 1, [60, 110, 190, 0.16]],
  grey: [0.15, 1.1, 0, 1, [40, 60, 90, 0.10]],
  night: [0.7, 1.12, 0, 0.8, [20, 40, 110, 0.22]],
  red: [1.1, 1.1, 0, 1, [200, 40, 20, 0.14]],
};
const mixGrade = (a, b, t) => a.map((v, i) => (Array.isArray(v) ? v.map((x, k) => lerp(x, b[i][k], t)) : lerp(v, b[i], t)));

// value of an animated property at frame f: keys = [{f, v, cut, ease, arc}] sorted, eased between neighbours.
// `arc` lifts the path (index 1 = y) by arc px at the middle: a throw.
export const track = (keys, f) => {
  if (!keys || !keys.length) return null;
  if (f <= keys[0].f) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f < b.f) {
      // hard cuts and non-numbers (pictures, expressions, mouths) hold until the next key
      if (b.cut || a.v == null || b.v == null || (typeof a.v !== 'number' && !Array.isArray(a.v))) return a.v;
      const u = Math.min(1, (f - a.f) / Math.max(1, b.f - a.f));
      const t = (EASE[b.ease] || EASE.inout)(u);
      if (!Array.isArray(a.v)) return lerp(a.v, b.v, t);
      const v = a.v.map((x, k) => lerp(x, b.v[k], t));
      if (b.arc) v[1] -= b.arc * 4 * u * (1 - u);
      return v;
    }
  }
  return keys[keys.length - 1].v;
};

// idle life (measured on Voggle): non-periodic eased drift of about ±0.035 W over 1-2 s, then a hold
const drift = (f, fps, seed) => {
  let r = seed * 9301 + 49297; const rn = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  let t = 0, from = [0, 0], to = [0, 0];
  while (true) {
    const move = (1 + rn()) * fps, hold = (0.3 + rn() * 0.6) * fps;
    to = [(rn() - 0.5) * 0.07, (rn() - 0.5) * 0.006];
    if (f < t + move) { const k = EASE.inout((f - t) / move); return [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]; }
    if (f < t + move + hold) return to;
    t += move + hold; from = to;
  }
};

// directional blur filter id for a smear or a fast move (T13): 3 strengths, horizontal or vertical
const blurId = (px, dir) => (px < 6 ? null : `mb${dir === 'v' ? 'V' : 'H'}${px < 18 ? 1 : px < 40 ? 2 : 3}`);

// sum of the active wobble presets at frame f -> {x, y, r, pivot}
const wobbleAt = (L, f, fps) => {
  let x = 0, y = 0, r = 0, pivot = null;
  for (const wb of L.wob || []) {
    if (f < wb.f0 || f >= wb.f1) continue;
    const P = PRESETS[wb.preset]; if (!P) continue;
    const o = P.fn((f - wb.f0) / fps, (wb.f1 - wb.f0) / fps, wb.amt ?? 1, wb.seed || 1);
    x += o.x; y += o.y; r += o.r; pivot = pivot || wb.pivot || P.pivot;
  }
  return {x, y, r, pivot};
};

const Layer = ({L, f, fps, eyeStyle}) => {
  const [x, y, h, rot] = track(L.pos, f) || [L.x, L.y, L.h, L.rot || 0];
  // T1 pose swap; T5 two-drawing loop (flipbook) on top of whatever pose is showing
  const swap = track(L.swaps, f);
  let cur = swap || L;
  if (L.loop && f >= L.loop.f0 && f < L.loop.f1 && Math.floor((f - L.loop.f0) / L.loop.every) % 2 === 1 && !swap) cur = L.loop.alt;
  const scale = h / cur.ih;
  const w = cur.iw * scale;
  const [dxw, dyw] = L.bob === false || L.wob?.length || L.loop ? [0, 0] : drift(f, fps, L.seed || 1);
  const wb = wobbleAt(L, f, fps);
  // smear at a swap (T13): 1-3 frames of directional blur plus a small jolt the way the smear runs
  let smearPx = 0, smearDir = 'h', jolt = 0;
  for (const s of L.smears || []) if (f >= s.f && f < s.f + s.n) { const k = 1 - (f - s.f) / s.n; smearPx = Math.max(smearPx, 46 * k); smearDir = s.dir || 'h'; jolt = (s.side || 1) * 0.018 * W * k; }
  // motion blur on fast moves (layer moves T7, throws, fly-at T8)
  const prev = track(L.pos, f - 1) || [x, y, h];
  const vx = x - prev[0], vy = (y - h / 2) - (prev[1] - prev[2] / 2), vh = h - prev[2];
  const mv = Math.max(Math.abs(vx), Math.abs(vy));
  const blur = blurId(Math.max(smearPx, mv > 12 ? mv * 0.6 : 0), smearPx ? smearDir : Math.abs(vy) > Math.abs(vx) ? 'v' : 'h');
  const zoomBlur = Math.abs(vh) > 40 ? Math.min(14, Math.abs(vh) / 25) : 0;
  const expr = track(L.expr, f) || L.eyes || 'neutral';
  const mouth = L.mouths ? track(L.mouths, f) : L.mouth;
  const faces = cur.track ? (cur.track[Math.min(f, cur.track.length - 1)] || []) : (cur.faces || []);
  const op = L.fade ? interpolate(f, [L.fade[0], L.fade[1]], [L.fade[2] ?? 0, L.fade[3] ?? 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  // wobble pivot inside the picture: feet (bottom centre), centre, top, or the first face
  const f0 = faces.find(Boolean);
  const pv = wb.pivot === 'face' && f0 ? `${((f0.leftEye.x + f0.rightEye.x) / 2) * scale}px ${((f0.leftEye.y + f0.rightEye.y) / 2 + f0.eyeGap * 1.4) * scale}px`
    : {feet: '50% 100%', center: '50% 50%', top: '50% 0%'}[wb.pivot] || '50% 100%';
  const filters = [blur && `url(#${blur})`, zoomBlur && `blur(${zoomBlur}px)`].filter(Boolean).join(' ');
  const picFilter = L.shadow === false ? 'url(#solidAlpha)' : 'url(#solidAlpha) drop-shadow(0 18px 22px rgba(0,0,0,0.35))';
  const pic = (src) => cur.video
    ? <OffthreadVideo src={staticFile(src)} muted style={{width: w, height: h, display: 'block'}} />
    : <Img src={staticFile(src)} style={{width: w, height: h, display: 'block', filter: picFilter}} />;
  return (
    <div style={{position: 'absolute', left: x - w / 2 + dxw * W + wb.x * W + jolt, top: y - h + dyw * H + wb.y * H, width: w, height: h,
      transform: `rotate(${rot}deg) scaleX(${L.flip ? -1 : 1})`, transformOrigin: '50% 100%', opacity: op, filter: filters || undefined}}>
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${wb.r}deg)`, transformOrigin: pv}}>
        {pic(cur.src)}
        {/* T4 local stretch: a feathered copy of one region, scaled about its centre; everything else stays still */}
        {(L.stretch || []).map((s, i) => {
          const a = pulse(f - s.f, s.n, s.snap ?? 3);
          if (!a) return null;
          const [x0, y0, x1, y1] = s.region, cx = (x0 + x1) / 2 * w, cy = (y0 + y1) / 2 * h, rx = (x1 - x0) / 2 * w, ry = (y1 - y0) / 2 * h;
          const mask = `radial-gradient(ellipse ${rx * 1.2}px ${ry * 1.2}px at ${cx}px ${cy}px, #000 72%, transparent 100%)`;
          return (
            <div key={i} style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, WebkitMaskImage: mask, maskImage: mask,
              transform: `translate(${(s.dx || 0) * w * a}px, ${(s.dy || 0) * h * a}px) scale(${1 + (s.sx - 1) * a}, ${1 + (s.sy - 1) * a})`}}>
              {pic(cur.src)}
            </div>
          );
        })}
        {expr !== 'none' && faces.length > 0 && (
          <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            {faces.map((fc, i) => {
              if (!fc) return null;
              const e = Array.isArray(expr) ? expr[i] || expr[0] : expr;
              const m = Array.isArray(mouth) ? mouth[i] : mouth;
              return <FaceOverlay key={i} face={fc} expr={e} style={eyeStyle} frame={f} fps={fps} seed={(L.seed || 1) * 31 + i} scale={scale} mouth={m && m !== 'none' ? m : null} />;
            })}
          </svg>
        )}
      </div>
    </div>
  );
};

// T11 light at frame f: brightness multiplier, white flash, grade ramp target
const lightAt = (S, f) => {
  let bri = 1, white = 0, ramp = null;
  for (const l of S.light || []) {
    const k = f - l.f;
    if (k < 0) continue;
    if (l.type === 'dim') bri *= lerp(1, l.amt ?? 0.6, EASE.inout(clamp01(k / Math.max(1, l.n))));
    else if (l.type === 'glow' && k < 6) bri *= 1 + (l.amt ?? 0.65) * Math.sin(Math.PI * k / 6);
    else if (l.type === 'flicker' && k < (l.n || 1e9)) bri *= 1 - (l.amt ?? 0.12) * Math.max(0, Math.sin(k * 2.3) * Math.sin(k * 0.71 + 1));
    else if (l.type === 'blink' && k < 3) bri *= 1 - (l.amt ?? 0.5);
    else if (l.type === 'flash' && k < 8) white = Math.max(white, 0.95 * (1 - k / 8));
    else if (l.type === 'ramp') ramp = {to: l.to, t: EASE.inout(clamp01(k / Math.max(1, l.n)))};
  }
  return {bri, white, ramp};
};

const Shot = ({S, eyeStyle}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [cx, cy, z0] = track(S.cam, f);
  let z = z0;
  for (const p of S.punches || []) z *= 1 + (p.amt ?? 0.14) * interpolate(f, [p.f, p.f + 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const shake = (S.shake || []).reduce((acc, s) => {
    const k = f - s.f; if (k < 0 || k > s.dur) return acc;
    const a = s.amt * (1 - k / s.dur);
    return [acc[0] + Math.sin(k * 2.7) * a, acc[1] + Math.cos(k * 3.3) * a];
  }, [0, 0]);
  // whip-in at the cut, and whole-frame jolts / punch smears inside the shot (T13)
  let wx = 0, blurPx = 0, blurDir = 'h';
  if (S.join === 'whip') { const k = interpolate(f, [0, 6], [1, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}); wx = k * W * 0.45 * (S.whipDir || 1); blurPx = k * 60; }
  for (const j of S.jolts || []) if (f >= j.f && f < j.f + j.n) { const k = 1 - (f - j.f) / j.n; wx += (j.side || 1) * 0.03 * W * k; blurPx = Math.max(blurPx, 50 * k); blurDir = j.dir || 'h'; }
  for (const p of S.punches || []) if (f >= p.f && f < p.f + 2) blurPx = Math.max(blurPx, 22);
  const L8 = lightAt(S, f);
  let g = GRADES[S.grade] || GRADES.warm;
  if (L8.ramp) g = mixGrade(g, GRADES[L8.ramp.to] || g, L8.ramp.t);
  const [sat, con, sep, bri0, tint] = g;
  const gradeFilter = `saturate(${sat}) contrast(${con}) sepia(${sep}) brightness(${bri0 * L8.bri})`;
  const blur = blurId(blurPx, blurDir);
  const camT = (zz) => `translate(${W / 2 + shake[0] + wx}px, ${H / 2 + shake[1]}px) scale(${zz}) translate(${-cx}px, ${-cy}px)`;
  const set = track(S.setSwap, f) || S.set;   // off <-> on or before/after swaps of the background (T11)
  const back = (S.layers || []).filter((L) => !L.fg).sort((a, b) => (a.zi ?? a.y) - (b.zi ?? b.y));
  const fore = (S.layers || []).filter((L) => L.fg);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: `${gradeFilter}${blur ? ` url(#${blur})` : ''}`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: camT(z), transformOrigin: '0 0'}}>
          {set && <SetImg set={set} />}
          {back.map((L, i) => <Layer key={i} L={L} f={f} fps={fps} eyeStyle={eyeStyle} />)}
          <Graphics S={S} f={f} fps={fps} />
          <Sprites S={S} f={f} fps={fps} />
        </div>
        {/* foreground layer: pushed 2 %/s faster than the plate, softly out of focus (parallax) */}
        {fore.length > 0 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: camT(z * (1 + 0.02 * f / fps)), transformOrigin: '0 0', filter: 'blur(3px)'}}>
            {fore.map((L, i) => <Layer key={i} L={L} f={f} fps={fps} eyeStyle={eyeStyle} />)}
          </div>
        )}
        {tint[3] > 0 && <AbsoluteFill style={{background: `rgba(${tint[0]},${tint[1]},${tint[2]},${tint[3]})`, mixBlendMode: 'soft-light'}} />}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 62% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <Stamps S={S} f={f} />
      {L8.white > 0 && <AbsoluteFill style={{background: '#fff', opacity: L8.white}} />}
    </AbsoluteFill>
  );
};

// the set covers the 1080x1920 frame (cover-fit), with 6 % bleed so camera moves never show an edge
const SetImg = ({set}) => {
  const s = Math.max(W / set.iw, H / set.ih) * 1.06;
  const w = set.iw * s, h = set.ih * s;
  return <Img src={staticFile(set.src)} style={{position: 'absolute', left: (W - w) / 2, top: (H - h) / 2, width: w, height: h}} />;
};

export const Short = ({plan}) => {
  if (!plan) return <AbsoluteFill style={{background: '#222'}} />;
  const eyeStyle = plan.look?.eyes || 'C';
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        {/* GPT Image cut-outs come out ~99 % opaque with a faint haze: make the body solid and the haze clear */}
        <filter id="solidAlpha" colorInterpolationFilters="sRGB">
          <feComponentTransfer><feFuncA type="linear" slope="1.06" intercept="-0.02" /></feComponentTransfer>
        </filter>
        {/* directional blurs for smears and fast moves: 3 strengths each way */}
        {[['H', 1, '10 0'], ['H', 2, '22 0'], ['H', 3, '38 0'], ['V', 1, '0 10'], ['V', 2, '0 22'], ['V', 3, '0 38']].map(([d, n, sd]) => (
          <filter key={d + n} id={`mb${d}${n}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={sd} /></filter>
        ))}
      </svg>
      {plan.shots.map((S) => (
        <Sequence key={S.id} from={S.from} durationInFrames={S.dur} name={S.id}>
          <Shot S={S} eyeStyle={eyeStyle} />
        </Sequence>
      ))}
      {plan.captions !== false && <Caption words={plan.words} look={plan.look} />}
      {plan.audio?.voice && <Audio src={staticFile(plan.audio.voice)} />}
      {plan.audio?.music && <Audio src={staticFile(plan.audio.music.src)} volume={plan.audio.music.volume ?? 0.12} loop />}
      {(plan.audio?.sfx || []).map((s, i) => (
        <Sequence key={'sfx' + i} from={s.f} durationInFrames={s.dur || 90}>
          <Audio src={staticFile(s.src)} volume={s.volume ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
