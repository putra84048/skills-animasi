# GEOMETRIK detail

Full kit, sound, and landscape recipe for GEOMETRIK. Open with `muse.read` before building GEOMETRIK phases or wide shots. Look, type and pitfalls essentials are in `v15-v17.md`.

## Kit (`src/styles/geometrik/kit.tsx`)

`GridPage`, `Big` (number/headline with `stretch`), `ps` (snappy progress), `Block` (colour block/circle that scales, slides from the left or up), `Abs` (positioned text), `label()` (tracked caps), `Caption` (black bar, the spoken word on yellow).

## Sound

`npm run style-sfx -- geometrik` → `tick`, `slam`, `pop`, `click`, `swipe`, `wipe`, `flip`, `ding`, `rise`, `down`, `cut`, `thud`. Bed: marimba arpeggios with kick + clap in `bright` sections, a low pulse in `tense`, marimba only in `calm`.

## Landscape 16:9 (v1.11)

Wide reference: `Look-GEOMETRIK-Wide`.

**Kit API (v1.11).** `GridPage`: portrait unchanged (columns at x 72 + 90n, rows at y 60 + 90n). Landscape grid is symmetric: **columns at x 60 + 90n (60 … 1860), rows at y 90n** — snap content to x 150, 240 … 1770 and y 90 … 990. `Caption` (black bar, spoken word on yellow): portrait unchanged (`top` 1500, margins 72, 52 px, max 936); landscape **bottom-anchored** (bottom edge at y 946), side margins 150, 48 px, max 1400; `top` still pins it. `Big`, `Block`, `Abs`, `label()` are coordinate/size-driven: lay them out anew.

**Phase recipe (each phase still owns the whole frame).** Headline across the top (`Big` 130–140, `stretch` 70, x 150, y ≈ 96); one row of big shapes y 270–630 (blocks of 4×4 cells = 360 px: the number in red, its symbol in a yellow circle) on the left half, the chart on the right half (bars 180 wide on columns 1050/1320/1590, baseline y 630); a full-width colour band x 150–1770 (h 150) at y 660–810 ties both halves; caption below. Demo: `Look-GEOMETRIK-Wide`.

**Using the width.** A giant number goes left (`Big` 400–520) with its label or comparison on the right half — not centred alone. Comparisons sit side by side (A | B halves) instead of stacked; rows of blocks for years run horizontally (up to 18 cells of 90). Dominant shape ≥ 40 % of the frame means ≈ 830k px² in 16:9: use wide fields (1620×450) or half-frame blocks (810×810), and full-bleed colour flips at W×H (`useFrame()`).

**Gotchas.** The portrait 936-wide bar (x 72–1008) becomes x 150–1770; portrait 72 px margins become 150 (safe side 110 + grid snap). `Block from="left"` slides 400 px — fine in both formats. SVG layers for bars must be W×H. Keep the snappy `ps` timing and the 4-beat structure; one idea per phase, cleared before the next.
