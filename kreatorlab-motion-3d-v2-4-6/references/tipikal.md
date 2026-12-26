# TIPIKAL — "Tipe-tipe …" relatable 3D comedy sketches

**In this package:** the TIPIKAL project in `kits/tipikal/project/`:
- **Director:** a `story.json` (a header + 3–5 types, each a short vignette) becomes the film: people placed at named
  places in a set, actions, expressions, walking around furniture, riding motorbikes / bikes / cars, held props,
  crowds, pops ("?", "!", speech bubbles, comic sound words, labels, stamps), freezes, time of day, traffic light;
  an **automatic camera per shot** that checks lines of sight and keeps faces clear of the labels.
- **Look:** chunky toon people with drawn cartoon faces (21 expressions, blinks, a talking mouth), real fingers, ink
  outlines, flat saturated colours — in 6 detailed Indonesian sets: jalan raya + lampu merah, gang + warung, ruang
  kelas, kantor, tenda kondangan, rumah (ruang tamu + makan). A persistent header, a numbered type card that slams in
  per type, themed per set (road-sign green, notebook, office tab, wedding maroon + gold, warm home, shop sign), and
  the closing "Kamu tipe yang mana?".
- **Sound:** original synth groove + a SFX for every pop, cut, engine, brake, fall and cheer; ducked under a voice
  when there is one; −14 LUFS.
- **QA gate** ([quality-gates.md](quality-gates.md) › QA gate): the make script runs it — after `--preview` as a report,
  before `--final` as a stop, then a scan of the delivered file. People, seats, desks, vehicles and held props are
  tagged already.

Kit details, the full `story.json` format, how to add props and sets: `kits/tipikal/KIT.md`.

## Identity
The "tipe-tipe orang …" genre of relatable comedy shorts: a topic everybody knows (riding a motorbike, an exam, a
wedding, the office, breaking the fast) split into 3–5 **types**, each a 3–6 s vignette — the numbered card ("Yang
ngerem pakai *sandal*"), the person doing it, then the punchline: somebody's reaction face, a "?" pop, a comic sound
word, a freeze with a label. Wordless by default: cards, faces, pops, sound effects and a bouncy groove carry it; the
last frame asks "Kamu tipe yang mana?" so viewers tag themselves in the comments.

Choose TIPIKAL for **a list of recognisable types of people in one everyday situation**: "tipe-tipe pengendara
motor", "jenis-jenis murid pas ujian", "macam-macam tamu kondangan", "tipe orang kantor pas gajian", "orang Indonesia
kalau buka puasa", "kamu tipe yang mana?". Prefer CHARACTER FLOW when a voice-over tells ONE relatable feeling or
inner monologue (no list of types), PANELVERSE for a joke told in comic beats ("ekspektasi vs realita", "pernah
ga…"), CERDIK for a clever trick that is mocked and then proven right, NEKAT for an escalating challenge (one person
vs more and more animals), NEGERI for the daily "build a country" serial.

## Workflow — zero-prompt (overrides the general guided flow for this style)
A request like **"Buatkan video TIPIKAL tentang tipe-tipe pengendara motor"**, "video tipe-tipe orang di kondangan",
"jenis-jenis murid pas ujian" — with or without the buyer's own types, script or VO — is the complete brief **and**
the go-ahead for setup, direction and the final. Do not recap or stop for approval; ask only when truly blocked.
Talk friendly Indonesian; say once what you are doing and roughly how long it takes (≈ 15–25 min; the place is
built for the script as part of that).

1. **Project.** In a TIPIKAL project (`kreatorlab-kit.json` says `tipikal`) continue there. Otherwise
   `node SKILL_DIR/new-project.mjs --kit=tipikal` sets one up in the current folder (allowed when it holds only
   hidden files and the buyer's VO / script); if it refuses, `node SKILL_DIR/new-project.mjs tipikal-project
   --kit=tipikal` and work inside that folder. Then `npm ci`, `npm run check-env`; on a machine's first project also
   `npm run smoke` and look at `out/motor/stills/_sheet.jpg`.
2. **Types.** Choose the `id` once (a-z 0-9 -).
   - **Buyer's types:** keep their wording and order; tidy a card over ~45 letters to its punchline (say so in one
     line at delivery).
   - **Topic only:** write 3–5 types with ONE visual gag each (KIT.md › Writing the types), funniest last. No
     approval stop — list them at delivery and offer swaps. **No narrator** (the genre works without one); never
     add a synthetic voice.
   - **VO:** copy it to `stories/<id>/vo.mp3` (or .wav / .m4a). The recording must contain one line per type in
     order (+ optional intro / outro lines): put each spoken line in the type's `"say"` (and `intro.say` /
     `outro.say`) exactly as spoken; whisper.cpp times the cards to it. Without whisper ask for the text.
3. **Set, cast, props.** First `## Variasi (wajib)` below (the ledger + a fresh seed). `npm run library`. The place comes from the script, not from the list: build it with the set builder (`"set": { "layout", … }`, KIT.md › Set builder; a type that happens elsewhere gets its own `"set"`), then
   `node scripts/make.mjs <id> --places` for its place names. A ready set (`jalan`, `gang`, `kelas`, `kantor`, `kondangan`, `rumah`) only when the types truly happen in exactly that place. Never move a type to another place because a set for it exists. **Cast:** when the buyer described
   people, named card codes or saved tokoh, or sent `tokoh-*.json`, build exactly those (see Tokoh); otherwise pick
   presets and recolour them so every type's star is recognisable. Every object a type names that is not among the 33 props is built in `stories/<id>/props.json` (KIT.md › Your own props) — never swapped for a library prop that is something else.
4. **Story.** Write `stories/<id>/story.json`: header, per type who is where, what they do and feel, 2–4 beats
   (setup → action → punchline: a reaction shot of someone else, a pop, a `freeze` with a `tag` or `stamp`, a sound),
   vehicles that drive (`go`, `pass` for traffic), extras for a full room. `node scripts/make.mjs <id> --plan` until
   there are **no warnings**.
5. **Stills.** `node scripts/make.mjs <id> --stills auto` → `out/<id>/stills/_sheet.jpg` (one page: seconds). Look
   at every frame: the subject clear and not hidden, faces readable and not under the header / card / outro, the
   right expression, props in hands and on tables, riders on their seats, nothing through anything. Fix in the story
   (shot, `on`, `side`, places, timing). Up to 3 rounds.
6. **Preview + QA.** `node scripts/make.mjs <id> --preview` in the **foreground** with the longest command timeout.
   Open the QA images; fix every FAIL; write verdicts for designed CHECKs (blinks, fast designed gestures).
7. **Final.** `node scripts/make.mjs <id> --final` in the foreground (1080×1920 @ 60, sound at −14 LUFS) — *kualitas
   standar* by default; add `--hd` only when the buyer asks for *kualitas maksimal* (≈ 2× slower). It prints
   `PROFIL RENDER: … · perkiraan ±N menit` (and `PERKIRAAN RENDER: …` when it switches to *mode hemat* by itself on a
   lighter computer): tell the buyer in one plain sentence, e.g. "Render sekitar 3 menit."
8. **Deliver.** MP4 path, length, the types in one line each, what was limited and how it was handled, 3 example
   revisions (swap a type, add a type, change who plays it). Show `out/<id>/tokoh.jpg` (run `--cast` if missing) with
   one line: the people can be changed or saved for a series — "ketik *kartu tokoh* untuk lihat pilihannya".
   Revisions = edit `story.json` → `--final` again (a cast change: `--cast` to show it first).

## Variasi (wajib)
So the buyer's sketches do not all play in the same street at noon, every new TIPIKAL film rotates its set, time and
palette and gets one prop of its own.
- **Before choosing the set:** `node SKILL_DIR/scripts/variasi.mjs lihat tipikal` — the last films, what to avoid, and
  a fresh seed.
- **Rotate the sets:** prefer a set built for the script (`"set": { "layout", "around", "seed", … }`, § Set builder)
  with that fresh `seed`; a ready set (`jalan`, `gang`, `kelas`, `kantor`, `kondangan`, `rumah`) only when the types
  truly happen there and the last 3 films did not use it. Rotate `time` too (`day` → `sore` → `malam`).
- **The ledger keys in TIPIKAL:** `dunia` = the main `set` (a ready set's name, or built `layout/around`, e.g.
  `gang/kampung`) · `tata` = the built `seed` + the places the types use (e.g. `seed <n>, warung+pos`; a ready set: the
  places) · `waktu` = `time` (`day` `sore` `malam`) · `cuaca` = leave it out (no weather in this style) · `palet` = the
  stars' main colours + the label `theme` (e.g. `jaket oranye-kerudung ungu, theme warung`) · `kamera` = the opening shot
  + the moves you ask for (e.g. `establish+orbit`, `low+push`, `follow+track`).
- **Different enough:** the new film differs from each of the last 3 in ≥ 3 keys — check before writing the types:
  `node SKILL_DIR/scripts/variasi.mjs cek tipikal '{"judul":"…","dunia":"gang/kampung","tata":"seed <that seed>, warung+pos","waktu":"sore","palet":"jaket oranye-kerudung ungu, theme warung","kamera":"low+push","elemen":"gerobak cilok biru","seed": <the fresh seed variasi.mjs printed>}'`
  (exit 3 = change what it names). A series with the same saved tokoh may keep `palet`.
- **One original prop per film** (`elemen`): an object built only for this script in `stories/<id>/props.json`
  (KIT.md › Your own props: parts from `box` / `cyl` / `cone` / `sphere` / `torus` / `lathe`, flat colours, `hold` when
  someone carries it) that carries a punchline — e.g. a cilok cart, a stack of wedding envelopes, an exam bell — placed
  in a type's beat and shown in an `insert`; check it with `--stills` on that insert.
- **After delivery:** `node SKILL_DIR/scripts/variasi.mjs catat tipikal '<the same json>'`.

## Tokoh — the buyer's characters (choose, change, save)
Buyers never touch code: they describe people in plain words or with the codes on the **kartu tokoh**, and you write
the matching `look` fields. `npm run library` prints every code with the field it sets.
- **Kartu tokoh:** `npm run menu` → `out/_menu/kartu-tokoh-1.jpg` (ready characters T1–T17), `-2.jpg` (hair R1–R11,
  head covers K1–K7), `-3.jpg` (tops A1–A6, bottoms C1–C4, footwear D1–D3, face F1–F7, body B1–B5, skin S1–S5,
  colours W1–W16, extras: tie, vest, apron, ID lanyard, reflective band, backpack, towel). Show all three when the
  buyer asks to see the choices ("kartu tokoh", "pilihan tokoh", "mau ganti tokoh") and wait for their picks. Never
  send them unasked in the middle of the zero-prompt flow.
- **Translate words and codes:** "T10" → `"preset": "kurir"`; "rambut R8 cokelat" → `"hair": { "style": "ponytail",
  "color": "#8a5a3a" }`; "helm K2 W1" → `"hat": { "kind": "helmet", "color": "#d63b30" }`; "kerudung W4" → `"hat":
  { "kind": "kerudung", "color": "#3fa45b" }`; "jaket W8" → `"top": { "kind": "jacket", "color": "#2c3e63" }`;
  "rok panjang" → `"bottom": { "kind": "long-skirt" }`; "kacamata, kumis" → `"face": { "glasses": true, "mustache":
  true }`; "gendut" → B5 `build`; "pakai ransel merah" → `"bag": "#d63b30"`; "tanpa helm" → `"hat": { "kind": "none" }`.
  A colour not on the card → a flat hex close to it. Vehicles take `color` / `color2` the same way. What the
  people kit cannot be is an engine limit of the toon rig (never edit `src/kits/tipikal/` for it) — the type stays
  and is shown the closest honest way, said in one line at delivery: an animal (a cat, a chicken) → a still or
  sliding figure built in props.json (Limits); a costume or a hijab style other than kerudung → the kit's garment
  nearest in shape (`kerudung`, `long-skirt`, `jacket` …) in the described colours; a brand jacket → the same
  jacket in its colours with no logo. A real person's face: never (Rules).
- **Check:** `node scripts/make.mjs <id> --cast` → `out/<id>/tokoh.jpg` (full body + face of every person, with
  names); it also validates every look and names the wrong field. After a cast change show this card first.
- **Save for a series:** "simpan tokoh ini" → `node scripts/make.mjs <id> --save-tokoh dodi --nama "Mas Dodi"` →
  `tokoh/tokoh-mas-dodi.json` (several: `--save-tokoh dodi,rina`, names from `"name"`). Next films:
  `"cast": { "dodi": { "tokoh": "mas-dodi" } }` (+ `"look"` on top for one film's outfit). Tell the buyer where the
  file is; in another project they copy it into `tokoh/`. A buyer's attached `tokoh-*.json` goes into `tokoh/`.
- Keep a film's people distinct (different main colours); a series keeps the same saved tokoh.

## Landscape 16:9 (only when asked)
Portrait 9:16 is the default: never switch on your own. When the buyer asks for landscape / 16:9 / "versi YouTube",
add `--wide` to the same commands (or `"format": "landscape"` in story.json): stills in `stills-wide/`, preview
`<id>_preview_960x540.mp4`, final `<id>_1920x1080_60fps.mp4`. Labels and the camera re-fit the wide frame (a type card widens to keep its line on one line); check
the wide stills like the portrait ones.

## HD look
- **Default look = HD light** for every time of day (day, sore, malam, indoor): a deep-blue-to-pale sky dome with
  cel-shaded cartoon clouds, the sky reflected on glossy windows (PBR sets only; the toon cast stays flat), a rim light
  from behind every subject, a light split tone. Cel shading has one clean anti-aliased light/shade line; people,
  helmets, motors and cars are smoother (no visible facets); trees are rounded crowns; the road has fine grain and
  patches, the sidewalk paving blocks, ruko facades pilasters, sills, glass, AC units and water tanks.
- **Camera:** never locked off — a small seeded drift (≈ 0.45 % of the subject distance); on a freeze it settles to
  a third, so the punchline still holds.
- **Old look:** `"look": "klasik"` in story.json = the v1.12 lights and locked cameras. The smoother models, trees and
  street detail stay.
- **Render (three profiles):** *kualitas standar* (default) draws the final at 1080×1920 (`TipikalFinal`) with SMAA as
  the last pass (x264 crf 13) — on a phone it looks the same as the old HD path at about half the time. *Mode hemat* is
  chosen by itself on ≤ 8 GB RAM or when the estimate passes 20 min: standar without the contact shading (GTAO); sky,
  rim, haze and grade stay. *Kualitas maksimal* only when the buyer asks: `--final --hd` draws at 1.5× (1620×2880, or
  2880×1620 with `--wide`) and downscales to 1080×1920 (x264 slow, crf 14, AAC 256k), about 2× the time.
  `--fast` = the default. `--range a-b` (seconds, with `--preview` / `--final`) renders and checks only
  that stretch (`<id>_clip_a-bs_…`). Type, cards and stickers are unchanged.

## Rules
- Per film write `stories/<id>/…` only (story.json with its built `"set"`, props.json, the VO). Do not change the
  director (`src/tipikal/compile.ts`, `camera.ts`, `Film.tsx`), the character kit (`src/kits/tipikal/`) or the
  scripts for one film.
- **The script decides, not the kit.** Every place and object a type names is built — the place with the set
  builder, the object in props.json. Never bend a type to a ready set or a library prop, never drop or rewrite a
  type because nothing is ready for it, never swap silently, never offer a "supported" topic instead. Only for a
  real engine limit (Limits below) the type stays, is staged the closest honest way written there, and the buyer is
  told in one line what stands in and why.
- The joke is the habit, never the person: no mocking religion, ethnicity, disability, bodies, poverty; no real
  people, politicians, parties, brands, shop names, ride-hailing liveries or real plate numbers (plates are made-up
  text like "TPK 04").
- Never speed up, trim or re-voice the buyer's VO; `say` lines must match its words and order.
- Original only: no channel's name, mascot, catchphrase, character designs, card design, intro / outro or exact
  jokes. Use the kit's own cast, sets and label themes and the buyer's own topic.

## Limits of this version
- Places: six ready sets (jalan, gang, kelas, kantor, kondangan, rumah) for scripts that really happen there; every
  other place is built per script with the set builder (street, alley, square, yard, shore, one room — KIT.md › Set
  builder). What the builder cannot make — the inside of a building next to its outside, a second room, stairs, the
  inside of a bus or a train — is staged as its own `ruangan` set per type
  (an inside), or in front of that building (`<id>-depan`), and said in one line. A hand-written set pair
  (KIT.md › Adding a set) only when the buyer asks for a permanent new set.
- No lip-sync (mouth flap with bubbles / `says`); one held object per hand; no physics (a fall is a pose, nothing
  spills or breaks); people touch only in `salam`; angkot passengers
  not visible; long skirts become separate leg drapes when seated or riding; speed bump only in `gang`.
- **Animals, chases, fights — a type that needs one is still made** (the cast is people only and people do not
  touch, so this is the honest staging; say it in one line at delivery):
  - *An animal* is a prop built for the film in props.json (a rigid toy figure from `box` / `cyl` / `cone` /
    `sphere` / `torus` / `lathe` parts in flat colours): it stands at a place or on a `[table]`, is carried with
    `hold`, or slides along a path with `go` / `via` / `speed` / `pass` like any prop — it does not move its legs,
    turn its head or react. Give it an `insert`, a `sfx` pop for its sound ("MEONG!", "PETOK!") and let the
    people's faces do the acting.
  - *A chase*: the runner `go` with `"speed": "fast"` (people run above 2 m/s), the chaser `go` to the same place
    from the next beat, a `follow` shot on one and a `reaction` on the other, a `freeze` before anyone is caught —
    nobody grabs or tackles. A chase on wheels: two vehicles driving `go` / `pass` in the lanes.
  - *A fight / a slap / a shove*: no contact is drawn. Two people face each other (`"face": "<id>"`) with `angry` +
    `point`, cut to a bystander's `shock` in a `reaction` with a `sfx` pop ("PLAK!", "GUBRAK!") and the matching
    `sound`, then cut back to the result as poses (`fall`, `cry`, `facepalm`).
- Portrait 9:16 by default; 16:9 with `--wide`. No square or 4:5. Tested on macOS Apple Silicon.

## Quality gates
- `--plan` without warnings; `--stills auto` sheet opened and every shot checked.
- Every type: card → action → a punchline the eye gets without sound (reaction face, pop, freeze + label); 2–4 cuts
  per type, no shot under 0.6 s; at least four shot kinds in the film.
- Faces never under the header, type card or outro card; card text ≤ ~45 letters, header ≤ ~28.
- No interpenetration, no pops, no flicker; QA gate PASS with every CHECK given a verdict.

## Hard bans
- Copying any existing channel's look identity: name, handle, logo, characters, catchphrase, card design, intro /
  outro, its jokes or shot lists. TIPIKAL's cast, sets, label themes and fonts (Baloo 2, Barlow Condensed) are what
  you use.
- A synthetic narrator in a delivered film; real brands, liveries, plates, people or politicians on screen.
- Copying the example stories (`motor`, `ujian`, `kondangan`, `bukapuasa`, `kantor`) into a buyer's film on the
  same topic without changing the types and cast — write the buyer's own.
- Claiming QA passed without opening the stills sheet and the QA images.

## Set builder — a set for every script
Every script gets its own place instead of one of the ready sets: the set builder lays out a street / alley / square /
yard / shore / room with fitting buildings, furniture and scenery in this style's own look, names the places and varies
the arrangement by `seed`; the film opens on the action. Syntax, places and limits: the project's KIT.md › "Set
builder". The ready sets
stay for scripts that truly happen there.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠