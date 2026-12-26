// REFERENCE DEMO (Kreatorlab Motion Graphics v1.15) — read for structure only: scenes, ground-anchored camera moves, word-pinned beats,
// pose sequencing, SFX cues. Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo
// workspace, so a few imports differ from the starter: `makeCues({method, duration, words})` ≈ the starter's `at()/endOf()`
// from src/lib/words.ts (this file asserts word indices with W(i, 'word') instead — in a buyer film use at('phrase', n)),
// and `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// This episode is PORTRAIT only (its camera centres on x 540). For landscape pass the frame width to the camera helpers
// (gcamTransform(cam, G, fr.W), viewX(cam, m, fr.W)), size the SVG to the frame, move the equation lane above the world
// and the caption under the floor line, and widen every station — see STYLES.md ANGKA → Landscape and styles/angka/demo.tsx.
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import wordsFile from './words.json';
import {makeCues} from '../../lib/cues';
import {lerp, pagesFor, StyleFonts, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {
  add, ARMS, Caption, clamp01, dentAt, eio, ein, eout, fall, Figure, groundPath, Hook, Impact, land, lerpP, lidAt, lin, mk, mkAbs, NGK, Num, NUM, P, Pose,
  pop, popIO, Puff, RIG, runCycle, Shadow, stand, useNgkFonts,
  bump, crouch, gcam, gcamTransform, headOf, hipOn, jump, kf, Seg, seq, shoulder, sio, sit, viewX,
} from '../../styles/angka/kit';
import {
  Barrier, Basket, basketSpot, Block, BLOCK, Calculator, calcKey, Check, Critter, Door, EqLane, FloorRuler, LaneState, Lock, Machine, MACH, Pedestal,
  ProfGear, RuleSign, Stamp, Sweat, TitleWords,
} from '../../styles/angka/props';

// ANGKA full episode — "Kenapa nggak boleh bagi 0?" (71.8 s VO). Garis, the teal stick figure, lives on an off-white
// number-line floor: he types 6 ÷ 0 by jumping on a giant calculator (ERROR, the calculator sulks), deals six blocks into
// two "( )" baskets (6 ÷ 2 = 3), spins the ÷ revolving door into × (3 × 2 = 6), then builds "? × 0 = 6" into a × 0 press:
// 1, 100 and a giant 1.000.000 all come out as tiny zeros; the 6 gets a padlock; for 0 ÷ 0 every number fits, a crowd
// of numbers jams the press; mathematicians agree, a TIDAK TERDEFINISI stamp, the "dilarang" sign is crossed out, and
// Garis puts a barrier in front of ÷ 0 and sits on it. Bottom band: the floor ruler + the equation lane + captions.

type RawWord = {word: string; start: number; end: number};
const VO_END = 71.81;
const C = makeCues({method: 'angka words.json (array)', duration: VO_END, words: (wordsFile as RawWord[]).map((w, i) => ({i, ...w}))});
export const ANGKA_DURATION = C.duration + 1.2;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
/** start of word i, asserting its text (a changed words.json fails loudly) */
const W = (i: number, w: string) => {
  const x = C.words[i];
  if (!x || norm(x.word) !== norm(w)) throw new Error(`angka word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};
const T = {
  coba: W(0, 'coba'), ketik: W(1, 'ketik'), six0: W(2, '6'), zero0: W(4, '0'), kalk: W(6, 'kalkulator'), hasil: W(7, 'hasilnya'), error: W(8, 'error'),
  kalk2: W(9, 'kalkulatornya'), ngambek: W(10, 'ngambek'), kenapa: W(11, 'kenapa'), sih: W(12, 'sih'), nggak0: W(13, 'nggak'), boleh: W(14, 'boleh'),
  bagi0: W(15, 'bagi'), zeroQ: W(16, '0'), kita: W(17, 'kita'), mulai: W(18, 'mulai'), gampang: W(21, 'gampang'),
  six1: W(22, '6'), div1: W(23, 'dibagi'), two0: W(24, '2'), artinya: W(25, 'artinya'), six2: W(26, '6'), rata: W(28, 'rata'), two1: W(30, '2'),
  kelompok: W(31, 'kelompok'), masing: W(32, 'masing-masing'), dapet: W(33, 'dapet'), three0: W(34, '3'),
  cek: W(35, 'cek'), baliknya: W(36, 'baliknya'), three1: W(37, '3'), kali0: W(38, 'kali'), two2: W(39, '2'), balik: W(40, 'balik'), jadi0: W(42, 'jadi'),
  six3: W(43, '6'), cocok: W(44, 'cocok'), pembagian: W(45, 'pembagian'), itu0: W(46, 'itu'), cuma: W(47, 'cuma'), perkalian: W(48, 'perkalian'), dibalik: W(50, 'dibalik'),
  nah: W(51, 'nah'), six4: W(53, '6'), div3: W(54, 'dibagi'), zero1: W(55, '0'), cari: W(57, 'cari'), angka0: W(58, 'angka'), dikali0: W(61, 'dikali'),
  zero2: W(62, '0'), hasilnya: W(63, 'hasilnya'), six5: W(64, '6'), coba1: W(65, 'coba'), one0: W(66, '1'), one1: W(67, '1'), kali1: W(68, 'kali'),
  zero3: W(69, '0'), zero4: W(70, '0'), hundred: W(71, '100'), kali2: W(72, 'kali'), zero5: W(73, '0'), tetap: W(74, 'tetap'), zero6: W(75, '0'),
  million: W(76, '1.000.000'), kali3: W(77, 'kali'), zero7: W(78, '0'), masih: W(79, 'masih'), zero8: W(80, '0'), juga: W(81, 'juga'),
  angka1: W(82, 'angka'), sebesar: W(83, 'sebesar'), apa: W(84, 'apa'), dikali1: W(87, 'dikali'), zero9: W(88, '0'), hilang: W(89, 'hilang'),
  jadi1: W(90, 'jadi'), nggak1: W(91, 'nggak'), ada0: W(92, 'ada'), satu: W(93, 'satu'), pun1: W(94, 'pun'), yang2: W(96, 'yang'), bisa: W(97, 'bisa'),
  jadi2: W(99, 'jadi'), six6: W(100, '6'),
  terus: W(101, 'terus'), zeroA: W(102, '0'), div4: W(103, 'dibagi'), zeroB: W(104, '0'), gimana: W(105, 'gimana'), kebalikan: W(108, 'kebalikannya'),
  semua: W(109, 'semua'), cocok1: W(111, 'cocok'), one2: W(112, '1'), kali4: W(113, 'kali'), zeroC: W(114, '0'), zeroD: W(115, '0'), five: W(116, '5'),
  kali5: W(117, 'kali'), zeroE: W(118, '0'), zeroF: W(119, '0'), kebanyakan: W(120, 'kebanyakan'), jawaban0: W(121, 'jawaban'), sama: W(122, 'sama'),
  jawaban1: W(127, 'jawaban'), makanya: W(128, 'makanya'), matematikawan: W(129, 'matematikawan'), sepakat: W(130, 'sepakat'), bagi1: W(131, 'bagi'),
  zeroG: W(132, '0'), nggak3: W(134, 'nggak'), terdefinisi: W(135, 'terdefinisi'), bukan: W(136, 'bukan'), dilarang: W(137, 'dilarang'),
  iseng: W(140, 'iseng'), tapi: W(141, 'tapi'), pertanyaan: W(143, 'pertanyaannya'), sendiri: W(144, 'sendiri'), nggak4: W(145, 'nggak'),
  punya: W(146, 'punya'), jawaban2: W(147, 'jawaban'),
};
const PAGES = pagesFor(C.words, 4, 22);
const K = NGK;
type P2 = [P, P];
const lp2 = (a: P2, b: P2, q: number): P2 => [lerpP(a[0], b[0], q), lerpP(a[1], b[1], q)];
const qbez = (a: P, c: P, b: P, q: number): P => {
  const u = 1 - q;
  return [u * u * a[0] + 2 * u * q * c[0] + q * q * b[0], u * u * a[1] + 2 * u * q * c[1] + q * q * b[1]];
};
const arc = (a: P, b: P, apexY: number, q: number): P => qbez(a, [(a[0] + b[0]) / 2, 2 * apexY - (a[1] + b[1]) / 2], b, q);

// ===================================================================== world layout
const G = 1180; // ground line (world y)
const CX = 540; // calculator
const X2 = 2100; // 6 ÷ 2 set
const X4 = 3700; // × 0 press set
const X7 = 5000; // finale set
const CTOP = G - 900;
const K6 = calcKey(CX, G, '6'), KD = calcKey(CX, G, '÷'), K0 = calcKey(CX, G, '0'), KE = calcKey(CX, G, '=');

const IMPACTS: Impact[] = [
  {t: 6.45, x: 1040, amp: 5, w: 90},
  {t: T.six1, x: X2 - 360, amp: 16, w: 170}, {t: 11.63, x: X2, amp: 6, w: 120}, {t: T.two0, x: X2 + 340, amp: 9, w: 150},
  {t: T.six4, x: X4 - 330, amp: 16, w: 170}, {t: T.div3, x: X4 - 110, amp: 6, w: 120}, {t: T.zero1, x: X4 + 110, amp: 10, w: 150},
  {t: T.zero2, x: X4, amp: 18, w: 260}, {t: T.million, x: X4, amp: 22, w: 300}, {t: T.zero7, x: X4, amp: 10, w: 260},
  {t: T.zeroB, x: X4 + 560, amp: 6, w: 140}, {t: T.zeroG, x: X7 + 130, amp: 14, w: 220}, {t: 69.4, x: X7 + 125, amp: 6, w: 200},
];
const dent = (x: number, t: number) => dentAt(x, t, [], IMPACTS);
const gy = (x: number, t: number) => G + dent(x, t);

// ===================================================================== camera (ground-anchored)
const CAM = (t: number) =>
  gcam(t, {x: 560, s: 0.94, gs: 1180}, [
    {from: 0.2, to: 0.9, x: 600, s: 1.05},
    {from: 2.1, to: 2.9, x: 600, s: 1.0},
    {from: 3.6, to: 4.1, x: 580, s: 1.1},
    {from: 5.5, to: 6.3, x: 680, s: 0.96},
    {from: 6.9, to: 8.2, x: X2 + 20, s: 0.9},
    {from: 8.2, to: 9.1, x: X2 - 120, s: 1.25},
    {from: 10.3, to: 10.95, x: X2 + 20, s: 0.9},
    {from: 13.9, to: 14.9, x: X2 + 90, s: 0.86},
    {from: 18.0, to: 18.8, x: X2 + 100, s: 0.94},
    {from: 21.6, to: 22.2, x: X2 - 230, s: 1.15},
    {from: 22.6, to: 23.3, x: X2 + 60, s: 0.92},
    {from: 24.95, to: 26.1, x: X4 - 180, s: 1.2},
    {from: 27.75, to: 28.7, x: X4 + 60, s: 0.86},
    {from: 31.3, to: 31.9, x: X4 - 110, s: 1.2},
    {from: 33.7, to: 34.3, x: X4 + 310, s: 1.2},
    {from: 34.4, to: 34.95, x: X4 - 110, s: 1.2},
    {from: 35.95, to: 36.5, x: X4 + 310, s: 1.2},
    {from: 36.75, to: 37.3, x: X4, s: 0.72},
    {from: 39.2, to: 39.8, x: X4 + 60, s: 0.9},
    {from: 40.3, to: 40.9, x: X4 + 40, s: 0.86},
    {from: 44.1, to: 45.0, x: X4 + 470, s: 1.4},
    {from: 47.55, to: 48.4, x: X4 + 60, s: 0.86},
    {from: 53.2, to: 53.8, x: X4 - 110, s: 1.2},
    {from: 54.6, to: 55.15, x: X4 + 310, s: 1.2},
    {from: 55.3, to: 55.82, x: X4 - 110, s: 1.2},
    {from: 56.4, to: 56.95, x: X4 + 310, s: 1.2},
    {from: 57.4, to: 58.0, x: X4, s: 0.8},
    {from: 60.3, to: 61.6, x: X7 + 20, s: 1.2},
    {from: 67.8, to: 68.6, x: X7 + 30, s: 1.1},
    {from: 70.2, to: 72.9, x: X7 + 20, s: 1.14},
  ]);

// ===================================================================== calculator (scene 1)
const PRESS: Record<string, [number, number]> = {'6': [T.six0, 0.93], '÷': [1.12, 1.22], '0': [T.zero0, 2.2], '=': [T.hasil, 5.98]};
const pressOf = (id: string, t: number) => {
  const r = PRESS[id];
  return r ? eout(t, r[0] - 0.01, r[0] + 0.05) * (1 - eio(t, r[1], r[1] + 0.12)) : 0;
};
const calcHop = (t: number) => (t < 5.98 ? 0 : t < 6.2 ? 70 * eout(t, 5.98, 6.2) : 70 * (1 - ein(t, 6.2, 6.4)));
const calcSq = (t: number): [number, number] => {
  let sx = 1, sy = 1;
  for (const [at, amt] of [[T.hasil, 0.03], [T.error, 0.05], [6.4, 0.08]] as Array<[number, number]>) {
    const [a, b] = land(t, at, amt, 0.42);
    sx *= a; sy *= b;
  }
  const pre = eio(t, 5.8, 5.97) * (1 - eio(t, 5.97, 6.05));
  const str = bump(t, 5.98, 6.25);
  return [sx * (1 + 0.04 * pre - 0.03 * str), sy * (1 - 0.08 * pre + 0.06 * str)];
};
/** feet height on a calculator key (follows press, squash and hop) */
const fl = (id: string, t: number) => {
  const k = calcKey(CX, G, id);
  return G - (G - (k.top + 10 * pressOf(id, t))) * calcSq(t)[1] - calcHop(t);
};

// ===================================================================== scene 2/3 blocks
const DEAL0 = 15.55, DT = 0.23;
const BX_A = X2 + 215, BX_B = X2 + 500;
const stackSpot = (j: number): P => [X2 - 360 + (j % 2 ? 40 : -40), G - Math.floor(j / 2) * BLOCK];
const GX2 = X2 - 200, GD = X2 - 165; // Garis spots (dealing, door)
const handCatch: P = [GX2 + 15 + 8, G - RIG.hipH - RIG.sho - 96];
const RETURN_ORDER = [4, 5, 2, 3, 0, 1];
const doorAng = (t: number) => 180 * eout(t, T.kali0, T.kali0 + 0.45) + 180 * eout(t, T.dibalik, T.dibalik + 0.5);
const blockAt = (i: number, t: number): {p: P; r: number; s: number; vis: boolean} | null => {
  if (t < T.six2) return null;
  const j0 = 5 - i;
  const t0 = DEAL0 + i * DT;
  const spot = basketSpot(i % 2 ? BX_B : BX_A, G, Math.floor(i / 2));
  const k = RETURN_ORDER.indexOf(i);
  const t1 = T.balik + k * 0.13;
  const home = stackSpot(k);
  const sIn = pop(t, T.six2 + j0 * 0.03, 0.26);
  const sOut = 1 - ein(t, T.six3, T.six3 + 0.14);
  if (t >= T.six3 + 0.14) return null;
  if (t < t0) return {p: stackSpot(j0), r: 0, s: sIn, vis: true};
  if (t < t0 + 0.15) return {p: qbez(stackSpot(j0), [(stackSpot(j0)[0] + handCatch[0]) / 2, handCatch[1] - 90], handCatch, eout(t, t0, t0 + 0.15)), r: 0, s: 1, vis: true};
  if (t < t0 + 0.55) {
    const q = lin(t, t0 + 0.15, t0 + 0.55);
    return {p: arc(handCatch, spot, G - 640, q), r: 90 * q * (i % 2 ? 1 : -1), s: 1, vis: true};
  }
  if (t < t1) return {p: spot, r: 0, s: 1, vis: true};
  if (t < t1 + 0.45) {
    const q = lin(t, t1, t1 + 0.45);
    return {p: arc(spot, home, G - 660, q), r: -90 * q, s: 1, vis: true};
  }
  return {p: home, r: 0, s: sOut, vis: true};
};

// ===================================================================== scene 4–6: the × 0 press
const FEED = X4 - 420, GA = X4 - 520;
const FUN: P = [X4 + MACH.funnel.cx, G + MACH.funnel.top - 22];
type Feed = {n: string; size: number; color: string; cs: number; catchT?: number; throwT?: number; funnel: number; land: number; slam: number; out: number; pile: number; giant?: boolean; auto?: boolean; dx?: number};
const AUTO: Array<[string, number, string]> = [['7', 40.9, K.ink], ['42', 41.3, K.blue], ['999', 41.7, K.ink], ['12', 42.1, K.teal], ['2026', 42.5, K.ink], ['88', 42.9, K.blue], ['5.000', T.hilang, K.ink]];
const FEEDS: Feed[] = [
  {n: '1', size: 170, color: K.ink, cs: 110, catchT: T.one0, throwT: T.one1, funnel: 32.93, land: 33.02, slam: T.zero3, out: T.zero4, pile: 0},
  {n: '100', size: 140, color: K.blue, cs: 92, catchT: T.hundred, throwT: 35.18, funnel: 35.37, land: 35.43, slam: T.zero5, out: T.zero6, pile: 1},
  {n: '1.000.000', size: 170, color: K.ink, cs: 56, funnel: 38.12, land: 38.18, slam: T.zero7, out: T.zero8, pile: 2, giant: true},
  ...AUTO.map(([n, slam, color], k): Feed => ({n, size: 130, color, cs: n.length > 3 ? 72 : 96, funnel: slam - 0.24, land: slam - 0.14, slam, out: slam + 0.42, pile: 3 + k, auto: true, dx: [-20, 24, -8, 16, -26, 10, 0][k]})),
  {n: '1', size: 170, color: K.ink, cs: 110, catchT: T.one2, throwT: T.kali4, funnel: 54.42, land: 54.46, slam: T.zeroC, out: T.zeroD, pile: 10},
  {n: '5', size: 170, color: K.coral, cs: 110, catchT: T.five, throwT: T.kali5, funnel: 56.24, land: 56.27, slam: T.zeroE, out: T.zeroF, pile: 11},
];
const PILE: P[] = [[262, 0], [310, 0], [358, 0], [214, 0], [238, -56], [286, -56], [334, -56], [262, -112], [310, -112], [286, -168], [166, 0], [190, -56]];
const ramAt = (t: number) => {
  let r = 0;
  for (const f of FEEDS) {
    const d = f === FEEDS[0] ? f.slam - T.kali1 : Math.min(0.2, f.slam - f.land);
    r = Math.max(r, ein(t, f.slam - d, f.slam) * (1 - eio(t, f.slam + 0.08, f.slam + 0.36)));
  }
  const jam = eio(t, 58.6, 58.85) * (0.32 + 0.04 * Math.sin((t - 58.6) * Math.PI * 2 * 2.2));
  return Math.max(r, jam);
};
const ZERO_SIZE = 76;
const outZero = (f: Feed, t: number): {p: P; sx: number; sy: number} | null => {
  if (t < f.out) return null;
  const from: P = [X4 + 175, G - 46];
  const to: P = [X4 + PILE[f.pile][0], G + PILE[f.pile][1]];
  const ta = f.out + 0.34;
  const happy = 18 * bump(t, T.cocok1 + f.pile * 0.03, T.cocok1 + 0.3 + f.pile * 0.03);
  if (t < ta) {
    const q = lin(t, f.out, ta);
    return {p: arc(from, to, Math.min(from[1], to[1]) - 150, q), sx: lerp(0.6, 1, Math.min(1, q * 3)), sy: lerp(0.6, 1, Math.min(1, q * 3))};
  }
  const [sx, sy] = land(t, ta, 0.18, 0.4);
  return {p: [to[0], to[1] - happy], sx, sy};
};
/** hand-held / falling number outside the machine (world, behind the machine) */
const feedOutside = (f: Feed, t: number, g: Pose): {x: number; y: number; s: number; sx: number; sy: number} | null => {
  if (f.giant) return null;
  if (t > f.funnel + 0.12) return null;
  const held = (gg: Pose): P => [(gg.hands[0][0] + gg.hands[1][0]) / 2, (gg.hands[0][1] + gg.hands[1][1]) / 2 - 8];
  if (f.auto) {
    const t0 = f.funnel - 0.46;
    if (t < t0) return null;
    const top: P = [FUN[0] + (f.dx ?? 0), FUN[1]];
    if (t < f.funnel) return {x: lerp(top[0] + (f.dx ?? 0) * 3, top[0], lin(t, t0, f.funnel)), y: fall(t, t0, f.funnel, G - 1750, top[1]), s: lerp(1, 0.7, lin(t, t0, f.funnel)), sx: 0.94, sy: 1.08};
    return {x: lerp(top[0], FUN[0], lin(t, f.funnel, f.funnel + 0.1)), y: lerp(top[1], top[1] + 170, lin(t, f.funnel, f.funnel + 0.1)), s: 0.7, sx: 1, sy: 1};
  }
  const c = f.catchT!, th = f.throwT!;
  if (t < c - 0.42) return null;
  if (t < c) {
    const h = held(g);
    return {x: h[0], y: fall(t, c - 0.42, c, h[1] - 900, h[1]), s: 1, sx: 0.95, sy: 1.06};
  }
  if (t < th) {
    const h = held(g);
    const [sx, sy] = land(t, c, 0.12, 0.3);
    return {x: h[0], y: h[1], s: 1, sx, sy};
  }
  const h0 = held(g); // hands move during the throw; the number leaves from where the hands are at release
  if (t < f.funnel) {
    const q = lin(t, th, f.funnel);
    const start: P = t - th < 0.04 ? h0 : (() => {
      const hs = held(g);
      return lerpP(hs, hs, 0);
    })();
    const p = arc(start, FUN, FUN[1] - 150, eio(q, 0, 1) * 0.15 + q * 0.85);
    return {x: p[0], y: p[1], s: lerp(1, 0.55, q), sx: 1, sy: 1};
  }
  return {x: FUN[0], y: lerp(FUN[1], FUN[1] + 170, lin(t, f.funnel, f.funnel + 0.1)), s: 0.55, sx: 1, sy: 1};
};

// ===================================================================== Garis
const GARIS_BLINKS = [2.5, 4.6, 7.9, 10.6, 13.2, 16.1, 18.9, 21.0, 23.4, 26.9, 30.3, 31.4, 34.8, 36.2, 40.8, 44.0, 47.2, 50.6, 52.0, 57.3, 61.9, 63.0, 66.2, 68.4, 70.9, 72.3];
const HOLD: P2 = [[-4, -94], [16, -96]];
const THROW: P2 = [[56, -84], [72, -64]];
// --- scene 1
const s1top = (t: number) => stand(700, CTOP, -1, t, [[-16, 84], lerpP([14, 84], [62, 34], eout(t, 0.05, 0.25))], {look: [-0.6, 0.9]});
const s1crouch = (t: number) => crouch(700, CTOP, -1, t, eio(t, T.ketik, T.ketik + 0.17), [[-40, 20], [40, 16]], {look: [-0.6, 1]});
const s1j1 = (t: number) => jump(t, 0.55, T.six0, hipOn(700, CTOP, 30), hipOn(K6.mx, fl('6', T.six0)), 140, -1, () => G);
const s1on6 = (t: number) => crouch(K6.mx, fl('6', t), 1, t, bump(t, T.six0, T.six0 + 0.08), ARMS.flail, {look: [0.7, -0.8]});
const s1j2 = (t: number) => jump(t, 0.93, 1.12, hipOn(K6.mx, fl('6', 0.93)), hipOn(KD.mx, fl('÷', 1.12)), 400, 1, () => G);
const s1onD = (t: number) => crouch(KD.mx, fl('÷', t), -1, t, bump(t, 1.12, 1.24), ARMS.flail, {look: [-0.8, 0.8]});
const s1j3 = (t: number) => jump(t, 1.22, T.zero0, hipOn(KD.mx, fl('÷', 1.22)), hipOn(K0.mx, fl('0', T.zero0)), 380, -1, () => G);
const s1on0 = (t: number) => crouch(K0.mx, fl('0', t), -1, t, bump(t, T.zero0, T.zero0 + 0.17), [[-40, 30], [40, 30]], {look: [-0.3, 0.6]});
const s1wind = (t: number) => crouch(K0.mx, fl('0', t), 1, t, eio(t, 1.98, 2.18) * 1.1, lp2(ARMS.down, [[-60, -10], [-40, -20]], eio(t, 1.98, 2.18)), {look: [1, -0.3]});
const s1j4 = (t: number) => {
  const p = jump(t, 2.2, T.hasil, hipOn(K0.mx, fl('0', 2.2), 30), hipOn(KE.mx, fl('=', T.hasil)), 560, 1, () => G, [[-30, -90], [34, -92]]);
  const q = eio(t, 2.6, 2.9);
  const sh = shoulder(p);
  return {...p, hands: [lerpP(p.hands[0], add(sh, [-24, 70]), q), lerpP(p.hands[1], add(sh, [30, 72]), q)] as P2};
};
const s1stomp = (t: number) => crouch(KE.mx, fl('=', t), 1, t, bump(t, T.hasil, T.hasil + 0.3) * 1.3, [[-56, 30], [60, 24]], {look: [0.2, 0.6]});
const s1wait = (t: number) => {
  const st = bump(t, T.error, T.error + 0.26);
  const flail = eio(t, T.error - 0.02, T.error + 0.08) * (1 - eio(t, 4.2, 4.45));
  const scratch = eio(t, T.kalk2, T.kalk2 + 0.17) * (1 - eio(t, 5.62, 5.78));
  const brace = eio(t, 5.72, 5.9);
  let hands: P2 = lp2(ARMS.hips, ARMS.flail, flail);
  hands = [hands[0], lerpP(hands[1], [22, -74], scratch)];
  hands = lp2(hands, [[-58, 10], [60, 6]], brace);
  const look = kf(t, [[3.2, [-0.6, -0.9]], [T.error, [-0.4, -1]], [4.5, [-0.6, -0.8]], [T.kalk2, [-0.8, -0.9]], [5.6, [-0.2, -1]]], 0.14);
  return stand(KE.mx, fl('=', t), -1, t, hands, {look, dy: -34 * st, tilt: 10 * scratch - 8 * st});
};
const s1fly = (t: number) => {
  const q = lin(t, 5.98, 6.45);
  const hip = qbez([KE.mx, fl('=', 5.98) - RIG.hipH], [980, 520], [1040, G - 30], q);
  const spin = -30 * Math.sin(Math.PI * q);
  return mk(hip, spin, -1, ARMS.flail, [add(hip, [20, 96]), add(hip, [-24, 92])], {look: [0.3, -0.8], floor: G});
};
const s1sit = (t: number) => sit(1040, gy(1040, t), -1, t, {tired: 0.4 * (1 - eio(t, 6.6, 6.9)), look: [-1, -0.4]});
const s1up = (t: number) => stand(1040, gy(1040, t), 1, t, ARMS.down, {look: [1, 0]});
const run1 = (t: number) => runCycle(lerp(1040, GX2, sio(t, 7.15, 8.3)), (x) => gy(x, t), 1, {stride: 240, lean: 14 * (1 - eio(t, 8.0, 8.3)), look: [1, -0.2]});
// --- scene 2
const s2stand = (t: number) => {
  const stretch = eio(t, 9.5, 9.75) * (1 - eio(t, 9.95, 10.12));
  const hips = eio(t, T.gampang - 0.03, T.gampang + 0.14);
  let hands = lp2(ARMS.down, ARMS.up, stretch);
  hands = lp2(hands, ARMS.hips, hips);
  const look = kf(t, [[8.3, [0.3, -0.9]], [T.kita, [0.6, 0]], [T.gampang, [0.8, -0.2]], [10.75, [-0.4, -1]]], 0.15);
  return stand(GX2, gy(GX2, t), 1, t, hands, {look, lean: -4 * hips});
};
const s2look6 = (t: number) => stand(GX2, gy(GX2, t), -1, t, lp2(ARMS.hips, ARMS.flail, bump(t, T.six1, T.six1 + 0.35)), {look: [-0.8, -0.2], dy: -16 * bump(t, T.six1, T.six1 + 0.22)});
const s2lookR = (t: number) => stand(GX2, gy(GX2, t), 1, t, ARMS.hips, {look: kf(t, [[11.63, [0.7, -0.4]], [T.two0, [1, -0.2]]], 0.12), dy: -10 * bump(t, 11.63, 11.83) - 10 * bump(t, T.two0, T.two0 + 0.2)});
const s2touch = (t: number) => stand(GX2, gy(GX2, t), -1, t, [[-16, 84], lerpP([14, 84], [74, -6], eio(t, 12.9, 13.1))], {look: [-0.8, 0], lean: 6 * eio(t, 12.9, 13.1)});
const s2recoil = (t: number) => stand(GX2 + 15 * eout(t, T.six2, T.six2 + 0.14), gy(GX2, t), -1, t, ARMS.flail, {look: [-0.8, -0.3], dy: -18 * bump(t, T.six2, T.six2 + 0.24)});
const s2deal = (t: number) => {
  let h0: P = [-16, 84], h1: P = [14, 84];
  for (let i = 0; i < 6; i++) {
    const t0 = DEAL0 + i * DT;
    const a = eio(t, t0 - 0.02, t0 + 0.13) * (1 - eio(t, t0 + 0.15, t0 + 0.32));
    const b = bump(t, t0 + 0.12, t0 + 0.38);
    const tgt = lerpP(lerpP(i % 2 ? [14, 84] : [-16, 84], [8, -96], a), [86, -34], b * 0.85);
    const act = clamp01(Math.max(a, b));
    if (i % 2) h1 = lerpP(h1, tgt, act); else h0 = lerpP(h0, tgt, act);
  }
  const cheer = eio(t, T.three0, T.three0 + 0.12) * (1 - eio(t, 17.75, 17.95));
  const hands = lp2([h0, h1], ARMS.up, cheer);
  const look = kf(t, [[14.3, [1, -0.3]], [T.two1, [1, 0]], [15.45, [-0.2, -1]], [15.75, [0.8, -0.5]], [T.three0, [0.8, -0.3]]], 0.15);
  return stand(GX2 + 15, gy(GX2 + 15, t), 1, t, hands, {look, dy: -24 * bump(t, T.three0, T.three0 + 0.32)});
};
// --- scene 3
const s3walk = (t: number) => runCycle(lerp(GX2 + 15, GD, eio(t, 18.1, 18.5)), (x) => gy(x, t), 1, {stride: 90, lift: 14, lean: 4, bob: 3, swing: 20, look: [0.8, 0]});
const s3push = (t: number) => {
  const reach = eio(t, 18.5, 18.75);
  const push = eout(t, T.kali0 - 0.1, T.kali0 + 0.1) * (1 - eio(t, 20.1, 20.35));
  let hands = lp2(ARMS.down, [[46, -36], [54, -6]], reach);
  hands = lp2(hands, [[84, -30], [92, -4]], push);
  return stand(GD, gy(GD, t), 1, t, hands, {look: kf(t, [[18.5, [1, -0.2]], [T.three1, [1, -0.5]], [T.kali0, [1, 0]]], 0.12), lean: 16 * push + 4 * reach});
};
const s3watch = (t: number) => stand(GD, gy(GD, t), -1, t, ARMS.hips, {look: kf(t, [[20.3, [-0.6, -0.9]], [21.2, [-1, -0.3]], [T.six3, [-1, 0]]], 0.15)});
const s3cheer = (t: number) => stand(GD, gy(GD, t), -1, t, [[-30, 50], lerpP([30, 52], [40, -50], eio(t, T.cocok, T.cocok + 0.12))], {look: [-1, -0.2], dy: -22 * bump(t, T.cocok, T.cocok + 0.3)});
const s3nod = (t: number) => stand(GD, gy(GD, t), 1, t, ARMS.hips, {look: [0.4, -0.7], tilt: 7 * Math.sin((t - 22.7) * Math.PI * 2 * 0.9) * eio(t, 22.8, 23.0)});
const s3push2 = (t: number) => {
  const r = eio(t, 24.15, 24.3) * (1 - eio(t, 24.5, 24.7));
  return stand(GD, gy(GD, t), 1, t, lp2(ARMS.hips, [[70, -30], [80, -6]], r), {look: [1, -0.2], lean: 14 * r});
};
const s3ready = (t: number) => stand(GD, gy(GD, t), 1, t, ARMS.down, {look: [1, -0.1]});
const run2 = (t: number) => runCycle(lerp(GD, GA, sio(t, 24.95, 26.15)), (x) => gy(x, t), 1, {stride: 300, lean: 16 * (1 - eio(t, 25.85, 26.15)), look: [1, -0.1]});
// --- scene 4–6
const s4stand = (t: number) => {
  const scratch = eio(t, 27.45, 27.6) * (1 - eio(t, 27.85, 28.0));
  const look = kf(t, [[26.15, [0.8, -0.6]], [T.six4, [0.8, 0]], [T.zero1, [1, -0.2]], [27.9, [1, -0.6]], [28.3, [1, 0]]], 0.12);
  return stand(GA, gy(GA, t), 1, t, [[-16, 84], lerpP([14, 84], [22, -74], scratch)], {look, dy: -18 * bump(t, T.six4, T.six4 + 0.2) - 8 * bump(t, T.zero1, T.zero1 + 0.2), tilt: 10 * scratch});
};
const s4walk = (t: number) => runCycle(lerp(GA, FEED, eio(t, 28.4, 28.9)), (x) => gy(x, t), 1, {stride: 100, lift: 14, lean: 4, bob: 3, swing: 20, look: [1, -0.2]});
const s4feed = (t: number) => {
  const r1 = eio(t, 31.6, 31.82) * (1 - eio(t, T.one1, T.one1 + 0.1));
  const th1 = bump(t, T.one1, T.one1 + 0.3);
  const r2 = eio(t, 34.72, 34.92) * (1 - eio(t, 35.18, 35.28));
  const th2 = bump(t, 35.18, 35.45);
  const duck = eio(t, 37.05, 37.25) * (1 - eio(t, 37.95, 38.2));
  const tired = eio(t, 38.5, 39.0);
  let hands: P2 = ARMS.down;
  hands = lp2(hands, HOLD, Math.max(r1, r2));
  hands = lp2(hands, THROW, Math.max(th1, th2));
  hands = lp2(hands, [[10, -60], [30, -64]], duck);
  hands = lp2(hands, [[-8, 92], [12, 92]], tired * (1 - duck));
  const dip = 12 * bump(t, T.one0, T.one0 + 0.2) + 26 * bump(t, T.hundred, T.hundred + 0.3);
  const look = kf(t, [[28.9, [1, -0.3]], [31.6, [0.2, -1]], [32.1, [0.6, -0.6]], [T.one1, [1, -0.6]], [33.3, [1, 0]], [34.3, [1, 0.2]], [34.72, [0.2, -1]], [35.2, [1, -0.5]], [36.85, [0.3, -1]], [38.4, [1, 0.1]]], 0.14);
  return crouch(FEED, gy(FEED, t), 1, t, duck - 0.4 * bump(t, T.zero7, T.zero7 + 0.25) * 0, hands, {look, dy: dip + 6 * tired - 12 * bump(t, T.zero7, T.zero7 + 0.22), lean: 10 * Math.max(th1, th2) + 8 * tired, tilt: 12 * tired});
};
const s4sit = (t: number) => sit(FEED, gy(FEED, t), 1, t, {
  tired: 1 - 0.5 * eio(t, 47.6, 48.4),
  look: kf(t, [[39.85, [0.3, 0.8]], [T.jadi1, [1, -0.1]], [47.7, [0.6, -0.5]], [T.gimana, [0.5, -1]]], 0.18),
});
const s6feed = (t: number) => {
  const open = eio(t, 52.4, 52.6) * (1 - eio(t, 53.3, 53.5));
  const r1 = eio(t, 53.55, 53.75) * (1 - eio(t, T.kali4, T.kali4 + 0.1));
  const th1 = bump(t, T.kali4, T.kali4 + 0.28);
  const c1 = eio(t, T.zeroD, T.zeroD + 0.13) * (1 - eio(t, 55.45, 55.6));
  const r2 = eio(t, 55.6, 55.75) * (1 - eio(t, T.kali5, T.kali5 + 0.08));
  const th2 = bump(t, T.kali5, T.kali5 + 0.26);
  const c2 = eio(t, T.zeroF, T.zeroF + 0.13) * (1 - eio(t, 57.3, 57.5));
  let hands: P2 = ARMS.down;
  hands = lp2(hands, [[-52, 20], [58, 10]], open);
  hands = lp2(hands, HOLD, Math.max(r1, r2));
  hands = lp2(hands, THROW, Math.max(th1, th2));
  hands = lp2(hands, [[-30, 50], [34, -92]], Math.max(c1, c2));
  const look = kf(t, [[50.2, [1, -0.1]], [T.semua, [0.8, -0.4]], [53.55, [0.2, -1]], [T.kali4, [1, -0.6]], [54.9, [1, 0]], [55.6, [0.2, -1]], [T.kali5, [1, -0.6]], [56.8, [1, 0]]], 0.14);
  const dip = 12 * bump(t, T.one2, T.one2 + 0.2) + 12 * bump(t, T.five, T.five + 0.2);
  return stand(FEED, gy(FEED, t), 1, t, hands, {look, dy: dip - 20 * Math.max(bump(t, T.zeroD, T.zeroD + 0.3), bump(t, T.zeroF, T.zeroF + 0.3)), lean: 10 * Math.max(th1, th2)});
};
const s6crowd = (t: number) => {
  const back = bump(t, 57.75, 58.3);
  const shrug = eio(t, 59.75, 59.95) * (1 - eio(t, 60.25, 60.4));
  const hands = lp2(lp2(ARMS.down, [[-40, -40], [44, -48]], back), [[-62, 4], [64, 0]], shrug);
  return crouch(FEED, gy(FEED, t), 1, t, back * 0.6, hands, {look: kf(t, [[57.6, [0.6, -1]], [58.9, [0.8, -0.5]], [59.75, [0.2, -0.2]]], 0.15), tilt: 10 * shrug});
};
const run3 = (t: number) => runCycle(lerp(FEED, GX7, sio(t, 60.35, 61.65)), (x) => gy(x, t), 1, {stride: 320, lean: 16 * (1 - eio(t, 61.35, 61.65)), look: [1, -0.1]});
// --- scene 7
const GX7 = X7 + 410;
const PLAT = 110; // the ÷ 0 sits on a platform behind the barrier
const s7stand = (t: number) => {
  const thumbs = eio(t, T.sepakat, T.sepakat + 0.14) * (1 - eio(t, 63.1, 63.3));
  const look = kf(t, [[61.6, [-1, 0]], [62.9, [-0.6, -0.8]], [T.zeroG, [-1, 0]], [T.terdefinisi, [-0.4, -1]], [T.dilarang, [-0.7, -0.8]], [T.iseng, [-1, -0.3]]], 0.15);
  const nod = 9 * bump(t, T.sepakat, T.sepakat + 0.3) + 9 * bump(t, T.iseng + 0.1, T.iseng + 0.4);
  return stand(GX7, gy(GX7, t), -1, t, lp2(ARMS.hips, [[-30, 50], [40, -50]], thumbs), {look, tilt: nod, dy: -14 * bump(t, T.terdefinisi, T.terdefinisi + 0.24)});
};
const s7catch = (t: number) => stand(GX7, gy(GX7, t), -1, t, lp2(ARMS.down, HOLD, eio(t, 67.9, 68.08)), {look: [-0.2, -1], dy: 18 * bump(t, 68.2, 68.45)});
const s7place = (t: number) => {
  const q = eio(t, 69.0, 69.38);
  return stand(GX7, gy(GX7, t), -1, t, lp2(HOLD, [[58, 34], [70, 40]], q), {look: kf(t, [[69.0, [-0.6, -0.4]], [69.3, [-1, 0.5]]], 0.12), lean: 16 * q});
};
const s7dust = (t: number) => {
  const w = Math.sin((t - 69.45) * Math.PI * 2 * 3) * 6 * (1 - eio(t, 69.85, 70.0));
  return stand(GX7, gy(GX7, t), -1, t, [[34 + w, 36], [40 - w, 30]], {look: [-1, 0.3]});
};
const SEAT: P = [X7 + 345, G - 190 - 6];
const seatPose = (t: number) => {
  const sw = Math.sin((t - 70.4) * Math.PI * 2 * 0.55) * 10;
  const br = Math.sin(t * Math.PI * 2 * 0.45) * 1.5;
  const hip: P = [SEAT[0], SEAT[1] + br];
  return mkAbs(hip, 4, -1, [[SEAT[0] + 34, SEAT[1] + 4], [SEAT[0] - 46, SEAT[1] + 2]], [[SEAT[0] - 72 + sw * 0.6, SEAT[1] + 84 - sw * 0.3], [SEAT[0] - 94 - sw * 0.6, SEAT[1] + 80 + sw * 0.3]], {
    look: kf(t, [[70.4, [-0.6, 0.2]], [71.2, [-0.1, 0.1]]], 0.3), floor: null, kn: [1, 1], elb: [1, 1],
  });
};
const s7hop = (t: number) => jump(t, 70.05, 70.4, hipOn(GX7, G), [SEAT[0], SEAT[1]], G - 380, -1, () => G);
const garis = (t: number): Pose =>
  seq(t, [
    [0, s1top], [T.ketik, s1crouch, 0.08], [0.55, s1j1, 0.05], [T.six0, s1on6, 0.03], [0.93, s1j2, 0.03], [1.12, s1onD, 0.03], [1.22, s1j3, 0.03],
    [T.zero0, s1on0, 0.03], [1.85, s1wind, 0.1], [2.2, s1j4, 0.05], [T.hasil, s1stomp, 0.03], [3.22, s1wait, 0.14], [5.98, s1fly, 0.05], [6.45, s1sit, 0.05],
    [6.95, s1up, 0.2], [7.15, run1, 0.1],
    [8.3, s2stand, 0.12], [T.six1, s2look6, 0.1], [11.63, s2lookR, 0.12], [12.83, s2touch, 0.14], [T.six2, s2recoil, 0.06], [14.3, s2deal, 0.14],
    [T.cek, s3walk, 0.12], [18.5, s3push, 0.1], [20.3, s3watch, 0.14], [22.0, s3cheer, 0.1], [22.7, s3nod, 0.14], [24.15, s3push2, 0.1], [24.65, s3ready, 0.1], [24.95, run2, 0.1],
    [26.15, s4stand, 0.12], [28.4, s4walk, 0.1], [28.9, s4feed, 0.1], [T.juga, s4sit, 0.3], [50.0, s6feed, 0.4], [57.6, s6crowd, 0.12], [60.35, run3, 0.12],
    [61.65, s7stand, 0.14], [67.9, s7catch, 0.1], [69.0, s7place, 0.08], [69.45, s7dust, 0.1], [70.05, s7hop, 0.06], [70.4, seatPose, 0.06],
  ]);

// ===================================================================== mathematicians (scene 7)
const PROFS = [{x: X7 - 330, c: K.blue, cap: true, ph: 0}, {x: X7 - 230, c: K.mustard, cap: false, ph: 0.7}, {x: X7 - 130, c: K.coral, cap: false, ph: 1.4}];
const profPose = (i: number, t: number) => {
  const pr = PROFS[i];
  const d = i * 0.05;
  const nod = 16 * bump(t, T.sepakat + d, T.sepakat + 0.32 + d) + 12 * bump(t, T.iseng + d, T.iseng + 0.3 + d);
  const up = eio(t, T.sepakat + d, T.sepakat + 0.14 + d) * (1 - eio(t, 63.2, 63.4));
  const flinch = bump(t, T.terdefinisi, T.terdefinisi + 0.26);
  const look = kf(t, [[61.6, [0.8, -0.1]], [62.9, [0.8, -0.7]], [T.terdefinisi, [0.6, -1]], [65.8, [0.8, -0.9]], [68.0, [1, 0]]], 0.15);
  return stand(pr.x, gy(pr.x, t), 1, t + pr.ph, [[-16, 84], lerpP([14, 84], [36, -58], up)], {look, tilt: nod, dy: -12 * flinch});
};

// ===================================================================== equation lane + titles
const LANE: LaneState[] = [
  {from: 0.85, to: 6.75, toks: [{s: '6', at: T.six0}, {s: '÷', at: 1.12}, {s: '0', at: T.zero0}, {s: '=', at: T.hasil}, {s: 'ERROR', at: T.error, pill: K.coral}]},
  {from: 7.9, to: 10.85, toks: [{s: '6', at: 7.95}, {s: '÷', at: T.bagi0}, {s: '0', at: T.zeroQ, c: K.coral}, {s: '=', at: 8.6}, {s: '?', at: 8.72, c: K.mustard}]},
  {from: T.six1, to: 17.95, toks: [{s: '6', at: T.six1}, {s: '÷', at: T.div1}, {s: '2', at: T.two0, c: K.blue}, {s: '=', at: T.dapet}, {s: '3', at: T.three0, c: K.teal}]},
  {from: T.baliknya, to: 22.55, toks: [{s: '3', at: T.three1, c: K.teal}, {s: '×', at: T.kali0}, {s: '2', at: T.two2, c: K.blue}, {s: '=', at: T.jadi0}, {s: '6', at: T.six3}, {s: '✓', at: T.cocok, c: K.teal}]},
  {from: T.pembagian, to: 24.95, toks: [{s: '÷', at: T.pembagian}, {s: '⇄', at: T.cuma, c: K.mustard}, {s: '×', at: T.perkalian}], size: 130},
  {from: T.six4, to: 27.86, toks: [{s: '6', at: T.six4}, {s: '÷', at: T.div3}, {s: '0', at: T.zero1, c: K.coral}, {s: '=', at: 27.4}, {s: '?', at: 27.5, c: K.mustard}]},
  {from: 28.1, to: 32.4, toks: [{s: '?', at: T.angka0, c: K.mustard}, {s: '×', at: T.dikali0}, {s: '0', at: T.zero2, c: K.coral}, {s: '=', at: T.hasilnya}, {s: '6', at: T.six5}]},
  {from: T.one1, to: 34.75, toks: [{s: '1', at: T.one1}, {s: '×', at: T.kali1}, {s: '0', at: T.zero3, c: K.coral}, {s: '=', at: 34.0}, {s: '0', at: T.zero4, c: K.coral}, {s: '≠', at: 34.5, c: K.coral}, {s: '6', at: 34.56}]},
  {from: T.hundred, to: 37.1, toks: [{s: '100', at: T.hundred, c: K.blue}, {s: '×', at: T.kali2}, {s: '0', at: T.zero5, c: K.coral}, {s: '=', at: T.tetap}, {s: '0', at: T.zero6, c: K.coral}, {s: '≠', at: 36.8, c: K.coral}, {s: '6', at: 36.86}]},
  {from: T.million, to: 40.4, toks: [{s: '1.000.000', at: T.million}, {s: '×', at: T.kali3}, {s: '0', at: T.zero7, c: K.coral}, {s: '=', at: T.masih}, {s: '0', at: T.zero8, c: K.coral}, {s: '≠', at: 39.6, c: K.coral}, {s: '6', at: 39.66}]},
  {from: T.apa, to: 43.95, toks: [{s: 'APA PUN', at: T.apa, pill: K.mustard, c: K.ink}, {s: '×', at: T.dikali1}, {s: '0', at: T.zero9, c: K.coral}, {s: '=', at: T.hilang}, {s: '0', at: T.hilang + 0.08, c: K.coral}]},
  {from: T.jadi1, to: 46.6, toks: [{s: '?', at: T.jadi1, c: K.mustard}, {s: '×', at: 44.36}, {s: '0', at: 44.46, c: K.coral}, {s: '=', at: 44.56}, {s: '6', at: 44.66}]},
  {from: T.six6, to: 47.95, toks: [{s: 'TIDAK ADA', at: T.six6, pill: K.coral}, {s: '×', at: 46.97}, {s: '0', at: 47.03, c: K.coral}, {s: '=', at: 47.09}, {s: '6', at: 47.15}]},
  {from: T.zeroA, to: 50.95, toks: [{s: '0', at: T.zeroA, c: K.coral}, {s: '÷', at: T.div4}, {s: '0', at: T.zeroB, c: K.coral}, {s: '=', at: T.gimana}, {s: '?', at: 49.42, c: K.mustard}]},
  {from: T.kebalikan, to: 53.62, toks: [{s: '?', at: T.kebalikan, c: K.mustard}, {s: '×', at: 51.4}, {s: '0', at: 51.5, c: K.coral}, {s: '=', at: 51.6}, {s: '0', at: 51.7, c: K.coral}, {s: '✓', at: T.cocok1, c: K.teal}]},
  {from: T.one2, to: 55.58, toks: [{s: '1', at: T.one2}, {s: '×', at: T.kali4}, {s: '0', at: T.zeroC, c: K.coral}, {s: '=', at: 55.0}, {s: '0', at: T.zeroD, c: K.coral}, {s: '✓', at: 55.2, c: K.teal}]},
  {from: T.five, to: 57.45, toks: [{s: '5', at: T.five, c: K.coral}, {s: '×', at: T.kali5}, {s: '0', at: T.zeroE, c: K.coral}, {s: '=', at: 56.8}, {s: '0', at: T.zeroF, c: K.coral}, {s: '✓', at: 57.0, c: K.teal}]},
  {from: T.kebanyakan, to: 60.7, toks: [{s: '?', at: T.kebanyakan, c: K.mustard}, {s: '=', at: 57.9}, {s: '1,', at: 58.0}, {s: '5,', at: T.jawaban0, c: K.coral}, {s: '7,', at: 58.4}, {s: '42,', at: 58.6, c: K.blue}, {s: '…', at: 58.8}]},
  {from: T.sepakat, to: 63.0, toks: [{s: 'SEPAKAT', at: T.sepakat, pill: K.teal}], size: 120},
  {from: T.bagi1, to: 80, toks: [{s: '÷', at: T.bagi1}, {s: '0', at: T.zeroG, c: K.coral}, {s: '=', at: T.nggak3}, {s: 'TIDAK TERDEFINISI', at: T.terdefinisi, pill: K.coral}]},
];

// ===================================================================== sound (ANGKA set: audio/sfx/angka/<name>.wav)
const s = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/angka/${name}.wav`, vol});
export const ANGKA_SFX: Sfx[] = [
  s(T.six0, 'beep', 0.4), s(1.12, 'beep', 0.4), s(T.zero0, 'beep', 0.4), s(T.hasil, 'beep', 0.45), s(T.error, 'error', 0.5), s(5.98, 'boing', 0.4), s(6.45, 'tap', 0.35),
  s(T.zeroQ, 'pop', 0.35), s(T.six1, 'thud', 0.5), s(11.63, 'clank', 0.35), s(T.two0, 'tap', 0.4), s(T.six2, 'pop', 0.4), s(T.three0, 'ding', 0.4),
  s(T.kali0, 'whoosh', 0.35), s(T.six3, 'pop', 0.4), s(T.cocok, 'ding', 0.45), s(T.dibalik, 'whoosh', 0.3),
  s(T.six4, 'thud', 0.45), s(T.zero1, 'boing', 0.4), s(28.35, 'thud', 0.35), s(T.dikali0, 'whoosh', 0.3), s(T.zero2, 'clank', 0.5),
  s(T.one0, 'tap', 0.35), s(T.zero3, 'crunch', 0.5), s(T.zero4, 'pop', 0.35), s(T.hundred, 'thud', 0.35), s(T.zero5, 'crunch', 0.5), s(T.zero6, 'pop', 0.35),
  s(T.million, 'thud', 0.6), s(T.kali3, 'suck', 0.5), s(T.zero7, 'crunch', 0.6),
  s(42.5, 'crunch', 0.28), s(T.hilang, 'suck', 0.4), s(T.six6, 'clank', 0.5),
  s(T.zeroA, 'whoosh', 0.3), s(T.zeroB, 'thud', 0.45), s(T.cocok1, 'ding', 0.4), s(T.zeroC, 'crunch', 0.45), s(T.zeroD, 'ding', 0.4), s(T.zeroE, 'crunch', 0.45), s(T.zeroF, 'ding', 0.4),
  s(58.0, 'pop', 0.3), s(58.85, 'clank', 0.4), s(T.jawaban1, 'boing', 0.35), s(60.4, 'whoosh', 0.3),
  s(T.sepakat, 'ding', 0.35), s(T.zeroG, 'thud', 0.45), s(T.terdefinisi, 'stamp', 0.6), s(T.dilarang, 'pop', 0.35), s(T.iseng, 'slice', 0.5),
  s(69.4, 'clank', 0.45), s(71.6, 'dong', 0.5),
];

// ===================================================================== small helpers
const dropY = (t: number, t1: number, rest: number, dur = 0.42, from = rest - 1000) => (t < t1 ? fall(t, t1 - dur, t1, from, rest) : rest);
const dropSq = (t: number, t1: number, amt = 0.16, dur = 0.42): [number, number] =>
  t < t1 ? [1 - 0.05 * lin(t, t1 - dur, t1), 1 + 0.1 * lin(t, t1 - dur, t1)] : land(t, t1, amt, 0.45);
const fallShadow = (t: number, t1: number, x: number, w: number, dur = 0.42) => (t < t1 && t > t1 - dur ? <Shadow x={x} y={G} w={w * lin(t, t1 - dur, t1)} /> : null);
const CROWD: Array<{n: string; x: number; b: number; at: number; c: string; size: number; behind?: boolean}> = [
  {n: '7', x: -150, b: -500, at: 57.78, c: K.ink, size: 120, behind: true},
  {n: '42', x: -250, b: -552, at: 57.9, c: K.blue, size: 110},
  {n: '3', x: 20, b: -484, at: 58.0, c: K.coral, size: 120},
  {n: '12', x: 118, b: -484, at: 58.1, c: K.teal, size: 110},
  {n: '99', x: -150, b: -640, at: 58.2, c: K.ink, size: 110},
  {n: '8', x: -40, b: -590, at: 58.3, c: K.blue, size: 110},
  {n: '2', x: 66, b: -588, at: 58.4, c: K.mustard, size: 110},
  {n: '64', x: -90, b: -722, at: 58.52, c: K.coral, size: 100},
  {n: '1.000', x: 40, b: -690, at: 58.62, c: K.ink, size: 80},
  {n: '5', x: -262, b: -658, at: 58.72, c: K.teal, size: 110},
];
const ANSWERS = ['1', '5', '7', '42', '12', '99', '8', '64', '3', '2'];

// ===================================================================== episode
export const BagiNolEpisode: React.FC = () => {
  const ready = useNgkFonts();
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  if (!ready) return <AbsoluteFill style={{background: K.bg}} />;

  const cam = CAM(t);
  const [vx0, vx1] = viewX(cam, 120);
  const inView = (a: number, b: number) => b > vx0 && a < vx1;
  const g = garis(t);
  const lid = lidAt(t, GARIS_BLINKS);
  const ground = groundPath(Math.floor(vx0 / 16) * 16, vx1, G, (x) => dent(x, t));

  // ---------- scene 1: calculator ----------
  const s1 = inView(100, 1000);
  const [csx, csy] = calcSq(t);
  const display = t < T.six0 ? '' : t < 1.12 ? '6' : t < T.zero0 ? '6÷' : '6÷0';
  const dots = t >= T.hasil + 0.02 && t < T.error ? Math.floor((t - T.hasil - 0.02) / 0.3) + 1 : 0;
  const cFace = t >= T.kalk2 ? Math.min(1, pop(t, T.kalk2, 0.36)) : 0;
  const cMood = eio(t, 5.6, T.ngambek);
  const cLook = kf(t, [[T.kalk2, [0.5, 0.3]], [T.ngambek, [0.6, -0.2]], [6.5, [-1, 0.1]]], 0.2);
  const cLid = lidAt(t, [5.5, 7.0]);

  // ---------- scene 2/3 props ----------
  const s23 = inView(X2 - 520, X2 + 720);
  const six2Y = dropY(t, T.six1, gy(X2 - 360, t));
  const [six2sx, six2sy] = dropSq(t, T.six1, 0.18);
  const six2Out = t < T.six2 ? 1 : 1 - ein(t, T.six2, T.six2 + 0.12);
  const six2Back = pop(t, T.six3, 0.32);
  const doorY = dropY(t, 11.63, gy(X2, t));
  const [, doorSy] = dropSq(t, 11.63, 0.1);
  const two2Y = dropY(t, T.two0, gy(X2 + 340, t));
  const [two2sx, two2sy] = dropSq(t, T.two0, 0.16);
  const two2Out = 1 - ein(t, T.two1, T.two1 + 0.14);
  const bq = (k: number) => pop(t, T.two1 + 0.04 + k * 0.08, 0.32);
  const bBounce = (at: number): [number, number] => land(t, at, 0.12, 0.35);
  const lab3 = (k: number) => popIO(t, T.three0 + k * 0.06, 20.35, 0.3) * (1 + 0.25 * bump(t, T.three1, T.three1 + 0.24));

  // ---------- scene 4–6 props ----------
  const s46 = inView(X4 - 560, X4 + 700);
  const six4Rest: P = [X4 - 330, gy(X4 - 330, t)];
  const PED_X = X4 + 560, PED_TOP = G - 46;
  const six4 = (() => {
    if (t < T.six4 - 0.42) return null;
    if (t < 27.9) {
      const [sx, sy] = dropSq(t, T.six4, 0.18);
      return {x: six4Rest[0], y: dropY(t, T.six4, six4Rest[1]), sx, sy, sc: 1};
    }
    if (t < 28.35) {
      const p = arc(six4Rest, [PED_X, PED_TOP], G - 720, lin(t, 27.9, 28.35));
      return {x: p[0], y: p[1], sx: 1, sy: 1, sc: lerp(1, 220 / 300, lin(t, 27.9, 28.35))};
    }
    const lift = 1500 * eio(t, T.zeroA, T.zeroA + 0.7);
    const [sx, sy] = land(t, 28.35, 0.14, 0.4);
    if (lift > 1490) return null;
    return {x: PED_X, y: PED_TOP - lift, sx, sy, sc: 220 / 300};
  })();
  const door4Y = dropY(t, T.div3, gy(X4 - 110, t));
  const [, door4Sy] = dropSq(t, T.div3, 0.1);
  const door4Ang = 180 * eout(t, T.dikali0, T.dikali0 + 0.4);
  const ring4Y = dropY(t, T.zero1, gy(X4 + 110, t));
  const [ring4sx, ring4sy] = dropSq(t, T.zero1, 0.3);
  const machDrop = t < T.zero2 ? -1000 * (1 - Math.pow(lin(t, T.zero2 - 0.44, T.zero2), 2)) : 0;
  const machVis = t >= T.zero2 - 0.44;
  const mSq = (() => {
    let sx = 1, sy = 1;
    const hits: Array<[number, number]> = [[T.zero2, 0.12], [T.million, 0.1]];
    for (const f of FEEDS) hits.push([f.slam, f.giant ? 0.09 : 0.04]);
    for (const [at, amt] of hits) {
      const [a, b] = land(t, at, amt, 0.4);
      sx *= a; sy *= b;
    }
    return [sx, sy] as [number, number];
  })();
  const jamRot = eio(t, 58.8, 59.0) * 1.4 * Math.sin((t - 58.8) * Math.PI * 2 * 2.2) * (1 - eio(t, 60.3, 60.6));
  const lamp = t < 34.45 ? K.mustard : t < T.zeroB ? K.coral : t < T.semua ? K.mustard : t < 58.85 ? K.teal : K.coral;
  const ram = ramAt(t);
  const eqX = X4 + 430;
  const neq = t >= 34.45 && t < T.zeroB ? eout(t, 34.45, 34.65) : 0;
  const eqTeal = t >= T.zeroD;
  const giant = (() => {
    if (t < T.million - 0.46 || t > 38.14) return null;
    const restY = G + MACH.funnel.top - 18;
    if (t < T.kali3) {
      const [sx, sy] = dropSq(t, T.million, 0.12, 0.46);
      return {x: X4 - 30, y: dropY(t, T.million, restY, 0.46, restY - 1250), sx, sy};
    }
    const q = eio(t, T.kali3, 38.12);
    return {x: lerp(X4 - 30, FUN[0], q), y: lerp(restY, G - 440, q), sx: lerp(1, 0.06, q), sy: lerp(1, 0.6, q)};
  })();
  const chamber = (() => {
    const out: React.ReactNode[] = [];
    const ramTop = lerp(MACH.ramUp, MACH.ramDown, ram);
    FEEDS.forEach((f, i) => {
      if (t < f.land - 0.1 || t > f.out) return;
      const h = f.cs * 0.73;
      if (t < f.slam + 0.16) {
        const dropQ = lin(t, f.land - 0.1, f.land + 0.04);
        const x = lerp(MACH.funnel.cx, 0, eout(dropQ, 0, 1));
        const y = lerp(MACH.win.y + 10, MACH.bed, dropQ * dropQ);
        const sy = t < f.slam ? clamp01(Math.min(1, (MACH.bed - (ramTop + MACH.ramH)) / h)) : 0.12;
        const syc = Math.max(0.12, sy);
        const flat = t < f.slam ? 1 : 1 - ein(t, f.slam + 0.06, f.slam + 0.16);
        out.push(<Num key={`c${i}`} x={x} y={y} text={f.n} size={f.cs} weight={800} color={f.color} sx={(1 + 0.5 * (1 - syc)) * flat} sy={syc} />);
      }
      if (t >= f.slam + 0.08) {
        const q = pop(t, f.slam + 0.08, 0.26);
        const slide = eio(t, f.out - 0.32, f.out - 0.04);
        out.push(<Num key={`z${i}`} x={lerp(0, 270, slide)} y={MACH.bed} text="0" size={70} weight={800} color={K.coral} sx={q} sy={q} />);
      }
    });
    return (
      <g>
        <defs><clipPath id="angkaWin"><rect x={MACH.win.x} y={MACH.win.y} width={MACH.win.w} height={MACH.win.h} rx={14} /></clipPath></defs>
        <g clipPath="url(#angkaWin)">{out}</g>
      </g>
    );
  })();
  const lockQ = t >= T.six6 - 0.4 && t < T.zeroA + 0.7 ? 1 : 0;
  const lockY = dropY(t, T.six6, PED_TOP - 46, 0.4, PED_TOP - 900) - 1500 * eio(t, T.zeroA, T.zeroA + 0.7);
  const tgt0Y = dropY(t, T.zeroB, PED_TOP, 0.4);
  const [tgt0sx, tgt0sy] = dropSq(t, T.zeroB, 0.16, 0.4);

  // ---------- scene 7 ----------
  const s7 = inView(X7 - 560, X7 + 700);
  const divY = dropY(t, T.bagi1, gy(X7 + 40, t) - PLAT, 0.42);
  const [dsx, dsy] = dropSq(t, T.bagi1, 0.12, 0.42);
  const z7Y = dropY(t, T.zeroG, gy(X7 + 215, t) - PLAT, 0.42);
  const [zsx, zsy] = dropSq(t, T.zeroG, 0.18, 0.42);
  const barrier = (() => {
    if (t < 67.8) return null;
    if (t < 68.2) {
      const hx = (g.hands[0][0] + g.hands[1][0]) / 2 - 40;
      const hy = (g.hands[0][1] + g.hands[1][1]) / 2 - 6;
      return {x: hx, y: fall(t, 67.8, 68.2, hy - 850, hy), r: 0};
    }
    const held: P = [(g.hands[0][0] + g.hands[1][0]) / 2 - 40, (g.hands[0][1] + g.hands[1][1]) / 2 - 6];
    if (t < 69.0) return {x: held[0], y: held[1] + 6 * bump(t, 68.2, 68.45), r: 0};
    if (t < 69.4) {
      const q = eio(t, 69.0, 69.4);
      return {x: lerp(held[0], X7 + 150, q), y: lerp(held[1], gy(X7 + 150, t), q * q), r: -6 * bump(t, 69.0, 69.4)};
    }
    return {x: X7 + 150, y: gy(X7 + 150, t), r: 0};
  })();

  const gShadow = t > 6.4 && g.floor !== null && g.floor >= G - 3 ? {x: g.hip[0], w: Math.max(0, 96 - Math.max(0, g.floor - RIG.hipH - g.hip[1]) * 0.18)} : null;
  const hc = headOf(g);

  return (
    <AbsoluteFill style={{background: K.bg, overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/angka.mp3" words={C.words} music="audio/music/angka.wav" bed={0.4} duck={0.14} sfx={ANGKA_SFX} />}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform={gcamTransform(cam, G)}>
          <path d={`${ground} L ${vx1 + 20} ${G + 1600} L ${vx0 - 20} ${G + 1600} Z`} fill={K.band} />
          <FloorRuler x0={vx0} x1={vx1} ground={G} origin={CX} />

          {/* ================= scene 1 ================= */}
          {s1 && (
            <g>
              <Calculator cx={CX} by={G - calcHop(t)} display={display} press={(id) => pressOf(id, t)} err={t >= T.error ? 1 : 0} face={cFace} mood={cMood} look={cLook} lid={cLid}
                sx={csx} sy={csy} rot={-6 * eio(t, 6.5, 6.85)} dots={dots} />
              <Puff x={CX - 300} y={CTOP + 10} t={t} at={6.45} s={1.4} />
              <Puff x={CX + 300} y={CTOP + 10} t={t} at={6.5} s={1.4} />
            </g>
          )}

          {/* ================= scene 2/3 ================= */}
          {s23 && (
            <g>
              {fallShadow(t, T.six1, X2 - 360, 220)}
              {fallShadow(t, 11.63, X2, 90)}
              {fallShadow(t, T.two0, X2 + 340, 200)}
              {t >= 11.21 && <Door x={X2} y={doorY} ang={doorAng(t)} sy={doorSy} />}
              {t >= T.six1 - 0.42 && six2Out > 0.001 && <Num x={X2 - 360} y={six2Y} text="6" size={330} weight={800} color={K.ink} sx={six2sx * six2Out} sy={six2sy * six2Out} />}
              {six2Back > 0 && <Num x={X2 - 360} y={gy(X2 - 360, t)} text="6" size={330} weight={800} color={K.ink} sx={six2Back} sy={six2Back} />}
              {t >= T.two0 - 0.42 && two2Out > 0.001 && <Num x={X2 + 340} y={two2Y} text="2" size={300} weight={800} color={K.blue} sx={two2sx * two2Out} sy={two2sy * two2Out} />}
              {[BX_A, BX_B].map((bx, k) => {
                const [sx, sy] = bBounce(T.two2);
                return <Basket key={k} x={bx} y={gy(bx, t)} q={bq(k)} color={K.blue} sx={sx} sy={sy} />;
              })}
              {Array.from({length: 6}, (_, i) => {
                const b = blockAt(i, t);
                return b && b.s > 0.001 ? <Block key={i} x={b.p[0]} y={b.p[1]} s={b.s} rot={b.r} /> : null;
              })}
              {[BX_A, BX_B].map((bx, k) => {
                const q = lab3(k);
                return q > 0.001 ? <Num key={k} x={bx} y={G - 210} text="3" size={120} weight={800} color={K.teal} sx={q} sy={q} /> : null;
              })}
              <Check x={X2 - 350} y={G - 330} q={eout(t, T.cocok, T.cocok + 0.3) * (1 - eio(t, 24.9, 25.1))} s={1.7} />
              <Puff x={X2 - 360} y={G} t={t} at={T.six1} s={1.6} />
              <Puff x={X2 + 340} y={G} t={t} at={T.two0} s={1.3} />
            </g>
          )}

          {/* ================= scene 4–6 ================= */}
          {s46 && (
            <g>
              {t >= T.six4 - 0.42 && t < T.six4 && <Shadow x={X4 - 330} y={G} w={220 * lin(t, T.six4 - 0.42, T.six4)} />}
              {/* pedestal + target */}
              {t >= 27.95 && (
                <g transform={`translate(${PED_X} ${G}) scale(${pop(t, 27.95, 0.3)}) translate(${-PED_X} ${-G})`}>
                  <Pedestal x={PED_X} y={gy(PED_X, t)} w={200} h={46} />
                </g>
              )}
              {t >= 28.2 && (
                <g>
                  <Num x={eqX} y={G - 40} text="=" size={150} weight={700} color={eqTeal ? K.teal : neq > 0 ? K.coral : K.ink} sx={pop(t, 28.2, 0.3)} sy={pop(t, 28.2, 0.3)} />
                  {neq > 0 && <path d={`M ${eqX + 30} ${G - 128} L ${eqX + 30 - 60 * neq} ${G - 128 + 110 * neq}`} stroke={K.coral} strokeWidth={14} strokeLinecap="round" />}
                  <Check x={eqX} y={G - 250} q={Math.max(eout(t, T.zeroD, T.zeroD + 0.3) * (1 - eio(t, 55.7, 55.85)), eout(t, T.zeroF, T.zeroF + 0.3) * (1 - eio(t, 57.6, 57.8)))} s={1.1} />
                </g>
              )}
              {six4 && <Num x={six4.x} y={six4.y} text="6" size={300 * six4.sc} weight={800} color={K.ink} sx={six4.sx} sy={six4.sy} />}
              {t >= T.hasilnya && t < 34.1 && (() => {
                const q = popIO(t, T.six5, 33.9, 0.3);
                return q > 0.001 ? <rect x={PED_X - 105} y={PED_TOP - 196} width={210} height={210} rx={20} fill="none" stroke={K.mustard} strokeWidth={10}
                  transform={`translate(${PED_X} ${PED_TOP - 90}) scale(${q}) translate(${-PED_X} ${-(PED_TOP - 90)})`} /> : null;
              })()}
              {t >= T.zeroB - 0.4 && <Num x={PED_X} y={tgt0Y} text="0" size={220} weight={800} color={K.ink} sx={tgt0sx} sy={tgt0sy} />}
              {lockQ > 0 && lockY > PED_TOP - 1500 && <Lock x={PED_X + 40} y={lockY} q={0.72} straps={t >= T.six6 ? eout(t, T.six6, T.six6 + 0.12) : 0} strapW={170} strapH={150} />}

              {/* the equation before the machine */}
              {t >= T.div3 - 0.42 && t < T.zero2 + 0.02 && <Door x={X4 - 110} y={door4Y} ang={door4Ang} sy={door4Sy} />}
              {t >= T.zero1 - 0.42 && t < T.zero2 + 0.02 && <Num x={X4 + 110} y={ring4Y} text="0" size={300} weight={800} color={K.coral} sx={ring4sx} sy={ring4sy} />}
              {fallShadow(t, T.div3, X4 - 110, 90)}
              {fallShadow(t, T.zero1, X4 + 110, 200)}

              {/* numbers outside the machine (behind it: they vanish into the funnel) */}
              {FEEDS.map((f, i) => {
                const o = feedOutside(f, t, g);
                return o ? <Num key={i} x={o.x} y={o.y} text={f.n} size={f.size * o.s} weight={800} color={f.color} sx={o.sx} sy={o.sy} /> : null;
              })}
              {giant && <Num x={giant.x} y={giant.y} text="1.000.000" size={170} weight={800} color={K.ink} sx={giant.sx} sy={giant.sy} />}
              {t > T.million - 0.42 && t < T.million && <Shadow x={X4 - 30} y={G} w={700 * lin(t, T.million - 0.42, T.million)} h={12} />}
              {CROWD.filter((c) => c.behind).map((c, i) => (t >= c.at - 0.42 ? <Critter key={i} x={X4 + c.x} y={dropY(t, c.at, G + c.b, 0.42, G + c.b - 1000)} text={c.n} size={c.size} color={c.c} phase={(t - c.at) * 3} legs={false} sx={land(t, c.at, 0.14, 0.4)[0]} sy={land(t, c.at, 0.14, 0.4)[1]} /> : null))}

              {machVis && <Machine x={X4} y={gy(X4, t) + machDrop} ram={ram} sx={mSq[0]} sy={mSq[1]} rot={jamRot} lamp={lamp} chamber={chamber} />}
              {t > T.zero2 - 0.44 && t < T.zero2 && <Shadow x={X4} y={G} w={480 * lin(t, T.zero2 - 0.44, T.zero2)} h={12} />}
              {CROWD.filter((c) => !c.behind).map((c, i) => (t >= c.at - 0.42 ? (
                <Critter key={i} x={X4 + c.x + jamRot * 3} y={dropY(t, c.at, G + c.b, 0.42, G + c.b - 1000)} text={c.n} size={c.size} color={c.c} phase={t >= c.at ? (t - c.at) * 2.4 : 0}
                  sx={land(t, c.at, 0.14, 0.4)[0]} sy={land(t, c.at, 0.14, 0.4)[1]} face={c.x < -100 ? -1 : 1} legs={false} />
              ) : null))}
              {/* zeros pile */}
              {FEEDS.map((f, i) => {
                const z = outZero(f, t);
                return z ? <Num key={i} x={z.p[0]} y={z.p[1]} text="0" size={ZERO_SIZE} weight={800} color={K.coral} sx={z.sx} sy={z.sy} /> : null;
              })}
              <Puff x={X4 - 330} y={G} t={t} at={T.six4} s={1.6} />
              <Puff x={X4} y={G} t={t} at={T.zero2} s={2.2} />
              <Puff x={PED_X} y={PED_TOP} t={t} at={T.zeroB} s={1.2} />
            </g>
          )}

          {/* ================= scene 7 ================= */}
          {s7 && (
            <g>
              {t >= T.dilarang - 0.4 && t < 67.9 && (
                <RuleSign x={X7 - 110} y={G - (t < T.dilarang ? 700 * (1 - Math.pow(lin(t, T.dilarang - 0.4, T.dilarang), 2)) : -22 * bump(t, T.dilarang, T.dilarang + 0.3)) - 900 * eio(t, 67.35, 67.85)} q={1} hang rot={-5 * bump(t, T.iseng, T.iseng + 0.45)} cross={lin(t, T.iseng, T.iseng + 0.26)} />
              )}
              {t >= 62.7 && <g transform={`translate(${X7 + 128} ${G}) scale(${pop(t, 62.7, 0.34).toFixed(4)}) translate(${-(X7 + 128)} ${-G})`}><Pedestal x={X7 + 128} y={gy(X7 + 128, t)} w={430} h={PLAT} /></g>}
              
              {t >= T.bagi1 - 0.42 && <Num x={X7 + 40} y={divY} text="÷" size={300} weight={700} color={K.ink} sx={dsx} sy={dsy} />}
              {t >= T.zeroG - 0.42 && <Num x={X7 + 215} y={z7Y} text="0" size={300} weight={800} color={K.coral} sx={zsx} sy={zsy} />}
              {PROFS.map((pr, i) => {
                const q = pop(t, 61.38 + i * 0.1, 0.34);
                if (q <= 0.001) return null;
                const pp = profPose(i, t);
                return (
                  <g key={i} transform={`translate(${pr.x} ${G}) scale(${q.toFixed(4)}) translate(${-pr.x} ${-G})`}>
                    <Shadow x={pr.x} y={G} w={90} />
                    <Figure pose={pp} color={pr.c} lid={lidAt(t, [62.9 + i * 0.4, 66.4 + i * 0.3, 70.2 + i * 0.5])} kind="plain" front={<ProfGear pose={pp} cap={pr.cap} />} />
                  </g>
                );
              })}
              <Puff x={X7 + 215} y={G - PLAT} t={t} at={T.zeroG} s={1.4} />
            </g>
          )}

          {/* ================= Garis ================= */}
          {gShadow && <Shadow x={gShadow.x} y={gy(gShadow.x, t)} w={gShadow.w} />}
          <Puff x={1040} y={G} t={t} at={6.45} />
          <Figure pose={g} color={K.teal} lid={lid} kind="garis" />
          {/* thought "?" while searching */}
          {t >= T.angka0 && t < 31.9 && (() => {
            const q = popIO(t, T.angka0, 31.6, 0.32);
            return q > 0.001 ? <Hook x={hc[0] + 6} y={hc[1] - 52} k={0.36 * q} /> : null;
          })()}
          {/* sweat while exhausted */}
          {[40.3, 41.9, 43.5, 45.1, 46.7, 48.3].map((at, i) => {
            const k = lin(t, at, at + 0.9);
            if (k <= 0 || k >= 1) return null;
            const sc = Math.min(1, k * 5) * (1 - eio(k, 0.75, 1));
            return <Sweat key={i} x={hc[0] - 34 + (i % 2) * 64} y={hc[1] - 30 + 46 * eio(k, 0.1, 1)} s={0.9 * sc} />;
          })}
          {barrier && <Barrier x={barrier.x} y={barrier.y} rot={barrier.r} w={440} id="angkaBar" />}
          {t >= 70.0 && <Figure pose={g} color={K.teal} lid={lid} kind="garis" />}
          <Puff x={X7 + 125} y={G} t={t} at={69.4} s={1.4} />

          <path d={ground} stroke={K.ink} strokeWidth={6} fill="none" strokeLinejoin="round" />
        </g>

        {/* ================= screen layer ================= */}
        <EqLane t={t} states={LANE} y={1405} />
        {t >= 58.95 && t < 60.75 && (() => {
          const q = popIO(t, 59.0, 60.45, 0.32);
          if (q <= 0.001) return null;
          const k = Math.floor((t - 59.0) / 0.17);
          const done = t >= T.jawaban1;
          return (
            <g transform={`translate(540 330) scale(${q.toFixed(4)})`}>
              <rect x={-260} y={-130} width={520} height={260} rx={28} fill={K.ink} />
              <text x={0} y={-62} fontFamily={NUM} fontWeight={800} fontSize={52} textAnchor="middle" fill={K.mustard} letterSpacing={4}>JAWABAN</text>
              <rect x={-170} y={-36} width={340} height={136} rx={18} fill={K.bg} />
              <text x={0} y={70} fontFamily={NUM} fontWeight={800} fontSize={done ? 120 : 100} textAnchor="middle" fill={done ? K.coral : K.ink}
                transform={done ? `translate(0 32) scale(${pop(t, T.jawaban1, 0.3).toFixed(4)}) translate(0 -32)` : undefined}>{done ? '?' : ANSWERS[Math.max(0, k) % ANSWERS.length]}</text>
            </g>
          );
        })()}
        {t >= T.terdefinisi - 0.14 && t < 65.8 && (
          <g transform={`translate(540 520) scale(${(1 - eio(t, 65.5, 65.72)).toFixed(4)}) translate(-540 -520)`}>
            <Stamp x={540} y={520} lines={['TIDAK', 'TERDEFINISI']} q={lin(t, T.terdefinisi - 0.14, T.terdefinisi)} size={104} w={820} />
          </g>
        )}
      </svg>

      {/* titles */}
      <TitleWords t={t} out={9.3} lines={[
        {y: 330, size: 120, words: [{s: 'KENAPA', at: T.kenapa}, {s: 'SIH', at: T.sih}]},
        {y: 470, size: 120, words: [{s: 'NGGAK', at: T.nggak0}, {s: 'BOLEH', at: T.boleh}]},
        {y: 700, size: 210, words: [{s: 'BAGI', at: T.bagi0}, {s: '0?', at: T.zeroQ, c: K.coral}]},
      ]} />
      <TitleWords t={t} out={24.95} lines={[
        {y: 320, size: 112, words: [{s: 'PEMBAGIAN', at: T.pembagian}]},
        {y: 450, size: 112, words: [{s: '=', at: T.itu0, c: K.mustard}, {s: 'PERKALIAN', at: T.perkalian, c: K.blue}]},
        {y: 600, size: 128, words: [{s: 'DIBALIK', at: T.dibalik, c: K.coral}]},
      ]} />
      <TitleWords t={t} out={47.55} lines={[
        {y: 300, size: 112, words: [{s: 'NGGAK', at: T.nggak1}, {s: 'ADA', at: T.ada0}]},
        {y: 430, size: 112, words: [{s: 'SATU', at: T.satu}, {s: 'PUN', at: T.pun1}]},
        {y: 560, size: 84, words: [{s: 'YANG', at: T.yang2}, {s: 'BISA', at: T.bisa}, {s: 'JADI', at: T.jadi2}, {s: '6', at: T.six6, c: K.coral}]},
      ]} />
      <TitleWords t={t} out={99} lines={[
        {y: 400, size: 190, words: [{s: '÷', at: T.pertanyaan}, {s: '0', at: T.pertanyaan + 0.12, c: K.coral}, {s: '=', at: 69.2}, {s: '?', at: T.sendiri, c: K.mustard}]},
        {y: 545, size: 100, words: [{s: 'NGGAK', at: T.nggak4}, {s: 'PUNYA', at: T.punya}]},
        {y: 680, size: 124, words: [{s: 'JAWABAN.', at: T.jawaban2, c: K.coral}]},
      ]} />
      <Caption t={t} pages={PAGES} top={1560} />
    </AbsoluteFill>
  );
};
void mk;
