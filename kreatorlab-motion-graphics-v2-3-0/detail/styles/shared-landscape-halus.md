# Kreatorlab Motion Graphics — shared rules detail

Landscape 16:9 (v1.11), shared helpers (`src/styles/shared.tsx`), HALUS (v1.16), and the full per-look label list. The router (`references/STYLES.md`) summarises the rules and holds the look index; the full §4A table and disambiguations live in `detail/looks-42.md`. Open this file for the full landscape/shared/HALUS text and exact topic labels before building.

## Labels — full per-look list

Labels: a what-if keeps `SIMULASI`; a factual piece uses a topic label instead (ARSIP: "BERKAS · FAKTA", BLUEPRINT: "CARA KERJA", SKETSA: "PSIKOLOGI", HIKAYAT: "LEGENDA" while the legend is told and "SAINS"/"SEJARAH" when facts take over, GEOMETRIK: "FAKTA & ANGKA" + "ILUSTRASI · BUKAN SARAN KEUANGAN" for money math, TERMINAL: "EDUKASI · KEAMANAN", LANTANG: none needed (a small folio with the topic name is enough), FLATLIFE: "PSIKOLOGI" / "SAINS SEHARI-HARI", CAIR: "SAINS · TUBUH" + "ILUSTRASI · BUKAN SARAN MEDIS" for health, PETA: "GEOGRAFI" / "SEJARAH", KLIPING: "MEDIA · CEK FAKTA", LEMPUNG: "SAINS DAPUR" / "SAINS SEHARI-HARI", KASET: a TV-style bug like "KANAL 9 · ARSIP" (invented, never a real channel), PIKSEL: "QUEST" / chapter tabs, TITIK: "DATA" + the unit legend ("● = 1 HARI"), MABAR: the HUD counter chip ("TARIKAN 10", "PATUK 20") + `[SYSTEM]` lines; gacha/gambling-like topics are education, never encouragement to spend, BABAD: the year `Title` + a name `Ribbon` ("1628", "SULTAN AGUNG"); anecdotes that are not well documented carry "konon", SEMESTA: none needed (pills name the bodies: MATAHARI, BUMI, BULAN, UMBRA); a sky myth is said with "katanya" and drawn on a story page, and an angle or distance drawn bigger than real carries "digambar dilebihkan" / "tidak sesuai skala", TUBUH: square-bracket labels name the cast (`[TRPV1]`, `[KAPSAISIN]`); health advice carries "ILUSTRASI · BUKAN SARAN MEDIS", CHAT: none needed (the app chrome is original and generic: "Obrol", "BANK"; a real news fact gets a source line), ANGKA: none needed (the equation lane is the headline; maths claims go through the accuracy gate), PAPAN: none needed (the board is the headline); a theory is written as "TEORI" + "belum ada bukti pasti". Money and security pieces are education, never advice or attack instructions. Facts still go through the accuracy gate: myths and history are where errors hide. New in v1.19 — ORBIT: none needed (section pills name the chapters: "Rotasi Bumi", "Gravitasi"; tags name things in the picture); a size or distance drawn bigger than real carries "tidak sesuai skala", a what-if is a cartoon "kalau…" beat; TAJUK: topic chips in ink/yellow bars ("KATA PENELITI", "PALING LAKU"), a grey source line for every study ("Sumber: Anderson & Simester, 2003 · disederhanakan"), "ilustrasi, bukan data" on illustrative charts, a red **KONON** chip + "belum pasti" for uncertain stories, "ILUSTRASI · BUKAN SARAN KEUANGAN" when money advice is near; CUAN: hand-lettered marker titles + `Slam` words; money pieces carry "ILUSTRASI · BUKAN SARAN KEUANGAN", a simplified cause gets the deadpan asterisk ("INFLASI*" + "*salah satu penyebab"), toy-economy numbers are illustrations; real rupiah notes are never drawn (only "Rp"); KONGLO: historic marks as plain lettering only (no modern logos), generic period figures (no portraits), "konon" for unproven anecdotes; "ILUSTRASI · BUKAN SARAN KEUANGAN" when the story turns into money/investment advice; BATIN: a grey hand-written "Konon..." on an anecdote that is told rather than documented; every study named on screen gets a small `SourceLine` (authors + year) and the end card a "Sumber: …" strip; mental-health treatment advice (if ever near) carries "ILUSTRASI · BUKAN SARAN MEDIS". New in v2.1 — SENYAP, PELITA, MERINDING: no topic label; the series header (title + "BAGIAN n DARI m") and a "cerita fiksi" chip (names and places invented) are enough; never gore, never a real religious figure mocked, never a real brand (MERINDING's chat app is the generic **Sapa**).

The nine v2.3 looks carry no topic label beyond their own caption/header rules in `looks-e-horror-reflective.md`; the horror fiction indication ("cerita fiksi", invented names/places) applies to LAWAS, SUAR, LILIN and JELAGA as it does to SENYAP, PELITA and MERINDING.

---

## Landscape 16:9 in every look (v1.11)

Portrait 1080×1920 is the default. When the buyer asks for landscape (SKILL.md › FORMAT), set `"format": "landscape"`
in `src/project.json` and compose the episode for 1920×1080. Every look ships a wide reference: its demo re-composed
for 16:9 — `npm run stills -- --comp=Look-<LOOK>-Wide out/look 0.6 1.6 2.6 3.6` (one look) or
`npm run style-preview-wide` (all forty kit looks; MIDNIGHT/MINIATUR: `npm run kit-preview-wide`). Each look's detail section
ends with a **Landscape** note: read it together with the portrait rules in `references/STYLES.md`.

- `const fr = useFrame()` gives `W`, `H`, `wide`, `cx`, `cy`, `safe`, `captionY`, `captionW` and `pick(portrait, landscape)`.
  Write layouts as `x={fr.pick(540, 1240)}` or branch whole scenes on `fr.wide`; one episode file can hold both formats.
- Kit pieces that cover the frame (backgrounds, paper/desk/grids, overlays, `World`/cameras, transitions, captions) size
  themselves to the composition. Pieces placed with x/y (cards, stamps, charts, characters, labels) are placed by you.
- The portrait coordinates in `references/examples/` are for 1080×1920. In 16:9 the safe area is x 110–1810, y 64–960;
  "Never land on an empty frame" now means content covers most of that wide area — split it into a visual (≈ ⅔) and a
  text/label column (≈ ⅓), or a side-by-side pair, rather than one centred column.
- Camera stations in a world laid out for portrait (stacked top to bottom) become stations laid out left to right, so
  the camera trucks horizontally; keep moves in the pauses as before.
- QC the wide stills like the portrait ones: empty sides, artwork edges (a desk or page that ends inside the frame),
  captions over artwork, text outside the safe area.

## Shared helpers — `src/styles/shared.tsx`

| Helper | Use |
|---|---|
| `useTime()` | `{t, frame, fps}` with `t` in seconds |
| `p(t, a, b)`, `pb` (overshoot), `pio` (in-out) | 0→1 progress between two times (seconds); the whole animation language is built from these |
| `camera(t, startPose, moves)` + `<World pose offset h>` | one world, one camera. `Move = {from, to, x?, y?, s?, r?}`; put moves in the **pauses** between spoken phrases. `(x, y)` lands at screen centre (540, 960 portrait / 960, 540 landscape) |
| `useFrame()` | canvas size and layout helpers for the current format (see Landscape above) |
| `shake(t, impacts, amp)` | decaying shake after stamp/clamp impacts; pass as `offset` to `World` |
| `drawOn(q)` | spread on any SVG stroke to draw it on (`pathLength` normalised). It sets `pathLength`, `strokeDasharray`, `strokeDashoffset` and `opacity`: never pass those props on the same element too (TypeScript error TS2783). Put an extra opacity on a wrapping `<g>`, and for a dashed line that draws on, reveal it with a growing `clipPath` instead |
| `roughLine`, `roughEllipse`, `roughRect`, `spline` | hand-drawn geometry, seeded (deterministic) |
| `noise(freq, octaves, seed, size)` | tileable SVG noise as a CSS background (paper, desk, cork, grain) |
| `PAGES` / `pagesFor(words)` / `pageAt(t, pages)` | word-synced caption pages from `src/words.json`; every look's `Caption` takes `pages` |
| `<StyleFonts />` | registers the style fonts of all forty kit looks; render it once next to `<FontFaces />` when a named look is used |

Fonts (all SIL OFL, licences in `public/fonts`): ARSIP `'Arsip Head'` Playfair Display 400–900 + `'Arsip Type'` Courier Prime 400/700 · BLUEPRINT `'BP Head'` Space Grotesk 300–700 + `'BP Mono'` IBM Plex Mono 500/600 · SKETSA `'Sketsa Head'` Caveat Brush + `'Sketsa Hand'` Patrick Hand · HIKAYAT `'Hik Head'` Cinzel + `'Hik Text'` Cormorant Garamond · GEOMETRIK `'Geo Head'` Archivo (variable width: `fontStretch` 62–125%) + `'Geo Text'` Inter · TERMINAL `'Term Head'` VT323 + `'Term Mono'` JetBrains Mono · later looks list their families in their own section (e.g. TUBUH `'Tub Head'` Baloo 2 + `'Tub Text'` Nunito · CHAT `'Chat UI'` Inter + `'Chat Head'` Plus Jakarta Sans 800 · ANGKA `'Ngk Num'` Inter · PAPAN `'Pap Chalk'` Kalam + `'Pap Head'` Baloo 2). Each look uses exactly its own fonts.

Preview the kits: `npm run style-preview` → `out/styles/sheet.jpg` (composition `StyleGallery`, never delivered); landscape: `npm run style-preview-wide` → `out/styles-wide/sheet.jpg`. One look: `Look-<LOOK>` / `Look-<LOOK>-Wide`.

---

## HALUS — smooth layer in every look (v1.16)

`src/lib/halus.tsx`. The picture never freezes: each scene drifts slowly (push-in / gentle pull-back, small pan) while
captions, HUD, title cards and screen-locked overlays stay still. Looks with a cast and a set — MINIATUR, FLATLIFE,
MABAR, BABAD, SEMESTA, TUBUH, CHAT, PAPAN — are `full` by default: also soft ink-tinted contact and panel shadows,
a light top-light/vignette under the captions, blurred foreground props, livelier idle (breathing squash, head sway)
and zoom-dissolve where the scene change used to be a plain whip/slide/drop. Every other look is `drift`; signature
transitions (eraser wipe, wave-flood, dough-slap, page flip, strata wipe, iris…) never change. Colours stay flat:
no glow, no coloured gradients, no blur on the artwork itself.
- Switch: `"halus"` in `src/project.json` — `"auto"` (default), `"full"`, `"drift"`, `"off"` (`off` = v1.15 pixel-identical).
- Build scenes through the look's own helper (named in its detail section) so HALUS comes for free; looks with their own always-moving camera ignore the switch (listed in `references/STYLES.md`); one continuous camera
  shot keeps one drift index `i`, a new `i` belongs at a cut.
- QA: `npm run halus-ba -- <LOOK>` (or `--all`, `--wide`) renders the look's demo off vs on side by side.

