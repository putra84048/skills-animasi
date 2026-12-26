# TIPIKAL kit — story.json → "Tipe-tipe …" relatable 3D comedy sketch

A project of its own (`node SKILL_DIR/new-project.mjs <folder> --kit=tipikal`). Remotion 4 + React Three Fiber, Node
≥ 22.18 (the director's `.ts` files run directly in node). Everything is procedural — no image or model assets; fonts
are OFL (Baloo 2, Barlow Condensed, Plus Jakarta Sans).

```
npm ci
npm run check-env
npm run library                                  # sets + places, cast + card codes, vehicles, props, actions, faces, shots, pops, sounds
npm run menu                                     # kartu tokoh for the buyer → out/_menu/kartu-tokoh-1|2|3.jpg
node scripts/make.mjs <id> --cast                # this story's people (full body + face, validated) → out/<id>/tokoh.jpg
node scripts/make.mjs <id> --save-tokoh dodi --nama "Mas Dodi"   # keep a person → tokoh/tokoh-mas-dodi.json
node scripts/make.mjs <id> --plan                # compile stories/<id>/story.json: shot list + warnings
node scripts/make.mjs <id> --stills auto         # one still per shot from ONE page → out/<id>/stills/_sheet.jpg
node scripts/make.mjs <id> --preview             # 540×960 preview (2× supersampled) + sound + QA gate report
node scripts/make.mjs <id> --final               # QA gate (stops on FAIL) + 1080×1920 @ 60 + delivery scan
node scripts/make.mjs <id> --final --hd          # kualitas maksimal (1.5× + lanczos) — only when the buyer asks
node scripts/make.mjs <id> --studio              # MODE STUDIO (a chat): plan + sound, packed for Kreatorlab Studio
```
**Render profile of the final** (`scripts/perangkat.mjs`, chosen per computer; `--final` prints `PROFIL RENDER: … ·
perkiraan ±N menit` after timing the first second): *standar* (default) = `TipikalFinal` drawn 1× with SMAA as the last
post pass (`src/kits/tipikal/Stage.tsx`), crf 13; *hemat* = standar without GTAO — chosen by itself on ≤ 8 GB RAM or
when the estimate passes 20 min (`KREATORLAB_QUALITY=hemat` forces it); *maks* = `--hd` (or `KREATORLAB_QUALITY=maks`):
`TipikalFinalHD` at 1.5×, lanczos 1080×1920, x264 slow crf 14, AAC 256k. Render tabs: the profile's (3 / 2 / 1 by RAM
and model; `KREATORLAB_CONCURRENCY` wins). Tell the buyer the estimate in one plain sentence.
Flags: `--silent` (no sound), `--no-music`, `--wide` (16:9, only when asked), `--no-qa`, `--force-qa`.
(Remotion's "Version mismatch … zod" block is filtered out of the output: no composition uses zod, renders are
unaffected. Run `npx remotion versions` to see it.)
`--stills auto` (or `--stills 2s,9.5s`) renders every frame from ONE loaded page (composition `TipikalStills`):
seconds, not minutes. Images `out/<id>/stills/f<frame>-shot<n>.jpg`, sheet `_sheet.jpg` (5 per row, shot order).
Look development, the same way: `npx remotion render src/index.ts SetLook out/s --sequence --image-format=jpeg
--frames=0-40 --props='{"set":"kantor"}'` (frames 0–1 the intro view, 2… one view per place in `--library` order),
`CastSheet` (every preset), `VehLook` (every vehicle).
Times on an Apple Silicon Mac: stills 3–8 s per sheet, preview ≈ 20 s render (≈ 70 s with sound + QA), standar final
≈ 15 s render per 10 s of film (≈ 80–100 s for a 22 s film with QA and the delivery scan); `--hd` about twice that.

## The genre
A topic ("tipe-tipe pengendara motor") becomes 3–5 **types**. Each type is a 3–6 s vignette: the numbered type card
slams in ("Yang ngerem pakai *sandal*"), we see the person do it (wide/medium), then the **punchline**: someone
else's reaction face, a "?" / "!" pop, a comic sound word, a freeze with a label, a sound gag. The header card
("TIPE-TIPE / PENGENDARA MOTOR") stays on screen; the film ends on a frozen group shot with "Kamu tipe yang mana?".
**No narrator by default** — cards, pops, sound words, music and SFX carry it. A voice-over is optional (then each
type starts on its voice line).

## What a film is made of
- **Sets** (one per story, a type may switch with `"set"`): `jalan` (city street, two lanes, traffic light with
  countdown, zebra crossing, warung, gang mouth, parking), `gang` (kampung alley with a polisi tidur bump, warung
  kelontong + bench, pos ronda, terraces, clothesline, mushola, gapura), `kelas` (classroom, 18 seats depan /
  tengah / belakang 1–6, teacher's desk, board), `kantor` (open office meja-1…6, boss's glass room, meeting table
  rapat-1…6, pantry, dispenser, printer), `kondangan` (wedding tent: pelaminan with bride + groom, salaman line,
  prasmanan-1…3, guest chairs kursi-1…10, organ stage + dance floor, guestbook, envelope box), `rumah` (living +
  dining room: sofa-1…3, armchairs, TV, meja-makan-1…4, lesehan, door, kitchen). Named **places** with `[seat]`
  (sit there) and `[table]` (props stand on its surface; seated people use it) — `npm run library`.
- **Cast**: 17 presets (bapak, ibu, mas, mbak, bocil, nenek, kakek, guru, bos, kurir = ojek/courier jacket with
  NO brand, murid, murid-cewek, pegawai, parkir, pengantin-pria, pengantin-wanita, pedagang = card codes T1–T17)
  + any look override, or a saved tokoh. Toon bodies with real fingers (point, peace, thumb, grip), 21 drawn
  expressions, blinks, a talking mouth.
- **Vehicles** (props people `ride`): `motor` (matic: rider, 2 pillions, kid on the floorboard = seats 0–3),
  `bebek` (underbone, seats 0–1), `sepeda` (pedals; basket), `mobil` (driver right = seat 0, passenger 1; open
  windows), `angkot` (tinted: nobody visible inside — traffic / gags). `color`, `color2`, `plate` (made-up text
  only), `lamps` (brake / left / right / hazard). Cargo (`galon`, `kardus`, `karung` …) rides on racks / basket /
  roof with `"ride": "<vehicle>"`, stacking in order. Wheels turn, bikes lean and steer, lift over the speed bump.
- **Props**: 33 objects built from simple parts (hp, piring, sendok, gelas, kopi, botol, es-plastik, mangkok, buku,
  kertas, pensil, tas, kresek, payung, kado, amplop, kipas, galon, kardus, sapu, helm, mic, tongkat, remote,
  kerupuk, kue-toples, bola, laptop, kursi-plastik, meja-lipat, ember, karung, tumpeng) + your own in
  `stories/<id>/props.json`. Actions that need an object bring it (eat → piring + sendok, phone → hp …).
- **Actions** (`do`, 52): stand talk wave point shrug facepalm clap cheer dance laugh angry shock panic scared think
  akimbo cross sad cry nod shake look whisper stretch bow salam queue sleep eat drink phone call selfie write type
  read carry hold give fan umbrella sweep push fall jump sing relax peace salute raise thumb, ride ride-brake
  ride-paddle, sit. Any of them works standing, seated (upper body) or on a vehicle where it makes sense; at a desk,
  sleep / write / type use the desk. **Hands over the face:** `shock` (hands up by the face), `cry` (into the hands),
  `peace` (V by the face) and `facepalm` cover part of the face in a `close` / `reaction` — the expression reads
  best in a `medium`, or use them on the reaction person while the close-up goes to someone else.
- **Shots**: establish, wide, medium, close, reaction, low (hero), top, insert (a prop), follow (behind a mover),
  ots (`over`). **The camera is automatic**: per shot it tries many angles, rejects any where a wall, desk, car or
  another person hides a face (centre and both sides of every head must be clear — a thin post cannot cover half a
  face), keeps faces out of the label zones, and follows movers. `side` nudges it;
  `move` = push / pull / still / orbit / rise / track; without `move` the camera picks one per shot from a rotation (neighbouring shots never move alike, every path checked clear of people and the set).
- **Pops**: `?` `!` `?!` `...` `♥` `zzz`, `sticker` (round, short text), `bubble` (speech text; its owner talks),
  `sfx` (comic word: CIIIT! GUBRAK!), `tag` (label pill: REM SANDAL), `stamp` (big stamped word). Each brings its
  sound; a bubble makes the owner's mouth move. Texts fit themselves: a sticker wider than its badge becomes a pill
  ("100.000"), every pop stays inside the frame (a bubble flips to the side with room), and the type shrinks only
  when it must — `--plan` warns past ~15 letters (sticker), 28 (bubble), 24 (tag), 11 (sfx), 18 (stamp) in 9:16.
- **Labels**: header + numbered type cards + outro card in a theme per set (`jalan` road-sign green, `kelas` notebook
  + chalkboard, `kantor` navy file tab, `kondangan` maroon + gold, `rumah` warm brown, `warung` red shop sign).
  `"theme"` overrides. `*word*` in a card = accent colour.
- **Time**: `day`, `sore` (golden), `malam` (blue night light; rooms stay warm and bright) — story-wide or per type. `light` (jalan):
  red / yellow / green with countdown.
- **Crowds** (`extras`): n background people at a place — idle, queue, watch, laugh, dance, sit (fills the set's
  free seats nearest the place: students in kelas, staff in kantor, guests at the tent).
- **Sound**: original synth groove (118 bpm, plucks, bass, shaker; drops out on freezes), a SFX for every pop, cut,
  vehicle (engine putter, brake squeal, horn), fall, cheer … ducked under a voice when there is one; −14 LUFS /
  −1.5 dBTP, ≈ 35–45 cues per minute.

## story.json
```json
{
  "id": "motor", "title": "Tipe-tipe Pengendara Motor", "header": "PENGENDARA MOTOR", "set": "jalan",
  "cast": {
    "dodi": { "preset": "mas", "name": "Dodi", "look": { "hat": { "kind": "helmet", "color": "#e0412f", "color2": "#ffffff" } } },
    "pakman": { "preset": "bapak", "name": "Pak Man", "look": { "hat": { "kind": "half-helmet", "color": "#2f6b43" } } },
    "pak": { "preset": "bapak", "name": "Pak Warung" }
  },
  "types": [
    { "text": "Yang ngerem pakai *sandal*", "dur": 4.4,
      "props": { "m5": { "kind": "bebek", "color": "#3c9a62", "plate": "TPK 04", "at": { "at": "jalan-e", "ahead": -14 } } },
      "cast": { "pakman": { "ride": "m5", "go": { "at": "jalan-e", "ahead": -1.4 }, "speed": "fast", "do": "ride", "expr": "neutral" },
                "pak": { "at": "bangku-warung", "do": "sit" } },
      "beats": [
        { "shot": "follow", "on": "pakman" },
        { "at": 0.95, "shot": "medium", "on": "pakman", "side": "left",
          "cast": { "pakman": { "do": "ride-brake", "expr": "panic" } }, "pop": [{ "kind": "sfx", "text": "CIIIIT!", "on": "pakman" }] },
        { "at": 2.3, "shot": "low", "on": "pakman", "freeze": true,
          "cast": { "pakman": { "do": "ride", "expr": "relief" } }, "pop": [{ "kind": "tag", "text": "REM SANDAL", "on": "pakman", "at": 0.2 }] }
      ] }
  ]
}
```
- **Top level**: `id`, `title`, `header` ("PENGENDARA MOTOR" — the small line says TIPE-TIPE; or `{ "small", "big" }`,
  ≤ 30 letters), `set` (a ready set's name, or a set built for the script: `{ "layout", … }` — see Set builder), `theme`?, `time`?, `format`? (`"landscape"`), `intro` (default a 1 s view of the set under
  the header; `{ "say", "dur" }` or `false`), `outro` (default "Kamu tipe yang mana?"; a string, `{ "text", "say",
  "dur" }` or `false`), `cast`, `props` (story-wide), `extras`, `types`.
- **types** (3–5): `text` = the card (≤ 48 letters, `*word*` = accent), `say` (its voice line when it differs from
  the card), `dur` (seconds without a voice, default 4.4), `set`, `time`, `light`, and the beat fields; `beats`
  splits it: the first beat starts with the type, the next ones `"at": <seconds after the type start>` or
  `"<word>"` of its voice line. Without `beats` a type gets wide → medium → reaction on its people automatically.
  Shots under 0.6 s are merged (with a warning). People not mentioned in a type leave (`"keep": true` in `cast`
  keeps someone on stage); type props leave with their type.
- **beat fields**: `shot`, `on` (person / prop id or a list), `over` (ots), `move`, `side` (`left` / `right`), `cast`,
  `props`, `pop`, `sound` (extra cues: horn, brake, thud, crash, boing, slide, scratch, pop, whoosh, tick, ding,
  cheer, snore, splash, sting, stamp, slap, chomp, engine), `freeze` (the punchline picture holds; music drops; when
  the beat also changes someone's action, the freeze waits ~0.5 s so the gesture lands first),
  `light`.
- **cast entry in a beat**: `at` (place, or `{ "at", "side", "ahead" }` metres in the place's frame: **`side` + = the
  place's own right** — the right hand of someone standing there facing the place's way (its `--places` "facing …"),
  `side` − = its left; **`ahead` + = forward** along that facing, − = back; an offset place is never a seat), `go` (walk /
  ride there; keeps going across cuts; walkers step around furniture), `from`, `via` [places], `speed` (slow / normal
  / fast / m/s), `pass` (enters already moving, does not stop: traffic), `ride` (vehicle id; `""` gets off), `seat`,
  `face` ("front" | id | degrees), `do`, `to` (target of point / salam / whisper / give / look), `expr`, `then` [{ `at`,
  `do`?, `expr`?, `to`? }], `hold` (prop id; `""` lets go), `says: true` (mouth moves), `gone: true`. State carries
  on: write only what changes. Every action change blends over 0.25 s (hands, fingers and palms too), so a `then` or
  a new beat may switch actions any time — even on a freeze beat.
- **props**: `kind`, `at` + `on: "surface"` (a `[table]` place) or the ground, `yaw`, `scale`, `color`, `color2`,
  `plate`, `lamps`, `go` / `from` / `via` / `speed` / `pass` (vehicles drive on their own too), `ride` (cargo), `gone`.
  **A parked vehicle or big prop never shares a place with a person**: both would stand at the same point and the
  person passes through it. Give one an offset — the motor `"at": { "at": "bengkel-depan", "side": 2 }`, `"yaw": 90`
  to park it across — and `--plan` warns ("X stands inside m1 … offset one of them") with a side that clears it.
- **Holding and giving**: declare the prop first (story `props`, the type's `props` or the beat's `props`; `at` is
  optional — a prop without a place appears in the hand that takes it), then `"hold": "<prop id>"` on the person.
  Hold alone poses `hold` / `carry`; `"do": "give", "to": "<person>"` holds it out toward them (it stays in the
  giver's hand). To hand it over, the receiver takes it in a later beat: `"rina": { "hold": "n1" }` — the giver lets
  go by itself (and stops giving); `"hold": ""` drops it. Actions that need an object (eat, phone, drink …) bring
  their own and need no prop.
- **pop**: `{ "kind", "text"?, "on"?, "at"?: seconds | word, "until"?, "color"?, "side"?, "sound"? }`.
- **extras**: `{ "at", "n", "mode", "from"?, "until"? }` (seconds of the film), on the story's main set.

## Writing the types (when the buyer gives only a topic)
Pick 3–5 types everyone recognises, each with ONE clear visual gag the camera can show without words: an action
(rem sandal, tidur di kelas, foto terus), an exaggeration (anak tiga + galon di motor), a contrast (lampu merah →
maju sampai tengah). Card text = "Yang …" + the punchline word starred, short (≤ 48 letters). Per type: setup shot →
action → reaction / freeze / label. The funniest type last. No real people, brands, plates, parties or politicians;
no mocking religion, ethnicity, disability or bodies — the joke is the habit, never the person.

## Your own props (stories/<id>/props.json)
```json
{ "termos": { "about": "termos es (cool box)", "size": [0.4, 0.35, 0.3],
              "parts": [ { "shape": "box", "size": [0.4, 0.3, 0.3], "color": "#2f6fd0", "round": 0.1 },
                         { "shape": "box", "size": [0.42, 0.05, 0.32], "pos": [0, 0.3, 0], "color": "#f6f5f0" } ],
              "hold": { "hand": "both", "mode": "upright", "at": [0, 0.15, 0] } } }
```
Shapes: `box` {size, round?}, `cyl` {r, r2?, h}, `cone` {r, h}, `sphere` {r, scale?}, `torus` {r, tube, arc?}, `lathe`
{profile [[r, y]…]}. `pos` = BOTTOM centre (sphere / torus: centre), `rot` degrees, `mat` toon (default) | flat |
shiny | screen, every part has a flat `color`. `hold`: `hand` R | L | both, `mode` "hand" (follows the fingers:
phone, broom) or "upright" (cup, box), `at` = the point that sits in the palm, `rot` for "hand" mode. `noInk: true`
for thin things. Build a figure that moves (`go`) with its front toward +z: it slides facing the way it goes. Check with `--stills` on an insert shot.

## Set builder — a set made for THIS script
The six ready sets are for scripts that really happen there. Any other place — a city street with a warung kopi,
a kamar kos, a pier, a school yard, the yard of one house — gets a set BUILT for the script: write `"set": { … }`
instead of a set name. The builder lays it out, names the places, dresses it in TIPIKAL's own soft-cel look (flat
real colours, the kit's chairs / tables / sofas / crown trees, blank colour boards — no text, no brands) and gives
every film its own arrangement through `seed`. The film opens on the action (the intro is a wide on type 1's
people under the header, not a view of the scenery).

```json
"set": {
  "layout": "jalan", "around": "kota", "seed": 11,
  "buildings": [
    { "id": "warung", "type": "warung", "hero": true, "accent": "#d62a24" },
    { "id": "toko", "type": "toko", "side": "kanan" },
    { "id": "rumah", "type": "rumah", "side": "kiri", "color": "#cfe3d4" }
  ],
  "nature": ["pohon", "semak"],
  "dress": [{ "kind": "galon", "n": 3, "near": "warung-samping" }]
}
```
- **layout**: `jalan` (a street, two rows of buildings, lanes), `gang` (narrow alley, wires overhead), `lapangan`
  (a square / school yard, buildings on three sides, a flagpole by a school or office), `halaman` (one house's yard:
  fence, gate, clothesline), `tepi-air` (sea / river on the left, a wooden pier, boats, houses facing the water),
  `ruangan` (one room with furniture). **around** (what lies beyond): `kota`, `kampung`, `sawah`, `hutan`, `pantai`,
  `pegunungan`, `kebun`. **ground**: `aspal`, `tanah`, `rumput`, `paving`, `pasir`, `beton`, `ubin`, `kayu`, `batu`.
  **size**: `kecil` | `sedang` | `besar`. **seed**: change it for another arrangement — give every film its own.
- **buildings**: `id` (you name it: it becomes places), `type` (`rumah`, `rumah-kayu`, `ruko`, `warung`, `toko`,
  `kantor`, `sekolah`, `masjid`, `gudang`, `pos`, `bengkel`, `klinik`, `kantor-polisi`, `stasiun`), `side`, `hero`,
  `floors`, `color`, `accent` (the blank sign board / awning colour), `condition` (`baru` | `kusam`). List only what the
  story needs; the builder fills the street with background buildings (`latar-1` …).
  **Every building is an outside only** (a facade; nobody goes in — an inside is a `ruangan` set of its own). What
  each type gives besides `<id>` / `<id>-depan` / `<id>-samping`:

  | type | its front | extra places |
  |---|---|---|
  | `warung` | counter + glass case, bench | `<id>` = at the counter `[table]`, `<id>-bangku` `[seat]` |
  | `rumah` (with room for a terrace) | raised terrace, plastic chair | `<id>-teras` `[seat]` |
  | `pos` | open hut on a platform | `<id>-duduk`, `<id>-duduk-2` `[seat]` |
  | `bengkel`, `ruko`, `toko`, `gudang` | roller shutter / shop glass, blank sign, awning | — (no seat, no counter) |
  | `kantor`, `kantor-polisi`, `klinik`, `sekolah`, `stasiun`, `masjid`, `rumah-kayu` | doors, windows, (corridor) | — |

  **A seat where there is none** (a customer waiting at a bengkel): dress chairs —
  `"dress": [{ "kind": "kursi-plastik", "n": 2, "near": "bengkel-depan" }]` — are real seats, facing the place they
  stand by: `bengkel-depan-kursi`, `bengkel-depan-kursi-2` `[seat]` (`--places` lists them; a chair that did not fit is
  not listed). Or put a `warung` / `pos` next door. Other dress (`galon`, `ember` …) is scenery only.
- **room** (layout `ruangan`): `w`, `d`, `h` metres, `wall` colour, `windows` (0–4, back wall, placed between the wall
  furniture), `door` (left wall), `furniture` `[{ "id"?, "kind", "n"?, "along"? }]` — `meja`, `meja-kerja`,
  `meja-makan`, `meja-sekolah` (rows facing the board, n ≤ 12), `kursi`, `sofa`, `kasur`, `lemari`, `rak`, `papan-tulis`,
  `tv`, `kulkas`, `kompor`, `tanaman`, `kipas`. Pieces never overlap and keep a walkway; what does not fit is left out
  with a `--plan` warning (make the room bigger).
- **nature**: `pohon`, `kelapa`, `pisang`, `semak`, `bambu`, `bunga`. **dress**: clutter near a place — any prop of the
  library (`galon`, `kardus`, `ember`, `karung`, `kursi-plastik`, …), n ≤ 12. **boats** (tepi-air): `[{ "id"?, "color", "x", "z" }]`.
- A type can have its own built set too: `"set": { … }` inside the type (registered as `dibangun-<type>`).

**Places** — `node scripts/make.mjs <id> --places` lists them with `[seat]` / `[table]` / `[lane]` (`--plan` prints them
too). Every building: `<id>` (at its door facing out; a **warung**: at its counter buying `[table]`), `<id>-depan`,
`<id>-samping`; a house with a terrace `<id>-teras` `[seat]` (plastic chair); a warung `<id>-bangku` `[seat]` (bench);
a `pos` `<id>-duduk`, `<id>-duduk-2` `[seat]` (the hut's platform). Street / alley: `tengah-jalan`, `pinggir-kiri`,
`pinggir-kanan`, `ujung`, lanes `jalan-jauh`, `jalan-dekat`, `jalan-lewat`, `jalan-jauh-kiri`, `jalan-lewat-kiri` (gang:
`gang-dekat`, `gang-jauh`). Lapangan `tengah`, `tengah-depan`, `pinggir-kiri`, `pinggir-kanan`, `tiang-bendera`;
halaman `halaman`, `pagar`, `jemuran`; tepi-air `dermaga`, `dermaga-pangkal`, `tepi`, `tepi-darat`, `dermaga-duduk`,
`-2`, `-3` `[seat]` (on the pier edge, legs over the water). Room: `tengah`, `pintu`, `jendela`; `kursi[-n]`,
`meja-sekolah-n` (student seat `[seat][table]`), `sofa` / `sofa-kiri` / `sofa-kanan`, `kasur` (bed edge) `[seat]`;
tables `<id>` (standing at it `[table]`) + `<id>-duduk` (`meja-makan`: `-duduk-1`, `-duduk-2`) `[seat][table]`;
`papan-tulis` (teacher) + `papan-tulis-nulis`; one standing place per other piece. Seated people use the table in
front of them; `"on": "surface"` puts props on it. Extras `"mode": "sit"` fill the built set's seats.

Check: `npx remotion render src/index.ts SetLook out/s --sequence --image-format=jpeg --frames=0-12
--props='{"spec": { …the set… }}'` (frames 0–1 the intro view, then one per place), then `--stills auto`.
Limits: six layouts; parametric buildings (no floor plans, no interiors except the one `ruangan`); one room per set;
no stairs; signs carry no text; no ambient traffic (drive the story's own vehicles in the lanes).

## Adding a set (when no set fits)
Copy the pattern of `src/tipikal/sets/kantor.ts` + `Kantor.tsx`: a pure-data **meta** (`spots` with `pos`, `face`
(yaw; 0 = +z), `about`, `seat` (seat height) and `surface` {y, ahead} for desks/tables, `lane` for road places;
`colliders` = boxes the camera must stay out of and see past, and walkers step around (walls, desks, chairs,
counters, cars); `bounds`; `views.establish` a → b; `crowd` seats; `floor` raised areas; `bumps`; `indoor`) and a
**picture** (three.js meshes from `sets/pieces.tsx`: Bx, Tb, Cy, Floor, Wall, WindowPane, Ceiling, TubeLamp,
CeilingFan, Clock, PictureFrame, Plant, Tree, Chair, OfficeChair, PlasticChair, Table, Sofa, ParkedMotor,
SignBoard). Register it in `sets/index.ts` (SETS) and `sets/scenes.tsx` (SCENES); give it a theme. Rules: metres;
seats 0.38–0.40 m high and ≥ 0.46 m wide (toon hips); desk tops 0.64–0.72; every solid thing a person stands next
to has a collider; no coplanar faces — ground details (drains, lines, rugs, cloths) sit ≥ 1 cm above what they lie on,
  or clearly sunk below it, never in its plane (it flickers); stuff behind people at 3–15 m; flat saturated colours, no
brand, no real shop names. Check with `SetLook` (every place) and `--stills` before writing the story.

## QA
- `--plan`: no warnings (each names the type / beat and what to change: a card too long, a type under 2.4 s, a
  beat too close to the end, a place the camera cannot see, a wrong look field).
- `--stills auto`: open the sheet; every shot shows its subject, faces readable and not under the labels, the
  right expression, props in hands / on tables, riders on their seats, nothing through anything. `vis` in the plan
  is the camera's own ray test (main face + chest): in a built set it counts the other people's whole upper body
  (a back in front of a face hides it) and warns, also for the closing group shot — but the stills are the proof.
  Group shots (`wide`, the outro) are where a face most often ends up behind someone: if it does, move that person
  with an offset (`side` / `ahead`) or a different place.
- QA gate (after `--preview`, before `--final`): TEMBUS (people × seats, desks, vehicles, co-riders, held props),
  one-frame jumps, blinks, camera snaps, a flicker scan of the 3D alone; one render tab (`--concurrency=1`).
  CHECK strips need `"ok: <why>"` in `out/<id>/qa-gate/qa-video.review.json`: eye blinks, fast designed gestures
  (shock, facepalm, raise), a pop landing are designed; anything else is a bug.

## Limits of this version
- Six ready sets; any other place: build it with `"set": { "layout", … }` (Set builder above).
- No lip-sync (mouth flap while a bubble / `says` is on). One held object per hand; no physics (a fall is a pose,
  nothing breaks or spills); people touch only in `salam`; the cast is people only — a type with an animal, a chase or a fight is still made, staged as references/tipikal.md › Limits says (an animal = a props.json figure that stands or slides, a chase = two `go`, a fight = poses + a pop). Angkot passengers are not visible. A long skirt is one drape standing / walking and a lap + shin drapes when
  seated / riding (chosen by where the person is, so a stride never flips it; a cartoon fall morphs between them).
  Speed bumps only in `gang`. Sleepers at a desk read best in medium shots.
- Portrait 9:16 by default, 16:9 with `--wide`. Tested on macOS Apple Silicon.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠