# S09 — Stick stories ("What if you..." silhouette stories)

Second-person "What if you..." stories: one extreme, numbered condition (a memory of every face, ninety extra minutes a day, nine lives) dropped into an ordinary life, told to "you" by a calm narrator, with side characters speaking their own lines. Every clause gets its own literal picture: black silhouette stick people with cream face shapes, coloured clothes and a crisp rim light, acting in flat-vector sets layered at real depths, plus hand close-ups, phone screens, maps, counters and statement pills, inside a 2.0:1 letterbox with film grain. Good for explainers with a story spine, long-form (8–12 min) and shorts (45–90 s).

## Format and looks

- Main: 16:9 frame, 2.0:1 picture — black bars 60 px top/bottom at 1080p (picture 1920×960); "scope" stretches to 2.33:1 (bars 128 px, eased in over 4 frames, out over 5). 9:16 = no bars, faces/text in the centre 60% column. Master 1920×1080 or 1080×1920.
- Animated on 1s at a 24 fps clock (all frame counts are 24 fps frames); delivered at 30 fps by sampling the 24 fps pose clock.
- Two looks: **Story** (depth of field, grain 0.035, vignette 0.36, bloom 0.18 @ 0.90, warm glows) and **Clean** (half the blur, no grain, vignette 0.18, bloom 0.10 @ 0.92).
- Banned post: lens flares, chromatic aberration, RGB glitch, VHS lines, motion blur, camera shake, Dutch angles.
- Shot length: about 25 pictures a minute (23–28); median 1.7–2.1 s; nothing over ~5 s unless the camera travels or a graphic keeps building. Cuts: 93% hard; dissolve 12 frames for time/place jumps; quick 4 frames for rapid inserts; flash for impact; whiteout for reset; black 16 frames for act break/end card. No whips, no zoom transitions.

## Cast

- Body flat black `#0b080e`, no outline (far-side limbs `#2f2333`); face features cream `#fdefdb`, tears `#add9fb`, tired under-eye arcs `#68657f`. Hero hoodie `#2c64c9` (never changes); second hero `#dd4336`.
- Adult: head diameter D = 0.318 m, height 5.35 D = 1.70 m. Limbs are straight two-segment capsules hinged at elbow/knee; hands in wides/mediums are a black nub. Hand inserts use a separate five-finger glove shape filling 55–60% of the picture.
- Close-ups draw the head 1.3× and sink it into the collar; framings are measured on the drawn head.
- Rim light: a one-colour copy of the whole silhouette behind the figure, shifted 0.06 D toward the key light, crisp, no blur. The place sets the colour; never change it without a visible motivating light.
- Clothes: flat fill + ~25% darker shade on the away-from-light side + a 0.022 D darker outline; identity = one saturated signature colour on the top plus at most 1–2 accessories, same look in every shot.
- Face (front, D units from head centre): eyes x ±0.16, y −0.05; brows 0.18 above eyes; mouth y −0.30. Parts swap independently (eyes/brows/mouths/extras lists in Detail Files). Default expression: neutral half-lid + flat line.
- Mouths move only on in-story dialogue (`[Name]` lines); the narrated "you" keeps a closed mouth and acts with the face. Never lip-sync the narrator.
- Count: 4–7 named characters for an 8-minute story (one trait + one prop each), 2–4 for a short; background people are faceless silhouettes.
- Never: photos of real people/faces, outlines on the black body, a second signature colour, a tired face as anyone's default (tired = real exhaustion only, ~5× in 30 min).

## Stages

Sets are stacks of flat cards at real depths (people at z = 0; sky −30…−40 m, far layer −12…−25 m, back wall −3.5 m, foreground occluder +1…+3 m — full table in Detail Files). Perspective at the framing distances gives natural parallax in a truck (back wall 1.0×, mid 1.2×, front 1.35–1.4×); do not fake it with per-layer offsets.

- **Room** (~70% of story shots): frontal box room from neck height, back wall filling the frame, floor line ~70% of picture height, 10–25 small props, muted palette.
- **Stage** (storybook variant): flat side-on rooms, no ceiling/side walls, one dominant hue per set, near-black furniture, spotlight cones, dust motes, saturation ~44%.
- Moods multiply wall/prop colours: day 1.0, dusk 0.7, night 0.35, candle 0.2, memory = grey-blue, alarm = red wash. Every custom card takes the mood multiplier; lit things (signs, lit windows, screens) stay full bright.
- Every outdoor place needs a horizon at the framing used: sky card plus far layer. A medium in front of a bare wall reads as a flat slab.
- A story uses 3–4 recurring "home" places for about half its time, plus 20–35 one-shot places for 1–3 s montage beats. Build each place once as a function; the same place looks identical in every shot.
- Close-ups show the same room behind, blurred. A plain soft-gradient backdrop is allowed only for deliberate close-ups.

## HUD, maps and graphics

- One element per corner: top-left = chapter/time label or "+" icon; top-right = checklist or countdown or "−" icon; bottom-right = running counter or clock; bottom-left = "later" caption or stat box. Pills go top-centre or bottom-centre, never over a face; everything stays inside the picture, never on the bars.
- The running counter (lives, seconds, money) is ONE kind with ONE position for the whole video, decided before any shot is built. Full-frame graphics hide it.
- Entrances: pop (opacity 0.35→1, scale 1.08→1 over 3 frames), fades 4 frames, lines/routes draw on in 8–12 frames, counts ease (money 20 frames, counters 37). An element tied to a word starts 0–3 frames before it; exits are hard cuts; text holds at least 1.5 s after it settles. **Counts start their length BEFORE the spoken number ends** so they land on the word.
- Maps are full-frame graphics held 4–10 s (world outline, pins pop on their words, routes draw on in 9 frames, push into a region ×2.6 in 8 frames; city/floor-plan/diagram/terminal variants in Detail Files). Statement pills: dark capsule, thin coloured border, cream caps — gold fact, red danger, green success, blue gadget, violet prediction; amber fill = chosen option.
- No rubber stamps, verdict plaques or boxed red words slammed onto the picture. Every name, brand, sign and logo is invented.

## Motion law

- Pose-to-pose on 1s: 75–87% of frames are near-still. Moves are short (arm gestures 2–6 frames), quad/cubic in-out, no overshoot, no smears, almost no anticipation; only hair follows through. Every pose is a pure function of t — keep no state between frames, or stills will not match playback.
- Land every gesture 2–5 frames BEFORE its stressed word; swap the face ON the word (or 1–2 before). Never start a release in the last 6 frames of a shot — end it 7+ frames before the cut or hold it through.
- Face swaps inside a shot crossfade only the changing parts over 3 frames; at a cut they are instant. Blinks every 3.5–4 s, 3 frames, never on a stressed word. Reactions come 12–24 frames after the other person's line.
- Body turns are one-frame swaps between front / 3⁄4 / profile / 3⁄4-back / back. Never tween a turn. Surprise is a face swap, never a jolt.
- Idles never sync: still (most common; every listener), sway, breathe. While one person gestures, everyone else freezes.
- Walks: feet planted with 0 px slide, body lowest at contact, start/stop eased. Two walkers never share a step period. People start seated/lying when the shot is about sitting/lying; show the sit only when the clause's action IS the sit. Contact is exact (0 gap).
- Camera: close-ups and inserts never move. Wides/mediums get a nudge (wait 4 frames, zoom 1.00→1.03 over 40 frames, full stop ≥8 frames before the cut). Close-ups are centred, not on thirds. Banned: rack focus (rare at most), shake, roll, whips, zoom transitions, everyone moving at once, camera creep on a close-up.

## Words on screen

- Burned captions are OFF by default — pills, labels and counters carry the words. If the user wants them: Open Sans 800, cream fill with dark outline, 4 words per caption, no highlight word (specs in Detail Files).
- Every spoken number appears on screen in its shot, in digits, landing on its word ("seventy" → 70).
- Fonts: Open Sans ExtraBold (800) caps for every label, pill, counter and title; JetBrains Mono for terminals/CCTV; Kalam for handwriting.
- Title: "WHAT IF YOU ..." in two lines of Open Sans 800 caps, cream with amber second line, over a striking frozen wide with a boom under it; lands by 12–30 s. Time/place labels sit in a corner, never full screen. End card (8–11 s): cast in a ring of light on a night background, the question in cream + amber caps.

## Sound

- Narrator: calm, low, close, deadpan on jokes, slower/quieter on emotional beats; fast inside a sentence (185–200 wpm) with ~0.75 s between sentences and real silences, so the whole video runs at ~100 wpm. Voice only 30–40% of runtime. Character voices level-matched to the narrator.
- Effects on VISIBLE events only, 15–25 a minute (35+ in action runs), at least 0.4 s apart: high tick on every pill/tag/label/counter step/HUD pop; whoosh on scene-changing cuts in a pause; click/pop/thud on hand actions; footsteps on walks; deep boom with riser on reveals/title/act changes; ding for notifications. Other sounds (doors, rain, crowd) from CC0 files.
- Music: soft, melodic, mid-tempo, no strong beat, near-mono; one cue per story section; bare music ~19 dB under the voice, music + effects ~15 dB under, never closer than 14 dB. Almost no ducking. Drop to silence 1–3 times (5–20 s) at the darkest moment; swell into montages/reunion/sequel hook. Room tone under everything (~30 dB below voice); pauses are never dead silent.
- Loudness: reference mixes −15 LUFS integrated, true peak −1.5…−1.8 dBTP; the shared mix lands about −14 LUFS, which is fine.

## Script — the "What if you..." structure

Premise: "What if you..." + ONE extreme, quantified condition applied to an ordinary life. Spine: the power isolates you → a loved one is hurt by something the power could not foresee → you use the power for someone else → the missing spark returns → twist/sequel hook + one question to the viewer. The 12-beat table with timings and word counts for the 8:00 and 90 s versions is in Detail Files.

- Words: 850 (±50) for 8:00 (~600 narrator + 250 dialogue) plus ~115 s of written silences; a 90 s short is ~150–170 words. Mean sentence 5.3 words, hard cap 17. 10–15 questions, most answered at once. 2–4 concrete, oddly specific numbers a minute.
- Second person, present tense. The hero has a short name only other characters say. Side characters: 1–2 syllable invented names, one trait + one prop.
- File format: one sentence per line; `[Name] line` = a character speaks (tag never spoken); `(beat 2s)` = a real silence (31–33 short beats of 2–4 s per 8 min, 2–3 long ones of 8–14 s at climaxes). Numbers written as words for the voice, shown as digits on screen.
- Devices: one running counter; prediction tags with percentages; corner time/place labels; Plus / Minus / The catch? sections; at least 3 plant-and-payoff callbacks (strongest in the last 20%); one news chyron; phone UI for every message; one real fact per section; one side character with a catchphrase; the end question (12–21 words, starting 8–11 s before the end).
- Storyboard before code: one row per shot (spoken words, type, literal picture, place + framing, who does what on which word, faces, graphic and its word, camera, transition, sound). Word-free shots are 22–45% of all shots; hook = 7–11 shots in the first 15 s.
- Never: self-harm, real people, real brands or channels, any notice that the voice is synthetic.

## Routes

**Best route: three.js** — the style is a 2.5D cut-out theatre of flat cards under a long lens; three.js gives exact flat colours, real parallax and per-frame control of every face swap. Pick Blender only if sets already exist as Blender scenes or true 3D props are needed inside the cut-out world; even then keep HUD/pills/maps in an overlay page.

- **Route 0 — shipped engine `stickstory`:** for whole videos when `node TOOLS/engine.mjs where` finds the engines. Cast, sets, faces, fonts and finishing passes are already built. Commands: `new` / `timeline` / `frame` / `check` / `render` (full usage, `project.json` settings, app-only replacements and known limits in Detail Files). Note: only the exact word `vertical` gives 9:16; `portrait` comes out landscape.
- **Route A — three.js from scratch:** 12-step recipe (project → script → voice → `words.json` → `shots.js` → renderer → materials → 1s time → camera → sets with baked DOF → cast/rim twin → faces → post pass → overlay canvas → check/mix/render) plus three code snippets (stick figure with rim twin, final-pass shader, per-shot depth blur). All in Detail Files.
- **Route B — Blender MCP:** workable but fights the look — flat colours need the Standard view transform, every face swap/pill must be scripted, and the HUD layer is easier outside Blender. Recipe and Python snippet in Detail Files.

## Ship check (short gate — full list in Detail Files)

- Picture 2.0:1 in 1920×1080 (bars exactly 60 px; 128 px only in scope); 9:16 has no bars. ~25 pictures/min; no shot over 5 s without camera move or building graphic.
- Test frame at 2.0 s: body `#0b080e` (±3), face `#fdefdb`, hero top `#2c64c9`. Every person rim-lit in the place's colour, offset to the same side in every shot of that place.
- Close-up heads 0.35–0.43 of picture height, centred (x 0.42–0.58). Every spoken number on screen in digits, landed by the end of its word. One HUD element per corner; nothing over a face or on the bars; text held ≥1.5 s.
- 0 px foot slide around walks; turns are one-frame swaps; gestures land 2–5 frames before stressed words; faces swap on the word; close-ups/inserts static camera.
- Every exterior shows sky + far layer; night shots are night-coloured. No stamps, real brands/people, or synthetic-voice notice; all names invented. Neighbouring shots differ in place, framing or subject.
- Effects 15–25/min on visible events; music ≥14 dB under voice; one planned silence at the low point. Final file: 30 fps, duration within 0.1 s of voice + tail, ~−14 LUFS, true peak below −1 dBTP.

## Detail Files

- `s09-fingerprint-cast-stages.md` — full fingerprint table (colours, rim/UI/pill palettes, fonts, camera FOVs, post values), cast build proportions, face-part and expression lists, set layer-depth table, set families, moods, scale references, HUD sizes/timings, map/graphic specs. Open with `muse.read` when exact values are needed while building.
- `s09-motion-sound-script-tables.md` — gesture/walk/camera timing tables, framing-by-head-size measurements, caption specs, full sound specs, and the 12-beat script table (8:00 and 90 s timings/word counts). Open with `muse.read` for exact timings when animating, mixing, or writing to the beat sheet.
- `s09-routes-engine-threejs-blender.md` — Route 0 (`stickstory` engine commands, `project.json`, read-first paths, replacements, limits), Route A three.js 12 steps + 3 verbatim code snippets, Route B Blender recipe + Python snippet. Open with `muse.read` when building or rendering in this style.
- `s09-shot-cards-traps-shipcheck.md` — worked example prompts P37 (90 s face-memory film), P38 (breakfast inserts + counter), P39 (route across the map), P40 (night street walk, vertical); the full known-traps table; the full ship-check list. Open with `muse.read` for a worked example, when something looks wrong, or before final delivery.
