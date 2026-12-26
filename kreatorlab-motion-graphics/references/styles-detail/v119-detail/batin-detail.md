# BATIN — psychology drawing explainer (v1.19) — full detail

Palette, kit/props/sets API, casting, world/camera construction, sound lists, performance, reference-episode beats, pitfalls, and landscape framing for this look. Essentials and routing are in `../v119.md`; open this file with `muse.read` before building the look.

**Look.** The "psychology in a drawing" YouTube genre, made ours: a confident illustrator's
black ink on warm cream paper. Every line **draws on** like a pen stroke (round caps, front-to-back), then a **hard-edged
diagonal wipe** lays the flat colour under the ink (one hard, slightly darker shade band per shape — never a gradient).
The whole film is **ONE continuous canvas**: scenes are drawn in different places of the same paper and the camera
**glides** from one to the next along a drawn arrow; earlier drawings stay where they were drawn. Comic-realistic people
(not chibi), round thought bubbles holding mini scenes, curved ink arrows, hand-lettered labels, a heavy rounded-caps
title band, simple ink diagrams (bars, a balance, a timeline), a cute brain mascot.
Palette `BNK` (the palette constant keeps its workspace name): paper `#F2EADB`, paper-lite `#FBF6EC` (bubbles, pills,
cards), stain `#ECE2D0` (big flat paper stains, `Stains`), shadow `#E0D2BA`, ink `#1F1A17`, accent red `#CF4A2F` (active
caption word, key labels, rings, stamps); fills teal `#4F9A92`, mustard `#E1A43B`, terra `#C95B3E`, plum `#7D5C8F`, navy
`#3E5779`, olive `#8C9B4C`, sky `#8DB9D5`, rose `#DB8E8A`, sand `#E3C58C`, brown `#8A5A3B`, white `#F8F4EA`; scene washes
(`WallBlob`) bedroom `#D3D7DC`, café `#EBD9BB`, study `#DCE5DA`, brain `#EFD9D3`, good-news `#F1E2BE`; night glass
`NIGHT #2C3653`, sticky note `NOTE_YELLOW #F4D97F`, quiet hand-label grey `#6B625A`; `SKIN` light/medium/tan/deep, `HAIR`
black/brown/auburn/grey/white. **Flat colour only: no gradients, glows, blur on artwork, vignettes, SVG filters, HUD.**
Motion blur exists only during camera travels and the stamp slam (`<MotionBlur>` from `../motion`).

**Pick it when** the story is about the mind and behaviour, explained through research: why the brain does X (unfinished
tasks, procrastination, habits, memory, biases, motivation, sleep worries, social pressure), a named study or experiment
told as a little story ("Konon, 1920-an, di sebuah kafe…"), "kenapa kita/otak kita…?", a self-help tip that comes from a
study. It needs people acting and a place to travel to: a room, a café, a lab, the brain mascot.

**Type.** `'Btn Head'` = Lilita One (title band, big words, invoice/sign titles); `'Btn Hand'` = Kalam Bold (hand labels
inside the drawing, month names, bubbles); `'Btn Text'` = Nunito 800 (captions, source lines). `useBatinFonts()` holds the
frame until all three have loaded; `<StyleFonts />` registers the families.

**Cast and sets.**
- kit (`src/styles/batin/kit.tsx`):
  - palette + fonts `BNK`, `SKIN`, `HAIR`, `HEAD`, `HAND`, `TEXT`, `useBatinFonts`; maths `cl`, `seg`, `shade(hex, k)`,
    `closed`, `open` (spline paths), `ellPts`, `ellD`, `bez`, `bezD`, `Pt`.
  - ink engine: `Ink` (one stroke drawing on, `q` 0→1), `WipeClip` (hard diagonal wipe clipPath), `Part` +
    `renderParts` (paper occluder → flat fill + hard shade band inside the wipe → ink outline → detail lines), `Sketch`
    (draws any `Part[]` set piece with `draw` / `fill` progress, origin bottom-centre, `box` = wipe box).
  - the rig: `Person` (`look`, `pose`, `t`, `x/y` feet, `s`, `flip`, `draw`, `fill`, `uid`, `seed`, `shadow`, `idle`),
    `BatinLook` (body m/f, build slim/avg/broad/round, height, age young/adult/old, skin, hair style short/side/curly/long/
    bun/bald + colour, face glasses/beard/lines/jaw/lashes/brows, outfit kaos/kemeja/batik/jaket/toga/gamis/blus + colour,
    accent, sleeves, apron, bow, bottom celana/pendek/rok/none, shoes + sandal, headwear hijab/peci/topi/laurel/cloche/
    bowler, prop phone/book/mug/staff/scroll/tray/notebook/pen + hand), `BatinPose` (`hands {L,R}` local targets → 2-bone
    IK, `shapes` open/fist/point/hold/palm, `bend`, `lean`, `tilt`, `turn`, `look`, `mood` neutral/smile/grin/worried/
    shock/think/smug/proud/hmm/sleep/calm); helpers `restHand`, `shoulderOf`, `headOf`, `handWorld`, `bodyWorld` (attach
    props, bubbles and sight lines to the moving rig), `idleOf`, `dimsOf`. Eyelid blinks are 0.13 s, irregular; idle =
    breathing 1.1 % + sway.
  - drawing language: `ThoughtBubble`, `Arrow` (curved arrow that draws on, head strokes at the tip), `HandLabel` (Kalam,
    written left→right by a hard wipe, optional `under` line, `bg` pill), `BigWord` (Lilita pop with settle), `QMark`,
    `Burst` (surprise strokes), `Stains`, `MonthPage` (+ `MONTHS`, `DAYS`, `MONTH_COL`, `cellCenter`, `TEAR`, torn strip),
    `Hill`, `Temple`, `Houses`, `Plant`, `ReachArm`, `Birds`, `Cloud`, `Smoke`, `River`, part lists `windowParts`,
    `shelfParts`, `deskParts`, `rugParts`, `boardParts`, `treeParts`, `sheepParts`, `wallParts` — all of these (and
    `WipeClip`) are exported from `./kit`; `./sets` adds the room/café/science/brain sets plus geometry helpers `rectD`,
    `rrD`, `padTip`.
  - screen layer: `TitleBand` (Lilita caps, letters drop in staggered 0.028 s and leave upward; `hl` substring in red;
    frame-aware, `left`/`width`/`align` for a 16:9 text column), `Caption`.
  - canvas + camera (v1.19): `glideCam(keys, {float, zoom, smooth})` → `(t) => InkCam`, `CamKey = [t, x, y, scale]`,
    `<InkCanvas cam stains>` (composition-sized SVG, paper + stains, world coords inside), `inView(cam, box, W, H)`.
  - casting: `BATIN_CAST` (13 presets: `raka`, `sari` (hijab), `pakHarjo` (peci, batik), `dimas` (topi), `wulan`, `nadia`,
    `romulus` (laurel, toga), `bima` (student), `bluma` (1920s cloche, notebook), `pelayan` (waiter, apron, tray), `herr`
    (bowler), `frau` (cloche), `kurt`), `BatinCastSheet` (`cast?` ≤ 6 looks, portrait 3×2 / landscape one row, name labels,
    "KARAKTER BISA DIGANTI").
- sets (`./sets`): room `WallBlob` (flat colour wash that wipes in — the "colour version" behind a scene), `bedBackParts`
  / `bedFrontParts` + `Blanket` (lying ↔ sitting morph), `nightstandParts`, `Lamp` (flat light wedge, no glow),
  `nightWindowParts`, `WallClock` (hands sweep smoothly), `NightDoodles`; café `cafeWindowParts`, `HangLamp`,
  `cafeTableParts`, `chairParts`, `CheckerFloor`, `SignBoard`; ideas `Bubble` (thought bubble that can pop, grow, move,
  shrink — `from` + `dots` trail), `Laptop` (half-done document), `Checklist`, `OrderIcon` (kopi/kue/teh/pretzel), `Zzz`,
  `RedX`; science `TaskCard` (puzzle/beads/drawing/tower/maze/sum, `cut` mid-way, `tick`, `dim`), `BarChart`, `PaperMini`,
  `Balance` (+ `Weight`), `SourceLine`; writing `StickyPad` (lines write on, ruled, bullets) + `padTip` (pen-tip point),
  `PenArm` (a big hand writing); mascot `BrainBuddy` (`BrainLook` + `OTAK_CAST` pink/mint/lilac/peach, `BrainPose` hands/
  mood/tilt/squash/look/point/lift, `holdL`/`holdR` slots), `Invoice` (TAGIHAN slip, `stamp` slams the DICATAT imprint),
  `RubberStamp`; geometry `rectD`, `rrD`, `rot`.
- Casting rule: the episode declares its whole cast in ONE `CAST` object at the top (`sleeper: BATIN_CAST.bima`, `brain:
  OTAK_CAST.pink`, …) — swapping a character changes that line only; every pose function reads `CAST.x`. Draw-on works for
  any casting (paths are generated from the Look). Show the buyer the lineup with `<BatinCastSheet cast={[…]} />`.

**World and camera.** Build the film as regions on one big paper, each in its own local coordinates (`<g
transform={`translate(ox oy)`}>`): e.g. bedroom → café → experiment → brain. Make ONE `glideCam(KEYS)` at module level with
key poses `[t, x, y, s]`: a hold (slow push) per region, then a travel of ~0.9–1.6 s between regions in a pause of the VO,
with a mid key at a smaller scale (≈ 0.86) so the travel reads as flying over the paper. glideCam = PCHIP per axis
(monotone, no overshoot) + Gaussian time smoothing (no departure snap) + a slow circular float (52 px, 10.5 s) and a
breathing zoom — the picture never parks. Draw an `Arrow` along each travel (it draws on with the move), switch
`<MotionBlur samples={10} shutter={0.8}>` on only inside the travel windows, and start the next region's draw-on ~0.25 s
before the camera arrives (the wash first, then lines, then fills). Skip off-screen regions with `inView`. Earlier regions
stay drawn; a final "travel back" to the first region is a strong ending.

**Signature moves.**
1. **Pen draw-on → hard colour wipe** on every set piece and character (`Sketch`, `Person draw/fill`, `WallBlob`).
2. **One canvas, gliding camera along drawn arrows** — no cuts in the whole film.
3. **Thought bubbles** that pop on a spring with a dot trail from the head, hold mini scenes (a half-done laptop, a list),
   get red ink rings, drift, shrink and fly into something (a note, an invoice).
4. **Hand-lettered labels** written on their word (`HandLabel` with underline), big Lilita words on the payoff
   (`BigWord`: "EFEK ZEIGARNIK", "NAGIH!").
5. **Comic acting with a swappable cast** — IK hands that really hold things, anticipation/overshoot, mood swaps on the word.
6. **The brain mascot** as the narrator's metaphor (`BrainBuddy`): holds an invoice, stamps DICATAT.

**Captions.** `<Caption t pages />`: Nunito 800 58 px ink on a flat paper-lite pill with a 4 px ink rim, active word in
accent red. Portrait top 1650, max 952 px; landscape top 848 (bottom ≈ 952, inside the safe area), max 1300 px; `y`,
`width`, `size` override. Pages: `pagesFor(words, 4, 22)`. The title band lives in the top band (portrait top ≈ 110, 94 px)
and leaves before the first payoff.

**Labels.** "Konon..." (grey hand label) for an anecdote that is told rather than documented; every study gets a small
`SourceLine` (authors + year) and the end card a source strip; years and key terms as red hand labels with underline.

**Sound.** `npm run style-sfx -- batin` → 13 one-shots: `pen` (ink stroke), `page` (paper flip), `pop`, `bubble` (rounder
thought-bubble pop), `cup` (café clink), `bell` (small café door bell), `tick` (clock), `scribble` (fast writing), `ding`
(aha), `whoosh` (dark air — every camera travel), `chime`, `stamp`, `dong` (end). Music: soft acoustic lo-fi (felt piano,
plucked guitar, soft shaker, ~80 BPM, warm major 7ths), a suspended moment at the "tapi tunggu dulu" turn, a warm last
third for the tips, very soft ending. Budget ≈ 0.75 cues/s (the demo: 57 cues in 75 s): a `whoosh` per travel, `bubble` per
thought, `scribble` when something is written, `stamp`/`ding` on payoffs; volumes 0.25–0.55.

**Do / don't.**
- Camera always moving and gliding: never a parked frame, never a whip-snap; travels go in VO pauses with the arrow.
- Never an empty frame, also mid-travel: start the destination's wash + labels before the camera arrives; keep the gap
  between regions short (≈ 200–400 px of paper).
- No clipping ("tembus"): seated people are clipped at the table top (clipPath rect at the table's y) and drawn behind the
  table; a person in bed is clipped at the mattress top and the bed front is drawn over; feet stand on the floor line;
  held things are positioned from `handWorld` / drawn in `holdL`/`holdR`.
- Draw order: `WallBlob` washes first, then labels (a label drawn before the wash disappears under it).
- `BrainBuddy` renders `holdL` before `holdR` (both under the mittens): a stamp that lands on something must be drawn after
  it — the demo draws the invoice in world space BEFORE the brain and keeps the stamp in `holdR`.
- `ae.antic` dips below 0 before it rises: keep a held prop high enough that the dip does not push it into the floor.
- `glideCam`'s float moves the frame ±52 world px: keep edge text/props ≥ 60 px inside the safe area.
- Every `uid` (Sketch, Person, Bubble, HandLabel, BrainBuddy) unique within the frame — they own clipPaths.
- Flat only: lamp light is a flat wedge, night is a flat wash at opacity, shading is one hard band. No SVG filters.
- Facts: name real researchers/years only as checked; a café/legend anecdote is "Konon"; no invented numbers on charts
  (bars without values are fine).

**Performance.** Pure SVG + CSS transforms, no filters (the 8 s demo renders in ≈ 25 s at concurrency 3). MotionBlur multiplies the frame cost by its
sample count only inside the travel windows. HALUS: BATIN does not read `"halus"` in project.json — `glideCam`'s float +
breathing zoom is its always-moving layer (no shadows/vignette by design; for an almost still camera pass
`glideCam(keys, {float: 20, zoom: 0.01})`, never 0).

**Reference episode.** `references/examples/BATIN_Tugas-Belum-Selesai.tsx` (75 s, "Kenapa tugas yang belum selesai terus
kepikiran?"): a student lies awake, bubbles of unfinished tasks (finished ones tiny and grey) → glide to a 1920s Berlin
café: Bluma Zeigarnik watches a waiter who remembers every unpaid order (linked bubbles) and forgets them once paid → her
experiment (task cards cut mid-way, recall chart, EFEK ZEIGARNIK) → 2025 meta-analysis (a wall of papers, a balance:
memory light, the urge to finish heavy) → the brain mascot "nagih" with a TAGIHAN invoice → 2011: a specific plan written on
a sticky note, the bubbles drift into it → back to the bed: he writes the next step, lamp off, sleeps; in his dream the
brain stamps DICATAT. Portrait only (see the file header for going landscape).

**Pitfalls for the agent.**
- Build the whole film on ONE canvas with `glideCam` + `InkCanvas`; never cut between scenes (it breaks the genre).
- Keep the cast in one `CAST` object; give every rig/sketch/bubble/label a unique `uid`.
- Wash (`WallBlob`) before labels; seated/bedded people clipped at the table/mattress line; `holdL` renders before `holdR`.
- Start a region's draw-on before the camera arrives, or the travel shows blank paper.
- `ae.antic` dips negative; keep held props clear of the floor. `glideCam` float ±52 px — keep text ≥ 60 px inside the safe
  area (16:9: x 110–1810, y 64–960; portrait x 64–1016, above y ≈ 1680).
- The palette const is still `BNK` (workspace name); font families are `'Btn Head' / 'Btn Hand' / 'Btn Text'`.
- Kit changes made in the port (additive; workspace behaviour unchanged in portrait): `Caption` gained frame-aware defaults
  + `width`/`size`; `TitleBand` gained frame-aware defaults + `left`/`width`/`align`; new `glideCam`, `CamKey`, `InkCam`,
  `inView`, `InkCanvas`, `BatinCastSheet`.

#### Landscape 16:9 (v1.19) — BATIN

Wide reference: `Look-BATIN-Wide` (`src/styles/batin/demo.tsx`, 8 s; `npm run stills -- --comp=Look-BATIN-Wide out/look
0.5 1.5 3.5 4.5 6.5 7.5`).
- Draw through `<InkCanvas cam>` (it sizes itself to the composition) and keep one `glideCam` per format
  (`fr.wide ? CAM_W : CAM_P`). Lay the regions out **left → right** (portrait stacks them top → bottom) via per-format
  offsets, so the camera trucks sideways; arrows get per-format control points.
- Frame each region by height: the floor line ≈ y 800 on screen so the caption (top 848) sits on floor/paper, not on a
  face (bedroom ≈ s 0.72–0.78, café ≈ 0.72, brain ≈ 0.9–0.95).
- Split the frame visual ≈ ⅔ + text column ≈ ⅓: the opening `TitleBand` goes in a left column (`left={110} width={700}
  top={320} size={72} align="left"`) beside the room; café labels ("Konon... 1920-an" left, "hafal semua!" / "belum
  dibayar" right) and the brain's "otakmu / lagi nagih / NAGIH!" go in side columns (`wide ? x1 : x0`); widen the scene
  wash (`WallBlob w`) to hold the column.
- `Caption`, `TitleBand` and `BatinCastSheet` read `useFrame()`; `Person`, `Sketch`, `Bubble`, labels are placed by you.
- The reference episode is portrait-only (fixed 1080×1920 svg): port it by swapping its `World` for `InkCanvas` +
  `glideCam` and re-placing as above.

**BATIN vs neighbours.** BATIN vs **SKETSA**: a personal, reflective feeling scribbled in a lined notebook (inner
monologue, doodles) → SKETSA; a psychology/behaviour explainer built on a study or experiment, with an illustrated cast
and scenes the camera travels between → BATIN. BATIN vs **FLATLIFE**: upbeat everyday/consumer behaviour with a flat
mascot, prices and charts → FLATLIFE; why the mind works that way, told through research and a drawn story → BATIN.
BATIN vs **TUBUH**: physiology acted out by cells and organs inside the body → TUBUH; the mind's behaviour with a brain
mascot as a metaphor → BATIN.
