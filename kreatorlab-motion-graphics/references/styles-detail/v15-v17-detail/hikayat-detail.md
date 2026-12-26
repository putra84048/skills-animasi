# HIKAYAT detail

Full kit, sound, render cost/LITE, and landscape recipe for HIKAYAT. Open with `muse.read` before building HIKAYAT puppets, lontar scenes, or wide shots. Look, type, world and pitfalls essentials are in `v15-v17.md`.

## Kit (`src/styles/hikayat/kit.tsx`)

- Stage: `Kelir` (glow, weave, flicker, `dim`, `tint`), `Stage`, `HikDefs` (put once in every svg).
- Puppets: `Silhouette` (polygon `parts`, `perforate` step per part, `flip`, `rot`, `rod`, `extra` for solid ornaments), `GununganOrnament`, and a library of polygons: `GUNUNGAN`, `KING`, `THIEF` (also a commoner or fisherman), `WOMAN`, `CHILD`, `WOLF`, `FISH`, `HOUSE` (rumah adat), `MOUNTAINS`, `VOLCANO` ↔ `CALDERA` (same point count, so `lerpPts` morphs them), `ISLAND`, `SUN`, `QMARK`, `wave()` for water, `circlePts()`.
- Writing: `Lontar` (palm-leaf strip, `q` reveals it), `incised`, `lontarTitle()`, `lontarText()`, `Tally` (scratched counting marks).
- `Caption`: a lontar leaf with incised words, the spoken word in ember (`top` default 1488).

## Sound

`npm run style-sfx -- hikayat` → `gong`, `kecrek`, `swoosh`, `kendang`, `chime`, `magic`, `water`, `splash`, `thunder`, `rain`, `flood`, `boom`, `rumble`. Bed: synthetic gamelan in slendro (saron, bonang, kenong, gong every 8 beats, kendang, suling). `reflective/warm` = saron + suling, `playful/curious` add bonang and kendang, `tense/dramatic` drop the melody for a low gong drone and kendang rolls; `styleHits` `hit` = a big gong.

## Render cost / quality (v1.9)

The kit follows the shared `renderQuality()`: the input prop `quality` ('full' | 'lite') wins; otherwise software WebGL + ≤ 4 CPU threads → 'lite'. The starter passes `quality:'lite'` in a chat sandbox.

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

**Pitfalls (render).**
- **Big shapes that move every frame are the remaining LITE cost.** A drifting `WATER`, a gunungan sweeping across, or full-screen rain re-rasterise everything under them in the scene SVG. Move large scenery only when the story needs it, and let small puppets carry the motion.
- **Don't fade the `tint` colour per frame through a whole scene.** Use `dim` for darkening, which is free in LITE, and keep the tint for storms.
- **Give every `Silhouette` a unique `id`.** LITE derives its pattern and clip ids from it.
- **Don't add masks, blurs or drop-shadows of your own** to silhouettes or the scene `<svg>`. In LITE they bring back the per-frame cost the kit removed.

## Landscape 16:9 (v1.11)

Wide reference: `Look-HIKAYAT-Wide`. Reference: `src/styles/hikayat/demo.tsx` › `HikayatWide` (`npm run stills -- --comp=Look-HIKAYAT-Wide out/look 0.6 1.6 2.6 3.6`).

- **Stage.** `Kelir` fills the frame with a wide lamp pool (1400×860 at 50% 40%). `Stage` defaults to top 960 in landscape: a 120 px banana trunk (portrait 1700). Puppet feet at y ≈ 820; their rods run behind the caption into the stage.
- **Grid.**
  - Title lontar top-left: x 110, y 64, w ≈ 780, `lontarTitle(48)`. A centred title collides with the gunungan tip and the king's crown.
  - Scenery band behind: y 250–770. Puppets: y 130–820. Caption leaf: y ≈ 850–948.
- **Puppets face each other ACROSS the width.** One at x ≈ 640, the other `flip` at x ≈ 1290, s ≈ 1.15 (portrait 1.25 at 380 / 720). The scenery shows between them. Extra characters enter from beyond the frame edges.
- **Gunungan.** s ≈ 0.72 at y 830, centre stage. A sweep off left needs ≈ −1500 px (portrait −1300).
- **Scenery: widen, don't enlarge.** Use `scalePts(pts, sx, sy)` instead of a bigger `s`. `scalePts(MOUNTAINS, 1.65, 0.9)` spans 1920 at a height of ≈ 500. Scale `VOLCANO` and `CALDERA` by the same factors, so `lerpPts` still morphs them.
- **Kit change: silhouette box.** In landscape a `Silhouette` is drawn (and clipped) in its parts' bounding box, not the fixed −600..600 × −1200..100 rect. Widened scenery and `WATER` (±1300) are no longer cut, and each mask is smaller. Portrait keeps the old rect: identical pixels, and WATER is still clipped there.
- **`Caption`.** Without `top` in landscape: bottom edge 132 px above the frame bottom (just above the stage), max 1400 wide, 54 px (portrait: top 1488, max 960, 58 px).
- **Lontar labels.** The example's centring `(1080 - w) / 2` becomes `(W - w) / 2`. The example's side-by-side leaf pair (`janji…` / `gunung…`, two 480 px leaves at x 40 / 560) becomes two ≈ 620 px leaves around the centre, above the stage. Lontar text stays one line (nowrap).
- **SVG.** `<svg width={W} height={H}>` with `<HikDefs />`, as before. Give every `Silhouette` a unique `id`.
- **Render cost.** LITE is unchanged. A wide frame renders as fast as portrait (FULL is a little faster: the bbox masks are smaller).
