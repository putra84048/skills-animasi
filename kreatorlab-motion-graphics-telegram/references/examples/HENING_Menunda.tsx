import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import project from './project.json';
import {SfxTrack} from './components/SfxTrack';
import {at, endOf, words} from './lib/words';
import {pagesFor, useFrame} from './styles/shared';
import {FontFaces, Grade, Kata, Sorot, eio, eout, lin, useFonts} from './styles/gelap';
import {Garis, HN, MONO, Meja, SIT, SLUMP, WRITE, mixPose} from './styles/hening/kit';

// HENING reference episode — "Menunda". An ORIGINAL script written for the look; it compiles as src/Main.tsx of
// the starter once a VO of the script below is aligned into src/words.json (at() throws on a phrase that is not there).
// Built only from the HENING kit (src/styles/hening/kit.tsx) + the shared dark-look helpers (src/styles/gelap.tsx).
// Portrait 1080×1920 by default; every position also has a 16:9 value (fr.pick / the wide camera in camXf).
// Sound: npm run style-sfx -- hening, npm run style-score -- hening src/audio-plan.json …, bed level ≈ 0.4 + auto-duck.
// Script (tags are not spoken):
//   JUDUL: Menunda
//   SUARA: Narator = laki-laki, dalam, tenang
//   [calm] Dua orang. Tugas yang sama. Tenggat yang sama.
//   Yang satu bilang, nanti.
//   Yang satu mulai, selembar dulu.
//   Nanti lagi. Selembar lagi.
//   Nanti lagi. Selembar lagi.
//   [serious] Malam terakhir, yang satu tenggelam. Yang satu, tinggal mematikan lampu.
//   Menunda tidak mengurangi beban. Cuma memindahkannya ke malam terakhir.

void [at, endOf, words, pagesFor];
const EQ = {bilang: at('yang satu bilang'), nanti: [at('nanti'), at('nanti', 1), at('nanti', 2)], mulai: at('yang satu mulai'), lembar: [at('selembar'), at('selembar', 1), at('selembar', 2)],
  malam: at('malam terakhir'), tenggelam: at('tenggelam'), tinggal: at('tinggal'), lampu: endOf('mematikan lampu'), menunda: at('menunda'), cuma: at('cuma'), end: endOf('malam terakhir', 1)};
const EPAGES = pagesFor(words, 4, 24);

const Episode: React.FC = () => {
  const fr = useFrame();
  const t = useCurrentFrame() / 60;
  const ready = useFonts(["600 40px 'Hening Mono'"]);
  const n = EQ.nanti.filter((a) => t >= a).length;
  const done = EQ.lembar.filter((a) => t >= a + 0.3).length;
  const drown = eio(t, EQ.malam, EQ.tenggelam + 0.5);
  const lampOn = eio(t, EQ.mulai, EQ.mulai + 0.6) * (1 - eout(t, EQ.lampu - 0.15, EQ.lampu + 0.1));
  const writing = t < EQ.tinggal ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
  const q = lin(t, EQ.bilang, EQ.lampu);
  const end = eout(t, EQ.menunda - 0.2, EQ.menunda + 0.5);
  const half = fr.H / 2;
  const label: React.CSSProperties = {position: 'absolute', left: 80, textAlign: 'left', fontFamily: MONO, fontWeight: 600, fontSize: 28, letterSpacing: 10, color: HN.dim};
  const sc = fr.pick(1.5, 1.15) + 0.05 * eio(t, 0, EQ.end);
  return (
    <AbsoluteFill style={{background: HN.void, overflow: 'hidden'}}>
      <FontFaces faces={[['Hening Mono', 'JetBrainsMono-Var.ttf', '100 800']]} />
      {ready && <>
        <svg width={fr.W} height={fr.H} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${fr.pick(fr.W / 2 - 260, fr.W * 0.26 - 210)} ${fr.pick(half - 210, fr.H * 0.7)}) scale(${sc})`} opacity={(0.25 + 0.75 * eout(t, 0, 0.6)) * (1 - fr.pick(0.75, 0.93) * end)}>
            <Meja t={t} pose={mixPose(SIT, SLUMP, Math.max(drown, n * 0.12))} stack={2 + n * 2 + Math.round(drown * 9)} red />
          </g>
          <g transform={`translate(${fr.pick(fr.W / 2 - 260, fr.W * 0.74 - 210)} ${fr.pick(fr.H - 330, fr.H * 0.7)}) scale(${sc})`} opacity={0.25 + 0.75 * eout(t, 0.2, 0.8)}>
            <Meja t={t} pose={mixPose(SIT, WRITE, 0.6 + 0.4 * writing)} stack={Math.max(0, 3 - done)} lampOn={lampOn} done={done} />
          </g>
          {t >= EQ.bilang - 0.2 && <Garis x={fr.pick(250, fr.W * 0.26 - 170)} y={fr.pick(half - 110, fr.H * 0.86)} w={fr.pick(fr.W - 330, 520)} q={q} label="BEBAN" vals={(u) => 0.12 + u * u * 0.9 + 0.06 * Math.sin(u * 40)} />}
          {t >= EQ.mulai - 0.2 && <Garis x={fr.pick(250, fr.W * 0.74 - 170)} y={fr.pick(half - 44, fr.H * 0.86)} w={fr.pick(fr.W - 330, 520)} q={lin(t, EQ.mulai, EQ.lampu)} label="BEBAN" vals={(u) => Math.max(0, 0.5 - u * 0.62)} />}
          {n > 0 && t < EQ.menunda - 0.2 && (
            <g transform={`translate(${fr.pick(fr.W / 2 + 20, fr.W * 0.26 + 60)} ${fr.pick(half - 700, fr.H * 0.7 - 500)})`}>
              <text x={0} y={0} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={30} letterSpacing={6} fill={HN.text}>NANTI</text>
              <text x={0} y={52} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={48} fill={HN.red}>×{n}</text>
            </g>
          )}
        </svg>
        <Sorot x={fr.pick(fr.W / 2 + 60, fr.W * 0.78)} y={fr.pick(fr.H - 640, fr.H * 0.5)} rx={640} ry={520} level={0.5 * lampOn} />
        <Grade grain={0.22} vignette={0.9} edge="0,0,0" />
        <div style={{...label, left: fr.pick(80, fr.W * 0.26 - 330), top: fr.pick(150, 110), opacity: eout(t, 0.3, 0.9)}}>MENUNDA</div>
        <div style={{...label, left: fr.pick(80, fr.W * 0.74 - 330), top: fr.pick(half + 4, 110), opacity: eout(t, 0.5, 1.1)}}>MULAI</div>
        {end > 0.01 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: fr.pick(360, 160), textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: fr.pick(46, 40), letterSpacing: 6, lineHeight: 1.6, color: HN.text, opacity: end, transform: `scale(${(1 + 0.05 * eio(t, EQ.menunda, EQ.end + 2)).toFixed(4)})`}}>
            MENUNDA TIDAK<br /><span style={{color: HN.warm}}>MENGURANGI BEBAN.</span>
            <div style={{fontSize: 30, letterSpacing: 5, color: HN.dim, marginTop: 30, opacity: eout(t, EQ.cuma, EQ.cuma + 0.5)}}>CUMA MEMINDAHKANNYA<br />KE MALAM TERAKHIR.</div>
          </div>
        )}
        {t < EQ.menunda - 0.2 && (
          <div style={{position: 'absolute', left: 60, right: 60, bottom: fr.pick(150, 40), textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 36, letterSpacing: 3, color: HN.text, textTransform: 'uppercase'}}>
            <Kata t={t} pages={EPAGES} hot={['selembar', 'lampu']} seram={['nanti', 'tenggelam']} hotColor={HN.warm} seramColor={HN.red} dim={0.3} />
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
