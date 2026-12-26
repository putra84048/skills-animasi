// First-time setup check: makes Remotion's ffmpeg executable, downloads the headless browser (Remotion's
// ensureBrowser) and VERIFIES it.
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
// a browser that is only half unpacked does not start: test it with --version
const works = (b) => { if (!b || !existsSync(b)) return false; try { if (!win) chmodSync(b, 0o755); } catch {} return spawnSync(b, ['--version'], {timeout: 30000, encoding: 'utf8'}).status === 0; };
let bin = find(base, 'chrome-headless-shell');
if (bin && !works(bin)) { console.log('Found a browser that does not start (half unpacked?); unpacking again.'); bin = null; }
if (!bin) {
  // ensureBrowser() ships in @remotion/renderer (already a dependency); no @remotion/cli or npx needed
  console.log('Downloading the headless browser (about 90 MB, once)...');
  const {ensureBrowser} = await import('@remotion/renderer');
  // On Node 26 (seen 23 Nov 2026) ensureBrowser downloads the zip, then its unpack hangs and Node exits mid-await.
  // So: keep Node alive, and if the downloaded zip has stopped growing for 10 s with no answer, unpack it ourselves.
  const keep = setInterval(() => {}, 1000);
  const zipNow = () => { if (!existsSync(base)) return null; const z = readdirSync(base).find((e) => e.endsWith('.zip')); return z ? join(base, z) : null; };
  let watch;
  const stalled = new Promise((res) => { let last = -1, same = 0; watch = setInterval(() => { const z = zipNow(); if (!z) return; const sz = statSync(z).size; if (sz === last) { if (++same >= 20) res({stalled: true}); } else { same = 0; last = sz; } }, 500); });
  const r = await Promise.race([ensureBrowser().then((st) => ({st}), (e) => ({err: e})), stalled]);
  clearInterval(watch); clearInterval(keep);
  if (r.err) console.log('ensureBrowser: ' + String(r.err.message || r.err).slice(0, 300));
  if (r.st?.path && existsSync(r.st.path)) bin = r.st.path;
  else if (r.stalled) { console.log('The download finished but did not unpack; unpacking it here...'); bin = null; }
  else bin = find(base, 'chrome-headless-shell');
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
if (!bin || !works(bin)) { console.error('Still no working browser. Set "browserExecutable" in local.json to your Google Chrome.'); process.exit(1); }
if (!win) try { chmodSync(bin, 0o755); } catch {}
const lf = join(ROOT, 'local.json');
const local = existsSync(lf) ? JSON.parse(readFileSync(lf, 'utf8')) : {};
if (!local.browserExecutable || !existsSync(local.browserExecutable)) { local.browserExecutable = bin; writeFileSync(lf, JSON.stringify(local, null, 2)); }
console.log(`Browser OK: ${local.browserExecutable}\nSetup OK.`);
process.exit(0);   // ensureBrowser may leave a hung unpack behind
