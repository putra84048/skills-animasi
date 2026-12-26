# MIDNIGHT / MINIATUR detail

Landscape recipes for MIDNIGHT and MINIATUR. Open with `muse.read` before building wide shots in either look. Look, HALUS levels and the pointer to SKILL.md §3–§7 are in `v15-v17.md`.

## Landscape 16:9 (v1.11) — MIDNIGHT

Wide reference: `npm run kit-preview-wide` (KitGalleryWide).

**Kit API (v1.11).** `x` now defaults to the frame centre (`useFrame().cx`) in `KineticHeadline`, `SimulasiBadge`, `RupiahCounter`, `NotificationCard`, `BarChart`, `LineChart`, `IndonesiaMap` (portrait unchanged: 540). Width defaults: `KineticHeadline` 940 → **1400** landscape, `IndonesiaMap` 1000 → **1500**. `Callout` draws on a W×H canvas; `ChatBubble side="right"` anchors its right edge at `x` in both formats. Everything else takes explicit x/y and **needs landscape positions**: `PhoneFrame`, `Banknote`, `PriceTag`, `PercentRing`, `Thermometer`, `PersonFigure`, `Warung`, `Callout`, `ChatBubble`. Living examples of every piece in 16:9: `npm run kit-preview-wide`.

**Frame.** 1920×1080, safe top 64 / sides 110 / bottom 120. Captions (`WordCaptions`, no `y` prop) sit at y 830–950, max 1400 wide: keep content above ≈ y 800 while captions show. Never pass the portrait `y={1470}`.

**Recipe — two columns, words left, visual right.**
- Words column x 110–990: `KineticHeadline align="left" x={130} width={860} size={88–104}`, `NotificationCard x={560} width={860}`, `RupiahCounter x={560} size={160}`, price tags in a row under it, `SimulasiBadge x={250}` (it is centre-anchored).
- Visual column x 1050–1810: `PhoneFrame width≈430 y≈90` (tall things may use y 90–980), fanned `Banknote width={620}`, `PercentRing size≈460`, `Thermometer height≈820`.
- Wide things use the width: `IndonesiaMap width={1500–1600} y≈300` under a one-line headline (size 76, width 1700); `BarChart width≈1040 height 640` left two thirds + ring right; `LineChart width≈1180 height≈680` + thermometer right.
- Dialogue: two `PersonFigure`s at x ≈ 600 / 1320 (y 380, height 620), each `ChatBubble` (size 44) above its speaker.
- Stall/place scenes: headline left column, `Warung width≈760` centre-right, pointing person beside it.

**Gotchas.** `Callout` coordinates are canvas px: recompute them from the target's scale (Warung `s = width/700`, sign centre = `(x, y + 26·s)`). `SimulasiBadge`/`PriceTag` are centre-anchored (left column: x = left edge + half width). One small piece centred alone reads empty. `Main.tsx` shows the scene recipe (Hook headline in the sky top-left, Mechanism 3 cards 440×320 across x 110–1810 with the progress bar at y 745, Payoff headline left + insight card right x 1000–1810).

## Landscape 16:9 (v1.11) — MINIATUR

Wide reference: `npm run kit-preview-wide` (KitGalleryWide).

**What IsoCity does in landscape (automatic, same props).** The portrait 8×8 core city (`LAYOUT`, roads gx 3 / gy 5) sits unchanged in the middle of a **16×16 neighbourhood** (gx, gy −4 … 11): ring roads at gx/gy −1 and 8, the main roads extended, seeded outskirts (low houses/trees/parks on the two far edges, low towers mid-ring, nothing tall in the near rows), 10 extra cars, wider smoke bands. Sky gradient, veil and the slab/table run edge to edge (horizon at 0.64·H). Framing at `camScale` 1: city point (540, 977) lands at the frame centre at base scale **0.82**, so the whole diorama (tallest core tower → near slab corner) fits the 1080 height and spans x ≈ 170–1750. Portrait output is byte-identical.

**City space is unchanged.** `cityPoint(gx, gy, z)`, `children` and `skyChildren` use the same coordinates in both formats, so overlays anchored with `cityPoint` keep working; landscape also allows gx/gy −4 … 11. Screen position in landscape: `x = 960 + camX + (cx − 540)·0.82·camScale`, `y = 540 + camY + (cy − 977)·0.82·camScale`. `camScale` multiplies the base 0.82 and still zooms around the frame centre; `camX/camY` are screen px.

**Sun.** `SUN` (780, 400) is portrait; landscape uses **`SUN_WIDE` (1150, 520)** (screen ≈ 1460, 165, upper-right sky). Anything in `skyChildren` that references the sun must pick `useFrame().wide ? SUN_WIDE : SUN`.

**Composition recipe.** Headline in the upper-left sky (top ≈ 150, left 110, width ≤ 760, left-aligned, size ≈ 104) — the far-left edge is low houses, so it stays clear; sun/weather upper-right; caption (y 830–950) over the near corner where only low houses/trees stand. Side info cards go in the lower-left/lower-right table corners (x < 400 or > 1520, y > 650). For a street close-up use `camScale` 2–2.5 with `camX/camY`; up to ≈ 1.3 keeps the whole core in frame.

**Gotchas.** Screen-space layers you add (weather, maps, labels) must size from `useFrame()` (W×H), not 1080×1920. Do not add tall buildings in the near rows (gx + gy ≥ 13): they hide the core and sit under the caption. Render cost measured equal to portrait (60 frames ≈ 5 s each). Reference: `Main.tsx` Hook with `"format": "landscape"`.
