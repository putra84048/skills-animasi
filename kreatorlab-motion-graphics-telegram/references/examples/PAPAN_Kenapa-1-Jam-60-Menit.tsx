// REFERENCE DEMO (Kreatorlab Motion Graphics v1.15) — read for structure only: scenes, camera moves, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts, and
// `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// Since this demo was written the kit gained helpers for the same jobs (src/styles/papan/props.tsx): `CLASS` layouts +
// camera stations, `ClassSvg`, `ClassroomBack`, `BoardScenes`, `ChalkRow`/`rowLayout`, `PencilLine`, `InsertPanel`,
// `talkAt`, `blinkTimes`, `bump`, `laughBob`, `aimAt`, `KID_LOOKS` — prefer them over this file's local copies.
// This episode is PORTRAIT only (world viewBox, inserts and cameras are laid out for 1080×1920). For landscape use
// `useClass()` (CLASS.landscape: wider room, kids spread, board station with the teacher beside the board), place every
// camera from `L.cams`, inserts with `insertY(…, fr.H)` + `<InsertPanel>` — see STYLES.md PAPAN → Landscape.
// The cast names (Sari, Budi, Dodi) and the "1 jam = 60 menit" board texts belong to this demo only.
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import {makeCues} from '../../lib/cues';
import {CaptionPage} from '../../components/WordCaptions';
import {camera, drawOn, lerp, pagesFor, rnd, roughEllipse, roughLine, roughRect, StyleFonts, useTime, World} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {
  Arm, BOARD, BoardBack, Bunting, Caption, ChalkDefs, ChalkLine, ChalkText, chalkTipX, chalkW, clamp01, Clock, Desk, DustSpecks, eio, eout,
  Eraser, eraserFor, HandKind, hold, Kid, KID_ARMS, KidLook, lerpArm, lidAt, Mark, mirrorArm, Mood, PAP, pop, popIO, Reveal, Room, squash,
  Teacher, TEACH_ARMS, TeacherDesk, Title, Tray, usePapFonts, Window, Wipe, WipeDust, Wiped,
} from '../../styles/papan/kit';
import {
  BigHand, ChalkStamp, CHECK, CountDisc, crescentPath, DeskTop, fingerTip, handOutline, handToScreen, Hatch, insertY, NotebookPage,
  PencilHand, Pill, pyramidPath, SchoolBell, segPoint, SpeechCloud, starPath, wedgeOne, wedgePath, wedgeTen,
} from '../../styles/papan/props';
import wordsFile from './words.json';

// PAPAN episode — "Kenapa 1 jam 60 menit?" (97.7 s VO). One warm flat classroom: a wall clock above a green chalkboard
// whose chalk writes itself, a felt eraser wiping between beats (new chalk already appears behind it), a batik teacher
// with a pointer and three SD students (Sari, Budi, Dodi) who ask, laugh, count on their fingers and pack up at the
// bell. Shots: clock close-up → board ↔ class, student close-ups, two slide-up inserts (Sari's counting hands, Budi's
// notebook). Flat colours, outlines, no gradients/blur/filters; everything is a pure function of t.

type RawW = {word: string; start: number; end: number};
const C = makeCues({method: 'whisper (papan words.json)', duration: 97.724, words: (wordsFile as RawW[]).map((w, i) => ({i, ...w}))});
export const PAPAN_DURATION = C.duration + 1.2;
const END = PAPAN_DURATION;
const K = PAP;

/** start of word i, asserting its text (a changed words.json fails loudly). */
const cue = (i: number, w: string) => {
  const x = C.words[i];
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!x || norm(x.word) !== norm(w)) throw new Error(`papan word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};
const T = {
  kenapa0: cue(0, 'kenapa'), satu: cue(1, '1'), jam0: cue(2, 'jam'), e60a: cue(4, '60'), menit0: cue(5, 'menit'), kenapa1: cue(6, 'kenapa'), nggak0: cue(7, 'nggak'),
  s100a: cue(8, '100'), biar: cue(9, 'biar'), gampang0: cue(10, 'gampang'),
  jawab: cue(11, 'jawabannya'), zaman: cue(14, 'zaman'), lebih: cue(16, 'lebih'), ribu4: cue(18, '4000'), meso: cue(22, 'mesopotamia'),
  orang: cue(23, 'orang'), sumeria: cue(24, 'sumeria'), babilonia: cue(26, 'babilonia'), ngitung: cue(27, 'ngitung'), basis: cue(29, 'basis'), b60: cue(30, '60'),
  bukan: cue(31, 'bukan'), b10: cue(32, '10'), kita: cue(34, 'kita'),
  kenapa2: cue(35, 'kenapa'), q60: cue(36, '60'), karena: cue(37, 'karena'), gampang1: cue(39, 'gampang'), dibagi0: cue(41, 'dibagi'),
  d2: cue(43, '2'), d3: cue(44, '3'), d4: cue(45, '4'), d5: cue(46, '5'), d6: cue(47, '6'), d10: cue(48, '10'), d12: cue(49, '12'), d15: cue(50, '15'),
  d20: cue(51, '20'), d30: cue(52, '30'), semua: cue(53, 'semua'), bulat: cue(55, 'bulat'),
  coba0: cue(56, 'coba'), c100: cue(57, '100'), dibagi2: cue(58, 'dibagi'), c3: cue(59, '3'), run: cue(60, '33333'), nggak1: cue(61, 'nggak'), abis: cue(62, 'abis-abis'),
  makanya: cue(63, 'makanya'), setengah: cue(64, 'setengah'), m30: cue(67, '30'), sepertiga: cue(69, 'sepertiga'), m20: cue(71, '20'), rapi: cue(73, 'rapi'),
  ada1: cue(74, 'ada'), teori0: cue(76, 'teori'), coba1: cue(79, 'coba'), lihat0: cue(80, 'lihat'), tiap0: cue(83, 'tiap'), r3: cue(86, '3'), ruas0: cue(87, 'ruas'),
  j4: cue(88, '4'), j12: cue(91, '12'), ruas1: cue(92, 'ruas'), hitung: cue(93, 'hitung'), jempol: cue(95, 'jempol'), tangan: cue(96, 'tangan'), nyimpen: cue(98, 'nyimpen'),
  berapa: cue(99, 'berapa'), f5: cue(102, '5'), jari5: cue(103, 'jari'), e12: cue(104, '12'), kali1: cue(105, 'kali'), e5: cue(106, '5'), e60: cue(107, '60'),
  tapi: cue(108, 'tapi'), teori1: cue(111, 'teori'), belum0: cue(113, 'belum'), pasti: cue(116, 'pasti'),
  terus: cue(117, 'terus'), sehari0: cue(119, 'sehari'), h24: cue(120, '24'), mesir: cue(124, 'mesir'), siang: cue(126, 'siang'), s12: cue(128, '12'),
  malam: cue(129, 'malam'), m12: cue(131, '12'), ngikutin: cue(132, 'ngikutin'), satu2: cue(138, 'satu'), p12a: cue(139, '12'), tambah: cue(140, 'tambah'),
  p12b: cue(141, '12'), p24: cue(142, '24'),
  pernah: cue(143, 'pernah'), ganti: cue(147, 'ganti'), revolusi: cue(150, 'revolusi'), sehari1: cue(152, 'sehari'), j10: cue(154, '10'), sejam: cue(156, 'sejam'),
  s100: cue(157, '100'), nggak2: cue(159, 'nggak'), laku: cue(160, 'laku'), belum1: cue(161, 'belum'), dua: cue(163, '2'), batal: cue(166, 'dibatalin'),
  jadi: cue(167, 'jadi'), jam2: cue(171, 'jam'), mtk: cue(175, 'matematika'), umur: cue(176, 'umur'), ribuan: cue(177, 'ribuan'), tahunEnd: cue(178, 'tahun'),
};
const PAGES: CaptionPage[] = pagesFor(C.words, 3, 18);

// ===================================================================== world layout (same classroom as the prototype)
const FLOOR = 1560;
const BX = -480; // board-local → world x
const bw = (x: number, y: number): [number, number] => [x + BX, y];
const TEACH = {x: 765, y: 1600, s: 1};
const KIDS = [{x: -590, y: 2330, s: 1.08}, {x: 0, y: 2390, s: 1.12}, {x: 590, y: 2330, s: 1.08}];
const SARI: KidLook = {skin: '#F1C6A0', hair: 'bob', bow: K.red};
const BUDI: KidLook = {skin: '#E2AE82', hair: 'spike'};
const DODI: KidLook = {skin: '#C98D62', hair: 'buzz'};
const CLOCK = {x: 0, y: -175, r: 95};

// ===================================================================== wipes + inserts
const wp = (at: number): Wipe => ({at, dur: 0.55});
const W1 = wp(4.72), W2 = wp(11.08), W3 = wp(17.45), W4 = wp(31.62), W5 = wp(38.5), W6 = wp(45.7), W7 = wp(66.2), W8 = wp(69.3), W9 = wp(80.6), W10 = wp(92.3);
const WIPES = [W1, W2, W3, W4, W5, W6, W7, W8, W9, W10];
const HAND_IN = 48.85, HAND_OUT = 59.5; // Sari's hands
const NOTE_IN = 77.45, NOTE_OUT = 80.18; // Budi's notebook

// ===================================================================== camera
const BOARD_P = {x: 0, y: 610, s: 1};
const camAt = (t: number) =>
  camera(t, {x: 0, y: -150, s: 2.2, r: 0}, [
    {from: 0.55, to: 1.5, ...BOARD_P},
    {from: 2.05, to: 2.7, x: 300, y: 1560, s: 0.78}, // Dodi asks
    {from: 4.15, to: 4.72, ...BOARD_P},
    {from: 7.0, to: 10.6, x: 0, y: 600, s: 1.06},
    {from: 10.6, to: 11.05, ...BOARD_P},
    {from: 15.6, to: 16.32, x: 0, y: 1960, s: 1.4}, // Budi: 10 fingers
    {from: 16.85, to: 17.55, ...BOARD_P},
    {from: 18.95, to: 19.5, x: 400, y: 760, s: 1.08}, // teacher close
    {from: 21.15, to: 21.65, ...BOARD_P},
    {from: 21.65, to: 29.6, x: 0, y: 604, s: 1.05},
    {from: 31.2, to: 31.6, ...BOARD_P},
    {from: 34.6, to: 37.0, x: 760, y: 560, s: 1}, // follow the endless 3s
    {from: 37.2, to: 37.75, x: 170, y: 1260, s: 0.62}, // class laughs
    {from: 38.0, to: 38.5, x: 0, y: 610, s: 1.04},
    {from: 44.85, to: 45.75, x: 88, y: 1210, s: 0.6}, // wide
    {from: 47.3, to: 47.95, x: -470, y: 1940, s: 1.4}, // Sari looks at her hand
    {from: 49.3, to: 49.31, ...BOARD_P}, // hidden by the insert
    {from: 64.3, to: 64.9, x: 88, y: 1210, s: 0.6},
    {from: 68.7, to: 69.25, ...BOARD_P},
    {from: 87.55, to: 88.05, x: 88, y: 1210, s: 0.6}, // "Nggak laku"
    {from: 89.4, to: 89.9, ...BOARD_P},
    {from: 92.9, to: 93.6, x: 170, y: 470, s: 0.78}, // clock + board + teacher
    {from: 97.1, to: 97.85, x: 88, y: 1210, s: 0.6}, // end card
  ]);

// ===================================================================== board helpers
const rowLayout = (segs: string[], size: number, cx: number, gap = 28) => {
  const ws = segs.map((s) => chalkW(s, size));
  const tot = ws.reduce((a, b) => a + b, 0) + gap * (segs.length - 1);
  let x = cx - tot / 2;
  return ws.map((w) => {
    const r = {x, w};
    x += w + gap;
    return r;
  });
};
type Seg = {text: string; at: number; color?: string; cps?: number};
const Row: React.FC<{t: number; id: string; y: number; size: number; segs: Seg[]; cx?: number; gap?: number}> = ({t, id, y, size, segs, cx = 480, gap = 28}) => {
  const L = rowLayout(segs.map((s) => s.text), size, cx, gap);
  return (
    <g>
      {segs.map((s, i) => <ChalkText key={i} id={`${id}${i}`} t={t} x={L[i].x} y={y} text={s.text} size={size} at={s.at} cps={s.cps ?? 14} color={s.color} anchor="start" />)}
    </g>
  );
};

// ---------------------------------------------------------------- B1: 1 jam = 60 menit — kenapa nggak 100?
const B1: React.FC<{t: number}> = ({t}) => {
  // one string (separately placed segments drift in Kalam); "6" lands on the spoken "60"
  const full = '1 jam = 60 menit', sz = 104;
  const x0 = 480 - chalkW(full, sz) / 2;
  const c60 = x0 + (chalkW('1 jam = ', sz) + chalkW('1 jam = 60', sz)) / 2;
  return (
  <g>
    <ChalkText id="b1a" t={t} x={480} y={250} text={full} size={sz} at={T.satu - 0.05} cps={8 / (T.e60a - T.satu + 0.05)} />
    <ChalkLine t={t} d={roughEllipse(c60, 214, 82, 66, 13, 0.05)} at={T.menit0 + 0.05} dur={0.3} color={K.yellow} w={8} />
    <ChalkLine t={t} d={roughLine([120, 296], [840, 300], 11, 5)} at={T.menit0 + 0.4} dur={0.3} color={K.yellow} w={8} />
    <ChalkText id="b1k" t={t} x={480} y={470} text="kenapa nggak" size={66} at={T.kenapa1 + 0.02} cps={18} color={K.blue} />
    <ChalkText id="b1h" t={t} x={480} y={720} text="100 ?" size={210} at={T.s100a - 0.06} cps={11} color={K.pink} />
    <ChalkText id="b1g" t={t} x={480} y={880} text="biar gampang?" size={70} at={T.biar} cps={20} />
    <ChalkLine t={t} d={roughEllipse(400, 650, 190, 110, 17, 0.05)} at={T.gampang0 + 0.2} dur={0.32} color={K.pink} w={8} />
  </g>
  );
};

// ---------------------------------------------------------------- B2: Mesopotamia map
const EUPH = 'M 110 340 C 190 430 170 520 290 600 S 450 760 560 850 S 690 930 760 975';
const TIGR = 'M 430 330 C 480 410 450 490 545 565 S 650 700 690 800 S 740 900 762 975';
const GULF = 'M 740 970 Q 840 950 940 1010 L 940 1110 L 640 1110 Q 690 1030 740 970 Z';
const MOUNT = 'M 60 340 L 110 290 L 150 330 L 210 272 L 270 334 M 360 334 L 420 280 L 470 330 L 520 290 L 570 336';
const B2: React.FC<{t: number}> = ({t}) => (
  <g>
    <ChalkLine t={t} d={MOUNT} at={W1.at + 0.12} dur={0.5} w={7} />
    <ChalkLine t={t} d={EUPH} at={W1.at + 0.3} dur={1.0} color={K.blue} w={12} />
    <ChalkLine t={t} d={TIGR} at={W1.at + 0.5} dur={1.0} color={K.blue} w={12} />
    <ChalkLine t={t} d={GULF} at={T.jawab + 0.5} dur={0.4} color={K.blue} w={8} />
    <Hatch t={t} id="gulf" clip={GULF} box={[640, 950, 940, 1100]} at={T.jawab + 0.8} dur={0.5} color={K.blue} gap={36} w={9} />
    <ChalkText id="b2e" t={t} x={150} y={730} text="Efrat" size={58} at={T.jawab + 0.95} cps={16} color={K.blue} />
    <ChalkText id="b2t" t={t} x={720} y={520} text="Tigris" size={58} at={T.jawab + 1.15} cps={16} color={K.blue} />
    <ChalkText id="b2z" t={t} x={480} y={140} text="ZAMAN KUNO" size={104} at={T.zaman - 0.02} cps={16} />
    <ChalkText id="b2y" t={t} x={480} y={236} text="± 4.000 tahun lalu" size={64} at={T.ribu4 - 0.05} cps={20} color={K.yellow} />
    <ChalkText id="b2m" t={t} x={410} y={1050} text="MESOPOTAMIA" size={74} at={T.meso - 0.02} cps={18} color={K.yellow} />
    <ChalkLine t={t} d="M 470 990 Q 470 860 540 730" at={T.meso + 0.55} dur={0.25} color={K.yellow} w={8} />
    <ChalkLine t={t} d="M 500 752 L 540 730 L 548 776" at={T.meso + 0.78} dur={0.12} color={K.yellow} w={8} />
    <ChalkText id="b2a" t={t} x={600} y={690} text="antara sungai" size={40} at={T.meso + 0.6} cps={22} color={K.yellow} anchor="start" />
  </g>
);

// ---------------------------------------------------------------- B3: Sumeria → Babilonia, clay tablet, basis 60
const TAB_ROWS = [
  [wedgeTen(330, 400), wedgeOne(380, 380), wedgeOne(410, 380), wedgeTen(500, 400), wedgeTen(540, 400), wedgeOne(590, 380)],
  [wedgeOne(330, 470), wedgeOne(360, 470), wedgeOne(390, 470), wedgeTen(470, 490), wedgeOne(530, 470), wedgeOne(560, 470), wedgeOne(590, 470), wedgeOne(620, 470)],
  [wedgeTen(330, 580), wedgeTen(370, 580), wedgeTen(410, 580), wedgeOne(470, 560), wedgeTen(560, 580), wedgeOne(610, 560)],
  [wedgeOne(330, 650), wedgeTen(390, 670), wedgeOne(450, 650), wedgeOne(480, 650), wedgeTen(560, 670), wedgeTen(600, 670)],
].map((r) => r.join(' '));
const B3: React.FC<{t: number}> = ({t}) => {
  const L = rowLayout(['basis', '60'], 116, 480, 34);
  return (
    <g>
      <ChalkText id="b3s" t={t} x={220} y={150} text="SUMERIA" size={80} at={T.sumeria - 0.02} cps={16} />
      <ChalkLine t={t} d={roughLine([410, 124], [550, 126], 31, 4)} at={T.sumeria + 0.65} dur={0.25} color={K.yellow} w={8} />
      <ChalkLine t={t} d="M 522 104 L 552 126 L 522 148" at={T.sumeria + 0.88} dur={0.12} color={K.yellow} w={8} />
      <ChalkText id="b3b" t={t} x={750} y={150} text="BABILONIA" size={80} at={T.babilonia - 0.02} cps={18} />
      <ChalkLine t={t} d={roughRect(282, 320, 396, 410, 33, 6)} at={W2.at + 0.22} dur={0.5} color={K.yellow} w={9} />
      {TAB_ROWS.map((d, i) => <ChalkLine key={i} t={t} d={d} at={T.ngitung - 0.25 + i * 0.22} dur={0.24} w={6} />)}
      <ChalkText id="b3c" t={t} x={480} y={790} text="tablet tanah liat" size={44} at={T.ngitung + 0.5} cps={24} color={K.yellow} />
      <ChalkText id="b3p" t={t} x={L[0].x} y={940} text="basis" size={116} at={T.basis - 0.02} cps={14} anchor="start" />
      <ChalkText id="b3n" t={t} x={L[1].x} y={940} text="60" size={116} at={T.b60 - 0.04} cps={10} color={K.yellow} anchor="start" />
      <ChalkLine t={t} d={roughEllipse(L[1].x + L[1].w / 2, 900, L[1].w * 0.85, 76, 37, 0.05)} at={T.b60 + 0.3} dur={0.3} color={K.yellow} w={9} />
      <ChalkText id="b3k" t={t} x={480} y={1062} text="bukan 10" size={70} at={T.bukan - 0.02} cps={14} color={K.pink} />
    </g>
  );
};

// ---------------------------------------------------------------- B4: 60 is easy to divide
const DIVS = [2, 3, 4, 5, 6, 10, 12, 15, 20, 30];
const DIV_T = [T.d2, T.d3, T.d4, T.d5, T.d6, T.d10, T.d12, T.d15, T.d20, T.d30];
const cell = (i: number) => ({x: 112 + (i % 5) * 184, y: i < 5 ? 590 : 836});
const B4: React.FC<{t: number}> = ({t}) => (
  <g>
    <ChalkText id="b4k" t={t} x={190} y={150} text="kenapa" size={60} at={T.kenapa2 - 0.02} cps={16} color={K.blue} />
    <ChalkText id="b4s" t={t} x={470} y={276} text="60" size={230} at={T.q60 - 0.08} cps={8} color={K.yellow} />
    <ChalkText id="b4q" t={t} x={690} y={270} text="?" size={160} at={T.q60 + 0.28} cps={6} color={K.pink} />
    <ChalkText id="b4g" t={t} x={480} y={398} text="gampang dibagi!" size={66} at={T.gampang1 - 0.02} cps={18} />
    <ChalkLine t={t} d={roughLine([250, 420], [710, 424], 41, 5)} at={T.dibagi0 + 0.1} dur={0.25} color={K.yellow} w={7} />
    {DIVS.map((n, i) => {
      const c = cell(i);
      const at = DIV_T[i];
      return (
        <g key={n}>
          <ChalkText id={`b4d${i}`} t={t} x={c.x} y={c.y} text={`÷${n}`} size={92} at={at - 0.06} cps={16} />
          <ChalkLine t={t} d={roughEllipse(c.x, c.y - 32, 80, 62, 50 + i, 0.05)} at={at + 0.16} dur={0.24} color={K.yellow} w={8} />
          <ChalkText id={`b4r${i}`} t={t} x={c.x} y={c.y + 100} text={`${60 / n}`} size={60} at={T.semua + i * 0.05} cps={18} color={K.yellow} />
        </g>
      );
    })}
    <ChalkText id="b4b" t={t} x={440} y={1060} text="semua bulat" size={86} at={T.semua + 0.4} cps={18} color={K.yellow} />
    <ChalkLine t={t} d={CHECK(760, 1022, 1.1)} at={T.bulat} dur={0.22} color={K.yellow} w={11} />
  </g>
);

// ---------------------------------------------------------------- B5: 100 ÷ 3 = 33,333… running off the board
const RUN = '33,' + '3'.repeat(24) + '…';
const RUN_AT = T.run - 0.03, RUN_CPS = RUN.length / 3.15, RUN_Y = 450, RUN_X = 60, RUN_S = 120;
const RunText: React.FC<{t: number; wall?: boolean}> = ({t, wall}) => (
  <ChalkText id={wall ? 'runw' : 'runb'} t={t} x={RUN_X} y={RUN_Y} text={RUN} size={RUN_S} at={RUN_AT} cps={RUN_CPS} anchor="start" grain={!wall} outline={wall} double={!wall} />
);
const B5: React.FC<{t: number}> = ({t}) => (
  <g>
    <Row t={t} id="b5r" y={250} size={150} segs={[{text: '100', at: T.c100 - 0.05, cps: 10}, {text: '÷ 3 =', at: T.dibagi2 - 0.02, cps: 12}]} gap={40} />
    <RunText t={t} />
    <ChalkText id="b5n" t={t} x={480} y={720} text="nggak abis-abis!" size={84} at={T.nggak1 - 0.02} cps={20} color={K.pink} />
    <ChalkLine t={t} d={roughLine([170, 750], [790, 754], 51, 5)} at={T.abis + 0.5} dur={0.25} color={K.pink} w={8} />
  </g>
);

// ---------------------------------------------------------------- B6: clock pizza
const PZ = {x: 480, y: 530, r: 290};
const B6: React.FC<{t: number}> = ({t}) => {
  const c0 = W5.at + 0.25;
  const ang = (a: number, r: number) => [PZ.x + Math.sin((a * Math.PI) / 180) * r, PZ.y - Math.cos((a * Math.PI) / 180) * r] as const;
  const L1 = rowLayout(['1/2 jam', '= 30 menit'], 66, 480, 24), L2 = rowLayout(['1/3 jam', '= 20 menit'], 66, 480, 24);
  return (
    <g>
      <ChalkText id="b6t" t={t} x={480} y={128} text="60 menit" size={84} at={c0 + 0.05} cps={18} />
      <Hatch t={t} id="half" clip={wedgePath(PZ.x, PZ.y, PZ.r - 8, 0, 180)} box={[PZ.x, PZ.y - PZ.r, PZ.x + PZ.r, PZ.y + PZ.r]} at={T.setengah + 0.05} dur={0.6} color={K.yellow} gap={42} w={11} />
      <Hatch t={t} id="third" clip={wedgePath(PZ.x, PZ.y, PZ.r - 8, 240, 360)} box={[PZ.x - PZ.r, PZ.y - PZ.r, PZ.x, PZ.y + PZ.r * 0.5]} at={T.sepertiga + 0.05} dur={0.55} color={K.pink} gap={42} w={11} />
      <ChalkLine t={t} d={roughEllipse(PZ.x, PZ.y, PZ.r, PZ.r, 61, 0.02, 1.04)} at={c0} dur={0.6} w={10} />
      {Array.from({length: 12}, (_, i) => {
        const [x0, y0] = ang(i * 30, PZ.r - 30), [x1, y1] = ang(i * 30, PZ.r - 4);
        return <ChalkLine key={i} t={t} d={`M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`} at={c0 + 0.5 + i * 0.04} dur={0.1} w={8} />;
      })}
      {[[12, 0], [3, 90], [6, 180], [9, 270]].map(([n, a], i) => {
        const [x, y] = ang(a, PZ.r - 72);
        return <ChalkText key={n} id={`b6n${n}`} t={t} x={x} y={y + 22} text={`${n}`} size={60} at={c0 + 0.9 + i * 0.08} cps={14} />;
      })}
      <ChalkLine t={t} d={`M ${PZ.x} ${PZ.y - PZ.r} L ${PZ.x} ${PZ.y + PZ.r}`} at={T.setengah - 0.1} dur={0.3} color={K.yellow} w={9} />
      <ChalkText id="b6h" t={t} x={600} y={470} text="1/2" size={100} at={T.setengah + 0.3} cps={10} />
      <ChalkLine t={t} d={`M ${PZ.x} ${PZ.y} L ${ang(240, PZ.r)[0].toFixed(1)} ${ang(240, PZ.r)[1].toFixed(1)}`} at={T.sepertiga - 0.1} dur={0.25} color={K.pink} w={9} />
      <ChalkText id="b6s" t={t} x={370} y={450} text="1/3" size={88} at={T.sepertiga + 0.3} cps={10} />
      <ChalkText id="b6a" t={t} x={L1[0].x} y={950} text="1/2 jam" size={66} at={T.setengah} cps={16} color={K.yellow} anchor="start" />
      <ChalkText id="b6b" t={t} x={L1[1].x} y={950} text="= 30 menit" size={66} at={T.m30 - 0.05} cps={18} anchor="start" />
      <ChalkText id="b6c" t={t} x={L2[0].x} y={1050} text="1/3 jam" size={66} at={T.sepertiga} cps={16} color={K.pink} anchor="start" />
      <ChalkText id="b6d" t={t} x={L2[1].x} y={1050} text="= 20 menit" size={66} at={T.m20 - 0.05} cps={18} anchor="start" />
      <ChalkStamp t={t} id="rapi" at={T.rapi} x={810} y={130} text="RAPI!" size={74} color={K.yellow} rot={8} />
    </g>
  );
};

// ---------------------------------------------------------------- B7: finger theory
const HO = handOutline();
const B7: React.FC<{t: number}> = ({t}) => (
  <g>
    <ChalkText id="b7t" t={t} x={480} y={128} text="TEORI JARI" size={100} at={T.teori0 - 0.02} cps={16} />
    <g transform="translate(262 905) scale(0.9)">
      <ChalkLine t={t} d={HO.outline} at={W6.at + 0.3} dur={1.0} w={9} />
      <ChalkLine t={t} d={HO.creases} at={T.coba1} dur={0.35} color={K.yellow} w={9} />
    </g>
    <ChalkText id="b7q" t={t} x={262} y={1020} text="12 ruas?" size={56} at={T.lihat0} cps={18} color={K.blue} />
    <ChalkText id="b7a" t={t} x={690} y={390} text="12" size={130} at={T.e12 - 0.05} cps={10} color={K.yellow} />
    <ChalkText id="b7b" t={t} x={812} y={378} text="ruas" size={50} at={T.e12 + 0.2} cps={18} anchor="start" />
    <ChalkText id="b7c" t={t} x={690} y={570} text="× 5" size={130} at={T.kali1 - 0.04} cps={9} />
    <ChalkText id="b7d" t={t} x={812} y={556} text="jari" size={50} at={T.e5 + 0.15} cps={18} anchor="start" />
    <ChalkLine t={t} d={roughLine([560, 612], [890, 616], 71, 5)} at={T.e5 + 0.35} dur={0.22} w={8} />
    <ChalkText id="b7e" t={t} x={712} y={800} text="60" size={180} at={T.e60 - 0.05} cps={8} color={K.yellow} />
    <ChalkLine t={t} d={roughEllipse(712, 738, 128, 92, 73, 0.05)} at={T.e60 + 0.32} dur={0.3} color={K.yellow} w={10} />
    <ChalkStamp t={t} id="teori" at={T.teori1 - 0.02} x={712} y={960} text="TEORI" size={84} rot={-8} />
    <ChalkText id="b7f" t={t} x={480} y={1072} text="belum ada bukti pasti" size={56} at={T.belum0 - 0.02} cps={24} color={K.pink} />
  </g>
);

// ---------------------------------------------------------------- B8: 24 hours?
const RAYS8 = Array.from({length: 8}, (_, i) => {
  const a = (i * 45 * Math.PI) / 180;
  return `M ${(250 + Math.cos(a) * 76).toFixed(1)} ${(800 + Math.sin(a) * 76).toFixed(1)} L ${(250 + Math.cos(a) * 110).toFixed(1)} ${(800 + Math.sin(a) * 110).toFixed(1)}`;
}).join(' ');
const B8: React.FC<{t: number}> = ({t}) => {
  const c0 = W7.at + 0.2;
  return (
    <g>
      <ChalkLine t={t} d={roughEllipse(250, 800, 56, 56, 81, 0.03)} at={c0 + 0.25} dur={0.35} color={K.yellow} w={9} />
      <ChalkLine t={t} d={RAYS8} at={c0 + 0.55} dur={0.35} color={K.yellow} w={8} />
      <ChalkLine t={t} d={crescentPath(720, 800, 66)} at={c0 + 0.45} dur={0.4} color={K.blue} w={9} />
      <ChalkText id="b8a" t={t} x={250} y={980} text="siang" size={58} at={c0 + 0.7} cps={14} />
      <ChalkText id="b8b" t={t} x={720} y={980} text="malam" size={58} at={c0 + 0.85} cps={14} />
      <ChalkText id="b8c" t={t} x={480} y={240} text="SEHARI =" size={100} at={T.sehari0 - 0.03} cps={16} />
      <ChalkText id="b8d" t={t} x={480} y={500} text="24 JAM?" size={180} at={T.h24 - 0.05} cps={12} color={K.yellow} />
    </g>
  );
};

// ---------------------------------------------------------------- B9: ancient Egypt — 12 + 12
const SUN = {x: 240, y: 400, r: 64};
const SUN_RAYS = Array.from({length: 12}, (_, i) => {
  const a = ((i * 30 - 90) * Math.PI) / 180;
  return `M ${(SUN.x + Math.cos(a) * 88).toFixed(1)} ${(SUN.y + Math.sin(a) * 88).toFixed(1)} L ${(SUN.x + Math.cos(a) * 140).toFixed(1)} ${(SUN.y + Math.sin(a) * 140).toFixed(1)}`;
});
const STARS = Array.from({length: 12}, (_, k) => {
  const c = k % 4, r = Math.floor(k / 4);
  return {x: 568 + c * 106 + (rnd(k * 3.3) - 0.5) * 30, y: 430 + r * 92 + (rnd(k * 5.1) - 0.5) * 22 + (c % 2) * 20, r: 34 + rnd(k * 2.2) * 8, at: T.ngikutin + 0.05 + k * 0.19};
});
const B9: React.FC<{t: number}> = ({t}) => (
  <g>
    <ChalkLine t={t} d={pyramidPath(480, 820, 170, 230)} at={W8.at + 0.35} dur={0.6} w={8} />
    <ChalkLine t={t} d={pyramidPath(300, 920, 90, 130)} at={W8.at + 0.45} dur={0.45} w={7} />
    <ChalkLine t={t} d={pyramidPath(670, 900, 110, 150)} at={W8.at + 0.55} dur={0.45} w={7} />
    <ChalkLine t={t} d={roughLine([80, 1052], [880, 1054], 91, 4)} at={W8.at + 0.4} dur={0.4} color={K.yellow} w={7} />
    <ChalkText id="b9t" t={t} x={480} y={128} text="MESIR KUNO" size={100} at={T.mesir - 0.02} cps={16} />
    <ChalkLine t={t} d={roughLine([480, 220], [482, 760], 93, 4)} at={T.siang - 0.15} dur={0.3} w={6} />
    <ChalkLine t={t} d={roughEllipse(SUN.x, SUN.y, SUN.r, SUN.r, 95, 0.03)} at={T.siang} dur={0.3} color={K.yellow} w={9} />
    {SUN_RAYS.map((d, i) => <ChalkLine key={i} t={t} d={d} at={T.siang + 0.4 + i * 0.045} dur={0.1} color={K.yellow} w={8} />)}
    <ChalkText id="b9s" t={t} x={SUN.x} y={630} text="SIANG" size={58} at={T.siang + 0.05} cps={16} />
    <ChalkText id="b9a" t={t} x={SUN.x} y={740} text="12" size={96} at={T.s12 - 0.05} cps={10} color={K.yellow} />
    <ChalkLine t={t} d={crescentPath(700, 316, 62)} at={T.malam - 0.02} dur={0.35} color={K.blue} w={9} />
    <ChalkText id="b9m" t={t} x={720} y={690} text="MALAM" size={58} at={T.malam + 0.05} cps={16} color={K.blue} />
    <ChalkText id="b9b" t={t} x={720} y={790} text="12" size={96} at={T.m12 - 0.05} cps={10} color={K.yellow} />
    {STARS.map((s, k) => (
      <g key={k} transform={`translate(${s.x} ${s.y}) scale(${(0.5 + 0.5 * pop(t, s.at, 0.28)).toFixed(3)}) translate(${-s.x} ${-s.y})`}>
        <ChalkLine t={t} d={starPath(s.x, s.y, s.r, k * 11)} at={s.at} dur={0.14} color={k % 3 === 0 ? K.yellow : K.white} w={6} />
      </g>
    ))}
  </g>
);

// ---------------------------------------------------------------- B10: French decimal time
const DC = {x: 480, y: 480, r: 230};
const dcPt = (k: number, r: number) => [DC.x + Math.sin((k * 36 * Math.PI) / 180) * r, DC.y - Math.cos((k * 36 * Math.PI) / 180) * r] as const;
const B10: React.FC<{t: number}> = ({t}) => {
  const c0 = W9.at + 0.2;
  const L1 = rowLayout(['1 hari', '= 10 jam'], 72, 480, 24), L2 = rowLayout(['1 jam', '= 100 menit'], 72, 480, 24);
  return (
    <g>
      <ChalkLine t={t} d={roughEllipse(DC.x, DC.y, DC.r, DC.r, 101, 0.02, 1.04)} at={c0 + 0.1} dur={0.6} color={K.blue} w={10} />
      {Array.from({length: 10}, (_, k) => {
        const [x0, y0] = dcPt(k, DC.r - 28), [x1, y1] = dcPt(k, DC.r - 4);
        return <ChalkLine key={k} t={t} d={`M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`} at={c0 + 0.7 + k * 0.05} dur={0.1} color={K.blue} w={8} />;
      })}
      <ChalkText id="b10q" t={t} x={850} y={330} text="?" size={150} at={T.ganti - 0.02} cps={6} color={K.pink} />
      <ChalkText id="b10t" t={t} x={480} y={128} text="REVOLUSI PRANCIS" size={82} at={T.revolusi - 0.02} cps={18} />
      {Array.from({length: 10}, (_, k) => {
        const n = k + 1;
        const [x, y] = dcPt(n, DC.r - 64);
        return <ChalkText key={n} id={`b10n${n}`} t={t} x={x} y={y + 18} text={`${n}`} size={52} at={T.sehari1 + 0.3 + k * 0.09} cps={14} color={K.blue} />;
      })}
      <ChalkLine t={t} d={`M ${DC.x} ${DC.y} L ${dcPt(3, 110)[0].toFixed(1)} ${dcPt(3, 110)[1].toFixed(1)} M ${DC.x} ${DC.y} L ${dcPt(7.2, 160)[0].toFixed(1)} ${dcPt(7.2, 160)[1].toFixed(1)}`} at={T.j10 + 0.3} dur={0.3} w={9} />
      <ChalkText id="b10a" t={t} x={L1[0].x} y={850} text="1 hari" size={72} at={T.sehari1 - 0.03} cps={16} anchor="start" />
      <ChalkText id="b10b" t={t} x={L1[1].x} y={850} text="= 10 jam" size={72} at={T.j10 - 0.06} cps={16} color={K.blue} anchor="start" />
      <ChalkText id="b10c" t={t} x={L2[0].x} y={950} text="1 jam" size={72} at={T.sejam - 0.03} cps={16} anchor="start" />
      <ChalkText id="b10d" t={t} x={L2[1].x} y={950} text="= 100 menit" size={72} at={T.s100 - 0.06} cps={18} color={K.blue} anchor="start" />
      <ChalkText id="b10y" t={t} x={480} y={1060} text="1793 – 1795" size={72} at={T.belum1 - 0.02} cps={13} color={K.pink} />
      <ChalkLine t={t} d={roughLine([300, 300], [660, 660], 103, 6)} at={T.batal - 0.05} dur={0.2} color={K.pink} w={14} />
      <ChalkLine t={t} d={roughLine([660, 300], [300, 660], 104, 6)} at={T.batal + 0.14} dur={0.2} color={K.pink} w={14} />
      <ChalkStamp t={t} id="batal" at={T.batal + 0.38} x={480} y={480} text="BATAL" size={96} rot={-12} />
    </g>
  );
};

// ---------------------------------------------------------------- B11: maths thousands of years old
const B11: React.FC<{t: number}> = ({t}) => {
  const c0 = W10.at + 0.25;
  return (
    <g>
      <ChalkText id="b11a" t={t} x={480} y={190} text="1 jam = 60 menit" size={96} at={c0} cps={18} />
      <ChalkText id="b11m" t={t} x={480} y={500} text="matematika" size={150} at={T.mtk - 0.03} cps={14} color={K.yellow} />
      <ChalkText id="b11u" t={t} x={480} y={680} text="umur ribuan tahun" size={92} at={T.umur - 0.03} cps={18} />
      <ChalkLine t={t} d={roughLine([110, 720], [850, 724], 111, 6)} at={T.tahunEnd - 0.15} dur={0.25} color={K.yellow} w={9} />
      <ChalkLine t={t} d={roughLine([140, 748], [820, 752], 112, 6)} at={T.tahunEnd + 0.1} dur={0.22} color={K.yellow} w={8} />
      <ChalkLine t={t} d={roughEllipse(480, 920, 112, 112, 113, 0.03)} at={c0 + 0.6} dur={0.5} w={9} />
      {Array.from({length: 12}, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <ChalkLine key={i} t={t} d={`M ${(480 + Math.sin(a) * 88).toFixed(1)} ${(920 - Math.cos(a) * 88).toFixed(1)} L ${(480 + Math.sin(a) * 104).toFixed(1)} ${(920 - Math.cos(a) * 104).toFixed(1)}`} at={c0 + 1.0 + i * 0.03} dur={0.08} w={7} />;
      })}
      <ChalkLine t={t} d="M 480 920 L 480 846 M 480 920 L 540 954" at={c0 + 1.4} dur={0.25} color={K.yellow} w={9} />
    </g>
  );
};

const SCENES: Array<{C: React.FC<{t: number}>; w0?: Wipe; w1?: Wipe}> = [
  {C: B1, w1: W1}, {C: B2, w0: W1, w1: W2}, {C: B3, w0: W2, w1: W3}, {C: B4, w0: W3, w1: W4}, {C: B5, w0: W4, w1: W5}, {C: B6, w0: W5, w1: W6},
  {C: B7, w0: W6, w1: W7}, {C: B8, w0: W7, w1: W8}, {C: B9, w0: W8, w1: W9}, {C: B10, w0: W9, w1: W10}, {C: B11, w0: W10},
];
const BoardContent: React.FC<{t: number}> = ({t}) => (
  <g clipPath="url(#pap-board)">
    {WIPES.map((w, i) => <WipeDust key={i} t={t} w={w} until={WIPES[i + 1]?.at ?? 999} />)}
    {SCENES.map((s, i) => {
      const a = s.w0 ? s.w0.at : -1, b = s.w1 ? s.w1.at + s.w1.dur : 999;
      if (t < a || t >= b) return null;
      return (
        <Wiped key={i} t={t} id={`o${i}`} w={s.w1}>
          <Reveal t={t} id={`n${i}`} w={s.w0}><s.C t={t} /></Reveal>
        </Wiped>
      );
    })}
    {WIPES.map((w, i) => <DustSpecks key={i} t={t} w={w} />)}
  </g>
);

// ===================================================================== characters
const talkAt = (t: number) => {
  for (const w of C.words) {
    if (t >= w.start && t < w.end) return Math.sin(Math.PI * clamp01((t - w.start) / Math.max(0.12, w.end - w.start)));
    if (w.start > t) break;
  }
  return 0;
};
const bump = (t: number, at: number, d = 0.2) => (t > at && t < at + d ? Math.sin(((t - at) / d) * Math.PI) : 0);
const blinkTimes = (seed: number) => Array.from({length: 34}, (_, k) => 0.9 + seed * 0.7 + k * 2.95 + rnd(k * 3.7 + seed) * 0.9);
const LAUGHS: Array<[number, number]> = [[T.abis - 0.05, 38.45], [T.nggak2 + 0.02, 89.45]];
const laughW = (t: number) => Math.max(...LAUGHS.map(([a, b]) => hold(t, a, b, 0.18)));
const laughBob = (t: number, ph = 0) => -(0.5 - 0.5 * Math.cos(t * Math.PI * 6 + ph)) * 11; // smooth 3 Hz giggle bounce

type Aim = {a: number; b: number; p: [number, number]};
const AIMS: Aim[] = [
  {a: 0.45, b: 1.95, p: bw(600, 320)},
  {a: T.ribu4 - 0.6, b: T.ribu4 + 0.7, p: bw(480, 230)},
  {a: T.meso - 0.15, b: T.meso + 0.9, p: bw(540, 720)},
  {a: T.sumeria - 0.15, b: T.sumeria + 0.9, p: bw(220, 130)},
  {a: T.babilonia - 0.15, b: T.babilonia + 0.7, p: bw(750, 130)},
  {a: T.basis - 0.1, b: T.b60 + 0.5, p: bw(780, 900)},
  {a: T.q60 - 0.15, b: T.q60 + 0.4, p: bw(470, 220)},
  ...DIVS.map((_, i) => ({a: DIV_T[i] - 0.14, b: (DIV_T[i + 1] ?? DIV_T[i] + 0.7) - 0.16, p: bw(cell(i).x + 66, cell(i).y + 30)})),
  {a: T.semua, b: T.bulat + 0.3, p: bw(840, 1040)},
  {a: T.c100 - 0.1, b: T.c3 + 0.5, p: bw(330, 220)},
  {a: T.setengah - 0.1, b: T.sepertiga - 0.1, p: bw(700, 720)},
  {a: T.sepertiga - 0.1, b: T.m20 + 0.5, p: bw(420, 560)},
  {a: T.e12 - 0.1, b: T.e60 + 0.5, p: bw(860, 700)},
  {a: T.teori1 - 0.15, b: T.teori1 + 0.55, p: bw(900, 1000)},
  {a: T.sehari0 - 0.1, b: 68.8, p: bw(480, 420)},
  {a: T.mesir - 0.1, b: T.mesir + 0.7, p: bw(480, 900)},
  {a: T.siang - 0.1, b: T.s12 + 0.4, p: bw(SUN.x + 120, SUN.y + 120)},
  {a: T.malam - 0.1, b: T.m12 + 0.5, p: bw(790, 380)},
  {a: T.ngikutin, b: T.satu2 + 0.2, p: bw(900, 640)},
  {a: T.sehari1 - 0.1, b: T.s100 + 0.6, p: bw(700, 680)},
  {a: T.belum1 - 0.1, b: T.batal + 0.6, p: bw(820, 1060)},
  {a: 93.75, b: 95.3, p: [CLOCK.x, CLOCK.y]},
  {a: T.mtk - 0.1, b: 97.3, p: bw(820, 560)},
];
const TAPS = [T.e60a, T.meso, T.babilonia, T.b60, T.q60, ...DIV_T, T.bulat, T.c3, T.m30, T.m20, T.e60, T.teori1, T.h24, T.s12, T.m12, T.j10, T.s100, T.dua, T.jam2];
type ArmEv = {a: number; b: number; arm: Arm; hand: HandKind};
const RARMS: ArmEv[] = [
  {a: 2.55, b: 4.3, arm: TEACH_ARMS.palm, hand: 'open'},
  {a: 19.35, b: 21.2, arm: TEACH_ARMS.palm, hand: 'open'},
  {a: T.abis - 0.02, b: 38.4, arm: TEACH_ARMS.head, hand: 'ball'},
  {a: 44.95, b: 45.85, arm: TEACH_ARMS.up, hand: 'thumb'},
  {a: 45.9, b: 47.4, arm: TEACH_ARMS.up, hand: 'one'},
  {a: T.terus - 0.1, b: 68.6, arm: TEACH_ARMS.palm, hand: 'open'},
  {a: 97.7, b: 120, arm: TEACH_ARMS.wave, hand: 'open'},
];
const teacherAt = (t: number) => {
  let sw = 0, px = 0, py = 0;
  for (const s of AIMS) {
    const h = hold(t, s.a - 0.22, s.b, 0.42);
    if (h > 0.0005) {
      sw += h;
      px += s.p[0] * h;
      py += s.p[1] * h;
    }
  }
  const aimW = Math.min(1, sw);
  const p: [number, number] = sw > 0 ? [px / sw, py / sw] : bw(480, 300);
  const local: [number, number] = [(p[0] - TEACH.x) / TEACH.s, (p[1] - TEACH.y) / TEACH.s];
  const tap = TAPS.reduce((s, at) => s + bump(t, at - 0.02, 0.22), 0) * 30;
  let rW = 0, rArm: Arm = TEACH_ARMS.palm, rHand: HandKind = 'ball';
  for (const e of RARMS) {
    const h = hold(t, e.a, e.b, 0.24);
    if (h > rW) {
      rW = h;
      rArm = e.arm;
      rHand = e.hand;
    }
  }
  if (rArm === TEACH_ARMS.wave && rW > 0.5) rArm = {...rArm, H: [rArm.H[0] + Math.sin(t * 9) * 26, rArm.H[1]], E: [rArm.E[0] + Math.sin(t * 9) * 8, rArm.E[1]]};
  const lw = laughW(t);
  const watch = hold(t, T.run, 37.3, 0.2);
  const shrug = hold(t, T.belum0 - 0.1, 66.0, 0.24);
  const happy = Math.max(lw, hold(t, T.rapi, 46.0, 0.2), hold(t, 97.6, 120, 0.2));
  const mood: Mood = watch > 0.5 ? 'o' : happy > 0.5 ? 'grin' : 'smile';
  const looking = aimW > 0.5;
  return {
    aim: local, aimW: aimW * (1 - lw) * (1 - watch), tap, shrug, rArm, rW, rHand, mood,
    nod: (bump(t, T.bulat, 0.34) + bump(t, T.rapi, 0.34) + bump(t, T.e60 + 0.2, 0.34) + bump(t, T.p24, 0.34)) * 8,
    brow: watch * 1.2 + shrug * 0.8 + lw * 0.4, talk: watch > 0.5 || lw > 0.5 ? 0 : talkAt(t),
    eyes: (watch > 0.5 ? [-0.4, -0.95] : shrug > 0.5 ? [0.1, -0.2] : looking ? [-0.8, -0.4] : t > 92.8 && t < 95.4 ? [-0.6, -0.9] : [-0.4, 0.35]) as [number, number],
    tilt: shrug * -8 - lw * 7 - watch * 5,
    lid: lw > 0.5 ? 1 : lidAt(t, blinkTimes(9)),
    bounce: laughBob(t) * lw,
  };
};

const HUP: Arm = {S: [-128, -170], E: [-236, -250], H: [-262, -420]};
const LOOK: Arm = {S: [128, -170], E: [236, -246], H: [200, -452]};
const kidAt = (i: number, t: number) => {
  const lw = laughW(t);
  const cheer = hold(t, 97.72, 120, 0.22);
  const lid = lw > 0.5 ? 1 : lidAt(t, blinkTimes(i * 1.3 + 1));
  const base: [number, number] = [[0.55, -0.7], [0.15, -0.9], [-0.35, -0.8]][i] as [number, number];
  let armL = KID_ARMS.rest, armR = mirrorArm(KID_ARMS.rest);
  let handL: HandKind = 'ball', handR: HandKind = 'ball';
  let mood: Mood = 'smile', eyes = base, brow = 0, browTilt = 0, tilt = 0, jump = 0, sy = 1;
  // everyone: laugh + cheer
  if (lw > 0.01) {
    mood = lw > 0.4 ? 'grin' : mood;
    tilt = lw * [-6, 5, 7][i];
  }
  if (i === 2) {
    // Dodi: raises his hand and asks "kenapa nggak 100?"
    const r = hold(t, 2.42, 4.45, 0.22);
    armR = lerpArm(armR, mirrorArm(KID_ARMS.raise), r);
    if (r > 0.4) {
      mood = 'o';
      eyes = [0.7, -0.6];
      brow = 0.6;
      tilt = -4;
    }
    const [, s1] = squash(t, 2.42, 0.08, 0.36);
    sy = s1;
    const think = hold(t, T.terus, 69.0, 0.24);
    if (think > 0.4) {
      mood = 'flat';
      browTilt = -1;
      eyes = [-0.7, -0.5];
    }
  }
  if (i === 1) {
    // Budi: shows 10 fingers ("bukan 10 kayak kita"), wonders about 24 h
    const up = hold(t, 15.95, 17.2, 0.22);
    armL = lerpArm(armL, HUP, up);
    armR = lerpArm(armR, mirrorArm(HUP), up);
    if (up > 0.4) {
      handL = 'open';
      handR = 'open';
      mood = 'grin';
      eyes = [0, -0.4];
    }
    const think = hold(t, T.terus, 69.0, 0.24);
    armR = lerpArm(armR, mirrorArm(KID_ARMS.chin), think);
    if (think > 0.4) {
      mood = 'worry';
      browTilt = 1;
      brow = 0.4;
      eyes = [0.4, -0.9];
      tilt = 5;
    }
  }
  if (i === 0) {
    // Sari: looks at her own hand (finger theory)
    const look = hold(t, 47.55, 49.4, 0.24);
    armR = lerpArm(armR, LOOK, look);
    if (look > 0.4) {
      handR = 'open';
      mood = t < T.lihat0 + 0.6 ? 'o' : 'smile';
      eyes = [0.9, -0.5];
      tilt = 6;
      brow = 0.5;
    }
  }
  if (cheer > 0.01) {
    armL = lerpArm(armL, KID_ARMS.raise, cheer);
    armR = lerpArm(armR, mirrorArm(KID_ARMS.raise), cheer);
    if (cheer > 0.4) {
      mood = 'grin';
      handL = 'open';
      handR = 'open';
      eyes = [0, -0.5];
    }
    jump = -Math.max(0, Math.sin(clamp01((t - 97.72 - i * 0.08) / 0.4) * Math.PI)) * 40;
  }
  const bob = lw * laughBob(t, i * 0.9);
  return {armL, armR, handL, handR, mood, eyes, lid, brow, browTilt, tilt, jump, sy, bob};
};

// ===================================================================== inserts
const COUNT = [
  {f: 3, s: 2, at: T.r3 - 0.4}, {f: 3, s: 1, at: T.r3 - 0.2}, {f: 3, s: 0, at: T.r3 + 0.02},
  ...[[2, 2], [2, 1], [2, 0], [1, 2], [1, 1], [1, 0], [0, 2], [0, 1], [0, 0]].map(([f, s], k) => ({f, s, at: T.j4 + 0.18 + k * ((T.j12 - T.j4 - 0.18) / 8)})),
];
const HA = {x: 540, y: 1560, s: 1.75};
const FOLDS = [T.nyimpen + 0.03, T.berapa + 0.3, 57.75, 58.2, T.f5];
const HandInsert: React.FC<{t: number}> = ({t}) => {
  const pan = -1080 * eio(t, 55.3, 55.95);
  // thumb target: glide from segment to segment just before each count
  let target: [number, number] | null = null;
  let tw = eio(t, COUNT[0].at - 0.45, COUNT[0].at - 0.08) * (1 - eio(t, 53.4, 53.9));
  const bend = [0, 0, 0, 0];
  COUNT.forEach((c) => {
    bend[c.f] = Math.max(bend[c.f], hold(t, c.at - 0.14, c.at + 0.08, 0.1) * 0.8);
  });
  for (let k = 0; k < COUNT.length; k++) {
    const c = COUNT[k], prev = COUNT[k - 1];
    if (t < c.at + 0.02 || k === COUNT.length - 1) {
      const p1 = segPoint(c.f, c.s, bend[c.f]);
      if (!prev) target = p1;
      else {
        const p0 = segPoint(prev.f, prev.s, bend[prev.f]);
        const q = eio(t, c.at - 0.14, c.at - 0.01);
        target = [lerp(p0[0], p1[0], q), lerp(p0[1], p1[1], q)];
      }
      break;
    }
  }
  // "hitung pakai jempol": the thumb taps the index finger again
  const jw = hold(t, T.jempol - 0.1, 55.1, 0.12);
  if (jw > 0.01) {
    const k = clamp01((t - T.jempol) / 0.75);
    const seg = Math.min(2, Math.floor(k * 3));
    const p = segPoint(3, 2 - seg, 0.5);
    target = target ? [lerp(target[0], p[0], jw), lerp(target[1], p[1], jw)] : p;
    tw = Math.max(tw, jw * (0.75 + 0.25 * Math.abs(Math.sin(k * Math.PI * 3))));
    bend[3] = Math.max(bend[3], jw * 0.5);
  }
  const hi = COUNT.map((c) => [c.f, c.s, eout(t, c.at, c.at + 0.15)] as [number, number, number]);
  const fold = [0, 1, 2, 3].map((i) => eio(t, FOLDS[i] - 0.06, FOLDS[i] + 0.2));
  const thumbFold = eio(t, FOLDS[4] - 0.06, FOLDS[4] + 0.2);
  const hb = {x: 1620, y: HA.y, s: HA.s};
  const toA = (p: [number, number]) => handToScreen(p, HA.x, HA.y, HA.s);
  const toB = (p: [number, number]) => handToScreen(p, hb.x, hb.y, hb.s, true);
  const tipIdx = toA(fingerTip(3));
  return (
    <g>
      <DeskTop />
      <g transform={`translate(${pan.toFixed(1)} 0)`}>
        <BigHand x={HA.x} y={HA.y} s={HA.s} bend={bend} thumbTarget={target} thumbW={tw} hi={hi} thumbHi={jw} />
        {COUNT.map((c, k) => {
          const [x, y] = toA(segPoint(c.f, c.s, bend[c.f]));
          return <CountDisc key={k} x={x} y={y} n={`${k + 1}`} q={pop(t, c.at, 0.24)} r={32} />;
        })}
        <Pill x={Math.min(820, tipIdx[0] - 40)} y={tipIdx[1] - 110} text="3 RUAS" q={popIO(t, T.ruas0 - 0.05, T.j4 - 0.1, 0.3)} size={60} />
        <Pill x={540} y={300} text="4 JARI" q={popIO(t, T.j4 - 0.02, T.j12 - 0.1, 0.3)} size={70} bg={K.paper} />
        <Pill x={540} y={300} text="12 RUAS" q={popIO(t, T.j12, 55.2, 0.32)} size={96} />
        <Pill x={880} y={760} text="JEMPOL" q={popIO(t, T.jempol, 55.2, 0.3)} size={56} bg={K.blue} rot={-6} />
        <BigHand x={hb.x} y={hb.y} s={hb.s} mirror skin="#F1C6A0" fold={fold} thumbFold={thumbFold} />
        {[0, 1, 2, 3, 4].map((i) => {
          const [x, y] = i < 4 ? toB(fingerTip(i, 0, fold[i])) : toB([150, -300]);
          return <Pill key={i} x={x} y={y - (i < 4 ? 64 : 0)} text="12" q={pop(t, FOLDS[i] + 0.08, 0.28)} size={48} bg={K.yellow} rot={(i % 2 ? 6 : -6)} />;
        })}
        <Pill x={1620} y={300} text="× 12 ?" q={popIO(t, T.berapa, T.jari5 - 0.1, 0.3)} size={80} bg={K.paper} />
        <Pill x={1620} y={300} text="5 JARI" q={pop(t, T.jari5 - 0.02, 0.3)} size={96} />
      </g>
    </g>
  );
};
/** Pencil stroke (no chalk grain) drawn on. */
const PencilLine: React.FC<{t: number; d: string; at: number; dur?: number; color?: string; w?: number}> = ({t, d, at, dur = 0.3, color = '#3B3F4A', w = 9}) => {
  if (t < at) return null;
  const q = eout(t, at, at + dur);
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...(q >= 1 ? {} : drawOn(q))} />;
};
const PEN = '#3B3F4A';
const NOTE_SEGS = [
  {text: '12', at: T.p12a - 0.04, x: 300, y: 860, size: 170},
  {text: '+', at: T.tambah - 0.02, x: 540, y: 860, size: 170},
  {text: '12', at: T.p12b - 0.04, x: 770, y: 860, size: 170},
  {text: '=', at: T.p24 - 0.3, x: 400, y: 1110, size: 190},
  {text: '24', at: T.p24 - 0.04, x: 650, y: 1110, size: 190},
];
const NoteInsert: React.FC<{t: number}> = ({t}) => {
  // the pencil follows the active writing tip, then rests beside the answer
  let tip: [number, number] = [760, 1180];
  for (const s of NOTE_SEGS) {
    if (t >= s.at - 0.3) tip = [chalkTipX(t, s.x, s.text, s.size, s.at, 12), s.y - s.size * 0.25];
  }
  if (t > T.p24 + 0.6) tip = [lerp(tip[0], 880, eio(t, T.p24 + 0.6, T.p24 + 1.0)), lerp(tip[1], 1260, eio(t, T.p24 + 0.6, T.p24 + 1.0))];
  return (
    <g>
      <DeskTop />
      <NotebookPage />
      <ChalkText id="nb0" t={t} x={270} y={420} text="siang = 12 jam" size={78} at={-99} color={PEN} grain={false} double={false} anchor="start" />
      <ChalkText id="nb1" t={t} x={270} y={530} text="malam = 12 jam" size={78} at={-99} color={PEN} grain={false} double={false} anchor="start" />
      {NOTE_SEGS.map((s, i) => <ChalkText key={i} id={`nbs${i}`} t={t} x={s.x} y={s.y} text={s.text} size={s.size} at={s.at} cps={12} color={i >= 3 ? K.red : PEN} grain={false} double={false} tip={false} />)}
      <PencilLine t={t} d={roughEllipse(650, 1046, 140, 108, 121, 0.05)} at={T.p24 + 0.45} dur={0.35} color={K.red} w={9} />
      <PencilHand x={tip[0]} y={tip[1]} />
    </g>
  );
};

// ===================================================================== root
export const EnamPuluhMenitEpisode: React.FC = () => {
  usePapFonts();
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  const pose = camAt(t);
  const er = eraserFor(t, WIPES);
  const th = teacherAt(t);
  const secDeg = (Math.floor(t) + eout(t - Math.floor(t), 0, 0.12)) * 6;
  const yHand = insertY(t, HAND_IN, HAND_OUT);
  const yNote = insertY(t, NOTE_IN, NOTE_OUT);
  const ring = hold(t, 97.7, 99.5, 0.05) * (1 - 0.6 * eio(t, 98.3, 98.92));
  const showWall = t > RUN_AT && t < 38.6;
  return (
    <AbsoluteFill style={{background: K.wall, overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/papan.mp3" words={C.words} music="audio/music/papan.wav" bed={0.4} duck={0.14} sfx={PAPAN_SFX} />}
      <World pose={pose}>
        <svg width={2600} height={4200} viewBox="-1300 -900 2600 4200" style={{position: 'absolute', left: -1300, top: -900, overflow: 'visible'}}>
          <ChalkDefs />
          <defs>
            <clipPath id="pap-board"><rect x={0} y={0} width={BOARD.w} height={BOARD.h} /></clipPath>
            <clipPath id="pap-wall"><rect x={523} y={-400} width={2400} height={1400} /></clipPath>
          </defs>
          <Room floorY={FLOOR} />
          <Bunting y={-400} x0={-1180} x1={-150} />
          <Bunting y={-400} x0={150} x1={1180} />
          <Window x={-880} y={160} w={230} h={560} />
          <SchoolBell x={-765} y={-60} t={t} ring={ring} s={0.9} />
          <Clock x={CLOCK.x} y={CLOCK.y} r={CLOCK.r} secDeg={secDeg} minDeg={60 + t * 0.1} hourDeg={300 + t * 0.008} />
          {(() => {
            const q = popIO(t, T.jam2 - 0.06, 95.7, 0.34);
            if (q <= 0.001) return null;
            return (
              <g transform={`translate(${CLOCK.x} ${CLOCK.y}) scale(${q.toFixed(3)})`} fill="none" strokeLinecap="round">
                <circle r={CLOCK.r + 40} stroke={K.ol} strokeWidth={24} />
                <circle r={CLOCK.r + 40} stroke={K.yellow} strokeWidth={12} />
                {[-150, -120, -60, -30, 30, 60, 120, 150].map((a) => (
                  <g key={a} transform={`rotate(${a})`}>
                    <line x1={CLOCK.r + 66} x2={CLOCK.r + 104} y1={0} y2={0} stroke={K.ol} strokeWidth={22} />
                    <line x1={CLOCK.r + 66} x2={CLOCK.r + 104} y1={0} y2={0} stroke={K.yellow} strokeWidth={10} />
                  </g>
                ))}
              </g>
            );
          })()}
          <g transform={`translate(${BX} 0)`}>
            <BoardBack />
            <BoardContent t={t} />
            <Tray />
            <Eraser x={er.x} y={er.y} rot={er.rot} s={er.s} sx={er.sx} sy={er.sy} />
            {showWall && <g clipPath="url(#pap-wall)"><RunText t={t} wall /></g>}
          </g>
          <TeacherDesk x={0} y={1330} />
          <Teacher t={t} x={TEACH.x} y={TEACH.y} s={TEACH.s} mood={th.mood} lid={th.lid} eyes={th.eyes} brow={th.brow} talk={th.talk} aim={th.aim} aimW={th.aimW}
            shrug={th.shrug} nod={th.nod} tilt={th.tilt} tap={th.tap} rArm={th.rArm} rW={th.rW} rHand={th.rHand} bounce={th.bounce} />
          <SpeechCloud x={330} y={1470} q={popIO(t, 2.62, 4.4, 0.36)} w={780} h={400} tail={[230, 320]} t={t} at={2.75} seed={5}
            lines={[{text: 'KENAPA NGGAK', size: 72}, {text: '100?', size: 140, color: K.red}]} />
          <SpeechCloud x={0} y={1560} q={popIO(t, 16.05, 17.15, 0.34)} w={640} h={300} tail={[0, 210]} t={t} at={16.15} seed={7}
            lines={[{text: '10 jari', size: 78}, {text: '= basis 10', size: 62, color: K.red}]} />
          <SpeechCloud x={30} y={1500} q={popIO(t, T.h24 - 0.1, 68.95, 0.34)} w={620} h={280} tail={[-10, 260]} t={t} at={T.h24} seed={9}
            lines={[{text: '24 JAM?', size: 104}]} />
          {KIDS.map((k, i) => {
            const st = kidAt(i, t);
            return (
              <g key={i}>
                <Kid t={t} x={k.x} y={k.y + st.jump} s={k.s} look={[SARI, BUDI, DODI][i]} mood={st.mood} lid={st.lid} eyes={st.eyes} brow={st.brow} browTilt={st.browTilt}
                  armL={st.armL} armR={st.armR} tilt={st.tilt} bobPhase={i * 2.1} sy={st.sy} handL={st.handL} handR={st.handR} bob={st.bob} />
                <Desk x={k.x} y={k.y} s={k.s} notebook={i === 1} closed={t > 97.9} />
              </g>
            );
          })}
          {LAUGHS.map(([a], j) => (
            <g key={j}>
              <Mark x={-380} y={1660} q={popIO(t, a + 0.06, a + 1.25, 0.3)} ch="HA!" size={110} rot={-10} />
              <Mark x={200} y={1690} q={popIO(t, a + 0.2, a + 1.25, 0.3)} ch="HA!" size={100} rot={8} />
              <Mark x={760} y={1650} q={popIO(t, a + 0.32, a + 1.25, 0.3)} ch="HA!" size={110} rot={12} />
            </g>
          ))}
          <Mark x={-470} y={1700} q={popIO(t, T.lihat0 + 0.1, 49.2, 0.3)} ch="!" size={160} rot={-10} />
        </svg>
      </World>
      {yHand !== null && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, zIndex: 30, overflow: 'hidden'}}>
          <g transform={`translate(0 ${yHand.toFixed(1)})`}>
            <rect x={-10} y={-18} width={1100} height={1956} fill={K.ol} />
            <HandInsert t={t} />
          </g>
        </svg>
      )}
      {yNote !== null && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, zIndex: 30, overflow: 'hidden'}}>
          <g transform={`translate(0 ${yNote.toFixed(1)})`}>
            <rect x={-10} y={-18} width={1100} height={1956} fill={K.ol} />
            <NoteInsert t={t} />
          </g>
        </svg>
      )}
      <Title t={t} y={1130} size={112} words={[{text: '1 JAM', at: 97.85}, {text: '=', at: 97.95}, {text: '60 MENIT', at: 98.05, color: K.yellow}]} />
      <Caption t={t} pages={PAGES} />
    </AbsoluteFill>
  );
};

// ===================================================================== SFX (audio/sfx/papan/<name>.wav)
const s = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/papan/${name}.wav`, vol});
export const PAPAN_SFX: Sfx[] = [
  s(0.02, 'tick', 0.35), s(T.satu - 0.05, 'chalk', 0.3), s(T.e60a - 0.1, 'chalk', 0.3),
  s(2.42, 'pop', 0.32), s(T.s100a - 0.06, 'squeak', 0.3), s(W1.at, 'erase', 0.4),
  s(T.zaman, 'chalk', 0.28), s(T.meso, 'tap', 0.35),
  s(W2.at, 'erase', 0.38), s(T.sumeria, 'chalk', 0.26), s(T.babilonia, 'chalk', 0.26), s(T.b60, 'ding', 0.3),
  s(16.05, 'pop', 0.32), s(W3.at, 'erase', 0.38), s(T.q60 - 0.08, 'chalk', 0.32), s(18.95, 'whoosh', 0.2),
  ...DIV_T.filter((_, i) => i % 2 === 0).map((d, i) => s(d - 0.05, i === 2 ? 'squeak' : 'chalk', i === 2 ? 0.22 : 0.26)),
  s(T.bulat, 'ding', 0.38),
  s(W4.at, 'erase', 0.38), s(T.c100 - 0.05, 'chalk', 0.28), s(T.run, 'chalk', 0.28), s(35.6, 'squeak', 0.24),
  s(T.abis, 'pop', 0.34), s(W5.at, 'erase', 0.38), s(T.setengah, 'chalk', 0.28), s(T.sepertiga, 'chalk', 0.28), s(T.rapi, 'stamp', 0.45),
  s(W6.at, 'erase', 0.36), s(47.45, 'whoosh', 0.2), s(HAND_IN, 'page', 0.45),
  s(COUNT[0].at, 'tap', 0.22), s(COUNT[2].at, 'tap', 0.26), s(COUNT[7].at, 'tap', 0.2),
  s(T.j12, 'ding', 0.34), s(T.jempol, 'pop', 0.28), s(55.3, 'whoosh', 0.2),
  ...[FOLDS[0], FOLDS[2], FOLDS[4]].map((f) => s(f + 0.06, 'pop', 0.24)), s(T.jari5, 'ding', 0.3), s(HAND_OUT, 'page', 0.38),
  s(T.e12 - 0.05, 'chalk', 0.26), s(T.e60 - 0.05, 'chalk', 0.28), s(T.teori1 - 0.02, 'stamp', 0.48),
  s(W7.at, 'erase', 0.36), s(T.h24 - 0.05, 'chalk', 0.28), s(W8.at, 'erase', 0.36), s(T.mesir, 'chalk', 0.26), s(T.siang + 0.4, 'chalk', 0.22),
  s(STARS[0].at, 'pop', 0.18), s(STARS[11].at, 'pop', 0.22),
  s(NOTE_IN, 'page', 0.42), s(T.p24, 'chalk', 0.2), s(T.p24 + 0.45, 'ding', 0.3), s(NOTE_OUT, 'page', 0.34),
  s(W9.at, 'erase', 0.36), s(T.revolusi, 'chalk', 0.26), s(T.s100 - 0.05, 'chalk', 0.24),
  s(T.nggak2, 'pop', 0.34), s(T.belum1, 'chalk', 0.26), s(T.batal - 0.05, 'squeak', 0.32), s(T.batal + 0.38, 'stamp', 0.45),
  s(W10.at, 'erase', 0.34), s(T.jam2 - 0.02, 'tap', 0.38), s(94.02, 'tick', 0.3), s(T.mtk, 'chalk', 0.28),
  s(T.tahunEnd - 0.15, 'squeak', 0.24), s(97.72, 'bell', 0.5),
];
void END;
