// One command from composition to finished reel: renders the picture, masters the
// audio, and proves the colour tags with ffprobe. Run from the project folder.
//
//   node scripts/render.mjs <Composition> <out.mp4>
//   node scripts/render.mjs Starter out/pilot.mp4 --frames=0-210
//   node scripts/render.mjs Starter out/final.mp4 --concurrency=2
//
// --concurrency=N replaces the choice made from free memory. --entry=FILE replaces
// src/index.ts. Any other --flag=value goes straight to `remotion render`.
// Set REEL_BROWSER to a Chrome or chrome-headless-shell executable if Remotion cannot
// start its own, for example when the project path is very long.
//
// The finished file only appears at <out.mp4> once its tags are proven. On a wrong tag
// the script exits 2 and leaves the evidence at <out>.part.mp4.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import os from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `Usage: node scripts/render.mjs <Composition> <out.mp4> [--concurrency=N] [--entry=src/index.ts] [--frames=a-b]
Flags need the form --name=value. Optional environment variable: REEL_BROWSER=<path to a browser executable>.`;

const fail = (message, code = 1) => {
  console.error(`\n${message}\n`);
  process.exit(code);
};

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith("--"));
const flags = args.filter((a) => a.startsWith("--"));
const [composition, out] = positional;
if (positional.length !== 2 || !/\.mp4$/i.test(out)) fail(USAGE);

const nameOf = (flag) => flag.slice(2).split("=")[0];
const valueOf = (name) => flags.find((f) => nameOf(f) === name)?.split("=").slice(1).join("=");

// These decide the quality and colour of the file, so a run cannot quietly change them.
const FIXED = ["gl", "codec", "crf", "color-space", "browser-executable"];
const refused = flags.filter((f) => FIXED.includes(nameOf(f)));
if (refused.length) fail(`render.mjs sets these itself: ${refused.join(" ")}\n${USAGE}`);

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const entry = valueOf("entry") ?? "src/index.ts";
const cli = join(root, "node_modules/@remotion/cli/remotion-cli.js");
const browser = process.env.REEL_BROWSER;
const passThrough = flags.filter((f) => !["concurrency", "entry"].includes(nameOf(f)));

for (const bin of ["ffmpeg", "ffprobe"]) {
  if (spawnSync(bin, ["-version"], { windowsHide: true }).status !== 0) fail(`${bin} is not on PATH. Install ffmpeg first.`);
}
if (!existsSync(cli)) fail("Remotion is not installed here. Run npm ci in the project folder first.");
if (!existsSync(join(root, entry))) fail(`Entry file not found: ${join(root, entry)}`);
if (browser && !existsSync(browser)) fail(`REEL_BROWSER points at a file that does not exist: ${browser}`);

// ---- concurrency from free memory -------------------------------------------
const MB_PER_CANVAS = 290; // measured: one 1080x1920 WebGL canvas with its post passes
const CANVASES_PER_TAB = 2; // a dissolve draws two shots at once, in every tab
const RESERVED_MB = 1200; // the encoder, Node and the rest of the machine
const MOST_TABS = Math.min(3, Math.max(1, Math.floor(os.availableParallelism() / 2))); // 3 is the most a full render has been run at

const chooseConcurrency = () => {
  const asked = valueOf("concurrency");
  if (asked !== undefined) {
    const n = Number(asked);
    if (!Number.isInteger(n) || n < 1) fail(`--concurrency must be a whole number of 1 or more, got ${asked}`);
    console.log(`Concurrency ${n}, as asked.`);
    return n;
  }
  // macOS counts only untouched pages as free, so os.freemem() is always tiny there.
  // Half of the total memory is a safer estimate of what a render can use on a Mac.
  const availableBytes = process.platform === "darwin" ? os.totalmem() * 0.5 : os.freemem();
  const freeMb = Math.round(availableBytes / (1024 * 1024));
  const perTab = MB_PER_CANVAS * CANVASES_PER_TAB;
  const fits = Math.floor((freeMb - RESERVED_MB) / perTab);
  const chosen = Math.max(1, Math.min(MOST_TABS, fits));
  console.log(`${freeMb} MB free, ${perTab} MB per tab in a dissolve, ${RESERVED_MB} MB kept back: concurrency ${chosen}.`);
  if (fits < 1) console.warn("WARNING: not enough free memory even for one tab. Close other programs if the browser crashes.");
  return chosen;
};

// ---- ffprobe ------------------------------------------------------------------
const probe = (file) => {
  const fields = "stream=codec_type,width,height,r_frame_rate,nb_frames,pix_fmt,color_range,color_space,color_transfer,color_primaries";
  const result = spawnSync("ffprobe", ["-v", "error", "-show_entries", fields, "-of", "json", file], { encoding: "utf8", windowsHide: true });
  if (result.status !== 0) fail(`ffprobe could not read ${file}:\n${result.stderr}`);
  return JSON.parse(result.stdout).streams;
};

const REQUIRED = { pix_fmt: "yuv420p", color_range: "tv", color_space: "bt709", color_transfer: "bt709", color_primaries: "bt709" };

// ---- render, master, prove ------------------------------------------------------
const finalPath = resolve(out);
const stem = finalPath.replace(/\.mp4$/i, "");
const rawPath = `${stem}.raw.mp4`;
const partPath = `${stem}.part.mp4`;
mkdirSync(dirname(finalPath), { recursive: true });

const remotionArgs = [
  cli, "render", entry, composition, rawPath,
  "--gl=angle", `--concurrency=${chooseConcurrency()}`, "--codec=h264", "--crf=19", "--color-space=bt709", "--log=warn",
  ...(browser ? [`--browser-executable=${browser}`] : []),
  ...passThrough,
];
const render = spawnSync(process.execPath, remotionArgs, { cwd: root, stdio: "inherit", windowsHide: true });
if (render.status !== 0) fail(`Remotion failed with exit code ${render.status}. Nothing was mastered.`);

const hasAudio = probe(rawPath).some((s) => s.codec_type === "audio");
if (!hasAudio) console.warn("WARNING: this render has no audio track, so there was nothing to master.");
const audioArgs = hasAudio ? ["-af", "volume=2dB,alimiter=limit=0.8:level=false", "-c:a", "aac", "-b:a", "192k"] : [];
const master = spawnSync(
  "ffmpeg",
  ["-y", "-loglevel", "error", "-i", rawPath, "-c:v", "copy", ...audioArgs, "-movflags", "+faststart", partPath],
  { stdio: "inherit", windowsHide: true },
);
if (master.status !== 0) fail(`ffmpeg could not master the audio. The unmastered render is at ${rawPath}`);

const video = probe(partPath).find((s) => s.codec_type === "video");
const wrong = Object.entries(REQUIRED).filter(([field, want]) => video?.[field] !== want);
if (wrong.length) {
  fail(
    [
      "==================== RENDER REJECTED: COLOUR TAGS ARE WRONG ====================",
      ...wrong.map(([field, want]) => `  ${field}: got ${video?.[field] ?? "(missing)"}, need ${want}`),
      `Players will show this file with the wrong colours. It was NOT moved to ${finalPath}`,
      `Kept for inspection: ${partPath}`,
      "================================================================================",
    ].join("\n"),
    2,
  );
}

renameSync(partPath, finalPath);
rmSync(rawPath, { force: true });
console.log(`Tags proven: ${Object.values(REQUIRED).join(", ")}.`);
console.log(`${hasAudio ? "Audio mastered" : "No audio"}. ${video.width}x${video.height}, ${video.nb_frames} frames. Finished: ${finalPath}`);
