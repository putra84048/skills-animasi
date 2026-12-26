import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {pagesFor, useFrame} from './styles/shared';
import {FontFaces, Grade, Sorot, camXf, drift, eio, eout, srnd, useFonts} from './styles/gelap';
import {Bayang, Bingkai, CAPS, Judul, PAPER, Rim, TM} from './styles/temaram/kit';

// TEMARAM reference episode — "Anak Pertama". An ORIGINAL script written for the look; it compiles as src/Main.tsx of
// the starter once a VO of the script below is aligned into src/words.json (at() throws on a phrase that is not there).
// Built only from the TEMARAM kit (src/styles/temaram/kit.tsx) + the shared dark-look helpers (src/styles/gelap.tsx).
// Portrait 1080×1920 by default; every position also has a 16:9 value (fr.pick / the wide camera in camXf).
// Sound: npm run style-sfx -- temaram, npm run style-score -- temaram src/audio-plan.json …, bed level ≈ 0.4 + auto-duck.
// Script (tags are not spoken):
//   JUDUL: Anak Pertama
//   SUARA: Narator = laki-laki, dalam, pelan
//   [softly] Katanya, anak pertama harus kuat.
//   Nggak boleh capek. Nggak boleh mengeluh. Nggak boleh gagal.
//   Adik minta, dikasih. Orang tua butuh, diusahakan.
//   [sad] Jam dua pagi, masih memikirkan besok.
//   Tapi dengar ya.
//   [warm] Kuat itu bukan berarti nggak pernah lelah.
//   Malam ini, pulang dulu. Yang kuat juga perlu istirahat.

void [at, endOf, words, pagesFor];
const EQ = {capek: at('capek'), mengeluh: at('mengeluh'), gagal: at('gagal'), nggak: at('nggak boleh'), adik: at('adik minta'), dikasih: at('dikasih'), ortu: at('orang tua'), usaha: at('diusahakan'),
  jam: at('jam dua'), masih: at('masih memikirkan'), tapi: at('tapi dengar'), kuat: at('kuat itu'), lelah: at('lelah'), malam: at('malam ini'), pulang: at('pulang dulu'), yang: at('yang kuat'), end: endOf('istirahat')};
const CT = {merah: EQ.nggak - 0.3, beri: EQ.adik - 0.3, jam: EQ.jam - 0.3, dengar: EQ.tapi - 0.3, kuat: EQ.kuat - 0.3, pulang: EQ.malam - 0.3};

const Episode: React.FC = () => {
  const fr = useFrame();
  const t = useCurrentFrame() / 60;
  const ready = useFonts(["italic 500 44px 'Temaram Serif'", "600 120px 'Temaram Caps'"]);
  const step = t < CT.merah ? 0 : t < CT.beri ? 1 : t < CT.jam ? 2 : t < CT.dengar ? 3 : t < CT.kuat ? 4 : t < CT.pulang ? 5 : 6;
  const from = [0, CT.merah, CT.beri, CT.jam, CT.dengar, CT.kuat, CT.pulang][step];
  const rain = Array.from({length: 46}, (_, k) => ({x: srnd(k * 3.1) * fr.W, y: ((srnd(k * 5.3) * fr.H + t * (700 + srnd(k) * 400)) % (fr.H + 60)) - 30}));
  const dust = Array.from({length: 40}, (_, k) => ({x: srnd(k * 2.7) * fr.W + drift(t, 0.05, k) * 30, y: (srnd(k * 4.1) * fr.H - t * (8 + (k % 5) * 3) + fr.H * 4) % fr.H, r: 1.5 + (k % 3)}));
  const top = fr.pick(1290, fr.H * 0.34);
  const word = step === 1 ? (t < EQ.mengeluh - 0.15 ? 'CAPEK' : t < EQ.gagal - 0.15 ? 'MENGELUH' : 'GAGAL') : '';
  const wordAt = step === 1 ? (t < EQ.mengeluh - 0.15 ? EQ.capek : t < EQ.gagal - 0.15 ? EQ.mengeluh : EQ.gagal) : 0;
  const room = (clock: string, zoom: number) => (
    <g transform={camXf(fr.pick(fr.W, fr.W * 0.62), fr.H, 800, 1230, zoom, t, {from, to: from + 5, push: 0.1, seed: step + 1})}>
      <rect x={-800} y={-600} width={3200} height={3200} fill="#0B0D0E" />
      <ellipse cx={900} cy={760} rx={900} ry={700} fill="url(#tm-haze)" opacity={0.5} />
      <rect x={820} y={300} width={420} height={520} fill="url(#tm-win)" /><path d="M 1030 300 L 1030 820 M 820 560 L 1240 560" stroke="#07090A" strokeWidth={14} />
      <path d="M 820 820 L 420 1500 L 1240 1500 L 1240 820 Z" fill="#8FA0A8" opacity={0.07} />
      <rect x={-800} y={1300} width={3200} height={1400} fill="#060606" />
      <rect x={980} y={980} width={360} height={170} rx={16} fill="#1A0806" stroke="#3A1410" strokeWidth={6} />
      <text x={1160} y={1100} textAnchor="middle" fontFamily={CAPS} fontWeight={700} fontSize={104} fill={TM.red} opacity={0.75 + 0.25 * Math.sin(t * 6)}>{clock}</text>
      <Rim rim={0.8}><g transform="translate(560 1300)"><Bayang pose="duduk" /></g></Rim>
      <rect x={300} y={1300} width={520} height={60} fill={TM.ink} />
    </g>
  );
  return (
    <AbsoluteFill style={{background: TM.void, overflow: 'hidden'}}>
      <FontFaces faces={[['Temaram Serif', 'CormorantGaramond-Var.ttf', '300 700'], ['Temaram Caps', 'Cinzel-Var.ttf', '400 900']]} />
      {ready && <>
        <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="tm-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FA0A8" stopOpacity={0.5} /><stop offset="1" stopColor="#8FA0A8" stopOpacity={0.05} /></linearGradient>
            <linearGradient id="tm-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={TM.glow} stopOpacity={0.6} /><stop offset="1" stopColor={TM.glow} stopOpacity={0} /></linearGradient>
            <radialGradient id="tm-haze"><stop offset="0" stopColor={TM.hazeLt} stopOpacity={0.9} /><stop offset="1" stopColor={TM.haze} stopOpacity={0} /></radialGradient>
          </defs>
          {step === 0 && room('23:40', 0.9)}
          {step === 3 && room('02:00', 1.15)}
          {step === 1 && (
            <g transform={camXf(fr.pick(fr.W, fr.W * 0.62), fr.H, 800, 1060, 1.1, t, {from, to: from + 5, push: 0.14, seed: 2})}>
              <rect x={-800} y={-600} width={3200} height={3200} fill="#120806" />
              <ellipse cx={800} cy={800} rx={760} ry={820} fill={TM.red} opacity={0.2 + 0.06 * (word === 'GAGAL' ? 1 : 0)} />
              <Rim><g transform="translate(800 1500) scale(1.7)"><Bayang pose="berdiri" /></g></Rim>
            </g>
          )}
          {step === 2 && (
            <g transform={camXf(fr.pick(fr.W, fr.W * 0.62), fr.H, 800, 1200, 0.95, t, {from, to: from + 5, push: 0.1, seed: 3})}>
              <rect x={-800} y={-600} width={3200} height={3200} fill="#0C0A08" />
              <ellipse cx={800} cy={900} rx={900} ry={760} fill="url(#tm-haze)" opacity={0.6} />
              <rect x={-800} y={1500} width={3200} height={1200} fill="#070605" />
              <Rim rim={0.7}><g transform="translate(420 1500) scale(0.62)" opacity={eout(t, EQ.adik - 0.2, EQ.adik + 0.3)}><Bayang pose="berdiri" /></g></Rim>
              <Rim rim={0.7}><g transform="translate(1200 1500) scale(0.86)" opacity={eout(t, EQ.ortu - 0.2, EQ.ortu + 0.3)}><Bayang pose="berdiri" /></g></Rim>
              <Rim><g transform="translate(800 1500) scale(1.15)"><Bayang pose="berdiri" /></g></Rim>
              <Rim rim={0.9}><g opacity={eout(t, EQ.dikasih, EQ.dikasih + 0.4)}><rect x={540} y={1090} width={110} height={90} rx={8} fill={TM.ink} /><path d="M 595 1090 L 595 1180 M 540 1130 L 650 1130" stroke={TM.gold} strokeWidth={4} /></g></Rim>
              <Rim rim={0.9}><g opacity={eout(t, EQ.usaha, EQ.usaha + 0.4)}><rect x={950} y={1050} width={130} height={110} rx={8} fill={TM.ink} /><path d="M 1015 1050 L 1015 1160 M 950 1100 L 1080 1100" stroke={TM.gold} strokeWidth={4} /></g></Rim>
            </g>
          )}
          {step === 4 && dust.map((d, k) => <circle key={k} cx={d.x} cy={d.y} r={d.r} fill={TM.glow} opacity={0.3} />)}
          {step >= 5 && (
            <g transform={camXf(fr.pick(fr.W, fr.W * 0.62), fr.H, 800, 1320, 0.88, t, {from: CT.kuat, to: EQ.end + 1.5, push: 0.14, seed: 4})}>
              <rect x={-800} y={-600} width={3200} height={3200} fill="#0A0806" />
              <rect x={640} y={-600} width={320} height={1500} fill={TM.glow} opacity={0.5 * eout(t, CT.kuat, CT.kuat + 1)} />
              <path d="M 640 0 L 100 2000 L 1500 2000 L 960 0 Z" fill="url(#tm-shaft)" opacity={0.75 * eout(t, CT.kuat, CT.kuat + 1)} />
              <rect x={-800} y={1560} width={3200} height={1200} fill="#070605" />
              <ellipse cx={800} cy={1580} rx={560} ry={60} fill={TM.glow} opacity={0.14} />
              <Rim><g transform={`translate(800 1560) scale(${(1.2 + 0.25 * eio(t, CT.pulang, EQ.end + 1.5)).toFixed(3)})`}><Bayang pose={step === 6 ? 'jalan' : 'berdiri'} t={t} /></g></Rim>
            </g>
          )}
          {step === 1 && rain.map((r, k) => <line key={k} x1={r.x} y1={r.y} x2={r.x - 6} y2={r.y + 30} stroke={TM.cream} strokeWidth={1.5} opacity={0.22} />)}
        </svg>
        {step >= 5 && <Sorot x={fr.pick(fr.W / 2, fr.W * 0.31)} y={fr.H * 0.3} rx={420} ry={900} color="246,215,154" level={0.6} />}
        <div style={{position: 'absolute', inset: 0, backgroundImage: PAPER, backgroundSize: '800px', mixBlendMode: 'overlay', opacity: 0.4}} />
        <Grade grain={0.36} vignette={1} tint="#6A4A20" tintAmount={0.28} lift="#2A2014" liftAmount={0.16} edge="3,2,1" />
        <Bingkai />
        {step === 0 && <Judul kecil="katanya, anak pertama" besar="HARUS KUAT" q={eout(t, 1.3, 2.3)} top={top} size={fr.pick(120, 96)} />}
        {step === 1 && <Judul kecil="nggak boleh" besar={word} q={eout(t, wordAt - 0.1, wordAt + 0.35)} top={top} size={fr.pick(word === 'MENGELUH' ? 116 : 160, 110)} />}
        {step === 2 && <Judul kecil={t < EQ.ortu - 0.2 ? 'adik minta,' : 'orang tua butuh,'} besar={t < EQ.ortu - 0.2 ? 'DIKASIH' : 'DIUSAHAKAN'} q={t < EQ.ortu - 0.2 ? eout(t, EQ.dikasih - 0.1, EQ.dikasih + 0.4) : eout(t, EQ.usaha - 0.1, EQ.usaha + 0.4)} top={top} size={fr.pick(112, 92)} />}
        {step === 3 && <Judul kecil="jam dua pagi," besar="MASIH MIKIR" q={eout(t, EQ.masih - 0.1, EQ.masih + 0.5)} top={top} size={fr.pick(112, 92)} />}
        {step === 4 && <Judul kecil="tapi" besar="DENGAR YA" q={eout(t, EQ.tapi, EQ.tapi + 0.4)} top={fr.pick(820, fr.H * 0.34)} size={fr.pick(124, 100)} />}
        {step === 5 && <Judul kecil="kuat itu bukan berarti" besar="TAK PERNAH LELAH" q={eout(t, EQ.kuat + 0.6, EQ.lelah)} top={top} size={fr.pick(84, 72)} />}
        {step === 6 && <Judul kecil="malam ini," besar="PULANG DULU" q={eout(t, EQ.pulang - 0.2, EQ.pulang + 0.4)} top={top} size={fr.pick(110, 90)} sub={t > EQ.yang - 0.1 ? 'yang kuat juga perlu istirahat' : undefined} />}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: fr.pick(170, 50), display: 'flex', justifyContent: 'center', gap: 16}}>
          {[0, 1, 2, 3, 4, 5, 6].map((k) => <div key={k} style={{width: 9, height: 9, borderRadius: 5, background: TM.gold, opacity: k <= step ? 0.9 : 0.25}} />)}
        </div>
      </>}
    </AbsoluteFill>
  );
};

const sound = project as {musicFile?: string | null; musicVolume?: number; musicAutomation?: Array<{frame: number; volume: number}>};
const musicGain = (f: number) => {
  const p = sound.musicAutomation ?? [], b = sound.musicVolume ?? 0.24;
  if (!p.length) return b;
  if (f <= p[0].frame) return p[0].volume;
  for (let i = 1; i < p.length; i++) if (f <= p[i].frame) return p[i - 1].volume + (p[i].volume - p[i - 1].volume) * ((f - p[i - 1].frame) / Math.max(1, p[i].frame - p[i - 1].frame));
  return p[p.length - 1].volume;
};
export const Main: React.FC = () => (
  <AbsoluteFill>
    <Episode />
    <SfxTrack />
    {sound.musicFile && <Audio src={staticFile(sound.musicFile)} volume={musicGain} />}
    {project.voiceoverFile && <Audio src={staticFile(project.voiceoverFile)} />}
  </AbsoluteFill>
);
