// Find the ffmpeg/ffprobe that ships inside Remotion (so viewers need nothing else).
import {existsSync, chmodSync, statSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {spawnSync} from 'node:child_process';

const require = createRequire(import.meta.url);
const exe = process.platform === 'win32' ? '.exe' : '';
let dir = null;
for (const pkg of ['darwin-arm64', 'darwin-x64', 'linux-x64-gnu', 'linux-arm64-gnu', 'linux-x64-musl', 'linux-arm64-musl', 'win32-x64-msvc']) {
  try { const d = dirname(require.resolve(`@remotion/compositor-${pkg}/package.json`)); if (existsSync(join(d, 'ffmpeg' + exe))) { dir = d; break; } } catch {}
}
// npm installs Remotion's bundled binaries without the exec bit; Remotion only fixes that at render time,
// and the voice step runs ffmpeg before any render. Make them executable first.
if (dir && process.platform !== 'win32') for (const b of ['ffmpeg', 'ffprobe', 'remotion']) {
  const f = join(dir, b);
  try { if (existsSync(f) && !(statSync(f).mode & 0o111)) chmodSync(f, 0o755); } catch {}
}
export const FFMPEG = dir ? join(dir, 'ffmpeg' + exe) : 'ffmpeg';
export const FFPROBE = dir ? join(dir, 'ffprobe' + exe) : 'ffprobe';

export function run(bin, args, {quiet = true} = {}) {
  const r = spawnSync(bin, args, {encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: {...process.env, DYLD_LIBRARY_PATH: dir || '', LD_LIBRARY_PATH: dir || ''}});
  if (r.error || r.status !== 0) throw new Error(`${bin} ${args.join(' ')}\n${r.error ? String(r.error) : (r.stderr || '').slice(-2000)}`);
  if (!quiet) process.stdout.write(r.stdout);
  return r;
}
export const ffmpeg = (args) => run(FFMPEG, ['-hide_banner', '-y', ...args]);
export function durationOf(file) {
  const r = run(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  return parseFloat(r.stdout.trim());
}
