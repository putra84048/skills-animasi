# CUAN — deadpan finance cartoon (v1.19) — full detail

Palette, kit/props/sets API, casting, world/camera construction, sound lists, performance, reference-episode beats, pitfalls, and landscape framing for this look. Essentials and routing are in `../v119.md`; open this file with `muse.read` before building the look.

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

**Do / don't.**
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
