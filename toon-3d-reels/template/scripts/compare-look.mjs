// Puts numbers on the picture of two clips, so a change of look can be judged by more than the eye.
// Needs only ffmpeg and ffprobe on PATH.
//
//   node scripts/compare-look.mjs <A video or PNG folder> <B video or PNG folder>
//        [--samples=24] [--json=out.json] [--sheet=out.png]
//
// A is normally the reference and B our render, so B/A under 1 means we have less of that quality.
// Frames come from the middle of N equal slices of the clip (or of the sorted PNG list), box-scaled to
// 270x480 rgb24 through an ffmpeg pipe, which honours each file's range and matrix tags. Everything is
// measured on gamma-encoded values.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";

const USAGE =
  "Usage: node scripts/compare-look.mjs <A video or PNG folder> <B video or PNG folder> [--samples=24] [--json=out.json] [--sheet=out.png]";
const W = 270;
const H = 480;
const PIXELS = W * H;
const SHEET_COLUMNS = 12; // the sheet shows at most this many evenly spaced samples per row

// Every threshold that shapes a metric lives here and is copied into the JSON.
const T = {
  saturatedMinS: 0.25, // HSV saturation a pixel needs to count as saturated...
  saturatedMinV: 32, // ...and the HSV value (0-255) it needs, so tinted near-black stays out
  warmHue: [315, 75], // wraps through 0 degrees: rose, red, orange, yellow
  coldHue: [165, 285], // cyan, blue, indigo. Greens and magentas count as neither.
  separationMinShare: 0.01, // warm and cold must each cover this share of the frame
  edgeGradient: 10, // luma levels per pixel; the Sobel is scaled so a 1 level/pixel ramp reads 1
  blockSize: 16,
  centreBox: 0.5, // the central box spans this fraction of the width and of the height
  edgeRing: 0.85, // the edge ring starts at this fraction of the half width and half height
  quantBits: 4, // bits kept per RGB channel before counting colours
  clusterMinShare: 0.001, // a quantised colour must cover this share of the frame to count
  nearBlackLuma: 20, // a pixel is near-black if its luma is below this...
  nearBlackMaxChannel: 64, // ...and no channel reaches this, so a deep pure blue does not count
};

// key, table label, decimals, definition (copied into the JSON)
const METRICS = [
  ["meanLuma", "mean luma", 1, "mean Rec.709 luma of gamma-encoded RGB, 0-255"],
  ["p5", "p5 luma", 1, "5th percentile of luma (nearest rank)"],
  ["p50", "p50 luma", 1, "median luma"],
  ["p95", "p95 luma", 1, "95th percentile of luma"],
  ["dynamicRange", "dynamic range p95-p5", 1, "p95 minus p5, luma levels"],
  ["rmsContrast", "RMS contrast (luma sd)", 1, "standard deviation of luma over the frame, luma levels"],
  ["saturation", "mean saturation (HSV)", 3, "mean HSV saturation of all pixels, 0-1. Dark pixels score as high as bright ones"],
  ["chroma", "mean chroma (max-min)", 3, "mean of (max-min)/255 of RGB over all pixels, 0-1. Falls when colours are dark, unlike HSV saturation"],
  ["warmShare", "warm share of saturated", 3, "warm-hue pixels divided by saturated pixels"],
  ["coldShare", "cold share of saturated", 3, "cold-hue pixels divided by saturated pixels"],
  ["warmColdSeparation", "warm/cold separation", 1, "distance in the Rec.709 CbCr plane (levels) between the mean warm and mean cold pixel; 0 if either side is under separationMinShare of the frame"],
  ["laplacianVar", "Laplacian variance", 1, "variance of the 4-neighbour Laplacian of luma, a measure of fine detail"],
  ["edgeDensity", "edge density", 4, "share of pixels whose Sobel gradient is at least edgeGradient luma levels per pixel"],
  ["localContrast", "local contrast (16px)", 2, "mean over 16x16 blocks of the luma standard deviation inside each block, luma levels"],
  ["falloff", "centre/edge luma falloff", 3, "mean luma of the central box divided by mean luma of the edge ring; above 1 means the edges are darker"],
  ["colourClusters", "colour clusters", 1, "quantised RGB bins holding at least clusterMinShare of the pixels"],
  ["nearBlack", "near-black share", 4, "share of pixels with luma below nearBlackLuma and every channel below nearBlackMaxChannel"],
];

// force_original_aspect_ratio + crop does nothing to 9:16 input; other shapes are centre-cropped, not squashed.
const DECODE_FILTER =
  `scale=${W}:${H}:force_original_aspect_ratio=increase:flags=area+accurate_rnd+full_chroma_int+full_chroma_inp,` +
  `crop=${W}:${H},format=rgb24`;

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

function run(bin, args, input) {
  const result = spawnSync(bin, args, { input, maxBuffer: 1 << 26, windowsHide: true });
  if (result.error) fail(`Could not run ${bin}: ${result.error.message}`);
  if (result.status !== 0) fail(`${bin} failed: ${result.stderr.toString().trim()}`);
  return result.stdout;
}

function readOptions() {
  const options = { samples: { type: "string", default: "24" }, json: { type: "string" }, sheet: { type: "string" } };
  let parsed;
  try {
    parsed = parseArgs({ options, allowPositionals: true });
  } catch (error) {
    fail(`${error.message}\n${USAGE}`);
  }
  const samples = Number(parsed.values.samples);
  if (parsed.positionals.length !== 2 || !Number.isInteger(samples) || samples < 1) fail(USAGE);
  for (const path of parsed.positionals) if (!existsSync(path)) fail(`Not found: ${path}`);
  return { ...parsed.values, samples, inputs: parsed.positionals };
}

// Describes an input and lists the ffmpeg input arguments of each frame to sample.
function openInput(path, samples) {
  if (statSync(path).isDirectory()) {
    const files = readdirSync(path).filter((f) => /\.png$/i.test(f)).sort(new Intl.Collator("en", { numeric: true }).compare);
    if (!files.length) fail(`No PNG files in ${path}`);
    const n = Math.min(samples, files.length);
    const picks = Array.from({ length: n }, (_, i) => {
      const file = files[Math.floor(((i + 0.5) * files.length) / n)];
      return { at: file, args: ["-f", "image2", "-pattern_type", "none", "-i", join(path, file)] };
    });
    return { info: { path, kind: "png-folder", files: files.length, samples: n }, picks };
  }
  const fields = "stream=width,height,pix_fmt,duration,color_range,color_space:format=duration";
  const probe = JSON.parse(run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", fields, "-of", "json", path]).toString());
  const stream = probe.streams?.[0];
  const duration = parseFloat(stream?.duration) || parseFloat(probe.format?.duration);
  if (!stream || !duration) fail(`No video stream with a duration in ${path}`);
  if (!stream.color_range || !stream.color_space) console.error(`Warning: ${basename(path)} has no colour tags, so ffmpeg is guessing its decode.`);
  const picks = Array.from({ length: samples }, (_, i) => {
    const t = ((duration * (i + 0.5)) / samples).toFixed(3);
    return { at: Number(t), args: ["-ss", t, "-i", path] };
  });
  const { width, height, pix_fmt, color_range, color_space } = stream;
  return { info: { path, kind: "video", duration, width, height, pix_fmt, color_range, color_space, samples }, picks };
}

function decodeFrame(inputArgs) {
  const output = ["-map", "0:v:0", "-frames:v", "1", "-vf", DECODE_FILTER, "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"];
  const rgb = run("ffmpeg", ["-v", "error", "-nostdin", "-threads", "2", ...inputArgs, ...output]);
  if (rgb.length !== PIXELS * 3) fail(`Expected ${PIXELS * 3} bytes from ffmpeg, got ${rgb.length}: ${inputArgs.join(" ")}`);
  return rgb;
}

// Population standard deviation, used for pixels, for blocks and across the sampled frames.
function meanSd(values) {
  let sum = 0, squares = 0;
  for (const v of values) {
    sum += v;
    squares += v * v;
  }
  const mean = sum / values.length;
  return { mean, sd: Math.sqrt(Math.max(0, squares / values.length - mean * mean)) };
}

function hueDegrees(r, g, b, max, chroma) {
  if (chroma === 0) return 0;
  const sector = max === r ? (g - b) / chroma : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
  return (sector * 60 + 360) % 360;
}

// 1 marks the central box, 2 the edge ring, 0 everything else.
const REGION = new Uint8Array(PIXELS).map((_, i) => {
  const r = Math.max(Math.abs((i % W) + 0.5 - W / 2) / (W / 2), Math.abs(Math.floor(i / W) + 0.5 - H / 2) / (H / 2));
  return r < T.centreBox ? 1 : r >= T.edgeRing ? 2 : 0;
});

// Fills luma as it goes, and returns everything that is worked out pixel by pixel from colour.
function colourStats(rgb, luma) {
  const bins = new Uint32Array(1 << (3 * T.quantBits));
  const drop = 8 - T.quantBits;
  const warm = { n: 0, cb: 0, cr: 0 };
  const cold = { n: 0, cb: 0, cr: 0 };
  const areaSum = [0, 0, 0];
  const areaCount = [0, 0, 0];
  let sumS = 0, sumChroma = 0, saturated = 0, black = 0;
  for (let i = 0, p = 0; i < PIXELS; i++, p += 3) {
    const r = rgb[p], g = rgb[p + 1], b = rgb[p + 2];
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const max = Math.max(r, g, b);
    const chroma = max - Math.min(r, g, b);
    const s = max ? chroma / max : 0;
    luma[i] = y;
    sumS += s;
    sumChroma += chroma;
    areaSum[REGION[i]] += y;
    areaCount[REGION[i]]++;
    if (y < T.nearBlackLuma && max < T.nearBlackMaxChannel) black++;
    bins[((r >> drop) << (2 * T.quantBits)) | ((g >> drop) << T.quantBits) | (b >> drop)]++;
    if (s < T.saturatedMinS || max < T.saturatedMinV) continue;
    saturated++;
    const h = hueDegrees(r, g, b, max, chroma);
    const side = h >= T.warmHue[0] || h < T.warmHue[1] ? warm : h >= T.coldHue[0] && h < T.coldHue[1] ? cold : null;
    if (side) {
      side.n++;
      side.cb += (b - y) / 1.8556;
      side.cr += (r - y) / 1.5748;
    }
  }
  const minSide = T.separationMinShare * PIXELS;
  const hasBoth = warm.n >= minSide && cold.n >= minSide;
  return {
    saturation: sumS / PIXELS,
    chroma: sumChroma / PIXELS / 255,
    warmShare: saturated ? warm.n / saturated : 0,
    coldShare: saturated ? cold.n / saturated : 0,
    warmColdSeparation: hasBoth ? Math.hypot(warm.cb / warm.n - cold.cb / cold.n, warm.cr / warm.n - cold.cr / cold.n) : 0,
    falloff: areaSum[1] / areaCount[1] / Math.max(areaSum[2] / areaCount[2], 1),
    colourClusters: bins.reduce((n, count) => n + (count >= T.clusterMinShare * PIXELS ? 1 : 0), 0),
    nearBlack: black / PIXELS,
  };
}

function detail(luma) {
  const laplacian = new Float64Array((W - 2) * (H - 2));
  let edges = 0, k = 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) {
      laplacian[k++] = luma[i - 1] + luma[i + 1] + luma[i - W] + luma[i + W] - 4 * luma[i];
      const gx = (luma[i - W + 1] + 2 * luma[i + 1] + luma[i + W + 1] - luma[i - W - 1] - 2 * luma[i - 1] - luma[i + W - 1]) / 8;
      const gy = (luma[i + W - 1] + 2 * luma[i + W] + luma[i + W + 1] - luma[i - W - 1] - 2 * luma[i - W] - luma[i - W + 1]) / 8;
      if (gx * gx + gy * gy >= T.edgeGradient ** 2) edges++;
    }
  }
  const size = T.blockSize;
  const deviations = [];
  // Blocks are centred, so the few left-over columns are shared between both sides of the frame.
  for (let top = (H % size) >> 1; top + size <= H; top += size) {
    for (let left = (W % size) >> 1; left + size <= W; left += size) {
      const block = [];
      for (let y = top; y < top + size; y++) block.push(...luma.subarray(y * W + left, y * W + left + size));
      deviations.push(meanSd(block).sd);
    }
  }
  return { laplacianVar: meanSd(laplacian).sd ** 2, edgeDensity: edges / laplacian.length, localContrast: meanSd(deviations).mean };
}

function analyse(rgb) {
  const luma = new Float64Array(PIXELS);
  const colour = colourStats(rgb, luma);
  const sorted = luma.slice().sort();
  const [p5, p50, p95] = [0.05, 0.5, 0.95].map((q) => sorted[Math.ceil(q * PIXELS) - 1]);
  const { mean: meanLuma, sd: rmsContrast } = meanSd(luma);
  return { meanLuma, p5, p50, p95, dynamicRange: p95 - p5, rmsContrast, ...colour, ...detail(luma) };
}

function measure(path, samples, tag) {
  const { info, picks } = openInput(path, samples);
  const frames = picks.map((pick, i) => {
    process.stderr.write(`\r${tag}: frame ${i + 1}/${picks.length} `);
    const rgb = decodeFrame(pick.args);
    return { at: pick.at, rgb, metrics: analyse(rgb) };
  });
  process.stderr.write("\n");
  const summary = Object.fromEntries(METRICS.map(([key]) => [key, meanSd(frames.map((f) => f.metrics[key]))]));
  return { info, frames, summary };
}

const describe = (i) => (i.kind === "video" ? `${i.duration.toFixed(2)} s, ${i.width}x${i.height}, ${i.pix_fmt}, range ${i.color_range ?? "?"}, matrix ${i.color_space ?? "?"}` : `${i.files} PNG files`);
const ratioOf = (a, b, key) => (Math.abs(a.summary[key].mean) > 1e-6 ? b.summary[key].mean / a.summary[key].mean : null);

function table(a, b) {
  const header = ["metric", `A: ${basename(a.info.path)}`, `B: ${basename(b.info.path)}`, "B/A"];
  const rows = METRICS.map(([key, label, decimals]) => {
    const cell = ({ mean, sd }) => `${mean.toFixed(decimals)} +/- ${sd.toFixed(decimals)}`;
    return [label, cell(a.summary[key]), cell(b.summary[key]), ratioOf(a, b, key)?.toFixed(3) ?? "n/a"];
  });
  const widths = header.map((_, col) => Math.max(...[header, ...rows].map((row) => row[col].length)));
  const line = (row) => row.map((cell, col) => (col ? cell.padStart(widths[col]) : cell.padEnd(widths[col]))).join("  ");
  const intro = [a, b].map((s, i) => `${"AB"[i]}: ${s.info.path} (${describe(s.info)}), ${s.frames.length} samples`);
  return [...intro, "", line(header), widths.map((w) => "-".repeat(w)).join("  "), ...rows.map(line)].join("\n");
}

function writeJson(path, a, b) {
  const side = ({ info, summary, frames }) => ({ ...info, summary, frames: frames.map((f) => ({ at: f.at, ...f.metrics })) });
  const definitions = Object.fromEntries(METRICS.map(([key, , , text]) => [key, text]));
  const ratioBOverA = Object.fromEntries(METRICS.map(([key]) => [key, ratioOf(a, b, key)]));
  const report = { frameSize: `${W}x${H}`, thresholds: T, definitions, a: side(a), b: side(b), ratioBOverA };
  mkdirSync(dirname(resolve(path)), { recursive: true });
  writeFileSync(path, JSON.stringify(report, (_, v) => (typeof v === "number" ? Number(v.toFixed(5)) : v), 1));
}

// Top row is A, bottom row is B. ffmpeg's tile filter fills left to right, then top to bottom.
function writeSheet(path, a, b) {
  const columns = Math.min(SHEET_COLUMNS, a.frames.length, b.frames.length);
  const pick = (frames) => Array.from({ length: columns }, (_, i) => frames[Math.floor(((i + 0.5) * frames.length) / columns)].rgb);
  const input = ["-f", "rawvideo", "-pixel_format", "rgb24", "-video_size", `${W}x${H}`, "-framerate", "1", "-i", "pipe:0"];
  const output = ["-vf", `tile=${columns}x2:padding=6:margin=6:color=0x808080`, "-frames:v", "1", "-update", "1", path];
  mkdirSync(dirname(resolve(path)), { recursive: true });
  run("ffmpeg", ["-v", "error", "-nostdin", "-y", ...input, ...output], Buffer.concat([...pick(a.frames), ...pick(b.frames)]));
}

const opts = readOptions();
const a = measure(opts.inputs[0], opts.samples, "A");
const b = measure(opts.inputs[1], opts.samples, "B");
console.log(table(a, b));
if (opts.json) writeJson(opts.json, a, b);
if (opts.sheet) writeSheet(opts.sheet, a, b);
