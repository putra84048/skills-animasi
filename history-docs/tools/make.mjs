#!/usr/bin/env node
// doc.json + pictures + voice -> the documentary.
// Usage: node tools/make.mjs projects/<name> [--sheet] [--draft] [--studio] [--chapter N]
//   --check    stop after the self-check (out/CHECKS.md): no pictures are drawn, takes a second
//   --sheet    stop after the self-check and the contact sheet (no video render)
//   --draft    half-size preview render (fast; its own cache)
//   --studio   write the props and print the command that opens the live preview (Remotion Studio)
//   --chapter  render only chapter N (the others are reused from the cache)
//   --bench    render 1 s and 5 s of chapter 1 and print the render speed and the render time for each length on the menu
//   --still S  one full-size frame at S seconds -> out/still_S.jpg (to look closely)
// The self-check also measures word sync (tools/sync.mjs): each piece against its word in the voice, target 90 % within ±0.15 s.
// After the render it measures the film for dead air (tools/deadair.mjs): silence over 0.5 s or a still stretch over 1.0 s fails.
// Chapters render separately and are cached: change one beat and only its chapter renders again.
import {readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, unlinkSync, appendFileSync, copyFileSync, rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join, resolve, dirname, basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import os from 'node:os';
import {timeVoice, timeFromWords} from './timing.mjs';
import {ffmpeg, durationOf} from './ff.mjs';
import {normalize, readWavF32} from './loud.mjs';
import {buildSfxTrack, writeSoundCredits} from './sfx.mjs';
import {mixWithVoice} from './sfx_mix.mjs';
import {checkChapter, frameMetrics, sumMetrics, eventGaps, spellCheck} from './check.mjs';
import {deadAir, deadAirReport} from './deadair.mjs';
import {syncReport, syncLines} from './sync.mjs';
import {filmSheet} from './filmsheet.mjs';
import {resolveDoc, chunkOffsets, FPS} from '../src/engine/resolve.js';
import {MAP_PX} from '../src/engine/layout.js';
import {sentencesOf, spokenSentence} from '../src/engine/text.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flag = (f) => argv.includes(f);
const opt = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; };
const projArg = argv.find((a, i) => !a.startsWith('--') && !['--chapter', '--still'].includes(argv[i - 1]));
if (!projArg) { console.log('usage: node tools/make.mjs projects/<name> [--sheet] [--draft] [--studio] [--chapter N]'); process.exit(1); }
const P = resolve(projArg);
const OUT = join(P, 'out');
mkdirSync(OUT, {recursive: true});
const T0 = Date.now();
const secs = (t) => ((Date.now() - t) / 1000).toFixed(1) + ' s';
const sha = (x) => createHash('sha256').update(x).digest('hex');
const fileSha = (f) => sha(readFileSync(f));
const log = (s) => { console.log(s); appendFileSync(join(OUT, 'RUNLOG.md'), s + '\n'); };
const local = existsSync(join(ROOT, 'local.json')) ? JSON.parse(readFileSync(join(ROOT, 'local.json'), 'utf8')) : {};
const concurrency = local.concurrency || Math.max(1, Math.floor(os.cpus().length * 0.7));
const SR = 44100;

const doc = JSON.parse(readFileSync(join(P, 'doc.json'), 'utf8'));
log(`\n## Run ${new Date().toISOString()}  ${basename(P)}  ${argv.filter((a) => a.startsWith('--')).join(' ')}`);

// 1. pictures
const lockF = join(P, 'pictures', 'lock.json');
const pics = existsSync(lockF) ? JSON.parse(readFileSync(lockF, 'utf8')) : {};
// every picture any piece names: prints, timeline items, people pinned to a map
const imgsOf = (x) => (x && typeof x === 'object' ? [...(typeof x.img === 'string' ? [x.img] : []), ...Object.values(x).flatMap(imgsOf)] : []);
const needed = [...new Set(doc.chapters.flatMap((c) => c.beats.flatMap((b) => (b.blocks || []).flatMap(imgsOf))))];
const missingPics = needed.filter((n) => !pics[n] || !existsSync(join(P, 'pictures', n)));
if (missingPics.length) { console.error(`Missing pictures: ${missingPics.join(', ')}\nAdd them to pictures.json and run: node tools/pictures.mjs fetch ${projArg}`); process.exit(1); }

// 2. voice chunks (one per chapter) -> one track with room for the chapter changes
const vj = join(P, 'voice', 'voice.json');
if (!existsSync(vj)) { console.error(`No voice yet. Make it (node tools/voice.mjs prep ${projArg}, then import), or a timing placeholder: node tools/voice.mjs say ${projArg}`); process.exit(1); }
const voice = JSON.parse(readFileSync(vj, 'utf8'));
if (voice.chunks.length !== doc.chapters.length) { console.error(`The voice has ${voice.chunks.length} chunks; doc.json has ${doc.chapters.length} chapters. Run voice.mjs prep again and redo the changed chunks.`); process.exit(1); }
if (voice.placeholder) log('- VOICE IS A PLACEHOLDER (computer speech, timing only). Never publish this render.');
const offsets = chunkOffsets(voice.chunks.map((c) => c.dur));

// 3. timing per chunk, cached. The spoken words are timed; each written word takes the time of its first spoken word.
const names = doc.names || [];
const tFile = join(OUT, 'timing.json');
const tCache = existsSync(tFile) ? JSON.parse(readFileSync(tFile, 'utf8')) : {};
const timing = {chapters: []};
for (const [ci, ch] of doc.chapters.entries()) {
  const file = join(P, voice.chunks[ci].file);
  const sents = ch.beats.flatMap((b) => sentencesOf(b.text));
  const sp = sents.map((s) => spokenSentence(s, names));
  const wordsF = join(P, 'voice', `words_${String(ci + 1).padStart(2, '0')}.json`);   // optional whisper.cpp output
  const key = sha(fileSha(file) + JSON.stringify(sp.map((x) => x.text)) + (existsSync(wordsF) ? fileSha(wordsF) : ''));
  let tm = tCache[ci]?.key === key ? tCache[ci].tm : null;
  if (!tm) {
    const t = Date.now();
    tm = existsSync(wordsF) ? timeFromWords(JSON.parse(readFileSync(wordsF, 'utf8')), sp.map((x) => x.text), durationOf(file)) : timeVoice(file, sp.map((x) => x.text));
    tCache[ci] = {key, tm};
    log(`- timed chapter ${ci + 1}: ${tm.sentences.length} sentences, ${tm.pauses} pauses, ${tm.duration} s, ${tm.method} (${secs(t)})`);
    tm.warnings.forEach((w) => log(`  - ${w}`));
  }
  const off = offsets[ci];
  timing.chapters.push({offset: off, dur: voice.chunks[ci].dur, sentences: sents.map((s, si) => {
    const ws = tm.sentences[si].words, map = sp[si].firstIdx;
    return {words: s.split(/\s+/).filter(Boolean).map((w, k) => {
      const a = ws[map[k]] || ws[ws.length - 1], z = ws[(map[k + 1] ?? ws.length) - 1] || a;
      return {w, t0: +(off + a.t0).toFixed(3), t1: +(off + z.t1).toFixed(3)};
    })};
  })});
}
writeFileSync(tFile, JSON.stringify(tCache));
// the silence map: every pause between two words of a chapter's voice (0.15 s or longer), for sanity checks by ear
writeFileSync(join(OUT, 'silence.txt'), '# chapter\tfrom_s\tto_s\tlength_s\tafter_word (chapter time, from the word times)\n' + Object.entries(tCache).flatMap(([ci, c]) => {
  const ws = (c.tm?.sentences || []).flatMap((x) => x.words || []);
  return ws.slice(1).map((w, i) => [ws[i], w]).filter(([a, b]) => b.t0 - a.t1 >= 0.15).map(([a, b]) => `${+ci + 1}\t${a.t1.toFixed(2)}\t${b.t0.toFixed(2)}\t${(b.t0 - a.t1).toFixed(2)}\t${a.w}`);
}).join('\n') + '\n');

// 4. maps: each map block gets its chart (land, grid, route and places in the map's own pixels)
const mapBlocks = doc.chapters.flatMap((c) => c.beats.flatMap((b) => (b.blocks || []).filter((x) => x.type === 'map')));
if (mapBlocks.length) {
  const {cutMap} = await import('./mapcut.mjs');
  for (const b of mapBlocks) {
    const [W, H] = MAP_PX[b.size || 'normal'] || MAP_PX.normal;
    try { b.chart = cutMap(b, {W, H}); } catch (e) { console.error(`map "${b.title || ''}": ${e.message}`); process.exit(2); }
  }
}

// 5. resolve + self-check
const res = resolveDoc(doc, pics, timing);
if (res.errors.length) { log('### PLAN CHECK FAILED\n' + res.errors.map((e) => '- ' + e).join('\n')); process.exit(2); }
const issues = res.chapters.flatMap((ch) => checkChapter(ch).map((i) => ({...i, ch: ch.index + 1})));
const M = sumMetrics(res.chapters.map(frameMetrics));
const EG = res.chapters.map(eventGaps).reduce((a, x) => (x.gap > a.gap ? x : a), {gap: 0, t: 0, over3: 0});
const metrics = [`- bare-desk seconds: ${M.bareSec.toFixed(1)}`, `- map share: ${(M.mapShare * 100).toFixed(0)} % of frames`, `- pieces per frame: ${M.perFrame.toFixed(1)} on average`,
  `- longest stretch with nothing new on screen: ${EG.gap.toFixed(1)} s at ${EG.t.toFixed(1)} s (aim for a new event every 1.5–3 s; ${res.chapters.map(eventGaps).reduce((n, x) => n + x.over3, 0)} stretches over 3 s)`];
// a map moment at least once a minute when the story moves: the longest stretch of the film with no map on screen
{
  const mt = res.chapters.flatMap((ch) => ch.items.filter((b) => b.type === 'map').map((b) => ch.gStart + b.tIn)).sort((a, b) => a - b);
  const last = res.chapters[res.chapters.length - 1], end = last ? last.gStart + last.dur : 0;
  if (mt.length) { const xs = [0, ...mt, end]; let g = 0; for (let i = 1; i < xs.length; i++) g = Math.max(g, xs[i] - xs[i - 1]); metrics.push(`- longest stretch without a map: ${g.toFixed(0)} s (when the story moves, aim for a map at least once a minute)`); }
}
const researchFile = join(P, 'research.md');
const spelling = existsSync(researchFile) ? spellCheck(res.chapters, readFileSync(researchFile, 'utf8')) : null;
const report = ['# Self-check ' + new Date().toISOString(), '', ...res.warnings.map((w) => '- CAMERA: ' + w),
  ...(issues.length ? issues.map((i) => `- ${i.type} (chapter ${i.ch}${i.id ? ', ' + i.id : ''}${i.t ? ' at ' + i.t : ''}): ${i.msg}`) : ['- No defects found.']),
  '', '## Frames (sampled twice a second)', ...metrics, '', '## Word sync (each piece against its word in the voice)', ...syncLines(syncReport(res.chapters, P)),
  '', '## Names and dates on the tapes (against research.md)', ...(spelling == null ? ['- no research.md in the project'] : spelling.length ? spelling.map((i) => `- ${i.t}: ${i.msg}`) : ['- every name and year on the tapes is in research.md'])];
writeFileSync(join(OUT, 'CHECKS.md'), report.join('\n') + '\n');
log(`- self-check: ${issues.length} issue(s), ${res.warnings.length} camera warning(s) -> out/CHECKS.md`);
metrics.forEach((m) => log('  ' + m));
log('  ' + syncLines(syncReport(res.chapters, P))[0].slice(2));
if (flag('--check')) { writeFileSync(join(OUT, 'props.json'), JSON.stringify({chapters: res.chapters, voice: 'voice.wav'})); process.exit(issues.length ? 3 : 0); }
[...res.warnings.map((w) => 'CAMERA ' + w), ...issues.map((i) => `${i.type} ch${i.ch} ${i.id} ${i.t}: ${i.msg}`)].forEach((s) => log('  - ' + s));
const total = res.chapters.reduce((n, c) => n + c.frames, 0) / FPS;

// 6. joined voice track (JS, sample-exact)
const joined = new Float32Array(Math.ceil(total * SR));
voice.chunks.forEach((c, i) => { const x = readWavF32(join(P, c.file)); const o = Math.round(offsets[i] * SR); joined.set(x.subarray(0, Math.max(0, joined.length - o)), o); });
const pub = join(OUT, 'public');
mkdirSync(join(pub, 'pictures'), {recursive: true});
writeWav(join(pub, 'voice.wav'), joined);
for (const n of needed) { const a = join(P, 'pictures', n), b = join(pub, 'pictures', n); if (!existsSync(b) || statSync(b).size !== statSync(a).size) copyFileSync(a, b); }
const props = {chapters: res.chapters, voice: 'voice.wav'};
writeFileSync(join(OUT, 'props.json'), JSON.stringify(props));
if (flag('--studio')) {
  console.log(`\nLive preview (opens in your browser; leave it running, Ctrl+C to stop):\n  cd "${ROOT}" && npx remotion studio src/index.js --props="${join(OUT, 'props.json')}" --public-dir="${pub}"\nPick the "Doc" composition.`);
  process.exit(0);
}

// 7. bundle once per engine + pictures
const {bundle} = await import('@remotion/bundler');
const {renderMedia, renderStill, selectComposition, openBrowser} = await import('@remotion/renderer');
const engineFiles = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : engineFiles.push(p); });
walk(join(ROOT, 'src'));
const engineHash = sha(engineFiles.sort().map((f) => f.slice(ROOT.length) + fileSha(f)).join('|') + readFileSync(join(ROOT, 'package.json'))).slice(0, 12);
const picHash = sha(needed.sort().map((n) => n + pics[n].bytes).join('|')).slice(0, 8);
const bundleDir = join(OUT, `.bundle-${engineHash}-${picHash}`);
for (const f of readdirSync(OUT)) if (f.startsWith('.bundle-') && join(OUT, f) !== bundleDir) rmSync(join(OUT, f), {recursive: true, force: true});
let serveUrl = bundleDir;
if (!existsSync(join(bundleDir, 'index.html'))) {
  const t = Date.now();
  serveUrl = await bundle({entryPoint: join(ROOT, 'src/index.js'), outDir: bundleDir, publicDir: pub, onProgress: () => {}});
  log(`- bundled engine ${engineHash} (${secs(t)})`);
}
const chromiumOptions = local.gl ? {gl: local.gl} : {};
const browser = await openBrowser('chrome', {browserExecutable: local.browserExecutable || null, chromiumOptions});

if (opt('--still')) {
  const gt = +opt('--still');
  const ch = res.chapters.find((c) => gt >= c.gStart && gt < c.gStart + c.dur) || res.chapters[res.chapters.length - 1];
  const comp = await selectComposition({serveUrl, id: 'Chapter', inputProps: {ch}, puppeteerInstance: browser});
  const f = join(OUT, `still_${gt.toFixed(1)}.jpg`);
  await renderStill({composition: comp, serveUrl, output: f, inputProps: {ch}, frame: Math.min(ch.frames - 1, Math.round((gt - ch.gStart) * FPS)), puppeteerInstance: browser, imageFormat: 'jpeg', jpegQuality: 88, chromiumOptions});
  await browser.close({silent: true});
  log(`- still at ${gt} s -> ${f}`);
  process.exit(0);
}
if (flag('--bench')) {
  // render 1 s and then 5 s of chapter 1 at full size; the difference is the speed without the start-up of each render
  const ch = res.chapters[0];
  const f0 = Math.max(0, Math.min(ch.frames - 150, Math.round((ch.beats[0].firstIn + 0.5) * FPS)));
  const comp = await selectComposition({serveUrl, id: 'Chapter', inputProps: {ch}, puppeteerInstance: browser});
  const timed = async (n) => {
    const t = Date.now();
    await renderMedia({composition: comp, serveUrl, codec: 'h264', crf: 18, outputLocation: join(OUT, 'bench.mp4'), inputProps: {ch}, puppeteerInstance: browser, concurrency, chromiumOptions, muted: true, frameRange: [f0, Math.min(ch.frames - 1, f0 + n - 1)]});
    return (Date.now() - t) / 1000;
  };
  const tA = await timed(30), tB = await timed(150);
  const s = Math.max(0.05, (tB - tA) / 4);
  await browser.close({silent: true});
  unlinkSync(join(OUT, 'bench.mp4'));
  log(`- bench: ${s.toFixed(2)} s of rendering per second of video on this computer (concurrency ${concurrency})`);
  for (const m of [1, 5, 10, 20]) log(`  - ${m} min film ≈ ${((s * m * 60) / 60).toFixed(0)} min to render`);
  process.exit(0);
}
// 8. contact sheet: one frame per beat, flagged where the self-check found something
{
  const t = Date.now();
  const tiles = [];
  for (const ch of res.chapters) {
    const comp = await selectComposition({serveUrl, id: 'Chapter', inputProps: {ch}, puppeteerInstance: browser});
    const moments = [{t: 1.0, label: `ch${ch.index + 1} opening`}, ...ch.beats.map((b) => ({t: b.sheetT, label: `${b.id}`}))];   // once the beat's pieces have landed
    for (const m of moments) {
      const f = join(OUT, `sheet_tmp.jpeg`);
      await renderStill({composition: comp, serveUrl, output: f, inputProps: {ch}, frame: Math.round(m.t * FPS), puppeteerInstance: browser, imageFormat: 'jpeg', jpegQuality: 70, scale: 0.25, chromiumOptions});
      const gt = ch.gStart + m.t;
      tiles.push({src: 'data:image/jpeg;base64,' + readFileSync(f).toString('base64'), label: `${Math.floor(gt / 60)}:${(gt % 60).toFixed(1).padStart(4, '0')}  ${m.label}`,
        flags: issues.filter((i) => i.ch === ch.index + 1 && i.id && i.id.startsWith(m.label)).map((i) => i.type)});
      unlinkSync(f);
    }
  }
  const sheetComp = await selectComposition({serveUrl, id: 'Sheet', inputProps: {tiles, title: `${doc.title} — contact sheet`}, puppeteerInstance: browser});
  await renderStill({composition: sheetComp, serveUrl, output: join(OUT, 'sheet.png'), inputProps: {tiles, title: `${doc.title} — contact sheet`}, puppeteerInstance: browser, imageFormat: 'png'});
  log(`- contact sheet (${tiles.length} frames) -> out/sheet.png (${secs(t)})`);
}
if (flag('--sheet')) { await browser.close({silent: true}); log(`- done (sheet only) in ${secs(T0)}`); process.exit(0); }

// 9. render chapters that changed
const draft = flag('--draft');
const only = opt('--chapter') ? +opt('--chapter') : null;
const chDir = join(OUT, draft ? 'chapters-draft' : 'chapters');
mkdirSync(chDir, {recursive: true});
const files = [];
let renderSecs = 0, renderFrames = 0;
for (const ch of res.chapters) {
  const key = sha(engineHash + picHash + (draft ? 'draft' : 'full') + JSON.stringify(ch)).slice(0, 12);
  const file = join(chDir, `c${String(ch.index + 1).padStart(2, '0')}-${key}.mp4`);
  files.push(file);
  if (existsSync(file) || (only && only !== ch.index + 1)) { if (!existsSync(file)) { console.error(`chapter ${ch.index + 1} has no render yet; run without --chapter first`); process.exit(1); } continue; }
  for (const f of readdirSync(chDir)) if (f.startsWith(`c${String(ch.index + 1).padStart(2, '0')}-`)) unlinkSync(join(chDir, f));
  const t = Date.now();
  const comp = await selectComposition({serveUrl, id: 'Chapter', inputProps: {ch}, puppeteerInstance: browser});
  await renderMedia({composition: comp, serveUrl, codec: 'h264', crf: 18, outputLocation: file, inputProps: {ch}, puppeteerInstance: browser, concurrency, scale: draft ? 0.5 : 1, chromiumOptions, muted: true});
  const s = (Date.now() - t) / 1000;
  renderSecs += s; renderFrames += ch.frames;
  log(`- rendered chapter ${ch.index + 1} "${ch.title}" (${(ch.frames / FPS).toFixed(1)} s, ${ch.frames} frames) in ${s.toFixed(1)} s (${(s / ch.frames).toFixed(3)} s/frame)`);
}
await browser.close({silent: true});

// 10. join + the voice, loudness-normalised (-14 LUFS, true peak under -1.5 dBFS)
const list = join(OUT, 'concat.txt');
writeFileSync(list, files.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'));
const picture = join(OUT, 'picture.mp4');
ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', picture]);
const sfx = doc.sound === false ? null : buildSfxTrack({chapters: res.chapters, total, sr: SR, projectDir: P, room: doc.room ? 'room' : doc.projector === false ? false : 'projector'});
const L = mixWithVoice(joined, sfx, {sr: SR, sfxGainDb: doc.sfxGain ?? -14, lufs: doc.lufs ?? -14, tp: -1.5, bedGainDb: doc.bedGain ?? sfx?.bedDb ?? -34});
writeWav(join(OUT, 'mix.wav'), L.y);
writeSoundCredits(P);
if (sfx) log(`- sounds: ${Object.entries(sfx.counts).map(([k, n]) => `${k} ${n}`).join(', ')} (${[...new Set(Object.values(sfx.from))].join(' + ')})`);
const slug = (doc.slug || basename(P)) + (draft ? '-draft' : '') + (voice.placeholder ? '-PLACEHOLDER-VOICE' : '');
const final = join(OUT, slug + '.mp4');
// The film's own encode. Chapters are cached at crf 18 (the film grain makes that ~37 Mbit/s); the film is encoded once
// from them at FILM_MBPS with x264 tuned for grain (preset slow), which keeps the grain's texture at 40 % of the size:
// 15 Mbit/s is about 1.9 MB per second of film. doc.json "bitrate": <Mbit/s> changes it; 0 keeps the crf 18 chapters as
// they are. Drafts keep their chapters as they are.
const FILM_MBPS = 15;
const mbps = draft ? 0 : (doc.bitrate ?? FILM_MBPS);
const vArgs = mbps > 0 ? ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'grain', '-b:v', `${mbps}M`, '-maxrate', `${Math.round(mbps * 4 / 3)}M`, '-bufsize', `${mbps * 2}M`] : ['-c:v', 'copy'];
const tEnc = Date.now();
ffmpeg(['-i', picture, '-i', join(OUT, 'mix.wav'), '-map', '0:v', '-map', '1:a', ...vArgs, '-c:a', 'aac', '-b:a', '192k', '-t', total.toFixed(3), '-movflags', '+faststart', final]);
if (mbps > 0) log(`- film encode: ${mbps} Mbit/s, x264 slow + grain, ${secs(tEnc)}`);
log(`- mix: ${L.before.toFixed(1)} -> ${L.after.toFixed(1)} LUFS, true peak ${L.tp.toFixed(1)} dBFS (before AAC)`);
if (renderFrames) log(`- render time: ${renderSecs.toFixed(1)} s for ${renderFrames} frames = ${(renderSecs / (renderFrames / FPS)).toFixed(2)} s per second of video${draft ? ' (draft, half size)' : ''}`);
log(`- FINAL: ${final} (${durationOf(final).toFixed(2)} s, ${(statSync(final).size / 1e6).toFixed(1)} MB) — total time ${secs(T0)}`);
// 11. dead air, measured on the film itself: no silence over 0.5 s, nothing still for over 1.0 s
{
  const t = Date.now();
  const d = deadAir(final);
  const lines = deadAirReport(d);
  appendFileSync(join(OUT, 'CHECKS.md'), `\n## Dead air (measured on ${basename(final)})\n` + lines.join('\n') + '\n');
  log(`- dead-air check ${d.ok ? 'passed' : 'FAILED'} (${secs(t)}) -> out/CHECKS.md`);
  lines.forEach((l) => log('  ' + l));
  if (!d.ok) process.exitCode = 4;
}
// 12. a contact sheet of the film (a frame every 2 s) to look at, and the trimmed voice as an mp3 for the user's editor
{
  const sh = filmSheet(final, join(OUT, slug + '_sheet.jpg'), {every: 2});
  log(`- film sheet: ${sh.out} (${sh.frames} frames, one every 2 s): look at it before showing the film`);
  if (!draft) { const mp3 = join(OUT, slug + '-voice.mp3'); ffmpeg(['-i', join(pub, 'voice.wav'), '-ac', '1', '-ar', '48000', '-b:a', '256k', mp3]); log(`- voice for an editor: ${mp3}`); }
}

function writeWav(file, x) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  writeFileSync(file, b);
}
