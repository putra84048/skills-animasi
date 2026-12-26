# PS1-style low-poly film — Boris 3D prompt detail (P45–P48)

Full prompt entries P45–P48: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## PS1-style low-poly film

### P45 Airport gate walk film

- Makes: a complete 50 s PS1-style low-poly film with voiceover, a small cast, pixel captions and sound
- Route: three.js
- Settings: 1920x1080, 30 fps, 50 s, internal 960x540 upscaled x2, vertex snap to whole internal pixels, 15-bit colour + Bayer, pixel captions on

~~~text
Make a 50 second PS1-style low-poly film about [TOPIC: why airports make you walk so far to reach your gate].

Look: render at 960x540 and upscale x2 with hard nearest pixels to 1920x1080, 30 fps. Faceted low-poly geometry, per-vertex lighting, vertex positions snapped to whole pixels of the 960x540 render every frame (visible wobble), affine texture warp 0.4 on floors and walls, final colour quantised to 32 levels per channel with a 4x4 Bayer dither. No CRT, scanline or bloom filters. Textures are tiny code-drawn canvases (16 to 128 px, nearest filtering). Everything original: no logos, no real airline names.

Cast: a tired traveller (navy hoodie #2a3a6a, rolling suitcase), a smug terminal planner in a grey suit with a red tie, two or three seeded background passengers. Realistic proportions: hips 0.94 m, head centre 1.62 m. Faces are 64x64 pixel-art textures that change expression on the words (confused, shock, smug, devastated, relieved). Idle breathing on everyone.

Set: one long terminal (subdivided 0.5 m floor quads, patterned carpet, glass wall canvas with a sky, moving walkway, duty-free shop "SKYMART" with glowing pixel sign, gate sign "GATE 88"). Cool light #9090a0 with warm shop lamps #ffc080 as point lights of 3 to 4 m range, fog #101018 from 15 to 45 m.

Shots: 15 to 20 shots of 1.5 to 4 s cut on clauses: wide establishing, top-down of the terminal as a maze, a POV of a sign arrow, an insert of a hand on the suitcase handle, the planner's close-up rubbing his hands, a counter of steps ticking up, a slumped traveller at the gate, a final over-the-shoulder shot.

Motion: slow push-ins on key lines, subtle handheld always, whip pans with motion blur on two energetic cuts, a snap zoom FOV 60 to 40 in 0.3 s on the reveal. Floating "$" and "?" sprites as metaphors.

Words on screen: 5x7 pixel font captions, 56 px caps, 2 to 3 words, thick black outline, current word yellow #ffe23a, others white, 150 px from the bottom.

Sound: lively narrator about 175 wpm, airport room tone, whoosh on whips, ding on the step counter, light music ducked under the voice.

Checks: show me one test frame at 2.0 s and a 12-frame contact sheet before the full render.
~~~

### P46 Diner reaction close-up

- Makes: a 3.5 s close-up where one character's pixel face reacts on two words
- Route: three.js
- Settings: 1920x1080, 30 fps, 3.5 s, internal 960x540 x2, FOV 34 to 32, warm close-up light, captions on

~~~text
Make a 3.5 second PS1-style low-poly close-up for the line [LINE: "Then the bill arrived. Forty-two dollars for toast."].

Look: render at 960x540, upscale x2 with hard pixels to 1920x1080, 30 fps. Per-vertex lit faceted geometry, vertices snapped to whole pixels of the 960x540 render, colours quantised to 32 levels per channel with 4x4 Bayer dither. Original character, no real person.

Character: a woman in her 30s, short bob of dark hair #2a1a14 (flush cap, bangs lying 0.7 rad over the forehead, behind the face plane), mustard cardigan #c89a3a with a 32 px knit texture, pearl-less collar. Head an 8x6 segment sphere, face a 64x64 pixel texture: starts "happy" (arched eyes, smile), switches to "shock" (wide eyes, o mouth, brows up 0.8) exactly on "bill", then to "devastated" (closed sad eyes, wavy mouth, a pixel sweat drop) on "toast". She blinks once in the first second.

Set: a diner booth corner: red vinyl seat #8a2a2a, chrome edge, a 0.5 m-quad table with a checker canvas, a toast plate and a slip of paper reading "$42.00" in pixel font, a hanging lamp behind her as a point light #ffc080, range 3 m, with a soft halo. Ambient fill #3a3034, fog #100808 from 6 to 14 m.

Camera: FOV 34 to 32 deg push-in, camera at 1.35 m height, 0.9 m from her face, slightly to her left; gentle handheld (0.004 rad). Her hands stay below the chin, never covering the face.

Words on screen: 5x7 pixel font captions, 56 px caps, thick 5 px black outline, current word #ffe23a, said words white, upcoming #b8b8b8, max 3 words, 150 px from the bottom.

Sound: diner room tone, a blip on each expression change, a low thud on "toast".

Checks: show me test frames at 0.4 s, 1.6 s and 3.2 s before rendering; the face must be front-lit and fully visible in all three.
~~~

### P47 Hotel corridor whip chase

- Makes: a 4 s energetic chase shot with whip pans in and out and motion blur
- Route: three.js
- Settings: 1920x1080, 30 fps, 4 s, internal 960x540 x2, whip 0.16 s each side, blur 4 subframes 0.05 s, fog near 4 far 18 m

~~~text
Make a 4 second PS1-style low-poly chase shot for the line [LINE: "So he ran. Down the corridor, past room after room, looking for any way out."].

Look: 960x540 rendered, upscaled x2 with nearest pixels to 1920x1080, 30 fps. Faceted low-poly, per-vertex lighting, vertex snapping to whole pixels of the 960x540 render, affine texture warp 0.5 on the carpet and wallpaper, 15-bit colour with 4x4 Bayer dither. All original: the hotel is the invented "Hotel Marrowgate".

Set: a long hotel corridor 2.2 m wide, 30 m long, floor in 0.5 m quads with a maroon-and-gold carpet canvas (64 px, repeated), wallpaper canvas with a stripe, wall sconces every 3 m as point lights #ffb070 range 2.5 m with halos (use the 6 nearest the runner), doors with pixel-font numbers 401 to 420, a glowing green exit sign at the far end. Fog #0a0606 from 4 to 18 m so the end dissolves.

Cast: a man in a rumpled white shirt and loose tie, realistic proportions, face texture "shock" then "determined" on "way". Running pose: legs swing 0.55 rad, knees up to 0.8, arms pumping, root moving 4 m/s toward the camera.

Camera: starts low (0.9 m) and backs away ahead of him, FOV 46, handheld amount doubled. Whip pan in: yaw ramp from 0.9 rad to 0 over the first 0.16 s; whip pan out over the last 0.16 s. Motion blur 4 subframes over 0.05 s during the whips and while he passes the camera; the rest crisp.

Words on screen: pixel captions, 56 px caps, 5 px black outline, current word yellow #ffe23a, max 3 words, bottom at 150 px.

Sound: footsteps on carpet (soft thuds every 0.3 s), whoosh on both whips, a riser under the last second.

Checks: show me frames at 0.1 s, 2.0 s and 3.9 s; the runner's face must be visible at 2.0 s and no sconce may block it.
~~~

### P48 Token kiosk POV insert

- Makes: a 3 s first-person insert where a hand trades coins for a token and a counter pops
- Route: either (better: three.js)
- Settings: 1920x1080, 30 fps, 3 s, internal 960x540 x2, FOV 50 POV, unlit screen, floaters, captions on

~~~text
Make a 3 second PS1-style low-poly POV insert for the line [LINE: "Real money goes in. Shiny tokens come out. And just like that, it stops feeling like money."].

Look: render at 960x540, upscale x2 with hard pixels to 1920x1080, 30 fps. Per-vertex lit faceted meshes, vertex snapping to whole render pixels, 32-level colour with Bayer dither, tiny nearest-filtered canvas textures. Everything invented: the arcade is "Pixie Pier Arcade", tokens show a star, no real currency art.

Scene: first-person view at 1.5 m height, FOV 50, looking down 25 deg at a token kiosk: a slanted metal panel (#80848f to #c3d2dd), a coin slot, a tray, and a small screen (unlit, pixel font) that reads "CREDITS 0" then counts to "CREDITS 20" in steps. Background: blurred-by-fog arcade cabinets with glowing marquees in #ff3ea5 and #19d3e8, fog #120a18 from 3 to 10 m. One warm point light #c0a080 above the kiosk, range 2.5 m.

Action: from the bottom of the frame a hand and sleeve enter (palm box plus five finger boxes, sleeve a 5-sided cylinder in denim canvas) holding a stack of 4 coins. 0.0 to 1.0 s: hand moves to the slot; coins drop with a springy pop. 1.0 to 2.0 s: 20 gold tokens (#d9a62a, star canvas) spill into the tray with seeded bounces, all computed from time. 2.0 to 3.0 s: the counter lands on 20 on the word "tokens"; small "+" sparkles float up and fade over 1.2 s. Slow push-in of 0.2 m, gentle handheld.

Words on screen: 5x7 pixel captions, 56 px caps, 5 px black outline, current word #ffe23a, said words white, 3 words max, 150 px from the bottom; keep them clear of the screen on the kiosk.

Sound: coin clinks as ticks, a cascade of pops for the tokens, a ding on the counter.

Checks: show me frames at 0.5 s, 1.5 s and 2.6 s; the hand must hold the coins until the slot, nothing floats.
~~~

