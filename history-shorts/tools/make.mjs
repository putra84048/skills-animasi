#!/usr/bin/env node
// short.json + pictures + voice -> finished 9:16 Short.
// Usage: node tools/make.mjs projects/<name> [--sheet] [--draft] [--still <shotId>] [--frames <f1,f2>]
//   --sheet   stop after the checks and a contact sheet (out/sheet.jpg: 3 frames per shot)
//   --still   one full-size frame from the middle of one shot (out/still_<id>.png)
//   --draft   540x960 render (fast preview)
//   --frames  120,340 (without --still): half-size JPEGs of those frames in out/frames/
//   --mix     re-do only the sound (music + effects + master) on the last render, in seconds
//   --nosound keep the voice alone (no music, no effects, no mastering)
//   --check   stop after the checks and the effect rates (out/CHECKS.md, out/EFFECTS.md, out/DIRECTOR.md)
import {readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, appendFileSync, rmSync, renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join, resolve, dirname, basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import os from 'node:os';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {resolvePlan, loadImages, FPS} from './resolve.mjs';
import {trackVideo} from './track.mjs';
import {mix} from './sound.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flag = (f) => argv.includes(f);
const opt = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; };
const projArg = argv.find((a, i) => !a.startsWith('--') && !['--still', '--frames'].includes(argv[i - 1]));
if (!projArg) { console.log('usage: node tools/make.mjs projects/<name> [--sheet] [--draft] [--still s03]'); process.exit(1); }
const P = resolve(projArg);
const OUT = join(P, 'out');
mkdirSync(OUT, {recursive: true});
const T0 = Date.now();
const secs = (t) => ((Date.now() - t) / 1000).toFixed(1) + ' s';
const sha = (x) => createHash('sha256').update(x).digest('hex');
const log = (s) => { console.log(s); appendFileSync(join(OUT, 'RUNLOG.md'), s + '\n'); };
const local = existsSync(join(ROOT, 'local.json')) ? JSON.parse(readFileSync(join(ROOT, 'local.json'), 'utf8')) : {};
const concurrency = local.concurrency || Math.max(1, Math.floor(os.cpus().length * 0.7));

const short = JSON.parse(readFileSync(join(P, 'short.json'), 'utf8'));
const M = join(P, 'media');   // pictures, voice, words, sfx, music: the only folder the renderer sees
log(`\n## Run ${new Date().toISOString()}  ${basename(P)}  ${argv.filter((a) => a.startsWith('--')).join(' ')}`);

// 1. faces: find them once per picture with the Mac's Vision framework (tools/faces.swift)
const facesBin = join(ROOT, '.cache', 'faces');
if (process.platform === 'darwin' && !existsSync(facesBin)) {
  mkdirSync(dirname(facesBin), {recursive: true});
  const r = spawnSync('swiftc', ['-O', join(ROOT, 'tools', 'faces.swift'), '-o', facesBin], {encoding: 'utf8'});
  if (r.status) { console.error('Could not build the face finder (needs Xcode command line tools: xcode-select --install)\n' + r.stderr); process.exit(1); }
}
const need = [];
for (const rel of Object.values(short.images || {})) {
  const f = join(M, rel), fj = f.replace(/\.[a-z0-9]+$/i, '.faces.json');
  if (!existsSync(f)) { log(`- MISSING picture ${rel}`); continue; }
  if (!existsSync(fj) || statSync(fj).mtimeMs < statSync(f).mtimeMs) need.push(f);
}
// video clips (image-to-video shots): track faces on every frame so the eyes follow them
for (const f of need.filter((f) => /\.(mp4|mov|webm)$/i.test(f))) {
  const t = Date.now();
  const o = trackVideo(f, facesBin);
  log(`- faces: tracked ${basename(f)} in ${secs(t)}: ${o.note}`);
}
need.splice(0, need.length, ...need.filter((f) => !/\.(mp4|mov|webm)$/i.test(f)));
if (need.length) {
  const t = Date.now();
  const r = spawnSync(facesBin, need, {encoding: 'utf8', maxBuffer: 64 << 20});
  if (r.status) { console.error(r.stderr); process.exit(1); }
  for (const o of JSON.parse(r.stdout)) {
    const fj = o.file.replace(/\.[a-z0-9]+$/i, '.faces.json');
    // keep hand-placed faces (manual: true) if someone fixed a miss
    if (existsSync(fj) && JSON.parse(readFileSync(fj, 'utf8')).manual) continue;
    writeFileSync(fj, JSON.stringify(o, null, 1));
  }
  log(`- faces: looked at ${need.length} picture(s) in ${secs(t)}`);
}
const images = loadImages(M, short);
const missing = Object.entries(images).filter(([, v]) => !v).map(([k]) => k);
if (missing.length) { log(`### MISSING PICTURES: ${missing.join(', ')}`); process.exit(2); }

// 2. words + plan
const words = JSON.parse(readFileSync(join(M, short.words || 'words.json'), 'utf8'));
const res = resolvePlan(short, words, images);
const report = ['# Checks ' + new Date().toISOString(), '', ...(res.errors.length ? res.errors.map((e) => '- ERROR ' + e) : []), ...(res.warnings.map((w) => '- WARN ' + w)), ...(!res.errors.length && !res.warnings.length ? ['- No problems found.'] : [])];
writeFileSync(join(OUT, 'CHECKS.md'), report.join('\n') + '\n');
if (res.errors.length) { log('### PLAN CHECK FAILED (out/CHECKS.md)\n' + res.errors.map((e) => '- ' + e).join('\n')); process.exit(2); }
log(`- plan: ${res.plan.shots.length} shots, ${(res.plan.durationInFrames / FPS).toFixed(1)} s, ${res.warnings.length} warning(s) -> out/CHECKS.md`);
res.warnings.forEach((w) => log('  - ' + w));
const plan = res.plan;
// effect rates against Voggle (research/MOTION_GAP.md) and what the auto-director added, shot by shot
const R = res.rates;
writeFileSync(join(OUT, 'EFFECTS.md'), ['# Effects per minute vs Voggle', '', `${(R.minutes * 60).toFixed(1)} s. Counted from the plan (exact for what is drawn). Voggle range = min-max of Julius, Mike, Horse, Mincemeat.`, '',
  '| Effect | Count | Ours /min | Voggle /min | |', '|---|---|---|---|---|', ...R.rows.map((r) => `| ${r.k} | ${r.n} | ${r.r.toFixed(1)} | ${r.lo}-${r.hi} | ${r.flag} |`), '',
  `In-picture events per shot: mean ${(R.eventsPerShot.reduce((a, b) => a + b, 0) / R.eventsPerShot.length).toFixed(1)}; shots with none: ${R.shotsWithout.join(', ') || 'none'}.`, ''].join('\n'));
writeFileSync(join(OUT, 'DIRECTOR.md'), ['# What the auto-director added (tools/direct.mjs)', '', ...(res.autoLog || [])].join('\n') + '\n');
log(`- effects: ${R.rows.filter((r) => r.flag !== 'ok').map((r) => `${r.k} ${r.flag}`).join('; ') || 'all within Voggle ranges'} -> out/EFFECTS.md, out/DIRECTOR.md`);
if (flag('--check')) process.exit(0);   // plan, checks and rates only (seconds)
writeFileSync(join(OUT, 'plan.json'), JSON.stringify(plan));
// 2b. sound only: re-mix the music, effects and master onto the last render (no picture render)
const outName = (short.slug || basename(P)) + (flag('--draft') ? '_draft' : '') + '.mp4';
const doSound = (file) => {
  if (flag('--nosound') || short.sound === false) return;
  const t = Date.now();
  const r = mix(plan, short, P, file, file);
  rmSync(file, {force: true});
  renameSync(r.tmp, file);
  log(`- sound: ${r.nFx} effects, ${r.lufs} LUFS, true peak ${r.tp} dBTP${r.missing.length ? `, no files for ${r.missing.join(', ')}` : ''} -> out/SOUND.md (${secs(t)})`);
};
if (flag('--mix')) {
  if (!existsSync(join(OUT, outName))) { log('### --mix needs a render first (out/' + outName + ')'); process.exit(1); }
  doSound(join(OUT, outName)); process.exit(0);
}
// face report for the review step: every picture, how many faces were found
const faceLines = Object.values(images).map((i) => `- ${i.key}: ${i.faces.length} face(s)${i.manualFaces ? ' (placed by hand)' : ''}, ${i.iw}x${i.ih}`);
writeFileSync(join(OUT, 'FACES.md'), '# Faces found per picture\n\n' + faceLines.join('\n') + '\n');

// 3. bundle (cached per engine version); the project folder is the public folder
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); });
walk(join(ROOT, 'src'));
const eh = sha(files.sort().map((f) => f + readFileSync(f)).join('|')).slice(0, 10);
const t1 = Date.now();
const serveUrl = await bundle({entryPoint: join(ROOT, 'src', 'index.jsx'), publicDir: M, outDir: join(ROOT, '.cache', 'bundle-' + basename(P) + '-' + eh)});
log(`- bundle ${secs(t1)}`);
const browserExecutable = local.browserExecutable || null;
const chromiumOptions = {gl: local.gl || 'angle'};
// the renderer plays the voice only; music, effects and the master are mixed after the render (tools/sound.mjs)
const inputProps = {plan: flag('--nosound') ? plan : {...plan, audio: {voice: plan.audio.voice, music: null, sfx: []}}};

const mid = (s) => s.from + Math.floor(s.dur / 2);
if (opt('--still')) {
  const id = opt('--still');
  const s = plan.shots.find((x) => x.id === id) || plan.shots[0];
  const comp = await selectComposition({serveUrl, id: 'Short', inputProps, browserExecutable, chromiumOptions});
  const fr = opt('--frames') ? parseInt(opt('--frames'), 10) : mid(s);
  await renderStill({composition: comp, serveUrl, output: join(OUT, `still_${s.id}.png`), frame: fr, inputProps, browserExecutable, chromiumOptions});
  log(`- still -> out/still_${s.id}.png (frame ${fr})`);
  process.exit(0);
}

// --frames 120,340,560 (no --still): full-size JPEGs of those frames in one browser (out/frames/), to check effects
if (opt('--frames') && !opt('--still')) {
  const dir = join(OUT, 'frames'); mkdirSync(dir, {recursive: true});
  const comp = await selectComposition({serveUrl, id: 'Short', inputProps, browserExecutable, chromiumOptions});
  const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
  for (const fr of opt('--frames').split(',').map((x) => parseInt(x, 10))) {
    await renderStill({composition: comp, serveUrl, output: join(dir, `f${String(fr).padStart(5, '0')}.jpg`), frame: fr, inputProps, browserExecutable, chromiumOptions, puppeteerInstance: browser, scale: 0.5, imageFormat: 'jpeg', jpegQuality: 85});
  }
  await browser.close({silent: true});
  log(`- frames -> out/frames/ (${opt('--frames')})`);
  process.exit(0);
}

if (flag('--sheet')) {
  const t = Date.now();
  const dir = join(OUT, 'sheet');
  rmSync(dir, {recursive: true, force: true}); mkdirSync(dir, {recursive: true});
  const comp = await selectComposition({serveUrl, id: 'Short', inputProps, browserExecutable, chromiumOptions});
  const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
  let n = 0;
  for (const s of plan.shots) {
    for (const [tag, fr] of [['a', s.from + Math.min(6, s.dur - 1)], ['b', mid(s)], ['c', s.from + s.dur - 2]]) {
      await renderStill({composition: comp, serveUrl, output: join(dir, `${String(n).padStart(3, '0')}_${s.id}${tag}.jpg`), frame: Math.max(s.from, fr), inputProps, browserExecutable, chromiumOptions, puppeteerInstance: browser, scale: 0.25, imageFormat: 'jpeg', jpegQuality: 80});
    }
    n++;
  }
  await browser.close({silent: true});
  const warnFor = (id) => res.warnings.some((w) => w.startsWith(id + ':'));
  const tiles = readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort().map((f) => {
    const id = f.slice(4, -5); const tag = f.slice(-5, -4); const s = plan.shots.find((x) => x.id === id);
    return {src: 'data:image/jpeg;base64,' + readFileSync(join(dir, f)).toString('base64'), label: `${id}${tag}`, text: tag === 'a' ? s.say : '', warn: tag === 'a' && warnFor(id)};
  });
  const sc = await selectComposition({serveUrl, id: 'Sheet', inputProps: {tiles}, browserExecutable, chromiumOptions});
  await renderStill({composition: sc, serveUrl, output: join(OUT, 'sheet.jpg'), inputProps: {tiles}, browserExecutable, chromiumOptions, imageFormat: 'jpeg', jpegQuality: 82});
  log(`- contact sheet -> out/sheet.jpg (${plan.shots.length} shots x 3 frames, ${secs(t)}); each shot = 3 tiles: start, middle, end`);
  process.exit(0);
}

// 4. render
const t2 = Date.now();
const comp = await selectComposition({serveUrl, id: 'Short', inputProps, browserExecutable, chromiumOptions});
const name = outName;
let last = -1;
await renderMedia({composition: comp, serveUrl, codec: 'h264', crf: flag('--draft') ? 26 : 17, outputLocation: join(OUT, name), inputProps, browserExecutable, chromiumOptions, concurrency, scale: flag('--draft') ? 0.5 : 1, audioBitrate: '192k',
  onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; process.stdout.write(` ${p * 10}%`); } }});
console.log('');
log(`- render -> out/${name} (${secs(t2)})`);
doSound(join(OUT, name));
log(`- done: out/${name} (total ${secs(T0)})`);
