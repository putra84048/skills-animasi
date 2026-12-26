# SENYAP detail — full kit, sets, captions, sound, landscape, render cost

Open with `muse.read` before building SENYAP in depth: `Siluet` rig fields, `SENYAP_CAST`, kit/set inventories with anchors, caption sizes, SFX names, landscape placements, measured render cost, full pitfalls, reference-episode breakdown.

## SENYAP — cold moonlit silhouette horror (v2.1)

**Look.** A flat vector night, told almost without colour: a moonlit blue-grey world (sky gradient, a soft full moon with
a two-step halo, layered hills or a city skyline, mist bands rolling between the layers) against **warm practical light**
— a street lamp's cone, a bus cabin, a desk lamp, the seam under a door — that makes pure-black, **faceless silhouettes**
pop. People are read by posture alone (a hunched old guard, a girl with her head against a bus window, a figure standing
too still at the end of a corridor). Minimal and slow: long holds, slow push-ins and pans with real depth parallax, few
cuts, dissolves through black. Palette `SEN`: ink `#05070A`, night `#0B0F16 → #151C27 → #243041 → #3B495B`, horizon
`#6E7D8F`, mist `#AEB9C5`, hills `#56657A / #3A4759 / #252F3D / #151B24`, warm `#F2B35E` (core `#FFE7B6`, deep `#B8692D`),
cold `#8EA2B8`, tail-light red `#D2432F`, eyes `#F6F8FA`, ghost `#CFDAE5`, caption `#ECE6D8`, speaker label `#CDB98F`.
Gradients are allowed here (sky, light falloff, mist) — the flatness is in the shapes, never in the light.

**Pick it when** the story is modern/urban horror told as a series: a rule from an elder or a guard ("jangan…", "kalau
lewat tengah malam…"), a night bus, a kos, a hospital ward, an empty street, a window, a mirror, a lift — anything
where *a light, a reflection or a silhouette* carries the fear. Signals: malam, jam dua belas, kos, bus malam, jalan pulang, lorong,
lampu mati, kabut, kaca/cermin/pantulan, penjaga, perawat jaga malam, "jangan menoleh", "bagian 1 dari 3",
`[BERSAMBUNG]`. Folklore in a village with oil lamps and shadow play → **PELITA**; a teen story on a phone/group chat with
a cartoon protagonist → **MERINDING**; a legend told with wonder → HIKAYAT. Script: formula **HOROR** (shared/naskah
formula.md §13), tempo ±1.6 words/s.

**Type.** `'Sny Title'` = IM Fell English (series header, end card, time marks); `'Sny Text'` = Cormorant Garamond
(captions, speaker labels, "cerita fiksi"). Register them with `<SenyapFonts />` (the kit's own @font-face) next to
`<StyleFonts />`; `useSenyapFonts()` holds the frame until both have loaded.

**Cast and sets.**
- figure (`src/styles/senyap/figure.tsx`): `Siluet` — one rig for every person: `look` (`SiluetLook`: female, height,
  build, hair short/long/bun/pony/bob/bald + hairLen, headwear hijab/peci/cap/hood, garment shirt/jacket/dress/sarung/
  skirt/coat, bag backpack/sling, old = hunch) and `pose` (`SiluetPose`: base stand/walk/sit, view side/front (front =
  also the back view), phase (walk cycle), lean, tilt, **turn** 1 profile → 0 front → −1 other profile (the head turns on
  its own — a body seen from behind can look over its shoulder), hands {L, R} IK targets, seat, **mouth** (jaw flap for
  dialogue), shrug). Extras: `eyes` (eyesLevel), `ghost` (pale, translucent, fading to the feet; mask-composited so
  overlaps never show), `solid` (a ghost materialising into black), `rim` (warm edge from a light), `cast` (long ground
  shadow), `eyesOnly`. `SENYAP_CAST` (10 presets: sekar, darsa (peci, sarung, old), sosok (the apparition), ibu (hijab),
  raka, perawat, bapak, anak, kenek, nenek), `headLift(look, base)` (place close-ups by the head), `ik2`,
  `HandCloseUp` (sleeve + forearm + palm + fingers, `reach`, `grip`, `tremble`, warm rim).
- kit (`kit.tsx`): `SEN`, `TITLE`, `TEXT`, `SenyapFonts`, `useSenyapFonts`; camera `Shot` (one camera per set-up,
  `keys` [t, x, y, s] in absolute seconds, `fadeIn`/`fadeOut` = dissolve through black, `float` = handheld drift),
  `Layer z` (depth parallax: 0 sky … 1 subject … 1.3 foreground), `Svg`, `camAt`, `useShot`; world `Sky`, `Stars`,
  `Moon`, `Hills` (tree clumps + utility poles), `ridgePts`, `UtilityPole`, `MistBand` (CSS puffs, rasterised once and
  slid), `GroundFog`; light `lampLevel(t, {flicker, off, on})` (deterministic stutter ≥ 4.5 frames/state + death + revival),
  `LightCone` (cone + falloff + floor pool), `Glow`, `eyesLevel(t, at)`, `Eyes`; `Reflection` (glass pane with tint +
  sheen); screen `Grain` (lite = still), `Vignette`, `Black`, `SeriesHeader`, `SenyapCaption` (+ `DialogSpan`),
  `TimeMark`, `Bersambung`; maths `cl`, `seg`, `hash`, `rgba`, `mixHex`, `closedPath`, `polyD`, `lite`.
- sets (`sets.tsx`), each a stack of Layers sized to the frame, with anchors for placing people: `StreetSet` +
  `streetLayout` (kos facade, window 7 `win7` with `inWindow` slot + curtain, gate, wires, lamp post, wet asphalt, hedges),
  `RoadSet` + `roadLayout`/`roadAt` (winding hill road, valley city lights, guardrail, headlight cone, the bus at `busU`),
  `Bus` (side view, `cabin` light, `riders` heads incl. ghost, wheels turn with `dist`), `BusInterior` + `busSeatAt`/
  `busInLayout`/`busInPanes` (seat row with cloth headrests, tied curtains, rack, light strip, scenery scrolling past,
  per-pane `glass` reflections), `CorridorSet` + `corridorPt`/`corridorAt` (one-point perspective, `lights[]` per tube,
  doors with plates, warm `seam` under one door, moonlit end window, `variant` kos | rs), `RoomSet` + `roomLayout`/
  `roomChairAt` (view 'window': outside + mist + `mirror` + `glass`, curtains `curtain`, desk lamp; view 'door': bed,
  wardrobe, door ajar), `GlassShot` (the pane filling the frame: reflection close-up, `over` slot, over-the-shoulder
  foreground), `MirrorRoom` (what a night window reflects: dim lamp-lit room, black doorway, bed/wardrobe you can "name"),
  `ChairBack`, `CloseBackdrop` (bokeh + mist for profile close-ups, warm/cold), `CurtainShot` (warm curtain folds + glass
  strip for the hand climax), `MistPuffs`, `Bokeh`.
- Casting rule: one `CAST` object at the top of the episode (`hero: SENYAP_CAST.sekar, guard: SENYAP_CAST.darsa, …`);
  every shot reads `CAST.x`, so swapping a character is one line.

**Signature moves.**
1. **Eyes switch on** — two small white dots with a cold halo, three stutters then steady (`eyesLevel` + `eyes`); keep a
   `Siluet eyesOnly` copy above the darkening so they survive when the last light dies.
2. **A reflection that disagrees with the room** — `RoomSet`/`GlassShot`/`BusInterior` `glass` + `MirrorRoom`: someone
   behind the chair who is not in the room, an empty seat that is taken, a reflection that stays seated when she stands.
3. **A light that dies** — `lampLevel` flicker → `off` (corridor tubes far → near, the desk lamp, a bus cabin), with `off`
   SFX on each death; the warm seam under a door is the last light.
4. **Mist rolling across** — `MistBand` between hill layers, `MistPuffs` outside windows and at corridor ends, thickening
   (`mist`) as the story turns.
5. **The warm close-up at the climax** — `HandCloseUp` on `CurtainShot` (or any object in warm light), trembling.
6. **Silhouette lip-sync** — `mouth` flaps with the dialogue words; profile close-ups on `CloseBackdrop` with a warm rim.

**Captions.** `<SenyapCaption t pages dialog />`: Cormorant Garamond 500, 58 px (landscape 50), warm off-white with a
deep shadow, centred low (portrait top 1440, landscape H − 196), one short line at a time — pages `pagesFor(words, 5, 30)`;
spoken words brighten from 40 %. Dialogue = pages starting inside a `dialog` span `{from, to, who}`: italic, warmer, with
a tiny letterspaced speaker label between hairlines above ("— PAK DARSA —"). Series header `<SeriesHeader title part of
fiksi />` top-left (crescent mark + "JUDUL · BAGIAN 1 DARI 3", tiny letterspaced caps; `fiksi` adds "cerita fiksi"
under it for the first seconds). `TimeMark` for "00.05". End card `<Bersambung at next="Bagian 2 · …" />` (fades up from
black, letters rise, hairline, next part title, "cerita fiksi · nama, tempat, dan kejadian hanya rekaan").

**Labels.** No topic label: the header is the series title + part. Always fiction: invented names and places, the
"cerita fiksi" line on the end card; no gore, no real places or people accused, no mocking of religion or ritual.

**Sound.** `npm run style-sfx -- senyap` → 18 one-shots: `stinger` (dissonant reveal stab), `whoosh` (dark air),
`boom` (deep low hit), `heartbeat`, `creak` (door/floor), `footstep`, `steps` (four slow), `engine` (bus hum, 4 s),
`glass` (two taps on a pane), `buzz` (fluorescent tube + flicker), `off` (lights die: clunk + tink, hum cut), `wind`,
`ring` (eerie high ring for the eyes), `tick` (clock), `curtain` (fabric slide), `gate` (iron latch + squeal), `drip`,
`dong` (far low bell for the end card). `npm run style-score -- senyap …` → a slow D drone (D1 sub + D2 + A2 on long LFOs)
+ a dark mid pad (so phones hear it) + night air; neutral/reflective add a lonely felt-piano motif, suspense a far glass
shimmer, tense/dramatic a soft heartbeat pulse, dramatic an Eb rub, a D–Eb–Ab cluster and a dark riser into the next
section; `silence` sections are real silence. Plan `accents`: `sting` (reveal stab), `boom` (a light dies / a door),
`swell` (2 s rising cluster landing on `time`), `hush` (the bed drops to near-silence for 1.6 s — the held breath before
a reveal). Bed level `musicVolume` ≈ 0.5 + `auto-duck`. SFX density is low for a horror look: ≈ 25–30 cues/min (the
reference: 45 cues in 99.7 s), gains 0.12–0.45, every cue on a visible action; `sfx-guard` caps the rest.

**Landscape.** Every set re-lays itself out for 1920×1080 (`streetLayout`, `roadLayout`, `busInLayout`,
`corridorLayout`, `roomLayout` all branch on the frame): the kos spans the middle with the lamp on the left third, the
road runs across the width, the bus interior shows five panes, the corridor's walls fill the sides, the room's window
sits centre with the bed and wardrobe as side columns. Captions/header/end card read `useFrame()`. Hand-placed figures
use `fr.pick()`: profile close-ups at s ≈ 1.75 (portrait 2.7), `GlassShot` reflections at s ≈ 1.45 (portrait 2.3) with
the over-the-shoulder figure at the bottom-left corner. Wide reference: `Look-SENYAP-Wide`
(`npm run stills -- --comp=Look-SENYAP-Wide out/look 0.5 1.6 2.5 3.8 4.5 5.4 6.5 7.5`).

**Render cost.** SVG + CSS gradients only; no SVG blur filters anywhere (soft light and mist are radial gradients,
mist bands are CSS backgrounds slid by a transform). FULL adds a film grain re-seeded every 2 frames with a `screen`
blend; LITE keeps a still grain (no per-frame full-frame repaint). Everything else is identical in both.
Measured on the reference episode (Apple-silicon Mac, Chrome headless shell, 2 workers, 120-frame ranges, muted):

| range (frames) | content | FULL | LITE |
|---|---|---|---|
| 3000–3119 | corridor: four tubes stuttering and dying, pools, glows, end-window mist | ≈ 140 ms/frame | ≈ 75 ms/frame |
| 3840–3959 | glass close-up: mirror room, translucent masked ghost, over-the-shoulder figure | ≈ 100 ms/frame | ≈ 60 ms/frame |

The whole 99.7 s episode (5,982 frames, FULL, concurrency 3) rendered in 431 s wall including the 120 s sound mix; the
8 s demo renders in well under a minute. The costliest moments are many overlapping full-frame gradients that change
every frame (several lights flickering at once, the bus interior with three scrolling scenery layers): let lights die
one by one rather than all stuttering together, and keep `MistBand`s to two or three per shot.

**HALUS.** SENYAP does not read `"halus"` in project.json: every `Shot` already floats (slow handheld drift + a breathing
zoom) and its layers parallax, so the picture never parks; for a near-still frame pass `float={2}`, never 0.

**Pitfalls.**
- White eyes on a pale ghost disappear: materialise it to black first (`solid`) or give the eyes to a dark figure.
- A translucent figure must be composited as ONE shape — use `ghost` (masked group), never a translucent `color`.
- In a reflection the camera sits behind the person: offset her reflection from her real head (it would hide behind it)
  and backlight it (a `Glow` on the reflected wall behind her head) or the silhouette vanishes into the dark glass.
- Put the eyes of the final reveal in `GlassShot over` (`Siluet eyesOnly`) — a `Black` over the shot would eat them.
- A `Layer` style that sets `transform` overrides the camera; wrap moving content in an inner div instead.
- `MistBand` is CSS: it cannot be clipped by an SVG clipPath — use `MistPuffs` inside windows and corridor ends.
- Keep dissolves overlapping (next Shot starts ≈ 0.3 s before the previous ends): the frame dips toward black but is
  never empty; a hard 0-overlap fade leaves black frames at the boundary.
- Every `uid` unique per frame (Siluet, sets, Glow, LightCone own gradient/mask ids).
- Silhouettes read by posture: give every beat a pose change (a tilt on the warning, a turn on "menoleh", a shrug on
  fear, the jaw on dialogue) rather than more props.

**Reference episode.** `references/examples/SENYAP_Pantulan-Kamar-Ujung.tsx` (98.3 s, Bagian 1 dari 3): the kos at
night, the end window on the second floor lit with a figure in it, its curtain closing → Sekar walks home through the gang
after her night shift (wide, the camera tilting down from the lamp) → Pak Darsa at the gate ("Gordennya ditutup, ya, Nduk.
Jangan lihat kacanya lama-lama." — "Iya, Pak.") in a lamp-lit two-shot → close-ups: he glances up at her window, then
looks away and locks the gate in a hurry (no explanation: the action is the mystery) → the warm corridor, her door →
00.05, she writes at her desk → the corridor tubes die one by one, a figure at the end window → mist on the glass turns
the window into a mirror → the reflection: bed, wardrobe, herself… and someone standing behind her chair → she turns: the
room is empty → closer → her trembling hand on the curtain → she stands; in the glass her reflection stays seated, lifts
its head, its eyes switch on, the lamp dies → "Bersambung · Bagian 2 · Penghuni Lama". It is a complete starter
`src/Main.tsx` (compiles as is). Script and VO: original; the bundled test VO was made with macOS `say`.

