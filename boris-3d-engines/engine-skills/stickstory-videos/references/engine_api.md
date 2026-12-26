# Engine API (templates/stickstory/engine.js, ENGINE_VERSION 3)

Scenes import from `../engine.js`; this video's own places/helpers from `../models.js`. Lab examples listed in detail (§17) rendered without errors and passed `check_layout`. Names to pick from: `catalog.md`. Bodies/camera motion: `motion.md`. What a picture must show: `storyboard.md`. Style: `style.md`. Sound types: `sound_design.md`.

This main file keeps the rules needed every shot. Exhaustive tables live in Detail Files (end) — open them with `muse.read` for the full call/option lists.

## 0. Conventions

- 2.5D cut-out theatre: flat vector cards at depth `z`, long-lens camera looking toward `-z`. Units metres, `+y` up, floor `y=0`, **bigger z = nearer camera**. People's plane `z=0`; room back wall `z=-3.5`; foreground `z=+1..+3` (blurs).
- Grown-up 1.70 m to top of head; head disc ~0.32 m (5.35 heads tall).
- Time is ABSOLUTE video seconds, never shot-relative. One frame `1/24` s (references animate 1 s at 24 fps; export 30 fps). Write `const F = 1/24` atop each scene file.
- Pure function of time: any frame drawable first. Never state between frames, never `Math.random()`, `Date.now()`, timers — use `rnd(seed)` and absolute times.
- Inside `build(S)`: `S.at('word')` = spoken-word start. Compute cue times once in `build`, never in `update`.

## 1. Scene file and `shot()`

```js
import { shot } from '../engine.js';
// import { abesShop } from '../models.js';
const F = 1 / 24;

// ---- 12: Mum comes home ----
shot({ say: 'Mum is home', build(S) {
  const P = S.place('kitchen', { mood: 'day' });
  const you = S.char('main', { sit: 'chair1' });
  const pip = S.char('pip', { sit: 'chair2', face: 'happy' });
  const mum = S.char('nora', { at: 'door', face: 'tired' });
  mum.walk('center', S.at('home'), { style: 'tired' });
  you.look(mum, S.at('home'));
  S.label('7:02 A.M. · HOME');
  S.camera('static', P.cam.full);
  S.sfx('door', S.at('Mum'));
  return { you, pip, mum };  // named things: editor-clickable, findable by crew agents
} });
```

- One shot per clause (storyboard.md). One file per chapter/crew part, `// ---- N: title ----` above each `shot(`, files in project.json `"scenes"` IN NARRATION ORDER.
- `shot(def)` fields: `say` = first 2–4 spoken words; cut lands **2 frames before** first word, searched in order after previous shot's words; a miss prints `say miss`, shot lands 2 s after previous. `t0`/`at` = exact start (repeated phrase, wordless beat). `build(S)` builds once, returns `st`. `update(st,t,S)` optional per-frame (pure in t); `S.tick(fn)` same from build. `trans`,`transDur` = incoming transition (§4). `cam`,`on`,`frame` = camera if build never calls `S.camera`. `scope:true` = 2.33:1 letterbox this shot (bars ease in 4 f, out 5). `hud:false` hides persistent HUD. `grade` = fixed grade object (§12); animated: `S.grade(t=>({...}))`. `dof:false` no depth of field. `letterbox:false` no bars (never in references). `captions:false` no burned captions (off by default here). `dark:true`/`plain:true` = deliberate dark/one-colour frame (check_layout skips). `name` = title when no `// ----` comment.

## 2. Cues

- `S.at('word')` = start of word nearest shot's `say` (prefix match: `'run'` finds `'running'`; multi-word matches in a row). Options: `{after:s}`, `{near:t}`, `{which:'e'}` (word END). Not found within 20 s: `cue miss` (check_preview), returns search time.
- Outside a shot: `import { cue } from '../engine.js'; cue('word', nearTime, 's'|'e')`.
- Actor methods accept number, word string (`a.wave('hello')`), or `{word,near,after}`. Overlays/info take `at:number|'word'` or `word:'word'`. **Effects (`S.fx`, `S.impact`, `S.freeze`, `S.skill`) take numbers only** — write `S.at('word')`.

## 3. Shot length and cuts

Engine makes each shot last until next shot's `t0`. Cut = 2 frames before `say` words (inside references' 0–12 frame lead; storyboard.md §3). Wordless beats (`(beat Ns)`): no words — give shot `t0` inside silence (previous word end +~0.25 s, then every 1.7–3.4 s in beat).

## 4. Transitions (`trans` of incoming shot)

`cut` default 0 f (93% of references) · `dissolve` 12 f linear crossfade centred on cut (time/place jump, re-angle; 3–6/video) · `quick` 4 f (rapid inserts) · `flash` hard cut ~1.9× bright, decays ~10 f (realisation/impact/reset) · `whiteout` outgoing ramps white 10 f, 2 white, cut, 11 f decay (life reset/big jump, after `S.fx('reset')`) · `black` 16 f through black (act break/end card) · `match` 12 f dissolve, you line shapes up (rare) · `whip*`/`zoom`/`push` 10/9/10 f — NOT in references, don't use. Split screens are their own shot (`S.split`, §10/detail).

## 5. Places (core)

`const P = S.place('kitchen',{mood:'night'})` → `{spots,cam,doors,bounds,rim,rimDir,bg,shadows,group,family,mood}`. 44 places (catalog.md §1 options/spots/cams). Every place: `mood` (day|dusk|evening|night|candle|alarm|violet|blue|memory|dim; own default), `seed`, `colors:{key:'#hex'}`. Friendly names work (`'living room'`,`'call center'`,`'bus stop'`,`'school'`).

- Horizon rule: outdoors pick place whose horizon shows at your framing. Eye-level sports ground = `field` (`{mood:'night',view:'goal'}`), never `stadium` (high-angle card; medium in front = flat green wall, video 02).
- Place sets rim light (`S.rim`,`S.rimDir`) for later people, background colour, and props' mood (`S.mood`).
- `P.spots`/`S.spots`/`S.spot(name)`: `{x,y,z,kind:'stand'|'seat'|'bed'|'door'|'counter'|'table'|'surface',facing,seatY,topY}`. Use NAME: `S.char('main',{at:'door'})`, `a.walk('chair1')`, `S.prop('mug',{at:'table'})` (table/counter spot = on top).
- `P.cam.wide` (whole room; standing feet ~82% frame, floor line ~73%), `P.cam.full` (wider establishing), plus place's own (`table`,`bed`,`desk`,`board`,…); stage places also `close`. Each `{on:[x,y,z],frame:{h}}`: `S.camera('static',P.cam.table)`.
- `P.doors.door.open(t,dur)`/`.close(t)`.
- Families: **room** (frontal box, ceiling band, plank floor, muted, no contact shadows; exteriors `shadows:true`) and **stage** (flat side-on, one strong hue, near-black furniture, dust motes) — style.md §3.
- `S.backdrop('#3a4152')` or `S.backdrop({like:'kitchen',mood:'night',bokeh:true,window:true,dark:true})` for close-ups. `S.tabletop('wood'|'tiles'|'desk'|'sheet'|'cloth'|'marble'|'concrete',{mood,light:'left'|'right'|'top'})` top-down inserts (spots `center,left,right,top,bottom,topLeft…`; frame `P.cam.top`/`close`).
- Place reused across shots/parts with this story's changes = function in models.js (§15).

Full place/spot/cam detail: Detail Files → places-props-camera.md.

## 6. People: `S.char(id,o)` → Actor (core)

```js
const you = S.char('main', { at:'door', facing:'3q-right', face:'tired' });
const pip = S.char('pip', { sit:'chair2', face:'happy' });
const mum = S.char('nora', { at:[-.6,.3], facing:'right' });
```

IDs: `'main'`=`'hero'` (project main; default blue-hoodie `you`) · project custom id · cast id (`'pip','nora','hal','krane'…`, catalog.md §2: 32+4 tints) · `'id@age'` (`adult,teen,kid,small,elder`) · look object `{base:'hal',outfit:{color:'#7a4fc0'}}` or whole look · any other name = stable random look for that name.

Key options: `at`, `facing` (`3q-right` default), `sit`+`posture`, `feet`, `cast/sling`, `lie`, `pose`, `face`, `idle` (`still/sway/breathe`), `free:true` (moves under freeze), `scale`, `rim`, `headScale` (1.3 in ecu/cu/mcu), `extra:true`, `name,seed` — full values in detail.

Timeline rules (pitfalls that recur):
- Every call SCHEDULES at absolute time; nothing "now". Calls chain/return actor. Omitted `at` = after actor's previous BODY action; `a.wait(.5)` moves cursor, `a.then(t)` sets it.
- Arm layers apply in time order: **later-starting wins**. Hold starting at shot start + sip starting BEFORE it = no sip. Start every action at/after `S.t0`. Times outside `[S.t0,S.t1]` are off screen.
- Land gesture 2–5 f BEFORE stressed word (`S.at('word')-3*F`); face swaps ON word. Gesture/pose/hug/point whose release STARTS in last 6 f is held through cut by engine — release ≥7 f before `S.t1` or let it run to cut (`toCut:false` keeps late release).
- **Only in-story dialogue moves a mouth.** Narrator-told "you" never lip-syncs; hero mouth only on `[You]` lines. `a.say(...)` for `[Name]` lines.
- `tired` face (purple under-eye) rare (~5/29 min): real exhaustion only, never default.

Moving/postures/arms/face/holding calls (`walk…fall`, `sit/stand/kneel…`, `gesture/pose/point…`, `face/look…/blink`, `hold/sip…/eat`): full tables in detail. Remember: cut in seated (on-screen sit only if clause IS sitting, `flop`); stool feet auto (rung/tuck); grips rigid, from prop kind.

Two people: `hug`/group hug (heads side-by-side ≤12% overlap), `shake`, `highFive`, `holdHands`, `handOnShoulder`, `push`, `catch`, `carry` (adult=shoulder, child=arms), `drag` — full rules detail. Never carry adult with hold/pose. Frozen carried by free hero stay where put.

Cast/sling: cast is part of arm (rig.js), shows all framings/inserts, rests on body in bed. `sling:true`: forearm across chest all shot, holds/one-handed gestures without `side` go to other hand. Whole stretch: define look once in models.js (`ABE_HURT`), name in storyboard cast table with time range. Never lay white card over arm (video 02: missing in close-ups/inserts).

Crowds: `S.crowd({n,x,z,mood,facing,at,to,look|looks,…})` → Actor[]; faceless default, own phase, leave hero gap/behind.

Full §6 tables: Detail Files → people.md.

## 7. Props (core)

`S.prop(name,o)`: 156+aliases (catalog.md §6). `at` floor/wall/spot, `on` another prop, `scale/facing/mood/style/color/seed/detail/rot/lying` + catalog options. `S.dress` several; `S.topOf/seatOf/lieOf/gripOf`. Seat/bed props double as `sit`/`lie` targets. Screens: `screen:'text'|{ui:…}`.

Full §7: Detail Files → places-props-camera.md.

## 8. Camera (core)

`S.camera('auto',{on:you,frame:'ms'})` default (static close-ups, 3% nudge wider). Framings by head size in 2.0:1 picture: `ecu` 1.22 heads/head-top 9% · `cu` 2.7 (head 0.37 pic)/26% · `mcu` 3.6/28% · `ms` 4.76 (0.21)/31% · `mls/ls(full)` 6.3/7.6, 34/36% · `ws/vws/ews` 10/14/22 · `{h:metres}`. Lens follows framing (wider FOV close so room behind stays wide-size, blurred); close-ups head 1.3×; blur grows closer automatically.

Kinds: `auto,static,nudge,nudgeOut,push/pull,pushBig/threat,stepPush,punch,crash,pullReveal,pushInto/zoomThrough,truck,follow,pan,linearPan,tilt,keys` — timings/options in detail. `crane/rack/whip` don't exist (warns→auto). Never roll/shake.

Focus auto on subject. `S.focus(target,{at,dur,aperture})` rack (rare in references). `S.dof({aperture,amount,on:false})` overrides blur. Foreground blur pieces = cards z+1..+3.

Full §8 framing/kind/option tables: Detail Files → places-props-camera.md.

## 9. Overlays & HUD (core rules)

2D overlays on top; common `at/word/until/pos/dx/dy` (word starts 2 f before; no timing = from cut). Calls: `label,pill,options,counter,plusminus/icon,tag,stat,timer,ring,clock,elapsed,checklist,warning,typed` — themes/options in detail. `S.stamp` BANNED.

- **One element per corner:** TL label OR `+`; TR checklist OR countdown OR `-`; BR lives counter OR clock; BL later-caption OR stat. Pills top/bottom-centre, never over face (`covered` check). Overlays kept inside picture (past letterbox bar = moved back); `row` stacks DOWN from top, UP from bottom.
- **One look per running device, whole video** (decided in storyboard SHARED, drawn by HUD models.js): never `S.timer` one part + `S.stat` next + homemade ring third (video 01 frozen-minute changed look 3× between crew parts).
- Counts start at their time: `{from,to,word}` starts ON word (presets: money 20 f ease-out, counter 37 f, attempts 73 f). To LAND on spoken number start its length earlier.

HUD (whole video, models.js): `UI.hud([{kind:'counter',label:'LIVES',value:[[20,63],['four',64]],from:20,to:26,near:22},{kind:'icon',sign:'+',from:15.92,to:19.92}])`. Kinds `counter,label,icon,checklist,timer,ring,clock`; words resolve near `near` (default `from`); `hud:false` shot hides it. Frozen-minute ring example (real-time + held story-time ranges, never overlap) in detail.

Full §9/§9.1 tables: Detail Files → overlays-info-fx.md.

## 10. Full-frame graphics: `S.info(kind,o)` (core)

Boards (whole-shot picture, 1920×1080 design px): `number,terminal,chart,worldmap,citygrid,floorplan,building,network,diagram` + paper kinds without `pos` (`document,note,calendar,card,phone,sign`). In-set (`pos:[x,y,z],width,rot`): `document,note,calendar,card,statbox,phone,sign`. Over picture: `title,news,cctv` (+`endcard` own picture). Element timing like overlays; text fades 4–5 f, lines draw 8–12 f. `S.tour(board,[{at,x,y,h,ease}])` camera tour (x,y design px, h px tall); `number` board pushes in by itself (`push:false` stops). `S.split(left,right,{at:.46,slide:{word,keep,frames:8}})` torn-divider panels, each `(S2)=>{…;return{kind:'static',on,frame}}`; stand panel people at different `x`.

Full §10: Detail Files → overlays-info-fx.md (per-kind options also catalog.md §7).

## 11. Effects: `S.fx(kind,o)` (core)

32 kinds (catalog.md §8): fields (`dust rain drops snow confetti bokeh streaks speedLines shower camFlashes bubbles water`), bursts (`impact sparks shards crack zap electric fireworks smoke steam ripple glint sparkles aura`), light (`lightShaft flicker siren screenGlow reset`), story (`freeze skill`). Common: `at,until|dur` NUMBERS, `area|around`, `from/to` point/actor(`{actor,part,side}`)/object/`t=>point`, `z,density,color,seed`. Default shot start→end; fields fill view 3 depths, stay put when camera moves. `S.impact(at,where,{burst,flash})` 3 f white lift+disc/rays/ring. `S.freeze({at,until,from,ring,restart,keep})` returns `fz` (`fz.frozen(t)`, `fz.time(t)` world clock — drive own frozen things with it). `S.skill(A,B,{at,dur:1.2})`.

- **Inside frozen minute keeps FULL colour:** every `{free:true}` char (+held) and every hand insert (`S.hand`/`userData.kind='hand'`). `keep:[…]` names them, `keep:false` greys all. Character joining minute must be `free:true` in EVERY shot of it.
- Restraint: no glitch, no RGB split, no lens flare, no camera shake.

Full §11: Detail Files → overlays-info-fx.md.

## 12. Grade, flashes, scope

`S.grade({sat,bright,contrast,grey,tint:[r,g,b],lift:[r,g,b],vignette,fade,bloom,threshold})` or `t=>({...})`; `shot({grade})`. Flashback/memory look = place mood `'memory'`, not grade. `S.flash(at,dur=10/24)` ~1.9× lift decays, no cut. `S.scope(from,until)` or `shot({scope:true})` 2.33:1 bars (budget 0–12 stretches, 1–7 s/video).

## 13. Hand inserts (core — one call each)

32% of reference shots are inserts. **ONE call `S.hand(prop|null,o)`** builds whole insert (glove hand in sleeve, prop in hand/on surface, blurred backdrop or top-down tabletop, reference framing, 4 f ease-out entry/10 f exit) → `{hand,prop,frameH,rest}`. Use for every insert (video 01 hand-built inserts: hands ~25% picture vs references ~55–60%, sleeves across frame).

Options in detail (`pose,side,who,from,enter,leave,close/open,surface,screen,size,backdrop,cast/sling…`). Two hands meeting = ONE call each below, never two cards on one spot.

- Handshake close-up ONE call: `S.handshake(a,b,{pump,at,enter,leave,from:'right',backdrop,mood,size,frameH})` = `S.hand(null,{who:a,shake:b,…})` → `{near,far,hands,frameH,rest}`. (Video 02 layered cards: both thumbs up in V.)
- Holding/fist-bump/pinky ONE call each: `S.handhold(a,b,o)` (a on top/takes; `at` slide-in+close, `squeeze`, `up:true`), `S.fistBump(a,b,o)` (knuckles on `at`, pop+sound), `S.pinkyPromise(a,b,o)` (hook on `at`, `pump`). Also via `S.handshake(a,b,{kind:'hold'|'bump'|'pinky'})`.
- Low-level `RIG.Hand(...)` card only when `S.hand` can't do it; top-down: frame THING (`{h:.3}`), not whole table. Wide/medium keep plain nub hand; glove only inserts + phone-at-ear CU.

Full §13 incl. low-level card: Detail Files → hands-shape-models.md.

## 14. Shape kit (core)

From `../engine.js`: `rrect,rect,ellipse,circle,ring,capsule,poly,stroke,bez,path,gradient,glow,softShadow,text,stack,group,recolor,box2,mat`. Shape options `{at:[x,y,z],rot,anchor,opacity,order,name}`. Shared geometry/materials: never dispose, never recolour shared material (`mat(color,{unique:true})` if animated). Flat fills, second face 0.84×, edge lines 0.77×, tiny highlights, no black outlines. Add `S.add(obj)`; animate `S.tick(t=>…)` or `obj.userData.update=(t,S)=>…`.

## 15. models.js — this video's places/helpers (core)

Place used in several shots/parts lives ONCE here so every framing shows same set. Keep `HERO` + imports (`THREE,UI`); scenes `import { abesShop } from '../models.js'`. Own cards take colours via `S.tone('#hex')` (graded by place mood like library sets; `S.tone('!#ffe2a6')` = as-is, lit things). Fixed `'#hex'` stays day-bright at night (video 01 hospital). Animals: `S.prop('dog',{pose:'jump',frisbee:true})`, `S.prop('bird',{pose:'fly',at:[x,y,z]})`.

## 16. Sound (core)

`S.sfx(type,t,{gain,pan,dur})` on visible event only: `S.sfx('door',S.at('Mum'))`, `S.sfx('riser',S.at('pause')-1.4,{dur:1.4})`. Types: sound_design.md.

## Detail Files

- `~/workspace/custom-skills/boris-3d-engines/engine-api-detail/people.md` — full §6 Actor tables (char options, timeline, moving, postures/stools, arms, head/face, holding, two-person contact, cast/sling, crowds). Open with `muse.read` when animating people beyond basics.
- `~/workspace/custom-skills/boris-3d-engines/engine-api-detail/places-props-camera.md` — full §5 places/spots/cams, §7 props/screens, §8 framings/camera kinds/focus tables. Open with `muse.read` when placing sets/props or choosing framing/camera move.
- `~/workspace/custom-skills/boris-3d-engines/engine-api-detail/overlays-info-fx.md` — full §9 overlay calls/themes, §9.1 HUD kinds + frozen-minute ring, §10 `S.info`/`S.tour`/`S.split`, §11 all 32 fx + freeze/skill, §12 grade/flash/scope. Open with `muse.read` when adding overlays, graphics boards, effects, or grades.
- `~/workspace/custom-skills/boris-3d-engines/engine-api-detail/hands-shape-models.md` — full §13 hand inserts incl. low-level `RIG.Hand`, §14 shape kit, §15 models.js/`S.tone`, §16 sound, §17 lab examples that ran (2026-10-23, re-run clean). Open with `muse.read` for inserts, custom cards, models.js places, sound cues, or example provenance.
- Existing references in `engine-skills/stickstory-videos/references/`: `catalog.md` (names/options indexes), `motion.md`, `storyboard.md`, `style.md`, `sound_design.md`; per-item catalog detail in `references/detail/places.md`, `references/detail/props.md`, `references/detail/cast-poses-faces.md`, `references/detail/info-fx.md` (engine registries read 2026-10-23; engine wins on disagreement).
