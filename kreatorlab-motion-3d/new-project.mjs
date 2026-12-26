// Set up a Kreatorlab Motion 3D project: copies this skill's starter/ (dotfiles included) and, with --kit, that style's
// kit (src/, scripts/, public/) into a folder. Uses Node only, so no shell copy permissions are needed.
//   node <SKILL_DIR>/new-project.mjs [folder] [--kit=<style>]      (folder default: the current one)
// A folder that already is a Kreatorlab project only gets the kit added; a folder with other files is refused.
// A kit with its own project/ (CINÉSTORY, CHRONICLE, STORYBOOK…) is a project of its own: it is copied instead of
// starter/, marked with kreatorlab-kit.json, and it never shares a folder with another style's kit.
// The skill upload in the Claude app takes at most 200 files, so the release ships the source of starter/ and of
// each kit packed into PACKED_SOURCE*.txt in that folder (docs, examples and fonts > 48 KB stay plain files; smaller fonts
// are packed as base64 since v2.2.0). tree() reads
// a folder as packed files plus plain files, so a packed and an unpacked copy of the skill set up the same project.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import crypto from "node:crypto";

// Step 0 inside new-project (v1.14.0): on a local computer make sure Node, FFmpeg and Python are installed, with the
// skill's setup-tools (no admin, into ~/.kreatorlab). Agents re-run this command with network permission when it
// exits 11, so a missing tool is installed in that same approved run instead of depending on a separate step.
if (!existsSync('/mnt/user-data/outputs') && process.env.KREATORLAB_SKIP_TOOLS !== '1') {
  const TOOLS = ['node=22.18', 'ffmpeg'];
  const win = process.platform === 'win32';
  const tools = (extra) => (win
    ? spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(path.dirname(fileURLToPath(import.meta.url)), 'scripts', 'setup-tools.ps1'), ...extra, ...TOOLS],
      {encoding: 'utf8', windowsHide: true, timeout: 30 * 60e3})
    : spawnSync('bash', [path.join(path.dirname(fileURLToPath(import.meta.url)), 'scripts', 'setup-tools.sh'), ...extra, ...TOOLS], {encoding: 'utf8', timeout: 30 * 60e3}));
  const useEnv = () => {
    for (const base of [os.homedir(), process.cwd()]) {
      const e = path.join(base, '.kreatorlab', 'env');
      const dirs = win ? [e, path.join(e, 'Library', 'bin'), path.join(e, 'Scripts')] : [path.join(e, 'bin')];
      if (existsSync(dirs[0])) process.env.PATH = [...dirs, process.env.PATH].join(path.delimiter);
    }
  };
  const check = tools(['--check']);
  const prefixLines = (out) => (out || '').split(/\r?\n/).filter((l) => l.startsWith('PATH PREFIX'));
  if (check.status === 1) {
    const missing = ((check.stdout || '').match(/KREATORLAB TOOLS MISSING: (.*)/) || [, 'tools'])[1].trim();
    if (process.env.KREATORLAB_ESCALATED === '1') {
      console.log(`[new-project] installing the missing tools (${missing}) into ~/.kreatorlab, one time, no admin ...`);
      const r = tools([]);
      process.stdout.write(r.stdout || '');
      if (r.status !== 0) {
        console.log('NEW-PROJECT FAILED: the missing tools could not be installed (reason above). Tell the buyer that reason in one plain sentence and stop.');
        process.exit(3);
      }
      useEnv();
      if (prefixLines(r.stdout).length) console.log('AGENT: start EVERY later shell command of this session with the PATH PREFIX line above.');
    } else {
      console.log(`NEW-PROJECT: this computer is missing ${missing}.`);
      console.log(`AGENT ACTION: re-run this exact command ONCE with network + full file permission through your tool's approval flow
(Codex: request escalated permissions; Antigravity: BypassSandbox; Claude Code: let the user approve), with KREATORLAB_ESCALATED=1
in its environment. That run installs ${missing} into ~/.kreatorlab (no admin, no password, ~1-3 min) and then sets up the project.
Tell the buyer in one short sentence that the video tools are installed once. Never ask the buyer to install anything.`);
      process.exit(11);
    }
  } else if (check.status === 0) {
    useEnv();
    for (const l of prefixLines(check.stdout)) console.log(`${l}   <- AGENT: start every later shell command with this`);
  }
}

const PACK = /^PACKED_SOURCE(-\d+)?\.txt$/;
/** Files of a folder: relative path ("/"-separated) -> { abs } for a plain file or { data } for a packed one. */
function tree(dir) {
  const files = new Map();
  const walk = (d, rel) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r);
      else if (rel || !PACK.test(e.name)) files.set(r, { abs: path.join(d, e.name) });
    }
  };
  if (!fs.existsSync(dir)) return files;
  walk(dir, "");
  // pack format: a header, then per file "\n==== <byte length> <path>\n" followed by exactly that many bytes
  // ("b64:<path>": a small font stored as base64 since v2.2.0 — decoded here back to the identical bytes)
  for (const name of fs.readdirSync(dir).filter((f) => PACK.test(f)).sort()) {
    const buf = fs.readFileSync(path.join(dir, name));
    let at = buf.indexOf("\n==== ");
    while (at >= 0 && at < buf.length) {
      const eol = buf.indexOf("\n", at + 1);
      const m = /^==== (\d+) (.+)$/.exec(buf.toString("utf8", at + 1, eol));
      if (!m) throw new Error(`${path.join(dir, name)} is damaged — download the skill again`);
      const start = eol + 1, end = start + Number(m[1]);
      if (m[2].startsWith("b64:")) files.set(m[2].slice(4), { data: Buffer.from(buf.toString("latin1", start, end), "base64") });
      else files.set(m[2], { data: buf.subarray(start, end) });
      at = end;
    }
  }
  return files;
}
/** Copies the files under `sub` ("" = all) of a tree into `to`; skip(sourcePath) leaves a file out. */
function copyTree(files, dir, sub, to, skip = () => false) {
  for (const [rel, src] of files) {
    if (sub && !rel.startsWith(`${sub}/`)) continue;
    if (skip(path.join(dir, rel))) continue;
    const out = path.join(to, sub ? rel.slice(sub.length + 1) : rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (src.abs) fs.copyFileSync(src.abs, out);
    else fs.writeFileSync(out, src.data);
  }
}

const here = path.dirname(fileURLToPath(import.meta.url));
// The QA gate (video scan + scene probe) lives once, in starter/, and goes into every project, standalone kits too.
// + the render profile (perangkat.mjs decides it, kualitas.ts reads it inside the scene): one copy for every style
// + the voice tool (suara.mjs: ElevenLabs straight from Claude, many voices, joining numbered pieces; v2.2.0)
// + MODE HP (hp.mjs: the same films made in a Claude chat on a phone: software WebGL, part-by-part render; v2.4.0)
const SHARED_QA = ["scripts/hp.mjs", "scripts/qa-video.mjs", "scripts/qa-scene.mjs", "scripts/qa-gate.mjs", "src/core/qa/scene-qa.tsx", "scripts/perangkat.mjs", "src/core/render/kualitas.ts", "src/core/render/smaaSiap.ts", "scripts/suara.mjs"];
// MODE STUDIO (scripts/studio.mjs: the film packed for Kreatorlab Studio, drawn in the buyer's browser; v2.4.3) goes into
// every project too. Its one copy lives in NEKAT's project, whose last pack has room: in starter/ it would add a pack,
// one file over the 200-file upload limit.
const shareStudio = (to) => {
  const src = tree(path.join(here, "kits", "nekat")).get("project/scripts/studio.mjs");
  if (!src) return;
  const out = path.join(to, "scripts", "studio.mjs");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (src.abs) fs.copyFileSync(src.abs, out);
  else fs.writeFileSync(out, src.data);
};
const shareQa = (to) => {
  shareStudio(to);
  const st = tree(path.join(here, "starter"));
  for (const rel of SHARED_QA) {
    const src = st.get(rel);
    if (!src) continue;
    const out = path.join(to, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (src.abs) fs.copyFileSync(src.abs, out);
    else fs.writeFileSync(out, src.data);
  }
};
// Files a standalone kit's project takes from another folder of this skill instead of shipping its own copy (the
// bytes are identical; this keeps the skill under the 200-file upload limit). [source folder, path prefix there, files]
const SHARED_FROM = {
  // KOTAK uses the same Baloo 2 as TIPIKAL (one copy in the skill)
  kotak: [["kits/tipikal", "project/", [["public/tipikal/Baloo2-Var.ttf", "public/fonts/Baloo2-Var.ttf"], ["public/tipikal/OFL-baloo2.txt", "public/fonts/OFL-baloo2.txt"]]]],
  // PALUNG: the same Baloo 2, and KOTAK's QA scan + environment check (identical files, one copy in the skill)
  palung: [
    ["kits/tipikal", "project/", [["public/tipikal/Baloo2-Var.ttf", "public/fonts/Baloo2-Var.ttf"], ["public/tipikal/OFL-baloo2.txt", "public/fonts/OFL-baloo2.txt"]]],
    ["kits/kotak", "project/", ["package-lock.json", "scripts/check-env.mjs"]], // qa-video.mjs: every project gets starter's (shareQa)
  ],
  cinestory: [
    ["starter", "", ["public/fonts/OFL-manrope.txt", ...[200, 300, 400, 500, 600].map((w) => `public/fonts/manrope-latin-${w}-normal.woff2`)]],
    ["kits/bedah", "project/", ["public/fonts/DMSerifDisplay-Regular.ttf"]],
  ],
  // fonts that several kits use live once in the skill (upload limit: 200 files); [from, to] when the path differs
  chronicle: [
    ["kits/bedah", "project/", ["public/fonts/PlusJakartaSans_700Bold.ttf"]],
    ["kits/pixelstory", "", ["public/fonts/InstrumentSerif-Italic.ttf", "public/fonts/Anton-Regular.ttf"]],
  ],
  cerdik: [["kits/bedah", "project/", [
    "package-lock.json", "OFL-plus-jakarta-sans.txt", "public/fonts/PlusJakartaSans_700Bold.ttf",
    "scripts/check-env.mjs", "scripts/gl.mjs", "scripts/lib/vo.mjs", "src/core/motion/track.ts",
    // Overlay.tsx, fonts.ts and props.tsx are CERDIK's own (kits/cerdik/project/src/kits/bedah/) since v1.13.0: BEDAH's HD versions need its title font and Stage
    ...["Ground.tsx", "cam.ts", "geo.tsx", "tex.ts"].map((f) => `src/kits/bedah/${f}`), // mats.ts is CERDIK's own since v1.15.0 (photo-texture override + phDirect)
  ]]],
  negeri: [["kits/bedah", "project/", ["package-lock.json", "scripts/check-env.mjs", "scripts/gl.mjs", "scripts/lib/vo.mjs"]]],
  tipikal: [
    ["kits/bedah", "project/", ["package-lock.json", "scripts/check-env.mjs", "scripts/gl.mjs", "scripts/lib/vo.mjs"]],
    ["kits/chronicle", "project/", [["public/fonts/BarlowCondensed-ExtraBold.ttf", "public/tipikal/BarlowCondensed-ExtraBold.ttf"]]],
  ],
  bongkar: [
    ["kits/bedah", "project/", ["package-lock.json", "OFL-plus-jakarta-sans.txt", "scripts/check-env.mjs", "scripts/gl.mjs", "scripts/lib/vo.mjs", "public/fonts/PlusJakartaSans_700Bold.ttf"]],
    ["kits/chronicle", "project/", ["public/fonts/PlusJakartaSans_500Medium.ttf", "public/fonts/PlusJakartaSans_800ExtraBold.ttf"]],
  ],
  nekat: [["kits/bedah", "project/", [
    "package-lock.json", "OFL-plus-jakarta-sans.txt", "public/fonts/PlusJakartaSans_700Bold.ttf",
    "scripts/check-env.mjs", "scripts/gl.mjs", "scripts/lib/vo.mjs",
  ]]],
  // ULIK (core only): Plus Jakarta Sans 500/700/800 for titles and captions, JetBrains Mono for its drawing labels
  ulik: [
    ["kits/bedah", "project/", [["OFL-plus-jakarta-sans.txt", "public/fonts/OFL-plus-jakarta-sans.txt"], "public/fonts/PlusJakartaSans_700Bold.ttf"]],
    ["kits/chronicle", "project/", ["public/fonts/PlusJakartaSans_500Medium.ttf", "public/fonts/PlusJakartaSans_800ExtraBold.ttf"]],
    ["references/ulik", "", [["JetBrainsMono-Var.ttf", "public/fonts/JetBrainsMono-Var.ttf"], ["OFL-jetbrains-mono.txt", "public/fonts/OFL-jetbrains-mono.txt"]]],
  ],
};
// INFRASTRUKTUR (a kit added to the starter): the same four faces as ULIK
SHARED_FROM.infrastruktur = SHARED_FROM.ulik;
// RANCANG (a kit added to the starter): the same faces, plus the outdoor stage, site and rounded-box helpers it shares
// with INFRASTRUKTUR (copied into src/kits/infrastruktur/, where its films import them from)
SHARED_FROM.rancang = [
  ...SHARED_FROM.ulik,
  ["kits/infrastruktur", "", ["outdoor.tsx", "site.tsx", "kendaraan.tsx", "skin.tsx", "ciri.ts", "ciri.json"].map((f) => `src/kits/infrastruktur/${f}`)],
];
// PUSAKA (a kit added to the starter): the outdoor stage it shares with INFRASTRUKTUR, the sans + mono faces, Barlow Condensed
SHARED_FROM.pusaka = [
  ...SHARED_FROM.ulik,
  ["kits/infrastruktur", "", ["outdoor.tsx"].map((f) => `src/kits/infrastruktur/${f}`)],
  ["kits/chronicle", "project/", ["public/fonts/BarlowCondensed-ExtraBold.ttf", "public/fonts/OFL-barlow-condensed.txt"]],
];
// LIDI (a kit added to the starter): its one face, Baloo 2, lives once in the skill (kits/tipikal)
SHARED_FROM.lidi = [
  ["kits/tipikal", "project/", [["public/tipikal/Baloo2-Var.ttf", "public/fonts/Baloo2-Var.ttf"], ["public/tipikal/OFL-baloo2.txt", "public/fonts/OFL-baloo2.txt"]]],
];
// RINTIS + TARKAM (one kit added to the starter, kits/rintis; --kit=tarkam is an alias): what RANCANG shares, plus RANCANG's own skin (the cut camera, the
// font loader, rain) that their films import from src/kits/rancang/skin.tsx
SHARED_FROM.rintis = [
  ...SHARED_FROM.rancang,
  ["kits/rancang", "", ["src/kits/rancang/skin.tsx"]],
];
const shareFrom = (kitName, to) => {
  for (const [src, prefix, list] of SHARED_FROM[kitName] ?? []) {
    const t = tree(path.join(here, src));
    for (const item of list) {
      const [rel, destRel] = Array.isArray(item) ? item : [item, item];
      const f = t.get(prefix + rel);
      if (!f) { console.error(`missing shared file ${src}/${prefix}${rel} — download the skill again`); process.exit(1); }
      const out = path.join(to, destRel);
      if (fs.existsSync(out)) continue;
      fs.mkdirSync(path.dirname(out), { recursive: true });
      if (f.abs) fs.copyFileSync(f.abs, out);
      else fs.writeFileSync(out, f.data);
    }
  }
};
const args = process.argv.slice(2);
const KIT_ALIAS = { tarkam: "rintis" }; // TARKAM ships inside the RINTIS kit (one pack, one KIT.md)
const kitArg = (args.find((a) => a.startsWith("--kit=")) ?? "").slice(6);
const kit = KIT_ALIAS[kitArg] ?? kitArg;
const dest = path.resolve(args.find((a) => !a.startsWith("--")) ?? ".");
const kits = fs.readdirSync(path.join(here, "kits"));
// PRECISION, INNERWORKS, SKALA and ULIK have no kit folder: their projects are the starter (core) alone, built from their references
const CORE_ONLY = ["precision", "innerworks", "skala", "ulik"];
const coreOnly = CORE_ONLY.includes(kit);
if (kit && !coreOnly && !kits.includes(kit)) { console.error(`no kit "${kit}" (available: ${[...kits, ...CORE_ONLY].sort().join(", ")})`); process.exit(1); }

// Every creator gets a seed of their own, made once per computer (~/.kreatorlab/ciri.json) and copied into each
// project: the set builders use it when a story gives no seed, and INFRASTRUKTUR draws its skin from it — so two buyers
// with the same topic do not get the same layout and look. A project that already has a seed keeps it.
const tulisCiri = (ciriFile) => {
  if (!fs.existsSync(ciriFile)) return;
  let cur = {};
  try { cur = JSON.parse(fs.readFileSync(ciriFile, "utf8")); } catch {}
  if (cur.seed) return;
  let home = null, mine = null;
  for (const base of [process.env.KREATORLAB_HOME, path.join(os.homedir(), ".kreatorlab")].filter(Boolean)) {
    try { fs.mkdirSync(base, { recursive: true }); fs.accessSync(base, fs.constants.W_OK); home = path.join(base, "ciri.json"); break; } catch {}
  }
  try { mine = home ? JSON.parse(fs.readFileSync(home, "utf8")) : null; } catch {}
  if (!mine?.seed) {
    mine = { seed: crypto.randomInt(1, 2 ** 31 - 1), dibuat: new Date().toISOString() };
    if (home) try { fs.writeFileSync(home, JSON.stringify(mine, null, 2) + "\n"); } catch {}
  }
  const { dibuat: _d, ...look } = mine;
  fs.writeFileSync(ciriFile, JSON.stringify({ ...cur, ...look }, null, 2) + "\n");
  console.log(`  ciri (the creator's own seed): ${mine.seed} → ${path.relative(dest, ciriFile)}`);
};
const kitDir = kit && !coreOnly ? path.join(here, "kits", kit) : "";
const kitFiles = kitDir ? tree(kitDir) : new Map();
const standalone = [...kitFiles.keys()].some((f) => f.startsWith("project/"));
// A project made from a standalone kit (one with its own project/: CINÉSTORY, CHRONICLE, STORYBOOK…) carries a marker
// kreatorlab-kit.json {"kit": …}; CINÉSTORY projects made before the marker existed are recognised by their director.
const MARKER = "kreatorlab-kit.json";
const NAMES = { cinestory: "CINÉSTORY", chronicle: "CHRONICLE", storybook: "STORYBOOK", cerdik: "CERDIK", negeri: "NEGERI", tipikal: "TIPIKAL", nekat: "NEKAT", bongkar: "BONGKAR" };
const nameOf = (k) => NAMES[k] ?? k.toUpperCase();
let ownKit = null;
for (const m of [MARKER, "voynann-kit.json"]) { // voynann-kit.json: projects made before v2.0.0
  try { ownKit = JSON.parse(fs.readFileSync(path.join(dest, m), "utf8")).kit ?? null; break; } catch {}
}
if (!ownKit && fs.existsSync(path.join(dest, "src/director/compile.ts")) && fs.existsSync(path.join(dest, "src/gen"))) ownKit = "cinestory";
const isProject = fs.existsSync(path.join(dest, "src/core/film/Stage3D.tsx"));
if (ownKit && ownKit !== kit) {
  console.error(`${dest} is a ${nameOf(ownKit)} project — ${kit || "another style"} needs a folder of its own: use a new folder name as the first argument`);
  process.exit(1);
}
if (standalone) {
  if (ownKit === kit) {
    shareFrom(kit, dest);
    shareQa(dest);
tulisCiri(path.join(dest, "src", "ciri.json"));
        console.log(`existing ${kit} project: ${dest} (QA tools refreshed)`);
  }
  else if (isProject) {
    console.error(`${dest} is a project of another style — ${kit} needs a folder of its own: use a new folder name as the first argument`);
    process.exit(1);
  } else {
    const other = fs.existsSync(dest) ? fs.readdirSync(dest).filter((f) => !f.startsWith(".") && !/\.(mp3|wav|m4a|aac|txt|md)$/i.test(f)) : [];
    if (other.length) {
      console.error(`${dest} already has other files (${other.slice(0, 4).join(", ")}${other.length > 4 ? ", …" : ""}) — use a new folder name as the first argument`);
      process.exit(1);
    }
    fs.mkdirSync(dest, { recursive: true });
    copyTree(kitFiles, kitDir, "project", dest);
    shareFrom(kit, dest);
    shareQa(dest);
    fs.writeFileSync(path.join(dest, MARKER), JSON.stringify({ kit }, null, 2) + "\n");
    tulisCiri(path.join(dest, "src", "ciri.json"));
    console.log(`project ready: ${dest}`);
  }
  console.log(`kit: ${kit} (read ${path.join(here, "kits", kit, "KIT.md")})`);
  console.log("next (inside the project): npm ci, then npm run check-env");
  process.exit(0);
}
if (!isProject) {
  // hidden files (.claude, .git) and the buyer's own VO / script may already be there
  const other = fs.existsSync(dest) ? fs.readdirSync(dest).filter((f) => !f.startsWith(".") && !/\.(mp3|wav|m4a|aac|txt)$/i.test(f)) : [];
  if (other.length) {
    console.error(`${dest} already has other files (${other.slice(0, 4).join(", ")}${other.length > 4 ? ", …" : ""}) — use a new folder name as the first argument`);
    process.exit(1);
  }
  fs.mkdirSync(dest, { recursive: true });
  copyTree(tree(path.join(here, "starter")), path.join(here, "starter"), "", dest);
  console.log(`project ready: ${dest}`);
} else console.log(`existing Kreatorlab project: ${dest}`);
shareStudio(dest);

if (coreOnly) {
  shareFrom(kit, dest); // a light style's own fonts (ULIK), nothing for the others
  console.log(`style: ${kit} — built on the core in src/core, no kit to add (read ${path.join(here, "references", kit + ".md")})`);
}
else if (kit) {
  for (const part of ["src", "scripts", "public"]) {
    // never overwrite the buyer's own stories or audio in an existing project
    copyTree(kitFiles, kitDir, part, path.join(dest, part), (f) => isProject && /[\\/](stories[\\/](data|registry)|pv-stories[\\/])/.test(f));
  }
  if (SHARED_FROM[kit]) shareFrom(kit, dest); // fonts a classic kit loads (INFRASTRUKTUR)
  tulisCiri(path.join(dest, "src", "kits", kit, "ciri.json")); // a kit with a look of its own (INFRASTRUKTUR)
  // a kit whose films are registered by a component (root.json) is added to src/Root.tsx once
  const reg = kitFiles.get("root.json"), rootFile = path.join(dest, "src", "Root.tsx");
  if (reg && fs.existsSync(rootFile)) {
    const r = JSON.parse(reg.abs ? fs.readFileSync(reg.abs, "utf8") : reg.data.toString("utf8")), root = fs.readFileSync(rootFile, "utf8");
    const lastImport = [...root.matchAll(/^import .*;$/gm)].pop(), close = root.lastIndexOf("</>");
    if (root.includes(r.marker)) {
      // already registered
    } else if (!lastImport || close < 0) console.log(`  add ${r.element} to src/Root.tsx by hand (${r.import})`);
    else {
      const at = lastImport.index + lastImport[0].length;
      const withEl = root.slice(0, close) + `  ${r.element}\n  ` + root.slice(close);
      fs.writeFileSync(rootFile, withEl.slice(0, at) + `\n${r.import}` + withEl.slice(at));
      console.log(`  registered ${r.element} in src/Root.tsx`);
    }
  }
  console.log(`kit added: ${kit} (read ${path.join(here, "kits", kit, "KIT.md")})`);
}
tulisCiri(path.join(dest, "src", "ciri.json"));
console.log("next (inside the project): npm ci, then npm run check-env");
