# Failure detail — Characters, poses, imported rigs, demo design and process/copy failures (F-026, F-032, F-033, F-043, F-045, F-049–F-051, F-058, F-060–F-063, F-065–F-068, F-072–F-078)

Full symptom / cause / fix narratives. IDs are permanent; `../FAILURES.md` keeps the index and the distilled prevention rule for each ID.

## F-026 Draw-order glitch invisible
- **Symptom:** the "sort error" (far end-wall drawn last without depth test) showed nothing.
- **Cause:** the far object must overlap a NEARER object in screen space for wrong order to be visible, and the end wall was also fully fogged.
- **Fix:** a partition with a doorway, with lit crates hidden behind its solid sections. On error frames the crates draw last with `depthTest=false` and punch through the wall.
- **Prevention:** [rule] demo design rule: a visual that proves X must be checked for "would the frame differ if X weren't happening?"

## F-032 HUD state and 3D labels disagree
- **Symptom:** the AND demo HUD said "A 1" while the gate labelled A showed a red (off) LED.
- **Cause:** the HUD read `state[i]` by gate index, but the callouts were hand-labelled in the opposite order.
- **Fix/Rule:** [rule] labels, HUD and animation must all derive from the SAME index or data. Never hand-assign a label that duplicates a mapping. Frame strips must be checked for logical consistency, not just looks.

## F-033 Process demo starts empty
- **Symptom:** the "fetch" shot showed an empty conveyor. The first crate reached DECODE after 8 s.
- **Fix:** pre-roll simulations (`fac.update(t - t0 + 8)`) so steady-state is on screen from frame 1.
- **Rule:** [rule] any looping process (belts, flows, particles) starts mid-cycle unless the start IS the story.

## F-043 Hair covers the eyes / the fringe doesn't meet the hairline
- **Symptom:** the first character pass had a hair-cap hemisphere down to the eyebrows, which read as a helmet, and the fringe block floated off the forehead.
- **Fix:** the cap's `thetaLength` is solved so the cap ends above the brows. The hairline, sideburns and fringe are painted INTO the face texture so they always meet, and the back-of-head UVs sample hair colour. A nape piece fills the back silhouette (sphere phi-range gotcha: phi π/2 = +Z front, 3π/2 = back).

## F-045 Standing poses stand the character up out of the chair
- **Fix:** `seated(pose)` keeps the pose's upper body and forces the sit legs/hip drop. Use it for every seated beat.

## F-049 The gag isn't visible
- **Symptom:** "cars with nobody in the driver's seat" showed an opaque car, so you couldn't see that nobody was driving.
- **Fix:** a see-through cabin with an empty seat and steering wheel, a window-tight frame on the seat, and a big "NO DRIVER" overlay. Rule (with F-026): every claim needs a frame that would look different if the claim were false.

## F-050 v1 copy failures (bad example)
- Topic syllabus instead of one story, 2.4-2.7 words/s delivery, spec lists, and summary outros. See `docs/COPYWRITING.md` §5 for a line-by-line diagnosis.
- **Prevention:** `tools/lint-script.mjs` gate + TTS at 1.2x. v2 measured 3.23-3.61 words/s (reference median 3.44).

## F-051 v1 edit/grade failures (bad example)
- 4-8 s shots, black dips on every cut, fades in and out, dark vignette-heavy "horror" grade, and big boxed VT323 captions.
- **Prevention:** `E.beats()` (VO-anchored hard cuts), `LOOKS.*` presets, `captionsShort`. See `docs/VISUAL_STANDARD.md`.

## F-058 Opening frame caught mid-reaction
- **Symptom:** the scope video's first frame (the one a scrolling viewer sees before deciding to stay) showed the hero with an arm flailing between poses.
- **Cause:** `act()` starts each reaction 0.04-0.12 s into the beat. Mid-video that reads as life on the cut, but on the opening beat it makes frame 1 a transition pose. It came in with tonight's acting pass and was found by a dedicated first-frame sheet of all 8 masters.
- **Fix:** opening beats pass `at: -1` (settled from frame 0) in PS1, CPU, LLM and scope. Verified at 0.15 s and 0.5 s (identical, clean pose).
- **Rule:** the opener's first frame is its thumbnail. After any change that touches beat 0, check a still at 0.1-0.2 s and include `out/_COMPARE/_hooks/first_frames.png` in review.

## F-060 Floaty walk cycle + ledge snap (found by V-FEET)
- **Symptom:** every walking character hovered 7-25 cm at each footfall (Minecraft hero, LLM reader, CPU hero). In Minecraft's running beat, the hero stood on a ledge edge and then dropped 1 m in one frame.
- **Cause (walk):** `walkPose` applied its hip drop at PASSING (|cos| = 1). But with the legs spread at CONTACT, straight legs are shorter vertically by legLen·(1 − cos stride), so both feet lifted.
- **Cause (ledge):** `place()` snaps y to the voxel column under the root, so crossing a 1-block step teleports the character.
- **Fix:** drop = −0.88·(1 − cos(s·A)) (the planted foot stays on the ground), stride trimmed to 0.47-0.6 rad, and the running beat moved to the first 6-column flat stretch of the lane (searched at build time). The CPU hero's path was also moved inside the desk edge (he started 5 cm past it), and the robotaxi passenger got a car-seat pose (the chair pose pushed her shins 0.34 m through the floor pan).
- **Second pass:** the flatter walk changed where the opener's hero stood, and a 1-block step then hid 55% of him (V-OCCL). The QA gate blocked the render, as designed. Now EVERY walking path in v2_minecraft is placed by `flatNear()` (the nearest flat run of 5-6 columns, searched at build time), not just the running beat.
- **Residual:** a 10 cm toe-dip warning (V-SINK) during the Minecraft run, from the foot rotation at contact. Warning only, accepted.

## F-061 "Folded arms" pose didn't fold the arms
- **Symptom:** every `POSES.cross` shot (Minecraft "on purpose", phones "which is funny") showed the arms out to the sides with the hands up by the shoulders, not folded. It was only noticed at full resolution. At contact-sheet size it read as "some pose".
- **Cause:** the elbow bend swings the forearm forward, and the shoulder's Y-twist then rotates that plane. For the LEFT arm (+x side), positive Y turns the forearm OUTWARD. `cross`, `scared` and `carry` had the sign backwards (`think` and `facepalm` were already right).
- **Fix:** `cross` = shoulders −0.22 forward, twist −0.8 (L) / +0.8 (R), elbows −1.75, so the forearms lie level across the chest. `scared` and `carry` twist signs were flipped the same way (not used in current videos).
- **Rule (pose convention):** to bring a forearm across the body, twist the shoulder **negative on L, positive on R**. Verify every new pose at full resolution from the front, not in a thumbnail.

## F-062 Author blindness (process failure)
- **Symptom:** an independent reviewer found problems in "finished" masters that I had looked at repeatedly: a counter contradicting the VO (Minecraft), subjects hidden behind geometry or the hero's own head (scope, CPU), a tile the VO names being out of frame (LLM), and captions on key on-screen text (phones, scifi).
- **Cause:** I review against what I *meant* to show, not what the frame shows. Stills at mid-beat also miss problems at the start and end of a beat.
- **Fix/Rule:** before calling a batch done, run a fresh-eyes review with no access to my notes, just the script and the current renders. Regenerate the review strips from the current masters first (the reviewer caught that my strips were 10-15 min stale).

## F-063 Hands read as planks
- **Symptom:** the reviewer read the scope hero's supporting hand (think pose) as an untextured tan slab or broken forearm. Raised hands in surprised poses read as flat boards.
- **Cause:** every pose that didn't set the fingers left them straight, so palm plus fingers made one flat 0.175 m box in line with the forearm.
- **Fix:** `pose()` applies a relaxed curl (fingers −0.55, index −0.4 rad) to any side whose fingers the pose doesn't set. Poses that set them (point, cheer) are unchanged, so the pointing index stays extended. The `think` pose tucks and curls the supporting hand. For the PS1 face-pop gag the arms stay down, so nothing covers the wall-through-face moment.

## F-065 Character fidelity far below the reference (user review)
- **Symptom (user screenshot):** a 3/4 close-up showed the face texture sliding over the cheek, a nose painted as two stripes (read as scratches), a thin helmet of hair with a strip hanging off the back, flat box ears, and a head that was just a sphere (no jaw, chin or brow). Clothing was flat colour boxes.
- **Reference study (`the reference videos`):** the reference heads are modelled (jaw, brow, nose geometry) with continuous skin textures and baked shading. Clothing carries painted folds, seams and lapels, and hair is a volume with a broken edge.
- **Fix:** head v3 (`engine/assets/head.js`) and clothing v2 (`engine/assets/clothes.js`). See ASSETS.md. Found and fixed while building them: a crown hole (hair UV v=1 sampled the transparent jagged row), a cone-shaped crown, the eye line sitting too high, and lapels folding over the shirt (sign error). The character lab scene (`videos/_charlab`) renders turnarounds, expressions and the cast lineup for every change.
- **Rule:** any character change gets a `_charlab` turnaround (0/30/60/90/135/180°) and a real-scene close-up before it ships.

## F-066 Imported rig: additive pose offsets piled up frame after frame
- **Symptom:** the `_riglab` axis probe reported a 0.5 rad foot twist moving the toe by 1 m, and x/y/z probes on the same bone gave identical results.
- **Cause:** `THREE.AnimationMixer` (via `PropertyMixer.apply`) only writes a bone when the sampled clip value *changed* since its last write. At a repeated clip time (a held pose, or a second commit in the same frame for a live screen), the bones kept the previous frame's offsets, and the new offsets were multiplied on top.
- **Fix:** `engine/assets/rig.js` samples the clip itself (`KeyframeTrack.createInterpolant()` per track, written every commit), so a commit is idempotent. The probe went back to sane, distinct numbers.
- **Rule:** anything that adds on top of an animation clip must restore the clip pose every frame. Verify with a numeric probe, not a still.

## F-067 Mirrored Euler arm poses came out one-armed
- **Symptom:** push-wall, typing and pointing poses built as mirrored bone-local Euler offsets gave one arm forward and the other folded at the chest.
- **Cause:** the model's idle frame is not left/right symmetric, so the same local rotation on each arm composes into different world directions at large angles.
- **Fix:** `aim()` in rig.js swings a bone so that its child points along a character-space direction (+X = the character's left). Mirroring is just negating x. `APOSES` (scared, hug, shrug, pushWall, typing, armsUp, armsOut, handOnWall, point, phone, rubEyes) are all aims. Euler offsets (`RPOSES`) are kept for small tweaks and the legs (crouch, sit, look).
- **Measured conventions** (rig.js header): UpLeg +x = hip flexion. Leg −x = knee flexion. Head/Neck +y turns the face to the character's left.

## F-068 A random maze can't be composed
- **Symptom:** 6 of 8 candidate cameras for the recurring "photo" shot of short #1 were blank walls at point-blank range. The rest had a pillar dead centre.
- **Fix:** `photoRoom()` (brkit.js) is a hand-authored layout: an alcove partition, a doorway into a second lit room and a wall stub for depth. The photo, the render/dream/never-existed beats and the furniture-store reveal all use it. The procedural maze is only used where depth and repetition are the point.
- **Rule:** hero compositions get authored geometry. Procedural layouts are for backgrounds.

## F-072 The "predicted person" appeared at its faintest moment
- **Symptom:** in short #2 the brain's expected person was barely visible. It faded in and out with sin(πk), and it only cleared the corner wall at k≈0.75, when opacity was already falling.
- **Fix:** the ghost's path starts at the corner edge, with opacity 0.62 for the middle 65% of its walk and short fades at the ends. Checked in a 5 fps strip, not a mid-beat still (a mid still showed nothing wrong).

## F-073 Backrooms v3 first pass: fresh-eyes review found what my stills missed (F-062 again)
The first masters passed QA with 0 errors, but an independent review of 2 fps sheets from those masters found:
- **Same hero read as two people.** In the blue night bedroom his blue jacket merged with blue wallpaper, and under yellow light it read teal. Fix: warm tan bedroom walls plus a warm fill light, and glitch-slice overlays bridging the cut out of the bedroom and the cut into the Backrooms.
- **"Praying" instead of glitching.** The `scared` aim (hands in front of the face) read as prayer on a seated character. Fix: flailing `armsOut`, the sink goes all the way through the floor, and RGB-slice overlays.
- **Legless floating torso.** He walked into the wall legs-first, so his legs vanished before his body. Fix: he leans in head-first with a short stride and hands on the wall (`pushWall`), in a lit room.
- **1.5 s of flat red void in the noclip hook.** Fix: a split beat. He walks through, then looks back from outside, where the corridor reads as a floating paper box.
- **Unreadable reveals.** The blog header was cropped, the forum replies were tiny, and the year counter reached 2024 early and spoiled the 2024 beat. Fix: the full page straight-on, one big reply at a time, and the counter stops at 2023.
- **Payoff didn't read.** Fix: a split room. Showroom sofas on the left, hobby shelves on the right, a hazard-tape line between them, a "HOBBY SHOP - COMING SOON" banner, and the hero standing on the line.
- **Brain = "pink balls".** Fix: ridged-noise gyri with dark grooves (vertex colour), a fissure and cerebellum, and a 3/4 profile view.
- **"One side only" was never shown.** Fix: the camera orbits past the plane, so the panel vanishes, then a dashed outline and "NOT DRAWN".
- **Floating slabs.** Troffer frames seen from above looked like floating slabs. Fix: hide ceiling-height objects once the camera rises above 2.55 m (`ceilingBits`).
- **Rule:** a QA pass is not a quality pass. Every batch gets a review from sheets of the actual masters before it ships, and a second review of the re-render.

## F-074 A reset that re-poses: the hero "walked" while seated in mid-air
- **Symptom (2nd review):** in noclip, walking into the bedroom wall showed a crouched, seated figure floating off the floor with its shadow below.
- **Cause:** the video's `update()` calls `seatHero()` every frame, which *adds* the sit offsets. Beats that stood the hero up then added a walk on top, so he got sit + walk. Origin's corkboard beat had the same leak.
- **Fix:** standing beats in a set whose `update()` poses the hero start with `ru.reset(t)`.
- **Rule:** `update()` should only reset. If it has to apply a default pose, every beat that needs a different base pose resets first.

## F-075 The foot lock floated a floor-sit
- **Symptom:** after landing "on the carpet" the hero sat in mid-air, about 0.35 m up.
- **Cause (the _riglab probe):** `ground()` pins the *lowest ankle* to the floor. With bent knees the feet hang below the hips, so the hips stay 0.36 m up.
- **Fix:** a floor-sit keeps the thighs flat and the knees straight (`FLOORSIT`: UpLeg 1.56, feet 0.35 toes-up). The foot lock then lands the hips at floor level.

## F-076 Partial bodies read as broken rigs, not as "glitching" (2nd review)
- **Symptom:** sinking through a chair showed a torso with no legs, then a head alone on the carpet. Walking into a wall showed a headless torso.
- **Fix/Rule:** for a supernatural exit (glitch out, noclip), remove the WHOLE body at once: stutter visibility, lateral jitter, heavy vertex snap, and bold full-width glitch bars in bursts (thin 1-px lines read as render artifacts). Then MATCH-CUT to the arrival with the same pose from the same camera side, so the viewer knows it's the same person.

## F-077 A bone-name prefix rule ate the "rig" in "Right"
- **Symptom:** the first GLB character load crashed (`getWorldPosition` of undefined). No right-side bone was found.
- **Cause:** the name normaliser stripped a bare `/^rig/` prefix (meant for `rig:`/`rig_` exports), so "rightupleg" became "htupleg".
- **Fix/Rule:** strip prefixes only together with their separator (`mixamorig:`, `armature_`, `rig:`), and log the bone-name → canonical-name map on first load of any new rig (`videos/_cliplab` does this).

## F-078 GLTFLoader renames bones (the side marker vanished)
- **Symptom:** the motion library failed to load. No left or right leg bones were found in the Quaternius rig.
- **Cause:** three's GLTFLoader passes node names through `PropertyBinding.sanitizeNodeName`, which strips `.` `:` `[` `]` `/`. So `DEF-thigh.L` arrives as `DEF-thighL` and the `.L` side suffix disappears.
- **Fix/Rule:** `canonName()` also accepts a bare trailing `L`/`R` after a lowercase letter or digit. A table test covers Meshy, Rigify-sanitised and Mixamo names. Always log the canonical bone map for a new rig (`videos/_cliplab` prints both).
