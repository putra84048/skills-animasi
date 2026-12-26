# S12 PS1 shorts — Motion, Words on screen, Sound (detail)

Full detail for `s12-ps1-shorts.md`. Open with `muse.read` for exact timings/specs when animating, captioning, writing or mixing.

### Motion law

- The characters move, the camera mostly does not: locked-off or slow drift (ease with 18% soft ends), push-in for revelation, pull-out for scale, orbit 20 deg to examine an object, dolly along for a journey. Turn rate at most 45 deg/s. Deterministic handheld (smooth noise) 2 to 4 mm on macro, 6 to 10 mm in rooms, about 2 cm on walks.
- Something moves in every beat: a pose change, a prop action, or a push. Held poses breathe (chest and shoulder sway plus slow head drift).
- Reactions: hold, a 0.1 s anticipation counter-move of 12%, a 0.26 s move into the new pose with about 8% overshoot, settle. Start the reaction 0.04 to 0.12 s into the beat; the OPENING beat starts already settled so frame 1 is a clean pose.
- Walks: phase about 5.8 rad/s for 1.2 m/s, stride 0.47 to 0.6 rad, hip drop so the planted foot stays on the floor; with a clip, move the root at the clip's measured ground speed (1.1 to 1.5 m/s for a 1.75 m person). Walking in place reads floaty.
- Arm poses: mirror limb DIRECTIONS (negate x), never mirror Euler rotations (one arm comes out folded). To bring a forearm across the chest, twist the shoulder negative on the left, positive on the right. Check contact poses (folded arms, hand on face) from two angles at full size.
- Literal gags over metaphors: "a ticket" shows a ticket, "nobody in the driver's seat" shows a see-through cabin with an empty seat. Test: would this frame look different if the claim were false?
- A glitch or vanish exit removes the WHOLE body at once (visibility stutter, lateral jitter, heavy snap, bold full-width glitch bars), then match-cuts to the arrival from the same side.
- Banned: fades, black dips between cuts, cameras inside geometry, a non-subject prop owning more than 30% of the frame from under 2 m (unless a declared dirty foreground).

### Words on screen

- Captions: bold sans (Arimo Bold class), cap size about 4.2% of frame width (23 px at 540 internal = 45 px at 1080), fill `#ffe52a`, black outline 2 px internal plus a 2 to 3 px drop shadow, all lowercase, punctuation removed except ? and !, centred, centre line at 66.5% of frame height. 1 to 4 words, at most 20 characters, new group after a 0.25 s pause or a full stop. No box, no per-word highlight, one phrase at a time. Show 0.03 s before the first word, hold until the next group or 0.35 s after the last word.
- Captions are drawn at INTERNAL resolution and alpha-thresholded, then upscaled with the picture: hard pixel edges, no anti-aliasing.
- If a frame is bright behind the caption and the outline disappears, add a solid black subtitle box for that beat (era-correct) rather than enlarging the text.
- Keep the subject's centre inside x 6 to 90%, y 10 to 80%; above 62% of height while a caption shows; nothing important in the bottom 20% (platform buttons).
- Big numbers ("214 DAYS"): 900-weight black sans, 64 px internal (128 px at 1080), green `#6aff3a` (or pink `#ff3a8a` for a shock), outline `#101010` at size / 9, a 35% white gloss bar across the top third, pop-in with overshoot peaking at 1.38x. Fit the text so its width at 1.38x stays inside 96% of the distance to the nearer frame edge.
- 3D callouts: anchored to a real 3D point with a stepped 1 px leader in `#ffe14a`, a 3 x 3 px dot at the anchor, label 16 px internal with a 1 px black outline. Never fixed screen positions over moving 3D.
- Counters for list stories ("3/7") sit under the caption. Counters never run ahead of the voice.
- Diegetic text (screens, signs, notes) beats overlay text; any readable text prop is at least 3% of frame height and never under the caption.
- At most 3 numbers per short, each shown at the moment it is said.

### Sound

- Copy (the measured standard): 90 to 135 words (median 115), 29 to 49 s (median 34), 3.2 to 3.6 words/s delivered (median 3.44, about 205 wpm), first word at under 0.1 s.
- Arc: 0 to 10% hook (the weirdest concrete image, consequence inside the first sentence, name withheld); 10 to 30% setup as physical actions; 25 to 35% the turn ("You see," or "But"); 35 to 85% escalation chained with "and", "so", "but", each sentence a new picture; 85 to 100% payoff: irony, a one-line moral about the viewer, or a mid-sentence cut-off that loops. No outro, no summary, no call to action.
- Openers that work: "A man...", "If you...", "They would...", "He / She...", "When a [creature]...", "As [someone] was...". Banned: "Did you know", "In this video", "Today", "For decades", "Ever wondered".
- Craft: physical verbs (yank, snap, bolt, grind), exact odd numbers with an everyday scale ("as heavy as a pineapple"), one deadpan joke in the last 40%, commas only where a breath is natural (TTS turns every comma into dead air). A separate fact-check pass marks every claim kept, softened or removed.
- Voice: any TTS (a free local one such as Piper or a local neural voice works), fast and slightly breathless at 1.1 to 1.25x speed. Optional gap-closing: treat 10 ms windows under -55 dBFS RMS and -43 dBFS peak as silence, leave gaps under 160 ms, shrink longer gaps toward 100 ms (cap 180 ms) with 10 ms equal-power crossfades; never touch voiced audio. Typical result: 38 to 40 s raw becomes 35 to 36 s.
- Voice level -16 LUFS, -1.5 dBTP, 0.03 s lead-in, 0.6 s tail. Default is voice only. If music or effects are wanted: a quiet bed ducked under the voice, sparse effects (whoosh, blip, thud, click, riser), final -14 LUFS.
- Transcription mishears numbers and names: captions must show the SCRIPT words with the transcriber's timing; fix out-of-order times by hand.
