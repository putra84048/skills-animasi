# Kreatorlab Motion Graphics — STYLES detail: looks-d.md

ORBIT, TAJUK, CUAN, KONGLO, BATIN (v1.19). Read the chosen look's section before building it.

---

## ORBIT — science-journey explainer (v1.19)

**Look.** The big YouTube science-explainer genre (one question answered as a journey across scales): one continuous camera
travels across scales — a room → a house → a town on a curved planet → a spinning globe → its orbit → a little planet —
and scenes change by camera moves and match-morphs, almost never by cuts. Deep saturated space backdrops with flat
nebula blobs and stars; outline-free vector objects with ONE hard shade crescent and one thin hard highlight crescent
(`crescent()`); round-headed people with dot eyes and a round nose; cute round **moon-bun critters** as mascots; small
chevron **pill titles** at top centre; icons inside **ringed circles** with tiny tags; clean data cards and bars.
Palette `RK`: space `#151347` / `#1C1A58` / `#24216B` / `#2E2B80`, ring `#3D3A98`, stars `#EDEBFF` / `#8F8AE0`; teal data world
`#0F4B58` / `#0B3B46` / `#136070`; plum dusk `#25123F` / `#331A55` / `#45236D`; accents magenta `#FF3D8B`, orange `#FF8A1F`,
cyan `#2EE0F0`, lime `#A6E22E`, yellow `#FFD23F` (active caption word), violet `#9B6CFF`, coral `#FF6B5E`, mint `#4EE3A8`,
sky `#4DA8FF`, amber `#FFB13B`, lilac `#C79BFF`; ink `#120F33`. Globe `GLOBE_COL`: sea `#3B6CFF`, land `#7FD13B`, sand
`#F0C75E`, ice `#F4F6FF`, night crescent `#1F2E9E`. `tone(hex, k)` makes the flat shade/highlight steps (shadows lean
indigo). **Flat colour only: no gradients, glows, bloom, blur or SVG filters** — the genre's glow is replaced by flat
highlight bands; `<MotionBlur t active render={(tt) => …} />` (render-prop) on fast camera moves only.

**Pick it when** a science or "how big / how fast / how old" question is best told by zooming across scales: Earth's
spin and orbit, why we don't feel it, gravity, time and calendars, light and distance, the size of things, a body or
nature process told as a journey, a history fact explained with science; any "kenapa kita nggak ngerasa…?",
"seberapa…?", "apa jadinya kalau…?" in physics/space/biology, told with a calm cast and cute critters.

**Type.** `'Orb Head'` = Outfit 700–800 (pills, tags, numbers, titles); `'Orb Text'` = Outfit 500–600 (captions, small
labels). `useOrbFonts()` holds the frame until both have loaded; `<StyleFonts />` registers the families.

**Cast and sets.**
- kit (`src/styles/orbit/kit.tsx`): `RK`, `HEAD`, `TEXT`, `useOrbFonts`; colour/geometry `tone`, `clamp01`, `crescent`
  (hard shading band), `blink`, `track` (+ `Key`, AE keyframe track with per-key easing / log channels), `popScale`
  (spring pop, optional exit), `sq` (squash pair); casting `OrbitLook` = `PersonLook | CritterLook`, `ORBIT_CAST`,
  `MONTHS` / `MONTH_NAMES` / `DAYS` / `monthCast(i)` (twelve month critters from one generator); rigs `Person` (3/4 view,
  `PersonPose`: `front`/`back` arms `{a, b}`, `mood`, `lookX/Y`, `tilt`, `lean`, `sit`, `knee`, `propRot`; `face` ±1,
  `sil` + `silColor` silhouette), `handPos()` (world point of a hand, for props held outside the rig), `Critter`
  (`CritterPose`), `Character` (one call for both kinds); type `Pill` (chevron section title, grows from a line, text
  rises in), `Tag` (rounded label, world or screen), `IconCircle` (ringed icon disc + tag; icons drawn in a 200-unit box),
  `Caption`; ambience `makeStars` / `Stars`, `Dust`; `OrbitCastSheet` (the lineup still, see casting).
- props (`./props`): `Planet`, `SpaceBlobs`, `RobberArm`, icons `IconScroll` `IconCrown` `IconCalendar` `IconPin`; early-Rome
  diorama `Slab` (floating-island cylinder), `Hut`, `Cypress`, `Fence`, `DuskSky`, `RomeIsland`; suspects set
  `RuinSkyline`, clue props `PageProp`, `MagnifierProp`, `HourglassProp`, `QBubbleProp`.
- sets (`./sets`): camera `Cam {x, y, s, r?, cx?, cy?}`, `camT`, `toS`, `framed`, `zoomCam` (zoom-about, log scale),
  `camPath`, `camDist`, `glide` + `GlideKey` (ONE continuous take through key poses: PCHIP speed curve, never parks or
  snaps), `drift` (slow screen-px float), `equivCam` (same view in another world — swap worlds mid-move), `lockCam`
  (ride a spinning planet); layers `Svg`, `Iris` (circular CSS reveal), `Slide`; space `SpaceBack` (`wheel` turns the star
  field = co-rotating camera), `Globe` (real orthographic lon/lat spin, `el` 15 → 90 = side → pole view, `tilt`, `equator`
  draw-on, `axis`, `spinArrow`, `pins`), `globePt`, `GLOBE_COL`, `Sun`, `OrbitPath`; little planet `RimGround`, `onRim`,
  `rimPt`, `LimbTown`, ground props `House`, `Palm`, `Tugu`, `Cloud`, `Boat`; rooms `RoomSet` (night living room,
  `streak`, `moon` slot, `ext`), `ROOM_FLOOR`, `Sofa`, `HouseShell` (dollhouse cut around a room, `ext`); flight `SkyBack`,
  `Airliner` (+ `PLANE`, cutaway `cut`, `morph` into a planet disc), `CabinSet` (+ `CABIN_FLOOR`), `Glass`; data
  `SpeedCard`, `countUp` (eases, ≤ 20 Hz, rests on the value), `fmtID` (1.670 / 99,7), `Arrow`, `Card`, `Badge`, `DotGrid`,
  `BathScale`, `BrakePedal`, `Speedo`, `JetIcon`.
- Casting: a person is a `PersonLook` (skin, hair + `hairStyle` short/bob/long/bun/curly/bald/buzz/spiky, `top` +
  `sleeve` + `pattern` batik/stripes/dots, `bottom` + `lower` pants/skirt/robe, `shoes`, `over` toga/labcoat/vest/cardigan,
  `headwear` laurel/peci/helm/hijab/cap/crest/hood + colours, `beard`, `mustache`, `glasses`, `blush`, `prop`
  staff/book/phone/magnifier/calendar/teh/bottle + `propHand`, `height`/`width`); a mascot is a `CritterLook` (`body`,
  `ears` round/pointy/antenna/bunny/sprout/none, `pattern` craters/spots/belly, `cheek`, `size`). Presets `ORBIT_CAST`:
  `raka` (stripes + teh), `siti` (hijab + phone), `budi` (batik + peci), `ilmuwan` (Dr. Rani, lab coat + magnifier),
  `tukang` (Pak Joko, helm + vest), `pelajar` (Dimas), `pramugari`, `penumpang` (Bu Wati), `warga1/2`, `prajurit`,
  `pendeta`, `romulus`, critters `bulan`, `februari`. **One `CAST` object at the top of the episode** (`hero:
  ORBIT_CAST.raka`, …); a prop change is a spread (`{...CAST.hero, prop: 'bottle'}`), never a new rig. Show the buyer the
  swappable cast with `<OrbitCastSheet />` (portrait 2 × 3, landscape one row of 6; `items` takes any lineup).

**World and camera.** Build ONE world and move one camera through it: `glide(t, keys)` between key poses (keys must all
differ — a "hold" is a slow push), wrapped in `drift()`; when the story needs a new world (room → globe, plane → planet),
keep the move going and swap worlds with `equivCam` so the screen is identical at the swap. Scales nest: the room lives
inside `HouseShell` drawn at 1/60 on the globe's top limb, so a pull-out is a single zoom. A planet that turns while the
camera rides it: `lockCam(base, cx, cy, rotation, w)` + `SpaceBack wheel={-cam.r}` (only the stars turn — "everything
moves together"). Pole view = `Globe el={90}`: the equator becomes the rim, `RimGround` + `onRim()` stand people, houses,
palms and boats on it (feet at rim + grass 12). Screen-space labels follow world points through `toS(cam, x, y)`.

**Signature moves.**
1. **Scale pull-out in one take**: sofa → dollhouse → town on the limb → spinning globe (MotionBlur only on the fast middle).
2. **Real globe spin**: axis tilt 23,4°, equator draw-on, a pin + tag, a `SpeedCard` counter easing to its number.
3. **Dive over the pole into a little planet**: `el` 15 → 90, the cast drops onto the rim with squash, props pop in a cascade.
4. **Ride the planet**: `lockCam` + wheeling stars + a ring arrow — everything turns together.
5. **Match-morph / push-through**: an airliner pushed into through its window (`cut`), its fuselage morphing into the
   planet (`morph`), `Iris` openings from a point ("?" dot → teal data world).
6. **Moon-bun critters** as playful accents (orbiting the globe, in the window, round the end card).

**Captions.** `<Caption t pages />`: Outfit 600 58 px white on a thin flat dark pill (`rgba(12,10,38,0.78)`), the active word
in yellow `#FFD23F` (from its start −0.03 s to the next word's start). Portrait top 1548; landscape top H − 196, side margins
160. Pages: `pagesFor(words, 4, 22)`. Pills: one per section, top centre (portrait y 176, landscape y 64), each leaves before
the next grows in.

**Labels.** None needed: the pill titles name the sections ("Rotasi Bumi", "Gravitasi"), tags name things in the picture.
A size or distance drawn bigger than real (a planet next to its Sun, a person on a 1.300 km planet) carries "tidak sesuai
skala"; a what-if (Earth brakes) is drawn as a cartoon "kalau…" beat, never as a prediction.

**Sound.** `npm run style-sfx -- orbit` → 12 one-shots: `whoosh` (dark filtered air), `pop`, `blip` (soft UI), `ping` (soft
bell), `swell` (rising air ~1 s), `spin` (rotating hum ~1,2 s), `land` (soft thump), `sparkle`, `pour` (water ~0,8 s),
`brake` (soft cartoon skid), `chime`, `dong` (final). `npm run style-score -- orbit …`: wondrous, curious science —
soft synth-marimba arps, warm pads, a light pulse, ~92 BPM, major/lydian; a lift on the big reveal, a dropout for a
whispered what-if, a warm ending. Budget ≈ 0,7 cues per second (the demo: 50 cues in 69 s): one per camera station
(whoosh/swell), number landing (ping), drop-in (land), payoff (chime); `brake` ≤ 2× a film.

**Do / don't (learned on the demo).**
- The camera is ALWAYS moving and every transition glides (glide + drift; PCHIP speed, no parked frames, no whip-snaps). A
  scene change is a camera move, a morph or an iris from a point — never a hard cut, never an empty frame mid-move.
- No clipping: feet on the rim/floor (`onRim(…, h + 12)`), held props drawn by the rig (`prop`, `propRot`, `handPos` for a
  pour stream), neighbours spaced so props never reach into each other (a raised magnifier next to a teh glass needs
  ≥ 11° on the little planet), critters orbit behind the globe on the far side (draw them before `Globe` when `sin(a) < 0`).
- Flat only: depth from the shade/highlight crescents, halos as two flat discs, nebula as flat blobs. Speed = streaks and
  arcs, never a glow.
- Counters tick ≤ 20 Hz (`countUp`) and rest exactly on the number; pins/tags pop with `popScale` and leave before the next
  label takes the spot; one pill at a time.
- Facts at scale stay honest: label exaggerated scale, use only checked numbers (Indonesian decimals: 1.670, 99,7 %).
- MotionBlur only around fast moves (pull-outs, flings) and keep the background inside the blurred render.

**Performance.** Pure SVG + CSS transforms, no filters; the 8 s demo renders in ~15 s at concurrency 3 on a laptop; the
68 s reference episode is comfortable. The globe densifies its coastlines once at module load; `glide` caches per key array
(declare keys as module constants, not inside a render).

**Reference episode.** `references/examples/ORBIT_Kita-Lagi-Ngebut.tsx` (69 s): a guy sipping teh on a sofa in Pontianak
("kamu lagi ngebut") → one pull-out through the dollhouse and the town to a spinning globe (axis, equator, Pontianak pin,
1.670 km/jam, beats a jet) → out to the Sun orbit (107.000 km/jam) → dive over the pole onto a little planet where his
what-if ghost is flung off → iris into a teal data world (constant speed vs braking, speed/time graph) → an airliner, push
through the window: the pour falls straight, all share one velocity → the fuselage morphs into the planet: house, sea and air
turn together → gravity arrows, a bathroom scale 99,7 %, 3 of 1.000 dots → whispered "kalau Bumi ngerem…": everything lurches,
he splats on the house wall → "Bumi nggak punya rem": back on his sofa on the calmly turning planet (end card).

**Pitfalls for the agent.**
- Apply `framed(cam, useFrame())` AFTER `glide`/`drift`/`lockCam`; `zoomCam`/`glide` drop `cx/cy`, so a wide pose framed
  earlier snaps back to 540/960.
- `glide` caches by the keys ARRAY: declare key arrays once (module level or a memo), not inside a render; all keys must differ.
- Tiny scale factors in transforms need precision: `scale(${(1/60).toFixed(2)})` is 0.02, 20 % off (the reference episode
  carries this rounding and its room cameras were framed on it; the demo uses `.toFixed(6)`).
- The little-planet units of the reference episode (planet centre 540/1640, R 640, people `s 0.42`) can be mapped onto any
  globe with one group `translate(globe) scale(r / 640) translate(-540, -1640)` — the demo does this so the dive is one world.
- Person rigs on a planet stand radially (they lean out with the rim): leave ≥ 10° between neighbours and keep the outer
  ones ≤ ±21° in portrait (their heads swing out toward the frame edge).
- The `Airliner` cutaway uses clipPath ids: give each MotionBlur sample its own `idKey` (the episode derives it from t).
- `Globe` pins and tags: check `globePt(...)[2] > 0` (facing us) before popping a screen tag; spin `lon0` with one
  continuous function (integrate a rate profile) so the land never jumps when `el` changes.
- ORBIT's never-still picture comes from its own camera (`glide` + `drift`), not from `lib/halus`; the `"halus"` switch in
  project.json does not change it.
- Fonts: render `<StyleFonts />` once and gate with `useOrbFonts()` so the first frames never use a fallback font.

#### Landscape 16:9 (v1.19) — ORBIT

Wide reference: `Look-ORBIT-Wide` (`src/styles/orbit/demo.tsx`, 8 s).

- One world, one take, as in portrait: `const fr = useFrame()`; build the pose with `glide` / `drift` / `lockCam`, then apply
  `framed(cam, fr)` LAST (glide and zoomCam return plain poses without cx/cy). The wide frame sees ≈ 1,8× the width and
  0,56× the height at the same `s`, so re-frame by height and give each station its own wide keys (the demo keeps
  `camKeys(wide)` side by side).
- `Svg`, `SpaceBack` (own wide star/blob field), `SkyBack`, `Slide`, `Pill` (top centre y 64), `Caption` (H − 196) and
  `Dust` read the frame. `RoomSet ext={560}` + `HouseShell ext={560}` widen the living room (bookshelf left, door + poster
  right) so the room fills 16:9 at ≈ 0,95 room scale; `LimbTown skip` grows to ≈ 4,7° so the town clears the wider house.
- Globe stations: the globe in the left two thirds, the `SpeedCard` in the right column (x ≈ 1440, w ≈ 740) — truck the
  camera sideways when the card arrives; keep orbiting critters on a smaller ellipse so they never touch the card.
- Little planet: frame it wider (s ≈ 2,7 vs 2,55 portrait, rim top at y ≈ 675) so the side slopes carry the house, palms,
  tugu and boat; a ring arrow at rim + 360 (vs + 420) clears the pill; clouds sit lower/at the sides.
- `OrbitCastSheet` switches to one row of 6. The reference episode is portrait-only; port a scene by giving its cameras
  wide keys + `framed()` and re-placing cards/tags with `fr.pick`.

**ORBIT vs neighbours.** ORBIT vs **SEMESTA**: an astronomy topic told as an illustrated sky picture book (eclipses, phases,
seasons seen from a village, a sky myth then science) → SEMESTA; a "how fast / how big / why don't we feel it" science
question told by one camera zooming across scales with a cast standing on a little planet → ORBIT. Both use Outfit — never
mix their kits.

---


---

## TAJUK — editorial explainer with engraved cut-outs (v1.19)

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

**Do / don't (learned on the demo + port).**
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
- `TajukCaption` fix in this port: it used to pick the OLDER page when the previous page's 0.35 s hold overlapped the next
  page's start and then hid both (captions blinked off for ~0.3 s on tight pages). It now picks the newest started page.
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


---

## CUAN — deadpan finance cartoon (v1.19)

> **Framing rule (buyer tests showed half-white frames).** White is the canvas, not the content: the hero mascot stands
> ≥ 45 % of frame height (close-ups 70–90 %), a scene always has a ground line + a set piece (cart, stall, island, desk, bank)
> and the hand-lettered title lives in the top third as a BIG slam (≥ 90 px), so the top half is never empty. A chart is
> drawn large (≥ 70 % of the width) with the mascot beside it, not small in the middle. Check every still: if more than
> ~40 % of the safe area is bare white, push in or add the set.

**Look.** The stickman-finance / "Primate-Economics" YouTube genre made ours: a pure WHITE page, fat black marker outlines
(slightly wobbly, like a fat brush in a paint app) around flat fills, a big deadpan mascot with tiny dot eyes and a flat line
mouth — our own capybara **Kapi**, never an ape — and dumb literal props (a gorengan cart with a flip price board, coin
stacks, rupiah bills with only "Rp" on them, a giant iron printing press, celengan ayam, a fight dust-cloud). Hand-lettered
marker caps for every title and label; thick green/red marker chart lines. Comedy timing: a wide, still-ish staging →
HARD CUT to a deadpan close-up with a slow push → back out. Palette `CU`: page `#FFFFFF`, ink `#161616`, gold `#F6C431`
(dark `#D99D17`, light `#FFDD63`), money green `#27AE4A` (dark `#1C8236`), alarm red `#E0392D`, grey `#EEEEEE`, grey line
`#CFCFCF`, ground shadow `#EBEBEB`, cream `#F6F1E5` (dark `#E2D7BF`), wood `#C9945A`, silhouette `#2C2C2C`; island set: sea
`#CDEBF7` / waves `#9ED4EC`, sand `#F3D79A` / band `#DDB66E`; gorengan fry `#E3A33C` / `#B9741F` / `#F3C766`. **Flat colour
only: no gradients, glows, blur, bloom, vignettes, SVG filters**; depth = one darker flat patch (snout, sand band), outlines
and the flat ground-shadow ellipse. Every wobbly outline is seeded once and cached (`wob`, `wEll`, `wLine`, `wRect`) — it
never boils. Mock-epic "rays" are flat pale wedges, never light.

**Pick it when** the script explains money with a deadpan joke: everyday economics (why prices rise, inflation, interest,
debt, saving, "uangnya ke mana?"), a toy economy (an island, a village, ten people and ten coconuts), a money myth vs what
really happens, business/side-hustle logic told with a mascot, "kenapa harga X naik terus?". Signals: `harga`, `naik`,
`uang`, `koin`, `cetak uang`, `inflasi`, `bunga`, `utang`, `nabung`, `gaji`, `untung/rugi`, `bayangin sebuah pulau…`,
deadpan/sarcastic phrasing ("Selamat, kamu baru saja…").

**Type.** `'Cuan Hand'` = Kalam Bold (all hand-lettered caps: titles, labels, numbers, price boards, captions);
`'Cuan Text'` = Nunito 800 only for tiny sub-lines (cast sheet roles). `HAND` / `TEXT` constants; `<StyleFonts />` registers
both (the kit has no font gate; render `<StyleFonts />` once, as LookDemo and the episode do).

**Cast and sets.**
- kit (`src/styles/cuan/kit.tsx`): `CU`, `HAND`, `TEXT`, `LW` (7 px marker), `clamp01`, `Pt`; seeded geometry `wob(key, pts)`,
  `wEll`, `wLine`, `wRect`, `drawOn(q)`, `drawSeg(a, b)`, `blinkAt(t, seed)`; the one rig `Critter {look, pose, t, x, y, s, dir,
  seed, shadow}` (feet at x/y, ≈ 540 px tall at s 1); `CuanPose` = `handL/handR` targets (IK, character space: feet 0,0, up −y)
  + `bendL/bendR`, `head`, `lean`, `sit`, `eyes` open|half|closed, `gaze`, `mouth` datar|cemberut|senyum|o, `squash`,
  `silhouette`, `placard` (held sign), `tag` (chest label), `prop` (false hides the Look's hand prop), `blink`, `breathe`,
  `sweat` 0–1 (drop slides down the brow), `holdL/holdR` (any node drawn in the hand, under the fingers), `walk` (cycle phase);
  money `Coin`, `Bill`, `CoinStack` (`rise`, `topDrop`, `topSquash`), `CoinPile` (throne mound), `Column`, `ThiefArm`; type
  `Letters` (hand-lettered, written on glyph by glyph: `at`, `rate`, `out`, `halo`, `first`), `Slam` (big → 1 + squash +
  impact ticks), `Arrow` (drawn on), `QMark`, `Sparkle` (4-point ✦), `MarkerLine` (thick marker line, drawn on); `Caption`;
  `CuanCastSheet` + `CUAN_SHEET` / `CastSheetEntry` (lineup still, portrait 3×2, landscape one row).
- sets (`./sets`): camera `Cam {x, y, s, cx?, cy?}`, `CamKey {at, c, e?, cut?}`, `track(t, keys)` (PCHIP spline through the
  keys, scale in log space; `cut: true` starts a new shot = hard cut), `framed(cam, useFrame())`, `camView(cam, t, drift)`
  (SVG transform + slow handheld drift), `toScreen`, `mixP`, `keyed` / `keyedN` (eased keyframes), `pchip`, `CAM_EASE`;
  frame `Page` (frame-size SVG with the white page INSIDE it, so MotionBlur averages correctly), `Shot` (whip-glide offset);
  food `Gorengan` (bakwan|tempe|pisang|tahu), `Spatula`, `PriceBoard` (flip a → b), `Gerobak` (cart: glass case, wok with
  bubbles + steam, money tin, `board` slot), `MoneyTin`, `CoinFace` (coin with a deadpan face + sweat); island `Sea`,
  `IslandLand`, `Coconut` (optional face), `CoconutPile`, `Palm`, `Stall` (warung + striped awning + sign slot), `Hut`;
  money machines `PrintPress` (`plate`, `wheel`, `lever`, `cover` cloth flies off), `CoinHeap`, `CoinArc` (spinning coin on a
  ballistic arc, ≤ 1.4 turns/s); comedy `Scramble` (fight cloud with fists/feet/stars poking out), `ThinkBubble`, `Ribbon`,
  `Confetti`, `Poof`, `Mark` (! ? ✓ ↑ =), `StampBox`, `Rays`; data `Calendar`, `PriceTag`, `Bomb` (lit/defused), `Flag`
  (merah-putih), `Axes`, `Popper`, `Pointer`; party `Bunting`, `Balloon`.
- casting: `CuanLook` = `species` kapibara|kucing|beruang|ayam|manusia, `fur`/`furDark` (+ `belly`, `muzzle`), `eyes`
  titik|ngantuk|bulat, `hair` + `hairColor` (manusia), `build`, `outfit` none|kaos|kemeja|jas|batik|toga + `outfitColor`/
  `outfitDark`/`pants`, `headwear` none|laurel|caping|peci|topiTinggi|helm|kerudung|daun|pesta + `hatColor`, `glasses`, `tie`,
  `goldChain`, `shades`, `cloak`, `apron`, `prop` none|koper|uang|koin|tongkat|celengan. Presets `CUAN_CAST`: `kapi` (default
  mascot), `juragan`, `petani`, `buSiti`, `mangOjol` (kucing), `ayamJago`, `akuntan` (beruang madu), `romulus`,
  `tukangGorengan`, `kepalaPulau`, `bankir`, `warga`, `ibuWarung`. `kaya(look)` = the same character "suddenly rich"
  (shades + gold chain) — the casting-swap gag. Declare the whole cast in ONE `CAST` object at the top of the episode;
  changing a character = changing its line; crowds = one base look with `{...base, outfitColor}` variations. Pose is
  separate from look: any casting plays any pose. Show the buyer the swap with `<CuanCastSheet cast={[…]} />` as a still.

**World and camera.** One SVG world per set inside `<Page>`; the camera is `camView(framed(track(t, KEYS), fr), t)`: keys
are glided through by a monotone spline (no stop at each key), plus a slow handheld drift — the picture never parks. Hard
cuts are `cut: true` keys landing between two frames (`Math.round(s * 60) / 60 - 1/120`). Changing place = two `Page`s side
by side in `Shot`s gliding by ±W (sideways) or ±H (up/down) under `MotionBlur` (both sets on one white canvas, never an
empty mid-frame). Screen-space titles live in the `Page` after the camera group.

**Signature moves.**
1. **Deadpan close-up**: wide staging → HARD CUT (`cut: true`) to a big face with dot eyes half-lidded, slow push in.
2. **Price-board flip** (`PriceBoard flip`) + a marker circle drawn round the number (`wEll` + `drawOn`) + `×2` `Slam`.
3. **Prop slam-in with squash** (`Slam`), coin stacks that rise/grow (`CoinStack rise`), coins spewing on arcs into a heap
   with a counter that ticks ≤ 20 Hz (`CoinArc`, `CoinHeap`).
4. **Casting-swap gag**: a `Poof` and the crowd turns `kaya()` (shades + gold chains); limb reach with anticipation
   (`ae.antic` on `handR`), a jump-and-hang on a lever (`PrintPress`).
5. **Marker chart**: `Axes` + a thick red `MarkerLine` that creeps, then shoots off the top of the frame while the mascot
   looks up, deadpan; hand-lettered "INFLASI*" + "*salah satu penyebab".

**Captions.** `<Caption t pages />`: Kalam 70 px, black with a 14 px white halo (readable over fur and props), active word
green `#1C8236` + a green marker underline drawing on (from its start −0.03 s to the next word). Portrait top 1585 (x 64–
1016); landscape top 880, one line across x 240–1680. Pages: `pagesFor(words, 4, 22)`.

**Labels and disclaimers.** Hand-lettered, written on with `Letters`, punched with `Slam`, pointed with `Arrow`. Money
pieces carry "ILUSTRASI · BUKAN SARAN KEUANGAN" (or the deadpan asterisk "*salah satu penyebab" when a cause is
simplified); toy-economy numbers (10 coconuts, Rp1.000 → Rp2.000) are illustrations; real numbers go through the accuracy
gate (e.g. Indonesia 1966 inflation > 600 %, BI ≈ 635 %).

**Sound.** `npm run style-sfx -- cuan` → 15 one-shots: `pop`, `thud` (soft heavy land), `boing`, `whoosh` (dark air),
`coin` (single clink), `coins` (pile cascade ~0.8 s), `press` (printing ka-chunk ×2 ~1.2 s), `sizzle` (frying oil ~1 s),
`scramble` (cartoon scuffle ~0.8 s), `gulp`, `drip` (sweat plink), `sting` (deadpan comic sting: two low dry notes),
`slam`, `ding`, `dong` (end). `npm run style-score -- cuan …`: deadpan quirky, 96 BPM — dry plucks, tuba/bassoon oom-pah
bass, woodblock, comic stop-time pauses (`"tag": "stop"`), a mock-epic bit on the big reveal (`"tag": "epic"`), a serious
minor dip for a sobering fact, a sly last button; bed level 0.62 (it is ~5 LU quieter than the others). Budget ≈ 0.75 cues/s
(the demo: 52 cues in 69 s): `sting` on each deadpan cut, `slam` on each slammed word, `coin(s)` on money moments.

**Do / don't (learned on the demo).**
- Camera always moving and always gliding: build every shot with `track` keys (PCHIP) + `camView` drift; no parked frame,
  no whip-snap — fast travel is a `Shot` glide under `MotionBlur` (window spans the whole glide, never switched on mid-move).
- Never an empty frame, including mid-glide: a vertical glide where the camera goes UP shows the new set's ground first
  (`<Shot oy={H * q}>A</Shot><Shot oy={-H * (1 - q)}>B</Shot>`); start a new set's line-work drawing during the glide.
- No clipping ("tembus"): feet on the ground line, held things via `holdL/holdR` (drawn under the fingers), rows of people
  layered back to front; a character that jumps onto something computes its hands from the target (see the press chief).
- Wobble is seeded and cached — never call `rnd` with `t` inside a path, never re-randomise per frame (that boils/flickers).
- Coins spin ≤ 1.4 turns/s, counters tick ≤ 20 Hz, blinks are 0.11 s lids; no strobing, no one-frame flashes.
- Titles in the top band (portrait y 200–520) away from the caption band; a new title only after the previous `out`.
- `CuanPose.prop` defaults to the Look's hand prop: set `prop: false` (or use `holdR`) when the hand holds something else.
- Real rupiah notes are never drawn: `Bill` and `Coin` only show "Rp" (+ a number on a board/tag).

**Reference episode.** `references/examples/CUAN_Kenapa-Harga-Gorengan-Naik.tsx` (70 s, "Kenapa harga gorengan naik
terus?"): the cart board flips Rp1.000 → Rp2.000 → deadpan close-up, the coin in Kapi's hand shrinks → a tiny island:
10 kapibara, 10 kelapa, 10 koin, "1 kelapa = 1 koin. ADIL." → the chief pulls the cloth off a giant press, hangs on its
lever, coins spew (10 → 20) → hard cut to ten deadpan coconuts ("TETAP 10.") → everyone turns kaya, fight cloud → the seller
thinks, the board says 1 kelapa = 2 koin → "SELAMAT! INFLASI*" with a party popper → marker diagram (uang ↑, barang =, harga ↑)
→ serious 1966 beat: a red line shoots off the top, 600%+ → bank sentral walks inflation on a leash ("bukan meledak") →
back at the cart: the sweating seller, "SERAKAH?" crossed out, the money tin overflows → end card.

**Pitfalls for the agent.**
- Every camera goes through `framed(…, useFrame())` or the wide render is off-centre (the kit's default centre is 540/960).
- `Page` draws its own white background INSIDE the SVG: keep it (MotionBlur averages the rendered copies; a background
  outside the blurred layer makes motion-blurred frames translucent).
- `track` keys: within a shot the spline never stops at a key; to hold, give two keys with nearly the same pose; to cut,
  `cut: true` (land it between frames with the `half()` trick).
- A vertical glide must reveal content in its incoming half (the new set's ground/character), else the mid-glide frame is
  half empty — the demo's first version had a white half there.
- `Letters` writes glyphs at `rate` s each: long lines need a small rate (0.012–0.02) or they are still writing when the next
  beat lands; titles that replace each other in one spot need `out` before the next `at` (overlap = garbled "SEDULU").
- Counters must tick ≤ 20 Hz: spew coins at ≥ 0.05 s apart.
- Critter clipPath ids are shared per species/build (identical defs, safe); custom one-off clipPaths inside a set need
  unique ids if their geometry differs.
- The kit has no project.json `halus` switch: the gliding camera + handheld drift is built in (HALUS by construction).
- Cast-sheet still: register `CuanCastSheet` as a 1-frame composition (portrait 1080×1920 or landscape 1920×1080).

#### Landscape 16:9 (v1.19) — CUAN

Wide reference: `Look-CUAN-Wide` (`src/styles/cuan/demo.tsx`, 8 s).

- `const fr = useFrame()`; wrap every camera: `framed(track(t, KEYS[fr.pick('p', 'w')]), fr)` → the same world pose lands at
  960/540; keep a separate key list per format (the wide frame sees ≈ 1.8× the width and 0.56× the height at the same `s`).
- Compose the visual in the left two thirds and put hand-lettered titles in a right-hand column (x ≈ 1420–1600):
  cart shot `s ≈ 1.06` with the ground at screen y ≈ 860 (caption below it); the deadpan close-up puts the face RIGHT of
  centre and the labels in the white space on the left (`s ≈ 1.6–1.85`); a wide island shows press, chief and crowd in one
  shot (`s ≈ 1.0`), then glides to the crowd (`s ≈ 1.3`); the chart puts mascot + axes left and stacks
  "UANG ↑ / BARANG = / HARGA ↑" rows in the right column. A tall mascot gets a smaller `s` in 16:9 (`fr.pick(1.35, 1.1)`).
- `Page`, `Shot`, `Caption` and `CuanCastSheet` read the frame; glides use ±`fr.W` / ±`fr.H`; `toScreen` keeps `cx/cy`, so
  marker circles and arrows aimed at world points stay right.
- Counters and small titles that sat at a portrait corner move with `fr.pick` to a clear spot (not over palms/sun).
- The reference episode is portrait-only; port a scene by splitting its camera keys per format and re-placing titles.

**CUAN vs neighbours.** CUAN vs **GEOMETRIK**: when a few big numbers compared on a Swiss grid carry the idea (rule of 72,
percentages) → GEOMETRIK; when a mascot and a toy economy act the money idea out with deadpan jokes → CUAN. CUAN vs
**FLATLIFE**: consumer psychology and everyday habits acted by a person with props → FLATLIFE; money mechanics (prices,
inflation, printing money, interest) with a deadpan animal mascot on white → CUAN. CUAN vs **TAJUK**: a "why" proven with
studies, clippings and a source line → TAJUK; the same "why" told as a cartoon thought-experiment → CUAN.


---

## KONGLO — 2D business / empire documentary (v1.19)

> The ready-made sets (`HarbourNL`, `CouncilRoom`, `Office`, `MapDunia`) are 17th–18th-century trading-company sets. A modern
> company story (factories, labs, phones, stock tickers) keeps the look — ink outline, cel bands, golden/dusk/night `Tone`,
> parallax Ken Burns, title slams — but draws its own props from the same parts (`GableHouse`-style flat shapes, `Cam`,
> `layer`, `Tone`, `SlamTitle`, `SerifLine`, `Kicker`). Never leave a VOC flag or plaque in a non-VOC story.

**Look.** The "how X built an empire" documentary short (business-history genre): ink-outlined, cel-shaded
graphic-novel illustration at golden hour — dense period environments (a Dutch harbour with East-Indiamen, a company
council room, a night office, spice markets, a fort, a parchment world map), realistic-proportion period people (~7.3
heads) who breathe, blink, sway and walk, and big condensed-caps title slams with a serif accent. Depth = hard shade
bands tinted teal-navy (`shade()`), 3–8 px ink outlines and multi-layer parallax — never a gradient. Palette `J`: ink
`#2A1C15`, sky bands `#E3955F` `#ECA86D` `#F3BD82` `#F8D29B` `#FBE3B5`, sun `#FFF1CF`, cloud `#F8D7A3`/`#E6AD7B`, stone
`#EFD6A7`, ochre ground `#CF9B5F`, terracotta `#B9593A`, sea `#5F8F8B`/deep `#47727A`/lite `#82ABA1`, teal `#2F4B57`,
wood `#8C5B35`, parchment `#ECD4A1` (ink `#5B3E26`), red `#B3352B`, amber `#F2A83A` (the spoken caption word, accent
titles), cream `#FFF6E5` (titles), gold `#D9A53E`. Moods (`MOOD`): `emas` (golden), `senja` (dusk: flat multiply grade
`#C7A2B4`), `malam` (night: `#6C78A6`) — the grade is one flat `<Tone>` rect with multiply; lights (windows, lanterns,
candles, moon) are drawn AFTER it on a `lit` layer. **Flat colour only: no gradients, glows, blur or light pools**; a
candle "halo" is a hard flat disc.

**Pick it when** the story is how a company, brand, fortune or trade empire rose and/or fell: business history, "kok
bisa perusahaan X bangkrut/kaya?", monopolies, trading companies and colonial commerce, merchants and tycoons, old
markets and trade routes, an economic idea told through a historical company (shares, debt, corruption, monopoly).
Real companies and people are told with generic period figures — no portraits/likenesses, no modern logos.

**Type.** `'Kgl Head'` = Bebas Neue (big condensed caps titles), `'Kgl Serif'` = DM Serif Display (serif accent line,
map place names, documents), `'Kgl Text'` = Barlow Condensed 600/800 (captions, kickers, tags). `<StyleFonts />`
registers them; `useKglFonts()` (kit) holds the frame until all three have loaded — call it in the episode root.

**Cast and sets.**
- kit (`src/styles/konglo/kit.tsx`): palette `J`, fonts `HEADF`/`SERIF`/`TEXTF`, colour `mixc`/`shade` (cel shadow
  toward teal-navy)/`lite`, `clamp01`, `clamp`, `V2`; camera `Cam {x, y, s, cx?, cy?, px?, py?}`, `layer(cam, depth)`
  (parallax Ken-Burns transform: depth 0 sky … 1 subject … >1 foreground), `framed(cam, useFrame(), px, py)`
  (landscape), `layerPt(cam, depth, wx, wy)` (screen point of a world point); the rig `Person` + `KongloLook` +
  `KONGLO_CAST` + `JPose` + `blinkAt`; costume unions `Hair`, `Facial`, `Headwear`, `Garment`, `Lower`, `HandProp`,
  `Carry`, `SKINS`; titles `SlamTitle` (letter-by-letter slam, `ats`/`colors` per letter, `out`), `SerifLine` (clip
  wipe), `Kicker` (letter-spaced caps on a flat red/teal band) — all three centre in the full frame or in a column
  `x` + `w`; `Caption`; `KongloCastSheet`; `useKglFonts`.
- props (`./props`) — sky, sea and the classical/generic set: `SkyBands` (3–5 flat bands), `Sun`, `Moon`, `Cloud`,
  `Ridge`, `Temple`, `Insula`, `Aqueduct`, `Pine`, `Cypress`, `Water` (flat bands + drifting glints, `sunX` glint
  path), `Ship` (Roman), `Crane`, `Amphora`, `Crate`, `Sack`, `Smoke`, `Birds`, `Hut`, `Palisade`, `NumBoard`,
  `Taberna` (market stall with goods), `geo` + `ROMA` + `MapItalia`, `Compass`.
- sets (`./sets`) — the trading-company era: mood `MoodKey`/`MOOD`/`Tone`; `FLAG` + `Flag` (waving striped cloth,
  plain lettering) + `Pole`; `GableHouse` (Dutch stepped/neck/spout gables, lit windows), `ChurchTower`, `Windmill`;
  ships `Indiaman` (three-master, `flag`, `sails` set|furled, `gunOut`, `roll`, lit layer) and `Sloop`; `Barrel`,
  `Coin`, `CoinFace` (spin), `CoinStack` (grow), `Chest` (open/full), `Quill`, `Candle` (lit layer + flat halo disc),
  `Lantern`, `Cannon` (recoil) + `Puff` (flat smoke) + `Flash` + `Splash`; `Palm`, `Fort`; spices `Tampah`, `Pala`,
  `Cengkih`, `Lada`; documents `Ledger`, `WaxSeal`, `Charter` (tear 0..1 splits it), `InkStamp` (press/mark),
  `Plaque` (VOC-type shield, `crack` 0..1); maps `geoW`/`WK` + `MapDunia` (Mercator, Africa → Japan, `hi` islands) +
  `MapFrame` + `Route` (draws on 0..1) + `alongPts` (ride a route) + `Place` (pin + serif name), `geoNL` + `MapNL`
  (Low Countries); full sets with slots: `HarbourNL` (`far`/`mid`/`quay`/`fg`/`lit`/`water`, `mood`, `sunX`),
  `CouncilRoom` (`people`/`onTable`/`fg`/`lit`, `crack`, `swing`, `plaque`), `Office` (`back`/`mid`/`desk`/`fg`/`lit`,
  `winX`); `Chandelier`, `Globe`, `FullMoon`, `Tag` (ink label band with a leader line).
- **Casting.** `KongloLook` describes everything visual: `face` (oval|kotak|bulat|panjang), `skin` (`SKINS`), `hair` +
  `hairColor`, `facial` (kumis|jenggot|janggut|brewok) + colour, `brows`, `headwear` (laurel, kopiah, fez, turban,
  bowler, kerudung, caping, helm, hoed, morion, tricorn, blangkon) + colour/trim/`plume`, `garment` (toga, tunik, jas,
  beskap, kurta, kemeja, kebaya, wambuis) + colour/trim/inner/tie, `collar` (ruff|kerah), `lower` (celana, kain, kaki,
  pof) + `batik`, `stocking`, `sash`, `chain`, `watchChain`, `cloak`, `glasses`, `scarf`, `brooch`, `shoes`, `prop`
  (tongkat cane|staff|lituus, gulungan, senapan) and `carry` (koper, buku, keranjang, karung, peti), `build`, `height`.
  `KONGLO_CAST` presets: Roman `romulus`, `saudagarRoma`, `wargaA`–`wargaE`; everyday/eras `saudagar`, `juraganPabrik`,
  `ceo`, `buruh`, `pedagangPasar`, `kuliJawa`, `rajaLokal`; trading company `direktur`, `koopman`, `burgerA`–`burgerD`,
  `serdadu`, `klerk`, `pejabat`, `pejabatNegara`. Declare the episode's whole cast in ONE object at the top
  (`const CAST = {director: KONGLO_CAST.direktur, clerk2: {...KONGLO_CAST.klerk, hair: 'keriting'}}`) — changing a
  character is changing that line. Pose is separate (`JPose`: `armF/elbowF/armB/elbowB` FK, `handF/handB` IK grip
  targets in rig units — the fist lands exactly there, `walk` phase, `lean`, `head`, `look`, `turn`, `mouth`
  diam|senyum|buka|cemberut, `brow` datar|naik|marah|sedih, `staffLift`, `wind`, `idle`). `<KongloCastSheet />`
  renders the lineup (default six eras; `keys` or `looks` to show your own cast) in portrait 2×3 or landscape 1×6 —
  show it when the buyer asks who the characters are or wants to swap them.

**World and camera.** Every set is authored on the 1080×1920 sheet in parallax layers; the camera is a slow
Ken-Burns `Cam {x, y, s}` eased across the whole shot (`kb(t, shot, from, to)` in the demo: `ae.ease` from shot-in
−0.4 s to shot-out +0.4 s), so it never parks and never snaps. `layer(cam, depth)` scales each layer by
`s^(0.3 + 0.7·depth)` and offsets it by `x·depth` — sky barely moves, quay and foreground slide. People stand in the set
slots at rig scale `s 0.35–0.4` (quay crowd) to `0.6–0.66` (council room), feet on the slot's ground line. Shots change
by **cross-dissolve while both cameras keep moving** (≈ 0.3 s); the outgoing titles clear first (−0.16 s → +0.12 s).
`<MotionBlur active={within(t, windows)}>` (from `../motion`) only around fast pans/whips (map pans, a push-in).
~9 shot changes a minute: each shot lives 3–6 s with continuous development.

**Signature moves.**
1. **Parallax Ken Burns** over a rich golden-hour set (ships bob, flags wave, smoke drifts, glints move, the crowd idles,
   a docker walks through).
2. **Documentary title stack**: serif accent line wipes in ("Kisah", "di Belanda") → condensed caps slam letter by letter
   (`SlamTitle`, scale-down + overshoot, staggered, per-letter word timing via `ats`) → an accent word in amber; a
   `Kicker` band for the label ("JALUR DAGANG", "VOC RESMI").
3. **Parchment map**: routes draw on (`Route` q), little `Indiaman`s ride them (`alongPts`), pins + serif place names
   pop on their word, the camera glides between continents.
4. **Mood shift** golden → dusk → night with the flat `Tone` grade and a lit layer — the story's turn (rise → fall).
5. **Impacts in the set**: the plaque cracks with a jolt and falling dust, `InkStamp` DIBUBARKAN, `Charter` tears,
   coins spill / a coin tower topples, a cannon puffs gold.

**Captions.** `<Caption t pages />`: Barlow Condensed 800 caps, cream with a hard ink edge and hard 5 px drop; the
spoken word turns amber (frame-exact); words rise in staggered. Portrait top 1580, 84 px (the episode uses 1584/80);
landscape top H − 190, 70 px, side margins 240. Pages `pagesFor(words, 3, 18)` with one-short-word pages merged.

**Labels / disclaimers.** Historic marks only as plain lettering ("VOC" on a plaque/flag/seal — no modern logos), generic
period figures (no portraits), unproven anecdotes told with "konon"; a story that turns into money advice carries
"ILUSTRASI · BUKAN SARAN KEUANGAN". Dates/figures shown as titles must be the checked facts.

**Sound.** `npm run style-sfx -- konglo` → `wave`, `creak`, `drum`, `boom`, `scroll`, `quill`, `coins`, `cannon`,
`crack`, `sink`, `stamp`, `whoosh`, `riser`, `dong`. Score: cinematic documentary (warm string-like pads, plucked
lute-like ostinato, frame drum, ~84 BPM) — grand rise for the empire, a turn into darker minor and slower at the fall,
low hits on the key dates, a somber resolved ending. Budget ≈ 0.7 cues/s (the demo: 55 cues in 78 s): a `drum` on each
title slam, `whoosh` on pans, `coins`/`stamp`/`crack`/`cannon` on their impacts, `dong` once at the end.

**Do / don't.**
- Camera always moving and gliding: one eased Ken-Burns move per shot (no parked frames, no snaps); dissolves overlap
  two moving cameras. Never a hard cut to an emptier frame, never an empty frame: every shot is a full set with people.
- No clipping: people stand ON the slot's ground (feet at the slot y), behind the table skirt in the council room, held
  things through IK (`handF` = the object's grip point via the episode's `toRig`/`rigPt` helpers), carried goods via
  `carry`. Each Person needs a unique `id` (its face is a clipPath).
- Titles live in the top band (portrait y 130–600) and leave before the next shot's titles land; keep them off faces.
- Flat only: dusk/night = `Tone` multiply + lit layer; smoke, flames, splashes are flat shapes; no glow around lights.
- `Tone` multiplies everything drawn before it in the same SVG: draw lights, the moon and lit windows after it.
- Keep sets rich (the "rich elements" level): ships, crowd, props on the table, birds, smoke — but leave the title band
  readable (titles have a hard ink edge + drop, so they sit on sky/skyline fine).
- The VOC plaque/flag lettering is generic and plain; never imitate a modern company's identity.

**Reference episode.** `references/examples/KONGLO_VOC-Bangkrut.tsx` (78 s, "Perusahaan Terkuat yang Bangkrut
Gara-Gara Pegawainya"): golden Dutch harbour cold open → a coin tower topples (bangkrut / korupsi) → council room,
20 Maret 1602 → table map where six kongsi flags merge into one VOC flag → share register (6,4 juta gulden) + the
shareholder queue → spice still-life (pala, cengkih, lada) → voyage, prices multiply → the director on deck → soldiers
and a treaty in one pan → broadside → map zoom to Java (1619) → Batavia builds up → two centuries of routes Afrika →
Jepang → DUSK: the council room cracks → night smuggling, the official's chest, a cannon firing gold, the debt tower →
V·O·C = Vergaan Onder Corruptie over a sinking ship → 31 Desember 1799 DIBUBARKAN, charter torn → company flag down,
state flag up → the lone clerk by candle, end card.

**Pitfalls for the agent.**
- **Do not import ./props or ./sets from kit.tsx** (props/sets read `J` from the kit at module load → a circular import
  crashes with a TDZ error). That is why `KongloCastSheet` draws its own small backdrop.
- `layer()`'s `cam.x/cam.y` are a screen offset scaled by depth, not a world position; aim the shot with `px/py` via
  `framed()` (landscape) or by placing the set/people (portrait pivot is 540/960). Big `y` offsets separate the
  parallax layers (water slides over the skyline): keep x/y within ≈ ±150 and use `px/py` for framing.
- Call `useKglFonts()` once in the episode root (the workspace episode did not; stills could catch fallback fonts).
- `Tone` multiplies everything drawn before it inside the same SVG; lights/moon/lit windows go after it (the sets'
  `lit` slot). A second `Tone` stacks (darker), use one per set.
- Every `Person` needs a unique `id` per scene; IK targets are rig-local units (≈ 1000 = body height): convert world →
  rig with the episode's `toRig()` helper (copy it) so a hand really holds a quill/coin.
- `SlamTitle`/`SerifLine` center in the full frame by default; in landscape pass `x` + `w` for a column. Long titles at
  portrait sizes (170–290 px) overflow a 640 px column — stack words.
- `HarbourNL` docker/crowd y around 1690–1790 sits under the portrait caption band (accepted in the approved film); in
  landscape keep feet above ≈ y 1750 world at the demo framing.
- The example episode imports workspace-only `makeCues`, `EpisodeAudio`, `getInputProps` (see its header); its names
  all exist in the ported kit (checked by a type-check against stubs).

#### Landscape 16:9 (v1.19) — KONGLO

Wide reference: `Look-KONGLO-Wide` (`src/styles/konglo/demo.tsx`, 8 s).

- `const fr = useFrame()`; make the episode's `Svg` the frame size and pass every set camera through
  `framed(cam, fr, px, py)`: world point (px, py) lands mid-frame on every layer (portrait: returns the camera
  unchanged, so one file serves both). Landscape sees ≈ 1.78× the width and 0.56× the height of portrait at the same
  `s`: pick py where the shot's action is and zoom out a little. Demo values: harbour `s 0.8 → 0.88`, `px 700, py 1180`
  (sky strip + skyline + ships + the quay cast); council room `s 1.08 → 1.2`, `px 300, py 1010` (plaque, directors,
  table top; the room slides right so the bare wall on the left takes the titles).
- `HarbourNL`, `CouncilRoom` and `Office` are drawn wide enough for 16:9 (world x ≈ −1500…2600, the far skyline row
  extended); props you place yourself must also reach the visible width (world ≈ px ± 960/s).
- Maps: transform `translate(fr.cx fr.cy) scale(s) translate(-cx -cy)`; the wide frame holds the whole Cape → Nagasaki
  span at `s ≈ 0.5` (portrait pans along it at 0.54–0.7). `MapFrame` follows the frame size.
- Titles: one column on the free third — `SlamTitle`/`SerifLine`/`Kicker` take `x` + `w` (centre inside that column);
  sizes 130–230 px; break long lines into words stacked (SEKUAT / NEGARA). `Caption` re-places itself (H − 190, 70 px).
- Re-place screen-space props that sat above a person beside them; add a figure or prop on the side the wide frame
  newly shows rather than leaving bare set.
- `KongloCastSheet` lays out 1×6 in landscape.
- The reference episode is portrait-only; port a scene by wrapping its cameras and re-placing titles.

**KONGLO vs neighbours.** KONGLO vs **BABAD**: a business/company/fortune story told as a serious illustrated
documentary with realistic-proportion people and rich period sets → KONGLO; a war, siege or king's anecdote played for
laughs by a round-head chibi cast → BABAD. KONGLO vs **PETA**: the map is one scene inside a company's story → KONGLO
(`MapDunia` + `Route`); the map IS the story (borders, regions, "kenapa di sini?") → PETA. KONGLO vs **ARSIP**: weighing
evidence and suspects → ARSIP. KONGLO vs **GEOMETRIK**: money explained as data/rules without people or period → GEOMETRIK.

---


---

## BATIN — psychology drawing explainer (v1.19)

**Look.** The "psychology in a drawing" YouTube genre , made ours: a confident illustrator's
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

**Do / don't (learned on the demo and the port).**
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

---

