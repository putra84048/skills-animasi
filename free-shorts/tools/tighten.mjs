// Cut the pauses out of a narration, for looks that talk fast with no gaps (Crackpot: about 215 words a minute).
// The voice is recorded WITH a short breath between sentences (so timing is exact), then this tool:
//   1. times every sentence and word from those pauses (the same timing the engine uses),
//   2. cuts every pause down to `--gap` seconds (default 0.06) with tiny crossfades, and trims the ends,
//   3. moves every word time by exactly the audio it removed, and writes a word-timing file,
//   4. points story.json at the tight voice + words file (the original stays in the folder).
// Usage: node tools/tighten.mjs projects/<name> [--gap 0.06]   Free and local: only Remotion's ffmpeg and Node.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {join, resolve, extname, basename} from 'node:path';
import {ffmpeg, durationOf} from './ff.mjs';
import {timeVoice, detectSilences} from './timing.mjs';
import {readWavF32} from './loud.mjs';
import {writeWav, SR} from './audio.mjs';

const argv = process.argv.slice(2);
const P = resolve(argv.find((a) => !a.startsWith('--')) || '.');
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? Number(argv[i + 1]) : d; };
const GAP = opt('--gap', 0.06), XF = 0.008;
const storyFile = join(P, 'story.json');
const story = JSON.parse(readFileSync(storyFile, 'utf8'));
const src = story.voiceOriginal || story.voice || 'voice.mp3';
const voice = join(P, src);
if (!existsSync(voice)) { console.error(`No voice file at ${voice}.`); process.exit(1); }

// 1. timing from the pauses
const timing = timeVoice(voice, story.sentences, story.timingOptions || {});
for (const w of timing.warnings) console.log('warning: ' + w);
const dur = durationOf(voice);

// 2. what to remove: the lead-in, the tail, and every pause beyond GAP (keep GAP/2 each side)
const sil = detectSilences(voice);
const first = timing.sentences[0].t0, last = timing.sentences[timing.sentences.length - 1].t1;
const cuts = [];
if (first > 0.02) cuts.push([0, Math.max(0, first - 0.02)]);
for (const [a, b] of sil) {
  if (a <= first || b >= last) continue;
  if (b - a > GAP + 0.02) cuts.push([a + GAP / 2, b - GAP / 2]);
}
if (last < dur - 0.05) cuts.push([last + 0.05, dur]);
const removedBefore = (t) => { let r = 0; for (const [a, b] of cuts) { if (t >= b) r += b - a; else if (t > a) r += t - a; } return r; };
const map = (t) => +(t - removedBefore(t)).toFixed(3);

// 3. splice the audio with short crossfades
const tmp = join(P, 'voice-decoded.wav');
ffmpeg(['-i', voice, '-ac', '1', '-ar', String(SR), '-c:a', 'pcm_s16le', tmp]);
const x = readWavF32(tmp);
const keep = []; let cur = 0;
for (const [a, b] of cuts) { if (a > cur) keep.push([cur, a]); cur = b; }
if (cur < dur) keep.push([cur, dur]);
const xf = Math.round(XF * SR), parts = keep.map(([a, b]) => x.subarray(Math.round(a * SR), Math.min(x.length, Math.round(b * SR))));
const total = parts.reduce((n, p) => n + p.length, 0) - xf * Math.max(0, parts.length - 1);
const y = new Float32Array(Math.max(0, total));
let o = 0;
parts.forEach((p, k) => {
  for (let i = 0; i < p.length; i++) {
    const g = k && i < xf ? i / xf : 1, h = k < parts.length - 1 && i >= p.length - xf ? (p.length - i) / xf : 1;
    if (o + i < y.length) y[o + i] += p[i] * g * h;
  }
  o += p.length - xf;
});
const outName = basename(src, extname(src)) + '-tight.wav';
writeWav(join(P, outName), y);
try { (await import('node:fs')).unlinkSync(tmp); } catch {}

// 4. word times through the same cut map
const words = timing.sentences.flatMap((s) => s.words.map((w) => ({w: w.w, t0: map(w.t0), t1: map(w.t1)})));
writeFileSync(join(P, 'words-tight.json'), JSON.stringify(words, null, 0));
story.voiceOriginal = src;
story.voice = outName;
story.words = 'words-tight.json';
writeFileSync(storyFile, JSON.stringify(story, null, 1));
const n = story.sentences.join(' ').split(/\s+/).filter(Boolean).length;
const newDur = y.length / SR;
console.log(`tightened ${src}: ${dur.toFixed(2)} s -> ${newDur.toFixed(2)} s (${cuts.length} pauses cut, ${(n / (dur / 60)).toFixed(0)} -> ${(n / (newDur / 60)).toFixed(0)} words a minute)`);
console.log(`story.json now uses voice "${outName}" and words "words-tight.json" (the original voice is kept as "voiceOriginal").`);
