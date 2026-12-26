// Script check for a narrated Short: a Node port of the Crackpot look's check_script.py (checks S1-S20).
// The rules behind each check are in references/crackpot-rules.md (W2-W17).
//
//   node tools/check_script.mjs projects/<name>            report on story.json `sentences`
//   node tools/check_script.mjs projects/<name> --short    use the short length band (140-170 words)
//
// One line per check: id, level, reason. "#4" means sentences[3] (`say: [3]`). Exit code 1 if any FAIL.
// Levels: PASS, WARN (fix it or say in one line why it stays), FAIL (must fix), INFO (a reminder),
// SKIP (the free skill does not have what the original check needed; the reason is printed).
//
// What differs from the Python original, on purpose:
//  - story.json has no beat tags, so S10 is SKIP and S17 takes REVEAL = the last "You see" sentence and
//    BUTTON = the last sentence.
//  - story.json has no `picture` column, so S4 and S14 look at the shots instead (once shots exist).
//  - S13 compared against a corpus of the original channel's transcripts, which is not shipped: SKIP.
//  - S15 and S17 use the real voice timing from the story's `words` file when there is one.
import {readFileSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const WPM_OURS = 205;     // the pace S1 converts words to seconds at
const WPM_CHANNEL = 215;  // the measured pace S15 and S17 estimate with
const RUNTIME_MAX = 75;   // s
const EXPLAIN_MAX = 12;   // s from REVEAL to BUTTON without a re-hook

// ------------------------------------------------------------------ text helpers (scriptlib.py)
const words = (s) => String(s).match(/[A-Za-z0-9][A-Za-z0-9'’\-]*/g) || [];

const NUM_WORDS = new Set(`two three four five six seven eight nine ten eleven twelve fifteen twenty
thirty forty fifty sixty hundred thousand million billion half dozen`.split(/\s+/));
const numbers = (s) => [...(String(s).match(/\b\d[\d,.:]*\s*%?/g) || []), ...words(String(s).toLowerCase()).filter((w) => NUM_WORDS.has(w))];
const years = (s) => [...String(s).matchAll(/\b(1[0-9]{3}s?|20[0-9]{2})\b/g)].map((m) => m[1]);
const quotes = (t) => [...String(t).matchAll(/["“]([^"”]+)["”]/g)].map((m) => m[1].trim());

const CONCRETE = new Set(`
man woman men women guy kid boy girl baby child children person people crowd crew king queen emperor
prince princess knight priest monk soldier army guard guards prisoner inmate scientist doctor nurse
engineer boss worker workers cook chef captain sailor pirate pirates officer police cop thief burglar
farmer blacksmith inventor merchant buyer seller cashier clerk customer lady judge jury rival owner
friend buddy brother sister mom dad mother father wife husband family son daughter neighbor stranger
jockey driver pilot passenger student teacher coworker gambler banker landlord founder founders
hand hands finger fingers fist arm arms leg legs foot feet face head eye eyes mouth teeth tooth nose
ear ears hair beard skin back chest belly knee knees shoulder lips tongue blood bones skull brain
heart lungs stomach sweat tears tattoo tattoos
house home room door doors window windows wall walls floor ceiling roof stairs bed couch chair table
desk bench kitchen bathroom office shop store counter bar saloon hall palace castle tower church
temple prison jail cell cage street road alley bridge gate gates fence yard garden farm barn mill
factory mine tunnel station platform track tracks rail rails railroad railway train trains engine
car cars truck bus bike bicycle cart carts wagon carriage boat boats ship ships deck mast sail sails
anchor rope ropes wheel wheels plane rocket elevator ladder pole pipe chimney well fountain statue
sign signs poster banner flag map clock watch stopwatch phone screen computer machine machines
button buttons lever switch light lamp lantern candle torch fire flame flames smoke ash spark sparks
box crate barrel bucket bag sack chest jar jug bottle cup glass bowl plate pot pan spoon knife fork
key lock chain hook coin coins cash money bill bills check checks ticket tickets card cards wallet
paper papers letter book books pen pencil note newspaper newspapers envelope stamp photo photos
camera mirror tv radio wire wires cable plug battery batteries bulb alarm bell bells string
gun guns pistol rifle cannon cannons cannonball cannonballs sword swords spear shield bow arrow arrows
bomb hammer saw axe shovel nail nails bolt bolts tongs tool tools tape glue paint brush
shirt hat cap coat suit uniform badge belt boots shoes dress mask helmet armor glasses gloves collar
apple apples bread cake soup oil water milk coffee tea beer wine sugar salt meat fish egg eggs
cookie cookies chocolate candy pizza burger fruit food groceries snack pill pills medicine
dog dogs cat cats horse horses cow cows pig pigs chicken chickens bird birds frog frogs snake snakes
rat rats mouse mice bee bees fly flies fish shark whale bear wolf lion tiger monkey dragon dragons
dinosaur bug bugs ant ants spider worm
tree trees leaf leaves branch branches forest grass flower flowers rock rocks stone stones sand dirt
mud hill hills mountain mountains cliff canyon valley river lake sea ocean wave waves beach island
desert ice snow rain storm cloud clouds sky sun moon star stars wind lightning thunder field fields
cave hole pit volcano
coaster loop cart dummy plank slide pool ball balls marble plate plates pendulum rod gear gears
dice chip chips token tokens slot reel reels jackpot lottery scratch cell pod lab
vault safe coffin grave graves shovel cross tombstone
gap gaps glow court regulars blister blisters sap wood bite boards board plank planks stick drum drums
drummer mustache moustache boot regiment regiments bank parade swing swings playground bunting
furnace hull holster dirt saddle ring nap pod atoms jungle village town city crowd tent sword
`.split(/\s+/).filter(Boolean));

const ABSTRACT = new Set(`concept phenomenon essentially basically actually literally interesting fascinating
incredible amazing process factor factors aspect aspects system systems mechanism theory principle
situation information data significant important`.split(/\s+/));

function stem(w) {
  w = w.toLowerCase().replace(/^['’]+|['’]+$/g, '');
  if (w.endsWith("'s") || w.endsWith('’s')) w = w.slice(0, -2);
  return w;
}
function concreteNouns(s, extra = []) {
  const ex = new Set(extra.map((e) => String(e).toLowerCase()));
  return words(s).filter((w) => {
    const lw = stem(w);
    const cands = [lw, lw.replace(/s+$/, ''), lw.endsWith('es') ? lw.slice(0, -2) : lw];
    return cands.some((c) => CONCRETE.has(c) || ex.has(c));
  });
}
const abstractWords = (s) => words(String(s).toLowerCase()).filter((w) => ABSTRACT.has(w));

const PIVOT_RE = /\byou see\b/i;
const TIME_RE = /\b(then|next morning|the next|by the end|weeks? later|days? later|months? later|a year|by the time|that night|one night|one day|first night|in (?:may|june|july|august)|by (?:july|august|midnight)|race after race|every (?:night|morning|friday|year)|deeper in|at first|meanwhile|on (?:\w+ )?day|at (?:noon|midnight|dawn|sunrise|sunset)|with every|the second|until)\b/gi;
const TIME_OPENER = /^(meanwhile|then|later|next|soon|after|afterward|afterwards|eventually|finally|on (?:the |that |opening |parade |his |one )?\w*\s?(?:day|night|morning|afternoon|evening)|one (?:\w+ )?(?:day|night|morning|afternoon|evening)|by (?:the|noon|morning|nightfall)|that (?:night|day|morning|afternoon|evening)|the (?:next|following|second|third) \w+|\w+ (?:days|weeks|months|years) later|at (?:noon|dawn|midnight|night))\b/i;
const BANNED = ['subscribe', 'like and', 'in this video', 'did you know', "let's dive", 'fascinating',
  'today we', 'welcome back', 'stay tuned', 'comment below', 'the moral', 'lesson here'];
const WEAK_OPENERS = ['how ', 'what ', 'why ', 'did you', 'have you', 'in this', 'today', 'imagine', 'look at', 'you just', 'ever '];
const TRANSFER = /\b(pour\w*|throw\w*|threw|toss\w*|swung (?:in|across|over|onto|from)|swing(?:s|ing)? (?:in|across|over|from|onto)|drop\w*|hand\w* (?:over|him|her)|board(?:s|ed|ing)? (?:the|a|our|their)|jump(?:s|ed|ing)? (?:in|onto|off|over|across|from|to)|push\w*|pull\w*|drag\w*|slide\w*|slid|kick\w*|fling\w*|flung|carr\w*|fire[sd]?|shoot\w*|shot)\b/i;

// Word count as voiced: 660 -> three words, 2015 -> two.
function spokenWords(s) {
  const t = String(s).replace(/\d+/g, (d) => ({1: 'x', 2: 'x x', 3: 'x x x', 4: 'x x'}[d.length] || 'x x x'));
  return (t.match(/[A-Za-z']+/g) || []).length;
}
// Python's str.strip(chars)
const strip = (s, chars) => { let a = 0, b = s.length; while (a < b && chars.includes(s[a])) a++; while (b > a && chars.includes(s[b - 1])) b--; return s.slice(a, b); };

// ------------------------------------------------------------------ shots (stand-in for the draft's picture column)
function shotsBySentence(shots, n) {
  const map = Array.from({length: n}, () => []);
  let cur = [];
  for (const sh of shots || []) {
    if (Array.isArray(sh.say) && sh.say.length) cur = sh.say;
    for (const i of cur) if (map[i]) map[i].push(sh);
  }
  return map;
}
const keyed = (v) => Array.isArray(v) && Array.isArray(v[0]);
function showsPath(sh) {   // something visibly travels: a prop or actor moves to a place, the camera follows or pans, or the set moves
  if ((sh.props || []).some((p) => (p.moves || []).some((m) => m.to))) return true;
  if ((sh.actors || []).some((a) => a.ride || (a.acts || []).some((x) => x.to != null))) return true;
  if ((sh.camera?.moves || []).some((m) => m.type === 'follow' || m.type === 'pan')) return true;
  return Object.values(sh.scene || {}).some(keyed);
}

// ------------------------------------------------------------------ the checks
// sentences: the narration, one per item. opts: {format: 'story'|'whatif'|'explainer', length: 'full'|'short',
// shots, extra: [names counted as concrete nouns], timing: [{t0, t1}] per sentence (from the words file)}.
export function checkScript(sentences, opts = {}) {
  const fmt = (opts.format || 'story').toLowerCase();
  const short = (opts.length || '').toLowerCase() === 'short';
  const extra = opts.extra || [];
  const timing = opts.timing || null;
  const sents = sentences.map(String);
  const res = [];
  const add = (level, id, msg) => res.push({id, level, msg});
  const num = (i) => `#${i + 1} (say ${i})`;
  const vo = sents.join(' ');
  const ws = words(vo), n = ws.length;
  const lens = sents.map((s) => words(s).length);

  // S1 length
  const [lo, hi, flo, fhi] = short ? [140, 170, 125, 185] : [205, 235, 190, 250];
  add(lo <= n && n <= hi ? 'PASS' : (flo <= n && n <= fhi ? 'WARN' : 'FAIL'), 'S1',
    `${n} words, about ${(n / WPM_OURS * 60).toFixed(1)} s at ${WPM_OURS} wpm; target ${lo}-${hi} words (${short ? 'short' : 'full'})`);

  // S2 hook
  const hook = sents[0] || '';
  const hl = lens[0] || 0;
  add(hl >= 5 && hl <= 18 ? 'PASS' : (hl <= 23 ? 'WARN' : 'FAIL'), 'S2', `hook is ${hl} words (5-18, never over 23): "${hook}"`);
  if (hook.trim().endsWith('?') || WEAK_OPENERS.some((w) => hook.toLowerCase().startsWith(w)))
    add('FAIL', 'S2b', 'hook is a question or opens with How/What/Why/Did you/Imagine/Look at/Ever: open on a person doing the strange action');
  else add('PASS', 'S2b', 'hook is a statement with a strong opener');
  if (/^(he|she|they|his|her)\b/i.test(hook.trim())) add('WARN', 'S2c', "hook opens on a bare pronoun: name the hero's role (\"A young engineer hung...\")");
  else add('PASS', 'S2c', "hook does not open on a bare pronoun");

  // S3 sentence length
  const mx = Math.max(...lens);
  add(mx <= 26 ? 'PASS' : (mx <= 34 ? 'WARN' : 'FAIL'), 'S3', `longest sentence is ${num(lens.indexOf(mx))}, ${mx} words (26 or fewer, never over 34)`);
  const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
  add(mean >= 10 && mean <= 17 ? 'PASS' : 'WARN', 'S3b', `mean sentence ${mean.toFixed(1)} words (10-17)`);

  // S4 one picture per line (the shots stand in for the draft's picture column)
  const bySent = shotsBySentence(opts.shots, sents.length);
  if (!opts.shots || !opts.shots.length) add('SKIP', 'S4', 'no shots in story.json yet; run again after the storyboard');
  else {
    let bad = 0;
    bySent.forEach((list, i) => {
      if (!list.length) { add('FAIL', 'S4', `${num(i)} has no shot (no picture)`); bad++; }
      else if (!list.some((sh) => (sh.actors || []).length || (sh.props || []).length || sh.scene?.set || sh.scene?.preset)) { add('FAIL', 'S4', `${num(i)} shot shows nothing (no set, actor or prop)`); bad++; }
    });
    if (!bad) add('PASS', 'S4', 'every sentence has a shot with something to see');
  }

  // S5 every line names something visible; S5b no filler
  let s5 = 0, s5b = 0;
  sents.forEach((s, i) => {
    const caps = words(s).slice(1).filter((w) => /^[A-Z]/.test(w) && w.toLowerCase() !== 'i');
    if (!(concreteNouns(s, extra).length || numbers(s).length || quotes(s).length || caps.length)) {
      const short6 = words(s).length <= 6;
      add(short6 ? 'INFO' : 'WARN', 'S5', `${num(i)} names no visible thing, number or quote (${short6 ? 'fine as a short reaction beat: show a face' : 'rewrite with the object in it'}): "${s}"`);
      s5++;
    }
    const ab = abstractWords(s);
    if (ab.length) { add('WARN', 'S5b', `${num(i)} filler or abstract words: ${ab.join(', ')}`); s5b++; }
  });
  if (!s5) add('PASS', 'S5', 'every sentence names something visible');
  if (!s5b) add('PASS', 'S5b', 'no filler or abstract words');

  // S6 the "You see," pivot
  const piv = sents.map((s, i) => (PIVOT_RE.test(s) ? i : -1)).filter((i) => i >= 0);
  if (fmt !== 'explainer') {
    if (!piv.length) add('WARN', 'S6', 'no "You see," pivot (it marks the reveal)');
    else {
      const pos = lens.slice(0, piv[piv.length - 1]).reduce((a, b) => a + b, 0) / n;
      add(pos >= 0.45 && pos <= 0.9 ? 'PASS' : 'WARN', 'S6', `last "You see" is ${num(piv[piv.length - 1])}, at ${pos.toFixed(2)} of the script (0.45-0.90)`);
    }
    if (piv.length > 2) add('WARN', 'S6', `${piv.length} "You see" pivots (2 at most)`);
  } else add('SKIP', 'S6', 'explainer format has no pivot rule');

  // S7 dialogue lines
  const qs = quotes(vo);
  if (fmt === 'story') add(qs.length >= 1 && qs.length <= 4 ? 'PASS' : 'WARN', 'S7', `${qs.length} dialogue lines in double quotes (1-4)`);
  for (const q of qs) if (words(q).length > 14) add('WARN', 'S7', `dialogue line over 14 words: "${q.slice(0, 60)}"`);

  // S8 numbers; S8b years
  const nums = numbers(vo).map((x) => x.trim().replace(/,$/, ''));
  add(nums.length >= 2 ? 'PASS' : 'WARN', 'S8', `${nums.length} specific numbers [${nums.slice(0, 8).join(', ')}] (2 or more)`);
  const yrs = years(vo);
  add(yrs.length > 1 ? 'WARN' : 'PASS', 'S8b', yrs.length > 1 ? `${yrs.length} years or dates [${yrs.join(', ')}]: keep 1 at most, say "back then"` : `${yrs.length} year or date (1 at most)`);

  // S9 escalation time markers
  const tm = [...vo.matchAll(TIME_RE)].map((m) => m[1]);
  add(tm.length >= 2 || fmt === 'explainer' ? 'PASS' : 'WARN', 'S9', `${tm.length} time markers [${tm.slice(0, 6).join(', ')}] (2 or more show the escalation)`);

  // S10 beats
  add('SKIP', 'S10', 'story.json has no beat tags; check the beat list by eye (hook, setup, doubt, escalate, turn, reveal, button)');

  // S11 banned phrases
  const low = vo.toLowerCase();
  const banned = BANNED.filter((b) => low.includes(b));
  if (banned.length) banned.forEach((b) => add('FAIL', 'S11', `banned phrase "${b}"`));
  else add('PASS', 'S11', 'no banned phrases (subscribe, did you know, the moral ...)');

  // S12 last line; S20 no loop ending
  const last = sents[sents.length - 1] || '';
  const lastN = words(last).length;
  let s12 = 0;
  if (lastN > 25) { add('WARN', 'S12', `last line ${num(sents.length - 1)} is ${lastN} words (25 or fewer lands harder)`); s12++; }
  if (last.trim().endsWith('?') && fmt === 'story') { add('WARN', 'S12', 'the story ends on a question; end on the payoff image'); s12++; }
  if (!s12) add('PASS', 'S12', `last line is ${lastN} words and not a question`);
  const tail = strip(last.trim(), '"”’\' ');
  const lastWord = (words(tail).slice(-1)[0] || '').toLowerCase();
  if (/(—|–|-|…|\.\.\.)$/.test(tail) || ['because', 'and', 'so'].includes(lastWord))
    add('FAIL', 'S20', `last line ends on a loop hinge, a dash or an ellipsis: "...${tail.slice(-40)}"`);
  else add('PASS', 'S20', 'last line ends as a complete sentence (no loop hinge)');

  // S13 copied wording
  add('SKIP', 'S13', 'the corpus of reference transcripts is not shipped; write every line in your own words');

  // S14 transfer verbs show source, path and target
  let s14 = 0;
  sents.forEach((s, i) => {
    const m = s.match(TRANSFER);
    if (!m) return;
    if (!opts.shots || !opts.shots.length) { add('INFO', 'S14', `${num(i)} transfer verb "${m[0]}": when you stage it, show source, path and target in one frame`); return; }
    if (!bySent[i].some(showsPath)) { add('WARN', 'S14', `${num(i)} transfer verb "${m[0]}": its shot shows no path (move a prop with "to", walk an actor with "to", or follow/pan the camera)`); s14++; }
  });
  if (!s14 && !res.some((r) => r.id === 'S14')) add('PASS', 'S14', 'every transfer verb has a visible path');

  // S15 runtime (full length only)
  const est = spokenWords(vo) / WPM_CHANNEL * 60;
  if (!short) {
    const real = timing && timing.length ? timing[timing.length - 1].t1 : null;
    const rt = real ?? est;
    add(rt <= RUNTIME_MAX ? 'PASS' : 'WARN', 'S15', real != null
      ? `voiced runtime ${real.toFixed(1)} s from the words file (estimate ${est.toFixed(1)} s at ${WPM_CHANNEL} wpm; ${RUNTIME_MAX} s at most)`
      : `voiced runtime about ${est.toFixed(1)} s at ${WPM_CHANNEL} wpm (${RUNTIME_MAX} s at most; no words file, so estimated)`);
  }

  // S16 no "and then" chains
  let run = 0, longest = 0, at = -1;
  sents.forEach((s, i) => { run = TIME_OPENER.test(strip(s, '"“ ')) ? run + 1 : 0; if (run > longest) { longest = run; at = i; } });
  add(longest < 3 ? 'PASS' : 'WARN', 'S16', `longest run of sentences opening on a time marker: ${longest}${longest >= 3 ? `, ending at ${num(at)}; swap one for But/So` : ''} (under 3)`);

  // S17 the explanation does not run long (REVEAL = last "You see", BUTTON = last sentence)
  if (fmt !== 'explainer' && piv.length && piv[piv.length - 1] < sents.length - 1) {
    const r = piv[piv.length - 1], b = sents.length - 1;
    const estS = sents.slice(r, b).reduce((a, s) => a + spokenWords(s), 0) / WPM_CHANNEL * 60;
    const realS = timing && timing[r] && timing[b] ? timing[b].t0 - timing[r].t0 : null;
    const secs = realS ?? estS;
    add(secs <= EXPLAIN_MAX ? 'PASS' : 'WARN', 'S17',
      `${secs.toFixed(1)} s from the reveal at ${num(r)} to the last line${realS != null ? ` by the words file (estimate ${estS.toFixed(1)} s)` : ' (estimated)'}; over ${EXPLAIN_MAX} s needs a line that opens the question the ending answers`);
  } else add('SKIP', 'S17', 'no "You see" reveal before the last line to measure from');

  // S18 hook alignment reminder; S19 no spoken question at the end
  add('INFO', 'S18', 'plan the on-screen text for the hook so the spoken, visual and written hook say the same thing');
  if (strip(last.trimEnd(), ' "”').endsWith('?')) add('WARN', 'S19', 'script ends on a question to the viewer; end on the story and put any question in a pinned comment');
  else add('PASS', 'S19', 'does not end on a question to the viewer');

  const order = ['S1', 'S2', 'S2b', 'S2c', 'S3', 'S3b', 'S4', 'S5', 'S5b', 'S6', 'S7', 'S8', 'S8b', 'S9', 'S10', 'S11', 'S12', 'S13', 'S14', 'S15', 'S16', 'S17', 'S18', 'S19', 'S20'];
  return res.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

// ------------------------------------------------------------------ command line
async function main() {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith('--'));
  if (!dir) { console.log('Usage: node tools/check_script.mjs projects/<name> [--short]'); process.exit(2); }
  const P = resolve(dir);
  const file = existsSync(join(P, 'story.json')) ? join(P, 'story.json') : P;
  const story = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(story.sentences) || !story.sentences.length) { console.log('story.json has no "sentences" yet.'); process.exit(1); }

  const extra = [...Object.keys(story.cast || {}), ...Object.values(story.cast || {}).map((c) => c.look).filter(Boolean)];
  for (const sh of story.shots || []) {
    for (const p of sh.props || []) extra.push(p.kind, p.id);
    for (const a of sh.actors || []) { const h = a.hold; if (h) extra.push(typeof h === 'string' ? h : h.kind); }
  }
  let timing = null;
  if (story.words && existsSync(join(P, story.words))) {
    const {timeFromWords} = await import('./timing.mjs');
    timing = timeFromWords(JSON.parse(readFileSync(join(P, story.words), 'utf8')), story.sentences, 0).sentences;
  }
  const res = checkScript(story.sentences, {
    length: args.includes('--short') ? 'short' : 'full',
    shots: story.shots, extra: [...new Set(extra.filter(Boolean))], timing,
  });
  console.log(`${story.title || dir}: ${story.sentences.length} sentences${timing ? ', timed from ' + story.words : ''}`);
  for (const r of res) console.log(`  ${r.id.padEnd(4)} ${r.level.padEnd(4)} ${r.msg}`);
  const fails = res.filter((r) => r.level === 'FAIL').length, warns = res.filter((r) => r.level === 'WARN').length;
  console.log(`\n${fails} FAIL, ${warns} WARN`);
  process.exit(fails ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
