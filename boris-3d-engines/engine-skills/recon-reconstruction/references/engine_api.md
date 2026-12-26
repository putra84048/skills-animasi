# Reconstruction engine API (engine.js, models.js, lib/)

Scenes live in scenes/*.js, importing `../engine.js`, `../models.js`, `../lib/*.js`. Units metres, y up. Frame 1920×1080@30fps (1080×1920 when `settings.format` is `vertical`, v14+: use `FW`/`FH`). All modules except engine.js optional. Long-tail signatures: detail files at the end.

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
- `S.studio({ near, far, fog: [near, far], key: [x,y,z], target, area, soft, keyI, floor, floorY, interior, lamps: [[x,y,z,intensity]], shadowFar })` — the seamless grey room. Depth ranges by scale: interiors near .02-.1, far 40-120; km maps near .02, far 200; metre exteriors near 1-2, far up to 16000. `floor: false` when the scene has its own ground; `interior: true` for soft light from inside; `area` (shadow-box half-size) just big enough.
- `S.sky(top, horizon, ground?)`: gradient behind everything.
- `S.camera([{ t, p, l, fov }])`: eased moves between keys, with absolute times. For a camera that follows something, set `S.cam` / `S.look` inside `S.tick(t => ...)` after the subject has moved.
- `S.tick(t => ...)` runs every frame: animation goes here, and everything is a pure function of t (no state carried between frames).
- `S.post = { ao: radius (default .5), dof: null | { focus, aperture, maxblur }, bloom: 0 }`. Keep DOF subtle and only on close shots.
- `S.followKey(pos)` moves the shadow box with a moving subject (texel-snapped; shadows never swim).
- `S.proj(v3) -> [x, y, ok]` gives screen pixels for overlays; ok = false when the point is behind the camera.
- The RECONSTRUCTION corner badge is OFF unless the user's Look turns it on (`settings.badge: true`, Look > Corner tag, engine v20+); never add your own corner tag to replace it. `S.recon = false` hides it on one shot (diagrams).
- `S.collide = { bodies: () => [{ name, caps }], solids: [closed meshes] }` — required in every shot with people or moving bodies. Caps via `f.caps()` (legacy: `personCaps(p)` / `actorCaps(a)`, lib/collide.js). Solids must be CLOSED meshes; leave out open shells (half pipes, planes, arcs).

## Engine v7: themes, full-screen b-roll, effect transitions

- `settings.theme`: 'studio' (default) | 'investigation' (dark, cinematic investigative documentary, any topic). `THEME` is the active `THEMES` entry (room colours, lights, `fov`, `post` defaults incl. DoF on the look point, bloom, grade, mannequin material, overlay colours `THEME.ov`); `C` gains `text paper paper2 type hl hl2 crimson wave dot glow` in both themes. Investigation: `S.studio()` builds the same room near-black with cool key + rim (`rim: false` / `[x,y,z]`); people glossy porcelain (MAT.white, MAT.joint); clay greys dark; `S.post.dof` on by default.
- `broll(key, { t0, t1, n, fps, from, loop, zoom, focus, pan, fit, grade, censor, credit, num, cover })`: footage/photo edge to edge (cover crop, Ken Burns, archival grade, pixel censor rects `{ x, y, w, h, t0, t1 }` in 0-1 fractions, bottom-left credit "[n] ; Outlet - Title (Year)"); cuts in/out, no fade; 3D not rendered while it covers. Only-2D shot: `shot({ flat: true, ... })` / `S.flat = true` (alias `S.skip3d`).
- `sources('A - B (2019)', ...)` numbers the film's sources in order; `cite(text, { n })` puts the same credit on any shot.
- `shot({ trans })`: 'cut' | 'dip' ('dissolve') | 'flash' (white bloom, cut on the white frame) | 'glitch' (2 frames colour tear + 3 frames mosaic) | 'black' (`hold: s`) | 'iris' (`iris: { x, y, w, h }`, `hold`). `transDur` overrides lengths.
- `cutAt(word, near, { lead = .04 })`: the shot start for a cut one frame before the word.
- Sound: `sfx(type, t, { gain, pan -1..1, dur })` inside build() is collected by the event pass (every shot is built once); effect transitions add their own sounds (flash: impact, glitch: glitch, black: riser, iris: whoosh). Dip transitions get a soft whoosh automatically. Do not add your own `sfx()` calls unless the user supplied them — see "No slop".

## Overlays (2D, always sharp)

`S.over(item)`; every item takes `{ t0, t1 }`; positions in frame pixels (FW × FH); `at` is `[x, y]` or `s => s.proj(vec3)`. Hard rules: use `C.accent` for any accent (brand colour replaces the blue — never hard-code it); text NEVER gets a coloured glow. Constructors (`tag`, `place`, `timecard`, `chapter`, `headline`, `big`, `quote`, `list`, `callout`, `pathline`, `photo`, `footage`, `source`, `custom`), brand tokens, shadow helpers, fonts, non-Latin scripts: `engine_api-overlays.md`.

## Models (models.js): procedural clay

- `mesh(geo, mat, [x,y,z], [rx,ry,rz], parent)` and `box(w, h, d, radius)` (rounded). Materials: `MAT.clay` / `clay2` / `clay3` / `dark` / `glass` / `blue`.
- `particles(parent, n, { color, opacity })` makes soft sprites. Call `set(i, x, y, z, size, alpha)` for each, then `commit()` every frame. For splashes, venting and dust, use small sprites, many of them, born where the event happens (never solid balls).
- `hash(i, n)` is a deterministic random number 0..1.
- Built-in assets from the reference films: `airliner`, `cabin`/`fill`, `cockpit`, `goose`, `ferry`, `raft`, `water`.
- People are NOT built here for new work: new people are `figure(role)` (§Figures). Legacy `cast()` rig/poses/`walkAt`: `engine_api-models-library.md` (old projects only).

## Library (lib/library.js): downloaded models

- `model(key, { size | height | width | length, upright, look: 'tone' | 'clay' | 'orig', tint, dark, parent })` returns a restyled clone: the original's light and dark parts kept as clay tones, scaled to real size, standing on y = 0. `upright: true` rotates a tilted scan's symmetry axis to +y. Check it in front and side views.
- `hitAlong(obj, from, dir)` raycasts to the real surface (docking ports, contact points). Never use bounding boxes for contact.
- `TEXTURES[key]`: textures preloaded by setup().
- Legacy `actor()` (old projects only), `bodyFrame`/`wear`, and `make_texture` rules (only when the tool is offered; seamless 2K for big surfaces, subtle and stylized): detail file `engine_api-models-library.md`.

## Figures (lib/figures.js; engine v17): the people, in BOTH looks

**Source of truth: references/characters.md** (bodies, finishes, roles, `settings.figures`, groups, uploaded characters, the whole `f.` API), with **references/animations.md** (clip catalog: `findAnims(tag)`, `f.play('<clip>')`) and **references/hands.md** when present (`hold()`). Scheduling/contact detail: `engine_api-figures.md`.

```js
import { figure, figureGroup, loadFigures } from '../lib/figures.js';
import { sitOn } from '../lib/props.js';
const s = figure('suspect', { parent: S.scene, x: 0, z: 0, ry: .3, name: 'the suspect' });   // the role as Look > Characters says
sitOn(S, s, chair);                                     // every seated person (a kit seat, or { at: [x, seatTop, z], face: degrees })
S.tick(t => s.act('typing', { t }));                    // after sitOn: act WITHOUT seat (it would move the root again)
S.collide = { bodies: () => [{ name: 'suspect', caps: s.caps() }], solids: [desk] };
```

- Scenes name the ROLE only (never `rig` / `outfit` / `colors`): Look > Characters changes every scene at once; the user's per-role picks win over groups/defaults. Same figures in both looks (matte suits the clay set unless the user picked another finish).
- Never switch actions with a ternary on t (it snaps): every change of action crossfades. Preferred: `f.sequence([{ act: 'stand', t0: 0, x, z, ry }, { act: 'walk', t0: 3, to: V(2, 0, 1) }, { act: 'stand', t0: 5.5 }, { act: 'sit', t0: 6, seat: .45 }], t)` — the whole schedule called every frame with the time only (stateless). Blend defaults, step keys and walk rules: `engine_api-figures.md`.
- Contact: move the object FIRST, then call act (re-solved inside every `act()` / `walkAt()`). `f.holdTwoHand(...)`, `f.release(...)`, `f.contactReport()` (dist <= 0.02 m, forearmIn 0): `engine_api-figures.md`.
- Legacy, old projects only (never for new people): the rigs `human` / `porcelain` / `faceted` / `masked` / `ual` / `mixamo` / `model`, outfits and `colors` still load (drawn as the two bodies) so old scenes keep working; `cast()` (Models) and `actor()` (Library) stay for an old project's existing scenes. A crowd is several `figure('extra')`s.

## Click to select (the editor, engine v4+)

The user clicks things in the paused preview and you get what they clicked (`get_selection`): an overlay (its text and the scene line that added it with `S.over`), one person (a figure, by its `name`), a whole `model()`, a built-in asset (airliner, car1936, ...), or the `st` entry that holds what was hit. The floor, maps, terrain and water are never selected.

- Hand-built objects: build them in one group and mark it `selectable(g, 'control tower', 'building')` (engine.js), or keep it on `st`. Otherwise a click selects the outermost group around the hit.
- Something that should never be selected (a backdrop, a helper): `obj.userData.noPick = true`; a ground-like surface: `obj.userData.ground = true`.

## World (lib/world.js): real places

A `scripts/region.py` map (SKILL.md) loads via `setup({ region })`. Then: `terrainMesh({ unit: 'km' | 'm', center: [x, y] km, radius, res, vScale })` drapes it on real relief (km maps exaggerate by vScale); `riverWater(scene, { sun, color, scale, distortion })` reflective water (`S.tick(t => w.userData.tick(t))`); `ll(lat, lon) -> [x, y]` km from centre, world `V(x, h, -y)`; `heightAt([x, y])` metres. v16 looks/`AERO`: `engine_api-world-maps.md`.

## Maps and exteriors (engine v16: lib/maps.js, lib/exterior.js)

Bar: reads at a glance, never a pale/foggy sheet or white void. Map shot: `regionMap(S, { center: { lat, lon }, radius })` after `setup({ region })` (airport: region.py `--layers roads,aeroway`), plus `marker()`/`strikeArc()`; call `horizon(S, {...})` in EVERY exterior and window interior (glass shows the apron, never a void). Full signatures (`regionMap`, `marker`, `strikeArc`, `horizon`, `apron`, `terminal`, `restOnGround`/`landingGear`, `vehicle()`): `engine_api-world-maps.md`.

## Reference-film libraries (reuse or read as examples)

- lib/bridge.js: a deformable suspension bridge (vertical waves, torsion, tear and fall), `car1936`, a crawl cycle, `streamlines()` (wind and water flow).
- lib/space.js: `earth()`, `moon()` (NASA textures via setup), `serviceModule()`, `stack()`, a cabin cutaway, `parachute()`.
- lib/cave.js: `caveEntrance()`, `crossSection()` from real relief, `chamber()`, `tunnel()` cutaway, `faceMask()`, `torchBeam()`, `roughen()`.

## Sound

- `sfx(type, t, { gain, pan, dur })` on the frame showing the event. Types: whoosh, impact, thud, splash, rumble, creak, tick, beep, alarm, bubbles. (API only — no-slop: do not call unless user supplied sounds.)
- audio/beds.json: `{ "beds": [{ "from": 0, "to": 70, "type": "wind" | "water" | "drone" | "space", "gain": -30 }] }`.

## Checks (sign-off)

- check_layout runs `layoutIssues` over every 0.1 s of the film:
  - **COPLANAR:** two surfaces less than 1 cm apart, which will flicker. Checked once per shot.
  - **OVERLAP:** a body through a body or through a solid. Checked in every shot that declares S.collide.
  - **FLICKER:** a z-fight found by re-rendering with only the near plane changed. Checked every 0.5 s.
  - **FLOATING / THROUGH** (engine v3, lib/contact.js): props resting on nothing (a stone in the air, a hovering car) or passing through another solid prop. Once per shot and every second. Rest it on the surface (bottom on surface y: hitAlong / ray down), make parts meet, or move it. Really flies/falls/is thrown: `obj.userData.airborne = true` (`userData.noContact = true` skips it).
- Fix at its cause (references/failures.md); rerun until Clean.

## Investigation kit (lib/crime.js 3D, lib/crimeover.js 2D; engine v7+)

Reusable devices of the Investigation look, for ANY topic (names are historical: crime.js/crimeBoard() came from the crime references and stay so old projects load). The topic decides what they show: the board pins its players/teams/companies/events; the grid shows who connects to whom; evidence() holds that field's papers/screens; police sets, redact() and crime roles only in a crime story. Pure functions of time, closed meshes on what holds them (check_layout Clean), theme-token colours (`C.text C.crimson C.dot C.hl C.hl2 C.paper C.paper2 C.type`); work in studio too, tuned for Investigation. 3D builders take `S` first. Sound events for the sound pass: pin, string, blip, marker, paper, typewriter, boom, stamp, glitch, whoosh, powerdown, cash.

Full signatures and examples — `crimeBoard` (pin/string/camTo), `networkGrid` (node/link/packets/state/label/camTo), `sideView`, `evidence`, `darkSpace`, the sets (`setBedroom`/`setOffice`/`setLobby`/`setStreet`/`setVoid`), and the 2D crimeover overlays/cards (`placeTag`, `lowerThird`, `statFloater`, `notice`, `redact`, `chapterCard`, `titleCard`, `quoteCard`, `headlineCard`, `creditsPanel`, `makeDoc`, `decodeText`): detail file `engine_api-investigation-kit.md`.

## No slop (bans, all looks; full SOP: references/no_slop.md)

- **No red stamp / plaque / verdict overlays**, ever: `stamp()` from lib/crimeover.js is a no-op kept only so old scenes load; `list(items)` item fields `mark` / `markAt` (the red verdict stamp on a list card) are DEPRECATED and forbidden: never pass them.
- **No notice that the voice is AI** (`notice()` drops 'AI-generated voice' and similar texts and logs a warning).
- **No sound effects unless the user supplied them**: the Investigation kit's overlays are silent by default (`{ sound: true }` opts in); don't add `sfx()` calls on your own. The voice is the user's TTS voice.
- Lighting (three-point + practicals, visibility gates), IK-attached hands on every handled prop, eased camera moves (push >= 2.5 s) and text holds >= 1.5 s after it settles: no_slop.md.

## Lighting rig, visibility gate, camera rig (engine v8)

- **Lighting rig:** `S.lighting(preset, o)` after `S.studio()` (the kit's sets call it themselves; presets: `threePoint`, `lowKey`, `window`, `practical`, `topDown`, `void`). A dark wall needs more `wash` / `amb`, never a brighter grade. Full preset ratios, `o` parameters and return value: detail file `engine_api-lighting-camera-graphics.md`.
- **Visibility gate** (check_layout, Investigation and studio): a settled frame per shot, then every whole second, at 480x270 after the grade, before the 2D overlay — flags DARK, CRUSHED, SUBJECT, BLUR. Per-shot override: `S.visibility = {...}` (a deliberate silhouette: `{ subject: 0, contrast: 0 }`); `S.visibility = false` = off; `frameStats(S)` returns the numbers. Thresholds and calibration: `engine_api-lighting-camera-graphics.md`.
- **Camera:** use the named moves first — lib/camera.js (references/camera_moves.md) frames a subject by shot size and angle and builds the moves for you: `const C = camera(S); C.move('dollyIn', { subject, t0, dur, from: 'MS', to: 'MCU' })`. Hand-built `S.camera` keys and `S.cameraRig` moves (push/drift/arc/crane/rack/hold, `path`, `S.late`), the ABRUPT check and its thresholds: `engine_api-lighting-camera-graphics.md`. **Props (v15):** lib/props.js (references/props.md): kit props `prop(kind)`, put down by rule with `place()` / `arrange.*` (on what holds them, facing what they serve, never overlapping; check_layout reports PLACEMENT), and the `view_prop` tool for a new prop.

## Graphics settings (engine runtime, v9)

The editor's **Graphics** panel saves the user's choices in `project.json` `settings.graphics` (absent key = what the look and the scenes say); the engine applies them itself (`applyGraphics` / `getGraphics`). Full key list (preview-only, preview+export, export-only) and ranges: detail file `engine_api-lighting-camera-graphics.md`.

**Rules for scenes:** these are the user's. Never write `settings.graphics`, never undo them in a scene (no per-frame `renderer.toneMappingExposure`, fog-density pumping, `cam.fov` scaling or `S.post` overrides to "fix" a Graphics choice), and never judge a frame by them — check_layout and Claude's frames use the saved values. Light with `S.lighting` / `S.studio`; `S.post` sets the shot's AO/DOF/bloom, Graphics scales them on top. No `settings.graphics` = renders exactly as v8.

## Detail Files

All in this folder; open with `muse.read`.

- `references/engine_api-overlays.md` — overlay constructors with full parameters, brand-colour tokens (`BRAND`), text-shadow helpers, fonts, non-Latin scripts. Open when drawing any overlay beyond a plain tag/place/timecard, or when text is not Latin script.
- `references/engine_api-models-library.md` — models.js details, legacy `cast()` rig and `actor()` clip list, `bodyFrame`/`wear`, `make_texture` rules. Open when building procedural props, loading a downloaded model, working in an old project, or making textures.
- `references/engine_api-figures.md` — `f.sequence()` step keys/blend defaults, walk rules, contact (`holdTwoHand`, `release`, `contactReport`). Open when scheduling a figure's actions or putting an object in its hands.
- `references/engine_api-world-maps.md` — `terrainMesh` looks/`AERO`, `regionMap`/`marker`/`strikeArc`, `horizon`, `apron`, `terminal`, `restOnGround`/`landingGear`, `vehicle()`. Open when building a map shot, an airport, or any exterior/window view.
- `references/engine_api-investigation-kit.md` — full crime.js and crimeover.js signatures and examples. Open when using any Investigation-kit builder or overlay.
- `references/engine_api-lighting-camera-graphics.md` — lighting presets/`S.lighting` options, visibility thresholds/calibration, `S.cameraRig`/`path`/`S.late`, ABRUPT check, full Graphics key list. Open when lighting a shot, when check_layout flags DARK/CRUSHED/SUBJECT/BLUR/ABRUPT, when building camera moves by hand, or when a Graphics setting surprises you.
