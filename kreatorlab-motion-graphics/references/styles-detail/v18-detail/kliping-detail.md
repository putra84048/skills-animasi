# KLIPING detail — full kit, pitfalls, landscape (v1.8 / v1.11 / v1.16)

Full reference for building KLIPING. Essentials are in `../v18.md`; open this file with `muse.read` before building KLIPING sheets, held-clock pieces, or wide shots.

**Look.** A kraft-paper desk (`Desk`: noise + corrugated fibres) under torn paper scraps with a white fibre edge, newspaper clippings, tape strips, halftone cut-outs (people, robot, faces), rubber-stamp verdicts, star stickers, ransom-note letters cut from different "magazines" and red/cobalt marker scribbles; a `GRAIN` multiply overlay on top. Each chapter is a new coloured **torn sheet slapped over the frame** (`Sheet`). Palette `Q` (= `KLIPING`): kraft `#C8A27C`, paper `#FBF8F1`, ink `#151515`, pink `#FF7EB6`, cobalt `#2F4BFF`, mustard `#F2B705`, mint `#5ED6A6`, red `#F0442E`; newsprint neutrals `news #E4DED2`, `grey #B9B3A8`, `greyInk #7D776E` for "plain/boring" beats. Mint is too light as ink: use `#13A06C` for "BENAR" text and stamps. Signature moves: ransom letters landing one by one, scraps slapping down (scale 1.18 → 0.96 → 1 over two holds), a stamp slamming the verdict, marker circles/arrows drawing on, a sheet slap per chapter, photocopies bursting out, pieces torn off the page.

**Type.** `'Klip Fat'` Abril Fatface (clipping headlines, big words) + `'Klip Block'` Bungee (labels, stamps, numbers) + `'Klip Hand'` Kalam Bold (marker notes, captions). `Ransom` also borrows `'Geo Head'` Archivo and `'Arsip Type'` Courier Prime per letter; all are registered by `<StyleFonts />`.

**World and camera.** Everything visual runs on a **12 fps held clock**: `const h = makeHold(frame, fps)` once per frame, pass `h` to every kit piece, animate with `hp(h, a, b)`, and give `camera(h.tq, …)` / `shake(h.tq, …)` the held time too, so the camera also steps. Chapters: `<Sheet h at={landing} color from seed dots corner>` wraps a `World`. The sheet slides in during the two holds before `landing`. Render chapter *i* while `h.tq ∈ [landing_i − 3/12, landing_{i+1} + 2/12)`, in time order so the newest is on top. Inside a chapter, use a slow drift (s 1 → 1.04, r ±0.5) and, for a 2nd/3rd panel of the same sheet, a horizontal whip-pan (x += 1200 in 0.3–0.4 s, `World w={2400|3600}`). Change the sheet colour every chapter (paper, cobalt, pink, mustard, ink, red, mint, news).

**Kit (`src/styles/kliping/kit.tsx`).**
- Clock: `makeHold(frame, fps)` → `{t, tq, n, jig}` · `on(h, at)` / `since(h, at)` (rounded to the nearest hold) · `hp(h, a, b)` eased held progress · `slap(h, at, big)` · `glued(landing)` = landing − 0.5 for pieces carried by a sheet.
- Paper: `Desk` · `Sheet` · `Scrap` (`x y w hgt color rot seed halftone out z`, children centred) · `Tape` · `Clipping` (`head`, `photo` tint or `false`, `lines`, `grey`, `color`, children overlay e.g. a `Stamp`) · `TornBar` (strip growing to `L` over `dur`: bars, race lanes) · `Slip` (tiny news slip, cheap by the dozen) · `TextLines` · `Photo` · `Dots` (halftone pattern def) · `torn(w, h, seed)` · `GRAIN`.
- Words: `Ransom` (`text size x y seed per rot avoid out`; `per` = seconds per letter, 0 = all at once; `avoid` = the sheet colour so no letter vanishes) · `Note` (Kalam marker note) · `Caption`.
- Ink: `Ink` (full-size SVG layer; `w` for wide worlds) + `Marker` (`d at dur color width`) + `arrowHead(x, y, deg)` · `Stamp` (centred on x, y: `text color size rot round blend`) · `Burst` (star sticker).
- Cut-outs: `Cut` (generic slap-in holder) · `Person` (generic halftone bust: `w bg tone hair 0–4 glasses seed`) · `Face` (`kaget|takut|jijik|datar`) · `Robot` · `Phone` + `Bubble` (generic group chat, no app branding) · `PressCard` · `Badge` ("CEK FAKTA" n) · `Runner` (clipping on marker legs) · `Crowd` (block of tiny people) · `Scissors` · `Finger` · `StopSign` · `Stopwatch` · `Magnifier` (children shown in the lens) · `Off` (tears a group off in two holds at `out`; `z`) · `lerpPt`.

**Captions.** `Caption t pages top=1574`: a torn paper strip, Kalam Bold 58, the spoken word gets a mustard highlighter stripe, words not yet spoken at 35 %. It is **frame-exact** (`t`, never `h.tq`) and `nowrap`, so build pages with `pagesFor(words, 4, 22)`.

**Topic label.** "KLIPING · CEK FAKTA" on a small torn tag; a cited study gets a typewriter `Scrap` ("SUMBER: … · Jurnal, tahun").

**Sound.** `npm run style-sfx -- kliping` → `tape`, `tear`, `slap`, `snip`, `stamp`, `marker`, `crumple`, `paper`, `pop`, `ding`, `buzz`, `shutter`. Give `tear` to every sheet (landing − 0.16), `stamp` to verdicts and `slap` to big words; ~44/min was the ceiling on the demo. Bed: 86 BPM lo-fi boom-bap, swung hats, Rhodes, vinyl crackle, low-passed.

**Reference episode.** `references/examples/KLIPING_Hoaks-Lebih-Cepat.tsx` (69 s, 11 sheets) uses the demo workspace's `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()` from `src/lib/words.ts` and Main.tsx audio + `audio-plan.json` `sfxCues`. Do not copy its `draftNoAudio` input prop (the starter has `--silent-draft`).

**Pitfalls.**
- **Two clocks.** Graphics, `hp`, camera and shake use `h.tq`; captions use exact `t`. A caption on `h.tq` stutters, and a piece on `t` glides and breaks the stop-motion. Build the hold from the frame number (`makeHold`), not `Math.floor(t * 12)`: float error gives 4- and 6-frame holds.
- **Sheets must carry their content.** A piece with `at={landing}` is invisible while its sheet slides in, so the chapter arrives as a blank colour field. Glue the headline and main objects with `at={glued(landing)}`, and let the spoken words add details (bars, stamps, runners). Unmount the old chapter one hold after landing.
- **z-order through transforms.** Any wrapper with a `transform` (`Off`, a moving or scaling div) is its own stacking context: z-indexes inside it only count inside, so two faces inside an `Off` disappeared BEHIND a `z=2` grey clipping outside. Give the wrapper the z (`<Off z={8}>`, or `zIndex` on the moving div).
- **Ransom words are wide**: about 0.85 × `size` per letter including paper padding. Two words on one line collided ("126RIBU", "SAMACEPAT") or cropped "70%". Check letters × 0.85 × size + x ≤ 960, or put the second word on its own line.
- **Stamps.** `blend` (multiply) vanishes on dark sheets and colour photos: use `blend={false}`, size ≥ 48, placed over the text lines rather than the photo.
- **Fill the frame.** A headline plus one object on a big sheet reads as broken. Glue the chart frame, labels, lanes and props at landing. Keep text out of x > 960 from y ≈ 900 down, because the app buttons sit there.
- **Seeds are ids.** `Scrap` halftone ids come from `seed` + colour and `Person` ids from `seed`. Reuse a seed only for identical pieces.
- **Holds are not blinks.** Holds are intentional (flicker-scan: 0 blinks on 4152 frames). A real blink means an `at`/`out` pair flips inside one hold.
- **Similes still need a prop (buyer test v1.8).** On "seperti gatal yang minta digaruk" a pink sheet carried only a note and one small shape. When the VO compares or explains in the abstract, glue one big literal cut-out (a hand scratching, a magnifier, a clipping) that fills the sheet; the words only add the note.

**HALUS (v1.16):** drift only, stepped at 12 fps: wrap each scene's picture (Desk … grain) in `<KlipDrift h from to i>`; Caption outside. Sheet chapters: one KlipDrift per Sheet.

#### Landscape 16:9 (v1.11) — KLIPING

Wide reference: `Look-KLIPING-Wide`.

**Kit (portrait output unchanged).** `Sheet` sizes its torn paper to (W + 220)×(H + 280) and slides in from 0.74·(W + 120) (left/right, 1510 px) or 0.74·(H + 80) (top/bottom, 858 px); portrait keeps 1300×2200 and 1200/2000. `Ink` defaults to W×H (`w` for wide worlds). `Caption` without `top` → bottom-anchored (bottom 134 px), Kalam 56, still `nowrap` (pages of ≤ 4 words / 22 chars stay one line). `Desk`/`GRAIN` are inset-0 and need nothing; `Off`'s dy −1400 also clears a 1080 frame.

**Grid (a wide desk in three zones).**
- Left x 110–760: the ransom title (size ≈ 118 at y 66) over the main clipping (≈ 560×530 at y 250) with its stamp and marker ring.
- Middle x 760–1060: the sticker (`Burst`) above the reaction cut-out (`Face`) and its label scrap.
- Right x 1090–1810: a label strip as the zone header (y 124), a row of three 230×300 cut-out scraps (y 286) with name tags (y 576), and the marker note bottom-right with an arrow back to a tag.
- Content spans y 64–810; the caption sits below it on the desk.

**Chapters and camera.** Sheets slap the same way and keep the same timing; the slide travels 2040 px horizontally or 1160 px vertically. The world centre is (960, 540). A whip-pan between panels of one sheet moves x by W + 120 = 2040 per panel (portrait 1200) in 0.3–0.4 s, with `World w={2040·n}` and `Ink w={2040·n}`. Panel layouts follow the three-zone grid above.

**Type sizes.** Ransom words get wide fast: 7 letters at size 120 ≈ 740 px, so keep titles ≤ 9 letters per line or drop to size ≈ 100. Clipping heads 56–70, Bungee labels 42–52, Kalam notes 58–60 read well on a TV.

**Gotchas.**
- A `Sheet` is its own stacking context. Pieces with a z-index rendered OUTSIDE a newer sheet paint above it, so render each chapter inside its sheet, in time order, and unmount the old chapter a hold after landing (same as portrait).
- Cost is per element (drop-shadows, halftone patterns), not per pixel. A wide desk renders as fast as portrait: 60 frames took 2.9–3.7 s portrait vs 3.0 s wide.
- KLIPING has no LITE path.
