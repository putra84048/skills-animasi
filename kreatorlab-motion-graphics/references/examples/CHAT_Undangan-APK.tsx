// REFERENCE DEMO (Kreatorlab Motion Graphics v1.15) — read for structure only: scenes, phone camera, word-pinned beats, SFX cues.
// Do NOT copy this story, its text or its layout into a buyer video. Written in the author's demo workspace, so a few
// imports differ from the starter: `makeCues(words)` ≈ the starter's `at()/endOf()` from src/lib/words.ts, and
// `EpisodeAudio` ≈ Main.tsx audio (musicFile + auto-duck) + <SfxTrack /> fed by src/audio-plan.json sfxCues.
// The `getInputProps()` draft switch was a workspace-only shortcut: do not copy it (the starter has --silent-draft).
// The workspace's screens.tsx is merged into the starter's `src/styles/chat/props.tsx` (PhoneShell, ChatFeed, Notif …).
// This episode is PORTRAIT only (Backdrop/ScamPanel/NewsCard/RuleCard are drawn on a 1080×1920 canvas, the phone rests at
// PHONE (130, 330)). For landscape: PhoneShell follows `phoneAnchor(useFrame())` by itself (pass the same anchor to
// toGlobal/toLocal), place the bedroom with `roomXf(roomPlace(fr), zoom, dy)`, Caption reads the frame, and every canvas
// card/x/y is placed again — see STYLES.md CHAT → Landscape.
// Brand-neutral: "Obrol" is the kit's fictional chat app, "BANK" a generic bank, the scammer and the .apk Trojan are original.
import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import wordsFile from './words.json';
import {makeCues} from '../../lib/cues';
import {CaptionPage} from '../../components/WordCaptions';
import {camera, lerp, Move, pagesFor, Pose, StyleFonts, useTime} from '../../styles/shared';
import {EpisodeAudio, Sfx} from '../../styles/audio';
import {
  BedBack, Blanket, Bubble, Caption, CH, eio, ein, eout, Expr, HEAD, kick, lidAt, lin, Pill, pop, Rani, Reveal, RoomBack, SCR, ShockMarks, squash,
  StatusBar, UI, useChatFonts, Wallpaper,
} from '../../styles/chat/kit';
import {
  BallotGlyph, BillGlyph, BoxGlyph, CheckGlyph, CrossOut, EnvelopeGlyph, FileGlyph, Finger, FlowerAvatar, FriendAvatar, GearBox, GhostCursor, HeartGlyph,
  LockGlyph, NoGlyph, Penipu, PhotoGlyph, PinGlyph, PX, RingOn, SmsIcon, BankIcon, ObrolIcon, TapRing, TicketGlyph, TrashGlyph, Trojan, TrojanHat, UnknownAvatar, XGlyph,
  BankScreen, ChatFeed, ChatInput, ContactBar, ContextMenu, DownloadBtn, FeedItem, FILE_H, FileBubble, fmtRp, GrowClip, HOME_ICON, HomeScreen, homeSlot,
  ImageBubble, LockScreen, Notif, PhoneShell, PillButton, SYS_H, textH, toGlobal, toLocal, UnknownCard,
} from '../../styles/chat/props';

// CHAT full demo — "Undangan .APK" (69.6 s). Rani, 23:00, bedroom: an unknown number with a flower avatar sends a salam and
// "Undangan Pernikahan Digital.apk". The file-detail sheet exposes the extension (not PDF, not JPG → .APK = an app), the
// install + SMS-permission trap (many hands press IZINKAN), the bank OTP SMS read by the .apk Trojan critter and carried out
// of the phone to a hooded scammer, remote control by a ghost cursor while Rani dozes off, the balance draining to Rp0,
// the Malang Rp1,4 miliar news card, the same .apk changing costumes behind a curtain, the one rule (stamp), long-press →
// Hapus → Blokir, and finally a real friend's photo invitation. All inside the kit's original chat app ("Obrol").

// ===================================================================== cues
type RawW = {word: string; start: number; end: number};
const RAW = wordsFile as unknown as RawW[] | {words: RawW[]};
const LIST = (Array.isArray(RAW) ? RAW : RAW.words).map((w, i) => ({i, word: w.word, start: w.start, end: w.end}));
const C = makeCues({method: 'chat words.json', words: LIST});
const nrm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '');
const W = (i: number, w: string) => {
  const x = LIST[i];
  if (!x || nrm(x.word) !== nrm(w)) throw new Error(`chat word ${i} is "${x?.word}", expected "${w}"`);
  return x.start;
};
export const CHAT_DURATION = C.duration + 1.2;
const T = {
  sebelas: W(1, '11'), chat: W(4, 'chat'), nomor: W(7, 'nomor'), dikenal: W(9, 'dikenal'),
  salam: W(10, 'assalamualaikum'), kami: W(11, 'kami'), hadir: W(13, 'kehadirannya'),
  terus0: W(14, 'terus'), file0: W(16, 'file'), namanya0: W(17, 'namanya'), undangan0: W(18, 'undangan'), nikah0: W(19, 'pernikahan'), digital: W(20, 'digital'),
  tapi0: W(21, 'tapi'), tunggu0: W(22, 'tunggu'), ujung: W(23, 'ujung'), pdf: W(26, 'pdf'), jpg: W(28, 'jpg'),
  tapi1: W(29, 'tapi'), titik0: W(30, 'titik'), apk0: W(31, 'apk'), apk1: W(32, 'apk'), bukan2: W(34, 'bukan'), gambar: W(35, 'gambar'), undangan1: W(36, 'undangan'),
  itu1: W(37, 'itu'), aplikasi0: W(38, 'aplikasi'),
  begitu: W(39, 'begitu'), dipasang: W(40, 'dipasang'), minta: W(42, 'minta'), izin: W(43, 'izin'), baca0: W(44, 'baca'), sms0: W(45, 'sms'),
  dan: W(46, 'dan'), banyak: W(47, 'banyak'), pencet: W(50, 'pencet'), izinkan: W(51, 'izinkan'),
  situlah: W(53, 'situlah'), masalah: W(54, 'masalahnya'),
  kode: W(55, 'kode'), otp: W(56, 'otp'), bank: W(58, 'bank'), dikirim0: W(59, 'dikirim'), sms1: W(61, 'sms'),
  aplikasi1: W(62, 'aplikasi'), diam: W(64, 'diam-diam'), baca1: W(65, 'baca'), terus1: W(66, 'terus'), kirim: W(67, 'kirim'), penipu: W(69, 'penipu'),
  ada2: W(70, 'ada'), versi: W(72, 'versi'), ngambil: W(75, 'ngambil'), alih: W(76, 'alih'), hp: W(77, 'hp'), jauh: W(79, 'jauh'),
  tinggal: W(80, 'tinggal'), tunggu1: W(81, 'tunggu'), lengah: W(83, 'lengah'), saldo: W(84, 'saldo'), pindah: W(85, 'pindah'),
  pernah0: W(86, 'pernah'), nasabah: W(88, 'nasabah'), malang: W(90, 'malang'), hilang: W(92, 'kehilangan'), n14: W(94, '1,4'), miliar: W(95, 'miliar'),
  modus: W(97, 'modusnya'), ganti: W(99, 'ganti-ganti'), baju: W(100, 'baju'), kurir: W(101, 'kurir'), tagihan0: W(103, 'tagihan'), surat: W(104, 'surat'),
  undangan2: W(107, 'undangan'), pemilu: W(109, 'pemilu'),
  jadi: W(110, 'jadi'), satu: W(112, 'satu'), aturan: W(113, 'aturan'), undangan3: W(115, 'undangan'), resi: W(116, 'resi'), tagihan1: W(117, 'tagihan'),
  nggak1: W(118, 'nggak'), apk2: W(123, 'apk'),
  file1: W(126, 'file'), apk3: W(128, 'apk'), asing: W(131, 'asing'), jangan: W(132, 'jangan'), dibuka: W(133, 'dibuka'), hapus: W(134, 'hapus'), blokir: W(136, 'blokir'),
  yang9: W(137, 'yang'), nikah1: W(139, 'nikah'), beneran: W(140, 'beneran'), pasti: W(141, 'pasti'), foto: W(143, 'foto'), bukan9: W(144, 'bukan'), aplikasi2: W(145, 'aplikasi'),
};
const END = C.duration;
const PAGES: CaptionPage[] = pagesFor(C.words, 4, 22);
const NUM = '+62 8xx-xxxx-xx17';
const OTP = '48xx91';
const bump = (t: number, a: number, b: number) => Math.sin(Math.PI * lin(t, a, b));
const press = (t: number, at: number) => bump(t, at - 0.07, at + 0.16);

// ===================================================================== scene clock (s)
const X = {
  grow0: 3.28, grow1: 3.68, // notification → chat
  sheet0: 11.22, sheet1: 11.66, // file-detail sheet up
  inst0: 20.45, inst1: 20.85, // installer slides in
  perm: T.minta - 0.06, // permission dialog
  permOut: T.izinkan + 0.2,
  home0: 26.85, home1: 27.25,
  troj0: T.aplikasi1, // icon wiggles
  run0: T.kirim - 0.08, run1: T.penipu + 0.04, // Trojan runs out to the scammer
  panel0: 33.02, panel1: 33.5, panelOut0: 37.3, panelOut1: 37.75,
  bank0: 37.66, bank1: 38.02,
  news0: 41.95, news1: 42.38, newsOut0: 46.08, newsOut1: 46.42,
  cos0: 46.12, cos1: 46.52,
  rule0: 53.12, rule1: 53.62, ruleOut0: 59.62, ruleOut1: 60.05,
  friend0: 65.3, friend1: 65.72,
  end0: 68.95, end1: 69.55,
};

// ===================================================================== cutaways (camera tilts down to Rani)
type Cut = {out: number; back: number; hit: number; expr: Expr; pre?: Expr; word?: string; wordAt?: number; rot: number; size?: number};
const CUTS: Cut[] = [
  {out: -1, back: 2.12, hit: T.chat + 0.06, expr: 'look', pre: 'sleepy', word: '23.00', wordAt: T.sebelas, rot: -4, size: 150},
  {out: 5.48, back: 6.36, hit: 5.78, expr: 'happy', word: 'KONDANGAN!', wordAt: 5.8, rot: 4, size: 112},
  {out: 10.6, back: 11.4, hit: T.tunggu0, expr: 'squint', word: 'TUNGGU…', wordAt: T.tunggu0, rot: -4},
  {out: 26.3, back: 27.72, hit: T.situlah, expr: 'shock', word: 'MASALAHNYA!', wordAt: T.masalah, rot: 4, size: 100},
  {out: 38.55, back: 40.22, hit: 38.62, expr: 'sleepy', word: 'LENGAH…', wordAt: T.lengah, rot: -4},
  {out: 68.52, back: 999, hit: 68.82, expr: 'happy', rot: 0},
];
const CUT_D = 0.4;
const cutQ = (t: number) => CUTS.reduce((m, c) => Math.max(m, (c.out < 0 ? 1 : eio(t, c.out, c.out + CUT_D)) * (1 - eio(t, c.back, c.back + CUT_D))), 0);

// ===================================================================== phone camera
const DOWN = (r: number): Partial<Pose> => ({x: 0, y: 1010, s: 0.95, r});
const UP: Partial<Pose> = {x: 0, y: 0, s: 1, r: 0};
const LEFT: Partial<Pose> = {x: -190, y: 50, s: 0.74, r: 0};
const MOVES: Move[] = [
  {from: 2.12, to: 2.6, ...UP},
  {from: 3.9, to: 5.4, s: 1.025},
  {from: 5.48, to: 5.88, ...DOWN(-5)}, {from: 6.36, to: 6.76, ...UP},
  {from: T.namanya0, to: T.namanya0 + 0.6, s: 1.08, y: -60},
  {from: 10.6, to: 11.0, ...DOWN(5)}, {from: 11.4, to: 11.8, ...UP},
  {from: 14.9, to: 16.4, s: 1.035},
  {from: 19.3, to: 19.8, s: 1},
  {from: T.dan - 0.05, to: T.dan + 0.45, s: 1.07, x: -70, y: -130},
  {from: 25.6, to: 26.1, ...UP},
  {from: 26.3, to: 26.7, ...DOWN(5)}, {from: 27.72, to: 28.12, ...UP},
  {from: 28.3, to: 31.0, s: 1.03},
  {from: X.panel0, to: X.panel1, ...LEFT},
  {from: X.panelOut0, to: X.panelOut1, ...UP},
  {from: 38.55, to: 38.95, ...DOWN(-4)}, {from: 40.22, to: 40.62, ...UP},
  {from: X.news0 - 0.05, to: X.news1, s: 0.93},
  {from: X.newsOut0, to: X.newsOut1 + 0.1, s: 1},
  {from: 47.3, to: 52.8, s: 1.045},
  {from: X.rule0 - 0.05, to: X.rule1, x: 0, y: 1560, s: 0.95, r: 6},
  {from: X.ruleOut0, to: X.ruleOut1 + 0.15, ...UP},
  {from: 62.7, to: 63.2, s: 1.05, y: -70},
  {from: X.friend0, to: X.friend1, s: 1, y: 0},
  {from: 68.52, to: 68.92, ...DOWN(4)},
  {from: X.end0, to: X.end1, y: 1150, s: 0.95, r: 3},
];
const phonePose = (t: number): Pose => {
  const p = camera(t, {x: 0, y: 1010, s: 0.95, r: 4}, MOVES);
  const k = kick(t, T.chat, 0.6) * 1.6 + kick(t, T.apk0, 0.7) * 1.4 + kick(t, T.izinkan, 0.7) * 1.2 + kick(t, T.n14, 0.7) * 0.8 + kick(t, T.blokir, 0.7) * 1.2
    + kick(t, T.aplikasi0, 0.7) * 0.9;
  return {...p, r: p.r + k};
};

// ===================================================================== small helpers
type KF = {t: number; x: number; y: number; r?: number};
const track = (t: number, kf: KF[]) => {
  if (t <= kf[0].t) return {x: kf[0].x, y: kf[0].y, r: kf[0].r ?? 0};
  for (let i = 0; i < kf.length - 1; i++) {
    const a = kf[i], b = kf[i + 1];
    if (t < b.t) {
      const q = eio(t, a.t, b.t);
      return {x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), r: lerp(a.r ?? 0, b.r ?? 0, q)};
    }
  }
  const l = kf[kf.length - 1];
  return {x: l.x, y: l.y, r: l.r ?? 0};
};
/** Yellow marker sweeping behind a word from `at`. */
const Mark: React.FC<{t: number; at: number; children: React.ReactNode; color?: string; fg?: string}> = ({t, at, children, color = CH.yellow, fg}) => {
  const q = eout(t, at - 0.04, at + 0.22);
  return (
    <span style={{position: 'relative', display: 'inline-block', color: q > 0.5 && fg ? fg : undefined}}>
      <span style={{position: 'absolute', left: -6, top: '12%', height: '80%', width: `calc(${(q * 100).toFixed(1)}% + ${(12 * q).toFixed(1)}px)`, background: color, borderRadius: 8, zIndex: 0}} />
      <span style={{position: 'relative', zIndex: 1}}>{children}</span>
    </span>
  );
};
const typingSub = (t: number, wins: Array<[number, number]>) => wins.some(([a, b]) => t >= a && t < b);

// ===================================================================== 1 · lock screen
const NOTIF_Y = 470;
const LockPart: React.FC<{t: number}> = ({t}) => {
  const q = pop(t, T.chat, 0.36);
  return (
    <LockScreen time="23:00" date="Sabtu malam">
      {q > 0.001 && (
        <div style={{position: 'absolute', left: 20, top: NOTIF_Y, transform: `translateY(${((1 - Math.min(1, q)) * -40).toFixed(1)}px) scale(${q.toFixed(4)})`, transformOrigin: '50% 0%'}}>
          <Notif icon={<ObrolIcon size={40} />} app="Obrol" avatar={<FlowerAvatar size={84} />}
            title={<Mark t={t} at={T.nomor}>{NUM}</Mark>}
            body={<span>Mengirim pesan dan <b style={{color: CH.text}}>1 file</b></span>}
            tag={<span style={{display: 'inline-block', transform: `scale(${pop(t, T.dikenal, 0.3).toFixed(4)})`, background: CH.red, color: '#FFFFFF', fontWeight: 800,
              borderRadius: 12, padding: '4px 12px', fontSize: 22}}>Tidak dikenal</span>} />
        </div>
      )}
    </LockScreen>
  );
};

// ===================================================================== 2 · the scam chat (and its return at 60 s)
const fileCardHi = (t: number) => bump(t, T.file1 - 0.05, T.file1 + 0.45);
const ScamFile: React.FC<{t: number}> = ({t}) => {
  const red = t > T.apk3 - 0.04;
  const crumpleQ = ein(t, T.hapus + 0.04, T.hapus + 0.3);
  const hi = fileCardHi(t);
  const lp = lin(t, 63.22, 63.55) * (1 - lin(t, T.hapus - 0.02, T.hapus + 0.04));
  return (
    <div style={{position: 'relative', transform: `scale(${(1 + hi * 0.05 - crumpleQ * 0.62).toFixed(4)}) rotate(${(crumpleQ * -18).toFixed(2)}deg)`, transformOrigin: '50% 50%',
      opacity: t > T.hapus + 0.3 ? 0 : 1}}>
      <FileBubble w={680} time="23:00" size="6,6 MB · APK"
        glyph={<FileGlyph size={100} ext="APK" band={red ? CH.red : '#9AA0AA'} />}
        lines={[
          <span key="a"><Mark t={t} at={T.undangan0}>Undangan</Mark> <Mark t={t} at={T.nikah0}>Pernikahan</Mark></span>,
          <Mark key="b" t={t} at={T.digital}>Digital</Mark>,
        ]}
        ext={<span style={{position: 'relative', display: 'inline-block', color: red ? '#FFFFFF' : K2.extGrey, background: red ? CH.red : 'transparent', borderRadius: 8, padding: red ? '0 6px' : 0}}>
          .apk
          <span style={{position: 'absolute', left: -14, top: -10, width: 96, height: 60}}><RingOn q={eout(t, T.apk3, T.apk3 + 0.35) * (1 - lin(t, 62.6, 62.8))} w={96} h={60} /></span>
        </span>}
        dl={<div style={{position: 'relative'}}><DownloadBtn />
          {t > T.dibuka - 0.02 && <div style={{position: 'absolute', left: -10, top: -10, transform: `scale(${pop(t, T.dibuka, 0.3).toFixed(4)})`}}><NoGlyph size={90} /></div>}
        </div>}>
        {hi > 0.01 && <div style={{position: 'absolute', inset: -10, borderRadius: 36, border: `8px solid ${CH.yellow}`, opacity: Math.min(1, hi * 2)}} />}
        {lp > 0.001 && <div style={{position: 'absolute', inset: -8, borderRadius: 34, border: `6px solid ${CH.bar}`, clipPath: `inset(0 ${((1 - lp) * 100).toFixed(1)}% 0 0)`}} />}
      </FileBubble>
    </div>
  );
};
const K2 = {extGrey: '#6B6F78'};
const SCAM_ITEMS: FeedItem[] = [
  {key: 'date', at: -1, h: 44, gap: 20, align: 'center', node: () => <Pill kind="date">HARI INI</Pill>},
  {key: 'sys', at: -1, h: SYS_H, gap: 26, align: 'center', node: (t) => (
    <UnknownCard num={NUM} hi={bump(t, T.asing - 0.05, T.asing + 0.9)} press={press(t, T.blokir)} blocked={t > T.blokir + 0.06 ? 1 : 0} />
  )},
  {key: 'salam', at: T.salam, typeAt: 3.42, h: textH(2), gap: 26, align: 'in', node: () => (
    <Bubble side="in" lines={['Assalamualaikum,', 'kami harap kehadirannya.']} time="23:00" />
  )},
  {key: 'file', at: T.file0, typeAt: T.terus0, h: FILE_H, gap: 26, align: 'in', goneAt: T.hapus, node: (t) => <ScamFile t={t} />},
  {key: 'del', at: T.hapus + 0.42, h: 44, gap: 22, align: 'center', node: () => <Pill kind="date">PESAN INI DIHAPUS</Pill>},
  {key: 'blk', at: T.blokir + 0.14, h: 52, gap: 22, align: 'center', node: () => (
    <Pill kind="warn"><LockGlyph size={30} color="#FFFFFF" body={CH.red} />Kamu memblokir nomor ini</Pill>
  )},
];
// feed px → screen px
const FEED_TOP = SCR.status + SCR.bar;
const FILE_Y = FEED_TOP + 22 + 64 + SYS_H + 26 + textH(2) + 26; // top of the file card on screen (no scroll in this chat)
const SYS_Y = FEED_TOP + 22 + 64;

const ScamChat: React.FC<{t: number}> = ({t}) => {
  const typing = typingSub(t, [[3.42, T.salam], [T.terus0, T.file0]]);
  const blocked = eio(t, T.blokir + 0.06, T.blokir + 0.36);
  // context menu + trash (delete flow)
  const menuQ = pop(t, 63.56, 0.3) * (1 - ein(t, T.hapus + 0.06, T.hapus + 0.22));
  const binQ = pop(t, T.hapus - 0.06, 0.3) * (1 - ein(t, T.hapus + 0.95, T.hapus + 1.15));
  const ballK = lin(t, T.hapus + 0.26, T.hapus + 0.62);
  const bin = {x: 640, y: 1010};
  const from = {x: 364, y: FILE_Y + 118};
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ChatFeed t={t} items={SCAM_ITEMS} />
      <ContactBar avatar={<FlowerAvatar size={80} />} title={NUM} sub={typing ? 'sedang mengetik…' : blocked > 0.5 ? 'diblokir' : 'online'} subHot={typing}
        titleHi={bump(t, T.asing - 0.05, T.asing + 0.9)} lock={pop(t, T.blokir + 0.1, 0.32)} />
      <ChatInput blocked={blocked} />
      <StatusBar time="23:00" />
      {menuQ > 0.001 && (
        <div style={{position: 'absolute', left: 300, top: FILE_Y - 372, transform: `scale(${menuQ.toFixed(4)})`, transformOrigin: '30% 100%'}}>
          <ContextMenu w={380} hot={t > 63.62 ? 3 : -1} press={press(t, T.hapus)} items={[
            {label: 'Balas', icon: <svg width={34} height={34} viewBox="0 0 34 34"><path d="M 14 8 L 4 17 L 14 26 M 5 17 L 22 17 Q 30 17 30 26" stroke={CH.text} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>},
            {label: 'Salin', icon: <svg width={34} height={34} viewBox="0 0 34 34"><rect x={10} y={4} width={18} height={22} rx={4} fill="none" stroke={CH.text} strokeWidth={4} /><rect x={5} y={10} width={18} height={22} rx={4} fill="#FFFFFF" stroke={CH.text} strokeWidth={4} /></svg>},
            {label: 'Teruskan', icon: <svg width={34} height={34} viewBox="0 0 34 34"><path d="M 20 8 L 30 17 L 20 26 M 29 17 L 12 17 Q 4 17 4 26" stroke={CH.text} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>},
            {label: 'Hapus', danger: true, icon: <TrashGlyph size={34} />},
          ]} />
        </div>
      )}
      {binQ > 0.001 && (
        <div style={{position: 'absolute', left: bin.x - 60, top: bin.y - 60, transform: `scale(${binQ.toFixed(4)})`}}>
          <TrashGlyph size={120} lid={bump(t, T.hapus + 0.3, T.hapus + 0.8)} />
        </div>
      )}
      {ballK > 0 && ballK < 1 && (() => {
        const x = lerp(from.x, bin.x, ballK), y = lerp(from.y, bin.y - 40, ballK) - Math.sin(Math.PI * ballK) * 220;
        const r = 46 * (1 - 0.3 * ballK);
        return (
          <svg width={10} height={10} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
            <g transform={`rotate(${(ballK * 300).toFixed(1)})`}>
              <path d={`M ${-r} 0 Q ${-r} ${-r} 0 ${-r} Q ${r * 0.8} ${-r * 1.05} ${r} ${-r * 0.1} Q ${r * 1.05} ${r} 0 ${r} Q ${-r * 1.1} ${r * 0.9} ${-r} 0 Z`} fill="#FFFFFF" stroke={CH.ink} strokeWidth={4} />
              <path d={`M ${-r * 0.5} ${-r * 0.3} L ${r * 0.1} ${r * 0.1} L ${r * 0.5} ${-r * 0.4} M ${-r * 0.2} ${r * 0.5} L ${r * 0.3} ${r * 0.3}`} stroke="#C9C2B4" strokeWidth={4} fill="none" strokeLinecap="round" />
            </g>
          </svg>
        );
      })()}
    </div>
  );
};

// ===================================================================== 3 · file-detail sheet (11–21 s)
const SHEET_TOP = 150;
const DetailSheet: React.FC<{t: number}> = ({t}) => {
  const q = eout(t, X.sheet0, X.sheet1);
  const red = t > T.apk0 - 0.03;
  const flip = lin(t, T.itu1 - 0.02, T.itu1 + 0.3);
  const fsx = flip < 0.5 ? Math.cos(flip * Math.PI) : -Math.cos(flip * Math.PI);
  const chipsOut = ein(t, T.tapi1, T.tapi1 + 0.28);
  const thumbQ = pop(t, T.gambar, 0.34) * (1 - ein(t, T.itu1 - 0.1, T.itu1 + 0.15));
  const appQ = pop(t, T.aplikasi0, 0.36);
  const dotQ = bump(t, T.titik0 - 0.05, T.titik0 + 0.6);
  const chip = (label: string, at: number, x: number) => {
    const cq = pop(t, at, 0.3) * (1 - chipsOut);
    if (cq <= 0.001) return null;
    return (
      <div style={{position: 'absolute', left: x, top: 650, width: 330, height: 150, transform: `scale(${cq.toFixed(4)}) translateY(${(-chipsOut * 30).toFixed(1)}px)`}}>
        <div style={{width: 330, height: 150, borderRadius: 30, border: '5px dashed #A7ACB6', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px',
          fontFamily: UI, fontWeight: 900, fontSize: 64, color: '#8A8F99', background: '#FFFFFF'}}>
          <FileGlyph size={100} ext={label} band="#A7ACB6" />{label}?
        </div>
        <div style={{position: 'absolute', left: 30, top: 16}}><CrossOut q={eout(t, at + 0.2, at + 0.5)} w={270} h={118} sw={15} /></div>
      </div>
    );
  };
  if (q <= 0.001) return null;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: CH.bezel, opacity: 0.5 * q}} />
      <div style={{position: 'absolute', left: 0, top: SHEET_TOP, width: SCR.w, height: SCR.h - SHEET_TOP + 40, background: CH.inputBg, borderRadius: '44px 44px 0 0',
        transform: `translateY(${((1 - q) * (SCR.h - SHEET_TOP + 60)).toFixed(1)}px)`}}>
        <div style={{position: 'absolute', left: SCR.w / 2 - 45, top: 18, width: 90, height: 9, borderRadius: 5, background: CH.line}} />
        <div style={{position: 'absolute', left: 56, top: 52, fontFamily: UI, fontWeight: 700, fontSize: 25, color: CH.time, letterSpacing: 3}}>DETAIL FILE</div>
        {/* icon: document → app (flip) */}
        <div style={{position: 'absolute', left: 50, top: 104, width: 220, height: 220, transform: `scaleX(${fsx.toFixed(4)})`}}>
          {flip < 0.5 ? <FileGlyph size={220} ext={red ? 'APK' : '···'} band={red ? CH.red : '#A7ACB6'} /> : <GearBox size={220} />}
        </div>
        {appQ > 0.001 && (
          <div style={{position: 'absolute', left: 300, top: 170, transform: `scale(${appQ.toFixed(4)}) rotate(-4deg)`, transformOrigin: '0% 50%'}}>
            <div style={{background: CH.red, color: '#FFFFFF', fontFamily: HEAD, fontWeight: 800, fontSize: 64, padding: '6px 28px 10px', borderRadius: 24, boxShadow: `0 6px 0 ${CH.redDark}`}}>APLIKASI</div>
          </div>
        )}
        {/* the name */}
        <div style={{position: 'absolute', left: 56, top: 350, fontFamily: UI, fontWeight: 800, fontSize: 80, lineHeight: '92px', color: CH.text, letterSpacing: -1.5}}>
          <div>Undangan</div><div>Pernikahan</div>
          <div style={{display: 'flex', alignItems: 'baseline'}}>
            Digital
            <span style={{position: 'relative', display: 'inline-block', marginLeft: red ? 14 : 2, padding: red ? '0 12px' : 0, borderRadius: 16, background: red ? CH.red : 'transparent', color: red ? '#FFFFFF' : CH.text}}>
              {dotQ > 0.01 && !red && <span style={{position: 'absolute', left: -6, top: 30, width: 44, height: 44, borderRadius: 22, background: CH.yellow, transform: `scale(${(dotQ * 1.3).toFixed(4)})`}} />}
              <span style={{position: 'relative'}}>.apk</span>
              <span style={{position: 'absolute', left: -12, top: -12, width: 200, height: 116}}><RingOn q={eout(t, T.apk0, T.apk0 + 0.4)} w={200} h={116} sw={9} color={CH.yellow} /></span>
            </span>
          </div>
        </div>
        {/* "ujungnya" pointer */}
        {(() => {
          const uq = pop(t, T.ujung, 0.32) * (1 - ein(t, T.tapi1 - 0.1, T.tapi1 + 0.15));
          if (uq <= 0.001) return null;
          return (
            <div style={{position: 'absolute', left: 470, top: 560, transform: `scale(${uq.toFixed(4)})`, transformOrigin: '0% 100%', display: 'flex', alignItems: 'center', gap: 6}}>
              <svg width={70} height={60} viewBox="0 0 70 60"><path d="M 66 10 Q 30 8 12 44 M 4 30 L 12 46 L 28 40" stroke={CH.text} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <div style={{background: CH.yellow, borderRadius: 18, padding: '6px 18px', fontFamily: UI, fontWeight: 800, fontSize: 34, color: CH.text, boxShadow: `0 4px 0 ${CH.outShadow}`, marginTop: -40}}>ujungnya?</div>
            </div>
          );
        })()}
        {chip('PDF', T.pdf, 56)}
        {chip('JPG', T.jpg, 410)}
        {/* "bukan gambar undangan" */}
        {thumbQ > 0.001 && (
          <div style={{position: 'absolute', left: 56, top: 630, display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${thumbQ.toFixed(4)})`, transformOrigin: '0% 50%'}}>
            <div style={{position: 'relative', width: 150, height: 172, borderRadius: 16, border: '5px dashed #A7ACB6', overflow: 'hidden', background: '#FFFFFF', boxSizing: 'border-box'}}>
              <div style={{position: 'absolute', left: 10, top: 10, opacity: 0.55}}><PhotoGlyph size={120} /></div>
              <div style={{position: 'absolute', left: 12, top: 22}}><CrossOut q={eout(t, T.undangan1, T.undangan1 + 0.3)} w={116} h={124} sw={12} /></div>
            </div>
            <div style={{fontFamily: UI, fontWeight: 800, fontSize: 46, color: '#8A8F99', lineHeight: 1.15}}>bukan<br />gambar</div>
          </div>
        )}
        {appQ > 0.001 && (
          <div style={{position: 'absolute', left: 56, top: 660, display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${appQ.toFixed(4)})`, transformOrigin: '0% 50%'}}>
            <GearBox size={110} />
            <div style={{fontFamily: UI, fontWeight: 800, fontSize: 44, color: CH.text, lineHeight: 1.15}}>file .apk =<br /><span style={{color: CH.red}}>pemasang aplikasi</span></div>
          </div>
        )}
        {/* meta rows */}
        <div style={{position: 'absolute', left: 32, top: 840, width: SCR.w - 64, background: '#FFFFFF', borderRadius: 28, boxShadow: `0 4px 0 ${CH.bShadow}`}}>
          {[['Ukuran', '6,6 MB'], ['Dari', NUM]].map(([k, v], i) => (
            <div key={k} style={{height: 92, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', borderTop: i ? `3px solid ${CH.paper}` : 'none',
              fontFamily: UI, fontSize: 30}}>
              <span style={{fontWeight: 600, color: CH.time}}>{k}</span><span style={{fontWeight: 800, color: CH.text}}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', left: 32, top: 1052}}><PillButton label="BUKA FILE" kind="yes" w={SCR.w - 64} h={96} /></div>
      </div>
    </>
  );
};

// ===================================================================== 4 · installer + SMS permission (20.5–26 s)
const PASANG = {x: SCR.w / 2 + 178, y: 1130};
const IZINKAN = {x: 562, y: 908};
const Installer: React.FC<{t: number}> = ({t}) => {
  const prog = lin(t, T.dipasang + 0.04, T.minta - 0.12);
  const pct = Math.min(100, Math.floor(prog * 20) * 5);
  const permQ = pop(t, X.perm, 0.36) * (1 - ein(t, X.permOut, X.permOut + 0.22));
  const smsHi = t > T.sms0 - 0.03;
  const allowP = press(t, T.izinkan);
  const wig = t > T.dan && t < T.izinkan ? Math.sin((t - T.dan) * Math.PI * 2 * 1.6) * 2.2 * eio(t, T.dan, T.dan + 0.3) : 0;
  const done = t > X.permOut + 0.05;
  return (
    <div style={{position: 'absolute', inset: 0, background: CH.inputBg}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: SCR.w, height: 176, background: CH.bar}} />
      <StatusBar time="23:02" />
      <div style={{position: 'absolute', left: 40, top: 86, fontFamily: UI, fontWeight: 800, fontSize: 34, color: '#FFFFFF'}}>Pemasang aplikasi</div>
      <div style={{position: 'absolute', left: SCR.w / 2 - 115, top: 236}}><GearBox size={230} /></div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 500, textAlign: 'center', fontFamily: UI, fontWeight: 800, fontSize: 46, lineHeight: 1.2, color: CH.text, letterSpacing: -0.8}}>
        Undangan Pernikahan<br />Digital
      </div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 640, textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: 30, color: CH.time}}>
        {done ? 'Aplikasi sudah terpasang.' : 'Pasang aplikasi ini di HP kamu?'}
      </div>
      {/* progress */}
      {t > T.dipasang && (
        <div style={{position: 'absolute', left: 96, top: 740, width: SCR.w - 192}}>
          <div style={{height: 28, borderRadius: 14, background: '#E2DCCF', overflow: 'hidden'}}>
            <div style={{width: `${(prog * 100).toFixed(2)}%`, height: '100%', background: PX.purple, borderRadius: 14}} />
          </div>
          <div style={{marginTop: 14, textAlign: 'center', fontFamily: UI, fontWeight: 800, fontSize: 30, color: prog >= 1 ? CH.green : CH.text}}>
            {prog >= 1 ? 'Terpasang ✓' : `Memasang… ${pct}%`}
          </div>
        </div>
      )}
      <div style={{position: 'absolute', left: 40, top: PASANG.y - 46, display: 'flex', gap: 32}}>
        <PillButton label="BATAL" kind="no" w={316} />
        <PillButton label={done ? 'BUKA' : 'PASANG'} kind="yes" w={316} press={press(t, T.dipasang)} />
      </div>
      {/* permission dialog */}
      {permQ > 0.001 && (
        <>
          <div style={{position: 'absolute', inset: 0, background: CH.bezel, opacity: 0.55 * Math.min(1, permQ)}} />
          <div style={{position: 'absolute', left: 40, top: 300, width: SCR.w - 80, height: 690, borderRadius: 40, background: '#FFFFFF', boxShadow: `0 8px 0 ${CH.bShadow}`,
            transform: `scale(${permQ.toFixed(4)})`, transformOrigin: '50% 60%'}}>
            <div style={{position: 'absolute', left: (SCR.w - 80) / 2 - 70, top: 44}}><SmsIcon size={140} /></div>
            <div style={{position: 'absolute', left: 44, right: 44, top: 220, textAlign: 'center', fontFamily: UI, fontWeight: 800, fontSize: 44, lineHeight: 1.22, color: CH.text, letterSpacing: -0.6}}>
              Izinkan <span style={{color: PX.purple}}>Undangan Pernikahan Digital</span> <Mark t={t} at={T.baca0}>membaca</Mark> <span style={{color: smsHi ? CH.red : CH.text}}><Mark t={t} at={T.sms0}>SMS</Mark></span> kamu?
            </div>
            <div style={{position: 'absolute', left: 44, right: 44, top: 470, textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: 28, color: CH.time}}>Termasuk semua pesan yang masuk.</div>
            <div style={{position: 'absolute', left: 36, top: IZINKAN.y - 300 - 46, display: 'flex', gap: 28}}>
              <PillButton label="TOLAK" kind="no" w={300} />
              <div style={{transform: `rotate(${wig.toFixed(2)}deg)`}}><PillButton label="IZINKAN" kind="yes" w={300} press={allowP} /></div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ===================================================================== 5 · home screen: OTP SMS + Trojan + remote cursor (27–38 s)
const APK_SLOT = homeSlot(8);
const BANK_SLOT = homeSlot(4);
const GAL_SLOT = homeSlot(3);
const DRAG_TO = homeSlot(10);
const CUR: KF[] = [
  {t: T.alih - 0.05, x: 560, y: 900}, {t: T.alih + 0.4, x: GAL_SLOT.x + 10, y: GAL_SLOT.y + 10}, {t: T.alih + 0.55, x: GAL_SLOT.x + 10, y: GAL_SLOT.y + 10},
  {t: T.jauh + 0.05, x: DRAG_TO.x + 10, y: DRAG_TO.y + 10}, {t: T.jauh + 0.18, x: DRAG_TO.x + 10, y: DRAG_TO.y + 10},
  {t: 37.55, x: BANK_SLOT.x + 12, y: BANK_SLOT.y + 8},
];
const dragQ = (t: number) => eio(t, T.alih + 0.55, T.jauh + 0.05);
const HomePart: React.FC<{t: number}> = ({t}) => {
  const notifQ = eout(t, T.kode - 0.04, T.kode + 0.34);
  const wig = t > X.troj0 && t < X.troj0 + 0.42 ? Math.sin((t - X.troj0) * Math.PI * 2 * 3) * (1 - lin(t, X.troj0, X.troj0 + 0.42)) : 0;
  const hideApk = t > X.troj0 + 0.4;
  const bannerQ = eout(t, T.ngambil - 0.05, T.ngambil + 0.3);
  const curQ = pop(t, T.alih - 0.05, 0.3);
  const cur = track(t, CUR);
  const dq = dragQ(t);
  const grab = t > T.alih + 0.5 && t < T.jauh + 0.12 ? 1 : 0;
  const gmove = {dx: (DRAG_TO.x - GAL_SLOT.x) * dq, dy: (DRAG_TO.y - GAL_SLOT.y) * dq, s: 1 + 0.12 * grab};
  const otpPop = pop(t, T.otp, 0.34);
  return (
    <HomeScreen time="23:03" t={t} hide={hideApk ? ['apk'] : []} wiggle={{apk: wig}} move={{gal: gmove}}>
      {/* remote-access banner */}
      {bannerQ > 0.001 && (
        <div style={{position: 'absolute', left: 0, top: 0, width: SCR.w, height: 120, background: CH.red, transform: `translateY(${((bannerQ - 1) * 120).toFixed(1)}px)`,
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 14, paddingBottom: 16, boxSizing: 'border-box', fontFamily: UI, fontWeight: 800, fontSize: 30, color: '#FFFFFF'}}>
          <svg width={40} height={30} viewBox="0 0 40 30"><path d="M 6 26 Q 20 4 34 26 M 12 26 Q 20 14 28 26" stroke="#FFFFFF" strokeWidth={4.5} fill="none" strokeLinecap="round" /><circle cx={20} cy={26} r={4} fill="#FFFFFF" /></svg>
          Akses jarak jauh aktif
        </div>
      )}
      {/* OTP notification */}
      {notifQ > 0.001 && t < T.ngambil + 0.3 && (
        <div style={{position: 'absolute', left: 20, top: 66, transform: `translateY(${((1 - notifQ) * -420).toFixed(1)}px)`}}>
          <Notif icon={<SmsIcon size={40} />} app="Pesan" avatar={<BankIcon size={84} />}
            title={<Mark t={t} at={T.bank}>BANK</Mark>}
            tag={<span style={{display: 'inline-block', transform: `scale(${pop(t, T.sms1, 0.3).toFixed(4)})`, background: PX.smsGreen, color: '#FFFFFF', fontWeight: 800, borderRadius: 12, padding: '4px 14px', fontSize: 22}}>SMS</span>}
            body={<span>Kode OTP Anda <span style={{display: 'inline-block', fontWeight: 900, color: CH.text, background: otpPop > 0.01 ? CH.yellow : 'transparent', borderRadius: 8, padding: '0 6px',
              transform: `scale(${(1 + 0.18 * bump(t, T.otp, T.otp + 0.4)).toFixed(4)})`}}>{OTP}</span>. <b style={{color: CH.red}}>JANGAN</b> berikan ke siapa pun.</span>} />
        </div>
      )}
      <GhostCursor x={cur.x} y={cur.y} q={curQ * (1 - lin(t, X.bank0, X.bank0 + 0.1))} press={press(t, 37.6) + press(t, T.alih + 0.52)} />
    </HomeScreen>
  );
};

// Trojan choreography (phone-local overlay coords = screen coords + bezel)
const TROJ_SCALE = 1.2;
const trojanState = (t: number, pose: Pose) => {
  const sx = APK_SLOT.x + 14, sy = APK_SLOT.y + 14 + HOME_ICON / 2 - 4;
  const read = {x: 600 + 14, y: 560 + 14};
  // run target: next to the scammer, converted from canvas to phone-local at the (static) LEFT pose
  const tgt = toLocal(pose, PANEL.trojX, PANEL.feetY);
  const kf: KF[] = [
    {t: X.troj0 + 0.4, x: sx, y: sy}, {t: T.diam - 0.05, x: sx, y: sy}, {t: T.baca1 - 0.04, x: read.x, y: read.y},
    {t: X.run0, x: read.x, y: read.y}, {t: X.run1, x: tgt.x, y: tgt.y},
  ];
  const p = track(t, kf);
  const walking = (t > T.diam - 0.05 && t < T.baca1 - 0.04) || (t > X.run0 && t < X.run1);
  const walk = walking ? (t - T.diam) * Math.PI * 2 * (t > X.run0 ? 3.2 : 2.4) : 0;
  const hop = t > X.run0 && t < X.run1 ? Math.abs(Math.sin((t - X.run0) * Math.PI * 4.5)) * 46 : 0;
  const legs = eout(t, X.troj0 + 0.4, X.troj0 + 0.7);
  const lens = eout(t, T.baca1 - 0.04, T.baca1 + 0.2) * (1 - ein(t, T.terus1, T.terus1 + 0.15));
  const carry = t > T.baca1 + 0.36 && t < T.penipu + 0.06 ? OTP : undefined;
  const look = t < T.baca1 ? Math.sin(t * 2.2) * 0.8 : t < T.terus1 ? -0.2 : 1;
  const [qx, qy] = squash(t, X.troj0 + 0.42, 0.14, 0.45);
  return {x: p.x, y: p.y, walk, hop, legs, lens, carry, look, sx: qx, sy: qy};
};

// ===================================================================== far-away scammer panel (canvas coords)
const PANEL = {x: 676, y: 520, w: 380, h: 860, feetY: 1330, penX: 910, trojX: 730};
const ScamPanel: React.FC<{t: number; pose: Pose}> = ({t, pose}) => {
  const qin = eout(t, X.panel0, X.panel1), qout = ein(t, X.panelOut0, X.panelOut1);
  if (qin <= 0.001 || qout >= 0.999) return null;
  const dx = (1 - qin) * 460 + qout * 460;
  const got = t > T.penipu + 0.04;
  const pad = t > T.versi - 0.1;
  const grin = got ? eout(t, T.penipu + 0.04, T.penipu + 0.3) : 0.2;
  const trojOn = t >= X.run1;
  const tw = trojOn ? Math.sin((t - X.run1) * 3.2) : 0;
  // signal line from the pad to the phone's right edge
  const sigQ = eout(t, T.ngambil - 0.05, T.ngambil + 0.35) * (1 - qout);
  const edge = toGlobal(pose, 14 + SCR.w - 10, 14 + 560);
  const padP = {x: PANEL.penX + dx, y: PANEL.feetY - 138 * 0.92};
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`translate(${dx.toFixed(1)} 0)`}>
          <rect x={PANEL.x + 10} y={PANEL.y + 12} width={PANEL.w} height={PANEL.h} rx={44} fill={PX.void} opacity={0.5} />
          <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={44} fill={PX.hoodDark} stroke={CH.ink} strokeWidth={5} />
          {/* far city */}
          {[[700, 960, 70, 260], [780, 1010, 60, 210], [850, 930, 80, 290], [940, 990, 70, 230], [1000, 950, 50, 270]].map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill="#232742" />
              {Array.from({length: Math.floor(h / 50)}, (_, k) => <rect key={k} x={x + 14} y={y + 18 + k * 50} width={14} height={18} fill={(i + k) % 3 ? '#2F3456' : '#E8C35A'} />)}
            </g>
          ))}
          <rect x={PANEL.x} y={1220} width={PANEL.w} height={PANEL.y + PANEL.h - 1220} fill="#20243C" />
          <rect x={PANEL.x + 24} y={PANEL.y + 26} width={160} height={52} rx={18} fill={CH.red} />
          <text x={PANEL.x + 104} y={PANEL.y + 62} textAnchor="middle" fontFamily={UI} fontWeight={900} fontSize={28} fill="#FFFFFF" letterSpacing={2}>PENIPU</text>
          <text x={PANEL.x + 26} y={PANEL.y + 116} fontFamily={UI} fontWeight={600} fontSize={24} fill="#8A8FC0">jauh di sana</text>
          <g transform={`translate(${PANEL.penX} ${PANEL.feetY}) scale(0.92)`}>
            <Penipu t={t} grin={grin} hold={pad ? 'pad' : got ? 'slip' : 'none'} slip={got ? OTP : undefined} look={pad ? -1 : 0.4} padPress={press(t, 37.6) + press(t, T.alih + 0.52)} />
          </g>
          {trojOn && (
            <g transform={`translate(${PANEL.trojX} ${PANEL.feetY}) scale(${(TROJ_SCALE * 0.62 * pose.s).toFixed(4)})`}>
              <Trojan look={1} lift={Math.max(0, tw) * 10} />
            </g>
          )}
        </g>
        {sigQ > 0.001 && (() => {
          const mx = (edge.x + padP.x) / 2, my = Math.min(edge.y, padP.y) - 160;
          const d = `M ${padP.x - 60} ${padP.y - 30} Q ${mx} ${my} ${edge.x + 6} ${edge.y}`;
          return (
            <g>
              <path d={d} stroke={CH.red} strokeWidth={7} fill="none" strokeDasharray="18 16" strokeDashoffset={(-t * 60).toFixed(1)} strokeLinecap="round" pathLength={1000}
                opacity={sigQ} />
            </g>
          );
        })()}
      </svg>
    </>
  );
};

// ===================================================================== 6 · bank app (38–46 s)
const START_BAL = 8750000;
const BANK_ROWS = [
  {at: T.saldo + 0.08, label: 'Transfer keluar', amount: '−Rp3.000.000'},
  {at: T.pindah + 0.02, label: 'Transfer keluar', amount: '−Rp3.500.000'},
  {at: T.pindah + 0.38, label: 'Transfer keluar', amount: '−Rp2.250.000'},
];
const ZERO_AT = T.pindah + 0.84;
const BankPart: React.FC<{t: number}> = ({t}) => {
  const k = lin(t, T.saldo, ZERO_AT);
  const step = Math.floor(t * 20) / 20; // ≤ 20 Hz ticker
  const kk = eio(Math.max(T.saldo, Math.min(step, ZERO_AT)), T.saldo, ZERO_AT);
  const bal = k >= 1 ? 0 : Math.round((START_BAL * (1 - kk)) / 1000) * 1000;
  return <BankScreen t={t} balance={bal} rows={BANK_ROWS} zero={lin(t, ZERO_AT, ZERO_AT + 0.4)} />;
};

// ===================================================================== news card (42–46 s, canvas)
const NewsCard: React.FC<{t: number}> = ({t}) => {
  const qin = eout(t, X.news0, X.news1), qout = ein(t, X.newsOut0, X.newsOut1);
  if (qin <= 0.001 || qout >= 0.999) return null;
  const y = 340 + (1 - qin) * 1700 - qout * 1900;
  const numQ = pop(t, T.n14, 0.4);
  return (
    <div style={{position: 'absolute', left: 70, top: y, width: 940, height: 1150, borderRadius: 48, background: '#FFFFFF', border: `5px solid ${CH.ink}`, boxSizing: 'border-box',
      boxShadow: `12px 14px 0 ${CH.bezel}`, overflow: 'hidden'}}>
      {/* illustration */}
      <svg width={930} height={420} viewBox="0 0 930 420" style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={0} width={930} height={420} fill="#2B2F5E" />
        <rect x={0} y={330} width={930} height={90} fill="#242851" />
        <g transform="translate(330 46)">
          <rect x={10} y={14} width={270} height={360} rx={36} fill="#191C40" />
          <rect x={0} y={0} width={270} height={360} rx={36} fill={CH.bezel} />
          <rect x={14} y={14} width={242} height={332} rx={26} fill={CH.paper} />
          <rect x={40} y={60} width={190} height={92} rx={18} fill="#FFFFFF" stroke={CH.ink} strokeWidth={4} />
          <rect x={56} y={76} width={44} height={60} rx={6} fill="#FFFFFF" stroke={CH.ink} strokeWidth={4} />
          <rect x={50} y={104} width={56} height={20} rx={4} fill={CH.red} />
          <rect x={114} y={86} width={96} height={12} rx={6} fill={CH.ink} />
          <rect x={114} y={108} width={60} height={12} rx={6} fill={CH.red} />
          <text x={135} y={250} textAnchor="middle" fontFamily={HEAD} fontWeight={800} fontSize={58} fill={CH.red}>Rp0</text>
        </g>
        {/* coins + bills leaving the phone */}
        {Array.from({length: 7}, (_, i) => {
          const sp = 0.55 + (i % 3) * 0.12;
          const k = (((t - X.news0) * sp + i / 7) % 1 + 1) % 1;
          const x0 = 465 + (i % 2 ? 1 : -1) * (40 + i * 18);
          const x = x0 + (i % 2 ? 1 : -1) * k * (160 + i * 20), yy = 300 + k * 260 - Math.sin(k * Math.PI) * 240;
          return i % 3 === 0
            ? <g key={i} transform={`translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(${(k * 140 + i * 30).toFixed(1)})`}><rect x={-46} y={-24} width={92} height={48} rx={6} fill="#7FC28E" stroke={CH.ink} strokeWidth={4} /><circle cx={0} cy={0} r={12} fill="#5BA56C" /></g>
            : <g key={i} transform={`translate(${x.toFixed(1)} ${yy.toFixed(1)})`}><circle r={28} fill={CH.gold} stroke={CH.ink} strokeWidth={4} /><text y={10} textAnchor="middle" fontFamily={UI} fontWeight={900} fontSize={24} fill={CH.ink}>Rp</text></g>;
        })}
        <rect x={30} y={30} width={150} height={50} rx={16} fill={CH.red} />
        <text x={105} y={65} textAnchor="middle" fontFamily={UI} fontWeight={900} fontSize={26} fill="#FFFFFF" letterSpacing={2}>BERITA</text>
      </svg>
      <div style={{position: 'absolute', left: 56, top: 456, display: 'flex', alignItems: 'center', gap: 14, transform: `scale(${pop(t, T.malang, 0.34).toFixed(4)})`, transformOrigin: '0% 50%'}}>
        <PinGlyph size={64} />
        <span style={{fontFamily: UI, fontWeight: 800, fontSize: 44, color: CH.text}}>Malang</span>
        <span style={{fontFamily: UI, fontWeight: 600, fontSize: 32, color: CH.time}}>· Jawa Timur</span>
      </div>
      <div style={{position: 'absolute', left: 56, top: 560, fontFamily: UI, fontWeight: 800, fontSize: 52, color: CH.text, letterSpacing: -1,
        opacity: t > T.nasabah - 0.05 ? 1 : 0.25}}>Nasabah <Mark t={t} at={T.hilang}>kehilangan</Mark></div>
      <div style={{position: 'absolute', left: 50, top: 636, fontFamily: HEAD, fontWeight: 800, color: CH.red, letterSpacing: -4, whiteSpace: 'nowrap',
        transform: `scale(${numQ.toFixed(4)}) rotate(${(-2 * numQ).toFixed(2)}deg)`, transformOrigin: '10% 60%', display: 'flex', alignItems: 'baseline', gap: 26}}>
        <span style={{fontSize: 190, lineHeight: 1}}>Rp1,4</span>
        <span style={{position: 'relative', fontSize: 112, lineHeight: 1}}>miliar
          <span style={{position: 'absolute', left: 4, bottom: -8, height: 14, borderRadius: 7, background: CH.yellow, width: `${(eout(t, T.miliar, T.miliar + 0.3) * 100).toFixed(1)}%`}} />
        </span>
      </div>
      <div style={{position: 'absolute', left: 56, right: 56, top: 880, fontFamily: UI, fontWeight: 600, fontSize: 34, lineHeight: 1.3, color: '#4A4E58',
        opacity: eout(t, T.hilang, T.hilang + 0.3)}}>setelah memasang file undangan nikah berakhiran <b style={{color: CH.red}}>.apk</b></div>
      <div style={{position: 'absolute', left: 56, top: 1050, fontFamily: UI, fontWeight: 600, fontSize: 26, color: CH.time}}>Sumber: Bisnis.com, 7 Juli 2023</div>
    </div>
  );
};

// ===================================================================== 7 · costume change (46–53 s, in the phone)
type Costume = {at: number; name: string; glyph: React.ReactNode; hat: TrojanHat; chip?: string};
const COSTUMES: Costume[] = [
  {at: -1, name: 'Undangan Digital', glyph: <FileGlyph size={100} ext="APK" band={CH.red} />, hat: 'none'},
  {at: T.kurir, name: 'Resi Paket', glyph: <BoxGlyph size={100} />, hat: 'kurir', chip: 'Paket'},
  {at: T.tagihan0, name: 'Tagihan', glyph: <BillGlyph size={100} />, hat: 'tagihan', chip: 'Tagihan'},
  {at: T.surat, name: 'Surat Tilang', glyph: <TicketGlyph size={100} />, hat: 'tilang', chip: 'Tilang'},
  {at: T.undangan2, name: 'Undangan PPS', glyph: <BallotGlyph size={100} />, hat: 'pps', chip: 'Pemilu'},
];
const CHIP_ICON: Record<string, (s: number) => React.ReactNode> = {
  Paket: (s) => <BoxGlyph size={s} />, Tagihan: (s) => <BillGlyph size={s} />, Tilang: (s) => <TicketGlyph size={s} />, Pemilu: (s) => <BallotGlyph size={s} />,
};
const costumeAt = (t: number) => {
  let i = 0;
  COSTUMES.forEach((c, k) => { if (c.at >= 0 && t >= c.at - 0.06) i = k; });
  return i;
};
/** Curtain cover 0..1 around each swap (closed at word − 0.06, open by word + 0.2). */
const curtainAt = (t: number) => COSTUMES.reduce((m, c) => (c.at < 0 ? m : Math.max(m, eio(t, c.at - 0.3, c.at - 0.08) * (1 - eio(t, c.at - 0.04, c.at + 0.2)))), 0);
const CostumeStage: React.FC<{t: number}> = ({t}) => {
  const i = costumeAt(t);
  const c = COSTUMES[i];
  const cv = curtainAt(t);
  const railQ = eout(t, T.ganti - 0.05, T.ganti + 0.3);
  const peek = eout(t, T.modus, T.modus + 0.4);
  const [qx, qy] = squash(t, c.at > 0 ? c.at - 0.04 : -9, 0.12, 0.45);
  const sameQ = pop(t, T.pemilu + 0.1, 0.36);
  const feet = {x: 396, y: 1020};
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: CH.paper}}><Wallpaper w={SCR.w} h={SCR.h} /></div>
      <ContactBar avatar={<UnknownAvatar size={80} />} title="Nomor tidak dikenal" sub="mengirim file" />
      <StatusBar time="23:06" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 206, display: 'flex', justifyContent: 'center', transform: `scale(${pop(t, T.modus, 0.34).toFixed(4)})`}}>
        <Pill kind="dark">MODUSNYA GANTI-GANTI BAJU</Pill>
      </div>
      {/* the file card wearing costume i */}
      <div style={{position: 'absolute', left: 46, top: 300, transform: `scale(${qx.toFixed(4)}, ${qy.toFixed(4)})`, transformOrigin: '50% 100%'}}>
        <FileBubble w={700} time="23:06" size="Ketuk untuk membuka" glyph={c.glyph} lines={[c.name]}
          ext={<span style={{color: '#FFFFFF', background: CH.red, borderRadius: 8, padding: '0 6px', marginLeft: 2}}>.apk</span>} />
      </div>
      {/* the Trojan underneath, changing hats */}
      <svg width={SCR.w} height={SCR.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <g transform={`translate(${feet.x} ${(feet.y + (1 - peek) * 300).toFixed(1)}) scale(1.3)`}>
          <Trojan hat={c.hat} look={Math.sin(t * 1.9) * 0.9} walk={0} lift={Math.max(0, Math.sin((t - 46.6) * 2.6)) * 6} sx={qx} sy={qy} />
        </g>
      </svg>
      {sameQ > 0.001 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center', transform: `scale(${sameQ.toFixed(4)}) rotate(-3deg)`}}>
          <div style={{background: CH.red, color: '#FFFFFF', fontFamily: HEAD, fontWeight: 800, fontSize: 46, padding: '8px 28px 12px', borderRadius: 22, boxShadow: `0 6px 0 ${CH.redDark}`}}>isinya tetap .APK</div>
        </div>
      )}
      {/* collected costumes */}
      <div style={{position: 'absolute', left: 24, right: 24, top: 1084, display: 'flex', justifyContent: 'space-between'}}>
        {COSTUMES.slice(1).map((cc) => {
          const on = t >= cc.at - 0.06;
          const q = on ? pop(t, cc.at, 0.3) : 1;
          return (
            <div key={cc.chip} style={{width: 176, height: 150, borderRadius: 26, background: on ? '#FFFFFF' : 'transparent', border: on ? 'none' : '4px dashed #CFC6B6', boxSizing: 'border-box',
              boxShadow: on ? `0 4px 0 ${CH.bShadow}` : 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, transform: `scale(${q.toFixed(4)})`}}>
              <div style={{opacity: on ? 1 : 0.3}}>{CHIP_ICON[cc.chip!](70)}</div>
              <div style={{fontFamily: UI, fontWeight: 800, fontSize: 26, color: on ? CH.text : '#B5AC9C'}}>{cc.chip}</div>
            </div>
          );
        })}
      </div>
      {/* curtain rail + curtain */}
      {railQ > 0.001 && (
        <svg width={SCR.w} height={SCR.h} style={{position: 'absolute', left: 0, top: 0}}>
          <g transform={`translate(0 ${((1 - railQ) * -80).toFixed(1)})`}>
            {cv > 0.001 && (() => {
              const w = SCR.w * cv;
              const folds = Math.max(2, Math.round(w / 70));
              return (
                <g>
                  <rect x={0} y={282} width={w} height={790} fill={CH.curtain} stroke={CH.ink} strokeWidth={4} />
                  {Array.from({length: folds}, (_, k) => <rect key={k} x={(k + 0.35) * (w / folds)} y={286} width={Math.max(4, w / folds * 0.26)} height={782} fill={CH.curtainFold} />)}
                  <rect x={w - 12} y={282} width={12} height={790} fill={CH.curtainFold} />
                </g>
              );
            })()}
            <rect x={-10} y={266} width={SCR.w + 20} height={18} rx={9} fill={CH.wood} stroke={CH.ink} strokeWidth={4} />
            {Array.from({length: 10}, (_, k) => <circle key={k} cx={20 + k * 80 * Math.max(0.12, cv)} cy={275} r={9} fill={CH.gold} stroke={CH.ink} strokeWidth={3} />)}
          </g>
        </svg>
      )}
    </div>
  );
};

// ===================================================================== rule card (53–60 s, canvas)
const RuleCard: React.FC<{t: number}> = ({t}) => {
  const qin = eout(t, X.rule0 + 0.05, X.rule1 + 0.1), qout = ein(t, X.ruleOut0, X.ruleOut1);
  if (qin <= 0.001 || qout >= 0.999) return null;
  const y = 330 - (1 - qin) * 1500 - qout * 1600;
  const stampK = lin(t, T.nggak1 - 0.12, T.nggak1 + 0.04);
  const stampOn = t > T.nggak1 - 0.12;
  const sScale = stampK < 1 ? lerp(1.9, 1, ein(t, T.nggak1 - 0.12, T.nggak1 + 0.04)) : 1 + 0.06 * bump(t, T.apk2, T.apk2 + 0.3) - 0.05 * bump(t, T.nggak1 + 0.04, T.nggak1 + 0.24);
  const rows: Array<{at: number; label: string; icon: React.ReactNode}> = [
    {at: T.undangan3, label: 'Undangan', icon: <EnvelopeGlyph size={104} />},
    {at: T.resi, label: 'Resi paket', icon: <BoxGlyph size={104} />},
    {at: T.tagihan1, label: 'Tagihan', icon: <BillGlyph size={104} />},
  ];
  return (
    <div style={{position: 'absolute', left: 70, top: y, width: 940, height: 1130, transform: `rotate(${(-1.5 * (1 - qin) + kick(t, T.nggak1, 0.6) * 1.2).toFixed(3)}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 48, background: '#FFFFFF', border: `5px solid ${CH.ink}`, boxShadow: `12px 14px 0 ${CH.bezel}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 250, background: CH.yellow, borderBottom: `5px solid ${CH.ink}`}} />
        <div style={{position: 'absolute', left: 56, top: 40, width: 170, height: 170, borderRadius: 85, background: '#FFFFFF', border: `6px solid ${CH.ink}`, display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: 130, color: CH.text, transform: `scale(${(0.6 + 0.4 * pop(t, T.satu, 0.4)).toFixed(4)})`}}>1</div>
        <div style={{position: 'absolute', left: 262, top: 54, fontFamily: HEAD, fontWeight: 800, fontSize: 104, lineHeight: 1, color: CH.text, letterSpacing: -2}}>ATURAN</div>
        <div style={{position: 'absolute', left: 266, top: 166, fontFamily: UI, fontWeight: 700, fontSize: 34, color: '#7A5A10'}}>cukup ingat yang ini aja</div>
        {rows.map((r, i) => {
          const q = pop(t, r.at, 0.34);
          return (
            <React.Fragment key={r.label}>
            {/* never an empty card: the row waits as a faint "ghost" (icon + label, flat 35 %) and pops to full on its word */}
            <div style={{position: 'absolute', left: 50, top: 300 + i * 190, width: 840, height: 160, borderRadius: 32, border: '5px dashed #DDD5C7', boxSizing: 'border-box',
              display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', opacity: q < 0.999 ? 0.35 : 0}}>
              {r.icon}
              <div style={{flex: 1, fontFamily: UI, fontWeight: 800, fontSize: 58, color: CH.text, letterSpacing: -1}}>{r.label}</div>
            </div>
            <div style={{position: 'absolute', left: 50, top: 300 + i * 190, width: 840, height: 160, borderRadius: 32, background: CH.inputBg, display: 'flex', alignItems: 'center',
              gap: 26, padding: '0 28px', boxSizing: 'border-box', transform: `scale(${q.toFixed(4)})`, opacity: q > 0.001 ? 1 : 0}}>
              {r.icon}
              <div style={{flex: 1, fontFamily: UI, fontWeight: 800, fontSize: 58, color: CH.text, letterSpacing: -1}}>{r.label}</div>
              <div style={{position: 'relative', fontFamily: UI, fontWeight: 900, fontSize: 40, color: CH.red, border: `5px solid ${CH.red}`, borderRadius: 18, padding: '4px 16px'}}>
                .APK
                <div style={{position: 'absolute', left: 8, top: 6}}><CrossOut q={eout(t, T.nggak1 + 0.05 + i * 0.08, T.nggak1 + 0.35 + i * 0.08)} w={100} h={46} sw={9} /></div>
              </div>
            </div>
            </React.Fragment>
          );
        })}
        <div style={{position: 'absolute', left: 56, right: 56, top: 900, display: 'flex', alignItems: 'center', gap: 22, opacity: 0.35 + 0.65 * eout(t, T.nggak1 + 0.5, T.nggak1 + 0.8)}}>
          <PhotoGlyph size={110} />
          <div style={{fontFamily: UI, fontWeight: 700, fontSize: 40, lineHeight: 1.25, color: '#4A4E58'}}>yang asli cukup dikirim<br />sebagai <b style={{color: CH.text}}>foto</b></div>
        </div>
      </div>
      {stampOn && (
        <div style={{position: 'absolute', left: 540, top: 450, width: 420, display: 'flex', justifyContent: 'center', transform: `rotate(-9deg) scale(${sScale.toFixed(4)})`,
          opacity: Math.min(1, stampK * 3)}}>
          <div style={{border: `12px solid ${CH.red}`, borderRadius: 34, padding: '8px 26px 14px', fontFamily: HEAD, fontWeight: 800, fontSize: 88, color: CH.red, letterSpacing: -2,
            background: 'rgba(255,255,255,0.88)', lineHeight: 1.05, textAlign: 'center'}}>BUKAN<br />.APK</div>
        </div>
      )}
    </div>
  );
};

// ===================================================================== 9 · the real friend (65–end)
const FRIEND_ITEMS: FeedItem[] = [
  {key: 'date', at: -1, h: 44, gap: 20, align: 'center', node: () => <Pill kind="date">HARI INI</Pill>},
  {key: 'b1', at: T.nikah1, typeAt: 65.5, h: textH(1), gap: 26, align: 'in', node: () => (
    <Bubble side="in" lines={[<span key="l" style={{display: 'inline-flex', alignItems: 'center', gap: 10}}>Raniii, aku mau nikah!! <HeartGlyph size={40} /></span>]} time="23:10" />
  )},
  {key: 'img', at: T.foto, typeAt: T.pasti - 0.1, h: 16 + 560 + 16 + 48 + 30 + 12, gap: 26, align: 'in', node: (t) => (
    <ImageBubble time="23:10" caption={<><EnvelopeGlyph size={44} />datang ya!</>}>
      {t > T.bukan9 - 0.05 && (
        <div style={{position: 'absolute', left: 18, top: 18, display: 'flex', alignItems: 'center', gap: 8, background: '#FFFFFF', borderRadius: 22, padding: '6px 16px 6px 8px',
          border: `4px solid ${CH.ink}`, transform: `scale(${pop(t, T.bukan9, 0.34).toFixed(4)})`, transformOrigin: '0% 0%', fontFamily: UI, fontWeight: 900, fontSize: 28, color: CH.text}}>
          <CheckGlyph size={40} />FOTO · JPG
        </div>
      )}
      {t > T.aplikasi2 && (
        <div style={{position: 'absolute', right: 18, bottom: 18, transform: `scale(${pop(t, T.aplikasi2 + 0.05, 0.34).toFixed(4)})`, transformOrigin: '100% 100%',
          display: 'flex', alignItems: 'center', gap: 8, background: CH.red, borderRadius: 22, padding: '6px 16px 6px 8px', fontFamily: UI, fontWeight: 900, fontSize: 26, color: '#FFFFFF'}}>
          <XGlyph size={36} />bukan .apk
        </div>
      )}
    </ImageBubble>
  )},
];
const FriendChat: React.FC<{t: number}> = ({t}) => {
  const typing = typingSub(t, [[65.5, T.nikah1], [T.pasti - 0.1, T.foto]]);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ChatFeed t={t} items={FRIEND_ITEMS} />
      <ContactBar avatar={<FriendAvatar size={80} />} title="Dita" sub={typing ? 'sedang mengetik…' : 'online'} subHot={typing} />
      <ChatInput />
      <StatusBar time="23:10" />
    </div>
  );
};

// ===================================================================== phone screen router
const NOTIF_RECT = {x: 20, y: NOTIF_Y, w: SCR.w - 40, h: 214, r: 36};
const BANK_RECT = {x: BANK_SLOT.x - 64, y: BANK_SLOT.y - 64, w: 128, h: 128, r: 24};
const slideX = (q: number) => `translateX(${((1 - q) * SCR.w).toFixed(1)}px)`;
const PhoneScreen: React.FC<{t: number}> = ({t}) => {
  const grow = eio(t, X.grow0, X.grow1);
  const inst = eio(t, X.inst0, X.inst1);
  const home = eio(t, X.home0, X.home1);
  const bank = eio(t, X.bank0, X.bank1);
  const cos = eio(t, X.cos0, X.cos1);
  const fr = eio(t, X.friend0, X.friend1);
  const scamA = t >= X.grow0 && t < X.inst1 + 0.02;
  const scamB = t >= 56 && t < X.friend1 + 0.02;
  return (
    <>
      {t < X.grow1 + 0.02 && <LockPart t={t} />}
      {(scamA || scamB) && (
        <div style={{position: 'absolute', inset: 0, transform: scamB && fr > 0 ? `translateX(${(-fr * 240).toFixed(1)}px)` : scamA && inst > 0 ? `translateX(${(-inst * 240).toFixed(1)}px)` : undefined}}>
          {scamA ? <GrowClip q={t < X.grow0 ? 0 : grow} from={NOTIF_RECT}><ScamChat t={t} /><DetailSheet t={t} /></GrowClip> : <ScamChat t={t} />}
        </div>
      )}
      {t >= X.inst0 && t < X.home1 + 0.02 && (
        <div style={{position: 'absolute', inset: 0, transform: home > 0 ? `translateX(${(-home * 240).toFixed(1)}px)` : slideX(inst)}}><Installer t={t} /></div>
      )}
      {t >= X.home0 && t < X.bank1 + 0.02 && <div style={{position: 'absolute', inset: 0, transform: slideX(home)}}><HomePart t={t} /></div>}
      {t >= X.bank0 && t < X.cos1 + 0.02 && (
        <div style={{position: 'absolute', inset: 0, transform: cos > 0 ? `translateX(${(-cos * 240).toFixed(1)}px)` : undefined}}>
          <GrowClip q={bank} from={BANK_RECT} follow><BankPart t={t} /></GrowClip>
        </div>
      )}
      {t >= X.cos0 && t < 56 && <div style={{position: 'absolute', inset: 0, transform: slideX(cos)}}><CostumeStage t={t} /></div>}
      {t >= X.friend0 && <div style={{position: 'absolute', inset: 0, transform: slideX(fr)}}><FriendChat t={t} /></div>}
    </>
  );
};

// ===================================================================== phone overlay: hands + Trojan (phone-local)
const B = 14; // bezel
const SKINS = [CH.skin, '#C98E62', '#8D5A3B'];
const SLEEVES = [CH.pj, '#3FA7A0', '#8C5BD6'];
const PhoneOverlay: React.FC<{t: number; pose: Pose}> = ({t, pose}) => {
  const out: React.ReactNode[] = [];
  // tap the notification
  if (t > 2.7 && t < 3.75) {
    const f = track(t, [{t: 2.7, x: 470, y: 1500}, {t: 3.12, x: 430 + B, y: NOTIF_Y + 120 + B}, {t: 3.3, x: 430 + B, y: NOTIF_Y + 120 + B}, {t: 3.72, x: 560, y: 1600}]);
    out.push(<Finger key="f0" x={f.x} y={f.y} rot={-8} press={press(t, 3.22)} />);
    out.push(<TapRing key="r0" x={430 + B} y={NOTIF_Y + 120 + B} k={lin(t, 3.2, 3.62)} />);
  }
  // PASANG
  if (t > 20.7 && t < 21.75) {
    const f = track(t, [{t: 20.7, x: 680, y: 1700}, {t: T.dipasang - 0.1, x: PASANG.x + B, y: PASANG.y + B}, {t: T.dipasang + 0.12, x: PASANG.x + B, y: PASANG.y + B}, {t: 21.72, x: 720, y: 1800}]);
    out.push(<Finger key="f1" x={f.x} y={f.y} rot={-10} press={press(t, T.dipasang)} />);
    out.push(<TapRing key="r1" x={PASANG.x + B} y={PASANG.y + B} k={lin(t, T.dipasang, T.dipasang + 0.4)} />);
  }
  // many hands → IZINKAN
  if (t > T.banyak - 0.1 && t < T.izinkan + 0.75) {
    const tip = {x: IZINKAN.x + B, y: IZINKAN.y + B};
    const hands = [
      {from: {x: -260, y: 1500}, at: {x: tip.x - 70, y: tip.y + 20}, rot: 34, d: 0},
      {from: {x: 1100, y: 1560}, at: {x: tip.x + 66, y: tip.y + 26}, rot: -30, d: 0.1},
      {from: {x: tip.x, y: 1800}, at: {x: tip.x, y: tip.y + 6}, rot: 0, d: 0.2},
    ];
    hands.forEach((h, i) => {
      const a0 = T.banyak - 0.1 + h.d, hover = T.pencet + 0.1 + h.d * 0.4;
      const f = track(t, [
        {t: a0, x: h.from.x, y: h.from.y}, {t: hover, x: h.at.x, y: h.at.y + 70}, {t: T.izinkan - 0.06, x: h.at.x, y: h.at.y + 50},
        {t: T.izinkan + 0.02, x: h.at.x, y: h.at.y}, {t: T.izinkan + 0.2, x: h.at.x, y: h.at.y + 20}, {t: T.izinkan + 0.72, x: h.from.x, y: h.from.y},
      ]);
      out.push(<Finger key={`h${i}`} x={f.x} y={f.y} rot={h.rot} skin={SKINS[i]} sleeve={SLEEVES[i]} press={press(t, T.izinkan)} scale={0.92} />);
    });
    out.push(<TapRing key="r2" x={tip.x} y={tip.y} k={lin(t, T.izinkan, T.izinkan + 0.45)} />);
  }
  // Trojan (until it reaches the scammer panel)
  if (t > X.troj0 + 0.38 && t < X.run1) {
    const s = trojanState(t, pose);
    out.push(
      <svg key="troj" width={10} height={10} style={{position: 'absolute', left: s.x, top: s.y - s.hop, overflow: 'visible', zIndex: 66}}>
        <g transform={`scale(${(TROJ_SCALE * (t > X.run0 ? lerp(1, 0.62, lin(t, X.run0, X.run1)) : 1)).toFixed(4)})`}>
          <Trojan walk={s.walk} look={s.look} lens={s.lens} carry={s.carry} legs={s.legs} sx={s.sx} sy={s.sy} />
        </g>
      </svg>,
    );
  }
  // delete + block flow
  if (t > T.jangan - 0.15 && t < 65.35) {
    const dl = {x: 24 + 680 - 16 - 18 - 35 + B, y: FILE_Y + 16 + 86 + B};
    const card = {x: 330 + B, y: FILE_Y + 120 + B};
    const hapus = {x: 300 + 200 + B, y: FILE_Y - 372 + 3 * 84 + 48 + B};
    const blk = {x: (SCR.w - 700) / 2 + 24 + 150 + B, y: SYS_Y + 20 + 84 + 20 + 40 + B};
    const f = track(t, [
      {t: T.jangan - 0.15, x: dl.x + 40, y: 1700}, {t: T.dibuka - 0.05, x: dl.x, y: dl.y + 40}, {t: T.dibuka + 0.12, x: dl.x + 10, y: dl.y + 120},
      {t: 63.18, x: card.x, y: card.y}, {t: 63.6, x: card.x, y: card.y}, {t: T.hapus - 0.06, x: hapus.x, y: hapus.y}, {t: T.hapus + 0.1, x: hapus.x, y: hapus.y},
      {t: T.blokir - 0.1, x: blk.x, y: blk.y}, {t: T.blokir + 0.14, x: blk.x, y: blk.y}, {t: 65.3, x: blk.x + 120, y: 1700},
    ]);
    const lp = lin(t, 63.22, 63.55) * (1 - lin(t, 63.56, 63.6));
    out.push(<Finger key="fd" x={f.x} y={f.y} rot={-12} press={press(t, T.hapus) + press(t, T.blokir) + lp * 0.6} />);
    out.push(<TapRing key="rd1" x={hapus.x} y={hapus.y} k={lin(t, T.hapus, T.hapus + 0.4)} color={CH.red} />);
    out.push(<TapRing key="rd2" x={blk.x} y={blk.y} k={lin(t, T.blokir, T.blokir + 0.4)} color={CH.red} />);
  }
  return <>{out}</>;
};

// ===================================================================== backdrop (bedroom + Rani)
const Backdrop: React.FC<{t: number; extraDim: number}> = ({t, extraDim}) => {
  const c = cutQ(t);
  const endY = 150 * eio(t, X.end0, X.end1);
  const sR = 1 + 0.12 * c, sF = 1 + 0.24 * c;
  const ty = 880 - 46 * c + endY;
  const xf = (s: number) => `translate(540 ${ty.toFixed(2)}) scale(${s.toFixed(4)}) translate(-540 -880)`;
  let expr: Expr = 'look';
  let sx = 1, sy = 1, lift = 0, tilt = 0, marks = 0, hearts = 0, quest = 0, zz = 0, yawn = 0, lidX = 0;
  for (const cu of CUTS) {
    if (t >= cu.out - 0.1 && t < cu.back + CUT_D + 0.1) {
      expr = t >= cu.hit ? cu.expr : cu.pre ?? 'look';
      const ant = eio(t, cu.hit - 0.14, cu.hit) * (1 - eout(t, cu.hit, cu.hit + 0.08));
      const [qx, qy] = squash(t, cu.hit, -0.09, 0.5);
      sx = (1 + ant * 0.035) * qx;
      sy = (1 - ant * 0.05) * qy;
      if (cu.expr === 'shock') {
        lift = 30 * eout(t, cu.hit, cu.hit + 0.14) - 10 * ant;
        tilt = -3 * eout(t, cu.hit, cu.hit + 0.2);
        marks = pop(t, cu.hit + 0.04, 0.3);
      } else if (cu.expr === 'happy') {
        lift = 16 * eout(t, cu.hit, cu.hit + 0.16);
        tilt = 3 * eout(t, cu.hit, cu.hit + 0.3);
        hearts = pop(t, cu.hit + 0.06, 0.36);
      } else if (cu.expr === 'squint') {
        tilt = -5 * eout(t, cu.hit, cu.hit + 0.25);
        quest = pop(t, cu.hit + 0.05, 0.32);
      } else if (cu.expr === 'look' && cu.pre === 'sleepy') {
        lift = 20 * eout(t, cu.hit, cu.hit + 0.12) * (1 - eio(t, cu.hit + 0.3, cu.hit + 0.7)) - 8 * ant;
      } else if (cu.expr === 'sleepy') {
        yawn = bump(t, T.tunggu1 - 0.1, T.lengah - 0.15);
        lidX = eio(t, T.lengah - 0.08, T.lengah + 0.2);
        tilt = 8 * eio(t, T.lengah - 0.05, T.lengah + 0.45);
        lift = -12 * eio(t, T.lengah - 0.05, T.lengah + 0.45);
        zz = lin(t, T.lengah + 0.15, T.lengah + 0.5);
      }
    }
  }
  const sleepyStart = t < T.chat ? 0.25 : 0;
  const lid = Math.max(lidAt(t, [0.9, 4.6, 6.0, 11.1, 27.3, 39.0, 68.9, 70.2]), lidX, sleepyStart);
  // vibration arcs around her phone (first cutaway)
  const vib = t > T.chat - 0.02 && t < T.chat + 0.75 ? 1 - lin(t, T.chat + 0.45, T.chat + 0.75) : 0;
  const vw = Math.sin((t - T.chat) * Math.PI * 2 * 5) * 5;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={xf(sR)}><RoomBack clock /></g>
      <g transform={xf(sF)}>
        <BedBack />
        <g transform="translate(540 880)">
          <Rani t={t} expr={expr} lid={lid} sx={sx} sy={sy} lift={lift} tilt={tilt} lookDown={1} badge="" yawn={yawn} />
          <g transform={`translate(0 ${(-lift).toFixed(1)})`}>
            <ShockMarks q={marks} />
            {hearts > 0.001 && [[-210, -150, -14], [214, -120, 12], [190, -250, 6]].map(([x, y, r], i) => (
              <g key={i} transform={`translate(${x} ${(y - Math.sin(t * 2 + i) * 8).toFixed(1)}) rotate(${r}) scale(${(hearts * (0.8 + i * 0.12)).toFixed(4)})`}>
                <path d="M 0 30 Q -40 4 -38 -16 Q -36 -34 -18 -34 Q -6 -34 0 -22 Q 6 -34 18 -34 Q 36 -34 38 -16 Q 40 4 0 30 Z" fill={CH.red} stroke={CH.ink} strokeWidth={5} />
              </g>
            ))}
            {quest > 0.001 && (
              <g transform={`translate(210 -200) scale(${quest.toFixed(4)}) rotate(10)`}>
                <text x={0} y={0} textAnchor="middle" fontFamily={HEAD} fontWeight={800} fontSize={150} fill={CH.yellow} stroke={CH.bezel} strokeWidth={10} paintOrder="stroke">?</text>
              </g>
            )}
            {zz > 0.001 && ['Z', 'z', 'Z'].map((z, i) => {
              const k = Math.max(0, zz * 1.4 - i * 0.2);
              if (k <= 0) return null;
              return <text key={i} x={180 + i * 54} y={(-160 - i * 70 - Math.sin(t * 2 + i) * 6).toFixed(1)} fontFamily={HEAD} fontWeight={800} fontSize={70 + i * 16}
                fill="#FFFFFF" stroke={CH.bezel} strokeWidth={8} paintOrder="stroke" opacity={Math.min(1, k)}>{z}</text>;
            })}
            {vib > 0.001 && [-1, 1].map((s) => (
              <g key={s} transform={`translate(${s * (118 + vw)} 460)`} opacity={vib}>
                {[0, 1].map((k) => <path key={k} d={`M ${s * (k * 26)} -46 Q ${s * (k * 26 + 22)} 0 ${s * (k * 26)} 46`} stroke={CH.yellow} strokeWidth={9} fill="none" strokeLinecap="round" />)}
              </g>
            ))}
          </g>
        </g>
        <Blanket />
      </g>
      <rect x={0} y={0} width={1080} height={1920} fill={CH.bezel} opacity={Math.min(0.8, 0.42 * (1 - c) + extraDim).toFixed(3)} />
    </svg>
  );
};

// ===================================================================== end card (69–70.8 s)
const EndCard: React.FC<{t: number}> = ({t}) => {
  const q1 = pop(t, X.end0 + 0.1, 0.4), q2 = pop(t, X.end0 + 0.32, 0.36), q3 = pop(t, X.end0 + 0.48, 0.36);
  if (q1 <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 64, right: 64, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 100, lineHeight: 1, color: '#FFFFFF', letterSpacing: -2, WebkitTextStroke: `8px ${CH.bezel}`, paintOrder: 'stroke fill',
        textShadow: `0 9px 0 ${CH.bezel}`, transform: `scale(${q1.toFixed(4)}) rotate(-2deg)`}}>UNDANGAN ASLI</div>
      <div style={{display: 'flex', gap: 22}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, background: '#FFFFFF', border: `5px solid ${CH.ink}`, borderRadius: 30, padding: '10px 26px 10px 14px',
          boxShadow: `0 7px 0 ${CH.bezel}`, transform: `scale(${q2.toFixed(4)})`, fontFamily: HEAD, fontWeight: 800, fontSize: 58, color: CH.text}}>
          <PhotoGlyph size={78} />FOTO<CheckGlyph size={56} />
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, background: CH.red, border: `5px solid ${CH.ink}`, borderRadius: 30, padding: '10px 26px 10px 14px',
          boxShadow: `0 7px 0 ${CH.bezel}`, transform: `scale(${q3.toFixed(4)}) rotate(2deg)`, fontFamily: HEAD, fontWeight: 800, fontSize: 58, color: '#FFFFFF'}}>
          <GearBox size={74} />.APK<XGlyph size={56} bg={CH.redDark} />
        </div>
      </div>
    </div>
  );
};

// ===================================================================== episode
export const UndanganApkEpisode: React.FC = () => {
  const {t} = useTime();
  useChatFonts();
  const draft = (getInputProps() as {draftNoAudio?: boolean}).draftNoAudio === true;
  const pose = phonePose(t);
  const newsDim = eio(t, X.news0, X.news1) * (1 - eio(t, X.newsOut0, X.newsOut1));
  const ruleDim = eio(t, X.rule0, X.rule1) * (1 - eio(t, X.ruleOut0, X.ruleOut1));
  return (
    <AbsoluteFill style={{background: CH.wall, overflow: 'hidden'}}>
      <StyleFonts />
      {!draft && <EpisodeAudio vo="audio/vo/chat.mp3" words={C.words} music="audio/music/chat.wav" bed={0.4} duck={0.14} sfx={CHAT_SFX} />}
      <Backdrop t={t} extraDim={0.3 * ruleDim + 0.25 * newsDim} />
      <ScamPanel t={t} pose={pose} />
      {CUTS.filter((c) => c.word).map((c) => (
        <Reveal key={c.word} t={t} at={c.wordAt!} out={c.back - 0.04} text={c.word!} x={540} y={410} rot={c.rot} size={c.size ?? 120} />
      ))}
      <PhoneShell pose={pose} screen={<PhoneScreen t={t} />} overlay={<PhoneOverlay t={t} pose={pose} />} dim={0.45 * newsDim} />
      <NewsCard t={t} />
      <RuleCard t={t} />
      <EndCard t={t} />
      <Caption t={t} pages={PAGES} />
    </AbsoluteFill>
  );
};

// ===================================================================== SFX (audio/sfx/chat/<name>.wav)
const s = (t: number, name: string, vol = 0.4): Sfx => ({t: Math.max(0, t), src: `audio/sfx/chat/${name}.wav`, vol});
export const CHAT_SFX: Sfx[] = [
  s(T.chat - 0.02, 'vibrate', 0.5), s(2.12, 'whoosh', 0.22), s(3.22, 'tap', 0.4), s(T.salam, 'notif', 0.42),
  s(5.48, 'whoosh', 0.22), s(T.file0, 'file', 0.5), s(10.6, 'whoosh', 0.26), s(X.sheet0, 'whoosh', 0.24),
  s(T.pdf + 0.2, 'stamp', 0.22), s(T.jpg + 0.2, 'stamp', 0.22), s(T.apk0, 'alert', 0.4), s(T.gambar, 'tap', 0.25), s(T.itu1, 'whoosh', 0.25), s(T.aplikasi0, 'dong', 0.35),
  s(T.dipasang, 'tap', 0.4), s(T.dipasang + 0.06, 'install', 0.36), s(X.perm, 'alert', 0.28), s(T.banyak, 'whoosh', 0.26), s(T.izinkan, 'tap', 0.55),
  s(26.3, 'whoosh', 0.24), s(T.masalah, 'alert', 0.3), s(T.kode, 'notif', 0.45),
  s(X.troj0 + 0.4, 'sneak', 0.42), s(T.diam, 'sneak', 0.4), s(X.run0, 'whoosh', 0.3), s(T.penipu + 0.04, 'file', 0.4),
  s(T.ngambil, 'alert', 0.32), s(T.alih + 0.52, 'tap', 0.3), s(37.6, 'tap', 0.35),
  s(38.55, 'whoosh', 0.22), s(T.saldo, 'drain', 0.5), s(X.news0, 'whoosh', 0.28), s(T.n14, 'dong', 0.45),
  s(X.cos0, 'whoosh', 0.24), s(T.kurir - 0.22, 'whoosh', 0.2), s(T.kurir, 'file', 0.34), s(T.tagihan0, 'file', 0.34), s(T.surat, 'file', 0.34), s(T.undangan2, 'file', 0.34),
  s(X.rule0, 'whoosh', 0.28), s(T.satu, 'tap', 0.3), s(T.nggak1, 'stamp', 0.55),
  s(X.ruleOut0, 'whoosh', 0.24), s(T.dibuka, 'alert', 0.3), s(T.hapus, 'tap', 0.38), s(T.hapus + 0.3, 'trash', 0.48), s(T.blokir, 'lock', 0.5),
  s(X.friend0, 'whoosh', 0.22), s(T.nikah1, 'notif', 0.4), s(T.foto, 'notif', 0.38), s(68.52, 'whoosh', 0.22), s(X.end0 + 0.1, 'dong', 0.4),
];
void END;
