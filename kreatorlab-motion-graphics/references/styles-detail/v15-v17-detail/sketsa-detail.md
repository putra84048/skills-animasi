# SKETSA detail

Full kit, sound, render cost/LITE, and landscape recipe for SKETSA. Open with `muse.read` before building SKETSA pages or wide shots. Look, type, world, signature moves and pitfalls essentials are in `v15-v17.md`.

## Kit (`src/styles/sketsa/kit.tsx`)

- Page: `Page` (lined paper), `Boil` (filter: one unique `id` per page), `pen(q, width, color)` (ink stroke that draws on), `PENCIL`.
- Writing: `Write` (clip reveal, `anchor`), `Swipe` (highlighter).
- People and things: `Stick` (`style` from `HAIR`: spiky, bun, cap, long, curl, scarf; `pencil` for underdrawing; `wave`), `Sc` (scale a group about an anchor), `Hand` (pointing hand), `Cheeks` (blush + sweat), `Bed`, `Head` (small head that looks up "!" or down at a phone).
- Diagrams: `Bubble` (speech or `thought`), `Pie` (hatched wedge), `Spotlight` (lamp + cone, `power` to dim).
- `Caption`: handwriting on a paper wash with a highlighter on the spoken word (`top` default 1490).

## Sound

`npm run style-sfx -- sketsa` → `scribble`, `flip`, `pop`, `squeak`, `boing`, `ding`, `chime`, `switch`, `bubble`, `tick`, `whoosh`. Map: drawing → scribble, page flip → flip, a doodle appears → pop, highlighter → squeak, a comic beat → boing, a reveal → ding, a warm ending → chime. Bed: lo-fi electric piano, brushes and a plucked melody in F; `playful/curious` get drums and melody, `reflective/warm` keep piano and pad, `tense` thins out to piano only.

## Render cost / quality (v1.9)

The kit follows the shared `renderQuality()`: the input prop `quality` ('full' | 'lite') wins; otherwise software WebGL + ≤ 4 CPU threads → 'lite'. The starter passes `quality:'lite'` in a chat sandbox.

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

**Pitfalls (render).**
- **Never put your own filter on a page group.** That includes `feTurbulence`, `feDisplacementMap`, blur and drop-shadow. Any filter there brings back the full-page re-raster every frame, in LITE too. Use only the kit's `<defs><Boil id frame/></defs><g filter="url(#id)">` pattern.
- **Don't reuse a `Boil` id** for anything else. In LITE the filter element does not exist.
- **Keep the page still.** A camera drift or slow zoom on the page re-rasterises it every frame. The short page flips are fine.
- **Big multiply shapes are cheap only while static.** Highlighter swipes and spotlight cones blend inside the drawing layer, so keep them still once drawn.

## Landscape 16:9 (v1.11)

Wide reference: `Look-SKETSA-Wide`. Reference: `src/styles/sketsa/demo.tsx` › `SketsaWide` (`npm run stills -- --comp=Look-SKETSA-Wide out/look 0.6 1.6 2.6 3.6`).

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
