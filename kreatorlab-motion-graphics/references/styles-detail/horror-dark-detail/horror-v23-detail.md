# v2.3 horror detail — LAWAS, SUAR, LILIN, JELAGA full inventories

Open with `muse.read` before building any of the four in depth: shared HOROR/landscape/sound rules, then each look's full kit/set inventory including parts 2–3 places and props, LAWAS REKAMAN mode, per-look SFX extras, pitfalls, and reference episodes/demos.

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
