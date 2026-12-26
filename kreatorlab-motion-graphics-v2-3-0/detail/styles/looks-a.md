# Kreatorlab Motion Graphics — STYLES detail: looks-a.md

ARSIP, BLUEPRINT, SKETSA, MIDNIGHT/MINIATUR, HIKAYAT, GEOMETRIK, TERMINAL, and the reference-demos list at the end. Read the chosen look's section before building it.

---

## ARSIP — case file / documentary

**Look.** Papers on a dark wooden desk under a warm lamp (vignette), manila folders, newspaper front pages, sepia polaroids with tape, index cards, rubber stamps, red-marker circles and crosses, push-pins and red string on a cork wall. Palette `A`: desk `#1B1712`, paper `#EEE5D0`, card `#F5F0E3`, manila `#CFAE6E`, ink `#1E1C19`, red `#C22F26`, highlighter `#FFD54A`.

**Type.** Playfair Display 900 for headlines and names (newspaper voice); Courier Prime for every label, typed note and caption.

**World and camera.** One `World` holds a desk area and a tall cork wall. Group beats into **stations** (≈1300–1500 world px tall, content kept between screen y 170 and 1460). The camera pans between stations in VO pauses and pushes in slowly inside one. For a verdict, pull back over the whole wall (`s ≈ 0.24`) for about a second with a screen-space `Stamp` on top, then dive into the final station.

**Signature moves.** Headlines print line by line (`Reveal`); typed notes follow the voice (`TypeOn`); the key verdict word slams a `Stamp` with `shake`; `EvidenceTag` and yellow evidence markers point at the clue; a new suspect or link draws red string between `Pin`s; `Ring` / `MarkerX` draw on with the word they judge.

**Kit (`src/styles/arsip/kit.tsx`).**
- Surfaces: `Sheet` (paper with grain and aged edges), `Card` (drops in with `q`), `Tape`, `Pin`, `Polaroid` (taped photo, `label`), `TextBars` (fake newspaper columns).
- Type: `TypeOn` (typewriter with caret), `Reveal` (masked line).
- Marks: `Stamp` (`id` unique, `lines`, `at`; slams in, ink broken by noise, paper fill keeps it legible), `Ring`, `MarkerX`, `EvidenceTag`.
- Pictures: `Bust` (generic profile silhouettes: `helmet`, `beard`, `laurel`, `fringe` on a height chart), `Mugshot` (polaroid + bust + placard), `NameCard`, `CrowdPhoto` (halftone crowd), `CalendarPage` (wall calendar with day count, dashed missing days, evidence markers, circled day).
- `Caption`: torn paper strip, typed text, yellow highlighter on the spoken word (`top` default 1500).

**Sound.** `npm run style-sfx -- arsip` → `type`, `stamp`, `paper`, `scroll`, `pin`, `marker`, `string`, `bell`, `thud`, `shutter`, `tick`, `whoosh`. Map one-to-one: `TypeOn` → type, `Stamp` → stamp, sheet lands → paper, polaroid → shutter, pin → pin, `Ring`/`MarkerX` → marker, red string → string, a total/answer → bell, camera travel → whoosh. Bed: `npm run style-score -- arsip …`: noir pizzicato walking bass, clock ticks and vinyl crackle in D minor; `suspense/tense/dramatic` sections get eighth notes, `reflective/warm` drop the bass, a `hopeful` section resolves to major. Use `hopeful` for "kasus ditutup".

**Pitfalls (learned on the demo and in buyer tests).** Every station needs one big anchor (a polaroid, document or calendar 700–900 px wide) that is visible when the camera arrives: a header card alone looks empty. Not every card needs a sound: one `paper`/`shutter` per station entrance plus the stamps and typed notes, about 25–45 cues per minute, paper at gain 0.3–0.45. A stamp over a dark photo vanishes: put it on paper or rely on its paper fill. A stamp must not cover the words it judges: place it beside them. Card titles need `whiteSpace: 'nowrap'` and a size that fits. Captions sit at 1500, so keep station content above 1460 on screen. The whole-wall pull-back reads as a thin strip: keep it short. Silhouettes stay generic: never draw a real person's likeness.

**HALUS (v1.16):** drift only. Wrap each scene's desk picture in `<Drift t from to i>` with `<Desk />` first inside;
Caption (and any screen overlay) after it. World camera: multiply `pose.s` by `drift().z`, add `drift().px` to the offset.

#### Landscape 16:9 (v1.11) — ARSIP

Wide reference: `Look-ARSIP-Wide`.

**Kit API (v1.11).** `Caption` (torn strip): portrait unchanged (`top` 1500, 54 px, max 960). Landscape: **bottom-anchored** (bottom
edge 134 px above the frame edge → one line sits at y ≈ 837–946), max width 1400, 50 px; pass `top` to pin it in either format.
Every other piece (`Sheet`, `Card`, `Polaroid`, `Mugshot`, `CalendarPage`, `Stamp`, `Ring`, `MarkerX`, `Pin`, `EvidenceTag`, `NameCard`)
is placed by explicit world/screen coordinates and needs landscape positions. Desk texture/vignette layers are AbsoluteFills (fit any size).

**Station recipe.** A station is a 16:9 patch of desk or cork wall (≈ 1800×780 screen px at s ≈ 1) read left → right in three
columns: [case header `Sheet` ≈ 600×320 + a pinned `Card` under it] · [the **anchor** 560–900 wide: calendar, front page, big polaroid] ·
[suspect `Mugshot` 430×560 / second polaroid]. Content between screen y 80 and ≈ 780; the caption owns 830–950. Demo: `Look-ARSIP-Wide`.

**World and camera.** Lay stations **side by side** on one long desk/wall (e.g. x 0, 2100, 4200 …) instead of stacking 1300–1500 px
tall stations; the camera pans horizontally in VO pauses and pushes in ≤ 1.15 inside a station. Red string between `Pin`s gets
long horizontal runs — good for linking suspects across columns. Verdict pull-back: the wall is wide, so `s ≈ 0.35–0.45` shows it
(0.24 reads as a thin strip), with the screen-space `Stamp` ≈ (960, 420), w 800–900, beside — not over — the words it judges.

**Porting the portrait example.** Its stations use world x 60–1020 (one column): re-lay each station into the three columns rather
than widening the World; keep the same beats and word cues. Give `World` a `w` large enough for the desk background if it is a CSS
background on the World div.

**Gotchas.** A header card alone on a wide desk looks empty: every station still needs its big anchor visible on arrival. Stamps
over a dark photo vanish (use the paper fill). Keep card titles `nowrap`. Silhouettes stay generic.


## BLUEPRINT — technical drawing

**Look.** Blueprint paper `#0E3A6B` with a 36/180 px grid, white linework that draws itself, cyan secondary lines, **yellow for the part being explained**, red-orange for failure and warnings. A title-block header bar, numbered callouts, dimension lines, hatched sections, break marks, phantom (dashed) lines for hidden parts, and DETAIL panels.

**Type.** Space Grotesk 700 for big statements; IBM Plex Mono for every label, spec and caption.

**World and camera.** One big drawing (for example a 4–5k px tall section through the object), **detail `Panel`s beside it on the same sheet** (x 1180–2160 or negative x), and an archive sheet for history. The camera travels between them in pauses; a full pull-back (`s ≈ 0.26–0.3`) shows "the whole thing" and the summary checklist.

**Signature moves.** Draw-on in reading order; explode and re-assemble (`IsoBox` z offsets); a `Callout` per named part, synced to the word; `Dim` for numbers; `BreakMark` for failure; phantom lines to show what is hidden; a ✓ checklist at the end.

**Kit (`src/styles/blueprint/kit.tsx`).**
- Geometry: `isoAt(cx, cy, k)` (iso projection), `poly`, `seg`, `line(q, w, color)` (stroke props that draw on).
- Parts: `IsoBox` (filled faces, visible edges draw on, hidden edges dashed; `topInset` for keycap/frustum shapes), `Hatch` (concrete or section hatch that wipes in), `BreakMark`, `Figure` (architectural scale person).
- Annotation: `Typed`, `Callout` (dot, elbow, numbered balloon, typed label; `side` left/right), `Dim`, `Panel` (titled detail frame).
- `Caption`: mono box with crop marks, the spoken word yellow and underlined.

**Sound.** `npm run style-sfx -- blueprint` → `blip`, `scribe`, `confirm`, `drop`, `whir`, `clank`, `snap`, `chop`, `spring`, `alarm`, `whoosh`. Map: a line draws → scribe, a callout appears → blip, a spec confirmed → confirm, failure → snap or alarm, a mechanism locks → clank, a spin-up → whir. Bed: plucked arpeggio + soft kick/hat + sub bass (A minor → C major for `hopeful`); `suspense/tense` remove the kick and lift the arpeggio with ticks; add `styleHits` `{"type":"hit"}` on the payoff click and `{"type":"riser"}` before it.

**Pitfalls.** SVG text in the world scales with the camera: a title shown at a pull-back needs 120–150 px world size and must fade before you zoom in. Callout labels near the frame edge get cut, so keep elbows at x 300–900 when `s ≈ 1`. Isometric front faces hide the centre column: explode further or draw phantom lines. The header bar sits at y 96–158, so keep sheet titles below ~200 on screen. The mechanism must be real: use "biasanya/umumnya" where designs vary.

**HALUS (v1.16):** drift only (0.8). In the sheet svg: `<Drift t from to i><GridBg id="…" />…drawing…</Drift>`; the caption stays outside the svg. World camera: compose `drift()` onto the pose.

#### Landscape 16:9 (v1.11) — BLUEPRINT

Wide reference: `Look-BLUEPRINT-Wide`.

**Kit API (v1.11).** `Caption` (mono box with crop marks): portrait unchanged (`top` 1500, 50 px, max 960). Landscape:
**bottom-anchored** (bottom edge 134 px above the frame edge → one line at y ≈ 846–946), max width 1400, 46 px; `top` still pins it.
Drawing pieces (`IsoBox`, `Callout`, `Dim`, `Hatch`, `BreakMark`, `Figure`, `Panel`, `Typed`) are coordinate-driven: give them
landscape positions. Grid: size the 36/180 px pattern rects to W×H (screen-fixed) or to the whole world (as the example does).

**Sheet recipe — title block left, drawing right.**
- Left column x 110–860: `Typed` sheet number (34 px cyan, y ≈ 190), the statement in `'BP Head'` 96–104 px (y ≈ 300), a thin
  rule, 2–4 typed spec lines (30 px, part numbers matching the callouts), a `Hatch` section sample (≈ 170²) with its label.
- Right column x 950–1500: the iso drawing (`isoAt(1230, 560, 310)` for a ±0.5 box exploded up to z 1.06 → y 110–715), callouts on
  its **free (right) side** with labels ending ≤ x 1810, `Dim` under it at y ≈ 790, `BreakMark` beside it.
- Demo: `Look-BLUEPRINT-Wide`.

**Episode layout.** 16:9 is made for "main drawing + DETAIL panel beside it": put DETAIL `Panel`s to the **right of the main drawing
at the same height** (not below), so one frame shows section + detail; the camera pans horizontally between details. A tall section
(lift shaft) is shown by panning down it at s ≈ 0.8–1 with the active detail docked beside it. Pull-backs show far more sheet
(s ≈ 0.4 shows ≈ 4800 px of width), so lay sheets out horizontally. Header bar (example: left/right 96, top 96): landscape
top 64, left/right 110; sheet titles below y ≈ 150. Summary checklist: a right-half box (x 1000–1810), not full width.

**Gotchas.** Callout labels must never cross the title-block text: choose `side` by which side is free. World SVG text scales with
the camera (pull-back titles 120–150 px world size). `line()` already sets stroke/strokeWidth: do not pass them again (TS2783).


## SKETSA — living notebook

**Look.** Lined paper `#FBF7EA` (rules every 66 px, red margin), pen ink `#1F2433`, yellow highlighter swipes, blue/coral marker hatching, stick figures, hand-drawn bubbles and charts. **Every drawing layer boils** (`Boil` filter, new seed every 5 frames), and at frame 0 a **pencil underdrawing** (`PENCIL`) of the page's main shapes is already there; ink follows the voice.

**Type.** Caveat Brush for titles and exclamations (`Write` reveals them like handwriting); Patrick Hand for labels and captions.

**World and camera.** Mostly static pages: one page ≈ one idea (5–15 s). At an act change, the next page slides up over the last (0.55 s, `pio`, slight rotation, the old page darkens). Inside a page, scale or pull back groups with `Sc` instead of moving a camera.

**Signature moves.** Handwritten title + highlighter swipe; stick figures at 1.4–1.6× (the default 200 px figure is small on 1080×1920); thought bubbles that replay the problem; hand-drawn `Pie` comparisons; a `Spotlight` cone for attention/feelings; a pencil-to-ink reveal at the start.

**Kit (`src/styles/sketsa/kit.tsx`).**
- Page: `Page` (lined paper), `Boil` (filter: one unique `id` per page), `pen(q, width, color)` (ink stroke that draws on), `PENCIL`.
- Writing: `Write` (clip reveal, `anchor`), `Swipe` (highlighter).
- People and things: `Stick` (`style` from `HAIR`: spiky, bun, cap, long, curl, scarf; `pencil` for underdrawing; `wave`), `Sc` (scale a group about an anchor), `Hand` (pointing hand), `Cheeks` (blush + sweat), `Bed`, `Head` (small head that looks up "!" or down at a phone).
- Diagrams: `Bubble` (speech or `thought`), `Pie` (hatched wedge), `Spotlight` (lamp + cone, `power` to dim).
- `Caption`: handwriting on a paper wash with a highlighter on the spoken word (`top` default 1490).

**Sound.** `npm run style-sfx -- sketsa` → `scribble`, `flip`, `pop`, `squeak`, `boing`, `ding`, `chime`, `switch`, `bubble`, `tick`, `whoosh`. Map: drawing → scribble, page flip → flip, a doodle appears → pop, highlighter → squeak, a comic beat → boing, a reveal → ding, a warm ending → chime. Bed: lo-fi electric piano, brushes and a plucked melody in F; `playful/curious` get drums and melody, `reflective/warm` keep piano and pad, `tense` thins out to piano only.

**Pitfalls.** Doodles at default size leave pages empty: fill 60–70% of y 170–1460. Keep lamps, bubbles and labels clear of the page title (title baseline ~292). Put labels under figures, not above lamps. One `Boil` id per page, or two pages fight over one filter.

**Render cost / quality (v1.9).** The kit follows the shared `renderQuality()`: the input prop `quality` ('full' | 'lite') wins; otherwise software WebGL + ≤ 4 CPU threads → 'lite'. The starter passes `quality:'lite'` in a chat sandbox.

In FULL, `Boil` wobbles every line with a full-page `feTurbulence` + `feDisplacementMap` on the page group. On a CPU-only renderer that costs about 70 % of a 2 s frame. Worse, any filter on that group, even a no-op one, makes Chrome re-raster the whole page every frame.

LITE changes two things:
- `Boil` renders no filter element. The episode's `filter="url(#boil-pN)"` then points at nothing, and Chrome draws the group unfiltered.
- `Page` puts the ruled paper on its own static compositor layer. The grain is pre-faded to 16 % and multiplied into the paper background instead of using a blend layer. The drawing layer moves by whole pixels (−1/0/+1) every 5 frames, standing in for the boil at no raster cost.

Everything else is identical: pen draw-on, highlighter and spotlight multiply, `Write`, bubbles, pies, captions and page flips.

**LITE gives up** only the line boil. Strokes stay clean and still, and the page "breathes" by 1 px instead.

Chrome-tree CPU per frame (`swangle`, 2 workers, 120-frame ranges of the reference episode; a 2-core sandbox needs ≈ CPU ÷ 2 of wall time):

| range (frames) | content | FULL | LITE |
|---|---|---|---|
| 690–809 | page flip 1→2 + experiment page | 1814 ms | 364 ms |
| 1380–1499 | room full of heads | 2089 ms | 430 ms |
| 2040–2159 | guess-vs-reality pies | 2227 ms | 236 ms |
| 2680–2799 | page flip 4→5 + bed | 2075 ms | 436 ms |
| 600–2099 (25 s run) | mixed | — | 248 ms |

**Pitfalls.**
- **Never put your own filter on a page group.** That includes `feTurbulence`, `feDisplacementMap`, blur and drop-shadow. Any filter there brings back the full-page re-raster every frame, in LITE too. Use only the kit's `<defs><Boil id frame/></defs><g filter="url(#id)">` pattern.
- **Don't reuse a `Boil` id** for anything else. In LITE the filter element does not exist.
- **Keep the page still.** A camera drift or slow zoom on the page re-rasterises it every frame. The short page flips are fine.
- **Big multiply shapes are cheap only while static.** Highlighter swipes and spotlight cones blend inside the drawing layer, so keep them still once drawn.

**HALUS (v1.16):** drift only (0.8). Give each page its scene: `<Page drift={{t, from: pageStart, to: nextPageStart, i: pageIndex}}>`; the flip, caption and tag are unchanged. No `drift` prop = no drift.

#### Landscape 16:9 (v1.11) — SKETSA

Wide reference: `Look-SKETSA-Wide`.

**Landscape (v1.11).** Reference: `src/styles/sketsa/demo.tsx` › `SketsaWide` (`npm run stills -- --comp=Look-SKETSA-Wide out/look 0.6 1.6 2.6 3.6`).
- **Page.** `Page` fills the composition. Landscape is ONE wide ruled page (not a spread): rules from y 136 every 66 px to the bottom edge, red margin at x 150. `ruling(W, H)` → `{top, step, n, margin}` (portrait 200 / 66 / 26 / 104) — use it to sit handwriting on the rules.
- **Grid.** Title + `Swipe` top-left (title x 190, baseline ≈ 200, swipe y 140). The scene lives in y 230–830: the visual (figure, lamp, bubbles) in x 190–1150 (≈ ⅔), a note column in x 1180–1810 (pie, circled number, handwritten label). Caption band y ≈ 860–950: keep drawings above y ≈ 840.
- **Scale.** The page is only 1080 tall: stick figures `Sc` k 1.6–1.8 with base ≈ 820 (head ≈ 520), `Spotlight` lampScale 1.5 hanging at y ≈ 300, `Pie` r 140–170, titles 100 px, labels `Write` 64–72.
- **SVG.** `<svg width={W} height={H}>` from `useFrame()` — the example's 1080×1920 svg must change. One `Boil` id per page, as before.
- **Page flip.** Slide the next page up by `H + 60` (the example's `translateY((1 - flip) * 1980)` → `(1 - flip) * (H + 60)`); the 4° rotation is fine.
- **Never half empty.** Words arrive left to right, so the second column would sit blank for seconds. Pencil it in at frame 0: a `pen(1, 2.6, PENCIL)` group with the outlines of BOTH columns (bubble, pie, circle, label line) fading 0.7 → 0.1 as the ink lands. This is the look's own underdrawing move, not decoration.
- **`Caption`.** Without `top` in landscape: bottom edge 130 px above the frame bottom, max 1400 wide, Patrick Hand 60 px (portrait unchanged: top 1490, max 940, 66 px). Passing `top` works in both formats.
- **Corner pieces from the example.** Subject tape `right: 110, top: 64`. Page number `right: 120, bottom: 140` (beside the caption, not under it).
- **Gotcha.** Lamp cords are tall: keep the lamp's x clear of the title (≈ 500 px wide from x 190), or the cord runs through it.
- **Render cost.** LITE is unchanged (no filter element, static paper layer, 1 px drawing-layer nudge). A wide frame costs the same as portrait.


## MIDNIGHT and MINIATUR

These are the v1.5 looks, now named. **MIDNIGHT**: navy `#0D1233` / cream / yellow (`C` in `theme.ts`), Plus Jakarta Sans, the UI/money/chart component kit, `SIMULASI` badge, a dark editorial world with bright reveals. **MINIATUR**: the bright isometric miniature world (`IsoCity`, layered 2.5D, SKILL.md §6) with weather, crowds and maps. Both follow SKILL.md §3–§7 directly.

**HALUS (v1.16, level drift).** Wrap the visual of each scene (phone, money, charts, map) in `<KitScene look="MIDNIGHT" t from to i amount={0.5–0.7}>` (components/kit/Scene.tsx): a slow push-in / pull-back / pan per scene. KineticHeadline, SimulasiBadge and captions stay outside and still; cuts stay cuts; no shadows, light or idle (dark editorial UI stays flat). `{halus: "off"}` = v1.15 exactly.

#### Landscape 16:9 (v1.11) — MIDNIGHT

Wide reference: `npm run kit-preview-wide` (KitGalleryWide).

**Kit API (v1.11).** `x` now defaults to the frame centre (`useFrame().cx`) in `KineticHeadline`, `SimulasiBadge`, `RupiahCounter`,
`NotificationCard`, `BarChart`, `LineChart`, `IndonesiaMap` (portrait unchanged: 540). Width defaults: `KineticHeadline` 940 → **1400**
landscape, `IndonesiaMap` 1000 → **1500**. `Callout` draws on a W×H canvas; `ChatBubble side="right"` anchors its right edge at `x` in
both formats. Everything else takes explicit x/y and **needs landscape positions**: `PhoneFrame`, `Banknote`, `PriceTag`, `PercentRing`,
`Thermometer`, `PersonFigure`, `Warung`, `Callout`, `ChatBubble`. Living examples of every piece in 16:9: `npm run kit-preview-wide`.

**Frame.** 1920×1080, safe top 64 / sides 110 / bottom 120. Captions (`WordCaptions`, no `y` prop) sit at y 830–950, max 1400 wide:
keep content above ≈ y 800 while captions show. Never pass the portrait `y={1470}`.

**Recipe — two columns, words left, visual right.**
- Words column x 110–990: `KineticHeadline align="left" x={130} width={860} size={88–104}`, `NotificationCard x={560} width={860}`,
  `RupiahCounter x={560} size={160}`, price tags in a row under it, `SimulasiBadge x={250}` (it is centre-anchored).
- Visual column x 1050–1810: `PhoneFrame width≈430 y≈90` (tall things may use y 90–980), fanned `Banknote width={620}`,
  `PercentRing size≈460`, `Thermometer height≈820`.
- Wide things use the width: `IndonesiaMap width={1500–1600} y≈300` under a one-line headline (size 76, width 1700); `BarChart
  width≈1040 height 640` left two thirds + ring right; `LineChart width≈1180 height≈680` + thermometer right.
- Dialogue: two `PersonFigure`s at x ≈ 600 / 1320 (y 380, height 620), each `ChatBubble` (size 44) above its speaker.
- Stall/place scenes: headline left column, `Warung width≈760` centre-right, pointing person beside it.

**Gotchas.** `Callout` coordinates are canvas px: recompute them from the target's scale (Warung `s = width/700`, sign centre =
`(x, y + 26·s)`). `SimulasiBadge`/`PriceTag` are centre-anchored (left column: x = left edge + half width). One small piece centred alone reads empty.
`Main.tsx` shows the scene recipe (Hook headline in the sky top-left, Mechanism 3 cards 440×320 across x 110–1810 with the
progress bar at y 745, Payoff headline left + insight card right x 1000–1810).

**HALUS (v1.16, level full).** `IsoCity` drifts the diorama by itself inside the static sky (on top of camScale/camX/camY; pass `halusScene={{from, to, i}}` per scene, default one push-in over the whole video) and gets soft blurred contact shadows (diorama, trees, buildings) plus the shared top light + vignette. `PersonFigure` and `Warung` swap their flat ellipse for a soft navy contact shadow; people get idle squash + head sway. For HTML scenes use `<KitScene look="MINIATUR" … at={sceneStart}>` (drift + zoom-dissolve entrance) and one `<HalusLightDiv ink={C.navy} strength={0.5}>` over them. `{halus: "off"}` = v1.15 exactly.

#### Landscape 16:9 (v1.11) — MINIATUR

Wide reference: `npm run kit-preview-wide` (KitGalleryWide).

**What IsoCity does in landscape (automatic, same props).** The portrait 8×8 core city (`LAYOUT`, roads gx 3 / gy 5) sits unchanged
in the middle of a **16×16 neighbourhood** (gx, gy −4 … 11): ring roads at gx/gy −1 and 8, the main roads extended, seeded outskirts
(low houses/trees/parks on the two far edges, low towers mid-ring, nothing tall in the near rows), 10 extra cars, wider smoke bands.
Sky gradient, veil and the slab/table run edge to edge (horizon at 0.64·H). Framing at `camScale` 1: city point (540, 977) lands at the
frame centre at base scale **0.82**, so the whole diorama (tallest core tower → near slab corner) fits the 1080 height and spans
x ≈ 170–1750. Portrait output is byte-identical.

**City space is unchanged.** `cityPoint(gx, gy, z)`, `children` and `skyChildren` use the same coordinates in both formats, so overlays
anchored with `cityPoint` keep working; landscape also allows gx/gy −4 … 11. Screen position in landscape:
`x = 960 + camX + (cx − 540)·0.82·camScale`, `y = 540 + camY + (cy − 977)·0.82·camScale`. `camScale` multiplies the base 0.82 and still
zooms around the frame centre; `camX/camY` are screen px.

**Sun.** `SUN` (780, 400) is portrait; landscape uses **`SUN_WIDE` (1150, 520)** (screen ≈ 1460, 165, upper-right sky). Anything in
`skyChildren` that references the sun must pick `useFrame().wide ? SUN_WIDE : SUN`.

**Composition recipe.** Headline in the upper-left sky (top ≈ 150, left 110, width ≤ 760, left-aligned, size ≈ 104) — the far-left
edge is low houses, so it stays clear; sun/weather upper-right; caption (y 830–950) over the near corner where only low houses/trees
stand. Side info cards go in the lower-left/lower-right table corners (x < 400 or > 1520, y > 650). For a street close-up use
`camScale` 2–2.5 with `camX/camY`; up to ≈ 1.3 keeps the whole core in frame.

**Gotchas.** Screen-space layers you add (weather, maps, labels) must size from `useFrame()` (W×H), not 1080×1920. Do not add tall
buildings in the near rows (gx + gy ≥ 13): they hide the core and sit under the caption. Render cost measured equal to portrait
(60 frames ≈ 5 s each). Reference: `Main.tsx` Hook with `"format": "landscape"`.


## HIKAYAT — shadow-puppet chronicle (v1.7)

**Look.** A lit **kelir** (screen) glowing amber from an oil lamp that flickers, a cloth weave texture, and **carved leather silhouettes** (wayang-like) whose perforations (*tatahan*) let the light through. Every puppet casts a soft second shadow, stands on a rod stuck into the banana-trunk stage at the bottom, and bobs gently as if a dalang holds it. The **gunungan** opens the play, sweeps across for scene changes and closes it. Everything written appears incised on **lontar** palm leaves. Palette `H`: glow `#F7C66C`/`#E08A36`, edge `#5E240C`, silhouette `#1B0D06`, leaf `#D9B678`, ember `#C2410F`. This is deliberately not the "textile + gold foil" look of other history channels: no fabric appliqué, no gold leaf.

**Type.** Cinzel (titles, names, numbers, incised on lontar) + Cormorant Garamond (labels, captions).

**World and camera.** No camera: the stage stays put, like a real kelir. Puppets enter and leave from the sides, scenery rises from below, and the gunungan wipes between acts. Darken the kelir (`Kelir dim`, cool `tint`) for night, storms and disasters; flash it warm for magic and explosions.

**Kit (`src/styles/hikayat/kit.tsx`).**
- Stage: `Kelir` (glow, weave, flicker, `dim`, `tint`), `Stage`, `HikDefs` (put once in every svg).
- Puppets: `Silhouette` (polygon `parts`, `perforate` step per part, `flip`, `rot`, `rod`, `extra` for solid ornaments), `GununganOrnament`, and a library of polygons: `GUNUNGAN`, `KING`, `THIEF` (also a commoner or fisherman), `WOMAN`, `CHILD`, `WOLF`, `FISH`, `HOUSE` (rumah adat), `MOUNTAINS`, `VOLCANO` ↔ `CALDERA` (same point count, so `lerpPts` morphs them), `ISLAND`, `SUN`, `QMARK`, `wave()` for water, `circlePts()`.
- Writing: `Lontar` (palm-leaf strip, `q` reveals it), `incised`, `lontarTitle()`, `lontarText()`, `Tally` (scratched counting marks).
- `Caption`: a lontar leaf with incised words, the spoken word in ember (`top` default 1488).

**Sound.** `npm run style-sfx -- hikayat` → `gong`, `kecrek`, `swoosh`, `kendang`, `chime`, `magic`, `water`, `splash`, `thunder`, `rain`, `flood`, `boom`, `rumble`. Bed: synthetic gamelan in slendro (saron, bonang, kenong, gong every 8 beats, kendang, suling). `reflective/warm` = saron + suling, `playful/curious` add bonang and kendang, `tense/dramatic` drop the melody for a low gong drone and kendang rolls; `styleHits` `hit` = a big gong.

**Pitfalls (learned on the demo).** Lontar text must be ONE line: use `lontarTitle`/`lontarText` (nowrap) and size the leaf to the text; a two-line leaf needs `h >= 150`, or the top line is cut. Perforations are generated on a lattice anchored at 0,0; keep that, or holes shimmer while a shape moves or morphs. Big scenery (mountains, house) goes behind the puppets at reduced opacity. The stage is never bare: when a beat has no character (a place name, "saudagar kaya"), show a prop or scenery puppet big in front instead of only the far mountains. Lontar swaps at the same spot: the old leaf must be fully gone (allow ≥ 0.3 s) before the next one appears, or the texts overprint ("BERDOA" over "…UR"). Mark the switch from legend to facts with the label (`LEGENDA` → `SAINS`).

**Render cost / quality (v1.9).** The kit follows the shared `renderQuality()`: the input prop `quality` ('full' | 'lite') wins; otherwise software WebGL + ≤ 4 CPU threads → 'lite'. The starter passes `quality:'lite'` in a chat sandbox.

FULL costs about 2–2.6 s of CPU per frame on a CPU-only renderer, for three reasons:
- **Masks.** Every `Silhouette` is an SVG mask made of hundreds to thousands of perforation ellipses: the water has ~5,800 and the gunungan ~1,700.
- **Blurred shadow.** Each silhouette also has an `feGaussianBlur` second shadow. Puppets bob and the water drifts, so all of this is redrawn every frame.
- **Lamp flicker.** It repaints the whole kelir under everything every frame: the gradient plus the multiply and screen layers.

LITE changes these parts:
- **Silhouettes have no mask.** Each perforated part is filled with a tiny repeating hole pattern. It uses the same lattice, anchored at the puppet's 0,0, so the holes travel with the puppet, and Chrome rasterises the tile once. Each part gets a solid 9 px rim: its outline is stroked 18 px wide and clipped to itself.
- **Hard second shadow.** It is the union of the parts, offset as in FULL, at 32 %, with no blur.
- **Kelir.** The flicker is frozen. The kelir and the `Stage` sit on their own static compositor layers. `dim` fades on its own layer, so it costs nothing. The `tint` alpha moves in 0.05 steps, which repaints the kelir about every sixth frame of a fade instead of every frame.
- **Lontar.** The leaf grain and veins are baked into one background, with no multiply-blend child layer.

Layout, timing, lontar and caption type, gunungan ornaments, rods and `extra` content are unchanged.

**LITE gives up:**
- the soft blurred second shadow (it becomes a crisp offset copy);
- the lamp flicker;
- the ±1 px scatter of the hole positions.

There are also small hole differences:
- Holes right at a part's edge can be half-covered by the rim instead of omitted.
- Where two parts overlap, the upper part covers the lower part's holes. FULL punches through both.

A tint fade moves in visible 0.05 steps only if you look for them.

Chrome-tree CPU per frame (`swangle`, 2 workers, 120-frame ranges of the reference episode; a 2-core sandbox needs ≈ CPU ÷ 2 of wall time):

| range (frames) | content | FULL | LITE |
|---|---|---|---|
| 60–179 | gunungan exits, mountains + house + Toba, title lontar | 2018 ms | 408 ms |
| 390–509 | water drifting, fishing line, fish rises | 2649 ms | 459 ms |
| 1380–1499 | woman + child, lontars | 2308 ms | 382 ms |
| 2400–2519 | storm ends: rain, flood rising, dark tint fading | 2115 ms | 569 ms |
| 2100–3599 (25 s run) | storm, flood, island, volcano | — | 379 ms |

**Pitfalls.**
- **Big shapes that move every frame are the remaining LITE cost.** A drifting `WATER`, a gunungan sweeping across, or full-screen rain re-rasterise everything under them in the scene SVG. Move large scenery only when the story needs it, and let small puppets carry the motion.
- **Don't fade the `tint` colour per frame through a whole scene.** Use `dim` for darkening, which is free in LITE, and keep the tint for storms.
- **Give every `Silhouette` a unique `id`.** LITE derives its pattern and clip ids from it.
- **Don't add masks, blurs or drop-shadows of your own** to silhouettes or the scene `<svg>`. In LITE they bring back the per-frame cost the kit removed.

**HALUS (v1.16):** drift only. `<Drift t from to i>` around `<Kelir>`, the puppet `<svg>` and `<Stage>` (they bleed on their own); title `Lontar` + `Caption` after it, still.

#### Landscape 16:9 (v1.11) — HIKAYAT

Wide reference: `Look-HIKAYAT-Wide`.

**Landscape (v1.11).** Reference: `src/styles/hikayat/demo.tsx` › `HikayatWide` (`npm run stills -- --comp=Look-HIKAYAT-Wide out/look 0.6 1.6 2.6 3.6`).
- **Stage.** `Kelir` fills the frame with a wide lamp pool (1400×860 at 50% 40%). `Stage` defaults to top 960 in landscape: a 120 px banana trunk (portrait 1700). Puppet feet at y ≈ 820; their rods run behind the caption into the stage.
- **Grid.**
  - Title lontar top-left: x 110, y 64, w ≈ 780, `lontarTitle(48)`. A centred title collides with the gunungan tip and the king's crown.
  - Scenery band behind: y 250–770. Puppets: y 130–820. Caption leaf: y ≈ 850–948.
- **Puppets face each other ACROSS the width.** One at x ≈ 640, the other `flip` at x ≈ 1290, s ≈ 1.15 (portrait 1.25 at 380 / 720). The scenery shows between them. Extra characters enter from beyond the frame edges.
- **Gunungan.** s ≈ 0.72 at y 830, centre stage. A sweep off left needs ≈ −1500 px (portrait −1300).
- **Scenery: widen, don't enlarge.** Use the new `scalePts(pts, sx, sy)` instead of a bigger `s`. `scalePts(MOUNTAINS, 1.65, 0.9)` spans 1920 at a height of ≈ 500. Scale `VOLCANO` and `CALDERA` by the same factors, so `lerpPts` still morphs them.
- **Kit change: silhouette box.** In landscape a `Silhouette` is drawn (and clipped) in its parts' bounding box, not the fixed −600..600 × −1200..100 rect. Widened scenery and `WATER` (±1300) are no longer cut, and each mask is smaller. Portrait keeps the old rect: identical pixels, and WATER is still clipped there.
- **`Caption`.** Without `top` in landscape: bottom edge 132 px above the frame bottom (just above the stage), max 1400 wide, 54 px (portrait: top 1488, max 960, 58 px).
- **Lontar labels.** The example's centring `(1080 - w) / 2` becomes `(W - w) / 2`. The example's side-by-side leaf pair (`janji…` / `gunung…`, two 480 px leaves at x 40 / 560) becomes two ≈ 620 px leaves around the centre, above the stage. Lontar text stays one line (nowrap).
- **SVG.** `<svg width={W} height={H}>` with `<HikDefs />`, as before. Give every `Silhouette` a unique `id`.
- **Render cost.** LITE is unchanged. A wide frame renders as fast as portrait (FULL is a little faster: the bbox masks are smaller).


## GEOMETRIK — Swiss/Bauhaus data (v1.7)

**Look.** Warm off-white page (`#F2EEE4`) on a strict 90 px grid, primary colour fields (red `#E5402E`, blue `#2149A6`, yellow `#F6C21C`, black `#121212`), **giant condensed numbers**, and shapes that *are* the data: a square is money, a row of blocks is years, a bar is a total, a red full-bleed flip is "the other way". Hard, snappy motion (`ps` easing), wipes and full-colour fields instead of camera moves.

**Type.** Archivo (variable: weight 900, `fontStretch` 62–100% for condensed headlines and numbers) + Inter (labels, captions).

**Kit (`src/styles/geometrik/kit.tsx`).** `GridPage`, `Big` (number/headline with `stretch`), `ps` (snappy progress), `Block` (colour block/circle that scales, slides from the left or up), `Abs` (positioned text), `label()` (tracked caps), `Caption` (black bar, the spoken word on yellow).

**Sound.** `npm run style-sfx -- geometrik` → `tick`, `slam`, `pop`, `click`, `swipe`, `wipe`, `flip`, `ding`, `rise`, `down`, `cut`, `thud`. Bed: marimba arpeggios with kick + clap in `bright` sections, a low pulse in `tense`, marimba only in `calm`.

**Pitfalls.** One idea per phase, cleared before the next (each phase owns the whole frame). Every phase needs one dominant shape covering roughly 40% or more of the frame (a giant number, a colour field, a big block or chart): a headline with one small square on an empty page reads as a broken frame. Numbers must be computed, not typed from memory. Label money math "ILUSTRASI · BUKAN SARAN KEUANGAN".

**HALUS (v1.16):** drift only (0.7). `<Drift t from to i><GridPage />…blocks…</Drift>` per scene window;
Caption and full-frame colour flips outside, still.

#### Landscape 16:9 (v1.11) — GEOMETRIK

Wide reference: `Look-GEOMETRIK-Wide`.

**Kit API (v1.11).** `GridPage`: portrait unchanged (columns at x 72 + 90n, rows at y 60 + 90n). Landscape grid is symmetric:
**columns at x 60 + 90n (60 … 1860), rows at y 90n** — snap content to x 150, 240 … 1770 and y 90 … 990. `Caption` (black bar, spoken
word on yellow): portrait unchanged (`top` 1500, margins 72, 52 px, max 936); landscape **bottom-anchored** (bottom edge at y 946),
side margins 150, 48 px, max 1400; `top` still pins it. `Big`, `Block`, `Abs`, `label()` are coordinate/size-driven: lay them out anew.

**Phase recipe (each phase still owns the whole frame).** Headline across the top (`Big` 130–140, `stretch` 70, x 150, y ≈ 96);
one row of big shapes y 270–630 (blocks of 4×4 cells = 360 px: the number in red, its symbol in a yellow circle) on the left half,
the chart on the right half (bars 180 wide on columns 1050/1320/1590, baseline y 630); a full-width colour band x 150–1770 (h 150) at
y 660–810 ties both halves; caption below. Demo: `Look-GEOMETRIK-Wide`.

**Using the width.** A giant number goes left (`Big` 400–520) with its label or comparison on the right half — not centred alone.
Comparisons sit side by side (A | B halves) instead of stacked; rows of blocks for years run horizontally (up to 18 cells of 90).
Dominant shape ≥ 40 % of the frame means ≈ 830k px² in 16:9: use wide fields (1620×450) or half-frame blocks (810×810), and
full-bleed colour flips at W×H (`useFrame()`).

**Gotchas.** The portrait 936-wide bar (x 72–1008) becomes x 150–1770; portrait 72 px margins become 150 (safe side 110 + grid snap).
`Block from="left"` slides 400 px — fine in both formats. SVG layers for bars must be W×H. Keep the snappy `ps` timing and the
4-beat structure; one idea per phase, cleared before the next.


## TERMINAL — green-phosphor CRT (v1.7)

**Look.** A near-black CRT with scanlines, grain, vignette and dim hex rain; phosphor green `#3DFF8C` for text, amber `#FFB547` for warnings and codes, magenta `#FF3D7F` for alerts and the "other side". Bordered windows with title bars, commands typed with a block cursor, data as block-character bars (`█` / `░`), glitch slices on turns, ordered-dither pixel portraits, a radar for searching.

**Type.** VT323 (big pixel titles and numbers) + JetBrains Mono (everything else).

**Kit (`src/styles/terminal/kit.tsx`).** `Win` (window, `color`, `shake`), `Typed` (typing with cursor), `Bar` (block bar with missing cells), `PixelBust` (dithered portrait), `Phone` + `Bubble` (a terminal-styled phone and messages), `Lock` (open/closed padlock), `HexRain`, `Glitch`, `CRT` (render last), `glow()`, `Caption` (prompt line, the spoken word inverted).

**Sound.** `npm run style-sfx -- terminal` → `ting`, `msg`, `keys`, `key`, `blip`, `glitch`, `drone`, `ok`, `warn`, `lock`, `granted`, `drain`, `alarm`, `error`, `x`. Bed: dark synth, pulsing saw bass, square arpeggio and drums in `bright`, drone + ticks in `tense`.

**Pitfalls.** Synth transients push the true peak: keep SFX gains ≤ 0.6 and check `audio-qc` (the demo needed a limiter before mastering). Text in windows needs an explicit colour: an uncoloured label renders black on black. Security stories stay awareness-only: show what a code or password protects and the rule, never a working attack.

**Render cost / quality (v1.9).** The kit follows the shared `renderQuality()`: the input prop `quality` ('full' | 'lite') wins; otherwise software WebGL + ≤ 4 CPU threads → 'lite'. The starter passes `quality:'lite'` in a chat sandbox.

In FULL, `CRT`'s grain slides across the whole screen every frame. On a CPU-only renderer that makes Chrome re-raster everything every frame, about 1.3–1.4 s of CPU per frame:
- the 616 hex-rain digit groups, each with its own `opacity` and so its own offscreen layer;
- the blurred window and phone glows;
- every glowing text run;
- the scanlines and the vignette.

LITE changes these parts:
- **Grain.** It holds still.
- **CRT finish.** Scanlines, grain and vignette sit on one static compositor layer. The grain is composited at 7 % as normal alpha instead of a screen blend, which looks the same on the near-black screen.
- **`HexRain`.** It gets its own layer and repaints only on its 8 Hz ticks. Each digit group uses `fill-opacity` instead of `opacity`, which gives the same pixels without a layer each.
- **`Phone`.** The phone body gets its own layer, so the ting rings and typing no longer re-blur its glow.

Text glows (`glow()`), window and phone glows, `Glitch` slices, typing, cursor blink and hex-rain timing are all unchanged.

**LITE gives up** only the crawling grain: it becomes static dust, normal-blended.

Chrome-tree CPU per frame (`swangle`, 2 workers, 120-frame ranges of the reference episode; a 2-core sandbox needs ≈ CPU ÷ 2 of wall time):

| range (frames) | content | FULL | LITE |
|---|---|---|---|
| 0–119 | phone slides in, ting rings, typed SMS | 1375 ms | 417 ms |
| 1000–1119 | login window, typing, password | 1306 ms | 366 ms |
| 2340–2459 | balance drains, alarms, "404" | 1426 ms | 488 ms |
| 3240–3359 | the rule window, OTP lock phone | 1396 ms | 360 ms |
| 1200–2699 (25 s run) | locks, login, session, 404 | — | 372 ms |

**Pitfalls.**
- **Whole-screen motion every frame costs the most on a CPU renderer.** That includes a scrolling background, moving scanlines, a rolling bar, or a screen shake outside the short glitch windows. Keep shakes and `Glitch` to about 0.2 s bursts.
- **Dim SVG text with `fillOpacity`, not `opacity`.** Opacity on many `tspan`s gives each one an offscreen layer.
- **Keep scaling pops of huge glowing type short.** A `glow()` text of 150 px or more that scales every frame (the "404" pop) is the most expensive moment in a TERMINAL episode.
- **Don't animate a window's size or position continuously.** `Win` and `Phone` glows are blurred box-shadows. They are cheap while still and costly when they move every frame.

**HALUS (v1.16):** drift only (0.5). `<Drift t from to i>` around HexRain + windows/phone; the prompt rail, `Glitch`, `Caption` and `CRT` after it, still (content moves behind the tube glass).

#### Landscape 16:9 (v1.11) — TERMINAL

Wide reference: `Look-TERMINAL-Wide`.

**Landscape (v1.11).** Reference: `src/styles/terminal/demo.tsx` › `TerminalWide` (`npm run stills -- --comp=Look-TERMINAL-Wide out/look 0.6 1.6 2.6 3.6`).
- **Full-frame pieces size themselves.** `HexRain` (25 columns × 25 rows on 1920×1080, same pitch). `CRT`: scanlines, grain and vignette over the whole frame. `Glitch`: slices spread over the frame height.
- **Grid.**
  - Prompt rail at y 64 across x 110–1810: `user@host:~$` left, topic tag right.
  - Windows tile below it in y 120–800: left ⅔ (x 110–1150) and right ⅓ (x 1210–1810), with 30–60 px gutters.
  - Caption bar centred at y ≈ 856–950.
- **Tile, don't stack.** A portrait 936×1100 window becomes a 1040-wide left window plus a 600-wide right one, or a log over a status tile.
- **No blank tiles.** A tile that stays empty until a cue holds a dim placeholder window (`STATUS: NORMAL` in `T.dim`), which the glitch swaps for the ALERT.
- **Type sizes.** `Win`'s 30 px body is small in a 1040-wide window: wrap the content in `fontSize: 36`. Block `Bar`s 52 px, VT323 heads 84–130 px.
- **`Phone`.** New placement props: `cx`, `cy` (centre of the 780×1250 body) and `s`. Landscape default is 450, 445, 0.6 → 468×750 in the left column (y 70–820), with windows/text on the right. At 0.6 the phone's text shrinks, so inside a landscape phone use `Bubble size={56}` (new prop, default 38) and titles ≥ 90 px. Portrait defaults are the v1.10 spot.
- **`Win`.** The title rule is long enough for windows up to 1700 wide.
- **`Lock`.** Inside an svg, leave ≈ 100 × s px above the lock: the open shackle rotates up and is cut by the svg edge.
- **`Caption`.** Without `top` in landscape: a centred bar max 1400 wide (x 260–1660), bottom edge 130 px above the frame bottom, 42 px. Portrait unchanged: full width at top 1500, 46 px.
- **Re-setting the example.**
  - S2's six digit boxes fit one row under a 130 px headline.
  - S5's three locks spread to x ≈ 480 / 960 / 1440, with the `otp.info` window beside them, not under them.
  - Full-height windows (h 1100–1180) become h ≤ 680 tiles.
- **Render cost.** LITE is unchanged. A wide frame renders as fast as portrait.

---

## Building a named-look video

The checklist lives in `references/STYLES.md` ("Building a named-look video", steps 1–8) — follow that one.

## Reference demos — `references/examples/`

One complete episode per kit look (41 files in `references/examples/`: BABAD has two episodes; MIDNIGHT and MINIATUR have none — use the starter `Main.tsx` / `KitGallery` for those): `ARSIP_Februari-Dirampok.tsx` (68 s, desk → cork wall with 4 suspects → verdict), `BLUEPRINT_Tali-Lift-Putus.tsx` (62 s, lift-shaft section + DETAIL A–E + 1854 archive sheet), `SKETSA_Lampu-Sorot.tsx` (54 s, five notebook pages), `HIKAYAT_Legenda-Danau-Toba.tsx` (69 s, the legend as wayang, then the volcano), `GEOMETRIK_Aturan-72.tsx` (55 s, the rule of 72 in blocks), `TERMINAL_Kode-OTP.tsx` (56 s, your phone vs the sender's terminal), `LANTANG_Hukum-Parkinson.tsx` (74 s, every word as kinetic type), `FLATLIFE_Efek-IKEA.tsx` (74 s, Dimas builds a crooked shelf + a two-group experiment), `CAIR_Ginjal-180-Liter.tsx` (71 s, 180 L through a nephron), `PETA_Garis-Wallace.tsx` (79 s, Bali–Lombok to two continents), `KLIPING_Hoaks-Lebih-Cepat.tsx` (69 s, 11 torn sheets about a hoax study). Read them for **structure**: stations, camera moves in pauses, beats pinned to words, SFX cue lists. Do not reuse their stories, text or layouts, `LEMPUNG_Roti-Mengembang.tsx` (65 s, yeast and gluten in clay), `KASET_VHS-vs-Betamax.tsx` (67 s, a boxing-match TV special on tape), `PIKSEL_66-Hari.tsx` (63 s, the 21-day myth as an RPG quest), `TITIK_Paradoks-Ulang-Tahun.tsx` (65 s, 365 day-dots and 253 pairs), `MABAR_Gacha-Bikin-Nagih.tsx` (80 s, a gacha addict, Skinner's pigeon box and a near-miss slot), `BABAD_Sultan-Agung-Kalah-Karena-Beras.tsx` (99 s, the 1628–1629 sieges of Batavia lost to hunger: rice barns, a VOC spy, a burning barn), `SEMESTA_Bulan-Ditelan-Raksasa.tsx` (82 s, a lunar eclipse: the Kala Rahu myth in a Java/Bali village, then umbra, the tilted orbit, 2023–2024 without a total eclipse, the red Moon and the sunset ring seen from the Moon), `TUBUH_Sambal-Nggak-Panas.tsx` (68 s, why sambal feels hot: an iris dive into the mouth, TRPV1 as a security guard tricked by capsaicin's fake flame hat, a panicking brain, firefighting sweat glands, milk's casein to the rescue), `CHAT_Undangan-APK.tsx` (70.8 s, a fake wedding-invitation .apk: the chat, the installer, the OTP-reading Trojan, a drained bank app, block and delete), `ANGKA_Kenapa-Nggak-Boleh-Bagi-0.tsx` (73 s, Garis vs a giant calculator: 6 ÷ 0 = ERROR, ÷ as a revolving door, the × 0 press, 0 ÷ 0 = tidak terdefinisi), `PAPAN_Kenapa-1-Jam-60-Menit.tsx` (98.9 s, a classroom lesson on base 60: Babylonia in chalk, 60's divisors, counting 12 finger segments, Egypt's 24 hours, the failed decimal clock). New in v2.1 (horror series, each compiles in the starter as `src/Main.tsx`): `SENYAP_Pantulan-Kamar-Ujung.tsx` (98 s, a kos guard's rule about the curtain, corridor lights dying, a window that turns into a mirror and a reflection that stays seated), `PELITA_Tiga-Kali-Panggil.tsx` (101 s, a stilt house, Nenek's rule about voices that call once, a flame that stands still, a shadow that is missing), `MERINDING_Terkirim-dari-Akunku.tsx` (95 s, a kos rule about phones by the pillow, messages sent from his own account at 00:00, a photo of him asleep, stamped tonight), `PENDAR_Bahasa-Sayang-Ayah.tsx` (33 s, a father who never says "sayang": the terrace light, waiting up by the TV, "udah makan?", a glued shoe, peeled fruit — eight dissolving night shots)., `BABAD_Mongol-Diusir-dari-Jawa.tsx` (96 s, the 1293 Mongol invasion acted out by the costumed cast). v2.3 reflective looks: `TEDUH_Tempat-Cerita.tsx` (31.9 s), `HENING_Menunda.tsx` (23.3 s), `LIDI_Lingkaran.tsx` (26.7 s), `TEMARAM_Anak-Pertama.tsx` (25.8 s), `PIKTO_Kecepatan-Sendiri.tsx` (18.4 s). v2.3 horror looks: `LAWAS_Jarik-Simbah.tsx` (66 s), `SUAR_Lampu-di-Belakang.tsx` (59 s), `LILIN_Sumur-Belakang.tsx` (44 s), `JELAGA_Jangan-Ada-Nyala.tsx` (42 s).
