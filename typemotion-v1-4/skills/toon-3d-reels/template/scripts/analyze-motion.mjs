// Measures shot lengths and camera movement in a video, frame by frame.
// Run: node scripts/analyze-motion.mjs video.mp4 [out.json]
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";

const file = process.argv[2];
const out = process.argv[3];
const W = 135;
const H = 240;
const size = W * H;
const BLOCK = 15;
const SEARCH = 4;

// Compare a grid of small blocks between frames to find how the picture moved.
const blocks = [];
for (let gy = 0; gy < 4; gy++) {
  for (let gx = 0; gx < 3; gx++) {
    blocks.push([Math.round(((gx + 0.5) * W) / 3 - BLOCK / 2), Math.round(((gy + 0.5) * H) / 4 - BLOCK / 2)]);
  }
}

const shift = (a, b, x0, y0) => {
  let best = Infinity;
  let bx = 0;
  let by = 0;
  let flat = 0;
  for (let y = 0; y < BLOCK; y++) for (let x = 0; x < BLOCK; x++) flat += Math.abs(a[(y0 + y) * W + x0 + x] - a[(y0 + y) * W + x0 + x + 1]);
  if (flat / (BLOCK * BLOCK) < 1.5) return null;
  for (let dy = -SEARCH; dy <= SEARCH; dy++) {
    for (let dx = -SEARCH; dx <= SEARCH; dx++) {
      if (x0 + dx < 0 || y0 + dy < 0 || x0 + dx + BLOCK >= W || y0 + dy + BLOCK >= H) continue;
      let s = 0;
      for (let y = 0; y < BLOCK; y++) {
        const ia = (y0 + y) * W + x0;
        const ib = (y0 + y + dy) * W + x0 + dx;
        for (let x = 0; x < BLOCK; x++) s += Math.abs(a[ia + x] - b[ib + x]);
      }
      s += (Math.abs(dx) + Math.abs(dy)) * 2;
      if (s < best) {
        best = s;
        bx = dx;
        by = dy;
      }
    }
  }
  return [bx, by, x0 + BLOCK / 2 - W / 2, y0 + BLOCK / 2 - H / 2];
};

const median = (v) => {
  if (!v.length) return 0;
  const s = [...v].sort((p, q) => p - q);
  return s[Math.floor(s.length / 2)];
};

const ff = spawn("ffmpeg", ["-loglevel", "error", "-i", file, "-vf", `scale=${W}:${H},format=gray`, "-f", "rawvideo", "-"]);
let buf = Buffer.alloc(0);
let prev = null;
const rows = [];
ff.stdout.on("data", (d) => {
  buf = Buffer.concat([buf, d]);
  while (buf.length >= size) {
    const cur = Buffer.from(buf.subarray(0, size));
    buf = buf.subarray(size);
    if (prev) {
      let diff = 0;
      for (let i = 0; i < size; i++) diff += Math.abs(cur[i] - prev[i]);
      diff /= size;
      const vs = blocks.map(([x, y]) => shift(prev, cur, x, y)).filter(Boolean);
      const dx = median(vs.map((v) => v[0]));
      const dy = median(vs.map((v) => v[1]));
      // Blocks moving away from the centre mean the picture is zooming in.
      const zs = vs.filter((v) => Math.hypot(v[2], v[3]) > 20).map((v) => ((v[0] - dx) * v[2] + (v[1] - dy) * v[3]) / (v[2] ** 2 + v[3] ** 2));
      rows.push({ diff, dx, dy, zoom: median(zs) });
    }
    prev = cur;
  }
});
ff.on("close", () => {
  const fps = 30;
  const avg = rows.reduce((n, r) => n + r.diff, 0) / rows.length;
  const cuts = [];
  rows.forEach((r, i) => {
    const near = rows.slice(Math.max(0, i - 4), i + 5).filter((_, k) => k !== Math.min(4, i)).map((x) => x.diff);
    if (r.diff > 14 && r.diff > 3.5 * median(near)) cuts.push(i + 1);
  });
  const edges = [0, ...cuts, rows.length];
  const shots = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const seg = rows.slice(edges[i], Math.max(edges[i], edges[i + 1] - 1));
    if (seg.length < 4) continue;
    const px = 1080 / W;
    shots.push({
      start: +(edges[i] / fps).toFixed(2),
      seconds: +((edges[i + 1] - edges[i]) / fps).toFixed(2),
      panX: Math.round(seg.reduce((n, r) => n + r.dx, 0) * px),
      panY: Math.round(seg.reduce((n, r) => n + r.dy, 0) * px),
      zoomPct: +(seg.reduce((n, r) => n + r.zoom, 0) * 100).toFixed(1),
      activity: +(seg.reduce((n, r) => n + r.diff, 0) / seg.length).toFixed(2),
    });
  }
  const lengths = shots.map((s) => s.seconds);
  const summary = {
    seconds: +(rows.length / fps).toFixed(1),
    shots: shots.length,
    medianShot: median(lengths),
    shortest: Math.min(...lengths),
    longest: Math.max(...lengths),
    medianAbsPan: median(shots.map((s) => Math.hypot(s.panX, s.panY))),
    medianPanPerSec: Math.round(median(shots.map((s) => Math.hypot(s.panX, s.panY) / s.seconds))),
    medianAbsZoomPct: median(shots.map((s) => Math.abs(s.zoomPct))),
    avgActivity: +avg.toFixed(2),
  };
  console.log(JSON.stringify(summary));
  const windows = [];
  for (let i = 0; i < rows.length; i += 15) {
    const seg = rows.slice(i, i + 15);
    windows.push({ t: +(i / fps).toFixed(1), pan: Math.round(seg.reduce((n, r) => n + Math.hypot(r.dx, r.dy), 0) * (1080 / W)), zoom: +(seg.reduce((n, r) => n + r.zoom, 0) * 100).toFixed(1), diff: +(seg.reduce((n, r) => n + r.diff, 0) / seg.length).toFixed(1), peak: +Math.max(...seg.map((r) => r.diff)).toFixed(0) });
  }
  if (out) writeFileSync(out, JSON.stringify({ summary, shots, windows }, null, 1));
});
