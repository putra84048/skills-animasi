# INFRASTRUKTUR kit — big built things explained on site (style 24)

Read [references/infrastruktur.md](../../references/infrastruktur.md) first (identity, facts rules, acts, overlay grammar,
avoid). This file is the map of the code that `node SKILL_DIR/new-project.mjs <folder> --kit=infrastruktur` copies into
`src/kits/infrastruktur/` (plus the four OFL fonts into `public/fonts/`).

## What is here

| File | What it gives |
|---|---|
| `skin.tsx` | **The script clock** `voice(script, words \| null)` → `at("phrase")`, `after("phrase")`, `caps()`, `end`; fonts (`useFonts`); palette (`ORG`, `SLATE`, `LOAD`, `COOL`); overlay parts: `Skin`, `Header`, `Tags`, `Pin`, `leaderSvg` + `leaderChip`, `dimSvg` + `dimValue`, `arrowSvg`, `NumberCard`, `SummaryCard` (+ `summaryIn`), `Captions`, `win`. |
| `ciri.ts` + `ciri.json` | **The creator's own look**: a seed picks accent colour, card tone, marker shape, caption style, corner radius, kicker mark, title-keyword style, chip edge and the hero vehicles' colours (≈ 300.000 combinations). See *Ciri and variety* below. |
| `outdoor.tsx` | `Outdoor` (sky dome with sun and clouds, sky light, shadow-casting sun, haze), `LOOKS` + `suasana()` (pagi / sore / mendung), `DAY_LOOK`, `worldBox` (UVs in world metres), `tileTex` (wrapping texture sized in metres), `rng`. |
| `site.tsx` | `useSiteMats()` (section materials: cut concrete, lean concrete, gravel, fill, soil, clay, rock; grass, rice fields, city ground, facades, water; steel, concrete, glass, accent, seam…), `Land` (verge + land both sides of a footprint: `sawah` \| `rumput` \| `kota`), `Strata` (layer boxes whose +x faces are the section), `Seam` (the cut line), `Trees`, `Village`, `Buildings`, `Water`, `Hills` (+ volcano), `std`, `UNIT`, texture helpers `speck` / `stones`. |
| `kendaraan.tsx` | `Truck` (three axles, `TRUCK` sizes), `Car`, `Person` (1.7 m, for scale), `Wheel`, `rbox` / `RB` (rounded boxes by exact size). |
| `struktur/tol.tsx` | Toll road: `TOL` sizes, `TolBlock` (pavement layers, barrier, rails, lamps; the liftable panel), `TolDowels`, `Overpass`, `Gantry`. |
| `struktur/rel.tsx` | Railway: track bed, sleepers, rails with a real profile, a fish-plated joint, a train. Reusable under any rail subject: `RelBed` (bed block, `painted` for the far look), `RelLurus` (a rail), `Bantalan` + `sleeperXs`, `Bogie` / `Roda` (wheelsets for a new train), `prism` (sloped layers), `SunBias` (shadow bias for close work), `REL` sizes. |
| `struktur/menara.tsx` | Lattice transmission tower: members generated between node points, cross-arms, insulators, sagging conductors, a line of towers, pad-and-chimney foundations, stepped ground. |
| `struktur/jembatan.tsx` | Girder bridge over a river: abutments, piers and caps, I-girders, deck, laminated bearing pads (one in section), expansion joints, sloped banks; one span lifts. |
| `example/Tol.tsx` (+ `tol.vo.ts`) | The narrated reference film: ground-block cut, layers with brackets, load wedge, lifted panel. **Start from this one.** |
| `example/Rel.tsx`, `Menara.tsx`, `Jembatan.tsx` | Test films on a planned read: a detail slid off (rail joint), a tall subject + ground cut under legs (tower), water + city + underside + lifted span (bridge). |

## The script decides, not the kit

The four structures are examples of how to build, not a menu. Whatever the buyer's script is about, build THAT:
- **Never bend the script to a structure that exists** (a script about a dam does not become a toll road with water; a
  commuter train is not `Rel.tsx` with new captions), never suggest another topic because it is "already supported",
  and never drop a sentence because the kit has no part for it.
- **Not in the kit → build it**: a new `struktur/<name>.tsx` (and vehicles, props, a site) from the kit's pieces —
  `worldBox` / `Strata` for anything layered, `rbox` for bodies, instancing for repeated members, `Land` / `Water` /
  `Buildings` / `Trees` for the place. Budget one extra stills round; say once, plainly, that this subject is being
  built fresh so the first pictures may need a correction.
- **The acts follow the script too.** Not every film has a ground cut or a lifted piece: use the moves the script calls
  for (a part slid off, a section, a comparison, a failure scenario, a flow drawn along the structure) and leave out the
  rest. Order and count of beats come from the sentences.
- **Only the grammar is fixed**: metre scale on site, the script clock, the skin in the creator's ciri, facts with
  sources, the QA gate.
- A script that is not infrastructure at all (a hand-held object, a story with characters, a size comparison) belongs
  to another style — choose that style, do not stretch this one.

## Making a film from a buyer's script

1. **Facts** — a fact sheet with a source for every number that will be on screen (references/infrastruktur.md › Facts first).
2. **Pick the nearest structure file**; a new subject gets its own `struktur/<name>.tsx` built the same way (real layer
   boxes via `worldBox` / `Strata`, pieces that lift as groups, generic shapes). Never edit the shared files for one film.
   The film itself goes in `src/films/<Name>.tsx` and is registered in `src/Root.tsx` next to `<InfrastrukturFilms />`:
   `<Name>Preview` (PRESETS.preview) and `<Name>Final` (PRESETS.final) of the one component, as `Films.tsx` does.
3. **Script → clock.** `const S = voice(SCRIPT, vo.words, { duration: vo.duration })` with the recording's
   `public/audio/<name>.timing.json` (`npm run vo`, whisper word times), or `voice(SCRIPT, null)` until the voice exists.
   Name the anchors once: `const T = { cut: S.at("Kita potong"), l1: S.at("Paling atas"), … }` — a phrase must be in the
   script exactly. **Every** rig key, event, chip, tag, sound cue and the film length (`S.end + 2.4`) is written from `T`,
   never as a bare second. Changing the script or re-recording then moves the whole film with it.
4. **Rig** — keys `[t, tx, ty, tz, az, el, dist, fov]` from `T` (`az` 0 = the camera stands on the +z side of the
   target, 90 = on the +x side, looking back down the structure; `el` = degrees above the target); a tracked subject:
   keys in the frame of the subject at rest + `follow(t)` (see `Tol.tsx`; `Rel.tsx` blends the speed so the drone never
   reverses). A portrait frame is narrow (≈ 0.3 × the distance wide at fov 30–34): two things that must share a shot
   have to line up in depth, so place them for the camera before building around them. Hold the camera still (two identical `"hold"` keys) while thin details are near a
   frame edge or a lattice fills the frame.
5. **Scene** — `<Outdoor>`, the far block (keeps the cut), scenery, the near block in a group that sinks, the subject in
   `<Solid>`, `<CameraRig near={0.4} far={3600}>`, `<Post aoRadius={0.6}>`.
6. **Overlay** — inside `<Skin>`: `Header` (one beat per sentence group), `Tags`, pins/chips/brackets/arrows from
   `projector(shot, lay.w, lay.h)` points, `NumberCard`, `SummaryCard`, `Captions caps={S.caps()}`.
7. **Sound** — `useSoundPlan` with cues from `T` (see each example).
8. **Check** — stills at every beat → `node scripts/qa-scene.mjs --comp=<Name>Preview --cuts=` → final:
   `node scripts/render-final.mjs --comp=<Name>Final --out=… --vo=public/audio/<name>.mp3 --sound`.

## Ciri and variety — so two buyers never publish the same-looking film

Three layers, from "who made it" to "which film":

1. **Ciri (per creator, automatic).** `new-project.mjs --kit=infrastruktur` makes a seed once per computer
   (`~/.kreatorlab/ciri.json`) and copies it into the project's `src/kits/infrastruktur/ciri.json`. `ciri.ts` turns it
   into the skin: accent, card tone, marker, caption style, corners, kicker mark, keyword style, chip edge, vehicle
   colours. Same seed → same look in every film of that creator (their channel stays recognisable); another buyer's
   seed → another look. Never set the seed to 0 for a buyer (0 = the kit's house look, used by the example films), never
   copy a seed from another project, and never "tidy" the look back toward the examples.
2. **Preset Kreator (per creator, chosen).** A preset's brand colour or habits pin knobs in `ciri.json`
   (`{"seed": 48210577, "aksen": "#12B886", "teks": "blok"}`); pinned values win over the seed. "Ganti warnaku jadi
   hijau" / "teksnya jangan pakai kotak" are edits of this file, saved to the preset when the buyer asks.
3. **Variety (per film).** Before planning, `node SKILL_DIR/scripts/variasi.mjs lihat infrastruktur`, then choose for
   THIS film what the last three did not use: the place (`Land kind` sawah / rumput / kota, river, hills, village or city
   blocks, `seed` of `Trees` / `Village` / `Buildings`), the time and weather (`suasana("pagi" | "sore" | "mendung")`),
   the camera opening (high drone down the line, low tracking beside the subject, a rise from the detail), and what is
   opened (ground block sunk, a part slid off, a span lifted, a piece in section). Record the film with `catat`.

What makes a film the buyer's own before any of that: **their subject and their script**. A script about a commuter
train is not `Rel.tsx` with new words — it gets its own train (an electric unit with pantographs, the overhead line and
its poles, a platform), its own facts and its own acts, built in a new `struktur/<name>.tsx` from the kit's pieces. Copy
the kit's structure; never ship an example's subject, numbers, set or camera path as a buyer's film.

Try a look without touching files: `PROPS='{"ciri":{"seed":4821057},"suasana":"sore"}' node scripts/stills.mjs out/x 6s,21s TolPreview`.

## Known behaviour

- **The sinking block and the QA scan:** when the near block's surface leaves the bottom of the frame at full speed the
  video scan can raise one `LONCAT` CHECK on the bottom strip. Open the strip; if it is only that, record it as the
  designed change it is ("ok: the near ground block sinking on the cut…"). Anything else is a real fault.
- **A transcriber spells numbers as digits** ("30 cm" for "tiga puluh senti"): `voice()` aligns what matches and
  interpolates the rest; captions always show the script's own words.
- **Thin members** (lattice bars, wires, dowels, bolts) are drawn thicker than life so they survive at phone size — keep
  the tag ("ukuran batang diperbesar") up in every shot where they are visible.
- **Shade under a deck or inside a pit** reads only by sky light: keep those surfaces light and the sun low on the
  camera's side.
- Portrait only is checked. Landscape follows production-kit.md › Landscape and needs its own stills round.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠