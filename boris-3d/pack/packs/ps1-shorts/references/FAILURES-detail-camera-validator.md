# FAILURES detail — camera & validator

Detail behind `FAILURES.md`. Open when framing shots, placing cameras, or answering a validator code. IDs match the main index.

## Validator-only camera/edit/grade codes
- F-010 Camera clips into geometry — [enforced] V-CLIP/V-INSIDE/V-UNDER.
- F-011 Promised subject cropped/off-screen — [enforced] V-CROP/V-OFFSCR.
- F-012 Subject too small to read at 360p — [enforced] V-TINY.
- F-013 Subject occluded by foreground geometry — [enforced] V-OCCL. See F-041, F-070.
- F-014 Subject under Shorts UI (bottom/right) — [enforced] V-SAFE.
- F-015 Unmotivated whip pans — [enforced] V-WHIP.
- F-016 Jump cuts — [enforced] V-JUMP.
- F-017 Shots too short to read — [enforced] V-SHORT.
- F-018 Frames too dark/blown out — [enforced] V-DARK/V-HOT. See F-007, F-070 (bright screens).
- F-020 Floating props — [enforced] V-FLOAT. See F-028, F-059.
- F-021 Interpenetrating props — [enforced] V-ISECT (bbox, warn).

## F-019 Non-subject foreground dominates frame
- Symptom: establishing drift ended with an unrelated tabletop filling bottom 40% — read as camera bumping furniture.
- Cause: camera path authored only at endpoints; end point ~1.5 m from a non-subject prop; subject bbox checks (V-CROP/V-OCCL) can't see that.
- Fix: V-FG casts a 9×16 ray grid, attributes hits to top-level prop, warns when a non-subject owns >30% of frame closer than 2 m.
- Prevention: [enforced] V-FG. Deliberate "dirty" over-the-shoulder framing must opt in with `allow.foreground` or list object in `ignoreOccluders`.

## F-023 Side-by-side comparisons don't fit 9:16
- Symptom: left/right pairs cropped.
- Cause: at 45° vertical FOV a 9:16 frame is ~26° wide; at 2–3 m that's under 1.2 m.
- Fix: stack comparisons in DEPTH (near/far) or shoot along axis of separation so pair reads top/bottom. Label with projected `callout()`s, not fixed screen positions.
- Prevention: [rule] CINEMATOGRAPHY §Portrait framing; V-CROP catches violations.

## F-025 Blob shadows inflate subject bbox (false crops)
- Symptom: validator reported subjects "68% in frame" when they visibly fit.
- Cause: `Box3.setFromObject` included blob-shadow decals, wider than the object.
- Fix: `solidBox()` excludes `noCollide`/`blob_shadow`/wires. Used for all subject tests.

## F-035 Camera targets hard-coded to positions a layout function owns
- Symptom: after re-laying out word clusters, shot ended on empty space (V-OFFSCR).
- Fix/Rule: derive shot paths from object's world position (`getWorldPosition`) or pass the Object3D as `look`.

## F-040 Sky dome clipped by far plane → pale polygon "hole"
- Symptom: huge pale hexagon over skyline; first misdiagnosed as affine warp (`affine:0` changed nothing).
- Cause: dome radius 800 + camera 150 m off-centre > set `far` 900; flat background showed through clipped far side.
- Fix/Rule: `set.far > domeRadius + max |camera − dome centre|`; domes `affine:0`, ≥32 segments. Lesson: verify a hypothesis by the fix changing the frame — if it doesn't, diagnosis was wrong.

## F-046 Gag geometry placed in world axes misses the camera
- Symptom: "wall pops through his face" slab invisible (projected x 2.4 NDC, off-screen) — offset chosen in world axes while camera looked diagonally.
- Fix/Rule: build gag geometry in CAMERA space (camera right/forward from `E.cam.quaternion`), starting from element that must be seen (wall EDGE on face); verify with projection probe before rendering.

## F-047 Camera buried in voxel terrain is invisible to V-CLIP
- Symptom: camera inside stone hill — whole frame one grey block; V-CLIP didn't fire (voxel chunks are shell geometry).
- Fix: `voxCam()` (v2_minecraft) tries azimuths until camera cell + neighbours are AIR and sightline to head is clear; throws if none found.

## F-048 POV hands outside a 9:16 frame → floating phone
- Symptom: phone floating in space; arm spread ±0.2 m put hands outside 9:16 frame.
- Fix: holding → `povRig` moves arms to ±0.075 m, raises 0.2 m, rolls inward. Thumbs attach to held object's front face, curled over lower side edges, in object's own space — always read on top of phone whatever arms do.

## F-059 Characters placed per beat float but set-time V-FLOAT never sees them
- Symptom: hero + clone at y=0.15 on bare ground, floating 15 cm; QA passed.
- Cause: V-FLOAT checks registered props (`S.prop`) at build time; characters added via `S.add`, positioned per beat in `do()`.
- Fix (engine): V-FEET in `validateSample()` raycasts down from each visible character's ankles every QA sample — warn >6 cm, error >12 cm (body scale), skips lying poses, `allow.float` exempts airborne beats. V-SINK warns feet sunk >10 cm. Rays start 0.3 m above ankle (starting AT ankle missed sunk feet → false "over nothing").
- Rule: anything placed inside a beat's `do()` needs a per-frame check, not set-time.

## F-070 Validator false positives from single-sided geometry
- Symptom: V-OCCL "77% occluded by ceiling" on shots looking DOWN through a ceiling — from above it's back-facing, never drawn.
- Fix: those beats set `allow: { occlusion: true }` with reason in comment. Validator raycasts ignore face culling; future fix (skip back-facing hits) not yet done.
- Also: bright UI screens (white web pages) clipped 30–50% (V-HOT) — monitor screens now render at 0xc4 grey.
