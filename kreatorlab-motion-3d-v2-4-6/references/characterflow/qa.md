# CHARACTER FLOW — QA and limits

> One file per working step (v2.2.0: merged from `qa.md`, `limits.md` to stay under the 200-file upload limit).
> Each `##` section below was one file; read the section the step needs.

## QA — check before delivering

### Automated (run by `make.mjs` after every render; `node scripts/qa.mjs` by hand)
| Check | Pass when |
|---|---|
| video stream | H.264; final = 1080×1920 @ 60 fps (16:9: 1920×1080 @ 60 — the format is read from the file name) |
| audio stream | AAC present |
| duration | = VO end + tail (±0.12 s) |
| audio length = video length | ±0.15 s |
| no white frames | no frame with mean luma > 225 |
| no blown-out highlights | no stretch ≥ 0.5 s with > 12 % of the middle of the picture burnt white (white bedding, a lamp, bloom) |
| no black gaps | no near-black run > 0.7 s outside the fades |
| no frozen picture | no identical frames for ≥ 2.5 s |
| loudness | final: −14 LUFS ±1.2, true peak ≤ −0.8 dBTP |
| VO sync | the VO is found in the film's audio at its offset (±30 ms, correlation > 0.6) |
| VO not cut | the VO ends before the video ends |
| contact sheet covers the whole video | one 1-fps tile per second, in pages of 96 s |
| readable on a phone | the middle of ≤ 15 % of the shots darker than mean luma 22, no practically black shot |

Results: `out/<id>/qa/qa.json` (a 16:9 video is checked in `out/<id>/qa-wide/` — its own `qa.json`, sheets and `REVIEW.md` — with `out/<id>/shots-wide.json`; landscape contact sheets are 8 tiles per row). Sheets: `out/<id>/qa/shots_start_mid_end.jpg` (every shot at start/middle/end, 9 per row) and `contact_1fps_001.jpg`, `_002.jpg`… (one tile per second for the whole video). Then **gate 3**: `out/<id>/qa/REVIEW.md` — tick every contact-sheet page, fill every row PASS / FIX with what you saw, set STATUS. Never call the video QA PASS while REVIEW.md is PENDING or has a FIX.

### Visual checklist (look at the sheets yourself — the automated checks cannot see these)
Judge every frame as a viewer would, not as the author: "it is a brief transition" is not a pass. A frame
fails when the face is cut by the frame edge or hidden, the camera sits inside/against furniture or
bedding, a limb pokes out at an odd angle, a bubble or caption is cut, or the frame shows mostly
blanket/wall/back of a head. Report what you saw honestly; never call a sheet perfect without checking
every frame.
1. Each shot shows the person who is acting, face visible (a head bowed over a phone is fine).
2. The action reads: a point/explain/wave shows the arm; sit/stand shows the body.
3. Nothing between lens and subject (tree, lamp post, furniture); camera not inside anything.
4. Thought bubbles fully in frame and readable; text not cut.
5. Captions readable and not over a face.
6. Two-person moments show both people when both act.
6b. Props in frame when used (the phone in the hand, the bag); after a place change, the new place reads at once.
7. No frozen or broken poses (arms through the body, feet sliding, phone floating).
8. The story reads with the sound off.
9. 16:9 only: nobody's head cut by the frame edge, two people share the width, no empty half, no end of the set in view, captions low in the middle and not over a face, a bubble beside the head fully in frame.

### Common fixes (edit story.json, rerun)
| Problem | Fix |
|---|---|
| arm action cropped in a close-up | `"shot": "medium"` or `"explain"` on that beat |
| important beat flashes by (< 1 s) | move its cue to an earlier word or drop the beat before it |
| same framing too often | vary the actions (the camera follows them) |
| bubble crowds the frame | shorter thought text (≤ 6 words) or an icon |
| beat on the wrong moment | cue a different word, or `"word#n"` for a repeated word |
| 16:9: the partner half in a one-person shot | `"shot": "twoShot"` on that beat |
| person faces away while acting toward someone | give `target`; standing people turn automatically |
| a gag does not land | remove it — comedy is optional |

Max 2 fix rounds; then deliver and tell the buyer honestly what is still imperfect.

## What CHARACTER FLOW does — and does not

### Works (implemented and tested in renders)
- One VO → finished 9:16 1080×1920 60 fps MP4 (H.264 + AAC, −14 LUFS) with one story file — the default. When the buyer asks for landscape: 16:9 1920×1080 60 fps (`make.mjs --wide`) from the same story file; the camera, captions, cards and thought bubbles are directed again for the wide frame.
- Automatic direction from the story: blocking, acting, props, thought bubbles, camera shots, captions with highlights, title cards, sound.
- Places built for the story with the set builder (`"env": "set"`): a room of any size with 15 furniture kinds (day, sunset, night), a street, an alley, a square / school yard, a house yard, a shore with a pier and boats (day, sunset), 14 building types, seven surroundings, a seed per film ([characterflow.md › set builder](../characterflow.md)).
- 6 ready places for a VO that really happens there: campus (day, sunset), bedroom (night, day), classroom (day, sunset), office (day, night), café (day, night), living room (day, night).
- More than one place per video: `scenes` cut to another place, built or ready (and time of day, and people) on a spoken word; each place opens with a wide; sound changes with the room.
- 10 looks (incl. two in a hijab, a mother, a father, a school pupil) + per-video outfit colours / clothes / hair (hijab, long hair, skirt); 1–2 people per place, up to 4 per story with scenes; 9 blocking actions + 29 acting actions; 26 expressions.
- Walking with planted feet along the campus path or the walk line of a built outdoor set; passing / meeting; turning in place; sitting down / standing up (bench, desk chairs, school desks, café chairs, sofa, armchair); lying / sitting up in bed; bedside lamp.
- Phone and sling-bag props with hand grips; the camera keeps a phone in the hand inside the frame.
- Thought bubbles: text, 10 icons, 3 mini-scene vignettes (icon bubbles grow in wide framings as far as the frame
  allows; in a close-up with no room above the head an icon is left out — the face carries the beat).
- Comedy on the campus and on built outdoor sets: pop-up sign, tumbleweed.
- 18 camera shots chosen automatically (incl. 3 bed shots, a two-person room wide that fits the set) with occlusion-safe placement, also around the other person; per-beat override.
- Synthesized music (4 moods + adaptive sections), ambience per place (outdoor, room, classroom, office, café), footsteps, ~20 SFX, ducking under the VO.
- Word-timed captions placed away from faces.
- Story validation with plain-language errors (scene by scene); automated QA (13 checks incl. burnt highlights, frozen picture, loudness, phone readability, full contact sheet) + the visual review gate (REVIEW.md).
- Word timings: whisper.cpp (exact) or VO text alignment (≈0.3 s average error).
- Offline Indonesian TTS on macOS (with approval).

### Limited
- Places: a place that is not one of the six ready ones (a hospital ward, a market, a beach, a kos room…) is **built** with the set builder, never swapped for a ready place. What the builder cannot make: the inside of a vehicle, a room with more than one bed, two rooms joined in one place, a standing place on the pier deck, an outdoor night — keep the sentence, build the nearest real spot of that situation (the roadside, the ward with one bed, the shore at `sunset`) and say in one line what stands in.
- Objects: a hand holds only the phone and the bag; other objects are still pieces of the built place (room furniture, outdoor `dress` stand-ins — [directing.md › Characters › Props](directing.md)).
- Walking only along one straight line (the campus path, or the walk line past the main place of a built outdoor set), from the start of a scene until stop/meet/pass; indoors people stand, turn, sit and stand up, but do not walk across the room (cut to them in the new position with a new scene instead).
- At most 2 people in one place (crowds, extras: no); up to 4 in a story with scenes.
- Lying in bed: face/gaze/bubble acting only (plus the bedside lamp); gestures and the phone need sitting up.
- No lip-sync: mouths move with expressions, not with the words.
- Without whisper.cpp the captions/acting can be ≈0.3–0.5 s early/late on some words.
- Camera shots are good defaults; some beats may still need a `shot` override after the stills check. Two people on seats far apart (sofa + armchair) may open on one of them from behind.
- 16:9: in a tight face-to-face pair a one-person shot may sit on the side the person looks toward; bedroom shots show more plain wall; the campus drops the lamp posts beside the action; icon bubbles read small. Check the wide stills like the portrait ones — some beats may want a `shot` override.
- Hijab and long hair are shells that move with the head (no cloth simulation).
- Tested on macOS Apple Silicon only; TTS is macOS-only.
- English or other-language VOs: the pipeline works (whisper `--lang=<code>`), only tested with Indonesian.

### Not available
For a VO sentence that needs one of these, the sentence stays and is staged as in
[directing.md › Not in this version](directing.md); the buyer is told in one line.
Running, jumping, dancing, fighting, hugging, eating/drinking, writing, vehicles, animals, weather, people in water (the only water is the sea beside a `tepi-air` shore), real-person likenesses, logos/brands, garments beyond the outfit options, 1:1 / 4:5 output presets, more than 2 people in one place, dialogue between characters (no new voices are ever added), music from files.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠