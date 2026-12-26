# INFRASTRUKTUR — big built things explained on site, at metre scale, style 24

**In this package:** the INFRASTRUKTUR kit in `kits/infrastruktur/` ([KIT.md](../kits/infrastruktur/KIT.md)), added to a
starter project by `node SKILL_DIR/new-project.mjs <folder> --kit=infrastruktur` (code into `src/kits/infrastruktur/`,
the four OFL fonts into `public/fonts/`, the example films registered in `src/Root.tsx`):
- **The script clock** (`skin.tsx › voice`): the narration text + the recording's word times (or a planned read) →
  `at("a phrase")` anchors. Every camera key, event, label and sound cue of a film is written from those anchors, so the
  film follows the buyer's script and reading speed.
- **The creator's own look** (`ciri.ts`): a per-computer seed (made by `new-project.mjs`) sets accent, card tone,
  marker, caption style, corners and vehicle colours, so two buyers' films of the same topic do not look alike, while
  one buyer's films stay recognisably theirs; a Preset Kreator pins knobs in `ciri.json`. KIT.md › Ciri and variety.
- **The skin** (`skin.tsx`): header per beat, tags, chips with leaders, dimension lines, arrows, number card, summary
  card, word captions.
- **The place** (`outdoor.tsx`, `site.tsx`): sky / sun / haze, section materials, land (rice fields, grass, city),
  layered ground, trees, a village, city blocks, water, hills and a volcano.
- **Scale** (`kendaraan.tsx`): truck, car, person.
- **Four structures with a film each** (QA gate PASS, 1080×1920 @ 60):

  | Structure | Example film | What it proves |
  |---|---|---|
  | `struktur/tol.tsx` toll road | `example/Tol.tsx` "Jalan tol kok nggak ambles?" (43.5 s, **narrated**) | tracking a truck to the cut, the ground block sinking, layers with brackets, a load wedge, a lifted slab panel |
  | `struktur/rel.tsx` railway | `example/Rel.tsx` "Rel kereta kok ada celahnya?" (27.5 s) | a train, a close detail (rail joint), heat growth with a number card, a failure scenario, a part slid off |
  | `struktur/menara.tsx` lattice tower | `example/Menara.tsx` "Menara listrik kok nggak roboh?" (27.6 s) | a tall subject in portrait, a line of towers, a comparison card, the ground cut under the legs, foundations in section |
  | `struktur/jembatan.tsx` girder bridge | `example/Jembatan.tsx` "Gelagar jembatan kok cuma numpang?" (27.4 s) | water, a city backdrop, the underside of a deck, a lifted span, a small part in section |

**The script decides, not the kit.** The four structures show how to build; they are not a menu. Build what the
buyer's script is about: start from `Tol.tsx` for the film's structure, reuse a structure file only when the script
really is about that thing, and otherwise write a new `struktur/<name>.tsx` (dam, tunnel, commuter train and its
overhead line, runway, breakwater, water tower…). Never bend a script to fit an existing structure, never propose a
"supported" topic instead, never force a ground cut or a lifted piece the script does not call for (KIT.md › The
script decides). Copy an example's
structure, never its subject, numbers, set or timings. Budget one extra stills round compared with the director styles.

## Identity

The site visit you cannot make in real life: a question about something huge that everyone passes every day ("jalan tol
kok nggak ambles?", "kenapa rel ada celahnya?", "menara segini tinggi kok nggak roboh?"), answered **where it stands** —
a drone finds the place, comes down to what loads the structure, the ground or the structure is **cut open in front of
you**, each layer or member is named with its real dimension, the forces are drawn on the section, one construction
detail is lifted out, and a card sums it up. A clean daylight diorama of Indonesia (rice fields, a village, hills, a
volcano on the horizon), real proportions at 1 unit = 1 m, people-scale things for size (cars, trucks, a train, a
person). Overlay skin: dark cards, **one accent colour**, label chips carrying the accent, technical dimension
lines, a marker on every anchor, word captions with the spoken word in the accent. The house look is slate + orange +
diamond; each creator's project has its own (`ciri.ts`) — build with the project's look, never restyle it to the examples.

**Good topics:** roads and toll roads (pavement layers, superelevation, expansion joints), railways (ballast, sleepers,
rail gaps, switches, catenary), bridges and viaducts (girders, bearings, piers, cables), towers and pylons (lattice,
foundations, guy wires), dams, embankments and retaining walls, tunnels, drainage and culverts, ports and breakwaters,
runways, transmission lines, water towers, foundations and piles of large structures. **Not for:** an everyday object
on a table (ULIK), an exploded count of an object's parts (BONGKAR), a small house built step by step by a worker
(BEDAH), a machine running in a studio (INNERWORKS), pure size comparisons (SKALA), a staged construction time-lapse
of one landmark (BUILDFORGE / TIMEFORGE), charts and pure data (Motion Graphics).

How it differs from ULIK: ULIK stays at a table and opens a hand-held thing in one unbroken take at 1 unit = 2 cm,
warm and close, yellow accent. INFRASTRUKTUR is outdoors at 1 unit = 1 m, starts from the air, cuts the ground, speaks
in dimensions and loads, slate and orange.

## Facts first

1. Every number on screen comes from a named source (a design manual, a standard, an operator's published figure, a
   test) and the source is on screen: a mono line in the card or a grey tag. Typical values vary by project: write
   "±", say "tebal contoh", and add a tag such as "tiap ruas beda".
2. A simplified mechanism carries a tag that says so ("arah sebaran disederhanakan"); exaggerated geometry says what
   was enlarged ("ukuran batang diperbesar"); **ILUSTRASI** stays up from the first drawn annotation to the end.
3. A named real structure: generic shapes, no logos, no operator branding; names and dates go in a card or chip, and
   only when a source gives them. An unnamed "ruas luar kota" needs no claim at all — prefer it unless the film is about
   one place.
4. Never draw a force, flow or failure the narration does not state, and never an invented number on a bar or meter —
   use relative sizes with ILUSTRASI when no honest number exists.

## Act structure (pilot, adapt per topic)

1. **Drone hook** (0–5 s) — high three-quarter view down the structure with life on it (traffic, a train), haze and
   hills behind; title = the question with one orange keyword.
2. **What loads it** — the drone drops beside the vehicle (or the wind, the water, the train) and tracks it; chips on
   the subjects; one sourced number card that counts up (pilot: one 10-ton axle ≈ 10.000 one-ton axles, fourth-power
   law, AASHO Road Test).
3. **The cut** ("Kita potong.") — the subject comes to rest at a line; an orange seam runs across; the near block of
   ground **sinks away** over ≈ 1.3 s and the section is left standing, revealed top-down. Other cuts: a pier or pylon
   leg sliced (the near half slides off), a tunnel ring opened, an embankment sectioned, a deck span lifted.
4. **Layers / members** — camera square-on to the section, close enough that the thinnest layer is ≥ 60 px; one layer
   per sentence: an orange wash over it for a second, a chip in the left column with a horizontal leader, a dimension
   bracket with the value on the right. Real proportions — no thickening unless tagged.
5. **Mechanism** — the load path drawn on the section: a wedge that widens layer by layer, arrows that multiply and
   thin as the pressure drops; chips at the two ends ("TEKANAN BESAR" / "TEKANAN KECIL").
6. **One construction detail** — a piece is lifted out and slid aside (a slab panel shows its dowels; a sleeper its
   fastening; a bearing under a girder; a pile cap) with a dimension line along it and a chip on the detail, drawn in
   the accent colour; then it goes back.
7. **Verdict** — the camera rises to look down the structure; summary card with 3–4 checked lines and the source line.

40–60 s is the natural length; under 25 s drop act 6.

## Overlay grammar (1080 × 1920 layout, TikTok-safe)

- **Header** (left 64, top 250, width ≤ 860): a small orange diamond + JetBrains Mono 700 24 px kicker in caps
  ("PERKERASAN · DIPOTONG", "LAPIS 2"); the title in Plus Jakarta Sans 800, 64 px, white, exactly one `*keyword*` in
  orange (#FF8A1F). New title each beat: rises 22 px, fades in over 0.3 s. A cool dark gradient (top 0–660 px) behind.
- **Tags row** (top 470): ILUSTRASI (orange chip, dark text), grey mono notes ("tebal contoh · tiap ruas beda").
- **Captions** (top 1330, inside left 90 / right 160): 2–5 words per chunk, Plus Jakarta Sans 700 52 px on a slate
  chip; the spoken word orange with an orange bar under it, said words white, coming words 50 %.
- **Label chips**: slate chip, white mono 700 21 px caps, a 6 px orange bar on the left; a white 3 px leader to an
  orange diamond with a white edge on the projected anchor. On a section: chips in the left column, leaders horizontal
  at the layer's own height, ≥ 44 px apart, at most four.
- **Dimension lines** (the style's signature): white 3 px line with end ticks along what it measures, the value in
  mono 700 26–28 px on a dark chip beside it. Vertical brackets on a section stand at the right (x ≈ 890), values to
  their left; on the ground the line lies along the piece.
- **Number card**: slate card with an 8 px orange bar, orange mono kicker, the value in Plus Jakarta Sans 800 84 px
  (tabular), a mono sub-line and a dimmer mono source line.
- **Summary card**: the same card at the header's place (the header hides), ✓ lines 0.35 s apart, source line 17 px.
- Keep important text between y 240 and 1500 and 140 px clear on the right. Between the header block (ends ≈ 520) and
  the captions (≈ 1330) about 800 px are free: choose the section framing so the layers project inside it.

## Technique (from the example films)

- **The script is the clock:** see KIT.md › Making a film. No bare seconds in a film: `const T = { cut: S.at("Kita potong"), … }`, then rig keys, events, chips and cues from `T`; length = `S.end + 2.4`.
- **Scale and stage:** 1 unit = 1 m, surface at y = 0, the structure runs along x, the cut is the plane x = 0.
  `<Outdoor look={{ ...DAY_LOOK, … }} shadow={{ center, half, depth }} t={t} />` (kit `outdoor.tsx`) replaces `Studio`: the shadow box
  (`half` ≈ 115 m around where the film looks, map 4096) covers the hook and still gives ~5 cm shadows in close-ups.
  `CameraRig near={0.4} far={3600}`, `Post aoRadius={0.6}`; depth of field only in close shots (aperture and maxBlur
  scaled by `1 − ease(focus, 14, 30)`), none from the air.
- **Two blocks:** build the ground twice with the same component — `far` (x ≤ 0) keeps the section, `near` (x ≥ 0)
  sits in a group that translates down 14 m on the cut and is hidden once out of every frame. Everything standing on
  the near block (barrier, rails, lamps, trees) sinks with it. Keep the camera low enough afterwards (≤ ~35° down from
  ≥ 10 m back) that the pit never enters the frame.
- **Layers are real boxes, not a painted face:** each layer is a `worldBox(x0, x1, y0, y1, z0, z1)` running under the
  whole structure; its +x face *is* the section. `worldBox` writes UVs in world metres, so `tileTex(px, py, mx, my, …)`
  textures (repeat = 1 / metres per tile) continue across neighbouring boxes, a lifted piece and the cut. No two boxes
  may share a coplanar face at the cut (z-fighting): split the soil around the layer stack instead of overlapping it.
- **Section materials** are rough, non-metal and clearly different in value and grain: cut concrete = pale grey full
  of small aggregate; lean concrete = mid grey, fine; crushed stone = packed light stones on a dark matrix; compacted
  fill = ochre with lift lines every ~25 cm; native soil = dark brown, blotchy. Aim the sun so the section is lit
  (`sunAz` on the camera's side of the cut).
- **The road (or track) surface is one texture tile** (pilot: 10 m × 24 m — joints every 5 m, lane lines, shoulders,
  wheel paths), mapped by world UVs, so a panel lifted out of it carries its own piece of marking.
- **Tracking a moving subject:** write the rig keys in the frame of the subject *at rest*, then add
  `follow(t) = ease(t, a, b) · (x(t) − xStop)` to camera and target: the drone swoops in, tracks, and the offset
  vanishes by itself as the subject brakes to the cut. Give the subject a constant-deceleration stop
  (`x = xStop − v·(Ts − t)² / (2·(Ts − Td))`).
- **Clear the cut:** background traffic exists only in the hook and must be past x = 0 (and out of frame) before the
  seam; nothing may drive off the edge. A vehicle that leaves frame toward the camera is unmounted once behind it.
- **Subject at the edge:** stop the vehicle so its tyre stands at the cut (the bumper may overhang) — the section
  shot then has the wheel right above the layers, on the right of frame, with the chips on the left.
- **Section framing:** portrait frames are narrow; thin horizontal layers need a close frame (pilot: 2.6 m tall, fov
  20, 7.4 m back, 3° down, 3–6° off square) for naming, then a wider one (4.8 m) for the mechanism.
- **Lifting a piece:** it rises ≈ 0.7 m, then slides out over the cut so the hole and what was hidden behind it face
  the camera (≈ 37° down, 24 m back); details are small — draw them 1.5× with a tag, in the accent colour with a
  little emissive.
- **Overlay geometry** (washes, wedges, brackets, dimension lines) is SVG from `projector(shot, Lay.w, Lay.h)` points
  on the section (x = 0.03, a hair in front of the cut) or on the ground — never a second 3D pass.
- **Vehicles and props** are simple but complete: a truck has a cab with glass, grille, bumper, mirrors, lights, a
  ribbed body, tank, three axles with twin rear tyres that turn with distance; a car has body, glass, roof, lights,
  wheels. Generic colours, no logos. Scenery by instancing (trees: trunk + two lumpy crowns, a row along the fence
  plus noise-clustered groves; houses: box + pyramid roof), big soft hills and a lathe volcano fading into the haze.
- **Fonts:** the four OFL faces via `FontFace` + `delayRender`; mount the 3D scene only once they are ready (sign
  textures use them).

## Sound

The shared engine ([production-kit.md › Sound](production-kit.md)); the example declares its plan with `useSoundPlan`:
`...cameraSounds(RIG, SECONDS)`, panned `whoosh` for traffic under the drone, `pop` per chip, `slide` + `tick`s +
`ding` for the counting card, `impact-soft` when the subject stops, `blade` on the seam, `boom` + `riser` + `thump`
for the ground sinking, `pop` + `click` per layer and bracket, falling-pitch `pop`s as the load steps down, `slide`
for the lifted piece, `thump` + `click`s for the summary. `place: "jalan"` (or `"alam"`, `"luar"`); music
`penasaran` → `tegang` (the load) → `kagum` (the cut) → `hangat` (verdict).

## Checks

- Stills at the hook, the tracking shot, the stop, mid-sink, every layer, the mechanism, the lifted piece and the
  summary: header, tags, chips, brackets and captions never overlap; every diamond sits on its layer; the section is
  lit; no z-fighting at the cut; the pit is never in frame.
- `node scripts/qa-scene.mjs --comp=<Name>Preview --cuts=` (tag the hero vehicle and any lifted piece with `<Solid>`);
  a CHECK where something enters the frame is a pop to fix.
- Read every number, unit and source against the fact sheet once more before the final.

## Avoid

Bending the buyer's script to one of the four example structures, a painted section plane, thickened layers without a tag, vehicles driving off the cut, the camera diving through
gantries or under vehicles, text on signs that names a real operator, more than one accent colour, a second orange
keyword, captions longer than two lines, forces the narration does not state, and copying another channel's mascot,
watermark, catchphrase, caption skin, thumbnail layout or episode.

## Variasi

`node SKILL_DIR/scripts/variasi.mjs lihat infrastruktur`; map the plan to the ledger: **dunia** (rice fields, city
edge, river, coast, hills, plantation), **tata** (what is opened: ground block sunk, a part slid off, a span lifted, a piece in section), **waktu** (late
morning, golden hour, overcast after rain), **kamera** (side of the tracking shot, direction of the final rise).
Consecutive films change the place and at least two of these.

## Landscape 16:9 (only when the buyer asks)

Follow [production-kit.md › Landscape](production-kit.md). Header top-left at top 50, tags at 230, captions at 860;
the section sits centre-right with the chip column on the left third.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠