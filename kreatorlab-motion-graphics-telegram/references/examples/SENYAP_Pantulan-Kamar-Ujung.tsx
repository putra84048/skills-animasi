// REFERENCE EPISODE (Kreatorlab Motion Graphics v2.1) — SENYAP, "Pantulan Kamar Ujung" (Bagian 1 dari 3), ~99 s portrait.
// Read for STRUCTURE only (shot list, camera keys in pauses, beats pinned to words, the signature moves, SFX plan); never
// reuse its story, names or text in a buyer video. Unlike the v1.19 examples this file compiles in the starter as it is:
// it is a complete src/Main.tsx (imports relative to src/), timed with at()/endOf() from src/words.json, VO + music
// (project.json musicFile + auto-duck) + <SfxTrack /> from src/audio-plan.json. Landscape: every set and overlay reads
// useFrame(); the few hand-placed positions below use fr.pick() — set "format": "landscape" and re-check the stills.
// Script formula: HOROR (pantangan → tokoh → pesan orang tua → suasana turun → tanda 1-2-3 → melanggar → reveal → BERSAMBUNG).
// Story (original, fiction): Sekar, new in the end room on the second floor of a kos, walks home from her night shift;
// the old guard tells her to close her curtain after midnight and not to look at the glass for long, then glances at
// her window and locks the gate in a hurry. At 00.05 the corridor lights die one by one, mist turns her window into a
// mirror, someone stands behind her chair in the reflection only — and when she stands up, her reflection stays seated.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {FontFaces} from './Fonts';
import {at, endOf, words} from './lib/words';
import {pagesFor, StyleFonts, useFrame} from './styles/shared';
import {ae, lerp} from './styles/motion';
import {
  Bersambung, cl, eyesLevel, Glow, Grain, lampLevel, Layer, SenyapCaption, SenyapFonts, SeriesHeader, Shot, Svg, TimeMark, useSenyapFonts, Vignette,
} from './styles/senyap/kit';
import {HandCloseUp, headLift, SENYAP_CAST, Siluet} from './styles/senyap/figure';
import {
  ChairBack, CloseBackdrop, corridorAt, CorridorSet, CurtainShot, GlassShot, MirrorRoom, roomChairAt,
  roomLayout, RoomSet, streetLayout, StreetSet,
} from './styles/senyap/sets';

// ---------- CAST (swap a character here; every shot reads CAST.x) ----------
const CAST = {hero: SENYAP_CAST.sekar, guard: SENYAP_CAST.darsa, sosok: SENYAP_CAST.sosok};

// ---------- words → cues ----------
const Q = {
  tujuh: at('kamar ujung'), pesan: at('pesan'), lewat: at('Lewat tengah'), tertutup: at('tertutup'), tertutupEnd: endOf('tertutup'),
  sekar0: at('Sekar baru'), ia0: at('Ia jaga'), jalan: at('jalan kaki'),
  malam: at('Malam itu'), darsa: at('Pak Darsa'), pagar: at('pagar'),
  gordennya: at('Gordennya'), jangan: at('Jangan lihat'), lamaEnd: endOf('lama-lama'),
  memangnya: at('Iya Pak'), pakEnd: endOf('Iya Pak'),
  kamar1: at('melirik'), belum: at('buru-buru'), pindahEnd: endOf('mengunci pagar'),
  tertawa: at('Sekar tidak'), naik1: at('lalu naik'), kamarnya: endOf('ke kamarnya'),
  jam: at('Jam dua'), laporan: endOf('laporan'),
  lampu: at('Lampu lorong'), berkedip: at('berkedip'), mati: at('lalu mati'), satuEnd: endOf('per satu'),
  luar: at('Di luar'), kabut: at('kabut menempel'), kaca0: at('Jendela jadi'), cerminEnd: endOf('seperti cermin'),
  melihat: at('Sekar melihat'), ranjang: at('Ranjang'), lemari: at('Lemari'), dirinya: at('Dirinya sendiri'),
  lalu2: at('Lalu di'), ada: at('ada yang'), berdiri0End: endOf('yang berdiri'),
  menoleh: at('Sekar menoleh'), kosong: at('Kosong'),
  kembali: at('Ia kembali'), sosok: at('Sosok itu'), dekat: at('lebih dekat'),
  tangan: at('Tangannya'), meraih: at('meraih gorden'), gordenEnd: endOf('meraih gorden'),
  berdiri1: at('Sekar berdiri'),
  tapi: at('Tapi di'), pantulan: at('pantulannya'), ikut: at('ikut berdiri'), end: endOf('ikut berdiri'),
};
const CARD = Q.end + 3.2; // "Bersambung" end card
const EYES = Q.end + 0.25; // the reflection's eyes switch on
const DIES = Q.end + 2.0; // the desk lamp dies
const PAGES = pagesFor(words, 5, 30);
const DIALOG = [
  {from: Q.gordennya - 0.2, to: Q.lamaEnd + 0.4, who: 'Pak Darsa'},
  {from: Q.memangnya - 0.2, to: Q.pakEnd + 0.4, who: 'Sekar'},
];
/** jaw flaps while a word between a and b is spoken (silhouette lip-sync). */
const talk = (t: number, a: number, b: number) => {
  const w = words.find((x) => x.start >= a - 0.05 && x.end <= b + 0.05 && t >= x.start && t <= x.end);
  return w ? 0.32 * Math.sin((Math.PI * (t - w.start)) / Math.max(0.08, w.end - w.start)) : 0;
};

// ---------- shot spans [from, to] ----------
const S = {
  hook: [0, Q.sekar0 - 0.35], gang: [Q.sekar0 - 0.65, Q.malam - 0.3], arrive: [Q.malam - 0.6, Q.gordennya - 0.3],
  two: [Q.gordennya - 0.55, Q.memangnya - 0.2], cuSekar: [Q.memangnya - 0.35, Q.kamar1 - 0.2], cuGuard: [Q.kamar1 - 0.35, Q.tertawa - 0.4],
  walk: [Q.tertawa - 0.65, Q.jam - 0.3], desk: [Q.jam - 0.55, Q.lampu - 0.3], lights: [Q.lampu - 0.5, Q.luar - 0.3], mist: [Q.luar - 0.5, Q.melihat - 0.3],
  glass1: [Q.melihat - 0.5, Q.menoleh - 0.05], turn: [Q.menoleh - 0.1, Q.kosong - 0.05], empty: [Q.kosong - 0.12, Q.kembali - 0.25],
  glass2: [Q.kembali - 0.4, Q.tangan - 0.3], hand: [Q.tangan - 0.45, Q.berdiri1 - 0.3], stand: [Q.berdiri1 - 0.5, Q.tapi - 0.3], glass3: [Q.tapi - 0.45, CARD + 0.05],
} as const;

// ===================================================================================================== 1 · the kos at night
const Hook: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const Lo = streetLayout(fr.W, fr.H);
  const w7 = Lo.win7;
  const win = lampLevel(t, {flicker: [[Q.tujuh - 0.35, Q.tujuh + 0.1]], seed: 2}) * ae.ease(t, Q.tujuh - 0.35, Q.tujuh);
  const lamp = lampLevel(t, {flicker: [[0.2, 0.75], [Q.lewat - 0.4, Q.lewat]], seed: 4});
  return (
    <Shot t={t} from={S.hook[0]} to={S.hook[1]} fadeIn={0.2} fadeOut={0.6}
      keys={[[0, 0, fr.pick(40, 0), 1.0], [S.hook[1], (w7.x + w7.w / 2 - fr.cx) * 0.6, (w7.y + w7.h / 2 - fr.cy) * 0.6, fr.pick(1.55, 1.5)]]}>
      <StreetSet t={t} lamp={lamp} win7={win} windows={0.35} curtain7={0.15 + 0.85 * ae.ease(t, Q.tertutup - 0.2, Q.tertutupEnd + 0.4)} uid="h"
        inWindow={<Siluet look={CAST.sosok} pose={{view: 'front', turn: 0, tilt: 6}} t={t} x={w7.x + w7.w * 0.52} y={w7.y + w7.h + fr.pick(150, 120)} s={w7.h / fr.pick(460, 430)}
          uid="hw" opacity={ae.ease(t, Q.tujuh + 0.6, Q.pesan + 0.4)} />} />
    </Shot>
  );
};

// ===================================================================================================== 2 · the walk home
/** Wide street, camera tilting down from the lamp: Sekar walks in from the dark end of the gang after her night shift. */
const Gang: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const Lo = streetLayout(fr.W, fr.H);
  const s = fr.pick(0.56, 0.56);
  const k = cl((t - S.gang[0]) / (S.gang[1] - S.gang[0]));
  const x = lerp(-fr.pick(90, 130), Lo.lampX - fr.pick(140, 10), k);
  const lamp = lampLevel(t, {flicker: [[Q.jalan - 0.1, Q.jalan + 0.4]], seed: 6});
  const under = Math.max(0, 1 - Math.abs(x - Lo.lampHead[0]) / fr.pick(240, 300));
  return (
    <Shot t={t} from={S.gang[0]} to={S.gang[1]} fadeIn={0.6} fadeOut={0.4} seed={2}
      keys={[[S.gang[0], fr.pick(-140, -280), fr.pick(-90, 0), fr.pick(1.22, 1.14)], [S.gang[1], fr.pick(-170, -300), fr.pick(230, 110), fr.pick(1.12, 1.08)]]}>
      <StreetSet t={t} lamp={lamp} win7={1} windows={0.3} curtain7={1} uid="gg">
        <Siluet look={CAST.hero} pose={{base: 'walk', phase: (x - Lo.lampX) / (230 * s)}} t={t} x={x} y={Lo.walk} s={s} uid="ggh"
          rim={{dx: -1, dy: -3, a: 0.75 * under * lamp}} cast={{kx: -0.4, ky: 0.22, a: 0.5 * under * lamp}} />
      </StreetSet>
    </Shot>
  );
};

// ===================================================================================================== 3 · Pak Darsa at the gate
const darsaX = (W: number, H: number) => streetLayout(W, H).gateX + (W > H ? 230 : 240);
const sekarStop = (W: number, H: number) => streetLayout(W, H).lampHead[0] - (W > H ? 10 : 20);
const Arrive: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const Lo = streetLayout(fr.W, fr.H);
  const s = fr.pick(0.7, 0.56);
  const k = ae.out(t, S.arrive[0], Q.pagar + 0.3);
  const x = lerp(-fr.pick(120, 160), sekarStop(fr.W, fr.H), k);
  const walking = t < Q.pagar + 0.2;
  const dx = darsaX(fr.W, fr.H);
  const lamp = lampLevel(t, {seed: 9});
  const under = Math.max(0, 1 - Math.abs(x - Lo.lampHead[0]) / fr.pick(240, 300));
  return (
    <Shot t={t} from={S.arrive[0]} to={S.arrive[1]} fadeIn={0.5} fadeOut={0.3} seed={4}
      keys={[[S.arrive[0], fr.pick(-120, -260), fr.pick(240, 120), 1.12], [S.arrive[1], ((x + dx) / 2 - fr.cx) * 0.7, (Lo.walk - 260 - fr.cy) * 0.6, fr.pick(1.32, 1.28)]]}>
      <StreetSet t={t} lamp={lamp} win7={1} windows={0.3} curtain7={1} uid="ar">
        <Siluet look={CAST.guard} pose={{turn: lerp(0.3, 1, ae.ease(t, Q.darsa, Q.darsa + 0.8)), tilt: 4, hands: {L: [-20, 210], R: [-26, 214]}}} t={t} x={dx} y={Lo.walk} s={s} flip uid="arg"
          rim={{dx: 2, dy: -3, a: 0.45 * lamp}} cast={{kx: 0.45, ky: 0.2, a: 0.4}} />
        <Siluet look={CAST.hero} pose={walking ? {base: 'walk', phase: (x - Lo.lampX) / (230 * s)} : {turn: 1, tilt: -2}} t={t} x={x} y={Lo.walk} s={s} uid="arh"
          rim={{dx: -1, dy: -3, a: 0.75 * under * lamp}} cast={{kx: -0.4, ky: 0.22, a: 0.5 * under * lamp}} />
      </StreetSet>
    </Shot>
  );
};
const TwoShot: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const Lo = streetLayout(fr.W, fr.H);
  const s = fr.pick(0.7, 0.56);
  const hx = sekarStop(fr.W, fr.H), dx = darsaX(fr.W, fr.H);
  const lamp = lampLevel(t, {seed: 9});
  const cx = (hx + dx) / 2 - fr.cx, cy = Lo.walk - 300 * s - fr.cy;
  const warn = ae.ease(t, Q.jangan - 0.2, Q.jangan + 0.3) * (1 - ae.ease(t, Q.lamaEnd + 0.2, Q.lamaEnd + 0.8));
  return (
    <Shot t={t} from={S.two[0]} to={S.two[1]} fadeIn={0.4} fadeOut={0.25} seed={5} keys={[[S.two[0], cx, cy, fr.pick(2.0, 1.7)], [S.two[1], cx + 10, cy - 10, fr.pick(2.15, 1.82)]]}>
      <StreetSet t={t} lamp={lamp} win7={1} windows={0.3} curtain7={1} uid="tw">
        <Siluet look={CAST.guard} pose={{turn: 1, tilt: 6 + 6 * warn, mouth: talk(t, Q.gordennya, Q.lamaEnd), hands: {L: [-20, 210], R: [lerp(-26, 58, warn), lerp(214, 64, warn)]}}} t={t} x={dx} y={Lo.walk} s={s} flip uid="twg"
          rim={{dx: 2, dy: -3, a: 0.5 * lamp}} />
        <Siluet look={CAST.hero} pose={{turn: 1, tilt: -3, hands: {L: [30, 200], R: [36, 196]}}} t={t} x={hx} y={Lo.walk} s={s} uid="twh" rim={{dx: -1, dy: -3, a: 0.8 * lamp}} />
      </StreetSet>
    </Shot>
  );
};
const CloseUp: React.FC<{t: number; span: readonly [number, number]; who: 'hero' | 'guard'}> = ({t, span, who}) => {
  const fr = useFrame();
  const hero = who === 'hero';
  const s = fr.pick(2.7, 1.75);
  const lamp = hero ? lampLevel(t, {seed: 9}) : lampLevel(t, {flicker: [[Q.belum - 0.15, Q.belum + 0.55]], seed: 13});
  const headY = fr.pick(0.4, 0.42) * fr.H;
  const x = hero ? fr.W * fr.pick(0.42, 0.42) : fr.W * fr.pick(0.6, 0.58);
  const look = hero ? CAST.hero : CAST.guard;
  const up = ae.ease(t, Q.kamar1, Q.kamar1 + 0.7) * (1 - ae.ease(t, Q.belum, Q.belum + 0.5)); // glances up at her window
  const tilt = hero ? -4 : -24 * up + 10 * ae.ease(t, Q.belum, Q.pindahEnd);
  const turn = hero ? 1 : lerp(1, -0.55, ae.ease(t, Q.belum, Q.belum + 0.6)); // then looks away
  const mouth = hero ? talk(t, Q.memangnya, Q.pakEnd) : 0;
  return (
    <Shot t={t} from={span[0]} to={span[1]} fadeIn={0.3} fadeOut={0.3} seed={hero ? 6 : 7}
      keys={[[span[0], 0, 0, 1], [span[1], hero ? 14 : -14, -10, 1.06]]}>
      <CloseBackdrop t={t} tone={hero ? 'warm' : 'cold'} warm={hero ? 0.7 : 0.4} uid={hero ? 'cua' : 'cub'} />
      <Layer z={1}>
        <Svg>
          <Siluet look={look} pose={{turn, tilt, mouth}} t={t} x={x} y={headY + 433 * s * (look.height ?? 1)} s={s} flip={!hero} uid={hero ? 'cuh' : 'cug'}
            rim={{dx: hero ? -3 : 3, dy: -4, a: 0.95 * Math.min(1, lamp)}} breath={1.5} />
        </Svg>
      </Layer>
    </Shot>
  );
};

// ===================================================================================================== 4 · corridor + room
const Walk: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const k = ae.ease(t, S.walk[0] + 0.2, Q.kamarnya);
  const z = lerp(0.02, 0.44, k), u = lerp(-0.04, 0.66, k * k);
  const f = corridorAt(fr.W, fr.H, z, u);
  const lights = [0, 1, 2, 3].map((i) => lampLevel(t, {seed: 20 + i, hum: 0.03}));
  return (
    <Shot t={t} from={S.walk[0]} to={S.walk[1]} fadeIn={0.5} fadeOut={0.35} seed={8} keys={[[S.walk[0], 0, 0, 1.0], [S.walk[1], fr.pick(30, 40), fr.pick(-20, -10), 1.1]]}>
      <CorridorSet t={t} lights={lights} seam={ae.ease(t, Q.kamarnya - 0.2, Q.kamarnya + 0.4)} seamDoor={2} uid="cw">
        <Siluet look={CAST.hero} pose={{base: k < 0.98 ? 'walk' : 'stand', view: 'front', turn: k < 0.98 ? 0 : 0.6, phase: z * 7}} t={t} x={f.x} y={f.y} s={f.s} uid="cwh" />
      </CorridorSet>
    </Shot>
  );
};
const deskPose = (t: number) => ({base: 'sit' as const, view: 'front' as const, turn: 0, tilt: 14, hands: {L: [44, 150] as [number, number], R: [-40 + 6 * Math.sin(t * 9), 152] as [number, number]}});
const Desk: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const [cx, cy] = roomChairAt(fr.W, fr.H);
  const s = fr.pick(0.95, 0.68);
  const lamp = lampLevel(t, {seed: 31});
  return (
    <Shot t={t} from={S.desk[0]} to={S.desk[1]} fadeIn={0.5} fadeOut={0.3} seed={9} keys={[[S.desk[0], 0, fr.pick(60, 0), 1.06], [S.desk[1], 0, fr.pick(40, -10), 1.16]]}>
      <RoomSet t={t} lamp={lamp} mist={0.35} mirror={0.1} uid="dk">
        <Siluet look={CAST.hero} pose={deskPose(t)} t={t} x={cx} y={cy} s={s} uid="dkh" rim={{dx: 0, dy: -3, a: 0.8 * lamp}} />
        <ChairBack x={cx} y={cy} s={s} />
      </RoomSet>
    </Shot>
  );
};
const Lights: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const die = [0.2, 0.75, 1.3, 1.85].map((d) => Q.mati + d); // far → near
  const lights = [0, 1, 2, 3].map((i) => lampLevel(t, {flicker: [[Q.berkedip - 0.15, die[3 - i]]], off: die[3 - i], seed: 40 + i}));
  const f = corridorAt(fr.W, fr.H, 0.97, -0.08);
  return (
    <Shot t={t} from={S.lights[0]} to={S.lights[1]} fadeIn={0.45} fadeOut={0.5} seed={10} keys={[[S.lights[0], 0, 0, 1.04], [S.lights[1], 0, fr.pick(-40, -20), 1.16]]}>
      <CorridorSet t={t} lights={lights} seam={1} seamDoor={2} uid="cl" mist={0.9}>
        <Siluet look={CAST.sosok} pose={{view: 'front', turn: 0, tilt: 10}} t={t} x={f.x} y={f.y} s={f.s} uid="cls" opacity={0.85 * ae.ease(t, die[3] + 0.2, die[3] + 1.2)} />
      </CorridorSet>
    </Shot>
  );
};
/** her reflection + the room, small, for the wide room shots (pane-local coordinates of roomLayout().win) */
const SmallMirror: React.FC<{t: number; lamp: number; seated?: boolean; uid: string; ghost?: number}> = ({t, lamp, uid, ghost = 0}) => {
  const fr = useFrame();
  const win = roomLayout(fr.W, fr.H).win;
  return (
    <MirrorRoom w={win.w} h={win.h} lamp={lamp} uid={`${uid}m`} lampAt={[win.w * 0.88, win.h * 0.84]}>
      {ghost > 0.01 && <Siluet look={CAST.sosok} pose={{view: 'front', turn: 0, tilt: 12}} t={t} x={win.w * 0.36} y={win.h * 1.04} s={fr.pick(0.62, 0.5)} uid={`${uid}g`} ghost={0.8} opacity={ghost} />}
      <Siluet look={CAST.hero} pose={{base: 'sit', view: 'front', turn: 0, tilt: 12, hands: {L: [58, 178], R: [-58, 178]}}} t={t} x={win.w * 0.6} y={win.h * 0.88} s={fr.pick(0.5, 0.4)} uid={`${uid}h`} />
      <rect x={win.w * 0.3} y={win.h * 0.88 - fr.pick(40, 32)} width={win.w * 0.8} height={win.h * 0.3} fill="#0A0806" />
    </MirrorRoom>
  );
};
const MistRoom: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const [cx, cy] = roomChairAt(fr.W, fr.H);
  const win = roomLayout(fr.W, fr.H).win;
  const s = fr.pick(0.95, 0.68);
  const lamp = lampLevel(t, {seed: 33});
  const mist = lerp(0.35, 1, ae.ease(t, Q.kabut - 0.3, Q.kaca0 + 0.5));
  const mirror = lerp(0.1, 0.9, ae.ease(t, Q.kaca0, Q.cerminEnd + 0.3));
  return (
    <Shot t={t} from={S.mist[0]} to={S.mist[1]} fadeIn={0.5} fadeOut={0.35} seed={11}
      keys={[[S.mist[0], 0, fr.pick(40, 0), 1.08], [S.mist[1], (win.x + win.w / 2 - fr.cx) * 0.4, (win.y + win.h * 0.5 - fr.cy) * 0.45, fr.pick(1.36, 1.3)]]}>
      <RoomSet t={t} lamp={lamp} mist={mist} mirror={mirror} glass={<SmallMirror t={t} lamp={lamp} uid="ms" />} uid="mr">
        <Siluet look={CAST.hero} pose={deskPose(t)} t={t} x={cx} y={cy} s={s} uid="mrh" rim={{dx: 0, dy: -3, a: 0.8 * lamp}} />
        <ChairBack x={cx} y={cy} s={s} />
      </RoomSet>
    </Shot>
  );
};

// ===================================================================================================== 5 · the glass
/** Over-the-shoulder: the REAL Sekar, big and dark at the bottom-left edge (seated or standing). */
const Shoulder: React.FC<{t: number; standing?: boolean; uid: string; turn?: number}> = ({t, standing = false, uid, turn = 0}) => {
  const fr = useFrame();
  if (standing) {
    const s = fr.pick(4.0, 2.6);
    return <Siluet look={CAST.hero} pose={{view: 'front', turn, tilt: 4}} t={t} x={fr.W * fr.pick(0.07, 0.06)} y={fr.H * fr.pick(0.74, 0.7) + headLift(CAST.hero) * s} s={s} uid={uid} rim={{dx: 0, dy: -4, a: 0.45}} />;
  }
  const s = fr.pick(4.2, 2.8);
  return <Siluet look={CAST.hero} pose={{base: 'sit', view: 'front', turn, tilt: 10}} t={t} x={fr.W * fr.pick(0.1, 0.08)} y={fr.H * fr.pick(0.9, 0.88) + headLift(CAST.hero, 'sit') * s} s={s} uid={uid} rim={{dx: 0, dy: -4, a: 0.5}} />;
};
type Me = {x: number; y: number; s: number; tilt: number; eyes: number};
type Ghost = {x: number; y: number; s: number; q: number; tilt: number};
/** her reflection at the desk, placed by its head: (hx, hy) head centre in frame coords */
const meAt = (hx: number, hy: number, s: number, tilt = 10, eyes = 0): Me => ({x: hx, y: hy + headLift(CAST.hero, 'sit') * s, s, tilt, eyes});
const ghostAt = (hx: number, hy: number, s: number, q: number, tilt: number): Ghost => ({x: hx, y: hy + headLift(CAST.sosok) * s, s, q, tilt});
/** The reflection close-up content in frame coordinates: room, her reflection at the desk, optional ghost. */
const Mirror: React.FC<{t: number; lamp: number; uid: string; bed?: number; wardrobe?: number; ghost?: Ghost | null; me: Me}> = ({t, lamp, uid, bed = 0, wardrobe = 0, ghost = null, me: m}) => {
  const fr = useFrame();
  const W = fr.W, H = fr.H;
  return (
    <MirrorRoom w={W} h={H} lamp={lamp} uid={`${uid}r`} furniture bed={bed} wardrobe={wardrobe} lampAt={[W * 0.9, H * 0.86]} door={0.12}>
      {/* the lamp-lit wall right behind her: her reflection is a silhouette against it */}
      <Glow x={m.x + 40 * m.s} y={m.y - headLift(CAST.hero, 'sit') * m.s} r={fr.pick(560, 500) * Math.min(1.6, m.s / fr.pick(2.3, 1.8))} a={0.34 * Math.min(1, lamp)} uid={`${uid}bg`} core={0.25} />
      {ghost && ghost.q > 0.01 && (
        <Siluet look={CAST.sosok} pose={{view: 'front', turn: 0, tilt: ghost.tilt}} t={t} x={ghost.x} y={ghost.y} s={ghost.s} uid={`${uid}g`} ghost={0.85} opacity={ghost.q} />
      )}
      <Siluet look={CAST.hero} pose={{base: 'sit', view: 'front', turn: 0, tilt: m.tilt, hands: {L: [58, 178], R: [-58, 178]}}} t={t} x={m.x} y={m.y} s={m.s} uid={`${uid}h`} eyes={m.eyes} />
      <rect x={m.x - 210 * m.s} y={m.y - 64 * m.s} width={W} height={H} fill="#0B0806" />
      <rect x={m.x - 210 * m.s} y={m.y - 66 * m.s} width={W} height={5 * m.s} fill="#3A2A1C" opacity={Math.min(1, lamp)} />
    </MirrorRoom>
  );
};
const Glass1: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const lamp = lampLevel(t, {seed: 35});
  const gq = ae.ease(t, Q.ada - 0.2, Q.berdiri0End + 0.6);
  const me = meAt(fr.W * fr.pick(0.6, 0.6), fr.H * fr.pick(0.55, 0.55), fr.pick(2.3, 1.8));
  const gh = ghostAt(fr.W * fr.pick(0.34, 0.4), fr.H * fr.pick(0.36, 0.28), fr.pick(1.85, 1.45), gq, 8);
  return (
    <Shot t={t} from={S.glass1[0]} to={S.glass1[1]} fadeIn={0.5} fadeOut={0.15} seed={12}
      keys={[[S.glass1[0], 0, 0, 1.0], [Q.lalu2, fr.pick(20, 30), fr.pick(-20, -10), 1.06], [S.glass1[1], fr.pick(-30, -40), fr.pick(-60, -30), 1.14]]}>
      <GlassShot t={t} lamp={lamp} mirror={0.88} uid="g1"
        glass={<Mirror t={t} lamp={lamp} uid="g1m" me={me} ghost={gh} bed={ae.ease(t, Q.ranjang - 0.1, Q.ranjang + 0.5) * (1 - 0.6 * ae.ease(t, Q.lemari, Q.lemari + 0.6))}
          wardrobe={ae.ease(t, Q.lemari - 0.1, Q.lemari + 0.5) * (1 - 0.6 * ae.ease(t, Q.dirinya, Q.dirinya + 0.6))} />}>
        <Shoulder t={t} uid="g1s" />
      </GlassShot>
    </Shot>
  );
};
const Turn: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const s = fr.pick(2.9, 1.9);
  return (
    <Shot t={t} from={S.turn[0]} to={S.turn[1]} fadeIn={0.12} fadeOut={0.1} seed={13} keys={[[S.turn[0], 0, 0, 1.02], [S.turn[1], 0, 0, 1.06]]}>
      <CloseBackdrop t={t} tone="warm" warm={0.8} uid="tn" bokeh={0.6} />
      <Layer z={1}>
        <Svg>
          <Siluet look={CAST.hero} pose={{view: 'front', turn: lerp(0, 0.95, ae.ease(t, Q.menoleh, Q.menoleh + 0.7)), tilt: 2, shrug: 0.5}} t={t} x={fr.W * 0.5} y={fr.H * fr.pick(0.42, 0.42) + 433 * s}
            s={s} uid="tnh" rim={{dx: 3, dy: -4, a: 0.9}} />
        </Svg>
      </Layer>
    </Shot>
  );
};
const Empty: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  return (
    <Shot t={t} from={S.empty[0]} to={S.empty[1]} fadeIn={0.12} fadeOut={0.35} seed={14} keys={[[S.empty[0], 0, 0, 1.12], [S.empty[1], fr.pick(-20, -30), 0, 1.2]]}>
      <RoomSet t={t} view="door" lamp={lampLevel(t, {seed: 37})} uid="em" doorGap={0.42} />
    </Shot>
  );
};
const Glass2: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const lamp = lampLevel(t, {seed: 39});
  const k = ae.ease(t, Q.dekat - 0.1, Q.dekat + 0.9);
  const me = meAt(fr.W * fr.pick(0.6, 0.6), fr.H * fr.pick(0.55, 0.55), fr.pick(2.3, 1.8));
  const gh = ghostAt(fr.W * lerp(fr.pick(0.45, 0.47), fr.pick(0.5, 0.52), k), fr.H * lerp(fr.pick(0.4, 0.36), fr.pick(0.43, 0.4), k), fr.pick(lerp(2.4, 2.75, k), lerp(1.85, 2.1, k)), 1, lerp(14, 24, k));
  return (
    <Shot t={t} from={S.glass2[0]} to={S.glass2[1]} fadeIn={0.4} fadeOut={0.3} seed={15}
      keys={[[S.glass2[0], fr.pick(-20, -30), fr.pick(-60, -30), 1.1], [S.glass2[1], fr.pick(10, 20), fr.pick(-120, -70), 1.26]]}>
      <GlassShot t={t} lamp={lamp} mirror={0.9} uid="g2" glass={<Mirror t={t} lamp={lamp} uid="g2m" me={me} ghost={gh} />}>
        <Shoulder t={t} uid="g2s" />
      </GlassShot>
    </Shot>
  );
};
const Hand: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const lamp = lampLevel(t, {seed: 41});
  const reach = ae.ease(t, Q.tangan - 0.1, Q.gordenEnd);
  const edge = fr.pick(0.56, 0.6) * fr.W;
  return (
    <Shot t={t} from={S.hand[0]} to={S.hand[1]} fadeIn={0.35} fadeOut={0.3} seed={16} keys={[[S.hand[0], 0, 0, 1.0], [S.hand[1], fr.pick(20, 30), fr.pick(-30, -10), 1.08]]}>
      <CurtainShot t={t} lamp={lamp} uid="hd" glassA={0.5}
        glass={<Siluet look={CAST.sosok} pose={{view: 'front', turn: 0, tilt: 18}} t={t} x={(fr.W - edge) * 0.55} y={fr.H * 1.25} s={fr.pick(2.4, 1.7)} uid="hdg" ghost={0.85} opacity={0.6} />}>
        <HandCloseUp t={t} x={edge - fr.pick(150, 130)} y={fr.H * fr.pick(0.5, 0.46)} from={[edge - fr.pick(560, 480) + 60 * reach, fr.H + fr.pick(300, 200) - 80 * reach]} reach={0.12 + 0.88 * reach}
          grip={ae.ease(t, Q.gordenEnd - 0.2, Q.gordenEnd + 0.3)} tremble={1} s={fr.pick(3.0, 2.1)} light={-120} />
      </CurtainShot>
    </Shot>
  );
};
const Stand: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const [cx, cy] = roomChairAt(fr.W, fr.H);
  const s = fr.pick(0.95, 0.68);
  const lamp = lampLevel(t, {flicker: [[Q.berdiri1 + 0.6, Q.berdiri1 + 1.0]], seed: 43});
  const up = ae.out(t, Q.berdiri1, Q.berdiri1 + 0.55);
  const Lo = roomLayout(fr.W, fr.H);
  return (
    <Shot t={t} from={S.stand[0]} to={S.stand[1]} fadeIn={0.35} fadeOut={0.3} seed={17}
      keys={[[S.stand[0], 0, fr.pick(-40, -20), 1.18], [S.stand[1], fr.pick(-20, -20), fr.pick(-90, -50), 1.26]]}>
      <RoomSet t={t} lamp={lamp} mist={1} mirror={0.9} curtain={0.06 * up} glass={<SmallMirror t={t} lamp={lamp} uid="st" />} uid="sr">
        {up < 0.99 && <Siluet look={CAST.hero} pose={deskPose(t)} t={t} x={cx} y={cy} s={s} uid="srh" opacity={1 - up} rim={{dx: 0, dy: -3, a: 0.8 * lamp * (1 - up)}} />}
        {up > 0.01 && (
          <Siluet look={CAST.hero} pose={{view: 'front', turn: 0, tilt: 2, hands: {L: [lerp(-10, (Lo.win.x + Lo.win.w * 0.16 - cx) / s + 40, up), lerp(200, 10, up)], R: [10, 222]}}} t={t}
            x={cx} y={cy + 140 * s + 120 * s * (1 - up)} s={s} uid="srs" opacity={up} rim={{dx: 0, dy: -3, a: 0.8 * lamp * up}} />
        )}
        <ChairBack x={cx} y={cy} s={s} />
      </RoomSet>
    </Shot>
  );
};
const Glass3: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const lamp = lampLevel(t, {flicker: [[DIES - 0.7, DIES]], off: DIES, seed: 47});
  const lift = ae.ease(t, Q.ikut, Q.end + 0.2);
  const eyes = eyesLevel(t, EYES);
  const me = meAt(fr.W * fr.pick(0.58, 0.58), fr.H * 0.5, fr.pick(3.3, 2.1), lerp(16, -3, lift), eyes);
  return (
    <Shot t={t} from={S.glass3[0]} to={S.glass3[1]} fadeIn={0.45} fadeOut={0.6} seed={18}
      keys={[[S.glass3[0], fr.pick(20, 40), fr.pick(-40, -20), 1.04], [Q.end, fr.pick(50, 90), fr.pick(-50, -30), 1.12], [CARD, fr.pick(70, 110), fr.pick(-60, -40), 1.3]]}>
      <GlassShot t={t} lamp={lamp} mirror={0.92} uid="g3" reflect={0.8} mist={0.5} glass={<Mirror t={t} lamp={lamp} uid="g3m" me={me} />}
        over={<Siluet look={CAST.hero} pose={{base: 'sit', view: 'front', turn: 0, tilt: me.tilt}} t={t} x={me.x} y={me.y} s={me.s} uid="g3e" eyes={eyes} eyesOnly />}>
        <Shoulder t={t} uid="g3s" standing />
      </GlassShot>
    </Shot>
  );
};

// ===================================================================================================== mix + episode
const sound = project as {musicFile?: string | null; musicVolume?: number; musicAutomation?: Array<{frame: number; volume: number}>};
const musicGain = (frame: number): number => {
  const base = sound.musicVolume ?? 0.24;
  const pts = sound.musicAutomation ?? [];
  if (pts.length === 0) return base;
  if (frame <= pts[0].frame) return pts[0].volume;
  if (frame >= pts[pts.length - 1].frame) return pts[pts.length - 1].volume;
  let lo = 1, hi = pts.length - 1;
  while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (pts[mid].frame >= frame) hi = mid; else lo = mid + 1; }
  const a = pts[lo - 1], b = pts[lo];
  return a.volume + (b.volume - a.volume) * cl((frame - a.frame) / Math.max(1, b.frame - a.frame));
};

const Picture: React.FC<{t: number}> = ({t}) => (
  <>
    <Hook t={t} /><Gang t={t} /><Arrive t={t} /><TwoShot t={t} />
    <CloseUp t={t} span={S.cuSekar} who="hero" /><CloseUp t={t} span={S.cuGuard} who="guard" />
    <Walk t={t} /><Desk t={t} /><Lights t={t} /><MistRoom t={t} />
    <Glass1 t={t} /><Turn t={t} /><Empty t={t} /><Glass2 t={t} /><Hand t={t} /><Stand t={t} /><Glass3 t={t} />
  </>
);

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const ready = useSenyapFonts();
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <FontFaces />
      <StyleFonts />
      <SenyapFonts />
      {ready && (
        <>
          <Picture t={t} />
          <Vignette />
          <Grain t={t} a={0.055} />
          <SeriesHeader t={t} title="Pantulan Kamar Ujung" part={1} of={3} inAt={0.2} outAt={CARD - 0.8} fiksi={t < 6} />
          <TimeMark t={t} text="00.05" inAt={Q.jam - 0.1} outAt={Q.laporan} />
          <SenyapCaption t={t} pages={PAGES} dialog={DIALOG} />
          <Bersambung t={t} at={CARD} next="Bagian 2 · Penghuni Lama" />
        </>
      )}
      <SfxTrack />
      {sound.musicFile && <Audio src={staticFile(sound.musicFile)} volume={musicGain} />}
      {project.voiceoverFile && <Audio src={staticFile(project.voiceoverFile)} />}
    </AbsoluteFill>
  );
};
