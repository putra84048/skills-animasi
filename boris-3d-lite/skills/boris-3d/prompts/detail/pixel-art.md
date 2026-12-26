# Pixel art explainer — Boris 3D prompt detail (P01–P04)

Full prompt entries P01–P04: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## Pixel art explainer

### P01 Lighthouse lens explainer

- Makes: a complete 60 s pixel art explainer video with voiceover, HUD and sound
- Route: three.js
- Settings: 1920x1080, 30 fps, 60 s, art 640x360 upscaled x3, about 100-colour 5-step palette, outline + rim + dithered fog, no burned captions

~~~text
Make a 60 second pixel art explainer video about [TOPIC: how a lighthouse lens throws a beam 40 km out to sea].

Look: real 3D dioramas rendered at 640x360 and upscaled x3 with hard nearest-neighbour pixels to 1920x1080, 30 fps. Every surface shaded in 5 flat steps from fixed ramps (for example blue #141d4a #29366f #3b5dc9 #5b8ff0 #8ec5ff, orange #5d275d #b13e53 #ef7d57 #ff9e6b #ffcd75, stone #262b40 #3a3d47 #5b5f6b #80848f #a9adb5). Final frame snapped to that palette with 4x4 Bayer dither. 1-pixel outline #1a1c2c on every silhouette, a 1-pixel lighter rim on edges facing the key light from upper-left-front. Cast shadows, dithered fog (near 30 m, far 110 m), dithered sky gradient, vignette 0.35. Camera FOV 40 degrees.

Scene / Shots: write the script first (about 150 words, calm narrator), then 9 to 12 shots of 3 to 8 s: a rocky headland at sunset (sky plum to orange) with the tower; a cutaway of the lamp room; the lens as glass rings bending rays drawn as yellow pixel lines; a ship 40 km away as a tiny light on the horizon; a diagram comparing a bare bulb vs a focused beam; a full-screen photo of a real historic lens from Wikimedia Commons with its credit; an ending wide at night (bg #1a1c2c to navy) with the beam sweeping.

Motion: each key visual lands on its spoken word, labels 0.3 s later. Slow orbits, dolly-ins of at least 2.5 s, crane up for scale. No shake, no flashes, no zoom punches.

Words on screen: headlines in Orbitron 700 at 60 to 90 px, white #f4f4f4 with a dark outline, decoding in over 0.4 s; labels in Share Tech Mono 40 px; one big stat counting up to "40 km". Margins 108 px sides, 156 px top. No subtitles burned in: deliver an .srt.

Sound: soft pad bed, then ocean bed from the headland shot, whoosh on cuts, tick on the photo, one chime on the stat. Voice 16 dB above the bed.

Checks: show me one test frame at 2.0 s and a 12-frame contact sheet before the full render; list photo credits.
~~~

### P02 Data pulses on a board

- Makes: a 10 s hardware close-up where a circuit board explains one data path
- Route: three.js
- Settings: 1920x1080, 30 fps, 10 s, art 480x270 upscaled x4, 16-colour palette, outline on, interior light

~~~text
Make a 10 second pixel art shot that explains [IDEA: why a phone's memory sits right next to its processor] using an invented circuit board.

Look: 3D rendered at 480x270, upscaled x4 with hard pixels to 1920x1080, 30 fps. Use only these 16 colours: #1a1c2c #5d275d #b13e53 #ef7d57 #ffcd75 #a7f070 #38b764 #257179 #29366f #3b5dc9 #41a6f6 #73eff7 #f4f4f4 #94b0c2 #566c86 #333c57. Shading in 3 flat steps per surface (shadow side, lit side, top), key light from upper-left-front. 1-pixel outline #1a1c2c, cast shadows dithered at the edges, background dark #1a1c2c fading to navy #29366f near the horizon.

Scene: a green board (teal #257179 / green #38b764 / lime top only on thin traces) with a square processor chip (silver pins, dark die with a cyan #73eff7 glowing core), a memory chip 3 cm away, and a second memory chip far off at the board edge. Gold-yellow traces connect them.

Shots: one continuous shot. 0 to 3 s: camera high and wide, slow orbit of 8 degrees. 3 to 6 s: dolly in 2.5 s toward the processor while cyan data pulses (2x1 pixel blocks) run along the short trace, 6 per second. 6 to 10 s: pulses to the far chip move 4 times slower and a counter shows the delay.

Words on screen: headline "SHORT WIRES, FAST ANSWERS" in Orbitron 700, 72 px, white with a dark outline, decoding in on the word "next". Tag lines in Share Tech Mono 38 px anchored to each chip ("PROCESSOR", "MEMORY"). A stat "0.4 ns" vs "1.6 ns" in orange #ef7d57. Nothing inside 108 px of the sides.

Sound: low hum bed at -31 dBFS, a soft blip each time a pulse arrives, one chime when the stat lands.

Checks: show me one test frame at 2.0 s and one at 7.0 s before rendering; confirm every pixel is from the 16 colours.
~~~

### P03 Night city streaming reveal

- Makes: an 8 s establishing shot that rises from street level to reveal a whole night city
- Route: either (better: three.js)
- Settings: 1920x1080, 30 fps, 8 s, art 640x360 upscaled x3, Hi-Bit palette, night light, dithered fog 20 to 90 m

~~~text
Make an 8 second pixel art establishing shot that explains [IDEA: why a big city never runs out of tap water at night] by revealing an invented city called Varrow Bay.

Look: 3D at 640x360, upscaled x3 to 1920x1080 with hard pixels, 30 fps, palette of about 100 colours in 5-step ramps. Night light: sky dithered from #0d0f1a at the top to #29366f at the horizon. Buildings in concrete (#3a3d47 #5b5f6b #80848f #a9adb5 #d0d3d8) and asphalt streets (#14161f to #454a57). Windows unlit-emissive: most warm #ffcd75, 1 in 6 cyan #73eff7, 30% dark. A water tower on every third roof. Neon sign in #ff3ea5 with an invented name ("KELLO NOODLES"). 1-pixel outline #1a1c2c, rim light one step lighter, dithered fog to the horizon colour from 20 m to 90 m. FOV 40 degrees.

Shot: 0 to 2 s: street level, camera 1.6 m high, a small figure walks past a fire hydrant. 2 to 7 s: smooth crane up to 60 m (smoothstep, no shake), slight 10 degree orbit, revealing 9x7 blocks with blue #3b5dc9 pipes glowing faintly under the streets toward a reservoir on a hill. 7 to 8 s: hold.

Motion: water pulses (lighter blue #8ec5ff pixels) start flowing along the pipes on the word "pressure". Cars as 3-box shapes with yellow headlights move on two avenues.

Words on screen: on the hold, headline "VARROW BAY, 2 A.M." in Orbitron 700, 66 px, top right, 108 px from the edge; nothing else.

Sound: city bed (distant traffic) at -30 dBFS, rising soft pad under the crane, whoosh into the next shot.

Checks: show me a test frame at 2.0 s and at 7.5 s; the camera must never pass through a building and the far edge must fade into fog, not end in a hard border.
~~~

### P04 Real photo poster beat

- Makes: a 6 s b-roll beat that shows a real historic object as a pixel poster beside a counting stat
- Route: three.js
- Settings: 1920x1080, 30 fps, 6 s, photo redrawn at 640x360 in palette, true-colour frame, Ken Burns zoom 1.0 to 1.12

~~~text
Make a 6 second pixel art b-roll beat for the line [LINE: "The first public telephone exchange had just 21 subscribers."].

Look: 1920x1080, 30 fps. Find one real, freely licensed photo that matches the line on Wikimedia Commons (public domain or CC BY / CC BY-SA), record author, licence and source URL. If the photo is under 900 px wide, redraw it at 640x360 in a fixed palette (navy #29366f, blue #3b5dc9, sky #41a6f6, cream #fff6dc, sand #d9a066, brown #6e4128, ink #0d0f1a, slate #566c86) with 4x4 Bayer dither and upscale x3 with hard pixels; never a blurry upscale. If it is portrait shaped, stand it as a poster on the left third over a darker, pixelated, full-frame copy of itself.

Shot: 0 to 6 s: slow Ken Burns zoom from 1.00 to 1.12 toward the switchboard, smoothstep, no shake. Fine scanlines on the background copy only.

Words on screen: on the right half, a stat "21" in Orbitron 900 at 140 px, orange #ef7d57, counting up from 0 with a cubic ease-out and landing exactly on the spoken word "21"; under it "SUBSCRIBERS" in Share Tech Mono 40 px silver #94b0c2. Lower third at the bottom: a dark #1a1c2c bar with the label in Orbitron 42 px white and the credit line "photo: [AUTHOR], [LICENCE]" in Share Tech Mono 29 px silver. Keep text 108 px from the sides; text never covers the poster.

Sound: a tick when the photo appears, a soft chime when the stat lands, otherwise only the bed under the voice.

Checks: show me a test frame at 2.0 s and at 5.5 s, and print the credit you recorded before rendering. If no free photo exists, show a plain name card instead of guessing.
~~~

