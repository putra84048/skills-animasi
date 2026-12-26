// REFERENCE DEMO (Kreatorlab Motion Graphics v1.19) — read for structure only: scenes, gliding cameras, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts (here a small
// W(index, word) guard pins every cue to the exact word index), and `EpisodeAudio` ≈ Main.tsx audio (musicFile +
// auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues (SFX made by `npm run style-sfx -- tajuk`).
// The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// This episode is PORTRAIT only (cameras land on 540/960 via cam(c); screen titles sit at portrait x/y). For landscape
// use camOn(c, useFrame()) and toScreen(c, p, fr.cx, fr.cy), re-place the screen-space titles with fr.pick(), widen the
// camera framings (sets are wide worlds: the shelf, the old shop, the catalog spread) and put title + visual side by
// side — see STYLES.md TAJUK → Landscape and styles/tajuk/demo.tsx.
// Facts: "efek digit kiri" (left-digit effect); Anderson & Simester (2003), a women's-clothing mail-order catalog: the
// same dress at $44 / $49 / $54 → $49 sold best; 9-endings read as "murah/promo"; the cashier-drawer story is UNCERTAIN
// (shown with a KONON label and said as "belum pasti").
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import wordsFile from './words.json';
import {makeCues} from '../../lib/cues';
import {pagesFor, StyleFonts, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {ae, lerp, MotionBlur, stagger, wiggle, within} from '../../styles/motion';
import {
  CapPage, clamp01, Engraved, handAt, HEAD, Highlight, Marker, mixPose, NewsColumn, OLD, Paper, REST, S, slide, TajukCaption, TajukLook, TajukPose,
  TAJUK_CAST, Stroke, TEXT, tornRect, TypeOn,
} from '../../styles/tajuk/kit';
import {Lift} from '../../styles/tajuk/props';
import {
  Banknote, Bar, Burst, Cam, cam, camGlide, Catalog, ChartHead, Chip, Coin, Dress, drift, GlyphRow, glyphCenter, HangTag, Heart, Hook, mixC, OldShopBack,
  PriceTag, PROFILE, PushIn, QuoteLine, REG, ReachHand, RedX, Register, SHELF, ShelfSet, shelfLayout, SheetUp, SHOP, ShopCounter, SlabWipe, TajukProfile,
  Stamp, stampK, Svg, Tape, toScreen, WhipPan,
} from '../../styles/tajuk/sets';

// TAJUK full episode — "Kenapa Harga Selalu Rp9.999?" (left-digit effect, 68.60 s VO), editorial video-essay explainer.
// Minimarket shelf wall → push into the 9.999 label, the 10.000 label flips in beside it → red slab: giant "1", the shopper
// holds up one coin → sheet: engraved profile head, the digits fly into the eye, the first 9 lands big in the brain,
// "Efek digit kiri" → whip: 9.999 read left→right, the 9 grows and gets taped down → chart "harga asli vs yang kerasa" →
// a 2003 journal clipping, stamp, two engraved researchers, a catalog → the same dress three times at $44/$49/$54 →
// sales chart, $49 shoots up → red "Kenapa?" → promo "9" stamps on six labels → old shop: cashier, register, drawer,
// a sneaky hand gets a red ✕ ("konon / belum pasti") → modern tag collage → back on the shelf, push into the shopper's head →
// profile with a hook and a heart in the brain → end card.

type P2 = [number, number];
type RawWord = {word: string; start: number; end: number};
const WORDS = (wordsFile as RawWord[]).map((w, i) => ({...w, i}));
const C = makeCues({method: 'elevenlabs vo27 (spelling fixed)', duration: 68.60, words: WORDS});
export const TAJUK_DURATION = C.duration + 1.2;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
const W = (i: number, w: string) => {
  const x = WORDS[i];
  if (!x || norm(x.word) !== w) throw new Error(`tajuk word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};

// ---------- casting: change a character here only ----------
const CAST = {
  shopper: TAJUK_CAST.pembeli, // "kamu": the minimarket shopper (also the profile head)
  researcherA: TAJUK_CAST.peneliti,
  researcherB: TAJUK_CAST.penelitiB,
  cashier: TAJUK_CAST.kasir,
  dress: '#2F8C74', // the catalog dress tint
};

const Q = {
  label: W(2, 'label'), minimarket: W(5, 'minimarket'), n9999: W(6, '9999'), kenapa0: W(7, 'kenapa'), n10000: W(9, '10000'), aja: W(10, 'aja'),
  bedanya: W(11, 'bedanya'), cuma0: W(12, 'cuma'), satu: W(13, '1'), rupiah: W(14, 'rupiah'), tapi0: W(15, 'tapi'), otak0: W(16, 'otak'), kita0: W(17, 'kita'),
  bacanya: W(18, 'bacanya'), lain0: W(19, 'lain'), peneliti0: W(20, 'peneliti'), nyebutnya: W(21, 'nyebutnya'), efek: W(22, 'efek'), digit: W(23, 'digit'),
  kiri0: W(24, 'kiri'), kita1: W(25, 'kita'), angka0: W(27, 'angka'), dari0: W(28, 'dari'), kiri1: W(29, 'kiri'), angka1: W(31, 'angka'), paling0: W(32, 'paling'),
  kiri2: W(33, 'kiri'), paling1: W(36, 'paling'), nempel: W(37, 'nempel'), n9000: W(38, '9000-an'), kerasa: W(39, 'kerasa'), jauh: W(40, 'jauh'),
  murah0: W(42, 'murah'), n10000b: W(44, '10000'), dan0: W(45, 'dan'), bukan: W(47, 'bukan'), teori: W(49, 'teori'), tahun: W(50, 'tahun'), n2003: W(51, '2003'),
  dua: W(52, 'dua'), peneliti1: W(53, 'peneliti'), amerika: W(55, 'amerika'), katalog: W(58, 'katalog'), baju0: W(59, 'baju'), perempuan: W(60, 'perempuan'),
  baju1: W(61, 'baju'), sama: W(63, 'sama'), tiga: W(66, 'tiga'), n44: W(68, '44'), n49: W(69, '49'), n54: W(71, '54'), dolar: W(72, 'dolar'),
  yang5: W(73, 'yang'), laku0: W(75, 'laku'), n49b: W(76, '49'), mahal: W(78, 'mahal'), lebih3: W(80, 'lebih'), laku1: W(81, 'laku'), kenapa1: W(82, 'kenapa'),
  sembilan0: W(84, 'sembilan'), belakang: W(86, 'belakang'), kode: W(89, 'kode'), otak1: W(91, 'otak'), ini1: W(93, 'ini'), murah1: W(95, 'murah'),
  ada: W(96, 'ada'), cerita: W(98, 'cerita'), belum: W(100, 'belum'), pasti: W(101, 'pasti'), katanya: W(103, 'katanya'), ganjil: W(105, 'ganjil'),
  dipakai: W(106, 'dipakai'), kasir: W(108, 'kasir'), buka: W(110, 'buka'), laci: W(111, 'laci'), ngasih: W(113, 'ngasih'), kembalian: W(114, 'kembalian'),
  jadi1: W(115, 'jadi'), susah: W(116, 'susah'), nilep: W(117, 'nilep'), uang: W(118, 'uang'), apa: W(119, 'apa'), triknya: W(122, 'triknya'), masih: W(123, 'masih'),
  sampai: W(125, 'sampai'), jadi2: W(127, 'jadi'), kamu: W(130, 'kamu'), lihat: W(131, 'lihat'), angka3: W(132, 'angka'), sembilan1: W(133, 'sembilan'),
  ingat: W(134, 'ingat'), lagi: W(136, 'lagi'), dirayu: W(137, 'dirayu'), otakmu: W(139, 'otakmu'),
};
const PAGES: CapPage[] = pagesFor(C.words, 4, 22);
const END = TAJUK_DURATION;

// ---------- scene clock: transition windows (s) ----------
const T = {
  rp1: [Q.bedanya - 0.26, Q.bedanya + 0.4] as P2, // red slab sweeps → giant 1
  head: [Q.tapi0 - 0.36, Q.tapi0 + 0.32] as P2, // sheet slides up → profile head
  digits: [Q.kita1 - 0.46, Q.kita1 + 0.3] as P2, // gliding pan along the paper → 9.999 row
  chart: [Q.n9000 - 0.6, Q.n9000 + 0.12] as P2, // sheet slides up → perceived chart
  journal: [Q.dan0 - 0.34, Q.dan0 + 0.38] as P2, // sheet slides up → 2003 journal
  spread: [Q.baju1 - 0.44, Q.baju1 + 0.28] as P2, // page pushes in → catalog spread
  sales: [Q.yang5 - 0.62, Q.yang5 + 0.2] as P2, // gliding pan → sales chart
  kenapa: [Q.kenapa1 - 0.4, Q.kenapa1 + 0.3] as P2, // red field pushes in
  codes: [Q.kode - 0.48, Q.kode + 0.22] as P2, // sheet slides up → code tags
  shop: [Q.ada - 0.42, Q.ada + 0.24] as P2, // teal slab sweeps → old shop
  collage: [Q.apa - 0.4, Q.apa + 0.38] as P2, // gliding pan → tag collage
  shelf2: [Q.jadi2 - 0.42, Q.jadi2 + 0.3] as P2, // sheet slides up → shelf + shopper
  dive: [Q.ingat - 0.72, Q.ingat + 0.12] as P2, // push-through into the shopper's head
};
const ZOOM9: P2 = [Q.n9999 - 0.2, Q.n9999 + 0.72];
const BAR49: P2 = [Q.n49b - 0.02, Q.n49b + 0.3];
const DRAWER_Z: P2 = [Q.jadi1 - 0.3, Q.jadi1 + 0.55];
const BLUR: P2[] = [T.rp1, T.head, T.digits, T.chart, T.journal, T.spread, T.sales, T.kenapa, T.codes, T.shop, T.collage, T.shelf2, [T.dive[0], T.dive[1] + 0.3], ZOOM9, BAR49, DRAWER_Z];
const k = (t: number, w: P2) => ae.ease(t, w[0], w[1]);

// ---------- helpers ----------
const BUILD_SW = {slim: 108, average: 120, stout: 134};
/** 2-link IK for the engraving rig: arm angles that put the hand centre on target T (elbow hangs low). */
const reach = (L: TajukLook, x: number, y: number, s: number, side: 1 | -1, T0: P2): P2 => {
  const scl = s * L.height;
  const P0: P2 = [x + side * (BUILD_SW[L.build] - 20) * scl, y - 732 * scl];
  const l1 = 214 * scl, l2 = 220 * scl;
  const dx = T0[0] - P0[0], dy = T0[1] - P0[1];
  const d = Math.max(1, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5));
  const th = Math.atan2(dy, dx);
  const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const th1 = th + side * al;
  const E: P2 = [P0[0] + l1 * Math.cos(th1), P0[1] + l1 * Math.sin(th1)];
  const th2 = Math.atan2(T0[1] - E[1], T0[0] - E[0]);
  const rig = (a: number) => (Math.atan2(side * Math.cos(a), Math.sin(a)) * 180) / Math.PI;
  const r1 = rig(th1), r2 = rig(th2);
  let de = r2 - r1;
  while (de > 180) de -= 360;
  while (de < -180) de += 360;
  return [r1, de];
};
const mixArm = (a: P2, b: P2, q: number): P2 => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
const PRICE_WORDS = ('Harga yang berakhiran sembilan sering terlihat lebih murah karena pembeli membaca angka dari kiri. Toko memasang label baru setiap ' +
  'pekan dan pembeli membandingkan harga di rak sebelum memilih. Angka di depan terasa paling penting sedangkan angka di belakang sering terlewat. ' +
  'Percobaan dengan katalog membandingkan beberapa harga untuk barang yang sama lalu menghitung mana yang paling banyak dipesan.').split(' ');
const BgNews: React.FC<{seed?: number; color?: string}> = ({seed = 1, color = '#DAD5C9'}) => (
  <g>{[0, 1, 2, 3, 4].map((i) => <NewsColumn key={i} x={-180 + i * 300} y={-260} w={270} lines={62} size={28} lh={1.36} color={color} seed={seed + i * 7} words={PRICE_WORDS} />)}</g>
);
const Ground: React.FC<{y: number; color?: string}> = ({y, color = S.paperDeep}) => (
  <g>
    <path d={`M -1200 ${y - 4} L 2300 ${y - 10} L 2300 ${y + 1400} L -1200 ${y + 1400} Z`} fill={color} />
    <rect x={-1200} y={y - 6} width={3500} height={4} fill={S.ink} opacity={0.75} />
  </g>
);
const Shadow: React.FC<{x: number; y: number; rx?: number}> = ({x, y, rx = 110}) => <ellipse cx={x} cy={y + 2} rx={rx} ry={14} fill={S.ink} opacity={0.12} />;
/** A big slide-up headline word clipped to its own line (block-wipe type). */
const RiseWord: React.FC<{t: number; at: number; x: number; y: number; size: number; text: string; color?: string}> = ({t, at, x, y, size, text, color = S.white}) => {
  const q = ae.out(t, at - 0.06, at + 0.38);
  const id = `rw${Math.round(y)}${text.length}`;
  return (
    <g clipPath={`url(#${id})`}>
      <defs><clipPath id={id}><rect x={0} y={y - size} width={1080} height={size * 1.36} /></clipPath></defs>
      <text x={x} y={y + (1 - q) * size * 1.1} style={{fontFamily: HEAD, fontWeight: 900, fontSize: size}} fill={color}>{text}</text>
    </g>
  );
};

/** A torn paper strip that slides down behind screen titles (keeps type readable over busy sets). */
const TitleScrap: React.FC<{t: number; at: number; out: number; y: number; h: number; w?: number; seed?: number}> = ({t, at, out, y, h, w = 1000, seed = 1}) => {
  const d = React.useMemo(() => tornRect(40, y, w, h, seed, 9), [y, h, w, seed]);
  const q = ae.out(t, at, at + 0.45) * (1 - ae.in(t, out, out + 0.3));
  if (q <= 0.003) return null;
  return (
    <g transform={`translate(0 ${(1 - q) * -(y + h + 40)}) rotate(-0.8 540 ${y + h / 2})`}>
      <Lift d={d} />
      <path d={d} fill={S.news} />
    </g>
  );
};

// =====================================================================================================================
// A · the shelf wall: perhatiin label harga → push into 9.999 → the 10.000 label flips in beside it
const H = shelfLayout.hero, N = shelfLayout.next;
const shelfCam = (t: number): Cam => drift(camGlide(t, [[0, {cx: 560, cy: 1000, s: 0.92}], [Q.minimarket + 0.3, {cx: 550, cy: 1050, s: 1.1}], [ZOOM9[0], {cx: 546, cy: 1062, s: 1.24}],
  [ZOOM9[1], {cx: H.x, cy: H.y + 6, s: 4.3}], [Q.kenapa0 - 0.1, {cx: H.x + 4, cy: H.y + 4, s: 4.55}], [Q.kenapa0 + 0.85, {cx: (H.x + N.x) / 2, cy: H.y - 10, s: 2.0}],
  [T.rp1[1], {cx: (H.x + N.x) / 2 + 12, cy: H.y - 18, s: 2.16}]]), t, 1, 2);
const SceneShelf: React.FC<{t: number}> = ({t}) => {
  const c = shelfCam(t);
  const nineAt = [3.08, 3.48, 3.88, 4.28];
  const q = (t0: number) => ae.out(t, t0, t0 + 0.34);
  const qm = ae.spring(t, Q.aja, 1.3) * (1 - ae.in(t, T.rp1[0], T.rp1[0] + 0.1));
  return (
    <AbsoluteFill>
      <Paper color="#E4E0D2" grain={0.05} />
      <Svg>
        <g transform={cam(c)}>
          <ShelfSet t={t} labelFx={(l) => {
            if (l.idx === N.idx) return {fold: ae.back(t, Q.n10000 - 0.04, Q.n10000 + 0.38)};
            const dist = Math.abs(l.x - H.x) / 1500 + Math.abs(l.board - 1) * 0.08;
            const fold = ae.back(t, Q.label + dist * 0.7, Q.label + dist * 0.7 + 0.34);
            if (l.idx === H.idx) return {fold, marks: [0, 2, 3, 4].map((i, j) => ({i, q: q(nineAt[j])}))};
            return {fold};
          }} />
        </g>
        {qm > 0.01 ? (
          <g transform={`translate(540 ${700 + wiggle(t, 0.4, 5, 3)}) scale(${qm})`}>
            <circle r={66} fill={S.ink} />
            <text y={34} textAnchor="middle" style={{fontFamily: HEAD, fontWeight: 900, fontSize: 104}} fill={S.white}>?</text>
          </g>
        ) : null}
        <g opacity={ae.out(t, Q.n10000 + 0.2, Q.n10000 + 0.5) * (1 - ae.in(t, T.rp1[0], T.rp1[0] + 0.1))}>
          <rect x={64} y={1290} width={300} height={62} fill={S.yellow} />
          <text x={82} y={1334} style={{fontFamily: TEXT, fontWeight: 700, fontSize: 36, letterSpacing: 1}} fill={S.ink}>KENAPA NGGAK?</text>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// B · "Bedanya cuma 1 rupiah": the shopper in front of a giant red 1, holding one coin up
const GB = 1440, SB_X = 300, SB_S = 0.8;
const shopperB = {...CAST.shopper, prop: 'basket' as const};
const poseB = (t: number): TajukPose => {
  const shrug = ae.back(t, Q.cuma0 - 0.04, Q.cuma0 + 0.36) * (1 - ae.ease(t, Q.satu - 0.06, Q.satu + 0.3));
  const up = ae.back(t, Q.satu - 0.04, Q.satu + 0.42);
  const look = ae.out(t, Q.satu + 0.1, Q.satu + 0.6);
  const p = mixPose(REST, {armL: [24, 80], tilt: 6, browUp: 1, mouth: 0.2}, shrug);
  return {...p, armL: mixArm(p.armL, [128, 22], up), tilt: lerp(p.tilt, -7, look), look: lerp(0, -0.5, look), browUp: lerp(p.browUp, 0.8, up), mouth: lerp(p.mouth, 0.35, up)};
};
const SceneRp1: React.FC<{t: number}> = ({t}) => {
  const c = drift(camGlide(t, [[T.rp1[0], {cx: SB_X + 30, cy: 930, s: 1.52}], [Q.satu - 0.05, {cx: SB_X + 50, cy: 918, s: 1.44}], [Q.satu + 0.9, {cx: 540, cy: 940, s: 0.98}],
    [T.head[1], {cx: 534, cy: 930, s: 1.02}]]), t, 1, 4);
  const rise = ae.out(t, Q.satu - 0.12, Q.satu + 0.5);
  const sl = slide(t, T.rp1[0] - 0.05, 0.7, -260);
  const pose = {...poseB(t), lean: sl.lean};
  const hand = handAt(shopperB, SB_X + sl.off, GB, SB_S, pose, -1, t, 5);
  const coin = ae.back(t, Q.satu, Q.satu + 0.35);
  return (
    <AbsoluteFill>
      <Paper />
      <Svg>
        <g transform={cam(c)}>
          <g transform={`translate(0 ${(1 - rise) * 160})`}>
            <text x={700} y={GB + 40} textAnchor="middle" style={{fontFamily: HEAD, fontWeight: 900, fontSize: 1380, fontVariantNumeric: 'lining-nums'}} fill={S.red}>1</text>
          </g>
          <Ground y={GB} />
          <Shadow x={SB_X + sl.off} y={GB} />
          <Engraved id="shB" look={shopperB} t={t} x={SB_X + sl.off} y={GB} s={SB_S} screen={1} seed={5} pose={pose} />
          {coin > 0.01 ? <g transform={`translate(${hand[0]} ${hand[1] - 34}) scale(${coin})`}><Coin x={0} y={0} r={34} flip={Math.cos(t * 3)} /></g> : null}
        </g>
        <g opacity={ae.out(t, Q.bedanya - 0.02, Q.bedanya + 0.2)}>
          <TypeOn text="Bedanya cuma" q={(t - Q.bedanya) / 0.4} x={64} y={250} size={92} />
        </g>
        <Highlight x={56} y={318} w={560} h={70} q={ae.out(t, Q.rupiah, Q.rupiah + 0.4)} />
        <g opacity={ae.out(t, Q.satu - 0.04, Q.satu + 0.16)}>
          <TypeOn text="1 rupiah" q={(t - Q.satu + 0.02) / 0.5} x={64} y={378} size={136} />
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// C · "Tapi otak kita bacanya lain": profile head, the digits fly into the eye, the first 9 lands big in the brain
const PH = {x: 330, y: 930, s: 1.15};
const DIG = {text: '9.999', x: 800, y: 660, size: 140};
const headCam = (t: number): Cam => drift(camGlide(t, [[T.head[0], {cx: 540, cy: 960, s: 1}], [Q.bacanya, {cx: 548, cy: 950, s: 1.02}], [Q.peneliti0, {cx: 600, cy: 930, s: 1.08}],
  [Q.nyebutnya + 0.4, {cx: 545, cy: 995, s: 0.98}], [T.digits[1], {cx: 532, cy: 1008, s: 1.01}]]), t, 1, 6);
const flyStart = (i: number) => Q.bacanya + i * 0.13;
const FLY = 0.46;
const BrainDigits: React.FC<{t: number; t0?: number; big?: number}> = ({t, t0 = 0, big = 1}) => {
  const items = [{i: 0, x: -10, y: 70, size: 250}, {i: 2, x: 104, y: -38, size: 64}, {i: 3, x: 140, y: 36, size: 58}, {i: 4, x: 96, y: 96, size: 52}];
  const throb = 1 + 0.08 * Math.sin(Math.max(0, t - Q.digit) * 8) * Math.exp(-Math.max(0, t - Q.digit) * 2.5) * (t > Q.digit ? 1 : 0);
  return (
    <g>
      {items.map((it) => {
        const land = flyStart(it.i) + FLY + 0.08 + t0;
        const kk = ae.back(t, land, land + 0.32);
        if (kk <= 0.004) return null;
        const first = it.i === 0;
        const sc = kk * (first ? throb * big : 1);
        return (
          <g key={it.i} transform={`translate(${it.x} ${it.y}) scale(${sc.toFixed(4)})`} opacity={first ? 1 : lerp(1, 0.45, ae.ease(t, land + 0.3, land + 1))}>
            <text x={0} y={0} textAnchor="middle" style={{fontFamily: HEAD, fontWeight: 900, fontSize: it.size, fontVariantNumeric: 'lining-nums'}} fill={first ? S.red : S.grey}>9</text>
          </g>
        );
      })}
    </g>
  );
};
const SceneHead: React.FC<{t: number}> = ({t}) => {
  const c = headCam(t);
  const eye = toScreen(c, [PH.x + PROFILE.eye[0] * PH.s, PH.y + PROFILE.eye[1] * PH.s]);
  const brain = ae.out(t, Q.otak0 - 0.04, Q.otak0 + 0.5);
  const numIn = (i: number) => ae.back(t, Q.kita0 + i * 0.06, Q.kita0 + i * 0.06 + 0.4);
  return (
    <AbsoluteFill>
      <Paper color={S.sage} grain={0.05} />
      <Svg>
        <g transform={cam(c)}>
          <circle cx={PH.x + 40} cy={PH.y - 40} r={430} fill={S.yellow} />
          <TajukProfile id="ph1" look={CAST.shopper} t={t} x={PH.x} y={PH.y} s={PH.s} screen={1.1} brain={brain} inBrain={<BrainDigits t={t} />} />
        </g>
        {/* the price, read glyph by glyph into the eye */}
        {glyphRowFlight(t, eye, numIn)}
        <g opacity={ae.out(t, Q.peneliti0 - 0.04, Q.peneliti0 + 0.3)}>
          <text x={540} y={150} textAnchor="middle" style={{fontFamily: TEXT, fontWeight: 600, fontSize: 30, letterSpacing: 4}} fill={S.teal}>KATA PENELITI</text>
        </g>
        <QuoteLine t={t} at={Q.efek - 0.02} text="“Efek digit kiri”" y={262} size={104} hl={[372, 540]} hlAt={Q.digit} dur={0.6} />
        <Stroke d="M 820 312 L 700 312" q={ae.out(t, Q.kiri0, Q.kiri0 + 0.35)} w={9} />
        <Stroke d="M 728 290 L 700 312 L 728 334" q={ae.out(t, Q.kiri0 + 0.25, Q.kiri0 + 0.45)} w={9} />
      </Svg>
    </AbsoluteFill>
  );
};
function glyphRowFlight(t: number, eye: P2, numIn: (i: number) => number) {
  const {text, x, y, size} = DIG;
  return (
    <GlyphRow text={text} x={x} y={y} size={size} fx={(i) => {
      if (i === 1) return {op: numIn(1) * (1 - ae.ease(t, flyStart(1), flyStart(1) + 0.3)), dy: (1 - numIn(1)) * 40};
      const st = flyStart(i);
      const f = ae.in(t, st, st + FLY);
      const [gx, gy] = glyphCenter(text, i, x, y, size);
      const tx = eye[0] - gx, ty = eye[1] - gy;
      const arc = -Math.sin(f * Math.PI) * 90;
      return {dx: tx * f, dy: ty * f + arc + (1 - numIn(i)) * 40, s: lerp(1, 0.16, f), op: numIn(i) * (1 - ae.ease(t, st + FLY - 0.08, st + FLY))};
    }} />
  );
}

// =====================================================================================================================
// D · read from the left: 9.999 big, the first digit grows heavy, gets taped down
const DR = {text: '9.999', x: 530, y: 1080, size: 300};
const SceneDigits: React.FC<{t: number}> = ({t}) => {
  const focus = ae.ease(t, Q.angka1, Q.angka1 + 0.9);
  const c = drift(camGlide(t, [[T.digits[0], {cx: 545, cy: 966, s: 0.99}], [Q.angka1, {cx: 532, cy: 956, s: 1.02}], [Q.angka1 + 0.9, {cx: 505, cy: 942, s: 1.05}],
    [T.chart[1], {cx: 494, cy: 936, s: 1.075}]]), t, 1, 8);
  const grow = ae.back(t, Q.angka1 - 0.02, Q.angka1 + 0.5);
  const fade = ae.out(t, Q.paling0, Q.paling0 + 0.6);
  const g0 = glyphCenter(DR.text, 0, DR.x, DR.y, DR.size);
  const arrow = ae.out(t, Q.dari0 - 0.02, Q.kiri1 + 0.3);
  return (
    <AbsoluteFill>
      <Paper />
      <Svg>
        <g transform={cam(c)}>
          <g opacity={0.55}><BgNews seed={5} color="#E2DDD1" /></g>
          <rect x={40} y={700} width={1000} height={560} fill={S.paper} />
          <text x={DR.x - 412} y={770} opacity={ae.out(t, T.digits[0] + 0.25, T.digits[0] + 0.55)} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 84}} fill={S.ink}>Rp</text>
          <GlyphRow text={DR.text} x={DR.x} y={DR.y} size={DR.size} fx={(i) => {
            const inq = ae.back(t, T.digits[0] + 0.28 + stagger(i, 0.07), T.digits[0] + 0.28 + stagger(i, 0.07) + 0.42);
            if (i === 0) return {s: 1 + 0.3 * grow, dy: (1 - inq) * -90 - 10 * grow, op: clamp01(inq * 3), color: mixC(S.ink, S.red, grow)};
            return {dy: (1 - inq) * -90 + 14 * fade, op: clamp01(inq * 3) * lerp(1, 0.22, fade), s: lerp(1, 0.86, fade)};
          }} />
          <Stroke d={`M ${DR.x - 400} 1150 L ${DR.x + 390} 1150`} q={arrow} w={10} />
          <Stroke d={`M ${DR.x + 356} 1124 L ${DR.x + 392} 1150 L ${DR.x + 356} 1176`} q={ae.out(t, Q.kiri1 + 0.18, Q.kiri1 + 0.4)} w={10} />
          <Marker cx={g0[0] - 2} cy={g0[1] - 10} rx={150} ry={200} q={ae.out(t, Q.kiri2 - 0.04, Q.kiri2 + 0.5)} seed={14} w={9} />
          <Tape x={g0[0] - 120} y={g0[1] - 190} w={210} rot={-34} k={stampK(t, Q.nempel)} seed={3} />
          <Tape x={g0[0] + 118} y={g0[1] + 176} w={210} rot={-28} k={stampK(t, Q.nempel + 0.14)} seed={8} />
        </g>
        <QuoteLine t={t} at={Q.dari0 - 0.02} text="Dibaca dari kiri" y={330} size={92} hl={[548, 430]} hlAt={Q.kiri1} />
        <g opacity={ae.out(t, Q.paling1 - 0.02, Q.paling1 + 0.3)} transform={`translate(${(1 - ae.out(t, Q.paling1 - 0.02, Q.paling1 + 0.4)) * -50} 0)`}>
          <rect x={64} y={1352} width={420} height={70} fill={S.ink} />
          <text x={86} y={1400} style={{fontFamily: TEXT, fontWeight: 700, fontSize: 40, letterSpacing: 1.5}} fill={S.white}>PALING NEMPEL</text>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// E · chart: harga asli vs yang kerasa (illustration, not data)
const BASE_E = 1270;
const SceneChartE: React.FC<{t: number}> = ({t}) => {
  const c = drift(camGlide(t, [[T.chart[0], {cx: 536, cy: 966, s: 0.99}], [Q.jauh, {cx: 552, cy: 950, s: 1.015}], [Q.jauh + 0.9, {cx: 590, cy: 930, s: 1.05}],
    [T.journal[1], {cx: 602, cy: 924, s: 1.07}]]), t, 0.8, 9);
  const g1 = (i: number) => ae.out(t, Q.n9000 + stagger(i, 0.1), Q.n9000 + stagger(i, 0.1) + 0.55);
  const g2 = (i: number) => ae.out(t, Q.kerasa + stagger(i, 0.1), Q.kerasa + stagger(i, 0.1) + 0.5);
  const drop = ae.back(t, Q.jauh, Q.jauh + 0.55);
  const H0 = 640;
  const h9 = H0 * g2(0) * lerp(1, 0.66, drop);
  const br = ae.out(t, Q.murah0 - 0.06, Q.murah0 + 0.4);
  const top9 = BASE_E - H0 * 0.66, top10 = BASE_E - H0;
  return (
    <AbsoluteFill>
      <Paper color={S.sage} grain={0.05} />
      <Svg>
        <g transform={cam(c)}>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={110} y={BASE_E - 160 * (i + 1)} width={860} height={3} fill={S.sageLine} />)}
          <Bar x={230} base={BASE_E} w={130} h={H0 * 0.99995 * g1(0)} color={S.red} label="9.999" labelSize={36} />
          <Bar x={400} base={BASE_E} w={130} h={H0 * g1(1)} color="#3A3833" label="10.000" labelSize={36} />
          <Bar x={680} base={BASE_E} w={130} h={h9} color={S.red} label="9.000-an" labelSize={36} box={ae.out(t, Q.jauh + 0.1, Q.jauh + 0.4)} />
          <Bar x={850} base={BASE_E} w={130} h={H0 * g2(1)} color="#3A3833" label="10.000" labelSize={36} box={ae.out(t, Q.n10000b - 0.04, Q.n10000b + 0.3)} />
          <rect x={100} y={BASE_E - 2} width={880} height={5} fill={S.ink} />
          {[[315, 'HARGA ASLI', g1(0)], [765, 'YANG KERASA', g2(0)]].map(([x, l, q]) => (
            <g key={l as string} opacity={q as number}>
              <rect x={(x as number) - 180} y={BASE_E + 74} width={360} height={4} fill={S.teal} />
              <text x={x as number} y={BASE_E + 118} textAnchor="middle" style={{fontFamily: TEXT, fontWeight: 700, fontSize: 28, letterSpacing: 3}} fill={S.teal}>{l as string}</text>
            </g>
          ))}
          {/* equal-height note on the real prices */}
          <g opacity={ae.out(t, Q.n9000 + 0.5, Q.n9000 + 0.8)}>
            <rect x={175} y={BASE_E - H0 - 96} width={280} height={60} fill={S.ink} />
            <text x={315} y={BASE_E - H0 - 54} textAnchor="middle" style={{fontFamily: TEXT, fontWeight: 700, fontSize: 32, letterSpacing: 1}} fill={S.white}>SELISIH Rp1</text>
          </g>
          {/* the gap bracket */}
          <g opacity={br}>
            <path d={`M 765 ${top10} L 785 ${top10} M 765 ${top9} L 785 ${top9}`} stroke={S.red} strokeWidth={6} strokeLinecap="round" />
          </g>
          <Stroke d={`M 775 ${top10} L 775 ${top9}`} q={br} w={6} />
          <g opacity={br} transform={`translate(${(1 - br) * 30} 0)`}>
            <rect x={566} y={top10 - 150} width={410} height={60} fill={S.red} />
            <text x={586} y={top10 - 108} style={{fontFamily: TEXT, fontWeight: 700, fontSize: 32, letterSpacing: 1}} fill={S.white}>JAUH LEBIH MURAH</text>
          </g>
          <text x={110} y={BASE_E + 200} style={{fontFamily: TEXT, fontWeight: 500, fontSize: 24}} fill={S.grey} opacity={ae.out(t, Q.n9000 + 0.8, Q.n9000 + 1.2)}>Ilustrasi efek digit kiri, bukan data penjualan</text>
        </g>
        <ChartHead t={t} at={Q.n9000} title="Harga asli vs kerasa" sub="BAGAIMANA OTAK MEMBACA HARGA" y={260} />
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// F · 2003: the journal clipping, two researchers, a catalog
const GF = 1600;
const JX = 90, JY = 230, JW = 900, JH = 780;
const jCam = (t: number): Cam => drift(camGlide(t, [[T.journal[0], {cx: 540, cy: 700, s: 1.12}], [Q.n2003 - 0.2, {cx: 540, cy: 650, s: 1.17}], [Q.n2003 + 0.5, {cx: 560, cy: 610, s: 1.22}],
  [Q.dua - 0.1, {cx: 562, cy: 622, s: 1.23}], [Q.dua + 0.75, {cx: 540, cy: 1060, s: 0.92}], [T.spread[1], {cx: 536, cy: 1096, s: 0.955}]]), t, 1, 11);
const SceneJournal: React.FC<{t: number}> = ({t}) => {
  const c = jCam(t);
  const d = React.useMemo(() => tornRect(JX, JY, JW, JH, 23, 10), []);
  const slA = slide(t, Q.dua - 0.02, 0.75, -620);
  const slB = slide(t, Q.peneliti1 - 0.02, 0.75, 620);
  const cat = ae.back(t, Q.katalog - 0.04, Q.katalog + 0.5);
  const look = ae.out(t, Q.katalog + 0.05, Q.katalog + 0.5);
  const point = ae.back(t, Q.baju0, Q.baju0 + 0.45);
  const xA = 230 + slA.off, xB = 850 + slB.off;
  const poseA: TajukPose = {lean: slA.lean, look: lerp(0.25, 0.6, look), tilt: lerp(-2, 5, look), armR: mixArm([8, -6], [64, 30], point), armL: [10, -8], browUp: 0.4 * look};
  const poseB: TajukPose = {lean: slB.lean, look: lerp(-0.25, -0.6, look), tilt: lerp(2, -5, look), armR: [12, -10], armL: [10, -6], mouth: 0.2 * look};
  return (
    <AbsoluteFill>
      <Paper color="#ECE8DE" />
      <Svg>
        <g transform={cam({...c, cx: c.cx + (540 - c.cx) * 0.5, cy: c.cy + (960 - c.cy) * 0.4, s: 1 + (c.s - 1) * 0.5})}><BgNews seed={9} /></g>
        <g transform={cam(c)}>
          <g transform={`rotate(-1.2 540 620)`}>
            <Lift d={d} />
            <path d={d} fill={S.news} />
            <text x={540} y={JY + 62} textAnchor="middle" style={{fontFamily: OLD, fontSize: 26, letterSpacing: 5}} fill={S.newsInk}>JURNAL RISET PEMASARAN</text>
            <rect x={JX + 30} y={JY + 80} width={JW - 60} height={3} fill={S.newsInk} />
            <text x={JX + 34} y={JY + 124} style={{fontFamily: OLD, fontSize: 30}} fill={S.newsInk}>Edisi tahun 2003</text>
            <text x={JX + JW - 34} y={JY + 124} textAnchor="end" style={{fontFamily: OLD, fontSize: 30}} fill={S.newsInk}>Amerika Serikat</text>
            <rect x={JX + 30} y={JY + 142} width={JW - 60} height={2.5} fill={S.newsInk} />
            <text x={540} y={JY + 236} textAnchor="middle" style={{fontFamily: OLD, fontSize: 76}} fill={S.newsInk}>Harga berakhiran 9</text>
            <text x={540} y={JY + 320} textAnchor="middle" style={{fontFamily: OLD, fontSize: 76}} fill={S.newsInk}>diuji lewat katalog</text>
            <Highlight x={210} y={JY + 352} w={660} h={44} q={ae.out(t, Q.bukan, Q.bukan + 0.45)} />
            <text x={540} y={JY + 388} textAnchor="middle" style={{fontFamily: OLD, fontSize: 38}} fill={S.newsInk}>Bukan sekadar teori: percobaan nyata.</text>
            <Stroke d={`M 640 ${JY + 404} Q 700 ${JY + 412} 760 ${JY + 402}`} q={ae.out(t, Q.teori, Q.teori + 0.35)} w={7} />
            <rect x={JX + 30} y={JY + 420} width={JW - 60} height={2.5} fill={S.newsInk} />
            <NewsColumn x={JX + 34} y={JY + 470} w={400} lines={8} size={26} seed={3} words={PRICE_WORDS} />
            <NewsColumn x={JX + 466} y={JY + 470} w={400} lines={8} size={26} seed={8} words={PRICE_WORDS} />
            <rect x={JX + 449} y={JY + 444} width={2} height={300} fill={S.newsInk} />
            <Marker cx={JX + 160} cy={JY + 112} rx={150} ry={36} q={ae.out(t, Q.n2003 + 0.15, Q.n2003 + 0.6)} seed={6} w={7} />
          </g>
          <Stamp x={790} y={JY + 90} text="2003" k={stampK(t, Q.n2003)} rot={-9} size={96} />
          <Ground y={GF} />
          <Shadow x={xA} y={GF} />
          <Shadow x={xB} y={GF} />
          <Engraved id="rA" look={CAST.researcherA} t={t} x={xA} y={GF} s={0.66} screen={0.62} seed={2} pose={poseA} />
          <Engraved id="rB" look={CAST.researcherB} t={t} x={xB} y={GF} s={0.66} screen={0.62} seed={7} pose={poseB} flip />
          {cat > 0.01 ? <Catalog x={540} y={GF - 260 - (1 - cat) * 500} w={300} rot={lerp(-14, -3, cat) + wiggle(t, 0.3, 0.8, 2)} t={t} /> : null}
        </g>
        <Chip x={540} y={1000} text="DUA PENELITI · AS" q={ae.out(t, Q.amerika - 0.04, Q.amerika + 0.4) * (1 - ae.in(t, Q.katalog - 0.1, Q.katalog + 0.1))} anchor="middle" />
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// G · the catalog spread: the same dress three times, three prices
const DX = [225, 540, 855];
const DY = 470, DS = 0.78;
const spreadCam = (t: number): Cam => drift(camGlide(t, [[T.spread[0], {cx: 540, cy: 904, s: 0.99}], [Q.n44 - 0.35, {cx: 515, cy: 884, s: 1.06}], [Q.n44 + 0.35, {cx: 335, cy: 862, s: 1.22}],
  [Q.n49 + 0.3, {cx: 540, cy: 856, s: 1.25}], [Q.n54 + 0.4, {cx: 745, cy: 860, s: 1.25}], [Q.dolar + 0.45, {cx: 570, cy: 898, s: 1.03}], [T.sales[1], {cx: 545, cy: 906, s: 1.0}]]), t, 1, 13);
const SceneSpread: React.FC<{t: number}> = ({t}) => {
  const c = spreadCam(t);
  const price = [Q.n44, Q.n49, Q.n54];
  return (
    <AbsoluteFill>
      <Paper color="#E6E0D2" />
      <Svg>
        <g transform={cam(c)}>
          <rect x={60 + 8} y={330 + 12} width={960} height={1100} fill="#3A3128" opacity={0.13} />
          <rect x={60} y={330} width={960} height={1100} fill="#F7F2E6" />
          <rect x={538} y={330} width={4} height={1100} fill="#D9D1BE" />
          <text x={96} y={384} style={{fontFamily: OLD, fontSize: 28, letterSpacing: 4}} fill={S.newsInk}>KATALOG · GAUN HARIAN</text>
          <text x={984} y={384} textAnchor="end" style={{fontFamily: OLD, fontSize: 28}} fill={S.newsInk}>hlm. 12</text>
          <rect x={96} y={402} width={888} height={2.5} fill={S.newsInk} />
          {DX.map((x, i) => {
            const a = Q.baju1 + i * 0.12;
            const drop = ae.back(t, a - 0.1, a + 0.45);
            return (
              <g key={i} transform={`translate(0 ${(1 - drop) * -420})`}>
                <Dress x={x} y={DY} s={DS} color={CAST.dress} uid={`dr${i}`} t={t} seed={i + 2} screen={1.1} />
              </g>
            );
          })}
          {[382, 698].map((x, i) => {
            const q = ae.back(t, Q.sama + i * 0.12, Q.sama + i * 0.12 + 0.4);
            return q > 0.01 ? <text key={x} x={x} y={712} textAnchor="middle" transform={`translate(${x} 682) scale(${q}) translate(${-x} -682)`} style={{fontFamily: HEAD, fontWeight: 900, fontSize: 110}} fill={S.ink}>=</text> : null;
          })}
          <g opacity={ae.out(t, Q.tiga - 0.04, Q.tiga + 0.3)}>
            <rect x={96} y={1268} width={888} height={2.5} fill={S.newsInk} />
            <text x={540} y={1330} textAnchor="middle" style={{fontFamily: TEXT, fontWeight: 700, fontSize: 34, letterSpacing: 4}} fill={S.ink}>SATU MODEL · TIGA HARGA</text>
          </g>
          {DX.map((x, i) => <HangTag key={i} ax={x} ay={DY + 250 * DS} len={160} text={['$44', '$49', '$54'][i]} t={t} at={price[i] - 0.04} w={210} sub="DOLAR AS" seed={i + 4} />)}
        </g>
        <QuoteLine t={t} at={Q.baju1 - 0.02} text="Baju yang sama" y={236} size={96} hl={[600, 300]} hlAt={Q.sama} />
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// H · sales chart: $49 shoots up
const BASE_H = 1260;
const SceneSales: React.FC<{t: number}> = ({t}) => {
  const c = drift(camGlide(t, [[T.sales[0], {cx: 540, cy: 966, s: 0.99}], [Q.n49b, {cx: 540, cy: 955, s: 1.01}], [Q.n49b + 0.8, {cx: 540, cy: 945, s: 1.05}],
    [T.kenapa[1], {cx: 546, cy: 938, s: 1.07}]]), t, 0.8, 15);
  const g = (i: number) => ae.out(t, T.sales[0] + 0.2 + stagger(i, 0.08), T.sales[0] + 0.2 + stagger(i, 0.08) + 0.6);
  const shoot = ae.back(t, BAR49[0], BAR49[1] + 0.2);
  const hs = [lerp(300, 360, shoot) * g(0), lerp(300, 740, shoot) * g(1), lerp(300, 270, shoot) * g(2)];
  const xs = [250, 540, 830];
  const mahal = ae.out(t, Q.mahal - 0.06, Q.mahal + 0.45);
  const laku = ae.out(t, Q.laku1 - 0.4, Q.laku1 + 0.2);
  return (
    <AbsoluteFill>
      <Paper color={S.sage} grain={0.05} />
      <Svg>
        <g transform={cam(c)}>
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={110} y={BASE_H - 160 * (i + 1)} width={860} height={3} fill={S.sageLine} />)}
          <text x={110} y={BASE_H - 820} style={{fontFamily: TEXT, fontWeight: 600, fontSize: 24, letterSpacing: 2}} fill={S.grey}>PENJUALAN</text>
          {xs.map((x, i) => (
            <g key={i}>
              {i === 1 ? <rect x={x - 110} y={BASE_H + 24} width={220 * ae.out(t, Q.n49b + 0.1, Q.n49b + 0.4)} height={96} fill={S.yellow} /> : null}
              <rect x={x - 95} y={BASE_H - hs[i]} width={190} height={hs[i]} fill={i === 1 ? S.red : '#3A3833'} />
              <text x={x} y={BASE_H + 98} textAnchor="middle" opacity={g(i)} style={{fontFamily: HEAD, fontWeight: 900, fontSize: 76, fontVariantNumeric: 'lining-nums'}} fill={S.ink}>{['$44', '$49', '$54'][i]}</text>
            </g>
          ))}
          <rect x={100} y={BASE_H - 2} width={880} height={5} fill={S.ink} />
          <Marker cx={540} cy={BASE_H + 70} rx={124} ry={66} q={ae.out(t, Q.n49b + 0.3, Q.n49b + 0.75)} seed={5} w={8} />
          {(() => {
            const q = ae.back(t, Q.n49b + 0.25, Q.n49b + 0.6);
            return q > 0.01 ? (
              <g transform={`translate(540 ${BASE_H - hs[1] - 60}) scale(${q})`}>
                <rect x={-150} y={-38} width={300} height={66} fill={S.ink} />
                <text x={0} y={10} textAnchor="middle" style={{fontFamily: TEXT, fontWeight: 700, fontSize: 36, letterSpacing: 2}} fill={S.white}>PALING LAKU</text>
              </g>
            ) : null;
          })()}
          {/* lebih mahal: 44 → 49 */}
          <Stroke d={`M 250 ${BASE_H + 140} Q 395 ${BASE_H + 210} 520 ${BASE_H + 146}`} q={mahal} w={7} />
          <Stroke d={`M 492 ${BASE_H + 136} L 522 ${BASE_H + 146} L 504 ${BASE_H + 172}`} q={ae.out(t, Q.mahal + 0.25, Q.mahal + 0.45)} w={7} />
          <text x={392} y={BASE_H + 254} textAnchor="middle" opacity={mahal} style={{fontFamily: TEXT, fontWeight: 700, fontSize: 32}} fill={S.red}>+$5 lebih mahal</text>
          {/* tapi lebih laku */}
          <Stroke d={`M 690 ${BASE_H - 200} L 690 ${BASE_H - 640}`} q={laku} w={10} color={S.teal} />
          <Stroke d={`M 664 ${BASE_H - 610} L 690 ${BASE_H - 642} L 716 ${BASE_H - 610}`} q={ae.out(t, Q.laku1 - 0.1, Q.laku1 + 0.15)} w={10} color={S.teal} />
          <text x={714} y={BASE_H - 600} opacity={laku} style={{fontFamily: TEXT, fontWeight: 700, fontSize: 36}} fill={S.teal}>lebih laku</text>
          <text x={110} y={BASE_H + 320} style={{fontFamily: TEXT, fontWeight: 500, fontSize: 24}} fill={S.grey} opacity={g(0)}>Sumber: Anderson &amp; Simester, 2003 · disederhanakan</text>
        </g>
        <ChartHead t={t} at={T.sales[0] + 0.35} title="Mana yang paling laku?" sub="BAJU YANG SAMA · TIGA HARGA" y={260} />
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// I · Kenapa? the 9 at the back is a code — six labels get promo "9" stamps
const K9 = {text: '$49', x: 540, y: 1120, size: 330};
const SceneKenapa: React.FC<{t: number}> = ({t}) => {
  const c = drift(camGlide(t, [[T.kenapa[0], {cx: 536, cy: 956, s: 0.99}], [Q.belakang - 0.1, {cx: 560, cy: 968, s: 1.03}], [Q.belakang + 0.8, {cx: 612, cy: 990, s: 1.1}],
    [T.codes[1], {cx: 626, cy: 996, s: 1.13}]]), t, 1, 17);
  const card = slide(t, Q.sembilan0 - 0.32, 0.7, 900);
  const d = React.useMemo(() => tornRect(130, 760, 820, 470, 33, 9), []);
  const g2 = glyphCenter(K9.text, 2, K9.x, K9.y, K9.size);
  return (
    <AbsoluteFill>
      <Paper color={S.red} grain={0.05} />
      <Svg>
        <g transform={cam(c)}>
          <text x={800} y={1500} textAnchor="middle" style={{fontFamily: HEAD, fontWeight: 900, fontSize: 1150}} fill="#DD5550">?</text>
          <g transform={`translate(${card.off} 0) rotate(${-2 + card.lean * 0.5} 540 1000)`}>
            <Lift d={d} />
            <path d={d} fill={S.white} />
            <rect x={g2[0] - 112} y={g2[1] - 170} width={224 * ae.out(t, Q.belakang - 0.04, Q.belakang + 0.3)} height={340} fill={S.yellow} />
            <GlyphRow text={K9.text} x={K9.x} y={K9.y} size={K9.size} fx={(i) => (i === 2 ? {color: mixC(S.ink, S.red, ae.out(t, Q.belakang, Q.belakang + 0.3))} : {})} />
            <Marker cx={g2[0]} cy={g2[1]} rx={140} ry={190} q={ae.out(t, Q.belakang + 0.15, Q.belakang + 0.6)} seed={21} w={9} />
            <text x={170} y={826} style={{fontFamily: TEXT, fontWeight: 700, fontSize: 28, letterSpacing: 3}} fill={S.grey}>ANGKA DI BELAKANG</text>
          </g>
        </g>
        <RiseWord t={t} at={Q.kenapa1} x={64} y={330} size={176} text="Kenapa?" />
      </Svg>
    </AbsoluteFill>
  );
};
const CODE_TAGS = [
  {p: '9.999', n: 'SABUN', x: 262, y: 600}, {p: '19.999', n: 'KOPI', x: 778, y: 600}, {p: '4.999', n: 'TEH', x: 262, y: 900},
  {p: '49.999', n: 'BERAS', x: 778, y: 900}, {p: '2.999', n: 'GULA', x: 262, y: 1200}, {p: '99.999', n: 'MINYAK', x: 778, y: 1200},
];
const SceneCodes: React.FC<{t: number}> = ({t}) => {
  const c = drift(camGlide(t, [[T.codes[0], {cx: 540, cy: 950, s: 0.99}], [Q.ini1 - 0.3, {cx: 540, cy: 972, s: 1.02}], [Q.ini1 + 0.5, {cx: 540, cy: 1008, s: 0.975}],
    [T.shop[1], {cx: 542, cy: 1020, s: 0.965}]]), t, 1, 19);
  return (
    <AbsoluteFill>
      <Paper color="#ECE8DE" />
      <Svg>
        <g transform={cam(c)}>
          {CODE_TAGS.map((g, i) => {
            const a = T.codes[0] + 0.05 + i * 0.07;
            const sl = ae.back(t, a, a + 0.5);
            const rot = [-3, 2.5, 2, -2.5, -1.5, 3][i];
            return (
              <g key={i}>
                <PriceTag x={g.x} y={g.y + (1 - sl) * 900} w={360} price={g.p} name={g.n} rot={rot} band={i % 2 ? S.yellow : '#F2C9C2'} />
                <Burst x={g.x + 150} y={g.y - 96} r={64} k={stampK(t, Q.kode + 0.22 + i * 0.13)} text="9" rot={-14 + i * 5} />
              </g>
            );
          })}
        </g>
        <QuoteLine t={t} at={Q.kode - 0.02} text="Kode buat otak" y={250} size={96} hl={[612, 270]} hlAt={Q.otak1} />
        <QuoteLine t={t} at={Q.ini1 - 0.02} text="“Ini harga murah.”" y={1468} size={92} hl={[560, 300]} hlAt={Q.murah1} />
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// J · old shop (konon, belum pasti): cashier, register, drawer opens for change, a sneaky hand gets a red ✕
const KX = 520, KS = 0.8, KY = SHOP.floor; // cashier
const RX = 790, RS = 0.75, RY = SHOP.counter - 20; // register base on the counter
const CX0 = 205, CS = 0.82, CY = SHOP.floor + 64; // customer
const customer = {...CAST.shopper, prop: 'none' as const};
const KEY: P2 = [RX + REG.key[0] * RS, RY + REG.key[1] * RS];
const NOTE: P2 = [410, SHOP.counter - 30];
const COIN_FROM: P2 = [RX - 40, RY - 40];
const shopCam = (t: number): Cam => drift(camGlide(t, [[T.shop[0], {cx: 535, cy: 966, s: 0.99}], [Q.katanya - 0.3, {cx: 545, cy: 955, s: 1.03}], [Q.katanya + 0.6, {cx: 560, cy: 1000, s: 1.22}],
  [Q.kasir - 0.1, {cx: 578, cy: 1000, s: 1.25}], [Q.kasir + 0.6, {cx: 690, cy: 1000, s: 1.42}], [Q.ngasih, {cx: 680, cy: 1003, s: 1.43}], [Q.ngasih + 0.55, {cx: 572, cy: 1010, s: 1.24}],
  [DRAWER_Z[0], {cx: 590, cy: 1008, s: 1.28}], [DRAWER_Z[1], {cx: RX + 20, cy: RY - 30, s: 2.7}], [T.collage[1], {cx: RX + 32, cy: RY - 36, s: 2.84}]]), t, 1, 21);
const cashierPose = (t: number): TajukPose => {
  const rest: P2 = [10, -8];
  const toKey = reach(CAST.cashier, KX, KY, KS, 1, [KEY[0], KEY[1] - 4]);
  const press = ae.ease(t, Q.buka - 0.06, Q.buka + 0.04) * (1 - ae.ease(t, Q.buka + 0.1, Q.buka + 0.3));
  const toKeyP = reach(CAST.cashier, KX, KY, KS, 1, [KEY[0], KEY[1] + 4]);
  const r = ae.out(t, Q.kasir, Q.kasir + 0.5) * (1 - ae.ease(t, Q.ngasih + 0.5, Q.ngasih + 1.1));
  const look = ae.out(t, Q.kasir - 0.1, Q.kasir + 0.4) * (1 - ae.ease(t, Q.ngasih, Q.ngasih + 0.5));
  const armR = mixArm(rest, mixArm(toKey, toKeyP, press), r);
  return {armR, armL: [10, -8], look: lerp(-0.3, 0.7, look), tilt: lerp(3, 8, look), browUp: lerp(0.2, -0.4, look), mouth: 0};
};
const customerPose = (t: number): {pose: TajukPose; hand: P2} => {
  const rest: P2 = [8, -6];
  const give = ae.out(t, Q.dipakai - 0.1, Q.dipakai + 0.5);
  const back = ae.ease(t, Q.kasir + 0.1, Q.kasir + 0.6);
  const hold = ae.out(t, Q.ngasih - 0.2, Q.ngasih + 0.3);
  const toNote = reach(customer, CX0, CY, CS, 1, [NOTE[0] - 10, NOTE[1] - 4]);
  const open = reach(customer, CX0, CY, CS, 1, [400, 1080]);
  let armR = mixArm(rest, toNote, give * (1 - back));
  armR = mixArm(armR, open, hold * (1 - ae.ease(t, Q.susah, Q.susah + 0.6)));
  const pose: TajukPose = {armR, armL: [8, -6], look: lerp(0.45, 0.6, give), tilt: 4 + 3 * hold, mouth: 0.25 * hold, browUp: 0.6 * hold};
  return {pose, hand: handAt(customer, CX0, CY, CS, pose, 1, t, 4)};
};
const SceneShop: React.FC<{t: number}> = ({t}) => {
  const c = shopCam(t);
  const cp = customerPose(t);
  const kp = cashierPose(t);
  const press = ae.ease(t, Q.buka - 0.06, Q.buka + 0.04) * (1 - ae.ease(t, Q.buka + 0.1, Q.buka + 0.3));
  const open = ae.back(t, Q.buka + 0.04, Q.buka + 0.4);
  // banknote: in the hand until it is laid on the counter
  const laid = t > Q.dipakai + 0.5;
  const note: P2 = laid ? NOTE : cp.hand;
  const noteOn = t > Q.dipakai - 0.15;
  // coin: from the tray to the customer's palm
  const fq = ae.ease(t, Q.ngasih, Q.kembalian + 0.02);
  const cpos: P2 = [lerp(COIN_FROM[0], cp.hand[0], fq), lerp(COIN_FROM[1], cp.hand[1] - 18, fq) - Math.sin(fq * Math.PI) * 200];
  const coinOn = t > Q.ngasih - 0.02;
  // the sneaky hand (insert)
  const reachQ = ae.ease(t, Q.jadi1 + 0.12, Q.nilep + 0.3) * (1 - ae.antic(t, Q.uang + 0.12, Q.uang + 0.5));
  const target: P2 = [RX - 36, RY - 64];
  const hp: P2 = [lerp(1060, target[0], reachQ), lerp(1010, target[1], reachQ)];
  return (
    <AbsoluteFill>
      <Paper color="#E8DFCB" />
      <Svg>
        <g transform={cam(c)}>
          <OldShopBack t={t} />
          <Engraved id="ksr" look={CAST.cashier} t={t} x={KX} y={KY} s={KS} screen={1.1} seed={6} idle={0.5} pose={kp} />
          <ShopCounter />
          <Register x={RX} y={RY} s={RS} open={open} press={press} screen={1.2} coinsLeft={coinOn ? 0.86 : 1} />
          {noteOn ? <Banknote x={note[0]} y={note[1] - (laid ? 0 : 6)} w={190} rot={laid ? -6 : -14} /> : null}
          <Shadow x={CX0} y={CY} />
          <Engraved id="cst" look={customer} t={t} x={CX0} y={CY} s={CS} screen={1.1} seed={4} pose={cp.pose} />
          {coinOn ? <Coin x={cpos[0]} y={cpos[1]} r={22} flip={fq < 1 ? Math.cos(fq * 14) : 1} /> : null}
          {reachQ > 0.002 ? (
            <g>
              <ReachHand x={hp[0]} y={hp[1]} from={[hp[0] + 330, hp[1] + 120]} skin={CAST.cashier.skin} sleeve={CAST.cashier.vest ?? CAST.cashier.garmentColor} s={0.5} screen={1.35} open={1 - 0.6 * reachQ} />
              <RedX x={hp[0] + 40} y={hp[1] + 6} r={64} q={ae.out(t, Q.uang - 0.06, Q.uang + 0.3)} w={10} />
            </g>
          ) : null}
          {/* harga ganjil: loop around the register's price flag */}
          <g opacity={1 - ae.in(t, Q.kasir, Q.kasir + 0.3)}><Marker cx={RX} cy={RY - 343 * RS} rx={78} ry={32} q={ae.out(t, Q.ganjil - 0.04, Q.ganjil + 0.4)} seed={2} w={6} /></g>
        </g>
        <TitleScrap t={t} at={T.shop[0] + 0.1} out={Q.katanya - 0.2} y={150} h={330} seed={41} />
        <TitleScrap t={t} at={Q.susah - 0.2} out={END} y={210} h={170} w={760} seed={43} />
        <Chip x={64} y={230} text="KONON" q={ae.out(t, Q.ada + 0.02, Q.ada + 0.4) * (1 - ae.in(t, Q.katanya - 0.2, Q.katanya + 0.1))} bg={S.red} size={40} />
        <g opacity={ae.out(t, Q.cerita - 0.04, Q.cerita + 0.2) * (1 - ae.in(t, Q.katanya - 0.2, Q.katanya + 0.1))}>
          <TypeOn text="Cerita lama" q={(t - Q.cerita + 0.02) / 0.45} x={64} y={380} size={110} />
        </g>
        <g opacity={1 - ae.in(t, Q.katanya - 0.2, Q.katanya + 0.1)}>
          <Stamp x={720} y={244} text="BELUM PASTI" k={stampK(t, Q.pasti)} rot={-8} size={52} />
        </g>
        <Chip x={64} y={360} text="HARGA GANJIL" q={ae.out(t, Q.ganjil - 0.02, Q.ganjil + 0.4) * (1 - ae.in(t, Q.kasir - 0.2, Q.kasir + 0.1))} bg={S.yellow} fg={S.ink} />
        <Chip x={64} y={360} text="BUKA LACI" q={ae.out(t, Q.buka - 0.02, Q.buka + 0.4) * (1 - ae.in(t, Q.ngasih + 0.4, Q.ngasih + 0.6))} bg={S.yellow} fg={S.ink} />
        <QuoteLine t={t} at={Q.susah - 0.02} text="“Susah nilep”" x={80} y={330} size={104} anchor="start" hl={[300, 400]} hlAt={Q.nilep} />
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// K · tag collage: the trick still works today
const COL = [
  {p: '9.999', n: 'DISKON', x: 280, y: 560, r: -7, from: [-700, -200], band: S.yellow},
  {p: '19.900', n: 'PROMO', x: 790, y: 520, r: 6, from: [700, -300], band: '#F2C9C2'},
  {p: '49.990', n: 'HEMAT', x: 620, y: 820, r: -3, from: [900, 0], band: S.yellow},
  {p: '2.999', n: 'SPESIAL', x: 250, y: 950, r: 5, from: [-800, 100], band: '#CFE3D8'},
  {p: '149.999', n: 'PROMO', x: 760, y: 1130, r: 4, from: [800, 300], band: '#F2C9C2'},
  {p: '29.999', n: 'HEMAT', x: 330, y: 1290, r: -5, from: [-700, 400], band: S.yellow},
];
const SceneCollage: React.FC<{t: number}> = ({t}) => {
  const c = drift(camGlide(t, [[T.collage[0], {cx: 540, cy: 946, s: 0.99}], [Q.sampai, {cx: 540, cy: 930, s: 1.03}], [T.shelf2[1], {cx: 546, cy: 918, s: 1.06}]]), t, 1.2, 23);
  return (
    <AbsoluteFill>
      <Paper color="#ECE8DE" />
      <Svg>
        <g transform={cam(c)}>
          <g opacity={0.6}><BgNews seed={31} color="#E0DACD" /></g>
          {COL.map((g, i) => {
            const a = T.collage[0] + 0.12 + i * 0.09;
            const q = ae.back(t, a, a + 0.55);
            const last = g.p.lastIndexOf('9');
            return (
              <PriceTag key={i} x={g.x + (1 - q) * g.from[0] * 0.45} y={g.y + (1 - q) * g.from[1] * 0.45} w={i === 4 ? 400 : 380} price={g.p} name={g.n} rot={g.r * lerp(2.5, 1, q)} band={g.band}
                marks={i % 2 === 0 ? [{i: last, q: ae.out(t, Q.masih + i * 0.1, Q.masih + i * 0.1 + 0.35)}] : []} />
            );
          })}
          <Burst x={880} y={790} r={70} k={stampK(t, T.collage[0] + 0.7)} text="99" rot={12} />
          <Burst x={130} y={1140} r={60} k={stampK(t, T.collage[0] + 0.86)} text="9" rot={-10} />
        </g>
        <QuoteLine t={t} at={Q.sampai - 0.02} text="Sampai sekarang" y={250} size={100} hl={[150, 780]} hlAt={Q.sampai + 0.4} />
        <Chip x={64} y={1460} text="TRIKNYA MASIH JALAN" q={ae.out(t, Q.triknya - 0.02, Q.triknya + 0.4)} bg={S.ink} />
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// L · back on the shelf: "kamu lihat angka sembilan" → push into the shopper's head
const S2 = {x: 250, y: SHELF.floor + 40, s: 1.0};
const S2HEAD: P2 = [S2.x, S2.y - 872 * S2.s * CAST.shopper.height];
const shelf2Cam = (t: number): Cam => {
  const base = camGlide(t, [[T.shelf2[0], {cx: 522, cy: 1186, s: 0.99}], [Q.lihat - 0.1, {cx: 506, cy: 1166, s: 1.04}], [Q.lihat + 0.7, {cx: 468, cy: 1108, s: 1.14}], [T.dive[0], {cx: 458, cy: 1096, s: 1.2}]]);
  if (t < T.dive[0]) return drift(base, t, 1, 25);
  const q = ae.in(t, T.dive[0], T.dive[1]) * 0.85 + 0.15 * clamp01((t - T.dive[0]) / (T.dive[1] - T.dive[0]));
  return drift({cx: lerp(base.cx, S2HEAD[0] + 10, q), cy: lerp(base.cy, S2HEAD[1] - 10, q), s: base.s * Math.pow(7 / base.s, q)}, t, 1 - q, 25);
};
const SceneShelf2: React.FC<{t: number}> = ({t}) => {
  const c = shelf2Cam(t);
  const pop = ae.back(t, Q.angka3 - 0.04, Q.angka3 + 0.3) * (1 - 0.7 * ae.ease(t, Q.angka3 + 0.4, Q.angka3 + 1.0));
  const look = ae.out(t, Q.kamu - 0.1, Q.kamu + 0.5);
  const pose: TajukPose = {look: lerp(0, 0.75, look), tilt: lerp(0, 6, look), browUp: 0.6 * ae.out(t, Q.sembilan1, Q.sembilan1 + 0.3), armL: [8, -6], armR: [6, -4], mouth: 0.15 * look};
  return (
    <AbsoluteFill>
      <Paper color="#E4E0D2" grain={0.05} />
      <Svg>
        <g transform={cam(c)}>
          <ShelfSet t={t} labelFx={(l) => {
            if (l.idx === H.idx) return {pop, marks: [0, 2, 3, 4].map((i, j) => ({i, q: ae.out(t, Q.sembilan1 - 0.1 + j * 0.1, Q.sembilan1 + 0.22 + j * 0.1)})), nine: ae.out(t, Q.sembilan1, Q.sembilan1 + 0.4)};
            if (l.idx === N.idx) return {fold: 1};
            return {};
          }} />
          <Shadow x={S2.x} y={S2.y} rx={130} />
          <Engraved id="sh2" look={CAST.shopper} t={t} x={S2.x} y={S2.y} s={S2.s} screen={1.1} seed={9} pose={pose} />
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// M · profile again: a hook dangles a 9 in front of the eye, a heart pops in the brain → end card
const PE = {x: 300, y: 1130, s: 1.02};
const endCam = (t: number): Cam => {
  const q = ae.out(t, T.dive[1] - 0.06, T.dive[1] + 0.7);
  const base = camGlide(t, [[T.dive[1] + 0.6, {cx: 540, cy: 966, s: 0.99}], [Q.otakmu - 0.1, {cx: 546, cy: 958, s: 1.03}], [Q.otakmu + 0.8, {cx: 540, cy: 900, s: 0.92}], [END, {cx: 536, cy: 888, s: 0.95}]]);
  const hijab: P2 = [PE.x - 60 * PE.s, PE.y - 200 * PE.s];
  return drift({cx: lerp(hijab[0], base.cx, q), cy: lerp(hijab[1], base.cy, q), s: lerp(4.2, base.s, q)}, t, q, 27);
};
const SceneEnd: React.FC<{t: number}> = ({t}) => {
  const c = endCam(t);
  const brain = ae.out(t, Q.ingat + 0.3, Q.ingat + 0.8);
  const hookY = lerp(-300, PE.y - 190, ae.back(t, Q.lagi - 0.2, Q.lagi + 0.5));
  const heart = ae.spring(t, Q.dirayu, 1.2) * (1 + 0.05 * Math.sin(Math.max(0, t - Q.dirayu - 0.6) * 6));
  const title = ae.out(t, Q.otakmu - 0.06, Q.otakmu + 0.45);
  return (
    <AbsoluteFill>
      <Paper color={S.sage} grain={0.05} />
      <Svg>
        <g transform={cam(c)}>
          <circle cx={PE.x + 60} cy={PE.y - 40} r={420} fill={S.yellow} />
          <TajukProfile id="ph2" look={CAST.shopper} t={t} x={PE.x} y={PE.y} s={PE.s} screen={1} brain={brain}
            inBrain={<g><g opacity={0.35}><BrainDigits t={t} t0={-100} big={0.6} /></g><Heart x={4} y={6} r={70} k={heart} /></g>} />
          <Hook x={PE.x + 420 * PE.s} y={hookY} top={-420} topX={PE.x + 560 * PE.s} t={t} />
        </g>
        <TitleScrap t={t} at={Q.otakmu - 0.2} out={END + 5} y={140} h={380} seed={47} />
        <g opacity={title} transform={`translate(0 ${(1 - title) * 30})`}>
          <text x={64} y={240} style={{fontFamily: HEAD, fontWeight: 900, fontSize: 98}} fill={S.ink}>Kenapa harga</text>
          <Highlight x={56} y={290} w={760} h={84} q={ae.out(t, Q.otakmu + 0.25, Q.otakmu + 0.7)} />
          <text x={64} y={362} style={{fontFamily: HEAD, fontWeight: 900, fontSize: 116, fontVariantNumeric: 'lining-nums'}} fill={S.ink}>selalu Rp9.999?</text>
          <text x={66} y={430} style={{fontFamily: TEXT, fontWeight: 700, fontSize: 30, letterSpacing: 4}} fill={S.teal}>EFEK DIGIT KIRI</text>
          <text x={66} y={478} style={{fontFamily: TEXT, fontWeight: 500, fontSize: 26}} fill={S.grey}>Sumber: Anderson &amp; Simester (2003)</text>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// the cut
const Shot: React.FC<{t: number}> = ({t}) => {
  const seq: Array<[P2, React.FC<{t: number}>, React.FC<{t: number}>, 'slab' | 'sheet' | 'push' | 'pan' | 'cut']> = [
    [T.rp1, SceneShelf, SceneRp1, 'slab'],
    [T.head, SceneRp1, SceneHead, 'sheet'],
    [T.digits, SceneHead, SceneDigits, 'pan'],
    [T.chart, SceneDigits, SceneChartE, 'sheet'],
    [T.journal, SceneChartE, SceneJournal, 'sheet'],
    [T.spread, SceneJournal, SceneSpread, 'push'],
    [T.sales, SceneSpread, SceneSales, 'pan'],
    [T.kenapa, SceneSales, SceneKenapa, 'push'],
    [T.codes, SceneKenapa, SceneCodes, 'sheet'],
    [T.shop, SceneCodes, SceneShop, 'slab'],
    [T.collage, SceneShop, SceneCollage, 'pan'],
    [T.shelf2, SceneCollage, SceneShelf2, 'sheet'],
    [[T.dive[1] - 0.06, T.dive[1]], SceneShelf2, SceneEnd, 'cut'],
  ];
  for (let i = 0; i < seq.length; i++) {
    const [w, A, B, kind] = seq[i];
    if (t < w[0]) return <A t={t} />;
    if (t < w[1]) {
      const q = k(t, w);
      if (kind === 'slab') return <SlabWipe q={q} a={<A t={t} />} b={<B t={t} />} color={i === 0 ? S.red : S.teal} />;
      if (kind === 'sheet') return <SheetUp q={q} a={<A t={t} />} b={<B t={t} />} />;
      if (kind === 'push') return <PushIn q={q} a={<A t={t} />} b={<B t={t} />} />;
      if (kind === 'pan') return <WhipPan q={q} a={<A t={t} />} b={<B t={t} />} />;
      return <B t={t} />;
    }
  }
  return <SceneEnd t={t} />;
};

export const Harga9999Episode: React.FC = () => {
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  return (
    <AbsoluteFill style={{background: S.paper, overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/tajuk.mp3" words={C.words} music="audio/music/tajuk.wav" bed={0.4} duck={0.14} sfx={TAJUK_SFX} />}
      <MotionBlur t={t} active={within(t, BLUR)} samples={8} shutter={0.5} render={(tt) => <Shot t={tt} />} />
      <TajukCaption t={t} pages={PAGES} />
    </AbsoluteFill>
  );
};

// ---------- SFX (audio/sfx/tajuk/<name>.wav) — names: paper marker highlight type stamp register drawer coin tick whoosh pop dong ----------
const s = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/tajuk/${name}.wav`, vol});
export const TAJUK_SFX: Sfx[] = [
  s(Q.label, 'tick', 0.3), s(ZOOM9[0] + 0.1, 'whoosh', 0.32), s(3.08, 'marker', 0.32), s(Q.n10000 - 0.02, 'paper', 0.4), s(Q.aja + 0.05, 'pop', 0.35),
  s(T.rp1[0] + 0.1, 'whoosh', 0.4), s(Q.satu, 'coin', 0.45), s(Q.rupiah, 'highlight', 0.32),
  s(T.head[0] + 0.1, 'paper', 0.42), s(Q.bacanya + 0.8, 'pop', 0.35), s(Q.efek, 'type', 0.32),
  s(T.digits[0] + 0.1, 'whoosh', 0.38), s(Q.dari0, 'marker', 0.3), s(Q.angka1, 'pop', 0.32), s(Q.nempel, 'paper', 0.45),
  s(T.chart[0] + 0.1, 'paper', 0.38), s(Q.jauh, 'pop', 0.35),
  s(T.journal[0] + 0.1, 'paper', 0.4), s(Q.n2003, 'stamp', 0.5), s(Q.katalog, 'paper', 0.4),
  s(T.spread[0] + 0.1, 'whoosh', 0.3), s(Q.n44, 'pop', 0.38), s(Q.n49, 'pop', 0.38), s(Q.n54, 'pop', 0.38),
  s(T.sales[0] + 0.1, 'whoosh', 0.38), s(Q.n49b, 'whoosh', 0.3), s(Q.n49b + 0.3, 'marker', 0.3),
  s(T.kenapa[0] + 0.1, 'whoosh', 0.35), s(Q.belakang, 'highlight', 0.3), s(T.codes[0] + 0.1, 'paper', 0.35), s(Q.kode + 0.22, 'stamp', 0.4), s(Q.kode + 0.87, 'stamp', 0.3),
  s(Q.murah1, 'highlight', 0.3),
  s(T.shop[0] + 0.1, 'whoosh', 0.38), s(Q.pasti, 'stamp', 0.5), s(Q.dipakai + 0.4, 'paper', 0.32), s(Q.buka - 0.04, 'register', 0.5), s(Q.buka + 0.06, 'drawer', 0.45),
  s(Q.kembalian, 'coin', 0.45), s(Q.uang - 0.04, 'marker', 0.42),
  s(T.collage[0] + 0.1, 'whoosh', 0.38), s(T.collage[0] + 0.35, 'paper', 0.3), s(Q.sampai, 'type', 0.3),
  s(T.shelf2[0] + 0.1, 'paper', 0.35), s(Q.sembilan1, 'marker', 0.3), s(T.dive[0] + 0.15, 'whoosh', 0.4), s(Q.dirayu, 'pop', 0.4), s(Q.otakmu + 0.4, 'dong', 0.5),
];
