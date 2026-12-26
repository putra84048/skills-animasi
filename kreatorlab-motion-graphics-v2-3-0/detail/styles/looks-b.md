# Kreatorlab Motion Graphics — STYLES detail: looks-b.md

LANTANG, FLATLIFE, CAIR, PETA, KLIPING, LEMPUNG, KASET, PIKSEL, TITIK, MABAR. Read the chosen look's section before building it.

---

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


