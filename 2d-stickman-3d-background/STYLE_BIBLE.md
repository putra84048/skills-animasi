<!-- 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md. -->
# Style bible: 2D cartoon cards in a bright 3D world

The look rulebook for every video this kit makes. Staging rules live in `engine/DIRECTOR_RULES.md`, writing rules in `scripts/SCRIPT_RULES.md`. A note about the look that applies beyond one video becomes a rule here, with an [auto] check in code where it can be detected.

## 0. The formula in one line
A fast single-narrator story (about 215 wpm, zero pauses), told by flat 2D cartoon characters standing in a bright, stylised 3D set. The camera never stops moving and floats from one thing to the next in continuous flight, with hidden joins or the occasional hard cut, under one-word captions.

## 1. Format
- 1080x1920, 30 fps, about 65 s.
- The first word is spoken at 0.08–0.11 s. Frame 1 is already a moving shot with a character doing the hook action.
- The story ends on its payoff as a complete sentence. No loop endings (SCRIPT_RULES W17, S20).
- Audio is mastered to -14 LUFS integrated with a true peak of -2 dBFS, effectively mono.

## 2. Voice
- One narrator: male, 25–35, General American, a bright, punchy storyteller, voiced with an [excited] tag.
- Finished narration runs at about 215 wpm, never faster (225 wpm sounds rushed). Set the narrator's speed-up to hit it (typically ×1.13, not ×1.2). Single sentences may range 170–340 wpm.
- **No pauses:** no voice-free gap of 0.1 s or more anywhere in the narration.
- **Character lines** get their own characterful voice per role (e.g. a good-natured boss, a smug accented rival), with an audio tag ([outraged], [smug]). Voice IDs per role live in `voices.json` at the kit root.
  - Generate per segment, trim the gaps, and stitch with zero pauses.
  - Match each character line's loudness to the narration within about 1 LU before the master loudnorm.
  - 1–3 short lines per video, e.g. "Wait, what?" or "You've ruined it!".

## 3. Music and sound effects
- **The voice always wins:** the voice sits 14–15 dB above the effects, whooshes around -13 dB. Measure the gap before sending a cut.
- Music is a soft, low, near-tonal bed 12–15 dB under the voice, almost subliminal. It dips once, at a beat change.
- About **one sound effect per second**, from your own sound library:
  - every camera whip or fly-through gets a whoosh with low body;
  - prop actions get foley (a paint roller, a stopwatch click, a door clank, cracks, a pop when a character drops in);
  - a big hit or explosion lands at the end, then a fade.

## 4. Characters (flat cards in 3D)

### Construction
- Each character is a **flat card that always faces the camera**: in an orbit the set swings 90–120° while the character stays frontal.
- Cards sit in real 3D depth and are occluded correctly (a train passes in front of one, another sits behind a window frame).
- **Cards are lit and cast shadows.** Use `"char_light": "lit"`: a lit material with a puffy normal (shaded as if rounded) that receives cast shadows, with a brightness floor so faces stay readable. The same white face takes the scene's light: lavender-blue in a grey hall, pink in a pink room, warm in the sun. It darkens at the edge away from the light, picks up a warm bounce on the lower side, and window-bar shadows cross it. Unlit cards look pasted on.
- Hats and hair get painted shine strokes (a white curved streak on the crown, glints on the brim), always upper-left whatever the scene.

### Design
- **Head:** a large, slightly irregular white circle with a thick outline, about 2.3 % of the head width (11 px on a 480 px head), colour #1a1a1f. Faint grey shading or stubble dots near the bottom; rosy cheek blushes when happy.
- **Face** is made of swapped parts with no in-betweens:
  - eyes: solid black ovals, happy arcs, closed lines, wide "O O", half-lidded smug;
  - brows: short thick black dashes;
  - mouths: smirk, small "o", toothy grin, gritted teeth, shout. Mouths flip per syllable while a character talks.
- **Hair** is flat brown patches on the sides or top. Hats (bowler, peaked cap, striped engineer cap) are drawn with highlights.
- **Body:** a pear or bean shape, shorter than the head is wide. Painted fabric (stripes, polka dots), dashed stitch lines, buttons, pockets and lapels; a tie or neckerchief at the neck.
- **Limbs:** thin dark rubber-hose lines (about 1.6 % of head width) with round ends. Hands are small dots or none; feet are tiny hooks. Legs are long and thin, often longer than the body.
  - Both arms are mirror images, and elbows bow away from the body, never into it.
  - Raised arms stay fully visible beside the head, never hidden behind it, except a hand holding something overhead such as a rope.
  - When both hands hold a prop, short ink fingers wrap over its sides or bottom edge.
- **Overlay FX** are 2D sprites: steam puffs, a sweat drop, sparkles, glowing red crack lines, debris, drop-in sunglasses. A colour-fill wipe inside the head shape (the face goes purple bottom to top in about 0.25 s) shows emotion.

### Motion
- The whole card rocks, leans, bobs and hops. Limbs bend and are posed per beat. No squash and stretch, no accurate lip-sync.
- Legs are curving rubber-hose lines, never hard knee angles; sitting legs dangle and crouching knees splay out.
- The torso curves when leaning into a squat or jump.
- Standing up takes about 0.4–0.5 s, with a small dip before it.
- Full turns while pacing pass through the back view in about 0.3–0.4 s.
- **In a back view the whole character turns,** not only the head. The back of the torso drops front details (buttons, lapels, tie, pockets, medals, badges, tags) and shows a back seam, the collar's back and the belt running round. Arms go behind the torso with the hands still visible. Feet point away or hide. Hats show their back. The body swaps on the same frame as the head (at the profile midpoint for a full turn).

### Face styles
Set per video with `"face_style"` in `plan.json`.
- **`round`** (default when unset): the round white head above.
- **`pebble`** (`engine/pebble/`; cast key `"pebble": {"hair": ..., "seed": ...}`):
  - **Head:** an irregular hand-drawn head that tilts and rocks, not a perfect circle. Line weight is heavier on the shadow side.
  - **Turning:** features slide toward the turn, hair shows on the far side, and there is a back view for turns and walking away.
  - **Gaze:** eyes move on their own, so a turned head can look at the camera.
  - **Each eye and brow is set separately:** one open and one closed, mismatched brows, angry or happy brows.
  - **Timing:** shape swaps snap; turn, gaze, brows, tilt and bob ease.
  - Its own touches: catchlights in the eyes, a small nose curve that points the way the head turns, and a fringe hair cap.
- **`seeded`** (generated heads, optional, via headless Chrome; `engine/seeded/`):
  - The eyes carry the emotion, so gaze is a separate control. A head turned three-quarters can still look at the camera, or forward, back, up or down. Pupils are large enough to read on a phone.
  - Head outlines look drawn with a marker: slightly heavier on bends and where the pen lands, slightly thinner on long fast runs, kept subtle.

### Face rules for every style
- **Main characters are cast, not rolled.** Each of the 1–4 main characters gets a brief (age, good or bad, smart or dumb, how the audience should feel) and is chosen from candidates that fit it, so a hero never comes out accidentally ugly. Random faces are for crowds and extras.
- Goodness and badness read through face shape, eyes, brows and expression, never through traits tied to ethnic stereotypes such as hooked noses.
- **Mouths on turned heads:** the far half is shorter and stops clearly inside the cheek, and smiles curl up into a small crease. Only big moments (a huge laugh or grin) run out to the edge, and then the cheek visibly pushes out.
- **Face acting and line weight:** thick brows sit close to the eyes and do most of the acting; head silhouettes are heavier than inner creases; big moments can use mismatched eyes, one huge and one squinting.
- **Big noses melt into the face:** a bulb or round nose never gets a complete outlined ring. Draw an open curve round the outer side only.
- **No accidental grotesque faces** (built into `engine/seeded/heads_layered.py`): the two eyes never touch or overlap, with a clear gap for the nose bridge; a nose that sticks past the face paints over the face line; a moustache centres directly under the nose; a nose stops above the mouth.
- **Burnt or sooty characters** (e.g. `general_burnt`): dark smudges on normal skin and singed hair, never a uniformly dark face.

## 5. Sets (stylised 3D)

### Realism and content
- Characters stay flat cartoon cards; **sets and props lean realistic.** Hero props get extra modelling effort: believable materials, wear, scratches and real proportions. Use a model or remodel, whichever is simpler.
- Hero props stand out from what's behind them: choose colours for contrast first.
- Explosions and fire have real force, with debris, scorch and smoke, and characters can be thrown around. No blood or gore, so the video stays ad-friendly.
- **The story's creature is realistic and threatening:** the animal the story turns on is modelled in real proportions, with menace in the face. A cute card version reads as a toy.
- **Background gags:** funny, slightly grotesque, over-the-top details people notice on a rewatch (broken furniture, dirty band-aids, a vain boss's wall art). One or two per shot, only on shots that hold long enough to read, clear of the caption band, never competing with the word being spoken. Best when one pays off later in the same video.
- Sets are kitbashed from simple primitives (box benches, cylinder lamps, flat trims) with painted or banded textures. Hero details are real geometry: pebble ballast, cinder-block walls, rails, beams.
- **Us vs them sets:** the hero's place reads positive (warm creams, rounded forms, gold trim, friendly lights); the rival's reads subtly as the anti-hero's (dark charcoal or indigo glass, sharp angles, a needle spire, magenta accents). Easy to tell apart at a glance in the widest shot, never cartoon-evil.
- **Weather follows the story:** very sunny and sunlit until the storm word, then a dark deck, rain and wind for the rest.

### Colour: vivid, never dull
- **Every shot:** mean saturation ≥ 0.38, vivid pixels (saturation > 0.55) ≥ 25 %, and no shot under saturation 0.25. Colour, not exposure, is what makes the look.
- **One strong hue owns each set**, interiors included: deep red and gold, hot pink, teal, red timber. Never beige, grey or olive as the main colour.
- **Warm light, coloured shadows:** sun-warm highlights against blue or violet shadows, even on sand. Shadows are never neutral grey.
- **Sky is deep cobalt**, ground is warm orange-peach, so the two fight on screen.
- **Interiors have pools of warm light** with deep saturated darks around them, plus glow on lamps and windows.
- **Night is saturated cobalt blue,** not dark grey. Sunset is orange and pink. Night or emotional grades shift the whole frame, characters included.
- **Night interiors: cobalt in the shadows, warm only in the pools.** Light walls under a strong blue window glow and a broad warm fill mix to lilac and read too bright. Keep the room's base light from the cobalt world ambient (walls around RGB (0, 35, 100)), the window glow weak, the warm fill very low, and warm light only in local pools (lamp, bedside). Room-wide luminance 0.25–0.3.
- **Faces stay clean under coloured night light:** use `char_light` `shade_sat` 0.3 in night rooms, so the shadow side of a face doesn't turn blue.
- Characters stay near-white so they pop off the colour. Backgrounds may soften in close-ups; when depth of field is used, focus exactly on the character card and tune the aperture so the face stays sharp (f/0.25–0.35 already softens it).

### Light
- Bright saturated daylight: hard sun with crisp shadows, often **sunbeams through barred windows** making stripe patterns; soft blue skylight; height and distance fog (a bottomless canyon is blue fog); bloom on lights and emissive props; haze shafts.
- **Each shot has placed light with a visible source and falloff:** a warm pool on the ground around the lead, glowing windows, headlights with strong bloom, then cobalt dark beyond. Colour comes from the light, not only from a saturation grade.
- Shiny things reflect their surroundings (car paint, a wet-looking road).
- Characters pick up the scene's light: the key colour, a coloured shadow side, a rim or bounce light, and cast shadows.

### Detail
- Detail means detail in models and surfaces, not more pixels. Hero objects are detailed models (cars with panel gaps, spoked wheels and interiors), and surfaces carry texture (asphalt grain, grass blades, leaves, siding). No large flat single-colour floors or walls.
- **Detail comes from many sharp, separate objects in frame,** decided by framing. Render settings and textures alone do not reach the detail target; set dressing does. A surface layer of seams, bolts and grime costs 17–33 % more render time and barely moves the score, so don't add one for detail.
- **Dress what the shots see.** Before adding dressing, list what fills the background of each medium and close-up and enrich that first (walls, ground texture contrast, near props), then the wides. Keep busy detail out from behind faces and out of the caption band.
- **Richness is designed at the storyboard:** when boarding a medium or close-up, choose an angle whose background holds structures, props or foliage, not bare concrete, sky or water.

### Richness check (before the storyboard gate)
Every new set gets a sheet of final-quality stills, checked against these targets:
- **Daylight exteriors** (judged on the set's medians): mean saturation ≥ 0.45; vivid pixels ≥ 35 %; darkest 5 % of pixels ≤ 0.15, with ≥ 8 % of pixels below 0.15; sky saturation ≥ 0.70 (deep cobalt); detail score ≥ 35; about 10 distinct props or dressing items in frame; every large surface textured (mottling, seams, wear, decals).
- **Interiors** (judged per still): a warm pool of practical light with falloff, at least 2 % of pixels; mean luminance 0.22–0.65; 95th-percentile luminance ≥ 0.6. Never a uniformly dark or flat room.
- **Every still:** saturation ≥ 0.25.

[auto: `$PY -I engine/director.py videos/<slug> look` renders every board panel at final quality to `board/renders/final/`, measures them with `engine/look_metrics.py`, and writes PASS/FAIL to `board/look_checks.txt`]

### Daylight recipe (reuse on every daylight set)
- **Sky and grade:** `sky` item with `sky_top #0753d4`, `horizon #6aa6ee`, `ambient 0.3`, `fill_gain 0.5`, `grade "day"` (compositor −0.3 EV, log contrast 1.22 around 18 % grey, saturation ×1.12) and `bloom [0.75, 0.6]`. The grade eases to neutral while the camera is inside a box a set registers in `ctx.interiors`, so interiors don't go too dark.
- **Texture as lightness only:** the maps in `assets/textures` feed lightness and bump; the palette gives the colour (`look.tex_detail` in `kit/look.py`). Concrete also gets per-slab tone, 6 m seams, scorch and hazard bands.
- **Hero signs glow slightly,** so the deeper graded shadows don't turn them olive-black.
- **Water is dithered and opaque:** it gets ray-traced reflections and the least noise (dithered water with alpha shimmers). See-through tanks keep blended water.
- **Interiors:** warm practicals with real falloff (spots over the lead and the crew, sconces, a desk lamp), and clutter dropped onto real surfaces by ray cast, clear of every camera line.

## 6. Camera (the signature)
- Wide lens, about 20–28 mm equivalent, with heads close to the lens and strong perspective.
- **The camera is always moving.** Slow pushes, drifts and arcs on dialogue beats, fast moves between beats:
  - a push-in to a prop close-up (a stopwatch, a recipe);
  - a pull back to a two-shot;
  - an orbit with the character at the pivot;
  - a crane up through the ceiling to a top-down map, an aerial over farmland, then a swoop down to a new location;
  - fly-throughs through windows and over the land into a building.
- Speeds, in % of frame width per second: calm 4–12, pushes and arcs 25–65, whips 100–320.
- **Rhythm (R0 (h)):** 15–20 camera moves a minute, each usually 0.4–0.7 s, with the camera settling a median 1.3–2.5 s between them (16–35 % of the time moving). [auto: `$PY -I engine/rhythm.py <previs.mp4>`: PASS needs ≤ 24 moves a minute, median hold ≥ 1.1 s, ≤ 10 holds under 1 s per minute]
- **Takes:** about 14–16 continuous takes in 65 s (one every 4–4.5 s), with a new beat about every 1.5 s.
- **Joins (R0 in `engine/DIRECTOR_RULES.md`):**
  - continuity first: the camera floats from one thing to the next, and the set is built so it can;
  - between subjects: zoom out, turn with a blurred whip, zoom in;
  - to change place, match-zoom from one object into a similar one elsewhere, or push into something that fills the frame;
  - a straight hard cut is fine when earned;
  - a few short dissolves (4–6 frames) where a hard cut would otherwise be; keep them rare;
  - real 3D camera motion blur on whips.
- Small hand-keyed camera shakes accompany impacts and rattles.

## 7. Captions
- One word at a time, rarely 2–3 short words ("at the door"). The caption changes about 0.1 s after the word's audio onset; on a whispered word it may switch up to 0.08 s before.
- White **Arial Black**, tracking -3 px, lowercase with punctuation as spoken. A 5 px black outline plus a shadow offset (+4, +5), blur 2, opacity 0.9.
- Centred horizontally, centre about 70 % down the frame (baseline y = 1377 on 1920). Cap height about 50 px on a 1080 px-wide frame, so a font size of about 72 px.
- No pop-in animation: the caption swaps in place. Built by `edit/captions.py`.
- **Faces never go under the caption:** heads sit outside the band at 64–77 % of the frame height (R15, checked by the scan).

## 8. Render quality: one locked preset
Treat render settings like a game's quality menu: medium to high, spending only where the difference shows.
- **Decide one setting at a time,** on real frames: render the same frames with one change, then compare the time against what changes on screen.
- **Choose high** if it beats the current setting and costs little more than medium (about 15 % more time). **Choose medium** if it's better or safer and high brings problems. **Keep current** if neither beats it.
- Detail you can't see is waste: far-away detail, tiny shadows, blur quality beyond what reads on a phone.
- **The locked preset** is the default in `kit/look.py` (`FINAL`), `engine/build.py` and `engine/run.py`. Never pass `--samples 16` to finals.
  - Anti-aliasing 8 samples; haze 16 samples; haze shadows off; ray-traced reflections on at resolution 4.
  - Shadow detail 0.5; every shadow-casting light on; haze, motion blur and bloom on.
  - It renders about 47 % faster than 16 samples with no visible difference in motion.
- **A change to the preset passes a motion check:** render the same moving shot through fine detail (a fence, a lattice) at both settings, side by side and again at half speed. Shimmer (the temporal second difference of fine detail over that area) stays within 1.01× of the reference setting.
- **Exception:** a take may ask for more samples with its own `"samples"` key (see-through ice close-ups grain at 8).
- Renders run locally. Run one GPU job at a time.
