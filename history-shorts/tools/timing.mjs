#!/usr/bin/env node
// Times every word of the script in a voice file that came without word times (made on the ElevenLabs website,
// or your own recording), with whisper.cpp on this computer. Writes <project>/media/words.json: one entry per script word,
// spelled exactly as in script.txt, [{"w": "The", "s": 0.12, "e": 0.25}, ...].
// Usage: node tools/timing.mjs <project> [--audio <file>] [--model <ggml-*.bin>]
// Needs: whisper-cli (Mac: `brew install whisper-cpp`) and one model file (ggml-base.en.bin is enough, 142 MB):
//   curl -L -o "<skill>/.cache/whisper/ggml-base.en.bin" https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin
// The agent asks the user before installing or downloading either.
// Measured 23 Nov 2026 on Owen (93 s, 283 words) against ElevenLabs' own times: word starts median 81-84 ms off,
// 90 % within 0.2 s, with base.en (3.4 s) or large-v3-turbo (8 s). Token timestamps (DTW) on, flash attention off.
import {readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, rmSync, copyFileSync} from 'node:fs';
import {join, resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import os from 'node:os';
import {ffmpeg} from './ff.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; };
const P = resolve(argv.find((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--')) || '.');
const M = join(P, 'media');
// where the voice is: a file named with --audio (path as typed, from the Shorts folder or the project), else
// voice.mp3/.wav/.m4a in the Shorts folder (where the viewer drops it), else in the project, else in media/.
// It is copied unchanged into media/voice.<ext> (tighten.mjs and the render read it from there).
const exts = ['mp3', 'wav', 'm4a'];
const given = opt('--audio') && [resolve(process.cwd(), opt('--audio')), resolve(P, opt('--audio'))].find(existsSync);
if (opt('--audio') && !given) { console.error(`Can't find ${opt('--audio')}`); process.exit(1); }
const found = given || [process.cwd(), dirname(P), P, M].flatMap((d) => exts.map((e) => join(d, 'voice.' + e))).find(existsSync);
if (!found) { console.error('No voice file: save it as voice.mp3 in your Shorts folder (the folder Claude Code is open in)'); process.exit(1); }
mkdirSync(M, {recursive: true});
const ext = (found.split('.').pop() || 'mp3').toLowerCase();
const audio = join(M, 'voice.' + ext);
if (resolve(found) !== resolve(audio)) { for (const e of exts) rmSync(join(M, 'voice.' + e), {force: true}); copyFileSync(found, audio); console.log(`voice: ${found} -> media/voice.${ext}`); }

// whisper-cli and a model
const which = (b) => { const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [b], {encoding: 'utf8'}); return r.status === 0 ? r.stdout.split('\n')[0].trim() : null; };
const cli = ['whisper-cli', 'whisper-cpp', 'main'].map(which).find(Boolean) || ['/opt/homebrew/bin/whisper-cli', '/usr/local/bin/whisper-cli'].find(existsSync);
const modelDirs = [join(ROOT, '.cache', 'whisper'), join(os.homedir(), '.cache', 'whisper-models'), join(os.homedir(), '.cache', 'whisper'), '/opt/homebrew/share/whisper-cpp', '/usr/local/share/whisper-cpp'];
const rank = (f) => ['large-v3-turbo', 'large', 'medium', 'small', 'base', 'tiny'].findIndex((k) => f.includes(k)) + 1 || 99;
const model = opt('--model') || process.env.WHISPER_MODEL || modelDirs.filter(existsSync).flatMap((d) => readdirSync(d).filter((f) => /^ggml-.*\.bin$/.test(f) && !/silero|vad/i.test(f)).map((f) => join(d, f))).sort((a, b) => rank(a) - rank(b))[0];
if (!cli || !model) {
  console.error(`Word timing needs whisper.cpp: ${cli ? 'found ' + cli : 'no whisper-cli (Mac: brew install whisper-cpp)'}; ${model ? 'model ' + model : 'no model file (see the top of tools/timing.mjs)'}`);
  process.exit(3);
}

// 16 kHz mono WAV -> whisper, one word per segment
const tmp = join(os.tmpdir(), 'hs-timing-' + process.pid); mkdirSync(tmp, {recursive: true});
const wav = join(tmp, 'v.wav');
ffmpeg(['-i', audio, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
const t = Date.now();
// token-level timestamps (DTW) when the model has a preset: measured on Owen, word starts median 88 ms off
// (segment times: 185-235 ms early). DTW needs flash attention off.
const preset = (model.split('/').pop().match(/^ggml-(.+?)(-q\d.*)?\.bin$/) || [])[1]?.replace(/-/g, '.');
const DTW = ['tiny', 'tiny.en', 'base', 'base.en', 'small', 'small.en', 'medium', 'medium.en', 'large.v1', 'large.v2', 'large.v3', 'large.v3.turbo'].includes(preset) && !argv.includes('--nodtw');
const r = spawnSync(cli, ['-m', model, '-f', wav, ...(DTW ? ['-dtw', preset, '-nfa', '-ojf'] : ['-ml', '1', '-sow', '-oj']), '-of', join(tmp, 'out'), '-l', 'en', '-np'], {encoding: 'utf8', maxBuffer: 64 << 20});
if (r.status) { console.error(r.stderr.slice(-1500)); process.exit(1); }
const segs = JSON.parse(readFileSync(join(tmp, 'out.json'), 'utf8')).transcription;
// 10 ms loudness envelope of the voice, to correct whisper's word starts (measured on Owen: they run ~240 ms early,
// because whisper.cpp starts each word where the previous one ended)
const pcm = readFileSync(wav); let dp = 12; while (pcm.toString('ascii', dp, dp + 4) !== 'data') dp += 8 + pcm.readUInt32LE(dp + 4); dp += 8;
const env = [];
for (let i = dp; i + 320 <= pcm.length; i += 320) { let q = 0; for (let k = 0; k < 320; k += 2) { const v = pcm.readInt16LE(i + k); q += v * v; } env.push(Math.sqrt(q / 160)); }
rmSync(tmp, {recursive: true, force: true});
let heard;
if (DTW) {
  const W = [];
  for (const sg of segs) for (const tk of sg.tokens || []) {
    if (/^\[_|^\[/.test(tk.text) || tk.t_dtw < 0) continue;
    if (/^\s/.test(tk.text) || !W.length) W.push({text: tk.text.trim(), s: tk.t_dtw / 100, z: tk.t_dtw / 100});
    else { W[W.length - 1].text += tk.text; W[W.length - 1].z = tk.t_dtw / 100; }
  }
  heard = W.map((w) => ({n: norm(w.text), s: w.s, z: w.z})).filter((x) => x.n);
  heard.forEach((h, i) => (h.e = i + 1 < heard.length ? Math.max(h.s + 0.05, heard[i + 1].s - 0.02) : h.z + 0.2));
} else heard = segs.map((x) => ({n: norm(x.text), s: x.offsets.from / 1000, e: x.offsets.to / 1000})).filter((x) => x.n);

// align the script's words to what whisper heard (edit-distance alignment on normalised words)
function norm(w) { return String(w).toLowerCase().replace(/[^a-z0-9']/g, '').replace(/'/g, ''); }
const script = readFileSync(join(P, 'script.txt'), 'utf8').replace(/\s+/g, ' ').trim().split(' ');
const S = script.map(norm), H = heard.map((x) => x.n);
const same = (a, b) => a === b || (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)));
const n = S.length, m = H.length;
const D = Array.from({length: n + 1}, (_, i) => Float32Array.from({length: m + 1}, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + (same(S[i - 1], H[j - 1]) ? 0 : 1), D[i - 1][j] + 1, D[i][j - 1] + 1);
const match = new Array(n).fill(-1), exact = new Array(n).fill(false);
for (let i = n, j = m; i > 0 && j >= 0;) {
  if (j > 0 && D[i][j] === D[i - 1][j - 1] + (same(S[i - 1], H[j - 1]) ? 0 : 1)) { match[i - 1] = j - 1; exact[i - 1] = same(S[i - 1], H[j - 1]); i--; j--; }
  else if (D[i][j] === D[i - 1][j] + 1) i--;
  else j--;
}
// times: matched words take whisper's times (a split word keeps the following unmatched pieces);
// unmatched script words share the gap between their neighbours
const out = script.map((w, i) => ({w, s: null, e: null}));
for (let i = 0; i < n; i++) if (match[i] >= 0) {
  const j = match[i]; let e = heard[j].e;
  for (let k = j + 1; k < m && !match.includes(k) && (i + 1 >= n || match[i + 1] < 0 || k < match[i + 1]); k++) e = heard[k].e;
  out[i].s = heard[j].s; out[i].e = e;
}
for (let i = 0; i < n;) {
  if (out[i].s != null) { i++; continue; }
  let k = i; while (k < n && out[k].s == null) k++;
  const a = i > 0 ? out[i - 1].e : 0, b = k < n ? out[k].s : (out[i - 1]?.e ?? 0) + 0.3 * (k - i);
  const len = script.slice(i, k).reduce((x, w) => x + w.length, 0) || 1;
  let c = a;
  for (let q = i; q < k; q++) { const d = (b - a) * script[q].length / len; out[q].s = +c.toFixed(3); out[q].e = +(c + d).toFixed(3); c += d; }
  i = k;
}
const SNAP = argv.includes('--snap') || (!DTW && !argv.includes('--raw')) ? 1 : 0;
for (let i = 0; SNAP && i < n; i++) {
  const a = Math.max(0, Math.round(out[i].s * 100) - 4), b = Math.min(env.length - 1, Math.round(Math.min(out[i].e, out[i].s + 0.45) * 100));
  if (b <= a + 2) continue;
  let k = a; for (let x = a; x <= b; x++) if (env[x] < env[k]) k = x;
  const peak = Math.max(...env.slice(k, Math.min(env.length, k + 15)));
  let on = k; while (on < b && env[on] < env[k] + (peak - env[k]) * 0.2) on++;
  const ns = on / 100;
  if (ns > out[i].s && ns < out[i].e - 0.04 && (i + 1 >= n || ns < out[i + 1].s)) { out[i].s = ns; if (i) out[i - 1].e = Math.min(out[i - 1].e, ns); }
}
for (let i = 0; i < n; i++) { out[i].s = +(+out[i].s).toFixed(3); out[i].e = +Math.max(out[i].s + 0.05, +out[i].e).toFixed(3); if (i && out[i].s < out[i - 1].s) out[i].s = out[i - 1].s; }
writeFileSync(join(M, 'words.json'), JSON.stringify(out));
const miss = exact.filter((x) => !x).length;
console.log(`timed ${n} script words in ${((Date.now() - t) / 1000).toFixed(1)} s with ${model.split('/').pop()}${DTW ? ' (token timestamps)' : ''}; ${n - miss} heard exactly, ${miss} matched loosely or placed between neighbours -> media/words.json`);
if (miss > n * 0.15) console.log(`WARN: ${miss} of ${n} words were not heard as written. Listen-check: does the voice read the script exactly?`);
