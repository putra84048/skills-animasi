# Engine API (engines/toon/engine.js, ENGINE_VERSION 1)

Scenes import from `../engine.js` (own helpers from `../models.js`). Units are metres, +y up, floor y = 0, characters face +z at `ry: 0` (toward the default camera side). Times are seconds of the video; inside a shot `S.at('word')` gives the time a spoken word starts. Everything is a pure function of time: any frame can be drawn first (never keep state between frames, never use `Math.random()`: use `rnd(seed)`).

Names: `catalog.md` (actors/poses/gestures/walks/cast/outfits/expressions/extras/lights/fx/info/places), `props.md` (props). Bodies/camera motion: `motion.md`.

## 1. Sizes to build with

| thing | size |
|---|---|
| grown-up (`regular` body) | 1.63 m to the top of the head; head centre (eyes) at ~1.37 m; head 0.49 m across |
| other bodies (`cast.js` BODY) | slim 1.74 m, strong 1.69, round 1.54, elder 1.53 (stooped), kid 1.13 (head centre ~0.88 m) |
| reach | the arm is 0.5 m from the shoulder (~1.05 m high): a hand reaches ~0.55 m from the body's centre |
| seats | chair .45, stool .48, armchair / sofa .49 (0.86 m deep), office chair .5, bar stool .78 |
| tables | coffee table .42, side table .59, desk / dining table .75, kitchen counter .92 |
| rooms | `S.room` default 7 x 6 x 3 m; the back wall is at z = `front - d` (= -4 by default) |

## 2. A scene file

Imports: `import { shot, loopShot, THREE, toonMat, outlineAll, E, seg } from '../engine.js';` plus own helpers from `'../models.js'`. `const F = 1/30` is one frame. `build(S)` returns named things (`{you, mug}`) the editor can click and crew agents can find.

- One shot per clause that starts a sentence (beats inside it for the other clauses: storyboard.md). Files hold one chapter each (~6-12 shots) and are listed in project.json `"scenes"` IN NARRATION ORDER.
- `// ---- N: title ----` right above each `shot(`: the editor and `list_shots` name the shot from it.
- `shot(def)` fields:

| field | meaning |
|---|---|
| `say` | the first 2-4 words of the clause, as spoken. The shot starts 0.1 s (3 frames) before them. Searched in order, after the previous shot's words: shots must be in narration order. A miss prints `say miss` (check_preview) and the shot lands 2 s after the previous one. |
| `t0` (or `at`) | an explicit start time instead of `say` (rare: a beat that starts mid-word) |
| `build(S)` | builds the shot once (set, props, characters + all their keys, camera, sfx); returns `st` |
| `update(st, t, S)` | optional, every frame: animate what `build` made (pure in t). `S.tick(fn)` does the same from inside build. |
| `trans` / `transDur` | how this shot comes IN (§3) / its length in seconds |
| `cam`, `on`, `frame` | the camera when build never calls `S.camera` (`cam` is a kind name: `'creep'`, `'push'` ...) |
| `grade` | a fixed grade object for the shot (§9); animated grades: `S.grade(fn)` |
| `dof: false` | depth of field off for the shot |
| `captions: false` | no captions during this shot (e.g. the words are on a sign anyway) |
| `name` | a title when there is no `// ----` comment |
| `camInside: false` | let the camera leave the `S.room` box (fly-throughs past a wall) |

- `loopShot({ say, trans })`: the last shot replays the OPENING shot (its build, update, camera, grade) on a clock that ends exactly on the opening's first frame, so the video loops. Its local time runs up to the opening's `t0` (usually 0): actions keyed after that never play, creep and pushes (which start at `S.t0`) stay parked: keep the loop clause short (≤ ~1.5 s) and let the dissolve into it carry the motion. The opening's `S.at()` calls are searched near the loop's words and print `cue miss` there: harmless; to silence them write `S.at('word', { near: S.t0 + 2 })` in the opening shot.
- Cues: `S.at('word')` = start of the word nearest the shot's `say` (prefix match: 'run' finds 'running'; several words `S.at('half an hour')` match in a row). Options `{ after: s }` (search from `say + s`, for a repeated word), `{ near: t }` (search near an absolute time), `{ which: 'e' }` (the END of the word). Outside a shot: `cue('word', nearTime, 's' | 'e')`. A word not found within 12 s prints `cue miss` and returns the search time. Compute cue times once in build (`const tHit = S.at('slam')`), never inside update.

## 3. Transitions (`trans` of the shot that comes in)

The transition is centred on the new shot's `t0` (3 frames before its first word): a 6-frame dissolve runs from 6 frames before the word to the word. Both shots are drawn and keep moving through it. Shot 1 defaults to `'cut'`, every other shot to `'dissolve'`.

| trans | frames | use |
|---|---|---|
| `dissolve` | 6 | cross-dissolve; every new sentence (default) |
| `match` | 7 | dissolve, YOU line shapes up: incoming feature same screen spot, similar size (frame with `place`/`frame`, render middle frame to compare) |
| `zoom` | 9 | A past the lens, B lands slightly big (+whoosh): end of fly-through/dive, zoom through an eye |
| `whip`/`whip-left`, `whip-right`, `whip-up`, `whip-down` | 12 | both slide with smear (+whoosh); `whip` picture moves left (camera pans right): next subject SAME set, never across places |
| `push` | 10 | new slides down from top, pushes old out: rare stacked list/lift down |
| `flash` | 4 | hard switch under white flash: lightning/camera flash/shock |
| `black` | 16 | dip through black: time skip, the one slow pause |
| `cut` | 0 | hard cut: only the five allowed cuts (storyboard.md §5) |

`transDur: 8 / 30` lengthens one (4-8 frames for dissolves; up to 11 for a slow change of place or night).

## 4. The S object (inside build)

| member | what |
|---|---|
| `S.t0`, `S.t1`, `S.dur` | the shot's start / end (the next shot's t0) / length |
| `S.scene`, `S.cam`, `S.def`, `S.THREE`, `S.C` (palette), `S.aspect`, `S.vert` | the three.js scene and camera, the shot def, helpers |
| `S.add(obj, ...)` | adds things you built (objects or actors) (a `userData.kind` or `pickRoot` makes them clickable and layout-checked) |
| `S.tick(fn)` | `fn(t, S)` every frame (animate doors, lamps, screens) |
| `S.at(word, o)` | the cue time of a word (§2) |
| `S.subject` | what check_layout keeps in frame and readable (set by `S.camera(..., { on })`; assign it yourself when the shot is about someone else) |
| `S.spots`, `S.placeName` | named spots of a place (`S.place`) |
| `S.bounds` | the room box (`S.room` sets it): the camera is clamped inside unless `camInside: false` |
| `S.rig` | the last light rig: `{ kind, key, fill, rim, hemi }` (THREE lights: animate `.intensity` / `.color` in a tick) |
| `S.props`, `S.actors` | what was added |
| `S.screen(p)` | `[x, y, inFront]` in frame pixels (1080 x 1920) of an actor (a point above its head), an object (its centre) or `[x, y, z]` |

## 5. Sets: room, floor, sky, light, fog, places

Full option lists and examples: Detail Files (`engine_api_sets.md`). Essentials:

- `S.room({w,d,h,front,wall,wallKind,floorKind,floor,ceiling,ceilingColor,skirt,dado,sides,ext})`: floor + back wall at z=`front-d` + side walls + ceiling + skirting; floor/sides/ceiling run `ext` m past the front so a pulled-back 9:16 camera never sees the void. Kinds: `wood|tiles|checker|carpet|concrete|plaster|wallpaper|grass|sand|asphalt|metal`. Sets `S.bounds`.
- `S.floor({size:[w,d]|r disc,kind,color,repeat,at,y,rough})`: ground plane. `S.sky(day|dusk|dawn|night|storm|space|underwater|interior|neon|[top,horizon],{sun,sunGlow,stars,starCount})`: sky dome (night/space add stars). `S.fog(color,near,far)`: haze.
- `S.light(rig,{key,ki,fill,fi,rim,ri,sky,gnd,hi,kd,at,shadowSize:6,shadows})`: rigs `studio|interior|day|sunset|night|bulb|neon|underwater|space|alarm` (style.md §4); default `studio` if none; calling twice adds a second rig (avoid double light). Raise `shadowSize` for big exteriors.
- `S.place(name,o)`: whole dressed place in one call (12-30 props, 3 depth layers, something always moving; no extra `S.room`/`S.light` on top). Everywhere options: `seed,mood(day|night|warm|cold|alarm|storm),era(modern|80s|90s|60s|1919|medieval),density(.5-1.5)`, wall/floor colours, `name/signs`, `maxLights` (4), plus place's own. Returns `{spots,cams,props,seats,tops,bounds,mood,era}`, merges spots into `S.spots`; places/aliases/spots in catalog.md § Places / `lib/places.js`. A place is a start, not the shot: dress it for the story and check stills — a re-aimed place cam (`{...P.cams.center,on:you,frame:'ms'}`) keeps its angle but foreground pieces can cover the face (check_layout does not see that).

## 6. Props: `S.prop`, `S.scatter`

Placement options are reserved (never a prop's own setting): `at:[x,z]|[x,y,z],y,ry,on,rel,scale,seed,shadow:false`. `on:prop` = that prop's `userData.top` height; without `rel:true`, `at` x,z are world coords (default `[0,0]` = world origin, not the table) and the table's rotation is ignored. All other options are the prop's own (`fill,text,open,lit,kind,w`...): search props.md by tag first (317 props). `S.scatter(kinds,[x0,z0,x1,z1],n,{seed,gap,avoid,scale,vary,ry})`.

`userData` you can read: `top,seat,grip{at,rot},footprint,solid,screen,light,door/doors,lid,hands,pivot,wheels,setLit(on),fireAt/lavaAt/exhaustAt/muzzleAt`. Wall pieces have their back at z=0: place at wall z+0.01 (`wall_clock` centred: +0.03). Opening parts: fridge `door.rotation.y=-1.85*k`, door prop `-1.75*k` (k=open 0..1), `wall_clock.userData.hands.minute.rotation.z`; build with `open:.001` for a built-but-shut inside. Own prop: Group of rounded meshes `toonMat(color,{rough,metal,emissive,ei})` + `outlineAll(group,'#2a1d17',w,1.2)` (w≈0.8% of size), `userData.kind`, `S.add`, plus `grip/top/seat` as needed.

## 7. Characters: `S.char`

`S.char(idOrSpec, opts)` — `id` is a cast id or this project's own character id (e.g. `'c_k3x9q2'`, engine v2), or a one-off spec object `{name,body,skin,hair,top,bottom,shoes}`. Full examples in Detail Files (12.1-12.4).

The project's OWN characters (engine v2): New project can make a random character, a random cast for the whole video, or one described in words; they are stored in project.json `settings.characters.custom` (`{ "c_k3x9q2": { name, role, body, skin, hair, top, bottom, shoes, hat, acc } }`) and `settings.characters.main` may name one of them. When the project has own characters, they ARE this video's cast: `S.char('main')` is "you", the others play the supporting roles by their id (their `role` says who they are), before any built-in cast id. Never redesign them in a scene: same look in every shot.

Colours are always 6-digit hex (`'#cc3333'`): the clothes painter and `shade()` read 6 digits; `'#c33'` comes out as a broken colour (`'#7f02NaN'`).

- Options: `at: [x, z]`, `ry` (radians, 0 = facing +z), `y` (standing on a raised floor), `face` (expression from the start), `pose` (starting pose), `outfit`, `scale` (the whole body), `look: { ... }`.
- `look` merges shallowly: `look: { top: { color } }` loses the top's `type`; always give the whole part. Parts: `body`, `skin` (`pale | light | warm | tan | brown | deep | white` or `'#hex'`), `hair: { type, color }`, `top: { type, color, color2, pattern, under, tie, badge, vest, trim, belt, collar }`, `bottom: { type, color }`, `shoes`, `boots`, `gloves`, `hat`, `hatColor`, `acc: [...]`, `limbs`, `face: { scale, y }` (move the face sprite down under a cap brim: `face: { y: -.06 }`). Types are listed at the top of `lib/cast.js`; the cast and outfits in catalog.md.
- The white-face palette: the project setting `characters.palette = 'white'` makes every head white; one character: `look: { skin: 'white' }`; keep one character's tone in a white project: `look: { palette: 'skin' }`.
- `S.char` returns an Actor: its timeline methods (walk, gesture, face, sit, take, throw ...) are in motion.md and catalog.md. Internals you may need: `a.toon.head` (the head group: attach things that ride the head), `a.toon.B` (body sizes: `B.head` radius, `B.leg`, `B.torso`, `B.arm`), `a.toon.height`, `a.head()` (head centre), `a.box()`, `a.home` (`{ x, z, ry, y }` where it stands).
- `S.add(actor)` order is update order: create a THROWER before the CATCHER (pitfall: the thrower otherwise pins the caught prop to the landing point). A character's LEFT hand is on its +x side (on screen right when it faces the camera): pick the hand on the prop's side and the one the camera sees.
- Sit timing (from worked example 12.3 in Detail Files): `sit()` moves home to the seat front, so call it first and walk to `you.home` afterwards. The sit starts 19 frames before the contact (dip, rise, descent; `quick: true`: 11 frames, no dip): the walk must end before that (arrive 24 frames before contact in the example). Chairs/stools use default `back`; armchairs/sofas (0.86 m deep) need `back: .45`.
- Throw timing (12.4): ~0.75 s of flight reads best (11 frames up, 11 down); `throw(ball, tThrow, { to: you })` ends in the catcher's hand at their catch time.

## 8. Effects (`S.fx`) and in-world information (`S.info`)

`S.fx(kind, o)` adds a pure-time effect and returns its group. Common options: `at: [x, y, z]` (or an object: its centre at build time), `area: [w, h, d]`, `count`, `size`, `color`, `seed`, `intensity`, `wind: [x, y, z]`, `t0` / `t1` (emitters start / stop; weather fades in / out), `t` (when a one-shot fires: default the shot start + 0.5 s), `times` / `every` (repeats), `sfx: false` (no automatic sound). Full kind table with defaults: Detail Files (`engine_api_fx.md`).

`S.info(kind, o)` builds an in-world information object (sign, poster, notice, document, screen, led, scoreboard, board, tag, price, mapTable, globe, satellite, bars, digits, grid, calendar, clock, gauge, thermometer, timer, speech, thought, checklist, newspaper, book, magnifier, label3d), places it and adds it. Every kind's options: catalog.md.
- Common: `at: [x, z]` (floor, or the kind's usual height for wall things) or `[x, y, z]`, `y`, `on`, `rx / ry / rz`, `scale`, `in: t` (pops in, ~full size ON that frame), `out: t`, `parent`, `add: false`, `outline: false`, `sfx: true` (its own sound on its event: a ding when a counter lands, pops for pins, clicks for marks).
- Origins: standing things at their base on the floor; wall things at their centre with the back on z = 0, facing +z (put them at the wall's z + 0.01).
- Cue rules (pass `S.at('word')`): counters, gauges, thermometers, clocks, calendars and timers LAND EXACTLY on their target at `t1` (never show it before); lights, scores, screen states and pops are ON at their cue; marks drawn by hand (ticks, highlights, board writing) START on their cue; travelling things (pins, stacked bars, route dots) TOUCH DOWN on their cue.
- Facts live here, never in 2D overlays. No verdict stamps or red plaques (banned).
- X-ray (`xrayScan`, 12.8): while the scan is on, the subject is a translucent shell and its face is not drawn. Put face beats before the scan or after it sweeps `back`. Inside objects read best slightly emissive.

## 9. Camera, focus, grade

`S.camera(kind, o)` sets the shot's camera (one per shot; the last call wins) and `S.subject = o.on`.

Framing/kind tables: Detail Files (`engine_api_camera.md`). Essentials: head size is measured against frame WIDTH in 9:16, head centre above the caption band. Object subject: frame width = 0.45/0.85/1.2/1.7/2.4/4.2/11/26 × object size (ecu…aerial), centred 45%. Point subject: a 0.6 m object there. Number `frame:3.4`: frame that many metres tall at the subject (heads 38%, objects centred).

Options on every kind except keys/fly (full list in `engine_api_camera.md`): `on,frame/from,to,side(+ toward subject's left),yaw(0=camera at +z),height,zoom,place[-1..1],offset,fov(34 ecu/cu, else 40; 60 corridors/arrivals, 22 tele two-shot),roll,lockAt,follow,creep(.06=6%/s max35%),drift,into(+intoAmt .42),react,end{...}`. A walking subject is followed by its floor path (never bob/hops); `static` never moves. Kinds: `creep` (default, 'ms', ~6%/s after 0.4s), `static` (≤2/short, <1s), `push` (log-zoom from→to), `move` (push + creep), `reveal/pull` (from→'ws', dur1.6, long settle), `pan` (re-aim 18f cubic-out), `orbit` (deg30 over dur), `crane` (height→height2 40), `track` (yaw90 for walker along z, yaw0 along x), `follow` (lag .12, mix .85), `keys` (absolute t/p/l/fov/roll), `fly` (path/look points, ease).

No `S.camera` call: `cam` (a kind name, default `creep`) on `on` / the first character, `frame` 'ms'. `keys` and `fly` have no creep, no `into`, no `react`: give them their own accelerating curve (`ease: 'inCubic'` into a transition).

Depth of field (on by default; the look sets its strength):
- Focus follows the camera subject. `S.focus(target,{at,dur:10/30,aperture})` racks to an actor's eyes/object/`[x,y,z]`/distance at `at`, in time order.
- `S.dof({ aperture: .12, radius: 16, amount: 1, on: false })`; `shot({ dof: false })`.

Grade and flashes:
- `S.grade({ ... })` or `S.grade(t => ({ ... }))`: `tint: [r, g, b]`, `lift: [r, g, b]`, `sat`, `bright`, `contrast`, `grey`, `fade` (to black), `vignette`, `bloom`, `threshold`, `flash`. Alarm wash on its word: `tint:[1+.35k,1-.25k,1-.25k]`, k ramping 4 frames (12.8). Whole-set light changes: use the light itself (`S.rig.key.color`, `S.light('alarm')`).
- `S.flash(at, dur = .3)`: a white flash (a camera flash, a lightning strike, the cover of a flash cut).

## 10. Overlays and sound

- `S.label('Text', { at: () => S.screen(obj), t0, t1, x, y })`: a white label with a leader line (at most ONE in a short, for the big reveal). `S.arrow({ from: [x, y] | fn, to: [x, y] | fn, t0, t1, color })`. `S.over({ draw(ctx, t, S), t0, t1, what })` a custom 2D overlay. Never panels, stamps or HUDs over a character shot.
- `S.sfx(type, t, { gain, pan, dur })` (also `sfx(...)`): a sound on a picture event. Types and rules: sound_design.md.

## 11. Captions, models.js, performance

Captions (engine-drawn from narration): 1-2 words (short function word glues to next, ≤15 chars), Inter 800 white/dark stroke, centred 70.5% height, on 3 frames before the word, instant swap, held till next (cleared after pause >0.7s), over everything incl. transitions. Band 66-76%: no face there (check_layout `caption`). Settings are the user's; `captions:false` per shot.

models.js: this project's reusable sets/corners/props/character specs (`export const GUS={...}` then `S.char(GUS)`). Import in scenes.

Performance (full list in Detail Files, `engine_api_sets.md`): every shot builds when first shown, so a heavy build stalls preview/export. Characters are dozens of outlined meshes (10-15 extras fine, 40 slow; far extras fewer/simpler); big machines/buildings are hundreds of meshes (1-2 per shot, scatter 10-20 not 200); `tree` ~65k tris at detail 1 (use .3-.5 unless close). Keep ~6 real lights per shot (point-light lamps, `fire`, `lightCone`, `explosion` each add one; far practicals `lit:false` or `userData.light.intensity=0`). Key-light shadows are a 2048 map over `shadowSize`×2 m — big exteriors need `shadowSize` 12-20.

Crowd extras (12.10): never blink, stay calm/still, act only on their beat; cascades turn heads a few frames apart.

## Detail Files

All in `~/workspace/custom-skills/boris-3d/pack/engine-skills/toon-shorts/references/`; open each with `muse.read` by full path.

- `engine_api_examples.md` — §12 worked examples verbatim: `kitchen(S)` helper; 12.1 walk/react, 12.2 reach/take, 12.3 sit, 12.4 throw/catch, 12.5 counter on spoken number, 12.6 reveal, 12.7 fly-through+zoom, 12.8 x-ray/alarm, 12.9 match eye→clock, 12.10 crowd cascade, 12.11 loop. Open for shot patterns.
- `engine_api_fx.md` — full `S.fx` kind table with defaults. Open when choosing an effect.
- `engine_api_camera.md` — framing tables, camera-kind table, full camera options (§9). Open when choosing framing/kind.
- `engine_api_sets.md` — full §§5-6 options/examples + performance. Open for sets/props/performance.
