# Verify

Look at the figure the way a demanding reviewer would, before anyone else does. Rendering is cheap; guessing is expensive. Run every gate below, read its output, and fix what it reports — until the counts print 0 and the pictures pass. A screenshot you did not open and look at proves nothing.

## Shoot it: capture and drive

`scripts/capture.mjs` starts its own headless Chrome (set `CHROME_PATH` if it can't find one), loads a file or URL, clips to `.iso-plate` by default, and prints the readout, console errors/exceptions, and any sideways scroll. Both scripts run Chrome with WebGL on (`--enable-unsafe-swiftshader --ignore-gpu-blocklist`).

```sh
node scripts/capture.mjs page.html --out shots/desk.png                          # desktop 1440, dpr 2
node scripts/capture.mjs page.html --out shots/phone.png --width 390             # phone
node scripts/capture.mjs page.html --out shots/joint.png --zoom 200,80,220,170   # close-up at 4x, card px
node scripts/capture.mjs page.html --out shots/tour.png --times 1200,2400,3600   # motion over time
node scripts/capture.mjs page.html --out shots/still.png --reduced
node scripts/capture.mjs http://localhost:3000/docs --select "figure:nth-of-type(3) .iso-plate"
```

`--select` takes any CSS selector. Each `--times` delay counts from the first shot (a capture takes 60–200 ms, so closer delays run late); shots save as `name-<ms>.png`. `--key` sends the same codes as `drive.mjs` (`7` as `Digit7`, `.` as `Period`, a comma as `Comma`). Other options: `--height` (1000), `--scale` (2), `--wait` (2500 ms), `--zoom-scale` (4), `--hover fx,fy`, `--theme dark|light`. Read every PNG you make.

`scripts/drive.mjs` runs scripted sequences in headless Chrome — hover, click, type, wait for a phase — and prints the readout after each shot. Use it for anything timed or slowed down, for contact sheets that catch pops, and for the no-WebGL fallback (`--no-webgl` makes every `getContext("webgl"|"webgl2")` return `null`). `--preload file.js` runs a script before the page's own scripts: counters, stubs, hooks, or `window.__driveSpeed=0.04` to run slowly from the first frame.

```sh
node scripts/drive.mjs page.html '[["wait",1500],["move",".rt-stage",0.7,0.4],["wait",600],["shot","shots/hover.png"]]'
node scripts/drive.mjs page.html --actions steps.json --width 390
node scripts/drive.mjs page-light.html --actions steps.json --reduced
```

Load-bearing drive rules (full action table and traps in `detail-verify/capture-and-drive.md`):

- `--theme` only emulates `prefers-color-scheme`. Kit pages pick their theme at build time (`data-theme` on `<body>`), so check light by building with `--light` and driving the `-light.html` file.
- Wait for a phase, don't guess: `["until", "document.querySelector('[data-readout]').textContent.includes('main stage')", 8000]` returns when the readout reaches it. Put long `eval`/`until` strings in `--actions steps.json`, not inline JSON.
- A missing or `null` selector means the first `.iso-plate` (for `key`, the focusable `[tabindex="0"]`).
- Sheet frame spacing is `every` plus capture time. For faster transitions use `["slow", 0.05]` before the sheet and `["slow", 1]` after — but slow mode does not slow timers, so an idle tour's resume timer (e.g. the Raptor's 3.6 s `quietTour`) can restart mid-sheet and film a close labelled "opening". Before every slowed sheet: stub that timer via `--preload`, press `Escape`, `until` the readout says `cold`, then start. An effect that begins on load needs `--preload` with `window.__driveSpeed=0.04`.
- Real drags matter: `["drag", …]` sends real pointer events, so `setPointerCapture` works; `PointerEvent`s dispatched from `eval` have no active pointer and throw `NotFoundError`.
- Pages inline live code as `<script type="module">`, so top-level variables are invisible to `eval`. Read state through the DOM (readout text, `aria-valuetext`, `data-*`), or install per-frame hooks with `--preload`.

## Line ends must be zero

The geometry audit sees recorded shapes, never line markup, so it cannot see a seam, rule, rib or tick stopping mid-face. `scripts/lines.mjs` checks the drawing itself:

```sh
node scripts/lines.mjs page.html --out shots/lines.png
node scripts/lines.mjs page-light.html --out shots/lines-light.png --reduced
```

Every open subpath of every `.iso-line` must end within 1 viewBox px of another stroke, a dot or an outline, or under a fill painted after it. A short mark (up to 7 px: a tick) needs one end rooted within 2 px; both ends floating fails. Kit outlines, creases, bevels and tube edges are not checked, and neither are ends a `fadeLineSvg` ramp fades out. `lineSvg(d, { free: true })` (or `"start"`/`"end"`) marks an end meant to stop — rule lines standing for printed text, a needle's tail, a pointer's tip — and nothing else. The checker prints each floating end in card px (ready for `capture.mjs --zoom`) with the start of its `d`; `--out` rings them on a 2× shot. Run it on both themes and in every resting pose until it prints `line ends: 0`. Fix table in `detail-verify/line-ends-and-audit.md`; the recurring ones: seams via `k.sideSeam(plan, z, P, steps)` as the slab's `inner`, stiffeners edge to edge, ribs with `{ seams: true }`, ticks rooted on a ruler strip, vents as closed slots, lines drawn before the part they pass under.

## Audit zero is necessary, not sufficient

Screenshots catch what you think to look at. With pipes, cables or round parts, wire `kit/audit.mjs` into the build (`kit.md`, section 12: one `A.recorder(P, { order, spring })`, `A.settle(R, P)`, ending `A.auditOrExit(R, P)`) and run `node build.mjs --audit`. It prints `audit passed`/`audit failed: n problems` and exits non-zero on any failure. Every line counts — including mid-flight frames and `items with no shape` — except `in passing` and `free ends apart`, which are there to be read. Depth order and pass-through (tube and solid) replay every frame of the springs opening and closing until they settle, reversal frames 8 ms either side of each stagger boundary, and the prefix states.

A zero audit still can't see a seam, a staircase or a texture that stops, and it only checks what you recorded — a stand-in shape that silences it is a bug, which is why it fails one. Run the line check, then look. The full per-line meaning-and-fix table is in `detail-verify/line-ends-and-audit.md`; the rules that bite most often:

- `through`/`close`: reroute with about 1.5 radii to spare (only the shape an end rim sits on is excused, within ~1 radius of that end); apart-state pass-throughs mean a wrong explode vector.
- `terminals`: end the route exactly on the surface along its normal; boss at least as wide as the flange; saddle pad on a curved body; a cable never ends on a clamp. `loose ends`: give it a mount that moves with it, or mark it `free` if it is meant to come off.
- `self-overlap`/`wobble`: leave ports through an elbow ball or bend viewer-facing (`sideOn`, `craft.md` section 8); give smoothed profiles an analytic `r(s)` with `smooth: { slope }`.
- `screen folds`: route the pre-turn leg sideways on screen, turn inside a fitting, or move the port so its normal lies across the screen.
- `crowding`: a bend/end/clamp landing on another line's outline reads as a joint — make a clear crossing of two straights or leave a visible gap; excuse a pair (`allow`) only after looking at 8×.
- `support`: add the bracket/stud/plate; `seated` only excuses the host in a part's `cut`. `order`: `orderKeys` fixes most; a leftover means a dropped rule in a loop. `cycle`: change the geometry, not the keys.

## Orbit: 3D figures with turning groups

Run the turn audit and browser checks on the light page and the dark page (`references/3d.md`). The full audit is slow — a 28-part figure with one turn, one hinge and one clip took 85 s quick and 17 minutes full — so run it in the background (`node build.mjs --light --audit > audit.txt 2>&1 &`). `--quick` undersamples (continuity 100 instead of 800 halving candidates, a tenth of the order states) and only guides; `--only=…` ends `turn audit partial`, never `passed`. Only the full run's `turn audit passed`, with every clip included, counts.

The audit sweeps each turn group at 0.3° (order) and 0.05° (continuity), plus 2000 random states and every order-change event ±0.001°. Motion clips are walked frame by frame. Free and hinge groups are proved only on the states you give, so give every clip, at several turn angles (`--states clip.json` for `--order`; `--step` turns the first turn group only).

Every browser check runs its control first; a control that doesn't fail means the check is broken. `--order`: 0 live pairs with 4+ interior pixels at every angle and clip state. `--pops`: 0 surviving regions and 0 cores of 6+ px (read the 1–5 px cores it lists). `--lines`: 0 floating ends at 24 angles. `--perf`: the `3d.md` section 15 budgets at 1440 and at 390 with 4× CPU. Read orbit sheets (0–345° at 15°, 0.1° steps across the three largest order changes, every clip slowed) for spider angles, parts vanishing behind others, and lines ending on another part's outline. Per-line failures/fixes: `3d.md` section 13; hinge paths: section 14.

## Close-ups: shoot the junctions yourself

The Raptor's faults were found on a close-up of the light theme: cables over the main duct, a stepped bell, bolt rows stopping dead. Build both themes, list every junction (flange, tee, elbow, ball joint, clamp, valve, bellows, band, saddle pad, crossing), every curved body and `bandsOf` joint, every texture end — and on flat parts every seam/weld/stiffener/trim line, tick row, rib-row ends, hose at chunk joints and ferrules, sliding rods at rest/mid/full stroke, and every window or screen. Shoot each area at 4× in both themes, assembled and apart (drive to rest first; the Raptor toggles on Space and its readout starts `apart ·` only once every spring arrives).

Read each PNG in this order: a line running through or into something; a crossing whose nearer line is drawn behind; a bend, end or clamp on another line's outline; a flange standing off or sunk into its port; tone blocks stepping, scallops, a pale wedge; a band ending on a straight cut; ribs/dots/rule lines stopping mid-surface; a hairline across a tube's shine at a chunk joint; a seam notching the outline or stopping short of its edge; a short mark touching nothing; a hose texture with hard sides or restarting at a joint; a rod's outline breaking mid-slide; text crossing its window; shader content spilling past a rim. Compare with the previous round's shot of the same region. Finish with a 4× grid detail pass (subject and mechanism for a Figure; the whole drawing for a Hero or Epic): any face, corner or stretch of base with nothing true on it gets the real parts that belong there — screws, seams, bevels, label plates, scales, holding brackets — never decoration. Every creation is highly detailed (`SKILL.md`).

## Light-theme shaders: measure the ink

Light is the shipping theme, and on paper a glow is ink. Every light conversion so far failed review first on something one frame doesn't show: ink rising while light fell, a pale flash before the glow, a salmon stage, a fringe beside a stroke. So measure (`webgl.md` section 8): preload the ink hook from `detail-verify/close-ups-light-shaders.md`, choose each region that matters (cavity, core, fallback-only area) with `window.__inkCanvas`/`window.__inkBox`, run slowed across first light, every phase change and the fade-out, then read the rows with `["eval", "window.__ink.join(' ')"]`.

- Ink follows the physical quantity monotonically: up as light comes in, down as it goes. No hump at a hand-off, no dip at first light.
- Colour along a heat ramp, centre and rim: dull red → orange → yellow → near-white, rim cooler than centre, no salmon or grey stage.
- Cross-sections peak on the axis and fall to translucent edges; an edge-heavy profile is a hollow, outlined flame.
- At 8–16× where ink meets an SVG stroke: no pale gap, no ink over the line, no cleared stroke.
- Both paths and nested: dark matches its baseline (light changes gated on `uLight`); render a dark plate on a light page and a light plate on its own, each with and without WebGL — a `:not([data-theme="dark"])` rule can reach through the page into a dark plate.

## Review gates

Full checklist and the common-faults table are in `detail-verify/checklist-and-faults.md`. The non-negotiables:

- **Object:** reads at a glance as one real, well-made thing you can name; its mechanism maps to the concept in one sentence; not a stack of abstract plates or one plain slab.
- **Parts:** 30–60 solids for an inline figure (a hero subject like the Raptor's ~270 is fine); every part rests on another and has a job; sides shaded, tops lighter, bevels on main slabs, halo under base and lifted parts; small details belong to parts.
- **Lines:** at 4× every line ends on a face, another line or a terminal dot; no leader lines, balloons, dimension arrows or floating labels (at most one engraved label); painter's order right everywhere; audit zero assembled, apart and in every replayed frame, no interlock hidden with a key bias; junction close-ups read in both themes; no staircase on any curved surface; line ends zero on both themes in every resting pose; shapes true, including sliding rods; no abrupt texture ends anywhere, flat faces included, hose texture following its cross-section through every chunk joint, pipe stripes running onto their end caps with no hairline at any joint.
- **Tone/colour:** base `lo`, structure `mid`, subject `hi`, exactly one `lit` accent; monochrome unless colour is the subject.
- **Card/words:** `Fig n`/title/hint/live readout in the corners, legend keys and a caption under the card; every number true and from the model; readout words and numbers from the same instant; displayed text fits its window at its widest string, clipped.
- **Motion/access:** eased and calm, idle tour pauses on interaction, stops offscreen, still under `--reduced`, no console errors (including React key warnings); keyboard works, focus ring shows, `aria-valuetext` reads the state in words.
- **Shaders:** contact sheet across every transition slowed (no colour switch, flash, cut-out, or brightness rising during a fade-out); 2×/4× crops where effect meets SVG with no seams, banding, dark collars or double lines; canvas outer rows/columns alpha 0 in every phase; without WebGL the SVG alone still reads; light-theme rules above.
- **Composition:** centred, filling about 55–65% of the card, not touching corner labels; readable at 390 px with no sideways scroll — selected, burning, longest readout not running under the controls.

## Detail Files

- `~/workspace/custom-skills/anatomy/references/detail-verify/capture-and-drive.md` — every `capture.mjs`/`drive.mjs` option and example, the full drive action table, and all timing/slow-mode traps. Open with `muse.read` before scripting a session or a slowed contact sheet.
- `~/workspace/custom-skills/anatomy/references/detail-verify/line-ends-and-audit.md` — the line-end rule in full with its fix table, and the complete geometry-audit output with the meaning and fix for every line. Open when `lines.mjs` or `--audit` reports anything.
- `~/workspace/custom-skills/anatomy/references/detail-verify/orbit-3d.md` — turn-audit commands, state coverage, browser checks (`--order`/`--pops`/`--lines`/`--perf`), orbit sheets, and the 3D checklist. Open for any figure with turning groups.
- `~/workspace/custom-skills/anatomy/references/detail-verify/close-ups-light-shaders.md` — the junction close-up procedure (assembled and apart), the 4× detail pass, and light-theme shader measurement including the full ink-hook code. Open before shooting close-ups or measuring light ink.
- `~/workspace/custom-skills/anatomy/references/detail-verify/checklist-and-faults.md` — the complete review checklist and the common-faults-and-fixes table. Open at final review, or whenever something looks wrong and the cause is not obvious.
