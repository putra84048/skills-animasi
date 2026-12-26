# Kreatorlab Motion Graphics — named looks (v1.6–v2.3)

The skill stays **adaptive**: every video gets its own storyboard. Named looks are complete visual and sonic languages — palette, type, world/camera grammar, signature moves, captions, music bed and SFX — to commit to for one video. 42 named looks in total (counted 2026-12-16: MIDNIGHT–PENDAR, 33 looks, plus TEDUH, HENING, LIDI, TEMARAM, PIKTO and LAWAS, SUAR, LILIN, JELAGA). They ship as code kits in the starter (`src/styles/<look>/kit.tsx`, unpacked by bootstrap). Read the chosen look's full section in a detail file (see Detail Files) before building; that is the difference between "uses the colours" and "looks like the demo".

## Picking a look — zero-prompt rules

- Pick the look yourself from the script. **Never ask "which style?"**. If the buyer wrote "pakai gaya ARSIP" / "style blueprint" / "gaya sketsa" (any spelling), that look wins.
- One look per video. Borrow a building block from another look only after redrawing it in the chosen language (a chart in SKETSA is a hand-drawn `Pie`, not a clean SVG chart).
- When two looks fit equally, choose the one whose **signature move can show the payoff**: stamp verdict → ARSIP; mechanism locking → BLUEPRINT; feeling made visible → SKETSA; legend played out → HIKAYAT; number that changes everything → GEOMETRIK; what happens on the other screen → TERMINAL; one word that stretches/squeezes → LANTANG; character acting it out → FLATLIFE; filling/draining/flowing → CAIR; line drawn on a map → PETA; clipping slapped and stamped → KLIPING; modelled/pinched/baked by hand → LEMPUNG; tape rewound to the past → KASET; bar filling/level gained → PIKSEL; many units counted one by one → TITIK; button pressed one more time → MABAR; costumed cast acting what happened → BABAD; shadow/orbit/ray in an illustrated sky → SEMESTA; cute cell/organ reacting inside the body → TUBUH; message popping on a phone and the face reading it → CHAT; maths acted out with numbers as objects → ANGKA; chalkboard lesson with a class asking "kenapa?" → PAPAN; reflection/silhouette that should not be there → SENYAP; flame that freezes and a shadow missing → PELITA; phone showing what cannot be happening → MERINDING.
- Horror series with `[BERSAMBUNG]`: city night, silent silhouettes, long holds → SENYAP; kampung folklore in oil-lamp light, huge shadows → PELITA; cartoon teen + group chat → MERINDING. A legend told with wonder, not fear → HIKAYAT; a scam/comedy lived on a phone → CHAT.
- Name the look in the delivery message (first line, e.g. "gaya ARSIP"); the one-line reason goes into production notes. Do not announce it before the video exists.

Key disambiguations: ARSIP = investigation of the past (evidence, suspects, verdict); HIKAYAT = told legend/chronicle (wonder, moral); BABAD = documented event acted by a costumed cast with comic timing. SKETSA = inner reflective feeling; FLATLIFE = upbeat everyday story with protagonist and props; BATIN = mind explained through a study/experiment on one travelling ink canvas; PENDAR = what two people do for each other, no study. GEOMETRIK = few big money/economy numbers compared; LANTANG = rule/phrase/argument carried by words; TITIK = many individual units or probability; ANGKA = arithmetic operation/rule explained by doing it; PAPAN = school "kenapa?" answered on a board to a class. MINIATUR = life inside one place; PETA = relations between places (borders, routes, distances). ARSIP vs KLIPING: past investigation vs media/rumours/internet now. ARSIP vs KASET: documents vs remembering the 70s–2000s through TV/tape. PIKSEL = retro quest about progress over time; MABAR = today's games/apps/gacha with "kamu" as player. FLATLIFE vs LEMPUNG: modern consumer life vs food/making/kitchen, child-friendly warmth. TUBUH = characters acting inside the body; CAIR = quantity that fills/drains/flows; FLATLIFE = behaviour outside the body. CHAT = story on the victim's own phone; TERMINAL = system behind the screen (logs, code, data); KLIPING = rumours/hoaxes in public media. SEMESTA = illustrated sky picture book (eclipses, Moon phases, seasons, sky myth then science); ORBIT = science question (speed/size/scale, "why don't we feel it") as one camera journey across scales; BLUEPRINT = machine internals as technical section. TAJUK = present-day "why" proven with evidence (study, chart, source) as editorial video-essay; ARSIP = past case file; KLIPING = zine collage of rumours. CUAN = money mechanics acted by a deadpan mascot in a toy economy; GEOMETRIK = big numbers on a grid; FLATLIFE = consumer behaviour acted by a person. KONGLO = company/brand/fortune rise-and-fall as serious illustrated documentary; BABAD = war/siege/king acted for laughs by chibi cast; PETA = map itself is the story. Dark reflective v2.3: TEDUH quiet rooms at night; HENING white tube figures on black, top/bottom split; LIDI outline stick cartoon, dusk street + spotlight-in-head; TEMARAM gold-rimmed silhouettes, big Cinzel words; PIKTO white pictograms on black, one diagram per sentence. Horror v2.3: LAWAS paper cut-out kampung, Java 1990s; SUAR night road, faceted figures, light as actor; LILIN clay kampung diorama (drawn imitation, not photoreal clay); JELAGA soot room, black stick people, warning-card storytelling.

## Look index

| Look | Pick it when | Ships as |
|---|---|---|
| MIDNIGHT | what-if simulation, money, privacy, apps, social systems, suspense | v1.5 kit + `theme.ts` (`C`) |
| MINIATUR | places, cities, environment, crowds, policy changing an area | `IsoCity` + layered 2.5D |
| ARSIP | history, origins, myths vs facts, "siapa pelakunya?", records/dates | `src/styles/arsip/kit.tsx` |
| BLUEPRINT | how something works: machines, infrastructure, safety, tech internals | `src/styles/blueprint/kit.tsx` |
| SKETSA | psychology, habits, feelings, social behaviour, warm reflective topics | `src/styles/sketsa/kit.tsx` |
| HIKAYAT | legends, folklore, Nusantara history, myth vs science | `src/styles/hikayat/kit.tsx` |
| GEOMETRIK | money, economics, business, statistics, comparisons | `src/styles/geometrik/kit.tsx` |
| TERMINAL | scams, privacy, AI, hacking awareness, behind the screen | `src/styles/terminal/kit.tsx` |
| LANTANG | idea/law/rule of thumb, punchy opinion where words carry it | `src/styles/lantang/kit.tsx` |
| FLATLIFE | everyday behaviour/consumer psychology via one relatable character | `src/styles/flatlife/kit.tsx` |
| CAIR | body/health/biology, volume, flow/fill/drain/filter | `src/styles/cair/kit.tsx` |
| PETA | geography/"why here?", borders, routes, places on a real map | `src/styles/peta/kit.tsx` |
| KLIPING | misinformation, viral rumours, media literacy, internet behaviour | `src/styles/kliping/kit.tsx` |
| LEMPUNG | food/kitchen science, how something is made, cute biology | `src/styles/lempung/kit.tsx` |
| KASET | media/gadget/pop-culture history, analog era 70s–2000s, nostalgia with facts | `src/styles/kaset/kit.tsx` |
| PIKSEL | habits, progress, streaks/levels, gamification, number myth busted | `src/styles/piksel/kit.tsx` |
| TITIK | statistics/probability, surprising numbers, unit-by-unit showing | `src/styles/titik/kit.tsx` |
| MABAR | gaming/app culture, gacha, dark patterns, life-as-game | `src/styles/mabar/kit.tsx` (+`./props`) |
| BABAD | real history for fun with costumed cast: wars, kings, colonial history | `src/styles/babad/kit.tsx` (+`./props`) |
| SEMESTA | sky/space as illustrated picture book: eclipses, phases, orbits, sky myth→science | `src/styles/semesta/kit.tsx` (+`./props`) |
| TUBUH | inside-the-body reactions with cute characters | `src/styles/tubuh/kit.tsx` (+`./props`) |
| CHAT | story on a phone/between people: scams, chats gone wrong, group comedy | `src/styles/chat/kit.tsx` (+`./props`) |
| ANGKA | maths made physical: arithmetic rules, puzzles, calculations walked through | `src/styles/angka/kit.tsx` (+`./props`) |
| PAPAN | school maths "why is it like this?" in a classroom | `src/styles/papan/kit.tsx` (+`./props`) |
| ORBIT | science journey across scales: speed, size, age, "why don't we feel it" | `src/styles/orbit/kit.tsx` (+`./sets`,`./props`) |
| TAJUK | present-day "why" with evidence, editorial video-essay | `src/styles/tajuk/kit.tsx` (+`./sets`,`./props`) |
| CUAN | money mechanics with deadpan joke, toy economy | `src/styles/cuan/kit.tsx` (+`./sets`) |
| KONGLO | business/empire history as illustrated documentary | `src/styles/konglo/kit.tsx` (+`./props`,`./sets`) |
| BATIN | why the mind does X, through a study as drawn story | `src/styles/batin/kit.tsx` (+`./sets`) |
| SENYAP | city horror series, cold/slow, fear via light/reflection/silhouette | `src/styles/senyap/kit.tsx` (+`./figure`,`./sets`) |
| PELITA | kampung/folklore horror in one flame's light | `src/styles/pelita/kit.tsx` (+`./props`,`./sets`) |
| MERINDING | teen horror on a phone: kos/dorm/school, group chat, midnight message | `src/styles/merinding/kit.tsx` (+`./cast`,`./sets`,`./phone`) |
| PENDAR | relationships/family/feelings softly, contrast or small acts of love | `src/styles/pendar/kit.tsx` (+`./figure`,`./sets`) |
| TEDUH / HENING / LIDI / TEMARAM / PIKTO (5 looks) | dark reflective short (20–40 s): quiet rooms / tube figures / stick cartoon / gold-rim silhouettes / pictograms | `src/styles/gelap.tsx` shared + `src/styles/<look>/` |
| LAWAS / SUAR / LILIN / JELAGA (4 looks) | v2.3 horror: paper kampung 1990s / night road / clay kampung / soot room warning | `src/styles/<look>/` (`kit.tsx`/`doll.tsx`/`figure.tsx`/`sets.tsx` per look) |

## Labels, disclaimers and accuracy

A what-if keeps `SIMULASI`; factual pieces use their topic label (per-look label, disclaimer and scale-note wording is in each detail section — e.g. ARSIP "BERKAS · FAKTA", BLUEPRINT "CARA KERJA", GEOMETRIK money-math disclaimer, CAIR/TUBUH medical disclaimer near health advice, MABAR HUD counter + `[SYSTEM]` lines with gacha topics as education never spend-encouragement, BABAD year/name and "konon" for undocumented anecdotes, SEMESTA/ORBIT "tidak sesuai skala" notes, PAPAN theory as "TEORI" + "belum ada bukti pasti", TAJUK source lines + KONON chip, CUAN deadpan asterisk for simplified causes and never real rupiah notes, KONGLO plain historic lettering only). Horror/dark looks: no topic label — series header + "cerita fiksi" chip suffice; never gore, mock real religious figures, or use real brands (MERINDING's app is generic **Sapa**). Money/security pieces are education, never advice or attack instructions. Facts go through the accuracy gate: myths and history are where errors hide. Brand may appear (tab/header/end card) but palette stays; do not recolour ARSIP paper or BLUEPRINT blue unless asked.

## Sound, cues and frame discipline (every look)

- **SFX density:** about 25–45 cues per minute (horror/dark looks at the low end, see their sections). Not every block/card/line needs a sound: one per scene entrance, key reveal and payoff; let music carry the rest (54 cues in 44 s sounded busy).
- **Cue words carefully.** `at('jadi')` returns the *first* "jadi". For common words use a two-word phrase (`at('jadi mana')`) or an occurrence index (`at('jadi', 1)`), and check the printed word list. Whole-word matching: `at('butuh')` does not find "butuhkan".
- **Never land on an empty frame.** When the camera arrives, the main object is already there; words reveal *details*. Content covers most of the safe area (portrait y 170–1460; landscape x 110–1810, y 64–960). A bare board/grid/page reads as broken: size objects up. A sheet/card/panel that lands before its rows are spoken shows ghost rows (icon + label, ~35 % opacity, dashed outline) that pop to full on their word.
- **Flicker sources (found by `flicker-scan`):** shared `shake()` jitters ~14 Hz and reads as blinks at 60 fps — keep short/small or use a slower local punch (≤6 Hz; BABAD/MABAR kits provide their own). Counters/odometers tick ≤20 Hz, never change digits every frame. Fast spins strobe — cap rotation. Slams start ≤1.6× and ease in over ~5 frames, not 1.9× for one frame. Intentional stop-motion holds (KLIPING, LEMPUNG) are not blinks; a real blink is an `at`/`out` pair flipping inside one hold.
- Old label/pill/card at the same spot must be fully gone (≥0.3 s) before the next lands there, or put the new one at a different height.

## Landscape 16:9 and HALUS — general rules

Portrait 1080×1920 is default. For landscape set `"format": "landscape"` in `src/project.json` and compose for 1920×1080; every look has a wide reference (`Look-<LOOK>-Wide`, or `npm run style-preview-wide` / `kit-preview-wide`). `useFrame()` gives `W, H, wide, cx, cy, safe, captionY, captionW, pick(portrait, landscape)`. Frame-sized pieces (backgrounds, grids, overlays, cameras, transitions, captions) size themselves; placed pieces (cards, stamps, charts, characters, labels) need wide positions. Safe area in 16:9: x 110–1810, y 64–960; split into visual ≈⅔ + text column ≈⅓ (or side-by-side pair), not one centred column. Portrait-stacked camera stations become left-to-right; keep moves in VO pauses. QC wide stills like portrait: empty sides, artwork edges inside frame, captions over artwork, text outside safe area. Per-look landscape recipes are in the detail files.

HALUS (`src/lib/halus.tsx`, v1.16): the picture never freezes — scenes drift slowly while captions/HUD/titles/screen-locked overlays stay still. Switch `"halus"` in `src/project.json`: `"auto"` (default), `"full"`, `"drift"`, `"off"` (off = v1.15 pixel-identical). Cast/set looks (MINIATUR, FLATLIFE, MABAR, BABAD, SEMESTA, TUBUH, CHAT, PAPAN) are `full` by default (soft contact/panel shadows, top-light/vignette under captions, blurred foreground props, idle life, zoom-dissolve); others are `drift`; signature transitions never change. Colours stay flat: no glow, coloured gradients or blur on artwork. Some looks have their own always-moving camera and ignore `"halus"` (ORBIT, TAJUK, CUAN, KONGLO, BATIN, SENYAP, PELITA, MERINDING, PENDAR, dark/horror v2.3 — see their sections). QA: `npm run halus-ba -- <LOOK>` (or `--all`, `--wide`).

## Shared helpers — `src/styles/shared.tsx`

`useTime()` → `{t, frame, fps}`; `p(t,a,b)`, `pb` (overshoot), `pio` (in-out) — 0→1 progress in seconds, the whole animation language; `camera(t, startPose, moves)` + `<World pose offset h>` (one world, one camera; `Move={from,to,x?,y?,s?,r?}`, moves in pauses; `(x,y)` lands at screen centre 540/960 portrait, 960/540 landscape); `useFrame()` (see above); `shake(t, impacts, amp)` as `World` offset; `drawOn(q)` (spread on SVG stroke; it sets `pathLength`/`strokeDasharray`/`strokeDashoffset`/`opacity` — never pass those props on the same element, TS2783; extra opacity on a wrapping `<g>`, dashed draw-on via growing `clipPath`); `roughLine/roughEllipse/roughRect/spline` (seeded hand-drawn geometry); `noise(freq,octaves,seed,size)` (tileable SVG noise); `PAGES`/`pagesFor(words)`/`pageAt(t,pages)` (word-synced captions from `src/words.json`); `<StyleFonts/>` (registers all kits' fonts; render once next to `<FontFaces/>` for a named look). Fonts are SIL OFL (licences in `public/fonts`); each look uses exactly its own families — per-look font names are in its detail section. Preview kits: `npm run style-preview` → `out/styles/sheet.jpg`; wide: `npm run style-preview-wide`; one look: `Look-<LOOK>` / `Look-<LOOK>-Wide`.

## Building a named-look video (checklist)

1. Pick the look (index above), read its detail section (and its Landscape note when 16:9; set `"format":"landscape"` first).
2. `npm run style-sfx -- <look>` once in the project.
3. In `Main.tsx`, render `<StyleFonts/>` (plus the look's own font component/hook where its section says so) and build scenes from the kit, timed with `at('phrase')` / `at('phrase', nth)` / `endOf()` from `src/lib/words.ts`. Captions: the look's `<Caption t={t} pages={PAGES}/>`, not `WordCaptions` (exceptions in per-look sections, e.g. LANTANG kinetic lines are the captions).
4. Write `src/audio-plan.json` sections (mood + energy) and `sfxCues` using `audio/sfx/<look>/<name>.wav`, then `npm run style-score -- <look> src/audio-plan.json public/audio/music/<name>.wav` (or `npm run score` if the generic bed suits better), set `musicFile`, `npm run auto-duck`. `style-score` refuses to overwrite an existing bed: delete `public/audio/music/<name>.wav` before re-running after a plan change.
5. QC on `Mograph` stills (wide sheets in landscape). `style-preview(-wide)` only checks the kit.
6. v1.19+ looks (ORBIT, TAJUK, CUAN, KONGLO, BATIN) and v2.x looks: follow their sections on example wiring — several `references/examples/*.tsx` were written in the author's workspace and do not compile as-is; take wiring from the look's `demo.tsx` + starter `Main.tsx` (`src/words.json` is `{method,duration,words:[{word,start,end}]}`; `pagesFor(words,4,22)`; VO/music `<Audio>` + `musicGain`; SFX through `<SfxTrack/>` + `audio-plan.json`). Their kits have their own always-moving camera, so `"halus"` may not change them; `sfx-guard` keeps their cues under the VO.
7. Horror looks (SENYAP, PELITA, MERINDING, PENDAR, v2.3 dark/horror): write the script with the HOROR formula first where their section requires it; keep their SFX budgets and deliberate silences in `intentionalSilences`.
8. Local renders use `min(4, CPU cores)` workers; set `KREATORLAB_CONCURRENCY=<n>` to change it.

Render quality: kits follow `renderQuality()` (`quality:'full'|'lite'` wins; else software WebGL + ≤4 threads → 'lite'). Trade-offs/costs are per look in detail files — never render FULL-only looks (e.g. LEMPUNG) without a GPU.

## Detail Files

- `references/styles-detail/shared-landscape-halus.md` — full Landscape, shared-helpers and HALUS sections. Open with `muse.read` when composing in 16:9, using shared helpers, or setting `"halus"`.
- `references/styles-detail/looks-arsip-blueprint-sketsa-midnight-miniatur.md` — ARSIP, BLUEPRINT, SKETSA, MIDNIGHT, MINIATUR full sections (kit API, sound, pitfalls, HALUS, landscape). Open with `muse.read` before building any of these five.
- `references/styles-detail/looks-hikayat-geometrik-terminal-lantang-flatlife.md` — HIKAYAT, GEOMETRIK, TERMINAL, LANTANG, FLATLIFE full sections. Open with `muse.read` before building any of these five.
- `references/styles-detail/looks-cair-peta-kliping-lempung-kaset.md` — CAIR, PETA, KLIPING, LEMPUNG, KASET full sections. Open with `muse.read` before building any of these five.
- `references/styles-detail/looks-piksel-titik-mabar-babad-semesta.md` — PIKSEL, TITIK, MABAR, BABAD, SEMESTA full sections. Open with `muse.read` before building any of these five.
- `references/styles-detail/looks-tubuh-chat-angka-papan.md` — TUBUH, CHAT, ANGKA, PAPAN full sections. Open with `muse.read` before building any of these four.
- `references/styles-detail/looks-orbit-tajuk-cuan-konglo-batin.md` — ORBIT, TAJUK, CUAN, KONGLO, BATIN full sections. Open with `muse.read` before building any of these five.
- `references/styles-detail/looks-senyap-pelita-merinding-pendar.md` — SENYAP, PELITA, MERINDING, PENDAR full sections. Open with `muse.read` before building any of these four.
- `references/styles-detail/looks-dark-reflective-horror-v23.md` — TEDUH, HENING, LIDI, TEMARAM, PIKTO and LAWAS, SUAR, LILIN, JELAGA full sections. Open with `muse.read` before building any of these nine.
- `references/styles-detail/reference-demos-and-checklist.md` — reference-demo episode list through PENDAR (v2.2, with runtimes); later looks list their reference episode in their own detail section. Open with `muse.read` when you need an example episode's structure. The building checklist is in this file above.
