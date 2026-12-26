// A contact sheet of any film: one small frame every N seconds, in rows, to look at the whole film at once.
// make writes out/<slug>_sheet.jpg (every 2 s) after each render. On its own:
//   node tools/filmsheet.mjs <film.mp4> [--every 2] [--cols 8] [--out sheet.jpg]   (--every 0.25 for a fast animation)
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {deflateSync, crc32} from 'node:zlib';
import {FFMPEG, durationOf} from './ff.mjs';

// the bundled ffmpeg has only the scale filter: frames come out at 1/every a second as raw RGB, are tiled here, and
// the grid goes back through ffmpeg as one JPEG
// a minimal RGB PNG (the grid goes to ffmpeg as a picture it can read)
function png(rgb, W, H) {
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) rgb.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
  const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4); data.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
export function filmSheet(film, out, {every = 2, cols = 8, w = 320} = {}) {
  const h = Math.round((w * 9) / 16 / 2) * 2, env = {...process.env, DYLD_LIBRARY_PATH: dirname(FFMPEG), LD_LIBRARY_PATH: dirname(FFMPEG)};
  const r = spawnSync(FFMPEG, ['-hide_banner', '-v', 'error', '-i', film, '-an', '-r', String(1 / every), '-vf', `scale=${w}:${h}`, '-pix_fmt', 'rgb24', '-c:v', 'rawvideo', '-f', 'image2pipe', 'pipe:1'], {maxBuffer: 2 ** 31, env});
  if (r.status !== 0) throw new Error(`filmsheet: ${String(r.stderr).slice(-500)}`);
  const fsz = w * h * 3, n = Math.max(1, Math.min(Math.floor(r.stdout.length / fsz), Math.ceil(durationOf(film) / every))), rows = Math.ceil(n / cols), pad = 4;
  const W = cols * (w + pad) + pad, H = rows * (h + pad) + pad, img = Buffer.alloc(W * H * 3, 24);
  for (let k = 0; k < n; k++) {
    const x0 = pad + (k % cols) * (w + pad), y0 = pad + Math.floor(k / cols) * (h + pad);
    for (let y = 0; y < h; y++) r.stdout.copy(img, ((y0 + y) * W + x0) * 3, k * fsz + y * w * 3, k * fsz + (y + 1) * w * 3);
  }
  const e = spawnSync(FFMPEG, ['-hide_banner', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-i', 'pipe:0', '-frames:v', '1', '-q:v', '4', out], {input: png(img, W, H), env});
  if (e.status !== 0) throw new Error(`filmsheet: ${String(e.stderr).slice(-500)}`);
  return {out, frames: n, every};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  const film = a.find((x, i) => !x.startsWith('--') && !['--every', '--cols', '--out'].includes(a[i - 1]));
  if (!film) { console.log('usage: node tools/filmsheet.mjs <film.mp4> [--every 2] [--cols 8] [--out sheet.jpg]'); process.exit(1); }
  const r = filmSheet(film, opt('--out', film.replace(/\.mp4$/, '') + '_sheet.jpg'), {every: +opt('--every', 2), cols: +opt('--cols', 8)});
  console.log(`${r.out}: ${r.frames} frames, one every ${r.every} s (frame k is at k × ${r.every} s)`);
}
