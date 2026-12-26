# ORBIT — science-journey explainer (v1.19) — full detail

Palette, kit/props/sets API, casting, world/camera construction, sound lists, performance, reference-episode beats, pitfalls, and landscape framing for this look. Essentials and routing are in `../v119.md`; open this file with `muse.read` before building the look.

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

**Do / don't.**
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
