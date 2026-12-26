# CINÉSTORY — worlds, objects, actions and limits

Core rules for every step. Tables and schemas live in the detail files listed at the end — open the one the step needs, not all of them.

## The script's place comes first

Write the location the script describes as data. Built-in and ready-made worlds are accelerators for a script that really happens in that kind of place, never a menu to fit a story into.

Order of choice:

1. **The place the script describes** → its own `stories/<id>/<name>.world.json` (dynamic world): the rooms, the outside and the objects the script names.
2. **A ready world** only when the script really happens in that kind of place (a family house, a school, an office floor, a minimarket, a library in a park) — and then as an **adapted copy** (`stories/<id>/<name>.world.json`: the script's own rooms, objects, materials and time), so two films never share the same world as-is. The variasi ledger counts the same ready world as-is as the same `dunia`.
3. Never move a story into a ready world because it exists, and never drop a place the script names because no ready world has it — that place is built. A place none of them is (a hospital, a market, a forest, a warung by the rails…) is always a new world. A new world you will need again (same series) goes into `worlds/` so the next part finds it.

`node scripts/worlds.mjs` lists the ready-made worlds and every `stories/*/*.world.json` made before (the analyzer lists them too); `node scripts/worlds.mjs <id>` prints every place with its marks, seats/beds, objects (targets), doors and set props. In `story.json`: `"world": "<id>"`.

## One world per story

A story uses ONE world: a consistent set of places sharing one coordinate plan, so a location looks the same in every scene. Places are cut between — people do not walk from one place to another; start the next scene with them already there (a dynamic place spanning several rooms is the exception: inside it they can walk). Inside a place people walk in straight lines between marks (built-ins) or on the navigation grid (dynamic worlds).

- **mark** — where someone stands/sits/lies (`scene.cast.<id>.at`, `beat.to`).
- **POI** — something to look at, point at, show, or label (`target`, `show`, `ui.callout.poi`). A mark name or a cast id also works as a target.
- **set prop** — something that changes over the film (`scene.set`, `beat.set` with `fade` seconds).
- **times** — the time of day per scene (`scene.time`), which sets sky, sun/moon and practical lights.

Built-in choice by keyword: lighthouse/sea/fishermen/keeper/storm (waves, wind and thunder by sound; no rain)/coast/island/boat → `coast`; boarding house/bedroom/corridor at night/roommates/"kos"/dorm/front yard-terrace → `kos`; brain/perception/memory/"why do we…" → the `mind` studio (available in any world).

## Dynamic worlds in one paragraph

When no built-in world fits, the location is written as data: `stories/<id>/<name>.world.json` (or `worlds/<name>.world.json` to reuse). The engine builds the 3D set, terrain, light rig, camera space, collision, walk navigation and automatic marks/POIs from it — no code. Coordinates are metres, y up, floor y=0, yaw 0 = +z (south); real sizes (door 0.9×2.1, ceiling 2.8–3.4, person 1.6–1.8) and interiors need ≥3.5 m clear width where people act. Full schema, rooms/openings, scatter, lights, places, workflow and design rules: `worlds-detail/dynamic-world-schema.md`.

## Objects in one paragraph

Preference: **reuse** (`assets/objects/`, `library/objects/`, built-ins) → **build from primitives** (new `assets/objects/<id>.json`, reusable in every later film) → **report** what cannot be built well. Never silently swap an important story object for a wrong shape: tell the user, keep it off screen/implied by sound, or use a stylised stand-in and say so in one line. Primitives do furniture, containers, tools, signs, stalls, carts, medical equipment, simple vehicle parts (a wheelchair, a trolley), tents, lamps and simple still animals well; animals in motion, detailed vehicles, stringed instruments, statues and organic silhouettes badly. Always check a new object with `node scripts/objects.mjs --sheet <id>` and read the sheet like a stranger before using it. Shapes, materials, anchors, shape hints: `worlds-detail/objects-building.md`.

## Acting and interaction in one paragraph

`"do": <action>` on a beat lasts until that person's next beat (poses blend ≈0.45 s; everyone breathes, blinks, shifts weight and moves their eyes on their own). Start a scene in a posture with `scene.cast.<id>.do` (`stand`/`sit`/`lie`); stand-only actions need the person standing. Objects keep their state for the rest of the film — a pushed wheelchair stays pushed, a handed-over bag stays in the other hand. A reveal must not be on screen before its word: place it hidden (`"states": { "visible": 0 }`) or out of view. Full action table (posture/camera/sound per action), walking speeds, faces, and every object-handling beat: `worlds-detail/acting-interactions.md`.

## Limits in one paragraph

Default film: portrait 9:16 1080×1920 60 fps (landscape 16:9 1920×1080 60 fps also works), 25 s to a few minutes, burned-in captions in portrait (`.srt` only in landscape unless asked). Stylised people, no lip-sync, up to 3 people (directed for 1–2). Not available, never fake: moving animals, crowds, driving/detailed vehicles, fights/sports/dancing/swimming/climbing/hugging/eating/falling, rain/snow particles, explosions, big fires (campfire/lantern flames only — tell a big fire by sky, smoke, glow and reaction), real likeness, logos/brands, copyrighted characters. (Word timing and portrait were tested on macOS Apple Silicon only.) Full works/limited/not-available lists, known gaps and portrait limits: `worlds-detail/limits.md`.

## Detail Files

- `worlds-detail/ready-worlds.md` — the 5 ready-made worlds (`rumah`, `sekolah`, `kantor`, `minimarket`, `perpustakaan`: places, times, uses) and the library object list. Open with `muse.read` when choosing/adapting a ready world or naming a reusable object.
- `worlds-detail/built-in-worlds.md` — `coast`, `kos` and `mind`: set props, places, marks, POIs, footsteps/ambience, staging notes. Open with `muse.read` when staging in a built-in world.
- `worlds-detail/dynamic-world-schema.md` — `world.json` schema: coordinates, top-level fields, rooms/openings, object placement, scatter, lights, places, automatic marks/POIs, workflow, design rules. Open with `muse.read` when writing a dynamic world.
- `worlds-detail/advanced-world-code.md` — adding a built-in world in code (`data.ts` + Set component + registry) and the rules that keep it working. Open with `muse.read` only for a buyer-agreed new coded world.
- `worlds-detail/objects-building.md` — `object.json`: conventions, shape hints, file format, shapes, materials, anchors, sheet check, built-ins. Open with `muse.read` when placing, building or checking an object.
- `worlds-detail/acting-interactions.md` — acting library table, posture/walking/faces, and all object-interaction beats with needs, reveals/exits, interaction limits. Open with `muse.read` when writing beats.
- `worlds-detail/limits.md` — works (tested), limited, not available, known gaps, portrait limits. Open with `muse.read` when promising what a film can show or handling an unavailable request.
