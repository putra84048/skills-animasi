# Verify

Look at the figure the way a demanding reviewer would, before anyone else does. Rendering it is cheap, and guessing is expensive.

Three gates, every time: **read every PNG you make** (open it and look), **audit zero** where geometry needs checking, and **line ends zero**. A zero audit is necessary, not sufficient: it can't see a seam, a staircase or a texture that stops, and it only checks what you recorded. Run the line check, then look.

## Capture

`scripts/capture.mjs` starts its own headless Chrome (set `CHROME_PATH` if it can't find one), loads a file or URL, and clips to `.iso-plate` by default. It prints the readout, any console errors or exceptions, and whether the page scrolls sideways. Both scripts start Chrome with WebGL on (`--enable-unsafe-swiftshader --ignore-gpu-blocklist`), so shaders show in stills too.

```sh
node scripts/capture.mjs page.html --out shots/desk.png                         # desktop 1440, dpr 2
node scripts/capture.mjs page.html --out shots/phone.png --width 390            # phone
node scripts/capture.mjs page.html --out shots/joint.png --zoom 200,80,220,170  # close-up at 4x, in card px
node scripts/capture.mjs http://localhost:3000/docs --select "figure:nth-of-type(3) .iso-plate"
```

Key options: `--select` (any CSS selector; default first `.iso-plate`), `--hover fx,fy`, `--times 1200,2400,3600` (delays from the first shot, saved `name-<ms>.png`; captures take 60–200 ms, so closer delays run late), `--key` (same codes as `drive.mjs`), `--zoom x,y,w,h` with `--zoom-scale` (4), `--reduced`, `--theme dark|light`, plus `--height` (1000), `--scale` (2), `--wait` (2500 ms). Full examples and option defaults: `verify-detail/capture-and-drive.md`.

## Drive

`scripts/drive.mjs` runs a scripted session in headless Chrome with WebGL on — for sequences (hover, click, type, wait for a phase), slowed-down contact sheets that catch pops, and the no-WebGL fallback. It prints the readout after each shot, then console errors and exceptions.

```sh
node scripts/drive.mjs page.html '[["wait",1500],["move",".rt-stage",0.7,0.4],["wait",600],["shot","shots/hover.png"]]'
node scripts/drive.mjs page.html --actions steps.json --no-webgl
```

Actions: `scroll`, `wait`, `move` (10-step glide), `click`, `drag` (real pointer events — `setPointerCapture` works; `eval`-dispatched `PointerEvent`s throw `NotFoundError`), `key`, `slow` (0.05 = 20× slow motion for `requestAnimationFrame`/`performance.now`; timers stay real-time), `until` (poll a JS expression until truthy — wait for a phase, don't guess), `eval`, `shot`, `sheet` (numbered contact sheet), `turn`, `orbit`, `lines`. A missing/`null` selector means the first `.iso-plate` (for `key`, `[tabindex="0"]`). Full action table, options (`--width`/`--height`/`--scale`/`--reduced`/`--no-webgl`/`--preload`/`--actions`), and the traps — sheet timing, slow mode not slowing timers, idle-tour interference, inline-JSON quoting, module-scope invisibility to `eval` — are in `verify-detail/capture-and-drive.md`.

`--theme` (both scripts) only emulates `prefers-color-scheme`. Kit pages choose their theme at build time (`data-theme` on `<body>`) and ignore that media query, so to check the light theme, build with `--light` and drive the `-light.html` file.

## Line ends

The audit sees recorded shapes, never line markup, so it can't see a seam, rule, rib or tick that stops mid-face. `scripts/lines.mjs` checks the drawing itself:

```sh
node scripts/lines.mjs page.html --out shots/lines.png
node scripts/lines.mjs page-light.html --out shots/lines-light.png --reduced
```

Every open subpath of every `.iso-line` must end within 1 viewBox px of another stroke, a dot or an outline, or under a fill painted after it; a short tick (up to 7 px) needs one end rooted within 2 px. `lineSvg(d, { free: true })` marks an end meant to stop — rule lines standing for printed text, a needle's tail, a pointer's tip — and nothing else. Run it on both themes and in every resting pose, and fix every line until it prints `line ends: 0`. Each fault and its fix: `verify-detail/line-ends-and-audit.md`.

## Audit

Screenshots catch what you think to look at. A figure with pipes, cables or round parts also needs the geometry checked: a cable through a duct, or a part drawn over the thing in front of it, is invisible at 1× and obvious at 4×. Wire `kit/audit.mjs` into the build (`kit.md`, section 12) and run:

```sh
node examples/raptor-engine/build.mjs --audit   # ends "audit passed", exits non-zero on any failure
```

Every line counts — including mid-flight frames and `items with no shape` — except two lists there to be read: `in passing` and `free ends apart`. Depth order and pass-through are checked on replayed frames (springs opening/closing, reversals ±8 ms either side of each stagger boundary, prefix states; depth uses every fourth frame). The full output shape and the meaning/fix for every line (`through`, `close`, `terminals`, `loose ends`, `self-overlap`, `wobble`, `saddles`, `screen folds`, `crowding`, `stand-in shapes`, `support`, `order`, `cycle`): `verify-detail/line-ends-and-audit.md`. A stand-in shape that silences the audit is a bug, which is why it fails one.

## Orbit (3D figures)

A figure with turning groups (`3d.md`) adds the orbit audit and browser checks. Run them on the light page and the dark page.

- **Full vs quick:** `node build.mjs --light --audit` in the background (a 28-part figure took 85 s quick, 17 min full — past a 10-minute shell timeout). `--quick` undersamples (continuity 100 vs 800 halving candidates, order a tenth of states) and only guides; `--only` ends `turn audit partial`, never `passed`. Only the full run's `turn audit passed` counts, with every clip included at several turn angles.
- **States:** sweeps at 0.3° (order) and 0.05° (continuity), plus 2000 random states and every order-change event ± 0.001°; clips walked frame by frame. Free/hinge groups are proved only on states you give.
- **Browser checks** (each runs its control first; a control that doesn't fail means the check is broken): `--order` (WebGL z-buffer vs DOM fills, 0 live pairs with 4+ interior px), `--pops` (0 surviving regions/cores of 6+ px at 0.02° steps), `--lines` (0 floating ends at 24 angles), `--perf` (`3d.md` §15 budgets at 1440 and 390 × 4 CPU).
- **Orbit sheets:** 0–345° at 15°, 0.1° steps across the three largest order changes, every clip slowed. Read for spider angles, parts vanishing behind others, lines ending on another part's outline.

Full commands, audit-line list (`separation`…`continuity`, each failure/fix in `3d.md` §13), and the 3D checklist: `verify-detail/orbit-3d.md`.

## Close-ups

The owner found the Raptor's faults on a light-theme close-up: cables over the main duct, a stepped bell, bolt rows that stopped dead. Shoot that close-up yourself, everywhere, before anyone else does.

1. Build both themes and list the junctions: every flange, tee, elbow, ball joint, clamp, valve, bellows, band, saddle pad and crossing; every curved body and `bandsOf` band joint; every texture end; on flat parts, every seam/weld/stiffener/trim line, tick row, rib row end, textured hose joint/ferrule, sliding rod (rest, mid-stroke, full stroke), and window/screen.
2. Shoot each area at 4× in both themes, assembled (`--zoom x,y,w,h`, `--zoom-scale` 4).
3. Shoot apart too, if it comes apart: drive there, wait for rest (the Raptor's readout starts `apart ·` only once every spring has arrived), then shoot.
4. Read each PNG for, in order: a line through/into something; a crossing with the nearer line behind; a bend/end/clamp on another line's outline; a flange off or sunk into its port; tone stepping, scallops, pale wedge; a band ending on a straight cut; ribs/dots/rules stopping mid-surface; a hairline at a tube chunk joint; a seam notching the outline or stopping short of its edge; a short mark touching nothing; a hose texture with hard sides or restarting at a joint; a rod outline breaking while moving; text crossing its window; shader spilling past a rim. Compare with the previous round's shot of the same region.
5. Shaders: same regions during the effect, plus slowed contact sheets (`webgl.md` §9).

**Detail pass.** Last, sweep at 4× in a grid of crops (subject + mechanism for a Figure, the whole drawing for a Hero/Epic; `../SKILL.md` workflow step 1) for any face, corner or stretch of base with nothing true on it. Add the real parts that belong there — screws, seams, bevels, label plates, scales, brackets — never decoration belonging to no part.

Exact commands (including the `apart.json` drive script) and the light-theme ink-measurement hook: `verify-detail/closeups-and-light-shaders.md`.

## Light-theme shaders

Light is the shipping theme, and on paper a glow is ink. Every light conversion so far failed review first on something one frame doesn't show: ink that rose while the light fell, a pale flash before the glow, a salmon stage, a fringe beside a stroke. Measure the ink as well as looking (`webgl.md` §8).

- **Ink per frame** (the `ink.js` `--preload` hook, full code in the detail file): ink follows the physical quantity monotonically — up as light comes in, down as it goes, no hump at a hand-off, no dip at first light. Measure once per region that matters (cavity, core, fallback-only area), slowed, across first light, every phase change and the fade-out.
- **Colour along the ramp:** centre and rim pixels at several temperatures must run dull red → orange → yellow → near-white, rim cooler than centre, no salmon or grey stage.
- **Cross-sections:** ink across a flame/jet/stream peaks on the axis and falls to translucent edges; an edge-heavy profile is a hollow, outlined flame.
- **Strokes at 8–16×:** ink stopping at each stroke's inner edge — no pale gap, no ink over the line, no cleared stroke.
- **Both paths, nested:** dark matches its baseline (light changes gated on `uLight`); check a dark plate on a light page and a light plate on its own, each with and without WebGL — a `:not([data-theme="dark"])` rule can reach through the page into a dark plate.

## The review checklist

**It is an object**

- [ ] At a glance it reads as one real, well-made thing, and you can name it.
- [ ] Its mechanism maps to the concept: what moves and what that means can be said in one sentence.
- [ ] It isn't a stack of abstract plates and isn't one plain slab.

**Parts and volume**

- [ ] 30–60 solids for an inline figure; a hero subject that really has more parts can go far past that (the Raptor has about 270). Every part rests on another and has a job.
- [ ] Sides shaded and tops lighter; bevels on the main slabs; a halo under the base and under lifted parts.
- [ ] Small details belong to parts: screws at the corners of plates, grooves, rulers, knurls, label plates.

**Lines**

- [ ] At 4×, every line ends on a face, another line or a terminal dot. Nothing stops in the air.
- [ ] No leader lines, balloons, dimension arrows or floating labels; at most one engraved label.
- [ ] Painter's order is right everywhere: nothing behind shows through, springs and frames are split.
- [ ] **Audit zero** (`node build.mjs --audit` ends `audit passed`): zero on every failing line, assembled, apart and in every replayed frame. No interlock hidden with a key bias; every excused pair (`allow`, `crowd`) looked at at 8×.
- [ ] No pipe or cable passes through another pipe, cable or solid; every crossing drawn in depth order (nearer line on top, crossings on straights, well apart in depth).
- [ ] No line across the subject's face where it could run beside the structure; no bend pinching to a V on screen; no bend, end or clamp on another line's outline, assembled or apart.
- [ ] Every flange sits on its port (saddle pad if curved); every collar, clamp, band, bellows and valve gaps the pipe it wraps; every valve and bellows on a straight; no route doubles back on screen; every end, apart too, on a flange, coupling, connector or terminal dot.
- [ ] **Junction close-ups:** every junction area at 4× in both themes, assembled and apart, each PNG read.
- [ ] **No staircase:** every curved surface smooth-shaded at 4× — no stepped tone blocks, scalloped terraces, pale wedge, band ending on a straight cut, or kink at a band joint; waisted bodies follow their true outline; seams meet the outline without a nick.
- [ ] **Line ends zero** on both themes and in every resting pose; every `free` end is a text rule line, needle tail or pointer tip.
- [ ] **Shapes are true:** no stand-ins — what is recorded is what is drawn, including rods that slide.
- [ ] **No abrupt texture ends:** ribs, bolt dots, rule lines, grooves end on a real edge or fade out, flat faces included. Seams wrap box corners, rib rows end on their seams, ticks sit on a ruler strip, hose texture follows its cross-section through every chunk joint, pipe stripes run onto their end caps with no hairline at any joint (a volute included).

**Tone and colour**

- [ ] Base `lo`, structure `mid`, subject `hi`, exactly one `lit` accent.
- [ ] Monochrome unless colour is the subject.

**Card and words**

- [ ] `Fig n` / title / hint / live readout in the corners, legend keys, caption under the card.
- [ ] Every number true and from the model; readout words and numbers from the same instant (a lagging gauge reads `relief 85 bar` before the valve has cracked).
- [ ] Displayed text fits its window at its widest string and is clipped to it.

**Motion and access**

- [ ] Eased, calm, no snapping; idle tour; pauses on interaction.
- [ ] Stops offscreen; still under `--reduced`; no console errors (including React key warnings).
- [ ] Keyboard works, focus ring shows, `aria-valuetext` reads the state in words.

**Shaders (if the figure has one; `webgl.md`)**

- [ ] Contact sheet across every transition (start, each phase change, steady, stop), slowed (`["slow", 0.05]`, or `--preload` `window.__driveSpeed=0.04` for an on-load effect): no sudden colour switch, one-frame flash or cut-out; brightness never rises during a fade-out.
- [ ] 2× and 4× crops where the effect meets the SVG: no seams, hard edges, banding, dark collars or double lines; things on a plane register with that plane's lines.
- [ ] Canvas outer rows and columns read alpha 0 in every phase.
- [ ] Without WebGL (`--no-webgl`) the SVG alone still reads; under reduced motion one still, representative frame; the loop stops when idle and offscreen.
- [ ] **Light theme** (`webgl.md` §8): glows read through saturation (saturated body, pale core, coloured rim), never dark/brown ink; lit surfaces tinted, cavity a darker physical ground; hot bodies in blackbody order, no salmon stage; smoke/steam light grey; no halos in empty air; ink per frame monotonic through first light, hand-offs and fade-out; ink stops at each stroke's inner edge at 8–16×; fallback shows the same inks/ground and hands over without a dip; dark unchanged, dark plate on a light page still works.

**Composition**

- [ ] Centred, filling about 55–65% of the card; doesn't touch the corner labels.
- [ ] Readable at 390 px with no sideways scroll — with a part selected and during a burn, not only at rest; the longest readout must not run under the controls.

**3D figures:** the orbit checklist (full `turn audit passed`, `--order`/`--pops` per hinge and clip, orbit sheets, 8× crops, material and shader checks, budgets) is in `verify-detail/orbit-3d.md`.

## Common faults and fixes

The full fault table — paint order, pasted posts, dead sides, shader jumps, light-theme ink faults, pipe routing, stepped/scalloped tone, texture ends, sliding rods, LCD text — is in `verify-detail/faults-and-fixes.md`. Open it when a shot shows a fault you can't name.

## Detail Files

- `verify-detail/capture-and-drive.md` — full `capture.mjs`/`drive.mjs` examples, every option and action, and all drive traps. Open with `muse.read` when shooting stills, scripting sequences, or debugging the scripts.
- `verify-detail/line-ends-and-audit.md` — `lines.mjs` rules and per-fault fixes; audit wiring, full sample output, and the meaning/fix for every audit line. Open with `muse.read` when lines float or any audit line fails.
- `verify-detail/orbit-3d.md` — full orbit-audit and `turn-check` commands, time/state budgets, browser-check thresholds, orbit sheets, and the 3D checklist. Open with `muse.read` for any figure with turning groups.
- `verify-detail/closeups-and-light-shaders.md` — junction inventory, apart drive script, fault-reading order, detail pass; the `ink.js` preload hook and light-theme measurement procedure. Open with `muse.read` when shooting close-ups or measuring light-theme ink.
- `verify-detail/faults-and-fixes.md` — the common-faults table (42 rows). Open with `muse.read` when a shot shows a fault you can't name.
