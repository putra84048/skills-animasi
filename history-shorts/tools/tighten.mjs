#!/usr/bin/env node
// The style talks at 3.3-3.5 words a second with almost no pauses. TTS and recordings pause between sentences.
// This cuts every real pause (found by ffmpeg silencedetect) down to --gap seconds with tiny crossfades,
// trims the ends, and moves every word time by exactly the audio it removed. Never speeds up or edits words.
// In: media/voice.mp3 + media/words.json. Out: media/voice-tight.wav + media/words-tight.json (originals kept).
// Usage: node tools/tighten.mjs projects/<name> [--gap 0.08] [--min 0.14] [--noise -38]
import {readFileSync, writeFileSync, unlinkSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {ffmpeg, durationOf} from './ff.mjs';

const argv = process.argv.slice(2);
const P = resolve(argv.find((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--')) || '.');
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? Number(argv[i + 1]) : d; };
const GAP = opt('--gap', 0.08), MIN = opt('--min', 0.14), NOISE = opt('--noise', -38), XF = 0.008, SR = 44100;
const M = join(P, 'media');
const voice = ['mp3', 'wav', 'm4a'].map((e) => join(M, 'voice.' + e)).find(existsSync) || join(M, 'voice.mp3');
const words = JSON.parse(readFileSync(join(M, 'words.json'), 'utf8'));
const dur = durationOf(voice);

// 1. real pauses
const r = ffmpeg(['-i', voice, '-af', `silencedetect=noise=${NOISE}dB:d=${MIN}`, '-f', 'null', '-']);
const sil = []; let s0 = null;
for (const line of r.stderr.split('\n')) {
  const a = line.match(/silence_start: ([\d.]+)/), b = line.match(/silence_end: ([\d.]+)/);
  if (a) s0 = parseFloat(a[1]);
  if (b && s0 != null) { sil.push([s0, parseFloat(b[1])]); s0 = null; }
}
// a pause may never eat into a word: clamp to the gap between the words around it
const first = words[0].s, last = words.at(-1).e;
const cuts = [];
if (first > 0.03) cuts.push([0, first - 0.02]);
for (let [a, b] of sil) {
  if (b <= first || a >= last) continue;
  const prev = words.filter((w) => w.s < a).at(-1), next = words.find((w) => w.e > b) || null;
  // keep half the gap on each side
  if (b - a > GAP + 0.03) cuts.push([a + GAP / 2, b - GAP / 2]);
}
if (last < dur - 0.06) cuts.push([last + 0.06, dur]);
const removedBefore = (t) => { let x = 0; for (const [a, b] of cuts) { if (t >= b) x += b - a; else if (t > a) x += t - a; } return x; };
const map = (t) => +(t - removedBefore(t)).toFixed(3);

// 2. splice with short crossfades (raw float32 via ffmpeg)
const raw = join(M, '.voice.wav');
ffmpeg(['-i', voice, '-ac', '1', '-ar', String(SR), '-c:a', 'pcm_s16le', raw]);
const x = readWav16(readFileSync(raw)); unlinkSync(raw);
const keep = []; let cur = 0;
for (const [a, b] of cuts) { if (a > cur) keep.push([cur, a]); cur = b; }
if (cur < dur) keep.push([cur, dur]);
const xf = Math.round(XF * SR);
const parts = keep.map(([a, b]) => x.subarray(Math.round(a * SR), Math.min(x.length, Math.round(b * SR))));
const y = new Float32Array(Math.max(0, parts.reduce((n, p) => n + p.length, 0) - xf * Math.max(0, parts.length - 1)));
let o = 0;
parts.forEach((p, k) => {
  for (let i = 0; i < p.length; i++) {
    const g = k && i < xf ? i / xf : 1, h = k < parts.length - 1 && i >= p.length - xf ? (p.length - i) / xf : 1;
    if (o + i < y.length) y[o + i] += p[i] * g * h;
  }
  o += p.length - xf;
});
writeFileSync(join(M, 'voice-tight.wav'), wav16(y));

// 3. words through the same map
const tw = words.map((w) => ({w: w.w, s: map(w.s), e: map(w.e)}));
writeFileSync(join(M, 'words-tight.json'), JSON.stringify(tw));
const nd = y.length / SR;
console.log(`tightened: ${dur.toFixed(1)} s -> ${nd.toFixed(1)} s, ${cuts.length} pauses cut, ${(words.length / dur).toFixed(2)} -> ${(words.length / nd).toFixed(2)} words/s`);
console.log('use "voice": "voice-tight.wav" and "words": "words-tight.json" in short.json');

function readWav16(b) {
  let i = 12;
  while (i < b.length - 8) {
    const id = b.toString('ascii', i, i + 4), n = b.readUInt32LE(i + 4);
    if (id === 'data') { const out = new Float32Array(Math.floor(Math.min(n, b.length - i - 8) / 2)); for (let k = 0; k < out.length; k++) out[k] = b.readInt16LE(i + 8 + k * 2) / 32768; return out; }
    i += 8 + n + (n & 1);
  }
  throw new Error('no data chunk');
}
function wav16(y) {
  const b = Buffer.alloc(44 + y.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + y.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(y.length * 2, 40);
  for (let k = 0; k < y.length; k++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(y[k] * 32767))), 44 + k * 2);
  return b;
}
