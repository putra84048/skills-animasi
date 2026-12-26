# CHARACTER FLOW — Expressive 3D character stories directed from a voice-over, style 10

**In this package:** the complete character engine in `kits/characterflow/` (procedural rig with leg/arm IK, 10 looks + outfit options incl. hijab, 26 expressions, 38 actions, walking with planted feet, sitting, lying in bed, phone and sling-bag props, a set builder that makes the place the VO names (rooms, streets, alleys, squares, yards, shores) plus six ready places — campus, bedroom, classroom, office, café, living room — and several places per video, 18 automatic camera shots, thought bubbles, comedy props, word captions, synthesized sound, automated QA + visual review gate) and an **automatic director**: per video only one `stories/<id>/story.json` is written; see `kits/characterflow/KIT.md`. Detailed references: [characterflow/](characterflow/).

## Identity

Relatable, bright, stylized 3D "soft plastic" characters act out what the narrator says — everyday life, psychology, school/campus, work, friendship, family, habits, night thoughts, "what if" situations — with readable faces, clear gestures, thought bubbles and comedy beats, in one place or moving between several (home, school, office, café, campus). The camera is a patient storyteller (establish, medium, close-up, over-the-shoulder, two-shot), never a showreel. The voice-over drives everything: actions land on the spoken words.

Choose CHARACTER FLOW when the VO is about **people and situations** ("kamu pernah…", "kenapa kita…", "bayangin kalau…", a friend, a habit, a feeling, family, work) and 1–2 characters per place can tell it where the VO happens: a place built for the story (a room, a street, an alley, a square, a yard, a shore) or, when the VO really is there, a ready campus walkway, bedroom, classroom, office, café or living room. Prefer PIXELSTORY for pixel-art worlds and PAPERWORLD for paper dioramas; CHARACTER FLOW is the 3D character-acting style.

## Workflow — zero-prompt (overrides the general guided flow for this style)

A request like **"Buatkan video CHARACTER FLOW dari VO ini: <file>"** is the complete brief **and** the go-ahead for project setup, look development and the final. Do not recap, ask for confirmation, or stop for preview approval; set up, direct, check, render and deliver, then offer revisions. Ask only when truly blocked (no VO, or no whisper.cpp and no script text). Talk friendly Indonesian; say once what you are doing and roughly how long it takes.

1. **Project.** In a CHARACTER FLOW project (`src/kits/characterflow/director/compile.ts` exists) continue there. Otherwise `node SKILL_DIR/new-project.mjs --kit=characterflow` sets one up in the current folder (allowed when it holds only hidden files and the buyer's VO/script); if it refuses, `node SKILL_DIR/new-project.mjs characterflow-project --kit=characterflow` and work inside that folder. Then `npm ci`, `npm run check-env`; on a machine's first project also `node scripts/stills.mjs out/look 0,12 CharacterFlowLook` and look at the sheet.
2. **VO → words.** Choose the `id` once, before transcribing (from the topic if you know it, else from the VO file name, e.g. `video-1`) and keep it — it names the story folder, audio and output. `node scripts/transcribe.mjs <buyer's VO path> --id=<id> [--script=<text file>] [--lang=id]` copies the VO to `public/audio/<id>.*` and writes `stories/<id>/words.json` (whisper.cpp = exact; without it the VO text is needed, ≈0.3 s less precise). **No VO:** offer (a) the buyer sends one or (b) you write a short narration and make an offline macOS TTS voice (`scripts/tts.mjs`) — only after the buyer approves text and voice. Never add a narrator silently. Read the whole words.json.
3. **Direct.** First `## Variasi (wajib)` below (the ledger + a fresh seed). Read [characterflow/directing.md › Directing](characterflow/directing.md), [characterflow/directing.md › story.json](characterflow/directing.md), [characterflow/directing.md › Environments](characterflow/directing.md), the set builder section below and [characterflow/directing.md › Action library](characterflow/directing.md); write `stories/<id>/story.json` (environment + time — or `scenes` when the VO moves between situations —, cast with looks / outfits, where each person starts (seat or mark), a beat every 2–4 s cued on spoken words, thoughts, highlights, optional card/comedy). Camera, sound, captions and timing are automatic ([characterflow/directing.md › Camera shot library](characterflow/directing.md)). Never copy an example story's beats, cast or place — also when the buyer's VO has the same topic as an example.
4. **Stills.** `node scripts/make.mjs stories/<id>/story.json --stills=<6–10 seconds at key beats>` — it validates the story (plain-language errors → fix and rerun), registers the films in `src/Root.tsx` once, builds the sound and renders stills. Review `out/<id>/stills/_sheet.jpg` with [characterflow/qa.md › QA](characterflow/qa.md); fix by editing the story. Up to 2 rounds.
5. **Final.** `node scripts/make.mjs stories/<id>/story.json --final` in the **foreground** with the longest command timeout (a session that ends kills a background render); interrupted → run it again, finished segments are reused. *Kualitas standar* by default; add `--hd` only when the buyer asks for *kualitas maksimal* (≈ 2× slower). It prints `PROFIL RENDER: … · perkiraan ±N menit` (and `PERKIRAAN RENDER: …` when it switches to *mode hemat* by itself on a lighter computer): tell the buyer in one plain sentence, e.g. "Render sekitar 6 menit." Output `out/<id>/<id>_1080x1920_60fps.mp4` (H.264 + AAC, −14 LUFS) + 13 automated checks + `out/<id>/qa/*.jpg`. Then gate 3: open `out/<id>/qa/REVIEW.md`, look at `shots_start_mid_end.jpg` and **every page** of the 1-fps contact sheet as a viewer would, tick each page, fill every row, set STATUS; fix what you see (edit story.json, `--final` again). Never call it PASS while a visual problem is unfixed.
   **Landscape (only when the buyer asks; portrait stays the default):** the same story.json with `--wide` on every command — `--wide --stills=…` → `out/<id>/stills-wide/_sheet.jpg`, `--wide --preview` → `<id>_preview_960x540.mp4`, `--wide --final` → `out/<id>/<id>_1920x1080_60fps.mp4` + `out/<id>/qa-wide/` (its own REVIEW.md). Review the wide stills with item 9 of [characterflow/qa.md › QA](characterflow/qa.md). Both formats: finish portrait first.
6. **Deliver.** MP4 path, length, one line on the story, 3 example revisions. Revisions = edit story.json → `--final` again.

## Variasi (wajib)
So the buyer's films do not all look alike, every new CHARACTER FLOW film gets its own place, light, colours and one
original set piece.
- **Before choosing the place:** `node SKILL_DIR/scripts/variasi.mjs lihat characterflow` — the last films, what to
  avoid, and a fresh seed.
- **Prefer the set builder** (`"env": "set"` + `"set": { … }`, KIT.md › Set builder) with that fresh `seed` and a
  `layout` / `around` / `ground` / room the last films did not use; one of the six ready places (`campus`, `bedroom`,
  `classroom`, `office`, `cafe`, `livingroom`) only when the VO truly happens there.
- **The ledger keys in CHARACTER FLOW:** `dunia` = the (first) place: a ready `env`, or `set.layout` + `set.around`
  (e.g. `jalan/kampung`, `ruangan/kos`) · `tata` = `set.seed` + the main pieces (room `furniture` / the hero
  building `type`; a ready place: the seats / marks used, e.g. `seed <n>, sofa+meja-makan`) · `waktu` = `time` (rooms
  `day` `sunset` `night`; outdoor sets `day` `sunset`) · `cuaca` = leave it out (this style has no weather; the other
  five keys carry the difference) · `palet` = the cast's `outfit` colours + the room `wall` / building `color` (e.g.
  `hoodie kuning, dinding sage`) · `kamera` = the main shot kinds of the `--plan` shot list (e.g. `track+twoShot` on a
  walk, `ots+closeUp` at a table, `bedWide+bedThink` in bed).
- **Different enough:** the new film differs from each of the last 3 in ≥ 3 keys — check before writing the beats:
  `node SKILL_DIR/scripts/variasi.mjs cek characterflow '{"judul":"…","dunia":"ruangan/kos","tata":"seed <that seed>, kasur+meja","waktu":"night","palet":"hoodie kuning, dinding sage","kamera":"bedWide+closeUp","elemen":"kamar kos sempit berjendela dua, dinding sage","seed": <the fresh seed variasi.mjs printed>}'`
  (exit 3 = change what it names). With `scenes`, write the first place and add the others in `tata`.
- **One original element per film** (`elemen`): the place built only for this story — a `set` with a `hero`
  building in its own `type` / `color` / `accent` / `floors` / `condition` (e.g. a cracked two-floor blue warung), or
  a room furnished for this story (its own `w` × `d`, `wall`, `windows` and `furniture` list with the `id`s the beats
  use); on the campus or an outdoor set the pop-up `board` with the story's own words can be it. Never edit
  `src/kits/characterflow/` for one film (Rules). Check it in the `--stills` sheet.
- **After delivery:** `node SKILL_DIR/scripts/variasi.mjs catat characterflow '<the same json>'`.

## HD look

- **Default look = HD.** Light from a stand-in of each place (campus sky / room walls, windows, lamps) instead of a generic studio light, a shadowless rim behind the subject, sun patches through windows by day, warmer lamps at night, split-tone grade, and a slow seeded camera drift (captions and bubbles follow it). Campus: deep sky with flat clouds, hazy far ridges, leaf-sprig trees, grass tufts, lawn patches, glossy facade glass. Rooms: wood grain, woven sofa fabric, plaster, patterned rugs, curtains beside every window, leafy pot plants.
- **Render (three profiles):** *kualitas standar* (default) draws the final at 1080×1920 (`<id>-final`) with SMAA after the tone mapping, before the grain of the grade (x264 crf 14, AAC 320k) — on a phone it looks the same as the old HD path at under half the time. *Mode hemat* is chosen by itself on ≤ 8 GB RAM or when the estimate passes 20 min: standar without the ambient occlusion (GTAO) and the bokeh depth of field; bloom, grade and the place light stay. *Kualitas maksimal* only when the buyer asks: `--final --hd` draws at 1.5× (`<id>-finalHD`, 1620×2880; `--wide` 2880×1620), lanczos down to 1080×1920, x264 slow crf 14, AAC 256k (≈ 2× slower). `--fast` = the default. `--stills=… --hdstills` renders the stills at 1080×1920.
- **Old look:** `"look": "klasik"` in story.json = the v1.12 light, grade, materials and locked cameras. Use it only when the buyer asks for the earlier look.
- Taking the phone out / putting it away is now a smooth hand move (≈ 0.4 s into the pocket, ≈ 0.55 s up to the eyes) in both looks; the phone shows from the moment the hand is in the pocket.
- No snaps inside a shot (both looks, both formats): a camera that has to slide past a tree / lamp / keep-out zone eases there over ≈ 0.6 s instead of jumping; a two-shot (pass, meet, talk) keeps one direction across the pair's line for the whole shot; a look back swings the head round the shoulder it turns to; hands come down from a gesture eased over 0.7 s and rise into a wave over 0.5 s; a walking foot leaves the ground without a knee pop (soft leg reach near a straight leg); a hand that blends into or out of a held orientation (phone back into the pocket) turns gradually instead of flipping halfway; the pop-up board turns over smoothly (two faces), sinks back eased over 0.7 s, is part of the scene from the start, and its lettering glows a little less (it shimmered through the bloom).

## Rules

- Per video write only `stories/<id>/…` and the VO copy. **A place the VO names is built per video in story.json** with the set builder (`"env": "set"`, section below): it is not a development task and is never swapped for a ready place. Never edit `src/kits/characterflow/` for one video; a new character look or a new action is a development task the buyer must ask for.
- Use only the actions, looks, hand props, shots, icons and vignettes in the references, and as the place one of the six ready ones or a built `set` — the validator rejects anything else.
- Never speed up, trim or re-voice the VO; never add dialogue or new voices.
- **The script decides, not the kit.** What the VO names is built with what this style has; the story is never moved to a ready place, no sentence is dropped, nothing is replaced silently, and no "supported" topic is proposed instead.
  - **A place** → the set builder (section below). A hospital ward = a `ruangan` with a `kasur`, `kursi` and a `lemari`; a market = a `jalan` or `lapangan` with `warung` + `toko` and `dress` crates; a beach = `tepi-air` with `"around": "pantai"`, `"ground": "pasir"`.
  - **A still object** → in a room: one of the 15 `furniture` kinds (a desk brings a laptop / books / a mug / a monitor, a dining table plates and mugs — the seed picks which; rooms take no `dress`). Outdoors: `"dress": [{ "kind": "<name>", "n": 1, "near": "<place>" }]` puts it 1.2–3 m from that place as a soft-plastic stand-in — a pot plant (`pot`, `tanaman`), a barrel / bucket (`ember`, `barrel`), anything else a crate (`kardus` = a cardboard box). An outdoor object that must read as itself: add one branch for its `kind` to the `dress` part of `Item` in the project's `src/setb/SetScene.tsx` (the theme's paint, wrapped in `<Solid>`), place it with `dress` — with its height when it is taller than ~1 m, `{ "kind": "gerobak", "n": 1, "near": "pinggir-kanan", "h": 2.2 }`, so the cameras keep out of it and, on a street / square / yard, it stands on the far side of the walk line instead of in front of the lens — and check it in the `--stills` sheet: it lands 1.2–3 m round `near`, so to have it in the picture start the person at that same spot (e.g. `pinggir-kiri/kanan`, `<building>-samping`) with `"shot": "wide"` on the beat that names it.
  - **Engine limits** (the rig and the director, not the library): the hand holds only `phone` and `bag`; no eating, drinking, writing, running, jumping, hugging, fighting or lip-sync; no vehicles, animals or crowds; at most 2 people in one place; no real people. Keep the sentence and show it the closest honest way ([characterflow/directing.md › Not in this version](characterflow/directing.md) lists the staging for each), tell the buyer in one line what stands in and why, and when another style would do it properly, offer that style.

## Quality gates

- **QA gate** ([quality-gates.md](quality-gates.md) › QA gate): the make script runs it — after `--preview` as a report (fix every FAIL before the preview is shown), before `--final` as a stop (`--force-qa` only when the user explicitly accepts a known issue), then a hard scan of the delivered file. CHECK strips need an `ok: <why>` verdict in `out/<id>/qa-gate/qa-video.review.json` after you looked at them. People, props and furniture of the kit are tagged with `<Solid>` already; tag anything you add (a new prop, a new set piece).
- Every shot shows the acting person's face (a bowed head over a phone is fine); the action reads (arm visible for point/wave/explain, body for sit/stand).
- No camera inside or against trees, furniture or bedding; nobody blocks the lens; no limbs at odd angles; no cut bubble or caption.
- Captions never cover a face; thought bubbles fully in frame; the story reads with the sound off.
- 13/13 automated QA checks (streams, duration, A/V length, no white / black / frozen / burnt frames, loudness, VO sync ±30 ms, VO not cut, contact sheet covers the video, readable on a phone) and REVIEW.md filled honestly.

## Hard bans

- Rebuilding the engine or writing a scene by hand for a single video.
- Copying the example stories (teman-lama, menunda, the `tunda-kantor` story below) — their beats, cast or place — into the buyer's film, also when the buyer's topic is the same as an example's: write the buyer's own story, cast and places.
- Claiming QA passed without running it and looking at the sheets, or calling a frame fine because it is "a brief transition".

## CHARACTER FLOW — commands that exist
`make.mjs stories/<id>/story.json` with `--places` (seats + marks of every place, then stop), `--plan` (validate +
direct: places, shot list, problems — no sound, no render), `--stills=2,8,14`, `--preview`, `--final`, `--wide`.
There is no `plan` sub-command and no `--silent`; every run prints the plan before rendering. Render tabs:
`KREATORLAB_CONCURRENCY` (default 6 preview; the final uses the render profile's: 3 on a big Mac, 2 on 16 GB or a
MacBook Air, 1 on 8 GB). `--final --hd` = *kualitas maksimal* (only on request).

## Order of work (the VO comes first — beats are tied to spoken words)
1. `stories/<id>/script.txt` — the narration.
2. The voice: the buyer's `vo.mp3`, or `tts.mjs` (only with approval) → `public/audio/<id>.mp3`.
3. `transcribe.mjs <vo.mp3> --id=<id> --script=stories/<id>/script.txt` → `stories/<id>/words.json` (word times).
4. `story.json` — `vo.file`, `"words": "words.json"`, places, cast, beats. Every `at` is a word as it appears in
   words.json (lower case, punctuation and hyphens dropped: "beres-beres" → `"beresberes"`), `"word#n"` for its n-th
   occurrence (0-based), or seconds. A scene cuts just BEFORE its `at` word; beats belong to the scene they fall in.
5. `--places` (seat / mark names) → `--plan` → `--stills` → `--preview` → `--final`.
`make.mjs` stops with "story.words is missing" without words.json and "VO not found" without the audio file.

## CHARACTER FLOW — set builder (a place built for THIS story)

The six ready places (`campus`, `bedroom`, `classroom`, `office`, `cafe`, `livingroom`) are for stories that really
happen there. Anywhere else — a kos room, a kitchen, a bigger office, a warung on a village street, an alley, a school
square, a grandmother's yard, a fishing shore — write `"env": "set"` and describe the place in `"set"`; the builder makes
it in CHARACTER FLOW's own look (soft plastic: bright clean colours, rounded parts, a light clearcoat, the kit's sky,
leaf-card trees and grass tufts in HD, sun patches through the windows, no photo props, no text on signs). `seed` gives
every film its own arrangement, palette and dressing of the same outline. The field names are the same as every other
Kreatorlab style's set builder (`layout`, `around`, `ground`, `buildings`, `room`, `nature`, `dress`, `boats`, `seed`, `size`).

```json
"env": "set", "time": "night",
"set": { "layout": "ruangan", "seed": 3, "ground": "kayu",
  "room": { "w": 5.8, "d": 5.6, "windows": 1, "furniture": [
    { "kind": "kasur" }, { "id": "meja-belajar", "kind": "meja" }, { "kind": "rak" }, { "kind": "lemari" }, { "kind": "kipas" } ] } },
"start": { "raka": "lie" }
```
A place in `scenes` can be built too: `{ "at": "kelas", "env": "set", "set": { … }, "start": { … } }` (see
the example in this section: a built school square, then a built classroom).

**Named sets — define a place once, use it in many scenes.** Put the set under a name in `"sets"` at the top and write
`"set": "<name>"` in the story and in any scene (a scene with `"set"` needs no `"env": "set"`). The same set + seed is
the same room; only `time` / `cast` / `start` change. Writing the whole `set` object in each scene still works.
A complete story (one office, five scenes, two people talking across a desk) — a format example only, never the buyer's film:
```json
{
  "id": "tunda-kantor", "title": "Kenapa kita menunda", "vo": { "file": "audio/tunda-kantor.mp3" }, "words": "words.json",
  "sets": {
    "kantor": { "layout": "ruangan", "seed": 11, "ground": "ubin",
      "room": { "w": 6.4, "d": 5.8, "wall": "#e9e4d6", "windows": 2, "furniture": [
        { "id": "meja-sari", "kind": "meja-kerja" }, { "id": "meja-rekan", "kind": "meja-kerja" },
        { "kind": "rak" }, { "kind": "kulkas" }, { "kind": "tanaman" } ] } }
  },
  "set": "kantor", "time": "day",
  "cast": [ { "id": "sari", "look": "sari", "prop": "phone" }, { "id": "bos", "look": "boss" } ],
  "inScene": ["sari", "bos"],
  "start": { "sari": "meja-sari", "bos": "meja-sari-seberang" },
  "scenes": [
    { "at": "selasa", "set": "kantor", "cast": ["sari"], "start": { "sari": "meja-sari" } },
    { "at": "kamis", "set": "kantor", "time": "sunset", "cast": ["sari"], "start": { "sari": "meja-sari" } },
    { "at": "jumat#1", "set": "kantor", "time": "night", "cast": ["sari"], "start": { "sari": "meja-sari" } }
  ],
  "beats": [
    { "at": "kasih", "do": "explain", "who": "bos" },
    { "at": "deadlinenya", "do": "point", "who": "bos" },
    { "at": "masih", "do": "think", "who": "sari", "thought": { "text": "Masih lama kok…" } },
    { "at": "sibuk", "do": "phone", "who": "sari" }
  ],
  "highlights": ["Jumat", "lima menit"], "mood": "playful"
}
```
`"env"` is `"set"` (or one of the six ready places); with a named or inline `set` it may be left out. A name that is
not in `"sets"` stops `make.mjs` with the list of names.

**Layouts.** `ruangan` (one room — the strength of this style), `jalan` (a street with two rows of buildings),
`gang` (a narrow alley), `lapangan` (a square / school yard with buildings round it), `halaman` (the yard of one
house, fence + clothesline), `tepi-air` (a shore: water on one side, a pier, boats, houses facing the water).
`around`: `kota` `kampung` `sawah` `hutan` `pantai` `pegunungan` `kebun`. `ground`: `aspal` `tanah` `rumput` `paving`
`pasir` `beton` `ubin` `kayu` `batu`. Building `type`s: `rumah` `rumah-kayu` `ruko` `warung` `toko` `kantor` `sekolah`
`masjid` `gudang` `pos` `bengkel` `klinik` `kantor-polisi` `stasiun` (+ `id`, `side`, `hero`, `floors`, `color`,
`accent`, `condition`). List only the buildings the story needs; the street is filled with background ones.

**Rooms (`ruangan`).** `room`: `w` × `d` × `h` metres (default 6.8 × 6.4 × 2.9), `wall` colour, `windows` 0–4 (back
wall where nothing tall stands, else the right wall — the sun comes in through them by day), `door` (left wall, front),
`furniture`: `[{ "id"?, "kind", "n"? }]`. Every piece is built for the rig — real seats at its heights, a real bed:

| kind | what it gives |
|---|---|
| `kasur` | the bedroom's bed (head on the back wall, left; nightstand + touch lamp + clock): `start` `lie` / `sitBed`, `lieDown` `sitUp` `lampOff` `lampOn`, the bed shots and the live blanket; seat `kasur` = its edge |
| `meja`, `meja-kerja` (n ≤ 4) | desk (+ laptop / books / mug / monitor) with its chair: seat `<id>` (behind it, facing the cameras), mark `<id>-seberang` (a visitor standing at the desk's end, turned 3/4 to the seated person: both faces to the cameras — use THIS to talk across the desk), mark `<id>-depan` (in front of the desk facing it: back to the cameras, 1–2 beats, e.g. handing something over) |
| `meja-makan` (n ≤ 2) | dining table, two chairs at the ends (the pair in profile): seats `<id>-kiri`, `<id>-kanan` |
| `meja-sekolah` (n ≤ 12) | rows of school desks facing the board: seats `meja-sekolah-1` … |
| `sofa` | sofa + coffee table + rug: seats `<id>-kiri`, `<id>-kanan`, mark `<id>-depan` |
| `kursi` (n ≤ 6) | loose chairs facing the cameras: seats `kursi-1` … (one row, but a desk can stand in it: two people side by side → check in the stills which numbers are neighbours, usually the higher ones) |
| `papan-tulis` | board on the back wall: mark `papan-tulis` (a presenter, facing the room) |
| `tv` | TV on a low cabinet (facing the sofa when there is one) |
| `lemari` `rak` `kulkas` `kompor` | wardrobe, bookshelf, fridge, kitchen counter with a hob: mark `<id>` (facing it — back to the cameras, 1–2 beats) |
| `tanaman` `kipas` | pot plant / standing fan in a free corner: mark `<id>` |

Room marks: `tengah` (= `center`), `talkL` + `talkR` (two people standing face to face in the open floor — they turn
to each other, in profile to the cameras; with one person seated at a desk, `talkR` leaves the visitor away from the
desk: prefer `<desk>-seberang`), `pintu` (= `door`), `jendela` (= `window`). A room without a free spot beside a desk
end has no `-seberang` mark (`--places` shows which exist). The seed dresses the
rest: palette (wall, two-tone dado, floor, curtains, sofa, duvet), ceiling lamps, frames, a clock, a plant, a rug.

**Outdoors.** Marks: every place of the layout (`<building>` at its door facing out, `<building>-depan`,
`<building>-samping`; `tengah-jalan`, `pinggir-kiri/kanan`, `ujung`; `tengah`, `tiang-bendera`; `halaman`, `pagar`,
`jemuran`; `tepi`, `tepi-darat`, boat ids), plus `center` (the main place: the hero building's door on a street, the
middle of a square / yard, down the alley in a `gang`, the shore with the water behind on `tepi-air`), `talkL` + `talkR`
there, and a bench beside it with seats `bangkuL` / `bangkuR` when there is room. `walk` works on every outdoor set:
the walk line runs past the main place (along the street / alley / shore, across the square / yard), so `walk`,
`pass`, `meet`, the pop-up `board` and the `tumbleweed` work as on the campus. Times: rooms `day` `sunset` `night`;
outdoor sets `day` `sunset`.

`node scripts/make.mjs stories/<id>/story.json --places` lists every seat and mark of every place, in plain words.

**Directing.** A built place opens on the action (a wide on whoever acts first — never a crane over the scenery);
use `"shot": "establish"` later for a time jump. One set per place; give each film its own `seed`.

**Limits.** One room per `ruangan` place, one bed per room; the pier deck is not a standing place (people stand on the
shore); no vehicles, no traffic, no crowds (the kit's limits stay); a yard / square is short for a long walk (keep
walks there under ~10 s); in a `gang` the high `establish` crane hits the eaves — leave it to the automatic shots.
Code: `src/setb/` (layout `build.ts` shared with every style, room planner `room.ts`, theme `theme.ts` = `CF_THEME`,
`Building.tsx`, `SetScene.tsx`), adapter `src/kits/characterflow/env/built.ts`, bed piece `env/BedSet.tsx`.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠