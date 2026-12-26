# PS1-style shorts (vertical, hard cuts, wobbling low-res 3D) — Boris 3D prompt detail (P49–P52)

Full prompt entries P49–P52: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## PS1-style shorts (vertical, hard cuts, wobbling low-res 3D)

### P49 Whole PS1-style vertical short

- Makes: a complete 34 s 9:16 PS1-style explainer, one hard cut per clause
- Route: three.js
- Settings: 1080x1920 (or 2160x3840), 30 fps, about 34 s, internal 540x960, snap 1.5, 5-bit Bayer dither, nearest upscale

~~~text
Make a 34 second vertical short (1080x1920, 30 fps) in a PS1-style look about [TOPIC: why pilots and co-pilots are served different meals].
Look: first-generation console 3D, but lit bright and readable. Draw the 3D at 540x960 and scale up with nearest neighbour only. Vertices snap to a 1.5 px grid (visible wobble), textures swim slightly (affine 0.7 on props, 0.35 on floors and walls, faces subdivided to 0.5 m), per-vertex lighting, 15-bit colour with 4x4 Bayer dither at 0.5, code-painted textures at 64 texels per metre with nearest filtering. Bloom at most 0.3, vignette at most 0.2, grain at most 0.015. Each set has one warm and one cool motivated light; keys near-white; fog colour equals the background. Blob shadows under everything grounded. All brands, signs and characters invented.
Scene / Shots: first write a 115 word script at 3.4 words per second: the hook is a concrete picture with its consequence in the first sentence, "You see," at about 30 percent, escalation chained with and, so, but, one deadpan joke near the end, no outro. Fact-check every claim in a separate pass. One beat per clause, hard cuts 0.05 s before each anchor word, shots 1 to 3.5 s (median 2.3 s). Recurring invented hero: 1.75 m, mustard bomber jacket #c89a2a, grey trousers, short black hair, big expressive face. Sets at real sizes: an aircraft galley, a cockpit, a void with a liquid-noise background for the body-science beat.
Motion: characters act (anticipation, snap, 8 percent overshoot, settle); camera mostly locked or slow drift, 45 degree FOV, eye height 1.6 m.
Words on screen: bold sans captions, yellow #ffe52a, lowercase, 1 to 4 words, about 45 px at 1080 wide, black outline, centred at 66.5 percent height, drawn at internal resolution as hard pixels. At most 3 big green #6aff3a numbers.
Sound: voice only, fast TTS, first word under 0.1 s.
Checks: show me frames at 0.15 s and 2.0 s and a 12-frame sheet before rendering.
~~~

### P50 POV hands hook shot

- Makes: a 2.5 s first-person opening shot with hands holding an object toward the lens
- Route: three.js
- Settings: 1080x1920, 30 fps, 2.5 s, internal 540x960, snap 1.5, LOOK interior

~~~text
Make a 2.5 second vertical opening shot (1080x1920, 30 fps), PS1-style, for the first line [LINE: "If you open a hotel minibar at 3 a.m., a sensor bills you before you touch anything"].
Look: first-generation console 3D lit bright. Render at 540x960, nearest upscale x2. Vertex snap 1.5 px (wobble), affine warp 0.7 on props and 0.35 on walls, per-vertex lighting, 5-bit colour with 4x4 Bayer dither at 0.5, bloom 0.28 above 0.82, vignette 0.2, grain 0.012. Code-painted textures, 64 texels per metre, nearest filtering.
Scene: a hotel room at night, readable: warm bedside lamp #ffd9a0 on one side, cool blue light #a8c8ff from the open minibar on the other. Minibar 0.5 m tall under a desk at 0.75 m, its shelves stocked with invented cans ("FIZZO" lime, "NORTHPEAK" water). A small red sensor LED glows on the door.
Shots: first-person POV at seated eye height 1.2 m, 45 degree vertical FOV, looking down 20 degrees. Two low-poly forearms enter from the bottom, 0.075 m either side of centre, raised 0.2 m, rolled inward; the right hand pulls the door open, the left hovers near a can. The frame is busy and lit from the very first frame, the pose already settled at 0.0 s.
Motion: the door swings 70 degrees between 0.2 and 0.9 s (eased); at 1.4 s the LED flashes and the hand jerks back (0.1 s anticipation, 0.26 s move, small overshoot). Handheld noise 6 mm.
Words on screen: big number "$12.50" in a 900-weight black sans, green #6aff3a, black outline, pops in at 1.4 s with overshoot, fitted so it never touches the frame edge at its peak, placed in the upper third. Captions lowercase yellow #ffe52a bold sans, about 45 px at 1080, at 66.5 percent height.
Sound: voice only.
Checks: show me the frame at 0.1 s (it is the thumbnail) and at 1.6 s.
~~~

### P51 Concept void number reveal

- Makes: a 3 s abstract beat, one object over an animated liquid background with a 3D callout
- Route: three.js
- Settings: 1080x1920, 30 fps, 3 s, internal 540x960, snap 1.5, LOOK void

~~~text
Make a 3 second vertical shot (1080x1920, 30 fps), PS1-style, for the line [LINE: "because your stomach lining replaces itself every four days"].
Look: first-generation console 3D, void look: bloom 0.35 above 0.78, vignette 0.12, grain 0.01, saturation 1.15. Render at 540x960, nearest upscale. Vertex snap 1.5 px, per-vertex lighting, 5-bit colour with 4x4 Bayer dither at 0.5, nearest-filtered textures.
Scene: no room. Background: an animated liquid-noise field in flesh reds (#7a1020 to #e0506a), slowly flowing, filling the frame; fog to black far away. In the centre floats one low-poly stomach about 0.35 m tall, 300 to 600 triangles, pink #e88a8a with a darker inner fold texture painted at 64 texels per metre, turning 15 degrees per second. Lighting: white key from the upper left at 0.8, cool rim #c8d8ff at 0.35 from the right, near-white key colours only.
Shots: camera at 50 degree vertical FOV, 1.4 m from the organ, 5 degrees above, slow push of 8 cm over the shot with soft ends. Subject centre at 40 percent of frame height, filling about 60 percent of the frame width.
Motion: at "replaces" the stomach surface flickers through four quick texture swaps (2 frames each) as if renewing.
Words on screen: a 3D callout anchored to a point on the organ's surface: 1 px stepped leader in #ffe14a, a 3x3 px dot at the anchor, label "4 DAYS" in a pixel font, white with a 1 px black outline, 16 px at internal resolution; it must follow the turning organ. Captions lowercase yellow #ffe52a bold sans, about 45 px at 1080, black outline, at 66.5 percent height, hard pixel edges.
Sound: voice only; optionally one soft blip on the callout.
Checks: show me frames at 0.2, 1.5 and 2.8 s; the callout must stay above 62 percent height and never cross the caption.
~~~

### P52 Same-framing state change dissolve

- Makes: a 3.5 s locked-off shot where one object changes state through a 0.35 s match-dissolve
- Route: three.js
- Settings: 1080x1920, 30 fps, 3.5 s, internal 540x960, snap 1.5, LOOK interior, one dissolve

~~~text
Make a 3.5 second vertical shot (1080x1920, 30 fps), PS1-style, for the line [LINE: "and after nine days in the vending machine the sandwich looked exactly the same"].
Look: first-generation console 3D lit bright: interior look, bloom 0.28 above 0.82, vignette 0.2, grain 0.012, saturation 1.1. Render at 540x960 and upscale with nearest only. Vertex snap 1.5 px, affine warp 0.7 on props, 0.35 on the floor and walls, per-vertex lighting, 15-bit colour with 4x4 Bayer dither at 0.5. Code-painted textures, nearest filtering.
Scene: an office corridor with a glass-front vending machine, 1.8 m tall, 0.9 m wide, invented brand "SNAKZ-O-MAT" on its header, rows of invented snacks, a lit interior (cool white #e8f0ff) against a warm wall lamp #ffd9a0 (two-temperature rule). Centre row: one triangular sandwich in a clear pack. A wall calendar to the left of the machine at 1.5 m height. Blob shadow under the machine.
Shots: locked-off, 40 degree vertical FOV, camera 1.3 m from the glass at 1.35 m height, the sandwich at the upper-middle of frame; only a 4 cm slow push.
Motion: from 1.6 s a 0.35 s match-dissolve to the SAME framing nine days later: the calendar page now shows a later date, dust specks on the glass, a coin on the floor, the sandwich unchanged. An invented office worker, 1.75 m, teal cardigan #2f8f88, walks past behind the machine during the second half at 1.2 m/s, feet planted.
Words on screen: big green #6aff3a number "DAY 9" in a 900-weight black sans with black outline, popping in on "nine" in the upper third. Captions lowercase yellow #ffe52a, bold sans, about 45 px at 1080, black outline, at 66.5 percent height.
Sound: voice only.
Checks: show me frames at 1.0, 1.75 and 3.2 s and confirm both halves have identical framing.
~~~

