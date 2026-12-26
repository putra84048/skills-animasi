#!/usr/bin/env node
// Installs the render engine (Remotion + TypeScript, the exact versions of the starter lockfile) into a project
// WITHOUT internet, from the bundled offline engine pack (v1.18). Used instead of `npm ci` when preflight printed
// PREFLIGHT OFFLINE: cloud sandboxes with no network at all (ChatGPT, a Claude chat with network egress off, ...).
//
//   node <skill-dir>/scripts/install-engine.mjs <project-folder>
//
// Exit 0 = ENGINE READY, 10 = ENGINE BLOCKED (relay the buyer message, then stop), 2 = usage.
// Node built-ins only. Packs: engine-<platform>-<arch>.tar.xz in <skill-dir>/assets/offline/ or next to the
// buyer's uploads (KREATORLAB_ENGINE_PACK=<file> forces one).
import {spawnSync} from 'node:child_process';
import crypto from 'node:crypto';
import {chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {findPack, platformKey} from './engine-pack.mjs';

const project = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (!project || !existsSync(path.join(project, 'package.json'))) {
  console.error('Usage: node <skill-dir>/scripts/install-engine.mjs <project-folder>   (a folder made by bootstrap.mjs)');
  process.exit(2);
}

const blocked = (why, buyer) => {
  console.log(`ENGINE BLOCKED: ${why}`);
  console.log('Relay the buyer message below as written, then STOP. Do not run npm ci, retry, or try mirrors/CDNs/proxies.');
  console.log('\n===== BUYER MESSAGE =====');
  console.log(buyer);
  console.log('===== END BUYER MESSAGE =====');
  process.exit(10);
};

const nm = path.join(project, 'node_modules');
const marker = path.join(project, '.kreatorlab-offline');
const ready = existsSync(path.join(nm, '@remotion', 'renderer', 'package.json'));

if (!ready) {
  const pack = findPack();
  if (!pack) {
    blocked(`no offline engine pack for ${platformKey()} and the npm registry is not reachable.`,
      process.platform === 'linux'
        ? 'Video belum bisa dibuat di sini: sandbox ini tidak punya internet dan file mesin offline Motion Graphics tidak ditemukan. Upload file kreatorlab-motion-graphics-v2.2.0-offline.zip (edisi ChatGPT / tanpa internet) sebagai skill atau lampiran, lalu minta videonya lagi. Belum ada pekerjaan yang terbuang.'
        : 'Video belum bisa dibuat di sini: alat render Remotion tidak bisa diunduh (tidak ada internet). Sambungkan internet sekali (matikan VPN/proxy yang memblokir registry.npmjs.org), lalu jalankan /kreatorlab-motion-graphics lagi.');
  }
  const t0 = Date.now();
  console.log(`Installing the offline render engine from ${pack} (${(statSync(pack).size / 1e6).toFixed(0)} MB, one time, ~20-60 s) ...`);
  let r = spawnSync('tar', ['-xJf', pack, '-C', project], {encoding: 'utf8'});
  if (r.status !== 0) {
    // No xz program: unpack with Python's lzma + tarfile instead.
    const py = ['python3', 'python'].find((c) => spawnSync(c, ['-c', 'import lzma, tarfile'], {stdio: 'ignore'}).status === 0);
    if (!py) blocked(`could not unpack the engine pack (tar: ${(r.stderr || '').trim().slice(0, 200)}; no Python).`,
      'Mesin render offline tidak bisa dibuka di sandbox ini (tidak ada program xz/Python). Coba lagi di chat baru atau pakai Claude Code di laptop.');
    r = spawnSync(py, ['-c', 'import sys, tarfile\nwith tarfile.open(sys.argv[1], "r:xz") as t: t.extractall(sys.argv[2])', pack, project], {encoding: 'utf8'});
    if (r.status !== 0) blocked(`unpacking failed: ${(r.stderr || '').trim().slice(-300)}`,
      'Mesin render offline gagal dibuka (file rusak atau disk penuh). Upload ulang file OFFLINE-nya lalu coba lagi.');
  }
  // Same lockfile as the pack? A project that added packages needs them from npm, which is not reachable here.
  try {
    const metaFile = ['.kreatorlab-engine.json', '.voynann-engine.json'].map((f) => path.join(nm, f)).find((f) => existsSync(f)) ?? path.join(nm, '.kreatorlab-engine.json'); // .voynann-*: packs built before v2.0.0
    const meta = JSON.parse(readFileSync(metaFile, 'utf8'));
    const lock = crypto.createHash('sha256').update(readFileSync(path.join(project, 'package-lock.json'))).digest('hex');
    if (meta.lockSha256 && meta.lockSha256 !== lock) {
      console.log('NOTE: package-lock.json differs from the engine pack (extra packages added?). Packages that are not in the pack');
      console.log('cannot be installed without internet: remove those imports and use the bundled kit instead.');
    }
  } catch {}
  console.log(`Unpacked in ${((Date.now() - t0) / 1000).toFixed(1)} s.`);
}
writeFileSync(marker, 'This project uses the offline engine pack (no npm). Browser: the machine\'s Chromium.\n');

// FFmpeg + ffprobe: the scripts call them by name. Without a system copy, point small wrappers in node_modules/.bin
// (npm run puts that folder first on PATH) at Python's imageio-ffmpeg (full build) or Remotion's own FFmpeg.
const which = (c) => { const w = spawnSync('which', [c], {encoding: 'utf8'}); return w.status === 0 ? w.stdout.trim() : null; };
const bin = path.join(nm, '.bin');
const comp = path.join(nm, '@remotion', `compositor-${process.platform}-${process.arch}-gnu`);
const wrap = (name, exe, lib) => {
  mkdirSync(bin, {recursive: true});
  const f = path.join(bin, name);
  writeFileSync(f, `#!/bin/sh\n${lib ? `LD_LIBRARY_PATH="${lib}\${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" ` : ''}exec "${exe}" "$@"\n`);
  chmodSync(f, 0o755);
  return f;
};
const isWrapper = (p) => p && p.startsWith(bin + path.sep);
const tools = {};
for (const name of ['ffmpeg', 'ffprobe']) {
  const sys = which(name);
  if (sys && !isWrapper(sys)) { tools[name] = sys; continue; }
  let exe = null, lib = null;
  if (name === 'ffmpeg') {
    for (const py of ['python3', 'python']) {
      const q = spawnSync(py, ['-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'], {encoding: 'utf8'});
      if (q.status === 0 && existsSync(q.stdout.trim())) { exe = q.stdout.trim(); break; }
    }
  }
  if (!exe && existsSync(path.join(comp, name))) { exe = path.join(comp, name); lib = comp; }
  if (exe) tools[name] = `${wrap(name, exe, lib)} -> ${exe}`;
}

// Chromium: Remotion cannot download its own browser without internet, so it must already be on the machine.
const env = await import(path.join(project, 'scripts', 'remotion-env.mjs'));
const browser = env.findBrowser();
for (const name of ['ffmpeg', 'ffprobe']) console.log(`${name.padEnd(8)} ${tools[name] ?? 'NOT FOUND'}`);
console.log(`chromium ${browser ?? 'NOT FOUND'}`);
if (!tools.ffmpeg || !tools.ffprobe) blocked('FFmpeg/ffprobe not found and not in the engine pack for this machine.',
  'Sandbox ini tidak punya FFmpeg, dan tanpa internet tidak bisa dipasang. Coba lagi di chat baru, atau pakai Claude Code / Codex di laptop.');
if (!browser) blocked('no Chromium on this machine (Remotion cannot download one offline). Set KREATORLAB_BROWSER=<path> if one exists elsewhere.',
  'Sandbox ini tidak punya browser Chromium untuk merender, dan tanpa internet tidak bisa diunduh. Coba lagi di chat baru, atau pakai Claude Code / Codex di laptop.');

console.log(`\nENGINE READY (offline, ${platformKey()}): use it exactly like after npm ci. Do NOT run npm ci / npm install here.`);
console.log('Always run the project tools through npm run (it puts node_modules/.bin first on PATH). Word timing: run');
console.log('npm run align -- <vo> <script> directly (skip --setup): without internet it gives ESTIMATED timing, which is fine.');
