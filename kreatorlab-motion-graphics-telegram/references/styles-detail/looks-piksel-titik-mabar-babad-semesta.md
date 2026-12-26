# PIKSEL, TITIK, MABAR, BABAD, SEMESTA

Open with muse.read before building any of these looks.

---

## PIKSEL — 16-bit RPG game UI in pixel art (v1.9)

**Look.** Crisp pixel art on a 270×480 logical grid scaled ×4: ONE `<svg width={1080} height={1920} viewBox="0 0 270 480" shapeRendering="crispEdges">` per frame, every position a whole logical pixel. Original palette `P` (PIKSEL-16): ink `#171A30`, plum `#63285F`, red `#BC4258`, orange `#F4865B`, yellow `#FFD47C`, lime `#B2F06C`, green `#3CBB6B`, teal `#27757F`, deep `#2B3A76`, blue `#4062D0`, sky `#46ACF4`, cyan `#80F1F0`, white `#F7F3EA`, greys `g1 #9BB3C5`, `g2 #5A6F8B`, `g3 #363E5C`. Shading is 2×2 dither (`d50`/`d25` pattern fills), never opacity or blur. Signature moves: RPG windows (notched ink outline, white rim, two-tone dithered fill) that open from their middle line, typewriter UI text at 20 cps, HP/XP gauges as segmented cells, damage numbers that arc (`-3`), gold LEVEL UP / OTOMATIS banners with sparkles, a party of tiny players, quest log with checkboxes, inventory = day tiles, pointer cursor bobbing 1 px, spiral battle wipe, pixel dissolve, `GAME OVER?` → `CONTINUE?`.

**Type.** `'Pik Head'` Press Start 2P (UI, titles, numbers; sizes 8/16/24/32/48/64 logical only) + `'Pik Text'` Pixelify Sans 600 (dialog captions). Both are registered by `<StyleFonts />`, but call `useFontsReady()` once in the comp (see pitfalls).

**World and camera.** Scenes are full-frame worlds: `FieldBg` (overworld with parallax hills/trees, a scrolling stone path and a foreground fence; `scroll` = walk speed × t, `dawn` for a sunrise finale), `MenuBg` (dotted menu), `LibraryBg` (lore/history), `RaysBg` (result screen), or your own world in a translated `<g>` (a tower whose camera is `translate(0, cam)`, cam snapped to integers). The camera never zooms or rotates (non-integer scale breaks the grid); it scrolls in whole pixels. Characters stay put and the ground scrolls under them. Top HUD (`Hud`) = chapter tab + progress pips; bottom = dialog box + console bezel. Content lives in y 52–344 logical.

**Kit (`src/styles/piksel/kit.tsx`, re-exports `sprites.ts`).**
- Engine: `P`, `CH` (1-char colour codes), `HEAD`/`TEXT`, `PxDefs` (put once in the svg), `d50(key)`/`d25(key)` dither fills, `Spr` (`m` pixel map, `x y s` integer scale, `flip`, `sub` per-instance colours, `tint`/`tintK` for hit-flash or silhouettes), `Tx` (`x y` = top-left of the cap box, `s c a sh ol` 1-px shadow/outline), `Win` (`x y w h open tone rim shadow`, tones blue/dark/red/plum/teal/paper/gold/page, children appear when open = 1), `Cells` (segmented gauge, `color(i)`), `Bar`, `sn` `clamp01` `step(t, fps)`.
- Timing: `typed(s, t, at, cps=20)` · `hop(t, at, h)` stepped pop (two 4-frame holds) · `opening(t, at, dur)` window-open progress · `tick(t)` 20 Hz counters · `pxShake(t, impacts, amp)` (15 Hz holds) · `alignWalk(x)`/`alignHop(x)` snap stop/start times to sprite cycles · `useFontsReady()`.
- Worlds: `FieldBg` (`t scroll dawn horizon sunY`) · `MenuBg` (`t id`) · `LibraryBg` · `RaysBg` (`cx cy t`) · `SkyBands` (`bands [[y,key]…] to`) · `Dome` (stepped hill).
- Characters: `Hero` (the player: `x y s t walk cheer flip tint`) · `Buddy` (calendar buddy = "the habit"/a mascot: `mood happy|sad|hurt`, `hopping`, `sub={{H, h}}` header colours) · sprites from `sprites.ts`: `MINI`/`MINI_B` (tiny party member, `sub={{h: hair, S: shirt}}`), `DOCTOR`, `PATIENT_WRAP`/`PATIENT_FACE`, `buildKing({crown, scepter, hood, flutter})` + `KING_A/B`, `EMPEROR`, `HOOD`, `THIEF_A/B`, `MONTH_HAPPY/SAD/HURT`.
- Props/icons: `BOOK_CLOSED/FLIP/OPEN`, `WATER`, `FRUIT`, `DUMBBELL`, `CRYSTAL` (save point), `FLAG_A/B`, `CHECK`, `CROSS`, `COIN`, `GEAR_A/B`, `HOURGLASS_A/B`, `MEDAL`, `STAR`, `HEART`, `MIRROR`, `TEMPLE`, `CYPRESS`, `TREE`, `BUSH`, `CLOUD`, `SUN`, `MOON`, `HILL`, `FOOTPRINT`, `CROWN_ICON`, `SCROLL_ICON`, `PIN_ICON`, `LOCK_ICON`, `SWEAT`, `SPARK_A/B`, `POINTER`, `DOWN_ARROW`. Make new ones with `Grid` (rect/ell painter) + `outline(fill)`.
- UI: `Tag` (`x y w text tone c s open`) · `Banner` (2-line size-16 window, `open tone l1 l2 c1 c2`) · `DayTile` (`n dim top`) · `Hud` (`chapter idx n t`) · `Pointer` · `Sparkle` (`at dur`) · `Shatter` (pixels of a small map fall apart).
- Transitions: `Trans kind="dissolve|squares|blinds|iris|slide" t a b id from to` · `SpiralWipe t cover reveal id` (battle wipe; draw it over the old scene, children = new scene).

**Captions.** `DialogFrame t pages name="NARATOR"` inside the svg (box y 358–426, red name tab, blinking ▼ when the page is done, A/B hints on a dark bezel) + `DialogText t pages` as an HTML overlay (Pixelify 60 px, 2 lines, spoken word yellow, digits auto-set in Press Start 2P). Each word types from its exact start frame and is complete by ~80 % of its duration; untyped letters are transparent, so lines never reflow. Pages are whole sentences: `buildPages(words, breaks)` with word-index breaks, ≤ ~48 characters (2 lines of ~26); a page stays until the next starts.

**Topic label.** The `Hud` chapter tab ("MITOS", "STUDI", "HASIL", "BOLOS?") with episode pips; a quest window title "QUEST: …"; a cited study as a report window ("LAPORAN STUDI" + gold "TERBIT 2010" tag).

**Sound.** `npm run style-sfx -- piksel` → `blip`, `select`, `confirm`, `hit`, `levelup`, `coin`, `jump`, `powerup`, `error`, `warp`, `step`, `heal`. Map: transitions → warp, banners/levels → levelup, slams and busted claims → hit, wrong/skipped → error, counters landing → coin, items/tabs → select, typed labels → blip, save/continue → confirm/heal; ~43/min worked on the demo. Bed: 132 BPM chiptune: pulse lead/arps, triangle bass, 1-bit noise drums; `tense` = slow minor arps.

**Reference episode.** `references/examples/PIKSEL_66-Hari.tsx` (62.6 s, 9 scenes) uses the demo workspace's `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()` from `src/lib/words.ts` and Main.tsx audio + `audio-plan.json` `sfxCues`. Do not copy its `draftNoAudio` input prop (the starter has `--silent-draft`).

**Pitfalls (learned on the demo).**
- **Fonts load late.** `StyleFonts` is a CSS `@font-face`; Remotion does not wait for it, so early frames can render in fallback monospace. `useFontsReady()` holds the frame (`delayRender`) until both families load.
- **Moving repeating texture strobes.** Sliding a scene with a regular pattern (book shelves, fence posts, bricks, a tile grid, rows of text) aliases into single-frame "blinks" on flicker-scan and on phones. Use `dissolve/squares/blinds/iris/SpiralWipe`, or `slide` only for a page without repeats; make panned textures irregular (seeded brick heights).
- **Fast falling pixels blink.** Anything with gravity eventually jumps a whole screen cell per frame: remove it after ~100 px (episode `gone()`), clip it to its window.
- **One-frame sprite poses.** A walk/hop cycle stopped mid-step shows one frame of the other pose. Snap every stop/start with `alignWalk`/`alignHop`; same for switching between walk and cheer.
- **First frames far away.** An object whose first visible frame is far from its path (a book "dropping" from high up, tiles flying off a gauge) reads as a flash: pop it in place first (hold 4 frames), then ease out (`pio`), ease-in for drops.
- **Rates.** Counters tick ≤ 20 Hz (`tick`), blinks ≤ 4 Hz (`step(t, 4)`), hit-flash = two 4-frame white tints, shakes only via `pxShake`. A digit roll every frame was 50 Hz → flagged.
- **Never empty.** Panels that fill later must already show placeholders: grey silhouettes (`tint={P.g3}`), dim `DayTile`s, "???", "?" in slots, a blinking caret. A blue window alone for 4 s read as broken.
- **Big PS2P numbers.** `Tx` y is the cap top and glyphs are 7/8 of the size; a slam offset pushes size-48/64 digits up into the label above — put labels beside big numbers, not above.
- **Pixelify digits.** 2 and 5 read as 8 and S at caption size; `DialogText` already sets digits in Press Start 2P — do the same for any Pixelify number you add.
- **Layering = document order.** Draw labels after the sprites they label (a tiny player covered "LEBAR BANGET!"); when one character overtakes another, put it on a nearer lane (y + 8) so it does not cover the face; HUD and dialog last.
- **Ids.** A scene rendered twice in a transition duplicates `<pattern>`/`<clipPath>` ids — give `MenuBg` its own `id` per scene and every `Trans`/`SpiralWipe` a unique `id`.
- **Grid discipline.** No rotation, opacity fades or non-integer scale (they blur the grid): use dither, window open/close and integer `s`. Safe area in logical px: text x 16–254, and x ≤ 240 when y > 225 (app buttons).
- **Facts.** Use numbered counters/tiles only for numbers the script says; illustrative streaks and party members stay unnumbered.
- **Performance.** Pure SVG rects, no filters: 3758 frames rendered in ~51 s at concurrency 4 on a laptop; `Shatter` draws one rect per pixel — use it on small maps only.

**HALUS (v1.16):** drift only, pixel-safe: wrap each scene in `<PxDrift t from to i>` — a whole-pixel upward tilt hidden by the dialog bezel; no zoom. Hud and dialog stay outside.

#### Landscape 16:9 (v1.11) — PIKSEL

Wide reference: `Look-PIKSEL-Wide`.

- Same ×4 integer grid turned sideways: logical 480×270 → 1920×1080. Root = new `<PxScreen>` (svg sized from the frame,
  viewBox `0 0 LW LH`, crispEdges, PxDefs included), then `<DialogText/>` as HTML after it. New `usePx()` → {LW, LH, wide},
  `PX = 4`. Reference: `src/styles/piksel/demo.tsx` → `OverworldWide`, `StatusMenuWide` (Look-PIKSEL-Wide).
- Frame (logical px): Hud tab (28, 16) + pips right-aligned at LW − 28; content band y 40–170 (130 tall); dialog box
  x 28–452, y 184–240 (name tab y 173); console bezel + A/B hints y 244–270. Side margin 28 (= 112 px).
- Automatic in the kit: FieldBg (default horizon 120, sky bands scaled to the horizon, 5 hills / 6 trees / 17 fence
  posts, wrap periods sized for 480), MenuBg, LibraryBg (4 shelves), RaysBg, SkyBands, Trans (dissolve / squares /
  blinds / iris / slide sized to the grid, iris centre 240,112), SpiralWipe (32×18 blocks), Hud, DialogFrame, DialogText
  (left 160, top 780, width 1400, still 60 px; text ends ≤ 928 px), Banner (default x centred, w 246).
- You re-flow: Win / Tx / Spr / Cells / DayTile keep the coordinates you give. Two columns x 28–240 | 248–452 (gap 8):
  status window (y 42–120) + command window (124–170) left, inventory / quest log full height right. Overworld = quest
  window top-left (28, 42, 204×70), party on the path (Hero s 4 at y ≈ horizon − 42, Buddy s 3 just left), banner
  top-right (x 252, w 200), "+1" right of the hero's head.
- The content band is short (130): Hero s 4 (84 tall) still fits; tile grids go 4×4 (38×20 tiles) instead of 8×2;
  menus 2×2 + one line in a 46-tall window; keep labels beside big numbers; check sprites stay inside their window.
- FieldBg horizon ≈ 110–130 in 16:9: path at horizon + 26..47; the fence (horizon + 72) hides under the dialog box and
  shows at its sides. Day sun (LW − 106, 30); dawn sun at LW/2, sunY default = horizon × 150/236.
- Pure helpers keep portrait defaults: `dissolveCells(q, size, seed, lw, lh)`, `squaresCells(q, size, lw, lh)` — pass
  LW/LH when you call them yourself. RaysBg cx/cy, SkyBands bands and custom worlds are episode coordinates: re-pick them
  for 480×270 (a tower world scrolls in less height; prefer horizontal worlds/paths in landscape).
- Grid rules unchanged: whole-pixel positions, integer `s`, no camera zoom; a wide world scrolls sideways in whole px.
- No lite path (pure SVG); landscape renders at the same speed as portrait.



## TITIK — unit / particle data visualisation (v1.9)

**Look.** Calm, coded, premium: thousands of dots on an ink background where **1 dot = 1 unit** (say it in the HUD legend). Formations morph into each other with staggered, eased, slightly arced paths (never a stiff tween): sunflower → calendar → waffle → ring → glyph. Dots that leave a scene **sink into** the breathing background lattice and later **rise from it**. Palette `TK`: ink `#0B0D12` (soft `#151925` centre lift + faint 160 px rule grid), dots `#EDEBE6`, coral `#FF5A4E`, cyan `#4FD1E8`, lime `#B8F34A`, mute `#7D828C`. Give every accent ONE meaning and keep it (episode: white = day, cyan = person, coral = shared birthday / loss, lime = "all different"). Signature moves: arcing morphs with half-frame motion streaks, glyphs and words made of exactly N dots (`dotText`), halftone portraits from a drawn profile, thin leader-line callouts, counters that tick (≤ 20 Hz), pair lines between units, single expanding ping rings, a subtle canvas bloom (approved; keep it subtle, no other glows except the faint accent halo `drawDot` adds).

**Type.** `'Tik Head'` = Manrope (200–800): weight 300 for big display figures and titles (`Stat`), 800 for punch numbers and as the glyph source for `dotText`. `'Tik Mono'` = Martian Mono (100–800, `fontStretch` 75–112.5 %): labels, counters, callouts and captions, uppercase, `fontStretch: '87.5%'`, letter-spacing 3 (`lab` style).

**World and camera.** One full-frame `<DotCanvas>` draws the lattice and every dot each frame; DOM sits on top in three layers: `<DriftLayer>` for labels that point at dots (moves with the canvas drift), then screen-fixed `Stat` headers / `Hud` / `ShareBar` / `MonoCaption`. Camera = the kit's `drift(t)` (≈1 % zoom breathing), already applied by `DotCanvas` and `DriftLayer`; no cuts — a scene change is a morph. Layout zones: header 196–440, visual 470–1460, share bar 1388–1470, HUD rule 1500, caption 1584.

**Engine (reuse it for any statistic).**
- A dot is `{x, y, r, a, c}`; a `Formation` is `(i, t) => Dot` (may depend on t: breathing, a counter-driven fill, a queue that advances). `morph(i, t, start, steps)` folds `Step`s in array order: each `{at, dur, to, delay?(i), arc?, swirl?, ease?, only?(i)}` eases the dot from wherever the previous steps left it toward `to(i, t)`; `arc` bends the path sideways (fraction of its length; `swirl` = all bend the same way = a vortex), `only` limits a step to some dots, `delay` staggers (by index, by target x for a left→right pour, by angle for a sweep). Once a step completes its formation is used exactly, so the next step starts from a clean pose.
- One-by-one arrivals = ONE step with `at: 0, delay: i => land[i] - dur` (each dot drops at its own time). Steps that move a dot into a waiting pose (queue, hover) must come BEFORE that landing step in the array.
- Leaving dots: a formation at `snap(x), snap(y)` (lattice point), `r 1.6, a 0` → they vanish into the grid; a later step makes them rise from there. Never leave a scene empty in between: pour the old dots into the next element (episode: the 365 days pour down into the probability axis).
- Draw: `drawDot(ctx, morph(i, t, …), morph(i, t - 1/120, …), t)` (circle when still with a slow idle wave, a capsule streak when moving). 365 + 70 dots with ~15 steps and 253 lines cost nothing; the 65 s episode rendered in ~4.3 min at concurrency 4.
- `dotText(text, font, box, n, splitDot?)` → exactly `n` lattice points inside the glyphs (pitch searched, extras dropped evenly; `splitDot` returns the dot of "?"/"!" as `hole`). Map old → new dots by sorting both by x (left→right pour) or by angle around a centre (swirl without crossings).
- Portraits: `buildKing(outlineN)` draws a generic laurelled king profile with Path2D on a 600×700 offscreen canvas (gradient light, hair curls, ear, eye, jaw shadow, laurel on a separate mask), blurs it and samples a hex grid → `cells` (x, y, value, mask) + an outline resampled to N points (`crPoints` + `resample`). For another subject copy that pattern with a new silhouette; draw cells with radius ∝ √value and reveal them with a scan line.
- Glyph/portrait layouts need the fonts: build them with `useAsyncLayout(key, build)` (holds `delayRender` until `document.fonts.load` of the Tik fonts, cached per key) and pass `draw = null` to `DotCanvas` until it returns.

**Kit (`src/styles/titik/kit.tsx`).**
- Tokens: `TK`, `HEAD`, `MONO`, `rgb`/`mixRGB`/`css`, easings `SMOOTH` (in-out) `SNAP` (fast out) `YANK` (anticipation), `clamp01`, `fade(t, in0, in1, out0?, out1?)`, `lab` (mono label style), `BLOOM`.
- Engine: `Dot`, `Formation`, `Step`, `morph`, `dotText`/`DotText`, `buildKing`/`King`/`KING_HEAD`/`LAUREL`, `crPoints`, `resample`, `useAsyncLayout`.
- Layouts: `sunflower(k, x, y, pitch, spin)`, `gridPos(k, cols, x0, y0, s, sy?)` (waffle/unit bars), `onRing(k, n, cx, cy, R)`, `pairsOf(n)` (C(n,2) pairs, lexicographic), `YEAR` (`days`, `names` JAN…DES, `month[d]`, `day[d]` for d 0–364), `calendarPos(d, {s, x0, y0, gx, gy})` + `calendarBlock(m, L)` (3×4 wall calendar of 7-wide blocks), `LAT` + `snap()` (lattice).
- Canvas: `DotCanvas` (`t draw camera bloom`), `drawLattice(ctx, t)`, `drawDot(ctx, d, prev, t, glow)`, `ringStroke(ctx, x, y, r, color, dash, lw)`, `ping(ctx, t, t0, x, y, rgb, r0, grow, dur)`, `drift(t)`/`driftCss(t)`/`DriftLayer`.
- DOM: `Backdrop`, `Hud` (`topic legend live chapter chapters duration`; brand, ruler, progress rule, live dot count), `Legend` (dot swatch + "= 1 X"), `Stat` (`num label color size inAt outAt`; light figure + stacked mono label, enters from below, leaves up), `Callout` (`q from elbow to text color align left|right|below`), `ShareBar` (`v left right leftValue rightValue mid`), `MonoCaption`.
- Numbers: `tick(t, hz=20)` (held time for counters), `pctID(v, d)` → "50,73%".

**Exact numbers rule.** Every probability, share or count on screen is COMPUTED in code from its formula (e.g. P(all n birthdays differ) = Π_{k<n} (365−k)/365, pairs = n(n−1)/2) and must equal what the script says or a value you verified (state "tepatnya 97,04%" small next to a spoken "sekitar 97%"). Format with `pctID` at a fixed precision and never round across the claim (50,73 % is "lebih dari 50 %"; don't write 51 %). Live readouts show the exact value for the current discrete state (n landed people), while bars may ease between states (multiply eased factors so the bar is exact at rest). Illustrative dots that carry no number (a pile of "guesses") get no axis values; a count derived from what is drawn (22 lines from one dot) is fine.

**Captions.** `pagesFor(words, 4, 24)` → `<MonoCaption t pages accent />` (Martian Mono 46 px, one line, spoken word in accent + underline, unspoken at 30 %). Pass `accent(word)` to colour numbers by meaning (cyan for people counts, coral for shared/loss, lime for "escape/different").

**Topic label.** `Hud topic`: "PELUANG", "STATISTIK · FAKTA", or the unit ("KALENDER", "PEMILU"); legend `<Legend text="= 1 HARI" />` (+ a second chip when a second unit appears).

**Sound.** `npm run style-sfx -- titik` → `tick`, `pop`, `swish`, `ping`, `chime`, `swell`, `click`, `whoosh`, `drop`, `sparkle`, `hum`, `ding` (`swish`/`whoosh` on morphs, `drop` on landings, `ping` on collisions/highlights, `chime`/`ding` on landed numbers, `swell` under line bursts, `tick` on fast arrivals; ~40 cues/min). Bed: 84 BPM generative ambient — sine-pluck ostinato, warm pad, sub, data ticks; drone + sparse pings when `tense`.

**Reference.** `references/examples/TITIK_Paradoks-Ulang-Tahun.tsx` (65 s) uses the demo workspace's `makeCues().at` and `<EpisodeAudio>`; in the starter use `at()/endOf()` from `src/lib/words.ts`, Main.tsx audio and `audio-plan.json` `sfxCues`. Do NOT copy its `draftNoAudio` input prop (the starter has `--silent-draft`).

**Pitfalls (learned on the demo).**
- Draw the canvas only through `DotCanvas` (useLayoutEffect on `t`); a plain useEffect can miss the screenshot. Never `Math.random` or per-frame jitter: seeded `rnd(i * k)` only, so frames are reproducible and nothing strobes.
- `dotText`/portraits sampled before the font loads come out in a fallback face: always via `useAsyncLayout` and render `<StyleFonts />` in the same tree.
- Remotion's `interpolate` (so `p()`, `fade()`) throws on `Infinity`/`NaN`: guard "never happens" times (`Number.isFinite`) before easing toward them.
- Counters and live percentages must use `tick(t)`; a cascade of arrivals may land ≤ 20 per second. Pings only grow and fade (no one-frame flashes). flicker-scan found 0 blinks in 3912 frames with these rules.
- Empty frames hide in transitions: a formation that dissolves before the next one arrives leaves a near-empty frame (we had one at a scene change). Overlap them or pour old dots into the new element; also hand `Stat` headers off in ≤ 0.2 s (`inAt` of the next = `outAt` of the previous + 0.2).
- Dots spawning above the frame streak through the header and HUD: start them just above their target with `a: 0, r: 4` so they materialise.
- Labels inside dense formations collide with dots (month labels, ring numbers): put annotations in the gaps between blocks, outside rings (below, never in the right 120 px under y 900), or move the meaning into the `Stat` label / `Legend` (we replaced an overlapping "SAMA" callout with a coral legend chip).
- An arc between two units must not pass over a third: pick units on the outside (a column edge) and bulge outward.
- A complete graph on an odd number of units on a ring leaves an empty hole in the centre; that is geometry, not a bug. Draw 253 lines at α ≈ 0.3, 1.3 px, and dim them to 0.1 when one pair is highlighted.
- Keep exactly one accent meaning per colour across the video; numbers drawn in a colour must match their caption accent.

**Render cost / quality.** TITIK reads `renderQuality()` once through `titikQuality()` in the kit. FULL is the approved look, and its output is byte-identical to before this pass. LITE is used in the chat sandbox and on software GL. LITE drops three things:
- the CSS `drop-shadow` bloom on the canvas;
- the camera `drift` on both the canvas and the `DriftLayer`;
- the per-frame breathing lattice. `drawLattice` becomes a no-op and `Backdrop` paints the lattice once as a static CSS dot pattern (`will-change: transform`).

To stand in for the bloom, `drawDot` adds one faint halo disc per dot (r × 1.9 at about 7 % alpha, 10 % on accent dots). Everything else is unchanged: dots, motion streaks, lines, pings, text and timing.

Measured CPU per frame of the Chrome process tree, with swangle and 2 workers (`out/w4full/titik/perf/one.mjs`), on the final build:

| Range | FULL | LITE |
|---|---|---|
| Class | — | 275 ms |
| Calendar, frames 2400–2459 | 1118 ms | 303 ms |
| Ring + 253 lines | 1123 ms | 293 ms |
| Rain of 50 people | 1173 ms | 349 ms |
| End card | 1145 ms | 331 ms |
| `DemoTitik` | — | 262 ms |

That is about 3.5× less CPU; a 65 s video is roughly 3900 frames × 0.3 s ≈ 20 min of CPU in a 2-core sandbox. The cost is almost the same in every scene: it is a fixed per-frame cost, not a per-dot cost. The halo stand-in adds about 25–55 ms on top of the bare LITE path.

What each part cost in FULL (calendar range, removed one at a time):
- the bloom filter: about 730 ms;
- the drift: about 40 ms;
- redrawing the 1296-dot lattice every frame: about 70 ms.

Halving the canvas resolution saved only about 27 ms, so LITE keeps full resolution and crisp dots.

**Pitfalls (render cost).**
- A CSS `filter` (drop-shadow or blur) on a full-frame canvas is re-filtered on every frame. On software GL it cost more than everything else together. Never put a filter on the canvas in LITE. Fake glow inside the canvas instead: one extra low-alpha disc per dot is nearly free.
- Anything that moves the whole frame every frame (camera drift, a breathing background) makes Chrome re-rasterise the full 1080×1920. In LITE keep backgrounds static, as their own layer.
- Dot count is cheap. 435 dots with streaks, about 15 morph steps each and 253 lines fit in the LITE budget, so don't reduce the content to save time.
- Measure Chrome CPU per frame, not wall time. Wall time on a 12-core Mac hides most of the cost of software GL.

**HALUS (v1.16):** drift only, built into DotCanvas + DriftLayer (whole video by default; per chapter: `scene={{from, to, i}}` on both). Stats, HUD, share bar and caption stay locked.

#### Landscape 16:9 (v1.11) — TITIK

Wide reference: `Look-TITIK-Wide`.

**Zones (1920×1080; safe top 64, sides 110, bottom 120; portrait in brackets).**
- HUD row at 64 (brand / topic / legend), ruler at 100. Progress rule at 790 [1500], live count / chapter at 816.
- NUMBERS column x 110–800: `Stat` top 150 [196], callout text ≈ 590–640, a column `ShareBar` at 690 [1388].
- VISUAL column x 860–1810 (centre 1335, y 150–760) [470–1460]. `MonoCaption` centred at 890 [1584].
- A formation can open at the frame centre and pour sideways into the visual column, like a horizontal camera move.

**Kit changes (portrait output unchanged, FULL and LITE).**
- `DotCanvas`, `DriftLayer`, the `Callout` svg, `ShareBar` and `Hud` read `useFrame()`. The drift centres on the frame centre; `driftCss(t, fr?)` defaults to the project format.
- `drawLattice` covers the canvas (48 × 27 in wide). `dotText` samples on a canvas sized to its box, so any box in the frame works.
- Defaults: `Stat` left 110; `ShareBar` full width 110…1810; `Hud` ticks every ≈ 23.8 px across 1700 px; `MonoCaption` (46 px) in a 1400-px band.
- New props: `ShareBar` `x` and `width` put it in a column (the demo uses `width={640}`). `CalLayout` `cols` (default 3): `cols: 4` gives 4 × 3 and `cols: 6` gives 6 × 2, for a wide wall calendar.

**Formations: use the width.**
- Wider grids: the demo waffle is 25 × 8 at pitch 38 (portrait 20 × 10 at 42).
- Side-by-side groups: two clusters either side of a divider, or a ring with its legend beside it.
- `dotText` words in a box of ≈ 880 × 230 in the visual column.
- A circle has ≈ 600 px of height, so a 200-dot sunflower needs pitch ≤ 22 (portrait 30). Stagger pours by `(x − x0) / w` of the column, not by 1080.

**Gotchas.**
- A word `Stat` at size 210 plus its label is ≈ 850 px and runs into the visual column. Use size ≤ 170 for words; numbers can stay at 210.
- Keep dots and labels off the HUD bands (y < 130 and 780–845).
- A callout to the numbers column starts on the formation's outer column, elbows just outside it and runs left, with the text below (`align="below"`).
- Render cost: same pixel count. 240 frames took 5.1 s portrait vs 4.8 s wide in FULL, and 4.7 vs 4.7 s in LITE. LITE wide was checked (CSS lattice, no drift).



## MABAR — 2D avatar game story (v1.10)

**Look.** A modern 2D cartoon "game story": blocky avatar characters (square head, block torso/arms/legs, faces that swap on the beat) living in game worlds — a sky lobby with blocky clouds, grass-topped dirt platforms over lava, a lab, a courtroom — while **game UI tells the facts**: a top HUD chip that counts (TARIKAN n, PATUK n, HARI 28), dark rounded panels with a gold title ribbon, chunky 3D buttons with gem prices, rarity cards (★3 dud vs ★5 legendary on rays), a cursor that clicks with a ring, `[SYSTEM]` chat lines, speech bubbles that pile up, achievement toasts, character-select cards that flip, slot reels. Everything is flat: one fill + one cel-shade tone on the right + an ink outline `#22183A` (~7 px at any scale); no gradients, glows or blur (rays are flat wedges at low opacity). Palette `MB`: sky `#5FC6F2`/`#86D5F7`, cloud shade `#C9E9F8`, grass `#5CCB4E`, dirt `#B8744A`, lava `#FF5A1F`, panel `#1E1A33`, night `#2B2257`, gold `#FFC93C`, red `#F0373F`, blue `#2F6BFF`, green `#2ECC71`, pink `#FF6FA8`, skin `#F7C99C`. Signature moves: whip pan with white speed streaks, a menu/panel that drops from the top with a bounce, a tilted white level card that slams in with confetti (`SlamCard`: years, "LEVEL BARU"), comic burst words (`Burst`: SRET!, TOK!, HAMPIR!), a cloud puff when something spawns or transforms, squash-and-stretch landings, face swaps (happy → shock → star eyes), a counter in the HUD chip on every action.

**Original only.** The genre comes from kid/teen game-story shorts, but never draw a real game: no names or logos of existing games, no copies of their default avatars, no copied menus or sounds. Invent items (Pedang Naga, Sendal Jepit) and buttons (TARIK x1, BELI, PUTAR). If the VO names a real game, say it in the caption only.

**Type.** `'Mabar Head'` Baloo 2 ExtraBold (captions, buttons, bursts, big numbers) + `'Mabar UI'` Nunito Black (chip, tags, small UI). `<MabarFonts />` (kit) or `<StyleFonts />` registers both. Draw stars with `star()`/`Stars` instead of relying on ★ glyphs in long text.

**World and camera.** One 1080×1920 SVG per frame; camera = `<g transform="translate(540 960) scale(s) translate(-x -y)">` with `camera()` moves placed in pauses (push in on the action, pull back for the reveal). Worlds: a lobby (sky rect + lighter band + drifting `Cloud`s, `Platform`s, optional `Lava`), `LabBg` (mint wall, window, shelf, checker floor), or your own set from `Block`/`rp` (the demo's courtroom = wall stripes + wood panels + bench). Characters are BIG: the hero waist-up at the bottom (`Avatar s≈1.15`, feet ≈ y 2090) under a UI panel (y 300–1060) with the caption between (y ≈ 1190); full-body casts at `s 0.55–0.8` on a floor at y 1380. Alternate scene changes on the cue word: whip (`translateX` ±1180, `pio` over 0.24 s + streak overlay) and drop (`translateY` −1960 → 0 with `pb` overshoot).

**Kit (`src/styles/mabar/kit.tsx` + `./props`).**
- kit: `MB`, `HEAD`, `UI`, `MabarFonts`, `rp` (rounded-rect path with per-corner radii), `Block` (flat fill + cel shade + outline), `star`, `IconG`, `Avatar` (`t x y s look mood armL armR legs lean sx sy lx ly tag tagQ sweat tear talk holdR flip headTilt`), `Look` (`shirt shirtSh pants pantsSh shoe hair hairCol hairSh` + `emblem stripes mask cape sash crown capCol lapels bowtie glasses ears face silhouette`; hair `bangs|beanie|cap|spiky|laurel|bob|bald|none`), moods `happy|grin|smug|shock|sad|angry|star|neutral`, `blinkAt`, `Cloud`, `Platform`, `Lava`, `DayCube`, `Rays`, `Burst`, `Sparkle`, `Confetti`, `Puff`, `Chip` (`icon` clock|cal|search|book|star|bolt|pause|peck, `text hot pop`), `SysLine`, `Cursor` (`press ring`), `MabarCaption`.
- props: `Pigeon` (`peck mood shades hair shirt`), `Brain` (`glow label`), `Panel` (`title titleCol`), `Button` (`label col sh press pulse gem`), `Gem`, `Stars`, `Item` (`sword|sandal|stone|sock|capsule|gem|star`), `ItemCard` (`kind stars name`), `Bubble`, `SlamCard` (`text sub col at out`), `LabBg`, `SkinnerBox` (`cover seeds badge mystery button children`), `Chest` (`locked`), `FlagBE`, `Gavel`, `Clipboard`, `Meter` (`label v`, "MAX!" at v ≥ 1), `Stamp`.

**Captions.** `pagesFor(words, 2, 13)` → `<MabarCaption t pages y hot />`: 1–2 chunky words, white with a heavy ink outline and a solid ink drop; each page pops (scale 0.72 → 1 with a small tilt). `hot` maps normalised words to colours: red = danger/loss/stop, gold = reward/answer/name/year, green = gain, pink = a character. Pick y per scene (between panel and hero ≈ 1190, on the floor ≈ 1580) and never below 1680.

**Topic label.** The HUD chip (y 160) is the running counter of the story (TARIKAN n, PATUK n, TERSANGKA 1/3, DOPAMIN, HUKUM, JEDA with a pause icon); `hot` turns it red when the number hurts. `[SYSTEM]` lines (y 278) state one fact in game voice ("Belgia: loot box berbayar = judi").

**Sound.** `npm run style-sfx -- mabar` → `click`, `pop`, `reveal`, `fail`, `boing`, `chat`, `slam`, `whoosh`, `wobble`, `thud`, `poof`, `coo`, `peck`, `grain`, `buzzer`, `levelup`, `ding`, `zap`, `rise`, `coin`, `spin`, `stop`, `gavel`, `stamp`, `chain`, `pause`. Map: whips → whoosh, slam cards → slam, landings → thud, spawns → poof, UI presses → click, good reveals → reveal/levelup/ding/coin, duds and wrong answers → fail/buzzer, bubbles and `[SYSTEM]` → chat, repeated actions → peck/click. The busy UI tempts a sound on everything (the first cut had ~100 cues/min and was trimmed): keep the house 25–45/min, the demo ships ~46/min — a frantic burst gets a cue on every 3rd action, a bubble pile one chat sound. Bed: 120 BPM bouncy game-lobby pop (octave bass, claps on 2 and 4, marimba hook, offbeat pluck stabs); `tense`/`suspense` = staccato pizzicato + ticks; `hopeful` adds a high sparkle.

**Reference episode.** `references/examples/MABAR_Gacha-Bikin-Nagih.tsx` (80 s, 9 scenes): a gacha addict pulls 10 duds → Skinner's pigeon box, food every peck vs random → "jadwal rasio variabel" → your brain = the pigeon's → 2003 dopamine bars peak at 50 % → not the prize but the "maybe" → a near-miss slot → 2009 study (want-to-play meter, same brain areas) → Belgium 2018 loot-box ruling → zoom out: the player was inside Skinner's box all along. It uses the demo workspace's `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()`, Main.tsx audio + `audio-plan.json` `sfxCues`. Do not copy its `draftNoAudio` prop.

**Pitfalls (learned on the demo).**
- Each scene draws a huge background rect. While a whip/drop shows two scenes, wrap every scene in a `clipPath` of the 1080×1920 screen INSIDE its moving `<g>`, or the later scene's sky covers the earlier one (frames of empty sky).
- Children of `SkinnerBox` use the box's local coordinates (origin = bottom centre), not world coordinates.
- Fast oscillations (pecking, frantic tapping, trembling) need a period of a whole number of frames and a smooth cosine shape. `abs(sin)` with an 8.4-frame period beat against 60 fps and flagged as blinks; 10 frames (6 Hz) per peck reads as frantic and scans clean. Never toggle a colour (a lamp, a button) with each fast cycle; keep it lit for the whole burst.
- Counters match what is shown: one count per visible action (the demo's "20 pecks" are 20 visible pecks before the food drops).
- A full-screen white cloud puff is a near-empty frame: puff around a character, and change scenes by whip, drop or zooming through a card.
- Pop-ins (+1, stickers, badges) scale up over ~0.1 s; a full-opacity first frame flags as a blink.
- The speed lines of a passing character go behind the hero, not over the hero's face.
- Keep labels off a panel's title ribbon and stamps off a card's name; put them on a free corner.
- Gacha, loot boxes and gambling-like mechanics: show the mechanism and its cost, never encourage spending; state rulings with their scope ("di beberapa game").

**Performance.** Flat SVG, no filters: 80 s / 4812 frames rendered in ~68 s at concurrency 4 on a laptop.


**HALUS (v1.16, full):** stack scenes with `mabarScene(t, {i, from, nextFrom, kind, nextKind, W, H})` → `{show, transform, opacity}` on each scene `<g>` (clipPath inside it). Off = the classic whip/drop; on = zoom-dissolve + slow drift (a `drop` enters with a stronger zoom). Put `<HalusDefs ink={MB.ink}/>` in the svg defs and `<HalusLight w h/>` after the scenes, before Chip, SysLine, SlamCard and MabarCaption (those stay still). Avatar gets a soft contact shadow, breathing squash and head sway; Panel gets a soft drop shadow under its hard ink offset.

#### Landscape 16:9 (v1.11) — MABAR

Wide reference: `Look-MABAR-Wide`.

- One svg the size of the frame: `const {W, H} = useFrame()` → `<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>`.
  Reference: `src/styles/mabar/demo.tsx` → `MabarDemoWide` (Look-MABAR-Wide).
- Scene changes: new `<defs><ScreenClip id="mb-screen"/></defs>` (W×H rect); wrap each scene INSIDE its moving <g>
  (same rule as portrait). Whip = translateX ±`whipDist(W)` (W + 100 = 2020), drop = translateY −`dropDist(H)` (H + 40 =
  1120). Each scene's sky rect is W×H (never the old 1080×1920).
- Grid = two columns. UI scenes: hero waist-up left (Avatar x ≈ 470, s 1.15, feet y ≈ 1278 → hips on the bottom edge),
  caption above his head (`x={470} y={420} maxW={700}`); UI panel right (Panel centre (1260, 540), 860×640: ItemCard s 0.8
  at y −60, Button y +228 w 420, gem price at (290, −250), Burst/Sparkle by the card corner). Ground Platform y 900 full
  width (x −80, w W + 160); clouds spread across 1920.
- Wide sets: two actors side by side (operant box centre-left, the hero watching from the right = player vs pigeon);
  demo camera `translate(W/2 H/2) scale(1) translate(-820 -1130)` on LabBg's default floor 1380 — the portrait window/
  shelf stay above frame (at other framings they get cut by the top edge and collide with the chip). Full-body casts:
  s 0.6–0.8 standing on a floor at screen y ≈ 780–800.
- Captions: on the floor at y ≈ 900–910 (never below 920 = 120 px clear with the drop), or in a column with its own x
  and maxW. 118 px stays readable; long pages shrink to maxW.
- Kit defaults now read the frame (portrait values unchanged): Chip top centre, y 110; SysLine (110, 214); MabarCaption
  new optional `x` (default centre) and `maxW` (default 940 / 1400); SlamCard default (960, 400), flies in from W + 70,
  out by W + 220; Lava and LabBg extend to W + 620 (LabBg floor tiles start at −600 in wide).
- World pieces (Avatar, Platform, Cloud, Panel, ItemCard, Button, SkinnerBox, Pigeon, Burst, Meter…) keep the
  coordinates you give — re-place them per format. Keep x 760–1160, y < 165 free for the chip (panel ribbons ≥ y 170).
- Rays default r 1400 still covers the wide frame. Same render cost as portrait (flat SVG, no lite path).



## BABAD — round-head history cartoon (v1.12, modular costume v1.13)

**Look.** A flat 2D history cartoon: chibi characters with big round cream heads (cel-shade crescent, oval eyes with a
highlight, blush) in period costume — blangkon and batik kain, a king's kuluk and beskap, VOC morion helmets with
bandoliers, a Dutch wide-brim hat and cape, ruffs, Roman galea/laurel/toga — living in **painted-flat landscapes with no
outlines** (layered hills, cypresses, a far town; depth by lighter far colours, never blur). Characters, props and
buildings get a thick warm-ink outline `#2A211D` (~7 px at any scale) and one cel-shade tone. Armies are built from
many tiny characters (`ArmyFar`) behind a front rank of full rigs. The facts arrive as **thumbnail-style chunky words**:
a title word that slams in (`Title`: "10.000", "DIBAKAR.", "PERUT."), a red name ribbon, a rubber stamp (KALAH, 2X),
number plates, tags, pins on a hand-drawn map. Comic timing carries it: smug faces, sweat drops, a pointer arrow, a
question mark that wobbles, dust puffs behind runners, confetti for a win. Palette `BB`: sky `#8CCDEB`, grass
`#73B652`, far hills `#B9D8AC`, stone `#E6DBC6`, wood `#A6743F`, red `#D8433B`, gold `#F5BF36`, blue `#4472C2`,
parchment `#F2E0B5`, night `#25324F`, flame `#FFB12E`, ink `#2A211D`. Flat colour only: **no gradients, glows, blur
or light pools** (a flat ring of light at night read as glow and was removed).

**Pick it when** the story is real history told for fun: wars, sieges, kings and empires, colonial history, "kenapa X
kalah/menang?", how an event actually went (logistics, weather, disease, a mistake), funny true anecdotes from the
past, Roman/Javanese/VOC/any era with people in costume. BABAD vs HIKAYAT: a legend or myth told with wonder → HIKAYAT;
a documented event explained with characters and a punchline → BABAD. BABAD vs ARSIP: weighing evidence and suspects
→ ARSIP; showing what happened with an acted-out cast → BABAD. BABAD vs PETA: when the map is the story (borders,
routes, regions) → PETA; when people are the story and the map is one scene → BABAD (`JavaMap` + `Pin`).

**Original only.** The genre is the round-head history-cartoon short, but never copy a channel: no channel characters,
mascots, logos, intro cards or thumbnail layout. Every face, costume and set here is original; invent your own cast.

**Type.** `'Babad Head'` Lilita One (titles, captions, stamps, ribbons, plates) + `'Babad UI'` Nunito Black (small
labels, pins). `<BabadFonts />` (kit, waits for both fonts) or `<StyleFonts />` registers them.

**World and camera.** One SVG the size of the frame. `<Cam pose={camera(t, …)}>` puts world point (x, y) at the frame
centre (portrait 540/960); place moves in pauses (push in on a face, pull back for the army). Sets: `<Field t ground
sky grass seed />` (day, ground ≈ 1250 portrait), `<Night ground />` (stars, moon, dark hills), `JogloHall` + `Throne`
(court), `FortWall` + `FlagVOC` (a fort), `Sea` + `Jong` (ships), `DutchHouses` (a colonial town), `JavaMap` on a table
(route drawn with `route` 0..1, `Pin`s with labels). Characters: the hero full body at `s 0.75–0.95` (feet near the
bottom edge, head about y 1330–1500), front ranks `s 0.42–0.55`, crowds `ArmyFar` (rows of 6–9). Scene changes on the
cue word alternate **whip** (`translateX` ±(W + 100), `pio` over 0.24 s) and **drop** (from −(H + 40) with `pb`
overshoot), with a clipPath of the screen INSIDE each moving group.

**Kit (`src/styles/babad/kit.tsx` + `./props`).**
- kit: `BB`, `HEAD`, `UI`, `BabadFonts`, `rp`, `roundPoly`, `star`, `Crown`, `Tokoh` (`t x y s o mood armL armR legs lean
  sx sy seed lx ly talk sweat tear headTilt flip holdR holdRRot holdL holdLRot shield brow noBlink onHead`; origin = feet,
  ≈ 510 tall at s 1, head r 120 at y −374), `Outfit` (`garb` tunic|lorica|toga|jawa|royal|doublet, `col colSh`, `hat`
  none|hair|galea|laurel|hood|crown|blangkon|kuluk|morion|dutch + `hatCol hatSh crest hairCol`, `cape sash emblem belt
  pants boot head headSh mask`, batik `kain kainSh motif` for jawa/royal, `collar` band|ruff, `beard` mustache|goatee,
  `bandolier keris sleeve feather`), `Mood` neutral|smug|happy|grin|shock|sad|angry|scared|proud, `Shield` (scutum|round
  with label), `blinkAt`, held props `Spear Magnifier Sack Tablet Basket`, world `Cloud Hills Cypress TownFar Tufts
  StoneWall Hut Torch Rays`, scene builders `Cam Clouds Field Night ArmyFar` + `punch()` (6 Hz impact offset), graphics
  `Title Ribbon Tag Stamp Pointer QMark Dust Confetti`, caption `BabadCaption`. v1.13: `HatSpec`, `GarbSpec`, `shade()`,
  `HatSil`; `Outfit.hat` / `.garb` take either a name or a spec; `ArmyFar` + `hat pole`. Motion + dialogue (v1.13):
  `walk(t, rate, seed, run)` spread into `Tokoh` (new props `step` = one foot lifts, `hop` = body lift), `Bubble` (speech
  bubble, `\n` lines, tail toward the speaker, `out`), `FightCloud` (cartoon brawl ball with fists, boots and stars),
  `Charge` + `Charger` (a rank running from x0 to x1 with dust; two Charges + a FightCloud = a clash).
- props: held `Keris Musket(fire) Spyglass TorchHeld Bucket Poop(face) Stink Fly Mosquito`; standing `Barrel(label empty
  tip) Ladder Cow Coconut CoconutPile(q) Lumbung(burnt) Flames(q) Smoke Jong Sea FlagVOC Umbul FortWall Throne JogloHall
  DutchHouses Frame Calendar Kendil`; v1.13 era props `BambuRuncing Sabre Bow(draw) Bendera(bands disc label) Junk` (Chinese junk) `Ger` (felt tent, `fall`)
  `Maja(bite)` (maja fruit) `Kapak` (axe) `Pohon(fallen)` (tropical tree) `Peti(open)` (tribute chest) `Gapura` (split
  gate, East Java); map `JavaMap(route) Pin geo(lon,lat) PLACES` (+ v1.13 `singasari kediri tarik tuban`) `ROUTE javaPath MAP_K`; `Plate` (big
  number + small line), `roundTo`. Held props are drawn in the hand's frame: pass `sw={7 / s}` so the outline matches.
- costumes (`./costumes`, v1.13): `COSTUMES` (19 presets with `era` + `label`), `costume(id, overrides)`, `CastSheet`,
  `CostumeCatalog`, `CastEntry`.

**Casting (v1.13) — research the period, then assemble the costumes.** BABAD covers any era, so the costume kit is a
modular set, not a closed list. Before the storyboard:
1. **Casting sheet** (in the production notes, never buyer text): one line per character — name/role · era + region ·
   3–5 recognition cues, silhouette first (headwear → upper garment → lower garment → held object → colours) · source
   (web search when the chat has it, otherwise well-known facts) · confidence. A cue you are not sure of is left out and
   the plain version is drawn: never invent insignia, ornaments, flags or uniforms. A real person gets their documented
   look (Diponegoro → white turban, white jubah, keris) on the house face, never a caricature.
2. **Preset or parts.** `COSTUMES` in `costumes.tsx` covers Rome, Majapahit, Mongol/Yuan, Mataram, VOC, Hindia Belanda
   1820s and c. 1900, Japanese occupation 1942, revolution 1945 (peci, ikat kepala), Allied 1945 and a farmer with a
   caping — `costume(id, overrides)`. Anything else is built from parts: `Outfit.hat` takes a `HatSpec`, `Outfit.garb` a
   `GarbSpec` (kit.tsx; the named classics still work). Headwear cheat sheet:

   | Headwear | `HatSpec` |
   |---|---|
   | shako | `cyl` h 150–170, w .84, taper 1.1, `peak`, `badge` plate, `top` pom or plume |
   | bicorne (worn sideways) | `crescent`, `band` (edge trim), `badge` disc (cockade) |
   | kepi · top hat | `cyl` h 90 w .9 taper .92 + `peak` · `cyl` h 150 w .8 + `brim` 30 + `band` |
   | peci, songkok · fez | `cyl` h 64–75, w .8, taper .9 · same in red + `top` tassel |
   | turban, sorban | `wrap` (+ `tail`) |
   | pith helmet · steel helmet | `dome` h 85–90 + `brim` 46 + `band` · `dome` h 55 + `brim` 42 (+ `shine`) |
   | spiked helmet | `dome` + `top` spike + `peak` + `badge` plate (+ `shine`) |
   | steppe felt cap · steppe helmet | `dome` + `fur` + `top` tassel · metal `dome` + `shine` + `top` spike + `flaps` layered |
   | samurai-style helmet | `dome` + `flaps` layered + `top` horns |
   | conical straw hat (caping) | `cone` w 2–2.2, h 80 |
   | Javanese crown (makuta) | `cyl` taper .6 in gold + `band` + `top` jewel (European crown = named `crown`) |
   | hair knot (gelung) · headband (udeng, ikat kepala) | `bun` (+ `band`) · `none` + `band` + `tail` + `hair` |
   | 1940s field cap | `cap` + `peak` + `badge` star + `flaps` cloth |

   Garb = `top` shirt|coat|bare + `lower` pants|kain|robe|hakama|skirt, then accents: `open` center|vee|wrap + `trim`
   (deel, kimono, beskap overlap), `pattern` lamellar|mail|plates|quilt (armour, padded coats), `cross` (crossbelts),
   `lapel`, `buttons` (+ `double`), `epaulettes`, `buckle` (+ `Outfit.belt`), `necklace` + `armlet` (Hindu-Buddhist
   Java, Bali, India), `armband` stripes (merah putih), `cuff`, `hem`. The other Outfit fields still apply (`sash cape keris
   bandolier collar beard pants boot kain kainSh motif sleeve hairCol`). Two sides of a conflict must differ at a glance:
   different headwear AND a different main colour.
3. **Lineup check.** Put the cast in `src/cast.tsx` (`CAST`, one entry per character, the cues as `note`; export each
   Outfit there and import it in the episode) → `npm run cast` → look at `out/qc/cast.png`. Every cue must read at that
   size; fix and re-render before animating. An empty `CAST` shows the preset catalog.
4. **A part the modular kit cannot build** (a feathered headdress, a Janissary börk, a specific crown): draw it as a small
   component whose origin is the head top (head r 120, the hat band line is 50 px below the origin) and pass it through
   `onHead` with `hat: 'none'`. House rules: flat fills, ink outline `sw`, one cel-shade tone on the right, no gradients.
   Crowds: `ArmyFar hat={HatSpec}` draws the same headwear as a silhouette, `pole` spear|bamboo|gun|none.

**Captions.** `pagesFor(words, 3, 16)` → `<BabadCaption t pages y hot />`: 1–3 words in uppercase Lilita, white with a
thick ink outline and a solid ink drop, keyword colours from `hot` (gold = names, years, numbers, rice; red = defeat,
loss, fire, death; orange `#F28C3C` = the other side (VOC); green `#9BD07A` = disease). Each page pops 0.8 → 1. Pick y
per scene in the free band (portrait usually 1640–1880 under the cast, or 1250–1400 when the cast stands low); pages
longer than the frame shrink to fit (960 portrait / 1500 landscape), optional `x`.

**Topic label.** The year title in the first beat (`Title` "1628") + a name `Ribbon` ("SULTAN AGUNG") instead of a
corner label. History facts go through the accuracy gate; an anecdote that is not well documented is said with "konon"
in the VO and shown as a joke, never stamped as fact.

**Sound.** `npm run style-sfx -- babad` → `whoosh thud gong slam banner draw pop drum march gulp chime stamp sad boing
clang growl wave moo roll shot shout barrel splat flies sneak sting fire buzz bell`. Map: whips → whoosh, drops → thud,
`Title` slams → slam, stamps → stamp, ribbons → banner, map routes → draw, pins/tags → pop, armies → drum/march/shout,
defeat → sad, food/hunger → growl, fire → fire, disease → buzz/sting, sneaking → sneak, a king's entrance → gong. Keep
the house 25–45 cues per minute (the demo ships ~45/min with automatic whoosh/thud on every whip/drop); count the
cues before rendering — automatic whip/drop sounds plus per-beat cues add up fast (a 53 s buyer test shipped 50 = 56/min;
the 96 s Mongol demo was cut from 81 to 68 = 43/min). Bed: 104 BPM
comic history march (tuba-ish bass on 1 and 3, snare on 2 and 4, pizzicato chords, a bonang-like toy-bell hook
answered by a reed); `tense`/`suspense` = pizzicato ostinato + low drum + pad; `reflective` = pad + plucks; `hopeful`
adds brass-like stabs.

**Reference episode.** `references/examples/BABAD_Sultan-Agung-Kalah-Karena-Beras.tsx` (99 s, 19 scenes): Sultan Agung
on the throne → map Mataram → Batavia → 10.000 vs < 1.000 behind a wall → KALAH 2X → swords crossed out, a growling
belly → 500 km march with rice sacks on heads → ships with cattle and 26.000 coconuts → ladders at Fort Hollandia →
empty powder barrel and the "konon" bucket of dung → December, empty pot, retreat → 1629 rice barns at Tegal and
Cirebon → 14.000 → a VOC spy, the torch, DIBAKAR. → malaria and cholera → Coen's portrait with a mourning ribbon →
VOC holds → the burning barn ends the war. It uses the demo workspace's `makeCues`/`EpisodeAudio` and a local portrait
`cam()`; in the starter use `at()/endOf()`, Main.tsx audio + `audio-plan.json` `sfxCues`, and the kit's `<Cam>`.

**Second reference episode (v1.13).** `references/examples/BABAD_Mongol-Diusir-dari-Jawa.tsx` (96 s, 26 scenes, cast
inlined at the top): a junk fleet lands → 20.000 → Kubilai Khan "HUKUM!" → an envoy walks to the Singasari split gate
(`Gapura`) → DITOLAK → the stamp on the envoy's cheek and a bandage for the ears (comic, no blood) → sent home by boat →
NGAMUK → empty throne "?" → Kertanegara's portrait with a mourning corner, Jayakatwang slides in → Raden Wijaya → Tarik
forest, the maja bite "PAHIT!" → speech bubbles with the Mongol general → `Charge` × 2 + `FightCloud` (Kediri) → white flag
→ "jangan bawa senjata" bubbles + a crossed spear → trembling princesses → 200 escorts walking without weapons → eyes in
the bushes, DIHABISI. (a brawl cloud, hats left on the road) → the camp charged, tents fall → wind + hourglass → BURU-BURU,
ships leave → MALAH BANTU, Wijaya climbs to the throne → coronation crowd, the maja fruit, MAJAPAHIT. Pace: a new
scene every ≈ 3.6 s, each with one in-scene beat (a bubble, a slam, a prop that pops).

**Pitfalls (learned on the demo).**
- Violence in the VO (dicap, dipotong, dihabisi, tewas) is shown the cartoon way: a rubber stamp mark, a bandage, a
  `FightCloud`, hats left on the ground, a title word, a portrait with a mourning corner — never blood, wounds or bodies.
- Dialogue = one `Bubble` per sentence, ≤ 2 lines of ≤ 18 characters, each with an `out` just before the next; keep the
  speaker's mood changing with the line (happy → grin → smug).
- `Frame` is a filled backing board: draw it FIRST, then the portrait (clip it) and a thin ink line on top.
- `JogloHall` is an interior. A palace seen from outside = `Field` + `Gapura` + a road.
- `Tag` has no `out`: wrap it in a time condition when the next label arrives, or the labels pile up.
- ElevenLabs laughs/chuckles: the word next to a laugh is often spoken BEFORE it. Trust the whisper onset and confirm with
  the sync check (two RMS-based guesses in the Mongol demo were wrong by 0.7–0.9 s).
- Arms are short next to the big head: a held prop cannot reach above the head. Loads on the head (rice sacks, a
  basket) go in `onHead`; spyglass/torch/keris in `holdR` with `armR` ≈ 90–150.
- Global overlays (a name `Ribbon`, a `Title`) need an `out` time, or they stay on screen and cover later plates and
  stamps.
- Draw order is depth: a barrel or ladder in front of a wall is drawn after `FortWall`; a bush in front of a spy after
  the spy; rays before the cast so they never cover the title.
- Props that appear on a cue must not exist before it: `CoconutPile`, `Flames` and `Smoke` take a progress `q` and draw
  nothing at `q ≤ 0`.
- Hand-offs between held props (spyglass → torch → thrown torch) need matching scale and a 0.3–0.45 s gap, or the prop
  pops.
- Map labels collide easily: put one label `below`, offset icons, and check the stills.
- The shared `shake()` (14 Hz) flags as blinking: use the kit's `punch()` (6 Hz) for impacts.
- Flames read as spikes when the tongues are thin: `Flames` already uses ~105 px tongues; keep `w` ≥ 300 for a barn.
- Faces and hats must read at s 0.4: test `kuluk`, `morion` and `dutch` hats on the stills (an early kuluk looked like a
  top hat).

**Performance.** Flat SVG, no filters, no lite path needed (same cost class as MABAR and FLATLIFE). Big crowds are
cheap because `ArmyFar` heads are plain shapes, not rigs; keep full `Tokoh` rigs to the front rank (≤ ~12 per frame).


**HALUS in BABAD (full by default).** Scenes stack with `babadScene(t, {i, from, nextFrom, W, H})`. With HALUS off it is the classic whip pan. With it on, scenes zoom-dissolve and drift slowly. Titles, ribbons and the caption sit in each scene's still HUD group (`sc.hud`), so they only fade. Tokoh get an idle squash, a head sway and a soft ink contact shadow (Lumbung too), and speech Bubbles get a soft drop shadow. `<HalusLight>` goes over each picture and fades with it. The artwork itself stays flat and unblurred.

#### Landscape 16:9 (v1.12) — BABAD

Wide reference: `Look-BABAD-Wide` (`src/styles/babad/demo.tsx`).

- One svg the size of the frame (`const {W, H} = useFrame()`), clipPath W×H inside each moving group; whip = ±(W + 100),
  drop from −(H + 40).
- Kit pieces read the frame: `Cam` centres on (W/2, H/2); `Field` default ground 680 with clouds and cypresses across
  1920; `Night` default ground 800 with stars over the full width and the moon at (1600, 170); `ArmyFar` rows reach
  W + 60; `Clouds` wrap at W + 1320; `BabadCaption` centres on W/2 (or `x`) and fits 1500 px. `JogloHall` takes `cx`.
- Grid: the cast on the left two-thirds (king/hero full body at s ≈ 0.85 with feet just below the bottom edge, front rank
  s ≈ 0.5 at y ≈ 1040, `ArmyFar` y0 ≈ 720 rows 7 s0 0.1), the title (size 160–180), ribbon and caption stacked in the
  sky on the right third (x ≈ 1500, y 250 / 390 / 560). Night scenes: spy + title + caption on the left (x ≈ 560), the
  burning barn on the right (x ≈ 1300, scale 0.95).
- Captions in the wide frame: size 84 in a column (y ≤ 640 in the sky) or on the ground band (y ≈ 900–940); never over
  a face.
- Maps: `JavaMap` is a wide shape (≈ 1020 × 300 px at scale 1; the portrait episode uses 0.85). In 16:9 give it the
  width (scale ≈ 1.4, about x 250–1670) with the title/plate above it and the caption below; pins keep their label
  rules.



## SEMESTA — illustrated astronomy picture book (v1.14)

**Look.** The polished, illustrated end of YouTube astronomy animation: a beautifully illustrated science picture book
come alive. Detailed FLAT vector scenes with depth and a cinematic camera: a night sky over a Java/Bali village, a
book-page flashback for a myth, space diagrams of Sun–Earth–Moon, the Moon's surface. **Light is never a gradient:**
every sphere is cut into 3–4 hard-edged posterized tone bands (`PSphere`, true sphere maths), characters and houses get
a hard two-tone split (`Shade2`, `Shade3`), hills a lit rim sliver. Depth = 4–6 parallax layers (`Layer` at depth d)
plus flat haze strata. Palette `SEM`: space `#0F2442`, haze `#153259` / `#1D4170`, stars `#FFF4DC`, coral `#FF7A59`
(myth, active caption word, warnings), sunflower `#FFC24B` (the Sun, sunlight rays, highlights), mint `#5FD4B0`
(info pills, orbit plane), cream `#FFF4E0` (text). Moon tones: lit `MOON_TONES`, in Earth's penumbra `MOON_PEN`, in
the umbra `MOON_DARK` (still visible), at totality `MOON_COPPER`. Night village colours: `NIGHT`. **Flat colour only:
no gradients, glows, blur, bloom, vignettes, SVG filters — and no stepped halo rings around a Moon or Sun** (they read
as glow; the dimming is carried by the Moon itself).

**Pick it when** the story is the sky or space science: eclipses, Moon phases, tides, seasons, planets, orbits, stars,
"kenapa Bulan/langit…?", especially when a sky myth is told first and the science follows. SEMESTA vs HIKAYAT: a myth
that turns into the science → SEMESTA (the myth is a respectful story page, "katanya"); a legend told for itself → HIKAYAT.

**Type.** `'Sem Head'` = Outfit variable (SIL OFL): titles 800, pills 800 (labels 600–700), captions 700.
`useSemFonts()` (kit) holds the frame until Outfit has loaded; `<StyleFonts />` registers the family.

**World and camera.** One SVG the size of the frame. A world is a stack of `<Layer cam d rest>` groups designed in rest
screen coordinates (portrait rest `{x: 540, y: 960, z: 1}`; any frame: `camOf(useFrame())`). `camPath(t, rest, moves)`
eases between poses (zoom in log space). Signature moves:
1. **Parallax camera** — dolly/push/tilt over 4–6 layers (sky 0 · stars 0.05 · Moon + clouds 0.1 · near clouds 0.14 ·
   hills 0.2/0.35 · village 0.55 · yard 1 · foreground 1.35).
2. **Posterized light shift** — light changes as hard edges: Earth's shadow circle sliding over the Moon
   (`ShadowedMoon` + `earthShadow`), a copper front sweeping across it, the Moon's bands turning as the light moves,
   moonlit rims dimming in 3–4 steps.
3. **Morph / match transitions** — a shape becomes the next scene's shape: a story page grows out of a head, cloud
   strata wipe "up into space" (`StrataBand`), the "0" of a stamp becomes a zoom portal (`StampZero` + `zeroHoleD`),
   a Moon's limb becomes the horizon, a planet's disc becomes the next sky. Never a cut to black.
4. **Infographic overlays** — pills (`Pill`, `popIn`) + leader lines (`Leader`, ≥ 3 px), counters ≤ 20 Hz.

**Kit (`src/styles/semesta/kit.tsx` + `./props`).**
- kit: `SEM`, `HEAD`, `useSemFonts`, `textW`; camera `Cam` (`cx`/`cy` = screen centre), `camOf`, `layer`, `Layer`, `toScr`,
  `layerK`, `camPath`, `CamMove`; paths `rr`, `circ`, `polyD`, `sparkleD`, `starsD`, `strataD`, `puffD`; spheres
  `CIRCLE_D`, `capD`, `rimD`, `phase` (Moon phase from cycle position), `towardDeg` (light direction → `theta`), `PSphere`; bodies `Moon` (`rim` colour or null),
  `MOON_TONES`, `MOON_PALE`, `MOON_PEN`, `MOON_DARK`, `MOON_COPPER`, `ShadowedMoon` (same Moon redrawn in other tones,
  clipped to screen paths), `ShadeLayer`, `earthShadow(x, y, umbra, penumbra)`, `Earth` (map strip behind a disc, `lon`
  turns it, city lights on the night band), `EARTH`, `Sun`; colour `shade`, `mix`; labels `Pill`, `Leader`, `popIn`;
  captions `Captions` + `CAPTION_OUTLINE` (dark flat outline, on by default); `Shade2`, `blink`; characters
  `Stargazer` (kid with telescope: `Gaze`, `GAZE_REST`, `mixGaze`); prototype props `Romulus`, `Hut`, `House`, `Temple`,
  `StoneWall`, `Rock`.
- props: `Shade3`, `ik2`; **night village** `NightVillage` (`t cam dim part doors glint extraStars` + slots `moon`, `sky`,
  `yard`; layouts `VILLAGE.portrait` / `VILLAGE.landscape`, joglo door at `VILLAGE.<layout>.door`), parts `NIGHT`,
  `Joglo` (doors open on warm light), `SmallHouse` (limasan/bale), `CandiBentar`, `Meru`, `Palm`, `Terraces`, `Lumbung`,
  `tuftsD`, `BambooFence`, `Banana`, `hillPathD`; **villagers** `Villager` (`VGarb` peci|udeng|kebaya|kid, `VPALS`
  pak/bu/bli/adik/mbah, `VPose` with IK hands, `walk`, look, mouth, brow), `Lesung`, `Alu`, `ImpactRings`, `Onomato`
  ("DUG!"); **myth** `KalaHead` (`f`: mouth 0..1, look, brow, browTilt, lid, blink, cheek; `inMouth` = content clipped to
  the open mouth), `KalaBody`, `KALA_NIGHT`, `KALA_PRINT` (story-page palette), `Kendi`, `Cakra`, `SparkleStream`;
  **diagrams** `coneGeom` + `ShadowCone` (umbra + posterized penumbra bands), `angleArcD`, 3D orbit rig `proj`, `orbitPt`,
  `orbitPaths` (`Cam3`, `V3`: side view → tilted view → top view with one camera), light `grazeRay` (down the limb, along
  the atmosphere band, off on the tangent), `raySub`, `lineRay`, `Arrowhead`, `Burst` (scattered light); **boards**
  `TitleText`, `StampZero` (+ `ZERO`, `zeroCenterOf`, `zeroHoleD`), `SunsetRing` (+ `RING_BANDS`), `SunsetBadge`;
  **space** `SpaceSky`, `StrataBand`, `Constellation`; layout `safePillX`.

**Reference episode.** `references/examples/SEMESTA_Bulan-Ditelan-Raksasa.tsx` (82 s, 16 scenes, one illustrated world):
night village, the full Moon is eaten by a hard shadow band → villagers come out and beat the lesung (DUG! ×3 on the
words) → a friendly Kala Rahu head rises behind the hills → a book-page flashback (tirta amerta, the cakra from
off-frame; the god is never drawn) → the gulp and the Moon dropping out of the neck → up through cloud strata into space,
"ASLINYA?" → Sun–Earth–Moon in line, umbra/penumbra cone → 12 full moons, only two get a bite → the tilted orbit (side
view "≈ 5°", above/below the shadow, the nodes, eclipse seasons from above — one 3D camera) → 2023/2024 boards stamped
"0 TOTAL" → zoom through the zero onto the red Moon → sunlight bent by the atmosphere, blue scattered, red + orange reach
the Moon → the sunset ring seen from the Moon → dive into Earth's disc, back to the village under the red Moon.

**Captions.** `<Captions t pages />`: bottom, Outfit 700 58 px, the spoken word in a coral pill gliding word to word,
dark flat outline on by default. Portrait y ≈ 1604–1640; landscape centred at H − 130, max 1500 px.

**Sound.** `npm run style-sfx -- semesta` → 18 one-shots: `night` (crickets + wind bed, ≤ 0.35), `whoosh` (dark air
move), `swell`, `lesung` (one "dug"), `gong`, `shimmer`, `cakra`, `gulp`, `plop`, `pop`, `chime`, `tick`, `stamp`,
`shadow` (rumble sweep), `warm` (the Moon turns red), `scatter` (blue tinkles), `ring` (sunset ring), `dong`.
`npm run style-score -- semesta …`: warm cinematic picture-book bed (76 BPM): felt-piano arpeggios + celesta motif
(bright/major), slow felt piano over strings (calm), low drone + soft gong + slendro metallophone + kendang heartbeat
(dark: night, myth). Keep 25–45 SFX per minute: with 18 sounds on offer it is easy to overshoot (the v1.14 buyer test
placed 53 cues in 64 s = 49/min). Budget ≈ 0.7 × duration in seconds (45 for a 64 s film), one sound per scene
entrance, key reveal and payoff, and count the `sfxCues` before rendering.

**Pitfalls (learned on the demo — every one was a real fix).**
- **No halo rings.** Concentric stepped rings around the Moon (or Sun) read as a glow and were rejected. Stars, clouds and
  the Moon's own shadow bands carry the night.
- **Light comes from the Sun.** Every `Moon`/`Earth`/`PSphere` gets `theta = towardDeg(x, y, sun.x, sun.y)` (degrees
  from the body toward the light; 0 = from the right, 180 = from the left) — a body between Earth and a Sun on the right
  is lit on its RIGHT side. `beta` sets how much lit side faces the viewer: π/2 = half lit (side view of a diagram),
  ≈ 0.2 = nearly full (a full Moon seen from Earth), `phase(c)` for a phase cycle. Check it on every still.
- **Shadows are geometry.** Earth's shadow on the Moon is a hard circle (umbra ≈ 2.7 Moon radii, penumbra ring outside),
  the umbra is darker than the penumbra, the Moon is lit from the Sun side, the totally eclipsed Moon stays visible.
- **Mark exaggerations.** An orbit tilt drawn at 24° for the real 5.1° gets a "≈ 5°" pill + a small "sudut digambar
  dilebihkan" note; sizes/distances that are not to scale say so when it matters.
- **Wide diagrams must fill the 9:16 band.** A side-view orbit is a thin strip: scale it up so it uses y 480–1450 (title
  above), Earth r ≥ 70, Moon r ≥ 40; orbit ends and cones may crop past the frame edges, labels never (`safePillX`).
  Every label ≥ 26 px — including the small honesty notes ("digambar dilebihkan", "tidak sesuai skala") — pills ≥ 30 px,
  an angle pill ≥ 64 px.
- **Sunlight = a few rays, never bars.** 6–8 px sunflower rays with `Arrowhead`s, only the ones that matter (the grazing
  rays near the limb, at most two that miss). Full-height parallel white bars read as a cage. Rays never cross a planet:
  `grazeRay` hugs the atmosphere band and leaves on the tangent.
- **Pills fully grown ≤ 10 frames after the cue**: `popIn(t, cue, out)` (0.16 s with overshoot). A 0.34 s pop looked
  tiny on its own word.
- **Captions stay readable and clear.** Keep heads, faces, the kid + telescope and lit doors out of the caption band
  (± 24 px around the caption box): frame the camera so the yard sits below or above it. The dark outline
  (`CAPTION_OUTLINE`) covers transient overlaps (lit doors, the copper Moon ground).
- **Zoom ≤ 10–12 %/frame**, and keep the star field and small text out of fast zooms: the sky stays static outside a
  portal zoom, labels and stamp text are faded out just before it. Thin bright lines that move further than their own
  width per frame strobe (`flicker-scan` flags them).
- During fast pushes, fade out thin lines far from the zoom centre and bring them back when the camera settles; switch
  between two orbit orientations with a short crossfade, not by sweeping the line through.
- **Draw tiny shapes ×1000** and scale them down (map continents, craters, Sun granules): path coordinates round to
  0.1 px and tiny shapes jitter.
- **Deliberate close-up vs accidental crop.** A limb close-up (≥ 2× zoom, the limb filling the frame) reads as intent;
  an Earth 30 % off the edge at rest reads as a mistake — otherwise keep bodies whole and centred.
- **Myths with respect.** Tell them as "katanya" on a story page; a god is never drawn (only an object from off-frame,
  e.g. the cakra); the mythical creature is expressive, never scary; no gore.
- **Vary the opening.** `NightVillage` is one ready set (a Java/Bali village at night), right for an Indonesian sky myth
  or "lihat Bulan malam ini". It is not a template: change the cast (who, how many, what they do), the camera (low from
  the yard, high over the terraces, close on a face at a window), the time (dusk, dawn) — or open somewhere else (a
  beach, a city rooftop, a rice field, straight into space). Never copy the demo's yard lineup (three villagers + the
  telescope kid on the right).
- Hide the previous scene's characters behind an opening panel; never leave an empty beat between scenes (bring the next
  main object in before the previous title fades).
- Something that must enter a mouth is drawn in front of the head, then switched to `KalaHead inMouth` only when it fits
  inside the opening (grow the head while it lunges).

**Performance.** Flat SVG, no filters; the 82 s demo renders in ~75 s at concurrency 4 on a laptop. `ShadowedMoon`
redraws the Moon once per layer (keep ≤ ~4 layers); `NightVillage` is the heaviest set and still renders fast.


**HALUS in SEMESTA (full by default).** Each scene's picture drifts with `semScene(t, {i, from, to, W, H})` inside its strata-wipe clip. The strata wipe stays the scene change (signature), and attached diagram labels drift with their bodies. Title pills like BULAN MERAH and the captions stay still. A gentle `<HalusLight strength={0.6}>` suits the night look. Villagers and the Stargazer get soft ink contact shadows plus an idle squash and head sway. The posterized sphere light is untouched.

#### Landscape 16:9 (v1.14) — SEMESTA

Wide reference: `Look-SEMESTA-Wide` (`src/styles/semesta/demo.tsx`, 8 s).

- `const fr = useFrame()`; rest camera `camOf(fr)` (screen centre 960/540); `Layer`, `toScr`, `layerK` and `camPath`
  keep `cx`/`cy`. `SpaceSky`, `StrataBand` and `Captions` read the frame.
- `NightVillage` picks `VILLAGE.landscape` on a wide frame: horizon ≈ 600, joglo door (680, 862), cast feet ≈ 880 so
  heads and the telescope stay above the caption band; Moon high right (≈ (1500, 250), r 130).
- Diagrams turn horizontal: the Sun partly off the left edge (x ≈ −150, r ≈ 380), Earth centre-left (≈ 760, 560), the
  Moon to the right on the same axis, labels above/below the axis. A close-up Moon sits right of centre (≈ 1240, 520,
  r 300) with pills/titles on the left third.



