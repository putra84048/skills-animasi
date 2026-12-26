# PANELVERSE — Retro pop comic stories directed from a voice-over, style 11

**In this package:** the comic engine in `kits/panelverse/`:
- **Look:** cel-shaded halftone material with screen-locked Ben-Day dots and constant-width ink contours; paper print.
- **People:** a parametric cast (11 hair styles incl. hijab, 7 tops, 3 bottoms, 5 builds, glasses, moustache, tie) on an IK rig with 23 expressions (heart/star eyes, tears, sweat…).
- **Objects:** 58 inked library objects, 10 set presets plus interior / exterior / 8 stage looks.
- **Panels:** living panels with 12 layouts and 12 transitions (slam, slide, iris, slash split, expand, collapse, fall, shatter…).
- **Comic devices:** impact lettering, onomatopoeia, stamps, caption boxes, bursts, speed and shock lines, ink flood, halftone wipe, impact frames.
- **Sound:** 45 synthesised sounds with automatic placement and ducking.
- **Checks:** a story lint that enforces variety, plus automated QA and a visual review gate.

Every video is **directed from scratch for its script**: one `story.ts` (data anchored to the spoken words) plus the story's own elements in `elements.tsx`. See `kits/panelverse/KIT.md`; detailed references in [panelverse/](panelverse/).

## Identity
A living comic book: thick black ink, flat pop colours (ink #171717, paper #F6E8C8, yellow #F5CC27, red #EF4035, blue #2674B9, teal #1B927C), halftone dots in the shadows, panels that slam onto a printed page, split, expand into full-screen 3D scenes, shatter and freeze. The comic language tells the story: what the narrator says becomes a picture, a device and a sound on the exact word. Bold, funny, punchy, never a slideshow.

Choose PANELVERSE when the VO is a **relatable short story, a twist or a joke** told in beats — overthinking, expectations vs reality, "pernah ga…", lists of scenarios, a punchline reveal ("padahal…", "ternyata…"), money / time / love / work / school / family situations, everyday absurdity — and the buyer wants a *comic* (retro pop art, panels, halftone, lettering). Prefer CHARACTER FLOW for gentle acting in realistic everyday rooms, CINÉSTORY for cinematic mood and place, PAPERWORLD for handcrafted paper.

## Workflow — zero-prompt (overrides the general guided flow for this style)
A request like **"Buatkan video PANELVERSE dari VO ini: <file>"** (or "video komik / gaya komik pop dari VO ini") is the complete brief **and** the go-ahead for setup, direction and the final. Do not recap, ask for confirmation, or stop for preview approval: set up, direct, check, render and deliver, then offer revisions. Ask only when truly blocked (no VO, or no whisper.cpp and no script text). Talk friendly Indonesian; say once what you are doing and roughly how long it takes (≈ 15–30 min for a 15–40 s film).

1. **Project.** In a PANELVERSE project (`src/kits/panelverse/director/kit.ts` exists) continue there. Otherwise `node SKILL_DIR/new-project.mjs --kit=panelverse` sets one up in the current folder (allowed when it holds only hidden files and the buyer's VO/script); if it refuses, `node SKILL_DIR/new-project.mjs panelverse-project --kit=panelverse` and work inside that folder. Then `npm ci`, `npm run check-env`; on a machine's first project also render the catalog (`node scripts/stills.mjs out/catalog 0,1,2,3,4,8,9,10,11,12,21,22,23,24 PanelverseCatalog 0.5`) and look at it — it is also your menu of elements.
2. **VO → words.** Choose the `id` once (from the topic, a-z 0-9 -). `node scripts/pv-align.mjs <buyer's VO> --id=<id> --out=src/pv-stories/<id>/words.json --script=<text file>` copies the VO to `public/audio/<id>.*` and writes the word timings: with whisper.cpp it uses it (exact); without, it aligns the script's clauses to the VO's pauses (clause starts ≈ exact, words ≈ ±0.1–0.25 s). Without whisper the VO text is needed — if the buyer gave none, ask for it. **No VO:** offer (a) the buyer sends one or (b) you write a short narration and make an offline macOS voice (`node scripts/tts.mjs <script.txt> public/audio/<id>.mp3 --words=src/pv-stories/<id>/words.json`) — only after the buyer approves text and voice. Never add a narrator silently. Read the whole transcript.
3. **Direct.** First `## Variasi (wajib)` below (the ledger + a fresh seed). Read [panelverse/directing.md › Directing](panelverse/directing.md) (beat sheet, device menu, variety rules), [panelverse/directing.md › Story format](panelverse/directing.md), [panelverse/directing.md › Elements](panelverse/directing.md) and [panelverse/directing.md › Making the story's own elements](panelverse/directing.md). Write the beat sheet, design **at least one element of your own for this script** in `src/pv-stories/<id>/elements.tsx`, then `src/pv-stories/<id>/story.ts` (cast, sets, shots, panels, FX, extra sounds). `node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --lint` until it has no errors; read and act on the warnings. Never copy the example's beats, cast or sets.
4. **Stills.** `node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --stills=<8–14 seconds: every beat and transition>` → review `out/<id>/stills/_sheet.jpg` with [panelverse/qa.md](panelverse/qa.md); fix and repeat (up to 3 rounds).
5. **Final.** `node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --final` in the **foreground** with the longest command timeout (interrupted → run again, finished segments are reused). *Kualitas standar* by default; add `--hd` only when the buyer asks for *kualitas maksimal* (slower). It prints `PROFIL RENDER: … · perkiraan ±N menit` (and `PERKIRAAN RENDER: …` when it switches to *mode hemat* by itself on a lighter computer): tell the buyer in one plain sentence, e.g. "Render sekitar 4 menit." Output `out/<id>/<id>_1080x1920_60fps.mp4` (H.264 + AAC, −14 LUFS) + 13 automated checks + `out/<id>/qa/*.jpg`. Then gate 3: `out/<id>/qa/REVIEW.md` — look at every contact-sheet page and every transition, fill every row, set STATUS; fix what you see and run `--final` again. Never call it PASS while a visual problem is unfixed.
   **Landscape (only when the buyer asks; portrait stays the default):** the same `story.ts` with `--wide` on every command — `--wide --lint`, `--wide --stills=…` → `out/<id>/stills-wide/_sheet.jpg`, `--wide --preview` → `<id>_preview_960x540.mp4`, `--wide --final` → `out/<id>/<id>_1920x1080_60fps.mp4` + `out/<id>/qa-wide/`. Layouts, cameras and lettering are mapped to the wide page automatically; review the wide stills with the landscape section of [panelverse/qa.md](panelverse/qa.md) and fix single cues with `wide: {…}` / `pairWide` ([panelverse/directing.md › Story format](panelverse/directing.md)). Both formats: finish portrait first.
6. **Deliver.** MP4 path, length, one line on the story and the devices used, 3 example revisions. Revisions = edit `story.ts` / `elements.tsx` → `--final` again.

## Rules
- Per video write only `src/pv-stories/<id>/…` and the VO copy. Never edit `src/kits/panelverse/` for one video; a new library item, set or device for all future videos is development work the buyer must ask for.
- Make the film fit the script: new beat sheet, cast looks, sets (remixed), devices and at least one element of its own every time. The lint blocks monotony (< 3 layouts, < 3 transition types, repeated devices, no own element, lettering outside the safe zone).
- Never speed up, trim or re-voice the VO; never add dialogue or new voices. On-screen text: short comic lettering (1–3 words) and caption boxes only, in correct Indonesian.
- **The script decides, not the kit.** A place the script names is drawn with the set builder (section below) or a remixed set, an object as an element of its own in `elements.tsx` — never swapped for what exists, never dropped. Only the engine limits in § Limits below (fights, dancing, crowds, realistic people, real persons, brand characters) cannot be built: keep the sentence, show it the closest honest way that section gives (a held pose, simple shapes, graphics and sound), and say in one line what stands in and why — never rewrite the story around it or propose another topic.

## Quality gates
- **QA gate** ([quality-gates.md](quality-gates.md) › QA gate): the make script runs it — after `--preview` as a report (fix every FAIL before the preview is shown), before `--final` as a stop (`--force-qa` only when the user explicitly accepts a known issue), then a hard scan of the delivered file. CHECK strips need an `ok: <why>` verdict in `out/<id>/qa-gate/qa-video.review.json` after you looked at them. Panel changes are passed as cuts and panel moves / fx as allowed instant changes; the scan of the 3D alone checks the rest.
- Each beat reads with the sound off; faces carry the emotional beats; hands touch what they hold; no limb or object through a body.
- ≥ 3 screen layouts, ≥ 3 transition types, ≥ 2 places / stage looks, ≥ 4 devices, ≥ 1 element made for the script; no static stretch > 4.5 s.
- Lettering inside x 64–920, y 230–1450, never over a face; ink, halftone and palette consistent in every shot.
- 13/13 automated QA checks and REVIEW.md filled honestly.

## Hard bans
- Copying the example (`kits/panelverse/examples/oke`: the "Oke" chat, the bakso warung, the cliff) into the buyer's film — also when the buyer's topic is the same as the example's (overthinking a one-word "Oke" reply): write the buyer's own story, cast and places.
- Slideshows of still images, zooms on flat pictures, or full sentences of text on screen.
- Claiming QA passed without running it and looking at the sheets, or calling a frame fine because it is "a brief transition".

## Variasi (wajib)
So the buyer's comics do not all look alike, every new PANELVERSE film gets its own places, light, colours, page
rhythm and its own element — the same "at least one element of its own" the lint already asks for, now written to the
ledger.
- **Before choosing the sets:** `node SKILL_DIR/scripts/variasi.mjs lihat panelverse` — the last films, what to avoid,
  and a fresh seed.
- **Prefer a built set** (`builtSet({ layout, around, seed, time, … })`, § Set builder) with that fresh `seed`, or a
  remixed preset (`{ ...SET_PRESETS.cafe, wall: …, floor: … }`) — never the example's sets as they are.
- **The ledger keys in PANELVERSE:** `dunia` = the main set: built `layout/around` (e.g. `gang/kampung`) or the preset /
  stage look (`cafe`, `stage:burst`) · `tata` = the built `seed` + the page rhythm (the main `LAYOUTS` used, e.g.
  `seed <n>, threeUp+split`) · `waktu` = the set `time` (`day` `sunset` `night`; a stage: `-`) · `cuaca` = leave it out
  (no weather in this style) · `palet` = the cast's `topSw` / `hairSw` swatches + the set `wall` / `a` / `b` and the
  `bg` (e.g. `teal-kuning, bg merah`) · `kamera` = the signature devices / transitions (e.g. `dolly+shatter`,
  `orbit+iris`).
- **Different enough:** the new film differs from each of the last 3 in ≥ 3 keys — check before writing `story.ts`:
  `node SKILL_DIR/scripts/variasi.mjs cek panelverse '{"judul":"…","dunia":"gang/kampung","tata":"seed <that seed>, threeUp+split","waktu":"night","palet":"teal-kuning, bg merah","kamera":"dolly+shatter","elemen":"ATM bertuliskan SALDO Rp 0","seed": <the fresh seed variasi.mjs printed>}'`
  (exit 3 = change what it names).
- **One original element per film** (`elemen`): the element of its own in `src/pv-stories/<id>/elements.tsx`
  (`registerItems`, listed in `story.elements`, placed where it carries a beat — [panelverse/directing.md › Making the story's own elements](panelverse/directing.md));
  its name is the ledger's `elemen`. A built set also counts for the lint, but the ledger wants the object.
- **After delivery:** `node SKILL_DIR/scripts/variasi.mjs catat panelverse '<the same json>'`.

## HD look
The default look is now HD; nothing to switch on.
- **Look**: halftone dots ×1.2 and ink ×1.3 so the print survives phone recompression; calmer paper tooth; a slow camera drift on every panel shot (freezes with `freezeAt`). Ink widths stay in layout pixels and lettering stays DOM text at every render size. Palette, swatches and lettering are unchanged.
- **Render (three profiles):** *kualitas standar* (default) draws the final page at 1080×1920 (`<id>-final`; the canvases keep their own anti-aliasing, so ink and dots stay crisp), x264 crf 14, AAC 320k. *Mode hemat* is chosen by itself on ≤ 8 GB RAM or when the estimate passes 20 min: the same picture (PANELVERSE has no ambient occlusion or depth of field to drop) with one render tab on 8 GB. *Kualitas maksimal* only when the buyer asks: `--final --hd` draws the page at 1.5× through the kit's own render scale (`<id>-finalHD`, 1620×2880; `<id>-finalWideHD`), lanczos down, x264 slow crf 14, AAC 256k. `--fast` = the default.
- **Final**: `--range=a-b` renders a clip (gate on those frames, cuts shifted). The gate gets the story's designed instant changes: fx and panel moves as allowed changes; panel endings, re-framing moves, punch zooms (a camera key reached in ≤ 12 frames with `expoOut`) and big-hit shakes (`amp` ≥ 0.05) as planned camera snaps. Expression and prop pops (a balloon popping in, eyes squeezing shut) may still come back as CHECK: give them a verdict in the review file.
- **Old look**: `--klasik` (StoryPlayer `look="klasik"`) = the v1.12 render, pixel-identical.
- **Cost**: *kualitas maksimal* takes about 2.5× the standar final (measured 5.5 vs 2.2 s per film-second).


## Limits
These are engine limits. A sentence that needs one stays in the film, shown the closest honest way named below, with one line to the buyer saying what stands in and why.

- **Look:** stylised 3D comic people from primitives — mitten hands (no separate fingers), face expressions without lip-sync, hijab/clothes without cloth simulation. No realistic people, no real persons or celebrities, no brand logos or franchise characters.
- **Action:** people stand, sit, point, cover their face, stomp, reach, hold things, react, walk in place / move by keyframes — no running choreography, fights, dancing, sports, swimming, climbing, hugging, crowds (≤ 3 people per shot reads best).
- **Places:** interiors, simple street / park exteriors and abstract comic stages. Complex architecture, vehicles in motion, animals, water, fire beyond a stylised flame, weather beyond the rain-cloud item are made as simple shapes or implied by graphics and sound.
- **Text:** short comic lettering only (1–3 words per hit) plus caption boxes; no subtitles of the whole VO (PANELVERSE is a picture-first style); Indonesian lettering by default.
- **Format:** 9:16 1080×1920 @ 60 fps (preview 540×960 @ 30) is the default. Landscape 16:9 (1920×1080 @ 60, preview 960×540 @ 30) only when the buyer asks: `--wide` re-lays the same story on a wide comic page (rows become columns). It is not a second direction: one-subject shots show more empty set at the sides, the top / bottom 8 % of a full-screen portrait picture is dropped, and some layouts look alike (twoUp ≈ twoCol, threeUp ≈ strip3). No square or 4:5.
- **Sound:** the buyer's VO + synthesised effects; no music with vocals, no added voices, no TTS unless the buyer approves it.
- **Platform:** tested on macOS Apple Silicon with Node 24; Node ≥ 22.13 required.

# PANELVERSE — set builder reference

## Order of work (the voice comes first)
A PANELVERSE film is cut to its voice-over, word by word, so the files come in this order:
1. `src/pv-stories/<id>/script.txt` — the narration (naskah).
2. The VO: `public/audio/<id>.mp3` — the buyer's recording, or `tts.mjs` (only with approval).
3. `src/pv-stories/<id>/words.json` — word timings from the VO (`pv-align.mjs`, below); `pv-make` turns it into `words.ts`.
4. `src/pv-stories/<id>/story.ts` (+ `elements.tsx`) — every cue is `W.at("word")` on those words.
`pv-make.mjs` stops with the order printed when `words.json` or the VO file (`story.vo.file`, inside `public/`) is
missing; only `--places` runs without them (write the set first, look at its places, then the shots).
**Words spoken more than once:** `W.at("tembok")` is its 1st occurrence; `W.at("tembok", 2)` the 2nd (1-based, also
`W.end(word, n)`). The lint warns for every word that is spoken more than once and asked for without its number —
write `W.at("tembok", 1)` when the first is meant.

Commands: `node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --places | --lint | --stills=2,5,8 | --preview | --final [--hd]` (the preview uses `KREATORLAB_CONCURRENCY` tabs, default 4; the final the render profile's).

## Set builder — a place drawn for THIS script

The ten presets stay for scripts that truly happen in a bedroom, a warung, an office… When the story happens somewhere
of its own — *this* street with two warungs facing each other, *this* classroom, *this* pier at night — build the set
for it. The builder lays the place out (street rows, a square, an alley, a yard, a shore with a pier, or one room), names
its places, dresses it (furniture, trees, palms, poles and wires, boats, traffic, the far skyline / hills / volcano /
paddies) and gives every film its own arrangement through `seed`. Everything is printed in the comic: halftone cel
bands, Ben-Day dots and ink contours from the kit's palette (any colour you give snaps to the nearest palette swatch),
no photo textures, no text on signs. Several panels can show the same built set from different places and angles —
that is the point: one world, many panels.

```ts
import { story, builtSet, camKey, … } from "../../kits/panelverse/director/kit.ts";
const SET = builtSet({
  layout: "jalan", around: "kota", seed: 11, time: "sunset",          // time: day | sunset | night
  buildings: [
    { id: "warung-bima", type: "warung", side: "kanan", hero: true, accent: "red" },
    { id: "warung-seberang", type: "warung", side: "kiri", accent: "blue" },
    { id: "ruko-biru", type: "ruko", side: "kiri", color: "sky" },     // a palette key or any hex
  ],
  dress: [{ kind: "plastic_crate_01", n: 3, near: "warung-bima-depan" }],
});
const tunggu: ShotDef = { start: 0, set: SET.set, bg: SET.bg, light: SET.light,
  camera: [camKey(0, SET.cam("warung-bima", "low", { angle: 0.35 })), camKey(W.at("aplikasinya"), SET.cam("warung-bima", "medium", { frac: 0.36 }), "inOut")],
  actors: [{ cast: "bima", pose: [{ f: 0, v: { ...SET.at("warung-bima"), handL: …} }], expr: […] }] };
```

**Fields** (the same as every Kreatorlab set builder): `layout` `jalan` · `gang` · `lapangan` · `halaman` · `tepi-air` ·
`ruangan`; `around` `kota` · `kampung` · `sawah` · `hutan` · `pantai` · `pegunungan` · `kebun`; `ground` `aspal` ·
`tanah` · `rumput` · `paving` · `pasir` · `beton` · `ubin` · `kayu` · `batu`; `buildings` `[{ id, type, side, hero,
floors, color, accent, condition: "baru" | "kusam" }]` with types `rumah` `rumah-kayu` `ruko` `warung` `toko` `kantor`
`sekolah` `masjid` `gudang` `pos` `bengkel` `klinik` `kantor-polisi` `stasiun` (list only the buildings the story needs:
the street is filled with background ones, `latar-1…`); `room` (layout `ruangan`) `{ w, d, h, wall, windows 0–4, door,
furniture: [{ id?, kind, n?, along? }] }` with kinds `meja` `meja-kerja` `meja-makan` `meja-sekolah` (rows, own chair)
`kursi` `lemari` `rak` `sofa` `kasur` `papan-tulis` `tv` `kulkas` `kompor` `tanaman` `kipas`; `nature` `kelapa` `pohon`
`pisang` `semak` `bambu` `bunga`; `dress` `[{ kind, n, near }]` (any library item, a story element, or the stand-ins
`plastic_crate_01` `wooden_crate_01` `cardboard_box_01` `barrel_03` `wicker_basket_01` `metal_jerrycan` `bananas`
`wooden_bucket_01` `plastic_monobloc_chair_01` `wooden_stool_01` `potted_plant_02` `planter_box_01`); `boats`
(tepi-air) `[{ id?, color, x, z }]`; `size` `kecil` | `sedang` | `besar`; `seed`; PANELVERSE adds `time` and
`traffic: false` (a toy car and scooter drive the street by default, off the lanes people stand in).

**Places** — `node scripts/pv-make.mjs src/pv-stories/<id>/story.ts --places` lists them. Every building gives `<id>`
(at its door, facing out), `<id>-depan` (in front, facing it), `<id>-samping`; jalan / gang `tengah-jalan`,
`pinggir-kiri`, `pinggir-kanan`, `ujung` and the lanes; lapangan `tengah`, `tengah-depan`, `pinggir-kiri/kanan`,
`tiang-bendera`; halaman `halaman`, `pagar`, `jemuran`; tepi-air `dermaga`, `dermaga-pangkal`, `tepi`, `tepi-darat`
(+ a boat's `id`); ruangan `tengah`, `pintu`, `jendela` and one per furniture piece (`meja-guru`, `meja-sekolah-3`…).
Seats add `<id>-duduk` (chair, sofa, bed edge, a school desk's chair): `SET.at()` there returns the sitting recipe.

**Helpers** (all in comic units): `SET.set` (the shot's `set`; any number of shots share it) · `SET.at(place, { dx, dz,
turn })` (pose `pos` + `rotY`, + `pelvis` / feet on a seat) · `SET.cam(place, kind, { frac, angle, fov, dist, look,
roll })` with kinds `close` `medium` `wide` `low` `high` `over` (over the shoulder, toward what the subject faces) `insert`
(the table top in front) — the camera never stands in a wall, behind a facade, under an awning or past a lamp post: it
turns about the subject or steps closer until the line of sight is clear · `SET.view("establish" | "aerial", "a" | "b")`
(the set's own establishing / aerial angles) · `SET.on(place, side)` (a point on the surface in front: props "on the
table") · `SET.place(name)` · `SET.bg` / `SET.light` (sky colour and a key light for the time of day). Rooms are
dollhouses: a wall the camera is outside of is not drawn, so a panel can look in from the open side or from the board.

**Aiming `SET.cam`.** The first argument is a place name — or a free point `{ pos: [x, y, z], face }` (comic units,
`pos` like `SET.at(…).pos`, `face` = the way the subject there faces in radians, 0 = toward +z): e.g.
`SET.cam({ pos: SET.at("tengah-jalan", { dz: -4 }).pos, face: Math.PI }, "medium")` for someone who walked 4 units up the
alley. The camera stands on the side the subject FACES: `angle` 0 = straight in front of the face, + turns it round to
the subject's left (the camera moves to its right), `Math.PI` = behind. Every kind has its own default turn (close
0.25, medium −0.3, wide 0.45, low 0.2, high −0.4, over 0, insert 0.2); `angle` replaces it. A place's facing is in its
`--places` line ("facing out", "facing it", "facing up the road (−z)" …); a free point faces where you say. `look:
[x, y, z]` aims at another point (a face, a door, a plaque) while the camera keeps its place; `dist` < 1 steps closer.
**Framing in the narrow 9:16 frame.** `frac` = the share of the 1080×1920 canvas height the kind's subject fills:
close ≈ a head + shoulders (1.6 units), medium ≈ waist-up (3.1), wide ≈ a whole person with room (6.5), low 3.6,
high 4.2. Full page: 0.6–0.9 (1 = edge to edge); a band of a 2-/3-up page: 0.22–0.4 (≈ the panel's height / 1920);
an inset: 0.2–0.3. The target height is the kind's (close = the face ≈ 2.3 units up, medium / over ≈ the chest 1.55,
low 1.75, high 1.0); pass `look` with y ≈ 2.3 to keep a face in a short band, y ≈ 1.0–1.3 for hands or a held prop.
The portrait frame is only ~0.56 of its height wide: two people side by side need a `wide` (or `frac` ≤ 0.5) — or put
them one behind the other along the camera line; a person more than ~1 unit off the aim falls out of a medium.

**Dressing size.** The shape stand-ins (`plastic_crate_01`, `wooden_crate_01`, `cardboard_box_01`, `barrel_03`,
`wicker_basket_01`, `metal_jerrycan`, `bananas`, `wooden_bucket_01`) are drawn ×0.7 of their real size so they sit at
real heights against the comic body (a drum to the hip, a crate below the knee); library items (`chair`, `stool`,
`plant`, `bush`, …) are already at the comic size. `n` ≤ 12 per entry, 1.2–3 m round `near`.

**Gang (alley) cameras.** The alley is x ±2.4 units between the two rows of houses below the eaves (y < 10.5 units).
`SET.cam` never leaves it (it turns along the alley instead); keys you write by hand (`shift`, raw positions) and the
move between two keys are checked by the lint — "the camera is outside the alley / inside a building" names the shot
and the second. An orbit in a gang: keep `angle` within about ±0.6 of the alley's axis (places there face along it),
or go above the roofs (`SET.view("aerial")`, a `high` with a big `dist`). In a gang `<id>-depan` stands against the
opposite row, and an `over` / `close` from there shows a wall or the back of a head: stand the person at a free point in
the middle of the alley (pose `{ pos: [x, 0, z], rotY }`, the same point as `SET.cam({ pos, face }, …)`) and film along
the alley — `angle` ≈ ±1.2 with `look` at a point between the person and the building. The same lint check covers every built set
(a camera inside a house or a facade shows black).

**Directing.** Open on the action (a low / medium / close on whoever does the thing), never on the empty street —
use `SET.view("aerial")` / a `wide` later, for the turn or the payoff. Show the same built set in several panels from
different places (the lint counts each zone of a built set a shot looks at as a place, so `≥ 2 places` is met inside
one set; a built set also counts as the film's own element, though an object of your own still carries a beat better).
In a band panel keep `frac` ≈ 0.22–0.4. Check `--stills`: no shot is a wall, nothing passes through anything.

**Limits.** Six layouts; in a `gang` the camera stays in the alley below the eaves; parametric buildings (no custom floor plans, no upper-floor interiors, no stairs); one room per
`ruangan`; signs are blank colour boards; no CC0 photo props (stand-ins are inked shapes).
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠