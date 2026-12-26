# CAIR detail — full kit, pitfalls, render cost, landscape (v1.8 / v1.11 / v1.16)

Full reference for building CAIR. Essentials are in `../v18.md`; open this file with `muse.read` before building CAIR shots, goo/liquid, glass UI, LITE renders, or wide shots.

**Look.** A slow mesh-gradient night (`#0B0A1F` with drifting violet/pink/cyan glows) where **volume is liquid**: gooey metaballs merge and split (SVG goo filter), glass tubes, galons, kidneys, beakers and tumblers fill with a sloshing sine surface, and **frosted glass** cards, pills and chips (backdrop blur + saturate) float on top. Scenes change with a **liquid sweep**: a 640 px band of liquid with wavy edges, bubbles and a foam line rises (flood) or falls (pour) across the frame, old shot above, new shot behind. Palette `K`: violet `#7B5CFF`, pink `#FF5FA2`, cyan `#33D6FF`, amber `#FFB547`, white `#F6F4FF`; `TONE` deep `#151040`, indigo `#2A1E73`, raspberry `#C42A68`, pale `#FFE9A6`; `SWATCH` pale→dark amber (5 steps). Give liquids a meaning and keep it (e.g. violet = the volume being counted, pink = blood, cyan = water).

**Type.** Sora only, registered as `'Cair Head'` (weights 300–800): 800 for numbers and titles, 600–700 for pills/chips, 300 for soft lead-in lines. `txt(size, weight, color)` gives the style object.

**World and camera.** No global camera. The video is a list of **shots**, each on its own mesh background, swapped by sweeps every 5–10 s (`up` = flood, `down` = pour). Inside a shot use a subtle `Drift`; to "dive into" something, push with the shared `camera()` + `World`, then fade the next shot in (`Shot.style` opacity) while its content scales up from the target point. A "wait…" beat freezes the liquid: render the shot with a clamped time (`tf = Math.min(t, T)`), dim it and pop a glass pill.

**Kit (`src/styles/cair/kit.tsx`).**
- Tokens: `CAIR`/`K`, `TONE`, `SWATCH`, `FONT`, `SOFT` + `ps` (soft progress), `txt()`, `mix(c1, c2, q)` (solid colour blend), `tick(t, hz=20)` (counter time).
- Liquid: `Goo` (`id`, `blur`=16; full-frame filter), `Blob` (`x y r fill t seed opacity`; body + two orbiting satellites = a living edge), `Gloss` (highlight for a blob, `x y r`), `wave(x0, x1, level, bottom, t, amp, seed)` (sloshing surface path), `edgeLine`, `GlassRect` (`x y w h r`; frosted vessel + streak).
- Shapes: `galonPath(cx, y0)`, `kidneyPath(cx, cy, s, flip)` + `inKidney(x, y)` (scatter points inside), `tumblerPath(cx, top, bottom, wTop, wBot)`, `KidneyIcon`, chip icons `Dot`, `Crystal`, `Hex`, `Ring`, `hexPts()`.
- Glass UI: `Glass` (`style`, `radius`), `Chip` (`t at text color|icon size out`; pops with overshoot), `Headline` (`t items=[{at, text}] until top=200`; pill that swaps text on cue), `Abs` (`x y w o center`).
- Scenes: `MeshBg` (`kind` night/deep/flood/amber/aqua), `Shots` (`t shots`) with `Shot = {from, render(t), bg, sweep?, until?, style?(t)}` and `Sweep = {at, dur=0.85, dir, colors, seed}`; `SweepBand`/`sweepClip`/`sweepGeo` are what `Shots` uses. `Drift` (`t seed amt`).
- `Caption`: frosted glass pill at `top` 1570, Sora 600 50 px, the spoken word on a pink→violet liquid pill, unspoken words at 40 %.

**Captions.** `pagesFor(words, 4, 24)`; render `<Caption t={t} pages={PAGES} />` after `<Shots>`. Big glass cards may repeat the line (the question card did); the caption stays.

**Topic label.** For body/health stories a small line `ILUSTRASI · BUKAN SARAN MEDIS` under the headline on the beat where a viewer could self-diagnose; otherwise a glass pill `SAINS · FAKTA`.

**Sound.** `npm run style-sfx -- cair` → `drip`, `bloop`, `bubble`, `splash`, `wave`, `glass`, `swell`, `drain`, `whoosh`, `gulp`, `pour`, `pop` (`wave` on every sweep, `splash` on counter landings, `glass` on pills and freezes). Bed: 90 BPM Rhodes chords, sub bass, water-drop arpeggios, soft kick; dark filtered pad + slow drops when tense.

**Reference episode.** `references/examples/CAIR_Ginjal-180-Liter.tsx` (71 s, nine shots) uses the demo workspace's `makeCues().at` and `<EpisodeAudio>`; in the starter use `at()/endOf()` from `src/lib/words.ts`, Main.tsx audio and `audio-plan.json` `sfxCues`. Do NOT copy its `draftNoMusic` input prop (the starter has `--silent-draft`).

**Pitfalls.**
- Goo eats small radii: blobs under ~25 px vanish at `blur` 16. Use SOLID fills inside a goo group (gradients show seams between merged circles), draw `Gloss` outside it, and change a liquid's colour with `mix()`, never with opacity (the alpha threshold shrinks a faded blob). Every goo group is a full-frame blur: max two per frame, unique `id` per svg.
- Liquid in a vessel: clip AFTER the goo and make the `wave` wider than the vessel, or the threshold pulls the liquid off the walls; add the inflow column to the `clipPath` where drops or a stream enter.
- A stream only reads as liquid when drops overlap (spacing ≤ ~1.5 r, e.g. a drop every 0.03 s at 900 px/s); spaced drops look like dots.
- Flicker sources found by `flicker-scan` (51 frames): number counters changing digits every frame and an orbiting blob moving ~2 rad/frame (strobe). Fix: compute counters from `tick(t)`, cap orbits at ~2 laps/s with a smooth ramp, and draw a trail of ghost blobs spaced by speed (cap ~0.13 rad) so speed reads as a streak.
- Glass cards that reserve room for lines spoken later look like empty slabs: let each late line open its own height (`height: size * 1.06 * ps(...)`), so the card grows. Inline-block spans swallow trailing spaces (`Kalau180`): put `{' '}` between them.
- Never land on bare liquid or empty glass: the sweep band is only 640 px, every shot paints its own `MeshBg` (`Shots` does), and each shot must have content on its first revealed frame (fill vials/tubes on the beat before, start counters inside a card). Hide a vessel's liquid until the stream actually lands (no thin line at the bottom). The kit shows a caption page that starts before 0.15 s at full opacity, so frame 0 is designed.
- Keep streams and pipes out of the headline area (a stream behind a glass pill smears through its text): feed vessels from a glass tap below the title.
- `Shots` always sets a `clip-path` on every shot (`inset(0)` when idle) so `backdrop-filter` blurs the same before, during and after a sweep; keep that if you write your own layering.
- Chips stack in columns starting at x ≤ 690 (four chips fit inside x 960); flex-wrap rows only append, so earlier chips never jump.
- Health topics: no toilet imagery (show colour as glass vials/swatches), no medical claims beyond the script.
- **One blob is not a shot (buyer test v1.8).** A single drop on a dark field, an empty glass or a bar with nothing in it reads as a broken frame. Every shot needs one dominant liquid object covering roughly 40% of the safe area plus 2–3 supporting chips, labels or a vessel. Grow it from the previous shot's sweep instead of starting from nothing.

**Render cost / quality.** CAIR is one of the heavy looks in FULL: 1.3–2.0 s of Chrome CPU per frame on software GL (≈ 0.65–1.0 s wall per frame on a 2-core sandbox). Measured with a bisect on 60-frame ranges (`--gl=swangle`, 2 workers). The biggest cost is the **animated mesh background**: radial-gradient glows that move every frame and force a full-frame re-raster, about 0.65 s CPU/frame. Next comes **backdrop-filter glass**: the caption is glass on every frame, and cards/chips add more, about 0.33–0.44 s. The **goo filter** costs 0.06–0.16 s in FULL, but in LITE it becomes the main cost again (0.28 s on question/nephron). The blurred **60 px card shadow** costs about 0.21 s, and the idle `clip-path` about 0.09 s.

`renderQuality() === 'lite'` (input prop `quality`, or automatic on software GL with ≤ 4 threads) switches all of this inside the kit:
- `Goo` renders no filter, so attach it with `{...gooFilter(id)}`, which is `{}` in LITE. Blobs then just overlap, and a translucent `Blob` fill (`#rrggbbaa`) is drawn opaque with group opacity, so overlaps don't show.
- `MeshBg` glows are frozen on their own layer (`will-change: transform`), and `Drift` does nothing.
- `Glass`, `Chip` and the caption become tinted indigo panels with a border, an inset highlight and a hard 8–10 px offset shadow, with no backdrop blur.
- `Hex` loses its drop-shadow, and idle shots have no clip-path.

FULL is unchanged, pixel for pixel: 25/25 frames identical against the pre-LITE bundle.

| range (60 frames) | FULL CPU ms/frame | LITE CPU ms/frame | LITE wall ms/frame (12-core Mac under load) |
|---|---|---|---|
| tank + counter card | 1747 | 417 | 262 |
| kidneys, camera push | 1264 | 385 | 263 |
| sweep (two shots + band) | 2011 | 604 | 332 |
| nephron (goo ball, drops, chips) | 1594 | 380 | 224 |
| question (goo blobs, big card) | 1833 | 467 | 343 |
| reabsorption stream | 1576 | 332 | 191 |
| tumbler pour | 1489 | 349 | 188 |

LITE gives up these things:
- No gooey necks: blobs merging and streams of drops read as overlapping circles or beads, not one smooth liquid.
- No frosted blur behind glass: panels are tinted, so the content behind no longer shows through blurred.
- No slow glow drift and no shot drift.

It still reads as CAIR at phone size: liquid vessels, sloshing surfaces, glass panels, sweeps, the palette.

**Pitfalls (render cost).**
- Always attach goo with `{...gooFilter(id)}`, never a hard-coded `filter="url(#id)"`.
- Keep blob fills solid, or translucent as `#rrggbbaa` (LITE fades the group). Without goo, an `rgba()` fill shows the circle overlaps.
- Space stream drops at ≤ ~1.5 r so the LITE beads still read as a stream.
- Don't add your own full-screen animated gradients, blurs, `backdrop-filter` or big blurred shadows in a scene. Use `MeshBg`, `Glass` and `Chip`, which already switch.
- A whole-frame camera move (`World` push, dive) re-rasters everything on those frames. Keep pushes short (≤ 1 s).
- Sweeps are the most expensive frames (two shots + band). Don't stack sweeps back-to-back, and don't put a goo-heavy shot on both sides of one.

**HALUS (v1.16):** drift only, built into `<Shots>` (shot index = drift index). Put screen-locked parts of a shot (Headline pill, title card) in `Shot.overlay` — sweep-revealed, never drifting; Caption stays after Shots.

#### Landscape 16:9 (v1.11) — CAIR

Wide reference: `Look-CAIR-Wide`.

**Frame.** Draw each shot's svg at `width={W} height={H}` (1920×1080 from `useFrame()`). The `Goo` filter region, `Abs center` (0…W), `Shots`, `SweepBand` and `sweepClip` read the frame themselves. CAIR has no global camera, so nothing else moves.

**Grid — use the width, never a centred tower.**
- (a) Three columns: the dominant liquid object (goo mass / vessel, ≈ 520 px) in the left third (centre ≈ 470, 540) with its glass counter card on it; chips as a middle column at x ≈ 800 (4 chips fit y 340–720); a row of 3 tubes on the right (x 1220 / 1450 / 1680, 140×440, y 290–730).
- (b) Two columns: the glass title card centred in x 130–1030 at y ≈ 350 (`Abs x={130} w={900} style={{display:'flex', justifyContent:'center'}}`), the vessel on the right (tumbler cx 1420, y 150–800).

**Headline.** Default `top` is 64 in landscape (portrait 200), centred. New `left`/`right` props (px from the frame edges, default 64) centre it over one column, e.g. `left={110} right={960}`.

**Caption.** Without `top` → bottom-anchored (bottom 134 px, a wrapped page grows upward), Sora 48, max width 1400. Keep content above y ≈ 820.

**Sweeps.** They stay vertical (flood up / pour down). The band is 640·1080/W = 360 px in landscape (the same area as portrait's 640). Edge samples scale with W, so the wave length in px is unchanged, and there are 28 bubbles across. `sweepGeo(t, s, fr?)` and `sweepClip(t, s, fr?)` take an optional `{W, H}` (pass `useFrame()`; the default is portrait). Duration stays 0.8–0.85 s.

**LITE.** Unchanged logic. The wide LITE stills were checked (tinted panels, no goo), and the LITE portrait output is identical.

**Render cost.** Same pixel count. Full-quality 60-frame ranges measured equal: frames 0–59 took 4.2 s portrait vs 4.3 s wide, and the sweep range took 5.7–5.8 s vs 5.6–5.9 s.

**Gotchas.**
- Goo ids stay unique per svg.
- Vessels are 440–650 px tall in landscape (portrait 400–780). Numbers riding above a liquid level need about 60 px of headroom below the headline row (y ≥ 200).
- `Abs center` ignores `x`/`w` (it is kept for portrait compatibility). For a column, use `x` + `w` + flex centring.
- Leave the 110 px side margins for cards; the mesh background fills the rest.
