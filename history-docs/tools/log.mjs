#!/usr/bin/env node
// Stage log: node tools/log.mjs projects/<name> <stage> start|done [note]
// Appends a timestamped line to the project's LOG.md and, on "done", the minutes since that stage's start.
import {readFileSync, appendFileSync, existsSync, mkdirSync} from 'node:fs';
import {join, resolve} from 'node:path';
const [proj, stage, what = 'start', ...note] = process.argv.slice(2);
if (!proj || !stage) { console.log('usage: node tools/log.mjs projects/<name> <stage> start|done [note]'); process.exit(1); }
const P = resolve(proj); mkdirSync(P, {recursive: true});
const f = join(P, 'LOG.md');
const now = new Date();
let extra = '';
if (what === 'done' && existsSync(f)) {
  const m = [...readFileSync(f, 'utf8').matchAll(new RegExp(`^- (\\S+) ${stage} start`, 'gm'))].pop();
  if (m) extra = ` (${((now - new Date(m[1])) / 60000).toFixed(1)} min)`;
}
if (!existsSync(f)) appendFileSync(f, '# Stage log\n\n');
appendFileSync(f, `- ${now.toISOString()} ${stage} ${what}${extra}${note.length ? ' — ' + note.join(' ') : ''}\n`);
console.log(`${stage} ${what}${extra}`);
