# S12 — PS1-style shorts (vertical, hard cuts, wobbling low-res 3D)

A 9:16 explainer short that looks like a first-generation 3D console game: vertices snap to a coarse pixel grid and wobble as the camera moves, textures swim on big polygons, per-vertex lighting, 15-bit colour with ordered dither, chunky nearest-neighbour pixels. Lit BRIGHT and readable — a fun explainer, not console horror — cut hard on every clause, telling ONE strange thing as ONE cause-and-effect chain in 30–40 s. The 3D is drawn at 540×960 and scaled up by whole numbers to a crisp master. This is the vertical shorts format; the 16:9 "PS1-style low-poly film" chapter with pixel faces is a different format. Every character, face, prop and sign is original geometry: no platform logos, no console or game covers, no catalogue assets.

**Best route: three.js** — vertex snap, affine warp, per-vertex light and Bayer dither are a few lines of shader; Blender cannot do the first three honestly (see Routes).

## Fingerprint

- Aspect 9:16 only. Master 1080×1920 (×2) or 2160×3840 (×4); internal render 540×960, vertex snap step 1.5 internal px (180×320 grid). Chunkier variant: 360×640, snap 1 (×3 to 1080). Upscale nearest-neighbour, whole-number factor only — drafts and phone copies too. 30 fps, every frame rendered; motion is smooth, the wobble comes from the snap.
- Vertex snap: clip-space XY rounded to the snap grid each frame. Affine warp: screen-linear UV mix — props 0.7, floors/walls/ceilings 0.35–0.4, sky domes 0. Subdivide every face to max edge 0.5 m (0.35 m on hero floors).
- Lighting per-vertex (Gouraud), half-Lambert wrap 0.35; at most 8 point + 2 directional lights per frame (the 8 nearest the camera). Key light saturation under 0.15 — set colour comes from ambient, fog, emissives and the grade, never tinted keys. Two-temperature rule: one warm + one cool motivated light per set.
- Colour 5 bits/channel (32 levels), 4×4 Bayer ordered dither at 0.5 (night 0.55). Textures painted by code at 16–128 px, ~64 texels/m (macro props 256–512 texels/m), posterised to 5 bits, nearest filter, no mipmaps, binary alpha.
- Post, bright looks (full per-look values in Detail Files): day bloom 0.22 above 0.86, vignette 0.16, grain 0.012, contrast 1.06, saturation 1.12, shoulder 0.8; interior bloom 0.28, vignette 0.20; night bloom 0.45, vignette 0.25; void bloom 0.35, vignette 0.12. Bloom at quarter resolution. Hard limits: bloom ≤0.3 day/interior, vignette ≤0.2, grain ≤0.015.
- Fog per-vertex linear; background colour = fog colour always (bright office `#e0d8c8` 6–16 m; void black 30–60 m). No shadow maps: soft blob decal under every grounded object (flat core ≥35%) plus vertex-colour darkening at floor contact.
- Palette: caption yellow `#ffe52a`, big-number green `#6aff3a`, impact pink `#ff3a8a`, callout leader `#ffe14a`, outline black `#101010`; saturated primaries, near-white highlights, no crushed blacks.
- Fonts, all drawn at internal resolution with alpha thresholded so glyphs are hard pixels: captions bold Arial-style sans (Arimo Bold / Liberation Sans Bold); big numbers 900-weight black sans (Archivo Black class); diegetic screens/HUD VT323 (16/20/24/32 px), Silkscreen (8/16), Press Start 2P titles (8/16).
- Camera: vertical FOV 45° default (29 mm on 24 mm sensor), 40° close-ups (33 mm), 50° voids (25.7 mm); elevation 5°; eye height 1.6 m standing, 1.2 m seated; face close-up ~0.55 m at 40°, full body ~3.2 m at 45°; clearance 12 cm from any surface (3 cm macro, near plane 0.01).
- Subject fill: ECU 100%, CU 90%, MCU/MS 85%, full 82%, insert 80%, wide 50% of the limiting dimension; never under 25%.
- Shots 1.0–3.5 s, median 2.3 s, mean 2.8 s; punch words 0.4–1.0 s; ~13 shots (6–20) in a 34 s short. Hard cuts land 0.05 s before the anchor word; no fades, no black dips. Match-dissolve 0.35 s only when the SAME framing changes state; white flash (0.4, 2–3 frames) only on impacts. Same-set cuts change angle ≥20° or distance ≥0.6 m.

## Cast

One recurring everyman protagonist of your own design (50th-percentile proportions, stature 1.75 m — full table in Detail Files), in a costume that contrasts with every set wall: a jacket colour matching the wallpaper makes him read as two people. Extras get role costumes readable at 540 px (white coat, orange jumpsuit, hi-vis vest, pilot epaulettes).

- **Build A (primitives, recommended):** jointed low-poly body from tapered, 45°-chamfered prism blocks (pelvis, belly, V-chest), not plain boxes; flat textured fronts for clothing (seams, pockets, belt, laces in the 64 texel/m texture). Head: shaped skull (jaw, chin, brow ridge, cheekbones) with ONE continuous wrap texture (512×256, face at u = 0.5) holding skin, hair region and a dynamic eyes/brows/mouth layer — never mix two UV projections inside one triangle. Hair: shell with ragged hairline hugging the skull, ending above ears and eyebrows.
- **Faces:** 12 exaggerated expressions (neutral, smile, grin, shock, scared, sad, angry, pain, sleep, scream, smug, confused) plus blink and eye look. Big is right: screaming, shocked and dead-eyed faces carry the style.
- **Hands:** never straight flat boards; relaxed finger curl (~−0.55 rad, index −0.4) on every pose that does not set fingers.
- **Build B (rigged GLB):** CC0 low-poly character (3–8k triangles, humanoid rig) + CC0 animation library (Quaternius publishes one); re-material with the PS1 shader, resample base colour to 256 px, posterise 5-bit; multiply light 0.8–0.9 if the texture was painted bright.
- **POV hands** appear in ~40% of reference shorts: arms 0.075 m either side of centre, raised 0.2 m, rolled inward, thumbs on the front of the held object.
- Never: a real person's likeness, a mascot resembling a known game hero, or a body with parts missing (remove the whole body or nothing).

## Stages

Build at real sizes (desk top 0.74–0.76 m, counter 0.90×0.60, chair seat 0.45, door 2.03×0.91 handle 0.95–1.0, ceilings 2.44–2.7 home / ≥3.0 commercial, lane 3.5–3.7, sedan 4.6×1.8×1.45, storey 3.0 — full list in Detail Files). Every set dressed: wallpaper, trim, pictures, furniture on every wall, props on surfaces, parked cars and poles on streets; no empty dark rooms. Open cabinets/cavities get real panels and handles, never a flat near-black box (it reads as a hole).

- Coplanar things (posters, screens, labels, road lines, blob shadows) sit 12 mm off their surface, polygon offset (−2, −8); screens 3 mm in front of a bezel — vertex snap shifts depth enough to swallow anything closer.
- Concept voids for abstract beats: one object over an animated liquid-noise background (flesh red, green goo, blue water, purple, circuit, gold), fog to black.
- Fictional brands only: invented can labels, shop signs, app names. Real things may be named in narration if needed, never on a surface.
- Comparisons in 9:16 stack in depth or height, never left/right: at 45° vertical FOV the frame is only ~26° wide (under 1.2 m at 2–3 m).
- Sky domes: far plane must exceed dome radius + camera distance from dome centre; ≥32 segments, no affine.

## Motion law

Characters move, the camera mostly does not: locked-off or slow drift (18% soft ends), push-in for revelation, pull-out for scale, orbit 20° to examine, dolly for a journey. Turn rate ≤45°/s. Deterministic handheld (smooth noise): 2–4 mm macro, 6–10 mm rooms, ~2 cm walks. Something moves in every beat (pose change, prop action, or push); held poses breathe (chest/shoulder sway, slow head drift).

- Reactions: hold, 0.1 s anticipation counter-move 12%, 0.26 s move with ~8% overshoot, settle. Start 0.04–0.12 s into the beat; the OPENING beat starts already settled so frame 1 is a clean pose (it is the thumbnail).
- Walks: phase ~5.8 rad/s at 1.2 m/s, stride 0.47–0.6 rad, hip drop so the planted foot stays on the floor; with a clip, move the root at the clip's measured ground speed (1.1–1.5 m/s for 1.75 m). Walking in place reads floaty.
- Arms: mirror limb DIRECTIONS (negate x), never mirror Euler rotations. Forearm across chest: shoulder twist negative left, positive right. Check contact poses (folded arms, hand on face) from two angles at full size.
- Literal gags over metaphors: "a ticket" shows a ticket; "nobody in the driver's seat" shows a see-through cabin with an empty seat. Test: would this frame look different if the claim were false?
- Glitch/vanish exit removes the WHOLE body at once (visibility stutter, lateral jitter, heavy snap, full-width glitch bars), then match-cuts to the arrival from the same side.
- Banned: fades, black dips, cameras inside geometry, a non-subject prop owning >30% of the frame from under 2 m (unless a declared dirty foreground).

## Words on screen

Captions: bold sans, cap size ~4.2% of frame width (23 px at 540 internal = 45 px at 1080), fill `#ffe52a`, black outline 2 px internal + 2–3 px drop shadow, all lowercase, punctuation removed except ? and !, centred, centre line at 66.5% of frame height. 1–4 words, ≤20 characters, new group after a 0.25 s pause or full stop; no box, no per-word highlight, one phrase at a time. Show 0.03 s before the first word, hold until the next group or 0.35 s after the last. Drawn at INTERNAL resolution and alpha-thresholded, then upscaled with the picture — hard pixel edges, no anti-aliasing. If a bright frame kills the outline, add a solid black subtitle box for that beat (era-correct) rather than enlarging text.

- Keep the subject's centre inside x 6–90%, y 10–80%; above 62% of height while a caption shows; nothing important in the bottom 20% (platform buttons).
- Big numbers ("214 DAYS"): 900-weight black sans, 64 px internal (128 px at 1080), green `#6aff3a` (pink `#ff3a8a` for shock), outline `#101010` at size/9, 35% white gloss bar across the top third, pop-in overshoot peaking at 1.38×. Fit text so its width at 1.38× stays inside 96% of the distance to the nearer frame edge.
- 3D callouts anchored to a real 3D point: stepped 1 px leader `#ffe14a`, 3×3 px dot at the anchor, label 16 px internal, 1 px black outline. Never fixed screen positions over moving 3D. List counters ("3/7") sit under the caption and never run ahead of the voice.
- Diegetic text (screens, signs, notes) beats overlay text; any readable text prop ≥3% of frame height, never under the caption. At most 3 numbers per short, each shown at the moment it is said.

## Sound and script

Copy (measured standard): 90–135 words (median 115), 29–49 s (median 34), delivered 3.2–3.6 words/s (median 3.44, ~205 wpm), first word under 0.1 s.

- Arc: 0–10% hook — weirdest concrete image, consequence inside the first sentence, name withheld; 10–30% setup as physical actions; 25–35% turn ("You see," or "But"); 35–85% escalation chained with "and", "so", "but", each sentence a new picture; 85–100% payoff — irony, a one-line moral about the viewer, or a mid-sentence cut-off that loops. No outro, no summary, no call to action.
- Openers that work: "A man…", "If you…", "They would…", "He/She…", "When a [creature]…", "As [someone] was…". Banned: "Did you know", "In this video", "Today", "For decades", "Ever wondered".
- Craft: physical verbs (yank, snap, bolt, grind), exact odd numbers with an everyday scale ("as heavy as a pineapple"), one deadpan joke in the last 40%, commas only where a breath is natural (TTS turns every comma into dead air). A separate fact-check pass marks every claim kept, softened or removed.
- Voice: any TTS (Piper or a local neural voice works), fast and slightly breathless at 1.1–1.25×. Optional gap-closing in Detail Files (silence thresholds, gaps shrunk toward ~100 ms, never touch voiced audio). Level −16 LUFS, −1.5 dBTP, 0.03 s lead-in, 0.6 s tail. Default voice only; if music/effects are wanted, a quiet ducked bed + sparse effects, final −14 LUFS.
- Transcription mishears numbers and names: captions show the SCRIPT words with the transcriber's timing; fix out-of-order times by hand.

## Routes

**Route 0 — shipped engine:** the style ships as `packs/ps1-shorts/` in the engines folder (`node TOOLS/engine.mjs where` prints it). Read the pack's own SKILL.md and follow its setup (template project, scene API, render scripts); use it for whole videos when present. Voice/captions/mix steps work the same with our tools. Without the pack, build from scratch with Route A.

**Route A — three.js (default):** project (`new.mjs`, internal stays 540×960) → script/voice → `captions.mjs` to `words.json` → beat list (one beat per clause, start = anchor word −0.05 s, first beat 0; store anchors as phrases so a new voice re-times the edit; in-shot timings relative to beat/word, never absolute seconds) → renderer (`antialias: false`, `setPixelRatio(1)`, scene into `WebGLRenderTarget(540,960)` nearest, fullscreen pass to the 1080×1920 canvas) → one shared-uniform `ShaderMaterial` for everything lit → subdivided geometry (≤0.5 m edges, floors as grids, normals+UVs required) → code-painted `CanvasTexture`s → 8 nearest point lights in shared uniforms → characters as pose(t) functions or GLB sampled per-frame (restore bind pose, write bones yourself — never trust `AnimationMixer` state) → 540×960 overlay canvas, alpha threshold 0.5, nearest over the upscale → preview sheets, then mix + render. Full 11 steps and Snippets 1–3 verbatim (PS1 surface shader, final grade/dither pass, GLB clip sampler) in Detail Files.

**Route B — Blender MCP (fallback):** a poor fit — snap in screen space, affine swim and per-vertex Gouraud are pipeline effects EEVEE/Cycles do not expose; Geometry Nodes can only fake snap in world/camera space and cannot reproduce the swim. Blender does the low-res render, nearest textures, 5-bit colour, bright two-temperature light and real animation well. Use it when the user wants Blender or sets already live there, accepting a "clean low-poly with 15-bit colour" result, or model/pose in Blender and export GLB into three.js. Recipe + Python snippet in Detail Files.

**Which route when:** three.js, clearly — the signature (snap wobble, affine swim, Gouraud, Bayer 5-bit) is ~40 lines of shader, every frame is a pure function of t, and a 36 s short renders quickly at 540×960. Pick Blender only to model or pose a hero asset or dense set by eye, then export GLB; a Blender-only render loses the wobble and swim that make it read as first-generation console.

## Ship check (short gate — full list in Detail Files)

- Internal 540×960 (or 360×640), nearest whole-number upscale; 400% crop shows square pixels and 5-bit dither. Two frames 1/30 s apart during a camera move show vertices jumping on the pixel grid. Same frame rendered twice in different order is identical.
- Readable brightness (no dark beat), <25% clipped pixels, bloom/vignette/grain within bright limits. Hook frame at 0.1 s is settled, busy, lit, action in progress.
- Script 90–135 words at 3.2–3.6 words/s, first word <0.1 s, every word timed. Cut per clause, 6–20 shots, median 2–3 s, none >3.5 s without a reason, cuts within 2 frames of anchor words, no fades/dips, dissolves only on same framing.
- Every beat literally shows the noun/verb being said; payoff shows the punchline itself. Subject 40–80% (never <25%), centre x 6–90% / y 10–80%, above 62% under captions, nothing key in bottom 20%. Same-set cuts ≥20° or ≥0.6 m; camera ≥12 cm from geometry; turn <45°/s. Feet on floor on sampled frames (<6 cm gap), no skating, nothing through furniture.
- Captions yellow `#ffe52a`, lowercase, 1–4 words, ~45 px at 1080, centre 66.5%, hard pixels, readable on every frame. Big numbers/callouts fully inside frame on pop-in frames; ≤3 numbers; counters match the voice.
- All brands, signs, characters, faces invented; no logos/covers; asset licences (CC0/CC-BY) recorded. Voice −16 LUFS (−14 LUFS final with music); phone copy 720×1280 nearest, <30 MB.

Top traps to avoid: unsubdivided floors bending (subdivide 0.5 m, affine 0.35 floors / 0.7 props); dark horror grading (bright limits above); decals vanishing under snap (lift 12 mm, offset (−2,−8)); tinted keys browning colours (near-white keys only); first frame after a cut showing the previous beat's screen (reset → beat sets state → live textures → render); walkers floating (hip drop, root = clip speed, check feet every sampled frame); additive head turns piling up (restore bind pose, sample clip yourself); mirrored Euler arms (mirror directions, not rotations). Full 22-row trap table in Detail Files.

## Detail Files

- `s12-fingerprint-cast-stages.md` — full fingerprint table (per-look post values, both light rigs, fog, palette/fonts/camera values), full cast proportions and Build A/B construction, full real-size stage measurements. Open with `muse.read` when exact values are needed while building.
- `s12-motion-sound-words.md` — full motion-law specs, full words-on-screen specs (caption timing, big numbers, callouts), full sound/script specs including gap-closing thresholds. Open with `muse.read` for exact timings when animating, captioning, writing or mixing.
- `s12-routes-code.md` — Route 0 engine pointer, Route A three.js 11 steps + Snippets 1–3 verbatim (PS1 surface shader, final pass, GLB sampler), Route B Blender recipe + Python snippet, route-choice rationale. Open with `muse.read` when building or rendering in this style.
- `s12-shot-cards-traps-shipcheck.md` — worked shot cards P49 (whole 34 s short), P50 (POV hands hook), P51 (void number reveal), P52 (same-framing dissolve); full known-traps table; full ship-check list. Open with `muse.read` for a worked example, when something looks wrong, or before final delivery.
