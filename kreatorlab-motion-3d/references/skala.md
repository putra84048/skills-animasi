# SKALA — 3D size comparisons, style 22 (light style on the core)

**In this package:** no kit. SKALA is built on the shared core in `starter/src/core` (studio, camera director, post
chain, materials, projector, the script clock `core/film/naskah.ts`, the creator's look `core/film/ciri.ts`) following
this reference and its pilot film, `references/skala-example.tsx` ("Rp1 triliun pecahan Rp100.000 kalau ditumpuk,
setinggi apa?", ±24 s on a planned read, 1080×1920 @ 60, QA gate PASS). Copy the example's structure (script → clock →
anchors → plan), never its subject, numbers, ladder, landmarks, script or timings — every one of those comes from the
buyer's script. `node SKILL_DIR/new-project.mjs <folder> --kit=skala` copies the starter alone. A light style: budget
one extra stills round compared with the director styles.

## Identity

The viral "seberapa besar … / kalau ditumpuk … / kalau dijajarkan …" format, told honestly in 3D: one subject grows
(or the camera pulls back) past a ladder of familiar references until the true size lands. Bright pearl studio, one
accent colour for the subject, neutral references, big numbers that count while the subject grows, a decade ruler
beside it. Every size on screen is a real, checked number; the feeling comes from the jump between references.

**Good topics:** money stacked or laid out (rupiah notes, coins), volumes (rice for a whole country, water a city
drinks per day), heights and lengths (towers, mountains, a whale, a ship, a rocket), counts made physical (people in a
stadium, phones sold), and what-if sizes ("kalau semua sampah plastik Jakarta sehari dikumpulkan…"). **Not for:** maps
and routes (Motion Graphics PETA), depth dives (PALUNG), charts of trends over time (Motion Graphics ANGKA).

## The script decides, not the example

The pilot shows how to build, not what to build. Whatever the buyer's script compares, build THAT:
- **The ladder is the script's.** Every reference the script names is a rung, in the script's order; how many rungs
  there are and how long each is held come from its sentences. Never add the pilot's person–house–Monas–tower to a
  script that names other things, never drop or swap a reference because the pilot has no model for it.
- **The subject, the numbers, the unit and the answer are the buyer's.** A script about rice, plastic waste, a whale or
  a queue of motorbikes gets its own subject model, its own counter (kilograms, litres, people, not rupiah) and its
  own end card. The move follows the script too: a stack that grows, a line laid out along the ground, a volume that
  fills, a camera that pulls back from a thing that stays — not always a tower growing upward.
- **A reference the pilot lacks is built:** simple generic massing in real metres from core geometry (boxes, cylinders,
  cones, capsules, a lathe profile), recognisable at 20 px by its silhouette and one accent material. Say once,
  plainly, that it is being built fresh so the first stills may need a correction.
- **Never bend the script to what exists:** no suggesting a "supported" comparison instead, no silent substitution of
  a landmark, no rounding a number toward a rung that is already modelled.
- **Only the grammar is fixed:** world scale on a log plan, one accent, honest sizes with their formula, the decade
  ruler, the script clock, the QA gate.
- A script that is not a size comparison (how a thing works, a story, a route on a map) belongs to another style.

## The script clock (no bare seconds)

Time in a SKALA film comes from the narration, through `voice()` in `src/core/film/naskah.ts`:
1. The script is one string in the scene file. `const S = voice(SCRIPT, vo.words, { duration: vo.duration })` with the
   recording's word times (`npm run vo -- public/audio/vo.mp3`), or `voice(SCRIPT, null)` for a planned read while
   there is no voice (a music-only film keeps the planned read and its captions).
2. Name the beats: `const T = { monas: S.at("Monas"), … }` — one anchor where the voice **names** each reference, one
   where it gives the answer. The phrase must be in the script exactly.
3. Key the plan from `T`: the subject is level with a reference **at** its anchor, holds while that sentence is read,
   and the growth toward the next rung ends at the next anchor (`from(prev, next)` in the pilot gives the hold at least
   40 % of the time between two anchors). "The voice names the reference on the hold" is then true by construction —
   never place narration on holds by typing seconds. Rises, labels, the end card, sound cues and the film length
   (`S.end` + a tail) are written from the same anchors; small offsets are fine, bare seconds are not.
4. Captions: `S.caps()`, in SKALA's restrained voice — one quiet line under the counter (Manrope 500, 38 px, no chip),
   said words in ink, the spoken word in the accent; it drops under the end card for the last sentence.
A sentence that leaves a reference less than ~2 s before the next one is named gives a hold under 0.8 s: ask for
(or write) a few more words on that rung rather than stretching time by hand.

## Facts first

1. Compute the number before any modelling, with the formula on screen at the end (the pilot's was `10 juta lembar ×
   tebal ±0,1 mm`). Use well-established figures; a disputed or rounded figure is said as "±" and written once in the
   end card. Never invent a size to make a beat land.
2. **Choosing the ladder** (when the script leaves it open; a script that names its references has already chosen):
   - Start from the answer and the unit: the first rung is something the viewer can hold or stand next to, the last
     is just below the answer (or just above it when the point is "not even …").
   - 3–5 rungs on a roughly logarithmic ladder, each about 5–20× the one before, no gap above 50×.
   - **Local and near the subject's own world:** things the buyer's audience has stood next to — the buyer's own
     reference first ("setinggi gedung kantorku", their city's landmark, their stadium), then Indonesian ones of the
     right scale (a becak, an angkot, a rumah tipe 36, a pohon kelapa, a minaret, a regional monument or bridge, a
     volcano), a world record only when the subject outgrows the country. Heights for a height, lengths for a length,
     volumes for a volume: do not measure a volume against a tower.
   - Every rung's size has a source in the fact sheet (official figure, operator or builder, encyclopaedia), written
     as "±" when sources disagree. The pilot used a person 1,7 m, a house ±8 m, Monas 132 m and the tallest building
     828 m for a 1 km stack — its ladder, not a default.
3. Real landmarks are drawn as simple generic massing (proportions and silhouette only, no facade, logo or trade
   dress); a private building or brand never appears by name. A real currency is stylised (colour + number, no
   portrait, emblem or security art).

## Acts: a vocabulary, not a template

The moves SKALA has; a film uses the ones its script calls for, each starting on the sentence that asks for it:
- **Unit** — the smallest honest unit close up, readable (one bundle, one coin, one grain), counter and ruler fade
  in, while the question is asked.
- **Growth** — the subject grows on a log curve while the framing follows; each reference **rises out of the floor**
  during the last part of the growth toward it (ease-out), so nothing looms in from the frame edge.
- **Hold** — subject level with the reference at the word that names it, the reference's label (name + size) pinned
  to its projected top, one label at a time, for as long as its sentence lasts.
- **Record** — when the script has one: the surprising rung (a world record, the city's tallest), then the subject
  keeps going past it.
- **Answer** — end card on the sentence that gives it: the size in one huge number, one comparison line in the
  script's words, the formula in small type.

## Technique (from the pilot)

- **World scale, not camera travel:** the camera stays at studio scale and the whole world is scaled by
  `s = U / framedMetres`, with `framedMetres` and the subject's size keyed as **log10** in one plan track
  (`keys`/`sample`). The studio, shadows, ambient occlusion and depth of field stay in their tuned range at 1 cm and at
  1 km alike. Landmarks are modelled in metres inside a group scaled by `s`.
- **Deriving the camera numbers** (do it for the buyer's subject; never copy the pilot's):
  - `U` = the world height the framed band should fill, and the camera distance follows from it: at fov `f` the frame
    shows `2·dist·tan(f/2)` units top to bottom, so pick `dist` so that `U` is about 60 % of that (leaving the counter
    above and the readout below). The pilot used U = 14, dist 36, fov 36.
  - `framedMetres` at a hold = the taller of subject and reference ÷ about 0.7, so its top sits under the counter
    with room for the label (the pilot used 1,7 → 2,5 · 8 → 11,5 · 132 → 178 · 828 → 1090).
    That rule fits a slender subject (a stack, a tower). The portrait frame is only about 0.94 × `framedMetres`
    wide, so a subject or reference that is as wide as it is tall (a cube of water, a drum, a truck, a ship) is
    framed by WIDTH instead: `framedMetres` = (subject width + gap + reference width) ÷ about 0.7, and the target-x
    share is the pair's centre ÷ `framedMetres` — otherwise the reference is cut off at the right edge.
  - target-x share = where the subject stands so the reference fits beside it: about 0.2 for a slender reference,
    up to 0.35 for a wide one (a house, a ship); for a line-up along the ground the plan keys a length instead.
  - Unit shot: target low and centred, elevation high enough to show the unit's top face (the pilot: 21–24°); while
    growing: target-y ≈ 0.47 U and a low elevation (6–9°) so tops line up honestly; azimuth drifts a few degrees in
    one direction across the whole film.
- **One plan track** carries time · log10(subject) · log10(framed) · target-x share · target-y share · azimuth ·
  elevation, and its times are anchors (The script clock): `[T.monas, …]` then `[from(T.monas, T.next), …, "hold"]`.
- **Sub-pixel subjects:** when the subject's true width falls under ~3 px (a 15 cm stack at 1 km), fade in a marker
  (`MeshBasicMaterial`, accent colour, `toneMapped: false`, on `FX_LAYER`) at 3 px wide plus a dot on top, and label it
  as what it is ("tumpukan uang · lebarnya cuma 15 cm"). Never pass the marker off as the real width.
- **Decade ruler** (the style's signature): ticks at 1 cm, 10 cm, 1 m, 10 m, 100 m, 1 km projected from real heights
  beside the subject, fading near the floor, under the counter and around the subject's own label.
- **Counter:** the honest quantity behind the size (rupiah, sheets, litres, people), `toLocaleString("id-ID")`,
  tabular figures, accent colour; the size readout under the stage (the measured quantity in caps + its value).
- **Rungs close in size** (a volume ladder: 19 → 200 → 1.000 litres is only 2–3× in height): the pilot leaves every
  reference standing because the next one is 10× bigger and far away; here the old one would stand inside or in front
  of the next. Sink each reference back into the floor before the next one rises (its label leaves with it), and
  anchor a wide subject by its corner so it grows away from the references, never over them. The pilot's rise scales
  height only, so a wide reference appears as a full-width disc in one frame (the QA scan flags it as LONCAT): scale
  its footprint in with the rise too.
- **References:** neutral, matte, recognisable at 20 px — an architectural scale figure for a person, plain massing for
  a building, a landmark's silhouette with one accent material. Each sits on the floor at real metres, slightly behind
  the subject (z < 0) so it never crosses the camera.
- **The creator's look (ciri):** the accent (subject, numbers, spoken word) and its studio tint read the seed in
  `src/ciri.json` through `core/film/ciri.ts` (`SKINS` in the pilot; seed 0 = the house red on rosy pearl). Every buyer
  has their own seed — never set it to 0 or copy another project's; a brand colour pinned there (`"aksen": "#1d8a5a"`,
  deep enough to read as type on pearl) wins. A subject whose real colour is the point keeps it; numbers and tint follow.
- **Sound** (shared engine, production-kit.md › Sound; the example declares it with `useSoundPlan`): every cue from
  the plan's anchors — a whoosh on every rise, a pop on each label, a riser while the subject passes the record, a low
  impact on the answer card; a soft pad that ducks under the voice.

## Checks

- Stills at the unit, every anchor in `T` (the hold) and a moment after it, every rise mid-way and the end card
  (`npm run stills -- out/skala 1s,…`): the subject level with the reference in the frame where the caption names it,
  no reference looming from an edge, labels, ruler and caption line apart, counter and readout inside the safe area.
- `node scripts/qa-scene.mjs --comp=<Name>Preview` before the preview; the pilot passed with no hard cuts (`--cuts`
  empty — SKALA is one continuous move).
- Read every number on screen against the fact sheet once more before rendering the final.

## Avoid

Linear zooms (the middle references flash by — always log), references the audience does not know, a ladder with
gaps above 50×, more than one label at a time, a marker without its label, a counter that disagrees with the size
readout, a reference that only appears for under 0.8 s, bare seconds anywhere in a scene file, and the pilot's
subject, numbers, ladder, landmarks, script or timings in a buyer's film.

## Variasi

The full loop, every film (SKILL.md › Variety):
1. **Before planning:** `node SKILL_DIR/scripts/variasi.mjs lihat skala` — the last SKALA films on this computer and
   what to avoid.
2. **Plan** so the film differs from **each of the last three** in at least 3 keys, and give it its own `elemen`. The
   keys for SKALA:
   - **dunia** = the studio look and the ladder family — never the subject or the topic (a new subject against the
     same person–house–monument–tower in the same pearl studio is the same dunia): "mutiara + bangunan",
     "pasir + kendaraan", "abu sejuk + alam" (pohon–bukit–gunung), "mutiara + hewan".
   - **tata** = the move: grows upward, laid out left → right, fills a volume, camera pulls back from a fixed thing.
   - **waktu** = the key light: high and soft, low from the left, low from the right (`keyAz`, `keyEl`).
   - **cuaca** = the studio's air: clean pearl, a soft haze toward the back, a darker floor with a pool of light.
   - **palet** = the references' neutrals and their one accent material each (not the ciri accent, the creator's).
   - **kamera** = azimuth drift direction and the elevation range, where the subject stands (left or right third).
   - **elemen** = one thing built only for this film: the buyer's own reference, a rung nobody has modelled, a way of
     showing the unit.
   Write each key as one or two plain words — the check compares them literally, so the same studio or ladder family
   must be spelled the same every time.
3. **Check:** `variasi.mjs cek skala '{"judul":"…","dunia":"…","tata":"…","waktu":"…","cuaca":"…","palet":"…","kamera":"…","elemen":"…"}'`
   — exit 3 = too similar: change what it names, then check again.
4. **After delivery:** `variasi.mjs catat skala '<the same json>'`.
A series or a Preset Kreator that fixes the studio passes `"seri"` as SKILL.md says.

## Landscape 16:9 (only when the buyer asks)

Follow [production-kit.md › Landscape](production-kit.md). Lay the references out side by side across the width (the
subject left, the ladder to the right), keep U the same share of the frame height, the ruler on the left margin and
the counter top-left instead of centred.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠