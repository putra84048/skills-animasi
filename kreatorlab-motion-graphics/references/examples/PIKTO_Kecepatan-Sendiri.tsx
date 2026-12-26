import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {pagesFor, useFrame} from './styles/shared';
import {FontFaces, Grade, Kata, eio, eout, lerp, lin, useFonts} from './styles/gelap';
import {Orang, PK, TEXT} from './styles/pikto/kit';

// PIKTO reference episode — "Kecepatan Sendiri". An ORIGINAL script written for the look; it compiles as src/Main.tsx of
// the starter once a VO of the script below is aligned into src/words.json (at() throws on a phrase that is not there).
// Built only from the PIKTO kit (src/styles/pikto/kit.tsx) + the shared dark-look helpers (src/styles/gelap.tsx).
// Portrait 1080×1920 by default; every position also has a 16:9 value (fr.pick / the wide camera in camXf).
// Sound: npm run style-sfx -- pikto, npm run style-score -- pikto src/audio-plan.json …, bed level ≈ 0.4 + auto-duck.
// Script (tags are not spoken):
//   JUDUL: Kecepatan Sendiri
//   SUARA: Narator = laki-laki muda, pelan, lembut
//   [calm] Kita sibuk membandingkan.
//   Dia sudah di sana. Dia sudah punya itu.
//   Sampai lupa, kita juga sedang naik.
//   Satu anak tangga. Lalu satu lagi.
//   [softly] Garis akhirnya sama. Waktunya saja yang beda.
//   Lambat, tetap sampai.

void [at, endOf, words, pagesFor];
const EQ = {dia1: at('dia sudah'), sana: at('di sana'), dia2: at('dia sudah', 1), punya: at('punya itu'), sampai: at('sampai lupa'), naik: at('sedang naik'), satu: at('satu anak'), lagi: at('satu lagi'),
  garis: at('garis akhirnya'), waktu: at('waktunya'), lambat: at('lambat'), tetap: at('tetap sampai'), end: endOf('tetap sampai')};
const EPAGES = pagesFor(words, 4, 24);

const Episode: React.FC = () => {
  const fr = useFrame();
  const t = useCurrentFrame() / 60;
  const ready = useFonts(["800 60px 'Pikto Text'"]);
  const W = fr.W, cy = fr.pick(760, 470);
  const step = t < EQ.sampai - 0.3 ? 0 : t < EQ.garis - 0.3 ? 1 : 2;
  const others = [W * 0.54, W * 0.68, W * 0.82];
  const k = t < EQ.satu ? 0 : t < EQ.lagi ? 1 : 2;
  const hop = Math.max(Math.sin(Math.PI * lin(t, EQ.satu, EQ.satu + 0.45)), Math.sin(Math.PI * lin(t, EQ.lagi, EQ.lagi + 0.45)));
  const bx = (i: number) => W * 0.17 + i * W * 0.13, bh = (i: number) => 60 + i * 70;
  const hx = lerp(bx(Math.max(0, k - 1)), bx(k), k === 0 ? 1 : eio(t, k === 1 ? EQ.satu : EQ.lagi, (k === 1 ? EQ.satu : EQ.lagi) + 0.45));
  const hy = lerp(bh(Math.max(0, k - 1)), bh(k), k === 0 ? 1 : eio(t, k === 1 ? EQ.satu : EQ.lagi, (k === 1 ? EQ.satu : EQ.lagi) + 0.45));
  return (
    <AbsoluteFill style={{background: PK.void, overflow: 'hidden'}}>
      <FontFaces faces={[['Pikto Text', 'Inter-Var.ttf', '100 900']]} />
      {ready && <>
        <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${W / 2} ${cy}) scale(${(fr.pick(1.3, 0.95) + 0.05 * eio(t, 0, EQ.end)).toFixed(3)}) translate(${-W / 2} ${-cy})`}>
            {step === 0 && (
              <g>
                <Orang x={W * 0.2} y={cy} glow={1} />
                {others.map((x, i) => <g key={i} opacity={eout(t, 0.5 + i * 0.25, 0.9 + i * 0.25)}><Orang x={x} y={cy - (i === 1 ? 70 * eio(t, EQ.sana - 0.2, EQ.sana + 0.4) : 0)} s={0.85 + i * 0.12} c={PK.grey} /></g>)}
                {others.map((x, i) => {
                  const q = eio(t, 0.8 + i * 0.4, 1.6 + i * 0.4);
                  return <path key={i} d={`M ${W * 0.2} ${cy - 220} Q ${(W * 0.2 + x) / 2} ${cy - 430 - i * 90} ${x} ${cy - 210 - i * 22}`} stroke={PK.white} strokeWidth={3} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - q)} opacity={0.8} />;
                })}
                <rect x={others[1] - 60} y={cy - 4} width={120} height={8} fill={PK.grey} opacity={eio(t, EQ.sana - 0.2, EQ.sana + 0.4)} />
                <g opacity={eout(t, EQ.punya - 0.1, EQ.punya + 0.3)}><rect x={others[2] - 34} y={cy - 330} width={68} height={68} rx={10} fill="none" stroke={PK.grey} strokeWidth={6} /><path d={`M ${others[2] - 16} ${cy - 296} l 12 14 l 22 -26`} stroke={PK.grey} strokeWidth={6} fill="none" /></g>
                <rect x={W * 0.12} y={cy + 60} width={W * 0.2} height={10} rx={5} fill={PK.dim} /><rect x={W * 0.12} y={cy + 60} width={W * 0.2 * 0.12} height={10} rx={5} fill={PK.white} />
                <text x={W * 0.12} y={cy + 110} fontFamily={TEXT} fontWeight={600} fontSize={26} fill={PK.grey}>dirinya</text>
              </g>
            )}
            {step === 1 && (
              <g>
                {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={bx(i)} y={cy + 100 - bh(i)} width={W * 0.13 - 6} height={bh(i) * eout(t, EQ.sampai - 0.2 + i * 0.1, EQ.sampai + 0.3 + i * 0.1)} fill={i <= k ? PK.white : PK.dim} transform={`translate(0 ${(bh(i) * (1 - eout(t, EQ.sampai - 0.2 + i * 0.1, EQ.sampai + 0.3 + i * 0.1))).toFixed(1)})`} />)}
                <Orang x={hx + W * 0.065 - 3} y={cy + 100 - hy - 30 * hop} s={0.7} glow={0.9} />
                <path d={`M ${W * 0.14} ${cy + 100} L ${W * 0.86} ${cy + 100}`} stroke={PK.line} strokeWidth={2} />
              </g>
            )}
            {step === 2 && (
              <g>
                {[0, 1, 2].map((i) => {
                  const y = cy - 190 + i * 150;
                  const q = [lin(t, EQ.garis, EQ.waktu), lin(t, EQ.garis, EQ.waktu + 0.9), lin(t, EQ.garis, EQ.tetap + 0.5)][i];
                  const x = lerp(W * 0.18, W * 0.8, eio(q, 0, 1));
                  return (
                    <g key={i}>
                      <path d={`M ${W * 0.14} ${y} L ${W * 0.86} ${y}`} stroke={PK.dim} strokeWidth={2} />
                      <Orang x={x} y={y} s={0.42} c={i === 2 ? PK.white : PK.grey} glow={i === 2 ? 0.6 + 0.6 * eio(t, EQ.tetap, EQ.tetap + 0.6) : 0} />
                    </g>
                  );
                })}
                <path d={`M ${W * 0.8} ${cy - 300} L ${W * 0.8} ${cy + 150}`} stroke={PK.white} strokeWidth={3} strokeDasharray="10 10" />
                <path d={`M ${W * 0.8} ${cy - 300} l 50 16 l -50 16`} fill={PK.white} />
              </g>
            )}
          </g>
        </svg>
        <Grade grain={0.12} vignette={0.7} edge="0,0,0" />
        <div style={{position: 'absolute', left: 0, right: 0, top: fr.pick(1240, fr.H - 220), textAlign: 'center', fontFamily: TEXT, fontWeight: 800, fontSize: fr.pick(66, 58), letterSpacing: -0.5, color: PK.white}}>
          <Kata t={t} pages={EPAGES} dim={0.3} fade={0.25} />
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
