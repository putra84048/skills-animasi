// Camera test for a story's shot list. Runs on the real camera keys, never on rendered
// pixels: pixel tracking misread motion in both directions. Costs no memory and needs
// no render.
//
//   node scripts/check-shots.mjs                    the story in src/stories/current.ts, exits 1 on a failure
//   node scripts/check-shots.mjs <story>            the story in src/stories/<story>/index.ts
//   node scripts/check-shots.mjs [<story>] shots    adds a line per shot
//   node scripts/check-shots.mjs [<story>] frames   adds where each person lands on each act
//
// Speed is the RMS image speed of real set surfaces. A grid of screen rays is cast into
// simplified set geometry (room shell, table, and the people in that shot's blocking), and
// each hit point is projected into the next frame. Near props and partitions from
// shot.build are not in that geometry, and neither is anything else in the set.
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const MODES = ["shots", "frames"];
const mode = args.find((a) => MODES.includes(a)) ?? "";
const storyName = args.find((a) => !MODES.includes(a));

const load = () => {
  const dir = mkdtempSync(join(tmpdir(), "check-shots-"));
  const outfile = join(dir, "story.cjs");
  // A freshly copied template still has its example in src/starter. See references/new-story.md.
  const fallback = existsSync(join(root, "src/stories/current.ts")) ? "src/stories/current.ts" : "src/starter/index.ts";
  const target = storyName ? `src/stories/${storyName}/index.ts` : fallback;
  const quoted = (path) => JSON.stringify(join(root, path).replace(/\\/g, "/"));
  const entry = `
    export { STORY } from ${quoted(target)};
    export { poseAt, dissolveAlpha } from ${quoted("src/world/camera.ts")};
  `;
  try {
    buildSync({
      stdin: { contents: entry, resolveDir: root, loader: "ts" },
      bundle: true,
      platform: "node",
      format: "cjs",
      outfile,
      logLevel: "error",
    });
    return createRequire(import.meta.url)(outfile);
  } catch (error) {
    // checkStory throws here too: an unknown name or a shot gap stops the test with its own message.
    console.error(`Could not load the story: ${error.message}`);
    process.exit(1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const { STORY, poseAt, dissolveAlpha } = load();
const { sets, timing, cast = {}, acts = {} } = STORY;
const { TOTAL_FRAMES, BEATS } = timing;

const FPS = 30;
const W = 1080;
const H = 1920;

// A shot stays on screen under the next one until that one's dissolve has finished.
const SHOTS = STORY.shots.map((s, i, all) => ({ ...s, end: s.end ?? (all[i + 1] ? all[i + 1].s + all[i + 1].D : TOTAL_FRAMES) }));
const cameraAt = (shot, f) => poseAt(shot.segs, f);
if (SHOTS[0]?.s !== 0) {
  console.error("The first shot must start at frame 0.");
  process.exit(1);
}

// A beat's start may be held in seconds or in frames. The last beat ends near the end of the film either way.
const beatUnit = Math.max(...BEATS.map((b) => b.to ?? b.from)) > TOTAL_FRAMES / 2 ? 1 : FPS;
const toFrame = (value) => Math.round(value * beatUnit);

// ---- vectors and projection, matching Rig in Toon.tsx ----------------------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};

const basis = (pose) => {
  const f = norm(sub(pose.look, pose.pos));
  const r = norm(cross(f, [0, 1, 0]));
  return { f, r, u: cross(r, f), F: H / 2 / Math.tan((pose.fov * Math.PI) / 360), pos: pose.pos };
};

const project = (b, p) => {
  const d = sub(p, b.pos);
  const z = dot(d, b.f);
  if (z < 0.05) return null;
  return { x: W / 2 + (b.F * dot(d, b.r)) / z, y: H / 2 - (b.F * dot(d, b.u)) / z, z };
};

const rayDir = (b, x, y) =>
  norm([0, 1, 2].map((i) => b.f[i] + (((x - W / 2) / b.F) * b.r[i]) + ((H / 2 - y) / b.F) * b.u[i]));

// ---- set geometry, from each set's room and table, and each shot's people ----------
const box = (x0, x1, y0, y1, z0, z1, name) => ({ min: [x0, y0, z0], max: [x1, y1, z1], name });
/** A plane seen from one side only, like the inward-facing room walls. */
const wall = (axis, at, facing, a0, a1, b0, b1, name = "a wall") => ({ axis, at, facing, a0, a1, b0, b1, name });

const EXTERIOR_REACH = 60;

const geometry = (def) => {
  const boxes = [];
  if (def.table) {
    // By convention a table is centred on the world origin.
    const { halfX, halfZ, top } = def.table;
    boxes.push(box(-halfX, halfX, top - 0.1, top, -halfZ, halfZ, "the table"));
  }
  if (!def.room) return { boxes, walls: [wall(1, 0, 1, -EXTERIOR_REACH, EXTERIOR_REACH, -EXTERIOR_REACH, EXTERIOR_REACH, "the ground")] };
  const { x, left, back, front, ceiling } = def.room;
  return {
    boxes,
    walls: [
      wall(1, 0, 1, left, x, back, front, "the floor"),
      wall(1, ceiling, -1, left, x, back, front, "the ceiling"), // faces down
      wall(2, back, 1, left, x, 0, ceiling),
      wall(2, front, -1, left, x, 0, ceiling),
      wall(0, left, 1, 0, ceiling, back, front),
      wall(0, x, -1, 0, ceiling, back, front),
    ],
  };
};

const SET = Object.fromEntries(Object.entries(sets).map(([id, def]) => [id, geometry(def)]));
const noSet = SHOTS.filter((s) => !SET[s.set]).map((s) => `${s.id} (${s.set})`);
if (noSet.length) {
  console.error(`These shots name a set the story does not have: ${noSet.join(", ")}`);
  process.exit(1);
}
const isInterior = (shot) => Boolean(sets[shot.set].room);

/** A placing's head centre: a seat, a mark, or a world point. */
const headOf = (shot, placing) => {
  const set = sets[shot.set];
  return typeof placing.seat === "string" ? (set.seats?.[placing.seat] ?? set.marks?.[placing.seat]) : placing.seat;
};
const lostSeats = SHOTS.flatMap((shot) => Object.entries(shot.blocking ?? {}).filter(([, p]) => !headOf(shot, p)).map(([who, p]) => `${shot.id}: ${who} at "${p.seat}"`));
if (lostSeats.length) {
  console.error(`These people stand on a seat or mark the set does not have: ${lostSeats.join(", ")}`);
  process.exit(1);
}

/** The set as this shot sees it: only the people really in it are solid. An empty seat is air. */
const shotGeometry = new Map();
const setFor = (shot) => {
  if (!shotGeometry.has(shot.id)) {
    const base = SET[shot.set];
    const people = Object.values(shot.blocking ?? {}).map((placing) => {
      const [x, y, z] = headOf(shot, placing);
      return box(x - 0.32, x + 0.32, placing.standing ? 0 : y - 0.83, y + 0.35, z - 0.32, z + 0.32, "a person");
    });
    shotGeometry.set(shot.id, { boxes: [...base.boxes, ...people], walls: base.walls });
  }
  return shotGeometry.get(shot.id);
};

const hitBox = (o, d, b) => {
  let t0 = 0;
  let t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (o[i] < b.min[i] || o[i] > b.max[i]) return Infinity;
      continue;
    }
    const a = (b.min[i] - o[i]) / d[i];
    const c = (b.max[i] - o[i]) / d[i];
    t0 = Math.max(t0, Math.min(a, c));
    t1 = Math.min(t1, Math.max(a, c));
    if (t0 > t1) return Infinity;
  }
  return t0 > 0 ? t0 : Infinity;
};

const hitWall = (o, d, w) => {
  if (d[w.axis] * w.facing >= 0) return Infinity;
  const t = (w.at - o[w.axis]) / d[w.axis];
  if (t <= 0) return Infinity;
  const [i, j] = [0, 1, 2].filter((k) => k !== w.axis);
  const p = o[i] + d[i] * t;
  const q = o[j] + d[j] * t;
  return p >= w.a0 && p <= w.a1 && q >= w.b0 && q <= w.b1 ? t : Infinity;
};

const SKY = 60;

/** The world point a ray lands on, and the name of what it hit. */
const castHit = (set, o, d) => {
  let t = SKY;
  let name = "the sky";
  for (const list of [set.boxes, set.walls]) {
    for (const s of list) {
      const hit = list === set.boxes ? hitBox(o, d, s) : hitWall(o, d, s);
      if (hit < t) {
        t = hit;
        name = s.name;
      }
    }
  }
  return { p: [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], t, name };
};
const castRay = (set, o, d) => castHit(set, o, d).p;

const GRID = (() => {
  const out = [];
  for (let j = 0; j < 22; j++) for (let i = 0; i < 12; i++) out.push([((i + 0.5) / 12) * W, ((j + 0.5) / 22) * H]);
  return out;
})();

/** The surface points the grid lands on at one frame. Held for the whole shot by the velocity test. */
const anchorsOf = (shot, f) => {
  const a = basis(cameraAt(shot, f));
  const set = setFor(shot);
  return GRID.map(([x, y]) => castRay(set, a.pos, rayDir(a, x, y)));
};

/**
 * Image velocity of fixed surface points between two frames of one shot, in px/s, NaN where
 * a point is behind the lens. The points never change, so a ray slipping off the edge of a
 * table cannot read as the camera stepping: only the camera's own path can change this.
 */
const flowOf = (anchors, shot, f) => {
  const a = basis(cameraAt(shot, f));
  const b = basis(cameraAt(shot, f + 1));
  const out = new Float64Array(anchors.length * 2);
  anchors.forEach((p, i) => {
    const from = project(a, p);
    const to = project(b, p);
    out[i * 2] = from && to ? (to.x - from.x) * FPS : NaN;
    out[i * 2 + 1] = from && to ? (to.y - from.y) * FPS : NaN;
  });
  return out;
};

/** How much the image velocity changes from one frame to the next, RMS over the grid, in px/s. */
const velocityChange = (p, q) => {
  let sum = 0;
  let n = 0;
  for (let i = 0; i < p.length; i += 2) {
    const dx = q[i] - p[i];
    const dy = q[i + 1] - p[i + 1];
    if (Number.isNaN(dx) || Number.isNaN(dy)) continue;
    sum += dx * dx + dy * dy;
    n++;
  }
  return n ? Math.sqrt(sum / n) : 0;
};

/** RMS image speed in px/s between two frames of one shot, the fastest set point and what it is, and the mean sideways image shift. */
const motion = (shot, f) => {
  const a = basis(cameraAt(shot, f));
  const b = basis(cameraAt(shot, f + 1));
  const set = setFor(shot);
  let sum = 0;
  let dx = 0;
  let top = 0;
  let surface = null;
  let n = 0;
  for (const [x, y] of GRID) {
    const hit = castHit(set, a.pos, rayDir(a, x, y));
    const q = project(b, hit.p);
    if (!q) continue;
    const d2 = (q.x - x) ** 2 + (q.y - y) ** 2;
    sum += d2;
    if (d2 > top) {
      top = d2;
      surface = hit;
    }
    dx += q.x - x;
    n++;
  }
  return { v: n ? Math.sqrt(sum / n) * FPS : 0, top: Math.sqrt(top) * FPS, surface, dx: n ? dx / n : 0 };
};

// ---- per-frame table --------------------------------------------------------
const rows = [];
for (let f = 0; f < TOTAL_FRAMES - 1; f++) {
  const i = SHOTS.findLastIndex((s) => s.s <= f);
  const shot = SHOTS[i];
  rows.push({ f, shot, ...motion(shot, f), inDissolve: i > 0 && f < shot.s + shot.D });
}
const budget = rows.filter((r) => !r.inDissolve);
const shareOf = (list, test) => (list.length ? (list.filter(test).length / list.length) * 100 : 100);
const share = (test) => shareOf(budget, test);

const fails = [];
const warns = [];
const results = [];
const check = (name, ok, value, limit) => {
  results.push({ name, ok, value, limit });
  if (!ok) fails.push(name);
};

// A clip under 30 s is rated as if it ran 30 s, or one move in a short test reads as a high rate.
const minutes = Math.max(TOTAL_FRAMES / FPS / 60, 0.5);
const isMove = (s) => s.ease === "connector" || s.ease === "settle";
const moves = SHOTS.flatMap((s) => s.segs.filter(isMove));
const peak = budget.reduce((m, r) => (r.v > m.v ? r : m), { v: 0 });
const panPath = budget.reduce((n, r) => n + Math.abs(r.dx), 0) / 10.8 / minutes;

// ---- speed budget -------------------------------------------------------------
const under110 = share((r) => r.v < 110);
const over430 = share((r) => r.v > 430);
check("Camera frames under 110 px/s", under110 >= 50, `${under110.toFixed(1)}%`, ">= 50%");
check("Camera frames over 430 px/s", over430 <= 15, `${over430.toFixed(1)}%`, "<= 15%");
check("Peak speed", peak.v <= 2000, `${peak.v.toFixed(0)} px/s (f${peak.f}, shot ${peak.shot?.id})`, "<= 2000 px/s");
check("Moves per minute", moves.length / minutes <= 14.7, (moves.length / minutes).toFixed(1), "<= 14.7");
check("Pan path", panPath <= 1000, `${panPath.toFixed(0)} %W/min`, "<= 1000 %W/min");

// Camera inside the room, on every frame a shot is on screen. An exterior has no shell.
const SHELL_MARGIN = 0.15;
const insideShell = (shot, p) => {
  const room = sets[shot.set].room;
  if (!room) return p[1] >= SHELL_MARGIN;
  return (
    p[0] >= room.left + SHELL_MARGIN &&
    p[0] <= room.x - SHELL_MARGIN &&
    p[1] >= SHELL_MARGIN &&
    p[1] <= room.ceiling - SHELL_MARGIN &&
    p[2] >= room.back + SHELL_MARGIN &&
    p[2] <= room.front - SHELL_MARGIN
  );
};
const unsafe = [];
for (const shot of SHOTS) {
  for (let f = shot.s; f < shot.end; f++) {
    if (!insideShell(shot, cameraAt(shot, f).pos)) {
      unsafe.push(`${shot.id} f${f}`);
      break;
    }
  }
}
check("Camera inside the room shell", unsafe.length === 0, unsafe.join(", ") || "all frames", "always");

// Everyone who acts stays in the frame while they act. An over-the-shoulder person may leave on purpose, so this warns.
const CAPTION_BAND = [1300, 1400];
const LOOK_WORDS = new Set(["front", "left", "right", "up", "down", "in", "out"]);
/** A long caption word reaches about this far either side of the frame's centre, in px. */
const CAPTION_HALF = 300;
const placed = [];
for (const [i, shot] of SHOTS.entries()) {
  const next = SHOTS[i + 1];
  for (const [who, placing] of Object.entries(shot.blocking ?? {})) {
    const set = sets[shot.set];
    const head = typeof placing.seat === "string" ? (set.seats?.[placing.seat] ?? set.marks?.[placing.seat]) : placing.seat;
    if (!head) continue;
    const name = who in cast ? who : `${who} (not in cast)`;
    // A standing body reaches the floor, so the band that clears a head does not clear its legs.
    // Legs behind the set's table or counter are out of sight, and legsHidden says a shot.build prop hides them.
    if (placing.standing && !placing.legsHidden) {
      const f = shot.s + shot.D;
      const b = basis(cameraAt(shot, f));
      const footAt = [head[0], 0.03, head[2]];
      const feet = project(b, footAt);
      const t = set.table;
      const toFeet = sub(footAt, b.pos);
      const behindTable = t && hitBox(b.pos, norm(toFeet), box(-t.halfX, t.halfX, 0, t.top, -t.halfZ, t.halfZ, "the table")) < Math.hypot(...toFeet);
      if (feet && feet.y >= CAPTION_BAND[0] - 16 && !behindTable) {
        const half = (0.5 * b.F) / feet.z;
        if (feet.x + half >= W / 2 - CAPTION_HALF && feet.x - half <= W / 2 + CAPTION_HALF) {
          warns.push(`${name} stands with feet at y ${feet.y.toFixed(0)}, ${feet.z.toFixed(1)} units from the lens, f${f} in shot ${shot.id}. The legs cross the caption band unless a near prop hides them. If one does, set legsHidden in the blocking. See the table in references/camera-and-editing.md, then run check-text-clear.`);
        }
      }
    }
    for (const act of acts[who] ?? []) {
      const f = Math.round(act.t * FPS);
      if (f < shot.s || f >= shot.end || (next && dissolveAlpha(f, next.s, next.D) >= 0.5)) continue;
      for (const [field, target] of [["look", act.look], ["eyes", act.eyes], ["toward", act.toward]]) {
        if (typeof target !== "string" || LOOK_WORDS.has(target) || set.seats?.[target] || set.marks?.[target] || target in (shot.blocking ?? {})) continue;
        warns.push(`${name}'s ${field} at f${f} in shot ${shot.id} names "${target}", which is not in this shot, so the head stays at rest. A person not in the blocking cannot be aimed at: use their seat.`);
      }
      const b = basis(cameraAt(shot, f));
      const q = project(b, head);
      const inside = q !== null && q.x >= 0 && q.x <= W && q.y >= 0 && q.y <= H;
      const low = placing.standing ? project(b, [head[0], 0.03, head[2]]) : null;
      placed.push(`${shot.id} f${String(f).padEnd(5)} ${name.padEnd(12)} ${q ? `${(q.x / 10.8).toFixed(0)},${(q.y / 19.2).toFixed(0)}` : "behind"}${low ? `  feet y ${low.y.toFixed(0)}` : ""}`);
      if (!inside) warns.push(`${name} is out of frame while acting, f${f} in shot ${shot.id}`);
      if (q && q.y >= CAPTION_BAND[0] && q.y <= CAPTION_BAND[1]) warns.push(`${name}'s head is in the caption band, f${f} in shot ${shot.id} (y ${q.y.toFixed(0)})`);
    }
  }
}

// ---- lens, eye line and room -----------------------------------------------------
const badLens = new Set();
for (const shot of SHOTS) {
  const [lo, hi] = isInterior(shot) ? [76, 88] : [50, 65];
  for (const s of shot.segs) for (const p of [s.from, s.to]) if (p.fov < lo || p.fov > hi) badLens.add(`${shot.id}: ${p.fov}`);
}
check("Lens", badLens.size === 0, [...badLens].join("; ") || "all pass", "76-88 interior, 50-65 exterior");

/** How far down the frame the horizon sits, in percent. */
const horizon = (pose) => {
  const b = basis(pose);
  const ahead = norm([b.f[0], 0, b.f[2]]);
  const q = project(b, pose.pos.map((v, i) => v + ahead[i] * 1000));
  return q ? (q.y / H) * 100 : NaN;
};
const levelEye = share((r) => {
  const h = horizon(cameraAt(r.shot, r.f));
  return h >= 35 && h <= 60;
});
check("Horizon 35-60% from the top", levelEye >= 70, `${levelEye.toFixed(0)}% of frames`, ">= 70% of frames");

/** Percent of the centre column that lands on the ceiling and on the floor, through the room shell alone. */
const shellShares = (shot, pose) => {
  const b = basis(pose);
  const shell = { boxes: [], walls: SET[shot.set].walls };
  const top = sets[shot.set].room.ceiling;
  let ceiling = 0;
  let floor = 0;
  let n = 0;
  for (let y = 5; y < H; y += 10) {
    const hit = castRay(shell, b.pos, rayDir(b, W / 2, y));
    n++;
    if (Math.abs(hit[1] - top) < 1e-6) ceiling++;
    else if (Math.abs(hit[1]) < 1e-6) floor++;
  }
  return { ceiling: (100 * ceiling) / n, floor: (100 * floor) / n };
};
const interiorFrames = budget.filter((r, i) => i % 5 === 0 && isInterior(r.shot));
const shellOk = shareOf(interiorFrames, (r) => {
  const { ceiling, floor } = shellShares(r.shot, cameraAt(r.shot, r.f));
  return ceiling >= 15 && ceiling <= 30 && floor >= 28 && floor <= 40;
});
if (interiorFrames.length && shellOk < 60) {
  warns.push(`Ceiling 15-30% and floor 28-40% of the centre column on only ${shellOk.toFixed(0)}% of interior frames, aim for 60%. A back wall over 6.5 units away cannot meet this at fov 80, so move closer or close the room with shot.build.`);
}

// ---- no orbit, and depth in the drifts -------------------------------------------
const viewTurn = (s) => {
  const a = norm(sub(s.from.look, s.from.pos));
  const b = norm(sub(s.to.look, s.to.pos));
  return (Math.acos(Math.min(1, dot(a, b))) * 180) / Math.PI;
};
const orbits = SHOTS.flatMap((shot) => shot.segs.filter((s) => s.ease !== "connector" && viewTurn(s) > 0.6).map((s) => `${shot.id} f${s.f0}: ${viewTurn(s).toFixed(2)} deg`));
check("No orbit: the view barely turns inside a hold", orbits.length === 0, orbits.join("; ") || "all pass", "<= 0.6 deg");

/** How far from the frame centre a drift's flow radiates from, in %W. A pure side step reads as the 70 cap. */
const flowCentre = (s) => {
  const b = basis(s.from);
  const move = sub(s.to.pos, s.from.pos);
  const forward = Math.abs(dot(move, b.f));
  const side = Math.hypot(dot(move, b.r), dot(move, b.u));
  if (Math.hypot(forward, side) < 1e-5) return null;
  return Math.min(70, (100 * b.F * side) / (forward * W));
};
const drifts = SHOTS.flatMap((shot) => shot.segs.filter((s) => s.ease === "drift" && flowCentre(s) !== null).map((s) => ({ shot, s, centre: flowCentre(s) })));
const offCentre = shareOf(drifts, (d) => d.centre >= 15);
check("Drifts step sideways, flow centre at 15 %W or more", offCentre >= 70, `${offCentre.toFixed(0)}% of ${drifts.length} drifts`, ">= 70% of drifts");

const fastHolds = new Map();
for (const r of budget) {
  if (r.top <= 110 || r.shot.segs.some((s) => isMove(s) && r.f >= s.f0 && r.f < s.f1)) continue;
  const worst = fastHolds.get(r.shot.id);
  if (!worst) fastHolds.set(r.shot.id, { from: r.f, to: r.f, top: r.top, surface: r.surface });
  else {
    worst.to = r.f;
    if (r.top > worst.top) Object.assign(worst, { top: r.top, surface: r.surface });
  }
}
for (const [id, w] of fastHolds) {
  warns.push(`${id} f${w.from}-f${w.to}: ${w.surface.name}, ${w.surface.t.toFixed(1)} units from the lens, passes 110 px/s inside a hold, up to ${w.top.toFixed(0)} px/s. Step through those frames: it is fine only if that surface is hidden or near black.`);
}

// ---- connectors ----------------------------------------------------------------
const secs = (s) => (s.f1 - s.f0) / FPS;
const badConnector = [];
const peakShare = (shot, s) => {
  let best = { f: s.f0, v: -1 };
  for (let f = s.f0; f < s.f1; f++) {
    const v = motion(shot, f).v;
    if (v > best.v) best = { f, v };
  }
  return (best.f + 0.5 - s.f0) / (s.f1 - s.f0);
};
for (const shot of SHOTS) {
  const cs = shot.segs.filter((s) => s.ease === "connector");
  if (cs.length > 1) badConnector.push(`${shot.id}: ${cs.length} connectors`);
  for (const c of cs) {
    if (secs(c) < 0.75 || secs(c) > 3) badConnector.push(`${shot.id}: ${secs(c).toFixed(2)} s`);
    const at = peakShare(shot, c);
    if (at < 0.4 || at > 0.7) badConnector.push(`${shot.id}: peak at ${at.toFixed(2)}`);
    let landing = 0;
    for (let f = c.f1; f < Math.min(c.f1 + 9, shot.end - 1); f++) landing = Math.max(landing, motion(shot, f).v);
    if (landing > 96) badConnector.push(`${shot.id}: landing ${landing.toFixed(0)} px/s`);
  }
}
check("Connectors: at most one, length, bell, landing", badConnector.length === 0, badConnector.join("; ") || `${moves.filter((m) => m.ease === "connector").length} connectors`, "0.75-3 s");

// ---- holds -----------------------------------------------------------------------
const planeScale = (a, b) => {
  const da = Math.hypot(...sub(a.look, a.pos));
  const db = Math.hypot(...sub(b.look, b.pos));
  return da / db - 1;
};
const badHold = [];
for (const shot of SHOTS) {
  for (const s of shot.segs) {
    if (isMove(s) || s.ease === "freeze") continue;
    const size = planeScale(s.from, s.to);
    const rate = Math.abs(size) / Math.max(secs(s), 1 / FPS);
    if (Math.abs(size) > 0.1401) badHold.push(`${shot.id}: ${(size * 100).toFixed(1)}%`);
    if (rate > 0.15) badHold.push(`${shot.id}: ${(rate * 100).toFixed(1)} %/s`);
    if (s.from.fov !== s.to.fov) badHold.push(`${shot.id}: fov changes, use a dolly`);
    const before = project(basis(s.from), s.to.look);
    const after = project(basis(s.to), s.to.look);
    const side = before && after ? Math.hypot(after.x - before.x, after.y - before.y) / 10.8 : 0;
    if (side > 5) badHold.push(`${shot.id}: sideways ${side.toFixed(1)} %W`);
  }
}
check("Holds: size, speed, dolly, sideways", badHold.length === 0, badHold.join("; ") || "all pass", "<= 14%, <= 15 %/s, <= 5 %W");

// ---- velocity steps ------------------------------------------------------------
// A camera that stops dead and restarts at full speed, or cuts a drift, reads as a hiccup
// exactly when the frame should feel settled. So speed may change quickly, but it may not
// step: a frame's change in velocity must not stand out from the frames either side of it.
const STEP_FLOOR = 8;
const STEP_RATIO = 2.5;
const velocitySteps = [];
for (const [i, shot] of SHOTS.entries()) {
  const from = shot.s + shot.D;
  const to = Math.min(SHOTS[i + 1]?.s ?? TOTAL_FRAMES, TOTAL_FRAMES - 2);
  const flows = new Map();
  const anchors = anchorsOf(shot, from);
  for (let f = from - 3; f <= to + 3; f++) flows.set(f, flowOf(anchors, shot, f));
  const change = (f) => velocityChange(flows.get(f), flows.get(f + 1));
  for (let f = from; f < to; f++) {
    const now = change(f);
    const around = Math.max(change(f - 2), change(f + 2));
    if (now > STEP_FLOOR && now > STEP_RATIO * around) velocitySteps.push(`${shot.id} f${f}: ${now.toFixed(0)} px/s`);
  }
}
check(
  "Velocity steps",
  velocitySteps.length === 0,
  velocitySteps.join("; ") || "none",
  `no change over ${STEP_FLOOR} px/s in a frame that is ${STEP_RATIO}x its neighbours`,
);

// ---- rotation ------------------------------------------------------------------
const heading = (a, b) => Math.atan2(a[0] - b[0], a[2] - b[2]);
const badTurn = [];
for (const shot of SHOTS) {
  const first = shot.segs[0].from;
  const last = shot.segs[shot.segs.length - 1].to;
  let turn = Math.abs(heading(first.pos, last.look) - heading(last.pos, last.look)) * (180 / Math.PI);
  turn = Math.min(turn, 360 - turn);
  if (turn > 15) badTurn.push(`${shot.id}: ${turn.toFixed(1)} deg`);
}
check("Azimuth per shot", badTurn.length === 0, badTurn.join("; ") || "all pass", "<= 15 deg");

let reversals = 0;
{
  let last = null;
  for (const r of budget) {
    if (Math.abs(r.dx) < 0.5) continue;
    if (last && last.shot === r.shot && Math.sign(last.dx) !== Math.sign(r.dx) && r.f - last.f <= 1.5 * FPS) reversals++;
    last = r;
  }
}
check("Pan reversals per minute", reversals / minutes <= 7, (reversals / minutes).toFixed(1), "<= 7");

// ---- dissolves -----------------------------------------------------------------
/** The last frame the first picture change may start on: 2.4 s. */
const FIRST_CHANGE = 72;
const badDissolve = [];
const outgoing = [];
const peakSettle = [];
for (let i = 1; i < SHOTS.length; i++) {
  const shot = SHOTS[i];
  const prev = SHOTS[i - 1];
  if (shot.D < 8 || shot.D > 21) badDissolve.push(`${shot.id}: D ${shot.D}`);
  let top = 0;
  for (let f = shot.s - 4; f < shot.s + shot.D && f < prev.end - 1; f++) top = Math.max(top, motion(prev, f).v);
  outgoing.push({ id: prev.id, top });
  for (const s of shot.segs.filter((x) => x.ease === "settle")) {
    let v = 0;
    for (let f = s.f0; f < s.f1; f++) v = Math.max(v, motion(shot, f).v);
    peakSettle.push({ id: shot.id, v });
    if (s.f0 !== shot.s) badDissolve.push(`${shot.id}: settle not on the dissolve`);
  }
  const onset = BEATS.map((b) => toFrame(b.from)).reduce((m, o) => (Math.abs(o - shot.s) < Math.abs(m - shot.s) ? o : m));
  // The first picture change has to land by 2.4 s, and that rule wins over this one.
  const earlyFirst = i === 1 && shot.s <= FIRST_CHANGE;
  if (!earlyFirst && (shot.s - onset < -(shot.D + 2) || shot.s - onset > 4)) warns.push(`Dissolve into ${shot.id} starts ${shot.s - onset} frames from the nearest line of voice. Aim to finish it by the voice, at most 4 frames after.`);
}
const movingOut = outgoing.filter((o) => o.top >= 60);
check("Dissolve length", badDissolve.length === 0, badDissolve.join("; ") || "all pass", "D 8-21");
check(
  "Outgoing camera at rest through each dissolve",
  movingOut.length === 0,
  movingOut.map((o) => `${o.id}: ${(o.top / FPS).toFixed(1)} px/f`).join("; ") ||
    (outgoing.length ? `worst ${(Math.max(...outgoing.map((o) => o.top)) / FPS).toFixed(1)} px/f` : "no dissolves"),
  "< 2 px/frame",
);
const worstSettle = peakSettle.length ? Math.max(...peakSettle.map((p) => p.v)) / FPS : 0;
check("Arrive and settle peak", worstSettle <= 25, `${worstSettle.toFixed(1)} px/f`, "<= 25 px/frame");

// ---- pacing --------------------------------------------------------------------
const lengths = SHOTS.map((s, i) => ((SHOTS[i + 1]?.s ?? TOTAL_FRAMES) - s.s) / FPS);
const sorted = [...lengths].sort((a, b) => a - b);
check(
  "Setup length",
  sorted[0] >= 1.2 && sorted[sorted.length - 1] <= 8,
  `min ${sorted[0].toFixed(2)}, median ${sorted[sorted.length >> 1].toFixed(2)}, max ${sorted[sorted.length - 1].toFixed(2)} s`,
  "1.2-8 s",
);

const longest = (limit) => {
  const worst = new Map();
  let run = 0;
  let last = null;
  for (const r of rows) {
    run = r.v < limit && r.shot === last ? run + 1 : r.v < limit ? 1 : 0;
    last = r.shot;
    worst.set(r.shot.id, Math.max(worst.get(r.shot.id) ?? 0, run / FPS));
  }
  return worst;
};
// A long rest is fine while a light, a prop or a person carries the frame, so this warns.
const stillTooLong = [...longest(FPS).entries()].filter(([, s]) => s > 3.7);
if (stillTooLong.length) warns.push(`Camera under 1 px/frame for over 3.7 s in: ${stillTooLong.map(([id, s]) => `${id} ${s.toFixed(1)} s`).join(", ")}. Keep it only if something else moves.`);

// A settle that does not reach 96 px/s within a second of the change.
const slowSettle = [];
for (const shot of SHOTS.slice(1)) {
  const stop = shot.s + shot.D + FPS;
  const r = rows.filter((x) => x.shot === shot && x.f >= shot.s + shot.D && x.f < stop);
  if (r.length && !r.some((x) => x.v <= 96)) slowSettle.push(shot.id);
}
check("Reaches 96 px/s within 1 s of a change", slowSettle.length === 0, slowSettle.join(", ") || "all pass", "always");

// ---- continuity of the edit ----------------------------------------------------
const gaps = [];
SHOTS.forEach((shot, i) => {
  if (shot.segs[0].f0 !== shot.s) gaps.push(`${shot.id}: starts at f${shot.segs[0].f0}`);
  // Running past the end is harmless. Stopping short freezes the camera under the dissolve.
  if (shot.segs[shot.segs.length - 1].f1 < shot.end) gaps.push(`${shot.id}: segments stop at f${shot.segs[shot.segs.length - 1].f1}`);
  shot.segs.slice(1).forEach((s, k) => {
    if (s.f0 !== shot.segs[k].f1) gaps.push(`${shot.id}: gap at f${s.f0}`);
    if (s.from !== shot.segs[k].to) {
      const a = JSON.stringify([s.from.pos, s.from.look, s.from.fov]);
      const b = JSON.stringify([shot.segs[k].to.pos, shot.segs[k].to.look, shot.segs[k].to.fov]);
      if (a !== b) gaps.push(`${shot.id}: pose jump at f${s.f0}`);
    }
  });
  if (SHOTS[i + 1] && SHOTS[i + 1].s >= shot.end) gaps.push(`${shot.id}: hole before the next shot`);
  if (SHOTS[i + 2] && SHOTS[i + 2].s < shot.end) gaps.push(`${shot.id}: three shots overlap`);
});
if (SHOTS[SHOTS.length - 1].end !== TOTAL_FRAMES) gaps.push("last shot stops short of the composition");
check("Segments and overlaps are continuous", gaps.length === 0, gaps.join("; ") || "all pass", "always");

// ---- light belongs to rigs, and the story's own rules ------------------------------
const TRIM_LIMIT = 1.25;
const overTrim = SHOTS.flatMap((shot) =>
  ["fill", "hemi"].filter((k) => (shot.trim?.[k] ?? 1) > TRIM_LIMIT).map((k) => `${shot.id}: ${k} x${shot.trim[k]}`),
);
check("Shot trims stay small", overTrim.length === 0, overTrim.length ? `${overTrim.join("; ")}. Make a new rig instead` : "all pass", `fill, hemi <= ${TRIM_LIMIT}`);

if (STORY.rules) {
  const own = STORY.rules();
  check("The story's own rules", own.length === 0, own.join("; ") || "all pass", "story.rules()");
}

// ---- report --------------------------------------------------------------------
const pad = (s, n) => String(s).padEnd(n);
console.log(`frames ${TOTAL_FRAMES}, ${(TOTAL_FRAMES / FPS).toFixed(2)} s, ${SHOTS.length} setups, ${moves.length} moves`);
console.log(`budget frames ${budget.length} (dissolve windows left out)`);
console.log(`under 25 px/s ${share((r) => r.v < 25).toFixed(1)}%, under 96 px/s ${share((r) => r.v < 96).toFixed(1)}%\n`);
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${pad(r.name, 50)} ${pad(r.value, 34)} ${r.limit}`);
if (warns.length) console.log(`\nWARN\n  ${warns.join("\n  ")}`);

if (mode === "shots") {
  console.log("");
  SHOTS.forEach((s, i) => {
    const r = rows.filter((x) => x.shot === s && !x.inDissolve);
    const v = r.map((x) => x.v).sort((a, b) => a - b);
    const first = cameraAt(s, s.s);
    const room = isInterior(s) ? shellShares(s, first) : null;
    const centres = drifts.filter((d) => d.shot === s).map((d) => d.centre.toFixed(0)).join(",") || "-";
    console.log(
      `${pad(s.id, 8)} f${pad(s.s, 5)} ${pad(lengths[i].toFixed(2), 5)} s D${pad(s.D, 3)} median ${pad(v[v.length >> 1]?.toFixed(0) ?? "-", 5)} peak ${pad(v[v.length - 1]?.toFixed(0) ?? "-", 5)} out ${pad((outgoing.find((o) => o.id === s.id)?.top ?? 0).toFixed(0), 4)} horizon ${pad(horizon(first).toFixed(0), 3)} ${room ? `ceiling ${pad(room.ceiling.toFixed(0), 3)} floor ${pad(room.floor.toFixed(0), 3)} ` : ""}flow centre %W ${centres}`,
    );
  });
}
if (mode === "frames") console.log(`\n${placed.join("\n")}`);

console.log(fails.length ? `\nFAILED ${fails.length}: ${fails.join("; ")}` : "\nALL CHECKS PASS");
process.exit(fails.length ? 1 : 0);
