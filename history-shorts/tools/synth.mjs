#!/usr/bin/env node
// Last-resort sounds made in code: every effect class from references/sound.md (2 variants each) and a simple
// music bed, written as sounds/<class>_<n>.wav and sounds/music/synth_bed.wav. No downloads, no licences.
// They sound more 8-bit and less natural than real recordings: use them only when the user has no Epidemic
// connector, no own files and doesn't want free-site sounds.
// Never overwrites a file that is already there (your own or downloaded sounds win). To remake one, delete it first.
// Usage: node tools/synth.mjs
import {writeFileSync, existsSync, mkdirSync, readdirSync} from 'node:fs';
import {join, resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SR = 48000, TAU = Math.PI * 2;

// tiny DSP kit -------------------------------------------------------------------------------------------------
let seed = 1;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const buf = (sec) => new Float32Array(Math.round(sec * SR));
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));          // attack, exponential decay
const lp = (x, f) => { const k = 1 - Math.exp(-TAU * f / SR); let y = 0; return x.map((v) => (y += k * (v - y))); };
const hp = (x, f) => { const l = lp(x, f); return x.map((v, i) => v - l[i]); };
// sweeping low-pass (f0 -> f1), for whooshes and splashes
const sweepLp = (x, f0, f1) => { let y = 0; return x.map((v, i) => { const f = f0 * Math.pow(f1 / f0, i / x.length); y += (1 - Math.exp(-TAU * f / SR)) * (v - y); return y; }); };
const noise = (sec) => buf(sec).map(() => rnd());
const norm = (x, peak = 0.89) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m ? x.map((v) => (v / m) * peak) : x; };
const mix = (...xs) => { const out = buf(Math.max(...xs.map((x) => x.length)) / SR); for (const x of xs) x.forEach((v, i) => (out[i] += v)); return out; };
const at = (x, sec) => { const out = buf(sec + x.length / SR); out.set(x, Math.round(sec * SR)); return out; };
const tone = (sec, f0, f1, shape = 'sine', a = 0.002, d = 0.1) => {
  let ph = 0; return buf(sec).map((_, i) => {
    const t = i / SR, f = f0 * Math.pow(f1 / f0, t / sec); ph += TAU * f / SR;
    const w = shape === 'square' ? Math.sign(Math.sin(ph)) * 0.6 : shape === 'tri' ? (2 / Math.PI) * Math.asin(Math.sin(ph)) : Math.sin(ph);
    return w * env(t, a, d);
  });
};
const shape = (x, a, d) => x.map((v, i) => v * env(i / SR, a, d));
const swell = (x, peakAt) => x.map((v, i) => { const t = i / x.length; return v * (t < peakAt ? Math.pow(t / peakAt, 2) : Math.pow((1 - t) / (1 - peakAt), 1.5)); });

// one recipe per class; v = 0 or 1 (variant) -------------------------------------------------------------------
const CLASS = {
  whoosh: (v) => norm(swell(sweepLp(noise(0.5 + 0.12 * v), 300 + 200 * v, 4000), 0.62)),
  swish: (v) => norm(swell(hp(sweepLp(noise(0.22 + 0.05 * v), 1200, 7000), 600), 0.55)),
  thud: (v) => norm(mix(tone(0.45, 110 - 20 * v, 45, 'sine', 0.002, 0.09), shape(lp(noise(0.06), 900), 0.001, 0.012))),
  pop: (v) => norm(mix(tone(0.12, 900 + 300 * v, 260, 'sine', 0.001, 0.03), shape(hp(noise(0.01), 2000), 0.0005, 0.003))),
  stamp: (v) => norm(mix(tone(0.25, 140 + 30 * v, 70, 'sine', 0.001, 0.05), shape(lp(noise(0.12), 2500), 0.001, 0.02))),
  scribble: (v) => { const x = hp(lp(noise(1.3), 5000), 1500); let g = 0; return norm(x.map((s, i) => { if (i % 900 === 0) g = 0.3 + 0.7 * Math.abs(rnd()); const t = i / SR; return s * g * Math.min(1, t / 0.05, (1.3 - t) / 0.1) * (0.6 + 0.4 * Math.sin(TAU * (7 + 3 * v) * t)); })); },
  poof: (v) => norm(shape(lp(noise(0.45 + 0.1 * v), 900 + 300 * v), 0.01, 0.09)),
  coins: (v) => { let out = buf(1.2); for (let k = 0; k < 5 + v; k++) { const f = 2400 + 1600 * Math.abs(rnd()); const p = mix(tone(0.35, f, f, 'sine', 0.001, 0.06), tone(0.35, f * 2.76, f * 2.76, 'sine', 0.001, 0.03)); out = mix(out, at(p, k * (0.09 + 0.04 * Math.abs(rnd())))); } return norm(out); },
  splash: (v) => norm(mix(shape(sweepLp(noise(0.8), 6000, 600), 0.005, 0.18 + 0.05 * v), tone(0.2, 300, 90, 'sine', 0.002, 0.05))),
  crash: (v) => { let out = shape(lp(noise(0.8), 3500), 0.002, 0.15); for (let k = 0; k < 8; k++) out = mix(out, at(shape(hp(noise(0.03), 1500), 0.0005, 0.008), 0.03 + 0.4 * Math.abs(rnd()))); return norm(out); },
  boom: (v) => norm(mix(shape(lp(noise(1.3), 400 + 150 * v), 0.003, 0.35), tone(1.0, 70, 32, 'sine', 0.003, 0.3))),
  bell: (v) => { const f = 220 + 40 * v; return norm(mix(...[1, 2.01, 2.76, 4.07, 5.43].map((r, k) => tone(2.4, f * r, f * r, 'sine', 0.002, 1.1 / (k + 1)).map((s) => s / (k + 1))))); },
};

// a simple music bed: a quirky minor pizzicato loop at 100 BPM, square-ish bass + triangle plucks, 8 bars (19.2 s);
// sound.mjs loops it under the voice with a crossfade
function bed() {
  const bpm = 100, beat = 60 / bpm, bars = 8, len = bars * 4 * beat;
  let out = buf(len + 1);
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const roots = [45, 45, 41, 43, 45, 45, 40, 43];             // A A F G A A E G (minor, a bit sneaky)
  const mel = [[69, 72, 76, 72], [69, 71, 72, 71], [65, 69, 72, 69], [67, 71, 74, 71], [69, 72, 76, 79], [77, 76, 72, 69], [68, 71, 76, 71], [67, 71, 74, 79]];
  for (let b = 0; b < bars; b++) {
    for (let q = 0; q < 4; q++) {
      const t = (b * 4 + q) * beat;
      if (q % 2 === 0) out = mix(out, at(tone(beat * 0.9, hz(roots[b]), hz(roots[b]), 'square', 0.004, 0.12).map((s) => s * 0.5), t));
      out = mix(out, at(tone(beat * 0.5, hz(mel[b][q]), hz(mel[b][q]), 'tri', 0.002, 0.07).map((s) => s * 0.35), t + (q === 3 ? beat * 0.5 : 0)));
      out = mix(out, at(shape(hp(noise(0.03), 6000), 0.0005, 0.006).map((s) => s * 0.12), t + beat * 0.5));   // soft tick
    }
  }
  return norm(lp(out.slice(0, Math.round(len * SR)), 5000), 0.7);
}

const wav = (file, mono) => {
  const n = mono.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { const s = Math.max(-32768, Math.min(32767, Math.round(mono[i] * 32767))); b.writeInt16LE(s, 44 + i * 4); b.writeInt16LE(s, 46 + i * 4); }
  writeFileSync(file, b);
};

const dir = join(ROOT, 'sounds'), mdir = join(dir, 'music');
mkdirSync(mdir, {recursive: true});
const have = (cls) => readdirSync(dir).some((f) => new RegExp(`^${cls}_\\d+\\.(wav|mp3|m4a|aif|aiff|ogg)$`, 'i').test(f));
const made = [], kept = [];
for (const [cls, fn] of Object.entries(CLASS)) {
  if (have(cls)) { kept.push(cls); continue; }
  for (const v of [0, 1]) { seed = 7 + v * 101 + cls.length * 13; wav(join(dir, `${cls}_${v + 1}.wav`), fn(v)); }
  made.push(cls);
}
const musicThere = readdirSync(mdir).some((f) => /\.(mp3|wav|m4a)$/i.test(f));
if (!musicThere) { seed = 3; wav(join(mdir, 'synth_bed.wav'), bed()); made.push('music bed'); } else kept.push('music');
writeFileSync(join(dir, 'SOURCES.md'), (existsSync(join(dir, 'SOURCES.md')) ? '' : '# Sound sources\n\n') +
  `- ${new Date().toISOString().slice(0, 10)}: made in code by tools/synth.mjs (no licence needed): ${made.join(', ') || 'nothing (all classes already had files)'}\n`, {flag: 'a'});
console.log(`made: ${made.join(', ') || 'nothing'}${kept.length ? `\nkept (already had files): ${kept.join(', ')}` : ''}\n-> ${dir}`);
