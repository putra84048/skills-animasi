# STORYBOOK — a picture-book script told as a real paper storybook

**In this package:** the STORYBOOK project in `kits/storybook/project/`:
- **Director:** a picture-book script (`naskah.txt`) in a simple tagged format becomes a book automatically: cover with
  the title, the opening, a title page (title, author, dedication), one page turn per page, the page text printed under
  each picture, a closing word ("Tamat") on the last page and the reading lamp dimming.
- **Book:** a hardcover on a wooden table under a warm reading lamp; pages curl when they turn (true bend, soft
  shadows); every picture is painted cut paper (watercolour wash, crayon, gouache) lifted in layers.
- **Cast:** paper puppets on brass split pins — children, adults and elders (8 hair styles incl. hijab and peci,
  5 outfits, any colours, dots / stripes, glasses, beard) — and paper animals: eight ready ones (cat, rabbit, dog,
  bird, duck, fish, butterfly, a living star) and **any other animal built for the book** from its name or a short
  description of its shape (kancil, gajah, kura-kura, ayam jago, naga, lebah … — § Any animal, any prop). 20 actions: walk, run, jump, wave, point, look up, happy, sad, cry, surprised, sit,
  sleep (in bed or on the grass), hug, peek from a window, fall from the sky, fly, swim, fly a kite, hold a balloon /
  lantern / umbrella.
- **Places:** garden with a house, park, village, forest, beach, sea, mountains, rice fields, river, bedroom, school,
  town, open sky — or a place built for this book with the set builder; morning, day, dusk, night, rain; props from a
  library of ~40 painted pieces plus the book's own (`BENDA:`).
- **Sound:** the narration (whole lines, moved apart so every page turn falls into a pause), an original music-box
  lullaby ducked under the voice, cover, page turns, footsteps, sparkles, wind, rain, the lamp click; −14 LUFS.
- **Checks:** plan warnings, stills review, automated QA and a visual review gate.

Kit details: `kits/storybook/KIT.md`; references in [storybook/](storybook/): [directing.md › STORYBOOK script format](storybook/directing.md),
[directing.md › Directing](storybook/directing.md); limits and the stills review are the last two sections of this file (§ Limits, § Checking a STORYBOOK film).

## Identity
A bedtime picture book, read aloud: warm, gentle, handmade. The viewer sees a real book — the paper, the printed words,
the turn of every page — and in each picture small paper people and animals move on their pins. One page = one moment
of the story; the words under the picture are exactly what the narrator reads. Soft colours, no glow, no UI, no
captions on the video (the text is printed on the paper).

Choose STORYBOOK when the script is **a children's story, a fable, a bedtime story, a moral tale or a gentle family
story** — "dongeng", "cerita anak", "buku cerita", "sebelum tidur", animals that talk, a lesson about sharing / honesty /
courage — or when the buyer asks for a storybook / paper / picture-book look. Prefer PAPERWORLD for a standing pop-up
diorama world, CHARACTER FLOW for realistic everyday acting, PANELVERSE for jokes and twists.

## Workflow — zero-prompt (overrides the general guided flow for this style)
A request like **"Buatkan video STORYBOOK dari naskah / VO ini: …"**, "jadikan buku cerita anak", "dongeng bergambar
tentang …" is the complete brief **and** the go-ahead for setup, direction and the final. Do not recap or stop for
approval — except where step 2 says to (text and voice of a narration you write). Ask only when truly blocked. Talk
friendly Indonesian; say once what you are doing and roughly how long it takes (≈ 15–30 min for a 30–70 s book).

1. **Project.** In a STORYBOOK project (`kreatorlab-kit.json` says `storybook`) continue there. Otherwise
   `node SKILL_DIR/new-project.mjs --kit=storybook` sets one up in the current folder (allowed when it holds only hidden
   files and the buyer's VO / script); if it refuses, `node SKILL_DIR/new-project.mjs storybook-project --kit=storybook`
   and work inside that folder. Then `npm ci`, `npm run check-env`; on a machine's first project also `npm run smoke`
   and look at `out/smoke/_sheet.jpg`.
2. **Story.** Choose the `id` once (a-z 0-9 -) and write `stories/<id>/naskah.txt` (places, times, colours and the
   original element per § Variasi: `variasi.mjs lihat storybook`, then `cek`)
   ([storybook/directing.md › STORYBOOK script format](storybook/directing.md), [storybook/directing.md › Directing](storybook/directing.md)).
   - **Script (+ VO):** keep the buyer's sentences verbatim and in order; split them into pages (1–3 sentences each),
     declare every character once with `TOKOH:`, write each `[HALAMAN]` line from what the sentences show. Copy the VO
     to `stories/<id>/vo.mp3` (or .wav / .m4a). Lines read over the closed cover go under `[SAMPUL]`.
   - **VO only:** with whisper.cpp transcribe it once to read the words; without whisper ask for the text.
   - **Idea only:** write an original 4–8 page story for the age the buyer names (default 4–8 years): short sentences,
     one clear moment per page, a gentle ending. Show the naskah first. Then offer: (a) the buyer records or generates
     the narration — give them `VO-elevenlabs.txt` (all lines in order, numbers as words; for ElevenLabs v3 an expressive
     version with tags like `[softly]`, `[warmly]`, `[curious]`, `[whispers]`, `[pause]`), or (b) a temporary offline
     macOS voice (`--tts`) **only after the buyer approves the text and the voice**. Never add a narrator silently.
3. **Plan.** `node scripts/book-make.mjs <id> --plan` prints every page (place / time, props, who does what), what
   each animal was built as (`Kancil [kancil, berkaki empat]`) and warnings. A warning that says something was **not
   drawn** or was **drawn as something else** (a character that became a child puppet, a tag word that is no place or
   prop, a verb that became standing) is the kit saying it could not make what the script names: fix it in the naskah
   (describe the animal's shape, add a `BENDA:`, build the place with `[SET]`) — and when it truly cannot be made,
   tell the buyer in one line what was drawn instead. Edit the naskah until there are no warnings and every page
   shows what its text says.
4. **Stills.** `node scripts/book-make.mjs <id> --stills <the cover + one moment per page>` → `out/<id>/stills/_sheet.jpg`;
   review with § Checking a STORYBOOK film below. Fix by editing the naskah. Up to 3 rounds.
5. **Final.** `node scripts/book-make.mjs <id> --final` in the **foreground** with the longest command timeout (relay
   the `PROFIL RENDER` line as one plain sentence; `--hd` only for "kualitas maksimal", § HD look) →
   `out/<id>/<id>_1080x1920_60fps.mp4` (−14 LUFS) + automated checks → `out/<id>/qa/report.json`, `sheet_*.jpg`,
   `REVIEW.md`. Look at every contact-sheet page, fill every REVIEW row, set STATUS. Never call it PASS while a problem
   you saw is unfixed.
   **Landscape (only when the buyer asks; portrait stays the default):** the same naskah and VO with `--wide` on
   every command — `--stills … --wide` → `out/<id>/stills-wide/_sheet.jpg`, `--preview --wide` →
   `<id>_preview_960x540.mp4`, `--final --wide` → `out/<id>/<id>_1920x1080_60fps.mp4` + `out/<id>/qa-wide/`. The film
   shows the open book as a two-page spread (text page left, picture page right); review it with the 16:9 notes in
   § Checking a STORYBOOK film below. Both formats: finish portrait first.
6. **Deliver.** MP4 path, length, the page list in one line, what was limited and how it was handled, 3 example
   revisions. Revisions = edit the naskah → `--final` again.

## HD look
- **Default look = HD.** Every cut-paper piece reads as card: its cut edge catches the lamp (the far edge darkens), the
  white paper core along the scissor cut shows, and a soft contact shadow sits under each layer (puppets cast a wider
  one); crisper paint tooth; a cleaner warm lamp with the reading room's light in the shade, a cool window fill and a
  low rim; sawn, oiled table boards; a gentle camera drift on the one continuous camera (close-ups stay still enough for
  the printed line). The pictures stay the same flat collage; no captions or glow are added.
- **Final render — three profiles** (`scripts/perangkat.mjs`; `book-make.mjs --final` picks one and prints
  `PROFIL RENDER: …`, plus `PERKIRAAN RENDER: …` when it switches — tell the buyer in one plain sentence, e.g. "Render
  sekitar 3 menit."; never ask which profile):
  - **standar** — the default, "kualitas standar": `BookFinal` drawn at 1× with SMAA after the tone map (final sizes
    only; the 540-px preview the QA gate scans is unchanged), x264 crf 14. Reads like the old HD final (the paper tooth
    is painted at 90 instead of 135 px/cm) at about half of its render time (the HD final: ≈ 5 s of render per
    film-second on an M4 Pro).
  - **hemat** — "mode hemat", chosen by itself on a computer with ≤ 8 GB RAM (one render tab) or when the standar
    estimate is > 20 min: standar without the depth-of-field pass (the picture is the same — the book camera never
    uses it; the saving is the lighter chain and the single tab). Say once that the light mode is used.
  - **maks** — "kualitas maksimal", only when the buyer asks for it (≈ 2× the standar render time):
    `--final --hd` (or `KREATORLAB_QUALITY=maks`) = the old HD path, drawn at 1.5× (1620×2880, `--wide` 2880×1620;
    painted canvases follow), lanczos down to 1080×1920, x264 slow crf 14, AAC 256k.
  - `--fast` still works (= standar). `KREATORLAB_QUALITY=hemat|standar|maks` forces a profile,
    `KREATORLAB_CONCURRENCY=<n>` the number of render tabs.
- **Old look:** naskah header `TAMPILAN: klasik` (or `--klasik` on any book-make command) = the v1.12 render. Use it
  only when the buyer asks for the earlier look.
- **`--range a-b`** (with `--preview` / `--final`): only that stretch, QA gate on those frames, written as
  `out/<id>/<id>_clip_<a>-<b>s_…mp4` — for a revision check, never as the delivery.

## Variasi (wajib)
Every book of a buyer gets its own street, hour, weather and colours — not the same garden at night again. Prefer the
set builder (`[SET <id>]` with a fresh `seed`) over the ready places.
- **Before choosing the places:** `node SKILL_DIR/scripts/variasi.mjs lihat storybook` (the last books, what to avoid,
  a fresh seed).
- **Ledger keys → STORYBOOK knobs:**
  - `dunia` — the book's place: a `[SET <id>]` (`around` kota / kampung / sawah / hutan / pantai / pegunungan / kebun,
    with its hero building) or the ready places of the `[HALAMAN]` lines (kebun, taman, desa, hutan, pantai, laut,
    gunung, sawah, sungai, kamar, sekolah, kota, langit).
  - `tata` — the `[SET]` `layout` (jalan / gang / lapangan / halaman / tepi-air / ruangan) + `seed` + the `@place`
    walk through the pages; with ready places the page sequence ("kebun → sungai → langit").
  - `waktu` — the pages' main time word: pagi · siang · senja · malam (a night ending also turns the cover cloth teal).
  - `cuaca` — mendung / hujan / gerimis / pelangi, or clear (in a built `ruangan` rain falls only behind the windows).
  - `palet` — 2–3 main colours: the `TOKOH:` colours (top / bottom / hair / hijab, dots / stripes, an animal's colour
    word) + the `[SET]` building `color` / `accent`.
  - `kamera` — the one continuous book camera is fixed in this style; only the format (9:16 page or `--wide` spread)
    and the close-up density (1–2 characters per page get close-ups, 3+ stay on the full page) change it. So the
    other five keys carry the difference.
- **Rule:** a new book differs from **each** of the last 3 in ≥ 3 keys — check before writing the naskah:
  `node SKILL_DIR/scripts/variasi.mjs cek storybook '{"judul":"…","dunia":"…","tata":"…","waktu":"…","cuaca":"…","palet":"…","kamera":"…","elemen":"…","seed":…}'`
  (exit 3 = too similar: change the keys it names).
- **One original element per book (`elemen`):** made with the kit's own data, per book — a `[SET]` hero building with
  its own `type` + `color` / `accent` (Pak Darto's green warung), a boat in `boats`, a `dress` piece the story points
  at, an animal built for this book (`TOKOH: Kancil = kancil cokelat`, or its shape in words), a prop of its own
  (`BENDA: gerobak = kotak cokelat beroda`), or a character design not used before (`TOKOH:` with its own colour +
  pattern + hair combination). Check it on the `--stills auto` sheet.
- **After delivery:** `node SKILL_DIR/scripts/variasi.mjs catat storybook '<the same json>'`.

## Rules
- Per book write only `stories/<id>/…` (naskah, VO copy, voice texts). Never edit `src/` or `scripts/` for one book.
- The printed text of a page = the narration of that page, word for word. Keep it short; long paragraphs do not fit.
- Original stories and characters only: no copyrighted or brand characters, no real children's likeness. Retelling a
  folk tale is fine (say it is a retelling).
- Child-appropriate: no violence, fear kept gentle, no products.
- Never speed up, trim or re-voice the buyer's VO; pauses are only added between pages.
- **The script decides, not the kit.** What the buyer's script names is built: an animal → `TOKOH:` with its name
  or shape (§ Any animal, any prop), a thing → `BENDA:`, a place → `[SET]` (§ Set builder). Never swap it silently
  for the nearest ready piece (a kancil is not a cat, a market is not a garden). Only when the kit truly cannot make
  it (§ Limits: fighting, riding, a crowd, a pop-up 3D world) say so in one line — what the page shows instead —
  and never hide a `--plan` warning from the buyer.

## Quality gates
- **QA gate** ([quality-gates.md](quality-gates.md) › QA gate): the make script runs it — after `--preview` as a report (fix every FAIL before the preview is shown), before `--final` as a stop (`--force-qa` only when the user explicitly accepts a known issue), then a hard scan of the delivered file. CHECK strips need an `ok: <why>` verdict in `out/<id>/qa-gate/qa-video.review.json` after you looked at them. Puppets are not tagged (stepped paper poses and stacked pages are by design): the scan of the 3D alone is the check — any blink, pop or shimmer it lists is looked at and fixed (bend clearance, never a visibility toggle on a visible page).
- `--plan` without warnings; every page has text and at least one character or a clear picture.
- Every named character appears on its pages, recognisable (the same look on every page), never cut by the panel edge.
- Books over 30 s use ≥ 2 places or times; no two consecutive pages with the same place, time and action.
- Automated checks all pass and REVIEW.md is filled honestly.

## Hard bans
- Reusing an example book as a buyer's book: the examples (`bintang`, `mimi`) show the format, they are never the
  film. Their characters and names (Nara, Bintang, Raka, Mimi, Ibu), their places, pages and sentences do not go
  into a buyer's book — **also when the buyer's topic is the same** (a falling star, a cat in the rain): write new
  characters, new names and the buyer's own places from the buyer's script.
- Captions or subtitles over the video (the text lives on the paper).
- Claiming QA passed without running it and looking at every contact-sheet page.

## Set builder — a set for every script
Every script gets its own place instead of one of the ready sets: the set builder lays out a street / alley / square /
yard / shore / room with fitting buildings, furniture and scenery in this style's own look, names the places and varies
the arrangement by `seed`; the film opens on the action. Syntax, places and limits: the project's KIT.md › "Set
builder" and FORMAT-NASKAH-BUKU.md (`[SET name] {json}`, `LATAR: set:name`, `[HALAMAN] set:name @place`). The ready sets
stay for scripts that truly happen there.

## Any animal, any prop — built for the book
- **Animals.** `TOKOH: <Name> = <animal>` builds the animal the script names as a paper puppet of its own
  (`src/kits/storybook/Beast.tsx`): a body plan — `berkaki empat`, `berkaki dua`, `burung`, `ikan`, `melata`,
  `serangga` — plus colour, ears, tail, horns, trunk, mane, shell, wings, spikes, stripes / spots. ~50 animals are
  known by name (kancil, rusa, gajah, harimau, singa, kuda, sapi, kerbau, kambing, badak, jerapah, buaya,
  kura-kura, rubah, beruang, tikus, tupai, naga, monyet, katak, ayam / ayam jago, burung hantu, elang, bangau,
  merak, penguin, paus, hiu, lumba-lumba, ular, lebah, semut, kumbang, capung …); any other is described:
  `TOKOH: Bobo = hewan berkaki empat cokelat, bersisik, moncong panjang, ekor tebal`. The eight ready critters
  stay as they are. Grammar: [storybook/directing.md › TOKOH](storybook/directing.md).
- **Props.** A page tag that names a known thing (bola, batu, keranjang, ember, peti, gerobak, tenda, apel, jeruk,
  timun, pisang, wortel, telur, kue …) gets it drawn; anything else is declared once: `BENDA: <nama> = <kotak |
  bulat | lonjong | segitiga | tiang> <warna> [besar | kecil] [beroda] [bergagang] [bertangkai]`.
- **When it cannot be read, `--plan` says so** — never a silent swap: `TOKOH "…" tidak dikenali … → digambar sebagai
  ANAK`, `"…" di baris [HALAMAN] tidak dikenal … → TIDAK digambar`, `aksi "…" belum ada → digambar berdiri`. Fix
  the naskah; pass on in one line whatever stays.

## Limits
Build what the script names first (§ Any animal, any prop; § Set builder). What is truly outside these limits: say
so kindly in one line — what the page shows instead — never swap it silently.

- **Cast:** paper puppets with jointed arms and legs on pins — no fingers, no lip-sync (mouth shapes for smile / open /
  sad / flat), no turning around. People: child / adult / elder, 8 hair styles, 5 outfits, colours, dots / stripes,
  glasses, beard. Animals: the eight ready critters and any animal built from its name or shape (§ Any animal, any
  prop) — simple cut-paper puppets: a built animal is recognisable by its plan and traits (trunk, antlers, shell,
  comb, wings), not a portrait of a species; a built animal has no hands (it does not hold things) and very large
  ones are drawn at most ~7.5 cm wide. An animal `--plan` cannot read is NOT replaced by a ready one: describe it.
- **Actions:** the verb list in story-format.md, one per character per page. No fighting, dancing, climbing, eating,
  carrying another character, riding, driving.
- **Up to 5 characters** on the ground per page; crowds are not drawn.
- **Places:** ready — garden with a house, park, village, forest, beach, sea, mountains, rice fields, river, bedroom,
  school, town, open sky. Any other place the script names (a market, a mosque, a warung street, a fishing shore, a
  child's own room) is **built with the set builder** (`[SET]`: rumah, warung, toko, masjid, sekolah, kantor, pos …
  — § Set builder), not mapped to the nearest ready place. What the builder has no building for (a palace, a space
  ship, a castle): build the nearest honest street / square / room around it and say in one line that the building
  itself is not drawn. A tag word that is no known time, place or prop gets a `--plan` warning (it is not drawn).
- **Props:** the ~40 library pieces, the things known by name and the book's own `BENDA:` pieces (one simple shape
  each: a box, a ball, an oval, a triangle, a pole; wheels, a handle, a stalk). A `BENDA:` box on wheels can stand
  in for a cart; real vehicles (car, bus, train, plane) with their detail are not drawn — say so.
- **Book:** every story page is a right-hand page (the left page facing it is printed paper with a small flourish; in 16:9 it carries the page's text);
  one page turn per page; 4–12 pages (more makes a long video). Text printed under the picture, about 4 short lines
  per page at most.
- **Language:** Indonesian text (fonts include Latin accents; no Arabic script).
- **Voice:** the buyer's VO, or a temporary macOS voice (Damayanti) only after approval; no dialogue voices.
- **Sound:** an original synthesised music-box lullaby and paper / story sounds; no licensed music, no vocals.
- **Format:** 9:16, 1080×1920 @ 60 fps (preview 540×960 @ 30) by default. 16:9 only when the buyer asks, with
  `--wide`: 1920×1080 @ 60 (preview 960×540 @ 30) from the same naskah and VO — the open book as a two-page spread,
  the page's text large on the left page (on the first spread under the title and dedication), the picture on the
  right page. In 16:9 a close-up is taken only when the action fits a low frame (one or two characters on the ground,
  a flier, a swimmer, a sleeper); pages with three or more characters or a kite stay on the spread. Keep the first
  page ≤ ~20 words when the title or dedication is long. No 1:1 / 4:5.
- **Platform:** tested on macOS Apple Silicon with Node 24; Node ≥ 22.18 required; `--tts` needs macOS.

## Checking a STORYBOOK film

### Gate 1 — the plan (`--plan`)
Read every printed page: place / time, props, and `name:action` for each character. Is that what the page's text says?
The first line lists the cast and what each built animal became (`Gajah [gajah, berkaki empat]`). Fix every warning
(undeclared character, a character / tag word / verb the kit could not read and what it drew instead, VO line count
≠ naskah line count, no pages, too many pages).

### Gate 2 — stills (`--stills <seconds>`, up to 3 rounds)
Pick the cover (≈ 1.5 s) and one moment per page — the middle of each page (`--plan` prints page times). Look at
`out/<id>/stills/_sheet.jpg` tile by tile:
- **Story:** the picture shows the text printed under it (the right place, time, characters and action).
- **Cast:** every named character is there, recognisable — an animal reads as the animal the script names (if a
  built animal does not, add shape words to its `TOKOH:` line: ears, tail, horns, size) —, the same look as on other
  pages; nobody cut by the panel
  edge, hidden behind a bush, floating above the ground or sunk into it; a peeking face is inside the window, a sleeper
  lies on the bed under the blanket.
- **Paper:** nothing pokes through the page, no hole in a cut-out, no z-fighting blotch; text sharp and not covered.
- **Camera:** a close-up shows the action, never half a printed line (a moving frame between full page and close-up is
  fine); the cover shows the title fully.
Fix by editing the naskah (place / time / props words, verbs, splitting a page, fewer characters on a page) and run
`--stills` again.

For a 16:9 book add `--wide` → `out/<id>/stills-wide/_sheet.jpg`. Also check: the whole spread is in the frame when
the camera is back (no page or cover edge cut, only table around it); the left page's text is complete, large and
inside the page (first spread: title, dedication and text do not collide); the picture sits in the middle of the
right page; a close-up shows only the picture (no half line of the left page, no page margin).

### Gate 3 — final (`--final`)
`node scripts/book-make.mjs <id> --final` (foreground, longest timeout) renders, then `scripts/book-qa.mjs` runs:
1080×1920 · 60 fps · duration = plan · audio stream · −14 ±1.5 LUFS · true peak ≤ −1 dBTP · no black frames before the
lamp dims · no white frames · no flicker / pops (a STORYBOOK film has no cuts: any frame-difference spike is a bug) ·
every page has text · every page turn falls between lines · plan without warnings. Output: `out/<id>/qa/report.json`,
`sheet_01.jpg …` (one frame per second, 24 per page) and `REVIEW.md`.

Open `REVIEW.md`, look at **every** contact-sheet page and at the film around every page turn, fill every row (OK / FIX +
what you saw), and set `STATUS: PASS` only when nothing you saw is unfixed. `node scripts/book-qa.mjs <id>` re-runs the
checks on an existing final.

`--final --wide` → `out/<id>/<id>_1920x1080_60fps.mp4`, checked at 1920×1080, report in `out/<id>/qa-wide/`
(`node scripts/book-qa.mjs <id> --wide` re-runs it). Same checks otherwise; fill that REVIEW.md too.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠