import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {pagesFor, useFrame} from './styles/shared';
import {FontFaces, Grade, Kata, Sorot, camXf, drift, eio, eout, useFonts} from './styles/gelap';
import {CAPS, Kamar, SERIF, Sosok, TD, Warung} from './styles/teduh/kit';

// TEDUH reference episode — "Tempat Cerita". An ORIGINAL script written for the look; it compiles as src/Main.tsx of
// the starter once a VO of the script below is aligned into src/words.json (at() throws on a phrase that is not there).
// Built only from the TEDUH kit (src/styles/teduh/kit.tsx) + the shared dark-look helpers (src/styles/gelap.tsx).
// Portrait 1080×1920 by default; every position also has a 16:9 value (fr.pick / the wide camera in camXf).
// Sound: npm run style-sfx -- teduh, npm run style-score -- teduh src/audio-plan.json …, bed level ≈ 0.4 + auto-duck.
// Script (tags are not spoken):
//   JUDUL: Tempat Cerita
//   SUARA: Narator = perempuan, lembut, pelan
//   [softly] Kamu selalu jadi tempat cerita semua orang.
//   Yang patah hati, datang ke kamu. Yang dimarahi atasan, datang ke kamu.
//   Kamu dengarkan sampai habis. Kamu bilang, nggak apa-apa, pelan-pelan.
//   [sad] Tapi malam ini, giliran kamu yang berat.
//   Kamu buka daftar kontak. Nggak tahu harus ke siapa.
//   Padahal ada satu nama, yang dari tadi sedang mengetik.
//   [softly] Kamu kelihatan capek hari ini. Aku di depan, ya.
//   Yang kuat pun, boleh punya tempat pulang.

void [at, endOf, words, pagesFor];
const EQ = {patah: at('yang patah'), dimarahi: at('yang dimarahi'), dengar: at('kamu dengarkan'), bilang: at('kamu bilang'), tapi: at('tapi malam'), buka: at('kamu buka'), nggak: at('nggak tahu'),
  padahal: at('padahal'), mengetik: at('sedang mengetik'), capek: at('kamu kelihatan'), depan: at('aku di'), kuat: at('yang kuat'), end: endOf('tempat pulang')};
const EPAGES = pagesFor(words, 4, 22);
const KONTAK = ['Ibu', 'Bos Kantor', 'Grup Kelas', 'Dita', 'Raka'];

/** The phone held up in the dark: a contact list, then one chat. */
const Layar: React.FC<{t: number}> = ({t}) => {
  const fr = useFrame();
  const chat = t >= EQ.capek - 0.3;
  const typing = t >= EQ.padahal + 0.6;
  return (
    <div style={{position: 'absolute', left: '50%', top: fr.pick('14%', '5%'), width: 620, height: 1100, marginLeft: -310, transformOrigin: '50% 0%', borderRadius: 64, background: '#0A1412', border: '10px solid #1D2E2A', boxShadow: '0 0 160px rgba(180,230,240,0.22)', overflow: 'hidden',
      transform: `translateY(${((1 - eout(t, EQ.buka - 0.3, EQ.buka + 0.3)) * 240).toFixed(1)}px) rotate(${(drift(t, 0.2, 3) * 0.6).toFixed(2)}deg) scale(${fr.pick(1, 0.8)})`, opacity: eout(t, EQ.buka - 0.3, EQ.buka)}}>
      <div style={{padding: '70px 44px 0', fontFamily: CAPS, color: TD.cream}}>
        <div style={{fontWeight: 800, fontSize: 44, letterSpacing: 1}}>{chat ? 'Dita' : 'Kontak'}</div>
        <div style={{height: 2, background: '#1D2E2A', margin: '26px 0 10px'}} />
        {!chat && KONTAK.map((n, i) => {
          const hot = n === 'Dita' && typing;
          return (
            <div key={n} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '24px 18px', borderRadius: 24, background: hot ? 'rgba(79,227,224,0.14)' : 'transparent', opacity: eout(t, EQ.buka + i * 0.12, EQ.buka + 0.3 + i * 0.12) * (hot || !typing ? 1 : 0.4)}}>
              <div style={{width: 76, height: 76, borderRadius: 38, background: [TD.plum, TD.sand, TD.sage, TD.blue, TD.coral][i]}} />
              <div>
                <div style={{fontWeight: 700, fontSize: 38}}>{n}</div>
                <div style={{fontWeight: 500, fontSize: 28, color: hot ? TD.cyan : '#6E8A84', marginTop: 4}}>{hot ? 'sedang mengetik…' : ['kemarin', '2 hari lalu', '18.40', 'baru saja', 'minggu lalu'][i]}</div>
              </div>
            </div>
          );
        })}
        {chat && (
          <div style={{marginTop: 40}}>
            {[['Kamu kelihatan capek hari ini.', EQ.capek], ['Aku di depan, ya.', EQ.depan]].map(([s, a]) => (
              <div key={s as string} style={{display: 'inline-block', maxWidth: 480, background: '#1D3A36', borderRadius: 34, borderTopLeftRadius: 8, padding: '24px 30px', marginBottom: 20, fontWeight: 600, fontSize: 38, lineHeight: 1.25,
                opacity: eout(t, (a as number) - 0.1, (a as number) + 0.25), transform: `translateY(${((1 - eout(t, (a as number) - 0.1, (a as number) + 0.25)) * 20).toFixed(1)}px)`}}>{s}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const Episode: React.FC = () => {
  const fr = useFrame();
  const t = useCurrentFrame() / 60;
  const ready = useFonts(["800 60px 'Teduh Caps'", "italic 500 50px 'Teduh Serif'"]);
  const room = t >= EQ.tapi - 0.3;
  const phone = t >= EQ.buka - 0.3 && t < EQ.kuat - 0.3;
  const door = eio(t, EQ.depan + 0.2, EQ.kuat + 0.4);
  const shot = t < EQ.patah - 0.3 ? [800, 1060, 0.86, 0] : t < EQ.dimarahi - 0.3 ? [470, 1060, 1.5, EQ.patah - 0.3] : t < EQ.dengar - 0.3 ? [790, 1060, 1.5, EQ.dimarahi - 0.3]
    : t < EQ.tapi - 0.3 ? [1040, 1060, 1.4, EQ.dengar - 0.3] : [820 + 170 * door, 1040, 0.95, EQ.tapi - 0.3];
  const quote = eout(t, EQ.kuat + 0.2, EQ.kuat + 1.0);
  return (
    <AbsoluteFill style={{background: TD.void, overflow: 'hidden'}}>
      <FontFaces faces={[['Teduh Caps', 'Outfit-Var.ttf', '100 900'], ['Teduh Serif', 'PlayfairDisplay-Var.ttf', '400 900']]} />
      {ready && <>
        <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0}}>
          <g transform={camXf(fr.W, fr.H, shot[0], shot[1], shot[2], t, {from: shot[3], to: room ? EQ.end + 9 : shot[3] + 6, push: room ? 0.22 : 0.1, seed: Math.round(shot[3]) + 1})}>
            {room ? <Kamar t={t} door={door} visitor={eio(t, EQ.kuat - 0.2, EQ.kuat + 0.8)} /> : (
              <>
                <Warung t={t} />
                {t >= EQ.patah && t < EQ.dimarahi - 0.3 && <g transform="translate(470 880)" opacity={eout(t, EQ.patah, EQ.patah + 0.3)}><path d="M 0 30 C -70 -20 -30 -70 0 -36 C 30 -70 70 -20 0 30 Z" fill={TD.pink} /><path d="M 4 -34 L -10 -10 L 8 0 L -4 26" stroke={TD.void} strokeWidth={6} fill="none" /></g>}
                {t >= EQ.dimarahi && t < EQ.dengar - 0.3 && <g transform="translate(790 880)" opacity={eout(t, EQ.dimarahi, EQ.dimarahi + 0.3)}><rect x={-64} y={-44} width={128} height={76} rx={22} fill={TD.cream} /><path d="M -10 32 L 0 56 L 16 32 Z" fill={TD.cream} /><text x={0} y={12} textAnchor="middle" fontFamily={CAPS} fontWeight={800} fontSize={54} fill={TD.coral}>!!</text></g>}
                {t >= EQ.bilang && <g transform="translate(1110 870)" opacity={eout(t, EQ.bilang, EQ.bilang + 0.3)}><rect x={-190} y={-44} width={380} height={80} rx={26} fill={TD.cream} /><path d="M -10 36 L 0 60 L 16 36 Z" fill={TD.cream} /><text x={0} y={10} textAnchor="middle" fontFamily={CAPS} fontWeight={700} fontSize={40} fill="#1F4239">nggak apa-apa</text></g>}
              </>
            )}
          </g>
        </svg>
        <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0, filter: 'blur(22px)'}}>
          {!room ? (
            <>
              <g transform={`translate(${-20 + drift(t, 0.1, 1) * 10} ${fr.H + 140})`}><Sosok color={TD.plum} s={2.3} dark={0.25} /></g>
              {t < EQ.patah - 0.3 && <g transform={`translate(${fr.W + 40} ${fr.H + 330})`}><Sosok color={TD.sand} s={2.1} dark={0.3} /></g>}
            </>
          ) : <g transform={`translate(${-70 + drift(t, 0.1, 4) * 8} ${fr.H + 520})`}><Sosok color="#1B3440" s={2.6} dark={0.2} /></g>}
        </svg>
        {!room ? <Sorot x={fr.W / 2} y={fr.H * 0.42} rx={520} ry={620} level={0.55} /> : <Sorot x={fr.W * 0.86} y={fr.H * 0.5} rx={620} ry={760} level={0.6 * door} />}
        {phone && <div style={{position: 'absolute', inset: 0, background: 'rgba(3,8,7,0.55)', opacity: eout(t, EQ.buka - 0.3, EQ.buka + 0.2)}} />}
        {phone && <Layar t={t} />}
        <Grade grain={0.26} vignette={0.95} tint="#1C5A4E" tintAmount={0.22} lift="#20443C" liftAmount={0.1} edge="3,8,7" />
        <div style={{position: 'absolute', left: fr.pick(84, 120), top: fr.pick(250, 60), fontFamily: CAPS, fontWeight: 700, fontSize: 24, letterSpacing: 7, color: TD.sand, opacity: 0.8}}>TEMPAT CERITA</div>
        <div style={{position: 'absolute', right: fr.pick(84, 120), top: fr.pick(256, 66), width: 16, height: 16, borderRadius: 8, background: TD.lamp}} />
        {t < EQ.kuat - 0.2 && (
          <div style={{position: 'absolute', left: fr.pick(70, 300), right: fr.pick(70, 300), top: fr.pick(1400, fr.H - 230), textAlign: 'center', fontFamily: CAPS, fontWeight: 800, fontSize: fr.pick(60, 54), lineHeight: 1.14, letterSpacing: 1, color: '#FFFFFF', textTransform: 'uppercase',
            textShadow: '0 4px 0 rgba(0,0,0,0.6), 0 0 26px rgba(0,0,0,0.7)'}}>
            <Kata t={t} pages={EPAGES} hot={['cerita', 'dengarkan', 'pelan-pelan', 'nama', 'mengetik', 'depan']} seram={['berat', 'siapa', 'capek']} hotColor={TD.cyan} seramColor={TD.pink} />
          </div>
        )}
        {quote > 0.01 && (
          <div style={{position: 'absolute', left: fr.pick(110, 360), right: fr.pick(110, 360), top: fr.pick(430, 150), textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: fr.pick(56, 46), lineHeight: 1.36, color: TD.cream, opacity: quote, textShadow: '0 2px 14px rgba(0,0,0,0.8)'}}>
            Yang kuat pun boleh<br />punya <span style={{color: TD.lamp}}>tempat pulang.</span>
          </div>
        )}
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
