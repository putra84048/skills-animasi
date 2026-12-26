import React from 'react';
import {AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {HERO, RigPose, TubeRig, WRONG, ikArm, joints, legDrop, lerpPose, solve} from './TubeRig';
import {Pt, clamp, easeIn, easeInOut, easeOut, lerp, rad, rand} from './lib';
import * as S from './shorts/01-same-ramp/story';

const FPS = 30;
const PW = 1080, PH = 960;
const D = S.D;
const MONO = 'JBMono';
type PanelId = 'top' | 'bottom';

const fontCss = `
@font-face{font-family:${MONO};font-weight:700;src:url(${staticFile('fonts/jetbrains-mono-latin-700-normal.woff2')}) format('woff2');}
@font-face{font-family:${MONO};font-weight:800;src:url(${staticFile('fonts/jetbrains-mono-latin-800-normal.woff2')}) format('woff2');}`;

const toPanel = (p: PanelId, x: number, y: number): Pt => {
  const v = S.VIEW[p];
  return [540 + (x - 540) * v.s, 480 + (y - 480) * v.s + v.dy];
};

// ---------- poses ----------
const SOLVED: Record<string, RigPose> = Object.fromEntries(Object.entries(S.POSES).map(([k, p]) => [k, solve(p)]));
// skill §5: each key's start (t - dur) must be at or after the previous key's t
for (const [id, keys] of Object.entries(S.TRACKS)) {
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (!SOLVED[k.pose]) throw new Error(`unknown pose ${k.pose}`);
    if (k.t - (k.dur ?? 0.27) < keys[i - 1].t - 1e-6) throw new Error(`${id} key ${i} (${k.pose} @${k.t}) starts before the previous key ends`);
  }
}
const rigAt = (keys: S.Key[], t: number, seed: number): RigPose => {
  let pose = SOLVED[keys[0].pose];
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const d = k.dur ?? 0.27;
    const p = easeInOut((t - (k.t - d)) / d);
    if (p <= 0) break;
    pose = lerpPose(pose, SOLVED[k.pose], p);
  }
  const sw = Math.sin((2 * Math.PI * t) / 2.3 + seed);
  return {...pose, torso: pose.torso + 1.6 * sw, neck: (pose.neck ?? pose.torso) + 1.6 * sw + 3 * Math.sin((2 * Math.PI * t) / 3.4 + seed), farm: pose.farm + 1.5 * sw};
};

// ---------- whiteboard (top panel) ----------
const BW = 2.45 * D, BH = 1.85 * D;
const strokeLen = (pts: Pt[]) => pts.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
const along = (pts: Pt[], q: number): Pt => {
  const total = strokeLen(pts);
  let left = q * total;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (left <= seg || i === pts.length - 1) {
      const f = seg ? clamp(left / seg) : 1;
      return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)];
    }
    left -= seg;
  }
  return pts[pts.length - 1];
};
const textW = (s: string) => s.length * 0.115;
type Ev = {t0: number; t1: number; at: (q: number) => Pt; tool: 'marker' | 'eraser'};
const eraserPath = (q: number): Pt => [0.5 + 0.36 * Math.sin(q * 22), 0.18 + 0.64 * q];
const EVENTS: Ev[] = [
  ...S.STROKES.map((s): Ev => ({
    t0: s.t0, t1: s.t1, tool: 'marker',
    at: s.pts ? (q) => along(s.pts!, q) : (q) => [s.at![0] + textW(s.text!) * q, s.at![1] - 0.04],
  })),
  ...S.ERASES.map((e): Ev => ({t0: e.t0, t1: e.t1, tool: 'eraser', at: eraserPath})),
].sort((a, b) => a.t0 - b.t0);
const penBoard = (t: number): {uv: Pt; tool: 'marker' | 'eraser'} => {
  const cur = EVENTS.find((e) => t >= e.t0 && t <= e.t1);
  if (cur) return {uv: cur.at(clamp((t - cur.t0) / (cur.t1 - cur.t0))), tool: cur.tool};
  const prev = [...EVENTS].reverse().find((e) => e.t1 < t);
  const next = EVENTS.find((e) => e.t0 > t);
  if (!prev && next) return {uv: next.at(0), tool: next.tool};
  if (prev && !next) return {uv: prev.at(1), tool: prev.tool};
  const a = prev!.at(1), b = next!.at(0);
  const p = easeInOut((t - prev!.t1) / (next!.t0 - prev!.t1));
  return {uv: [lerp(a[0], b[0], p), lerp(a[1], b[1], p)], tool: p < 0.5 ? prev!.tool : next!.tool};
};
const ikWeight = (t: number) => {
  for (const [a, b] of S.IK_WINDOWS) if (t >= a && t <= b) return Math.min(easeInOut((t - a) / 0.15), easeInOut((b - t) / 0.15));
  return 0;
};

const boardX = (t: number, hipX: number) => {
  const x0 = hipX + 0.4 * D;
  const off = -(x0 + BW + 80);
  return x0 + off * (1 - easeOut((t - S.BOARD.rollFrom) / (S.BOARD.rollTo - S.BOARD.rollFrom)));
};

// ---------- small helpers ----------
const fl = (t: number, seed: number) =>
  1 - 0.05 * (0.5 + 0.5 * Math.sin(t * 17.3 + seed)) * (0.5 + 0.5 * Math.sin(t * 5.1 + 1)) - ((t * 0.37 + seed * 0.21) % 1 < 0.025 ? 0.22 : 0) - ((t * 0.61 + 0.5) % 1 < 0.015 ? 0.12 : 0);
const G = 2600;
const lineAt = (states: S.LineState[], t: number) => {
  let cur = states[0], prev = states[0];
  for (const s of states) {
    if (s.t > t) break;
    prev = cur;
    cur = s;
  }
  return {cur, prev, since: t - cur.t};
};
const rodGeom = (grip: Pt, ang: number, bend: number) => {
  const L = 3.3 * D;
  const d: Pt = [Math.cos(rad(ang)), Math.sin(rad(ang))];
  const ta = ang + bend * 24;
  const tip: Pt = [grip[0] + Math.cos(rad(ta)) * L, grip[1] + Math.sin(rad(ta)) * L];
  const ctrl: Pt = [grip[0] + d[0] * L * 0.55, grip[1] + d[1] * L * 0.55];
  const butt: Pt = [grip[0] - d[0] * 0.45 * D, grip[1] - d[1] * 0.45 * D];
  return {tip, ctrl, butt, grip};
};
const Rod: React.FC<{g: ReturnType<typeof rodGeom>}> = ({g}) => (
  <g strokeLinecap="round" fill="none">
    <path d={`M${g.grip.join(' ')} Q${g.ctrl.join(' ')} ${g.tip.join(' ')}`} stroke="#0b0b0b" strokeWidth={5} />
    <path d={`M${g.grip.join(' ')} Q${g.ctrl.join(' ')} ${g.tip.join(' ')}`} stroke="#3c4250" strokeWidth={2.4} />
    <path d={`M${g.butt.join(' ')} L${g.grip.join(' ')}`} stroke="#0b0b0b" strokeWidth={10} />
    <path d={`M${g.butt.join(' ')} L${g.grip.join(' ')}`} stroke="#2a2f38" strokeWidth={6} />
  </g>
);

const Bubble: React.FC<{x: number; y: number; text: string; a: number}> = ({x, y, text, a}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -100%)', opacity: a}}>
    <div style={{background: '#0b0b0b', border: '2px solid #d8d8d8', borderRadius: 12, padding: '10px 18px', font: `700 30px ${MONO}`, color: '#f3f3f3', letterSpacing: '0.04em', whiteSpace: 'nowrap'}}>{text}</div>
    <div style={{position: 'absolute', left: '50%', bottom: -11, marginLeft: -9, width: 0, height: 0, borderLeft: '9px solid transparent', borderRight: '9px solid transparent', borderTop: '12px solid #d8d8d8'}} />
  </div>
);

const FISH_AR = 688 / 1024; // fish.png: head left, tail lower right
const FishImg: React.FC<{c: Pt; w: number; rot: number; glow?: boolean; z?: number}> = ({c, w, rot, glow}) => (
  <Img src={staticFile('props/fish.png')} style={{position: 'absolute', left: c[0] - w / 2, top: c[1] - (w * FISH_AR) / 2, width: w, height: w * FISH_AR, transform: `rotate(${rot}deg)`, filter: glow ? 'drop-shadow(0 0 8px rgba(207,224,255,0.35))' : undefined}} />
);

const Puff: React.FC<{at: Pt; age: number; spread?: number; n?: number; seed?: number}> = ({at, age, spread = 1, n = 9, seed = 0}) => {
  if (age < 0 || age > 0.7) return null;
  const e = easeOut(age / 0.7);
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const ang = Math.PI + (i / (n - 1)) * Math.PI + (rand(i + seed) - 0.5) * 0.4;
        const dist = (24 + rand(i + seed + 30) * 40) * spread * e;
        const sz = (8 + rand(i + seed + 60) * 10) * (0.6 + e);
        return <div key={i} style={{position: 'absolute', left: at[0] + Math.cos(ang) * dist * 1.6 - sz / 2, top: at[1] + Math.sin(ang) * dist * 0.5 - sz / 2, width: sz, height: sz, borderRadius: sz, background: 'rgba(205,214,228,0.55)', opacity: (1 - e) * 0.8, filter: 'blur(2px)'}} />;
      })}
    </>
  );
};

const Drops: React.FC<{at: Pt; age: number; n: number; power?: number; seed?: number}> = ({at, age, n, power = 1, seed = 0}) => {
  if (age < 0 || age > 1.1) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const vx = (rand(i + seed) - 0.5) * 320 * power;
        const vy = -(300 + rand(i + seed + 40) * 320) * power;
        const x = at[0] + vx * age;
        const y = at[1] + vy * age + 0.5 * G * age * age;
        if (y > at[1] + 4 && age > 0.05) return null;
        const sz = 4 + rand(i + seed + 80) * 3;
        return <div key={i} style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, borderRadius: sz, background: '#eef3ff', opacity: 0.9}} />;
      })}
    </>
  );
};

const Ripple: React.FC<{at: Pt; age: number; s: number}> = ({at, age, s}) => {
  if (age < 0 || age > 1.05) return null;
  return (
    <>
      {[0, 0.25].map((d, i) => {
        const a = clamp((age - d) / 0.8);
        if (a <= 0 || a >= 1) return null;
        const w = (16 + 120 * a) * s / 1.35, h = (4 + 28 * a) * s / 1.35;
        return <div key={i} style={{position: 'absolute', left: at[0] - w / 2, top: at[1] - h / 2, width: w, height: h, borderRadius: '50%', border: '2px solid rgba(230,238,255,0.6)', opacity: 1 - a}} />;
      })}
    </>
  );
};

// ---------- one panel ----------
const Panel: React.FC<{id: PanelId; t: number}> = ({id, t}) => {
  const v = S.VIEW[id];
  const seed = id === 'top' ? 0 : 1.7;
  const isTop = id === 'top';
  const [hipX, floorY] = toPanel(id, S.PLATE.figX, S.PLATE.floor);
  let pose = rigAt(S.TRACKS[id], t, seed);
  const hipY0 = (p: RigPose) => floorY - Math.max(0.22, legDrop(p)) * D;

  // overthinker's arm follows the pen on the board (IK), body leans toward far strokes
  const bx = boardX(t, hipX);
  const faceTop = floorY - 5.75 * D;
  const pen = penBoard(t);
  const penPx: Pt = [bx + pen.uv[0] * BW, faceTop + pen.uv[1] * BH];
  const w = isTop ? ikWeight(t) : 0;
  if (w > 0) {
    const lean = -78 + 16 * clamp((penPx[0] - (hipX + 1.0 * D)) / (1.6 * D));
    const torso = lerp(pose.torso, lean, w);
    const hy = hipY0(pose);
    const sh: Pt = [hipX + Math.cos(rad(torso)) * 2.3 * D, hy + Math.sin(rad(torso)) * 2.3 * D];
    const target: Pt = pen.tool === 'marker' ? [penPx[0] - 0.24 * D, penPx[1] + 0.12 * D] : [penPx[0] - 0.1 * D, penPx[1] + 0.05 * D];
    const [u, f] = ikArm([(target[0] - sh[0]) / D, (target[1] - sh[1]) / D], false);
    pose = {...pose, torso, uarm: lerp(pose.uarm, u, w), farm: lerp(pose.farm, f, w)};
  }
  const hip: Pt = [hipX, hipY0(pose)];
  const j = joints(pose, hip, D);

  // rods
  const rockX = hipX + 4.7 * D;
  const inHand = rodGeom(j.hand, pose.rod ?? -40, pose.rodBend ?? 0.1);
  const placedButt: Pt = [rockX - 0.5 * D, floorY - 0.04 * D];
  const placedGrip: Pt = [placedButt[0] + Math.cos(rad(-40)) * 0.45 * D, placedButt[1] + Math.sin(rad(-40)) * 0.45 * D];
  let rodHand: ReturnType<typeof rodGeom> | null = inHand;
  let rodPlaced: ReturnType<typeof rodGeom> | null = null;
  if (isTop && t >= S.ROD_PLACE.from) {
    const p = easeInOut((t - S.ROD_PLACE.from) / (S.ROD_PLACE.to - S.ROD_PLACE.from));
    const g = rodGeom([lerp(j.hand[0], placedGrip[0], p), lerp(j.hand[1], placedGrip[1], p)], lerp(pose.rod ?? -40, -40, p), lerp(pose.rodBend ?? 0.1, 0.08, p));
    if (p < 1) rodHand = g;
    else {
      rodHand = null;
      rodPlaced = g;
    }
  }
  const tip = (rodPlaced ?? rodHand ?? inHand).tip;

  // fishing line, bobber, fish
  const bob = toPanel(id, S.PLATE.bob[0], S.PLATE.bob[1]);
  const bucket: Pt = [hipX - 1.55 * D, floorY];
  const mouth: Pt = [bucket[0], floorY - 0.95 * D];
  const L = lineAt(S.LINES[id], t);
  let end: Pt = [bob[0], bob[1] + 3 * Math.sin(t * 3 + seed)];
  let bobberShow = true, bobberDim = false;
  let flying: {c: Pt; rot: number; w: number} | null = null;
  const bigW = 2.5 * D;
  switch (L.cur.s) {
    case 'nibble':
      end = [bob[0], bob[1] + 9 * Math.max(0, Math.sin(L.since * 22)) * (L.since < 0.35 ? 1 : 0)];
      break;
    case 'plunge':
      end = [bob[0], bob[1] + 12 * easeOut(L.since / 0.1)];
      bobberDim = true;
      break;
    case 'flip': {
      const p = clamp(L.since / 0.45);
      const c: Pt = [lerp(bob[0], mouth[0], easeInOut(p)), lerp(bob[1], mouth[1] - 0.3 * D, easeInOut(p)) - 300 * Math.sin(Math.PI * p)];
      flying = {c, rot: -20 - 400 * p, w: 1.45 * D};
      end = c;
      bobberShow = false;
      break;
    }
    case 'hook':
      end = [mouth[0] + 6, mouth[1] - 0.2 * D];
      break;
    case 'cast': {
      const p = easeInOut(L.since / 0.2);
      end = [lerp(mouth[0], bob[0], p), lerp(mouth[1] - 0.2 * D, bob[1], p) - 170 * Math.sin(Math.PI * p)];
      break;
    }
    case 'fight':
      end = [bob[0] + 10 * Math.sin(L.since * 25), bob[1] + 16 + 6 * Math.sin(L.since * 17)];
      bobberShow = false;
      break;
    case 'leap': {
      const p = clamp(L.since / 0.4);
      const hang: Pt = [tip[0] + 8, tip[1] + 0.9 * D];
      const c: Pt = [lerp(bob[0], hang[0], easeInOut(p)), lerp(bob[1], hang[1], easeInOut(p)) - 240 * Math.sin(Math.PI * p)];
      flying = {c, rot: -40 + 125 * p, w: bigW};
      end = [c[0], c[1] - bigW * 0.25];
      bobberShow = false;
      break;
    }
    case 'hang': {
      const c: Pt = [tip[0] + 8 + 6 * Math.sin(t * 6), tip[1] + 0.9 * D];
      flying = {c, rot: 85 + 6 * Math.sin(t * 6), w: bigW};
      end = [c[0], c[1] - bigW * 0.32];
      bobberShow = false;
      break;
    }
  }
  const sag = L.cur.s === 'float' || L.cur.s === 'nibble' ? 26 : L.cur.s === 'fight' ? 0 : 8;
  const lineD = `M${tip.join(' ')} Q${(tip[0] + end[0]) / 2} ${Math.max(tip[1], end[1]) + sag} ${end.join(' ')}`;
  const caught = isTop ? 0 : S.CATCH.filter((c) => c <= t).length;

  // ripples / splashes from the action (skill §6.2)
  const ripples: number[] = [];
  const splash: {t: number; n: number; power: number}[] = [];
  if (isTop) ripples.push(4.8, 8.0);
  else {
    for (const c of S.CATCH) {
      ripples.push(c - 0.55, c + 0.25);
      splash.push({t: c - 0.45, n: 7, power: 0.8});
    }
    ripples.push(S.BIG.bite, 9.5, 9.75, S.BIG.leap);
    splash.push({t: 9.45, n: 5, power: 0.6}, {t: 9.7, n: 5, power: 0.6}, {t: S.BIG.leap, n: 12, power: 1.3});
  }

  // world-life values
  const f = fl(t, seed);
  const plateStyle: React.CSSProperties = {position: 'absolute', left: 540 - 540 * v.s, top: 480 - 480 * v.s + v.dy, width: PW * v.s, height: PH * v.s};
  const [mx, my] = toPanel(id, S.PLATE.lights[0][0], S.PLATE.lights[0][1]);
  const [lx, ly] = toPanel(id, S.PLATE.lights[1][0], S.PLATE.lights[1][1]);
  const moonBreath = 0.9 + 0.1 * Math.sin(t * 1.05 + 0.4);
  const skyBottom = toPanel(id, 0, 330)[1];
  const stars = Array.from({length: 10}, (_, i) => {
    const sx = 40 + rand(i + 100) * (PW - 80), sy = 20 + rand(i + 120) * Math.max(10, skyBottom - 20);
    if (sy < 0 || sy > PH) return null;
    const o = 0.35 + 0.65 * clamp(Math.sin(t * (2 * Math.PI) / (1.5 + rand(i + 7) * 2) + i));
    return <div key={'s' + i} style={{position: 'absolute', left: sx, top: sy, width: 3, height: 3, borderRadius: 2, background: '#fff', opacity: o * 0.85}} />;
  });
  const windows = S.PLATE.windows.map(([wx, wy], i) => {
    const [px, py] = toPanel(id, wx, wy);
    const b = 0.75 + 0.13 * Math.sin((t * 2 * Math.PI) / (3 + rand(i + 900) * 3) + i * 1.3) - ((t * 0.23 + i * 0.13) % 1 < 0.05 ? 0.3 : 0);
    return <div key={'w' + i} style={{position: 'absolute', left: px - 14 * v.s, top: py - 12 * v.s, width: 28 * v.s, height: 24 * v.s, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,200,130,0.55), rgba(255,200,130,0) 70%)', opacity: b}} />;
  });
  const waterY = (k: number, i: number) => {
    const band = rand(i + k) < 0.6 ? S.PLATE.waterBack : S.PLATE.waterFront;
    return toPanel(id, 0, band[0] + 6 + rand(i + k + 1) * (band[1] - band[0] - 12))[1];
  };
  const drift = Array.from({length: 22}, (_, i) => {
    const gy = waterY(500, i);
    const gx = ((rand(i + 510) * 1300 - t * (10 + rand(i + 520) * 10)) % 1300 + 1300) % 1300 - 110;
    const o = clamp(Math.sin(t * (1 + rand(i + 530) * 2) + i * 2.3)) * 0.45;
    return <div key={'d' + i} style={{position: 'absolute', left: gx, top: gy, width: 10 + rand(i + 540) * 22, height: 2, background: '#dfe8ff', opacity: o, borderRadius: 1}} />;
  });
  const column = (x: number, n: number, k: number, warm: boolean, mult: number) =>
    Array.from({length: n}, (_, i) => {
      const gx = toPanel(id, x, 0)[0] + (rand(i + k) - 0.5) * 70 * v.s;
      const gy = waterY(k + 50, i);
      const o = clamp(Math.sin(t * (2 + rand(i + k + 3) * 3) + i * 1.7)) * 0.8 * mult;
      return <div key={'c' + k + i} style={{position: 'absolute', left: gx, top: gy, width: 6 + rand(i + k + 5) * 14, height: 2, background: warm ? '#ffe6c2' : '#f4f7ff', opacity: o, borderRadius: 1}} />;
    });
  const mist = [0, 1, 2].map((i) => {
    const x = ((t * (9 + i * 4) + i * 520) % 1700) - 450;
    const y = toPanel(id, 0, 520 + i * 45)[1];
    return <div key={'m' + i} style={{position: 'absolute', left: x, top: y - 45, width: 700, height: 90, borderRadius: '50%', background: 'rgba(205,218,240,0.09)', filter: 'blur(26px)'}} />;
  });
  const motes = Array.from({length: 30}, (_, i) => {
    const sp = 6 + rand(i + 700) * 8;
    const x = ((rand(i + 710) * 1200 + t * sp) % 1200) - 60;
    const y = rand(i + 720) * PH + 10 * Math.sin(t * (0.6 + rand(i + 730)) + i);
    const nearMoon = Math.exp(-Math.pow((x - toPanel(id, S.PLATE.moonPathX, 0)[0]) / 260, 2));
    const big = rand(i + 740) > 0.75;
    const sz = big ? 6 : 3 + rand(i + 750) * 2;
    const o = (0.18 + 0.35 * rand(i + 760) + 0.35 * nearMoon) * (0.6 + 0.4 * Math.sin(t * 2 + i));
    return <div key={'mo' + i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: sz, background: '#eef2ff', opacity: o, boxShadow: big ? '0 0 6px rgba(238,242,255,0.9)' : undefined}} />;
  });
  const wisps = [0, 1].map((i) => {
    const x = ((t * 6 + i * 300) % 900) - 300 + mx - 300;
    return <div key={'wi' + i} style={{position: 'absolute', left: x, top: my - 40 + i * 50, width: 360, height: 34, borderRadius: '50%', background: 'rgba(170,185,215,0.12)', filter: 'blur(14px)'}} />;
  });

  // sweat (overthinker under stress) and the snapped marker
  const sweat = isTop
    ? [7.0, 7.45, 7.9, 8.35, 8.8, 9.25].map((s0, i) => {
        const a = t - s0;
        if (a < 0 || a > 0.55) return null;
        const side = i % 2 ? 1 : -1;
        const x = j.head[0] + side * (0.45 * D + 60 * a);
        const y = j.head[1] - 0.2 * D - 120 * a + 0.5 * G * 0.35 * a * a;
        return <div key={'sw' + i} style={{position: 'absolute', left: x - 5, top: y - 7, width: 10, height: 14, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#cfe3ff', border: '2px solid #0b0b0b', opacity: 1 - clamp((a - 0.4) / 0.15)}} />;
      })
    : null;
  const snapAt: Pt = [bx + penBoard(S.SNAP).uv[0] * BW, faceTop + penBoard(S.SNAP).uv[1] * BH];
  const pieces = isTop && t >= S.SNAP
    ? [-1, 1].map((sd, i) => {
        let x = snapAt[0], y = snapAt[1], vx = sd * (130 + 60 * i), vy = -380;
        let rot = 0;
        const dt = 1 / 120;
        for (let tt = 0; tt < t - S.SNAP; tt += dt) {
          vy += G * dt;
          x += vx * dt;
          y += vy * dt;
          rot += sd * 900 * dt * (Math.abs(vx) > 5 ? 1 : 0);
          if (y > floorY - 4) {
            y = floorY - 4;
            vy = -vy * 0.35;
            vx *= 0.5;
            if (Math.abs(vy) < 40) vy = 0;
          }
        }
        return <div key={'pc' + i} style={{position: 'absolute', left: x - 9, top: y - 3, width: 18, height: 7, borderRadius: 3, background: i ? '#1d2b4a' : '#e9edf3', border: '2px solid #0b0b0b', transform: `rotate(${rot}deg)`}} />;
      })
    : null;

  // whiteboard drawing
  const fallP = easeIn((t - S.BOARD.fallFrom) / (S.BOARD.fallTo - S.BOARD.fallFrom));
  const bounce = t > S.BOARD.fallTo && t < S.BOARD.fallTo + 0.16 ? 0.06 * Math.sin((Math.PI * (t - S.BOARD.fallTo)) / 0.16) : 0;
  const sy = 1 - 0.8 * fallP + bounce; // ends as a flat slab on the ramp, still visible
  const wob = t > S.BOARD.rollTo ? 3 * Math.sin((t - S.BOARD.rollTo) * 18) * Math.exp(-(t - S.BOARD.rollTo) * 6) : 0;
  const rolling = t >= S.BOARD.rollFrom && t <= S.BOARD.rollTo;
  const wheelRot = (bx - hipX) * 3;
  const legSpread = 1 + 0.5 * fallP;
  const boardSvg = isTop && t >= S.BOARD.rollFrom - 0.01 ? (
    <g transform={`translate(${bx + BW / 2} ${floorY}) rotate(${wob}) scale(1 ${sy}) translate(${-(bx + BW / 2)} ${-floorY})`}>
      {/* A-frame legs + wheels */}
      {[0.18, 0.82].map((u, i) => {
        const top: Pt = [bx + u * BW, faceTop + BH - 4];
        const foot: Pt = [bx + BW / 2 + (u - 0.5) * BW * 1.25 * legSpread, floorY - 0.12 * D];
        return (
          <g key={i}>
            <path d={`M${top.join(' ')} L${foot.join(' ')}`} stroke="#0b0b0b" strokeWidth={8} strokeLinecap="round" />
            <path d={`M${top.join(' ')} L${foot.join(' ')}`} stroke="#8a919c" strokeWidth={4} strokeLinecap="round" />
            <circle cx={foot[0]} cy={foot[1]} r={0.12 * D} fill="#2a2f38" stroke="#0b0b0b" strokeWidth={3} />
            <path d={`M${foot[0] - 0.09 * D} ${foot[1]} L${foot[0] + 0.09 * D} ${foot[1]}`} stroke="#8a919c" strokeWidth={2} transform={`rotate(${wheelRot} ${foot[0]} ${foot[1]})`} />
          </g>
        );
      })}
      <path d={`M${bx + 0.1 * BW} ${faceTop + BH * 0.72} L${bx + 0.9 * BW} ${faceTop + BH * 0.72}`} stroke="none" />
      {/* the board */}
      <rect x={bx - 6} y={faceTop - 6} width={BW + 12} height={BH + 12} rx={4} fill="#7f8794" stroke="#0b0b0b" strokeWidth={4} />
      <rect x={bx} y={faceTop} width={BW} height={BH} fill="url(#bd)" />
      <rect x={bx + 0.1 * BW} y={faceTop + BH + 4} width={0.8 * BW} height={6} fill="#5f6672" stroke="#0b0b0b" strokeWidth={2} />
      {/* drawings */}
      {S.STROKES.map((s, i) => {
        if (t < s.t0) return null;
        const q = clamp((t - s.t0) / (s.t1 - s.t0));
        const er = s.gone !== undefined ? S.ERASES[s.gone] : null;
        const op = er ? 1 - 0.88 * clamp((t - er.t0) / (er.t1 - er.t0)) : 1;
        const col = s.color ?? '#1d2b4a';
        if (s.text) {
          const x0 = bx + s.at![0] * BW, y0 = faceTop + s.at![1] * BH;
          const cw = textW(s.text) * BW;
          return (
            <g key={i} opacity={op}>
              <clipPath id={`tc${i}`}>
                <rect x={x0 - 2} y={y0 - BH * 0.3} width={cw * q + 2} height={BH * 0.4} />
              </clipPath>
              <text x={x0} y={y0} clipPath={`url(#tc${i})`} style={{font: `700 ${BH * 0.2}px ${MONO}`}} fill={col}>{s.text}</text>
            </g>
          );
        }
        const pts = s.pts!.map(([u, vv]) => [bx + u * BW, faceTop + vv * BH] as Pt);
        const len = strokeLen(pts);
        return <path key={i} d={pts.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')} fill="none" stroke={col} strokeWidth={s.w ?? 4.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - q)} opacity={op} />;
      })}
    </g>
  ) : null;

  // bucket (both panels: identical at frame 0)
  const bw = 1.25 * D, bh = 0.95 * D;
  const bucketBack = <ellipse cx={bucket[0]} cy={floorY - bh} rx={bw / 2} ry={0.13 * D} fill="#14181e" stroke="#0b0b0b" strokeWidth={3} />;
  const bucketFront = (
    <g>
      <path d={`M${bucket[0] - bw / 2} ${floorY - bh} L${bucket[0] - bw * 0.4} ${floorY} L${bucket[0] + bw * 0.4} ${floorY} L${bucket[0] + bw / 2} ${floorY - bh} Q${bucket[0]} ${floorY - bh + 0.13 * D} ${bucket[0] - bw / 2} ${floorY - bh} Z`} fill="#4a525e" stroke="#0b0b0b" strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${bucket[0] - bw * 0.3} ${floorY - bh * 0.7} L${bucket[0] - bw * 0.26} ${floorY - bh * 0.15}`} stroke="#6d7684" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
  const bucketFish = Array.from({length: caught}, (_, i) => {
    const k = i % 5, layer = Math.floor(i / 5);
    const c: Pt = [bucket[0] + (k - 2) * 0.16 * D + (rand(i + 40) - 0.5) * 6, floorY - bh - 0.1 * D - layer * 0.25 * D - (k % 2) * 0.08 * D];
    return <FishImg key={'bf' + i} c={c} w={1.2 * D} rot={-125 + (rand(i + 50) - 0.5) * 40} />;
  });

  // rock (both panels)
  const rock = <path d={`M${rockX - 0.55 * D} ${floorY + 2} Q${rockX - 0.5 * D} ${floorY - 0.42 * D} ${rockX - 0.05 * D} ${floorY - 0.5 * D} Q${rockX + 0.45 * D} ${floorY - 0.45 * D} ${rockX + 0.55 * D} ${floorY + 2} Z`} fill="#3a404a" stroke="#0b0b0b" strokeWidth={4} />;

  // marker / eraser in the hand
  let tool: React.ReactNode = null;
  if (isTop && t >= 1.62 && t < S.SNAP) {
    const tipAt: Pt = w > 0.5 ? penPx : [j.hand[0] + Math.cos(rad(pose.farm)) * 0.32 * D, j.hand[1] + Math.sin(rad(pose.farm)) * 0.32 * D];
    if (pen.tool === 'eraser' && w > 0.5) {
      tool = <rect x={j.hand[0] - 0.05 * D} y={j.hand[1] - 0.16 * D} width={0.45 * D} height={0.24 * D} rx={4} fill="#2a2f38" stroke="#0b0b0b" strokeWidth={3} />;
    } else {
      tool = (
        <g strokeLinecap="round">
          <path d={`M${j.hand.join(' ')} L${tipAt.join(' ')}`} stroke="#0b0b0b" strokeWidth={10} />
          <path d={`M${j.hand.join(' ')} L${tipAt.join(' ')}`} stroke="#e9edf3" strokeWidth={6} />
          <circle cx={tipAt[0]} cy={tipAt[1]} r={3} fill="#1d2b4a" />
        </g>
      );
    }
  }

  const look = isTop ? WRONG : HERO;
  const figure = (
    <svg width={PW} height={PH} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: isTop ? undefined : 'drop-shadow(0 0 10px rgba(207,224,255,0.45))'}}>
      <TubeRig pose={pose} hip={hip} D={D} look={look} light={S.LIGHT} prop={rodHand ? <Rod g={rodHand} /> : null} front={tool} />
    </svg>
  );

  const bubbles = S.BUBBLES.filter((b) => b.panel === id && t >= b.t && t < b.t + b.dur + 0.15).map((b, i) => {
    const a = clamp((t - b.t) / (4 / FPS)) * clamp((b.t + b.dur + 0.13 - t) / (4 / FPS));
    const top = j.head[1] - D / 2 - 0.08 * D - 18;
    return <Bubble key={i} x={j.head[0] - 20} y={top} text={b.text} a={a} />;
  });

  return (
    <div style={{position: 'absolute', left: 0, top: isTop ? 0 : PH, width: PW, height: PH, overflow: 'hidden', background: '#000'}}>
      {S.USE_LOOP ? (
        <Loop durationInFrames={151}>
          <OffthreadVideo src={staticFile('worlds/' + S.PLATE.loop)} muted style={{...plateStyle, objectFit: 'fill'}} />
        </Loop>
      ) : (
        <Img src={staticFile('worlds/' + S.PLATE.world)} style={plateStyle} />
      )}
      {stars}
      {wisps}
      <div style={{position: 'absolute', left: mx - 150 * v.s, top: my - 150 * v.s, width: 300 * v.s, height: 300 * v.s, borderRadius: '50%', background: 'radial-gradient(circle, rgba(225,232,255,0.30), rgba(225,232,255,0) 68%)', opacity: moonBreath}} />
      <div style={{position: 'absolute', left: lx - 120, top: ly - 120, width: 240, height: 240, borderRadius: 120, background: 'radial-gradient(circle, rgba(255,214,160,0.35), rgba(255,214,160,0) 70%)', opacity: f}} />
      <div style={{position: 'absolute', left: lx - 90 * v.s, top: ly + 6, width: 180 * v.s, height: 110 * v.s, background: 'linear-gradient(rgba(255,214,160,0.16), rgba(255,214,160,0))', clipPath: 'polygon(44% 0, 56% 0, 100% 100%, 0 100%)', opacity: f}} />
      {windows}
      {mist}
      {drift}
      {column(S.PLATE.moonPathX, 18, 600, false, moonBreath)}
      {column(S.PLATE.lampPathX, 14, 650, true, f)}
      {ripples.map((r0, i) => <Ripple key={'r' + i} at={bob} age={t - r0} s={v.s} />)}
      <svg width={PW} height={PH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs>
          <linearGradient id="bd" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#dde3ec" />
            <stop offset="1" stopColor="#b9c1cd" />
          </linearGradient>
        </defs>
        {rock}
        {rodPlaced ? <Rod g={rodPlaced} /> : null}
        <path d={lineD} stroke="rgba(230,238,255,0.6)" strokeWidth={2} fill="none" />
        {bobberShow ? (
          <g opacity={bobberDim ? 0.55 : 1}>
            <circle cx={end[0]} cy={end[1]} r={8} fill="#0b0b0b" />
            <circle cx={end[0]} cy={end[1]} r={6} fill="#e0302a" />
            <rect x={end[0] - 6} y={end[1]} width={12} height={6} fill="#f3f3f3" />
          </g>
        ) : null}
        {boardSvg}
        {bucketBack}
      </svg>
      {bucketFish}
      <svg width={PW} height={PH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {bucketFront}
      </svg>
      {figure}
      {flying ? <FishImg c={flying.c} w={flying.w} rot={flying.rot} glow /> : null}
      {splash.map((s, i) => <Drops key={'sp' + i} at={bob} age={t - s.t} n={s.n} power={s.power} seed={i * 17} />)}
      {isTop ? <Puff at={[bx + BW / 2, floorY]} age={t - S.BOARD.rollTo} seed={3} /> : null}
      {isTop ? <Puff at={[bx + BW / 2, floorY]} age={t - S.BOARD.fallTo} spread={2} n={12} seed={9} /> : null}
      {isTop ? <Puff at={[hipX, floorY]} age={t - 10.5} seed={21} /> : null}
      {pieces}
      {sweat}
      {motes}
      {bubbles}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 65% at 50% 52%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.78) 100%)'}} />
      {rolling ? null : null}
    </div>
  );
};

const stepVal = (steps: [number, number][], t: number) => {
  let v = 0, since = 9;
  for (const [st, sv] of steps) if (st <= t) {
    v = sv;
    since = t - st;
  }
  return {v, since};
};

const Scoreboard: React.FC<{t: number; a: number}> = ({t, a}) => {
  const col = (side: 'top' | 'bottom', x: number) => {
    const c = S.COUNTER[side];
    const {v, since} = stepVal(c.steps, t);
    const flash = side === 'bottom' && since < 0.12 && t - since > 0;
    const [b0, b1] = S.COUNTER.blinkTop;
    const red = side === 'top' && t >= b0 && t <= b1 && Math.floor((t - b0) / 0.2) % 2 === 0;
    return (
      <div style={{position: 'absolute', left: x, top: 118, width: 340, marginLeft: -170, textAlign: 'center'}}>
        <div style={{font: `800 76px ${MONO}`, color: red ? '#ff4a4a' : flash ? '#b9d7ff' : '#f3f3f3', lineHeight: 1}}>{v}</div>
        <div style={{font: `800 24px ${MONO}`, color: '#d8d8d8', letterSpacing: '0.22em', marginTop: 12}}>{c.name}</div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a}}>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 76, textAlign: 'center', font: `700 19px ${MONO}`, color: '#8f8f8f', letterSpacing: '0.5em'}}>{S.COUNTER.title}</div>
      {col('top', 400)}
      {col('bottom', 680)}
    </div>
  );
};

const Grain: React.FC<{frame: number}> = ({frame}) => (
  <svg width={540} height={960} viewBox="0 0 540 960" style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, mixBlendMode: 'overlay', opacity: 0.38}}>
    <filter id={`gr${frame}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves={1} seed={frame} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={540} height={960} filter={`url(#gr${frame})`} />
  </svg>
);

export const StickShort: React.FC = () => {
  const frame = useCurrentFrame();
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    document.fonts.ready
      .then(() => Promise.all([document.fonts.load(`800 20px ${MONO}`), document.fonts.load(`700 20px ${MONO}`)]))
      .then(() => continueRender(handle));
  }, [handle]);
  const RW = 0.6, rwStart = S.DURATION - RW;
  const tReal = frame / FPS;
  let t = tReal;
  let rewinding = 0;
  if (S.REWIND && tReal > rwStart) {
    rewinding = clamp((tReal - rwStart) / (RW - 1 / FPS));
    t = rwStart * (1 - easeInOut(rewinding));
  }
  const hudA = tReal < S.END.at - 6 / FPS ? 1 : 1 - clamp((tReal - (S.END.at - 6 / FPS)) / (6 / FPS));
  const chars = Math.max(0, Math.floor((tReal - S.END.at) * FPS) + 1);
  const total = S.END.lines.join('').length;
  const endA = S.REWIND && tReal > rwStart ? 1 - clamp((tReal - rwStart) / 0.15) : 1;
  let idx = 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss}</style>
      <div style={{position: 'absolute', inset: 0, filter: rewinding > 0 ? `blur(${3 * Math.sin(Math.PI * rewinding)}px)` : undefined}}>
        <Panel id="top" t={t} />
        <Panel id="bottom" t={t} />
        <div style={{position: 'absolute', left: 0, top: PH - 1, width: 1080, height: 3, background: '#050505'}} />
        <Scoreboard t={t} a={rewinding > 0.5 ? 1 : hudA} />
      </div>
      {tReal >= S.END.at && endA > 0 ? (
        <div style={{position: 'absolute', left: 0, width: 1080, top: 110, textAlign: 'center', opacity: endA}}>
          {S.END.lines.map((ln, i) => (
            <div key={i} style={{font: `800 54px ${MONO}`, color: '#ffffff', letterSpacing: '0.06em', lineHeight: 1.25, textShadow: '0 0 18px rgba(0,0,0,0.9)', whiteSpace: 'pre'}}>
              {ln.split('').map((ch, k) => {
                const shown = idx++ < chars;
                return <span key={k} style={{color: shown ? '#ffffff' : 'transparent', textShadow: shown ? undefined : 'none'}}>{ch}</span>;
              })}
            </div>
          ))}
        </div>
      ) : null}
      <Grain frame={frame} />
      <Audio src={staticFile('music/bed.mp3')} volume={0.55} />
      {S.SFX.map((s, i) => (
        <Sequence key={i} from={Math.round(s.t * FPS)} durationInFrames={60}>
          <Audio src={staticFile('sfx/' + s.file)} volume={s.vol} />
        </Sequence>
      ))}
      {S.REWIND ? (
        <Sequence from={Math.round(rwStart * FPS)} durationInFrames={30}>
          <Audio src={staticFile('sfx/rewind.mp3')} volume={0.8} />
        </Sequence>
      ) : null}
      {Array.from({length: Math.ceil(total / 2)}, (_, i) => (
        <Sequence key={'k' + i} from={Math.round(S.END.at * FPS) + i * 2} durationInFrames={8}>
          <Audio src={staticFile('sfx/type.mp3')} volume={0.35} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
