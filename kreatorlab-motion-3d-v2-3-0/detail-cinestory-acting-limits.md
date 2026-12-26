# Detail — CINÉSTORY acting library, object interaction & limits (full tables)

Open with muse.read when you need an action's posture/auto-camera/auto-sound, the full object-interaction beat conditions, or the complete tested/limited/not-available/gaps/portrait lists before telling the user what a film can show. The main worlds.md keeps condensed lists.

## Acting library

`"do": <action>` on a beat. An action lasts until that person's next beat; poses blend over ≈0.45 s.
Everyone breathes, blinks, shifts weight and moves their eyes on their own. `target` (POI / mark /
cast id) aims head and eyes. Expressions default per action (override with `face`).

**Posture.** People are standing, sitting (on a seat mark), lying (on a bed mark) or sitting up in bed.
Start a scene in a posture with `scene.cast.<id>.do` (`stand` / `sit` / `lie`). Actions marked
*stand-only* need the person standing; the validator says what to do first.

| action | posture | what it does | auto camera | auto sound |
|---|---|---|---|---|
| `stand` | any | idle, looks toward `target` if given | wide | — |
| `look` | any | head + eyes to `target`; if it is far behind, the body turns too | ots (far target) / medium | — |
| `turn` | stand-only | turns the whole body to face `target` (or the mark's facing) | medium | rustle |
| `walk` | stand-only | walks to mark `to` in a straight line, arrives on its own timing, settles into the mark's facing (or toward `target`) | track / lead | footsteps |
| `run` | stand-only | runs to `to` | track | running steps |
| `startle` | any | jolts back, hands open, snaps to `target` | cu | hit |
| `freeze` | any | fear stance: shallow fast breath, trembling hands, staring at `target` | cu | heartbeat |
| `peer` | any | leans in, head forward, squints toward `target` | ots / medium | — |
| `point` | any | right arm points at `target` | ots / medium-wide | rustle |
| `reach` | any | right hand reaches for `target` (a switch, a book…) and returns | medium-wide | rustle |
| `wave` | stand/sit | waves | medium | — |
| `phone` | any | lifts the phone and reads it (needs `"prop": "phone"`; screen text = `phoneText`) | insert | rustle |
| `binoculars` | any | raises binoculars to the eyes toward `target` (needs `"prop": "binoculars"`) | ots → long | rustle |
| `raise` | any | raises the lantern / flashlight; with `target` the body turns and the beam aims at it (needs that prop) | ots (with target) / medium-wide | rustle |
| `think` | any | hand raised under the jaw for ~2 s (mouth stays clear), head tilt (again within 12 s, or inside a close-up: head only) | medium (portrait) / cu | — |
| `nod` / `shake` | any | yes / no with the head | medium / cu | — |
| `sigh` | any | shoulders drop, long breath | medium | breath |
| `talk` | any | speaks: mouth moves with the VO loudness, hand gestures (use only when this person is the one speaking) | medium | — |
| `shiver` | any | arms wrapped, cold trembling | medium | breath |
| `sit` | stand → sit | sits on the seat mark `to` (walks there first if needed) | medium-wide | chair creak |
| `standUp` | sit → stand | stands up from the seat | medium-wide | creak |
| `write` | sit-only | writes at the desk (pen in hand) | insert | pen scribble |
| `lie` | lie | lying in bed, eyes open | high | — |
| `sleep` | lie | asleep, slow breath | high | — |
| `wake` | lie | eyes open slowly, glances toward `target` | high | breath |
| `sitUp` | lie → bed | sits up in bed (legs stay on the bed) | medium-wide | bed creak + breath |
| `push` | stand-only | pushes an object with handles to mark `to` (`obj`) — [Interacting with objects](references/cinestory/worlds.md#interacting-with-objects) | profile / track | rolling |
| `pickUp` / `putDown` | any | takes `obj` in the right hand / puts what it carries on `target` | medium-wide | rustle |
| `give` / `receive` | any | hands what it carries to the `target` person (who receives automatically) | two-shot | — |
| `open` / `close` | stand | opens / closes a door (`obj`: the door id) | medium-wide | door |
| `kneel` | stand | kneels and reaches to a low `target` point | medium-wide | rustle |

### Walking
- Speed is natural (≈1.15 m/s walk, 3 m/s run); if the next beat comes too early the walk speeds up a
  little, else it is cut short with a ⚠ warning — give walks room (3–5 s for 3–5 m).
- In dynamic worlds people walk around furniture, through doorways and over terrain (navigation grid); in the built-in worlds straight lines between marks.
- Nobody walks from one place to another: cut to the next place with them already at a mark (a place can span several rooms of a dynamic world — then they can).

### Faces
`neutral calm alert fear panic squint read sleep drowsy smile laugh sad think uneasy serious relief surprised curious`

## Interacting with objects

People can handle objects of the world. Objects keep their state for the rest of the film (a pushed
wheelchair stays where it was pushed; a handed-over bag stays in the other person's hand).

| beat | does | needs |
|---|---|---|
| `{ "do": "push", "obj": "kursi-roda", "to": "<mark>" }` | walks to the handles (if not there), both hands on them, pushes it to the mark (rolling sound) | object with a `push` anchor |
| `{ "do": "pickUp", "obj": "kantong" }` | reaches and takes it in the right hand | object within 1.3 m (walk to `"<obj>:front"` first); small things should have `hand: true` |
| `{ "do": "putDown", "target": "timbangan:top" }` | puts what they carry on a surface / point (`obj` optional) | carrying something |
| `{ "do": "give", "target": "<person>", "obj"?: "uang" }` | hands it over; the other person reaches and receives it | both in the scene, ≈ 1 m apart |
| `{ "do": "open" / "close", "obj": "pintu-gudang" }` | hand to the door, the door swings (sound) | standing ≤ 0.8 m in front of the door |
| `{ "do": "kneel", "target": "kursi-roda:brake" }` | kneels and reaches to a low point | the point within reach |
| `{ "do": "write", "target": "meja:papers" }` | sits writing on that spot | sitting; the point ≤ 0.3 m from the desk edge |
| `{ "do": "raise", "target": "burung-hantu" }` | aims the flashlight / lantern at it (body turns toward it; the beam lights it) | `"prop": "flashlight"`/`"lantern"` in the cast |
| `{ "do": "point", "target": "jeruk" }` | points at it (turns first if it is beside / behind) | — |
| `{ "move": { "obj": "kursi-roda", "to": [0.5, -12], "dur": 7 } }` | the object moves by itself (rolling, sliding) | any beat, nobody has to act |
| scene cast `{ "at": "ujung", "holding": "uang" }` | starts the scene with it in hand | object in the world |
| `{ "set": { "surat.visible": 1 } }` | the object appears (0 = it is gone) — every object has a `visible` prop | start it hidden with `"states": { "visible": 0 }` in the world |

**Reveals and exits.** Something the story reveals later (a figure behind a bush, a hidden letter)
must NOT be on screen before its word: place it hidden (`"states": { "visible": 0 }`) or out of view, and
make it appear on the reveal beat. An object or stand-in figure that "leaves" (never an animal running off — [Limits](references/cinestory/worlds.md#limits--be-honest-with-the-user)): a quick
`move` (0.4–0.8 s) to a point behind cover, then `"set": { "<id>.visible": 0 }` on the next word. Never leave it sitting there.

- Object ids, anchors (`<id>:<anchor>`) and auto marks (`<id>:front`, `:seat`, `:push`, `:behind`) are
  valid targets / destinations. Callouts (`ui.callout.poi`) follow moved objects.
- An object being pushed or carried never blocks the person handling it (preflight knows).
- The validator says what is missing in plain words (too far, not carrying, no handles, …).

### Interaction limits
- One hand carries (right). Two-hand carrying of big things, throwing, opening drawers/lids by hand,
  and handing objects through a window are not available.
- Pushing goes in straight segments along the navigation path; tight turns look stiff.
- Doors open by a set prop; the hand reaches toward the door but does not grip the handle exactly.


## Limits — be honest with the user

### Works (tested)
- **Portrait 9:16 1080×1920 60 fps** films (default) and landscape 16:9 1920×1080 60 fps from one VO (+ script),
  25 s – a few minutes, each directed for its own frame; burned-in captions in the safe area (portrait;
  landscape: `.srt` only unless asked); optional user branding.
- Built-in worlds `coast`, `kos` + the `mind` studio; the 5 ready-made worlds `rumah`, `sekolah`, `kantor`,
  `minimarket`, `perpustakaan` (each checked with one test scene per place).
- **Dynamic worlds from data** (world.json): interiors (rooms, corridors, doors, windows, signs, wall
  bands, handrails), open halls (markets), exteriors (terrain, paths, buildings, scattered forests,
  lamp posts, campsites), day / dusk / dawn / night, fog. Tested: night hospital ward, traditional market,
  night forest, library in a park, night office with a meeting room (buyer test "ABSEN PUKUL DUA"); buyer tests
  of v1.4.0: a minimarket "what if", a kos at night, two home horror films (a house with a back corridor,
  a terrace + CCTV).
- **Objects from primitives** (object.json) with anchors, states, glow; built-in trees/bushes/rocks.
- Object interaction: push, pick up, put down, give/receive, open/close doors, kneel at a point, write at a
  spot, aim a flashlight, objects moving by themselves.
- Automatic cameras that avoid walls, furniture, foliage, other people and the subject's own head.
- Geometry preflight + automated video QA + a written visual review gate.
- **VO timing without whisper.cpp:** one global alignment of the script to the VO's speech segments.
  Measured on 4 ElevenLabs VOs (67–145 s): every sentence start lands on its own pause, worst sentence
  ≤ 1.4 s off a whisper reference (median ≈ 0), no drift towards the end; on VOs with known sentence
  times: 0 of 195 sentences > 0.5 s off. Inside a phrase words are spread by syllables (≈ ±0.3 s).
- **Story analyzer in context** (Indonesian): roots of words (me-/ber-/di-/-kan/-nya…), quotes, negation,
  conditionals, screens/photos/mirrors, pronouns and "-nya", second-person stories, a double of the
  protagonist, the story's own clock ("pukul dua lewat tiga belas" → 02.13 → night), places and their
  areas, objects implied by the place, unlisted nouns and unknown verbs reported for a decision.

### Limited
- Stylised procedural people (no cloth/hair simulation, simple hands); no phoneme lip-sync. A film has up to 3
  people; scenes are directed for 1–2.
- Walking follows a navigation grid on flat floors and terrain in dynamic worlds (built-in worlds: straight lines
  between marks); nobody walks from one place to another (cut to the next place); no stairs, ladders or climbing;
  no leg IK on slopes (feet follow the ground height, legs do not bend to the slope).
- Objects moved during the film do not block later walking paths (keep paths clear by staging).
- Tree crowns are simple low-poly blobs/cones; palm fronds look rough.
- Insert shots of hands are readable but simple (no finger contact detail). One hand carries: no two-hand
  carrying, throwing, opening drawers / lids by hand, or handing things through a window.
- Primitives build furniture, containers, tools, signs well; stringed instruments, statues, creatures and other
  organic silhouettes only as simple stand-ins (e.g. a ghost figure is a smooth wrapped shape); building
  exteriors are simple boxes with windows, doors and roofs.
- The analyzer is rule-based, not a language model: on scripts it had never seen it got time of day and
  place right almost always, the cast and the key actions about half the time before its rules were
  extended. Read its REQUIREMENTS.md against the script; it lists what it could not map instead of guessing.
  Indonesian only.
- Synthesised sound is clean and in sync but less organic than recorded foley.
- Word timing without whisper.cpp is approximate (≈0.3 s). Tested on macOS Apple Silicon only.

### Not available (keep the sentence, show it the closest honest way, never fake it)
- Animals that move, crowds, vehicles driving, detailed vehicles (car, motorbike, bicycle; the built-in `kos`
  yard has one simple parked scooter as set dressing) — primitives cannot build them convincingly: report, keep
  off screen / by sound, or use a stylised stand-in (an animal only sitting still) and say so in one line.
- Fights, sports, dancing, swimming, climbing, hugging, eating/drinking, falling.
- Rain/snow particles, explosions, big fires (fire = campfire/lantern flames only: a forest or a building on fire
  cannot be shown — a row of campfires reads as dark frames with orange blurs). Tell the story of a big fire with its
  effects: an orange / grey sky, smoke (`fog`), a glow behind silhouettes (`dusk` sky + warm `spot` / lamps), people
  reacting, a tag ("Ratusan km"); keep `fire` fixtures for campfires, stoves, candles seen up close.
- Real people's likeness, logos/brands, copyrighted characters.
### Known gaps (handled in data)
- No fixed / security-camera shot type: a static CCTV angle is a place of its own (`kantor` has `cctv`) or a
  `shot.subject` that is not in the scene (the camera then holds the place's `establish` view). Used in buyer tests;
  still check it on the stills.
- Screens cannot show a live camera picture (no render-to-texture): a monitor glows with text; show the
  footage as a cut to a full-frame `mood: "cctv"` view.
- `move` is [x, z] only (things drop to the floor): paper sliding out of a printer = stepped object states;
  a laptop lid closing = an instant state swap.
- A carried object is turned 90° from the body: lay hand-held paper text along its local −x.
- Each place lights itself with the 5 fixtures nearest to its centre: split a large room into places with
  an `area`. A `screen` fixture is a fixed 0.5×0.32 m box without yaw: hide it inside the device.
- No printer SFX (build it from `machine` + `roll` + `click`); fluorescent hum only in the `hospital` ambience.
- No collared shirt top (`jacket` instead); a bowed reading head hides the face in medium / close-up.

### Portrait — known limits
- Tight spots: a person handling something in a corner can only be filmed from behind (the camera search avoids
  walls and furniture) — give handling marks room.
- Over-the-shoulder shots keep the shoulder as an edge of about a third of the frame width.
- Two people side by side are shot staggered in depth (past one shoulder), never as a wide side-by-side two-shot.
- Wide geography reads less than in 16:9: establishing shots show depth (rows, corridors), not breadth.
- Captions are short word-timed lines from the VO words; their accuracy is the word timing's (±0.3 s inside a phrase
  without whisper.cpp).
- Signs near the frame edge can be cut by the narrow frame.
- Wide shots in portrait keep the whole figure, so in a big place a person can be small; cards on a medium can touch
  the hairline.
- Stylized people (no realistic faces), no lip-sync, feet read bare in some shoes; tested on macOS Apple Silicon.
