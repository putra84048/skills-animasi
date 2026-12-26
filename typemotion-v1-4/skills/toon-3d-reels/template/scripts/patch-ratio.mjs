// Compares two small patches of a still by median display luma (Y').
//
//   node scripts/patch-ratio.mjs out/f0120.png 430,1330,24,12 700,1330,24,12
//
// Patches are x,y,width,height in pixels of the PNG. Prints each median and the first as a
// share of the second. Use a full-size still, and 17 px or so, so one texture mark cannot
// decide it. What to compare is in references/qa-and-judging.md.
import { spawnSync } from "node:child_process";

const [file, ...specs] = process.argv.slice(2);
if (!file || specs.length < 2) {
  console.error("Usage: node scripts/patch-ratio.mjs <png> x,y,w,h x,y,w,h");
  process.exit(2);
}

const probe = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file], { encoding: "utf8", windowsHide: true });
const [W, H] = (probe.stdout ?? "").trim().split(",").map(Number);
if (!W || !H) {
  console.error(`Could not read ${file}. Is ffprobe on PATH?`);
  process.exit(2);
}
const raw = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], { maxBuffer: W * H * 3 + 1024, windowsHide: true }).stdout;

const median = (spec) => {
  const [x, y, w, h] = spec.split(",").map(Number);
  if (x < 0 || y < 0 || x + w > W || y + h > H) {
    console.error(`Patch ${spec} is outside the ${W}x${H} image.`);
    process.exit(2);
  }
  const values = [];
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) {
      const p = (j * W + i) * 3;
      values.push(0.2126 * raw[p] + 0.7152 * raw[p + 1] + 0.0722 * raw[p + 2]);
    }
  }
  values.sort((a, b) => a - b);
  return values[values.length >> 1];
};

const [a, b] = [median(specs[0]), median(specs[1])];
console.log(`${specs[0]}  Y' ${a.toFixed(1)}`);
console.log(`${specs[1]}  Y' ${b.toFixed(1)}`);
console.log(`first as a share of second: ${(a / b).toFixed(3)}`);
