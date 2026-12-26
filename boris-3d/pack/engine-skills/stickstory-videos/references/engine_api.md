# Engine API (templates/stickstory/engine.js, ENGINE_VERSION 3)

Scenes import from `../engine.js` (and this video's own places/helpers from `../models.js`). Names: `catalog.md`. Body/camera movement: `motion.md`. What a picture must show: `storyboard.md`. Every pattern below comes from a lab shot that rendered clean — the proven-example list is in Detail Files.

## 0. Conventions

- 2.5D cut-out theatre: flat vector cards at a depth `z`, long-lens camera looking toward `-z`. Metres, `+y` up, floor `y=0`, **bigger z = nearer camera**. People's plane `z=0`; room back wall `z=-3.5`; foreground `z=+1..+3` (blurs).
- Adult 1.70 m to top of head; head disc ~0.32 m (5.35 heads tall).
- Time is ABSOLUTE video time in seconds, never shot-relative. One frame `1/24` s (references animate at 24 fps; export 30 fps). Write `const F = 1/24` atop each scene file.
- Everything is a pure function of time: any frame can be drawn first. No state between frames, no `Math.random()`/`Date.now()`/timers — use seeded `rnd(seed)` and absolute times.
- Inside `build(S)`, `S.at('word')` is when the spoken word starts. Compute cue times once in build, never in update.

## 1. Scene file and `shot()`

```js
import { shot } from '../engine.js';
const F = 1 / 24;
// ---- 12: Mum comes home ----
shot({ say: 'Mum is home', build(S) {
  const P = S.place('kitchen', { mood: 'day' });
  const you = S.char('main', { sit: 'chair1' });
  const mum = S.char('nora', { at: 'door', face: 'tired' });
  mum.walk('center', S.at('home'), { style: 'tired' });
  you.look(mum, S.at('home'));
  S.label('7:02 A.M. · HOME');
  S.camera('static', P.cam.full);
  S.sfx('door', S.at('Mum'));
  return { you, mum };   // named things: editor-clickable, findable by crew agents
} });
```

- One shot per clause (storyboard.md); one file per chapter/crew part; `// ---- N: title ----` above each `shot(`; files in project.json `"scenes"` IN NARRATION ORDER.
- `shot(def)` fields: `say` (first 2–4 spoken words; cut lands **2 frames before** the first word; searched in order after the previous shot's words; a miss prints `say miss`, shot lands 2 s later) · `t0`/`at` (exact start instead of `say`) · `build(S)` (build once, return `st`) · `update(st,t,S)` optional per-frame (or `S.tick(fn)` in build) · `trans`/`transDur` (§4) · `cam`/`on`/`frame` (camera if build never calls `S.camera`) · `scope: true` (2.33:1 letterbox) · `hud: false` (hide persistent HUD) · `grade` (fixed grade object) · `dof: false` · `letterbox: false` (never in references) · `captions: false` (default off) · `dark: true`/`plain: true` (check_layout skips) · `name` (title without a `// ----` comment).

## 2. Cues

- `S.at('word')`: start of word nearest the shot's `say` (prefix match; `'half an hour'` matches in a row). Options `{ after: s }`, `{ near: t }`, `{ which: 'e' }` (word END). Not found within 20 s: prints `cue miss`, returns search time.
- Outside a shot: `import { cue } from '../engine.js'; cue('word', nearTime, 's'|'e')`.
- Actor methods accept a number, a word string (`a.wave('hello')`), or `{ word, near, after }`. Overlays/graphics take `at: number|'word'` or `word:`. **Effects (`S.fx`, `S.impact`, `S.freeze`, `S.skill`) take numbers only** — write `S.at('word')`.

## 3. Shot length and cuts

Engine makes each shot last until the next shot's `t0`. Cut sits 2 frames before the `say` words. Wordless beats (`(beat Ns)`) have no words: give the shot `t0` inside the silence (previous word's end + ~0.25 s, then every 1.7–3.4 s).

## 4. Transitions (`trans` of the shot coming IN)

`cut` default (0 f, ~93% of references) · `dissolve` 12 f (time/place jump, re-angle; 3–6 per video) · `quick` 4 f · `flash` (hard cut ~1.9× bright, decays ~10 f) · `whiteout` (outgoing ramps white 10 f, 2 white, cut, 11 f decay; after `S.fx('reset')`) · `black` 16 f (act break) · `match` 12 f (line shapes up yourself) · `whip`/`zoom`/`push`: NOT in references, don't. Split screen is its own shot (§10).

## 5. Places

```js
const P = S.place('kitchen', { mood: 'night' });  // -> { spots, cam, doors, bounds, rim, rimDir, bg, shadows, group, family, mood }
S.camera('static', P.cam.wide);
```

- `S.place(name, o)`: whole dressed set (44 places, catalog.md §1). Every place takes `mood` (day|dusk|evening|night|candle|alarm|violet|blue|memory|dim), `seed`, `colors: { key: '#hex' }`. Friendly names work (`'living room'`, `'bus stop'`). **Pitfall:** eye-level sports ground is `field` (`{ mood:'night', view:'goal' }`), never `stadium` (high-angle card; a medium in front is a flat green wall).
- Place hands its rim-light colour/direction to people built after it (`S.rim`, `S.rimDir`); props take the set mood (`S.mood`).
- `P.spots`/`S.spots`/`S.spot(name)`: named marks `{x,y,z,kind,facing,seatY,topY}`. Use the NAME: `S.char('main',{at:'door'})`, `a.walk('chair1')`, `S.prop('mug',{at:'table'})` (table/counter spot puts prop on top).
- Cameras: `P.cam.wide` (whole room; feet ~82% of frame), `P.cam.full` (wider establishing), plus place's own (`table`, `bed`, `desk`, `board`, stage places also `close`). Each is `{ on:[x,y,z], frame:{h} }`.
- `P.doors.door.open(t,dur)`/`.close(t)`. Two families: **room** (frontal box, muted, no contact shadows; exteriors `shadows:true`) and **stage** (flat side-on, one strong hue, near-black furniture, dust motes) — style.md §3.
- Plain backgrounds: `S.backdrop('#3a4152')` or `S.backdrop({like:'kitchen',mood:'night',bokeh:true,window:true,dark:true})`. `S.tabletop('wood'|'tiles'|'desk'|'sheet'|'cloth'|'marble'|'concrete',{mood,light})` for top-down inserts.
- A place reused across shots/parts with this story's changes = a function in models.js (§14).

## 6. People: `S.char(id, o)` → Actor

```js
const you = S.char('main', { at:'door', facing:'3q-right', face:'tired' });
const pip = S.char('pip', { sit:'chair2', face:'happy' });
```

Ids: `'main'`/`'hero'` (project main) · project custom id · cast id (`'pip'`,`'nora'`,`'hal'`,… 32+4 tints, catalog.md §2) · `'id@age'` (`'rae@kid'`; adult/teen/kid/small/elder) · look object `{base:'hal',outfit:{color:'#7a4fc0'}}` or whole look · any other name (stable random look). Key options: `at` (spot/`[x,z]`/`[x,y,z]`), `facing`, `sit`+`posture`+`feet` (start seated — references never show sit-down), `cast`/`sling` (below, Contact and injury), `lie`, `pose`, `face`, `idle` (`still` most common/`sway`/`breathe`), `free:true`, `scale`, `rim`, `headScale`, `extra:true`, `name`, `seed`. Full options table and every actor method (moving, postures incl. stool feet, arms, head/face, holding, two-person contact, crowds): Detail Files → actor.

### Timeline rules (keep in mind every shot)
- Every call SCHEDULES at an absolute time; calls chain. `at` omitted = right after this actor's previous BODY action; `a.wait(.5)`/`a.then(t)` move that cursor.
- Arm actions are layers in time order: **later-starting wins**. A hold starting at shot start hides an earlier-starting sip. Start every action at/after `S.t0`.
- Land gestures 2–5 frames BEFORE the stressed word; face swaps ON the word. A gesture whose release would start in the last 6 frames is held through the cut by the engine — release ≥7 frames before `S.t1` or let it run to the cut.
- **Only in-story dialogue moves a mouth.** Narrator-told "you" never lip-syncs; hero mouth moves only on `[You]` lines. `tired` face is rare (~5 in 29 min) — real exhaustion only.

### Contact and injury (principles; exact calls in Detail Files)
- Two-person contact is exact and layering is handled. Hug: heads stay side by side (step aside until overlap ≤12% of a head) so wides/mediums/close-ups all show two faces. Shake close-up is `S.handshake` (§13), not `a.shake`. Never carry an adult with a hold/pose (old chest carry lifted adults over the carrier's head); use `a.carry` (adult over shoulder, child at chest).
- Cast/sling: `cast:'L'|'R'` is part of the arm in every framing/insert; `sling:true` keeps forearm across chest and routes holds/gestures to the other hand. For a story stretch, define the look once in models.js and name its time range in the storyboard cast table. Never lay a white card over an arm (it vanishes in close-ups/inserts).

## 7. Props

```js
const table = S.prop('table', { at:[0,-.4], variant:'kitchen' });
S.prop('mug', { on: table, x:.3, steam:true });
S.dress([['plant',{at:[2.2,-3.2]}],['lamp',{on:table,x:-.5}]]);
```

`S.prop(name,o)` (156 props + aliases, catalog.md §6): `at` spot/`[x,z]`/`[x,y,z]` (wall things hang by ORIGIN in their catalog line), `on: prop|'name'` + `x|u, dy, dz`, `scale`, `facing:-1`, `mood`, `style`, `color`, `seed`, `detail:'high'`, `rot`, `lying:true`, plus catalog options. Helpers: `S.topOf`, `S.seatOf`, `S.lieOf`, `S.gripOf`. Seat prop = seat (`{sit:chair}`); bed prop = bed (`{lie:bed}`). Screens (`phone/tablet/laptop/monitor/tv`): `screen:'text'|{ui:'call'|'chat'|'bank'|…}`. Full-frame phone is `S.info('phone',…)` (§10).

## 8. Camera

```js
S.camera('auto', { on: you, frame:'ms' });       // default: static CU, 3% nudge wider
S.camera('static', { on: [0,1.15,.3], frame:{h:2.2} });
```

Framings by head size in 2.0:1 picture: `ecu` 1.22 heads (head top 9%) · `cu` 2.7 (26%) · `mcu` 3.6 (28%) · `ms` 4.76 (31%) · `mls`/`ls` 6.3/7.6 (34/36%) · `ws`/`vws`/`ews` 10/14/22 · `{h: metres}`. Lens follows framing; close-ups draw head 1.3×; blur grows closer. Options on every kind: `on`, `frame`, `x` (-.5..5), `y`, `zoom`, `side`, `height`, `at`, `dur`, `amount`, `ease`. **Never roll, never shake** (impact = flash, §11); `'crane'/'rack'/'whip'` don't exist (unknown kind warns, uses `auto`). Focus is automatic; `S.focus`/`S.dof` override (rare). Full camera-kinds table (nudge/push/punch/truck/pan/keys…): Detail Files → camera/overlays/fx.

## 9. Overlays and persistent HUD

Overlays are 2D, crisp, on top: `S.label`, `S.pill`, `S.options`, `S.counter`, `S.stat`, `S.timer`, `S.ring`, `S.checklist`, `S.tag`, `S.clock`, `S.elapsed`, `S.warning`, `S.typed`, `S.plusminus`. All take `at`/`word`/`until`/`pos` (design px of 1920×1080, an actor, or `[x,y,z]`). `S.stamp` is BANNED.

- **One element per corner:** top-left label or `+`; top-right checklist or countdown or `-`; bottom-right counter or clock; bottom-left "later" caption or stat. Pills top/bottom-centre, never over a face.
- **One look per running device** for the whole video (seconds/lives/money), decided in storyboard SHARED decisions, drawn by HUD in models.js — never timer in one part, stat in next, homemade ring in third.
- Counts START on their word (`{from,to,word}`); to LAND on the spoken number, start it its length earlier (e.g. `at: S.at('seventy',{which:'e'}) - 20/24, preset:'money'`).

HUD (models.js): `UI.hud([{kind:'counter',label:'LIVES',value:…,from,to}, {kind:'icon',sign:'+',from,to}])` — kinds `counter/label/icon/checklist/timer/ring/clock`; `hud:false` shot hides it. Full overlay table + HUD example (frozen-minute ring): Detail Files.

## 10. Full-frame graphics: `S.info(kind, o)`

Three sorts (catalog.md §7): **boards** (whole-shot picture in 1920×1080 design px: `number, terminal, chart, worldmap, citygrid, floorplan, building, network, diagram`, paper kinds without `pos`) · **in the set** (`pos:[x,y,z], width, rot`: `document, note, calendar, card, statbox, phone, sign`) · **over the picture** (`title, news, cctv`, plus `endcard`).

```js
S.info('number', { value:{from:0,to:70,at:S.at('seventy',{which:'e'})-20/24,preset:'money'}, style:'red', label:'BEATS A MINUTE' });
S.title(['WHAT IF YOU COULD','PAUSE THE WORLD?'], { word:'pause' });
S.endcard({ lines:['WHAT WOULD YOU DO','WITH 60 SECONDS?'], cast:['main','pip','nora'] });
```

Board elements take `at`/`word` like overlays. `S.tour(board,[{at,x,y,h,ease}…])` tours a board in design px. `S.split(left,right,{at,slide})`: two panels, each `(S2)=>{…; return {kind:'static',on,frame}}`; stand the two panels' people at different `x`.

## 11. Effects: `S.fx(kind, o)`

```js
S.freeze({ at:S.at('stopped'), from: you });
S.impact(S.at('breaks'), [.8,1.6,-2.9], { burst:'shards' });
S.fx('confetti', { at:S.at('cheers') });
```

32 kinds (fields/bursts/light/story, catalog.md §8 — full list in Detail Files). Common: `at`, `until|dur` (NUMBERS), `area`/`around`, `from`/`to`, `z`, `density`, `color`, `seed`. **Frozen-minute colour rule:** everyone inside keeps FULL colour — every `{free:true}` character (and what they hold) and every hand insert stays in real colours while the world greys. A character joining the minute must be `free:true` in EVERY shot of it (`keep:[…]` names them; `keep:false` greys all). Restraint: no glitch, RGB split, lens flare, or camera shake.

## 12. Grade, flash, scope

`S.grade({sat,bright,contrast,grey,tint,lift,vignette,fade,bloom,threshold})` or `S.grade(t=>({...}))`; fixed via `shot({grade})`. Flashback look = place mood `'memory'`, not a grade. `S.flash(at, dur=10/24)` lifts ~1.9× without a cut. `S.scope(from,until)` or `shot({scope:true})`: 2.33:1 bars, budget 0–12 stretches of 1–7 s per video.

## 13. Hand inserts

**ONE call: `S.hand(prop|null, o)`** builds the whole insert (glove hand in sleeve, prop, backdrop/tabletop, framing, 4 f entry/10 f exit) and returns `{hand,prop,frameH,rest}`. Use it for every insert — hands at ~55–60% of picture in references; hand-built cards came out ~25% with sleeves not crossing the frame.

```js
shot({ say:'You close your', build(S){ S.hand(null,{pose:'flat',backdrop:'busstop',mood:'night',close:'fist'}); S.freeze({at:S.at('fist')}); } });
shot({ say:'Mum is calling', build(S){ S.hand('phone',{screen:{ui:'call',name:'MUM'}}); } });
shot({ say:'You shake it', build(S){ const h=S.handshake('main','hal',{backdrop:'stage',mood:'day',pump:'shake'}); S.fx('glint',{at:S.at('shake'),from:h.rest}); } });
shot({ say:'Bump it', build(S){ S.fistBump('main','hal',{at:'bump',backdrop:'field',mood:'day'}); } });
```

Handshake / handhold / fist bump / pinky promise close-ups are **ONE call each** (`S.handshake`, `S.handhold`, `S.fistBump`, `S.pinkyPromise`, or `S.hand(null,{who,shake,kind})`) — never two `S.hand` cards on one spot (two thumbs in a V, ~10 fingers). Top-down: frame the THING (`P.cam.top` shows whole table, phone is a speck). Wide/medium keep plain nub hand; glove only for inserts/phone-at-ear. Full options, the four two-hand tables, and low-level `RIG.Hand`: Detail Files → hands/shapes.

## 14. Shape kit, models.js, sound

- Own cards from `../engine.js`: `rrect, rect, ellipse, circle, ring, capsule, poly, stroke, bez, path, gradient, glow, softShadow, text, stack, group, recolor, box2, mat` (+ `S.add`, `S.tick`). Never dispose shared geometry/materials; `mat(color,{unique:true})` to animate one. Full list/options: Detail Files.
- **models.js:** a place reused across shots/parts lives ONCE there, scene files import it; keep `HERO` and imports (`import { THREE, UI } from './engine.js'`):
  ```js
  export function abesShop(S, o = {}) {
    const P = S.place('cafe', { kind:'shop', name:"ABE'S", mood: o.mood ?? 'day' });
    const cans = S.prop('box', { at:[1.4,.4], variant:'crate' });
    return { ...P, spots: P.spots, cans };
  }
  ```
  Own cards take colours via `S.tone('#hex')` (graded by place mood; `'!#hex'` = as-is) — a fixed `'#hex'` stays day-bright at night. Animals: `S.prop('dog',{pose:'jump',frisbee:true})`, `S.prop('bird',{pose:'fly',at:[x,y,z]})`.
- **Sound:** `S.sfx(type, t, {gain,pan,dur})` on a visible event only — `S.sfx('door', S.at('Mum'))`, `S.sfx('blip', S.at('seventy'))`, `S.sfx('boom', S.at('pause'))`, `S.sfx('riser', S.at('pause')-1.4, {dur:1.4})`; types in sound_design.md.

## Detail Files

- `~/workspace/custom-skills/boris-3d/detail/engine-api-actor.md` — §6 full tables: `S.char` options, moving, postures/stools, arms/gestures, head/face, holding, two-person contact, cast/sling detail, crowds. Open with `muse.read` before calling a specific actor method.
- `~/workspace/custom-skills/boris-3d/detail/engine-api-camera-overlays-fx.md` — §8 camera kinds table, §9 overlay calls table + HUD example, §10–§12 detail (info kinds, all 32 fx kinds/options, freeze clock). Open when choosing a camera move, overlay, HUD kind, or fx.
- `~/workspace/custom-skills/boris-3d/detail/engine-api-hands-shapes.md` — §13 `S.hand` options, handshake/handhold/fistBump/pinkyPromise tables, low-level `RIG.Hand`; §14 shape-kit list. Open for any hand insert or custom card.
- `~/workspace/custom-skills/boris-3d/detail/engine-api-examples.md` — §17 proven lab examples (2026-10-23, re-run clean). Open to find the working example file for a pattern.
