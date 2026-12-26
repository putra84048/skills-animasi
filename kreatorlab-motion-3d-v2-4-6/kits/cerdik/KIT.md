# CERDIK kit — story.json → round-head stick-figure story short in a rich 3D world

A project of its own (`node SKILL_DIR/new-project.mjs <folder> --kit=cerdik`). Remotion 4 + React Three Fiber, Node
≥ 22.18 (the director's `.ts` files run directly in node). Everything is procedural — no image or model assets.

```
npm ci
npm run check-env
npm run library                                  # worlds + places, cast, props, actions, expressions, shots, effects + card codes
npm run menu                                     # kartu tokoh for the buyer → out/_menu/kartu-tokoh-1|2|3.jpg
node scripts/make.mjs <id> --cast                # this story's people (body + face, validated) → out/<id>/tokoh.jpg
node scripts/make.mjs <id> --save-tokoh bu --nama "Bu Sari"   # keep a person → tokoh/tokoh-bu-sari.json
node scripts/make.mjs <id> --plan                # compile stories/<id>/story.json: shot list + warnings
node scripts/make.mjs <id> --stills auto         # one still per shot → out/<id>/stills/_sheet.jpg
node scripts/make.mjs <id> --preview             # 540×960 preview (2× supersampled) + sound + QA gate report
node scripts/make.mjs <id> --final               # QA gate (stops on FAIL) + 1080×1920 @ 60 + delivery scan
node scripts/make.mjs <id> --studio              # MODE STUDIO (a chat): plan + sound, packed for Kreatorlab Studio
```
Flags: `--silent` (no sound), `--no-music`, `--wide` (16:9, only when asked), `--no-qa`, `--force-qa`, `--hd`.
**Render profile of `--final`** (`scripts/perangkat.mjs` decides it and prints `PROFIL RENDER: … · perkiraan ±N menit`):
`standar` (default) = drawn at 1080×1920, SMAA after tone mapping (before the grain), x264 slow crf 13; `hemat`
(chosen by itself on ≤ 8 GB RAM or when the estimate is over 20 min) = standar without ambient occlusion and depth of
field; `maks` = `--hd` (or `KREATORLAB_QUALITY=maks`): the old HD path, drawn at 1.5× and downscaled — only when the
buyer asks for maximum quality, ≈ 2× slower. `--fast` = the default. `KREATORLAB_CONCURRENCY=<n>` sets the render tabs.
`--stills` renders every requested frame from ONE loaded page (composition `CerdikStills`), so even a heavy world
takes seconds: images in `out/<id>/stills/` named `f<frame>-shot<n>.jpg`, sheet `_sheet.jpg` (4 per row, in shot
order). Never render stills one page per frame (each page rebuilds every procedural texture).
Look development, the same way (one page): `npx remotion render src/index.ts CastSheet out/cast --sequence
--image-format=jpeg` (every cast preset), and `npx remotion render src/index.ts WorldLook out/w --sequence
--image-format=jpeg --frames=0-15 --props=world.json` with `world.json` = `{"world":"pantai"}` (frames 0–1 establish,
2–3 aerial, 4… one view per place in `--library` order).

## Where it happens: build the set (read SET-BUILDER.md first)
Every script gets its own set — `"world": "set"` + `"set": {…}` — described in SET-BUILDER.md. A script that moves
(village → cave → forest → town) gets one scene per place: `"scenes": { … }` + `"scene"` on the lines (SET-BUILDER.md ›
Places). Layouts include open country (`alam`) and caves (`gua`); `"era": "dulu"` for history. The ready worlds below are
only for scripts that truly happen there. Vehicles: props `pikap`, `motor` (`color`, `drive`, `lights`; a person can
`ride` them); trees `pohon` (+ `cat-batang`); a ladder `tangga`. Animals, carts and everything else the script names:
built per story (› Your own props, › Animals and other creatures).

**The bundled stories are format examples, never a film**: `kerbau` (the set builder, two places with `scenes`, a
buffalo that walks with a rider, hens, a man lying down and running), `kendi`, `nelayan`, `raja`, `rumah` (ready
worlds). Never copy or lightly edit one — its story, cast, set, seed or props — into a buyer's film, also when the
buyer's topic is the same as an example's: write their own story from their script, with a fresh set and seed.

## What a film is made of
- **World** (one per place; several with `scenes`): `desa` (Nias-style stilt-house village, stone street), `pasar` (market street, stalls,
  shophouses, mosque), `pantai` (fishing beach, sea, boats, pier, huts), `ruang` (inside a family home), `istana`
  (Javanese palace pendopo, throne, gamelan, courtyard, gate). Each has named **places** (spots) — `npm run library`.
- **Cast**: presets (tukang, kades, saingan, pedagang, ibu, pemudi, pemuda, anak, kakek, nenek, petani, nelayan,
  ilmuwan, raja, prajurit, priyayi, warga, warga2 = card codes T1–T18) with any look override (costume colours, hat,
  hair, face, build), or a saved character: `"bu": { "tokoh": "bu-sari" }` reads `tokoh/tokoh-bu-sari.json` (its own
  `"look"` merges on top). Look fields are validated (`--plan`, `--cast`): `costume` {base, vest, collar, belt,
  buttons, sash, hem, scarf, trim, stripes: hex; long: bool}, `hair` {color, style: none|tuft|cap|side|bald-ring|bun|
  neat}, `face` {brows: thin|thick|bushy, mustache, beard, glasses, lashes, blush: bool, ink}, `hat` {kind: none|
  headband|peci|crown|caping|kerudung|topi|blangkon, color, color2}, `build` {s 0.6–1.2, wide/deep 0.8–1.6, head
  0.8–1.3}, `necklace`, `towel` (hex).
- **Props**: a library of objects built from simple parts (kendi, toples, gelas, ember, meja, peti, karung,
  keranjang, buah, semangka, pisang, es, lampu, koin, kursi, payung, tiang, tangga, kipas, batu-kali, rangka-batu,
  rangka-silang, rangka-tanam) + **your own in `stories/<id>/props.json`: whatever the script names and the library
  lacks is built there** — animals and carts too; they can travel (`move`), be held and be ridden.
- **Actions** (`do`): stand, akimbo, crossed, peer, laugh, mock, point, present, talk, shock, think, shrug, cheer,
  wave, angry, sad, hot, wipe, drink, nod, shake, squat, hold, offer, queue, sit, sit-talk, bow, walk, run (with
  `walk: true`), jump (on the spot), climb (with `walk: true` and an `at` that has `up`), lie (on the back), ride
  (with `ride`). What the body cannot do is staged, never cut from the script: `references/cerdik.md` › Staging.
- **Expressions** (`expr`): neutral, smug, happy, laugh, angry, surprised, worried, proud, sly, scared. Faces swap like
  a 2D cartoon; eyes blink; quoted words move the speaker's mouth; `flush` turns the head red (`flushColor` for
  purple anger etc.).
- **Shots**: establish / aerial (the world's authored move), wide, medium, close, reaction, low (hero), ots (`over`),
  insert (a prop), cutaway (a vessel cut open — liquid inside shows), top, ground. **The camera is automatic**: for
  each shot it tries many angles and distances, rejects any where a wall, a stall, a post or another person hides
  the subject, fits a group into the narrow 9:16 frame, prefers faces toward the lens, depth behind the subject and
  a different angle from the previous shot. `side` nudges it; `move` = push / pull / still / orbit / rise /
  track; without `move` the camera picks one per shot from a rotation (neighbouring shots never move alike, every
  path checked clear of people, props and walls).
- **Effects** (`fx`): glow (the genre's highlight on the thing that matters), sweat (water beads on a vessel),
  vapor, steam, sparkle, chill (cold blue glow + frost), heat (hot-air lines), dust, cut (open a vessel).
- **Time of day**: day, gold, hot (scorching dry season), night (lamps glow), dawn. It carries on to later lines.
- **Weather** (`weather`): `rain` — grey sky (dark blue-grey at night), falling rain that stops on awnings, roofs
  and tables (people under a shelter stay dry), ripples on the ground, a rain hiss under the music — until a later
  line says `clear`. Works with any time of day. Indoor worlds (`ruang`) get the grey light and the sound only.
- **Crowds** (`extras`): n people at a place — idle, queue (a line along the stall front), laugh, cheer, watch, hot
  — from a word until a word. Who the background people are (looks) is drawn per film: top-level `"seed"`, else the
  set's seed + this creator's seed (`src/ciri.json`) + the story id. Built sets add bystanders by themselves; they
  mirror the subject's mood and turn to a reveal, and cheer / carry along only on `"react"` (below).
- **Captions**: one or two words at a time, white heavy type with a dark outline, swapped on the spoken word.
- **Sound**: original synth score (pizzicato, marimba, pad, shaker; thinner in hot / night shots, a landing chord)
  + SFX from the plan (cuts, dissolves, glow ding, sparkles, sizzle, frost, heat drone, rain), ducked under the voice,
  −14 LUFS / −1.5 dBTP.

## story.json
**A set built for this script comes first** (`"world": "set"` + `"set"`, or `"scenes"` when the script moves) — the
shape below. A ready world (`"world": "pasar"` and no `set`) only when the script truly happens in one.
```json
{
  "id": "gerobak", "title": "…", "world": "set", "time": "day",
  "scenes": {
    "ladang": { "set": { "layout": "alam", "around": "pegunungan", "era": "dulu", "seed": 23 } },
    "pasar":  { "set": { "layout": "lapangan", "around": "kampung", "era": "dulu", "seed": 41,
                         "buildings": [{ "id": "warung-bu-ijah", "type": "warung", "hero": true }] }, "crowd": "ramai" }
  },
  "cast": { "pak": { "preset": "petani", "look": { "costume": { "base": "#7a4fb0" } } }, "bu": { "preset": "pedagang" } },
  "props": { "sapi1": { "kind": "sapi", "at": { "at": "pinggir-kiri", "ahead": 2 }, "scene": "ladang" },
             "labu1": { "kind": "labu", "at": "warung-bu-ijah-depan", "scene": "pasar" } },
  "lines": [
    { "text": "Dia berangkat ke pasar naik sapi, bukan naik gerobak.", "scene": "ladang",
      "cast": { "pak": { "ride": "sapi1", "expr": "happy" } },
      "props": { "sapi1": { "at": "tengah", "move": { "until": "gerobak" } } },
      "beats": [ { "shot": "wide", "on": "pak" }, { "at": "sapi", "shot": "insert", "on": "sapi1" } ] },
    { "text": "Pedagang lain ketawa. \"Sampainya kapan?\"", "scene": "pasar",
      "cast": { "bu": { "at": "warung-bu-ijah", "do": "laugh", "expr": "laugh", "says": true } },
      "beats": [ { "shot": "wide", "on": "bu" }, { "at": "Sampainya", "shot": "close", "on": "bu" } ] }
  ]
}
```
(`sapi` and `labu` are that story's own props in `stories/gerobak/props.json`. This snippet and the bundled stories
show the format — never reuse their cast, sets, seeds or props for a film.) In a ready world the top is
`"world": "pasar"` (no `set` / `scenes`), places come from `npm run library`, e.g. `"props": { "kendi1": { "kind":
"kendi", "at": "lapak-a", "on": "surface" } }`, `"extras": [{ "at": "lapak-a-depan", "n": 6, "mode": "queue", "from":
"antreannya" }]`, a first beat `{ "shot": "establish" }`, `"fx": [{ "kind": "sparkle", "on": "toples1" }]`.
- **top level**: `seed` (optional: the film's own number for who the background people are; default: the set's seed +
  this creator's seed), `crowd` / `ambient`, `time`, `weather`, `format`, `look`.
- **lines**: one sentence of the voice-over each, verbatim, in order. A line is one shot, or several with `beats`:
  the first beat starts with the line, every next beat has `"at": "<word>"` (`"kata#2"` = its 2nd occurrence) — the
  cut lands on that word. A long line without beats is cut automatically every ~2.3 s (the genre cuts every
  1.5–2.5 s; aim for that).
- **beat / line fields**: `shot`, `on` (person or prop id, or a list for a group), `over` (ots), `move`, `side`,
  `cast`, `props`, `fx`, `time`, `weather` (`rain` / `clear`; also top level), `dissolve` (cross-dissolve in — use
  for time jumps: "paginya", "lalu kemarau", "lalu hujan turun"), `scene` (lines: the place, SET-BUILDER.md › Places),
  `react` (built sets: what the bystanders do — `{ "do": "cheer", "expr": "happy", "at": "<word>" }`, `{ "do":
  "carry" }` = every other one carries what the subject holds, `false` = they stay out of it; without `react` they
  only mirror the subject's mood and turn to a reveal — they never cheer just because it is the last line).
- **cast entry in a beat**: `at` (place name, or `{ "at", "side", "ahead" }` metres in the place's own frame: side =
  to its right; `up` = metres above the ground: on a ladder, a daybed, a roof edge), `walk: true` (walk there during
  the beat; with `"do": "run"` they run, with `"do": "climb"` they climb to an `at` with `up`), `ride` (a prop with a
  seat — motor, pikap, the story's cart or animal: the person sits on it and travels with it; `""` + a new `at` gets
  off), `face` ("front" | a person / prop id | degrees), `do`,
  `to` (target of point / mock: person, prop or place), `expr`, `flush` 0–1, `flushColor`, `hold` (prop id; `""`
  lets go), `says: true` (speaks the quoted words of this line), `gone: true`, `then: [{ "at": "<word>", "do"?,
  "expr"?, "flush"? }]` (change on a word inside the beat). State carries on: write only what changes.
- **props**: `kind`, `at` + `on: "surface"` (stands on the place's table / counter; places marked `[table]` in the
  library) or the ground, `yaw` (deg), `scale`, `fill` (`color`, `level` 0–1 for vessels), `gone`. A held prop
  follows the hands. **Travelling**: in a beat give the prop a new `at` and `"drive": true` (pikap, motor: the camera
  travels with it) or `"move": true` (anything else — an animal, a cart, a boat: nose first, at its own pace, legs
  swinging); `{ "until": "<word>" }` / `{ "from": "<word>" }` lets the trip run past the next cut. A prop that is the
  subject is framed 75 % along its way. Keep the cast off its path; the automatic bystanders step aside by themselves.
- **fx**: `{ "kind", "on": "<prop or person>", "at"?: word | seconds, "until"?: word | seconds | "end", "color"?,
  "amount"? }` — default window = the beat. `cut` opens a vessel (shot it with `"shot": "cutaway"`); `glow` and
  `chill` light the prop's outline; `sweat`, `vapor`, `steam` keep running until `until`. End them inside their own line (a word or seconds), not `"end"`: an effect that runs through later camera cuts makes the QA probe report false one-frame LONCAT jumps. Every effect and every
  `flush` eases in and out (glow 0.45 s in / 0.4 s out, the others 0.4 s): nothing switches on in a frame.
- **extras**: `{ "at", "n", "mode", "from"?, "until"? }`; they join at the start of the shot their word falls in.

## Writing the script (when the buyer gives only a topic)
The genre's engine is **"diketawain dulu, terbukti benar"** — a clever trick everyone mocks until reality proves it:
1. **Aksi aneh** (the very first words): someone does something that looks wrong. "Dia bikin rumah, tapi tiangnya
   nggak ditanam."
2. **Taruhan**: what is at stake (a contest, a market, a kingdom, a season).
3. **Diketawain**: a vivid mocking reaction, often a short quote ("Ditendang kambing juga geser itu!").
4. **Lawan kelihatan benar**: the "normal" way wins for a while; the hero keeps going.
5. **Titik balik**: conditions change (summer, an earthquake, a drought, night).
6. **Payoff di kalimat terakhir**: the trick pays off — end right there, no lecture; the last line can loop into the
   first. Never name the science term; show it (a cutaway, a glow, beads of sweat, steam).
Present tense, one narrator, 8–14 sentences, 6–16 words each, 35–65 s. Concrete sensory details and numbers
("selebar jari", "muat koin", "sehangat teh baru diseduh"). Real science / history only: check facts you are not sure
of; characters may be fictional. Hand the buyer a voice text for ElevenLabs v3 with light tags (`[storytelling]`,
`[amused]`, `[tense]`, `[calm]`, `[soft]`).

## Your own props (stories/<id>/props.json)
```json
{ "obor": { "about": "torch", "size": [0.12, 0.7, 0.12],
            "parts": [ { "shape": "cyl", "r": 0.025, "h": 0.6, "mat": "woodDark" },
                       { "shape": "sphere", "r": 0.06, "pos": [0, 0.66, 0], "mat": "glow", "color": "#ffb347" } ],
            "grips": { "L": [-0.075, 0.25, 0], "R": [-0.075, 0.25, 0] }, "holdAt": [-0.18, 0.55, 0.25] } }
```
Shapes: `box` {size}, `cyl` {r, r2?, h}, `cone` {r, h}, `sphere` {r, scale?}, `torus` {r, tube}, `lathe` {profile
[[r, y]…] bottom→top, `cut`: true lets it open in a cutaway, `wall`}. `pos` = the BOTTOM centre (sphere / torus:
centre), `rot` in degrees. Materials: clay, clayDark, glass, water, ice, wood, woodDark, bamboo, metal, gold, cloth,
plastic, stone, paint, leaf, fruit, paper, rope, glow, liquid (+ any `color`). Grips are where the **wrists** go
(the mitten hand reaches ~4.5 cm further toward the prop): put them a hand's width outside the surface; equal L and
R = held in the right hand. A vessel that can be cut open adds `"vessel": { "part": <index of its lathe>, "inner":
[[r, y]…], "level", "liquid" }`. Check a new prop with a `--stills` of an insert on it.

**Parts that move, props that travel, props that carry a person** (all optional):
- a part with `"swing": { "deg": 14, "hz": 1.0, "phase": 0.5 }` swings ±deg while the prop travels (a leg; `phase`
  0 / 0.5 for the two legs of a pair); `"when": "always"` keeps it going while the prop stands (a tail, a pecking
  head, a flag); `"axis"`: `"x"` fore-aft (default), `"z"` sideways, `"y"` turning; `"pivot"`: `"top"` (default for
  box / cyl / cone: a leg hanging from the body), `"base"` (its `pos`: a tail) or a point `[x, y, z]` shared by
  several parts (neck + head + beak nodding at one joint).
- `"gait": { "pace": 0.9, "bob": 0.02, "hz": 1.0 }` — how the whole prop travels with `"move"`: top speed m/s
  (default 1.2; a shot too short for the distance starts it nearer, it never slides in at car speed), a bob per step,
  or `"hop": 0.03` instead (a hen, a frog, a rabbit); `hz` = steps per second (match the legs' `swing.hz`).
- `"seat": { "at": [0, 1.3, 0.1], "feet": [x, y, z]?, "hands": [x, y, z]? }` — a person can `ride` it: the top of the
  seat; where the LEFT foot rests and what the LEFT hand holds (right side mirrored; without them: astride, hands on
  the knees). The rider faces the nose (+z) and is carried along.
- The nose of anything that travels points to **+z**; feet / wheels touch **y = 0**.

## Animals and other creatures (built per story)
The cast is people; an animal, a monster, a robot or a cart is **this story's own prop**. Build the one the script
names — its own size, colours and build — from spheres (`scale` makes ellipsoids), cylinders and cones. The pattern
(the bundled `stories/kerbau/props.json` has two complete ones — a buffalo and a hen — as a study of the technique,
not as animals to paste into a film):
```json
{ "kambing": { "about": "goat, nose toward +z", "size": [0.5, 0.9, 1.2],
    "gait": { "pace": 1.0, "bob": 0.015, "hz": 1.6 }, "seat": { "at": [0, 0.74, 0] },
    "parts": [
      { "shape": "sphere", "r": 0.26, "pos": [0, 0.52, 0], "scale": [0.7, 0.75, 1.5], "mat": "cloth", "color": "#e9e2d0" },
      { "shape": "cyl", "r": 0.09, "r2": 0.07, "h": 0.3, "pos": [0, 0.56, 0.3], "rot": [55, 0, 0], "mat": "cloth", "color": "#e9e2d0" },
      { "shape": "sphere", "r": 0.11, "pos": [0, 0.78, 0.56], "scale": [0.8, 0.85, 1.3], "mat": "cloth", "color": "#d8cfb8" },
      { "shape": "cone", "r": 0.025, "h": 0.16, "pos": [0.05, 0.86, 0.5], "rot": [-30, 0, -15], "mat": "cloth", "color": "#5a4a3a" },
      { "shape": "cone", "r": 0.025, "h": 0.16, "pos": [-0.05, 0.86, 0.5], "rot": [-30, 0, 15], "mat": "cloth", "color": "#5a4a3a" },
      { "shape": "cyl", "r": 0.03, "h": 0.46, "pos": [0.11, 0, 0.26], "mat": "cloth", "color": "#cfc6ae", "swing": { "deg": 16, "hz": 1.6 } },
      { "shape": "cyl", "r": 0.03, "h": 0.46, "pos": [-0.11, 0, 0.26], "mat": "cloth", "color": "#cfc6ae", "swing": { "deg": 16, "hz": 1.6, "phase": 0.5 } },
      { "shape": "cyl", "r": 0.03, "h": 0.46, "pos": [0.11, 0, -0.26], "mat": "cloth", "color": "#cfc6ae", "swing": { "deg": 16, "hz": 1.6, "phase": 0.5 } },
      { "shape": "cyl", "r": 0.03, "h": 0.46, "pos": [-0.11, 0, -0.26], "mat": "cloth", "color": "#cfc6ae", "swing": { "deg": 16, "hz": 1.6 } },
      { "shape": "cone", "r": 0.03, "h": 0.12, "pos": [0, 0.62, -0.38], "rot": [-120, 0, 0], "mat": "cloth", "color": "#e9e2d0",
        "swing": { "deg": 25, "axis": "z", "hz": 2.2, "pivot": "base", "when": "always" } } ] } }
```
- **What makes it read**: one clear silhouette feature per animal, built big (a buffalo's swept horns and low head, a
  hen's comb, wattle and beak, an elephant's trunk and ears, a cat's pointed ears and long tail, a horse's long neck and
  mane); a barrel body as an ellipsoid; legs that reach INTO the body (their top is the swing pivot); two dark eye
  dots; matte `cloth` for hide and feathers (`plastic` shines like paint).
- **Directing it**: `"move": true` + a new `"at"` walks it there; `"hold"` carries a small one (give it `grips`);
  `"ride"` seats a person on its `seat`; `"at": { …, "up": 2.4 }` perches a bird; a `fx` (`heat`, `chill`, `glow`,
  `sweat`) works on it like on any prop. Film it with its own `"on"` (`insert` for small, `wide` / `medium` for big
  ones) or as the co-star of a person's shot — not in an `"on"` list together with people.
- **What it cannot do**: no drawn face, no mouth (the narrator says its words; a person reacts), no gallop or rearing,
  no lying down by itself — build a second prop in that pose and swap after a cut (`"gone": true`), and say one line.
- Check every creature with a `--stills` insert on it before the film: it must read as that animal at a glance, its
  feet on the ground, nothing floating.

## Adding a world (when no world fits the story)
Copy the pattern of `src/cerdik/worlds/pasar.meta.ts` + `Pasar.tsx`: a pure-data **meta** (`spots` with `pos`, `face`
(yaw; 0 = +z), `about`, optional `surface`; `colliders` = boxes the camera must stay out of and see past — walls,
stalls, houses, posts, big furniture, scene-dressing people; `bounds`; `views.establish` and `views.aerial` a → b
camera keys; `crowd` places; `floor` heights for raised platforms; `indoor: true` for a room — rain then stays
outside) and a **picture** (a React component of three.js
meshes; build from `src/kits/bedah/geo.tsx` (boxUV, Rod), `mats.ts` (flat, mat), `tex.ts` (wood, plaster, thatch,
brick, rubble, grass, dirt, weave…), `props.tsx` (Trees, Palm, Banana, TreeLine), `src/kits/cerdik/backdrop.tsx`
(Hills, Backdrop, tileFloor) and the prop library). Register it in `src/cerdik/worlds/index.ts` and `scenes.tsx`.
Rules: metres; floors at the `floor` heights; every solid thing a person stands next to has a collider (roofs and
awnings too: rain stops on collider tops, so a shelter without one lets rain through); ground layers (wet sand,
paths, mats) lie side by side or ≥ 1 cm above the ground, never 1 mm over another plane (it flickers through); the world
must look rich from every place (stuff behind people at 3–15 m: stalls, houses, trees, goods); saturated, flat
colours; no text on signs. Check with `WorldLook` (every place) before writing the story.

## QA
- `--plan`: no warnings (a warning names the line and what to change: a missing word, a place the camera cannot
  see, a shot under 0.85 s).
- `--stills auto` (seconds, not minutes): open the sheet; every shot shows its subject clearly, faces readable, nothing through anything
  (a hand in a jar, a body in a table), props on their surfaces, captions not covering the face for a whole shot.
- QA gate (after `--preview`, before `--final`): TEMBUS (people × held props × big props), one-frame jumps, blinks,
  camera snaps, a flicker scan of the 3D alone. The scene probe runs in one render tab (several tabs can read a
  pose from another frame and report false one-frame flicks). CHECK strips need `"ok: <why>"` in
  `out/<id>/qa-gate/qa-video.review.json`: eye blinks, a glow lighting up, an expression swap, a dust puff are
  designed; anything else is a bug to fix.

## Limits of this version
- Places come from the set builder (eight layouts, any number of scenes per film) or the six ready worlds; a place the
  builder cannot make (a ship deck, a fortress wall, a mountain top) needs a new world (allow ≈ 30–60 min).
- Bodies are rigid stick figures posed by IK. Real: walking, **running** (`run` + `walk: true`, ≈ 3 m/s),
  **jumping** on the spot (`jump`), **climbing** a ladder / trunk (`climb` + `walk: true` + `up`; shoot it `wide` /
  `medium` — the face is turned to the wall), **lying** on the back (`lie`), sitting, **riding** (`ride`). Straight
  lines only, on flat ground or straight up. Not possible: swimming strokes, fighting, falling, a leap across a gap,
  carrying a person — never a reason to change the script: stage them as `references/cerdik.md` › Staging says (keep
  the sentence, one line to the buyer). Long dresses (`costume.long`) only for standing / sitting characters.
- Animals and creatures are props built per story (› Animals): they stand, move their parts, walk / hop, are held and
  ridden; no faces, no gallop. Vehicles: `pikap` and `motor` **drive** (`"drive": true`), own props on wheels or
  hooves travel with `"move"`; the boats that belong to a `tepi-air` set only bob.
- No physics (nothing falls or breaks by itself); fire and smoke are effects
  (`fx` fire / smoke on a building, a prop or a place), not destruction (a burnt building stays standing).
- Mouth movement is a simple flap on quoted words, not lip-sync.
- Portrait 9:16 by default, 16:9 with `--wide`. Tested on macOS Apple Silicon. Final render (standar) ≈ 30–60 s per
  10 s on an M4 Pro, longer on a MacBook Air (hemat is chosen by itself when it would take over 20 min).
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠