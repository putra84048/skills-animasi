import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {Frame, pagesFor, Pose, useFrame} from './styles/shared';
import {Beam, cam, Caption, eio, eout, Header, lerp, RedWash, Stage, SU, SuarFonts, Tamat, useSuarFonts, Vinyet} from './styles/suar/kit';
import {Motor, Pengendara, Spion, SUAR_CAST, SuarMood, Tokoh} from './styles/suar/figure';
import {JalanHutan, JalanSamping, LampuJalan, VP} from './styles/suar/sets';

// SUAR reference episode — "Lampu di Belakang · Bagian 1 dari 3". An ORIGINAL story written for the look (HOROR formula); it compiles
// as src/Main.tsx of the starter once a VO of the script below is aligned into src/words.json (at() throws otherwise).
// Built only from the SUAR kit (src/styles/suar/kit.tsx, figure.tsx, sets.tsx). Portrait 1080×1920 by default; 16:9 works through the wide camera poses (check wide stills).
// Sound: npm run style-sfx -- suar, npm run style-score -- suar src/audio-plan.json …, bed ≈ 0.5 + auto-duck.
// Script (tags and NAMA: labels are not spoken):
//   JUDUL: Lampu di Belakang · BAGIAN 1 dari 3
//   SUARA: Narator = laki-laki muda, pelan, tegang
//   SUARA: Pak Wiryo = bapak tua, serak, pelan
//   [whispers] Kata orang, kalau lewat Alas Wangi malam-malam… jangan lihat spion.
//   Dimas kurir paket. Malam itu, tinggal satu antaran lagi.
//   PAK WIRYO: Lewat alas, Mas? Lurus saja. Apa pun yang ngikutin, jangan dilihat.
//   Dimas cuma tersenyum, lalu tancap gas.
//   Jalannya membelah hutan pinus. Sepi. Cuma ada lampu motornya sendiri.
//   Sampai satu lampu lagi… menyala di belakangnya.
//   Dimas pelan, lampu itu ikut pelan. Dimas ngebut, lampu itu ikut ngebut.
//   Tapi anehnya… nggak ada suara mesin.
//   [nervous] Di tikungan, lampu itu makin dekat. Sedekat ban belakangnya.
//   Dimas nggak tahan. Dia melirik spion.
//   [whispers] Lampunya sudah padam. Dan di jok belakang motornya… ada yang duduk.
//   [BERSAMBUNG] Bagian 2: Penumpang


const sound = project as {musicFile?: string | null; musicVolume?: number};
const CAST = {dimas: SUAR_CAST.dimas, wiryo: SUAR_CAST.pakWiryo};
const PAGES = pagesFor(words, 4, 24);

const Q = {
  jangan: at('jangan lihat'), spion: at('spion'), hookEnd: endOf('spion'),
  dimas: at('dimas kurir'), antaran: at('antaran'),
  wiryo: at('lewat alas', 1), lurus: at('lurus saja'), apa: at('apa pun'), dilihat: at('jangan dilihat'), dialogEnd: endOf('jangan dilihat'),
  senyum: at('dimas cuma'), gas: at('tancap gas'),
  jalan: at('jalannya'), sepi: at('sepi'), cuma: at('cuma ada'),
  sampai: at('sampai satu'), menyala: at('menyala'), menyalaEnd: endOf('belakangnya'),
  pelan: at('dimas pelan'), ikutPelan: at('ikut pelan'), ngebut: at('dimas ngebut'), ikutNgebut: at('ikut ngebut'),
  aneh: at('tapi anehnya'), mesin: at('suara mesin'),
  tikungan: at('di tikungan'), dekat: at('makin dekat'), sedekat: at('sedekat'), ban: at('ban belakangnya'),
  tahan: at('dimas nggak'), melirik: at('dia melirik'), spion2: at('spion', 1),
  padam: at('lampunya sudah'), jok: at('dan di jok'), duduk: at('ada yang duduk'), end: endOf('ada yang duduk'),
};
const CUT = {
  spion: Q.jangan - 0.3, dimas: Q.dimas - 0.3, wiryo: Q.wiryo - 0.35, gas: Q.senyum - 0.3, jalan: Q.jalan - 0.3, belakang: Q.sampai - 0.3,
  ikut: Q.pelan - 0.3, aneh: Q.aneh - 0.3, tikungan: Q.tikungan - 0.3, tahan: Q.tahan - 0.3, kaca: Q.spion2 - 0.15, jok: Q.duduk - 0.2, end: Q.end + 1.4,
};

type PP = [Pose, Pose];
const pp = (fr: Frame, p: PP) => (fr.wide ? p[1] : p[0]);
const ROADY = VP[1] + 760; // where the bike stands on the forest road (world y)

/** Dimas on his bike, head-on, on the forest road. `behind` 0..1 = the second lamp behind him, `near` 0..1 = how close
 *  it has come, `seat` 0..1 = the black passenger on his back seat. */
const Depan: React.FC<{t: number; from: number; to: number; pose: PP; mood?: SuarMood; behind?: number; near?: number; seat?: number; push?: number; lamp?: number; gaze?: [number, number]}> = ({
  t, from, to, pose, mood = 'tenang', behind = 0, near = 0, seat = 0, push = 0.07, lamp = 1, gaze,
}) => {
  const fr = useFrame();
  const c = cam(fr, pp(fr, pose), t, {from, to, push, seed: Math.round(from) + 1, shake: 1.2});
  const bs = lerp(0.3, 0.62, near);
  return (
    <Stage cam={c}>
      <JalanHutan t={t} speed={1} fog={0.6} far={behind > 0.01 ? (
        <g transform={`translate(${VP[0] + lerp(150, 235, near)} ${VP[1] + lerp(140, 420, near)}) scale(${bs.toFixed(3)})`} opacity={Math.min(1, behind * 1.4)}>
          <g transform="translate(0 -130) scale(0.86)"><Tokoh t={t} look={CAST.dimas} uid="blk" siluet={1} legs={false} armL={[13, 26]} armR={[13, 26]} /></g>
          <Motor t={t} uid="blk-m" lamp={behind} siluet={1} run={0} />
        </g>
      ) : null} />
      <Beam id="hl-beam" x={VP[0]} y={ROADY - 380} deg={90} len={1300} spread={58} level={0.55 * lamp} />
      <g transform={`translate(${VP[0]} ${ROADY})`}>
        {seat > 0.01 && (
          <g transform="translate(92 -250) scale(0.94)" opacity={seat}>
            <Tokoh t={t} look={SUAR_CAST.raka} uid="seat" siluet={1} legs={false} armL={[4, 2]} armR={[4, 2]} helm={false} seed={9} />
            <circle cx={-30} cy={-856} r={7} fill={SU.pale} /><circle cx={34} cy={-856} r={7} fill={SU.pale} />
          </g>
        )}
        <g transform="translate(0 -130) scale(0.86)">
          <Tokoh t={t} look={CAST.dimas} uid="dimas" mood={mood} legs={false} armL={[13, 26]} armR={[13, 26]} gaze={gaze ?? [mood === 'curiga' || mood === 'takut' ? 0.9 : 0, mood === 'tenang' ? 0.2 : -0.5]} sweat={mood === 'takut' ? 1 : 0} pucat={mood === 'takut' ? 0.3 : 0} />
        </g>
        <Motor t={t} uid="dimas-m" lamp={lamp} mirror={behind * (1 - seat)} />
      </g>
    </Stage>
  );
};

/** Side view: Dimas rides left; `gap` px behind him rides the other lamp (a black shape whose wheels do not turn). */
const Samping: React.FC<{t: number; from: number; to: number; pose: PP; speed: number; other?: number; gap?: number; push?: number}> = ({t, from, to, pose, speed, other = 0, gap = 1150, push = 0.05}) => {
  const fr = useFrame();
  const c = cam(fr, pp(fr, pose), t, {from, to, push, seed: Math.round(from) + 2, shake: 0.6 + speed * 0.6});
  return (
    <Stage cam={c}>
      <JalanSamping t={t} speed={speed} fog={0.6} />
      {other > 0.01 && (
        <g opacity={other}>
          <Beam id="o-beam" x={1200 + gap - 232} y={1270} deg={178} len={620} spread={24} level={0.5} color={SU.mist} />
          <g transform={`translate(${1200 + gap} 1600)`}><Pengendara t={0} uid="pg-o" look={CAST.dimas} siluet={1} speed={0} eye={false} /></g>
        </g>
      )}
      <Beam id="side-beam" x={968} y={1270} deg={176} len={900} spread={30} level={0.7} />
      <g transform="translate(1200 1600)"><Pengendara t={t} uid="pg" look={CAST.dimas} speed={speed} /></g>
    </Stage>
  );
};

const Shot: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  // 1 · riding through the forest, head-on
  if (t < CUT.spion) {
    return <Depan t={t} from={0} to={CUT.spion} pose={[{x: 800, y: 1300, s: 0.9, r: 0}, {x: 800, y: 1260, s: 0.62, r: 0}]} push={0.1} />;
  }
  // 2 · HOOK: the mirror — one lamp, far behind
  if (t < CUT.dimas) {
    const c = cam(fr, pp(fr, [{x: 0, y: 40, s: 1.25, r: 0}, {x: 0, y: 20, s: 1.0, r: 0}]), t, {from: CUT.spion, to: CUT.dimas, push: 0.14, seed: 3, shake: 1.5});
    return (
      <Stage cam={c} bg={SU.void}>
        <rect x={-2000} y={-2000} width={4000} height={4000} fill={SU.n0} />
        <Spion t={t} uid="sp" light={eout(t, Q.spion - 0.1, Q.spion + 0.5)} shape={eio(t, Q.spion + 0.2, Q.hookEnd + 0.4) * 0.9} />
      </Stage>
    );
  }
  // 3 · Dimas, courier: the last parcel → 4 · Pak Wiryo's warning under the street lamp
  if (t < CUT.gas) {
    const dialog = t >= CUT.wiryo;
    const c = cam(fr, pp(fr, dialog ? [{x: 700, y: 980, s: 0.92, r: 0}, {x: 700, y: 980, s: 0.7, r: 0}] : [{x: 800, y: 1010, s: 1.0, r: 0}, {x: 800, y: 1000, s: 0.74, r: 0}]), t,
      {from: dialog ? CUT.wiryo : CUT.dimas, to: dialog ? CUT.gas : CUT.wiryo, push: 0.08, seed: dialog ? 5 : 4});
    const show = eout(t, Q.antaran - 0.1, Q.antaran + 0.4);
    const point = eio(t, Q.lurus - 0.1, Q.lurus + 0.4) * (1 - eio(t, Q.apa - 0.2, Q.apa + 0.2));
    const warn = t > Q.apa;
    return (
      <Stage cam={c}>
        <JalanHutan t={t} speed={0} fog={0.5} />
        <LampuJalan uid="lj" x={560} y={1640} h={1150} />
        {dialog && (
          <g transform="translate(360 1650) scale(0.96)">
            <Tokoh t={t} look={CAST.wiryo} uid="wiryo" mood={warn ? 'curiga' : 'tenang'} armL={[6, 4]} armR={[10 + 70 * point, 6 + 14 * point]} gaze={[0.9, 0]} seed={6} rim={0.4} />
          </g>
        )}
        <g transform={`translate(${dialog ? 880 : 800} 1640)`}>
          <Tokoh t={t} look={CAST.dimas} uid="dimas-s" mood={dialog && warn ? 'curiga' : 'tenang'} helm={false} gaze={dialog ? [-0.9, 0] : [0.6, 0.7]} rim={0.5} />
          <g transform="translate(330 -62) scale(1.5)" opacity={dialog ? 1 : show}>
            <path d="M -70 -60 L 70 -60 L 70 60 L -70 60 Z" fill="#B58A54" /><path d="M 0 -60 L 70 -60 L 70 60 L 0 60 Z" fill="#000" opacity={0.2} />
            <rect x={-70} y={-10} width={140} height={16} fill="#8A6A3E" /><rect x={-40} y={18} width={52} height={26} fill={SU.white} />
          </g>
        </g>
      </Stage>
    );
  }
  // 5 · he just smiles and opens the throttle
  if (t < CUT.jalan) {
    return <Samping t={t} from={CUT.gas} to={CUT.jalan} pose={[{x: 1060, y: 1230, s: 1.0, r: 0}, {x: 1100, y: 1200, s: 0.7, r: 0}]} speed={lerp(0.2, 1.6, eio(t, Q.gas - 0.1, Q.gas + 0.9))} />;
  }
  // 6 · the road through the pines: only his own lamp
  if (t < CUT.belakang) {
    return <Depan t={t} from={CUT.jalan} to={CUT.belakang} pose={[{x: 800, y: 1150, s: 0.66, r: 0}, {x: 800, y: 1200, s: 0.5, r: 0}]} push={0.12} />;
  }
  // 7 · until one more lamp switches on behind him
  if (t < CUT.ikut) {
    const on = eout(t, Q.menyala, Q.menyala + 0.5);
    return <Depan t={t} from={CUT.belakang} to={CUT.ikut} pose={[{x: 820, y: 1220, s: 1.05, r: 0}, {x: 800, y: 1240, s: 0.7, r: 0}]} mood={t > Q.menyala + 0.4 ? 'kaget' : 'tenang'} behind={on} push={0.09} />;
  }
  // 8 · he slows, it slows. He speeds up, it speeds up.
  if (t < CUT.aneh) {
    const sp = lerp(1, 0.35, eio(t, Q.pelan, Q.ikutPelan)) + 1.5 * eio(t, Q.ngebut, Q.ikutNgebut);
    return <Samping t={t} from={CUT.ikut} to={CUT.aneh} pose={[{x: 1680, y: 1260, s: 0.74, r: 0}, {x: 1700, y: 1220, s: 0.6, r: 0}]} speed={sp} other={1} gap={1000} push={0.03} />;
  }
  // 9 · but strangely … there is no engine sound
  if (t < CUT.tikungan) {
    return <Samping t={t} from={CUT.aneh} to={CUT.tikungan} pose={[{x: 2150, y: 1250, s: 1.1, r: 0}, {x: 2100, y: 1220, s: 0.8, r: 0}]} speed={1.2} other={1} gap={1000} push={0.1} />;
  }
  // 10 · at the bend it comes closer — as close as his rear tyre
  if (t < CUT.tahan) {
    const near = 0.45 * eio(t, Q.dekat - 0.2, Q.dekat + 0.8) + 0.55 * eio(t, Q.sedekat, Q.ban + 0.6);
    return <Depan t={t} from={CUT.tikungan} to={CUT.tahan} pose={[{x: 830, y: 1240, s: 1.0, r: 0}, {x: 800, y: 1240, s: 0.7, r: 0}]} mood="takut" behind={1} near={near} push={0.1} />;
  }
  // 11 · he cannot stand it: he glances at the mirror
  if (t < CUT.kaca) {
    const g = eio(t, Q.melirik, Q.melirik + 0.35);
    return <Depan t={t} from={CUT.tahan} to={CUT.kaca} pose={[{x: 830, y: 1090, s: 1.9, r: 0}, {x: 830, y: 1100, s: 1.3, r: 0}]} mood="takut" behind={1} near={1} push={0.08} gaze={[g, -0.6 * g]} />;
  }
  // 12 · the mirror: the lamp is out
  if (t < CUT.jok) {
    const c = cam(fr, pp(fr, [{x: 0, y: 40, s: 1.25, r: 0}, {x: 0, y: 20, s: 1.0, r: 0}]), t, {from: CUT.kaca, to: CUT.jok, push: 0.16, seed: 12, shake: 1.5});
    return (
      <Stage cam={c} bg={SU.void}>
        <rect x={-2000} y={-2000} width={4000} height={4000} fill={SU.n0} />
        <Spion t={t} uid="sp2" light={1 - eout(t, Q.padam - 0.2, Q.padam + 0.15)} shape={0} />
      </Stage>
    );
  }
  // 13 · and on his back seat … someone is sitting
  const seat = eout(t, Q.duduk + 0.05, Q.duduk + 0.3);
  return <Depan t={t} from={CUT.jok} to={CUT.end} pose={[{x: 850, y: 1120, s: 1.3, r: 0}, {x: 830, y: 1140, s: 0.9, r: 0}]} mood="takut" seat={seat} push={0.12} gaze={[0.3, -0.2]} />;
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const ready = useSuarFonts();
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SU.void}}>
      <SuarFonts />
      {ready && <>
        {t < CUT.end + 0.3 && <Shot t={t} />}
        <Vinyet />
        <RedWash t={t} hits={[Q.spion + 0.05, Q.duduk + 0.1]} hold={0.9} />
        {t < CUT.end && <Header t={t} title="Lampu di Belakang" part={1} />}
        {t < CUT.end && <Caption t={t} pages={PAGES} hot={['alas', 'wangi', 'dimas', 'lampu', 'lampunya']} seram={['jangan', 'spion', 'belakangnya', 'mesin', 'padam', 'duduk']}
          speakers={[{from: Q.wiryo - 0.1, to: Q.dialogEnd + 0.2, label: 'PAK WIRYO'}]} />}
        <Tamat t={t} inAt={CUT.end} series="Lampu di Belakang" next="Penumpang" />
      </>}
      <SfxTrack />
      {sound.musicFile && <Audio src={staticFile(sound.musicFile)} volume={sound.musicVolume ?? 0.24} />}
      {project.voiceoverFile && <Audio src={staticFile(project.voiceoverFile)} />}
    </AbsoluteFill>
  );
};
