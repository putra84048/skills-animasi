# MS Paint stick figures — Boris 3D prompt detail (P13–P16)

Full prompt entries P13–P16: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## MS Paint stick figures

### P13 Whole paint-program history video

- Makes: a complete 3 minute MS Paint stick-figure history explainer
- Route: three.js
- Settings: 1920x1080, 30 fps, 180 s, internal 960x540 doubled nearest-neighbour, no anti-aliasing, hard cuts, voice only

~~~text
Make a 3 minute landscape video (1920 x 1080, 30 fps) in a scribbly MS Paint stick-figure style about [TOPIC: the town that tried to move a whole church on log rollers].
Write a 600 to 640 word script in 3 chapters, fast and punchy, then record or synthesise one narrator at about 210 words per minute with pauses cut to 0.22 s.

Look:
Draw every picture at 960 x 540 and double it with nearest-neighbour to 1920 x 1080, no anti-aliasing, no gradients, no shading, no grain. Classic paint palette only: black #000000, white #ffffff, red #ff0000, yellow #ffff00, lime #00c000, sky #a0e0ff, gold #ffc000, brown #804000, tan #e0b070, gray #808080, navy #000080. Flat bucket fills with black wobbly outlines (3 px at 960 wide, points jittered up to 1.2 px every 14 px).

Cast:
Every figure is drawn in code: big round heads (radius 40 px at 960 wide, about the torso length), 5 px black stick limbs, no hands, eyes with pupils, brows and open mouths with a tongue. Define each person once by skin tone plus one or two accessories (an original mayor with a top hat and a moustache, a carpenter with a hard hat) and reuse them unchanged. A plain white-headed narrator for reactions.

Shots:
One clause = one new still picture, 2 to 3 s each, never longer than 4.5 s, cut 0.06 s before the clause's first word. Mix scenes with acting figures, XL reaction close-ups after every surprising fact, white date cards, a crude map with a red dashed route, a cross-section diagram, one symbol shot (a big question mark).

Words on screen:
The chapter title in caps at the top centre of every frame, 48 px black (white outline on dark sets). Labels in Comic Neue with a black outline: red for facts and numbers, yellow for names, places and dates. Nothing floats above 85 % height. No running captions.

Sound:
Voice only. No music, no sound effects.

Checks:
Show me one test frame at 2.0 s and a 12-frame sheet before the final render.
~~~

### P14 Reaction close-up punchline

- Makes: a 3 s two-picture beat: a fact picture, then a huge shocked face
- Route: three.js
- Settings: 1920x1080, 30 fps, 3 s, internal 960x540, palette snap, hard cut

~~~text
Make a 3 second landscape beat (1920 x 1080, 30 fps) in the MS Paint stick-figure style for the line [LINE: "The bridge was finished in 1871. It had no river."].

Look:
Draw at 960 x 540, double with nearest-neighbour, no anti-aliasing: snap every pixel to the paint palette after drawing. Flat fills, black wobbly outlines 3 px, limbs 5 px (all at 960 wide). No shading, no gradients, no camera move.

Picture 1 (first clause, about 1.8 s):
Set: sky #a0e0ff with a lime #00c000 ground band whose wobbly top edge sits at 155 px from the bottom. A long brown #804000 wooden bridge with tan #e0b070 planks spans the middle over plain dry ground. A small original engineer figure with a yellow hard hat stands proudly on it, hands-on-hips pose, smug face. A yellow #ffff00 label "1871" with a black outline, 40 px at 960 wide, at 50 % across and 78 % up.

Picture 2 (second clause, hard cut 0.06 s before "It"):
An XL reaction close-up of the plain white-headed narrator: head radius 100 px at 960 wide, centred, head at 54 % up, shoulders and the top of the stick body visible, legs off-frame. Shock face: big eyes (radius 0.34 of the head) with small pupils, brows raised, open maroon #800000 mouth with a pink #ff8080 tongue, a blue #0080ff sweat drop beside the head. White background.

On both pictures:
The chapter title "THE DRY BRIDGE" in caps, 24 px at 960 wide, black, top centre, 20 px from the top. Nothing above 85 % height except the title.

Sound:
Voice only.

Checks:
Show one frame from each picture; confirm no grey anti-aliased edge pixels remain.
~~~

### P15 Red route on a map

- Makes: a 6 s map sequence with a date card, a route and a labelled destination
- Route: three.js
- Settings: 1920x1080, 30 fps, 6 s, 3 pictures plus one beat, internal 960x540, hard cuts

~~~text
Make a 6 second landscape sequence (1920 x 1080, 30 fps) in the MS Paint stick-figure style for: [NARRATION: "In 1789, a crew of nine set off from the south coast, sailed for forty days, and landed on an island nobody had mapped."].

Look:
Everything drawn at 960 x 540 and doubled with nearest-neighbour; no anti-aliasing, flat fills, black wobbly outlines 3 px. Paint palette: sea #0060c0, light yellow #ffff80, lime #00c000, red #ff0000, yellow #ffff00, white, black.

Picture 1 ("In 1789,"): a date card: white background, "1789" centred at 50 % across and 55 % up, Comic Neue bold 54 px at 960 wide, yellow with a black outline.

Picture 2 ("a crew of nine set off from the south coast,"): sea set: sky top, sea #0060c0 up to 220 px with cyan wave ticks, a small brown boat with a white sail carrying nine tiny stick figures (size XS, scale 0.45), one wearing an original captain's hat.

Picture 3 ("sailed for forty days, and landed on an island nobody had mapped."): a crude map: light yellow #ffff80 frame with a wobbly black border, sea-blue water, two lime land blobs with wobbly black outlines (one big coast at the bottom left, one small island at the top right). A red dashed route of 5 px dashes curves from the coast to the island. Beat on "landed": a red X appears on the island. Beat on "nobody": a yellow outlined label "???" appears beside it, 40 px.

On all pictures:
Chapter title "THE LOST ISLAND" in caps, top centre, 24 px at 960 wide, white outline on the sea picture. Nothing floats above 85 % height. Cut 0.06 s before each clause's first word.

Sound:
Voice only, no music, no effects.

Checks:
Show one frame from each picture and one after each beat.
~~~

### P16 Cross-section diagram picture

- Makes: a 5 s diagram picture explaining layers underground, with beats
- Route: either (better: three.js)
- Settings: 1920x1080, 30 fps, 5 s, one picture plus 2 beats, internal 960x540, palette snap

~~~text
Make a 5 second landscape picture (1920 x 1080, 30 fps) in the MS Paint stick-figure style for: [NARRATION: "Under the farm, there were three layers: soil, clay, and a pocket of salt water."].

Look:
Drawn at 960 x 540 and doubled with nearest-neighbour, no anti-aliasing (snap every pixel to the palette), flat bucket fills, black wobbly outlines 3 px, limbs 5 px. No shading, no gradients, no camera move.

Picture:
Top 30 % of the frame: sky #a0e0ff with a lime #00c000 ground strip, a small red barn and one original farmer stick figure (tan skin #e0a070, straw hat in gold #ffc000, holding a shovel) standing on the surface at 30 % across, scared face, looking down.
Below: a cross-section box 640 px wide (at 960 wide) with three stacked bands, each with a wobbly 3 px outline: soil in brown #804000 (top), clay in light brown #c08040 (middle), and a rounded pocket in blue #0080ff inside the bottom band of dark gray #404040. A black label column to the right of the bands, Comic Neue 22 px: "SOIL", "CLAY".
Beat on "salt": the blue pocket gets airbrush speckles in white (2 x 2 px squares, about 120 of them) and a label "SALT WATER" in blue with a black outline, 32 px. Beat on "pocket": a red arrow 5 px thick points from the farmer's feet down to the pocket.

Text:
Chapter title "THE SINKING FARM" in caps, top centre, 24 px at 960 wide, black. Keep everything else below 85 % height.

Sound:
Voice only.

Checks:
Show one frame before the beats and one after both beats; check that every label is readable and nothing overlaps the title.
~~~

