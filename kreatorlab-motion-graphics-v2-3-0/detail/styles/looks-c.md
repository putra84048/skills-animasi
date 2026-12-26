# Kreatorlab Motion Graphics — STYLES detail: looks-c.md

BABAD, SEMESTA, TUBUH, CHAT, ANGKA, PAPAN. Read the chosen look's section before building it.

---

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


## TUBUH — inside-the-body cartoon (v1.15)

**Look.** The hugely popular "what happens inside your body" cartoon genre: organs, cells, nerves, germs and food as cute
characters with big white eyes, inside a soft pink body world — fully FLAT. Walls with rounded folds and scalloped
lining, papilla hills, plasma tubes, a nerve highway; characters blink on their own rhythm, breathe, squash-and-stretch on
impacts; **square-bracket labels** (`[TRPV1]`, `[KAPSAISIN]`) pop next to them; an outside cartoon person is the hook and
the way in (iris cutaway into a mouth, a cheek, an eye). Depth = hard crescent shading bands, 5 px ink outlines
(`#4A1E2C`) and parallax layers. Palette `TUB`: body wall `#F28B9B`, folds `#E2667C`, darkest `#B8475D`, lining `#FFC4CC`,
plasma `#FFE3B8`, blood red `#E8404B` (also the active caption pill), cytoplasm `#FFB38A`, germ green `#6CCB4C` / purple
`#8F5BD6`, gold `#FFC93C` (titles, highlights), sky `#8ED1E6`, skin `#F2B48C`, shirt `#2FB3A3`; cast extras `TUBX` (guard
blue `#8FD3F4`, navy `#2E4A8C`, oil `#FF9A2E`, courier `#FFD23F`, brain `#F7A1B5`, water `#7CCBF2`, milk white, wood, teeth,
skin-flush steps). **Flat colour only: no gradients, glows, blur, bloom, SVG filters**; heat = flat flame shapes and hard
skin-flush steps, never a red glow.

**Pick it when** the story happens inside the body and needs characters: how the body reacts (spicy food, brain freeze,
hiccups, goosebumps, yawning, a fever, an allergy), immune system vs germs, nerves and signals, digestion, "kenapa badan
kita…?", a myth about the body corrected by what really happens inside. Health topics carry "ILUSTRASI · BUKAN SARAN
MEDIS" when advice is near; no gore, no medical photos, no realistic organs — cute and funny.

**Type.** `'Tub Head'` = Baloo 2 800 (titles, labels, shouts, signs); `'Tub Text'` = Nunito 900 (captions).
`useTubFonts()` holds the frame until both have loaded; `<StyleFonts />` registers the families.

**Cast and sets.**
- kit (`src/styles/tubuh/kit.tsx`): `TUB`, `HEAD`, `TEXT`, `OUTLINE`; motion `clamp01`, `lin`, `eio`, `eout`, `ein`, `pop`
  (0 → 1.14 → 1), `popIO(t, at, out)`, `squash(t, at, amt)` → `[sx, sy]`, `blink(t, seed)`, `breathe(t, seed)`; geometry
  `crescent` (shading band), `blobPath`, `moundPath`; faces `Mood` (happy/sad/shock/smug/jealous/sneaky/curious/cheer), `LID`,
  `Eye`, `Mouth`, `Brows`, `Arm`; base cast `BloodCell` (31-slot rim, `dots`, `tag`), `Germ` (green/purple, `mask`, `sack`),
  `KingGerm`, `Detective` (white cell, deerstalker, magnifier), `Person` (outside bust), `DayBubble`, `dotGrid`, `RING`;
  `Label` (white Baloo 800, ink outline + hard flat drop, `fill` for gold/blue/orange variants), `QMark`, `Sweat`, `seeded`;
  `Caption`.
- props (`./props`): `Blobby` (generic cell character: `shape` circle|blob, `feet` stub|run|none, `wink`, `lidMin`,
  `mouthOpen`, `armLen`, slots `back`/`front`/`overFace`), `Guard` (security-guard cell, cap + badge + whistle + name tag,
  `mega` megaphone), `OilBlob` (sneaky oil blob with a FAKE flame hat), `Chili`, `Courier` (signal runner), `Casein` (round
  white helper), `Firefighter` (`nozzle`, `aim`), `BrainChar`, `Eater` (outside person at a table: posable `handR/handL` +
  held items, `flush` 0–3 hard steps, `mouth` closed|chew|O|fire|smile|grin, `sweat`, `drip`, `flames`, `steam`), `Cobek`,
  `Tempe`, `Glass` (water|milk, fill), `Thermo` + `thermoY` (threshold `mark`), `FireIcon`, `NoSign`, `Shout` (jagged
  speech burst), `Stamp`, `FireCard`, `OilDrop`, `NerveDoor` (arched door, `open`, `rattle`), `AlarmBoard`, `PanicButton`,
  `Tooth` (optional face), `Snow`, `WaveSheet` (flat liquid sheet with a wave front), `Sparkle`.
- sets (in props): `TongueSet` (palate + ridges, teeth rows with a daylight slit, far papillae, ground dots, `hills`
  (`Hill[]`) at `TG.G`, slots `behind`/`children`/`over`, foreground bumps `fg`), `NerveSet` (axon lane + myelin sausages
  from the brain-room floor `NV.FLOOR`, hatch at `NV.NX`), `SkinSet` (sky over skin at `SK.TOP`, epidermis, sweat-gland
  ducts at `SK.PORES`, `ductPos(px, s)` climbs a duct, fat cells), `OutsideSet` (flat sky + table at `OUT.TABLE`, `front`).
- camera (in props): `Cam {x, y, s, cx?, cy?}`, `camAt(t, start, moves)` (zoom eased in log space), `camT(cam, depth)`
  (parallax layer transform), `toScreen(cam, wx, wy)`, `framed(cam, useFrame())`, `Svg` (frame-size layer).

**Signature moves.**
1. **Cute cast with faces** in a pink body world: eyelid blinks, breathing, squash on every landing, mood swaps on the word.
2. **Square-bracket labels** popping on their word (`popIO`), screen titles in gold (`KEBAKAR?!`, `[DITIPU]`).
3. **Iris cutaway dive** — `Dive` from the outside person into the mouth/cheek (circle) or through a door (`shape="arch"`),
   `q` run backwards for an iris-out; the hole is `toScreen(outerCam, holeWorldPoint)` at the start time.
4. **Travel through tubes** — courier running up the `NerveSet` with speed lines; parallax camera over the tongue.
5. **Body-world liquids and wipes** — `WaveSheet` floods (water/milk), `LobeWipe` (a fleshy scalloped band sweeping up)
   between body places.

**Reference episode.** `references/examples/TUBUH_Sambal-Nggak-Panas.tsx` (68 s): an eater bites tempe + sambal, the face
flushes in steps, flat flames ("KEBAKAR?!"), a thermometer says the sambal is cold → iris dive into the mouth → the tongue
world: TRPV1 is a security guard at a nerve door who shouts "PANAS!" above ±43 °C → capsaicin = an oil blob with a fake
flame hat that sticks to the guard and forces the door → arch dive into the nerve: a courier runs to a naive brain (alarm
board, fake fire card stamped PALSU, PANIK button) → LobeWipe to the skin: sweat-gland firefighters spray at an empty
spot; cheek iris-out for a runny nose and red face in hard steps → ice water only spreads the oil (copies ride the wave,
`[NGGAK LARUT]`) → milk: casein helpers peel the blob off and carry it away, alarm off → outside again with milk → end
card on the tongue, the guard winks: `[DITIPU]`.

**Captions.** `<Caption t pages />`: Nunito 900 62 px white with a 12 px ink stroke; exactly ONE active word in a red
`#E8404B` pill with a 5 px ink border (from its start −0.03 s to the next word's start — never two pills at a change).
Portrait top 1590; landscape top H − 215, side margins 160. Pages: `pagesFor(words, 4, 22)`.

**Transitions.** `Dive` (circle iris in/out through a mouth, cheek, pupil; arch through a `NerveDoor`), `LobeWipe`
(0.5 s), liquid floods by `WaveSheet`. Never a hard cut to a new place; never a cut to black.

**Sound.** `npm run style-sfx -- tubuh` → 15 one-shots: `pop`, `squish`, `boing`, `whoosh` (dark air), `slide`
(slide-whistle), `alarm` (short cartoon siren ~0.8 s), `sizzle` (fake fire crackle), `drip` (sweat plink), `sniff`,
`splash` (water wave), `gulp`, `bubble`, `sparkle`, `chime`, `dong` (final). `npm run style-score -- tubuh …`: bouncy
cartoon science (110 BPM): pizzicato bass bounce, marimba hook, brush + shaker (playful/curious), staccato pizzicato
creep (suspense/tense/dramatic — the alarm/panic part), triumphant-cute brass pad + glock (hopeful — the rescue), marimba
arps (warm/calm ending); plan `accents` `land`/`sting`/`deflate` and `styleHits` risers on story turns. Budget ≈ 0.7 cues
per second (the demo: 49 cues in 68 s): one per dive/wipe, label reveal of a key term, impact and payoff; `alarm` at most
3× a film and ≤ 0.45 vol.

**Do / don't (learned on the demo).**
- Flat only: flames, steam and heat are flat shapes; flush is 3 hard skin steps (`TUBX.skinFlush`), never a glow/gradient.
- No clipping: characters stand ON `TG.G` (feet at `y = G − r·1.07` for a stub-footed `Blobby`), a blob that "sticks" sits
  in front of the guard, never inside it; held items are drawn by the holder (`Eater itemR/itemL`).
- One caption pill at a time (the first cut drew two pills on each word change — fixed in the kit `Caption`).
- Every character needs a unique `id` per scene (its eyes are clipPaths); copies (crowds, mini guards) get `id={`x${i}`}`.
- Labels pop within ~0.36 s of their word and leave before the next label lands in the same spot (`popIO(t, at, out)`);
  screen titles live in the top band (portrait y 190–390), away from the caption band.
- Blinks are 0.11 s eyelids, not opacity flashes; counters/flashing lights ≤ 4 Hz (`AlarmBoard` beams swing, never strobe).
- Pull every title/label out before a Dive push-in so it does not slide over the face.
- Facts in the body: keep the mechanism right (receptor, signal, response) and simple; no dosage/medical claims.

**Performance.** Pure SVG + CSS transforms, no filters; the 68 s demo renders fast on a laptop. `TongueSet` is the
heaviest set (several hundred ground dots, memoised).

**HALUS in TUBUH (full by default).** Each set drifts slowly through `tubScene(t, {i, from, to, W, H}).transform`, while screen labels like [LIDAH] and KEBAKAR?! stay still. Dive (iris/arch cutaway) and LobeWipe stay the scene changes (signature), and a Dive hole is mapped through `sc.pt()` / `sc.z`. Cells with feet, the brain and the cobek get soft ink contact shadows (`ground={y}` for hoppers, `ground={false}` for floaters), plus idle squash and sway. The AlarmBoard gets a soft drop shadow, the tongue's foreground bumps go soft (hl-fg), and `<TubLight />` sits under the caption. These are the only filters in the look.

#### Landscape 16:9 (v1.15) — TUBUH

Wide reference: `Look-TUBUH-Wide` (`src/styles/tubuh/demo.tsx`, 7 s).

- `const fr = useFrame()`; wrap every camera: `framed(camAt(t, …), fr)` → the same world pose lands at 960/540. Worlds are
  authored on the 1080×1920 sheet and extend far past it, so the wide frame just sees ≈ 1.8× more width and ≈ 0.56× the
  height at the same `s`. Re-frame shots by height: e.g. the outside eater + cobek needs `s ≈ 0.82` (head top ≈ 70, cobek
  ≈ 800, caption from 865); the tongue works at `s 1.1–1.15` with the guard + door centre-left and room to the right.
- `Svg`, the four sets, `Dive`, `LobeWipe` and `Caption` read the frame; `toScreen` keeps `cx/cy` so a `Dive` hole is right.
- Screen titles move with `fr.pick`: portrait (540, 250) → wide right third (≈ 1500, 300) or top centre (W/2, 140);
  put boards/props that sat above a character beside it instead (the brain-room alarm board goes left of the brain).
- The reference episode is portrait-only; port a scene by wrapping its cameras and re-placing titles.

**TUBUH vs neighbours.** TUBUH vs **CAIR**: characters acting inside the body (a guard, a germ, a brain that panics) →
TUBUH; a quantity that fills, drains or flows (180 L through the kidneys, water in a cell) told with liquid shapes and
counters → CAIR. TUBUH vs **FLATLIFE**: the action happens inside the body → TUBUH; a person's everyday behaviour
outside (habits, shopping, a social experiment) → FLATLIFE (TUBUH may open with a FLATLIFE-like person, then dives in).
Body + numbers/statistics (how many people…) → TITIK; a machine-like organ mechanism drawn as a section → BLUEPRINT only if
no characters are wanted.


## CHAT — story told through a phone chat (v1.15)

**Look.** The viral "texting story" Short: the chat IS the narrative. An ORIGINAL generic chat app ("Obrol" — never a
WhatsApp / iMessage / Telegram look-alike: no WhatsApp green or doodle wallpaper, no iMessage blue) on a big phone panel
over a flat cartoon bedroom at night with a reacting character. Bubbles pop on the voice after typing dots, heads-up
notifications slide down, system pills and dialogs carry the twists, and the camera tilts the phone away for cartoon
reaction cutaways. Fully flat: fills, 4–6 px `#1E1E24` outlines, hard 0-blur offset shadows. Palette `CH`: app bar
`#1F2430`, chat paper `#EDE7DD` with a sparse calendar-icon pattern `#E3DCD0`, incoming bubbles `#FFFFFF`, outgoing
`#FFCF4A` with `#2A2A2A` text, timestamps `#8A8F99`, read ticks `#3BA776`, warning red `#E5484D`, bezel `#121418`;
bedroom wall `#2B2F5E`, curtains `#D9604F`, blanket `#3FA7A0`; heroine skin `#F5C7A1`, pyjamas `#E8705C`; scam purple
`PX.purple #8C5BD6`, bank teal `PX.teal #1E7A6E`.

**Pick it when** the story happens on a phone or between people: scams and phishing (fake invitations, OTP, "mama minta
pulsa"), chats that go wrong, notifications/apps manipulating you, group-chat comedy, personified things talking to each
other ("12 bulan dalam satu grup"), relationship/social stories, "kalau X bisa nge-chat". CHAT vs TERMINAL: TERMINAL shows
the system behind the screen (logs, code, hacker CRT); CHAT shows what the victim sees on her own phone and how she
reacts. CHAT vs KLIPING: KLIPING is media/hoaxes spread in public (newspaper collage, "katanya"); CHAT is a private
conversation told message by message. A scam explained as a mechanism with data → TERMINAL; a scam lived as a story → CHAT.

**Type.** `'Chat UI'` = Inter variable (all app UI: bubbles 500/38 px, names, timestamps, buttons 800) and `'Chat Head'` =
Plus Jakarta Sans 800 (captions 58 px, reveal words, big numbers, rule cards). `useChatFonts()` holds the frame until
both are loaded; `<StyleFonts />` registers them.

**Cast and sets.** Heroine `Rani` (= `Febri` rig, pass `badge=""`): head-centred origin, `expr` look|shock|angry|happy|
sleepy|squint, `lid`, `sx/sy` squash, `lift`, `tilt`, `lookDown`, `yawn`, holding her phone; `ShockMarks`, `AngerMark`.
Bedroom: `RoomBack` (window + crescent moon, curtains, shelf, lamp; `clock` swaps the FEB wall calendar for `WallClock`),
`BedBack`, `Blanket` — world 1080×1920, character at `translate(540 880)`. Villains (scams): `Trojan` (the scam app's own
box-with-gear icon on legs, bandit mask; `walk`, `look`, `lift`, `hat` kurir|tagihan|tilang|pps, `carry` a slip, `lens`
magnifier) and `Penipu` (hooded shadow, `grin`, `hold` slip|pad). Real friend `FriendAvatar`, unknown `FlowerAvatar` /
`UnknownAvatar`; prototype group-chat pieces `MonthAvatar`, `GroupAvatar`, `RomulusFace`, `AppBar`, `InputBar`.

**Signature moves.**
1. **Typing dots → bubble pop** on the spoken word: `FeedItem.typeAt` shows `TypingBubble` (smooth 2.2 Hz wave, never
   blinking), `at` pops the bubble (0 → 1.1 → 1); the feed auto-scrolls. Contact bar sub flips to "sedang mengetik…".
2. **Phone camera**: one `Pose` per frame (`camera()` moves): slow push-ins (s 1.03–1.08) on new messages, `kick()` tilts
   on drama, drop the phone off the bottom (`{y: 1010, s: 0.95, r: ±5}`) for a cutaway, slide in sideways between apps.
3. **Plot-twist chrome**: heads-up `Notif` sliding from the top, lock screen `LockScreen`, system `Pill`s (date/warn/dark/
   join), `UnknownCard` (Blokir / + Tambah), permission dialog, installer, bank app, context menu, red banners.
4. **Cartoon reaction cutaways**: phone drops, back wall ×1.12 / bed + character ×1.24 push-in, expression hit with
   squash + marks, a `Reveal` word (Chat Head 120–150 px, hard shadow) between caption and head.
5. **Hands in the phone**: `Finger` (fingertip-anchored, `press`), `TapRing`, many hands for peer pressure, `GhostCursor`
   for remote control, things walking OUT of the phone through the unclipped overlay (`toGlobal`/`toLocal`).

**Kit (`src/styles/chat/kit.tsx` + `./props`).**
- kit: `CH`, `UI`, `HEAD`, `MONTH`; motion `clamp01`, `lin`, `eio`, `eout`, `ein`, `pop` (overshoot pop), `kick` (one damped
  tilt swing), `squash`, `lidAt`; `useChatFonts`; icons `CalIcon`, `CryFace`, `CoolFace`, `WarnIcon`, `Ticks`, `PhoneIcon`,
  `Star`; bubbles `BUB`, `inH`/`outH` (bubble heights by line count), `Bubble` (side in|out, name, lines, time, read),
  `TypingBubble`, `TYPING_H`, `Pill`, `Wallpaper`; phone metrics `PHONE`, `SCR` (792×1282 screen), `CHAT_TOP`, `CHAT_H`;
  `StatusBar`, `AppBar`, `InputBar`; captions `Caption` + `captionBox(fr)`; `Reveal`; character `Febri`/`Rani`, `Expr`,
  `ShockMarks`, `AngerMark`; room `RoomBack`, `WallClock`, `BedBack`, `Blanket`, `roomPlace(fr)`, `roomXf(rp, zoom, dy)`.
- props (icons/glyphs): `PX`, `gearD`, app tiles `ObrolIcon`, `GearBox` (the scam app), `SmsIcon`, `BankIcon`, `CameraIcon`,
  `GalleryIcon`, `NoteIcon`, `ClockIcon`, `SettingsIcon`; glyphs `FileGlyph(ext, band)`, `LockGlyph`, `TrashGlyph(lid)`,
  `CheckGlyph`, `XGlyph`, `NoGlyph`, `BoxGlyph`, `BillGlyph`, `TicketGlyph`, `BallotGlyph`, `EnvelopeGlyph`, `PhotoGlyph`,
  `PinGlyph`, `HeartGlyph`; draw-ons `CrossOut(q)`, `RingOn(q)`; avatars; `Finger`, `TapRing`, `GhostCursor`; `Trojan`,
  `TrojanHat`, `Penipu`, `WeddingArt`.
- props (screens): `PhoneShell` (`pose`, `screen` clipped, `overlay` unclipped, `dim`, `anchor`), `PhoneAnchor`,
  `phoneAnchor(fr)`, `PHONE_ANCHOR_PORTRAIT/LANDSCAPE`, `toGlobal`/`toLocal` (phone-local ↔ canvas), `GrowClip` (an app
  grows out of a notification/icon rect; `follow` scales the content), `ContactBar` (avatar, title, sub, `titleHi`, `lock`
  badge), feed engine `FeedItem` + `ChatFeed` + `feedLayout` (row positions for fingers/highlights; `goneAt` collapses a
  deleted row, `extra` grows one), `ChatInput` (`blocked` rolls to "Kamu memblokir kontak ini"), `FileBubble` + `FILE_H` +
  `DownloadBtn`, `ImageBubble` + `IMG_H`, `textH`, `UnknownCard` + `SYS_H`, `Notif`, `LockScreen`, `HomeScreen`
  (`HOME_APPS`, `homeSlot(i)`, `HOME_ICON`, hide/wiggle/move icons), `BankScreen` + `fmtRp`, `ContextMenu`, `PillButton`.

**Reference episode.** `references/examples/CHAT_Undangan-APK.tsx` (70.8 s): lock screen 23:00, unknown number with a flower
avatar → tap → the chat grows out of the notification; salam + "Undangan Pernikahan Digital.apk" → file-detail sheet:
not PDF, not JPG (chips crossed), ".apk" ringed red, the document flips into an app icon → installer + "Izinkan membaca
SMS?" with three hands pressing IZINKAN → cutaway "MASALAHNYA!" → home screen, BANK OTP notification, the scam icon grows
legs, reads the OTP with a magnifier and runs out of the phone to a hooded scammer panel → remote-access banner, ghost
cursor drags icons while Rani dozes ("LENGAH…") → bank app drains to Rp0 → news card "Malang · Rp1,4 miliar" → the same
.apk changes costumes behind a curtain (Resi Paket, Tagihan, Surat Tilang, Undangan PPS) → rule card stamped "BUKAN .APK"
→ long-press → Hapus (crumpled ball into the bin) → Blokir → a real friend sends a photo invitation → end card.

**Captions.** `<Caption t pages />`: Chat Head 800 58 px white on a flat `#121418` rounded backing with a hard 6 px
shadow, the spoken word yellow `#FFCF4A`, frame-exact, 4 words / 22 chars per page. Portrait: top band (y 158) above the
phone. Chat bubbles are NOT the captions — bubbles carry the story in ≤ 6 words, the VO caption stays separate.

**Transitions.** Apps slide sideways (old screen −240 px parallax, new from the right), an app grows out of the tapped
notification or icon (`GrowClip`), sheets slide up with a 50 % dim, dialogs pop. Canvas cards (news, rule) fly in from
below over a dimmed phone. Cutaways = the phone dropping off the bottom and coming back. Never a cut to black.

**Sound.** `npm run style-sfx -- chat` → 15 one-shots: `notif` (incoming ping), `send` (outgoing whoosh-pop), `typing`
(soft key taps 1.5 s), `vibrate` (buzz ~0.8 s), `file` (attachment thunk), `alert` (warning two-tone), `tap`, `install`
(progress tick-run 1.2 s), `sneak` (sneaky low pluck), `drain` (money falling ~1 s), `stamp`, `trash` (crumple), `lock`
(block clunk), `whoosh`, `dong`. Score: late-night lo-fi/suspense (soft keys, muted pulse, ~84 BPM), darker through the
theft, firm/hopeful for the rule and the relief ending — not horror. Budget ≈ 0.7 × duration in seconds (the demo used 52
cues in 70.8 s = 44/min, the top of the range): `notif` on each incoming bubble, `tap` on each finger press, one
`whoosh` per cutaway/scene entrance, `alert` for the red reveals; never a `typing` under every dots bubble.

**Do / don't (learned on the demo).**
- Flat only: no gradients, glows, blur, SVG filters, no glowing lamp — depth = hard offset shadows + parallax.
- Original app chrome only; a generic "BANK", no real bank/app names or logos. A real news fact gets a source line.
- Bubble text ≤ 6 words, ≥ 30 px; every UI string Indonesian. Draw icons (`CryFace`, `HeartGlyph`…), never emoji fonts.
- Typing dots wave smoothly (≤ 3 Hz), counters tick ≤ 20 Hz (`Math.floor(t*20)/20`), no blinking cursors/badges.
- Pop each bubble ON its spoken word (`at` = word start), typing dots 0.4–0.6 s before; a pill ≤ 0.34 s pop.
- Place fingers/rings from `feedLayout()` row positions, not guesses, so they follow auto-scroll and deletions.
- Characters that leave the phone go in the `overlay` (unclipped) and switch to canvas coords via `toGlobal`/`toLocal`.
- A ring/marker around a word needs margin: give the ".apk" chip `marginLeft` ≥ 12 px or the ring covers the previous letter.
- The heroine's face appears only in cutaways in portrait (the phone covers her); keep cutaways short (≤ 1.5 s) and give
  each a clear expression hit + one reveal word; the reveal sits between the caption and her head.
- No clipping: the phone never cuts through the character's face mid-cutaway (drop it fully, y ≥ 1000).
- **Never an empty card or sheet** (v1.15 buyer test): a rule card / list / profile sheet that lands before its rows are
  spoken shows each row as a faint ghost (icon + label, flat 35 % opacity, dashed outline) that pops to full ON its word —
  dashed slots with nothing in them read as a broken frame. Same for a footer line. See the example's `RuleCard`.

**HALUS (v1.16, level full).** `ChatStage` (kit.tsx) drifts the whole phone + bedroom picture gently (amount 0.5, scene starts on the cutaway tilts so drift changes hide under a phone move) — never inside the feed, phone text stays crisp. Full adds a soft ink shadow under the phone (PhoneShell, the hard offset shadow stays), `ChatRoomShadows` (head on the headboard, blanket edge on the pyjamas), heroine idle (Febri/Rani squash + head sway) and `HalusLightDiv` between room and phone. Phone-camera tilts/pushes stay the scene changes; Reveal words, cards and Caption stay still. `{halus: "off"}` = v1.15 exactly.

#### Landscape 16:9 (v1.15) — CHAT

Wide reference: `Look-CHAT-Wide` (`src/styles/chat/demo.tsx`, 6 s).

- The phone sits on the right: `phoneAnchor(fr)` = centre (1330, 540), scale 0.76 (996 px tall, x ≈ 1020–1640).
  `PhoneShell` follows it automatically; pass the same anchor as the 4th argument of `toGlobal`/`toLocal`. Poses stay
  relative (pose.x/y in canvas px, pose.s multiplies 0.76).
- The bedroom + character fill the left two-thirds: `roomXf(roomPlace(fr), zoom, dy)` puts the head at (540, 560), scale
  0.66 (window top-left, bed + Rani, blanket along the bottom; a framed picture on the far left and the door right of the
  phone exist only in 16:9). The character is visible all the time, so give her expressions through the whole film.
- `Caption` reads the frame: top of the left column (x 110 → 990, y 70), centred in that column.
- Cutaway: instead of dropping the phone, slide it right (`{x: 420, y: 140, s: 0.92, r: 7}`) and push in on the
  character (move the room's x toward 700, zoom 1.12 / 1.24); the `Reveal` word at ≈ (700, 270).
- Dim the room only lightly beside the phone (≈ 0.18, portrait 0.42). Canvas cards (news, rule) go in the left column or
  centred at ≤ 1000 px tall; the portrait examples' 940×1150 cards must be re-laid out horizontally.


## ANGKA — stick figure vs physical numbers (v1.15)

**Look.** The "animation vs math" genre made original: a teal stick figure, **Garis**, lives *inside* the maths on flat
off-white paper. Numbers are big solid objects (Inter 800, 120–420 px) with weight: they drop with a quadratic fall, squash
on landing, dent the floor line, get carried overhead, thrown into a funnel and flattened. Operators are tools and machines:
a ÷ revolving door that spins into ×, a "× 0" press, a − blade, a + hammer, a ? hook, "( )" bracket baskets, a giant
calculator whose keys are ledges. The floor is a **number line** (a ruler with ticks every 100 world px), the band under it
holds the **equation lane** that writes itself token by token, and the caption slides a mustard underline word to word.
Palette `NGK`: paper `#F4F1EA`, floor band `#E9E3D6`, flat shadow `#D9D1C1`, ink `#1C1C22`, teal `#1FB5A6` (Garis, ✓),
coral `#FF5A4E` (zero, error, danger, stamps), mustard `#F2B705` (?, operators, underline bars), blue `#3A7BFF` (second
number, the press ram), muted `#B3A994`, paper2 `#EEE9DD`; hard shade tones `SHADE` (`#CFC6B4`, `#C49400`, `#C9443A`,
`#2A5FCC`, `#178C80`). **Flat only:** solid fills, a hard flat ellipse shadow, flat shade bands — no gradients, glows, blur,
filters (the genre's glowing lasers become flat solid beams with hard ends).

**Pick it when** the maths itself is the story and someone can *do* the operation: why you can't divide by zero, × 0,
fractions, negatives, powers, order of operations, "cek baliknya", number puzzles, a calculation the script walks through.
ANGKA vs TITIK: many units, people or probability → TITIK; one operation acted out → ANGKA. ANGKA vs GEOMETRIK: a few big
money/economy numbers compared (percentages, growth) → GEOMETRIK; a rule of arithmetic explained → ANGKA. ANGKA vs LANTANG:
a rule carried by words → LANTANG; a rule carried by numbers being pushed around → ANGKA.

**Original only.** Never an orange stick figure (a famous creator's character), no channel intro, no glowing laser. Garis =
round head, 12 px stroke, one hair curl, two dot eyes that blink (eyelids ≤ 0.11 s). Other people are the same rig in other
colours (`kind="plain"`, `ProfGear` glasses/mortarboard; `kind="romulus"` laurel + cloak for a cartoon king).

**Type.** `'Ngk Num'` = Inter variable (SIL OFL; same file as GEOMETRIK's 'Geo Text', which is the fallback): numbers and
symbols 500–800, equation lane 600, titles 800, stamps 900, captions 700. `useNgkFonts()` holds the frame until Inter has
loaded; `<StyleFonts />` registers the family. `measure(text, size, weight)` gives exact text widths (equation lane, Critter).

**World and camera.** One SVG the size of the frame; one long world laid out left → right along the floor line `G`
(stations every ~1500 world px: calculator → baskets → press → finale). The camera is **ground-anchored**: `gcam(t, start,
keys)` with `GCam = {x, s, gs}` (world x at the screen centre, scale, screen y of the floor), keys `{from, to, x?, s?, gs?}`
eased with a sine in-out (`sio`) so the ruler ticks never wagon-wheel; `<g transform={gcamTransform(cam, G, fr.W)}>`.
Cull with `viewX(cam, margin, fr.W)` and draw only stations in view. Floor: `groundPath(x0, x1, G, dentFn)` filled with
`NGK.band` + an ink stroke on top, `FloorRuler`, dents from `dentAt(x, t, dents, impacts)` (an `Impact` = a damped wobble at a
landing; a `Dent` = a lasting dip under a heavy pile).

**Signature moves.**
1. **Physical maths** — `Num` dropped with `fall()` + `land()` squash + an `Impact` dent + `Puff` + a growing `Shadow` while it
   falls; heavy numbers thud (`thud`), light ones tap (`tap`). Numbers are carried overhead (`HOLD` hands), thrown on an arc,
   crushed in a press to a tiny coral 0 (`crunch`), stacked, or jammed into a crowd (`Critter` = a number with eyes and legs).
2. **Operator props** — the figure uses symbols as tools: `Door` (÷ ↔ × revolving door: `ang` 0→180), `Machine` (× 0 press:
   `ram` 0..1, `chamber` slot clipped to the window), `Basket` "( )" with `basketSpot`, `Calculator` (keys = ledges via
   `calcKey`, `press(id)`, ERROR screen, a sulking face), `Blade` (−), `Plus` (+ hammer), `Hook` (?), `Lock` + straps,
   `Barrier`, `RuleSign` (crossed with `cross`), `Stamp`.
3. **The equation lane writes itself** — `EqLane` states `{from, to, toks}`: every token pops on its spoken word, a mustard
   bar runs under what has been said, pills for words (`pill: NGK.coral` "TIDAK TERDEFINISI").
4. **Garis acts** — 2-bone IK limbs, anticipation crouch → jump arc → landing squash, a run cycle whose feet stay planted
   (phase follows distance), sitting tired with sweat drops, look direction and blinks on keyframes.

**Kit (`src/styles/angka/kit.tsx` + `./props`).**
- kit: `NGK`, `NUM`, `useNgkFonts`; motion `clamp01`, `lin`, `eio`, `eout`, `ein`, `smooth`, `frac`, `pop` (0→1.12→1),
  `popIO`, `land` (squash after an impact), `lidAt` (blink times), `fall`; geometry `P`, `add`, `rot`, `lerpP`, `bez`, `ik`;
  rig `RIG`, `Pose`, `mk` (hands relative to the shoulder), `mkAbs`, `lerpPose`, `shoulderOf`, `ARMS` (down/hips/up/flail),
  `stand`, `runCycle`, `Figure` (`kind` garis|romulus|plain, `lid`, `behind`/`front` slots), `Shadow`, `figShadow`; maths
  objects `Num`, `Blade`, `Plus`, `Hook` + `QHOOK`, `Chip`, `IColumn` (serif "I" as a Roman column), `Glint`, `Puff`; floor
  `Dent`, `Impact`, `dentAt`, `groundPath`; `Caption`, `Tag` (coral tag with a hard offset shadow), `seeded`; long-episode
  motion `GCam`, `GKey`, `sio`, `gcam`, `gcamTransform`, `toScreen`, `viewX`, `kf`/`kfn` (keyframes), `bump` (0→1→0), `Seg` +
  `seq` (pose segments blended over a fade), `jump`, `hipOn`, `crouch`, `sit`, `headOf`, `shoulder`, `measure`.
- props: `SHADE`; `Calculator` + `CALC`, `CALC_KEYS`, `calcKey`; `Block` + `BLOCK`; `Basket` + `BASKET`, `basketSpot`; `Door`;
  `Machine` + `MACH` (funnel, window, bed, ram, slot geometry); `Lock`; `Stamp`; `RuleSign` (`hang` on ropes, `cross`);
  `Barrier`; `Pedestal`; `Sweat`; `Check`, `Cross` (draw-on); `Critter`; `ProfGear`; `FloorRuler`; `EqLane` + `LaneTok`,
  `LaneState`; `TitleWords` + `TitleWord`, `TitleLine` (HTML title words that pop on their cues and leave together);
  `qIO`, `between`, `lin01`.

**Reference episode.** `references/examples/ANGKA_Kenapa-Nggak-Boleh-Bagi-0.tsx` (73 s, one floor, four stations): Garis jumps
on a giant calculator's keys 6 ÷ 0 = (beep each) → ERROR, the calculator hops, sulks and throws him off → title "KENAPA SIH
NGGAK BOLEH BAGI 0?" → a heavy 6 and a 2 drop, six blocks are dealt into two "( )" baskets, 3 and 3 → he pushes the ÷ door
round to × and the blocks fly home: 3 × 2 = 6 ✓ → "? × 0 = 6": a × 0 press drops in; 1 and 100 are caught and thrown in, a
giant 1.000.000 lands on the funnel and is sucked in — every one comes out a tiny coral 0; the 6 on its pedestal gets a
padlock → 0 ÷ 0: every number fits, a crowd jams the press, the JAWABAN counter spins and lands on "?" → three mathematicians
nod, a TIDAK TERDEFINISI stamp, the "dilarang" sign is crossed out, Garis puts a barrier in front of ÷ 0 and sits on it.
Read it for the pose segments (`seq`), word-pinned beats (`W(i, 'word')` guards), the press choreography and the SFX list.

**Captions.** `<Caption t pages top?>`: Inter 700 60 px ink, unsaid words at 34 %, a mustard underline bar that grows under
the spoken word and slides to the next (`transformOrigin` left→right). Portrait: top 1560–1600 inside the floor band, under
the equation lane at y 1405. Landscape: top H − 205 (under the floor line), max width 1400.

**Transitions.** No cuts: the camera trucks along the floor to the next station in a pause (`gcam` key ≈ 0.6–1.3 s), the next
station's main object is already standing or drops in on its word; title words pop out upward (`TitleWords out`).

**Sound.** `npm run style-sfx -- angka` → 14 one-shots: `thud`, `tap`, `whoosh`, `pop`, `beep`, `error`, `boing`, `slice`,
`crunch`, `clank`, `suck`, `stamp`, `ding`, `dong`. `npm run style-score -- angka …`: quirky-clever bed at 100 BPM (pizz bass,
woodblock, glockenspiel motif with rests); dark sections = a mechanical tick-tock build (the press); calm = glock arps.
Budget ≈ 0.7 × duration in seconds (the 73 s demo has 51): one sound per landing that matters, per press slam, per payoff —
not under every token of the equation lane.

**Pitfalls (learned on the demo).**
- **Fill the frame.** The genre is minimal, so wide shots easily leave the top third and the lower band empty (the weak spot
  of the demo's wide shots). Keep the camera close (s ≈ 0.9–1.25 portrait), put the title words / stamp / JAWABAN card in
  the top third, the equation lane + caption in the band; never a station with only Garis on it.
- **No clipping ("tembus").** Things that enter a machine are drawn *behind* it and vanish into the funnel; inside, they are
  redrawn in the `chamber` slot clipped to the window. Hands hold numbers at `held()` (mid-hands, −8 px); a thrown number
  leaves from where the hands are at release. Garis's feet follow `fl()`/`gy()` (keys, dents), never float or sink.
- **Weight reads from timing.** Heavy = longer fall (0.42–0.46 s), bigger squash (0.16–0.3), floor dent amp 16–22 and a puff;
  light = 0.3 s, amp ≤ 6. The press squashes (`land` on its sx/sy) on every slam.
- **No strobing.** Camera pans use `sio` (sine) — a cubic in-out made the ruler ticks wagon-wheel; ground wobble ≤ 2.6 Hz;
  counters (the JAWABAN slot) change ≤ 6 per second.
- **One equation-lane state at a time.** A state's pop-out lasts 0.3 s after `to`; start the next state after it (they
  overlapped at first). Lane tokens pop on their own words, the `=` and result after the action has happened.
- **Caption vs ruler.** In landscape keep the floor line's screen y ≤ ~800 so the ruler numbers stay above the caption.
- **Facts.** Maths claims go through the accuracy gate (0 ÷ 0 is "tidak terdefinisi / bentuk tak tentu", never "tak hingga").

**Performance.** Flat SVG, no filters, one HTML caption + title layer; renders like SEMESTA (fast). Cull stations with
`viewX`.

**HALUS (v1.16):** drift only: wrap the world `<g transform={gcamTransform(…)}>` in `<HScene look="ANGKA" t from to i fx={W/2} fy={H*0.47}>`; EqLane, TitleWords and Caption outside.

#### Landscape 16:9 (v1.15) — ANGKA

Wide reference: `Look-ANGKA-Wide` (`src/styles/angka/demo.tsx`, 6 s).

- `const fr = useFrame()`; size the SVG `fr.W × fr.H`, transform the world with `gcamTransform(cam, G, fr.W)`, cull with
  `viewX(cam, m, fr.W)`. Use one camera per format (`fr.wide ? gcam(…) : gcam(…)`): landscape rest ≈ `{s: 0.9–1.0, gs: 790}`
  (portrait ≈ `{s: 0.94–1.2, gs: 1180–1200}`).
- The wide frame shows ≈ 2000 world px: stage a station as a full row — queue/inputs on the left, Garis + machine in the
  middle, results/target on the right (the demo: numbers queueing at −700/−860, the press at 0, the pile, "= 6" locked at 830).
- `EqLane` defaults to the top (y 140, size 100) above the world; `Caption` sits under the floor line (top H − 205); title words
  go in a side column or are dropped (the lane is the headline). Keep a giant falling number's resting top below ~200.
- Portrait coordinates in the example are for 1080×1920 (camera centre x 540): re-place every station for 1920×1080.


## PAPAN — chalkboard classroom maths (v1.15)

**Look.** The Indonesian edu-cartoon maths look (the "kenapa X?" classroom thumbnails): one warm, flat classroom — cream
wall with a wainscot, a wooden floor, red-white bunting, a window with a flat sky, a red wall clock, a school bell — and a
big **green chalkboard** where chalk writes itself letter by letter. A friendly **batik teacher** (glasses, moustache,
pointer stick) explains; three **chibi SD students** in white shirts and red ties sit at wooden desks and react: a hand
shoots up, "?" marks, a chalk thought cloud, laughter with "HA!", an "aha" bulb, counting on their fingers. Characters and
props have a warm dark outline `#3B2A20` (8 world px) and flat fills. Palette `PAP`: board `#2F6B4F` with a flat lighter
diagonal band `#3A7A5C` (two flat stripes, not a gradient) and dust `#4C8A6A`; frame wood `#A0673A` / `#7E4E2A` / `#B87A48`;
chalk white `#F4F1E8`, yellow `#F7D774`, pink `#F59AA6`, blue `#9AD3F0`; wall `#F2E3C6`, wainscot `#E2C79A`, floor
`#C98E5B`, desks `#D9A066` / top `#E9B97F`; uniform red `#C8102E`; batik `#7A3E1D` + motif `#D9A25E`; paper `#FFFDF6`;
caption outline `#2B1D14`. **Flat colour only: no gradients, glows, blur, vignettes or SVG filters.** Dry chalk = the text
twice (a 35 % copy offset 3 px + the main copy) + a precomputed board-coloured grain pattern on top — never a filter.

**Pick it when** the story is school maths or "why is a number/rule like this?" told as a lesson: number bases, time and
calendar units, divisibility and fractions, a formula and where it comes from, the history of a number, a simple proof or
counting trick — for curious kids, teens and parents. PAPAN vs GEOMETRIK: a few big numbers compared for adults (money,
growth, percentages) → GEOMETRIK; a school "kenapa?" answered on a board → PAPAN. PAPAN vs SKETSA: feelings, habits,
psychology in a notebook → SKETSA; maths explained by a teacher → PAPAN. PAPAN vs FLATLIFE: one character living an
everyday story → FLATLIFE; a lesson with a class → PAPAN. PAPAN vs BABAD: a costumed cast acting out history → BABAD; the
history of a number told on the board (Babylonia drawn in chalk) → PAPAN. PAPAN vs TITIK: many units counted, probability
→ TITIK.

**Type.** `'Pap Chalk'` = Kalam 700: everything written on the board or in a notebook (numbers, equations, labels).
`'Pap Head'` = Baloo 2 400–800: titles (800), pills, count discs, "?/!/HA!" marks, captions (800). `usePapFonts()` holds the
frame until both have loaded — call it first in every PAPAN composition: `chalkW()` measures text with a canvas and only
caches widths once the font is ready.

**World and camera.** One classroom world in world coordinates, drawn in `<ClassSvg L>` inside the shared
`<World pose>`; `const L = useClass()` picks `CLASS.portrait` / `CLASS.landscape`. The board sits at world
(`L.boardX`, 0) and its content is **board-local** (0,0)–(960,1100): put board scenes under
`<g transform={`translate(${L.boardX} 0)`}>`, convert a board point for the pointer with `boardPt(L, x, y)`. Camera =
shared `camera(t, start, moves)` between the layout's stations `L.cams.board | wide | teacher | clock | kid[i]`, moves in
the pauses (0.5–0.7 s). Vary shot sizes: clock close-up → board ↔ wide class, a student close-up, slide-up inserts.

**Signature moves.**
1. **Chalk write-on** — `ChalkText` writes left→right one character at a time (eased per character = handwriting rhythm)
   with a chalk-tip dot leading; `ChalkLine` draws rough strokes (`roughLine/roughEllipse/roughRect`): yellow circles
   around the answer, double underlines, arrows (`arrowHead`), a pink cross-out, `CHECK` ✓, `Hatch` fills, `ChalkStamp`
   ("RAPI!", "TEORI", "BATAL") that slams 1.45 → 1. Every number lands ON its spoken word.
2. **Eraser wipe = the scene transition** — the felt eraser hops off the tray, sweeps three rows (L→R, R→L, L→R) in
   0.55 s leaving flat dust streaks + falling specks, flips back and lands with a squash (`eraserFor(t, wipes)`). The next
   scene is already written **behind** the eraser (`BoardScenes`: `Wiped` + `Reveal`) — the board is never bare.
   **Only if the new chalk starts while the eraser is still sweeping** (v1.15 buyer test: a wipe that ended 0.5 s before
   the next write left a blank green board for a second). Schedule each wipe to END on the scene's first cue word:
   `w0: wipeTo(C.at('Archimedes'))` (0.55 s sweep), and give every scene `first: <its first write time>` —
   `BoardScenes` then throws if a wipe leaves the board bare longer than `BARE_BOARD_MAX` (0.25 s). A scene whose first
   spoken item comes late gets a chalk title written during the wipe instead.
3. **The class reacts** — Dodi's hand shoots up with a chalk cloud "KENAPA NGGAK 100?" (`SpeechCloud`), giggles
   (`laughBob`, "HA!" `Mark`s), "aha" finger + `Bulb`, a student counting on fingers; the teacher points with a 2-bone IK
   arm (`aimAt` → `aim/aimW`, a `tap` bump on each number), shrugs, nods, scratches his head, waves at the end.
4. **Camera push class ↔ board**, plus **slide-up inserts** (`insertY` + `InsertPanel`): the counting hand (`BigHand`,
   thumb walks the 12 finger segments with numbered `CountDisc`s, the other hand folds five fingers) and a notebook page
   (`NotebookPage` + `PencilHand` following `chalkTipX`).
5. **Chalk that runs off the board** (gag): the same `ChalkText` drawn again on the wall with `outline` and no grain,
   clipped to the wall area, continues past the frame.

**Kit (`src/styles/papan/kit.tsx` + `./props`).**
- kit: palette `PAP`, fonts `CHALK`, `HEAD`, `OLW`, `usePapFonts`, `measure`, `chalkW`; timing `clamp01`, `lin`, `eio`,
  `eout`, `pop` (0 → 1.12 → 1), `popIO` (pop in + swell-out), `hold(t, a, b, ramp)`, `lidAt` (blinks), `squash`;
  chalk `ChalkDefs` (grain + batik patterns), `ChalkText` (id must be UNIQUE: it names a clipPath; `grain`, `outline`,
  `double`, `tip`), `chalkTipX`, `ChalkLine`, `arrowHead`; board `BOARD`, `BoardBack`, `Tray`, `Eraser`, wipes `Wipe`,
  `ROWS`, `sweepPos`, `wipeRemain`, `wipeDone`, `Wiped`, `Reveal`, `EraserState`, `ERASER_REST`, `eraserFor`,
  `WipeDust`, `DustSpecks`; room `Room` (`x0/x1`), `Bunting`, `Clock`, `Window`, `TeacherDesk`, `Desk` (`notebook`,
  `closed`), `cloudPath`; characters `Kid` (`KidLook` skin/hair spike|bob|buzz/bow; `Mood` smile|grin|o|flat|worry; arms
  `KID_ARMS` rest|cheek|raise|write|chin + `mirrorArm`, `lerpArm`; hands `HandKind` ball|open|thumb|one; `pencil`,
  `bob`, `sy`), `Teacher` (`aim`/`aimW` pointer IK, `tap`, `shrug`, `nod`, `tilt`, `talk`, `rArm`/`rW`/`rHand` with
  `TEACH_ARMS` up|wave|head|palm, `bounce`), `pointerArm`, `teacherLocal`, `handShape`, `Mark` ("?", "!", "HA!"),
  `Bulb`; screen type `Title` (thumbnail slam), `Caption`.
- props: set `CLASS` (`ClassLayout`: room, view, floorY, boardX, clock, bell, windows, bunting, teacherDesk, teacher,
  kids, cams), `useClass`, `boardPt`, `ClassSvg`, `ClassroomBack` (wall, bunting, windows, bell `ring`, ticking clock),
  `KID_LOOKS`; board `BoardScenes` + `BoardScene`, `rowLayout`, `ChalkRow`, `PencilLine`; inserts `insertY(t, in, out, d,
  h)`, `InsertPanel`, `DeskTop`, `NotebookPage`, `PencilHand`; hand `BigHand` (`bend`, `fold`, `thumbTarget`, `thumbW`,
  `thumbFold`, `hi`), `HAND`, `segPoint`, `fingerTip`, `THUMB_REST`, `thumbPose`, `handToScreen`, `CountDisc`, `Pill`;
  chalk drawings `ChalkStamp`, `CHECK`, `Hatch`, `wedgePath` (clock pizza), `starPath`, `crescentPath`, `wedgeOne` /
  `wedgeTen` (cuneiform), `handOutline`, `pyramidPath`; `SchoolBell`, `SpeechCloud`; acting `talkAt(t, words)`, `bump`,
  `blinkTimes(seed)`, `laughBob`, `aimAt(t, aims, rest)`.

**Reference episode.** `references/examples/PAPAN_Kenapa-1-Jam-60-Menit.tsx` (98.9 s, 11 board scenes + 2 inserts, one
classroom): wall-clock close-up (ticking) → the board writes "1 jam = 60 menit", Dodi asks "kenapa nggak 100?" (chalk
cloud) → wipe → chalk map of Mesopotamia (Tigris/Efrat, "± 4.000 tahun lalu") → Sumeria → Babilonia, clay tablet with
cuneiform wedges, "basis 60 / bukan 10" (Budi shows ten fingers) → "60 gampang dibagi": ÷2 … ÷30 each written and circled
on its spoken word, "semua bulat ✓" → "100 ÷ 3 = 33,333…" runs off the board onto the wall, the class laughs, the
teacher scratches his head → clock pizza ½ = 30, ⅓ = 20, stamp "RAPI!" → Sari looks at her hand → insert: thumb counts
12 segments, the other hand folds 5 fingers → board 12 × 5 = 60, stamp "TEORI", "belum ada bukti pasti" → "24 JAM?" →
Egypt: pyramids, sun with 12 rays, 12 stars popping one by one → insert: Budi's notebook 12 + 12 = 24 → French decimal
clock 1793–1795, crossed out + "BATAL", class laughs on "Nggak laku" → the teacher points at the real wall clock,
"matematika umur ribuan tahun", school bell, kids cheer, title "1 JAM = 60 MENIT" end card.

**Captions.** `<Caption t pages />`: Baloo 2 800, 64 px (landscape 60), white with a 12 px dark outline + hard 5 px drop,
the spoken word chalk-yellow, all on a flat dark `#2B1D14` pill (it keeps the caption clean over desk props: books,
apple, pencil cup). Portrait top 1572; landscape top H − 196, max 1400 px wide. 3 words / 18 chars per page
(`pagesFor(words, 3, 18)`). Frame-exact. Keep faces out of the caption band: the layout's wide station puts the kids'
heads above it.

**Transitions.** Board → board: the eraser wipe (never a cut). Class ↔ board: camera push/pull 0.5–0.7 s in a pause.
Inserts: slide up from the bottom (0.4 s ease-out) with a dark edge, leave upward; inside an insert, a horizontal pan
from one hand to the other. End: wide class + `Title` slam + bell. Never a cut to black.

**Sound.** `npm run style-sfx -- papan` → `chalk` (+ `chalk2`, `chalk3` variants), `squeak` (chalk squeak accent),
`erase` (felt eraser sweep ~0.7 s), `tap` (wooden pointer on the board), `pop`, `ding` (aha bell), `tick` (clock),
`page` (notebook page), `whoosh`, `stamp`, `bell` (school bell ~1.5 s), `dong`. Typical budget ≈ 0.65 × duration in
seconds (the demo: 66 cues in 99 s = 40/min): one `erase` per wipe, `chalk` on the key numbers only (not every word),
`tap` on the pointer hits that matter, `ding` on each payoff ("bulat", "12 ruas", the circled answer), `stamp` on stamps,
`pop` for clouds/marks/laughs, `page` in/out of inserts, `tick` for the clock, `bell` at the end. Music
(`npm run style-score -- papan …`): warm classroom, 96 BPM D major — ukulele strums, plucked bass, shaker, marimba answers;
mood `curious` = a modal ostinato over a drone + frame drum (Mesopotamia/Egypt); `dark` = a deflated comedic vamp (pair
with an `accents` deflate for a flop: "nggak laku"); `calm` = marimba arps + soft strums for the ending.

**Pitfalls (learned on the demo — each was a real fix).**
- **Never a bare board after a wipe.** The next scene must start writing during the wipe (`BoardScenes` reveals it only
  where the eraser has passed); keep ≥ 1 line already written at the moment the camera lands on the board.
- **One string per equation line.** Separately measured Kalam segments drift: write "1 jam = 60 menit" as ONE
  `ChalkText` (use `cps` so the "60" lands on its word); use `ChalkRow` only for segments that appear on different words.
- **Unique ids.** Every `ChalkText`, `Wiped`, `Reveal`, `Hatch` id becomes a clipPath id: a duplicate makes text vanish.
- **Hatching with irregular spacing** (built into `Hatch`): a perfectly regular stripe period strobes under camera moves.
- **Pointer by angle.** The teacher's pointer direction is blended by angle (a vector lerp collapses mid-swing and whips
  the stick round) — use `Teacher aim/aimW`, don't animate the stick yourself; `aimAt` glides between overlapping aims.
- **No per-frame jitter.** Laughs are a smooth 3 Hz bob (`laughBob`), the clock ticks one eased 6° step per second, blinks
  come from `blinkTimes(seed)` (different seeds so the kids never blink together). Thin chalk lines + the batik pattern
  flag `flicker-scan` during fast pushes: keep pushes ≥ 0.5 s and in the pauses.
- **The thumb never hairpins.** `thumbPose` stretches a little for far segments and foreshortens for near ones; glide the
  thumb target between segments 0.12–0.14 s before each count.
- **Captions over desk props** were unreadable without the dark backing pill — keep it.
- **No clipping between characters and props.** Kids sit behind their desks (draw `Kid` then `Desk`); the cloud's tail
  points at the asker's head and never covers the teacher's face; a raised hand stays below a cloud.
- **Re-cast every film.** `KID_LOOKS` (Sari, Budi, Dodi) and the teacher are the demo cast: change skins/hair/bow and
  names per film, and vary who asks/laughs. The board texts and the "1 jam = 60 menit" lesson belong to the demo.
- Facts on the board are checked like any other text; a theory is written as "TEORI" + "belum ada bukti pasti".

**Performance.** Flat SVG, no filters; one 2600×4200 (landscape 4600×4200) world SVG + screen-space inserts. Chalk grain
is a static pattern. Renders at normal speed on a laptop.

**HALUS (v1.16, level full).** `PapanStage` (kit.tsx) wraps `<World>` and drifts the classroom in screen space on top of the camera stations (scene starts = the camera moves). Full adds soft brown contact shadows under the teacher's feet and the teacher desk, a soft drop shadow behind the board, idle squash + head sway on teacher and kids (the pointer target is compensated, the stick still lands on its board point) and `HalusLightDiv` over the room. The felt-eraser wipe (`BoardScenes`/`wipeTo`) stays the board change; slide-up inserts become a zoom-dissolve with a slow pull-back via `papanInsert()` → `<InsertPanel {...ins}>`. Title and Caption stay still. `{halus: "off"}` = v1.15 exactly.

#### Landscape 16:9 (v1.15) — PAPAN

Wide reference: `Look-PAPAN-Wide` (`src/styles/papan/demo.tsx`, 8 s).

- `const L = useClass()` → `CLASS.landscape`: a wider room (x −2300…2300, world SVG via `ClassSvg`), bunting low (y −30)
  either side of the board, the wall clock + bell LEFT of the board (≈ (−930, 150)) instead of above it, windows at
  x −1640 and 1300, board at the same place (boardX −480), teacher right of the board (765, 1600).
- The three students sit nearer the camera: desks at x −1150 / 0 / 1150, y ≈ 2042–2060, scale 1.3 — in the wide
  station (`L.cams.wide` = (0, 1080) × 0.46) their heads sit at screen y ≈ 620–790, above the caption (top 884), and the
  board fills the top half.
- Board station (`L.cams.board` = (240, 640) × 0.78): the board left of centre (≈ ½ the width), the teacher waist-up on
  the right third — the board ⅔ / character ⅓ split; the caption lands on the tray, not on the chalk.
- A title slam on the wide shot goes at y ≈ 556 (one line, ≤ 96 px) between the board's tray and the kids' heads;
  portrait y ≈ 1000.
- Inserts: `insertY(t, in, out, 0.4, fr.H)` + `<InsertPanel y>` (full-frame, slides up the frame height). The counting
  hand goes left of centre (≈ (700, 1210) × 1.3, wrist below the frame) with its pills in the right third (x ≈ 1420);
  a notebook page: `NotebookPage x y w h` sized to ≈ 1100 × 900 left, the pencil hand from the right.
- Speech clouds go beside the asker on the free side (Dodi on the right → cloud ≈ (1560, 1080), tail down-left), never
  over the teacher.

---

