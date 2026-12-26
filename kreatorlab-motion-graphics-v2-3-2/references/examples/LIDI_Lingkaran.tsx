import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {pagesFor, useFrame} from './styles/shared';
import {FontFaces, Grade, Sorot, camXf, drift, eio, eout, useFonts} from './styles/gelap';
import {Awan, HEAD, Jalan, LD, Lidi, TEXT} from './styles/lidi/kit';

// LIDI reference episode — "Lingkaran". An ORIGINAL script written for the look; it compiles as src/Main.tsx of
// the starter once a VO of the script below is aligned into src/words.json (at() throws on a phrase that is not there).
// Built only from the LIDI kit (src/styles/lidi/kit.tsx) + the shared dark-look helpers (src/styles/gelap.tsx).
// Portrait 1080×1920 by default; every position also has a 16:9 value (fr.pick / the wide camera in camXf).
// Sound: npm run style-sfx -- lidi, npm run style-score -- lidi src/audio-plan.json …, bed level ≈ 0.4 + auto-duck.
// Script (tags are not spoken):
//   JUDUL: Lingkaran
//   SUARA: Narator = laki-laki muda, santai, jelas
//   [curious] Dulu kamu rajin. Sebelum sering nongkrong di sini.
//   Awalnya cuma dengar, santai dulu, besok juga bisa.
//   Kamu ketawa. Besoknya, kamu ikut bilang begitu.
//   [serious] Pelan-pelan, besok itu jadi kebiasaan.
//   Bukan karena mereka jahat. Tapi kebiasaan itu menular.
//   [warm] Coba pindah duduk. Dekat orang yang sedang berusaha.
//   Sebulan lagi, lihat siapa yang berubah.

void [at, endOf, words, pagesFor];
const EQ = {sebelum: at('sebelum sering'), awal: at('awalnya'), santai: at('santai dulu'), besok: at('besok juga'), ketawa: at('kamu ketawa'), besoknya: at('besoknya'), ikut: at('ikut bilang'),
  pelan: at('pelan-pelan'), kebiasaan: at('kebiasaan'), bukan: at('bukan karena'), menular: at('menular'), coba: at('coba pindah'), dekat: at('dekat orang'), sebulan: at('sebulan lagi'), siapa: at('siapa yang'), end: endOf('berubah')};
const C2 = {dekat: EQ.awal - 0.3, tawa: EQ.ketawa - 0.3, sorot: EQ.pelan - 0.3, pindah: EQ.coba - 0.3, akhir: EQ.sebulan - 0.3};

const Balon: React.FC<{x: number; y: number; text: string; q: number; w?: number}> = ({x, y, text, q, w = 330}) => (
  <g transform={`translate(${x} ${y}) scale(${(0.7 + 0.3 * q).toFixed(3)})`} opacity={q}>
    <rect x={-w / 2} y={-52} width={w} height={104} rx={50} fill="#FFFFFF" stroke={LD.ink} strokeWidth={6} /><path d="M -20 50 L -30 84 L 14 50 Z" fill="#FFFFFF" stroke={LD.ink} strokeWidth={6} strokeLinejoin="round" /><rect x={-26} y={40} width={44} height={12} fill="#FFFFFF" />
    <text x={0} y={16} textAnchor="middle" fontFamily={TEXT} fontWeight={800} fontSize={44} fill={LD.ink}>{text}</text>
  </g>
);

const Episode: React.FC = () => {
  const fr = useFrame();
  const t = useCurrentFrame() / 60;
  const ready = useFonts(["800 54px 'Lidi Text'", "400 70px 'Lidi Head'"]);
  const stage = (t >= C2.sorot && t < C2.pindah) || t >= C2.akhir;
  const baca = t >= C2.pindah && t < C2.akhir;
  const cur = words.filter((w) => t >= w.start - 0.03).pop();
  const sentence = (() => {
    if (!cur) return [] as typeof words;
    let a = cur.i, b = cur.i;
    while (a > 0 && !/[.?!]$/.test(words[a - 1].word)) a--;
    while (b < words.length - 1 && !/[.?!]$/.test(words[b].word)) b++;
    return words.slice(a, b + 1);
  })();
  const dust = Array.from({length: 26}, (_, k) => ({x: fr.W * (0.2 + 0.6 * ((k * 0.381) % 1)) + drift(t, 0.05, k) * 30, y: (fr.H * ((k * 0.277) % 1) + t * (10 + (k % 5) * 4)) % fr.H, r: 2 + (k % 3)}));
  const last = t >= C2.akhir;
  const z = t < C2.dekat ? [800, 1130, 0.8, 0] : t < C2.tawa ? [800, 1130, 1.05, C2.dekat] : t < C2.sorot ? [800, 1100, 1.25, C2.tawa] : [800, 1130, 0.95, C2.pindah];
  return (
    <AbsoluteFill style={{background: stage ? LD.stage : '#1E2552', overflow: 'hidden'}}>
      <FontFaces faces={[['Lidi Text', 'Nunito-Var.ttf', '200 900'], ['Lidi Head', 'LilitaOne-Regular.ttf', '400']]} />
      {ready && <>
        {!stage ? (
          <>
            <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0}}>
              <g transform={camXf(fr.W, fr.H, z[0], z[1], z[2], t, {from: z[3], to: z[3] + 6, push: 0.08, seed: Math.round(z[3]) + 1})}>
                <Jalan t={t} papan={baca ? 'RUANG BACA' : 'KOPI SANTAI'} sub={baca ? '· BUKA TIAP SORE ·' : '· BUKA SAMPAI PAGI ·'} tenda={baca ? '#3E6EA8' : '#2F7E86'} />
                {baca ? (
                  <>
                    <g transform="translate(470 1560)"><Lidi t={t} warna={LD.mustard} rambut="#2A2030" mood="datar" armR={[70, 60]} seed={5} kacamata rim={0.9} bayang={1} /></g>
                    <g transform="translate(800 1560)"><Lidi t={t} mood={t > EQ.dekat + 0.6 ? 'senang' : 'datar'} seed={1} armL={[-60, 60]} armR={[60, 60]} rim={0.9} bayang={1} /></g>
                    <g transform="translate(1130 1560)"><Lidi t={t} warna={LD.teal} rambut="#7A4A2A" mood="senang" armL={[-70, 60]} seed={6} rim={0.9} bayang={1} /></g>
                    {[470, 800, 1130].map((x, k) => <rect key={x} x={x - 52} y={1296} width={104} height={74} rx={8} fill={['#C8483E', '#F1DFC2', '#5FA36A'][k]} stroke={LD.ink} strokeWidth={5} opacity={k === 1 ? eout(t, EQ.dekat, EQ.dekat + 0.4) : 1} />)}
                  </>
                ) : (
                  <>
                    <g transform="translate(470 1560)"><Lidi t={t} warna={LD.green} rambut="#3A2A20" mood="senang" armR={[120, 30 + Math.sin(t * 5) * 14]} seed={2} kacamata rim={0.9} bayang={1} /></g>
                    <g transform="translate(800 1560)"><Lidi t={t} mood={t < C2.dekat ? 'datar' : t < C2.tawa ? 'kesal' : 'senang'} seed={1} armL={[-20, 150]} armR={t > EQ.ikut ? [110, 20] : [20, 150]} rim={0.9} bayang={1} /></g>
                    <g transform="translate(1130 1560)"><Lidi t={t} warna={LD.coral} rambut="#8A5A3A" mood="senang" armL={[-120, 40 + Math.cos(t * 4) * 12]} seed={3} rim={0.9} bayang={1} /></g>
                    {t >= EQ.santai && t < C2.tawa && <Balon x={540} y={960} text="santai dulu!" q={eout(t, EQ.santai, EQ.santai + 0.25)} />}
                    {t >= EQ.besok && t < C2.tawa && <Balon x={1090} y={930} text="besok juga bisa" q={eout(t, EQ.besok, EQ.besok + 0.25)} w={400} />}
                    {t >= EQ.ikut && t < C2.sorot && <Balon x={800} y={940} text="besok aja, ah" q={eout(t, EQ.ikut, EQ.ikut + 0.25)} w={360} />}
                  </>
                )}
              </g>
            </svg>
            <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0, filter: 'blur(16px)'}}>
              <rect x={-30} y={-40} width={70} height={fr.H + 80} fill="#140E26" />
              <path d={`M ${fr.W + 60} ${fr.H * 0.02} q -260 ${40 + drift(t, 0.15, 3) * 16} -300 200 q 190 -110 300 -90 Z`} fill="#1A1230" />
              <path d={`M ${fr.W + 40} ${fr.H * 0.1} q -170 ${60 + drift(t, 0.12, 5) * 16} -190 220 q 130 -120 190 -110 Z`} fill="#231640" />
            </svg>
            <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen', background: `linear-gradient(118deg, rgba(255,190,120,0) 30%, rgba(255,190,120,${(0.1 + 0.02 * Math.sin(t * 1.3)).toFixed(3)}) 52%, rgba(255,190,120,0) 70%)`}} />
            <Sorot x={fr.W * 0.5} y={fr.H * 0.6} rx={760} ry={420} color="255,196,120" level={0.2} />
            <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'soft-light', background: baca ? 'linear-gradient(180deg, rgba(40,90,170,0.5) 0%, rgba(80,90,150,0.08) 42%, rgba(255,190,90,0.4) 100%)' : 'linear-gradient(180deg, rgba(40,60,160,0.5) 0%, rgba(120,60,140,0.08) 42%, rgba(255,150,70,0.38) 100%)'}} />
            <Grade grain={0.28} vignette={0.9} edge="14,8,30" lift="#3A2450" liftAmount={0.05} cy={54} />
          </>
        ) : (
          <>
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${LD.stage} 0%, ${LD.stageLt} 62%, #2A2622 62.2%, #15130F 100%)`}} />
            <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0}}>
              <defs><linearGradient id="ld-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF4D8" stopOpacity={0.34} /><stop offset="1" stopColor="#FFF4D8" stopOpacity={0.04} /></linearGradient></defs>
              <path d={`M ${fr.W / 2 - 120} 0 L ${fr.W / 2 - 440} ${fr.H * fr.pick(0.72, 0.84)} L ${fr.W / 2 + 440} ${fr.H * fr.pick(0.72, 0.84)} L ${fr.W / 2 + 120} 0 Z`} fill="url(#ld-cone)" />
              <ellipse cx={fr.W / 2} cy={fr.H * fr.pick(0.72, 0.84)} rx={440} ry={70} fill="#FFF4D8" opacity={0.16} />
              {dust.map((d, k) => <circle key={k} cx={d.x} cy={d.y} r={d.r} fill="#FFF4D8" opacity={0.25} />)}
              <g transform={`translate(${fr.W / 2} ${fr.H * fr.pick(0.72, 0.84)}) scale(${(fr.pick(1.25, 1.0) + 0.06 * eio(t, last ? C2.akhir : C2.sorot, last ? EQ.end + 1 : C2.pindah)).toFixed(3)})`}>
                <Lidi t={t} mood={last ? (t > EQ.siapa ? 'senang' : 'datar') : t > EQ.menular ? 'kaget' : 'sedih'} seed={1} sweat={!last && t > EQ.menular} />
              </g>
              <g transform={`translate(${fr.pick(fr.W / 2 + 40, fr.W / 2 + 420)} ${fr.H * fr.pick(0.2, 0.3)})`}>
                <Awan q={eout(t, (last ? C2.akhir : C2.sorot) + 0.4, (last ? C2.akhir : C2.sorot) + 0.9)}>
                  <text x={0} y={-22} textAnchor="middle" fontFamily={HEAD} fontSize={last ? 60 : 64} fill={last ? LD.green : t > EQ.menular ? LD.red : LD.blue}>{last ? (t > EQ.siapa ? 'KAMU.' : '30 HARI') : t > EQ.menular ? 'MENULAR' : 'BESOK'}</text>
                  <text x={0} y={24} textAnchor="middle" fontFamily={TEXT} fontWeight={800} fontSize={30} fill={LD.ink} opacity={0.6}>{last ? '' : t > EQ.menular ? '' : '× 30 hari'}</text>
                </Awan>
              </g>
            </svg>
            <Sorot x={fr.W / 2} y={fr.H * 0.5} rx={520} ry={760} color="255,236,196" level={last ? 0.6 : 0.45} />
            <Grade grain={0.28} vignette={1} edge="6,5,8" lift={last ? '#4A3A20' : '#3A3028'} liftAmount={last ? 0.2 : 0.14} />
          </>
        )}
        {cur && t < EQ.end + 0.6 && (
          <div style={{position: 'absolute', left: fr.pick(70, 300), right: fr.pick(70, 300), top: fr.pick(1420, fr.H - 210), textAlign: 'center', fontFamily: TEXT, fontWeight: 800, fontSize: fr.pick(52, 46), lineHeight: 1.3, color: '#FFFFFF',
            textShadow: '0 3px 0 rgba(0,0,0,0.45), 0 0 16px rgba(0,0,0,0.5)'}}>
            {sentence.map((w) => <span key={w.i} style={w.i === cur.i ? {background: LD.hl, color: '#10240A', borderRadius: 8, padding: '0 8px', textShadow: 'none'} : {opacity: w.i < cur.i ? 1 : 0.7}}>{w.word}{' '}</span>)}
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
