#!/usr/bin/env node
// Dead-air check on the finished film: no silence longer than 0.5 s and no stretch longer than 1.0 s where the
// picture does not move. Measured on the rendered file itself, with the ffmpeg that ships inside Remotion.
//   node tools/deadair.mjs projects/<name>/out/<film>.mp4      prints the longest silence and still stretch, exit 1 if over
// Silence: ffmpeg silencedetect on the soundtrack (under -40 dB counts as silence).
// Stillness: the film is read at 10 frames a second, 80x45 grey (film grain, dust, scratches and gate weave average out
// at that size), and each frame is matched to the brightness of the frame 0.5 s later (the projector flicker is not
// movement); a moment is still when under 0.8 % of the picture then changes by more than 4 levels.
import {spawnSync} from 'node:child_process';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {FFMPEG, durationOf} from './ff.mjs';

export const MAX_SILENCE = 0.5, MAX_STILL = 1.0;
export const SILENCE_DB = -40;
const SW = 80, SH = 45, RATE = 10, LAG = 5, DIFF = 4, MOVE_FRAC = 0.008;

const env = {...process.env, DYLD_LIBRARY_PATH: dirname(FFMPEG), LD_LIBRARY_PATH: dirname(FFMPEG)};

// [start, end] of every stretch where under MOVE_FRAC of the picture changes within 0.5 s
export function stillStretches(file, minLen = 0) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-v', 'error', '-i', file, '-an', '-r', String(RATE), '-vf', `scale=${SW}:${SH}:flags=area,format=gray`, '-c:v', 'rawvideo', '-f', 'image2pipe', 'pipe:1'], {maxBuffer: 2 ** 31, env});
  if (r.status) throw new Error('ffmpeg could not read the frames of ' + file + '\n' + String(r.stderr).slice(-800));
  const px = SW * SH, buf = r.stdout, n = Math.floor(buf.length / px);
  const moving = [];
  for (let i = 0; i + LAG < n; i++) {
    const a = i * px, b = (i + LAG) * px;
    let ma = 0, mb = 0;
    for (let k = 0; k < px; k++) { ma += buf[a + k]; mb += buf[b + k]; }
    const g = ma > 0 ? mb / ma : 1;
    let c = 0;
    for (let k = 0; k < px; k++) if (Math.abs(buf[a + k] * g - buf[b + k]) > DIFF) c++;
    moving.push(c / px >= MOVE_FRAC);
  }
  const out = [];
  for (let i = 0; i < moving.length;) {
    if (moving[i]) { i++; continue; }
    let j = i; while (j + 1 < moving.length && !moving[j + 1]) j++;
    const s = i / RATE, e = (j + LAG) / RATE;   // frames i … j+LAG all look the same
    if (e - s >= minLen) out.push([+s.toFixed(2), +e.toFixed(2)]);
    i = j + 1;
  }
  return out;
}

export function silences(file) {
  const dur = durationOf(file);
  const r = spawnSync(FFMPEG, ['-hide_banner', '-i', file, '-vn', '-af', `silencedetect=noise=${SILENCE_DB}dB:d=0.3`, '-f', 'null', '-'], {encoding: 'utf8', env});
  if (r.status) throw new Error('ffmpeg could not read the sound of ' + file + '\n' + String(r.stderr).slice(-800));
  const sil = [];
  let s = null;
  for (const line of String(r.stderr).split('\n')) {
    const a = line.match(/silence_start: ([-\d.]+)/), b = line.match(/silence_end: ([\d.]+)/);
    if (a) s = Math.max(0, +a[1]);
    if (b && s != null) { sil.push([+s.toFixed(2), +(+b[1]).toFixed(2)]); s = null; }
  }
  if (s != null) sil.push([+s.toFixed(2), +dur.toFixed(2)]);   // a silence that runs to the end has no end line
  // silencedetect can report one silence as two touching pieces: join them
  return sil.reduce((m, x) => { const l = m[m.length - 1]; if (l && x[0] - l[1] < 0.06) l[1] = Math.max(l[1], x[1]); else m.push(x); return m; }, []);
}

export function deadAir(file) {
  const sil = silences(file), still = stillStretches(file);
  const len = ([a, b]) => b - a;
  const longest = (xs) => xs.reduce((m, x) => (len(x) > len(m) ? x : m), [0, 0]);
  const ls = longest(sil), lst = longest(still);
  const badSil = sil.filter((x) => len(x) > MAX_SILENCE + 0.02), badStill = still.filter((x) => len(x) > MAX_STILL + 0.02);
  return {silences: sil, stills: still, longestSilence: {at: ls[0], len: +len(ls).toFixed(2)}, longestStill: {at: lst[0], len: +len(lst).toFixed(2)},
    badSilence: badSil, badStill, ok: !badSil.length && !badStill.length};
}

const mmss = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
export function deadAirReport(d) {
  const L = [`- longest silence: ${d.longestSilence.len.toFixed(2)} s at ${mmss(d.longestSilence.at)} (limit ${MAX_SILENCE} s)`,
    `- longest still stretch: ${d.longestStill.len.toFixed(2)} s at ${mmss(d.longestStill.at)} (limit ${MAX_STILL} s)`];
  d.badSilence.forEach(([a, b]) => L.push(`- SILENCE ${mmss(a)}–${mmss(b)} (${(b - a).toFixed(2)} s): shorten the pause in the voice, or the gap at this chapter change`));
  d.badStill.forEach(([a, b]) => L.push(`- STILL ${mmss(a)}–${mmss(b)} (${(b - a).toFixed(2)} s): nothing moves here; give the hold a push or bring the next piece in sooner`));
  if (d.ok) L.push('- Dead air: none.');
  return L;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const f = process.argv[2];
  if (!f) { console.log('usage: node tools/deadair.mjs <film.mp4>'); process.exit(1); }
  const d = deadAir(resolve(f));
  console.log(deadAirReport(d).join('\n'));
  if (process.argv.includes('--list')) { console.log('silences', JSON.stringify(d.silences)); console.log('stills', JSON.stringify(d.stills)); }
  process.exit(d.ok ? 0 : 1);
}
