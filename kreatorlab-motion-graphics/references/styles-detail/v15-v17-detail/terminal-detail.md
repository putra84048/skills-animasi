# TERMINAL detail

Full kit, sound, render cost/LITE, and landscape recipe for TERMINAL. Open with `muse.read` before building TERMINAL windows or wide shots. Look, type and pitfalls essentials are in `v15-v17.md`.

## Kit (`src/styles/terminal/kit.tsx`)

`Win` (window, `color`, `shake`), `Typed` (typing with cursor), `Bar` (block bar with missing cells), `PixelBust` (dithered portrait), `Phone` + `Bubble` (a terminal-styled phone and messages), `Lock` (open/closed padlock), `HexRain`, `Glitch`, `CRT` (render last), `glow()`, `Caption` (prompt line, the spoken word inverted).

## Sound

`npm run style-sfx -- terminal` → `ting`, `msg`, `keys`, `key`, `blip`, `glitch`, `drone`, `ok`, `warn`, `lock`, `granted`, `drain`, `alarm`, `error`, `x`. Bed: dark synth, pulsing saw bass, square arpeggio and drums in `bright`, drone + ticks in `tense`.

## Render cost / quality (v1.9)

The kit follows the shared `renderQuality()`: the input prop `quality` ('full' | 'lite') wins; otherwise software WebGL + ≤ 4 CPU threads → 'lite'. The starter passes `quality:'lite'` in a chat sandbox.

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

**Pitfalls (render).**
- **Whole-screen motion every frame costs the most on a CPU renderer.** That includes a scrolling background, moving scanlines, a rolling bar, or a screen shake outside the short glitch windows. Keep shakes and `Glitch` to about 0.2 s bursts.
- **Dim SVG text with `fillOpacity`, not `opacity`.** Opacity on many `tspan`s gives each one an offscreen layer.
- **Keep scaling pops of huge glowing type short.** A `glow()` text of 150 px or more that scales every frame (the "404" pop) is the most expensive moment in a TERMINAL episode.
- **Don't animate a window's size or position continuously.** `Win` and `Phone` glows are blurred box-shadows. They are cheap while still and costly when they move every frame.

## Landscape 16:9 (v1.11)

Wide reference: `Look-TERMINAL-Wide`. Reference: `src/styles/terminal/demo.tsx` › `TerminalWide` (`npm run stills -- --comp=Look-TERMINAL-Wide out/look 0.6 1.6 2.6 3.6`).

- **Full-frame pieces size themselves.** `HexRain` (25 columns × 25 rows on 1920×1080, same pitch). `CRT`: scanlines, grain and vignette over the whole frame. `Glitch`: slices spread over the frame height.
- **Grid.**
  - Prompt rail at y 64 across x 110–1810: `user@host:~$` left, topic tag right.
  - Windows tile below it in y 120–800: left ⅔ (x 110–1150) and right ⅓ (x 1210–1810), with 30–60 px gutters.
  - Caption bar centred at y ≈ 856–950.
- **Tile, don't stack.** A portrait 936×1100 window becomes a 1040-wide left window plus a 600-wide right one, or a log over a status tile.
- **No blank tiles.** A tile that stays empty until a cue holds a dim placeholder window (`STATUS: NORMAL` in `T.dim`), which the glitch swaps for the ALERT.
- **Type sizes.** `Win`'s 30 px body is small in a 1040-wide window: wrap the content in `fontSize: 36`. Block `Bar`s 52 px, VT323 heads 84–130 px.
- **`Phone`.** Placement props: `cx`, `cy` (centre of the 780×1250 body) and `s`. Landscape default is 450, 445, 0.6 → 468×750 in the left column (y 70–820), with windows/text on the right. At 0.6 the phone's text shrinks, so inside a landscape phone use `Bubble size={56}` (default 38) and titles ≥ 90 px. Portrait defaults are the v1.10 spot.
- **`Win`.** The title rule is long enough for windows up to 1700 wide.
- **`Lock`.** Inside an svg, leave ≈ 100 × s px above the lock: the open shackle rotates up and is cut by the svg edge.
- **`Caption`.** Without `top` in landscape: a centred bar max 1400 wide (x 260–1660), bottom edge 130 px above the frame bottom, 42 px. Portrait unchanged: full width at top 1500, 46 px.
- **Re-setting the example.**
  - S2's six digit boxes fit one row under a 130 px headline.
  - S5's three locks spread to x ≈ 480 / 960 / 1440, with the `otp.info` window beside them, not under them.
  - Full-height windows (h 1100–1180) become h ≤ 680 tiles.
- **Render cost.** LITE is unchanged. A wide frame renders as fast as portrait.
