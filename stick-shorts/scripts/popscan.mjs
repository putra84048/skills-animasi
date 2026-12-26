// Pop scan: per-panel mean abs difference frame to frame; flag frames > 3x the median of their neighbours.
import {execFileSync} from 'node:child_process';
const file = process.argv[2];
const w = 270, h = 480;
const args = ['-v', 'error', '-i', file, '-vf', `scale=${w}:${h},format=gray`, '-f', 'rawvideo', '-'];
let buf;
try {
  buf = execFileSync('ffmpeg', args, {maxBuffer: 1 << 30});
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
  // no ffmpeg on this computer: use the one Remotion installed
  buf = execFileSync('npx', ['remotion', 'ffmpeg', ...args], {maxBuffer: 1 << 30, shell: process.platform === 'win32'});
}
const n = buf.length / (w * h);
const diffs = {top: [0], bottom: [0]};
for (let f = 1; f < n; f++) {
  for (const [side, y0, y1] of [['top', 0, h / 2], ['bottom', h / 2, h]]) {
    let s = 0;
    for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      s += Math.abs(buf[f * w * h + i] - buf[(f - 1) * w * h + i]);
    }
    diffs[side].push(s / (w * (y1 - y0)));
  }
}
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
for (const side of ['top', 'bottom']) {
  const d = diffs[side];
  const jumps = [];
  for (let f = 1; f < n; f++) {
    const nb = [];
    for (let k = f - 4; k <= f + 4; k++) if (k !== f && k >= 1 && k < n) nb.push(d[k]);
    const m = med(nb);
    if (d[f] > 3 * Math.max(m, 0.15)) jumps.push(`${f} (${(f / 30).toFixed(2)}s, ${d[f].toFixed(2)} vs ${m.toFixed(2)})`);
  }
  console.log(`${side}: median diff ${med(d.slice(1)).toFixed(2)}; jumps: ${jumps.length ? jumps.join('; ') : 'none'}`);
}
