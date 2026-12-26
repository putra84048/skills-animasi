# FLATLIFE detail — full kit, pitfalls, landscape (v1.8 / v1.11 / v1.16)

Full reference for building FLATLIFE. Essentials are in `../v18.md`; open this file with `muse.read` before building FLATLIFE scenes, posing `Person`, or wide shots.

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

**Pitfalls.**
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

**Gotchas.** `Window`'s drifting clouds start ~100 px LEFT of the window glass (pre-existing kit art, left alone so portrait stays identical): in wide rooms use `Clock`/`Frame` as wall decor, or keep the window cropped. Confetti `Burst` pieces fall through the caption band and fade — fine. Do not scale a portrait scene: re-place by zones; a portrait floor-relative height maps to ≈ 0.72× in landscape (s 1.45 → 1.05).
