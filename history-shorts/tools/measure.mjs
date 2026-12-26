#!/usr/bin/env node
// Measures motion in a rendered video (ours or a reference), so a Short can be compared with the style on the
// same yardstick: node tools/measure.mjs <video.mp4> [more.mp4 ...]
// Samples 12 frames a second at 72x128 grey, masks the caption band (0.46-0.60 H), skips cuts, then reports:
//   - local events / min: a sharp change in part of the picture inside a shot (a swap, a prop, a sprite, a smear)
//   - moving share: % of time something inside the picture changes (camera pushes are too slow to count)
import {spawnSync} from 'node:child_process';
import {basename} from 'node:path';

const Wd = 72, Hd = 128, FPS = 12, B = 8;
const capTop = Math.floor(Hd * 0.46), capBot = Math.ceil(Hd * 0.60);
for (const file of process.argv.slice(2)) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `fps=${FPS},scale=${Wd}:${Hd},format=gray`, '-f', 'rawvideo', '-'], {maxBuffer: 1 << 30});
  if (r.status) { console.error(r.stderr.toString()); continue; }
  const buf = r.stdout, n = Math.floor(buf.length / (Wd * Hd));
  let events = 0, moving = 0, cuts = 0, counted = 0, refr = 0, skip = 0;
  for (let i = 1; i < n; i++) {
    const a = buf.subarray((i - 1) * Wd * Hd, i * Wd * Hd), b = buf.subarray(i * Wd * Hd, (i + 1) * Wd * Hd);
    let sum = 0, cnt = 0; const blocks = new Map();
    for (let y = 0; y < Hd; y++) {
      if (y >= capTop && y < capBot) continue;
      for (let x = 0; x < Wd; x++) {
        const d = Math.abs(a[y * Wd + x] - b[y * Wd + x]); sum += d; cnt++;
        const k = (y / B | 0) * 100 + (x / B | 0); blocks.set(k, (blocks.get(k) || 0) + d);
      }
    }
    const m = sum / cnt;
    if (m > 22) { cuts++; skip = 2; continue; }          // a cut (or a whole-frame whip): not a local change
    if (skip > 0) { skip--; continue; }
    counted++;
    const vals = [...blocks.values()].map((v) => v / (B * B));
    const hot = vals.filter((v) => v > 20).length / vals.length;   // blocks that changed sharply
    const warm = vals.filter((v) => v > 5).length / vals.length;   // blocks that changed at all
    if (warm > 0.02) moving++;
    if (refr > 0) refr--;
    else if (hot > 0.02 && hot < 0.75) { events++; refr = 3; }      // 0.25 s refractory: one event per change
  }
  const min = n / FPS / 60;
  console.log(`${basename(file)}: ${(n / FPS).toFixed(1)} s | cuts ${(cuts / min).toFixed(1)}/min | local events ${(events / min).toFixed(1)}/min | moving ${(100 * moving / Math.max(1, counted)).toFixed(0)} % of in-shot time`);
}
