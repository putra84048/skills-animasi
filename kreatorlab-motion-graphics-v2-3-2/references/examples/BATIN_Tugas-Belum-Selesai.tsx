// REFERENCE DEMO (Kreatorlab Motion Graphics v1.19) — read for structure only: one-canvas layout, camera keys, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts, and
// `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// The camera here (PCHIP keys + Gaussian smoothing + float) is the same maths as the kit's `glideCam(keys)`; in a new
// episode use `glideCam` + `<InkCanvas cam>` from styles/batin/kit instead of copying it.
// This episode is PORTRAIT only (its <svg> is 1080×1920 and the camera rests on 540/960). For landscape: draw through
// `<InkCanvas>` (composition-sized), lay the regions out left → right so the camera trucks sideways, give `TitleBand`
// left/width/align (a text column beside the drawing) and leave `Caption` at its frame default — see
// src/styles/batin/demo.tsx and STYLES.md BATIN → Landscape.
// Facts: Bluma Zeigarnik published 1927 (Berlin); the café/waiter story is told as "Konon"; Ghibellini & Meier (2025)
// meta-analysis: no general memory advantage for interrupted tasks, but the urge to resume them is robust; Masicampo &
// Baumeister (2011): a specific plan reduces intrusive thoughts about unfinished goals.
import React from 'react';
import {AbsoluteFill, Easing, getInputProps, interpolate} from 'remotion';
import wordsFile from './words.json';
import {makeCues} from '../../lib/cues';
import {pagesFor, StyleFonts, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {ae, lerp, MotionBlur, within, wiggle} from '../../styles/motion';
import {
  Arrow, BATIN_CAST, Ink, BatinLook, BatinPose, bez, bezD, BigWord, BNK, bodyWorld, Burst, Caption, cl, handWorld, HandLabel, headOf, Person, Plant, Pt,
  QMark, restHand, seg, Sketch, SKIN, Stains, TitleBand, useBatinFonts,
} from '../../styles/batin/kit';
import {
  Balance, BarChart, bedBackParts, bedFrontParts, Blanket, BrainBuddy, BrainPose, Bubble, cafeTableParts, cafeWindowParts, chairParts, Checklist,
  CheckerFloor, HangLamp, Invoice, Lamp, Laptop, NIGHT, NightDoodles, nightstandParts, nightWindowParts, NOTE_YELLOW, OrderIcon, OTAK_CAST, PaperMini,
  padTip, PenArm, rectD, RedX, rot, RubberStamp, SignBoard, SourceLine, StickyPad, TaskCard, TaskKind, WallBlob, WallClock, Weight, Zzz,
} from '../../styles/batin/sets';

// BATIN full episode — "Kenapa Tugas yang Belum Selesai Terus Kepikiran?" (74.76 s VO).
// ONE continuous ink drawing on warm paper; the camera travels across it and every drawing stays where it was drawn:
//   A bedroom at night (a sleeper + thought bubbles of unfinished tasks) → B a 1920s Berlin café (Bluma Zeigarnik watches a
//   waiter whose orders float as linked bubbles, popping once paid) → C her experiment (task cards, some cut mid-way, a
//   recall chart, EFEK ZEIGARNIK) → E 2025 meta-analysis (a wall of papers, a balance: memory light, the urge to resume heavy)
//   → F the brain mascot sending an invoice ("nagih") → G a hand writes a specific plan on a sticky note; the sleeper's
//   bubbles drift into it → back in A: he writes his next step, lamp off, sleeps; in his dream the brain stamps DICATAT.

// ---------- CAST (swap any character here — that's the only line to change) ----------
const CAST = {
  sleeper: BATIN_CAST.bima,
  bluma: BATIN_CAST.bluma,
  waiter: BATIN_CAST.pelayan,
  guests: [BATIN_CAST.herr, BATIN_CAST.frau] as BatinLook[],
  subject: BATIN_CAST.kurt,
  researcher: BATIN_CAST.wulan,
  brain: OTAK_CAST.pink,
  writer: {skin: SKIN.medium, sleeve: BNK.navy},
};

// ---------- words ----------
type RawWord = {word: string; start: number; end: number};
const WORDS = (wordsFile as RawWord[]).map((w, i) => ({...w, i}));
const C = makeCues({method: 'elevenlabs vo30 (spelling fixed)', duration: 74.76, words: WORDS});
export const BATIN_DURATION = C.duration + 1.2;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
const W = (i: number, w: string) => {
  const x = WORDS[i];
  if (!x || norm(x.word) !== w) throw new Error(`batin word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};
const Q = {
  tidur0: W(3, 'tidur'), kepikiran: W(5, 'kepikiran'), tugas0: W(6, 'tugas'), belum0: W(8, 'belum'), kelar: W(9, 'kelar'), bukan0: W(10, 'bukan'),
  udah0: W(12, 'udah'), selesai: W(13, 'selesai'), justru0: W(14, 'justru'), belum1: W(16, 'belum'), konon: W(17, 'konon'), n1920: W(19, '1920-an'),
  kafe: W(22, 'kafe'), seorang: W(25, 'seorang'), berlin: W(24, 'berlin'), psikolog: W(26, 'psikolog'), muda: W(27, 'muda'), bluma: W(29, 'bluma'), zeig0: W(30, 'zeigarnik'),
  memperhatikan: W(31, 'memperhatikan'), pelayan: W(32, 'pelayan'), pelayannya: W(33, 'pelayannya'), hafal: W(34, 'hafal'), semua: W(35, 'semua'),
  pesanan: W(36, 'pesanan'), selama: W(37, 'selama'), belum2: W(38, 'belum'), dibayar0: W(39, 'dibayar'), begitu: W(40, 'begitu'), dibayar1: W(41, 'dibayar'),
  lupa: W(43, 'lupa'), dari: W(44, 'dari'), bikin: W(47, 'bikin'), eksperimen: W(48, 'eksperimen'), orang: W(49, 'orang'), tugas2: W(51, 'tugas-tugas'),
  kecil: W(52, 'kecil'), sebagian: W(53, 'sebagian'), dipotong0: W(55, 'dipotong'), tengah: W(57, 'tengah'), hasilnya: W(59, 'hasilnya'),
  dipotong1: W(62, 'dipotong'), gampang: W(64, 'gampang'), diingat: W(65, 'diingat'), ini: W(66, 'ini'), terkenal: W(68, 'terkenal'), efek0: W(70, 'efek'),
  zeig1: W(71, 'zeigarnik'), tapi: W(72, 'tapi'), tunggu: W(73, 'tunggu'), dulu: W(74, 'dulu'), tahun1: W(75, 'tahun'), n2025: W(76, '2025'),
  peneliti: W(77, 'peneliti'), menggabungkan: W(78, 'menggabungkan'), puluhan: W(79, 'puluhan'), studi: W(80, 'studi'), ternyata: W(81, 'ternyata'),
  efek1: W(82, 'efek'), ingatannya: W(83, 'ingatannya'), nggak1: W(84, 'nggak'), sekuat: W(85, 'sekuat'), diceritain: W(88, 'diceritain'),
  terbukti: W(90, 'terbukti'), kuat: W(91, 'kuat'), dorongan: W(93, 'dorongan'), balik: W(95, 'balik'), nyelesaikan: W(97, 'nyelesaikan'), itu1: W(99, 'itu'),
  jadi0: W(100, 'jadi'), otakmu0: W(101, 'otakmu'), bukan1: W(102, 'bukan'), ngingetin: W(104, 'ngingetin'), otakmu1: W(105, 'otakmu'), lagi1: W(106, 'lagi'),
  nagih: W(107, 'nagih'), kabar: W(108, 'kabar'), nenangin: W(112, 'nenangin'), tagihan: W(113, 'tagihan'), penelitian: W(115, 'penelitian'), n2011: W(117, '2011'),
  cukup: W(119, 'cukup'), tulis0: W(120, 'tulis'), rencana: W(121, 'rencana'), spesifik: W(123, 'spesifik'), kapan: W(124, 'kapan'), gimana: W(126, 'gimana'),
  ngerjainnya: W(129, 'ngerjainnya'), pikiranmu: W(131, 'pikiranmu'), tenang: W(134, 'tenang'), jadi1: W(135, 'jadi'), malam: W(136, 'malam'),
  sebelum: W(138, 'sebelum'), tidur1: W(139, 'tidur'), tulis1: W(140, 'tulis'), langkah: W(142, 'langkah'), berikutnya: W(143, 'berikutnya'), biar: W(144, 'biar'),
  otakmu2: W(145, 'otakmu'), tahu: W(146, 'tahu'), tagihannya: W(147, 'tagihannya'), udah1: W(148, 'udah'), dicatat: W(149, 'dicatat'),
};
const PAGES = pagesFor(C.words, 4, 22);
const END = C.duration; // 74.76

// ---------- region travels (camera moves across the one canvas) ----------
const TR = {
  ab: [Q.konon - 0.6, Q.n1920 + 0.35] as const, // bedroom → café
  bc: [Q.dari, Q.eksperimen + 0.7] as const, // café → experiment
  ce: [Q.tunggu + 0.25, Q.n2025 + 0.45] as const, // experiment → 2025 meta-analysis
  ef: [Q.itu1 - 0.45, Q.otakmu0 + 0.9] as const, // scale → brain
  fg: [Q.nagih + 0.75, Q.kabar + 1.55] as const, // brain → sticky note
  ga: [Q.jadi1 - 0.3, Q.malam + 0.9] as const, // wide → bedroom
};
const BLUR: Array<[number, number]> = [
  ...Object.values(TR).map(([a, b]) => [a + 0.08, b - 0.08] as [number, number]),
  [Q.ngingetin + 0.5, Q.ngingetin + 1.3], // the INGAT! note is tossed
  [Q.nagih - 0.15, Q.nagih + 0.22], // the invoice snaps up
  [Q.kuat - 0.22, Q.kuat + 0.12], // the weight drops on the scale
  [Q.dicatat - 0.18, Q.dicatat + 0.06], // the stamp slams
];

// ---------- world layout ----------
const A = {cx: 560, cy: 1000}; // bedroom
const BED = {x: 630, floor: 1510, w: 680, top: 210};
const MAT_TOP = BED.floor - BED.top; // 1300
const SL = {x: 610, y: 1250, s: 0.72, seed: 3}; // sleeper hip pivot
const HIP = 350 * SL.s;
const NB_X = 742; // notebook resting on the blanket
const BUB = {
  laptop: {x: 560, y: 700, r: 190},
  list: {x: 880, y: 880, r: 118},
  done: {x: 1004, y: 1104, r: 52},
};
const NOTE = {x: 1560, y: 960, size: 500}; // the plan (region G)
const CAFE_FLOOR = 3520;
const WAITER = {x: 610, y: CAFE_FLOOR, s: 0.86, seed: 21};
const BLUMA_C = {x: 175, y: CAFE_FLOOR + 80, s: 0.8, seed: 31}; // seated (lowered, clipped at the table top)
const TABLE_TOP = CAFE_FLOOR - 250;
const GUESTS = [{x: 905, y: CAFE_FLOOR + 80, s: 0.8, seed: 41}, {x: 1085, y: CAFE_FLOOR + 80, s: 0.8, seed: 47}];
const LAB_FLOOR = 5060;
const DESK_TOP = 4800;
const KURT = {x: 700, y: LAB_FLOOR + 70, s: 0.85, seed: 51};
const BLUMA_L = {x: 190, y: LAB_FLOOR, s: 0.86, seed: 33};
const CARDS: Array<{kind: TaskKind; x: number; y: number; cut: boolean}> = [
  {kind: 'puzzle', x: 330, y: 4040, cut: false}, {kind: 'beads', x: 560, y: 4040, cut: true}, {kind: 'drawing', x: 790, y: 4040, cut: false},
  {kind: 'tower', x: 330, y: 4252, cut: true}, {kind: 'maze', x: 560, y: 4252, cut: true}, {kind: 'sum', x: 790, y: 4252, cut: false},
];
const CHART = {x: 270, y: 5640};
const WORD_Y = 5880;
const E = {cx: 2040, floor: 4980};
const WULAN = {x: 1690, y: E.floor, s: 0.9, seed: 61};
const SCALE = {x: 2040, y: 5770};
const BRAIN = {x: 2040, y: 3460, s: 1.7, seed: 71};

// ---------- camera: ONE continuous take ----------
// Key poses (time, x, y, scale) interpolated per axis with a monotone cubic (PCHIP / Fritsch–Carlson): position and speed
// are continuous, nothing overshoots, travels glide in and out along the arrows. A slow float on top keeps it alive.
type Cam = {x: number; y: number; s: number};
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const io = (t: number, a0: number, b0: number) => interpolate(t, [a0, b0], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: IO});
// arrows between regions — the camera flies along them
const L_AB: [Pt, Pt, Pt, Pt] = [[930, 1650], [1110, 1830], [1000, 2060], [760, 2120]];
const L_BC: [Pt, Pt, Pt, Pt] = [[160, 3690], [40, 3760], [90, 3830], [250, 3812]];
const L_CE: [Pt, Pt, Pt, Pt] = [[1060, 5790], [1380, 5830], [1330, 4360], [1580, 4080]];
const L_EF: [Pt, Pt, Pt, Pt] = [[2470, 5020], [2640, 4560], [2560, 3820], [2330, 3560]];
const L_FG: [Pt, Pt, Pt, Pt] = [[2120, 2820], [2260, 2280], [2080, 1520], [1850, 1300]];
const mid = (tr: readonly [number, number], k = 0.5) => lerp(tr[0], tr[1], k);
const KEYS: Array<[number, number, number, number]> = [
  [-0.1, 560, 1012, 1.05], [2.0, 562, 1000, 1.0], [4.6, 590, 975, 1.02], [Q.justru0 + 0.3, 610, 948, 1.05], [TR.ab[0], 622, 936, 1.06],
  [mid(TR.ab), 621, 1943, 0.86], [TR.ab[1], 620, 2950, 0.95],
  [Q.kafe + 0.4, 600, 2990, 0.97], [Q.muda + 0.2, 345, 3062, 1.13], [Q.zeig0 + 0.4, 330, 3052, 1.15], [Q.pelayan + 0.3, 620, 3000, 1.02],
  [Q.pesanan + 0.4, 615, 2964, 1.06], [Q.dibayar1, 605, 2972, 1.07], [TR.bc[0], 600, 3010, 1.04],
  [mid(TR.bc), 630, 3805, 0.88], [TR.bc[1], 560, 4600, 1.0],
  [Q.sebagian, 560, 4570, 1.02], [Q.tengah + 0.3, 560, 4630, 1.03], [Q.dipotong1, 560, 5270, 1.0], [Q.diingat + 0.3, 560, 5390, 1.01],
  [Q.zeig1 + 0.2, 560, 5560, 1.04], [TR.ce[0], 600, 5585, 1.05],
  [mid(TR.ce), 1300, 5120, 0.8], [TR.ce[1], 2020, 4700, 1.0],
  [Q.studi + 0.2, 2050, 4690, 1.02], [Q.ingatannya + 0.3, 2040, 5190, 1.0], [Q.diceritain + 0.5, 2050, 5180, 1.02], [TR.ef[0], 2062, 5150, 1.05],
  [mid(TR.ef), 2051, 4080, 0.86], [TR.ef[1], 2040, 3010, 1.0],
  [Q.lagi1 + 0.4, 2040, 3022, 1.05], [Q.nagih + 0.4, 2040, 3040, 1.1], [TR.fg[0], 2030, 3030, 1.1],
  [mid(TR.fg), 1800, 2020, 0.86], [TR.fg[1], 1530, 1010, 1.0],
  [Q.n2011 + 0.3, 1525, 992, 1.03], [Q.kapan, 1520, 990, 1.06], [Q.ngerjainnya + 0.5, 1510, 1000, 1.08],
  [Q.tenang + 0.1, 1100, 1130, 0.74], [TR.ga[0], 1075, 1120, 0.76], [TR.ga[1], 590, 1000, 1.0],
  [Q.tulis1 + 0.4, 600, 982, 1.03], [Q.biar, 594, 992, 1.03], [Q.dicatat - 0.2, 572, 972, 1.07], [BATIN_DURATION + 0.1, 540, 958, 0.93],
];
const pchip = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const h = xs.slice(1).map((x, i) => x - xs[i]);
  const dl = ys.slice(1).map((y, i) => (y - ys[i]) / h[i]);
  const m = new Array(n).fill(0);
  m[0] = dl[0]; m[n - 1] = dl[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (dl[i - 1] * dl[i] <= 0) m[i] = 0;
    else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / dl[i - 1] + w2 / dl[i]); }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const u = (x - xs[i]) / h[i], u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h[i] * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h[i] * m[i + 1];
  };
};
const KT = KEYS.map((k) => k[0]);
const CX = pchip(KT, KEYS.map((k) => k[1])), CY = pchip(KT, KEYS.map((k) => k[2])), CS = pchip(KT, KEYS.map((k) => Math.log(k[3])));
// temporal Gaussian smoothing of the key path → acceleration is continuous too (no departure snap), then the float
const SM = Array.from({length: 17}, (_, k) => {
  const o = (k - 8) * 0.055;
  return {o, w: Math.exp(-(o * o) / (2 * 0.2 * 0.2))};
});
const SMW = SM.reduce((acc, k) => acc + k.w, 0);
export const camera = (t: number): Cam => {
  let x = 0, y = 0, ls = 0;
  for (const {o, w} of SM) { x += CX(t + o) * w; y += CY(t + o) * w; ls += CS(t + o) * w; }
  x /= SMW; y /= SMW; ls /= SMW;
  return {
    // circular float: its own speed is constant, so it can never cancel the slow key drift to a standstill
    x: x + 52 * Math.cos((2 * Math.PI * t) / 10.5),
    y: y + 40 * Math.sin((2 * Math.PI * t) / 10.5),
    s: Math.exp(ls) * (1 + 0.028 * Math.sin((2 * Math.PI * t) / 10 + 2) + 0.008 * Math.sin((2 * Math.PI * t) / 4.3 + 1)),
  };
};
type Box = [number, number, number, number];
const visible = (c: Cam, b: Box, m = 160) => {
  const hw = 540 / c.s + m, hh = 960 / c.s + m;
  return b[2] > c.x - hw && b[0] < c.x + hw && b[3] > c.y - hh && b[1] < c.y + hh;
};

// ---------- small helpers ----------
const mix2 = (p: Pt, q2: Pt, k: number): Pt => [lerp(p[0], q2[0], k), lerp(p[1], q2[1], k)];
const wob = (t: number, at: number, amp: number, f = 1.5, decay = 2.6) => (t < at ? 0 : amp * Math.exp(-(t - at) * decay) * Math.sin(2 * Math.PI * f * (t - at)));
/** pop in on a spring, pop out (grow a touch, then shrink to nothing) at `out`. */
const inOut = (t: number, at: number, out = 1e9, k = 1.2) => {
  const qi = ae.spring(t, at, k);
  if (t < out) return qi;
  const qo = ae.in(t, out, out + 0.28);
  return qi * (1 + 0.15 * Math.sin(Math.PI * Math.min(1, qo * 1.6))) * (1 - qo);
};

// =====================================================================================================
// A — the sleeper
// =====================================================================================================
const SIT = {up: [Q.sebelum - 0.05, Q.sebelum + 0.5] as const, down: [Q.biar + 0.14, Q.biar + 0.86] as const};
const PICK = {reach: [Q.tidur1 + 0.02, Q.tidur1 + 0.4] as const, carry: [Q.tidur1 + 0.4, Q.tidur1 + 0.74] as const, put: [Q.berikutnya + 0.4, Q.biar - 0.04] as const};
const WRITE = [Q.tulis1 + 0.2, Q.berikutnya + 0.36] as const;
const sleeperA = (t: number) => {
  let a = -84 + wob(t, Q.justru0 + 0.3, 3, 1.2, 2);
  a = lerp(a, -6, ae.back(t, SIT.up[0], SIT.up[1]));
  a += 9 * (ae.ease(t, PICK.reach[0], PICK.reach[1]) - ae.ease(t, PICK.carry[0], PICK.carry[1]));
  a += 9 * (ae.ease(t, PICK.put[0], PICK.put[0] + 0.3) - ae.ease(t, PICK.put[1], PICK.put[1] + 0.25));
  a = lerp(a, -84, ae.ease(t, SIT.down[0], SIT.down[1]));
  return a;
};
const sitQ = (t: number) => cl((sleeperA(t) + 84) / 78);
const toLocal = (P: Pt, a: number): Pt => {
  const d = rot([P[0] - SL.x, P[1] - SL.y], -a);
  return [d[0] / SL.s, (d[1] - HIP) / SL.s];
};
const nbRest = (t: number): Pt => [NB_X, lerp(1196, 1226, sitQ(t))];
const CHEST: Pt = [56, -476];
const sleeperPose = (t: number): BatinPose => {
  const L = CAST.sleeper;
  const a = sleeperA(t);
  const restL = restHand(L, 'L'), restR = restHand(L, 'R');
  // right hand: reach for the notebook on the blanket → hold it at the chest → put it back
  const nbL = toLocal([nbRest(t)[0] - 4, nbRest(t)[1] - 6], a);
  let hR = mix2(restR, nbL, ae.ease(t, PICK.reach[0], PICK.reach[1]));
  hR = mix2(hR, CHEST, ae.ease(t, PICK.carry[0], PICK.carry[1]));
  hR = mix2(hR, nbL, ae.ease(t, PICK.put[0], PICK.put[1]));
  hR = mix2(hR, restR, ae.ease(t, PICK.put[1] + 0.05, SIT.down[0] + 0.3));
  // left hand: take the pen → write in little strokes → return the pen → flick the lamp off
  const penSpot: Pt = [CHEST[0] - 22, CHEST[1] - 46];
  let hL = mix2(restL, penSpot, ae.ease(t, PICK.carry[1] - 0.2, PICK.carry[1] + 0.05));
  if (t > WRITE[0] && t < WRITE[1] + 0.3) {
    const u = seg(t, WRITE[0], WRITE[1]);
    const line = Math.min(2, Math.floor(u * 3)), lu = u * 3 - line;
    const wq = ae.ease(t, WRITE[0], WRITE[0] + 0.15) * (1 - ae.ease(t, WRITE[1], WRITE[1] + 0.2));
    const pw: Pt = [CHEST[0] - 40 + lu * 46 + Math.sin(t * 2 * Math.PI * 4.2) * 2.5, CHEST[1] - 50 + line * 14 + Math.sin(t * 2 * Math.PI * 3.1) * 2];
    hL = mix2(hL, pw, wq);
  }
  const flick = ae.back(t, Q.biar - 0.12, Q.biar + 0.1) * (1 - ae.ease(t, Q.biar + 0.2, SIT.down[0] + 0.4));
  hL = mix2(hL, [-150, -610], flick);
  hL = mix2(hL, restL, ae.ease(t, PICK.put[1] - 0.05, PICK.put[1] + 0.12) * (1 - flick));
  const sitting = sitQ(t);
  const mood = t < Q.tidur0 ? 'neutral' : t < Q.justru0 ? 'worried' : t < Q.belum1 + 0.6 ? 'shock' : t < Q.pikiranmu + 0.5 ? 'worried'
    : t < Q.sebelum ? 'calm' : t < WRITE[0] ? 'think' : t < SIT.down[0] + 0.3 ? 'calm' : 'sleep';
  const lookBub: Pt = [0.9, 0.35];
  const lookDown: Pt = [0.25, 0.85];
  const writing = ae.ease(t, PICK.carry[0], PICK.carry[1]) * (1 - ae.ease(t, PICK.put[0], PICK.put[1]));
  return {
    hands: {L: hL, R: hR}, shapes: {L: flick > 0.3 ? 'palm' : 'hold', R: 'hold'}, bend: {L: 'down', R: 'down'},
    tilt: lerp(lerp(10, 2, sitting), 9, writing), look: mix2(mix2(lookBub, [0.3, 0.1], sitting), lookDown, writing), mood, turn: lerp(0.2, 0.1, sitting),
  };
};
const slWorld = (t: number, p: Pt): Pt => {
  const r = rot(p, sleeperA(t));
  return [SL.x + r[0], SL.y + r[1]];
};
const slHand = (t: number, side: 'L' | 'R') => slWorld(t, handWorld(CAST.sleeper, sleeperPose(t), side, 0, HIP, SL.s, t, SL.seed, 0.6).p);
const slHead = (t: number) => slWorld(t, bodyWorld(headOf(CAST.sleeper), 0, HIP, SL.s, t, SL.seed, 0, 0.6));

const Notebook: React.FC<{x: number; y: number; r: number; open?: number}> = ({x, y, r, open: o = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d={rectD(-30, -38, 60, 76)} fill={NOTE_YELLOW} stroke={BNK.ink} strokeWidth={3.6} strokeLinejoin="round" />
    <path d={rectD(-30, -38, 10, 76)} fill={BNK.terra} stroke={BNK.ink} strokeWidth={3} />
    {[0, 1, 2].map((i) => <path key={i} d={`M -12 ${-20 + i * 14} L ${-12 + 34 * cl(o * 3 - i)} ${-20 + i * 14}`} stroke={BNK.ink} strokeWidth={2.6} strokeLinecap="round" />)}
  </g>
);
const Pen: React.FC<{x: number; y: number; r: number; s?: number}> = ({x, y, r, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -4 -44 L 4 -44 L 4 0 L 0 10 L -4 0 Z" fill={BNK.navy} stroke={BNK.ink} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

const RegionA: React.FC<{t: number}> = ({t}) => {
  const d = (a0: number, b0: number) => ae.ease(t, a0 - 0.55, b0 - 0.45); // the room is already half drawn on frame 0
  const wall = d(-0.5, 0.45);
  const lampOn = cl(ae.out(t, 0.8, 1.3)) * (1 - ae.in(t, Q.biar - 0.02, Q.biar + 0.2));
  const night = ae.ease(t, Q.biar, Q.biar + 0.5);
  const a = sleeperA(t);
  const sq = sitQ(t);
  // notebook + pen (rest on the blanket / held in the right hand)
  const held = t >= PICK.reach[1] - 0.02 && t < PICK.put[1];
  const nb: Pt = held ? slHand(t, 'R') : nbRest(t);
  const nbR = held ? lerp(-70, -8, ae.ease(t, PICK.reach[1], PICK.carry[1])) * 1 + lerp(0, -62, ae.ease(t, PICK.put[0], PICK.put[1])) + a * 0.15 : -70;
  const penHeld = t >= PICK.carry[1] - 0.04 && t < WRITE[1] + 0.25;
  const pL = slHand(t, 'L');
  const written = seg(t, WRITE[0], WRITE[1]);
  return (
    <g>
      <WallBlob uid="wallA" x={A.cx} y={980} w={1270} h={1140} color="#D3D7DC" q={wall} seed={2} />
      {/* floor */}
      {wall > 0 && <path d={rectD(-200, BED.floor, 1500, 130)} fill={BNK.stain} opacity={cl(d(0, 0.5) * 3)} />}
      <Ink d={`M -200 ${BED.floor} L 1300 ${BED.floor + 2}`} q={d(-0.2, 0.6)} w={4.5} />
      {[0, 1].map((k) => <Ink key={k} d={`M ${-100 + k * 80} ${BED.floor + 44 + k * 36} L ${1200 - k * 60} ${BED.floor + 46 + k * 36}`} q={d(0.1 + k * 0.1, 0.8 + k * 0.1)} w={2.6} />)}
      <Sketch uid="winA" parts={nightWindowParts(230, 320)} x={160} y={900} draw={d(-0.4, 0.5)} fill={d(0.2, 0.7)} box={[-170, 170, -370, 20]} />
      <WallClock uid="clkA" x={985} y={590} r={60} draw={d(-0.2, 0.6)} fill={d(0.3, 0.8)} hour={1.15 + t / 60} />
      {/* lamp light falls behind everything on the wall */}
      <Sketch uid="nsA" parts={nightstandParts(150, 250)} x={165} y={BED.floor} draw={d(0.0, 0.7)} fill={d(0.45, 0.9)} box={[-90, 90, -280, 10]} />
      <Lamp uid="lampA" x={140} y={BED.floor - 264} s={0.92} draw={d(0.1, 0.8)} fill={d(0.5, 1.0)} on={lampOn} />
      <Sketch uid="bedB" parts={bedBackParts(BED.w, BED.top, BNK.white)} x={BED.x} y={BED.floor} draw={d(-0.3, 0.6)} fill={d(0.3, 0.9)} box={[-400, 400, -480, 10]} />
      {/* everything of the sleeper below the mattress top is hidden (legs of the sitting rig never show under the bed) */}
      <defs><clipPath id="slClip"><rect x={-400} y={0} width={2000} height={MAT_TOP + 40} /></clipPath></defs>
      <g clipPath="url(#slClip)"><g transform={`translate(${SL.x} ${SL.y}) rotate(${a})`}>
        <Person look={CAST.sleeper} pose={sleeperPose(t)} t={t} x={0} y={HIP} s={SL.s} uid="sleeper" seed={SL.seed} draw={ae.ease(t, 0.1, Q.tidur0 - 0.1)} fill={ae.ease(t, 0.8, Q.tidur0 + 0.1)} shadow={false} idle={0.6} />
      </g></g>
      <Sketch uid="bedF" parts={bedFrontParts(BED.w, BED.top)} x={BED.x} y={BED.floor} draw={d(-0.2, 0.7)} fill={d(0.35, 0.95)} box={[-400, 400, -340, 10]} />
      <Blanket uid="blkA" x0={BED.x - BED.w / 2} x1={BED.x + BED.w / 2 - 20} top={MAT_TOP} hipX={SL.x} q={sq} draw={d(0.3, 1.1)} fill={d(0.8, 1.3)} t={t} color={BNK.teal} />
      {d(0.9, 1.3) > 0 && (
        <g opacity={cl(d(0.9, 1.3) * 3)}>
          <Notebook x={nb[0] + (held ? -2 : 0)} y={nb[1] - (held ? 30 : 2)} r={nbR} open={written} />
          {!penHeld && <Pen x={nb[0] + (held ? 14 : 22)} y={nb[1] - (held ? 34 : 8)} r={held ? 20 : -60} s={0.8} />}
          {penHeld && <Pen x={pL[0] + 6} y={pL[1] + 2} r={-28} s={0.8} />}
        </g>
      )}
      {night > 0 && <g opacity={0.34}><WallBlob uid="nightA" x={A.cx} y={980} w={1270} h={1140} color={NIGHT} q={night} seed={2} slope={0.5} /></g>}
      <Zzz x={slHead(t)[0] + 30} y={slHead(t)[1] - 50} t={t} q={ae.ease(t, SIT.down[1], SIT.down[1] + 0.5)} />
    </g>
  );
};

// thought bubbles of the sleeper (drawn on top of everything: they travel to the plan in region G)
const DRIFT = [Q.pikiranmu + 0.1, Q.tenang - 0.05] as const;
const Thoughts: React.FC<{t: number}> = ({t}) => {
  const head = slHead(Math.min(t, Q.sebelum - 0.1));
  const from: Pt = [head[0] + 30, head[1] - 50];
  const drift = (i: number) => ae.ease(t, DRIFT[0] + i * 0.12, DRIFT[1] + i * 0.12);
  const at = (b: {x: number; y: number}, i: number): Pt => {
    const q = drift(i);
    return bez([b.x, b.y], [b.x + 260, b.y - 360], [NOTE.x - 200, NOTE.y - 360], [NOTE.x + 10 * i, NOTE.y + 10], q).p;
  };
  const shrink = (i: number) => 1 - 0.88 * ae.in(t, DRIFT[0] + i * 0.12, DRIFT[1] + i * 0.12);
  const gone = (i: number) => t > DRIFT[1] + i * 0.12;
  const dotsQ = (at0: number) => ae.ease(t, at0 - 0.35, at0) * (1 - ae.ease(t, DRIFT[0] - 0.3, DRIFT[0]));
  const grow = 1 + 0.12 * ae.back(t, Q.belum1 - 0.05, Q.belum1 + 0.35);
  const ring = (b: {x: number; y: number; r: number}, k: number) => ae.ease(t, Q.belum1 + k * 0.12, Q.belum1 + 0.45 + k * 0.12) * (1 - ae.ease(t, DRIFT[0] - 0.4, DRIFT[0]));
  const pL = at(BUB.laptop, 0), pC = at(BUB.list, 1), pD = at(BUB.done, 2);
  const lapQ = inOut(t, Q.kepikiran, 1e9, 1.1) * shrink(0) * grow;
  const listQ = inOut(t, Q.kelar - 0.05, 1e9, 1.2) * shrink(1) * grow;
  const doneQ = inOut(t, Q.udah0, 1e9, 1.3) * shrink(2) * (1 - 0.25 * ae.ease(t, Q.selesai, Q.selesai + 0.4));
  // the writing inset (he writes his next step) and the dream (the brain stamps DICATAT)
  const ins = {x: 640, y: 650, r: 228};
  const insOut = [Q.berikutnya + 0.42, Q.biar + 0.1] as const;
  const insQ = inOut(t, Q.tulis1 + 0.05, 1e9, 1.2) * (1 - ae.in(t, insOut[0], insOut[1]));
  const nbW = slHand(t, 'R');
  const insP = mix2([ins.x, ins.y], nbW, ae.in(t, insOut[0], insOut[1]));
  const lines = ['besok 08.00:', 'buka bab 2,', 'satu paragraf'];
  const lq = (i: number) => ae.ease(t, WRITE[0] + i * ((WRITE[1] - WRITE[0]) / 3), WRITE[0] + (i + 1) * ((WRITE[1] - WRITE[0]) / 3) - 0.04);
  const cur = Math.min(2, Math.floor(seg(t, WRITE[0], WRITE[1]) * 3));
  const tip = padTip(330, cur, lq(cur), lines[cur], 0.13, cur * 330 * 0.2);
  const dream = {x: 650, y: 640, r: 238};
  const dreamQ = inOut(t, Q.tahu, 1e9, 1.0);
  return (
    <g>
      {!gone(0) && <Bubble uid="bL" x={pL[0]} y={pL[1]} r={BUB.laptop.r} q={lapQ} from={from} dots={dotsQ(Q.kepikiran)} t={t} seed={2}>
        <Laptop uid="lap" draw={ae.ease(t, Q.kepikiran + 0.05, Q.tugas0 + 0.5)} fill={ae.ease(t, Q.tugas0 + 0.2, Q.belum0 + 0.1)} done={0.5 * ae.out(t, Q.belum0 - 0.3, Q.kelar)} s={0.92} />
        <HandLabel uid="blm" x={0} y={110} anchor="middle" text="belum kelar" q={ae.ease(t, Q.kelar, Q.kelar + 0.45)} size={40} color={BNK.accent} />
      </Bubble>}
      {!gone(1) && <Bubble uid="bC" x={pC[0]} y={pC[1]} r={BUB.list.r} q={listQ} from={from} dots={dotsQ(Q.kelar)} t={t} seed={5}>
        <Checklist uid="cl" items={['cucian', 'email dosen', 'bayar kos']} checks={[0, 0, 0]} draw={ae.ease(t, Q.kelar, Q.kelar + 0.6)} fill={ae.ease(t, Q.kelar + 0.3, Q.kelar + 0.7)} s={0.74} />
      </Bubble>}
      {!gone(2) && <Bubble uid="bD" x={pD[0]} y={pD[1]} r={BUB.done.r} q={doneQ} t={t} seed={8} rim="#9A9387" rimW={4}>
        <Checklist uid="dl" items={['mandi', 'makan']} checks={[ae.ease(t, Q.udah0 + 0.15, Q.selesai), ae.ease(t, Q.udah0 + 0.3, Q.selesai + 0.15)]}
          draw={ae.ease(t, Q.udah0, Q.udah0 + 0.4)} fill={ae.ease(t, Q.udah0 + 0.2, Q.udah0 + 0.5)} grey={ae.ease(t, Q.selesai, Q.selesai + 0.2)} s={0.4} />
      </Bubble>}
      {[BUB.laptop, BUB.list].map((b, k) => {
        const q = ring(b, k);
        if (q <= 0) return null;
        const p = k ? pC : pL, R = b.r * grow + 22;
        return <Ink key={k} d={`M ${p[0] + R} ${p[1] - 10} C ${p[0] + R} ${p[1] - R * 1.1} ${p[0] - R * 1.05} ${p[1] - R} ${p[0] - R} ${p[1] + 8} C ${p[0] - R * 0.96} ${p[1] + R * 1.02} ${p[0] + R * 1.06} ${p[1] + R} ${p[0] + R + 4} ${p[1] - 30}`} q={q} w={6} c={BNK.accent} />;
      })}
      {/* S9: the inset of his own note being written */}
      {insQ > 0.01 && (
        <Bubble uid="bW" x={insP[0]} y={insP[1]} r={ins.r} q={insQ} from={[slHead(t)[0] + 20, slHead(t)[1] - 60]} dots={ae.ease(t, Q.tulis1 - 0.25, Q.tulis1 + 0.05) * (1 - ae.ease(t, insOut[0] - 0.2, insOut[0]))} t={t} seed={11}>
          <StickyPad uid="wpad" x={0} y={8} size={330} rot={-3} draw={1} fill={1} lines={lines.map((tx, i) => ({text: tx, q: lq(i), size: 330 * 0.13, dy: i * 330 * 0.2, color: i === 0 ? BNK.accent : BNK.ink}))} />
          {t > WRITE[0] - 0.1 && t < WRITE[1] + 0.3 && <g transform="translate(0 8) rotate(-3)"><Pen x={tip[0] + 6} y={tip[1] + 4} r={28} s={1.4} /></g>}
        </Bubble>
      )}
      {dreamQ > 0.01 && (
        <Bubble uid="bZ" x={dream.x} y={dream.y} r={dream.r} q={dreamQ} from={[slHead(t)[0] + 26, slHead(t)[1] - 56]} dots={ae.ease(t, Q.tahu - 0.3, Q.tahu)} t={t} seed={14}>
          <DreamBrain t={t} />
        </Bubble>
      )}
    </g>
  );
};

// the dream: the brain stamps DICATAT on its invoice, then dozes off
const DREAM = {inv: [-110, -20] as Pt, invS: 0.66, brain: [110, 150] as Pt, bs: 0.55};
const DreamBrain: React.FC<{t: number}> = ({t}) => {
  const raise = ae.antic(t, Q.tagihannya - 0.1, Q.udah1 + 0.1);
  const slam = ae.in(t, Q.dicatat - 0.16, Q.dicatat);
  const lift2 = ae.out(t, Q.dicatat + 0.1, Q.dicatat + 0.5);
  // stamp face = brain + (hand + (0, 88)) * scale  →  solve the hand for the invoice's stamp spot
  const spot: Pt = [DREAM.inv[0] + 4, DREAM.inv[1] + 47 * DREAM.invS];
  const hit: Pt = [(spot[0] - DREAM.brain[0]) / DREAM.bs, (spot[1] - DREAM.brain[1]) / DREAM.bs - 88];
  const hand0: Pt = [-168, -96], up: Pt = [hit[0] + 60, hit[1] - 190];
  let hL = mix2(hand0, up, raise);
  hL = mix2(hL, hit, slam);
  hL = mix2(hL, [hit[0] + 40, hit[1] - 120], lift2);
  hL = mix2(hL, hand0, ae.ease(t, Q.dicatat + 0.6, Q.dicatat + 1.1));
  const stamped = seg(t, Q.dicatat, Q.dicatat + 0.5);
  const mood: BrainPose['mood'] = t < Q.tagihannya ? 'calm' : t < Q.dicatat ? 'stern' : t < Q.dicatat + 0.9 ? 'happy' : 'sleep';
  const sq = 0.06 * Math.max(0, wob(t, Q.dicatat, 1, 2.2, 5));
  return (
    <g>
      <g transform={`translate(${DREAM.inv[0]} ${DREAM.inv[1]}) rotate(${-4 + wob(t, Q.dicatat, 3, 2, 4)})`}>
        <Invoice q={ae.ease(t, Q.tahu + 0.1, Q.tahu + 0.4)} s={DREAM.invS} stamp={stamped} />
      </g>
      <BrainBuddy look={CAST.brain} t={t} x={DREAM.brain[0]} y={DREAM.brain[1]} s={DREAM.bs} uid="dreamBrain" seed={9}
        pose={{hands: {L: hL, R: [168, -96]}, mood, squash: sq, look: t < Q.dicatat ? [-0.8, 0.2] : [0, 0.2], tilt: t > Q.dicatat + 0.9 ? 6 : 0}}
        holdL={<g transform={`translate(0 88) rotate(${lerp(0, -8, raise) * (1 - slam)})`}><RubberStamp q={1} s={0.82} /></g>} />
      <Burst x={spot[0]} y={spot[1]} q={seg(t, Q.dicatat, Q.dicatat + 0.6)} r={96} n={5} a0={-Math.PI / 2} spread={2.6} c={BNK.accent} />
    </g>
  );
};

// =====================================================================================================
// B — the café (Berlin, 1920s)
// =====================================================================================================
const ORDERS: Array<{kind: 'kopi' | 'kue' | 'teh' | 'pretzel'; x: number; y: number; to: number}> = [
  {kind: 'kopi', x: 480, y: 2770, to: 0}, {kind: 'kue', x: 600, y: 2664, to: 0}, {kind: 'teh', x: 760, y: 2684, to: 1}, {kind: 'pretzel', x: 880, y: 2812, to: 1},
];
const waiterPose = (t: number): BatinPose => {
  const L = CAST.waiter;
  const restL = restHand(L, 'L');
  const tray: Pt = [158, -588];
  const temple: Pt = [-46, -716];
  const qT = ae.back(t, Q.hafal - 0.1, Q.hafal + 0.25) * (1 - ae.ease(t, Q.semua + 0.1, Q.semua + 0.45));
  const qOpen = ae.back(t, Q.semua + 0.1, Q.pesanan + 0.1) * (1 - ae.ease(t, Q.selama, Q.selama + 0.3));
  const qWag = ae.out(t, Q.selama, Q.selama + 0.25) * (1 - ae.ease(t, Q.begitu - 0.1, Q.begitu + 0.2));
  const qScr = ae.out(t, Q.lupa + 0.1, Q.lupa + 0.45);
  let hL = restL;
  hL = mix2(hL, temple, qT);
  hL = mix2(hL, [-170, -520], qOpen);
  hL = mix2(hL, [-120, -600 + Math.sin((t - Q.selama) * 2 * Math.PI * 2.2) * 10], qWag);
  hL = mix2(hL, [-56 + wiggle(t, 1.1, 6, 3), -760], qScr);
  const lookGuest = ae.out(t, Q.begitu - 0.05, Q.begitu + 0.3);
  return {
    hands: {L: hL, R: tray}, bend: {R: 'down'}, shapes: {L: qWag > 0.4 ? 'point' : qOpen > 0.4 ? 'palm' : qT > 0.5 ? 'point' : 'open', R: 'palm'},
    mood: t < Q.hafal ? 'smile' : t < Q.begitu ? 'smug' : t < Q.lupa ? 'neutral' : 'hmm',
    look: mix2([-0.2, -0.1], [0.9, 0.2], lookGuest), turn: lerp(-0.1, 0.25, lookGuest), tilt: lerp(-3, 4, qScr) + (qT > 0.5 ? -4 : 0),
  };
};
const blumaCafePose = (t: number): BatinPose => {
  const L = CAST.bluma;
  const watch = ae.out(t, Q.memperhatikan, Q.memperhatikan + 0.4);
  const write = ae.ease(t, Q.hafal, Q.hafal + 0.4) * (1 - ae.ease(t, Q.lupa + 0.5, Q.lupa + 0.8));
  const idea = ae.back(t, Q.dari - 0.05, Q.dari + 0.3);
  const nbR: Pt = [70, -430];
  const restL = restHand(L, 'L');
  let hL = mix2(restL, [40 + Math.sin(t * 2 * Math.PI * 3.4) * 4 * write, -440 + Math.sin(t * 2 * Math.PI * 2.3) * 3 * write], write);
  hL = mix2(hL, [-120, -690], idea);
  return {
    hands: {L: hL, R: nbR}, shapes: {L: idea > 0.4 ? 'point' : 'hold', R: 'hold'},
    mood: t < Q.bluma ? 'smile' : t < Q.memperhatikan ? 'proud' : t < Q.lupa + 0.3 ? 'think' : t < Q.dari ? 'hmm' : 'grin',
    look: mix2([0.2, 0], [0.95, -0.35], watch), turn: lerp(0.1, 0.32, watch), tilt: lerp(0, -3, watch) + idea * -4,
  };
};
const guestPose = (t: number, i: number): BatinPose => {
  const L = CAST.guests[i];
  const pay = i === 0 ? ae.back(t, Q.begitu - 0.05, Q.dibayar1 - 0.02) * (1 - ae.ease(t, Q.dibayar1 + 0.35, Q.lupa + 0.2)) : 0;
  const sip = i === 1 ? ae.ease(t, Q.semua, Q.semua + 0.5) * (1 - ae.ease(t, Q.selama + 0.6, Q.belum2 + 0.9)) : 0;
  const restL = restHand(L, 'L'), restR = restHand(L, 'R');
  const hR = mix2(mix2(restR, [86, -380], 0.6), [-10, -330], pay);
  const hL = mix2(mix2(restL, [-80, -380], 0.6), [-40, -560], sip);
  return {
    hands: {L: hL, R: hR}, shapes: {L: 'hold', R: pay > 0.4 ? 'palm' : 'open'},
    mood: i === 0 ? (t < Q.begitu ? 'neutral' : 'smile') : t < Q.lupa ? 'smile' : 'grin',
    look: i === 0 ? [-0.7, 0] : [-0.8, -0.1], turn: i === 0 ? -0.2 : -0.3, tilt: i === 1 ? -3 + sip * 6 : 0,
  };
};
const TeaCup: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -18 -22 h 36 v 16 q 0 12 -12 12 h -12 q -12 0 -12 -12 Z" fill={BNK.white} stroke={BNK.ink} strokeWidth={3.4} strokeLinejoin="round" />
    <path d="M 18 -18 q 12 0 12 9 q 0 9 -12 9" fill="none" stroke={BNK.ink} strokeWidth={3} />
  </g>
);

// a desk calendar flipping back through the years while the camera glides down to the café ("Konon, tahun 1920-an")
const YearFlip: React.FC<{t: number; x: number; y: number; at: number}> = ({t, x, y, at}) => {
  const gone = ae.in(t, at + 2.4, at + 2.75);
  const q = ae.ease(t, at - 0.3, at + 0.3);
  if (q <= 0 || gone >= 1) return null;
  const years = ['2025', '1990', '1960', '1940', '1920'];
  // each page squashes shut and opens on the next year; the number changes only while the page is edge-on
  const P = 0.36, u = (t - at) / P;
  const i = Math.max(0, Math.floor(u)), f = u - i;
  const flip = u > 0 && i < years.length - 1 ? seg(f, 0.5, 1) : 0;
  const k = Math.min(years.length - 1, i + (flip > 0.5 ? 1 : 0));
  return (
    <g transform={`translate(${x} ${y}) rotate(${-4 - gone * 30}) scale(${1 - gone})`}>
      <Ink d="M -110 -120 L 110 -120 L 110 110 L -110 110 Z" q={q} w={5} />
      {q > 0.5 && <path d="M -110 -120 L 110 -120 L 110 -60 L -110 -60 Z" fill={BNK.accent} stroke={BNK.ink} strokeWidth={5} opacity={cl((q - 0.5) * 3)} />}
      {q > 0.6 && <path d="M -108 -58 L 108 -58 L 108 108 L -108 108 Z" fill={BNK.paperLite} opacity={cl((q - 0.6) * 3)} />}
      {q > 0.7 && (
        <g transform={`scale(1 ${1 - Math.sin(flip * Math.PI) * 0.9})`} opacity={cl((q - 0.7) * 4)}>
          <text x={0} y={60} textAnchor="middle" fontFamily="'Btn Head', sans-serif" fontSize={84} fill={BNK.ink}>{years[k]}</text>
        </g>
      )}
      {[-60, 0, 60].map((rx) => <circle key={rx} cx={rx} cy={-120} r={9 * cl(q * 2)} fill={BNK.paperLite} stroke={BNK.ink} strokeWidth={4} />)}
      <HandLabel uid="mundur" x={0} y={170} anchor="middle" text="mundur dulu..." q={ae.ease(t, at, at + 0.6)} size={44} color="#6B625A" />
    </g>
  );
};

const RegionB: React.FC<{t: number}> = ({t}) => {
  const c0 = TR.ab[0] + 0.1; // the café draws on while the camera glides down to it
  const d = (o: number, len = 0.8) => ae.ease(t, c0 + o * 1.6, c0 + o * 1.6 + len);
  const f = (o: number) => ae.ease(t, c0 + o * 1.6 + 0.5, c0 + o * 1.6 + 0.9);
  const clipTop = TABLE_TOP + 2;
  const linkQ = (i: number) => ae.ease(t, Q.semua + 0.15 + i * 0.12, Q.pesanan + 0.3 + i * 0.12) * (1 - ae.ease(t, Q.lupa + i * 0.1, Q.lupa + 0.25 + i * 0.1));
  const coins = ae.spring(t, Q.dibayar1, 1.4);
  const sight = ae.ease(t, Q.memperhatikan + 0.1, Q.pelayan + 0.2) * (1 - ae.ease(t, Q.dari, Q.dari + 0.4));
  const bEye = bodyWorld([headOf(CAST.bluma)[0] + 20, headOf(CAST.bluma)[1]], BLUMA_C.x, BLUMA_C.y, BLUMA_C.s, t, BLUMA_C.seed);
  const wHead = bodyWorld(headOf(CAST.waiter), WAITER.x, WAITER.y, WAITER.s, t, WAITER.seed);
  const seated = (k: string, look: BatinLook, pose: BatinPose, P: {x: number; y: number; s: number; seed: number}, draw: number, fill: number, chairX: number) => (
    <g key={k}>
      <Sketch uid={`ch${k}`} parts={chairParts(400)} x={chairX} y={CAFE_FLOOR} draw={draw} fill={fill} box={[-70, 70, -410, 10]} />
      <defs><clipPath id={`clip${k}`}><rect x={P.x - 300} y={P.y - 900} width={600} height={clipTop - (P.y - 900)} /></clipPath></defs>
      <g clipPath={`url(#clip${k})`}>
        <Person look={look} pose={pose} t={t} x={P.x} y={P.y} s={P.s} uid={`p${k}`} seed={P.seed} draw={draw} fill={fill} shadow={false} />
      </g>
    </g>
  );
  return (
    <g>
      <YearFlip t={t} x={1270} y={2210} at={TR.ab[0] + 0.25} />
      <HandLabel uid="konon" x={90} y={2170} text="Konon..." q={ae.ease(t, Q.konon - 0.05, Q.konon + 0.55)} size={70} color="#6B625A" />
      <HandLabel uid="n1920" x={600} y={2200} anchor="middle" text="1920-an" q={ae.ease(t, Q.n1920 - 0.05, Q.n1920 + 0.5)} size={104} color={BNK.accent} under={ae.ease(t, Q.n1920 + 0.45, Q.n1920 + 0.8)} />
      <WallBlob uid="wallB" x={600} y={2860} w={1720} h={1360} color="#EBD9BB" q={ae.ease(t, c0 - 0.1, c0 + 0.6)} seed={5} />
      <HangLamp uid="hl1" x={130} y={2050} len={300} draw={d(0.1)} fill={f(0.1)} t={t} seed={1} />
      <HangLamp uid="hl2" x={1080} y={2050} len={330} draw={d(0.25)} fill={f(0.25)} t={t} seed={4} color={BNK.teal} />
      <Sketch uid="cwin" parts={cafeWindowParts(480, 440)} x={740} y={3060} draw={d(0)} fill={f(0)} box={[-280, 280, -470, 30]}>
        {d(0) > 0.6 && <text x={0} y={-330} textAnchor="middle" fontFamily="'Btn Head', sans-serif" fontSize={50} fill={BNK.brown} letterSpacing={8} opacity={cl((d(0) - 0.6) * 4)}>KAFFEE</text>}
      </Sketch>
      <WallClock uid="clkB" x={1078} y={2740} r={50} draw={d(0.35)} fill={f(0.35)} hour={4.3 + t / 90} color={BNK.paperLite} />
      <Plant uid="plB" x={-120} y={CAFE_FLOOR} s={1.0} t={t} draw={d(0.4)} fill={f(0.4)} />
      <CheckerFloor uid="chk" x0={-300} x1={1500} y={CAFE_FLOOR} q={d(0.1, 0.9)} />
      {/* order links (behind the waiter) */}
      {ORDERS.map((o, i) => {
        const q = linkQ(i);
        if (q <= 0) return null;
        const tx = GUESTS[o.to].x + (i % 2 ? 26 : -26), ty = TABLE_TOP - 8;
        return <path key={i} d={`M ${o.x} ${o.y} Q ${(o.x + tx) / 2 + 60} ${(o.y + ty) / 2 - 80} ${tx} ${ty}`} fill="none" stroke={BNK.accent} strokeWidth={3.6} strokeDasharray="10 12" strokeLinecap="round"
          pathLength={1} strokeDashoffset={0} opacity={cl(q * 3)} />;
      })}
      {seated('bl', CAST.bluma, blumaCafePose(t), BLUMA_C, ae.ease(t, Q.seorang - 0.1, Q.psikolog + 0.3), ae.ease(t, Q.psikolog + 0.2, Q.psikolog + 0.6), 130)}
      {CAST.guests.map((g, i) => seated(`g${i}`, g, guestPose(t, i), GUESTS[i], d(0.3 + i * 0.12), f(0.3 + i * 0.12), GUESTS[i].x - 20))}
      <Sketch uid="tbl1" parts={cafeTableParts(240, 250)} x={170} y={CAFE_FLOOR} draw={d(0.2)} fill={f(0.2)} box={[-150, 150, -290, 10]} />
      <Sketch uid="tbl2" parts={cafeTableParts(380, 250, BNK.white, false)} x={995} y={CAFE_FLOOR} draw={d(0.3)} fill={f(0.3)} box={[-210, 210, -290, 10]} />
      {d(0.6) > 0.5 && <TeaCup x={1060} y={TABLE_TOP - 2} />}
      {coins > 0.01 && [0, 1, 2].map((k) => (
        <g key={k} transform={`translate(${900 + k * 4} ${TABLE_TOP - 6 - k * 9}) scale(${cl(ae.spring(t, Q.dibayar1 + k * 0.06, 1.4))})`}>
          <ellipse rx={22} ry={8} fill={BNK.mustard} stroke={BNK.ink} strokeWidth={3.4} />
        </g>
      ))}
      <Person look={CAST.waiter} pose={waiterPose(t)} t={t} x={WAITER.x} y={WAITER.y} s={WAITER.s} uid="waiter" seed={WAITER.seed}
        draw={ae.ease(t, Q.kafe - 0.3, Q.kafe + 0.5)} fill={ae.ease(t, Q.kafe + 0.3, Q.kafe + 0.7)} />
      <SignBoard uid="sign" x={740} y={2440} title="CAFÉ BERLIN" q={seg(t, Q.berlin - 0.1, Q.berlin + 0.7)} t={t} w={500} />
      {/* Bluma's name tag */}
      <HandLabel uid="psi" x={185} y={2952} text="psikolog muda" q={ae.ease(t, Q.psikolog, Q.muda + 0.3)} size={40} color={BNK.accent} />
      <HandLabel uid="blm" x={185} y={2894} text="Bluma Zeigarnik" q={ae.ease(t, Q.bluma - 0.05, Q.zeig0 + 0.5)} size={46} under={ae.ease(t, Q.zeig0 + 0.4, Q.zeig0 + 0.75)} />
      {sight > 0 && <path d={`M ${bEye[0] + 30} ${bEye[1] - 6} Q ${(bEye[0] + wHead[0]) / 2} ${bEye[1] - 140} ${wHead[0] - 60} ${wHead[1] - 10}`} fill="none" stroke={BNK.ink} strokeWidth={4}
        strokeDasharray="2 14" strokeLinecap="round" opacity={cl(sight * 2)} />}
      {/* orders float around the waiter's head */}
      {ORDERS.map((o, i) => {
        const at = Q.semua + i * 0.14;
        const q = inOut(t, at, Q.lupa + i * 0.1, 1.3);
        return (
          <g key={i}>
            <Bubble uid={`ord${i}`} x={o.x} y={o.y} r={64} q={q} t={t} seed={20 + i} rimW={4.5}><OrderIcon kind={o.kind} q={1} /></Bubble>
            <Burst x={o.x} y={o.y} q={seg(t, Q.lupa + i * 0.1 + 0.18, Q.lupa + i * 0.1 + 0.75)} r={58} n={4} a0={-Math.PI / 2} spread={Math.PI * 1.5} w={4} />
          </g>
        );
      })}
      <HandLabel uid="hafal" x={200} y={2580} text="hafal semua!" q={ae.ease(t, Q.hafal, Q.semua + 0.4)} size={52} color={BNK.ink} />
      <HandLabel uid="blmbyr" x={1150} y={2580} anchor="end" text="belum dibayar" q={ae.ease(t, Q.belum2, Q.dibayar0 + 0.4)} size={52} color={BNK.accent} under={ae.ease(t, Q.dibayar0 + 0.3, Q.dibayar0 + 0.6)} />
      <QMark x={wHead[0] + 70} y={wHead[1] - 120} t={t} at={Q.lupa + 0.35} s={1.2} seed={3} />
    </g>
  );
};

// =====================================================================================================
// C — the experiment
// =====================================================================================================
const CUT_AT = Q.dipotong0;
const cardP = (t: number, i: number) => {
  const c = CARDS[i];
  const p = ae.ease(t, Q.kecil - 0.2 + i * 0.1, Q.tengah + 0.4 + i * 0.12);
  if (!c.cut) return p;
  return Math.min(p, ae.ease(CUT_AT + i * 0.1, Q.kecil - 0.2 + i * 0.1, Q.tengah + 0.4 + i * 0.12));
};
const kurtPose = (t: number): BatinPose => {
  const work = Math.sin(t * 2 * Math.PI * 0.9) * 8 * ae.ease(t, Q.kecil, Q.kecil + 0.4) * (1 - ae.ease(t, CUT_AT, CUT_AT + 0.2));
  const startle = wob(t, CUT_AT, 1, 1.6, 3);
  return {
    hands: {L: [-96 + work, -398], R: [96 - work, -398]}, shapes: {L: 'hold', R: 'hold'},
    mood: t < Q.orang + 0.3 ? 'neutral' : t < CUT_AT ? 'think' : t < Q.tengah + 0.4 ? 'shock' : t < Q.gampang ? 'hmm' : 'think',
    look: t < CUT_AT ? [-0.4, -0.9] : [-0.9, -0.2], turn: -0.2, tilt: -4 + startle * 6,
  };
};
const blumaLabPose = (t: number): BatinPose => {
  const L = CAST.bluma;
  const point = ae.back(t, Q.tugas2 - 0.1, Q.tugas2 + 0.25) * (1 - ae.ease(t, Q.sebagian + 0.2, Q.sebagian + 0.5));
  const stop = ae.back(t, CUT_AT - 0.18, CUT_AT + 0.12) * (1 - ae.ease(t, Q.tengah + 0.6, Q.hasilnya));
  const restL = restHand(L, 'L');
  let hL = mix2(restL, [-30, -760], point);
  hL = mix2(hL, [-150, -640], stop);
  return {
    hands: {L: hL, R: [70, -430]}, shapes: {L: stop > 0.4 ? 'palm' : point > 0.4 ? 'point' : 'open', R: 'hold'}, bend: {L: 'down'},
    mood: t < Q.orang ? 'smile' : t < CUT_AT ? 'proud' : t < Q.hasilnya ? 'smug' : 'smile',
    look: point > 0.3 ? [0.6, -0.9] : [0.9, -0.1], turn: 0.3, tilt: point * -6,
  };
};
const RegionC: React.FC<{t: number}> = ({t}) => {
  const c0 = TR.bc[0] - 0.1;
  const d = (o: number, len = 0.7) => ae.ease(t, c0 + o, c0 + o + len);
  const f = (o: number) => ae.ease(t, c0 + o + 0.45, c0 + o + 0.85);
  const kDraw = ae.ease(t, Q.orang - 0.15, Q.orang + 0.55), kFill = ae.ease(t, Q.orang + 0.3, Q.orang + 0.7);
  const chartD = ae.ease(t, Q.hasilnya + 0.05, Q.hasilnya + 0.75);
  const wordQ = ae.back(t, Q.efek0 - 0.05, Q.efek0 + 0.38);
  const wordWob = wob(t, Q.tunggu, 5, 1.8, 3);
  const kHead = bodyWorld(headOf(CAST.subject), KURT.x, KURT.y, KURT.s, t, KURT.seed);
  return (
    <g>
      <HandLabel uid="eks" x={560} y={3830} anchor="middle" text="eksperimen Bluma" q={ae.ease(t, Q.eksperimen - 0.1, Q.eksperimen + 0.6)} size={66} under={ae.ease(t, Q.eksperimen + 0.5, Q.eksperimen + 0.85)} />
      <Sketch uid="board" x={560} y={4390} draw={d(0)} fill={f(0)} box={[-400, 400, -500, 10]} parts={[
        {k: 'frame', ord: 0, fill: '#A87B52', shade: true, d: rectD(-390, -490, 780, 490)},
        {k: 'cork', ord: 0.5, fill: '#D9B98A', d: rectD(-372, -472, 744, 454), lw: 3.2, dots: [[-300, -60], [250, -420], [40, -230], [320, -110]], dotR: 3},
      ]} />
      {CARDS.map((c, i) => {
        const at = Q.tugas2 - 0.1 + i * 0.13;
        const dq = ae.ease(t, at, at + 0.4);
        const pin = ae.back(t, at, at + 0.3);
        const cut = c.cut ? ae.ease(t, CUT_AT + 0.02 + (i % 3) * 0.08, CUT_AT + 0.22 + (i % 3) * 0.08) : 0;
        const tick = !c.cut ? ae.ease(t, Q.tengah + 0.4 + i * 0.12, Q.tengah + 0.7 + i * 0.12) : 0;
        const dim = !c.cut ? ae.ease(t, Q.gampang, Q.gampang + 0.5) : 0;
        return (
          <g key={i} transform={`translate(0 ${(1 - pin) * -30})`}>
            <TaskCard uid={`tc${i}`} kind={c.kind} x={c.x} y={c.y + wob(t, at + 0.3, 3, 1.4)} rot={(i % 2 ? 2 : -2) + wob(t, CUT_AT, c.cut ? 3 : 0)} draw={dq} fill={ae.ease(t, at + 0.2, at + 0.5)} p={cardP(t, i)} cut={cut} tick={tick} dim={dim} />
          </g>
        );
      })}
      <HandLabel uid="stop" x={290} y={4600} text="STOP!" q={ae.ease(t, CUT_AT, CUT_AT + 0.35)} size={58} color={BNK.accent} />
      <HandLabel uid="tgh" x={560} y={4440} anchor="middle" text="dipotong di tengah jalan" q={ae.ease(t, Q.tengah - 0.3, Q.tengah + 0.6)} size={44} color={BNK.accent} />
      {/* desk with the participant behind it */}
      <defs><clipPath id="clipKurt"><rect x={KURT.x - 300} y={KURT.y - 900} width={600} height={DESK_TOP + 2 - (KURT.y - 900)} /></clipPath></defs>
      <g clipPath="url(#clipKurt)">
        <Person look={CAST.subject} pose={kurtPose(t)} t={t} x={KURT.x} y={KURT.y} s={KURT.s} uid="kurt" seed={KURT.seed} draw={kDraw} fill={kFill} shadow={false} />
      </g>
      <Sketch uid="desk" x={650} y={LAB_FLOOR} draw={d(0.2)} fill={f(0.2)} box={[-370, 370, -280, 10]} parts={[
        {k: 'top', ord: 0, fill: '#C99A6B', shade: true, d: rectD(-360, -260, 720, 26)},
        {k: 'front', ord: 0.5, fill: '#B5865A', shade: true, d: rectD(-340, -234, 680, 200), lines: ['M -300 -150 L 300 -150']},
        {k: 'legs', ord: 1, d: 'M -320 -34 L -320 0 M 320 -34 L 320 0', lw: 7},
        {k: 'pencils', ord: 1.2, fill: BNK.teal, d: rectD(200, -310, 50, 50), lw: 3.4, lines: ['M 212 -310 L 206 -350', 'M 226 -310 L 228 -356', 'M 240 -310 L 250 -346'], lineW: 5},
      ]} />
      <Ink d={`M -200 ${LAB_FLOOR} L 1300 ${LAB_FLOOR + 2}`} q={d(0.1, 0.8)} w={4.5} />
      <Person look={CAST.bluma} pose={blumaLabPose(t)} t={t} x={BLUMA_L.x} y={BLUMA_L.y} s={BLUMA_L.s} uid="blumaL" seed={BLUMA_L.seed} draw={d(0.15)} fill={f(0.15)} />
      {/* remembered: the cut tasks keep popping up in his head */}
      <Bubble uid="kb" x={940} y={4560} r={104} q={inOut(t, Q.gampang + 0.05, 1e9, 1.2)} from={[kHead[0] + 40, kHead[1] - 50]} dots={ae.ease(t, Q.gampang - 0.25, Q.gampang + 0.05)} t={t} seed={30}>
        <TaskCard uid="kb1" kind="beads" x={-34} y={-6} rot={-6} s={0.56} draw={1} fill={1} p={0.45} cut={1} />
        <TaskCard uid="kb2" kind="tower" x={34} y={10} rot={7} s={0.56} draw={1} fill={1} p={0.45} cut={1} />
      </Bubble>
      {/* the recall chart */}
      <g transform={`translate(${CHART.x} ${CHART.y})`}>
        <BarChart uid="chart" draw={chartD} yLabel="diingat" w={640} h={420} bars={[
          {label: 'selesai', h: 150, x: 180, color: '#BDB6AA', q: ae.ease(t, Q.hasilnya + 0.5, Q.hasilnya + 1.0)},
          {label: 'dipotong', h: 320, x: 460, color: BNK.accent, q: ae.ease(t, Q.dipotong1 - 0.05, Q.gampang + 0.3)},
        ]} />
      </g>
      <HandLabel uid="lebih" x={CHART.x + 560} y={CHART.y - 360} anchor="middle" text="lebih diingat!" q={ae.ease(t, Q.gampang, Q.diingat + 0.4)} size={46} color={BNK.accent} />
      <g transform={`rotate(${wordWob} 560 ${WORD_Y})`}>
        <BigWord x={540} y={WORD_Y} text="EFEK ZEIGARNIK" q={wordQ} size={104} />
      </g>
      <HandLabel uid="zsub" x={560} y={WORD_Y + 80} anchor="middle" text="Bluma Zeigarnik, 1927" q={ae.ease(t, Q.zeig1 + 0.1, Q.zeig1 + 0.7)} size={46} color="#6B625A" />
      <QMark x={1000} y={WORD_Y - 40} t={t} at={Q.tunggu} s={1.5} seed={6} color={BNK.accent} />
      {/* a hand-drawn time line 1927 → 2025, drawn while the camera glides to the meta-analysis */}
      {(() => {
        const q = ae.ease(t, TR.ce[0] - 0.2, TR.ce[0] + 0.9);
        if (q <= 0) return null;
        const X0 = 1030, X1 = 1640, Y = 5190;
        const ticks: Array<[number, string]> = [[1927, '1927'], [1960, '1960'], [1990, '1990'], [2025, '2025']];
        const xOf = (yr: number) => lerp(X0, X1 - 30, (yr - 1927) / (2025 - 1927));
        return (
          <g>
            <Ink d={`M ${X0} ${Y} Q ${(X0 + X1) / 2} ${Y - 18} ${X1} ${Y}`} q={q} w={15} />
            <Ink d={`M ${X1 - 44} ${Y - 34} L ${X1 + 2} ${Y} L ${X1 - 44} ${Y + 34}`} q={seg(q, 0.85, 1)} w={15} />
            {ticks.map(([yr, lb], i) => {
              const k = seg(q, i * 0.22, i * 0.22 + 0.3);
              const x = xOf(yr);
              return (
                <g key={lb}>
                  <Ink d={`M ${x} ${Y - 34} L ${x} ${Y + 34}`} q={k} w={9} />
                  <HandLabel uid={`tk${i}`} x={x} y={Y + 100} anchor="middle" text={lb} q={k} size={i === 0 || i === 3 ? 64 : 48} color={i === 3 ? BNK.accent : i === 0 ? BNK.ink : '#6B625A'} />
                </g>
              );
            })}
            <g transform={`translate(${xOf(1927)} ${Y - 130}) scale(${1.7 * ae.back(t, TR.ce[0], TR.ce[0] + 0.35)})`}><OrderIcon kind="kopi" q={1} /></g>
            <g transform={`translate(${xOf(1927) + 110} ${Y - 150}) rotate(8) scale(${1.3 * ae.back(t, TR.ce[0] + 0.1, TR.ce[0] + 0.45)})`}>
              <path d="M -26 -32 h 52 v 64 h -52 Z" fill={BNK.white} stroke={BNK.ink} strokeWidth={4} strokeLinejoin="round" />
              <path d="M -16 -16 h 32 M -16 -2 h 32 M -16 12 h 20" stroke={BNK.ink} strokeWidth={3} />
            </g>
            {[0, 1, 2].map((k) => (
              <g key={k} transform={`translate(${xOf(2025) - 20 + k * 22} ${Y - 140 - k * 18}) rotate(${-8 + k * 7}) scale(${1.15 * ae.back(t, TR.ce[0] + 0.5 + k * 0.08, TR.ce[0] + 0.85 + k * 0.08)})`}>
                <PaperMini seed={k + 3} />
              </g>
            ))}
            <HandLabel uid="tl3" x={(X0 + X1) / 2} y={Y - 70} anchor="middle" text="±100 tahun" q={seg(q, 0.35, 0.8)} size={52} color="#6B625A" />
          </g>
        );
      })()}
    </g>
  );
};

// =====================================================================================================
// E — 2025: dozens of studies, and the balance
// =====================================================================================================
const PAPERS = Array.from({length: 24}).map((_, i) => {
  const col = i % 6, row = Math.floor(i / 6);
  const x = 1880 + col * 104 + (row % 2) * 20, y = 4250 + row * 124;
  const a = (i * 2.399) % (Math.PI * 2);
  return {x, y, r: (Math.sin(i * 3.7) * 7), fx: x + Math.cos(a) * 900, fy: y - 700 - Math.abs(Math.sin(a)) * 400, seed: i + 1};
});
const tiltAt = (t: number) => {
  const drop1 = ae.spring(t, Q.ingatannya + 0.12, 1.1);
  const light = ae.spring(t, Q.sekuat, 0.9);
  const heavy = ae.spring(t, Q.kuat + 0.04, 0.9);
  return -9 * drop1 + 7 * light + 24 * heavy;
};
const wulanPose = (t: number): BatinPose => {
  const L = CAST.researcher;
  const sweep = ae.back(t, Q.menggabungkan - 0.1, Q.menggabungkan + 0.3) * (1 - ae.ease(t, Q.studi + 0.2, Q.ternyata));
  const shrug = ae.back(t, Q.nggak1, Q.sekuat + 0.2) * (1 - ae.ease(t, Q.diceritain + 0.2, Q.terbukti));
  const point = ae.back(t, Q.kuat, Q.kuat + 0.3);
  const restL = restHand(L, 'L'), restR = restHand(L, 'R');
  let hR = mix2(restR, [170, -560], sweep);
  hR = mix2(hR, [150, -440], shrug);
  hR = mix2(hR, [176, -470], point);
  const hL = mix2(restL, [-150, -440], shrug);
  return {
    hands: {L: hL, R: hR}, shapes: {L: shrug > 0.3 ? 'palm' : 'open', R: point > 0.4 ? 'point' : sweep > 0.3 || shrug > 0.3 ? 'palm' : 'open'}, bend: {L: 'down', R: 'down'},
    mood: t < Q.ternyata ? 'think' : t < Q.terbukti ? 'hmm' : 'proud', look: point > 0.3 ? [0.9, 0.7] : [0.9, -0.3], turn: 0.3, tilt: shrug * 5 - sweep * 3,
  };
};
const RegionE: React.FC<{t: number}> = ({t}) => {
  const e0 = TR.ce[0] + 0.35;
  const tilt = tiltAt(t);
  const leftDrop = ae.out(t, Q.ingatannya - 0.15, Q.ingatannya + 0.15);
  const deflate = 1 - 0.3 * ae.ease(t, Q.nggak1, Q.sekuat + 0.3);
  const wDrop = ae.in(t, Q.kuat - 0.3, Q.kuat + 0.04);
  return (
    <g>
      <WallBlob uid="wallE" x={2080} y={4640} w={1240} h={980} color="#DCE5DA" q={ae.ease(t, e0 - 0.2, e0 + 0.5)} seed={9} />
      <HandLabel uid="y2025" x={1760} y={4040} anchor="middle" text="2025" q={ae.ease(t, Q.n2025 - 0.05, Q.n2025 + 0.45)} size={120} color={BNK.accent} under={ae.ease(t, Q.n2025 + 0.4, Q.n2025 + 0.7)} />
      <SourceLine uid="src25" x={2050} y={4130} text="meta-analisis · Ghibellini & Meier (2025)" q={ae.ease(t, Q.peneliti, Q.peneliti + 0.9)} size={30} />
      {PAPERS.map((p, i) => {
        const at = i < 6 ? TR.ce[0] + 0.6 + i * 0.12 : Q.menggabungkan + (i - 6) * 0.07;
        const q = ae.out(t, at, at + 0.8);
        if (q <= 0) return null;
        const arc = Math.sin(q * Math.PI) * -80;
        const x = lerp(p.fx, p.x, q), y = lerp(p.fy, p.y, q) + arc;
        const r = lerp(p.r + (i % 2 ? 50 : -50), p.r, ae.out(t, at, at + 0.85)) + wob(t, at + 0.5, 4, 1.6, 4);
        return <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><PaperMini seed={p.seed} s={0.92} tint={[BNK.sky, BNK.mustard, BNK.rose, BNK.olive][i % 4]} /></g>;
      })}
      <HandLabel uid="pul" x={2140} y={4790} anchor="middle" text="puluhan studi" q={ae.ease(t, Q.studi - 0.1, Q.studi + 0.5)} size={56} under={ae.ease(t, Q.studi + 0.4, Q.studi + 0.7)} />
      <Ink d={`M ${E.cx - 420} ${E.floor} L ${E.cx + 560} ${E.floor + 2}`} q={ae.ease(t, e0, e0 + 0.7)} w={4.5} />
      <Person look={CAST.researcher} pose={wulanPose(t)} t={t} x={WULAN.x} y={WULAN.y} s={WULAN.s} uid="wulan" seed={WULAN.seed}
        draw={ae.ease(t, TR.ce[0] + 0.4, TR.ce[0] + 1.2)} fill={ae.ease(t, TR.ce[0] + 1.0, TR.ce[0] + 1.4)} />
      {/* the balance */}
      <Balance uid="bal" x={SCALE.x} y={SCALE.y} draw={ae.ease(t, Q.ternyata - 0.05, Q.ternyata + 0.7)} fill={ae.ease(t, Q.ternyata + 0.4, Q.ternyata + 0.8)} tilt={tilt}
        left={leftDrop > 0 ? (
          <g transform={`translate(0 ${(1 - leftDrop) * -260}) scale(${deflate})`}>
            <path d={`M -70 -8 L 70 -8 L 62 -110 L -62 -110 Z`} fill={BNK.paperLite} stroke={BNK.ink} strokeWidth={5} strokeLinejoin="round" />
            <path d="M -40 -64 C -44 -96 -6 -100 0 -82 C 8 -102 46 -94 40 -64 C 52 -50 34 -28 0 -36 C -34 -28 -52 -50 -40 -64 Z" fill="#E9A3A6" stroke={BNK.ink} strokeWidth={4} />
            <text x={0} y={-118} textAnchor="middle" fontFamily="'Btn Head', sans-serif" fontSize={34} fill={BNK.ink}>INGATAN</text>
          </g>
        ) : undefined}
        right={wDrop > 0 ? (
          <g transform={`translate(0 ${(1 - wDrop) * -700}) scale(${1 + 0.08 * wob(t, Q.kuat + 0.04, 1, 2.2, 5)} ${1 - 0.08 * wob(t, Q.kuat + 0.04, 1, 2.2, 5)})`}>
            <Weight q={1} label="DORONGAN" w={210} h={150} />
          </g>
        ) : undefined} />
      <Burst x={SCALE.x + 300} y={SCALE.y - 430 + 300 * Math.sin((24 * Math.PI) / 180) + 160} q={seg(t, Q.kuat + 0.04, Q.kuat + 0.6)} r={140} n={5} a0={Math.PI * 1.5} spread={2.4} />
      <HandLabel uid="lemah" x={1790} y={5150} anchor="middle" text="nggak sekuat itu" q={ae.ease(t, Q.sekuat, Q.diceritain + 0.4)} size={46} color="#6B625A" />
      <HandLabel uid="kuat" x={2400} y={5110} anchor="middle" text="terbukti kuat!" q={ae.ease(t, Q.terbukti, Q.kuat + 0.4)} size={52} color={BNK.accent} under={ae.ease(t, Q.kuat + 0.3, Q.kuat + 0.6)} />
      <HandLabel uid="balik" x={2250} y={SCALE.y + 66} anchor="middle" text="buat balik & nyelesaiin" q={ae.ease(t, Q.dorongan + 0.2, Q.nyelesaikan + 0.5)} size={42} />
    </g>
  );
};

// =====================================================================================================
// F — the brain sends an invoice
// =====================================================================================================
const BR = {ingat: Q.bukan1 + 0.3, x: Q.ngingetin, toss: Q.ngingetin + 0.5, pull: Q.otakmu1 + 0.1, show: Q.nagih};
const brainPose = (t: number): BrainPose => {
  const up = ae.back(t, BR.ingat - 0.2, BR.ingat + 0.2) * (1 - ae.in(t, BR.toss, BR.toss + 0.3));
  const toss = ae.antic(t, BR.toss - 0.05, BR.toss + 0.35) * (1 - ae.ease(t, BR.toss + 0.4, BR.toss + 0.8));
  const reach = ae.ease(t, BR.pull, BR.pull + 0.4) * (1 - ae.ease(t, BR.pull + 0.4, BR.show - 0.1));
  const show = ae.back(t, BR.show - 0.15, BR.show + 0.2);
  let hL: Pt = [-168, -96];
  hL = mix2(hL, [-240, -340], up);
  hL = mix2(hL, [-120, -420], toss * 0.6);
  // taps on the invoice ("nagih")
  const taps = [0.25, 0.55, 0.85].map((o) => Math.max(0, Math.sin(Math.PI * seg(t, Q.nagih + o, Q.nagih + o + 0.22))));
  const tap = Math.max(...taps) * show;
  hL = mix2(hL, [-40, -110 + tap * 26], show);
  let hR: Pt = [168, -96];
  hR = mix2(hR, [150, -330], reach);
  hR = mix2(hR, [124, -60], show);
  return {
    hands: {L: hL, R: hR}, point: {L: show > 0.5}, mood: t < BR.ingat ? 'neutral' : t < BR.x ? 'happy' : t < BR.pull ? 'shock' : t < BR.show ? 'smug' : 'stern',
    tilt: wob(t, BR.toss, 6, 1.4, 3) + show * -3, squash: 0.05 * Math.max(0, wob(t, BR.show, 1, 2, 4)), look: show > 0.5 ? [0, 0.3] : up > 0.4 ? [-0.8, -0.6] : [0, 0],
  };
};
const RegionF: React.FC<{t: number}> = ({t}) => {
  const f0 = TR.ef[0] + 0.35;
  const pose = brainPose(t);
  const up = ae.back(t, BR.ingat - 0.2, BR.ingat + 0.2);
  const tossQ = ae.in(t, BR.toss + 0.05, BR.toss + 0.75);
  const hL = pose.hands!.L!;
  const noteLocal: Pt = tossQ > 0 ? [lerp(-240, -480, tossQ), lerp(-380, 60, tossQ) - Math.sin(tossQ * Math.PI) * 220] : [hL[0], hL[1] - 50];
  const showQ = ae.back(t, BR.show - 0.15, BR.show + 0.2);
  const pulled = ae.ease(t, BR.pull + 0.3, BR.pull + 0.6);
  const orbit = (i: number): Pt => {
    const a = t * 0.35 + (i * Math.PI * 2) / 3;
    return [BRAIN.x + Math.cos(a) * 400, 2880 + Math.sin(a) * 140];
  };
  return (
    <g>
      <WallBlob uid="wallF" x={2060} y={3050} w={1240} h={1240} color="#EFD9D3" q={ae.ease(t, f0 - 0.2, f0 + 0.5)} seed={12} />
      <HandLabel uid="otakmu" x={1620} y={2520} text="otakmu" q={ae.ease(t, Q.otakmu0, Q.otakmu0 + 0.5)} size={84} under={ae.ease(t, Q.otakmu0 + 0.45, Q.otakmu0 + 0.75)} />
      <Ink d={`M ${BRAIN.x - 1000} ${BRAIN.y} L ${BRAIN.x + 600} ${BRAIN.y + 2}`} q={ae.ease(t, f0, f0 + 0.7)} w={4.5} />
      {['bab 2', 'email', 'cucian'].map((tx, i) => {
        const p = orbit(i);
        const q = ae.spring(t, Q.bukan1 + i * 0.12, 1.2) * (1 - ae.ease(t, TR.fg[1], TR.fg[1] + 0.3));
        return (
          <Bubble key={i} uid={`orb${i}`} x={p[0]} y={p[1]} r={62} q={q} t={t} seed={40 + i} rimW={4}>
            <text x={0} y={12} textAnchor="middle" fontFamily="'Btn Hand', cursive" fontWeight={700} fontSize={32} fill={BNK.ink}>{tx}</text>
          </Bubble>
        );
      })}
      <BrainBuddy look={CAST.brain} pose={pose} t={t} x={BRAIN.x} y={BRAIN.y} s={BRAIN.s} uid="brainF" seed={BRAIN.seed}
        draw={ae.ease(t, Q.otakmu0 - 0.2, Q.otakmu0 + 0.5)} fill={ae.ease(t, Q.otakmu0 + 0.3, Q.otakmu0 + 0.7)}
        holdR={pulled > 0 ? <g transform={`translate(${lerp(-10, -100, showQ)} ${lerp(-40, 50, showQ)}) scale(${lerp(0.4, 0.84, ae.out(t, BR.pull + 0.3, BR.show + 0.25))})`}><Invoice q={pulled} rot={lerp(20, -4, showQ)} /></g> : undefined} />
      {/* the INGAT! reminder: raised, crossed out, tossed */}
      {up > 0.02 && tossQ < 1 && (
        <g transform={`translate(${BRAIN.x + noteLocal[0] * BRAIN.s} ${BRAIN.y + noteLocal[1] * BRAIN.s}) rotate(${-8 + tossQ * 260}) scale(${cl(up) * (1 - tossQ * 0.4)})`}>
          <path d={rectD(-80, -80, 160, 150)} fill={NOTE_YELLOW} stroke={BNK.ink} strokeWidth={5} strokeLinejoin="round" />
          <text x={0} y={10} textAnchor="middle" fontFamily="'Btn Head', sans-serif" fontSize={46} fill={BNK.ink}>INGAT!</text>
          <RedX x={0} y={-4} r={60} q={ae.ease(t, BR.x, BR.x + 0.35)} />
        </g>
      )}
      <HandLabel uid="ngingetin" x={1580} y={2660} text="bukan ngingetin..." q={ae.ease(t, Q.bukan1, Q.ngingetin + 0.5)} size={50} color="#6B625A" />
      <BigWord x={2230} y={2560} text="NAGIH!" q={ae.back(t, Q.nagih, Q.nagih + 0.35)} size={110} color={BNK.accent} rot={-6} />
    </g>
  );
};

// =====================================================================================================
// G — the plan
// =====================================================================================================
const PLAN = [
  {text: 'rencana:', a: TR.fg[1] - 0.45, b: TR.fg[1] + 0.35, color: BNK.accent},
  {text: 'besok 08.00', a: Q.kapan - 0.05, b: Q.gimana + 0.05},
  {text: 'kerjain bab 2', a: Q.gimana + 0.05, b: Q.ngerjainnya - 0.05},
  {text: 'di meja belajar', a: Q.ngerjainnya - 0.05, b: Q.ngerjainnya + 0.62},
];
const PEN_IN = [TR.fg[1] - 0.9, TR.fg[1] - 0.45] as const, PEN_OUT = [PLAN[3].b + 0.05, PLAN[3].b + 0.5] as const;
// between the heading and "kapan" the pen taps three bullet points on the words
const TAPS = [Q.tulis0, Q.rencana + 0.1, Q.spesifik];
const TAP_LINE = [2, 1, 0]; // bottom → top, so the pen ends where line 1 starts
const PEN_REST = [PLAN[0].b + 0.05, Q.penelitian + 0.2, TAPS[0] - 0.35] as const; // out of the way while the 2011 badge lands
const RegionG: React.FC<{t: number}> = ({t}) => {
  const g0 = TR.fg[0] + 0.35;
  const padD = ae.ease(t, TR.fg[0] + 0.45, TR.fg[0] + 1.05), padF = ae.ease(t, TR.fg[1] - 0.2, TR.fg[1] + 0.3);
  const lq = (i: number) => ae.ease(t, PLAN[i].a, PLAN[i].b);
  let cur = 0;
  for (let i = 0; i < PLAN.length; i++) if (t >= PLAN[i].a - 0.15) cur = i;
  const tipL = padTip(NOTE.size, cur, lq(cur), PLAN[cur].text, 0.1);
  const writing = t < PLAN[0].b + 0.05 || t >= PLAN[1].a - 0.15;
  const writeTip: Pt = [NOTE.x + tipL[0] + Math.sin(t * 2 * Math.PI * 4) * 3, NOTE.y + tipL[1] + Math.sin(t * 2 * Math.PI * 3) * 2];
  // bullet taps: the tip hops to each bullet dot (left margin of lines 1..3)
  const bulletPt = (i: number): Pt => [NOTE.x - NOTE.size / 2 + NOTE.size * 0.045, NOTE.y - NOTE.size / 2 + NOTE.size * 0.22 + (i + 1) * NOTE.size * 0.19 - NOTE.size * 0.03];
  const head = padTip(NOTE.size, 0, 1, PLAN[0].text, 0.1);
  let tapTip: Pt = [NOTE.x + head[0], NOTE.y + head[1]];
  TAPS.forEach((tt, i) => { tapTip = mix2(tapTip, bulletPt(TAP_LINE[i]), ae.ease(t, tt - 0.3, tt)); });
  tapTip = [tapTip[0], tapTip[1] - 18 * TAPS.reduce((m, tt) => Math.max(m, Math.sin(Math.PI * seg(t, tt - 0.3, tt))), 0)];
  const restQ = ae.ease(t, PEN_REST[0], PEN_REST[0] + 0.4) * (1 - ae.ease(t, PEN_REST[2], PEN_REST[2] + 0.3));
  const tipW: Pt = writing ? writeTip : mix2(tapTip, [NOTE.x + 330, NOTE.y + 420], restQ);
  const penIn = ae.out(t, PEN_IN[0], PEN_IN[1]) * (1 - ae.in(t, PEN_OUT[0], PEN_OUT[1]));
  const tip = mix2([2400, 1700], tipW, penIn);
  const badge = ae.back(t, Q.penelitian - 0.05, Q.penelitian + 0.35);
  const badgeYear = ae.back(t, Q.n2011 - 0.05, Q.n2011 + 0.3);
  const check = ae.ease(t, Q.tenang - 0.2, Q.tenang + 0.3);
  return (
    <g>
      <WallBlob uid="wallG" x={1700} y={1000} w={1000} h={1260} color="#F1E2BE" q={ae.ease(t, g0 - 0.2, g0 + 0.5)} seed={15} />
      <HandLabel uid="kabar" x={1235} y={320} text="kabar baik!" q={ae.ease(t, Q.kabar + 0.05, Q.kabar + 0.55)} size={76} color={BNK.olive} under={ae.ease(t, Q.kabar + 0.5, Q.kabar + 0.8)} />
      <HandLabel uid="cara" x={1235} y={410} text="cara nenangin tagihan:" q={ae.ease(t, Q.nenangin - 0.5, Q.tagihan + 0.5)} size={56} />
      {/* a light bulb ("kabar baik") drawn in the gap the camera glides through */}
      <Sketch uid="bulb" x={2000} y={2130} draw={ae.ease(t, TR.fg[0] + 0.05, TR.fg[0] + 0.75)} fill={ae.ease(t, TR.fg[0] + 0.5, TR.fg[0] + 0.9)} box={[-160, 160, -330, 10]} parts={[
        {k: 'glass', ord: 0, fill: BNK.mustard, shade: true, d: 'M -44 -80 C -50 -120 -110 -150 -110 -215 C -110 -280 -60 -320 0 -320 C 60 -320 110 -280 110 -215 C 110 -150 50 -120 44 -80 Z',
          lines: ['M -22 -84 L -14 -170 L 0 -150 L 14 -170 L 22 -84']},
        {k: 'base', ord: 0.6, fill: BNK.grey, d: 'M -46 -80 L 46 -80 L 42 -18 Q 0 4 -42 -18 Z', lines: ['M -44 -60 L 44 -60', 'M -43 -40 L 43 -40']},
        {k: 'rays', ord: 1, d: 'M -150 -250 L -190 -270 M -160 -180 L -205 -175 M 150 -250 L 190 -270 M 160 -180 L 205 -175 M 0 -345 L 0 -390 M -90 -320 L -115 -355 M 90 -320 L 115 -355', lw: 7},
      ]} />
      <StickyPad uid="plan" x={NOTE.x} y={NOTE.y} size={NOTE.size} rot={-2} draw={padD} fill={padF}
        lines={PLAN.map((p, i) => ({text: p.text, q: lq(i), color: p.color, under: i === 1 ? ae.ease(t, Q.kapan + 0.3, Q.kapan + 0.6) : 0}))}
        ruled={ae.ease(t, TR.fg[0] + 0.9, TR.fg[1] + 0.2)} bullets={[0, 1, 2].map((ln) => seg(t, TAPS[TAP_LINE.indexOf(ln)] - 0.02, TAPS[TAP_LINE.indexOf(ln)] + 0.5))} />
      <HandLabel uid="kapan" x={1838} y={NOTE.y - 40} text="kapan?" q={ae.ease(t, Q.kapan - 0.05, Q.kapan + 0.35)} size={44} color={BNK.accent} />
      <HandLabel uid="gimana" x={1838} y={NOTE.y + 56} text="gimana?" q={ae.ease(t, Q.gimana - 0.05, Q.gimana + 0.35)} size={44} color={BNK.accent} />
      {/* 2011 badge + source */}
      {badge > 0.01 && (
        <g transform={`translate(1890 570) rotate(${-10 + (1 - badge) * 20}) scale(${badge})`}>
          <circle r={96} fill={BNK.teal} stroke={BNK.ink} strokeWidth={5} />
          <circle r={80} fill="none" stroke={BNK.paperLite} strokeWidth={3} strokeDasharray="6 8" />
          <text x={0} y={-8} textAnchor="middle" fontFamily="'Btn Hand', cursive" fontWeight={700} fontSize={30} fill={BNK.paperLite}>penelitian</text>
          <g transform={`translate(0 24) scale(${badgeYear}) translate(0 -24)`}><text x={0} y={42} textAnchor="middle" fontFamily="'Btn Head', sans-serif" fontSize={58} fill={BNK.paperLite}>2011</text></g>
          {badgeYear < 1 && <text x={0} y={48} textAnchor="middle" fontFamily="'Btn Head', sans-serif" fontSize={58} fill={BNK.paperLite} opacity={1 - cl(badgeYear * 3)}>?</text>}
        </g>
      )}
      <SourceLine uid="src11" x={NOTE.x} y={NOTE.y + 330} text="Masicampo & Baumeister (2011)" q={ae.ease(t, Q.n2011 + 0.3, Q.n2011 + 1.1)} size={30} />
      <g transform={`translate(1930 1460) rotate(${9 + wiggle(t, 0.3, 1.5, 4)})`}>
        <Invoice q={ae.ease(t, TR.fg[0] + 0.6, TR.fg[0] + 1.0)} s={0.62} />
      </g>
      {check > 0 && <Ink d={`M ${NOTE.x + 120} ${NOTE.y + 150} L ${NOTE.x + 160} ${NOTE.y + 192} L ${NOTE.x + 236} ${NOTE.y + 90}`} q={check} w={12} c={BNK.olive} />}
      {penIn > 0.001 && <PenArm uid="pen" tip={tip} J={[tip[0] + 640, tip[1] + 820]} t={t} skin={CAST.writer.skin} sleeve={CAST.writer.sleeve} scale={2.1} />}
      <BigWord x={1450} y={1560} text="LEBIH TENANG" q={ae.back(t, Q.tenang - 0.05, Q.tenang + 0.35)} size={100} color={BNK.teal} />
      <NightDoodles x={1640} y={40} q={ae.ease(t, Q.pikiranmu, Q.tenang + 0.3)} s={1.2} t={t} />
    </g>
  );
};

// =====================================================================================================
// the world
// =====================================================================================================
const STAINS: Array<[number, number, number]> = [
  [1300, 300, 300], [-100, 1900, 280], [1300, 2100, 260], [-120, 4200, 300], [1250, 4300, 280], [1500, 6000, 300], [2600, 2000, 260], [2700, 4700, 280], [400, 6300, 260],
];
const BOX = {
  A: [-250, 300, 1300, 1800] as Box, B: [-350, 1650, 1500, 3700] as Box, C: [-100, 3700, 1550, 6100] as Box, E: [1300, 3850, 2700, 6000] as Box,
  F: [1350, 2300, 2750, 3700] as Box, G: [950, -100, 2400, 1700] as Box,
};
const World: React.FC<{t: number}> = ({t}) => {
  const cam = camera(t);
  const v = (b: Box) => visible(cam, b);
  const arrowQ = (tr: readonly [number, number], k = 0) => io(t, tr[0] - 0.12 + k, tr[1] - 0.12);
  const arrow = (P: [Pt, Pt, Pt, Pt], q: number, c?: string) => {
    if (q <= 0) return null;
    const e = bez(...P, 1);
    return <Arrow d={bezD(...P)} q={q} end={e.p} dir={e.a} c={c} />;
  };
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(540 960) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
        <rect x={-3000} y={-3000} width={9000} height={12000} fill={BNK.paper} />
        <Stains items={STAINS} seed={4} />
        {v(BOX.B) && <RegionB t={t} />}
        {v(BOX.C) && <RegionC t={t} />}
        {v(BOX.E) && <RegionE t={t} />}
        {v(BOX.F) && <RegionF t={t} />}
        {v(BOX.A) && <RegionA t={t} />}
        {v(BOX.G) && <RegionG t={t} />}
        {arrow(L_AB, arrowQ(TR.ab))}
        {arrow(L_BC, arrowQ(TR.bc))}
        {arrow(L_CE, arrowQ(TR.ce), BNK.accent)}
        {arrow(L_EF, arrowQ(TR.ef))}
        {arrow(L_FG, arrowQ(TR.fg))}
        {(v(BOX.A) || v(BOX.G)) && <Thoughts t={t} />}
      </g>
    </svg>
  );
};

// =====================================================================================================
// episode
// =====================================================================================================
export const TugasBelumSelesaiEpisode: React.FC = () => {
  useBatinFonts();
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  const srcQ = ae.ease(t, END + 0.1, END + 0.6);
  return (
    <AbsoluteFill style={{background: BNK.paper, overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/batin.mp3" words={C.words} music="audio/music/batin.wav" bed={0.4} duck={0.14} sfx={BATIN_SFX} />}
      <MotionBlur t={t} active={within(t, BLUR)} samples={10} shutter={0.8} render={(tt) => <World t={tt} />} />
      <TitleBand t={t} lines={['KENAPA TUGAS YANG', 'BELUM SELESAI', 'TERUS KEPIKIRAN?']} inAt={-0.6} outAt={Q.justru0 + 0.7} top={110} size={94} hl="BELUM SELESAI" />
      <TitleBand t={t} lines={['CATAT DULU,', 'BARU TIDUR.']} inAt={END - 0.3} outAt={1e9} top={120} size={112} hl="CATAT" />
      <Caption t={t} pages={PAGES} y={1652} />
      {srcQ > 0 && (
        <div style={{position: 'absolute', left: 64, right: 64, top: 1700, textAlign: 'center', fontFamily: "'Btn Text', sans-serif", fontWeight: 800, fontSize: 28, color: '#7D746A',
          opacity: srcQ, transform: `translateY(${(1 - srcQ) * 12}px)`}}>
          Sumber: Zeigarnik (1927) · Masicampo & Baumeister (2011) · Ghibellini & Meier (2025)
        </div>
      )}
    </AbsoluteFill>
  );
};

// ===================================================================== SFX (audio/sfx/batin/<name>.wav)
const sx = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/batin/${name}.wav`, vol});
export const BATIN_SFX: Sfx[] = [
  // A — night, bubbles
  sx(0.05, 'pen', 0.3), sx(Q.tidur0 + 0.05, 'tick', 0.3), sx(Q.kepikiran, 'bubble', 0.45), sx(Q.kelar - 0.05, 'bubble', 0.4),
  sx(Q.udah0, 'pop', 0.25), sx(Q.belum1 - 0.05, 'ding', 0.35), 
  // B — café
  sx(TR.ab[0] + 0.4, 'whoosh', 0.38), sx(Q.n1920, 'scribble', 0.3), sx(Q.kafe - 0.3, 'bell', 0.42), sx(Q.berlin + 0.05, 'pop', 0.35),
  sx(Q.bluma, 'scribble', 0.28), sx(Q.pelayan, 'cup', 0.4),
  sx(Q.semua, 'bubble', 0.32), sx(Q.pesanan + 0.05, 'bubble', 0.3),
  sx(Q.dibayar1, 'ding', 0.38), sx(Q.lupa, 'pop', 0.4), sx(Q.lupa + 0.2, 'pop', 0.32), 
  sx(Q.dari, 'ding', 0.32),
  // C — experiment
  sx(TR.bc[0] + 0.4, 'whoosh', 0.36), sx(Q.eksperimen, 'pen', 0.3), sx(Q.tugas2, 'page', 0.32), 
  sx(CUT_AT, 'scribble', 0.42), sx(Q.dipotong1, 'pop', 0.32),
  sx(Q.gampang + 0.05, 'bubble', 0.35), sx(Q.efek0, 'ding', 0.45), sx(Q.tunggu, 'pop', 0.38),
  // E — 2025
  sx(TR.ce[0] + 0.4, 'whoosh', 0.36), sx(Q.n2025, 'scribble', 0.3), sx(Q.menggabungkan + 0.05, 'page', 0.38), sx(Q.puluhan + 0.1, 'page', 0.32),
  sx(Q.ingatannya + 0.12, 'pop', 0.3), sx(Q.sekuat, 'tick', 0.3),
  sx(Q.kuat + 0.04, 'stamp', 0.5), 
  // F — the brain
  sx(TR.ef[0] + 0.4, 'whoosh', 0.36), sx(Q.otakmu0 + 0.05, 'pop', 0.32), sx(BR.ingat, 'pop', 0.3), sx(BR.x, 'scribble', 0.36), 
  sx(BR.pull + 0.3, 'page', 0.34), sx(Q.nagih, 'dong', 0.38), sx(Q.nagih + 0.28, 'tick', 0.4), sx(Q.nagih + 0.88, 'tick', 0.4),
  // G — the plan
  sx(TR.fg[0] + 0.4, 'whoosh', 0.36), sx(Q.kabar + 0.1, 'chime', 0.36), sx(Q.tagihan + 0.2, 'page', 0.3),
  sx(Q.n2011, 'pop', 0.38), sx(PLAN[0].a, 'scribble', 0.36), sx(Q.kapan, 'scribble', 0.36), sx(Q.gimana + 0.1, 'scribble', 0.34), 
  sx(DRIFT[0] + 0.6, 'bubble', 0.3), sx(Q.tenang, 'chime', 0.45),
  // A — bedtime
  sx(TR.ga[0] + 0.4, 'whoosh', 0.3), sx(Q.tulis1 + 0.05, 'bubble', 0.34), sx(WRITE[0], 'scribble', 0.36), 
  sx(Q.biar - 0.02, 'tick', 0.45), sx(Q.tahu, 'bubble', 0.38), sx(Q.dicatat, 'stamp', 0.55), sx(END - 0.2, 'dong', 0.4),
];
