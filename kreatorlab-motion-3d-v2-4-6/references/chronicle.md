# CHRONICLE — 3D silhouette history documentaries directed from a script

**In this package:** the CHRONICLE project in `kits/chronicle/project/`:
- **Director:** a script (`naskah.txt`) in a simple tagged format becomes a film plan automatically — scenes, set, time
  of day, cast, poses, camera beats per sentence, maps, on-screen text, end card with sources.
- **People:** posable 3D people rendered as flat black silhouettes; named roles carry a thin coloured contour
  (amber hero, cyan ally, crimson enemy, violet victim / grief, ivory neutral). Costumes from the role and the era
  (shako or tricorne soldiers, bicorne officers, destar / peci / blangkon / sorban / caping, sarong, kain, robe…).
- **Places:** 10 ready sets (grave garden, hall interior, small room, ship deck, harbour, fort wall, forest, village,
  beach, war camp) and a set builder for every other place the script names (a mosque court, a temple, a market, an
  alun-alun, a VOC street, a treaty room … period-true by `era`), in 8 moods (dusk, blue hour, moonlit night, misty
  morning, hazy day, fire, interior day / night).
- **Maps:** a 3D relief map built from real coastlines (Natural Earth): pins, route lines with a travelling camera,
  sound / shock rings, eruptions, north always up.
- **Overlays:** big date stamps, name tags, rolling counters, source citations, word-by-word captions.
- **Sound:** an original synthesised score per scene (strings, drone, a gamelan-coloured metallophone, frame drums,
  gongs) + ambience and effects, ducked under the voice, mixed to −14 LUFS.
- **Checks:** plan warnings, stills review, 11 automated QA checks and a visual review gate.

Kit details: `kits/chronicle/KIT.md`; references in [chronicle/](chronicle/): [directing.md › CHRONICLE story format](chronicle/directing.md),
[directing.md › Directing](chronicle/directing.md); limits and the stills review are the last two sections of this file (§ Limits, § Checking a CHRONICLE film).

## Identity
A history told like a documentary short: warm low-poly 3D places lit from behind (sunset, fire, a bright doorway), the
people as black cut-outs against the light, a few of them outlined in colour so the viewer always knows who is who;
between places, a relief map that flies, draws routes and pins cities. Text is sparse and big (a date, a name, one
number, a source). Calm, serious, cinematic — never cartoonish, never gory.

Choose CHRONICLE when the script is **history, a historical figure, a kingdom, a war, an expedition, an exile, a
disaster or the origin of a place** — "kenapa X dimakamkan di Y", "asal-usul…", "kisah…", "tahun 1815…", a story that
moves between dated events and places on a map. Prefer CINÉSTORY for present-day fiction in one location with
recognisable people, PANELVERSE for jokes and relatable twists, WORLDFORGE for explorable worlds without a narrator.

## Workflow — zero-prompt (overrides the general guided flow for this style)
A request like **"Buatkan video CHRONICLE dari VO / naskah ini: …"**, "video sejarah siluet tentang …" or "gaya dokumenter
sejarah seperti itu" is the complete brief **and** the go-ahead for setup, direction and the final. Do not recap or stop
for approval — except where step 2 says to (text and voice of a narration you write). Ask only when truly blocked.
Talk friendly Indonesian; say once what you are doing and roughly how long it takes (≈ 20–40 min for a 45–90 s film).

1. **Project.** In a CHRONICLE project (`kreatorlab-kit.json` says `chronicle`) continue there. Otherwise
   `node SKILL_DIR/new-project.mjs --kit=chronicle` sets one up in the current folder (allowed when it holds only hidden
   files and the buyer's VO / script); if it refuses, `node SKILL_DIR/new-project.mjs chronicle-project --kit=chronicle`
   and work inside that folder. Then `npm ci`, `npm run check-env`; on a machine's first project also `npm run smoke`
   and look at `out/smoke/_sheet.jpg`.
2. **Story.** Choose the `id` once (from the topic, a-z 0-9 -) and write `stories/<id>/naskah.txt` (sets, moods and
   the original element per § Variasi: `variasi.mjs lihat chronicle`, then `cek`)
   ([chronicle/directing.md › CHRONICLE story format](chronicle/directing.md), [chronicle/directing.md › Directing](chronicle/directing.md)).
   - **VO + script text:** keep the buyer's sentences verbatim and in the VO's order, one sentence per line; add the
     tags around them. Copy the VO to `stories/<id>/vo.mp3` (or .wav / .m4a).
   - **VO only:** with whisper.cpp, transcribe it once to read the words (`ffmpeg -i vo.mp3 -ar 16000 -ac 1 vo16k.wav`,
     then `whisper-cli -m <model> -f vo16k.wav -l id -otxt`); correct names and numbers by ear and context. Without
     whisper ask for the script text.
   - **Topic only:** research it (web search if available; otherwise only what you are sure of), then write a 45–90 s
     naskah with a `[SUMBER …]` behind every date, number and quote. Show the buyer the naskah first. Then offer:
     (a) the buyer records or generates the VO — give them a voice text (numbers spelled out as words, the same
     sentence order; for ElevenLabs v3 add expression tags like `[serious]`, `[dramatic]`, `[whispers]`, `[sighs]`,
     `[pause]`, `[long pause]` and CAPS for one stressed word — see the example `VO-elevenlabs-v3-ekspresi.txt`), or
     (b) a temporary offline macOS voice (`--tts`) **only after the buyer approves the text and the voice**. Never add a
     narrator silently.
3. **Plan.** `node scripts/make.mjs <id> --plan` prints every scene (set / mood, cast, map points) and warnings. Read it
   all; edit the naskah until there are no warnings and every scene is what you meant. A scene printed as
   `set:auto-<kind>` is a place the director built by itself from the tag's words (`auto-masjid`, `auto-pasar` …:
   look at its still); `tempatnya tidak dikenali → dibangun tanah lapang kampung yang netral … BUKAN tempat yang
   disebut naskah` means the place the script names was NOT made — write a `[SET]` for it (§ Set builder) or, when
   it truly cannot be built, tell the buyer in one line what the scene shows instead. Places missing from the map →
   add one line to `src/director/gazetteer.ts` with checked coordinates.
4. **Stills.** `node scripts/make.mjs <id> --stills <8–12 seconds: every scene and every camera change>` →
   `out/<id>/stills/_sheet.jpg`; review it with § Checking a CHRONICLE film below. Fix by editing the naskah (set
   keywords, time of day, cast verbs, counts, colours). Up to 3 rounds.
5. **Final.** `node scripts/make.mjs <id> --final` in the **foreground** with the longest command timeout (relay the
   `PROFIL RENDER` line as one plain sentence; `--hd` only for "kualitas maksimal", § HD look). It renders
   1080×1920 @ 60 with the score and the voice at −14 LUFS and runs the 11 automated checks →
   `out/<id>/qa/report.json`, `sheet_*.jpg`, `REVIEW.md`. Then gate 3: look at every contact-sheet page and at the film
   around every scene cut, fill every REVIEW row, set STATUS. Never call it PASS while a problem you saw is unfixed.
6. **Deliver.** MP4 path (`out/<id>/<id>_1080x1920_60fps.mp4`; landscape `…_1920x1080_60fps.mp4`), length, one line on the story, the sources shown on the
   end card, what was limited and how it was handled, 3 example revisions. Revisions = edit the naskah → `--final` again.

## Landscape 16:9 (only when asked)
Portrait 9:16 is the default: never switch on your own. When the buyer asks for landscape / 16:9 / "versi YouTube",
add `--wide` to the same commands: `--stills` → `out/<id>/stills-wide/`, `--preview` → `<id>_preview_960x540.mp4`,
`--final` → `out/<id>/<id>_1920x1080_60fps.mp4` + `out/<id>/qa-wide/`. Same naskah, same plan: the director re-frames
every place shot for the wide frame (not a crop) and lays text out on a 1920×1080 canvas. Review the wide stills like
the portrait ones; a citation on a map scene sits above the captions and can meet a high pin — move the tag. When the
buyer wants both formats, finish and review portrait first, then run `--wide --final`.

## HD look
- **Default look = HD.** Skies with a third colour stop and soft cloud bands lit toward the sun, light from that sky
  (image-based), a shadowless rim behind the lead, sun rays through bright sky / doorways, split-tone grade, two far
  mountain ranges (or a low far coast at sea) in outdoor sets, leaf-card tree crowns, grass blades, textured soil,
  plaster, tiles and planks, a moonlit window in the kamar, and a slightly livelier handheld drift. The silhouettes stay
  pure ink: nothing of this touches the figures. Maps are unchanged.
- **Final render — three profiles** (`scripts/perangkat.mjs`; `make.mjs --final` picks one and prints
  `PROFIL RENDER: …`, plus `PERKIRAAN RENDER: …` when it switches — tell the buyer in one plain sentence, e.g. "Render
  sekitar 6 menit."; never ask which profile). The script prints the seconds per film-second.
  - **standar** — the default, "kualitas standar": `ChronicleFinal` drawn at 1× with SMAA after the tone map (final
    sizes only; the 540-px preview the QA gate scans is unchanged), x264 crf 14 (detail survives TikTok / Reels
    recompression). Reads like the old HD final (SSIM ≈ 0.94 to the HD frame) at about a third of its render time (the
    HD final: ≈ 14 s of render per film-second on an M4 Pro).
  - **hemat** — "mode hemat", chosen by itself on a computer with ≤ 8 GB RAM (one render tab) or when the standar
    estimate is > 20 min: standar without the sun rays (the god-ray pass, the heaviest optional pass here; the chain has
    no AO / depth of field); contours, bloom, fog, grade stay. Say once that the light mode is used for this computer.
  - **maks** — "kualitas maksimal", only when the buyer asks for it (≈ 3× the standar render time):
    `--final --hd` (or `KREATORLAB_QUALITY=maks`) = the old HD path, drawn at 1.5× (1620×2880, `--wide` 2880×1620),
    lanczos down to 1080×1920, x264 slow crf 14, AAC 256k.
  - `--fast` still works (= standar). `KREATORLAB_QUALITY=hemat|standar|maks` forces a profile,
    `KREATORLAB_CONCURRENCY=<n>` the number of render tabs.
- **Old look:** naskah header `TAMPILAN: klasik` (or `--klasik` on any make command) = the v1.12 picture and drift,
  pixel-identical to v1.12 apart from the final's SMAA. Use it only when the buyer asks for the earlier look.
- **`--range a-b`** (with `--preview` / `--final`): only that stretch, QA gate on those frames, written as
  `out/<id>/<id>_clip_<a>-<b>s_…mp4` — for a revision check, never as the delivery.

## Variasi (wajib)
History fixes the facts, not the picture: two films of a buyer must not share the same place, light and colours.
Prefer the set builder (`[SET <id>]` with a fresh `seed`) over the same ready set.
- **Before choosing the sets:** `node SKILL_DIR/scripts/variasi.mjs lihat chronicle` (the last films, what to avoid, a
  fresh seed).
- **Ledger keys → CHRONICLE knobs:**
  - `dunia` — the main place + the map region: a `[SET <id>]` (`around` kota / kampung / sawah / hutan / pantai /
    pegunungan / kebun, `era` kuno / kolonial / modern) or a ready set (makam, balai, kamar, hutan, desa, benteng,
    pelabuhan, dek, medan, pantai), and the region the `[PETA]` / `[RUTE]` places span ("pelabuhan kolonial + peta
    Sulawesi").
  - `tata` — the `[SET]` `layout` (jalan, gang, lapangan, halaman, tepi-air, ruangan) + `seed` + the hero building
    `type`; for a ready set its id.
  - `waktu` — the main mood word of the `[TEMPAT]` lines: senja (default) · fajar / pagi (misty morning) · siang (hazy
    day) · malam (moonlit) · interior siang / malam.
  - `cuaca` — the effects: `kabut` (denser fog), `terbakar` / api (fire, smoke, embers), `meletus` (ash), or clear haze
    (`hujan` only cools a room's window; no rain is drawn).
  - `palet` — the colours the moods give (amber dusk, teal night, fire orange, misty grey) + the `[SET]` building
    `color` / `accent` and which contour colours lead (`= emas / cyan / merah / ungu / gading` keep their meanings).
  - `kamera` — the film's camera signature: map-heavy (routes, rings) or place-heavy, a solo lead (wide → medium → close
    → low) or groups (rows, running streams), 9:16 or `--wide`.
- **Rule:** a new film differs from **each** of the last 3 in ≥ 3 keys — check before writing the naskah's sets:
  `node SKILL_DIR/scripts/variasi.mjs cek chronicle '{"judul":"…","dunia":"…","tata":"…","waktu":"…","cuaca":"…","palet":"…","kamera":"…","elemen":"…","seed":…}'`
  (exit 3 = too similar: change the keys it names).
- **One original element per film (`elemen`):** built in this film's `[SET]` block — a hero building
  (`"hero": true` with its own `type`, `floors`, `color`, `accent`, `condition`), a boat placed with `x` / `z`
  (`boats`: a jukung or a kapal), or a `dress` group (karung, pedati…) that the story needs; a place no film used
  before may get its gazetteer line. Check it with `--places` and on the `--stills` sheet.
- **After delivery:** `node SKILL_DIR/scripts/variasi.mjs catat chronicle '<the same json>'`.

## Rules
- Per film write only `stories/<id>/…` (naskah, VO copy, voice texts) and, when needed, one gazetteer line. Never edit
  `src/` or `scripts/` for one film; a real engine limit → work around it in the naskah and say what is limited.
- **Facts:** never invent dates, numbers, names or quotes. Every claim on screen or in the narration has a `[SUMBER]`
  (book / article / archive the buyer can check). Disputed numbers get "sekitar" / ranges; legends are told as legends
  ("menurut legenda…"). On-screen citations are paraphrases unless you have the exact wording.
- Real people appear only as anonymous silhouettes identified by text — no portraits, no likeness, no photos.
- Never speed up, trim or re-voice the buyer's VO; the naskah must match its words and order.
- **The script decides, not the kit.** A place the script names is built: a ready set only when the scene truly
  happens there, otherwise the set builder (`[SET]`, or the director's own `set:auto-…` for a mosque, temple, market,
  church, alun-alun, rice fields, square, town street). Never swap it silently for the nearest ready set — an
  unmatched place is no longer a war camp: it becomes a neutral village ground **with a `--plan` warning**, which
  you fix or pass on.
- What the silhouette engine cannot animate (a cavalry charge, riders, a fleet battle, sword choreography, places
  outside the map area) is not replaced by "the closest thing" in silence. **Show it one of these honest ways and
  say so in one line** ("pertempuran lautnya saya tampilkan lewat peta dan angka, bukan adegan kapal bertempur"):
  - **still silhouettes built for this film** — the people of the event standing as a tableau in a set built for it
    (rows with raised weapons before the fort, ships at anchor placed with `boats` in a `tepi-air` set, a camp at
    night), no movement the engine does not have;
  - **map + counters** — `[RUTE]` / `[PETA]` for the march, the voyage or the front, `[ANGKA]` for the forces and
    the fallen, `[TANGGAL]` for the day;
  - **off-screen with sound** — the scene stays on the people who wait, watch or flee (a harbour at dusk, a village
    at night, `terbakar`) while the narration and the score carry the clash.

## Quality gates
- **QA gate** ([quality-gates.md](quality-gates.md) › QA gate): the make script runs it — after `--preview` as a report (fix every FAIL before the preview is shown), before `--final` as a stop (`--force-qa` only when the user explicitly accepts a known issue), then a hard scan of the delivered file. CHECK strips need an `ok: <why>` verdict in `out/<id>/qa-gate/qa-video.review.json` after you looked at them. People, props and furniture of the kit are tagged with `<Solid>` already; tag anything you add (a new prop, a new set piece).
- `--plan` without warnings; each scene is a deliberate place / map with the right cast.
- Films over 40 s use ≥ 3 different sets or maps; no scene longer than ~12 s without a second camera beat or a map move.
- The lead reads in every key frame (silhouette against light, not lost on a dark wall, not cut by the frame edge);
  contours keep one meaning per colour through the film; text never covers the lead.
- 11/11 automated checks and REVIEW.md filled honestly.

## Hard bans
- Copying any channel's look identity: its watermark / handle, logo, intro or outro, end-card layout, colour gradients
  on titles, or its exact scenes. CHRONICLE's own type (Anton, Barlow Condensed, Plus Jakarta Sans, Instrument Serif),
  palette and layout are what you use.
- Reusing an example story as a buyer's film: the examples (`diponegoro`, `tambora`) show the format, they are
  never the film. Their scenes, set choices, cast lines, sentences and sources do not go into a buyer's film —
  **also when the buyer's topic is the same** (the Java War, the 1815 eruption): research and write that film new,
  with its own places built for its own script.
- Gore, mocking a religion, ethnicity or victims; presenting one side of a contested history as the only truth.
- Claiming QA passed without running it and looking at every contact-sheet page.

## Set builder — a set for every script
Every script gets its own place instead of one of the ready sets: the set builder lays out a street / alley / square /
yard / shore / room with fitting buildings, furniture and scenery in this style's own look, names the places and varies
the arrangement by `seed`; the film opens on the action. Syntax, places and limits: the project's KIT.md › "Set
builder" and FORMAT-NASKAH.md (`[SET name] {json}` + `[TEMPAT] set:name @place`; `era` kuno / kolonial / modern keeps a historical set period-true). The ready sets
stay for scripts that truly happen there.

## Limits
Build what the script names first (§ Set builder). What is truly outside these limits: show it one of the honest ways
in § Rules (still silhouettes built for this film · map + counters · off-screen with sound) and say so in one line —
never a silent swap.

- **People:** simple posable silhouettes — no faces, no lip-sync, no hands with fingers; poses from the verb list only
  (stand, hands on hips, point, telescope, pray, bow, kneel, sit, write, guard, rows, raise a fist / weapon, talk,
  look, carry, walk, run). No sword fights or battle choreography, no horses or riders, no swimming, no climbing: a
  battle is shown as still silhouettes (rows with raised weapons, a camp at night, a burning village), as a map with
  counters, or off-screen with sound — and the delivery says which. An ox cart (`pedati`) stands as set dressing.
- **Groups:** up to 40 per group (performance); crowds read as rows or a running stream; one lead per scene.
- **Places:** the 10 ready sets (chronicle/directing.md › Set keywords), each with fixed props (they are lit and
  staged for silhouettes), for scenes that truly happen there. Any other place goes to the **set builder first**
  (§ Set builder): a mosque (`masjid-kuno` / `masjid`), a temple (`candi`), a split gate (`gapura`), a palace front
  (`keraton`, `pendopo`), a market (`los-pasar`), a church, a fort, a VOC warehouse street, stilt houses, a harbour
  with jukung and ships, a room with period furniture — written as `[SET]`, or built by the director itself when the
  `[TEMPAT]` tag names a masjid, candi, pasar, gereja, alun-alun, sawah, lapangan or kota (`set:auto-…` in the plan).
  A place nothing recognises is built as a neutral village ground and `--plan` warns that it is **not** the place
  the script names — never tents and banners. What the builder has no piece for (rice terraces on a slope, a cave, a
  multi-storey palace interior): build the nearest honest set around it, name the real place in a `[NAMA]` tag, and
  say in one line what is shown.
- **Weather / effects:** fire, smoke, embers, eruption + ash + volcanic lightning, fog, candle, light shafts, birds.
  No rain or storm drawn (only implied by sound and words), no snow, no explosions beyond fire and ash.
- **Ships:** European-style square-rigged ships and jukung with outriggers (no junk, pinisi or galley models); they
  stand in the harbour / on the horizon (placed with `boats` in a `tepi-air` set) and the deck rocks gently. A
  voyage is a map route, a fleet battle is a map with counters, ships at anchor as still silhouettes, or off-screen
  with sound — never a sailing or fighting fleet; say which was used. For non-European ships prefer the deck at dusk
  / night (the hull is barely seen) over the harbour set, and say the ship type is not modelled.
- **Buildings:** parametric (KIT.md › Set builder: period building types); no custom floor plans, no upper-floor
  interiors, no cave. A hall interior (`balai`) is for scenes inside a pendopo / keraton; its front is a built set.
- **Maps:** real coastlines for lon 86–160, lat −48–48 (Southeast Asia, Indonesia, the Philippines, northern
  Australia); no Europe, Middle East or Americas; each map scene builds its own relief region around its places (far-apart places → separate map scenes read better than one huge map); place names only from the gazetteer (add a
  line for a missing one); relief is stylised (volcano list + procedural hills), not survey data; borders are not drawn.
- **Text:** Indonesian; captions + date / name / counter / citation + end card. No subtitles file. Real people are named
  in text, never shown as likenesses.
- **Voice:** the buyer's VO, or a temporary macOS voice (Damayanti) only after approval; no new voices or dialogue.
  Word timing is within ~0.2 s with whisper.cpp, approximate (line starts usually within ±0.5 s) without it.
- **Sound:** an original synthesised score and effects; no licensed music, no vocals.
- **Format:** 9:16, 1080×1920 @ 60 fps (preview 540×960 @ 30) by default. Landscape 16:9, 1920×1080 @ 60 (preview
  960×540) only when the buyer asks: `--wide`. No square or 4:5.
- **Platform:** tested on macOS Apple Silicon with Node 24; Node ≥ 22.18 required; `--tts` needs macOS.

## Checking a CHRONICLE film

### Gate 1 — the plan (`--plan`)
Read every printed scene: is the set the place the sentence talks about, the mood the right time of day, the cast the
right people with the right verb, the map showing the right places? Fix every warning (`ANGKA tidak terbaca`, map
without known places, scene without TOKOH, `tempatnya tidak dikenali → dibangun … netral`: write the `[SET]` the
script needs). A missing place → gazetteer line.

### Gate 2 — stills (`--stills <seconds>`, up to 3 rounds)
Pick 8–12 seconds: the middle of every scene and every camera change (`--plan` prints scene times; one beat per
sentence). Look at `out/<id>/stills/_sheet.jpg` tile by tile:
- **Story:** does each frame show what the voice says at that second (the right place, the right people doing it)?
- **Silhouettes read:** the lead is a clean black shape against light — not merged into a dark wall, tree or another
  figure; contours only on the named roles, one meaning per colour; nobody's head or the lead cut by the frame edge in
  a key shot; no figure inside a wall, table or another figure.
- **Camera:** close / low shots show the lead, not an empty corner; wide shots show the place; consecutive beats differ.
- **Maps:** the places of the sentence are inside the frame, pins and labels readable and not cut by the edge, route
  and rings visible; nothing outside the land data visible as a straight edge.
- **Text:** date, name, counter, citation readable, never over the lead's head; captions below, never cut.
- **Light:** no blown-out frame (a doorway or sky may glow, the people must not dissolve in it), no black frame.
Fix by editing the naskah (set keywords, time of day, verbs, counts, colours, splitting a scene, moving a tag) and run
`--stills` again.

### Gate 3 — final (`--final`)
`node scripts/make.mjs <id> --final` (foreground, longest timeout) renders, then `scripts/qa.mjs` runs 11 checks:
1080×1920 (with `--wide`: 1920×1080, report in `out/<id>/qa-wide/`) · 60 fps · duration = plan · audio stream · −14 ±1.5 LUFS · true peak ≤ −1 dBTP · no black frames before the
end card · no white frames · no flicker / pops outside planned cuts (frame-difference scan) · every caption word timed in
order · plan without warnings. Output: `out/<id>/qa/report.json`, `sheet_01.jpg …` (one frame per second, 24 per page,
left→right, top→bottom) and `REVIEW.md`.

Then open `REVIEW.md`, look at **every** contact-sheet page and at the film around every scene cut, fill every row
(OK / FIX + what you saw) and set `STATUS: PASS` only when nothing you saw is unfixed. A flicker spike, a lost lead or a
cut label is never "just a transition". `node scripts/qa.mjs <id>` re-runs the checks on an existing final.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠