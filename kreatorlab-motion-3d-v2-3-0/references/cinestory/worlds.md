# CINÉSTORY — worlds, objects, actions and limits

> **The script's place comes first.** Write the location the script describes as data. The built-in
> worlds and the ready-made worlds are accelerators for a script that really happens in that kind of
> place, never a menu to fit a story into.

## Choosing a world

1. **The place the script describes** → its own `stories/<id>/<name>.world.json`: the rooms, the
   outside and the objects the script names. A place none of the ready sets has (a hospital, a market,
   a forest, a warung by the rails…) is always a new world.
2. **A ready world** only when the script really happens in that kind of place — and then as an
   **adapted copy** in `stories/<id>/` (the script's own rooms, objects, materials, time), so two films
   never share the same world as is.
3. Never move a story into a ready world because it exists, and never drop a place the script names
   because no ready world has it — that place is built. A new world you will need again (same series)
   goes into `worlds/` so the next part finds it.

`node scripts/worlds.mjs` lists the ready worlds and every `stories/*/*.world.json` made before (the
analyzer lists them too); `node scripts/worlds.mjs <id>` prints every place with its marks, seats /
beds, objects (targets), doors and set props. In `story.json`: `"world": "<id>"`.

A story uses **one world**: a consistent set of places sharing one coordinate plan, so a location
looks the same in every scene. Places are cut between (people do not walk from one place to another;
start the next scene with them already there); inside a place people walk in straight lines between
marks (in a dynamic world a place may span several rooms — then they can walk through).

- **mark** — where someone stands / sits / lies (`scene.cast.<id>.at`, `beat.to`).
- **POI** — something to look at, point at, show, or label (`target`, `show`, `ui.callout.poi`). A
  mark name or a cast id also works as a target.
- **set prop** — something that changes over the film (`scene.set`, `beat.set` with `fade` seconds).
- **times** — time of day per scene (`scene.time`: `night` `dusk` `dawn` `day`), which sets sky,
  sun/moon and practical lights.

Choosing a built-in: lighthouse, sea, fishermen, keeper, storm (waves, wind and thunder by sound; no
rain), coast, island, boat → `coast`. Boarding house, bedroom, corridor at night, roommates, "kos",
dorm, front yard/terrace → `kos`. Brain, perception, memory, "why do we…" → the `mind` studio (any world).

## Ready-made and built-in worlds

Ready-made (`worlds/*.world.json`, finished tested sets; full place/prop/object tables in the detail
file below):

| world | places | times | for |
|---|---|---|---|
| `rumah` | `ruang-tamu`, `dapur`, `kamar`, `lorong` (back corridor, old wardrobe, bathroom + back door), `teras` | night, day, dusk, dawn | family, home, a knock at the door, a parcel, horror at home |
| `sekolah` | `kelas` (blackboard, teacher's desk, 12 desks), `koridor`, `lapangan` | day, dusk, night | school days, exams, a teacher, bullying (words, looks, aftermath — no fights), school horror |
| `kantor` | `kantor` (open-plan, 23 desks), `pojok-printer`, `cctv` (fixed CCTV view) | night, day, dusk | work, overtime, a boss, office mystery / horror |
| `minimarket` | `toko` (checkout + QRIS, shelves, glass door), `jalan` | day, dusk, night | shopping, money, prices, a cashier, a street at night |
| `perpustakaan` | `ruang-baca`, `taman` (park path, benches, lamps) | day, dusk, night | reading, studying, a quiet park |

Built-in worlds:

- **`coast`** — rocky headland, red-and-white lighthouse, keeper's cottage, open sea; times `night`
  `dusk` `dawn` `day`. Places: `cliff` (exterior), `gallery` (lighthouse balcony), `cottage`
  (interior: desk/logbook, bed), `sea` (out on the water by the fishing boat; **no marks** — no people
  on the water). Key props: `beam`, `lamp`, `seaLight` (distant light that blinks as swells hide it),
  `boat` (1 reveals the outrigger that carries it; best at `dawn`/`day` in `sea`), `fog`, `waves`,
  `door`. Night is the signature: moon glitter, beams sweeping, fog halos. Long-lens shots from the
  cliff or through the cottage window find the sea light automatically with `show: "light"`.
- **`kos`** — Indonesian boarding house: bedroom, 16 m hallway with seven doors, front yard; times
  `night`, `day`. Places: `room`, `hall`, `yard`. Key props: `door`, `tubes`, `fan`, `vent`, `coat`
  (long black raincoat at the hall's end — reads as a dark figure from the middle), `pile`, `gudang`.
  The hall at night is moonlit; the "lights on, it was nothing" moment is staged `walk` to mark
  `switch`, `reach` with `target: "switch"`, then `set: { "tubes": 1 }` on the next word.
- **`mind`** (every world) — studio: glass brain floating in deep-blue neural space, carpet footsteps.
  POIs: `brain`, `front`, `top`, `back`, `left`, `right`. Use for 1–3 short explanation beats with
  `ui` (callouts, cards, steps), mood `science` (no letterbox), only where the script is about the
  brain/thoughts — explain with the story's own world otherwise.

## Dynamic worlds (world.json)

When no built-in world fits, write the location as data: `stories/<id>/<name>.world.json` (or
`worlds/<name>.world.json` to reuse). The engine builds the 3D set, terrain, light rig, camera space,
collision, walk navigation and automatic marks/POIs — no code. Complete working example:
[examples/perpustakaan/perpustakaan.world.json](examples/perpustakaan/perpustakaan.world.json)
(reading room in a park: interior + exterior, doors, windows, paths, trees, lamp posts).

**Coordinates and scale.** Metres, **y is up**, floor y = 0. `yaw` radians: 0 faces **+z (south)**,
π/2 faces +x (east), π faces −z (north), −π/2 faces −x (west). Walls: `north` = −z side, `south` =
+z, `west` = −x, `east` = +x. Real sizes: door 0.9 × 2.1, ceiling 2.8–3.4, corridor 2.2–3, desk top
0.75, counter 0.9–1.1, person 1.6–1.8. Interiors need ≥ 3.5 m clear width where people act — a room
too small makes every camera fail.

**Top level:** `id`, `doc`, `times` (subset of night/dusk/dawn/day), `rooms`, `ground`
(`{ size, material?, hills? 0–0.5, seed?, y? }`), `paths`, `buildings` (closed façades, not
enterable), `objects`, `scatter`, `lights`, `props` (`{ "<name>": { default, doc, sfx? } }`),
`places`, `fog` (0–1; 0.3–0.5 night forest, 0–0.2 indoors).

**Rooms** are closed boxes: `rect` [x0,z0,x1,z1], `height`, `floor`/`walls`/`ceiling` materials,
`openings` (wall, `at` = world x on north/south walls, world z on west/east; type `door`
`double-door` `window` `arch`; `w`/`h`/`sill`/`sign`/`glass` optional), `open: ["north", …]` for a
wall-less side. Rooms sharing a wall line and a doorway at the same spot connect. Every door gets an
automatic set prop with its id (0 shut, 1 open, creak/thud): your `id`, else `pintu-<sign>`,
`jendela-<n>`, `lengkung-<n>`. A room seen from an exterior place is a solid building for cameras.

**Objects placed:** `{ "use": "<id>", "id"?, "at": [x,z] | [x,y,z], "yaw"?, "scale"?,
"on"?: "<id>:top", "states"? }`. `[x,z]` stands on floor/terrain; `[x,y,z]` outdoors is height above
ground, indoors absolute y. Give an `id` to everything the story will name. Built-in organics:
`tree-pine`, `tree-broad`, `tree-palm`, `bush`, `fern`, `rock`, `log`, `grass-tuft`.

**Scatter:** `{ "use", "count", "area", "minDist"?, "scale"?, "seed"?, "avoid"? }` — instanced,
hundreds cost little; layer dense along the action, sparser to the horizon; ferns/grass tufts never
block people or cameras. **Lights:** `{ "type", "at", "id"?, "color"?, "i"?, "prop"?, "flicker"?,
"to"?, "target"? }`, types `panel`/`tube`, `bulb`, `lamp-post`, `string`, `spot`, `exit-sign`,
`lantern`/`fire` (campfire-scale only), `screen`; `prop` ties fixtures to a set prop. Night needs
motivated light at the action; the engine uses the nearest 5 fixtures per place plus soft fill.

**Places:** `{ "doc", "kind": "interior"|"exterior", "rooms"|"area", "marks", "view"?, "ambience"?,
"surface"?, "establish"? }`. Marks `{ at: [x,z], yaw?, seat?, bed?: { head, y }, doc }` go on open
floor, ≥ 0.4 m from furniture/walls, ≤ 0.8 m in front of anything touched. Ambience: `room` `hall`
`outdoor` `hospital` `market` `forest` (or the coast ones); surface (footsteps): `tile` `wood`
`stone` `grass` `sand` `metal` `carpet`.

**Automatic marks/POIs:** every object gets `<id>:front`, plus `<id>:seat`, `<id>:bed`,
`<id>:push`, `<id>:behind` when it has those anchors. Every object id, opening id, fixture id and
`<object>:<anchor>` is a POI. Ground sinks automatically under rooms (no flicker).

**Workflow:** sketch the plan (rooms, doors, where each beat happens, camera room) → write JSON →
build stills of a minimal story (one scene per place, a `wide` and an `establish`) and look → fix and
repeat → write the real story.

**Design rules:** coherent, not decorative — real size, doors lead somewhere, no 2D backdrops;
2.5–4 m open space around action; light the story points; density sells the place (corridor doors,
market crowding, 150+ forest trees); a market hall is open-sided with stalls in rows and signed
buildings around the square — never bare ground to the horizon.

Adding a world **in code** (only when the buyer agrees a new location is worth several hours of
building and look-checking) is in the detail file below.

## Objects from primitives (object.json)

Order of preference: **reuse** (`assets/objects/`, `library/objects/` — ready objects for homes,
schools, offices, shops, parks — built-ins) → **build from primitives** (new
`assets/objects/<id>.json`, reusable in every later film) → **report** what cannot be built well.
Never silently swap an important story object for a wrong shape (a "cat" made of boxes, a "motorbike"
that is a cube): tell the
user, and either keep it off screen / implied by sound, or use a stylised stand-in and say so in one
line. Examples that render well: [examples/perpustakaan/objects/](examples/perpustakaan/objects/) —
`bookshelf`, `reading-table`, `wooden-chair`, `park-bench`.

Primitives do well: furniture, containers, tools, signs, stalls, carts, medical equipment, simple
vehicles' parts (wheelchair, trolley), tents, lamps, simple stylised animals sitting still (an owl).
They do badly (report it): animals in motion, detailed vehicles (cars, motorbikes, bicycles),
stringed instruments, statues, anything recognisable by an organic silhouette.

Conventions: metres, y up, **origin on the floor at its centre, front faces +z** (rotate with `yaw`);
real dimensions (person 1.7 m); 5–30 parts, use `repeat`/`mirror` instead of copying. File name = `id`;
optional `hand: true` (carried in one hand), `walkable: true`, `bounds`. Built-ins (code, not JSON):
`tree-pine` `tree-broad` `tree-palm` (fronds look rough) `bush` `fern` `rock` `log` `grass-tuft`.
Part modifiers: `mirror: "x"|"z"`, `repeat: { n, step?, stepRot?, around? }`, `when: "<state>"`
(shown while state > 0.5), `glowState: "<state>"` (glow follows state 0..1).

Anchors: `seat` (sit), `bed`+`head` (→ `<id>:bed`), `front` (→ `<id>:front`), `top` (`putDown`,
`"on": "<id>:top"`), `behind` (→ `<id>:behind`), `push` (→ `<id>:push`), `grab`; anything else is a
target. Touch points ≤ 0.3 m from the edge the person is at. Materials: presets like `wood:#hex`,
`paint:#hex`, `glass`, `plastic:#hex`, `paper:#hex`, `asphalt`, or custom
`{ color, roughness, metal, emissive, glow, opacity, texture }`. White must be off-white
(`#d8d2c6`, `paper:#ddd6c6`) or it burns out under lamps.

**Check it — always:** `node scripts/objects.mjs --sheet <id>[,<id>…]` →
`out/look/objects/_sheet.jpg`, each object from two angles beside a 1.8 m person. Read it like a
stranger: obviously a wheelchair / stall / tent? Right size? Parts floating or sunk? Fix, re-run,
only then use it in the world.

## Acting library

`"do": <action>` on a beat; an action lasts until that person's next beat, poses blend over ≈0.45 s.
Everyone breathes, blinks, shifts weight and moves their eyes on their own. `target` (POI / mark /
cast id) aims head and eyes; expressions default per action (override with `face`). Posture is
standing, sitting (seat mark), lying (bed mark) or sitting up in bed; start a scene in a posture
with `scene.cast.<id>.do` (`stand` / `sit` / `lie`). *Stand-only* actions need the person standing —
the validator says what to do first.

- Any posture: `stand` (idle, looks at `target`), `look`, `startle`, `freeze`, `peer`, `point`,
  `reach`, `wave` (stand/sit), `phone` (needs `"prop": "phone"`; screen text = `phoneText`),
  `binoculars` (needs that prop), `raise` lantern/flashlight (needs that prop; with `target` the body
  turns and the beam aims), `think`, `nod`/`shake`, `sigh`, `talk` (only the person speaking),
  `shiver`, `lie`, `sleep`, `wake`.
- Stand-only: `turn`, `walk` (to mark `to`, straight line), `run`, `push` (object with handles).
- Transitions: `sit` (stand→sit on seat mark `to`), `standUp`, `write` (sit-only, at desk),
  `sitUp` (lie→sitting up in bed), `open`/`close` a door (`obj`), `kneel` (to a low `target`).
- Carrying: `pickUp`/`putDown` (`obj`/`target`), `give`/`receive` (hands what it carries to the
  `target` person, who receives automatically).

Full table with each action's auto camera and auto sound: detail file below.

**Walking.** Natural speed (≈1.15 m/s walk, 3 m/s run); if the next beat comes too early the walk
speeds up a little, else it is cut short with a ⚠ warning — give walks room (3–5 s for 3–5 m). In
dynamic worlds people walk around furniture, through doorways and over terrain (navigation grid); in
built-in worlds, straight lines between marks. Nobody walks from one place to another: cut to the
next place with them already at a mark (except a multi-room dynamic place).

**Faces:** `neutral calm alert fear panic squint read sleep drowsy smile laugh sad think uneasy
serious relief surprised curious`

## Interacting with objects

Objects keep their state for the rest of the film (pushed stays pushed; handed-over stays in hand).
Beats: `push` (needs `push` anchor), `pickUp` (within 1.3 m — walk to `"<obj>:front"` first; small
things `hand: true`), `putDown` (on `target`), `give` (both in scene, ≈1 m apart), `open`/`close`
(≤ 0.8 m in front of door), `kneel`, `write`, `raise`, `point`, `{ "move": { "obj", "to", "dur" } }`,
scene `{ "holding": "uang" }`, `{ "set": { "surat.visible": 1 } }` (every object has `visible`; hide
with `"states": { "visible": 0 }`). Full conditions: detail file.

**Reveals and exits.** A later reveal must NOT be on screen before its word: hidden or out of view,
appear on the reveal beat. A "leaving" object/stand-in: quick `move` (0.4–0.8 s) behind cover, then
`visible: 0` next word — never leave it sitting there, never an animal running off. Ids/anchors/auto
marks are valid targets; callouts follow moved objects; the validator reports gaps in plain words.

Interaction limits: one hand carries (right) — no two-hand carrying of big things, throwing, opening
drawers/lids by hand, or handing through a window; pushing goes in straight segments (tight turns
look stiff); doors open by set prop and the hand reaches toward the door without gripping exactly.

## Limits — be honest with the user

Works (tested): portrait 9:16 1080×1920 60 fps (default) and landscape 16:9 1920×1080 60 fps from
one VO (+ script), 25 s to a few minutes, each directed for its own frame; burned-in captions in
portrait (landscape: `.srt` only unless asked); optional user branding; built-in `coast`/`kos` + `mind`, the 5 ready worlds,
and dynamic worlds (night hospital ward, traditional market, night forest, library in a park, night
office); primitive objects with anchors/states/glow and interaction; automatic cameras avoiding
walls/furniture/foliage/people/the subject's head; geometry preflight + video QA + visual review gate;
VO timing without whisper.cpp (one global alignment; on 4 ElevenLabs VOs worst sentence ≤ 1.4 s off a
whisper reference, 0 of 195 sentences > 0.5 s off where times were known; words inside a phrase spread
by syllables ≈ ±0.3 s); the Indonesian analyzer (word roots, quotes, negation, conditionals,
screens/photos/mirrors, pronouns/"-nya", the story's own clock, places, unlisted nouns/unknown verbs
reported for a decision). Full test list: detail file.

Limited: stylised procedural people (no cloth/hair, simple hands, no lip-sync; up to 3 people, directed
for 1–2); flat-floor/terrain walking (no stairs/ladders/climbing, no leg IK on slopes); moved objects
do not block later paths; simple tree crowns; simple hand inserts; the analyzer is rule-based, not a
language model (read its REQUIREMENTS.md against the script; Indonesian only); synthesised sound less
organic than foley; tested on macOS Apple Silicon only.

**Not available** — keep the sentence, show the closest honest way, never fake it: animals that move,
crowds, vehicles driving, detailed vehicles (car, motorbike, bicycle; the built-in `kos` yard has one
simple parked scooter as set dressing) — report, keep off screen / by sound, or use a stylised
stand-in (an animal only sitting still) and say so in one line; fights, sports, dancing, swimming,
climbing, hugging, eating/drinking, falling; rain/snow particles, explosions, big fires (fire =
campfire/lantern flames only — tell a big fire with an orange/grey sky, smoke (`fog`), a glow behind
silhouettes, people reacting, a tag); real people's likeness, logos/brands, copyrighted characters.

Known gaps handled in data: no fixed CCTV shot type (a static CCTV angle is a place of its own —
`kantor` has `cctv` — or a `shot.subject` not in the scene, which holds the place's `establish` view);
screens cannot show a live camera picture (a monitor glows with text; show footage as a cut to a
full-frame `mood: "cctv"` view); `move` is [x, z] only (paper out of a printer = stepped states, a
laptop lid closing = instant state swap); a carried object is turned 90° from the body (lay hand-held
paper text along its local −x); each place lights itself with the 5 nearest fixtures (split a large
room into places with an `area`; a `screen` fixture is a fixed 0.5×0.32 m box without yaw — hide it
inside the device); no printer SFX (build from `machine` + `roll` + `click`), fluorescent hum only
in `hospital` ambience; no collared shirt top (`jacket` instead).

Portrait: tight spots film a person handling something in a corner only from behind — give handling
marks room; over-the-shoulder keeps the shoulder at about a third of the frame width; two people are
staggered in depth, never a wide side-by-side two-shot; wide geography reads as depth (rows,
corridors), not breadth; signs near the frame edge can be cut; in a wide shot a person can be small
and cards on a medium can touch the hairline.

## Detail Files

- `~/workspace/custom-skills/kreatorlab-motion-3d-v2-3-0/detail-cinestory-builtin-worlds.md` — full
  ready/built-in place, mark, POI, prop tables + library objects. `muse.read` for exact marks/POIs.
- `~/workspace/custom-skills/kreatorlab-motion-3d-v2-3-0/detail-cinestory-dynamic-worlds.md` — full
  `.world.json` schema, design rules, and adding a world in code. `muse.read` when authoring a world.
- `~/workspace/custom-skills/kreatorlab-motion-3d-v2-3-0/detail-cinestory-objects.md` — shape hints,
  worked chair file, full shape/material/anchor tables. `muse.read` when building an object.
- `~/workspace/custom-skills/kreatorlab-motion-3d-v2-3-0/detail-cinestory-acting-limits.md` — full
  acting/interaction tables and complete limits lists. `muse.read` for camera/sound or honesty checks.
