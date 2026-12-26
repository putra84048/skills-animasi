#!/usr/bin/env node
// One-time, automatic preparation of whisper.cpp (exact word timing from a voice-over) for every kit.
// The agent runs this itself; the buyer never types it.
//
//   node <skill-dir>/scripts/setup-whisper.mjs            install whisper-cli if missing + download the model
//   node <skill-dir>/scripts/setup-whisper.mjs --check    report only, change nothing
//
// Result line (last line printed):
//   WHISPER READY <cli> <model>                         exit 0  - every kit's transcribe/make step finds it
//   WHISPER NEEDS NETWORK PERMISSION                    exit 4  - re-run once with the agent's network approval
//   WHISPER NOT AVAILABLE: <reason>                     exit 3  - use the narration text (--script) instead
//
// Installs to the places all kits already search: whisper-cli via setup-tools (~/.kreatorlab/env; an existing Homebrew
// whisper-cpp is used as is) and the model in ~/.cache/whisper.cpp (or ./models of the current project when the home cache is not writable).
// Node built-ins only. Never asks questions, never needs sudo.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MODEL = "ggml-large-v3-turbo-q5_0.bin";
const MODEL_URL = `https://huggingface.co/ggerganov/whisper.cpp/resolve/main/${MODEL}`;
const MIN_MODEL_BYTES = 500e6; // the q5_0 turbo model is ~574 MB; anything smaller is a broken download
const checkOnly = process.argv.includes("--check");
const escalated = process.env.KREATORLAB_ESCALATED === "1";

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: "utf8", windowsHide: true, ...opts });
const exists = (f) => !!f && fs.existsSync(f);
const say = (...a) => console.log("[whisper]", ...a);

const needsNetwork = (why) => {
  if (escalated) return notAvailable(`${why} (still failing with network permission)`);
  console.log(`\nWHISPER NEEDS NETWORK PERMISSION: ${why}`);
  console.log("AGENT ACTION: coding agents (Codex in the ChatGPT app, Gemini / Antigravity, Cursor, Claude Code) often run");
  console.log("commands in a sandbox without internet. Re-run this exact command ONCE with network permission through your");
  console.log("tool's approval flow (Codex: escalated permissions; Antigravity: BypassSandbox; Claude Code: let the user approve),");
  console.log("with KREATORLAB_ESCALATED=1 in its environment. Tell the buyer in one sentence that it downloads the speech model once.");
  process.exit(4);
};
const notAvailable = (why) => {
  console.log(`\nWHISPER NOT AVAILABLE: ${why}`);
  console.log("Continue with the narration text: ask the buyer once for the exact VO script and pass --script to the kit.");
  process.exit(3);
};
const networkish = (text) => /ENOTFOUND|EAI_AGAIN|Could not resolve|resolve host|Failed to connect|Connection refused|timed out|Network is unreachable|Operation not permitted|sandbox|curl: \((6|7|28|35|56)\)/i.test(text);

// ------------------------------------------------------------------ whisper-cli
const findCli = () => {
  const onPath = process.platform === "win32" ? run("where", ["whisper-cli"]).stdout?.split(/\r?\n/)[0]?.trim()
    : run("sh", ["-c", "command -v whisper-cli"]).stdout?.trim();
  // ~/.kreatorlab/env = where setup-tools.sh / setup-tools.ps1 put it (./.kreatorlab when the home folder is read-only)
  const vy = [os.homedir(), process.cwd()].flatMap((b) => process.platform === "win32"
    ? [path.join(b, ".kreatorlab", "env", "Library", "bin", "whisper-cli.exe"), path.join(b, ".kreatorlab", "env", "bin", "whisper-cli.exe")]
    : [path.join(b, ".kreatorlab", "env", "bin", "whisper-cli")]);
  // KREATORLAB_FORCE=whisper (tests): ignore a whisper-cli that is already on this computer
  if ((process.env.KREATORLAB_FORCE ?? "").split(",").includes("whisper")) return vy.find(exists) ?? null;
  return [process.env.WHISPER_CLI, onPath, ...vy, "/opt/homebrew/bin/whisper-cli", "/usr/local/bin/whisper-cli",
    path.join(os.homedir(), "whisper.cpp/build/bin/whisper-cli")].find(exists) ?? null;
};

let cli = findCli();
if (!cli && !checkOnly) {
  // Same installer on every system (macOS, Windows, Linux): micromamba + conda-forge whisper.cpp into ~/.kreatorlab,
  // no Homebrew, no admin rights, no password. setup-tools prints its own lines; exit 11 = sandbox without network.
  const here = path.dirname(fileURLToPath(import.meta.url));
  say("installing whisper.cpp (one time, ~1 min, no admin needed) ...");
  const r = process.platform === "win32"
    ? run("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(here, "setup-tools.ps1"), "whisper"], { timeout: 20 * 60e3 })
    : run("bash", [path.join(here, "setup-tools.sh"), "whisper"], { timeout: 20 * 60e3 });
  const out = `${r.stdout ?? ""}\n${r.stderr ?? ""}`.trim();
  if (out) console.log(out.split(/\r?\n/).filter((l) => !/^PATH PREFIX/.test(l)).join("\n"));
  if (r.status === 11) needsNetwork("the whisper.cpp download was blocked");
  cli = findCli();
  if (!cli) notAvailable(`setup-tools could not install whisper.cpp: ${out.split(/\r?\n/).pop()}`);
}

// ------------------------------------------------------------------ model
const home = path.join(os.homedir(), ".cache", "whisper.cpp");
const modelDirs = [home, path.resolve("models"), "/opt/homebrew/share/whisper-cpp"];
const findModel = () => {
  if (exists(process.env.WHISPER_MODEL)) return process.env.WHISPER_MODEL;
  for (const d of modelDirs) {
    if (!exists(d)) continue;
    const m = fs.readdirSync(d).filter((f) => f.endsWith(".bin")).map((f) => path.join(d, f))
      .filter((f) => fs.statSync(f).size >= 30e6).sort((a, b) => (b.includes("large") ? 1 : 0) - (a.includes("large") ? 1 : 0))[0];
    if (m) return m;
  }
  return null;
};

let model = findModel();
if (checkOnly) {
  if (cli && model) console.log(`WHISPER READY ${cli} ${model}`);
  else console.log(`WHISPER MISSING: ${cli ? "" : "whisper-cli "}${model ? "" : "model"}`.trim() + " -> run node <skill-dir>/scripts/setup-whisper.mjs");
  process.exit(cli && model ? 0 : 1);
}

if (!model) {
  const writable = (d) => { try { fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, ".w"), ""); fs.rmSync(path.join(d, ".w")); return true; } catch { return false; } };
  // Agent sandboxes often allow writes only inside the workspace: then the project's ./models (also searched by the kits).
  const dir = writable(home) ? home : path.resolve("models");
  if (!writable(dir)) notAvailable(`cannot write the model to ${home} or ${dir}`);
  const part = path.join(dir, `${MODEL}.part`), dst = path.join(dir, MODEL);
  say(`downloading ${MODEL} (~550 MB, one time, resumable) to ${dir} ...`);
  const r = run("curl", ["-fL", "--retry", "3", "--connect-timeout", "20", "-C", "-", "-o", part, MODEL_URL], { stdio: ["ignore", "inherit", "pipe"] });
  if (r.error?.code === "ENOENT") notAvailable("curl is not installed");
  const err = r.stderr ?? "";
  if (r.status !== 0 && r.status !== 33) {
    if (networkish(err) || [6, 7, 28, 35, 56].includes(r.status)) needsNetwork(`model download failed (curl exit ${r.status}) — run again to resume`);
    notAvailable(`model download failed (curl exit ${r.status}): ${err.trim().slice(-200)}`);
  }
  if (!exists(part) || fs.statSync(part).size < MIN_MODEL_BYTES) notAvailable("model download is incomplete — run the same command again to resume");
  fs.renameSync(part, dst);
  model = dst;
  if (dir !== home) say(`model kept in the project (${dir}); set WHISPER_MODEL=${dst} for kits that only look in ~/.cache`);
}

// ------------------------------------------------------------------ smoke test: whisper-cli loads and runs on 1 s of silence
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vy-whisper-"));
const wav = path.join(tmp, "s.wav");
run("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono", "-t", "1", wav]);
const t = exists(wav) ? run(cli, ["-m", model, "-f", wav, "-l", "id", "-np"], { timeout: 180e3 }) : { status: 0 };
fs.rmSync(tmp, { recursive: true, force: true });
if (t.status !== 0) notAvailable(`whisper-cli could not run the model: ${(t.stderr ?? "").trim().slice(-200)}`);
console.log(`WHISPER READY ${cli} ${model}`);
