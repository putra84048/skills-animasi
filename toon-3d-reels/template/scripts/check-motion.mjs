#!/usr/bin/env node
// Replays every person in every shot from the acting tracks and prints where the motion is stiff.
// It measures the tracks, not the picture, renders nothing, and always exits 0 unless the story cannot load.
//
//   node scripts/check-motion.mjs [story]
//
// Read the numbers against references/animation.md. A low number is a place to look at, not a verdict:
// a held stillness can be the point of a beat.
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const storyName = process.argv[2];

const load = () => {
  const dir = mkdtempSync(join(tmpdir(), "check-motion-"));
  const outfile = join(dir, "story.cjs");
  const fallback = existsSync(join(root, "src/stories/current.ts")) ? "src/stories/current.ts" : "src/starter/index.ts";
  const target = storyName ? `src/stories/${storyName}/index.ts` : fallback;
  const quoted = (path) => JSON.stringify(join(root, path).split(String.fromCharCode(92)).join("/"));
  const entry = `
    export { STORY } from ${quoted(target)};
    export { compileActor, perform, ACT } from ${quoted("src/world/acting.ts")};
  `;
  try {
    buildSync({ stdin: { contents: entry, resolveDir: root, loader: "ts" }, bundle: true, platform: "node", format: "cjs", outfile, logLevel: "error" });
    return createRequire(import.meta.url)(outfile);
  } catch (error) {
    console.error(`Could not load the story: ${error.message}`);
    process.exit(1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const { STORY, compileActor, perform, ACT } = load();
const HD = ACT.hd;
const QUIET = 0.004 * HD;
const resolve = () => ({ turn: 0, pitch: 0 });
const total = STORY.timing.TOTAL_FRAMES;
const shots = STORY.shots.map((s, i, all) => ({ ...s, end: s.end ?? (all[i + 1] ? all[i + 1].s + all[i + 1].D : total) }));

const rows = [];
const sweeps = [];
let census = 0;
let leaning = 0;
let hipsMoving = 0;

for (const shot of shots) {
  Object.entries(shot.blocking ?? {}).forEach(([who, placing], slot) => {
    const acts = STORY.acts?.[who];
    const cast = STORY.cast?.[who];
    if (!acts || !cast) return;
    const actor = compileActor({ kind: who, seed: slot * 1.7, mood: "calm", role: "focus", acts, still: shot.tense ?? false, habits: cast.habits, glances: cast.glances, slot, tilt: cast.tilt, seated: !placing.standing && !placing.walk });
    const states = [];
    for (let f = shot.s; f < shot.end; f++) states.push(perform(actor, f, resolve));
    let quiet = 0;
    let longest = 0;
    let fastest = 0;
    let pops = 0;
    for (let i = 1; i < states.length; i++) {
      const a = states[i - 1];
      const b = states[i];
      const hand = Math.max(Math.hypot(b.lx - a.lx, b.ly - a.ly), Math.hypot(b.rx - a.rx, b.ry - a.ry));
      const body = Math.hypot(b.rootX - a.rootX, b.rootY - a.rootY) + Math.abs(b.lean - a.lean) * 340 + Math.abs(b.bow - a.bow);
      const head = Math.hypot(b.headX - a.headX, b.headY - a.headY) + Math.abs(b.tilt - a.tilt) * 140 + Math.abs(b.phi - a.phi) * 140;
      fastest = Math.max(fastest, hand);
      if (hand / HD > 0.25) pops++;
      if (Math.max(hand, body, head) < QUIET) {
        quiet++;
        longest = Math.max(longest, quiet);
      } else quiet = 0;
      census++;
      if (Math.abs(b.lean) >= 0.175) leaning++;
      if (Math.abs(b.rootX - a.rootX) + Math.abs(b.rootY - a.rootY) > 0.3) hipsMoving++;
    }
    rows.push({ shot: shot.id, who, walks: Boolean(placing.walk), frames: states.length, longestQuiet: longest, fastestHand: Math.round(fastest), pops });

    for (const side of ["l", "r"]) {
      const x = side + "x";
      const y = side + "y";
      const speed = (k) => Math.hypot(states[k][x] - states[k - 1][x], states[k][y] - states[k - 1][y]);
      let i = 1;
      while (i < states.length) {
        if (speed(i) <= 2) {
          i++;
          continue;
        }
        let j = i;
        while (j + 1 < states.length && speed(j + 1) > 0.5) j++;
        const A = [states[i - 1][x], states[i - 1][y]];
        const B = [states[j][x], states[j][y]];
        const D = [B[0] - A[0], B[1] - A[1]];
        const L = Math.hypot(D[0], D[1]);
        if (L > 0.4 * HD && j - i + 1 >= 6) {
          let off = 0;
          for (let k = i; k <= j; k++) off = Math.max(off, Math.abs((states[k][x] - A[0]) * D[1] - (states[k][y] - A[1]) * D[0]) / L);
          sweeps.push({ shot: shot.id, who, side, frames: j - i + 1, travelHD: +(L / HD).toFixed(2), arcPercent: +((100 * off) / L).toFixed(1) });
        }
        i = j + 1;
      }
    }
  });
}

const median = (list) => (list.length ? [...list].sort((a, b) => a - b)[list.length >> 1] : 0);
console.log("Longest quiet runs, frames in which no hand, hip or head moves 0.4% of a head or more. Faces and blinks are not counted, and a person with a walk is replayed standing:");
console.table(rows.sort((a, b) => b.longestQuiet - a.longestQuiet).slice(0, 12));
console.log(`Arm sweeps of 6 frames or more: ${sweeps.length}. Median arc ${median(sweeps.map((s) => s.arcPercent))}% of the travel. A dead straight tween is under 2%; big sweeps measured 12-17% on the approved footage.`);
console.log(`Hand moves over 25% of a head in one frame (a pop): ${rows.reduce((n, r) => n + r.pops, 0)}.`);
console.log(`Torso leaning 10 degrees or more: ${((100 * leaning) / Math.max(1, census)).toFixed(1)}% of person-frames. Target 12-25%.`);
console.log(`Hips moving: ${((100 * hipsMoving) / Math.max(1, census)).toFixed(1)}% of person-frames.`);
