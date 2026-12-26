// Compares two rigs in one room, from one camera, surface by surface. A whole-frame average
// hides a ceiling that is brighter at night than at dusk, so this measures each kind of
// surface alone.
//
//   node scripts/check-beats.mjs <shot id> <frame> <brighter rig> <darker rig> [--reach=wall,floor] [--scale=0.5] [--keep=<dir>]
//
// Rigs are names from RIGS in the story's lightTrack.ts or from PRESET, drawn at full power.
// It renders that shot's frame under each rig, plus ZoneMask for which pixel is which surface.
// People and the caption band are left out. Zones: ceiling, wall (and what stands against
// it), floor, things (counters, tables, anything else inside the room).
//
// --reach names the zones the darker beat's own source really lights. Those may be as bright
// as the other beat, because that light is in the story. Name only what it can reach.
//
// Exits 0 if the brighter beat is brighter, 1 if it is not, 2 if it could not check.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** A brighter beat must beat the darker one by at least this, per zone and overall, or a phone will not show it. */
const MARGIN = 1.1;
/** A zone must cover this share of the frame to be judged. */
const MIN_SHARE = 0.01;
const CAPTION_BAND = [1290, 1410];

const ZONES = { ceiling: [0, 0, 255], wall: [0, 255, 0], floor: [0, 255, 255], things: [255, 255, 0] };

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const flag = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const unable = (message) => {
  console.error(`COULD NOT CHECK: ${message}`);
  process.exit(2);
};
if (args.length !== 4) unable("Usage: node scripts/check-beats.mjs <shot id> <frame> <brighter rig> <darker rig> [--reach=wall,floor]");

const [shot, frame, bright, dark] = args;
const scale = Number(flag("scale") ?? 0.5);
const reach = new Set((flag("reach") ?? "").split(",").filter(Boolean));
for (const z of reach) if (!ZONES[z]) unable(`--reach names ${z}. Zones are ${Object.keys(ZONES).join(", ")}.`);
const cli = join(root, "node_modules/@remotion/cli/remotion-cli.js");
if (!existsSync(cli)) unable("Remotion is not installed here. Run npm ci first.");
const browser = process.env.REEL_BROWSER;

const keep = flag("keep");
const dir = keep ? resolve(keep) : mkdtempSync(join(tmpdir(), "check-beats-"));
mkdirSync(dir, { recursive: true });
if (!keep) process.on("exit", () => rmSync(dir, { recursive: true, force: true }));

const still = (comp, name, props) => {
  const out = join(dir, name);
  const r = spawnSync(
    process.execPath,
    [cli, "still", "src/index.ts", comp, out, `--frame=${frame}`, `--scale=${scale}`, "--image-format=png", "--gl=angle", "--log=error", `--props=${JSON.stringify(props)}`, ...(browser ? [`--browser-executable=${browser}`] : [])],
    { cwd: root, stdio: "inherit", windowsHide: true },
  );
  if (r.status !== 0) unable(`Remotion could not render ${name}.`);
  return out;
};

const files = {
  bright: still("Starter", "bright.png", { debugShot: shot, debugRig: bright }),
  dark: still("Starter", "dark.png", { debugShot: shot, debugRig: dark }),
  mask: still("ZoneMask", "zones.png", { debugShot: shot }),
};

const head = readFileSync(files.mask);
const w = head.readUInt32BE(16);
const h = head.readUInt32BE(20);
const decode = (file) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-nostdin", "-i", file, "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], { maxBuffer: w * h * 3 + 1024, windowsHide: true });
  if (r.status !== 0 || r.stdout.length !== w * h * 3) unable(`ffmpeg could not read ${file}.`);
  return r.stdout;
};
const [a, b, m] = [decode(files.bright), decode(files.dark), decode(files.mask)];

const luma = (d, p) => 0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2];
const median = (v) => (v.length ? v.sort((x, y) => x - y)[v.length >> 1] : NaN);
const bandTop = CAPTION_BAND[0] * scale;
const bandBottom = CAPTION_BAND[1] * scale;

const near = (d, p, c) => Math.abs(d[p] - c[0]) < 24 && Math.abs(d[p + 1] - c[1]) < 24 && Math.abs(d[p + 2] - c[2]) < 24;
const samples = Object.fromEntries(Object.keys(ZONES).map((z) => [z, { a: [], b: [] }]));
const all = { a: [], b: [] };
for (let y = 0; y < h; y++) {
  if (y >= bandTop && y <= bandBottom) continue;
  for (let x = 0; x < w; x++) {
    const p = (y * w + x) * 3;
    for (const [zone, colour] of Object.entries(ZONES)) {
      if (!near(m, p, colour)) continue;
      samples[zone].a.push(luma(a, p));
      samples[zone].b.push(luma(b, p));
      all.a.push(luma(a, p));
      all.b.push(luma(b, p));
      break;
    }
  }
}

const cell = (v) => (Number.isNaN(v) ? "-" : v.toFixed(1)).padStart(9);
console.log(`${"zone".padEnd(10)}${"share".padStart(7)}${bright.slice(0, 9).padStart(9)}${dark.slice(0, 9).padStart(9)}  ratio  source reaches  result`);
const fails = [];
const zoneRows = {};
for (const [zone, s] of Object.entries(samples)) {
  const share = s.a.length / (w * h);
  const [ma, mb] = [median(s.a), median(s.b)];
  zoneRows[zone] = { ma, mb };
  const judged = share >= MIN_SHARE && !reach.has(zone);
  const ok = !judged || ma >= mb * MARGIN;
  if (!ok) fails.push(`${zone} is not brighter in ${bright} (Y' ${ma.toFixed(1)} against ${mb.toFixed(1)})`);
  const result = share < MIN_SHARE ? "too small to judge" : reach.has(zone) ? "not judged" : ok ? "PASS" : "FAIL";
  console.log(`${zone.padEnd(10)}${share.toFixed(2).padStart(7)}${cell(ma)}${cell(mb)}  ${(ma / mb).toFixed(2).padStart(5)}  ${(reach.has(zone) ? "yes" : "no").padEnd(14)}  ${result}`);
}
const [overallA, overallB] = [median(all.a), median(all.b)];
const overallOk = overallA >= overallB * MARGIN;
if (!overallOk) fails.push(`the whole room's median is not lower in ${dark} (Y' ${overallB.toFixed(1)} against ${overallA.toFixed(1)})`);
console.log(`${"overall".padEnd(10)}${"".padStart(7)}${cell(overallA)}${cell(overallB)}  ${(overallA / overallB).toFixed(2).padStart(5)}  ${"".padEnd(14)}  ${overallOk ? "PASS" : "FAIL"}`);

if (fails.length) {
  console.log(`\nBEATS DO NOT READ AS DIFFERENT:\n  ${fails.join("\n  ")}\nFix the rig that is wrong for its situation. See references/light-rigs.md.`);
  process.exit(1);
}
console.log(`\nClear: ${bright} is brighter than ${dark} everywhere it should be.`);
