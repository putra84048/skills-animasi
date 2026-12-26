# Animation judging procedure

Detail file for `references/animation.md`. Open with `muse.read` when running a stepped-frame judging pass.

## Judging

The judge gets the film as an MP4 or PNG run at 1080x1920, with its captions, and no build notes: a judge scores what is in the frame. Give it to a fresh agent if you can.

### Scale and total

| Score | Means |
|---|---|
| 10 | Better than the reference in a way the reference does not attempt, with the target met |
| 8 | A viewer comparing side by side would not call either stronger on this row, style differences aside, and the target is met |
| 6 | Clearly on the way: the effect is visible but smaller than in the reference, or on some shots only |
| 4 | Barely there |
| 2 | Absent |

A 7 or 9 sits between. A row with a measured number cannot score above 7 if the number misses the 8 line, however good it looks. When a count falls on a boundary by 1 frame or 5 px, take the lower score. Where a percentage meets a small count, round the needed count up: 80% of 4 verbs means all 4. A check whose window type is absent from the film is N/A, and say so.

**Total** is the sum of weight times score, divided by the sum of the weights of the rows scored. **The bar is a total of at least 8 with no row below 6.** "Beats the reference" means a total of at least 9 with at least three rows at 10, and is not the goal yet.

### Gates

A failed gate fails the film whatever its scores are.

| Gate | Pass |
|---|---|
| Small camera moves | No orbit, and the camera gates in `references/qa-and-judging.md` hold. Accents move characters, never the camera. No screen shake on impacts |
| No hard cuts | Every picture change is a dissolve |
| Acting on the words | Pick three narrated verbs. The named character does the action on the word |
| Text never covers a character | No word box plus 16 px touches a character in any frame, including during a dip, a pop, a lean or a two-shot moved closer. `check-text-clear` |
| Never idle, never busy | Head moves per second stay 0.7 to 1.5. No loop that runs regardless of the moment. The engine's moving holds, breath that follows a frightened mood, and cloth and hair in the wind are part of the style and do not fail this gate. A character always has a reason to move, nobody on screen is idle, a hold has a job and a listener keeps changing something |
| Light follows the story | A dark place stays dark. Readability comes from staging and the limb edge, not from a brighter rig |
| Nothing copied | No character, design, gag or story element of anyone else's. Technique only |
| Deterministic | Two stills of the same frame are identical. Everything derives from the frame number |
| Local hints stay subtle | At most one or two readable hints per shot |

### Step through it

No agent can watch video play, so all motion is judged by stepping consecutive frames.

**Step 1. Pull a census and list the windows, by rule.** One frame per second as a contact sheet at 180 px wide: the recipe in step 2 with `select='not(mod(n-15\,30))'` in place of its `between`, and `scale=180` in place of `scale=240`. Read the captions, list every verb, and mark who is on screen. Then fix these windows, in film order, so that two judges open the same frames.

| Window | Which | Frames |
|---|---|---|
| V | The first 6 verbs, or all if fewer | Word frame -14 to +16 |
| G | The verbs in V, then further hand moves of 40% HD or more found by stepping every 3rd frame, up to 13 gestures | The gesture's start -4 to contact +8 |
| T | The first 2 shots with two people and an event between them | Cause -10 to +20 |
| F | Up to the first 6 shots of 2 s or more with a focus character | The whole shot, every 2nd frame, cropped so the head is at least 120 px wide in a tile |
| H | The 2 longest runs on the focus figure with no group moving 3% HD | The run plus 4 frames each side |
| S | The first on-screen speech of 1 s or more | Every frame |
| W | The first walk of 1 s or more | Every frame |

A window whose camera moves more than 2 px per frame is dropped and the next one by rule is used, and the judge notes that. To check, pick a background point on the sheet. Motion the background shares is subtracted before anything is measured.

**Step 2. Build numbered sheets.** Frame numbers are burned in before `select`, so they are the film's own numbers. `A` and `B` are the first and last frame of the window.

```bash
ffmpeg -v error -y -i out/final.mp4 -frames:v 1 -vf "scale=240:-2:flags=lanczos,drawtext=fontfile='C\:/Windows/Fonts/arialbd.ttf':text='%{n}':x=3:y=3:fontsize=36:fontcolor=yellow:box=1:boxcolor=black@0.7,select='between(n\,A\,B)',tile=8x4:padding=2:color=white" out/sheet.png
```

Use tiles at least 240 px wide for V and G, and crop to the figure when heads are small. The font path is the Windows one. On a Mac use `fontfile='/System/Library/Fonts/Supplemental/Arial Bold.ttf'`. On another system name a font that exists there. A sheet holds 32 tiles, so a longer window needs a bigger `tile=` or a second sheet.

**Step 3. Read numbers on native crops.** For each move, open the start frame and the contact frame at native size with a 100 px grid, and read positions to about 5 px. Compute travel in % HD, using HD from the first frame of the window.

```bash
ffmpeg -v error -y -i out/final.mp4 -vf "select='eq(n\,A)',drawgrid=w=100:h=100:t=1:c=white@0.5" -frames:v 1 out/grid.png
```

For which groups moved, make a difference image of the start and contact frames. A group that shows a thick ghost moved. Check any borderline group on the native crops against 3% HD.

```bash
ffmpeg -v error -y -i out/final.mp4 -vf "select='eq(n\,A)+eq(n\,B)',format=gray,tblend=all_mode=difference" -fps_mode passthrough -frames:v 1 out/diff.png
```

**Step 4. Fill one table per window** with word frame, start, contact, travel in % HD, visible at contact, and groups moved. For A7 add the cause frame and the reaction frame. Judge the frames as rendered, with no gamma lift and no brightness change. A hand that cannot be seen that way is not visible. This is a rule for how the judge looks, not a brightness target for the film: a dark place stays dark, and a limb there reads from its edge and the staging.

**Step 5. Use the tools if they exist,** and write their number beside the row.

**Step 6. Compare like with like,** a close-up with a close-up, a two-shot with a two-shot, against the numbers in `animation.md` and `animation-evidence.md`. To track change over time, use your own earlier approved film beside the new one.

**Step 7. Score each row** using the anchors, with a whole number from 1 to 10. Write one sentence per row naming the frames you judged and what you saw. Mark a row N/A only if the film cannot show it, for example A12 with nobody walking or A7 with no two-shot.

**Step 8. Report** the rows, the gates, the weighted total, and the three fixes that would raise the total most. Fixes go into the style and the skill, never into a posted episode.

**Worked example, A1 and A7: a knock on a counter, word frame 287.** Sheet of frames 279-302. The fist is at its top from 283 to 285, starts down at 286 and lands at 288, so the start is -1 from the word and the timing passes. On native crops the fist travels about 57 px on a 212 px head, 27% HD, which is under 60% HD. At 287-288 the counter edge hides it. The verb fails on size and on visibility. For A7, the other person's face changes at 284 and her recoil starts at 285, before the fist has started down, so the reaction is ahead of its cause and the window fails.
