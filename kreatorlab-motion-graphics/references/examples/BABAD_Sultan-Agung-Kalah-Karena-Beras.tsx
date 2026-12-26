// REFERENCE DEMO (Kreatorlab Motion Graphics v1.12) — read for structure only: scenes, camera moves, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts, and
// `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// A `getInputProps()` draft switch, if present, was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// This episode is PORTRAIT only (local `cam()` centres on 540/960). For landscape use the kit's <Cam>, <Field>, <Night>
// and BabadCaption (they read useFrame()) and place every x/y again for 1920×1080 — see STYLES.md BABAD → Landscape.
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import {makeCues} from '../../lib/cues';
import {CaptionPage} from '../../components/WordCaptions';
import {camera, lerp, p, pagesFor, pb, pio, Pose, rnd, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {
  ArmyFar, BabadCaption, BabadFonts, BB, Cloud, Confetti, Cypress, Dust, HEAD, Hills, Hot, Mood, Outfit, QMark, Rays, rp, Sack, Spear, Stamp, Title, Tokoh, Tufts, UI, Field, Night, punch, Ribbon, Tag,
} from '../../styles/babad/kit';
import {
  Barrel, Bucket, Calendar, Cow, CoconutPile, DutchHouses, Flames, FlagVOC, FortWall, Frame, Fly, JavaMap, JogloHall, Jong, Kendil, Keris, Ladder, Lumbung,
  MAP_K, Mosquito, Musket, PLACES, Pin, Plate, Poop, ROUTE, Sea, Smoke, Spyglass, Stink, Throne, TorchHeld, Umbul,
} from '../../styles/babad/props';
import wordsFile from './words.json';

// BABAD episode — "Kenapa Sultan Agung kalah dua kali di Batavia?" (1628–1629): the answer is rice, not swords.
const K = BB.ink;
const C = makeCues(wordsFile);
const a = C.at;
const END = C.duration;
export const BABAD_DURATION = END + 1.2;

const T = {
  n1628: a('1628'), sultan: a('sultan agung'), raja: a('raja mataram'), ngusir: a('ngusir'), voc: a('voc'), batavia: a('batavia'),
  pasukannya: a('pasukannya'), n10: a('10 ribu'), lawannya: a('lawannya'), kurang: a('kurang'), seribu: a('seribu'), ngumpet: a('ngumpet'), tembok: a('tembok'),
  harusnya: a('harusnya'), gampang: a('gampang'), kan: a('kan'), tapi1: a('tapi dia'), kalah: a('kalah'), dua: a('dua kali'), kenapa: a('kenapa'),
  masalah1: a('masalahnya bukan'), bukan1: a('bukan di'), pedang: a('pedang'), masalah2: a('masalahnya di'), perut: a('perut'),
  dari: a('dari pusat'), jaraknya: a('jaraknya'), n500: a('500'), jalan: a('jalan kaki'), sambil: a('sambil'), beras1: a('beras'),
  agustus: a('agustus'), kapal: a('kapal-kapal'), datang: a('datang'), ternak: a('ternak'), beras2: a('beras', 1), puluhan: a('puluhan'), kelapa: a('kelapa'),
  benteng: a('benteng hollandia'), hollandia: a('hollandia'), diserbu: a('diserbu'),
  konon: a('konon'), mesiu: a('mesiu'), habis1: a('habis'), penjaganya: a('penjaganya'), ngelempar: a('ngelempar'), tahi1: a('tahi'), iya: a('iya'), tahi2: a('tahi', 1),
  tapi2: a('tapi yang'), mundur: a('mundur'), bukanItu: a('bukan itu'), desember: a('desember'), perbekalan: a('perbekalannya'), habis2: a('habis', 1),
  pulang: a('pulang'), kosong: a('kosong'),
  sultan2: a('sultan agung', 1), belajar: a('belajar'), n1629: a('1629'), siapin: a('siapin'), lumbung: a('lumbung beras'), sepanjang: a('sepanjang'),
  tegal: a('tegal'), cirebon: a('cirebon'), pasukan2: a('pasukan keduanya'), besar: a('besar'), n14: a('14.000'),
  tapi3: a('tapi voc'), mata: a('mata-mata'), ketahuan: a('ketahuan'), dibakar: a('dibakar'),
  tanpa: a('tanpa'), kelaparan: a('kelaparan'), malaria: a('malaria'), kolera1: a('kolera'), menyerang: a('menyerang'),
  dalam: a('di dalam'), wabah: a('wabah'), gubernur: a('gubernur'), coen: a('coen'), meninggal: a('meninggal'), september: a('september'), diduga: a('diduga'), kolera2: a('kolera', 1),
  terus: a('terus'), menang: a('menang'), bertahan: a('bertahan'), pelajaran: a('pelajarannya'),
  tentara: a('tentara'), banyak: a('banyak'), raja2: a('raja bisa'), hebat: a('hebat'), tapi4: a('tapi kalau'), lumbungnya: a('lumbungnya kebakar'), kebakar: a('kebakar'),
  perang: a('perang selesai'),
};

const PAGES: CaptionPage[] = pagesFor(C.words, 3, 16);
const HOT: Hot = {
  '1628': BB.gold, sultan: BB.gold, agung: BB.gold, voc: '#F28C3C', batavia: '#F28C3C', '10': BB.gold, seribu: '#F28C3C', kalah: BB.red, kali: BB.red,
  perut: BB.red, '500': BB.gold, km: BB.gold, kilometer: BB.gold, beras: BB.gold, kelapa: BB.gold, hollandia: '#F28C3C', mesiu: BB.red, tahi: '#B07A44',
  desember: BB.red, kosong: BB.red, '1629': BB.gold, lumbung: BB.gold, tegal: BB.gold, cirebon: BB.gold, '14000': BB.gold, dibakar: BB.red,
  kelaparan: BB.red, malaria: '#9BD07A', kolera: '#9BD07A', coen: '#F28C3C', meninggal: BB.red, menang: BB.gold, bertahan: '#F28C3C', lumbungnya: BB.gold, kebakar: BB.red, selesai: BB.red,
};


// ---------- cast ----------
const AGUNG: Outfit = {
  garb: 'royal', col: '#24315C', colSh: '#18213F', sleeve: '#24315C', kain: '#8C5A32', kainSh: '#6E4426', motif: '#E7C48C', hat: 'kuluk',
  beard: 'mustache', hairCol: '#2A1E18', keris: true, boot: '#3A2A20',
};
const MAT = (col = '#3F5E3B', colSh = '#2E472C', kain = '#7A4E2E', kainSh = '#5E3A20', belt = BB.red): Outfit => ({
  garb: 'jawa', col, colSh, kain, kainSh, motif: '#D9B47A', hat: 'blangkon', belt, boot: BB.head,
});
const MATS = [MAT(), MAT('#5E4A7A', '#46375C', '#6E4A2C', '#523620', BB.gold), MAT('#7A4A30', '#5C3622', '#3E4E6A', '#2E3A50'), MAT('#2F5A66', '#22444D', '#8A5A32', '#6C4426', BB.gold)];
const VOCS: Outfit = {garb: 'doublet', col: '#C9A46A', colSh: '#A8844C', collar: 'band', bandolier: true, hat: 'morion', pants: '#3A3A48', boot: '#2A2420'};
const SPY: Outfit = {garb: 'doublet', col: '#3A3440', colSh: '#2A2530', collar: 'band', hat: 'dutch', cape: '#2A2530', pants: '#2A2530', boot: '#1E1A22', beard: 'mustache', hairCol: '#6B4A33'};
const COEN: Outfit = {garb: 'doublet', col: '#26262C', colSh: '#18181C', collar: 'ruff', beard: 'goatee', hat: 'hair', hairCol: '#5A4030', pants: '#26262C', boot: '#18181C'};
const SICK: Outfit[] = MATS.map((o) => ({...o, head: '#E6F0D2', headSh: '#C9DDB0'}));

// ---------- shared scenery ----------
const cam = (pose: Pose, children: React.ReactNode) => (
  <g transform={`translate(540 960) rotate(${pose.r}) scale(${pose.s}) translate(${-pose.x} ${-pose.y})`}>{children}</g>
);
const clouds = (t: number, list: number[][], drift = 9) =>
  list.map(([x, y, s], i) => <Cloud key={i} x={x + ((t * drift * (1 + i * 0.15)) % 2400) - 300} y={y} s={s} />);
const soldiers = (t: number, xs: number[], y: number, s: number, seed: number, extra: (i: number) => Partial<React.ComponentProps<typeof Tokoh>> = () => ({})) =>
  xs.map((x, i) => (
    <Tokoh key={i} t={t} x={x} y={y} s={s} o={MATS[(i + seed) % 4]} seed={seed + i} holdR={<Spear sw={7 / s} />} armR={12} {...extra(i)} />
  ));
/** Flat tag label (e.g. MALARIA) that pops with overshoot. */
/** Belly rumble zigzags around a point. */
const Rumble: React.FC<{t: number; at: number; x: number; y: number; s?: number}> = ({t, at, x, y, s = 1}) => {
  const k = t - at;
  if (k < 0 || k > 1.6) return null;
  const q = Math.sin(Math.min(1, k / 1.6) * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * q})`}>
      {[-1, 1].map((sd) => [0, 1].map((j) => (
        <path key={`${sd}${j}`} d={`M ${sd * (110 + j * 40)} ${-40 + j * 30} l ${sd * 16} 14 l ${-sd * 16} 14 l ${sd * 16} 14`} stroke={K} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${Math.sin(t * 40) * 4} 0)`} />
      )))}
    </g>
  );
};
const xMark = (cx: number, cy: number, r: number, q: number) =>
  q > 0 ? (
    <g transform={`translate(${cx} ${cy}) scale(${pb(q, 0, 1)})`}>
      <path d={`M ${-r} ${-r} L ${r} ${r} M ${r} ${-r} L ${-r} ${r}`} stroke={K} strokeWidth={46} strokeLinecap="round" />
      <path d={`M ${-r} ${-r} L ${r} ${r} M ${r} ${-r} L ${-r} ${r}`} stroke={BB.red} strokeWidth={30} strokeLinecap="round" />
    </g>
  ) : null;

// ================= scenes =================
const S1Throne: React.FC<{t: number}> = ({t}) => {
  const pose = camera(t, {x: 540, y: 1000, s: 1.06, r: 0}, [{from: 0, to: 4.6, s: 1.0, y: 980}]);
  return cam(pose, (
    <g>
      <JogloHall floor={1520} />
      <g transform="translate(150 1520)"><Umbul t={t} h={760} seed={1} /></g>
      <g transform="translate(930 1520)"><Umbul t={t} h={760} seed={3} col={BB.red} col2={BB.gold} /></g>
      <g transform="translate(540 1500) scale(0.95)"><Throne /></g>
      <Tokoh t={t} x={540} y={1560} s={1.0} o={AGUNG} seed={2} mood={t > T.ngusir ? 'angry' : 'smug'} armR={lerp(10, 112, pio(t, T.ngusir - 0.3, T.ngusir + 0.1))}
        armL={10} lx={t > T.ngusir ? 0.8 : 0} talk={0} />
      {[0, 1, 2].map((i) => <Tokoh key={i} t={t} x={[90, 990, 870][i]} y={1760} s={0.62} o={MATS[i]} seed={20 + i} holdR={<Spear sw={7 / 0.62} />} armR={12} mood="neutral" />)}
    </g>
  ));
};
const MAP_X = 40, MAP_Y = 760, MAP_S = 0.85;
const mapPt = (pt: [number, number], mx = MAP_X, my = MAP_Y, ms = MAP_S): [number, number] => [mx + pt[0] * ms, my + pt[1] * ms];
const Table: React.FC = () => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#8A5A34" />
    {Array.from({length: 9}, (_, i) => <rect key={i} x={-200} y={i * 240} width={1480} height={10} fill="#6E4426" />)}
  </g>
);
const S2Map: React.FC<{t: number}> = ({t}) => {
  const arrow = pio(t, T.ngusir, T.batavia + 0.2);
  const [mx, my] = mapPt(PLACES.mataram), [bx, by] = mapPt(PLACES.batavia);
  const cx = (mx + bx) / 2, cy = Math.min(my, by) - 260;
  const d = `M ${mx} ${my - 40} Q ${cx} ${cy} ${bx + 20} ${by - 60}`;
  return (
    <g>
      <Table />
      <g transform={`translate(${MAP_X} ${MAP_Y}) scale(${MAP_S})`}><JavaMap t={t} /></g>
      <g transform={`translate(${mx} ${my})`}><Pin q={p(t, T.ngusir - 0.45, T.ngusir - 0.1)} label="MATARAM" col={BB.gold} below /></g>
      <g transform={`translate(${bx} ${by})`}><Pin q={p(t, T.voc - 0.05, T.voc + 0.3)} label="BATAVIA" col="#F28C3C" /></g>
      {t > T.voc && <g transform={`translate(${bx + 70} ${by - 120}) scale(${0.42 * pb(t, T.voc, T.voc + 0.3)})`}><FlagVOC t={t} pole={300} /></g>}
      {arrow > 0 && (
        <g>
          <path d={d} pathLength={1} strokeDasharray={`${arrow} 2`} stroke={K} strokeWidth={34} fill="none" strokeLinecap="round" />
          <path d={d} pathLength={1} strokeDasharray={`${arrow} 2`} stroke={BB.red} strokeWidth={20} fill="none" strokeLinecap="round" />
          {arrow > 0.97 && <path d={`M ${bx + 6} ${by - 40} l -10 -64 l 58 30 Z`} fill={BB.red} stroke={K} strokeWidth={7} strokeLinejoin="round" />}
        </g>
      )}
      <Tokoh t={t} x={250} y={1830} s={0.82} o={AGUNG} seed={2} mood="angry" armR={140} lx={-0.5} ly={-0.6} />
      <Tokoh t={t} x={860} y={1830} s={0.7} o={VOCS} seed={30} mood={t > T.batavia ? 'scared' : 'neutral'} holdR={<Musket sw={7 / 0.7} />} armR={20} sweat={t > T.batavia} lx={-0.6} />
    </g>
  );
};
const S3Army: React.FC<{t: number; at: number; big?: boolean; plateAt: number; plate: string}> = ({t, at, big, plateAt, plate}) => {
  const pose = camera(t, {x: 540, y: 1100, s: 1.18, r: 0}, [{from: at, to: at + 1.6, s: 1.0, y: 1060}, ...(big ? [{from: T.besar - 0.1, to: T.n14, s: 0.86, y: 1110}] : [])]);
  return cam(pose, (
    <g>
      <Field t={t} ground={1060} seed={big ? 11 : 1} />
      <ArmyFar t={t} y0={1100} rows={big ? 9 : 6} s0={0.12} ds={0.02} dy={38} x0={-500} x1={1600} seed={big ? 7 : 3} />
      {[[-80, 1350], [300, 1330], [780, 1350], [1160, 1340]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Umbul t={t} h={560} seed={i} col={i % 2 ? BB.red : BB.gold} col2={i % 2 ? BB.gold : BB.red} /></g>)}
      {soldiers(t, [-100, 120, 340, 560, 780, 1000, 1220], 1480, 0.42, 3)}
      {soldiers(t, [20, 290, 560, 830, 1100], 1720, 0.55, 5, (i) => ({mood: i === 2 ? 'grin' : 'proud'}))}
      <Plate t={t} at={plateAt} x={540} y={pose.y - 960 / pose.s + 480 / pose.s} big={plate} small="PRAJURIT MATARAM" s={1 / pose.s} />
    </g>
  ));
};
const S4Fort: React.FC<{t: number}> = ({t}) => {
  const duck = p(t, T.ngumpet, T.ngumpet + 0.25);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill={BB.sky} />
      {clouds(t, [[100, 260, 0.8], [800, 380, 0.9]])}
      <g transform="translate(820 1000)"><FlagVOC t={t} pole={420} /></g>
      {[230, 470, 700, 930].map((x, i) => {
        const peek = pb(t, T.lawannya + i * 0.1, T.lawannya + 0.3 + i * 0.1);
        return (
          <Tokoh key={i} t={t} x={x} y={1260 + (1 - peek) * 260 + duck * 300} s={0.5} o={VOCS} seed={30 + i} mood={t > T.kurang ? 'scared' : 'neutral'}
            holdR={<Musket sw={7 / 0.5} />} armR={18} sweat={t > T.seribu} lx={(i - 1.5) * 0.3} />
        );
      })}
      <FortWall x0={-100} x1={1180} top={1100} bottom={1700} />
      <rect x={-200} y={1700} width={1480} height={400} fill={BB.road} />
      <Tufts x0={-100} x1={1180} y={1720} n={14} seed={9} col={BB.dirtSh} />
      <Plate t={t} at={T.kurang - 0.05} x={540} y={520} big="< 1.000" small="ORANG VOC" col="#F28C3C" />
      <QMark t={t} at={T.lawannya} out={T.kurang - 0.1} x={540} y={600} s={1.1} />
    </g>
  );
};
const S5Smug: React.FC<{t: number}> = ({t}) => {
  const lost = t > T.kalah;
  const sh = punch(t, [T.kalah, T.dua], 14, 0.3);
  const mood: Mood = t > T.kenapa ? 'scared' : lost ? 'shock' : 'smug';
  return (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <rect x={-200} y={-200} width={1480} height={2400} fill={lost ? '#3B3350' : BB.gold} />
      <Rays cx={540} cy={1100} r={1800} n={16} rot={t * 0.15} col={lost ? '#463D5E' : '#F9D468'} />
      <Tokoh t={t} x={540} y={1780} s={1.3} o={AGUNG} seed={2} mood={mood} talk={t > T.harusnya && t < T.harusnya + 0.5 ? Math.abs(Math.sin(t * 14)) : 0}
        armR={t > T.gampang && t < T.kalah ? 70 + Math.sin(t * 10) * 14 : t > T.kenapa ? 160 : 12} armL={lost && t < T.kenapa ? 40 : 10} sweat={lost} ly={lost ? 0 : -0.3} headTilt={t > T.kenapa ? 8 : 0} />
      {t > T.gampang && t < T.kalah && (
        <g transform="translate(870 980)">
          <Tokoh t={t} x={0} y={0} s={0.28} o={VOCS} seed={33} mood="scared" holdR={<Musket sw={7 / 0.28} />} armR={18} />
        </g>
      )}
      <Stamp t={t} at={T.kalah} x={540} y={520} text="KALAH" size={160} rot={-8} />
      <Stamp t={t} at={T.dua} x={860} y={760} text="2X" size={120} rot={12} w={260} />
      {t > T.kenapa && [0, 1, 2].map((i) => <QMark key={i} t={t} at={T.kenapa + i * 0.12} out={99} x={[300, 780, 540][i]} y={[880, 860, 760][i]} s={[0.8, 0.9, 1.1][i]} col={i === 1 ? BB.red : BB.gold} />)}
    </g>
  );
};
const S6Perut: React.FC<{t: number}> = ({t}) => {
  const hungry = t > T.masalah2 + 0.3;
  const growl = t > T.perut - 0.05;
  const sh = punch(t, [T.perut], 10, 0.4);
  return (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <Field t={t} ground={1300} seed={5} />
      <Tokoh t={t} x={540} y={1800} s={1.25} o={MATS[0]} seed={4} mood={growl ? 'sad' : hungry ? 'neutral' : 'angry'} armR={hungry ? lerp(150, 30, p(t, T.masalah2, T.masalah2 + 0.4)) : 150}
        holdR={<Keris sw={7 / 1.25} />} armL={growl ? 26 : 10} sweat={growl} ly={growl ? 0.8 : 0} tear={growl ? p(t, T.perut + 0.4, T.perut + 0.9) : 0} />
      {xMark(830, 900, 110, p(t, T.pedang, T.pedang + 0.25) * (1 - p(t, T.masalah2 + 0.2, T.masalah2 + 0.4)))}
      <Rumble t={t} at={T.perut} x={540} y={1490} s={1.2} />
      {growl && <QMark t={t} at={T.perut + 0.05} out={99} x={830} y={1180} s={0.7} col={BB.red} text="KRUUK!" />}
    </g>
  );
};
/** Point along ROUTE (polyline) at fraction k, map-local. */
const routeAt = (k: number): [number, number] => {
  const segs = ROUTE.slice(1).map((pt, i) => Math.hypot(pt[0] - ROUTE[i][0], pt[1] - ROUTE[i][1]));
  const total = segs.reduce((x, y) => x + y, 0);
  let d = k * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]) { const q = d / segs[i]; return [lerp(ROUTE[i][0], ROUTE[i + 1][0], q), lerp(ROUTE[i][1], ROUTE[i + 1][1], q)]; }
    d -= segs[i];
  }
  return ROUTE[ROUTE.length - 1];
};
const S7Route: React.FC<{t: number}> = ({t}) => {
  const mx = 30, my = 820, ms = 0.95;
  const route = pio(t, T.dari + 0.1, T.n500 - 0.1);
  const [hx, hy] = routeAt(route);
  return (
    <g>
      <Table />
      <g transform={`translate(${mx} ${my}) scale(${ms})`}>
        <JavaMap t={t} route={route} />
        <g transform={`translate(${PLACES.mataram[0]} ${PLACES.mataram[1]})`}><Pin q={1} label="MATARAM" col={BB.gold} below /></g>
        <g transform={`translate(${PLACES.batavia[0]} ${PLACES.batavia[1]})`}><Pin q={p(t, T.dari + 0.3, T.dari + 0.6)} label="BATAVIA" col="#F28C3C" /></g>
        {route > 0 && route < 1 && (
          <g transform={`translate(${hx} ${hy - 30 + Math.abs(Math.sin(t * 12)) * -10})`}>
            <Tokoh t={t} x={0} y={0} s={0.2} o={MATS[0]} seed={5} legs={Math.sin(t * 20) * 25} onHead={<Sack r={70} sw={7 / 0.2} />} armR={158} armL={158} sweat />
          </g>
        )}
      </g>
      <Plate t={t} at={T.n500 - 0.05} x={540} y={480} big="±500 KM" small="JALAN KAKI" />
    </g>
  );
};
const S8March: React.FC<{t: number}> = ({t}) => {
  const scroll = (t - T.jalan) * 260;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill={BB.sky} />
      {clouds(t, [[100, 300, 0.8], [700, 220, 0.7]], 30)}
      <g transform={`translate(${(scroll * 0.2) % 600} 0)`}><Hills y={1180} amp={140} col={BB.hillFar} seed={41} x0={-1400} x1={2400} /></g>
      <g transform={`translate(${(scroll * 0.5) % 520} 0)`}>
        <Hills y={1300} amp={80} col={BB.hillMid} seed={43} x0={-1400} x1={2400} />
        {[-400, 120, 640].map((x, i) => <Cypress key={i} x={x} y={1290} h={300} col={BB.cypress} sh="#4E8746" />)}
      </g>
      <rect x={-200} y={1320} width={1480} height={800} fill={BB.grass} />
      <rect x={-200} y={1560} width={1480} height={200} fill={BB.road} />
      <g transform={`translate(${scroll % 300} 0)`}><Tufts x0={-600} x1={1400} y={1360} n={22} seed={3} /></g>
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 150 + i * 200 + Math.sin(t * 2 + i) * 6;
        const walk = Math.sin(t * 11 + i * 1.3);
        return (
          <Tokoh key={i} t={t} x={x} y={1700 + Math.abs(walk) * -10} s={0.62} o={MATS[i % 4]} seed={40 + i} legs={walk * 26} lean={-4} mood={t > T.sambil ? 'sad' : 'neutral'}
            onHead={<Sack r={70} label={i === 2 ? 'BERAS' : undefined} sw={7 / 0.62} />} armR={158} armL={158 + walk * 6} sweat lx={-0.6} />
        );
      })}
      <Dust t={t} trail={Array.from({length: 14}, (_, i) => ({at: T.jalan - 0.2 + i * 0.2, x: 150 + (i % 5) * 200 + 60, y: 1700}))} r={22} />
    </g>
  );
};
const SHIPS = [{x: 300, y: 1260, s: 0.9, seed: 1}, {x: 800, y: 1220, s: 0.72, seed: 2}];
const S9Ships: React.FC<{t: number}> = ({t}) => {
  const arrive = pio(t, T.agustus - 0.1, T.kapal + 0.3);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill={BB.sky} />
      {clouds(t, [[60, 520, 0.8], [800, 600, 0.6]])}
      <Sea t={t} y={1150} />
      {SHIPS.map((sp, i) => (
        <g key={i} transform={`translate(${sp.x + (1 - arrive) * (900 + i * 300)} ${sp.y}) scale(${sp.s})`}><Jong t={t} seed={sp.seed} sail={i ? '#E3C9A0' : '#EAD9B4'} /></g>
      ))}
      <path d="M -200 1460 Q 300 1400 1280 1450 L 1280 2200 L -200 2200 Z" fill="#EBD3A0" />
      <path d="M -200 1460 Q 300 1400 1280 1450" stroke="#D8BC84" strokeWidth={14} fill="none" />
      {t > T.ternak - 0.15 && <g transform={`translate(240 ${lerp(1180, 1720, p(t, T.ternak - 0.15, T.ternak + 0.1, (k) => k * k))}) scale(0.8)`}><Cow t={t} /></g>}
      {[0, 1, 2].map((i) => t > T.beras2 - 0.1 + i * 0.08 && (
        <g key={i} transform={`translate(${520 + i * 90} ${lerp(1200, 1730 - (i === 1 ? 70 : 0), p(t, T.beras2 - 0.1 + i * 0.08, T.beras2 + 0.15 + i * 0.08, (k) => k * k))})`}>
          <Sack r={56} label={i === 1 ? 'BERAS' : undefined} />
        </g>
      ))}
      <g transform="translate(880 1790)"><CoconutPile rows={5} r={30} q={p(t, T.puluhan - 0.05, T.kelapa + 0.2)} /></g>
      <Title t={t} at={T.agustus} x={540} y={330} text="AGUSTUS 1628" size={120} col="#fff" rot={-2} />
      <Plate t={t} at={T.kelapa} x={540} y={560} big="26.000" small="KELAPA" s={0.9} />
    </g>
  );
};
const LADDERS = [{x: 220, climbs: [0.3, 0.75]}, {x: 560, climbs: [0.55]}, {x: 880, climbs: [0.2, 0.62]}];
const S10Assault: React.FC<{t: number}> = ({t}) => {
  const k0 = t - T.benteng;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#F2C98A" />
      <Rays cx={540} cy={500} r={1600} n={14} rot={t * 0.1} col="#F6D7A4" />
      {[150, 440, 720, 980].map((x, i) => {
        const fire = ((t * 0.9 + i * 0.37) % 1.2) / 1.2;
        return <Tokoh key={i} t={t} x={x} y={1010} s={0.42} o={VOCS} seed={50 + i} mood="angry" holdR={<Musket sw={7 / 0.42} fire={fire} />} holdRRot={-30} armR={60} />;
      })}
      <FortWall x0={-100} x1={1180} top={880} bottom={1600} />
      <g transform="translate(980 760)"><FlagVOC t={t} pole={300} w={200} h={130} /></g>
      <rect x={-200} y={1600} width={1480} height={600} fill={BB.road} />
      {LADDERS.map((l, i) => (
        <g key={i}>
          <g transform={`translate(${l.x} 1640) rotate(${(i - 1) * 4})`}><Ladder h={820} /></g>
          {l.climbs.map((c, j) => {
            const climb = (c + Math.max(0, k0) * 0.08) % 1;
            const y = lerp(1640, 960, climb);
            return <Tokoh key={j} t={t} x={l.x + (i - 1) * 4 * (1640 - y) * 0.017} y={y + 40} s={0.42} o={MATS[(i + j) % 4]} seed={60 + i * 3 + j} mood="angry" armL={150 + Math.sin(t * 9 + j) * 12} armR={150 + Math.cos(t * 9 + j) * 12} legs={Math.sin(t * 9 + i) * 20} holdR={<Keris sw={7 / 0.42} />} />;
          })}
        </g>
      ))}
      {soldiers(t, [100, 400, 700, 990], 1880, 0.5, 2, (i) => ({mood: 'angry' as Mood, armR: 150, legs: Math.sin(t * 10 + i) * 22, lean: -6}))}
      <Ribbon t={t} at={T.hollandia} x={540} y={330} text="BENTENG HOLLANDIA" size={70} />
    </g>
  );
};
const POOP_FROM: [number, number] = [700, 820];
const CLIMBER = {x: 610, y: 2420, s: 0.95};
const S11Tahi: React.FC<{t: number}> = ({t}) => {
  const pose = camera(t, {x: 540, y: 960, s: 1, r: 0}, [
    {from: T.ngelempar + 0.15, to: T.tahi1 + 0.45, y: 2030},
    {from: T.iya - 0.1, to: T.iya + 0.4, x: 600, y: 2000, s: 1.3},
  ]);
  const dry = t > T.habis1;
  const lift = p(t, T.penjaganya, T.penjaganya + 0.35);
  const tilt = p(t, T.ngelempar, T.ngelempar + 0.2);
  const fallK = p(t, T.ngelempar + 0.15, T.tahi1 + 0.5, (k) => k * k);
  const headTop = CLIMBER.y - CLIMBER.s * 500;
  const hit = t > T.tahi1 + 0.5;
  const sh = punch(t, [T.tahi1 + 0.5], 12, 0.3);
  return cam(pose, (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <rect x={-3000} y={-3000} width={7000} height={7000} fill={BB.sky} />
      {clouds(t, [[80, 260, 0.8], [760, 360, 0.9]])}
      <g transform="translate(860 520)"><FlagVOC t={t} pole={380} w={200} h={130} /></g>
      <Tokoh t={t} x={560} y={1100} s={1.0} o={VOCS} seed={31} mood={hit ? 'grin' : dry ? 'shock' : t > T.mesiu ? 'neutral' : 'neutral'} lx={t < T.habis1 ? -0.9 : 0.2} ly={t < T.habis1 ? 0.7 : 0}
        armL={t > T.mesiu && t < T.penjaganya ? 50 : 10} armR={lerp(14, 160, lift)} holdR={t > T.penjaganya ? (
          <g transform={`rotate(${tilt * 120})`}><g transform="translate(0 40)"><Bucket sw={7} /></g></g>
        ) : undefined} sweat={dry && !hit} />
      <FortWall x0={-600} x1={1700} top={1000} bottom={3200} seed={7} />
      <g transform={`translate(250 1130)`}>
        <Barrel label="MESIU" tip={dry ? -12 * pb(t, T.habis1, T.habis1 + 0.3) : 0} empty={dry} />
      </g>
      {dry && <QMark t={t} at={T.habis1 + 0.05} out={T.ngelempar} x={250} y={880} s={0.7} col="#fff" text="KOSONG" />}
      <g transform={`translate(${CLIMBER.x} 3200)`}><Ladder h={1300} w={110} /></g>
      <Tokoh t={t} x={CLIMBER.x} y={CLIMBER.y} s={CLIMBER.s} o={MATS[1]} seed={62} mood={hit ? 'scared' : 'angry'} armL={150} armR={hit ? 160 : 150} legs={hit ? 0 : Math.sin(t * 8) * 16}
        ly={hit ? -1 : -0.8} sweat={hit} holdR={<Keris sw={7 / CLIMBER.s} />} />
      {fallK > 0 && !hit && [0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${lerp(POOP_FROM[0], CLIMBER.x + (i - 1) * 50, fallK)} ${lerp(POOP_FROM[1], headTop - 10 - i * 30, fallK)}) rotate(${fallK * 260 + i * 40})`}>
          <Poop s={0.7 - i * 0.12} />
        </g>
      ))}
      {hit && (
        <g>
          <g transform={`translate(${CLIMBER.x} ${headTop + 8})`}><Poop s={1.05} face={t > T.iya} /></g>
          <Stink t={t} x={CLIMBER.x} y={headTop - 110} s={1.1} />
          {[0, 1, 2].map((i) => <Fly key={i} t={t} cx={CLIMBER.x + (i - 1) * 90} cy={headTop - 150} r={70} seed={i + 1} />)}
          {[0, 1, 2, 3, 4].map((i) => {
            const k = Math.min(1, (t - T.tahi1 - 0.5) / 0.35);
            const ang = -Math.PI * (0.1 + i * 0.2);
            return <circle key={i} cx={CLIMBER.x + Math.cos(ang) * 150 * k} cy={headTop + Math.sin(ang) * 110 * k} r={16 * (1 - k * 0.6)} fill="#8A5A2E" stroke={K} strokeWidth={5} />;
          })}
        </g>
      )}
    </g>
  ));
};
const S12Retreat: React.FC<{t: number}> = ({t}) => {
  const leave = pio(t, T.pulang - 0.1, END);
  const flat = p(t, T.perbekalan, T.habis2 + 0.3);
  return (
    <g>
      <Field t={t} ground={1260} sky="#B9CCD6" grass="#8DAF6E" seed={21} />
      <g transform="translate(800 640)"><g transform={`rotate(${Math.sin(t * 2) * 3}) scale(${pb(t, T.desember - 0.1, T.desember + 0.25)})`}><Calendar month="DESEMBER" year="1628" /></g></g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${130 + i * 110} 1480) scale(1 ${lerp(1, 0.35, flat)})`}><Sack r={70} label={i === 1 ? 'BERAS' : undefined} /></g>
      ))}
      <g transform="translate(900 1520) scale(0.8)"><Kendil empty={flat > 0.5} /></g>
      {flat > 0.6 && <Fly t={t} cx={900} cy={1300} r={60} seed={3} />}
      {[0, 1, 2].map((i) => {
        const walk = t > T.pulang ? Math.sin(t * 10 + i) : 0;
        return (
          <Tokoh key={i} t={t} x={280 + i * 260 - leave * 1300} y={1720 + Math.abs(walk) * -8} s={0.78} o={MATS[i + 1]} seed={70 + i} mood={t > T.desember ? 'sad' : 'neutral'}
            holdR={<Spear sw={7 / 0.78} />} armR={10} armL={t > T.kosong - 0.2 ? 28 : 8} legs={walk * 24} lean={t > T.pulang ? -6 : 0} ly={0.6} tear={t > T.kosong ? p(t, T.kosong, T.kosong + 0.5) : 0} />
        );
      })}
      <Rumble t={t} at={T.kosong - 0.05} x={540 - leave * 1300} y={1560} />
    </g>
  );
};
const S13Plan: React.FC<{t: number}> = ({t}) => {
  const mx = 30, my = 760, ms = 0.95;
  return (
    <g>
      <Table />
      <g transform={`translate(${mx} ${my}) scale(${ms})`}>
        <JavaMap t={t} route={1} />
        <g transform={`translate(${PLACES.mataram[0]} ${PLACES.mataram[1]})`}><Pin q={1} label="MATARAM" col={BB.gold} below size={40} /></g>
        <g transform={`translate(${PLACES.batavia[0]} ${PLACES.batavia[1]})`}><Pin q={1} label="BATAVIA" col="#F28C3C" size={40} /></g>
        {[{at: T.tegal, pt: PLACES.tegal, label: 'TEGAL', below: true, dx: 46}, {at: T.cirebon, pt: PLACES.cirebon, label: 'CIREBON', below: false, dx: -46}].map((d, i) => (
          <g key={i} transform={`translate(${d.pt[0]} ${d.pt[1]})`}>
            <g transform={`translate(${d.dx} ${d.below ? -10 : 40}) scale(${0.16 * pb(t, d.at - 0.05, d.at + 0.25)})`}><Lumbung /></g>
            <Pin q={p(t, d.at, d.at + 0.2)} label={d.label} col={BB.green} below={d.below} size={40} />
          </g>
        ))}
      </g>
      {t > T.lumbung - 0.1 && t < T.tegal - 0.1 && (
        <g transform={`translate(540 ${640}) scale(${0.62 * pb(t, T.lumbung - 0.1, T.lumbung + 0.2)})`}><Lumbung /></g>
      )}
      <Tokoh t={t} x={250} y={1930} s={0.82} o={AGUNG} seed={2} mood={t > T.belajar ? 'proud' : 'neutral'} armR={t > T.siapin ? 140 : 20} lx={0.5} ly={-0.6} />
      <QMark t={t} at={T.belajar} out={T.n1629 - 0.1} x={420} y={1360} s={0.9} text="!" />
      <Title t={t} at={T.n1629 - 0.05} x={540} y={330} text="1629" size={190} col={BB.gold} />
    </g>
  );
};
const S14Burn: React.FC<{t: number}> = ({t}) => {
  const peek = pb(t, T.mata - 0.1, T.mata + 0.25);
  const throwK = p(t, T.dibakar - 0.45, T.dibakar);
  const fire = p(t, T.dibakar, T.dibakar + 0.6);
  const sh = punch(t, [T.dibakar], 10, 0.35);
  return (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <Night ground={1560} />
      <g transform="translate(600 1600)"><Lumbung burnt={p(t, T.dibakar + 1.5, T.dibakar + 2.5)} /></g>
      {fire > 0 && (
        <g>
          <Smoke t={t} x={600} y={900} n={7} r={80} rise={700} col="#4C4858" />
          <g transform="translate(600 1260)"><Flames t={t} w={420} h={420} q={fire} seed={2} /></g>
          <g transform="translate(600 1600)"><Flames t={t} w={300} h={180} q={fire} seed={5} /></g>
        </g>
      )}
      <Tokoh t={t} x={200} y={1820 - peek * 160} s={0.8} o={SPY} seed={80} flip mood={t > T.dibakar ? 'grin' : t > T.ketahuan ? 'smug' : 'neutral'} lx={-0.8} ly={-0.4}
        armR={t < T.ketahuan + 0.3 ? 100 : t < T.dibakar - 0.45 ? lerp(100, 150, p(t, T.ketahuan + 0.3, T.ketahuan + 0.6)) : lerp(150, 60, throwK)}
        holdR={t < T.ketahuan + 0.3 ? <Spyglass sw={7 / 0.8} /> : t < T.dibakar - 0.45 ? <TorchHeld t={t} sw={7 / 0.8} /> : undefined} holdRRot={t < T.ketahuan + 0.3 ? 60 : 0} />
      {t > T.dibakar - 0.45 && t < T.dibakar && (
        <g transform={`translate(${lerp(260, 560, throwK)} ${lerp(1480, 1300, throwK) - Math.sin(throwK * Math.PI) * 300}) rotate(${throwK * 300}) scale(0.8)`}><TorchHeld t={t} sw={7 / 0.8} /></g>
      )}
      {/* bush in front of the spy */}
      <g>
        {[[60, 1640, 120], [190, 1600, 140], [320, 1650, 110]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#24412F" />)}
        {[[120, 1580, 70], [250, 1550, 80]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#2F5440" />)}
      </g>
      <QMark t={t} at={T.ketahuan} out={T.dibakar - 0.2} x={600} y={780} s={1.2} col={BB.red} text="!" />
      <Title t={t} at={T.dibakar + 0.02} x={540} y={360} text="DIBAKAR." size={170} col={BB.flame} />
    </g>
  );
};
const S15Sick: React.FC<{t: number}> = ({t}) => {
  const sick = t > T.kolera1;
  return (
    <g>
      <Field t={t} ground={1240} sky="#E9B783" grass="#9AA86A" seed={31} />
      <g transform="translate(860 1500) scale(0.7)"><Kendil empty /></g>
      {[0, 1, 2].map((i) => (
        <Tokoh key={i} t={t} x={200 + i * 300} y={1760} s={0.72} sy={0.94} o={sick ? SICK[i] : MATS[i]} seed={90 + i} mood={sick ? 'scared' : 'sad'} lean={(i - 1) * 6}
          armL={22} armR={22} ly={0.8} sweat={sick} tear={p(t, T.kelaparan, T.kelaparan + 0.6)} headTilt={(i - 1) * -8} />
      ))}
      <Rumble t={t} at={T.kelaparan} x={500} y={1580} />
      {t > T.malaria - 0.1 && Array.from({length: 6}, (_, i) => {
        const k = t - T.malaria + i * 0.3;
        const x = 540 + Math.sin(k * 2.3 + i * 2) * 420, y = 1100 + Math.cos(k * 1.7 + i) * 260;
        return <Mosquito key={i} t={t} x={x} y={y} s={1.1} seed={i} flip={Math.cos(k * 2.3 + i * 2) < 0} />;
      })}
      <Tag t={t} at={T.malaria} x={300} y={560} text="MALARIA" col="#9BD07A" rot={-8} />
      <Tag t={t} at={T.kolera1} x={760} y={760} text="KOLERA" col="#C9E07A" rot={7} />
    </g>
  );
};
const S16Coen: React.FC<{t: number}> = ({t}) => {
  const card = pb(t, T.gubernur - 0.15, T.gubernur + 0.25);
  const dead = t > T.meninggal;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#B6CFD9" />
      {clouds(t, [[100, 260, 0.7], [800, 360, 0.8]])}
      <DutchHouses x={-120} y={1240} n={7} s={0.95} />
      <rect x={-200} y={1240} width={1480} height={140} fill="#5D97B4" />
      {Array.from({length: 4}, (_, i) => <path key={i} d={`M ${-100 + i * 320 + ((t * 30) % 320)} 1310 q 30 -14 60 0`} stroke="#8CC0D6" strokeWidth={8} fill="none" />)}
      <rect x={-200} y={1380} width={1480} height={800} fill={BB.stone} />
      {[0, 1, 2, 3].map((i) => {
        const x = ((t * 40 + i * 340) % 1500) - 200;
        return t > T.wabah - 0.2 && <Cloud key={i} x={x} y={1150 + (i % 2) * 120} s={0.6 * p(t, T.wabah - 0.2, T.wabah + 0.4)} col="#C7DFA2" sh="#A9C784" />;
      })}
      {[0, 1].map((i) => <Tokoh key={i} t={t} x={110 + i * 860} y={1800} s={0.6} o={VOCS} seed={100 + i} mood={t > T.wabah ? 'scared' : 'neutral'} holdR={<Musket sw={7 / 0.66} />} armR={14} sweat={t > T.wabah} />)}
      {card > 0.01 && (
        <g transform={`translate(540 ${lerp(-500, 820, card)}) rotate(${dead ? -4 * p(t, T.meninggal, T.meninggal + 0.4) : 0})`}>
          <g transform="translate(-200 -260)">
            <Frame w={400} h={500} />
            <defs><clipPath id="bb-coen"><rect x={0} y={0} width={400} height={500} /></clipPath></defs>
            <rect x={0} y={0} width={400} height={500} fill={dead ? '#5E6170' : '#4E6E8E'} />
            <g clipPath="url(#bb-coen)">
              <Tokoh t={t} x={200} y={760} s={1.05} o={COEN} seed={110} mood={dead ? 'sad' : 'proud'} noBlink={dead} />
            </g>
            {dead && (
              <g>
                <path d="M 260 -30 L 430 -30 L 430 140 Z" fill={K} />
                <path d="M 300 -30 L 340 -30 L 430 60 L 430 100 Z" fill="#3A3A44" />
              </g>
            )}
          </g>
          <Ribbon t={t} at={T.gubernur + 0.1} x={0} y={330} text="JAN PIETERSZOON COEN" size={48} col={dead ? '#3A3A44' : '#2F4F9A'} />
          <text x={0} y={420} textAnchor="middle" fill="#fff" stroke={K} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round" style={{fontFamily: UI, fontWeight: 900, fontSize: 40, letterSpacing: 3}}>GUBERNUR JENDERAL VOC</text>
        </g>
      )}
      <Plate t={t} at={T.september - 0.05} x={540} y={1560} big="SEP 1629" s={0.75} col="#fff" />
      <Tag t={t} at={T.diduga} x={800} y={420} text="KOLERA?" col="#C9E07A" rot={8} size={64} />
    </g>
  );
};
const S17Win: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill={BB.sky} />
    {clouds(t, [[100, 300, 0.8], [760, 420, 0.9]])}
    {[260, 540, 820].map((x, i) => (
      <Tokoh key={i} t={t} x={x} y={1170} s={0.55} o={VOCS} seed={120 + i} mood={t > T.bertahan ? 'grin' : 'scared'} holdR={<Musket sw={7 / 0.55} />}
        armR={t > T.bertahan ? 150 + Math.sin(t * 8 + i) * 10 : 18} armL={t > T.bertahan ? 140 : 10} sweat />
    ))}
    <FortWall x0={-100} x1={1180} top={1080} bottom={1700} seed={11} />
    <g transform="translate(140 920)"><FlagVOC t={t} pole={460} /></g>
    <rect x={-200} y={1700} width={1480} height={500} fill={BB.road} />
    <QMark t={t} at={T.terus} out={T.bertahan - 0.1} x={540} y={720} s={1.6} />
    <Title t={t} at={T.bertahan} x={540} y={420} text="VOC BERTAHAN" size={130} col="#F28C3C" />
  </g>
);
const S18Final: React.FC<{t: number}> = ({t}) => {
  const army = pb(t, T.tentara - 0.05, T.tentara + 0.35);
  const great = t > T.raja2;
  const burn = p(t, T.kebakar - 0.1, T.kebakar + 0.5);
  const over = t > T.perang;
  const mood: Mood = over ? 'sad' : t > T.lumbungnya ? 'shock' : great ? 'proud' : 'smug';
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill={over ? '#5A4E62' : BB.dawn} />
      <Rays cx={540} cy={900} r={1800} n={16} rot={t * 0.12} col={over ? '#655870' : '#FDEFCC'} />
      <g transform={`translate(0 ${(1 - army) * 700})`}>
        <ArmyFar t={t} y0={1180} rows={7} s0={0.13} ds={0.022} dy={40} seed={5} cheer={great && !over ? 1 : 0} />
      </g>
      {great && !over && <Rays cx={540} cy={880} r={520} n={12} rot={-t * 0.5} col={BB.gold} />}
      <Tokoh t={t} x={540} y={1640} s={1.05} o={AGUNG} seed={2} mood={mood} armR={great && t < T.tapi4 ? 150 : 14} armL={over ? 30 : 12}
        lx={t > T.lumbungnya && !over ? 0.9 : 0} sweat={t > T.lumbungnya} tear={over ? p(t, T.perang + 0.2, T.perang + 0.7) : 0} />
      <g transform="translate(900 1880) scale(0.5)">
        <Lumbung burnt={p(t, T.perang + 0.3, T.perang + 1.2)} />
        {burn > 0 && <g transform="translate(0 -340)"><Flames t={t} w={420} h={420} q={burn} seed={9} /></g>}
      </g>
      {burn > 0 && <Smoke t={t} x={900} y={1560} n={6} r={50} rise={500} col="#5C5866" />}
      <Title t={t} at={T.perang} x={540} y={400} text="PERANG" size={170} col="#fff" rot={-3} />
      <Title t={t} at={T.perang + 0.25} x={540} y={590} text="SELESAI." size={190} col={BB.red} rot={2} />
    </g>
  );
};

// ================= timeline =================
type Cut = 'cut' | 'whip' | 'drop';
const SCENES: Array<{from: number; x: Cut; C: React.FC<{t: number}>; capY: number}> = [
  {from: 0, x: 'cut', C: S1Throne, capY: 1740},
  {from: T.ngusir - 0.2, x: 'whip', C: S2Map, capY: 1250},
  {from: T.pasukannya - 0.1, x: 'drop', C: (pp) => <S3Army t={pp.t} at={T.pasukannya} plateAt={T.n10 - 0.05} plate="10.000" />, capY: 1640},
  {from: T.lawannya - 0.05, x: 'whip', C: S4Fort, capY: 1840},
  {from: T.harusnya - 0.3, x: 'cut', C: S5Smug, capY: 1860},
  {from: T.masalah1 - 0.1, x: 'whip', C: S6Perut, capY: 1860},
  {from: T.dari - 0.1, x: 'drop', C: S7Route, capY: 1560},
  {from: T.jalan - 0.1, x: 'whip', C: S8March, capY: 1860},
  {from: T.agustus - 0.12, x: 'drop', C: S9Ships, capY: 1395},
  {from: T.benteng - 0.12, x: 'whip', C: S10Assault, capY: 1460},
  {from: T.konon - 0.2, x: 'cut', C: S11Tahi, capY: 1780},
  {from: T.tapi2 - 0.1, x: 'whip', C: S12Retreat, capY: 1880},
  {from: T.sultan2 - 0.15, x: 'drop', C: S13Plan, capY: 1270},
  {from: T.pasukan2 - 0.1, x: 'whip', C: (pp) => <S3Army t={pp.t} at={T.pasukan2} big plateAt={T.n14 - 0.05} plate="14.000" />, capY: 1640},
  {from: T.tapi3 - 0.1, x: 'cut', C: S14Burn, capY: 1880},
  {from: T.tanpa - 0.1, x: 'whip', C: S15Sick, capY: 1880},
  {from: T.dalam - 0.1, x: 'drop', C: S16Coen, capY: 1860},
  {from: T.terus - 0.1, x: 'whip', C: S17Win, capY: 1840},
  {from: T.tentara - 0.15, x: 'drop', C: S18Final, capY: 1880},
];
const whipQ = (t: number, at: number) => pio(t, at - 0.12, at + 0.12);
const dropQ = (t: number, at: number) => pb(t, at - 0.14, at + 0.26);
const sceneAt = (t: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (t >= s.from - 0.06) i = k; });
  return i;
};

export const SultanAgungEpisode: React.FC = () => {
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  const pg = PAGES.find((g) => t >= g.start - 0.06 && t < g.end);
  const si = sceneAt(pg ? pg.start : t);
  return (
    <AbsoluteFill style={{backgroundColor: BB.sky}}>
      <BabadFonts />
      {!draft && <EpisodeAudio vo="audio/vo/babad.mp3" words={C.words} music="audio/music/babad.wav" bed={0.42} duck={0.15} sfx={BABAD_SFX} />}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="bb-screen"><rect x={0} y={0} width={1080} height={1920} /></clipPath></defs>
        {SCENES.map((s, i) => {
          const next = SCENES[i + 1];
          const start = i === 0 ? -1 : s.x === 'cut' ? s.from : s.from - 0.16;
          const end = next ? (next.x === 'cut' ? next.from : next.from + 0.3) : 999;
          if (t < start || t >= end) return null;
          let tx = 0, ty = 0;
          if (i > 0) {
            if (s.x === 'whip') tx = 1180 * (1 - whipQ(t, s.from));
            else if (s.x === 'drop') ty = -1960 * (1 - dropQ(t, s.from));
          }
          if (next && next.x === 'whip') tx += -1180 * whipQ(t, next.from);
          const S = s.C;
          return (
            <g key={i} transform={`translate(${tx} ${ty})`}>
              <g clipPath="url(#bb-screen)"><S t={t} /></g>
              {s.x === 'drop' && i > 0 && t < s.from + 0.3 && <rect x={0} y={1900} width={1080} height={40} fill={K} />}
            </g>
          );
        })}
        {SCENES.map((s, i) => {
          if (i === 0 || s.x !== 'whip') return null;
          const q = whipQ(t, s.from);
          if (q <= 0.02 || q >= 0.98) return null;
          return (
            <g key={`w${i}`}>
              {Array.from({length: 12}, (_, k) => (
                <path key={k} d={rp(rnd(k * 4 + i) * 700 - 100, 120 + k * 150 + rnd(k + i) * 40, (400 + rnd(k * 2 + i) * 500) * Math.sin(q * Math.PI), 16, 8)} fill="#fff" stroke={K} strokeWidth={5} />
              ))}
            </g>
          );
        })}
        <Title t={t} at={T.n1628} out={T.ngusir - 0.3} x={540} y={330} text="1628" size={200} col={BB.gold} />
        <Ribbon t={t} at={T.sultan} out={T.ngusir - 0.3} x={540} y={520} text="SULTAN AGUNG" size={70} />
        {t > T.raja && t < T.ngusir - 0.3 && (
          <text x={540} y={640} textAnchor="middle" fill="#fff" stroke={K} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round" opacity={p(t, T.raja, T.raja + 0.2)}
            style={{fontFamily: UI, fontWeight: 900, fontSize: 52, letterSpacing: 4}}>RAJA MATARAM</text>
        )}
        <Title t={t} at={T.perut - 0.02} out={T.dari - 0.25} x={540} y={360} text="PERUT." size={190} col={BB.red} />
        <Title t={t} at={T.tahi2 - 0.02} out={T.tapi2 - 0.2} x={540} y={380} text="TAHI." size={210} col="#B07A44" />
        <BabadCaption t={t} pages={PAGES} y={SCENES[si].capY} hot={HOT} size={92} />
        {t > END && <rect x={0} y={0} width={1080} height={1920} fill={K} opacity={p(t, END + 0.2, END + 1.1)} />}
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════ SFX (BABAD set) ═════════════
const s = (t: number, name: string, vol = 0.55): Sfx => ({t: Math.max(0, t), src: `audio/sfx/babad/${name}.wav`, vol});
const WHIPS = SCENES.filter((x, i) => i > 0 && x.x === 'whip').map((x) => s(x.from - 0.14, 'whoosh', 0.42));
const DROPS = SCENES.filter((x, i) => i > 0 && x.x === 'drop').map((x) => s(x.from + 0.12, 'thud', 0.5));
export const BABAD_SFX: Sfx[] = [
  ...WHIPS, ...DROPS,
  s(0.05, 'gong', 0.5), s(T.n1628, 'slam', 0.55), s(T.sultan, 'banner', 0.45),
  s(T.ngusir, 'draw', 0.4), s(T.voc, 'pop', 0.45),
  s(T.n10 - 0.05, 'drum', 0.55), s(T.n10 + 0.3, 'march', 0.4),
  s(T.kurang - 0.05, 'pop', 0.45), s(T.ngumpet, 'gulp', 0.45),
  s(T.harusnya - 0.1, 'chime', 0.3), s(T.kalah, 'stamp', 0.65), s(T.kalah + 0.15, 'sad', 0.45), s(T.dua, 'stamp', 0.6), s(T.kenapa, 'boing', 0.4),
  s(T.pedang, 'clang', 0.45), s(T.perut - 0.02, 'growl', 0.6), s(T.perut, 'slam', 0.4),
  s(T.dari + 0.1, 'draw', 0.4), s(T.n500 - 0.05, 'slam', 0.5), s(T.jalan + 0.1, 'march', 0.45),
  s(T.agustus, 'slam', 0.5), s(T.kapal, 'wave', 0.45), s(T.ternak + 0.1, 'moo', 0.45), s(T.beras2 + 0.15, 'thud', 0.45), s(T.puluhan, 'roll', 0.45), s(T.kelapa, 'pop', 0.45),
  s(T.hollandia, 'banner', 0.45), s(T.diserbu, 'shot', 0.45), s(T.diserbu + 0.45, 'shot', 0.35), s(T.diserbu + 0.9, 'shout', 0.4),
  s(T.mesiu, 'barrel', 0.5), s(T.habis1 + 0.05, 'sad', 0.4), s(T.ngelempar, 'whoosh', 0.45), s(T.tahi1 + 0.5, 'splat', 0.7), s(T.iya, 'flies', 0.4), s(T.tahi2, 'slam', 0.45),
  s(T.desember - 0.05, 'banner', 0.4), s(T.habis2, 'sad', 0.45), s(T.kosong - 0.05, 'growl', 0.5),
  s(T.belajar, 'chime', 0.45), s(T.n1629 - 0.05, 'slam', 0.55), s(T.lumbung, 'pop', 0.45), s(T.tegal, 'pop', 0.5), s(T.cirebon, 'pop', 0.5),
  s(T.n14 - 0.05, 'drum', 0.55), s(T.n14 + 0.3, 'march', 0.4),
  s(T.mata, 'sneak', 0.45), s(T.ketahuan, 'sting', 0.5), s(T.dibakar - 0.45, 'whoosh', 0.35), s(T.dibakar, 'fire', 0.6),
  s(T.kelaparan, 'growl', 0.45), s(T.malaria - 0.05, 'buzz', 0.4), s(T.kolera1, 'pop', 0.4),
  s(T.wabah, 'sting', 0.35), s(T.gubernur - 0.1, 'thud', 0.45), s(T.meninggal, 'bell', 0.55), s(T.september - 0.05, 'slam', 0.4), s(T.diduga, 'pop', 0.4),
  s(T.terus, 'boing', 0.4), s(T.bertahan, 'slam', 0.5), s(T.bertahan + 0.2, 'shout', 0.35),
  s(T.tentara, 'drum', 0.5), s(T.raja2, 'chime', 0.45), s(T.kebakar - 0.05, 'fire', 0.5), s(T.perang, 'gong', 0.6), s(T.perang + 0.25, 'slam', 0.5),
];
// quiet unused-import guard for helpers kept for revisions
void Confetti; void MAP_K;
