# PETA detail — full kit, map data, pitfalls, render cost, landscape (v1.8 / v1.11 / v1.16)

Full reference for building PETA. Essentials are in `../v18.md`; open this file with `muse.read` before baking/using a map, placing on-map marks, LITE renders, or wide shots.

**Look.** A real map, not an illustration: Natural Earth coastlines and borders (public domain) on a muted paper palette `PETA`: sea `#D7E3E1`, land `#F3EEE2`, coast `#A89E8B`, borders `#BDB3A0`, ink `#1F2A33`, one vermilion `#E2553A` (lines, pins, stamps), one highlighter yellow `#F6CF3A` (fills, `Hl` sweeps), card `#FFFDF8`, deep sea `#B4CBCF`, dry shelf `#E6D8B6` hatched `#C8B286`, and two side tints for comparisons, cool `west #6E93A8` / warm `east #DE8A5E`. Dashed white graticule, a soft offset shadow under the land, paper grain, a live scale bar with a north arrow. Signature moves: the camera **flies** between places, a line **draws** across the map, islands or countries **fill** with highlighter, pins drop with pulse rings, a red ✕ **stamps** an island, a sonar ring **reveals** the depth, the sea **drains** to show the dry shelf, and Editorial white cards carry a source line.

**Type.** `'Peta Head'` = DM Serif Display (titles, big numbers, italic sea names) + `'Peta Label'` = Barlow Condensed 600/800 (tracked caps labels, kickers, captions). Both are registered by `<StyleFonts />`; the kit exports them as `SERIF` and `LABEL`.

**World and camera.** One map world; `flyCam(t, start, moves)` moves the camera between shots in the VO's pauses (1.1–2 s each), using a van Wijk smooth zoom, and pushes in slowly while it holds. A shot is `shot(lon, lat, s)`; `s` = screen px per map px. On the bundled map: s ≈ 0.45 shows Asia, Indonesia and Australia; s ≈ 1 shows an island group; s ≈ 6–12 shows a strait (inside the 10m detail box). Everything placed **on** the map is drawn in a screen-space `<svg>` from `toScreen(cam, lon, lat)` every frame, so type and strokes stay crisp at any zoom.

**Map data.** The bundled `src/styles/peta/map-nusantara.json` covers lon 86..160, lat −48..48: Indonesia, SE Asia, Australia, the 200 m depth zone, 12 named islands, `countries.Indonesia`, and a 10m close-up box around Bali–Lombok (lon 112.6..119, lat −13..−3.5). It works offline.
- **Another region:** download Natural Earth GeoJSON from `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/` (public domain; needs network egress). Use `ne_50m_land`, `ne_50m_admin_0_countries`, and optionally `ne_10m_land` and `ne_10m_bathymetry_K_200`.
- **Bake it:** `node scripts/make-map.mjs --out src/styles/peta/map-<region>.json --bbox lonMin,lonMax,latMin,latMax --land … --countries … [--country Italy] [--island Sicilia=14.2,37.5] [--deep …] [--detail-land … --detail-box … --detail-island …] [--place Roma=12.5,41.9]`. Full help is in the script header.
- **Use it:** `import MAP from '../styles/peta/map-<region>.json'` and pass `map={MAP as PetaMap}` to `MapView`/`ScaleBar` and as the last argument of `shot`/`toScreen`/`geoPath`/`proj`/`kmPerPx`.

**Kit (`src/styles/peta/kit.tsx`).**
- **Map:**
  - `MapView` (`cam`, `fx`, `map`, `id`, `grid`, `detailAt`). `fx: MapFx` takes:
    - `fills` (named islands)
    - `countries` (country fills)
    - `deep` and `sonar` (depth tint and its circular reveal)
    - `shelf` (dry-shelf dilation in map px, ≈340 on the bundled map) and `shelfTints` (lon/lat polygons)
  - Data and projection: `NUSANTARA_MAP`, `PetaMap`, `proj`/`unproj`.
- **Camera:** `shot`, `flyCam` + `Fly` (`at`, `dur`, `to`, `drift`), `toScreen`, `kmPerPx`, `ScaleBar` (`cam`, `map`).
- **On-map marks (screen svg):** `geoPath` (smooth path through lon/lat points; draw on with pathLength), `MapLabel` (halo text, `\n` lines, `serif`/`italic` for seas), `Pin` (drop + pulse rings), `Cross` (✕ stamp), `Measure` (distance bar + label chip), `Badge` (round icon with name tag; `kind` from the animal library — harimau, badak, gajah, orangutan, kakatua, kuskus, kanguru, burung — or `art` + `name`; optional `anchor` leader line).
- **Icons:** `AnimalArt`, `Boat`, `Ferry`, `Explorer` (generic silhouette, no likeness), `ClockIcon`.
- **Cards and type:** `Headline` (`kicker` + serif lines over the map) with `TopVeil` behind it, `Card` (white, `source` line), `LowerThird` (`title`, `sub`, `icon`), `Chip`, `Kicker`, `Hl` (highlighter sweep).
- **Charts:** `LevelGauge` (sea level in m), `StraitSection` (schematic cross-section; `bed`, `level`, `drop`, label props), `Spectrum` (two-sided bar with a sliding marker).
- **Utilities:** `pg` (glide easing), `inOut`, `Grain`, `PETA`, `SERIF`, `LABEL`.

**Captions.** `<Caption t={t} pages={PAGES} />`: an ink box at `top` 1580 (bottom edge ≈ 1672) in Barlow Condensed 600 56 px. The spoken word is yellow and upcoming words are at 40% white. Build pages with `pagesFor(words, 5, 30)`.

**Topic label.** A running HUD at top-left: a red dash and the topic in tracked caps (`— GARIS WALLACE`). Put the `ScaleBar` at top-right. Headline kickers name the beat (`BAGI AHLI BIOLOGI`, `ZAMAN ES`, `PENAMPANG …`).

**Sound.** `npm run style-sfx -- peta` → `pin`, `swoosh`, `draw`, `stamp`, `click`, `paper`, `rumble`, `wave`, `ding`, `thud`, `tick`, `pop`. Bed: 92 BPM documentary, pizzicato ostinato, warm pad, piano motif; low timpani and ticking when tense.

**Reference episode.** `references/examples/PETA_Garis-Wallace.tsx` uses the demo workspace's `makeCues`/`EpisodeAudio`; in the starter those are `at()`/`endOf()` from `src/lib/words.ts` plus Main.tsx audio and audio-plan `sfxCues`. Do NOT copy its `draftNoAudio` input prop; the starter has `--silent-draft`.

**Pitfalls.**
- **Sequence cards and headlines in the same spot.** The old one must be fully gone (≥ 0.3 s) before the next comes in. A card fading out under a new headline overprints.
- **Never draw-on a line inside the camera group.** Do not put `pathLength`/dash draw-on there, and do not mix it with `non-scaling-stroke`. Draw it in screen space via `geoPath`.
- **Bbox margin.** Make the bbox ≈ 20% bigger than the widest shot. Land is clipped at the bbox, so a cut continent shows a straight edge. Portrait frames are tall: check the top and bottom latitude of the widest shot.
- **Detail box.** The detail box must contain the whole viewport whenever `s ≥ detailAt[1]`. Keep close-up cameras centred in it. Without it, 50m coasts look jagged above s ≈ 4.
- **Country fills inside the detail box.** They disappear there unless the baker set `--detail-country` (only valid when all detail land is that country). Island fills there use `detail.islands` if baked.
- **Fills stack.** An island tint over a yellow country fill turns olive: fade the tints out while the country highlight shows. Keep big land tints (a whole continent) ≤ 0.45 opacity.
- **Labels collide.** Move labels away from lines, pin heads, route endpoints and the right 120 px. A label anchored to a far place sits at the frame edge during a fly, so fade it in after the fly settles.
- **Distance bars.** `Measure` puts its chip 70 px above the midpoint, so a vertical bar hides under it: use horizontal bars over water, not red on a yellow fill. Compute distances from the data (closest coast points) and write "±".
- **No counting numbers.** A rolling counter in proportional serif digits was flagged by the flicker scan, and it said "lebih dari 20 m" mid-roll. Reveal the final number instead.
- **✕ stamp and first frame.** The ✕ draws its circle first, then the strokes (a zero-length round-cap line shows as a red dot). Start the first headline and map label at negative times so frame 0 is never a bare map.
- **Draft renders.** `--muted` still fetches music and SFX files: render with `--silent-draft` until audio exists.

**Render cost / quality.** PETA has a LITE path, chosen by `renderQuality()` from `src/styles/shared.tsx` (input prop `quality`, or automatic on software GL with ≤ 4 threads, which is the chat sandbox). FULL is unchanged.

In FULL the map is SVG. On software GL (SwiftShader), Chrome re-runs every big path for every raster tile, so one map re-raster costs about 3 s of CPU. It happens on every frame where the camera or any map effect changes, which in FULL is every frame because of the slow push-in.

In LITE, `MapView` draws the same layers on a CPU-backed `<canvas>` (2D context with `willReadFrequently`, so Skia rasterises in software) from cached `Path2D`s of the same path data. An unchanged frame is not redrawn. LITE also changes these things:
- When zoomed out, paths are thinned to about 2.4 screen px, and islets smaller than about 3 px are dropped.
- The camera does not push in while it holds.
- The 50m and 10m maps switch at the midpoint of the zoom instead of crossfading.
- The dry shelf fades in as one shallow-sea fill: it does not grow out of the coast and has no hatching.
- The land has no offset shadow.
- The grain is a light normal-blend layer instead of a multiply blend.
- Cards and lower thirds get hard offset shadows instead of blurred ones.

The overlay marks (labels, pins, lines, badges, cards, captions) are identical in both qualities.

| Chrome-tree CPU ms/frame (swangle, 2 workers) | FULL | LITE |
|---|---|---|
| zoom-out fly, strait → region (Bali/Lombok to the west) | 1210 | 338 |
| fly at zoom ≈ 1 across the region | 3313 | 375 |
| ice-age shelf drying | 7420 | 285 |
| strait close-up + dry shelf + cross-section card | 22289 | 381 |
| whole-region final view (s ≈ 0.47) | 3393 | 243 |

LITE was measured over 60-frame windows and FULL over 20–30-frame windows. Measured on the PETA "Garis Wallace" episode.

**Pitfalls (render cost).**
- **Map changes are expensive in FULL.** Every frame in which the map changes (camera, an island or country fill fading, `shelf`, `sonar`, `deep`) is a full map redraw: about 0.3 s in LITE, 1–20 s in FULL on software GL. Keep map-effect animations short. Put anything that pulses or loops (rings, bobbing badges) in the screen-space overlay, not in `MapFx`.
- **New map layers go in both renderers.** Add any new layer to both `MapLayers` (FULL SVG) and `drawMap` (LITE canvas), or LITE will not show it. Never put SVG filters, blur or `mix-blend-mode` on the map.
- **Huge strokes.** The FULL dry shelf is a coast stroke hundreds of px wide. A round join per vertex on the 10m coast was about 19 s of the 22 s strait frame. In LITE it is a plain fill; do not reintroduce giant strokes.
- **Dashes run the full length.** Dashed strokes (the graticule) generate dashes along the whole line before clipping. LITE draws the graticule only inside the viewport.
- **Legend swatches.** A hatched swatch in a legend no longer matches the unhatched LITE shelf. Use a plain swatch if the video will render in LITE.
- **Stills.** Checking LITE locally: pass `--props='{"quality":"lite"}'` to renders and stills. Without it a Mac with a GPU renders FULL.

**HALUS (v1.16):** drift only, at half strength on the map camera: `const cam = halusCam(flyCam(...), t, from, to, i)` and use that cam for MapView, toScreen marks and ScaleBar; headline/lower-third/caption stay screen-locked.

#### Landscape 16:9 (v1.11) — PETA

Wide reference: `Look-PETA-Wide`.

**Frame.** The wide map shows 1.8× more longitude and 0.56× the latitude at the same zoom `s`, so it suits east–west subjects. The bundled map fits Sumatera → Maluku at s ≈ 0.95 and Java + Bali + Lombok at s ≈ 3. Re-pick every `shot()` for 16:9: a north–south chain (Sumatera, Sulawesi) needs a lower `s` than in portrait, and a strait pair or a ferry route can zoom in further. Check the left/right longitudes of the widest shot against the bbox, not the top/bottom.

**Camera API.** `Cam` has a new optional `view: {W, H}`. `flyCam(t, start, moves, drift?, view?)` stamps it on the result, and `toScreen`, `geoPath` and `MapView` centre on it. If `view` is unset, they use the project format (src/project.json), so a landscape `Mograph` episode needs no extra argument. Comps whose size differs from project.json (QA sheets, galleries) must pass `useFrame()` as the 5th argument. The van Wijk fly measures the long side (1920 in both formats), so fly timing is unchanged. MapView, the LITE canvas and the graticule culling all size to the frame.

**Layout (1920×1080; safe top 64, sides 110, bottom 120).**
- HUD topic label: left 110, top 64. `ScaleBar` defaults to its right end at W−110, y 100 (portrait 950/128 is unchanged).
- `Headline` defaults to left 110, top 116, 1000 px wide. New props `left` and `width` move it, e.g. to the right half. Size 100–120 for one line. `TopVeil` defaults to h 440.
- In wide, draw `TopVeil` BEFORE the overlay `<svg width={fr.W} height={fr.H}>`. The veil spans the whole width, so a pin or a `Measure` chip in the top band would fade under it. The headline stays on top of both.
- Keep the subject in the middle band, y ≈ 300–780. At s 3 with the camera on lat −7.55, Java sits at ≈ 320–720.
- `LowerThird` (new `left` prop, default 110) goes bottom-left at top ≈ 676, so its bottom (≈ 835) clears the caption band. The wide caption is centred and up to 1400 px wide, so nothing else may sit below y ≈ 850.
- `Card` defaults to a 900-px column at the left (left 110). For the right column pass `left={W-110-900} right={110}`. A card is the natural "text column" next to a map subject on the other side.
- Icon `Badge`s go in open sea beside the subject with a leader line. Top-right under the scale bar works. Route the line around islands.
- `Caption` (wide): centred, ≤ 1400 px, bottom edge 130 px above the frame edge, grows upward. `top` still overrides.

**Gotchas.**
- Keep the `Measure` bar ≥ 110 px below the headline's bottom (≈ 290).
- Detail box: a 1920-wide viewport is 1920/s map px wide. The bundled 10m box is 277 × 416 map px, so wide close-ups are only fully 10m at s ≥ 7.5. Below that, the 50m map shows past the box edge with a visible seam. Use s ≥ 7.5 with `detailAt={[6, 7.5]}`, or re-bake with a wider `--detail-box`.
- Labels anchored to far places ride the side edges during a fly: fade them in after it settles.
- Render cost: same pixel count. 240 frames rendered portrait vs wide in 5.4 vs 4.8 s FULL and 5.4 vs 5.5 s LITE. LITE wide was checked.
