// The auto-director: adds Voggle's 2D motion (research/MOTION_GAP.md, T1-T13) to every shot, cued from the
// script's words. Story-agnostic: the rules below read only the words and what the story declares in
// short.json "motion" (cast poses, loop drawings, sprites, map/document pictures, a foreground cut-out).
// It never overrides the plan: a layer that already has swaps, a wobble or moves keeps them.
// Every auto event is marked auto: true and listed in out/DIRECTOR.md. Rules: references/motion.md.

const norm = (w) => w.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
const STOP = new Set('a an the and or but so of to in on at by for from with as is was were be been it its this that these those he she they them his her their there then than who whom which what when where while had has have do did does not no into out up over just very more most some all any each one two'.split(' '));
const NEG = new Set('no not nobody never none nothing wasnt didnt couldnt cant wont dont doesnt isnt nor neither'.split(' '));
const NUMW = new Set('two three four five six seven eight nine ten eleven twelve fifteen twenty thirty forty fifty hundred hundreds thousand thousands million dozens dozen'.split(' '));
// word families (prefixes); a word can be in several
const FAM = {
  dance: ['danc', 'spin', 'twirl', 'jig', 'whirl', 'hop'],
  neg: ['bann', 'refus', 'forb', 'reject', 'ruledout'],
  laugh: ['laugh', 'joke', 'funn', 'smil', 'happ', 'cheer', 'party', 'celebr', 'grin'],
  impact: ['drop', 'collaps', 'fell', 'fall', 'died', 'dying', 'dead', 'death', 'hit', 'crash', 'slam', 'bang', 'struck', 'kill', 'smash', 'faint'],
  move: ['walk', 'went', 'came', 'sent', 'step', 'ran', 'march', 'arriv', 'left', 'away', 'toward', 'travel', 'journey', 'fled', 'flee', 'rode', 'sail', 'dragg', 'took'],
  away: ['away', 'sent', 'left', 'gone', 'fled', 'flee', 'banish', 'exile'],
  fear: ['panic', 'fear', 'terrif', 'terror', 'scream', 'plague', 'curse', 'demon', 'devil', 'afraid', 'scared', 'scary', 'horr', 'madness'],
  work: ['work', 'built', 'build', 'hammer', 'made', 'construct', 'stage', 'dug', 'carv', 'forg'],
  money: ['paid', 'pay', 'money', 'coin', 'gold', 'cost', 'hire', 'hiring', 'wage', 'fortune', 'rich', 'cash', 'price', 'bribe'],
  music: ['music', 'musician', 'band', 'drum', 'fiddl', 'pipe', 'horn', 'play', 'song', 'sing', 'sang', 'tune'],
  talk: ['said', 'say', 'told', 'tell', 'ask', 'shout', 'yell', 'order', 'announc', 'declar', 'ruled', 'decid', 'explain', 'argu', 'claim', 'insist'],
  order: ['order', 'told', 'bann', 'ruled', 'command', 'forb', 'sent'],
  heat: ['heat', 'hot', 'sun', 'summer', 'fire', 'burn', 'overheat', 'blaz', 'sweat', 'fever', 'boil', 'flame'],
  dark: ['night', 'dark', 'dim', 'evening', 'midnight', 'shadow'],
  shock: ['shock', 'worst', 'dozens', 'hundreds', 'thousands', 'nearly', 'almost', 'really', 'actually', 'obvious', 'nobody'],
  think: ['think', 'thought', 'cure', 'obvious', 'explain', 'natural', 'disease', 'idea', 'decid', 'mind', 'reason', 'cause', 'theor', 'plan', 'realis'],
  death: ['died', 'dying', 'dead', 'death', 'kill', 'buried', 'grave', 'funeral'],
  write: ['wrote', 'writ', 'record', 'chronicl', 'account', 'letter', 'book', 'diary', 'note'],
  crowd: ['crowd', 'people', 'everybody', 'everyone', 'town', 'city', 'dozens', 'hundreds', 'musicians', 'dancers'],
};
const famsOf = (n) => {
  const out = [];
  for (const [k, pre] of Object.entries(FAM)) if (pre.some((p) => n.startsWith(p))) out.push(k);
  if (NEG.has(n)) out.push('neg');
  if (/^\d+$/.test(n) || NUMW.has(n)) out.push('number');
  return out;
};
// the face a word asks for (T1 face swap), with the drawn mouth it may bring (T12)
const FACE = [
  ['death', 'worried', 'wavy'], ['impact', 'shocked', 'o'], ['neg', 'sceptical', 'flat'], ['laugh', 'happy', 'laugh'], ['fear', 'worried', 'wavy'],
  ['order', 'angry', 'teeth'], ['number', 'surprised', 'o'], ['shock', 'surprised', 'o'], ['money', 'sly', null], ['think', 'sly', null],
  ['heat', 'worried', null], ['dark', 'sideeye', null], ['talk', 'surprised', null], ['music', 'happy', null], ['dance', 'deadpan', null],
];
const CYCLE = ['surprised', 'sceptical', 'sideeye', 'worried', 'sly', 'deadpan', 'bored', 'happy'];
// global spacing (seconds of the whole Short) that keeps each effect family inside Voggle's per-minute range
// (MOTION_GAP: swaps 11-17/min, wobbles 1.3-8.3, stretch + loops 0-5.4, foreground 0.7-3.4). Strong words may come sooner.
export const GAP = {change: 4.7, strongChange: 2.4, wobble: 12.5, strongWobble: 3.2, samePreset: 12, loop: 10, fg: 24};
const near = (list, t, gap) => list.some((c) => Math.abs(c - t) < gap);

export function direct(s0, ctx) {
  const {id, index, dur, words, images, short, auto, t0 = 0} = ctx;
  const s = JSON.parse(JSON.stringify(s0));
  const cfg = short.motion || {};
  const st = auto.state;
  st.cyc ??= 0; st.use ??= {}; st.lastFg ??= -99; st.amb ??= 0; st.lastFlap ??= -99; st.fgSide ??= 1; st.dance ??= 0;
  st.changes ??= []; st.wobs ??= []; st.presets ??= {}; st.loops ??= []; st.smear ??= 0;
  const note = [];
  const log = (t) => note.push(t);

  // words with families and a stress score: content words, numbers, names, long and slowly spoken words score high
  const W = words.map((w, i) => {
    const n = norm(w.w);
    let fams = famsOf(n);
    const prev = words.slice(Math.max(0, i - 2), i).map((x) => norm(x.w));
    const negated = !fams.includes('neg') && prev.some((x) => NEG.has(x) || x === 'nobody');
    if (negated) fams = fams.filter((f) => !['laugh', 'dance', 'move', 'impact'].includes(f));
    const cap = i > 0 && /^[A-Z]/.test(w.w) && n !== 'i';
    const content = !STOP.has(n) || fams.includes('neg') || fams.includes('number');
    let score = content ? 1 + Math.min(n.length, 10) / 5 + fams.length * 1.5 + (w.e - w.s) * 2 + (cap ? 1 : 0) + (fams.includes('number') ? 2.5 : 0) : 0;
    return {...w, n, fams, cap, score, i, negated};
  });
  const lastContent = [...W].reverse().find((w) => w.score > 0);
  if (lastContent) lastContent.score += 1;
  const has = (fam) => W.find((w) => w.fams.includes(fam));
  const cueOf = (w, off = 0) => +(w.s + off).toFixed(3);

  const layers = s.layers || [];
  const info = (L) => images[L.img] || {faces: []};
  const isScene = (L) => L.shadow === false && (L.h ?? 0) >= 1800;
  const isClose = (L) => (L.h ?? 0) >= 2500;
  const figures = layers.filter((L) => !L.prop && !L.fg && L.eyes !== 'none' && info(L).faces?.length && !info(L).video);
  const main = [...figures].sort((a, b) => (b.h ?? 0) - (a.h ?? 0))[0];
  const groupOf = (key) => Object.values(cfg.cast || {}).find((g) => key in g);
  const hasEvents = (L) => (L.swap?.length || L.expr?.length || L.moves?.length || L.enter || L.wobble || L.walk || L.loop || L.stretch || L.exit || L.mouths);
  const busy = new Map();   // layer -> times already holding a change
  for (const L of figures) busy.set(L, [...(L.swap || []), ...(L.expr || [])].map((e) => (typeof e.at === 'number' ? e.at : W.find((w) => w.n === norm(String(e.at).split(/[+#-]/)[0]))?.s ?? 0)));

  const abs = (t) => t0 + t;
  const fits = (tags, x) => tags.some((t) => (x.fams.includes(t) || x.n.startsWith(t)) && !x.negated);
  // a word that one of this character's other poses is tagged for (and the current pose isn't): T1's best cue
  const poseFor = (L, w, used) => {
    const group = groupOf(L.img);
    if (!group || isClose(L) || isScene(L) || (cfg.loops || {})[L.img]) return null;
    const cur = [...(L.swap || [])].reverse().find((x) => typeof x.at !== 'number' || x.at <= w.s)?.img || L.img;
    if (W.some((x) => fits(group[cur] || [], x))) return null;
    const c = Object.entries(group).filter(([k, tags]) => !used.has(k) && images[k] && fits(tags, w)).sort((a, b) => (st.use[a[0]] || 0) - (st.use[b[0]] || 0));
    return c.length ? c[0][0] : null;
  };
  // a gloomy shot (death, fear, impact, a negation) takes its face changes from the gloomy half of the cycle
  const gloomy = W.some((w) => w.fams.some((f) => ['death', 'fear', 'impact', 'neg'].includes(f))) || ['grey', 'red', 'cold', 'night'].includes(s.grade);
  const nextEyes = (cur) => { const pool = gloomy ? ['worried', 'surprised', 'sceptical', 'sideeye', 'shocked'] : CYCLE; let e; do { e = pool[st.cyc++ % pool.length]; } while (e === cur); return e; };
  for (const ts of busy.values()) st.changes.push(...ts.map(abs));
  // ---------- T1 pose / face swaps: 1-3 per figure shot on stressed words (first pose holds >= 0.4 s, gaps >= 0.3 s)
  const strongFams = ['impact', 'neg', 'laugh', 'shock', 'number', 'fear', 'death', 'order'];
  if (st.secondaryDone && st.secondaryDone !== id) st.secondaryDone = null;
  for (const L of figures) {
    const already = busy.get(L).length;
    const isMain = L === main;
    let want = dur >= 3.2 ? 3 : dur >= 2.3 ? 2 : dur >= 1.25 ? 1 : 0;
    const strong = W.some((w) => w.fams.some((f) => strongFams.includes(f)) && w.s >= 0.35);
    if (!want && strong && dur >= 0.9) want = 1;
    if (!isMain) want = strong && !st.secondaryDone ? Math.min(1, want) : 0;
    want -= already;
    if (want <= 0) continue;
    const taken = busy.get(L);
    const usedHere0 = new Set([L.img, ...(L.swap || []).map((x) => x.img)]);
    const picks = W.filter((w) => w.score > 0 && w.s >= Math.max(0.4, dur * 0.25) && w.s <= dur - 0.22)
      .map((w) => ({w, k: w.score + (poseFor(L, w, usedHere0) ? 4 : 0)})).sort((a, b) => b.k - a.k).map((x) => x.w);
    const chosen = [];
    for (const w of picks) {
      if (chosen.length >= want) break;
      if ([...taken, ...chosen.map((c) => c.s)].some((t) => Math.abs(t - w.s) < 0.3)) continue;
      const isStrong = w.fams.some((f) => strongFams.includes(f)) || !!poseFor(L, w, usedHere0);
      if (near(st.changes, abs(w.s), isStrong ? GAP.strongChange : GAP.change)) continue;
      chosen.push(w); st.changes.push(abs(w.s));
    }
    if (!isMain && chosen.length) st.secondaryDone = id;
    chosen.sort((a, b) => a.s - b.s);
    const group = groupOf(L.img);
    const usedHere = new Set([L.img, ...(L.swap || []).map((x) => x.img)]);
    let curPose = L.img;
    let curEyes = L.eyes || 'neutral';
    chosen.forEach((w, ci) => {
      // a pose swap when the story has a pose tagged for this word, or for the first change of a character with 3+ poses
      let pose = null;
      pose = poseFor(L, w, usedHere);
      const face = FACE.find(([fam]) => w.fams.includes(fam));
      let eyes = face ? face[1] : null;
      if (!eyes || eyes === curEyes) eyes = nextEyes(curEyes);
      if (pose) {
        L.swap = [...(L.swap || []), {at: cueOf(w), img: pose, auto: true, smear: st.smear++ % 2 === 0}];
        usedHere.add(pose); st.use[pose] = (st.use[pose] || 0) + 1; curPose = pose;
        log(`pose swap ${L.img} -> ${pose} on "${w.w}"${L.swap[L.swap.length - 1].smear ? ' (smear)' : ''}`);
      }
      L.expr = [...(L.expr || []), {at: cueOf(w), eyes, auto: true}];
      curEyes = eyes;
      if (!pose) log(`face swap ${L.img} -> ${eyes} on "${w.w}"`);
      // a drawn mouth comes with a strong face (Voggle: about 1 face shot in 4)
      if (face && face[2] && !L.mouth && (st.mouthN = (st.mouthN ?? -1) + 1) % 2 === 0) { L.mouths = [...(L.mouths || []), {at: cueOf(w), mouth: face[2], auto: true}]; log(`mouth ${face[2]} on "${w.w}"`); }
    });
  }

  // ---------- T2-T5 body motion: one per shot, chosen by the words
  const bodyTarget = main && !main.wobble && !main.walk && !main.loop && !main.stretch && !(main.moves || []).length ? main : null;
  const scene = layers.find((L) => isScene(L) && !info(L).video);
  const impact = has('impact'), neg = has('neg'), laugh = has('laugh'), fear = has('fear'), dance = has('dance'), move = has('move'), work = has('work'), music = has('music');
  const loopAlt = (L) => (cfg.loops || {})[L.img];
  const dust = cfg.sprites?.dust_puff ? 'dust_puff' : Object.keys(cfg.sprites || {}).find((k) => cfg.sprites[k].dust);
  let body = false;
  const wobOK = (preset, at, strong) => {
    const t = abs(typeof at === 'number' ? at : 0);
    if (near(st.wobs, t, strong ? GAP.strongWobble : GAP.wobble)) return false;
    if (preset !== 'settle' && st.presets[preset] != null && t - st.presets[preset] < GAP.samePreset) return false;
    return true;
  };
  const addWob = (L, preset, at, extra = {}) => { const t = abs(typeof at === 'number' ? at : 0); st.wobs.push(t); st.presets[preset] = t; L.wobble = [...(typeof L.wobble === 'string' ? [{preset: L.wobble}] : L.wobble || []), {preset, at, auto: true, ...extra}]; body = true; log(`wobble ${preset} on ${L.img}${at != null ? ` at ${typeof at === 'number' ? at.toFixed(2) + ' s' : at}` : ' (whole shot)'}`); };
  if (bodyTarget) {
    const L = bodyTarget;
    if (impact && impact.s < dur - 0.15 && wobOK('settle', impact.s, true)) {
      addWob(L, 'settle', cueOf(impact, 0.05));
      s.jolt = [...(s.jolt || []), {at: cueOf(impact), frames: 2, auto: true}];
      if (dust) s.fx = [...(s.fx || []), {type: 'puff', img: dust, at: cueOf(impact), x: L.x ?? 540, y: (L.y ?? 1900) - 40, size: Math.min(520, (L.h ?? 1200) * 0.35), auto: true}];
      log(`jolt + dust on "${impact.w}"`);
    } else if (neg && neg.s >= 0.25 && neg.s < dur - 0.3 && wobOK('shake', neg.s)) addWob(L, 'shake', cueOf(neg), {pivot: 'face'});
    else if (laugh && laugh.s < dur - 0.3 && wobOK('laugh', laugh.s, true)) addWob(L, 'laugh', cueOf(laugh));
    else if (fear && fear.s < dur - 0.3 && wobOK('panic', fear.s)) addWob(L, 'panic', cueOf(fear), {dur: Math.min(0.9, dur - fear.s)});
    else if ((dance || music || work) && loopAlt(L) && !near(st.loops, t0, GAP.loop)) {
      L.loop = {img: loopAlt(L), every: dance ? 0.15 : 0.2, auto: true}; body = true; st.loops.push(t0);
      log(`two-drawing loop ${L.img} <-> ${loopAlt(L)}`);
    } else if (dance && wobOK(st.dance % 2 ? 'hop' : 'rock', 0)) { addWob(L, st.dance++ % 2 ? 'hop' : 'rock', null); }
    else if (move && move.s < dur - 0.4 && !((move.fams.includes('away') || has('away')) && layers.some((x) => x.exit))) {
      // review s4: one leaver per shot (a plan exit plus a walk away left the key noun on an empty street)
      const away = move.fams.includes('away') || has('away');
      L.walk = [{at: cueOf(move), scale: away ? 0.62 : 1.1, dx: (L.x ?? 540) > 540 ? -0.05 : 0.05, dy: away ? -0.04 : 0.02, dur: Math.min(away ? 1.2 : 0.84, dur - move.s), auto: true}];
      body = true; log(`fake walk ${away ? 'away' : 'toward the camera'} from "${move.w}"`);
    } else if (music && wobOK('rockfeet', 0)) addWob(L, 'rockfeet', null);
  }
  // full scenes (crowds): the whole picture sways (Julius) and the lower part pulses (Mincemeat's leg stretch)
  if (scene && !scene.wobble && !scene.stretch && (dance || music || has('crowd') || impact) && !near(st.loops, t0, GAP.loop * 0.6)) {
    st.loops.push(t0);
    scene.wobble = [{preset: 'gentle', amt: 2.2, auto: true}];
    const ts = Math.max(0.15, (dance || music || has('crowd') || impact).s);
    scene.stretch = [{at: +ts.toFixed(3), region: [0.05, 0.62, 0.95, 0.98], sx: 1.0, sy: 1.06, dy: -0.01, dur: 0.22, count: Math.max(1, Math.floor((dur - ts) / 0.42)), every: 0.42, snap: 2, auto: true}];
    body = true; log(`scene sway + leg stretch pulses on ${scene.img}`);
  }
  // otherwise: idle life on every other figure shot (a sway, a step or a gentle rock)
  if (!body && bodyTarget && !hasEvents(bodyTarget) && dur > 1.0) {
    const p = ['sway', 'step', 'gentle'][st.amb % 3];
    if (wobOK(p, 0)) { st.amb++; addWob(bodyTarget, p, null, {amt: 0.7}); }
  }

  // ---------- T7-T10 sprites, prop layers and graphics named by the words (the story lists its sprites)
  let fxCount = 0;
  for (const [key, sp] of Object.entries(cfg.sprites || {})) {
    if (sp.dust || fxCount >= 2) continue;
    const w = W.find((x) => (sp.words || []).some((p) => x.n.startsWith(p)) && x.s <= dur - 0.25);
    if (!w) continue;
    const at = cueOf(w);
    if (sp.mode === 'prop' || sp.mode === 'drop') {
      const side = sp.from || ((main?.x ?? 540) > 540 ? 'left' : 'right');
      // review s4: a cross and a decree stopped in mid-air. A prop rests on something: a drop lands on the floor
      // (the main figure's feet line), a slide-in comes up from the frame bottom (held by someone off frame).
      // A hand prop (sp.hand) may float, because the hand holds it.
      const ph = sp.h ?? 420, floor = main?.y ?? 1900;
      const py = sp.hand ? (sp.y ?? 1350) : sp.mode === 'drop' ? Math.max(sp.y ?? 0, Math.min(floor, 1960)) : Math.max(sp.y ?? 0, 1920 + ph * 0.12);
      layers.push({img: key, prop: true, auto: true, eyes: 'none', bob: false, x: sp.x ?? (side === 'left' ? 330 : 750), y: py, h: ph, flip: !!sp.flip,
        enter: sp.mode === 'drop' ? 'drop' : side, enterAt: at, enterRot: sp.mode === 'drop' ? 0 : -8 * (side === 'left' ? -1 : 1), enterDur: sp.mode === 'drop' ? 0.17 : 0.4,
        moves: [{at: +(w.s + 0.45).toFixed(3), to: {rot: 0}, dur: 0.25}], wobble: sp.bob ? [{preset: sp.bob, at: +(w.s + 0.5).toFixed(3), auto: true}] : undefined, z: 9999});
      s.layers = layers;
      log(`prop layer ${key} ${sp.mode === 'drop' ? 'drops' : 'slides in from the ' + side} on "${w.w}"`);
      if (sp.mode === 'drop' && dust) s.fx = [...(s.fx || []), {type: 'puff', img: dust, at: +(w.s + 0.17).toFixed(3), x: sp.x ?? 540, y: (sp.y ?? 1350) - 10, size: 260, auto: true}];
    } else {
      const m = sp.mode || 'burst';
      const base = {type: m, img: key, at, size: sp.size ?? 150, count: sp.count, auto: true};
      // review s4: a tossed shoe was a quarter the size of the held ones and fell off frame like debris.
      // A toss is sized to the figure (at least 11 % of its height) and lands at its feet unless the story says where.
      if (m === 'toss') Object.assign(base, {size: Math.max(sp.size ?? 150, main ? (main.h ?? 1200) * 0.11 : 0), from: sp.from || [200, 1500],
        to: sp.to || (main ? [main.x ?? 540, Math.min(1800, (main.y ?? 1900) - 60)] : [860, 1300]), arc: sp.arc ?? 380, coin: !!sp.coin, dur: sp.dur ?? 0.6});
      else Object.assign(base, {x: sp.x ?? main?.x ?? 540, y: sp.y ?? (main ? (main.y ?? 1900) - (main.h ?? 1200) * 0.8 : 1250), speed: sp.speed, spread: sp.spread, coin: !!sp.coin, dur: Math.min(sp.dur ?? 2, Math.max(0.6, dur - w.s + 0.4))});
      s.fx = [...(s.fx || []), base];
      log(`sprite ${m} ${key} on "${w.w}"`);
    }
    fxCount++;
  }
  // maps get pins (one per place or number word) and a route line; documents get handwriting with a pen
  const kinds = cfg.kinds || {};
  const kindKey = [s.set, ...layers.map((L) => L.img)].find((k) => k && kinds[k]);
  if (kindKey && !(s.gfx || []).length) {
    const K = kinds[kindKey];
    if (K.kind === 'map') {
      const pins = K.pins || [[380, 1250], [700, 700]];
      const named = W.filter((w) => w.cap || w.fams.includes('number') || w.fams.includes('move'));
      const t0 = named[0] ? named[0].s : 0.1;
      s.gfx = [{type: 'pin', at: +t0.toFixed(3), x: pins[0][0], y: pins[0][1], auto: true},
        {type: 'route', at: +(t0 + 0.12).toFixed(3), from: pins[0], to: pins[1], dur: Math.min(1.2, Math.max(0.5, dur - t0 - 0.4)), auto: true},
        {type: 'pin', at: +Math.min(dur - 0.2, t0 + 0.15 + Math.min(1.2, Math.max(0.5, dur - t0 - 0.4))).toFixed(3), x: pins[1][0], y: pins[1][1], auto: true}];
      log('map: pin, route line, pin');
    } else if (K.kind === 'doc') {
      // one word: the shot's number or name if it has one, else its most stressed word
      const best = [...W].filter((w) => w.score > 0).sort((a, b) => (b.fams.includes('number') - a.fams.includes('number')) || (b.cap - a.cap) || (b.score - a.score))[0];
      const text = (K.text?.[id]) || (best ? best.w.replace(/[^\w'’-]/g, '') : '');
      s.gfx = [{type: 'write', at: +(Math.max(0.05, W[0].s)).toFixed(3), text, x: K.at?.[0] ?? 240, y: K.at?.[1] ?? 1220, size: K.size ?? 120, pen: cfg.pen, dur: Math.min(1.1, dur - 0.3), auto: true}];
      log(`document: handwriting "${text}" with the pen`);
    }
  }

  // ---------- T11 light, cued by the words (one per shot)
  if (!(s.light || []).length) {
    const dark = has('dark'), death = has('death'), heat = has('heat');
    if (dark) { s.light = [{type: 'dim', at: cueOf(dark), dur: 0.6, amt: 0.6, auto: true}]; log(`light: dim on "${dark.w}"`); }
    else if (death && !impact) { s.light = [{type: 'ramp', at: cueOf(death), dur: 0.35, to: 'grey', auto: true}, {type: 'dim', at: cueOf(death), dur: 0.35, amt: 0.8, auto: true}]; log(`light: grade ramp to grey on "${death.w}"`); }
    else if (heat) { s.light = [{type: 'glow', at: cueOf(heat), amt: 0.55, auto: true}]; log(`light: glow pulse on "${heat.w}"`); }
  }

  // ---------- T12 group mouth flaps: a crowd or a band "talking", one swap per word (~4/s), at most one shot in 20 s
  const flapper = layers.find((L) => isScene(L) && (info(L).faces?.length || 0) >= 3) || (figures.length >= 3 ? figures[0] : null);
  if (flapper && !flapper.mouths && (has('talk') || has('music') || has('crowd')) && t0 - st.lastFlap >= 30) {
    const ws = W.filter((w) => w.s >= 0.2 && w.s <= dur - 0.1);
    let last = -1, k = 0;
    flapper.mouths = [];
    for (const w of ws) if (w.s - last >= 0.24) { flapper.mouths.push({at: cueOf(w), mouth: k++ % 2 ? 'flat' : 'o', auto: true}); last = w.s; }
    if (flapper.mouths.length) { st.lastFlap = t0; log(`group mouth flap on ${flapper.img} (${flapper.mouths.length} swaps)`); } else delete flapper.mouths;
  }

  // ---------- foreground layer (parallax): every ~8 shots on a set with people, sides alternating
  // review s4: the foreground cut-out hid a collapse (s33) and an exit (s46), and a street peasant stood in a study.
  // So: never on a shot where a figure swaps, moves, walks, exits or falls; only on sets listed in motion.fgSets
  // (outdoor sets that suit the cut-out); never twice on the same set in a row.
  const fgBusy = layers.some((L) => !L.fg && (L.swap?.length || L.moves?.length || L.exit || L.walk || L.enter || L.loop || (L.wobble && JSON.stringify(L.wobble).includes('settle'))));
  const fgSetOK = !cfg.fgSets || cfg.fgSets.includes(s.set);
  if (cfg.fg && s.set && fgSetOK && !fgBusy && s.set !== st.lastFgSet && figures.length && !figures.some(isClose) && t0 - st.lastFg >= GAP.fg && images[cfg.fg]) {
    st.fgSide *= -1;
    layers.push({img: cfg.fg, fg: true, auto: true, eyes: 'none', bob: false, shadow: false, x: st.fgSide > 0 ? 930 : 150, y: 2080, h: 1150, flip: st.fgSide < 0});
    s.layers = layers; st.lastFg = t0; st.lastFgSet = s.set; log('foreground cut-out (parallax)');
  }

  // ---------- every shot has at least one in-picture event: a light pulse on an empty set, else a face change
  const any = layers.some(hasEvents) || (s.fx || []).length || (s.gfx || []).length || (s.light || []).length || (s.jolt || []).length;
  if (!any) {
    const top = [...W].filter((w) => w.score > 0 && w.s > 0.2 && w.s < dur - 0.2).sort((a, b) => b.score - a.score)[0];
    // rotate the fallback between families so no single rate overshoots: a face swap, an idle wobble, a mouth change
    let kind = [0, 2, 1, 2][(st.fb = (st.fb ?? -1) + 1) % 4];
    if (kind === 0 && top && near(st.changes, abs(top.s), GAP.change * 0.6)) kind = 2;
    const pw = main && W.filter((w) => w.s > 0.3 && w.s < dur - 0.2).find((w) => poseFor(main, w, new Set([main.img])));
    if (pw) {
      const pose = poseFor(main, pw, new Set([main.img]));
      main.swap = [{at: cueOf(pw), img: pose, auto: true, smear: st.smear++ % 2 === 0}]; st.use[pose] = (st.use[pose] || 0) + 1; st.changes.push(abs(pw.s));
      log(`fallback pose swap ${main.img} -> ${pose} on "${pw.w}"`);
    } else
    if (main && kind === 1 && !near(st.wobs, t0, GAP.wobble * 0.6)) { main.wobble = [{preset: ['gentle', 'sway', 'step'][st.amb++ % 3], amt: 0.7, auto: true}]; st.wobs.push(t0); log('fallback idle wobble'); }
    else if (top && main && kind === 2 && !main.mouth) { main.mouths = [{at: cueOf(top), mouth: top.fams.includes('neg') ? 'flat' : 'o', auto: true}]; log(`fallback mouth on "${top.w}"`); }
    else if (top && main) { main.expr = [{at: cueOf(top), eyes: nextEyes(main.eyes), auto: true}]; st.changes.push(abs(top.s)); log(`fallback face swap on "${top.w}"`); }
    else if (main && loopAlt(main)) { main.loop = {img: loopAlt(main), every: 0.2, auto: true}; st.loops.push(t0); log(`fallback two-drawing loop ${main.img} <-> ${loopAlt(main)}`); }
    else if (main) { main.wobble = [{preset: 'gentle', amt: 0.8, auto: true}]; st.wobs.push(t0); log('fallback idle wobble'); }
    else if (top) { s.light = [{type: 'glow', at: cueOf(top), amt: 0.35, auto: true}]; log(`fallback light pulse on "${top.w}"`); }
  }
  if (note.length) auto.log.push(`- **${id}** (${dur.toFixed(2)} s) "${s.say}": ${note.join('; ')}`);
  return s;
}
