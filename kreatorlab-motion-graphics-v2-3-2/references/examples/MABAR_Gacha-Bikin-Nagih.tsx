// REFERENCE DEMO (Kreatorlab Motion Graphics v1.10) — read for structure only: scenes, camera moves, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts, and
// `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// A `getInputProps()` draft switch, if present, was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import {makeCues} from '../../lib/cues';
import {CaptionPage} from '../../components/WordCaptions';
import {camera, lerp, p, pagesFor, pb, pio, Pose, rnd, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {
  Avatar, Burst, Chip, Cloud, Confetti, Cursor, Hot, Look, MabarCaption, MabarFonts, MB, Platform, Puff, Rays, rp, Sparkle, SysLine, HEAD, UI,
} from '../../styles/mabar/kit';
import {
  Brain, Bubble, Button, Chest, Clipboard, FlagBE, Gavel, Gem, Item, ItemCard, ItemKind, LabBg, Meter, Panel, Pigeon, SkinnerBox, SlamCard, Stamp, Stars,
} from '../../styles/mabar/props';
import wordsFile from './words.json';

// MABAR episode — "Kenapa gacha bikin nagih?": a gacha addict avatar, Skinner's pigeon box (fixed vs variable
// ratio), the 2003 dopamine-uncertainty finding (peak at 50:50), the near-miss slot (2009 study), Belgium 2018
// loot-box ruling, and the twist: zoom out — the player was inside Skinner's box all along.

const K = MB.ink;
const C = makeCues(wordsFile);
const a = C.at;
export const MABAR_DURATION = C.duration + 1.2;
const END = C.duration;

const T = {
  tarikan: a('tarikan'), lagi: a('lagi pasti'), pasti: a('pasti'), dapet: a('dapet'), kalimat: a('kalimat'), udah: a('udah'), sepuluh: a('sepuluh'), kan: a('kan'),
  kenapa: a('kenapa'), gacha: a('gacha'), susah: a('susah'), banget: a('banget'), dihentiin: a('dihentiin'),
  jawabannya: a('jawabannya'), sebuah: a('sebuah'), kotak1: a('kotak', 0), tahun50: a('tahun lima'), psikolog: a('psikolog'), skinner: a('skinner'),
  menaruh: a('menaruh'), merpati: a('merpati'), kotak2: a('kotak', 1), patuk: a('patuk tombol'), keluar: a('keluar makanan'),
  kalau: a('kalau makanannya'), setiap: a('setiap'), kali2: a('setiap kali') + 0.44, merpatinya: a('merpatinya'), santai: a('santai'),
  tapi: a('tapi kalau'), acak: a('acak'), kadang1: a('kadang sekali'), patuk1: a('patuk', 1), kadang2: a('kadang dua'), duaPuluh: a('dua puluh'),
  merpatinya2: a('merpatinya', 1), berhenti: a('berhenti'), matuk: a('matuk'),
  namanya: a('namanya'), jadwal: a('jadwal'), variabel: a('variabel'), hadiah: a('hadiah yang'), ditebak: a('ditebak'),
  dan: a('dan otak'), otak: a('otak kita'), mirip: a('mirip'),
  tahun03: a('tahun 2003'), n2003: a('2003'), peneliti: a('peneliti'), otakMonyet: a('otak monyet'), monyet: a('monyet'), sinyal: a('sinyal'), dopamin: a('dopamin'),
  paling: a('paling kuat'), peluang: a('peluangnya'), n50: a('50'), banding: a('banding'), n50b: a('50', 1),
  jadi2: a('jadi yang'), nagih: a('nagih'), bukan: a('bukan hadiahnya'), tapi2: a('tapi mungkin-nya'), mungkin: a('mungkin-nya'),
  belum: a('belum'), hampir: a('hampir menang'), dua: a('dua bintang'), keluar3: a('keluar', 2), ketiga: a('ketiga'), meleset: a('meleset'), satuKotak: a('satu kotak'),
  riset: a('riset'), n2009: a('2009'), hampir2: a('hampir menang', 1), makin: a('makin'), mainLagi: a('main lagi'), menyalakan: a('menyalakan'), sama: a('sama'), beneran: a('beneran'),
  makanya: a('makanya'), n2018: a('2018'), regulator: a('regulator'), belgia: a('belgia'), menyatakan: a('menyatakan'), loot: a('loot'), berbayar: a('berbayar'),
  melanggar: a('melanggar'), hukum: a('hukum'), judi2: a('judi', 1),
  jadi3: a('jadi lain'), tanganmu: a('tanganmu'), gatel: a('gatel'), tarik: a('tarik lagi'), ingat: a('ingat'), bukan2: a('bukan lagi'), mainGame: a('main game'),
  kamu3: a('kamu lagi jadi'), merpati3: a('merpati di kotaknya'), kotaknya: a('kotaknya'), skinner2: a('skinner', 1),
};

const PAGES: CaptionPage[] = pagesFor(C.words, 2, 13);
const HOT: Hot = {
  gacha: MB.gold, dihentiin: MB.red, kotak: MB.gold, skinner: MB.gold, merpati: MB.pink, makanan: MB.green, santai: MB.green, acak: MB.red,
  matuk: MB.red, variabel: MB.gold, ditebak: MB.red, mirip: MB.gold, '2003': MB.gold, dopamin: MB.pink, '50': MB.gold, nagih: MB.red, mungkinnya: MB.gold,
  hampir: MB.red, menang: MB.gold, meleset: MB.red, '2009': MB.gold, sama: MB.gold, '2018': MB.gold, belgia: MB.gold, judi: MB.red, gatel: MB.red, ingat: MB.gold,
};

// ---------- cast ----------
const HERO: Look = {shirt: '#22B8A6', shirtSh: '#178A7C', pants: '#3A3F7A', pantsSh: '#2A2E5E', shoe: '#FFFFFF', hair: 'spiky', hairCol: '#3B2A1E', hairSh: '#26190F'};
const SKINNER: Look = {shirt: '#FFFFFF', shirtSh: MB.grey, lapels: '#5C7CFA', bowtie: MB.red, glasses: true, hair: 'bald', hairCol: '#B4ADC8', hairSh: '#9C95B5', pants: '#4A4560', pantsSh: '#36324A', shoe: '#2A2438'};
const PENELITI: Look = {shirt: '#FFFFFF', shirtSh: MB.grey, lapels: MB.pink, glasses: true, hair: 'bob', hairCol: '#2E2440', hairSh: '#1B1530', pants: '#3A3F7A', pantsSh: '#2A2E5E', shoe: '#2A2438'};
const MONYET: Look = {skin: '#9A6A43', skinSh: '#7A5130', face: '#E9C29A', ears: '#9A6A43', hair: 'none', hairCol: '#9A6A43', hairSh: '#7A5130', shirt: '#9A6A43', shirtSh: '#7A5130', pants: '#8A5C38', pantsSh: '#6E4528', shoe: '#5A3820'};
const HAKIM: Look = {shirt: '#26213A', shirtSh: '#191528', lapels: '#FFFFFF', glasses: true, hair: 'bald', hairCol: '#E9E6F2', hairSh: '#C9C4DB', pants: '#26213A', pantsSh: '#191528', shoe: '#191528'};

// ---------- shared bits ----------
const cam = (pose: Pose, children: React.ReactNode) => (
  <g transform={`translate(540 960) rotate(${pose.r}) scale(${pose.s}) translate(${-pose.x} ${-pose.y})`}>{children}</g>
);
const Sky: React.FC<{t: number; seed?: number}> = ({t, seed = 0}) => (
  <g>
    <rect x={-3000} y={-3000} width={7000} height={7000} fill={MB.sky} />
    <rect x={-3000} y={1000} width={7000} height={4000} fill={MB.skyLo} />
    {[[150, 260, 0.8], [760, 120, 0.6], [980, 420, 0.9], [320, 640, 0.55], [-200, 520, 0.7], [1300, 300, 0.8]].map(([x, y, s], i) => (
      <Cloud key={i} x={x + ((t * (14 + i * 3) + seed * 200) % 1600) - 200} y={y} s={s} />
    ))}
  </g>
);
/** Drop-in with squash on landing. */
const land = (t: number, at: number, h = 900) => {
  const dy = lerp(-h, 0, p(t, at, at + 0.3, (x) => x * x));
  const k = t - (at + 0.3);
  const sq = k > 0 && k < 0.42 ? Math.sin((k / 0.42) * Math.PI) * 0.18 * (1 - k / 0.42) : 0;
  return {dy, sx: 1 + sq, sy: 1 - sq, on: t >= at};
};
const hop = (t: number, at: number, h = 60, d = 0.4) => {
  const k = t - at;
  return k > 0 && k < d ? -Math.sin((k / d) * Math.PI) * h : 0;
};
const StarBits: React.FC<{t: number; at: number; pts: Array<[number, number]>; col?: string}> = ({t, at, pts, col = MB.gold}) => (
  <g>{pts.map(([x, y], i) => <Sparkle key={i} t={t} at={at + i * 0.1} x={x} y={y} col={col} />)}</g>
);

// ═════════════ 1 · GACHA (0 → jawabannya) ═════════════
const PULLS = [T.tarikan, T.lagi, T.pasti, 3.45, 3.72, 3.99, 4.26, 4.53, 4.8, T.sepuluh];
const RESULTS: Array<{kind: ItemKind; name: string}> = [
  {kind: 'sandal', name: 'Sendal Jepit'}, {kind: 'stone', name: 'Batu Biasa'}, {kind: 'sock', name: 'Kaos Kaki'},
  {kind: 'stone', name: 'Batu Biasa'}, {kind: 'sock', name: 'Kaos Kaki'}, {kind: 'sandal', name: 'Sendal Jepit'}, {kind: 'stone', name: 'Batu Biasa'},
  {kind: 'sock', name: 'Kaos Kaki'}, {kind: 'sandal', name: 'Sendal Jepit'}, {kind: 'stone', name: 'Batu Biasa'},
];
const pullsDone = (t: number) => PULLS.filter((x) => t >= x).length;
const BUBBLES = Array.from({length: 9}, (_, i) => ({at: T.kalimat + 0.05 + i * 0.21, x: i % 2 ? 690 + rnd(i) * 80 : 330 + rnd(i + 3) * 80, y: 960 - i * 72, rot: (rnd(i * 7) - 0.5) * 12}));

const SceneGacha: React.FC<{t: number}> = ({t}) => {
  const n = pullsDone(t);
  const last = n > 0 ? PULLS[n - 1] : -9;
  const stop = t >= T.kenapa - 0.1;
  const res = n > 0 ? RESULTS[n - 1] : null;
  const cardQ = n > 0 ? pb(t, last + 0.08, last + 0.3) : 1;
  const press = PULLS.some((x) => t >= x - 0.02 && t < x + 0.1) ? 1 : 0;
  const gems = Math.max(0, 1000 - n * 100);
  const bubblesOut = p(t, T.kenapa - 0.3, T.kenapa - 0.05);
  // cursor
  const btn = {x: 540, y: stop ? 870 : 950};
  const stopBtn = {x: 540 + p(t, T.banget, T.banget + 0.3) * 520, y: 1020};
  const cur = (() => {
    if (!stop) return {x: btn.x + 60 + (press ? 0 : 20), y: btn.y + 30 + (press ? 0 : 16)};
    const k1 = pio(t, T.kenapa, T.gacha);
    const k2 = pio(t, T.susah, T.susah + 0.38);
    const wob = t > T.susah && t < T.dihentiin ? Math.sin(t * 40) * 10 : 0;
    const x = lerp(lerp(900, stopBtn.x + 40, k1), btn.x + 70, k2) + wob;
    const y = lerp(lerp(1500, 1040, k1), btn.y + 30, k2);
    return {x, y};
  })();
  const heroMood = t < T.tarikan + 0.4 ? 'grin' : t < T.dapet ? (t - last < 0.5 ? 'angry' : 'smug') : t < T.kalimat ? 'grin' : t < T.kan ? 'smug' : t < T.kenapa ? 'grin' : t < T.dihentiin ? 'sad' : 'shock';
  return (
    <g>
      <Sky t={t} />
      <Platform x={-80} y={1700} w={1240} h={400} seed={3} />
      <Panel x={540} y={680} w={900} h={stop ? 820 : 760} title="GACHA">
        <g transform="translate(300 -300)">
          <path d={rp(-120, -34, 240, 68, 34)} fill={K} />
          <Gem x={-80} y={0} s={0.8} />
          <text x={-40} y={16} fill={gems === 0 ? MB.red : '#fff'} style={{fontFamily: UI, fontWeight: 900, fontSize: 42}}>{gems}</text>
        </g>
        {n === 0 ? (
          <g>
            <ItemCard x={0} y={-60} s={0.92} kind="sword" stars={5} name="Pedang Naga" t={t} />
            <g transform="translate(-300 -270) rotate(-10)">
              <path d={rp(-90, -30, 180, 60, 30)} fill={MB.red} stroke={K} strokeWidth={6} />
              <text x={0} y={14} textAnchor="middle" fill="#fff" style={{fontFamily: UI, fontWeight: 900, fontSize: 34}}>LANGKA!</text>
            </g>
          </g>
        ) : (
          res && <ItemCard x={0} y={stop ? -110 : -60} s={stop ? 0.78 : 0.92} kind={res.kind} stars={3} name={res.name} q={cardQ} rot={(1 - cardQ) * 10} />
        )}
        {!stop && <Button x={0} y={270} w={440} label="TARIK x1" press={press} gem="100" />}
      </Panel>
      {stop && <Button x={btn.x} y={btn.y} w={560} h={130} label="TARIK LAGI" size={64} pulse={(t * 1.6) % 1} press={t > T.dihentiin && t < T.dihentiin + 0.12 ? 1 : 0} />}
      {stop && <Button x={stopBtn.x} y={stopBtn.y} w={300} h={84} size={40} label="BERHENTI" col={MB.grey} sh={MB.greySh} q={1 - p(t, T.banget + 0.1, T.banget + 0.35) * 0.55} />}
      <Avatar t={t} x={540} y={2090} s={1.15} look={HERO} mood={heroMood} seed={4} sweat={t > T.kan - 0.1}
        armL={t > T.dapet && t < T.dapet + 0.9 ? 150 : 8} armR={t > T.dapet && t < T.dapet + 0.9 ? 150 : 8} lx={stop ? 0.3 : 0} ly={-0.6} tag="kamu" tagQ={0} />
      {/* "satu lagi, pasti dapet!" ×9 */}
      {BUBBLES.map((b, i) => (
        <Bubble key={i} x={b.x} y={b.y} text="satu lagi, pasti dapet!" size={34} rot={b.rot} q={pb(t, b.at, b.at + 0.2) * (1 - bubblesOut)} />
      ))}
      <Burst t={t} at={T.sepuluh} out={T.kenapa - 0.3} x={820} y={420} text="10x!" s={0.5} rot={8} />
      {[0, 1, 2].map((i) => n > i && t < PULLS[i] + 0.6 && t > PULLS[i] + 0.1 && <Sparkle key={i} t={t} at={PULLS[i] + 0.12} x={700} y={420} col="#fff" />)}
      <Burst t={t} at={T.dihentiin + 0.05} out={T.jawabannya - 0.1} x={820} y={1330} text="?!" s={0.42} rot={10} />
      <Cursor x={cur.x} y={cur.y} press={press || (t > T.dihentiin && t < T.dihentiin + 0.12) ? 1 : 0} ring={press ? 0.5 : p(t, T.dihentiin, T.dihentiin + 0.35, (x) => x)} />
    </g>
  );
};

// ═════════════ 2 · LAB: Skinner box (jawabannya → dan) ═════════════
// pecks: fixed (one per food), then random: once → food, 20 → food, then frantic
const PECKS_FIXED = [T.patuk + 0.1, T.kalau + 0.25, T.setiap - 0.05, T.kali2 - 0.1];
const PECK_ONCE = T.patuk1;
const RAPID0 = T.kadang2 + 0.05, RAPID_DT = 10 / 60; // 6 pecks/s = exactly 10 frames per peck (no beat, no strobe); counter is 1:1 with visible pecks
const FRANTIC_END = T.namanya + 0.2;
const pecksAt = (t: number) => {
  let n = PECKS_FIXED.filter((x) => t >= x).length + (t >= PECK_ONCE ? 1 : 0);
  if (t >= RAPID0) n += Math.min(Math.floor((t - RAPID0) / RAPID_DT) + 1, Math.floor((FRANTIC_END - RAPID0) / RAPID_DT));
  return n;
};
const FOODS = [...PECKS_FIXED.map((x) => x + 0.16), PECK_ONCE + 0.16, RAPID0 + 19 * RAPID_DT + 0.1];
const peckAnim = (t: number) => {
  const single = [...PECKS_FIXED, PECK_ONCE, T.patuk + 0.1].map((x) => (t >= x - 0.08 && t < x + 0.14 ? Math.sin(((t - x + 0.08) / 0.22) * Math.PI) : 0)).reduce((m, v) => Math.max(m, v), 0);
  const rapid = t >= RAPID0 && t < FRANTIC_END ? ((1 - Math.cos(((t - RAPID0) / RAPID_DT) * Math.PI * 2)) / 2) * 0.7 : 0;
  return Math.max(single, rapid);
};

const SceneLab: React.FC<{t: number}> = ({t}) => {
  const pose = camera(t, {x: 540, y: 980, s: 1, r: 0}, [
    {from: T.merpati + 0.4, to: T.patuk - 0.1, x: 600, y: 1080, s: 1.22},
    {from: T.kalau - 0.2, to: T.kalau + 0.3, x: 590, y: 1040, s: 1.1},
    {from: T.merpatinya2 - 0.3, to: T.matuk, x: 610, y: 1100, s: 1.32},
    {from: T.namanya - 0.25, to: T.namanya + 0.3, x: 560, y: 1000, s: 1.02},
  ]);
  const box = {x: 600, y: 1380};
  const boxLand = land(t, T.jawabannya - 0.5, 1300);
  const boxSq = t > T.kotak1 && t < T.kotak1 + 0.35 ? Math.sin(((t - T.kotak1) / 0.35) * Math.PI) * 0.06 : 0;
  const cover = 1 - p(t, T.menaruh, T.menaruh + 0.4);
  const pig = land(t, T.merpati + 0.1, 900);
  const random = t >= T.tapi;
  const seeds = FOODS.filter((x) => t >= x + 0.22).length;
  const fall = FOODS.find((x) => t >= x && t < x + 0.24);
  const sk = land(t, T.psikolog - 0.08, 1000);
  const mood = t < T.patuk ? 'calm' : t < T.santai ? 'happy' : t < T.tapi ? 'calm' : t < T.kadang2 ? 'calm' : t < T.merpatinya2 ? 'shock' : 'wild';
  const shades = p(t, T.santai - 0.1, T.santai + 0.3) * (1 - p(t, T.tapi, T.tapi + 0.3));
  const lounge = shades * -8;
  const badge = random ? 'MODE: ACAK' : 'MODE: PASTI';
  const badgeFlip = p(t, T.tapi - 0.05, T.tapi + 0.2, (x) => x);
  const badgeQ = t < T.kalau - 0.1 ? 0 : t < T.tapi - 0.05 ? pb(t, T.kalau - 0.1, T.kalau + 0.15) : Math.abs(Math.cos(badgeFlip * Math.PI));
  return (
    <g>
      {cam(pose, (
        <g>
          <LabBg t={t} />
          {/* Skinner */}
          {sk.on && (
            <Avatar t={t} x={170} y={1380 + sk.dy} s={0.78} sx={sk.sx} sy={sk.sy} look={SKINNER} mood={t > T.menaruh && t < T.kotak2 + 0.4 ? 'grin' : 'smug'} seed={11}
              armR={t > T.menaruh - 0.1 && t < T.kotak2 + 0.3 ? 105 : 30} armL={10} lx={0.8} holdR={t < T.menaruh - 0.1 || t > T.kotak2 + 0.3 ? <Clipboard /> : undefined}
              tag="B.F. Skinner" tagQ={p(t, T.skinner - 0.1, T.skinner + 0.15)} />
          )}
          <g transform={`translate(${box.x} ${box.y + boxLand.dy}) scale(${boxLand.sx + boxSq} ${boxLand.sy - boxSq}) translate(${-box.x} ${-box.y})`}>
            <SkinnerBox t={t} x={box.x} y={box.y} w={540} h={500} cover={cover} seeds={seeds} press={peckAnim(t)} badge={badge} badgeCol={random ? MB.red : MB.green} badgeQ={badgeQ}
              mystery={random} chuteQ={pb(t, T.acak - 0.1, T.acak + 0.2)}
              button={
                <g transform="translate(205 -200)">
                  <path d={rp(-46, -80, 92, 150, 16)} fill="#C9C4DB" stroke={K} strokeWidth={6} />
                  <circle cx={0} cy={-50} r={14} fill={(t >= RAPID0 - 0.05 && t < FRANTIC_END + 0.2) || peckAnim(t) > 0.5 ? MB.gold : '#8A82A8'} stroke={K} strokeWidth={5} />
                  <circle cx={0} cy={6} r={30} fill={MB.red} stroke={K} strokeWidth={6} />
                  <path d={rp(-26, 50, 52, 14, 6)} fill={K} />
                </g>
              }>
              {pig.on && (
                <Pigeon t={t} x={-20} y={-8 + pig.dy} s={0.75} sx={pig.sx} sy={pig.sy} peck={peckAnim(t) * 0.5} mood={mood} shades={shades} seed={3} />
              )}
              {fall !== undefined && <ellipse cx={205} cy={lerp(-125, -50, p(t, fall, fall + 0.24, (x) => x * x))} rx={14} ry={10} fill={MB.gold} stroke={K} strokeWidth={4} />}
            </SkinnerBox>
          </g>
          {/* +1 floats on food */}
          {FOODS.map((f, i) => t > f && t < f + 0.8 && (
            <text key={i} x={box.x + 150} y={box.y - 260 - p(t, f, f + 0.8) * 120} textAnchor="middle" opacity={p(t, f, f + 0.08) * (1 - p(t, f + 0.5, f + 0.8))}
              transform={`translate(${box.x + 150} ${box.y - 280}) scale(${lerp(0.4, 1, pb(t, f, f + 0.18))}) translate(${-(box.x + 150)} ${-(box.y - 280)})`} fill={MB.green} stroke={K} strokeWidth={9} paintOrder="stroke" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 64}}>+1</text>
          ))}
          {t > T.merpatinya2 && t < T.namanya + 0.3 && [0, 1, 2].map((i) => (
            <path key={i} d={`M ${box.x + 140 + i * 30} ${box.y - 360 + i * 30} l 40 -24`} stroke={K} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
          ))}
          <Puff t={t} at={T.kotak1 - 0.02} x={box.x} y={box.y} r={200} dur={0.55} seed={4} />
          <Puff t={t} at={T.menaruh} x={box.x} y={box.y - 250} r={240} dur={0.55} seed={9} />
          <Burst t={t} at={T.patuk + 0.12} out={T.keluar - 0.1} x={box.x + 240} y={box.y - 470} text="PATUK!" s={0.4} rot={10} />
        </g>
      ))}
      <SlamCard t={t} at={T.tahun50} out={T.psikolog - 0.25} text="1950-AN" sub="LEVEL BARU" col={MB.green} />
      {/* "jadwal rasio variabel" */}
      {t > T.namanya - 0.1 && (
        <g>
          <rect x={0} y={0} width={1080} height={1920} fill={K} opacity={0.5 * p(t, T.namanya - 0.1, T.namanya + 0.2)} />
          <g transform={`translate(0 ${(1 - pb(t, T.namanya - 0.05, T.namanya + 0.3)) * -900})`}>
            <Panel x={540} y={620} w={920} h={400} title="ISTILAH BARU!">
              <text x={0} y={-10} textAnchor="middle" fill="#fff" stroke={K} strokeWidth={14} paintOrder="stroke" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 108}}>
                {t > T.jadwal - 0.05 ? 'JADWAL RASIO' : ''}
              </text>
              <text x={0} y={112} textAnchor="middle" fill={MB.gold} stroke={K} strokeWidth={14} paintOrder="stroke" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 108}}>
                {t > T.variabel - 0.05 ? 'VARIABEL' : ''}
              </text>
            </Panel>
          </g>
          {t > T.hadiah - 0.1 && (
            <g>
              <Rays cx={540} cy={1110} r={520} n={12} rot={t * 0.5} col={MB.gold} op={0.35 * p(t, T.hadiah, T.hadiah + 0.3)} />
              <Item kind="capsule" x={540} y={1110 + hop(t, T.ditebak, 50, 0.35)} s={1.35 * pb(t, T.hadiah - 0.08, T.hadiah + 0.2)} rot={Math.sin(t * 7) * 6 * p(t, T.ditebak, T.ditebak + 0.2)} />
              {[0, 1, 2].map((i) => {
                const ang = t * 1.6 + (i / 3) * Math.PI * 2;
                return <text key={i} x={540 + Math.cos(ang) * 230} y={1130 + Math.sin(ang) * 120} textAnchor="middle" fill="#fff" stroke={K} strokeWidth={10} paintOrder="stroke" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 80}} opacity={p(t, T.hadiah + 0.1 * i, T.hadiah + 0.2 + 0.1 * i)}>?</text>;
              })}
            </g>
          )}
        </g>
      )}
    </g>
  );
};

// ═════════════ 3 · BRAINS (dan → tahun 2003) ═════════════
const SceneBrains: React.FC<{t: number}> = ({t}) => {
  const lit = p(t, T.mirip - 0.05, T.mirip + 0.25);
  return (
    <g>
      <rect x={0} y={0} width={540} height={1920} fill={MB.sky} />
      <rect x={540} y={0} width={540} height={1920} fill="#BFEBD9" />
      <rect x={-20} y={1400} width={1120} height={600} fill={MB.grass} />
      <rect x={-20} y={1400} width={1120} height={14} fill={MB.grassSh} />
      <line x1={540} y1={0} x2={540} y2={1920} stroke={K} strokeWidth={8} />
      <Avatar t={t} x={270} y={1420} s={0.72} look={HERO} mood={lit > 0.5 ? 'star' : 'neutral'} seed={4} ly={-0.6} />
      <Pigeon t={t} x={810} y={1420} s={0.95} flip mood={lit > 0.5 ? 'star' : 'calm'} seed={5} />
      <Brain x={270} y={560} s={0.82 * pb(t, T.otak - 0.05, T.otak + 0.2)} glow={lit} t={t} label="KAMU" />
      <Brain x={810} y={560} s={0.82 * pb(t, T.otak + 0.1, T.otak + 0.35)} glow={lit} t={t} label="MERPATI" />
      {lit > 0.01 && (
        <g transform={`translate(540 560) scale(${pb(t, T.mirip - 0.05, T.mirip + 0.2)})`}>
          <circle cx={0} cy={0} r={78} fill={MB.gold} stroke={K} strokeWidth={8} />
          <text x={0} y={42} textAnchor="middle" fill="#fff" stroke={K} strokeWidth={12} paintOrder="stroke" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 130}}>=</text>
        </g>
      )}
      <StarBits t={t} at={T.mirip + 0.05} pts={[[160, 420], [380, 430], [700, 420], [930, 440]]} />
    </g>
  );
};

// ═════════════ 4 · DOPAMINE STUDY (tahun 2003 → jadi yang) ═════════════
const BARS = [0.1, 0.62, 1, 0.62, 0.1];
const SceneStudy: React.FC<{t: number}> = ({t}) => {
  const sci = land(t, T.peneliti - 0.08, 1000);
  const mon = land(t, T.otakMonyet - 0.1, 1000);
  const chartQ = pb(t, T.dopamin + 0.2, T.dopamin + 0.6);
  const max = p(t, T.n50 - 0.05, T.n50 + 0.2);
  return (
    <g>
      <LabBg t={t} />
      {sci.on && <Avatar t={t} x={250} y={1380 + sci.dy} s={0.8} sx={sci.sx} sy={sci.sy} look={PENELITI} mood={t > T.n50 ? 'grin' : 'happy'} seed={21} armR={30} holdR={<Clipboard />} lx={0.6} tag="Peneliti" tagQ={p(t, T.peneliti + 0.2, T.peneliti + 0.4)} />}
      {mon.on && (
        <g>
          <path d={rp(680, 1200, 240, 40, 14)} fill="#8A5A3B" stroke={K} strokeWidth={7} />
          {[700, 880].map((x) => <rect key={x} x={x} y={1240} width={22} height={140} fill="#8A5A3B" stroke={K} strokeWidth={6} />)}
          <Avatar t={t} x={800} y={1200 + mon.dy} s={0.62} sx={mon.sx} sy={mon.sy} look={MONYET} mood={t > T.n50 ? 'star' : 'happy'} seed={22} armL={t > T.sinyal ? 140 : 10} lx={-0.5} tag="Monyet" tagQ={p(t, T.monyet + 0.1, T.monyet + 0.3)} />
          <Brain x={800} y={620} s={0.55 * pb(t, T.monyet + 0.1, T.monyet + 0.35)} glow={p(t, T.sinyal, T.sinyal + 0.3)} t={t} />
          {t > T.sinyal && [0, 1, 2].map((i) => {
            const k = ((t - T.sinyal) * 1.2 + i / 3) % 1;
            return <path key={i} d={`M ${800 - 60 - k * 160} ${560 - k * 120} Q ${800} ${470 - k * 180} ${800 + 60 + k * 160} ${560 - k * 120}`} fill="none" stroke={MB.gold} strokeWidth={10} strokeLinecap="round" opacity={(1 - k) * 0.9} />;
          })}
        </g>
      )}
      <SlamCard t={t} at={T.n2003 - 0.05} out={T.peneliti - 0.2} text="2003" sub="RISET" col={MB.blue} />
      {chartQ > 0.001 && (
        <g transform={`translate(0 ${(1 - chartQ) * 1400})`}>
          <Panel x={540} y={900} w={940} h={760} title="SINYAL DOPAMIN" titleCol={MB.pink}>
            <line x1={-400} y1={250} x2={400} y2={250} stroke="#fff" strokeWidth={6} />
            {BARS.map((v, i) => {
              const gx = (i - 2) * 160;
              const grow = p(t, T.paling + i * 0.09, T.paling + 0.45 + i * 0.09);
              const h = 420 * v * grow;
              const top = i === 2;
              const col = top ? (max > 0.5 ? MB.gold : MB.pink) : MB.pink;
              return (
                <g key={i}>
                  {top && max > 0.01 && <Rays cx={gx} cy={250 - h} r={300} n={10} rot={t * 0.7} col={MB.gold} op={0.35 * max} />}
                  <path d={rp(gx - 56, 250 - h, 112, Math.max(14, h), [18, 18, 0, 0])} fill={col} stroke={K} strokeWidth={6} />
                  <text x={gx} y={310} textAnchor="middle" fill={top ? MB.gold : '#fff'} style={{fontFamily: UI, fontWeight: 900, fontSize: 40}}>{['0%', '25%', '50%', '75%', '100%'][i]}</text>
                </g>
              );
            })}
            <text x={0} y={360} textAnchor="middle" fill={MB.greySh} style={{fontFamily: UI, fontWeight: 900, fontSize: 32, letterSpacing: 4}}>PELUANG DAPAT HADIAH</text>
            {max > 0.01 && (
              <g transform={`translate(0 ${250 - 420 - 80}) scale(${pb(t, T.n50 - 0.05, T.n50 + 0.2)})`}>
                <path d={rp(-90, -40, 180, 80, 24)} fill={MB.red} stroke={K} strokeWidth={6} />
                <text x={0} y={18} textAnchor="middle" fill="#fff" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 54}}>MAX</text>
              </g>
            )}
            {t > T.banding - 0.05 && (
              <g transform={`translate(270 -190) scale(${pb(t, T.banding - 0.05, T.banding + 0.2)})`}>
                <text x={0} y={0} textAnchor="middle" fill={MB.gold} stroke={K} strokeWidth={14} paintOrder="stroke" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 84}}>50 : 50</text>
              </g>
            )}
          </Panel>
        </g>
      )}
      <StarBits t={t} at={T.n50 + 0.05} pts={[[430, 520], [650, 540], [540, 470]]} />
    </g>
  );
};

// ═════════════ 5 · NOT THE PRIZE (jadi yang → belum) ═════════════
const ScenePrize: React.FC<{t: number}> = ({t}) => {
  const sword = pb(t, T.jadi2 + 0.15, T.jadi2 + 0.45);
  const cross = p(t, T.bukan + 0.1, T.bukan + 0.4);
  const cap = pb(t, T.tapi2 - 0.05, T.tapi2 + 0.25);
  const star = t > T.mungkin;
  return (
    <g>
      <Sky t={t} seed={3} />
      <Platform x={-80} y={1700} w={1240} h={400} seed={8} />
      {star && <Rays cx={780} cy={680} r={1200} n={14} rot={t * 0.4} col={MB.gold} op={0.4 * p(t, T.mungkin, T.mungkin + 0.3)} />}
      <g opacity={lerp(1, 0.55, cross)}>
        <ItemCard x={290} y={700} s={0.9 * sword} kind="sword" stars={5} name="Pedang Naga" t={t} rot={-6} />
      </g>
      {cross > 0.01 && (
        <g stroke={MB.red} strokeWidth={34} strokeLinecap="round">
          <path d={`M 150 520 L ${150 + 280 * Math.min(1, cross * 2)} ${520 + 360 * Math.min(1, cross * 2)}`} />
          {cross > 0.5 && <path d={`M 430 520 L ${430 - 280 * (cross * 2 - 1)} ${520 + 360 * (cross * 2 - 1)}`} />}
        </g>
      )}
      {cap > 0.01 && <Item kind="capsule" x={790} y={680 + hop(t, T.mungkin, 60, 0.4)} s={1.5 * cap} rot={Math.sin(t * 5) * 5} />}
      <StarBits t={t} at={T.mungkin + 0.05} pts={[[660, 480], [930, 520], [800, 900]]} />
      <Avatar t={t} x={540} y={2090} s={1.15} look={HERO} mood={star ? 'star' : t > T.bukan ? 'neutral' : 'happy'} seed={4} lx={star ? 0.9 : t > T.jadi2 + 0.3 ? -0.9 : 0} ly={-0.7} />
    </g>
  );
};

// ═════════════ 6 · NEAR-MISS SLOT (belum → riset) ═════════════
const SYMS: ItemKind[] = ['star', 'sandal', 'stone', 'sock', 'gem'];
const SPIN0 = T.belum + 0.25;
const REELS = [
  {ts: T.dua + 0.12, f: 40, D: 14},
  {ts: T.keluar3 - 0.05, f: 40, D: 16},
  {ts: T.meleset + 0.02, f: 41, D: 22},
];
const reelPos = (t: number, r: (typeof REELS)[number]) => {
  if (t < SPIN0) return r.f - r.D;
  const u = Math.min(1, (t - SPIN0) / (r.ts - SPIN0));
  return r.f - r.D * (1 - (1 - (1 - u) ** 3));
};
const reelSpeed = (t: number, r: (typeof REELS)[number]) => {
  if (t < SPIN0 || t > r.ts) return 0;
  const u = (t - SPIN0) / (r.ts - SPIN0);
  return (3 * r.D * (1 - u) ** 2) / (r.ts - SPIN0);
};
const SceneSlot: React.FC<{t: number}> = ({t}) => {
  const ROW = 150;
  const near = t > T.meleset;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill={MB.night} />
      {Array.from({length: 26}, (_, i) => {
        const x = -1400 + i * 120 + ((t * 40) % 120);
        return <path key={i} d={`M ${x} 0 L ${x + 60} 0 L ${x + 60 + 1920} 1920 L ${x + 1920} 1920 Z`} fill={MB.nightHi} />;
      })}
      <Panel x={540} y={780} w={960} h={760} title="TARIK x3" titleCol={MB.red}>
        {REELS.map((r, i) => {
          const gx = (i - 1) * 290;
          const pos = reelPos(t, r);
          const v = reelSpeed(t, r);
          const blur = Math.min(1, v / 8);
          const hl = i === 2 && t > T.ketiga - 0.05 && t < T.meleset + 0.3;
          return (
            <g key={i}>
              <defs><clipPath id={`mb-reel${i}`}><path d={rp(gx - 125, -245, 250, 450, 24)} /></clipPath></defs>
              <path d={rp(gx - 125, -245, 250, 450, 24)} fill="#FFF8EC" />
              <g clipPath={`url(#mb-reel${i})`}>
                {Array.from({length: 5}, (_, k) => {
                  const j = Math.floor(pos) - 2 + k;
                  const y = -20 + (pos - j) * ROW;
                  const kind = SYMS[((j % 5) + 5) % 5];
                  return (
                    <g key={k} opacity={lerp(1, 0.55, blur)} transform={`translate(${gx} ${y}) scale(1 ${1 + blur * 0.7})`}>
                      <Item kind={kind} x={0} y={0} s={kind === 'gem' ? 0.42 : 0.5} />
                    </g>
                  );
                })}
                {blur > 0.05 && [0, 1, 2, 3].map((k) => <rect key={k} x={gx - 90 + k * 50} y={-245} width={10} height={450} fill="#fff" opacity={0.5 * blur} />)}
              </g>
              <path d={rp(gx - 125, -245, 250, 450, 24)} fill="none" stroke={hl ? MB.gold : K} strokeWidth={hl ? 14 : 8} />
            </g>
          );
        })}
        <path d="M -460 -20 L -420 -50 L -420 10 Z" fill={MB.gold} stroke={K} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 460 -20 L 420 -50 L 420 10 Z" fill={MB.gold} stroke={K} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-430} y={-24} width={860} height={8} fill={MB.gold} opacity={0.85} />
        {[0, 1].map((i) => t > REELS[i].ts && (
          <g key={i} transform={`translate(${(i - 1) * 290} -150) scale(${pb(t, REELS[i].ts, REELS[i].ts + 0.2)})`}>
            <path d={rp(-70, -30, 140, 60, 30)} fill={MB.green} stroke={K} strokeWidth={6} />
            <text x={0} y={14} textAnchor="middle" fill="#fff" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 40}}>★5!</text>
          </g>
        ))}
        {t > T.satuKotak - 0.05 && (
          <g transform={`translate(290 0)`}>
            <path d="M 112 -20 L 140 -20 L 140 130 L 112 130" fill="none" stroke={MB.red} strokeWidth={12} strokeLinejoin="round" opacity={p(t, T.satuKotak - 0.05, T.satuKotak + 0.1)} />
            <g transform={`translate(0 300) scale(${pb(t, T.satuKotak - 0.05, T.satuKotak + 0.2)})`}>
              <path d={rp(-110, -40, 220, 80, 24)} fill={MB.red} stroke={K} strokeWidth={6} />
              <text x={0} y={16} textAnchor="middle" fill="#fff" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 50}}>1 KOTAK</text>
            </g>
          </g>
        )}
      </Panel>
      <Burst t={t} at={T.meleset + 0.05} out={T.riset - 0.1} x={320} y={360} text="HAMPIR!" s={0.55} rot={-8} />
      <Avatar t={t} x={540} y={2150} s={1.1} look={HERO} mood={near ? 'angry' : t > REELS[1].ts ? 'star' : t > REELS[0].ts ? 'grin' : 'happy'} seed={4} ly={-0.8}
        armL={near ? 160 + Math.sin(t * 12) * 8 : 10} armR={near ? 160 + Math.cos(t * 12) * 8 : 10} sweat={near} />
    </g>
  );
};

// ═════════════ 7 · 2009 STUDY (riset → makanya) ═════════════
const SceneRiset: React.FC<{t: number}> = ({t}) => {
  const want = lerp(0.35, 1.05, p(t, T.makin, T.mainLagi + 0.3));
  const cmp = pb(t, T.menyalakan - 0.2, T.menyalakan + 0.15);
  const litA = p(t, T.menyalakan + 0.2, T.menyalakan + 0.5);
  const litB = p(t, T.sama - 0.05, T.sama + 0.25);
  return (
    <g>
      <Sky t={t} seed={6} />
      <Platform x={-80} y={1700} w={1240} h={400} seed={12} />
      <SlamCard t={t} at={T.n2009 - 0.05} out={T.hampir2 - 0.2} text="2009" sub="RISET" col={MB.pink} />
      {t > T.hampir2 - 0.1 && (
        <g transform={`translate(0 ${(1 - pb(t, T.hampir2 - 0.1, T.hampir2 + 0.2)) * -600})`}>
          <Panel x={540} y={520} w={760} h={230}>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${(i - 1) * 200} ${i === 2 ? 40 : 0})`}>
                <path d={rp(-80, -80, 160, 160, 20)} fill="#FFF8EC" stroke={K} strokeWidth={6} transform={`translate(0 ${i === 2 ? -40 : 0})`} />
                <Item kind="star" x={0} y={0} s={0.5} />
              </g>
            ))}
          </Panel>
          {t > T.makin - 0.1 && <Meter x={540} y={860} w={800} label="PENGEN MAIN" v={want} col={MB.pink} t={t} />}
        </g>
      )}
      <Avatar t={t} x={540} y={2090} s={1.15} look={HERO} mood={t > T.makin ? 'star' : 'grin'} seed={4} ly={-0.6} armL={t > T.mainLagi ? 150 : 8} armR={t > T.mainLagi ? 150 : 8} />
      {cmp > 0.001 && (
        <g>
          <rect x={0} y={0} width={1080} height={1920} fill={K} opacity={0.5 * Math.min(1, cmp)} />
          <g transform={`translate(0 ${(1 - cmp) * -1400})`}>
            <Panel x={540} y={800} w={960} h={820} title="BAGIAN OTAK" titleCol={MB.blue}>
              <Brain x={-230} y={-40} s={0.85} glow={litA} t={t} label="MENANG" labelCol={MB.gold} />
              <Brain x={230} y={-40} s={0.85} glow={litB} t={t} label="HAMPIR MENANG" labelCol={MB.pink} />
              {litB > 0.01 && (
                <g transform={`translate(0 -40) scale(${pb(t, T.sama - 0.05, T.sama + 0.2)})`}>
                  <circle cx={0} cy={0} r={62} fill={MB.gold} stroke={K} strokeWidth={8} />
                  <text x={0} y={34} textAnchor="middle" fill="#fff" stroke={K} strokeWidth={10} paintOrder="stroke" style={{fontFamily: HEAD, fontWeight: 800, fontSize: 104}}>=</text>
                </g>
              )}
            </Panel>
          </g>
          <StarBits t={t} at={T.sama + 0.05} pts={[[240, 560], [840, 560], [540, 1080]]} />
        </g>
      )}
    </g>
  );
};

// ═════════════ 8 · BELGIUM (makanya → jadi lain) ═════════════
const SceneBelgia: React.FC<{t: number}> = ({t}) => {
  const judge = land(t, T.regulator - 0.1, 1000);
  const flagQ = pb(t, T.belgia - 0.05, T.belgia + 0.3);
  const chest = land(t, T.loot - 0.1, 1100);
  const swing = t < T.melanggar ? 30 : t < T.melanggar + 0.18 ? lerp(30, 165, p(t, T.melanggar, T.melanggar + 0.18)) : lerp(165, 70, p(t, T.melanggar + 0.18, T.melanggar + 0.3, (x) => x * x));
  const hit = T.melanggar + 0.3;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#F2E5C6" />
      {Array.from({length: 7}, (_, i) => <rect key={i} x={i * 170 - 40} y={0} width={110} height={1380} fill="#EADBB5" />)}
      <rect x={0} y={1000} width={1080} height={380} fill="#C88A55" />
      {Array.from({length: 7}, (_, i) => <path key={i} d={rp(i * 170 - 20, 1040, 130, 300, 12)} fill="#B97A47" stroke={K} strokeWidth={5} />)}
      <rect x={0} y={1380} width={1080} height={600} fill="#8A5A3B" />
      <line x1={0} y1={1380} x2={1080} y2={1380} stroke={K} strokeWidth={7} />
      <g transform={`translate(0 ${(1 - flagQ) * 700})`}><FlagBE t={t} x={690} y={1380} s={0.95} /></g>
      {judge.on && (
        <Avatar t={t} x={300} y={1180 + judge.dy} s={0.8} sx={judge.sx} sy={judge.sy} look={HAKIM} mood={t > hit ? 'angry' : 'smug'} seed={31} armR={swing} armL={10} holdR={<Gavel />} lx={0.6}
          tag="Regulator Belgia" tagQ={p(t, T.belgia, T.belgia + 0.25)} />
      )}
      <path d={rp(60, 1120, 480, 280, [24, 24, 0, 0])} fill="#7A4A2A" stroke={K} strokeWidth={8} />
      <path d={rp(60, 1120, 480, 40, [24, 24, 0, 0])} fill="#A86E3E" stroke={K} strokeWidth={8} />
      <circle cx={300} cy={1260} r={50} fill={MB.gold} stroke={K} strokeWidth={7} />
      <path d="M 276 1236 L 324 1284 M 324 1236 L 276 1284" stroke={K} strokeWidth={8} opacity={0} />
      <path d="M 300 1226 L 300 1294 M 270 1246 L 330 1246 M 276 1246 L 266 1276 L 286 1276 Z M 324 1246 L 314 1276 L 334 1276 Z" stroke={K} strokeWidth={5} fill="none" />
      {chest.on && (
        <g transform={`translate(800 ${1390 + chest.dy}) scale(${chest.sx} ${chest.sy}) translate(-800 -1390)`}>
          <Chest x={800} y={1390} s={0.78} locked={p(t, T.judi2 - 0.05, T.judi2 + 0.35)} t={t} />
        </g>
      )}
      {t > T.berbayar && t < T.melanggar && [0, 1, 2].map((i) => {
        const k = ((t - T.berbayar) * 1.4 + i / 3) % 1;
        return <g key={i} opacity={1 - k}><circle cx={740 + i * 60} cy={1120 - k * 200} r={24} fill={MB.gold} stroke={K} strokeWidth={5} /><text x={740 + i * 60} y={1132 - k * 200} textAnchor="middle" fill={K} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 30}}>$</text></g>;
      })}
      <Stamp x={800} y={1250} text="JUDI" q={p(t, T.hukum - 0.02, T.hukum + 0.12)} rot={-12} size={96} />
      <Burst t={t} at={hit} out={T.judi2 + 0.2} x={470} y={940} text="TOK!" s={0.5} rot={-10} />
      <SlamCard t={t} at={T.n2018 - 0.05} out={T.regulator - 0.2} text="2018" sub="KEPUTUSAN" col={MB.red} />
    </g>
  );
};

// ═════════════ 9 · FINALE: you were in the box (jadi lain → end) ═════════════
const IN = {x: 310, y: 740, w: 460, h: 760}; // box interior in lab coordinates
const KG = IN.h / 1920;
const SceneFinal: React.FC<{t: number}> = ({t}) => {
  const z = pio(t, T.bukan2 - 0.25, T.mainGame + 0.45);
  const pose: Pose = {x: lerp(IN.x + IN.w / 2, 540, z), y: lerp(IN.y + IN.h / 2, 960, z), s: lerp(1 / KG, 1, z), r: 0};
  const puffAt = T.kamu3 - 0.1;
  const pigeonOn = t > puffAt + 0.18;
  const pause = p(t, T.ingat - 0.05, T.ingat + 0.15) * (1 - p(t, T.bukan2 + 0.3, T.mainGame + 0.3));
  const itch = t > T.tanganmu && t < T.ingat;
  const curX = lerp(900, 640, pio(t, T.gatel, T.tarik + 0.3)) + (itch ? Math.sin(t * 50) * 7 : 0);
  const curY = lerp(1300, 920, pio(t, T.gatel, T.tarik + 0.3)) + (itch ? Math.cos(t * 43) * 6 : 0);
  const sk = land(t, T.merpati3 + 0.05, 900);
  const pecks = [T.merpati3 + 0.05, T.kotaknya, T.skinner2 + 0.25, END + 0.3, END + 0.8];
  const peck = pecks.map((x) => (t >= x - 0.08 && t < x + 0.14 ? Math.sin(((t - x + 0.08) / 0.22) * Math.PI) : 0)).reduce((m, v) => Math.max(m, v), 0);
  const game = (
    <g>
      <Sky t={t} seed={1} />
      <Platform x={-80} y={1700} w={1240} h={400} seed={3} />
      <Panel x={540} y={680} w={900} h={820} title="GACHA">
        <g transform="translate(300 -330)">
          <path d={rp(-120, -34, 240, 68, 34)} fill={K} />
          <Gem x={-80} y={0} s={0.8} />
          <text x={-40} y={16} fill={MB.red} style={{fontFamily: UI, fontWeight: 900, fontSize: 42}}>0</text>
        </g>
        <ItemCard x={0} y={-110} s={0.78} kind="sock" stars={3} name="Kaos Kaki" />
      </Panel>
      <Button x={540} y={870} w={560} h={130} label="TARIK LAGI" size={64} pulse={(t * 1.6) % 1} />
      <Avatar t={t} x={540} y={2090} s={1.15} look={HERO} mood={t > T.ingat ? 'shock' : 'smug'} seed={4} ly={-0.6} sweat={t > T.gatel} />
      {itch && [0, 1, 2].map((i) => {
        const k = ((t - T.tanganmu) * 2 + i / 3) % 1;
        return <path key={i} d={`M ${curX + 60 + i * 20} ${curY - 40 - k * 60} l 14 -10 l -10 -10 l 14 -10`} stroke={MB.red} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={1 - k} />;
      })}
      {t < T.kamu3 && <Cursor x={curX} y={curY} />}
      {pause > 0.01 && (
        <g opacity={pause}>
          <rect x={0} y={0} width={1080} height={1920} fill={K} opacity={0.55} />
          <g transform="translate(540 960)">
            <circle cx={0} cy={0} r={150} fill="#fff" stroke={K} strokeWidth={10} />
            <rect x={-56} y={-70} width={40} height={140} rx={10} fill={K} />
            <rect x={16} y={-70} width={40} height={140} rx={10} fill={K} />
          </g>
        </g>
      )}
    </g>
  );
  return cam(pose, (
    <g>
      <LabBg t={t} floor={1500} />
      {sk.on && (
        <Avatar t={t} x={150} y={1500 + sk.dy} s={0.82} sx={sk.sx} sy={sk.sy} look={SKINNER} mood="smug" seed={11} armR={40} holdR={<Clipboard />} lx={0.9}
          tag="B.F. Skinner" tagQ={p(t, T.skinner2 - 0.1, T.skinner2 + 0.15)} />
      )}
      <path d={rp(IN.x - 26, IN.y - 26, IN.w + 52, IN.h + 52, 34)} fill="#3B3360" stroke={K} strokeWidth={9} />
      <defs><clipPath id="mb-final-in"><rect x={IN.x} y={IN.y} width={IN.w} height={IN.h} /></clipPath></defs>
      <g clipPath="url(#mb-final-in)">
        {!pigeonOn ? (
          <g transform={`translate(${IN.x + (IN.w - 1080 * KG) / 2} ${IN.y}) scale(${KG})`}>{game}</g>
        ) : (
          <g>
            <rect x={IN.x} y={IN.y} width={IN.w} height={IN.h} fill="#F4F1FA" />
            {Array.from({length: 8}, (_, i) => <line key={i} x1={IN.x} y1={IN.y + 90 + i * 90} x2={IN.x + IN.w} y2={IN.y + 90 + i * 90} stroke="#E4DFF0" strokeWidth={5} />)}
            <g transform={`translate(${IN.x + IN.w - 70} 1240)`}>
              <path d={rp(-58, -70, 116, 140, 18)} fill="#C9C4DB" stroke={K} strokeWidth={6} />
              <circle cx={0} cy={0} r={40} fill={MB.gold} stroke={K} strokeWidth={7} transform={`scale(${1 - peck * 0.12})`} />
              <text x={0} y={-82} textAnchor="middle" fill={K} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 40}}>TARIK</text>
            </g>
            <path d={rp(IN.x + IN.w - 150, 1440, 140, 50, [6, 6, 18, 18])} fill="#8A82A8" stroke={K} strokeWidth={6} />
            <Pigeon t={t} x={IN.x + 180} y={1496} s={0.95} peck={peck * 0.55} mood={peck > 0.3 ? 'wild' : 'shock'} hair={HERO.hairCol} shirt={HERO.shirt} seed={8} />
          </g>
        )}
      </g>
      <path d={`M ${IN.x + 30} ${IN.y + 30} L ${IN.x + 110} ${IN.y + 30} L ${IN.x + 20} ${IN.y + 200} Z`} fill="#fff" opacity={0.45 * z} />
      <path d={rp(IN.x, IN.y, IN.w, IN.h, 12)} fill="none" stroke={K} strokeWidth={9} />
      <Puff t={t} at={puffAt} x={IN.x + IN.w / 2} y={IN.y + IN.h * 0.62} r={300} dur={0.6} seed={6} />
    </g>
  ));
};

// ═════════════ timeline ═════════════
type Kind = 'whip' | 'drop';
const SCENES: Array<{from: number; x: Kind; C: React.FC<{t: number}>}> = [
  {from: 0, x: 'whip', C: SceneGacha},
  {from: T.jawabannya, x: 'whip', C: SceneLab},
  {from: T.dan, x: 'drop', C: SceneBrains},
  {from: T.tahun03, x: 'whip', C: SceneStudy},
  {from: T.jadi2, x: 'drop', C: ScenePrize},
  {from: T.belum, x: 'whip', C: SceneSlot},
  {from: T.riset, x: 'drop', C: SceneRiset},
  {from: T.makanya, x: 'whip', C: SceneBelgia},
  {from: T.jadi3, x: 'drop', C: SceneFinal},
];
const whipQ = (t: number, at: number) => pio(t, at - 0.12, at + 0.12);
const dropQ = (t: number, at: number) => pb(t, at - 0.14, at + 0.26);
const sceneAt = (t: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (t >= s.from - 0.06) i = k; });
  return i;
};
const CAP_Y = [1190, 1580, 1580, 1450, 1190, 1310, 1350, 1580, 1190];

const chipFor = (t: number): {icon: 'star' | 'peck' | 'bolt' | 'book' | 'pause'; text: string; hot: number; pop: number} => {
  const i = sceneAt(t);
  const popAt = (at: number) => p(t, at, at + 0.3, (x) => x);
  if (i === 0) {
    const n = pullsDone(t);
    return {icon: 'star', text: `TARIKAN ${n}`, hot: n >= 10 ? 1 : 0, pop: n ? popAt(PULLS[n - 1]) : 0};
  }
  if (i === 1) {
    const n = pecksAt(t);
    return {icon: 'peck', text: `PATUK ${n}`, hot: t > T.merpatinya2 && t < T.namanya ? 1 : 0, pop: n && n < 6 ? popAt([...PECKS_FIXED, PECK_ONCE][n - 1] ?? 0) : 0};
  }
  if (i === 2) return {icon: 'bolt', text: 'OTAK', hot: 0, pop: popAt(T.dan)};
  if (i === 3) return {icon: 'bolt', text: 'DOPAMIN', hot: 0, pop: popAt(T.tahun03)};
  if (i === 4) return {icon: 'star', text: 'HADIAH?', hot: 0, pop: popAt(T.jadi2)};
  if (i === 5) return {icon: 'star', text: t > T.meleset ? 'HAMPIR!' : 'TARIK x3', hot: t > T.meleset ? 1 : 0, pop: popAt(t > T.meleset ? T.meleset : T.belum)};
  if (i === 6) return {icon: 'bolt', text: 'RISET 2009', hot: 0, pop: popAt(T.riset)};
  if (i === 7) return {icon: 'book', text: 'HUKUM', hot: 0, pop: popAt(T.makanya)};
  if (t > T.ingat - 0.05 && t < T.kamu3) return {icon: 'pause', text: 'JEDA', hot: 1, pop: popAt(T.ingat)};
  if (t >= T.kamu3) return {icon: 'peck', text: 'PATUK ∞', hot: 1, pop: popAt(T.kamu3)};
  return {icon: 'star', text: 'TARIKAN 99+', hot: 1, pop: popAt(T.jadi3)};
};

export const GachaEpisode: React.FC = () => {
  const {t} = useTime();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  const pg = PAGES.find((g) => t >= g.start - 0.06 && t < g.end);
  const si = sceneAt(pg ? pg.start : t);
  const capY = si === 8 && pg && pg.start > T.mainGame - 0.1 ? 1660 : CAP_Y[si];
  const chip = chipFor(t);
  return (
    <AbsoluteFill style={{backgroundColor: MB.sky}}>
      <MabarFonts />
      {/* music + SFX from plans/mabar.json and MABAR_SFX; picture-only drafts pass --props='{"draftNoAudio":true}' */}
      {!draft && <EpisodeAudio vo="audio/vo/mabar.mp3" words={C.words} music="audio/music/mabar.wav" bed={0.45} duck={0.16} sfx={MABAR_SFX} />}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="mb-screen"><rect x={0} y={0} width={1080} height={1920} /></clipPath></defs>
        {SCENES.map((s, i) => {
          const next = SCENES[i + 1];
          const start = i === 0 ? -1 : s.from - 0.16;
          const end = next ? next.from + 0.3 : 999;
          if (t < start || t >= end) return null;
          let tx = 0, ty = 0;
          if (i > 0) {
            if (s.x === 'whip') tx = 1180 * (1 - whipQ(t, s.from));
            else ty = -1960 * (1 - dropQ(t, s.from));
          }
          if (next && next.x === 'whip') tx += -1180 * whipQ(t, next.from);
          const S = s.C;
          return (
            <g key={i} transform={`translate(${tx} ${ty})`}>
              <g clipPath="url(#mb-screen)"><S t={t} /></g>
              {s.x === 'drop' && i > 0 && t < s.from + 0.3 && <rect x={0} y={1900} width={1080} height={40} fill={K} />}
            </g>
          );
        })}
        {SCENES.map((s, i) => {
          if (i === 0 || s.x !== 'whip') return null;
          const q = whipQ(t, s.from);
          if (q <= 0.02 || q >= 0.98) return null;
          return (
            <g key={`w${i}`} opacity={Math.sin(q * Math.PI)}>
              {Array.from({length: 12}, (_, k) => (
                <path key={k} d={rp(rnd(k * 4 + i) * 700 - 100, 120 + k * 150 + rnd(k + i) * 40, 400 + rnd(k * 2 + i) * 500, 18, 9)} fill="#fff" stroke={K} strokeWidth={5} />
              ))}
            </g>
          );
        })}
        <Chip icon={chip.icon} text={chip.text} hot={chip.hot} pop={chip.pop} />
        <SysLine t={t} at={T.menyatakan} out={T.jadi3 - 0.4} text="Belgia: loot box berbayar = judi" />
        <MabarCaption t={t} pages={PAGES} y={capY} hot={HOT} />
      </svg>
    </AbsoluteFill>
  );
};

// ═════════════ SFX (names from the MABAR set only) ═════════════
const s = (t: number, name: string, vol = 0.55): Sfx => ({t: Math.max(0, t), src: `audio/sfx/mabar/${name}.wav`, vol});
export const MABAR_SFX: Sfx[] = [
  // ~46 cues/min (house rule 25–45): one per scene entrance, key reveal and payoff; the bed carries the rest.
  // 1 gacha
  s(T.tarikan, 'click', 0.5), s(T.tarikan + 0.3, 'fail', 0.4), s(T.lagi, 'click', 0.45), s(T.lagi + 0.3, 'fail', 0.3), s(T.pasti, 'click', 0.45),
  s(T.dapet, 'boing', 0.4), s(T.kalimat + 0.05, 'chat', 0.35), s(T.sepuluh, 'slam', 0.55), s(T.susah, 'wobble', 0.4), s(T.dihentiin, 'click', 0.55),
  // 2 lab
  s(T.jawabannya - 0.12, 'whoosh', 0.5), s(T.kotak1, 'thud', 0.6), s(T.tahun50 - 0.05, 'slam', 0.55), s(T.menaruh, 'poof', 0.5),
  s(T.patuk + 0.1, 'peck', 0.6), s(T.patuk + 0.26, 'grain', 0.45), s(T.kali2 + 0.06, 'grain', 0.4), s(T.tapi, 'buzzer', 0.4),
  s(PECK_ONCE, 'peck', 0.6), s(PECK_ONCE + 0.16, 'grain', 0.45),
  ...Array.from({length: Math.floor((FRANTIC_END - RAPID0) / (RAPID_DT * 3))}, (_, k) => s(RAPID0 + k * RAPID_DT * 3, 'peck', 0.4)),
  s(RAPID0 + 19 * RAPID_DT + 0.1, 'grain', 0.45), s(T.namanya + 0.25, 'levelup', 0.5), s(T.ditebak, 'boing', 0.4),
  // 3 brains
  s(T.dan - 0.14, 'whoosh', 0.45), s(T.mirip, 'ding', 0.55),
  // 4 study
  s(T.tahun03 - 0.12, 'whoosh', 0.5), s(T.n2003 - 0.05, 'slam', 0.55), s(T.sinyal, 'zap', 0.45), s(T.paling, 'rise', 0.4), s(T.n50, 'levelup', 0.6),
  // 5 prize
  s(T.jadi2 - 0.14, 'whoosh', 0.45), s(T.bukan + 0.1, 'buzzer', 0.4), s(T.mungkin, 'reveal', 0.55),
  // 6 slot
  s(T.belum - 0.12, 'whoosh', 0.5), s(SPIN0, 'spin', 0.45), s(REELS[0].ts, 'stop', 0.6), s(REELS[1].ts, 'stop', 0.6), s(REELS[2].ts, 'stop', 0.6), s(T.meleset + 0.08, 'buzzer', 0.6),
  // 7 riset
  s(T.riset - 0.14, 'whoosh', 0.45), s(T.n2009 - 0.05, 'slam', 0.55), s(T.makin, 'rise', 0.45), s(T.sama, 'ding', 0.55),
  // 8 belgia
  s(T.makanya - 0.12, 'whoosh', 0.5), s(T.n2018 - 0.05, 'slam', 0.55), s(T.loot + 0.2, 'thud', 0.5), s(T.melanggar + 0.3, 'gavel', 0.7), s(T.hukum, 'stamp', 0.6), s(T.judi2, 'chain', 0.5),
  // 9 finale
  s(T.jadi3 - 0.14, 'whoosh', 0.45), s(T.gatel, 'wobble', 0.35), s(T.ingat - 0.02, 'pause', 0.6), s(T.kamu3 - 0.1, 'poof', 0.6),
  s(T.merpati3 + 0.05, 'peck', 0.6), s(T.kotaknya, 'peck', 0.5), s(END + 0.3, 'peck', 0.4),
];
