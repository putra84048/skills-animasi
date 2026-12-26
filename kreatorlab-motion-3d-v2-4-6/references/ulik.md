# ULIK — everyday tech opened up in one continuous take, style 23 (light style on the core)

**In this package:** no kit. ULIK is built on the shared core in `starter/src/core` (studio light, camera director, post
chain, projector, the script clock `core/film/naskah.ts`, the creator's look `core/film/ciri.ts`) following this
reference and its two pilot films (QA gate PASS, 1080×1920 @ 60):
- `references/ulik-example.tsx` — "Termos kok bisa tahan panas?" (±22 s, no recording: a planned read): the basics on
  a cylinder, and the script clock without a voice (`voice(SCRIPT, null)`).
- `references/ulik-helm-example.tsx` — "Helm kok ada busa tebalnya?" (60,6 s, on a recorded voice's word times): a
  dome cut open with a face opening, a comparison rig that arrives mid-take, a dressed set, a damage zone on the
  section, a chart card, one sourced number card. Its **structure** covers most topics: start from the structure.

Copy an example's structure (script → clock → anchors → rig, events, overlay, sound), never its subject, numbers, set,
acts, script or timings — every one of those comes from the buyer's script.
`node SKILL_DIR/new-project.mjs <folder> --kit=ulik` copies the starter plus ULIK's fonts (Plus Jakarta Sans 500/700/800,
JetBrains Mono, both OFL) into `public/fonts/`. A light style: budget one extra stills round compared with the director
styles.

## Identity

The "ngulik" explainer: a question everyone has about a thing they use every day ("kok bisa…", "kenapa…", "A vs B, beda
di mana?"), answered by **going inside the thing** — one camera that never cuts, flying from the everyday situation into
the object, which opens on the line that says so. Semi-realistic, warm, lived-in 3D (the place where the viewer really
meets the thing: a kitchen counter, a bedroom with a split AC, a garage, a street, a warung), shallow depth of field,
real materials. On top: a header that re-titles every beat, word captions with the spoken word highlighted, accent
label pills pinned to parts, ILUSTRASI / source / speed tags, number cards and a summary card. Honest numbers with
their source on screen; every exaggeration says so.

**Good topics:** how a familiar object works or why it behaves that way (termos, AC inverter vs biasa, rice cooker,
helm, ban tubeless, kabel arde, kamera HP, powerbank, galon, setrika uap), A-vs-B buying questions ("layar 60 Hz vs
120 Hz", "kabel 2 inti vs 3 inti"), myth checks with a body or material cut open ("odol buat luka bakar?"), and a
spec explained in place ("1 PK itu berapa ampere?"). **Not for:** a whole building or site being built (BEDAH /
BUILDFORGE), a count of parts in an exploded loop (BONGKAR), a premium product ad (PRECISION), a story with characters
and a twist (CERDIK), size comparisons (SKALA), charts and pure data (Motion Graphics).

How ULIK differs from INNERWORKS: INNERWORKS is a bright studio miniature of a machine running; ULIK stays in the
real place where the viewer meets the thing, uses the social-video overlay grammar (header per beat, word captions,
tags, cards) and ends on a practical verdict.

## The script decides, not the example

The two pilots show how to build, not what to build. Whatever the buyer's script is about, build THAT:
- **The beats are the script's sentences.** Read the script, group its sentences into beats, and give each beat the
  move it calls for. How many acts there are, their order and their length come from the script — a film may have no
  comparison, two openings, a mechanism before the cut, or no summary card. Never pad a script to fill the pilots' acts,
  never drop or reorder a sentence because the pilots have no slot for it.
- **The object, the set, the numbers and the labels are the buyer's.** A script about a rice cooker is not the termos
  with new captions; a helmet film for another buyer is not the pilot's helmet, terrace, drop test or 275 g card.
- **A shape the pilots lack is built** with the techniques below (turned profiles, layered blocks, casings that slide,
  lids that lift, a zoom to a grid); what none of them covers is built from core geometry. Say once, plainly, that
  this object is being built fresh so the first stills may need a correction, and budget one extra stills round.
- **Never bend the script to what exists:** no suggesting a "supported" object instead, no swapping the buyer's place
  for a pilot's kitchen or terrace, no silent substitution. A thing the script names is on screen: built simply, or
  staged honestly (see Technique › Props) — never left out.
- **Only the grammar is fixed:** one continuous take, the object opened on the line that says so, the overlay skin in
  the creator's ciri, the script clock, facts with sources, the QA gate.
- A script that is not about a thing being opened (a size comparison, a story with characters, a whole site being
  built) belongs to another style — choose that style, do not stretch this one.

## The script clock (no bare seconds)

Time in a ULIK film comes from the narration, through `voice()` in `src/core/film/naskah.ts`:
1. The script is one string in the scene file, exactly as it is read. `const S = voice(SCRIPT, vo.words, { duration:
   vo.duration })` with the recording's word times (`npm run vo -- public/audio/vo.mp3` → `vo.timing.json`), or
   `voice(SCRIPT, null)` for a planned read while there is no voice yet (music/SFX-only films keep the planned read:
   the caption text is the script).
2. Name every beat once: `const T = { cut: S.at("Kita belah"), wall: S.at("Dindingnya"), … }` — the phrase must be in
   the script exactly; `S.at` gives the second its first word is spoken.
3. Write **everything** from `T`: rig keys (`[T.cut + 0.3, …]`), the seam and the peel, every label, pill, arrow, card
   and tag window, header beats, sound cues, music changes, and the film length (`S.end` + a short tail). A small
   offset from an anchor is fine (`T.wall + 0.5`); a bare second (`10.7`) is not. Durations of a move (a 0.85 s peel,
   a 0.3 s fade) are not times and stay as they are.
4. Captions are `S.caps()` (2–4 words, broken at punctuation, each word with its own time); they keep the script's
   words even when the transcriber spells them differently.
Re-recording, a different reading speed or an edited sentence then moves the whole film with it: change the script,
re-render the stills at the anchors, done. Never retime a film by typing seconds, and never take a pilot's offsets as
the buyer's: they follow from the buyer's sentences and what each one needs to show.

## Facts first

1. Every number on screen has a source tag under it (`harga resmi · dicek 12 Mei 2026`, `buku manual`, `uji lab, 2021`) or is
   tagged **ILUSTRASI** / "angka contoh". Prices carry the date they were checked. Disputed figures get "±".
2. Exaggerated geometry (a wall drawn twice as thick, a pixel grid you can count) carries a short tag that says what
   was changed ("tebal dinding diperbesar"). Time-lapsed or slowed motion carries DIPERCEPAT / GERAK LAMBAT.
3. Brands and real products: generic shapes and colours only (no logo, trade dress or packaging). A named product is
   said in the VO and written in a card, never painted onto the model.

## Acts: a vocabulary, not a template

These are the moves ULIK has; a film uses the ones its script calls for, in the script's order, each starting on the
sentence that asks for it (the termos pilot happens to use all six once; the helmet pilot repeats some and adds a test):
- **Hook** — the situation in its place, close on the detail that raises the question, then ease back to show the
  things the question is about; title = the question with one accent keyword; a pill on each subject as it is named.
- **Proof / comparison** — A vs B side by side with a number card above each, counting while a DIPERCEPAT clock runs
  (or a split screen, a meter, a price card, a test rig). ILUSTRASI + source tag. Only when the script compares.
- **The opening line** (whatever the script says: "Kita belah", "Kita bongkar, yuk", "Coba kita intip dalamnya") — the
  camera pushes to the object; a thin light seam runs down it, then it opens (≈ 1 s) and the inside is a clean section.
  The opening fits the object: a wedge peeled away, a layered block lifted out (skin, wall, soil), a lid lifted, a
  casing slid off, or a zoom down to a sensor or a pixel grid.
- **Inside** — the camera settles square-on to the cut face; one part named per sentence with a pill and a
  horizontal leader to its own height, on the word that names it; the header re-titles on each sentence.
- **Mechanism** — what happens, drawn on the cut: heat / current / water as glowing arrows (straight = conduction,
  wavy = radiation, dashed = flow), a ✕ chip where it stops, a reflected arrow where it bounces. Arrows follow the
  physics: never an arrow through a part the script says blocks it.
- **Verdict** — the camera pulls back to the whole opened object; a dark summary card with a mono kicker, 2–4 checked
  lines (bold lead word + plain reason, taken from the script's own conclusions) and a one-line source; captions finish
  the last sentence.

### Variants of the acts

- **Two-option hook:** when the topic is a habit or a myth, ask it as a choice in the title ("Diolesin odol: *nolong*,
  atau makin parah?") and let the film answer one side; the verdict card then starts with the answer in one bold line.
- **A person in the situation:** myths and habits read faster with someone in the hook (a leg beside the motorbike, a
  hand holding the charger). Build only the part the camera sees, as smooth turned or capsule forms with one skin
  tone and plain clothes — never a face, never box limbs — and keep it in the hook and the verdict, out of the section.
- **Body and material sections** (skin, a wall, a tyre, a cable): a layered block lifts out and its layers are named
  like any other section; heat, water or current enter from the surface as arrows and stop where the narration says.
- **Action verdict** for safety and health topics: the summary card lists what to do, each line led by a bold step
  word (**Langsung:** … **Lalu:** … **Jangan:** … **Ke dokter kalau:** …), with the source line under it and a grey
  tag "info umum, bukan nasihat medis" up for the whole film. Numbers there (temperatures, minutes) need a named source.
- **A-vs-B buying question:** both products stand in the hook with a price card each (dated source), the cut shows
  the one part that differs, and the verdict says who should pick which — never "the best".
- **Closing line:** end on the buyer's own sign-off or question (Preset Kreator `penutup`), spoken over the summary
  card; without a preset, end on the verdict — never invent a catchphrase and never borrow another channel's.

## Overlay grammar (1080 × 1920 layout, TikTok-safe)

- **Header** (left 64, top 250, width ≤ 860): JetBrains Mono 700 24 px kicker in caps, letter-spaced, 74 % white
  (what this beat is about, in the film's own words); under it the title in Plus Jakarta Sans 800, 64 px, white, with
  exactly one `*keyword*` in the accent. A new title on every beat: rises 22 px and fades in over 0.3 s. A warm
  dark gradient (top 0–640 px) keeps it readable over any set.
- **Tags row** (top 470): speed chip (DIPERCEPAT #E4532C with a running `hh:mm JAM` clock; GERAK LAMBAT #2F7BE8),
  ILUSTRASI (accent chip, dark text), and grey source/notes chips in mono 19 px.
- **Captions** (top 1330, inside left 90 / right 160): `S.caps()` chunks (2–4 words), Plus Jakarta Sans 700 52 px on a
  dark chip; each word lights at its own time — the spoken word marked in the ciri's style (house: an accent block with
  dark text), said words white, coming words 50 %. Words never break inside (each word is an inline block).
- **Label pills**: mono 700 21 px caps, dark text on the accent, a white 3 px leader to an accent dot with a white ring
  on the projected 3D anchor. On a cut face: pills in a left column, each leader horizontal at its anchor's own height,
  at least ~0.5 world units apart vertically, never more than four at once. When the parts sit at the same height
  (a plate, the button in its middle, the magnet under it), give each pill its own height in the column (about a
  pill and a half apart) and let the leader run level, then bend to the anchor — the pilots' leaders are level only
  because their layers are stacked.
- **Number cards**: dark card (the ciri's card tone, alpha 0.84), mono kicker in the accent, the value in Plus Jakarta
  Sans 800 70 px with tabular figures, a mono sub-line (unit, start value, source). Anchored to the object they measure.
- **Summary card**: same dark card at the header's place (the header hides), accent mono kicker, ✓ lines appearing one
  by one 0.35 s apart, source line in mono 17 px.
- Keep important text between y 240 and 1500 and 140 px clear on the right (platform buttons).

**The creator's look (ciri).** The skin reads the seed in `src/ciri.json` through `core/film/ciri.ts` (top of either
pilot): accent (house: yellow #FFCB3D), card tone, pill corner, how the spoken word is marked. Seed 0 = the pilots'
house look; every buyer has their own seed from `new-project.mjs` — never set it to 0 or copy another project's. A
preset's brand colour or habit is pinned there (`{"seed": 48210577, "aksen": "#12B886", "teks": "garis"}`) and wins.

## Technique (from the pilot)

- **One camera, no cuts:** a single `keys()` rig (tx, ty, tz, az, el, dist, fov) whose key times are anchors
  (`[T.cut + 0.3, …]`, see The script clock); `"hold"` keys on the beats the viewer must read. Run the QA gate with
  `--cuts=` empty — ULIK has no planned cuts.
- **Scale:** 1 unit = 2 cm for hand-held things (counter top at y = 0), so the core studio light, shadow box and depth of
  field stay in their tuned range; pass `shadow` bounds and `shadowMap={2048}` to `Studio`, `plinth={false}`, and build
  the set yourself (counter box with a wood canvas texture, tiled back wall, a side wall for orbits, 2–4 soft background
  props). Warm grade: `Post hd={{ split: warm, contrast: 0.3, rim }}`, two extra warm directional fills, exposure ≈ 1.
- **Cutaway of a turned object:** every part is a set of rings (rIn, rOut, y0, y1) built as `LatheGeometry` surfaces over
  one shared window `[p0, p0 + pl]`; the wedge width `w(t)` grows 0 → ≈110° with `ease.inOut` over ≈0.85 s, so the
  whole object opens as one. Each ring gets two caps (a unit `PlaneGeometry` scaled to the ring and rotated to the
  window edges). Rebuild the lathe only when `w` changes (`useMemo([p0, pl])`, dispose the old ones).
- **Cap materials are flat, non-metal colours.** A metallic face seen square-on mirrors the room and goes dark: cut
  steel is light grey `rough 0.55, metal 0`, a reflective layer is near-white with a little emissive, an empty gap
  (vacuum, air) is a dark `capOnly` panel so it reads as "nothing here". The inside face of a painted shell is bare
  metal, never the paint colour.
- **Exaggerate thin layers** about 2× so each is ≥ 10 px in the final, and tag it ("tebal dinding diperbesar").
- **Face the cut:** the left cut face's normal points at azimuth `CUT_DIR − W/2 + 90`; after the peel, orbit to that
  azimuth minus 8–16° (a little perspective so the section reads as 3D) and target a point on the face about 60 % of the
  radius out, so the layers sit centre-left and the labels have the left column. **Pick the face whose outer skin lands
  on the left of the screen** (radial direction · camera right < 0): the labels then sit in the left column; the right
  column is under the platform buttons. A large object (a helmet ≈ 14 units) needs the camera ~35 units out and 20–30°
  off the face normal, so the whole section and some of the painted outside show — too close and the cut reads as an
  abstract dark arch.
- **Shapes that are not a cylinder** (helmet, wok, rice-cooker pot, galon shoulder, bowl): a layer is the region between
  two concentric profiles (arcs for a dome: points `(r·sin θ, r·cos θ)`), turned with `LatheGeometry` over the cut window
  — outer profile ordered bottom → top so its normals point out, inner top → bottom, plus a rim strip on each open edge.
  The cap is a `ShapeGeometry` of the layer's section in the meridian plane (x = radial, y = up), inside a group rotated
  to the face's φ with the mesh turned `−π/2` about y. An oval object is the turned one scaled on x.
- **Openings** (a helmet's face, a spout, a handle slot): split each layer into pieces whose angle ranges are intersected
  with the cut window; an opening edge gets a dark trim cap (the rubber edge), a cut edge the section colour. Put the
  wedge on a side that does not cross a visor or other separate part.
- **Damage and change on a section** (foam crushed, rust, scale, a worn layer): a coloured region drawn just in front of
  the cap (φ + 0.25°) with its own opacity; on a dark layer it must contrast (orange on black foam), never darker black.
- **Free band:** between the header block (ends ≈ 520) and the captions (≈ 1330) only ~800 px are free. Choose the
  label and arrow heights in world units so they project inside it: project a few candidate points with the section
  shot and read their y (the termos pilot used dist 17, target y 6 → world y 4.4–8.0; another object needs its own).
- **The seam:** a 0.05-wide unlit plane in the accent (`toneMapped: false`, `FX_LAYER`) grows top → bottom on the front just
  before the peel, then rides both cut edges and fades out.
- **Steam, dust, sparks:** sprites on `FX_LAYER`, a pure function of time (period, phase per puff), with an intensity
  you can key (the mug's steam fades as it cools).
- **Overlay projection:** `projector(shot, Lay.w, Lay.h)` with exactly the drawn shot; points on a cut face come from
  `(x + r·sin φ, y, z + r·cos φ)` at the face's angle φ.
- **Fonts:** load the four OFL faces with `FontFace` + `delayRender` (see the example) — never Google Fonts at render
  time.
- **A comparison rig mid-take** (two helmets dropped on anvils, two cups, two cables): it arrives during a camera
  flight — bases rise out of the floor, the objects come down from above — and leaves the same way. Never mount it in a
  single frame: the QA video scan flags the pop. Its pills sit on the objects' bodies when there is no room above them;
  its meters (a bar per object, no invented numbers) go above them, tagged ILUSTRASI, with GERAK LAMBAT when slowed.
- **"Longer, softer" explained:** a small chart card drawn in SVG (a tall narrow spike vs. a low wide curve over "waktu
  →") says more than a number when no honest number exists for the beat.
- **Dress the set as the place the script happens in** — the buyer's place, read off the script and the object, never
  a pilot's kitchen or terrace re-used. Principles:
  - *Surfaces are never one flat colour:* each wall and floor gets a material with a little wear and one quiet
    secondary element at its base or edge (a tile or wood band, a skirting, a painted dado, a shelf line). Small,
    low-contrast motifs: a loud pattern takes over the background.
  - *One source of depth and warm light:* a window, an open door, a shop front, a lamp — something that says what is
    beyond the wall and motivates the key light.
  - *2–4 props that belong to this place and this owner,* placed **beside** the subject, never behind the header or
    the caption chip, none of them more saturated than the subject.
  - *Different every film:* e.g. a boarding-house room (bed edge, wall fan, plastic drawer, extension lead), a
    workshop (pegboard, vice, oil cans, a calendar from a parts shop), a warung counter (jar rack, hanging sachets, a
    scale), a bathroom (tiled wall, dipper and tub, a mirror shelf), a car cabin, a school desk, a rice-field hut.
    Take the list from the script's place, not from here.
  - Check the hook stills and the section stills for it: the section shots look the other way and see a different part
    of the room.
- **Test rigs and stand-ins:** a rig reads as a machine when it has its mechanics (a frame or rails, a moving carriage,
  a base, one hazard marking), and a stand-in reads as what it stands for (a test headform is a head with brow, nose
  and chin, not a ball on a stick; a hand is a hand). Keep the face of a stand-in toward the camera. The rig is the one
  the script's test needs — a drop, a pour, a load, a timer — not the pilot's drop tower.
- **Props — everything the script names is on screen:** lathe and sphere forms read as real objects (kettles, cups,
  pots, canisters). Soft things (gloves, bags, cloth, a towel, a cable) read as crude blocks when made from plain boxes:
  build them simply but properly — rounded boxes and capsules with a slight sag, a draped plane with a few folds, a
  tube along a curve — or stage them honestly (folded on the shelf, hanging on a hook, half out of frame) and tag an
  obviously simplified one. Never drop a thing the script names because it is hard to model, and never swap it for
  something easier. Keep stretched-sphere foliage out of the background of a close section shot.
- **Captions:** `S.caps()` from the script clock. With a recording, `voice()` aligns the script to the transcriber's
  words (it may spell them differently: "gak" for "nggak", "30 cm" for "tiga puluh senti"); the caption keeps the script.

## Sound

The shared engine ([production-kit.md › Sound](production-kit.md)); both examples declare their plan with
`useSoundPlan`, every cue written from the same anchors and event windows the picture uses (never a bare second):
- `...cameraSounds(RIG, SECONDS)` for the flights; a `pop` for every pill and label, `click` for small chips, `slide`
  for a card, `tick` per step of the DIPERCEPAT clock, `blade` on the seam + `whoosh-fast` on the peel, `impact-hard` /
  `impact-soft` on a comparison's hits, `ding` when the sourced number lands, `thump` under the summary card + a
  `click` per line.
- Music follows the beats: hook `penasaran` (or `hangat` in a home), the test `tegang`, the cut `kagum`, the verdict
  `hangat`; `place` = the set (`dapur`, `teras`, `jalan`…).
- The one or two hits that carry the film may name an ElevenLabs effect with `prompt` (the helmet example does, for its
  two impacts); `render:final --sound` uses it when it is in the library, the synthesised one otherwise.

## Checks

- Stills at every anchor in `T` plus a moment after it (the seam, the opened cut, every label, the mechanism, the
  summary; `npm run stills -- out/ulik 0.5s,…`): header, tags, pills, arrows and captions never overlap; every pill's
  dot sits on its part; cut faces are lit (not mirror-dark); each label appears on the word that names it.
- Read the script against the stills once: every sentence has its picture, nothing the script names is missing, and
  nothing on screen comes from a pilot instead of the script.
- `node scripts/qa-scene.mjs --comp=<Name>Preview --cuts=` before the final (tag the main objects with `<Solid>`); a
  CHECK where something enters the frame is a pop to fix (animate it in), not an "ok".
- Read every number and source tag against the fact sheet once more before the final.

## Avoid

Hard cuts between shots (the take is the style), metallic cut faces, a red or painted gap, labels stacked closer than
their pill height, a second accent keyword in the title, captions longer than two lines, arrows that contradict the
narration, an unlabelled exaggeration, bare seconds anywhere in a scene file, a pilot's subject, numbers, set, acts,
script or timings in a buyer's film, and copying another channel's mascot, catchphrase, caption skin, set or timings.

## Variasi

The full loop, every film (SKILL.md › Variety):
1. **Before planning:** `node SKILL_DIR/scripts/variasi.mjs lihat ulik` — the last ULIK films on this computer and what
   to avoid.
2. **Plan** so the film differs from **each of the last three** in at least 3 keys, and give it its own `elemen`. The
   keys for ULIK:
   - **dunia** = the PLACE and its set — never the object or the topic (a new topic in the same kitchen is the same
     dunia): "dapur", "bengkel", "kamar kos", "warung", "kamar mandi", "kabin mobil".
   - **tata** = how the subjects are staged: one object alone, A vs B side by side, a test rig, before/after, in a hand.
   - **waktu** = the light: golden hour, night with a lamp, overcast daylight, morning through a window.
   - **cuaca** = what the place feels like outside the window or in the air: rain on the glass, clear, hazy, steam.
   - **palet** = the set's main colours and the object's own (not the ciri accent, which stays the creator's).
   - **kamera** = the opening and the way into the cut: orbit left or right, push-in, crane-down, rise from the detail.
   - **elemen** = one thing built only for this film: the script's test rig, a particular prop of this owner, a view.
   Write each key as one or two plain words — the check compares them literally, so the same place or light must be
   spelled the same every time. The opening type (wedge, lifted block, slid casing, zoom to a grid) follows the object
   and is not a variety key.
3. **Check:** `variasi.mjs cek ulik '{"judul":"…","dunia":"…","tata":"…","waktu":"…","cuaca":"…","palet":"…","kamera":"…","elemen":"…"}'`
   — exit 3 = too similar: change what it names, then check again.
4. **After delivery:** `variasi.mjs catat ulik '<the same json>'`.
A series or a Preset Kreator that fixes the set passes `"seri"` as SKILL.md says. A buyer's set is never a pilot's set:
when the script happens in a kitchen or on a terrace, it is another one (layout, materials, props, light).

## Landscape 16:9 (only when the buyer asks)

Follow [production-kit.md › Landscape](production-kit.md). Header top-left at top 50, tags at 230, captions at 860;
the cut face sits centre-right with the label column on the left third; the comparison spreads across the width.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠