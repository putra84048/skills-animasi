# S09. Stick stories ("What if you..." silhouette stories)

Second-person "What if you..." stories: one extreme, numbered condition (a memory of every face, ninety extra minutes a day, nine lives) dropped into an ordinary life and told to "you" by a calm narrator, with side characters speaking their own lines. Every clause gets its own literal picture: black silhouette stick people with cream face shapes, coloured clothes and a crisp rim light, acting in flat-vector sets layered at real depths, plus hand close-ups, phone screens, maps, counters and statement pills, all inside a 2.0:1 letterbox with film grain. For long-form (8–12 min) or shorts (45–90 s). Main aspect 16:9 letterboxed; 9:16 works with no bars. Two looks: **Story** (depth of field, grain, warm glows) and **Clean** (half the blur, no grain).

**Best route:** three.js (2.5D cut-out theatre; exact flat colours, real parallax, per-frame face swaps). Prefer the shipped `stickstory` engine (Route 0) for whole videos when available. Blender only for existing Blender sets/true 3D props; keep HUD/pills/maps in the overlay page either way.

## Fingerprint (every-turn core)

- **Frame:** 16:9 frame, 2.0:1 picture. Bars 60 px top/bottom at 1080; "scope" stretches 2.33:1 (bars 128 px, eased in over 4 frames, out over 5). 9:16 = no bars, faces/text in centre 60% column. Master 1920x1080 (picture 1920x960) or 1080x1920.
- **Clock:** animated on 1s at a 24 fps clock (F = 1/24 s; all frame counts here are 24 fps frames); delivered at 30 fps by sampling the 24 fps pose clock. Every pose is a pure function of t — no state between frames.
- **Body/face:** flat black #0b080e, no outline; far-side limbs #2f2333. Face cream #fdefdb, no outline; tears #add9fb; tired under-eye arcs #68657f.
- **Signature tops (never change):** hero hoodie #2c64c9; second hero #dd4336; teal accent #26c8be; scrubs #4fa6a0; shirt #e6e5ee; uniform #2f4f86. Identity rule: one saturated signature colour on the top plus at most 1–2 accessories (round glasses, hair clip, scarf, cap). Same look in every shot. Never a second signature colour.
- **Extras:** faceless silhouettes — day #2a263c, warm #332430, grey memory #6d6a74, night #1d1a2a. Up to ~20 animated; dense frozen rows behind.
- **Rim light:** one-colour copy of the whole silhouette behind the figure, shifted 0.06 D toward the key light, crisp, no blur. Place sets the colour (full list in Detail Files); never change it without a visible motivating light.
- **Line:** bodies/props no black outlines; clothes get a darker outline 0.022 head diameters (~2 px in a medium shot); prop edges are darker tints of their own colour.
- **Fonts:** Open Sans ExtraBold (800) caps for every label, pill, counter and title; JetBrains Mono for terminals/CCTV; Kalam for handwriting. All open licence; any similar open-licence font works.
- **Camera:** perspective "long lens" down −z; VFOV ecu 52°, cu 46, mcu 38, ms 31, mls 26, ls 24, ws 22 (equiv. 25–62 mm). At head height, distance = pictureH/2/tan(FOV/2); roll 0. Banned: shake, Dutch, whips, zoom transitions, CU creep.
- **Light:** no 3D lighting — colour is painted. Each place has one key direction (default up-right, vector [0.35, 0.94]) setting rim offset and clothes shade side; practicals (lamps, monitors, windows) are additive radial glows. Clothes: flat fill + shade tone (~25% darker) on the side away from light + the 0.022 D outline; long garments get 2–3 fold stripes.
- **Shadows/fog:** none indoors; soft dark ellipses under feet outdoors. Depth of field instead of fog — background blur sigma at 1080 ~1 px in wides, 3–5 px in mediums, ~11 px behind close-ups; foreground cards 7–10 px.
- **Post:** Story/Clean — bloom 0.18 @0.90 / 0.10 @0.92; DOF 1.0 / 0.5; vignette 0.36 / 0.18 (×(1 − v·(d/960)^1.6): 0.64 edges, ~0.55 corners at 1920); grain 0.035 / 0 (mono, new every frame, sd ~2.5/255); sharpen 0.05. Banned: flares, chroma aberration, glitch, VHS, motion blur.
- **Shot length/cuts:** ~25/min (23–28); median 1.7–2.1 s, mean 2.2–2.6 s; 10% under 1 s; nothing over ~5 s unless camera travels/graphic builds. 93% hard cuts; dissolve 12f for jumps (3–6/video); quick 4f inserts; flash impact; whiteout reset; black 16f act break/end card. Neighbours must differ in place, framing or subject.

## Cast

- **Build (D = head diameter; adult D = 0.318 m, height 5.35 D = 1.70 m):** circle head; two-segment capsule limbs, one clean angle. Hip 2.41 D, neck base 4.13 D, head centre 4.85 D. Full proportions (adult/kid/small/teen/elder): Detail Files.
- **Seated:** thighs level, shins vertical, feet flat; seat height ~0.456 m for an adult. Cut in on people already seated/lying; show the sit only when the clause's action *is* the sit (6-frame drop and bounce).
- **Hands:** in wides/mediums a black nub 1.08× limb thickness drawn over what it grips. Hand inserts use a separate five-finger glove (#120d12 fill, #2e2432 inner lines, rim #e1b78d) framed to fill 55–60% of the picture. Build each two-hand close-up as one drawing, never two hand cards on one spot.
- **Close-ups draw the head 1.3×** and sink it into the collar. All framings are measured on the drawn head.
- **Face (front, D units from head centre, +y up):** eyes x ±0.16, y −0.05; brows 0.18 above eyes; mouth y −0.30. In 3/4 features slide (x = 0.5 sin(yaw+φ)). Parts swap independently — lists in Detail Files. Default neutral (half-lid + flat line). Tired only for real exhaustion (~5/30 min), never a default.
- **Mouths move only on in-story dialogue lines** (`[Name] line`); the narrated "you" keeps a closed mouth and acts with the face. Never lip-sync the narrator.
- **Numbers:** 4–7 named characters for an 8-minute story (one trait + one prop each), 2–4 for a short.
- **Never:** photos of real people/faces, outlines on the black body, a second signature colour, a tired face as default.

## Stages (sets)

Flat cards at real depths (+z toward camera, people z = 0, feet y = 0): sky −30…−40; far −12…−25; windows −5…−8; back wall −3.5; wall-hung −3.45; wall furniture −3.0…−2.5; mid floor −1.5…−0.5; people 0; foreground occluder +1…+3 (OTS head 0.4–0.6 of picture height).

- Parallax in a truck (back wall 1.0×, mid 1.2×, front 1.35–1.4×) happens by itself with a perspective camera at the framing distances — do not fake it with per-layer offsets.
- **Two families:** Room (~70% of shots) — frontal box, back wall fills frame, floor line ~70%, plank floor to vanishing point above frame, 10–25 props, muted (saturation 24–29%). Stage — side-on, no ceiling/side walls, one dominant hue, wainscot, elliptical sheen, silhouette furniture, dust motes, saturation ~44%. Details: Detail Files.
- **Moods (multiply wall/prop colours):** day 1.0; dusk 0.7 (practicals on, violet-to-peach window); night 0.35 (grey-violet blue, all colour from practicals); candle 0.2 (one warm pool); memory = grey-blue flashback; alarm = red wash. Every custom card takes the mood multiplier except lit things (signs, lit windows, screens), which stay full bright.
- Every exterior needs a horizon at the framing used: sky card + far layer. A medium in front of a wall with no sky reads as a flat slab.
- A story uses 3–4 recurring "home" places for ~half its time, plus 20–35 one-shot places for 1–3 s montage beats. Same place looks identical in every shot — build it once as a function.
- Close-ups show the same room behind, blurred, often with a sharp foreground strip at the bottom. Plain soft-gradient backdrop only for deliberate close-ups.

## HUD, maps and graphics

- **Corner HUD — one element per corner:** top-left = chapter/time label OR "+" icon; top-right = checklist OR countdown (timer/ring) OR "−" icon; bottom-right = running counter OR clock; bottom-left = "later" caption OR stat box. Pills go top-centre or bottom-centre, never over a face; everything stays inside the picture, never on the bars.
- **One look per running device:** the counter that runs the whole video (lives, seconds left, money) is ONE kind with one position, decided before any shot is built, drawn from one shared function. Full-frame graphics hide it.
- **Statement pills:** dark capsule, thin border, cream caps — gold fact, red danger, green success, blue gadget, violet prediction, amber fill chosen. Tags pin to the thing ("UMBRELLA 97%"). Themes/sizes/maps: Detail Files.
- **Entrances/exits:** pop (opacity 0.35→1, scale 1.08→1 over 3 frames); labels/titles fade 4 frames; list items 5; lines/routes draw 8–12; counts ease (money 20 frames ease-out, counters 37). An element tied to a word starts 0–3 frames before it; exits are hard cuts; text holds ≥1.5 s after it settles.
- **Counts land on their word:** counts start on their trigger, so start them their length *before* the spoken number ends if they must land on it (20 frames for money, 37 for counters).
- **No rubber stamps, verdict plaques or boxed red words** slammed onto the picture; show the fact as an object, pill, counter or marker ring. Every name, brand, sign and logo is invented.

## Motion law

- Pose-to-pose on 1s: 75–87% of frames near-still. Moves are short (arm gestures 2–6 frames, stand-up 11, hug wrap 4–5, body turn 1), quad/cubic in-out, no overshoot, no smears, almost no anticipation; only hair follows through.
- Land every gesture 2–5 frames *before* its stressed word; swap the face *on* the word (or 1–2 frames before). Never start a release in the last 6 frames of a shot: end it 7+ frames before the cut or hold it through. Start every action at or after the shot's first frame, never before the cut (later-starting arm actions win).
- Face swaps inside a shot crossfade only the changing parts over 3 frames (brows, arcs, tears never pop); at a cut they are instant; slow mood shift blends 3–8 frames. Blinks every 3.5–4 s (±1 s), 3 frames closed, never on a stressed word. Reactions come 12–24 frames after the other person's line. Dialogue lip-sync: an O ring peaking once per syllable (5–8 frames), opening 1–2 frames before the word.
- Body turns are one-frame swaps between front, 3/4, profile, 3/4 back, back. Never tween a turn. Surprise is a face swap, never a jolt.
- Idles, never in sync: still (frozen + blinks — most common, and every listener), sway (60–80 frame period, 1–2% of height), breathe (36–40 frames, ~10% of a head, emotional close-ups). While one person gestures, everyone else freezes.
- Walks (frames/step): brisk 5, medium 7.5, normal 8.7 (stride 0.27 of height), slow/sad 10, kid 5.8, kid run 4.2, jog 4.5, run 3.5. Feet planted, 0 px slide; body lowest at contact; start eases 5–6 frames, stop 4–7 with a small dip. Two walkers never share a step period (×0.92 / ×1.08).
- Contact is exact (0 gap); a gesture toward a person stops 0.3 heads short; a hand-off jumps hands in 2 frames. Carried adults go over the shoulder (drawn behind carrier), children at the chest; never move a carried person's root by hand. Hug close-ups: heads side by side, overlapping at most a rim (~12% of a head).
- Camera: close-ups/inserts never move. Wides/mediums get the nudge (wait 4 frames, zoom 1.00→1.03/40f quad in-out, stop ≥8f before cut); other moves (push/punch/crash/truck/reveal) in Detail Files. Banned: rack focus (rare max), shake, roll, whips, zoom transitions, everyone moving at once, CU creep.
- Framings by drawn head size: ecu head 0.80–0.85 of picture height; cu head 0.37 (top at 26%, centred x 0.42–0.58, eyes just above middle, chest cut by bottom bar); ms head 0.21 (top at 31%); ws head 0.10 (top at 43%). Close-ups are centred, not on thirds. Two-shot heads at x 0.41 and 0.60, same size, facing each other; staggered two-shot far head x 0.28, near head x 0.79 and 1.3–1.5× bigger. In a room wide, standing feet sit at ~82% of frame height, floor line ~73%.

## Words on screen

- Burned captions OFF by default (pills, labels, counters carry the words). If the user wants them: Open Sans 800, 46 px at 1920x1080 (64 px on 9:16), cream #fbefdd, outline #1a1210 at 0.16× size, centred at 86% of frame height (9:16: 72%), 4 words per caption, no highlight word.
- Every spoken number appears on screen in its shot, in digits, landing on its word ("seventy" → 70).
- Title: "WHAT IF YOU ..." in two lines of Open Sans 800 caps, cream with amber second line or soft glow, centred over a striking frozen wide, a boom under it; lands by 12–30 s.
- Time/place labels in a corner, never full screen: "TUESDAY - 8:14 A.M." (plain hyphen or middle dot).
- End card (8–11 s): cast in a ring of light on a night background, the question in cream + amber caps.
- Graphics text: caps, wide tracking on small labels, spelled right, invented names only.

## Sound

- Narrator: calm, low, close, deadpan on jokes, slower/quieter on emotional beats; fast inside a sentence (185–200 wpm) with ~0.75 s between sentences and real silences, so the whole video runs ~100 wpm. Voice only 30–40% of runtime. Character voices level-matched to narrator.
- Effects on *visible* events only, 15–25/min (35+ action), ≥0.4 s apart: tick (2.3–3.3 kHz, 30–60 ms) on pills/tags/labels/counters/HUD; `whoosh` on cuts in a pause; `click`/`pop`/`thud` on hand actions; footsteps; boom + 1.2–1.8 s `riser` on reveals/title/act changes (10–20/video); `ding` notifications. Other sounds from CC0 project assets.
- Music: soft, melodic, mid-tempo, no strong beat, mellow (little above 6 kHz), near-mono; one cue per story section. Bare music ~19 dB under voice, music+effects ~15 dB under, never closer than 14 dB. Almost no ducking (<1 dB). Drop to silence 1–3 times (5–20 s) at darkest/most shocking moment; swell into montages, reunion, sequel hook. Room tone ~30 dB below voice under everything; pauses never dead silent.
- Loudness: reference mixes −15 LUFS integrated, true peak −1.5 to −1.8 dBTP; shared mix (K5) ~−14 LUFS is fine.

## Script ("What if you..." structure)

Premise: "What if you..." + ONE extreme, quantified condition applied to an ordinary life. Spine: the power isolates you → a loved one is hurt by something the power could not foresee → you use the power for someone else → the missing spark returns; then a twist or sequel hook and one question to the viewer.

- 850 (±50) words for 8:00 (~600 narrator + 250 dialogue) plus ~115 s of written silences; a 90 s short is ~150–170 words. Mean sentence 5.3 words, 30% are 1–3 words, hard cap 17. 10–15 questions, most answered at once ("Your test scores? Always 100."). 2–4 concrete, oddly specific numbers a minute.
- Second person, present tense. Hero's short name spoken only by other characters. Side characters: 1–2 syllable invented names, one trait + one prop each.
- File format: one sentence per line; `[Name] line` = a character speaks (tag never spoken); `(beat 2s)` = a real silence (31–33 short beats of 2–4 s per 8 minutes, 2–3 long ones of 8–14 s at climaxes, 3 s tail on end card). Numbers written as words for the voice, shown as digits on screen. Write beats ~1 s shorter than first guess and re-time from `words.json` — natural pauses add up.
- Devices: one running counter; prediction tags with percentages; corner time/place labels; Plus / Minus / The catch? / The price? sections; plant-and-payoff callbacks (≥3, strongest in last 20%); one news chyron; phone UI for every message; one real fact per section; one side character with a catchphrase; the end question (12–21 words, starting 8–11 s before the end).
- Storyboard before code: one row per shot (words, type, literal picture, place+framing, who does what on which word, faces, graphic+word, camera, transition, sound). Picture mix, hook density and the full 12-beat timing table: Detail Files → script-and-storyboard.md.
- Never: self-harm, real people, real brands or channels, any notice that the voice is synthetic.

## Routes

**Route 0 — shipped engine (preferred):** `stickstory` (`engines/stickstory/`, skill `engine-skills/stickstory-videos/`). When `node TOOLS/engine.mjs where` finds it, use it — cast/sets/faces/fonts/finishing built. Read `guides/engines.md`, then the engine `SKILL.md`. Commands `new`/`timeline`/`frame`/`check`/`render`. `format: vertical` (exact word) for 9:16; `portrait` = landscape. Detail: route-engine.md.

**Route A — three.js (best manual):** scaffold `TOOLS/new.mjs`, voice → `words.json` via `captions.mjs` (drives cuts/gestures even with captions off); resolve each `from` searching only after previous shot's words; cut 2–6f (24 fps) before first word. `MeshBasicMaterial`, sRGB, `NoToneMapping`, target samples 4 → post (bloom→vignette→grain) → 2D overlay. Pose clock `tq=floor(t*24)/24`. Recipe + 3 snippets: route-threejs.md.

**Route B — Blender:** fights the look (Standard transform, scripted cards/faces/pills, HUD outside). Only for existing Blender sets/true 3D props. Recipe: route-blender.md.

**Shot prompts:** P37 face-memory film, P38 breakfast inserts, P39 map route, P40 vertical night walk — shot-cards.md. Adapt the bracketed premise/line and build to it.

## Ship check

- [ ] Picture 2.0:1 inside 1920x1080 (bars exactly 60 px, 128 px only in scope stretches); 9:16 no bars
- [ ] ~25 pictures/minute (23–28 per 60 s); no shot over 5 s without camera move or building graphic; neighbouring shots differ in place, framing or subject
- [ ] Test frame at 2.0 s: body #0b080e (±3), face #fdefdb, hero top #2c64c9; rim copy in place colour, same offset side in every shot of that place
- [ ] Close-up heads 0.35–0.43 of picture height, centred (x 0.42–0.58)
- [ ] Every spoken number on screen in digits in its shot, landed by the end of the word
- [ ] One HUD element per corner; nothing over a face; nothing on the bars; text held ≥1.5 s
- [ ] Consecutive frames 1/24 s apart around each walk show 0 px foot slide; turns are one-frame swaps
- [ ] Gestures land 2–5f before stressed words; faces swap on word; no release in last 6f; CU/inserts static; nudges stop ≥8f before cut
- [ ] Story: grain differs frame-to-frame, corners ~45% darker; Clean: no grain
- [ ] Every exterior shows sky + far layer; night shots are night-coloured
- [ ] No stamps, no real brands/people, no synthetic-voice notice, all names invented
- [ ] Effects 15–25/minute, each on a visible event; music ≥14 dB under voice; 1 planned silence at low point
- [ ] Final file: 30 fps, duration within 0.1 s of voice plus tail, ~−14 LUFS, true peak below −1 dBTP

Known traps (25 rows): Detail Files → traps.md. Check before building, not after failing.

## Detail Files

Open with `muse.read` when building:

- `~/workspace/custom-skills/boris-3d/stick-stories-detail/palettes-and-cast.md` — full colour/FOV tables, proportion tables, face parts/expressions. Open for colours or figure/face building.
- `~/workspace/custom-skills/boris-3d/stick-stories-detail/stages-hud-maps.md` — set families, scale, HUD sizes, map recipes. Open for sets/HUD/graphics.
- `~/workspace/custom-skills/boris-3d/stick-stories-detail/motion-and-gestures.md` — gesture timings, all camera moves. Open for choreography.
- `~/workspace/custom-skills/boris-3d/stick-stories-detail/script-and-storyboard.md` — 12-beat timings, picture mix. Open for script/storyboard.
- `~/workspace/custom-skills/boris-3d/stick-stories-detail/route-engine.md` — Route 0 commands, settings, API, limits. Open for the shipped engine.
- `~/workspace/custom-skills/boris-3d/stick-stories-detail/route-threejs.md` — Route A recipe + 3 code snippets. Open for hand-built three.js.
- `~/workspace/custom-skills/boris-3d/stick-stories-detail/route-blender.md` — Route B Blender recipe. Open only for Blender.
- `~/workspace/custom-skills/boris-3d/stick-stories-detail/shot-cards.md` — prompts P37–P40. Open to start from a template.
- `~/workspace/custom-skills/boris-3d/stick-stories-detail/traps.md` — 25 traps with fixes. Open before building/on failure.
