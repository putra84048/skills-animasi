#!/usr/bin/env node
// Living props for the shot list: per beat, what already lives (prop, ring, stamp, string, route, counter, typed label)
// and which prop the beat's own words call for (engine/props.js suggestProps), with a ready-to-paste block.
// Rules it applies: at most one prop per beat, never the same kind twice in a row, `at` = the cue word itself.
//
//   node tools/props.mjs suggest projects/<slug>     per-beat suggestions; beats with no living thing are marked
//   node tools/props.mjs kinds                        the ten kinds with size, impact time and cue words
import {readFileSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {PROP_KINDS, PROP_SIZE, IMPACT, CUES, suggestProps, propBlock} from '../src/engine/props.js';

const [cmd, arg] = process.argv.slice(2);
const usage = () => { console.log('usage: node tools/props.mjs suggest projects/<slug>\n       node tools/props.mjs kinds'); process.exit(1); };

// what in a beat counts as a living thing (the beat headline does not: every beat has one)
const LIVING = new Set(['prop', 'counter', 'stamp', 'string', 'tape', 'label', 'date', 'plate', 'ring', 'route', 'calendar']);
const livingOf = (blocks) => {
  const out = [];
  for (const b of blocks || []) {
    if (b.type === 'prop') out.push(`prop:${b.kind}`);
    else if (LIVING.has(b.type)) out.push(b.type);
    if (b.type === 'print' && b.ring) out.push('ring');
    if (b.type === 'print' && b.stamp) out.push('stamp');
    if (b.type === 'map' && b.route) out.push('route');
    if (b.type === 'map' && (b.places || []).some((p) => p.at)) out.push('map pins');
  }
  return [...new Set(out)];
};
const norm = (s) => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const says = (text, at) => typeof at === 'number' || ` ${norm(text)} `.includes(` ${norm(String(at).replace(/#\d+$/, ''))} `);

if (cmd === 'kinds') {
  console.log('kind        size (w x h)   impact   cue words');
  for (const k of PROP_KINDS) {
    const cues = CUES[k].map((c) => c.replace(/\(\?<![^)]*\)/g, '').replace(/\\b/g, '').replace(/\\w\*/g, '…').replace(/\\/g, '')).join(', ');
    console.log(`${k.padEnd(11)} ${`${PROP_SIZE[k][0]} x ${PROP_SIZE[k][1]}`.padEnd(14)} ${`${IMPACT[k]} s`.padEnd(8)} ${cues}`);
  }
  process.exit(0);
}
if (cmd !== 'suggest' || !arg) usage();
const P = resolve(arg);
const docF = existsSync(join(P, 'doc.json')) ? join(P, 'doc.json') : P;
if (!existsSync(docF)) { console.error(`No doc.json in ${P}`); process.exit(1); }
const doc = JSON.parse(readFileSync(docF, 'utf8'));

let prevKind = null, nBeats = 0, nDead = 0, nPick = 0, nNoCue = 0;
const problems = [];
for (const [ci, ch] of (doc.chapters || []).entries()) {
  console.log(`\n## Chapter ${ci + 1}${ch.title ? `: ${ch.title}` : ''}`);
  for (const [bi, bt] of (ch.beats || []).entries()) {
    nBeats++;
    const id = bt.id || `c${ci + 1}b${bi + 1}`;
    const blocks = bt.blocks || [];
    const living = livingOf(blocks);
    const props = blocks.filter((b) => b.type === 'prop');
    const text = String(bt.text || '');
    console.log(`\n${id}  "${text.length > 90 ? text.slice(0, 87) + '...' : text}"`);
    console.log(`  living: ${living.length ? living.join(', ') : 'NONE: this beat has no living thing'}`);
    // the beat's own props: check the rules
    if (props.length > 1) problems.push(`${id}: ${props.length} props (one per beat)`);
    for (const p of props) {
      if (!PROP_KINDS.includes(p.kind)) problems.push(`${id}: unknown prop kind "${p.kind}"`);
      if (p.at != null && !says(text, p.at)) problems.push(`${id}: prop ${p.kind} at "${p.at}" is not said in the beat`);
      if (p.outAt != null && !says(text, p.outAt)) problems.push(`${id}: prop ${p.kind} outAt "${p.outAt}" is not said in the beat`);
    }
    if (props.length && props[0].kind === prevKind) problems.push(`${id}: ${prevKind} twice in a row`);
    const sugg = suggestProps(text);
    if (props.length) {
      console.log(`  prop: ${props.map((p) => `${p.kind} on "${p.at}"`).join(', ')} (already set)`);
      prevKind = props[props.length - 1].kind;
      continue;
    }
    const pick = sugg.find((s) => s.kind !== prevKind);
    if (pick) {
      nPick++;
      console.log(`  suggest: ${pick.kind} on "${pick.at}"  (${pick.why})`);
      console.log(`  paste:   ${JSON.stringify(propBlock(pick))}`);
      const alts = sugg.filter((s) => s !== pick);
      if (alts.length) console.log(`  also:    ${alts.map((s) => `${s.kind} "${s.at}"`).join(', ')}`);
      prevKind = pick.kind;
    } else {
      nNoCue++;
      prevKind = null;
      console.log(sugg.length ? `  suggest: none (${sugg[0].kind} would repeat the beat before)` : '  suggest: none (no cue word in this beat)');
      if (!living.length) { nDead++; console.log('  -> give it a ring, a stamp, a typed label or a counter'); }
    }
  }
}
console.log(`\n${nBeats} beats: ${nPick} with a suggested prop, ${nNoCue} without one (no cue word, or the kind would repeat), ${nDead} with no living thing after the suggestions.`);
if (problems.length) { console.log('\nRule problems:'); for (const p of problems) console.log(`- ${p}`); process.exitCode = 1; }
