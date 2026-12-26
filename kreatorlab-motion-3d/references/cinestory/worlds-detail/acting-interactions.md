# Acting library and interacting with objects

Open when writing beats (`"do": …`), posture, walking, faces, or object-handling beats.

## Acting library

`"do": <action>` on a beat. An action lasts until that person's next beat; poses blend over ≈0.45 s. Everyone breathes, blinks, shifts weight and moves their eyes on their own. `target` (POI/mark/cast id) aims head and eyes. Expressions default per action (override with `face`).

**Posture.** People are standing, sitting (on a seat mark), lying (on a bed mark) or sitting up in bed. Start a scene in a posture with `scene.cast.<id>.do` (`stand`/`sit`/`lie`). Actions marked *stand-only* need the person standing; the validator says what to do first.

| action | posture | what it does | auto camera | auto sound |
|---|---|---|---|---|
| `stand` | any | idle, looks toward `target` if given | wide | — |
| `look` | any | head + eyes to `target`; if far behind, the body turns too | ots (far target) / medium | — |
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
| `raise` | any | raises the lantern/flashlight; with `target` the body turns and the beam aims at it (needs that prop) | ots (with target) / medium-wide | rustle |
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
| `push` | stand-only | pushes an object with handles to mark `to` (`obj`) | profile / track | rolling |
| `pickUp` / `putDown` | any | takes `obj` in the right hand / puts what it carries on `target` | medium-wide | rustle |
| `give` / `receive` | any | hands what it carries to the `target` person (who receives automatically) | two-shot | — |
| `open` / `close` | stand | opens/closes a door (`obj`: the door id) | medium-wide | door |
| `kneel` | stand | kneels and reaches to a low `target` point | medium-wide | rustle |

### Walking
- Speed is natural (≈1.15 m/s walk, 3 m/s run); if the next beat comes too early the walk speeds up a little, else it is cut short with a ⚠ warning — give walks room (3–5 s for 3–5 m).
- In dynamic worlds people walk around furniture, through doorways and over terrain (navigation grid); in the built-in worlds straight lines between marks.
- Nobody walks from one place to another: cut to the next place with them already at a mark (a place can span several rooms of a dynamic world — then they can).

### Faces
`neutral calm alert fear panic squint read sleep drowsy smile laugh sad think uneasy serious relief surprised curious`

## Interacting with objects

People can handle objects of the world. Objects keep their state for the rest of the film (a pushed wheelchair stays where it was pushed; a handed-over bag stays in the other person's hand).

| beat | does | needs |
|---|---|---|
| `{ "do": "push", "obj": "kursi-roda", "to": "<mark>" }` | walks to the handles (if not there), both hands on them, pushes it to the mark (rolling sound) | object with a `push` anchor |
| `{ "do": "pickUp", "obj": "kantong" }` | reaches and takes it in the right hand | object within 1.3 m (walk to `"<obj>:front"` first); small things should have `hand: true` |
| `{ "do": "putDown", "target": "timbangan:top" }` | puts what they carry on a surface/point (`obj` optional) | carrying something |
| `{ "do": "give", "target": "<person>", "obj"?: "uang" }` | hands it over; the other person reaches and receives it | both in the scene, ≈ 1 m apart |
| `{ "do": "open" / "close", "obj": "pintu-gudang" }` | hand to the door, the door swings (sound) | standing ≤ 0.8 m in front of the door |
| `{ "do": "kneel", "target": "kursi-roda:brake" }` | kneels and reaches to a low point | the point within reach |
| `{ "do": "write", "target": "meja:papers" }` | sits writing on that spot | sitting; the point ≤ 0.3 m from the desk edge |
| `{ "do": "raise", "target": "burung-hantu" }` | aims the flashlight/lantern at it (body turns toward it; the beam lights it) | `"prop": "flashlight"`/`"lantern"` in the cast |
| `{ "do": "point", "target": "jeruk" }` | points at it (turns first if it is beside/behind) | — |
| `{ "move": { "obj": "kursi-roda", "to": [0.5, -12], "dur": 7 } }` | the object moves by itself (rolling, sliding) | any beat, nobody has to act |
| scene cast `{ "at": "ujung", "holding": "uang" }` | starts the scene with it in hand | object in the world |
| `{ "set": { "surat.visible": 1 } }` | the object appears (0 = it is gone) — every object has a `visible` prop | start it hidden with `"states": { "visible": 0 }` in the world |

**Reveals and exits.** Something the story reveals later (a figure behind a bush, a hidden letter) must NOT be on screen before its word: place it hidden (`"states": { "visible": 0 }`) or out of view, and make it appear on the reveal beat. An object or stand-in figure that "leaves" (never an animal running off — see `limits.md`): a quick `move` (0.4–0.8 s) to a point behind cover, then `"set": { "<id>.visible": 0 }` on the next word. Never leave it sitting there.

- Object ids, anchors (`<id>:<anchor>`) and auto marks (`<id>:front`, `:seat`, `:push`, `:behind`) are valid targets/destinations. Callouts (`ui.callout.poi`) follow moved objects.
- An object being pushed or carried never blocks the person handling it (preflight knows).
- The validator says what is missing in plain words (too far, not carrying, no handles, …).

### Interaction limits
- One hand carries (right). Two-hand carrying of big things, throwing, opening drawers/lids by hand, and handing objects through a window are not available.
- Pushing goes in straight segments along the navigation path; tight turns look stiff.
- Doors open by a set prop; the hand reaches toward the door but does not grip the handle exactly.
