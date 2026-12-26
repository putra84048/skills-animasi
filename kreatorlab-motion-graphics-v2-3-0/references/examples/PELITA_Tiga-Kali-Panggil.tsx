// REFERENCE EPISODE (Kreatorlab Motion Graphics v2.1, look PELITA) — read for structure only: shots on the global clock,
// beats pinned to words with at()/endOf(), Room/KampungNight/Section sets, the cast drawn through cast(c) so it throws
// wall shadows, dialogue spans for the captions, SFX cue list in src/audio-plan.json. Do NOT reuse this story, its text
// or its titles in a buyer video. This file is the starter's src/Main.tsx of the reference project as rendered (it
// compiles in the starter as-is: imports are relative to src/). Test VO: macOS 'say -v Damayanti -r 165' (163 words,
// 98.6 s), aligned with npm run align. Bed: npm run style-score -- pelita; SFX: npm run style-sfx -- pelita.
// Audio plan used (src/audio-plan.json): sections suspense → reflective → tense (padam) → suspense (the rule) →
// reflective → SILENCE (the wind stops, crickets stop; intentionalSilences) → tense (kolong, slats) → dramatic (cat)
// → tense (door) → suspense (outside) → tense → suspense (whisper) → dramatic (the wall) → dramatic 0.85 (reveal) →
// silence (the pelita dies) → suspense (end card); styleHits hit at "tidak ada"; 48 sfxCues (≈29/min).
// PELITA reference episode — "Tiga Kali Panggil" (Bagian 1 dari 3), ±99 s, portrait (landscape via fr.pick / sets).
// Original story written for the HOROR formula (shared/naskah/formula.md §13): a pantangan in the first sentence, a
// PELITA reference episode — "Tiga Kali Panggil" (Bagian 1 dari 3), ±99 s, portrait (landscape via fr.pick / sets).
// Original story written for the HOROR formula (shared/naskah/formula.md §13): a pantangan in the first sentence, a
// girl visiting her grandmother's stilt house, the grandmother's rule (dialogue), the light dying, three signs that come
// closer (a voice from under the house, a shadow under the floor, the cat), the voice calling three times, the turn,
// and ONE visual reveal told by the look's signature: Rani's huge lamp shadow on the wall… and none for Nenek.
// Built from the PELITA kit only (styles/pelita/kit, props, sets); timed with at()/endOf() on src/words.json.
// Names and places are fictional. No gore.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {useFrame} from './styles/shared';
import {ae, lerp} from './styles/motion';
import {
  Caption, camKeys, Dark, Dialog, EndCard, inkAt, Layer, Motes, Pelita, PelitaFonts, pelitaPages, PLT, proj, Scenes, SeriesHeader, Shot, usePelitaFonts,
} from './styles/pelita/kit';
import {CAST_PELITA, Cat, Door, HandPinch, Look, mixPose, Person, Pose, POSE, Sleeper, Sosok, Teplok, walk, Window} from './styles/pelita/props';
import {CloseUp, groundY, KampungNight, Kolong, Room, Section} from './styles/pelita/sets';

// ---------- CAST (swap a character here — the only line to change) ----------
const CAST: Record<'rani' | 'nenek' | 'nenekLuar', Look> = {
  rani: {kind: 'teen', hair: 'tied', wear: 'pants', bag: true},
  nenek: CAST_PELITA.nenek,
  nenekLuar: CAST_PELITA.nenek,
};
const RANI_HOME: Look = {...CAST.rani, bag: false};

// ---------- the clock (all beats pinned to spoken words) ----------
const Q = {
  jangan0: at('jangan langsung'), rani0: at('rani baru'), rumah0: at('rumah panggung'), sungai: at('sungai'), malam1: at('malam pertama'), padam: at('padam'),
  nenek1: at('nenek menyalakan'), pelita0: at('pelita', 0), berpesan: at('berpesan'), orang: at('orang sini'), tiga0: at('tiga kali', 0), sekali: at('sekali'),
  bukan: at('bukan orang'), tersenyum: at('tersenyum'), berbaring0: at('berbaring', 0), lewat0: at('lewat tengah'), berhenti: at('berhenti'), tegak: at('tegak'),
  dari0: at('dari bawah'), memanggil1: at('memanggil', 2), suara0: at('rani', 2), satu: at('satu kali'), sunyi: at('sunyi'), celah: at('dari celah'),
  bayangan0: at('bayangan', 0), pelan: at('pelan sekali'), kucing: at('kucing'), berdiri: at('berdiri'), matanya0: at('matanya', 0), pintu0: at('pintu', 0),
  suaraItu: at('suara itu'), depan: at('depan pintu'), kaliIni: at('kali ini'), suaraNenek: at('suara nenek'), r1: at('rani', 3), r2: at('rani', 4), r3: at('rani', 5),
  bukakan: at('bukakan'), wak: at('nenek dari'), tiga1: at('tiga kali', 1), persis: at('persis'), menoleh: at('menoleh'), masih: at('masih berbaring'),
  terpejam: at('terpejam'), lalu2: at('lalu nenek'), berbisik: at('berbisik'), dibuka: at('jangan dibuka'), menatap1: at('menatap dinding'), cahaya: at('cahaya pelita'),
  besar: at('besar sekali'), tapi: at('tapi di'), tidak2: at('tidak ada'), nenekEnd: at('bayangan nenek'),
};
const VO_END = endOf('bayangan nenek'); // ≈ 95.8
const S = {
  open: 0, walk: Q.rani0 - 0.35, padam: Q.malam1 - 0.4, light: Q.nenek1 - 0.35, pesan: Q.orang - 0.45, rebah: Q.tersenyum - 0.4, tegak: Q.lewat0 - 0.45,
  kolong: Q.dari0 - 0.4, mata: Q.satu - 0.35, slats: Q.celah - 0.4, cat: Q.kucing - 0.4, door: Q.suaraItu - 0.4, outside: Q.wak - 0.25, bangun: Q.tiga1 - 0.35,
  toleh: Q.menoleh - 0.25, bisik: Q.lalu2 - 0.3, dinding: Q.menatap1 - 0.35, reveal: Q.tapi - 0.3, out: VO_END + 0.9, end: VO_END + 1.35,
};
export const EPISODE_SECONDS = S.end + 2.25; // ≈ 99.4

const DIALOGS: Dialog[] = [
  {from: Q.orang, to: endOf('bukan orang') + 0.2, who: 'Nek Inah'},
  {from: Q.suara0, to: endOf('rani', 2) + 0.2, who: 'Suara'},
  {from: Q.r1, to: endOf('darsih') + 0.2, who: 'Suara Nenek'},
  {from: Q.dibuka, to: endOf('jangan dibuka') + 0.2, who: 'Nek Inah'},
];
const PAGES = pelitaPages(words, DIALOGS, 7, 40);

// ---------- shared staging ----------
const useG = () => {
  const fr = useFrame();
  return {fr, g: groundY(fr.wide), fy: groundY(fr.wide) + 10};
};
const ROOM = (wide: boolean) => ({
  lampX: wide ? 60 : 40, // the pelita on the floor between the sleepers
  nenekX: wide ? -330 : -230, // nenek lies on the LEFT, head toward the centre (flip)
  raniX: wide ? 330 : 250, // rani on the RIGHT, head toward the centre
});

// =====================================================================================================================
// SHOTS
// =====================================================================================================================
// 1. the kampung by the river; a still figure under the house (foreshadow, barely visible)
const Opening: React.FC<{t: number}> = ({t}) => {
  const {fr, g} = useG();
  const cam = camKeys([[S.open - 0.2, fr.pick(-40, -60), fr.pick(-40, -20), 1.0], [S.walk + 0.4, fr.pick(30, 40), fr.pick(-10, 0), 1.12]])(t);
  const fig = ae.ease(t, Q.jangan0 - 0.6, Q.jangan0 + 0.6);
  return (
    <KampungNight t={t} cam={cam} lightsOut={0} houseLit={1} seed={1}
      back={
        <Layer cam={cam} p={1}>
          <Sosok x={fr.pick(40, 230)} y={g + 2} s={0.3} t={t} q={fig * 0.95} />
        </Layer>
      } />
  );
};

// 2. Rani walks the river bank toward the house (side view, the camera tracks with her)
const Arrive: React.FC<{t: number}> = ({t}) => {
  const {fr, g} = useG();
  const k = (t - S.walk) / (S.padam - S.walk);
  const rx = lerp(fr.pick(-620, -900), fr.pick(-120, -40), k);
  const s = fr.pick(1.5, 1.35);
  const cy = g - fr.pick(290, 205) / s;
  const cam = {x: rx + fr.pick(90, 260) + Math.sin(t * 0.7) * 4, y: cy + Math.sin(t * 0.5) * 3, s};
  return (
    <KampungNight t={t} cam={cam} seed={2} houseX={fr.pick(230, 420)}>
      <Person look={CAST.rani} pose={walk(t, {hz: 0.85, stride: 0.85})} x={rx} y={g + 4} s={fr.pick(0.75, 0.72)} t={t} />
    </KampungNight>
  );
};

// 3. lampu padam: the far kampung lights go out one by one, the house goes dark, the sky dims
const Padam: React.FC<{t: number}> = ({t}) => {
  const {fr} = useG();
  const out = ae.ease(t, Q.padam - 0.05, Q.padam + 0.9);
  const cam = camKeys([[S.padam, fr.pick(80, 120), fr.pick(-90, -60), 0.9], [S.light, fr.pick(60, 100), fr.pick(-110, -70), 0.94]])(t);
  return (
    <>
      <KampungNight t={t} cam={cam} seed={3} lightsOut={out} houseLit={1 - ae.ease(t, Q.padam + 0.25, Q.padam + 0.4)} power={1 - 0.62 * ae.ease(t, Q.padam + 0.2, Q.padam + 1.4)} mist={1 - 0.5 * out} />
      <Dark q={0.25 * ae.ease(t, Q.padam + 0.2, Q.padam + 1.4)} />
    </>
  );
};

// 4. in the dark: a match flares, the pelita's wick catches, the screen warms from black to amber
const Nyala: React.FC<{t: number}> = ({t}) => {
  const {fr} = useG();
  const strike = ae.ease(t, Q.nenek1 + 0.15, Q.nenek1 + 0.35);
  const catchQ = ae.ease(t, Q.pelita0 - 0.15, Q.pelita0 + 0.9);
  const lx = fr.W / 2 + fr.pick(30, 60), ly = fr.pick(1080, 700);
  const cam = 1 + 0.05 * ae.ease(t, S.light, S.pesan);
  const handIn = ae.out(t, S.light - 0.7, Q.nenek1 + 0.3) * (1 - ae.in(t, Q.pelita0 + 0.9, Q.pelita0 + 1.6));
  const power = 0.1 + 0.3 * strike * (1 - catchQ) + 0.9 * catchQ;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`}}>
      <CloseUp t={t} light={[lx, ly - 160]} power={power} r={fr.pick(1000, 950)} bloom={0.4}>
        <Pelita x={lx} y={ly + 40} s={3} t={t} out={1 - catchQ} halo={catchQ} smoke={false} />
        <g transform={`translate(${lerp(-500, 0, handIn)} ${lerp(260, 0, handIn)})`}>
          <HandPinch x={lx - 40} y={ly - 225} s={1.3} t={t} match={strike} from={[-420, 160]} rot={-10} />
        </g>
      </CloseUp>
    </div>
  );
};

// 5. Nek Inah's rule — two seated figures, the pelita between them, their shadows huge on the wall
const Pesan: React.FC<{t: number}> = ({t}) => {
  const {fr, fy} = useG();
  const R = ROOM(fr.wide);
  const flame: [number, number] = [R.lampX, fy - 78 * 1.25];
  const cam = camKeys([[S.pesan, fr.pick(0, 0), fr.pick(10, 20), 1.0], [Q.sekali, fr.pick(-60, -80), fr.pick(-30, -10), 1.1], [S.rebah, fr.pick(-140, -160), fr.pick(-60, -30), 1.22]])(t);
  const lean = Q.bukan < t ? 6 * Math.sin((t - Q.bukan) * 9) * Math.exp(-(t - Q.bukan) * 2) : 0;
  const nenekPose: Pose = {...POSE.simpuh, head: POSE.simpuh.head + (t > Q.orang ? 4 : 0), el: [40, t > Q.tiga0 && t < Q.tiga0 + 1.2 ? 100 : 54]};
  const cast = (c: string) => (
    <g>
      <Person look={CAST.nenek} pose={nenekPose} x={R.nenekX + fr.pick(70, 60)} y={fy} s={fr.pick(1.12, 1.15)} t={t} c={c} />
      <Person look={RANI_HOME} pose={POSE.sila} x={R.raniX - fr.pick(20, 40)} y={fy} s={fr.pick(1.08, 1.12)} flip t={t} c={c} />
    </g>
  );
  return (
    <Room t={t} cam={cam} lamp={flame} k={2.35} kx={1.6} cast={cast} uid="pesan" window="moon">
      <Pelita x={R.lampX} y={fy} s={1.25} t={t} lean={lean} />
    </Room>
  );
};

// 6. Rani smiles and lies down on the tikar beside Nenek; the kelambu hangs over them
const Rebah: React.FC<{t: number}> = ({t}) => {
  const {fr, fy} = useG();
  const R = ROOM(fr.wide);
  const flame: [number, number] = [R.lampX, fy - 78 * 1.25];
  const down = ae.ease(t, Q.berbaring0 - 0.1, Q.berbaring0 + 1.3);
  const cam = camKeys([[S.rebah, fr.pick(20, 20), fr.pick(90, 50), 1.12], [S.tegak + 0.4, fr.pick(40, 40), fr.pick(110, 60), 1.2]])(t);
  const raniPose = mixPose(POSE.sitLegs, POSE.lie, down);
  const cast = (c: string) => (
    <g>
      <Sleeper look={CAST.nenek} x={R.nenekX} y={fy} s={fr.pick(1.0, 1.05)} flip t={t} c={c} />
      <Person look={RANI_HOME} pose={raniPose} x={R.raniX + fr.pick(-40, -20)} y={fy - 10} s={fr.pick(1.0, 1.05)} t={t} c={c} breathe={0.5} />
    </g>
  );
  return (
    <Room t={t} cam={cam} lamp={flame} k={2.2} kx={1.5} cast={cast} uid="rebah" window="moon">
      <Pelita x={R.lampX} y={fy + 30} s={1.15} t={t} />
    </Room>
  );
};

// 7. past midnight the wind stops: the flame stands perfectly still (flicker dies, motes freeze)
const Tegak: React.FC<{t: number}> = ({t}) => {
  const {fr} = useG();
  const still = ae.ease(t, Q.berhenti - 0.1, Q.berhenti + 0.7);
  const lx = fr.W / 2, ly = fr.pick(1180, 740);
  const push = lerp(1.0, 1.16, ae.ease(t, S.tegak, S.kolong));
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `50% ${fr.pick(46, 50)}%`}}>
      <CloseUp t={t} light={[lx, ly - 330]} power={1} flicker={1 - still} r={fr.pick(1050, 980)} bloom={0.45}>
        <Pelita x={lx} y={ly} s={4.2} t={t} still={still} halo={1.2} />
        <Motes t={t} box={[lx - 420, ly - 900, lx + 420, ly - 80]} light={[lx, ly - 330]} reach={520} n={30} still={still} />
      </CloseUp>
    </div>
  );
};

// 8. from under the house a voice calls — the slats glow with the lamp inside; something stands between the posts
const KolongCall: React.FC<{t: number}> = ({t}) => {
  const {fr, g} = useG();
  const cam = camKeys([[S.kolong, fr.pick(-60, -80), fr.pick(-60, -40), 1.0], [S.mata, fr.pick(-20, -20), fr.pick(-80, -50), 1.12]])(t);
  const fig = ae.ease(t, Q.memanggil1 - 0.6, Q.suara0 + 0.3);
  return (
    <Kolong t={t} cam={cam} slat={0.9 - 0.25 * ae.ease(t, Q.suara0, Q.suara0 + 0.4)}>
      <Sosok x={fr.pick(150, 330)} y={g - 6} s={fr.pick(0.78, 0.66)} t={t} q={fig} lean={12} />
    </Kolong>
  );
};

// 9. Rani's eyes open (profile close-up on the pillow, one warm glint)
const Mata: React.FC<{t: number}> = ({t}) => {
  const {fr} = useG();
  const open = ae.ease(t, Q.satu + 0.05, Q.satu + 0.35);
  const hx = fr.pick(720, 1250), hy = fr.pick(1220, 760);
  const push = lerp(1.0, 1.08, ae.ease(t, S.mata, S.slats));
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`}}>
      <CloseUp t={t} light={[hx + fr.pick(260, 320), hy - 260]} power={0.85} r={fr.pick(800, 760)} bloom={0.25}>
        <Sleeper look={RANI_HOME} x={hx + fr.pick(330, 380)} y={hy} s={fr.pick(3.3, 3.0)} t={t} eye={open} breath={0.4} />
      </CloseUp>
    </div>
  );
};

// 10. cut-away of the house: Rani lies still above the floor; below, in the kolong, a bent shape passes slowly through
//     the thin rays of lamp light that leak down between the planks
const Slats: React.FC<{t: number}> = ({t}) => {
  const {fr, g} = useG();
  const pass = lerp(fr.pick(-720, -1100), fr.pick(700, 1100), ae.ease(t, Q.bayangan0 - 0.9, Q.kucing + 0.2));
  const cam = camKeys([[S.slats, fr.pick(-20, 0), fr.pick(215, 100), fr.pick(1.5, 1.22)], [S.cat, fr.pick(20, 40), fr.pick(205, 95), fr.pick(1.6, 1.3)]])(t);
  const lamp: [number, number] = [fr.pick(260, 420), -78];
  return (
    <Section t={t} cam={cam} lamp={lamp} power={0.88}
      under={<Person look={{kind: 'woman', h: 470, hair: 'hang', wear: 'dress', build: 0.85, reach: 1.25}} pose={walk(t, {hz: 0.45, stride: 0.55, sneak: 1.2})} x={pass} y={g + 2} s={fr.pick(0.62, 0.55)} t={t} />}>
      <Window x={fr.pick(-300, -520)} y={fr.pick(-290, -330)} w={140} h={160} outside="moon" t={t} c={inkAt(0.1)} />
      <Sleeper look={RANI_HOME} x={fr.pick(-120, -180)} y={0} s={fr.pick(0.95, 0.9)} t={t} breath={0.2} eye={1} />
      <Pelita x={lamp[0]} y={0} s={1.0} t={t} />
    </Section>
  );
};

// 11. the cat wakes — hackles up — and stares at the door; its arched shadow swells on the wall
const Kucing: React.FC<{t: number}> = ({t}) => {
  const {fr, fy} = useG();
  const arch = ae.ease(t, Q.berdiri - 0.2, Q.berdiri + 0.15);
  const look = ae.ease(t, Q.matanya0, Q.pintu0);
  const lamp: [number, number] = [fr.pick(-330, -520), fy - 95];
  const catX = fr.pick(60, 120);
  const cam = camKeys([[S.cat, fr.pick(80, 120), fr.pick(-60, -40), 1.05], [S.door, fr.pick(140, 200), fr.pick(-80, -50), 1.14]])(t);
  const cast = (c: string) => (arch < 0.5
    ? <Cat x={catX} y={fy} s={2.1} t={t} pose="sit" eyes={ae.ease(t, Q.kucing + 0.2, Q.kucing + 0.6)} c={c} look={-8 * look} />
    : <Cat x={catX + 10} y={fy} s={2.1} t={t} pose="arch" eyes={1} c={c} />);
  return (
    <Room t={t} cam={cam} lamp={lamp} power={0.85} k={2.1} kx={1.6} cast={cast} uid="cat" dress={false} motes={false}>
      <Door x={fr.pick(300, 470)} y={fy} w={fr.pick(240, 250)} h={fr.pick(560, 540)} t={t} />
      <Pelita x={lamp[0]} y={fy} s={1.2} t={t} />
    </Room>
  );
};

// 12–13. the voice at the door: a warm seam of light, feet breaking it, three calls, a knock; the cat watches
const Pintu: React.FC<{t: number}> = ({t}) => {
  const {fr, fy} = useG();
  const calls = [Q.r1, Q.r2, Q.r3];
  const pulse = calls.reduce((m, c) => m + (t > c ? Math.exp(-(t - c) * 3.2) : 0), 0);
  const seam = ae.ease(t, Q.suaraItu + 0.3, Q.depan) * (0.9 + 0.4 * pulse);
  const knocks = [Q.bukakan + 0.05, Q.bukakan + 0.32, at('pintu', 2) + 0.2];
  const cam = camKeys([[S.door, fr.pick(60, 80), fr.pick(-20, -10), 1.02], [Q.r1, fr.pick(60, 80), fr.pick(-60, -40), 1.16], [S.outside, fr.pick(60, 80), fr.pick(-80, -60), 1.26]])(t);
  const dw = fr.pick(300, 300), dh = fr.pick(680, 600), dx = fr.pick(-120, -40);
  return (
    <Room t={t} cam={cam} lamp={[fr.pick(-700, -1000), fy - 120]} power={0.5} k={1.5} dress={false} motes={false} uid="pintu" r={fr.pick(1400, 1500)}
      back={<rect x={dx + dw - 80} y={fy - dh - 60} width={220} height={dh + 60} fill="url(#plt-seam-v)" opacity={0.3 * seam} />}
      fg={<Cat x={fr.pick(-330, -620)} y={fy + 40} s={fr.pick(2.4, 2.2)} t={t} pose="arch" eyes={0.8} c={PLT.ink} />}>
      <Door x={dx} y={fy} w={dw} h={dh} t={t} seam={seam} feet={ae.ease(t, Q.depan - 0.1, Q.depan + 0.5)} feetX={Math.sin(t * 0.9) * 5} knocks={knocks} />
    </Room>
  );
};

// 13b. outside: an elder stands on the veranda with a lamp, knocking (we never see her face)
const Luar: React.FC<{t: number}> = ({t}) => {
  const {fr, g} = useG();
  const hx = fr.pick(70, 260), s = fr.pick(0.86, 0.82);
  const verandaX = hx + (520 / 2 + 30) * s, floorY = g + 2 - 150 * s;
  const cam = camKeys([[S.outside, verandaX - fr.pick(40, 120), floorY - fr.pick(40, 60), 1.75], [S.bangun, verandaX - fr.pick(30, 110), floorY - fr.pick(60, 70), 1.85]])(t);
  const lamp: [number, number] = [verandaX + 6, floorY - 205 * s];
  const Lp = proj(cam, 1, fr.W, fr.H, lamp);
  return (
    <KampungNight t={t} cam={cam} seed={4} houseLit={0} house houseX={hx} power={0.55} mist={0.6} lightsOut={1}
      fg={<g />}>
      <Person look={CAST.nenekLuar} pose={{...POSE.standStill, sh: [6, 40], el: [8, 66], hands: ['open', 'fist']}} x={verandaX + 18} y={floorY - 4} s={s * 0.92} flip t={t} />
      <Teplok x={lamp[0] - 10} y={lamp[1] + 52} s={s * 0.95} t={t} />
      <g opacity={0}><circle cx={Lp[0]} cy={Lp[1]} r={1} /></g>
    </KampungNight>
  );
};

// 14. "Tiga kali." Rani sits up; her shadow rises huge on the wall
const Bangun: React.FC<{t: number}> = ({t}) => {
  const {fr, fy} = useG();
  const R = ROOM(fr.wide);
  const flame: [number, number] = [R.lampX, fy - 78 * 1.2 + 30];
  const up = ae.ease(t, Q.tiga1 - 0.1, Q.tiga1 + 1.1);
  const cam = camKeys([[S.bangun, fr.pick(160, 200), fr.pick(-40, -20), 1.08], [S.toleh, fr.pick(200, 240), fr.pick(-90, -60), 1.16]])(t);
  const pose = mixPose(POSE.lie, {...POSE.sitLegs, head: -6}, up);
  const cast = (c: string) => <Person look={RANI_HOME} pose={pose} x={R.raniX - fr.pick(40, 20)} y={fy - 10} s={fr.pick(1.05, 1.05)} t={t} c={c} breathe={0.6} />;
  return (
    <Room t={t} cam={cam} lamp={flame} k={2.4} kx={1.6} cast={cast} uid="bangun" window="moon">
      <Sleeper look={CAST.nenek} x={R.nenekX} y={fy} s={fr.pick(1.0, 1.05)} flip t={t} c={PLT.ink} breath={0.3} />
      <Pelita x={R.lampX} y={fy + 30} s={1.15} t={t} />
    </Room>
  );
};

// 15. Rani turns to Nenek: two heads close, Nenek's eyes closed; push in
const Toleh: React.FC<{t: number}> = ({t}) => {
  const {fr} = useG();
  const hx = fr.pick(540, 960), hy = fr.pick(1260, 800);
  const push = lerp(1.0, 1.14, ae.ease(t, S.toleh + 0.6, S.bisik));
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `${fr.pick(40, 42)}% ${fr.pick(62, 70)}%`}}>
      <CloseUp t={t} light={[hx + fr.pick(150, 220), hy - 420]} power={0.9} r={fr.pick(900, 820)} bloom={0.22}>
        <Sleeper look={CAST.nenek} x={hx - fr.pick(250, 300)} y={hy} s={fr.pick(2.4, 2.1)} flip t={t} breath={0.15} />
        <Person look={RANI_HOME} pose={{...POSE.simpuh, lean: 24, head: 22, sh: [30, 40], el: [30, 40]}} x={hx + fr.pick(420, 520)} y={hy + fr.pick(40, 30)} s={fr.pick(1.9, 1.7)} flip t={t} breathe={0.8} />
      </CloseUp>
    </div>
  );
};

// 16. Nenek whispers without opening her eyes — extreme close-up; the flame leans toward her, the room dims
const Bisik: React.FC<{t: number}> = ({t}) => {
  const {fr} = useG();
  const hx = fr.pick(540, 960), hy = fr.pick(1230, 780);
  const dim = ae.ease(t, Q.dibuka - 0.1, Q.dibuka + 0.6);
  const push = lerp(1.0, 1.1, ae.ease(t, S.bisik, S.dinding));
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`}}>
      <CloseUp t={t} light={[hx - fr.pick(40, 60), hy - 380]} power={0.9 - 0.3 * dim} r={fr.pick(850, 780)} bloom={0.2}>
        <Sleeper look={CAST.nenek} x={hx + fr.pick(500, 560)} y={hy + 60} s={fr.pick(4.2, 3.4)} t={t} breath={0} mattress />
      </CloseUp>
    </div>
  );
};

// 17–18. the wall: Rani's shadow towers… Nenek sits up beside her — and casts NO shadow. The flame dies.
const Dinding: React.FC<{t: number}> = ({t}) => {
  const {fr, fy} = useG();
  const out = ae.ease(t, S.out - 0.35, S.out + 0.25);
  const raniX = fr.pick(150, 230), nenekX = fr.pick(-200, -280);
  const flame: [number, number] = [fr.pick(40, 60), fy - 78 * 1.15 + 30];
  const rise = ae.ease(t, Q.cahaya - 0.2, Q.besar + 0.6);
  const nenekPose = mixPose(POSE.lie, {...POSE.simpuh, lean: 8, head: 14, el: [60, 70]}, rise);
  const raniPose: Pose = {...POSE.sila, head: -20, lean: -4};
  const cam = camKeys([
    [S.dinding, fr.pick(150, 220), fr.pick(130, 90), 1.35],
    [Q.besar, fr.pick(110, 160), fr.pick(-60, -60), 1.02],
    [S.reveal + 0.3, fr.pick(0, 0), fr.pick(-40, -50), 1.0],
    [Q.tidak2 + 0.4, fr.pick(-150, -220), fr.pick(-110, -90), 1.16],
    [S.out + 0.6, fr.pick(-190, -260), fr.pick(-140, -110), 1.24],
  ])(t);
  const cast = (c: string) => <Person look={RANI_HOME} pose={raniPose} x={raniX} y={fy} s={fr.pick(1.1, 1.1)} flip t={t} c={c} breathe={1} />;
  return (
    <>
      <Room t={t} cam={cam} lamp={flame} k={3.3} kx={1.3} cast={cast} uid="dinding" dress={false} power={1 - out * 0.97} still={out} shadowOpacity={0.88}>
        <Person look={CAST.nenek} pose={nenekPose} x={nenekX} y={fy} s={fr.pick(1.1, 1.12)} flip t={t} breathe={0} />
        <Pelita x={flame[0]} y={fy + 30} s={1.15} t={t} out={out} />
      </Room>
      <Dark q={0.9 * ae.ease(t, S.out, S.end)} />
    </>
  );
};

// =====================================================================================================================
const SHOTS: Shot[] = [
  {from: S.open, to: S.walk, in: 'black', dur: 0.45, render: (t) => <Opening t={t} />},
  {from: S.walk, to: S.padam, in: 'dissolve', dur: 0.8, render: (t) => <Arrive t={t} />},
  {from: S.padam, to: S.light, in: 'dissolve', dur: 0.7, render: (t) => <Padam t={t} />},
  {from: S.light, to: S.pesan, in: 'cut', render: (t) => <Nyala t={t} />},
  {from: S.pesan, to: S.rebah, in: 'dissolve', dur: 0.6, render: (t) => <Pesan t={t} />},
  {from: S.rebah, to: S.tegak, in: 'dissolve', dur: 0.7, render: (t) => <Rebah t={t} />},
  {from: S.tegak, to: S.kolong, in: 'black', dur: 0.6, render: (t) => <Tegak t={t} />},
  {from: S.kolong, to: S.mata, in: 'cut', render: (t) => <KolongCall t={t} />},
  {from: S.mata, to: S.slats, in: 'cut', render: (t) => <Mata t={t} />},
  {from: S.slats, to: S.cat, in: 'dissolve', dur: 0.5, render: (t) => <Slats t={t} />},
  {from: S.cat, to: S.door, in: 'cut', render: (t) => <Kucing t={t} />},
  {from: S.door, to: S.outside, in: 'cut', render: (t) => <Pintu t={t} />},
  {from: S.outside, to: S.bangun, in: 'cut', render: (t) => <Luar t={t} />},
  {from: S.bangun, to: S.toleh, in: 'cut', render: (t) => <Bangun t={t} />},
  {from: S.toleh, to: S.bisik, in: 'cut', render: (t) => <Toleh t={t} />},
  {from: S.bisik, to: S.dinding, in: 'cut', render: (t) => <Bisik t={t} />},
  {from: S.dinding, to: EPISODE_SECONDS + 1, in: 'dissolve', dur: 0.5, render: (t) => <Dinding t={t} />},
];

const sound = project as {musicFile?: string | null; musicVolume?: number; musicAutomation?: Array<{frame: number; volume: number}>};
const musicGain = (frame: number): number => {
  const base = sound.musicVolume ?? 0.24;
  const pts = sound.musicAutomation ?? [];
  if (pts.length === 0) return base;
  if (frame <= pts[0].frame) return pts[0].volume;
  if (frame >= pts[pts.length - 1].frame) return pts[pts.length - 1].volume;
  let lo = 1, hi = pts.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (pts[mid].frame >= frame) hi = mid; else lo = mid + 1; }
  const a = pts[lo - 1], b = pts[lo];
  return a.volume + (b.volume - a.volume) * Math.max(0, Math.min(1, (frame - a.frame) / Math.max(1, b.frame - a.frame)));
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const ready = usePelitaFonts();
  return (
    <AbsoluteFill style={{background: '#040100', overflow: 'hidden'}}>
      <PelitaFonts />
      {ready && (
        <>
          <Scenes t={t} shots={SHOTS} />
          <SeriesHeader t={t} title="Tiga Kali Panggil" part={1} of={3} inAt={0.3} outAt={S.end - 0.8} opacity={0.72} />
          <Caption t={t} pages={PAGES} />
          <EndCard t={t} inAt={S.end} next="Bagian 2: Yang Tidur di Sebelah" series="Tiga Kali Panggil · Bagian 1 dari 3" disclaimer="Cerita fiksi · nama dan tempat hanya rekaan" />
        </>
      )}
      <SfxTrack />
      {sound.musicFile && <Audio src={staticFile(sound.musicFile)} volume={musicGain} />}
      {project.voiceoverFile && <Audio src={staticFile(project.voiceoverFile)} />}
    </AbsoluteFill>
  );
};
