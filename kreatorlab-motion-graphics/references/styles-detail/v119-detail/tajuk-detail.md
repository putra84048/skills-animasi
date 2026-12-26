# TAJUK — editorial explainer with engraved cut-outs (v1.19) — full detail

Palette, kit/props/sets API, casting, world/camera construction, sound lists, performance, reference-episode beats, pitfalls, and landscape framing for this look. Essentials and routing are in `../v119.md`; open this file with `muse.read` before building the look.

**Look.** The editorial video-essay explainer: light paper with a fine static grain, big SOLID colour blocks that cut the
frame (signal red slabs, a sage chart sheet, a yellow disc behind a head), 19th-century **ENGRAVING cut-out figures**
(flat tint + parallel hatch lines on the shade side + ink contours, built in code), giant serif words and numbers with a
figure standing in front, old newspaper / journal clippings with a **red felt-marker loop** drawing on and a **yellow
highlighter band** sweeping behind the key phrase, clean thin-line charts with a serif title, a teal caps sub-line and a
small grey source line. A shot every ~2 s, but every shot moves inside (gliding camera, sliding paper layers, figures
sliding in with a settle). Palette `S`: paper `#F0ECE3`, paper deep (ground/strips) `#E4DED1`, newsprint `#F4F1E9`
with ink `#2A2723`, faint `#D6D0C3`, sage sheet `#DCE2D4` + grid `#C2CBBC`, ink `#1D1B18`, grey `#6F6B63`, signal red
`#D23B3D` (deep `#A92E31`), highlighter yellow `#F7DB3F`, teal `#1B8C6E`, white `#FFFDF7`; bars use ink-brown `#3A3833`;
the shelf wall uses `#E4E0D2`. **Flat colour only: no gradients, glows, blur, bloom, SVG filters** — "depth" is a flat
`#3A3128` lift at 13–15 % offset by (6–9, 8–13) px under paper scraps, tags and stamps (hard-edged, never blurred). The
paper grain is a static CSS noise tile, the only texture.

**Pick it when** the script explains a "why" with evidence, like a news-magazine explainer: everyday economics and
pricing tricks (Rp9.999, promo, inflation at the shop), consumer and social psychology backed by a study, a rule or
policy and where it came from, a historical origin told as "who did it?" with a suspect line-up, "kata peneliti…",
"tahun 2003, dua peneliti…", a claim + a chart + a source. Signals: `studi`, `peneliti`, `riset`, `data`, `ternyata`,
`efek …`, `kenapa harga…`, `siapa pelakunya`, `sumber`, newspaper / journal / catalog props.

**Type.** `'Tjk Head'` = Playfair Display 800–900 (headlines, giant numbers, quotes, chart titles); `'Tjk Text'` =
Instrument Sans 500–700 (labels, chips, chart text, captions); `'Tjk Old'` = IM Fell English (newspaper / journal body,
mastheads, catalog pages). `useTajukFonts()` holds the frame until all three are loaded; `<StyleFonts />` registers them.

**Cast and sets.**
- kit (`src/styles/tajuk/kit.tsx`): palette `S`, fonts `HEAD`/`TEXT`/`OLD`, `clamp01`, `useTajukFonts`; casting
  `TajukLook` + `TAJUK_CAST`; pose `TajukPose`, `REST`, `mixPose(a, b, q)`; the engraving engine `Part` (one engraved
  part: tint + hatch + cross-hatch + contour, clipPaths only), `hatchLines`, `engraveMetrics(screenScale, density)`,
  `capsule`; figure `Engraved` (`id` unique per scene, `look`, `t`, `x`, `y` = feet, `s`, `pose`, `flip`, `screen` = the
  on-screen scale for line weights, `seed`, `idle` 0/1, `dim` = opaque fade toward paper); `handAt(look, x, y, s, pose,
  side, t, seed)` = world position of a hand (coins, notes, keys sit exactly in it); paper & editing marks `Paper`,
  `Highlight` (sweep L→R, q), `Marker` (red loop draws on), `Stroke` (any path draws on: underline, arrow, leader),
  `TypeOn` (letters key on; optional clip), `slide(t, at, dur, dist)` (ease-out-back slide → `{off, lean, lag}` for a
  figure sliding in on paper); newsprint `NewsColumn` (justified columns, `words` = your own filler), `newsLines`,
  `tornRect` (torn paper polygon); captions `TajukCaption` (+ `CapWord`/`CapPage`); `TajukCastSheet` (six castings in a
  lineup, portrait grid or landscape row; `cast` prop to show yours).
- props (`./props`, from the prototype): `Lift` (flat lift under any scrap path), `Newspaper` (old broadsheet with
  masthead, headline, engraved moon plate, `NEWS` box), `MoonPlate`, `OldNote`, `DayChart` (12-month day-cell chart,
  `MONTHS`/`DAYS`/`CH`), `MapScrap` (engraved city map scrap, `MAP`), `mixHex`.
- sets (`./sets`): canvas/camera `Svg` (frame-sized), `Cam {cx, cy, s, r}`, `cam(c, sx, sy)` / `camOn(c, useFrame())`,
  `toScreen(c, p, sx, sy)`, `camTrack` (eased keys), **`camGlide(t, keys)`** (monotone-cubic gliding camera, zoom in log
  space, never stops at a key, extrapolates past the last one), `drift(c, t, amt, seed)` (always-on slow drift);
  big numbers `GlyphRow` (per-glyph `fx`: dx/dy/scale/opacity/colour/weight), `glyphLayout`, `glyphCenter`; shop &
  money `PriceTag` (shelf label, `fold` hinge-flip, `marks` red loops on glyphs, `nine` tints 9s red, `pop`), `TAG`,
  `HangTag` (string tag that swings in), `swing`, `Burst` (promo starburst), `Stamp` + `stampK(t, at)` (rubber-stamp
  slam), `Chip`, `Tape`, `RedX`, `Heart`, `Hook` (fishing line + "9" bait), `Banknote`, `Coin`; worlds `ShelfSet` (a
  minimarket shelf wall of engraved products, deterministic `shelfLayout` with `hero` 9.999 and `next` 10.000 labels,
  `labelFx` per label, `SHELF`, `SHELF_M`), `Product` (box/bottle/can/pouch/jar), `OldShopBack` + `ShopCounter` + `SHOP`
  (old general store), `Register` (engraved cash register, `open` drawer, `press`, `REG` key/tray points), `ReachHand`
  (engraved hand reaching in), `Dress` + `Catalog` (catalog dress on a hanger, catalog cover); profile
  `TajukProfile` (the same TajukLook as an engraved head-and-shoulders in profile, `brain` opens a skull window,
  `inBrain` renders inside) + `PROFILE` points (eye, brain, nose, mouth) + `profileAt`; charts `ChartHead` (serif title +
  teal caps sub, `x`/`y`/`size`, optional highlighter), `Bar`, `QuoteLine` (quoted headline typed on with a highlighter);
  transitions `SlabWipe`, `SheetUp`, `PushIn`, `WhipPan`.
- **Casting.** `TajukLook` holds everything visual: `name`, `height` (child ≈ 0.8), `build` slim|average|stout, `skin`,
  `head` oval|round|long, `hair` none|short|parted|curly|bun|balding|long + `hairColor`, `beard`
  none|full|short|mustache|goatee + `beardColor`, `brow` flat|arched|stern, `hat`
  none|laurel|peci|tophat|helmet|caping|kerudung|veil + `hatColor`, `garment` toga|coat|kebaya|shirt|tunic|armor +
  `garmentColor`, `accent`, `motif` none|batik|plaid|stripe, `lower` robe|trousers|sarong|kain|skirt + `lowerColor`,
  `cloak?`, `vest?`, `sleeves` long|short, `glasses?`, `shoes` shoes|sandals, `prop`
  none|scepter|scroll|cane|basket|book|spear|fan, `hatch` (plate darkness, 1 = normal). Presets `TAJUK_CAST`: `romulus`
  (Raja Romawi), `senator`, `legiun` (Prajurit), `imam` (Pendeta), `kakek` (berpeci, sarung), `ibu` (berkebaya), `pedagang`
  (pasar, caping), `pelajar`, `ibuKerudung` (Ibu guru), `peneliti`, `penelitiB`, `kasir` (vest), `pembeli` (kerudung,
  basket). Pose is separate (`TajukPose`: `armL/armR` [shoulder, elbow] deg, `tilt`, `look` −1…1, `lean`, `mouth`,
  `browUp`), so any casting plays any scene. **One CAST object** at the top of the episode
  (`const CAST = {shopper: TAJUK_CAST.pembeli, researcherA: …}`) — changing a character = changing that line; override a
  field with spread (`{...TAJUK_CAST.pembeli, prop: 'none'}`). `<TajukCastSheet />` renders the lineup ("karakter bisa
  diganti"); pass `cast={[CAST.shopper, …]}` to show the buyer their castings.

**World and camera.** Each scene is one paper world in a frame-sized `<Svg>`: `<g transform={camOn(c, fr)}>` with
`c = drift(camGlide(t, [[t0, pose], …]), t, 1, seed)` — keys are poses the camera flies THROUGH (velocity continuous),
the last key sits just past the scene's exit so it never parks, `drift` adds a slow wiggle on top. Screen-space type
(titles, quotes, chips) lives outside the camera group; world labels (shelf tags, chart labels) inside it. A back paper
layer (faded `NewsColumn`s) can sit in a second group with half the camera move for parallax. Scenes swap with the
look's transitions (below) inside one `<MotionBlur t active render={(tt) => …} />` (render-prop; 8 samples, shutter 0.5) whose windows cover each transition and
each fast push (a zoom into a label, a bar that shoots up). Figures stand on a drawn ground line (`y` = feet) with a flat
ellipse shadow at 12 %.

**Signature moves.**
1. **Engraved cut-out cast** sliding in on paper (`slide` → `off` + `lean`), breathing, sway, irregular 0.1 s blinks;
   the same casting reappears in profile (`TajukProfile`) with a brain window.
2. **Editing marks on the word:** red `Marker` loops (around a 9, a year, a name), `Highlight` sweeps behind the key
   words, `Stroke` underlines / arrows / leader lines, `TypeOn` headlines in quotes (`QuoteLine`).
3. **Giant serif numbers and words** with a figure in front (the red "1", "28"); per-glyph moves with `GlyphRow`
   (digits fly into an eye, the first digit grows heavy and red, the rest fade).
4. **Paper props as evidence:** price labels flipping down on a shelf (`PriceTag fold`), journal / newspaper clippings
   with a `Stamp` slam ("2003"), hang tags swinging in, a catalog dropping in, promo bursts, tape.
5. **Clean charts:** sage sheet, thin grid, ink/red bars that grow staggered then one shoots up (back-ease), a yellow box
   + red loop on the winner, a `ChartHead` + grey source line.
6. **Colour-block transitions:** `SlabWipe` (a red/teal slab sweeps right → left), `SheetUp` (a new paper sheet slides
   up with a flat lift edge), `PushIn` (a layer pushes in from the right), `WhipPan` (both shots on one strip) — always
   with motion blur, never a hard cut to an emptier frame.

**Captions.** `<TajukCaption t pages />`: Instrument Sans 600 58 px white on a flat black bar that opens from the
centre; exactly one active word on a yellow chip (`#F7DB3F`, ink text). Portrait top 1560, landscape top H − 196, side
margins 64 / 110. Pages: `pagesFor(words, 4, 22)`. A page holds 0.35 s after its last word unless the next page starts.

**Labels.** Topic chips in `Chip`/ink bars ("KATA PENELITI", "PALING LAKU", "TERSANGKA #1"); studies get a grey source
line ("Sumber: Anderson & Simester, 2003 · disederhanakan"); an illustration that is not data says so ("Ilustrasi efek
digit kiri, bukan data penjualan"); an uncertain story gets a red **KONON** chip and is said as "belum pasti"; money pieces
are education ("ILUSTRASI · BUKAN SARAN KEUANGAN" when advice is near). Never a real store, brand, logo or a real
person's likeness (researchers are generic engravings, not portraits).

**Sound.** `npm run style-sfx -- tajuk` → 12 one-shots: `paper` (paper slide rustle ~0.35 s), `marker` (felt-marker
scribble), `highlight` (highlighter swipe), `type` (one typewriter key), `stamp`, `register` (soft "ka-ching"), `drawer`
(cash drawer slide + clunk), `coin` (single clink), `tick`, `whoosh`, `pop`, `dong` (final). Bed (`style-score -- tajuk`):
editorial-curious — muted pizzicato + soft felt piano + light brushed percussion (~100 BPM), a reveal lift on the payoff
(the winning number), a hushed section for "cerita lama… belum pasti", a smiling resolve at the end. Budget ≈ 0.7 cues
per second: one per transition (`whoosh`/`paper`), marks (`marker`, `highlight`), stamps and the money props.

**Do / don't.**
- Camera always moving and gliding: build cameras with `camGlide` + `drift`; put the last key past the scene's end; fast
  pushes (≥ 3× zoom) get ≥ 0.6 s and a MotionBlur window. No parked frame, no whip-snap without blur.
- Never an empty frame: shelves, paper sheets and charts fill the frame edge to edge; a scene's first frame already has
  its world (labels may flip in, the set may not pop in from nothing). Mid-transition both halves are full scenes.
- No clipping ("tembus"): a pointing arm sweeps through space — check its whole path, not only the end pose (a hand
  rising from rest crossed the first chart bar in the first demo cut; bars now start right of the reach). Figures stand
  ON their ground line; coins/notes sit at `handAt(...)`; a held prop is drawn by the rig (`prop`), never a loose overlay.
- Unique `id` per `Engraved`/`TajukProfile`/`Part` in a scene (their hatch is clipPaths); copies in a loop get `${id}${i}`.
- Pass `screen` = the on-screen scale (`s × camera s`) so hatch spacing and contours stay engraving-fine when zoomed.
- Flat only: lifts are flat 13–15 % offsets, never blurred shadows; no vignette; red/yellow/teal blocks are solid.
- Type in the free side of the frame, away from the caption band (portrait: top band y 150–460; landscape: the side
  column the visual leaves free). Chip widths: give text ≥ 0.66 em per character (an uppercase chip clipped its "?").
- Charts: equal-height "before" state, then ONE bar moves; numbers are real or the chart says "ilustrasi"; source line.
- Facts: studies get author + year as a small source; uncertain anecdotes are KONON; no invented numbers.

**Performance.** Pure SVG + CSS transforms + clipPaths (no filters). The engraving rig is the heavy part (≈ 40 clipped
parts per figure); hatch paths are cached. The 8 s demo renders 480 frames in ≈ 50 s at half scale, concurrency 3 on a
laptop; MotionBlur windows multiply cost ×8, so keep them to transitions and fast pushes.

**Reference episode.** `references/examples/TAJUK_Kenapa-Harga-Rp9999.tsx` (68.6 s, "Kenapa harga selalu Rp9.999?"):
a minimarket shelf wall, push into the 9.999 label and the 10.000 flips in beside it → red slab: the shopper with one coin
in front of a giant "1" → the profile head reads the digits left to right ("efek digit kiri") → 9.999 big, the first 9
taped down → chart "harga asli vs kerasa" → a 2003 journal clipping, two engraved researchers, a catalog → the same dress
at $44/$49/$54 → sales chart, $49 shoots up → "Kenapa?" and promo 9 stamps → an old shop: cashier, register drawer, a hand
gets a red ✕ (KONON / belum pasti) → modern tag collage → back to the shopper, a hook and a heart in the brain → end card.

**Pitfalls for the agent.**
- Fonts: render `<StyleFonts />` once and call `useTajukFonts()` in the episode root (the demo does); without it the first
  frames can render in Georgia/Helvetica fallbacks.
- `cam(c)` defaults to the portrait centre (540, 960). In any landscape episode use `camOn(c, fr)` and
  `toScreen(c, p, fr.cx, fr.cy)`, or every world lands 420 px off.
- `TajukCaption` picks the NEWEST started page: when a page's 0.35 s hold overlaps the next page's start, picking the older
  page hides both and captions blink off for ~0.3 s on tight pages.
- `Engraved`/`TajukProfile` ids must be unique per scene; inside `<MotionBlur>` the duplicated ids are fine (local
  clipPaths, identical geometry per sample).
- `screen` prop: pass the real on-screen scale (`s × cam.s`); a too-small value makes heavy coarse hatching when zoomed.
- Pointing poses: animate the arm from rest to point BEFORE the target grows, or keep the target out of the arm's sweep
  (`handAt` gives the hand position at any time — check the sweep, not just the end pose).
- `PriceTag` `fold` 0 = hidden (returns null), so shelf labels flip in from nothing — the shelf itself must already be on
  screen at the scene's first frame.
- `ShelfSet`, `OldShopBack`/`ShopCounter` are wide worlds (x ≈ −1000…2100) authored for the portrait sheet; landscape
  framings need `s ≥ 0.65` to stay inside the painted area.
- `props.tsx` is the prototype's Roman-calendar kit (newspaper "BULAN DIRAMPOK", day-cell chart, map scrap): reusable
  pieces, but its default texts are that story's — pass your own words/labels.

#### Landscape 16:9 (v1.19) — TAJUK

Wide reference: `Look-TAJUK-Wide` (`src/styles/tajuk/demo.tsx`, 8 s).
- `const fr = useFrame()`; every scene camera goes through `camOn(c, fr)` (world `cx/cy` lands at 960/540) and
  `toScreen(c, p, fr.cx, fr.cy)`. `Svg`, the four transitions, `TajukCaption` and `TajukCastSheet` read the frame; `Paper` overfills any frame.
- Split every shot visual ≈ ⅔ + type ≈ ⅓ on the free side: the shelf keeps its framing (`s × 0.92`, the wall is wide);
  the giant "1" + shopper move to the right two thirds (camera `cx` ≈ 110–260) with "Bedanya cuma / 1 rupiah" + a chip at
  x 110 on the left; the profile head sits left (`cx + 251`, `s × 0.95`) with the digit row and the quote in the right
  column (x ≈ 1385); the chart widens (bars at 880/1120/1360, base 742, max 440) and gets a second researcher on the
  right; the 2003 stamp moves beside the title.
- Height is the limit: keep chart labels above the caption band (base ≤ 760, labels ≤ 830, source line ≈ 852 at the left).
- The reference episode is portrait only: port a scene by swapping `cam(c)` → `camOn(c, fr)`, re-placing screen titles
  with `fr.pick`, and moving stacked elements side by side.

**TAJUK vs neighbours.** TAJUK vs **ARSIP**: ARSIP is an investigation on a desk (case files, cork wall, red string, a
verdict stamp) about a past event; TAJUK is a magazine explainer of a present-day "why" built on evidence (a study, a
chart, a clipping) with engraved figures and colour blocks. TAJUK vs **KLIPING**: KLIPING is rumours, hoaxes and media
culture in a messy zine collage at 12 fps; TAJUK is calm, clean and credible (serif headlines, highlighter, source lines).
TAJUK vs **FLATLIFE**: a cartoon person acting out a habit for laughs → FLATLIFE; the same consumer-psychology topic told
through a study, a chart and "kata peneliti" → TAJUK. Big data tables / many units → GEOMETRIK or TITIK.
