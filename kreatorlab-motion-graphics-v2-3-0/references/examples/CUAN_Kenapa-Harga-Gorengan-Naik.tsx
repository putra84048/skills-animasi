// REFERENCE DEMO (Kreatorlab Motion Graphics v1.19) — read for structure only: scenes, camera tracks, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts, and
// `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// Kit imports are the starter's own: styles/cuan/kit (rig, cast, lettering, money) + styles/cuan/sets (cameras, cart,
// island, press, comedy pieces, data pieces) + styles/motion (ae easing, MotionBlur).
// This episode is PORTRAIT only (its cameras rest on 540/960, its glides offset Shots by 1080/1920). For landscape wrap
// every camera in framed(track(t, keys), useFrame()), re-pose the keys for 16:9 (visual in the left two thirds), move the
// screen-space titles into a right-hand column with fr.pick, glide Shots by ±fr.W / ±fr.H — see STYLES.md CUAN →
// Landscape and styles/cuan/demo.tsx (which does exactly that).
// Facts: money growing faster than goods is ONE cause of inflation ("salah satu penyebab"); Indonesia's 1966 inflation
// was above 600 % (BI ≈ 635 %); a central bank aims to keep inflation small and gradual. The gorengan prices
// (Rp1.000 → Rp2.000) and the island numbers are illustrations.
import React from 'react';
import {AbsoluteFill, Easing, getInputProps, interpolate} from 'remotion';
import wordsFile from './words.json';
import {makeCues} from '../../lib/cues';
import {pagesFor, StyleFonts, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {ae, MotionBlur, wiggle, within} from '../../styles/motion';
import {
  Arrow, Caption, clamp01, Coin, CoinStack, CU, Critter, CUAN_CAST, CuanLook, CuanPose, drawOn, drawSeg, HAND, kaya, Letters, LW, MarkerLine, Pt, Slam, Sparkle, wEll,
  wLine, wRect,
} from '../../styles/cuan/kit';
import {
  Axes, Balloon, Bomb, Bunting, Calendar, Cam, CamKey, CoinArc, CoinFace, CoinHeap, Coconut, Confetti, Flag, Gerobak, Gorengan, Hut, IslandLand, keyed, keyedN, Mark, mixP, Page, Palm,
  Poof, Popper, PriceBoard, PriceTag, PrintPress, Rays, Ribbon, Scramble, Sea, Shot, Spatula, Stall, StampBox, ThinkBubble, track, camView,
} from '../../styles/cuan/sets';

// CUAN full episode — "Kenapa Harga Gorengan Naik Terus?" (deadpan finance cartoon, VO 69.15 s).
// Gorengan cart: Rp1.000 flips to Rp2.000 → deadpan close-up: same bakwan, the coin in the other hand shrinks →
// whip to a tiny island: 10 kapibara, 10 kelapa, 10 koin, "1 kelapa = 1 koin. Adil." → whip along the beach: the chief
// pulls the cloth off a giant printing press, hangs on its lever, coins spew (10 → 20) → hard cut: 10 deadpan coconuts →
// everyone turns "kaya" (casting swap: shades + gold chain) → fight cloud → the seller thinks → sign 1 = 2 koin →
// whip up: party-hat Kapi, "INFLASI*" → pan down a marker diagram → serious 1966: a red line shoots off the top, 600%+ →
// bank sentral walks inflation on a leash, "bukan meledak" → back at the cart: the sweating seller, "SERAKAH?" crossed out →
// whisper: the money tin overflows → end card.

type RawWord = {word: string; start: number; end: number};
const WORDS = (wordsFile as RawWord[]).map((w, i) => ({...w, i}));
const C = makeCues({method: 'elevenlabs vo28 (spelling fixed)', duration: 69.15, words: WORDS});
export const CUAN_DURATION = C.duration + 1.2;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
const W = (i: number, w: string) => {
  const x = WORDS[i];
  if (!x || norm(x.word) !== w) throw new Error(`cuan word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};
const Q = {
  dulu: W(0, 'dulu'), gorengan0: W(1, 'gorengan'), seribu: W(2, 'seribu'), sekarang0: W(3, 'sekarang'), dua0: W(4, 'dua'), ribu: W(5, 'ribu'),
  gorengannya0: W(6, 'gorengannya'), sama: W(7, 'sama'), yang0: W(8, 'yang'), berubah: W(9, 'berubah'), uangnya0: W(10, 'uangnya'),
  bayangin: W(11, 'bayangin'), pulau0: W(13, 'pulau'), kecil0: W(14, 'kecil'), isinya: W(15, 'isinya'), sepuluh0: W(16, 'sepuluh'), kapibara0: W(17, 'kapibara'),
  sepuluh1: W(18, 'sepuluh'), kelapa0: W(19, 'kelapa'), sepuluh2: W(21, 'sepuluh'), koin0: W(22, 'koin'), satu0: W(23, 'satu'), kelapa1: W(24, 'kelapa'),
  satu1: W(25, 'satu'), koin1: W(26, 'koin'), adil: W(27, 'adil'), terus: W(28, 'terus'), hari: W(30, 'hari'), kepala: W(31, 'kepala'), pulau1: W(32, 'pulau'),
  nemu: W(33, 'nemu'), mesin: W(34, 'mesin'), cetak0: W(35, 'cetak'), cetak1: W(36, 'cetak'), baru: W(38, 'baru'), sekarang1: W(39, 'sekarang'), ada1: W(40, 'ada'),
  dua1: W(41, 'dua'), puluh: W(42, 'puluh'), koin3: W(43, 'koin'), kelapanya: W(44, 'kelapanya'), tetap0: W(45, 'tetap'), sepuluh3: W(46, 'sepuluh'),
  semua: W(47, 'semua'), kapibara1: W(48, 'kapibara'), merasa: W(49, 'merasa'), kaya: W(50, 'kaya'), rebutan: W(51, 'rebutan'), kelapa2: W(52, 'kelapa'),
  penjual: W(53, 'penjual'), mikir: W(55, 'mikir'), kenapa: W(56, 'kenapa'), dinaikin: W(58, 'dinaikin'), satu2: W(60, 'satu'), kelapa4: W(61, 'kelapa'),
  sekarang2: W(62, 'sekarang'), dua2: W(63, 'dua'), koin4: W(64, 'koin'), selamat: W(65, 'selamat'), salah: W(67, 'salah'), penyebab: W(69, 'penyebab'),
  inflasi0: W(70, 'inflasi'), uangnya1: W(71, 'uangnya'), makin: W(72, 'makin'), banyak: W(73, 'banyak'), barangnya: W(74, 'barangnya'), segitu: W(75, 'segitu-segitu'),
  harganya: W(77, 'harganya'), naik0: W(78, 'naik'), indonesia: W(79, 'indonesia'), ngalamin: W(81, 'ngalamin'), versi: W(82, 'versi'), parahnya: W(83, 'parahnya'),
  tahun0: W(84, 'tahun'), y1966: W(85, '1966'), inflasi1: W(86, 'inflasi'), tembus: W(87, 'tembus'), lebih: W(88, 'lebih'), p600: W(90, '600'), persen: W(91, 'persen'),
  harga0: W(92, 'harga'), naik1: W(94, 'naik'), berkali: W(95, 'berkali-kali'), lipat: W(96, 'lipat'), setahun: W(98, 'setahun'), makanya: W(99, 'makanya'),
  bank: W(100, 'bank'), jagain: W(102, 'jagain'), inflasi2: W(103, 'inflasi'), tetap1: W(104, 'tetap'), kecil1: W(105, 'kecil'), pelan: W(107, 'pelan-pelan'),
  tiap: W(108, 'tiap'), tahun1: W(109, 'tahun'), bukan: W(110, 'bukan'), meledak: W(111, 'meledak'), jadi0: W(112, 'jadi'), harga1: W(114, 'harga'),
  gorengan1: W(115, 'gorengan'), naik2: W(116, 'naik'), belum: W(117, 'belum'), tukang: W(119, 'tukang'), serakah: W(122, 'serakah'), bisa: W(123, 'bisa'),
  uangnya2: W(125, 'uangnya'), yang9: W(126, 'yang'), kebanyakan: W(127, 'kebanyakan'),
};
const PAGES = pagesFor(C.words, 4, 22);
const END = CUAN_DURATION;

// ===================================================================== CAST (change a character = change its line)
const CAST: Record<'buyer' | 'seller' | 'coconutSeller' | 'chief' | 'banker' | 'crowdBase', CuanLook> = {
  buyer: CUAN_CAST.kapi,
  seller: CUAN_CAST.tukangGorengan,
  coconutSeller: CUAN_CAST.petani,
  chief: CUAN_CAST.kepalaPulau,
  banker: CUAN_CAST.bankir,
  crowdBase: CUAN_CAST.warga,
};
/** the ten islanders: one base look, ten shirts, a few hats */
const CROWD: CuanLook[] = ['#3E8ED0', '#F0A93B', '#7B5BB8', '#3EA65A', '#E07AA0', '#5A5A5A', '#E5483A', '#2FA7A0', '#D9A227', '#8E6BD0'].map((col, i) => ({
  ...CAST.crowdBase, outfitColor: col, fur: i % 3 === 1 ? '#9C6A44' : CAST.crowdBase.fur,
  headwear: i === 3 ? 'caping' : i === 6 ? 'peci' : i === 8 ? 'helm' : 'none', hatColor: i === 3 ? '#E2B65A' : i === 8 ? '#26366E' : '#1D1D22',
}));
const PARTY_KAPI: CuanLook = {...CAST.buyer, headwear: 'pesta', hatColor: CU.green};

// ===================================================================== clock
const half = (s: number) => Math.round(s * 60) / 60 - 1 / 120; // a cut lands between two frames
const WH = {
  w1: [7.3, 8.05] as [number, number], // cart → island (glide left)
  w2: [34.62, 35.3] as [number, number], // island → party (glide up)
  w3: [42.95, 43.65] as [number, number], // diagram → 1966 (glide up)
  w4: [54.12, 54.85] as [number, number], // 1966 → bank (glide left)
  w5: [60.62, 61.35] as [number, number], // bank → cart (glide right)
};
const WHIP_E = Easing.bezier(0.5, 0, 0.3, 1);
const wq = (t: number, w: [number, number]) => interpolate(t, w, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: WHIP_E});
const CUT_CU = half(Q.gorengannya0), CUT_TWO = half(Q.satu0);
const CUT_COCO = half(Q.kelapanya), CUT_SELLER = half(Q.penjual);
// motion blur spans every flight end to end (it fades in with the speed; switching it on mid-flight reads as a blink)
const BLUR: Array<[number, number]> = [
  [5.1, 5.8], WH.w1, [9.45, 10.35], [16.42, 17.5], [18.86, 19.25], [20.06, 21.2], [25.45, 26.3], [27.72, 28.55],
  WH.w2, [38.2, 39.12], WH.w3, [48.0, 49.3], [50.5, 51.5], WH.w4, WH.w5, [64.0, 64.4], [66.3, 67.35], [68.1, 68.95],
];
const pulse = (t: number, a: number, d = 0.12) => (t >= a && t < a + d ? Math.sin(((t - a) / d) * Math.PI) : 0);
const cyc = (t: number, a: number, per: number) => (t < a ? 0 : ((t - a) % per) / per);
const hold = (p: Pt, s: number, x: number, y: number, dir = 1): Pt => [x + p[0] * s * dir, y + p[1] * s];

// ===================================================================== SET 1 — the gorengan cart (opening + punchline)
const G = 1500, CART_X = 515, CART_S = 0.78, KAPI_X = 165, SELL_X = 925;
const CAM_CART_A: CamKey[] = [
  {at: 0, c: {x: 545, y: 1052, s: 1.03}}, {at: 3.72, c: {x: 551, y: 1040, s: 1.09}},
  {at: CUT_CU, cut: true, c: {x: 211, y: 1140, s: 2.2}}, {at: 5.1, c: {x: 219, y: 1132, s: 2.32}},
  {at: 5.75, c: {x: 87, y: 1194, s: 2.7}}, {at: 8.1, c: {x: 78, y: 1188, s: 2.95}},
];
const CAM_CART_B: CamKey[] = [
  {at: 60.6, c: {x: 545, y: 1058, s: 1.0}}, {at: 63.6, c: {x: 552, y: 1045, s: 1.08}},
  {at: 64.35, c: {x: 860, y: 1165, s: 1.85}}, {at: 66.3, c: {x: 868, y: 1160, s: 1.95}},
  {at: 67.3, c: {x: 470, y: 1112, s: 2.5}}, {at: 68.1, c: {x: 466, y: 1108, s: 2.65}},
  {at: 68.95, c: {x: 545, y: 1060, s: 1.06}}, {at: END + 0.1, c: {x: 545, y: 1050, s: 1.11}},
];
const TIN: Pt = [CART_X - 60 * CART_S, G - 424 * CART_S];
const HEAP: Pt = [470, G];
/** coins that dribble into the tin (whisper) and spill onto the ground heap (end card) */
const DRIBBLE = Array.from({length: 8}, (_, i) => Q.uangnya2 + i * 0.16);
const SPILL = Array.from({length: 14}, (_, i) => Q.kebanyakan + 0.12 + i * 0.045);

const CartSet: React.FC<{t: number}> = ({t}) => {
  const B = t > 30;
  const cam = track(t, B ? CAM_CART_B : CAM_CART_A);
  const flip = B ? 1 : ae.ease(t, Q.dua0 - 0.12, Q.dua0 + 0.22);
  const boardPop = B ? 0 : pulse(t, Q.seribu, 0.25) * 0.06;
  const cu = !B && t >= CUT_CU;
  // --- Kapi (buyer)
  const lift = ae.antic(t, 3.74, 4.08) - (B ? 0 : ae.ease(t, Q.yang0, Q.yang0 + 0.4));
  const liftL = B ? 0 : ae.antic(t, Q.yang0 + 0.05, Q.yang0 + 0.42);
  const handR = mixP([128, -168], [158, -300], B ? 0 : clamp01(lift));
  const handL = mixP([-124, -168], [-122, -300], liftL);
  const shrink = B ? 0.55 : 1 - 0.45 * ae.back(t, Q.uangnya0, Q.uangnya0 + 0.35);
  const coinSq = B ? 1 : 1 + pulse(t, Q.uangnya0, 0.3) * 0.18;
  const kGaze = B
    ? keyed(t, [[60.7, [0.6, 0]], [Q.belum, [1, 0]], [Q.bisa + 0.1, [0.8, 0.7]], [68.6, [0, 0]]], 0.2)
    : keyed(t, [[0, [0.6, 0]], [Q.ribu - 0.1, [0.7, -1]], [3.8, [0, 0]], [Q.sama - 0.1, [1, -0.3]], [Q.berubah, [-1, -0.4]], [Q.uangnya0 + 0.5, [-0.4, 0.3]]], 0.2);
  const kPose: CuanPose = {
    handR, handL, bendR: -1, bendL: 1, gaze: kGaze,
    head: B ? -3 * ae.ease(t, Q.bisa, Q.bisa + 0.4) + 3 * ae.ease(t, 68.6, 69) : -7 * ae.ease(t, Q.ribu - 0.15, Q.ribu + 0.15) * (1 - ae.ease(t, 3.7, 3.9)) + 4 * ae.back(t, Q.sama, Q.sama + 0.3) - 4 * ae.ease(t, Q.berubah, Q.berubah + 0.3),
    eyes: (!B && t > Q.ribu + 0.1) || (B && t > Q.belum) ? 'half' : undefined,
    holdR: <g transform="translate(14 -36) rotate(-12)"><Gorengan kind="bakwan" s={0.72} seed={2} /></g>,
    holdL: (
      <g transform={`translate(-4 ${-26 - 40 * shrink}) scale(${coinSq} ${2 - coinSq})`}>
        <CoinFace r={40 * shrink} gaze={B ? [0.6, 0.6] : keyed(t, [[0, [0, 0]], [Q.uangnya0 + 0.1, [0.8, 0.8]]], 0.25)} sweat={B ? 0 : cyc(t, Q.uangnya0 + 0.25, 1.1)} />
      </g>
    ),
  };
  // --- seller (tukang gorengan) behind the wok, facing left
  const stir = B && t > Q.belum ? 0 : 1;
  const st = t * 2 * Math.PI * 0.8;
  const sweatS = B ? cyc(t, Q.belum + 0.2, 0.85) : 0;
  const gulp = B ? pulse(t, 65.22, 0.3) : 0;
  const sPose: CuanPose = {
    handR: [150 + Math.sin(st) * 12 * stir, -252 + Math.cos(st) * 8 * stir], bendR: -1, handL: B && t > Q.serakah ? [-60, -300] : [-118, -150],
    gaze: B ? keyed(t, [[60.7, [0.8, 0.6]], [Q.belum + 0.1, [-0.2, 0]], [Q.serakah + 0.3, [0.3, -0.2]], [Q.bisa + 0.2, [1, 0.6]], [68.6, [0, 0]]], 0.2) : [0.8, 0.7],
    sweat: sweatS, head: gulp * 5 + wiggle(t, 0.3, 1.5, 4), squash: [1 + gulp * 0.03, 1 - gulp * 0.04],
    eyes: B && t > Q.belum && t < 68.5 ? 'open' : undefined, mouth: B && t > Q.belum && t < 68.5 ? 'cemberut' : 'datar',
    holdR: <g transform="rotate(-58)"><Spatula len={100} /></g>,
  };
  const tin = B ? clamp01((t - DRIBBLE[0]) / (DRIBBLE[DRIBBLE.length - 1] - DRIBBLE[0] + 0.3)) + ae.out(t, Q.kebanyakan, Q.kebanyakan + 0.5) * 0.9 : 0;
  const heapN = B ? SPILL.filter((s) => t > s + 0.32).length * 3 : 0;
  const board = (
    <g transform={`scale(${1 + boardPop} ${1 - boardPop})`}>
      <PriceBoard a="Rp1.000" b="Rp2.000" flip={flip} w={520} h={230} title="GORENGAN" seed={3} />
    </g>
  );
  const toS = (p: Pt): Pt => [540 + (p[0] - cam.x) * cam.s, 960 + (p[1] - cam.y) * cam.s];
  return (
    <Page>
      <g transform={camView(cam, t)}>
        <path d={wLine([-500, G], [1600, G + 4], 1101, 3, 10)} stroke={CU.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
        {[[-120, 1560], [260, 1590], [720, 1570], [1080, 1600]].map(([x, y], i) => <path key={i} d={wLine([x, y], [x + 60, y - 2], 1110 + i, 1.5)} stroke={CU.greyLine} strokeWidth={6} fill="none" strokeLinecap="round" />)}
        <path d={wEll(CART_X, G - 4, 330, 16, 1102, 0.02)} fill={CU.shadow} />
        {/* seller stands right of the wok */}
        <Critter look={CAST.seller} t={t} x={SELL_X} y={G} dir={-1} seed={11} pose={sPose} />
        <g transform={`translate(${CART_X} ${G}) scale(${CART_S})`}>
          <Gerobak t={t} board={board} tin={tin} tinX={-60} />
        </g>
        {B && heapN > 0 && <g transform={`translate(${HEAP[0]} ${HEAP[1]})`}><CoinHeap n={Math.min(28, heapN)} w={320} seed={7} /></g>}
        {B && DRIBBLE.map((d, i) => {
          // short gravity drop from just under the board into the tin: pops in, ≤ 20 px/frame on screen
          if (t < d || t > d + 0.4) return null;
          const q = ae.in(t, d, d + 0.4);
          const x = TIN[0] - 30 + (i % 3) * 30, y = TIN[1] - 250 + 160 * q;
          return <g key={i} transform={`translate(${x} ${y}) scale(${ae.back(t, d, d + 0.12) * Math.max(0.3, Math.abs(Math.cos((t - d) * 4 + i)))} ${ae.back(t, d, d + 0.12)})`}><Coin r={22} seed={i} /></g>;
        })}
        {B && SPILL.map((d, i) => <CoinArc key={`s${i}`} t={t} t0={d} dur={0.34} a={[TIN[0] + (i % 3 - 1) * 30, TIN[1] - 120]} b={[HEAP[0] + ((i * 37) % 160) - 80, G - 12 - (i % 4) * 10]} hop={90} r={22} seed={i + 20} />)}
        <Critter look={CAST.buyer} t={t} x={KAPI_X} y={G} seed={3} pose={kPose} />
      </g>
      {/* ---- opening labels ---- */}
      {!B && !cu && (
        <>
          <Letters text="DULU" x={250} y={330} size={120} t={t} at={0} seed={1201} first={1.12} halo={12} out={Q.sekarang0 - 0.2} />
          <Arrow a={[330, 360]} b={[380, 520]} bend={-40} t={t} at={0.3} seed={1202} w={9} out={Q.sekarang0 - 0.2} />
          {t > Q.seribu && t < Q.dua0 && (() => {
            const c = toS([CART_X - 40 * CART_S, G - 860 * CART_S + 30]);
            return <path d={wEll(c[0], c[1], 190, 70, 1203, 0.06)} fill="none" stroke={CU.green} strokeWidth={10} strokeLinecap="round" {...drawOn(ae.out(t, Q.seribu, Q.seribu + 0.35) * (1 - ae.in(t, Q.dua0 - 0.18, Q.dua0 - 0.05)))} />;
          })()}
          <Letters text="SEKARANG" x={330} y={330} size={110} t={t} at={Q.sekarang0} seed={1204} first={1.12} halo={12} rate={0.03} />
          {t > Q.dua0 + 0.2 && (() => {
            const c = toS([CART_X - 40 * CART_S, G - 860 * CART_S + 30]);
            return <path d={wEll(c[0], c[1], 200, 74, 1205, 0.06)} fill="none" stroke={CU.red} strokeWidth={10} strokeLinecap="round" {...drawOn(ae.out(t, Q.dua0 + 0.2, Q.dua0 + 0.55))} />;
          })()}
          <Slam t={t} at={Q.ribu} x={860} y={470} seed={1206} ticks={110}>
            <Letters text="×2" x={0} y={44} size={150} t={t} at={Q.ribu} color={CU.red} rate={0} rot={-8} seed={1207} halo={12} />
          </Slam>
        </>
      )}
      {/* ---- close-up: same gorengan, shrinking coin ---- */}
      {cu && (
        <>
          <Letters text="SAMA." x={330} y={330} size={150} t={t} at={Q.sama} seed={1211} first={1.1} halo={12} rate={0.04} out={Q.yang0 + 0.1} />
          <Letters text="ukuran sama · rasa sama" x={360} y={430} size={46} t={t} at={Q.sama + 0.35} seed={1212} halo={8} rate={0.02} out={Q.yang0 + 0.1} />
          <Arrow a={[560, 400]} b={[820, 900]} bend={-90} t={t} at={Q.sama + 0.2} seed={1213} w={9} out={Q.yang0 + 0.1} />
          <Letters text="YANG BERUBAH:" x={540} y={300} size={86} t={t} at={Q.yang0 + 0.1} seed={1214} halo={10} rate={0.03} />
          <Slam t={t} at={Q.uangnya0} x={560} y={430} seed={1215} ticks={170}>
            <Letters text="UANGNYA." x={0} y={52} size={150} t={t} at={Q.uangnya0} color={CU.red} rate={0} rot={-3} seed={1216} halo={12} />
          </Slam>
          <Arrow a={[460, 520]} b={[420, 700]} bend={40} t={t} at={Q.uangnya0 + 0.25} seed={1217} w={9} />
          <Letters text="(nilainya yang ngecil)" x={720} y={1380} size={52} t={t} at={Q.uangnya0 + 0.45} seed={1218} halo={8} rate={0.02} rot={-3} />
        </>
      )}
      {/* ---- punchline labels ---- */}
      {B && t < 64.0 && (
        <>
          <Letters text="HARGA GORENGAN" x={540} y={300} size={96} t={t} at={Q.harga1} seed={1221} halo={12} rate={0.035} out={63.9} />
          <Slam t={t} at={Q.naik2} x={880} y={560} seed={1222} out={63.9}>
            <Letters text="NAIK" x={0} y={40} size={110} t={t} at={Q.naik2} color={CU.red} rate={0} rot={-6} seed={1223} halo={10} />
          </Slam>
        </>
      )}
      {B && t >= 64.0 && t < 67.2 && (
        <>
          <Letters text="BELUM TENTU..." x={540} y={290} size={92} t={t} at={64.0} seed={1224} halo={12} rate={0.03} out={66.6} />
          <Slam t={t} at={Q.serakah} x={540} y={450} seed={1225} ticks={180} out={66.6}>
            <Letters text="SERAKAH?" x={0} y={50} size={150} t={t} at={Q.serakah} color={CU.red} rate={0} rot={-3} seed={1226} halo={12} />
            <path d={wLine([-330, 10], [330, -10], 1227, 4, 4)} stroke={CU.ink} strokeWidth={16} strokeLinecap="round" fill="none" {...drawOn(ae.out(t, Q.serakah + 0.42, Q.serakah + 0.7))} />
          </Slam>
        </>
      )}
      {B && t >= Q.bisa && t < 68.4 && (
        <Letters text="psst..." x={330} y={600} size={70} t={t} at={Q.bisa + 0.05} seed={1228} halo={10} rate={0.05} rot={-6} out={68.2} />
      )}
      {/* ---- end card ---- */}
      {B && t > 68.5 && (
        <>
          <Letters text="KENAPA HARGA GORENGAN" x={540} y={190} size={78} t={t} at={68.55} seed={1231} halo={12} rate={0.018} />
          <Letters text="NAIK TERUS?" x={540} y={330} size={140} t={t} at={68.8} seed={1232} color={CU.red} halo={14} rate={0.03} first={1.1} />
          <path d={wLine([230, 362], [850, 356], 1233, 3, 4)} stroke={CU.green} strokeWidth={12} strokeLinecap="round" fill="none" {...drawOn(ae.out(t, 69.15, 69.55))} />
          <Sparkle x={110} y={150} r={26} t={t} at={68.8} seed={1} />
          <Sparkle x={975} y={260} r={30} t={t} at={69.0} seed={2} />
          <Sparkle x={150} y={300} r={16} t={t} at={69.1} seed={3} />
          <Letters text="*bisa jadi, uangnya yang kebanyakan." x={540} y={440} size={50} t={t} at={69.0} seed={1234} halo={8} rate={0.012} />
        </>
      )}
    </Page>
  );
};

// ===================================================================== SET 2 — the island (one continuous world)
const LAND = {cx: 1250, cy: 1110, rx: 1000, ry: 250};
const STALL: Pt = [400, 1040];
const SELLER_C: Pt = [440, 1036];
const CS = 0.32;
const BACK_X = [590, 770, 890, 1010, 1130], BACK_Y = 1030, BACK_S = 0.29;
const FRONT_X = [745, 870, 995, 1120, 1240], FRONT_Y = 1168, FRONT_S = 0.33;
const PRESS: Pt = [1950, 1040], PS = 0.9, CHIEF_S = 0.42;
const PIVOT: Pt = [PRESS[0] - 170 * PS, PRESS[1] - 250 * PS], LEVER = 205 * PS;
const CHUTE: Pt = [PRESS[0] + 285 * PS, PRESS[1] - 112 * PS], PHEAP: Pt = [2220, 1100];
const SCR: Pt = [700, 1090];
const villager = (i: number) => (i < 5 ? {x: BACK_X[i], y: BACK_Y, s: BACK_S} : {x: FRONT_X[i - 5], y: FRONT_Y, s: FRONT_S});
const COCO_R = 13;
const cocoSlot = (i: number): Pt => {
  const rows = [4, 3, 2, 1];
  let k = i, row = 0;
  while (k >= rows[row]) { k -= rows[row]; row++; }
  return [STALL[0] - 52 + (k - (rows[row] - 1) / 2) * COCO_R * 1.9, STALL[1] - 56 - COCO_R * 0.9 - row * COCO_R * 1.55];
};
const CAM_ISLAND: CamKey[] = [
  {at: 7.3, c: {x: 1250, y: 1090, s: 0.3}}, {at: 9.45, c: {x: 1238, y: 1085, s: 0.34}},
  {at: 10.35, c: {x: 775, y: 1060, s: 1.1}}, {at: CUT_TWO - 0.01, c: {x: 768, y: 1056, s: 1.15}},
  {at: CUT_TWO, cut: true, c: {x: 495, y: 950, s: 2.45}}, {at: 16.42, c: {x: 500, y: 953, s: 2.6}},
  {at: 17.5, c: {x: 1830, y: 930, s: 1.35}}, {at: 18.8, c: {x: 1850, y: 918, s: 1.42}},
  {at: 19.4, c: {x: 1880, y: 905, s: 1.4}}, {at: 20.3, c: {x: 1920, y: 885, s: 1.24}},
  {at: 21.4, c: {x: 1955, y: 870, s: 1.16}}, {at: CUT_COCO - 0.01, c: {x: 1962, y: 866, s: 1.11}},
  {at: CUT_COCO, cut: true, c: {x: 372, y: 935, s: 3.8}}, {at: 25.45, c: {x: 376, y: 938, s: 4.0}},
  {at: 26.3, c: {x: 885, y: 1052, s: 2.45}}, {at: 27.72, c: {x: 891, y: 1047, s: 2.65}},
  {at: 28.55, c: {x: 660, y: 1002, s: 1.4}}, {at: CUT_SELLER - 0.01, c: {x: 622, y: 996, s: 1.52}},
  {at: CUT_SELLER, cut: true, c: {x: 452, y: 990, s: 3.0}}, {at: 32.75, c: {x: 455, y: 985, s: 3.12}},
  {at: 33.4, c: {x: 458, y: 862, s: 2.4}}, {at: 35.4, c: {x: 461, y: 856, s: 2.52}},
];
/** the equation board on the stall roof: 1 [kelapa] = 1|2 [koin] */
const EqBoard: React.FC<{t: number}> = ({t}) => {
  const qa = ae.back(t, Q.kelapa1, Q.kelapa1 + 0.3), qe = ae.back(t, Q.satu1, Q.satu1 + 0.3), qb = ae.back(t, Q.koin1 - 0.05, Q.koin1 + 0.25);
  const strike = ae.out(t, Q.dua2 - 0.05, Q.dua2 + 0.15), two = ae.back(t, Q.dua2 + 0.1, Q.dua2 + 0.4), coin2 = ae.back(t, Q.koin4 - 0.1, Q.koin4 + 0.2);
  const slam = t >= Q.satu2 ? pulse(t, Q.satu2, 0.3) * 0.12 : 0;
  const txt = (s: string, x: number, q: number, col: string = CU.ink) => q > 0.01 && (
    <text x={x} y={18} textAnchor="middle" transform={`translate(${x} 0) scale(${q}) translate(${-x} 0)`} style={{fontFamily: HAND, fontWeight: 700, fontSize: 52}} fill={col}>{s}</text>
  );
  return (
    <g transform={`scale(${1 + slam} ${1 - slam})`}>
      <path d={wLine([-80, 46], [-80, 100], 1301, 1)} stroke={CU.ink} strokeWidth={7} fill="none" />
      <path d={wLine([80, 46], [80, 100], 1302, 1)} stroke={CU.ink} strokeWidth={7} fill="none" />
      <path d={wRect(-130, -44, 260, 90, 1303, 2)} fill="#FFFFFF" stroke={CU.ink} strokeWidth={LW} />
      {txt('1', -100, qa)}
      {qa > 0.01 && <g transform={`translate(-58 2) scale(${qa})`}><Coconut r={20} seed={4} /></g>}
      {txt('=', -10, qe)}
      {txt('1', 34, qb * (1 - two))}
      {strike > 0.01 && <path d="M 14 22 L 54 -20" stroke={CU.red} strokeWidth={9} strokeLinecap="round" {...drawOn(strike)} />}
      {two > 0.01 && <text x={34} y={18} textAnchor="middle" transform={`translate(34 -6) scale(${two * 1.15}) translate(-34 0) rotate(-6 34 0)`} style={{fontFamily: HAND, fontWeight: 700, fontSize: 56}} fill={CU.red}>2</text>}
      {qb > 0.01 && <g transform={`translate(80 2) scale(${qb * 0.6})`}><Coin r={30} seed={5} /></g>}
      {coin2 > 0.01 && <g transform={`translate(108 -8) scale(${coin2 * 0.6})`}><Coin r={30} seed={6} /></g>}
    </g>
  );
};
const leverAng = (t: number) => {
  const pull = ae.in(t, 20.25, 20.42);
  const bounce = t > 20.42 ? Math.sin((t - 20.42) * 22) * Math.exp(-(t - 20.42) * 9) * 4 : 0;
  return -35 - 75 * pull + bounce;
};
const handleAt = (la: number): Pt => {
  const r = (la * Math.PI) / 180;
  return [PIVOT[0] + Math.sin(r) * LEVER, PIVOT[1] - Math.cos(r) * LEVER];
};
const chiefAt = (t: number): {x: number; y: number; pose: CuanPose; walk?: number} => {
  const walkQ = clamp01((t - 16.95) / (Q.nemu - 16.95));
  const wx = 1500 + (1735 - 1500) * ae.out(walkQ, 0, 1) ** 0.85;
  const walking = t < Q.nemu;
  const ph = (t - 16.95) * 1.8;
  const bob = walking ? Math.abs(Math.sin(ph * Math.PI)) * 7 : 0;
  const stopLean = ae.back(t, Q.nemu, Q.nemu + 0.3) * (1 - ae.ease(t, Q.nemu + 0.35, Q.nemu + 0.6));
  const yank = ae.antic(t, Q.mesin - 0.05, Q.mesin + 0.2);
  const reach = ae.ease(t, Q.mesin - 0.3, Q.mesin - 0.05);
  const gaze = keyed(t, [[16.9, [1, 0]], [Q.nemu, [1, -0.3]], [Q.mesin + 0.25, [0.6, -0.8]], [Q.cetak0 + 0.3, [0, 0]], [20.0, [-0.3, -1]]], 0.18);
  if (t < 19.92) {
    const hR = mixP(mixP([115, -140], [210, -230], reach), [120, -330], yank);
    return {x: wx, y: 1040 - bob, walk: walking ? ph : undefined, pose: {
      walk: walking ? ph : undefined, lean: -8 * stopLean + (walking ? 3 : 0), gaze, handR: hR, bendR: -1, handL: walking ? [-110 + Math.sin(ph * Math.PI * 2) * 16, -130] : [-112, -140],
      mouth: t > Q.cetak0 ? 'o' : 'datar', eyes: t > Q.mesin + 0.2 ? 'open' : undefined, squash: [1 + stopLean * 0.04, 1 - stopLean * 0.05],
    }};
  }
  // antic crouch → jump to the lever handle → hang while the lever drops → stand holding it
  const crouch = ae.ease(t, 19.92, 20.08) * (1 - ae.out(t, 20.08, 20.16));
  const jump = ae.out(t, 20.08, 20.25);
  const hdl = handleAt(leverAng(t));
  const hangFeet: Pt = [hdl[0] + 10, hdl[1] + 432 * CHIEF_S];
  const p0: Pt = [1735, 1040];
  const along = mixP(p0, hangFeet, jump);
  const arcY = along[1] - Math.sin(jump * Math.PI) * 50;
  const feetY = Math.min(1040, t > 20.25 ? hangFeet[1] : arcY);
  const handsUp = ae.out(t, 20.02, 20.2);
  const hx = (hdl[0] - (t > 20.25 ? hangFeet[0] : along[0])) / CHIEF_S;
  const hy = (hdl[1] - feetY) / CHIEF_S;
  const dangle = t > 20.25 && t < 20.6 ? Math.sin((t - 20.25) * 18) * 6 * Math.exp(-(t - 20.25) * 5) : 0;
  return {x: t > 20.25 ? hangFeet[0] : along[0], y: feetY, pose: {
    handL: mixP([-112, -140], [hx - 14, hy], handsUp), handR: mixP([112, -140], [hx + 14, hy], handsUp), bendL: 1, bendR: -1,
    squash: [1 + crouch * 0.08, 1 - crouch * 0.12], lean: dangle - 4 * jump, gaze: [-0.2, -1], mouth: 'o', eyes: 'open',
  }};
};
const SPEW = Array.from({length: 10}, (_, i) => 20.46 + i * 0.07);
const heapSlot = (i: number): Pt => {
  const per = [4, 3, 2, 1];
  let k = i, row = 0;
  while (row < 3 && k >= per[row]) { k -= per[row]; row++; }
  return [PHEAP[0] + (k - (per[row] - 1) / 2) * 40, PHEAP[1] - 10 - row * 15];
};

const IslandSet: React.FC<{t: number}> = ({t}) => {
  const cam = track(t, CAM_ISLAND);
  const rich = (i: number) => t >= Q.merasa + i * 0.045;
  const coconutsShown = Array.from({length: 10}, (_, i) => Q.sepuluh1 + i * 0.07);
  const cocoFace = t >= CUT_COCO && t < 25.85;
  // --- crowd
  const crowd = Array.from({length: 10}, (_, i) => {
    const v = villager(i);
    const at = Q.sepuluh0 + i * 0.06;
    if (t < at) return null;
    const pop = clamp01(ae.spring(t, at, 1.3));
    const sq = 1 + (1 - pop) * 0.25;
    let x = v.x, y = v.y, dir: 1 | -1 = v.x > 820 ? -1 : 1;
    let walk: number | undefined;
    let hidden = false;
    // the exchange buyer (back row #0) walks to the stall
    if (i === 0) {
      const w = clamp01((t - 13.35) / 0.55);
      x = v.x + (560 - v.x) * ae.ease(w, 0, 1);
      if (t > 13.35 && t < 13.9) walk = (t - 13.35) * 2.2;
      dir = -1;
      if (t > 25.9) { x = v.x; }
    }
    // rush into the fight cloud
    const rushAt = Q.rebutan + 0.02 + (i % 5) * 0.06 + (i >= 5 ? 0.03 : 0);
    const rush = ae.antic(t, rushAt, rushAt + 0.4);
    if (t > rushAt && t < 35.5) {
      x = x + (SCR[0] + (i % 3 - 1) * 40 - x) * rush;
      y = y + (SCR[1] - y) * rush * 0.8;
      dir = SCR[0] < v.x ? -1 : 1;
      if (rush > 0.75) hidden = true;
    }
    if (hidden) return null;
    const coinsUp = t >= Q.kapibara1 ? ae.antic(t, Q.kapibara1 + i * 0.04, Q.kapibara1 + 0.3 + i * 0.04) : ae.back(t, Q.sepuluh2 + i * 0.05, Q.sepuluh2 + 0.3 + i * 0.05);
    const two = t >= Q.semua;
    const exch = i === 0 && t > 13.9 && t < 25.9;
    let handR: Pt = mixP([106, -124], [128, -230], coinsUp);
    let holdR: React.ReactNode = coinsUp > 0.01 ? (
      <g transform={`translate(0 -44) scale(${Math.min(1, coinsUp * 1.3)})`}>
        {two && <g transform="translate(8 -16)"><Coin r={44} seed={i + 40} /></g>}
        <Coin r={44} seed={i + 30} />
      </g>
    ) : undefined;
    if (exch) {
      const reach = ae.ease(t, Q.satu1, Q.koin1) * (1 - ae.ease(t, Q.koin1 + 0.12, Q.koin1 + 0.45));
      handR = mixP([128, -224], [180, -210], reach);
      holdR = t < Q.koin1 + 0.06 ? <g transform="translate(0 -44)"><Coin r={44} seed={30} /></g> : <g transform="translate(0 -40)"><Coconut r={44} seed={9} /></g>;
    }
    const look = rich(i) ? kaya(CROWD[i]) : CROWD[i];
    const nod = i === 0 ? ae.back(t, Q.adil, Q.adil + 0.25) * (1 - ae.ease(t, Q.adil + 0.3, Q.adil + 0.6)) : 0;
    const swapPop = rich(i) ? pulse(t, Q.merasa + i * 0.045, 0.25) : 0;
    const pose: CuanPose = {
      handR, bendR: -1, holdR, walk, head: nod * 7 + (i % 2 ? 2 : -2), gaze: exch ? [1, 0] : [Math.sin(i * 1.7) * 0.6, 0],
      eyes: (i === 0 && t > Q.adil - 0.1 && t < 17) || (rich(i) && t < 35.5) ? 'half' : undefined,
      squash: [(1 + swapPop * 0.08) / sq, sq * (1 - swapPop * 0.06)],
    };
    return {i, x, y, s: v.s, dir, look, pose, poofAt: Q.merasa + i * 0.045};
  }).filter(Boolean) as Array<{i: number; x: number; y: number; s: number; dir: 1 | -1; look: CuanLook; pose: CuanPose; poofAt: number}>;
  // --- coconut seller
  const sReach = ae.ease(t, Q.satu1, Q.koin1) * (1 - ae.ease(t, Q.koin1 + 0.12, Q.koin1 + 0.45));
  const think = t >= CUT_SELLER && t < Q.satu2 + 0.2 ? 1 : 0;
  const sellerPose: CuanPose = {
    handR: think ? [106, -318] : t > 13.9 && t < 17 ? mixP([150, -230], [205, -215], sReach) : [112, -140], bendR: -1,
    handL: think ? [-70, -200] : [-112, -140], bendL: 1,
    holdR: t > Q.kelapa1 - 0.05 && t < Q.koin1 + 0.06 ? <g transform={`translate(0 -40) scale(${ae.back(t, Q.kelapa1 - 0.05, Q.kelapa1 + 0.25)})`}><Coconut r={44} seed={9} /></g>
      : t >= Q.koin1 + 0.06 && t < 17 ? <g transform="translate(0 -44)"><Coin r={44} seed={30} /></g> : undefined,
    gaze: think ? keyed(t, [[CUT_SELLER, [-0.6, -0.8]], [Q.kenapa, [0.8, -0.9]], [Q.satu2, [0, 0]]], 0.2) : keyed(t, [[0, [0.5, 0]], [13.9, [1, 0]], [Q.adil, [0, 0]]], 0.2),
    eyes: (t > Q.adil - 0.1 && t < 17) || think ? 'half' : undefined,
    mouth: t > Q.dua2 + 0.2 ? 'senyum' : 'datar',
    head: ae.back(t, Q.adil, Q.adil + 0.25) * (1 - ae.ease(t, Q.adil + 0.3, Q.adil + 0.6)) * 7 + (think ? -6 * ae.ease(t, Q.kenapa, Q.kenapa + 0.4) : 0),
  };
  // --- press
  const ch = chiefAt(t);
  const plate = Math.max(pulseDown(t, 20.42), pulseDown(t, 20.86));
  const wheel = 720 * ae.ease(t, 20.4, 21.5);
  const cover = ae.in(t, Q.mesin, Q.mesin + 0.4);
  const landed = SPEW.filter((s) => t > s + 0.38).length;
  const rays = ae.out(t, Q.cetak1, Q.cetak1 + 0.4) * (1 - ae.in(t, 21.7, 22.0));
  const sign = <EqBoard t={t} />;
  const S = (p: Pt) => p;
  void S;
  return (
    <Page>
      <g transform={camView(cam, t)}>
        {/* sky filler for the wide shot */}
        <path d={wEll(2650, -200, 120, 120, 1401)} fill={CU.gold} stroke={CU.ink} strokeWidth={LW + 3} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const a = (k / 8) * Math.PI * 2 + t * 0.15;
          return <path key={k} d={`M ${2650 + Math.cos(a) * 170} ${-200 + Math.sin(a) * 170} L ${2650 + Math.cos(a) * 230} ${-200 + Math.sin(a) * 230}`} stroke={CU.ink} strokeWidth={14} strokeLinecap="round" />;
        })}
        {[[-60, -180, 1], [2200, -480, 0.8], [700, -440, 0.7]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x + wiggle(t, 0.05, 30, i)} ${y}) scale(${s})`}>
            <path d={wob3(i)} fill="#FFFFFF" stroke={CU.ink} strokeWidth={LW + 2} strokeLinejoin="round" />
          </g>
        ))}
        {[[260, 40], [380, -40], [2400, 100]].map(([x, y], i) => (
          <path key={`g${i}`} d={`M ${x - 40} ${y} q 20 -26 40 0 q 20 -26 40 0`} transform={`translate(${wiggle(t, 0.2, 20, i)} ${wiggle(t, 0.3, 10, i + 4)})`} fill="none" stroke={CU.ink} strokeWidth={10} strokeLinecap="round" />
        ))}
        <Sea cx={1250} cy={1150} rx={1450} ry={560} t={t} />
        <IslandLand {...LAND} />
        {/* village */}
        <g transform="translate(1185 985)"><Hut s={0.52} /></g>
        <g transform="translate(300 1062)"><Palm h={500} t={t} lean={-10} seed={1} coconuts={2} /></g>
        <g transform="translate(1320 978)"><Palm h={450} t={t} lean={9} seed={2} coconuts={3} /></g>
        <g transform={`translate(${STALL[0]} ${STALL[1]})`}>
          <Stall w={230} top={56} h={250} sign={sign} signY={-250 - 112}>
            <g transform={`translate(${SELLER_C[0] - STALL[0]} ${SELLER_C[1] - STALL[1]})`}>
              <Critter look={CAST.coconutSeller} t={t} x={0} y={0} s={CS} seed={21} pose={sellerPose} shadow={false} />
            </g>
          </Stall>
        </g>
        {/* the ten coconuts */}
        {coconutsShown.map((at, i) => {
          if (t < at) return null;
          const [sx, sy] = cocoSlot(i);
          const fall = ae.in(t, at, at + 0.28);
          const land = t > at + 0.28 ? clamp01(ae.spring(t, at + 0.28, 1.6)) : 0;
          const sq = t > at + 0.28 ? 1 - (1 - land) * 0.25 * Math.sin(land * Math.PI) : 1;
          const flyOut = t > Q.rebutan + 0.4 && t < CUT_SELLER && (i === 9 || i === 7) ? clamp01((t - Q.rebutan - 0.4 - (i === 7 ? 0.3 : 0)) / 0.5) : 0;
          const fx = sx + flyOut * 120, fy = sy - Math.sin(flyOut * Math.PI) * 90;
          void fx; void fy;
          return (
            <g key={i} transform={`translate(${sx} ${sy - (1 - fall) * 160}) scale(${2 - sq} ${sq})`}>
              <Coconut r={COCO_R} seed={i + 1} face={cocoFace} blink={cocoFace ? pulse(t, 24.4 + (i % 4) * 0.4 + (i % 3) * 0.13, 0.1) : 0} gaze={cocoFace ? [Math.sin(i * 2.1) * 0.5, 0.2] : [0, 0]} />
            </g>
          );
        })}
        {/* press area */}
        <g transform="translate(2280 1010)"><Palm h={560} t={t} lean={-6} seed={3} coconuts={2} /></g>
        <g transform={`translate(${PRESS[0]} ${PRESS[1] - 260})`}><Rays t={t} r={900} q={rays} /></g>
        <path d={wEll(PRESS[0] + 20, PRESS[1] - 4, 240, 18, 1402, 0.02)} fill={CU.shadow} />
        <g transform={`translate(${PRESS[0]} ${PRESS[1]}) scale(${PS})`}>
          <PrintPress t={t} plate={plate} wheel={wheel} lever={(-35 - leverAng(t)) / 75} cover={cover} />
        </g>
        <g transform={`translate(${PHEAP[0]} ${PHEAP[1]})`}><CoinHeap n={landed} w={170} seed={9} /></g>
        {SPEW.map((s, i) => <CoinArc key={i} t={t} t0={s} dur={0.38} a={CHUTE} b={heapSlot(i)} hop={110 + (i % 3) * 30} r={22} seed={i + 50} />)}
        {t > 16.6 && t < 23.9 && <Critter look={CAST.chief} t={t} x={ch.x} y={ch.y} s={CHIEF_S} seed={31} pose={ch.pose} shadow={ch.y > 1030} />}
        {/* crowd (back row first) */}
        {crowd.map((c) => (
          <g key={c.i}>
            <Critter look={c.look} t={t} x={c.x} y={c.y} s={c.s} dir={c.dir} seed={40 + c.i} pose={c.pose} />
            <g transform={`translate(${c.x} ${c.y - 105})`}><Poof t={t} at={c.poofAt} r={42} /></g>
          </g>
        ))}
        {/* the fight */}
        {t > Q.rebutan + 0.12 && t < 35.5 && (
          <g transform={`translate(${SCR[0]} ${SCR[1] - 70})`}><Scramble t={t} at={Q.rebutan + 0.12} r={160} seed={3} /></g>
        )}
        {/* world labels */}
        <Mark t={t} at={Q.nemu} x={1735} y={700} text="!" size={150} rot={8} out={Q.mesin + 0.4} />
      </g>
      <IslandLabels t={t} cam={cam} />
    </Page>
  );
};
const pulseDown = (t: number, a: number) => (t < a - 0.06 ? 0 : t < a ? (t - a + 0.06) / 0.06 : 1 - ae.ease(t, a + 0.04, a + 0.3));
const CLOUDS = [
  [[-150, 0], [-110, -60], [-30, -90], [50, -70], [120, -80], [170, -20], [120, 30], [-120, 30]],
  [[-130, 0], [-80, -60], [10, -80], [100, -50], [150, 0], [90, 30], [-90, 30]],
  [[-120, 0], [-60, -50], [30, -70], [110, -30], [130, 10], [-100, 26]],
] as Pt[][];
const wob3 = (i: number) => {
  const pts = CLOUDS[i];
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let k = 1; k <= pts.length; k++) {
    const a = pts[k - 1], b = pts[k % pts.length];
    d += ` Q ${(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.35} ${(a[1] + b[1]) / 2 - Math.abs(b[0] - a[0]) * 0.35} ${b[0]} ${b[1]}`;
  }
  return d + ' Z';
};

/** screen-space labels of the island set */
const IslandLabels: React.FC<{t: number; cam: Cam}> = ({t}) => {
  const village = t >= 9.7 && t < 13.88;
  const row = (k: number, at: number, word: string, icon: React.ReactNode) => (
    <g>
      {t >= at && <g transform={`translate(128 ${180 + k * 116}) scale(${clamp01(ae.spring(t, at, 1.4))})`}>{icon}</g>}
      <Letters text="10" x={196} y={210 + k * 116} size={96} t={t} at={at} color={CU.red} rate={0} anchor="start" seed={1500 + k} halo={10} out={13.7} />
      <Letters text={word} x={310} y={210 + k * 116} size={84} t={t} at={at + 0.12} rate={0.03} anchor="start" seed={1510 + k} halo={10} out={13.7} />
    </g>
  );
  return (
    <>
      {t < 9.9 && (
        <>
          <Letters text="bayangin..." x={300} y={300} size={70} t={t} at={7.86} seed={1520} rot={-4} halo={10} rate={0.04} out={9.6} />
          <Slam t={t} at={Q.kecil0} x={560} y={560} seed={1521} out={9.6} ticks={150}>
            <Letters text="PULAU KECIL" x={0} y={40} size={124} t={t} at={Q.kecil0} rate={0} rot={-3} seed={1522} halo={12} />
          </Slam>
          <Arrow a={[620, 640]} b={[600, 840]} bend={-40} t={t} at={Q.kecil0 + 0.2} seed={1523} w={10} out={9.6} />
        </>
      )}
      {village && (
        <>
          {row(0, Q.sepuluh0, 'KAPIBARA', <g transform="translate(8 64)"><Critter look={CROWD[1]} t={t} x={0} y={0} s={0.17} seed={9} shadow={false} /></g>)}
          {row(1, Q.sepuluh1, 'KELAPA', <Coconut r={36} seed={2} />)}
          {row(2, Q.sepuluh2, 'KOIN', <Coin r={36} seed={3} />)}
        </>
      )}
      {t >= Q.adil && t < 16.86 && (
        <Slam t={t} at={Q.adil} x={760} y={1370} seed={1530} ticks={190}>
          <g transform="rotate(-8)">
            <StampBox w={380} h={170} color={CU.green}>
              <Letters text="ADIL." x={0} y={44} size={124} t={t} at={Q.adil} color={CU.green} rate={0} seed={1531} />
            </StampBox>
          </g>
        </Slam>
      )}
      {t >= 17.3 && t < 20.1 && (
        <>
          <Letters text="KEPALA PULAU" x={360} y={300} size={90} t={t} at={Q.kepala} seed={1540} halo={12} rate={0.03} out={19.3} />
          <Arrow a={[330, 340]} b={[330, 520]} bend={-30} t={t} at={Q.kepala + 0.25} seed={1541} w={9} out={19.3} />
          <Slam t={t} at={Q.cetak0} x={560} y={330} seed={1542} ticks={170} out={20.15}>
            <Letters text="MESIN CETAK" x={0} y={46} size={132} t={t} at={Q.cetak0} rate={0} rot={-3} seed={1543} halo={12} />
          </Slam>
        </>
      )}
      {t >= Q.cetak1 && t < 21.3 && (
        <Slam t={t} at={Q.cetak1 + 0.02} x={540} y={300} seed={1544} ticks={200}>
          <Letters text="CETAK KOIN BARU!" x={0} y={44} size={116} t={t} at={Q.cetak1} color={CU.red} rate={0} rot={-4} seed={1545} halo={12} />
        </Slam>
      )}
      {t >= Q.sekarang1 && t < CUT_COCO && (() => {
        const n = t < Q.ada1 ? 10 : Math.min(20, 10 + Math.floor((t - Q.ada1) / ((Q.puluh - Q.ada1) / 10)));
        const pop = pulse(t, Q.puluh, 0.3) * 0.25;
        return (
          <>
            <Letters text="KOIN DI PULAU:" x={540} y={250} size={76} t={t} at={Q.sekarang1} seed={1550} halo={10} rate={0.02} />
            <g transform={`translate(540 420) scale(${1 + pop})`}>
              <text x={0} y={60} textAnchor="middle" style={{fontFamily: HAND, fontWeight: 700, fontSize: 200}} fill={n >= 20 ? CU.red : CU.ink} stroke="#FFFFFF" strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">{n}</text>
            </g>
            {t > Q.puluh && <Letters text="(tadinya 10)" x={820} y={500} size={50} t={t} at={Q.puluh + 0.2} seed={1551} halo={8} rate={0.02} rot={-4} />}
          </>
        );
      })()}
      {t >= CUT_COCO && t < 25.85 && (
        <>
          <Letters text="KELAPANYA?" x={540} y={260} size={110} t={t} at={CUT_COCO + 0.02} seed={1560} halo={12} rate={0.03} />
          <Letters text="TETAP" x={360} y={420} size={110} t={t} at={Q.tetap0} seed={1561} halo={12} rate={0.04} />
          <Slam t={t} at={Q.sepuluh3} x={700} y={420} seed={1562} ticks={130}>
            <Letters text="10." x={0} y={46} size={170} t={t} at={Q.sepuluh3} color={CU.green} rate={0} rot={-5} seed={1563} halo={12} />
          </Slam>
        </>
      )}
      {t >= 26.0 && t < CUT_SELLER && (
        <>
          <Letters text="MERASA KAYA" x={540} y={300} size={120} t={t} at={Q.merasa} seed={1570} halo={12} rate={0.03} first={1.1} out={Q.rebutan + 0.2} />
          <Sparkle x={150} y={240} r={28} t={t} at={Q.kaya} seed={4} />
          <Sparkle x={940} y={330} r={34} t={t} at={Q.kaya + 0.15} seed={5} />
          <Sparkle x={860} y={200} r={18} t={t} at={Q.kaya + 0.3} seed={6} />
          <Slam t={t} at={Q.rebutan + 0.05} x={540} y={330} seed={1571} ticks={170}>
            <Letters text="REBUTAN!" x={0} y={46} size={150} t={t} at={Q.rebutan + 0.05} color={CU.red} rate={0} rot={-4} seed={1572} halo={12} />
          </Slam>
        </>
      )}
      {t >= CUT_SELLER && t < Q.satu2 + 0.3 && (
        <>
          <Letters text="hmm..." x={800} y={560} size={80} t={t} at={Q.mikir} seed={1581} halo={10} rate={0.05} rot={-4} out={Q.kenapa - 0.1} />
          <g transform="translate(770 520)">
            <ThinkBubble w={480} h={300} q={ae.spring(t, Q.kenapa - 0.05, 1.3) * (1 - ae.in(t, Q.satu2 - 0.05, Q.satu2 + 0.2))} tail={[-150, 230]} seed={3}>
              <Letters text="kenapa nggak" x={0} y={-12} size={62} t={t} at={Q.kenapa} seed={1582} rate={0.03} />
              <Letters text="dinaikin aja?" x={0} y={70} size={62} t={t} at={Q.dinaikin} seed={1583} rate={0.03} color={CU.red} />
            </ThinkBubble>
          </g>
        </>
      )}
      {t >= Q.satu2 && (
        <Letters text="SEKARANG:" x={540} y={260} size={100} t={t} at={Q.sekarang2} seed={1590} halo={12} rate={0.03} />
      )}
    </>
  );
};

// ===================================================================== SET 3 — "Selamat" + marker diagram (vertical canvas)
const CAM_PARTY: CamKey[] = [
  {at: 34.6, c: {x: 540, y: 1012, s: 1.0}}, {at: 38.2, c: {x: 540, y: 1000, s: 1.06}},
  {at: 39.12, c: {x: 545, y: 2790, s: 1.1}}, {at: 41.6, c: {x: 545, y: 2800, s: 1.13}},
  {at: 42.15, c: {x: 545, y: 2880, s: 1.16}}, {at: 43.7, c: {x: 545, y: 2895, s: 1.19}},
];
const PartySet: React.FC<{t: number}> = ({t}) => {
  const cam = track(t, CAM_PARTY);
  const raise = ae.antic(t, Q.selamat - 0.3, Q.selamat + 0.02);
  const kick = pulse(t, Q.selamat, 0.16);
  const kPose: CuanPose = {
    handR: mixP([128, -170], [176, -332], raise), bendR: -1, handL: [-116, -150], eyes: 'half', gaze: keyed(t, [[35, [0, 0]], [Q.inflasi0, [0.2, -1]], [Q.inflasi0 + 0.6, [0, 0]]], 0.2),
    holdR: <g transform={`rotate(${kick * -12})`}><Popper /></g>, head: kick * -4 + 3 * ae.back(t, Q.inflasi0, Q.inflasi0 + 0.3), squash: [1 + kick * 0.03, 1 - kick * 0.03],
  };
  const KS2 = 1.25;
  const tip: Pt = [560 + (176 + 70) * KS2, 1500 + (-332 - 100) * KS2];
  const n1 = Math.round(5 + 11 * ae.ease(t, Q.makin, Q.banyak + 0.3));
  return (
    <Page>
      <g transform={camView(cam, t)}>
        <path d={wLine([-300, 1500], [1400, 1504], 1601, 3, 8)} stroke={CU.ink} strokeWidth={7} fill="none" />
        {/* party dressing: always in frame, so the glide in never shows an empty half */}
        <Bunting a={[-60, 110]} b={[1140, 150]} t={t} n={12} sag={70} seed={2} />
        <Bunting a={[-60, 760]} b={[300, 700]} t={t} n={4} sag={40} seed={5} />
        <Bunting a={[800, 720]} b={[1140, 780]} t={t} n={4} sag={40} seed={7} />
        <g transform="translate(150 1500)"><Balloon t={t} color={CU.red} len={560} seed={1} r={78} /></g>
        <g transform="translate(240 1500)"><Balloon t={t} color={CU.gold} len={430} seed={4} r={66} /></g>
        <g transform="translate(960 1500)"><Balloon t={t} color="#3E8ED0" len={600} seed={6} r={76} /></g>
        <g transform="translate(1000 1500)"><Balloon t={t} color={CU.green} len={470} seed={8} r={60} /></g>
        <path d={wEll(560, 1496, 260, 20, 1606, 0.02)} fill={CU.shadow} />
        <Critter look={PARTY_KAPI} t={t} x={560} y={1500} s={KS2} seed={3} pose={kPose} />
        <g transform={`translate(${tip[0]} ${tip[1]})`}><Confetti t={t} at={Q.selamat} n={38} seed={2} dir={-Math.PI * 0.62} spread={1.5} power={1700} /></g>
        <g transform="translate(540 290)">
          <Ribbon w={660} h={150} q={(t - Q.selamat + 0.3) / 0.55}>
            <Letters text="SELAMAT!" x={0} y={40} size={110} t={t} at={Q.selamat - 0.05} color="#FFFFFF" seed={1602} rate={0.03} />
          </Ribbon>
        </g>
        <Slam t={t} at={Q.inflasi0} x={540} y={470} seed={1603} ticks={230}>
          <Letters text="INFLASI*" x={0} y={60} size={190} t={t} at={Q.inflasi0} color={CU.red} rate={0} rot={-3} seed={1604} halo={14} />
        </Slam>
        <Letters text="*salah satu penyebab" x={290} y={615} size={54} t={t} at={Q.salah} seed={1605} halo={10} rate={0.035} rot={-2} />
        {/* the marker diagram below */}
        <Letters text="UANG" x={230} y={2370} size={110} t={t} at={38.3} seed={1610} halo={10} rate={0.04} />
        <g transform={`translate(560 2470)`}><CoinStack x={0} y={0} n={t >= 38.4 ? n1 : 0} w={150} h={18} seed={1611} /></g>
        {t > Q.uangnya1 && <g transform="translate(470 2470)"><CoinStack x={0} y={0} n={Math.round(n1 * 0.6)} w={120} h={18} seed={1612} /></g>}
        {t > Q.uangnya1 && <g transform="translate(650 2470)"><CoinStack x={0} y={0} n={Math.round(n1 * 0.8)} w={120} h={18} seed={1613} /></g>}
        <Mark t={t} at={38.6} x={875} y={2350} text="?" size={140} rot={-8} out={Q.banyak - 0.15} />
        <MarkerLine d="M 870 2470 L 870 2200" q={ae.out(t, Q.banyak, Q.banyak + 0.3)} color={CU.green} w={22} />
        {t > Q.banyak + 0.25 && <MarkerLine d="M 820 2250 L 870 2190 L 920 2250" q={ae.out(t, Q.banyak + 0.25, Q.banyak + 0.4)} color={CU.green} w={22} />}
        <Letters text="BARANG" x={230} y={2800} size={100} t={t} at={38.45} seed={1620} halo={10} rate={0.04} />
        <Mark t={t} at={38.7} x={875} y={2790} text="?" size={140} rot={8} out={Q.segitu - 0.15} />
        {[0, 1, 2].map((k) => t >= Q.barangnya + k * 0.08 && (
          <g key={k} transform={`translate(${470 + k * 100} ${2810}) scale(${clamp01(ae.spring(t, Q.barangnya + k * 0.08, 1.4))})`}>
            {k === 1 ? <Gorengan kind="bakwan" s={0.8} seed={5} /> : <Coconut r={46} seed={k + 2} face blink={pulse(t, 41.2 + k * 0.3, 0.1)} />}
          </g>
        ))}
        <MarkerLine d="M 820 2770 L 930 2770" q={ae.out(t, Q.segitu, Q.segitu + 0.2)} color={CU.ink} w={18} />
        <MarkerLine d="M 820 2830 L 930 2830" q={ae.out(t, Q.segitu + 0.12, Q.segitu + 0.32)} color={CU.ink} w={18} />
        <Letters text="segitu-segitu aja" x={700} y={2950} size={52} t={t} at={Q.segitu + 0.3} seed={1621} halo={8} rate={0.02} rot={-2} />
        <path d={wLine([90, 3010], [990, 3000], 1622, 3, 6)} stroke={CU.ink} strokeWidth={12} strokeLinecap="round" fill="none" {...drawOn(ae.out(t, Q.harganya - 0.2, Q.harganya + 0.2))} />
        <Letters text="HARGA" x={230} y={3240} size={110} t={t} at={38.6} seed={1630} halo={10} rate={0.04} />
        <Mark t={t} at={38.8} x={875} y={3180} text="?" size={140} rot={-6} out={Q.naik0 - 0.15} />
        <Mark t={t} at={38.9} x={540} y={3200} text="?" size={110} rot={4} out={Q.harganya + 0.05} />
        {t > Q.harganya && (
          <g transform={`translate(460 3200) rotate(${wiggle(t, 0.4, 3, 2) - 6}) scale(${clamp01(ae.spring(t, Q.harganya + 0.1, 1.3)) * (1 + 0.35 * ae.back(t, Q.naik0, Q.naik0 + 0.35))})`}>
            <PriceTag text="Rp" w={200} h={110} seed={3} />
          </g>
        )}
        <MarkerLine d="M 870 3300 L 870 3040" q={ae.out(t, Q.naik0, Q.naik0 + 0.3)} color={CU.red} w={22} />
        {t > Q.naik0 + 0.25 && <MarkerLine d="M 820 3090 L 870 3030 L 920 3090" q={ae.out(t, Q.naik0 + 0.25, Q.naik0 + 0.4)} color={CU.red} w={22} />}
      </g>
    </Page>
  );
};

// ===================================================================== SET 4 — 1966 (serious beat)
const CAM_SER: CamKey[] = [
  {at: 42.9, c: {x: 540, y: 965, s: 1.0}}, {at: 48.22, c: {x: 548, y: 950, s: 1.05}},
  {at: 49.3, c: {x: 700, y: -1380, s: 0.95}}, {at: 50.5, c: {x: 706, y: -1405, s: 0.98}},
  {at: 51.5, c: {x: 540, y: 960, s: 1.0}}, {at: 54.9, c: {x: 549, y: 948, s: 1.07}},
];
const BASE_D = 'M 500 1360 C 560 1355 620 1350 680 1330 C 700 1322 714 1310 724 1296';
const SHOOT_D = 'M 724 1296 C 760 1150 790 600 820 -200 C 840 -800 860 -1350 880 -1930';
/** the tall inflation chart: y-axis rides far above the frame, a gridline every 100 % up to 600 % */
const AX_X = 470, AX_Y = 1400, AX_STEP = 540;
const TICKS = [1, 2, 3, 4, 5, 6].map((k) => ({k, y: AX_Y - k * AX_STEP}));
const SeriousSet: React.FC<{t: number}> = ({t}) => {
  const cam = track(t, CAM_SER);
  const up = ae.ease(t, Q.tembus, Q.tembus + 0.3) * (1 - ae.ease(t, 51.0, 51.4));
  const tagQ = [Q.berkali, Q.berkali + 0.3, Q.lipat].filter((a) => t > a).length;
  const tagS = keyedN(t, [[0, 1], [Q.berkali, 1.3], [Q.berkali + 0.3, 1.6], [Q.lipat, 1.95]], 0.25, ae.back);
  const kPose: CuanPose = {
    handR: [150, -262], bendR: -1, handL: [-116, -150],
    gaze: keyed(t, [[43, [0.6, 0]], [Q.ngalamin, [0, 0]], [Q.y1966, [1, -0.6]], [Q.tembus, [0.4, -1]], [51.3, [1, 0.4]], [Q.setahun, [1, -0.6]]], 0.2),
    head: -10 * up, eyes: t > Q.parahnya ? 'half' : undefined,
    holdR: t > Q.harga0 - 0.2 ? <g transform="translate(14 -36) rotate(-12)"><Gorengan kind="bakwan" s={0.72} seed={2} /></g> : undefined,
  };
  const KX = 250, KS = 0.9;
  const hand = hold([150, -262], KS, KX, 1500);
  const chartQ = ae.ease(t, 51.4, 51.85);
  const shootQ = ae.in(t, Q.tembus - 0.02, Q.tembus + 0.25) * 0.35 + 0.65 * ae.out(t, Q.tembus + 0.23, Q.tembus + 0.9);
  return (
    <Page>
      <g transform={camView(cam, t)}>
        <path d={wLine([-300, 1500], [1400, 1504], 1701, 3, 8)} stroke={CU.ink} strokeWidth={7} fill="none" />
        {/* clouds the line passes */}
        {[[470, 260, 0.9], [1000, -780, 1.0], [430, -1250, 0.8]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x + wiggle(t, 0.06, 20, i)} ${y}) scale(${s})`}><path d={wob3(i)} fill="#FFFFFF" stroke={CU.ink} strokeWidth={LW + 1} strokeLinejoin="round" /></g>
        ))}
        <g transform="translate(70 1500)"><Flag t={t} h={640} w={200} /></g>
        <Critter look={CAST.buyer} t={t} x={KX} y={1500} s={KS} seed={3} pose={kPose} />
        {t > Q.harga0 && (
          <g>
            <path d={`M ${hand[0] + 20} ${hand[1] - 20} Q ${hand[0] + 50} ${hand[1] + 40} ${hand[0] + 70} ${hand[1] + 70}`} stroke={CU.ink} strokeWidth={5} fill="none" />
            <g transform={`translate(${hand[0] + 78} ${hand[1] + 76}) rotate(${12 + wiggle(t, 0.5, 4, 3)}) scale(${tagS * clamp01(ae.spring(t, Q.harga0, 1.4))})`}>
              <PriceTag text="HARGA" w={210} h={96} seed={5} />
            </g>
          </g>
        )}
        {/* the 1966 page */}
        {t > Q.y1966 - 0.05 && (
          <Slam t={t} at={Q.y1966 - 0.05} x={800} y={640} seed={1702} ticks={190}>
            <g transform="rotate(4)"><Calendar w={290} h={320} head="TAHUN" big="1966" seed={3} /></g>
          </Slam>
        )}
        {t > Q.setahun && <path d={wEll(800, 650, 210, 230, 1703, 0.06)} fill="none" stroke={CU.red} strokeWidth={11} strokeLinecap="round" {...drawOn(ae.out(t, Q.setahun, Q.setahun + 0.4))} />}
        {t > Q.setahun + 0.2 && <Letters text="cuma setahun!" x={800} y={950} size={58} t={t} at={Q.setahun + 0.2} color={CU.red} seed={1704} halo={8} rate={0.02} rot={-3} />}
        {/* chart */}
        {/* chart folds flat once the price tag takes over the stage */}
        {chartQ < 1 && (
          <g transform={`translate(0 1400) scale(${1 - chartQ * 0.3} ${1 - chartQ}) translate(0 -1400)`} opacity={1 - ae.in(chartQ, 0.6, 1)}>
          {TICKS.map(({k, y}) => {
            const q = ae.out(t, 43.35 + k * 0.07, 43.85 + k * 0.07);
            return q > 0.01 && (
              <g key={k}>
                <path d={`M ${AX_X + 14} ${y} L 1010 ${y}`} stroke={CU.greyLine} strokeWidth={5} {...drawOn(q)} />
                <path d={`M ${AX_X - 18} ${y} L ${AX_X + 14} ${y}`} stroke={CU.ink} strokeWidth={8} strokeLinecap="round" />
                <text x={1004} y={y - 14} textAnchor="end" opacity={q} style={{fontFamily: HAND, fontWeight: 700, fontSize: 48}} fill={k === 6 ? CU.red : CU.ink} stroke="#FFFFFF" strokeWidth={10} paintOrder="stroke">{`${k}00%`}</text>
              </g>
            );
          })}
          <path d={wLine([AX_X, AX_Y + 10], [AX_X, AX_Y - 6.6 * AX_STEP], 1711, 2, 10)} fill="none" stroke={CU.ink} strokeWidth={9} strokeLinecap="round" {...drawOn(ae.out(t, 43.1, 43.9))} />
          <path d={wLine([AX_X - 10, AX_Y], [1010, AX_Y], 1712, 2)} fill="none" stroke={CU.ink} strokeWidth={9} strokeLinecap="round" {...drawOn(ae.out(t, 43.3, 43.95))} />
          {t > 43.95 && <path d={`M 982 ${AX_Y - 22} L 1010 ${AX_Y} L 982 ${AX_Y + 22}`} fill="none" stroke={CU.ink} strokeWidth={9} strokeLinecap="round" />}
          <Letters text="INFLASI / TAHUN" x={760} y={1470} size={50} t={t} at={Q.inflasi1} seed={1705} halo={8} rate={0.025} />
          <MarkerLine d={BASE_D} q={ae.ease(t, Q.inflasi1 + 0.2, Q.tembus)} color={CU.red} w={20} />
          <MarkerLine d={SHOOT_D} q={t > Q.tembus - 0.02 ? shootQ : 0} color={CU.red} w={20} />
          {t > Q.tembus && t < Q.tembus + 0.6 && [0, 1, 2].map((k) => (
            <path key={k} d={wLine([700 + k * 46, 1250 - k * 30], [760 + k * 46, 900 - k * 30], 1706 + k, 3, 3)} stroke={CU.ink} strokeWidth={8} strokeLinecap="round" fill="none"
              {...drawSeg(clamp01((t - Q.tembus - 0.12 - k * 0.04) / 0.3), clamp01((t - Q.tembus - k * 0.04) / 0.16))} />
          ))}
          {shootQ > 0.98 && <MarkerLine d="M 830 -1870 L 880 -1940 L 920 -1860" q={1} color={CU.red} w={20} />}
          </g>
        )}
        <Slam t={t} at={Q.p600} x={640} y={-1560} seed={1708} ticks={230}>
          <Letters text="600%+" x={0} y={70} size={230} t={t} at={Q.p600} color={CU.red} rate={0} rot={-5} seed={1709} halo={14} />
        </Slam>
        <Letters text="lebih dari" x={600} y={-1790} size={70} t={t} at={Q.lebih + 0.4} seed={1710} halo={10} rate={0.03} rot={-4} />
        {/* ×2 stamps */}
        {[Q.berkali, Q.berkali + 0.3, Q.lipat].map((a, k) => (
          <Slam key={k} t={t} at={a} x={[700, 900, 820][k]} y={[1060, 1150, 1330][k]} seed={1720 + k} ticks={90}>
            <Letters text="×2" x={0} y={40} size={120} t={t} at={a} color={CU.red} rate={0} rot={[-8, 6, -4][k]} seed={1725 + k} halo={10} />
          </Slam>
        ))}
        {void tagQ}
      </g>
      {/* pinned while the camera rides the line up: the 1966 page and Kapi looking up */}
      {(() => {
        const pin = ae.out(t, 48.72, 49.15) * (1 - ae.in(t, 50.3, 50.65));
        const pinC = ae.out(t, 48.95, 49.4) * (1 - ae.in(t, 50.3, 50.65));
        if (pin <= 0.001 && pinC <= 0.001) return null;
        return (
          <>
            <g transform={`translate(${900 + (1 - pinC) * 300} 250) rotate(${6 - (1 - pinC) * 20}) scale(0.62)`}><Calendar w={290} h={320} head="TAHUN" big="1966" seed={3} /></g>
            <Critter look={CAST.buyer} t={t} x={900} y={1800 + (1 - pin) * 700} s={1.05} dir={-1} seed={3} shadow={false}
              pose={{gaze: [0.5, -1], head: -12, eyes: 'half', handR: [150, -262], bendR: -1, holdR: <g transform="translate(14 -36) rotate(-12)"><Gorengan kind="bakwan" s={0.72} seed={2} /></g>}} />
          </>
        );
      })()}
      {/* screen labels */}
      {t < 48.6 && (
        <>
          <rect x={30} y={160} width={690} height={250} fill="#FFFFFF" opacity={1 - ae.in(t, 48.4, 48.6)} />
          <Letters text="INDONESIA" x={330} y={260} size={110} t={t} at={Q.indonesia} seed={1730} halo={12} rate={0.03} first={1.1} out={48.4} />
          <Letters text="VERSI PARAHNYA" x={380} y={380} size={84} t={t} at={Q.parahnya} seed={1731} color={CU.red} halo={10} rate={0.03} out={48.4} />
        </>
      )}
    </Page>
  );
};

// ===================================================================== SET 5 — bank sentral walks inflation on a leash
const CAM_BANK: CamKey[] = [
  {at: 54.1, c: {x: 540, y: 965, s: 1.0}}, {at: 57.0, c: {x: 546, y: 955, s: 1.05}},
  {at: 57.7, c: {x: 500, y: 1000, s: 1.1}}, {at: 59.55, c: {x: 505, y: 990, s: 1.12}},
  {at: 60.05, c: {x: 545, y: 930, s: 1.0}}, {at: 61.4, c: {x: 549, y: 926, s: 1.03}},
];
const BankSet: React.FC<{t: number}> = ({t}) => {
  const cam = track(t, CAM_BANK);
  const p = 0.15 + 0.85 * clamp01((t - 54.6) / 5.0);
  const lineAt = (k: number): Pt => [110 + 520 * k, 1340 - 150 * k - Math.sin(k * 9) * 6 * k];
  const pts = Array.from({length: 24}, (_, i) => lineAt((i / 23) * p));
  const d = 'M ' + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ');
  const tip = lineAt(p);
  const hand = hold([160, -232], 1, 880, 1500, -1);
  const tug = Math.sin(t * 2 * Math.PI * 0.7) * 6;
  const bPose: CuanPose = {
    handR: [160, -232 + tug * 0.3], bendR: -1, handL: [-110, -150],
    gaze: keyed(t, [[54, [1, 0.6]], [Q.bank, [0, 0]], [Q.jagain, [1, 0.6]], [Q.bukan, [0.6, -1]], [Q.meledak + 0.3, [0, 0]]], 0.2),
    head: 3 * ae.ease(t, Q.meledak + 0.2, Q.meledak + 0.5), mouth: 'datar',
  };
  const defused = ae.ease(t, Q.meledak + 0.15, Q.meledak + 0.45);
  return (
    <Page>
      <g transform={camView(cam, t)}>
        <path d={wLine([-300, 1500], [1400, 1504], 1801, 3, 8)} stroke={CU.ink} strokeWidth={7} fill="none" />
        <Axes o={[90, 1380]} w={640} h={560} q={ae.out(t, 54.4, 55.1)} seed={9} />
        {[1, 2, 3, 4, 5].map((k) => t > Q.tiap + k * 0.1 && (
          <g key={k} transform={`translate(${90 + k * 110} 1380) scale(${clamp01(ae.spring(t, Q.tiap + k * 0.1, 1.5))})`}>
            <path d="M 0 -14 L 0 22" stroke={CU.ink} strokeWidth={8} strokeLinecap="round" />
            <text x={0} y={70} textAnchor="middle" style={{fontFamily: HAND, fontWeight: 700, fontSize: 40}} fill={CU.ink}>{`th${k}`}</text>
          </g>
        ))}
        <MarkerLine d={d} q={1} color={CU.green} w={18} />
        {/* the leash */}
        <path d={`M ${tip[0] + 10} ${tip[1]} Q ${(tip[0] + hand[0]) / 2} ${Math.max(tip[1], hand[1]) + 70 - tug} ${hand[0]} ${hand[1]}`} fill="none" stroke={CU.ink} strokeWidth={7} strokeLinecap="round" />
        <path d={wEll(tip[0] + 4, tip[1], 16, 16, 1802)} fill="none" stroke={CU.red} strokeWidth={9} />
        <Letters text="INFLASI" x={tip[0] - 10} y={tip[1] - 54} size={56} t={t} at={Q.inflasi2} seed={1803} halo={8} rate={0.03} />
        <Critter look={CAST.banker} t={t} x={880} y={1500} dir={-1} seed={13} pose={bPose} />
        {/* bomb */}
        {t > Q.bukan && (
          <g transform={`translate(330 620) scale(${clamp01(ae.spring(t, Q.bukan, 1.3))}) rotate(${wiggle(t, 0.6, 3, 5)})`}><Bomb t={t} r={96} defused={defused} /></g>
        )}
        <Slam t={t} at={Q.meledak} x={330} y={610} seed={1804} ticks={170}>
          <path d="M -130 -130 L 130 130 M 130 -130 L -130 130" stroke={CU.ink} strokeWidth={46} strokeLinecap="round" />
          <path d="M -130 -130 L 130 130 M 130 -130 L -130 130" stroke={CU.red} strokeWidth={28} strokeLinecap="round" />
        </Slam>
      </g>
      <Letters text="BANK SENTRAL" x={540} y={250} size={118} t={t} at={Q.bank} seed={1810} halo={12} rate={0.03} first={1.1} />
      <Arrow a={[800, 290]} b={[840, 470]} bend={-30} t={t} at={Q.bank + 0.45} seed={1811} w={9} out={Q.bukan - 0.1} />
      <Letters text="JAGAIN INFLASI" x={330} y={420} size={74} t={t} at={Q.jagain} seed={1812} halo={10} rate={0.03} out={Q.bukan - 0.15} />
      <Slam t={t} at={Q.kecil1} x={330} y={530} seed={1813} out={Q.bukan - 0.15}>
        <Letters text="TETAP KECIL" x={0} y={34} size={96} t={t} at={Q.kecil1} color={CU.green} rate={0} rot={-3} seed={1814} halo={10} />
      </Slam>
      <Letters text="naik pelan-pelan ✓" x={360} y={640} size={64} t={t} at={Q.pelan} seed={1815} halo={10} rate={0.025} color={CU.greenDark} out={Q.bukan - 0.15} />
      <Letters text="BUKAN" x={760} y={470} size={96} t={t} at={Q.bukan + 0.05} seed={1816} halo={10} rate={0.04} />
      <Slam t={t} at={Q.meledak + 0.05} x={760} y={590} seed={1817} ticks={150}>
        <Letters text="MELEDAK" x={0} y={40} size={118} t={t} at={Q.meledak} color={CU.red} rate={0} rot={-4} seed={1818} halo={12} />
      </Slam>
    </Page>
  );
};

// ===================================================================== episode
const pairX = (t: number, w: [number, number], dir: 1 | -1, A: React.ReactNode, B: React.ReactNode) => {
  const q = wq(t, w);
  return (
    <>
      <Shot ox={-dir * 1080 * q}>{A}</Shot>
      <Shot ox={dir * 1080 * (1 - q)}>{B}</Shot>
    </>
  );
};
const pairY = (t: number, w: [number, number], A: React.ReactNode, B: React.ReactNode) => {
  const q = wq(t, w);
  return (
    <>
      <Shot oy={-1920 * q}>{A}</Shot>
      <Shot oy={1920 * (1 - q)}>{B}</Shot>
    </>
  );
};
const Scene: React.FC<{t: number}> = ({t}) => {
  if (t < WH.w1[0]) return <CartSet t={t} />;
  if (t < WH.w1[1]) return pairX(t, WH.w1, 1, <CartSet t={t} />, <IslandSet t={t} />);
  if (t < WH.w2[0]) return <IslandSet t={t} />;
  if (t < WH.w2[1]) return pairY(t, WH.w2, <IslandSet t={t} />, <PartySet t={t} />);
  if (t < WH.w3[0]) return <PartySet t={t} />;
  if (t < WH.w3[1]) return pairY(t, WH.w3, <PartySet t={t} />, <SeriousSet t={t} />);
  if (t < WH.w4[0]) return <SeriousSet t={t} />;
  if (t < WH.w4[1]) return pairX(t, WH.w4, 1, <SeriousSet t={t} />, <BankSet t={t} />);
  if (t < WH.w5[0]) return <BankSet t={t} />;
  if (t < WH.w5[1]) return pairX(t, WH.w5, -1, <BankSet t={t} />, <CartSet t={t} />);
  return <CartSet t={t} />;
};

export const GorenganEpisode: React.FC = () => {
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  return (
    <AbsoluteFill style={{background: CU.bg, overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/cuan.mp3" words={C.words} music="audio/music/cuan.wav" bed={0.62} duck={0.14} sfx={CUAN_SFX} />}
      <MotionBlur t={t} active={within(t, BLUR)} render={(tt) => <Scene t={tt} />} />
      <Caption t={t} pages={PAGES} />
    </AbsoluteFill>
  );
};

// ===================================================================== SFX (audio/sfx/cuan/<name>.wav)
const s = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/cuan/${name}.wav`, vol});
export const CUAN_SFX: Sfx[] = [
  s(0.0, 'sizzle', 0.28), s(Q.seribu, 'pop', 0.32), s(Q.ribu, 'slam', 0.38), s(CUT_CU, 'sting', 0.3),
  s(Q.sama, 'pop', 0.3), s(Q.uangnya0, 'boing', 0.38), s(Q.uangnya0 + 0.45, 'drip', 0.3), s(WH.w1[0] + 0.1, 'whoosh', 0.36), s(Q.kecil0, 'slam', 0.34),
  s(Q.sepuluh0, 'pop', 0.34), s(Q.sepuluh1 + 0.28, 'thud', 0.34), s(Q.sepuluh2, 'coins', 0.34),
  s(Q.koin1 + 0.04, 'coin', 0.42), s(Q.adil, 'slam', 0.45), s(16.5, 'whoosh', 0.3), s(Q.nemu, 'boing', 0.32), s(Q.mesin, 'whoosh', 0.3),
  s(Q.cetak0, 'slam', 0.4), s(20.36, 'press', 0.52), s(20.5, 'coins', 0.45), s(Q.puluh, 'ding', 0.4), s(CUT_COCO, 'sting', 0.42),
  s(25.55, 'whoosh', 0.22), s(Q.kapibara1, 'coins', 0.3), s(Q.merasa, 'pop', 0.4),
  s(Q.rebutan + 0.1, 'scramble', 0.5), s(Q.kenapa - 0.05, 'pop', 0.34), s(Q.satu2, 'slam', 0.4), s(Q.dua2 + 0.1, 'ding', 0.36),
  s(WH.w2[0] + 0.1, 'whoosh', 0.32), s(Q.selamat, 'pop', 0.45), s(Q.inflasi0, 'slam', 0.45), s(Q.makin, 'coins', 0.32),
  s(Q.segitu, 'thud', 0.3), s(Q.naik0, 'ding', 0.36), s(WH.w3[0] + 0.1, 'whoosh', 0.26), s(Q.indonesia, 'sting', 0.4), s(Q.y1966 - 0.05, 'thud', 0.45),
  s(Q.tembus, 'whoosh', 0.42), s(Q.p600, 'slam', 0.45), s(Q.lipat, 'pop', 0.34),
  s(WH.w4[0] + 0.1, 'whoosh', 0.32), s(Q.bukan, 'sizzle', 0.28), s(Q.meledak, 'slam', 0.4),
  s(WH.w5[0] + 0.1, 'whoosh', 0.32), s(Q.naik2, 'pop', 0.32), s(64.9, 'drip', 0.32), s(65.22, 'gulp', 0.45), s(Q.serakah, 'slam', 0.36),
  s(Q.uangnya2, 'coin', 0.28), s(Q.kebanyakan + 0.1, 'coins', 0.45), s(69.25, 'dong', 0.42),
];

/** camera tracks with the time each set is on screen — for the smoothness QA (no parked frames, no speed jumps) */
export const CUAN_CAMS = {
  cartA: [0, WH.w1[1], CAM_CART_A], island: [WH.w1[0], WH.w2[1], CAM_ISLAND], party: [WH.w2[0], WH.w3[1], CAM_PARTY],
  serious: [WH.w3[0], WH.w4[1], CAM_SER], bank: [WH.w4[0], WH.w5[1], CAM_BANK], cartB: [WH.w5[0], END, CAM_CART_B],
} as const;
