# CAIR, PETA, KLIPING, LEMPUNG, KASET

Open with muse.read before building any of these looks.

---

## CAIR — liquid motion + liquid glass (v1.8)

**Look.** A slow mesh-gradient night (`#0B0A1F` with drifting violet/pink/cyan glows) where **volume is liquid**: gooey metaballs merge and split (SVG goo filter), glass tubes, galons, kidneys, beakers and tumblers fill with a sloshing sine surface, and **frosted glass** cards, pills and chips (backdrop blur + saturate) float on top. Scenes change with a **liquid sweep**: a 640 px band of liquid with wavy edges, bubbles and a foam line rises (flood) or falls (pour) across the frame, old shot above, new shot behind. Palette `K`: violet `#7B5CFF`, pink `#FF5FA2`, cyan `#33D6FF`, amber `#FFB547`, white `#F6F4FF`; `TONE` deep `#151040`, indigo `#2A1E73`, raspberry `#C42A68`, pale `#FFE9A6`; `SWATCH` pale→dark amber (5 steps). Give liquids a meaning and keep it (e.g. violet = the volume being counted, pink = blood, cyan = water).

**Type.** Sora only, registered as `'Cair Head'` (weights 300–800): 800 for numbers and titles, 600–700 for pills/chips, 300 for soft lead-in lines. `txt(size, weight, color)` gives the style object.

**World and camera.** No global camera. The video is a list of **shots**, each on its own mesh background, swapped by sweeps every 5–10 s (`up` = flood, `down` = pour). Inside a shot use a subtle `Drift`; to "dive into" something, push with the shared `camera()` + `World`, then fade the next shot in (`Shot.style` opacity) while its content scales up from the target point. A "wait…" beat freezes the liquid: render the shot with a clamped time (`tf = Math.min(t, T)`), dim it and pop a glass pill.

**Kit (`src/styles/cair/kit.tsx`).**
- Tokens: `CAIR`/`K`, `TONE`, `SWATCH`, `FONT`, `SOFT` + `ps` (soft progress), `txt()`, `mix(c1, c2, q)` (solid colour blend), `tick(t, hz=20)` (counter time).
- Liquid: `Goo` (`id`, `blur`=16; full-frame filter), `Blob` (`x y r fill t seed opacity`; body + two orbiting satellites = a living edge), `Gloss` (highlight for a blob, `x y r`), `wave(x0, x1, level, bottom, t, amp, seed)` (sloshing surface path), `edgeLine`, `GlassRect` (`x y w h r`; frosted vessel + streak).
- Shapes: `galonPath(cx, y0)`, `kidneyPath(cx, cy, s, flip)` + `inKidney(x, y)` (scatter points inside), `tumblerPath(cx, top, bottom, wTop, wBot)`, `KidneyIcon`, chip icons `Dot`, `Crystal`, `Hex`, `Ring`, `hexPts()`.
- Glass UI: `Glass` (`style`, `radius`), `Chip` (`t at text color|icon size out`; pops with overshoot), `Headline` (`t items=[{at, text}] until top=200`; pill that swaps text on cue), `Abs` (`x y w o center`).
- Scenes: `MeshBg` (`kind` night/deep/flood/amber/aqua), `Shots` (`t shots`) with `Shot = {from, render(t), bg, sweep?, until?, style?(t)}` and `Sweep = {at, dur=0.85, dir, colors, seed}`; `SweepBand`/`sweepClip`/`sweepGeo` are what `Shots` uses. `Drift` (`t seed amt`).
- `Caption`: frosted glass pill at `top` 1570, Sora 600 50 px, the spoken word on a pink→violet liquid pill, unspoken words at 40 %.

**Captions.** `pagesFor(words, 4, 24)`; render `<Caption t={t} pages={PAGES} />` after `<Shots>`. Big glass cards may repeat the line (the question card did); the caption stays.

**Topic label.** For body/health stories a small line `ILUSTRASI · BUKAN SARAN MEDIS` under the headline on the beat where a viewer could self-diagnose; otherwise a glass pill `SAINS · FAKTA`.

**Sound.** `npm run style-sfx -- cair` → `drip`, `bloop`, `bubble`, `splash`, `wave`, `glass`, `swell`, `drain`, `whoosh`, `gulp`, `pour`, `pop` (`wave` on every sweep, `splash` on counter landings, `glass` on pills and freezes). Bed: 90 BPM Rhodes chords, sub bass, water-drop arpeggios, soft kick; dark filtered pad + slow drops when tense.

**Reference episode.** `references/examples/CAIR_Ginjal-180-Liter.tsx` (71 s, nine shots) uses the demo workspace's `makeCues().at` and `<EpisodeAudio>`; in the starter use `at()/endOf()` from `src/lib/words.ts`, Main.tsx audio and `audio-plan.json` `sfxCues`. Do NOT copy its `draftNoMusic` input prop (the starter has `--silent-draft`).

**Pitfalls (learned on the demo).**
- Goo eats small radii: blobs under ~25 px vanish at `blur` 16. Use SOLID fills inside a goo group (gradients show seams between merged circles), draw `Gloss` outside it, and change a liquid's colour with `mix()`, never with opacity (the alpha threshold shrinks a faded blob). Every goo group is a full-frame blur: max two per frame, unique `id` per svg.
- Liquid in a vessel: clip AFTER the goo and make the `wave` wider than the vessel, or the threshold pulls the liquid off the walls; add the inflow column to the `clipPath` where drops or a stream enter.
- A stream only reads as liquid when drops overlap (spacing ≤ ~1.5 r, e.g. a drop every 0.03 s at 900 px/s); spaced drops look like dots.
- Flicker sources found by `flicker-scan` (51 frames): number counters changing digits every frame and an orbiting blob moving ~2 rad/frame (strobe). Fix: compute counters from `tick(t)`, cap orbits at ~2 laps/s with a smooth ramp, and draw a trail of ghost blobs spaced by speed (cap ~0.13 rad) so speed reads as a streak.
- Glass cards that reserve room for lines spoken later look like empty slabs: let each late line open its own height (`height: size * 1.06 * ps(...)`), so the card grows. Inline-block spans swallow trailing spaces (`Kalau180`): put `{' '}` between them.
- Never land on bare liquid or empty glass: the sweep band is only 640 px, every shot paints its own `MeshBg` (`Shots` does), and each shot must have content on its first revealed frame (fill vials/tubes on the beat before, start counters inside a card). Hide a vessel's liquid until the stream actually lands (no thin line at the bottom). The kit shows a caption page that starts before 0.15 s at full opacity, so frame 0 is designed.
- Keep streams and pipes out of the headline area (a stream behind a glass pill smears through its text): feed vessels from a glass tap below the title.
- `Shots` always sets a `clip-path` on every shot (`inset(0)` when idle) so `backdrop-filter` blurs the same before, during and after a sweep; keep that if you write your own layering.
- Chips stack in columns starting at x ≤ 690 (four chips fit inside x 960); flex-wrap rows only append, so earlier chips never jump.
- Health topics: no toilet imagery (show colour as glass vials/swatches), no medical claims beyond the script.
- **One blob is not a shot (buyer test v1.8).** A single drop on a dark field, an empty glass or a bar with nothing in it reads as a broken frame. Every shot needs one dominant liquid object covering roughly 40% of the safe area plus 2–3 supporting chips, labels or a vessel. Grow it from the previous shot's sweep instead of starting from nothing.

**Render cost / quality.** CAIR is one of the heavy looks in FULL: 1.3–2.0 s of Chrome CPU per frame on software GL (≈ 0.65–1.0 s wall per frame on a 2-core sandbox). Measured with a bisect on 60-frame ranges (`--gl=swangle`, 2 workers). The biggest cost is the **animated mesh background**: radial-gradient glows that move every frame and force a full-frame re-raster, about 0.65 s CPU/frame. Next comes **backdrop-filter glass**: the caption is glass on every frame, and cards/chips add more, about 0.33–0.44 s. The **goo filter** costs 0.06–0.16 s in FULL, but in LITE it becomes the main cost again (0.28 s on question/nephron). The blurred **60 px card shadow** costs about 0.21 s, and the idle `clip-path` about 0.09 s.

`renderQuality() === 'lite'` (input prop `quality`, or automatic on software GL with ≤ 4 threads) switches all of this inside the kit:
- `Goo` renders no filter, so attach it with `{...gooFilter(id)}`, which is `{}` in LITE. Blobs then just overlap, and a translucent `Blob` fill (`#rrggbbaa`) is drawn opaque with group opacity, so overlaps don't show.
- `MeshBg` glows are frozen on their own layer (`will-change: transform`), and `Drift` does nothing.
- `Glass`, `Chip` and the caption become tinted indigo panels with a border, an inset highlight and a hard 8–10 px offset shadow, with no backdrop blur.
- `Hex` loses its drop-shadow, and idle shots have no clip-path.

FULL is unchanged, pixel for pixel: 25/25 frames identical against the pre-LITE bundle.

| range (60 frames) | FULL CPU ms/frame | LITE CPU ms/frame | LITE wall ms/frame (12-core Mac under load) |
|---|---|---|---|
| tank + counter card | 1747 | 417 | 262 |
| kidneys, camera push | 1264 | 385 | 263 |
| sweep (two shots + band) | 2011 | 604 | 332 |
| nephron (goo ball, drops, chips) | 1594 | 380 | 224 |
| question (goo blobs, big card) | 1833 | 467 | 343 |
| reabsorption stream | 1576 | 332 | 191 |
| tumbler pour | 1489 | 349 | 188 |

LITE gives up these things:
- No gooey necks: blobs merging and streams of drops read as overlapping circles or beads, not one smooth liquid.
- No frosted blur behind glass: panels are tinted, so the content behind no longer shows through blurred.
- No slow glow drift and no shot drift.

It still reads as CAIR at phone size: liquid vessels, sloshing surfaces, glass panels, sweeps, the palette.

**Pitfalls (render cost).**
- Always attach goo with `{...gooFilter(id)}`, never a hard-coded `filter="url(#id)"`.
- Keep blob fills solid, or translucent as `#rrggbbaa` (LITE fades the group). Without goo, an `rgba()` fill shows the circle overlaps.
- Space stream drops at ≤ ~1.5 r so the LITE beads still read as a stream.
- Don't add your own full-screen animated gradients, blurs, `backdrop-filter` or big blurred shadows in a scene. Use `MeshBg`, `Glass` and `Chip`, which already switch.
- A whole-frame camera move (`World` push, dive) re-rasters everything on those frames. Keep pushes short (≤ 1 s).
- Sweeps are the most expensive frames (two shots + band). Don't stack sweeps back-to-back, and don't put a goo-heavy shot on both sides of one.

**HALUS (v1.16):** drift only, built into `<Shots>` (shot index = drift index). Put screen-locked parts of a shot (Headline pill, title card) in `Shot.overlay` — sweep-revealed, never drifting; Caption stays after Shots.

#### Landscape 16:9 (v1.11) — CAIR

Wide reference: `Look-CAIR-Wide`.

**Frame.** Draw each shot's svg at `width={W} height={H}` (1920×1080 from `useFrame()`). The `Goo` filter region, `Abs center` (0…W), `Shots`, `SweepBand` and `sweepClip` read the frame themselves. CAIR has no global camera, so nothing else moves.

**Grid — use the width, never a centred tower.**
- (a) Three columns: the dominant liquid object (goo mass / vessel, ≈ 520 px) in the left third (centre ≈ 470, 540) with its glass counter card on it; chips as a middle column at x ≈ 800 (4 chips fit y 340–720); a row of 3 tubes on the right (x 1220 / 1450 / 1680, 140×440, y 290–730).
- (b) Two columns: the glass title card centred in x 130–1030 at y ≈ 350 (`Abs x={130} w={900} style={{display:'flex', justifyContent:'center'}}`), the vessel on the right (tumbler cx 1420, y 150–800).
- Every shot still needs one dominant liquid object covering ≈ 40 % of the safe area, plus 2–3 chips/labels.

**Headline.** Default `top` is 64 in landscape (portrait 200), centred. New `left`/`right` props (px from the frame edges, default 64) centre it over one column, e.g. `left={110} right={960}`.

**Caption.** Without `top` → bottom-anchored (bottom 134 px, a wrapped page grows upward), Sora 48, max width 1400. Keep content above y ≈ 820.

**Sweeps.** They stay vertical (flood up / pour down). The band is 640·1080/W = 360 px in landscape (the same area as portrait's 640). Edge samples scale with W, so the wave length in px is unchanged, and there are 28 bubbles across. `sweepGeo(t, s, fr?)` and `sweepClip(t, s, fr?)` take an optional `{W, H}` (pass `useFrame()`; the default is portrait). Duration stays 0.8–0.85 s.

**LITE.** Unchanged logic. The wide LITE stills were checked (tinted panels, no goo), and the LITE portrait output is identical.

**Render cost.** Same pixel count. Full-quality 60-frame ranges measured equal: frames 0–59 took 4.2 s portrait vs 4.3 s wide, and the sweep range took 5.7–5.8 s vs 5.6–5.9 s.

**Gotchas.**
- Goo ids stay unique per svg.
- Vessels are 440–650 px tall in landscape (portrait 400–780). Numbers riding above a liquid level need about 60 px of headroom below the headline row (y ≥ 200).
- `Abs center` ignores `x`/`w` (it is kept for portrait compatibility). For a column, use `x` + `w` + flex centring.
- Leave the 110 px side margins for cards; the mesh background fills the rest.



## PETA — video-essay map (v1.8)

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

**Pitfalls (learned on the demo).**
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
- `Measure` puts its chip 70 px above the bar. Keep the bar ≥ 110 px below the headline's bottom (≈ 290).
- Detail box: a 1920-wide viewport is 1920/s map px wide. The bundled 10m box is 277 × 416 map px, so wide close-ups are only fully 10m at s ≥ 7.5. Below that, the 50m map shows past the box edge with a visible seam. Use s ≥ 7.5 with `detailAt={[6, 7.5]}`, or re-bake with a wider `--detail-box`.
- Labels anchored to far places ride the side edges during a fly: fade them in after it settles.
- Render cost: same pixel count. 240 frames rendered portrait vs wide in 5.4 vs 4.8 s FULL and 5.4 vs 5.5 s LITE. LITE wide was checked.



## KLIPING — zine collage in stop-motion (v1.8)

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

**Pitfalls (learned on the demo).**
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



## LEMPUNG — claymation stop-motion (v1.9)

**Look.** Everything is modelled plasticine on a tabletop: a matte paper sweep (`Backdrop`, wall curving into the floor, warm key-light pool top-left, vignette, paper tooth) with contact shadows under every object (`Contact`) and stray clay crumbs (`Crumbs`). Clay letters are thumb-pressed onto the wall; puppets and props stand on the floor; a clay roller or a dough sheet changes the set. Palette `L`: cream `#FFF4E2`, tomato `#E2553B`, mustard `#F2B33D`, teal `#2E9C8F`, lilac `#9C7BD8`, cocoa `#6B4532`, ink `#3B2A20`, pink `#EE8E9C`, sky `#8CC7E8`, wood `#D7A06B`, skin `#EDAE86`/`#DC9068`; food colours in props: `DOUGH #F2DBAE`, `DOUGH_DK #E3C48E`, `YEAST #F6D06F`, `BUBBLE #E2F3F6`, `GLUTEN #E58F5A`, `CRUST #C27A3A`. Sets `SETS`: cream, peach, mint, butter, rose, micro (aqua, for "inside/tiny" worlds), night (dark teal, suspense), oven (dark cocoa, heat) — change the set per chapter. Signature moves: letters pressed on (1.34 → squash 1.2/0.8 → rebound), objects dropping with squash & stretch, popping out of the floor, puffing up (`puff`), being squashed flat away (`flatten`), dough really rising (`Dough rise`), a magnifier into the micro world, a rolling-pin wipe, a dough-sheet slap.

**Type.** `'Lem Head'` = Baloo 2 (variable 400–800): 800 for clay letters, numbers, labels; 700 for captions. Registered by `<StyleFonts />`; call `useLemFonts()` once in the root (delayRender until Baloo is loaded — otherwise the first frames render in a fallback font).

**World and camera.** All graphics step on a **12 fps held clock** (`hold = Math.floor(frame * 12 / fps)`, `tq = hold / 12`; `kAt(tq, at)` = holds since `at`); captions use the exact `t`; transitions step at 24 fps. Structure the episode as `<Timeline t scenes trs />`: each scene is a component `({t, tq, hold}) =>` that draws its own set inside `<Cam>` and its wall words outside it. `Cam` = focus point + scale (`s0 fx0 fy0`, `moves=[{from,to,s,fx,fy}]`, `from===to` = an instant stop-motion reframe), a slow `push`, and a two-hold nudge on `impacts`. Use a push-in to a window/lens for detail beats and cut back out before wall text must be read. Lay out for 1080×1920: wall words y 90–450, hero prop y 500–1450 standing on y ≈ 1440, caption at 1572.

**Quality — LITE is the default (no GPU needed).** Read from the input prop `clay` (`'full' | 'lite'`, wins if set), else from the shared `quality` prop only when it is explicitly `'full'` (the auto-detect in `renderQuality()` is deliberately ignored — FULL is ~2 s/frame without a GPU even on many-thread machines), or forced from code with `FORCE_CLAY` at the top of the kit. **LITE** uses no blur, turbulence or lighting filter and gets the clay feel from cheap layers: (1) **lumpy outlines that boil** — bodies are drawn as seeded wobbly paths (`blobEllipse`, `blobRect`, `wobPath`) re-seeded per 12 fps hold on a 3-drawing cycle (`useBoil()`); sized HTML clay (`Clay` with numeric `width/height`: slabs, boards, sticks) becomes such a blob automatically; (2) **matte surface grain** — a deterministic tile of fine, even dimples (a faint dark dot under a faint light dot), a few faint thumb smudges and two barely-visible thumbprint whorls (`lemTex` pattern, also `CLAY_TEX` as a CSS background) laid over every body by `ClayG` (it draws the group's shapes a second time with the pattern forced on by CSS); (3) **matte paint** — `cf(color)` = per-shape radial gradient with a broad soft light top-left and a darker lower rim (no glossy hot spot), HTML clay gets the CSS equivalent (`liteBody`); (4) hard inner rims (alpha shifted against itself) on body groups + one hard drop shadow per group; chunky hard text-shadows for clay letters. **FULL** = the real clay filter (turbulence boil + blurred-alpha diffuse/specular light) — only with a GPU: `npx remotion render src/index.ts <Comp> out.mp4 --gl=angle --props='{"clay":"full"}'` (≈ 35 ms/frame on Apple Silicon). The starter's `npm run render` cannot pass `--gl`/props, so it renders LITE; a GPU machine that wants FULL through it sets `FORCE_CLAY = 'full'`.

(5) **software-GL hygiene** (what made LITE fit a 2-core sandbox): the grain tile is one pre-rasterised PNG (a vector pattern of ~200 shapes cost ~0.85 s CPU/frame), the backdrop, the scene camera layer, yeast rows and the caption are their own compositor layers (`will-change: transform`) so frames inside a 12 fps hold reuse the raster, only characters boil (big props keep a static lumpy outline), crowd rows and the zoomed balloon cross-section are `ClayG flat` (no filter) and a crowd row changes pose together every 2 holds, and LITE has no slow camera push.

| Chrome CPU per frame (process tree; `gl: 'swangle'`, 2 workers, 60 frames, 1080×1920) | LITE before the CPU pass | LITE (shipped) |
|---|---|---|
| CO₂ close-up (yeast, bubbles, molecule) | 1750 ms | 417 ms |
| balloon cross-section at 2.2× zoom (≈80 balloons) | 3944 ms | 382 ms |
| oven (oven, dough, 4 working yeast, gauge) | 3490 ms | 459 ms |
| crowd of 35 yeast + gluten net | 2488 ms | 515 ms |
| kitchen / crust / kneading (typical scenes) | – | 337 / 299 / 487 ms |

On a 2-core sandbox wall ≈ CPU ÷ 2, so ≈ 0.15–0.26 s per frame and roughly 10–15 min of rendering for a 65 s episode (render-safe resumes chunk by chunk). FULL is ≈ 2 s+ per frame on software GL — only with a GPU. Measure with `out/w4/lempung/perf/one.mjs`-style CPU accounting, not wall clock: a many-core Mac spreads SwiftShader over all cores, and Remotion's default `gl` (none) uses the Mac's GPU.

**Kit (`src/styles/lempung/kit.tsx`).**
- Quality/paint: `CLAY` · `LITE` · `ClayDefs hold` (once per frame; filter ids `slabA slabB slabC` bodies, `big` hero shapes, `txtA txtB` letters/strands, `fine` small parts, `cap` caption) · `ClayG f tex flat` (use instead of `<g filter>`: adds the grain overlay in lite, `tex` defaults to on for slab/big/cap; `flat` = no filter in lite for big/zoomed/crowded groups) · `cf(color)` SVG fill · `ClayGrads` (gradients + `lemTex` pattern + the overlay CSS) · `CLAY_TEX` CSS grain tile · `liteBody(color, sh)` · `liteText(color, size)` · `mixColor/lighten/darken`.
- Lumpy geometry (lite wobble, full = clean): `useBoil(hero)` → 0/1/2 per hold (lite: only `hero=true` characters boil) · `blobEllipse(cx, cy, rx, ry, seed, boil, amp=0.05, n=10)` · `blobRect(x, y, w, h, r|[tl,tr,br,bl], seed, boil, ampPx)` · `wobPath(d, seed, boil, ampPx)` (absolute M/L/C/Q/Z paths; anchors drag their control points, so curves stay smooth).
- Clock + squash keyframes (return `SQ {x y sx sy r on}`): `HZ` · `kAt(tq, at)` · `drop(tq, at, fall)` lands ON `at` · `press(tq, at)` wall · `pop(tq, at)` out of the floor · `flatten(tq, at)` squash away · `puff(tq, at, [sx,sy], [sx,sy])` inflate · `mul(a, b)` · `jig(hold, id, amt)` per-hold animator's touch · `ID`.
- Set + bodies: `SETS` + `Backdrop set` · `Contact x y w s k` · `Crumbs seed colors top` · `Place x y w h s rot origin z` (squash around the base) · `Clay f style` (any HTML box as clay; pass `background` as a hex) · `Slab w h color f thumb radius` · `Label size color top` · `Pill tq at x y w h color ink size rot out z` · `Thumb x y r rot` (thumbprint) · `Star size color`.
- Words: `ClayLine text starts=[t per word] tq hold size y color x w f out seed shade` (unmounts before/after its life) · `ClayWord … at|ats mode='press'|'drop'|'pop'` (single glyphs like a giant "?" with `at={-10}` inside a `Place`) · `timesFor`.
- Camera/transitions: `Cam` · `Timeline t scenes trs` with `TR {a, b, kind: 'roll'|'slap', lip}` (`lip` = the NEW set's floor colour) · `RollingPin y` · `DoughLip x color` · `slapClip` · `Caption t pages` · `useLemFonts()`.
- Props (`src/styles/lempung/props.tsx`): `Yeast w mood arms look blush sweat dim color f` (moods `smile grin open chomp o sleep puff worry relief effort`; arms `down up waveL waveR side pump1 pump2`) · `YeastRow items f` (a whole crowd row in ONE svg: one body filter + one face filter) · `yeastBody/yeastFace` · `Bubble d face look tag` (CO2 tag) · `Molecule w` (O=C=O) · `BowlBack`/`BowlFront w` (dough goes between) · `Dough w rise score holes` · `Magnifier r handle tint children` · `WaterDrop w face color` · `Wisp h color phase` (steam/aroma/alcohol) · `SugarCube w` · `FlourSack w` · `Hand w flip` · `strand(...)` · `balloonNodes(cx, cy, rx, ry, step)` + `BALLOON_COLS` · `OVEN` + `OvenBody lamp` (draw the window interior in a clipped box at `OVEN.win`) · `Gauge d a` (no numbers) · `Loaf w bake` (0 raw → 1 golden) · `Slice w bite id`.

**Captions.** `Caption t pages`: Baloo 2 700 / 60 px on a rolled-dough pill (clay strip with a thumbprint), spoken word in tomato, unspoken at 38 %, frame-exact, inside x 64–960, top 1572. Build pages with `pagesFor(words, 4, 22)` (pills are `nowrap`).

**Topic label.** "SAINS DAPUR" (or "SAINS SEHARI-HARI") as a mustard `Pill` pressed on the wall.

**Sound.** `npm run style-sfx -- lempung` → `squish`, `plop`, `boing`, `pop`, `roll`, `slap`, `stretch`, `puff`, `sizzle`, `ding`, `bubble`, `thud`. `roll` at every rolling-pin start, `slap` on the sheet landing, `boing` on puffs/elastic, `ding` on keyword letters; ~43/min was right. Bed: 100 BPM toy piano + plucked bass + woodblock/brush, reed (clarinet) lines when calm, tiptoe staccato + ticks when tense.

**Reference episode.** `references/examples/LEMPUNG_Roti-Mengembang.tsx` (65 s, 7 sets, 6 clay transitions, crowd finale + end card) uses the demo workspace's `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()` from `src/lib/words.ts` and Main.tsx audio + `audio-plan.json` `sfxCues`. Do not copy its `draftNoAudio` input prop (the starter has `--silent-draft`).

**Pitfalls (learned on the demo).**
- **Never render FULL without a GPU.** 0.2–2 s per frame on software GL, and a zoomed camera multiplies it (filters are rasterised at screen scale: the 2.2× balloon close-up cost 2 s/frame). LITE is the default for that reason; judge FULL stills at scale 1 (light strength does not scale with the render scale, half-size stills look over-shaded).
- **`<ClayGrads/>` must be the last element of the root** (after captions): it emits the gradients for every `cf()` colour of that render plus the grain pattern and its CSS. Never `cf()` inside a `<mask>` (luminance) — use `#fff`/`#000` there; the grain overlay skips `text` and `fill="none"` strokes by design.
- **Lite looked like glossy vinyl** until outlines, grain and matte paint came back: a smooth gradient alone reads as plastic — and with big dark blotches it read as a spotted potato. Keep the grain fine and faint (dimples at ~0.04 opacity, smudges ~0.016, whorls ~0.02). Draw new props' bodies with `blobEllipse`/`blobRect`/`wobPath` + `useBoil()` and wrap them in `ClayG` (not a bare `<g filter>`), or they will look like vinyl next to the rest.
- **The grain lives in each SVG's user space**, so it scales with the viewBox: keep prop viewBoxes around 1 unit ≈ 1–2.5 px (a 200-unit yeast drawn at 470 px is the upper end). `wobPath` amplitudes are in the same units (3–5 for bodies). Mid-size crowd rows (`txtA`) skip grain and rims (cost; invisible at that size).
- **Software GL re-rasterises what changed, every frame it changes.** A 1080×1920 SVG (e.g. a crowd row drawn in a full-frame box) invalidates the whole frame when one yeast waves: size SVGs to their content and give animated groups their own layer. Avoid vector `<pattern>`s with many shapes (pre-rasterise to PNG), whole-frame camera drift and boiling big props; filters on big, zoomed or crowded groups → `ClayG flat`. A flat group loses its drop-shadow edge: give big flat shapes a darker stroke (the balloon dome) so they don't melt into the wall.
- **Layering across transitions.** `Cam` has a transform, so z-indexes inside it stay local, but screen-space items with `zIndex` (wall words, a giant "?", molecules outside `Cam`) leaked OVER the incoming scene during a slap; `Timeline` now isolates every scene — keep screen-space z-indexes inside the scene component.
- **Never land on an empty set.** A scene is revealed by the pin/sheet before its first word: give it its hero prop at scene start (yeast already standing, slabs present) and make the first beat a hop/puff, not an appearance; same after a magnifier/iris zoom (pop the first row one hold before the word).
- **Wall words in a zooming set get cropped.** Squash them away (`out`) before a push-in, or keep them screen-space when the camera only cuts. Every replaced line needs `out` (two lines at the same y overlap otherwise).
- **Baloo baseline ≈ 0.8 em** below the box top at `lineHeight: 1`: put contact shadows there and squash big glyphs around `origin={\`50% ${0.8 * size}px\`}`, or they float above their shadow.
- **Vertical frames leave a dead middle band.** Make heroes big (bowl 720 px, yeast 470 px, slice 700 px) or push the camera in (`s0 1.22`); long kneading sleeves must reach off-frame and tilt outward (a V), never cross.
- **Crowds:** one `YeastRow` per row (items must not overlap sideways), back rows small with `f="fine"`, front rows `txtA`/`slabC`; rows pop centre-out, one hold apart.
- **Facts:** draw a gauge or thermometer without numbers unless the script states one (label approximate values as such). Depict "dies/stops" gently (eyes close, colour dims, soft sparkles).
- **Holds are not blinks.** 0 blinks on 3926 frames (both qualities); a real blink means an `at`/`out` pair flips inside one hold. Avoid per-frame random — everything random is seeded by `hold`.

**HALUS (v1.16):** drift only, automatic via `<Timeline>` + `<Cam>`, stepped at 12 fps. Keep titles/pills that must stay put outside `<Cam>`.

#### Landscape 16:9 (v1.11) — LEMPUNG

Wide reference: `Look-LEMPUNG-Wide`.

**Set.** The paper sweep is the same, but the frame is wider and shorter. The wall runs to y ≈ 540, the tabletop starts at ≈ 650, and props stand on the table at y ≈ 800–815 (portrait 1440).

**Two columns per scene.** A TEXT column of ≈ 800 px (x 110–910 or 1010–1810) holds the clay words and pills; the other column holds the hero prop. Alternate the sides between scenes (the demo: text left + bowl right, then yeast left + text right) or keep one side.

**Text column.** Use `ClayLine/ClayWord … x={110} w={800}`. The default `w` is now the frame width, centred, which suits only a title meant to span the frame; inside a column it would land on the hero. Title y ≈ 110–140 at size 180–210, second line y ≈ 370 at ≈ 110, pills y 560–640. Pills keep their portrait sizes.

**Heroes.** Scale portrait set pieces by k ≈ 0.86–0.95: a hero has ≈ 700 px of height between the top margin and the table. Demo values: bowl 700 → 644 (dough base, rise and the 1×/2× levels all × k), stick 722 → 664, yeast 460 → 440. Always check the risen or puffed state against the top margin (64).

**Kit changes (portrait output unchanged).**
- `Cam` defaults its focus to the frame centre, so `<Cam>` with no fx0/fy0 is identity in both formats. `moves`, `fx0` and `fy0` are world px of the frame: "back to normal" in wide is `{s: 1, fx: 960, fy: 540}`. Keep s ≥ 1, because the frame-sized Backdrop inside the Cam shows its edges below 1.
- `Crumbs` default strip top is 806 (portrait 1452), with 4 crumbs near each side edge.
- `Caption` (wide) is centred in a 1400-px band, top 848, bottom ≈ 950. Baloo 700/60 is unchanged. New optional `top` prop.
- Transitions follow the frame:
  - `RollingPin` spans W (body W−172, handles past both edges), and the roll travels −110 → H+120.
  - `DoughLip` covers H. `slapClip(x, {W, H})` defaults to the project format; the slap runs from W+120 to −160.
  - `YeastRow`'s box spans at least 0…W.

**Render cost.** Wide is not slower. 240 frames with `--gl=angle` at concurrency 4: FULL clay 10.1 s portrait vs 9.3 s wide, LITE 6.6 s vs 5.5 s. Text columns are narrower than the old 1080-wide word boxes, so the filtered area shrinks. LITE is still the default, and both quality paths were checked in wide.

**Gotchas.** A portrait-size bowl (700 wide) with the dough at 2× runs off the top of a 1080 frame, so scale the set. Never shrink the scene with `Cam s0 < 1`; place props at wide coordinates instead. Keep anything readable out of y > 840 (the caption band).



## KASET — a worn VHS tape of a 90s TV broadcast (v1.9)

**Look.** The video is a home-recorded VHS tape of a 90s TV special, built in three layers like the real signal chain.
- **Picture (taped).** Bold 90s TV graphics: tabs, DVE cards, chrome titles, stat rows, colour bars, studio sets with rays, floor grid and wireframe globe. One SVG filter (`VhsFilter`) degrades them: soft luma, chroma smeared 6 px and delayed 7 px right, a red/cyan fringe, lifted warm blacks. The picture also wobbles slightly.
- **Tape.** Streak grain at 30 Hz, dropouts, head-switching noise, and picture slices re-rendered as tracking bands, glitch cuts, FF/REW scrub bars and the pause band.
- **Deck + TV (crisp).** VCR OSD (PLAY ▶ / PAUSE ‖ / FF ▶▶ / REW ◀◀ / STOP ■, `SP` counter, two-line date stamp), Line-21 captions, scanlines, vignette and rounded tube corners.

Palette `K`: VHS blue `#1530C8`, navy `#0A1240`, ink `#05071A`, tungsten `#F2C38B`, TV red `#D8322B`, OSD white `#F4F4F4`, graphic yellow `#F6D64A`; prop colours are in `TONE`.

**The deck acts out the story.** Use REW for a replay or flashback, PAUSE on the big question, FF across years while the date stamp rolls, and STOP on an ending. After a CRT power squash the clock blinks `12:00`.

**Type.** `'Kas Head'` (Bebas Neue, capitals only) for all TV graphics; `'Kas OSD'` (Share Tech Mono) for the OSD, date stamp, captions and labels. Both are registered by `<StyleFonts />` and exported as `HEAD` and `OSD`. Neither font has ▶ ‖ ■ glyphs, so `Icon` draws them as SVG. Bebas has no true minus sign: write `-3`.

**World and camera.** The episode is a timeline `sceneAt(t)` of full-bleed broadcast scenes, composed as `<VhsFilter/> <PictureStack t scene={sceneAt} bands={bandsAt(t)} jitter/> <TapeLayer t/> <Osd …/> <CC t pages/> <Crt/>`. The OSD and CC sit outside `PictureStack`, so they never smear.
- **Transitions** live inside `sceneAt`: `VRoll`, `Push`, `Flip` (pass `under` = the incoming scene) and `Dive`. A cut gets `glitchBands` at a frame-aligned time (`Math.ceil(x * 60) / 60`).
- **Deck states are time remaps:**
  - PAUSE = `scene(T)` + jitter held 4 frames + `pauseBand`.
  - REW = `scene(s - (t - s) * 3)` + `scrubBands(-1)`.
  - FF = sped-up time + `scrubBands(1)`.
- **Inside a scene:** a slow push, or a vertical world pan between two panels (fade out the panel you leave).

**Kit (`src/styles/kaset/kit.tsx`, one file).**
- **Tokens and helpers:** `K`/`KASET`, `TONE`, `HEAD`, `OSD`, `cl`, `ext(n, c)` (extrusion), `slam(t, at, from)`, `slide(t, at, dx, dy, dur)`, `burst`, `STREAK`/`SNOW`/`GRAIN`, `VHS_QUALITY`, `lq(full, lite)`, `FRINGE`.
- **Graphics:** `Tab` (`bg fg size`), `Chrome` (`text size grad deep n glint`; with `GOLD`/`SILVER`/`RUBY`), `Big` (`size color deep`), `StatRow` (`label value w size accent`), `StationBug`.
- **Signal chain and deck:** `VhsFilter`, `PictureStack` (`t scene bands jitter bug`), band builders (`trackBand`, `glitchBands`, `hitBands`, `scrubBands`, `pauseBand`), `TapeLayer`, `Crt`, `Squash` (`k`), `Osd` (`mode pop counter line1 line2 line2On stampPop`), `Icon`, `hms`, `OSD_GLOW`, `CC`.
- **Transitions:** `VRoll`, `Push`, `Flip`, `Dive` (`q` = 0..1).
- **Drawings (generic; names only as plain label text):** `VhsTape`/`BetaTape` (`w label accent t amount sil`), `Vcr` (`w body accent label readout led`), `CrtTv` (`w screen={(sw, sh) => …}`), `BarsPattern`, `TestCard`, `Tank`, `Factory`, `LicenseDoc`, `PriceTag`, `Spine`, `FilmStrip`, `Belt`, `Rosette`, `Mark`, `Person` (`kind 0–2`), `Romulus`/`Suspect` (generic king and lineup silhouettes), `Sofa`, `Lamp`, `Globe`, `Floor`.

**Captions.** `<CC t pages top={1462} />`: Line-21 white Share Tech Mono 58 px capitals on black boxes, painted on word by word, frame-exact, left-anchored. Build pages with `pagesFor(words, 4, 22)`.

**Topic label.** In-picture tabs such as `SIARAN KHUSUS` / `BERITA KILAT`, plus the invented station bug `KANAL 9`. Line 1 of the date stamp doubles as a time label (`AKHIR 70-AN`, `TAHUN 1975`). Show only years the script gives (a year computed from the script is fine), never a month or day.

**Sound.** `npm run style-sfx -- kaset` → `click`, `whir`, `rew`, `ff`, `pause`, `static`, `beep`, `glitch`, `thunk`, `tvon`, `chime`, `whoosh`.
- Placement: deck states get `rew`/`ff`/`pause`, cuts get `glitch`, rolls get `static`, reveals get `tvon`, slams get `thunk`, title cards get `chime`. The demo used 48 cues in 67 s.
- Bed: 96 BPM 90s TV synth with a Rhodes-style EP, gated snare, synth bass and faint tape hiss; tense = dark pad + news-clock ticks.

**Reference episode.** `references/examples/KASET_VHS-vs-Betamax.tsx` (67 s): a boxing-broadcast TV special with an instant replay, three rounds with a score bug, FF to 2002, STOP, power squash and lesson. It uses the workspace's `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()`, Main.tsx audio and `audio-plan.json` `sfxCues`. Do NOT copy its `draftNoAudio` prop.

**Render quality.** `VHS_QUALITY` follows the shared `renderQuality()`: input prop `quality`, else software GL + ≤ 4 threads → lite. The starter passes `quality:'lite'` in chat sandboxes. The KASET prop `{"vhs":"full"|"lite"}` overrides both.

Lite keeps layout and timing but swaps the expensive parts:

| Full | Lite |
|---|---|
| SVG picture filter | hard `FRINGE` text-shadow on kit type + a flat warm overlay |
| bands re-render the scene | overlay strips |
| grain, rolling bar, blurred shadows | none (hard offsets instead; use `lq()` in scenes) |
| extrusion up to 16 layers | ≤ 6 layers |
| picture wobble | none (only the pause/search jitter) |
| rotating rays, floor, globe | static |
| overlays repainted every frame | static overlays on their own compositor layer |

Chrome CPU per frame (software GL `swangle`, 2 workers, 60 frames). A 2-core sandbox needs about CPU ÷ 2 of wall time.

| Scene | Lite v1 | Lite now |
|---|---|---|
| room | 3.13 s | 0.39 s |
| showroom | 2.13 s | 0.38 s |
| shelves | 1.72 s | 0.36 s |
| factory line + FF | 2.49 s | 0.64 s |
| winner | 2.19 s | 0.57 s |

So a 67 s video ≈ 12–20 min of sandbox wall time. Full needs a GPU (the 67 s draft took 9 min here). Remaining cost: FF/REW/PAUSE jitter still moves the whole picture on the frames it plays, and confetti/bobbing props repaint their own regions.

**Pitfalls (learned on the demo).**
- **Whole-frame motion forces a full re-raster every frame.** This was the single biggest cost on CPU-only renderers. A picture wobble, a slowly rotating ray fan or a drifting camera scale over a full-screen set all do it; dropping the wobble alone cut a scene from 1.50 to 0.67 s CPU/frame. In lite (or any CPU-bound look), let only the things that tell the story move and keep backgrounds still.
- **Crisp vs taped.** OSD and captions go outside `PictureStack`. Footage marks (in-picture `REC ●`, corner brackets) go inside, so they freeze on PAUSE.
- **Flicker:**
  - Hold random jitter, dropouts and glitch slices 3–4 frames.
  - A glitch cut whose base scene and slices switch on different frames made a 1-frame pop (scan score 74): frame-align the cut and use `glitchBands`.
  - Date and counter rolls tick at ≤ 20 Hz.
  - The roll, push seam, dive and slam turnarounds are flagged by the scanner but are monotonic motion: check frame strips.
- **Repeated cue phrases.** `at('yang menang')` hit "VHS yang menang" at 25 s, not the lesson at 61 s, and a scene was silently skipped. Use nth and read the word list.
- **Never an empty frame:**
  - Flip with `under`.
  - Put hero objects on stage as a silhouette with "?" and light them on the word.
  - Give late rows, bars and slots a dashed "?" placeholder.
  - Fade a panel you pan away from, or it parks under the OSD.
- **Chrome type.** `text-shadow` paints over `background-clip:text`, so `Chrome` uses a back copy. Use the `glint` prop for a sweep (an overlay div spills past the glyphs).
- **Contrast and colour.** The OSD needs `OSD_GLOW`'s dark outline on light pictures. The chroma smear eats small coloured type: keep in-picture text ≥ 40 px, light-on-dark or dark-on-light, red only in tabs with white text.
- **Never a black frame.** The CRT power-off `Squash` keeps a bright band while the OSD and CC stay on screen.
- **Generic hardware.** No maker logos or real product shapes.
- **Fonts.** `StyleFonts` loaded before frame 0 in every render here (no `delayRender` needed).

**HALUS (v1.16):** drift only, tape picture only: wrap each scene root in `<TapeDrift t from to i>` with the scene's own (pause-frozen) t; bug, bands, OSD, CC and CRT stay locked.

#### Landscape 16:9 (v1.11) — KASET

Wide reference: `Look-KASET-Wide`.

- The whole 1920×1080 frame is the taped picture (never a pillarboxed 4:3). Same chain, every layer sizes from useFrame():
  `<VhsFilter/> <PictureStack t scene bands jitter/> <TapeLayer t/> <Osd …/> <CC t pages/> <Crt/>`. Only PictureStack is
  degraded; OSD, date stamp and CC stay crisp. Reference: `src/styles/kaset/demo.tsx` → `WideScene` (Look-KASET-Wide).
- Grid (side margins 110): left column x 110–890 under the OSD — tab y 226, Chrome title 330–580 (240 px), StatRow y 640
  (w 780). Right column — `CrtTv w={600}` at (1150, 316) (antenna tips ≥ y 64, feet clear of the caption row), tape
  overlapping its bottom-right. `Floor horizon={720}`, Globe r 330 behind the title. Keep in-picture content out of the
  bottom 250 px (floor only) — that band belongs to the stamp (left) and CC (centre).
- Deck layer is automatic: OSD mode/counter at left 100 (top 70 / 152); date stamp bottom-left at H − 236; `CC` centred,
  default top H − 248 (beside the stamp), sides 110, still 58 px; StationBug at W − 230, top 74.
- Band builders take the frame height as an optional LAST argument, default = the film's format from src/project.json
  (1920 portrait, 1080 landscape): `trackBand(t,s,e,H)`, `glitchBands(t,cut,seed,n,H)`, `scrubBands(t,s,e,dir,H)`,
  `pauseBand(t,s,e,H)`. A landscape episode needs nothing extra; pass `useFrame().H` only in a QA comp whose size differs
  from project.json (the Look-KASET-Wide demo does).
  `hitBands(t, at, y0, span)`: y0/span are picture rows — re-pick them for the wide layout (demo 330, 260 = the title).
- Transitions read the frame: VRoll rolls by H + 150, Push slides by W, Dive's focus ends at the frame centre (fx/fy are
  wide-scene coordinates, e.g. the TV screen centre), Flip / Squash / Crt are inset-based. Floor spans W from `horizon`
  to H (horizon ≈ 680–760 in 16:9; its vertical lines fan out from W/2).
- Scenes are the episode's job: re-place every portrait coordinate of KASET_VHS-vs-Betamax.tsx into two columns
  (headline/stat stack left, prop/TV/person right) or side-by-side cards (VHS vs Betamax tale-of-the-tape = two cards
  ~760 wide). Romulus/Suspect busts (600×1400) run off frame: width ≈ 380–420, crop at the chest.
- Re-tune radial backgrounds for 16:9 (demo: `ellipse 72% 92% at 46% 30%`); portrait strings stay as they were.
- Lite unchanged (no filter, overlay bands, static floor/globe) and works in landscape. Cost: 120 wide frames ≈ portrait
  + 5 % (full chain); pixel count is the same.



