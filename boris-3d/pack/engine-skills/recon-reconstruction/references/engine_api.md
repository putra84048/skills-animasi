# Reconstruction engine API (engine.js, models.js, lib/)

Scenes in scenes/*.js import `../engine.js`, `../models.js`, `../lib/*.js`. Metres, y up. Frame 1920×1080@30fps (1080×1920 when `settings.format` is `vertical`, v14+: use `FW`, `FH`). All modules except engine.js optional.

## A scene file
```js
import { shot, cue, THREE, E, ease, lerp, tag, timecard, chapter, place, photo, footage, source, big, sfx, C, MAT } from '../engine.js';
import { cast, POSE, mesh, box, particles, hash, walkAt } from '../models.js';
import { setup, model, hitAlong } from '../lib/library.js';
import { terrainMesh, riverWater, ll, heightAt } from '../lib/world.js';
import { figure } from '../lib/figures.js';         // the people (section "Figures", references/characters.md)

await setup({                       // only in the FIRST scene file, and only what the film uses
  region: 'tacoma',                 // assets/map/tacoma (scripts/region.py)
  models: { lm: 'assets/models/apollo_lm.glb' },
  textures: { moon: 'assets/models/moon.jpg', 'moonDisp@data': 'assets/models/moon_disp.jpg' },   // TEXTURES.moon
  images: { opening: 'assets/opening.jpg' },          // IMG.opening (web_image also adds to project.json images)
  sequences: [['fall', 120, 'assets/footage/fall']],  // assets/footage/fall/001.jpg..120.jpg -> footage('fall_f', 120, ...)
});

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const T2 = cue('Locals', 8.4);                         // the word's start time in the voice (near = rough time)
// ---- 1. the Narrows from above ----                  // this comment names the shot in the editor
shot({ t0: 0, trans: 'cut', build(S) {
  S.studio({ floor: false, near: .02, far: 200, fog: [9, 13], area: 12, key: [-14, 26, 9] });
  S.sky('#c8d1d9', '#e4e4df');
  S.scene.add(terrainMesh({ unit: 'km', vScale: 2.5, res: 512 }));
  S.camera([{ t: 0, p: [3.5, 11, 9.5], l: [0, 0, -.6], fov: 38 }, { t: T2, p: [1.6, 3.6, 3.4], l: [0, .05, 0], fov: 38 }]);
  S.over(chapter('Reconstruction · 7 November 1940', 'The Tacoma Narrows Bridge', { t0: .3, t1: 4.2 }));
  S.over(place(V(0, .16, 0), 'THE NARROWS', { t0: 5 }));
  S.over(source('Relief: AWS Terrain Tiles · coastline © OpenStreetMap contributors (ODbL)', { t0: 2 }));
} });
```

## Shots
- `shot({ t0, trans: 'cut' | 'dissolve', name?, build(S) -> st, update?(st, t, S) })`. A shot runs until the next shot's t0. 'dissolve' dips through the studio grey; it never cross-dissolves two 3D scenes.
- `S.studio({ near, far, fog: [near, far], key: [x,y,z], target, area, soft, keyI, floor, floorY, interior, lamps: [[x,y,z,intensity]], shadowFar })` sets up the seamless grey room. Depth range fits scale: interiors near .02-.1, far 40-120; km maps near .02, far 200; metre exteriors near 1-2, far up to 16000. `floor: false` with its own ground; `interior: true` = soft light from inside; `area` = shadow-box half-size, keep just big enough.
- `S.sky(top, horizon, ground?)`: the gradient behind everything.
- `S.camera([{ t, p, l, fov }])`: eased moves between keys, with absolute times. For a camera that follows something, set `S.cam` / `S.look` inside `S.tick(t => ...)` after the subject has moved.
- `S.tick(t => ...)` runs every frame: animation goes here, and everything is a pure function of t (no state carried between frames).
- `S.post = { ao: radius (default .5), dof: null | { focus, aperture, maxblur }, bloom: 0 }`. Keep DOF subtle and only on close shots.
- `S.followKey(pos)` moves the shadow box with a moving subject (texel-snapped, so shadows never swim).
- `S.proj(v3) -> [x, y, ok]` gives screen pixels for overlays; ok = false when the point is behind the camera.
- The RECONSTRUCTION corner badge is OFF unless the user's Look turns it on (`settings.badge: true`, Look > Corner tag, engine v20+); never add your own corner tag to replace it. `S.recon = false` hides it on one shot (diagrams).
- `S.collide = { bodies: () => [{ name, caps }], solids: [closed meshes] }` declares bodies for the interpenetration check. It is required in every shot with people or moving bodies. Build caps with `f.caps()` for a figure (legacy scenes: `personCaps(p)` / `actorCaps(a)` from lib/collide.js). Solids must be CLOSED meshes; leave out open shells such as half pipes, planes and arcs.

## Engine v7: themes, full-screen b-roll, effect transitions
- `settings.theme`: 'studio' (default) | 'investigation' (dark investigative documentary, any topic). `THEME` = active `THEMES` entry (room colours, lights, `fov`, `post` defaults incl. DoF on the look point, bloom, grade, mannequin material, `THEME.ov` text colours). `C` gains `text paper paper2 type hl hl2 crimson wave dot glow` in both themes. Investigation `S.studio()`: near-black room, cool key + rim (`rim: false` / `[x,y,z]`), glossy porcelain people (MAT.white, MAT.joint), dark-grey clays, `S.post.dof` on by default.
- `broll(key, { t0, t1, n, fps, from, loop, zoom, focus, pan, fit, grade, censor, credit, num, cover })`: footage/photo edge to edge (cover crop, Ken Burns, archival grade, censor rects `{x,y,w,h,t0,t1}` in 0-1 fractions, credit "[n] ; Outlet - Title (Year)"). Cuts in/out, no fade; 3D not rendered while it covers the frame. 2D-only shot: `shot({ flat: true })` / `S.flat = true` (alias `S.skip3d`).
- `sources('A - B (2019)', ...)` numbers the film's sources in order; `cite(text, { n })` puts the same credit on any shot.
- `shot({ trans })`: 'cut' | 'dip' ('dissolve') | 'flash' (white bloom, cut on the white frame) | 'glitch' (2 frames colour tear + 3 frames mosaic) | 'black' (`hold: s`) | 'iris' (`iris: { x, y, w, h }`, `hold`). `transDur` overrides lengths.
- `cutAt(word, near, { lead = .04 })`: the shot start for a cut one frame before the word.

## Overlays (2D, always sharp)
`S.over(item)`. Every item takes `{ t0, t1 }`. Positions are in frame pixels (FW × FH: 1920×1080, or 1080×1920 vertical). `at` is `[x, y]` or `s => s.proj(vec3)`.
Brand colour (v6): the look's `brand.color` replaces blue `C.accent` everywhere overlays use it, lightened enough to read on white cards. `BRAND = { on, color, accent, ink, onDark, soft }` (`ink` = text on accent fill, `onDark` = accent on dark cards). Use `C.accent`; never hard-code the blue.
Text NEVER gets a coloured glow. Custom text: `drawText(ctx, s, X, Y, { font, align, base, ls, color, level: 'soft'|'strong', shadow: false })`, or shadow only via `textShadow(ctx, s, X, Y, { level })`; the look is `THEME.ov.shadow` (soft neutral drop + tight contact shadow); the kit's `glowText` uses the same shadow.
- `tag(at, title, sub, { line: true, dx, dy })`: black name tag on a leader line; dx/dy into empty space. `place(at3d, 'TITLE', { dot, fill, sub })`: map label pinned to a 3D point.
- `timecard(title, sub)` bottom-left (blue bar, bold time); `chapter(kicker, title, { center })` top-left; `headline(text, { kicker, sub, y, size })` centred, no card; `big(value | t => value, label, { x, y, size, w, color })` big number on a card.
- `quote(text, who, src, { x, y, w, hi })`, `list(items, {...})`, `callout(at, text)`.
- `pathline(points3d, { t0, dur, color, width, dash })`: a route that draws on.
- `photo(key, { x, y, w, h, caption, credit, focus: [fx, fy], zoom })`: real photo in a print frame; credit required. `footage(prefix, n, { x, y, w, label, caption, credit })`: real footage frames.
- `source(text)`: credits line bottom-left. `custom((x, t, a, S) => draw)` draws charts/gauges on canvas 2D.
- Colours: `C.ink`, `C.accent` (blue), `C.red`, `C.card`. Fonts: `FONT.h(size, weight)` (Inter), `FONT.m(size)` (mono). `rr(x, ...)` draws a rounded rect.
- Other languages (engine v5+): Japanese, Korean, Chinese, Thai and Hindi letters (and Vietnamese ones) draw in a bundled font the preview adds under Inter and the mono font. `wrap()` breaks Japanese, Chinese and Thai lines between words (no spaces there); a cue may span several timed words: `cue('東京タワー', 12)` finds "東京" + "タワー". No letter spacing on Thai or Hindi text.

## Models and library (essentials)
Procedural clay (models.js): `mesh(geo, mat, [x,y,z], [rx,ry,rz], parent)`, `box(w, h, d, radius)` (rounded); `MAT.clay/clay2/clay3/dark/glass/blue`. `particles(parent, n, { color, opacity })`: `set(i, x, y, z, size, alpha)` per particle, `commit()` every frame; splashes/venting/dust = small sprites, many, born at the event (never solid balls). `hash(i, n)` deterministic 0..1.
Downloaded models (lib/library.js): `model(key, { size|height|width|length, upright, look: 'tone'|'clay'|'orig', tint, dark, parent, name })` = restyled clone on y = 0 (light/dark parts as clay tones, real size); `upright: true` rotates a tilted scan's axis to +y; check front/side views. `hitAlong(obj, from, dir)` raycasts to the real surface — never bounding boxes for contact. `TEXTURES[key]` = setup()-preloaded textures.
Legacy people (old projects only; new = `figure(role)`): `cast()` and `actor(key, ...)` still load for existing scenes, as do legacy figure rigs. Full legacy API, clip list, `make_texture`, built-in assets: Detail Files.

## Figures (lib/figures.js; engine v17): the people, in BOTH looks
**Source of truth: references/characters.md** (bodies, finishes, roles, `settings.figures`, groups, uploaded characters, whole `f.` API), plus **references/animations.md** (clip catalog, lib/anims.js: `findAnims(tag)`, `f.play('<clip>')`) and **references/hands.md** if present (lib/hands.js `hold()`). Only what those do not cover is here.
```js
import { figure, figureGroup, loadFigures } from '../lib/figures.js';
import { sitOn } from '../lib/props.js';
const s = figure('suspect', { parent: S.scene, x: 0, z: 0, ry: .3, name: 'the suspect' });   // the role as Look > Characters says
sitOn(S, s, chair);                                     // every seated person (a kit seat, or { at: [x, seatTop, z], face: degrees })
S.tick(t => s.act('typing', { t }));                    // after sitOn: act WITHOUT seat (it would move the root again)
S.collide = { bodies: () => [{ name: 'suspect', caps: s.caps() }], solids: [desk] };
```
- Scenes name the ROLE only (never `rig` / `outfit` / `colors`): a change in Look > Characters changes every scene at once, and the user's per-role picks win over groups and defaults. Same figures in the studio look (matte suits the clay set unless the user picked another finish) and the Investigation look.
- **Never switch actions with a ternary on t (it snaps): every change of action crossfades.** Preferred: the whole schedule called every frame with the time only (stateless — any frame rendered alone = the frame played): `f.sequence([{ act: 'stand', t0: 0, x, z, ry }, { act: 'walk', t0: 3, to: V(2, 0, 1) }, { act: 'stand', t0: 5.5 }, { act: 'sit', t0: 6, seat: .45 }], t)`. Step keys: `act`, `t0`, `blend` (default `blendFor(prev, act)`: sit<->stand 0.5, seated<->seated 0.45, gestures 0.25, walk start/stop 0.35, else 0.3), `loop`, `rate`, `start`, `seat`, `x/y/z/ry` (absent = stands where the previous step ends; yaw turns smoothly). Walk steps (walk/walkCarry/jog/run/sneak + `dir` or `to`): from `from` (default previous end) at `speed` (default the clip's, `f.speed(clip)`) or reaching `to` by the next t0; clip time follows distance (no foot slide). `f.timeline([{ t, act, opts }], t)` is the same written as switches.
- Contact (move the object FIRST, then call act; re-solved inside every `act()` / `walkAt()`):
  ```js
  const h = f.holdTwoHand(painting, { leftAt: [-.31, -.04, 0], rightAt: [.31, -.04, 0], curl: .5, weight: 0 });   // obj-local edge points
  h.weight = ramp(.1, .8, u);            // fade the hands onto the frame (ramp is exported); f.release(painting) lets go
  f.holdTwoHand(p, { leftAt: [-.31, -.04, 0], rightAt: [.31, -.04, 0], attach: 'chest', at: [0, -.16, .24], rot: [0, Math.PI, 0] });   // carried while walking
  f.contactReport();   // [{ hands: { l: { dist, forearmIn, handIn }, r: {...} } }]: dist <= 0.02 m, forearmIn 0
  ```
- A crowd is several `figure('extra')`s.

## Click to select (the editor, engine v4+)
Clicks in the paused preview arrive as `get_selection`: an overlay (text + the `S.over` scene line), one person (figure `name`), a whole `model()`, a built-in asset, or the `st` entry holding the hit. Floor/maps/terrain/water are never selected.
- Hand-built objects: one group marked `selectable(g, 'control tower', 'building')` (engine.js), or keep it on `st`; otherwise the click selects the outermost group. Never select: `obj.userData.noPick = true`; ground-like: `obj.userData.ground = true`.

## World, maps and exteriors (pointers)
Real places: `scripts/region.py` map loaded by `setup({ region })`; then `terrainMesh`/`riverWater`/`ll`/`heightAt` (lib/world.js; v16 `look: 'dark'|'light'`, `AERO` airport data). Maps/exteriors get the interiors' bar: readable at a glance, never a pale/foggy sheet or white void. `regionMap`/`marker`/`strikeArc` (lib/maps.js); `horizon` in EVERY exterior and windowed interior (glass shows the apron, never a void); `apron`, `terminal`, `restOnGround`, `landingGear`, `vehicle`/`prop` (lib/exterior.js); reference-film libs bridge/space/cave. Full signatures: Detail Files.

## Sound
- `sfx(type, t, { gain, pan -1..1, dur })` on the frame showing the event. Types: whoosh, impact, thud, splash, rumble, creak, tick, beep, alarm, bubbles. In build() it is collected by the event pass (every shot built once); transitions add their own (flash: impact, glitch: glitch, black: riser, iris: whoosh); dip gets a soft whoosh automatically.
- audio/beds.json: `{ "beds": [{ "from": 0, "to": 70, "type": "wind" | "water" | "drone" | "space", "gain": -30 }] }`.
- But see the no-slop ban below: no sound effects unless the user supplied them.

## Checks (the sign-off)
- check_layout runs `layoutIssues` over every 0.1 s of the film:
  - **COPLANAR:** two surfaces less than 1 cm apart, which will flicker. Checked once per shot.
  - **OVERLAP:** a body through a body or through a solid. Checked in every shot that declares S.collide.
  - **FLICKER:** a z-fight found by re-rendering with only the near plane changed. Checked every 0.5 s.
  - **FLOATING / THROUGH** (v3, lib/contact.js): props resting on nothing, or passing through another solid prop; once per shot and every second. Rest it on the surface (bottom on surface y: hitAlong / ray down), make parts meet, or move it. Really flies/falls/is thrown: `obj.userData.airborne = true` (`noContact = true` skips entirely).
- Fix each problem at its cause (references/failures.md). Run it again until it says Clean.

## Investigation kit (pointers)
Reusable Investigation-look devices (lib/crime.js 3D, lib/crimeover.js 2D; v7+) for ANY topic — names are historical (crime.js/crimeBoard() from crime-documentary references, kept so old projects load). The topic decides content: the board pins its players/teams/companies/events, the grid shows who connects to whom, evidence() holds that field's papers/screens; police sets, redact() and crime roles only in a crime story. Pure functions of time, closed meshes on what holds them (check_layout Clean), theme-token colours; 3D builders take `S` first. Full principle, signatures and examples: Detail Files.
Builders: `crimeBoard networkGrid sideView evidence darkSpace setBedroom setOffice setLobby setStreet setVoid` (3D); `placeTag lowerThird statFloater notice redact chapterCard titleCard quoteCard headlineCard creditsPanel makeDoc decodeText` (2D, via `S.over`). Full signatures/examples: Detail Files.

## No slop (bans, all looks; full SOP: references/no_slop.md)
- **No red stamp / plaque / verdict overlays**, ever: `stamp()` from lib/crimeover.js is a no-op kept only so old scenes load; `list(items)` item fields `mark` / `markAt` (the red verdict stamp on a list card) are DEPRECATED and forbidden: never pass them.
- **No notice that the voice is AI** (`notice()` drops 'AI-generated voice' and similar texts and logs a warning).
- **No sound effects unless the user supplied them**: the Investigation kit's overlays are silent by default (`{ sound: true }` opts in); don't add `sfx()` calls on your own. The voice is the user's TTS voice.
- Lighting, IK-attached hands on handled props, eased moves (push >= 2.5 s), text holds >= 1.5 s after settling: no_slop.md.

## Lighting, camera and graphics (essentials)
- Lighting rig: `S.lighting(preset, o)` after `S.studio()` (kit sets call it themselves; a set takes `o.light: preset | false`, `o.subject`, `o.lightOpts`). Placed from the camera at the shot's first frame, aimed at the subject: shadow-casting KEY, FILL at preset ratio, RIM, WALL WASH on the first surface behind the subject, ambient floor; studio flat key drops to `o.studioKey` (.25). Presets: `threePoint lowKey window practical topDown void`. Dark wall → more `wash`/`amb`, never a brighter grade. Full options: Detail Files.
- Visibility gate (check_layout, both looks): settled frame per shot, then every second, 480x270 after grade, before 2D overlay. Fails: `DARK` mean < .10 or > 85 % pixels < .06; `CRUSHED` > 60 % pixels < .03; `SUBJECT` box mean < .18 or ring contrast < .04 (needs `S.subject`/rig subject); `BLUR` DoF blur > .0075. All-black frames (mean < .008) and transitions skipped; flat/b-roll shots not judged. Overrides `S.visibility = {...}` / `false`; `frameStats(S)` returns numbers. Detail/calibration: Detail Files.
- Camera: `S.camera(keys, { smooth: true })` = one C2 move through all keys (smootherstep clock, no stop at inner keys). `S.cameraRig` chains push/drift/arc/crane/rack/hold (smootherstep, peak <= 25 deg/s, pushes >= 2.5 s unless `snap: true`). v15: `path({ t0, dur, at: u => ({ p, l, fov, roll }), ease, snap })`, rig moves take `roll`, `S.late(fn(t))` runs after update(). **Use named moves first:** lib/camera.js (references/camera_moves.md): `const C = camera(S); C.move('dollyIn', { subject, t0, dur, from: 'MS', to: 'MCU' })`. Props: lib/props.js (references/props.md), `prop(kind)` placed by `place()`/`arrange.*`, PLACEMENT check, `view_prop` for new props.
- **ABRUPT** (check_layout, once per shot, `CAMERA_LIMITS`): flags peak acceleration > 2.4 frame/s^2, a move under 0.8 s sweeping > 15 % of the frame, or the view turning > 60 deg/s. A cut into a moving camera is fine.
- Graphics settings (v9): the editor's Graphics panel tunes the engine live, saves to `project.json` `settings.graphics` (absent = look/scenes say); `applyGraphics(partial, replace)` / `getGraphics()` apply them without reload. **Rules:** these are the user's — never write `settings.graphics`, never undo them in a scene (no per-frame exposure/fog-density/`cam.fov`/`S.post` "fixes"), never judge a frame by them (check_layout uses the saved values too). Light with `S.lighting`/`S.studio`; `S.post` sets shot AO/DOF/bloom, Graphics scales on top. No `settings.graphics` = renders exactly as v8. Full key lists + Export quality dialog: Detail Files.

## Detail Files
Open with `muse.read` when the work needs the full signatures:

- `~/workspace/custom-skills/boris-3d/references/engine-api-detail-investigation-kit.md` — full Investigation kit (crimeBoard, networkGrid, sideView, evidence, darkSpace, sets, crimeover cards). Open when building any of those.
- `~/workspace/custom-skills/boris-3d/references/engine-api-detail-maps-exteriors.md` — world.js, regionMap/marker/strikeArc, horizon, apron/terminal, vehicles, bridge/space/cave libs. Open for real-place maps and airside sets.
- `~/workspace/custom-skills/boris-3d/references/engine-api-detail-models-library.md` — clay details, built-in assets, legacy cast()/actor() + clip list, legacy figure rigs, bodyFrame/wear, make_texture. Open for old projects/textures.
- `~/workspace/custom-skills/boris-3d/references/engine-api-detail-lighting-camera-graphics.md` — full lighting options, visibility/ABRUPT calibration, cameraRig signatures, all Graphics keys/ranges + Export dialog. Open when tuning light/camera or debugging those gates.
