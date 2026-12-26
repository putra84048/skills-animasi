# Dark reflective detail — TEDUH, HENING, LIDI, TEMARAM, PIKTO full inventories

Open with `muse.read` before building any of the five in depth: shared `gelap.tsx` rules (place-from-script, light-first, landscape, sound), then each look's full kit, signature moves, pitfalls, and reference episode.

## The five dark reflective looks (v2.3): TEDUH, HENING, LIDI, TEMARAM, PIKTO

Built from six TikTok references the owner picked ("animasi galau / motivasi", dark, a light in the centre). They share
`src/styles/gelap.tsx`: motion helpers (`eio`, `eout`, `lin`, `lerp`, `drift`, `flicker`), `camXf` (SVG world camera with
a slow push), `noiseURL`, `FontFaces` + `useFonts`, the word caption `Kata` (+ `pgAt`), and the GRADING pass:
`<Grade grain vignette tint tintAmount lift liftAmount edge cy />` (multiply tint, screened lift for milky blacks,
vignette, film grain) and `<Sorot x y rx ry color level />` (a screen-blended pool of light).

**Rules for all five.**
- **The place comes from the script.** `Warung`, `Kamar`, `Halte`, the desk, the shop street and `Kota` are examples.
  List the places the script names and build each from the look's builders (`Ruang` / `Panggung` / `Dalam` + `Jalan` /
  `Latar` / a new diagram) and props. Never move a line to a place it is not about; simplify the drawing instead.
- **Light first.** Each shot has one visible source and something it does to the picture: a cone, a spill on the floor, a
  rim on the figure, a reflection. Then the grade. The owner rejected a flat, evenly lit pastel street and approved the
  same street at dusk (gradient sky, lit windows spilling light, string lights, wet road, long shadows, warm rim, blurred
  foreground, cool top / warm bottom wash, vignette, grain): that is the bar.
- **Short and quiet.** One thought, 20–40 s, ±2 words/s, 5–8 shots, slow push-ins, cuts in the VO pauses. The last line is
  the point; no question to the viewer.
- **Landscape.** Composed in v2.3 (`Look-<ID>-Wide`): `camXf` shows the same world at 0.7 × the portrait scale, so sets
  gain room at the sides; HENING turns top / bottom into left / right; LIDI's spotlight figure is smaller with the cloud
  beside it; TEMARAM puts the subject on the left third and the gold title on the right; PIKTO scales its diagram down.
  New episodes must give every hand-placed position a wide value (`fr.pick(portrait, landscape)`) and check wide stills.
- **Sound.** `npm run style-sfx -- <teduh|hening|lidi|temaram|pikto>` (the PENDAR one-shot set — pop, pop2, step, steps, door, thud, stone, chime, heart, glow, whoosh, switch, ping, sigh,
  tv, snip — plus five of the look's own: teduh `bohlam`, `getar`, `ketik`, `kursi`, `hujan`; hening `detik`, `kertas`,
  `tumpuk`, `klik`, `naik`; lidi `plop`, `awan`, `sorot`, `tawa`, `ting`; temaram `dentum`, `jam`, `hujan`, `langkah`,
  `napas`; pikto `klik`, `naik`, `garis`, `tiba`, `bip`) and
  `npm run style-score -- <same name> …`: TEDUH = 58 BPM room at night, a felt piano that plays two notes and waits (D minor alone, F major at home); HENING = 60 BPM open fifth, clock tick, one high
  note every four bars; TEMARAM = 54 BPM deep D-minor pad, sub and a low walking felt line; LIDI = 88 BPM plucked
  pattern with kick and brush outside, one pad on the spotlight stage; PIKTO = 72 BPM soft sine plucks climbing a
  pentatonic. Moods: reflective / neutral = the lonely half, warm / hopeful = the answer, suspense = held dark pad,
  silence = real silence; accents `hangat`, `lembut`, `jatuh`. Bed ≈ 0.4.
- **Timing.** The reference episodes time everything with `at('phrase')`; counts such as "nanti ×3" come from
  `at('nanti', k)`.
- **Care.** These scripts touch tiredness and loneliness. End on rest, company or a next step. No self-harm imagery, no
  diagnosis, no "just be strong".

### TEDUH — quiet rooms at night
**Look.** Faceless figures (round head on a rounded body, no outline, one shade plane) in soft colours — coral, blue,
sage, sand, plum — inside deep green-teal rooms (`TD`). Warm, small light: a hanging bulb with a cone, a phone, a door.
Depth in three layers: blurred shoulders in front (a second SVG with `filter: blur(22px)`), the sharp scene, a hazy back
wall. Grade: teal multiply tint, lifted green blacks, strong vignette, grain 0.26.
**Type.** `'Teduh Caps'` Outfit 800 caps for captions (white, ONE cyan or pink word per line, hard drop shadow);
`'Teduh Serif'` Playfair Display italic for the closing thought (cream, the key phrase in lamp yellow); a small
letterspaced series line top-left with a lamp-coloured dot top-right.
**Kit.** `Sosok` (color, sit, s, dark, rim, lean, arm), `Bohlam` (bulb + cone + halo), sets `Warung` (three friends at a
table under the bulb) and `Kamar` (bed, city window, door on the right: `door` 0..1 opens it warm, `visitor` 0..1),
`TeduhDemo`; place builders `Ruang` (wall + floor), `Jendela`, `Pintu` (open 0..1 with its wedge of light), `MejaKayu`,
`Kasur`, and the ready outdoor place `Halte` (bus shelter under one bulb). The reference episode adds a phone card (`Layar`: contact list → one name "sedang mengetik…" → two message
bubbles) and small icons over a figure (broken heart, "!!", a speech tab).
**Signature moves.** The table under one bulb → push in on each friend in turn with an icon → cut to the same person
alone, lit only by a phone → the phone held up → the door opens and the room turns warm → serif line.
**Pitfalls.** Keep figures faceless (emotion = posture: `lean`, `arm`, light). At most three sharp figures per shot.
Foreground shoulders must stay out of the caption band (y 1320–1560).
**Reference.** `references/examples/TEDUH_Tempat-Cerita.tsx` (31.9 s).

### HENING — white tube figures on black
**Look.** Black stage, a hairline floor with a faint upside-down reflection, grey furniture. Figures are round white
tubes with a dark outline, a grey body and a lit core (`Tube`), a ball head. ONE accent (red `#E8303A`) for the thing
that hurts — the growing stack, the counter, the score line; ONE warm lamp for the thing that helps. Grade: vignette and
grain only; black stays black.
**Type.** `'Hening Mono'` JetBrains Mono 600 caps, wide tracking: panel labels top-left of each half, a counter
("NANTI ×3"), the closing sentence centred with its second line in lamp yellow, a small caption at the very bottom.
**Kit.** `Tube`, `Pose` + `mixPose`, `Tabung`, poses `SIT`, `SLUMP`, `WRITE`, `Meja` (desk + chair + figure + stack
`stack`, `red`, `lampOn`, `done` pile), `Garis` (label + growing line from `vals(u)`), `HeningDemo`; place builders `Panggung` (floor + reflection of its
children), `Tangga` (steps, some red), `PintuHening` (a door that opens warm) and the poses `STAND`, `WALK_A`, `WALK_B`,
`REACH`.
**Signature moves.** Top / bottom split with the SAME set in both halves; only the choice differs. A counter that ticks
on the spoken word; a line that keeps score; the bad half sinks while the good half ends by switching its lamp off; the
picture dims and one sentence stays.
**Pitfalls.** New actions need new `Pose` objects (11 points; keep limb lengths equal between poses or the figure
stretches during `mixPose`). Nothing coloured except the red accent and the warm light. No faces, no text on figures.
**Reference.** `references/examples/HENING_Menunda.tsx` (23.3 s).

### LIDI — the outline stick cartoon (2D)
**Look.** The flat-drawn cousin of the LIDI stickman in Motion 3D: an off-white round head with a hair cap and a tiny
face, a rounded bean body in one colour, hair-thin limbs with dot hands, one even dark outline. Two stages. OUTSIDE at
dusk (`Jalan`): gradient sky, a low sun glow, tinted clouds, a hazy far town, a shop whose windows and door are the
light source, spill on the pavement, string lights that breathe, a wet reflective road; figures get `rim` and `bayang`
(long shadow); a blurred lamp post and leaves in front; a cool-top / warm-bottom soft-light wash, vignette, grain.
INSIDE the head: a charcoal spotlight stage with one cone from above, dust in the light and a thought cloud (`Awan`).
**Type.** `'Lidi Text'` Nunito 800 for captions (white; the SPOKEN word sits on a green `#53D92E` box, later words 70 %),
`'Lidi Head'` Lilita One for shop signs and the word in the cloud.
**Kit.** `Lidi` (warna, rambut, mood datar · senang · kesal · kaget · sedih, armL / armR as hand offsets, kacamata,
sweat, rim, bayang, `duduk` to seat it), `Jalan` (papan, sub, tenda colour: any shop or building front), `Dalam` (any indoor place at dusk: window light,
ceiling lamp, optional board text `papan`), `MejaLidi`, `Awan`, `LidiDemo`. The reference adds `Balon` (speech balloon)
and the sentence-level caption that highlights the current word.
**Signature moves.** Outside: the circle of friends with balloons → inside: alone in the cone, the cloud names the
thought and turns red on the hard word → outside again at a different place (other sign, other tenda colour, other
company) → inside, the cloud answers.
**Pitfalls.** Never light the outside scene flat (see the rule above). Keep balloons ≤ 16 characters. The green box
must never wrap a word across lines (short sentences, ≤ 8 words).
**Reference.** `references/examples/LIDI_Lingkaran.tsx` (26.7 s).

### TEMARAM — gold-rimmed silhouettes
**Look.** Nearly black. People are solid silhouettes wrapped in `Rim` (two CSS drop-shadows: a 2 px bright edge and a
10 px warm bloom). Rooms are a few soft brown-grey shapes: a cold window, a red digital clock, a red wall, a tall shaft
of door light with a pool on the floor. A paper-mottle overlay, brown-gold multiply tint, lifted warm blacks, the
heaviest grain of the five (0.36).
**Type.** Type carries the line: a small italic `'Temaram Serif'` (Cormorant Garamond) phrase, then ONE word or short
phrase in `'Temaram Caps'` (Cinzel 600) set huge with a gold gradient and a hairline rule (`Judul`), optionally a third
italic line. A hairline frame with four dots (`Bingkai`) and a row of dots at the bottom that fills per beat.
**Kit.** `Rim`, `Bayang` (pose duduk · berdiri · jalan), `Bingkai`, `Judul` (kecil, besar, q, top, size, sub),
`TemaramDemo`; place builders `Latar` (haze + floor), `JendelaDingin`, `Berkas` (shaft of warm light) and the ready
outdoor place `Kota` (roofline in the rain).
**Signature moves.** A list where the small line stays and the big word swaps on each spoken item (CAPEK → MENGELUH →
GAGAL) over a red wall with rain; a quiet beat on black with dust ("DENGAR YA"); the walk into the light.
**Pitfalls.** No word-by-word captions here — the big words ARE the captions, so every spoken sentence needs its
`Judul` (check gate E by ear). Keep the figure above y 1250 so the title never covers it. Long words need a smaller
`size` (≤ 12 characters at 120 px, ≤ 18 at 84 px).
**Reference.** `references/examples/TEMARAM_Anak-Pertama.tsx` (25.8 s).

### PIKTO — pictograms on black
**Look.** Pure black, white pictogram people (a dot on a rounded block), hairlines, arcs, bars, lanes, a dashed finish
line with a flag. "Me" is white with a soft glow, "the others" are grey. No texture or colour; only a faint vignette
and 0.12 grain so the black is not flat.
**Type.** `'Pikto Text'` Inter 800, centred under the diagram: words not yet spoken are dim, spoken words white.
**Kit.** `Orang` (x, y, s, c, glow), `PiktoDemo`. Diagrams are drawn per episode with plain SVG (the reference has
comparison arcs, a progress bar, stairs that grow, three lanes to one finish line).
**Signature moves.** One diagram per sentence; things grow or draw on with the words (`strokeDashoffset`, bar height),
the figure hops on the spoken step, the slow lane still arrives.
**Pitfalls.** The diagram group is scaled 1.3 around the frame centre in portrait: keep content inside x 14–86 % of the
width. Captions sit at y 1240; nothing below it. This look is the easiest to make dull: every screen needs motion that
finishes on a word.
**Reference.** `references/examples/PIKTO_Kecepatan-Sendiri.tsx` (18.4 s).

