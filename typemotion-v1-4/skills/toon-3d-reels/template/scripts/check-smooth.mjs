// Measures how smooth a render is by comparing each frame to the one before. It looks at
// the picture above the caption, because a caption swap would count as a jump.
// Run: node scripts/check-smooth.mjs out/video.mp4 [--flicker=181-265,354-393]
// A flickering light changes every pixel in eased dips, which reads as stutters and jumps.
// --flicker lists the frames where one is at work: flags inside them are reported apart.
// Judge those frames with scripts/check-flicker.mjs, and name the cause of every flag left.
import { spawn } from "node:child_process";
const file = process.argv[2];
const spans = (process.argv.find((a) => a.startsWith("--flicker="))?.slice(10) ?? "").split(",").filter(Boolean).map((s) => s.split("-").map(Number));
const inFlicker = (f) => spans.some(([a, b]) => f >= a && f <= (b ?? a));
const CROP = { y: 320, h: 960 };
const W = 108, H = 96, size = W * H;
const ff = spawn("ffmpeg", ["-loglevel", "error", "-i", file, "-vf", `crop=1080:${CROP.h}:0:${CROP.y},scale=${W}:${H}`, "-pix_fmt", "gray", "-f", "rawvideo", "-"]);
let buf = Buffer.alloc(0), prev = null, n = 0; const diffs = [];
ff.stdout.on("data", (d) => {
  buf = Buffer.concat([buf, d]);
  while (buf.length >= size) {
    const f = buf.subarray(0, size);
    if (prev) { let s = 0; for (let i = 0; i < size; i++) s += Math.abs(f[i] - prev[i]); diffs.push(s / size); }
    prev = Buffer.from(f); buf = buf.subarray(size); n++;
  }
});
ff.on("close", () => {
  const frozen = diffs.filter((d) => d < 0.02).length;
  // A stutter is a frozen frame sitting between frames that do move.
  const stutterAll = [];
  for (let i = 1; i < diffs.length - 1; i++) {
    if (diffs[i] < 0.25 * Math.min(diffs[i - 1], diffs[i + 1]) && Math.min(diffs[i - 1], diffs[i + 1]) > 0.15) stutterAll.push(i + 1);
  }
  // Jumps: a frame that moved far more than both neighbours.
  const jumpAll = [];
  for (let i = 1; i < diffs.length - 1; i++) if (diffs[i] > 2.5 * Math.max(diffs[i - 1], diffs[i + 1]) && diffs[i] > 0.6 && diffs[i] < 12) jumpAll.push(i + 1);
  const stutterFrames = stutterAll.filter((f) => !inFlicker(f));
  const jumpFrames = jumpAll.filter((f) => !inFlicker(f));
  console.log(JSON.stringify({ frames: n, frozen, stutter: stutterFrames.length, jumps: jumpFrames.length, stutterFrames, jumpFrames, inFlicker: { stutterFrames: stutterAll.filter(inFlicker), jumpFrames: jumpAll.filter(inFlicker) } }));
  const buckets = {};
  stutterFrames.forEach((f) => { const k = Math.floor(f / 300) * 10; buckets[k] = (buckets[k] || 0) + 1; });
  console.log("stutters per 10s:", JSON.stringify(buckets));
});
