import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {pagesFor, useFrame} from './styles/shared';
import {camXf, eio, eout, FontFaces, Kata, lerp, mixHex, noiseURL, useFonts} from './styles/gelap';
import {Chip, Hitam, JelagaMood, JL, RuangKusam, Tetangga} from './styles/jelaga/kit';

// JELAGA reference episode — "Jangan Ada Nyala · Bagian 1 dari 3". An ORIGINAL story written for the look (HOROR formula); it compiles
// as src/Main.tsx of the starter once a VO of the script below is aligned into src/words.json (at() throws otherwise).
// Built only from the JELAGA kit (src/styles/jelaga/kit.tsx) + src/styles/gelap.tsx. Portrait 1080×1920 by default; 16:9 works through the wide camera poses (check wide stills).
// Sound: npm run style-sfx -- jelaga, npm run style-score -- jelaga src/audio-plan.json …, bed ≈ 0.5 + auto-duck.
// Script (tags and NAMA: labels are not spoken):
//   JUDUL: Jangan Ada Nyala · BAGIAN 1 dari 3
//   SUARA: Narator = laki-laki muda, pelan, tegang
//   [whispers] Jam sembilan malam, semua HP di kota ini berbunyi bersamaan.
//   Isinya cuma tiga kalimat. Padamkan semua lampu. Tutup semua tirai. Jangan melihat keluar.
//   Sekar pikir itu cuma uji coba.
//   Tapi satu per satu, lampu tetangga padam.
//   Sekar memanggil ibunya. Tidak ada jawaban.
//   [nervous] Ia menekan sakelar. Gelap.
//   Tinggal layar HP-nya yang masih menyala.
//   Lalu peringatan kedua masuk. Layar juga.
//   [whispers] Sekar mematikan HP-nya. Dan di jendela… ada yang berhenti. Tepat di depan rumahnya.
//   [BERSAMBUNG] Bagian 2: Yang Mencari Nyala

const sound = project as {musicFile?: string | null; musicVolume?: number; musicAutomation?: Array<{frame: number; volume: number}>};
const vol = (f: number) => {
  const p = sound.musicAutomation ?? [], b = sound.musicVolume ?? 0.24;
  if (!p.length) return b;
  if (f <= p[0].frame) return p[0].volume;
  for (let i = 1; i < p.length; i++) if (f <= p[i].frame) return lerp(p[i - 1].volume, p[i].volume, (f - p[i - 1].frame) / Math.max(1, p[i].frame - p[i - 1].frame));
  return p[p.length - 1].volume;
};
const PAGES = pagesFor(words, 5, 28);
const GRIME = noiseURL(0.012, 4, 9, 900, 2.6), GRAIN = noiseURL(0.8, 2, 2, 380, 1.8);
const HEAD = "'Jelaga Head', 'DejaVu Sans', sans-serif", TEXT = "'Jelaga Text', 'DejaVu Sans', sans-serif";

const Q = {
  berbunyi: at('berbunyi'), isinya: at('isinya'), padamkan: at('padamkan'), tutup: at('tutup semua'), janganM: at('jangan melihat'), sekar: at('sekar pikir'), uji: at('uji coba'),
  tapi: at('tapi satu'), padam: at('padam'), memanggil: at('sekar memanggil'), tidak: at('tidak ada'), menekan: at('ia menekan'), gelap: at('gelap'), tinggal: at('tinggal layar'),
  kedua: at('lalu peringatan'), layar: at('layar juga'), mematikan: at('sekar mematikan'), jendela: at('dan di jendela'), berhenti: at('ada yang berhenti'), tepat: at('tepat di'), end: endOf('depan rumahnya'),
};
const C = {kartu: Q.isinya - 0.3, sekar: Q.sekar - 0.3, tapi: Q.tapi - 0.3, panggil: Q.memanggil - 0.3, sakelar: Q.menekan - 0.3, tinggal: Q.tinggal - 0.3, kedua: Q.kedua - 0.3, mati: Q.mematikan - 0.3, jendela: Q.jendela - 0.3, end: Q.end + 1.4};

const Kartu: React.FC<{t: number; judul: string; baris: Array<[string, number]>; from: number}> = ({t, judul, baris, from}) => {
  const fr = useFrame();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: fr.pick(560, 240), opacity: eout(t, from, from + 0.3), transform: `scale(${(1 + 0.07 * Math.min(1, Math.max(0, (t - from) / 8))).toFixed(4)})`, transformOrigin: '50% 30%'}}>
      <div style={{background: `linear-gradient(180deg, ${JL.amber}, ${JL.amberDk})`, padding: '26px 60px 20px', fontFamily: HEAD, fontWeight: 600, fontSize: fr.pick(74, 64), letterSpacing: 3, color: JL.white}}>{judul}</div>
      <div style={{textAlign: 'center', fontFamily: TEXT, fontWeight: 500, fontSize: 26, color: '#B9B2A0', marginTop: 22, letterSpacing: 1}}>Siaran darurat · cerita fiksi</div>
      <div style={{textAlign: 'center', fontFamily: TEXT, fontWeight: 600, fontSize: fr.pick(58, 50), lineHeight: 1.32, color: JL.white, marginTop: 40}}>
        {baris.map(([s, a], i) => <div key={i} style={{opacity: 0.16 + 0.84 * eout(t, a - 0.1, a + 0.25), color: i === baris.length - 1 ? '#F0B0A8' : undefined}}>{s}</div>)}
      </div>
    </div>
  );
};

type S = {from: number; x: number; y: number; s: number; mood: JelagaMood; gaze: [number, number]};
const shotAt = (t: number): S => {
  if (t < C.kartu) return {from: 0, x: 860, y: 1000, s: 1.15, mood: 'tenang', gaze: [0.5, 0.9]};
  if (t < C.tapi) return {from: C.sekar, x: 760, y: 980, s: 0.86, mood: 'curiga', gaze: [0.4, 0.8]};
  if (t < C.panggil) return {from: C.tapi, x: 465, y: 790, s: 1.9, mood: 'curiga', gaze: [-1, 0]};
  if (t < C.sakelar) return {from: C.panggil, x: 1050, y: 980, s: 1.05, mood: 'curiga', gaze: [1, 0]};
  if (t < C.tinggal) return {from: C.sakelar, x: 800, y: 620, s: 1.35, mood: 'curiga', gaze: [-0.2, -1]};
  if (t < C.kedua) return {from: C.tinggal, x: 900, y: 1000, s: 1.3, mood: 'takut', gaze: [0.5, 0.9]};
  if (t < C.jendela) return {from: C.mati, x: 860, y: 980, s: 1.0, mood: 'takut', gaze: [0.5, 0.9]};
  return {from: C.jendela, x: 520, y: 880, s: 1.25, mood: 'takut', gaze: [-1, 0]};
};

export const Main: React.FC = () => {
  const fr = useFrame();
  const frame = useCurrentFrame();
  const t = frame / 60;
  const ready = useFonts(["600 60px 'Jelaga Head'", "600 50px 'Jelaga Text'"]);
  const kartu1 = t >= C.kartu && t < C.sekar, kartu2 = t >= C.kedua && t < C.mati;
  const room = !kartu1 && !kartu2 && t < C.end + 0.3;
  const sh = shotAt(t);
  const lamp = t < Q.gelap ? 1 : 0;
  const hp = t < Q.mematikan + 0.7 ? 1 : 0;
  const off = eio(t, Q.tapi, Q.padam + 0.6);
  const eyes = eio(t, Q.berhenti, Q.berhenti + 0.8);
  const card = eout(t, C.end, C.end + 0.6);
  return (
    <AbsoluteFill style={{background: JL.void, overflow: 'hidden'}}>
      <FontFaces faces={[['Jelaga Head', 'BarlowCondensed-SemiBold.ttf', '400 700'], ['Jelaga Text', 'Inter-Var.ttf', '100 900']]} />
      {ready && <>
        {room && (
          <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0}}>
            <g transform={camXf(fr.W, fr.H, sh.x, sh.y, sh.s, t, {from: sh.from, to: sh.from + 6, push: 0.09, seed: Math.round(sh.from) + 1})}>
              <RuangKusam t={t} lamp={lamp} jendela={<g><Tetangga off={off} />{eyes > 0.01 && <g transform="translate(470 1330) scale(0.78)" opacity={eyes}><Hitam t={t} bodiless rambut="pendek" gaze={[0.8, 0.3]} seed={8} /></g>}</g>}>
                {hp > 0 && lamp < 0.5 && <g><defs><radialGradient id="jl-hp"><stop offset="0" stopColor={JL.red} stopOpacity={0.34} /><stop offset="1" stopColor={JL.red} stopOpacity={0} /></radialGradient></defs><circle cx={996} cy={1230} r={330} fill="url(#jl-hp)" /></g>}
                <g transform="translate(900 1560)">
                  <Hitam t={t} mood={sh.mood} gaze={sh.gaze} dark={(1 - lamp) * (hp ? 0.3 : 0.55)} armL={[-70, -240]} armR={[96, -330]}
                    hold={<g><rect x={-30} y={-60} width={60} height={104} rx={10} fill="#141210" /><rect x={-24} y={-52} width={48} height={84} rx={4} fill={hp ? mixHex('#2A1410', JL.red, 0.85) : '#0C0B0A'} /></g>} />
                </g>
              </RuangKusam>
            </g>
          </svg>
        )}
        <div style={{position: 'absolute', inset: 0, backgroundImage: GRIME, backgroundSize: '900px', mixBlendMode: 'multiply', opacity: 0.55}} />
        <div style={{position: 'absolute', inset: 0, backgroundImage: GRAIN, backgroundSize: '380px', mixBlendMode: 'overlay', opacity: 0.4}} />
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 44%, rgba(4,3,2,0) 36%, rgba(4,3,2,0.62) 84%, rgba(4,3,2,0.92) 100%)'}} />
        {kartu1 && <Kartu t={t} from={C.kartu} judul="PERINGATAN MALAM INI" baris={[['Padamkan semua lampu.', Q.padamkan], ['Tutup semua tirai.', Q.tutup], ['Jangan melihat keluar.', Q.janganM]]} />}
        {kartu2 && <Kartu t={t} from={C.kedua} judul="PERINGATAN KEDUA" baris={[['Layar juga.', Q.layar]]} />}
        {room && t < C.jendela && (
          <div style={{position: 'absolute', right: fr.pick(60, 160), top: fr.pick(380, 170), display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10}}>
            <Chip text={t < C.kartu ? 'PUKUL 21.00' : 'LISTRIK: MENYALA'} q={eout(t, 0.5, 0.9)} />
            {t >= C.sekar && <Chip text={lamp ? 'LAMPU: MASIH NYALA' : 'LAMPU: PADAM'} red={!!lamp} q={eout(t, C.sekar + 0.4, C.sekar + 0.8)} />}
            {t >= C.tinggal && <Chip text={hp ? 'LAYAR: MASIH NYALA' : 'LAYAR: MATI'} red={!!hp} q={eout(t, C.tinggal + 0.3, C.tinggal + 0.7)} />}
          </div>
        )}
        {t < C.end && !kartu1 && !kartu2 && (
          <div style={{position: 'absolute', left: fr.pick(90, 300), right: fr.pick(90, 300), top: fr.pick(1330, fr.H - 220), textAlign: 'center', fontFamily: TEXT, fontWeight: 600, fontSize: fr.pick(52, 46), lineHeight: 1.24, color: JL.white,
            textShadow: '0 3px 3px rgba(0,0,0,0.9), 0 0 20px rgba(0,0,0,0.7)'}}>
            <Kata t={t} pages={PAGES} seram={['gelap', 'padam', 'jendela…', 'berhenti']} seramColor="#F26B5E" />
          </div>
        )}
        {t < C.end && <div style={{position: 'absolute', left: 0, right: 0, top: fr.pick(120, 40), textAlign: 'center', fontFamily: HEAD, fontWeight: 600, fontSize: 30, letterSpacing: 6, color: '#B9B2A0', opacity: 0.8}}>JANGAN ADA NYALA · BAGIAN 1 · CERITA FIKSI</div>}
        {card > 0.01 && (
          <div style={{position: 'absolute', inset: 0, background: JL.void, opacity: card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${(1 + 0.05 * eio(t, C.end, C.end + 6)).toFixed(4)})`}}>
            <div style={{alignSelf: 'stretch', background: `linear-gradient(180deg, ${JL.amber}, ${JL.amberDk})`, padding: '26px 0 20px', textAlign: 'center', fontFamily: HEAD, fontWeight: 600, fontSize: 84, letterSpacing: 10, color: JL.white}}>BERSAMBUNG</div>
            <div style={{fontFamily: HEAD, fontWeight: 600, fontSize: 34, letterSpacing: 6, color: '#B9B2A0', marginTop: 44}}>BAGIAN 2</div>
            <div style={{fontFamily: TEXT, fontWeight: 600, fontSize: 58, color: JL.white, marginTop: 8}}>Yang Mencari Nyala</div>
            <div style={{position: 'absolute', bottom: fr.pick(330, 70), fontFamily: HEAD, fontWeight: 600, fontSize: 24, letterSpacing: 5, color: '#6E685C'}}>CERITA FIKSI · NAMA & TEMPAT KARANGAN</div>
          </div>
        )}
      </>}
      <SfxTrack />
      {sound.musicFile && <Audio src={staticFile(sound.musicFile)} volume={vol} />}
      {project.voiceoverFile && <Audio src={staticFile(project.voiceoverFile)} />}
    </AbsoluteFill>
  );
};
