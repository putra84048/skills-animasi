# NEKAT — recurring duo + one escalating absurd challenge with a counter (toy-clay 3D)

**In this package:** the NEKAT project in `kits/nekat/project/`:
- **Director:** a `story.json` (a challenge question, 2–6 tool levels, a peak, a twist ending) becomes the film: the
  counter jumps on the punch word, each level's tool has its own choreography, the creatures backfire (multiply,
  dodge, chase, splash, stuck) and arrive (pop, burst, rain, march, climb), the crowd fills the set without passing
  through anything, an **automatic camera per shot** frames the hero, the tool and the new arrivals. With a narrator
  VO the cuts and flips follow the words (whisper.cpp); without one the captions are paced and music + SFX carry it.
- **Look:** soft matte "toy clay" 3D — chunky people with big heads and mitten hands, round toy animals by the
  hundred — in pastel Indonesian places (gang rumah, kebun + kandang, halaman sekolah), our own challenge-show
  graphics: a sticker counter with a ×N tag, a LEVEL chip with the tool's name, outlined captions with one orange
  punch word and a name chip, a PART card.
- **Series:** the duo is saved as tokoh files and each part's end state (counter, set, cast) in
  `series/<name>/state.json`; part n+1 continues from it.
- **Sound:** original synth score that escalates level by level + SFX from the plan, −14 LUFS.
- **QA gate** ([quality-gates.md](quality-gates.md) › QA gate): run by the make script — after `--preview` as a report,
  before `--final` as a stop, then a scan of the delivered file. People, tool heads, the truck / fan / chair and the
  crowd are tagged already.

Kit details, the full `story.json` format, how to add tools, animals and sets: `kits/nekat/KIT.md`.

## Identity
The trending short-form "challenge series": the SAME two characters every episode, one premise that escalates
("tiap diusir… malah nambah"), an on-screen counter and level, increasingly absurd tools, a twist or a PART
cliffhanger. Fast (a cut every ~2 s), bright, physical comedy, no lecture. 15–30 s without a voice, up to ~45 s with one.

Choose NEKAT for **a recurring character vs. a multiplying animal / a rule that gets worse every try**: "Bisa gak
Pak Darto ngusir Si Oren?", "kakek nangkep ayam tapi tiap ditangkep netes", "satpam ngusir bebek dari sekolah",
"Pak RT vs kambing", "video tantangan bersambung part 1/2/3", "makin diusir makin banyak", or any "counter + level +
part" comedy series. Prefer CERDIK when the story is a clever trick proven right (one narrator, science / history
payoff), CHARACTER FLOW for relatable everyday feelings acted by realistic characters without a challenge,
VOXELVERSE (or the MABAR look of the sister product Kreatorlab Motion Graphics) for game-world looks, STORYBOOK for children's tales.

## Workflow — zero-prompt (overrides the general guided flow for this style)
A request like **"Buatkan video NEKAT: Bisa gak Pak Darto ngusir kucing oren?"**, "video tantangan tiap diusir malah
nambah tentang …", "bikin part 2-nya" or a premise with a VO is the complete brief **and** the go-ahead for setup,
direction and the final. Do not recap or stop for approval. Ask only when truly blocked.
Talk friendly Indonesian; say once what you are doing and roughly how long it takes (≈ 15–30 min).

1. **Project.** In a NEKAT project (`kreatorlab-kit.json` says `nekat`) continue there. Otherwise
   `node SKILL_DIR/new-project.mjs --kit=nekat` in the current folder (allowed when it holds only hidden files and the
   buyer's VO / script); if it refuses, `node SKILL_DIR/new-project.mjs nekat-project --kit=nekat` and work inside
   that folder. Then `npm ci`, `npm run check-env`; on a machine's first project also `npm run smoke` and look at
   `out/kucing-oren/stills/_sheet.jpg`.
2. **Episode.** Choose the `id` once (a-z 0-9 -). `npm run library`.
   - **Premise / topic only:** write the episode with `KIT.md` › Writing an episode (title question, 3–5 levels with a
     shout + a starred punch line each, peak, twist ending) and build it straight away — no approval stop (the film is
     wordless by default: captions + music + SFX, so nothing has to be recorded first). At delivery show the lines
     and the cast card; offer a VO text for ElevenLabs v3 only if they want a narrator.
   - **Script given:** keep the buyer's lines verbatim and in order (title, then per level, peak, ending).
   - **VO given:** transcribe it with whisper.cpp, split it into the episode's lines (keep the words exactly), copy it
     to `stories/<id>/vo.mp3`. Every level needs at least one spoken line; mark on-screen-only lines `"vo": false`.
   - **Part 2+ of a series:** `"series": "<name>", "continue": true, "part": n` — the duo, set and counter carry over
     from the saved state; write only what is new.
3. **Set, cast, tools.** First `## Variasi (wajib)` below (a new series only; a part 2+ keeps its series' world). The place comes from the premise: build it (§ Set builder); a ready set (gang / kebun / sekolah) only when the episode really happens in a gang of row houses, a farm yard or a school yard. Every object the premise or script names (a
   gerobak, a stall, a scarecrow) is built in `stories/<id>/props.json` (KIT.md › Your own objects); a tool or an animal the kit lacks → Rules › The script decides. **Cast:** when the buyer described people,
   named card codes, saved tokoh or sent `tokoh-*.json`, build exactly those (see Tokoh); otherwise pick a person
   preset + an animal preset and recolour them so the duo is recognisable. Pick tools that escalate (ordinary →
   absurd), vary the backfires (at least two different ones) and end on the biggest tool.
4. **Story.** Write `stories/<id>/story.json` (KIT.md format). The counter jumps on the starred word — put it on the
   payoff word of the punch line. `node scripts/make.mjs <id> --plan` until there are **no warnings**.
5. **Stills.** `node scripts/make.mjs <id> --stills auto` → `out/<id>/stills/_sheet.jpg` (all stills from one page,
   taken just after each flip). Look at every frame: the hero and his tool clear, the arrivals visible, faces readable,
   no caption over a face (the engine moves captions off heads itself; a plan warning says when it can't), nothing
   through anything. Fix in the story (tool, backfire, arrive, line timing, set) — up to 3 rounds.
6. **Preview + QA.** `node scripts/make.mjs <id> --preview` in the **foreground** with the longest command timeout.
   Open the QA images; fix every FAIL; write verdicts for designed CHECKs (creature pop-ins / rain / bursts, puffs).
7. **Final.** `node scripts/make.mjs <id> --final` in the foreground (1080×1920 @ 60, sound at −14 LUFS) — *kualitas
   standar* by default; add `--hd` only when the buyer asks for *kualitas maksimal* (≈ 2× slower). It prints
   `PROFIL RENDER: … · perkiraan ±N menit` (and `PERKIRAAN RENDER: …` when it switches to *mode hemat* by itself on a
   lighter computer): tell the buyer in one plain sentence, e.g. "Render sekitar 3 menit."
8. **Deliver.** MP4 path, length, one line on the episode, what was limited, 3 example revisions (another tool, a
   different backfire, part 2). Show `out/<id>/tokoh.jpg` (run `--cast` if missing) with one line: the duo can be
   changed or saved for the series — "ketik *kartu tokoh* untuk lihat pilihannya". When the story has `"series"`,
   say that part 2 can continue from this episode's end.

## Tokoh — the buyer's characters (choose, change, save)
Buyers never touch code: they describe people and animals in plain words or with the codes on the **kartu tokoh**, and
you write the matching `look` fields. `npm run library` prints every code with the field it sets.
- **Kartu tokoh:** `npm run menu` → `out/_menu/kartu-tokoh-1.jpg` (people T1–T9, animals H1–H11), `-2.jpg` (hair
  R1–R6, head covers K1–K5, face F1–F6), `-3.jpg` (body B1–B5, tops A1–A4, bottoms S1–S4, colours W1–W16, skin
  KL1–KL4). Show all three when the buyer asks to see the choices ("kartu tokoh", "pilihan tokoh", "tokohnya bisa apa
  aja?") and wait for their picks. Never send them unasked in the middle of the zero-prompt flow.
- **Translate words and codes:** "T3" → `"preset": "bocil"`; "H6" → `"creature": "ayam-cokelat"`; "rambut R5 cokelat"
  → `"hair": { "style": "long", "color": "#8a5a3a" }`; "kerudung W2" → `"hat": { "kind": "kerudung", "color":
  "#e8833a" }`; "kumis, kacamata" → `"face": { "moustache": true, "glasses": true }`; "gendut" → B4 `"build": {
  "belly": 1.3 }`; "kaos W7 belang putih" → `"top": { "kind": "kaos", "color": "#3a7bd5", "color2": "#f6f3ea",
  "stripes": true }`; "sarung marun" → `"bottom": { "kind": "sarung", "color": "#a3262e" }`; "kulit KL2" → `"skin":
  "#dcaa80"`; "kucing abu polos" → `"creature": "kucing-abu", "look": { "pattern": "plain" }`. A colour not on the card
  → a flat hex close to it. An animal that is not a cat, a chicken, a duck or a goat (a dog, a cow, a mouse) → Rules ›
  The script decides (it is built as a new species; never one of the four under another animal's name). A garment the
  people rig does not have (a long dress other than daster / rok, a uniform with badges) or a body that is not a
  person (a robot): an engine limit → the nearest garment / build in the described colours, and one line to the buyer
  saying what stands in. A real person's face: never (Hard bans).
- **Check:** `node scripts/make.mjs <id> --cast` → `out/<id>/tokoh.jpg` (full body + face of each person, the animal
  sitting and resting, with names). It validates every look and names the wrong field. After a cast change show it.
- **Save for a series** (the duo recurs — offer it after the first episode): `node scripts/make.mjs <id> --save-tokoh
  darto,oren` → `tokoh/tokoh-pak-darto.json`, `tokoh/tokoh-si-oren.json` (names from `"name"`; one id with `--nama
  "…"` renames). Next films use `"cast": { "darto": { "tokoh": "pak-darto" }, "oren": { "tokoh": "si-oren" } }` —
  plus `"look"` on top for an outfit change. Tell the buyer where the files are; in another project they copy them
  into `tokoh/`. When the buyer attaches `tokoh-*.json`, copy it into `tokoh/` and use it.

## Variasi (wajib)
NEKAT is a series: the parts of ONE series look alike on purpose (same duo, set, palette, counter); variety is for a
NEW series, so the buyer's next series does not open in the same alley with the same colours.
- **Part 2+ of a series** (`"series"` + `"continue": true`): keep the series' set, duo and palette. Check and record
  with the series name — `variasi.mjs cek nekat '{"judul":"… PART 2","seri":"darto-oren"}'` answers OK by itself. Its new object (the part's
  own prop or biggest tool) still goes into `elemen` when you record it.
- **A new series (part 1):** before choosing the set, `node SKILL_DIR/scripts/variasi.mjs lihat nekat` — the last
  films, what to avoid, a fresh seed. Prefer a set built for the episode (`"set": { "layout", "around", "seed", … }`,
  § Set builder) with that fresh `seed` over the three ready sets.
- **The ledger keys in NEKAT:** `dunia` = the set (`gang` / `kebun` / `sekolah`, or built `layout/around`, e.g.
  `halaman/sawah`) · `tata` = the built `seed` + the hero's stage / perch and the creature (e.g. `seed <n>, perch peti,
  bebek`) · `waktu` = `time` (`siang` / `sore`) · `cuaca` = leave it out (no weather here; `"arrive": "rain"` is an
  arrival, not weather) · `palet` = the duo's main colours + the creature's (e.g. `kaos merah-sarung hijau, kambing
  putih`) · `kamera` = the arrivals and the ending's signature (e.g. `march+burst, damkar`).
- **Different enough (new series only):** check part 1 WITHOUT `seri` (with `seri` the check is skipped):
  `node SKILL_DIR/scripts/variasi.mjs cek nekat '{"judul":"…","dunia":"halaman/sawah","tata":"seed <that seed>, perch peti, bebek","waktu":"sore","palet":"kaos merah-sarung hijau, bebek putih","kamera":"march+burst","elemen":"orang-orangan sawah bertopi caping","seed": <the fresh seed variasi.mjs printed>}'`
  (exit 3 = change what it names).
- **One original element per new series** (`elemen`): an object built only for this premise in
  `stories/<id>/props.json` (KIT.md › Your own objects: clay `parts`, `at` from `--places` / `--library`, `stand` when
  someone stands on it) that the episode uses — a scarecrow, a gerobak, a coop; check it in `--stills auto`.
- **After delivery** (every part): `node SKILL_DIR/scripts/variasi.mjs catat nekat '<the same json + "seri":"<name>">'`
  — part 1 too, so its later parts are recognised.

## HD look
- **Default look:** a clear daylight with a real sky (`CERAH`; `"time": "sore"` = `SORE_HD`). The sky lights the
  clay, a rim light from behind separates the figures, haze gives depth and the camera drifts gently in every shot.
  The sets are richer: plaster walls with grime and a plinth line, batu-alam pillars and plinths, laid paving,
  varied genteng and thinner sagging cables. Cats gather in natural clumps and the clay skin has a soft light bleed.
- **Old look:** `"look": "toy"` in `story.json` gives the v1.12 kit exactly: flat pastel light, locked cameras, old
  textures and cables, the even crowd. Its plan matches v1.12 frame for frame.
- **Render (three profiles):** *kualitas standar* (default) draws the final at 1080×1920 (`NekatFinal`) with SMAA as
  the last pass (x264 crf 13) — on a phone it looks the same as the old HD path at a fraction of the time. *Mode hemat*
  is chosen by itself on ≤ 8 GB RAM or when the estimate passes 20 min: standar without the contact shading (GTAO);
  sky, rim, haze and grade stay. *Kualitas maksimal* only when the buyer asks: `--final --hd` draws at 1.5×
  (1620×2880, or 2880×1620 with `--wide`), downsizes with lanczos and encodes x264 slow crf 14 (about 2–4× the time).
  `--fast` = the default. `--range a-b` (seconds, with `--preview` or `--final`) renders and QA-checks only that
  stretch, for look tests and short clips. Previews and stills cost the same as before.

## Landscape 16:9 (only when asked)
Portrait 9:16 is the default: never switch on your own. When the buyer asks for landscape / 16:9 / "versi YouTube",
add `--wide` to the same commands (or `"format": "landscape"`): stills in `stills-wide/`, preview
`<id>_preview_960x540.mp4`, final `<id>_1920x1080_60fps.mp4`. The cameras refit for the wide frame, the counter and
level chip move to the top-left, the PART card is drawn a little smaller; check the wide stills like the portrait ones.

## Rules
- Per film write `stories/<id>/…` only (story.json, props.json, the VO). Never change what the director already does
  (`src/nekat/compile.ts`, `camera.ts`, `Film.tsx`, the existing choreographies in `acts.ts`), the existing cast or
  the scripts for one film.
- **The script decides, not the kit.** What the buyer's premise or script names is built. Never work around it with
  another tool, animal, set or ending, never drop a line, never swap silently, never offer a "supported" premise
  instead.
  - **A place** → the set builder (§ Set builder): a street, an alley, a square, a yard, a beach, a room, with the
    script's buildings and furniture. No "new set" is needed for it and the story is never moved to a ready set.
  - **An object** (a gerobak, a stall, a scarecrow, a cage, a trap, a rail) → `stories/<id>/props.json` (§ Your own
    objects): any still shape from clay `box` / `cyl` / `cone` / `ball` parts at an exact spot, `"stand": true` when
    the animals climb it. These objects stand still: nobody holds, swings or rides them.
  - **A tool that is not one of the 13.** What the engine does: every level plays one of the 13 choreographies with
    that tool's own prop (`--plan` stops on any other name), and `"label"` changes the chip text only.
    1. The same kind of thing (a sapu lidi → `sapu`, a selang taman → `selang`, a jala → `jaring`, a pengeras
       suara → `toa`): that choreography + `"label"` with the script's word. Only when the prop on screen really is
       that thing — never the script's tool name over a different prop.
    2. A different tool: build it in the project as a NEW tool next to the 13 (KIT.md › Adding things › A tool: a
       data entry in `tools.ts`, its own choreography function in `acts.ts › ACTS`, its prop in `kit/props.tsx`
       drawn by `ToolView` — start from the closest: a swing, a spray, a device, a held gadget), then `--plan` and
       `--stills auto`. Tell the buyer it adds time.
    3. What stays a limit even then: the hero keeps his spot (or rides the mini fire truck), his arms reach ≈ 0.4 m,
       he does not walk, chase or fight. A tool that needs that: keep the level and its lines, build the tool as a
       props.json object beside the hero (§ What the cameras see › best), play the level on the choreography of the
       same kind under its own chip name, and say in one line what stands in and why.
  - **An animal that is not a cat, a chicken, a duck or a goat.** What the engine does: the swarm is drawn from a
    species in `src/nekat/species.ts` (four today); `look` changes colours and pattern, not the body, and props.json
    cannot make a swarm. Never run the episode with one of the four under the other animal's name, and never change
    the buyer's animal to one that exists. Build it in the project as a NEW species (KIT.md › Adding things › A
    creature: two clay-blob poses — rest and sitting / standing — added to `SPECIES`, a preset in `cast.ts ›
    CREATURES`; start from the nearest body: four legs → `kambing` / `kucing`, a bird → `ayam` / `bebek`). Size,
    stacking and the crowd follow from the blobs; the counter badge is one of the four existing shapes and the voice
    is the generic one unless you add them. Check it with `--cast` and `SetLook` (frame 5: the set full of them)
    before the story, and tell the buyer in one line that the animal was modelled new. What stays a limit: one
    multiplying species per film, and the animals pop in, hop, fall, march, climb and pile — they do not fly, swim
    or run their own paths.
  - **An ending that is not one of the five** (`nap`, `adopt`, `run`, `cliffhanger`, `menyerah`): the endings are
    fixed choreographies. Keep the script's last line, pick the ending whose action is closest to what it says,
    build what it names as a props.json object, and say in one line what stands in.
- Never speed up, trim or re-voice the buyer's VO; the lines must match its words and order.
- Original only: no channel's name, mascot, characters, catchphrases, title art, intro / outro or exact jokes; no real
  people, politicians, parties, brands, logos or real plates. The kit's cast, sets, Lilita / Plus Jakarta type and
  show graphics are what you use.
- Animals are cartoon toys: no cruelty played for laughs (tools scare, sweep, spray, catch and release — nobody hurt).

## Limits of this version
- Three ready sets (gang, kebun, sekolah) plus the set builder for every other place (street, alley, square, yard,
  beach, room — § Set builder). What the builder cannot make (the inside of a vehicle, a second floor the hero stands
  on, under water): build the nearest real spot of that same place (the roadside, the yard of that house, the
  shore) and say in one line what stands in — the story is never moved to another place.
- One multiplying species per film (cats, chickens, ducks or goats, with colour variants; another animal is a new
  species: Rules › The script decides); two people on screen.
- 13 tools with fixed choreographies (another tool: Rules › The script decides); the hero stays at his spot (or
  rides the mini fire truck, fitted to any build); no walking around, no fights; the run ending is a dash past the
  camera.
- The set fills at a few hundred to ~1000 drawn creatures; bigger counters show the full set.
- Mouth flap on spoken lines, no lip-sync; captions are whole lines.
- Portrait 9:16 by default, 16:9 with `--wide`. No square or 4:5. Tested on macOS Apple Silicon.

## Quality gates
- `--plan` without warnings; `--stills auto` sheet opened and every shot checked.
- 3–5 levels, each with a visible tool, a backfire and a counter jump on the starred word; at least two different
  backfires; the biggest tool last; a peak and a twist ending; PART card on the last beat.
- No interpenetration, no pops, no flicker (counter ≤ 1 change per flip with a slide); QA gate PASS with every CHECK
  given a verdict.

## Hard bans
- Copying any existing channel's identity: name, handle, logo, characters, catchphrase, intro / outro, scripts or shot
  lists (the genre grammar is free; their characters and jokes are not).
- Real people's likeness, real politicians / parties / brands, deepfake-style footballers or celebrities.
- Copying the example stories (`kucing-oren`, `kucing-oren-2`, `ayam-kebun`, `bebek-sekolah`, `kambing-gang`, the
  `warung-udin` set and the gerobak below) into the buyer's film — also when the buyer's topic is the same as an
  example's (a man and an orange cat, chickens in a farm yard): write the buyer's own story, cast and places.
- Claiming QA passed without opening the stills sheet and the QA images.

## NEKAT — set builder (story.json `"set": { … }`)

Order of work for a built set: write story.json with `"set": { "layout", "around", "seed", "buildings", … }` →
`node scripts/make.mjs <id> --places` (hero / partner / perch + every named place, NEKAT x / z) → optional
`stories/<id>/props.json` placed with those numbers → `--plan` (no warnings) → `--stills auto` (open the sheet) →
`--preview` (QA gate) → `--final`. Renders use `KREATORLAB_CONCURRENCY` tabs (default 3; lower it on a busy machine).

### Set builder (a set made for THIS episode)
The three ready sets (`gang`, `kebun`, `sekolah`) are for episodes that really happen there. Anywhere else — a warung
on a city street, a classroom, a beach, a school square, a house yard — write the place instead of a set name, and the
builder makes it: layout, buildings, room + furniture, nature, far scenery, in NEKAT's own toy clay (pastel plaster
walls, genteng, paving, flat colours; no photo textures, no text on signs). `seed` gives every episode its own
arrangement and colours of the same outline. Same field names as the other Kreatorlab styles' set builder.
```json
"set": {
  "layout": "jalan", "around": "kota", "seed": 11,
  "buildings": [
    { "id": "warung-udin", "type": "warung", "hero": true, "accent": "#1f8a4c", "color": "#f2c76b" },
    { "id": "toko-sebelah", "type": "toko", "side": "kanan" },
    { "id": "bengkel", "type": "bengkel", "side": "kiri", "condition": "kusam" }
  ]
}
```
- **layout** — where the hero stands (always facing the cameras, the swarm's ground in front of him):
  - `jalan` — a street: in front of the `hero` building, the road (the damkar lane) and the far row of shops / houses
    in front of him (that row hides while the camera stands in it, like the ready gang's north row).
  - `gang` — a narrow alley of tight houses: in front of his house; the swarm fills the alley lengthwise.
  - `lapangan` — a square / school yard with buildings round three sides: in front of the hero building at the back
    (a flag pole by a school or office). The most open ground: the biggest swarms.
  - `halaman` — the yard of one house (fence, gate, clothesline): in front of the house.
  - `tepi-air` — a beach: the sea, the pier and the boats BEHIND him (the houses face him from behind the cameras);
    the giant of a cliffhanger rises out of the sea. `boats`: `[{ "color", "x"?, "z"? }]`.
  - `ruangan` — one room (default 11 × 9 m, 3.4 m high in NEKAT): his back to the back wall, or in front of the desks
    when furniture fills the back; tables, benches and shelves are things the animals climb. `room`: `w`, `d`, `h`,
    `wall`, `windows` (0–4), `door`, `furniture` `[{ "id"?, "kind", "n"?, "along"? }]` — `meja`, `meja-kerja`,
    `meja-makan`, `meja-sekolah` (rows, n ≤ 12), `kursi`, `lemari`, `rak`, `sofa`, `kasur`, `papan-tulis`, `tv`,
    `kulkas`, `kompor`, `tanaman`, `kipas`. Indoors nothing falls from the sky (`rain` arrivals pop in instead) and
    the cliffhanger ending does not read (a ceiling): `--plan` warns.
- **around** — `kota` (pastel city behind), `kampung`, `sawah` (rice terraces + a volcano), `hutan`, `pantai`,
  `pegunungan`, `kebun`. **ground** — `aspal`, `tanah`, `rumput`, `paving`, `pasir`, `beton`, `ubin`, `kayu`, `batu`.
- **buildings** — `id`, `type` (`rumah`, `rumah-kayu`, `ruko`, `warung`, `toko`, `kantor`, `sekolah`, `masjid`,
  `gudang`, `pos`, `bengkel`, `klinik`, `kantor-polisi`, `stasiun`), `side`, `hero`, `floors`, `color`, `accent`
  (the blank sign board / striped awning), `condition` (`baru` | `kusam`). List only what the story needs; the street
  fills itself. A `stasiun` reads as a station: a raised platform (peron) with a yellow safety line, a canopy on slim
  posts, benches against the wall, a round clock without numerals over the middle door, and — when it stands on a
  square or a yard (`lapangan`, `halaman`) — a track running along the platform; the hero then stands on the square
  just beyond the rails (track + platform + clock behind him in every shot; creatures keep off the rails; places
  `<id>-peron`, `<id>-rel`). On a street (`jalan`, `gang`) there is no room for rails: platform, canopy, benches, clock only.
- **nature** — a LIST OF KINDS, not counts: `"nature": ["pohon", "semak"]`. Kinds: `kelapa`, `pohon`, `pisang`, `semak`,
  `bambu`, `bunga` (`rumput` is accepted but draws nothing in NEKAT). The builder plants a fixed number of tries by
  layout (≈ 18 around `kota`, ≈ 55 elsewhere, ≈ 70 on `tepi-air`; × 0.7 / × 1.5 with `size` `kecil` / `besar`), each
  try picks a kind from your list at random — so repeat a kind to weight it (`["kelapa", "kelapa", "semak"]` ≈ ⅔
  palms). Plants only grow outside the open ground, the street, the water and the buildings (behind and beside the
  set), and any that land in the hero's room are removed. Leave `nature` out for the default mix of the `around`.
- **dress** — `[{ "kind", "n", "near" }]` scatters small clay pieces (n ≤ 12) 1.2–3 m round a place from `--places`
  (or anywhere on the open ground): `plastic_crate_01`, `wooden_crate_01`, `barrel_03`, `cardboard_box_01`,
  `wicker_basket_01`, `metal_jerrycan`, `plastic_monobloc_chair_01`, `wooden_stool_01`, `potted_plant_02`,
  `planter_box_01`, `wooden_bucket_01`, `bananas` (an unknown kind draws a wooden crate). For a piece at an exact
  spot use props.json instead. **size** (`kecil` | `sedang` | `besar`).
- **The swarm** — the open ground in front of the hero (street, alley, square, beach, floor) fills first, nearest the
  action, then the low things (fences, crates, desks, benches, the corridor of a school), then the roofs that face the
  cameras (tile, zinc and flat roofs), then even piles. The hero's stage, the partner, the perch and the damkar lane
  are kept clear; trees, poles or dressing standing there are left out. A built set holds about as many as a ready
  one (a street or a square ≈ 1000 cats, a room ≈ 250–450).
- **Spots** — the hero, the partner (left of him) and the perch (a crate pair / hay bale / bench / wooden chest next
  to him, where the named animal sits in the opening) are placed for you. `node scripts/make.mjs <id> --places` prints
  them and every named place of the layout with NEKAT x / z — use those for `props.json` `"at"`.
- **What the cameras see** — the hero always stands facing +z and EVERY shot is taken from the +z side: hook and
  levels from about 45° toward −x to 55° toward +x of straight-on, 6–34° above him, 1.6–8 m away; the peak is a close-up of his
  face; the wide / crane views come from 5–11 m in front, 5–10 m up. So the film shows his FRONT, the facade of the
  hero building BEHIND him, and the ground beside and in front of him. Where props show (H = hero x / z from `--places`):
  - **best**: z between H − 3 and H + 3, x within H ± 6 — beside him and just behind him (the backdrop over his
    shoulders). Something by the hero building's facade shows in nearly every shot.
  - **less**: z H + 3 … H + 7 — in the wide / level views, but the close cameras stand there (a tall piece there
    blocks them; the solver steps round it, often to a worse angle). Keep tall props out of x H − 2 … H + 3, z H + 2 … H + 7.
  - **never**: z > H + 8 (behind the cameras), behind the hero building, and the far row across the street (hidden
    while the camera stands in it).
  - low props on the open ground get covered by the swarm from ~100 creatures on; make a prop tall or `"stand": true`
    (creatures sit ON it) if it must read at the peak.
- **The partner** — stands ~3.5 m left of the hero (`(partner)` in `--places`) and is framed with him in the hook;
  a long hook gets a second, hero-only shot that frames both if the partner would be half in the picture.
  `--plan` warns `<partner> is cut by the frame edge` when no camera shows the partner whole — another seed /
  layout, or tell the story without a partner.
- **Checks** — `--plan` warns when the damkar has no lane in this layout (rooms), when a cliffhanger is set indoors,
  or when a set has little open ground. Then `--stills auto` as always.
- Stories without an object `"set"` render exactly as before.

### Your own objects (stories/<id>/props.json — no engine edits)
Dress a set for one story (a gerobak bakso, a scarecrow, a stall, a stack of crates) with simple clay parts:
```json
{ "gerobak": { "about": "gerobak bakso", "at": [4.1, 2.75], "yaw": -8, "footprint": [1.5, 0.85], "height": 1.6, "stand": true,
               "parts": [ { "shape": "box", "size": [1.2, 0.55, 0.62], "pos": [0, 0.68, 0], "color": "#3f86c9" },
                          { "shape": "cyl", "r": 0.22, "h": 0.06, "pos": [-0.35, 0.22, 0.33], "rot": [90, 0, 0], "color": "#2d2a2a" },
                          { "shape": "box", "size": [1.4, 0.05, 0.8], "pos": [0, 1.6, 0], "color": "#e2574c" } ] } }
```
`at` = [x, z] in the set (metres; see the set's hero spot in `--library` / SetLook, `--places` for a built set), `yaw`
degrees, `footprint` [w, d] (w along x, d along z BEFORE the yaw turn; up to 40 m, so one long rail or platform edge is
one piece: `"footprint": [30, 1.6]`) and `height` = the solid box the crowd keeps out of and the camera sees past; `"stand": true` lets creatures climb onto
its top (the crowd uses it at higher counts). Shapes: `box` {size}, `cyl` {r, h}, `cone` {r, h}, `ball` {r}; `pos` =
the part's centre above the object's ground point, `rot` degrees, flat `color`. `--plan` refuses an object on the
hero's spot / stage, in the vehicle lane or outside the set, and names it. Check it with `--stills auto`.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠