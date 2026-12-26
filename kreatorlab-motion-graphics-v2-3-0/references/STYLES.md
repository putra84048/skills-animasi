# Kreatorlab Motion Graphics — named looks (v1.6 – v2.3)

The skill stays **adaptive**: every video gets its own storyboard. On top of that are forty-two **named looks**, each a complete visual and sonic language committed to for one video: palette, type, world/camera grammar, signature moves, captions, music bed and SFX. Forty ship as code kits in the starter (`src/styles/<look>/`, unpacked from `looks.pack.json`); MIDNIGHT and MINIATUR are the v1.5 component kit + `theme.ts` (`C`) and `IsoCity`.

This document is the router. **Read the chosen look's section in its detail file (see Detail Files) before building** — palette, kit API, sound recipe, pitfalls, render-cost/LITE notes and its Landscape recipe live there, not here. `detail/looks-42.md` holds the full §4A table with kit contents per look.

## Rules (zero-prompt)

- Pick the look yourself from the script. **Never ask "which style?"**. If the buyer wrote "pakai gaya ARSIP" / "style blueprint" / "gaya sketsa" (any spelling), that look wins.
- One look per video. Borrow a building block from another look only after redrawing it in the chosen language (a chart in SKETSA is a hand-drawn `Pie`, not a clean SVG chart).
- When two looks fit equally, choose the one whose **signature move can show the payoff** (a stamp verdict → ARSIP, a mechanism locking → BLUEPRINT, a feeling made visible → SKETSA, a legend played out → HIKAYAT, a number that changes everything → GEOMETRIK, what happens on the other screen → TERMINAL, one word that stretches or squeezes → LANTANG, a character acting it out → FLATLIFE, something filling/draining/flowing → CAIR, a line drawn on a map → PETA, a clipping slapped down and stamped → KLIPING, something modelled/pinched/baked by hand → LEMPUNG, a tape rewound to the past → KASET, a bar filling or a level gained → PIKSEL, many units counted one by one → TITIK, a button pressed one more time → MABAR, a costumed cast acting out what happened → BABAD, a shadow/orbit/ray inside an illustrated sky → SEMESTA, a cute cell/organ reacting inside the body → TUBUH, a message popping on a phone and the face reading it → CHAT, maths acted out with numbers as objects → ANGKA, a chalkboard lesson → PAPAN, a journey across scales → ORBIT, a present-day "why" proven with evidence → TAJUK, deadpan money mechanics → CUAN, a company rising/falling as documentary → KONGLO, why the mind does X via a study → BATIN, a reflection/silhouette that should not be there → SENYAP, a flame that freezes and a missing shadow → PELITA, a phone showing what cannot be happening → MERINDING, two people doing things for each other at night → PENDAR).
- Key disambiguations (full set in `detail/looks-42.md`): history — ARSIP investigates (evidence, verdict), HIKAYAT tells a legend with wonder, BABAD acts a documented event with a costumed cast; horror series — city/slow/silhouettes → SENYAP, kampung oil-lamp → PELITA, teen + group chat → MERINDING, paper-doll kampung Java 1990s → LAWAS, night road → SUAR, clay kampung → LILIN, broadcast-warning dread → JELAGA; screens — CHAT = victim's own phone, TERMINAL = system behind the screen, KLIPING = rumours in public media; maths — GEOMETRIK = few big money numbers, TITIK = many units/probability, ANGKA = operation acted out, PAPAN = school lesson on a board; sky — SEMESTA = illustrated sky picture book, ORBIT = one camera journey across scales, BLUEPRINT = hardware internals; body — TUBUH = characters inside the body, CAIR = quantity that flows/fills; money — CUAN = deadpan toy economy, TAJUK = evidence/editorial, FLATLIFE = consumer behaviour acted out; ads — TAJUK for offer/price/proof, CHAT for a phone app, LANTANG for punchy word-claims (product facts only from the buyer's script, never invented).
- Name the look in the delivery message (first line, e.g. "gaya ARSIP"); the one-line reason goes into the production notes file. Do not announce it before the video exists.
- Labels and honesty: a what-if keeps `SIMULASI`; factual pieces use a topic label (per-look specifics in the detail files). Money pieces carry "ILUSTRASI · BUKAN SARAN KEUANGAN" when advice is near; health near advice carries "ILUSTRASI · BUKAN SARAN MEDIS"; uncertain anecdotes are said with "konon" (red KONON chip in TAJUK), a theory is "TEORI" + "belum ada bukti pasti"; a size/distance/angle drawn bigger than real carries "tidak sesuai skala" / "digambar dilebihkan"; every named study gets a source line (authors + year); maths claims go through the accuracy gate (0 ÷ 0 is "tidak terdefinisi", never "tak hingga"). Money and security pieces are education, never advice or attack instructions. Chat apps, banks, logos, channel bugs and hardware are original/generic (invented like "KANAL 9", "Obrol", "Sapa", "BANK") — never a real brand's trade dress, and silhouettes/figures stay generic, never a real person's likeness. Horror looks are fiction ("cerita fiksi", invented names/places), never gore, never a real religious figure mocked.
- **SFX density, every look:** about 25–45 cues per minute (horror 25–35). Sound each scene entrance, key reveal and payoff; let the music carry the rest (54 cues in 44 s sounded busy).
- **Cue words carefully.** `at('jadi')` returns the *first* "jadi" in the VO. For common words use a two-word phrase (`at('jadi mana')`) or an occurrence index (`at('jadi', 1)`), and check the printed word list.
- **Never land on an empty frame.** When the camera arrives at a station, page or panel, its main object is already there; the words reveal *details*. Content covers most of the safe area. A big bare board/grid/page reads as broken — size objects up. Late rows/labels get faint ghosts (flat 30–40 %) or start ≤ 0.3 s after the container lands. The same spot must be vacated (≥ 0.3 s) before the next label lands there.
- **Flicker sources (found by `flicker-scan`):** the shared `shake()` jitters at ~14 Hz and reads as blinks at 60 fps — keep it short/small or use a slower local punch (≤ 6 Hz); counters/odometers tick at ≤ 20 Hz and never change digits every frame; fast spins (≈2 rad/frame) strobe — cap rotation; slams start ≤ 1.6× and ease in over ~5 frames, not 1.9× for one frame. Intentional stop-motion holds (KLIPING, LEMPUNG) are not blinks.
- Brand kit: the brand name/handle/logo may appear (tab, header, end card), but the look's palette stays. Do not recolour ARSIP paper or BLUEPRINT blue with brand colours unless the buyer asks.
- **The place comes from the script, never from the kit.** Ready sets are examples of how the look draws a place. List every place the script names and build it from the look's place builders/props in the look's language; simplify the drawing, never the script or its location. (Enforced for the nine v2.3 looks; builder lists in `detail/looks-42.md`.)

## Landscape 16:9 in every look (v1.11)

Portrait 1080×1920 is the default. When the buyer asks for landscape ("landscape", "16:9", "horizontal", "versi YouTube" — a YouTube Short is still portrait), set `"format": "landscape"` in `src/project.json` and compose for 1920×1080. Full rules: `detail/styles/shared-landscape-halus.md`; per-look recipes: each look's Landscape subsection in its detail file. Render the wide reference first: `npm run stills -- --comp=Look-<LOOK>-Wide out/look 0.6 1.6 2.6 3.6` (MIDNIGHT/MINIATUR: `npm run kit-preview-wide`).

- `const fr = useFrame()` gives `W`, `H`, `wide`, `cx`, `cy`, `safe`, `captionY`, `captionW` and `pick(portrait, landscape)`. Write `x={fr.pick(540, 1240)}` or branch whole scenes on `fr.wide`.
- Full-frame pieces (backgrounds, paper/desk/grids, overlays, `World`/cameras, transitions, captions) size themselves; pieces placed with x/y (cards, stamps, charts, characters, labels) are placed by you — never crop, pad, letterbox or scale a portrait layout into 16:9.
- Safe area in 16:9: x 110–1810, y 64–960. Compose as visual ≈ ⅔ + text/label column ≈ ⅓, or side-by-side pairs; camera stations laid left-to-right truck horizontally.
- QC wide stills like portrait ones: empty sides, artwork edges ending inside the frame, captions over artwork, text outside the safe area.

## Shared helpers — `src/styles/shared.tsx`

| Helper | Use |
|---|---|
| `useTime()` | `{t, frame, fps}`, `t` in seconds |
| `p(t, a, b)`, `pb` (overshoot), `pio` (in-out) | 0→1 progress between two times; the animation language is built from these |
| `camera(t, startPose, moves)` + `<World pose offset h>` | one world, one camera; `Move = {from, to, x?, y?, s?, r?}`; moves go in the **pauses** between phrases; `(x, y)` lands at screen centre (540, 960 portrait / 960, 540 landscape) |
| `useFrame()` | canvas size/layout helpers for the current format |
| `shake(t, impacts, amp)` | decaying shake after impacts; pass as `offset` to `World` (see flicker rule) |
| `drawOn(q)` | spread on any SVG stroke to draw it on; it sets `pathLength`/`strokeDasharray`/`strokeDashoffset`/`opacity` — never pass those props on the same element (TS2783); extra opacity goes on a wrapping `<g>` |
| `roughLine`, `roughEllipse`, `roughRect`, `spline` | hand-drawn geometry, seeded |
| `noise(freq, octaves, seed, size)` | tileable SVG noise as CSS background (paper, desk, grain) |
| `PAGES` / `pagesFor(words)` / `pageAt(t, pages)` | word-synced caption pages from `src/words.json`; every look's `Caption` takes `pages` |
| `<StyleFonts />` | registers the kit fonts; render once next to `<FontFaces />` when a named look is used. Each look uses exactly its own fonts (families per look in its detail section) |

Preview kits: `npm run style-preview` → `out/styles/sheet.jpg` (`StyleGallery`, never delivered); landscape: `npm run style-preview-wide` → `out/styles-wide/sheet.jpg`. One look: `Look-<LOOK>` / `Look-<LOOK>-Wide`.

## HALUS — smooth layer in every look (v1.16)

`src/lib/halus.tsx`. The picture never freezes: each scene drifts slowly (push-in / gentle pull-back, small pan) while captions, HUD, title cards and screen-locked overlays stay still. Cast-and-set looks (MINIATUR, FLATLIFE, MABAR, BABAD, SEMESTA, TUBUH, CHAT, PAPAN) are `full` by default (soft ink-tinted contact/panel shadows, light top-light/vignette under captions, blurred foreground props, livelier idle, zoom-dissolve instead of plain whip/slide/drop). Every other kit look is `drift` (MIDNIGHT is `drift`, MINIATUR is `full`); signature transitions (eraser wipe, wave-flood, dough-slap, page flip, strata wipe, iris) never change. Colours stay flat: no glow, no coloured gradients, no blur on the artwork itself.

- Switch: `"halus"` in `src/project.json` — `"auto"` (default), `"full"`, `"drift"`, `"off"` (`off` = v1.15 pixel-identical).
- Build scenes through the look's own helper (named in its detail section) so HALUS comes for free; one continuous camera shot keeps one drift index `i`, a new `i` belongs at a cut.
- Looks with their own always-moving camera (ORBIT, TAJUK, CUAN, KONGLO, BATIN, SENYAP, PELITA, MERINDING, PENDAR, and the nine v2.3 looks, whose cameras are defined in looks-e) ignore the `"halus"` switch.
- QA: `npm run halus-ba -- <LOOK>` (or `--all`, `--wide`) renders the look's demo off vs on side by side.

## Building a named-look video (checklist)

1. Pick the look (index below) and read its detail section (and its **Landscape** note when 16:9 was asked; set `"format": "landscape"` in `src/project.json` first).
2. `npm run style-sfx -- <look>` once in the project.
3. In `Main.tsx`, render `<StyleFonts />` and build scenes from the kit, timed with `at('phrase')`. Captions: the look's `<Caption t={t} pages={PAGES} />`, not `WordCaptions`.
4. Write `src/audio-plan.json` sections (mood + energy) and `sfxCues` using `audio/sfx/<look>/<name>.wav`, then `npm run style-score -- <look> src/audio-plan.json public/audio/music/<name>.wav` (or `npm run score` if the generic bed suits better), set `musicFile`, `npm run auto-duck`. `style-score` refuses to overwrite an existing bed — delete the old wav before re-running after a plan change.
5. QC on `Mograph` stills (wide sheets in landscape). `style-preview(-wide)` only checks the kit.
6. v1.19 looks (ORBIT, TAJUK, CUAN, KONGLO, BATIN): their `references/examples/*.tsx` were written in the author's workspace and do NOT compile in the starter as they are. Copy scene/camera/cast ideas, but take wiring from the look's `src/styles/<look>/demo.tsx` + starter `Main.tsx`: `at('phrase', nth)`/`endOf()` and `words` from `src/lib/words.ts` (`src/words.json` is `{method, duration, words:[{word,start,end}]}`, not a bare array; `nth` is 0-based; matching is per whole normalised word, so `at('butuh')` does not find "butuhkan"), captions `pagesFor(words, 4, 22)` + the look's `Caption` (call its font hook, e.g. `useTajukFonts()`, next to `<StyleFonts />`), VO + music `<Audio>` + `musicGain` as in `Main.tsx`, SFX through `<SfxTrack />` + `audio-plan.json` `sfxCues`. Do not copy demo-workspace props (`makeCues`/`EpisodeAudio`, `draftNoAudio`/`silentDraft`/`draftNoMusic`/`noAudio`) — the starter uses `--silent-draft`.
7. v2.1 horror looks (SENYAP, PELITA, MERINDING) and PENDAR (v2.2): their examples compile in the starter as they are (copy one to `src/Main.tsx` only to study it with a VO of its header script aligned — `at()` throws on a missing phrase). Each registers its own fonts (`<SenyapFonts />` etc. + `use…Fonts()`) and has its own drifting camera, so `"halus"` does not change them. Write horror scripts with NASKAH's HOROR formula first; keep 25–35 SFX cues per minute and leave deliberate silences in `intentionalSilences`.
8. Local renders use `min(4, CPU cores)` workers; set `KREATORLAB_CONCURRENCY=<n>` to change it.

Reference demos: `references/examples/` holds one complete episode per kit look — 41 files (BABAD has two; MIDNIGHT/MINIATUR have none, use starter `Main.tsx`/`KitGallery`) — for structure, stations, camera-in-pauses, word-pinned beats, SFX lists. Never reuse their stories, text or layouts. Full list with durations in `detail/styles/looks-a.md` ("Reference demos").

## The 42 looks — index

| Look | Pick it when the story is… | Detail section in |
|---|---|---|
| MIDNIGHT | what-if simulation, money, privacy, apps, suspense | looks-a |
| MINIATUR | places, cities, environment, crowds, area-wide policy | looks-a |
| ARSIP | history investigation, records/dates, "siapa pelakunya?" | looks-a |
| BLUEPRINT | how something works: machines, infrastructure, internals | looks-a |
| SKETSA | psychology, habits, feelings, warm reflection | looks-a |
| HIKAYAT | legends, folklore, Nusantara origins, myth vs science | looks-a |
| GEOMETRIK | money/economics/statistics, a few big numbers compared | looks-a |
| TERMINAL | scams/privacy/AI behind the screen, CRT logs | looks-a |
| LANTANG | an idea/rule carried by words alone, kinetic type | looks-b |
| FLATLIFE | everyday behaviour acted out by one relatable character | looks-b |
| CAIR | body/fluids: anything that fills, drains, flows, filters | looks-b |
| PETA | geography, borders, routes, "why here?" on a real map | looks-b |
| KLIPING | misinformation, hoaxes, internet behaviour | looks-b |
| LEMPUNG | food/kitchen science, making things, clay stop-motion | looks-b |
| KASET | analog-era media history (70s–2000s), VHS nostalgia | looks-b |
| PIKSEL | habits/progress as a 16-bit RPG quest | looks-b |
| TITIK | statistics/probability, counted unit by unit | looks-b |
| MABAR | gaming/gacha/app culture as a modern game story | looks-b |
| BABAD | real history acted out by a costumed cartoon cast | looks-c |
| SEMESTA | sky/space science as an illustrated picture book | looks-c |
| TUBUH | inside-the-body reactions with cute cell characters | looks-c |
| CHAT | a story lived in phone messages (scams, group chats) | looks-c |
| ANGKA | arithmetic rules acted out with physical numbers | looks-c |
| PAPAN | school maths "kenapa?" on a chalkboard | looks-c |
| ORBIT | one science question as a journey across scales | looks-d |
| TAJUK | present-day "why" proven with evidence, editorial | looks-d |
| CUAN | money mechanics with a deadpan joke | looks-d |
| KONGLO | a company/brand/fortune rising and falling, documentary | looks-d |
| BATIN | why the mind does X, through a study drawn as a story | looks-d |
| SENYAP | city horror series, cold silhouettes/reflections | looks-e |
| PELITA | kampung folklore horror in one flame's light | looks-e |
| MERINDING | teen horror on a phone (kos, group chat) | looks-e |
| PENDAR | relationships/family told softly at night | looks-e |
| TEDUH | quiet reflection: the person everyone leans on | looks-e |
| HENING | wordless A-vs-B comparison, tube figures on black | looks-e |
| LIDI | everyday behaviour, outline stick cartoon + head stage | looks-e |
| TEMARAM | heavy truths through type, gold-rimmed silhouettes | looks-e |
| PIKTO | one idea per screen as a moving pictogram diagram | looks-e |
| LAWAS | kampung horror, Java 1990s, paper cut-out dolls | looks-e |
| SUAR | horror on the night road | looks-e |
| LILIN | kampung horror with clay figurines | looks-e |
| JELAGA | dread told as a public warning, soot room | looks-e |

Script signals (years, "kenapa…", OTP, percentages, place names, …) per look are in `detail/looks-42.md` and in each look's detail section.

## Detail Files

Skill-root-relative. Open with `muse.read` when building that look or when the topic below is in play.

- `detail/styles/shared-landscape-halus.md` — full per-look label list, Landscape 16:9 (v1.11), shared helpers, HALUS (v1.16). Open for the full landscape/shared/HALUS text and exact topic labels behind the summaries above.
- `detail/styles/looks-a.md` — ARSIP, BLUEPRINT, SKETSA, MIDNIGHT/MINIATUR, HIKAYAT, GEOMETRIK, TERMINAL, and the reference-demos list at the end. Open before building any of these.
- `detail/styles/looks-b.md` — LANTANG, FLATLIFE, CAIR, PETA, KLIPING, LEMPUNG, KASET, PIKSEL, TITIK, MABAR. Open before building any of these.
- `detail/styles/looks-c.md` — BABAD (incl. v1.13 modular costume/casting), SEMESTA, TUBUH, CHAT, ANGKA, PAPAN. Open before building any of these.
- `detail/styles/looks-d.md` — ORBIT, TAJUK, CUAN, KONGLO, BATIN (v1.19). Open before building any of these.
- `detail/styles/looks-e-horror-reflective.md` — SENYAP, PELITA, MERINDING, PENDAR, TEDUH, HENING, LIDI, TEMARAM, PIKTO, LAWAS, SUAR, LILIN, JELAGA. Open before building any of these.
- `detail/looks-42.md` — full §4A table (story, signals, kit contents per look), all disambiguations, place builders, dark/horror rules, per-look sound commands. Open when choosing between looks or checking a kit's contents.
- `detail/runtime-and-format.md` — FORMAT (landscape) and WHERE THIS RUNS (chat sandbox vs local vs other agents), preflight/Step 0. Open when landscape/both formats are asked or before rendering in a new environment.
- `detail/production-qc.md` — bootstrap, contract, workflow, visual grammar, composition, motion/audio rules, Remotion practices, release gates A–I, delivery/iteration. Open when bootstrapping a project, planning scenes, mixing, or running QC gates.
