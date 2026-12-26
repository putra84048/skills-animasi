#!/usr/bin/env node
// Makes the giveaway zip: history-shorts.zip with one folder "history-shorts/" inside.
// Leaves out everything personal or licensed: projects/, sounds/ (Epidemic files), node_modules, caches,
// local.json, .env, drafts and every out/ folder. Mac/Linux (uses the zip command).
// Usage: node tools/pack.mjs [<out dir>]   (default: the folder above the skill)
import {mkdtempSync, cpSync, rmSync, existsSync} from 'node:fs';
import {join, resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import os from 'node:os';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(process.argv[2] || join(ROOT, '..'));
const skip = /(^|\/)(node_modules|\.cache|projects|sounds|out|\.env|local\.json|README_DRAFT\.md|\.DS_Store)(\/|$)/;
const tmp = mkdtempSync(join(os.tmpdir(), 'hs-pack-'));
const dst = join(tmp, 'history-shorts');
cpSync(ROOT, dst, {recursive: true, filter: (src) => !skip.test(src.slice(ROOT.length)) && !src.endsWith('.faces.json.bak')});
const zip = join(outDir, 'history-shorts.zip');
rmSync(zip, {force: true});
const r = spawnSync('zip', ['-qr', zip, 'history-shorts'], {cwd: tmp, stdio: 'inherit'});
rmSync(tmp, {recursive: true, force: true});
if (r.status) process.exit(1);
console.log('wrote ' + zip);
