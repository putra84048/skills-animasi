// REFERENCE DEMO (Kreatorlab Motion Graphics v1.15) — read for structure only: scenes, camera moves, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts, and
// `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// The workspace kept the sets in a separate sets.tsx; in the starter they live in styles/tubuh/props.tsx (import below).
// This episode is PORTRAIT only (its cameras rest on 540/960). For landscape wrap every camera in framed(cam, useFrame()),
// re-place the screen-space titles (fr.pick) and widen/re-frame the shots — see STYLES.md TUBUH → Landscape.
// Facts: TRPV1 fires above ≈43 °C and on capsaicin; capsaicin is fat-soluble (water spreads it), casein + milk fat bind it.
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import wordsFile from './words.json';
import {makeCues} from '../../lib/cues';
import {lerp, pagesFor, StyleFonts, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {Caption, clamp01, eio, ein, eout, Label, Mood, pop, popIO, QMark, squash, TUB, useTubFonts} from '../../styles/tubuh/kit';
import {
  AlarmBoard, BrainChar, Casein, Chili, Cobek, Courier, Eater, EaterMouth, FireCard, FireIcon, Firefighter, Glass, Guard, NerveDoor,
  NoSign, OilBlob, OilDrop, PanicButton, Shout, Snow, Sparkle, Stamp, Tempe, Thermo, thermoY, TUBX, WaveSheet,
  Cam, camAt, Dive, ductPos, Hill, LobeWipe, NerveSet, NV, OutsideSet, SK, SkinSet, Svg, TG, toScreen, TongueSet,
} from '../../styles/tubuh/props';

// TUBUH full episode — "Lidah kamu nggak kebakar, cuma ditipu" (sambal / kapsaisin, 66.85 s VO).
// Outside: a cartoon eater at a table with a cobek → iris dive into the mouth: a pink tongue landscape (papilla hills,
// teeth on the horizon, a slit of daylight) where TRPV1 is a little security guard at a door. Capsaicin = a sneaky oil-blob
// with a FAKE flame hat that sticks to the guard and forces the door → a courier runs up the nerve highway to a naive brain
// (alarm board, fake fire card, PANIK button) → skin cross-section firefighters, runny nose, posterized red cheeks →
// ice water only spreads the oil → milk: casein characters peel it off and carry it away → back outside with milk → wink.

type P2 = [number, number];
type RawWord = {word: string; start: number; end: number};
const WORDS = (wordsFile as RawWord[]).map((w, i) => ({...w, i}));
const C = makeCues({method: 'elevenlabs vo22 (spelling fixed)', duration: 66.85, words: WORDS});
export const TUBUH_DURATION = C.duration + 1.2;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
const W = (i: number, w: string) => {
  const x = WORDS[i];
  if (!x || norm(x.word) !== w) throw new Error(`tubuh word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};
const Q = {
  makan: W(1, 'makan'), sambal: W(2, 'sambal'), terus0: W(3, 'terus'), mulut0: W(4, 'mulut'), rasanya: W(5, 'rasanya'), kebakar0: W(6, 'kebakar'),
  padahal0: W(7, 'padahal'), sambalnya: W(8, 'sambalnya'), dingin0: W(9, 'dingin'), nggak0: W(10, 'nggak'), ada0: W(11, 'ada'), apinya: W(12, 'apinya'),
  sama: W(13, 'sama'), sekali: W(14, 'sekali'), jadi0: W(15, 'jadi'), kebakar1: W(17, 'kebakar'), itu0: W(18, 'itu'), apa: W(19, 'apa'),
  masuk: W(20, 'masuk'), mulut1: W(22, 'mulut'), lidah0: W(25, 'lidah'), penjaga0: W(27, 'penjaga'), kecil: W(28, 'kecil'), namanya0: W(29, 'namanya'),
  trpv1: W(30, 'trpv1'), tugasnya: W(31, 'tugasnya'), cuma0: W(32, 'cuma'), satu: W(33, 'satu'), teriak: W(34, 'teriak'), panas: W(35, 'panas'),
  kalau: W(36, 'kalau'), suhu: W(38, 'suhu'), atas: W(40, 'atas'), sekitar: W(41, 'sekitar'), n43: W(42, '43'), derajat: W(43, 'derajat'),
  nah: W(44, 'nah'), cabai: W(45, 'cabai'), bawa: W(46, 'bawa'), zat: W(47, 'zat'), kapsaisin0: W(49, 'kapsaisin'), kapsaisin1: W(50, 'kapsaisin'),
  nempel: W(52, 'nempel'), penjaga1: W(54, 'penjaga'), maksa: W(57, 'maksa'), pintunya: W(58, 'pintunya'), kebuka: W(59, 'kebuka'),
  sinyal: W(60, 'sinyal'), lari: W(62, 'lari'), otak0: W(64, 'otak'), ada3: W(65, 'ada'), api0: W(66, 'api'), mulut2: W(68, 'mulut'),
  otak1: W(69, 'otak'), percaya: W(70, 'percaya'), aja: W(71, 'aja'), padahal1: W(72, 'padahal'), nggak1: W(73, 'nggak'), api1: W(75, 'api'),
  badan: W(76, 'badan'), panik: W(78, 'panik'), keringat: W(79, 'keringat'), keluar: W(80, 'keluar'), hidung: W(81, 'hidung'), meler: W(82, 'meler'),
  muka: W(83, 'muka'), merah: W(84, 'merah'), semua: W(85, 'semua'), madamin: W(87, 'madamin'), api2: W(88, 'api'), nggak2: W(90, 'nggak'), ada5: W(91, 'ada'),
  terus1: W(92, 'terus'), minum0: W(94, 'minum'), air0: W(95, 'air'), dingin1: W(96, 'dingin'), kok: W(97, 'kok'), makin: W(98, 'makin'), parah: W(99, 'parah'),
  karena: W(100, 'karena'), kayak: W(103, 'kayak'), minyak: W(104, 'minyak'), nggak3: W(105, 'nggak'), larut: W(106, 'larut'), air2: W(109, 'air'),
  ngeratain: W(111, 'ngeratain'), seluruh: W(114, 'seluruh'), mulut3: W(115, 'mulut'), yang2: W(116, 'yang'), ampuh: W(117, 'ampuh'), susu0: W(119, 'susu'),
  protein: W(120, 'protein'), kasein: W(121, 'kasein'), narik: W(124, 'narik'), lepas: W(126, 'lepas'), penjaga2: W(128, 'penjaga'),
  terus2: W(129, 'terus'), dibawa: W(130, 'dibawa'), pergi: W(131, 'pergi'), jadi1: W(132, 'jadi'), kepedesan: W(135, 'kepedesan'),
  jangan: W(136, 'jangan'), buru: W(137, 'buru-buru'), minum1: W(138, 'minum'), es: W(139, 'es'), lidah1: W(140, 'lidah'), nggak4: W(142, 'nggak'),
  kebakar2: W(143, 'kebakar'), dia: W(144, 'dia'), cuma3: W(145, 'cuma'), ditipu: W(147, 'ditipu'),
};
const PAGES = pagesFor(C.words, 4, 22);
const T = TUB;
const X = TUBX;

// ===================================================================== scene clock (s)
const S = {
  dive1: [Q.masuk, Q.masuk + 0.78], // outside mouth → tongue
  door: [29.74, 30.24], // tongue door → nerve highway
  wipe1: [37.42, 37.92], // brain room → skin section
  out1: [38.86, 39.3], // skin → face (iris out of the cheek)
  in1: [40.88, 41.34], // face → skin surface (iris into the cheek)
  wipe2: [43.36, 43.82], // skin → outside
  dive2: [46.56, 47.16], // outside mouth → tongue
  out2: [59.5, 60.12], // tongue → outside (iris out of the mouth)
  dive3: [63.36, 63.96], // outside mouth → tongue end card
};
const k = (t: number, s: number[]) => eio(t, s[0], s[1]);

// ===================================================================== helpers
type Key = [number, P2];
const track = (t: number, keys: Key[]): P2 => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, p0] = keys[i], [t1, p1] = keys[i + 1];
    if (t < t1) {
      const q = eio(t, t0, t1);
      return [lerp(p0[0], p1[0], q), lerp(p0[1], p1[1], q)];
    }
  }
  return keys[keys.length - 1][1];
};
const trackN = (t: number, keys: [number, number][]) => track(t, keys.map(([a, b]) => [a, [b, 0]] as Key))[0];
const arc = (q: number, a: P2, b: P2, hop: number): P2 => [lerp(a[0], b[0], q), lerp(a[1], b[1], q) - Math.sin(q * Math.PI) * hop];

// ===================================================================== OUTSIDE (eater at the table)
const HEADP: P2 = [460, 700];
const HR = 210;
const MOUTH_W: P2 = [HEADP[0], HEADP[1] + HR * 0.52];
const CHEEK_W: P2 = [HEADP[0] - HR * 0.5, HEADP[1] + HR * 0.34];
const COBEK: P2 = [780, 1335];
const ES_X = 125, MILK_X = 300, GLASS_Y = 1300, GS = 0.85;
const RREST: P2 = [390, 470], RDIP: P2 = [400, 545], RMOUTH: P2 = [128, 112], RLOW: P2 = [360, 452];
const LREST: P2 = [-330, 585], LDRINK: P2 = [-57, 177], LHOLD: P2 = [-250, 430];
const lGrab = (gx: number): P2 => [gx - HEADP[0], GLASS_Y - 89 - HEADP[1]];

const outCam = (t: number): Cam => camAt(t, {x: 520, y: 945, s: 1.15}, [
  {from: 0, to: 3.6, s: 1.2},
  {from: 3.62, to: 4.2, x: 740, y: 1150, s: 1.75},
  {from: 6.3, to: 6.95, x: 520, y: 940, s: 1.18},
  {from: 7.3, to: 8.1, x: 460, y: 840, s: 1.5},
  {from: 9.35, to: 10.05, x: MOUTH_W[0], y: MOUTH_W[1], s: 2.2},
  {from: 37.0, to: 37.5, x: 450, y: 770, s: 1.9}, // face close-up (hidden until 38.86)
  {from: 41.4, to: 42.0, x: 500, y: 960, s: 1.12}, // phase C (hidden until 43.36)
  {from: 45.8, to: 46.5, x: MOUTH_W[0], y: MOUTH_W[1], s: 1.6},
  {from: 60.12, to: 60.9, x: 500, y: 960, s: 1.12},
  {from: 62.95, to: 63.34, x: MOUTH_W[0], y: MOUTH_W[1], s: 1.6},
]);

type PS = {mood: Mood; look: P2; flush: number; mouth: EaterMouth; open: number; sweat: number; drip: number; flames: number; steam: number;
  hR: P2; hL: P2; rotR: number; bitten: boolean; sauce: number; glass: 'none' | 'es' | 'milk'; gRot: number; gFill: number};
const personAt = (t: number): PS => {
  if (t < 20) {
    // A — eats sambal, burns, confused
    const hR = track(t, [[0, RREST], [0.62, RREST], [0.95, RDIP], [1.3, RDIP], [1.6, [380, 420]], [1.95, RMOUTH], [2.12, RMOUTH], [2.55, RLOW], [3.5, RLOW], [3.9, [560, 520]], [6.3, [560, 520]], [6.8, RLOW]]);
    const rotR = trackN(t, [[0, -2], [0.62, -2], [0.95, 16], [1.3, 16], [1.6, -6], [1.95, 0], [2.12, 0], [2.55, 6]]);
    const burn = t >= Q.kebakar0;
    const flush = t < Q.rasanya ? 0 : t < Q.rasanya + 0.13 ? 1 : t < Q.kebakar0 ? 2 : 3;
    const mouth: EaterMouth = t < 1.9 ? 'closed' : t < Q.rasanya ? 'chew' : t < Q.kebakar0 ? 'O' : t < 9.9 ? 'fire' : 'O';
    const open = mouth === 'O' ? (t < 9.9 ? 0.55 : lerp(0.7, 1.3, eout(t, 9.9, Q.masuk))) : mouth === 'fire' ? 0.75 + 0.25 * pop(t, Q.kebakar1 - 0.05) - 0.25 * eio(t, 3.4, 4) : 1;
    const flames = burn ? pop(t, Q.kebakar0, 0.4) * (0.9 - 0.3 * eio(t, 3.6, 4.4)) + 0.5 * popIO(t, Q.kebakar1 - 0.05, Q.itu0 + 0.3) : 0;
    const mood: Mood = t < 1.9 ? 'happy' : t < Q.rasanya ? 'happy' : t < 6.3 ? 'shock' : t < Q.jadi0 ? 'curious' : t < Q.kebakar1 ? 'sneaky' : 'shock';
    const look: P2 = t < 0.6 ? [0.3, 0.6] : t < 1.7 ? [0.7, 0.8] : t < 2.4 ? [0, 0] : t < 6.3 ? [0, -0.2] : t < 7.2 ? [0.6, -0.4] : [0, 0.1];
    return {mood, look, flush, mouth, open, sweat: pop(t, Q.kebakar0 + 0.2), drip: 0, flames, steam: pop(t, Q.kebakar0 + 0.1, 0.5),
      hR, hL: LREST, rotR, bitten: t > 2.02, sauce: eout(t, 0.98, 1.25), glass: 'none', gRot: 0, gFill: 0.75};
  }
  if (t < 42) {
    // B — face close-up: runny nose, cheeks go red in bands
    const flush = t < Q.muka ? 1 : t < Q.merah ? 2 : 3;
    return {mood: 'shock', look: t < Q.muka ? [0, 0.4] : [0, 0], flush, mouth: 'fire', open: 0.6, sweat: 1, drip: eout(t, Q.meler - 0.05, Q.meler + 0.5) + 0.25 * eio(t, Q.meler + 0.5, 40.8),
      flames: 0.45, steam: 0.7, hR: RLOW, hL: LREST, rotR: 6, bitten: true, sauce: 0, glass: 'none', gRot: 0, gFill: 0.75};
  }
  if (t < 52) {
    // C — drinks ice water, gets worse
    const hL = track(t, [[43.8, LREST], [44.02, LREST], [44.28, lGrab(ES_X)], [44.34, lGrab(ES_X)], [Q.minum0 + 0.12, LDRINK], [45.05, LDRINK], [45.45, LHOLD]]);
    const gRot = trackN(t, [[44.34, 0], [Q.minum0 + 0.12, 40], [45.05, 40], [45.45, 8]]);
    const drinking = t > Q.minum0 + 0.05 && t < 45.1;
    const mouth: EaterMouth = drinking ? 'closed' : t < 46.3 ? 'fire' : 'O';
    return {mood: drinking ? 'happy' : 'shock', look: t < 44.3 ? [-0.6, 0.6] : [0, 0], flush: 3, mouth, open: mouth === 'O' ? lerp(0.6, 1.3, eout(t, 46.3, 46.55)) : 0.8 + 0.2 * pop(t, Q.makin),
      sweat: 1, drip: 0.6, flames: drinking ? 0.25 : 0.7 + 0.55 * pop(t, Q.makin, 0.45), steam: 0.8 + 0.4 * pop(t, Q.makin),
      hR: RLOW, hL, rotR: 6, bitten: true, sauce: 0, glass: t > 44.34 ? 'es' : 'none', gRot, gFill: lerp(0.75, 0.3, eio(t, Q.minum0 + 0.15, 45.0))};
  }
  // D — calm, spicy again, picks milk not ice
  const hR = track(t, [[60.1, RLOW], [60.3, RLOW], [60.58, RMOUTH], [60.72, RMOUTH], [61.05, RLOW]]);
  const rotR = trackN(t, [[60.3, 6], [60.58, 0], [60.72, 0], [61.05, 6]]);
  const hL = track(t, [[60.1, LREST], [Q.jangan - 0.05, LREST], [Q.jangan + 0.2, [-345, 400]], [Q.buru, [-345, 400]], [62.5, lGrab(MILK_X)], [62.56, lGrab(MILK_X)], [62.8, LDRINK], [63.0, LDRINK], [63.22, LHOLD]]);
  const gRot = trackN(t, [[62.56, 0], [62.8, 40], [63.0, 40], [63.22, 8]]);
  const spicy = t > Q.kepedesan - 0.02 && t < 63.0;
  const drinking = t > 62.72 && t < 63.02;
  const flush = !spicy ? 0 : t < 60.95 ? 1 : 2;
  const mouth: EaterMouth = t < 60.62 ? 'smile' : t < Q.kepedesan ? 'chew' : drinking ? 'closed' : spicy ? 'fire' : t < 63.12 ? 'smile' : 'O';
  return {mood: spicy && !drinking ? 'shock' : 'happy', look: t > Q.jangan && t < 62.6 ? [-0.8, 0.5] : [0, 0], flush, mouth,
    open: mouth === 'O' ? lerp(0.5, 1.3, eout(t, 63.12, 63.36)) : 0.6, sweat: spicy ? 0.7 : 0, drip: 0, flames: spicy && !drinking ? 0.45 : 0, steam: spicy ? 0.5 : 0,
    hR, hL, rotR, bitten: t > 60.65, sauce: 1, glass: t > 62.56 ? 'milk' : 'none', gRot, gFill: lerp(0.8, 0.35, eio(t, 62.82, 63.0))};
};

const OutsideScene: React.FC<{t: number}> = ({t}) => {
  const cam = outCam(t);
  const P = personAt(t);
  const tempe = <g transform={`translate(${-20 * 0.9} 0)`}><Tempe rot={P.rotR} bitten={P.bitten} sauce={P.sauce} s={0.9} /></g>;
  const gr = (P.gRot * Math.PI) / 180;
  const held = P.glass !== 'none' ? <Glass x={-Math.sin(gr) * 89} y={Math.cos(gr) * 89} rot={P.gRot} s={GS} kind={P.glass === 'es' ? 'water' : 'milk'} fill={P.gFill} /> : undefined;
  const phaseC = t > 42 && t < 52;
  const phaseD = t > 52;
  // thermometer in the sambal (A)
  const thUp = eout(t, Q.sambalnya - 0.05, Q.sambalnya + 0.35) * (1 - ein(t, 6.6, 7.0));
  const cold = eio(t, Q.dingin0, Q.dingin0 + 0.45);
  return (
    <Svg>
      <OutsideSet t={t} cam={cam} front={(
        <g>
          {thUp > 0.01 && <g clipPath="url(#thClip)"><Thermo x={COBEK[0] - 90} y={COBEK[1] - 60 + (1 - thUp) * 330} level={lerp(0.62, 0.16, cold)} color={cold > 0.5 ? X.cold : '#F2A33A'} h={330} w={44} rot={8} /></g>}
          <clipPath id="thClip"><rect x={COBEK[0] - 400} y={-3000} width={800} height={3000 + COBEK[1] - 96} /></clipPath>
          <Cobek x={COBEK[0]} y={COBEK[1]} dip={eio(t, 0.9, 1.2) * (1 - eio(t, 1.6, 2.2))} />
          {!(phaseC && P.glass === 'es') && (phaseC || (phaseD && t < 63.6)) && <Glass x={ES_X} y={GLASS_Y} s={GS} kind="water" fill={phaseD ? 0.75 : 0.75} />}
          {phaseD && P.glass !== 'milk' && <Glass x={MILK_X} y={GLASS_Y} s={GS} kind="milk" fill={0.8} />}
          {/* world labels */}
          <Label x={COBEK[0]} y={COBEK[1] - 250} text="[SAMBAL]" size={66} q={popIO(t, Q.sambal, Q.padahal0 - 0.1)} rot={-4} />
          <Snow x={COBEK[0] - 230} y={COBEK[1] - 330} size={34} q={popIO(t, Q.dingin0 + 0.1, 6.5)} rot={t * 20} />
          <Label x={COBEK[0] - 150} y={COBEK[1] - 410} text="[DINGIN]" size={56} q={popIO(t, Q.dingin0, 6.5)} fill="#CFEFFF" rot={-5} />
          <FireIcon x={COBEK[0] + 90} y={COBEK[1] - 330} size={150} q={popIO(t, Q.ada0, 6.55)} t={t} />
          <NoSign x={COBEK[0] + 90} y={COBEK[1] - 330} r={98} q={popIO(t, Q.apinya, 6.55)} />
          <QMark x={760} y={480} q={popIO(t, Q.sekali, Q.jadi0 + 0.6)} size={120} rot={12} />
          <QMark x={240} y={420} q={popIO(t, Q.apa, Q.masuk + 0.1)} size={130} rot={-12} />
          <QMark x={690} y={400} q={popIO(t, Q.apa + 0.12, Q.masuk + 0.1)} size={100} rot={10} />
          {phaseD && <NoSign x={ES_X} y={GLASS_Y - 92} r={86} q={popIO(t, Q.jangan + 0.04, 63.2)} />}
        </g>
      )}>
        <g transform={`translate(${HEADP[0]} ${HEADP[1]})`}>
          <Eater t={t} r={HR} mood={P.mood} look={P.look} flush={P.flush} mouth={P.mouth} open={P.open} sweat={P.sweat} drip={P.drip}
            flames={P.flames} steam={P.steam} handR={P.hR} handL={P.hL} itemR={tempe} itemL={held} />
        </g>
      </OutsideSet>
      {/* screen titles */}
      <Label x={540} y={250} text="KEBAKAR?!" size={130} q={popIO(t, Q.kebakar0, Q.padahal0 - 0.15)} fill={T.gold} rot={-3} />
      <Label x={540} y={250} text="[HIDUNG MELER]" size={78} q={t > 38 && t < 42 ? popIO(t, Q.meler, Q.muka - 0.1) : 0} />
      <Label x={540} y={250} text="[MUKA MERAH]" size={84} q={t > 38 && t < 42 ? popIO(t, Q.merah, 41.2) : 0} fill="#FF8C96" />
 <Label x={540} y={250} text="[AIR ES]" size={90} q={phaseC ? popIO(t, Q.minum0, Q.makin - 0.12) : 0} fill="#CFEFFF" />
      <Label x={540} y={250} text="MAKIN PARAH?!" size={110} q={phaseC ? popIO(t, Q.makin, 46.5) : 0} fill={T.gold} rot={-3} />
      <Label x={540} y={250} text="[KEPEDESAN]" size={84} q={phaseD ? popIO(t, Q.kepedesan, Q.jangan - 0.1) : 0} />
      <Label x={540} y={250} text="JANGAN ES!" size={104} q={phaseD ? popIO(t, Q.jangan, 62.6) : 0} fill="#CFEFFF" rot={-3} />
      <Label x={540} y={250} text="MINUM SUSU" size={104} q={phaseD ? popIO(t, Q.minum1, 63.3) : 0} fill={T.gold} rot={-3} />
    </Svg>
  );
};

// ===================================================================== TONGUE (inside the mouth)
const G = TG.G;
const DOOR = {x: 470, w: 200, h: 290};
const DOOR_C: P2 = [DOOR.x, G - DOOR.h / 2];
const GX = 800, GR = 105, GY = G - GR * 1.07;
const BR = 60;
const STUCK: P2 = [650, G - 64];
const HILLS: Hill[] = [{x: -950, w: 480, h: 360, tone: 0}, {x: -330, w: 520, h: 430, tone: 1}, {x: 470, w: 620, h: 520}, {x: 1700, w: 560, h: 440}, {x: 2350, w: 480, h: 360, tone: 1}];
const MINI = [{door: -330, guard: -170}, {door: 1700, guard: 1860}];
const CHILI: P2 = [1300, G - 80];
const CHR = 130;
const OOZE: P2 = [CHILI[0] - CHR * 1.85, G - 30];
const BLOB_FREE: P2 = [1000, G - 64];
const COPIES: P2[] = [[-70, G - 58], [1150, G - 58], [470, G - 560], [1330, G - 58], [220, G - 58]];
const THX = 1060;

const tongueCam = (t: number): Cam => camAt(t, {x: 560, y: 1000, s: 0.62}, [
  {from: 10.9, to: 12.4, x: 540, y: 1060, s: 0.72},
  {from: Q.penjaga0 - 0.05, to: 13.2, x: 650, y: 1180, s: 1.1},
  {from: Q.namanya0 - 0.1, to: 14.05, x: 780, y: 1150, s: 1.55},
  {from: Q.tugasnya - 0.1, to: 16.1, x: 780, y: 1120, s: 1.2},
  {from: Q.kalau - 0.1, to: 19.0, x: 880, y: 1060, s: 0.98},
  {from: Q.nah - 0.1, to: 22.3, x: 1000, y: 1100, s: 0.85},
  {from: Q.kapsaisin1 - 0.05, to: 25.65, x: 780, y: 1150, s: 1.08},
  {from: Q.nempel, to: 26.3, x: 690, y: 1170, s: 1.35},
  {from: Q.kebuka - 0.15, to: 28.75, x: 640, y: 1170, s: 1.2},
  {from: 29.2, to: S.door[0] - 0.02, x: DOOR_C[0], y: DOOR_C[1], s: 1.6},
  {from: 40, to: 41, x: 700, y: 1150, s: 1.6}, // tongue B (hidden until 46.56)
  {from: Q.air2 - 0.05, to: 51.1, x: 560, y: 1150, s: 0.66},
  {from: Q.yang2 - 0.1, to: 53.5, x: 660, y: 1150, s: 1.7},
  {from: 58.3, to: 59.2, x: 560, y: 1060, s: 1.12},
  {from: 61, to: 62, x: 690, y: 1150, s: 1.5}, // end card (hidden until 63.36)
  {from: 64.0, to: 68, x: 700, y: 1160, s: 1.62},
]);

const guardAt = (t: number) => {
  let mood: Mood = 'happy', look: P2 = [0, 0.2], armL = -25, armR = -25, mega = 0, open = 1, rot = 0, wink = 0;
  const [sx0, sy0] = squash(t, Q.penjaga0, 0.14);
  let sx = sx0, sy = sy0;
  if (t < Q.penjaga0) { look = [Math.sin(t * 1.3) * 0.8, 0.1]; }
  else if (t < Q.tugasnya) { mood = t < Q.namanya0 ? 'cheer' : 'smug'; armR = t < Q.trpv1 ? 95 : 60; look = [0, 0]; }
  else if (t < Q.teriak) { mood = 'curious'; armR = t > Q.satu - 0.1 ? 85 : 20; look = [0, -0.3]; }
  else if (t < Q.kalau) {
    mega = eout(t, Q.teriak - 0.05, Q.teriak + 0.3) * (1 - ein(t, 18.2, 18.45));
    mood = t > Q.panas - 0.08 && t < 18.25 ? 'shock' : 'curious'; open = t > Q.panas - 0.08 ? 1.3 : 0.6; armR = 10; look = [0.2, 0];
    const [a, b] = squash(t, Q.panas, 0.12); sx = a; sy = b;
  } else if (t < Q.nah) { mood = t > Q.derajat ? 'shock' : 'curious'; look = [1, -0.5]; armR = t > Q.n43 ? 40 : -20; }
  else if (t < Q.kapsaisin1) { mood = 'curious'; look = [0.9, 0.3]; }
  else if (t < Q.nempel) { mood = 'happy'; look = [-1, -0.2]; armL = 20; } // oblivious, looking away
  else if (t < Q.kebuka) {
    mood = 'shock'; look = [-0.9, 0.5]; armL = 60; armR = 60;
    rot = -4 + Math.sin((t - Q.nempel) * 9) * 2.5;
  } else if (t < 47) {
    mega = eout(t, Q.kebuka, Q.kebuka + 0.25); mood = 'shock'; open = 1.25; armR = 10; look = [0.3, -0.1];
  } else if (t < Q.lepas) {
    mega = 1; mood = 'shock'; open = 1.1 + 0.15 * Math.sin(t * 5); armR = 10; look = [-0.3, 0];
  } else if (t < 60) {
    mega = 1 - eio(t, Q.lepas, Q.lepas + 0.35); mood = t < Q.pergi ? 'happy' : 'cheer'; look = [-0.9, 0.2]; armR = t > Q.pergi ? 70 : -20;
  } else {
    mood = t < Q.dia ? 'happy' : 'smug'; look = t < Q.dia ? [-0.4, 0.2] : [0, 0]; wink = t > Q.ditipu - 0.06 ? 1 : 0; armR = t > Q.ditipu ? 75 : -20;
    if (t > Q.ditipu) { const [a, b] = squash(t, Q.ditipu, 0.1); sx = a; sy = b; }
  }
  return {mood, look, armL, armR, mega, open, rot, wink, sx, sy};
};

/** Oil blob (capsaicin) position + pose. */
const blobAt = (t: number) => {
  let p: P2 = OOZE, s = 0, mood: Mood = 'sneaky', look: P2 = [-0.8, 0.2], armL = -20, armLen = 0.55, sx = 1, sy = 1, rot = 0, hat = 0;
  if (t < Q.bawa) return null;
  s = eout(t, Q.bawa, Q.zat + 0.3);
  hat = pop(t, Q.kapsaisin0 + 0.05);
  if (t < Q.kapsaisin1) {
    p = [lerp(OOZE[0], BLOB_FREE[0], eout(t, Q.bawa, Q.zat + 0.3)), lerp(OOZE[1], BLOB_FREE[1], eout(t, Q.bawa, Q.zat + 0.3))];
    const [a, b] = squash(t, Q.zat, 0.18); sx = a; sy = b; look = [0.2, 0];
  } else if (t < Q.nempel) {
    const j = eio(t, 25.2, Q.nempel);
    const walk = eio(t, Q.kapsaisin1, 25.2);
    p = j > 0 ? arc(j, [BLOB_FREE[0] - 40, BLOB_FREE[1]], STUCK, 300) : [BLOB_FREE[0] - 40 * walk, BLOB_FREE[1] - Math.abs(Math.sin((t - Q.kapsaisin1) * 9)) * 10];
    rot = j > 0 ? -Math.sin(j * Math.PI) * 25 : 0;
  } else {
    p = STUCK;
    const [a, b] = squash(t, Q.nempel, 0.22, 0.5); sx = 0.86 * a; sy = 1.06 * b;
    if (t > Q.maksa - 0.1 && t < Q.kebuka + 0.1) { armL = 57; armLen = 1.95; mood = 'sneaky'; look = [-1, -0.4]; const [c, d] = squash(t, Q.pintunya, 0.1); sx *= c; sy *= d; }
    else if (t < Q.maksa) { look = [0, 0]; }
    else { look = [0.3, 0.1]; mood = 'smug'; }
    // water: it floats and bobs
    if (t > 49.0 && t < Q.lepas) p = [STUCK[0], STUCK[1] - Math.sin((t - 49) * 3.4) * 7 * eio(t, 49, 49.4)];
    if (t > Q.narik - 0.05) { mood = 'shock'; look = [-0.8, -0.2]; const pull = eio(t, Q.narik, Q.lepas); sx = lerp(0.86, 1.18, pull); sy = lerp(1.06, 0.88, pull); p = [STUCK[0] - pull * 30, p[1]]; }
    if (t > Q.lepas) {
      // yanked off, lifted over the casein, carried away left
      const up = eout(t, Q.lepas, Q.lepas + 0.35);
      const go = eio(t, Q.dibawa - 0.1, 59.45);
      p = [lerp(lerp(STUCK[0] - 30, 470, up), -320, go), lerp(STUCK[1], G - 285, up) - Math.abs(Math.sin((t - Q.dibawa) * 8)) * 12 * (go > 0 && go < 1 ? 1 : 0)];
      const [a, b] = squash(t, Q.lepas, 0.2); sx = a; sy = b; mood = 'sad'; look = [0.6, 0.6]; rot = -10;
    }
  }
  return {p, s, mood, look, armL, armLen, sx, sy, rot, hat};
};

const CAS = [
  {x0: 540, emerge: Q.protein, seed: 61},
  {x0: 400, emerge: Q.protein + 0.12, seed: 62},
  {x0: 250, emerge: Q.protein + 0.22, seed: 63},
];

const TongueScene: React.FC<{t: number}> = ({t}) => {
  const cam = tongueCam(t);
  const g = guardAt(t);
  const b = blobAt(t);
  const doorOpen = t < Q.kebuka ? 0 : t < Q.pergi ? eout(t, Q.kebuka, Q.kebuka + 0.3) : 1 - eio(t, Q.pergi, Q.pergi + 0.3);
  const rattle = t > Q.maksa && t < Q.kebuka ? Math.sin((t - Q.maksa) * 16) * 3 * eio(t, Q.maksa, Q.pintunya) : 0;
  // thermometer (A)
  const thQ = popIO(t, Q.kalau, Q.nah + 0.15);
  const thLevel = lerp(0.18, 0.86, eio(t, Q.suhu, Q.derajat + 0.15));
  const MARK = 0.7;
  const thHot = thLevel > MARK;
  // chili (A)
  const chFall = ein(t, Q.cabai - 0.28, Q.cabai + 0.2);
  const chOut = eio(t, Q.kapsaisin1, Q.kapsaisin1 + 0.7);
  const chiliOn = t > Q.cabai - 0.2 && chOut < 1;
  const [csx, csy] = squash(t, Q.cabai + 0.2, 0.18);
  const [zsx, zsy] = squash(t, Q.zat, 0.12);
  // courier (A end)
  const cq = pop(t, Q.sinyal);
  const cIn = eio(t, Q.sinyal + 0.12, S.door[0] + 0.1);
  // liquids (B)
  const waterIn = eout(t, 48.9, Q.larut);
  const milkFront = lerp(-1600, 2600, eio(t, Q.susu0 - 0.25, Q.susu0 + 0.8));
  const liquidDown = eio(t, 59.2, 59.6);
  const waterTop = G - 60 + liquidDown * 600;
  const showWater = t > 48.8 && t < 61;
  const showMilk = t > Q.susu0 - 0.3 && t < 61;
  // copies (B): spread by the water
  const copyAt = (i: number) => {
    const t0 = Q.ngeratain + i * 0.17;
    const q = eio(t, t0, t0 + 0.6);
    return {q, at: t0 + 0.6, p: arc(q, [STUCK[0], STUCK[1] - 20], COPIES[i], 420 + i * 40)};
  };
  const copiesOn = t > Q.ngeratain && t < Q.susu0 + 0.6;
  const miniScream = (i: number) => t > Q.ngeratain + i * 0.17 + 0.6 && t < Q.susu0 + 0.4;
  const casein = CAS.map((c, i) => {
    const e = eout(t, c.emerge, c.emerge + 0.4);
    const go = eio(t, Q.dibawa - 0.1, 59.45);
    const x = i < 2 ? lerp(c.x0, c.x0 - 820, go) : c.x0;
    const hop = i < 2 && go > 0 && go < 1 ? Math.abs(Math.sin((t - Q.dibawa) * 8 + i)) * 14 : 0;
    const y = lerp(G + 90, G - 75 - 70 * 0.62, e) - hop;
    const lift = i < 2 && t > Q.narik - 0.1;
    return {x, y, e, lift, seed: c.seed};
  });
  const endOn = t > 62;
  return (
    <Svg>
      <TongueSet t={t} cam={cam} hills={HILLS} fg={!(showWater && waterIn > 0.5) && !showMilk}
        behind={endOn && (
          <g>
            <OilBlob id="peek" t={t} x={640} y={lerp(G - 330, G - 470, eout(t, Q.dia, Q.dia + 0.4))} r={58} seed={9} mood="sad" look={[0.7, 0.4]} hat={1} hatTilt={-28} armL={-30} armR={-30} />
          </g>
        )}>
        {/* mini doors + guards on the side papillae */}
        {MINI.map((m, i) => (
          <g key={i}>
            <NerveDoor x={m.door} y={G} w={130} h={190} open={0} />
            <Guard id={`mg${i}`} t={t} x={m.guard} y={G - 56 * 1.07} r={56} seed={30 + i} mood={miniScream(i) ? 'shock' : 'happy'} look={[i ? -0.5 : 0.5, 0]} mega={miniScream(i) ? 1 : 0} />
          </g>
        ))}
        {/* the TRPV1 door + courier inside */}
        <NerveDoor x={DOOR.x} y={G} w={DOOR.w} h={DOOR.h} open={doorOpen} rattle={rattle} />
        {cq > 0 && cIn < 1 && t < 31 && (
          <Courier id="cour0" t={t} x={DOOR.x - 10} y={G - 70 - cIn * 40} r={lerp(56, 30, cIn)} seed={12} mood="shock" look={[0.3, -0.4]} sx={cq} sy={cq} feet="run" run={t * 20} armR={70} armL={60} />
        )}
        {/* thermometer */}
        {thQ > 0.01 && <Thermo x={THX} y={G - 62} level={thLevel} color={thHot ? X.hot : X.cold} h={560} w={66} mark={MARK} q={thQ} />}
        {/* chili */}
        {chiliOn && <Chili id="chili" t={t} x={CHILI[0] + chOut * 700} y={lerp(-300, CHILI[1], chFall)} r={CHR} mood={t > Q.bawa ? 'smug' : 'happy'} look={[-0.7, 0.3]} sx={csx * zsx} sy={csy * zsy} rot={chOut * 8} />}
        {/* guard */}
        <Guard id="guard" t={t} x={GX} y={GY} r={GR} seed={3} mood={g.mood} look={g.look} armL={g.armL} armR={g.armR} mega={g.mega} mouthOpen={g.open} rot={g.rot} wink={g.wink} sx={g.sx} sy={g.sy} />
        {/* the blob */}
        {b && b.s > 0.01 && t < 59.6 && (
          <OilBlob id="blob" t={t} x={b.p[0]} y={b.p[1]} r={BR} seed={5} mood={b.mood} look={b.look} armL={b.armL} armLen={b.armLen} armR={-20}
            sx={b.sx * b.s} sy={b.sy * b.s} rot={b.rot} hat={b.hat} />
        )}
        {/* copies riding the water */}
        {copiesOn && COPIES.map((_, i) => {
          const c = copyAt(i);
          if (c.q <= 0) return null;
          const [a, bb] = squash(t, c.at, 0.2);
          const off = eio(t, Q.susu0 + 0.1, Q.susu0 + 0.6);
          return <OilBlob key={i} id={`cp${i}`} t={t} x={c.p[0]} y={c.p[1] + off * 300} r={44} seed={40 + i} mood="sneaky" look={[0, 0.3]} sx={a} sy={bb} hat={1} arms={false} />;
        })}
        {/* casein (B) */}
        {showMilk && casein.map((c, i) => c.e > 0.01 && (
          <Casein key={i} id={`cas${i}`} t={t} x={c.x} y={c.y} r={70} seed={c.seed} mood={t > Q.pergi ? 'cheer' : c.lift ? 'happy' : 'curious'} look={[0.7, -0.3]}
            armL={c.lift ? 95 : -10} armR={c.lift ? 95 : i < 2 ? 30 : -10} feet="stub" />
        ))}
        {/* liquids over the floor */}
        {showWater && waterIn > 0.01 && <WaveSheet x0={lerp(3000, -3000, waterIn)} x1={3200} top={waterTop} t={t} color={X.water} shade={X.waterShade} lead={waterIn < 1 ? lerp(3000, -3000, waterIn) - 60 : undefined} />}
        {showMilk && <WaveSheet x0={-3200} x1={milkFront} top={G - 75 + liquidDown * 600} t={t + 1.3} color={X.milk} shade={X.milkShade} />}
        {/* screaming bubbles */}
        <Shout x={GX + 150} y={GY - 255} text="PANAS!" size={62} q={popIO(t, Q.panas, 18.3)} rot={-6} />
        <Shout x={GX + 70} y={GY - 250} text="PANAS!" size={50} q={popIO(t, Q.kebuka + 0.1, Q.sinyal - 0.1)} rot={-8} />
        <Shout x={t < Q.ngeratain ? GX + 80 : GX - 20} y={t < Q.ngeratain ? GY - 250 : GY - 275} text="PANAS!" size={50} q={t > 46 ? popIO(t, 47.4, Q.ngeratain - 0.2) + popIO(t, 52.3, Q.narik) : 0} rot={-6} />
        {MINI.map((m, i) => <Shout key={i} x={m.guard + (i ? -40 : 40)} y={G - 250} text="PANAS!" size={42} q={miniScream(i) ? pop(t, Q.ngeratain + i * 0.17 + 0.62) : 0} rot={i ? 6 : -6} />)}
        {/* world labels */}
        <Label x={GX + 200} y={GY - 120} text="1" size={170} q={popIO(t, Q.satu, Q.teriak - 0.05)} fill={T.gold} rot={8} />
        <Label x={THX - 140} y={G - 62 + thermoY(MARK, 560, 66)} text="±43°C" size={72} q={popIO(t, Q.n43, Q.nah + 0.1)} fill={T.gold} anchor="end" />
        <Label x={THX} y={G - 720} text="[SUHU]" size={58} q={popIO(t, Q.suhu, Q.n43 - 0.05)} />
        <Label x={CHILI[0]} y={G - 230} text="[CABAI]" size={62} q={popIO(t, Q.cabai + 0.2, Q.kapsaisin0 - 0.05)} rot={4} />
        <Label x={BLOB_FREE[0] - 20} y={G - 260} text="[KAPSAISIN]" size={60} q={popIO(t, Q.kapsaisin0, Q.kapsaisin1 + 0.4)} fill="#FFC07A" rot={-4} />
        <Label x={STUCK[0] - 10} y={G - 280} text="[NEMPEL!]" size={56} q={popIO(t, Q.nempel + 0.05, Q.maksa - 0.1)} rot={-5} />
        <Label x={DOOR.x} y={G - DOOR.h - 120} text="[KEBUKA!]" size={60} q={popIO(t, Q.kebuka + 0.05, Q.sinyal - 0.4)} fill={T.gold} rot={-4} />
        <Label x={DOOR.x} y={G - DOOR.h - 120} text="[SINYAL]" size={60} q={popIO(t, Q.sinyal, S.door[0] + 0.3)} fill="#FFE680" rot={4} />
        <OilDrop x={STUCK[0] - 190} y={G - 330} size={130} q={popIO(t, Q.kayak, Q.nggak3 - 0.05)} />
        <Label x={STUCK[0] - 70} y={G - 330} text="=" size={90} q={popIO(t, Q.kayak + 0.1, Q.nggak3 - 0.05)} />
        <Label x={STUCK[0] + 20} y={G - 470} text="[MINYAK]" size={64} q={popIO(t, Q.minyak, Q.nggak3 - 0.05)} fill="#FFC07A" rot={-3} />
        <Label x={STUCK[0] + 30} y={G - 290} text="[NGGAK LARUT]" size={58} q={popIO(t, Q.larut, Q.air2 - 0.1)} fill="#CFEFFF" rot={-4} />
        <Label x={CAS[0].x0 - 30} y={G - 260} text="[KASEIN]" size={60} q={popIO(t, Q.kasein, Q.narik - 0.1)} />
        <Label x={STUCK[0] - 120} y={G - 420} text="[LEPAS!]" size={64} q={popIO(t, Q.lepas + 0.05, Q.dibawa)} fill={T.gold} rot={-5} />
        {[[DOOR.x - 60, G - DOOR.h - 60], [DOOR.x + 90, G - DOOR.h - 30], [GX + 120, GY - 150], [GX - 40, GY - 190]].map(([x, y], i) => (
          <Sparkle key={i} x={x} y={y} size={30 + (i % 2) * 12} q={popIO(t, Q.pergi + i * 0.06, Q.pergi + 0.8 + i * 0.06)} rot={i * 20} />
        ))}
        {t > 64 && [[GX + 150, GY - 190], [GX - 150, GY - 120]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} size={28 + i * 8} q={pop(t, Q.ditipu + 0.1 + i * 0.1)} rot={i * 25 + t * 10} />)}
      </TongueSet>
      {/* screen-space titles */}
      <Label x={540} y={300} text="[LIDAH]" size={96} q={popIO(t, Q.lidah0, Q.penjaga0 - 0.05)} />
      <Label x={540} y={250} text="[PENJAGA]" size={70} q={t < 20 ? popIO(t, Q.penjaga0, Q.tugasnya - 0.1) : 0} />
      <Label x={540} y={370} text="KECIL" size={92} q={t < 20 ? popIO(t, Q.kecil, Q.namanya0 - 0.05) : 0} fill={T.gold} rot={-3} />
      <Label x={540} y={385} text="TRPV1" size={150} q={t < 20 ? popIO(t, Q.trpv1, Q.tugasnya - 0.1) : 0} fill={T.gold} rot={-3} />
      <Label x={540} y={280} text="[TUGAS]" size={76} q={t < 20 ? popIO(t, Q.tugasnya, Q.teriak - 0.05) : 0} />
      <Label x={540} y={270} text="[SUSU]" size={96} q={t > 50 && t < 60 ? popIO(t, Q.susu0, Q.protein - 0.1) : 0} />
      <Label x={540} y={200} text="LIDAHMU" size={70} q={endOn ? popIO(t, Q.lidah1, Q.dia) : 0} />
      <Label x={540} y={315} text="NGGAK KEBAKAR" size={100} q={endOn ? popIO(t, Q.nggak4, Q.dia) : 0} fill={T.gold} rot={-2} />
      <Label x={540} y={190} text="CUMA" size={70} q={endOn ? pop(t, Q.cuma3) : 0} />
      <Label x={540} y={330} text="[DITIPU]" size={170} q={endOn ? pop(t, Q.ditipu, 0.42) : 0} fill={T.gold} rot={-3} />
    </Svg>
  );
};

// ===================================================================== NERVE + BRAIN ROOM
const FLOOR = NV.FLOOR;
const CR = 70, BRR = 205;
const COUR_LAND: P2 = [330, FLOOR - CR * 1.07];
const BTN_X = 441;
const BRAIN: P2 = [780, FLOOR - BRR * 0.92];
const nerveCam = (t: number): Cam => camAt(t, {x: NV.NX, y: 3300, s: 1}, [
  {from: 29.98, to: Q.otak0 - 0.02, x: 600, y: 1040, s: 1.2},
  {from: Q.padahal1 - 0.08, to: Q.padahal1 + 0.45, x: 470, y: 1110, s: 1.75},
  {from: Q.badan - 0.1, to: Q.badan + 0.4, x: 610, y: 1060, s: 1.15},
]);
const NerveScene: React.FC<{t: number}> = ({t}) => {
  const cam = nerveCam(t);
  // courier: up the tube, hop out, hold up the card
  const runQ = eio(t, 29.85, 30.5);
  const hop = eio(t, 30.5, Q.otak0 + 0.12);
  const cp: P2 = hop > 0 ? arc(hop, [NV.NX, FLOOR - 50], COUR_LAND, 160) : [NV.NX, lerp(3700, FLOOR - 40, runQ)];
  const [lsx, lsy] = squash(t, Q.otak0 + 0.12, 0.18);
  const cardQ = popIO(t, Q.ada3 - 0.1, Q.badan - 0.05);
  const hand: P2 = [COUR_LAND[0] + CR * 1.175, COUR_LAND[1] - CR * 0.316];
  // brain
  const nod = t > Q.percaya && t < Q.aja + 0.4 ? Math.abs(Math.sin((t - Q.percaya) * 6.5)) * 14 : 0;
  const bMood: Mood = t < Q.ada3 ? 'curious' : t < Q.otak1 ? 'shock' : t < Q.padahal1 ? 'happy' : t < Q.badan ? 'happy' : 'shock';
  const raise = eout(t, Q.badan + 0.25, Q.panik - 0.06);
  const slam = ein(t, Q.panik - 0.06, Q.panik);
  const armsUp = raise * (1 - slam);
  const press = slam * (1 - eio(t, Q.panik + 0.12, Q.panik + 0.35) * 0.6);
  const [bsx, bsy] = squash(t, Q.ada3, 0.1);
  const btnQ = eout(t, Q.badan + 0.05, Q.badan + 0.4);
  const boardLit = t > Q.ada3 ? 1 : 0;
  return (
    <Svg>
      <NerveSet t={t} cam={cam}>
        {/* speed lines behind the courier in the tube */}
        {runQ > 0 && runQ < 1 && [-50, 0, 50].map((dx, i) => <line key={i} x1={NV.NX + dx} y1={cp[1] + 90 + i * 20} x2={NV.NX + dx} y2={cp[1] + 300 + i * 30} stroke={T.white} strokeWidth={10} strokeLinecap="round" />)}
        <AlarmBoard x={610} y={560} w={800} lines={t < Q.panik ? ['ADA API', 'DI MULUT!'] : ['PANIK!', 'SEMUA SIAGA!']} q={pop(t, Q.ada3)} t={t} lit={boardLit} size={84} />
        <BrainChar id="brain" t={t} x={BRAIN[0]} y={BRAIN[1] + nod} r={BRR} seed={8} mood={bMood} look={t < Q.otak1 ? [-0.8, 0.5] : t < Q.badan ? [-0.2, 0.1] : [0, 0.6]}
          armL={lerp(lerp(-20, 110, armsUp), -10, slam)} armR={lerp(lerp(-20, 110, armsUp), 10, slam)} lidMin={t > Q.percaya && t < Q.aja + 0.4 ? 0.55 : 0} sx={bsx} sy={bsy} />
        {btnQ > 0.01 && <g transform={`translate(${BTN_X} ${FLOOR}) scale(1 ${btnQ}) translate(${-BTN_X} ${-FLOOR})`}><PanicButton x={BTN_X} y={FLOOR} s={0.55} press={press} label="" /></g>}
        <Courier id="cour" t={t} x={cp[0]} y={cp[1]} r={CR} seed={12} mood={t < Q.ada3 ? 'shock' : t < Q.padahal1 ? 'cheer' : 'smug'} look={hop > 0 ? [0.8, -0.3] : [0, -0.8]}
          feet={hop >= 1 ? 'stub' : 'run'} run={t * 22} armR={hop >= 1 ? 60 : 80} armL={hop >= 1 ? -20 : 70} sx={lsx} sy={lsy} />
        <FireCard x={hand[0] + 24} y={hand[1] - 78} w={140} q={cardQ} rot={8 + Math.sin(t * 3) * 2} t={t} />
        <Stamp x={hand[0] + 24} y={hand[1] - 66} text="PALSU" size={36} q={popIO(t, Q.api1, Q.badan - 0.05, 0.3)} rot={-16} />
        <Label x={BRAIN[0]} y={BRAIN[1] - BRR - 40} text={t < Q.percaya ? '[OTAK]' : '[PERCAYA AJA]'} size={58} q={popIO(t, Q.otak1, Q.padahal1 - 0.1) * (t > Q.percaya ? squash(t, Q.percaya, 0.08)[0] : 1)} />
        <Label x={COUR_LAND[0] - 10} y={COUR_LAND[1] - 140} text="[SINYAL]" size={54} q={popIO(t, Q.otak0 + 0.1, Q.ada3 - 0.1)} fill="#FFE680" />
      </NerveSet>
    </Svg>
  );
};

// ===================================================================== SKIN (sweat-gland firefighters)
const FR = 56;
const skinCam = (t: number): Cam => camAt(t, {x: 540, y: 1010, s: 1.0}, [{from: 39.5, to: 40.0, x: 540, y: 640, s: 1.18}]);
const FLAME_TGT: P2 = [540, 380];
const SkinScene: React.FC<{t: number}> = ({t}) => {
  const cam = skinCam(t);
  const B = t > 40;
  const spray = B ? eout(t, 41.38, 41.75) * (1 - eio(t, Q.ada5 - 0.05, Q.ada5 + 0.3)) : 0;
  return (
    <Svg>
      <SkinSet t={t} cam={cam}>
        {SK.PORES.map((px, i) => {
          if (!B) {
            const climb = eout(t, Q.keringat - 0.1 + i * 0.08, Q.keluar - 0.05 + i * 0.04);
            const out = eio(t, Q.keluar + i * 0.05, Q.keluar + 0.35 + i * 0.05);
            const s = climb < 1 ? climb : 1 + out * ((FR * 1.07) / SK.DEPTH);
            const [x, y] = ductPos(px, s);
            const jump = Math.sin(out * Math.PI) * 70;
            const drops = Array.from({length: 5}, (_, d) => {
              const q = lin01(t, Q.keluar + 0.02 + d * 0.06, Q.keluar + 0.62 + d * 0.06);
              if (q <= 0 || q >= 1) return null;
              const ang = -90 + (d - 2) * 24;
              const vx = Math.cos((ang * Math.PI) / 180) * 260, vy = Math.sin((ang * Math.PI) / 180) * 420;
              return <path key={d} d="M 0 -20 Q 14 3 0 11 Q -14 3 0 -20 Z" transform={`translate(${px + vx * q} ${SK.TOP - 20 + vy * q + 520 * q * q})`} fill={T.sweat} stroke={T.ink} strokeWidth={3.5} />;
            });
            return (
              <g key={i}>
                {drops}
                <Firefighter id={`ff${i}`} t={t} x={x} y={y - jump} r={FR} seed={50 + i} mood={out > 0 ? 'cheer' : 'shock'} look={[0, -1]} armL={70} armR={70} feet={climb < 1 ? 'run' : 'stub'} run={t * 18 + i} />
              </g>
            );
          }
          const fx = px, fy = SK.TOP - FR * 1.07;
          const aim = i === 1 ? -90 : i === 0 ? -55 : -125;
          const [nx, ny] = [fx + FR * 0.7 + Math.cos((aim * Math.PI) / 180) * FR * 0.75, fy + FR * 0.1 + Math.sin((aim * Math.PI) / 180) * FR * 0.75];
          const shrug = t > Q.ada5;
          const tip: P2 = [nx, ny];
          const ctrl: P2 = [lerp(tip[0], FLAME_TGT[0], 0.5), Math.min(tip[1], FLAME_TGT[1]) - 160];
          const d = `M ${tip[0]} ${tip[1]} Q ${ctrl[0]} ${ctrl[1]} ${FLAME_TGT[0] + (i - 1) * 40} ${FLAME_TGT[1] + 40}`;
          return (
            <g key={i}>
              {spray > 0.01 && (
                <g>
                  <path d={d} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - spray} stroke={T.ink} strokeWidth={34} fill="none" strokeLinecap="round" />
                  <path d={d} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - spray} stroke={X.water} strokeWidth={22} fill="none" strokeLinecap="round" />
                </g>
              )}
              <Firefighter id={`fs${i}`} t={t} x={fx} y={fy} r={FR} seed={60 + i} mood={shrug ? 'curious' : 'shock'} look={shrug ? [i === 0 ? 1 : -1, 0] : [0, -1]}
                armL={shrug ? 45 : 20} armR={shrug ? 45 : 40} nozzle={shrug ? 0 : 1} aim={aim} />
            </g>
          );
        })}
        {B && (
          <g transform={`translate(${FLAME_TGT[0]} ${FLAME_TGT[1]}) scale(${3.0 * pop(t, 41.4)})`}>
            <path d="M 0 -52 C 14 -30 40 -24 36 6 C 33 30 18 44 0 44 C -20 44 -36 30 -36 8 C -36 -12 -22 -18 -16 -34 C -8 -22 -4 -30 0 -52 Z" fill="none" stroke={T.ink} strokeWidth={4} strokeDasharray="10 8" strokeLinejoin="round" />
          </g>
        )}
        {B && <QMark x={FLAME_TGT[0] + 10} y={FLAME_TGT[1] - 10} q={pop(t, Q.nggak2)} size={110} rot={8} />}
      </SkinSet>
      <Label x={540} y={250} text="[KELENJAR KERINGAT]" size={64} q={!B ? popIO(t, Q.keringat, 38.8) : 0} />
      <Label x={540} y={250} text="[APINYA MANA?]" size={78} q={B ? popIO(t, Q.api2, 43.3) : 0} fill={T.gold} rot={-3} />
    </Svg>
  );
};
const lin01 = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

// ===================================================================== episode
export const SambalEpisode: React.FC = () => {
  const {t} = useTime();
  useTubFonts();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;

  const holeOut = (camT: number, wp: P2) => toScreen(outCam(camT), wp[0], wp[1]);
  const mouthR = (camT: number, open: number) => HR * 0.13 * open * outCam(camT).s;
  let scene: React.ReactNode;
  if (t < S.dive1[0]) scene = <OutsideScene t={t} />;
  else if (t < S.dive1[1]) scene = <Dive q={k(t, S.dive1)} hole={holeOut(S.dive1[0], MOUTH_W)} r0={mouthR(S.dive1[0], 1.3) * 0.95} outer={<OutsideScene t={S.dive1[0]} />} inner={<TongueScene t={t} />} />;
  else if (t < S.door[0]) scene = <TongueScene t={t} />;
  else if (t < S.door[1]) scene = <Dive q={k(t, S.door)} hole={[540, 960]} r0={(DOOR.w / 2) * 1.6} h0={DOOR.h * 1.6} shape="arch" rim={T.goldShade} outer={<TongueScene t={S.door[0]} />} inner={<NerveScene t={t} />} />;
  else if (t < S.wipe1[0]) scene = <NerveScene t={t} />;
  else if (t < S.wipe1[1]) scene = <LobeWipe q={k(t, S.wipe1)} a={<NerveScene t={t} />} b={<SkinScene t={t} />} />;
  else if (t < S.out1[0]) scene = <SkinScene t={t} />;
  else if (t < S.out1[1]) scene = <Dive q={1 - k(t, S.out1)} hole={holeOut(S.out1[0], CHEEK_W)} r0={HR * 0.2 * outCam(S.out1[0]).s} rim={T.blush} outer={<OutsideScene t={S.out1[1]} />} inner={<SkinScene t={t} />} />;
  else if (t < S.in1[0]) scene = <OutsideScene t={t} />;
  else if (t < S.in1[1]) scene = <Dive q={k(t, S.in1)} hole={holeOut(S.in1[0], CHEEK_W)} r0={HR * 0.2 * outCam(S.in1[0]).s} rim={T.blush} outer={<OutsideScene t={S.in1[0]} />} inner={<SkinScene t={t} />} />;
  else if (t < S.wipe2[0]) scene = <SkinScene t={t} />;
  else if (t < S.wipe2[1]) scene = <LobeWipe q={k(t, S.wipe2)} a={<SkinScene t={t} />} b={<OutsideScene t={t} />} />;
  else if (t < S.dive2[0]) scene = <OutsideScene t={t} />;
  else if (t < S.dive2[1]) scene = <Dive q={k(t, S.dive2)} hole={holeOut(S.dive2[0], MOUTH_W)} r0={mouthR(S.dive2[0], 1.3) * 0.95} outer={<OutsideScene t={S.dive2[0]} />} inner={<TongueScene t={t} />} />;
  else if (t < S.out2[0]) scene = <TongueScene t={t} />;
  else if (t < S.out2[1]) scene = <Dive q={1 - k(t, S.out2)} hole={holeOut(S.out2[0], MOUTH_W)} r0={mouthR(S.out2[0], 1.0)} outer={<OutsideScene t={S.out2[1]} />} inner={<TongueScene t={t} />} />;
  else if (t < S.dive3[0]) scene = <OutsideScene t={t} />;
  else if (t < S.dive3[1]) scene = <Dive q={k(t, S.dive3)} hole={holeOut(S.dive3[0], MOUTH_W)} r0={mouthR(S.dive3[0], 1.3) * 0.95} outer={<OutsideScene t={S.dive3[0]} />} inner={<TongueScene t={t} />} />;
  else scene = <TongueScene t={t} />;

  return (
    <AbsoluteFill style={{background: T.wall, overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/tubuh.mp3" words={C.words} music="audio/music/tubuh.wav" bed={0.4} duck={0.14} sfx={TUBUH_SFX} />}
      {scene}
      <Caption t={t} pages={PAGES} />
    </AbsoluteFill>
  );
};

// ===================================================================== SFX (audio/sfx/tubuh/<name>.wav)
const s = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/tubuh/${name}.wav`, vol});
export const TUBUH_SFX: Sfx[] = [
  s(0.95, 'squish', 0.35), s(2.0, 'squish', 0.3), s(Q.kebakar0, 'sizzle', 0.45), s(3.62, 'whoosh', 0.25), s(Q.sambalnya, 'pop', 0.3),
  s(Q.dingin0, 'sparkle', 0.3), s(Q.ada0, 'pop', 0.3), s(Q.apinya, 'pop', 0.4), 
  s(S.dive1[0], 'whoosh', 0.42), s(Q.penjaga0, 'boing', 0.32), s(Q.trpv1, 'pop', 0.4), 
  s(Q.panas, 'alarm', 0.45), s(Q.kalau, 'slide', 0.3), s(Q.n43, 'pop', 0.35), s(Q.cabai - 0.1, 'whoosh', 0.3), s(Q.cabai + 0.2, 'boing', 0.4),
  s(Q.zat, 'squish', 0.42), s(Q.kapsaisin0 + 0.05, 'sizzle', 0.3), s(Q.nempel, 'squish', 0.5), s(Q.kebuka, 'boing', 0.45),
  s(S.door[0], 'whoosh', 0.42), s(Q.ada3, 'alarm', 0.4), s(Q.api1, 'pop', 0.42), s(Q.panik, 'alarm', 0.32), s(S.wipe1[0], 'whoosh', 0.28),
  s(Q.keluar, 'drip', 0.45), s(Q.meler, 'sniff', 0.5), s(41.4, 'splash', 0.3), s(Q.ada5, 'boing', 0.28),
  s(S.wipe2[0], 'whoosh', 0.25), s(Q.minum0 + 0.1, 'gulp', 0.5), s(Q.makin, 'sizzle', 0.4), s(S.dive2[0], 'whoosh', 0.35), s(Q.kayak, 'bubble', 0.3),
  s(48.95, 'splash', 0.5), s(Q.ngeratain + 0.6, 'pop', 0.28), s(Q.susu0 - 0.1, 'splash', 0.45), s(Q.protein, 'bubble', 0.35),
  s(Q.lepas, 'boing', 0.45), s(Q.pergi, 'chime', 0.4), s(S.out2[0], 'whoosh', 0.3), s(Q.kepedesan, 'sizzle', 0.25),
  s(Q.jangan + 0.04, 'pop', 0.35), s(62.82, 'gulp', 0.42), s(S.dive3[0], 'whoosh', 0.32), s(Q.ditipu, 'sparkle', 0.4), s(66.7, 'dong', 0.45),
];
