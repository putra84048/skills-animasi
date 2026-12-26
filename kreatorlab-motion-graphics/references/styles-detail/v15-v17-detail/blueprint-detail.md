# BLUEPRINT detail

Full kit, sound, landscape sheet recipe and gotchas for BLUEPRINT. Open with `muse.read` before building BLUEPRINT drawings or wide shots. Look, type, world, signature moves and pitfalls essentials are in `v15-v17.md`.

## Kit (`src/styles/blueprint/kit.tsx`)

- Geometry: `isoAt(cx, cy, k)` (iso projection), `poly`, `seg`, `line(q, w, color)` (stroke props that draw on).
- Parts: `IsoBox` (filled faces, visible edges draw on, hidden edges dashed; `topInset` for keycap/frustum shapes), `Hatch` (concrete or section hatch that wipes in), `BreakMark`, `Figure` (architectural scale person).
- Annotation: `Typed`, `Callout` (dot, elbow, numbered balloon, typed label; `side` left/right), `Dim`, `Panel` (titled detail frame).
- `Caption`: mono box with crop marks, the spoken word yellow and underlined.

## Sound

`npm run style-sfx -- blueprint` → `blip`, `scribe`, `confirm`, `drop`, `whir`, `clank`, `snap`, `chop`, `spring`, `alarm`, `whoosh`. Map: a line draws → scribe, a callout appears → blip, a spec confirmed → confirm, failure → snap or alarm, a mechanism locks → clank, a spin-up → whir. Bed: plucked arpeggio + soft kick/hat + sub bass (A minor → C major for `hopeful`); `suspense/tense` remove the kick and lift the arpeggio with ticks; add `styleHits` `{"type":"hit"}` on the payoff click and `{"type":"riser"}` before it.

## Landscape 16:9 (v1.11)

Wide reference: `Look-BLUEPRINT-Wide`.

**Kit API (v1.11).** `Caption` (mono box with crop marks): portrait unchanged (`top` 1500, 50 px, max 960). Landscape: **bottom-anchored** (bottom edge 134 px above the frame edge → one line at y ≈ 846–946), max width 1400, 46 px; `top` still pins it. Drawing pieces (`IsoBox`, `Callout`, `Dim`, `Hatch`, `BreakMark`, `Figure`, `Panel`, `Typed`) are coordinate-driven: give them landscape positions. Grid: size the 36/180 px pattern rects to W×H (screen-fixed) or to the whole world (as the example does).

**Sheet recipe — title block left, drawing right.**
- Left column x 110–860: `Typed` sheet number (34 px cyan, y ≈ 190), the statement in `'BP Head'` 96–104 px (y ≈ 300), a thin rule, 2–4 typed spec lines (30 px, part numbers matching the callouts), a `Hatch` section sample (≈ 170²) with its label.
- Right column x 950–1500: the iso drawing (`isoAt(1230, 560, 310)` for a ±0.5 box exploded up to z 1.06 → y 110–715), callouts on its **free (right) side** with labels ending ≤ x 1810, `Dim` under it at y ≈ 790, `BreakMark` beside it.
- Demo: `Look-BLUEPRINT-Wide`.

**Episode layout.** 16:9 is made for "main drawing + DETAIL panel beside it": put DETAIL `Panel`s to the **right of the main drawing at the same height** (not below), so one frame shows section + detail; the camera pans horizontally between details. A tall section (lift shaft) is shown by panning down it at s ≈ 0.8–1 with the active detail docked beside it. Pull-backs show far more sheet (s ≈ 0.4 shows ≈ 4800 px of width), so lay sheets out horizontally. Header bar (example: left/right 96, top 96): landscape top 64, left/right 110; sheet titles below y ≈ 150. Summary checklist: a right-half box (x 1000–1810), not full width.

**Gotchas.** Callout labels must never cross the title-block text: choose `side` by which side is free. World SVG text scales with the camera (pull-back titles 120–150 px world size). `line()` already sets stroke/strokeWidth: do not pass them again (TS2783).
