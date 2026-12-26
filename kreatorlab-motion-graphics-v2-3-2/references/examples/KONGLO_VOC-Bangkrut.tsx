// REFERENCE DEMO (Kreatorlab Motion Graphics v1.19) — read for structure only: scenes, camera moves, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts, and
// `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// The kit lives in styles/konglo/kit.tsx (palette, Person rig, KONGLO_CAST, titles, Caption), ./props (sky, sea, Roman/
// generic set parts) and ./sets (Dutch harbour, council room, office, ships, flags, coins, spices, maps, charter, stamp).
// This episode is PORTRAIT only (its cameras pivot on 540/960 and its Svg is 1080×1920). For landscape make Svg the frame
// size (useFrame()), pass every camera through framed(cam, fr, px, py) (px/py = the world point that should sit mid-frame),
// re-place the screen titles (SlamTitle/SerifLine/Kicker take x + w for a column) and widen/re-frame each shot — see
// STYLES.md KONGLO → Landscape and src/styles/konglo/demo.tsx.
// Facts: VOC founded 20 Maret 1602 by merging Dutch trading companies (kongsi); capital ≈ 6,4 juta gulden from more than
// 1.000 shareholders; spices pala, cengkih, lada; could keep soldiers, sign treaties, wage war; 1619 Jayakarta → Batavia;
// trade routes Africa → Japan for almost two centuries; fell from corruption, private trade by employees, costly wars and
// debt ("Vergaan Onder Corruptie"); dissolved 31 Desember 1799, debts and territories taken over by the Dutch state.
// Generic period figures only (no portraits); "VOC" appears as plain lettering.
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import wordsFile from './words.json';
import {makeCues} from '../../lib/cues';
import {CaptionPage} from '../../components/WordCaptions';
import {lerp, pagesFor, rnd, StyleFonts, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {ae, MotionBlur, within, wiggle} from '../../styles/motion';
import {Cam, Caption, clamp01, J, KONGLO_CAST, KongloLook, Kicker, layer, lite, mixc, Person, SERIF, SerifLine, shade, SlamTitle, TEXTF, V2} from '../../styles/konglo/kit';
import {Birds, Cloud, Crate, Ridge, Sack, SkyBands, Smoke, Sun, Water} from '../../styles/konglo/props';
import {
  alongPts, Barrel, Candle, Cannon, Cengkih, Charter, ChurchTower, Chest, Coin, CoinFace, CoinStack, CouncilRoom, Flag, FLAG, Flash, Fort, GableHouse, geoNL, geoW,
  Globe, HarbourNL, Indiaman, InkStamp, Lada, Lantern, Ledger, MapDunia, MapFrame, MapNL, MOOD, Office, Pala, Palm, Place, Pole, Puff, Quill, Route, Sloop, Splash,
  Tag, Tampah, Tone, WaxSeal,
} from '../../styles/konglo/sets';

// KONGLO full episode — "Perusahaan Terkuat yang Bangkrut Gara-Gara Pegawainya" (VOC, 77.64 s VO).
// 2D business-history documentary: a golden Dutch harbour cold open → the coin tower that topples (bangkrut /
// korupsi) → council room, 20 Maret 1602 → Low-Countries table map where six kongsi flags merge into one VOC flag →
// share register (6,4 juta gulden) and the queue of shareholders → spice still-life in Nusantara (pala, cengkih, lada) →
// voyage to Europe, price stack multiplies → the director on deck: "bukan perusahaan biasa" → soldiers / treaty (one
// continuous pan) → broadside → map zoom into Java (1619, Jayakarta) → Batavia builds up → two centuries of routes,
// Afrika → Jepang → DUSK: the council room cracks ("runtuh dari dalam") → night smuggling, the official's chest, coins
// fired from a cannon, the debt tower → V·O·C = Vergaan Onder Corruptie over a sinking ship → 31 Desember 1799, stamp
// DIBUBARKAN, charter torn → company flag down, state flag up → golden callback → the lone clerk by candle, end card.

// ---------- cast (change a character = change one line) ----------
const CAST: Record<string, KongloLook> = {
  director: KONGLO_CAST.direktur,
  director2: {...KONGLO_CAST.direktur, face: 'kotak', hair: 'pendek', hairColor: '#3a2a20', facial: 'kumis', facialColor: '#3a2a20', cloak: undefined, chain: false, garmentColor: '#3a3236'},
  director3: {...KONGLO_CAST.burgerC, collar: 'ruff'},
  director4: {...KONGLO_CAST.koopman, carry: 'none', garmentColor: '#4a3a40'},
  merchant: KONGLO_CAST.koopman,
  holderA: KONGLO_CAST.burgerA, holderB: KONGLO_CAST.burgerB, holderC: KONGLO_CAST.burgerC, holderD: KONGLO_CAST.burgerD,
  soldier: KONGLO_CAST.serdadu,
  clerk: KONGLO_CAST.klerk,
  clerk2: {...KONGLO_CAST.klerk, hair: 'keriting', hairColor: '#6a4428', garmentColor: '#3d3430', facial: 'kumis', facialColor: '#6a4428'},
  official: KONGLO_CAST.pejabat,
  ruler: KONGLO_CAST.rajaLokal,
  seller: KONGLO_CAST.pedagangPasar,
  docker: KONGLO_CAST.kuliJawa,
  state: KONGLO_CAST.pejabatNegara,
};
const QUEUE: KongloLook[] = [CAST.holderA, CAST.holderB, CAST.holderD, CAST.holderC, CAST.merchant, CAST.holderA, CAST.holderD, CAST.holderB, CAST.holderC, CAST.holderA, CAST.holderD, CAST.holderB]
  .map((l, i) => ({...l, carry: l.carry === 'keranjang' ? 'keranjang' : 'none', garmentColor: i < 5 ? l.garmentColor : mixc(l.garmentColor, ['#6b4a32', '#4f6070', '#7e2c28', '#3f6a4a'][i % 4], 0.45)}));

// ---------- words / cue table ----------
type RawWord = {word: string; start: number; end: number};
const WORDS = (wordsFile as RawWord[]).map((w, i) => ({...w, i}));
const C = makeCues({method: 'elevenlabs vo29 (spelling fixed)', duration: 77.64, words: WORDS});
export const KONGLO_DURATION = C.duration + 1.2;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
const W = (i: number, w: string) => {
  const x = WORDS[i];
  if (!x || norm(x.word) !== w) throw new Error(`konglo word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};
const Q = {
  kisah: W(1, 'kisah'), perusahaan0: W(2, 'perusahaan'), sekuat: W(5, 'sekuat'), negara0: W(7, 'negara'), bangkrut: W(9, 'bangkrut'), gara: W(10, 'gara-gara'),
  korupsi0: W(11, 'korupsi'), n20: W(12, '20'), maret: W(13, 'maret'), y1602: W(14, '1602'), belanda0: W(16, 'belanda'), beberapa: W(17, 'beberapa'),
  kongsi: W(18, 'kongsi'), disatukan: W(20, 'disatukan'), satu0: W(22, 'satu'), voc0: W(23, 'voc'), modalnya: W(24, 'modalnya'), n64: W(25, '64'), juta: W(26, 'juta'),
  gulden: W(27, 'gulden'), lebih: W(29, 'lebih'), seribu: W(31, 'seribu'), orang0: W(32, 'orang'), beli: W(34, 'beli'), sahamnya: W(35, 'sahamnya'),
  tujuannya: W(36, 'tujuannya'), rempah: W(38, 'rempah-rempah'), nusantara: W(39, 'nusantara'), pala: W(40, 'pala'), cengkih: W(41, 'cengkih'), lada: W(42, 'lada'),
  di0: W(43, 'di'), eropa0: W(44, 'eropa'), harganya: W(45, 'harganya'), berlipat: W(47, 'berlipat-lipat'), tapi: W(48, 'tapi'), bukan: W(50, 'bukan'),
  perusahaan1: W(51, 'perusahaan'), biasa: W(52, 'biasa'), mereka0: W(53, 'mereka'), tentara: W(56, 'tentara'), bikin: W(57, 'bikin'), perjanjian: W(58, 'perjanjian'),
  bahkan: W(59, 'bahkan'), berperang: W(60, 'berperang'), tahun: W(61, 'tahun'), y1619: W(62, '1619'), merebut: W(64, 'merebut'), jayakarta: W(65, 'jayakarta'),
  lalu0: W(66, 'lalu'), membangun: W(67, 'membangun'), batavia: W(68, 'batavia'), selama: W(69, 'selama'), dua: W(71, 'dua'), abad: W(72, 'abad'),
  menguasai: W(74, 'menguasai'), jalur: W(75, 'jalur'), dari2: W(77, 'dari'), afrika: W(78, 'afrika'), sampai0: W(79, 'sampai'), jepang: W(80, 'jepang'),
  lalu1: W(81, 'lalu'), runtuh: W(83, 'runtuh'), dari3: W(84, 'dari'), pegawainya0: W(86, 'pegawainya'), dagang2: W(87, 'dagang'), diam: W(89, 'diam-diam'),
  pejabatnya: W(90, 'pejabatnya'), korup: W(91, 'korup'), perangnya: W(92, 'perangnya'), mahal: W(93, 'mahal'), utangnya: W(94, 'utangnya'), menumpuk: W(95, 'menumpuk'),
  orang1: W(96, 'orang'), memplesetkan: W(99, 'memplesetkan'), voc3: W(100, 'voc'), vergaan: W(102, 'vergaanondercorruptie'), tenggelam: W(103, 'tenggelam'),
  n31: W(106, '31'), desember: W(107, 'desember'), y1799: W(108, '1799'), resmi: W(110, 'resmi'), dibubarkan: W(111, 'dibubarkan'), utang: W(112, 'utang'),
  wilayahnya: W(114, 'wilayahnya'), diambil: W(115, 'diambil'), negara1: W(117, 'negara'), belanda1: W(118, 'belanda'), perusahaan2: W(119, 'perusahaan'),
  terkuat: W(120, 'terkuat'), di3: W(121, 'di'), kalah: W(123, 'kalah'), pegawainya1: W(125, 'pegawainya'), sendiri1: W(126, 'sendiri'),
};
const END_VO = WORDS[WORDS.length - 1].end;
const PAGES: CaptionPage[] = pagesFor(C.words, 3, 18).reduce<CaptionPage[]>((acc, pg) => {
  const prev = acc[acc.length - 1];
  const chars = (ws: CaptionPage['words']) => ws.reduce((n, w) => n + w.word.length + 1, 0);
  if (prev && pg.words.length === 1 && pg.words[0].word.length <= 4 && chars(prev.words) + chars(pg.words) <= 22 && !/[.!?]$/.test(prev.words[prev.words.length - 1].word)) {
    acc[acc.length - 1] = {start: prev.start, end: pg.end, words: [...prev.words, ...pg.words]};
  } else acc.push(pg);
  return acc;
}, []);

// ---------- shot clock (s): each shot dissolves in over the previous one (both cameras keep moving) ----------
type Shot = {in: number; full: number; out: number};
const sh = (a: number, b: number, c: number): Shot => ({in: a, full: b, out: c});
const S = {
  harbour: sh(-1, 0, 3.86), coins: sh(3.56, 3.84, 6.42), council: sh(6.06, 6.4, 9.72), table: sh(9.42, 9.62, 14.1), ledger: sh(13.72, 14.02, 15.95),
  queue: sh(15.48, 15.72, 19.62), spice: sh(19.24, 19.56, 25.3), voyage: sh(24.88, 25.14, 28.36), deck: sh(27.96, 28.28, 31.52), camp: sh(31.12, 31.4, 34.5),
  battle: sh(34.08, 34.35, 35.98), java: sh(35.46, 35.73, 39.55), batavia: sh(39.1, 39.42, 41.58), world: sh(41.04, 41.31, 47.32), runtuh: sh(46.9, 47.18, 50.48),
  smuggle: sh(50.02, 50.29, 52.86), official: sh(52.44, 52.69, 54.26), war: sh(53.84, 54.05, 55.72), debt: sh(55.26, 55.48, 57.32), slam: sh(56.84, 57.08, 63.76),
  charter: sh(63.5, 63.82, 69.56), fort: sh(69.2, 69.5, 72.96), strong: sh(72.5, 72.77, 75.06), end: sh(74.58, 74.8, 999),
};
const PUSH_TABLE: [number, number] = [9.1, 9.74];
const PAN_CAMP: [number, number] = [32.42, 33.3];
const VOY: [number, number] = [25.2, 26.95];
const PAN_AFR: [number, number] = [43.7, 44.98];
const PAN_JPN: [number, number] = [45.0, 46.4];
const BLUR: Array<[number, number]> = [[9.3, 9.6], [32.7, 33.05], [25.6, 26.5], [44.1, 44.6], [45.45, 46.0], [67.42, 67.62], [68.0, 68.42]];

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>
);
const L: React.FC<{cam: Cam; d: number; children: React.ReactNode}> = ({cam, d, children}) => <g transform={layer(cam, d)}>{children}</g>;
const kb = (t: number, s: Shot, a: Cam, b: Cam, pad = 0.4): Cam => {
  const k = ae.ease(t, s.in - pad, s.out + pad);
  return {x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), s: lerp(a.s, b.s, k)};
};
/** world position of a Person's rig-local point (no sway: arms IK-locked). */
const rigPt = (x: number, y: number, s: number, look: KongloLook, p: V2, flip = false): V2 => {
  const k = s * (look.height ?? 1);
  return [x + (flip ? -p[0] : p[0]) * k, y + p[1] * k];
};
const toRig = (x: number, y: number, s: number, look: KongloLook, w: V2, flip = false): V2 => {
  const k = s * (look.height ?? 1);
  return [((w[0] - x) / k) * (flip ? -1 : 1), (w[1] - y) / k];
};
const bump = (t: number, at: number, amp = 10, f = 13, d = 6) => (t > at ? Math.exp(-(t - at) * d) * Math.sin((t - at) * f) * amp : 0);

// ================= 1 · golden harbour cold open =================
const HarbourOpen: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.harbour, {x: 30, y: 10, s: 1.0}, {x: -40, y: -14, s: 1.09}, 0.5);
  return (
    <Svg>
      <HarbourNL t={t} cam={cam}
        far={<><Indiaman x={640} y={1070} s={0.26} t={t} seed={3} flip /><Indiaman x={930} y={1150} s={0.42} t={t} seed={2} sails="furled" /></>}
        mid={<Indiaman x={330} y={1335} s={0.92} t={t} seed={1} />}
        quay={<>
          <Person id="h1" look={CAST.merchant} t={t} x={260} y={1690} s={0.36} seed={2} pose={{look: [0.5, 0], head: -2}} flip />
          <Person id="h2" look={CAST.holderA} t={t} x={560} y={1712} s={0.37} seed={4} pose={{look: [-0.6, 0], armF: 22, elbowF: -40, mouth: 'buka'}} flip />
          <Person id="h3" look={CAST.holderB} t={t} x={690} y={1720} s={0.35} seed={6} pose={{look: [-0.6, 0]}} />
          <Person id="h4" look={CAST.docker} t={t} x={-60 + t * 112} y={1790} s={0.39} seed={8} pose={{walk: t * 0.85}} flip />
        </>} />
    </Svg>
  );
};
const HarbourTitles: React.FC<{t: number}> = ({t}) => {
  const w2 = 'SEKUAT NEGARA';
  const ats = [...w2].map((_, i) => (i < 7 ? Q.sekuat + i * 0.04 : Q.negara0 + (i - 7) * 0.045));
  const cols = [...w2].map((_, i) => (i < 7 ? J.cream : J.amber));
  return (
    <>
      <SerifLine t={t} at={Q.kisah} text="Kisah" y={150} size={86} />
      <SlamTitle t={t} at={Q.perusahaan0} text="PERUSAHAAN" y={256} size={182} step={0.035} />
      <SlamTitle t={t} at={ats[0]} ats={ats} colors={cols} text={w2} y={440} size={168} />
    </>
  );
};

// ================= 2 · coin tower topples (bangkrut / korupsi) =================
const TOWER = {x: 520, y: 1380, n: 22, r: 64};
const COINS = Array.from({length: TOWER.n}).map((_, i) => {
  const keep = i < 6;
  const j = TOWER.n - 1 - i; // 0 = top coin
  const side = rnd(i * 3.7) > 0.45 ? 1 : -1;
  const ex = TOWER.x + side * (90 + rnd(i * 1.9) * 330), ey = 1420 + rnd(i * 2.3) * 100;
  return {keep, rel: Q.bangkrut + 0.1 + j * 0.016, dur: 0.5 + rnd(i * 5.1) * 0.22, ex, ey, spin: 3 + rnd(i) * 5, sweep: ex > 600};
});
const CoinTable: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.coins, {x: 0, y: 30, s: 1.0}, {x: -20, y: -10, s: 1.08}, 0.2);
  const tilt = ae.in(t, Q.bangkrut - 0.04, Q.bangkrut + 0.16) * 9;
  // the hand: enters on "korupsi", grabs, drags the loose coins off to the right
  const hIn = ae.antic(t, Q.korupsi0 - 0.22, Q.korupsi0 + 0.18);
  const hOut = ae.in(t, Q.korupsi0 + 0.42, Q.korupsi0 + 0.95);
  const handX = lerp(1320, 760, hIn) + hOut * 640;
  const dragX = hOut * 640;
  const kick = bump(t, Q.bangkrut + 0.22, 6, 14, 7);
  return (
    <Svg>
      <L cam={cam} d={0.3}>
        <rect x={-400} y={-400} width={1900} height={2600} fill="#c9935f" />
        <path d="M 600 -400 L 1500 -400 L 1500 2200 L 1000 2200 Z" fill="#b5804f" />
        <g>
          <rect x={90} y={260} width={330} height={560} fill={J.stoneShade} stroke={J.ink} strokeWidth={4} />
          <clipPath id="cw"><rect x={110} y={280} width={290} height={520} /></clipPath>
          <g clipPath="url(#cw)">
            <SkyBands edges={[400, 500, 580, 640]} x0={110} w={300} />
            <Sun x={300} y={650} r={58} />
            {[0, 1, 2, 3].map((i) => <GableHouse key={i} x={140 + i * 80} y={720} s={0.46} w={120} h={220 + (i % 2) * 50} floors={3} seed={i + 9} side={0} />)}
            <Water x0={110} x1={420} y0={716} y1={820} t={t} seed={3} sunX={300} />
          </g>
          <path d="M 255 280 L 255 800 M 110 540 L 400 540" stroke={J.woodShade} strokeWidth={14} />
          <rect x={70} y={800} width={370} height={30} fill={J.stone} stroke={J.ink} strokeWidth={4} />
        </g>
        {[340, 600, 860].map((sy, k) => <g key={sy}>
          <rect x={640} y={sy} width={480} height={20} fill={J.wood} stroke={J.ink} strokeWidth={4} />
          {Array.from({length: 7}).map((_, i) => <rect key={i} x={660 + i * 58} y={sy - 150 + (i % 3) * 10} width={46} height={150 - (i % 3) * 10} fill={['#7c3a26', '#4f6070', '#6b4a32', '#3f6a4a'][(i + k) % 4]} stroke={J.ink} strokeWidth={3} />)}
        </g>)}
      </L>
      <L cam={cam} d={0.8}>
        <rect x={-400} y={1300} width={1900} height={900} fill={J.woodShade} />
        <rect x={-400} y={1296} width={1900} height={22} fill={J.woodLite} stroke={J.ink} strokeWidth={4} />
        <Ledger x={190} y={1420} w={420} h={170} s={1} lines />
        <Candle x={900} y={1400} t={t} h={150} />
        <g transform="translate(860 1420)"><path d="M -40 0 L 40 0 L 30 -50 L -30 -50 Z" fill="#2a2a2e" stroke={J.ink} strokeWidth={4} /></g>
        <Quill x={840} y={1376} rot={-12} s={0.9} />
        {/* tower: bottom coins stay, the rest flies */}
        <g transform={`rotate(${tilt + kick * 0.3} ${TOWER.x + 60} ${TOWER.y})`}>
          {COINS.map((c, i) => (c.keep || t < c.rel) ? <Coin key={i} x={TOWER.x + Math.sin(i * 2.3) * 3} y={TOWER.y - i * TOWER.r * 0.2} r={TOWER.r} lw={4} /> : null)}
        </g>
        {COINS.map((c, i) => {
          if (c.keep || t < c.rel) return null;
          const sx = TOWER.x + 20, sy = TOWER.y - i * TOWER.r * 0.2;
          const q = clamp01((t - c.rel) / c.dur);
          const drag = c.sweep ? dragX : 0;
          if (q < 1) {
            const qx = ae.out(t, c.rel, c.rel + c.dur);
            const px = lerp(sx, c.ex, qx), py = lerp(sy, c.ey, q * q) - Math.sin(q * Math.PI) * (90 + (TOWER.n - i) * 6);
            return <CoinFace key={i} x={px} y={py} r={TOWER.r * 0.86} spin={(t - c.rel) * c.spin * 3} lw={4} />;
          }
          const b = bump(t, c.rel + c.dur, 10, 18, 9);
          return <Coin key={i} x={c.ex + drag} y={c.ey - Math.abs(b)} r={TOWER.r * 0.86} lw={4} />;
        })}
        {/* the hand (lace cuff, dark sleeve) */}
        {t > Q.korupsi0 - 0.25 && <g transform={`translate(${handX} 1500)`}>
          <path d="M 70 -40 L 700 -70 L 700 70 L 70 50 Z" fill="#2a2629" stroke={J.ink} strokeWidth={4} />
          <path d="M 40 -52 Q 20 0 40 60 L 110 50 Q 96 0 110 -46 Z" fill="#f3eee4" stroke={J.ink} strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${46 + i * 16} -46 Q ${40 + i * 16} 0 ${48 + i * 16} 54`} stroke={J.ink} strokeWidth={2.5} fill="none" />)}
          <path d="M 44 -30 Q -60 -46 -96 -14 Q -110 6 -90 18 Q -40 26 -20 18 Q -60 40 -40 52 Q 0 56 44 40 Z" fill={KONGLO_CAST.pejabat.skin} stroke={J.ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -60 -6 Q -30 -10 0 -4 M -50 18 Q -20 16 6 22" stroke={J.ink} strokeWidth={3} fill="none" />
          <circle cx={-6} cy={-26} r={10} fill={J.gold} stroke={J.ink} strokeWidth={3} />
        </g>}
      </L>
    </Svg>
  );
};
const CoinTitles: React.FC<{t: number}> = ({t}) => {
  const slash = ae.out(t, Q.korupsi0 + 0.3, Q.korupsi0 + 0.7);
  return (
    <>
      <SlamTitle t={t} at={Q.bangkrut} text="BANGKRUT" y={220} size={250} step={0.04} />
      <SerifLine t={t} at={Q.gara} text="gara-gara" y={478} size={72} color={J.cream} />
      <SlamTitle t={t} at={Q.korupsi0} text="KORUPSI" y={560} size={236} step={0.04} color={J.red} />
      <Svg>
        <path d="M 170 800 Q 540 772 910 792 L 904 820 Q 540 802 176 830 Z" fill={J.red} stroke={J.ink} strokeWidth={4}
          style={{clipPath: `inset(0 ${(1 - slash) * 100}% 0 0)`}} opacity={slash > 0.001 ? 1 : 0} />
      </Svg>
    </>
  );
};

// ================= 3 · council room, 20 Maret 1602 =================
const DIRS: Array<{k: keyof typeof CAST; x: number; s: number; flip?: boolean; seed: number}> = [
  {k: 'director3', x: 210, s: 0.6, flip: true, seed: 3}, {k: 'director2', x: 400, s: 0.62, flip: true, seed: 5},
  {k: 'director', x: 640, s: 0.66, seed: 1}, {k: 'director4', x: 860, s: 0.6, seed: 7},
];
const Council: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.council, {x: 0, y: 40, s: 1.0}, {x: 0, y: 70, s: 1.12}, 0.3);
  const push = ae.in(t, PUSH_TABLE[0], PUSH_TABLE[1]);
  const c2: Cam = {x: cam.x, y: cam.y - push * 520, s: cam.s * (1 + push * 1.4)};
  const lean = ae.back(t, Q.belanda0 - 0.3, Q.belanda0 + 0.3);
  const plant = ae.out(t, Q.y1602 - 0.1, Q.y1602 + 0.35);
  return (
    <Svg>
      <CouncilRoom t={t} cam={c2}
        people={DIRS.map((d, i) => {
          const L0 = CAST[d.k];
          const y = 1640;
          const hand = d.k === 'director' ? toRig(d.x, y, d.s, L0, [lerp(560, 520, plant), lerp(1180, 1240, plant) + lean * 4]) : undefined;
          return <Person key={i} id={`cd${i}`} look={L0} t={t} x={d.x} y={y} s={d.s} seed={d.seed} flip={d.flip}
            pose={d.k === 'director' ? {handF: hand, lean: lean * 3, look: [-0.3, 0.5 * lean], head: 4 * lean, brow: 'datar'}
              : {look: [d.flip ? -0.6 : -0.7, 0.2], head: d.flip ? 2 : -2, mouth: i === 1 && t > Q.maret ? 'senyum' : 'diam'}} />;
        })}
        onTable={<>
          <path d="M 300 1240 L 760 1240 L 740 1228 L 320 1228 Z" fill={J.parchment} stroke={J.ink} strokeWidth={3} />
          <Candle x={150} y={1244} t={t} h={110} s={0.9} />
          <Candle x={950} y={1244} t={t} h={110} s={0.9} seed={3} />
          <Globe x={1100} y={1244} s={0.8} t={t} />
          <CoinStack x={820} y={1236} n={6} r={22} />
          <Quill x={380} y={1232} rot={10} s={0.7} />
        </>}
        fg={<>{[[110, 1560], [980, 1580]].map(([cx, cy], i) => <g key={i} transform={`translate(${cx} ${cy})`}>
          <path d="M -150 420 L -140 -40 Q -140 -110 0 -116 Q 140 -110 140 -40 L 150 420 Z" fill={J.woodShade} stroke={J.ink} strokeWidth={5} />
          <path d="M -112 420 L -106 -20 Q -100 -70 0 -76 Q 100 -70 106 -20 L 112 420 Z" fill="#7e2c28" stroke={J.ink} strokeWidth={5} />
          <path d="M 40 -72 Q 100 -66 106 -20 L 112 420 L 60 420 Z" fill={shade('#7e2c28', 0.25)} />
          {Array.from({length: 9}).map((_, k) => <circle key={k} cx={-106 + k * 26.5} cy={-30 - Math.sin((k / 8) * Math.PI) * 44} r={7} fill={J.gold} stroke={J.ink} strokeWidth={2.5} />)}
          {[-150, 150].map((fx) => <circle key={fx} cx={fx * 0.95} cy={-60} r={20} fill={J.woodLite} stroke={J.ink} strokeWidth={4} />)}
        </g>)}</>} />
      <Svg><g /></Svg>
    </Svg>
  );
};
const CouncilTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SlamTitle t={t} at={Q.n20} ats={[...'20 MARET'].map((_, i) => (i < 3 ? Q.n20 + i * 0.05 : Q.maret + (i - 3) * 0.05))} text="20 MARET" y={150} size={150} out={PUSH_TABLE[0]} />
    <SlamTitle t={t} at={Q.y1602} text="1602" y={290} size={290} color={J.amber} step={0.06} out={PUSH_TABLE[0]} />
    <SerifLine t={t} at={Q.belanda0} text="di Belanda" y={560} size={72} out={PUSH_TABLE[0]} />
  </>
);

// ================= 4 · table map: kongsi flags merge into VOC =================
const KONGSI: Array<{name: string; ll: [number, number]; c: string[]; dx: number; anchor: 'start' | 'end'}> = [
  {name: 'Amsterdam', ll: [4.9, 52.37], c: ['#b3352b', '#2a2629'], dx: 24, anchor: 'start'},
  {name: 'Zeeland', ll: [3.61, 51.5], c: ['#2f4f7a', '#e9c46a'], dx: 24, anchor: 'start'},
  {name: 'Delft', ll: [4.36, 52.01], c: ['#f3eee4', '#2a2629'], dx: -24, anchor: 'end'},
  {name: 'Rotterdam', ll: [4.48, 51.92], c: ['#3f6a4a', '#f3eee4'], dx: 24, anchor: 'start'},
  {name: 'Hoorn', ll: [5.06, 52.64], c: ['#e9c46a', '#b3352b'], dx: -24, anchor: 'end'},
  {name: 'Enkhuizen', ll: [5.29, 52.7], c: ['#3f6068', '#e0782e'], dx: 24, anchor: 'start'},
];
const MERGE: V2 = [560, 1080];
const TableMap: React.FC<{t: number}> = ({t}) => {
  const k = ae.ease(t, S.table.in, S.table.out + 0.3);
  const arrive = ae.out(t, PUSH_TABLE[0] + 0.1, S.table.full + 0.5);
  const s = lerp(1.6, 1.0, arrive) * lerp(1, 1.08, k);
  const rot = lerp(-3, 2, k);
  const big = ae.spring(t, Q.satu0, 1.1, 0.5);
  return (
    <Svg>
      <g transform={`translate(540 ${960 + lerp(-40, 30, k)}) rotate(${rot}) scale(${s}) translate(-540 -1000)`}>
        <rect x={-800} y={-800} width={2700} height={3600} fill="#3f6a4a" />
        <rect x={20} y={240} width={1040} height={1560} fill={J.parchShade} transform="translate(10 14)" />
        <g><clipPath id="nlclip"><rect x={20} y={240} width={1040} height={1560} /></clipPath><g clipPath="url(#nlclip)"><MapNL t={t} /></g></g>
        <rect x={20} y={240} width={1040} height={1560} fill="none" stroke={J.ink} strokeWidth={5} />
        <rect x={40} y={260} width={1000} height={1520} fill="none" stroke={J.parchInk} strokeWidth={3} />
        {/* props on the baize */}
        <Coin x={-60} y={500} r={40} lw={4} /><Coin x={-30} y={560} r={40} lw={4} />
        <Quill x={1130} y={1500} rot={-30} s={1.2} />
        {KONGSI.map((f, i) => {
          const base = geoNL(f.ll[0], f.ll[1]);
          const at = Q.beberapa + i * 0.11;
          const pop = ae.spring(t, at, 1.2, 0.5);
          if (t < at) return null;
          const go = ae.antic(t, Q.disatukan + i * 0.07, Q.disatukan + 0.75 + i * 0.07);
          const p: V2 = [lerp(base[0], MERGE[0], go), lerp(base[1], MERGE[1], go) - Math.sin(go * Math.PI) * 90];
          const fade = 1 - ae.in(t, Q.satu0 - 0.05, Q.satu0 + 0.15);
          const sc = Math.min(1.1, pop) * (1 - go * 0.35);
          return <g key={f.name} opacity={fade}>
            <g transform={`translate(${p[0]} ${p[1]}) scale(${sc})`}>
              <ellipse cx={0} cy={4} rx={16} ry={6} fill={J.parchDeep} />
              <Pole x={0} y0={0} y1={-170} w={7} />
              <Flag x={0} y={-166} w={130} h={78} t={t} colors={f.c} seed={i + 2} swallow amp={0.8} />
            </g>
            <g opacity={1 - go}><Place p={base} t={t} at={at + 0.08} name={f.name} size={40} dx={f.dx} dy={30} anchor={f.anchor} dot={J.ink} /></g>
          </g>;
        })}
        {t > Q.satu0 && <g transform={`translate(${MERGE[0]} ${MERGE[1]}) scale(${Math.min(1.12, big)})`}>
          <ellipse cx={0} cy={8} rx={40} ry={12} fill={J.parchDeep} />
          <Pole x={0} y0={0} y1={-420} w={14} />
          <Flag x={0} y={-410} w={360} h={220} t={t} colors={FLAG.voc} label="VOC" seed={9} />
        </g>}
      </g>
    </Svg>
  );
};
const TableTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <Kicker t={t} at={Q.kongsi} text="KONGSI-KONGSI DAGANG" y={130} out={Q.satu0 - 0.2} />
    <SlamTitle t={t} at={Q.voc0} text="VOC" y={170} size={300} step={0.07} color={J.amber} />
    <SerifLine t={t} at={Q.voc0 + 0.3} text="Vereenigde Oostindische Compagnie" y={470} size={50} dur={0.7} />
  </>
);

// ================= 5 · share register: 6,4 juta gulden =================
const Register: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.ledger, {x: 0, y: 0, s: 1.04}, {x: 0, y: -30, s: 1.14}, 0.2);
  const rows = 6;
  const pen = ae.ease(t, Q.modalnya, Q.gulden + 0.6);
  const rowAt = (i: number) => Q.modalnya + i * 0.24;
  const tip: V2 = [lerp(600, 880, (pen * rows) % 1), 1090 + Math.floor(pen * rows) * 48];
  return (
    <Svg>
      <L cam={cam} d={0.3}><rect x={-400} y={-400} width={1900} height={2600} fill="#b98656" /></L>
      <L cam={cam} d={0.8}>
        <rect x={-400} y={1500} width={1900} height={700} fill={J.woodShade} />
        <rect x={-400} y={880} width={1900} height={630} fill={J.wood} />
        <Ledger x={540} y={1460} w={900} h={500} lines>
          <text x={-225} y={-410} textAnchor="middle" fontFamily={SERIF} fontSize={52} fill={J.ink}>Register Saham</text>
          <path d="M -380 -380 L -70 -380" stroke={J.parchInk} strokeWidth={3} />
          {Array.from({length: rows}).map((_, i) => {
            const q = ae.out(t, rowAt(i), rowAt(i) + 0.3);
            return <g key={i}>
              <path d={`M -390 ${-330 + i * 48} q 20 -14 40 0 t 40 0 t 50 -4 t 40 2`} pathLength={1} strokeDasharray={`${q} 1`} stroke={J.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
              <path d={`M -140 ${-330 + i * 48} L -80 ${-330 + i * 48}`} pathLength={1} strokeDasharray={`${q} 1`} stroke={J.red} strokeWidth={4} />
            </g>;
          })}
          {Array.from({length: rows}).map((_, i) => {
            const q = clamp01(pen * rows - i);
            return <path key={`r${i}`} d={`M 60 ${-370 + i * 48} q 30 -16 60 0 t 60 0 t 70 -6 t 60 4`} pathLength={1} strokeDasharray={`${q} 1`} stroke={J.ink} strokeWidth={4} fill="none" strokeLinecap="round" />;
          })}
        </Ledger>
        <Quill x={tip[0]} y={tip[1] + wiggle(t, 1.1, 3, 2)} rot={-8 + wiggle(t, 0.8, 4, 1)} s={1.1} />
        {[[150, 1610, 9], [270, 1640, 13], [800, 1620, 11], [920, 1650, 16]].map(([x, y, n], i) => (
          <CoinStack key={i} x={x} y={y} n={n} r={46} grow={ae.back(t, Q.n64 + i * 0.12, Q.n64 + 0.5 + i * 0.12)} />
        ))}
        <Candle x={70} y={1500} t={t} h={160} />
      </L>
    </Svg>
  );
};
const RegisterTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <Kicker t={t} at={Q.modalnya} text="MODAL" y={130} />
    <SlamTitle t={t} at={Q.n64} ats={[...'6,4 JUTA'].map((_, i) => (i < 4 ? Q.n64 + i * 0.05 : Q.juta + (i - 4) * 0.05))} text="6,4 JUTA" y={210} size={250} color={J.amber} />
    <SerifLine t={t} at={Q.gulden} text="gulden" y={470} size={96} />
  </>
);

// ================= 6 · the queue of shareholders =================
const QPOS = QUEUE.map((_, i) => {
  const row = i % 2;
  return {x: 470 + i * 118 + row * 40, y: row ? 1640 : 1720, s: row ? 0.4 : 0.44, seed: i * 1.7 + 2};
});
const Queue: React.FC<{t: number}> = ({t}) => {
  const k = ae.ease(t, S.queue.in, S.queue.out + 0.4);
  const cam: Cam = {x: lerp(160, -420, k), y: lerp(20, -10, k), s: lerp(1.12, 1.0, k)};
  const step = ae.ease(t, Q.beli - 0.2, Q.beli + 0.45);
  const cert = ae.back(t, Q.sahamnya, Q.sahamnya + 0.4);
  const clerkHand: V2 = [lerp(330, 380, cert), lerp(1424, 1380, cert)];
  return (
    <Svg>
      <L cam={cam} d={0}><SkyBands edges={[200, 330, 430, 520]} x0={-1200} w={4000} /></L>
      <L cam={cam} d={0.08}><Cloud x={700 + t * 8} y={300} w={380} seed={3} /><Cloud x={1500 + t * 6} y={200} w={300} seed={6} /></L>
      <L cam={cam} d={0.5}>
        {/* the company house: brick facade, stone portal, VOC lettering */}
        <rect x={-500} y={300} width={980} height={1200} fill="#9a4e36" stroke={J.ink} strokeWidth={4} />
        {Array.from({length: 40}).map((_, r) => <rect key={r} x={-480 + (r % 2) * 40} y={320 + r * 30} width={940} height={4} fill="#8a4430" />)}
        {Array.from({length: 3}).map((_, r) => Array.from({length: 4}).map((__, c) => (
          <g key={`${r}-${c}`}><rect x={-420 + c * 230} y={380 + r * 270} width={110} height={190} fill={J.cream} stroke={J.ink} strokeWidth={4} />
            <rect x={-410 + c * 230} y={390 + r * 270} width={90} height={170} fill={J.teal} /><path d={`M ${-365 + c * 230} 390 L ${-365 + c * 230} 560`} transform={`translate(0 ${r * 270})`} stroke={J.cream} strokeWidth={5} /></g>
        )))}
        <rect x={-520} y={280} width={1020} height={36} fill={J.stone} stroke={J.ink} strokeWidth={4} />
        <path d="M 100 1500 L 100 1180 A 120 120 0 0 1 340 1180 L 340 1500 Z" fill={J.stone} stroke={J.ink} strokeWidth={4} />
        <path d="M 130 1500 L 130 1190 A 90 90 0 0 1 310 1190 L 310 1500 Z" fill="#3f5a4a" stroke={J.ink} strokeWidth={4} />
        <rect x={130} y={1010} width={180} height={56} fill="#2f4f7a" stroke={J.ink} strokeWidth={4} />
        <text x={220} y={1054} textAnchor="middle" fontFamily={TEXTF} fontWeight={800} fontSize={46} letterSpacing={6} fill={J.gold}>VOC</text>
        {/* neighbouring canal houses */}
        {Array.from({length: 9}).map((_, i) => <GableHouse key={i} x={560 + i * 190} y={1500} s={0.9} w={170} h={420 + (i % 3) * 70} floors={4} seed={i + 21} side={0.1} />)}
        <rect x={-600} y={1490} width={3200} height={700} fill={J.stoneShade} />
        {Array.from({length: 30}).map((_, i) => <rect key={i} x={-600 + i * 110} y={1530 + (i % 2) * 70} width={60} height={6} fill={J.stoneDeep} />)}
      </L>
      <L cam={cam} d={0.62}>
        {/* clerk's table at the door */}
        <Person id="qclerk" look={CAST.clerk} t={t} x={270} y={1700} s={0.42} seed={3} pose={{handF: toRig(270, 1700, 0.42, CAST.clerk, clerkHand), look: [0.6, 0.2], mouth: cert > 0.5 ? 'senyum' : 'diam'}} flip />
        <rect x={150} y={1420} width={300} height={22} fill={J.woodLite} stroke={J.ink} strokeWidth={4} />
        <path d="M 160 1442 L 440 1442 L 430 1700 L 170 1700 Z" fill={J.wood} stroke={J.ink} strokeWidth={4} />
        <Ledger x={240} y={1418} w={130} h={40} lines={false} />
        <Chest x={410} y={1420} s={0.32} open={1} full={0.4 + step * 0.4} />
        {cert > 0 && <g transform={`translate(${clerkHand[0]} ${clerkHand[1] - 20}) rotate(${(1 - cert) * 30}) scale(${cert})`}>
          <rect x={-34} y={-46} width={68} height={86} fill={J.cream} stroke={J.ink} strokeWidth={3} />
          <path d="M -22 -26 L 22 -26 M -22 -12 L 18 -12 M -22 2 L 22 2" stroke={J.parchInk} strokeWidth={3} />
          <circle cx={14} cy={24} r={10} fill={J.red} stroke={J.ink} strokeWidth={2.5} />
        </g>}
        {QUEUE.map((lk, i) => {
          const p = QPOS[i];
          const dx = -step * 90;
          const walking = step > 0.01 && step < 0.99;
          return <Person key={i} id={`q${i}`} look={lk} t={t} x={p.x + dx} y={p.y} s={p.s} seed={p.seed}
            pose={walking ? {walk: step * 1.1} : {look: [i % 3 === 0 ? 0.4 : -0.5, 0], head: i % 2 ? 2 : -2, mouth: i % 4 === 1 ? 'buka' : 'diam'}} />;
        }).reverse()}
      </L>
    </Svg>
  );
};
const QueueTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SerifLine t={t} at={Q.lebih} text="lebih dari" y={140} size={70} />
    <SlamTitle t={t} at={Q.seribu} ats={[...'1.000 ORANG'].map((_, i) => (i < 6 ? Q.seribu + i * 0.05 : Q.orang0 + (i - 6) * 0.04))} text="1.000 ORANG" y={220} size={200}
      colors={[...'1.000 ORANG'].map((_, i) => (i < 5 ? J.amber : J.cream))} />
    <Kicker t={t} at={Q.beli} text="BELI SAHAM" y={440} />
  </>
);

// ================= 7 · spices of Nusantara =================
const TRAY = {pala: [250, 1330] as V2, cengkih: [540, 1370] as V2, lada: [830, 1330] as V2};
const CLOVES = Array.from({length: 26}).map((_, i) => ({x: (rnd(i * 2.1) - 0.5) * 230, y: (rnd(i * 3.7) - 0.6) * 60, r: rnd(i * 5.3) * 360}));
const Spices: React.FC<{t: number}> = ({t}) => {
  const k = ae.ease(t, S.spice.in, S.spice.out + 0.3);
  const push = ae.ease(t, Q.pala - 0.9, Q.pala + 0.2);
  const cam: Cam = {x: lerp(20, -10, k), y: lerp(30, -40, k) - push * 120, s: lerp(1.0, 1.04, k) * (1 + push * 0.16)};
  const pop = (at: number) => 1 + (ae.spring(t, at, 1.4, 0.5) > 0 ? Math.sin(Math.min(1, (t - at) / 0.35) * Math.PI) * 0.08 : 0);
  const lift = ae.back(t, Q.pala - 0.1, Q.pala + 0.35) * (1 - ae.ease(t, Q.cengkih + 0.2, Q.cengkih + 0.7));
  const mHand: V2 = [lerp(760, 690, lift), lerp(1290, 1080, lift)];
  return (
    <Svg>
      <L cam={cam} d={0}><SkyBands edges={[300, 520, 720, 860]} /><Sun x={300} y={760} r={80} /></L>
      <L cam={cam} d={0.08}><Cloud x={760 + t * 6} y={420} w={380} seed={5} /><Birds t={t} list={[[600, 560, 0.6], [660, 600, 0.5]]} seed={2} /></L>
      <L cam={cam} d={0.18}>
        {/* volcano island on the horizon */}
        <path d="M 300 900 Q 470 840 530 660 L 548 632 L 566 646 L 586 630 L 604 660 Q 660 840 860 900 Z" fill={J.hillFar2} stroke={J.ink} strokeWidth={4} />
        <path d="M 586 630 L 604 660 Q 660 840 860 900 L 700 900 Q 640 800 596 650 Z" fill={shade(J.hillFar2, 0.18)} />
        <path d="M 300 900 Q 400 870 450 810 Q 520 840 600 820 Q 680 850 760 840 Q 800 880 860 900 Z" fill={J.pine} stroke={J.ink} strokeWidth={4} />
        <path d="M 640 832 Q 700 852 760 840 Q 800 880 860 900 L 760 900 Q 700 870 640 832 Z" fill={J.pineShade} />
        <Smoke x={580} y={610} t={t} seed={4} s={0.5} />
        <Ridge x0={-300} x1={420} y={900} amp={80} seed={3} n={4} fill={J.pine} rim={lite(J.pine, 0.2)} />
      </L>
      <L cam={cam} d={0.35}>
        <Water x0={-400} x1={1500} y0={900} y1={1200} t={t} sunX={300} />
        <Sloop x={850} y={1010} s={0.5} t={t} seed={2} c="#8a5a34" />
        <Indiaman x={180} y={980} s={0.24} t={t} seed={5} sails="furled" />
      </L>
      <L cam={cam} d={0.55}>
        <Palm x={60} y={1240} s={1} t={t} seed={1} h={560} lean={40} />
        <Palm x={1010} y={1240} s={0.9} t={t} seed={3} h={520} lean={-50} />
        <rect x={-400} y={1180} width={1900} height={120} fill={J.ochre} />
        {/* market canopy posts */}
        <path d="M -100 520 L 1180 520 L 1140 600 L -60 600 Z" fill={J.terracotta} stroke={J.ink} strokeWidth={4} />
        {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${-40 + i * 160} 600 Q ${40 + i * 160} ${640 + wiggle(t, 0.3, 4, i)} ${120 + i * 160} 600`} fill={J.terracottaShade} stroke={J.ink} strokeWidth={3} />)}
        {[120, 960].map((px) => <rect key={px} x={px - 12} y={600} width={24} height={700} fill={J.wood} stroke={J.ink} strokeWidth={4} />)}
        <Person id="sel" look={CAST.seller} t={t} x={420} y={1560} s={0.62} seed={4} pose={{handF: toRig(420, 1560, 0.62, CAST.seller, [330, 1268]), look: [0.4, 0.4], mouth: t > Q.pala ? 'senyum' : 'diam'}} flip />
        <Person id="mer2" look={{...CAST.merchant, carry: 'none'}} t={t} x={820} y={1570} s={0.62} seed={6}
          pose={{handF: toRig(820, 1570, 0.62, CAST.merchant, mHand), look: [-0.2, lerp(0.5, -0.3, lift)], head: lerp(4, -3, lift), brow: lift > 0.5 ? 'naik' : 'datar'}} />
        {lift > 0.02 && <Pala x={mHand[0] - 6} y={mHand[1] - 34} s={0.55} />}
      </L>
      <L cam={cam} d={0.8}>
        {/* the table */}
        <rect x={-200} y={1268} width={1480} height={26} fill={J.woodLite} stroke={J.ink} strokeWidth={4} />
        <rect x={-200} y={1294} width={1480} height={1000} fill={J.wood} stroke={J.ink} strokeWidth={4} />
        <rect x={-200} y={1294} width={1480} height={30} fill={J.woodShade} />
        {[1450, 1600, 1750].map((py) => <rect key={py} x={-200} y={py} width={1480} height={6} fill={J.woodShade} />)}
        <g transform={`translate(${TRAY.pala[0]} ${TRAY.pala[1]}) scale(${pop(Q.pala)}) translate(${-TRAY.pala[0]} ${-TRAY.pala[1]})`}>
          <Tampah x={TRAY.pala[0]} y={TRAY.pala[1]} r={150} />
          {[[-70, -10, -12], [10, -30, 8], [80, -6, 20], [-20, 14, -4], [60, 26, 14]].map(([dx, dy, r], i) => <Pala key={i} x={TRAY.pala[0] + dx} y={TRAY.pala[1] + dy} s={0.62} rot={r} open={i % 2 === 0} />)}
        </g>
        <g transform={`translate(${TRAY.cengkih[0]} ${TRAY.cengkih[1]}) scale(${pop(Q.cengkih)}) translate(${-TRAY.cengkih[0]} ${-TRAY.cengkih[1]})`}>
          <Tampah x={TRAY.cengkih[0]} y={TRAY.cengkih[1]} r={150} />
          <path d={`M ${TRAY.cengkih[0] - 120} ${TRAY.cengkih[1] + 14} Q ${TRAY.cengkih[0]} ${TRAY.cengkih[1] - 70} ${TRAY.cengkih[0] + 120} ${TRAY.cengkih[1] + 14} Z`} fill="#5a3020" stroke={J.ink} strokeWidth={3} />
          {CLOVES.map((c, i) => <Cengkih key={i} x={TRAY.cengkih[0] + c.x} y={TRAY.cengkih[1] + c.y + 20} rot={c.r} s={0.8} />)}
        </g>
        <g transform={`translate(${TRAY.lada[0]} ${TRAY.lada[1]}) scale(${pop(Q.lada)}) translate(${-TRAY.lada[0]} ${-TRAY.lada[1]})`}>
          <Tampah x={TRAY.lada[0]} y={TRAY.lada[1]} r={150} />
          <Lada x={TRAY.lada[0]} y={TRAY.lada[1] + 22} w={210} n={70} seed={4} />
        </g>
        <Sack x={1030} y={1440} s={1.1} c="#c9a46a" />
        <Sack x={-20} y={1450} s={1.0} />
      </L>
      <L cam={cam} d={0.8}>
        <Tag t={t} at={Q.pala} from={[TRAY.pala[0], TRAY.pala[1] - 40]} to={[TRAY.pala[0], 1140]} text="PALA" />
        <Tag t={t} at={Q.cengkih} from={[TRAY.cengkih[0], TRAY.cengkih[1] - 30]} to={[TRAY.cengkih[0], 1180]} text="CENGKIH" />
        <Tag t={t} at={Q.lada} from={[TRAY.lada[0], TRAY.lada[1] - 40]} to={[TRAY.lada[0], 1140]} text="LADA" />
      </L>
    </Svg>
  );
};
const SpiceTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <Kicker t={t} at={Q.tujuannya} text="TUJUANNYA SATU" y={130} />
    <SlamTitle t={t} at={Q.rempah} text="REMPAH-REMPAH" y={220} size={168} step={0.03} />
    <SerifLine t={t} at={Q.nusantara} text="Nusantara" y={392} size={104} color={J.amber} />
  </>
);

// ================= 8 · the voyage to Europe; the price multiplies =================
const VOY_PTS: V2[] = ([[129.9, -4.5], [118, -7.5], [106.0, -6.4], [104.5, -7.6], [90, -16], [60, -30], [30, -38.5], [18.5, -36], [8, -24], [-2, -2], [-20, 12], [-19, 32],
  [-11, 43], [-6, 48], [-2, 50], [3.2, 51.6], [4.6, 52.6]] as [number, number][]).map(([a, b]) => geoW(a, b));
const BANDA = geoW(129.9, -4.5), AMS = geoW(4.9, 52.37);
const Voyage: React.FC<{t: number}> = ({t}) => {
  const q = ae.ease(t, VOY[0], VOY[1]);
  const ship = alongPts(VOY_PTS, q);
  const camP = alongPts(VOY_PTS, Math.max(0, q - 0.02)).p;
  const s = 0.66 + Math.sin(q * Math.PI) * -0.06;
  const settle = ae.ease(t, VOY[1] - 0.4, S.voyage.out + 0.3);
  const pre = 1 - ae.ease(t, S.voyage.in - 0.2, VOY[0] + 0.3);
  const cx = lerp(camP[0] + pre * 60, AMS[0] + 140, settle * 0.8), cy = lerp(camP[1] - pre * 40, AMS[1] + 220, settle * 0.8);
  const steps = [0, 1, 2, 3, 4].map((i) => ae.back(t, Q.berlipat + i * 0.13, Q.berlipat + 0.3 + i * 0.13));
  const n = 1 + steps.reduce((a, b, i) => a + b * Math.pow(2, i), 0);
  return (
    <Svg>
      <g transform={`translate(540 960) scale(${s * (1 + pre * 0.06) + settle * 0.4}) translate(${-cx} ${-cy})`}>
        <MapDunia t={t} />
        <Route pts={VOY_PTS} q={q} w={10} />
        <g transform={`translate(${BANDA[0]} ${BANDA[1] - 20})`}><CoinStack x={0} y={0} n={1} r={30} /><Pala x={-70} y={10} s={0.45} /></g>
        <g transform={`translate(${AMS[0] + 140} ${AMS[1] + 110})`}><CoinStack x={0} y={0} n={Math.round(n)} r={34} /><Pala x={-80} y={4} s={0.5} /></g>
        <Place p={AMS} t={t} at={Q.eropa0} name="Eropa" size={56} dx={-30} dy={-30} anchor="end" />
        <Place p={BANDA} t={t} at={S.voyage.in} name="Banda" size={44} dx={26} dy={10} />
        <g transform={`translate(${ship.p[0]} ${ship.p[1]})`}><Indiaman x={0} y={10} s={0.14} t={t} seed={4} flip={Math.cos((ship.ang * Math.PI) / 180) > 0} /></g>
      </g>
      <MapFrame />
    </Svg>
  );
};
const VoyageTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SerifLine t={t} at={Q.di0} text="Di Eropa," y={140} size={80} />
    <Kicker t={t} at={Q.harganya} text="HARGANYA" y={240} />
    <SlamTitle t={t} at={Q.berlipat} text="BERLIPAT-LIPAT" y={320} size={164} step={0.03} color={J.amber} />
  </>
);

// ================= 9 · the director on deck: bukan perusahaan biasa =================
const Deck: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.deck, {x: 40, y: 40, s: 1.14}, {x: -30, y: 0, s: 1.0}, 0.3);
  const turn = ae.back(t, Q.biasa - 0.1, Q.biasa + 0.4);
  return (
    <Svg>
      <L cam={cam} d={0}><SkyBands edges={[380, 640, 860, 1020]} /><Sun x={240} y={1120} r={120} /></L>
      <L cam={cam} d={0.08}><Cloud x={300 + t * 8} y={700} w={420} seed={4} /><Birds t={t} list={[[700, 820, 1.0], [780, 860, 0.8], [640, 900, 0.7]]} seed={3} circle={70} /></L>
      <L cam={cam} d={0.25}>
        <Water x0={-400} x1={1500} y0={1180} y1={1700} t={t} sunX={240} />
        <Indiaman x={160} y={1250} s={0.34} t={t} seed={6} flip />
        <Indiaman x={900} y={1290} s={0.42} t={t} seed={8} />
      </L>
      <L cam={cam} d={0.7}>
        {/* stern flagpole with the big company flag */}
        <Pole x={1000} y0={1500} y1={640} w={16} />
        <Flag x={1000} y={650} w={330} h={206} t={t} colors={FLAG.voc} label="VOC" seed={3} dir={-1} speed={1.1} />
        <rect x={-300} y={1500} width={1700} height={700} fill={J.wood} />
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={-300} y={1520 + i * 52} width={1700} height={5} fill={J.woodShade} />)}
        <Person id="dir" look={CAST.director} t={t} x={520} y={1700} s={0.95} seed={1}
          pose={{look: [lerp(-0.8, 0.1, turn), 0], turn: lerp(-0.5, 0.3, turn), head: lerp(-4, 2, turn), wind: 0.7, brow: turn > 0.5 ? 'naik' : 'datar', lean: -1,
            armB: -14, elbowB: -70, mouth: turn > 0.6 ? 'senyum' : 'diam'}} />
      </L>
      <L cam={cam} d={1.05}>
        {/* rail in front */}
        <rect x={-300} y={1380} width={1700} height={34} fill={J.woodLite} stroke={J.ink} strokeWidth={4} />
        {Array.from({length: 16}).map((_, i) => <path key={i} d={`M ${-260 + i * 110} 1414 Q ${-276 + i * 110} 1470 ${-260 + i * 110} 1530 L ${-230 + i * 110} 1530 Q ${-214 + i * 110} 1470 ${-230 + i * 110} 1414 Z`} fill={J.wood} stroke={J.ink} strokeWidth={4} />)}
        <rect x={-300} y={1530} width={1700} height={30} fill={J.woodShade} stroke={J.ink} strokeWidth={4} />
        <Lantern x={60} y={1180} t={t} s={1.3} />
      </L>
    </Svg>
  );
};
const DeckTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SerifLine t={t} at={Q.tapi} text="Tapi VOC" y={130} size={78} />
    <SlamTitle t={t} at={Q.bukan} text="BUKAN" y={220} size={210} />
    <SlamTitle t={t} at={Q.perusahaan1} ats={[...'PERUSAHAAN BIASA'].map((_, i) => (i < 11 ? Q.perusahaan1 + i * 0.03 : Q.biasa + (i - 11) * 0.05))}
      colors={[...'PERUSAHAAN BIASA'].map((_, i) => (i < 11 ? J.cream : J.amber))} text="PERUSAHAAN BIASA" y={410} size={130} />
  </>
);

// ================= 10 · soldiers → treaty (one continuous pan) =================
const SOLD = [0, 1, 2, 3, 4].map((i) => ({x: 120 + i * 150, y: 1660 + (i % 2) * 30, s: 0.5 - (i % 2) * 0.03, seed: i * 2.1 + 1}));
const Camp: React.FC<{t: number}> = ({t}) => {
  const pan = ae.ease(t, PAN_CAMP[0], PAN_CAMP[1]);
  const k = ae.ease(t, S.camp.in, S.camp.out + 0.3);
  const cam: Cam = {x: lerp(60, -1180, pan) + lerp(0, -40, k), y: 0, s: lerp(1.04, 1.0, k)};
  const march = (t - S.camp.in) * 60;
  const sign = ae.ease(t, Q.perjanjian + 0.05, Q.perjanjian + 0.6);
  const seal = ae.antic(t, Q.perjanjian + 0.45, Q.perjanjian + 0.75);
  const sealHit = Q.perjanjian + 0.75;
  const qHand: V2 = [lerp(1520, 1640, sign) + Math.sin(sign * 24) * 10, 1338 + Math.cos(sign * 20) * 6];
  const rHand: V2 = [1780, lerp(1250, 1334, seal) - bump(t, sealHit, 6, 16, 9)];
  return (
    <Svg>
      <L cam={cam} d={0}><SkyBands edges={[260, 520, 760, 900]} x0={-600} w={4600} /><Sun x={1500} y={880} r={90} /></L>
      <L cam={cam} d={0.1}><Cloud x={400 + t * 6} y={500} w={380} seed={2} /><Cloud x={1500 + t * 5} y={380} w={300} seed={7} /></L>
      <L cam={cam} d={0.3}>
        <Ridge x0={-600} x1={3200} y={1000} amp={140} seed={11} n={12} fill={J.pine} rim={lite(J.pine, 0.2)} />
        <Fort x={-200} y={1160} w={900} h={200} s={1} />
        <Pole x={300} y0={960} y1={720} w={9} />
        <Flag x={300} y={730} w={150} h={96} t={t} colors={FLAG.voc} label="VOC" seed={2} />
        {[1100, 1300, 2300, 2500].map((px, i) => <Palm key={px} x={px} y={1180} s={0.7} t={t} seed={i + 4} h={480} lean={i % 2 ? -30 : 30} />)}
        <rect x={-600} y={1150} width={4400} height={1000} fill={J.grass} />
        <rect x={-600} y={1150} width={4400} height={14} fill={J.grassShade} />
      </L>
      <L cam={cam} d={0.7}>
        <rect x={-600} y={1520} width={4400} height={700} fill={J.ochre} />
        <rect x={-600} y={1520} width={4400} height={12} fill={J.ochreShade} />
        {/* marching soldiers (step in place while the column slides) */}
        {SOLD.map((p, i) => <Person key={i} id={`so${i}`} look={CAST.soldier} t={t} x={p.x + march} y={p.y} s={p.s} seed={p.seed} flip pose={{walk: t * 0.95 + i * 0.5, look: [0.6, 0]}} />).reverse()}
        <Barrel x={-40} y={1640} s={0.8} />
        {/* treaty pavilion */}
        <g>
          <path d="M 1300 820 L 2040 820 L 2000 900 L 1340 900 Z" fill={J.cream} stroke={J.ink} strokeWidth={4} />
          {Array.from({length: 6}).map((_, i) => <path key={i} d={`M ${1320 + i * 120} 820 L ${1350 + i * 120} 900`} stroke={J.red} strokeWidth={34} />)}
          <path d="M 1300 820 L 2040 820 L 2000 900 L 1340 900 Z" fill="none" stroke={J.ink} strokeWidth={4} />
          {Array.from({length: 7}).map((_, i) => <path key={`v${i}`} d={`M ${1340 + i * 110} 900 Q ${1395 + i * 110} ${940 + wiggle(t, 0.3, 4, i)} ${1450 + i * 110} 900`} fill={J.red} stroke={J.ink} strokeWidth={3} />)}
          {[1360, 1980].map((px) => <rect key={px} x={px - 12} y={900} width={24} height={760} fill={J.wood} stroke={J.ink} strokeWidth={4} />)}
          <Person id="off" look={CAST.official} t={t} x={1500} y={1690} s={0.62} seed={3} pose={{handF: toRig(1500, 1690, 0.62, CAST.official, qHand), look: [0.5, 0.7], head: 4, mouth: 'senyum'}} flip />
          <Person id="rul" look={CAST.ruler} t={t} x={1840} y={1690} s={0.62} seed={5} pose={{handF: toRig(1840, 1690, 0.62, CAST.ruler, rHand), look: [-0.2, 0.6], head: 3}} />
          <rect x={1420} y={1340} width={480} height={22} fill={J.woodLite} stroke={J.ink} strokeWidth={4} />
          <path d="M 1430 1362 L 1890 1362 L 1880 1640 L 1440 1640 Z" fill="#2f4f7a" stroke={J.ink} strokeWidth={4} />
          <path d="M 1430 1362 L 1890 1362 L 1890 1400 L 1430 1400 Z" fill={J.gold} stroke={J.ink} strokeWidth={3} />
          <path d="M 1500 1338 L 1820 1338 L 1810 1326 L 1510 1326 Z" fill={J.parchment} stroke={J.ink} strokeWidth={3} />
          <path d="M 1530 1332 q 20 -6 40 0 t 40 0" pathLength={1} strokeDasharray={`${sign} 1`} stroke={J.ink} strokeWidth={3} fill="none" />
          <Quill x={qHand[0]} y={qHand[1] - 2} rot={-20} s={0.6} />
          {t > sealHit && <WaxSeal x={1780} y={1332} r={20} s={1 + bump(t, sealHit, 0.3, 14, 7)} />}
          <g transform={`translate(${rHand[0]} ${rHand[1] - 26})`}><rect x={-12} y={-30} width={24} height={44} fill={J.wood} stroke={J.ink} strokeWidth={3} /><circle cx={0} cy={-34} r={14} fill={J.woodLite} stroke={J.ink} strokeWidth={3} /></g>
        </g>
      </L>
    </Svg>
  );
};
const CampTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <Kicker t={t} at={Q.tentara} text="PUNYA TENTARA" y={140} out={32.78} />
    <Kicker t={t} at={Q.perjanjian} text="BIKIN PERJANJIAN" y={140} bg={J.teal} />
  </>
);

// ================= 11 · broadside =================
const GUNS = 6;
const Battle: React.FC<{t: number}> = ({t}) => {
  const k = ae.ease(t, S.battle.in, S.battle.out + 0.3);
  const fire = (i: number) => Q.berperang + 0.02 + i * 0.07;
  const roll = -bump(t, fire(0), 2.6, 6, 2.6);
  const shakeY = bump(t, fire(0), 8, 12, 5);
  const cam: Cam = {x: lerp(20, -30, k), y: shakeY, s: lerp(1.02, 1.1, k)};
  const SX = 560, SY = 1330, SS = 1.25;
  const port = (i: number): V2 => {
    const gx = -180 + i * (330 / (GUNS - 1));
    const gy = -82 + Math.pow((gx + 40) / 300, 2) * -10;
    return [SX - gx * SS, SY + gy * SS];
  };
  return (
    <Svg>
      <L cam={cam} d={0}><SkyBands edges={[300, 560, 780, 930]} colors={MOOD.senja.sky} /><Sun x={820} y={1020} r={100} /></L>
      <L cam={cam} d={0.08}><Cloud x={300 + t * 6} y={560} w={400} seed={6} c="#f3cfaa" cs="#dca988" /></L>
      <L cam={cam} d={0.2}>
        <Ridge x0={-300} x1={600} y={1040} amp={70} seed={5} n={4} fill={J.hillFar2} rim={lite(J.hillFar2, 0.2)} />
        <Fort x={-80} y={1050} w={420} h={80} s={0.5} />
        {[0, 1, 2].map((i) => <Splash key={i} x={80 + i * 90} y={1060} s={0.6} t={t} at={fire(i) + 0.55 + i * 0.05} />)}
        {[0, 1].map((i) => <Puff key={i} x={60 + i * 120} y={1020} s={0.5} t={t} at={fire(2) + 0.6 + i * 0.1} dx={30} dy={-80} seed={i + 9} />)}
      </L>
      <L cam={cam} d={0.4}><Water x0={-400} x1={1500} y0={1040} y1={1700} t={t} sunX={820} /></L>
      <L cam={cam} d={0.7}>
        <Indiaman x={SX} y={SY} s={SS} t={t} seed={2} flip noBob roll={roll} gunOut={ae.out(t, S.battle.in, Q.berperang)} guns={GUNS} sails="set" />
        {Array.from({length: GUNS}).map((_, i) => <g key={i}>
          <Flash x={port(i)[0] - 20} y={port(i)[1]} t={t} at={fire(i)} s={0.9} />
          <Puff x={port(i)[0] - 40} y={port(i)[1]} t={t} at={fire(i)} s={0.9} dx={-160} dy={-90} seed={i * 3 + 1} dur={1.4} />
        </g>)}
      </L>
    </Svg>
  );
};
const BattleTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SerifLine t={t} at={Q.bahkan} text="bahkan" y={140} size={80} />
    <SlamTitle t={t} at={Q.berperang} text="BERPERANG" y={230} size={220} step={0.035} color={J.red} />
  </>
);

// ================= 12 · map zoom into Java: 1619, Jayakarta =================
const JAYA = geoW(106.83, -6.12);
const JavaMap: React.FC<{t: number}> = ({t}) => {
  const z = ae.ease(t, S.java.in - 0.2, Q.merebut + 0.3);
  const s = lerp(0.75, 1.7, z) * (1 + 0.06 * ae.ease(t, Q.merebut, S.java.out + 0.4));
  const c0 = geoW(113, -3), c1: V2 = [JAYA[0] + 40, JAYA[1] + 180];
  const cx = lerp(c0[0], c1[0], z), cy = lerp(c0[1], c1[1], z);
  const drop = ae.spring(t, Q.merebut, 1.2, 0.55);
  const ring = ae.ease(t, Q.merebut + 0.15, Q.merebut + 0.6);
  return (
    <Svg>
      <g transform={`translate(540 960) scale(${s}) translate(${-cx} ${-cy})`}>
        <MapDunia t={t} hi={['jawa']} hiQ={ae.ease(t, Q.y1619, Q.y1619 + 0.4)} />
        {[[104, -3.5], [111, -4.5], [109, -8.6]].map(([lo, la], i) => { const p = geoW(lo, la); return <Indiaman key={i} x={p[0]} y={p[1]} s={0.07} t={t} seed={i + 2} flip={i % 2 === 0} />; })}
        <text x={geoW(110.2, -7.4)[0]} y={geoW(110.2, -7.4)[1]} textAnchor="middle" fontFamily={SERIF} fontSize={40} letterSpacing={14} fill={J.parchInk}>JAWA</text>
        <text x={geoW(102, -2)[0]} y={geoW(102, -2)[1]} textAnchor="middle" fontFamily={SERIF} fontSize={34} letterSpacing={10} fill={J.parchInk} transform={`rotate(-38 ${geoW(102, -2)[0]} ${geoW(102, -2)[1]})`}>SUMATRA</text>
        {ring > 0 && <ellipse cx={JAYA[0]} cy={JAYA[1]} rx={46} ry={34} pathLength={1} strokeDasharray={`${ring} 1.1`} stroke={J.red} strokeWidth={6} fill="none" strokeLinecap="round" />}
        {t > Q.merebut && <g transform={`translate(${JAYA[0]} ${JAYA[1] - (1 - Math.min(1, drop)) * 160}) scale(${0.36})`} opacity={ae.out(t, Q.merebut, Q.merebut + 0.1)}>
          <Pole x={0} y0={0} y1={-200} w={9} />
          <Flag x={0} y={-196} w={170} h={106} t={t} colors={FLAG.voc} label="VOC" seed={5} />
        </g>}
        <Place p={JAYA} t={t} at={Q.jayakarta} name="Jayakarta" size={28} dx={-20} dy={34} anchor="end" k={1} />
      </g>
      <MapFrame />
    </Svg>
  );
};
const JavaTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <Kicker t={t} at={Q.tahun} text="TAHUN" y={130} />
    <SlamTitle t={t} at={Q.y1619} text="1619" y={200} size={300} step={0.06} color={J.amber} />
    <Kicker t={t} at={Q.merebut} text="MEREBUT JAYAKARTA" y={520} bg={J.red} />
  </>
);

// ================= 13 · Batavia builds up =================
const BAT = Array.from({length: 9}).map((_, i) => ({x: 330 + i * 110, w: 100 + rnd(i * 2.9) * 30, h: 250 + rnd(i * 4.1) * 120, seed: i + 41}));
const BataviaBuild: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.batavia, {x: 30, y: 30, s: 1.08}, {x: -20, y: -10, s: 1.0}, 0.2);
  const rise = (i: number) => Math.min(1.06, ae.spring(t, Q.membangun + i * 0.07, 1.3, 0.5));
  return (
    <Svg>
      <L cam={cam} d={0}><SkyBands edges={[300, 560, 760, 900]} /><Sun x={800} y={880} r={80} /></L>
      <L cam={cam} d={0.08}><Cloud x={260 + t * 6} y={520} w={380} seed={8} /></L>
      <L cam={cam} d={0.15}>
        <path d="M -200 1000 L 260 640 Q 300 610 340 640 L 760 1000 Z" fill={J.hillFar} stroke={J.ink} strokeWidth={4} />
        <path d="M 300 626 L 760 1000 L 560 1000 Z" fill={shade(J.hillFar, 0.15)} />
        <Ridge x0={500} x1={1400} y={1000} amp={120} seed={7} n={5} fill={J.hillFar2} rim={lite(J.hillFar2, 0.2)} />
      </L>
      <L cam={cam} d={0.45}>
        <rect x={-300} y={1110} width={1700} height={300} fill={J.ochre} />
        <g transform={`translate(0 ${(1 - rise(0)) * 0})`} opacity={1}>
          <g transform={`translate(-60 1130) scale(1 ${rise(0)}) translate(60 -1130)`}><Fort x={-60} y={1130} w={420} h={180} s={1} /></g>
        </g>
        {rise(1) > 0 && <g transform={`translate(130 920) scale(1 ${rise(1)}) translate(-130 -920)`}><Pole x={130} y0={920} y1={700} w={9} /></g>}
        {t > Q.membangun + 0.3 && <Flag x={130} y={710} w={150} h={96} t={t} colors={FLAG.voc} label="VOC" seed={3} />}
        {BAT.map((b, i) => <GableHouse key={i} x={b.x} y={1130} w={b.w} h={b.h} floors={3} seed={b.seed} rise={rise(i + 2)} s={0.9} side={0.12} />)}
        {rise(6) > 0 && <g transform={`translate(700 1130) scale(1 ${rise(6)}) translate(-700 -1130)`}><ChurchTower x={700} y={1130} h={700} w={110} s={0.9} /></g>}
        {[0, 1, 2].map((i) => { const r = rise(9 + i); return r > 0 ? <g key={i} transform={`translate(${200 + i * 380} 1140) scale(${r}) translate(${-200 - i * 380} -1140)`}><Palm x={200 + i * 380} y={1140} s={0.8} t={t} seed={i + 2} h={460} lean={i % 2 ? -30 : 30} /></g> : null; })}
      </L>
      <L cam={cam} d={0.75}>
        {/* canal */}
        <rect x={-300} y={1200} width={1700} height={40} fill={J.stone} stroke={J.ink} strokeWidth={4} />
        <Water x0={-300} x1={1400} y0={1240} y1={1560} t={t} seed={5} />
        <Sloop x={420} y={1360} s={0.7} t={t} seed={1} />
        <Sloop x={900} y={1460} s={0.55} t={t} seed={3} flip sail={false} />
        <rect x={-300} y={1560} width={1700} height={500} fill={J.stoneShade} />
        <rect x={-300} y={1556} width={1700} height={22} fill={J.stone} stroke={J.ink} strokeWidth={4} />
        <Person id="bk1" look={CAST.docker} t={t} x={160} y={1800} s={0.42} seed={2} pose={{look: [0.5, -0.4]}} flip />
        <Person id="bk2" look={CAST.merchant} t={t} x={860} y={1810} s={0.42} seed={4} pose={{look: [-0.5, -0.4], armF: 30, elbowF: -70}} />
      </L>
    </Svg>
  );
};
const BataviaTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SerifLine t={t} at={Q.membangun} text="lalu membangun" y={140} size={72} />
    <SlamTitle t={t} at={Q.batavia} text="BATAVIA" y={220} size={250} step={0.045} color={J.amber} />
  </>
);

// ================= 14 · two centuries of trade routes: Afrika → Jepang =================
const BAT_P = geoW(106.83, -6.1);
const ROUTES: Array<{pts: V2[]; at: number}> = [
  {pts: ([[106.8, -6.1], [104.5, -7.6], [90, -18], [60, -30], [35, -37], [18.4, -34.2]] as [number, number][]).map(([a, b]) => geoW(a, b)), at: 41.6},
  {pts: ([[106.8, -6.1], [104, -3], [101, 2.5], [95, 6], [82, 6.5], [79.9, 6.9]] as [number, number][]).map(([a, b]) => geoW(a, b)), at: 42.2},
  {pts: ([[106.8, -6.1], [107, 2], [111, 10], [116, 18], [120, 23.5], [126, 29], [129.87, 32.75]] as [number, number][]).map(([a, b]) => geoW(a, b)), at: 42.6},
  {pts: ([[106.8, -6.1], [116, -5.5], [124, -4.8], [128.2, -3.7], [129.9, -4.5]] as [number, number][]).map(([a, b]) => geoW(a, b)), at: 43.0},
  {pts: ([[79.9, 6.9], [76, 9.5], [73, 16], [72.8, 19]] as [number, number][]).map(([a, b]) => geoW(a, b)), at: 43.6},
];
const CAPE = geoW(18.4, -34.2), NAGA = geoW(129.87, 32.75);
const WorldRoutes: React.FC<{t: number}> = ({t}) => {
  const a = ae.ease(t, PAN_AFR[0], PAN_AFR[1]);
  const j = ae.ease(t, PAN_JPN[0], PAN_JPN[1]);
  const p0: V2 = [BAT_P[0] - 60, BAT_P[1] - 120], p1: V2 = [CAPE[0] + 120, CAPE[1] - 240], p2: V2 = [NAGA[0] - 80, NAGA[1] + 120];
  const cx = lerp(lerp(p0[0], p1[0], a), p2[0], j), cy = lerp(lerp(p0[1], p1[1], a), p2[1], j);
  const s = (lerp(0.6, 0.7, ae.ease(t, S.world.in, PAN_AFR[0])) - Math.sin(a * Math.PI) * 0.1 - Math.sin(j * Math.PI) * 0.12 + j * 0.06) * (1 + 0.07 * ae.ease(t, PAN_JPN[1] - 0.6, S.world.out + 0.5));
  return (
    <Svg>
      <g transform={`translate(540 960) scale(${s}) translate(${-cx} ${-cy})`}>
        <MapDunia t={t} />
        {ROUTES.map((r, i) => <Route key={i} pts={r.pts} q={ae.ease(t, r.at, r.at + 1.6)} w={9} />)}
        {ROUTES.slice(0, 3).map((r, i) => {
          const q = ((t - r.at - 1.2) * 0.18 + i * 0.3) % 1;
          if (t < r.at + 1.2) return null;
          const p = alongPts(r.pts, q);
          return <Indiaman key={i} x={p.p[0]} y={p.p[1] + 6} s={0.11} t={t} seed={i + 3} flip={Math.cos((p.ang * Math.PI) / 180) > 0} />;
        })}
        <Place p={BAT_P} t={t} at={41.5} name="Batavia" size={48} dx={-28} dy={44} anchor="end" />
        <Place p={geoW(79.9, 6.9)} t={t} at={43.7} name="Ceylon" size={40} dx={26} dy={14} />
        <Place p={CAPE} t={t} at={Q.afrika} name="Tanjung Harapan" size={46} dx={26} dy={16} />
        <Place p={NAGA} t={t} at={Q.jepang} name="Nagasaki" size={46} dx={-28} dy={-18} anchor="end" />
        <text x={geoW(22, 3)[0]} y={geoW(22, 3)[1]} textAnchor="middle" fontFamily={SERIF} fontSize={110} letterSpacing={30} fill={J.parchInk}
          opacity={ae.out(t, Q.afrika, Q.afrika + 0.4)}>AFRIKA</text>
        <text x={geoW(138.5, 37.5)[0]} y={geoW(138.5, 37.5)[1]} textAnchor="middle" fontFamily={SERIF} fontSize={70} letterSpacing={16} fill={J.parchInk}
          transform={`rotate(-34 ${geoW(138.5, 37.5)[0]} ${geoW(138.5, 37.5)[1]})`} opacity={ae.out(t, Q.jepang, Q.jepang + 0.4)}>JEPANG</text>
        <text x={geoW(79, 21)[0]} y={geoW(79, 21)[1]} textAnchor="middle" fontFamily={SERIF} fontSize={60} letterSpacing={14} fill={J.parchInk}>INDIA</text>
        <text x={geoW(70, -12)[0]} y={geoW(70, -12)[1]} textAnchor="middle" fontFamily={SERIF} fontSize={54} letterSpacing={12} fill="#3f6460">Samudra Hindia</text>
      </g>
      <MapFrame />
    </Svg>
  );
};
const WorldTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SerifLine t={t} at={Q.selama} text="selama hampir" y={140} size={72} out={PAN_AFR[0] - 0.1} />
    <SlamTitle t={t} at={Q.dua} ats={[...'2 ABAD'].map((_, i) => (i < 2 ? Q.dua + i * 0.05 : Q.abad + (i - 2) * 0.05))} text="2 ABAD" y={220} size={250} color={J.amber} out={PAN_AFR[0] - 0.1} />
    <Kicker t={t} at={Q.jalur} text="JALUR DAGANG" y={500} out={PAN_AFR[0] - 0.1} />
    <Kicker t={t} at={Q.dari2} text="DARI AFRIKA" y={150} bg={J.teal} out={PAN_JPN[0]} />
    <Kicker t={t} at={Q.sampai0} text="SAMPAI JEPANG" y={150} bg={J.red} />
  </>
);

// ================= 15 · dusk: the council room cracks =================
const Runtuh: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.runtuh, {x: 0, y: 160, s: 1.0}, {x: 0, y: 260, s: 1.22}, 0.3);
  const crack = ae.out(t, Q.runtuh, Q.runtuh + 0.5);
  const jolt = bump(t, Q.runtuh, 6, 9, 3);
  const dust = (i: number) => {
    const at = Q.runtuh + 0.05 + i * 0.07;
    if (t < at) return null;
    const q = clamp01((t - at) / 1.6);
    return <rect key={i} x={240 + i * 90 + Math.sin(q * 9 + i) * 10} y={-20 + q * q * 1300} width={10} height={10} fill={J.stoneShade} transform={`rotate(${q * 200 + i * 40} ${245 + i * 90} ${-15 + q * q * 1300})`} />;
  };
  return (
    <Svg>
      <g transform={`translate(0 ${jolt})`}>
        <CouncilRoom t={t} cam={cam} mood="senja" crack={crack} swing={jolt * 1.2}
          onTable={<>
            {[[260, 1236, -8], [420, 1240, 14], [690, 1232, -20], [880, 1238, 6]].map(([x, y, r], i) => <rect key={i} x={x - 60} y={y - 12} width={120} height={16} fill={J.parchment} stroke={J.ink} strokeWidth={3} transform={`rotate(${r * 0.3} ${x} ${y})`} />)}
            <Candle x={150} y={1244} t={t} h={60} s={0.9} />
            <g transform="rotate(80 960 1236)"><Candle x={960} y={1236} t={t} h={110} s={0.9} /></g>
            <CoinStack x={780} y={1236} n={2} r={22} />
          </>}
          lit={<g transform={layer(cam, 0.78)}><Candle x={150} y={1244} t={t} h={60} s={0.9} layer="lit" halo={70} haloC="#e2b48a" /></g>} />
        {[0, 1, 2, 3, 4, 5, 6].map(dust)}
      </g>
    </Svg>
  );
};
const RuntuhTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SerifLine t={t} at={Q.lalu1} text="Lalu..." y={130} size={78} />
    <SlamTitle t={t} at={Q.runtuh} text="RUNTUH" y={210} size={270} step={0.05} color={J.cream} />
    <SerifLine t={t} at={Q.dari3} text="dari dalam." y={480} size={92} color={J.amber} />
  </>
);

// ================= 16 · night smuggling =================
const SMUG = [{x: 420, sd: 2, look: 'clerk' as const, s: 0.44}, {x: 250, sd: 5, look: 'clerk2' as const, s: 0.42}];
const Smuggle: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.smuggle, {x: -20, y: 0, s: 1.06}, {x: 40, y: -20, s: 1.12}, 0.2);
  const back = ae.back(t, Q.diam - 0.05, Q.diam + 0.45);
  return (
    <Svg>
      <HarbourNL t={t} cam={cam} mood="malam" crane={false} lights={0.4}
        mid={<Indiaman x={250} y={1360} s={0.85} t={t} seed={7} sails="furled" />}
        quay={<>
          {/* gangplank */}
          <path d="M 330 1300 L 520 1470 L 540 1450 L 350 1286 Z" fill={J.woodLite} stroke={J.ink} strokeWidth={4} />
          {SMUG.map((m, i) => {
            const x = m.x + (t - S.smuggle.in) * 70 + i * 0;
            const lk = {...CAST[m.look], carry: (i ? 'peti' : 'karung') as KongloLook['carry'], carryColor: i ? '#7a4a2a' : '#c9a46a'};
            const lb = i === 0 ? back : back * 0.6;
            return <Person key={i} id={`sm${i}`} look={lk} t={t} x={x} y={1700 - i * 40} s={m.s} seed={m.sd} flip
              pose={{walk: (t - S.smuggle.in) * 0.7 + i * 0.4, lean: 5, look: [lerp(0.6, -0.8, lb), 0], turn: lerp(0.3, -0.6, lb), head: lerp(4, -6, lb), brow: 'naik'}} />;
          }).reverse()}
          {/* alley between houses */}
          <GableHouse x={900} y={1470} s={1.1} w={200} h={520} floors={4} seed={51} side={0} />
          <rect x={1010} y={940} width={80} height={530} fill="#2a2629" />
          <Lantern x={800} y={1120} t={t} s={1.2} />
        </>}
        lit={<g transform={layer(cam, 0.9)}><Lantern x={800} y={1120} t={t} s={1.2} layer="lit" /><GableHouse x={900} y={1470} s={1.1} w={200} h={520} floors={4} seed={51} side={0} layer="lit" lit={0.5} /></g>} />
    </Svg>
  );
};
const SmuggleTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <Kicker t={t} at={Q.dagang2} text="DAGANG SENDIRI" y={140} bg={J.red} />
    <SerifLine t={t} at={Q.diam} text="diam-diam..." y={250} size={86} color={J.amber} />
  </>
);

// ================= 17 · the official's chest =================
const Official: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.official, {x: 10, y: -40, s: 1.12}, {x: -10, y: -80, s: 1.2}, 0.2);
  const per = 0.62;
  const ph = ((t - S.official.in) / per) % 1;
  const cyc = Math.floor((t - S.official.in) / per);
  const scoop = Math.sin(Math.min(1, ph / 0.5) * Math.PI * 0.5);
  const back2 = ph > 0.5 ? 1 - ae.ease(ph, 0.5, 1) : 1;
  const hand: V2 = [lerp(380, 700, ph < 0.5 ? scoop : back2), lerp(1236, 1150, Math.sin(Math.min(1, ph / 0.5) * Math.PI)) ];
  const X = 520, Y = 1700, Sc = 0.82;
  return (
    <Svg>
      <Office t={t} cam={cam} mood="malam" winX={620}
        mid={<Person id="ofc" look={CAST.official} t={t} x={X} y={Y} s={Sc} seed={2} pose={{handF: toRig(X, Y, Sc, CAST.official, hand), look: [lerp(0.8, -0.4, scoop), 0.4], head: 3, mouth: 'senyum', brow: 'marah'}} />}
        desk={<>
          <rect x={-200} y={1236} width={1480} height={28} fill={J.woodLite} stroke={J.ink} strokeWidth={4} />
          <rect x={-200} y={1264} width={1480} height={800} fill={J.wood} stroke={J.ink} strokeWidth={4} />
          {[0, 1, 2].map((i) => <rect key={i} x={-100 + i * 420} y={1320} width={340} height={200} fill={J.woodShade} stroke={J.ink} strokeWidth={4} />)}
          <CoinStack x={330} y={1232} n={8} r={34} /><CoinStack x={260} y={1240} n={5} r={34} /><Coin x={390} y={1246} r={34} />
          <Chest x={780} y={1240} s={0.85} open={1} full={0.5 + Math.min(1, cyc * 0.1)} />
          <Candle x={130} y={1240} t={t} h={130} />
          <Ledger x={540} y={1246} w={200} h={40} lines={false} />
          {ph > 0.3 && ph < 0.62 && <CoinFace x={lerp(400, 780, (ph - 0.3) / 0.32)} y={1150 - Math.sin(((ph - 0.3) / 0.32) * Math.PI) * 120} r={26} spin={t * 18} />}
        </>}
        lit={<g transform={layer(cam, 0.8)}><Candle x={130} y={1240} t={t} h={130} layer="lit" halo={84} haloC="#9c8466" /></g>} />
    </Svg>
  );
};

// ================= 18 · war cost: the cannon fires gold =================
const PYR = (() => { const o: V2[] = []; [5, 4, 3, 2, 1].forEach((n, r) => { for (let i = 0; i < n; i++) o.push([-n * 32 + 32 + i * 64, -r * 52]); }); return o; })();
const WarCost: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.war, {x: 20, y: 0, s: 1.0}, {x: -20, y: -20, s: 1.08}, 0.2);
  const shots = [S.war.full + 0.12, Q.mahal + 0.05];
  const recoil = shots.reduce((a, s) => a + (t > s ? Math.exp(-(t - s) * 5) * 60 * Math.min(1, (t - s) * 20) : 0), 0);
  const gone = shots.filter((s) => t > s - 0.25).length * 3;
  return (
    <Svg>
      <L cam={cam} d={0}><SkyBands edges={[300, 560, 780, 930]} colors={MOOD.senja.sky} /><Sun x={300} y={980} r={100} /></L>
      <L cam={cam} d={0.15}><Water x0={-400} x1={1500} y0={1000} y1={1300} t={t} sunX={300} /><Indiaman x={180} y={1060} s={0.24} t={t} seed={9} /></L>
      <L cam={cam} d={0.7}>
        <rect x={-300} y={1300} width={1700} height={800} fill="#e8d6b4" stroke={J.ink} strokeWidth={4} />
        {Array.from({length: 12}).map((_, i) => <rect key={i} x={-280 + i * 150} y={1220} width={90} height={84} fill="#e8d6b4" stroke={J.ink} strokeWidth={4} />)}
        <rect x={-300} y={1300} width={1700} height={20} fill={shade('#e8d6b4', 0.25)} />
        <rect x={-300} y={1500} width={1700} height={600} fill={J.stoneShade} />
        <Cannon x={480} y={1500} s={1.5} recoil={recoil * 0.6} />
        <g transform="translate(860 1500)">{PYR.map((p, i) => i >= PYR.length - gone ? null : <CoinFace key={i} x={p[0]} y={p[1] - 30} r={30} lw={3.5} />)}</g>
        <Person id="sol2" look={{...CAST.soldier, prop: 'none'}} t={t} x={1000} y={1760} s={0.58} seed={4} pose={{look: [-0.8, 0], brow: 'naik', mouth: t > shots[0] ? 'buka' : 'diam', armF: 30, elbowF: -90}} />
        {shots.map((s0, i) => <g key={i}>
          <Flash x={250} y={1500 - 96 * 1.5} t={t} at={s0} s={1.2} />
          <Puff x={200} y={1350} t={t} at={s0} s={1.3} dx={-200} dy={-120} seed={i * 4 + 2} />
          {[0, 1, 2].map((k) => {
            const q = clamp01((t - s0) / 0.8);
            if (t < s0 || q >= 1) return null;
            return <CoinFace key={k} x={240 - q * (700 + k * 120)} y={1350 - Math.sin(q * Math.PI) * (300 + k * 60) + q * 200} r={28} spin={t * 20 + k} />;
          })}
        </g>)}
      </L>
    </Svg>
  );
};
const WarTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <Kicker t={t} at={Q.perangnya} text="PERANGNYA" y={140} bg={J.teal} />
    <SlamTitle t={t} at={Q.mahal} text="MAHAL" y={230} size={260} step={0.05} color={J.amber} />
  </>
);

// ================= 19 · the debt tower =================
const PAGES_N = 16;
const Debt: React.FC<{t: number}> = ({t}) => {
  const land = (i: number) => S.debt.in + 0.1 + i * 0.1;
  const landed = Array.from({length: PAGES_N}).filter((_, i) => t > land(i) + 0.28).length;
  const tilt = ae.ease(t, S.debt.in + 0.3, S.debt.out);
  const cam: Cam = {x: -40, y: lerp(-40, 280, tilt), s: lerp(1.15, 1.0, tilt)};
  const pageY = (i: number) => 1236 - i * 36;
  const sway = wiggle(t, 0.4, 1.4, 3) * tilt;
  return (
    <Svg>
      <Office t={t} cam={cam} mood="malam" winX={60}
        desk={<>
          <rect x={-200} y={1236} width={1480} height={28} fill={J.woodLite} stroke={J.ink} strokeWidth={4} />
          <rect x={-200} y={1264} width={1480} height={800} fill={J.wood} stroke={J.ink} strokeWidth={4} />
          <Candle x={180} y={1240} t={t} h={130} />
          <g transform={`rotate(${sway} 640 1236)`}>
            {Array.from({length: PAGES_N}).map((_, i) => {
              const at = land(i);
              if (t < at) return null;
              const q = ae.in(t, at, at + 0.28);
              const yy = lerp(-400, pageY(i), q) - (q >= 1 ? Math.abs(bump(t, at + 0.28, 8, 18, 9)) : 0);
              const r = (1 - q) * (i % 2 ? 18 : -14) + (rnd(i) - 0.5) * 4;
              const dx = (rnd(i * 3.1) - 0.5) * 30;
              return <g key={i} transform={`translate(${640 + dx} ${yy}) rotate(${r})`}>
                <rect x={-190} y={-34} width={380} height={34} fill={J.parchShade} stroke={J.ink} strokeWidth={4} />
                <rect x={-190} y={-34} width={380} height={12} fill={J.parchment} />
                <rect x={-60} y={-30} width={120} height={22} fill="none" stroke={J.red} strokeWidth={3} />
                <text x={0} y={-12} textAnchor="middle" fontFamily={TEXTF} fontWeight={800} fontSize={20} letterSpacing={3} fill={J.red}>UTANG</text>
              </g>;
            })}
          </g>
          <text x={900} y={1210} textAnchor="middle" fontFamily={TEXTF} fontWeight={800} fontSize={1} fill="none">{landed}</text>
        </>}
        lit={<g transform={layer(cam, 0.8)}><Candle x={180} y={1240} t={t} h={130} layer="lit" halo={84} haloC="#9c8466" /></g>} />
    </Svg>
  );
};
const DebtTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SlamTitle t={t} at={Q.utangnya} text="UTANG" y={180} size={240} step={0.05} color={J.red} />
    <SerifLine t={t} at={Q.menumpuk} text="menumpuk" y={430} size={96} />
  </>
);

// ================= 20 · Vergaan Onder Corruptie — the ship sinks =================
const VS = {x: 560, y: 1390, s: 0.78};
const VocSlam: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.slam, {x: 0, y: 0, s: 1.0}, {x: 0, y: -40, s: 1.12}, 0.2);
  const sink = ae.ease(t, Q.vergaan + 1.0, S.slam.out + 0.4);
  const whisper = ae.back(t, Q.orang1 + 0.1, Q.orang1 + 0.6) * (1 - ae.ease(t, Q.voc3, Q.voc3 + 0.4));
  const waterY = 1420;
  const bubbles = Array.from({length: 12}).map((_, i) => {
    const at = Q.tenggelam - 0.3 + i * 0.16;
    if (t < at) return null;
    const q = clamp01((t - at) / 1.2);
    return <circle key={i} cx={VS.x - 200 + rnd(i * 2.3) * 400} cy={waterY + 40 - q * 60} r={6 + q * 10} fill="none" stroke="#d6dcf0" strokeWidth={4} opacity={1 - q} />;
  });
  const shipNode = (
    <>
      <clipPath id="sinkclip"><rect x={-2000} y={-2000} width={5000} height={2000 + waterY + 6} /></clipPath>
      <g clipPath="url(#sinkclip)">
        <g transform={`translate(0 ${sink * 520}) rotate(${sink * 16} ${VS.x} ${VS.y})`}>
          <Indiaman x={VS.x} y={VS.y} s={VS.s} t={t} seed={3} sails="furled" />
        </g>
      </g>
      {sink > 0.001 && <rect x={VS.x - 340} y={waterY - 4} width={680} height={10} rx={5} fill="#d6dcf0" opacity={Math.min(1, sink * 4)} />}
      {bubbles}
    </>
  );
  return (
    <Svg>
      <HarbourNL t={t} cam={cam} mood="malam" crane={false} lights={0.35} moon={false}
        far={<Indiaman x={1000} y={1150} s={0.3} t={t} seed={5} sails="furled" />}
        mid={shipNode}
        quay={<>
          <Person id="w1" look={CAST.holderA} t={t} x={850} y={1760} s={0.48} seed={2} flip pose={{lean: whisper * 6, head: whisper * 8, look: [0.7, 0.2], mouth: whisper > 0.3 ? 'buka' : 'diam',
            handF: whisper > 0.05 ? toRig(850, 1760, 0.48, CAST.holderA, [lerp(870, 900, whisper), lerp(1400, 1350, whisper)], true) : undefined}} />
          <Person id="w2" look={CAST.holderD} t={t} x={1010} y={1770} s={0.48} seed={6} pose={{lean: -whisper * 3, head: -whisper * 5, look: [0.6, 0], brow: whisper > 0.4 ? 'naik' : 'datar', mouth: whisper > 0.6 ? 'senyum' : 'diam'}} />
        </>} />
    </Svg>
  );
};
const SlamTitles: React.FC<{t: number}> = ({t}) => {
  const lines = [{w: 'VERGAAN', at: Q.vergaan, y: 200}, {w: 'ONDER', at: Q.vergaan + 0.52, y: 380}, {w: 'CORRUPTIE', at: Q.vergaan + 1.0, y: 560}];
  return (
    <>
      <SerifLine t={t} at={Q.memplesetkan} text="VOC diplesetkan jadi" y={110} size={56} out={Q.vergaan - 0.2} />
      {lines.map((l, k) => {
        const ats = [...l.w].map((_, i) => (i === 0 ? Q.voc3 + k * 0.1 : l.at + (i - 1) * 0.035));
        const cols = [...l.w].map((_, i) => (i === 0 ? J.amber : J.cream));
        return <SlamTitle key={l.w} t={t} at={ats[0]} ats={ats} colors={cols} text={l.w} y={l.y} size={176} />;
      })}
      <SerifLine t={t} at={Q.tenggelam} text="tenggelam karena korupsi" y={770} size={70} color={J.amber} dur={0.8} />
    </>
  );
};

// ================= 21 · 31 Desember 1799: DIBUBARKAN =================
const CharterShot: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.charter, {x: 0, y: 0, s: 1.02}, {x: 0, y: -40, s: 1.1}, 0.2);
  const hit = Q.dibubarkan + 0.2;
  const press = ae.ease(t, Q.dibubarkan - 0.45, hit) * (1 - ae.ease(t, hit + 0.18, hit + 1.0));
  const mark = t > hit ? ae.out(t, hit, hit + 0.2) : 0;
  const tear = ae.back(t, Q.dibubarkan + 1.0, Q.dibubarkan + 1.6);
  const jolt = bump(t, hit, 8, 14, 7);
  const swap = ae.ease(t, Q.dibubarkan + 0.8, Q.dibubarkan + 0.95);
  return (
    <Svg>
      <L cam={cam} d={0.5}>
        <rect x={-400} y={-400} width={1900} height={2600} fill={J.woodShade} />
        {Array.from({length: 18}).map((_, i) => <rect key={i} x={-400} y={-300 + i * 140} width={1900} height={6} fill={mixc(J.woodShade, J.ink, 0.25)} />)}
        <Candle x={110} y={1700} t={t} h={160} />
        <Quill x={960} y={1690} rot={-40} s={1.1} />
        <CoinStack x={980} y={800} n={4} r={40} />
      </L>
      <L cam={cam} d={0.8}>
        <g transform={`translate(0 ${jolt})`}>
          <Charter x={540} y={1170} s={0.98} tear={tear} />
          <g opacity={1 - swap}>
            <InkStamp x={540} y={1210} text="DIBUBARKAN" press={press} mark={mark} />
          </g>
          {swap > 0.001 && ([-1, 1] as const).map((side) => (
            <g key={side} opacity={swap} transform={`translate(${side * tear * 120} ${tear * 40}) rotate(${side * tear * 7} 540 1170)`}>
              <g transform="translate(540 1210) rotate(-8)">
                <clipPath id={`stH${side}`}><rect x={side < 0 ? -1000 : 0} y={-300} width={1000} height={600} /></clipPath>
                <g clipPath={`url(#stH${side})`}><InkStamp x={0} y={0} rot={0} text="DIBUBARKAN" press={0} mark={1} /></g>
              </g>
            </g>
          ))}
        </g>
      </L>
    </Svg>
  );
};
const CharterTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SlamTitle t={t} at={Q.n31} ats={[...'31 DESEMBER'].map((_, i) => (i < 3 ? Q.n31 + i * 0.05 : Q.desember + (i - 3) * 0.04))} text="31 DESEMBER" y={130} size={170} />
    <SlamTitle t={t} at={Q.y1799} text="1799" y={290} size={280} step={0.06} color={J.amber} />
    <Kicker t={t} at={Q.resmi} text="VOC RESMI" y={600} bg={J.red} out={Q.dibubarkan + 1.4} />
  </>
);

// ================= 22 · company flag down, state flag up =================
const FortFlags: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.fort, {x: 0, y: 20, s: 1.0}, {x: -20, y: -20, s: 1.1}, 0.2);
  const down = ae.ease(t, Q.diambil - 0.1, Q.diambil + 0.7);
  const up = ae.ease(t, Q.negara1 - 0.3, Q.negara1 + 0.5);
  const give = ae.ease(t, Q.diambil, Q.diambil + 0.6);
  const book: V2 = [lerp(430, 640, give), lerp(1300, 1290, give) - Math.sin(give * Math.PI) * 40];
  const top = 540, bot = 1060;
  const XL = 300, XR = 780, Y = 1760, Sc = 0.6;
  return (
    <Svg>
      <L cam={cam} d={0}><SkyBands edges={[300, 560, 780, 930]} colors={MOOD.senja.sky} /><Sun x={820} y={980} r={96} /></L>
      <L cam={cam} d={0.08}><Cloud x={300 + t * 6} y={420} w={400} seed={3} c="#f3cfaa" cs="#dca988" /><Birds t={t} list={[[720, 600, 0.6], [780, 640, 0.5]]} seed={6} /></L>
      <L cam={cam} d={0.4}>
        <Water x0={-400} x1={1500} y0={1000} y1={1300} t={t} sunX={820} />
        <Fort x={-80} y={1240} w={1300} h={260} s={1} />
        <Pole x={540} y0={1000} y1={top - 30} w={12} />
        {down < 0.999 && <Flag x={540} y={lerp(top, bot, down)} w={220} h={138} t={t} colors={FLAG.voc} label="VOC" seed={2} amp={1 - down * 0.6} />}
        {up > 0.001 && <Flag x={540} y={lerp(bot, top, up)} w={220} h={138} t={t} colors={FLAG.negara} seed={6} />}
      </L>
      <L cam={cam} d={0.8}>
        <rect x={-300} y={1500} width={1700} height={700} fill={J.ochre} />
        <rect x={-300} y={1500} width={1700} height={14} fill={J.ochreShade} />
        <Person id="fk" look={CAST.clerk} t={t} x={XL} y={Y} s={Sc} seed={2} flip pose={{handF: give < 0.6 ? toRig(XL, Y, Sc, CAST.clerk, [book[0] - 40, book[1] + 20], true) : undefined, look: [0.6, 0.2], head: 4, brow: 'sedih'}} />
        <Person id="fs" look={CAST.state} t={t} x={XR} y={Y} s={Sc} seed={5} pose={{handF: give > 0.4 ? toRig(XR, Y, Sc, CAST.state, [book[0] + 40, book[1] + 20]) : undefined, look: [-0.5, 0.2], brow: 'datar'}} />
        <g transform={`translate(${book[0]} ${book[1]})`}>
          <rect x={-70} y={-50} width={140} height={100} rx={6} fill="#7c3a26" stroke={J.ink} strokeWidth={4} />
          <rect x={30} y={-50} width={40} height={100} fill={shade('#7c3a26')} />
          <rect x={-52} y={-22} width={86} height={34} fill={J.parchment} stroke={J.ink} strokeWidth={3} />
          <text x={-9} y={4} textAnchor="middle" fontFamily={TEXTF} fontWeight={800} fontSize={24} letterSpacing={2} fill={J.red}>UTANG</text>
          <rect x={-60} y={-86} width={120} height={30} rx={15} fill={J.parchment} stroke={J.ink} strokeWidth={4} transform="rotate(-8)" />
        </g>
      </L>
    </Svg>
  );
};
const FortTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <Kicker t={t} at={Q.utang} text="UTANG + WILAYAH" y={130} bg={J.teal} />
    <SerifLine t={t} at={Q.diambil} text="diambil alih" y={230} size={80} />
    <SlamTitle t={t} at={Q.negara1} ats={[...'NEGARA BELANDA'].map((_, i) => (i < 7 ? Q.negara1 + i * 0.04 : Q.belanda1 + (i - 7) * 0.04))} text="NEGARA BELANDA" y={330} size={150} />
  </>
);

// ================= 23 · golden callback =================
const Strong: React.FC<{t: number}> = ({t}) => {
  const cam = kb(t, S.strong, {x: -40, y: 0, s: 1.0}, {x: 30, y: -20, s: 1.08}, 0.3);
  return (
    <Svg>
      <HarbourNL t={t} cam={cam} sunX={540}
        far={<><Indiaman x={200} y={1080} s={0.28} t={t} seed={5} /><Indiaman x={880} y={1110} s={0.32} t={t} seed={7} flip /></>}
        mid={<Indiaman x={760 - (t - S.strong.in) * 40} y={1340} s={1.05} t={t} seed={1} />}
        quay={<><Person id="sg1" look={CAST.holderB} t={t} x={300} y={1720} s={0.38} seed={3} flip pose={{look: [0.6, -0.4]}} />
          <Person id="sg2" look={CAST.holderC} t={t} x={430} y={1740} s={0.38} seed={5} flip pose={{look: [0.6, -0.4], head: -3}} /></>} />
    </Svg>
  );
};
const StrongTitles: React.FC<{t: number}> = ({t}) => (
  <>
    <SlamTitle t={t} at={Q.perusahaan2} text="PERUSAHAAN" y={170} size={170} step={0.03} />
    <SlamTitle t={t} at={Q.terkuat} text="TERKUAT" y={340} size={230} step={0.05} color={J.amber} />
    <SerifLine t={t} at={Q.di3} text="di zamannya," y={590} size={80} />
  </>
);

// ================= 24 · the lone clerk; end card =================
const EndClerk: React.FC<{t: number}> = ({t}) => {
  const k = ae.ease(t, S.end.in - 0.2, KONGLO_DURATION);
  const cam: Cam = {x: lerp(-60, 0, k), y: lerp(-120, 40, k), s: lerp(1.32, 1.0, k)};
  const X = 600, Y = 1760, Sc = 0.78;
  const w = t * 1.3;
  const pen: V2 = [460 + Math.sin(w * 2.2) * 26 + ((t * 18) % 60), 1196 + Math.cos(w * 3) * 4];
  return (
    <Svg>
      <Office t={t} cam={cam} mood="malam" winX={640}
        mid={<Person id="clk" look={CAST.clerk} t={t} x={X} y={Y} s={Sc} seed={3} pose={{handF: toRig(X, Y, Sc, CAST.clerk, pen), look: [-0.4, 0.8], head: 7, lean: 3, brow: 'sedih'}} />}
        desk={<>
          {/* standing desk (lessenaar) */}
          <path d="M 230 1230 L 760 1180 L 760 1214 L 230 1262 Z" fill={J.woodLite} stroke={J.ink} strokeWidth={4} />
          <path d="M 250 1262 L 740 1214 L 720 1760 L 270 1760 Z" fill={J.wood} stroke={J.ink} strokeWidth={4} />
          <path d="M 520 1236 L 740 1214 L 720 1760 L 540 1760 Z" fill={J.woodShade} />
          <path d="M 330 1222 L 640 1194 L 640 1184 L 330 1212 Z" fill={J.parchment} stroke={J.ink} strokeWidth={3} />
          <Quill x={pen[0]} y={pen[1]} rot={-14} s={0.7} />
          <Candle x={200} y={1250} t={t} h={140} />
          <rect x={-200} y={1760} width={1480} height={400} fill={J.woodShade} />
          {[0, 1, 2].map((i) => <rect key={i} x={820 + i * 30} y={1760 - (i + 1) * 40} width={160 - i * 20} height={40} fill={['#7c3a26', '#4f6070', '#6b4a32'][i]} stroke={J.ink} strokeWidth={4} />)}
        </>}
        lit={<g transform={layer(cam, 0.8)}><Candle x={200} y={1250} t={t} h={140} layer="lit" halo={92} haloC="#9c8466" /></g>} />
    </Svg>
  );
};
const EndTitles: React.FC<{t: number}> = ({t}) => {
  const card = END_VO + 0.05;
  return (
    <>
      <SlamTitle t={t} at={Q.kalah} text="KALAH SAMA" y={160} size={180} step={0.035} />
      <SlamTitle t={t} at={Q.pegawainya1} ats={[...'PEGAWAINYA SENDIRI'].map((_, i) => (i < 11 ? Q.pegawainya1 + i * 0.035 : Q.sendiri1 + (i - 11) * 0.04))}
        colors={[...'PEGAWAINYA SENDIRI'].map((_, i) => (i < 11 ? J.cream : J.amber))} text="PEGAWAINYA SENDIRI" y={340} size={124} />
      <Kicker t={t} at={card} text="VOC · 1602–1799" y={540} bg={J.red} />
      <SerifLine t={t} at={card + 0.25} text="Vereenigde Oostindische Compagnie" y={640} size={50} dur={0.7} />
    </>
  );
};

// ================= composition =================
type Entry = {s: Shot; scene: React.FC<{t: number}>; titles?: React.FC<{t: number}>};
const SHOTS: Entry[] = [
  {s: S.harbour, scene: HarbourOpen, titles: HarbourTitles}, {s: S.coins, scene: CoinTable, titles: CoinTitles}, {s: S.council, scene: Council, titles: CouncilTitles},
  {s: S.table, scene: TableMap, titles: TableTitles}, {s: S.ledger, scene: Register, titles: RegisterTitles}, {s: S.queue, scene: Queue, titles: QueueTitles},
  {s: S.spice, scene: Spices, titles: SpiceTitles}, {s: S.voyage, scene: Voyage, titles: VoyageTitles}, {s: S.deck, scene: Deck, titles: DeckTitles},
  {s: S.camp, scene: Camp, titles: CampTitles}, {s: S.battle, scene: Battle, titles: BattleTitles}, {s: S.java, scene: JavaMap, titles: JavaTitles},
  {s: S.batavia, scene: BataviaBuild, titles: BataviaTitles}, {s: S.world, scene: WorldRoutes, titles: WorldTitles}, {s: S.runtuh, scene: Runtuh, titles: RuntuhTitles},
  {s: S.smuggle, scene: Smuggle, titles: SmuggleTitles}, {s: S.official, scene: Official, titles: ({t}) => <Kicker t={t} at={Q.korup} text="PEJABATNYA KORUP" y={140} bg={J.red} />},
  {s: S.war, scene: WarCost, titles: WarTitles}, {s: S.debt, scene: Debt, titles: DebtTitles}, {s: S.slam, scene: VocSlam, titles: SlamTitles},
  {s: S.charter, scene: CharterShot, titles: CharterTitles}, {s: S.fort, scene: FortFlags, titles: FortTitles}, {s: S.strong, scene: Strong, titles: StrongTitles},
  {s: S.end, scene: EndClerk, titles: EndTitles},
];
const Frame: React.FC<{t: number}> = ({t}) => (
  <>
    {SHOTS.map((e, i) => {
      if (t < e.s.in || t >= e.s.out) return null;
      const o = e.s.in < 0 ? 1 : ae.ease(t, e.s.in, e.s.full);
      const nx = SHOTS[i + 1]?.s.in ?? 999;
      const to = 1 - ae.ease(t, nx - 0.16, nx + 0.12); // outgoing titles clear before the next shot's titles land
      const Sc = e.scene, Ti = e.titles;
      return <AbsoluteFill key={i} style={{opacity: o}}><Sc t={t} />{Ti && to > 0.001 && <AbsoluteFill style={{opacity: to}}><Ti t={t} /></AbsoluteFill>}</AbsoluteFill>;
    })}
  </>
);

export const VocBangkrutEpisode: React.FC = () => {
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  return (
    <AbsoluteFill style={{background: J.sky[2], overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/konglo.mp3" words={C.words} music="audio/music/konglo.wav" bed={0.55} duck={0.14} sfx={KONGLO_SFX} />}
      <MotionBlur t={t} active={within(t, BLUR)} render={(tt) => <Frame t={tt} />} />
      <Caption t={t} pages={PAGES} y={1584} size={80} />
    </AbsoluteFill>
  );
};

// ================= SFX (audio/sfx/konglo/<name>.wav) =================
const s = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/konglo/${name}.wav`, vol});
export const KONGLO_SFX: Sfx[] = [
  s(0.0, 'wave', 0.3), s(Q.perusahaan0, 'drum', 0.4), s(Q.negara0, 'drum', 0.45),
  s(S.coins.in, 'whoosh', 0.25), s(Q.bangkrut + 0.1, 'coins', 0.55), s(Q.korupsi0, 'drum', 0.4), s(Q.korupsi0 + 0.42, 'coins', 0.35),
  s(Q.n20, 'drum', 0.35), s(Q.y1602, 'boom', 0.4), s(PUSH_TABLE[0], 'whoosh', 0.35), s(Q.beberapa, 'scroll', 0.3), s(Q.disatukan, 'riser', 0.3), s(Q.satu0, 'drum', 0.5),
  s(Q.modalnya, 'quill', 0.35), s(Q.n64, 'coins', 0.45), s(Q.sahamnya, 'stamp', 0.35),
  s(Q.rempah, 'drum', 0.35), s(Q.pala, 'scroll', 0.25), 
  s(VOY[0], 'whoosh', 0.35), s(Q.berlipat, 'coins', 0.5),
  s(S.deck.in, 'wave', 0.3), s(Q.bukan, 'drum', 0.45), s(Q.tentara, 'drum', 0.35), s(PAN_CAMP[0], 'whoosh', 0.35), s(Q.perjanjian + 0.05, 'quill', 0.35), s(Q.perjanjian + 0.75, 'stamp', 0.45),
  s(Q.berperang, 'cannon', 0.55), s(Q.berperang + 0.25, 'cannon', 0.4), 
  s(Q.y1619, 'drum', 0.4), s(Q.merebut, 'stamp', 0.4), s(Q.membangun, 'riser', 0.3), s(Q.batavia, 'drum', 0.4),
  s(Q.dua, 'drum', 0.35), s(PAN_AFR[0], 'whoosh', 0.35), s(PAN_JPN[0], 'whoosh', 0.35),
  s(Q.lalu1, 'riser', 0.3), s(Q.runtuh, 'crack', 0.55), 
  s(S.smuggle.in, 'creak', 0.3), s(Q.korup, 'coins', 0.45), s(S.war.full + 0.12, 'cannon', 0.45), s(Q.mahal + 0.05, 'cannon', 0.5),
  s(Q.utangnya, 'scroll', 0.35), 
  s(Q.voc3, 'drum', 0.5), s(Q.vergaan + 1.0, 'drum', 0.4), s(Q.tenggelam, 'sink', 0.5),
  s(Q.n31, 'drum', 0.35), s(Q.y1799, 'boom', 0.4), s(Q.dibubarkan + 0.2, 'stamp', 0.55), s(Q.dibubarkan + 1.0, 'crack', 0.45),
  s(Q.diambil, 'scroll', 0.3), s(Q.negara1, 'drum', 0.4), s(Q.perusahaan2, 'wave', 0.3), s(Q.terkuat, 'drum', 0.4), s(Q.kalah, 'riser', 0.25), s(END_VO + 0.05, 'dong', 0.5),
];
