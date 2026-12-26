# FAILURES detail — characters, poses & rig

Detail behind `FAILURES.md`. Open when building characters, poses, walk cycles, or importing rigs/animations. IDs match the main index.

## F-041 Traffic/actors drift into the hero object
- Symptom: same-lane traffic crept toward player car (`offset + lt*1.5`) and overlapped it (V-OCCL).
- Rule: relative-motion actors move AWAY from, or keep constant gap to, hero. Check sign conventions on every relative offset.

## F-043 Hair cap covers eyes / fringe misses hairline
- Symptom: hair-cap hemisphere down to eyebrows read as helmet; fringe block floated off forehead.
- Fix: cap `thetaLength` solved to end above brows; hairline, sideburns, fringe painted INTO face texture so they always meet; back-of-head UVs sample hair colour; nape piece fills back silhouette (sphere phi gotcha: π/2 = +Z front, 3π/2 = back).

## F-045 Standing poses stand the character up out of the chair
- Fix: `seated(pose)` keeps upper body, forces sit legs/hip drop. Use for every seated beat.

## F-052 Mixed UV projections per triangle smear the face texture on the cheek
- Symptom: at 30°+ off-axis (MCU/ECU), cheek showed blocky brown/skin stripes like dirt or bruise.
- Cause: indexed sphere — front vertices planar face projection, back vertices corner texel; straddling triangles interpolated whole 64×64 face across a thin band. Hard-edged painted side shading (6 px bands + temple blocks) added dark patches.
- Fix: `toNonIndexed()` + per-triangle UV (all planar or all back texel); side shading 4 px soft; side hair 7 px, ends above ear. Follow-up: back triangles use hair texel above ear level (avg y ≥0.10), soft-skin texel below (long hair excepted) — first fix alone left a brown band temple→jaw behind ear.
- Rule: never mix UV projections across one triangle's vertices; split at seam. Check every character asset at 0°/45°/90°/180°, and verify fix in FINAL master at exposing angle, not only mid-beat still.

## F-058 Acting reaction makes opener's first frame a mid-transition pose
- Symptom: first frame (the thumbnail a scrolling viewer decides on) showed hero arm flailing between poses.
- Cause: `act()` starts reactions 0.04–0.12 s into beat — life on a cut mid-video, transition pose on frame 1.
- Fix: opening beats `at: -1` (settled from frame 0) in PS1, CPU, LLM and scope. Verified 0.15 s and 0.5 s identical/clean.
- Rule: opener's first frame is its thumbnail. After any beat-0 change, check still at 0.1–0.2 s; include `out/_COMPARE/_hooks/first_frames.png` in review.

## F-060 Walk cycle dropped hips at passing instead of contact; running hero snapped down voxel ledge
- Symptom: walkers hovered 7–25 cm at each footfall; running hero dropped 1 m in one frame crossing a step.
- Cause (walk): hip drop at PASSING (|cos|=1), but at CONTACT straight legs are shorter vertically by legLen·(1−cos stride), lifting both feet. Cause (ledge): `place()` snaps y to voxel column under root.
- Fix: drop = −0.88·(1−cos(s·A)) (planted foot stays grounded), stride 0.47–0.6 rad; running beat on first 6-column flat stretch (searched at build); CPU hero path inside desk edge; robotaxi passenger got car-seat pose (chair pose pushed shins 0.34 m through floor pan). Second pass: EVERY walking path in v2_minecraft placed by `flatNear()` (nearest flat run of 5–6 columns) — a 1-block step hid 55% of hero (V-OCCL blocked render, as designed).
- Residual: 10 cm toe-dip V-SINK warning during run, from foot rotation at contact — warning only, accepted.

## F-061 Pose library: shoulder Y-twist sign flipped ('folded arms' swung outward)
- Symptom: `POSES.cross` showed arms out, hands by shoulders — only noticed at full resolution.
- Cause: LEFT arm (+x): positive Y-twist turns forearm OUTWARD. `cross`/`scared`/`carry` sign backwards (`think`/`facepalm` already right).
- Fix: `cross` = shoulders −0.22 forward, twist −0.8 (L) / +0.8 (R), elbows −1.75.
- Rule: to bring forearm across body, twist shoulder negative on L, positive on R. Verify every new pose full-res from front, not thumbnail.

## F-063 Flat, rigid hands read as planks / broken forearms
- Symptom: supporting hand (think) read as untextured tan slab; raised hands as flat boards.
- Cause: poses not setting fingers left them straight — palm+fingers one flat 0.175 m box in line with forearm.
- Fix: `pose()` applies relaxed curl (fingers −0.55, index −0.4 rad) to any side pose doesn't set; poses setting fingers (point, cheer) unchanged. `think` tucks/curls supporting hand. For the PS1 face-pop gag the arms stay down, so nothing covers the wall-through-face moment.

## F-065 Character read as toy next to reference (sphere head, stripe nose, helmet hair, flat clothes)
- Symptom (user screenshot): face texture sliding over cheek, nose as two stripes (scratches), thin helmet hair + strip off back, flat box ears, sphere head (no jaw/chin/brow), flat colour-box clothes.
- Reference: modelled heads (jaw, brow, nose geometry), continuous skin textures, baked shading; clothes with painted folds/seams/lapels; hair volume with broken edge.
- Fix: head v3 (`engine/assets/head.js`), clothing v2 (`engine/assets/clothes.js`); see ASSETS.md. Found/fixed en route: crown hole (hair UV v=1 sampled transparent jagged row), cone crown, eye line too high, lapels folding over shirt (sign error).
- Rule: any character change gets `_charlab` turnaround (0/30/60/90/135/180°) + real-scene close-up before shipping.

## F-066 Imported rig: additive pose offsets piled up frame after frame
- Symptom: axis probe — 0.5 rad foot twist moved toe 1 m; x/y/z probes on same bone identical.
- Cause: `THREE.AnimationMixer` (`PropertyMixer.apply`) only writes bone when sampled clip value changed; at repeated clip time (held pose / second commit same frame) previous offsets kept and new multiplied on top.
- Fix: `engine/assets/rig.js` samples clip itself (`KeyframeTrack.createInterpolant()` per track, written every commit) — commit idempotent.
- Rule: anything adding on top of a clip must restore clip pose every frame. Verify with numeric probe, not still.

## F-067 Mirrored Euler arm poses came out one-armed
- Symptom: push-wall/typing/pointing as mirrored bone-local Euler offsets → one arm forward, other folded at chest.
- Cause: model idle frame not left/right symmetric; same local rotation composes to different world directions at large angles.
- Fix: `aim()` in rig.js swings bone so child points along character-space direction (+X = character's left); mirroring = negate x. `APOSES` (scared, hug, shrug, pushWall, typing, armsUp, armsOut, handOnWall, point, phone, rubEyes) are aims; Euler `RPOSES` kept for small tweaks + legs (crouch, sit, look).
- Measured conventions (rig.js header): UpLeg +x = hip flexion; Leg −x = knee flexion; Head/Neck +y turns face to character's left.

## F-074 A reset that re-poses: hero "walked" while seated in mid-air
- Symptom: walking into wall showed crouched seated figure floating, shadow below.
- Cause: video `update()` calls `seatHero()` every frame ADDING sit offsets; standing beats added walk on top → sit+walk.
- Fix: standing beats in such sets start with `ru.reset(t)`.
- Rule: `update()` should only reset. If it must apply default pose, every beat needing different base pose resets first.

## F-075 Foot lock floated a floor-sit
- Symptom: after landing "on carpet", hero sat ~0.35 m up.
- Cause: `ground()` pins lowest ankle to floor; bent knees hang feet below hips, hips stay 0.36 m up.
- Fix: floor-sit keeps thighs flat, knees straight (`FLOORSIT`: UpLeg 1.56, feet 0.35 toes-up); foot lock then lands hips at floor.

## F-077 Bone-name prefix rule ate "rig" in "Right"
- Symptom: first GLB load crashed (`getWorldPosition` undefined); no right-side bone found.
- Cause: normaliser stripped bare `/^rig/` prefix (meant for `rig:`/`rig_` exports) — "rightupleg" → "htupleg".
- Fix/Rule: strip prefixes only with separator (`mixamorig:`, `armature_`, `rig:`); log bone-name → canonical-name map on first load of any new rig (`videos/_cliplab`).

## F-078 GLTFLoader renames bones (side marker vanished)
- Symptom: motion library failed to load; no left/right leg bones in Quaternius rig.
- Cause: `PropertyBinding.sanitizeNodeName` strips `.` `:` `[` `]` `/` — `DEF-thigh.L` arrives as `DEF-thighL`.
- Fix/Rule: `canonName()` also accepts bare trailing `L`/`R` after lowercase letter or digit. Table test covers Meshy, Rigify-sanitised, Mixamo names. Always log canonical bone map for new rig (`videos/_cliplab` prints both).
