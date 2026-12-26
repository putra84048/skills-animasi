// REFERENCE DEMO (Kreatorlab Motion Graphics v1.14) — read for structure only: scenes, camera moves, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts, and
// `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// This episode is PORTRAIT only (its cameras rest on 540/960). For landscape use `camOf(useFrame())`, NightVillage's
// landscape layout (picked automatically on a wide frame) and place every x/y again — see STYLES.md SEMESTA → Landscape.
// Kala Rahu is told as "katanya" on a story page; the god Wisnu is never drawn (only the cakra from off-frame).
import React from 'react';
import {AbsoluteFill, Easing, getInputProps} from 'remotion';
import {makeCues} from '../../lib/cues';
import {lerp, p, pagesFor, pb, pio, rnd, spline, StyleFonts, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {
  Cam, camPath, Captions, circ, Earth, EARTH, HEAD, Layer, layerK, Leader, mix, Moon, MOON_COPPER, MOON_DARK, MOON_PEN, Pill, polyD,
  puffD, rr, SEM, Shade2, ShadeLayer, ShadowedMoon, sparkleD, Stargazer, GAZE_REST, starsD, Sun, textW, toScr, useSemFonts, popIn,
} from '../../styles/semesta/kit';
import {
  Alu, angleArcD, BambooFence, Banana, Burst, Cakra, CandiBentar, Cam3, coneGeom, Constellation, ImpactRings, Joglo, KALA_NIGHT, KALA_PRINT, KalaBody,
  KalaHead, Kendi, Lesung, Meru, NIGHT, Onomato, orbitPaths, orbitPt, Palm, proj, safePillX, ShadowCone, SmallHouse, SpaceSky, SparkleStream, StampZero,
  StrataBand, SunsetBadge, SunsetRing, Terraces, TitleText, V3, VGarb, Villager, VPal, VPALS, ZERO, Lumbung, tuftsD,
  NightVillage, VILLAGE, grazeRay, raySub, Arrowhead, zeroCenterOf, zeroHoleD,
} from '../../styles/semesta/props';
import wordsFile from './words.json';

// SEMESTA episode — "Bulan ditelan raksasa?" (gerhana bulan, 80.8 s). One illustrated night world (a Java/Bali village under a
// full Moon) → the Kala Rahu myth told with respect (a book-page flashback, the god himself is never drawn — only his cakra) →
// up through the clouds into space for the real thing: Sun–Earth–Moon in line, umbra/penumbra, 12 full moons, the ≈5° tilted
// orbit + nodes + eclipse seasons (one 3D camera), 2023/2024 with zero totals, the red Moon, sunlight bent by the atmosphere,
// the sunset ring seen from the Moon — and back to the village under a red Moon. Flat colours only; light = posterized bands.

type P2 = [number, number];
const C = makeCues(wordsFile);
const WD = C.words;
const W = (i: number, w: string) => {
  const x = WD[i];
  if (!x || x.word.toLowerCase().replace(/[^a-z0-9-]/g, '') !== w.toLowerCase()) throw new Error(`semesta word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};
const END = C.duration;
export const SEMESTA_DURATION = C.duration + 1.2;

const T = {
  malam: W(0, 'malam'), bulan0: W(2, 'bulan'), pelan: W(4, 'pelan-pelan'), hilang0: W(5, 'hilang'), dimakan: W(6, 'dimakan'), gelap: W(7, 'gelap'),
  orang: W(8, 'orang-orang'), jawa: W(10, 'jawa'), bali: W(12, 'bali'), keluar0: W(13, 'keluar'), rumah: W(14, 'rumah'), memukul: W(15, 'memukul'), lesung: W(16, 'lesung'),
  dug0: W(17, 'dug'), dug1: W(18, 'dug'), dug2: W(19, 'dug'), katanya: W(20, 'katanya'), bulan1: W(21, 'bulan'), ditelan0: W(23, 'ditelan'), raksasa: W(24, 'raksasa'),
  kala0: W(25, 'kala'), rahu0: W(26, 'rahu'), kepala: W(27, 'kepala'), tanpa: W(28, 'tanpa'), badan0: W(29, 'badan'),
  leher: W(30, 'lehernya'), dipenggal: W(32, 'dipenggal'), dewa: W(33, 'dewa'), wisnu: W(34, 'wisnu'), gara: W(35, 'gara-gara'), nyolong: W(36, 'nyolong'), air: W(37, 'air'), abadi: W(38, 'keabadian'),
  tapi0: W(39, 'tapi'), nggak0: W(41, 'nggak'), badan1: W(43, 'badan'), bulan2: W(44, 'bulan'), ditelan1: W(46, 'ditelan'), keluar1: W(47, 'keluar'), lagi1: W(48, 'lagi'),
  aslinya: W(49, 'aslinya'), lebih: W(50, 'lebih'), keren: W(51, 'keren'),
  waktu: W(52, 'waktu'), gerhana0: W(53, 'gerhana'), bumi0: W(54, 'bumi'), persis: W(56, 'persis'), antara: W(58, 'antara'), matahari0: W(59, 'matahari'), bulan3: W(61, 'bulan'),
  bayangan0: W(62, 'bayangan'), jatuh: W(64, 'jatuh'), bulan4: W(66, 'bulan'),
  tapi1: W(67, 'tapi'), tiap0: W(68, 'tiap'), purnama1: W(69, 'purnama'), posisi: W(71, 'posisinya'), kok: W(73, 'kok'), jarang: W(75, 'jarang'),
  karena: W(76, 'karena'), orbit: W(77, 'orbit'), miring: W(79, 'miring'), lima: W(81, '5'), derajat: W(82, 'derajat'),
  biasanya: W(83, 'biasanya'), atas: W(87, 'atas'), bawah: W(90, 'bawah'), bayangan1: W(91, 'bayangan'),
  baru: W(93, 'baru'), kena: W(94, 'kena'), purnamanya: W(96, 'purnamanya'), titik: W(99, 'titik'), silang: W(100, 'persilangan'),
  musim: W(101, 'musim'), gerhana2: W(102, 'gerhana'), datang: W(104, 'datang'), tiap1: W(106, 'tiap'), enam: W(107, '6'),
  tahun: W(109, 'tahun'), y2023: W(110, '2023'), y2024: W(112, '2024'), nggak1: W(114, 'nggak'), total0: W(118, 'total'), sekali: W(120, 'sekali'),
  dan2: W(121, 'dan'), total1: W(123, 'total'), nggak2: W(125, 'nggak'), merah0: W(129, 'merah'),
  sinar: W(130, 'sinar'), nembus: W(132, 'nembus'), atmosfer: W(133, 'atmosfer'), belok: W(136, 'dibelokkan'), arah: W(138, 'arah'),
  birunya: W(140, 'birunya'), tersebar: W(141, 'tersebar'), udara: W(143, 'udara'), merah1: W(147, 'merah'), jingga: W(149, 'jingga'),
  jadi: W(150, 'jadi'), cahaya: W(154, 'cahaya'), semua: W(156, 'semua'), terbit: W(158, 'terbit'), terbenam: W(160, 'terbenam'), sekaligus: W(163, 'sekaligus'),
  kala1: W(164, 'kala'), cuma: W(166, 'cuma'), dongeng: W(167, 'dongeng'), tapi2: W(168, 'tapi'), memerah: W(172, 'memerah'),
  itu: W(173, 'itu'), bayangan2: W(174, 'bayangan'), planet: W(175, 'planet'), sendiri: W(177, 'sendiri'),
};
const PAGES = pagesFor(C.words, 4, 22);
const rad = (d: number) => (d * Math.PI) / 180;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lin = (t: number, a0: number, b0: number) => clamp01((t - a0) / (b0 - a0));
const bump = (t: number, a0: number, b0: number) => Math.sin(Math.PI * lin(t, a0, b0));
const easeIn = (t: number, a0: number, b0: number) => Math.pow(lin(t, a0, b0), 2);
/** pop in with overshoot at `a`, shrink away at `out`. */

// ===================================================================== scene clock (seconds)
const X = {
  rise: 24.42, rise1: 25.3, // village → space wipe
  toGrid0: 32.5, toGrid1: 33.5, // align diagram → 12 full moons
  toOrbit0: 36.85, toOrbit1: 37.45,
  toBoard0: 49.95, toBoard1: 50.95,
  zoom0: 55.62, zoom1: 56.64, // through the zero of the 2024 stamp
  toAtm0: 59.75, toAtm1: 60.45,
  toMoon0: 68.4, toMoon1: 69.35, // ride the red light down to the Moon
  tilt1: 70.2,
  dive0: 74.45, dive1: 75.25, // into Earth → back to the village
};

// ===================================================================== VILLAGE WORLD (scenes 1–3, 5, 16)
const VREST: Cam = {x: 540, y: 960, z: 1};
const MOON_A = {x: 720, y: 400, r: 150};
const MOON_END = {x: 770, y: 560, r: 150};
const UM = 2.7, PEN = 3.5; // Earth's umbra / penumbra radius on the Moon, in Moon radii
const shadowOff = (t: number) => {
  let o = -4.75;
  o = lerp(o, -1.95, pio(t, T.pelan - 0.05, T.gelap + 0.35));
  o = lerp(o, -1.5, pio(t, T.katanya - 0.1, T.raksasa + 0.4));
  return o;
};
const dimSteps = (t: number) => (p(t, 2.45, 2.8) + p(t, 3.05, 3.4) + p(t, 3.65, 4.0) + p(t, 4.25, 4.6)) / 4;
const DOOR: P2 = VILLAGE.portrait.door;
const LES = {x: 540, y: 1764, L: 640, top: 1676};
const depthS = (y: number) => lerp(0.74, 1.06, clamp01((y - 1420) / (1690 - 1420)));
type CrewM = {garb: VGarb; pal: VPal; seed: number; spot: P2; exit: number};
const CREW: CrewM[] = [
  {garb: 'peci', pal: VPALS.pak, seed: 1, spot: [284, 1694], exit: T.keluar0 - 0.02},
  {garb: 'kebaya', pal: VPALS.bu, seed: 2, spot: [432, 1690], exit: T.keluar0 + 0.2},
  {garb: 'udeng', pal: VPALS.bli, seed: 3, spot: [636, 1694], exit: T.keluar0 + 0.42},
  {garb: 'peci', pal: VPALS.mbah, seed: 4, spot: [782, 1690], exit: T.keluar0 + 0.64},
];
const DUGS = [T.dug0, T.dug1, T.dug2];
/** alu raise 0 (in the trough) → 1 (up); each Dug lands exactly on its word. */
const aluLift = (t: number) => {
  let v = p(t, 8.32, 8.86);
  DUGS.forEach((d, i) => {
    if (t >= d - 0.11) {
      const down = easeIn(t, d - 0.11, d);
      const up = i < 2 ? p(t, d + 0.07, d + 0.42) : p(t, d + 0.1, d + 0.6) * 0.25 * (1 - p(t, 10.9, 11.5));
      v = t < d ? 1 - down : up;
    }
  });
  return v;
};
const punch = (t: number) => DUGS.reduce((s, d) => s + (t >= d && t < d + 0.32 ? 0.022 * Math.exp(-(t - d) * 13) : 0), 0);
const crewPos = (c: CrewM, t: number): {x: number; y: number; walk: number; s: number; show: boolean} => {
  const q = pio(t, c.exit, c.exit + 1.05);
  const x = lerp(DOOR[0], c.spot[0], q), y = lerp(DOOR[1] + 4, c.spot[1], q);
  return {x, y, walk: q > 0 && q < 1 ? (t - c.exit) * 2.3 : -1, s: depthS(y), show: t > c.exit - 0.02};
};
// village camera, scenes 1–3 + 5
const camV = (t: number): Cam => {
  const c = camPath(t, {x: 540, y: 900, z: 1.0}, [
    {from: 0, to: 4.9, y: 870, z: 1.045},
    {from: 4.85, to: 6.6, y: 1446, z: 1.62},
    {from: 6.6, to: 10.6, y: 1458, z: 1.68},
    {from: 10.7, to: 12.2, y: 520, z: 1.0},
    {from: 12.2, to: 15.6, y: 500, z: 1.03},
    {from: 20.4, to: 24.3, y: 490, z: 1.06},
    {from: X.rise - 0.1, to: X.rise1 + 0.2, y: -900, z: 1.0},
  ]);
  return {...c, z: c.z * (1 + punch(t))};
};
// end camera, scene 16
const camEnd = (t: number): Cam => camPath(t, {x: 540, y: 300, z: 1.08}, [
  {from: X.dive0 + 0.3, to: 77.2, y: 900, z: 1.0},
  {from: 77.2, to: 81.9, y: 930, z: 1.035},
]);

// ---------------------------------------------------------------- Kala (scenes 3 + 5), in the moon layer (d = 0.1)
const KS = 0.8, KS_GULP = 1.3;
const GULP = {go: 22.18, at: 22.9}; // lunge, then the jaw closes on "ditelan"
const MOUTH_C = 296; // centre of the fully open mouth, head units
const kalaPos = (t: number): {x: number; y: number; s: number} => {
  let x = 410, y = 1560;
  y = lerp(y, 840, pio(t, 12.2, 13.5));
  y = lerp(y, 660, pio(t, T.kepala - 0.05, T.badan0 + 0.2));
  const g = pio(t, GULP.go, GULP.at);
  const s = lerp(KS, KS_GULP, g);
  x = lerp(x, MOON_A.x, g);
  y = lerp(y, MOON_A.y - MOUTH_C * KS_GULP, g);
  y = lerp(y, MOON_A.y - MOUTH_C * KS_GULP - 26, pio(t, T.keluar1 - 0.05, T.keluar1 + 0.5));
  const bob = Math.sin(t * 1.5) * 9 * (1 - g);
  return {x, y: y + bob, s};
};
const kalaFace = (t: number) => {
  const open = pio(t, GULP.go + 0.1, GULP.at - 0.15) * (1 - p(t, T.ditelan1 - 0.13, T.ditelan1, Easing.in(Easing.quad)));
  const puzzled = pio(t, T.keluar1 + 0.15, T.keluar1 + 0.5);
  const lookMoon: P2 = [0.55, -0.55];
  const lookDown: P2 = [-0.05, 0.85];
  const scan = pio(t, T.kepala, T.kepala + 0.3) * (1 - pio(t, T.tanpa + 0.2, T.badan0 + 0.3));
  const gl = pio(t, GULP.go, GULP.at);
  const look: P2 = [lerp(lerp(lerp(lookMoon[0], -0.6, scan), 0, gl), lookDown[0], puzzled), lerp(lerp(lerp(lookMoon[1], 0.3, scan), -0.9, gl), lookDown[1], puzzled)];
  const per = 3.4, k = (t + 0.7) % per;
  const blinkV = k < 0.12 ? Math.abs(k - 0.06) / 0.06 : 1;
  return {
    mouth: open, look, brow: 0.35 * bump(t, 13.3, 14.0) + 0.5 * open, browTilt: 0.7 * puzzled, lid: 0.1 * (1 - open),
    blink: blinkV, cheek: bump(t, T.ditelan1, T.ditelan1 + 0.5),
  };
};
/** Moon in the village sky: in the sky → in front of the lunging head → inside the closing mouth → hidden → drops out of the neck. */
const MOON_LAND = 862;
const moonV = (t: number) => {
  if (t < GULP.go + 0.25) return {x: MOON_A.x, y: MOON_A.y, r: MOON_A.r, sq: 0, mode: 'sky' as const};
  const r = MOON_A.r * lerp(1, 0.84, pio(t, GULP.go + 0.25, GULP.at));
  if (t < GULP.at) return {x: MOON_A.x, y: MOON_A.y, r, sq: 0, mode: 'front' as const};
  if (t < T.ditelan1 + 0.02) return {x: MOON_A.x, y: MOON_A.y + 20 * lin(t, GULP.at, T.ditelan1), r: r * lerp(1, 0.7, lin(t, GULP.at, T.ditelan1)), sq: 0, mode: 'mouth' as const};
  if (t < T.keluar1 - 0.02) return {x: MOON_A.x, y: MOON_A.y, r: MOON_A.r, sq: 0, mode: 'hidden' as const};
  const fall = easeIn(t, T.keluar1 - 0.02, T.keluar1 + 0.16);
  const land = T.keluar1 + 0.16;
  const k = t - land;
  const hop = k > 0 && k < 0.42 ? Math.sin((k / 0.42) * Math.PI) * 46 : 0;
  const sq = k > 0 && k < 0.5 ? Math.sin((k / 0.5) * Math.PI * 2) * 0.16 * (1 - k / 0.5) : 0;
  return {x: MOON_A.x, y: lerp(MOON_A.y + 60, MOON_LAND, fall) - hop, r: MOON_A.r, sq, mode: 'out' as const};
};
const hexPts = (cx: number, cy: number, r: number): P2[] => Array.from({length: 6}, (_, i) => [cx + Math.cos(rad(i * 60 - 90)) * r, cy + Math.sin(rad(i * 60 - 90)) * r] as P2);
const KALA_FACE_LINES: Array<{pts: P2[]; closed?: boolean}> = [
  {pts: hexPts(-134, -84, 58), closed: true}, {pts: hexPts(134, -84, 58), closed: true},
  {pts: [[-196, 132], [-98, 170], [0, 182], [98, 170], [196, 132]]}, {pts: [[-150, 150], [-150, 92]]}, {pts: [[150, 150], [150, 92]]},
  {pts: [[-236, -176], [-140, -196], [-50, -152]]}, {pts: [[236, -176], [140, -196], [50, -152]]}, {pts: [[-40, 40], [0, -20], [40, 40]]},
];
const KalaStars: React.FC<{q: number; color?: string; w?: number; star?: number}> = ({q, color = SEM.cream, w = 6, star = 18}) => (
  <g>
    <Constellation pts={KALA_OUTLINE} q={q} closed color={color} w={w} star={star} />
    {KALA_FACE_LINES.map((L, i) => <Constellation key={i} pts={L.pts} q={clamp01(q * 1.4 - 0.25 - i * 0.04)} closed={L.closed} color={color} w={w * 0.8} star={star * 0.6} />)}
  </g>
);
const KALA_OUTLINE: P2[] = [[0, -470], [118, -330], [176, -404], [262, -300], [362, -232], [334, -60], [404, 8], [352, 160], [300, 300], [150, 332], [0, 364], [-150, 332], [-300, 300], [-352, 160], [-404, 8], [-334, -60], [-362, -232], [-262, -300], [-176, -404], [-118, -330]];

const VillageWorld: React.FC<{t: number; cam: Cam; end?: boolean}> = ({t, cam, end = false}) => {
  const M = end ? MOON_END : MOON_A;
  const dim = end ? 1 : dimSteps(t);
  const part = end ? 0 : pio(t, T.katanya, T.raksasa);
  const showKala = !end && t > 12.1 && t < X.rise1 + 0.3 && !(t > 16.5 && t < 20.2);
  const kp = kalaPos(t), kf = kalaFace(t);
  const mv = end ? null : moonV(t);
  const so = shadowOff(t);
  const moonLayers = (x: number, y: number, r: number): ShadeLayer[] => [
    {d: circ(x + so * r, y, PEN * r), tones: MOON_PEN},
    {d: circ(x + so * r, y, UM * r), tones: MOON_DARK},
  ];
  const doors = end ? 0.2 : p(t, T.keluar0 - 0.25, T.keluar0 + 0.15);
  const skyMoon = (() => {
    if (end) {
      return <ShadowedMoon id="vmE" x={M.x} y={M.y} r={M.r} theta={-30} beta={0.35} layers={[{d: circ(M.x, M.y, M.r * 1.05), tones: MOON_COPPER}]} />;
    }
    if (!mv || mv.mode !== 'sky') return null;
    return <ShadowedMoon id="vmA" x={M.x} y={M.y} r={M.r} theta={-30} beta={0.32} layers={moonLayers(M.x, M.y, M.r)} />;
  })();
  const frontMoon = (() => {
    if (!mv || mv.mode !== 'front') return null;
    return <ShadowedMoon id="vmF" x={mv.x} y={mv.y} r={mv.r} theta={-30} beta={0.32} layers={moonLayers(mv.x, mv.y, mv.r)} />;
  })();
  return (
    <NightVillage t={t} cam={cam} layout="portrait" dim={dim} part={part} doors={doors} glint={end ? '#C97A5A' : undefined} extraStars={end ? 'static' : 'reveal'}
      moon={<>
        {!end && mv && mv.mode === 'out' && (
          <g transform={`translate(${mv.x} ${mv.y}) scale(${(1 + mv.sq).toFixed(4)} ${(1 - mv.sq).toFixed(4)}) translate(${-mv.x} ${-mv.y})`}>
            <Moon id="vmO" x={mv.x} y={mv.y} r={mv.r} theta={-30} beta={0.32} />
          </g>
        )}
        {skyMoon}
      </>}
      sky={<>
        {showKala && (
          <g>
            {/* the Moon drops out of the open neck (drawn behind the head) */}
            <g transform={`translate(${kp.x.toFixed(1)} ${kp.y.toFixed(1)}) scale(${kp.s.toFixed(4)})`}>
              <KalaHead id="kalaV" t={t} f={kf} pal={KALA_NIGHT} light={[12, -8]}
                inMouth={mv && mv.mode === 'mouth' ? <Moon id="vmM" x={(mv.x - kp.x) / kp.s} y={(mv.y - kp.y) / kp.s} r={mv.r / kp.s} theta={-30} beta={0.32} tones={MOON_DARK} rim={null} /> : undefined} />
            </g>
            {frontMoon}
            {/* puzzled "?" */}
            {(() => {
              const q = popIn(t, T.lagi1 + 0.2, X.rise - 0.05);
              return q > 0.01 && <text x={kp.x - 340} y={kp.y + 120} textAnchor="middle" fill={SEM.coral} stroke={SEM.ink} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round"
                transform={`rotate(12 ${kp.x - 340} ${kp.y + 120}) translate(${kp.x - 340} ${kp.y + 120}) scale(${q}) translate(${-kp.x + 340} ${-kp.y - 120})`} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 130}}>?</text>;
            })()}
          </g>
        )}
        {!end && t > T.ditelan1 && (() => {
          const q = pb(t, T.ditelan1 + 0.1, T.ditelan1 + 0.5);
          return q > 0.01 && (
            <g transform={`translate(720 ${MOON_LAND + 150}) scale(${q}) translate(-720 ${-MOON_LAND - 150})`}>
              <path d={puffD(720, MOON_LAND + 134, 260, 64, 77, 10)} fill={NIGHT.cloudRim} />
              <path d={puffD(720, MOON_LAND + 146, 260, 64, 77, 10)} fill={NIGHT.cloudNear} />
            </g>
          );
        })()}
        {end && (() => {
          // faint Kala outline in the clouds folds away on "cuma dongeng"
          const q = p(t, T.kala1 - 0.1, T.kala1 + 0.55);
          const fold = 1 - pio(t, T.dongeng - 0.05, T.dongeng + 0.45);
          if (q < 0.01 || fold < 0.01) return null;
          return (
            <g transform={`translate(330 640) scale(${(0.5 * fold).toFixed(4)} 0.5)`}>
              <KalaStars q={q} color="#6E8CC0" w={8} star={20} />
            </g>
          );
        })()}
      </>}
      yard={<>
        {/* villagers + lesung */}
        {!end && <Crew t={t} />}
        {end && <EndCrowd t={t} />}
        <Lesung id="les" x={LES.x} y={LES.y} L={LES.L} />
        {!end && DUGS.map((d, i) => {
          const k = lin(t, d, d + 0.5);
          return CREW.map((c, j) => {
            const cp = crewPos(c, t);
            return <ImpactRings key={`${i}-${j}`} x={cp.x + 34 * cp.s} y={LES.top + 6} k={k} s={0.55} />;
          });
        })}
        {end && <g transform={`translate(${LES.x + 250} ${LES.top - 4}) rotate(-62)`}><Alu len={240} /></g>}
      </>} />
  );
};

const Crew: React.FC<{t: number}> = ({t}) => {
  const lift = aluLift(t);
  const look = pio(t, 10.7, 11.7); // everyone looks up at the sky for the myth
  return (
    <g>
      {CREW.map((c, i) => {
        const cp = crewPos(c, t);
        if (!cp.show) return null;
        const arrived = p(t, c.exit + 0.9, c.exit + 1.2);
        const yA = lerp(-150, -112 - 72 * lift, arrived);
        const strike = DUGS.reduce((s, d) => s + bump(t, d - 0.1, d + 0.2), 0);
        return (
          <g key={i} transform={`translate(${cp.x.toFixed(1)} ${cp.y.toFixed(1)}) scale(${cp.s.toFixed(4)})`}>
            <g transform={`translate(34 ${(yA + 132).toFixed(1)})`}><Alu len={250} /></g>
            <Villager id={`cw${i}`} t={t} garb={c.garb} pal={c.pal} seed={c.seed}
              pose={{walk: cp.walk, handL: [30, yA + 26], handR: [34, yA], lean: strike * 4 - look * 2, head: -look * 8 + (i % 2 ? 4 : -4) * (1 - look), look: [0.2 * (1 - look), -look], mouth: look > 0.6 ? 1 : 0}} />
          </g>
        );
      })}
      {(() => {
        // a kid watches from the side
        const q = pio(t, T.memukul - 0.5, T.memukul + 0.6);
        if (q <= 0) return null;
        const x = lerp(1180, 930, q), y = 1730;
        return (
          <g transform={`translate(${x} ${y}) scale(1.05)`}>
            <Villager id="kid" t={t} garb="kid" pal={VPALS.adik} seed={9} flip pose={{walk: q < 1 ? t * 2.4 : -1, handL: [-24, -70], handR: [26, -96 + bump(t, T.dug1 - 0.2, T.dug1 + 0.3) * -40], look: [-0.3, -look], head: -look * 6, mouth: look > 0.5 ? 1 : 0}} />
          </g>
        );
      })()}
    </g>
  );
};

// end crowd stands on open ground in front of the joglo (heads and the telescope stay above the caption band)
const END_CROWD: Array<{garb: VGarb; pal: VPal; x: number; y: number; s: number; seed: number; point?: boolean}> = [
  {garb: 'kebaya', pal: VPALS.bu, x: 168, y: 1516, s: 0.92, seed: 2},
  {garb: 'peci', pal: VPALS.pak, x: 300, y: 1508, s: 0.9, seed: 1, point: true},
  {garb: 'udeng', pal: VPALS.bli, x: 440, y: 1514, s: 0.91, seed: 3},
  {garb: 'peci', pal: VPALS.mbah, x: 576, y: 1506, s: 0.88, seed: 4},
];
const EndCrowd: React.FC<{t: number}> = ({t}) => {
  const pt = pio(t, T.tapi2, T.tapi2 + 0.5);
  return (
    <g>
      {END_CROWD.map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`}>
          <Villager id={`ec${i}`} t={t} garb={c.garb} pal={c.pal} seed={c.seed}
            pose={{head: -8, look: [0.45, -1], handR: c.point ? [lerp(30, 60, pt), lerp(-86, -196, pt)] : [30, -86], handL: [-30, -86], mouth: i % 2 ? 1 : 0}} />
        </g>
      ))}
      {/* the stargazer kid on open ground to the right, telescope aimed up-left at the red Moon */}
      <g transform="translate(836 1512) scale(-1.02 1.02)">
        <Stargazer id="gzE" t={t} g={{...GAZE_REST, lean: 12, head: 10, armR: [40, 70], armL: [22, 20]}} scope={{x: 58, y: -184, ang: -58}} light={[6, -3]} />
      </g>
    </g>
  );
};

// ===================================================================== SCENE 4 — flashback book page (tirta amerta + cakra)
const PANEL = {x: 70, y: 300, w: 940, h: 1150};
const KH = {x: 470, y: 470, s: 0.56};
const NECK_Y = KH.y + 300 * KH.s;
const cakraAt = (t: number): {x: number; y: number; show: boolean} => {
  if (t < 16.7) return {x: 1100, y: NECK_Y, show: false};
  if (t < T.dipenggal) return {x: lerp(1100, 470, lin(t, 16.7, T.dipenggal)), y: NECK_Y, show: true};
  if (t < 18.15) {
    const q = p(t, T.dipenggal, 17.35);
    return {x: lerp(470, 180, q), y: lerp(NECK_Y, 560, q) + Math.sin(t * 3) * 8 * q, show: true};
  }
  const q = easeIn(t, 18.15, 18.55);
  return {x: lerp(180, -220, q), y: lerp(560 + Math.sin(t * 3) * 8, 260, q), show: q < 1};
};
const Flashback: React.FC<{t: number}> = ({t}) => {
  const cut = t > T.dipenggal;
  const headUp = pb(t, T.dipenggal + 0.04, T.dipenggal + 0.45);
  const fall = easeIn(t, T.dipenggal + 0.1, T.dipenggal + 1.05);
  const kFall = p(t, T.dipenggal + 0.08, T.dipenggal + 0.62, Easing.in(Easing.quad));
  const ca = cakraAt(t);
  const sip = 1 - p(t, T.dipenggal - 0.05, T.dipenggal + 0.1);
  const hx = KH.x, hy = KH.y - 60 * headUp + (cut ? Math.sin(t * 2.2) * 8 : 0);
  const immortal = p(t, T.air - 0.2, T.air + 0.4);
  const kendiPos: P2 = [lerp(-300, -380, kFall), lerp(300, 1000, kFall)]; // head units
  const kendiRot = lerp(-20, 78, kFall);
  const kendiSc = 1.2;
  const kendiLanded = kFall >= 1;
  const spoutW: P2 = (() => {
    const a = rad(kendiRot), sx = 134, sy = -64;
    return [KH.x + (kendiPos[0] + (sx * Math.cos(a) - sy * Math.sin(a)) * kendiSc) * KH.s, KH.y + (kendiPos[1] + (sx * Math.sin(a) + sy * Math.cos(a)) * kendiSc) * KH.s];
  })();
  return (
    <g>
      <rect x={0} y={0} width={PANEL.w} height={PANEL.h} fill="#FFF4E0" />
      {/* sun-ray fan */}
      <g transform={`translate(${KH.x} ${KH.y + 40}) rotate(${(t * 2).toFixed(2)})`}>
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M0 0 L${Math.cos(rad(i * 30)) * 1100} ${Math.sin(rad(i * 30)) * 1100} L${Math.cos(rad(i * 30 + 15)) * 1100} ${Math.sin(rad(i * 30 + 15)) * 1100} Z`} fill="#FFE6B5" />)}
      </g>
      {/* body (falls away after the cut) */}
      <g transform={`translate(${hx.toFixed(1)} ${(KH.y + fall * 900).toFixed(1)}) rotate(${(fall * 8).toFixed(2)}) scale(${KH.s})`}>
        <KalaBody id="kb" pal={KALA_PRINT} t={t} />
      </g>
      {/* head */}
      <g transform={`translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(-6 * headUp).toFixed(2)}) scale(${KH.s})`}>
        <KalaHead id="kp" t={t} pal={KALA_PRINT} f={{mouth: sip * 0.32, look: cut ? [-0.7 * (1 - immortal) + 0.1, -0.2] : [-0.45, 0.35], lid: sip * 0.45, brow: cut ? 0.6 * (1 - immortal) : -0.1, blink: 1, cheek: sip * 0.6}} light={[12, -8]} />
      </g>
      {/* kendi: at the mouth while sipping, then it drops and tips over, spilling the water of immortality */}
      <g transform={`translate(${KH.x} ${KH.y}) scale(${KH.s}) translate(${kendiPos[0].toFixed(1)} ${kendiPos[1].toFixed(1)}) rotate(${kendiRot.toFixed(2)}) scale(${kendiSc})`}>
        <Kendi id="kd" c={['#E68A55', '#C96E40', '#A2532F']} band="#FFC24B" />
      </g>
      {/* sparkles: sipping stream, then around the immortal head, then the spill */}
      <SparkleStream from={[spoutW[0], spoutW[1]]} ctrl={[spoutW[0] + 40, spoutW[1] - 30]} to={[KH.x - 70, KH.y + 90]} t={t} q={sip * p(t, 16.0, 16.3)} color="#FFFFFF" size={15} />
      {immortal > 0.01 && Array.from({length: 6}).map((_, i) => {
        const a = t * 1.4 + (i / 6) * Math.PI * 2;
        return <path key={i} d={sparkleD(hx + Math.cos(a) * 250, hy - 40 + Math.sin(a) * 210, (i % 2 ? 13 : 18) * immortal)} fill="#FFC24B" />;
      })}
      {kendiLanded && (
        <g>
          <SparkleStream from={[spoutW[0], spoutW[1]]} ctrl={[spoutW[0] + 110, spoutW[1] - 40]} to={[spoutW[0] + 230, 1040]} t={t} q={p(t, T.gara, T.gara + 0.4)} color="#FFFFFF" size={17} n={8} />
          {[0, 1, 2, 3].map((i) => {
            const q = pb(t, T.air + i * 0.12, T.air + 0.3 + i * 0.12);
            return q > 0.01 && <path key={i} d={sparkleD(spoutW[0] + 170 + i * 56, 1022 - (i % 2) * 36, 20 * q)} fill="#FFC24B" />;
          })}
        </g>
      )}
      {/* floor band (the body falls behind it) */}
      <path d={rr(-20, 1050, PANEL.w + 40, 140, 0)} fill="#FFC24B" />
      {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${i * 82 + 20} 1100 l26 -26 l26 26 l-26 26 Z`} fill="#FF7A59" />)}
      {/* the clean cut line */}
      {t > 16.78 && t < 17.6 && (() => {
        const x0 = Math.min(PANEL.w, Math.max(ca.x, 0));
        const w = 9 * (1 - p(t, 17.2, 17.6));
        return <line x1={x0} y1={NECK_Y} x2={x0 + Math.min(600, PANEL.w - x0)} y2={NECK_Y} stroke="#FFFFFF" strokeWidth={w} strokeLinecap="round" />;
      })()}
      {/* cakra from off-frame (the god is never drawn) */}
      {ca.show && (
        <g transform={`translate(${ca.x.toFixed(1)} ${ca.y.toFixed(1)})`}>
          {[0, 1].map((i) => <path key={i} d={`M${60 + i * 30} ${-70 + i * 30} A${90 + i * 26} ${90 + i * 26} 0 0 1 ${60 + i * 30} ${70 - i * 30}`} stroke="#FF7A59" strokeWidth={8 - i * 2} fill="none" strokeLinecap="round" />)}
          <Cakra r={86} rot={t * 540} />
        </g>
      )}
      {/* labels */}
      <Pill x={470} y={88} text="KISAH KALA RAHU" q={popIn(t, 16.2)} bg="#FFC24B" size={40} />
      <Pill x={safePillX(180, 'CAKRA WISNU', 40) } y={700} text="CAKRA WISNU" q={popIn(t, T.wisnu - 0.02, 18.15)} bg="#FF7A59" size={40} />
      {(() => {
        const q = popIn(t, T.air);
        const lx = spoutW[0] + 200, ly = 900;
        return (
          <g>
            <Leader x1={lx + 40} y1={ly + 26} x2={spoutW[0] + 120} y2={1010} q={p(t, T.air + 0.1, T.air + 0.4)} color="#C9553B" />
            <Pill x={lx} y={ly} text="TIRTA AMERTA" q={q} bg="#5FD4B0" size={40} align="l" />
          </g>
        );
      })()}
      <path d={rr(22, 22, PANEL.w - 44, PANEL.h - 44, 34)} fill="none" stroke="#FF7A59" strokeWidth={8} />
      {[[44, 44], [PANEL.w - 44, 44], [44, PANEL.h - 44], [PANEL.w - 44, PANEL.h - 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12} fill="#FFC24B" />)}
    </g>
  );
};

// ===================================================================== SPACE: scene 6 (title) + 7 (Sun–Earth–Moon)
const SUN7 = {x: 90, y: 170, r: 360};
const EARTH7 = {x: 480, y: 880, r: 128};
const DIR7 = Math.atan2(EARTH7.y - SUN7.y, EARTH7.x - SUN7.x) * (180 / Math.PI);
const MOON7 = {x: EARTH7.x + 600 * Math.cos(rad(DIR7)), y: EARTH7.y + 600 * Math.sin(rad(DIR7)), r: 68};
const LIGHT7 = DIR7 + 180;
const earth7 = (t: number): P2 => {
  const a = pio(t, T.bumi0 - 0.15, T.bumi0 + 0.45), b = pio(t, T.persis - 0.05, T.antara + 0.3);
  const off: P2 = [lerp(-260, 290, a), lerp(1180, 1040, a)];
  return [lerp(off[0], EARTH7.x, b), lerp(off[1], EARTH7.y, b)];
};
const cone7 = (t: number) => coneGeom(EARTH7.x, EARTH7.y, EARTH7.r, DIR7, 780 * p(t, T.bayangan0 - 0.02, T.jatuh + 0.45, Easing.inOut(Easing.quad)) + 1, 0.55, 1.7, 2);
const Align: React.FC<{t: number}> = ({t}) => {
  const sunIn = pio(t, 26.3, 26.95);
  const [ex, ey] = earth7(t);
  const eq = pb(t, T.bumi0 - 0.15, T.bumi0 + 0.3);
  const mq = pb(t, 26.75, 27.15);
  const cq = p(t, T.bayangan0 - 0.02, T.bayangan0 + 0.1);
  const g = cone7(t);
  const inLine = p(t, T.antara + 0.25, T.antara + 0.32) > 0.5;
  const moonLayers: ShadeLayer[] = cq > 0 && inLine ? [...g.pens.map((pp) => ({d: polyD(pp), tones: MOON_PEN})), {d: polyD(g.umbra), tones: MOON_DARK}] : [];
  const sunX = lerp(SUN7.x - 520, SUN7.x, sunIn), sunY = lerp(SUN7.y - 420, SUN7.y, sunIn);
  // sunlight beam (lit space) behind the diagram
  const beam = (() => {
    const c = Math.cos(rad(DIR7)), s = Math.sin(rad(DIR7));
    const nx = -s, ny = c;
    const L = 2400 * sunIn;
    const w0 = SUN7.r * 0.98, w1 = SUN7.r * 1.2;
    return polyD([[sunX + nx * w0, sunY + ny * w0], [sunX + c * L + nx * w1, sunY + s * L + ny * w1], [sunX + c * L - nx * w1, sunY + s * L - ny * w1], [sunX - nx * w0, sunY - ny * w0]]);
  })();
  const alignQ = p(t, T.antara - 0.05, T.antara + 0.45) * (1 - p(t, T.bayangan0 + 0.2, T.bayangan0 + 0.6));
  return (
    <g>
      {sunIn > 0.01 && <path d={beam} fill="#17345E" />}
      {cq > 0 && <ShadowCone g={g} umbra="#08142A" pens={['#112B52', '#0D2244']} />}
      {alignQ > 0.01 && <line x1={SUN7.x} y1={SUN7.y} x2={lerp(SUN7.x, MOON7.x + 40 * Math.cos(rad(DIR7)), alignQ)} y2={lerp(SUN7.y, MOON7.y + 40 * Math.sin(rad(DIR7)), alignQ)} stroke={SEM.cream} strokeWidth={5} strokeDasharray="16 14" strokeLinecap="round" />}
      {sunIn > 0.01 && <Sun x={sunX} y={sunY} r={SUN7.r} t={t} />}
      {mq > 0.01 && (
        <g transform={`translate(${MOON7.x} ${MOON7.y}) scale(${mq}) translate(${-MOON7.x} ${-MOON7.y})`}>
          <ShadowedMoon id="m7" x={MOON7.x} y={MOON7.y} r={MOON7.r} theta={LIGHT7} beta={Math.PI / 2} layers={moonLayers} />
        </g>
      )}
      {eq > 0.01 && <Earth id="e7" x={ex} y={ey} r={EARTH7.r * eq} theta={LIGHT7} beta={Math.PI / 2} lon={1.75 + t * 0.03} />}
      <Pill x={ex - EARTH7.r - 24} y={ey} text="BUMI" q={popIn(t, T.bumi0)} bg={SEM.mint} size={44} align="r" />
      <Pill x={470} y={330} text="MATAHARI" q={popIn(t, T.matahari0)} bg={SEM.sun} size={44} align="l" />
      <Pill x={MOON7.x - MOON7.r - 22} y={MOON7.y + 6} text="BULAN" q={popIn(t, T.bulan3)} bg={SEM.cream} size={44} align="r" />
      {(() => {
        const c = Math.cos(rad(DIR7)), s = Math.sin(rad(DIR7));
        const ux = EARTH7.x + c * 330, uy = EARTH7.y + s * 330;
        const px = EARTH7.x + c * 470 + s * 190, py = EARTH7.y + s * 470 - c * 190;
        return (
          <g>
            <Pill x={ux} y={uy} text="UMBRA" q={popIn(t, T.bayangan0 + 0.3)} bg={SEM.ink} fg={SEM.cream} size={32} drop="#00000000" />
            <Pill x={px} y={py} text="PENUMBRA" q={popIn(t, T.bayangan0 + 0.42)} bg="#2B4C80" fg={SEM.cream} size={32} drop="#00000000" />
          </g>
        );
      })()}
    </g>
  );
};

// ===================================================================== SCENE 8 — 12 full moons, only a couple get eclipsed
const GRID = Array.from({length: 12}, (_, i) => ({x: 250 + (i % 3) * 290, y: 590 + Math.floor(i / 3) * 268, m: ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'][i]}));
const GRID_R = 86;
const MoonGrid: React.FC<{t: number}> = ({t}) => {
  const bites: Record<number, number> = {2: 1.15, 8: 0.62};
  const drift = lerp(40, -30, lin(t, 33.0, 37.0));
  return (
    <g>
      <g transform={`translate(0 ${drift.toFixed(2)})`}>
        {GRID.map((g, i) => {
          const q = 1 - pio(t, X.toOrbit0 + (11 - i) * 0.018, X.toOrbit0 + 0.26 + (11 - i) * 0.018);
          const mq = pb(t, T.tiap0 + i * 0.055, T.tiap0 + 0.34 + i * 0.055);
          if (q < 0.01) return null;
          const bite = bites[i];
          const bq = bite ? pio(t, T.kok - 0.1 + (i === 8 ? 0.25 : 0), T.jarang + 0.25 + (i === 8 ? 0.2 : 0)) : 0;
          const layers: ShadeLayer[] = bite && bq > 0 ? [
            {d: circ(g.x + lerp(-6.2, -2.3 - (1 - bite), bq) * GRID_R, g.y - GRID_R * 0.2 * (i === 8 ? -1 : 1), 3.3 * GRID_R), tones: MOON_PEN},
            {d: circ(g.x + lerp(-6.2, -2.3 - (1 - bite) * 1.4, bq) * GRID_R, g.y - GRID_R * 0.2 * (i === 8 ? -1 : 1), 2.5 * GRID_R), tones: MOON_DARK},
          ] : [];
          return (
            <g key={i} transform={`translate(${g.x} ${g.y}) scale(${q.toFixed(4)}) translate(${-g.x} ${-g.y})`}>
              <circle cx={g.x} cy={g.y + 6} r={GRID_R + 18} fill={SEM.cellSh} />
              <circle cx={g.x} cy={g.y} r={GRID_R + 18} fill={bite && bq > 0.3 ? SEM.coral : '#E8724F'} />
              <circle cx={g.x} cy={g.y} r={GRID_R + 10} fill={SEM.space} />
              {mq > 0.01 && <ShadowedMoon id={`g${i}`} x={g.x} y={g.y} r={GRID_R * mq} theta={-40} beta={0.18} layers={layers} />}
              <Pill x={g.x} y={g.y + GRID_R + 44} text={g.m} q={1} bg={bite && bq > 0.3 ? SEM.coral : SEM.cream} size={28} />
            </g>
          );
        })}
      </g>
      {/* "tiap purnama posisinya begitu": mini Sun–Earth–Moon line */}
      {(() => {
        const q = popIn(t, T.posisi - 0.05, T.kok - 0.2);
        if (q < 0.01) return null;
        return (
          <g transform={`translate(540 240) scale(${q})`}>
            <path d={rr(-250, -58, 500, 116, 58)} fill={SEM.ink} />
            <line x1={-190} y1={0} x2={190} y2={0} stroke={SEM.cream} strokeWidth={4} strokeDasharray="12 10" />
            <circle cx={-170} cy={0} r={38} fill={SEM.sun} />
            <circle cx={10} cy={0} r={28} fill={EARTH.ocean[2]} />
            <path d="M-6 -16 Q10 -26 22 -10 Q14 6 0 2 Z" fill={EARTH.land[2]} />
            <circle cx={170} cy={0} r={18} fill="#E9E3D3" />
          </g>
        );
      })()}
      <TitleText x={540} y={290} text="KOK JARANG?" q={pb(t, T.kok - 0.05, T.kok + 0.12) * (1 - p(t, X.toOrbit0, X.toOrbit0 + 0.2))} size={112} color={SEM.coral} />
    </g>
  );
};

// ===================================================================== SCENES 9–11 — one 3D camera: tilted orbit → nodes → eclipse seasons
const A_ORB = 420, RE = 40, R_M = 170, RM = 15, INC = rad(24), RSUN = 130;
const E0: V3 = [A_ORB, 0, 0];
const lamE = (t: number) => Math.PI * pio(t, T.datang - 0.05, T.enam + 0.12);
const earthW = (t: number): V3 => [A_ORB * Math.cos(lamE(t)), 0, A_ORB * Math.sin(lamE(t))];
const cam3 = (t: number): Cam3 => {
  const e = earthW(t);
  const top = pio(t, 46.95, 48.25);
  const tilt = pio(t, 44.0, 45.25);
  const el = lerp(lerp(rad(10), rad(30), tilt), rad(90), top);
  const s = Math.exp(lerp(lerp(Math.log(3.57), Math.log(2.7), tilt), Math.log(1.12), top));
  const tg: V3 = [lerp(e[0], 0, top), 0, lerp(e[2], 0, top)];
  return {cx: lerp(lerp(360, 540, tilt), 540, top), cy: 965, t: tg, s, el};
};
const omegaAt = (t: number) => {
  let om = t < ORB_SWAP ? rad(-90) : rad(90);
  om = lerp(om, 0, pio(t, 44.05, 45.3));
  return om;
};
const ORB_SWAP = 42.16;
const incAt = (t: number) => INC * pio(t, T.miring - 0.2, T.miring + 0.5);
const OrbitScene: React.FC<{t: number}> = ({t}) => {
  const c = cam3(t);
  const E = earthW(t);
  const pe = proj(c, E);
  const top = pio(t, 46.95, 48.25);
  const om = omegaAt(t), inc = incAt(t);
  const Rm = lerp(R_M, 118, top);
  const build = pb(t, X.toOrbit0 + 0.15, X.toOrbit0 + 0.55);
  const orbQ = p(t, X.toOrbit0 + 0.25, X.toOrbit0 + 0.85);
  const reS = Math.max(RE * c.s, 46) * build;
  const moonR = Math.max(RM * c.s, 22);
  const sunP = proj(c, [0, 0, 0]);
  const sunR = RSUN * c.s;
  // ecliptic plane patch around Earth
  const planeR = R_M * 1.3 * build;
  const plane = (() => {
    let d = '';
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const q = proj(c, [E[0] + Math.cos(a) * planeR, 0, E[2] + Math.sin(a) * planeR]);
      d += `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    }
    return d + 'Z';
  })();
  const ob = orbitPaths(c, E, Rm, om, inc);
  // crossfade between the two orientations around the swap (the old one fades out, the new one fades in)
  const swapOut = t > 41.94 && t < ORB_SWAP ? 1 - p(t, 41.94, ORB_SWAP) : 1;
  const swapIn = t >= ORB_SWAP && t < 42.4 ? p(t, ORB_SWAP, 42.4) : 1;
  const orbOp = t < ORB_SWAP ? swapOut : swapIn;
  // shadow cone: anti-sun direction in screen space
  const lam = lamE(t);
  const axis: V3 = [Math.cos(lam), 0, Math.sin(lam)];
  const pa = proj(c, [E[0] + axis[0] * 100, 0, E[2] + axis[2] * 100]);
  const dirS = (Math.atan2(pa.y - pe.y, pa.x - pe.x) * 180) / Math.PI;
  const coneQ = p(t, T.biasanya - 0.1, T.biasanya + 0.55);
  const coneLen = c.s * 230 * coneQ * (1 - top) + 1;
  const g = coneGeom(pe.x, pe.y, reS, dirS, coneLen, 0.55, 1.15, 1);
  const sunTheta = (x: number, y: number) => (Math.atan2(sunP.y - y, sunP.x - x) * 180) / Math.PI;
  // the three moon passes: A over the shadow ("atas"), B under it ("bawah"), C at the node (eclipse)
  const passes = [
    {id: 'A', u: rad(lerp(200, 450, pio(t, 37.35, T.atas))), q: pb(t, X.toOrbit0 + 0.2, X.toOrbit0 + 0.6) * (1 - pio(t, 41.98, 42.2)), on: t < 42.2},
    {id: 'B', u: rad(lerp(200, 270, pio(t, 42.18, T.bawah))), q: pb(t, 42.2, 42.5) * (1 - pio(t, 44.05, 44.4)), on: t > 42.15 && t < 44.4},
    {id: 'C', u: rad(lerp(-100, 0, pio(t, 44.4, T.silang + 0.12))), q: pb(t, 44.3, 44.7) * (1 - pio(t, 46.95, 47.4)), on: t > 44.3 && t < 47.4},
  ];
  const moonEls = passes.filter((m) => m.on && m.q > 0.01).map((m) => {
    const w = orbitPt(E, Rm, om, inc, m.u);
    const pm = proj(c, w);
    const rel: V3 = [w[0] - E[0], w[1] - E[1], w[2] - E[2]];
    const along = rel[0] * axis[0] + rel[2] * axis[2];
    const perp = Math.hypot(rel[0] - along * axis[0], rel[1], rel[2] - along * axis[2]);
    const inShadow = along > 0 && perp < RE * 2 && coneQ > 0.99;
    const layers: ShadeLayer[] = inShadow ? [{d: polyD(g.umbra), tones: MOON_DARK}] : [];
    const el = <ShadowedMoon key={m.id} id={`m9${m.id}`} x={pm.x} y={pm.y} r={moonR * m.q} theta={sunTheta(pm.x, pm.y)} beta={Math.PI / 2} layers={layers} />;
    return {far: pm.d > pe.d, el, pm, id: m.id};
  });
  const pB = moonEls.find((m) => m.id === 'B')?.pm;
  const pC = moonEls.find((m) => m.id === 'C')?.pm;
  // ghost of the "atas" pass
  const ghostQ = p(t, 41.95, 42.2) * (1 - pio(t, 44.05, 44.4));
  const pg = proj(c, orbitPt(E0, R_M, rad(-90), INC, rad(90)));
  // nodes (u = 0, π)
  const n1 = proj(c, orbitPt(E, Rm, om, inc, 0)), n2 = proj(c, orbitPt(E, Rm, om, inc, Math.PI));
  const nodeQ = pb(t, T.titik - 0.05, T.titik + 0.3) * (1 - p(t, 49.6, 50.0));
  // Earth's orbit + eclipse seasons (top view)
  const seasonQ = p(t, T.gerhana2 - 0.1, T.gerhana2 + 0.5);
  const arc = (lam0: number, lam1: number) => {
    let d = '';
    for (let i = 0; i <= 48; i++) {
      const l = lerp(lam0, lam1, i / 48);
      const q = proj(c, [A_ORB * Math.cos(l), 0, A_ORB * Math.sin(l)]);
      d += `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    }
    return d;
  };
  const orbitEQ = p(t, 47.2, 47.9);
  const trail = t > T.datang - 0.05 && lam > 0.01 ? arc(0, lam) : '';
  const days = Math.round(173 * (Math.floor(lin(t, T.datang - 0.05, T.enam + 0.12) * 18) / 18));
  const mid = proj(c, [0, 0, A_ORB]);
  const fullTop = (() => {
    const q = proj(c, [E[0] + axis[0] * Rm, 0, E[2] + axis[2] * Rm]);
    return {x: q.x, y: q.y, off: Math.sin(lam) * 4.2};
  })();
  const sideLabels = 1 - p(t, 43.95, 44.25);
  const arcQ = p(t, T.lima - 0.1, T.lima + 0.35) * (1 - p(t, 41.9, 42.05));
  const leftP = proj(c, orbitPt(E, Rm, om, inc, rad(270)));
  const leftAng = (Math.atan2(leftP.y - pe.y, leftP.x - pe.x) * 180) / Math.PI;
  return (
    <g>
      {top > 0.01 && <Sun x={sunP.x} y={sunP.y} r={sunR} t={t} />}
      {orbitEQ > 0.01 && <path d={arc(0, Math.PI * 2 * orbitEQ)} fill="none" stroke="#3A5C92" strokeWidth={5} strokeDasharray="14 12" />}
      {seasonQ > 0.01 && [0, Math.PI].map((l0, i) => <path key={i} d={arc(l0 - rad(20) * seasonQ, l0 + rad(20) * seasonQ)} fill="none" stroke={SEM.coral} strokeWidth={18} strokeLinecap="round" />)}
      {trail && <path d={trail} fill="none" stroke={SEM.sun} strokeWidth={7} strokeLinecap="round" />}
      {/* ecliptic plane */}
      <path d={plane} fill="#1A3A68" />
      {top < 0.99 && <line x1={pe.x - 1300} y1={pe.y} x2={pe.x - planeR * c.s} y2={pe.y} stroke={SEM.mint} strokeWidth={4} strokeDasharray="18 12" opacity={(1 - top) * build} />}
      <path d={plane} fill="none" stroke={SEM.mint} strokeWidth={4} opacity={build} />
      {/* far half of the Moon orbit, the shadow cone, far moons */}
      <path d={ob.far} fill="none" stroke="#B9AF9E" strokeWidth={5} strokeDasharray={`${(2400 * orbQ).toFixed(0)} 4000`} opacity={orbOp} />
      {coneQ > 0.01 && top < 0.98 && <ShadowCone g={g} umbra="#061024" pens={['#10294D']} />}
      {ghostQ > 0.01 && <circle cx={pg.x} cy={pg.y} r={moonR} fill="none" stroke={SEM.cream} strokeWidth={4} strokeDasharray="10 8" opacity={ghostQ} />}
      {moonEls.filter((m) => m.far).map((m) => m.el)}
      {build > 0.01 && <Earth id="e9" x={pe.x} y={pe.y} r={reS} theta={sunTheta(pe.x, pe.y)} beta={Math.PI / 2} lon={2.2 + t * 0.03} />}
      {/* node line + nodes */}
      {nodeQ > 0.01 && (
        <g>
          <line x1={n1.x} y1={n1.y} x2={n2.x} y2={n2.y} stroke={SEM.mint} strokeWidth={4} strokeDasharray="10 9" />
          {[n1, n2].map((n, i) => (
            <g key={i}>
              <circle cx={n.x} cy={n.y} r={(18 + 10 * bump(t, T.titik + 0.1, T.titik + 0.7)) * Math.min(1.2, nodeQ)} fill="none" stroke={SEM.mint} strokeWidth={5} />
              <circle cx={n.x} cy={n.y} r={11 * Math.min(1.2, nodeQ)} fill={SEM.mint} />
            </g>
          ))}
        </g>
      )}
      <path d={ob.near} fill="none" stroke={SEM.cream} strokeWidth={5} strokeDasharray={`${(2400 * orbQ).toFixed(0)} 4000`} opacity={orbOp} />
      {moonEls.filter((m) => !m.far).map((m) => m.el)}
      {top > 0.5 && (
        <ShadowedMoon id="m11" x={fullTop.x} y={fullTop.y} r={moonR * 1.1 * p(t, 47.3, 47.7)} theta={sunTheta(fullTop.x, fullTop.y)} beta={0.25}
          layers={[{d: circ(fullTop.x - fullTop.off * moonR * Math.sin(lam), fullTop.y - fullTop.off * moonR * Math.cos(lam), moonR * 2.3), tones: MOON_DARK}]} />
      )}
      {/* angle arc ≈ 5° (side view) */}
      {arcQ > 0.01 && <path d={angleArcD(pe.x, pe.y, 250, 180, 180 + (leftAng - 180) * arcQ)} fill="none" stroke={SEM.sun} strokeWidth={6} strokeLinecap="round" />}
      <TitleText x={540} y={360} text="ORBIT BULAN MIRING" q={pb(t, T.miring - 0.05, T.miring + 0.12) * sideLabels} size={78} />
      <Pill x={72} y={1170} text="≈ 5°" q={popIn(t, T.lima, 43.95)} bg={SEM.sun} size={66} align="l" />
      <Pill x={72} y={1262} text="sudut digambar dilebihkan" q={popIn(t, T.derajat + 0.15, 43.95)} bg="#2B4C80" fg={SEM.cream} size={28} weight={700} align="l" drop="#00000000" />
      <Pill x={72} y={pe.y - reS - 70} text="← MATAHARI" q={popIn(t, X.toOrbit0 + 0.6, 46.9)} bg={SEM.sun} size={32} align="l" />
      <Pill x={safePillX(560, 'ORBIT BULAN', 36)} y={600} text="ORBIT BULAN" q={popIn(t, T.orbit, 43.95)} bg={SEM.cream} size={36} />
      <Pill x={safePillX(400, 'BIDANG ORBIT BUMI', 32)} y={1360} text="BIDANG ORBIT BUMI" q={popIn(t, T.orbit + 0.6, 43.95)} bg={SEM.mint} size={32} />
      <Pill x={safePillX(pg.x, 'LEWAT ATAS', 34)} y={pg.y - moonR - 44} text="LEWAT ATAS" q={popIn(t, T.atas + 0.05, 43.95)} bg={SEM.mint} size={34} />
      {pB && <Pill x={safePillX(pB.x, 'LEWAT BAWAH', 34)} y={pB.y + moonR + 44} text="LEWAT BAWAH" q={popIn(t, T.bawah + 0.05, 43.95)} bg={SEM.mint} size={34} />}
      <Pill x={safePillX(pe.x + reS + 200, 'BAYANGAN BUMI', 32)} y={pe.y} text="BAYANGAN BUMI" q={popIn(t, T.bayangan1, T.titik - 0.2)} bg="#2B4C80" fg={SEM.cream} size={32} drop="#00000000" />
      <Leader x1={n1.x} y1={n1.y - 150} x2={n1.x} y2={n1.y - 26} q={p(t, T.titik + 0.15, T.titik + 0.45) * (1 - p(t, 46.95, 47.15))} color={SEM.mint} />
      <Pill x={safePillX(n1.x, 'TITIK PERSILANGAN', 40)} y={n1.y - 180} text="TITIK PERSILANGAN" q={popIn(t, T.titik + 0.05, 46.95)} bg={SEM.mint} size={40} />
      {pC && <Pill x={safePillX(pC.x, 'GERHANA!', 36)} y={pC.y + moonR + 52} text="GERHANA!" q={popIn(t, T.silang + 0.3, 46.95)} bg={SEM.coral} size={36} />}
      {[0, 1].map((i) => {
        const l = i * Math.PI;
        const q0 = proj(c, [A_ORB * Math.cos(l), 0, A_ORB * Math.sin(l)]);
        return <Pill key={i} x={safePillX(q0.x, 'MUSIM GERHANA', 34)} y={q0.y + 200} text="MUSIM GERHANA" q={popIn(t, T.gerhana2 + i * 0.15, X.toBoard0)} bg={SEM.coral} size={34} />;
      })}
      <Pill x={mid.x} y={mid.y - 72} text={t < T.enam ? `${days} HARI` : '± 173 HARI ≈ 6 BULAN'} q={popIn(t, T.datang, X.toBoard0) * (1 + 0.1 * bump(t, T.enam, T.enam + 0.3))} bg={SEM.sun} size={40} />
    </g>
  );
};

// ===================================================================== SCENE 12 — 2023 & 2024: no total lunar eclipse
type Ecl = {d: string; kind: 'PENUMBRA' | 'SEBAGIAN'};
const BOARDS: Array<{y: number; year: string; at: number; stamp: number; ecl: [Ecl, Ecl]}> = [
  {y: 300, year: '2023', at: T.y2023, stamp: T.nggak1, ecl: [{d: '5 MEI', kind: 'PENUMBRA'}, {d: '28 OKT', kind: 'SEBAGIAN'}]},
  {y: 900, year: '2024', at: T.y2024, stamp: T.total0, ecl: [{d: '25 MAR', kind: 'PENUMBRA'}, {d: '18 SEP', kind: 'SEBAGIAN'}]},
];
const STAMP2 = {x: 790, y: BOARDS[1].y + 110, rot: -10};
const zeroCenter = (): P2 => zeroCenterOf(STAMP2.x, STAMP2.y, STAMP2.rot);
const Boards: React.FC<{t: number}> = ({t}) => {
  const strip = p(t, X.zoom0 - 0.32, X.zoom0 + 0.12);
  return (
  <g>
    <Pill x={540} y={196} text="GERHANA BULAN" q={popIn(t, X.toBoard1 - 0.08, X.zoom0 - 0.32)} bg={SEM.cream} size={40} />
    {BOARDS.map((b, bi) => {
      const q = pb(t, b.at - 0.06, b.at + 0.12);
      if (bi === 0 && strip > 0.99) return null;
      return (
        <g key={bi} opacity={bi === 0 ? 1 - strip : 1}>
          <path d={rr(80, b.y + 14, 920, 520, 44)} fill={SEM.cellSh} />
          <path d={rr(80, b.y, 920, 520, 44)} fill={SEM.cell} />
          {q > 0.01 && strip < 0.99 && <g opacity={1 - strip} transform={`translate(130 ${b.y + 90}) scale(${q.toFixed(4)}) translate(-130 ${-(b.y + 90)})`}>
            <text x={130} y={b.y + 130} fill={SEM.cream} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 116}}>{b.year}</text>
          </g>}
          {b.ecl.map((e, i) => {
            const cx = 330 + i * 400, cy = b.y + 290;
            const qi = pb(t, b.at + 0.25 + i * 0.2, b.at + 0.55 + i * 0.2);
            const R = 74;
            const layers: ShadeLayer[] = e.kind === 'PENUMBRA'
              ? [{d: circ(cx - 1.7 * R, cy - 0.5 * R, 2.85 * R), tones: MOON_PEN}]
              : [{d: circ(cx - 2.6 * R, cy - 1.1 * R, 3.6 * R), tones: MOON_PEN}, {d: circ(cx - 2.25 * R, cy - 2.0 * R, 2.3 * R), tones: MOON_DARK}];
            return qi > 0.01 && strip < 0.99 && (
              <g key={i} opacity={1 - strip} transform={`translate(${cx} ${cy}) scale(${qi.toFixed(4)}) translate(${-cx} ${-cy})`}>
                <circle cx={cx} cy={cy} r={R + 10} fill={SEM.space} />
                <ShadowedMoon id={`b${bi}${i}`} x={cx} y={cy} r={R} theta={-40} beta={0.18} layers={layers} />
                <text x={cx} y={cy + R + 62} textAnchor="middle" fill={SEM.cream} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 46}}>{e.d}</text>
                <text x={cx} y={cy + R + 102} textAnchor="middle" fill={e.kind === 'PENUMBRA' ? SEM.mint : SEM.sun} style={{fontFamily: HEAD, fontWeight: 700, fontSize: 32}}>{e.kind}</text>
              </g>
            );
          })}
          <StampZero x={STAMP2.x} y={b.y + 110} k={p(t, b.stamp - 0.06, b.stamp + 0.16)} rot={STAMP2.rot} bare={strip} />
        </g>
      );
    })}
  </g>
  );
};

// ===================================================================== SCENE 13 — the red Moon
const RM13 = {x: 540, y: 880, r: 330};
const umbra13 = (t: number) => {
  const um = RM13.r * 2.6;
  return {um, sx: lerp(RM13.x - RM13.r - um - RM13.r * 0.75 - 10, RM13.x - (um - RM13.r) + 70, pio(t, X.zoom1 - 0.3, T.total1 + 0.45))};
};
const redMoon13 = (t: number) => {
  const um = RM13.r * 2.6, pen = um + RM13.r * 0.75;
  const sx = umbra13(t).sx;
  const red = p(t, T.merah0 - 0.08, T.merah0 + 0.55, Easing.inOut(Easing.quad));
  const layers: ShadeLayer[] = [
    {d: circ(sx, RM13.y, pen), tones: MOON_PEN},
    {d: circ(sx, RM13.y, um), tones: MOON_DARK},
  ];
  if (red > 0) layers.push({d: circ(RM13.x - RM13.r - 900 + red * 1560, RM13.y - 120, 900 + red * 120), tones: MOON_COPPER});
  return layers;
};
const RedMoon: React.FC<{t: number; moon: {x: number; y: number; r: number}}> = ({t, moon}) => {
  const k = moon.r / RM13.r;
  const layers = redMoon13(t).map((L) => ({...L, d: L.d}));
  return (
    <g>
      <g transform={`translate(${moon.x} ${moon.y}) scale(${k.toFixed(5)}) translate(${-RM13.x} ${-RM13.y})`}>
        <ShadowedMoon id="m13" x={RM13.x} y={RM13.y} r={RM13.r} theta={-35} beta={0.22} layers={layers} />
        {(() => {
          const q = p(t, X.zoom1 - 0.1, X.zoom1 + 0.3) * (1 - p(t, T.merah0 - 0.4, T.merah0)) * (k > 0.99 ? 1 : 0);
          if (q < 0.01) return null;
          const u = umbra13(t);
          const a = rad(36);
          return (
            <g>
              <circle cx={u.sx} cy={RM13.y} r={u.um} fill="none" stroke={SEM.cream} strokeWidth={5} strokeDasharray="20 16" opacity={q} />
              <Pill x={safePillX(u.sx + Math.cos(a) * u.um, 'BAYANGAN BUMI', 34)} y={RM13.y + Math.sin(a) * u.um} text="BAYANGAN BUMI" q={popIn(t, T.total1 + 0.1, T.merah0 - 0.4)} bg={SEM.cream} size={34} />
            </g>
          );
        })()}
      </g>
    </g>
  );
};

// ===================================================================== SCENES 14–15 — sunlight bent by the atmosphere; the sunset ring seen from the Moon
const E14 = {x: 540, y: 700, r: 270};
const M14 = {x: 540, y: 1430, r: 82};
const ATM = [[E14.r, E14.r + 20, '#8CC8F6'], [E14.r + 20, E14.r + 34, '#5FA6EA']] as const;
const RAYS = ([-1, 1] as const).flatMap((sd) => [
  {sd, inner: true, r: grazeRay(E14, sd, E14.r + 10, M14.x + sd * 14, M14.y - M14.r * 0.82)},
  {sd, inner: false, r: grazeRay(E14, sd, E14.r + 27, M14.x + sd * 46, M14.y - M14.r * 0.55)},
]);
const MISS: Array<{pts: P2[]; cum: number[]; L: number}> = [-1, 1].map((sd) => ({pts: [[E14.x + sd * 440, -60], [E14.x + sd * 440, 960]] as P2[], cum: [0, 1020], L: 1020}));
const camAtm = (t: number): Cam => {
  const base = camPath(t, {x: 540, y: 960, z: 1}, [
    {from: T.nembus - 0.45, to: T.atmosfer + 0.55, x: 800, y: 700, z: 2.0},
    {from: T.belok - 0.42, to: T.arah + 0.1, x: 540, y: 960, z: 1.0},
    {from: 64.0, to: 68.2, x: 540, y: 975, z: 1.03},
  ]);
  if (t < X.toMoon0) return base;
  // ride down to the Moon's top limb (it becomes the horizon of scene 15)
  const q = pio(t, X.toMoon0, X.toMoon1);
  const z = Math.exp(lerp(Math.log(base.z), Math.log(22), q));
  const top = M14.y - M14.r;
  const sy = lerp(top + (960 - base.y) * 1, 360, q);
  return {x: lerp(base.x, 540, q), y: top - (sy - 960) / z, z};
};
const Atmos: React.FC<{t: number}> = ({t}) => {
  const cam = camAtm(t);
  const sQ = (i: number) => p(t, T.sinar - 0.05 + (i % 2) * 0.1, T.nembus + 0.1 + (i % 2) * 0.1, Easing.inOut(Easing.quad));
  // during the push to the limb close-up and the pull back, rays far from the zoom centre fade out (no fast-sweeping thin lines)
  const away = (1 - p(t, T.nembus - 0.5, T.nembus - 0.3)) + p(t, T.arah - 0.05, T.arah + 0.25);
  const farOp = Math.min(1, away);
  const bendQ = p(t, T.belok - 0.05, T.arah + 0.15, Easing.inOut(Easing.quad));
  const warmQ = p(t, T.tersebar, T.udara + 0.3);
  const splitQ = pio(t, T.merah1 - 0.1, T.merah1 + 0.35);
  const ringPulse = bump(t, T.atmosfer - 0.05, T.atmosfer + 0.55);
  const fade = 1 - p(t, X.toMoon0 - 0.3, X.toMoon0 + 0.1);
  const earthIn = pio(t, X.toAtm0, X.toAtm1 + 0.15);
  const eY = lerp(E14.y - 900, E14.y, earthIn);
  return (
    <g>
      <Layer cam={cam} d={1} rest={VREST}>
        {/* two short rays that miss Earth */}
        {MISS.map((r, i) => {
          const q = sQ(i) * fade;
          if (q < 0.01 || farOp < 0.01) return null;
          const sub = raySub(r, 0, q);
          return (
            <g key={i} opacity={farOp}>
              <path d={sub.d} fill="none" stroke={SEM.sun} strokeWidth={7} strokeLinecap="round" />
              <Arrowhead x={sub.tip[0]} y={sub.tip[1]} ang={sub.ang} color={SEM.sun} />
            </g>
          );
        })}
        {/* atmosphere ring + Earth (lit from the top) */}
        {earthIn > 0.01 && fade > 0.01 && (
          <g opacity={fade}>
            {ATM.slice().reverse().map(([r0, r1, col], i) => <circle key={i} cx={E14.x} cy={eY} r={r1 + ringPulse * 6} fill={col} />)}
            <Earth id="e14" x={E14.x} y={eY} r={E14.r} theta={-90} beta={Math.PI / 2} lon={3.15 + t * 0.012} atmo={false} />
          </g>
        )}
        {/* blue specks left in the air */}
        {[0, 1].map((side) => Array.from({length: 7}).map((_, j) => {
          const a = rad((side ? -30 : 210) + (j - 3) * 9);
          const r = E14.r + 10 + (j % 3) * 9;
          const q = pb(t, T.tersebar + j * 0.06, T.tersebar + 0.3 + j * 0.06) * fade;
          return q > 0.01 && <circle key={`${side}${j}`} cx={E14.x + Math.cos(a) * r} cy={E14.y + Math.sin(a) * r} r={9 * q} fill="#3F86D8" />;
        }))}
        {/* grazing rays: down past the limb, through the atmosphere band, bent toward the Moon */}
        {RAYS.map(({sd, inner, r}, i) => {
          const lq = p(t, T.sinar + (inner ? 0.05 : 0.14), T.nembus + (inner ? 0.3 : 0.4), Easing.inOut(Easing.quad));
          const q = r.kLimb * lq + (1 - r.kLimb) * bendQ;
          if (q * fade < 0.005) return null;
          const after = inner ? mix(mix(SEM.sun, '#F28A3E', warmQ), '#E0573A', splitQ) : mix(SEM.sun, '#F59A3C', warmQ);
          const a1 = raySub(r, 0, Math.min(q, r.kLimb));
          const b1 = q > r.kLimb + 0.002 ? raySub(r, r.kLimb, q) : null;
          const tipCol = b1 ? after : SEM.sun;
          const tip = b1 ?? a1;
          return (
            <g key={i} opacity={fade * (sd < 0 ? farOp : 1)}>
              <path d={a1.d} fill="none" stroke={SEM.sun} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              {b1 && <path d={b1.d} fill="none" stroke={after} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
              <Arrowhead x={tip.tip[0]} y={tip.tip[1]} ang={tip.ang} color={tipCol} />
              {!inner && <Burst x={r.mid[0]} y={r.mid[1]} k={lin(t, T.birunya - 0.05, T.birunya + 1.0)} dir={sd > 0 ? -20 : 200} spread={130} n={12} dist={250} color="#5FA6EA" seed={i * 7 + 1} size={1.8} />}
              {inner && <Burst x={r.mid[0]} y={r.mid[1]} k={lin(t, T.tersebar + 0.2, T.tersebar + 1.2)} dir={sd > 0 ? 20 : 160} spread={110} n={10} dist={220} color="#3F86D8" seed={i * 7 + 4} size={1.6} />}
            </g>
          );
        })}
        {/* the Moon in the umbra (its copper bands slowly turn to face the bent light) */}
        {t >= X.toAtm1 && (() => {
          const q = pio(t, 61.0, 66.5);
          return (
            <g transform={`translate(${M14.x} ${M14.y}) scale(${(1 + 0.06 * bump(t, T.jingga - 0.1, T.jingga + 0.6)).toFixed(4)}) translate(${-M14.x} ${-M14.y})`}>
              <Moon id="m14" x={M14.x} y={M14.y} r={M14.r} theta={lerp(-35, -90, q)} beta={lerp(0.22, 0.9, q)} tones={MOON_COPPER} rim={null} />
            </g>
          );
        })()}
        {/* labels (in world, scale with the camera) */}
        <g opacity={fade}>
          <Pill x={540} y={110} text="SINAR MATAHARI" q={popIn(t, T.sinar, T.belok - 0.3)} bg={SEM.sun} size={40} />
          <Leader x1={884} y1={560} x2={E14.x + E14.r + 22} y2={E14.y - 64} q={p(t, T.atmosfer + 0.1, T.atmosfer + 0.4) * (1 - p(t, T.belok - 0.3, T.belok))} color="#8CC8F6" />
          <Pill x={884} y={520} text="ATMOSFER" q={popIn(t, T.atmosfer, T.belok - 0.3)} bg="#8CC8F6" size={30} />
          <Pill x={250} y={470} text="BIRU TERSEBAR" q={popIn(t, T.tersebar, 67.0)} bg="#8CC8F6" size={34} />
          <Pill x={safePillX(780, 'MERAH + JINGGA', 34)} y={1120} text="MERAH + JINGGA" q={popIn(t, T.merah1, X.toMoon0 - 0.2)} bg={SEM.coral} size={34} />
        </g>
      </Layer>
    </g>
  );
};
// scene 15
const camMoon = (t: number) => {
  // horizon (top of the big Moon) from y = 360 (looking down) to y = 1350
  const q = pio(t, X.toMoon1, X.tilt1);
  return lerp(360, 1350, q);
};
const GR = M14.r * 22;
const SURF: Array<[number, number, number]> = [[140, 120, 120], [700, 70, 90], [930, 190, 150], [420, 260, 170], [80, 330, 110], [760, 380, 200]];
const ROCKS: Array<[number, number, number, number]> = [[360, 18, 26, 3], [610, 26, 18, 7], [860, 34, 34, 11], [980, 70, 22, 13], [180, 54, 20, 17]];
const BADGES = [-150, -90, -30, 30, 90, 150].map((a, i) => ({a, kind: i % 3, rise: i % 2 === 0}));
const MoonView: React.FC<{t: number; diveR: number}> = ({t, diveR}) => {
  const hy = camMoon(t);
  const gy = hy + GR;
  const tilt = pio(t, X.toMoon1, X.tilt1);
  const eX = 540, eY = lerp(-500, 650, tilt), eR = diveR;
  const ringQ = lerp(0, 0.62, p(t, T.jadi - 0.2, T.cahaya + 0.5)) + 0.38 * pio(t, T.sekaligus - 0.05, T.sekaligus + 0.45);
  const thick = 1 + 0.35 * bump(t, T.sekaligus, T.sekaligus + 0.6);
  const kidX = 250;
  const kidY = gy - Math.sqrt(GR * GR - (kidX - 540) ** 2);
  const kidRot = (Math.asin((kidX - 540) / GR) * 180) / Math.PI;
  return (
    <g>
      <SpaceSky t={t} cam={{x: 540, y: spaceCam(X.zoom0).y - (hy - 360) * 0.6, z: 1}} haze={false} />
      {/* Earth's night side + the ring of every sunrise and sunset */}
      <g>
        <circle cx={eX} cy={eY} r={eR} fill="#0C1A31" />
        <path d={`M${eX - eR * 0.6} ${eY - eR * 0.2} q40 -30 90 -6 q30 30 80 10 q40 -20 70 20 q-60 50 -130 30 q-70 0 -110 -54 Z`} fill="#13243F" />
        {[[-80, -40], [-40, -10], [10, 30], [60, -60], [90, 10], [-120, 40], [30, 90], [-30, 70]].map(([dx, dy], i) => <circle key={i} cx={eX + dx} cy={eY + dy} r={3.2} fill="#FFD889" />)}
        <SunsetRing x={eX} y={eY} r={eR} q={ringQ} a0={-90} thick={thick * (eR / 240)} />
        {BADGES.map((b, i) => {
          const qIn = pb(t, T.semua + i * 0.26, T.semua + 0.34 + i * 0.26);
          const qOut = pio(t, T.sekaligus - 0.05, T.sekaligus + 0.4);
          const q = qIn * (1 - qOut);
          if (q < 0.01) return null;
          const R = lerp(eR + 175, eR + 30, qOut);
          const bx = eX + Math.cos(rad(b.a)) * R, by = eY + Math.sin(rad(b.a)) * R;
          const ax = eX + Math.cos(rad(b.a)) * (eR + 34), ay = eY + Math.sin(rad(b.a)) * (eR + 34);
          return (
            <g key={i}>
              <line x1={ax} y1={ay} x2={lerp(ax, bx, q)} y2={lerp(ay, by, q)} stroke={SEM.cream} strokeWidth={4} />
              <SunsetBadge id={`sb${i}`} x={bx} y={by} r={66} q={q} kind={b.kind} rise={b.rise} />
            </g>
          );
        })}
      </g>
      {/* the Moon's surface (same drawing as the zoomed Moon of scene 14) */}
      <Moon id="m15" x={540} y={gy} r={GR} theta={-90} beta={0.9} tones={MOON_COPPER} rim={null} />
      {SURF.map(([x, dy, w], i) => {
        const yy = gy - Math.sqrt(GR * GR - (x - 540) ** 2) + dy;
        return (
          <g key={i}>
            <ellipse cx={x} cy={yy} rx={w} ry={w * 0.24} fill="#B04A2F" />
            <ellipse cx={x + w * 0.08} cy={yy + w * 0.04} rx={w * 0.8} ry={w * 0.17} fill="#93392A" />
          </g>
        );
      })}
      {ROCKS.map(([x, dy, r, sd], i) => {
        const yy = gy - Math.sqrt(GR * GR - (x - 540) ** 2) + dy;
        const d = puffD(x, yy - r * 0.4, r, r * 0.62, sd, 7);
        return <Shade2 key={i} id={`rk15${i}`} d={d} lit="#C85A35" dark="#8C3424" dx={-r * 0.25} dy={-r * 0.2} />;
      })}
      <g transform={`translate(${kidX} ${kidY.toFixed(1)}) rotate(${kidRot.toFixed(2)}) scale(1.25)`}>
        <Stargazer id="gz15" t={t} g={{...GAZE_REST, lean: 10, head: -14, armR: [40, 70], armL: [22, 20], eyes: 0.2, mouth: t > T.sekaligus ? 1 : 0}} scope={{x: 58, y: -184, ang: -52}} light={[6, -3]} />
      </g>
      <Pill x={540} y={1190} text={t < T.sekaligus ? 'TERBIT + TERBENAM' : 'SEKALIGUS!'} q={popIn(t, T.terbit - 0.05, X.dive0 - 0.1) * (1 + 0.12 * bump(t, T.sekaligus, T.sekaligus + 0.3))} bg={t < T.sekaligus ? SEM.sun : SEM.coral} size={40} />
    </g>
  );
};

// ===================================================================== root
const spaceCam = (t: number): Cam => ({x: 540, y: 960 + (t - 25) * 6 - (t > X.toGrid0 ? 380 * pio(t, X.toGrid0, X.toGrid1) : 0) - (t > X.toBoard0 ? 380 * pio(t, X.toBoard0, X.toBoard1) : 0), z: 1});

export const GerhanaEpisode: React.FC = () => {
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  const ready = useSemFonts();
  if (!ready) return <AbsoluteFill style={{background: SEM.space}}><StyleFonts /></AbsoluteFill>;

  const camA = camV(t);
  const riseYB = lerp(-320, 2340, pio(t, X.rise, X.rise1));
  const showVillageA = t < X.rise1 + 0.02;
  const showSpace = t >= X.rise - 0.02 && t < X.zoom1 + 0.05;
  const panelQ = pio(t, 15.95, 16.45) * (1 - pio(t, 20.25, 20.85));
  const kp = kalaPos(t);
  const [ksx, ksy] = toScr(camA, 0.1, kp.x, kp.y, VREST);
  const zc = zeroCenter();
  const zq = pio(t, X.zoom0, X.zoom1);
  const Z = Math.exp(lerp(0, Math.log(38), zq));
  const holeRx = (ZERO.rx - ZERO.w / 2) * Z, holeRy = (ZERO.ry - ZERO.w / 2) * Z;
  const holeD = zeroHoleD(zc, Z, STAMP2.rot);
  const showRedBg = t >= X.zoom0 && t < X.toMoon1 + 0.02;
  const showRed = t >= X.zoom0 && t < X.toAtm1 + 0.04;
  const showAtm = t >= X.toAtm0 && t < X.toMoon1 + 0.02;
  const showMoonView = t >= X.toMoon1 && t < X.dive1 + 0.02;
  const showEnd = t >= X.dive0;
  // the red Moon: grows inside the zero's hole, then shrinks into its place in the atmosphere diagram
  const red13 = (() => {
    const grow = Math.min(RM13.r, 0.8 * Math.min(holeRx, holeRy)) * p(t, X.zoom0, X.zoom0 + 0.16);
    const q = pio(t, X.toAtm0, X.toAtm1);
    const x0 = lerp(zc[0], RM13.x, zq), y0 = lerp(zc[1], RM13.y, zq);
    return {x: lerp(x0, M14.x, q), y: lerp(y0, M14.y, q), r: Math.exp(lerp(Math.log(Math.max(0.5, t < X.zoom1 ? grow : RM13.r)), Math.log(M14.r), q))};
  })();
  const diveQ = p(t, X.dive0, X.dive1, Easing.in(Easing.cubic));
  const diveR = Math.exp(lerp(Math.log(240), Math.log(2700), diveQ));
  return (
    <AbsoluteFill style={{background: SEM.space, overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/semesta.mp3" words={C.words} music="audio/music/semesta.wav" bed={0.4} duck={0.14} sfx={SEMESTA_SFX} />}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <clipPath id="riseTop"><rect x={-20} y={-2000} width={1120} height={Math.max(0, riseYB + 2000)} /></clipPath>
          <clipPath id="riseBot"><rect x={-20} y={riseYB} width={1120} height={2600} /></clipPath>
          <clipPath id="zeroHole"><path clipRule="evenodd" d={holeD} /></clipPath>
          <clipPath id="diveDisc"><circle cx={540} cy={650} r={diveR} /></clipPath>
        </defs>

        {/* ======== village (scenes 1–5) ======== */}
        {showVillageA && (
          <g clipPath={t > X.rise ? 'url(#riseBot)' : undefined}>
            <VillageWorld t={t} cam={camA} />
          </g>
        )}
        {t < 12 && (() => {
          const jx = toScr(camA, 1, DOOR[0], DOOR[1] - 470, VREST), bx = toScr(camA, 0.55, 840, 1222 - 262, VREST);
          const [lx, ly] = toScr(camA, 1, LES.x - 210, LES.y, VREST);
          return (
            <g>
              <Pill x={jx[0]} y={jx[1]} text="JAWA" q={popIn(t, T.jawa - 0.04, T.memukul - 0.3)} bg={SEM.mint} size={46} />
              <Pill x={Math.min(900, bx[0])} y={bx[1]} text="BALI" q={popIn(t, T.bali - 0.04, T.memukul - 0.3)} bg={SEM.coral} size={46} />
              <Pill x={lx} y={ly + 70} text="LESUNG" q={popIn(t, T.lesung - 0.03, T.dug0 - 0.2)} bg={SEM.sun} size={40} />
              {DUGS.map((d, i) => <Onomato key={i} x={[250, 540, 830][i]} y={[600, 520, 600][i]} text="DUG!" k={lin(t, d - 0.02, d + 0.62)} size={128} rot={[-9, 4, 10][i]} />)}
            </g>
          );
        })()}
        {t > 13 && t < 16.3 && <Pill x={Math.max(250, Math.min(830, ksx + 40))} y={Math.max(150, ksy - 470 * KS - 60)} text="KALA RAHU" q={popIn(t, T.kala0 - 0.02, 15.85)} bg={SEM.coral} size={56} />}
        {t > 14 && t < 16.3 && (() => {
          const nx = ksx, ny = ksy + (384 + 40) * KS;
          return (
            <g>
              <Leader x1={nx + 250} y1={ny + 150} x2={nx + 110} y2={ny + 6} q={p(t, T.tanpa + 0.1, T.tanpa + 0.4) * (1 - p(t, 15.85, 16.05))} color={SEM.cream} />
              <Pill x={safePillX(nx + 250, 'TANPA BADAN', 40)} y={ny + 190} text="TANPA BADAN" q={popIn(t, T.tanpa, 15.85)} bg={SEM.cream} size={40} />
            </g>
          );
        })()}
        {panelQ > 0.002 && (() => {
          const cx = lerp(ksx, PANEL.x + PANEL.w / 2, panelQ), cy = lerp(ksy, PANEL.y + PANEL.h / 2, panelQ);
          const sc = lerp(0.16, 1, panelQ);
          return (
            <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${sc.toFixed(4)}) translate(${-PANEL.w / 2} ${-PANEL.h / 2})`}>
              <path d={rr(0, 22, PANEL.w, PANEL.h, 46)} fill="#07122A" />
              <defs><clipPath id="panelClip"><path d={rr(0, 0, PANEL.w, PANEL.h, 46)} /></clipPath></defs>
              <g clipPath="url(#panelClip)"><Flashback t={t} /></g>
            </g>
          );
        })()}

        {/* ======== scene 13 (seen through the zero first) ======== */}
        {showRedBg && <SpaceSky t={t} cam={spaceCam(X.zoom0)} haze={false} />}
        {showRed && <RedMoon t={t} moon={red13} />}
        {showRed && t < X.toAtm0 + 0.2 && (
          <g>
            <Pill x={540} y={300} text="GERHANA TOTAL" q={popIn(t, T.total1 - 0.02, T.merah0 - 0.25)} bg={SEM.ink} fg={SEM.cream} size={50} drop="#00000000" />
            <Pill x={540} y={300} text="BULAN MERAH" q={popIn(t, T.merah0, X.toAtm0)} bg={SEM.coral} size={62} />
          </g>
        )}

        {/* ======== space (scenes 6–12) ======== */}
        {showSpace && (
          <g clipPath={t < X.rise1 ? 'url(#riseTop)' : t >= X.zoom0 ? 'url(#zeroHole)' : undefined}>
            <SpaceSky t={t} cam={spaceCam(Math.min(t, X.zoom0))} />
            <g transform={t >= X.zoom0 ? `translate(${zc[0]} ${zc[1]}) scale(${Z.toFixed(4)}) translate(${-zc[0]} ${-zc[1]})` : undefined}>
              {t < 27.2 && (() => {
                const q = p(t, X.rise + 0.25, X.rise1 + 0.2) * (1 - p(t, 26.25, 26.75));
                return (
                  <g>
                    <g transform="translate(540 700) scale(0.66)">
                      <KalaStars q={q} />
                    </g>
                    <TitleText x={540} y={1250} text="ASLINYA?" q={pb(t, T.aslinya - 0.04, T.aslinya + 0.13) * (1 - p(t, 26.62, 26.95))} size={150} />
                    <TitleText x={540} y={1380} text="LEBIH KEREN." q={pb(t, T.keren - 0.05, T.keren + 0.12) * (1 - p(t, 26.62, 26.95))} size={84} color={SEM.sun} />
                  </g>
                );
              })()}
              {t > 26.4 && t < X.toGrid1 + 0.02 && <g transform={`translate(0 ${(-1920 * pio(t, X.toGrid0, X.toGrid1)).toFixed(1)})`}><Align t={t} /></g>}
              {t > X.toGrid0 && t < X.toOrbit1 + 0.4 && <g transform={`translate(0 ${(1920 * (1 - pio(t, X.toGrid0, X.toGrid1))).toFixed(1)})`}><MoonGrid t={t} /></g>}
              {t > X.toOrbit0 && t < X.toBoard1 + 0.02 && <g transform={`translate(0 ${(-1920 * pio(t, X.toBoard0, X.toBoard1)).toFixed(1)})`}><OrbitScene t={t} /></g>}
              {t > X.toBoard0 && <g transform={`translate(0 ${(1920 * (1 - pio(t, X.toBoard0, X.toBoard1))).toFixed(1)})`}><Boards t={t} /></g>}
              {t > X.toGrid0 - 0.05 && t < X.toGrid1 + 0.05 && <StrataBand yb={lerp(2300, -400, pio(t, X.toGrid0 - 0.05, X.toGrid1 + 0.05))} seed={53} />}
              {t > X.toBoard0 - 0.05 && t < X.toBoard1 + 0.05 && <StrataBand yb={lerp(2300, -400, pio(t, X.toBoard0 - 0.05, X.toBoard1 + 0.05))} seed={61} />}
            </g>
          </g>
        )}
        {showVillageA && t > X.rise && <StrataBand yb={riseYB} seed={41} />}

        {/* ======== scenes 14–15 ======== */}
        {showAtm && <Atmos t={t} />}
        {showMoonView && <MoonView t={t} diveR={t > X.dive0 ? diveR : 240} />}

        {/* ======== scene 16: back to the village (inside Earth's disc during the dive) ======== */}
        {showEnd && (
          <g clipPath={t < X.dive1 ? 'url(#diveDisc)' : undefined}>
            <VillageWorld t={t} cam={camEnd(t)} end />
          </g>
        )}
        {t > X.dive0 && t < X.dive1 + 0.5 && [0, 1, 2, 3, 4, 5].map((i) => {
          const t0 = X.dive0 + 0.1 + i * 0.07;
          const kk = lin(t, t0, t0 + 0.7);
          if (kk <= 0 || kk >= 1) return null;
          const g = Math.exp(lerp(Math.log(0.12), Math.log(8), kk));
          const ang = rad([215, 320, 250, 160, 285, 20][i]);
          const col = ['#2B5592', '#3A67A6', '#24497F', '#3A67A6', '#2B5592', '#24497F'][i];
          return <path key={i} d={puffD(540 + Math.cos(ang) * 420 * g, 650 + Math.sin(ang) * 420 * g, 240 * g, 135 * g, i * 7 + 3, 9)} fill={col} />;
        })}
        {showEnd && (() => {
          const cam = camEnd(t);
          const [mx, my] = toScr(cam, 0.1, MOON_END.x - MOON_END.r * 0.74, MOON_END.y - MOON_END.r * 0.66, VREST);
          const wB = textW('BUMI KITA.', 74, 800) + 74 * 1.24;
          return (
            <g>
              <TitleText x={90} y={262} text="ITU BAYANGAN" q={pb(t, T.itu - 0.05, T.itu + 0.12)} size={100} anchor="start" />
              <Leader x1={90 + wB - 10} y1={404} x2={mx} y2={my} q={p(t, T.planet - 0.05, T.planet + 0.35)} color={SEM.coral} w={5} />
              <Pill x={90} y={392} text="BUMI KITA." q={popIn(t, T.bayangan2 + 0.2)} bg={SEM.coral} size={74} align="l" />
            </g>
          );
        })()}

        <Captions t={t} pages={PAGES} y={1640} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════ SFX (SEMESTA set: audio/sfx/semesta/<name>.wav)
const s = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/semesta/${name}.wav`, vol});
export const SEMESTA_SFX: Sfx[] = [
  s(0.0, 'night', 0.32), s(T.pelan, 'shadow', 0.3), s(4.85, 'whoosh', 0.28), s(T.jawa - 0.03, 'pop', 0.3), s(T.bali - 0.03, 'pop', 0.3),
  s(T.dug0, 'lesung', 0.55), s(T.dug1, 'lesung', 0.55), s(T.dug2, 'lesung', 0.55),
  s(10.7, 'whoosh', 0.3), s(T.kala0, 'gong', 0.45), 
  s(15.95, 'whoosh', 0.32), s(16.7, 'cakra', 0.5), s(T.wisnu, 'pop', 0.3), s(T.air, 'shimmer', 0.42), s(20.25, 'whoosh', 0.28),
  s(T.ditelan1 - 0.02, 'gulp', 0.5), s(T.keluar1 + 0.14, 'plop', 0.5),
  s(X.rise - 0.1, 'swell', 0.5), s(T.aslinya, 'chime', 0.32),
  s(T.waktu - 0.1, 'whoosh', 0.28), s(T.bumi0, 'pop', 0.3), s(T.matahari0, 'pop', 0.3), s(T.bulan3, 'pop', 0.3), s(T.jatuh - 0.05, 'shadow', 0.45),
  s(X.toGrid0, 'whoosh', 0.3), s(T.tiap0, 'tick', 0.3), s(T.tiap0 + 0.35, 'tick', 0.28), s(T.jarang, 'pop', 0.32),
  s(X.toOrbit0, 'whoosh', 0.28), s(T.lima, 'chime', 0.35), s(T.atas, 'pop', 0.28), s(T.bawah, 'pop', 0.28),
  s(44.0, 'whoosh', 0.28), s(T.titik, 'chime', 0.38), s(T.silang + 0.2, 'shadow', 0.4), s(46.95, 'whoosh', 0.28), s(T.enam, 'chime', 0.32),
  s(X.toBoard0, 'whoosh', 0.3), s(T.y2023, 'pop', 0.32), s(T.y2024, 'pop', 0.32), s(T.nggak1, 'stamp', 0.5), s(T.total0, 'stamp', 0.5),
  s(X.zoom0, 'whoosh', 0.32), s(X.zoom0 + 0.4, 'shadow', 0.4), s(T.merah0, 'warm', 0.5),
  s(T.atmosfer, 'chime', 0.3), s(T.birunya, 'scatter', 0.45), s(T.merah1, 'warm', 0.32),
  s(X.toMoon0, 'whoosh', 0.3), s(T.sekaligus, 'ring', 0.5),
  s(X.dive0, 'swell', 0.45), s(X.dive1, 'night', 0.3), s(T.bayangan2, 'pop', 0.3), s(80.3, 'dong', 0.5),
];
void END;
