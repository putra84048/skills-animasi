// Proves no caption word sits on a character, or within 16 px of one.
//
//   node scripts/check-text-clear.mjs [--comp=CaptionMask] [--frames=a-b] [--concurrency=2]
//
// It renders a mask composition at half size to PNG, so no codec can smear the colours.
// The mask must draw every figure flat red on black and every caption word flat green,
// with a stroke that grows the word by 16 px. The words must not paint over the figures:
// use mix-blend-mode screen on the caption, so an overlap turns yellow, or draw the figures
// on top. Otherwise a hand fully inside a word would vanish and pass.
// A frame fails on yellow, or where red is next to green. Working at half size, the
// 16 px margin is exact to about 2 px.
// Exits 0 if clear, 1 if any frame touches, 2 if it could not check.
//
// It also notes, without failing, every frame where a figure comes within 24 px of the left
// or right edge, because a hand cut by the frame on an acted word loses the action.
//
// What it cannot see: anything the mask does not draw. Props and hands in a figure's
// own canvas count, a character painted into the set does not. Set REEL_BROWSER to use a
// particular browser executable.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCALE = 0.5;
const ON = 96; // a channel at this level or more counts as lit, half way down an anti-aliased edge

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const flag = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const comp = flag("comp") ?? "CaptionMask";
const browser = process.env.REEL_BROWSER;

const unable = (message) => {
  console.error(`COULD NOT CHECK: ${message}`);
  process.exit(2);
};

const cli = join(root, "node_modules/@remotion/cli/remotion-cli.js");
if (!existsSync(cli)) unable("Remotion is not installed here. Run npm ci first.");

const dir = mkdtempSync(join(tmpdir(), "check-text-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));

const render = spawnSync(
  process.execPath,
  [
    cli, "render", "src/index.ts", comp, dir, "--sequence", "--image-format=png", `--scale=${SCALE}`, "--gl=angle",
    `--concurrency=${flag("concurrency") ?? 2}`, "--log=error",
    ...(flag("frames") ? [`--frames=${flag("frames")}`] : []),
    ...(browser ? [`--browser-executable=${browser}`] : []),
  ],
  { cwd: root, stdio: "inherit", windowsHide: true },
);
if (render.status !== 0) unable(`Remotion could not render ${comp}.`);

const names = readdirSync(dir).filter((n) => n.endsWith(".png")).sort();
if (!names.length) unable("The render left no frames.");
const match = names[0].match(/^(.*?)(\d+)\.png$/);
if (!match) unable(`Unexpected frame name: ${names[0]}`);
const [, prefix, digits] = match;
const firstFrame = Number(digits);

const head = readFileSync(join(dir, names[0]));
const w = head.readUInt32BE(16);
const h = head.readUInt32BE(20);
const size = w * h * 3;

/** Every pixel where a figure meets a word, as a count and a box in full-size pixels. */
const contact = (rgb) => {
  const kind = new Uint8Array(w * h); // bit 1 red, bit 2 green
  let seen = 0;
  for (let i = 0, p = 0; i < w * h; i++, p += 3) {
    kind[i] = (rgb[p] >= ON ? 1 : 0) | (rgb[p + 1] >= ON ? 2 : 0);
    seen |= kind[i];
  }
  let edge = false;
  const margin = Math.round(24 * SCALE);
  for (let y = 0; y < h && !edge; y++) {
    for (let x = 0; x < margin; x++) if ((kind[y * w + x] & 1) !== 0 || (kind[y * w + w - 1 - x] & 1) !== 0) edge = true;
  }
  let count = 0;
  let box = null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = kind[y * w + x];
      let hit = k === 3;
      if (k === 1) {
        for (let ny = Math.max(0, y - 1); ny <= Math.min(h - 1, y + 1) && !hit; ny++) {
          for (let nx = Math.max(0, x - 1); nx <= Math.min(w - 1, x + 1); nx++) if (kind[ny * w + nx] === 2) hit = true;
        }
      }
      if (!hit) continue;
      count++;
      box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)] : [x, y, x, y];
    }
  }
  return { count, box: box?.map((v) => Math.round(v / SCALE)), red: (seen & 1) !== 0, green: (seen & 2) !== 0, edge };
};

const ffmpeg = spawn(
  "ffmpeg",
  ["-v", "error", "-nostdin", "-framerate", "30", "-start_number", String(firstFrame), "-i", join(dir, `${prefix}%0${digits.length}d.png`), "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"],
  { stdio: ["ignore", "pipe", "inherit"], windowsHide: true },
);
ffmpeg.on("error", () => unable("ffmpeg is not on PATH."));

let pending = Buffer.alloc(0);
let frame = firstFrame;
let sawRed = false;
let sawGreen = false;
const touching = [];
const atEdge = [];

ffmpeg.stdout.on("data", (chunk) => {
  pending = Buffer.concat([pending, chunk]);
  while (pending.length >= size) {
    const result = contact(pending.subarray(0, size));
    sawRed ||= result.red;
    sawGreen ||= result.green;
    if (result.count) touching.push({ frame, ...result });
    if (result.edge) atEdge.push(frame);
    pending = pending.subarray(size);
    frame++;
  }
});

ffmpeg.on("close", (code) => {
  const checked = frame - firstFrame;
  if (code !== 0 || checked !== names.length) unable(`ffmpeg read ${checked} of ${names.length} frames.`);
  if (!sawRed || !sawGreen) unable(`The mask never drew ${!sawRed ? "a red figure" : "a green word"}, so nothing was checked.`);
  if (atEdge.length) {
    const spans = atEdge.reduce((list, f) => {
      const last = list[list.length - 1];
      if (last && f === last[1] + 1) last[1] = f;
      else list.push([f, f]);
      return list;
    }, []);
    console.log(`Note: a figure comes within 24 px of the frame's side on f${spans.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(", ")}. Fine for a near shoulder. Check no acting hand is cut there.`);
  }
  if (!touching.length) {
    console.log(`Clear: ${checked} frames of ${comp}, no word within 16 px of a character.`);
    process.exit(0);
  }
  console.log(`TEXT ON A CHARACTER in ${touching.length} of ${checked} frames:`);
  for (const t of touching) console.log(`  f${t.frame}  ${t.count} px at x ${t.box[0]}-${t.box[2]}, y ${t.box[1]}-${t.box[3]}`);
  process.exit(1);
});
