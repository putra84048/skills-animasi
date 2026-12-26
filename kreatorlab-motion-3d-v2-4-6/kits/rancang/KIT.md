# RANCANG kit — a thing designed in front of you, one problem at a time (style 25)

Read [references/rancang.md](../../references/rancang.md) first (identity, the ladder, facts rules, overlay grammar,
avoid). This file is the map of the code that `node SKILL_DIR/new-project.mjs <folder> --kit=rancang` copies into
`src/kits/rancang/` (plus the outdoor stage, site and rounded-box helpers it shares with INFRASTRUKTUR into
`src/kits/infrastruktur/`, and the four OFL fonts into `public/fonts/`).

## What is here

| File | What it gives |
|---|---|
| `skin.tsx` | **The script clock** `voice()` (re-exported from the core); **the cut camera** `bidikan(shots, end)` → `at(t)`, `index(t)`, `cuts`; the creator's look (accent, paper band, label colour, corners, keyword and caption style from `src/ciri.json`); overlay parts: `Skin`, `Header` (kicker MASALAH / KENAPA? / SOLUSI + title with one `*keyword*`), `Catatan` (ILUSTRASI and small notes), `Hujan` (rain over the picture), `labelSvg` + `labelPill`, `Fakta` (a number card), `Zoom` (×N badge of a micro shot), `Cepat` (fast-forward badge), `panahSvg`, `retakSvg` (cracks), `Meter`, `Captions`, `win`. |
| `orang.tsx` | **Low-poly people** (grown-up proportions, faceted head and chunky hair, open shirt over a tee, shorts, angular limbs; 1.71 units at `skala` 1, default 1.1): `Orang` (rupa, pose, raut, things held in `kanan` / `kiri`), `POSE` (berdiri, pinggang, panik, sorak, tunjuk, tunjukBawah, garuk, hidung, dongak, angkatBahu, raih, duduk, jongkok), `campur(a, b, k)`, `jalan(metres)`, `hidup(pose, t)`, six `RUPA`. |
| `bangunan.tsx` | **The building that opens**: `Denah` (footprint, storeys, column lines, `bawah` = basement storeys) → `Bangunan` (frame of columns, beams, slabs; walls; `buka` removes the front; `depan` "rumah" \| "ruko"), `AtapPelana` (a gable roof, with `Bangunan datar={false}`), `PelatLendut` (a slab that sags), `Tanah` (`potong` cuts the ground at the front plane, `lubang` digs a pit, `atas` / `sisi` its surface and dug faces), `Pondasi` (follows a basement down), `Jalan` (`lebar`, `marka`); furniture `Kasur`, `Sofa`, `Meja`, `Lemari`, `Tanaman`; plumbing `Pipa` (a polyline), `Aliran` (water beads that reach `sampai` 0…1 of the path), `diJalur`; `useMatBangunan`. |
| `lingkungan.tsx` | **Where it stands**: `Lingkungan tempat="perumahan" \| "kota" \| "kampung"` (neighbours on both sides of the plot, the backdrop, trees, hills; `seed` per film). Another place (a slope, a riverbank, a coast) is written per film from the same pieces. |
| `bagian/toren.tsx`, `bagian/basement.tsx` | The two example films' own parts: tank, float switch, stand, pump, meter, shower, overflow · retaining walls, slumped soil, ramp, crest, waterproof skin, sump. **A pattern, not a library.** |
| `example/Toren.tsx` | Reference film 1, "Pasang toren di atap" (≈ 63 s, 18 shots, four rounds): a house in a housing estate, things added on and in a finished building. **Start from this one.** |
| `example/Basement.tsx` | Reference film 2, "Parkir di basement ruko" (≈ 55 s, 13 shots, three rounds, one without KENAPA?): a main road in a city, a plot that is empty at the start, a pit, a building that rises mid-film, a ramp, rain and a flood, a car that drives. Made from another script with the same kit, to show what a script changes. |
| `Films.tsx` | Registers `TorenPreview` / `TorenFinal` and `BasementPreview` / `BasementFinal`. |

## The script decides, not the kit

The house and the tank show how to build; they are not a menu. Whatever the buyer's script designs, build THAT:
- A hotel pool, a basement, a fish pond, a septic tank, a rooftop garden, a solar roof, a kost with ten bathrooms, a
  warung on a slope: a new `Denah` (storeys, bays, sizes), its own rooms, and a new `bagian/<name>.tsx` with the parts
  the sentences name. Never re-skin `bagian/toren.tsx`, never bend a script toward a water tank, never drop a sentence
  because no part exists for it.
- Every MASALAH needs a thing that visibly goes wrong (it sags, leaks, overflows, turns green, falls short) and every
  SOLUSI a part that visibly arrives. If the script names it, model it — a part is 10–40 lines of rounded boxes.
- The number of rounds, their order and whether a round has a KENAPA? come from the sentences.
- Only the grammar is fixed: the ladder header, one shot per beat with hard cuts, toy people who react, the building
  opened when the inside matters, the script clock, facts that are true, the QA gate.

## What the script decides (and where it goes in the code)

| The script says | In the film |
|---|---|
| where ("di perumahan", "pinggir jalan raya", "di kampung", "di lereng") | `Lingkungan tempat`, `Tanah atas`, `Jalan lebar marka`, `suasana()`; a place that is not there is written per film |
| what building (rumah 2 lantai, ruko 3 lantai, kost, gudang) | the film's own `Denah` (footprint, `lantai`, `tinggi`, `kolom`, `bawah`), `depan`, colours through `useMatBangunan`, rooms and furniture |
| whether it exists at the start | mount it from its anchor on (film 2: an empty plot, a pit, then the building rises) |
| each MASALAH / SOLUSI | a state function of `t` + a part in `bagian/<name>.tsx` |
| how many rounds, with or without KENAPA? | the `BABAK` list and the shots; nothing in the kit counts rounds |
| who is in it | `RUPA[i]` per person, their position, pose and face per shot |
| weather, time skips, vehicles | `Hujan`, `Cepat`, `Car` / `Truck` from the shared vehicles |

Two films in the kit were made this way from two unrelated scripts; a third must not look like either.

## Making a film from a buyer's script

1. **Facts** — one line per claim with its basis (references/rancang.md › Facts first). A number on screen must be true
   as written ("≈", "sekitar" when rounded).
2. **Script → clock.** `const S = voice(SCRIPT, vo.words, { duration: vo.duration })` (or `voice(SCRIPT, null)` until
   the voice exists); `const at = (p) => Math.round(S.at(p) * 30) / 30` (anchors on the 1/30 s grid, so a beat, its cut
   and everything that switches with it fall on the same frame at 30 and 60 fps); `const T = { retak: at("Tapi dak"), … }` — one anchor where each beat's first word is spoken,
   plus one for every event inside a beat. No bare seconds anywhere; length = `S.end + 2.2`.
3. **Babak** — the header list: `{ a: T.x, jenis: "MASALAH" | "KENAPA?" | "SOLUSI" | your own, judul: "… *keyword* …" }`.
   Titles ≤ 26 characters, exactly one keyword.
4. **Shots** — `bidikan([{ id, a, dari: [tx, ty, tz, az, el, dist, fov], ke }], SECONDS)`: one per beat (two when a
   beat has two things to show), each a slow move from `dari` to `ke`; cuts land on the anchors. `az` 0 = from the
   front (+z). Portrait at fov 30 shows a width of ≈ 0.30 × dist and a height of ≈ 0.54 × dist; the paper band covers
   the top 20 %, captions sit at 67–76 %: keep the action between 25 % and 65 % of the height.
5. **State** — everything that changes is a function of `t` written from `T` (where the tank is, how far the slab
   sags, how far the water gets, what colour it is). Things that exist only from some beat on switch on a cut or pop
   in with a scale; `buka` and `Tanah potong` switch on cuts only.
6. **People** — per shot: position, heading, pose (blend with `campur` from the previous pose to the reaction on the
   word), face. The owner reacts to every problem and enjoys every fix; someone inside the building lives with the
   problem. A held thing goes in `kanan` / `kiri`, never as a separate object near the hand.
7. **Overlay** — inside `<Skin>`: `Header`, `Catatan`, labels (anchor in the world, pill offset in pixels — check
   every one in a still: inside the frame, not on a face, not under the captions), arrows, `Fakta`, `Zoom`, `Cepat`,
   `Captions`.
8. **Sound** — `useSoundPlan`: a soft `whoosh` per cut, one cue per event from `T`, a mood per beat (MASALAH `tegang`
   or `misteri`, SOLUSI `kagum` or `ceria`, the end `hangat`).
9. **Check** — stills at every shot → `node scripts/qa-scene.mjs --comp=<Name>Preview --cuts=<the cut times> --concurrency=1`
   (the film exports its cuts: `TOREN_CUTS`) →
   `node scripts/render-final.mjs --comp=<Name>Final --out=… --vo=public/audio/<name>.mp3 --sound`.

## Ciri and variety

- **Ciri (per creator, automatic):** the project's `src/ciri.json` seed picks accent, band tone, label colour, corner
  radius, keyword style and caption style (`skin.tsx`). Seed 0 = the house look (blue accent, cream band, yellow
  labels). Never reset a buyer's seed, never restyle a film toward the example. A Preset Kreator pins knobs
  (`"aksen": "#12B886"`, `"label": "putih"`, `"teks": "tebal"`).
- **Per film:** the building (storeys, bays, wall and accent colours through `useMatBangunan`), the people
  (`RUPA[i]`, or the film's own colours), the neighbourhood (`Village` / `Buildings` / `Trees` seeds, hills), the time
  of day (`suasana("pagi" | "sore" | "mendung")`), which side the opening shot comes from. Before planning:
  `node SKILL_DIR/scripts/variasi.mjs lihat rancang`; after delivery `catat`.

## Known behaviour

- **Run the scene QA with `--concurrency=1`.** People and parts are mounted per shot; with two render tabs each tab
  numbers its meshes differently and the scan reports a one-frame "flick" two frames after every cut. One tab gives
  the true result (the example: PASS).
- **Underground parts stand in front of the cut.** In a section shot the soil fills everything behind the cut plane,
  so a tank, a pit, a well shaft or a pipe is placed with its open face 0.1–0.6 m in front of that plane (pipes at
  `z1 + 0.2`), the way footings stand out of the soil face.
- **Never swap a material to change a colour** (it is a one-frame jump): lerp the colour of one material with `t`.
- **Nothing may appear all at once.** A flat sheet of water that rises through a floor changes the whole floor in one
  frame: tilt it by ≈ 0.01 rad so it creeps across. A block that becomes visible at full size is a pop: grow it from
  zero thickness. Use `ease.inOut` for anything that rises; `ease.out` starts at full speed and reads as a jump.
- **Video-scan CHECKs that are designed** in the example and in most films of this style: a part dropping in from
  above the frame (the comparison car, a lid), water beads and falling drops, beads passing the frame edge. Open each
  strip; write "ok: …" only for those. A flicker on a flat face is two coplanar faces — move one by 1–3 cm.

- **Three things buyers notice first** — check them in stills before the final: a held thing is inside the fist
  (`kanan` / `kiri` guarantee it); nobody stands inside a wall, a pipe, furniture or another person (a pipe in front of
  a face reads as a pipe through the head: move the person); the film renders at a sane speed (the example: no
  transparency, one shadow map, ≈ 60 draw groups).
- Water is opaque on purpose (a toy look, and no sorting faults). A cut tank shows its water as a flat face.
- A sagging slab crosses its beam at the front; the cracks are drawn in the overlay. Keep the ILUSTRASI note up.
- The first still of a `stills.mjs` run can come out before the sky is baked (a flat blue frame): render it again
  before judging it.
- Portrait only is checked. Landscape follows production-kit.md › Landscape and needs its own stills round.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠