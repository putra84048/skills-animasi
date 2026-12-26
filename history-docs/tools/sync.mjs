// Word sync: how close each piece lands to its keyword. Compares every anchored moment of the resolved film (a piece
// hitting the desk, a stamp, a key tape, a pen stroke, a map place, focus or action) with the voice's own word times
// from whisper (voice/words_NN.json). Target: 90 % of pieces within ±0.15 s of their word.
// node tools/sync.mjs projects/<name>   (after make; reads out/props.json)   or   import {syncReport} from './sync.mjs'
import {readFileSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const SYNC_WINDOW = 0.15, SYNC_TARGET = 0.9;
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

// the voice's words for one chapter, in film time: [{w, t}]
function wordsOf(projectDir, ch) {
  const f = join(projectDir, 'voice', `words_${String(ch.index + 1).padStart(2, '0')}.json`);
  if (!existsSync(f)) return null;
  const j = JSON.parse(readFileSync(f, 'utf8')), out = [];
  for (const seg of j.transcription || []) for (const tk of seg.tokens || []) {
    if (/^\[_/.test(tk.text)) continue;
    const k = norm(tk.text);
    if (!k) continue;
    if (/^\s/.test(tk.text) || !out.length) out.push({w: k, t: ch.voiceIn + tk.offsets.from / 1000});
    else out[out.length - 1].w += k;
  }
  return out;
}

// every anchored moment of a chapter: [{id, label, at, t}] (t = when it hits, in chapter time)
function momentsOf(ch) {
  const out = [];
  const add = (b, label, at, t) => { if (typeof at === 'string' && Number.isFinite(t)) out.push({id: b.id, label, at, t}); };
  for (const b of ch.items) {
    add(b, b.type, b.at, b.type === 'date' && b.landT != null ? b.landT : b.tIn + (b.impact ?? 0));
    for (const k of Object.keys(b)) if (/At$/.test(k) && k !== 'untilAt' && typeof b[k] === 'string') add(b, k.slice(0, -2), b[k], b[k.slice(0, -2) + 'T']);
    for (const k of ['ring', 'zoom', 'strike', 'trace', 'pen', 'titleRoll', 'subRoll']) if (b[k] && typeof b[k] === 'object') add(b, k, b[k].at, b[k].t);
    for (const p of b.places || []) add(b, 'place', p.at, p.t != null ? p.t + 0.1 : null);
    for (const f of b.focus || []) add(b, 'focus', f.at, f.t != null ? f.t + 0.1 : null);
    for (const a of b.actions || []) if (typeof a.at === 'string') add(b, a.kind, a.at, a.t + 0.1);
    for (const p of b.people || []) add(b, 'person', p.at, p.t);
    if (b.type === 'timeline') for (const it of b.items || []) add(b, 'timeline item', it.at, it.t + 0.35);
  }
  return out;
}

// {pieces, within, medAbs, medSigned, rows} or null when the project has no word files (placeholder voice)
export function syncReport(chapters, projectDir) {
  const rows = [];
  for (const ch of chapters) {
    const words = wordsOf(projectDir, ch);
    if (!words) return null;
    for (const h of momentsOf(ch)) {
      const k = norm(String(h.at).split(/\s|#/)[0]);
      let best = null;
      for (const w of words) {
        if (!(w.w === k || w.w.startsWith(k) || (k.startsWith(w.w) && w.w.length >= 3))) continue;
        const d = h.t - w.t;
        if (best == null || Math.abs(d) < Math.abs(best)) best = d;
      }
      rows.push({...h, ch: ch.index + 1, g: +(ch.gStart + h.t).toFixed(2), d: best == null ? null : +best.toFixed(3)});
    }
  }
  const ds = rows.filter((r) => r.d != null && Math.abs(r.d) < 3).map((r) => r.d);
  if (!ds.length) return {pieces: 0, within: 0, medAbs: null, medSigned: null, rows};
  const a = ds.map(Math.abs).sort((x, y) => x - y), s = [...ds].sort((x, y) => x - y);
  return {pieces: ds.length, within: +(ds.filter((d) => Math.abs(d) <= SYNC_WINDOW).length / ds.length).toFixed(3), medAbs: a[a.length >> 1], medSigned: s[s.length >> 1], rows};
}

// the CHECKS.md lines
export function syncLines(r) {
  if (!r) return ['- word sync: no word files (placeholder voice), not measured'];
  const late = r.rows.filter((x) => x.d != null && Math.abs(x.d) > SYNC_WINDOW && Math.abs(x.d) < 3).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)).slice(0, 8);
  return [
    `- word sync: ${(r.within * 100).toFixed(0)} % of ${r.pieces} pieces within ±${SYNC_WINDOW} s of their word (target ${SYNC_TARGET * 100} %), median ${r.medSigned >= 0 ? '+' : ''}${r.medSigned?.toFixed(2)} s`,
    ...late.map((x) => `  - ${x.d > 0 ? 'late' : 'early'} ${Math.abs(x.d).toFixed(2)} s: chapter ${x.ch}, ${x.id} ${x.label} on "${x.at}" (${x.g} s)`),
  ];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const P = resolve(process.argv[2] || '.');
  const props = JSON.parse(readFileSync(join(P, 'out', 'props.json'), 'utf8'));
  const r = syncReport(props.chapters, P);
  console.log(syncLines(r).join('\n'));
  if (r && process.argv.includes('--rows')) for (const x of r.rows) console.log(`${x.g.toFixed(2)}\t${x.id}\t${x.label}\t"${x.at}"\t${x.d == null ? 'no match' : (x.d > 0 ? '+' : '') + x.d.toFixed(2)}`);
  process.exit(r && r.within < SYNC_TARGET ? 5 : 0);
}
