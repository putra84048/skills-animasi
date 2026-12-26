# Hand-drawn ink and watercolour — Boris 3D prompt detail (P53–P56)

Full prompt entries P53–P56: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## Hand-drawn ink and watercolour

### P53 Whole ink-and-wash essay

- Makes: a complete 90 s hand-drawn ink and watercolour explainer on paper
- Route: three.js
- Settings: 1920x1080, 30 fps, 90 s, sketchbook look, boil every 3 frames, 0.45 s crossfades, captions off

~~~text
Make a 90 second landscape video (1920 x 1080, 30 fps) in a hand-drawn ink and watercolour style about [TOPIC: how a single rule can make a traffic jam out of nothing].
Write a 210 to 230 word script at a calm essay pace, record or synthesise the voice, and time every word.

Look:
Warm paper #f4ecdb with fine grain, soft mottling, faint fibres and a warm vignette. Ink lines #231c18, 3.2 px, wobbly (offset about 1.5 px by smooth noise), drawn twice (a solid pass and a thinner 45 % pass). Watercolour washes laid under the ink in coral #e2624b, teal #2f8f8a, ochre #e0a53a, sage #86a86b, blue #4a78b5: three translucent jittered layers multiplied onto the paper, with slightly darker edges. The ink and wash edges boil: they re-jitter every 3 frames (10 fps) while motion stays smooth.

Scenes:
One scene per sentence, 3 to 15 s each, about 12 scenes. Each is one visual metaphor: a ring road drawn on; little ink cars with ochre washes; one car braking (coral wash pulse); the slowdown travelling backwards around the ring as a wave; a simple rule written as a handwritten headline; the jam dissolving when spacing grows. Content stays inside x 80 to 1840, y 60 to 900.

Motion:
Every noun is drawn the instant it is spoken: strokes draw on along their length in 0.4 to 1 s, washes fill after the outline is 40 % drawn, icons pop from 60 % to full size with a small overshoot. Something always moves: the cars run as a deterministic simulation. Slow 2.5 % push-in per scene, 0.45 s crossfade between scenes, fade to blank paper over the last 0.8 s.

Words on screen:
Few words. Handwritten headlines 90 to 120 px with a coral underline that draws on; labels 40 to 56 px beside what they name. No captions.

Sound:
Voice only, or a sparse piano bed about 30 dB under the voice.

Checks:
Show me one test frame at 2.0 s and a 12-frame sheet before the final render.
~~~

### P54 Growing ink tree diagram

- Makes: a 10 s shot of a recursive tree drawing itself as the narrator lists its parts
- Route: three.js
- Settings: 1920x1080, 30 fps, 10 s, sketchbook paper, boil on threes, word-synced draw-on

~~~text
Make a 10 second landscape shot (1920 x 1080, 30 fps) in a hand-drawn ink and watercolour style for: [NARRATION: "Every idea starts as one branch, splits into two, then four, until the whole thing looks like a tree."].

Look:
Cream paper #f4ecdb with grain, fibres and a warm vignette. Ink #231c18 lines with a gentle wobble (about 1.5 px of smooth noise) drawn as a 3.2 px pass plus a thinner 45 % pass; the wobble re-jitters every 3 frames. Watercolour washes multiplied onto the paper in sage #86a86b and ochre #e0a53a, three translucent layers each, edges slightly darker than the middle.

Scene:
A recursive tree grows from the bottom centre (trunk base at x 960, y 900, trunk 220 px tall, 6 px ink at the trunk, thinning to 2 px at the tips). Each branch splits into two at angles of +-24 degrees, length x 0.72 per level, 6 levels. Leaves at the tips are small sage wash blobs (radius 14 px) with a 2 px ink outline.

Motion:
On "one branch": the trunk draws upward over 0.8 s. On "two": level 2 draws on. On "four": level 3. On "whole": levels 4 to 6 draw on in a 1.5 s cascade, each branch starting when its parent finishes. On "tree": leaves pop in from 60 % to full size with a small overshoot, 0.04 s apart, then the whole tree sways gently (tips move up to 4 px on a slow sine). A handwritten label "one idea" (48 px) writes on letter by letter beside the trunk at the start, with a small ink leader line.

Words on screen:
Only the label. No captions. Keep everything inside x 80 to 1840, y 60 to 900.

Sound:
Voice only.

Checks:
Show one frame at 2.0 s and one right after "tree" before rendering.
~~~

### P55 Flock of ink birds

- Makes: an 8 s shot of a flocking simulation drawn in ink and wash
- Route: three.js
- Settings: 1920x1080, 30 fps, 8 s, sketchbook paper, deterministic simulation, boil on threes

~~~text
Make an 8 second landscape shot (1920 x 1080, 30 fps) in a hand-drawn ink and watercolour style for: [NARRATION: "No starling leads. Each one only watches its seven nearest neighbours, and the whole flock turns as one."].

Look:
Warm paper #f4ecdb with grain, faint fibres and a warm vignette. Ink #231c18, 2.4 px wobbly strokes (two passes, the second thinner at 45 % alpha). Washes multiplied onto the paper: sky #8cc3dd as a big pale wash behind the flock (one loose blob 1200 x 500 px, three translucent layers, darker rim), plum #8a5a8f on the bird bodies. Line edges boil every 3 frames.

Scene:
60 small ink birds (each a 3-stroke chevron, 22 px wide, plum wash body) in a deterministic flocking simulation: separation, alignment, cohesion with the 7 nearest neighbours, speed 180 to 260 px/s, kept inside x 120 to 1800, y 100 to 860. Fixed step 1/120 s, re-run from the start whenever time goes backwards, seeded start positions.

Motion:
On "starling": the birds pop in one by one from 60 % to full size in a 0.8 s wave, scattered. On "seven": one bird gets a coral #e2624b ink ring (radius 40 px) that draws on, and 7 thin ink lines draw from it to its nearest neighbours, following them as they move. On "turns": the whole flock banks in one smooth arc to the right. Slow 2.5 % push-in over the shot.

Words on screen:
A handwritten label "7 neighbours" (44 px) writes on beside the highlighted bird with a small leader line, following it smoothly. No captions.

Sound:
Voice only, optional soft wind under it.

Checks:
Show three frames: before "seven", during the neighbour lines, and after the turn; confirm the highlighted bird keeps its lines.
~~~

### P56 Illustrated navy night chart

- Makes: a 9 s illustrated-variant shot on a dark navy ground with hatching and pencil construction lines
- Route: either (better: three.js)
- Settings: 1920x1080, 30 fps, 9 s, illustrated look, navy ground, cream ink, print grain 50 %

~~~text
Make a 9 second landscape shot (1920 x 1080, 30 fps) in the illustrated ink and watercolour variant for: [NARRATION: "Sailors once crossed oceans with nothing but a clock, a sextant and the angle of one bright star."].

Look:
Full-bleed dark navy ground #0e1024 with a faint 60 px grid in #3a4180 at alpha 0.18 and scattered tiny pale stars. Ink flips to cream #ece5d2 on this ground. Every stroke has a solid pass, a thin 45 % pass and a coloured pencil pass (#7b7fe0, #d05aa8, #58c4a8 or #e6c46a at 0.45 alpha, 0.35 x width, wobble 2.6 x). Pencil construction behind everything: two sets of 5 concentric circles slowly breathing, a ring of 72 ticks at radius 400 slowly rotating, two long ruler lines with ticks every 36 px, at alpha 0.35 to 0.4. Washes: ochre #e0a53a and sky #8cc3dd, offset 2.5 px right and 2 px down, with hatched texture inside. Filled shapes cast hatched shadows down-right. Print grain over the frame at 50 %. Lines boil every 3 frames.

Scene:
Left third: an ink pocket clock (radius 120 px, ochre wash, hands at 10:10). Centre: a sextant (an arc of 60 degrees, radius 240 px, sky wash, a pivot arm). Right top: one bright star (8-point, radius 40 px, ochre wash) with a dashed pencil line down to the sextant.

Motion:
On "clock": the clock draws on stroke by stroke and pops slightly; its second hand ticks once per second. On "sextant": the arc and arm draw on in 1 s. On "angle": the dashed line draws from the star to the sextant, and an angle arc with a handwritten "38 degrees" label (44 px) writes on. On "star": the star pops and twinkles (scale +-4 % on a slow sine).

Words on screen:
Only the angle label. No captions. Content inside x 80 to 1840, y 60 to 900.

Sound:
Voice only.

Checks:
Show one frame at 2.0 s and one after "star"; confirm cream ink reads on navy.
~~~

