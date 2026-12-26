# CINÉSTORY — worlds, objects, actions and limits

> Merged in v2.2.0 from `worlds.md`, `dynamic-worlds.md`, `new-world.md`, `objects.md`, `actions.md`, `interactions.md`, `limits.md` to stay under the 200-file upload limit. Full tables live in the detail files listed at the end; this file keeps the decisions you make every film.

## The script's place comes first

Write the location the script describes as data. Built-in and ready-made worlds are accelerators for a script that really happens in that kind of place — never a menu to fit a story into.

1. **Script place** → its own `stories/<id>/<name>.world.json`: the rooms, outside and objects the script names.
2. **Ready world** only when the script really is in that kind of place, and then as an **adapted copy** in `stories/<id>/` (its rooms, objects, materials, time), so two films never share the same world as-is. The variasi ledger counts the same ready world as-is as the same `dunia`.
3. Never move a story into a ready world because it exists, and never drop a place the script names because no ready world has it — that place is built. A place none of them is (hospital, market, forest, warung by the rails…) is always a new world. A new world needed again in the same series goes in `worlds/`.

`node scripts/worlds.mjs` lists ready-made worlds and every `stories/*/*.world.json` made before; `node scripts/worlds.mjs <id>` prints a world's places with marks, seats/beds, objects, doors and set props. The analyzer lists them too. Complete example: [examples/perpustakaan/perpustakaan.world.json](examples/perpustakaan/perpustakaan.world.json) (reading room in a park: interior + exterior, doors, windows, paths, trees, lamps).

## Worlds: the shared vocabulary

A story uses ONE world: places sharing one coordinate plan, so a location looks the same in every scene. Places are cut between — people do not walk from one place to another; start the next scene with them already there. Inside a place, people walk in straight lines between marks (built-ins) or around furniture through doorways over terrain on the navigation grid (dynamic worlds; a place spanning several rooms of a dynamic world may be walked through).

- **mark** — where someone stands / sits / lies (`scene.cast.<id>.at`, `beat.to`).
- **POI** — something to look at, point at, show, or label (`target`, `show`, `ui.callout.poi`). A mark name or cast id also works as a target.
- **set prop** — something that changes over the film (`scene.set`, `beat.set` with `fade` seconds; numbers 0…1 unless noted).
- **times** — time of day per scene (`scene.time`): `night` `dusk` `dawn` `day` as the world supports; sets sky, sun/moon, practical lights.

Choosing built-ins: lighthouse, sea, fishermen, keeper, storm (waves/wind/thunder by sound; no rain), coast, island, boat → `coast`. Boarding house, bedroom, corridor at night, roommates, "kos", dorm, front yard/terrace → `kos`. Brain, perception, memory, "why do we…" → the `mind` studio (available in any world).

### Ready-made worlds (`worlds/*.world.json`)

Finished, tested sets in every CINÉSTORY project; `"world": "<id>"` in story.json.

| world | places | times | for |
|---|---|---|---|
| `rumah` | `ruang-tamu`, `dapur`, `kamar`, `lorong`, `teras` | night, day, dusk, dawn | family/home, knock at the door, parcel, night/home horror |
| `sekolah` | `kelas`, `koridor`, `lapangan` | day, dusk, night | school days, exams, teacher, bullying (words/looks/aftermath — no fights), school horror |
| `kantor` | `kantor`, `pojok-printer`, `cctv` | night, day, dusk | work, overtime, boss, office mystery/horror |
| `minimarket` | `toko`, `jalan` | day, dusk, night | shopping, money/prices, cashier, street at night |
| `perpustakaan` | `ruang-baca`, `taman` | day, dusk, night | reading, studying, quiet park |

Exact marks, POIs, doors and set props per place: see Detail Files.

### Built-in `coast`, `kos`, and `mind`

- **`coast`** — rocky headland, red-and-white lighthouse, keeper's cottage, open sea; places `cliff`, `gallery`, `cottage`, `sea`. Night is the signature: moon glitter, beams sweeping, fog halos. Props include `beam`, `lamp`, `seaLight` (distant light that blinks as swells hide it), `boat` (1 reveals the outrigger fishing boat carrying it; best at dawn/day in `sea`), `fog`, `waves`, `door`. The `sea` place has no marks. Long-lens shots from cliff/cottage window find the sea light automatically on `show: "light"`.
- **`kos`** — Indonesian boarding house; places `room`, `hall` (16 m hallway, seven doors), `yard`. Times: `night`, `day`. Props include `door`, `tubes`, `fan`, `vent`, `coat`, `pile`, `gudang`. The hallway at night is moonlit through the far window; stage lights-on as walk to `switch`, `reach` target `switch`, then `set: { "tubes": 1 }` on the next word. The raincoat on its hook reads as a dark figure from mid-hallway. Bedroom: bed (`lie/sleep/wake/sitUp`), desk chair (`sit`), fan, window.
- **`mind`** (every world) — deep-blue neural space, turning glass brain, carpet footsteps. Use 1–3 short explanation beats with `ui` (callouts on `front`/`top`/…, cards, steps), mood `science` (no letterbox), only where the script is about brain/thoughts — explain with the story's own world otherwise.

## Dynamic worlds (`world.json`)

When no built-in (`coast`, `kos`) fits, write the location as data: `stories/<id>/<name>.world.json` (or `worlds/<name>.world.json` to reuse across films). The engine builds the 3D set, terrain, light rig, camera space, collision, walk navigation and automatic marks/POIs from it — no code. `story.json` then says `"world": "<name>"`.

**Coordinates and scale.** Metres, **y up**, floor y = 0. `yaw` radians: 0 faces +z (south), π/2 +x (east), π −z (north), −π/2 −x (west). Walls: `north` = −z side, `south` = +z, `west` = −x, `east` = +x. Real sizes: door 0.9 × 2.1, ceiling 2.8–3.4, corridor 2.2–3 wide, desk top 0.75, counter 0.9–1.1, person 1.6–1.8. Interiors need ≥ 3.5 m clear width where people act — a room too small makes every camera fail.

**What the JSON carries** (full schema in Detail Files): top-level `id`/`doc`, `times`, `rooms` (closed boxes: walls/floor/ceiling, `openings` with automatic door set props), `ground` terrain, `paths`, `buildings` (closed façades, not enterable), `objects`, `scatter` (instanced copies — hundreds of trees cost little; layer a dense band along the action over a sparser one to the horizon; ferns/grass tufts never block), `lights` (each fixture lights the scene and shows its lamp; tie several to one prop with `prop`), `props`, `places`, `fog`.

**Places and automatic marks.** A place is `interior` (cameras stay inside its `rooms`) or `exterior` (cameras inside `area` ± margin, out of buildings/tree crowns). Put marks on open floor, ≥ 0.4 m from furniture/walls, ≤ 0.8 m in front of anything touched. Every object in a place gets automatic marks `<id>:front`, and `<id>:seat` / `<id>:bed` / `<id>:push` / `<id>:behind` where it has those anchors; automatic POIs are every object id, opening id, fixture id and `<object>:<anchor>`. Ground sinks automatically under rooms. Each place lights itself from the nearest 5 fixtures + soft fill — split a large room into places with an `area` if needed.

**Workflow:** 1) sketch floor plan in coordinates (rooms, doors, where each beat happens, camera room); 2) write JSON; 3) build stills of a minimal story (one scene per place, a `wide` and an `establish`) and look; 4) fix and repeat; 5) write the real story.

**Design rules that made the tests work:** coherent, not decorative — real sizes, objects against walls/in rows, doors lead somewhere, no 2D backdrops (distant buildings/trees are real geometry); leave 2.5–4 m open space around action (cameras retreat to 55 % distance when blocked, then another side, then a vantage mark); light the story points (bright practical at the key action, darker surroundings; night needs motivated light); density sells the place (corridor doors, 8+ market stalls with goods on every stall, 150+ forest trees — one prop per beat is not enough); market/street: open-sided hall plus `buildings` with signs around the square, never bare ground to the horizon (preflight warns "empty-surroundings"); hospital/office/school: rooms in a row along a corridor, signed doors, panels/tubes, handrails; night forest: dark ground, fog 0.4–0.5, two tree scatters, a path, warm practicals as the goal.

**Advanced coded worlds** — only when the buyer agrees a new location is worth several hours of building and look-checking; everything else in the engine stays untouched. Full contract in Detail Files.

## Objects (`object.json`)

Preference: **reuse** (`assets/objects/`, `library/objects/` — 38 ready objects for homes, schools, offices, shops, parks — built-ins) → **build from primitives** (new `assets/objects/<id>.json`, reusable in later films) → **report** what cannot be built well. Never silently swap an important story object for a wrong shape (a "cat" of boxes, a "motorbike" cube): tell the user, keep it off screen/implied by sound, or use a stylised stand-in and say so in one line.

Primitives do well: furniture, containers, tools, signs, stalls, carts, medical equipment, simple vehicles' parts (wheelchair, trolley), tents, lamps, simple stylised animals sitting still (an owl). They do badly (report it): animals in motion, detailed vehicles (cars, motorbikes, bicycles), stringed instruments, statues, anything recognisable by an organic silhouette. Examples that render well: [examples/perpustakaan/objects/](examples/perpustakaan/objects/) — `bookshelf`, `reading-table`, `wooden-chair`, `park-bench`.

Conventions: metres, **origin on the floor at its centre**, **front faces +z**; real dimensions (person 1.7 m; the sheet puts a 1.8 m person beside every object); 5–30 parts, `repeat`/`mirror` instead of copying. White things must be off-white (`#d8d2c6`, `paper:#ddd6c6`) or they burn out under lamps/flashlights. Anchors are named points used by actions: `seat`, `bed`+`head`, `front`, `top`, `behind`, `push`, `grab`, or any custom point as a target — put touch points within reach (writing/working ≤ 0.3 m from the edge). Built-ins in code, not JSON: `tree-pine`, `tree-broad`, `tree-palm` (fronds look rough), `bush`, `fern`, `rock`, `log`, `grass-tuft`.

**Check it — always:** `node scripts/objects.mjs --sheet <id>[,<id>…]` → `out/look/objects/_sheet.jpg`, each object from two angles beside a 1.8 m person. Read it like a stranger: obviously a wheelchair/stall/tent? Right size? Parts floating/sunk? Fix, re-run — only then use it in the world. Full shapes/materials/shape-hints/file format: Detail Files.

## Acting and interacting

`"do": <action>` on a beat lasts until that person's next beat; poses blend over ≈0.45 s. Everyone breathes, blinks, shifts weight and moves their eyes on their own. `target` (POI/mark/cast id) aims head and eyes; expressions default per action, override with `face`. Postures: standing, sitting (seat mark), lying (bed mark), sitting up in bed. Start a scene in a posture with `scene.cast.<id>.do` (`stand`/`sit`/`lie`); stand-only actions need standing — the validator says what to do first.

Core actions: `stand`, `look`, `turn`, `walk`/`run` (to mark `to`, straight line, natural speed ≈1.15 m/s walk, 3 m/s run — give walks room: 3–5 s for 3–5 m; too-early next beat speeds it up or cuts it short with a ⚠), `startle`, `freeze`, `peer`, `point`, `reach`, `wave`, `phone`/`binoculars`/`raise` (need that prop), `think`, `nod`/`shake`, `sigh`, `talk` (only the speaker), `shiver`, `sit`/`standUp`, `write`, `lie`/`sleep`/`wake`/`sitUp`. Faces: `neutral calm alert fear panic squint read sleep drowsy smile laugh sad think uneasy serious relief surprised curious`. Full action table with posture, auto camera and auto sound: Detail Files.

Objects keep their state for the rest of the film (a pushed wheelchair stays pushed; a handed-over bag stays in the other hand). Interaction beats: `push` (object with `push` anchor), `pickUp`/`putDown`, `give`/`receive`, `open`/`close` (door id), `kneel`, `write` at a spot, `raise` aiming flashlight/lantern, `point`, self-moving `move`, scene-cast `holding`, and `set: { "<id>.visible": 0 }` to hide/show (start hidden with `"states": { "visible": 0 }`). Object ids, anchors and auto marks are valid targets/destinations; callouts follow moved objects; a pushed/carried object never blocks its handler; the validator reports problems in plain words. **Reveals and exits:** what the story reveals later must not be on screen before its word — place it hidden or out of view, reveal on the beat; an object/stand-in that "leaves" moves quickly (0.4–0.8 s) behind cover, then `visible: 0` on the next word — never leave it sitting there, and never an animal running off.

Interaction limits: one hand carries (right) — no two-hand carrying of big things, throwing, opening drawers/lids by hand, or handing through a window; pushing is straight segments (tight turns look stiff); doors open by set prop, the hand reaches but does not grip the handle exactly.

## Limits — be honest with the user

Keep the sentence, show it the closest honest way, never fake it. Full tested/limited/gaps/portrait detail: Detail Files.

**Works (tested).** Portrait 9:16 1080×1920 60 fps (default) and landscape 16:9 1920×1080 60 fps from one VO (+ script), 25 s to a few minutes, each directed for its own frame; burned-in captions in the safe area (portrait; landscape `.srt` only unless asked); optional branding. Built-ins `coast`/`kos` + `mind`, the 5 ready-made worlds (one test scene per place), dynamic worlds from data (tested: night hospital ward, traditional market, night forest, library in a park, night office — buyer test "ABSEN PUKUL DUA"; v1.4.0 buyer tests: minimarket "what if", kos at night, two home horror films). Objects from primitives with anchors/states/glow; object interaction as above; automatic cameras avoiding walls/furniture/foliage/people/the subject's head; geometry preflight + automated video QA + written visual review gate. VO timing without whisper.cpp: one global alignment of script to VO speech segments (measured on 4 ElevenLabs VOs, 67–145 s: worst sentence ≤ 1.4 s off a whisper reference, median ≈ 0, no end drift; 0 of 195 sentences > 0.5 s off known times; inside a phrase ≈ ±0.3 s by syllables). Story analyzer in context (Indonesian): word roots, quotes, negation, conditionals, screens/photos/mirrors, pronouns/"-nya", second-person stories, protagonist double, the story's own clock ("pukul dua lewat tiga belas" → 02.13 → night), places/areas, implied objects, unlisted nouns and unknown verbs reported for a decision.

**Limited.** Stylised procedural people (no cloth/hair simulation, simple hands, no phoneme lip-sync); up to 3 people, scenes directed for 1–2. Walking on flat floors/terrain (dynamic) or straight lines (built-ins); no stairs, ladders, climbing, or leg IK on slopes. Objects moved during the film do not block later paths — keep paths clear by staging. Tree crowns are simple low-poly blobs/cones; palm fronds look rough; hand inserts readable but simple; building exteriors simple boxes. The analyzer is rule-based, not a language model — it got time/place almost always right and cast/key actions about half the time before its rules were extended; read its REQUIREMENTS.md against the script, it lists what it could not map instead of guessing; Indonesian only. Synthesised sound is clean and in sync but less organic than recorded foley. Word timing ≈0.3 s; tested on macOS Apple Silicon only.

**Not available.** Animals that move, crowds, vehicles driving, detailed vehicles (car, motorbike, bicycle — the `kos` yard's one simple parked scooter is set dressing only): report, keep off screen/by sound, or a still stylised stand-in said in one line. Fights, sports, dancing, swimming, climbing, hugging, eating/drinking, falling. Rain/snow particles, explosions, big fires (fire = campfire/lantern only; tell a big fire by orange/grey sky, smoke/fog, glow behind silhouettes, reactions, a tag — a row of campfires reads as dark frames with orange blurs). Real people's likeness, logos/brands, copyrighted characters.

**Known gaps (handled in data).** No fixed/security-camera shot type: use the `kantor` `cctv` place or a `shot.subject` not in the scene (camera holds the place's `establish` view). Screens cannot show a live camera picture (no render-to-texture): a monitor glows with text; show footage as a cut to a full-frame `mood: "cctv"` view. `move` is [x, z] only (paper out of a printer = stepped states; laptop lid = instant state swap). A carried object is turned 90° from the body (lay hand-held paper text along its local −x). A `screen` fixture is a fixed 0.5×0.32 m box without yaw — hide it inside the device. No printer SFX (build from `machine` + `roll` + `click`); fluorescent hum only in `hospital` ambience. No collared-shirt top (`jacket` instead); a bowed reading head hides the face in medium/close-up.

**Portrait limits.** Tight corners may only film handling from behind — give handling marks room. Over-the-shoulder keeps the shoulder at ~⅓ frame width. Two people side by side are shot staggered in depth, never a wide side-by-side two-shot. Wide geography reads as depth (rows, corridors), not breadth; in big places a whole figure can be small and cards on a medium can touch the hairline. Signs near the frame edge can be cut. Captions inherit the ±0.3 s word timing. Feet can read bare in some shoes.

## Detail Files

- `detail/cinestory-worlds/ready-and-builtin-worlds.md` — open with `muse.read` for exact ready-made/built-in places, marks, POIs, set props, times, footsteps and ambience (`rumah`, `sekolah`, `kantor`, `minimarket`, `perpustakaan`, `coast`, `kos`, `mind`), and the `library/objects/` list.
- `detail/cinestory-worlds/dynamic-world-schema.md` — open with `muse.read` when writing/debugging a `world.json`: top-level fields, rooms/openings/materials, object placement, scatter, light types, places/marks, automatic marks/POIs, full design rules.
- `detail/cinestory-worlds/adding-a-world-code.md` — open with `muse.read` only for an agreed coded built-in world job: `WorldData`/`light()` contract, Set component rules, registration, stills check.
- `detail/cinestory-worlds/objects-reference.md` — open with `muse.read` when building an `object.json`: shape hints, file example, shapes table, materials, anchors.
- `detail/cinestory-worlds/acting-and-interactions.md` — open with `muse.read` for the full action table (posture/camera/sound per action) and interaction beat table.
- `detail/cinestory-worlds/limits-full.md` — open with `muse.read` when promising capabilities or debugging a known gap: full works/limited/not-available lists, VO-timing and analyzer detail, portrait limits.
