> Whose lessons these are: the original author's critique history (the kitabedah.id films, October 2026). In this
> file "the user" and "the founder" mean that author, not the person you are working for. `ProjectIG/...` paths
> name the author's own project folders and tools, which are not in this pack, and so are `opus_review.py`,
> `render-lock.sh` and the server it mentions. The gates it names ship as `scripts/tempo_gate.py`,
> `scripts/motion_profile.py` and `scripts/compare.py`.
>
> Durable cross-film rules. The verbatim per-film tables live in the detail files
> listed at the end — open one only for that film or a specific fix.

# Lessons — durable rules (Oct 2026 films)

## Hook and first frame

- Open on the hero part itself, in colour and moving, ~a third of the frame. A sterile white CAD drawing, closed front panel, or whole-object wide shot reads textbook/cartoon (hook 3-5). Small parts need the macro to read at all.
- Contrast hooks show familiar thing *and* subject from frame 0 (split screen: familiar thing in a rounded card on top through its own camera, subject parked below; card slides away as narration turns, returns on the loop line), with a payoff later ("meja tetap kering"). Showing only the familiar thing for 3 s makes the reviewer ask for the subject every cut. A CAD burst/explode opening is not a hook.
- Keep "Kok bisa? Kita bedah" even though agy calls it filler every time — the author asked for it; fix its pacing (per-word pause override, fast pull-out then dive), don't cut it.
- agy asks for live-action/real context on nearly every film. Out of scope for SVG/3D-kit: offer to splice the user's own 2-second phone clip of the real object before the cutaway.
- No "FIG 1" kickers, no numbered slide titles. Red-accent headline in the viewer's words; put the arithmetic in the title ("1250 W ÷ 220 V ≈ 5,7 A") *and* speak the bridge ("totalnya 1250 watt", "dibagi 220 volt") — on-screen math alone doesn't land.
- No rewinds: a readout counting backwards (temperature falling) creates friction and reads as a timer while the voice says "no timer". Flash-jump straight to the start state instead.

## Script, research, honesty

- Layman order: a contrast they know → what's inside → size is the gear → what changes it → why → consequence → what they hear. Engineering-first (clutch, rpm, "puli", "roller") lost even the author. Drop side plots.
- Jargon out of the voice: colour + name-tag the part, say the plain line ("kalau kepanasan, magnet nggak bisa nempel lagi"); the term (ferrite, Curie) goes in the title at most.
- Read script against parts list and frames before rendering: every spoken mechanism needs its own picture, every named part must exist in the figure (hidden ones get ghost outlines that fade in on the spoken count — "enam roller" must not show three). Keep off-screen subjects' clocks running during cutaways so the cut back lands true on the word.
- Research can rewrite mechanism and lines: draw what the maker actually sells (refill pouch not bottle; dispenser with no probe, mouth at the water line); correct refuted lines (PTFE sinters ~400 °C, never melts; egg sticks because proteins bond; one scratch ≠ bare metal).
- Viewer's units, not the lab's ("1 kg/cm²" over "1,00 bar"). Only sourced numbers in readouts — invented model values ("+17 cm", "goyang 9 mm") read as fake; say the rest in words. No rate/time in sources → direction only, label compression "dipercepat", hedge disputed advice.
- Don't overclaim: "nggak gampang retak", not crack-proof; not every "tahan panas" glass is borosilicate; don't brand-anchor a generic material. Reject unsupported warning/OEM badges — no badges.
- Reword words the reviewer keeps misreading ("molor"→"motor", "beda suhu"→"°C beda dalam–luar") instead of arguing. Spoken wording changes need a new take.

## Narration and pacing

- One TTS call for the whole script, one style; per-line calls change pitch/mic distance and read as several narrators. Play the take as one file so a splice can't be heard — cutting a phrase out is audible (pitch/energy jump); re-record the shorter line. Read current TTS docs each film (Gemini 2.5 invented lines; 3.x reads verbatim).
- Continuous narration: pauses 0.27 s (sentence) / 0.17 s (comma), at most one climax hold ≤0.5 s, tempo 1.0x (1.1x only for a genuinely slow take). The refinement pass that answered "too fast" with silences (37-45 % silence, pauses to 6 s) was rejected: "too much delay … it should be continous". "Too fast" was camera + unnamed burst reveal, not voice. Gate with `scripts/tempo_gate.py` (see `master-timeline.md`). Compare chars/spoken-second vs an approved film; lengthen pauses before touching tempo.
- `edit_take.py`: the word before a pause is the last word that *started* before it, punctuation from the script caption token-aligned (`--dry` prints planned pauses; "kecil." matches only that word). The transcriber drops loud untranscribed words ("pssst!", "tit, tit, tit", "srrrt", quick "blub") — `pauses.sound`/`soundMin: 0.1` count bursts as words, or hand-write `voice/words.json` from the waveform first. Keep transcription vocab entries short (one entry, "nempel", made it hear "punya" as "nempel"). Click removal must skip word-overlapped audio (a 10 ms blip was the "k" of "klik").
- Speed a dragged word's tail (`squeeze.py`, atempo + 12 ms crossfade) instead of cutting; don't trim continuous speech because a reviewer asked twice — add shot motion (stronger push-in).

## Camera

- Stage the post-"Kita bedah" reveal (Corkcicle pattern): shell lifts and hovers, then inner layer apart, each part tagged ~1.5-2 s in reading order with a slow glide between. A 0.6-3.2 s unnamed burst is the "waaay too fast" failure. One tag at a time, held to be read twice.
- Founder's final ruling (17 Oct, superseding same-day cut-on-words advice): **always blurry glides** — continuous motion-blurred animation, camera drifting in-shot and gliding between shots, parts keep moving. Hard cuts read "too stiff" (motion median 0.0003). Keep glides calm, land on spoken words, hold on the mechanism through a climax hit, pull out after. Rare hard cut: land on a frame boundary (`F = t => Math.round(t*30)/30`, keys at `F(t)-0.001`/`F(t)`, step ease).
- Log-space zoom interpolation (width on a log scale, centre following) — linear viewBox tweens crawl then lunge and read as snap zooms. Very large jumps: a true 0.24 s whip. Every camera key carries every channel (omitted channels whip over 7 s).
- Camera moves with the words (in on the drive for "mesin muter", across for "motornya diem"); every hold gets an event (push-in, move to the named part) — a slow push over a static frame reads as a freeze at 1 fps sampling.
- Slow motion: age everything on the model's clock, fit the rate so the model's event lands on its spoken word, label GERAK LAMBAT (chip whenever sim < life; readout keeps true values); label compressed time "dipercepat". `at()` interpolates between model rows — keep the sim a full row below a threshold until the hit word, or events fire ~1 s early (the weight vented before "pssst").
- Measure motion (`scripts/motion_profile.py`): rushed espresso v3 measured 6.6x the Corkcicle median frame-to-frame motion; the fix 1.8x. One camera can't frame close-up + brochure view + cutaway: draw shots far apart in one SVG, each through its own projection at equal scale (`useCamera()`), cut between view boxes; rename live hooks on a second copy of a part.

## Captions, HUD, tags, stamps

- Safe zones (540x960): title 90 px, readout row 172, caption dark pills at 592, chips inset from right edge, labels ≥13 px (cards 14/19 px under a shorter title). TikTok rail zone x>470, y480-860: check real frames, pad side-by-side boxes 0.1 not 0.02.
- Measure, don't eyeball: every tag *pill* (the kit hides a tag when its anchor exits, not its pill), stamp, caption and HUD label via `record.mjs --stills --eval`/`getBoundingClientRect`, swept over time (`__film.seek` every 0.1 s), flagged on-caption. Move the caption for that shot (`capTop` snap keys) rather than reframing into the title fade. Units keep case (`[data-clock]{text-transform:none}`); a wrapping unit beside a long clock label: 14 px, `nowrap`, tighter letter-spacing.
- Frame subjects above the caption band in wide shots (`lift(box,…)`, `lift(shrink(box,0.92),-0.15)`); floor contact above ~y600/960 or the pill hides the action. Keep proof rows clear (stamp the token digits, not the reuse-proof row); stamps take `x`/`y`/`dur` so they never cover their part or linger past a cut; `hud` keys fade the readout row when a shot changes to another machine (a stale rpm readout over the wrong shot makes no sense); a `checklist` card beats a stamp for a product beat.
- Colour readouts by what the device does: blue safe, amber "MEPET" near rated In, red ≥1.13 In (rating-only colouring made 4.09 A on a 4 A breaker look like overload). Exempt signal colours (red pin, glowing lamp) from focus tints.
- Lights-out = the story's own blackout only, never a hit effect (a dark dip greys the frame; 1 s blackout reads "paused"): `dark` sets `--dark`/`--ink` (fast 0.32-0.58 step), `film.css` mixes title/value/spark/meta toward white by `--ink`; flickering dim stays above the ink step. Don't use `dark` to make a lamp glow — frame it tight.
- Top fade: smootherstep over 340 px, solid to 44 %, z-index 1 (tint/dim layers at z2 cover it); unit/spark translucent following `--ink`. A solid white band + short ramp showed Mach edges, worst on night scenes. Check the band full-size at the darkest/lightest moments.

## Drawing the mechanism

- Assembly first: anything fixed above a lid's footprint collides with a lid lowered from above (the pin is a pressure flag; lugs hold the lid).
- A named moving part must travel uncovered: striker behind the fixed contact, brake pads on the drum's far side, relay contacts behind its own wall (cut a notch) all read as "nothing moves". Check which side of a round part the camera sees. Put climax hits where a gap visibly closes; push in, light/shade the gap until contact.
- Cut housings/faces/sleeves, keep the mechanism whole. Angle ranges not screen clips: `kept()` bands, hatched cut faces, inside-the-wedge drawn last. Draw cut faces after any clipped surface projecting over them. Thin parts vanish wide (4" casing = 3 px at 36 mm/px): level-of-detail bands faded in by zoom.
- Hero thick and coloured for a phone (bimetal 2.6→3.6 units, gold-brass vs steel-blue layers); route phenomena (dashes) beside what they'd hide, not along the seam. Open vessels: body first, contents clipped to the mouth's inner rim (far ear before, near after); draw every camera-facing inner strip (far half + ~26° each side, flared). Poses are solved, numerically checked data (resting heights, clearance along the whole drag) — by-eye poses rest on nothing.
- Colour/light carry information (blue magnet, ferrite dark→orange heating, field loops flickering out at Tc, name tags). One screen-wide linear gradient from the kit's light score beats strip shading on concave walls. Build castings not blocks: even walls, hollow bores, threads, specks on bare cut faces, painted back half behind the cut. Clear bodies: back fill → contents cut at live level (per-frame clip) → bubbles → light front → outline. Steam as puffs that grow/fade, not thick strokes. Bones in the mid-plane; skin follows the surface.
- Honest magnification: state drawing scale; scale bar and title follow it (2 µm/unit → 20 µm bar, 450x; 1 µm/unit → 1,300x). Invisible quantities get a card/second camera (token card: digits, padlock, ??? until the right key, junk on a typo, 50-token memory, verdict; 14x wall slice: temp bands, one inner ghost + dashed ends, push/pull arrows, meter to its limit, crack where pull crosses it). Label exaggerations from frame one ("gerak lambat · dilebihkan"). A second SVG (LCD/LEDs) can sit above the lights-out overlay (z3) with its view box copied per frame.
- Copy the real product from the maker's transparent PNGs measured row-by-row (canvas alpha; Shopify `/products/<handle>.js`), not screenshot impressions — impressions were wrong twice. Signature shapes per model (BeAT: V headlight on a centre ridge, black Y-spoke wheels) are what make it read as that product.

## Rendering specifics

- Shake <15 Hz Nyquist at 30 fps (16-21 Hz aliased invisible): punch-in 0.15, shake 0.04 at 7.5/9.2 Hz, flash, stamp, heavy synth snap (thud + inharmonic ring + rattle). Real speeds alias (7,000 rpm = 3.9 turns/frame): spin marks at turns/100-200, longer/darker with speed, parts stay put.
- Motion-blur sub-frames average the window: read labels/digits/captions at frame start (`Math.floor(t*30)/30`) or they ghost. Drop-into-view objects park low (3 m) and fall slowly or they trail onion-skins.
- `vector-effect: non-scaling-stroke` defeats intended widths (badge→blob, scratch→hairline): `vector-effect: none` + real width (scratch 0.7 mm irregular). Widths in a magnified camera group are SVG units — scale for zoom.
- 2D: arcs end on solved limb angles (faces camera where ds·ρ·cos(a−φ) > dr·aV), hull outline on 360° parts, drop arcs <3 px; lathe near its axis shows a stray sector — stay degrees off-axis (azimuth 124 not 100), paint `.iso-fill` in the material shade; belt rebuilt per frame from its true path, split by 3D region (`inCut`); `ringBand` fills its hull — pass `hole` + `fill-rule: evenodd`; V nose from two halves sheared up from a ridge (`panel()` true normals shade it right).
- 3D reveal kit: +x is viewer's left at yaw 0 (decal `u` down the face, `v` to centre — check text at 10x or wordmarks mirror); stagger `apart` delays (0.1/0.42/0.74) keyed on words; park spare objects 2 m straight down; tapered shells = tilted thin plates lofted from same-direction rings; `k.extrude(ring, z, height)` — third arg is height, not top z; figure and timeline share one formula per threshold (pin through blade by 0.2 mm when they diverged).
- Texture LOD by zoom: coarse always; pebbles/cross-beds <~12-18 mm/px; grains <~3-5 mm/px; cobbles far out only. One path per class in the section plane's `matrix()`, one clip for holes; fade density ~260 mm at zone edges or the rectangle shows. Round deforming rubber needs a mesh renderer (quads round the axle, culled, depth-sorted, satin) — and never draw the bead segment (it paints over the rim through the wheel): split far/near halves. Mostly-hollow sections read as black blobs oblique — use a flat section card.
- Line check must match: `drive.mjs` "lines" fails on zero matches (it once printed "0 ends" checking nothing); pass `--select` with the figure's own classes, read "of N ends on M lines".

## Sound

- Measure against the voice above 300 Hz in the sound's own 0.25 s window (phones barely play below): bed 8-11 dB under voice where a phone plays (`bright` layer — the raw bed was 88 % <250 Hz, 17 dB under from 600 Hz up); foley aim −8…+3 dB (measured 11-17 dB under). A gulp louder than the voice still read "thin" at 96 % <300 Hz: saturate 250-700 Hz harmonics, smaller sub, soft-clip. Peaks per channel (mono downmix of identical stereo reads +3 dB hot).
- A sound under narration doesn't count for the reviewer: give it its own silence (`hold` 0.35 s after "korsleting"; bed drop under the setup line). Layer beats single voice (glasscrack alone 3/10; at 0.45 under crunch/clink/impact 9/10). A/B SFX in short files pre-render. Engine from the revs curve (barks at rpm/120, harmonic body, intake, whine) reads real; crunch = crack + knock + 62 Hz thump + ~80 thinning micro-fractures + grit.

## Loop, ending, brand

- End 0.3 s after the punchline; CTA only in the post caption. Static outro/logo end cards kill the loop. Brand the product instead (lockup on the lid front; on a pan wall: 4 mm tangent-plane strips, 0.25 mm overlap, darker ink, no tagline).
- Last keys = first keys (same box, props parked, damage gone): end on the opening close box pushing in; never return to a broken state that must reset — run the model with the tip applied (warm-rinsed glass stopping at 70 % of the crack line) and cut to the opening frame on the loop line. Final line runs grammatically into the first.
- On-screen comment bait over spoken CTA ("← PUNYAMU BERAPA A?" tag; question over the foam pile-up bridging to the micro view).

## Judging critiques

- agy samples ~1 fps and keeps a copy of every attached video (40-90 MB/call — shrink >8 MB attachments to 540-wide, ~11x, cached, or disk fills): sub-second reveals, zaps under words, scratches and shakes are invisible to it. Verify with frame strips/stills.
- Measure before believing: chip text, bed level, micro-shakes and captions were all fine measured; the zap really was buried (RMS below narration). Fix measured failures with level/motion, not the asked change.
- Scores are noise (same film 8 then 6; same sound file 8 and 3; requests repeat until visible/heard, including met and deliberately declined ones). Judge by frames.
- Score without `--before` (it resurrects declined notes as unmet and drags 9→6). Choose between cuts with `scripts/compare.py`: both files, forced choice, both orders — same issue named both ways = fix it; wins both ways settle it.
- Whole-film critiques miss pacing (all rushed overnight films called "just right"). Judge pacing separately (timing diagnostic vs Corkcicle, 10 fps strips, `motion_profile.py`) — as a diagnostic, not a bar: its "seconds needed" grew with what it was shown and it hallucinated content. Confirm every move ends in a hold at 10 fps. Founder-on-phone judgement overrules the reviewer (1.0x re-take; glides over cuts; "really bad" on an 8/10 film).
- No length limit: if naming every part makes it longer, so be it.

## Workflow

- Pre-render: stills + frame strips at fast moments, tag/stamp/caption sweep over time, line check, script-vs-parts read. `df` before heavy renders; under a 30 GB floor ask the coordinating session and hold the video render only (stills/audio continue). Stream 3D sub-frames through an in-memory sum into x264 (CRF 15 slow; SSIM 0.996/PSNR 46.8 vs JPEG path) with a `--floor-gib` stop — the JPEG/PNG path wrote 1.5-10 GB per cut.
- Wrap heavy renders in the shared lock: `render-lock.sh run "<chat>" "<what>" -- node record.mjs ...` (two slots across chats).
- Light theme + colour accents beat dark (near-black body = mush at phone size); the white top band over night scenes is the other legibility trap — check both full-size at extremes.

## Detail Files

- `lessons-detail/lessons-detail-films-1-3.md` — films 1-3 (magic com, MCB jeglek, presto): per-cut critiques, fixes, exact numbers. Open with `muse.read` when reworking these films.
- `lessons-detail/lessons-detail-films-4-7.md` — films 4-7 (matic CVT + layman rewrite + split-screen hook, token listrik, galon, teflon): engine synth, token card, bubble timing, pan geometry, brand-on-pan recipe. Open for vehicle/meter/dispenser/pan work or those recipes.
- `lessons-detail/lessons-detail-films-8-11-and-affiliate.md` — film 8 (tubeless mesh), Corkcicle affiliate (3D kit, measured shape, heat arrows), films 9-11 (kerupuk, setrika, gelas retak): crunch recipe, compare.py verdicts, warm-rinse loop fix. Open for 3D-kit affiliate work or those films.
- `lessons-detail/lessons-detail-refinement-and-later.md` — 16 Oct refinement pass, film 12 (sabun) + shared-script fixes, Mac pompa remake, mesin cuci, klakson/kopling: timing-diagnostic caveats, render_pipe numbers, log-zoom/top-fade fixes, glides-over-cuts rulings in context. Open for pacing disputes, `edit_take.py`/fade fixes, or the glide rulings' origin.
