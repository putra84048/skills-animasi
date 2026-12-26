# Flat explainer — Boris 3D prompt detail (P09–P12)

Full prompt entries P09–P12: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## Flat explainer

### P09 Whole flat science short

- Makes: a complete 40 s vertical flat-vector explainer with a recurring character
- Route: three.js
- Settings: 1080x1920, 30 fps, 40 s, no internal downscale, cut shading top-left, grain 0.07, vignette 0.16, dissolve 0.42 s

~~~text
Make a 40 second vertical (1080 x 1920, 30 fps) flat-vector science explainer about [TOPIC: why your ears pop on a plane].
Write a 95 to 110 word script, voice it, and time every word.

Look:
Flat rounded shapes, no outlines, one light from the top-left: every solid shape has its shade (base colour x 0.8) cut from its own outline and a lit part shifted 6 px toward the top-left. Backgrounds are vertical gradients: sky #2c5bff to #2aa8ff for everyday scenes, night #0d0626 to #4c0a70 for "inside the body". One colour per idea for the whole video: yellow #ffcd1a = air pressure, mint #1ee8a0 = balanced, pink #ff4fa3 = discomfort. Fine monochrome grain at 0.07 and a vignette no stronger than 0.16.

Cast:
One original main character, "Wren": plum crop hair #2e1f3a, mint hoodie #1ee8a0, navy trousers #2b3990, round glasses, head circle r 104 px on a 630 px tall body, eyes r 15 with white catchlights. Wren stars in every scene and never changes design. Friendly neutral face by default.

Scenes:
8 to 10 scenes, a new one every 3 to 6 s, each one idea. Include: Wren in a plane seat, a cutaway ear (inner ear as a lilac chamber, the tube as a pipe), yellow air dots pushing on the eardrum, a swallow that opens the tube, a mint burst when pressure balances.

Motion:
Every spoken beat gets a visual event on its word. Objects pop in with an overshoot over 0.26 s, labels wipe in, lines draw on in 0.22 s. Wren blinks every 3.4 s, breathes, forearms trail. Poses and faces blend over 0.25 to 0.4 s, never snap. Dissolve every cut over 0.42 s, slow 5 % push-in per shot.

Words on screen:
Inter 800 captions, 56 px, white with a 7 px #1b1238 outline, 1 to 3 words per card, the spoken word in #ffd23d, centred 82 % down the frame. Nothing else enters that band. Labels at least 44 px, one centred title of 100 px.

Sound:
Pop on entrances, click on landing lines, soft whoosh on dissolves, a light plucked music bed about 30 dB under the voice.

Checks:
Show me one test frame at 2.0 s and a 12-frame sheet before the final render.
~~~

### P10 Character jump with follow-through

- Makes: a 6 s shot of the main character jumping for joy with anticipation, squash and settle
- Route: three.js
- Settings: 1080x1920, 30 fps, 6 s, sky background, ground at 72 % down, captions on

~~~text
Make a 6 second vertical shot (1080 x 1920, 30 fps) of the main character celebrating on the word [WORD: "finally"].

Look:
Flat vector, no outlines, light from the top-left with shading cut from each shape's outline (shade = colour x 0.8, lit part offset 6 px up-left). Background gradient #2c5bff to #2aa8ff, ground band #1f6fd8 below a line 72 % down the frame with a 14 px lighter edge stripe. Soft contact shadow under the feet: black ellipse at 0.18 opacity, 300 px wide, 48 px tall, shrinking to 70 % while airborne.

Cast:
One original character, "Wren": plum crop hair #2e1f3a, mint hoodie #1ee8a0, navy trousers #2b3990, ink shoes #1b1238, skin #f6b48c with shade #e8986f. Head r 104 px, thigh 92 px, shin 88 px, upper arm 86 px, forearm 80 px. Stand Wren in the centre, scale 1.1.

Motion:
0 to 1.5 s: idle, breathing (head 3 px up and down at 2.3 rad/s), one blink (open, half, shut, half, open, 0.033 s each).
On the word: crouch 0.18 s (knees bend, body drops 30 px, squash to 1.08 x 0.92 pivoting at the feet), stretch to 0.92 x 1.1 on take-off, rise 160 px with ease-out, arms swing up into a cheer, then fall, squash on landing for 0.08 s, settle with one small overshoot.
Forearms trail the upper arms (follow-through); the hair tuft swings by up to 17 degrees and settles. Face goes from smile to happy eyes and a big grin through 3 frames of shut eyes. A burst of 14 dotted yellow #ffcd1a rays and 4 dots expands from 150 to 330 px around the head at the top of the jump.

Words on screen:
Captions in the band 77 % to 86 % down: Inter 800 56 px, white with 7 px #1b1238 outline, spoken word #ffd23d. Nothing else in that band.

Sound:
Pop at take-off, a riser on the burst, a soft thud on landing.

Checks:
Show four consecutive frames around the landing (0.033 s apart) to prove nothing snaps, then one frame at 2.0 s.
~~~

### P11 Hub of icons landing

- Makes: an 8 s hub-and-spoke diagram where icons land on the words that name them
- Route: three.js
- Settings: 1920x1080, 30 fps, 8 s, night background, lines draw on 0.22 s, 5 icon badges

~~~text
Make an 8 second landscape shot (1920 x 1080, 30 fps) where a central idea connects to five causes as the narrator names them: [NARRATION: "Sleep depends on light, food, screens, stress and exercise."].

Look:
Flat vector on a night gradient #0d0626 to #4c0a70 with 5 barely visible soft discs and 22 slow dust dots (radius 2 to 5 px, opacity 0.4). Light from the top-left: every badge is a circle with its shade (colour x 0.8) and a lit part shifted 6 px up-left, cut from the outline. Grain 0.07, vignette 0.16.

Scene:
Centre: a large moon badge, ring radius 170 px, ring 18 px wide in lilac #a25cf0, filled with plum #2a0f52, a cream #fff3c4 crescent moon icon inside, at the left-centre third of the frame (x 760, y 540). Five smaller badges (radius 95 px) on an arc to the right and around: sun (yellow #ffcd1a), plate (orange #ff8a1c), phone (sky #2aa8ff), storm cloud (pink #ff4fa3), dumbbell (mint #1ee8a0). Icons at least 110 px. Each badge gets a 48 px Inter 800 tag under it.

Motion:
The moon badge pops in at the start (overshoot, 0.26 s). For each cause, on its word: a 10 px connector line draws from the moon to the badge position in 0.22 s, its round cap pops on landing, then the badge pops in, then the tag wipes in left to right. Once all five are in, each badge floats +-6 px on a slow sine, offset per badge. On "exercise", the moon ring pulses to 1.08 and back.

Words on screen:
Tags in white on the badge colour, 48 px. Captions at the bottom band (85 % to 95 % down): Inter 800 56 px, white with a 7 px #1b1238 outline, 1 to 3 words, the spoken word in #ffd23d. Keep every badge and tag above that band and 40 px from the edges.

Sound:
A click as each line lands, a pop per badge but silence the middle three, a calm plucked bed under the voice.

Checks:
Show one frame right after the last tag lands and one at 2.0 s before rendering.
~~~

### P12 Inside the cell cutaway

- Makes: a 10 s inside-the-body shot where a colour change spreads from its cause
- Route: either (better: three.js)
- Settings: 1080x1920, 30 fps, 10 s, cell background, colour spread from contact point, 8 particle actors

~~~text
Make a 10 second vertical shot (1080 x 1920, 30 fps) inside the body showing [IDEA: insulin unlocking a cell so sugar can enter].

Look:
Flat vector, dark cell background gradient #1a0b35 to #22104a with drifting dust. No outlines. Light from the top-left; shading cut from each shape's outline (shade = colour x 0.8, lit part offset 6 px up-left). Meaning colours for the whole shot: yellow #ffcd1a = sugar, mint #1ee8a0 = the key messenger, lilac #a25cf0 = the cell. Never fade a warm colour over the dark ground; glows are opaque lighter tints of the background.

Scene:
A large lilac cell, 620 px wide, its wall a 26 px thick capsule ring, centred at 45 % down the frame. On its wall, a closed door shape in pink #ff4fa3. Eight yellow sugar balls (radius 26 px, each with a bottom-right crescent shade and a small white highlight dot) wait outside, above the cell. One mint key shape (120 px) floats in from the left.

Motion:
On "insulin": the key slides in from off-frame left with an overshoot and docks on the door. On "unlocking": the door colour changes to mint, but as a spread: a mint copy grows from the docking point outward over 0.4 s; no global swap. The door swings open (rotate 70 degrees about its hinge, ease out 0.35 s). On "sugar": the eight balls travel one by one (0.08 s apart) along curved paths through the door into the cell, each easing out over 0.6 s, and settle into a slow orbit inside (sine motion, no jumps). The cell pulses once to 1.04.

Words on screen:
One 52 px Inter 800 tag "insulin" wiping in beside the key. Captions in the band 77 % to 86 % down: 56 px, white with a 7 px #1b1238 outline, spoken word #ffd23d. Nothing in that band.

Sound:
Whoosh as the key slides, a click as it docks, soft ticks for the first and last sugar ball only.

Checks:
Show 4 consecutive frames across the colour spread to prove it grows from the dock and does not swap, then one frame at 2.0 s.
~~~

