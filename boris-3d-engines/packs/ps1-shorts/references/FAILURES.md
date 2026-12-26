# Failure Log — PS1 Shorts

Index + distilled prevention rules. Full symptom/cause/fix narratives live in the Detail Files at the end — open the matching one with `muse.read` before working in that area. IDs permanent; `V-*` codes link to entries.

Legend: [enforced] = prevented automatically (validator/engine default) · [rule] = prevented by a documented rule · [partly] = mitigated only, watch for it.

F-009 has no entry. F-010–F-018, F-020 and F-021 are index-only (no narrative entry).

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
| F-057 | Scripted edit put an inline `//` comment before existing code on the same line | tooling | [rule] comments on own line + grep |
| F-058 | Acting reaction makes the opener's first frame a mid-transition pose | acting | [rule] at:-1 on beat 0 + first-frame sheet |
| F-059 | Characters placed per beat float but set-time V-FLOAT never sees them | validator | [enforced] V-FEET / V-SINK |
| F-060 | Walk cycle dropped the hips at passing instead of contact; running hero snapped down a voxel ledge | animation | [enforced] contact drop + flat run |
| F-061 | Pose library: shoulder Y-twist sign flipped, so 'folded arms' swung the forearms outward | poses | [rule] sign convention documented |
| F-062 | Author blindness: after hours of iteration I stopped seeing wrong numbers and hidden subjects | process | [rule] independent reviewer pass |
| F-063 | Flat, rigid hands read as planks / broken forearms | characters | [enforced] relaxed default finger curl |
| F-064 | Unescaped apostrophe broke the compare viewer's whole script | tooling | [enforced] compare.mjs syntax guard |
| F-065 | Character read as a toy next to the reference (sphere head, stripe nose, helmet hair, flat clothes) | characters | [enforced] head.js + clothes.js |
| F-066 | Imported rig: additive pose offsets piled up frame after frame | rig | [enforced] rig.js self-sampling |
| F-067 | Mirrored Euler arm poses came out one-armed | rig/poses | [enforced] aim() character-space |
| F-068 | A random maze can't be composed | demo/camera | [rule] authored hero layouts |
| F-069 | VO densify: my own self-check was stricter than the detector | audio pipeline | [enforced] detector-definition check |
| F-070 | Validator false positives from single-sided geometry | validator | [rule] allow.occlusion |
| F-071 | Clear colour ≠ fog colour = a black hole at the end of the corridor | env | [rule] background = fog colour |
| F-072 | The "predicted person" appeared at its faintest moment | demo/animation | [rule] opacity path + strip check |
| F-073 | Backrooms v3 first pass: fresh-eyes review found what my stills missed | process | [rule] review masters, then re-review |
| F-074 | A reset that re-poses: the hero "walked" while seated in mid-air | rig/process | [rule] reset before base-pose change |
| F-075 | The foot lock floated a floor-sit | rig/characters | [enforced] FLOORSIT |
| F-076 | Partial bodies read as broken rigs, not as "glitching" | demo design | [rule] remove whole body + match-cut |
| F-077 | A bone-name prefix rule ate the "rig" in "Right" | rig import | [rule] separator-only prefix strip |
| F-078 | GLTFLoader renames bones (the side marker vanished) | rig import | [enforced] canonName L/R |

## Prevention rules, distilled

### Geometry, material, light, environment
- Subdivide big faces (`maxEdge`, default 0.5 m, `engine/core/geo.js`); per-surface affine strength 0.35–0.4 for floors/ceilings/walls, 0.7 default for props. Never build a floor with `new THREE.PlaneGeometry(w,d)` directly — use `geo.plane()`. (F-001)
- Project UVs from local position in metres (`worldUV`); target ~64 texels/m. (F-002)
- Any coplanar overlay (blob shadow, poster, screen, label, road marking): `geo.decal()` with `polygonOffset(-2,-8)` and ≥2 mm clearance at real scale, default lift 12 mm. Vertex snap moves depth by more than a few mm. (F-004, F-053)
- Keep key/practical light near-white (saturation < 0.15); put colour cast in ambient/hemi, fog and grade. Two-temperature rule: one cool key against one warm practical, neutral/warm surfaces — never stack one colour across walls × light × ambient. (F-005, F-029)
- Build windows/doors as real holes (`room({openings})` / `wallWithHoles`), wainscot clamped below holes. (F-006)
- Highlight shoulder (`post.shoulder`, default 0.72) on; V-HOT flags >25% clipped pixels. (F-007, F-018)
- Never fake depth with a flat near-black box on a hero-visible surface; model doors, panels, pulls, reveal gaps. (F-022)
- Paint iridescence into the albedo; keep matcap `env` for curved surfaces only — a flat disc has one normal and samples one texel. (F-024)
- PS1 materials: `clone()` must re-link shared uniforms in `G`; never deep-clone uniforms. Shader handles instancing — verify every asset feature in isolation; "looks plausible" ≠ correct (chip pins missing in videos 1–2). (F-034, F-037)
- Every custom BufferGeometry sets `normal` and `uv` (dummy values fine for unlit). (F-044)
- `set.far > domeRadius + max|camera − dome centre|`; domes `affine:0`, ≥32 segments. Verify a diagnosis by the fix changing the frame — if it doesn't, the diagnosis was wrong. Background = fog colour for any set whose geometry ends in view; voids that should read black get darkness from geometry or beat-level fog. (F-040, F-071)

### Camera, framing, placement, validator
- Validators: V-CLIP/V-INSIDE/V-UNDER, V-CROP/V-OFFSCR, V-TINY (readable at 360p), V-OCCL, V-SAFE (Shorts UI bottom/right), V-WHIP, V-JUMP, V-SHORT, V-DARK/V-HOT, V-FLOAT, V-ISECT (warn). (F-010–F-018, F-020, F-021)
- V-FG: non-subject owning >30% of frame closer than 2 m warns; deliberate foreground opts in with `allow.foreground`. (F-019)
- Subject tests use `solidBox()` (excludes `noCollide`/`blob_shadow`/wires) so blob shadows don't inflate the bbox. (F-025)
- `placeOn(obj, x, z, {surfaces:[ground]})` at the FINAL position; placing at origin then moving in Z lands the prop on whatever was under it. (F-028)
- Derive shot paths from the object's world position (`getWorldPosition`) or pass the Object3D as `look`; never hard-code targets for procedurally placed objects. (F-035)
- Portrait comparisons: stack in DEPTH (near/far) or shoot along the separation axis; at 45° vertical FOV a 9:16 frame is ~26° wide, under 1.2 m at 2–3 m. Label with projected `callout()`s. (F-023)
- Build gag geometry in CAMERA space from the element that must be seen; verify with a projection probe before rendering. (F-046)
- Voxel terrain: `voxCam()` searches azimuths for an AIR camera cell with clear sightline and throws if none exists. POV: `povRig` arms to ±0.075 m, +0.2 m up, rolled inward, plus thumbs attached to the held object's front face. (F-047, F-048)
- Relative-motion actors move AWAY from, or keep a constant gap to, the hero; check offset signs. (F-041)
- Single-sided geometry false-positives V-OCCL (raycast ignores culling): set `allow:{occlusion:true}` with the reason in a comment. Monitor screens render at 0xc4 grey, not white, or V-HOT false-alarms. (F-070)

### Engine order, edit timing, text, audio, tooling
- Animation is a pure function of `t` via `engine/core/prng.js`; grep `Math.random`/`Date.now` before rendering. (F-003)
- Order: hooks decide state, beats set state, sets render state. `engine.renderAt` calls `hooks.update` before `set.update`; state-driven live textures redraw in `set.onUpdate(...)`, which runs after beat logic. `update()` resets, `do()` sets, `set.onUpdate()` consumes. (F-008, F-054)
- `render.mjs video` runs the validator first and aborts on errors unless `--force`. Scene init fails fast: `render.mjs open()` aborts on the first `pageerror` instead of waiting out 120 s. (F-027, F-042)
- Audio synth: one continuous gliding bass oscillator, equal-power crossfades; verify with `showspectrumpic`. Densify checks must enforce the detector's silence definition (RMS < thr AND peak < thr+12) plus unchanged voiced duration. (F-030, F-069)
- Captions: `vo.txt` is the exact script; `ingest-vo` aligns it to Whisper timing. Solid black caption box by default. After any shot split/reorder, re-render `stills mid` and read each caption against its image. TODO (F-069): monotonic times in `ingest-vo.mjs`. (F-031, F-036, F-038)
- Write the VO script first; `E.retime([anchor phrases])` sets shot starts at the spoken anchor; in-shot events use `E.at('phrase') − shot.t0` or shot-duration fractions, never absolute seconds. (F-039)
- Overlay fitting: fit to the true animation maximum, not its endpoint — `bigText` pop-in peaks at PEAK ≈ 1.38; auto-fit uses `(width + outline) × PEAK` within 96% of nearer-edge space. Validator can't see 2D overlays: check FIRST frames. (F-055)
- Wrap screen text on word boundaries first, then reveal characters across those lines. (F-056)
- Scripted edits: comments on their OWN line, never inline before existing code; `render.mjs` runs `swallowLint()` (exit 1 unless `--force`). Any hand-edited HTML/JS gets a syntax check after every edit (`compare.mjs` guard; use ’ in display text). (F-057, F-064)

### Characters, poses, imported rigs
- Hair: cap `thetaLength` solved to end above the brows; hairline/sideburns/fringe painted into the face texture; back-of-head UVs sample hair colour; nape piece fills the silhouette (sphere phi π/2 = +Z front, 3π/2 = back). (F-043)
- Seated beats: `seated(pose)` forces sit legs/hip drop under any upper-body pose. Floor-sit: `FLOORSIT` (thighs flat, knees straight, feet toes-up) so the ankle foot-lock lands hips at floor level. (F-045, F-075)
- Face UVs: never mix projections across one triangle — `toNonIndexed()` + per-triangle UVs; soft narrow side shading, side hair ends above the ear, soft-skin texel below ear level. Check characters at 0°/45°/90°/180° and verify in the FINAL master at the exposing angle. (F-052)
- Poses default to a relaxed finger curl (fingers −0.55, index −0.4 rad) on any side the pose doesn't set; explicit finger poses (point, cheer) unchanged. (F-063)
- Walk: hip drop at CONTACT, `drop = −0.88·(1 − cos(s·A))`, stride 0.47–0.6 rad; paths placed by `flatNear()` (nearest flat 5–6 column run) so voxel steps don't teleport/occlude. Residual: 10 cm toe-dip warning accepted. (F-060)
- Pose sign convention: to bring a forearm across the body, twist the shoulder negative on L, positive on R (elbow bend swings the forearm forward, Y-twist rotates that plane). Verify every new pose at full resolution from the front. (F-061)
- Character fidelity (F-065): modelled head (`head.js` v3) + clothing v2 (`clothes.js`: folds, seams, lapels); hair is a volume. Any character change gets a `_charlab` turnaround (0/30/60/90/135/180°) + real-scene close-up.
- Per-beat placement checks: V-FEET raycasts from ankles every QA sample (warn >6 cm, error >12 cm, `allow.float` exempts airborne); V-SINK warns >10 cm sunk. Rays start 0.3 m ABOVE the ankle. (F-059)
- Opener: beat 0 passes `at:-1` (settled from frame 0); after any beat-0 change, check a still at 0.1–0.2 s and include `out/_COMPARE/_hooks/first_frames.png` in review. (F-058)
- Imported rigs: sample the clip yourself every commit (`rig.js` `KeyframeTrack.createInterpolant()` per track) so additive offsets are idempotent — never let `AnimationMixer` skip a write at a repeated clip time. Anything adding on top of a clip must restore the clip pose every frame; verify with a numeric probe. (F-066)
- Mirrored arm poses: use `aim()` (character-space direction, +X = character's left; mirror by negating x), not mirrored local Eulers. `APOSES` are aims; `RPOSES` for small tweaks/legs only. Conventions: UpLeg +x = hip flexion, Leg −x = knee flexion, Head/Neck +y = face left. (F-067)
- Reset discipline: `update()` should only reset; if it applies a default pose, every beat needing a different base pose starts with `ru.reset(t)` first, or offsets pile sit+walk. (F-074)
- Bone names: strip prefixes only with their separator (`mixamorig:`, `armature_`, `rig:`) — bare `/^rig/` ate "Right". `canonName()` accepts bare trailing L/R (GLTFLoader strips `.L`); log the canonical map on first load of any new rig. (F-077, F-078)

### Demo design, copy, process
- Falsifiability check for every demo/gag: "would the frame differ if X weren't happening?" Draw-order glitch needs a nearer overlapping object and unfogged geometry (partition with doorway, lit crates behind solid sections). Empty-seat gag needs a see-through cabin, window-tight frame on the seat, and a big overlay. (F-026, F-049)
- Supernatural exits: remove the WHOLE body at once (stutter, jitter, heavy snap, bold glitch bars in bursts), then match-cut to arrival, same pose/camera side. Partial bodies read as broken rigs. (F-076)
- Looping processes start mid-cycle: pre-roll (`fac.update(t − t0 + 8)`) unless the start IS the story. (F-033)
- Labels, HUD and animation derive from the SAME index/data; never hand-assign a duplicate mapping. Check frame strips for logical consistency, not just looks. (F-032)
- Hero compositions get authored geometry (`photoRoom()`: alcove partition, doorway into a second lit room, wall stub); procedural mazes are for backgrounds/depth only — 6 of 8 random-maze photo cameras were blank walls. (F-068)
- Opacity/timing gags: check a 5 fps strip, not a mid-beat still ("predicted person" cleared the wall only at k≈0.75 while fading; fix in detail). (F-072)
- v1 copy failures (bad example, F-050): topic syllabus instead of one story, 2.4–2.7 words/s delivery, spec lists, summary outros. Prevention: `tools/lint-script.mjs` gate + TTS at 1.2x; v2 measured 3.23–3.61 words/s (reference median 3.44). Diagnosis: `docs/COPYWRITING.md` §5.
- v1 edit/grade failures (bad example, F-051): 4–8 s shots, black dips on every cut, fades in/out, dark vignette-heavy "horror" grade, big boxed VT323 captions. Prevention: `E.beats()` VO-anchored hard cuts, `LOOKS.*` presets, `captionsShort`. See `docs/VISUAL_STANDARD.md`.
- Author blindness (F-062/F-073): review what the frame shows, not what you meant. Fresh-eyes review (script + current renders only) on 2 fps sheets of the actual masters, strips regenerated first, then re-review the re-render. A QA pass is not a quality pass. F-073 specifics in detail file.

## Detail Files

- `failures-detail/failures-detail-material-light-env.md` — F-001, F-002, F-004–F-007, F-022, F-024, F-029, F-034, F-037, F-040, F-044, F-052, F-053, F-071. Open before changing materials, geometry, lighting/grade, sky/fog, face textures.
- `failures-detail/failures-detail-camera-validator.md` — F-019, F-023, F-025, F-028, F-035, F-041, F-046–F-048, F-059, F-070 + table-only F-010–F-018, F-020, F-021. Open before changing cameras, framing, placement, validators.
- `failures-detail/failures-detail-engine-text-audio.md` — F-003, F-008, F-027, F-030, F-031, F-036, F-038, F-039, F-042, F-054–F-057, F-064, F-069. Open before changing engine order, VO timing, captions, audio, tooling.
- `failures-detail/failures-detail-characters-rig-demo.md` — F-026, F-032, F-033, F-043, F-045, F-049–F-051, F-058, F-060–F-063, F-065–F-068, F-072–F-078. Open before changing characters, rigs, demo design, copy, review.
