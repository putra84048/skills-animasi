# LEMPUNG detail — claymation stop-motion (v1.9 / v1.11 landscape / v1.16 HALUS)

Full reference for building LEMPUNG. Essentials are in `../v19.md`; open this file with `muse.read` before building clay scenes/props, choosing LITE vs FULL, software-GL renders, or wide shots.

## LEMPUNG — claymation stop-motion (v1.9)

**Look.** Everything is modelled plasticine on a tabletop: a matte paper sweep (`Backdrop`, wall curving into the floor, warm key-light pool top-left, vignette, paper tooth) with contact shadows under every object (`Contact`) and stray clay crumbs (`Crumbs`). Clay letters are thumb-pressed onto the wall; puppets and props stand on the floor; a clay roller or a dough sheet changes the set. Palette `L`: cream `#FFF4E2`, tomato `#E2553B`, mustard `#F2B33D`, teal `#2E9C8F`, lilac `#9C7BD8`, cocoa `#6B4532`, ink `#3B2A20`, pink `#EE8E9C`, sky `#8CC7E8`, wood `#D7A06B`, skin `#EDAE86`/`#DC9068`; food colours in props: `DOUGH #F2DBAE`, `DOUGH_DK #E3C48E`, `YEAST #F6D06F`, `BUBBLE #E2F3F6`, `GLUTEN #E58F5A`, `CRUST #C27A3A`. Sets `SETS`: cream, peach, mint, butter, rose, micro (aqua, for "inside/tiny" worlds), night (dark teal, suspense), oven (dark cocoa, heat) — change the set per chapter. Signature moves: letters pressed on (1.34 → squash 1.2/0.8 → rebound), objects dropping with squash & stretch, popping out of the floor, puffing up (`puff`), being squashed flat away (`flatten`), dough really rising (`Dough rise`), a magnifier into the micro world, a rolling-pin wipe, a dough-sheet slap.

**Type.** `'Lem Head'` = Baloo 2 (variable 400–800): 800 for clay letters, numbers, labels; 700 for captions. Registered by `<StyleFonts />`; call `useLemFonts()` once in the root (delayRender until Baloo is loaded — otherwise the first frames render in a fallback font).

**World and camera.** All graphics step on a **12 fps held clock** (`hold = Math.floor(frame * 12 / fps)`, `tq = hold / 12`; `kAt(tq, at)` = holds since `at`); captions use the exact `t`; transitions step at 24 fps. Structure the episode as `<Timeline t scenes trs />`: each scene is a component `({t, tq, hold}) =>` that draws its own set inside `<Cam>` and its wall words outside it. `Cam` = focus point + scale (`s0 fx0 fy0`, `moves=[{from,to,s,fx,fy}]`, `from===to` = an instant stop-motion reframe), a slow `push`, and a two-hold nudge on `impacts`. Use a push-in to a window/lens for detail beats and cut back out before wall text must be read. Lay out for 1080×1920: wall words y 90–450, hero prop y 500–1450 standing on y ≈ 1440, caption at 1572.

**Quality — LITE is the default (no GPU needed).** Read from the input prop `clay` (`'full' | 'lite'`, wins if set), else from the shared `quality` prop only when it is explicitly `'full'` (the auto-detect in `renderQuality()` is deliberately ignored — FULL is ~2 s/frame without a GPU even on many-thread machines), or forced from code with `FORCE_CLAY` at the top of the kit. **LITE** uses no blur, turbulence or lighting filter and gets the clay feel from cheap layers: (1) **lumpy outlines that boil** — bodies are drawn as seeded wobbly paths (`blobEllipse`, `blobRect`, `wobPath`) re-seeded per 12 fps hold on a 3-drawing cycle (`useBoil()`); sized HTML clay (`Clay` with numeric `width/height`: slabs, boards, sticks) becomes such a blob automatically; (2) **matte surface grain** — a deterministic tile of fine, even dimples (a faint dark dot under a faint light dot), a few faint thumb smudges and two barely-visible thumbprint whorls (`lemTex` pattern, also `CLAY_TEX` as a CSS background) laid over every body by `ClayG` (it draws the group's shapes a second time with the pattern forced on by CSS); (3) **matte paint** — `cf(color)` = per-shape radial gradient with a broad soft light top-left and a darker lower rim (no glossy hot spot), HTML clay gets the CSS equivalent (`liteBody`); (4) hard inner rims (alpha shifted against itself) on body groups + one hard drop shadow per group; chunky hard text-shadows for clay letters. **FULL** = the real clay filter (turbulence boil + blurred-alpha diffuse/specular light) — only with a GPU: `npx remotion render src/index.ts <Comp> out.mp4 --gl=angle --props='{"clay":"full"}'` (≈ 35 ms/frame on Apple Silicon). The starter's `npm run render` cannot pass `--gl`/props, so it renders LITE; a GPU machine that wants FULL through it sets `FORCE_CLAY = 'full'`.

(5) **software-GL hygiene** (what made LITE fit a 2-core sandbox): the grain tile is one pre-rasterised PNG (a vector pattern of ~200 shapes cost ~0.85 s CPU/frame), the backdrop, the scene camera layer, yeast rows and the caption are their own compositor layers (`will-change: transform`) so frames inside a 12 fps hold reuse the raster, only characters boil (big props keep a static lumpy outline), crowd rows and the zoomed balloon cross-section are `ClayG flat` (no filter) and a crowd row changes pose together every 2 holds, and LITE has no slow camera push.

| Chrome CPU per frame (process tree; `gl: 'swangle'`, 2 workers, 60 frames, 1080×1920) | LITE (first pass) | LITE (shipped) |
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

**Pitfalls.**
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
