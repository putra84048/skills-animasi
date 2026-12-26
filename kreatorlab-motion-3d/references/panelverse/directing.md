# PANELVERSE — directing, story format and elements

> One file per working step (v2.2.0: merged from `directing.md`, `story-format.md`, `elements.md`, `new-elements.md` to stay under the 200-file upload limit).
> Each `##` section below was one file; read the section the step needs.

## Directing a PANELVERSE film (VO → beat sheet → story.ts)

PANELVERSE has no fixed template. Each video is directed from its own voice-over: the pages, places, people, objects and comic devices are chosen and **invented for that script**. Two videos should never look like the same film with a different text. Work in this order.

### 1 · Understand the VO (write it down for yourself)
Read every line of `words.json`. In 4–6 lines: who, the situation, the **turn** ("padahal…", "tapi…", "ternyata…", "jadi…"), the punchline / feeling at the end, and the 3–5 words that carry the most weight (they get the strongest visual moments).

### 2 · Beat sheet (`beats` in story.ts — required, the lint checks it)
Split the VO into beats of **2–3.5 s** (one idea each). For every beat write: `at` (the word frame), `words`, `idea` (what the picture shows, one line) and `device` (how the comic tells it, from the menu below). Rules:
- **≥ 4 different devices** per video, never the same device twice in a row.
- The opening beat grabs in the first second (a close-up with action, a punch, a strange image) — never an empty establishing shot.
- The turn gets the biggest change of language (layout, palette, camera, pacing — e.g. chaos → still, night → day, page → full-bleed).
- The ending is a device of its own (freeze into a printed page, iris out, stamp, page reveal of all panels, punchline inset) — vary it between videos.

### 3 · Device menu (pick by what the beat *means*)
| Beat type in the VO | Devices that tell it |
|---|---|
| hook / question ("pernah ga…", "kenapa…?") | close-up + punch zoom; 3D question marks; thought balloon; shock lines |
| a message / notification / phone | phone screen insert (chat, notif, saldo, lock); balloon popping out of the phone; buzz arcs; `ring` sound |
| list / options / "tiga hal" | 3-up or 4-up page, panels slam on each item's word; strip3; grid4 with numbers |
| comparison / ekspektasi–realita / before–after | twoCol or diagonal split; same set in two palettes; slash transition |
| escalation / panic / overthinking | vertigo dolly zoom; speed lines; freeze-into-panel; tunnel stage; shaking panels |
| anger / conflict | burst stage + low angle; stomp + impact star; SfxText ("BRAK!"); impact frame |
| guilt / pressure / being judged | spotlight stage + high angle; shrinking (squash); balloons that shatter |
| loss / ending / "tamat" | panel shatter; cliff stage splitting; ink flood; halftone wipe to black |
| time / money / numbers | calendar, clock, money, wallet, atm, phone balance; big number lettering; coins / kaching sound |
| reveal / punchline ("padahal…", "ternyata…") | hard cut to calm daylight; locked-off symmetrical camera; caption box; freeze + inset of the other person |
| advice / CTA ("jadi…", "coba…") | page panel with the hero pointing; stamp ("WAJIB!", "JANGAN"); iris out |
| inner thoughts / imagination | zoom-through a thought cloud into a page; stage looks (paper, dots, void) |

### 4 · Variety rules (the lint enforces the hard ones)
- **Layouts:** ≥ 3 screen layouts per video (full-bleed, a page of 2–4 panels, an inset, a printed end page…). Do not run the same layout for more than ~4 s without a camera or panel move.
- **Transitions:** ≥ 3 different panel moves (slam, slide, iris, expand, collapse, fall, slash, shatter, zoom). Never the same transition three times in a row.
- **Places:** ≥ 2 different sets or stage looks. Remix presets every time (wall colour, items, time of day) — no two videos share an untouched preset.
- **Shots:** a new picture every 2.5–4 s; alternate shot sizes (wide / medium / close / insert) and camera moves (push, pull, dolly zoom, crane, orbit, whip, locked-off). One locked-off still shot is a strong device — use it once, on purpose.
- **FX:** mix kinds (lettering, bursts, speed lines, captions, stamps, shock lines, flash, impact frame, halftone wipe). Lettering: 1–3 words, at most one hit per 2.5 s, Indonesian spelled correctly, inside the safe zone (x 64–920, y 230–1450).
- **People:** choose looks for this story (LOOKS presets or new `look({...})`: hair, outfit, colours, build). Don't default to the example cast.
- **Palette:** every set gets a dominant pair from the six core colours; avoid the same pair in consecutive beats.

### 5 · Invent the elements this script needs (`elements.tsx` — at least one)
Ask: *which object, place or symbol would a comic artist draw for THIS text?* (a "SALDO Rp 0" ATM, a ringing alarm clock with legs, a kos room door with a number, a deadline monster made of sticky notes, a gerobak, a giant red "SEEN" stamp, a wedding invitation…). Build it from inked primitives in `src/pv-stories/<id>/elements.tsx` with `registerItems` ([directing.md › Making the story's own elements](directing.md)), list its name in `story.elements`, and place it where it carries a beat (not as decoration in a corner). Check it on its own in a still before building the film around it.

### 6 · Time everything on words
Use the clock: `W.at("word")`, `W.at("dia", 2)` (2nd occurrence), `W.end("word")`, `W.s(seconds)`. Actions land on the **key word** (the verb/noun that names the action), not on the first word of the sentence; transitions land on the word that starts the new idea; loud hits sit in the VO's pauses (the ducking protects words, but a hit on a pause is stronger).

### 7 · Self-check before stills
- The film reads with the sound off; every VO line has something happening; no beat sits on silence > 3 s.
- Every lettering word is in the script's meaning; no full sentences on screen.
- `node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --lint` passes; read the warnings and fix the ones that matter.

## Story format — `src/pv-stories/<id>/story.ts`

One folder per video: `src/pv-stories/<id>/` with `words.json` (from `pv-align.mjs` / `tts.mjs`), `story.ts` (written by you), `elements.tsx` (the story's own objects) and the generated `words.ts`. The folder name is the `id` (a-z, 0-9, "-"). `story.ts` is **data + helpers only** — no JSX, imports only from `./words.ts` and `../../kits/panelverse/director/kit.ts` (pv-make loads it in Node to lint it and build the sound). `src/kits/panelverse/examples/…` is never copied; the example in the skill (`kits/panelverse/examples/oke/`) is a *format* reference only.

### Skeleton
```ts
import { WORDS } from "./words.ts";
import { story, clock, S, FULL, LAYOUTS, LOOKS, look, EXPR, SET_PRESETS, frameCam, camKey, dollyKeys, orbitKeys, jitterKeys,
  panel, enter, move, fx, sfx, type ShotDef, type PoseKey, type ExprKey, type V3 } from "../../kits/panelverse/director/kit.ts";

const W = clock(WORDS, { offset: 0.2 });          // VO starts 0.2 s into the film
const hook = W.at("pernah"), turn = W.at("padahal"), END = W.voEnd + S(0.9);

const kamar: ShotDef = { start: 0, set: { ...SET_PRESETS.bedroomNight, wall: "teal" }, bg: "#1B927C",
  camera: [camKey(0, frameCam([0, 1.8, 0], [0.3, 0, 1], 1.4, 1, 30)), camKey(turn, frameCam([0, 1.7, 0], [0.4, 0.1, 1], 2.2, 1, 34), "inOut")],
  actors: [{ cast: "aku", pose: [{ f: 0, v: { pos: [0, 0, 0] } }] as PoseKey[], expr: [{ f: 0, v: EXPR.worried }] as ExprKey[] }] };

export default story({
  id: "contoh", clock: W, durationInFrames: END, vo: { file: "audio/contoh.mp3", offset: 0.2 },
  cast: { aku: look({ id: "aku", hair: "bob", topSw: "orange", skin: "skinC", lashes: true }) },
  shots: { kamar /* , … */ },
  elements: ["mejaBelajar"],                        // names registered in elements.tsx
  beats: [{ at: hook, words: "pernah ga", idea: "…", device: "close-up + punch zoom" } /* , … */],
  panels: [panel("kamar", 0, END, enter.cut(0, FULL, 0) /* , move.collapse(…) */)],
  fx: [fx.impact(W.at("tamat"), W.end("tamat") + 30, "TAMAT!", { y: 860, size: 200, font: "title" })],
  sfx: [sfx("ring", hook - 20, 0.3)],              // extra sounds; transitions + FX get theirs automatically
});
```

### Time
All frames are **60 fps film frames**. `W.at(word, nth?)`, `W.end(word, nth?)`, `W.s(seconds)`, `W.voEnd`, `S(seconds)` (a duration). Word matching ignores case/punctuation and accepts a prefix ("ngomong" matches "ngomong,"). A word that is not in the transcript throws a clear error with suggestions. `durationInFrames` = `W.voEnd + S(0.6…2.5)` (the closing hold).

### Shots (`ShotDef`) — one live 3D stage each
| field | |
|---|---|
| `start` | film frame where shot-local frame 0 is. **Every key inside a shot is shot-local** (`L = g => g - start`). Shots that appear in several panels share one clock. |
| `freezeAt` | shot-local frame where time stops (freeze frames, shattered panels) |
| `set` | a `SetSpec` ([directing.md › Elements](directing.md) › sets): `{ kind: "interior" | "exterior" | "stage", … , items: [{ type, pos, rot, scale, sw, sw2, text, on, n, keys }] }` |
| `setKeys` | animate set fields (`wall`, `wallDots`, `gap`, `tilt`, `drop`, `spin`…) |
| `bg` / `light` / `ink` | canvas colour behind everything, key light direction (world, *towards* the light), ink width multiplier (1–1.25) |
| `camera` | `CamKey[]`: `{ f, v: { pos, target, fov, roll }, ease }` — use `frameCam(target, dir, worldHeight, frac, fov, roll)`; `frac` = fraction of the **canvas** height the subject fills (≈ 0.21–0.25 when the shot is seen through a band panel of a 3-up page, 1 when full screen). `dollyKeys` (vertigo), `orbitKeys` (arc) |
| `shakes` | `[{ at, dur, amp, seed }]` 3D camera shakes (0.02 rumble … 0.09 big hit) |
| `actors` | `[{ cast, pose: PoseKey[], expr: ExprKey[], anchor?, torso?, head?, heldR?, heldL?, holdRotR?, holdRotL?, shadow? }]` |
| `props` | `[{ kind, keys, from?, to? }]` — kinds: `item` (any library item / story element), `phone`, `bubble`, `shatterBubble`, `sign`, `thoughtCloud`, `thoughtTrail`, `steam`, `wisps`, `heart`, `bowl`, `spoon`, `hearts`, `buzz`, `impactStar` |

**Poses** (`PoseKey.v`, cumulative — each key only lists what changes): `pos [x,0,z]`, `rotY` (radians, 0 faces the camera at +z), `squash` (1; 0.86 shrink, 1.08 stretch), `pelvis [x,dy,z]` (sitting: dy ≈ −0.36…−0.42 with `footL/footR` forward), `spine [bend, twist, lean]`, `head [nod, turn, tilt]`, `shrug`, `handL/handR [x,y,z]` (torso space: shoulders at y 0.7, x ±0.33; mouth ≈ [0, 1.0, 0.45]; above head ≈ y 1.2), `elbowL/R` (pole), `fistL/R` 0–1, `twistL/R`, `footL/R` (root space, ankle y 0.08), `kneeL/R`. **Expressions** (`ExprKey.v`): start from `EXPR.<name>` and override fields (`browIn`, `browUp`, `eyeOpen`, `eyeSize`, `pupil`, `look [x,y]`, `eyeMode` open/happy/shut/heart/star, `mouth` smile/frown/flat/wobble/open/grin/shout/chew/o/smirk, `mouthOpen`, `mouthW`, `puff`, `blush`, `sweat`, `tears`, `tremble`, `blink`). **Discrete values switch half-way through an eased move** — add a hold key just before a change (`{ f: word - 3, v: { ...same } }`) so a face or mouth switches on the word, not early.

**Tested pose recipes** (torso space; `±` = left / right hand):
| pose | keys |
|---|---|
| sitting | `pelvis: [0, -0.36, 0], footL: [0.19, 0.08, 0.52], footR: [-0.19, 0.08, 0.5]` (seat ≈ 0.5–0.6 high) |
| phone in both hands, screen to the face | `handL: [0.17, 0.42, 0.36], handR: [-0.17, 0.42, 0.36], elbowL: [0.7, -0.6, -0.2], elbowR: [-0.7, -0.6, -0.2], twistL: -0.4, twistR: 0.4` + torso prop phone `pos: [0, 0.5, 0.42], rot: [1.1, Math.PI, 0]` (screen to the camera instead: `rot: [0.15, 0, 0]`, `pos: [0, 0.6, 0.45]`) |
| hands on hips | `handL: [0.37, 0.12, 0.02], handR: [-0.37, 0.12, 0.02], elbowL: [1, 0.1, -0.35], elbowR: [-1, 0.1, -0.35], fistL: 1, fistR: 1, twistL: 0.6, twistR: -0.6` |
| raised fist / oath hand | `handR: [-0.64, 1.3, 0.25], elbowR: [-1, -0.4, 0.2], fistR: 1` (oath: `fistR: 0`). Keep the hand **well outside the head** (x ≈ ±0.6) or it reads as a salute / covers the face |
| hands over the mouth | `handL: [0.07, 1.0, 0.46], handR: [-0.07, 1.0, 0.46], elbowL: [0.9, -0.5, 0.1], elbowR: [-0.9, -0.5, 0.1], fistL: 0, fistR: 0, twistL: -1.2, twistR: 1.2` |
| reaching forward | `spine: [0.24, 0, 0], handL: [0.14, 0.88, 0.62], handR: [-0.14, 0.82, 0.6], elbowL: [0.6, -0.6, 0], elbowR: [-0.6, -0.6, 0], fistL: 0, fistR: 0` |
| stomp | foot up `footR: [-0.15, 0.42, 0.2], squash: 0.93` → down on the word `footR: [-0.17, 0.08, 0.14], squash: 1.08` → `squash: 1` (+ `impactStar` prop and a shot shake) |
| cower / shrink | `squash: 0.86, shrug: 1, spine: [0.14, 0, 0], head: [0.18, 0, 0]` |

**Cameras that keep faces:** high angle → `dir` y ≤ 0.6 (a steeper camera shows only the top of the head); low "hero" angle → `dir` y ≈ −0.3 … −0.4; close-up → `worldH` ≈ 1.2–1.5; medium → 2.5–3.5; wide → 4–8.

Props in hands: `heldR: { kind: "item", keys: [{ f: 0, v: { type: "mug" } }] }` + `holdRotR`; a two-handed object → `torso: [{ kind: "phone", keys: [{ f: 0, v: { pos: [0, 0.5, 0.42], rot: [1.1, Math.PI, 0], screen: {…} } }] }]` with both hands targeting its sides. Phone screens: `{ kind: "chat", title, messages: [{ from: "me" | "them", text? | scribble?, reveal? }], typing?, read? }`, `{ kind: "notif", app, title, text, time? }`, `{ kind: "balance", label, amount, note?, alert? }`, `{ kind: "lock", time, date?, notif? }`.

### Panels — the page
`panel(shotId, from, to, ...segments)` builds a panel's whole life. Quads come from `LAYOUTS.<name>()[i]` (splash, page, twoUp, threeUp, fourUp, grid4, twoCol, bigTop, bigBottom, strip3, diagonal, inset) or your own `[[x,y]×4]` (clockwise, 1080×1920 px). Later panels draw on top.
- **enter:** `enter.cut(at, quad)`, `enter.slam(at, quad, "zoom"|"left"|"right"|"top"|"bottom")`, `enter.slide(at, quad, from)`, `enter.iris(at, quad)`, `enter.slash(at, "right"|"left", hold)` (diagonal split, then full screen)
- **move:** `move.expand(at, dur, to?)` (→ full screen), `move.collapse(at, quad)` (→ printed panel), `move.fall(at, dur, dir)`, `move.drift(at, dur, [dx,dy], rot)`, `move.zoom(at)`, `move.irisOut(at, dur)`, `move.shatter(at, dur, impact, cuts)`
- The content of a panel is a full 1080×1920 canvas centred on the panel; a band panel shows the middle strip → frame the subject with `frameCam(…, frac ≈ 0.22)` while it is a band, then move the camera to `frac 1` while the panel expands.
- `page.cam` (2.5D move over the page: x, y, scale, rot, tiltX, tiltY) and `page.shakes` (`{ at, dur, amp }` in px, ≤ 14).

**Landscape.** A story is always written in 1080×1920 px. `--wide` maps `LAYOUTS.*`, `FULL`, `enter.slash` and your own quads to the wide page automatically (band → column, tall / page-sized → same place, small block → same size); `pairWide(myQuad, myWideQuad)` (1920×1080 px, clockwise from top-left) sets a landscape twin by hand. Cameras need no change: keep `frac` = the share of the 1920 canvas height as before.

### FX — `fx.*`
`impact(at, to, text, {x,y,size,rot,fill,font:"impact"|"title"})` · `caption(at, to, text, {x,y,size,fill})` · `burst(at, dur, {x,y,r,fill,inner})` · `speed(from, to, {cx,cy,inner,opacity,color})` · `flood(at, dur, to, origins)` · `flash(at, dur, color)` · `sfxText(at, to, text, {x,y,size,rot,fill})` (onomatopoeia) · `impactFrame(at, dur)` · `stamp(at, to, text, {x,y,size,rot,color})` · `shock(from, to, x, y, r)` · `halftoneWipe(at, dur, to, {color, reverse})`. Screen coordinates are 1080×1920 px; keep lettering inside x 64–920, y 230–1450.

Every positioned cue accepts `wide: { x, y, size, rot, r, cx, cy, inner }` (1920×1080 px) to override its automatic landscape placement, e.g. `fx.impact(at, to, "DUG!", { x: 820, y: 720, size: 120, wide: { x: 1500, y: 300 } })`; `fx.shock(from, to, x, y, r, { wide: {…} })`.

### Sound — `sfx(name, at, volume, {duck, until})`
Transitions and FX get their sounds automatically (`autoSfx`, default on).

#### The sound layer

Every PANELVERSE film has a sound layer built by `pv-make` (offline, deterministic): the VO + synthesised effects, ducked under the narration, then mastered to −14 LUFS by the final render.
- **Kit:** `scripts/pv-sfx.mjs` builds 45 original sounds into `public/sfx/pv-*.wav` (no samples, nothing to license): tap, tap2, send, blip, ding, pop, buzz, buzz1, punch, punchDry, freeze, vertigo, bloop, cloud, slam, whoosh, whooshShort, swish, hit, boom, hiss, shatter, slap, bigShatter, rumble, crack, tamat (boom + crash), splat, scratch, room (room tone), tick, blow, clink, nom, chew, sparkle, stamp, ring, kaching, coins, page, boing, gulp, heartbeat, sadTrombone.
- **Automatic:** each panel move and FX gets its sound on its event frame (slam → slam, slide/expand/collapse → whooshShort, iris/fall → whoosh, slash → swish, shatter → bigShatter, zoom → pop; impact lettering → punchDry, caption → tick, burst → boom, flood → 3 splats, sfxText → hit, impactFrame → punch, stamp → stamp, shock → freeze, halftoneWipe → cloud). `autoSfx: false` turns it off.
- **Yours:** `sfx(name, at, volume, { duck, until })` for story actions the engine cannot know (a stomp, a phone ring, a bite, coins falling, room tone for a quiet reveal). Volumes are relative to the VO (= 1): 0.1–0.2 small, 0.25–0.35 normal, 0.4–0.6 big hits.
- **Ducking:** while the narrator speaks, effects dip to 30 % (from the word timings). `duck: 0` = never ducked (rare), `0.4–0.6` = partly. `until` hard-stops a sound with a 6-frame fade (use it on a cut to silence, e.g. the calm reveal).
- **Taste:** put the loudest hits in the VO's pauses, keep one sound per event (no stacks), let a calm beat be quiet (room tone only). The narration must always read first: never add a voice, music with lyrics, or speed up / trim the VO.

## Elements — what exists (and how to add your own)

See them: `node scripts/stills.mjs out/catalog 0,1,2,3,4,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24 PanelverseCatalog 0.5` renders the catalog pages (items, cast, expressions, sets, stage looks, layouts, FX) — look at them before writing a story. Story elements registered in `elements.tsx` appear in the catalog too.

### Library items (`set.items[].type` or prop `{ kind: "item", keys: [{ f, v: { type, pos, rot, scale, sw, sw2, text, on, n } }] }`)
Every item stands on y = 0 at its origin; wall items hang centred on their origin facing +z (back wall at z = −2.36). `sw`/`sw2` = palette swatches, `text`/`sub` = lettering on signs, `on` = a state (lit, ringing, open…), `n` = a count.

| item | what / options |
|---|---|
| `bed` | bed 3.4×0.7×2.2 (sw blanket, sw2 frame) |
| `sofa` | two-seat sofa 2.2×1.0×0.9, seat height 0.5 |
| `chair` | chair, seat height 0.5 (sw) |
| `stool` | round stool, seat height 0.5 |
| `table` | table 2.0×0.86×1.1 (sw top, sw2 legs); `on` = cloth drop to hide legs |
| `desk` | office desk 1.8×0.86×0.9 with drawer block |
| `counter` | shop / kitchen counter 2.6×1.0×0.7 (sw front, sw2 top) |
| `shelf` | bookshelf 1.2×2.0×0.4 with books |
| `wardrobe` | wardrobe / lemari 1.3×2.2×0.6 |
| `door` | wall door 1.0×2.3 (wall item; `on` = ajar) |
| `window` | wall window 1.3×1.5 (`on` = night sky with moon, else day sky with clouds; sw frame) |
| `frame` | wall picture frame 0.9×0.7 with a simple graphic (sw art colour); `text` = lettering instead |
| `poster` | wall poster 0.9×1.25 with star (sw) |
| `clock` | wall clock (t = seconds shown; n = hour hand position 0..12) |
| `calendar` | wall calendar page (text = big date, sub = month) |
| `sign` | standalone sign board with lettering (text, sub, sw board colour) on a post |
| `lamp` | desk lamp (stands on a table top) |
| `bulb` | hanging lamp (hangs down from its origin, 1.3 cord) |
| `plant` | potted plant 0.9 tall (sw pot) |
| `tv` | TV on a low cabinet (`on` = bright screen) |
| `fridge` | fridge 0.8×1.9×0.7 |
| `rug` | floor rug (flat, sw) |
| `laptop` | open laptop (`on` = screen lit) |
| `phone` | phone lying on a surface, screen up (text = notification text) |
| `book` | stack of n books |
| `mug` | mug (sw); `on` = steam |
| `plate` | plate of food (sw food colour: rice/noodle/bakso…) |
| `glass` | glass of iced drink with straw (sw drink) |
| `bottle` | sauce bottle (sw) |
| `money` | stack of n banknotes (sw note colour; text = value on top note) |
| `coin` | coin (stands upright) |
| `wallet` | wallet (`on` = flipped open and empty) |
| `bag` | shopping bag (sw, text = label) |
| `backpack` | backpack (sw) |
| `gift` | gift box (sw box, sw2 ribbon) |
| `envelope` | envelope / letter (stands upright; text = label) |
| `alarm` | alarm clock (`on` = ringing shake) |
| `trophy` | trophy |
| `umbrella` | open umbrella (sw) |
| `atm` | ATM / cash machine 0.9×1.8 (text = screen lettering) |
| `tree` | stylised tree 3.2 tall (sw foliage) |
| `bush` | bush 0.8 tall |
| `streetlamp` | street lamp 3.6 tall (`on` = lit) |
| `bench` | park bench 1.8 wide, seat 0.48 |
| `building` | building façade w×h (n = floors, sw wall, sw2 window, text = shop sign) |
| `car` | toy-like car 2.4 long (sw body) |
| `scooter` | motor scooter (parked) 1.7 long (sw body) |
| `question` | 3D question mark (sw) |
| `exclaim` | 3D exclamation mark (sw) |
| `star` | chunky comic star (sw) |
| `heart` | heart (sw) |
| `bolt` | lightning bolt (sw) |
| `arrow` | big comic arrow pointing up (rotate it; sw) |
| `flame` | stylised flame (sw outer; flickers) |
| `cloud` | puffy sky cloud (sw) |
| `rain` | rain cloud with falling drops (animated) |
| `sun` | comic sun with rays |
| `moon` | crescent moon |

### People — `cast`
`LOOKS.<name>` presets, or `look({ id, skin, hair, hairSw, top, topSw, innerSw, bottom, bottomSw, shoes, build, glasses, mustache, beard, tie, lashes, blush, browW })`:
- **skin** `skinA` (sawo matang) · `skinB` · `skinC` (light) · `skinD` (deep) — **hair** quiff · short · buzz · bob · long · ponytail · bun · curly · hijab · cap · bald (`hairSw` = hair, hijab or cap colour: hair, hairBrown, hairGrey or any swatch) — **top** tee · longsleeve · shirt · jacket · hoodie · tunic · dress — **bottom** pants · shorts · skirt — **build** kid · teen · adult · elder · big — **glasses** false or a swatch.

| preset | look |
|---|---|
| `raka` | id: "raka", skin: "skinA", hair: "quiff", top: "tee", topSw: "yellow", bottomSw: "blue", shoes: "red", browW: 1.1 |
| `dinda` | id: "dinda", skin: "skinB", hair: "hijab", hairSw: "teal", top: "tunic", topSw: "red", bottomSw: "navy", shoes: "white", lashes: true, browW: 0.85 |
| `sari` | id: "sari", skin: "skinC", hair: "bob", hairSw: "hair", top: "longsleeve", topSw: "teal", bottom: "skirt", bottomSw: "yellow", shoes: "ink", lashes: true, browW: 0.85 |
| `bima` | id: "bima", skin: "skinD", hair: "curly", top: "hoodie", topSw: "red", bottomSw: "dark", shoes: "white", browW: 1.15 |
| `ayah` | id: "ayah", skin: "skinA", hair: "short", top: "shirt", topSw: "sky", innerSw: "white", bottomSw: "dark", shoes: "brown", mustache: true, build: "big", browW: 1.2 |
| `ibu` | id: "ibu", skin: "skinB", hair: "hijab", hairSw: "pink", top: "dress", topSw: "purple", bottom: "skirt", bottomSw: "purple", shoes: "brown", lashes: true, browW: 0.85 |
| `bos` | id: "bos", skin: "skinC", hair: "short", hairSw: "hairGrey", top: "jacket", topSw: "navy", innerSw: "white", tie: true, bottomSw: "navy", shoes: "ink", glasses: "ink", build: "big", browW: 1.2 |
| `adik` | id: "adik", skin: "skinB", hair: "ponytail", top: "tee", topSw: "pink", bottom: "shorts", bottomSw: "blue", shoes: "yellow", build: "kid", lashes: true, blush: 0.4, browW: 0.8 |
| `nenek` | id: "nenek", skin: "skinB", hair: "bun", hairSw: "hairGrey", top: "tunic", topSw: "green", bottom: "skirt", bottomSw: "brown", shoes: "brown", glasses: "brown", build: "elder", lashes: true, browW: 0.8 |
| `ojol` | id: "ojol", skin: "skinD", hair: "cap", hairSw: "green", top: "jacket", topSw: "green", innerSw: "ink", bottomSw: "dark", shoes: "ink", browW: 1.1 |
| `kasir` | id: "kasir", skin: "skinC", hair: "ponytail", hairSw: "hairBrown", top: "shirt", topSw: "red", innerSw: "white", bottomSw: "dark", shoes: "ink", lashes: true, browW: 0.85 |
| `teman` | id: "teman", skin: "skinA", hair: "buzz", hairSw: "hairBrown", top: "jacket", topSw: "orange", innerSw: "white", bottomSw: "blue", shoes: "white", glasses: "ink", browW: 1.05 |

Make the cast fit the story (a boss in an office, ibu at home, a kid for a school memory) and vary looks between videos — change hair, outfit colours, build, glasses.

### Expressions — `EXPR.<name>` (then override any field)
`angry` · `bliss` · `calm` · `cold` · `concerned` · `confused` · `cry` · `determined` · `embarrassed` · `guilty` · `hopeful` · `laugh` · `love` · `neutral` · `sad` · `shocked` · `sleepy` · `smug` · `starry` · `worried` · `yum`

### Sets
`{ ...SET_PRESETS.<name>, wall: "teal", items: [...] }` — always remix (colours, items, time).

| preset | kind |
|---|---|
| `bedroomNight` | interior |
| `warung` | interior |
| `cafe` | interior |
| `office` | interior |
| `classroom` | interior |
| `kitchen` | interior |
| `livingroom` | interior |
| `street` | exterior |
| `park` | exterior |
| `shop` | interior |

**interior** `{ kind: "interior", floor, floorDots, wall, wallDots, wainscot, sideWall: none|left|right|both, items }` · **exterior** `{ kind: "exterior", time: day|sunset|night, ground, road, items }` · **stage** `{ kind: "stage", look, a, b, items }` with looks `burst` (rays, `spin`), `spotlight` (interrogation lamp), `split` (two-colour versus), `tunnel` (speed rings), `paper` (blank page), `dots` (halftone field), `cliff` (`gap`, `tilt`, `drop` + anchors `cliff-left` / `cliff-right` for actors), `void`.

### Story props (shot `props`, actor `torso` / `head` / `heldR` / `heldL`)
`item` · `phone` (screen: chat / notif / balance / lock) · `bubble` (`content`: text / squiggle / dots / icon ?, !, ?!, …, zzz, heart, Rp) · `shatterBubble` · `sign` (inked card with lettering) · `thoughtCloud` · `thoughtTrail` · `steam` · `wisps` · `heart` (crack / split) · `bowl` (bakso) · `spoon` · `hearts` · `buzz` · `impactStar`.

### Layouts, transitions, FX, sounds
Layouts: splash · page · twoUp · threeUp · fourUp · grid4 · twoCol · bigTop · bigBottom · strip3 · diagonal · inset(corner). Transitions: enter.cut / slam / slide / iris / slash, move.expand / collapse / fall / drift / zoom / irisOut / shatter. FX: impact · caption · burst · speed · flood · flash · sfxText · impactFrame · stamp · shock · halftoneWipe. Sounds: [directing.md › Story format](directing.md) › The sound layer.

### Your own elements
Anything the script needs that is not here — build it in the story's `elements.tsx` ([directing.md › Making the story's own elements](directing.md)). That is expected for every video.

## Making the story's own elements (`elements.tsx`)

Every PANELVERSE video gets at least one element designed for its script (the lint checks it). Build it in `src/pv-stories/<id>/elements.tsx` from the same inked, cel-shaded primitives as the library, so it matches the style exactly. Never load images, models or fonts from the internet.

```tsx
import { registerItems } from "../../kits/panelverse/engine/three/sets.tsx";
import { Toon } from "../../kits/panelverse/engine/three/Toon.tsx";
import { G, starShape, roundedRectShape } from "../../kits/panelverse/engine/three/geometries.ts";
import { Sign, Phone } from "../../kits/panelverse/engine/three/props.tsx";
import { LIB } from "../../kits/panelverse/engine/three/library.tsx"; // reuse items inside yours: LIB.mug.render({ f })

registerItems({
  struk: {                      // a long shopping receipt that unrolls (t = 0..1)
    desc: "receipt unrolling from a hand (t = 0..1)",
    render: ({ t = 1, text = "TOTAL Rp 487.000" }) => (
      <group>
        <Toon geo={G.roundedBox(0.36, 0.06, 0.06, 0.02)} sw="grey" outline={3} position={[0, 0, 0]} />
        <group scale={[1, Math.max(0.02, t), 1]}>
          <Sign text={text} font="letter" w={0.32} h={1.2} sw="white" position={[0, -0.62, 0]} depth={0.01} />
        </group>
      </group>
    ),
  },
});
```
Then list `"struk"` in `story.elements` and use it as a set item `{ type: "struk", pos, … }` or a keyed prop `{ kind: "item", keys: [{ f, v: { type: "struk", pos, t: 0 } }, { f: W.at("total"), v: { t: 1 }, ease: "out" }] }` (any field — `t`, `on`, `n`, `text`, `sw` — can be animated).

### Building blocks
- `<Toon geo sw mat outline position rotation scale />` — one mesh with cel shading, halftone and its own ink contour. `sw` = a palette swatch (`"red"`, `"teal"`, `"paper"`, `"metal"`, `"skinA"`…, see `theme/palette.ts`). `outline` = ink width in px (2–5; 0 for flat graphic details like pupils, lettering bars). `mat`: `{ flat: true }` (graphic fill, no shading), `pattern: 0.1–0.4` (all-over Ben-Day dots), `spec: 1, specSize: 0.03–0.08` (glossy highlight), `cut` (shadow amount: −1 none … 0.3 more), `side: "double"` (open shells), `dotOnly` (dots only: shadows, light beams, blush).
- Geometry (`G.*`): `sphere()`, `sphereLo()`, `cylinder(rTop, rBot, seg)` (unit height, centred), `limb(rTop, rBot)` (unit height from 0 to 1), `capsule(r, len)`, `cone(seg)` (`cone(3)` = triangle, `cone(4)` = diamond), `roundedBox(w, h, d, r)`, `torusArc(radius, tube, arc)`, `sphereCap(key, thetaStart, thetaLen)`, `lathe(key, [[r, y], …])` (bottom → top, vases, bowls, bottles), `extrude(key, () => shape, depth, bevel)` with `starShape(r1, r2, n)`, `roundedRectShape(w, h, r)` or your own `three` `Shape`, `tube(key, points, r)` (wires, steam, hair strands), `heart()`, `circle()`, `plane()`. Cached geometry needs a **unique key** per shape.
- Ready parts: `<Sign text sub w h sw font />` (inked card with lettering), `<Phone screen={…} />`, `LIB.<item>.render({ f, sw, on … })`.
- The render function receives `{ sw, sw2, text, sub, on, n, t, f }` (`f` = shot frame for idle motion such as wobble, flicker, steam).

### Rules
- **Scale:** a standing person ≈ 2.7 tall, head ≈ 0.8, hand ≈ 0.2, table top 0.86, door 2.3. Stand the element on y = 0 (wall items: centred, facing +z).
- **Shapes:** rounded, chunky, few parts (5–20 meshes). Smooth geometry gives clean ink; avoid razor-thin parts (< 0.015) — they flicker.
- **Layers:** never stack shells of nearly the same size (two lathes or spheres a few mm apart) — their ink hulls fight and flicker. Build layered things as separate bands / parts that touch, or scale the outer one ≥ 6 % larger.
- **No big near-white fills:** large flat areas in `"white"` or `#fff`-like colours filling > 12 % of the frame trip the "blown highlights" QA. Use `"paper"` for big surfaces (pages, screens, cards); keep `"white"` for small accents.
- **Colour:** the six core colours first (ink, paper, yellow, red, blue, teal), one or two accents. Lettering only via `Sign` (bundled comic fonts) and spelled in Indonesian correctly.
- **Meaning:** the element must carry a beat (the thing the VO talks about, a metaphor, a gag). Place it where the camera sees it, big enough to read on a phone.
- **Check it alone first:** register it, run `node scripts/stills.mjs out/catalog 0,1,2,3,4,5,6,7 PanelverseCatalog 0.5` (story elements appear on the last item pages) and look before building the film around it.
- Never edit `src/kits/panelverse/` for one video; everything specific lives in the story folder.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠