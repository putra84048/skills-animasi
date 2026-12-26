#!/usr/bin/env node
// First command of every new production: can this machine download the render tools from npm?
// Takes about a second. In a Claude chat a blocked package registry means the account's network egress is off,
// which nothing inside the chat can work around, so we stop here with clear instructions instead of failing
// later in `npm ci` (which can hang for minutes against a refusing proxy).
//
// Exit 0 = OK, 10 = registry blocked/unreachable (relay the buyer message, then stop), 2 = npm missing,
// 11 = blocked on a local computer: re-run once with the agent's network permission (KREATORLAB_ESCALATED=1), then decide.
// v2.3.1: a certificate error (SELF_SIGNED_CERT_IN_CHAIN, ...) is not a missing network. The sandbox routes HTTPS
// through its own proxy (the Gemini app, Codex cloud, an office network), so the check is repeated with the
// sandbox's own certificate file; when that works it prints PREFLIGHT OK plus an ENV PREFIX line for later commands.
// Node built-ins only; needs no project folder. Override the mode with KREATORLAB_MODE=chat|local.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {findPack, platformKey} from './engine-pack.mjs';
import {CERT_ERROR, caCandidates, caEnv, caPrefix, rememberCa} from './sandbox-ca.mjs';

const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mode = (process.env.KREATORLAB_MODE || '').toLowerCase();
const chat = mode === 'chat' || (mode !== 'local' && existsSync('/mnt/user-data/outputs'));
// ChatGPT desktop Work chats (Codex underneath): no escalation exists there; network is the buyer's setting.
const chatgptWork = /work/i.test(process.env.CODEX_INTERNAL_ORIGINATOR_OVERRIDE || '');

let version = 'latest';
try {
  version = JSON.parse(readFileSync(path.join(skillRoot, 'assets', 'starter', 'package.json'), 'utf8')).dependencies.remotion;
} catch {}

/** Can npm reach the registry? A throwaway cache so a copy cached earlier cannot hide a blocked network. Passed by
 * environment, not argv: on Windows npm runs through a shell, where a temp path with spaces would split. */
function probe(extraEnv = {}) {
  const cache = mkdtempSync(path.join(os.tmpdir(), 'kreatorlab-preflight-'));
  const t0 = Date.now();
  const r = spawnSync('npm', ['view', `remotion@${version}`, 'version', '--prefer-online', '--fetch-retries=0',
    '--fetch-timeout=15000', '--no-update-notifier'], {
    encoding: 'utf8', timeout: 30000, windowsHide: true, shell: process.platform === 'win32',
    env: {...process.env, ...extraEnv, npm_config_cache: cache},
  });
  rmSync(cache, {recursive: true, force: true});
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  return {r, secs, out: `${r.stdout || ''}\n${r.stderr || ''}`, ok: r.status === 0 && (r.stdout || '').trim().length > 0};
}

/** probe(), and on a certificate error once more with each certificate file this machine has. `ca` = the file that
 * made it work; `certBlocked` = the registry answered but no certificate file here makes npm trust it. */
function reach() {
  const first = probe();
  if (first.ok || !CERT_ERROR.test(first.out)) return first;
  const tried = caCandidates();
  for (const file of tried) {
    const again = probe(caEnv(file));
    if (again.ok) return {...again, ca: file};
  }
  return {...first, certBlocked: true, tried};
}

// v1.18 offline engine pack: a cloud sandbox with no internet at all (ChatGPT, a Claude chat with egress off, other
// hosted agents) cannot download Remotion and has no approval that turns the network on. When a pack for this
// machine ships with the skill, use it instead: no npm, no setup-tools, no network permission needed.
const pack = findPack();
let net = pack ? reach() : null;
if (pack && !net.ok) {
  console.log(`PREFLIGHT OFFLINE: npm is not reachable here, but the skill carries the offline render engine for ${platformKey()}.`);
  console.log(`  pack: ${pack}`);
  console.log(`AGENT: do NOT ask for network permission and do NOT run npm ci / npm install / setup-tools. Bootstrap the project as usual,
then install the engine with:   node ${path.join(skillRoot, 'scripts', 'install-engine.mjs')} <project-folder>
and continue the normal pipeline (check-env, prepare-vo, align WITHOUT --setup -> estimated word timing, typecheck,
storyboard, stills, render). Run project tools with npm run. Repeat npm run render until it prints READY.
Tell the buyer once, in one plain sentence, that this sandbox has no internet so captions use estimated timing.`);
  process.exit(0);
}

// Step 0 inside preflight (v1.17): on a local computer make sure Node, FFmpeg and Python are installed, with the
// skill's setup-tools (no admin, into ~/.kreatorlab). Agents always re-run preflight with network permission when it
// exits 11, so a missing tool is installed in that same approved run instead of depending on a separate step.
if (!chat && process.env.KREATORLAB_SKIP_TOOLS !== '1') {
  const TOOLS = ['node=20', 'ffmpeg', 'python'];
  const win = process.platform === 'win32';
  const tools = (extra) => (win
    ? spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(skillRoot, 'scripts', 'setup-tools.ps1'), ...extra, ...TOOLS],
      {encoding: 'utf8', windowsHide: true, timeout: 30 * 60e3})
    : spawnSync('bash', [path.join(skillRoot, 'scripts', 'setup-tools.sh'), ...extra, ...TOOLS], {encoding: 'utf8', timeout: 30 * 60e3}));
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
    if (process.env.KREATORLAB_ESCALATED === '1' || chatgptWork) {
      console.log(`[preflight] installing the missing tools (${missing}) into ~/.kreatorlab, one time, no admin ...`);
      const r = tools([]);
      process.stdout.write(r.stdout || '');
      if (r.status !== 0) {
        console.log('PREFLIGHT FAILED: the missing tools could not be installed (reason above). Tell the buyer that reason in one plain sentence and stop.');
        process.exit(3);
      }
      useEnv();
      if (prefixLines(r.stdout).length) console.log('AGENT: start EVERY later shell command of this session with the PATH PREFIX line above.');
    } else {
      console.log(`PREFLIGHT: this computer is missing ${missing}.`);
      console.log(`AGENT ACTION: re-run this exact command ONCE with network + full file permission through your tool's approval flow
(Codex: request escalated permissions; Antigravity: BypassSandbox; Claude Code: let the user approve), with KREATORLAB_ESCALATED=1
in its environment. That run installs ${missing} into ~/.kreatorlab (no admin, no password, ~1-3 min) and then checks npm.
Tell the buyer in one short sentence that the video tools are installed once. Never ask the buyer to install anything.`);
      process.exit(11);
    }
  } else if (check.status === 0) {
    useEnv();
    for (const l of prefixLines(check.stdout)) console.log(`${l}   <- AGENT: start every later shell command with this`);
  }
}

if (!net?.ok) net = reach();
const {r, secs, out} = net;

if (r.error?.code === 'ENOENT' || (process.platform === 'win32' && /not recognized/i.test(out))) {
  console.log('PREFLIGHT FAILED: npm not found. AGENT: run Step 0 now (bash <skill-dir>/scripts/setup-tools.sh node=20 ffmpeg python; Windows: setup-tools.ps1), which installs Node.js without admin, then run this preflight again with its PATH PREFIX. Never ask the buyer to install Node.');
  process.exit(2);
}
if (net.ok && net.ca) {
  rememberCa(net.ca);
  console.log(`PREFLIGHT OK: npm registry reachable through this sandbox's own certificate (remotion@${version}, ${secs}s). Continue with the production.`);
  console.log(`ENV PREFIX: ${caPrefix(net.ca)}`);
  console.log(`AGENT: this sandbox sends HTTPS through its own proxy; ${net.ca} is the certificate file that makes Node, npm and
Python trust it. Start EVERY later shell command of this session with the ENV PREFIX line above (npm ci, npm run ...,
node scripts/...). bootstrap.mjs also writes it into the project, so npm ci and the project scripts pick it up by
themselves. Never switch certificate checking off (no strict-ssl=false, no NODE_TLS_REJECT_UNAUTHORIZED=0).
Nothing to tell the buyer: this is normal for this app.`);
  process.exit(0);
}
if (net.ok) {
  console.log(`PREFLIGHT OK: npm registry reachable (remotion@${version}, ${secs}s). Continue with the production.`);
  process.exit(0);
}

const host = (out.match(/https?:\/\/[^\s/'"]+/) || ['https://registry.npmjs.org'])[0];
const code = r.error?.code === 'ETIMEDOUT' || r.signal ? 'TIMEOUT'
  : (out.match(/\b(E403|E401|EAI_AGAIN|ENOTFOUND|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ESOCKETTIMEDOUT|ENETUNREACH|EPROXY|SELF_SIGNED_CERT_IN_CHAIN|DEPTH_ZERO_SELF_SIGNED_CERT|UNABLE_TO_GET_ISSUER_CERT_LOCALLY|UNABLE_TO_VERIFY_LEAF_SIGNATURE|CERT_UNTRUSTED)\b/)
    || out.match(/\b(403)\b/) || ['UNKNOWN'])[0];
const lines = out.split('\n').map((l) => l.trim()).filter((l) => /error|403|ENOTFOUND|EAI_AGAIN|ECONN|ETIMEDOUT|tunnel/i.test(l));
const detail = lines.find((l) => /https?:\/\//.test(l)) || lines[0] || '(no npm output)';

console.log(`PREFLIGHT BLOCKED: the npm registry (${host}) cannot be reached [${code}] after ${secs}s.`);
console.log(`npm said: ${detail.slice(0, 300)}`);
// On a computer the usual cause is not the buyer's internet but the coding agent's command sandbox: Codex (ChatGPT
// app), Gemini / Antigravity, Cursor and Claude Code can run commands without network until the command is approved.
// Stopping here would end the video for nothing, so the agent re-runs once with network permission first.
const sandboxed = !!(process.env.CODEX_SANDBOX_NETWORK_DISABLED || process.env.CODEX_SANDBOX);
// v2.3.1: the registry answered, but through a proxy whose certificate no file on this machine vouches for.
// The network is there, so asking for network permission or for the buyer's egress setting would be wrong advice.
if (net.certBlocked && !chatgptWork) {
  console.log(`AGENT: this is a CERTIFICATE problem, not a missing network: HTTPS here passes through a proxy and npm does not trust
its certificate. Tried ${net.tried.length ? net.tried.join(', ') : 'no certificate file (none found on this machine)'}.
If you know where this sandbox keeps its proxy / root CA certificate (a .pem or .crt file; look at the environment
variables and at what curl or pip use here), re-run this exact command ONCE with KREATORLAB_CA=<that file>:
  KREATORLAB_CA=/path/to/ca.pem node <skill-dir>/scripts/preflight.mjs
Never switch certificate checking off (no strict-ssl=false, no NODE_TLS_REJECT_UNAUTHORIZED=0, no --insecure).
If no such file exists or the re-run prints this again, relay the buyer message below as written, then STOP.`);
  console.log('\n===== BUYER MESSAGE =====');
  console.log(`Videonya belum bisa dibuat di sini. Internetnya ada, tapi sambungan dari tempat kerja AI ini ke npm lewat perantara yang sertifikat keamanannya tidak dikenali (${host}, kode ${code}), jadi alat render Remotion tidak bisa diunduh dengan aman. Ini sifat aplikasinya, bukan kerusakan skill, dan belum ada pekerjaan yang terbuang.

Pilih salah satu:
1. Pakai edisi tanpa internet: upload kreatorlab-motion-graphics-v2.2.0-offline.zip (berisi mesin render-nya) sebagai skill atau lampiran di sini, lalu minta videonya lagi.
2. Pakai Claude (aplikasi Claude di HP atau claude.ai): upload skill-nya di Settings → Capabilities dan nyalakan network egress.
3. Jalankan di laptop lewat Claude Code, Codex, atau Antigravity.`);
  console.log('===== END BUYER MESSAGE =====');
  process.exit(10);
}
// v1.18: the ChatGPT desktop app's Work chats (Codex underneath) switch network off by default AND refuse every
// request for network permission, so re-running escalated cannot help: only the buyer's setting can.
if (chatgptWork) {
  console.log('AGENT: this is a ChatGPT Work chat. It blocks network, localhost sockets and Chrome, and refuses every permission');
  console.log('request, so Remotion cannot run here at all. Do NOT retry escalated or try workarounds. Relay the buyer message, then STOP.');
  console.log('\n===== BUYER MESSAGE =====');
  console.log(`Videonya belum bisa dibuat di chat Work aplikasi ChatGPT. Mode Work menjalankan perintah di "sandbox" yang memblokir internet, server lokal, dan browser, dan tidak bisa diberi izin. Mesin render Motion Graphics (Remotion + Chrome) butuh ketiganya, jadi di Work tidak akan jalan. Ini batasan mode Work, bukan kerusakan skill, dan belum ada pekerjaan yang terbuang.

Pakai salah satu ini (skill yang sama, hasilnya sama):
1. Codex: buka Codex (aplikasi Codex atau "codex" di terminal), pasang skill-nya, lalu minta videonya. Saat Codex minta izin internet sekali di awal, setujui (mode "Approve for me" menyetujuinya otomatis).
2. Antigravity: taruh folder skill di .agents/skills proyekmu, lalu minta videonya.
3. Claude: upload skill di claude.ai (Settings → Capabilities, nyalakan network egress), atau pakai Claude Code.`);
  console.log('===== END BUYER MESSAGE =====');
  process.exit(10);
}
if (!chat && process.env.KREATORLAB_ESCALATED !== '1') {
  console.log(`
AGENT ACTION (do this before anything else): this is a local computer${sandboxed ? ' and this command ran inside a sandbox without network' : ''}.
Coding agents (Codex in the ChatGPT app, Gemini / Antigravity, Cursor, Claude Code) often run commands in a sandbox
that has no internet until the command is approved. Re-run this exact command ONCE with network permission through
your tool's normal approval flow (Codex: request escalated permissions for the command; Antigravity: BypassSandbox;
Claude Code: let the user approve it), with KREATORLAB_ESCALATED=1 in its environment:
  KREATORLAB_ESCALATED=1 node <skill-dir>/scripts/preflight.mjs
Tell the buyer in one short sentence that the tool needs internet once to download the video engine.
Run every later install/download step (npm ci, npm run align -- --setup, the first render) the same way.
Only if it is still blocked WITH network permission, relay the buyer message (it prints then) and stop.`);
  process.exit(11);
}
console.log('Claude: relay the buyer message below as written (translate only if the buyer writes in another');
console.log('language), then STOP. Do not run npm ci, do not retry, do not try other registries, mirrors, CDNs or proxies,');
console.log('and do not start the storyboard or scenes: none of it can be rendered in this session.');
console.log('\n===== BUYER MESSAGE =====');
if (chat) {
  console.log(`Videonya belum bisa dibuat di chat ini. Akses internet sandbox chat-mu sedang tertutup (${host} ditolak, kode ${code}), jadi alat render Remotion tidak bisa diunduh dari npm. Ini pengaturan akun Claude, bukan kerusakan skill, dan tidak bisa diakali dari dalam chat. Belum ada pekerjaan yang terbuang.

Cara memperbaikinya (sekali saja, sekitar 1 menit):
1. Buka Settings → Capabilities. Di tampilan Settings terbaru, bagian ini bernama "Create and edit files".
2. Pastikan "Code execution and file creation" (atau "Create and edit files") aktif, lalu nyalakan "Allow network egress". Kalau tampilan Claude-mu berbahasa Indonesia, cari sakelar akses jaringan (network egress) di bagian yang sama.
3. Buka chat BARU, lampirkan lagi VO + naskah, lalu ketik /kreatorlab-motion-graphics.

Akun Team/Enterprise: sakelar ini diatur owner organisasi di Organization settings → Capabilities. Minta owner mengizinkan network egress, minimal "package managers only" (npm, PyPI, dan GitHub sudah termasuk di situ).

Tanpa mengubah pengaturan: pakai edisi tanpa internet kreatorlab-motion-graphics-v2.2.0-offline.zip (upload sebagai skill, lalu chat baru), atau Claude Code di laptop/PC (tab Code di aplikasi desktop Claude). Caranya ada di PANDUAN.md.`);
} else if (process.platform === 'linux' && !process.env.DISPLAY) {
  console.log(`Videonya belum bisa dibuat di sini: sandbox ini tidak punya akses internet (${host} ditolak, kode ${code}), jadi alat render Remotion tidak bisa diunduh. Ini sifat lingkungan kerjanya (misalnya ChatGPT di cloud), bukan kerusakan skill, dan belum ada pekerjaan yang terbuang.

Solusinya, pilih salah satu:
1. Kalau aplikasi ini punya pengaturan akses internet untuk AI-nya (misalnya Codex cloud: akses internet agen di pengaturan environment), nyalakan, lalu minta videonya lagi di sesi baru.
2. Upload file kreatorlab-motion-graphics-v2.2.0-offline.zip (edisi tanpa internet, berisi mesin render-nya) sebagai skill atau lampiran di sini, lalu minta videonya lagi.
3. Jalankan di laptop lewat Codex / Claude Code / Antigravity, yang bisa memakai internet.`);
} else {
  console.log(`Alat render Remotion belum bisa diunduh dari npm (${host}, kode ${code}). Cek koneksi internet. Kalau memakai VPN, proxy kantor/kampus, atau firewall/antivirus, izinkan akses ke ${host.replace(/^https?:\/\//, '')} (atau matikan sebentar VPN-nya), lalu jalankan /kreatorlab-motion-graphics lagi. Kalau npm-mu sengaja diarahkan ke registry lain, cek dengan: npm config get registry`);
}
console.log('===== END BUYER MESSAGE =====');
process.exit(10);
