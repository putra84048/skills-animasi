// How fast the light changes across a rendered film, for comfort and for viewers who are
// sensitive to flashing. Two limits:
//   - the mean luma of the frame moves at most 15 levels from one frame to the next;
//   - no more than 3 flashes in any second over a quarter or more of the frame.
//
//   node scripts/check-flicker.mjs out/final.mp4
//
// A flash is a rise and a fall, each at least 20 cd/m2 on a 200 cd/m2 display, the way the
// common flash-safety guidelines count it. This is an estimate from the file, not a
// certified test. Exits 0 if inside both limits, 1 if not, 2 if it could not check.
import { spawn, spawnSync } from "node:child_process";

const MEAN_STEP_LIMIT = 15;
const FLASH_LIMIT = 3;
const AREA_LIMIT = 0.25;
const W = 108;
const H = 192;
const SIZE = W * H;
const WINDOW = 30;
const PEAK_NITS = 200;
const SWING_NITS = 20;

const file = process.argv[2];
const unable = (message) => {
  console.error(`COULD NOT CHECK: ${message}`);
  process.exit(2);
};
if (!file) unable("Usage: node scripts/check-flicker.mjs <video>");
if (spawnSync("ffprobe", ["-version"], { windowsHide: true }).status !== 0) unable("ffprobe is not on PATH.");

const NITS = Float64Array.from({ length: 256 }, (_, v) => {
  const c = v / 255;
  return PEAK_NITS * (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
});

// For each pixel: the last turning point, and which way it is moving since then.
const extreme = new Float64Array(SIZE);
const direction = new Int8Array(SIZE);
// One row per frame of the last second: which pixels turned around on that frame.
const turned = new Uint8Array(SIZE * WINDOW);
const inWindow = new Uint8Array(SIZE);

let frame = 0;
let prevMean = null;
let worstStep = { step: 0, frame: 0 };
let worstArea = { share: 0, frame: 0 };
let worstRate = { flashes: 0, frame: 0 };
let pending = Buffer.alloc(0);

const step = (gray) => {
  const row = frame % WINDOW;
  let sum = 0;
  for (let i = 0; i < SIZE; i++) {
    sum += gray[i];
    const nits = NITS[gray[i]];
    let turn = 0;
    if (frame === 0) extreme[i] = nits;
    else if (direction[i] === 0) {
      if (Math.abs(nits - extreme[i]) >= SWING_NITS) {
        direction[i] = nits > extreme[i] ? 1 : -1;
        extreme[i] = nits;
        turn = 1;
      }
    } else if (direction[i] > 0) {
      if (nits > extreme[i]) extreme[i] = nits;
      else if (extreme[i] - nits >= SWING_NITS) {
        direction[i] = -1;
        extreme[i] = nits;
        turn = 1;
      }
    } else if (nits < extreme[i]) extreme[i] = nits;
    else if (nits - extreme[i] >= SWING_NITS) {
      direction[i] = 1;
      extreme[i] = nits;
      turn = 1;
    }
    inWindow[i] += turn - turned[row * SIZE + i];
    turned[row * SIZE + i] = turn;
  }
  const mean = sum / SIZE;
  if (prevMean !== null && Math.abs(mean - prevMean) > worstStep.step) worstStep = { step: Math.abs(mean - prevMean), frame };
  prevMean = mean;

  // Two opposing changes make one flash.
  const hist = new Uint32Array(WINDOW + 2);
  for (let i = 0; i < SIZE; i++) hist[Math.min(inWindow[i], WINDOW + 1)]++;
  let over = 0;
  for (let n = (FLASH_LIMIT + 1) * 2; n < hist.length; n++) over += hist[n];
  if (over / SIZE > worstArea.share) worstArea = { share: over / SIZE, frame };
  let seen = 0;
  for (let n = WINDOW + 1; n >= 0; n--) {
    seen += hist[n];
    if (seen / SIZE >= AREA_LIMIT) {
      if (n >> 1 > worstRate.flashes) worstRate = { flashes: n >> 1, frame };
      break;
    }
  }
  frame++;
};

const ffmpeg = spawn("ffmpeg", ["-v", "error", "-nostdin", "-i", file, "-vf", `scale=${W}:${H}:flags=area`, "-pix_fmt", "gray", "-f", "rawvideo", "pipe:1"], { stdio: ["ignore", "pipe", "inherit"], windowsHide: true });
ffmpeg.on("error", () => unable("ffmpeg is not on PATH."));
ffmpeg.stdout.on("data", (chunk) => {
  pending = Buffer.concat([pending, chunk]);
  while (pending.length >= SIZE) {
    step(pending.subarray(0, SIZE));
    pending = pending.subarray(SIZE);
  }
});
ffmpeg.on("close", (code) => {
  if (code !== 0 || frame === 0) unable("ffmpeg could not read the video.");
  const stepOk = worstStep.step <= MEAN_STEP_LIMIT;
  const flashOk = worstRate.flashes <= FLASH_LIMIT;
  console.log(`${stepOk ? "PASS" : "FAIL"}  Mean-luma step per frame    ${worstStep.step.toFixed(2)} at f${worstStep.frame}, limit ${MEAN_STEP_LIMIT}`);
  console.log(`${flashOk ? "PASS" : "FAIL"}  Flashes per second over 25% ${worstRate.flashes} at f${worstRate.frame}, limit ${FLASH_LIMIT}`);
  console.log(`      Largest area flashing past the limit: ${(worstArea.share * 100).toFixed(1)}% of the frame at f${worstArea.frame}`);
  console.log("This is an estimate from the file, not a certified flash test.");
  process.exit(stepOk && flashOk ? 0 : 1);
});
