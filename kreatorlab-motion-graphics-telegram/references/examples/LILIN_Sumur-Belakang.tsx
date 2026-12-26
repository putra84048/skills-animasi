import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {pagesFor, useFrame} from './styles/shared';
import {camXf, eio, eout, FontFaces, Kata, lerp, noiseURL, useFonts} from './styles/gelap';
import {Lempung, LilinMood, LL, SumurMalam} from './styles/lilin/kit';

// LILIN reference episode — "Sumur Belakang · Bagian 1 dari 3". An ORIGINAL story written for the look (HOROR formula); it compiles
// as src/Main.tsx of the starter once a VO of the script below is aligned into src/words.json (at() throws otherwise).
// Built only from the LILIN kit (src/styles/lilin/kit.tsx) + src/styles/gelap.tsx. Portrait 1080×1920 by default; 16:9 works through the wide camera poses (check wide stills).
// Sound: npm run style-sfx -- lilin, npm run style-score -- lilin src/audio-plan.json …, bed ≈ 0.5 + auto-duck.
// Script (tags and NAMA: labels are not spoken):
//   JUDUL: Sumur Belakang · BAGIAN 1 dari 3
//   SUARA: Narator = perempuan, pelan, dingin
//   [whispers] Kata Ibu, habis magrib… jangan menimba di sumur belakang.
//   Nining baru sebulan tinggal di rumah Nenek.
//   Kalau haus, ambil dari gentong. Begitu pesan Ibu.
//   Malam itu gentongnya kosong.
//   Nining berdiri di pintu belakang. Sumurnya cuma sepuluh langkah.
//   Embernya… sudah di atas. Penuh. Padahal tidak ada yang menimba.
//   [nervous] Talinya bergoyang pelan. Seperti baru saja dilepas.
//   Nining mendekat. Airnya jernih. Dingin.
//   Ia minum seteguk.
//   [whispers] Lalu dari dalam sumur, terdengar suara menelan juga.
//   Dan sesuatu… ikut naik.
//   [BERSAMBUNG] Bagian 2: Yang Haus

const sound = project as {musicFile?: string | null; musicVolume?: number; musicAutomation?: Array<{frame: number; volume: number}>};
const vol = (f: number) => {
  const p = sound.musicAutomation ?? [], b = sound.musicVolume ?? 0.24;
  if (!p.length) return b;
  if (f <= p[0].frame) return p[0].volume;
  for (let i = 1; i < p.length; i++) if (f <= p[i].frame) return lerp(p[i - 1].volume, p[i].volume, (f - p[i - 1].frame) / Math.max(1, p[i].frame - p[i - 1].frame));
  return p[p.length - 1].volume;
};
const PAGES = pagesFor(words, 5, 26);
const GRAIN = noiseURL(0.5, 3, 4, 420, 2.2);
const HEAD = "'Lilin Head', 'DejaVu Sans', sans-serif", TEXT = "'Lilin Text', 'DejaVu Sans', sans-serif";

const Q = {
  jangan: at('jangan menimba'), nining: at('nining baru'), haus: at('kalau haus'), malam: at('malam itu'), kosong: at('kosong'), berdiri: at('nining berdiri'), sumurnya: at('sumurnya cuma'),
  ember: at('embernya'), penuh: at('penuh'), tali: at('talinya'), mendekat: at('nining mendekat'), airnya: at('airnya'), minum: at('ia minum'), lalu: at('lalu dari'), menelan: at('menelan'),
  dan: at('dan sesuatu'), naik: at('ikut naik'), end: endOf('ikut naik'),
};
const C = {nining: Q.nining - 0.3, haus: Q.haus - 0.3, malam: Q.malam - 0.3, berdiri: Q.berdiri - 0.3, ember: Q.ember - 0.3, tali: Q.tali - 0.3, mendekat: Q.mendekat - 0.3, minum: Q.minum - 0.3, lalu: Q.lalu - 0.3, dan: Q.dan - 0.3, end: Q.end + 1.4};

type S = {from: number; x: number; y: number; s: number; nx: number; mood: LilinMood; gaze: [number, number]};
const shotAt = (t: number): S => {
  if (t < C.nining) return {from: 0, x: 640, y: 1130, s: 0.86, nx: 1240, mood: 'tenang', gaze: [-0.6, 0]};
  if (t < C.haus) return {from: C.nining, x: 1220, y: 1250, s: 1.3, nx: 1240, mood: 'tenang', gaze: [0, 0]};
  if (t < C.malam) return {from: C.haus, x: 1330, y: 1330, s: 1.25, nx: 1180, mood: 'tenang', gaze: [0.9, 0.5]};
  if (t < C.berdiri) return {from: C.malam, x: 1380, y: 1300, s: 1.6, nx: 1180, mood: 'cemas', gaze: [0.9, 0.6]};
  if (t < C.ember) return {from: C.berdiri, x: 860, y: 1150, s: 0.8, nx: 1240, mood: 'cemas', gaze: [-1, 0]};
  if (t < C.tali) return {from: C.ember, x: 560, y: 900, s: 1.6, nx: 1240, mood: 'cemas', gaze: [-1, 0]};
  if (t < C.mendekat) return {from: C.tali, x: 560, y: 800, s: 1.9, nx: 1240, mood: 'cemas', gaze: [-1, 0]};
  if (t < C.minum) return {from: C.mendekat, x: 720, y: 1200, s: 0.95, nx: lerp(1240, 860, eio(t, Q.mendekat, Q.airnya)), mood: 'cemas', gaze: [-1, -0.2]};
  if (t < C.lalu) return {from: C.minum, x: 860, y: 1230, s: 1.5, nx: 860, mood: 'tenang', gaze: [-0.4, 0.6]};
  if (t < C.dan) return {from: C.lalu, x: 600, y: 1290, s: 1.5, nx: 900, mood: 'cemas', gaze: [-1, 0.2]};
  return {from: C.dan, x: 720, y: 1180, s: 1.0, nx: 900, mood: 'takut', gaze: [-1, -0.2]};
};

export const Main: React.FC = () => {
  const fr = useFrame();
  const frame = useCurrentFrame();
  const t = frame / 60;
  const ready = useFonts(["400 90px 'Lilin Head'", "900 60px 'Lilin Text'"]);
  const sh = shotAt(Math.min(t, C.end));
  const up = t >= C.ember ? 1 : 0;
  const title = eout(t, 0.2, 0.7) * (1 - eio(t, Q.jangan - 0.4, Q.jangan));
  const card = eout(t, C.end, C.end + 0.6);
  const red = t >= Q.naik ? 1 - eio(t, Q.naik + 0.1, Q.naik + 1.2) : 0;
  return (
    <AbsoluteFill style={{background: LL.night0, overflow: 'hidden'}}>
      <FontFaces faces={[['Lilin Head', 'LilitaOne-Regular.ttf', '400'], ['Lilin Text', 'Nunito-Var.ttf', '200 900']]} />
      {ready && <>
        <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0}}>
          <g transform={camXf(fr.W, fr.H, sh.x, sh.y, sh.s, t, {from: sh.from, to: sh.from + 5, push: 0.1, seed: Math.round(sh.from) + 1})}>
            <SumurMalam t={t} gentong ember={up} penuh={up * eout(t, Q.penuh - 0.2, Q.penuh + 0.3)} goyang={eio(t, Q.tali - 0.2, Q.tali + 0.5) * (1 - eio(t, Q.mendekat, Q.mendekat + 1.5))} rise={eio(t, Q.dan + 0.3, Q.naik + 0.6)}>
              <g transform={`translate(${sh.nx.toFixed(1)} 1640)`}><Lempung t={t} uid="nining" mood={sh.mood} gaze={sh.gaze} /></g>
            </SumurMalam>
          </g>
        </svg>
        <div style={{position: 'absolute', inset: 0, backgroundImage: GRAIN, backgroundSize: '420px', mixBlendMode: 'overlay', opacity: 0.28}} />
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 62% at 50% 46%, rgba(2,4,10,0) 40%, rgba(2,4,10,0.6) 84%, rgba(2,4,10,0.9) 100%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 560, background: 'linear-gradient(0deg, rgba(2,4,10,0.92), rgba(2,4,10,0))'}} />
        {red > 0.01 && <div style={{position: 'absolute', inset: 0, background: LL.red, mixBlendMode: 'multiply', opacity: 0.4 * red}} />}
        {title > 0.01 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: fr.pick(250, 90), textAlign: 'center', opacity: title, transform: `scale(${(0.92 + 0.08 * title).toFixed(3)})`}}>
            <div style={{fontFamily: HEAD, fontSize: fr.pick(128, 110), lineHeight: 0.95, color: LL.title, WebkitTextStroke: '12px #1A1206', paintOrder: 'stroke fill', textShadow: '0 10px 0 #1A1206'}}>SUMUR<br />BELAKANG</div>
            <div style={{fontFamily: TEXT, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: '#FFFFFF', marginTop: 18, textShadow: '0 3px 6px #000'}}>BAGIAN 1 DARI 3 · CERITA FIKSI</div>
          </div>
        )}
        {t < C.end && (
          <div style={{position: 'absolute', left: fr.pick(80, 300), right: fr.pick(80, 300), top: fr.pick(1360, fr.H - 230), textAlign: 'center', fontFamily: TEXT, fontWeight: 900, fontSize: fr.pick(60, 52), lineHeight: 1.14, color: '#FFFFFF',
            WebkitTextStroke: '9px #0A0E1A', paintOrder: 'stroke fill'}}>
            <Kata t={t} pages={PAGES} hot={['sumur', 'nining', 'gentong', 'gentongnya', 'embernya', 'talinya']} seram={['jangan', 'menelan', 'naik']} hotColor={LL.title} seramColor={LL.red} />
          </div>
        )}
        {card > 0.01 && (
          <div style={{position: 'absolute', inset: 0, background: LL.night0, opacity: card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${(1 + 0.05 * eio(t, C.end, C.end + 6)).toFixed(4)})`}}>
            <div style={{fontFamily: TEXT, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: LL.moon}}>SUMUR BELAKANG</div>
            <div style={{fontFamily: HEAD, fontSize: fr.pick(120, 110), color: LL.title, WebkitTextStroke: '12px #1A1206', paintOrder: 'stroke fill', marginTop: 10}}>BERSAMBUNG</div>
            <div style={{fontFamily: TEXT, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: LL.red, marginTop: 34}}>BAGIAN 2</div>
            <div style={{fontFamily: TEXT, fontWeight: 900, fontSize: 64, color: '#FFFFFF', marginTop: 6}}>Yang Haus</div>
            </div>
            <div style={{position: 'absolute', bottom: fr.pick(330, 70), fontFamily: TEXT, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: '#6E7890'}}>CERITA FIKSI · NAMA & TEMPAT KARANGAN</div>
          </div>
        )}
      </>}
      <SfxTrack />
      {sound.musicFile && <Audio src={staticFile(sound.musicFile)} volume={vol} />}
      {project.voiceoverFile && <Audio src={staticFile(project.voiceoverFile)} />}
    </AbsoluteFill>
  );
};
