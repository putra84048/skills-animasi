# PENDAR detail — full kit map, poses, world/camera, text/grade, sound

Open with `muse.read` before building PENDAR in depth: kit/figure/sets inventories, `POSE`/moods/`PENDAR_CAST`, camera push/dissolve rules, `held`/`carried` and sitting rules, caption/bubble/`babak` detail, grade values, sound list, landscape, render cost, pitfalls.

## PENDAR — glowing stick people at night (v2.2)

**Pick it when** the script is about people and what they feel for each other, told softly: a contrast ("di depan orang
lain dia gagah, di depan pasangannya manja"), the quiet ways someone shows love (a father, a mother, an eldest child, a
partner), "tipe-tipe…" with a tender ending, a gentle reminder that closes on "jadi kalau kamu…". Signals: sayang,
pasangan, ayah, ibu, anak pertama, pulang, capek, manja, diam-diam, "padahal", "tapi begitu…". PENDAR vs **BATIN**: a
study or an experiment that explains the mind → BATIN; what two people do for each other, no study → PENDAR. vs
**SKETSA**: one person's inner monologue on a notebook page → SKETSA. vs **FLATLIFE**: bright consumer behaviour with
prices and charts → FLATLIFE. Not for horror (SENYAP / PELITA / MERINDING) and not for data.

**The look in one paragraph.** A black frame. The picture lives in a soft band in the middle (portrait y ≈ 600–1480;
above it the text, below it black for the platform UI). The world is near-black and cool — a night city of dotted
windows, a dark terrace, a plum living room — drawn as flat outline-less shapes. ONLY people carry light: round-headed
stick figures in cream / pale pink / pale blue with a thick ink outline, a soft glow around the body and a pool of light
at their feet; bystanders are grey and unlit. Warm light (a door opening, a porch bulb, a hanging lamp) is the emotional
turn, and the whole grade warms with it. Type: `'Pdr Serif'` = Playfair Display 600 for the spoken line (white, ONE
amber phrase), `'Pdr UI'` = Inter 800 for the chapter pill, bubbles and labels.

**Palette `PD`.** night `n0 #040509` → `n4 #1D2242`, city `kota` / `kotaDk`, interiors `plum`, `sofa`, `dinding`,
`lantai`, wood `kayu`; light `amber #F0A93A` (text accent only), `hangat #E9A860` / `hangatLt` (lamps, the inside of a
house), `jendela` (far windows); people `krem`, `pinkLt`, `biru`, bystander `abu`; ink `#120F16`; text `teks #F4EFE6`;
bubble `balon #E9E7E4`. Never add a saturated colour to a set: the amber phrase and the warm light must stay special.

**Kit map.**
- `kit.tsx` — `PD`, `<PendarFonts />` + `usePendarFonts()`, motion helpers (`eio`, `eout`, `ein`, `lin`, `bump`,
  `window01`, re-exported `ae`, `lerp`, `wiggle`), the camera `pendarCam(fr, {x, y, s}, t, {from, to, push, pan, float,
  seed})` + `<Stage xf>` (holds the glow filters), `bandY(fr)`, the editor `<Shots t shots>`, `<Grade t warm dim>`,
  captions `frasaPages(words)` + `<Teks t pages hot babak>`, `<Balon>` (speech bubble), `<Label>`.
- `figure.tsx` — `<Sosok t look pose mood dir blush gaze held carried glow rot>`, poses `POSE` (berdiri, gagah, lesu,
  duduk, dudukManyun, dudukCondong, dudukPegang, lambai, sorak, tunjuk, pegang, ulur, taruh, pikul, jongkok, rentang,
  malu) + `jalan(phase, lesu, beban)`, `mixPose`, `poseAt(t, keys)`, `hidup(pose, t, seed)` (breathing), `solve`,
  `headTop(x, y, pose, dir, scale)` and `handAt(...)` for anchoring bubbles and props, moods (netral, datar, senang,
  pejam, manyun, bangga, kaget, sedih, tidur, ketawa), `PENDAR_CAST` (dia, kamu, ayah, ibu, anak, teman, orang) and
  `<CastSheet />`.
- `sets.tsx` — `KotaMalam` (scrolling skyline, street lamps), `Teras` (+ `PINTU`, `KERANJANG`; `buka` opens the door,
  `lampu` the porch bulb, `isiKeranjang` is drawn inside the basket), `RuangTamu` (+ `SOFA`; `tv`, `lampu`), `Meja`
  (+ `MEJA`; hanging lamp), pieces `Cahaya`, `Lantai`, `Jendela`, props `Ransel` (named weights stacked on a backpack),
  `Ponsel`, `Piring`, `Sepatu`, `Hati`, `Zzz`.

**World and camera.** Ground line y = 0, up is negative y, a standing adult is ≈ 520 units; place a person with
`<g transform="translate(x 0)">`. `pendarCam` puts world (x, y) at the band centre: typical poses are `{x: 0, y: −280,
s: 0.9}` for two people (landscape s ≈ 0.82), `s: 1.0` for a close single. EVERY shot pushes in (`push` 0.08–0.12) over
its whole length with `to` = the next cut + 0.5, so the move is still running while the shot dissolves; add `pan` for a
walk or a reveal. No hard cuts, no shakes, no whip moves: shots melt (`Shots`, 0.45 s cross-dissolve, the outgoing shot
keeps playing under the incoming one). A hard cut (`cut: 'potong'`) is allowed once, on a punchline.

**People.** One line changes a person: `{...PENDAR_CAST.kamu, rambut: 'bob'}` (`rambut`: polos / ekor / bob / cepol /
jambul, `rok`, `kumis`, `peci`, `tinggi` for a child, `pendar` 0 for an unlit bystander). Keep fills pale. Legs are IK
(feet stay on the floor, a seat is `hip: [0, 130]` on the 104-high sofa), arms are FK; whatever is passed as `held`
follows the front hand and `carried` sits on the back, so a prop is never loose. Sitting people who face each other
need ≥ 500 units between them (`SOFA.kiri` / `SOFA.kanan`) or their feet cross. Wrap poses in `hidup()` so nobody is
frozen; change a pose with `poseAt` on the spoken word, never mid-phrase.

**Text.** `PAGES = frasaPages(words)` (one clause per page, ≤ 2 lines) and `<Teks t pages hot babak />`: `hot` holds
PHRASES as spoken ("udah makan", "tiap hari") — one amber phrase per line, the payoff of that line; `babak` =
`[{from, label}]` chapter pills, 1–3 words in caps that name the turn (SEHARIAN · TAPI · DIAM-DIAM · JADI), switching at
the cut. Bubbles (`Balon`) are what people SAY in the scene, not the narration: ≤ 22 characters, tail at `headTop()`,
at most two at once, each with a `pop` cue. No end card: the last shot holds 1.5–2 s and `Grade dim` fades it out.

**Grade.** `<Grade t warm={…} />` sits above `<Shots>` and below `<Teks>`: letterbox fade, vignette, grain (FULL only)
and the warm wash. Drive `warm` from the script: 0 in the lonely / outside half, 0.4–0.5 when a lamp or a door light
comes on (same easing as the set's `lampu` / `buka`), 0.8–0.9 for the last shot.

**Sound.** `npm run style-sfx -- pendar` → 16 one-shots: `pop`, `pop2` (bubbles), `step`, `steps`, `door`, `thud`,
`stone` (a weight lands), `chime`, `heart`, `glow` (a light comes on), `whoosh` (dissolve, keep ≤ 0.1), `switch`,
`ping`, `sigh`, `tv`, `snip`. `npm run style-score -- pendar plan out.wav`: 66 BPM night lo-fi felt piano; moods
`reflective` / `neutral` = the lonely half (piano only), `warm` / `hopeful` = the home half (plucked answer, brushed
pulse), `suspense` = one held pad; accents `hangat` (warm swell on a door or lamp), `lembut` (one high note on a tender
moment), `jatuh` (a weight put down). Bed level ≈ 0.4. 20–30 cues per minute is plenty.

**Landscape.** Reference: `Look-PENDAR-Wide`. The band is the whole width (text at the top, y 34), every set is ±1500
wide; use a second scale per shot (`fr.pick(0.9, 0.82)`).

**Render cost.** Pure SVG. FULL blurs one glow group per person and the lamp halos (SVG gaussian blur) and adds grain;
LITE (`renderQuality()`) swaps the blurs for flat translucent shapes and drops the grain. Reference episode (1980
frames, Apple-silicon Mac, FULL): 113 s in all including the sound mix.

**Pitfalls.**
- A dissolve renders two shots at once: keep each shot to ≤ 3 lit people.
- `at('dia nanya')` matches the first place those words stand together — check the printed word list, the script
  repeats small words ("dia", "udah") a lot.
- Do not put text inside the band's top 120 px (the fade eats it) and nothing at all below y 1480 in portrait.
- The demo (`Look-PENDAR`, 8 s) is a QA sheet: write a new script and new scenes for every video.

