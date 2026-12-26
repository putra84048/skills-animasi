import React from 'react';
import {Pt, clamp, deg, lerp, rad} from './lib';

// A pose is absolute joint angles in degrees (0 = right, -90 = up, 90 = down).
// `reach` / `reach2` (optional): hand targets relative to the shoulder, in head diameters D;
// they are solved into uarm/farm (uarm2/farm2) by two-bone IK before tweening.
export type RigPose = {
  torso: number; neck?: number; uarm: number; farm: number; uarm2?: number; farm2?: number;
  thigh: number; shin: number; thigh2?: number; shin2?: number; rod?: number; rodBend?: number;
  reach?: Pt; reach2?: Pt; elbowUp?: boolean; elbowUp2?: boolean;
};

// standing-story bones (skill §4): ~6.5 heads tall
export const BONES = {torso: 2.3, uarm: 1.05, farm: 0.98, thigh: 1.55, shin: 1.5, neck: 0.62};

const dirOf = (d: number): Pt => [Math.cos(rad(d)), Math.sin(rad(d))];
const add = (a: Pt, d: number, len: number): Pt => {
  const [x, y] = dirOf(d);
  return [a[0] + x * len, a[1] + y * len];
};

// two-bone IK for an arm: target relative to the shoulder (in D). Returns [uarm, farm] in degrees.
export const ikArm = (target: Pt, elbowUp = false): [number, number] => {
  const a = BONES.uarm, b = BONES.farm;
  const raw = Math.hypot(target[0], target[1]);
  const d = clamp(raw, 0.15, a + b - 0.002);
  const th = Math.atan2(target[1], target[0]);
  const tx = Math.cos(th) * d, ty = Math.sin(th) * d;
  const A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const u = th + (elbowUp ? -A : A);
  const ex = Math.cos(u) * a, ey = Math.sin(u) * a;
  return [deg(u), deg(Math.atan2(ty - ey, tx - ex))];
};

export type PoseDef = Omit<RigPose, 'uarm' | 'farm'> & {uarm?: number; farm?: number};
export const solve = (p: PoseDef): RigPose => {
  const out: RigPose = {...p, uarm: p.uarm ?? 90, farm: p.farm ?? 90};
  if (p.reach) [out.uarm, out.farm] = ikArm(p.reach, p.elbowUp);
  if (p.reach2) [out.uarm2, out.farm2] = ikArm(p.reach2, p.elbowUp2);
  delete out.reach;
  delete out.reach2;
  return out;
};

export const fullPose = (p: RigPose) => ({
  ...p,
  neck: p.neck ?? p.torso,
  uarm2: p.uarm2 ?? p.uarm + 8,
  farm2: p.farm2 ?? p.farm + 6,
  thigh2: p.thigh2 ?? p.thigh - 4,
  shin2: p.shin2 ?? p.shin - 3,
});

// shortest-path angle blend
const la = (a: number, b: number, t: number) => {
  let d = ((b - a + 540) % 360) - 180;
  if (d < -180) d += 360;
  return a + d * t;
};
export const lerpPose = (A: RigPose, B: RigPose, t: number): RigPose => {
  const a = fullPose(A), b = fullPose(B);
  return {
    torso: la(a.torso, b.torso, t), neck: la(a.neck, b.neck, t),
    uarm: la(a.uarm, b.uarm, t), farm: la(a.farm, b.farm, t),
    uarm2: la(a.uarm2, b.uarm2, t), farm2: la(a.farm2, b.farm2, t),
    thigh: la(a.thigh, b.thigh, t), shin: la(a.shin, b.shin, t),
    thigh2: la(a.thigh2, b.thigh2, t), shin2: la(a.shin2, b.shin2, t),
    rod: la(a.rod ?? -40, b.rod ?? -40, t), rodBend: lerp(a.rodBend ?? 0.1, b.rodBend ?? 0.1, t),
  };
};

// depth of the lowest ankle below the hip, in D (skill §4: hip placed so the lowest ankle is on the floor)
export const legDrop = (p: RigPose) => {
  const f = fullPose(p);
  const a = Math.sin(rad(f.thigh)) * BONES.thigh + Math.sin(rad(f.shin)) * BONES.shin;
  const b = Math.sin(rad(f.thigh2)) * BONES.thigh + Math.sin(rad(f.shin2)) * BONES.shin;
  return Math.max(a, b);
};

export const joints = (p: RigPose, hip: Pt, D: number) => {
  const f = fullPose(p);
  const shoulder = add(hip, f.torso, BONES.torso * D);
  const head = add(shoulder, f.neck, BONES.neck * D);
  const elbow = add(shoulder, f.uarm, BONES.uarm * D);
  const hand = add(elbow, f.farm, BONES.farm * D);
  const elbow2 = add(shoulder, f.uarm2, BONES.uarm * D);
  const hand2 = add(elbow2, f.farm2, BONES.farm * D);
  const knee = add(hip, f.thigh, BONES.thigh * D);
  const ankle = add(knee, f.shin, BONES.shin * D);
  const knee2 = add(hip, f.thigh2, BONES.thigh * D);
  const ankle2 = add(knee2, f.shin2, BONES.shin * D);
  return {hip, shoulder, head, elbow, hand, elbow2, hand2, knee, ankle, knee2, ankle2};
};

export type RigLook = {fill: string; shade: string; farFill: string; farShade: string};
export const HERO: RigLook = {fill: '#f3f3f3', shade: '#bdbcb9', farFill: '#d6d6d4', farShade: '#a9a9a7'};
export const WRONG: RigLook = {fill: '#9a9a9a', shade: '#767676', farFill: '#8a8a8a', farShade: '#686868'};

const OUT = '#0b0b0b';

const Tube: React.FC<{pts: Pt[]; w: number; fill: string; shade: string; light: Pt}> = ({pts, w, fill, shade, light}) => {
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(' ');
  const common = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <>
      <path d={d} {...common} stroke={OUT} strokeWidth={1.42 * w} />
      <path d={d} {...common} stroke={shade} strokeWidth={w} />
      <path d={d} {...common} stroke={fill} strokeWidth={0.66 * w} transform={`translate(${light[0] * 0.15 * w},${light[1] * 0.15 * w})`} />
    </>
  );
};

const Foot: React.FC<{at: Pt; w: number; fill: string; shade: string; light: Pt}> = ({at, w, fill, shade, light}) => {
  const cx = at[0] + 0.45 * w;
  const cy = at[1] + 0.05 * w;
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={0.95 * w} ry={0.62 * w} fill={OUT} />
      <ellipse cx={cx} cy={cy} rx={0.74 * w} ry={0.41 * w} fill={shade} />
      <ellipse cx={cx + light[0] * 0.1 * w} cy={cy + light[1] * 0.1 * w} rx={0.62 * w} ry={0.3 * w} fill={fill} />
    </>
  );
};

export const TubeRig: React.FC<{pose: RigPose; hip: Pt; D: number; look: RigLook; light: Pt; prop?: React.ReactNode; front?: React.ReactNode}> = ({pose, hip, D, look, light, prop, front}) => {
  const j = joints(pose, hip, D);
  const w = 0.34 * D;
  const r = D / 2;
  return (
    <g>
      <Tube pts={[j.hip, j.knee2, j.ankle2]} w={w} fill={look.farFill} shade={look.farShade} light={light} />
      <Foot at={j.ankle2} w={w} fill={look.farFill} shade={look.farShade} light={light} />
      <Tube pts={[j.shoulder, j.elbow2, j.hand2]} w={w} fill={look.farFill} shade={look.farShade} light={light} />
      <Tube pts={[j.hip, j.shoulder, j.head]} w={w} fill={look.fill} shade={look.shade} light={light} />
      <Tube pts={[j.hip, j.knee, j.ankle]} w={w} fill={look.fill} shade={look.shade} light={light} />
      <Foot at={j.ankle} w={w} fill={look.fill} shade={look.shade} light={light} />
      <circle cx={j.head[0]} cy={j.head[1]} r={r + 0.21 * w} fill={OUT} />
      <circle cx={j.head[0]} cy={j.head[1]} r={r} fill={look.shade} />
      <circle cx={j.head[0] + light[0] * 0.13 * r} cy={j.head[1] + light[1] * 0.13 * r} r={0.87 * r} fill={look.fill} />
      {prop}
      <Tube pts={[j.shoulder, j.elbow, j.hand]} w={w} fill={look.fill} shade={look.shade} light={light} />
      {front}
    </g>
  );
};
