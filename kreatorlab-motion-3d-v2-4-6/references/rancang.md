# RANCANG — a thing designed in front of you, one problem at a time, style 25

**In this package:** the RANCANG kit in `kits/rancang/` ([KIT.md](../kits/rancang/KIT.md)), added to a starter project
by `node SKILL_DIR/new-project.mjs <folder> --kit=rancang`: the script clock, a cut camera (one shot per beat), the
overlay skin, toy people with poses, a building that opens like a doll's house (frame, slabs that sag, ground that
cuts, footings, furniture, pipes with moving water) places (housing estate, city street, kampung), and two reference films made from two unrelated scripts:
`TorenPreview` / `TorenFinal` ("Pasang toren di atap", a house, four rounds) and `BasementPreview` / `BasementFinal`
("Parkir di basement ruko", a shop-house on a city road with a pit, a ramp and a flood, three rounds).

**The script decides, not the kit.** The house and the water tank show how to build; build what the buyer's script
designs (KIT.md › The script decides). Copy the example's structure, never its subject, numbers, set or timings.

## Identity

"Kalau kamu punya …, terus kamu bikin …" — the viewer is the owner. They want something that sounds simple (a pool on
the roof, a tank, a basement, a kost, a pond), build it the naive way, and it fails. Each failure is a round of three
beats, named in the header: **MASALAH** (it goes wrong, on screen, and someone suffers it), **KENAPA?** (the one
physical reason, often with a number or a zoom into the material), **SOLUSI** (a real part arrives and the problem is
visibly gone). Four to seven rounds, each adding a part, until the last line: "Selamat, kamu punya …" and the finished
thing from the air. The viewer ends up knowing why every part of a real design exists.

The picture: a bright toy diorama of an Indonesian neighbourhood at 1 unit = 1 m. Soft rounded shapes, flat pastel
materials, a clear day. Low-poly people with grown-up proportions (faceted heads, chunky hair, an open shirt over a tee, shorts) who
point, panic, scratch their heads and cheer. The building
opens from the front whenever the inside matters, so rooms, slabs, beams, columns and footings are seen in section,
with speckled cut concrete on the cut. Opaque blue water. A hard cut on every beat, a slow push inside each shot.

Overlay: a light paper band at the top with a small kicker and a title carrying one keyword on the accent; word
captions without a card (white with a dark edge, the spoken word on the accent block); label pills with a thin leader
to a dot; a ×N magnifier badge on micro shots; a ▶▶ badge when time is skipped.

**Good topics** (always in an Indonesian setting): rooftop pool or tank, basement in a flood area, kolam lele or koi
pond, septic tank and resapan, sumur bor, rumah di lereng, ruko three storeys on soft soil, kost with many bathrooms,
dapur with gas and exhaust, atap dak that leaks, taman atap, panel surya on a genteng roof, carport canopy, pagar and
turap, lift in a small building, parkiran basement mall, MRT station box, flyover ramp.
**Not for:** public infrastructure explained by one section and its loads (INFRASTRUKTUR), a hand-held object opened
on a table (ULIK), counting an object's parts (BONGKAR), a realistic building site with a worker placing parts (BEDAH
— same sentence pattern, but realistic, one continuous site, no people's reactions, no header ladder), a clever trick
told as a story with a twist (CERDIK).

## Facts first

1. Every claim is checked before it is written: one line per claim with its basis (a physical law, a standard, a
   maker's data sheet, common practice). What cannot be checked is not said.
2. Numbers on screen are true as written: "1.000 L air ≈ 1 ton", "tiap 10 m ≈ 1 bar". Round with "≈" or "sekitar".
3. Exaggeration is tagged: `ILUSTRASI` from the first drawn annotation to the end; "ukuran & lendutan dibesarkan",
   "sel diperbesar" while they apply. The ×N of a micro shot is honest in order of magnitude.
4. A SOLUSI is what is really done in practice, said simply. It is an explainer, not engineering instruction: never
   give sizes to build from; say "dihitung insinyur" when a script drifts there.
5. Generic shapes: no brands on tanks, pumps or cars.

## The ladder (pilot, adapt per script)

| Beat | Kicker | What the picture does | Camera |
|---|---|---|---|
| Hook | the situation in 3–4 words | the owner and the wish; then the naive build arrives | wide outside, then the place it goes |
| Round n · 1 | MASALAH | the failure happens on its word; owner and someone inside react | where it fails, building open if inside |
| Round n · 2 | KENAPA? | the reason: a number card, a comparison object, a meter, or a ×N micro shot | closer or another side |
| Round n · 3 | SOLUSI | the part pops in or the thing moves; labels name the new parts; the load / flow is drawn | on the part, then wide if a path is traced |
| End | SELESAI | everything works at once; people cheer | whole building open, then the outside from the air |

A round may skip KENAPA? when the reason is obvious (the pilot's overflow round). Each beat 2–4.5 s; 45–70 s in all.
Script sentence shapes: "Tapi …" (MASALAH), "Soalnya …" (KENAPA?), "Jadi …" (SOLUSI), "Selamat, …" (end).

## Overlay grammar (1080 × 1920, TikTok-safe)

- **Paper band**: top 0–470 px, solid to 290 then fading. **Header** at left 64, top 196: mono 800 23 px kicker in caps
  with the mark; title Plus Jakarta Sans 800 60 px, dark, one `*keyword*` white on the accent block. New on every beat.
- **Notes** (top 372): small outlined mono chips — ILUSTRASI and what was exaggerated.
- **Captions** (top 1290, left 90 / right 160): 2–4 words, 800 58 px, white with a dark edge, coming words 60 %; the
  spoken word white on the accent block with a white ring. No card.
- **Labels**: pill in the label colour, dark text 800 25 px caps, dark 2 px edge; a white leader with a dark edge to a
  white dot on the part. At most three per shot, offsets chosen per label so none leaves the frame or covers a face.
- **Fakta**: white card, 800 40 px with the keyword on the accent, a mono sub-line.
- **Arrows**: thick, dark-edged; yellow for a load or sunlight, white for what bounces off, the accent for flow.
- **Zoom** ×N and **Cepat** ▶▶ badges: right, under the band (right edge 150 px clear).

## Technique (from the example film)

- **Everything from the script clock**; shots are `bidikan` entries starting on anchors.
- **Open on a cut.** `buka` and `Tanah potong` change only between shots; inside a shot the building never changes.
- **A frame first.** Columns, beams and slabs are real boxes; a load path is arrows drawn on them in the overlay and
  the members it passes light up (`sorot`).
- **State as functions of t**: positions, sag, how far water gets (`Aliran sampai`), fill level, colours (the film
  mutates its own materials' colours per frame — deterministic, since they depend on `t` only).
- **Micro shots** live in a small set far under the site (a back-side sphere in the medium's colour, 30–50 shapes that
  pop in over the beat); the camera cuts there and back.
- **People per shot**: position, heading, pose blend, face. Reactions start on the word, 0.3–0.4 s long.
- **Sun** on the camera's side of the cut (`sunAz` 20–40 for a front section); shadow box ≈ 34 m around the house.

## Checks

- Stills at every shot: header, notes, labels, arrows and captions never collide; every dot sits on its part; no
  label leaves the frame; nobody inside a wall, a pipe or a piece of furniture; the cut faces are lit.
- `node scripts/qa-scene.mjs --comp=<Name>Preview --cuts=<cut times> --concurrency=1`; people, the hero part and anything that moves
  are tagged with `<Solid>`.
- Read every claim against the fact sheet once more before the final.

## Avoid

Bending a script to the water-tank example; a MASALAH that is only said, not shown; a SOLUSI that is a label without
a part; two keywords in a title; more than three labels in a shot; transparent water; opening or closing the building
inside a shot; people who never react; sizes someone could build from; brands; and copying another channel's episode,
mascot, watermark, catchphrase, caption skin or thumbnail.

## Variasi

`node SKILL_DIR/scripts/variasi.mjs lihat rancang`; ledger: **dunia** (perumahan, kampung padat, ruko jalan raya,
lereng, tepi sungai, pusat kota), **tata** (what opens: front of the building, the ground, a tank, a wall),
**waktu** (pagi, sore, mendung), **kamera** (side of the opening shot, side of the final rise). Consecutive films
change the building and at least two of these.

## Landscape 16:9 (only when the buyer asks)

Follow [production-kit.md › Landscape](production-kit.md): band 0–250, header top 44, captions at 850; frame the
building in the right two thirds and keep labels on the left.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠