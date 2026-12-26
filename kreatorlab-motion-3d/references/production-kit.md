# Kreatorlab production kit (starter + style kits)

The skill ships a small, tested Remotion + React Three Fiber code base so every buyer project starts
from the same proven foundation instead of re-inventing camera, light, post-processing and render
scripts. `SKILL_DIR` = the folder containing `SKILL.md`.

| Folder | What it is | Reference builds |
|---|---|---|
| `starter/` | A complete, empty 3D project: core library + scripts + `Showcase` check scene | Typechecked; smoke stills; previews and 1080×1920/60 finals with muxed VO |
| `kits/timeforge/` | Object-evolution engine (parameter-tree morphs, rewind, subject contract, year odometer, time rail) + a 3-era example subject | Phone-evolution film; **TV evolution** subject built from this kit in an empty project, preview + final |
| `kits/worldforge/` | Outdoor world kit: seeded terrain heightfields, near/far terrain mesh, baked sun/AO, sky dome + environment, outdoor stage with sun shadow box, geometry factories, plants, path travel + a fort example | Mars and Rome films; **underwater city** film (31 s, with VO) built from this kit in an empty project at 1080×1920/60 |
| `kits/buildforge/` | Construction engine: components with seats, placement methods (crane lower, slide, fill, pour front, drive, draw, grow, coat, lay pieces), phase schedule, GPU-free order/clash check, terrain grading/excavation, materials with wet concrete and finish sweeps, crane rigging, blueprint ghosts, world builder, stage labels + a garden-pavilion example | A two-storey house film; the **pavilion** example built in an empty project, check OK, stills at every stage |
| `kits/paperworld/` | Paper-diorama engine: procedural paper stock, cut shapes with holes, extruded cards, hinges and pop-up mechanisms, buildings, doors, puppet character with walk/blink/colours, clock, hills/trees/clouds/lamps, stage with portals between worlds + a paper-village example | A door-portal paper film; the **paper village** example built in an empty project |
| `kits/pixelstory/` | 2.5D pixel engine (no WebGL): palette ramps, ASCII sprites + sel-out finish, painted albedo sets relit per frame, sprite lighting, layered pinhole camera with depth of field, light shafts, dust, pixel typography + four OFL fonts + a moonlit-room example with a walking cat | A pixel-art creator film; the **moonlit room** example built in an empty project |
| `starter/scripts/sound.mjs` + `sfx-engine.mjs`, `src/core/sound/plan.ts` | Shared sound engine for the classic and light styles: the film's sound plan → music by mood + room tone by place + 15 synthesised SFX kinds tuned against ElevenLabs references + a library of 91 named sounds (scene changes, camera moves, text, numbers, hits, risers, UI, results, glitches, comedy, wonder), optional ElevenLabs effects per cue, camera whooshes from the rig; `render:final --sound` levels it under the VO with ducking | ULIK termos and helmet films: plan read from the composition, 31 / 35 cues, bed −17 LU under the VO, no dead air, QA PASS |
| `kits/characterflow/` | Character engine + automatic director: procedural rig with leg/arm IK, 10 looks + outfits (incl. hijab), 26 expressions, 38 actions, walking/sitting/bed locomotion, phone + sling-bag props, six environments (campus, bedroom, classroom, office, café, living room — rooms from one data-driven room kit) and several places per video, 18 automatic shots, thought bubbles, comedy props, word captions, synthesized sound, story validation, transcription (whisper.cpp or script), macOS TTS, automated QA (13 checks) + REVIEW.md gate; one `stories/<id>/story.json` per video | Validation films on campus (2 people), in a bedroom (1 person) and across seven places (all six environments); fresh-project tests from the ZIP alone and from a new Claude session given one sentence, 1080×1920/60, QA 13/13 |
| `kits/cinestory/` | CINÉSTORY 3D as a **project of its own** (`project/`): automatic director (portrait + landscape cameras, pacing, captions, light, grade), world builder (rooms, doors, terrain, streets, scatter, fixtures) and object builder from JSON, character rig and acting, story analyzer, VO alignment, synthesized sound, geometry preflight, 13 automated QA checks + a visual review gate, example stories | Fresh buyer tests: an office horror night, a minimarket "what if", a smoky city street — each with its own world built in the session |
| `kits/voxelverse/` | Voxel engine: chamfered-box modelling merged per material, architecture kit, spec-driven buildings with instanced glow windows, diorama plinth, dusk sky/environment/fog, rain, Hermite camera shots, post chain + a dusk-street example | A voxel city film; the **dusk street** example built in an empty project |

PRECISION, INNERWORKS, SKALA and ULIK have no dedicated kit: build on the core below (its studio, post chain, slab geometry and materials come from PRECISION) and follow the style reference; budget extra look-development rounds (a new INNERWORKS machine typically needs two fix iterations).

## Creating a project (always with the buyer's permission)

1. Pick a folder (ask; default `~/Kreatorlab/<short-name>`). Never write into an unrelated project.
2. `node SKILL_DIR/new-project.mjs <folder> --kit=<style>` copies the starter (all files, including `package-lock.json`) plus the style's kit: `src/` into the project's `src/`; for PIXELSTORY also `public/` (fonts), for BUILDFORGE, CHARACTER FLOW and PANELVERSE also `scripts/` (PANELVERSE also `public/`: fonts). `--kit=precision` / `--kit=innerworks` / `--kit=skala` copy the starter alone (those styles have no kit). `--kit=cinestory`, `--kit=storybook` and `--kit=chronicle` copy their own `project/` instead of the starter and mark it with `kreatorlab-kit.json`. The starter's and the kits' source ships packed in `PACKED_SOURCE*.txt` (the Claude app's skill upload takes at most 200 files), so set projects up with `new-project.mjs` only — never copy those folders by hand.
3. CINÉSTORY instead: `--kit=cinestory` copies the kit's own `project/` as the whole project (not the starter); never add another style's kit to it. Read the kit's `KIT.md`.
4. `npm ci` (≈370 MB of packages; minutes on a first install). Then `npm run check-env`. Budget ≈1.2 GB of disk per project after the first render; `node_modules/.cache` (bundler cache) grows with every bundle and can be deleted any time.
5. `npm run smoke` — renders three stills of the `ShowcasePreview` check scene (first run also downloads Remotion's headless Chrome, ≈170 MB). **Look at `out/smoke/_sheet.jpg`.** If it fails or is black, stop and use the troubleshooting at the end of this file (Environment setup and troubleshooting) before promising any video.
6. On the first project on a machine with a kit, register the kit's example (see its `KIT.md`) and look at its stills once.
7. Create the film in `src/scenes/<name>/` (or `src/subjects/<name>/` for TIMEFORGE) and register a **preview** and a **final** composition in `src/Root.tsx` from `PRESETS` (`src/core/film/frame.ts`). Kit examples are technical checks: start a film by copying the example's structure, never its subject, set, characters, numbers or timings — also when the buyer's topic is the same as the example's.

## Core library (`src/core`)

| Module | Use |
|---|---|
| `film/Stage3D.tsx` | The frame: waits for the font, mounts `ThreeCanvas` with the standard settings, draws a 2D `overlay(k, layout)` (laid out at 1080×1920 — in a landscape composition 1920×1080 —, auto-scaled) and an optional fade |
| `film/Posed.tsx` | Place a group by a world matrix computed for this frame |
| `film/Voiceover.tsx` | VO at an offset (Studio preview; finals mux the same file/offset) |
| `film/frame.ts` | `PRESETS.preview` 540×960@30, `PRESETS.final` 1080×1920@60 (the default); on request `PRESETS_WIDE` 960×540@30 / 1920×1080@60, `layoutOf(width, height)` (the 2D canvas of a render size), `wideFov(fov)` |
| `motion/track.ts` | `keys(...)`/`sample()` — C1 Catmull–Rom keyframe tracks with monotone clamp and `hold` keys (used in every reference film) |
| `motion/easing.ts` | `ease.*` named curves, `remap`, `mix`, `seg`, `settle` |
| `camera/director.ts` | `shotAt(rig, t, lens)` — rig keys `[tx,ty,tz, azDeg, elDeg, dist, fovDeg]` → `Shot` |
| `render/Post.tsx` | `CameraRig` + `Post`: MSAA → GTAO → bokeh DOF → bloom → PBR Neutral tone map → grade (`aoRadius` per scale) |
| `studio/Studio.tsx` | Bright studio: PMREM softbox light stage, cyclorama with tint pool, optional plinth + ring, PCF key shadow, blob contact shadow; `NEUTRAL_LOOK`, `PLINTH`, `shadow` bounds for other scales |
| `materials/sweep.ts` | `MatState` numbers (`mat()`), `plainMaterial()` (any mesh), `sweepMaterial()` (Slab meshes only — needs the `tfPos` attribute), `applyMat(m, A, B, sweep)` |
| `materials/presets.ts` | `MATERIALS.*` starting recipes: plastics, aluminium, polished metal, ceramic, dark glass, rubber, paper, concrete, wood |
| `materials/softboxOnly.ts`, `textures.ts` | highlights only from area lights; procedural perforation/board textures |
| `geometry/slab.ts` | Fixed-topology rounded slab (per-corner radius, fillets, seam, bulge; becomes a sphere) — morphs without remeshing |
| `geometry/lathe.ts` | `lathe(profile)` for turned parts; `BARREL` profile |
| `type/fonts.ts` | `FONT` (Manrope, bundled in `public/fonts` and loaded with `FontFace` — no network needed), `INK`, `INK_SOFT` |
| `type/brand.ts` | `BRAND` (buyer brand kit from `src/brand.json`), `brandName()`, `brandAccent(bg, styleColour)` (contrast-checked), `contrast()` |
| `type/project.ts` | `projector(shot, 1080, 1920)` (landscape: `projector(shot, 1920, 1080)`) — world point → overlay pixels for labels/callouts |

### Patterns that keep renders deterministic and good

- Compute everything from `t = frame / fps` (or a cut clock); geometry updates in `useLayoutEffect`; the only `useFrame` is the post composer render. No `Math.random()` at render time — seed.
- One coordinate/layout module per film: geometry, labels and camera targets read the same numbers.
- Objects that change shape: one parameter tree, parked (not deleted) parts, staggered per-part timing (see `kits/timeforge`).
- Studio objects: pose with `Posed`, keep the plinth top at `PLINTH.top`, size blob shadow to the footprint. Outdoor scenes: use `kits/worldforge` (sun, sky, terrain) instead of the studio.
- Labels: project a 3D anchor with `projector`, show one label at a time in portrait, keep text out of the top ~17% / bottom ~9% when other typography lives there.
- Close-ups: verify the important part is not occluded (choose the camera side opposite the moving parts) and that removed shells move *away* from the camera.
- **Custom shaders:** keep math finite — clamp before `pow`, guard `normalize` of possibly zero vectors, avoid division by values that can reach 0. Every post chain (`src/core/render/Post.tsx`, and in the kits WORLDFORGE `Stage.tsx`, BUILDFORGE and VOXELVERSE `Post.tsx`, PAPERWORLD `Stage.tsx`) includes a NaN guard right after the scene render, because one NaN pixel spread by bloom once blanked whole frames silently; with the guard a faulty shader shows local black specks instead — still a bug to fix, so inspect stills.
- **Bump/normal maps on thin parts** (paper, slats): screen-space bump mapping can produce NaN on surfaces seen exactly edge-on; the PAPERWORLD material guards it — copy that guard into any new bump-mapped material.
- **Additive / volumetric effects** (light shafts, glows, beams): put the mesh on `FX_LAYER` (`mesh.layers.set(FX_LAYER)`, exported by both post chains) so GTAO and depth of field ignore it; prefer drawing open-water light rays in a background dome shader.
- **Particles** (`Points`): never let them reach the lens — push flakes that come within a few metres outward, and use a soft round sprite; otherwise they render as large squares.
- **Outdoor kit in open water/sky:** the kit's GTAO darkens distant terrain into a visible horizon band; lower `look.ao` for shots without near geometry.
- **Underwater:** not built in — fog colour + gradient background dome, caustics in the terrain shader, rays in the dome, marine snow and fish must be authored (budget about 1 hour of look development).

## Scripts (`starter/scripts`)

| Command | Purpose |
|---|---|
| `npm run check-env` | Node/npm/ffmpeg/disk/platform report; installs nothing |
| `npm run smoke` | Environment + WebGL proof (3 stills of the check scene); falls back to software WebGL and writes `.gl-mode` when the GPU path fails |
| `npm run stills -- out/qa 0.5s,3s,6s <Comp>` | Stills + contact sheet (frames or seconds); `PROPS='{"look":"klasik"}'` before it passes input props (e.g. the old look) |
| `npm run vo -- public/audio/vo.mp3` | Duration, pauses, phrases → `vo.timing.json` (word timings from whisper.cpp, found automatically or through `WHISPER_CLI`/`WHISPER_MODEL`; it prints `NO WORD TIMING` when there are none: fix that before timing a film to the words) |
| `npx remotion render <PreviewComp> out/preview.mp4 --codec=h264 --crf=18` | Preview MP4 |
| `node scripts/qa-scene.mjs --comp=<PreviewComp> --cuts=4.2,9.8` | QA gate before showing a preview: tembus / loncat / kedip of the `<Solid>`-tagged things, camera snaps, scan of the 3D alone (quality-gates.md › QA gate) |
| `npm run render:final -- --comp=<FinalComp> --out=out/final.mp4 --vo=public/audio/vo.mp3 --offset=0.4 --cuts=4.2,9.8` | Restartable segmented final, VO mux at offset, −14 LUFS master (`scripts/deliver.mjs`); runs the QA gate on `<Name>Preview` first (stops on FAIL / unreviewed CHECK) and scans the delivered file after. Draws at 1× in the render profile of this computer (below); `--hd` = "kualitas maksimal" (the `<Name>FinalHD` twin at 1.5×, lanczos-downscaled); `--fast` = the default 1× path (old commands); `--concurrency=<n>` overrides the profile's tabs; `--range=a-b` = a clip of film seconds a..b (gate and scan on it); `--bed=<audio>` = ambience/score under the VO; `--props=<json>` = input props (e.g. `{"look":"klasik"}`) |
| `node scripts/qa-video.mjs out/final.mp4 --cuts=… [--hard-only]` | Video scan alone (any MP4) |
| `node scripts/compare-stills.mjs dirA dirB` | Regression check after edits (GPU noise tolerant) |

### Render profiles (the final)

`render:final` decides the profile with `scripts/perangkat.mjs` and prints one line, `PROFIL RENDER: … · perkiraan ±N
menit` (and `PERKIRAAN RENDER: …` when it switches to hemat); tell the buyer that as one plain sentence ("Render sekitar
6 menit."). The scenes read the profile from `REMOTION_KREATORLAB_QUALITY` (`src/core/render/kualitas.ts`); previews,
stills and the QA probe are always standar.

| Profile | Final | When |
|---|---|---|
| `standar` — "kualitas standar" | drawn at the delivery size (1×), SMAA as the last post pass, x264 crf 14, AAC 320k | default |
| `hemat` — "mode hemat" | standar without ambient occlusion (GTAO) and depth of field (bloom, grade, fog stay) | automatically on ≤ 8 GB RAM, or when the timed first second puts the film over 20 min (`KREATORLAB_BATAS_MENIT`) |
| `maks` — "kualitas maksimal" | `<Name>FinalHD` (same component and props at 1.5×, `hdSize()` from `src/core/hd/hd.ts`) lanczos-downscaled, x264 slow crf 14 + AAC 256k; ≈2–3× the time | only when the buyer asks: `--hd` or `KREATORLAB_QUALITY=maks` |

Keep registering the `<Name>FinalHD` twin so `--hd` works (without one, `--hd` renders 1×). `KREATORLAB_QUALITY=hemat|standar`
forces a profile, `KREATORLAB_CONCURRENCY=<n>` the number of browser tabs. A resumed render keeps the profile it started
with (`out/seg/profil.json`). PIXELSTORY gets no SMAA (pixel art stays crisp) and its twin is the same size.

`--cuts` is the list of planned hard cuts in film seconds (the shot list's start times after the first); the gate lets the
camera jump only there. Tag the film's characters, held props and touched furniture with `<Solid>` as you build them
(`import { Solid } from "../../core/qa/scene-qa.tsx"`) — an untagged film still gets the clean-frame scan, but nothing
can tell it that a hand went through a cup. If you mount your own `ThreeCanvas` instead of `Stage3D`, put `<QaProbe />`
last inside it and leave the 2D overlay out when `qaNoOverlay()` is true.

## Sound (classic and light styles: one shared engine)

The director styles make their own score and SFX. Every other style — PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD,
INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE, SKALA, ULIK, INFRASTRUKTUR, RANCANG, PUSAKA, LIDI, RINTIS, TARKAM — uses the shared engine, and **a film is never delivered with
the voice alone** unless the buyer asked for that:

1. **The film declares its sound plan** in its top component, from the same constants its picture uses, so the sound
   moves with the picture: `useSoundPlan({ duration, place, music, cues })` (`src/core/sound/plan.ts`).
   - `cues`: `{ t, kind, g?, pan?, dur?, f?, prompt? }` — `t` is the moment of the hit (a whoosh / slide peaks or lands
     there; a `riser` and `rain` START at `t` — a riser swells over `dur` into the hit at `t + dur`). Kinds: `whoosh`, `whoosh-fast`, `pop`, `click`, `tick`, `impact-hard`, `impact-soft`, `blade`, `riser`,
     `thump`, `boom`, `ding`, `slide`, `sparkle`, and `rain` (`t` = where it starts, `dur` = how long it falls). Rule of thumb: a cue for every visible action (a label or card appears,
     something lands, opens, is cut, a clock runs), 8–20 per 30 s, softer (`g: −4…−8`) for small things; nothing on a
     sincere line.
   - `...cameraSounds(RIG, SECONDS)` adds a sound at the fastest moment of every camera move, chosen from the library by
     the move (whip, slide, orbit, push in, pull back) and never the same twice in a row. A camera written as takes
     (LIDI `alur`): `...takeSounds(CAM)`. `cameraWhooshes` (one whoosh for all) stays for films already made.
   - **The sound library (prefer it for a new film):** 91 named sounds, made by code at render time, chosen by what
     happens on screen. Use the name as the `kind`: `{ t, kind: "dorong-masuk" }`. The 15 kinds above stay for
     physical events (a blade, a tool on metal, rain) and for films already made. Families 01–02 PEAK at `t`;
     `menanjak-*` and `simbal-terbalik` START at `t` and end 1 / 2 / 4 s later; all others start at `t`.

     | What happens | Names |
     |---|---|
     | A scene change | `sapuan-pendek` `sapuan-sedang` `sapuan-panjang` `sapuan-berat` `sapuan-ringan` `sapuan-ganda` `sapuan-bernada` `kibas` `hisap-lalu-potong` (swells, then cuts: put `t` on the cut) `sapuan-mendarat` (lands on a hit at `t`) |
     | The camera moves | `dorong-masuk` `tarik-keluar` `mengitari` `guncang` `lewat-kiri-ke-kanan` `lewat-kanan-ke-kiri` |
     | Something appears / goes | `muncul-kecil` `muncul-sedang` `muncul-besar` `muncul-beruntun` `gelembung` `tetes` `lenyap` |
     | Text and captions | `ketuk-a` `ketuk-b` `ketuk-c` `ketuk-spasi` `mengetik` `huruf-berbaris` `cap-kata-kunci` `coret-spidol` `centang` |
     | Numbers and data | `angka-berputar` `angka-berhenti` `grafik-naik` `grafik-turun` `data-masuk` `pindai` |
     | A hit, weight | `dentum-lembut` `dentum-keras` `gedebuk` `gelegar` `pukulan` `hentakan` `hantaman-besar` `ketok-kayu` `denting-logam` |
     | Tension rising | `menanjak-1-detik` `menanjak-2-detik` `menanjak-4-detik` `menanjak-bernada` `menanjak-bergetar` `simbal-terbalik` `jatuh-dalam` `meluncur-turun` `detak-jantung` `detik-jam` |
     | A screen, a button | `klik-lembut` `klik-tajam` `klik-ganda` `ketuk-layar` `tombol-ditekan` `saklar-nyala` `saklar-mati` `sentuh` `usap` `pilih` `jepret` |
     | News, a result | `denting` `denting-ganda` `pesan-masuk` `berhasil` `gagal` `peringatan` |
     | A broken screen | `rusak-sekejap` `tersendat` `semut` `pecah-bit` `menyala` `padam` |
     | Comedy | `pegas` `siul-naik` `siul-turun` `terpeleset` `wah-wah-gagal` `mata-berkedip` |
     | Wonder | `kilau` `tangga-ajaib` `koin` `lonceng` `bintang-jatuh` |

     Vary: not the same name twice in a row for the same kind of event. Not for real-world sounds (a gun, an animal, a
     crowd, an engine): those are a `prompt` cue (ElevenLabs) or stay unheard.
   - `music`: mood changes `[{ t, mood }]` — `penasaran`, `tegang`, `kagum`, `tenang`, `ceria`, `hangat`, `misteri`;
     follow the story (hook → curiosity, test → tension, reveal → wonder, verdict → warmth). `null` = no music.
   - `place`: the room tone under everything — `ruangan`, `dapur`, `teras`, `luar`, `jalan`, `alam`, `studio`.
2. `npm run sound -- --comp=<Name>Preview` writes `out/sound/<Name>Preview.wav` (+ the plan beside it) to audition;
   `render:final … --sound` makes the bed itself, sets it ~17 LU under the VO, ducks it while the VO speaks, masters the
   sum to −14 LUFS and reports dead air. A film without a plan stops there with a clear message; `--no-sound` only for a
   buyer who asked for the voice alone.
3. **The SFX are synthesised** (no samples, nothing to license), tuned against a reference set of ElevenLabs sound
   effects: envelope and spectrum per kind. **A cue may name a real effect for this film** with `prompt` ("Hard plastic
   helmet hitting a steel anvil, sharp metallic clank"); when that effect is in the buyer's library
   (`~/.kreatorlab/sfx/<name>.mp3`) it replaces the synthesised one. `npm run sound -- efek --comp=<Name>Preview` lists
   the effects the plan asks for and their file names. Making them: with the ElevenLabs connector in Claude, one sound
   effect per prompt (node type `sfx`, model `eleven_text_to_sound_v3`, one take — about 17 credits each; say the total
   before making them), download each result and save it under its printed name; with an API key on this computer,
   `npm run sound -- efek --comp=… --ya`. A buyer can also drop their own `kind-<kind>-*.mp3` files in the library to
   replace a kind everywhere. Offer it once, for the 1–3 sounds that carry the film (the big impact, the signature
   reveal), and make them only after the buyer's yes: the credits are theirs. Without a yes, or without ElevenLabs, the
   film is finished with the synthesised sounds; that is the default and costs nothing.
4. **The directed styles** (BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK, PALUNG, CHRONICLE, STORYBOOK,
   CINÉSTORY 3D, CHARACTER FLOW, PANELVERSE) keep their own engines, scores and signature sounds; their common effects
   (whoosh, pop, ding, tick, thud, riser, sparkle, boom, click) play the same tuned recipes, at the level the style
   mixed its own version at (`swapCue` in `scripts/lib/sfx-engine.mjs`; PANELVERSE in `scripts/pv-sfx.mjs`), and the
   buyer's VO is brought to −16 LUFS before it is mixed, so a quiet phone recording sits like a generated voice.
   Nothing to do per film.

## Quality bar

`references/quality-bar/` holds seven frames from each reference film, one row per style in `sheet-classic.jpg` / `sheet-story.jpg` (rows listed in `references/quality-gates.md` › Quality bar sheets; the CINÉSTORY row is a film that passed QA and review). Before showing a preview, compare your stills against the style's strip: subject detail, material separation, light, shadow contact, framing and typography should be in the same class. If they are clearly weaker, iterate before presenting (a new film usually needs 1–2 iterations).

## Landscape 16:9 (only when the buyer asks)

Portrait 9:16 is the default for every style and every request that does not name a format. Make a landscape film
only when the buyer asks in words ("landscape", "16:9", "horizontal", "mendatar", "versi YouTube", "untuk YouTube
panjang"); never offer it instead of portrait, never deliver both unless asked. CINÉSTORY, CHARACTER FLOW,
PANELVERSE, STORYBOOK, CHRONICLE and BEDAH have a switch in their own references. For the other styles (PIXELSTORY,
VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE) landscape is directed, never
converted — do not crop, pad, scale or letterbox a portrait render:

1. **Register** the same film component again from `PRESETS_WIDE`: `<Name>PreviewWide` (960×540 @ 30) and
   `<Name>FinalWide` (1920×1080 @ 60), plus its HD twin `<Name>FinalWideHD` (same component and props at
   `hdSize(1920, 1080)` = 2880×1620; PIXELSTORY: 1920×1080, never scaled) for `--hd` — without it `--hd` falls back to
   the 1× render. The portrait pair (and `<Name>FinalHD`) stays registered; `src/Root.tsx` shows all six for `Showcase`.
2. **One component, two framings.** `const { width, height } = useVideoConfig(); const wide = width > height;` and
   branch on `wide` only where the frame matters: camera keys, staging, 2D layout.
3. **Camera.** The same vertical fov shows three times the width in 16:9.
   - Studio / object films (PRECISION, TIMEFORGE, INNERWORKS, SKALA, ULIK): the object keeps its share of the frame height, so
     the keys usually stand; check that top typography and the object do not meet, and use the free width (object
     off-centre with the label beside it, exploded parts spread sideways instead of stacked).
   - Places (VOXELVERSE, PAPERWORLD, WORLDFORGE, BUILDFORGE): the wide frame reveals set edges, backdrop ends,
     unbuilt sides and the void. Narrow the lens (`wideFov(fov)` ≈ twice the portrait width) or re-key the shot, dress
     the set to the new edges, and stage people and buildings side by side instead of in depth.
4. **2D layer.** `Stage3D` hands the overlay `(k, layout)` with a 1920×1080 canvas: position from `layout.w` /
   `layout.h`, never from 1080 / 1920. Kit overlays take the render `height` and lay themselves out for landscape
   (TIMEFORGE `Overlay` / `TimeforgeFilm`, BUILDFORGE `StageLabel`). Labels: `projector(shot, 1920, 1080)`; a label
   column beside the object, ordered by the projected anchor height so leaders never cross. Captions
   sit in the lower fifth, at most two lines; keep text out of the top ~12 % / bottom ~8 % when other typography
   lives there.
5. **PIXELSTORY:** `SCREEN_WIDE` (1920×1080: `<CinematicCamera screen={SCREEN_WIDE}>`, the stage div and `Grain`
   sized with it); paint the set for a 240×135 art-pixel frame — a 135×240 set does not fill it. **PAPERWORLD:**
   `FORMAT_WIDE`; build the street across the width. Exploded views (PRECISION, INNERWORKS) travel sideways and
   need more width than the closed object: frame the open state, not the closed one.
6. **Review and deliver** like portrait: wide stills at every beat
   (`node scripts/stills.mjs out/stills-wide <times> <Name>PreviewWide`), preview `out/<id>_preview_960x540.mp4`,
   final `npm run render:final -- --comp=<Name>FinalWide --out=out/<id>_1920x1080_60fps.mp4 …` (it gates on
   `<Name>PreviewWide`; with `--hd` it draws `<Name>FinalWideHD` and the log line `part 0: … at 2880×1620` confirms it); ffprobe must
   say 1920×1080. When the buyer wants both formats: finish and get portrait approved first, then direct the wide one —
   each format gets its own stills review.

## Environment setup and troubleshooting (Claude-facing)

Use this before the first render on a buyer's machine. Talk to the buyer in plain Indonesian; run the
checks yourself; ask before installing anything or downloading large files.

### Requirements

| Item | Needed for | Notes |
|---|---|---|
| Node.js ≥ 22.13 + npm (CINÉSTORY, STORYBOOK, CHRONICLE, BEDAH, RINTIS, TARKAM: ≥ 22.18) | everything | Missing or too old → `SKILL_DIR/scripts/setup-tools.sh node=22.18 ffmpeg` (Windows: `setup-tools.ps1`) installs Node 22 into `~/.kreatorlab` without admin (SKILL.md step 0). Never send the buyer to nodejs.org. |
| 5 GB+ free disk recommended | packages (~370 MB), headless Chrome (~170 MB download, ~570 MB extracted), bundler cache (grows, deletable: `node_modules/.cache`), renders, temporary frames | ≈1.2 GB per project after the first render. Long 1080p renders use segments to avoid filling disk/swap |
| Internet | `npm ci`, first-render Chrome download | Fonts are bundled in `public/fonts`; rendering itself works offline |
| ffmpeg + ffprobe on PATH | VO analysis, contact sheets, final audio mux/loudness | Remotion renders video without them, but `vo`, `stills` sheets and `render:final` with VO need them. Missing → the same `setup-tools` command installs them (no Homebrew/winget needed). |
| whisper.cpp + a model (optional) | CHARACTER FLOW, CINÉSTORY, PANELVERSE, STORYBOOK, CHRONICLE and BEDAH word timings from any VO | `node SKILL_DIR/scripts/setup-whisper.mjs` (run it yourself: `whisper-cli` through `setup-tools` on every OS, or an existing Homebrew `whisper-cpp`, + `ggml-large-v3-turbo-q5_0.bin` in `~/.cache/whisper.cpp`, smoke-tested); `check-env` reports it. Without it CHARACTER FLOW needs the VO text (≈0.3 s less precise) |
| macOS `say` with the Indonesian voice Damayanti (optional) | CHARACTER FLOW, CINÉSTORY, PANELVERSE, STORYBOOK and CHRONICLE offline narration, only with the buyer's approval | `check-env` reports it; other systems bring a recorded VO |
| GPU/WebGL in headless Chrome | all 3D styles | Renders use `--gl=angle`. Best on a Mac with Apple Silicon or a PC with a GPU. Always run `npm run smoke` on a new machine. If WebGL fails (no GPU, some VMs or drivers), `stills.mjs` and `render-final.mjs` switch to `swangle` automatically (software, very slow: ~3 s per 540×960 frame on 2 CPUs) and save it in `.gl-mode`, which `remotion.config.ts` also reads; tell the buyer once, in plain words, that renders will be slow on this computer |

### First-run flow

1. Step 0 of SKILL.md: `setup-tools` installs a missing Node/ffmpeg itself (ask once in one sentence), then `npm run check-env` → read the report.
2. With permission: `node SKILL_DIR/new-project.mjs <folder> --kit=<style>` (never copy `starter/` or a kit by hand: their source ships packed), then `npm ci`.
3. `npm run smoke` and **look at the sheet**. Only after it passes, start look development.

Suggested buyer wording: "Sebelum mulai, aku cek dulu komputer kamu siap untuk render 3D (sekitar 1–3 menit; pertama kali mengunduh sekitar 540 MB dan memakai sekitar 1,2 GB ruang disk). Boleh aku lanjut?"

### Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `node: command not found` / version < 22.13 (CINÉSTORY: < 22.18) | Node missing/old | Run `setup-tools` (step 0) and use its `PATH PREFIX` |
| `npm ci` fails with network errors | offline / proxy | Retry with internet; `npm config get registry` |
| `npm warn install-scripts … esbuild` | npm 11+ blocks install scripts by default | Harmless for this project (binaries come from optional dependencies) |
| Stills are black / `WebGL` errors | GPU path unavailable in headless Chrome | The scripts already fall back to `swangle` and write `.gl-mode`; if stills are still black, check shaders. To retry the GPU after a driver update, delete `.gl-mode` |
| `delayRender` timeout on font | `public/fonts` missing from the project | Copy `starter/public/fonts` into the project again |
| Render dies / disk fills on long 1080p | swap + temp frames | `npm run render:final -- … --concurrency=2 --parts=4`; free disk; re-run (finished segments are reused) |
| `ENOSPC` | disk full | Free space: delete `node_modules/.cache` (bundler cache), old renders in `out/`, leftover `$TMPDIR/remotion-*` bundles |
| Audio out of sync | wrong offset or edited VO | Re-run `npm run vo`, keep cut keys in VO seconds, render final with the same `--offset`; verify with `ffmpeg -af silencedetect` on the output |
| VO too quiet/loud | not mastered | `render:final` masters to −14 LUFS; check the printed `in/out` LUFS |
| Fonts differ between machines | system fallback used | Keep `FONT` from `core/type/fonts.ts`; never rely on system fonts in overlays/canvases |

Report blockers plainly and stop before claiming a render worked.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠