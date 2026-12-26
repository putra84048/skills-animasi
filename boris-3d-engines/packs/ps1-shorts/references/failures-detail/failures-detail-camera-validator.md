# Failure detail — Camera, framing, placement and validator failures (table-only F-010–F-018, F-020, F-021; plus F-019, F-023, F-025, F-028, F-035, F-041, F-046–F-048, F-059, F-070)

Full symptom / cause / fix narratives. IDs are permanent; `../FAILURES.md` keeps the index and the distilled prevention rule for each ID.

## F-010–F-018, F-020, F-021 (index-only; no narrative entry)
- F-010 Camera clips into geometry — [enforced] V-CLIP/V-INSIDE/V-UNDER
- F-011 Promised subject cropped / off-screen — [enforced] V-CROP/V-OFFSCR
- F-012 Subject too small to read at 360p — [enforced] V-TINY
- F-013 Subject occluded by foreground geometry — [enforced] V-OCCL
- F-014 Subject under Shorts UI (bottom/right) — [enforced] V-SAFE
- F-015 Unmotivated whip pans — [enforced] V-WHIP
- F-016 Jump cuts — [enforced] V-JUMP
- F-017 Shots too short to read — [enforced] V-SHORT
- F-018 Frames too dark / blown out — [enforced] V-DARK/V-HOT
- F-020 Floating props — [enforced] V-FLOAT
- F-021 Interpenetrating props — [enforced] V-ISECT (bbox, warn)

## F-019 Non-subject foreground dominates the frame
- **Symptom:** the diner establishing drift ended with an unrelated tabletop filling the bottom 40% of the frame. It read as a camera operator bumping into furniture.
- **Cause:** the camera path was only authored at its endpoints. The end point landed about 1.5 m from a prop that wasn't the subject, and the subject bbox checks (V-CROP/V-OCCL) can't see that.
- **Fix:** V-FG casts a 9×16 ray grid, attributes each hit to its top-level prop, and warns when a non-subject owns >30% of the frame closer than 2 m.
- **Prevention:** [enforced] V-FG. Deliberate foreground framing (a "dirty" over-the-shoulder shot) must opt in with `allow.foreground` or list the object in `ignoreOccluders`.

## F-023 Side-by-side comparisons don't fit 9:16
- **Symptom:** "float vs integer" teapots were placed left/right and cropped. B3c (phone vs RAM) had the same problem.
- **Cause:** at 45° vertical FOV a 9:16 frame is only ~26° wide. At 2-3 m that's under 1.2 m of width.
- **Fix:** stack comparisons in DEPTH (near/far) or shoot along the axis of separation, so the pair reads top/bottom on screen. Label with projected `callout()`s, not fixed screen positions.
- **Prevention:** [rule] CINEMATOGRAPHY §Portrait framing. V-CROP catches violations.

## F-025 Blob shadows inflate subject bbox
- **Symptom:** validator reported teapots and consoles "68% in frame" when they visibly fit.
- **Cause:** `Box3.setFromObject` included blob-shadow decals, which are wider than the object.
- **Fix:** `solidBox()` excludes `noCollide`/`blob_shadow`/wires. Used for all subject tests.

## F-028 placeOn while overlapping
- **Symptom:** V-FLOAT reported comparison teapots "floating 0.45 m / 0.89 m".
- **Cause:** they were placed at x=0, z=0 (on top of the hero teapot) and moved in Z afterwards, so the downward raycast hit the hero teapot.
- **Fix:** always `placeOn(obj, x, z, { surfaces: [ground] })` at the FINAL position, restricting surfaces when stacking isn't intended.

## F-035 Hard-coded camera targets for procedurally placed objects
- **Symptom:** after re-laying out word clusters, the L3 shot ended on empty space (V-OFFSCR).
- **Fix/Rule:** derive shot paths from the object's world position (`getWorldPosition`) or pass the Object3D as `look`.

## F-041 Actors drift into the hero
- **Symptom:** same-lane traffic crept toward the player car (`offset + lt*1.5`) and eventually overlapped it (caught as V-OCCL "occluded by car_cabin").
- **Rule:** relative-motion actors must move AWAY from, or keep a constant gap to, the hero. Check sign conventions on every relative offset.

## F-046 Gag geometry placed in world axes
- **Symptom:** the "wall pops through his face" slab was invisible (its projected x was 2.4 NDC, off-screen) because its offset was chosen in world axes while the camera looked diagonally.
- **Fix/Rule:** build gag geometry in CAMERA space (camera right/forward vectors from `E.cam.quaternion`), starting from the element that must be seen (the wall EDGE on the face), and verify with a projection probe before rendering.

## F-047 Camera inside voxel terrain
- **Symptom:** a Minecraft MS camera sat inside a stone hill, so the whole frame was one grey block. V-CLIP didn't fire because voxel chunks are shell geometry.
- **Fix:** `voxCam()` (v2_minecraft) tries azimuths until the camera cell and its neighbours are AIR and the sightline to the head is clear. It throws if none is found.

## F-048 POV hands outside the frame
- **Symptom:** POV phone shots showed a phone floating in space. The arm spread (±0.2 m) put the hands outside a 9:16 frame.
- **Fix:** when holding, `povRig` moves the arms to ±0.075 m, raises them 0.2 m, and rolls them inward. **Residual (fixed in v2.1):** thumbs sat behind the handset. `povRig` now attaches two thumbs to the held object's front face, curled over its lower side edges, in the object's own space. Whatever the arm geometry does, they always read on top of the phone.

## F-059 Characters floating, invisible to the validator
- **Symptom:** in v2_gta's ending, the hero and his clone stood at y = 0.15 on bare ground (the state set has no sidewalk mesh), floating 15 cm. QA passed.
- **Cause:** V-FLOAT is a build-time check on registered props (`S.prop`). Characters are added with `S.add` and positioned per beat inside `do()`, so no check ever sees their final placement.
- **Fix (content):** grounded at y = 0.
- **Fix (engine, built):** V-FEET in `validateSample()` raycasts down from each visible character's ankles every QA sample. It warns above 6 cm and errors above 12 cm (body scale, so the 0.1-scale CPU hero works), skips lying poses, and `allow.float` exempts airborne beats. V-SINK warns when feet sink more than 10 cm.
- **First version was wrong:** rays started AT the ankle, so a foot sunk a few mm into a floor started below the surface, missed it, and reported "over nothing". Seated office heroes in 3 videos false-alarmed. Rays now start 0.3 m above the ankle.
- **Rule:** any object placed inside a beat's `do()` needs a per-frame check, not a set-time one.

## F-070 Validator false positives from single-sided geometry
- **Symptom:** V-OCCL errors ("77% occluded by game_ceiling / ceiling") on shots looking DOWN through a ceiling. From above the ceiling is back-facing and never drawn.
- **Fix:** those beats set `allow: { occlusion: true }`, with the reason in a comment. (The validator raycasts ignore face culling. A future fix is to skip back-facing hits.)
- **Also:** bright UI screens (white web pages) clipped 30-50% (V-HOT). Monitor screens now render at 0xc4 grey.
