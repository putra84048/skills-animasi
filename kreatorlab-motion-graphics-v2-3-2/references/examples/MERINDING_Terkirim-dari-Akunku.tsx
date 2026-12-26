import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {Frame, pagesFor, Pose, useFrame} from './styles/shared';
import {
  Bersambung, blinkAt, bump, camXf, Caption, DipBlack, eio, ein, eout, FictionChip, GlitchCut, Grain, HEAD, kick, MerindingFonts, MR, pop,
  RedPulse, SeriesHeader, Stage, Stinger, tremble, useMerindingFonts, Vignette,
} from './styles/merinding/kit';
import {MRD_CAST, Remaja, RemajaProps} from './styles/merinding/cast';
import {Corridor, KosFacade, KosRoom, Notice, PhoneFaceDown, ROOM_SEAT, SleepBed, WorldTag} from './styles/merinding/sets';
import {
  Feed, FeedItem, GroupHeader, InitialAvatar, InputBar, inH, MBubble, MPHONE, outH, PHOTO_H, PhotoBubble, phoneAnchor, PhoneShell, PinnedBar, SCR, StatusBar,
  SysPill,
} from './styles/merinding/phone';

// MERINDING reference episode — "Terkirim dari Akunku · Bagian 1 dari 3" (≈95 s; VO 89.7 s + BERSAMBUNG card).
// An ORIGINAL story written for the look (HOROR formula, shared/naskah/formula.md §13): a kos rule ("after midnight,
// never sleep with your phone beside your pillow"), Raka in room 6, Bu Ratmi's warning on moving day, he laughs and
// sleeps with the phone by his head; next morning the kos group shows a 00:00 message FROM HIS OWN ACCOUNT ("Aku masih di
// luar. Bukain gerbang.", read by five, Bima answers); tonight he stays awake holding the phone face-down, it buzzes at
// 00:00, the group shows "Raka sedang mengetik…" while his thumb touches nothing, "Kenapa belum tidur, Raka?" is sent,
// then a photo from his account: Raka asleep, shot from inside his room, stamped 00:03 tonight — and behind the awake
// Raka, someone lies under his blanket. Ends on BERSAMBUNG… "Raka yang Lain".
// Built only from the MERINDING kit (src/styles/merinding/*). Portrait 1080×1920 by default; every shot also re-composes
// for 16:9 via fr.pick / fr.wide (phone on the right + Raka reacting on the left, caption in the left column).
// Timing: every beat comes from at('phrase') on src/words.json, so a new VO re-times itself (at() throws on a phrase
// that is not in words.json). Sound: style-sfx/style-score merinding + src/audio-plan.json (rain windows, accents, cues).
// Script (naskah, tags are not spoken):
//   JUDUL: Terkirim dari Akunku · BAGIAN 1 dari 3
//   [whispers] Di kos Melati, ada satu aturan. Lewat jam dua belas malam, jangan tidur dengan HP di samping bantal.
//   Raka baru seminggu ngekos di sana. Kamar enam, paling ujung.
//   Waktu pindahan, Bu Ratmi sempat ngingetin.
//   BU RATMI: Taruh HP-nya jauh-jauh ya, Mas. Jangan di dekat kepala.
//   [laughs] Raka cuma ketawa. Malam itu dia tidur, HP-nya di samping bantal.
//   Paginya, grup kos rame.
//   Ada pesan jam dua belas tepat. Dari akun Raka sendiri.
//   [whispers] Aku masih di luar. Bukain gerbang.
//   Dibaca lima orang.
//   Bima balas. Gerbang udah kubuka. Kamu di mana?
//   [softly] Padahal semalaman, Raka tidur di kamarnya.
//   Malam ini, dia mau buktiin sendiri.
//   Hujan turun dari magrib. Raka duduk di kasur.
//   HP-nya dia genggam, layarnya menghadap ke bawah.
//   Jam sebelas lima puluh sembilan.
//   [short pause] Lalu, jam dua belas tepat.
//   HP-nya bergetar di tangannya.
//   Raka membalik layarnya.
//   [nervous] Di grup kos tertulis. Raka sedang mengetik.
//   Padahal jempolnya nggak menyentuh apa-apa.
//   [whispers] Pesan terkirim. Kenapa belum tidur, Raka?
//   Lalu masuk satu foto. Dari akunnya sendiri.
//   Foto Raka, sedang tidur pulas. Diambil dari dalam kamarnya.
//   Jam di pojok foto. Nol nol lewat tiga. Malam ini.
//   [whispers] Padahal Raka belum tidur.
//   [BERSAMBUNG] Bagian 2: Raka yang Lain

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

// ---------- cast + captions ----------
const CAST = {raka: MRD_CAST.raka, ratmi: MRD_CAST.buRatmi};
const PAGES = pagesFor(words, 4, 22);
const HOT = ['aturan', 'jam', 'dua', 'belas', 'raka', 'enam', 'bu', 'ratmi', 'hp', 'hp-nya', 'grup', 'pesan', 'bima', 'gerbang', 'sebelas', 'foto', 'pojok', 'hujan'];
const SCARY = ['jangan', 'sendiri', 'dibaca', 'padahal', 'mengetik', 'terkirim', 'akunnya', 'pulas', 'tiga', 'belum', 'apa-apa'];

// ---------- clock (seconds, from the voice) ----------
const Q = {
  aturan: at('aturan'), lewat: at('lewat'), jangan: at('jangan'), hp1: at('hp'), samping: at('samping'), bantal: at('bantal'), bantalEnd: endOf('bantal'),
  raka: at('raka baru'), seminggu: at('seminggu'), kamar6: at('kamar enam'), ujung: at('ujung'),
  waktu: at('waktu pindahan'), ratmi: at('bu ratmi'), ngingetin: at('ngingetin'), taruh: at('taruh'), janganDi: at('jangan di'), dialogEnd: endOf('kepala'),
  ketawa: at('raka cuma'), malamItu: at('malam itu'), tidur1: at('dia tidur'), samping2: at('samping', 1), bantal2End: endOf('bantal', 1),
  paginya: at('paginya'), rame: at('rame'), adaPesan: at('ada pesan'), tepat1: at('tepat'), dariAkun: at('dari akun'), rakaSendiri: at('raka sendiri'),
  akuMasih: at('aku masih'), bukain: at('bukain'), dibaca: at('dibaca'), lima: at('lima orang'), bima: at('bima balas'), gerbangUdah: at('gerbang udah'),
  kamu: at('kamu di'), mana: endOf('kamu di mana'),
  padahal1: at('padahal semalaman'), rakaTidur: at('raka tidur'), kamarnyaEnd: endOf('tidur di kamarnya'),
  malamIni: at('malam ini'), buktiin: at('buktiin'), hujan: at('hujan'), duduk: at('raka duduk'), kasur: at('kasur'),
  hpDia: at('hp-nya dia'), genggam: at('genggam'), layar: at('layarnya menghadap'), bawah: at('ke bawah'),
  sebelas: at('jam sebelas'), sembilan: at('sembilan'), lalu: at('lalu jam'), tepat2: at('tepat', 1),
  bergetar: at('hp-nya bergetar'), tangannya: at('tangannya'), membalik: at('raka membalik'), diGrup: at('di grup'), rakaSedang: at('raka sedang'),
  mengetik: at('mengetik'), jempol: at('padahal jempolnya'), menyentuh: at('menyentuh'), apa: at('apa-apa'),
  terkirim: at('pesan terkirim'), kenapa: at('kenapa belum'), kenapaEnd: endOf('belum tidur raka'),
  masuk: at('lalu masuk'), satuFoto: at('satu foto'), akunnya: at('dari akunnya'),
  fotoRaka: at('foto raka'), pulas: at('tidur pulas'), diambil: at('diambil'), dalam: at('dalam kamarnya'),
  pojok: at('jam di pojok'), nol: at('nol nol'), lewatTiga: at('lewat tiga'), malamIni2: at('malam ini', 1),
  padahal3: at('padahal raka'), belum3: at('raka belum'), voEnd: endOf('raka belum tidur'),
};
// shot boundaries (cuts land in the VO pauses)
const CUT = {
  notice: Q.lewat - 0.35, intro: Q.raka - 0.25, room6: Q.kamar6 - 0.15, dusk: Q.waktu - 0.2, ratmiCU: Q.taruh - 0.3, laugh: Q.ketawa - 0.15,
  sleep: Q.malamItu - 0.2, morning: Q.paginya - 0.2, proof: Q.padahal1 - 0.15, tonight: Q.malamIni - 0.2, rain: Q.hujan - 0.2,
  facedown: Q.hpDia - 0.2, clock: Q.sebelas - 0.15, buzz: Q.bergetar - 0.15, flip: Q.membalik - 0.15, thumb: Q.jempol - 0.15,
  sent: Q.terkirim - 0.15, full: Q.fotoRaka - 0.2, stamp: Q.pojok - 0.2, final: Q.padahal3 - 0.2, end: Q.voEnd + 0.5,
};
const SCARE_HITS = [Q.rakaSendiri, Q.rakaSedang, Q.diambil, Q.belum3 + 0.35];
const T_PHOTO = 40; // the frame of the "photo" (the sleeping Raka) is fixed: a photo does not move

// ---------- helpers ----------
type PP = [Pose, Pose]; // [portrait, landscape]
const pp = (fr: Frame, p: PP) => (fr.wide ? p[1] : p[0]);
const rk = (t: number, extra: Partial<RemajaProps> & {uid: string}): RemajaProps => ({t, look: CAST.raka, lid: blinkAt(t, 3), ...extra});
/** Phone pose that puts phone-local point (lx, ly) (0..700 × 0..1260, bezel included) at the frame centre at scale s. */
const focus = (fr: Frame, lx: number, ly: number, s: number, k = 1): Pose => {
  const a = phoneAnchor(fr), m = s * a.s;
  const x = fr.W / 2 - a.cx - (lx - MPHONE.w / 2) * m, y = fr.H / 2 - a.cy - (ly - MPHONE.h / 2) * m;
  return {x: x * k, y: y * k, s: 1 + (s - 1) * k, r: 0};
};

/** Seated Raka on his bed (world), with the room around him. `sleeper` 0..1 = someone under the blanket behind him. */
const RoomShot: React.FC<{t: number; pose: PP; from: number; to: number; lamp?: number; clock?: [number, number]; raka?: Partial<RemajaProps>;
  punchHits?: number[]; push?: number; children?: React.ReactNode; strikes?: number[]; sleeper?: number}> = ({
  t, pose, from, to, lamp = 1, clock = [22, 0], raka, punchHits = [], push = 0.04, children, strikes = [], sleeper = 0,
}) => {
  const fr = useFrame();
  const dark = (1 - lamp) * 0.8;
  return (
    <Stage xf={camXf(fr, pp(fr, pose), t, {from, to, push, seed: Math.round(from), punchHits})}>
      <KosRoom t={t} lamp={lamp} clock={clock} shadowOf={raka ? ROOM_SEAT : null} strikes={strikes} sleeper={sleeper} />
      {raka && (
        <g transform={`translate(${ROOM_SEAT[0]} ${ROOM_SEAT[1]})`}>
          <Remaja {...rk(t, {uid: 'raka', dark, ...raka})} />
        </g>
      )}
      {children}
    </Stage>
  );
};

/** The phone stage: portrait = the phone in Raka's hand over the dimmed room; landscape = the room with Raka reacting on
 *  the left two-thirds, the phone on the right. */
const PhoneStage: React.FC<{t: number; from: number; to: number; screen: React.ReactNode; pose?: Pose; raka: Partial<RemajaProps>; lamp?: number; clock?: [number, number];
  thumb?: {x: number; y: number} | null; press?: number; shake?: number}> = ({t, from, to, screen, pose = {x: 0, y: 0, s: 1, r: 0}, raka, lamp = 1, clock = [0, 0], thumb = null, press = 0, shake = 0}) => {
  const fr = useFrame();
  const tr = tremble(t, shake, 5);
  const room = (
    <RoomShot t={t} from={from} to={to} lamp={lamp} clock={clock} pose={[{x: 1300, y: 1000, s: 1.05, r: 0}, {x: 1760, y: 1080, s: 0.7, r: 0}]} raka={{pose: 'phone', glow: 1, ...raka}} push={0.03} />
  );
  return (
    <>
      {fr.wide ? room : <div style={{position: 'absolute', inset: 0}}>{room}<div style={{position: 'absolute', inset: 0, background: '#03050F', opacity: 0.62}} /></div>}
      <PhoneShell pose={pose} anchor={phoneAnchor(fr)} hand={MR.skin} thumb={thumb} press={press} tremble={tr} screen={screen} light={lamp > 0.5 ? 0.7 : 1} />
    </>
  );
};

// ---------- the photo: Raka asleep, seen from above, flash-lit ----------
const SleepingFace: React.FC<{t: number}> = ({t}) => <Remaja t={t} look={CAST.raka} uid="sleeper-face" mood="tired" pose="down" lid={1} sit={false} />;
const SleepPhoto: React.FC<{flash?: number}> = ({flash = 1}) => (
  <div style={{position: 'relative', width: '100%', height: '100%', background: '#000'}}>
    <svg width="100%" height="100%" viewBox="170 150 1060 1060" preserveAspectRatio="xMidYMid slice" style={{display: 'block'}}>
      <SleepBed t={T_PHOTO} face={<SleepingFace t={T_PHOTO} />} dark={0.12} />
    </svg>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 48% 40%, rgba(235,240,255,${(0.28 * flash).toFixed(3)}), rgba(0,0,0,0) 58%)`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.72) 100%)'}} />
  </div>
);
const Stamp: React.FC<{size: number; ring?: number}> = ({size, ring = 0}) => (
  <div style={{position: 'absolute', right: size * 0.7, bottom: size * 0.55, fontFamily: HEAD, fontWeight: 700, fontSize: size, color: '#FFB36B', letterSpacing: size * 0.08,
    padding: `0 ${size * 0.3}px`, borderRadius: size * 0.3, boxShadow: ring > 0.01 ? `0 0 0 ${(3 + 3 * ring).toFixed(1)}px rgba(255,59,78,${ring.toFixed(3)})` : undefined}}>00:03</div>
);

// ---------- phone screens ----------
const FEED_TOP = SCR.status + SCR.bar + SCR.pin;
const FEED_H = SCR.h - FEED_TOP - SCR.input;
const RATMI_C = '#C98AD6', BIMA_C = '#F0A060', DINI_C = '#7FA2F0';
const ownMsg = (t: number, scaryFrom: number) => (
  <MBubble side="out" lines={['Aku masih di luar.', 'Bukain gerbang.']} time="00:00" read scary={eout(t, scaryFrom, scaryFrom + 0.4)} />
);
const bimaMsg = () => <MBubble side="in" name="Bima · Kamar 1" nameColor={BIMA_C} lines={['Gerbang udah kubuka.', 'Kamu di mana?']} time="00:03" />;
const PAST: FeedItem[] = [
  {key: 'date', at: -1, h: 40, gap: 16, align: 'center', node: () => <SysPill kind="date">KEMARIN</SysPill>},
  {key: 'dini', at: -1, h: inH(1), gap: 14, align: 'in', avatar: <InitialAvatar size={54} name="Dini" color={DINI_C} />,
    node: () => <MBubble side="in" name="Dini · Kamar 3" nameColor={DINI_C} lines={['Ada yang lihat payungku?']} time="21:02" />},
  {key: 'ratmi', at: -1, h: inH(1), gap: 18, align: 'in', avatar: <InitialAvatar size={54} name="Ratmi" color={RATMI_C} />,
    node: () => <MBubble side="in" name="Bu Ratmi · Pemilik" nameColor={RATMI_C} lines={['Jangan lupa kunci gerbang.']} time="21:30" />},
];
/** Morning: scrolling to the 00:00 message from his own account, the read count, Bima's answer. */
const MORNING: FeedItem[] = [
  ...PAST,
  {key: 'own', at: Q.adaPesan + 0.1, h: outH(2), gap: 12, align: 'out', glitch: [[Q.rakaSendiri - 0.05, Q.rakaSendiri + 0.18]], node: (t) => ownMsg(t, Q.dariAkun)},
  {key: 'read', at: Q.dibaca + 0.1, h: 46, gap: 14, align: 'center', node: () => <SysPill kind="warn">Dibaca 5 anggota</SysPill>},
  {key: 'bima', at: Q.bima + 0.2, h: inH(2), gap: 14, align: 'in', avatar: <InitialAvatar size={54} name="Bima" color={BIMA_C} />, node: bimaMsg},
];
/** Tonight: last night's thread as history, then "Raka sedang mengetik…" on HIS side, the message, the photo. */
const NIGHT: FeedItem[] = [
  {key: 'own', at: -1, h: outH(2), gap: 12, align: 'out', node: () => <MBubble side="out" lines={['Aku masih di luar.', 'Bukain gerbang.']} time="00:00" read />},
  {key: 'bima', at: -1, h: inH(2), gap: 14, align: 'in', avatar: <InitialAvatar size={54} name="Bima" color={BIMA_C} />, node: bimaMsg},
  {key: 'dini2', at: -1, h: inH(1), gap: 14, align: 'in', avatar: <InitialAvatar size={54} name="Dini" color={DINI_C} />,
    node: () => <MBubble side="in" name="Dini · Kamar 3" nameColor={DINI_C} lines={['Raka, semalam kamu ke mana?']} time="07:12" />},
  {key: 'today', at: -1, h: 40, gap: 16, align: 'center', node: () => <SysPill kind="date">HARI INI</SysPill>},
  {key: 'ask', at: Q.terkirim + 0.05, typeAt: Q.rakaSedang - 0.25, typingOut: true, typingRed: true, h: outH(1), gap: 14, align: 'out',
    glitch: [[Q.terkirim + 0.02, Q.terkirim + 0.22]], node: (t) => <MBubble side="out" lines={['Kenapa belum tidur, Raka?']} time="00:00" read={t > Q.kenapa} scary={eout(t, Q.kenapa, Q.kenapa + 0.4)} />},
  {key: 'photo', at: Q.satuFoto, h: PHOTO_H, gap: 14, align: 'out', glitch: [[Q.akunnya, Q.akunnya + 0.2]],
    node: (t) => <PhotoBubble photo={<SleepPhoto />} time="00:01" load={eout(t, Q.satuFoto + 0.2, Q.akunnya + 0.3)} read={t > Q.akunnya} scary={eout(t, Q.akunnya, Q.akunnya + 0.4)} />},
];
const ChatView: React.FC<{t: number; items: FeedItem[]; time: string; typing?: boolean; pin?: number}> = ({t, items, time, typing = false, pin = 0}) => (
  <>
    <StatusBar time={time} />
    <GroupHeader title="Kos Melati" sub="Bu Ratmi, Bima, Dini, Raka, +2" typing={typing ? 'Raka' : null} typingRed />
    <PinnedBar who="Bu Ratmi" text="Lewat jam 12, HP jangan di dekat bantal." hi={pin} />
    <Feed t={t} items={items} top={FEED_TOP} height={FEED_H} />
    <div style={{position: 'absolute', left: 0, top: 0, width: SCR.w, height: SCR.h}}>
      <InputBar text="" caret={false} />
    </div>
  </>
);
/** Full-screen photo viewer (header + the square photo + the stamp). */
const PHOTO_TOP = (SCR.h - SCR.w) / 2;
const PhotoViewer: React.FC<{t: number; ring?: number}> = ({ring = 0}) => (
  <div style={{position: 'absolute', inset: 0, background: '#000'}}>
    <StatusBar time="00:01" />
    <div style={{position: 'absolute', left: 30, top: SCR.status + 26, fontFamily: HEAD, fontWeight: 800, fontSize: 36, color: '#FFFFFF'}}>Raka</div>
    <div style={{position: 'absolute', left: 30, top: SCR.status + 74, fontFamily: HEAD, fontWeight: 600, fontSize: 24, color: '#8E97AE'}}>Kos Melati · hari ini 00:01</div>
    <div style={{position: 'absolute', left: 0, top: PHOTO_TOP, width: SCR.w, height: SCR.w}}>
      <SleepPhoto />
      <Stamp size={36} ring={ring} />
    </div>
  </div>
);

// ---------- small overlays ----------
const Chip: React.FC<{t: number; from: number; to: number; text: string; warm?: boolean}> = ({t, from, to, text, warm = true}) => {
  const fr = useFrame();
  const q = eout(t, from + 0.15, from + 0.5) * (1 - ein(t, to - 0.4, to - 0.05));
  if (q <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: fr.pick(300, 150), display: 'flex', justifyContent: 'center', opacity: q}}>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: MR.n0, background: warm ? '#F2B266' : '#9FB2F2', borderRadius: 16, padding: '4px 26px 0',
        boxShadow: `0 5px 0 ${warm ? '#B86A3A' : '#5866A8'}`}}>{text}</div>
    </div>
  );
};

// ---------- shots ----------
const Shot: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const W = fr.wide;
  // 1 · HOOK: the kos in the rain
  if (t < CUT.notice) {
    return (
      <Stage xf={camXf(fr, pp(fr, [{x: 1420, y: 1000, s: 0.78, r: 0}, {x: 1300, y: 1060, s: 0.58, r: 0}]), t, {from: 0, to: CUT.notice, push: 0.09, seed: 1})}>
        <KosFacade t={t} lit={[1, 0, 1, t < 1.6 ? 1 : 0, 1, 1]} strikes={[0.32, 2.2]} flicker={[4]} />
      </Stage>
    );
  }
  // 2 · the rule on the kitchen wall
  if (t < CUT.intro) {
    const w = [eio(t, Q.lewat, Q.jangan - 0.25), eio(t, Q.jangan - 0.1, Q.hp1 + 0.35), eio(t, Q.samping - 0.1, Q.bantalEnd + 0.1)];
    return (
      <Stage xf={camXf(fr, pp(fr, [{x: 800, y: 1000, s: 1.02, r: 0}, {x: 800, y: 1000, s: 0.76, r: 0}]), t, {from: CUT.notice, to: CUT.intro, push: 0.08, seed: 2})} bg={MR.n2}>
        <Notice t={t} w={w} rule={['4. Lewat jam 12 malam,', 'JANGAN tidur dengan HP', 'di samping bantal.']} under={eout(t, Q.jangan + 0.1, Q.jangan + 0.5)}
          ring={eio(t, Q.bantalEnd + 0.15, Q.bantalEnd + 0.75)} />
      </Stage>
    );
  }
  // 3 · Raka, a week in
  if (t < CUT.room6) {
    return (
      <RoomShot t={t} from={CUT.intro} to={CUT.room6} pose={[{x: 1300, y: 1040, s: 0.95, r: 0}, {x: 1200, y: 1060, s: 0.72, r: 0}]} clock={[21, 10]}
        raka={{mood: 'smile', pose: 'phone', glow: 0.6, gaze: [0, -0.1]}}>
        <WorldTag x={1300} y={ROOM_SEAT[1] - 640} dy={-90} text="RAKA" q={pop(t, Q.raka, 0.35)} />
        <WorldTag x={W ? 1640 : 1560} y={ROOM_SEAT[1] - 300} dy={-260} text="BARU SEMINGGU" size={38} q={pop(t, Q.seminggu, 0.35)} />
      </RoomShot>
    );
  }
  // 4 · room 6, the last one on the upper floor
  if (t < CUT.dusk) {
    const pan = eio(t, CUT.room6 + 0.2, Q.ujung + 0.3);
    return (
      <Stage xf={camXf(fr, pp(fr, [{x: 1600 + pan * 280, y: 880, s: 1.12, r: 0}, {x: 1500 + pan * 240, y: 920, s: 0.86, r: 0}]), t, {from: CUT.room6, to: CUT.dusk, push: 0.04, seed: 4})}>
        <KosFacade t={t} lit={[1, 0, 0, 0, 1, 1]} shadowIn={6} flicker={[5]} />
        <WorldTag x={1965} y={725} dy={-120} text="KAMAR 6" q={pop(t, Q.kamar6, 0.35)} />
        <WorldTag x={2010} y={1000} dy={110} text="PALING UJUNG" size={38} red q={pop(t, Q.ujung, 0.35)} />
      </Stage>
    );
  }
  // 5 · moving day (dusk): Bu Ratmi's warning (two-shot → close-up → Raka laughs)
  if (t < CUT.sleep) {
    const cu = t >= CUT.ratmiCU && t < CUT.laugh;
    const laugh = t >= CUT.laugh;
    const pose: PP = laugh ? [{x: 1620, y: 1080, s: 1.45, r: 0}, {x: 1450, y: 1150, s: 1.0, r: 0}]
      : cu ? [{x: 930, y: 1070, s: 1.42, r: 0}, {x: 1150, y: 1150, s: 1.0, r: 0}] : [{x: 1260, y: 1150, s: 0.82, r: 0}, {x: 1260, y: 1180, s: 0.72, r: 0}];
    const from = laugh ? CUT.laugh : cu ? CUT.ratmiCU : CUT.dusk;
    const talk = t > Q.taruh - 0.05 && t < Q.dialogEnd + 0.1 ? 1 : 0;
    const warn = eio(t, Q.janganDi - 0.2, Q.janganDi + 0.3) * (1 - eio(t, Q.dialogEnd, Q.dialogEnd + 0.4));
    return (
      <Stage xf={camXf(fr, pp(fr, pose), t, {from, to: from + 5, push: 0.05, seed: 6})} bg="#3A2A4E">
        <Corridor t={t} dusk={1} />
        <g transform="translate(930 1640) scale(0.74)">
          <Remaja t={t} look={CAST.ratmi} uid="ratmi" sit={false} mood={t > Q.janganDi ? 'suspicious' : 'calm'} pose={warn > 0.5 ? 'reach' : 'down'} talk={talk} lid={blinkAt(t, 21)}
            gaze={[0.5, 0]} turn={0.35} seed={4} />
        </g>
        <g transform="translate(1620 1640) scale(0.74)">
          <Remaja t={t} look={CAST.raka} uid="raka-dusk" sit={false} mood={laugh ? 'laugh' : t > Q.taruh ? 'curious' : 'smile'} pose={laugh ? 'hug' : 'phone'} glow={laugh ? 0 : 0.4} lid={blinkAt(t, 13)}
            gaze={[-0.6, 0]} turn={-0.35} seed={2} sy={laugh ? 1 + 0.02 * Math.sin(t * 18) : 1} />
        </g>
        <WorldTag x={930} y={890} dy={-80} text="BU RATMI" size={40} q={pop(t, Q.ratmi, 0.35) * (1 - ein(t, CUT.ratmiCU - 0.3, CUT.ratmiCU))} />
      </Stage>
    );
  }
  // 6 · that night: asleep, the phone beside the pillow (it lights up once at the end of the shot)
  if (t < CUT.morning) {
    const lit = bump(t, CUT.morning - 1.0, CUT.morning - 0.1);
    return (
      <Stage xf={camXf(fr, pp(fr, [{x: 700, y: 820, s: 1.0, r: 0}, {x: 700, y: 820, s: 0.62, r: 0}]), t, {from: CUT.sleep, to: CUT.morning, push: 0.07, seed: 6})} bg={MR.n1}>
        <SleepBed t={t} face={<SleepingFace t={t} />} phoneLit={lit} buzz={lit} dark={0.55} />
        <WorldTag x={1030} y={420} dy={-150} text="HP" size={42} red q={pop(t, Q.samping2, 0.35) * (1 - ein(t, CUT.morning - 1.2, CUT.morning - 0.9))} />
      </Stage>
    );
  }
  // 7 · next morning: the kos group — a 00:00 message from HIS account, read by five, Bima answers
  if (t < CUT.proof) {
    const open = eout(t, CUT.morning, CUT.morning + 0.35);
    const z = eio(t, Q.akuMasih - 0.6, Q.akuMasih) * (1 - eio(t, Q.bima - 0.3, Q.bima + 0.3));
    return (
      <PhoneStage t={t} from={CUT.morning} to={CUT.proof} lamp={1} clock={[6, 40]}
        screen={<div style={{position: 'absolute', inset: 0, opacity: open}}><ChatView t={t} items={MORNING} time="06:40" pin={bump(t, Q.dibaca - 0.2, Q.bima)} /></div>}
        pose={focus(fr, 350, 1010, 1.3, z)} shake={eout(t, Q.rakaSendiri, Q.rakaSendiri + 0.3) * 1.2}
        raka={{mood: t < Q.adaPesan ? 'tired' : t < Q.dariAkun ? 'curious' : t < Q.dibaca ? 'shock' : 'scared', sweat: eout(t, Q.dariAkun, Q.dariAkun + 0.5), tremble: t > Q.dariAkun ? 0.5 : 0,
          gaze: [0.3, 0.5], glow: 0.6}} />
    );
  }
  // 8 · "padahal semalaman, Raka tidur di kamarnya" — back to last night, 00:00, fast asleep
  if (t < CUT.tonight) {
    return (
      <Stage xf={camXf(fr, pp(fr, [{x: 700, y: 760, s: 1.15, r: 0}, {x: 700, y: 760, s: 0.7, r: 0}]), t, {from: CUT.proof, to: CUT.tonight, push: 0.06, seed: 8})} bg={MR.n1}>
        <SleepBed t={t} face={<SleepingFace t={t} />} dark={0.65} />
        <WorldTag x={660} y={380} dy={-110} text="00:00 · TIDUR" size={44} red q={pop(t, Q.rakaTidur, 0.35)} />
      </Stage>
    );
  }
  // 9 · tonight he will prove it
  if (t < CUT.rain) {
    return (
      <RoomShot t={t} from={CUT.tonight} to={CUT.rain} pose={[{x: 1300, y: 900, s: 1.35, r: 0}, {x: 1300, y: 960, s: 1.0, r: 0}]} clock={[23, 30]} lamp={0.85}
        raka={{mood: 'suspicious', pose: 'phone', glow: 0.7, gaze: [0.2, 0.3], lean: 2}} />
    );
  }
  // 10 · rain since dusk; Raka sits on the bed
  if (t < CUT.facedown) {
    const wide = t > Q.duduk - 0.2;
    return wide ? (
      <RoomShot t={t} from={Q.duduk - 0.2} to={CUT.facedown} pose={[{x: 1300, y: 1060, s: 0.86, r: 0}, {x: 1300, y: 1060, s: 0.66, r: 0}]} lamp={0.7} clock={[23, 50]}
        raka={{mood: 'uneasy', pose: 'phone', glow: 0.3, gaze: [0, 0.4]}} strikes={[Q.kasur + 0.2]} />
    ) : (
      <RoomShot t={t} from={CUT.rain} to={Q.duduk} pose={[{x: 1300, y: 600, s: 1.65, r: 0}, {x: 1300, y: 640, s: 1.25, r: 0}]} lamp={0.7} strikes={[CUT.rain + 0.7]} />
    );
  }
  // 11 · the phone held face-down in his hand
  if (t < CUT.clock) {
    return (
      <Stage xf={camXf(fr, pp(fr, [{x: 700, y: 1000, s: 1.0, r: 0}, {x: 700, y: 1000, s: 0.66, r: 0}]), t, {from: CUT.facedown, to: CUT.clock, push: 0.08, seed: 11})} bg={MR.n1}>
        <PhoneFaceDown t={t} dark={0.5} />
      </Stage>
    );
  }
  // 12 · the wall clock: 23:59 → 00:00
  if (t < CUT.buzz) {
    const rolled = t > Q.tepat2 - 0.1;
    return (
      <RoomShot t={t} from={CUT.clock} to={CUT.buzz} pose={[{x: 2060, y: 620, s: 2.3, r: 0}, {x: 2060, y: 600, s: 1.7, r: 0}]} lamp={0.7} clock={rolled ? [0, 0] : [23, 59]}
        punchHits={[Q.tepat2]} push={0.06}>
        <WorldTag x={2060} y={430} dy={-70} text={rolled ? '00:00' : '23:59'} size={46} red={rolled} q={1} />
      </RoomShot>
    );
  }
  // 13 · it buzzes in his hand, screen-down: light leaks around the edges
  if (t < CUT.flip) {
    const b = Math.max(bump(t, Q.bergetar, Q.bergetar + 0.7), bump(t, Q.tangannya, Q.tangannya + 0.6));
    return (
      <Stage xf={camXf(fr, pp(fr, [{x: 700, y: 1000, s: 1.12, r: 0}, {x: 700, y: 1000, s: 0.72, r: 0}]), t, {from: CUT.buzz, to: CUT.flip, push: 0.06, seed: 13, punchHits: [Q.bergetar]})} bg={MR.n1}>
        <PhoneFaceDown t={t} buzz={b} leak={eout(t, Q.bergetar, Q.bergetar + 0.2)} dark={0.5} />
      </Stage>
    );
  }
  // 14 · flipped: "Raka sedang mengetik…" — on HIS side of the chat
  if (t < CUT.thumb) {
    const open = eout(t, CUT.flip, CUT.flip + 0.3);
    const z = eio(t, Q.rakaSedang - 0.4, Q.rakaSedang + 0.2);
    return (
      <PhoneStage t={t} from={CUT.flip} to={CUT.thumb} lamp={0.6} clock={[0, 0]}
        screen={<div style={{position: 'absolute', inset: 0, opacity: open, transform: `scale(${(0.94 + 0.06 * open).toFixed(4)})`}}><ChatView t={t} items={NIGHT} time="00:00" typing={t > Q.rakaSedang - 0.25} /></div>}
        pose={focus(fr, 350, 1040, 1.25, z)} shake={eout(t, Q.rakaSedang, Q.rakaSedang + 0.3) * 1.5}
        raka={{mood: t < Q.diGrup ? 'uneasy' : 'scared', sweat: 1, tremble: 0.5, gaze: [0.3, 0.5]}} />
    );
  }
  // 15 · his thumbs: nowhere near the screen (close on his face + hands)
  if (t < CUT.sent) {
    return (
      <RoomShot t={t} from={CUT.thumb} to={CUT.sent} pose={[{x: 1300, y: 960, s: 1.5, r: 0}, {x: 1300, y: 980, s: 1.12, r: 0}]} lamp={0.6} clock={[0, 0]}
        raka={{mood: 'terror', pose: 'phoneUp', glow: 1, sweat: 1, tremble: 1.1, dread: 0.7, pale: 0.4, gaze: [0, 0.7]}} />
    );
  }
  // 16 · sent: "Kenapa belum tidur, Raka?" — then a photo arrives from his own account
  if (t < CUT.full) {
    const z = eio(t, Q.satuFoto - 0.3, Q.satuFoto + 0.4);
    return (
      <PhoneStage t={t} from={CUT.sent} to={CUT.full} lamp={0.6} clock={[0, 1]}
        screen={<ChatView t={t} items={NIGHT} time={t < Q.masuk ? '00:00' : '00:01'} typing={t < Q.terkirim + 0.05} />}
        pose={focus(fr, 400, 900, 1.2, z)} shake={eout(t, Q.akunnya, Q.akunnya + 0.3) * 1.6}
        raka={{mood: 'terror', sweat: 1, tremble: 0.9, dread: eout(t, Q.akunnya, Q.akunnya + 0.4), gaze: [0.3, 0.5]}} />
    );
  }
  // 17 · the photo, full screen: Raka asleep, taken from inside his room
  if (t < CUT.stamp) {
    const open = eout(t, CUT.full, CUT.full + 0.35);
    const z = eio(t, CUT.full, CUT.stamp) * 0.6;
    return (
      <PhoneStage t={t} from={CUT.full} to={CUT.stamp} lamp={0.6} clock={[0, 1]}
        screen={<div style={{position: 'absolute', inset: 0, opacity: open}}><PhotoViewer t={t} /></div>}
        pose={focus(fr, 350, MPHONE.bezel + PHOTO_TOP + SCR.w * 0.42, 1.3, z)} shake={0.8}
        raka={{mood: 'terror', sweat: 1, tremble: 1, dread: 1, pale: 0.6, gaze: [0.3, 0.5]}} />
    );
  }
  // 18 · the stamp in the corner: 00:03 — tonight
  if (t < CUT.final) {
    const z = eio(t, CUT.stamp, Q.nol + 0.2);
    const ring = eout(t, Q.nol, Q.nol + 0.3) * (0.6 + 0.4 * bump(t, Q.malamIni2 - 0.1, Q.malamIni2 + 0.6));
    return (
      <PhoneStage t={t} from={CUT.stamp} to={CUT.final} lamp={0.6} clock={[0, 1]} screen={<PhotoViewer t={t} ring={ring} />}
        pose={focus(fr, MPHONE.bezel + SCR.w - 70, MPHONE.bezel + PHOTO_TOP + SCR.w - 46, 1.9, 0.35 + 0.65 * z)} shake={0.6}
        raka={{mood: 'terror', sweat: 1, tremble: 1, dread: 1, pale: 0.7, gaze: [0.3, 0.5]}} />
    );
  }
  // 19 · "padahal Raka belum tidur" — awake on the bed… and behind him, someone under his blanket
  if (t < CUT.end + 0.2) {
    const strike = Q.belum3 + 0.3;
    return (
      <RoomShot t={t} from={CUT.final} to={CUT.end} pose={[{x: 1220, y: 1040, s: 1.08, r: 0}, {x: 1300, y: 1060, s: 0.8, r: 0}]} lamp={0.3} clock={[0, 1]}
        sleeper={eout(t, strike - 0.02, strike + 0.12)} strikes={[strike]} punchHits={[strike]}
        raka={{mood: 'terror', pose: 'phoneUp', glow: 1, sweat: 1, tremble: 1, dread: 1, pale: 0.6, gaze: [0, 0.6]}} />
    );
  }
  return null;
};

export const Main: React.FC = () => {
  const fr = useFrame();
  const frame = useCurrentFrame();
  const t = frame / 60;
  const ready = useMerindingFonts();
  const phoneShot = (t >= CUT.morning && t < CUT.proof) || (t >= CUT.flip && t < CUT.thumb) || (t >= CUT.sent && t < CUT.final);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: MR.n0}}>
      <MerindingFonts />
      {ready && <>
        <Shot t={t} />
        <Chip t={t} from={CUT.dusk} to={CUT.sleep} text="HARI PINDAHAN…" />
        <Chip t={t} from={CUT.tonight} to={CUT.rain} text="MALAM INI…" warm={false} />
        {phoneShot && !fr.wide && <div style={{position: 'absolute', left: 0, right: 0, top: 1340, bottom: 0, pointerEvents: 'none', background: 'linear-gradient(180deg, rgba(5,6,16,0) 0%, rgba(5,6,16,0.82) 34%, rgba(5,6,16,0.9) 100%)'}} />}
        <Vignette amount={0.7} />
        <RedPulse t={t} hits={SCARE_HITS} hold={1.2} />
        <Grain t={t} />
        {[CUT.flip, CUT.full, CUT.final].map((c) => <GlitchCut key={c} t={t} at={c} />)}
        <DipBlack t={t} at={CUT.dusk} dur={0.4} />
        <DipBlack t={t} at={CUT.sleep} dur={0.5} />
        <DipBlack t={t} at={CUT.tonight} dur={0.5} />
        {t > Q.belum3 + 0.3 && t < CUT.end && (
          <Stinger t={t} at={Q.belum3 + 0.3} out={CUT.end} text="?!" x={fr.pick(330, 700)} y={fr.pick(820, 380)} size={fr.pick(150, 120)} color={MR.red} rot={-8} />
        )}
        {t < CUT.end && <SeriesHeader t={t} title="TERKIRIM DARI AKUNKU" part={1} of={3} inAt={0.1} shrinkAt={CUT.intro - 0.6} />}
        {t < CUT.end && <Caption t={t} pages={PAGES} hot={HOT} scary={SCARY}
          speakers={[{from: Q.taruh - 0.1, to: Q.ketawa - 0.05, label: 'BU RATMI'}, {from: Q.akuMasih - 0.1, to: Q.dibaca - 0.05, label: 'PESAN · AKUN RAKA'},
            {from: Q.gerbangUdah - 0.1, to: Q.padahal1 - 0.05, label: 'BIMA'}, {from: Q.kenapa - 0.1, to: Q.masuk - 0.05, label: 'PESAN · AKUN RAKA'}]}
          box={fr.wide && phoneShot ? {left: 110, width: 860, top: fr.H - 250} : undefined} />}
        <Bersambung t={t} inAt={CUT.end} series="Terkirim dari Akunku" next="Raka yang Lain" />
        {t > CUT.end + 1.2 && <div style={{position: 'absolute', left: 0, right: 0, bottom: fr.pick(330, 70), display: 'flex', justifyContent: 'center', opacity: eout(t, CUT.end + 1.2, CUT.end + 1.6)}}><FictionChip text="CERITA FIKSI · NAMA & TEMPAT KARANGAN" /></div>}
      </>}
      <SfxTrack />
      {sound.musicFile && <Audio src={staticFile(sound.musicFile)} volume={musicGain} />}
      {project.voiceoverFile && <Audio src={staticFile(project.voiceoverFile)} />}
    </AbsoluteFill>
  );
};
