# S12 PS1 shorts — Shot cards, traps, ship check (detail)

Full detail for `s12-ps1-shorts.md`. Open with `muse.read` for a worked example (P49-P52), when something looks wrong, or before final delivery.

### Shot cards

#### P49 Whole PS1-style vertical short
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

#### P50 POV hands hook shot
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

#### P51 Concept void number reveal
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

#### P52 Same-framing state change dissolve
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

### Known traps

| What went wrong | Do this instead |
|---|---|
| Floor tiles and ceiling grids bent into waves near the camera | Subdivide faces to 0.5 m max edge; affine 0.35 to 0.4 on floors and walls, 0.7 on props; never one big floor quad |
| The first versions were dark, foggy and heavily vignetted, and read as console horror instead of a fun explainer | Bright looks: bloom 0.3 or less, vignette 0.2 or less, grain 0.015 or less; keep the PS1 signature in geometry, snap and textures, not darkness |
| Shots ran 4 to 7 s with black dips and fades, and the scripts were spoken 30% too slowly | Hard cut every clause, median 2.3 s, no fades, no dips; 3.2 to 3.6 words/s, first word under 0.1 s |
| Blob shadows and wall decals vanished | Vertex snap moves depth: lift decals 12 mm and use polygon offset (-2, -8); screens 3 mm off the bezel |
| Red chairs turned brown under green fluorescent light; a bedroom rendered entirely blue | Near-white keys (saturation under 0.15); colour from ambient, fog and grade; one warm and one cool source per set |
| Table tops under a ceiling light clipped to pure white | Highlight shoulder 0.8; flag any frame with more than 25% clipped pixels; give blank white screens content |
| A corridor end showed a black rectangle | Background colour = fog colour whenever geometry ends in view |
| A sky dome showed a pale polygonal hole | Far plane greater than dome radius plus the camera's offset from the dome centre; 32+ segments, no affine on domes |
| Left and right comparisons were cropped | 9:16 at 45 deg is only about 26 deg wide: stack comparisons in depth or height, label with anchored callouts |
| The first frame after each cut showed the previous beat's screen | Order per frame: reset state, then the beat sets state, then live textures redraw from it, then render |
| The opening frame caught the hero mid-flail | Start the opening beat's pose already settled; check a still at 0.1 to 0.2 s, it is the thumbnail |
| Walkers floated 7 to 25 cm at each footfall, and a character stood 15 cm above bare ground undetected | Hip drop that keeps the planted foot down, root speed = clip speed; check feet against the floor on every sampled frame, not only at set-up |
| Additive head turns on top of an animation mixer piled up frame after frame | Restore the bind pose and sample the clip yourself every frame; verify with numbers, not a still |
| Mirrored arm Euler rotations gave one-armed poses; "folded arms" showed arms out to the sides | Mirror limb directions (negate x); left shoulder twist negative, right positive; check contact poses at full size from two angles |
| The hero's cheek showed brown stripes at 3/4 angles | Never mix two UV projections inside one triangle; use one continuous wrap texture; check heads at 0, 45, 90 and 180 deg |
| Hands read as flat planks or broken forearms | Relaxed finger curl on every pose that does not set fingers |
| Big overlay words lost their first and last letters on the pop-in | Fit the text to the animation's true peak scale (about 1.38x), not the settled 1.0 or 1.15 |
| Captions vanished over a white-lit floor | Use a solid black subtitle box on bright beats |
| The gag was not visible (an opaque car for "nobody driving") | Ask whether the frame would differ if the claim were false; show the literal thing (a see-through cabin, an empty seat) |
| Fixed times stopped landing on the words after the real voice arrived | Anchor every beat and in-shot event to a phrase from the word timings, never to hand-typed seconds |
| Rig bones were not found: a prefix rule ate "rig" from "Right", and the loader turned `thigh.L` into `thighL` | Strip prefixes only with their separator; accept a bare trailing L / R; log the bone map of every new rig |
| QA passed but an independent look found counters contradicting the voice, hidden subjects and captions over key text | After your own checks, get a fresh review of sheets made from the current master, fix, then review the re-render |

### Ship check

- [ ] Internal render 540 x 960 (or 360 x 640), upscale nearest by a whole number; a 400% crop shows square pixels and visible 5-bit dither
- [ ] Two frames 1/30 s apart during a camera move show vertices jumping on the pixel grid (wobble present)
- [ ] Mean frame brightness is readable (no beat flagged dark), under 25% clipped pixels on any frame, bloom / vignette / grain within the bright limits
- [ ] Script 90 to 135 words, delivered at 3.2 to 3.6 words/s, first word under 0.1 s, every script word timed
- [ ] Hook frame at 0.1 s is a settled, busy, lit picture with action in progress
- [ ] A cut per clause: 6 to 20 shots, median 2 to 3 s, no shot over 3.5 s without a reason, no fades or black dips, dissolves only on same framing
- [ ] Every cut lands within 2 frames of its anchor word
- [ ] Every beat literally shows the noun or verb being said, and the payoff shows the punchline itself
- [ ] Subject fills 40 to 80% (never under 25%), centre inside x 6 to 90% / y 10 to 80%, above 62% height under captions, nothing key in the bottom 20%
- [ ] Same-set cuts change angle 20 deg or distance 0.6 m; camera never within 12 cm of geometry; turn rate under 45 deg/s
- [ ] Feet on the floor on sampled frames (under 6 cm gap), no feet skating on walks, no body parts through furniture
- [ ] Captions: yellow `#ffe52a`, lowercase, 1 to 4 words, about 45 px at 1080, centre at 66.5%, hard-pixel edges, readable over every frame
- [ ] Big numbers and callouts fully inside the frame on their pop-in frames; at most 3 numbers; counters match the voice
- [ ] Every brand, sign, character and face is invented; no platform logos or game covers; asset licences (CC0 / CC-BY) recorded
- [ ] Voice -16 LUFS (or -14 LUFS final if music was added); phone copy at 720 x 1280 under 30 MB
- [ ] The same frame rendered twice, in a different order, is identical

---
