# PELITA detail — full rig, lights, shadows, sets, sound, landscape

Open with `muse.read` before building PELITA in depth: `Person` rig/`POSE`/`CAST_PELITA`, `Screen`/`Flame`/`Pelita`/`FireOrb`, `WallShadow`/`LongShadow` physics, set inventories, caption sizes, SFX/score, landscape placements, full pitfalls, reference-episode breakdown.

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

**Pitfalls.**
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

