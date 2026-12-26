# HIKAYAT, GEOMETRIK, TERMINAL, LANTANG, FLATLIFE

Open with muse.read before building any of these looks.

---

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



## LANTANG — kinetic typography (v1.8)

**Look.** Pure kinetic type: the words ARE the picture and ARE the captions — no illustrations, no caption bar. Full-bleed colour **cards** (ink `#0E0E0E`, paper `#F3EFE6`, hot `#FF4A1C`, accent blue `#2B4BFF`; `L` in the kit) wipe over each other (up/down/left/right/circle, snappy `ps` easing). Inside a card, lines are **justified by the width axis**: every line fills the 936 px column at its own size, so a stack reads as one poster. Size and width carry meaning: a long time is a word stretched wide, a deadline is a word squeezed between walls, "memuai" swells past the frame. Signature moves: words landing on their syllable (rise / slam / drop / stretch / pop), outline echoes, a word walled in, odometer digits, a slow push inside every card, camera punch on hits, print grain over everything.

**Type.** `'Lan Head'` = Anybody variable (weight 100–900, `fontStretch` 50–150%). House weight 900; squeezed words (wdth ≈50) use 760–780. All caps. One font only.

**World and camera.** No world: a stack of cards. A new card every idea (≈2–4 s); words keep arriving inside it, so the picture changes at least every 2.5 s. Camera = the card's slow push (`drift`) + `punch` on the big hits; for long lists, slide the stack so the revealed rows stay centred.

**Kit (`src/styles/lantang/kit.tsx`).**
- Sizing (the fit contract): `fl(text|words[], size, min?, width?)` → `{size, wdth}` justified props · `fillWdth(text, size, width?, ls?, weight?)` → wdth that fills · `fit(text, wdth, width?)` → size · `lineW(words[], wdth, size, ls?, weight?)` → px width · `ems()`; constants `W` 936, `LS` −0.02 em, `GAP` 0.22 em, `HEAD`, `SNAP`, `ps`.
- Width tables `A900`/`A780`: per-glyph advances measured at wdth 50 and 150 for weights 900 and 780 (linear in wdth; weights between interpolate, lighter → 780 table). Cover A–Z, 0–9, space and `. , ! ? : ; ' " - – — ½ > < % / # · … ( ) + = × & “ ”`, UPPERCASE only (lowercase → its capital, unknown → H). ±2 %, errs wide. Valid only for Line's default letter-spacing/gap or the `ls`/`weight` you pass.
- Lines: `Line` (`words: {text, at, color?, outline?, wdth?}[]`, `size`, `wdth`, `mode` rise|slam|drop|stretch|pop, `fromWdth`, `stagger`, `ls`, `weight`, `bob`, `align`, `out`) · `Stack` (centred column, `top` 170 / `bottom` 260) · `Gap` · `Txt` (static text) · `Tag` (label block, `parts` reveal word by word) · `Echo` (outline copies, `kind` scale|offset) · `Ghost` (huge glyph behind, e.g. "?") · `Marquee` (giant outline word drifting) · `Rule` (bar/underline/strike growing on its cue).
- Cards and camera: `Card` (`start`, `until` = next start + 0.45, `bg`, `wipe`, `dur`, `drift`, `slow`, circle `at`) · `punch(t, impacts, amp, dur)` → `{x, y}` · `Folio` (topic + time bar) · `Grain` (render last).
- Meaning devices: `SpanBar` (|—| span with a bar whose word stretches/squeezes to fill it) · `Walls` (`q`, `inner` = word width → two bars close on a word) · `Roll` (odometer `value`, `start`, `lock`, `step`, `travel`) · `Countdown` (mm:ss ticking each second) · `Chips` (row of popping chips) · `TimeRow` (timesheet row: big duration + task words + bar ∝ minutes, `more`, `wobble`).
- `Caption` (`pages`, `top` 1380, `size`, `color`, `hot`): the current page as 1–2 justified kinetic lines, spoken word in hot — for talky stretches without a hand-built card.

**Captions.** The kinetic lines are the captions: the whole VO must be readable on screen. Build each card from `Line`s whose words are timed with `at('phrase')` (filler words smaller lines, key words huge); use `<Caption t={t} pages={PAGES} />` only where no card carries the words. Never add `WordCaptions`/a caption bar on top.

**Topic label.** `Folio` top-left: the topic name ("HUKUM PARKINSON", "EFEK …"), or "IDE · FAKTA" for a general idea piece; money tips add "ILUSTRASI · BUKAN SARAN KEUANGAN".

**Sound.** `npm run style-sfx -- lantang` → `slam`, `whoosh`, `swipe`, `pop`, `stretch`, `squeeze`, `tick`, `thud`, `riser`, `snap`, `ding`, `clock`. Bed: 120 BPM electronic — syncopated kick, clap+snare, 808 sub, square stabs; half-time with clock ticks when `tense`; pad + Rhodes when calm. Sound the card wipes, slams, stretch/squeeze moments and the payoff, not every word.

**Reference.** `references/examples/LANTANG_Hukum-Parkinson.tsx` (74 s, 24 cards) was built in the demo workspace with `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()` from `src/lib/words.ts` and Main.tsx audio + `audio-plan.json` `sfxCues`. Do not copy its `noAudio` input prop — the starter has `npm run render -- --silent-draft`.

**Pitfalls (learned on the demo).**
- Never hand-guess font sizes: wide wdth runs ~10 % wider than a naive estimate and crops at the edges. Size every line with `fl()`/`fillWdth()`; a word with fixed wdth 100 at 130–140 px already overflows ("WAKTU YANG", "KARENA KALAU").
- Weight 900 below wdth ≈63 clogs (BESOK, NAMANYA unreadable). `fl` refuses to go narrower; for an intentional squeeze use weight 760–780, `ls` 0.01, and measure with `lineW(…, ls, 780)` so `Walls` hug the real word.
- A stretch from wdth 50 is unreadable for its first frames: start at `fromWdth` ≥ 58.
- Hidden words keep their space, so a card looks top-heavy until its last line lands. Start each card's first line ~0.1 s before its wipe (`at: cardStart - 0.1`) so no wipe lands on an empty card, make words big, and centre long lists as rows appear.
- Flicker: the shared `shake()` (~14 Hz) strobes at 60 fps — use the kit's `punch`. Random split-flap digits and frame-by-frame count-ups blink — use `Roll` (slow odometer, ≤ ~4 digits/s). A slam that starts at 1.9× flashes one frame (the kit's Line ramps in from 1.55×). Drops faster than ~70 px/frame and 180° spins read as blinks: fall with gravity over ≥0.4 s, flip with scaleY.
- Echo outlines and slams overshoot the margins by design; keep the solid word inside x 72–1008 and everything above y ≈1660.
- Counters: a ticking `Countdown` is fine (one change per second); every number on screen must come from the script.

**HALUS (v1.16):** drift only (0.5), built into `Card`: pass `i` (card index) and put `Folio` / `Caption` in `fixedUnder` / `fixed`. halus "off" renders them in the old order inside the card.

#### Landscape 16:9 (v1.11) — LANTANG

Wide reference: `Look-LANTANG-Wide`.

**Landscape (v1.11).** Reference: `src/styles/lantang/demo.tsx` › `LantangWide` (`npm run stills -- --comp=Look-LANTANG-Wide out/look 0.6 1.6 2.6 3.6`).
- **The measure.** Portrait `W` = 936 (72 px margins). The landscape full measure is 1700 (110 px margins): `useMeasure()` / `measureOf(fr)` → `{w, side, wide}`. `W` stays the portrait constant, and the sizers default to it. In landscape ALWAYS pass the column width: `fl(text, size, undefined, colW)`, `fillWdth(text, size, colW)`, `fit(text, wdth, colW)`, `lineW` for walls.
- **Two layouts.**
  - (a) One stack on the full 1700 measure. Best for stretch, squeeze and spans: a word stretched across 1700 reads "long".
  - (b) A two-column poster, e.g. 980 + 80 gutter + 640, or words 700 | number 930. Use `<Stack left={x} width={colW}>` and size every line of that column to colW.
- **Height is the limit now.** A stack holds ≈ 830 px of type (y 120–950), e.g. tag + 300 + 400, or 330 + 320 + 130 with gap 34. Sizes are ≈ 0.75–0.85 × portrait. Big words on 1700 still land at wdth 75–145, so nothing clogs.
- **Columns land one after another.** While only the first column is there, keep it centred, then truck it into place as the second column lands: `translateX(360 * (1 - ps(t, a, a + 0.32)))` on the card content. Otherwise the frame sits half empty.
- **`Stack`.** Landscape defaults: x 110–1810, top 120, bottom 130 (portrait 72/72, 170/260). New props `left` and `width`.
- **`Walls`.** New props `width` (container width) and `left` (the container's frame x). Defaults are the full measure. The walls enter from the frame edges, so a squeeze is a long, strong move in 16:9: `PADAT.` at 320 px from `fillWdth('PADAT.', 320, 1550, 0.01, 780)` ≈ 126 down to 50.
- **Other pieces.**
  - `TimeRow`: new `width` (default the full measure), so bars get ≈ 1280 px.
  - `Folio`: landscape at (110, 64).
  - `Ghost`: landscape default size 1000, top 0.
  - `SpanBar`: pass `spanW`/`barW` from colW.
- **`Caption`.** Landscape defaults: width 1400 centred, size 96 (one line for a 4-word page), bottom edge 130 px above the frame bottom. `top`, `size` and `width` still override.
- **Unchanged.** `Card` wipes, `Line` modes, `Echo`, `Roll`, `Rule`, `Tag`, `Chips`, `Marquee`, `punch`, `Grain`. Keep solid words inside x 110–1810 and above y ≈ 960.
- **Re-setting `LANTANG_Hukum-Parkinson.tsx`.** Replace `W` with the column width and lower the sizes ≈ 20 %. The `TimeRow` sheet keeps its vertical `sheetFollow`, with ≈ 3 rows visible.
- **Render-check gotcha.** The portrait demo renders nondeterministically (two pixel states at 0.6 / 1.6 s, PSNR 75–83, same before v1.11), so a non-inf imgdiff there is not a regression.



## FLATLIFE — flat character explainer (v1.8)

**Look.** The classic flat 2D explainer: a warm cream stage (`#FFF3E2`) with one big soft circle (sky `#BFE6F2`, or a tint per scene), a sun disc, drifting confetti (dots, plus signs, squiggles) and a floor band (`#F6DFC3`) at y≈1390. Rounded vector people with squash-and-stretch, blinks and moods; props pop in with overshoot; scenes change with an **iris wipe** (circle clip with a sun/coral rim); "why/title/rule" beats move to a **navy spotlight** stage. Palette `FLAT`/`F`: navy `#22325A`, coral `#FF6B57`, teal `#16A394`, sun `#FFC845`, lilac `#8F7CF0`, skin `#F4B98C`, red `#E0483C`, brown `#8A5A3B`, wood `#E9B574`, kraft `#DDAA6C`, steel `#A9B4CC`, cream `#FFF9F0`. SKETSA vs FLATLIFE: a reflective inner-feeling piece is SKETSA; a story *acted out* by a character is FLATLIFE.

**Type.** `'Flat Head'` Fredoka 300–700 (titles, pills, labels, numbers) + `'Flat Text'` Nunito 200–1000 (captions, 900).

**World and camera.** One `Stage` (camera world + svg) per scene, floor at y 1390. Characters are BIG: the protagonist at `s` 1.3–1.5 (≈700–800 px tall), two people side by side ≥ 1.35. Slow drift (s 1.0–1.1), pushes in the pauses, a short punch zoom on impacts. Each scene is an `IrisScene` centred on the next subject. Comparisons: a split screen of two clipped panels, then **podiums as the bar chart** with the characters standing on them. Headline beats: `DropWord` letters on the navy `SpotStage`.

**Kit (`src/styles/flatlife/kit.tsx`).**
- Stage: `Backdrop` (bg, circle colour/pos, `sun` or null, `floorY`, confetti colours), `SpotStage` (navy + spotlight cone), `Stage` (pose, `off` for shake), `IrisScene` (`from`, `to`, `cx`, `cy`; stays `dur` 0.5 s past `to` so the next iris opens over it), `Iris`, `Confetti`, `Burst` (one-shot confetti at `at`), `Puffs` (landing dust), `SparkleField`/`Sparkle`.
- Rig: `Person` — origin between the feet, ≈546·s tall (head centre y −436·s, r 80·s, shoulders ±64·s at −318·s). Props: `look`, `mood` (`happy proud pain curious sad shock meh love`), `seed` (blink phase), `at` (drop in from `dropH` 700 px with squash; nothing drawn before `at`), `armL`/`armR`, `walk` (leg cycle + bob; move `x` yourself), `hop` (px), `lean` (deg about the feet), `tilt` (head deg), `lookX`/`lookY` (−1…1 pupils), `flip`, `sweat` 0–1, `bandage`, `thumbSwell` 0–1 (both on the screen-left hand).
- Arms: `Arm = {a, e, tool?, toolRot?}`, `a` shoulder (0 hanging, 90 out, 180 up; negative crosses the body), `e` elbow (+ keeps turning outward/up, − folds in). Tools `hammer screwdriver clipboard wrench`; `toolRot = side·(a+e)` keeps a clipboard upright (left −1, right +1). Tested poses: wave `{a:150,e:20+sin}`, hands on hips `{a:40,e:-100}`, cheer `{a:160,e:15}`, scratch head (left) `{a:160,e:30}`, hold box/hug in front `{a:25,e:-95}`, arms crossed `{a:25,e:-125}`, reach right `{a:80,e:-10}`. `handPos(side, arm)` gives the local hand point to aim props.
- Casting: `Look = {skin, hair, hairStyle: tuft|short|side|curly|bun|bald, shirt, pants, shoes, coat?, glasses?, beard?, stripe?}`; `Dimas` = `Person` with `DIMAS_LOOK`; `LOOKS` presets `labGlasses labNeat labCurly` (lab coats) `bunCoral shortLilac curlySun`. A new lead: `const RINA: Look = {...}; <Person look={RINA} seed={5} …/>`. Real people = generic look + plain name `SvgPill` (`upper={false}`), never a likeness.
- Pose over time: `armAt(t, [[t0, arm], [t1, arm]…])` (sorted; first key is the base; 0.3 s eases), `keyAt` (numbers), `stepAt<Mood>` (discrete), `armMix`; motion `land`, `squash`, `popIO(t, in, out?)`, `blink`, `FALL`.
- Props: `Shelf` (300×450 at s 1: `build` 0→1 sides/base/shelves/back, `books`, `plant`, `tilt` racks it, `lying` on its side pivoting bottom-left and extending 450·s left, `collapse` → plank pile, books fall), `shelfPoint(x,y,s,lx,ly,tilt)` to pin things on it, `FlatBox` (upright flat-pack, `open` flaps, `label`), `StorageBox` (`fold` net→box), `Screw`, `Hammer` (origin = head), `Clock` (`hours` from 10 o'clock spins both hands + a coral elapsed wedge), `Medal`, `Heart` (`crack`, `deflate`), `PriceTag` ((x,y) = tag top, `string` px up, `swing`, `text`), `Frog` origami (`crumple` 0 neat → 1 amateur, `happy`), `PaperFold` (`fold1`, `fold2`), `Podium` (`label`/`value` fade in by height), `BurstStar` ("BONK!"), `DizzyStars`, `SweatDrop`, `QMark`, `Magnifier`, `Table`, `Window`, `Plant`, `Frame`, `CheckCard` (`tick`, `cross`), `Manual`, `Beaker`, `Plaster`.
- Labels: `Pill` (HTML, screen space, centre x/y, `q` scale), `SvgPill` (world space, moves with the camera), `DropWord` (HTML title, letters drop in).

**Captions.** `<Caption t pages dark?>`: white pill, Nunito 900 56 px, `top` 1556, spoken word on a coral chip; `dark` (sun pill) on navy scenes. Pages `pagesFor(words, 4, 22)`.

**Topic label.** Optional small navy pill top-left: `RISET · PERILAKU` for study-based stories, `FAKTA · SEHARI-HARI` for everyday facts. Keep it off the main pill row (screen y≈300).

**Sound.** `npm run style-sfx -- flatlife` → `pop`, `boing`, `step`, `bonk`, `squeak`, `ding`, `whoosh`, `iris`, `clink`, `creak`, `sparkle`, `fold`, `kaching`. Bed: 110 BPM ukulele strums, marimba melody, bouncy bass, soft kick/clap; tiptoe pizzicato when tense. `iris` on every wipe gets repetitive: ≤ 0.45 and skip it when another cue lands within 0.3 s.

**Reference.** `references/examples/FLATLIFE_Efek-IKEA.tsx` (74 s, 14 scenes joined by iris wipes) uses the demo workspace's `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()` from `src/lib/words.ts` and Main.tsx audio + `audio-plan.json` sfxCues. Its `silentDraft` input prop is workspace-only — do not copy it (the starter has `--silent-draft`).

**Pitfalls (learned on the demo).**
- Small characters on an empty floor look weak, and a scene opening on bare backdrop reads as broken: start the camera close on the subject, or let people `at`-drop in DURING the iris. `Person`/`DropWord` draw nothing before `at`.
- Screen pills at y≈300 collide with heads when the camera zooms or a podium overshoots (`pb` adds ~10%). Head top on screen = `(y − 546·s − camY)·camS + 960`; keep it ≥ 360. Put hearts beside the head, not above it.
- Text on a rising bar hangs below the floor while it is short: use `Podium` (fades by height) or fade your own. Props standing on a podium must scale in with it, or they sit on the floor first.
- Pin medals and tags to a tilted shelf with `shelfPoint`. Hang tags from the shelf top with `string` ≈190 so they clear the medal. `lying` extends left off-screen: put the character in front.
- "Pack it back": move/scale the collapsed `Shelf` group up and draw a `FlatBox` after it, so the box front hides the pile.
- Split screens: each panel is its own svg in a clipped div; shift the left content by −270 as the right panel slides in. Hang tags at y≈680 so they clear boxes on tables (top ≈905 at box s 1.1).
- `shake()` alternates direction every frame (strobe): only on the one big impact, amp ≤ 28, ≤ 0.45 s. flicker-scan flags it, plus fast drop-ins, iris rims and count-ups: inspect the frame triples, those are motion.
- Fredoka renders A–Z, 0–9, `$ % + = ≈ ? ! #`; draw hearts, ticks and arrows with kit shapes, not glyphs. `SvgPill` width is estimated (0.62 em caps / 0.54 em mixed case): check long names in stills.
- No brand trade dress: a brand-named effect is plain Fredoka text, and boxes stay kraft/navy (the IKEA demo had no blue/yellow).
- **Pill swaps at the same spot (buyer test v1.8).** Two top pills overprinted ("TUG… BIKIN BESAR… ATU") because the next label landed while the old one was still leaving. The old pill must be fully gone (≥ 0.3 s) before a new pill lands in the same place, or put the new one at a different height.

**HALUS in FLATLIFE (full by default).** Every Stage pose goes through `flatPose(t, pose, {i, from, to, W, H})`: a slow push-in / pull-back composed on top of the scene's own camera. The iris wipe stays the scene change (signature). People and grounded props (Shelf, FlatBox, StorageBox, Frog, Plant) get a soft navy contact shadow via `FlatShadow`, Person breathes with a small squash and head sway, and `<FlatLight />` after each Stage adds the soft top light and vignette under the pills, DropWord and caption. `{halus: "off"}` gives the classic flat look.

#### Landscape 16:9 (v1.11) — FLATLIFE

Wide reference: `Look-FLATLIFE-Wide`.

**World.** At rest the world IS the frame: `Stage pose={{x: 960, y: 540, s: 1, r: 0}}` shows world 0–1920 × 0–1080. Floor at y 800 (`FLOOR_Y.landscape`; portrait 1390). Characters at s 1.0–1.1 (≈ 550–600 px tall, head top ≈ 230–260 on screen), so people and props stand SIDE BY SIDE instead of stacking. Keep the drift small (s 1.0 → 1.05, x ±40); punch zooms ≤ 1.1.

**Grid (a wide room in three zones).** Left decor x 110–450 (`Frame`, `Plant`) | the protagonist + main prop in front of the circle x 450–1250 (demo: Dimas x 630 s 1.05, Shelf x 1040 s 1.0, circle `cx 830 cy 450 r 390`) | supporting props or a second person x 1300–1810 (`FlatBox`, `Table`, wall `Clock`). Two-person comparisons: both on one floor, left/right (no split screen needed), or two clipped panels 960 wide each. Podium charts: 2–3 `Podium`s (w ≈ 250) beside the researcher; with `labelSize 36 / valueSize 88` a label+value needs h ≥ 245, keep the tallest ≤ 360.

**Top row.** Screen `Pill`s at y ≈ 114 (x 960, or over the subject). On-screen head tops must stay ≥ 200 so pills never touch heads. A name `SvgPill` (size 44) at ≈ floor − 620 above a head at s 1.05. Hearts/QMarks beside the head. `DropWord` titles: `top` ≈ 58, size 150–180 (portrait 210–220); new `left`/`width` props centre a title over one column.

**Caption.** `<Caption t pages dark? />` without `top` → bottom-anchored (bottom 134 px, grows upward if it wraps), Nunito 52, max width 1400, sitting on the floor band. An explicit `top` still positions it absolutely.

**Kit changes (portrait output unchanged).** `Backdrop` defaults follow the frame: circle (W/2, 460) r 380, floor 800, and in landscape the sun sits to the circle's right (cx + 1.04 r, cy − 0.6 r) so the pill row stays free; background/floor rects size from W/H. `Confetti` spreads over W (18 pieces, y 50–730 in landscape). `SpotStage` new `cx` prop; landscape cone ±640 (inner ±410), floor 810. `Iris` defaults to (W/2, 560) and its radius/rim svg come from W/H; aim `IrisScene cx/cy` at the next subject as before. `Stage` svg = W×H. New export `FLOOR_Y`.

**Scene B pattern (navy spotlight).** `SpotStage` centred, `DropWord` on top, researcher left (x ≈ 640), podiums right (x ≈ 1150, 1440), caption (dark/sun pill) below the floor ellipse.

**Gotchas.** `Window`'s drifting clouds start ~100 px LEFT of the window glass (pre-existing kit art, left alone so portrait stays identical): in wide rooms use `Clock`/`Frame` as wall decor, or keep the window cropped. Confetti `Burst` pieces fall through the caption band and fade — fine. Do not scale a portrait scene: re-place by zones; a portrait floor-relative height maps to ≈ 0.72× in landscape (s 1.45 → 1.05). `SvgPill` width is estimated: check long names in stills.



