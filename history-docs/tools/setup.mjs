// First-time setup check: makes Remotion's ffmpeg executable, downloads the headless browser and VERIFIES it.
// Remotion 4.0.290 on very new Node versions (seen on Node 26) can report "Got Headless Shell" but leave no
// binary. Then this unzips the downloaded archive itself and writes the path into local.json.
// Usage: node tools/setup.mjs
import {existsSync, readdirSync, statSync, chmodSync, readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import './ff.mjs';   // chmods ffmpeg/ffprobe

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const win = process.platform === 'win32';
const major = Number(process.versions.node.split('.')[0]);
console.log(`Node ${process.versions.node}${major > 26 ? '  (newer than the LTS; if anything fails, install the LTS from nodejs.org)' : ''}`);
// the machine, so render-time promises are based on it (a render uses every core; 8 GB of memory is the floor)
{
  const os = await import('node:os'), {statfsSync} = await import('node:fs');
  let free = null; try { const f = statfsSync(ROOT); free = (f.bavail * f.bsize) / 1e9; } catch {}
  const cpus = os.cpus(), ram = os.totalmem() / 1e9;
  console.log(`Machine: ${os.type()} ${os.release()} ${os.arch()}, ${cpus.length} cores (${(cpus[0] && cpus[0].model) || 'cpu'}), ${ram.toFixed(0)} GB memory${free != null ? `, ${free.toFixed(0)} GB free disk` : ''}`);
  if (ram < 8) console.log('  Under 8 GB of memory: render with "concurrency": 2 in local.json.');
  if (free != null && free < 5) console.log('  Under 5 GB free disk: a 10-minute film needs about 2 GB while it renders.');
}

const find = (dir, name, depth = 6) => {
  if (!existsSync(dir) || depth < 0) return null;
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    let st; try { st = statSync(p); } catch { continue; }
    if (st.isFile() && (e === name || e === name + '.exe')) return p;
    if (st.isDirectory()) { const r = find(p, name, depth - 1); if (r) return r; }
  }
  return null;
};
const base = join(ROOT, 'node_modules', '.remotion', 'chrome-headless-shell');
let bin = find(base, 'chrome-headless-shell');
if (!bin) {
  console.log('Downloading the headless browser (npx remotion browser ensure)...');
  spawnSync(win ? 'npx.cmd' : 'npx', ['remotion', 'browser', 'ensure'], {cwd: ROOT, stdio: 'inherit', shell: win});
  bin = find(base, 'chrome-headless-shell');
}
if (!bin) {
  const zip = (() => { if (!existsSync(base)) return null; for (const e of readdirSync(base)) if (e.endsWith('.zip')) return join(base, e); return null; })();
  if (!zip) { console.error('No browser and no downloaded archive found. Re-run, or set "browserExecutable" in local.json to Google Chrome.'); process.exit(1); }
  const outDir = join(base, zip.replace(/^.*chrome-headless-shell-/, '').replace(/\.zip$/, ''));
  mkdirSync(outDir, {recursive: true});
  console.log(`The browser download was not unpacked; unpacking ${zip} ...`);
  const r = win
    ? spawnSync('powershell', ['-NoProfile', '-Command', `Expand-Archive -Force -Path '${zip}' -DestinationPath '${outDir}'`], {stdio: 'inherit'})
    : spawnSync('unzip', ['-q', '-o', zip, '-d', outDir], {stdio: 'inherit'});
  if (r.status !== 0) { console.error('Unpacking failed.'); process.exit(1); }
  bin = find(base, 'chrome-headless-shell');
}
if (!bin) { console.error('Still no browser binary. Set "browserExecutable" in local.json to your Google Chrome.'); process.exit(1); }
if (!win) try { chmodSync(bin, 0o755); } catch {}
const lf = join(ROOT, 'local.json');
const local = existsSync(lf) ? JSON.parse(readFileSync(lf, 'utf8')) : {};
if (!local.browserExecutable || !existsSync(local.browserExecutable)) { local.browserExecutable = bin; writeFileSync(lf, JSON.stringify(local, null, 2)); }
console.log(`Browser OK: ${local.browserExecutable}\nSetup OK.`);
