# STYLES detail — 08-dark-reflective-and-v23-horror

Open with `muse.read` when building one of these looks.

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

## The four v2.3 horror looks: LAWAS, SUAR, LILIN, JELAGA

Built from TikTok references the owner picked. They follow the HOROR formula and the rules of SENYAP / PELITA /
MERINDING (fiction chip, original names, no gore, slow build, one reveal, BERSAMBUNG card). **Landscape** works through
the wide camera poses (LAWAS and SUAR take `[portrait, landscape]` pose pairs, LILIN and JELAGA use `camXf`): give every
shot a wide pose and check wide stills. **Sound:** `npm run style-sfx -- <lawas|suar|lilin|jelaga>` and the same name
for `style-score`. Each has its own bed: LAWAS = 50 BPM low drone, slow bronze notes on a five-tone scale and a gong
every fourth bar (tense: a hand-drum heartbeat); LILIN = a slightly out-of-tune music-box lullaby that thins out, then
stops; SUAR = a low drone with a far engine pulse, wind and one high ring; JELAGA = mains hum, static and a two-tone
warning signal when tense. dramatic = a dark riser into a cluster in all four; silence is real silence. Accents:
`sting`, `boom`, `swell` (and `styleHits` `hit` for LAWAS / LILIN). One-shots: LAWAS and LILIN keep the PELITA set,
SUAR and JELAGA the SENYAP set. Bed ≈ 0.5. **The place comes from the script:** the well, the front room, the forest road and the
Javanese middle room are examples — build the place each story names from the look's pieces.

### LAWAS — paper cut-out kampung, Java in the 1990s
**Look.** Everything is cut from mottled craft paper (a world-anchored mottle + a lens-anchored fibre overlay in
`Stage`). Jointed paper dolls with brass pins at shoulders and elbows, printed cloth (`Pola`: titik, lurik, parang,
kotak, kawung, kembang), big round heads with dot eyes (white rings when scared). Warm brown and cream by day and dusk,
deep navy at night; `Bingkai` adds a heavy vignette, a dark band on top and a dark foot. `Remang` is the night: darkness
with one warm hole at the oil lamp (`flicker`, and let it die at the end).
**Type.** `'Lws Label'` Courier Prime Bold on paper strips (`Strip`, series `Label` at the top with "BAGIAN n DARI m ·
CERITA FIKSI" for the first seconds, tilted `PlaceTag` for place and year); `'Lws Text'` Inter 700 white sentence
captions around 65 % of the height (`Caption`: dialogue windows turn cream italic in quotes, `seram` words red).
**Kit.** `kit.tsx` (palette `LW`, `cam` + `Stage`, `Bingkai`, `Remang`, `Strip`, `Label`, `PlaceTag`, `Caption`,
`Bersambung`, `Rekaman`), `doll.tsx` (`Boneka` with mood tenang · senyum · kaget · takut · sedih · marah · merem, view
front | back, armL / armR [shoulder, elbow] degrees, `hold`, `LAWAS_CAST`: simbah, ibu, bapak, mbah, ratri, bocah, mbak,
pakde; `Sosok` with `q`, `near`, `ulur`; `LawasCastSheet`), `sets.tsx` (`RuangTengah` with `pantulan` drawn inside the
mirror and `pintu` inside the doorway, `ROOM` anchors, `RumahLuar` siang · senja · malam, `Teplok`, `Jarik`, `Gong`,
`Tampah`; place builders `Bilik` — an empty room to furnish: `dinding` tembok · gebyok · gedek, `lantai` tegel · tanah ·
papan, `gelap`, furniture as children — `JendelaKayu` (`buka` 0..1, `luar` drawn in the opening), `Dipan`, and the
ready outdoor place `JalanKampung` siang · senja · malam with a `children` slot on the path).
More places and props (from parts 2–3 of the series): `KamarRatri` (a child's sleeping place, night or morning) with
`BantalDekat` (pillow close-up), `DindingJendela` (the house wall with a window from the yard), `BelakangRumah` +
`Makam` (the yard behind the house with a small grave; `kain` lipat · bentang lays a jarik over it), props `Lipat`
(folded cloth), `Paku`, `SinarJendela` (sun shaft), `FotoSri` (framed photo), `Sisir`, `Dingklik`, `TanganKecil`.
`cam(..., {linear: true})` gives a constant-speed push (use it on every shot: an eased push goes flat at both ends);
`Bersambung` takes `kata="TAMAT"` for the last part and `cepat` for a fast entrance.
**Sound.** `npm run style-sfx -- lawas` → the PELITA set plus `pita` (tape start), `desis` (tape static), `kain`
(cloth pulled), `gong` (far gong), `ketuk` (kentongan).
**REKAMAN mode.** `<Rekaman t mode clock from date />` over any shot: scanlines, PLAY / REW / PAUSE / REC, a running
timestamp, tracking bands. Use it for a "found tape" episode: REW to go back, PAUSE on the detail.
**Signature moves.** The object of the pantangan in close-up with a small hand reaching; the place-and-year strip; the
mirror that shows what stands in the doorway behind; the lamp shrinking the room; the long pale arm.
**Pitfalls.** Every `Boneka` and set needs a unique `uid` (pattern ids). Captions sit on the dolls' bodies by design,
so keep faces above y 1200. A held object rotates with the forearm: counter-rotate it (see `Lipatan` in the reference).
**Reference.** `references/examples/LAWAS_Jarik-Simbah.tsx` (66 s); demo `Look-LAWAS` (6 s: cast, night scare, tape).

### SUAR — the night road
**Look.** Outline-less faceted figures: every form has a lit half and a 20 % shaded half; `siluet` 0..1 turns a figure
into a black shape — the thing the light has not reached. The world is layered blue-black silhouettes in fog; LIGHT is
the actor: `Glow` halos, `Beam` cones, a headlamp, a mirror, a street lamp. `RedWash` on the two or three scare beats.
**Type.** `'Suar Text'` Manrope: a thin letterspaced `Header` ("TITLE • PART n", "CERITA FIKSI"), bold white captions
at 72 % with yellow `hot` words and red CAPS `seram` words, optional speaker label, `Tamat` end card.
**Kit.** `kit.tsx` (`SU`, `cam` with `shake`, `Stage`, `Glow`, `Beam`, `Fog`, `Vinyet`, `RedWash`, `getar`, `redup`),
`figure.tsx` (`Tokoh` with mood tenang · kaget · takut · curiga · marah, helmet, glasses, `rim`, `legs`; `SUAR_CAST`:
dimas, raka, sinta, pakWiryo; `Motor`, `Pengendara`, `Spion`), `sets.tsx` (`JalanHutan` with `far` slot and `marker`,
`JalanSamping`, `LampuJalan`, `Siang`, `VP`; place builders `RuangGelap` — a room under one hanging bulb: `level`,
`jendela` with a `luar` slot, `pintu`, figures as children — `Gang` (alley head-on, `far` slot at its end) and
`Gubuk` (roadside warung / pos from the side, `papan` = sign text; draw it over `JalanSamping speed={0}`)).
More places and props (from parts 2–3 of the series): `WarungMalam` (a lit roadside warung as a full set), `TepiJalan`
(a foggy roadside), `Tikungan` (a bend under the pines, night or `siang` for a flashback), `Kota` (city silhouettes
with lit windows and a street lamp), the black follower `Sosok` and `Bonceng` (on the pillion), `MotorSamping`,
`MotorBelakang`, walking legs `Kaki`, props `Patok` (kilometre post), `Paket` (`tua` = old) and `PaketDekat` (label
close-up), `Tugu`, `HelmRetak`, `Ponsel` (an order card on a phone). `Tamat` takes a `line` for the last part.
**Sound.** `npm run style-sfx -- suar` → the SENYAP set plus `lampu` (headlight on), `sein` (turn signal), `lewat`
(vehicle passing), `rem` (brakes), `klakson` (far horn).
**Signature moves.** Head-on ride with centre dashes running at the camera; the mirror close-up where one light
appears, then goes out; the follower as a black shape whose wheels do not turn; the passenger behind the shoulder.
**Pitfalls.** Draw the rider (`Tokoh legs={false}` at translate(0 −130) scale 0.86) BEFORE `Motor`. Gradient ids must
be unique per `Glow` / `Beam`. Keep the bottom third dark: the caption sits there.
**Reference.** `references/examples/SUAR_Lampu-di-Belakang.tsx` (59 s); demo `Look-SUAR` (8 s).

### LILIN — clay kampung
**Look.** Plasticine figurines in a small night diorama: each form is a soft-shaded lump (`Clay` radial gradients,
light from the upper left), a cold moon rim, thumb-print grain over the frame, far and near layers out of focus
(CSS blur), ONE warm lamp against cold blue. The reference trend is AI 3D clay; this is a drawn imitation — say so if
the buyer expects photoreal clay.
**Type.** `'Lilin Head'` Lilita One for the chunky yellow title with a dark outline; `'Lilin Text'` Nunito 900 white
captions with a dark stroke, yellow `hot` and red `seram` words.
**Kit.** `Clay`, `Lempung` (mood, gaze, baju, pale, dark), `SumurMalam` (lamp, rise, ember, penuh, goyang, gentong),
`LilinDemo`; place builders `Diorama` (outdoor night base with an optional lamp), `Gumpal` (one shaded clay lump from
an ellipse or a path: any prop is a few of these) and the ready indoor place `Dapur` (kitchen with a clay stove).
More places and props (from parts 2–3 of the series): `Sumur` (the well at night, dusk, morning or "long ago": water
over the rim, ripples, rope trembling or still, dry cracked ground), `DapurRumah` (kitchen with back door and bolt,
window, gentong, a door gap, a trail of wet footprints), `KamarTidur` (bed, mat, table lamp, doorway, window), props
`Pelita`, `Gentong`, `Gayung`, `Kendi` (upright, upside down, wet), `Gelas`, `Jejak` (wet footprints), `Berlutut` (a
kneeling figure); `Lempung` takes arm poses, an old-woman variant and closed eyes.
**Sound.** `npm run style-sfx -- lilin` → the PELITA set plus `timba` (well pulley), `cebur` (drop into deep water),
`tetes` (drips in the shaft), `tanah` (thud on earth), `bisik` (a breath from the well).
**Reference.** `references/examples/LILIN_Sumur-Belakang.tsx` (44 s); demo `Look-LILIN` (12 s).

### JELAGA — the soot room
**Look.** A grimy, stained, sepia room like an old photograph (`RuangKusam` + a multiply grime overlay + grain), and in
it very simple people: a round BLACK head with white eyes and brows, stick-thin black limbs, one flat piece of
clothing (`Hitam`). The story is told like a public warning: an amber banner with lines that light up as they are
spoken, status chips pinned on the picture ("LISTRIK: MENYALA", red while something is still wrong).
**Type.** `'Jelaga Head'` Barlow Condensed SemiBold for banners, chips and the series line; `'Jelaga Text'` Inter 600
for plain white captions with `seram` words in soft red.
**Kit.** `Hitam` (mood tenang · curiga · takut, rambut kuncir · pendek · kerudung, armL / armR hand positions, `hold`,
`dark`, `bodiless`), `Chip`, `Tetangga` (off 0..1), `RuangKusam` (lamp, jendela), `JelagaDemo`; place builders
`RuangKosong` (empty grimy room + hanging lamp), `JendelaKusam`, `PintuKusam` and the ready outdoor place `LuarKusam`
(a street under one lamp). The reference adds
`Kartu` (the broadcast card).
**Signature moves.** The card with three rules; lights going out across the street one by one; the lamp, then the
phone, switched off (the chips follow); a second black head at the window.
More places and props (from parts 2–3 of the series): `KamarIbu` (a bedroom whose door can stand ajar onto the living
room, light under the door, table, bed, curtained window, dawn), `JalanKusam` (the street at night or dawn: a candle
in an upstairs window, smoke, a street lamp, moon), `TerasKusam` (front terrace), figures `Sosok` (poses lutut · duduk
· rangkak, closable eyes, rim light) and `Bayang` (the featureless shadow), props `Ponsel` (face down with a line of
light), `PonselTegak`, `KorekApi`, `KotakKorek`, life `Napas` (breath) and `Debu` (dust).
**Sound.** `npm run style-sfx -- jelaga` → the SENYAP set plus `sirene` (emergency signal), `statis` (radio static),
`saklar` (wall switch), `ketuk` (three taps on glass), `seret` (something dragged outside).
**Reference.** `references/examples/JELAGA_Jangan-Ada-Nyala.tsx` (42 s); demo `Look-JELAGA` (12 s).
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠
