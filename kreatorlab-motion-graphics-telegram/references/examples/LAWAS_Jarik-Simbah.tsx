import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {Frame, pagesFor, Pose, useFrame} from './styles/shared';
import {Bersambung, Bingkai, Cam, cam, Caption, eio, eout, flicker, Label, LawasFonts, lerp, LW, PlaceTag, Remang, Stage, useLawasFonts} from './styles/lawas/kit';
import {Boneka, BonekaProps, LAWAS_CAST, Sosok} from './styles/lawas/doll';
import {ROOM, RuangTengah, RumahLuar} from './styles/lawas/sets';

// LAWAS reference episode — "Jarik Simbah · Bagian 1 dari 3". An ORIGINAL story written for the look (HOROR formula); it compiles
// as src/Main.tsx of the starter once a VO of the script below is aligned into src/words.json (at() throws otherwise).
// Built only from the LAWAS kit (src/styles/lawas/kit.tsx, doll.tsx, sets.tsx). Portrait 1080×1920 by default; 16:9 works through the wide camera poses (check wide stills).
// Sound: npm run style-sfx -- lawas, npm run style-score -- lawas src/audio-plan.json …, bed ≈ 0.5 + auto-duck.
// Script (tags and NAMA: labels are not spoken):
//   JUDUL: Jarik Simbah · BAGIAN 1 dari 3
//   SUARA: Narator = perempuan, pelan, dingin
//   SUARA: Simbah = nenek, logat Jawa halus
//   [whispers] Kata Simbah, jarik yang tergantung di balik pintu itu… jangan pernah dilipat.
//   Karangjati, tahun sembilan puluh enam.
//   Ratri dititipkan di rumah Simbah, selama ibunya kerja di kota.
//   SIMBAH: Biarkan saja di situ, Nduk. Itu ada yang punya.
//   Ratri mengangguk. Tapi tiap malam, ia memandangi jarik itu.
//   Malam ketiga, lampu teplok hampir habis minyaknya.
//   Jarik itu bergoyang. Padahal tidak ada angin.
//   Lalu terdengar suara dari balik pintu. Pelan. Seperti orang menyisir rambut.
//   [nervous] Ratri bangun. Satu langkah. Dua langkah.
//   Jarik itu kusut, pikirnya. Kasihan.
//   Tangannya terulur… dan ia melipatnya. Rapi. Seperti yang diajarkan ibunya.
//   Suara menyisir itu berhenti.
//   [whispers] Di cermin, Ratri melihat pintu di belakangnya. Dan dari sana… ada tangan pucat terulur. Meminta kainnya kembali.
//   [BERSAMBUNG] Bagian 2: Yang Punya


const sound = project as {musicFile?: string | null; musicVolume?: number};
const CAST = {simbah: LAWAS_CAST.simbah, ratri: LAWAS_CAST.ratri};
const PAGES = pagesFor(words, 5, 28);

const Q = {
  jarik: at('jarik yang'), pintu: at('balik pintu'), jangan: at('jangan pernah'), hookEnd: endOf('dilipat'),
  desa: at('karangjati'), ratri: at('ratri dititipkan'), selama: at('selama ibunya'),
  biarkan: at('biarkan saja'), itu: at('itu ada'), dialogEnd: endOf('yang punya'),
  angguk: at('ratri mengangguk'), tiap: at('tapi tiap'), memandangi: at('memandangi'),
  ketiga: at('malam ketiga'), habis: at('hampir habis'),
  goyang: at('jarik itu bergoyang'), padahal: at('padahal'),
  suara: at('lalu terdengar'), pelan: at('pelan'), menyisir: at('seperti orang'),
  bangun: at('ratri bangun'), satu: at('satu langkah'), dua: at('dua langkah'),
  kusut: at('jarik itu kusut'), kasihan: at('kasihan'),
  tangan: at('tangannya terulur'), melipat: at('melipatnya'), rapi: at('rapi'), ibunya: at('diajarkan'),
  berhenti: at('suara menyisir'), berhentiEnd: endOf('itu berhenti'),
  cermin: at('di cermin'), sana: at('dan dari sana'), pucat: at('tangan pucat'), meminta: at('meminta'), end: endOf('kainnya kembali'),
};
const CUT = {
  desa: Q.desa - 0.3, rumah: Q.ratri - 0.3, dialog: Q.biarkan - 0.35, malam: Q.angguk - 0.3, lampu: Q.ketiga - 0.3, goyang: Q.goyang - 0.3,
  suara: Q.suara - 0.3, bangun: Q.bangun - 0.3, kusut: Q.kusut - 0.3, tangan: Q.tangan - 0.3, lipat: Q.melipat + 0.55, henti: Q.berhenti - 0.3,
  cermin: Q.cermin - 0.3, akhir: Q.meminta - 0.25, end: Q.end + 1.2,
};

type PP = [Pose, Pose]; // [portrait, landscape]
const pp = (fr: Frame, p: PP) => (fr.wide ? p[1] : p[0]);
const FLOOR = ROOM.floor + 70;
const rt = (t: number, extra: Partial<BonekaProps> & {uid: string}): BonekaProps => ({t, look: CAST.ratri, seed: 3, ...extra});

/** The folded jarik held in a hand (origin = the hand). */
const Lipatan: React.FC = () => (
  <g transform="rotate(104) translate(-10 -40)">
    <rect x={-74} y={-22} width={148} height={56} rx={8} fill="#4A2E1B" stroke="rgba(0,0,0,0.3)" strokeWidth={1.6} />
    <rect x={-74} y={-22} width={148} height={16} rx={6} fill="#D9B77A" opacity={0.75} />
    <path d="M -74 8 L 74 8" stroke="rgba(0,0,0,0.3)" strokeWidth={3} />
  </g>
);

/** Night room lit by the oil lamp: the set, whatever stands in it, then the darkness with its hole of light. */
const Malam: React.FC<{t: number; c: Cam; lamp: number; jarik?: number; showJarik?: boolean; pintu?: React.ReactNode; pantulan?: React.ReactNode; dark?: number; children?: React.ReactNode; r?: number}> = ({
  t, c, lamp, jarik = 0, showJarik = true, pintu, pantulan, dark = 0.6, children, r = 1300,
}) => (
  <>
    <Stage cam={c}>
      <RuangTengah t={t} lamp={lamp} jarik={jarik} showJarik={showJarik} pintu={pintu} pantulan={pantulan} />
      {children}
    </Stage>
    <Remang x={c.ox + ROOM.lamp[0] * c.s} y={c.oy + (ROOM.lamp[1] - 90) * c.s} r={r * c.s} level={lamp} dark={dark} />
  </>
);

const Shot: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  // 1 · HOOK (night): the jarik on its hook, and a small hand about to touch it
  if (t < CUT.desa) {
    const c = cam(fr, pp(fr, [{x: 360, y: 1090, s: 1.12, r: 0}, {x: 520, y: 1010, s: 0.8, r: 0}]), t, {from: 0, to: CUT.desa, push: 0.1, seed: 1});
    const reach = eio(t, Q.pintu - 0.4, Q.jangan - 0.1);
    const stir = eout(t, Q.jangan, Q.jangan + 0.6);
    return (
      <Malam t={t} c={c} lamp={flicker(t, 2) * (1 - 0.35 * stir)} jarik={stir} dark={0.56} r={1500}>
        <g transform={`translate(470 ${FLOOR})`}><Boneka {...rt(t, {uid: 'ratri-h', view: 'back', armL: [20 + 105 * reach, 10 + 12 * reach], tilt: -6 * reach})} /></g>
      </Malam>
    );
  }
  // 2 · the village house at dusk
  if (t < CUT.rumah) {
    const c = cam(fr, pp(fr, [{x: 860, y: 1190, s: 0.92, r: 0}, {x: 860, y: 1080, s: 0.62, r: 0}]), t, {from: CUT.desa, to: CUT.rumah, push: 0.07, seed: 2});
    return (
      <>
        <Stage cam={c} bg={LW.skyDusk}>
          <RumahLuar t={t} waktu="senja" />
          <g transform={`translate(870 ${1500 + 60}) scale(0.9)`}><Boneka {...rt(t, {uid: 'ratri-o'})} /></g>
        </Stage>
        <PlaceTag t={t} at={Q.desa} out={CUT.rumah} text="KARANGJATI · 1996" x={fr.W / 2} y={fr.pick(620, 250)} />
      </>
    );
  }
  // 3 · inside (day): Ratri and Simbah → 4 · Simbah's warning (closer)
  if (t < CUT.malam) {
    const dialog = t >= CUT.dialog;
    const pose: PP = dialog ? [{x: 700, y: 1150, s: 1.02, r: 0}, {x: 700, y: 1040, s: 0.78, r: 0}] : [{x: 700, y: 1190, s: 0.84, r: 0}, {x: 760, y: 1060, s: 0.7, r: 0}];
    const from = dialog ? CUT.dialog : CUT.rumah;
    const c = cam(fr, pp(fr, pose), t, {from, to: from + 6, push: 0.06, seed: dialog ? 4 : 3});
    const point = eio(t, Q.biarkan - 0.1, Q.biarkan + 0.5) * (1 - eio(t, Q.dialogEnd, Q.dialogEnd + 0.5));
    const talk = t > Q.biarkan - 0.05 && t < Q.dialogEnd + 0.05 ? 1 : 0;
    const look = eio(t, Q.selama, Q.selama + 0.6);
    return (
      <Stage cam={c}>
        <RuangTengah t={t} lamp={0} jarik={dialog ? 0.25 * eout(t, Q.itu, Q.itu + 0.8) : 0} />
        <g transform={`translate(430 ${FLOOR})`}><Boneka {...rt(t, {uid: 'ratri-r', mood: dialog && t > Q.itu ? 'kaget' : 'tenang', turn: dialog ? 0.7 : -0.6 * look, gaze: [dialog ? 0.8 : -0.8 * look, 0]})} /></g>
        <g transform={`translate(980 ${FLOOR})`}>
          <Boneka t={t} look={CAST.simbah} uid="simbah-r" mood={dialog ? 'marah' : 'tenang'} turn={-0.7} gaze={[-0.8, 0]} armL={[10 + 62 * point, 8 + 26 * point]} talk={talk} seed={7} />
        </g>
      </Stage>
    );
  }
  // 5 · every night she stares at it
  if (t < CUT.lampu) {
    const c = cam(fr, pp(fr, [{x: 430, y: 1130, s: 1.0, r: 0}, {x: 560, y: 1050, s: 0.78, r: 0}]), t, {from: CUT.malam, to: CUT.lampu, push: 0.08, seed: 5});
    const nod = Math.sin(Math.PI * 2 * Math.min(1, Math.max(0, (t - Q.angguk) / 0.7))) * 5;
    const turn = eio(t, Q.tiap, Q.memandangi);
    return (
      <Malam t={t} c={c} lamp={flicker(t, 4)} dark={0.5} r={1500}>
        <g transform={`translate(620 ${FLOOR})`}><Boneka {...rt(t, {uid: 'ratri-n', tilt: nod, turn: -0.9 * turn, gaze: [-turn, -0.4 * turn]})} /></g>
      </Malam>
    );
  }
  // 6 · the third night: the lamp is almost out of oil
  if (t < CUT.goyang) {
    const c = cam(fr, pp(fr, [{x: 800, y: 1090, s: 2.1, r: 0}, {x: 800, y: 1090, s: 1.5, r: 0}]), t, {from: CUT.lampu, to: CUT.goyang, push: 0.1, seed: 6});
    const lv = flicker(t, 5) * lerp(0.95, 0.5, eio(t, Q.habis - 0.2, CUT.goyang));
    return (
      <>
        <Malam t={t} c={c} lamp={lv} dark={0.62} r={700} />
        <PlaceTag t={t} at={Q.ketiga} out={CUT.goyang} text="MALAM KETIGA" x={fr.W / 2} y={fr.pick(560, 230)} size={42} />
      </>
    );
  }
  // 7 · the jarik sways. No wind.
  if (t < CUT.suara) {
    const c = cam(fr, pp(fr, [{x: 170, y: 930, s: 1.5, r: 0}, {x: 260, y: 930, s: 1.05, r: 0}]), t, {from: CUT.goyang, to: CUT.suara, push: 0.1, seed: 7});
    return <Malam t={t} c={c} lamp={flicker(t, 5) * 0.55} jarik={0.5 + 0.5 * eio(t, Q.goyang, Q.padahal)} dark={0.5} r={2100} />;
  }
  // 8 · a sound behind the door: like someone combing her hair
  if (t < CUT.bangun) {
    const c = cam(fr, pp(fr, [{x: 1190, y: 1100, s: 1.12, r: 0}, {x: 1100, y: 1060, s: 0.82, r: 0}]), t, {from: CUT.suara, to: CUT.bangun, push: 0.14, seed: 8});
    const q = 0.16 * eio(t, Q.menyisir, CUT.bangun);
    return (
      <Malam t={t} c={c} lamp={flicker(t, 5) * 0.5} dark={0.62} r={1500} jarik={0.3}
        pintu={<g transform={`translate(${ROOM.door[0]} ${FLOOR - 20})`}><Sosok t={t} uid="so-far" q={q} /></g>}>
        <g transform={`translate(880 ${FLOOR + 30})`}><Boneka {...rt(t, {uid: 'ratri-d', view: 'back', gelap: 0.2})} /></g>
      </Malam>
    );
  }
  // 9 · Ratri gets up. One step. Two steps.
  if (t < CUT.kusut) {
    const c = cam(fr, pp(fr, [{x: 560, y: 1150, s: 0.9, r: 0}, {x: 640, y: 1060, s: 0.74, r: 0}]), t, {from: CUT.bangun, to: CUT.kusut, push: 0.07, seed: 9});
    const x = 860 - 190 * eio(t, Q.satu, Q.satu + 0.45) - 190 * eio(t, Q.dua, Q.dua + 0.45);
    const step = Math.max(Math.sin(Math.PI * Math.min(1, Math.max(0, (t - Q.satu) / 0.45))), Math.sin(Math.PI * Math.min(1, Math.max(0, (t - Q.dua) / 0.45))));
    return (
      <Malam t={t} c={c} lamp={flicker(t, 5) * 0.5} dark={0.55} r={1700} jarik={0.5}>
        <g transform={`translate(${x.toFixed(1)} ${FLOOR - 14 * step})`}><Boneka {...rt(t, {uid: 'ratri-w', turn: -0.9, gaze: [-1, -0.3], lean: -3 * step, armL: [6 + 16 * step, 4], armR: [6 - 10 * step, 4]})} /></g>
      </Malam>
    );
  }
  // 10 · "it is crumpled," she thinks. Poor thing.
  if (t < CUT.tangan) {
    const c = cam(fr, pp(fr, [{x: 400, y: 1090, s: 1.75, r: 0}, {x: 400, y: 1090, s: 1.25, r: 0}]), t, {from: CUT.kusut, to: CUT.tangan, push: 0.08, seed: 10});
    return (
      <Malam t={t} c={c} lamp={flicker(t, 5) * 0.5} dark={0.46} r={2100} jarik={0.35}>
        <g transform={`translate(480 ${FLOOR})`}><Boneka {...rt(t, {uid: 'ratri-c', mood: t > Q.kasihan - 0.1 ? 'sedih' : 'tenang', turn: -0.8, gaze: [-1, -0.5], tilt: -5})} /></g>
      </Malam>
    );
  }
  // 11 · her hand reaches … and she folds it. Neatly.
  if (t < CUT.henti) {
    const folded = t >= CUT.lipat;
    const c = cam(fr, pp(fr, folded ? [{x: 430, y: 1150, s: 1.2, r: 0}, {x: 520, y: 1080, s: 0.9, r: 0}] : [{x: 340, y: 1090, s: 1.2, r: 0}, {x: 480, y: 1040, s: 0.9, r: 0}]), t,
      {from: folded ? CUT.lipat : CUT.tangan, to: folded ? CUT.henti : CUT.lipat, push: 0.07, seed: folded ? 12 : 11});
    const reach = eio(t, Q.tangan, Q.tangan + 0.9);
    return (
      <Malam t={t} c={c} lamp={flicker(t, 5) * 0.48} dark={0.5} r={2000} showJarik={!folded} jarik={0.4 * (1 - reach)}>
        <g transform={`translate(${folded ? 430 : 450} ${FLOOR})`}>
          {folded
            ? <Boneka {...rt(t, {uid: 'ratri-f', mood: 'senyum', gaze: [0.2, 0.6], armL: [10, 20], armR: [18, 86], hold: <Lipatan />})} />
            : <Boneka {...rt(t, {uid: 'ratri-g', view: 'back', armL: [20 + 105 * reach, 10 + 12 * reach], tilt: -6 * reach})} />}
        </g>
      </Malam>
    );
  }
  // 12 · the combing stops.
  if (t < CUT.cermin) {
    const c = cam(fr, pp(fr, [{x: 860, y: 1130, s: 0.98, r: 0}, {x: 860, y: 1060, s: 0.76, r: 0}]), t, {from: CUT.henti, to: CUT.cermin, push: 0.1, seed: 13});
    const stop = t > Q.berhentiEnd - 0.3;
    return (
      <Malam t={t} c={c} lamp={flicker(t, 5) * (stop ? 0.34 : 0.46)} dark={0.6} r={1500} showJarik={false}>
        <g transform={`translate(520 ${FLOOR})`}><Boneka {...rt(t, {uid: 'ratri-s', mood: stop ? 'kaget' : 'tenang', turn: 0.6, gaze: [stop ? 1 : 0.3, 0], armL: [10, 20], armR: [18, 86], hold: <Lipatan />})} /></g>
      </Malam>
    );
  }
  // 13 · in the mirror: the door behind her — and a pale hand reaching out of it
  if (t < CUT.akhir) {
    const c = cam(fr, pp(fr, [{x: 620, y: 960, s: 1.42, r: 0}, {x: 620, y: 960, s: 1.0, r: 0}]), t, {from: CUT.cermin, to: CUT.akhir, push: 0.12, seed: 14});
    const q = eio(t, Q.sana, Q.pucat + 0.5);
    const [mx, my] = ROOM.mirror;
    return (
      <Malam t={t} c={c} lamp={flicker(t, 5) * 0.36} dark={0.5} r={2000} showJarik={false}
        pantulan={
          <g>
            <rect x={mx + 10} y={my - 230} width={150} height={520} fill="#06040A" />
            <rect x={mx - 4} y={my - 244} width={16} height={540} fill={LW.woodDk} />
            <g transform={`translate(${mx + 96} ${my + 420}) scale(0.62)`}><Sosok t={t} uid="so-mir" q={q} near={q} ulur={eio(t, Q.pucat, Q.pucat + 0.9)} /></g>
            <g transform={`translate(${mx - 70} ${my + 470}) scale(0.92)`}><Boneka {...rt(t, {uid: 'ratri-m', mood: q > 0.5 ? 'takut' : 'kaget', gaze: [0.6, -0.2]})} /></g>
          </g>
        } />
    );
  }
  // 14 · it wants its cloth back
  const c = cam(fr, pp(fr, [{x: 900, y: 1150, s: 0.98, r: 0}, {x: 900, y: 1060, s: 0.78, r: 0}]), t, {from: CUT.akhir, to: CUT.end, push: 0.12, seed: 15});
  const die = eio(t, Q.end + 0.1, CUT.end);
  return (
    <Malam t={t} c={c} lamp={flicker(t, 5) * 0.4 * (1 - die)} dark={0.62} r={1500} showJarik={false}>
      <g transform={`translate(${ROOM.door[0] + 10} ${FLOOR - 20}) scale(1.02)`}><Sosok t={t} uid="so-end" q={1} near={0.6} ulur={1} /></g>
      <g transform={`translate(700 ${FLOOR + 40})`}><Boneka {...rt(t, {uid: 'ratri-e', mood: 'takut', turn: 0.9, gaze: [1, 0], armL: [10, 20], armR: [18, 86], hold: <Lipatan />, gelap: 0.15})} /></g>
    </Malam>
  );
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const ready = useLawasFonts();
  const night = t < CUT.desa || t >= CUT.malam;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: LW.void}}>
      <LawasFonts />
      {ready && <>
        {t < CUT.end + 0.3 && <Shot t={t} />}
        <Bingkai night={night ? 1 : 0} />
        {t < CUT.end && <Label t={t} title="Jarik Simbah" part={1} of={3} subUntil={CUT.desa - 0.6} />}
        {t < CUT.end && <Caption t={t} pages={PAGES} seram={['jangan', 'dilipat', 'berhenti', 'pucat', 'kembali']} speakers={[{from: Q.biarkan - 0.1, to: Q.dialogEnd + 0.3}]} />}
        <Bersambung t={t} inAt={CUT.end} series="Jarik Simbah" next="Yang Punya" />
      </>}
      <SfxTrack />
      {sound.musicFile && <Audio src={staticFile(sound.musicFile)} volume={sound.musicVolume ?? 0.24} />}
      {project.voiceoverFile && <Audio src={staticFile(project.voiceoverFile)} />}
    </AbsoluteFill>
  );
};
