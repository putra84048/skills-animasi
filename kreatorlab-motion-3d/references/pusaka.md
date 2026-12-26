# PUSAKA — a historic place as a cinematic 3D documentary (working name, style candidate 26)

**In this package:** the PUSAKA kit in `kits/pusaka/` ([KIT.md](../kits/pusaka/KIT.md)), added to a starter project by
`node SKILL_DIR/new-project.mjs <folder> --kit=pusaka`. One structure with a film: a terraced temple on a volcano's
slope, `example/Besakih.tsx` "Pura Besakih, 1963" (51.6 s, narrated). The structure shows how to build; it is not a
menu. **The script decides, not the kit.**

## Identity

A short documentary about ONE place that still stands (or once stood): a temple, a candi, a fort, a palace, an old
mosque, a ship, a bridge. Built to real scale from parts that can be counted, seen at one time of day under a low sun,
with mist in layers, read through the four views of a working drawing. One thing happens to the place (an eruption, a siege, a flood, a
fire, a rebuild) and the film shows the place before, during and after. No characters, no faces: people are small
figures far away. Text has no boxes.

**Good topics:** "kenapa pura ini selamat?", "candi ini disusun tanpa semen", "benteng yang tak pernah jatuh", a ship
and its voyage, a palace and the night it burned, a bridge older than the republic. Indonesian subjects first.
**Not for:** a person's life (needs a face → CINÉSTORY, CHRONICLE), how a modern structure carries load
(INFRASTRUKTUR), a building going up step by step (BUILDFORGE, TIMEFORGE), an object on a table (ULIK), pure data.

How it differs from CHRONICLE: CHRONICLE tells history with silhouettes, maps and many scenes. PUSAKA stays at one
place, fully modelled and lit, and reads it like a set of working drawings: plan, elevation, section, perspective.

## The flow

The master flow in SKILL.md, unchanged. **Door A** (a topic or an idea): 1 Naskah → 2 Look check → 3 Voice →
4 Production → 5 Revisions. **Door B** (a VO, with or without its script): straight to production, zero-prompt.

- **Naskah**: six beats as a table, plus a facts-and-sources table (every number on screen has a row).
- **Look check**: three stills of the opening beat (`stills.mjs … 1.2s,<front elevation>s,<perspective>s`), no voice.
- **Voice**: one clip per beat; with ElevenLabs make the opening clip first for the buyer to hear, then the rest.
- **Production**: `voice()` from the recording's times, the views from the anchors, stills inside every view, then
  `render-final --cuts=<the film's CUTS>` (the views are hard cuts; the QA gate needs them declared).

## Fixed (what makes every film read as PUSAKA)

1. **Scale in metres, parts that can be counted.** Tiers, steps, pillars, statues, windows. Constants at the top of
   the structure file. In the whole-subject frame a viewer must be able to count something.
2. **One low sun.** Elevation 10–24°, from the side, intensity 3.6–4.6; one side of the subject clearly darker. The
   mood sets carry these numbers; do not flatten them with extra lights.
3. **Mist in three layers** (`Kabut`): in front of the lens, behind the subject, far. A band of it must be visible
   BEHIND the subject in the whole-subject frame.
4. **The camera reads the place like a set of working drawings.** A film is a list of views, each named on
   screen like a sheet: **DENAH** (straight down), **TAMPAK** (square on a face), **POTONGAN** (square on a cut),
   **PERSPEKTIF** (high three-quarter), **DETAIL**, and named walks (SELASAR, SUMBU). The views change on the
   sentence (see 4b). Long lens (FOV 26–34; up to 42 inside a corridor). No hand-held drift, no shake, no orbit, no
   free float from the ground to the sky. `pandang(VIEWS, t, END)`; the tag is `Pandangan`.
4a. **Every move belongs to something in the picture.** Inside a view the camera does one of these, and a film
   uses at least four different ones, never the same one twice in a row:

   | Move | What it follows | How |
   |---|---|---|
   | **Lipat gambar** | the drawing itself: the elevation folds up into the plan (the closing move) | `jalur: engsel(…)` |
   | **Susur** | a row of the same thing: arches, doors, pillars, statues | a straight track along the face, or a walk inside the gallery |
   | **Naik / turun** | something tall or deep: a tower, a mast, a shaft | a straight vertical track, the measure drawing with it |
   | **Ikut tanah** | the cut: the camera sinks with the ground into the section | `jalur: (k, t) => …` from the same function that moves the ground |
   | **Ikut gerak** | what moves: vapour rising, a lava front, magma, water filling | `jalur` keyed to that event (`ikut(…)`) |
   | **Tembus sumbu** | the axis of the place: up the stairs, through the gate | a straight flight along the axis, through an opening |
   | **Sejajar** | a line of people or things in front of the subject: a barricade, a quay | a low track parallel to it, the subject behind |
   | **Diam** | the heaviest moment (a prison, a death toll) | a held frame with a barely visible push |

   A move with no reason in the picture is cut. Choose the move from what the sentence is about.
4b. **Views hand over by "ganti lembar", never by a bare cut.** A sheet of mist with an accent line on its leading
   edge and a faint drawing grid sweeps the frame (`Sambung`); the cut sits under it while it covers everything,
   about a third of a second each side. The sweep runs the way the incoming view moves (`masuk`: up for a climb or
   rising vapour, down for the ground sinking, sideways with wind or a track) and takes its colour from the scene
   (`tirai`: pale for vapour, dark blue for the dark years, dust for a fight, gold for a restoration; default the
   mood's mist). One soft whoosh per handover. The cuts are still declared to the QA gate (`--cuts`). Two views
   that are one continuous move are marked `sambung` and get no sheet.
5. **The opening finds the place from far away.** The first view is **TAMPAK JAUH**: level with the subject (never
   from above, never low and close), 400–650 m back on a long lens (FOV 20–24), the subject small in its land with
   what looms over it (a mountain, a sky, a town) and layers between (trees, mist, roofs); one slow straight push
   that lands (`halus: "tiba"`), the title block over the sky. The second view cuts to the front elevation. The
   plan (DENAH) is kept for the END: the last move folds up from the elevation to the plan (`engsel`) and the
   outline draws itself (`garisDenah`). Keep the sightline of the first view clear in `skip`.
6. **The whole subject once**, in PERSPEKTIF, by second 6–9, and again near the end.
7. **One real cut**: the ground or the structure opens and the section stands in front of the viewer (a basement, a
   foundation, a hold, the layers under a floor), 2.5 s or more, on the sentence that explains the cause. A glow
   through the skin ("sinar-x") only where nothing can be cut (inside a mountain).
7a. **The time rail** (`RelWaktu`) down the left edge carries every year the script names; its marker slides to
   the year being told.
7b. **The engineer's measure** (`ukurSvg` + `ukurText`): gold dimension lines with real, sourced numbers on the
   structure. At least one per film, never an unsourced one.
7c. **The house grade** is `GRADE.tealEmas` (teal shade, gold light, firm contrast) on `Post`.
8. **Type like a drawing's title block, without boxes.** Title: left-aligned, an accent rule, a mono line
   ("SEMARANG · 1907", JetBrains Mono 32 px), then the name in Barlow Condensed ExtraBold capitals 216 px, each
   line rising from behind its baseline. Labels: a glowing dot, an elbow line that draws itself, mono capitals
   36 px. Numbers: Barlow Condensed with the unit in mono. Captions: Plus Jakarta Sans 800, 60 px, at most four
   words, key words in the accent, placed just under the subject. A soft dark veil (`Selubung`) behind text where
   the picture is bright. Nothing under 21 px. Never a centred serif year over spaced capitals.
9. **In and out by a dip to dark.** Never a white flash.
10. **Facts on screen = facts in the script**, each with a source in `naskah.md`. A weak claim is softened in the
    script, not stated as a number on screen.

## Free per film (take a different one each time; note it in BRIEF.md)

| Mood (`SUASANA`) | Light | For |
|---|---|---|
| `senjaAbu` | warm low sun, violet sky, grey mist | volcano, fire, siege |
| `fajarKabut` | peach horizon, blue shadows | ships, rivers, terraces |
| `siangBatu` | hard noon shadows, deep sky | candi, forts, palaces |
| `malamLampu` | moonlight, warm windows | ports, towns, palaces at night |

Also free: the subject and its land (slope, plain, coast), the accent (from the mood), the event, the camera path.
Two films in a row differ in mood, land and opening frame. A series (Part 1, 2…) keeps all three.

## The six beats (40–65 s)

| Beat | Views | On screen |
|---|---|---|
| 1 Hook | TAMPAK JAUH (far, level, long lens) → TAMPAK DEPAN → PERSPEKTIF | the title block; the question |
| 2 What it is | a walk (SELASAR, SUMBU) or a susur along a face | the count, who built or kept it |
| 3 How it works above ground | POTONGAN MELINTANG, a TAMPAK climbing the part | air, water, light drawn as lines; a measure |
| 4 The secret | POTONGAN A–A sinking with the ground → DETAIL following what moves | the real cut: what is under or inside |
| 5 The event | the same POTONGAN held still → a low track along the people (sejajar) | the date on the time rail; the picture darkens |
| 6 After | TAMPAK DEPAN (grey) → PERSPEKTIF (gold) → folding back up to DENAH | the last year; dip to dark |

`END = S.end + 2.2`. A view lasts 2.5–10 s. An important moment (a number, a label, the cut) stays about 2.5 s.

## Look check: what the three stills must show

`node scripts/stills.mjs out/cek 0.4s,<front elevation>s,<perspective>s <Id>Preview`

1. **TAMPAK JAUH**: the subject small and whole in its land, level, something larger behind or above it, at least
   two layers in front of it (trees, mist), nothing blocking it, the view tag "01 TAMPAK JAUH" and the corner marks.
2. **TAMPAK DEPAN**: square on, the subject symmetrical or level, nothing cropped at the sides, one lit side and
   one shaded side, haze behind.
3. **PERSPEKTIF**: all of it in the portrait frame, something countable, a mist band behind, the time rail.

## Sound

Narration: a calm documentary voice, one clip per beat. Music moods from the sound plan: `misteri` → `tegang` at the
event → `hangat` after. One effect per moment and few (4–7 a film), each on a time the picture already uses and in a
gap of the voice; give effects that matter an ElevenLabs `prompt` (a gong, a blast, a hiss).

## Pitfalls already met → what fixed them

- **Mist as slanted streaks** → billboards rotated at random; keep their rotation within ±0.15 rad.
- **A glow or stream that looks like pale paint** → too dim after tone mapping; hot colours need 2–7× and must sit
  on `FX_LAYER`.
- **The sinar-x conduit as a solid pink pillar across the foreground** → opacity ≤ 0.3, depth no more than the
  mountain's height, the shell fading out below a quarter of the height.
- **A label running off the frame** → the point moves with the camera; choose `dx` from where the point is DURING
  the label's window, text toward the centre.
- **The far mountain as a flat grey cut-out** → haze far enough (`hazeFar` ≥ 6000 for a peak 3.5 km away), gullies
  in the flank, colour mixed toward the haze.
- **A walk inside a gallery showing the void behind a wall** → keep the lens between the pillars and the wall, near plane 0.3, and stop before the end pavilion.
- **A flight along the axis ending with a shrine filling the frame** → stop two terraces earlier.
- **A TAMPAK cropped at the sides** → the long lens needs distance: 130 m for a 20 m face.
- **A view blocked by trees or houses** → every camera position needs a clear sightline; add its corridor to `skip`.
- **The view tag under the time rail note or the source line** → the tag sits at y 1578, the rail ends at 1240, the source line at 1650.
- **The QA gate stopping on LONCAT** → the cuts were not declared (pass `--cuts`), or something starts at full strength in one frame (a flash, a walker looping back): ramp it over a third of a second.
- **A handover that feels like a slap** → the sheet is missing or sweeps against the motion of the next view; set `masuk` to that motion.
- **Front faces all in shade** → the sun too far to the side; bring its azimuth 20–30° toward the camera.
- **People like pegs** → keep them far, seated or on stairs, in rows; never within 12 m of the lens.
- **Darkening the day by changing the sky per frame** → the sky light is baked; darken with exposure and a
  multiply layer in the overlay instead.

## Quick revisions

- "Kurang sinematik" → lower the sun 3–5°, one more mist band behind the subject, a slower push.
- "Kelihatan mainan" → more countable detail, check the metres, people smaller and farther.
- "Teksnya susah dibaca" → a stronger veil or move the captions onto a dark area; never a box.
- "Terlalu gelap" → exposure +0.1, `envIntensity` +0.15.
- "Kecepetan" → the beat is short for its sentence; lengthen the pause in the script, not the camera.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠