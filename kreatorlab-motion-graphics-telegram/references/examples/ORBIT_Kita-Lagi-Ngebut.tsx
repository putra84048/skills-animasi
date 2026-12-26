// REFERENCE DEMO (Kreatorlab Motion Graphics v1.19) — read for structure only: scenes, ONE continuous camera (glide keys, equivCam
// world swaps, lockCam), word-pinned beats, SFX cues. Do NOT copy this story, its text or its layout into a buyer video.
// Written in the author's demo workspace, so a few imports differ from the starter: `makeCues(words)` ≈ the starter's
// `at()/endOf()` from src/lib/words.ts, and `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by
// src/audio-plan.json sfxCues. The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the
// starter has --silent-draft).
// This episode is PORTRAIT only (its cameras rest on 540/960). For landscape apply framed(cam, useFrame()) to every camera
// LAST (after glide / drift / lockCam), re-place the screen-space pills, cards and tags (fr.pick) and re-frame the shots —
// see STYLES.md ORBIT → Landscape and src/styles/orbit/demo.tsx (room widened with RoomSet/HouseShell `ext`, globe left +
// speed card right, little planet framed wider).
// Note: the house on the globe is scaled with `f(KH * sink)` (2 decimals → 0.02, not 1/60) and the room cameras were framed
// on that; keep it if you reuse these keys, or write `.toFixed(6)` and re-frame (the demo does).
// Facts: equator spin ≈ 1.670 km/jam; orbit round the Sun ≈ 107.000 km/jam; a cruising jet is slower than 1.670 km/jam;
// Pontianak lies on the equator; we feel changes of speed, not constant speed; everything (us, houses, sea, air) moves
// together; gravity holds us; the spin lowers apparent weight by about 3 per 1.000 at the equator.
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import wordsFile from './words.json';
import {makeCues} from '../../lib/cues';
import {pagesFor, StyleFonts, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {ae, lerp, MotionBlur, within, wiggle} from '../../styles/motion';
import {
  Caption, clamp01, Critter, CritterLook, HEAD, IconCircle, Person, PersonLook, PersonPose, Pill, popScale, ORBIT_CAST, RK, sq, Tag, TEXT, tone,
  handPos,
} from '../../styles/orbit/kit';
import {IconPin} from '../../styles/orbit/props';
import {
  Arrow, Badge, BathScale, Boat, BrakePedal, CABIN_FLOOR, CabinSet, Cam, camT, Card, Cloud, countUp, DotGrid, drift, fmtID, Glass, Globe,
  globePt, GlobeView, House, HouseShell, Iris, JetIcon, LimbTown, lockCam, onRim, P2, Palm, PLANE, Airliner, RimGround, rimPt, ROOM_FLOOR,
  RoomSet, SkyBack, Sofa, glide, GlideKey, equivCam, SpaceBack, SpeedCard, Speedo, Sun, Svg, toS, Tugu,
} from '../../styles/orbit/sets';

// ORBIT full episode — "Kita Lagi Ngebut, Tapi Nggak Kerasa" (68.60 s VO). One continuous science-journey camera:
// a calm guy on a sofa in Pontianak (window stars streak: "ngebut") → pull out through the dollhouse, the town on the limb,
// to a real spinning globe (axis, equator, Pontianak pin, 1.670 km/jam, beats a jet) → pull out to the Sun orbit (107.000)
// → dive over the north pole into a little-planet view (equator = rim, he stands at Pontianak) where his what-if ghost gets
// flung off → iris into the teal data world (constant speed vs braking cards + graph) → camera pan to an airliner, push
// through a window into the cabin: the pour falls straight, everything shares one velocity → pull out, the fuselage
// morphs into the planet: house, sea, air spin together → gravity arrows, bathroom scale 99,7 %, 3 of 1.000 dots →
// whispered brake: everything lurches, he splats on his house wall → "Bumi nggak punya rem": back on his sofa on top of
// the calmly turning planet (end card).

// ===== CAST: change a character = change one line here =====
const CAST = {
  hero: ORBIT_CAST.raka as PersonLook,
  moon: ORBIT_CAST.bulan as CritterLook,
  moon2: ORBIT_CAST.februari as CritterLook,
};
const HERO_TEA: PersonLook = {...CAST.hero, prop: 'teh', propHand: 'front', propColor: CAST.hero.prop === 'teh' ? CAST.hero.propColor : '#C9772E'};
const HERO_BARE: PersonLook = {...CAST.hero, prop: 'none'};
const HERO_BOTTLE: PersonLook = {...CAST.hero, prop: 'bottle', propHand: 'front', propColor: RK.sky};

// ===== words / cues =====
type RawWord = {word: string; start: number; end: number};
const WORDS = (wordsFile as RawWord[]).map((w, i) => ({...w, i}));
const C = makeCues({method: 'elevenlabs vo26 (spelling fixed)', duration: 68.60, words: WORDS});
export const ORBIT_DURATION = C.duration + 1.2;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
const W = (i: number, w: string) => {
  const x = WORDS[i];
  if (!x || norm(x.word) !== w) throw new Error(`orbit word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};
const Q = {
  ngebut0: W(3, 'ngebut'), kenceng0: W(4, 'kenceng'), banget0: W(5, 'banget'), dan0: W(6, 'dan'), sadar: W(9, 'sadar'), bumi0: W(10, 'bumi'),
  muter0: W(11, 'muter'), porosnya: W(13, 'porosnya'), garis: W(15, 'garis'), khatulistiwa: W(16, 'khatulistiwa'), pontianak: W(19, 'pontianak'),
  kecepatannya: W(20, 'kecepatannya'), n1670: W(22, '1670'), km0: W(23, 'km'), jam0: W(25, 'jam'), lebih: W(26, 'lebih'), pesawat0: W(29, 'pesawat'),
  jet: W(30, 'jet'), belum: W(31, 'belum'), selesai: W(32, 'selesai'), ngelilingin: W(35, 'ngelilingin'), matahari: W(36, 'matahari'),
  n107: W(38, '107000'), km1: W(39, 'km'), jam1: W(41, 'jam'), terus: W(42, 'terus'), kelempar: W(46, 'kelempar'), kenapa1: W(47, 'kenapa'),
  kerasa0: W(49, 'kerasa'), apa: W(50, 'apa-apa'), jawabannya: W(51, 'jawabannya'), tubuh: W(52, 'tubuh'), ngerasain: W(56, 'ngerasain'),
  kecepatan0: W(57, 'kecepatan'), yang0: W(58, 'yang'), perubahan: W(61, 'perubahan'), kecepatan1: W(62, 'kecepatan'), bayangin: W(63, 'bayangin'),
  terbang: W(68, 'terbang'), mulus: W(69, 'mulus'), nuang: W(71, 'nuang'), gelas: W(74, 'gelas'), jatuh: W(76, 'jatuh'), lurus: W(77, 'lurus'),
  soalnya: W(78, 'soalnya'), kamu2: W(79, 'kamu'), gelasnya: W(80, 'gelasnya'), airnya1: W(81, 'airnya'), semuanya0: W(82, 'semuanya'),
  ngebut1: W(83, 'ngebut'), bareng0: W(84, 'bareng'), sama: W(85, 'sama'), bumi2: W(88, 'bumi'), kamu3: W(89, 'kamu'), rumahmu: W(90, 'rumahmu'),
  laut: W(91, 'laut'), udaranya: W(93, 'udaranya'), semuanya1: W(94, 'semuanya'), muter1: W(95, 'muter'), nggak5: W(97, 'nggak'),
  ketinggalan: W(100, 'ketinggalan'), dan2: W(101, 'dan'), gravitasi: W(102, 'gravitasi'), megangin: W(103, 'megangin'), erat: W(105, 'erat-erat'),
  efek: W(106, 'efek'), puterannya: W(107, 'puterannya'), ngurangin: W(109, 'ngurangin'), berat: W(110, 'berat'), sedikit: W(113, 'sedikit'),
  sekitar2: W(115, 'sekitar'), n3: W(116, '3'), seribu: W(118, 'seribu'), jadi: W(119, 'jadi'), bumi3: W(123, 'bumi'), ngerem: W(125, 'ngerem'),
  nah: W(126, 'nah'), kerasa2: W(129, 'kerasa'), untungnya: W(130, 'untungnya'), bumi4: W(131, 'bumi'), nggak4: W(132, 'nggak'), rem: W(134, 'rem'),
};
const PAGES = pagesFor(C.words, 4, 22);

// ===== scene clock (s) =====
const S = {
  pull: [4.15, 5.4], orbit: [15.72, 17.4], dive: [21.45, 22.2], iris: [25.38, 26.02], fly: [32.3, 33.4],
  push: [34.0, 35.24], pullF: [40.95, 42.35], morph: [42.86, 43.86], space: [43.0, 43.8], swap: 43.9, grow: [43.9, 44.78],
  lock: [51.6, 52.5], fling: [Q.ngerem, Q.ngerem + 0.42], end: [Q.untungnya, Q.untungnya + 1.1],
};

// ===== Earth spin (shared by the zoom world and the little planet) =====
const LON_D = 109.3 - 180; // Pontianak at the top of the rim in the pole view
const OMEGA = 13.95;
const gRamp = (t: number) => (t < 5.12 ? -3.68 : t < 6.12 ? -3.68 + 0.5 * (t - 5.12) ** 2 : t - 9.3);
/** integral of a piecewise-linear rate profile (deg/s) */
const integ = (t: number, keys: Array<[number, number]>) => {
  let sum = 0;
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
    if (t <= t0) break;
    const tt = Math.min(t, t1), vv = v0 + ((v1 - v0) * (tt - t0)) / (t1 - t0);
    sum += ((v0 + vv) / 2) * (tt - t0);
  }
  return sum;
};
const SPIN_KEYS: Array<[number, number]> = [[48.46, 0], [49.4, 12], [Q.ngerem, 12], [Q.ngerem + 0.22, 0], [65.7, 0], [66.8, 5], [80, 5]];
const lon0At = (t: number) => {
  if (t < 16) return 109.3 - OMEGA * gRamp(t);
  if (t < 22.2) {
    const u = (t - 16) / 6.2, p0 = 109.3 - OMEGA * (16 - 9.3), p1 = LON_D, m0 = p1 - p0;
    return (2 * u ** 3 - 3 * u ** 2 + 1) * p0 + (u ** 3 - 2 * u ** 2 + u) * m0 + (-2 * u ** 3 + 3 * u ** 2) * p1;
  }
  return LON_D - integ(t, SPIN_KEYS);
};
const rotP = (t: number) => lon0At(t) - LON_D; // planet in-plane spin (deg), ≤ 0 = counter-clockwise

const PC = {x: 540, y: 1640}, PR = 640;
const PH_HERO = -3;

// =====================================================================================================================
// A–C  ZOOM WORLD: room → house → town on the limb → globe → Sun orbit → dive over the pole
// =====================================================================================================================
const EARTH = {x: 540, y: 720, r: 300};
const SUN = {x: 540 - 2200, y: 720, r: 820};
const ORB = {a: 2200, b: 1100};
const KH = 1 / 60;
const HOUSE_O: P2 = [540 - 540 * KH, EARTH.y - EARTH.r - 2010 * KH];
const ROOM_C: P2 = [540, HOUSE_O[1] + 960 * KH];
const CAM_EARTH: Cam = {x: 540, y: 735, s: 1};
const CAM_ORBIT: Cam = {x: SUN.x, y: SUN.y, s: 0.225};
const orbTheta = (t: number) => integ(t, [[16.4, 0], [17.4, 0.24], [30, 0.24]]); // rad
const orbPt = (th: number, k = 1): P2 => [SUN.x + ORB.a * k * Math.cos(th), SUN.y - ORB.b * k * Math.sin(th)];
const earthPos = (t: number): P2 => orbPt(orbTheta(t));
const DIVE_END: Cam = (() => {
  const [ex, ey] = earthPos(S.dive[1]);
  const s = 640 / EARTH.r;
  return {x: ex, y: ey - 680 / s, s};
})();
const PLANET_D0: Cam = {x: 540, y: 960, s: 1};
const DOT_W: P2 = (() => {
  const a = (PH_HERO * Math.PI) / 180;
  return [PC.x + Math.sin(a) * (PR + 300), PC.y - Math.cos(a) * (PR + 300) - 90 + 0.28 * 190];
})();
// planet path for D (pre-key = the zoom world's orbit pose seen from the planet world → velocity matches at the swap)
const ZK_ORBIT_END: Cam = {x: SUN.x + 30, y: SUN.y - 20, s: 0.235};
const PK_D: GlideKey[] = [
  {t: S.dive[0], c: equivCam(ZK_ORBIT_END, DIVE_END, PLANET_D0)},
  {t: S.dive[1], c: PLANET_D0},
  {t: S.iris[0], c: {x: 540, y: 948, s: 1.06}},
  {t: S.iris[1], c: {x: 0, y: 0, s: 1.7}}, // set below (zoom-about the "?" dot)
];
// zoom-about the "?" dot: keep the dot where it is on screen while pushing in
{
  const c0 = PK_D[2].c, sx = (DOT_W[0] - c0.x) * c0.s + 540, sy = (DOT_W[1] - c0.y) * c0.s + 960;
  PK_D[3].c = {x: DOT_W[0] - (sx - 540) / 1.7, y: DOT_W[1] - (sy - 960) / 1.7, s: 1.7};
}
const ZK: GlideKey[] = [
  {t: 0, c: {x: ROOM_C[0] + 0.6, y: ROOM_C[1] - 0.4, s: 66}},
  {t: S.pull[0], c: {x: ROOM_C[0], y: ROOM_C[1] + 0.3, s: 61}},
  {t: S.pull[1], c: CAM_EARTH},
  {t: S.orbit[0], c: {x: 540, y: 728, s: 1.05}},
  {t: S.orbit[1] + 0.1, c: CAM_ORBIT},
  {t: S.dive[0], c: ZK_ORBIT_END},
  {t: S.dive[1], c: DIVE_END},
  {t: S.iris[0], c: equivCam(PK_D[2].c, PLANET_D0, DIVE_END)},
];
const zoomCamAt = (t: number): Cam => drift(glide(t, ZK), t, 5, 2);
const elAt = (t: number) => lerp(15, 90, ae.ease(t, S.dive[0] + 0.1, S.dive[1]));
const tiltAt = (t: number) => 23.4 * ae.ease(t, 5.35, 6.5) * (1 - ae.ease(t, S.dive[0] + 0.1, S.dive[1]));

// ----- the room (house-local units; at CAM_ROOM this is exactly the screen) -----
const SOFA_X = 560;
const HERO_ROOM = {x: 420, y: ROOM_FLOOR, s: 1.6};
const sipPose = (t: number): PersonPose => {
  const sip1 = ae.ease(t, 1.55, 1.95) * (1 - ae.ease(t, 2.45, 2.9));
  const sip2 = ae.ease(t, 3.35, 3.72) * (1 - ae.ease(t, 4.05, 4.5));
  const sip = Math.max(sip1, sip2);
  return {
    sit: true, knee: 0.15, mood: t > Q.dan0 ? 'smug' : 'calm', lookX: lerp(0.3, -0.2, sip), lookY: lerp(0.1, -0.3, sip), lean: -4 + sip * 2, tilt: -3 * sip,
    front: {a: lerp(38, 92, sip), b: lerp(78, 112, sip)}, back: {a: -12, b: 34},
  };
};
const RoomScene: React.FC<{t: number}> = ({t}) => {
  const streak = ae.out(t, Q.ngebut0 - 0.05, Q.ngebut0 + 0.4);
  const sp = popScale(t, Q.kenceng0, 1.1, 4.05);
  const needle = ae.back(t, Q.kenceng0 + 0.15, Q.kenceng0 + 0.75) * 0.94 + wiggle(t, 0.9, 0.012, 3) * ae.ease(t, 2.4, 2.6);
  const shock = t > Q.ngebut0 + 0.05;
  const mx = 430 + wiggle(t, 0.15, 10, 1), my = 800 + wiggle(t, 0.2, 8, 2) + (shock ? -ae.back(t, Q.ngebut0, Q.ngebut0 + 0.4) * 20 : 0);
  return (
    <RoomSet t={t} streak={streak}
      moon={<Critter look={CAST.moon} x={mx} y={my} r={58} t={t} seed={4} pose={{mood: shock ? 'shock' : 'happy', lookX: -0.4, lookY: 0.6}} />}>
      <Sofa x={SOFA_X} y={ROOM_FLOOR} />
      <Person look={HERO_TEA} x={HERO_ROOM.x} y={HERO_ROOM.y} s={HERO_ROOM.s} t={t} seed={3} pose={sipPose(t)} />
      <IconCircle x={800} y={930} r={118} q={sp} ring={RK.magenta} fill={RK.space3} label="kenceng!" labelQ={popScale(t, Q.banget0, 1.2, 4.05)}>
        <Speedo v={needle} />
      </IconCircle>
      <Tag x={420} y={890} text="nggak sadar" q={popScale(t, Q.sadar - 0.05, 1.2, 4.15)} size={40} bg={RK.yellow} color={RK.ink} />
    </RoomSet>
  );
};

// ----- race lanes (B) -----
const Race: React.FC<{t: number}> = ({t}) => {
  const q = ae.out(t, Q.lebih - 0.05, Q.lebih + 0.4) * (1 - ae.in(t, S.orbit[0] - 0.1, S.orbit[0] + 0.3));
  if (q <= 0.001) return null;
  const e = ae.out(t, Q.lebih + 0.2, 15.1), j = ae.out(t, Q.lebih + 0.2, 15.35);
  const ex = lerp(190, 920, e), jx = lerp(190, 640, j);
  const lane = (y: number, label: string, col: string) => (
    <g>
      <rect x={80} y={y - 38} width={920} height={76} rx={38} fill={RK.space2} />
      <rect x={80} y={y - 38} width={920} height={10} rx={5} fill={RK.space3} />
      <text x={110} y={y - 50} fill={col} style={{fontFamily: TEXT, fontWeight: 600, fontSize: 34}}>{label}</text>
    </g>
  );
  const lines = (x: number, y: number, k: number) => [0, 1, 2].map((i) => (
    <rect key={i} x={x - 70 - i * 28 - ((t * 400 + i * 30) % 40)} y={y - 16 + i * 14} width={40 + 30 * k} height={6} rx={3} fill={RK.starDim} opacity={0.8} />
  ));
  return (
    <g transform={`translate(0 ${f((1 - q) * 80)})`} opacity={clamp01(q * 1.5)}>
      {lane(1350, 'Bumi di khatulistiwa', RK.cyan)}
      {lane(1470, 'Pesawat jet', RK.white)}
      {lines(ex - 30, 1350, 1)}
      {lines(jx - 34, 1470, 0.4)}
      <g transform={`translate(${f(ex)} 1350)`}>
        <circle r={30} fill="#3B6CFF" />
        <path d="M -16 -14 C -4 -24 10 -18 8 -6 C 6 6 -10 4 -18 10 C -26 0 -24 -8 -16 -14 Z" fill="#7FD13B" />
        <path d="M 6 10 C 16 6 22 14 16 22 C 8 26 2 18 6 10 Z" fill="#7FD13B" />
      </g>
      <g transform={`translate(${f(jx)} 1470) scale(0.42)`}><JetIcon /></g>
      {t > 14.95 && <path d={`M ${f(jx - 46)} 1446 q -10 -14 -2 -24`} stroke={RK.cyan} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ae.out(t, 14.95, 15.2)} />}
      <Badge x={968} y={1312} r={26} q={popScale(t, Q.jet + 0.05, 1.2)} ok />
    </g>
  );
};
const f = (n: number) => n.toFixed(2);

const ZoomWorld: React.FC<{t: number}> = ({t}) => {
  const cam = zoomCamAt(t);
  const [ex, ey] = earthPos(t);
  const lon0 = lon0At(t), el = elAt(t), tilt = tiltAt(t);
  const view: GlobeView = {x: ex, y: ey, r: EARTH.r, lon0, el, tilt};
  const sink = 1 - ae.in(t, 5.05, 5.6);
  const eqQ = ae.ease(t, Q.garis, Q.khatulistiwa + 0.45) * (1 - ae.ease(t, S.dive[0] - 0.3, S.dive[0]));
  const axisQ = ae.out(t, Q.porosnya - 0.1, Q.porosnya + 0.5) * (1 - ae.ease(t, S.orbit[0], S.orbit[0] + 0.6));
  const spinQ = ae.ease(t, Q.porosnya + 0.05, Q.porosnya + 0.8) * (1 - ae.ease(t, S.orbit[0], S.orbit[0] + 0.6));
  const pinQ = popScale(t, Q.pontianak, 1.2) * (1 - ae.in(t, S.orbit[0] + 0.2, S.orbit[0] + 0.6));
  const orbQ = ae.ease(t, S.orbit[0] + 0.3, S.orbit[1]) * (1 - ae.ease(t, S.dive[0], S.dive[0] + 0.35));
  // moon critter round the Earth (orbit scene accent)
  const mq = popScale(t, Q.ngelilingin, 1.0) * (1 - ae.in(t, S.dive[0], S.dive[0] + 0.3));
  const ma = t * 1.3 + 1;
  const moon = mq > 0.01 ? {x: ex + Math.cos(ma) * 600, y: ey + Math.sin(ma) * 260, front: Math.sin(ma) > 0} : null;
  const moonEl = moon && <Critter look={CAST.moon} x={moon.x} y={moon.y} r={170 * mq} t={t} seed={6} pose={{mood: 'happy', lookX: -Math.cos(ma)}} />;
  // speed trail behind the Earth on its orbit
  const th = orbTheta(t);
  const trailQ = ae.ease(t, 16.6, 17.6) * (1 - ae.ease(t, S.dive[0], S.dive[0] + 0.25));
  const trail = trailQ > 0.01 && [-1, 0, 1].map((k) => {
    const pts = Array.from({length: 14}).map((_, i) => {
      const a = th - 0.04 - (i / 13) * 0.42 * trailQ;
      const [x, y] = orbPt(a, 1 + k * 0.07);
      return `${f(x)} ${f(y)}`;
    });
    return <path key={k} d={`M ${pts.join(' L ')}`} stroke={k ? RK.starDim : RK.cyan} strokeWidth={k ? 14 : 22} fill="none" strokeLinecap="round" opacity={0.85} />;
  });
  // spin lines around the globe right after the pull-out ("ngebut")
  const sl = ae.out(t, 5.0, 5.6) * (1 - ae.ease(t, 7.2, 8.0));
  return (
    <>
      <SpaceBack t={t} />
      <Svg>
        <g transform={camT(cam)}>
          {t > S.orbit[0] - 0.2 && <Sun x={SUN.x} y={SUN.y} r={SUN.r} t={t} />}
          {orbQ > 0.01 && <ellipse cx={SUN.x} cy={SUN.y} rx={ORB.a} ry={ORB.b} fill="none" stroke={RK.ring} strokeWidth={16} strokeDasharray="40 34"
            strokeDashoffset={-t * 60} opacity={orbQ} />}
          {trail}
          {moon && !moon.front && moonEl}
          {sl > 0.01 && [0, 1, 2].map((k) => {
            const rr = EARTH.r * (1.3 + k * 0.1), a0 = 200 + k * 40 + ((t * 120) % 360);
            const p = (a: number) => `${f(ex + Math.cos((a * Math.PI) / 180) * rr)} ${f(ey + Math.sin((a * Math.PI) / 180) * rr * 0.32)}`;
            return <path key={k} d={`M ${p(a0)} A ${f(rr)} ${f(rr * 0.32)} 0 0 1 ${p(a0 + 70 * sl)}`} stroke={k === 1 ? RK.cyan : RK.starDim} strokeWidth={9} fill="none" strokeLinecap="round" />;
          })}
          <Globe {...view} t={t} equator={eqQ} axis={axisQ} spinArrow={spinQ} pins={[{lon: 109.33, lat: -0.03, q: pinQ, size: 0.2}]} />
          {moon && moon.front && moonEl}
          {sink > 0.001 && (
            <>
              <LimbTown cx={EARTH.x} cy={EARTH.y} R={EARTH.r} t={t} q={sink} skip={3.0} />
              <g transform={`translate(540 ${f(EARTH.y - EARTH.r)}) scale(${f(KH * sink)}) translate(-540 -2010)`}>
                <HouseShell t={t}><RoomScene t={t} /></HouseShell>
              </g>
            </>
          )}
        </g>
        {/* screen-space labels */}
        {(() => {
          const [px, py, pz] = globePt(view, 109.33, -0.03);
          const [sx, sy] = toS(cam, px, py);
          const lq = popScale(t, Q.pontianak + 0.1, 1.2) * clamp01(pz * 4) * (1 - ae.in(t, S.orbit[0], S.orbit[0] + 0.35));
          const [qx, qy] = toS(cam, ...(globePt(view, 145, 0).slice(0, 2) as P2));
          const eq = popScale(t, Q.khatulistiwa + 0.2, 1.2) * (1 - ae.in(t, Q.kecepatannya - 0.2, Q.kecepatannya + 0.1));
          return (
            <>
              <Tag x={sx} y={sy - 96} text="Pontianak" q={lq} size={40} bg={RK.magenta} color={RK.white} />
              <Tag x={Math.min(900, qx + 60)} y={qy + 64} text="garis khatulistiwa" q={eq} size={36} bg={RK.yellow} color={RK.ink} />
            </>
          );
        })()}
        <SpeedCard x={540} y={1190} w={900} q={ae.out(t, Q.kecepatannya, Q.kecepatannya + 0.5) * (1 - ae.in(t, S.orbit[0] - 0.1, S.orbit[0] + 0.25))}
          value={fmtID(countUp(t, Q.n1670 - 0.25, Q.n1670 + 0.7, 1670))} unit={t > Q.km0 - 0.1 ? 'km/jam' : ''} label="kecepatan di khatulistiwa" accent={RK.cyan}
          icon={<Speedo v={0.15 + 0.6 * ae.out(t, Q.n1670 - 0.25, Q.n1670 + 0.7)} />} />
        <Race t={t} />
        <SpeedCard x={540} y={1350} w={920} q={ae.out(t, Q.n107 - 0.4, Q.n107 + 0.1) * (1 - ae.in(t, S.dive[0] - 0.15, S.dive[0] + 0.15))}
          value={fmtID(countUp(t, Q.n107 - 0.3, Q.n107 + 0.8, 107000))} unit={t > Q.km1 - 0.1 ? 'km/jam' : ''} label="kecepatan mengelilingi Matahari" accent={RK.orange}
          icon={<g transform="scale(0.9)"><circle r={46} fill="#FFB347" /><circle r={30} fill="#FFD27A" /><ellipse rx={84} ry={30} fill="none" stroke={RK.white} strokeWidth={8} strokeDasharray="14 10" /><circle cx={70} cy={16} r={14} fill="#3B6CFF" /></g>} />
        {(() => {
          const [sx, sy] = toS(cam, SUN.x, SUN.y + SUN.r * 1.25);
          return <Tag x={sx} y={sy} text="Matahari" q={popScale(t, Q.matahari, 1.2) * (1 - ae.in(t, S.dive[0], S.dive[0] + 0.25))} size={40} bg={RK.orange} color={RK.ink} />;
        })()}
      </Svg>
    </>
  );
};

// =====================================================================================================================
// D / G / H / I / J  LITTLE PLANET (pole view: the equator is the rim, he stands at Pontianak)
// =====================================================================================================================
const PH = {hero: PH_HERO, house: -25, palmA: -7.5, palmB: 10, tugu: -38, boat: 33, scale: 3, sofa: -1.5};
const WALL_X = 118; // house-local x where he lands, flat on the side face (x 85..146, rising 0.42 per unit)
const SIDE_SKEW = -22.8;
const HS = 0.42; // hero scale on the planet
const GH = 12; // grass top above the rim (feet stand here)
const BODY = 180 * HS; // feet → body centre
const inD = (t: number) => t < 30;
const appear = (t: number, dAt: number, gAt: number, k = 1.1) => popScale(t, inD(t) ? dAt : gAt, k);
const rimLocal = (phi: number, lx: number, ly: number): P2 => {
  const a = (phi * Math.PI) / 180, y = ly - PR;
  return [PC.x + lx * Math.cos(a) - y * Math.sin(a), PC.y + lx * Math.sin(a) + y * Math.cos(a)];
};

const PLANET_G0: Cam = {x: 540, y: 1768, s: 300 / 640};
const PK_G: GlideKey[] = [
  {t: S.pullF[1], c: {x: 0, y: 0, s: 1}}, // replaced below: the plane world's pull-out pose seen from the planet world
  {t: S.swap, c: PLANET_G0},
  {t: S.grow[1], c: {x: 540, y: 1150, s: 0.8}},
  {t: Q.semuanya1, c: {x: 540, y: 1162, s: 0.79}},
  {t: S.lock[0], c: {x: 540, y: 1185, s: 0.77}},
  {t: S.lock[1] + 0.3, c: {x: 560, y: 905, s: 1.7}},
  {t: Q.efek, c: {x: 563, y: 900, s: 1.74}},
  {t: Q.sedikit, c: {x: 600, y: 900, s: 1.8}},
  {t: Q.sekitar2, c: {x: 602, y: 895, s: 1.83}},
  {t: Q.sekitar2 + 0.7, c: {x: 590, y: 800, s: 1.45}},
  {t: Q.jadi, c: {x: 584, y: 806, s: 1.42}},
  {t: Q.jadi + 0.95, c: {x: 470, y: 1020, s: 1.08}},
  {t: Q.ngerem, c: {x: 468, y: 1010, s: 1.16}},
  {t: Q.nah, c: {x: 440, y: 1010, s: 1.21}},
  {t: S.end[0], c: {x: 444, y: 1013, s: 1.25}},
  {t: S.end[1] + 0.2, c: {x: 540, y: 1500, s: 0.52}},
  {t: 70, c: {x: 540, y: 1486, s: 0.545}},
];
const planetBaseCam = (t: number): Cam => (t < 30 ? glide(t, PK_D) : glide(t, PK_G));
const planetCam = (t: number): Cam => {
  const base = drift(planetBaseCam(t), t, 5, 2);
  const w = t < 30 ? 0 : ae.ease(t, S.lock[0], S.lock[1]);
  let c = lockCam(base, PC.x, PC.y, rotP(t), w);
  // one big lurch on the brake (single damped swing, ~2 Hz — never a shake)
  const k = t - Q.ngerem;
  if (k > 0 && k < 1.6) c = {...c, r: (c.r ?? 0) + 4.5 * Math.exp(-k * 3.2) * Math.sin(k * 12.5), x: c.x - 14 * Math.exp(-k * 3) * Math.sin(k * 10) / c.s};
  return c;
};

/** Hero on the little planet: position (rim angle + height), pose, special states (ghost, flung, flat, seated). */
type HeroState = {phi: number; h: number; pose: PersonPose; look: PersonLook; face: 1 | -1; flat?: number; spin?: number; free?: P2; sx?: number; sy?: number};
const heroState = (t: number): HeroState => {
  const rp = rotP(t);
  if (t < 30) {
    // D: drops in, looks up, shrugs
    const land = sq(t, 22.36, 1.3, 0.16);
    const drop = (1 - ae.in(t, 22.1, 22.36)) * 260;
    const sh = ae.back(t, Q.kerasa0 - 0.05, Q.kerasa0 + 0.35);
    const squat = ae.ease(t, Q.kelempar - 0.25, Q.kelempar) * (1 - ae.ease(t, Q.kelempar + 0.05, Q.kelempar + 0.4));
    return {
      phi: PH.hero + rp, h: drop, look: HERO_BARE, face: 1, sx: land[0] * (1 + squat * 0.04), sy: land[1] * (1 - squat * 0.06),
      pose: {mood: t > Q.kelempar ? 'shock' : 'calm', lookX: t > Q.apa ? 0 : t > Q.kelempar + 0.1 ? -0.6 : 0.4, lookY: t < Q.kelempar + 0.6 ? -0.8 : -0.2,
        front: {a: lerp(10, 135, sh), b: lerp(6, -40, sh)}, back: {a: lerp(-8, -128, sh), b: lerp(6, 40, sh)}, tilt: -6 * sh},
    };
  }
  // G: drops in on "Kamu"
  const gLand = sq(t, Q.kamu3 + 0.22, 1.3, 0.16);
  const gDrop = (1 - ae.in(t, Q.kamu3 - 0.05, Q.kamu3 + 0.22)) * 300;
  // H: hop onto the scale
  const hop = ae.ease(t, Q.ngurangin, Q.berat - 0.02);
  const hopH = Math.sin(hop * Math.PI) * 70;
  const onScale = t >= Q.ngurangin;
  const scaleH = 27;
  const hLand = sq(t, Q.berat - 0.02, 1.3, 0.14);
  const base = onScale ? lerp(PH.hero, PH.scale, hop) : PH.hero;
  const hh = onScale ? hopH + scaleH * clamp01(hop * 1.4) : gDrop;
  const grav = ae.ease(t, Q.megangin, Q.megangin + 0.3) * (1 - ae.ease(t, Q.efek, Q.efek + 0.4));
  const poseH: PersonPose = {
    mood: t > Q.gravitasi && t < Q.efek ? 'happy' : t > Q.sedikit && t < Q.jadi ? 'happy' : 'calm',
    lookX: t > Q.efek && t < Q.jadi ? 0.3 : 0.2, lookY: t > Q.berat && t < Q.sekitar2 ? 0.8 : t > Q.gravitasi && t < Q.efek ? -0.5 : 0,
    front: {a: lerp(8, 30, grav) + (onScale && hop < 1 ? 40 * Math.sin(hop * Math.PI) : 0), b: 10}, back: {a: lerp(-6, -30, grav) - (onScale && hop < 1 ? 40 * Math.sin(hop * Math.PI) : 0), b: 10},
  };
  if (t < Q.ngerem) {
    const sqv = onScale ? hLand : gLand;
    // whisper: he looks around, a little uneasy
    const uneasy = ae.ease(t, Q.jadi + 0.3, Q.jadi + 0.8);
    return {phi: base + rp, h: hh, look: HERO_BARE, face: 1, sx: sqv[0], sy: sqv[1],
      pose: t > Q.jadi ? {...poseH, mood: 'calm', lookX: lerp(0.2, -0.6, uneasy) + wiggle(t, 0.3, 0.3, 2) * uneasy, lookY: -0.3 * uneasy} : poseH};
  }
  // I: flung into the house wall → flattened → slides down → (J) peels off and hops onto the sofa
  const fl = ae.in(t, S.fling[0] + 0.03, S.fling[1]);
  const startW = rimLocal(PH.scale + rp, 0, -(scaleH + GH + BODY));
  const wallW = rimLocal(PH.house + rp, WALL_X, -(22 + GH + BODY + (WALL_X - 85) * 0.42));
  if (t < S.fling[1]) {
    const x = lerp(startW[0], wallW[0], fl), y = lerp(startW[1], wallW[1], fl) - Math.sin(fl * Math.PI) * 90;
    return {phi: lerp(PH.scale, PH.house, fl) + rp, h: 0, free: [x, y], spin: -fl * 360, look: HERO_BARE, face: 1,
      pose: {mood: 'shock', front: {a: 160, b: -20}, back: {a: -150, b: 30}, lookX: 0.5}};
  }
  if (t < S.end[0] + 0.25) {
    const slide = ae.ease(t, Q.nah + 0.5, Q.kerasa2 + 0.8) * 20;
    const peel = ae.out(t, S.end[0], S.end[0] + 0.25);
    return {phi: PH.house + rp, h: 22 - slide, look: HERO_BARE, face: 1, flat: 1 - peel,
      pose: {mood: 'dizzy', front: {a: 150, b: 10}, back: {a: -150, b: -10}}};
  }
  const hop2 = ae.ease(t, S.end[0] + 0.25, S.end[0] + 0.85);
  const sofaPt = PH.sofa;
  const land2 = sq(t, S.end[0] + 0.85, 1.3, 0.14);
  const sitting = hop2 >= 1;
  const sipping = ae.ease(t, 67.3, 67.7) * (1 - ae.ease(t, 68.3, 68.8));
  return {
    phi: lerp(PH.house + (WALL_X / (PR + GH)) * 57.3, sofaPt, hop2) + rp, h: sitting ? -2 : lerp(14, 0, hop2) + Math.sin(hop2 * Math.PI) * 120, look: sitting ? HERO_TEA : HERO_BARE, face: 1,
    sx: land2[0], sy: land2[1], spin: sitting ? 0 : -hop2 * 360,
    pose: sitting ? {sit: true, knee: 0.1, mood: 'smug', front: {a: lerp(38, 92, sipping), b: lerp(78, 112, sipping)}, back: {a: -12, b: 34}, lean: -4, lookX: 0.4}
      : {mood: 'happy', front: {a: 120, b: 10}, back: {a: -120, b: 10}},
  };
};

const HeroOnPlanet: React.FC<{t: number}> = ({t}) => {
  const st = heroState(t);
  const body = <Person look={st.look} x={0} y={0} s={HS} t={t} seed={3} pose={st.pose} face={st.face} />;
  if (st.free) {
    return <g transform={`translate(${f(st.free[0])} ${f(st.free[1])}) rotate(${f(st.phi + (st.spin ?? 0))}) translate(0 ${f(BODY)})`}>{body}</g>;
  }
  if (st.flat !== undefined) {
    // stuck flat on the house's side face like a sticker (skewed into the wall plane, arms spread), sliding down slowly
    const fl = st.flat;
    return (
      <g transform={`${onRim(PC.x, PC.y, PR, st.phi, 10)} translate(${WALL_X} ${f(-(st.h + GH - 10) - (WALL_X - 85) * 0.42)})`}>
        <g transform={`skewY(${f(SIDE_SKEW * fl)}) scale(${f(lerp(1, 1.12, fl))} ${f(lerp(1, 0.96, fl))})`}>{body}</g>
        {fl > 0.5 && [0, 1, 2].map((i) => {
          const a = t * 2.4 + (i * Math.PI * 2) / 3;
          return (
            <path key={i} d="M 0 -12 Q 0 0 12 0 Q 0 0 0 12 Q 0 0 -12 0 Q 0 0 0 -12 Z" fill={RK.yellow}
              transform={`translate(${f(Math.cos(a) * 50)} ${f(-390 * HS + Math.sin(a) * 14)}) scale(${f(Math.min(1, (fl - 0.5) * 2))})`} />
          );
        })}
      </g>
    );
  }
  return (
    <g transform={`${onRim(PC.x, PC.y, PR, st.phi, st.h + GH)} rotate(${f(st.spin ?? 0)} 0 ${f(-BODY)}) scale(${f(st.sx ?? 1)} ${f(st.sy ?? 1)})`}>{body}</g>
  );
};

/** Brake reaction: snaps to 1 in 0.25 s, then springs back through a small overshoot (props lean, bend, slosh). */
const brakeK = (t: number) => {
  const k = t - Q.ngerem;
  if (k < 0) return 0;
  if (k < 0.25) return ae.out(k, 0, 0.25);
  return Math.exp(-(k - 0.25) * 2.2) * Math.cos((k - 0.25) * 6);
};

const PlanetScene: React.FC<{t: number}> = ({t}) => {
  const cam = planetCam(t);
  const rp = rotP(t);
  const landQ = t < 30 ? 1 : ae.out(t, S.swap - 0.04, S.swap + 0.6);
  const groundQ = t < 30 ? ae.out(t, 22.18, 22.5) : ae.out(t, Q.kamu3 - 0.15, Q.kamu3 + 0.25);
  const seaQ = t < 30 ? ae.out(t, 22.25, 22.6) : ae.out(t, Q.laut - 0.1, Q.laut + 0.35);
  const bk = brakeK(t);
  const houseQ = appear(t, 22.3, Q.rumahmu);
  const palmQ = [appear(t, 22.38, Q.rumahmu + 0.15), appear(t, 22.44, Q.rumahmu + 0.28)];
  const tuguQ = appear(t, 22.5, Q.rumahmu + 0.4);
  const boatQ = appear(t, 22.55, Q.laut + 0.2);
  const cloudQ = [appear(t, 22.6, Q.udaranya), appear(t, 22.66, Q.udaranya + 0.12), appear(t, 22.72, Q.udaranya + 0.24)];
  const scaleQ = t < 30 ? 0 : popScale(t, Q.efek + 0.3, 1.2, S.end[0] + 0.3);
  const scaleSlide = ae.out(t, Q.ngerem, Q.ngerem + 0.5) * -4;
  const sofaQ = popScale(t, S.end[0] + 0.15, 1.1);
  const press = t > Q.berat - 0.02 && t < Q.ngerem ? sq(t, Q.berat - 0.02, 1.3, 0.5)[1] * 0 + ae.out(t, Q.berat - 0.02, Q.berat + 0.12) : 0;
  const reading = t < Q.berat ? '0' : t < Q.sedikit ? '100%' : '99,7%';
  const wind = t < 30 ? 0 : ae.out(t, Q.udaranya + 0.05, Q.udaranya + 0.6) * (1 - ae.in(t, S.lock[0], S.lock[0] + 0.4));
  const ringQ = t < 30 ? 0 : ae.ease(t, Q.semuanya1, Q.semuanya1 + 0.7) * (1 - ae.in(t, S.lock[0] - 0.1, S.lock[0] + 0.3));
  const items = (
    <g>
      {/* clouds (the air) — they ride along; on the brake they stretch and slide on */}
      {[[PH.house - 6, 330, 210], [PH.palmB + 10, 250, 170], [PH.boat + 8, 380, 190]].map(([a, h, w], i) => {
        const q = cloudQ[i];
        if (q <= 0.01) return null;
        const dA = -bk * (8 + i * 3);
        return (
          <g key={i} transform={`${onRim(PC.x, PC.y, PR, a + rp + dA + wiggle(t, 0.05, 1.2, i), h)} scale(${f(q * (1 + bk * 0.5))} ${f(q * (1 - bk * 0.2))})`}>
            <Cloud x={0} y={0} w={w} />
          </g>
        );
      })}
      {/* wind swirl lines (the air) */}
      {wind > 0.01 && [0, 1, 2, 3].map((i) => {
        const a0 = -30 + i * 18 + rp, rr = PR + 140 + i * 70;
        const p = (a: number) => rimPt(PC.x, PC.y, rr, a);
        const L = 9 * wind;
        const off = (t * 8 + i * 5) % 18;
        const [x0, y0] = p(a0 + off), [x1, y1] = p(a0 + off - L);
        return <path key={i} d={`M ${f(x0)} ${f(y0)} A ${rr} ${rr} 0 0 0 ${f(x1)} ${f(y1)}`} stroke="#B8C4FF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />;
      })}
      {groundQ > 0.001 && (
        <g transform={`translate(${PC.x} ${PC.y}) scale(${f(lerp(0.985, 1, groundQ))}) translate(${-PC.x} ${-PC.y})`} opacity={clamp01(groundQ * 3)}>
          <RimGround cx={PC.x} cy={PC.y} R={PR} rot={rp} t={t} land={[-46, 15]} sea={[15, 15 + 46 * seaQ]} slosh={bk} />
        </g>
      )}
      {tuguQ > 0.01 && <g transform={`${onRim(PC.x, PC.y, PR, PH.tugu + rp, 8)} scale(${f(tuguQ)})`}><Tugu h={150} /></g>}
      {boatQ > 0.01 && <g transform={`${onRim(PC.x, PC.y, PR, PH.boat + rp - bk * 3, 14)} rotate(${f(-bk * 25)}) scale(${f(boatQ)})`}><Boat w={110} t={t} /></g>}
      {palmQ[0] > 0.01 && <g transform={`${onRim(PC.x, PC.y, PR, PH.palmA + rp, 10)} scale(${f(palmQ[0])})`}><Palm h={210} t={t} seed={2} bend={-bk * 28} /></g>}
      {houseQ > 0.01 && (
        <g transform={`${onRim(PC.x, PC.y, PR, PH.house + rp, 10)} scale(${f(houseQ)})`}>
          <House w={170} h={150} wall="#9BE6FF" roof="#E2563F" lean={-bk * 14} />
        </g>
      )}
      {palmQ[1] > 0.01 && <g transform={`${onRim(PC.x, PC.y, PR, PH.palmB + rp, 10)} scale(${f(palmQ[1])})`}><Palm h={180} t={t} seed={5} bend={-bk * 28} /></g>}
      {sofaQ > 0.01 && <g transform={`${onRim(PC.x, PC.y, PR, PH.sofa + rp, 10)} scale(${f(sofaQ * (HS / 1.6))})`}><Sofa x={140} y={0} /></g>}
      {scaleQ > 0.01 && (
        <g transform={`${onRim(PC.x, PC.y, PR, PH.scale + rp + scaleSlide, 10)} rotate(${f(-bk * 18)}) scale(${f(scaleQ * 0.62)})`}>
          <BathScale press={press} reading={reading} dial={t > Q.sedikit ? ae.out(t, Q.sedikit, Q.sedikit + 0.4) * -3 : 0} />
        </g>
      )}
      {(t < 30 || t > Q.kamu3 - 0.06) && <HeroOnPlanet t={t} />}
      {/* the what-if ghost (D) */}
      {t < 30 && t > Q.kelempar - 0.02 && t < Q.kenapa1 + 0.05 && (() => {
        const go = ae.out(t, Q.kelempar, Q.kelempar + 0.5), back = ae.ease(t, Q.kelempar + 0.6, Q.kenapa1);
        const q = go * (1 - back);
        const [hx, hy] = rimPt(PC.x, PC.y, PR, PH.hero, GH);
        const pos = (k: number): P2 => [hx - k * 330, hy - k * 470 - Math.sin(k * Math.PI) * 60];
        const [x, y] = pos(q);
        const trail = Array.from({length: 9}).map((_, i) => pos((q * (i + 0.5)) / 9.5));
        return (
          <g>
            {trail.map(([tx, ty], i) => <circle key={i} cx={tx} cy={ty - BODY} r={7} fill="#C7C3FF" opacity={0.7} />)}
            <g opacity={0.82} transform={`translate(${f(x)} ${f(y)}) rotate(${f(PH.hero - q * 200)} 0 ${f(-BODY)})`}>
              <Person look={HERO_BARE} x={0} y={0} s={HS} t={t} seed={3} sil={1} silColor="#C7C3FF" pose={{front: {a: 170, b: -10}, back: {a: -160, b: 20}}} />
            </g>
          </g>
        );
      })()}
      {/* rotation ring arrow (G) */}
      {ringQ > 0.01 && (() => {
        const rr = PR + 560, a0 = 42, a1 = a0 - 84 * ringQ;
        const pts = Array.from({length: 30}).map((_, k) => rimPt(PC.x, PC.y, rr, a0 + ((a1 - a0) * k) / 29));
        const [ex, ey] = rimPt(PC.x, PC.y, rr, a1);
        return (
          <g>
            <path d={`M ${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')}`} stroke={RK.cyan} strokeWidth={26} fill="none" strokeLinecap="round" />
            <g transform={`translate(${f(ex)} ${f(ey)}) rotate(${f(a1 + 180)})`}><path d="M 34 0 L -18 -36 L -18 36 Z" fill={RK.cyan} /></g>
          </g>
        );
      })()}
      {/* gravity arrows (H) */}
      {t > 30 && (() => {
        const gq = (i: number) => ae.out(t, Q.gravitasi + i * 0.07, Q.gravitasi + 0.45 + i * 0.07) * (1 - ae.in(t, Q.sekitar2 - 0.2, Q.sekitar2 + 0.15));
        const hug = 1 - 0.12 * (Math.max(0, Math.sin(clamp01((t - Q.erat) / 0.6) * Math.PI * 2)));
        const sideA = [-7, 6.5];
        const out: React.ReactNode[] = [];
        sideA.forEach((da, i) => {
          const q = gq(i);
          if (q <= 0.01) return;
          const [x0, y0] = rimPt(PC.x, PC.y, PR, PH.hero + rp + da, 250 * hug), [x1, y1] = rimPt(PC.x, PC.y, PR, PH.hero + rp + da, 44);
          out.push(<Arrow key={i} x0={x0} y0={y0} x1={x1} y1={y1} q={q} w={20} color={RK.yellow} />);
        });
        const q2 = gq(2);
        if (q2 > 0.01) {
          const [x0, y0] = rimPt(PC.x, PC.y, PR, PH.hero + rp - 2.2, 330 * hug), [x1, y1] = rimPt(PC.x, PC.y, PR, PH.hero + rp - 2.2, 190);
          out.push(<Arrow key="top" x0={x0} y0={y0} x1={x1} y1={y1} q={q2} w={24} color={RK.yellow} />);
        }
        const sp = ae.out(t, Q.puterannya, Q.puterannya + 0.5) * (1 - ae.in(t, Q.sekitar2 - 0.2, Q.sekitar2 + 0.15));
        if (sp > 0.01) {
          const ph = (t > Q.ngurangin ? lerp(PH.hero, PH.scale, ae.ease(t, Q.ngurangin, Q.berat)) : PH.hero) + rp + 1.8;
          const [x0, y0] = rimPt(PC.x, PC.y, PR, ph, 200 + (t > Q.ngurangin ? 34 : 0)), [x1, y1] = rimPt(PC.x, PC.y, PR, ph, 232 + (t > Q.ngurangin ? 34 : 0));
          out.push(<Arrow key="sp" x0={x0} y0={y0} x1={x1} y1={y1} q={sp} w={8} color={RK.cyan} />);
        }
        return out;
      })()}
    </g>
  );
  // screen-space labels on the planet
  const lbl = (phi: number, h: number, dy = 0): P2 => {
    const [x, y] = rimPt(PC.x, PC.y, PR, phi + rp, h);
    const [sx, sy] = toS(cam, x, y);
    return [sx, sy + dy];
  };
  const gOut = 1 - ae.in(t, S.lock[0] - 0.2, S.lock[0] + 0.15);
  const gTags = t > 30 && t < S.lock[0] + 0.3 && [
    {phi: PH.hero, h: 200, txt: 'Kamu', at: Q.kamu3 + 0.15, col: RK.yellow},
    {phi: PH.house - 3, h: 320, txt: 'Rumahmu', at: Q.rumahmu + 0.1, col: RK.cyan},
    {phi: PH.boat - 3, h: 130, txt: 'Laut', at: Q.laut + 0.1, col: RK.sky},
    {phi: PH.palmB + 12, h: 400, txt: 'Udara', at: Q.udaranya + 0.1, col: RK.lilac},
  ].map((g, i) => {
    const [x, y] = lbl(g.phi, g.h);
    const q = popScale(t, g.at, 1.2) * gOut;
    const w = g.txt.length * 0.58 * 40 + 44;
    return (
      <g key={i}>
        <Tag x={x} y={y} text={g.txt} q={q} size={40} bg={g.col} color={RK.ink} />
        <Badge x={x + w / 2 + 6} y={y - 26} r={22} q={popScale(t, Q.nggak5 + i * 0.1, 1.3) * gOut} ok />
      </g>
    );
  });
  const qm = t < 30 ? popScale(t, Q.kenapa1, 1.2) : 0;
  const qm2 = t < 30 ? popScale(t, Q.kerasa0 + 0.05, 1.2) : 0, qm3 = t < 30 ? popScale(t, Q.apa, 1.2) : 0;
  const qmX = DOT_W[0], qmY = DOT_W[1] - 0.28 * 190;
  // gravity / spin labels (H)
  const gravL = t > 30 ? popScale(t, Q.gravitasi + 0.3, 1.2, Q.sekitar2 + 0.15) : 0;
  const spinL = t > 30 ? popScale(t, Q.puterannya + 0.3, 1.2, Q.sekitar2 + 0.15) : 0;
  const [glx, gly] = lbl(PH.hero - 9, 160);
  const spPhi = (t > Q.ngurangin ? lerp(PH.hero, PH.scale, ae.ease(t, Q.ngurangin, Q.berat)) : PH.hero) + 1.8;
  const [slx, sly] = lbl(spPhi, 250 + (t > Q.ngurangin ? 34 : 0));
  const wheel = -(cam.r ?? 0);
  const [pcx, pcy] = toS(cam, PC.x, PC.y);
  return (
    <>
      <SpaceBack t={t} wheel={wheel} wx={pcx} wy={pcy} />
      <Svg>
        <g transform={camT(cam)}>
          <Globe x={PC.x} y={PC.y} r={PR} lon0={lon0At(t)} el={90} tilt={0} t={t} landQ={landQ} />
          {items}
          {qm > 0.01 && <QM x={qmX} y={qmY} size={190} q={qm} t={t} seed={1} />}
          {qm2 > 0.01 && <QM x={qmX - 210} y={qmY + 70} size={110} q={qm2} t={t} seed={2} />}
          {qm3 > 0.01 && <QM x={qmX + 200} y={qmY + 40} size={120} q={qm3} t={t} seed={3} />}
        </g>
        {gTags}
        <Tag x={glx - 40} y={gly} text="gravitasi" q={gravL} size={40} bg={RK.yellow} color={RK.ink} />
        <Tag x={Math.min(880, slx + 150)} y={sly - 20} text="efek putaran" q={spinL} size={32} bg={RK.cyan} color={RK.ink} />
        <PlanetOverlay t={t} cam={cam} />
      </Svg>
    </>
  );
};

const QM: React.FC<{x: number; y: number; size: number; q: number; t: number; seed: number}> = ({x, y, size, q, t, seed}) => (
  <g transform={`translate(${f(x)} ${f(y + wiggle(t, 0.3, 8, seed))}) scale(${f(q)}) rotate(${f(wiggle(t, 0.3, 4, seed))} 0 ${f(size * 0.28)})`}>
    <text x={6} y={size * 0.36 + 8} textAnchor="middle" fill={RK.space} style={{fontFamily: HEAD, fontWeight: 800, fontSize: size}}>?</text>
    <text x={0} y={size * 0.36} textAnchor="middle" fill={RK.white} style={{fontFamily: HEAD, fontWeight: 800, fontSize: size}}>?</text>
  </g>
);
/** screen position of the big "?" dot (iris centre into the teal world) */
const qDot = (t: number): P2 => toS(planetCam(t), DOT_W[0], DOT_W[1]);

/** Screen overlays of H / I / J: magnifier on the scale, 3-in-1.000 grid, brake icon, KERASA!, end card. */
const PlanetOverlay: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  if (t < 30) return null;
  const mg = popScale(t, Q.sedikit + 0.05, 1.1, Q.sekitar2 + 0.1);
  const [scx, scy] = (() => {
    const [x, y] = rimPt(PC.x, PC.y, PR, PH.scale + rotP(t), 20);
    return toS(cam, x, y);
  })();
  const gridQ = ae.out(t, Q.sekitar2 - 0.05, Q.sekitar2 + 0.35) * (1 - ae.ease(t, Q.jadi - 0.45, Q.jadi + 0.25));
  const brakeQ = popScale(t, Q.bumi3, 1.1, Q.nah + 0.05);
  const press = ae.out(t, Q.ngerem - 0.04, Q.ngerem + 0.12) * (1 - ae.ease(t, Q.ngerem + 0.5, Q.ngerem + 0.9));
  const kq = popScale(t, Q.nah, 1.0, S.end[0] + 0.2);
  const endQ = ae.out(t, Q.bumi4 - 0.2, Q.bumi4 + 0.4);
  return (
    <g>
      {/* magnifier on the scale reading */}
      {mg > 0.01 && (
        <g>
          <path d={`M ${f(scx + 20)} ${f(scy - 30)} L ${f(scx + 150 * mg)} ${f(scy - 200 * mg)}`} stroke={RK.white} strokeWidth={5} strokeDasharray="10 10" opacity={0.8} />
          <IconCircle x={scx + 190} y={scy - 300} r={130} q={mg} ring={RK.lime} fill={RK.ink} label="sedikit banget" labelQ={popScale(t, Q.sedikit + 0.3, 1.2)}>
            <text x={0} y={-6} textAnchor="middle" fill={RK.starDim} style={{fontFamily: HEAD, fontWeight: 700, fontSize: 34}}>100%</text>
            <path d="M -56 -16 L 56 -30" stroke={RK.magenta} strokeWidth={7} strokeLinecap="round" opacity={ae.out(t, Q.sedikit + 0.25, Q.sedikit + 0.5)} />
            <text x={0} y={56} textAnchor="middle" fill={RK.lime} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 60}}>99,7%</text>
          </IconCircle>
        </g>
      )}
      {/* 3 of 1.000 */}
      {gridQ > 0.01 && (
        <g transform={`translate(0 ${f((1 - gridQ) * -40)})`} opacity={clamp01(gridQ * 1.5)}>
          <rect x={90} y={262} width={900} height={620} rx={40} fill={RK.ink} />
          <text x={140} y={346} fill={RK.white} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 64}}>
            <tspan fill={RK.magenta}>{t > Q.n3 ? '3' : ''}</tspan>{t > Q.n3 ? ' per ' : ''}{t > Q.seribu - 0.05 ? '1.000' : ''}
          </text>
          <text x={940} y={346} textAnchor="end" fill={RK.starDim} style={{fontFamily: TEXT, fontWeight: 600, fontSize: 32}}>berat yang "hilang"</text>
          <DotGrid x={150} y={400} cols={40} rows={23} step={20.4} t={t} at={Q.sekitar2 + 0.05} hot={[512, 553, 594]} hotAt={Q.seribu} />
          <text x={540} y={870 - 18} textAnchor="middle" fill={RK.starDim} style={{fontFamily: TEXT, fontWeight: 600, fontSize: 30}}>tiap titik = 1 bagian dari 1.000</text>
        </g>
      )}
      {/* brake pedal */}
      {brakeQ > 0.01 && (
        <IconCircle x={820} y={560} r={120} q={brakeQ} ring={RK.coral} fill={RK.space3} label="ngerem?" labelQ={popScale(t, Q.ngerem - 0.1, 1.2, Q.nah + 0.05)}>
          <g transform={`rotate(${f(press * 26)} 0 40)`}><BrakePedal /></g>
        </IconCircle>
      )}
      {kq > 0.01 && (
        <g transform={`translate(540 520) rotate(${f(-4 + wiggle(t, 0.3, 2, 4))}) scale(${f(kq)})`}>
          <text x={8} y={50} textAnchor="middle" fill={RK.ink} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 150}}>KERASA!</text>
          <text x={0} y={42} textAnchor="middle" fill={RK.yellow} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 150}}>KERASA!</text>
        </g>
      )}
      {/* end card */}
      {endQ > 0.01 && (
        <g>
          <g transform={`translate(0 ${f((1 - endQ) * 40)})`} opacity={clamp01(endQ * 1.4)}>
            <text x={540} y={400} textAnchor="middle" fill={RK.white} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 104}}>Kita Lagi Ngebut</text>
            <text x={540} y={478} textAnchor="middle" fill={RK.yellow} style={{fontFamily: TEXT, fontWeight: 600, fontSize: 56}}>tapi nggak kerasa</text>
          </g>
          {[{x: 300, txt: '1.670 km/jam', sub: 'muter', col: RK.cyan, at: Q.nggak4}, {x: 780, txt: '107.000 km/jam', sub: 'ngelilingin Matahari', col: RK.orange, at: Q.nggak4 + 0.12}].map((c, i) => {
            const q = popScale(t, c.at, 1.1);
            if (q <= 0.01) return null;
            return (
              <g key={i} transform={`translate(${c.x} 1440) scale(${f(q)})`}>
                <rect x={-210} y={-50} width={420} height={100} rx={50} fill={RK.ink} />
                <circle cx={-160} cy={0} r={30} fill={c.col} />
                <text x={-112} y={-4} fill={RK.white} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 40}}>{c.txt}</text>
                <text x={-112} y={32} fill={RK.starDim} style={{fontFamily: TEXT, fontWeight: 600, fontSize: 24}}>{c.sub}</text>
              </g>
            );
          })}
          {(() => {
            const q = popScale(t, Q.rem - 0.05, 1.1);
            if (q <= 0.01) return null;
            return (
              <g transform={`translate(880 650) scale(${f(q)})`}>
                <circle r={82} fill={RK.coral} />
                <circle r={70} fill={RK.space3} />
                <g transform="scale(0.62)"><BrakePedal /></g>
                <circle r={60} fill="none" stroke={RK.coral} strokeWidth={12} />
                <path d="M -42 -42 L 42 42" stroke={RK.coral} strokeWidth={12} strokeLinecap="round" />
              </g>
            );
          })()}
          {/* moon critters circling the planet */}
          {[0, 1].map((i) => {
            const [pcx, pcy] = toS(cam, PC.x, PC.y);
            const a = t * 0.9 + i * Math.PI;
            const q = popScale(t, Q.bumi4 + 0.2 + i * 0.15, 1.1);
            const front = Math.sin(a) > 0;
            if (q <= 0.01 || !front) return null;
            return <Critter key={i} look={i ? CAST.moon2 : CAST.moon} x={pcx + Math.cos(a) * 430} y={pcy + Math.sin(a) * 150 - 120} r={42 * q} t={t} seed={8 + i} pose={{mood: 'happy', lookX: -Math.cos(a)}} />;
          })}
        </g>
      )}
    </g>
  );
};

// =====================================================================================================================
// E  TEAL DATA WORLD: constant speed (not felt) vs braking (felt) + speed/time graph
// =====================================================================================================================
const CarVignette: React.FC<{t: number; w: number; h: number; mode: 'cruise' | 'brake'; color: string}> = ({t, w, h, mode, color}) => {
  const ev = [Q.yang0 + 0.15, Q.perubahan + 0.1];
  const env = (tt: number) => ev.reduce((s, b) => s + (tt > b ? Math.exp(-(tt - b) * 2.5) : 0), 0);
  const v0 = 520;
  const off = mode === 'cruise' ? v0 * t : v0 * t - ev.reduce((s, b) => s + (t > b ? (v0 * 0.9 * (1 - Math.exp(-(t - b) * 2.5))) / 2.5 : 0), 0);
  const jerk = mode === 'brake' ? ev.reduce((s, b) => s + (t > b ? Math.exp(-(t - b) * 4) * Math.sin((t - b) * 9) : 0), 0) : 0;
  const k = Math.min(1, (w - 60) / 420);
  const gy = h - 70;
  const lean = mode === 'brake' ? 16 * clamp01(jerk) - 6 * clamp01(-jerk) : 0;
  const pitch = mode === 'brake' ? 4 * jerk : wiggle(t, 0.6, 0.6, 2);
  return (
    <g>
      <rect x={20} y={gy - 4} width={w - 40} height={52} rx={14} fill="#0A2E36" />
      {Array.from({length: 8}).map((_, i) => {
        const x = ((i * 110 - off) % 880 + 880) % 880 - 60;
        if (x < 30 || x > w - 110) return null;
        return <rect key={i} x={x} y={gy + 18} width={70} height={10} rx={5} fill={RK.yellow} />;
      })}
      {mode === 'cruise' && [0, 1, 2].map((i) => <rect key={i} x={w / 2 - 250 * k - ((t * 300 + i * 50) % 60)} y={gy - 130 * k + i * 30 * k} width={70 * k} height={7} rx={3} fill="#5BB3C0" />)}
      <g transform={`translate(${f(w / 2)} ${f(gy)}) scale(${f(k)}) rotate(${f(pitch)} 150 0)`}>
        {/* window glass behind the driver */}
        <path d="M -120 -122 L -100 -205 L 50 -205 L 100 -122 Z" fill="#9BE6FF" />
        <Person look={HERO_BARE} x={-60} y={-40} s={0.42} t={t} seed={5} pose={{sit: true, lean, tilt: lean * 0.4, mood: mode === 'brake' && jerk > 0.2 ? 'shock' : 'smug', front: {a: 70 + lean, b: 10}, back: {a: 60, b: 10}, lookX: 0.6}} />
        {/* body panels over the legs */}
        <path d={`M -190 -30 L -190 -100 Q -190 -124 -160 -124 L 130 -124 Q 175 -118 190 -80 L 196 -30 Z`} fill={color} />
        <path d="M -128 -124 L -104 -214 L 54 -214 L 108 -124 L 92 -124 L 46 -200 L -92 -200 L -112 -124 Z" fill={tone(color, -0.15)} />
        <rect x={-30} y={-206} width={14} height={84} fill={tone(color, -0.15)} />
        <rect x={-190} y={-62} width={386} height={14} fill={tone(color, -0.25)} />
        <rect x={168} y={-104} width={22} height={18} rx={6} fill={RK.yellow} />
        <rect x={-196} y={-100} width={16} height={22} rx={5} fill={mode === 'brake' && env(t) > 0.3 ? RK.magenta : tone(color, -0.35)} />
        {[-110, 120].map((x) => (
          <g key={x} transform={`translate(${x} -26)`}>
            <circle r={40} fill={RK.ink} />
            <circle r={20} fill="#C9C3DE" />
            <rect x={-3} y={-20} width={6} height={40} fill="#8E87B5" transform={`rotate(${f((off / 40) * 57.3)})`} />
          </g>
        ))}
      </g>
    </g>
  );
};

let TK: GlideKey[] | null = null;
const tealCam = (t: number): Cam => {
  if (!TK) {
    // starts zoomed in round the "?" dot the iris opens from (push-through), settles, keeps floating
    const [dx, dy] = qDot(S.iris[0]);
    TK = [
      {t: S.iris[0], c: {x: dx - (dx - 540) / 1.5, y: dy - (dy - 960) / 1.5, s: 1.5}},
      {t: S.iris[1] + 0.6, c: {x: 540, y: 960, s: 1.0}},
      {t: 29.0, c: {x: 546, y: 966, s: 1.02}},
      {t: 31.2, c: {x: 536, y: 972, s: 1.035}},
      {t: S.fly[0], c: {x: 540, y: 962, s: 1.0}},
      {t: S.fly[1], c: {x: 540, y: 930, s: 0.94}},
    ];
  }
  return drift(glide(t, TK), t, 5, 5);
};
const TealScene: React.FC<{t: number}> = ({t}) => {
  const cam = tealCam(t);
  const c1 = popScale(t, Q.tubuh - 0.1, 1.0);
  const split = ae.ease(t, Q.yang0 - 0.15, Q.yang0 + 0.5);
  const c2 = popScale(t, Q.yang0 + 0.05, 1.0);
  const x1 = lerp(130, 60, split), w1 = lerp(820, 470, split), h1 = lerp(560, 470, split);
  const graphQ = ae.out(t, Q.tubuh + 0.35, Q.tubuh + 0.85);
  const l1 = ae.ease(t, Q.kecepatan0, Q.kecepatan0 + 0.8);
  const l2 = ae.ease(t, Q.perubahan, Q.perubahan + 0.9);
  const G0 = {x: 140, y: 1360, w: 820, h: 330};
  const y1 = G0.y - 210, y2 = G0.y - 70;
  const stepX = 560;
  const line2 = `M ${G0.x + 20} ${y1} L ${stepX - 30} ${y1} C ${stepX} ${y1} ${stepX - 10} ${y2} ${stepX + 30} ${y2} L ${G0.x + G0.w - 20} ${y2}`;
  return (
    <Svg>
      <rect x={0} y={0} width={1080} height={1920} fill={RK.teal} />
      <g transform={camT({x: 540 + (cam.x - 540) * 0.5, y: 960 + (cam.y - 960) * 0.5, s: 1 + (cam.s - 1) * 0.5})}>
        {[[120, 220, 210], [980, 520, 260], [880, 1640, 300], [60, 1500, 180], [560, 960, 120], [-200, 900, 260], [1300, 1100, 280]].map(([x, y, r], i) => (
          <circle key={i} cx={x + wiggle(t, 0.05, 20, i)} cy={y + wiggle(t, 0.04, 16, i + 3)} r={r} fill={RK.teal3} opacity={0.5} />
        ))}
      </g>
      <g transform={camT(cam)}>
      <Card x={x1} y={300} w={w1} h={h1} q={c1} title="Kecepatan tetap" accent={RK.cyan}>
        <CarVignette t={t} w={w1} h={h1 - 40} mode="cruise" color={RK.amber} />
        <Tag x={w1 / 2} y={h1 - 2} text="nggak kerasa" q={popScale(t, Q.ngerasain + 0.2, 1.2)} size={38} bg={RK.cyan} color={RK.ink} />
      </Card>
      <Card x={550} y={300} w={470} h={470} q={c2} title="Ngegas / ngerem" accent={RK.magenta}>
        <CarVignette t={t} w={470} h={430} mode="brake" color={RK.lilac} />
        <Tag x={235} y={468} text="kerasa!" q={popScale(t, Q.yang0 + 0.35, 1.2)} size={38} bg={RK.magenta} color={RK.white} />
        <Badge x={400} y={160} r={30} q={popScale(t, Q.yang0 + 0.2, 1.3) * (1 - ae.in(t, Q.yang0 + 0.9, Q.yang0 + 1.1)) + popScale(t, Q.perubahan + 0.15, 1.3) * (t > Q.perubahan ? 1 : 0)} ok={false} />
      </Card>
      {graphQ > 0.01 && (
        <g opacity={clamp01(graphQ * 1.4)} transform={`translate(0 ${f((1 - graphQ) * 50)})`}>
          <rect x={G0.x - 70} y={G0.y - G0.h - 70} width={G0.w + 120} height={G0.h + 150} rx={36} fill={RK.teal2} />
          <path d={`M ${G0.x} ${G0.y - G0.h} L ${G0.x} ${G0.y} L ${G0.x + G0.w} ${G0.y}`} stroke="#5BB3C0" strokeWidth={6} fill="none" strokeLinecap="round" />
          <text x={G0.x + 16} y={G0.y - G0.h + 14} fill="#9FD6DE" style={{fontFamily: TEXT, fontWeight: 600, fontSize: 32}}>kecepatan</text>
          <text x={G0.x + G0.w} y={G0.y + 44} textAnchor="end" fill="#9FD6DE" style={{fontFamily: TEXT, fontWeight: 600, fontSize: 32}}>waktu</text>
          <path d={`M ${G0.x + 20} ${y1 - 40} L ${G0.x + G0.w - 20} ${y1 - 40}`} stroke={RK.cyan} strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${l1.toFixed(4)} 2`} />
          {l2 > 0.001 && <path d={line2} stroke={RK.magenta} strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${l2.toFixed(4)} 2`} />}
          <Tag x={G0.x + G0.w - 150} y={y1 - 86} text="tetap = nggak kerasa" q={popScale(t, Q.kecepatan0 + 0.7, 1.2)} size={30} bg={RK.cyan} color={RK.ink} />
          {(() => {
            const q = popScale(t, Q.perubahan + 0.45, 1.2);
            return q > 0.01 ? (
              <g>
                <circle cx={stepX} cy={(y1 + y2) / 2} r={34 * q} fill="none" stroke={RK.yellow} strokeWidth={7} />
                <Tag x={stepX + 190} y={(y1 + y2) / 2 + 6} text="berubah = kerasa!" q={popScale(t, Q.kecepatan1, 1.2)} size={30} bg={RK.magenta} color={RK.white} />
              </g>
            ) : null;
          })()}
        </g>
      )}
      </g>
    </Svg>
  );
};

// =====================================================================================================================
// F  FLIGHT: airliner → push through the window → cabin pour → pull out (all one velocity) → morph into the planet
// =====================================================================================================================
const PLW: P2 = [540, 900];
const CUT = PLANE.cut;
const CUT_C: P2 = [PLW[0] + CUT.x + CUT.w / 2, PLW[1] + CUT.y + CUT.h / 2];
const KC = CUT.w / 1080;
const CAM_PL: Cam = {x: 540, y: 940, s: 1};
const CAM_CAB: Cam = {x: CUT_C[0], y: CUT_C[1], s: (1 / KC) * 1.045};
const CAM_PL_FAR: Cam = {x: 540 - 320 / 0.38, y: 900 + 260 / 0.38, s: 0.38};
const PLK: GlideKey[] = [
  {t: S.fly[0] - 0.4, c: {...CAM_PL_FAR, x: CAM_PL_FAR.x - 60, s: 0.36}},
  {t: S.fly[0], c: CAM_PL_FAR},
  {t: S.fly[1], c: {x: 548, y: 950, s: 0.97}},
  {t: S.push[0], c: {x: 542, y: 940, s: 1.0}},
  {t: S.push[1], c: CAM_CAB},
  {t: 38.3, c: {x: CUT_C[0] + 0.4, y: CUT_C[1] + 0.3, s: CAM_CAB.s * 1.03}},
  {t: S.pullF[0], c: {x: CUT_C[0] + 0.2, y: CUT_C[1] + 0.6, s: CAM_CAB.s * 1.06}},
  {t: S.pullF[1], c: {x: 540, y: 930, s: 0.92}},
  {t: S.swap, c: {x: 540, y: 960, s: 1}},
  {t: S.grow[1], c: {x: 0, y: 0, s: 1}}, // replaced below: the planet's grow pose seen from the plane world
];
PLK[PLK.length - 1].c = equivCam(PK_G[2].c, PLANET_G0, PLK[PLK.length - 2].c);
PK_G[0].c = equivCam(PLK[PLK.length - 3].c, PLK[PLK.length - 2].c, PLANET_G0);
const planeCam = (t: number): Cam => drift(glide(t, PLK), t, 5, 2);
// cabin: hero seated, pour from a raised bottle (straight stream), velocity arrows
const HERO_CAB = {x: 250, y: CABIN_FLOOR, s: 1.75};
const pourPose = (t: number): PersonPose => {
  const raise = ae.antic(t, Q.nuang - 0.35, Q.nuang + 0.1) * (1 - ae.ease(t, 37.95, 38.45));
  return {
    sit: true, knee: 0, mood: t > Q.lurus ? 'happy' : 'calm', lookX: lerp(0.3, 0.9, raise), lookY: lerp(0, 0.4, raise), lean: 2 * raise,
    front: {a: lerp(60, 172, raise), b: lerp(60, -6, raise)}, back: {a: -10, b: 30},
    propRot: lerp(10, 108, ae.ease(t, Q.nuang, Q.nuang + 0.3)) * (1 - ae.ease(t, 37.85, 38.2)) + 10 * ae.ease(t, 37.85, 38.2),
  };
};
const mouthAt = (t: number): P2 => {
  const pose = pourPose(t);
  const [hx, hy] = handPos(HERO_CAB.x, HERO_CAB.y, HERO_CAB.s, t, pose, 'front', 1, 3);
  const a = ((pose.propRot ?? 0) * Math.PI) / 180;
  return [hx + Math.sin(a) * 68 * HERO_CAB.s, hy - Math.cos(a) * 68 * HERO_CAB.s];
};
const GLASS_X = mouthAt(36.5)[0];
const GLASS_Y = 1428;
const CabinContent: React.FC<{t: number}> = ({t}) => {
  const pose = pourPose(t);
  const [mx, my] = mouthAt(t);
  const s0 = Q.nuang + 0.22, s1 = 37.92;
  const level = 0.06 + 0.7 * ae.ease(t, s0 + 0.15, s1);
  const surf = GLASS_Y - 140 * 0.92 * level;
  const head = ae.in(t, s0, s0 + 0.16), tail = ae.in(t, s1, s1 + 0.18);
  const sy0 = lerp(my, surf, tail), sy1 = lerp(my, surf, head);
  const plumb = ae.ease(t, Q.lurus - 0.1, Q.lurus + 0.3) * (1 - ae.ease(t, Q.soalnya, Q.soalnya + 0.4));
  const arrows = [
    {at: Q.kamu2, x: 70, y: 980, txt: 'kamu'},
    {at: Q.airnya1, x: GLASS_X + 70, y: 1210, txt: 'air'},
    {at: Q.gelasnya, x: GLASS_X + 70, y: 1340, txt: 'gelas'},
  ];
  return (
    <CabinSet t={t}>
      <Person look={HERO_BOTTLE} x={HERO_CAB.x} y={HERO_CAB.y} s={HERO_CAB.s} t={t} seed={3} pose={pose} />
      {t > s0 && t < s1 + 0.2 && sy1 > sy0 + 2 && (
        <g>
          <rect x={mx - 7} y={sy0} width={14} height={sy1 - sy0} rx={7} fill="#4DB8FF" />
          <rect x={mx - 2} y={sy0} width={4} height={sy1 - sy0} fill="#9BE6FF" />
        </g>
      )}
      <Glass x={GLASS_X} y={GLASS_Y} level={level} slosh={t > s0 && t < s1 ? wiggle(t, 1.1, 2, 3) : 0} />
      {plumb > 0.01 && (
        <g>
          <path d={`M ${f(GLASS_X + 70)} ${f(my - 10)} L ${f(GLASS_X + 70)} ${f(my - 10 + (GLASS_Y - my) * plumb)}`} stroke={RK.magenta} strokeWidth={6} strokeDasharray="14 12" />
          <Tag x={GLASS_X + 160} y={my + 60} text="lurus" q={popScale(t, Q.lurus, 1.2, Q.soalnya + 0.4)} size={44} bg={RK.magenta} color={RK.white} />
          <Badge x={GLASS_X + 250} y={my + 10} r={28} q={popScale(t, Q.lurus + 0.15, 1.3, Q.soalnya + 0.4)} ok />
        </g>
      )}
      {arrows.map((a, i) => {
        const q = ae.out(t, a.at, a.at + 0.45);
        if (q <= 0.01) return null;
        return (
          <g key={i}>
            <Arrow x0={a.x} y0={a.y} x1={a.x + 200} y1={a.y} q={q} w={22} color={RK.cyan} />
            <Tag x={a.x + 100} y={a.y - 50} text={a.txt} q={popScale(t, a.at + 0.1, 1.2)} size={40} bg={RK.ink} color={RK.white} />
          </g>
        );
      })}
    </CabinSet>
  );
};

const PlaneScene: React.FC<{t: number; idKey: string}> = ({t, idKey}) => {
  const cam = planeCam(t);
  const m = ae.ease(t, S.morph[0], S.morph[1]);
  const inside = ae.ease(t, S.push[0], S.push[1]) * (1 - ae.ease(t, S.pullF[0], S.pullF[1]));
  const bob = (1 - inside) * (1 - m);
  const px = PLW[0], py = PLW[1] + wiggle(t, 0.25, 6, 1) * bob;
  const rot = wiggle(t, 0.2, 0.8, 2) * bob;
  const cutOpen = ae.out(t, S.push[0] - 0.05, S.push[0] + 0.45) * (1 - ae.in(t, S.morph[0] - 0.35, S.morph[0] + 0.02));
  const space = ae.ease(t, S.space[0], S.space[1]) * 2300;
  const contrail = (1 - m) * ae.out(t, 32.3, 33.2);
  const big = ae.out(t, S.pullF[1] - 0.2, S.pullF[1] + 0.3) * (1 - ae.in(t, S.morph[0] - 0.1, S.morph[0] + 0.2));
  return (
    <>
      <SkyBack t={t} speed={260} />
      {space > 1 && <Iris cx={540} cy={toS(cam, PLW[0], PLW[1])[1]} r={space}><SpaceBack t={t} /></Iris>}
      <Svg>
        <g transform={camT(cam)}>
          {contrail > 0.01 && [0, 1].map((i) => (
            <rect key={i} x={px - 1500} y={py + 108 + i * 34} width={1440 * contrail} height={12} rx={6} fill="#EAF2FF" opacity={0.85 - i * 0.25} />
          ))}
          <g transform={`translate(${f(px)} ${f(py)}) rotate(${f(rot)})`}>
            <Airliner t={t} idKey={idKey} cutOpen={cutOpen} morph={m}
              cut={<g transform={`translate(${CUT.x} ${CUT.y}) scale(${KC.toFixed(6)})`}><CabinContent t={t} /></g>} />
          </g>
          {big > 0.01 && (
            <g>
              <Arrow x0={px - 420} y0={py - 250} x1={px + 420} y1={py - 250} q={big} w={30} color={RK.yellow} />
              <Tag x={px} y={py - 320} text="semuanya ngebut bareng" q={popScale(t, Q.ngebut1 + 0.2, 1.1)} size={44} bg={RK.yellow} color={RK.ink} />
            </g>
          )}
        </g>
        <Tag x={540} y={560} text="terbang mulus" q={popScale(t, Q.terbang, 1.2, Q.mulus + 0.45)} size={46} bg={RK.white} color={RK.ink} />
      </Svg>
    </>
  );
};

// =====================================================================================================================
// episode
// =====================================================================================================================
const BLUR: Array<[number, number]> = [
  [4.45, 5.15], [S.dive[0] + 0.3, S.dive[1] + 0.15], [Q.kelempar, Q.kelempar + 0.45], [Q.kelempar + 0.62, Q.kenapa1],
  [S.push[0] + 0.35, S.push[1] - 0.05], [S.pullF[0] + 0.2, S.pullF[1] - 0.2], [S.fling[0], S.fling[1] + 0.03],
];

const Frame: React.FC<{t: number}> = ({t}) => {
  const key = `k${Math.round(t * 48000)}`;
  if (t < S.dive[1]) return <ZoomWorld t={t} />;
  if (t < S.iris[0]) return <PlanetScene t={t} />;
  if (t < S.iris[1]) {
    const [cx, cy] = qDot(t);
    return (
      <>
        <PlanetScene t={t} />
        <Iris cx={cx} cy={cy} r={14 + 2300 * ae.in(t, S.iris[0], S.iris[1])}><TealScene t={t} /></Iris>
      </>
    );
  }
  if (t < S.fly[0]) return <TealScene t={t} />;
  if (t < S.fly[1]) {
    // the airliner flies in over the teal world inside a growing porthole of sky; the camera glides in on it
    const [px, py] = toS(planeCam(t), PLW[0] + 30, PLW[1]);
    const r = 250 * ae.out(t, S.fly[0], S.fly[0] + 0.35) + 2200 * ae.ease(t, S.fly[0] + 0.25, S.fly[1]);
    return (
      <>
        <TealScene t={t} />
        <Iris cx={px} cy={py} r={r}><PlaneScene t={t} idKey={key} /></Iris>
      </>
    );
  }
  if (t < S.swap) return <PlaneScene t={t} idKey={key} />;
  return <PlanetScene t={t} />;
};

const PILLS: Array<{a: number; b?: number; text: string; bg: string; color?: string}> = [
  {a: 0.1, b: 4.15, text: 'Kecepatan Kamu', bg: RK.yellow},
  {a: 5.3, b: S.orbit[0] + 0.1, text: 'Rotasi Bumi', bg: RK.cyan},
  {a: 16.3, b: S.dive[0] + 0.1, text: 'Mengelilingi Matahari', bg: RK.orange},
  {a: 22.35, b: S.iris[0] + 0.2, text: 'Kok Nggak Kelempar?', bg: RK.magenta, color: RK.white},
  {a: 26.1, b: S.fly[0], text: 'Yang Bisa Dirasa', bg: RK.lime},
  {a: 32.8, b: S.morph[0], text: 'Di Dalam Pesawat', bg: RK.white},
  {a: 44.1, b: S.lock[0] + 0.2, text: 'Sama Kayak di Bumi', bg: RK.mint},
  {a: Q.gravitasi, b: Q.jadi, text: 'Gravitasi', bg: RK.yellow},
  {a: Q.jadi + 0.15, b: S.end[0] + 0.1, text: 'Kalau Bumi Ngerem…', bg: RK.coral, color: RK.white},
  {a: S.end[0] + 0.5, text: 'Bumi Nggak Punya Rem', bg: RK.cyan},
];

export const BumiNgebutEpisode: React.FC = () => {
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  return (
    <AbsoluteFill style={{background: RK.space, overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/orbit.mp3" words={C.words} music="audio/music/orbit.wav" bed={0.4} duck={0.14} sfx={ORBIT_SFX} />}
      <MotionBlur t={t} active={within(t, BLUR)} samples={12} shutter={0.5} render={(tt) => <Frame t={tt} />} />
      {PILLS.map((p, i) => <Pill key={i} t={t} a={p.a} b={p.b} text={p.text} bg={p.bg} color={p.color ?? RK.ink} />)}
      <Caption t={t} pages={PAGES} />
    </AbsoluteFill>
  );
};

// ===================================================================== SFX (audio/sfx/orbit/<name>.wav)
const s = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/orbit/${name}.wav`, vol});
export const ORBIT_SFX: Sfx[] = [
  s(Q.ngebut0 - 0.02, 'whoosh', 0.3), s(Q.kenceng0, 'blip', 0.35), s(Q.kenceng0 + 0.45, 'ping', 0.3), s(S.pull[0], 'swell', 0.4), s(4.55, 'whoosh', 0.42),
  s(Q.muter0, 'spin', 0.4), s(Q.porosnya, 'pop', 0.3), s(Q.pontianak, 'pop', 0.4), s(Q.n1670 + 0.7, 'ping', 0.4), s(Q.lebih + 0.15, 'whoosh', 0.3),
  s(Q.jet + 0.05, 'sparkle', 0.35), s(S.orbit[0], 'swell', 0.45), s(Q.matahari, 'pop', 0.3), s(Q.n107 + 0.8, 'ping', 0.4), s(S.dive[0] + 0.25, 'whoosh', 0.45),
  s(22.34, 'land', 0.4), s(Q.kelempar, 'whoosh', 0.35), s(Q.kelempar + 0.62, 'pop', 0.3), s(Q.kenapa1, 'pop', 0.4), s(S.iris[0], 'whoosh', 0.3),
  s(Q.tubuh - 0.1, 'pop', 0.3), s(Q.yang0 + 0.05, 'pop', 0.3), s(Q.yang0 + 0.15, 'brake', 0.25), s(Q.perubahan, 'blip', 0.3), s(S.fly[0] + 0.1, 'swell', 0.35),
  s(Q.mulus, 'sparkle', 0.3), s(S.push[0] + 0.5, 'whoosh', 0.4), s(Q.nuang + 0.22, 'pour', 0.5), s(Q.lurus, 'ping', 0.35), s(Q.kamu2, 'blip', 0.3),
  s(Q.gelasnya, 'blip', 0.28), s(Q.airnya1, 'blip', 0.28), s(S.pullF[0] + 0.35, 'whoosh', 0.4), s(Q.bareng0, 'chime', 0.35), s(S.morph[0], 'swell', 0.4),
  s(Q.kamu3 + 0.2, 'land', 0.35), s(Q.rumahmu, 'pop', 0.3), s(Q.udaranya, 'sparkle', 0.3), s(Q.semuanya1, 'spin', 0.4), s(Q.nggak5, 'chime', 0.35),
  s(Q.gravitasi, 'land', 0.35), s(Q.berat - 0.02, 'land', 0.4), s(Q.sedikit, 'blip', 0.3), s(Q.seribu, 'ping', 0.35), s(Q.ngerem, 'brake', 0.55),
  s(S.fling[1], 'land', 0.5), s(Q.nah, 'dong', 0.45), s(S.end[0] + 0.2, 'whoosh', 0.35), s(S.end[0] + 0.85, 'land', 0.35), s(Q.rem, 'chime', 0.45),
];
