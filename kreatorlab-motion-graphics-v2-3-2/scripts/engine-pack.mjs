// Where is the offline engine pack (v1.18)? Shared by preflight.mjs and install-engine.mjs. Node built-ins only.
import {existsSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const platformKey = () => `${process.platform}-${process.arch}`;

/** engine-<platform>-<arch>.tar.xz in <skill>/assets/offline/ or next to the buyer's uploads, or null. */
export function findPack() {
  const forced = process.env.KREATORLAB_ENGINE_PACK;
  if (forced) return existsSync(forced) ? path.resolve(forced) : null;
  const name = `engine-${platformKey()}.tar.xz`;
  const dirs = [path.join(skillRoot, 'assets', 'offline'), process.cwd(), '/mnt/data', '/mnt/user-data/uploads',
    '/mnt/user-data', os.homedir(), path.join(os.homedir(), 'Downloads')];
  for (const d of dirs) {
    const p = path.join(d, name);
    if (existsSync(p)) return p;
  }
  return null;
}
