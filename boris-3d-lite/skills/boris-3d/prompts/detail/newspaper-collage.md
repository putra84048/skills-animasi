# Newspaper collage — Boris 3D prompt detail (P05–P08)

Full prompt entries P05–P08: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## Newspaper collage

### P05 Whole front-page explainer

- Makes: a complete 60 s newspaper-collage explainer with a looping front-page finale
- Route: three.js
- Settings: 1920x1080, 30 fps, 60 s, theme press, 6 panels, halftone 0.07, grain 0.035, FOV 16 deg

~~~text
Make a 60 second newspaper-collage explainer about [TOPIC: how the postage stamp changed letter writing], 16:9, 1920x1080, 30 fps.
Look: one broadsheet front page made of 6 paper panels (4 per row, 1.1 unit gaps, each panel 16 x 9 units). Theme "press": panel paper #ede5d2, second paper #e3d6bb, kraft #c49a68, page #e7e2d6, ink #1b1815, one loud red #ad2118 for dates and marker only. Cut-out engraving pictures with a 10 px hand-cut white border #fbf9f2 and a soft shadow (opacity 0.32). Post: halftone screen 0.07 (4.6 px dots at 45 deg), paper texture 0.4, grain 0.035, vignette 0.16, slight warmth.
Pictures: public-domain engravings and old photos from Wikimedia Commons (licence Public domain or CC0 only), credits written to assets/credits.csv, cut out with a luminance key or a local background-removal tool, inked to one look. About 12 pictures, reused where it helps. No text inside any picture.
Scene / Shots: one panel per chapter, 6 chapters of 8 to 10 s. Panel 1 opens on its hero cut-out with a ransom-letter hook. Each panel: one hero cut-out 5 to 6 units tall on a third, a headline in blackletter or Playfair on the opposite top, 2 to 3 smaller cut-outs, typed labels under what they name, a date in red Anton next to what it dates.
Motion: every element lands 0 to 0.15 s before its spoken word, one at a time. Camera opens each chapter at zoom 1.2 on the hero, opens to zoom 1 as pieces land, creeps in 3.5% per shot. Whip-pans 0.85 s with motion blur between panels, moves 1.6 s inside a panel. Finale: 2.6 s pull back to the whole page with an invented masthead [MASTHEAD: The Harbour Courant] in blackletter, then a 1.6 s push back into the opening frame so the video loops.
Words on screen: all type drawn in code; nothing slams in; no chapter title cards; no stamps with verdict words.
Sound: calm narrator, paper rustles, typewriter ticks, whooshes on whips, a soft music-box bed 16 dB under the voice.
Checks: show me one test frame at 2.0 s and a 12-frame sheet before rendering; nothing cut by the frame edge, first and last frame match.
~~~

### P06 Ransom hook opening

- Makes: the first 6 s, a ransom-note hook beside a hero cut-out on kraft
- Route: three.js
- Settings: 1920x1080, 30 fps, 6 s, panel paper kraft, zoom 1.3 to 1.0, letters 0.07 s apart

~~~text
Make a 6 second opening shot in newspaper-collage style, 1920x1080, 30 fps, for a video about [TOPIC: the first public library].
Look: one torn paper panel, kraft #c49a68 with paper fibres and specks, on a cream page #e7e2d6. Ink #1b1815, red #ad2118. Halftone 0.07 at 45 deg, grain 0.035, vignette 0.16.
Scene / Shots: the hero is a public-domain engraving of [HERO: a reading room with tall shelves] from Wikimedia Commons, cut out with a white 10 px sticker border and soft shadow, 5.5 units tall on the left third (x -4.8), already on the paper at frame 0. On the right top, the ransom-note hook [HOOK: BOOKS FOR ALL] in letters cut from 10 different papers and fonts (fat serif, condensed caps, blackletter, typewriter), each letter 82 to 118% of 1.1 units, rotated up to 6 degrees, on torn chips. Under the hero a black tape label with white condensed caps naming it. Record the picture's credit in assets/credits.csv.
Motion: frame 0 is a close framing at zoom 1.3 on the hero (stay inside the panel: x within +-(8 - 8/1.3)). The hook letters drop in one by one, 0.07 s apart, 0.28 s each, starting on the first hook word of the voice. At 2.6 s the camera eases out to zoom 1.0 over 1.6 s, creeping in 3.5% across the shot. The tape label is laid down left to right on its word. Nothing wobbles after landing.
Words on screen: letters sit at y +2.6, never over the hero; 0.4 units of air to every edge.
Sound: a paper sound on every other letter, a tape pull for the label, soft room tone.
Checks: show me frames at 0.0, 1.5 and 5.0 s before rendering; every letter fully inside the frame at both framings.
~~~

### P07 Quill writes, marker circles

- Makes: a 7 s panel where a quill writes a line and a red marker circles one word
- Route: three.js
- Settings: 1920x1080, 30 fps, 7 s, panel paper parchment, script 0.9 units, circle 0.5 s

~~~text
Make a 7 second newspaper-collage panel shot, 1920x1080, 30 fps, about [IDEA: monks copied every book by hand].
Look: parchment panel #e3cfa3 with fibres, torn 9 px edges, on page #e7e2d6. Ink #1b1815, red #ad2118. Halftone 0.07, grain 0.035, paper texture 0.4, vignette 0.16, warm tint.
Scene / Shots: right third: a public-domain engraving of [HERO: a scribe at a slanted desk] from Wikimedia Commons, cut out (luminance key), 5.5 units tall, placed before the shot starts. Left top: a handwritten line [LINE: copied by hand] in an open-licence script font, 0.9 units tall. Below it, two smaller cut-outs 2.5 units tall in a row (an inkwell and a closed book), each with a typed label on a white strip under it (typewriter font, 0.3 units). A date [DATE: c. 1200] in red condensed type, level, unboxed, next to the book. Credits to assets/credits.csv.
Motion: the line writes itself left to right over 1.4 s, starting on the spoken word, and a cut-out quill rides the exact end of the ink, then lifts away 0.08 s after the last letter. 0.5 s after the quill is gone, a red marker circle draws around the word [WORD: hand] in 0.5 s, crossing nothing else. The inkwell and book are placed on their words (a short lift, the shadow settles in 0.42 s). Camera: one framing at zoom 1.12 with 3.5% creep, no moves.
Words on screen: labels directly under their objects, never touching another object, 0.4 units of air.
Sound: marker scratch during writing and the circle, paper sounds on placements, typewriter ticks on labels.
Checks: show me a frame mid-writing to confirm the nib sits on the ink, and the last frame to confirm the circle surrounds only its word.
~~~

### P08 Front-page finale loop

- Makes: the closing 5 s, pull-back to the whole front page and a seamless loop push
- Route: three.js
- Settings: 1920x1080, 30 fps, 5 s, pull 2.6 s, loop push 1.6 s, masthead blackletter

~~~text
Make the 5 second finale of a newspaper-collage video, 1920x1080, 30 fps, built on top of the existing 6-panel front page in this project (if none exists, build 6 simple finished panels with one cut-out and one headline each first).
Look: theme press, page #e7e2d6, panels on paper #ede5d2 / #e3d6bb / kraft #c49a68, ink #1b1815, red #ad2118. Halftone 0.07, grain 0.035, vignette 0.16.
Scene / Shots: at the start the camera is on the last panel. It pulls back over 2.6 s (smooth erf ramp, slow in, slow out) until the whole front page fits with about 4% margin. During the pull a masthead prints in across the top: [MASTHEAD: The Lantern Ledger] in a blackletter font, 2.2 units tall, with two ink rules under it (one thick, one thin) drawn left to right, and a small-caps kicker [KICKER: Special edition, one penny] in a serif. Every panel shows its final state. Hold the full page 1.0 s.
Motion: in the last 1.6 s the camera pushes back into the exact framing of the video's first frame (smootherstep, landing 0.12 s before the end). Any panel-1 element that arrived after frame 0 lifts away during the push (rises, fades in 0.8 s), so the last frame equals the first.
Words on screen: no "THE END", no stamps, no verdict words.
Sound: one soft swish for the pull, one for the push, music bed resolving on the hold.
Checks: compare the first and last frame after a 2 px blur, they should match at 0.98 SSIM or better; show me the frame at the hold before rendering.
~~~

