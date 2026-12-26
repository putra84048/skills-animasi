#!/usr/bin/env node
// Safely copy the portable starter into a new/empty project directory.
import {chmodSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {knownCa} from './sandbox-ca.mjs';

const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const template = path.join(skillRoot, 'assets', 'starter');
const destination = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (!destination) {
  console.error('Usage: node <skill-path>/scripts/bootstrap.mjs <new-or-empty-project-path>');
  process.exit(2);
}
if (destination === path.parse(destination).root || destination === path.resolve(skillRoot)) {
  console.error('Refusing to use an unsafe destination. Choose a dedicated project directory.');
  process.exit(2);
}
if (!existsSync(template)) {
  console.error(`Starter assets missing: ${template}`);
  process.exit(2);
}
if (existsSync(destination) && readdirSync(destination).length > 0) {
  console.error(`Refusing to overwrite a non-empty folder: ${destination}`);
  process.exit(2);
}
mkdirSync(destination, {recursive: true});
for (const entry of readdirSync(template)) {
  cpSync(path.join(template,entry), path.join(destination,entry), {recursive: true, errorOnExist: true, force: false});
}
// v1.19: the look kits ship packed in one file (claude.ai's 200-file upload limit); unpack them into src/styles/<look>/.
const pack = path.join(destination, 'src', 'styles', 'looks.pack.json');
if (existsSync(pack)) {
  const {files} = JSON.parse(readFileSync(pack, 'utf8'));
  for (const [rel, text] of Object.entries(files)) {
    const out = path.join(destination, 'src', 'styles', ...rel.split('/'));
    mkdirSync(path.dirname(out), {recursive: true});
    writeFileSync(out, text);
  }
  rmSync(pack);
  console.log(`Unpacked ${Object.keys(files).length} look-kit files into src/styles/.`);
}
// Installed skills can be read-only (e.g. a Claude chat's skill mount); the project copy must be editable.
// v1.18: also force read (+ search on folders): some sandboxes unpack or copy files with no read bit, and then the
// render server answers 500 for fonts and images.
const makeWritable = (p) => {
  const st = statSync(p);
  chmodSync(p, (st.mode & 0o7777) | (st.isDirectory() ? 0o755 : 0o644));
  if (st.isDirectory()) for (const e of readdirSync(p)) makeWritable(path.join(p, e));
};
makeWritable(destination);
// v2.3.1: preflight found that this sandbox sends HTTPS through its own proxy (the Gemini app, Codex cloud, ...).
// Give the project that certificate file: .npmrc makes `npm ci` trust it, .kreatorlab-ca makes the project scripts
// (render, stills, align) start with it. Certificate checking stays on.
const ca = knownCa();
if (ca) {
  writeFileSync(path.join(destination, '.kreatorlab-ca'), ca + '\n');
  writeFileSync(path.join(destination, '.npmrc'), `cafile=${ca}\n`, {flag: 'a'});
  console.log(`Sandbox certificate: ${ca} (npm ci and the project scripts use it by themselves).`);
}
console.log(`Created Kreatorlab Motion Graphics starter: ${destination}`);
console.log('Next: node scripts/check-env.mjs && npm ci && npm run typecheck   (in a Claude chat: keep each command under ~3 min)');
console.log('No internet (preflight said PREFLIGHT OFFLINE)? Instead of npm ci: node ' + path.join(skillRoot, 'scripts', 'install-engine.mjs') + ' ' + destination);
