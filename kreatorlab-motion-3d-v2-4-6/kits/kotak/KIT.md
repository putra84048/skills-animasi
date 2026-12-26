# KOTAK kit — story.json (+ VO) → "Di kota ini…" blocky-avatar world-rule film

A project of its own (`node SKILL_DIR/new-project.mjs <folder> --kit=kotak`). Remotion 4 + React Three Fiber, Node
≥ 22.18 (the planner's `.ts` files run directly in node). Everything is procedural: no image or model assets; one
OFL font (Baloo 2, shared with TIPIKAL); `"gaya": "sinema"` (KISAH) adds Oswald for its captions.

```
npm ci
npm run check-env                               # Node ≥ 22.18, ffmpeg, whisper.cpp (VO only)
npm run smoke                                   # stills of the example → out/marah-mengecil/stills.jpg
node scripts/make.mjs <id> --cek                # check stories/<id>/story.json: plain-language errors, ⚠ PENGGANTI / ℹ notes, shot list
node scripts/make.mjs <id> --stills             # one frame per shot → out/<id>/stills.jpg
node scripts/make.mjs <id> --final              # render (resumable parts) + sound + VO mix + QA → out/<id>/KOTAK_<id>_1080x1920_60fps.mp4
node scripts/make.mjs <id> --studio             # MODE STUDIO (a chat): sound + VO mix, packed for Kreatorlab Studio
```
Flags: `--wide` (16:9, only when asked), `--samples=N` (sub-frames per frame; 16 local, 6 in a Claude chat),
`--hd` (kualitas maksimal, only when the buyer asks), `--no-qa`. `--final` renders in 4-second parts into
`out/<id>/parts_*`; when it prints `NOT FINISHED nn%` (Claude chat time budget, `KREATORLAB_BUDGET` seconds) run the
same command again — finished parts are kept, with the profile they started with. A changed story.json starts the
parts again.
Render profiles (`scripts/perangkat.mjs`; `--final` times the first second and prints `PROFIL RENDER: …`, relay it
as one sentence): `standar` by default — all sub-frames, SMAA after the tone mapping and before the grain
(`src/core/render/kualitas.ts`), crf 14; `hemat` — automatic on ≤ 8 GB RAM or when the estimate is over 20 min:
half the sub-frames, no lens DOF (motion blur, soft shadows, bloom, grade and fog stay); `maks` (`--hd` /
`KREATORLAB_QUALITY=maks`) = `standar`, KOTAK has no 1.5× HD twin. Browser tabs come from the profile
(`KREATORLAB_CONCURRENCY` overrides).
`--cek` (and every other run) prints two kinds of notes. **`⚠ PENGGANTI`**: something the script names was NOT
built as such — a place without a recipe (the nearest recipe or a generic room / yard stands in), a name that only
partly matches a recipe, a `latar` prop the kit does not have. Never ignore it: build the thing (recipe in
`src/sets/placeplan.ts`, prop in `src/sets/props.ts`, or `latar`) or pass it on to the buyer in one line; `--final`
repeats the count before `READY`. **`ℹ dibuat otomatis`**: information only (a prop added for a mark, another word
for the same place, a mark that became an automatic position). An unknown `bawa` is a ✗ error, not a swap.
Proof sheets: compositions `Cast` (5 pages × 8 people), `Faces` (18 expressions), `Kepala` (the hair / hat picker:
12 hairstyles, hats with a letter) and `Aksi` (27 actions, 4 pages) — `node scripts/stills.mjs Cast 1 0 1 2 3 4`,
`node scripts/stills.mjs Kepala 1 0`.
Look: the tall blocky toy people (about 4 heads high) with sculpted hair, bold faces, candy colours, close camera and 1–2-word centred captions are
the default. `"tampilan": "klasik"` in story.json renders the look of films made before it (slim figures, pale
grade, ≤ 3-word captions low in the frame, the old shot mix and camera distances) so an older film can be rendered
again as it was. The look is KOTAK's own: never dress it up as an existing game's avatars or another channel's
mascot (references/kotak.md › Hair, hats and the letter).
Times on an Apple Silicon Mac: stills ≈ 30 s, final ≈ 1.5–2.5 min for a 45 s film (16 sub-frames); mode hemat
renders about a quarter faster.

## Files
- `src/kotak/plan.ts` — pure timing (Node + browser): scene starts from VO words (tolerant matching: "ke mana pun" ↔
  "kemanapun", a misheard word), shots ±2.5 s cut on word starts, captions ≤ 3 words, sound cues, music sections.
- `src/kotak/director.ts` — blocking (walk paths, sit-down approach, lying on beds), acting (27 actions, 18 faces,
  blinks), effects on the character, held props, crowd, per-shot camera (blockers, room bounds, fit-all wides,
  never the back of the subject's head; closer and lower on the hero in the default look, stepping back for a
  label, cloud or sun over the head; crowds: walkers in file, extra people gathered behind the scene's people) and key light that follows the camera.
- `src/kotak/avatar.ts` `face.ts` `cloth.ts` `cast.ts` `rig.ts` `fx.ts` — the character kit (see references/kotak.md).
  `avatar.ts`: the default figure — one head surface (`headKit`: a squircle column) from which the skull, the face
  patch, every hair piece, hat and mask are cut, so they fit every head size; proportions in `BODY` (dewasa: torso
  2.05 × 1.9 × 1.05, arm 0.86 × 1.9, leg 0.98 × 1.95, head 1.79 × 1.45 × 1.6 → the head is ≈ 27 % of 5.34 units,
  about 4 heads; the world scale is 0.5; light bevels, block mitts, flat block feet); `hatMark` = the letter on a hat. `avatarKlasik.ts`: the figure of `"tampilan": "klasik"`
  (same joints and return value). `face.ts`: the bold drawing (`faceBold`, 768 × 624) and the classic one.
  `gaya.ts`: `gaya` (kotak / sinema) and `tampilan` (baru / klasik) switches, `pop()` = the candy-colour lift;
  for sinema the toon ramp every lit material is patched with (`toonify`) and the light it is measured for (`kisahLight`).
- `src/kotak/avatarKisah.ts` + `src/kotak/kisah/geo.ts` — the figure of `"gaya": "sinema"`: big rounded head, hair as
  one soft mass of rounded volumes that share one line id (`userData.kelompok` + `tanpaLipat`: no ink inside it, its
  outline in its own dark tone; fringe = `lobes([x, width, drop, tilt°])` per style), a face drawn from flat decals, arms with an elbow, a tall body (`LG` / `TS` lengthen legs and trunk: the head with hair is about 35 % of the height) and legs with a knee (`knL` / `knR`: `rig.ts` bends it when a leg is raised, so a seated figure's shins hang down; the KOTAK figures have none), a skirt in two pieces (`rokA` on the hip, `rokB` on the knee, one ink group) that lie over the legs when both go forward, and `armR.hand` / `armL.hand` at the middle of the fist (the grip point of held props); same joints and return value as the
  KOTAK figures (`buildAvatar` picks it), so every action, seat, held prop and effect works. `rig.ts` carries an elbow
  bend, a forearm twist and a shoulder / elbow split per action (`ELBOW`) that only figures with elbows use.
  `src/kotak/kisah/pola.ts`: patterns in the object's own space, shaded and outlined like a plain colour (`garis` =
  stripes, used for `motif` garis / garis_tegak; `bintik` = speckles, `petak` = tile joints, for sets).
- `src/kotak/kisah/kamera.ts` — the sinema camera director (`buatKamera`, called first by `shotCam`): per shot one
  decision, taken at its middle and cached — a wide lens (17–36 mm) close to the face; the type of shot from what the
  sentence does when the story names no `kamera` (wide on a new place, close-up on a strong face or a line of dialogue,
  low hero angle on a proud pose, a two-shot `dua` — the subject and whoever is within about three steps or is named,
  acts or speaks in the shot (`teman` in the context) — on about every other shot of a shared moment, never three of a
  kind in a row; a two-shot is scored on both heads inside the frame and apart, neither a giant in front of the other,
  a second person seen from behind kept small and at the side, another side than the scene's two-shots before it); candidates
  scored on: the face towards the lens, rays from lens to face against the set's own meshes (thin posts included; glass
  counts half), other people out of the line, nothing against or over the lens, the chin above the caption band, the
  head under a name card; then an eased push / slide, a fine handheld sway, dutch tilt (more on a wry or tense moment),
  following a walker, a punch-in on the word of a reveal. Also judged: how much of the picture things nearer than the
  subject cover (more than a third = rejected), a wide whose subject is a speck or at the edge, the head in front of an
  over-the-shoulder shot, the same picture twice in a row. **The subject follows the sentence:** words about an absence
  ("bangkunya kosong", "duduknya di pojok belakang", the name of someone who is not in the scene) give a shot of the
  free seat in the back corner — one with nobody beside it — instead of the narrator (`bendaOf` / `kursiKosong` in
  director.ts; the seat itself must be in view, heads near it cost). Also: other people are checked at the start, middle
  and end of the shot, with their body and what they carry (a walker with a bag crossing the lens), a wide hat is as
  wide as it is and is not shot from above, a bowed head (`bow`) is aimed at where it really is. The director plays to
  the lens (`poseActor`, sinema only): the head turns part of the way to a lens that can only come from the side, a
  one-armed gesture moves to the free arm when the right hand holds a prop, bystanders keep off marks and walking
  lines; a held prop is gripped in the fist and kept upright in the figure's frame every frame (`GRIP`, `genggam`: the
  hold pose stays on through every act but the `BEBAS` list, both fists for `baca`), a carried box is fitted between
  the two fists (`peti`); `rig.ts` bows that figure with the head, not from the hip. A shot that found no clean place prints
  `KISAH: shot n … tidak bersih: <why>` in the browser log. `kameraSisipan`: the top-down insert camera.
- `src/sets/kisahset.ts` — KISAH's own hand-made sets, used in sinema for `kelas`, `ruang_guru` and `pasar`: built from the
  same chamfered / rounded blocks as the figure (terrazzo floor, dado, louvre windows, double desks with benches, a
  teacher's desk with book stacks, a vegetable stall under a striped tarp, shop fronts, clouds), with marks (18
  `bangku_n` in the classroom), bounds, crowd places, a board the story writes on and obstacles. Every other place
  still comes from the recipes; in sinema their props get chamfered blocks with inked edges (`RB` in `common.ts`),
  rice as clumps of blades and the small parts a close lens sees (`hias` in `props.ts`), and `builder.ts` moves a
  `jauh` mark that would fall on a railway track onto the platform. All of it behind `sinema()`: KOTAK is unchanged.
- `src/sets/sisipan.ts` — insert close-ups for sinema (`"sisipan"` in a scene): paper, note, open book or phone screen
  with the story's own text, a highlighted line, an optional hand with a pen or correction pen.
- `src/sets/common.ts` `room()` — in sinema every built room gets a painted dado with a darker strip and ceiling panels.
- `src/kotak/kisah/tinta.ts` — the sinema renderer: per sub-frame the scene, then the scene again as view normal +
  depth | line colour + mesh id, an edge pass (another mesh, or a fold of more than 32° in the same mesh; the line takes
  the colour of the surface in front), a widening pass (3.4 px at 1080), accumulation; then 2× downsample, sRGB and the
  measured warm grade (`FINAL_F`: a per-channel linear remap, white → 232 224 209, black → 45 36 20). A world can set `asli: true` (cameras used exactly as given) and a camera can carry its own
  `up` for a shot straight down. Works with any set or prop material; transparent things and the sky get no line. A mesh can
  name its own line colour with `userData.garis` (`garisAsli`: that exact colour) or opt out with `userData.tanpaGaris`;
  meshes with the same `userData.kelompok` object count as one thing (no line where they meet) and `userData.tanpaLipat`
  drops the lines on a mesh's own folds.
- `src/sets/kota.ts` `kelas.ts` `rumah.ts` — hand-made sets; `placeplan.ts` + `builder.ts` + `props.ts` — the set
  builder for every other place name: 23 recipes (`R`: … sawah, stasiun, kebun, restoran, bank, kantor_polisi, ruang_guru), 65
  props (`PROP_INFO` + `buildProp3`), `SAMA` (other words for the same place) and `MIRIP` (flagged stand-ins). A
  name with no recipe gets the nearest recipe or a generic room / yard **and a `ganti` note** (`⚠ PENGGANTI`); a new
  place = one entry in `R` + a `PROP_INFO` line and a `buildProp3` case per new prop (pattern: references/kotak.md
  › The script decides).
- `src/ciri.json` — `{ "seed": 0 }` in the kit; `new-project.mjs` writes the creator's own seed into the project.
  The film's seed = story.json `"seed"`, else this one (`seedOf` in `placeplan.ts`); 0 = the classic layout. It
  mirrors built places (door and windows included), nudges loose outdoor decor, tints indoor walls, shifts the
  backdrop and picks the crowd's looks. `make.mjs` and the director use the same value.
- `src/kotak/Engine.tsx` — the SINEMATIK accumulation renderer (motion blur, light DOF, soft shadows, bloom, grade; for
  sinema it hands every sub-frame to `kisah/tinta.ts` instead: no motion blur, DOF, bloom or tone curve; 3 sub-frames
  at 2× size in `standar`, 2 at 1.5× in mode hemat — measured 117 and 82 ms/frame against 305 for the 8 sub-frames it
  drew before, same picture — and a 1.3× wider lens from closer in),
  SMAA before the grain; reads the render profile).
- `scripts/make.mjs` (whisper.cpp word timing, cached in `stories/<id>/words.json` = what the transcriber heard;
  `alignScript` then gives the story's own `naskah` words those times — captions and `mulai` / `saat` / `dialog`
  matching use the script's spelling, a misheard word only lends its time; under 50 % agreement it warns and uses
  the transcript; without whisper the script's words are spread over the VO length), `sound-story.mjs` (synth score + SFX), `qa-video.mjs`, `stills.mjs`.
- `stories/FORMAT.md` — the story.json format (same as references/kotak.md › Format).
- Examples: `marah-mengecil` (kota + rumah, shrink / grow, gate screen, rain cloud), `angka-teman` (kota → kelas →
  rumah, numbers over heads), `awan-nanti` (the author's VO film; its `vo.mp3` is not shipped, so it runs on the
  script text). **Format demos and the smoke test only — never a buyer's film:** do not deliver one, copy its folder
  as a start, or reuse its cast, scenes, places or board texts, also when the buyer's topic is the same. All three
  use only the hand-made sets; a buyer's places come from the buyer's script.

## Known limits
No lip-sync (faces change per beat). Walks are straight lines between marks (route around furniture with marks such
as `lorong`, or a `ke` list). Vehicles and the train stand parked. No physics, fights, hugs or touching between
people. The cast is people only: an animal is a still set prop built for the film (`buildProp3`). A hand holds only
the `PROPS` list in `src/kotak/fx.ts` (add a `case` to extend it). Hand-made detail only in kota / kelas / rumah
(which do not vary with the seed); other places are built from simple recipes, and a place without a recipe is a
flagged stand-in until its recipe is written. Portrait 9:16 (16:9 on request).
Tested on macOS Apple Silicon.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠