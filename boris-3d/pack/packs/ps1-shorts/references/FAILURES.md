# Failure Log

Every visual or technical failure found during development, with **symptom**, **root cause**, **fix**, **where the fix lives**, and **how it is now prevented**. IDs are permanent — never reuse an ID. Validator codes (`V-*`) link to the entries they enforce. There is no F-009; the sequence skips it.

Legend: [enforced] = prevented automatically (validator/engine default) · [rule] = prevented by a documented rule · [partly] = mitigated only, watch for it (no current entry is [partly]).

This file is the index and the rules. Full symptom/cause/fix detail per entry lives in the detail files listed at the end — open the matching one before acting on an entry.

## Rules that matter most

**Determinism & engine order.** Scenes are a pure function of `t` — no `Math.random()`/`Date.now()` in scene code, grep before rendering (F-003). Order per frame: `hooks.update` (decide state) → beat `do()` (set state) → `set.update`/`set.onUpdate` (render/consume state); `update()` only resets, never re-poses (F-008, F-054, F-074).

**Geometry & material.** Never raw `THREE.PlaneGeometry` floors — builders subdivide (`maxEdge` 0.5 m) and set per-surface affine strength (F-001); UVs are world-projected at ~64 texels/m (F-002). Any coplanar overlay (decal, screen, label) gets ≥2 mm clearance AND `geo.decal()` polygon offset (F-004, F-053). Custom geometry always sets `normal`+`uv` (F-044). `mat.clone()` is patched to re-link shared uniforms — never deep-clone PS1 uniforms (F-037). Never mix UV projections across one triangle's vertices (F-052).

**Camera & validator.** Authored paths are checked mid-path, not just endpoints: subject in frame/readable at 360p/not occluded/inside Shorts safe area, no whip pans, no non-subject foreground >30% closer than 2 m (F-010–F-015, F-019). Derive camera targets from object world position, never hard-coded positions a layout function owns (F-035). Build gag geometry in camera space and probe its projection (F-046). Side-by-side pairs stack in depth — at 45° VFOV a 9:16 frame is ~26° wide (F-023). `set.far` must exceed dome radius + camera offset (F-040). Background colour = fog colour where geometry ends in view (F-071).

**Placement.** `placeOn` at the FINAL position, surfaces restricted when stacking isn't intended (F-028). Anything positioned inside a beat's `do()` needs a per-frame check (V-FEET/V-SINK), not set-time V-FLOAT (F-059). Relative-motion actors move away from or keep constant gap to the hero (F-041).

**Characters, poses & rig.** Check every character/pose at full resolution from front and at 0/45/90/180° — thumbnails hide failures (F-052, F-061, F-065). Shoulder Y-twist: negative L / positive R brings forearm across body (F-061). `pose()` applies relaxed finger curl by default (F-063). Mirrored arm poses use `aim()` in character space, not mirrored Eulers (F-067). Anything adding onto an animation clip restores clip pose every frame; verify with numeric probe (F-066). Log the bone-name map on first load of any new rig; strip name prefixes only with their separator (F-077, F-078). Seated beats use `seated(pose)`; floor-sits keep knees straight or the foot lock floats them (F-045, F-075).

**Edit, VO & captions.** Write the VO script first; anchor every shot with `E.retime()` and derive in-shot timings from VO, never absolute seconds (F-039). Captions show script text (`vo.txt`) on whisper timing via `ingest-vo` alignment (F-036). After any shot split/reorder, re-render `stills mid` and read captions against images (F-031). Fit overlay text to the animation's true maximum (pop-in peak ≈1.38×), and check overlays on their first frames — validators can't see 2D (F-055). Delivery target ~3.2–3.6 words/s; `lint-script` gates copy (F-050, F-051).

**Lighting & grade.** Key light near-white (saturation <0.15); colour cast lives in ambient/hemi, fog, and grade (F-005). Two-temperature rule: one cool key vs one warm practical, neutral/warm surfaces (F-029). `post.shoulder` (0.72) prevents white clipping; V-HOT flags >25% clipped (F-007).

**Demo design.** A visual proving X must differ if X weren't happening — check the counterfactual frame (F-026, F-049). Looping processes start mid-cycle via pre-roll (F-033). Labels/HUD/animation derive from one index/data source, never hand-duplicated (F-032). Hero compositions get hand-authored geometry; procedural layouts are backgrounds (F-068). Supernatural exits remove the whole body at once, then match-cut same pose/same camera side (F-076).

**Process & tooling.** `render.mjs` aborts on open QA errors and on scene-init `pageerror` (fail-fast, no 120 s waits) unless `--force` (F-027, F-042). Scripted edits put comments on their own line; `swallowLint()` guards every run (F-057). Hand-edited HTML/JS gets a syntax check after every edit (F-064). A QA pass is not a quality pass: fresh-eyes review of sheets from the ACTUAL masters (regenerated, not stale strips), then a second review of the re-render (F-062, F-073). Opener's first frame is its thumbnail — beat 0 uses `at:-1`, check a 0.1–0.2 s still (F-058).

**Open items.** `ingest-vo.mjs` should enforce monotonic word times for single-token matches (F-069). Validator should skip back-facing hits instead of needing `allow.occlusion` (F-070). Caption entries carrying `shot:` with QA mismatch warning — planned, not built (F-031).

## Index

| ID | Title | Area | Status |
|---|---|---|---|
| F-001 | Affine texture "swim" on large polygons | material/geo | [enforced] |
| F-002 | Inconsistent texel density across props | geo/tex | [enforced] |
| F-003 | Non-deterministic frames | engine | [rule] |
| F-004 | Decals / blob shadows vanish (z-fight under vertex snap) | material | [enforced] |
| F-005 | Coloured light muddies saturated props | lighting | [rule] |
| F-006 | Windows invisible behind solid wall plane | assets | [enforced] |
| F-007 | Flat surfaces under lights clip to white | post | [enforced] |
| F-008 | Live screen shows previous state (update order) | engine | [enforced] |
| F-010 | Camera clips into geometry | camera | [enforced] V-CLIP/V-INSIDE/V-UNDER |
| F-011 | Promised subject cropped / off-screen | camera | [enforced] V-CROP/V-OFFSCR |
| F-012 | Subject too small to read at 360p | camera | [enforced] V-TINY |
| F-013 | Subject occluded by foreground geometry | camera | [enforced] V-OCCL |
| F-014 | Subject under Shorts UI (bottom/right) | camera | [enforced] V-SAFE |
| F-015 | Unmotivated whip pans | camera | [enforced] V-WHIP |
| F-016 | Jump cuts | edit | [enforced] V-JUMP |
| F-017 | Shots too short to read | edit | [enforced] V-SHORT |
| F-018 | Frames too dark / blown out | grade | [enforced] V-DARK/V-HOT |
| F-019 | Non-subject foreground dominates frame | camera | [enforced] V-FG |
| F-020 | Floating props | placement | [enforced] V-FLOAT |
| F-021 | Interpenetrating props | placement | [enforced] V-ISECT (bbox, warn) |
| F-022 | Flat black cavity reads as a hole | assets | [rule] |
| F-023 | Side-by-side comparisons don't fit 9:16 | camera | [rule] + V-CROP |
| F-024 | Matcap iridescence is constant on flat surfaces | material | [rule] |
| F-025 | Blob shadows inflate subject bbox (false crops) | validator | [enforced] |
| F-026 | "Draw-order" glitch invisible | demo design | [rule] |
| F-027 | Final render shipped with open QA errors | process | [enforced] render gate |
| F-028 | placeOn while overlapping lands a prop ON another prop | placement | [enforced] V-FLOAT |
| F-029 | Monochrome grade from coloured walls + coloured light | lighting | [rule] |
| F-030 | Music bed dropouts at bar lines (synth) | audio | [enforced] |
| F-031 | Captions desync after shot split/reorder | edit | [rule] |
| F-032 | HUD state and 3D labels disagree | demo logic | [rule] |
| F-033 | Process demo starts empty (no pre-roll) | demo design | [rule] |
| F-034 | InstancedMesh ignored by PS1 shader (stars, chip pins invisible) | material | [enforced] |
| F-035 | Camera targets hard-coded to positions a layout function owns | camera | [rule] |
| F-036 | Whisper mishears script words in captions | pipeline | [enforced] script alignment |
| F-037 | material.clone() severs shared light/fog uniforms | material | [enforced] |
| F-038 | Outlined captions unreadable over bright/busy frames | text | [enforced] caption box |
| F-039 | Visual beats authored on a guessed timeline drift from real VO | edit | [enforced] E.retime(anchors) |
| F-040 | Sky dome clipped by far plane → pale polygon "hole" | camera/env | [rule] |
| F-041 | Traffic/actors drift into the hero object | animation | [rule] + V-OCCL |
| F-042 | Scene init errors wait out a 120 s timeout | tooling | [enforced] fail-fast |
| F-043 | Hair cap covers eyes / fringe misses hairline | characters | [enforced] |
| F-044 | Custom BufferGeometry without normal/uv renders black | material | [rule] |
| F-045 | Standing poses stand the character up out of the chair | characters | [enforced] seated() |
| F-046 | Gag geometry placed in world axes misses the camera | camera | [rule] |
| F-047 | Camera buried in voxel terrain is invisible to V-CLIP | validator | [enforced] voxCam |
| F-048 | POV hands outside a 9:16 frame → floating phone | camera | [enforced] povRig |
| F-049 | Gag not visible (opaque cabin hides the empty seat) | demo design | [rule] |
| F-050 | v1 copy: topic-syllabus scripts, slow delivery, summary outros | copy | [rule] lint-script |
| F-051 | v1 edit: 4–8 s shots + black dips; dark moody grade | edit/grade | [rule] beats + LOOKS |
| F-052 | Mixed UV projections per triangle smear the face texture on the cheek | characters | [enforced] per-triangle UVs |
| F-053 | Screen overlay 0.5 mm off the body z-fights under vertex snap | geometry | [rule] decal + 2 mm |
| F-054 | Live texture redrawn before beat logic → stale frame after each cut | engine order | [rule] set.onUpdate |
| F-055 | Pop-in overshoot pushes wide overlay text past the frame edge | overlays | [enforced] bigText auto-fit |
| F-056 | In-world screen text wrapped mid-word | text | [rule] word-wrap reveal |
| F-057 | Scripted edit put an inline // comment before existing code on the same line | tooling | [rule] comments on own line + grep |
| F-058 | Acting reaction makes the opener's first frame a mid-transition pose | acting | [rule] at:-1 on beat 0 + first-frame sheet |
| F-059 | Characters placed per beat float but set-time V-FLOAT never sees them | validator | [enforced] V-FEET / V-SINK |
| F-060 | Walk cycle dropped the hips at passing instead of contact; running hero snapped down a voxel ledge | animation | [enforced] contact drop + flat run |
| F-061 | Pose library: shoulder Y-twist sign flipped, so 'folded arms' swung the forearms outward | poses | [rule] sign convention documented |
| F-062 | Author blindness: wrong numbers and hidden subjects missed after repeated review | process | [rule] independent reviewer pass |
| F-063 | Flat, rigid hands read as planks / broken forearms | characters | [enforced] relaxed default finger curl |
| F-064 | Unescaped apostrophe broke the compare viewer's whole script | tooling | [enforced] compare.mjs syntax guard |
| F-065 | Character read as a toy next to the reference (sphere head, stripe nose, helmet hair, flat clothes) | characters | [enforced] head.js + clothes.js |
| F-066 | Imported rig: additive pose offsets piled up frame after frame | rig | [enforced] rig.js clip sampling |
| F-067 | Mirrored Euler arm poses came out one-armed | poses/rig | [enforced] aim() |
| F-068 | A random maze can't be composed | layout | [rule] photoRoom() |
| F-069 | VO densify: my own self-check was stricter than the detector | audio | [enforced] detector definition |
| F-070 | Validator false positives from single-sided geometry | validator | [rule] allow.occlusion |
| F-071 | Clear colour ≠ fog colour = a black hole at the end of the corridor | env | [rule] |
| F-072 | The "predicted person" appeared at its faintest moment | animation | [rule] opacity plateau |
| F-073 | Backrooms v3 first pass: fresh-eyes review found what stills missed | process | [rule] review masters |
| F-074 | A reset that re-poses: the hero "walked" while seated in mid-air | rig | [rule] ru.reset(t) |
| F-075 | The foot lock floated a floor-sit | characters | [enforced] FLOORSIT |
| F-076 | Partial bodies read as broken rigs, not as "glitching" | demo design | [rule] whole-body exit + match-cut |
| F-077 | A bone-name prefix rule ate the "rig" in "Right" | rig import | [rule] strip with separator |
| F-078 | GLTFLoader renames bones (the side marker vanished) | rig import | [enforced] canonName() |

## Detail Files

Open each with `muse.read` when its topic comes up:

- `~/workspace/custom-skills/boris-3d/pack/packs/ps1-shorts/references/FAILURES-detail-geometry-material.md` — F-001, F-002, F-004, F-024, F-034, F-037, F-044, F-053. Open when building geometry/materials/decals, or when a texture/depth symptom appears.
- `~/workspace/custom-skills/boris-3d/pack/packs/ps1-shorts/references/FAILURES-detail-camera-validator.md` — F-010–F-021 (validator-only codes), F-019, F-023, F-025, F-035, F-040, F-046, F-047, F-048, F-059, F-070. Open when framing shots, placing cameras, or answering a validator code.
- `~/workspace/custom-skills/boris-3d/pack/packs/ps1-shorts/references/FAILURES-detail-characters-rig.md` — F-041, F-043, F-045, F-052, F-058, F-060, F-061, F-063, F-065, F-066, F-067, F-074, F-075, F-077, F-078. Open when building characters/poses/walk cycles or importing rigs.
- `~/workspace/custom-skills/boris-3d/pack/packs/ps1-shorts/references/FAILURES-detail-pipeline-edit-audio.md` — F-003, F-005, F-007, F-008, F-027, F-029, F-030, F-031, F-036, F-038, F-039, F-050, F-051, F-054, F-055, F-056, F-057, F-064, F-069, F-071, F-072. Open when touching engine order, VO/captions, edit timing, grade/lighting, overlays, or scripted edits.
- `~/workspace/custom-skills/boris-3d/pack/packs/ps1-shorts/references/FAILURES-detail-process-demo.md` — F-006, F-022, F-026, F-028, F-032, F-033, F-042, F-049, F-062, F-068, F-073, F-076. Open when designing demos/gags, placing props, or running QA/review.
