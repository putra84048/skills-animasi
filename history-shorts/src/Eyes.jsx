// Cartoon eyes (and an optional mouth) drawn over a real face found by tools/faces.swift.
// Values measured on 16 faces in 4 Voggle Shorts (research/FRAME_MEASURES.md §2, user's choice 23 Nov 2026:
// "use the exact same as Voggle"):
//   eye width = 0.70 x the distance between the real eye centres; height/width 1.08 (surprised 1.4)
//   outline = 0.05 x eye width; pupil = 0.20 x eye width, solid black, converged at rest
//   expression = one straight lid line (white above it removed); no brows
//   blink = lid drops to 40 % for 3-4 frames every ~4-6 s (hard swap); pupils jump together every 3-5 s
//   mouths only when the plan asks (about 1 face shot in 4): black outline, dark inside, red tongue / teeth
// Under each cartoon eye a skin-coloured patch covers the real eye, so nothing real shows above a lid line.
import React from 'react';

// lid: fraction of eye height removed from the top (0 = open); tilt: degrees, + = low on the NOSE side (angry),
// - = low on the OUTER side (sad); h: height/width; look: pupil offset [-1..1] (null = converged rest);
// one: lid on one eye only (sceptical)
export const EXPR = {
  neutral:   {lid: 0,    tilt: 0,   h: 1.08, look: null},
  bored:     {lid: 0.4,  tilt: 0,   h: 1.08, look: null},
  deadpan:   {lid: 0.4,  tilt: 0,   h: 1.08, look: [0, 0.1]},
  surprised: {lid: 0,    tilt: 0,   h: 1.4,  look: [0, 0], pupil: 0.85},
  shocked:   {lid: 0,    tilt: 0,   h: 1.5,  look: [0, 0], pupil: 0.7},
  angry:     {lid: 0.38, tilt: 22,  h: 1.0,  look: [0, 0.15]},
  sad:       {lid: 0.3,  tilt: -27, h: 1.05, look: [0, 0.45]},
  sceptical: {lid: 0.45, tilt: 8,   h: 1.08, look: [0.5, 0], one: true},
  sideeye:   {lid: 0.35, tilt: 0,   h: 1.08, look: [-0.8, 0]},
  sly:       {lid: 0.42, tilt: 10,  h: 1.0,  look: [0.8, 0]},
  happy:     {lid: 0.15, tilt: -8,  h: 1.0,  look: [0, -0.1]},
  worried:   {lid: 0.15, tilt: -20, h: 1.15, look: [-0.4, 0.2]},
  asleep:    {lid: 1,    tilt: 0,   h: 1.0,  look: null},
  dead:      {lid: 0,    tilt: 0,   h: 1.08, look: [0, 0], cross: true},
};
// older names used in early plans
EXPR.smug = EXPR.sly; EXPR.dazed = EXPR.surprised;

const INK = '#0b0b0b', WHITE = '#f6f5f0';
const rnd = (seed) => { let s = Math.floor(seed) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

// slightly irregular rounded blob (squircle-ish), deterministic per seed
const blob = (rx, ry, seed) => {
  const r = rnd(seed); const n = 12; const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const k = 1 + (r() - 0.5) * 0.06;                       // ±3 % hand-drawn wobble
    const sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.8); // squarer than an ellipse
    pts.push([sq(c) * rx * k, sq(s) * ry * k]);
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  return d + ' Z';
};

// timeline of blinks and pupil jumps for one face (hard swaps, no in-betweens)
const life = (frame, fps, seed) => {
  const r = rnd(seed * 7919 + 13);
  let blink = false, t = (1 + r() * 3) * fps;
  // idle blinks every 4-6 s (Voggle's eyes act on words; ours blinked 50 times a minute: MOTION_GAP row 12)
  while (t <= frame) { if (frame - t < 3 + Math.round(r())) { blink = true; break; } t += (4 + r() * 2) * fps; }
  const r2 = rnd(seed * 104729 + 7);
  let look = null, u = (1 + r2() * 2) * fps, k = 0;
  const looks = [null, [-0.7, 0.1], [0.7, 0.1], [0, 0.5], null, [0.6, -0.3]];
  while (u <= frame) { k++; u += (3 + r2() * 2) * fps; }
  look = looks[(k + Math.floor(seed)) % looks.length];
  return {blink, look: k === 0 ? null : look};
};

// one eye at the origin; side -1 = picture-left eye, +1 = picture-right eye
const Eye = ({w, ex, side, blink, look, seed, id}) => {
  const h = w * ex.h, rx = w / 2, ry = h / 2;
  const ol = w * 0.05, pr = w * 0.10 * (ex.pupil || 1);
  const lidOn = !(ex.one && side < 0);
  const lid = Math.max(lidOn ? ex.lid : 0, blink ? 0.4 : 0);
  const d = blob(rx, ry, seed);
  // converged rest: picture-left eye's pupil at 0.70 of its width, picture-right eye's at 0.25 (towards the nose)
  const lk = look || ex.look || [side < 0 ? 0.4 : -0.5, 0];
  const px = lk[0] * (rx - pr - ol);
  // keep the pupil below the lid line (measured: lidded eyes look out from under the lid)
  const py = Math.max(lk[1] * (ry - pr - ol), Math.min(ry - pr - ol, -ry + lid * h + pr * 1.15));
  const tilt = ex.tilt * -side;           // + tilt = low on the nose side
  const lidY = -ry + lid * h;
  const clip = `ec-${id}`, cut = `lc-${id}`;
  return (
    <g>
      <defs>
        <clipPath id={clip}><path d={d} /></clipPath>
        {/* everything BELOW the lid line survives */}
        <clipPath id={cut}><rect transform={`rotate(${tilt})`} x={-w * 2} y={lidY} width={w * 4} height={w * 4} /></clipPath>
      </defs>
      {lid < 0.999 ? (
        <g clipPath={lid > 0.001 ? `url(#${cut})` : undefined}>
          <path d={d} fill={WHITE} />
          <g clipPath={`url(#${clip})`}>
            {ex.cross ? (
              <g stroke={INK} strokeWidth={w * 0.1} strokeLinecap="round">
                <line x1={-rx * 0.45} y1={-ry * 0.45} x2={rx * 0.45} y2={ry * 0.45} />
                <line x1={rx * 0.45} y1={-ry * 0.45} x2={-rx * 0.45} y2={ry * 0.45} />
              </g>
            ) : <circle cx={px} cy={py} r={pr} fill={INK} />}
          </g>
          <path d={d} fill="none" stroke={INK} strokeWidth={ol} />
          {lid > 0.001 && <g clipPath={`url(#${clip})`}><line transform={`rotate(${tilt})`} x1={-w} y1={lidY} x2={w} y2={lidY} stroke={INK} strokeWidth={ol * 1.6} /></g>}
        </g>
      ) : (
        <g transform={`rotate(${tilt})`}><line x1={-rx * 0.95} y1={ry * 0.1} x2={rx * 0.95} y2={ry * 0.1} stroke={INK} strokeWidth={ol * 1.3} strokeLinecap="round" /></g>
      )}
    </g>
  );
};

// mouths: only when asked. Black outline like the eyes; dark inside; red tongue / white teeth
const Mouth = ({shape, w}) => {
  const ol = Math.max(1.5, w * 0.06);
  const inside = '#1a0606', tongue = '#d9435a';
  if (shape === 'laugh' || shape === 'grin') {
    const d = `M ${-w / 2} ${-w * 0.08} L ${w / 2} ${-w * 0.08} Q ${w * 0.46} ${w * 0.5} 0 ${w * 0.5} Q ${-w * 0.46} ${w * 0.5} ${-w / 2} ${-w * 0.08} Z`;
    return <g><path d={d} fill={inside} /><clipPath id="mcl"><path d={d} /></clipPath><ellipse cx={0} cy={w * 0.48} rx={w * 0.28} ry={w * 0.2} fill={tongue} clipPath="url(#mcl)" /><path d={d} fill="none" stroke={INK} strokeWidth={ol} strokeLinejoin="round" /></g>;
  }
  if (shape === 'o' || shape === 'shocked') {
    return <g><ellipse rx={w * 0.26} ry={w * 0.34} fill={inside} stroke={INK} strokeWidth={ol} /><rect x={-w * 0.2} y={-w * 0.28} width={w * 0.4} height={w * 0.1} fill="#fff" /><ellipse cy={w * 0.2} rx={w * 0.16} ry={w * 0.09} fill={tongue} /></g>;
  }
  if (shape === 'teeth') {
    const W = w * 0.9, H = w * 0.32;
    return <g><rect x={-W / 2} y={-H / 2} width={W} height={H} rx={H * 0.3} fill="#fff" stroke={INK} strokeWidth={ol} />{[-0.25, 0, 0.25].map((k) => <line key={k} x1={k * W} y1={-H / 2} x2={k * W} y2={H / 2} stroke={INK} strokeWidth={ol * 0.7} />)}<line x1={-W / 2} y1={0} x2={W / 2} y2={0} stroke={INK} strokeWidth={ol * 0.7} /></g>;
  }
  if (shape === 'frown') return <path d={`M ${-w * 0.4} ${w * 0.12} Q 0 ${-w * 0.2} ${w * 0.4} ${w * 0.12}`} fill="none" stroke={INK} strokeWidth={ol * 1.4} strokeLinecap="round" />;
  if (shape === 'flat') return <line x1={-w * 0.3} y1={0} x2={w * 0.3} y2={0} stroke={INK} strokeWidth={ol * 1.4} strokeLinecap="round" />;
  if (shape === 'wavy') return <path d={`M ${-w * 0.4} 0 q ${w * 0.13} ${-w * 0.12} ${w * 0.27} 0 t ${w * 0.27} 0 t ${w * 0.27} 0`} fill="none" stroke={INK} strokeWidth={ol * 1.3} strokeLinecap="round" />;
  return null;
};

// face: {leftEye, rightEye, eyeGap, eyeWidth, mouth, mouthWidth, roll, skin} in the picture's pixels; scale = picture -> layer px
export const FaceOverlay = ({face, expr = 'neutral', frame, fps, seed = 1, scale = 1, mouth}) => {
  const ex = EXPR[expr] || EXPR.neutral;
  const gap = face.eyeGap * scale;
  const w = gap * 0.70;
  const cx = ((face.leftEye.x + face.rightEye.x) / 2) * scale, cy = ((face.leftEye.y + face.rightEye.y) / 2) * scale;
  const {blink, look} = ex.lid >= 1 ? {blink: false, look: null} : life(frame, fps, seed);
  const skin = face.skin ? `rgb(${face.skin[0]},${face.skin[1]},${face.skin[2]})` : '#b98f78';
  const realW = Math.max(face.eyeWidth * scale, gap * 0.4);
  const id = `f${seed}`;
  const mw = Math.max(face.mouthWidth * scale, gap * 0.7);
  return (
    <g>
      <defs><filter id={`soft-${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={realW * 0.12} /></filter></defs>
      <g transform={`translate(${cx} ${cy}) rotate(${face.roll || 0})`}>
        {/* skin patch over the real eyes */}
        <g filter={`url(#soft-${id})`}>
          {[-1, 1].map((s) => <ellipse key={s} cx={s * gap / 2} cy={0} rx={realW * 0.75} ry={realW * 0.55} fill={skin} />)}
        </g>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * gap / 2} 0)`}>
            <Eye w={w} ex={ex} side={s} blink={blink} look={look} seed={seed * 3 + (s + 1)} id={`${id}${s}`} />
          </g>
        ))}
      </g>
      {mouth && <g transform={`translate(${face.mouth.x * scale} ${face.mouth.y * scale}) rotate(${face.roll || 0})`}><Mouth shape={mouth} w={mw} /></g>}
    </g>
  );
};
