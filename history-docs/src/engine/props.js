// Living props: the table the engine and the shot-list writer share (pure JS, no JSX).
// A prop is a doc.json block {"type": "prop", "kind": "<kind>", "at": "<cue word>", ...options}. The engine gives it a
// world box from propSize, tWord = the start of its `at` word and tIn = tWord - IMPACT[kind], so the prop's own landing
// or action hits the word. Options ending in `At` (outAt, untilAt) resolve to times ending in `T` (outT, untilT).

export const PROP_KINDS = ['candle', 'clock', 'ship', 'train', 'gunshot', 'snow', 'compass', 'hourglass', 'fire', 'coins'];

// world px at zoom 1 (a 1920 x 1080 frame); a typical print is about 700 x 500
export const PROP_SIZE = {
  candle: [260, 420], clock: [360, 360], ship: [640, 400], train: [640, 400], gunshot: [260, 260],
  snow: [60, 60], compass: [380, 380], hourglass: [240, 420], fire: [520, 420], coins: [320, 260],
};
const SCALE = {small: 0.75, normal: 1, large: 1.3};
export const propSize = (b) => {
  const [w, h] = PROP_SIZE[b.kind] || [300, 300];
  const s = typeof b.scale === 'number' ? b.scale : SCALE[b.size] ?? 1;
  return {w: Math.round(w * s), h: Math.round(h * s)};
};

// seconds from tIn until the prop visibly lands or acts (the cue word sits on this moment)
export const IMPACT = {
  candle: 0.4,     // set down (0.35 s), then the match strikes and the flame grows in 0.25 s
  clock: 0.4,      // set down, then the minute hand sweeps to `time` over 0.7 s
  ship: 0.45,      // the card lands
  train: 0.4,      // the card lands with the engine already rolling in
  gunshot: 0,      // the hole, the flash and the shake are on the word itself
  snow: 0.4,       // the flakes fade in over 0.6 s
  compass: 0.4,    // set down, then the needle swings to `bearing`
  hourglass: 0.4,  // set down, then it flips (0.4 s) and drains
  fire: 0.3,       // the coals land and the flames burst up
  coins: 0.3,      // the first coin lands on the desk; the rest follow 0.18 s apart
};
export const impactT = (b) => b.tIn + (IMPACT[b.kind] ?? 0.3);

// cue words: regex sources, matched case-insensitively on the beat's text. The `at` is the first word of the match.
export const CUES = {
  gunshot: ['\\bshot\\b', '\\bshoots?\\b', '\\bshooting\\b', '\\bgun(s|fire|shot)?\\b', '\\bpistols?\\b', '\\brifles?\\b', '\\brevolvers?\\b', '\\bmuskets?\\b', '\\bbullets?\\b', '\\bfired\\b', '\\bkilled by\\b', '\\bassassinat\\w*'],
  train: ['\\btrains?\\b', '\\brailways?\\b', '\\brailroads?\\b', '\\blocomotives?\\b', '\\bsteam engines?\\b', '\\bcarriages?\\b', '\\bexpress\\b'],
  ship: ['\\bships?\\b', '\\bboats?\\b', '\\bsail(s|ed|ing|ors?)?\\b', '\\bvoyages?\\b', '\\bsea\\b', '\\bocean\\b', '\\bvessels?\\b', '\\bfleet\\b', '\\bschooner\\b', '\\bfrigate\\b'],
  snow: ['\\bsnow\\w*', '\\bice\\b', '\\bicy\\b', '\\bfrozen\\b', '\\bfreez\\w*', '\\bwinter\\b', '\\bblizzards?\\b', '\\bfrost\\w*'],
  compass: ['\\bnavigat\\w*', '\\bbearings?\\b', '\\bcourse\\b', '\\bcompass\\w*', '\\blost at sea\\b', '\\bheading (north|south|east|west)\\b', '\\bdue (north|south|east|west)\\b'],
  coins: ['\\bmoney\\b', '\\bgold\\b', '\\bsilver\\b', '\\bcoins?\\b', '\\brupees?\\b', '\\bpounds\\b', '\\bdollars?\\b', '\\bpaid\\b', '\\bpay\\b', '\\bstole\\b', '\\bstolen\\b', '\\brobbed\\b', '\\brobbery\\b', '\\btreasure\\b', '\\bfortune\\b', '\\bransom\\b', '\\bbribe\\w*'],
  fire: ['\\bburn(ed|t|ing|s)?\\b', '\\bfires?\\b', '\\bflames?\\b', '\\bblaze\\b', '\\bablaze\\b', '\\bbattles?\\b', '\\bexplo\\w*', '\\bsiege\\b'],
  clock: ['\\bminutes?\\b', '\\bhours?\\b', '\\bdeadline\\b', '\\bcountdown\\b', '\\bclock\\b', '\\bo\'clock\\b', '\\bmidnight\\b', '\\bdawn\\b', '(?<!first |last |same |at the |this |that |one |no |any |some |long )\\btime\\b'],
  hourglass: ['\\bdays\\b', '\\bweeks\\b', '\\bmonths\\b', '\\byears passed\\b', '\\bwaited\\b', '\\bwaiting\\b', '\\bpassed\\b'],
  candle: ['\\bdied\\b', '\\bdeath\\b', '\\bdead\\b', '\\bhanged\\b', '\\bexecuted\\b', '\\bvigil\\b', '\\bnight\\b', '\\bprayers?\\b', '\\bprayed\\b', '\\bmourn\\w*', '\\bfuneral\\b', '\\bbur(y|ied)\\b', '\\bgrave\\b'],
};
// words on which a lit candle goes out
const DEATH = /\b(died|death|dead|hanged|executed|killed|shot dead|perished|drowned)\b/i;
const WHY = {
  gunshot: 'a shot in the story: hole, flash and shake on the word', train: 'a train or railway: the engine rolls across',
  ship: 'a ship or the sea: the ship rocks on the waves', snow: 'snow, ice or winter: flakes fall over the frame',
  compass: 'a course or a bearing: the needle swings and settles', coins: 'money changes hands: coins drop on the desk',
  fire: 'burning or battle: flames on the desk', clock: 'a time or a deadline: the hands sweep',
  hourglass: 'days, weeks or months pass: the sand drains', candle: 'death, night or a vigil: a candle burns',
};
// when one beat names several things, the most specific one wins
export const PRIORITY = ['gunshot', 'train', 'ship', 'compass', 'coins', 'fire', 'snow', 'clock', 'hourglass', 'candle'];

const firstWord = (s) => String(s).split(/\s+/)[0].replace(/^[^\w']+|[^\w']+$/g, '');

// beat text -> candidate props, best first: [{kind, at, why, outAt?, spin?}]
export function suggestProps(beatText) {
  const text = String(beatText || '');
  const out = [];
  for (const kind of PRIORITY) {
    let best = null;
    for (const src of CUES[kind]) {
      const m = new RegExp(src, 'i').exec(text);
      if (m && (!best || m.index < best.index)) best = {index: m.index, word: m[0]};
    }
    if (!best) continue;
    const s = {kind, at: firstWord(best.word), why: `"${best.word}": ${WHY[kind]}`};
    if (kind === 'candle') {
      const d = DEATH.exec(text.slice(best.index + best.word.length));
      if (d && !DEATH.test(best.word)) { s.outAt = firstWord(d[0]); s.why += `, out on "${s.outAt}"`; }
    }
    if (kind === 'clock' && /\b(days|weeks|months|years)\b/i.test(text)) s.spin = true;
    out.push(s);
  }
  return out;
}

// the ready-to-paste doc.json block for a suggestion
export const propBlock = (s) => {
  const b = {type: 'prop', kind: s.kind, at: s.at};
  if (s.outAt) b.outAt = s.outAt;
  if (s.spin) b.spin = true;
  if (s.kind === 'compass') b.bearing = 200;
  return b;
};
