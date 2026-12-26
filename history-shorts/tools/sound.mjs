// The sound step: a quiet music bed under the voice, short sound effects cued from the events the engine
// already places (whip cuts, smears, punches, jolts, sprites, stamps, pins, handwriting) plus a few word
// families (splash, crash, boom, bell), then one mix mastered to about -14 LUFS (YouTube).
// The story never lists sounds by hand; it can only switch them off or add one (short.json "sound").
//
// Sounds come from files you own, found by class name (first match wins):
//   projects/<name>/media/sfx/<class>_<n>.(wav|mp3)   ->   sounds/<class>_<n>.(wav|mp3)   (skill folder)
// Music: short.json "sound.music" (path inside media/ or sounds/music/), else media/music.(mp3|wav), else
// the first file in sounds/music/. No files = that part is skipped and the Short keeps the voice alone.
//
// Usage (make.mjs calls these): cues(plan, short, P) -> cue list; mix(plan, short, P, videoIn, videoOut)
import {existsSync, readdirSync, writeFileSync, readFileSync, rmSync} from 'node:fs';
import {join, dirname, resolve, basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {FFMPEG} from './ff.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SR = 48000;
const env = {...process.env, DYLD_LIBRARY_PATH: FFMPEG.includes('/') ? dirname(FFMPEG) : '', LD_LIBRARY_PATH: FFMPEG.includes('/') ? dirname(FFMPEG) : ''};
const ff = (args, input) => {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-nostats', ...args], {env, input, maxBuffer: 1 << 30});
  if (r.status !== 0) throw new Error('ffmpeg ' + args.join(' ') + '\n' + String(r.stderr).slice(-1500));
  return r;
};

// --- the rules -----------------------------------------------------------------------------------------------
// Level of each class: its loudest 100 ms sits this many dB below the voice's average speaking level.
// "Felt, not heard" (CB rule): every effect stays under the voice.
export const CLASSES = {
  whoosh:   {rel: -11, align: 'peak',  prio: 3, what: 'whip-pan cut, set swap'},
  swish:    {rel: -14, align: 'peak',  prio: 2, what: 'smear on a pose swap, a thrown prop'},
  thud:     {rel: -9,  align: 'onset', prio: 5, what: 'punch-in, whole-frame jolt, a landing'},
  pop:      {rel: -12, align: 'onset', prio: 4, what: 'map pin, burst, something appearing'},
  stamp:    {rel: -7,  align: 'onset', prio: 6, what: 'stamp on a document'},
  scribble: {rel: -16, align: 'onset', prio: 1, what: 'handwriting, a route line drawing'},
  poof:     {rel: -12, align: 'onset', prio: 4, what: 'dust puff'},
  coins:    {rel: -12, align: 'onset', prio: 4, what: 'coin rain, a coin toss'},
  splash:   {rel: -8,  align: 'onset', prio: 6, what: 'word: water, sea, river, splash, drown, sank'},
  crash:    {rel: -8,  align: 'onset', prio: 6, what: 'word: crash, smash, shattered, collapsed'},
  boom:     {rel: -8,  align: 'onset', prio: 6, what: 'word: cannon, gun, shot, fired, exploded'},
  bell:     {rel: -12, align: 'onset', prio: 5, what: 'word: bell, bells, church bell'},
};
const WORDS = [
  ['splash', /^(water|sea|seas|river|lake|splash\w*|drown\w*|sank|sink\w*|overboard|ocean|waves?)$/],
  ['crash', /^(crash\w*|smash\w*|shatter\w*|collaps\w*|broke|destroyed|wrecked)$/],
  ['boom', /^(cannons?|guns?|shot|shots|fired|explod\w*|explosion|blew|bomb\w*)$/],
  ['bell', /^(bells?)$/],
];
const MIN_GAP = 0.3;          // s between any two effects (the louder class wins)
const MUSIC_REL = -21;        // music's average level vs the voice's average speaking level (dB)
const MUSIC_TAIL_LIFT = 5;    // dB the music comes up after the last word
const TARGET = {I: -14, TP: -1.5, LRA: 11};

// --- 1. cues from the plan ------------------------------------------------------------------------------------
export function cues(plan, short = {}) {
  const fps = plan.fps, cfg = short.sound || {};
  if (cfg.sfx === false) return [];
  const off = new Set(cfg.off || []);
  const list = [];
  const add = (t, cls, why, shot, extra = {}) => { if (!off.has(shot) && !off.has(cls)) list.push({t, cls, why, shot, ...extra}); };
  for (const s of plan.shots) {
    const t0 = s.from / fps, T = (f) => t0 + f / fps;
    if (s.join === 'whip' && s.from > 0) add(T(1), 'whoosh', 'whip cut', s.id);
    for (const x of (s.setSwap || []).slice(1)) add(T(x.f), 'whoosh', 'set swap', s.id);
    for (const p of s.punches || []) add(T(p.f), 'thud', 'punch-in', s.id);
    for (const j of s.jolts || []) add(T(j.f), 'thud', 'jolt', s.id);
    for (const k of s.shake || []) add(T(k.f), 'thud', 'shake', s.id);
    for (const L of s.layers || []) for (const m of L.smears || []) add(T(m.f), 'swish', `smear (${L.key})`, s.id);
    for (const x of s.fx || []) {
      const coin = /coin/i.test(x.img?.key || '');
      if (x.type === 'toss') add(T(x.f), coin ? 'coins' : 'swish', `toss (${x.img?.key || ''})`, s.id);
      else if (x.type === 'rain' && coin) add(T(x.f + 4), 'coins', 'coin rain', s.id);
      else if (x.type === 'burst') add(T(x.f), 'pop', `burst (${x.img?.key || ''})`, s.id);
      else if (x.type === 'puff') add(T(x.f), 'poof', 'dust puff', s.id);
    }
    for (const g of s.gfx || []) {
      if (g.type === 'pin') add(T(g.f + 3), 'pop', 'map pin', s.id);
      else if (g.type === 'stamp') add(T(g.f + 3), 'stamp', 'stamp', s.id);
      else if (g.type === 'write') add(T(g.f), 'scribble', 'handwriting', s.id, {dur: g.n / fps});
      else if (g.type === 'route') add(T(g.f), 'scribble', 'route line', s.id, {dur: g.n / fps, rel: -4});
    }
  }
  // word families (only where no event sound is already near)
  for (const w of plan.words || []) {
    const n = w.w.toLowerCase().replace(/[^a-z']/g, '');
    for (const [cls, re] of WORDS) if (re.test(n)) {
      const shot = plan.shots.find((s) => w.f >= s.from && w.f < s.from + s.dur);
      add(w.f / fps, cls, `word "${w.w}"`, shot?.id);
    }
  }
  // the plan's own per-shot "sfx" entries are kept as they are (file + time)
  for (const x of plan.audio?.sfx || []) list.push({t: x.f / fps, file: x.src, why: 'plan sfx', shot: '', gainLin: x.volume ?? 0.5});
  for (const a of cfg.add || []) list.push({t: a.t, cls: a.class, why: 'added by the story', shot: a.shot || ''});
  // spacing: within MIN_GAP keep the higher-priority class
  list.sort((a, b) => a.t - b.t);
  const kept = [];
  for (const c of list) {
    const prev = kept[kept.length - 1];
    if (prev && c.t - prev.t < MIN_GAP && !c.file && !prev.file) {
      if ((CLASSES[c.cls]?.prio ?? 0) > (CLASSES[prev.cls]?.prio ?? 0)) kept[kept.length - 1] = c;
      continue;
    }
    kept.push(c);
  }
  return kept;
}

// --- audio helpers ------------------------------------------------------------------------------------------
// Remotion's own ffmpeg only writes WAV (16-bit), so audio goes in and out as WAV and is mixed here in floats
const decode = (file) => {
  const b = ff(['-i', file, '-vn', '-f', 'wav', '-c:a', 'pcm_s16le', '-ac', '2', '-ar', String(SR), '-']).stdout;
  let p = 12;
  while (p + 8 <= b.length && b.toString('ascii', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
  p += 8;
  const n = Math.floor((b.length - p) / 2), a = new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = b.readInt16LE(p + 2 * i) / 32768;
  return a;
};
const writeWav = (file, a) => {
  let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i]));
  const k = m > 0.5 ? 0.5 / m : 1;   // headroom; the master sets the final level
  const b = Buffer.alloc(44 + a.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + a.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(a.length * 2, 40);
  for (let i = 0; i < a.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(a[i] * k * 32767))), 44 + 2 * i);
  writeFileSync(file, b);
};
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
const lin = (d) => Math.pow(10, d / 20);
// RMS of each window (stereo interleaved), in dB
const windows = (a, sec) => {
  const n = Math.max(1, Math.floor(sec * SR)), out = [];
  for (let i = 0; i + 2 * n <= a.length || (i === 0 && a.length); i += 2 * n) {
    let s = 0; const end = Math.min(a.length, i + 2 * n);
    for (let j = i; j < end; j++) s += a[j] * a[j];
    out.push(db(Math.sqrt(s / Math.max(1, end - i))));
    if (end >= a.length) break;
  }
  return out;
};
// average level of the loud part (windows within 30 dB of the loudest): speech or music "speaking level"
const activeLevel = (a, sec = 0.4) => {
  const w = windows(a, sec), top = Math.max(...w), on = w.filter((x) => x > top - 30);
  return db(Math.sqrt(on.reduce((s, x) => s + lin(x) ** 2, 0) / on.length));
};
const peakIndex = (a) => { let m = 0, k = 0; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > m) { m = v; k = i; } } return {m, at: Math.floor(k / 2) / SR}; };
const onsetOf = (a) => { const {m} = peakIndex(a); for (let i = 0; i < a.length; i++) if (Math.abs(a[i]) > m * 0.1) return Math.floor(i / 2) / SR; return 0; };

// the files for one class: project media/sfx first, then the skill's sounds/
const filesFor = (cls, P) => {
  for (const dir of [join(P, 'media', 'sfx'), join(ROOT, 'sounds')]) {
    if (!existsSync(dir)) continue;
    const f = readdirSync(dir).filter((x) => new RegExp(`^${cls}_\\d+\\.(wav|mp3|m4a|aif|aiff|ogg)$`, 'i').test(x)).sort();
    if (f.length) return f.map((x) => join(dir, x));
  }
  return [];
};
const musicFile = (short, P) => {
  const m = short.sound?.music;
  if (m === false) return null;
  if (m) for (const p of [join(P, 'media', m), join(ROOT, 'sounds', 'music', m), join(ROOT, 'sounds', m)]) if (existsSync(p)) return p;
  for (const e of ['mp3', 'wav', 'm4a']) if (existsSync(join(P, 'media', 'music.' + e))) return join(P, 'media', 'music.' + e);
  const d = join(ROOT, 'sounds', 'music');
  if (existsSync(d)) { const f = readdirSync(d).filter((x) => /\.(mp3|wav|m4a)$/i.test(x)).sort(); if (f.length) return join(d, f[0]); }
  return null;
};

// --- 2. the mix ---------------------------------------------------------------------------------------------
// videoIn: the rendered MP4 (its picture is kept, its audio replaced). Writes videoOut and out/SOUND.md.
export function mix(plan, short, P, videoIn, videoOut) {
  const OUT = join(P, 'out');
  const fps = plan.fps, total = plan.durationInFrames / fps, N = Math.ceil(total * SR);
  const bus = new Float32Array(N * 2);
  const report = ['# Sound (tools/sound.mjs)', ''];
  // voice
  const voice = decode(join(P, 'media', plan.audio.voice));
  const vLevel = activeLevel(voice);
  for (let i = 0; i < Math.min(voice.length, bus.length); i++) bus[i] += voice[i];
  report.push(`- voice: ${plan.audio.voice}, speaking level ${vLevel.toFixed(1)} dBFS`);
  const lastWord = Math.max(...(plan.words || []).map((w) => w.fe)) / fps || total;
  // music
  const mf = musicFile(short, P);
  if (mf) {
    const m = decode(mf);
    const g0 = lin(vLevel + (short.sound?.musicRel ?? MUSIC_REL) - activeLevel(m, 1.0));
    // skip any silence at the head of the track (first sample above -40 dBFS)
    let head = 0; while (head < m.length && Math.abs(m[head]) < 0.01) head++;
    const start = short.sound?.musicStart != null ? Math.round(short.sound.musicStart * SR) * 2 : head - (head % 2);
    const len = m.length - start, xf = Math.floor(1.0 * SR) * 2;   // loop with a 1 s crossfade if the track is short
    for (let i = 0, k = start; i < bus.length; i += 2, k += 2) {
      let pos = k - start;
      const loopLen = len - xf;
      let idx = start + (pos % loopLen), x = 1, y = 0, idx2 = -1;
      if (pos >= loopLen && (pos % loopLen) < xf) { idx2 = start + loopLen + (pos % loopLen); x = (pos % loopLen) / xf; y = 1 - x; }
      const t = i / 2 / SR;
      const lift = t > lastWord ? lin(MUSIC_TAIL_LIFT * Math.min(1, (t - lastWord) / 0.4)) : 1;
      const fade = Math.min(1, t / 0.15) * Math.min(1, (total - t) / 1.2);
      const g = g0 * lift * Math.max(0, fade);
      for (let c = 0; c < 2; c++) {
        let v = (m[idx + c] ?? 0) * x;
        if (idx2 >= 0) v += (m[idx2 + c] ?? 0) * y;
        bus[i + c] += v * g;
      }
    }
    report.push(`- music: ${basename(mf)}, ${(short.sound?.musicRel ?? MUSIC_REL)} dB under the voice, +${MUSIC_TAIL_LIFT} dB after the last word, fade-out 1.2 s`);
  } else report.push('- music: none found (sounds/music/ or media/music.mp3); voice and effects only');
  // effects
  const list = cues(plan, short), used = {}, rot = {}, missing = new Set(), cache = {};
  report.push('', '| Time | Shot | Class | Why | File | Level |', '|---|---|---|---|---|---|');
  for (const c of list) {
    let file = c.file ? join(P, 'media', c.file) : null, gainDb = 0;
    if (!file) {
      const fs = filesFor(c.cls, P);
      if (!fs.length) { missing.add(c.cls); continue; }
      rot[c.cls] = (rot[c.cls] ?? -1) + 1;
      file = fs[rot[c.cls] % fs.length];
    }
    if (!cache[file]) { const a = decode(file); cache[file] = {a, lvl: Math.max(...windows(a, 0.1)), peak: peakIndex(a).at, onset: onsetOf(a)}; }
    const S = cache[file];
    const cl = CLASSES[c.cls] || {rel: -10, align: 'onset'};
    gainDb = c.gainLin != null ? db(c.gainLin) : vLevel + cl.rel + (c.rel ?? 0) + (short.sound?.sfxGain ?? 0) - S.lvl;
    const g = lin(gainDb);
    const lead = cl.align === 'peak' ? Math.min(S.peak, 0.35) : S.onset;
    let at = Math.round((c.t - lead) * SR) * 2, from = 0;
    if (at < 0) { from = -at; at = 0; }
    // long files (bells, scribbles) are trimmed to their event, with a 0.15 s fade
    const maxLen = Math.floor(((c.dur ?? (c.cls === 'bell' ? 2.5 : 1.6)) + 0.15) * SR) * 2;
    const len = Math.min(S.a.length - from, maxLen, bus.length - at), fl = Math.floor(0.15 * SR) * 2;
    for (let i = 0; i < len; i++) bus[at + i] += S.a[from + i] * g * Math.min(1, (len - i) / fl);
    used[c.cls || 'plan'] = (used[c.cls || 'plan'] || 0) + 1;
    report.push(`| ${c.t.toFixed(2)} | ${c.shot || ''} | ${c.cls || '-'} | ${c.why} | ${basename(file)} | ${(vLevel + cl.rel + (c.rel ?? 0)).toFixed(0)} dBFS |`);
  }
  const nFx = Object.values(used).reduce((a, b) => a + b, 0);
  report.splice(4, 0, `- effects: ${nFx} (${(nFx / total * 60).toFixed(1)}/min): ${Object.entries(used).map(([k, v]) => `${k} ${v}`).join(', ')}${missing.size ? `; no files for: ${[...missing].join(', ')} (skipped)` : ''}`);
  // master: two-pass loudnorm to -14 LUFS, true peak -1.5 dB
  const raw = join(OUT, 'mix_premaster.wav');
  writeWav(raw, bus);
  const inp = ['-i', raw];
  const p1 = ff([...inp, '-af', `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:print_format=json`, '-f', 'null', '-']);
  const j1 = JSON.parse(String(p1.stderr).match(/\{[\s\S]*?\}/g).pop());
  const wav = join(OUT, 'mix.wav');
  ff(['-y', ...inp, '-af', `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:measured_I=${j1.input_i}:measured_TP=${j1.input_tp}:measured_LRA=${j1.input_lra}:measured_thresh=${j1.input_thresh}:offset=${j1.target_offset}:linear=true:print_format=json`, '-ar', String(SR), wav]);
  rmSync(raw, {force: true});
  const tmp = videoOut.replace(/\.mp4$/, '.tmp.mp4');
  ff(['-y', '-i', videoIn, '-i', wav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp]);
  // measure the finished file
  const p3 = ff(['-i', tmp, '-vn', '-af', `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:print_format=json`, '-f', 'null', '-']);
  const j3 = JSON.parse(String(p3.stderr).match(/\{[\s\S]*?\}/g).pop());
  report.splice(5, 0, `- master: ${j3.input_i} LUFS integrated, true peak ${j3.input_tp} dBTP, LRA ${j3.input_lra} (target ${TARGET.I} LUFS, ${TARGET.TP} dBTP); before mastering ${j1.input_i} LUFS`);
  writeFileSync(join(OUT, 'SOUND.md'), report.join('\n') + '\n');
  return {tmp, lufs: +j3.input_i, tp: +j3.input_tp, nFx, missing: [...missing]};
}
