# TITIK detail — unit/particle data visualisation (v1.9 / v1.11 landscape / v1.16 HALUS)

Full reference for building TITIK. Essentials are in `../v19.md`; open this file with `muse.read` before building formations/morphs/dotText/portraits, exact-number readouts, LITE renders, or wide shots.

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

**Pitfalls.**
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

**Render cost / quality.** TITIK reads `renderQuality()` once through `titikQuality()` in the kit. FULL is the approved look. LITE is used in the chat sandbox and on software GL. LITE drops three things:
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
