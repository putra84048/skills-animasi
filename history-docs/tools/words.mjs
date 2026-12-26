// Word times from the voice itself (whisper.cpp), so every piece can land on its keyword.
// whisper-cli is found on the PATH or in /opt/homebrew/bin and /usr/local/bin; the model is the first ggml-*.bin in
// local.json "whisperModel", models/, ~/.cache/whisper-models or ~/.cache/whisper. Runs on the CPU (-ng).
// Install once on a Mac: brew install whisper-cpp, then node tools/words.mjs model (downloads ggml-base.en.bin, 148 MB).
import {existsSync, readdirSync, readFileSync, mkdirSync, unlinkSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import os from 'node:os';
import {ffmpeg} from './ff.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const local = existsSync(join(ROOT, 'local.json')) ? JSON.parse(readFileSync(join(ROOT, 'local.json'), 'utf8')) : {};

export function findWhisper() {
  const bins = ['whisper-cli', '/opt/homebrew/bin/whisper-cli', '/usr/local/bin/whisper-cli'];
  let bin = null;
  for (const b of bins) { const r = spawnSync(b, ['--help'], {encoding: 'utf8'}); if (!r.error) { bin = b; break; } }
  const dirs = [join(ROOT, 'models'), join(os.homedir(), '.cache', 'whisper-models'), join(os.homedir(), '.cache', 'whisper')];
  let model = local.whisperModel && existsSync(local.whisperModel) ? local.whisperModel : null;
  // prefer the most accurate model that is there
  const rank = (f) => ['large-v3-turbo', 'large', 'medium', 'small', 'base', 'tiny'].findIndex((k) => f.includes(k));
  if (!model) for (const d of dirs) {
    if (!existsSync(d)) continue;
    const fs = readdirSync(d).filter((f) => /^ggml-.*\.bin$/.test(f) && !/silero|vad/.test(f)).sort((a, b) => (rank(a) + 99) % 99 - (rank(b) + 99) % 99);
    if (fs.length) { model = join(d, fs[0]); break; }
  }
  return {bin, model, ok: !!(bin && model)};
}

// voice file -> whisper.cpp full JSON (tokens with times) at `out` (without extension: whisper adds .json)
export function wordTimes(wav, outBase) {
  const w = findWhisper();
  if (!w.ok) return {ok: false, why: !w.bin ? 'whisper-cli not found (brew install whisper-cpp)' : 'no whisper model (node tools/words.mjs model)'};
  const tmp = join(os.tmpdir(), `hd-words-${process.pid}.wav`);
  ffmpeg(['-y', '-i', wav, '-ar', '16000', '-ac', '1', tmp]);
  const r = spawnSync(w.bin, ['-ng', '-t', String(Math.max(2, Math.min(8, os.cpus().length - 2))), '-m', w.model, '-f', tmp, '-ojf', '-of', outBase, '-np'], {encoding: 'utf8'});
  try { unlinkSync(tmp); } catch {}
  if (r.status !== 0 || !existsSync(outBase + '.json')) return {ok: false, why: (r.stderr || '').split('\n').slice(-3).join(' ')};
  return {ok: true, file: outBase + '.json', model: w.model};
}

if (process.argv[1] && process.argv[1].endsWith('words.mjs') && process.argv[2] === 'model') {
  const d = join(ROOT, 'models');
  mkdirSync(d, {recursive: true});
  const f = join(d, 'ggml-base.en.bin');
  if (existsSync(f)) { console.log(`model already here: ${f}`); process.exit(0); }
  console.log('Downloading the whisper model ggml-base.en.bin (148 MB) from huggingface.co/ggerganov/whisper.cpp ...');
  const r = spawnSync('curl', ['-L', '--fail', '-o', f, 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin'], {stdio: 'inherit'});
  process.exit(r.status || 0);
}
