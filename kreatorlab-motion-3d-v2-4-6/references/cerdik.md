# CERDIK — clever-trick story shorts with round-head stick figures in rich 3D worlds

**In this package:** the CERDIK project in `kits/cerdik/project/`:
- **Director:** a `story.json` (one VO sentence per line, cuts on chosen words) becomes the film: cut times from the
  voice, people placed at named places with actions, expressions, walking, running, climbing, riding, holding and
  talking; props built per story — animals and carts included, which walk, hop, roll and carry a rider; effects,
  crowds, time of day, rain, dissolves; an **automatic camera per shot** that checks lines of sight against the world.
- **Look:** big white round heads with drawn 2D faces (10 expressions, blinks, a red flush), thin black stick limbs
  and mitten hands, costume torsos with ink outlines — inside saturated, detailed 3D worlds: a Nias-style village,
  a market street, a fishing beach, a family home, a Javanese palace. Glow highlights on the thing that matters,
  cutaways into vessels, word-by-word captions.
- **Sound:** original synth score + SFX from the plan, ducked under the voice, −14 LUFS.
- **QA gate** ([quality-gates.md](quality-gates.md) › QA gate): the make script runs it — after `--preview` as a report,
  before `--final` as a stop, then a scan of the delivered file. People and held / big props are tagged already.

Kit details, the full `story.json` format, how to add props and worlds: `kits/cerdik/KIT.md`.

## Identity
The "laughed at, then proven right" genre of short explainers: one narrator tells, in the present tense and fast,
how someone did something that looked stupid, everyone mocked it, the normal way seemed to win — until conditions
changed and the trick paid off on the very last line. Science, engineering, history and everyday wisdom shown, not
lectured: the cut opens the kendi, the stone glows under the post, steam rises from the glass jar. Cuts every ~2 s,
one or two words of caption at a time, warm saturated worlds, simple funny faces.

Choose CERDIK for **a clever trick, a hidden reason or a surprising twist told as a little story with characters**:
"kenapa kendi bikin air dingin", "kenapa rumah adat Nias tahan gempa", "nelayan yang bawa lampu paling terang",
"raja yang nggak percaya alat ini", "kenapa gelas es berkeringat" — the "diketawain dulu, terbukti benar" pattern,
or any short story explainer in that style. Prefer BEDAH when the script is a step-by-step "how it's built" in the
second person with the ground cut open, CHARACTER FLOW for relatable everyday feelings acted by realistic 3D
characters (no twist, no world building), CHRONICLE for documented history with dates, maps and sources,
STORYBOOK for children's tales read from a book.

## Workflow — zero-prompt (overrides the general guided flow for this style)
A request like **"Buatkan video CERDIK dari VO / naskah ini: …"**, "video cerita tokoh kepala bulat tentang …" or
"video 'diketawain dulu, terbukti benar' tentang …" is the complete brief **and** the go-ahead for setup, direction
and the final. Do not recap or stop for approval — except where step 2 says to. Ask only when truly blocked. Talk
friendly Indonesian; say once what you are doing and roughly how long it takes (≈ 25–45 min when a world fits,
+ 30–60 min when the story needs a new world).

1. **Project.** In an CERDIK project (`kreatorlab-kit.json` says `cerdik`) continue there. Otherwise
   `node SKILL_DIR/new-project.mjs --kit=cerdik` sets one up in the current folder (allowed when it holds only hidden
   files and the buyer's VO / script); if it refuses, `node SKILL_DIR/new-project.mjs cerdik-project --kit=cerdik` and
   work inside that folder. Then `npm ci`, `npm run check-env`; on a machine's first project also `npm run smoke` and
   look at `out/kendi/stills/_sheet.jpg`.
2. **Script.** Choose the `id` once (a-z 0-9 -).
   - **VO + script text:** keep the buyer's sentences verbatim and in the VO's order, one per line of `story.json`.
     Copy the VO to `stories/<id>/vo.mp3` (or .wav / .m4a).
   - **VO only:** transcribe it with whisper.cpp to read the words; without whisper ask for the text.
   - **Topic only:** write the script with the six beats of `KIT.md` › Writing the script (8–14 sentences, 35–65 s,
     facts you are sure of — check uncertain ones with a web search when available). Show the buyer the script
     together with the cast card (`--cast`, see Tokoh) and wait for their OK on both in that one message. Then build the film without a narrator (paced captions, music + SFX) and hand over
     the ElevenLabs v3 voice text; when the recording comes, copy it to `stories/<id>/vo.mp3` and run `--final`
     again. Never add a synthetic narrator silently.
3. **World, cast, props.** First `## Variasi (wajib)` below (the ledger + a fresh seed). `npm run library`. Build the
   set for this script with the set builder (`## Set builder`) — one scene per place when the script moves (village →
   cave → forest → town: `"scenes"` + `"scene"` on the lines, SET-BUILDER.md › Places) — or pick the ready world whose places truly fit (or
   write a new one following `KIT.md` › Adding a world, then check it with `WorldLook`). **Cast:** when the buyer described people, named card
   codes or saved tokoh, or sent `tokoh-*.json`, build exactly those (see Tokoh); otherwise pick presets and recolour
   them so each person is recognisable (the hero in one clear colour, the rival in another). **Everything the script
   names that the library does not have — an animal, a cart, a tool, a dish, a machine — is built for this film** in
   `stories/<id>/props.json` (KIT.md › Your own props, › Animals and other creatures), never swapped for the nearest
   library prop and never written out of the script.
4. **Story.** Write `stories/<id>/story.json`: per line, who stands where, what they do and feel, which shot, which
   word the next cut lands on (≈ every 2 s), effects on the key object (glow on the reveal word, cutaway for "inside",
   sweat / steam / chill / heat for temperature), a `dissolve` for time jumps, extras for crowds, `time` when the day
   changes, `weather: "rain"` when it rains (falling rain, grey light, rain sound — no need to build it). `node scripts/make.mjs <id> --plan` until there are **no warnings**.
5. **Stills.** `node scripts/make.mjs <id> --stills auto` → `out/<id>/stills/_sheet.jpg` (all stills from one page: seconds; for a new world check it with `WorldLook` as `KIT.md` shows, not one still per page). Look at every frame: the
   subject clear and not hidden, faces readable, the right expression, props on their surfaces, held props in the
   hands, nothing through anything, the background rich. Fix in the story (shot, `on`, `side`, places, timing) or in
   your props / world. Up to 3 rounds.
6. **Preview + QA.** `node scripts/make.mjs <id> --preview` in the **foreground** with the longest command timeout.
   Open the QA images; fix every FAIL; write verdicts for designed CHECKs (blinks, glows, expression swaps).
7. **Final.** `node scripts/make.mjs <id> --final` in the foreground (1080×1920 @ 60, sound at −14 LUFS) — *kualitas
   standar* by default; add `--hd` only when the buyer asks for *kualitas maksimal* (≈ 2× slower). It prints
   `PROFIL RENDER: … · perkiraan ±N menit` (and `PERKIRAAN RENDER: …` when it switches to *mode hemat* by itself on a
   lighter computer): tell the buyer in one plain sentence, e.g. "Render sekitar 6 menit."
8. **Deliver.** MP4 path, length, one line on the story, what was limited and how it was handled, 3 example
   revisions. Show `out/<id>/tokoh.jpg` (run `--cast` if it is missing) with one line: the people can be changed
   or saved for a series — "ketik *kartu tokoh* untuk lihat pilihannya". Revisions = edit `story.json` → `--final`
   again (a cast change: `--cast` to show it first, then `--final`).

## Variasi (wajib)
So the buyer's films do not all look alike, every new CERDIK film gets its own place, light and one original object.
- **Before choosing the set:** `node SKILL_DIR/scripts/variasi.mjs lihat cerdik` — the last films, what to avoid, and a
  fresh seed.
- **Prefer the set builder** (`"world": "set"`) with that fresh `seed` and a `layout` / `around` / `time` / `weather`
  that the last films did not use; a ready world only when the script truly happens there.
- **The ledger keys in CERDIK:** `dunia` = `set.layout` + `set.around` (e.g. `gang/kampung`; a ready world: its id; with
  `scenes`: every place joined, e.g. `lapangan/sawah+gua+alam/hutan`) ·
  `tata` = `set.seed` + the hero building type / furniture (e.g. `seed 23, bengkel`) · `waktu` = `time` (day, gold,
  hot, night, dawn) · `cuaca` = `weather` (clear / rain) · `palet` = the hero's and the rival's costume colours (+
  building `accent`) · `kamera` = the opening shot + the moves you ask for (e.g. `low+orbit`, `wide+push`).
- **Different enough:** the new film differs from each of the last 3 in ≥ 3 keys — check before building:
  `node SKILL_DIR/scripts/variasi.mjs cek cerdik '{"judul":"…","dunia":"gang/kampung","tata":"seed 23, bengkel","waktu":"gold","cuaca":"rain","palet":"hijau-ungu","kamera":"low+orbit","elemen":"tampah penjemur bambu","seed":23}'`
  (exit 3 = change what it names). A series with the same saved tokoh may keep `palet`.
- **One original element per film** (`elemen`): a prop built only for this story in `stories/<id>/props.json`
  (KIT.md › Your own props — the trick's own object, e.g. a bamboo dew catcher or a clay cooler with a lid), placed
  with `"props"` and shown in an `insert` with `glow` / `cutaway`; check it with a `--stills` insert on it.
- **After delivery:** `node SKILL_DIR/scripts/variasi.mjs catat cerdik '<the same json>'`.

## Tokoh — the buyer's characters (choose, change, save)
Buyers never touch code: they describe people in plain words or with the codes on the **kartu tokoh**, and you write
the matching `look` fields. `npm run library` prints every code with the field it sets.
- **Kartu tokoh:** `npm run menu` → `out/_menu/kartu-tokoh-1.jpg` (ready characters T1–T18), `-2.jpg` (hair R1–R6,
  head covers K1–K8), `-3.jpg` (face F1–F6, body B1–B5, colours W1–W16, clothing parts). Show all three when the
  buyer asks to see the choices ("kartu tokoh", "pilihan tokoh", "mau ganti tokoh", "tokohnya bisa apa aja?") and
  wait for their picks. Never send them unasked in the middle of the zero-prompt flow.
- **Translate words and codes:** "T5" → `"preset": "ibu"`; "rambut R4 cokelat" → `"hair": { "style": "bun",
  "color": "#8a5a3a" }`; "kerudung W2" → `"hat": { "kind": "kerudung", "color": "#e8833a" }`; "kacamata, kumis" →
  `"face": { "glasses": true, "mustache": true }`; "gemuk" → B5 `build`; "rompi W12" → `"costume": { "vest":
  "#8a5a3a" }`; "tanpa peci" → `"hat": { "kind": "none" }`. A colour not on the card → a flat hex close to it.
- **A character who is not a person** (a cat, a buffalo, a chicken, a horse, a robot, a ghost): the round-head people
  are the style, so it is **built as this story's own prop** (KIT.md › Animals and other creatures) — it keeps every
  sentence it has, stands, walks or hops (`move`), is carried (`hold`) or ridden (`ride`), and the camera films it like
  a person's co-star. It has no drawn face and no mouth: what it "says" is narrated over a shot of it and a person
  reacts. Tell the buyer that in one line. Never replace it with a person from the card or drop it.
- **On a person, something the card cannot make** (a helmet, a hijab style other than kerudung, long hair, a real
  person's face): build the nearest honest look, keep the character and the sentence, and **say in one line what
  stands in** (a real person's face is never imitated); never edit `src/kits/cerdik/` for it.
- **Check:** `node scripts/make.mjs <id> --cast` → `out/<id>/tokoh.jpg` (full body + face of every person, with
  names). It also validates every look and names the wrong field. After a cast change show this card before
  rendering again.
- **Save for a series:** when the buyer wants to keep a character ("simpan tokoh ini", a recurring host, "pakai lagi
  di video berikutnya"): `node scripts/make.mjs <id> --save-tokoh bu --nama "Bu Sari"` → `tokoh/tokoh-bu-sari.json`
  (several: `--save-tokoh bu,saingan`, names from `"name"` in the cast entry). Next films use
  `"cast": { "bu": { "tokoh": "bu-sari" } }` — plus `"look"` on top for an outfit change in one film. Tell the buyer
  where the file is and that next time saying the name is enough; in another project or computer they copy the
  file into `tokoh/`. When the buyer attaches a `tokoh-*.json`, copy it into `tokoh/` and use it.
- Keep each film's people distinct from each other (different main colours); a series keeps the same saved tokoh.

## Landscape 16:9 (only when asked)
Portrait 9:16 is the default: never switch on your own. When the buyer asks for landscape / 16:9 / "versi YouTube",
add `--wide` to the same commands (or `"format": "landscape"` in story.json): stills in `stills-wide/`, preview
`<id>_preview_960x540.mp4`, final `<id>_1920x1080_60fps.mp4`. The automatic camera fits the wider frame; check the
wide stills like the portrait ones.

## Camera language (PRO sets, automatic)
The director shoots like the best animated shorts of the genre — the craft, never another channel's identity:
- **Close / reaction:** a wide lens right in (≈ 60°, under a metre from the face): big heads, strong perspective.
- **One person on a third** of the frame (sides alternate), never parked dead centre; a **dutch tilt** on two of every
  three close / low / reaction shots; a **ground-level low angle** (≈ 72°) where the ground leads the eye.
- **Automatic cuts** inside a long line walk wide → low → close → medium; every third close / medium on someone with
  another person nearby is shot **over that person's shoulder**; a group shot keeps only the people standing together.
- Sets are **dressed automatically** round the doors and edges (crates, barrels, baskets; plastic crates and plants in
  the present day) so close shots have a foreground.
- **Moves are real moves** (≈ 2× the classic drift): a push-in you feel, a 20° arc, a crane rise; a gentler one when
  the path is tight.
- **Places are alive.** Every outdoor place gets background people automatically: pairs chatting and people walking to
  and fro along the set's lanes, and 2–3 **bystanders beside and behind the subject** in every close / medium / low /
  wide shot, indoors (a room, a cave) too (watching, chatting, reacting) — so a shot is never one person in an empty place. Each extra has its own
  costume colours, hat, hair, face details and build (no clones; `"era": "dulu"` never gets a modern cap). Per scene
  `"crowd": "ramai"` (a market day, twice as many), `"biasa"` (default) or `"sepi"` (nobody: a lonely moment, a night
  alone); `"ambient": false` on the story turns it all off. The automatic people never steer the framing, step out
  of any shot where they would stand on the action, and are not tagged for the interpenetration check.
- **The crowd follows the script, not a habit.** By themselves the bystanders only mirror what the script directs: a
  beat after each change of the subject they take its mood (laughs → they laugh and point, anger → they flinch or
  worry, pride / a present → they are amazed, shock → shock), one after the other; on a reveal in the shot (glow,
  sparkle, steam, fire, smoke) they turn to it and gasp (fire: they back off scared); when the hero **walks**, two walk
  beside, a step behind. They **cheer** or **carry what the hero carries** only when the script says the people do:
  `"react": { "do": "cheer", "expr": "happy", "at": "<word>" }` (every bystander, staggered), `"react": { "do":
  "carry" }` (every other bystander carries the same thing; the two walking beside too). Nothing is automatic on the
  last line: a sad or quiet ending stays quiet. `"react": false` = they do not join in at all in that shot (a private
  moment in a busy place).
- **Who the crowd is differs per film and per creator**: their looks are drawn from the story's `"seed"` (when given),
  else from the set's seed and this creator's own seed (`src/ciri.json`) with the story id — never one fixed crowd.
- A person who walks is filmed from the way they head, and a walk never becomes a sprint (≈ 1,4 m/s: on a short shot
  the walk starts nearer); running is its own action (`"do": "run"`).
- The PRO grade is brighter and more saturated (the genre's colour), with warmer earth and greener grass.
- Override any of it per beat: `"shot"`, `"on"`, `"over"`, `"side"`, `"move"`. `"look": "klasik"` keeps the old camera.

## HD look
- **Default look = HD light** for day, gold, hot, night, dawn and rain — still the bright storybook world, not golden
  hour: a slightly lower sun, a deeper sky with more cumulus, lighter haze, the sky reflected on the set (sky IBL), a
  rim light from behind every subject, a tiny split tone. Faces keep their warm colour.
- **World detail:** lower, rounder hills so the sky and clouds show; hazy far ridges and a denser far tree line (not in
  Pantai); dense leaf-crown trees; sawn plank wood with seams and knots on stalls, shelves and every wooden prop
  (buckets get staves); Pasar gets a concrete-slab street, crisp folded awning stripes and a scalloped cloth hem; box
  props have slightly rounded edges.
- **Camera:** a little more drift plus a slow lens sway (parallax); reaction holds still read as holds.
- **Old look:** `"look": "klasik"` in story.json = the v1.12 lights and drift. The world detail stays.
- **Render (three profiles):** *kualitas standar* (default) draws the final at 1080×1920 with SMAA edge smoothing
  (x264 slow crf 13, AAC 256k) — on a phone it looks the same as the old HD path at under half the time (≈ 3 s per
  film-second on an M4 Pro). *Mode hemat* is chosen by itself on ≤ 8 GB RAM or when the estimate passes 20 min:
  standar without ambient occlusion and depth of field. *Kualitas maksimal* only when the buyer asks: `--final --hd`
  draws at 1.5× (1620×2880, or 2880×1620 with `--wide`) and downscales with lanczos (≈ 2× slower). `--fast` = the
  default. `--range a-b` (seconds, with `--preview` / `--final`) renders and checks only that stretch. Captions are
  unchanged.

## Rules
- Per film write `stories/<id>/…` and, when needed, a new world file pair under `src/cerdik/worlds/`. Do not change the
  director (`src/cerdik/compile.ts`, `camera.ts`, `Film.tsx`), the character kit (`src/kits/cerdik/`) or the scripts for
  one film. A real engine limit never changes the story: **keep the sentence, stage it the way `## Staging` below
  says, and tell the buyer in one line what stands in** — never drop, swap or re-order a sentence, never propose an
  "easier" topic.
- **The script decides, not the kit.** A place → the set builder (or a new world). An object, an animal, a vehicle →
  `props.json`. An action → `## Staging`. The library, the ready worlds and the examples are accelerators, not a menu.
- **Facts:** the trick must be real (science, engineering, documented history); characters and the little drama may
  be invented — say so if the buyer asks. Round numbers with "kira-kira"; never invent statistics.
- Never speed up, trim or re-voice the buyer's VO; the story's sentences must match its words and order.
- Original only: no channel's name, mascot, catchphrase, character designs, intro / outro or exact stories. Use the
  kit's own cast and the buyer's own topic.

## Limits of this version
- Places: the set builder (street, alley, square, yard, shore, room, open country `alam`, cave `gua`; `"era": "dulu"` for
  history) and the ready worlds, as many scenes per film as the script visits; a place none of them makes needs a new world.
- Stick-figure bodies posed by IK. They walk, **run**, **jump** on the spot, **climb** (a ladder, a trunk), **lie
  down**, sit and **ride** (a motorbike, a pickup's bed, a cart or an animal built for the story); they move in straight
  lines over flat ground (and straight up a ladder). They do not swim, fight, fall, leap across a gap or carry another
  person: those are staged (`## Staging`). Long dresses only for standing / sitting people. No lip-sync.
- **Animals and other creatures are props built per story** from simple parts: they stand, bob their heads, flick
  their tails, walk / hop from place to place, are carried and ridden — but have no drawn face, no mouth, and do not
  gallop, rear, fight or lie down by themselves (a second prop built in that pose stands in after a cut).
- **Vehicles drive**: `pikap`, `motor` (`"drive": true` + a new `"at"`, `lights`, the camera travels with them, a
  person can ride); anything else on wheels, hooves or water (a cart, a becak, a boat) is an own prop that travels
  with `"move"`. Boats that belong to a `tepi-air` set only bob.
- No physics (nothing falls, breaks or collapses by itself). Weather: rain only (no storm / lightning / snow / fog
  bank / flood water). Fire and smoke are effects on a building, prop or place (`fx` fire / smoke); a burnt building
  stays standing.
- Portrait 9:16 by default; 16:9 with `--wide`. No square or 4:5. Tested on macOS Apple Silicon.

## Staging — when the script names something the body cannot do
The rule for every row: **keep the sentence, stage it like this, say one line when it is simplified.** Never change
the story to avoid it. The first block is real (the engine does it); the second is honest staging.

| The script says | Do this |
|---|---|
| lari, kabur, mengejar | `"do": "run"` + `"walk": true` + the new `"at"` — a leaning stride at ≈ 3 m/s (a shot too short for the distance starts nearer); add `fx` `dust` on the place they leave. Longer than one shot: cut to the arrival. |
| melompat kegirangan / kaget | `"do": "jump"` (hops on the spot, arms up). |
| memanjat (tangga, pohon, pagar) | Stand a `tangga` (or the story's own trunk / wall prop) at the thing; `"do": "climb"` + `"walk": true` + an `"at"` with `"up"` (≈ 0.25 m `ahead` per metre up on the ladder). Already up there: `"do": "climb"` with `"up"` and no walk = holding on. Shoot it `wide` / `medium`. |
| tidur, berbaring, pingsan, sakit | `"do": "lie"` (on the back; on a bed / daybed / mat the same place + `"up"`: its top). |
| naik motor / pikap / gerobak / kerbau / kuda | `"ride": "<prop>"`; the prop `drive`s (vehicles) or `move`s (own props with a `seat`) and carries the person. `"ride": ""` + an `"at"` = gets off. |
| hewan berjalan, ayam mematuk, burung turun | The animal is this story's prop: `"move": true` + a new `"at"` (with `"up"` for a perch); head / tail / legs move by themselves (`swing`). |
| melompati parit / pagar, terjun | Run to the edge, cut on the word, the next shot starts on the far side (a `jump` on landing). Say: the leap itself is a cut. |
| berkelahi, memukul, menendang | The two face each other (`angry`, `point` / `mock`), a `dust` puff between them on the word, cut to the outcome (one `shock` / `sad` / `lie`, the other `akimbo`). Say: the blow is not shown. |
| berenang, menyelam | A `tepi-air` set: the person at the water's edge (`tepi`, `dermaga`) with drops on them (`sweat`), or seated (`ride`) on an own-prop raft / boat placed on the water (check its height with a still; `"up"` raises / lowers it); the stroke is not animated. Say so. |
| jatuh, roboh, pecah, tumpah | Cut on the word to the result, built for this film: the person `lie`, the thing swapped for its broken / spilled version from `props.json` (`"gone": true` on the whole one) + `dust`. Say: the fall is a cut. |
| menggendong / menggotong orang | The carried person `ride`s an own prop (a stretcher, a cart) that `move`s while the bearers `walk` beside it — or cut to the arrival with the person `lie`. |
| hewan berbicara, hewan tersenyum / marah | No face and no mouth on a prop: the narrator says its words over an `insert` on it, a person reacts. Say so. A fable whose heroes are talking animals reads better in STORYBOOK — offer it; if the buyer stays, build the animals and say they have no faces. |
| badai, petir, salju, banjir | `weather: "rain"` + `time: "night"` and the people's reactions; the flood / snow itself is not there. Say so. |

## Quality gates
- `--plan` without warnings; `--stills auto` sheet opened and every shot checked.
- Cuts every 1.5–3 s on spoken words; at least four shot kinds in a film over 30 s; the payoff on the last line.
- The key object highlighted (glow / cutaway / effect) at the moment the voice names it.
- No interpenetration, no pops, no flicker; QA gate PASS with every CHECK given a verdict.

## Hard bans
- Copying any existing channel's look identity: name, handle, logo, characters, catchphrase, intro / outro, its
  scripts or shot lists. CERDIK's cast, worlds, type (Plus Jakarta Sans) and caption style are what you use.
- **An example is never a buyer's film.** The example stories (`kendi`, `nelayan`, `raja`, `rumah`, `kerbau`), their
  casts, their worlds / set specs and seeds, their props (`stories/kerbau/props.json`'s buffalo and hen included) and
  the snippets in KIT.md / SET-BUILDER.md show the format only. Never copy or lightly edit one into a film — **also
  when the buyer's topic is the same as an example's** (a kendi, a buffalo, a rumah adat): write that buyer's own
  `story.json` from their script, build their place with the set builder from a fresh seed (`## Variasi`), give the
  cast its own colours and build the objects and animals again for this story.
- Swapping what the script names for the nearest thing the kit already has (a ready world, a library prop, a card
  preset, a supported action), or dropping the sentence, without building it or saying what stands in.
- Claiming QA passed without opening the stills sheet and the QA images.

## Set builder — a set for every script
Do not squeeze a script into one of the ready worlds: write `"world": "set"` + `"set": { … }` and the builder lays out
the place the script happens in (street / alley / square / house yard / shore / one room / open country / cave), its
buildings (15 types, a rice barn `lumbung` included; `"era": "dulu"` strips everything modern for history). A script that
travels gets one scene per place (`"scenes"`, `"scene"` on lines — SET-BUILDER.md › Places), never one squeezed set.
The builder adds furniture, nature and far scenery, names the places and varies everything by `seed`. The first shot opens on the action.
Full spec: the project's `SET-BUILDER.md` (fields, places, offsets, boats, furniture) and KIT.md › "Where it happens".
`node scripts/make.mjs <id> --places` lists the place names. The look is CERDIK PRO: CC0 photo textures, a real sky
photo, 3D grass, vehicles (`pikap`, `motor` with `drive` / `lights`, a person can `ride`), the story's own animals and
carts (`props.json`, `move`) — the assets download once with
`node scripts/setup-assets.mjs` (≈ 180 MB, exit 11 = rerun with network permission, like setup-tools).
Ready worlds (`desa`, `pasar`, `pantai`, `ruang`, `istana`, `jalan`) only when the script truly happens there.
Bundled example of the set builder with two places, animals that walk and a rider: `stories/kerbau/` (format only).
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠