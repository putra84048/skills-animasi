#!/usr/bin/env node
// The voice stage. No account, no API key: you paste each chunk into Google AI Studio's free speech page yourself.
//   node tools/voice.mjs prep   projects/<name>            paste-ready chunks (one per chapter) + STYLE.txt + PASTE_GUIDE.md
//   node tools/voice.mjs words projects/<name>           time every word of the clean voice (whisper.cpp)
//   node tools/voice.mjs import projects/<name> [files…]   take the downloaded audio in: check, trim lead/tail silence, list
//   node tools/voice.mjs say    projects/<name>            TEMPORARY timing voice from the computer's own speech (never publish it)
import {readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync, copyFileSync} from 'node:fs';
import {join, resolve, extname, basename} from 'node:path';
import {spawnSync} from 'node:child_process';
import os from 'node:os';
import {ffmpeg, durationOf} from './ff.mjs';
import {measureLufs, readWavF32} from './loud.mjs';
import {sentencesOf, spokenSentence} from '../src/engine/text.js';
import {wordTimes} from './words.mjs';

const [cmd, projArg, ...rest] = process.argv.slice(2);
if (!cmd || !projArg) { console.log('usage: node tools/voice.mjs prep|import|words|say projects/<name> [files…]'); process.exit(1); }
const P = resolve(projArg);
const doc = JSON.parse(readFileSync(join(P, 'doc.json'), 'utf8'));
const names = doc.names || [];
const VD = join(P, 'voice');
mkdirSync(VD, {recursive: true});
const nn = (i) => String(i + 1).padStart(2, '0');

// spoken text per chapter: one paragraph per beat
export const chapterSpoken = (ch) => ch.beats.map((b) => sentencesOf(b.text).map((s) => spokenSentence(s, names).text).join(' ')).join('\n\n');

// No dead air: the film never goes quiet for more than 0.5 s. Every pause in a chunk longer than PAUSE_KEEP is
// shortened to PAUSE_KEEP (half of it kept on each side), and the ends are trimmed close. "Quiet" is judged at the
// level the chunk will play at in the final mix (-14 LUFS), with the same -40 dB line the dead-air check uses.
export const PAUSE_KEEP = 0.4;
export function tightenVoice(src, out) {
  const tmp = join(os.tmpdir(), `hd-voice-${process.pid}.wav`);
  ffmpeg(['-i', src, '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', tmp]);
  const x = readWavF32(tmp), sr = 44100;
  unlinkSync(tmp);
  const gain = -14 - measureLufs(x, sr);                 // what the mix will add
  const thr = Math.pow(10, (-43 - gain) / 20);            // 3 dB under the dead-air line, in this file's own level
  // loud/quiet per 10 ms window
  const win = Math.round(0.01 * sr), n = Math.floor(x.length / win), loud = new Uint8Array(n);
  for (let w = 0; w < n; w++) { let p = 0; for (let k = w * win; k < (w + 1) * win; k++) p = Math.max(p, Math.abs(x[k])); loud[w] = p > thr ? 1 : 0; }
  let first = loud.indexOf(1), last = loud.lastIndexOf(1);
  if (first < 0) { first = 0; last = n - 1; }
  const a0 = Math.max(0, first * win - Math.round(0.05 * sr)), a1 = Math.min(x.length, (last + 1) * win + Math.round(0.1 * sr));
  // quiet runs inside: keep PAUSE_KEEP of each
  const keep = [];
  let cur = a0, cut = 0;
  for (let w = first; w <= last;) {
    if (loud[w]) { w++; continue; }
    let z = w; while (z <= last && !loud[z]) z++;
    const len = (z - w) * win / sr;
    if (len > PAUSE_KEEP) {
      const h = Math.round((PAUSE_KEEP / 2) * sr);
      keep.push([cur, w * win + h]); cur = z * win - h; cut++;
    }
    w = z;
  }
  keep.push([cur, a1]);
  const total = keep.reduce((s, [p, q]) => s + (q - p), 0), y = new Float32Array(total), fade = Math.round(0.008 * sr);
  let o = 0;
  keep.forEach(([p, q], k) => {
    for (let i = p; i < q; i++) {
      let g = 1;
      if (k > 0 && i - p < fade) g = (i - p) / fade;                       // tiny fades at each join: no clicks
      if (k < keep.length - 1 && q - i <= fade) g = Math.min(g, (q - i) / fade);
      y[o++] = x[i] * g;
    }
  });
  writeWav16(out, y, sr);
  return {dur: x.length / sr, outDur: y.length / sr, lead: a0 / sr, tail: (x.length - a1) / sr, cut};
}
function writeWav16(file, x, sr) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  writeFileSync(file, b);
}

if (cmd === 'prep') {
  const style = doc.voiceStyle || 'Read this like a calm history documentary narrator: measured, unhurried pace, low warmth, clear diction. Pause briefly at every full stop. Read every word exactly as written; do not add or skip anything.';
  const voiceName = doc.voiceName || 'Charon';
  writeFileSync(join(VD, 'STYLE.txt'), style + '\n');
  const rows = [];
  doc.chapters.forEach((ch, i) => {
    const text = chapterSpoken(ch);
    writeFileSync(join(VD, `paste_${nn(i)}.txt`), text + '\n');
    rows.push(`| ${nn(i)} | ${ch.title} | \`voice/paste_${nn(i)}.txt\` | ${text.length} | \`voice_${nn(i)}.wav\` |`);
    if (text.length > 2500) console.log(`! chapter ${i + 1} is ${text.length} characters; if the page cuts it off, split the chapter in doc.json.`);
  });
  const guide = `# Making the voice (free, by hand, about 1 minute per chunk)

1. Open **Google AI Studio** in your browser (aistudio.google.com) and sign in with your Google account.
2. Open the **speech generation** playground (Generate speech). Pick **single speaker**.
3. Voice: pick **${voiceName}** (or any voice you like; use the same one for every chunk).
4. Paste the style instruction from \`voice/STYLE.txt\` into the style / instructions box once:
   > ${style}
5. For each chunk below: paste the whole text of the file, press Run, listen, then **download** the audio.
   Rename the download as shown and put it in this project's \`voice/\` folder.

| # | Chapter | Paste this file | Characters | Save the download as |
|---|---|---|---|---|
${rows.join('\n')}

6. When all files are in \`voice/\`, tell Claude "voice is in". It runs \`node tools/voice.mjs import ${projArg}\`,
   which checks every chunk arrived, trims the start and end close to the words, shortens any pause over 0.4 s to 0.4 s
   (the film never goes quiet for more than half a second) and builds from there.

Names are already respelled for the voice where needed (see \`names\` in doc.json). If a name still comes out wrong,
change its spelling in doc.json \`names\`, run \`node tools/voice.mjs prep ${projArg}\` again and redo that chunk only.
`;
  writeFileSync(join(VD, 'PASTE_GUIDE.md'), guide);
  console.log(`voice chunks: ${doc.chapters.length} -> ${VD}/paste_NN.txt\nstyle: ${join(VD, 'STYLE.txt')}\nguide: ${join(VD, 'PASTE_GUIDE.md')}`);
}

const writeList = (files, placeholder) => {
  const chunks = files.map((f) => ({file: 'voice/' + basename(f), dur: +durationOf(f).toFixed(3)}));
  writeFileSync(join(VD, 'voice.json'), JSON.stringify({placeholder, made: new Date().toISOString(), chunks}, null, 1));
  console.log(`${placeholder ? 'PLACEHOLDER (timing only, never publish)' : 'voice'}: ${chunks.map((c) => `${c.file} ${c.dur}s`).join(', ')}`);
};

if (cmd === 'import') {
  const AUD = ['.wav', '.mp3', '.m4a', '.aac', '.ogg', '.flac'];
  const outs = [];
  const missing = [];
  doc.chapters.forEach((ch, i) => {
    let src = rest[i] ? resolve(rest[i]) : null;
    if (!src) for (const e of AUD) { const f = join(VD, `voice_${nn(i)}${e}`); if (existsSync(f)) { src = f; break; } }
    if (!src || !existsSync(src)) { missing.push(`voice_${nn(i)}.wav (chapter ${i + 1}: ${ch.title})`); return; }
    const out = join(VD, `clean_${nn(i)}.wav`);
    const r = tightenVoice(src, out);
    console.log(`chunk ${nn(i)}: ${basename(src)} ${r.dur.toFixed(2)} s -> ${r.outDur.toFixed(2)} s (start ${r.lead.toFixed(2)} s and end ${r.tail.toFixed(2)} s trimmed, ${r.cut} pause${r.cut === 1 ? '' : 's'} shortened to ${PAUSE_KEEP} s)`);
    outs.push(out);
  });
  if (missing.length) { console.error('Missing audio:\n- ' + missing.join('\n- ') + `\nPut the downloads in ${VD} with those names.`); process.exit(1); }
  writeList(outs, false);
  timeWords(outs);
}

// word times from the voice (whisper.cpp) -> voice/words_NN.json; make.mjs times every piece from them
function timeWords(outs) {
  outs.forEach((f, i) => {
    const r = wordTimes(f, join(VD, `words_${nn(i)}`));
    console.log(r.ok ? `words ${nn(i)}: timed from the voice` : `words ${nn(i)}: not timed (${r.why}); pieces will be timed from the pauses instead`);
  });
}
if (cmd === 'words') timeWords(doc.chapters.map((c, i) => join(VD, `clean_${nn(i)}.wav`)));

if (cmd === 'say') {
  const outs = [];
  doc.chapters.forEach((ch, i) => {
    const text = chapterSpoken(ch).replace(/\n\n/g, ' ');
    const out = join(VD, `clean_${nn(i)}.wav`);
    const tmp = join(os.tmpdir(), `hd-say-${process.pid}-${i}.wav`);
    if (process.platform === 'darwin') {
      const r = spawnSync('say', ['-v', rest[0] || 'Daniel', '-r', rest[1] || '160', '--file-format=WAVE', '--data-format=LEI16@44100', '-o', tmp, text], {stdio: 'inherit'});
      if (r.status) process.exit(r.status);
    } else if (process.platform === 'win32') {
      const txt = tmp + '.txt'; writeFileSync(txt, text);
      const ps = `Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SetOutputToWaveFile('${tmp}'); $s.Speak([IO.File]::ReadAllText('${txt}')); $s.Dispose()`;
      const r = spawnSync('powershell', ['-NoProfile', '-Command', ps], {stdio: 'inherit'});
      if (r.status) process.exit(r.status);
    } else { console.error('No built-in voice on this system; use the AI Studio voice (voice.mjs prep).'); process.exit(1); }
    tightenVoice(tmp, out);
    unlinkSync(tmp);
    outs.push(out);
  });
  writeList(outs, true);
  timeWords(outs);
}
