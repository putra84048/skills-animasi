# STYLES detail — 07-senyap-pelita-merinding-pendar

Open with `muse.read` when building one of these looks.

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

## PELITA — oil-lamp shadow-theatre horror (v2.1)

**Look.** Kampung folklore horror told the way an oil lamp tells it: a warm **backlit screen** (deep brown edges →
amber → a gold core around the light, soft vignette, fine film grain) on which **realistic black silhouettes** play —
stilt houses, palms, randu and bamboo, an elder lying on her mattress, a girl with a backpack, a cat, a hand on a lidi
stick, a door with a seam of light. **Light IS the story**: every shot has ONE light (a pelita, a candle, a floating
fire, a lit window) that sets the glow centre, flickers, throws **huge shadows on the wall** and **long shadows on the
ground**, can freeze ("api tegak") and can die. Depth comes from layers: far silhouettes hazy brown, near ones pure
black, slow parallax pushes. Captions are clean white sans on the dark floor band; a series header in letterspaced serif
caps sits centred at the top; the part ends on a **"Bersambung"** card. One colour element per scene at most (white salt
grains, a pale lidi stick, a cool moonlit window, cat eyes, the flame itself).
Palette `PLT`: void `#050201`, edge `#241009`, rust `#672A0F`, ember `#A94A15`, amber `#DB852D`, gold `#F4B857`, core
`#FFE5AC`; ink `#070302` (silhouettes; `inkAt(depth)` fades them toward hazy brown), wall shadow `#1E0B04`; text cream
`#F6EAD5`, speaker label `#E9A44E`, dialogue `#F3C47F`; accents salt `#FBF4E6`, moon `#A9B6C6`, veil `#ECE4D6`.
Light tones `TONES`: `amber` (lamp, default), `dusk` (low, browner), `fire` (hot orange), `moon` (cold night).
**NOT HIKAYAT:** no carved/perforated wayang puppets, no rods, no gunungan, no lontar, no banana-trunk stage, no static
kelir — PELITA is cinematic shadow storytelling with a moving camera, real light falloff and believable people.

**Pick it when** the story is **kampung / folklore horror**, usually a series: a pantangan (rule) from an elder, a stilt
house, a sick or sleeping elder, a voice calling at night, something under the house, a floating fire in the trees, a cat
that knows, a lamp that flickers or dies, "jangan …", "kata Nenek…", "lewat tengah malam", "dari kolong rumah", "api",
"pelita", "lampu padam", "bayangan". Formula: NASKAH §13 HOROR (`JUDUL: … · BAGIAN 1 dari 3`, a dialogue line with a
NAME label, `[BERSAMBUNG] Bagian 2: …`). City/modern horror (bus, hospital, kos corridor) → SENYAP; teen horror on a phone
and group chat → MERINDING; a legend told with wonder (no horror) → HIKAYAT.

**Type.** `'Plt Head'` = Cormorant Garamond 500–600 (series header in letterspaced caps, end card "Bersambung", title
card); `'Plt Text'` = Manrope 600/800 (captions, speaker labels). Render `<PelitaFonts />` once and call
`usePelitaFonts()` (holds the frame until both families load) — the families are registered by the kit, not by
`<StyleFonts />`.

**Cast and sets.**
- `props.tsx` — silhouettes, all filled with `currentColor` (so any of them can also be drawn as a wall shadow):
  - **Person rig**: `Person {look, pose, x, y (ground), s, flip, t, breathe, eye, c}`; `rig(look, pose)` → joints
    (`hand`, `wrist`, `head`, `pelvis`) for attaching props. `Look {kind: man|woman|elder|elderM|child|teen, hair
    short|bun|long|tied|bald|hang, hat peci|caping, veil 'ink'|'white', wear pants|sarung|kain|dress|shorts, bag, hunch,
    build, reach}`. `POSE` library: `stand, standStill, standLookUp, stoop, reach, simpuh (sitting on the heels), sila
    (cross-legged), sitLegs, hug, kneel, crouch, lie, lieChest, propped`; `walk(t, {hz, stride, sneak})`;
    `mixPose(a, b, q)` (lie → sit up, sit → lie down). Side-view profile heads (nose, lips, chin) read as people at any
    size. Presets `CAST_PELITA` (nenek, nenekVeil, kakek, om, pemuda, gadis, gadisTas, ibu, anak, anakPr, petani);
    declare the episode's cast in ONE `CAST` object.
  - `Sleeper` (someone lying on a thin mattress with pillow + blanket; `breath` 0 = the uncanny still beat; `eye` glint),
    `Sosok` (too-tall thin figure, hair hanging over the face, long arms — never a face, never gore), `Cat` (`pose` sit |
    walk | arch with hackles and puffed tail; `tail` 0..1 — 0 = no tail; `eyes` glint), close-ups `HandGrip` (fist on a
    pale lidi stick), `HandPinch` (salt grains falling, or a lit `match`), `HandReach`, `Foot`.
  - Architecture: `StiltHouse` (rumah panggung: stilts + braces, veranda, gable horns, stairs, lit windows/door),
    `Door` (light seam at the latch side and under the door, `feet` shadows breaking it, `knocks`, `ajar` wedge),
    `Window` (barred, moonlit/dark/warm outside), `Stairs`, `StairsFront`, `FloorSlats` (plank gaps that leak light; a
    passer darkens them), `Kelambu`, `Floor`, `Cloth`, `Tampah`, `Shelf`, `Kendi`, `Broom` (sapu lidi), `Teplok`, `Fence`.
  - Nature: `Palm` (drooping fronds), `Randu` (tiers + hanging pods), `Banana`, `Bamboo`, `Grass`, `Horizon`, `River`
    (flickering reflections under the light), `KampungRow` (far houses whose lights go out one by one: `out` 0..1).
- `kit.tsx` — light, camera, text:
  - `Screen` (the lit backdrop: `light` screen px, `r`, `power` 0 dark … 1 … 1.3 flare, `flicker`, `tone`, `second`
    light), `Vignette` (+ the dark caption floor band), `Grain`, `Bloom` (light wrap), `Dark` (dip/dim), `Pool` (lit
    ground under a fire/lamp), `Mist`, `Beam`, `Motes` (dust in the light; `still` freezes them), `Embers`, `Glint`.
  - Lights: `Flame` (`still` freezes the flicker, `out` kills it, `lean`), `Pelita` (tin oil lamp; light it with `out`
    1→0 and `smoke={false}`), `Candle`, `FireOrb` (floating fire: core + licking tongues + sparks + halo; grow `r`),
    `Smoke`; `flick(t, seed)` = the shared ≤ 9 Hz smooth flicker.
  - Shadows: **`WallShadow {light, k, kx, clipY, uid}`** re-draws its children scaled about the flame (huge, swinging
    with the flicker; `kx` < `k` keeps a low lamp's shadows tall and near) and clips them at the floor; **`LongShadow`**
    flips a figure onto a lit ground toward the viewer when the light is behind it.
  - Camera: world origin = frame centre; `camKeys([[t, x, y, s], …], float)` (eased keys + tiny handheld float),
    `<Stage>` (scene svg + gradients) with `<Layer cam p>` parallax planes (p 0.3 far … 1 main … 1.25 foreground),
    `proj()` / `scaleAt()` to place the glow on a world light.
  - `Scenes {t, shots}` sequencing on the global clock: `in: 'cut' | 'dissolve' | 'black'` (dip through black).
  - Text: `SeriesHeader {title, part, of}`, `Caption {pages}` + `pelitaPages(words, dialogs)` (`Dialog {from, to, who}`
    → speaker label in amber caps above an amber line), `TitleCard`, `EndCard {inAt, next, series, disclaimer}`,
    `Disclaimer`.
- `sets.tsx` — whole places, camera-ready (each renders Screen → far layers → `back` → the cast → `fg` → Bloom →
  Vignette → Grain): `KampungNight` (river kampung at night: stilt house, palms, bamboo, randu, far kampung row, river
  glints, mist; `lightsOut`, `houseLit`, `power`), `Room` (the wall IS the screen lit by ONE lamp; pass `cast(c)` and
  the kit draws everyone twice — as huge wall shadows and in ink; window/tampah/cloth dressing; motes), `Kolong` (under
  the house: stilts, plank gaps glowing overhead), `Section` (cut-away stilt house: lit room above the floor, the dark
  kolong below with lamp rays leaking down — something can pass underneath), `RanduPath` (lit path under randu trees for
  a floating fire and long ground shadows), `CloseUp` (just the lit screen around a point: flames, hands, faces).
  `groundY(wide)` = floor/ground line (portrait 320, landscape 200), `pathY(wide)` for RanduPath.

**Signature moves.**
1. **Light is the story**: the glow centre follows the one light; the pelita flickers, then **stands perfectly still**
   ("angin berhenti" → `Flame still`, motes freeze, the score's crickets stop), and finally **dies** (`out`, smoke, the
   screen goes black) before "Bersambung".
2. **Huge wall shadows** that breathe with the flame (`Room cast` / `WallShadow`) — and the reveal that only light can
   tell: a shadow that is missing, a shadow that is too big, a shadow that moves on its own.
3. **Long shadows on a lit ground** toward the viewer when a fire floats behind someone (`LongShadow` + `Pool`).
4. **A floating fire** that drifts between randu trees and **grows** (`FireOrb r`), lighting the path as it comes.
5. **The stilt house**: lit windows going dark one by one (`KampungRow out`, `StiltHouse lit`), the kolong, the
   cut-away (`Section`) with something passing under the floor through the light rays.
6. **The door**: a seam of warm light, feet shadows breaking it, knocks that jolt the panel (`Door`).
7. **Close-ups of hands, eyes and the flame**: a match flares in the dark, a fist tightens on a lidi stick, salt grains
   fall, an eye glint opens on the pillow, the cat's hackles rise with gold eyes.

**Captions.** `pelitaPages(words, DIALOGS, 7, 40)` + `<Caption t pages />`: Manrope 600, 52 px (landscape 46) cream
on the dark floor band (portrait top 1515, landscape H − 214), max 900 / 1320 px; spoken words full white, the rest of
the page at 42 % (no karaoke colour). Dialogue spans get the speaker label (amber caps, 0.3 em tracking) and an amber
line. Pages never cross a sentence end or a dialogue edge. Header: `<SeriesHeader title part of />` centred top (portrait
118 px, 29 px caps; landscape 56 px), opacity ≈ 0.72, out before the end card. `EndCard`: "Bersambung" (Cormorant 500,
118 px) + `next` ("Bagian 2: …" from the naskah's `[BERSAMBUNG]` line, amber caps) + optional "Cerita fiksi …" line.

**Sound.** `npm run style-sfx -- pelita` → 18 one-shots: `stinger`, `whoosh`, `boom`, `heartbeat`, `creak`,
`footsteps`, `step`, `flutter` (candle), `salt` (scatter), `stair` (wooden stair creak), `hiss` (cat), `fire` (fire
whoosh), `match` (strike + flare), `knock` (door), `padam` (power dies), `blow` (flame out), `cricket`, `end`
(Bersambung tone). `npm run style-score -- pelita src/audio-plan.json public/audio/music/<name>.wav`: a kampung night —
a low breathing drone in D with sub, crickets in groups, a far frog, wind in the palms, a breathy suling-like reed and a
far bamboo knock (kentongan) in calm sections; `tense` adds a slow heartbeat pulse and a creeping riser; `dramatic` a
deep swell with a bowed-metal scrape; **`silence` stops the night** (use it for the stillness beat and list it in
`intentionalSilences`). `styleHits {type:'hit'}` = low boom + metal scrape. Moods: suspense / tense / dramatic /
reflective (calm night) / silence. Budget ≈ 25–35 cues/min (the reference: 48 cues in 99 s): `stinger` only on the 2–3
turns, `heartbeat` on calls, `knock`/`hiss`/`match`/`blow` exactly on their frames; gains 0.18–0.5 (sfx-guard caps them).

**Landscape.** Sets compose for 16:9 by themselves (`fr.pick` inside: wider stages, ground at world y 200 so the floor
sits above the caption band at y ≈ 866). Place the cast with `fr.pick(portrait, landscape)` — spread people wider
(room: nenek ≈ −280, rani ≈ +230, lamp ≈ +50), keep the floor/ground on screen ≈ 740–800 px. Wide reference:
`Look-PELITA-Wide`; the reference episode re-composes with the same `fr.pick` calls (stills checked at 3, 23, 49, 63,
69, 94 s). Close-ups: centre at x ≈ 960, the light ≈ 330 px above the subject.

**Render cost.** Pure SVG paths + CSS gradients; the only filter is the soft wall-shadow blur (`feGaussianBlur` 6 px,
FULL only). LITE (`renderQuality()`): wall shadows = a crisp core + a 3.5 % larger penumbra copy (no blur), static
grain. Measured on the reference episode (Apple M-series, 3 workers, FULL): see the render log line in the production
notes; LITE ≈ ⅔ of FULL on the room shots (the blur is the main cost) and equal elsewhere. Cheapest shots: close-ups;
most expensive: `Room` with two blurred cast shadows + motes, and `RanduPath`/`KampungNight` with many tree paths.

**Pitfalls (learned on the demo and the episode).**
- **Shadow physics:** `WallShadow` scales about the flame. A figure far from the lamp throws its shadow OFF-screen; a
  figure lower than the flame (someone lying down) throws it onto the floor (clipped). Put the lamp close to who should
  cast, keep `kx` ≈ 1.2–1.6, and for a "missing shadow" reveal sit both people up (only one of them in `cast`).
- Draw people through `cast(c)` (Room) or pass `c` yourself — never hard-code a colour inside a silhouette, or its
  shadow copy turns that colour.
- Every `WallShadow` / `LongShadow` needs a unique `uid` (clip ids).
- Keep the floor/ground line above the caption band (portrait screen y ≲ 1300, landscape ≲ 800): the dark band eats
  anything below it (a long shadow there is invisible). Compute camera y from the floor: `cam.y = floor − (screenY − H/2) / s`.
- Sub-paths of one silhouette must wind the same way (the kit's `poly`/`blob`/`capsule`/`circ` do); a hand-written
  path with the opposite winding punches holes where parts overlap.
- `out` on a `Pelita` shows smoke — when LIGHTING it pass `smoke={false}`.
- `Scenes` renders shots with the GLOBAL time: pin every beat with `at()`; a 'dissolve' keeps the previous shot alive
  for `dur`, a 'black' dips both.
- One colour element per scene: the flame + at most one of salt / lidi / moonlit window / eye glints.
- Respect: folklore creatures stay silhouettes (`Sosok`, `FireOrb`), no faces, no blood; never mock prayer or ritual;
  names and places fictional; end on the reveal, not a question.

**Reference episode.** `references/examples/PELITA_Tiga-Kali-Panggil.tsx` (101 s, Bagian 1 dari 3): "Di kampung Nenek,
kalau ada yang memanggil namamu malam-malam… jangan langsung menyahut." Rani spends the school holiday in her
grandmother's stilt house by the river; the first night the wind blows hard and the house lights die; a match lights the
pelita; Nek Inah's rule (real people call three times; once is not a person) under huge wall shadows; past midnight the
wind stops, the flame stands still and the crickets stop; a voice from under the house calls once; something passes
under the floor (cut-away); the cat's hackles rise; the door's light seam, three calls in Nenek's voice, knocks —
outside, an elder with a lamp on the veranda; Rani sits up, turns: Nenek lies beside her, eyes closed, whispering
"Jangan dibuka"; Rani's shadow towers on the wall… and Nenek, sitting up beside her, has none. The pelita dies →
"Bersambung · Bagian 2: Yang Tidur di Sebelah". It is the starter's `src/Main.tsx` for that project (imports from
`./styles/pelita/*`, timing from `src/words.json` with `at()`/`endOf()`), portrait + landscape via `fr.pick`.

## MERINDING — cartoon horror with a phone (v2.1)

**Look.** Teen / kos / school horror told as a polished flat cartoon with the phone as a second stage. A night-blue
world in posterised bands (sky `n0 #070A18` → `n1 #0C1230` → `n2 #131B40`, walls `#26305F`/`#2C3668`, floor `#1E2550`)
lit by warm practicals (amber `#FFC25A`, lamp `#FFB347`, moon `#E9E6FF`) and rain everywhere (`rain #A9B8EE` streaks,
splashes, drops running down glass). Environments are outline-less flat shapes with one hard shade band; only the cast
carries an ink outline (`ink #0B0E1F`), so the people always pop. The scare colour is red (`red #FF3B4E`, `redDk
#B8162C`), the dread colour purple (`dread #7552E0`). The phone runs an ORIGINAL dark group-chat app, **Sapa** (slate
`#0E121A`/`#161B26`/`#222A39`, amber accent `#F5B83D`, crescent-bubble icon, moon-dot wallpaper) — never WhatsApp's green,
logo, ticks or doodles. More playful than SENYAP/PELITA (a cartoon face that sweats and trembles, "TOK." on a knock) but
the frame stays dark and the beats land like a horror short. Palette const `MR` (+ `MR.ui` for the app).

**Pick it when** the horror happens to a young person in a kos, a dorm, a school or on their phone: group chats with a
member who should not exist, messages from an unknown number, a deleted message, "sedang mengetik…" at midnight, a rule
of the kos or the school, a knock on the door, a peephole, a light that goes off. Signals: kos, kamar, grup, chat, pesan,
HP, notif, jam dua belas, lorong, pintu, diketuk, lubang pintu, "nomor tak dikenal", sekolah, asrama. HOROR formula
(`shared/naskah/formula.md` §13, MERINDING tempo ±2.1 words/s). MERINDING vs **SENYAP**: city night told with silent
silhouettes and long holds → SENYAP; a reacting cartoon teen + a phone → MERINDING. vs **PELITA**: village folklore in
an oil-lamp shadow play → PELITA. vs **CHAT**: a scam or a comedy lived on the phone (bright bedroom, "Obrol") → CHAT; a
ghost story where the phone is one of two stages → MERINDING.

**Type.** `'Mrd Head'` = Baloo 2 (captions 64 px 800 with a thick ink stroke, tags, headers, the notice), `'Mrd UI'` =
Inter (everything inside the phone: bubbles 32 px 500, header 33 px 800, lock clock 196 px 300), `'Mrd Title'` = Bebas
Neue (the BERSAMBUNG… card only). Render `<MerindingFonts />` once and call `useMerindingFonts()` (holds the frame until
all three are loaded); render nothing but the background until it returns true.

**Cast and sets.**
- `Remaja` (`cast.tsx`): the round-headed teen (head ≈ 300 px, big round eyes, hoodie with drawstrings + kangaroo pocket).
  Origin = the seat point between the hips; head centre (0, −470). Props: `look` (an `MrdLook`), `mood` calm · smile ·
  laugh · tired · curious · suspicious · uneasy · scared · terror · shock, `pose` phone · phoneUp · type · down · mouth ·
  cheeks · hug · reach, `sit`, `view` front | back, `gaze [x, y]` (−1..1), `lid` (blink), `sweat`, `tremble`, `pale`,
  `dread`, `glow` (phone light on the face), `dark` (room light off), `turn`, `tilt`, `lean`, `sx/sy`, `gulp`, `talk`
  (smooth mouth flap), `uid` (unique), `seed`. Helpers in `kit.tsx`: `blinkAt(t, seed, extra)` (irregular 0.13 s
  blinks), `darts(t, times, seed, home)` (eye darts that snap in 0.07 s and hold), `tremble(t, amt)`, `kick`, `punch`.
- `MRD_CAST`: `raka` (teal hoodie, messy hair), `sari` (ponytail, berry hoodie), `dini` (hijab), `bima` (glasses),
  `nadia` (bob, t-shirt), `buRatmi` (the kos owner: daster, grey bun, older eyes). `MrdCastSheet` = lineup for the buyer
  ("KARAKTER BISA DIGANTI"). Declare the episode's cast in ONE `CAST` object. `LapLaptop` = a laptop on a seated lap.
- Sets (`sets.tsx`, world coordinates, draw inside `<Stage xf={camXf(fr, pose, t, opts)}>`):
  `KosFacade` (world 2600×2000: a two-storey kos in the rain, rooms 1–6 with numbered doors, balcony railing, side stairs,
  roof sign "KOS MELATI · PUTRA · KAMAR 1–6", water tank, a rooftop shed with a 7th little window `attic` that can glow
  red, street lamp, wet street with reflections; `lit[6]`, `flicker`, `shadowIn`, `strikes` = lightning),
  `KosRoom` (world 2600×2000: rain window with curtains, bed with the seat at `ROOM_SEAT` (1300, 1320), desk + lamp +
  laptop, wall clock `clock [h, m]`, door left with peephole, lever handle `handle`, light seam `seam` and two shadow
  `feet`; `lamp` 1 → 0 switches the room to night tone and moonlight; `shadowOf` throws the seated character's shadow on
  the wall; `sleeper` 0..1 = someone asleep under the blanket behind the seated character — only a tuft of hair shows), `Corridor` (3-D one-point kos corridor: doors left, railing + rain right, three tube lights `tube` /
  `flicker`; `dusk` = a warm flashback version), `DoorClose` (the inside of the door, close: `handle`, `rattle`, bolt,
  peephole, `seam`, `feet`), `Peephole` (screen-space fisheye lens on the corridor: every edge bent by `fisheye()`,
  `open` irises it, `pan`), `Notice` (the kos rules on kitchen tiles; `printed` = the ordinary rules, `rule` = 2–3 red-marker lines written on with
  `w` [per line 0..1] (or `w1/w2`), the word JANGAN set bigger and underlined `under`, `ring`), `SleepBed` (top view of a
  bed: pass a `<Remaja mood="tired" pose="down" lid={1}>` as `face`, the phone beside the pillow `phoneLit` / `buzz` —
  also the "photo" of someone asleep), `PhoneFaceDown` (a hand holding the phone screen-down: `buzz`, `leak` = the lit
  screen glowing round its edges), `WallClock`, `WorldTag` (amber/red pill on a leader line: "KAMAR 6", "00:00 · TIDUR").
- Phone (`phone.tsx`): `PhoneShell` (device + a cartoon hand holding it, `thumb` = screen point the thumb reaches (it comes
  up from below, fixed length), `press`, `tremble`, `light`), `phoneAnchor(fr)` (portrait (540, 806) s 1 — phone y
  176–1436; landscape (1400, 520) s 0.66), `StatusBar` (low red battery), `LockScreen` + `BigClock` (digit roll 23:59 →
  00:00), `Notif`, `GroupHeader` (sub line or "<name> sedang mengetik…" in red), `PinnedBar` (the rule, `hi`), `Feed` +
  `FeedItem` + `feedLayout` (typing dots → pop, auto-scroll, `goneAt`, per-row `glitch` windows), `MBubble` (`unknown`
  red "~ name +62 8•••", `scary` red rim, `deleted` "Pesan ini telah dihapus"), `TypingBubble` (`out` = typing on YOUR side — a FeedItem with
  `typingOut`), `PhotoBubble` (outgoing photo: any node as `photo`, `load` blur → sharp, `scary`), `SysPill`, `InputBar`
  (typed text + static caret), `Keyboard` + `keyPos(ch)` (for a thumb that types letter by letter), `ProfileSheet`
  (the profile-photo reveal), avatars `GroupAvatar`, `InitialAvatar`, `UnknownAvatar` (door "7", or a `photo`),
  `SapaIcon`.

**Signature moves.**
1. **Rain night establishing** — the kos facade in posterised night bands, lit windows (one buzzing), lightning, puddle
   reflections; the camera pushes slowly toward one window.
2. **The phone stage** — Sapa: a lock screen at 23:59 that rolls to 00:00, a heads-up notification, the group chat with a
   pinned rule, typing dots from a member that should not exist, a bubble with a red rim that glitches and becomes
   "Pesan ini telah dihapus", "sedang mengetik…" in red in the header, a thumb typing on a keyboard, read ticks at once.
3. **Fear acting** — blinks, eye darts, sweat drops sliding, trembling hands and phone, pale skin, purple dread lines,
   the phone's light on the face, a squash on the hit; the lamp switched off turns the whole room night-blue.
4. **Red beat** — `RedPulse` on the scariest words: a red multiply flash (0.5 s) + a lingering red vignette, with a local
   camera `punch` and the `redstab` SFX; `GlitchCut` RGB bars across hard cuts; `Stinger` words ("TOK.", "7?").
5. **Peephole + door** — the fisheye lens on an empty corridor (tube light buzzing), the inside of the door where the
   lever handle goes down by itself, two shadows in the light under the door.
6. **BERSAMBUNG…** — red Bebas card with dots that type on, a glitch, the next part's title ("BAGIAN 2 · <judul>").

**Captions.** `<Caption t pages hot scary speakers />`: Baloo 2 800 64 px (16:9: 58 px) white with a thick ink stroke and
a drop shadow, no box; words fade up as spoken; `hot` words yellow (`MR.amber`), `scary` words red; during a `speakers`
window a small amber name tab ("BU RATMI") sits above the line and the line is set in quotes. Portrait: top 1478 (under
the phone), landscape: bottom band (top H − 232); phone shots in 16:9 pass `box={{left: 110, width: 860, top: H − 250}}`
(left column). Pages `pagesFor(words, 4, 22)`. In portrait phone shots draw a bottom scrim (transparent → 82 % navy from
y 1340) under the caption so it never sits on chat text. Series chrome: `SeriesHeader` (title + "BAGIAN n DARI m" +
"CERITA FIKSI" chip, shrinks to a corner badge at `shrinkAt`), `FictionChip`, `Bersambung`.

**Transitions.** Hard cuts on the beats (in VO pauses), `GlitchCut` on the scary cuts, `DipBlack` into/out of a
flashback, the phone rising into frame, a push onto the header/photo inside the phone. Never a cut to an empty frame:
every set already has its content when the camera lands.

**Sound.** `npm run style-sfx -- merinding` → 25 one-shots: `buzz` (phone vibration), `ping` (message), `notif`, `typing`,
`tap`, `send`, `glitch`, `deleted`, `knock`, `knock2`, `handle` (lever + latch), `creak`, `footsteps`, `heartbeat`,
`stinger`, `redstab` (the red-flash stab), `boom`, `whoosh`, `riser`, `switch` (light switch), `thunder`, `shutter`
(phone camera click), `clock`, `rain` (3.9 s burst), `lamp` (tube buzz). `npm run style-score -- merinding plan out.wav`
→ the bed: calm moods = a slightly detuned D-minor music-box lullaby over a soft pad ("normal life, but off"); suspense =
low drone + slow heartbeat + far music-box notes; tense = doubled heartbeat + tick + tremolo; dramatic = low cluster
stabs + pulsing synth + metal scrapes; `silence` = held breath. Extra plan fields: `"rain": [{from, to, level}]`
(continuous lowpassed rain bed — the SfxTrack cuts one-shots at 4 s, so long rain belongs in the score) and `"accents":
[{time, type: sting|boom|riser|hit|drop, gain?}]`. Budget ≈ 0.6–0.7 cues/s (the episode: 68 cues in 98.5 s): a `whoosh`
or `glitch` per cut, `ping` per incoming bubble, `buzz` on each vibration, `knock` ×n, `redstab` only on the 3–4 red
beats, `shutter`/`boom` at the end; sfx-guard caps them under the VO.

**Landscape.** Reference: `Look-MERINDING-Wide` (`npm run stills -- --comp=Look-MERINDING-Wide out/look 0.5 2.5 4.5 6.5
7.5`). All sets are world-sized (KosRoom/Corridor/Facade run ±900 px beyond the portrait frame) — reframe with a second
pose per shot (`fr.pick`): room ≈ s 0.72 around (1180–1200, 1060) shows door · bed + Raka · desk; facade s 0.56–0.6
around (1300, 1000–1060) shows the whole building; door close-up s 0.74. Phone shots: the phone on the right
(`phoneAnchor`), the room on the left with the character reacting (room pose ≈ (1760–1840, 1060–1080) s 0.66–0.7 puts
Raka at screen x ≈ 600), caption in the left column. `SeriesHeader`, `Caption`, `Bersambung`, `Peephole` read the frame.

**Render cost.** Pure SVG + CSS, no SVG filters on sets. FULL adds film grain (overlay tile, 20 fps) and blurred phone
light; LITE (`renderQuality()`) drops the grain, swaps the blur for two flat translucent rects and thins the rain by
30 %. Measured on the reference episode (5910 frames, Apple-silicon Mac, concurrency 3, while two other renders ran):
whole episode FULL: picture 222 s for 5910 frames ≈ 38 ms wall per frame (≈ 0.11 s CPU per frame), sound mix 70 s, 311 s
in all; a 600-frame span (40–50 s: facade count + chat) FULL 93 ms vs LITE 56 ms wall per frame including startup
(LITE ≈ −40 %). The heaviest shots are the phone ones (DOM bubbles + glitch slices); a 2-core chat sandbox in LITE
should land near 0.2–0.3 s per frame (estimate, not measured).

**Pitfalls.**
- Every `Remaja` needs a unique `uid` (it owns clipPaths). Seated characters sit at `ROOM_SEAT` after `<KosRoom>`; the
  bed front is part of the room (shins hang in front of it).
- Phone UI strings ≤ 6 words per bubble, ≥ 30 px; Indonesian; no real app/bank names; avatars and icons are drawn.
- Typing dots wave smoothly (≤ 2 Hz), carets never blink, counters/clocks never change digits every frame, trembling is
  6–8 Hz and ≤ 3 px (never the 14 Hz shared `shake()`), the red flash decays over ≥ 0.4 s (no single-frame blinks).
- A thumb on the screen is fixed-length and comes from below — pass `thumb` only while it touches something.
- Use `at('phrase', nth)` for repeated words ("jam dua belas" ×2, "tepat" ×2, "malam ini" ×2, "samping" ×2).
- Red beats are rare (3–4 per episode); everything else is suspense. Horror without gore: show the door, the light, the
  phone, the face — never blood or a body.
- Keep the 7th-room style "one detail reveal" for the last line; the episode ends on the reveal + BERSAMBUNG, not on a
  question to the viewer.

**Reference episode.** `references/examples/MERINDING_Terkirim-dari-Akunku.tsx` (95.2 s; it compiles as `src/Main.tsx` of
the starter and runs with a VO of the script in its header aligned into `src/words.json` — `at()` throws otherwise):
the kos in the rain → the rule on the kitchen wall ("Lewat jam 12 malam, JANGAN tidur dengan HP di samping bantal.",
three red lines written on) → Raka, a week in, room 6 at the end of the upper floor → moving day at dusk: Bu Ratmi's
warning (speaker tab) and Raka laughing → asleep, the phone beside the pillow (`SleepBed`), it lights up once → next
morning the Sapa group: a 00:00 message on HIS side ("Aku masih di luar. Bukain gerbang.", red rim, glitch), "Dibaca 5
anggota", Bima answers → back to last night: "00:00 · TIDUR" → tonight: rain, he sits on the bed, the phone held
face-down (`PhoneFaceDown`) → the wall clock 23:59 → 00:00 (red beat) → it buzzes in his hand, light leaking round the
edges → flipped: "Raka sedang mengetik…" with the typing dots on his own side (`typingOut`) → his face, thumbs nowhere
near the screen → "Kenapa belum tidur, Raka?" sent from his account → a photo arrives (`PhotoBubble`, blur → sharp):
Raka asleep, shot from above inside his room → full-screen viewer → the stamp 00:03, tonight (red ring) → "Padahal Raka
belum tidur": lightning, and behind the awake Raka someone lies under his blanket (`KosRoom sleeper`) → BERSAMBUNG…
"Bagian 2 · Raka yang Lain".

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
