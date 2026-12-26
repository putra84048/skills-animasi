# PANELVERSE kit — retro pop comic films directed per script

`node SKILL_DIR/new-project.mjs [folder] --kit=panelverse` copies the starter plus this kit (its `src/` into `src/`, `scripts/` into `scripts/`, `public/` into `public/`; the source ships packed, so never copy it by hand). It adds `src/kits/panelverse/`, `src/pv-stories/`, the comic fonts (OFL, `public/fonts/pv-*`) and six scripts, and needs only the starter's packages. Node ≥ 22.13 (story files are TypeScript loaded with type stripping; `pv-make.mjs` adds the flag itself on 22.13–22.17).

| Folder | Content |
|---|---|
| `engine/three/` | `materials.ts` (HalftoneMaterial: cel bands + screen-locked Ben-Day dots + hard spec + dot-only print + object-space clip; InkOutline: constant-pixel inverted hull), `Toon.tsx`, `ComicStage.tsx` (ThreeCanvas + camera rig, preview scale), `rig.ts` (pose / expression model, 23 expressions, two-bone IK), `looks.ts` + `ComicCharacter.tsx` (parametric cast: 11 hair styles, 7 tops, 3 bottoms, 5 builds, accessories; 12 preset looks), `library.tsx` (58 inked objects), `sets.tsx` + `setTypes.ts` + `setPresets.ts` (interior / exterior / stage sets, 10 presets, anchors, `registerItems`), `props.tsx` (phone screens, balloon cards, `Sign`), `storyProps.tsx` (thought cloud, steam, spotlight, cliff, heart, shatter balloon, bakso bowl…) |
| `engine/panels/` | `geometry.ts` (quads, 12 layouts each with its landscape arrangement, `wideQuad` / `wideFit`, shards, page camera — pure), `LivingPanel.tsx` (panels, iris, shards, page camera) |
| `engine/fx/` | `ComicFx.tsx` (impact lettering, caption box, ink burst, speed lines, ink flood, flash, onomatopoeia, impact frame, stamp, shock lines, halftone wipe), `PaperTexture.tsx` |
| `director/` | `kit.ts` (the authoring API: word clock, cameras, `panel` + `enter` / `move` transitions, `fx`, `sfx`, auto sound, `story`, `wideStory` = the same story on the 16:9 page), `types.ts`, `lint.ts` (validity, safe zone, variety rules), `ShotRenderer.tsx`, `StoryPlayer.tsx` |
| `catalog/` | `PanelverseCatalog` — every item, look, expression, set, stage look, layout and FX on stills |
| `Films.tsx` | `<PanelverseFilms />` — every story as `<id>-preview` (540×960 @ 30, sound), `<id>-stills` (silent), `<id>-final` (1080×1920 @ 60), the same three as `…Wide` (960×540 @ 30, 1920×1080 @ 60), plus the catalog (`PanelverseCatalog`, `PanelverseCatalogWide`) |
| `src/pv-stories/` | one folder per video (`story.ts`, `elements.tsx`, `words.json`) + generated `registry.ts` |
| `scripts/` | `pv-make.mjs` (resolve → lint → sound → stills / preview / final → QA + REVIEW.md), `pv-sfx.mjs` (45 synthesised sounds), `pv-align.mjs` (word timings: whisper.cpp, or the script's clauses aligned to the VO's pauses), `transcribe.mjs` (shared transcriber), `tts.mjs` (macOS offline narration, with approval), `qa.mjs` (13 checks + contact sheets) |
| `examples/oke/` | `script.txt`, `story.ts`, `elements.tsx` — a format reference (overthinking → three scenarios → bakso reveal). Never copy its beats into another film. |

## Order of work (the voice comes first)
A PANELVERSE film is cut to its voice-over, word by word, so the files come in this order:
1. `src/pv-stories/<id>/script.txt` — the narration (naskah).
2. The VO: `public/audio/<id>.mp3` — the buyer's recording, or `tts.mjs` (only with approval).
3. `src/pv-stories/<id>/words.json` — word timings from the VO (`pv-align.mjs`, below); `pv-make` turns it into `words.ts`.
4. `src/pv-stories/<id>/story.ts` (+ `elements.tsx`) — every cue is `W.at("word")` on those words.
`pv-make.mjs` stops with the order printed when `words.json` or the VO file (`story.vo.file`, inside `public/`) is
missing; only `--places` runs without them (write the set first, look at its places, then the shots).
**Words spoken more than once:** `W.at("tembok")` is its 1st occurrence; `W.at("tembok", 2)` the 2nd (1-based, also
`W.end(word, n)`). The lint warns for every word that is spoken more than once and asked for without its number —
write `W.at("tembok", 1)` when the first is meant.

## Commands
```
node scripts/pv-align.mjs <vo.mp3> --id=<id> --out=src/pv-stories/<id>/words.json --script=<text>   # whisper.cpp if installed, else clause alignment
node scripts/tts.mjs <script.txt> public/audio/<id>.mp3 --words=src/pv-stories/<id>/words.json   # only with approval
node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --lint          # validity + variety lint only
node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --stills=2,5,8  # lint + sound + silent stills sheet
node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --preview       # 540×960 @ 30 with sound
node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --final         # 1080×1920 @ 60 + master + 13 QA checks + REVIEW.md (re-run resumes)
node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --final --hd    # kualitas maksimal (page at 1.5× + lanczos) — only when the buyer asks
node scripts/stills.mjs out/catalog 0,1,2,3,4,8,9,10,21,22,23,24 PanelverseCatalog 0.5   # the element catalog
```
Every render (preview, stills, `npx remotion render` directly, the QA scan) uses `KREATORLAB_CONCURRENCY` tabs
(default 4; `--concurrency=N` overrides). Lower it on a busy or small machine.

**Render profile of the final** (chosen per computer by the shared `scripts/render-final.mjs` + `scripts/perangkat.mjs`;
it prints `PROFIL RENDER: … · perkiraan ±N menit` after timing the first second): *standar* (default) = `<id>-final` drawn 1×, the canvases' own
MSAA keeps ink and halftone crisp, crf 14, AAC 320k; *hemat* = the same picture (no AO / DOF in this kit) with the
profile's tabs (1 on ≤ 8 GB RAM) — chosen by itself on light machines or when the estimate passes 20 min; *maks* =
`--hd` (or `KREATORLAB_QUALITY=maks`): `<id>-finalHD` (the page at RenderScale 1.5) lanczos-downscaled, x264 slow crf
14, AAC 256k. The final's tabs come from the profile (KREATORLAB_CONCURRENCY / `--concurrency=N` still win). Tell the
buyer the estimate in one plain sentence ("Render sekitar 4 menit.").

## Landscape 16:9 (`--wide`, only when the buyer asks for it)
9:16 is the default and is what a story is written for. Add `--wide` to any `pv-make.mjs` command to make **the same `story.ts`** on a 1920×1080 comic page — never write a second story:
```
node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --wide --lint           # lint of the wide page
node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --wide --stills=2,5,8   # out/<id>/stills-wide/_sheet.jpg
node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --wide --preview        # out/<id>/<id>_preview_960x540.mp4
node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --wide --final          # out/<id>/<id>_1920x1080_60fps.mp4 + out/<id>/qa-wide/
node scripts/stills.mjs out/catalog-wide 0,1,2,3,4,5,6,7,8,9,10,11,12,13 PanelverseCatalogWide 0.5   # the 12 layouts on the wide page, drawn and alive
```
`wideStory()` re-lays the page: stacked rows become columns side by side (twoUp, threeUp, fourUp; top → left), bigTop / bigBottom put the big panel left / right, diagonal splits left / right, columns and full pages stay; a quad of your own becomes a column (band), keeps its place (tall / page-sized) or its size (small block) — or give it a landscape twin with `pairWide(quad, wideQuad)`. Each panel's lens is re-fitted so its subject fills the new shape (`wideFit`; a full-bleed shot drops the top / bottom 8 % of the portrait picture). Lettering moves with the panel it sat on (beside the subject in a band → above / below it in a column) at 85 % size; speed and shock lines follow the picture. When a still shows lettering on a face or a neighbour panel, fix that cue only: `fx.impact(…, { x, y, size, wide: { x, y, size } })` (1920×1080 px). Portrait output is not affected by any of this.
`new-project.mjs --kit=panelverse` adds `<PanelverseFilms />` to `src/Root.tsx` (from `root.json`); after a manual copy `pv-make.mjs` does it on its first run. Other styles' compositions stay.

## Check the kit on a new machine
1. `node scripts/stills.mjs out/catalog 0,8,11,21,23,24 PanelverseCatalog 0.5` — items, cast, a set, stage looks, layouts and FX render.
2. With a TTS voice (macOS): `mkdir -p src/pv-stories/oke && cp SKILL_DIR/kits/panelverse/examples/oke/* src/pv-stories/oke/`, then `node scripts/tts.mjs src/pv-stories/oke/script.txt public/audio/oke.mp3 --words=src/pv-stories/oke/words.json` and `node scripts/pv-make.mjs src/pv-stories/oke/story.ts --stills=1.5,3.3,6.5,8.3,10.4,13` — a boy with a phone, a frozen panel, a 3-up page, a split, TAMAT!, a girl eating bakso. Delete `src/pv-stories/oke/` afterwards (it is not the buyer's film).

## Extending (development work, only when the buyer asks)
A new library item = one entry in `engine/three/library.tsx` (`desc` + `render`); a new set preset = data in `setPresets.ts`; a new look preset = `looks.ts`; a new FX = component in `fx/ComicFx.tsx` + a case in `director/types.ts`, `director/kit.ts` (`fx`, `soundsFor`) and `director/StoryPlayer.tsx`. Run `npx tsc --noEmit`, the catalog stills and the example after any engine change.

## QA gate

`scripts/pv-make.mjs` runs the shared QA gate (`scripts/qa-gate.mjs` → `qa-scene.mjs` + `qa-video.mjs`, copied into every
project by `new-project.mjs`; see `references/quality-gates.md` › QA gate): after `--preview` as a report, before
`--final` as a stop (`--force-qa` / `--no-qa` exist for the user's explicit say-so only), then a hard scan of the delivered
file. Results in `out/<id>/qa-gate/` (`-wide` for 16:9). Tagged with `<Solid>` in this kit: nothing yet — the scan of the 3D alone covers it; panel changes are cuts, moves and fx are allowed instant changes. Tag anything you
add the same way.

## Set builder — a place drawn for THIS script

The ten presets stay for scripts that truly happen in a bedroom, a warung, an office… When the story happens somewhere
of its own — *this* street with two warungs facing each other, *this* classroom, *this* pier at night — build the set
for it. The builder lays the place out (street rows, a square, an alley, a yard, a shore with a pier, or one room), names
its places, dresses it (furniture, trees, palms, poles and wires, boats, traffic, the far skyline / hills / volcano /
paddies) and gives every film its own arrangement through `seed`. Everything is printed in the comic: halftone cel
bands, Ben-Day dots and ink contours from the kit's palette (any colour you give snaps to the nearest palette swatch),
no photo textures, no text on signs. Several panels can show the same built set from different places and angles —
that is the point: one world, many panels.

```ts
import { story, builtSet, camKey, … } from "../../kits/panelverse/director/kit.ts";
const SET = builtSet({
  layout: "jalan", around: "kota", seed: 11, time: "sunset",          // time: day | sunset | night
  buildings: [
    { id: "warung-bima", type: "warung", side: "kanan", hero: true, accent: "red" },
    { id: "warung-seberang", type: "warung", side: "kiri", accent: "blue" },
    { id: "ruko-biru", type: "ruko", side: "kiri", color: "sky" },     // a palette key or any hex
  ],
  dress: [{ kind: "plastic_crate_01", n: 3, near: "warung-bima-depan" }],
});
const tunggu: ShotDef = { start: 0, set: SET.set, bg: SET.bg, light: SET.light,
  camera: [camKey(0, SET.cam("warung-bima", "low", { angle: 0.35 })), camKey(W.at("aplikasinya"), SET.cam("warung-bima", "medium", { frac: 0.36 }), "inOut")],
  actors: [{ cast: "bima", pose: [{ f: 0, v: { ...SET.at("warung-bima"), handL: …} }], expr: […] }] };
```

**Fields** (the same as every Kreatorlab set builder): `layout` `jalan` · `gang` · `lapangan` · `halaman` · `tepi-air` ·
`ruangan`; `around` `kota` · `kampung` · `sawah` · `hutan` · `pantai` · `pegunungan` · `kebun`; `ground` `aspal` ·
`tanah` · `rumput` · `paving` · `pasir` · `beton` · `ubin` · `kayu` · `batu`; `buildings` `[{ id, type, side, hero,
floors, color, accent, condition: "baru" | "kusam" }]` with types `rumah` `rumah-kayu` `ruko` `warung` `toko` `kantor`
`sekolah` `masjid` `gudang` `pos` `bengkel` `klinik` `kantor-polisi` `stasiun` (list only the buildings the story needs:
the street is filled with background ones, `latar-1…`); `room` (layout `ruangan`) `{ w, d, h, wall, windows 0–4, door,
furniture: [{ id?, kind, n?, along? }] }` with kinds `meja` `meja-kerja` `meja-makan` `meja-sekolah` (rows, own chair)
`kursi` `lemari` `rak` `sofa` `kasur` `papan-tulis` `tv` `kulkas` `kompor` `tanaman` `kipas`; `nature` `kelapa` `pohon`
`pisang` `semak` `bambu` `bunga`; `dress` `[{ kind, n, near }]` (any library item, a story element, or the stand-ins
`plastic_crate_01` `wooden_crate_01` `cardboard_box_01` `barrel_03` `wicker_basket_01` `metal_jerrycan` `bananas`
`wooden_bucket_01` `plastic_monobloc_chair_01` `wooden_stool_01` `potted_plant_02` `planter_box_01`); `boats`
(tepi-air) `[{ id?, color, x, z }]`; `size` `kecil` | `sedang` | `besar`; `seed`; PANELVERSE adds `time` and
`traffic: false` (a toy car and scooter drive the street by default, off the lanes people stand in).

**Places** — `node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --places` lists them. Every building gives `<id>`
(at its door, facing out), `<id>-depan` (in front, facing it), `<id>-samping`; jalan / gang `tengah-jalan`,
`pinggir-kiri`, `pinggir-kanan`, `ujung` and the lanes; lapangan `tengah`, `tengah-depan`, `pinggir-kiri/kanan`,
`tiang-bendera`; halaman `halaman`, `pagar`, `jemuran`; tepi-air `dermaga`, `dermaga-pangkal`, `tepi`, `tepi-darat`
(+ a boat's `id`); ruangan `tengah`, `pintu`, `jendela` and one per furniture piece (`meja-guru`, `meja-sekolah-3`…).
Seats add `<id>-duduk` (chair, sofa, bed edge, a school desk's chair): `SET.at()` there returns the sitting recipe.

**Helpers** (all in comic units): `SET.set` (the shot's `set`; any number of shots share it) · `SET.at(place, { dx, dz,
turn })` (pose `pos` + `rotY`, + `pelvis` / feet on a seat) · `SET.cam(place, kind, { frac, angle, fov, dist, look,
roll })` with kinds `close` `medium` `wide` `low` `high` `over` (over the shoulder, toward what the subject faces) `insert`
(the table top in front) — the camera never stands in a wall, behind a facade, under an awning or past a lamp post: it
turns about the subject or steps closer until the line of sight is clear · `SET.view("establish" | "aerial", "a" | "b")`
(the set's own establishing / aerial angles) · `SET.on(place, side)` (a point on the surface in front: props "on the
table") · `SET.place(name)` · `SET.bg` / `SET.light` (sky colour and a key light for the time of day). Rooms are
dollhouses: a wall the camera is outside of is not drawn, so a panel can look in from the open side or from the board.

**Aiming `SET.cam`.** The first argument is a place name — or a free point `{ pos: [x, y, z], face }` (comic units,
`pos` like `SET.at(…).pos`, `face` = the way the subject there faces in radians, 0 = toward +z): e.g.
`SET.cam({ pos: SET.at("tengah-jalan", { dz: -4 }).pos, face: Math.PI }, "medium")` for someone who walked 4 units up the
alley. The camera stands on the side the subject FACES: `angle` 0 = straight in front of the face, + turns it round to
the subject's left (the camera moves to its right), `Math.PI` = behind. Every kind has its own default turn (close
0.25, medium −0.3, wide 0.45, low 0.2, high −0.4, over 0, insert 0.2); `angle` replaces it. A place's facing is in its
`--places` line ("facing out", "facing it", "facing up the road (−z)" …); a free point faces where you say. `look:
[x, y, z]` aims at another point (a face, a door, a plaque) while the camera keeps its place; `dist` < 1 steps closer.
**Framing in the narrow 9:16 frame.** `frac` = the share of the 1080×1920 canvas height the kind's subject fills:
close ≈ a head + shoulders (1.6 units), medium ≈ waist-up (3.1), wide ≈ a whole person with room (6.5), low 3.6,
high 4.2. Full page: 0.6–0.9 (1 = edge to edge); a band of a 2-/3-up page: 0.22–0.4 (≈ the panel's height / 1920);
an inset: 0.2–0.3. The target height is the kind's (close = the face ≈ 2.3 units up, medium / over ≈ the chest 1.55,
low 1.75, high 1.0); pass `look` with y ≈ 2.3 to keep a face in a short band, y ≈ 1.0–1.3 for hands or a held prop.
The portrait frame is only ~0.56 of its height wide: two people side by side need a `wide` (or `frac` ≤ 0.5) — or put
them one behind the other along the camera line; a person more than ~1 unit off the aim falls out of a medium.

**Dressing size.** The shape stand-ins (`plastic_crate_01`, `wooden_crate_01`, `cardboard_box_01`, `barrel_03`,
`wicker_basket_01`, `metal_jerrycan`, `bananas`, `wooden_bucket_01`) are drawn ×0.7 of their real size so they sit at
real heights against the comic body (a drum to the hip, a crate below the knee); library items (`chair`, `stool`,
`plant`, `bush`, …) are already at the comic size. `n` ≤ 12 per entry, 1.2–3 m round `near`.

**Gang (alley) cameras.** The alley is x ±2.4 units between the two rows of houses below the eaves (y < 10.5 units).
`SET.cam` never leaves it (it turns along the alley instead); keys you write by hand (`shift`, raw positions) and the
move between two keys are checked by the lint — "the camera is outside the alley / inside a building" names the shot
and the second. An orbit in a gang: keep `angle` within about ±0.6 of the alley's axis (places there face along it),
or go above the roofs (`SET.view("aerial")`, a `high` with a big `dist`). The same lint check covers every built set
(a camera inside a house or a facade shows black).

**Directing.** Open on the action (a low / medium / close on whoever does the thing), never on the empty street —
use `SET.view("aerial")` / a `wide` later, for the turn or the payoff. Show the same built set in several panels from
different places (the lint counts each zone of a built set a shot looks at as a place, so `≥ 2 places` is met inside
one set; a built set also counts as the film's own element, though an object of your own still carries a beat better).
In a band panel keep `frac` ≈ 0.22–0.4. Check `--stills`: no shot is a wall, nothing passes through anything.

**Limits.** Six layouts; in a `gang` the camera stays in the alley below the eaves; parametric buildings (no custom floor plans, no upper-floor interiors, no stairs); one room per
`ruangan`; signs are blank colour boards; no CC0 photo props (stand-ins are inked shapes).
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠