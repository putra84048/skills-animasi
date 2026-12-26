// REFERENCE DEMO v1.13 — BABAD "Kenapa tentara Mongol diusir dari Jawa?" (96 s, 26 scenes). The cast (modular costume +
// presets) is inlined below the imports; in a project keep it in src/cast.tsx (CAST → npm run cast) and import it.
// Written in the demo workspace: it uses makeCues/EpisodeAudio and its own words.json. In the starter use at()/endOf(),
// Main.tsx audio + audio-plan.json sfxCues, the kit's <Cam>, and src/project.json for the format (this file is portrait).
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import {makeCues} from '../../lib/cues';
import {CaptionPage} from '../../components/WordCaptions';
import {camera, lerp, p, pagesFor, pb, pio, rnd, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {
  ArmyFar, BabadCaption, BabadFonts, BB, Bubble, Cam, Charge, Charger, Clouds, Confetti, Field, FightCloud, Hot, QMark, Rays, Ribbon, rp, Spear, Stamp, Tag,
  Title, Tokoh, UI, walk, punch, HatSil, star,
} from '../../styles/babad/kit';
import {Bendera, Frame, Fly, Gapura, Ger, JavaMap, JogloHall, Junk, Kapak, Keris, Maja, MAP_K, Peti, PLACES, Pin, Plate, Pohon, Sea, Smoke, Spyglass, Throne, Umbul} from '../../styles/babad/props';
import {CastEntry, costume} from '../../styles/babad/costumes';
import type {HatSpec, Outfit} from '../../styles/babad/kit';
import wordsFile from './words.json';

// Casting sheet — "Kenapa tentara Mongol diusir dari Jawa?" (1293). Two sides at a glance:
//   Yuan/Mongol = felt caps with fur brim + red tassel, quilted deel robes in blue/brown (general: steel helmet, lamellar);
//   Java = hair knot (gelung) + bare chest + batik kain; Wijaya's side wears gold bands, Kediri wears black headbands + dark kain.
// Cues kept to well-known silhouettes; no insignia, flags or court ornaments invented. Colours are flat period-plausible picks.

export const KHAN = costume('mongol-khan');
export const GEN = costume('mongol-panglima');
export const MON: Outfit[] = [
  costume('mongol-prajurit'),
  costume('mongol-prajurit', {col: '#B0703A', colSh: '#8C5428', belt: '#2F4F9A'}),
  costume('mongol-prajurit', {col: '#8E3229', colSh: '#6E2620'}),
  costume('mongol-prajurit', {col: '#2F5A66', colSh: '#22444D'}),
];
export const ENVOY: Outfit = {
  garb: {top: 'shirt', lower: 'robe', open: 'wrap', trim: BB.gold, hem: BB.gold}, col: '#8E3229', colSh: '#6E2620', belt: BB.gold,
  hat: {shape: 'cap', col: '#26262C', h: 72, w: 0.96, badge: 'disc', badgeCol: BB.red}, beard: 'goatee', hairCol: '#2A1E18', boot: '#2A2420',
};
export const KERTA = costume('majapahit-raja', {kain: '#2F5A66', kainSh: '#22444D', sash: BB.gold, beard: 'mustache'});
export const JAYA = costume('majapahit-raja', {
  kain: '#5A2430', kainSh: '#431A24', motif: '#E7B95A', sash: '#2A2A2A', beard: 'goatee',
  hat: {shape: 'cyl', col: BB.goldSh, sh: '#A87A1A', h: 120, w: 0.8, taper: 0.7, band: '#2A2A2A', top: 'jewel'},
});
export const WIJAYA = costume('majapahit-prajurit', {kain: '#9A3A2E', kainSh: '#7A2C22', sash: BB.red, beard: undefined, keris: true});
export const WIJAYA_RAJA = costume('majapahit-raja', {beard: undefined, keris: true});
export const MAJ: Outfit[] = [
  costume('majapahit-prajurit', {beard: undefined}),
  costume('majapahit-prajurit', {kain: '#2F5A66', kainSh: '#22444D'}),
  costume('majapahit-prajurit', {kain: '#7A5A2E', kainSh: '#5E4422', beard: undefined}),
];
const KEDIRI_HAT: HatSpec = {shape: 'none', col: '#2A2A2A', band: '#2A2A2A', tail: '#2A2A2A', hair: true};
export const KEDIRI: Outfit[] = [
  costume('majapahit-prajurit', {hat: KEDIRI_HAT, kain: '#4A3A6A', kainSh: '#372B50', motif: '#B9A6E0', sash: '#2A2A2A', garb: {top: 'bare', lower: 'kain', armlet: '#2A2A2A'}}),
  costume('majapahit-prajurit', {hat: KEDIRI_HAT, kain: '#3A3A4A', kainSh: '#2A2A36', motif: '#B9A6E0', sash: '#5A2430', garb: {top: 'bare', lower: 'kain', armlet: '#2A2A2A'}}),
];
const PUTRI_HAT: HatSpec = {shape: 'bun', col: '#2A1E18', band: BB.gold, top: 'jewel', topCol: BB.red};
export const PUTRI: Outfit[] = [
  {garb: {top: 'shirt', lower: 'kain', necklace: BB.gold, armlet: BB.gold, bareArms: true}, col: '#E88AA0', colSh: '#C96F86', kain: '#5A3D8A', kainSh: '#432C6A', motif: '#F2C75A', hat: PUTRI_HAT, hairCol: '#2A1E18', boot: BB.head},
  {garb: {top: 'shirt', lower: 'kain', necklace: BB.gold, armlet: BB.gold, bareArms: true}, col: '#6FC2B0', colSh: '#52A08F', kain: '#9A3A2E', kainSh: '#7A2C22', motif: '#F2C75A', hat: PUTRI_HAT, hairCol: '#2A1E18', boot: BB.head},
];
export const MON_HAT = (MON[0].hat as HatSpec);
export const MAJ_HAT = (MAJ[0].hat as HatSpec);

export const CAST: CastEntry[] = [
  {label: 'Kubilai Khan', note: 'topi bulu · jubah emas', o: KHAN, mood: 'angry'},
  {label: 'Panglima Mongol', note: 'helm baja · zirah · jubah merah', o: GEN, mood: 'proud'},
  {label: 'Prajurit Mongol', note: 'topi bulu · jumbai merah · deel', o: MON[0]},
  {label: 'Utusan Kaisar', note: 'topi hitam · jubah merah', o: ENVOY, mood: 'smug'},
  {label: 'Kertanegara', note: 'mahkota · dada terbuka · kain', o: KERTA, mood: 'smug'},
  {label: 'Jayakatwang', note: 'mahkota kecil · kain gelap', o: JAYA, mood: 'smug'},
  {label: 'Raden Wijaya', note: 'gelung · selempang merah · keris', o: WIJAYA, mood: 'proud', hold: <Maja r={40} sw={14} />, armR: 70},
  {label: 'Prajurit Kediri', note: 'ikat kepala hitam · kain ungu', o: KEDIRI[0], mood: 'angry'},
  {label: 'Pekerja Tarik', note: 'gelung · kapak', o: MAJ[1], hold: <Kapak sw={14} />, armR: 40},
  {label: 'Putri', note: 'gelung · kemben · kain', o: PUTRI[0], mood: 'scared'},
  {label: 'Putri', note: 'gelung · kemben · kain', o: PUTRI[1], mood: 'scared'},
  {label: 'Wijaya (raja)', note: 'mahkota emas · kain ungu', o: WIJAYA_RAJA, mood: 'proud'},
];


// BABAD demo 2 — "Kenapa tentara Mongol diusir dari Jawa?" (1293): Kubilai Khan sends 20,000 men to punish a king who is
// already dead; Raden Wijaya borrows them to beat Jayakatwang, asks for an UNARMED escort, turns on them, and founds
// Majapahit. Facts + sources: naskah/21-BABAD-mongol-diusir-dari-jawa.txt. Cast: ./cast.tsx (modular costume, v1.13).
const K = BB.ink;
const C = makeCues(wordsFile);
const a = C.at;
const END = C.duration;
export const BABAD2_DURATION = END + 1.4;

const T = {
  n1293: a('1293'), ribuan: a('ribuan kapal'), tiongkok: a('tiongkok'), mendarat: a('mendarat'), jawa1: a('jawa'),
  isinya: a('isinya'), n20: a('20 ribu'), kubilai1: a('kubilai khan'), kaisar1: a('kaisar mongol'),
  misinya: a('misinya'), satu: a('satu'), menghukum1: a('menghukum raja'), rajaJawa: a('raja jawa'),
  gara: a('gara-garanya'), beberapa: a('beberapa tahun'), kirim1: a('kirim utusan'), singasari: a('singasari'), minta: a('minta jawa'), tunduk1: a('tunduk'),
  kerta1: a('raja kertanegara'), nolak: a('nolak'),
  menurut: a('menurut catatan'), wajah: a('wajah utusannya'), dicap: a('dicap'), telinga: a('telinganya'), dipotong: a('dipotong'), terus1: a('terus dipulangin'), dipulangin: a('dipulangin'),
  ya: a('ya jelas'), ngamuk: a('ngamuk'),
  tapi1: a('tapi waktu'), sampai: a('sampai'), rajanya: a('rajanya'), gakAda: a('gak ada'),
  kerta2: a('kertanegara udah'), tewas1: a('tewas duluan'), dibunuh: a('dibunuh'), jaya1: a('jayakatwang adipati'), adipati: a('adipati kediri'),
  nah: a('nah'), muncul: a('muncul'), wijaya1: a('raden wijaya'), menantu: a('menantu'),
  lagi: a('lagi buka'), tarik: a('tarik'), buah1: a('yang buah'), majanya: a('majanya'), pahit1: a('pahit'),
  datang1: a('wijaya datang'), tentaraMongol1: a('tentara mongol'), sayaTunduk: a('saya tunduk'), ayo: a('ayo kita'), bareng: a('bareng-bareng'),
  setuju: a('mongol setuju'), diserbu: a('kediri diserbu'), satuHari: a('satu hari'), menyerah: a('menyerah'),
  terus2: a('terus wijaya'), pulang1: a('saya pulang'), upeti: a('siapin upeti'), kirim2: a('kirim pengawal'), jangan: a('tapi jangan'), putri: a('putri-putri'), takut: a('takut lihat'),
  dan: a('dan 200'), n200: a('200'), beneran: a('beneran datang'), tanpa: a('tanpa senjata'),
  tengah: a('di tengah'), pengawalnya: a('pengawalnya'), dihabisi: a('dihabisi'),
  lalu: a('lalu wijaya'), menyerbu: a('menyerbu kubu'), ribuan2: a('ribuan tentara'), tewas2: a('tewas', 1),
  angin: a('angin musim'), sebentar: a('sebentar lagi'), mereka: a('mereka buru-buru'), naik1: a('naik kapal'), danPulang: a('dan pulang'),
  pasukan: a('pasukan yang'), menghukum2: a('menghukum jawa'), malah: a('malah bantu'), takhta: a('naik takhta'),
  tahun2: a('tahun itu'), jadiRaja: a('jadi raja'), kerajaannya: a('kerajaannya'), buahPahit: a('buah pahit'), majapahit: a('majapahit'),
};

const PAGES: CaptionPage[] = pagesFor(C.words, 3, 16);
const MONC = '#F28C3C';
const KEDC = '#C9A6F0';
const HOT: Hot = {
  '1293': BB.gold, tiongkok: MONC, jawa: BB.gold, '20': BB.gold, ribu: BB.gold, kubilai: MONC, khan: MONC, mongol: MONC, kaisar: MONC,
  menghukum: BB.red, singasari: BB.gold, tunduk: BB.red, kertanegara: BB.gold, nolak: BB.red, dicap: BB.red, dipotong: BB.red, ngamuk: BB.red,
  tewas: BB.red, jayakatwang: KEDC, kediri: KEDC, wijaya: BB.gold, tarik: BB.gold, pahit: '#B9D45A', majanya: '#B9D45A', diserbu: BB.red, menyerah: BB.red,
  upeti: BB.gold, senjata: BB.red, '200': BB.gold, dihabisi: BB.red, ribuan: BB.red, angin: '#9BD9F2', pulang: MONC, takhta: BB.gold, raja: BB.gold, majapahit: BB.gold,
};

// ---------- shared pieces ----------
const W = 1080;
const SAND = '#EBD7A6', SANDSH = '#D8BF86';
const Sky: React.FC<{col?: string}> = ({col = BB.sky}) => <rect x={-400} y={-400} width={W + 800} height={2800} fill={col} />;
const Beach: React.FC<{t: number; off?: number; trees?: boolean}> = ({t, off = 0, trees = true}) => (
  <g>
    <Sky />
    <Clouds t={t} list={[[80, 300, 0.8], [700, 200, 0.65], [1100, 470, 0.85]]} />
    <Sea t={t} y={1120} />
    <g transform={`translate(${off} 0)`}>
      <path d="M -500 1100 Q 200 1060 620 1180 Q 760 1230 840 1920 L -500 1920 Z" fill={SANDSH} />
      <path d="M -500 1100 Q 200 1060 600 1180 Q 720 1230 780 1920 L -500 1920 Z" fill={SAND} />
      {trees && [[40, 1150, 520, 1], [250, 1130, 440, 2], [-120, 1190, 600, 3]].map(([x, y, h, sd]) => <g key={sd} transform={`translate(${x} ${y})`}><Pohon h={h} seed={sd} /></g>)}
    </g>
  </g>
);
/** Khan's hall: cream wall, red pillars, gold beam (original, no real palace). */
const KhanHall: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={W + 800} height={2800} fill="#F3E2C0" />
    <rect x={-400} y={1480} width={W + 800} height={900} fill="#C9A46A" />
    <rect x={-400} y={1480} width={W + 800} height={22} fill="#A8844C" />
    {[80, 1000].map((x) => (
      <g key={x}>
        <path d={rp(x - 46, 160, 92, 1330, 10)} fill={BB.red} stroke={K} strokeWidth={7} />
        <path d={rp(x + 14, 160, 32, 1330, [0, 10, 10, 0])} fill={BB.redSh} />
        <path d={rp(x - 66, 1440, 132, 50, 10)} fill={BB.gold} stroke={K} strokeWidth={7} />
      </g>
    ))}
    <path d={rp(-200, 120, W + 400, 80, 0)} fill={BB.gold} stroke={K} strokeWidth={7} />
    {Array.from({length: 9}, (_, i) => <circle key={i} cx={i * 135} cy={160} r={14} fill={BB.red} stroke={K} strokeWidth={5} />)}
  </g>
);
const KhanThrone: React.FC = () => (
  <g>
    <path d={rp(-210, -560, 420, 560, [60, 60, 10, 10])} fill={BB.goldSh} stroke={K} strokeWidth={8} />
    <path d={rp(-170, -520, 300, 480, [44, 0, 0, 10])} fill={BB.gold} />
    <path d={star(0, -420, 8, 60, 34)} fill={BB.red} stroke={K} strokeWidth={6} />
    <path d={rp(-250, -200, 500, 80, 16)} fill={BB.red} stroke={K} strokeWidth={8} />
    <path d={rp(-250, -130, 500, 130, 12)} fill={BB.redSh} stroke={K} strokeWidth={8} />
  </g>
);
const Scroll: React.FC<{w?: number; open?: number; text?: string; sw?: number}> = ({w = 220, open = 1, text, sw = 7}) => {
  const h = 40 + 240 * open;
  return (
    <g>
      <path d={rp(-w / 2, 0, w, h, 8)} fill={BB.parch} stroke={K} strokeWidth={sw} />
      {open > 0.6 && [0.3, 0.45, 0.6, 0.75].map((k) => <line key={k} x1={-w * 0.36} y1={h * k} x2={w * (0.36 - (k === 0.75 ? 0.25 : 0))} y2={h * k} stroke={BB.parchLine} strokeWidth={sw * 0.9} strokeLinecap="round" />)}
      {text && open > 0.6 && <text x={0} y={h * 0.2 + 10} textAnchor="middle" fill={BB.red} style={{fontFamily: "'Babad Head', sans-serif", fontSize: w * 0.2}}>{text}</text>}
      {[0, h].map((y) => <path key={y} d={rp(-w / 2 - 16, y - 16, w + 32, 32, 16)} fill={BB.parchSh} stroke={K} strokeWidth={sw} />)}
    </g>
  );
};
/** Bandage wrapped from the head top to the chin + knot (onHead coords: origin = head top). */
const Bandage: React.FC<{q: number}> = ({q}) =>
  q <= 0 ? null : (
    <g transform={`translate(0 106) scale(${pb(q, 0, 1)}) translate(0 -106)`}>
      {[-1, 1].map((sd) => <path key={sd} d={rp(sd * 112 - 22, 4, 44, 216, 20)} fill="#fff" stroke={K} strokeWidth={7} />)}
      <path d="M -112 10 Q 0 -40 112 10" stroke={K} strokeWidth={50} fill="none" strokeLinecap="round" />
      <path d="M -112 10 Q 0 -40 112 10" stroke="#fff" strokeWidth={36} fill="none" strokeLinecap="round" />
      <path d="M -10 -24 Q -70 -90 -80 -30 Q -50 -10 -10 -18 Q 30 -10 60 -34 Q 50 -92 -10 -24 Z" fill="#fff" stroke={K} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
/** Red cheek stamp mark (onHead coords). */
const CheekMark: React.FC<{q: number}> = ({q}) =>
  q <= 0 ? null : (
    <g transform={`translate(70 150) rotate(-14) scale(${pb(q, 0, 1)})`}>
      <path d={rp(-34, -24, 68, 48, 8)} fill="none" stroke={BB.red} strokeWidth={7} />
      <text x={0} y={12} textAnchor="middle" fill={BB.red} style={{fontFamily: "'Babad Head', sans-serif", fontSize: 30}}>CAP</text>
    </g>
  );
/** Big rubber stamp that slams down from above onto a point. */
const RubberStamp: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
  const down = p(t, at - 0.2, at, (k) => k * k), up = p(t, at + 0.25, at + 0.55);
  if (t < at - 0.2 || t > at + 0.6) return null;
  const yy = lerp(y - 900, y, down) - up * 900;
  return (
    <g transform={`translate(${x} ${yy}) rotate(-14)`}>
      <circle cx={0} cy={-330} r={70} fill={BB.wood} stroke={K} strokeWidth={8} />
      <path d={rp(-30, -290, 60, 200, 12)} fill={BB.woodSh} stroke={K} strokeWidth={8} />
      <path d={rp(-110, -100, 220, 80, 14)} fill={BB.wood} stroke={K} strokeWidth={8} />
      <path d={rp(-120, -26, 240, 26, 6)} fill={BB.red} stroke={K} strokeWidth={8} />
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
const BushEyes: React.FC<{t: number; at: number; x: number; y: number; s?: number; seed?: number}> = ({t, at, x, y, s = 1, seed = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-110, -60, 110], [0, -110, 130], [110, -50, 105]].map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r} fill="#2F5A3A" />)}
    {[[-60, -150, 70], [60, -170, 74]].map(([bx, by, r], i) => <circle key={'h' + i} cx={bx} cy={by} r={r} fill="#3C7048" />)}
    {t > at && [[-50, -100], [50, -110]].map(([ex, ey], i) => {
      const bl = Math.sin((t - at) * 3 + seed) > 0.96 ? 0.15 : 1;
      const q = pb(t, at + i * 0.08, at + i * 0.08 + 0.2);
      return (
        <g key={i} transform={`translate(${ex} ${ey}) scale(${q} ${q * bl})`}>
          <ellipse cx={-18} cy={0} rx={15} ry={20} fill="#fff" stroke={K} strokeWidth={5} />
          <ellipse cx={18} cy={0} rx={15} ry={20} fill="#fff" stroke={K} strokeWidth={5} />
          <circle cx={-14} cy={4} r={7} fill={K} />
          <circle cx={22} cy={4} r={7} fill={K} />
        </g>
      );
    })}
  </g>
);
const Flower: React.FC = () => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-110} stroke={BB.green} strokeWidth={10} />
    {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-140} rx={16} ry={28} fill="#F49AB6" stroke={K} strokeWidth={6} transform={`rotate(${r} 0 -122)`} />)}
    <circle cx={0} cy={-122} r={14} fill={BB.gold} stroke={K} strokeWidth={5} />
  </g>
);
const Hourglass: React.FC<{t: number; at: number}> = ({t, at}) => {
  const flip = pio(t, at, at + 0.4) * 180;
  const sand = p(t, at + 0.4, at + 3);
  return (
    <g transform={`rotate(${flip})`}>
      <path d={rp(-110, -170, 220, 26, 10)} fill={BB.wood} stroke={K} strokeWidth={8} />
      <path d={rp(-110, 144, 220, 26, 10)} fill={BB.wood} stroke={K} strokeWidth={8} />
      <path d="M -80 -144 L 80 -144 Q 80 -60 12 0 Q 80 60 80 144 L -80 144 Q -80 60 -12 0 Q -80 -60 -80 -144 Z" fill="#E8F4FA" stroke={K} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${-60 + sand * 40} ${-120 + sand * 100} L ${60 - sand * 40} ${-120 + sand * 100} L 6 -14 L -6 -14 Z`} fill={BB.gold} />
      <path d={`M -70 130 L 70 130 L ${40 - sand * 30} ${130 - sand * 90} L ${-40 + sand * 30} ${130 - sand * 90} Z`} fill={BB.gold} opacity={flip >= 179 ? 1 : 0} />
    </g>
  );
};
const WindLines: React.FC<{t: number; n?: number}> = ({t, n = 9}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const y = 200 + i * 130 + rnd(i) * 60;
      const x = ((t * 900 + rnd(i * 3) * 1600) % 1800) - 400;
      return <path key={i} d={`M ${x} ${y} q 120 -30 240 0 t 200 -10`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" />;
    })}
  </g>
);
const fleet = (t: number, list: number[][], vx = -60, t0 = 0) =>
  list.map(([x, y, s, seed]) => <g key={seed} transform={`translate(${x + vx * (t - t0)} ${y})`}><Junk t={t} s={s} seed={seed} /></g>);

// ================= scenes =================
const S1Fleet: React.FC<{t: number}> = ({t}) => {
  const land = pio(t, T.mendarat - 0.2, T.jawa1 + 0.2);
  const more = p(t, T.ribuan - 0.1, T.ribuan + 0.5);
  return (
    <g>
      <Sky />
      <Clouds t={t} list={[[80, 300, 0.8], [700, 200, 0.65], [1100, 470, 0.85]]} />
      <Sea t={t} y={1000} />
      {more > 0 && <g opacity={1}>{[[160, 1040, 0.18, 21], [420, 1030, 0.16, 22], [700, 1045, 0.19, 23], [940, 1035, 0.15, 24], [300, 1060, 0.22, 25], [820, 1065, 0.21, 26]].map(([x, y, s, sd]) => (
        <g key={sd} transform={`translate(${x - 30 * t} ${y + (1 - pb(more, 0, 1)) * 60})`}><Junk t={t} s={s} seed={sd} /></g>
      ))}</g>}
      {fleet(t, [[760, 1250, 0.45, 1], [300, 1330, 0.5, 2], [1060, 1420, 0.62, 3], [520, 1560, 0.78, 4]], -55)}
      <g transform={`translate(${lerp(-900, 0, land)} 0)`}>
        <path d="M -600 1180 Q 0 1120 360 1240 Q 470 1300 520 1920 L -600 1920 Z" fill={SANDSH} />
        <path d="M -600 1180 Q 0 1120 330 1240 Q 430 1300 470 1920 L -600 1920 Z" fill={SAND} />
        {[[30, 1220, 520, 1], [190, 1200, 420, 2]].map(([x, y, h, sd]) => <g key={sd} transform={`translate(${x} ${y})`}><Pohon h={h} seed={sd} /></g>)}
      </g>
      <Title t={t} at={T.n1293} x={540} y={360} text="1293" size={210} col={BB.gold} />
      <Ribbon t={t} at={T.jawa1 - 0.05} x={300} y={1000} text="JAWA" size={64} />
    </g>
  );
};
const S2Army: React.FC<{t: number}> = ({t}) => (
  <g>
    <Field t={t} seed={3} ground={1180} grass={SAND} />
    <ArmyFar t={t} y0={1220} rows={6} s0={0.12} ds={0.022} dy={40} x0={-80} seed={5} cols={['#3C5E9A', '#B0703A', '#8E3229', '#2F5A66']} hat={MON_HAT} />
    {[0, 1, 2, 3].map((i) => <Tokoh key={i} t={t} x={[110, 300, 780, 970][i]} y={1700} s={0.55} o={MON[i]} seed={30 + i} holdR={<Spear sw={7 / 0.55} />} armR={12} mood="angry" />)}
    <Tokoh t={t} x={540} y={1800} s={0.82} o={GEN} seed={2} mood="proud" armR={lerp(10, 120, pio(t, T.n20 - 0.2, T.n20 + 0.15))} />
    <Plate t={t} at={T.n20 - 0.05} x={540} y={420} big="20.000" small="TENTARA" col={BB.gold} />
  </g>
);
const S3Khan: React.FC<{t: number}> = ({t}) => {
  const angry = t > T.menghukum1;
  const sh = punch(t, [T.menghukum1], 12);
  const pose = camera(t, {x: 540, y: 1000, s: 1, r: 0}, [{from: T.misinya, to: T.misinya + 0.8, s: 1.12, y: 1080}]);
  return (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <Cam pose={pose}>
        <KhanHall />
        <g transform="translate(540 1500)"><KhanThrone /></g>
        <Tokoh t={t} x={540} y={1560} s={1.05} o={KHAN} seed={4} mood={angry ? 'angry' : 'smug'} armL={10}
          armR={angry ? 104 : t > T.satu - 0.1 ? lerp(10, 150, pb(t, T.satu - 0.1, T.satu + 0.2)) : 10} lx={angry ? 0.9 : 0} />
        {t > T.satu - 0.05 && !angry && <g transform="translate(728 1112)"><path d={rp(-12, -70, 24, 70, 12)} fill={BB.head} stroke={K} strokeWidth={7} /></g>}
      </Cam>
      <Ribbon t={t} at={T.kubilai1} out={T.misinya - 0.25} x={540} y={420} text="KUBILAI KHAN" size={70} />
      {t > T.kaisar1 && t < T.misinya - 0.25 && (
        <text x={540} y={540} textAnchor="middle" fill="#fff" stroke={K} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round" opacity={p(t, T.kaisar1, T.kaisar1 + 0.2)}
          style={{fontFamily: UI, fontWeight: 900, fontSize: 52, letterSpacing: 4}}>KAISAR MONGOL</text>
      )}
      <Title t={t} at={T.satu - 0.02} out={T.menghukum1 - 0.15} x={540} y={420} text="1 MISI" size={170} col={BB.gold} />
      <Title t={t} at={T.menghukum1} x={540} y={420} text="HUKUM!" size={200} col={BB.red} />
    </g>
  );
};
const S4Envoy: React.FC<{t: number}> = ({t}) => {
  const k = p(t, T.kirim1 - 0.2, T.singasari + 0.3);
  const walking = k > 0 && k < 1;
  const x = lerp(-140, 360, k);
  const unroll = p(t, T.minta - 0.1, T.minta + 0.3);
  return (
    <g>
      <Field t={t} seed={4} ground={1400} />
      <path d="M 560 1900 L 700 1420 L 900 1420 L 1100 1900 Z" fill={BB.road} />
      <g transform="translate(800 1440) scale(0.85)"><Gapura /></g>
      <Tokoh t={t} x={x} y={1760} s={0.85} o={ENVOY} seed={6} mood={unroll > 0 ? 'smug' : 'neutral'} {...(walking ? walk(t, 2.2) : {})}
        holdR={<g transform="rotate(-90)"><Scroll w={150} open={unroll} text="TUNDUK" sw={7 / 0.85} /></g>} armR={unroll > 0 ? lerp(20, 95, unroll) : walking ? undefined : 18} />
      <Tag t={t} at={T.beberapa} x={540} y={420} text="BEBERAPA TAHUN SEBELUMNYA" col={BB.parch} size={46} rot={-3} />
      <Ribbon t={t} at={T.singasari} x={760} y={640} text="SINGASARI" size={60} />
      <Bubble t={t} at={T.tunduk1 - 0.05} x={430} y={980} text="TUNDUK!" size={70} tail="left" hot={BB.red} />
    </g>
  );
};
const S5King: React.FC<{t: number}> = ({t}) => {
  const no = t > T.nolak;
  return (
    <g>
      <JogloHall floor={1520} />
      <g transform="translate(150 1520)"><Umbul t={t} h={760} seed={2} /></g>
      <g transform="translate(930 1520)"><Umbul t={t} h={760} seed={4} col={BB.red} col2={BB.gold} /></g>
      <g transform="translate(540 1500) scale(0.95)"><Throne /></g>
      <Tokoh t={t} x={540} y={1560} s={1.0} o={KERTA} seed={8} mood={no ? 'angry' : 'smug'} armR={no ? lerp(10, 96, pb(t, T.nolak, T.nolak + 0.25)) : 10} armL={10} />
      <Tokoh t={t} x={150} y={1840} s={0.6} o={ENVOY} seed={6} mood={no ? 'shock' : 'smug'} sweat={no} />
      <Ribbon t={t} at={T.kerta1 + 0.15} x={540} y={360} text="KERTANEGARA" size={66} />
      <Stamp t={t} at={T.nolak} x={540} y={720} text="DITOLAK" size={110} />
    </g>
  );
};
const S6Record: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#8A5A34" />
    {Array.from({length: 9}, (_, i) => <rect key={i} x={-200} y={i * 240} width={1480} height={10} fill="#6E4426" />)}
    <g transform={`translate(540 560) rotate(-3) scale(${pb(t, T.menurut - 0.1, T.menurut + 0.25)})`}>
      <path d={rp(-360, 0, 720, 900, 12)} fill={BB.parch} stroke={K} strokeWidth={8} />
      {[0, 900].map((y) => <path key={y} d={rp(-390, y - 26, 780, 52, 26)} fill={BB.parchSh} stroke={K} strokeWidth={8} />)}
      {Array.from({length: 9}, (_, i) => <line key={i} x1={-280} y1={110 + i * 80} x2={280 - (i % 3) * 70} y2={110 + i * 80} stroke={BB.parchLine} strokeWidth={14} strokeLinecap="round" />)}
      <circle cx={230} cy={760} r={66} fill="none" stroke={BB.red} strokeWidth={12} />
      <circle cx={230} cy={760} r={40} fill={BB.red} />
    </g>
    <Tag t={t} at={T.menurut + 0.25} x={540} y={420} text="CATATAN TIONGKOK" col={BB.gold} size={64} />
  </g>
);
const S6Face: React.FC<{t: number}> = ({t}) => {
  const sh = punch(t, [T.dicap], 16);
  const hurt = t > T.dicap;
  return (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#F6E7C6" />
      <Rays cx={540} cy={1300} col="#FBF1DA" />
      <Tokoh t={t} x={540} y={2060} s={1.65} o={ENVOY} seed={6} mood={t > T.telinga ? 'scared' : hurt ? 'shock' : 'smug'} tear={t > T.dipotong ? 0.6 : 0} sweat={hurt}
        onHead={<g><CheekMark q={p(t, T.dicap, T.dicap + 0.05)} /><Bandage q={p(t, T.telinga + 0.05, T.telinga + 0.35)} /></g>} />
      <RubberStamp t={t} at={T.dicap} x={660} y={1290} />
      <QMark t={t} at={T.dipotong} out={99} x={880} y={760} s={1.2} col={BB.red} text="!" />
      <Title t={t} at={T.dicap} out={T.telinga - 0.1} x={540} y={360} text="DICAP." size={190} col={BB.red} />
    </g>
  );
};
const S7Boat: React.FC<{t: number}> = ({t}) => {
  const x = 540 + (t - T.terus1) * 120;
  return (
    <g>
      <Sky />
      <Clouds t={t} list={[[80, 300, 0.8], [700, 200, 0.65], [1100, 470, 0.85]]} />
      <Sea t={t} y={1150} />
      <g transform={`translate(${x} 1500)`}>
        <Junk t={t} s={0.95} seed={9} />
        <Tokoh t={t} x={-40} y={-110 * 0.95} s={0.55} o={ENVOY} seed={6} mood="sad" tear={0.5}
          onHead={<g><CheekMark q={1} /><Bandage q={1} /></g>} />
      </g>
      <g transform="translate(-260 0)">
        <path d="M -200 1140 Q 200 1100 420 1180 Q 500 1230 520 1920 L -200 1920 Z" fill={SAND} />
      </g>
    </g>
  );
};
const S8Ngamuk: React.FC<{t: number}> = ({t}) => {
  const sh = punch(t, [T.ngamuk, T.ngamuk + 0.35], 18);
  return (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#F7C9A8" />
      <Rays cx={540} cy={1250} col="#F9D9C0" rot={t * 0.2} />
      <Cam pose={{x: 540, y: 1180, s: 1.25, r: 0}}>
        <g transform="translate(540 1500)"><KhanThrone /></g>
        <Tokoh t={t} x={540} y={1560} s={1.05} o={KHAN} seed={4} mood="angry" armL={lerp(10, 140, pb(t, T.ngamuk - 0.1, T.ngamuk + 0.2))} armR={lerp(10, 140, pb(t, T.ngamuk - 0.1, T.ngamuk + 0.2))} sweat brow={6} />
        {t > T.ngamuk - 0.2 && [-1, 1].map((sd) => <Smoke key={sd} t={t} x={540 + sd * 160} y={1010} n={4} r={64} rise={300} col="#FFFFFF" />)}
      </Cam>
      <Title t={t} at={T.ngamuk} x={540} y={380} text="NGAMUK!" size={210} col={BB.red} />
    </g>
  );
};
const S9Arrive: React.FC<{t: number}> = ({t}) => {
  const k = p(t, T.tapi1 - 0.2, T.sampai + 0.2);
  return (
    <g>
      <Beach t={t} />
      <g transform={`translate(${lerp(1300, 820, pio(k, 0, 1))} 1290)`}><Junk t={t} s={0.7} seed={3} /></g>
      {[0, 1].map((i) => <Tokoh key={i} t={t} x={[560, 700][i]} y={1560 + i * 40} s={0.5} o={MON[i]} seed={40 + i} holdR={<Spear sw={7 / 0.5} />} armR={12} />)}
      <Tokoh t={t} x={360} y={1760} s={0.8} o={GEN} seed={2} flip mood={t > T.rajanya ? 'shock' : 'smug'} lx={-0.8} armR={100} holdR={<Spyglass sw={7 / 0.8} />} holdRRot={60} />
    </g>
  );
};
const S10Empty: React.FC<{t: number}> = ({t}) => (
  <g>
    <JogloHall floor={1520} />
    <g transform="translate(540 1500) scale(0.95)"><Throne /></g>
    <Fly t={t} cx={560} cy={1120} r={140} seed={3} />
    <Tokoh t={t} x={lerp(1240, 930, pb(t, T.rajanya - 0.1, T.rajanya + 0.3))} y={1820} s={0.8} o={GEN} seed={2} flip mood="shock" sweat />
    <QMark t={t} at={T.gakAda} out={99} x={540} y={760} s={1.6} col={BB.gold} />
  </g>
);
const S11Killed: React.FC<{t: number}> = ({t}) => {
  const jx = lerp(1300, 800, pb(t, T.dibunuh - 0.05, T.dibunuh + 0.3));
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#EADFC9" />
      <rect x={-200} y={1500} width={1480} height={600} fill="#C9B48E" />
      <g transform="translate(400 300)">
        <defs><clipPath id="bb2-frame"><rect x={0} y={0} width={520} height={640} /></clipPath></defs>
        <Frame w={520} h={640} />
        <rect x={0} y={0} width={520} height={640} fill="#9ED3EC" />
        <g clipPath="url(#bb2-frame)"><Tokoh t={t} x={260} y={1000} s={1.25} o={KERTA} seed={8} mood="neutral" noBlink /></g>
        <rect x={0} y={0} width={520} height={640} fill="none" stroke={K} strokeWidth={7} />
        {t > T.tewas1 && (
          <g transform={`translate(520 0) scale(${pb(t, T.tewas1, T.tewas1 + 0.25)})`}>
            <path d="M -150 0 L -90 0 L 0 90 L 0 150 Z" fill={K} />
          </g>
        )}
      </g>
      {t < T.dibunuh - 0.1 && <Tag t={t} at={T.tewas1 + 0.15} x={330} y={1020} text="TEWAS DULUAN" col={BB.red} size={56} ink="#fff" />}
      <Tokoh t={t} x={jx} y={1700} s={0.82} o={JAYA} seed={14} flip mood="smug" armR={60} holdR={<Keris sw={7 / 0.82} />} holdRRot={-30} />
      <Ribbon t={t} at={T.jaya1} x={400} y={1130} text="JAYAKATWANG" size={60} col="#5A2430" />
      <Tag t={t} at={T.adipati} x={380} y={1270} text="ADIPATI KEDIRI" col={KEDC} size={48} />
    </g>
  );
};
const S12Wijaya: React.FC<{t: number}> = ({t}) => {
  const q = pb(t, T.muncul - 0.1, T.muncul + 0.25);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill={BB.gold} />
      <Rays cx={540} cy={1250} col="#F9D36A" rot={t * 0.15} />
      <g transform={`translate(540 1700) scale(${q}) translate(-540 -1700)`}>
        <Tokoh t={t} x={540} y={1700} s={1.0} o={WIJAYA} seed={16} mood={t > T.menantu ? 'smug' : 'proud'} armR={lerp(10, 60, q)} />
      </g>
      <Ribbon t={t} at={T.wijaya1} x={540} y={420} text="RADEN WIJAYA" size={70} />
      <Tag t={t} at={T.menantu} x={540} y={600} text="MENANTU KERTANEGARA" col="#fff" size={48} />
    </g>
  );
};
const S13Tarik: React.FC<{t: number}> = ({t}) => {
  const fell = pio(t, T.lagi + 0.3, T.lagi + 0.9);
  const hasFruit = t > T.buah1 - 0.1;
  const bite = p(t, T.majanya + 0.4, T.majanya + 0.6);
  const sour = t > T.pahit1 - 0.05;
  return (
    <g>
      <Field t={t} seed={6} ground={1300} />
      {[[60, 1330, 560, 1], [300, 1300, 480, 2], [900, 1320, 540, 3], [1060, 1340, 600, 4]].map(([x, y, h, sd]) => <g key={sd} transform={`translate(${x} ${y})`}><Pohon h={h} seed={sd} /></g>)}
      <g transform="translate(720 1420)"><Pohon h={500} seed={1} fallen={fell} /></g>
      {[0, 1].map((i) => {
        const swing = Math.max(0, Math.sin(t * 7 + i * 2)) * 70;
        return <Tokoh key={i} t={t} x={[180, 880][i]} y={1640} s={0.55} o={MAJ[i + 1]} seed={50 + i} flip={i === 1} holdR={<Kapak sw={7 / 0.55} />} armR={30 + swing} mood="happy" />;
      })}
      <Tokoh t={t} x={540} y={1820} s={0.9} o={WIJAYA} seed={16} mood={sour ? 'scared' : hasFruit ? 'happy' : 'neutral'} sweat={sour} tear={sour ? 0.3 : 0}
        armR={hasFruit ? lerp(20, sour ? 60 : 120, pio(t, T.buah1 - 0.1, T.buah1 + 0.25)) : 10} holdR={hasFruit ? <Maja r={46} sw={7 / 0.9} bite={bite} /> : undefined} />
      <Ribbon t={t} at={T.tarik} x={540} y={420} text="HUTAN TARIK" size={64} />
      <Title t={t} at={T.pahit1} x={540} y={640} text="PAHIT!" size={200} col="#B9D45A" />
    </g>
  );
};
const S14Deal: React.FC<{t: number}> = ({t}) => {
  const k = p(t, T.datang1 - 0.1, T.tentaraMongol1 + 0.3);
  const walking = k > 0 && k < 1;
  const bow = t > T.sayaTunduk && t < T.ayo ? pb(t, T.sayaTunduk, T.sayaTunduk + 0.3) : 0;
  const point = t > T.ayo;
  return (
    <g>
      <Field t={t} seed={7} ground={1300} grass={SAND} />
      {[[160, 1360, 0.75], [880, 1340, 0.8], [520, 1300, 0.55]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y})`}><Ger s={s} /></g>)}
      <Tokoh t={t} x={810} y={1800} s={0.95} o={GEN} seed={2} flip mood={t > T.bareng ? 'grin' : 'smug'} armR={t > T.bareng ? 110 : 12} />
      <Tokoh t={t} x={lerp(-160, 320, k)} y={1800 + bow * 30} s={0.9} sy={1 - bow * 0.08} headTilt={bow * -10} o={WIJAYA} seed={16}
        mood={point ? 'grin' : bow > 0 ? 'happy' : 'neutral'} {...(walking ? walk(t, 2.2) : {})} armR={point ? lerp(20, 100, pb(t, T.ayo, T.ayo + 0.25)) : walking ? undefined : 10} lx={point ? 0.8 : 0} />
      <Bubble t={t} at={T.sayaTunduk - 0.05} out={T.ayo - 0.1} x={420} y={1000} text={'SAYA TUNDUK\nSAMA KAISAR.'} size={58} tail="left" />
      <Bubble t={t} at={T.ayo} x={460} y={1000} text={'AYO HAJAR\nJAYAKATWANG!'} size={62} tail="left" hot={BB.red} />
    </g>
  );
};
const ALLY: Charger[] = [{o: MON[0], hold: <Spear sw={14} />}, {o: MAJ[0]}, {o: MON[1], hold: <Spear sw={14} />}, {o: MAJ[2]}];
const KED: Charger[] = [{o: KEDIRI[0], hold: <Spear sw={14} />}, {o: KEDIRI[1]}];
const S15Battle: React.FC<{t: number}> = ({t}) => {
  const sh = punch(t, [T.diserbu + 0.75], 14);
  return (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <Field t={t} seed={8} ground={1250} />
      <ArmyFar t={t} y0={1290} rows={3} s0={0.12} ds={0.02} x0={-80} x1={480} seed={2} cols={['#3C5E9A', '#B0703A']} hat={MON_HAT} />
      <ArmyFar t={t} y0={1290} rows={3} s0={0.12} ds={0.02} x0={620} seed={4} cols={['#4A3A6A', '#3A3A4A']} hat={{shape: 'none', col: '#2A2A2A', band: '#2A2A2A', hair: true}} />
      <Charge t={t} at={T.setuju + 0.2} dur={1.2} x0={-420} x1={360} y={1780} s={0.5} n={6} who={ALLY} seed={1} />
      <Charge t={t} at={T.setuju + 0.2} dur={1.2} x0={1500} x1={720} y={1780} s={0.5} n={6} who={KED} seed={3} />
      <FightCloud t={t} at={T.diserbu + 0.7} x={540} y={1640} r={260} seed={2} />
      <Title t={t} at={T.diserbu} out={T.satuHari - 0.15} x={540} y={420} text="SERBU!" size={210} col={BB.red} />
      <Plate t={t} at={T.satuHari} x={540} y={440} big="1" small="HARI" col={BB.gold} />
    </g>
  );
};
const S16Surrender: React.FC<{t: number}> = ({t}) => (
  <g>
    <Field t={t} seed={9} ground={1250} />
    <Tokoh t={t} x={200} y={1760} s={0.8} o={WIJAYA} seed={16} mood="proud" armR={20} />
    <Tokoh t={t} x={880} y={1760} s={0.8} o={GEN} seed={2} flip mood="proud" armR={20} />
    <Tokoh t={t} x={540} y={1840} s={0.85} sy={0.86} o={JAYA} seed={14} mood="sad" tear={0.4} armR={140}
      holdR={<g transform="translate(0 -40)"><Bendera t={t} bands={['#FFFFFF']} w={190} h={120} pole={300} sw={7 / 0.85} /></g>} holdRRot={0} />
    <Stamp t={t} at={T.menyerah} x={540} y={560} text="MENYERAH" size={110} />
  </g>
);
const S17Upeti: React.FC<{t: number}> = ({t}) => {
  const chest = p(t, T.upeti, T.upeti + 0.3);
  return (
    <g>
      <Field t={t} seed={10} ground={1300} grass={SAND} />
      <g transform="translate(900 1330)"><Ger s={0.8} /></g>
      <Tokoh t={t} x={250} y={1800} s={0.9} o={WIJAYA} seed={16} mood={t > T.jangan ? 'smug' : 'grin'} armR={t > T.kirim2 ? 70 : 14} />
      <Tokoh t={t} x={830} y={1800} s={0.9} o={GEN} seed={2} flip mood={t > T.jangan + 0.4 ? 'shock' : 'happy'} />
      {chest > 0 && <g transform={`translate(540 1810) scale(${pb(chest, 0, 1) * 0.7})`}><Peti open={p(t, T.upeti + 0.3, T.upeti + 0.7)} /></g>}
      <Bubble t={t} at={T.pulang1} out={T.upeti - 0.1} x={420} y={1030} text={'SAYA PULANG\nDULU YA,'} size={60} tail="left" />
      <Bubble t={t} at={T.upeti} out={T.kirim2 - 0.1} x={420} y={1030} text={'SIAPIN\nUPETI.'} size={66} tail="left" hot={BB.gold} />
      <Bubble t={t} at={T.kirim2} out={T.jangan - 0.1} x={420} y={1030} text={'KIRIM\nPENGAWAL...'} size={62} tail="left" />
      <Bubble t={t} at={T.jangan} x={420} y={1030} text={'TAPI JANGAN\nBAWA SENJATA.'} size={58} tail="left" hot={BB.red} />
      {t > T.jangan + 0.3 && (
        <g transform="translate(820 640)">
          <g transform="rotate(30)"><Spear len={360} /></g>
          {xMark(0, -60, 110, p(t, T.jangan + 0.4, T.jangan + 0.6))}
        </g>
      )}
      <QMark t={t} at={T.jangan + 0.5} out={99} x={940} y={1080} s={0.9} col={BB.gold} />
    </g>
  );
};
const S18Putri: React.FC<{t: number}> = ({t}) => (
  <g>
    <JogloHall floor={1500} />
    {[[80, 1560, 520, 1], [1010, 1560, 560, 2]].map(([x, y, h, sd]) => <g key={sd} transform={`translate(${x} ${y})`}><Pohon h={h} seed={sd} /></g>)}
    {[0, 1].map((i) => (
      <Tokoh key={i} t={t} x={[620, 860][i] + Math.sin(t * 40 + i) * 4} y={1800} s={0.82} o={PUTRI[i]} seed={60 + i} flip={i === 1} mood="scared" sweat lean={Math.sin(t * 30 + i) * 2} armR={120} armL={120} />
    ))}
    <Tokoh t={t} x={200} y={1820} s={0.85} o={WIJAYA} seed={16} mood="smug" armR={70} lx={0.6} />
    <Bubble t={t} at={T.putri} x={540} y={980} text={'PUTRI-PUTRI SAYA\nTAKUT LIHAT SENJATA.'} size={54} tail="left" />
  </g>
);
const S19Escort: React.FC<{t: number}> = ({t}) => {
  const rows = [{y: 1560, s: 0.48, n: 5, dx: 230}, {y: 1820, s: 0.62, n: 4, dx: 290}];
  return (
    <g>
      <Field t={t} seed={11} ground={1260} />
      <path d="M -200 1500 Q 540 1440 1300 1520 L 1300 1900 Q 540 1840 -200 1900 Z" fill={BB.road} />
      {rows.map((r, ri) => Array.from({length: r.n}, (_, i) => {
        const x = ((i * r.dx + (t - T.dan) * 120 + ri * 110) % (r.n * r.dx)) - 120;
        const wave = 120 + Math.sin(t * 6 + i) * 30;
        const flower = ri === 1 && i === 1;
        return <Tokoh key={`${ri}${i}`} t={t} x={x} y={r.y} s={r.s} o={MON[(i + ri) % 4]} seed={70 + i + ri * 9} mood="happy" {...walk(t, 2.2, i + ri)} armR={flower ? 40 : wave} holdR={flower ? <Flower /> : undefined} />;
      }))}
      <Title t={t} at={T.n200 - 0.02} x={540} y={400} text="200" size={220} col={BB.gold} />
      <Tag t={t} at={T.tanpa} x={540} y={620} text="TANPA SENJATA" col={BB.red} size={62} ink="#fff" />
    </g>
  );
};
const S20Ambush: React.FC<{t: number}> = ({t}) => {
  const fight = t > T.dihabisi - 0.05;
  return (
    <g>
      <Field t={t} seed={12} ground={1250} />
      {[[60, 1290, 560, 1], [320, 1260, 480, 2], [760, 1270, 520, 3], [1040, 1300, 600, 4]].map(([x, y, h, sd]) => <g key={sd} transform={`translate(${x} ${y})`}><Pohon h={h} seed={sd} /></g>)}
      <path d="M -200 1460 Q 540 1420 1300 1480 L 1300 1720 Q 540 1660 -200 1720 Z" fill={BB.road} />
      {!fight && [0, 1, 2].map((i) => <Tokoh key={i} t={t} x={300 + i * 200 + (t - T.tengah) * 90} y={1580} s={0.5} o={MON[i]} seed={80 + i} mood="happy" {...walk(t, 2.2, i)} />)}
      {fight && [[380, 1600], [560, 1620], [720, 1590]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${-20 + i * 25}) scale(0.4)`}><HatSil hs={MON_HAT} /></g>)}
      <BushEyes t={t} at={T.tengah + 0.3} x={150} y={1880} s={1.1} seed={1} />
      <BushEyes t={t} at={T.tengah + 0.5} x={930} y={1900} s={1.15} seed={2} />
      <FightCloud t={t} at={T.dihabisi - 0.05} x={560} y={1560} r={330} seed={4} />
      <Title t={t} at={T.dihabisi} x={540} y={400} text="DIHABISI." size={190} col={BB.red} />
    </g>
  );
};
const S21Attack: React.FC<{t: number}> = ({t}) => {
  const fall = p(t, T.menyerbu + 0.4, T.menyerbu + 0.8);
  const lead = p(t, T.lalu, T.lalu + 1.2);
  return (
    <g>
      <Field t={t} seed={13} ground={1300} grass={SAND} />
      {[[200, 1380, 0.8], [620, 1360, 0.7], [960, 1390, 0.85]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y})`}><Ger s={s} fall={fall} /></g>)}
      <Charge t={t} at={T.menyerbu - 0.2} dur={1.6} x0={600} x1={1600} y={1600} s={0.45} n={5} who={MON.map((o) => ({o}))} seed={5} mood="scared" />
      <Charge t={t} at={T.lalu + 0.2} dur={1.8} x0={-500} x1={560} y={1820} s={0.55} n={6} who={MAJ.map((o) => ({o, hold: <Spear sw={14} />}))} seed={2} />
      <Tokoh t={t} x={lerp(-200, 720, lead)} y={1860} s={0.75} o={WIJAYA} seed={16} mood="angry" {...(lead > 0 && lead < 1 ? walk(t, 3.6, 0, true) : {})} armR={110} holdR={<Keris sw={7 / 0.75} />} holdRRot={-30} />
      {t > T.ribuan2 && [[300, 1700], [560, 1680], [820, 1720], [420, 1760]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${-30 + i * 22}) scale(${0.36 * pb(t, T.ribuan2 + i * 0.08, T.ribuan2 + i * 0.08 + 0.2)})`}><HatSil hs={MON_HAT} /></g>
      ))}
      <Title t={t} at={T.ribuan2} x={540} y={420} text="RIBUAN" size={210} col={BB.red} />
    </g>
  );
};
const S22Wind: React.FC<{t: number}> = ({t}) => (
  <g>
    <Beach t={t} trees />
    <Clouds t={t} list={[[100, 260, 0.7], [600, 380, 0.8], [1000, 220, 0.6]]} drift={160} />
    <WindLines t={t} />
    <g transform="translate(820 900)"><Bendera t={t * 3} bands={['#3C5E9A', '#F2E6CF']} w={260} h={150} pole={640} sw={7} /></g>
    <g transform="translate(330 1060) scale(1.1)"><Hourglass t={t} at={T.sebentar} /></g>
    <Tag t={t} at={T.angin} x={540} y={420} text="ANGIN MUSIM" col="#9BD9F2" size={66} />
  </g>
);
const S23Flee: React.FC<{t: number}> = ({t}) => {
  const sail = Math.max(0, t - T.danPulang);
  return (
    <g>
      <Beach t={t} />
      {fleet(t, [[700 + sail * 260, 1250, 0.55, 2], [960 + sail * 220, 1330, 0.65, 3]], 0)}
      <Charge t={t} at={T.mereka} dur={1.3} x0={-200} x1={860} y={1700} s={0.5} n={6} who={MON.map((o) => ({o}))} seed={7} mood="scared" />
      <Tokoh t={t} x={140} y={1840} s={0.8} o={WIJAYA} seed={16} mood="grin" armR={120 + Math.sin(t * 8) * 25} />
      <Title t={t} at={T.mereka + 0.3} out={T.danPulang - 0.1} x={540} y={420} text="BURU-BURU!" size={170} col={MONC} />
      <Title t={t} at={T.danPulang} x={540} y={420} text="PULANG." size={200} col={MONC} />
    </g>
  );
};
const S24Irony: React.FC<{t: number}> = ({t}) => {
  const climb = pio(t, T.malah, T.takhta + 0.1);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#F6E7C6" />
      <Rays cx={760} cy={1200} col="#FBF1DA" rot={t * 0.1} />
      <Sea t={t} y={1420} x0={-400} x1={640} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={rp(560 + i * 40, 1500 + i * 70, 520 - i * 80, 80, 6)} fill={i % 2 ? BB.stoneSh : BB.stone} stroke={K} strokeWidth={7} />)}
      <g transform="translate(800 1520) scale(0.85)"><Throne /></g>
      <g transform={`translate(${240 - Math.max(0, t - T.pasukan) * 30} 1440)`}>
        <Junk t={t} s={0.55} seed={4} />
        <Tokoh t={t} x={-20} y={-60} s={0.45} o={GEN} seed={2} mood="sad" sweat />
      </g>
      <QMark t={t} at={T.malah + 0.3} out={99} x={250} y={1000} s={0.8} col={MONC} />
      <Tokoh t={t} x={lerp(560, 800, climb)} y={lerp(1900, 1580, climb)} s={0.85} o={WIJAYA} seed={16} mood={t > T.takhta ? 'proud' : 'smug'} {...(climb > 0 && climb < 1 ? walk(t, 2.4) : {})} />
      <Title t={t} at={T.malah} x={540} y={420} text="MALAH BANTU" size={150} col={BB.gold} />
      <Confetti t={t} at={T.takhta} x={800} y={1100} n={18} spread={600} />
    </g>
  );
};
const S25Crown: React.FC<{t: number}> = ({t}) => (
  <g>
    <JogloHall floor={1460} />
    <g transform="translate(150 1460)"><Umbul t={t} h={720} seed={1} /></g>
    <g transform="translate(930 1460)"><Umbul t={t} h={720} seed={3} col={BB.red} col2={BB.gold} /></g>
    <g transform="translate(540 1440) scale(0.95)"><Throne /></g>
    <Tokoh t={t} x={540} y={1500} s={0.95} o={WIJAYA_RAJA} seed={16} mood="proud" armR={lerp(10, 130, pb(t, T.jadiRaja - 0.1, T.jadiRaja + 0.2))} />
    <ArmyFar t={t} y0={1660} rows={3} s0={0.3} ds={0.06} dy={100} x0={-80} seed={9} cheer={t > T.jadiRaja ? 1 : 0.3} cols={['#9A3A2E', '#2F5A66', '#7A5A2E']} hat={MAJ_HAT} pole="none" />
    <Confetti t={t} at={T.jadiRaja} x={540} y={700} n={30} spread={1000} />
    {t > T.buahPahit - 0.05 && <g transform={`translate(540 560) scale(${pb(t, T.buahPahit - 0.05, T.buahPahit + 0.25)}) rotate(${Math.sin(t * 3) * 6})`}><Maja r={110} /></g>}
    <Title t={t} at={T.majapahit} x={540} y={820} text="MAJAPAHIT" size={170} col={BB.gold} />
  </g>
);

// ================= timeline =================
type Cut = 'cut' | 'whip' | 'drop';
const SCENES: Array<{from: number; x: Cut; C: React.FC<{t: number}>; capY: number}> = [
  {from: 0, x: 'cut', C: S1Fleet, capY: 1860},
  {from: T.isinya - 0.1, x: 'drop', C: S2Army, capY: 1250},
  {from: T.kubilai1 - 0.12, x: 'whip', C: S3Khan, capY: 1860},
  {from: T.gara - 0.12, x: 'drop', C: S4Envoy, capY: 1860},
  {from: T.kerta1 - 0.1, x: 'whip', C: S5King, capY: 1860},
  {from: T.menurut - 0.1, x: 'cut', C: S6Record, capY: 1680},
  {from: T.wajah - 0.1, x: 'cut', C: S6Face, capY: 680},
  {from: T.terus1 - 0.1, x: 'whip', C: S7Boat, capY: 1860},
  {from: T.ya - 0.25, x: 'drop', C: S8Ngamuk, capY: 1860},
  {from: T.tapi1 - 0.1, x: 'whip', C: S9Arrive, capY: 1880},
  {from: T.rajanya - 0.1, x: 'cut', C: S10Empty, capY: 1860},
  {from: T.kerta2 - 0.1, x: 'whip', C: S11Killed, capY: 1870},
  {from: T.nah - 0.12, x: 'drop', C: S12Wijaya, capY: 1860},
  {from: T.lagi - 0.1, x: 'whip', C: S13Tarik, capY: 1250},
  {from: T.datang1 - 0.1, x: 'drop', C: S14Deal, capY: 1860},
  {from: T.setuju - 0.1, x: 'whip', C: S15Battle, capY: 1250},
  {from: T.menyerah - 0.4, x: 'cut', C: S16Surrender, capY: 1250},
  {from: T.terus2 - 0.1, x: 'whip', C: S17Upeti, capY: 1860},
  {from: T.putri - 0.1, x: 'cut', C: S18Putri, capY: 1250},
  {from: T.dan - 0.12, x: 'drop', C: S19Escort, capY: 1250},
  {from: T.tengah - 0.1, x: 'whip', C: S20Ambush, capY: 1860},
  {from: T.lalu - 0.1, x: 'drop', C: S21Attack, capY: 1250},
  {from: T.angin - 0.1, x: 'whip', C: S22Wind, capY: 1860},
  {from: T.mereka - 0.1, x: 'cut', C: S23Flee, capY: 1250},
  {from: T.pasukan - 0.1, x: 'drop', C: S24Irony, capY: 1860},
  {from: T.tahun2 - 0.12, x: 'whip', C: S25Crown, capY: 1860},
];
const whipQ = (t: number, at: number) => pio(t, at - 0.12, at + 0.12);
const dropQ = (t: number, at: number) => pb(t, at - 0.14, at + 0.26);
const sceneAt = (t: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (t >= s.from - 0.06) i = k; });
  return i;
};

export const MongolJawaEpisode: React.FC = () => {
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  const pg = PAGES.find((g) => t >= g.start - 0.06 && t < g.end);
  const si = sceneAt(pg ? pg.start : t);
  return (
    <AbsoluteFill style={{backgroundColor: BB.sky}}>
      <BabadFonts />
      {!draft && <EpisodeAudio vo="audio/vo/babad2.mp3" words={C.words} music="audio/music/babad2.wav" bed={0.42} duck={0.15} sfx={BABAD2_SFX} />}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="bb2-screen"><rect x={0} y={0} width={1080} height={1920} /></clipPath></defs>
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
              <g clipPath="url(#bb2-screen)"><S t={t} /></g>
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
        <BabadCaption t={t} pages={PAGES} y={SCENES[si].capY} hot={HOT} size={92} />
        {t > END && <rect x={0} y={0} width={1080} height={1920} fill={K} opacity={p(t, END + 0.3, END + 1.3)} />}
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════ SFX (BABAD set) — counted: ≤ 45/min ═════════════
const s = (t: number, name: string, vol = 0.55): Sfx => ({t: Math.max(0, t), src: `audio/sfx/babad/${name}.wav`, vol});
const WHIPS = SCENES.filter((x, i) => i > 0 && x.x === 'whip').map((x) => s(x.from - 0.14, 'whoosh', 0.42));
const DROPS = SCENES.filter((x, i) => i > 0 && x.x === 'drop').map((x) => s(x.from + 0.12, 'thud', 0.5));
export const BABAD2_SFX: Sfx[] = [
  ...WHIPS, ...DROPS,
  s(0.05, 'wave', 0.45), s(T.n1293, 'slam', 0.55), s(T.ribuan, 'gong', 0.45),   s(T.n20 - 0.05, 'drum', 0.55),   s(T.kubilai1, 'banner', 0.45), s(T.satu, 'pop', 0.45), s(T.menghukum1, 'slam', 0.55),
  s(T.singasari, 'banner', 0.4),   s(T.kerta1 + 0.15, 'gong', 0.45), s(T.nolak, 'stamp', 0.65),
  s(T.menurut, 'roll', 0.4), s(T.dicap, 'stamp', 0.7), s(T.telinga + 0.05, 'boing', 0.45),   s(T.dipulangin + 0.2, 'sad', 0.45), s(T.ngamuk, 'slam', 0.6),   s(T.gakAda, 'boing', 0.4), s(T.gakAda + 0.3, 'flies', 0.35),
  s(T.tewas1, 'bell', 0.5), s(T.jaya1, 'banner', 0.4),   s(T.muncul, 'gong', 0.5), s(T.wijaya1, 'banner', 0.45),   s(T.lagi + 0.9, 'thud', 0.4), s(T.tarik, 'banner', 0.4), s(T.majanya + 0.45, 'pop', 0.45), s(T.pahit1, 'sad', 0.45),
  s(T.ayo, 'pop', 0.45), s(T.bareng, 'chime', 0.4),
  s(T.setuju + 0.25, 'shout', 0.45), s(T.diserbu + 0.7, 'clang', 0.5), s(T.satuHari, 'slam', 0.45), s(T.menyerah, 'stamp', 0.6),
  s(T.upeti + 0.3, 'chime', 0.45), s(T.jangan + 0.45, 'stamp', 0.5), s(T.putri, 'gulp', 0.4),
  s(T.n200, 'slam', 0.5), s(T.tanpa, 'pop', 0.45), s(T.tengah + 0.3, 'sneak', 0.45), s(T.dihabisi - 0.05, 'shout', 0.5),   s(T.menyerbu - 0.1, 'drum', 0.5), s(T.ribuan2, 'slam', 0.5),
  s(T.angin, 'whoosh', 0.35), s(T.mereka + 0.3, 'shout', 0.4), s(T.danPulang, 'sad', 0.5),
  s(T.malah, 'slam', 0.45), s(T.takhta, 'chime', 0.45),
  s(T.jadiRaja, 'gong', 0.55), s(T.buahPahit, 'pop', 0.45), s(T.majapahit, 'slam', 0.6), s(T.majapahit + 0.3, 'gong', 0.5),
];
// helpers kept for revisions
void JavaMap; void MAP_K; void PLACES; void Pin;
