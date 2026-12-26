# Editorial mind reel (monochrome kinetic print) — Boris 3D prompt detail (P57–P60)

Full prompt entries P57–P60: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## Editorial mind reel (monochrome kinetic print)

### P57 Whole mind reel

- Makes: a complete 20 s monochrome kinetic-print reel with 3 worlds and seams
- Route: three.js (HTML/canvas page)
- Settings: 1080x1920, 30 fps, 20 s, paper #e2dfd9 / dark #131313, halftone 7 px 0.3, grain 12 fps

~~~text
Make a 20 second vertical editorial mind reel, 1080x1920, 30 fps, on the voiceover line [LINE: A great chef doesn't just cook with her hands. She cooks with her memory. She tastes in advance, sees the whole service, and controls the rhythm of the entire kitchen].
Look: monochrome print only. Paper world #e2dfd9 with ink #1b1b1b and #3a3a3a; dark world #131313 with chalk #ebe9e3 and #b9b6b0; blue channel x0.97 for warmth. Halftone dot overlay (7 px cell, multiply, 0.3), vignette darkening to 0.8 at the corners, a soft drifting light leak, dust specks, film grain changing at 12 fps. Magazine HUD: top-left issue mark "No. 12" plus a series line, top-right running timecode, bottom-left figure label per world ("Fig. 01, The Cook"), corner crop marks, mono 19 px, 64 px margins.
Scene / Shots: world 1 (paper): a procedural hand-silhouette card, octagon-clipped with torn tape, backlit, generic figure. World 2 (paper): a procedural brain in side view with halftone in its shadows and two callouts (dot, leader line, mono label). World 3 (dark): a top-down kitchen pass drawn in chalk lines with a spotlight cone and stations as dots.
Motion: every phrase has one hero word (HANDS, MEMORY, ADVANCE, SERVICE, RHYTHM, KITCHEN) in a heavy condensed sans 200 to 262 px, over a Libertine-style italic lead-in 60 to 74 px that lands first. Words slide up out of masks in 0.4 s (expo-out) on their exact start times, hero words squash from 130% height. Phrases exit in 0.22 s (fade, up 40 px, blur 8 px). Seams: zoom-through 0.3 s into world 2, a rack-in into world 3, and a 1.35 s pull-back on "entire kitchen" that then pops the stations in.
Words on screen: every spoken word visible, one hero per phrase, nothing over the HUD.
Sound: the voice, soft whooshes on seams, small blips on callouts.
Checks: show me frames at 0.7 s and a 12-frame sheet before rendering; no text before its time.
~~~

### P58 Hero word squash-in

- Makes: a 4 s paper-world beat, lead-in then a huge hero word landing on the voice
- Route: three.js (HTML/canvas page)
- Settings: 1080x1920, 30 fps, 4 s, paper world, hero 250 px, reveal 0.4 s expo-out

~~~text
Make a 4 second vertical kinetic-print beat, 1080x1920, 30 fps, for the phrase [PHRASE: she never forgets a flavour] with the hero word [HERO: FLAVOUR].
Look: monochrome paper world #e2dfd9 with cloudy paper texture, ink #1b1b1b for the hero, #3a3a3a for the lead-in. Halftone overlay 7 px cell, multiply 0.3. Vignette clear to 32% of the radius, 0.32 black at 68%, 0.8 at the corners. Grain cycling 4 frames at 12 fps, overlay 0.12. HUD with "No. 04" top-left (34 px heavy sans) and a mono 19 px timecode top-right, 64 px margins.
Scene / Shots: centre of frame: a procedural spoon silhouette card (500 x 680 px, octagon clip, backlit rim light, two torn tape strips at plus and minus 32 degrees), drop shadow 10 px right, 28 px down, 26 px blur. Lead-in "she never forgets a" in italic serif 70 px centred at y 380 px; hero word in heavy condensed caps, tracking -0.035 em, 250 px, top at 440 px.
Motion: each lead-in word slides up from 115% below its mask in 0.4 s expo-out at its spoken start time. The hero reveals per letter, 0.045 s apart, each letter squashing from scaleY 1.3 to 1. The card's world scale creeps from 1.00 to 1.04 across the beat. 0.15 s before the beat ends, the whole phrase exits: fade, up 40 px, blur 8 px in 0.22 s.
Words on screen: all words fully inside 64 px side margins; nothing visible before its word starts.
Sound: the voice and one low soft thud as the hero word lands.
Checks: show me frames at the hero word start plus 0.1 s and plus 0.5 s before rendering.
~~~

### P59 Eye dive seam

- Makes: a 5 s beat, a procedural eye with saccades, then a dive through the pupil into a dark world
- Route: three.js (HTML/canvas page)
- Settings: 1080x1920, 30 fps, 5 s, eye 520 px, saccades 0.07 s, dive x42 in 0.36 s

~~~text
Make a 5 second vertical kinetic-print beat, 1080x1920, 30 fps, for the phrase [PHRASE: she reads the room in a glance] with hero words [HERO: READS] and [HERO: GLANCE].
Look: monochrome. Paper world #e2dfd9, ink #1b1b1b and #3a3a3a; dark world #131313 with chalk #ebe9e3. Halftone overlay 7 px, multiply 0.3, vignette, grain at 12 fps, HUD with a figure label "Fig. 02, The Glance" bottom-left.
Scene / Shots: a procedural eye 520 px wide centred at y 1000 px: sclera with a radial gradient, mottling and fine branching veins; an iris canvas 220 px with 60 radial fibres, a wavy collarette ring, crypts and a dark limbal ring; an 80 px pupil; a fixed glossy window reflection on top. A thin horizontal line crosses the frame at the eye's centre. Lead-in and hero words sit at y 300 to 372 px.
Motion: on [WORD: reads] the hero word spreads in, each letter starting at (k - mid) x 70 px with 10 px blur and settling. Then four saccades: the iris jumps left, right, up, centre in 0.07 s each with a slight horizontal squash, the gloss stays fixed. On [WORD: glance] the hero smears in: three ghost copies at -60, -130, -210 px collapsing in 0.28 s. Then the dive: centre the pupil and scale the eye world x42 around it in 0.36 s (expo-in), cut to black, and fade the black off a dark chalk-line world that opens at scale 1.6 and settles to 1.
Words on screen: one hero word at a time; old phrase exits (fade, up 40 px, blur 8 px, 0.22 s) before the dive.
Sound: tiny ticks on saccades, a whoosh into the dive.
Checks: show me a frame mid-dive and the first dark-world frame before rendering.
~~~

### P60 Pull-back board reveal

- Makes: a 6 s dark-world ending, a spotlight cone then a pull-back that reveals the whole board
- Route: three.js (HTML/canvas page)
- Settings: 1080x1920, 30 fps, 6 s, dark #131313, pull-back 2.85 to 1 in 1.35 s, cone screen blend

~~~text
Make a 6 second vertical kinetic-print ending, 1080x1920, 30 fps, for the phrase [PHRASE: she controls not only her station but the entire floor] with hero words [HERO: CONTROLS], [HERO: STATION], [HERO: FLOOR].
Look: dark world #131313 with chalk lines #ebe9e3 and #b9b6b0, light dust motes, grain at 12 fps overlay 0.12, vignette to 0.8 at the corners. HUD switches to chalk colour: "No. 12" top-left, timecode top-right, "Fig. 03, The Floor" bottom-left, 64 px margins.
Scene / Shots: a top-down floor plan drawn in chalk: long counters, a centre circle, station boxes, one line extended far past the frame edges so it never shows an end. A volumetric light cone (400 px wide, 1300 px long, soft edges, smoky noise, brighter core, screen blend) falls from the top onto one station; a 290 px disc with a small procedural brain icon sits in its pool. The world starts at scale 2.85, framed on that station.
Motion: "controls" lands low (lead-in at y 1440, hero 210 px at y 1512), expo-out 0.4 s. "station" lands high (hero 200 px at y 192). On [WORD: entire] the world pulls back from 2.85 to 1 in 1.35 s (power3 in-out) and the cone rotates out. Then populate: 8 station dots pop with 0.1 s stagger (overshoot), 4 pass lines draw on in 0.4 s each, one target ring pings. "FLOOR" lands at 262 px at y 216 and holds 1.5 s to the end.
Words on screen: chalk on dark, every spoken word shown, nothing over the HUD.
Sound: a soft riser into the pull-back, blips for the dots, the voice ending clean.
Checks: show me frames at the start of the pull-back and the final frame before rendering.
~~~

