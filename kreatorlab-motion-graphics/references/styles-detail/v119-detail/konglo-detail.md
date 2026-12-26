# KONGLO — 2D business / empire documentary (v1.19) — full detail

Palette, kit/props/sets API, casting, world/camera construction, sound lists, performance, reference-episode beats, pitfalls, and landscape framing for this look. Essentials and routing are in `../v119.md`; open this file with `muse.read` before building the look.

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
