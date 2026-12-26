#!/usr/bin/env node
// Story + voice -> narrated 9:16 stickman Short.
// Usage: node tools/make.mjs projects/<name> [--draft] [--sheet] [--fix] [--force s03] [--no-audio]
//   --sheet  stop after the plan check, self-check and contact sheet (no video render)
//   --draft  720p preview render (faster; separate cache)
//   --fix    apply the self-check's safe fixes to story.json, then continue
import {readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, unlinkSync, appendFileSync, copyFileSync, rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join, resolve, dirname, basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import os from 'node:os';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {timeVoice, timeFromWords} from './timing.mjs';
import {resolveStory} from './resolve.mjs';
import {checkShot, applyFixes} from './check.mjs';
import {ffmpeg, durationOf} from './ff.mjs';
import {musicBed, addSfx, writeWav, SR} from './audio.mjs';
import {normalize, readWavF32} from './loud.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flag = (f) => argv.includes(f);
const opt = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; };
const projArg = argv.find((a) => !a.startsWith('--') && a !== opt('--force'));
if (!projArg) { console.log('usage: node tools/make.mjs projects/<name> [--sheet] [--draft] [--fix] [--force <shot>]'); process.exit(1); }
const P = resolve(projArg);
const OUT = join(P, 'out');
mkdirSync(OUT, {recursive: true});
const T0 = Date.now();
const secs = (t) => ((Date.now() - t) / 1000).toFixed(1) + ' s';
const sha = (x) => createHash('sha256').update(x).digest('hex');
const fileSha = (f) => sha(readFileSync(f));
const log = (s) => { console.log(s); appendFileSync(join(OUT, 'RUNLOG.md'), s + '\n'); };

// local settings (not shipped): browser path, gl, concurrency
const localFile = join(ROOT, 'local.json');
const local = existsSync(localFile) ? JSON.parse(readFileSync(localFile, 'utf8')) : {};
const concurrency = local.concurrency || Math.max(1, Math.floor(os.cpus().length * 0.7));

const storyFile = join(P, 'story.json');
let story = JSON.parse(readFileSync(storyFile, 'utf8'));
log(`\n## Run ${new Date().toISOString()}  ${basename(P)}  ${argv.filter((a) => a.startsWith('--')).join(' ')}`);

// 1. timing (cached by voice + sentences)
const voice = join(P, story.voice || 'voice.mp3');
if (!existsSync(voice)) { console.error(`No voice file at ${voice}. Record or generate the narration first (see SKILL.md, step 4).`); process.exit(1); }
const wordsFile = story.words ? join(P, story.words) : null;
const tKey = sha(fileSha(voice) + JSON.stringify(story.sentences) + JSON.stringify(story.timingOptions || {}) + (wordsFile ? fileSha(wordsFile) : ''));
const tFile = join(OUT, 'timing.json');
let timing = existsSync(tFile) ? JSON.parse(readFileSync(tFile, 'utf8')) : null;
if (!timing || timing.key !== tKey) {
  const t = Date.now();
  timing = {...(wordsFile ? timeFromWords(JSON.parse(readFileSync(wordsFile, 'utf8')), story.sentences, durationOf(voice)) : timeVoice(voice, story.sentences, story.timingOptions || {})), key: tKey};
  writeFileSync(tFile, JSON.stringify(timing, null, 1));
  log(`- timing: ${timing.sentences.length} sentences, ${timing.pauses} pauses, voice ${timing.duration} s, method ${timing.method} (${secs(t)})`);
}

// 2. plan check + self-check (+ fixes)
let res = resolveStory(story, timing);
if (res.errors.length) { log('### PLAN CHECK FAILED\n' + res.errors.map((e) => '- ' + e).join('\n')); process.exit(2); }
let issues = res.shots.flatMap(checkShot);
if (flag('--fix') && issues.some((i) => i.fix)) {
  const done = applyFixes(story, issues);
  writeFileSync(storyFile, JSON.stringify(story, null, 2));
  log('### FIXED\n' + done.map((d) => '- ' + d).join('\n'));
  res = resolveStory(story, timing);
  issues = res.shots.flatMap(checkShot);
}
const report = ['# Self-check ' + new Date().toISOString(), '', ...(res.warnings.map((w) => '- WARNING: ' + w)), ...(issues.length ? issues.map((i) => `- ${i.type} ${i.shot}: ${i.msg}${i.fix ? ' (auto-fixable: run with --fix)' : ''}`) : ['- No defects found.'])];
writeFileSync(join(OUT, 'CHECKS.md'), report.join('\n') + '\n');
log(`- self-check: ${issues.length} issue(s)${res.warnings.length ? `, ${res.warnings.length} warning(s)` : ''} -> out/CHECKS.md`);
issues.forEach((i) => log(`  - ${i.type} ${i.shot}: ${i.msg}`));

// 3. bundle once per engine version
const engineFiles = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : engineFiles.push(p); });
walk(join(ROOT, 'src'));
const engineHash = sha(engineFiles.sort().map((f) => f.slice(ROOT.length) + fileSha(f)).join('|') + readFileSync(join(ROOT, 'package.json'))).slice(0, 12);
const bundleDir = join(ROOT, '.cache', 'bundle-' + engineHash);
let serveUrl = bundleDir;
if (!existsSync(join(bundleDir, 'index.html'))) {
  const t = Date.now();
  serveUrl = await bundle({entryPoint: join(ROOT, 'src/index.js'), outDir: bundleDir, onProgress: () => {}});
  log(`- bundled engine ${engineHash} (${secs(t)})`);
}
const chromiumOptions = local.gl ? {gl: local.gl} : {};
const browser = await openBrowser('chrome', {browserExecutable: local.browserExecutable || null, chromiumOptions});

// 4. contact sheet (look check before any video render)
{
  const t = Date.now();
  const rows = res.shots.map((s) => ({shot: s, times: [Math.min(0.15, s.duration / 4), s.duration / 2, Math.max(0, s.duration - 0.15)], text: s.text, flags: issues.filter((i) => i.shot === s.id).map((i) => `${i.type}: ${i.msg}`)}));
  const comp = await selectComposition({serveUrl, id: 'Sheet', inputProps: {rows}, puppeteerInstance: browser});
  await renderStill({composition: comp, serveUrl, output: join(OUT, 'sheet.png'), inputProps: {rows}, puppeteerInstance: browser, imageFormat: 'png'});
  log(`- contact sheet -> out/sheet.png (${secs(t)})`);
}
if (flag('--sheet')) { await browser.close({silent: true}); log(`- done (sheet only) in ${secs(T0)}`); process.exit(0); }

// 5. render only the shots whose spec changed
const draft = flag('--draft');
const shotDir = join(OUT, draft ? 'shots-draft' : 'shots');
mkdirSync(shotDir, {recursive: true});
const before = {};
for (const f of readdirSync(shotDir)) if (f.endsWith('.mp4')) before[f] = fileSha(join(shotDir, f));
const files = [];
const rendered = [];
for (const s of res.shots) {
  const {sfx, start, text, ...visual} = s;
  const key = sha(engineHash + (draft ? 'draft' : 'full') + JSON.stringify(visual)).slice(0, 12);
  const file = join(shotDir, `${s.id}-${key}.mp4`);
  files.push(file);
  if (existsSync(file) && opt('--force') !== s.id) continue;
  for (const f of readdirSync(shotDir)) if (f.startsWith(s.id + '-') && f !== basename(file)) unlinkSync(join(shotDir, f));
  const t = Date.now();
  const comp = await selectComposition({serveUrl, id: 'Shot', inputProps: {shot: visual}, puppeteerInstance: browser});
  await renderMedia({composition: comp, serveUrl, codec: 'h264', crf: 18, outputLocation: file, inputProps: {shot: visual}, puppeteerInstance: browser, concurrency, scale: draft ? 2 / 3 : 1, chromiumOptions, muted: true});
  rendered.push(s.id);
  log(`- rendered ${s.id} (${s.duration.toFixed(2)} s, ${s.frames} frames) in ${secs(t)}`);
}
await browser.close({silent: true});
const after = {};
for (const f of readdirSync(shotDir)) if (f.endsWith('.mp4')) after[f] = fileSha(join(shotDir, f));
const kept = Object.keys(after).filter((f) => before[f] === after[f]);
log(`- shots re-rendered: ${rendered.length ? rendered.join(', ') : 'none'}; unchanged (byte-identical sha256): ${kept.length}`);
writeFileSync(join(OUT, draft ? 'hashes-draft.json' : 'hashes.json'), JSON.stringify({at: new Date().toISOString(), rendered, before, after}, null, 1));

// 6. join shots, add voice + music + sfx
const list = join(OUT, 'concat.txt');
writeFileSync(list, files.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'));
const silent = join(OUT, 'picture.mp4');
ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
const total = res.shots.reduce((n, s) => n + s.frames, 0) / 30;
const slug = (story.slug || basename(P)) + (draft ? '-draft' : '');
const final = join(OUT, slug + '.mp4');
if (flag('--no-audio')) { copyFileSync(silent, final); }
else {
  const t = Date.now();
  const n = Math.ceil(total * SR);
  const music = story.music === 'none' ? new Float32Array(n) : musicBed(total, story.music || 'bright');
  const fx = new Float32Array(n);
  for (const s of res.shots) for (const x of s.sfx || []) addSfx(fx, x.name, s.start + x.at, x.gain ?? 1);
  writeWav(join(OUT, 'music.wav'), music);
  for (let i = 0; i < fx.length; i++) fx[i] *= 0.25;   // 12 dB headroom so stacked effects never clip the stem
  writeWav(join(OUT, 'sfx.wav'), fx);
  const mv = story.musicVolume ?? 0.4;
  const fxv = story.sfxVolume ?? (story.look === 'crackpot' ? 0.35 : 0.5);
  // pass 1: mix to raw float; pass 2 (JS): measure, gain to -14 LUFS, look-ahead limit so the true peak stays
  // under -3.2 dBFS (AAC adds up to ~1 dB), re-measure; then mux. Remotion's ffmpeg has no limiter or meter.
  const raw = join(OUT, 'mix-raw.wav');
  ffmpeg(['-i', voice, '-i', join(OUT, 'music.wav'), '-i', join(OUT, 'sfx.wav'), '-filter_complex',
    `[0:a]aresample=44100,aformat=channel_layouts=mono,apad[v];[1:a]volume=${mv}[m];[2:a]volume=${fxv * 4}[s];[v][m][s]amix=inputs=3:duration=first:normalize=0,atrim=0:${total.toFixed(3)},volume=0.25[a]`,
    '-map', '[a]', '-ac', '1', '-ar', String(SR), '-c:a', 'pcm_s16le', raw]);   // 12 dB headroom: the slim ffmpeg only writes 16-bit
  const mix = readWavF32(raw);
  const L = normalize(mix, SR, {target: story.lufs ?? -14, ceiling: -3.2});
  writeWav(join(OUT, 'mix.wav'), L.y);
  rmSync(raw, {force: true});
  ffmpeg(['-i', silent, '-i', join(OUT, 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', total.toFixed(3), final]);
  log(`- mixed voice + music + sfx: ${L.before.toFixed(1)} -> ${L.after.toFixed(1)} LUFS, true peak ${L.tp.toFixed(1)} dBFS before AAC (${secs(t)})`);
}
log(`- FINAL: ${final} (${durationOf(final).toFixed(2)} s) — total time ${secs(T0)}`);
