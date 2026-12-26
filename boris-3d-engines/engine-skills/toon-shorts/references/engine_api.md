# Engine API (engines/toon/engine.js, ENGINE_VERSION 1)

Scenes import from `../engine.js` (own helpers `../models.js`). Metres, +y up, floor y=0, characters face +z at `ry:0`. Times are video seconds; `S.at('word')` = word start in-shot. Pure in time: any frame first — no state between frames, never `Math.random()` (use `rnd(seed)`).

Elsewhere: `catalog.md` (methods/poses/cast/outfits/rigs/fx/info/places), `props.md` (317 props), `motion.md`, `storyboard.md`, `sound_design.md`.

## 1. Sizes to build with

- Bodies: `regular` 1.63 m (eyes ~1.37, head 0.49 across); slim 1.74, strong 1.69, round 1.54, elder 1.53 stooped, kid 1.13 (eyes ~0.88). Reach: arm 0.5 m from shoulder (~1.05 high), hand ~0.55 m from centre.
- Seats: chair .45, stool .48, armchair/sofa .49 (0.86 deep), office .5, bar stool .78. Tables: coffee .42, side .59, desk/dining .75, kitchen counter .92.

## 2. A scene file

```js
import { shot, loopShot, THREE, toonMat, outlineAll, E, seg } from '../engine.js';
import { kitchen } from '../models.js';
const F = 1 / 30;                       // one frame

// ---- 3: you grab your coffee ----
shot({ say: 'You grab your coffee', build(S) {
  // set, props, characters, their timelines, camera, sound
  return { you, mug };                  // named things: the editor can click them, crew agents can find them
} });
```

- One shot per clause that starts a sentence (beats inside it for the other clauses: storyboard.md). Files hold one chapter each (~6–12 shots) and are listed in project.json `"scenes"` IN NARRATION ORDER.
- `// ---- N: title ----` right above each `shot(`: the editor and `list_shots` name the shot from it.
- `shot(def)` fields:

| field | meaning |
|---|---|
| `say` | first 2–4 words as spoken; shot starts 0.1 s (3 frames) before. Searched in order after the previous shot's words (narration order required). Miss prints `say miss`, shot lands 2 s later |
| `t0` (or `at`) | explicit start time instead of `say` (rare: a beat that starts mid-word) |
| `build(S)` | builds once (set, props, characters + keys, camera, sfx); returns `st` |
| `update(st, t, S)` | optional, every frame: animate what `build` made (pure in t). `S.tick(fn)` does the same from inside build |
| `trans` / `transDur` | how this shot comes IN (§3) / its length in seconds |
| `cam`, `on`, `frame` | camera when build never calls `S.camera` (`cam` is a kind name: `'creep'`, `'push'` …) |
| `grade` / `dof:false` / `captions:false` | fixed grade (§9) / DOF off / no captions this shot |
| `name` | title when there is no `// ----` comment |
| `camInside: false` | let the camera leave the `S.room` box (fly-throughs past a wall) |

- `loopShot({say,trans})`: last shot replays the OPENING shot ending exactly on its first frame. Local time runs only to the opening's `t0` (usually 0) — later actions never play, creep/push stay parked. Keep loop clause ≤~1.5 s; let the dissolve carry motion. Opening `S.at()` near loop words prints harmless `cue miss`; silence with `S.at('word', {near: S.t0+2})`.
- Cues: `S.at('word')` = start of word nearest `say` (prefix match; multiword matches in a row). Options `{after:s}` (from `say+s`), `{near:t}`, `{which:'e'}` (word END). Outside a shot: `cue(word, near, 's'|'e')`. Not found in 12 s: `cue miss`, returns search time. Compute once in build, never in update.

## 3. Transitions (`trans` of the shot that comes in)

Centred on the new shot's `t0` (3 frames before its first word): a 6-frame dissolve runs from 6 frames before the word to the word. Both shots are drawn and keep moving through it. Shot 1 defaults to `'cut'`, every other shot to `'dissolve'`.

`dissolve` 6f (default, every new sentence) · `match` 7f (line shapes up yourself) · `zoom` 9f (+whoosh; fly-through/dive/eye) · `whip`/`whip-left/right/up/down` 12f (slide+smear+whoosh; SAME set only) · `push` 10f (rare) · `flash` 4f (lightning/flash/shock) · `black` 16f (time skip) · `cut` 0f (only the five allowed cuts). Table: engine-api-tables.md, "Transitions".


`transDur: 8 / 30` lengthens one (4–8 frames for dissolves; up to 11 for a slow change of place or night).

## 4. The S object (inside build)

| member | what |
|---|---|
| `S.t0`, `S.t1`, `S.dur` | shot start / end (next shot's t0) / length |
| `S.scene`, `S.cam`, `S.def`, `S.THREE`, `S.C` (palette), `S.aspect`, `S.vert` | three.js scene/camera, shot def, helpers |
| `S.add(obj, ...)` | adds built objects/actors (`userData.kind`/`pickRoot` = clickable, layout-checked) |
| `S.tick(fn)` | `fn(t, S)` every frame (animate doors, lamps, screens) |
| `S.at(word, o)` | cue time of a word (§2) |
| `S.subject` | what check_layout keeps in frame/readable (set by `S.camera(...,{on})`; assign yourself otherwise) |
| `S.spots`, `S.placeName` | named spots of a place (`S.place`) |
| `S.bounds` | the room box (`S.room` sets it): camera clamped inside unless `camInside: false` |
| `S.rig` | last light rig `{ kind, key, fill, rim, hemi }` (THREE lights: animate `.intensity` / `.color` in a tick) |
| `S.props`, `S.actors` | what was added |
| `S.screen(p)` | `[x,y,inFront]` px (1080×1920): actor (above head), object (centre), or `[x,y,z]` |

## 5. Sets: room, floor, sky, light, fog, places

- `S.room({w,d,h,front,wall,wallKind,floorKind,floor,ceiling,ceilingColor,skirt,dado,sides,ext})` (defaults 7×6×3, front 2, ceiling/dado on, sides ±1): floor + back wall at z=`front-d` + side walls + ceiling + skirting; floor/sides/ceiling run `ext` (6) past the front so a pulled-back 9:16 camera never sees void. Kinds: `wood|tiles|checker|carpet|concrete|plaster|wallpaper|grass|sand|asphalt|metal`. Sets `S.bounds`.
- `S.floor({size:[30,30]|r, kind, color, repeat, at, y, rough})`: ground plane / sand disc.
- `S.sky('day|dusk|dawn|night|storm|space|underwater|interior|neon'|[top,horizon], {sun, sunGlow, stars, starCount})`: sky dome (night/space add stars).
- `S.light(rig, o)`: `studio|interior|day|sunset|night|bulb|neon|underwater|space|alarm` (moods: style.md §4). Options `{key,ki,fill,fi,rim,ri,sky,gnd,hi,kd:[x,y,z],at:[x,z],shadowSize:6,shadows}` (`kd`=key direction, `at`=shadow centre, `shadowSize`=half-width, raise for exteriors). No light = `studio`; calling twice = double rig, avoid.
- `S.fog(color, near, far)`: distance haze (exteriors: `S.fog('#cfe8f6', 40, 160)`).
- `S.place(name, o)`: whole dressed place in one call (floor/terrain, walls/sky, rig + practicals, 12–30 props in 3 depth layers, something moving; no extra `S.room`/`S.light`). Options: `seed`, `mood` (`day|night|warm|cold|alarm|storm`), `era` (`modern|80s|90s|60s|1919|medieval`), `density` (.5–1.5), colours, `name`/`signs`, `maxLights` 4, plus per-place. Returns `{ spots, cams, props, seats, tops, bounds, mood, era }` (spots `[x,z,ry]`, seats `{at,ry,y,prop}`) and merges spots into `S.spots`. Places/aliases/options/spots: catalog.md § Places (or header/`def(...)` in `lib/places.js`).

```js
const P = S.place('living-room', { seed: 2, mood: 'night', era: '90s' });
const you = S.char('main', { at: P.spots.center.slice(0, 2), ry: P.spots.center[2] });
S.prop('mug', { on: P.tops.table, at: [.2, 0], rel: true });   // dress it for THIS story
S.camera('creep', P.cams.wide);                                 // the place's own wide
```

A place is a start, not the shot: add the story's props, a joke sign, the light beat; check each camera. Re-aiming (`{ ...P.cams.center, on: you, frame: 'ms' }`) keeps its angle, but foreground pieces can cover the face — check_layout misses that, look at the still.

## 6. Props: `S.prop`, `S.scatter`

```js
const desk = S.prop('desk', { at: [0, -2.6], ry: 0 });
const mug  = S.prop('mug', { on: desk, at: [.3, -2.5], fill: 'coffee' });  // ON desk: at = absolute x,z
const lamp = S.prop('desk_lamp', { on: desk, at: [-.3, 0], rel: true });   // rel: at relative to desk
S.scatter(['rocks','bush','grass'], [x0,z0,x1,z1], 12, { seed:4, gap:.6, avoid:[[x,z,r]], scale:1, vary:.3, ry });
```

- Placement (reserved, never a prop setting): `at [x,z]|[x,y,z]`, `y`, `ry`, `on`, `rel`, `scale`, `seed`, `shadow:false`. `on` = prop's `userData.top` height; WITHOUT `rel` `at` is world coords (default `[0,0]` = origin, not table). Table rotation ignored: give x,z yourself.
- Everything else in the options is the prop's own (`fill`, `text`, `open`, `lit`, `kind`, `w` …): props.md lists them per prop. Search props.md by tag before building anything by hand.
- `userData` conventions (`top`, `seat`, `grip`, `screen`, `light`, `door`, `setLit`, `fireAt` …): see Detail Files, engine-api-tables.md.
- Wall pieces (door, window, picture_frame, mirror, calendar, wall_cabinet, towel): back at z=0, put at wall z+0.01 (`wall_clock` centred: +0.03).
- Opening props: `fridge.userData.door.rotation.y=-1.85k`, `door…=-1.75k`, `wall_clock.userData.hands.minute.rotation.z`. Build `open: .001` when inside must exist but look shut.
- Your own prop: Group of rounded meshes (`toonMat(color,{rough,metal,emissive,ei})`), `outlineAll(group,'#2a1d17',w,1.2)` (w≈0.8% of size), `userData.kind`, `S.add(group)`; add `grip/top/seat` if hands/props use it.

## 7. Characters: `S.char`

```js
const you = S.char('main', { at: [x, z], ry, face: 'happy', pose: 'hips' });  // main = "you"
const doc = S.char('mei', { at: [1, -1], ry: -.4, outfit: 'hazmat' });        // cast id + outfit
const kid = S.char('bo', { look: { top: { type: 'hoodie', color: '#cc3333' } } }); // look REPLACES whole parts
const gus = S.char({ name: 'Gus', body: 'round', skin: 'tan', hair: { type: 'curly', color: '#222222' },
  top: { type: 'tee', color: '#2f9c95' }, bottom: { type: 'pants', color: '#333344' }, shoes: '#222222' });  // one-off
const ava = S.char('c_k3x9q2', { at: [2, 0] });  // this project's own character (v2)
```

The project's OWN characters (engine v2; new projects can random-make a character/cast or describe one): stored in project.json `settings.characters.custom` (`c_k3x9q2: {name,role,body,skin,hair,top,bottom,shoes,hat,acc}`); `settings.characters.main` may name one. When present they ARE the cast: `S.char('main')` = "you", others by id (their `role` says who) before any built-in id. Never redesign them: same look every shot.

Colours are always 6-digit hex (`'#cc3333'`): the clothes painter and `shade()` read 6 digits; `'#c33'` comes out as a broken colour (`'#7f02NaN'`).

- Options: `at: [x, z]`, `ry` (radians, 0 = facing +z), `y` (standing on a raised floor), `face` (expression from the start), `pose` (starting pose), `outfit`, `scale` (the whole body), `look: { ... }`.
- `look` merges shallowly: `look: { top: { color } }` loses `type`; always give the whole part. Parts: `body`, `skin` (`pale|light|warm|tan|brown|deep|white` or `'#hex'`), `hair {type,color}`, `top {type,color,color2,pattern,under,tie,badge,vest,trim,belt,collar}`, `bottom {type,color}`, `shoes`, `boots`, `gloves`, `hat`, `hatColor`, `acc`, `limbs`, `face {scale,y}` (e.g. `y:-.06` under a cap brim). Types: top of `lib/cast.js`; cast/outfits: catalog.md.
- The white-face palette: project setting `characters.palette = 'white'` makes every head white; one character: `look: { skin: 'white' }`; keep one character's tone in a white project: `look: { palette: 'skin' }`.
- `S.char` returns an Actor (timeline methods: motion.md/catalog.md). Internals: `a.toon.head` (attach head-riding things), `a.toon.B` (`head` radius, `leg`, `torso`, `arm`), `a.toon.height`, `a.head()`, `a.box()`, `a.home {x,z,ry,y}`.
- `S.add(actor)` order is update order: create a THROWER before the CATCHER (otherwise the thrower pins the caught prop to the landing point).
- Hand rule: a character's LEFT hand is on its +x side (on screen right when it faces the camera). Pick the hand on the prop's side and the one the camera sees.
- Sit rule: `sit()` moves the character's home to the seat front — call it first, walk to `you.home` afterwards. The sit (dip, rise, descent) starts 19 frames before the contact (`quick: true`: 11 frames, no dip), so the walk must end before that. Armchairs and sofas (0.86 m deep) need `back: .45`; chairs and stools use the default.
- Extras never blink (no `blinks()`), stay calm and still, and never act unless the beat is theirs.

## 8. Effects (`S.fx`) and in-world information (`S.info`)

`S.fx(kind, o)` adds a pure-time effect and returns its group. Common options: `at` (an object = its centre at build), `area: [w, h, d]`, `count`, `size`, `color`, `seed`, `intensity`, `wind: [x, y, z]`, `t0` / `t1` (emitters start / stop; weather fades in / out), `t` (one-shot fire time; default shot start + 0.5 s), `times` / `every` (repeats), `sfx: false` (no automatic sound). Every kind and its defaults (`dust`, `rain`, `snow`, `confetti`, `smoke`, `fire`, `explosion`, `splash`, `sparkle`, `lightCone`, `godrays`, `water`, `clouds`, `lightning`, `trail`, `speedLines`, `xrayScan` …): see Detail Files, engine-api-tables.md.

During an `xrayScan` the subject is a translucent shell: its face is not drawn. Put face beats before the scan or after it sweeps `back`. Inside objects read best slightly emissive.

`S.info(kind, o)` builds/places/adds an in-world info object (sign, poster, screen, led, gauge, clock, calendar, speech, label3d …; full kind list + options: catalog.md).

- Common: `at: [x,z]` (floor / usual wall height) or `[x,y,z]`, `y`, `on`, `rx/ry/rz`, `scale`, `in: t` (~full size ON that frame), `out: t`, `parent`, `add/outline: false`, `sfx: true` (ding/pops/clicks on its event).
- Origins: standing things at their base on the floor; wall things at their centre with the back on z = 0, facing +z (put them at the wall's z + 0.01).
- Cue rules (pass `S.at('word')`): counters/gauges/thermometers/clocks/calendars/timers LAND EXACTLY on target at `t1` (never before); lights/scores/screen/pops ON at cue; hand marks START on cue; travelling pins/bars/dots TOUCH DOWN on cue.
- Facts live here, never in 2D overlays. No verdict stamps or red plaques (banned).

## 9. Camera, focus, grade

`S.camera(kind, o)` sets the shot's camera (one per shot; the last call wins) and `S.subject = o.on`.

Framings (`frame`): head size is measured against the frame WIDTH in 9:16, head centre always lands above the caption band. Percentages for `ecu … aerial`, and frame widths for object/point/number subjects: see Detail Files, engine-api-tables.md.

- Options on every kind (except keys / fly): `on`, `frame` (start; push/move also `from`), `to` (end), `side` (deg around subject from its facing; + = its left), `yaw` (absolute deg; 0 = camera at +z looking −z), `height` (deg above), `zoom` (× distance), `place: [x,y]` (subject in frame, −1..1; `[0,.15]` raises it), `offset: [x,y,z]` (metres added to look-at), `fov` (34 ecu/cu, else 40; 60 corridors/arrivals, 22 tele two-shot), `roll` (deg), `lockAt` (framing time; default shot start), `follow` (re-solve/frame; false: don't carry a walker), `creep` (.06 = 6%/s, max 35%), `drift` (1: sub-pixel wander keeping holds alive), `into` (true/seconds: cubic-in push peaking ON the cut; `intoAmt` .42), `react` (`t` or `[{at, amt:.3, frames:19}]`: sine-in push, settles back 15%), `end: {...}` (END framing only).
- A walking subject is followed by itself: the framing locked at `lockAt` slides with the subject's floor path (never its bob or hops). `static` never moves.

| kind | default behaviour |
|---|---|
| `creep` | default: `frame` ('ms'), ~6%/s after 0.4 s ease-in |
| `static` | still (≤2/short, <1 s each) |
| `push` | log-zoom `from` ('ms') → `to` ('cu'), `at`/`dur`/`ease 'inOutSine'` |
| `move` | push-like (to 'ws') + creep: any-direction reframe |
| `reveal`/`pull` | `from` → 'ws', `dur 1.6`, ease-in then long settle, `tilt` |
| `pan` | re-aim `on`→`toward` in 18f cubic-out at S.t0+0.4, `frame2` |
| `orbit` | `deg 30` over shot `dur` from `at`, inOutSine |
| `crane` | `height`→`height2` (40) over `dur`, `frame2` |
| `track` | alongside walker, re-solved/frame; `yaw` 90 for walker along z, 0 along x |
| `follow` | moving thing in frame, `lag .12`, `mix .85` |
| `keys` | absolute `[{t,p,l,fov,roll}]`, `ease 'inOutCubic'`, `focus` |
| `fly` | `path`/`look` point lists, `from`/`to`, `ease 'inOutSine'`, `fov`, `focus` |

No `S.camera` call: `cam` (kind name, default `creep`) on `on` / the first character, `frame` 'ms'. `keys` and `fly` have no creep, no `into`, no `react`: give them their own accelerating curve (`ease: 'inCubic'` into a transition).

Depth of field (on by default; the look sets its strength):

- Focus follows the camera subject. `S.focus(target, {at, dur:10/30, aperture})` racks to actor eyes/object/`[x,y,z]`/distance at `at`; call in time order. `S.dof({aperture:.12, radius:16, amount:1, on:false})`; `shot({dof:false})`.

Grade and flashes:

- `S.grade(obj | t=>obj)`: `tint/lift [r,g,b]`, `sat`, `bright`, `contrast`, `grey`, `fade`, `vignette`, `bloom`, `threshold`, `flash`. Alarm wash on its word: `tint:[1+.35k,1-.25k,1-.25k]`, k ramping 4 frames (§12.8 in examples file). Whole-set light changes: use the light (`S.rig.key.color`, own `S.light('alarm')` shot).
- `S.flash(at, dur = .3)`: a white flash (camera flash, lightning strike, cover of a flash cut).

## 10. Overlays and sound

- `S.label('Text', {at: () => S.screen(obj), t0, t1, x, y})`: white label + leader line (max ONE/short, big reveal). `S.arrow({from: [x,y]|fn, to: [x,y]|fn, t0, t1, color})`. `S.over({draw(ctx,t,S), t0, t1, what})` custom 2D. Never panels/stamps/HUDs over a character shot.
- `S.sfx(type, t, { gain, pan, dur })` (also `sfx(...)`): a sound on a picture event. Types and rules: sound_design.md.

## 11. Captions, models.js, performance

Captions (engine-drawn from narration): 1–2 words (short function word glues to next, ≤15 chars), Inter 800 white/dark stroke, centred 70.5% height, on 3 frames before the word, instant swap, held (cleared after pause >0.7 s), over everything incl. transitions. Band 66–76%: no face there (check_layout `caption`). Settings `captions.on/size/y/words/case:'upper'` are the user's; `captions:false` per shot.

models.js: reusable pieces — multi-shot set (`export function kitchen(S){...; return {counter, fridge}}`), dressed corner, recurring prop/character spec (`export const GUS={...}` then `S.char(GUS)`). Import in scenes.

Performance (every shot is built when first shown; a heavy build stalls the preview and the export):

- Character = dozens of meshes + outlines: 10–15 extras fine, 40 slow (far extras fewer/simpler). Big machines/buildings (`slot_machine`, `galleon`, `oil-rig`, `skyscraper`, `control_panel`): hundreds of meshes, 1–2/shot. `S.scatter` 10–20, not 200.
- `tree` ~65k tris at `detail:1`: use `.3-.5` unless close.
- Real lights cost on every surface: point-light lamps (`floor_lamp`, `desk_lamp`, `pendant_lamp`, `bulb`, `lightbulb`, `candle`, `camp-lantern`, `street-lamp` lit, `wall-torch`), `fire`, `lightCone`, `explosion` each add one. Keep ~6/shot; far practicals glow without lighting (`lit: false`, or `prop.userData.light.intensity = 0`).
- Shadows come from the key light (a 2048 map over `shadowSize` × 2 metres; `lightCone` and `fire` with `shadows` add their own): big exteriors need `shadowSize` 12–20 or the shadows stop at the edge of a small box.

## 12. Worked examples

Each example was rendered and passed check_layout as written — copy, then change set/words. Full code (kitchen helper + 12.1–12.11) in Detail Files.

## Detail Files

- `~/workspace/custom-skills/boris-3d-engines/engine-api-detail/engine-api-examples.md` — §12 verbatim: kitchen helper + 12.1–12.11 (walk/react, take, sit, throw/catch, counter, reveal, fly-through, x-ray, match, crowd, loop). Open with `muse.read` when building a shot by pattern.
- `~/workspace/custom-skills/boris-3d-engines/engine-api-detail/engine-api-tables.md` — full tables: `S.fx` kinds+defaults (§8), prop `userData` (§6), framing % + subject widths (§9), camera kinds (§9), transitions (§3). Open with `muse.read` for exact defaults/percentages.
