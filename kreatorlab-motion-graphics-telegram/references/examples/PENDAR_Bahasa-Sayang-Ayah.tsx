import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {useFrame} from './styles/shared';
import {Balon, eio, eout, frasaPages, Grade, Label, lin, PD, pendarCam, PendarFonts, Shots, Stage, Teks, usePendarFonts} from './styles/pendar/kit';
import {headTop, hidup, jalan, mixPose, PENDAR_CAST, POSE, poseAt, Sosok} from './styles/pendar/figure';
import {Hati, KotaMalam, MEJA, Meja, Piring, RuangTamu, Sepatu, SOFA, Teras} from './styles/pendar/sets';

// PENDAR reference episode — "Bahasa Sayang Ayah" (≈33 s).
// An ORIGINAL script written for the look: a father who never says "sayang" but says it every day in other ways (the
// terrace light, waiting up, "udah makan?", a glued shoe, peeled fruit). Built only from the PENDAR kit
// (src/styles/pendar/*). Portrait 1080×1920 by default; every shot re-composes for 16:9 via fr.pick.
// Timing: every beat comes from at('phrase') on src/words.json, so a new VO re-times itself.
// Sound: style-sfx / style-score pendar + src/audio-plan.json.
// Script (naskah):
//   JUDUL: Bahasa Sayang Ayah
//   Ayah jarang banget bilang sayang. Ngobrol aja seperlunya.
//   Tapi tiap kamu pulang malam, lampu teras selalu nyala.
//   Dia pura-pura nonton TV. Padahal nungguin kamu.
//   Dia nggak nanya kabarmu. Dia nanya, udah makan?
//   Sepatumu yang jebol, tiba-tiba udah dilem.
//   Buah di meja, udah dikupas.
//   Jadi kalau ayahmu jarang bilang sayang, mungkin dia udah bilang tiap hari.
//   Cuma bukan pakai kata.

const sound = project as {musicFile?: string | null; musicVolume?: number; musicAutomation?: Array<{frame: number; volume: number}>};
const musicGain = (frame: number): number => {
  const base = sound.musicVolume ?? 0.24;
  const pts = sound.musicAutomation ?? [];
  if (pts.length === 0) return base;
  if (frame <= pts[0].frame) return pts[0].volume;
  if (frame >= pts[pts.length - 1].frame) return pts[pts.length - 1].volume;
  let lo = 1, hi = pts.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (pts[mid].frame >= frame) hi = mid;
    else lo = mid + 1;
  }
  const a = pts[lo - 1], b = pts[lo];
  return a.volume + (b.volume - a.volume) * Math.max(0, Math.min(1, (frame - a.frame) / Math.max(1, b.frame - a.frame)));
};

const Q = {
  ngobrol: at('Ngobrol aja'), tapi: at('Tapi tiap'), lampu: at('lampu teras'), nyala: at('nyala'), pura: at('Dia pura-pura'), padahal: at('Padahal'),
  nggak: at('Dia nggak'), nanya: at('Dia nanya'), makan: at('udah makan'), sepatu: at('Sepatumu'), tiba: at('tiba-tiba'), dilem: at('dilem'),
  buah: at('Buah di'), dikupas: at('dikupas'), jadi: at('Jadi kalau'), mungkin: at('mungkin dia'), tiapHari: at('tiap hari'), cuma: at('Cuma bukan'),
  kata: at('kata'), end: endOf('kata'),
};
const CUT = {kota: Q.tapi - 0.25, teras: Q.lampu - 0.3, tv: Q.pura - 0.3, makan: Q.nggak - 0.3, sepatu: Q.sepatu - 0.35, buah: Q.buah - 0.3, jadi: Q.jadi - 0.35};
const PAGES = frasaPages(words);
const HOT = ['bilang sayang', 'seperlunya', 'pulang malam', 'selalu nyala', 'nungguin kamu', 'kabarmu', 'udah makan', 'udah dilem', 'udah dikupas', 'tiap hari', 'bukan pakai kata'];
const BABAK = [{from: 0, label: 'AYAH'}, {from: CUT.kota, label: 'TAPI'}, {from: CUT.tv, label: 'DIAM-DIAM'}, {from: CUT.makan, label: 'BAHASANYA'}, {from: CUT.jadi, label: 'JADI'}];
const AYAH = PENDAR_CAST.ayah, KAMU = PENDAR_CAST.kamu;

// 1 · the sofa: she says goodbye, he answers with one syllable
const Pamit: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const ayah = hidup(POSE.duduk, t, 1);
  const wave = {...POSE.lambai, armF: [POSE.lambai.armF[0], 26 + 20 * Math.sin(t * 9)] as [number, number]};
  const kamu = hidup(poseAt(t, [[0, wave], [Q.ngobrol - 0.2, POSE.berdiri, 0.5]]), t, 5);
  const [ax, ay] = headTop(SOFA.kiri, 0, ayah, 1);
  const [kx, ky] = headTop(360, 0, kamu, -1);
  return (
    <Stage xf={pendarCam(fr, {x: 40, y: -280, s: fr.pick(0.9, 0.82)}, t, {from: 0, to: CUT.kota + 0.5, push: 0.1, seed: 1})}>
      <RuangTamu t={t} lampu={0.55} />
      <g transform={`translate(${SOFA.kiri} 0)`}><Sosok t={t} look={AYAH} pose={ayah} mood="netral" seed={1} /></g>
      <g transform="translate(360 0)"><Sosok t={t} look={KAMU} dir={-1} pose={kamu} mood={t > Q.ngobrol + 0.5 ? 'datar' : 'senang'} seed={3} /></g>
      <Balon t={t} x={kx - 40} y={ky + 20} text="Aku berangkat!" from={0.35} to={Q.ngobrol - 0.1} tail={0.7} />
      <Balon t={t} x={ax + 20} y={ay} text="Hm." from={Q.ngobrol + 0.25} to={CUT.kota + 0.3} />
    </Stage>
  );
};

// 2 · the walk home at night
const Pulang: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  return (
    <Stage xf={pendarCam(fr, {x: 0, y: -300, s: fr.pick(0.9, 0.8)}, t, {from: CUT.kota, to: CUT.teras + 0.5, push: 0.08, pan: [40, 0], seed: 2})}>
      <KotaMalam t={t} scroll={(t - CUT.kota) * 145 + 300} />
      <g transform="translate(-40 0)"><Sosok t={t} look={KAMU} pose={jalan(t * 4.6, 0.55)} mood="datar" seed={3} /></g>
    </Stage>
  );
};

// 3 · the terrace: the light is on
const LampuTeras: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const lampu = 0.3 + 0.7 * eout(t, Q.nyala - 0.15, Q.nyala + 0.5);
  const stop = Q.nyala + 0.1;
  const x = -620 + 135 * (Math.min(t, stop) - CUT.teras);
  const pose = hidup(mixPose(jalan(t * 4.6, 0.55), {...POSE.berdiri, head: -12}, eio(t, stop - 0.15, stop + 0.35)), t, 3, lin(t, stop, stop + 0.4));
  return (
    <Stage xf={pendarCam(fr, {x: 0, y: -330, s: fr.pick(0.84, 0.76)}, t, {from: CUT.teras, to: CUT.tv + 0.5, push: 0.11, seed: 3})}>
      <Teras t={t} lampu={lampu} keranjang={false} />
      <g transform={`translate(${x.toFixed(1)} 0)`}><Sosok t={t} look={KAMU} pose={pose} mood={t > Q.nyala + 0.2 ? 'senang' : 'datar'} seed={3} /></g>
    </Stage>
  );
};

// 4 · he "watches TV" — and keeps looking at the door
const Nunggu: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const look = eio(t, Q.padahal, Q.padahal + 0.4);
  const ayah = hidup(mixPose(POSE.dudukCondong, {...POSE.duduk, head: -6}, look), t, 1);
  return (
    <Stage xf={pendarCam(fr, {x: -80, y: -290, s: fr.pick(0.95, 0.84)}, t, {from: CUT.tv, to: CUT.makan + 0.5, push: 0.1, seed: 4})}>
      <RuangTamu t={t} tv={1} lampu={0.15} />
      <circle cx={-330} cy={-640} r={62} fill="#15121F" stroke="#0E0B16" strokeWidth={10} />
      <Label x={-330} y={-627} text="23:40" size={34} opacity={0.75} />
      <g transform="translate(-120 0)"><Sosok t={t} look={AYAH} pose={ayah} mood="netral" gaze={-1.6 * look} seed={1} /></g>
    </Stage>
  );
};

// 5 · "udah makan?"
const UdahMakan: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const ayah = hidup(poseAt(t, [[0, POSE.duduk], [Q.nanya, POSE.dudukCondong, 0.5]]), t, 1);
  const kamu = hidup(POSE.berdiri, t, 5);
  const [ax, ay] = headTop(-180, 0, ayah, 1);
  return (
    <Stage xf={pendarCam(fr, {x: 60, y: -280, s: fr.pick(0.9, 0.82)}, t, {from: CUT.makan, to: CUT.sepatu + 0.5, push: 0.1, seed: 5})}>
      <RuangTamu t={t} tv={0.4} lampu={0.6} />
      <g transform="translate(-180 0)"><Sosok t={t} look={AYAH} pose={ayah} mood="netral" seed={1} /></g>
      <g transform="translate(350 0)"><Sosok t={t} look={KAMU} dir={-1} pose={kamu} mood={t > Q.makan + 0.4 ? 'senang' : 'netral'} blush={eout(t, Q.makan + 0.4, Q.makan + 0.9)} seed={3} /></g>
      <Balon t={t} x={ax + 20} y={ay} text="Udah makan?" from={Q.makan - 0.05} to={CUT.sepatu + 0.3} />
      <Hati t={t} x={330} y={-560} from={Q.makan + 0.5} dur={1.2} />
    </Stage>
  );
};

// 6 · the shoe, glued at night on the terrace
const Lem: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const done = eio(t, Q.tiba, Q.dilem + 0.1);
  const ayah = hidup({...POSE.jongkok, armF: [52 + 6 * Math.sin(t * 5) * (1 - done), 24]}, t, 1, 0.5);
  return (
    <Stage xf={pendarCam(fr, {x: 40, y: -230, s: fr.pick(1.0, 0.9)}, t, {from: CUT.sepatu, to: CUT.buah + 0.5, push: 0.1, seed: 6})}>
      <Teras t={t} lampu={0.9} keranjang={false} />
      <g transform="translate(200 0)"><Sepatu /></g>
      <g transform="translate(-90 0)"><Sosok t={t} look={AYAH} pose={ayah} mood={done > 0.9 ? 'pejam' : 'netral'} held={<g transform="translate(46 30)"><Sepatu lepas={1 - done} /></g>} seed={1} /></g>
    </Stage>
  );
};

// 7 · the fruit, already peeled
const Buah: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const put = eio(t, CUT.buah + 0.2, Q.buah + 0.5);
  const ayah = hidup(poseAt(t, [[0, POSE.pegang], [CUT.buah + 0.2, POSE.taruh, 0.55], [Q.dikupas + 0.3, POSE.berdiri, 0.6]]), t, 1, 0.6);
  return (
    <Stage xf={pendarCam(fr, {x: -120, y: -330, s: fr.pick(0.9, 0.82)}, t, {from: CUT.buah, to: CUT.jadi + 0.5, push: 0.1, pan: [30, 20], seed: 7})}>
      <Meja t={t} lampu={1} />
      <g transform={`translate(-190 ${-MEJA.top})`} opacity={put}><Piring isi={lin(t, Q.buah + 0.5, Q.dikupas + 0.2)} /></g>
      <g transform="translate(-400 0)"><Sosok t={t} look={AYAH} pose={ayah} mood={t > Q.dikupas ? 'pejam' : 'netral'} seed={1} /></g>
    </Stage>
  );
};

// 8 · so: he has been saying it every day
const Jadi: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const ayah = hidup(POSE.duduk, t, 1);
  const kamu = hidup(poseAt(t, [[0, POSE.duduk], [Q.mungkin, {...POSE.duduk, lean: 7, head: -5, armF: [44, 36]}, 0.6]]), t, 5);
  const [ax, ay] = headTop(SOFA.kiri, 0, ayah, 1);
  const said = t > Q.cuma + 0.35;
  return (
    <Stage xf={pendarCam(fr, {x: 0, y: -270, s: fr.pick(0.9, 0.82)}, t, {from: CUT.jadi, to: Q.end + 2, push: 0.12, seed: 8})}>
      <RuangTamu t={t} lampu={0.95} />
      <g transform={`translate(${SOFA.kiri} 0)`}><Sosok t={t} look={AYAH} pose={ayah} mood={t > Q.tiapHari ? 'pejam' : 'netral'} blush={eout(t, Q.tiapHari, Q.tiapHari + 0.6)} seed={1} /></g>
      <g transform={`translate(${SOFA.kanan} 0)`}><Sosok t={t} look={KAMU} dir={-1} pose={kamu} mood={said ? 'ketawa' : 'senang'} seed={3} /></g>
      <Balon t={t} x={ax + 20} y={ay} text="Udah makan?" from={Q.cuma + 0.3} to={Q.end + 1.7} />
      <Hati t={t} x={-40} y={-440} from={Q.tiapHari + 0.1} dur={1.3} />
      <Hati t={t} x={60} y={-470} from={Q.kata + 0.2} dur={1.3} size={0.8} />
    </Stage>
  );
};

const SHOTS = [
  {from: 0, render: (t: number) => <Pamit t={t} />}, {from: CUT.kota, render: (t: number) => <Pulang t={t} />}, {from: CUT.teras, render: (t: number) => <LampuTeras t={t} />},
  {from: CUT.tv, render: (t: number) => <Nunggu t={t} />}, {from: CUT.makan, render: (t: number) => <UdahMakan t={t} />}, {from: CUT.sepatu, render: (t: number) => <Lem t={t} />},
  {from: CUT.buah, render: (t: number) => <Buah t={t} />}, {from: CUT.jadi, render: (t: number) => <Jadi t={t} />},
];
/** Warm wash: up when the terrace light comes on, low in the TV-lit room, up for good at the end. */
const warmAt = (t: number) =>
  0.5 * eout(t, Q.nyala - 0.15, Q.nyala + 0.5) * (1 - eio(t, CUT.tv, CUT.tv + 0.45)) + 0.3 * eio(t, Q.makan, Q.makan + 0.6) * (1 - eio(t, CUT.sepatu, CUT.sepatu + 0.45))
  + 0.45 * eio(t, CUT.sepatu, CUT.sepatu + 0.45) * (1 - eio(t, CUT.jadi, CUT.jadi + 0.45)) + (0.45 + 0.4 * eio(t, Q.mungkin, Q.tiapHari + 0.5)) * eio(t, CUT.jadi, CUT.jadi + 0.45);

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const ready = usePendarFonts();
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: PD.n0}}>
      <PendarFonts />
      {ready && <>
        <Shots t={t} shots={SHOTS} />
        <Grade t={t} warm={warmAt(t)} dim={eio(t, Q.end + 1.5, Q.end + 2.1)} />
        <Teks t={t} pages={PAGES} hot={HOT} babak={BABAK} />
      </>}
      <SfxTrack />
      {sound.musicFile && <Audio src={staticFile(sound.musicFile)} volume={musicGain} />}
      {project.voiceoverFile && <Audio src={staticFile(project.voiceoverFile)} />}
    </AbsoluteFill>
  );
};
