# CHRONICLE kit — 3D silhouette history documentaries from a script (naskah) + voice-over

`node SKILL_DIR/new-project.mjs [folder] --kit=chronicle` sets up a project of its own: it copies
`kits/chronicle/project/` (not `starter/`) into the folder and marks it with `kreatorlab-kit.json`. A CHRONICLE project
never shares a folder with another style's kit — its director, scripts and Root are its own (the `src/core` library is
the same as the starter's). Node ≥ 22.18 (the scripts import the TypeScript director directly).

| Folder (in the project) | Content |
|---|---|
| `src/director/` | `parse.ts` (naskah → scenes, tags, lines), `gazetteer.ts` (≈180 places + the volcanoes drawn on maps), `plan.ts` (timing, set / mood / effect rules, cast grammar, camera beats, overlays, one relief region per film), `types.ts` |
| `src/film/` | `ChronicleFilm.tsx` (generic renderer, overlay layout, end card), `PlaceScene.tsx`, `MapScene.tsx` (close / fit / sound rings / route-follow camera), `sets.tsx` (10 sets with anchors), `stage.ts` (stager + camera grammar), `fxextra.tsx` (flames, light shafts, candle) |
| `src/kits/chronicle/` | `Figure.tsx` (posable silhouette people, costumes, poses, gait), `outline.ts` (contour pass), `Stage.tsx` + `looks.ts` (light, fog, sky, grade; 9 moods), `relief.ts` + `Relief.tsx` (3D relief map from coastlines, volcano collapse, rings), `fx.tsx` (ash column, embers, lightning, birds), `props.tsx` (water, fort, ships, stilt houses, palms, volcano…), `Overlay.tsx` (captions, date stamp, name tag, counter, citation, map pins, route line), `cam.ts` |
| `src/data/map-nusantara.json` | Natural Earth land outlines (public domain), lon 86–160 / lat −48–48, 10 m detail for East Java – Sumbawa |
| `stories/` | two example stories: `diponegoro` (9 scenes, Java War) and `tambora` (5 scenes, 1815 eruption): `naskah.txt` + the texts their voice-overs were generated from (`VO-elevenlabs*.txt`); no recordings |
| `scripts/` | `make.mjs` (naskah + VO → plan → score/SFX → stills / preview / final → QA), `sound.mjs` (original synthesised score + SFX, ducking, −14 LUFS mix), `qa.mjs` (11 checks + contact sheets + REVIEW.md), `stills.mjs`, `check-env.mjs`, `gl.mjs` |
| `FORMAT-NASKAH.md` | the buyer's script guide (Indonesian) |

## Commands

```
node scripts/make.mjs <id> --plan                 # stories/<id>/naskah.txt → out/<id>/plan.json (+ warnings)
node scripts/make.mjs <id> --stills auto           # one still per camera beat + every map / end card → out/<id>/stills/_sheet.jpg
node scripts/make.mjs <id> --stills 3s,12s,25s    # chosen seconds (no voice needed, no --silent needed)
node scripts/make.mjs <id> --preview              # 540×960 @ 30 with voice + score
node scripts/make.mjs <id> --final                # 1080×1920 @ 60, −14 LUFS, then scripts/qa.mjs → out/<id>/qa/
node scripts/make.mjs <id> --studio               # MODE STUDIO (a chat): plan + sound, packed for Kreatorlab Studio
#   render profile (PROFIL RENDER line): standar = 1× + SMAA (default) · hemat by itself on light computers / long
#   estimates · --hd = maks ("kualitas maksimal", the 1.5× HD path) — references/chronicle.md › HD look
#   --wide (only when the buyer asks for landscape): 16:9 — stills-wide/, <id>_preview_960x540.mp4,
#   <id>_1920x1080_60fps.mp4, qa-wide/ (comps ChroniclePreviewWide / ChronicleFinalWide)
#   voice: stories/<id>/vo.mp3|wav|m4a  ·  --tts (macOS Damayanti, only after approval)  ·  --silent  ·  --no-music
```

`--plan` and `--stills` never need a voice or `--silent` (without a VO the script is paced at ~2.5 words per second;
`--silent` only matters for `--preview` / `--final`). **Times move**: every edit of the naskah (or a new VO) re-times
the film, so seconds from an older plan land on other shots — use `--stills auto` (it reads the times from the plan it
just made and prints them), or re-read the scene / beat times from the fresh `--plan` before `--stills 3s,…`.

Word timings: whisper.cpp when installed (`WHISPER_CLI` / `WHISPER_MODEL`, `whisper-cli` on PATH, Homebrew), then
every word is re-seated on the VO's speech runs (whisper squeezes expressive pauses; words stay within ~0.2 s);
without whisper the script lines are laid onto the VO's speech runs (line starts usually within ±0.5 s, words paced).
Either way the naskah text must be the VO's words in the VO's order.

Details: [references/chronicle.md](../../references/chronicle.md) (workflow) and `references/chronicle/` (story format,
directing, limits, QA).

## Check the kit on a new machine

`npm ci`, `npm run check-env`, then `npm run smoke` — plans the `diponegoro` example and renders four stills to
`out/smoke/_sheet.jpg` (a grave at dusk, a burning village, a misty forest, a lit hall — with a narrated plan the seconds shift). Look at it before
the first film. `npm run look:cast` renders the silhouette cast with its contour colours.

## Extending (development work, only when the buyer asks)

A missing **place** for maps is one line in `src/director/gazetteer.ts` (name, lon, lat) — allowed per film, with
coordinates checked against a reliable source. A new set, costume, pose or mood is engine work: edit `src/film/` or
`src/kits/chronicle/`, run `npx tsc --noEmit`, then re-plan and re-render the two example stories' stills and look at
them. Per film, write data only.

## QA gate

`scripts/make.mjs` runs the shared QA gate (`scripts/qa-gate.mjs` → `qa-scene.mjs` + `qa-video.mjs`, copied into every
project by `new-project.mjs`; see `references/quality-gates.md` › QA gate): after `--preview` as a report, before
`--final` as a stop (`--force-qa` / `--no-qa` exist for the user's explicit say-so only), then a hard scan of the delivered
file. Results in `out/<id>/qa-gate/` (`-wide` for 16:9). Tagged with `<Solid>` in this kit: every figure (silhouette). Tag anything you
add the same way.

## Set builder (a place built for THIS script)

The ten ready sets (makam, balai, kamar, hutan, desa, benteng, pelabuhan, dek, medan, pantai) are for scripts that
truly happen there. When the story happens somewhere they do not cover — a VOC warehouse street in Batavia, a keraton
square, a Majapahit harbour, a room where a treaty is signed — write a `[SET <id>]` block and let a scene use it.
The builder lays the place out (same layout engine and field names as CERDIK's `SET-BUILDER.md`), keeps it
**period-true** with `era`, dresses it in CHRONICLE's own hand (lime plaster, brick, cut stone, genteng, ijuk thatch,
planks and gedek — procedural, no photo props) and turns it onto CHRONICLE's stage: the lead on the mark facing the
light, the camera behind, the black cast in front of warm masses, haze and god-rays from the looks. `seed` (default:
from the story id) gives every film its own arrangement.

```
[SET batavia] {
  "layout": "jalan", "around": "kota", "era": "kolonial", "seed": 4,
  "buildings": [
    { "id": "gudang", "type": "gudang-voc", "hero": true },
    { "id": "rumah-residen", "type": "rumah-kolonial", "side": "kiri" },
    { "id": "gereja", "type": "gereja-kolonial", "side": "kiri" }
  ],
  "dress": [ { "kind": "karung", "n": 6, "near": "gudang-depan" }, { "kind": "pedati", "near": "pinggir-kiri" } ]
}

[TEMPAT] set:batavia, senja. TOKOH: 6 serdadu berbaris, 1 perwira = emas
[TEMPAT] set:batavia @gudang-depan, senja. TOKOH: 1 saudagar belanda menunjuk = emas, 3 kuli memikul karung
```

- **Without a `[SET]`** the director still builds what the tag names (`src/director/plan.ts` `AUTO_SETS`): masjid /
  surau, candi, pasar, gereja, alun-alun (or halaman / depan keraton), sawah, lapangan, kota / jalan become a built
  set of their own — printed as `set:auto-masjid (lapangan/kolonial, as desa)` — with the era of the film's year
  and a seed from the story id (the same kind of place is the same place through one film). A place nothing
  recognises is built as a neutral village ground (`set:auto-netral`) and `--plan` **warns, naming the tag** — it is
  never the `medan` war camp (tents, red banners), which now needs `medan / perang / pertempuran / kemah`. Auto-built
  places borrow the quiet village's haze and score. For a say in the buildings, the lead's place or the dressing,
  write the `[SET]` yourself.
- The JSON may run over several lines; the block is neither narration nor a scene. One naskah may hold several sets.
- `[TEMPAT] set:<id> @<place>, <waktu/suasana>. TOKOH: …` — `@place` is where the lead stands (optional: without it
  the scene opens on the action — street middle, square middle, the yard gate, the jetty end (the shore path when
  people walk), the table in a room). Mood words (senja, malam, terbakar, kabut, lilin, gunung meletus) work as usual.
- **Who the camera follows**: the lead — the single figure marked `= emas` (gold outline) when there is one, else the
  first single figure with a colour, else the first single figure, else the first group. The lead stands on the mark
  (the `@place`), faces the light and gets the medium / close / low shots; everyone else is placed around it. Order in
  `TOKOH:` does not matter once one figure is `= emas` — give the gold to the person the scene is about.
- `node scripts/make.mjs <id> --places` lists every set's places; `--plan` shows `set:<id>@<place> (layout/era)` per
  scene and warns about unknown ids / places, swapped building types and furniture, and places with no line for walkers.

**era** — `kuno` (before ~1600: kingdoms, candi, rumah panggung, ijuk), `kolonial` (VOC / Hindia Belanda, 1600–1945:
brick warehouses, indische houses, oil-lamp posts, cobbles), `modern`. Default: from the film's year (`[TANGGAL]` /
narration, "abad ke-14" counts). In a historical set nothing modern is drawn: no electric poles, wires, asphalt
markings, AC units, pipes, meter boxes, motorbikes, plastic chairs, glass shop fronts or sign boards; a modern type is
drawn as its period equivalent (`ruko` → `gudang-voc` / `rumah-panggung`, `kantor` → `rumah-kolonial` / `keraton`,
`masjid` → `masjid-kuno`, `toko` → `rumah-kolonial` / `los-pasar` …) and modern furniture becomes period furniture
(`kasur` → `dipan`, `sofa` → `bangku`, `kompor` → `gentong`) or is left out (`tv`, `kulkas`) — each with a `--plan` warning.

**Fields** (as CERDIK): `layout` jalan | gang | lapangan | halaman | tepi-air | ruangan · `around` kota | kampung |
sawah | hutan | pantai | pegunungan | kebun · `ground` · `buildings` (`id`, `type`, `side`, `hero`, `floors`, `color`,
`accent`, `condition`) · `room` (`w d h wall windows door furniture`) · `nature` (kelapa, pohon, pisang, semak, bambu,
beringin) · `dress` · `boats` (`kind`: `perahu` = jukung with outriggers, `kapal` = a three-masted ship at anchor) ·
`size` · `seed`.

**`boats` coordinates (tepi-air)** — metres in the set's own plan (before the stage turns it): the shore runs along `z`
at `x = −4`; **water is `x < −4`** (more negative = farther out), land and the buildings `x > 0`; the pier goes from the
shore to `x = −22` along **`z ≈ −3`**. `z` is along the shore (− / + = the two directions; the stage usually looks
along it). Jukung read well at `x −7…−14` (keep `|z + 3| > 3` to stay off the pier); a `kapal` at `x −32…−50` fills the
background, past `x ≈ −60` the haze swallows it. Without `x` / `z` the builder places them (jukung off the shore,
ships 40–90 m out). A jukung with an `id` becomes a place (on the pier beside it, or on the shore facing it).

**Period building types**: `rumah-panggung`, `pendopo` (open hall, joglo roof), `keraton` (lime-washed hall, veranda,
joglo roof), `benteng` (stone curtain wall, gate, bastions, flag), `gudang-voc` (brick warehouse, gable to the street,
hoist beam), `rumah-kolonial` (indische house, Tuscan veranda, green shutters), `masjid-kuno` (three-tier tumpang roof,
serambi, bedug), `candi` (stepped stone temple, stairs, door niche), `gapura` (split gate), `los-pasar` (open market
shed with lapak), `gereja-kolonial` (gabled church, bell turret). The CERDIK types (`rumah`, `rumah-kayu`, `warung`,
`gudang`, `pos` … and the modern ones with `"era": "modern"`) stay available.

**Period furniture** (`ruangan`): `meja`, `meja-tulis`, `meja-rendah`, `kursi`, `bangku`, `dipan`, `tikar`, `peti`,
`lemari-kayu`, `rak-kitab`, `singgasana`, `gentong`, `pelita` (lit at night), `papan-tulis` (kolonial). A room has
plaster walls, timber beams, shuttered windows on the back wall with the day (or the kit's moonlit sky) behind them and
light shafts falling in; at night an oil lamp, and the `lilin` candle stands on the first table. A lead who writes /
sits at a table sits at its end, side-on (a profile against the window), on a chair the stager adds.

**Dress kinds** (no photo models): `karung`, `tong`, `peti`/crate, `gentong`, `keranjang`, `meriam` (the kit's cannon),
`pedati` (ox cart), `lentera`.

**How it is staged** (`src/setb/anchors.ts`): the place is turned to face −z (obliquely, ±0.55 rad, at a building, so
the street or square recedes beside it), stepped back from a facade so the shot holds the building and the sky; the
second, bystanders, crowd rows, the walkers' line and the camera limit are found against the set's colliders and
walkable ground (a jetty, a room, a yard fence). Fire (`terbakar`) sets the hero and its two neighbours burning; an
erupting / dormant volcano stands behind the stage. Every building, piece of furniture and dressing is a
`<Solid kind="set">` for the QA gate.

Files: `src/setb/` (`types.ts`, `build.ts` layout + era, `anchors.ts` stage adapter, `theme.ts` + `tex.ts`
CHRONICLE_THEME, `Building.tsx`, `SetScene.tsx`), `src/director/parse.ts` (`[SET]` blocks), `src/director/plan.ts`
(`set:` / `@`), `src/film/PlaceScene.tsx` (renders it), `scripts/make.mjs --places`. Tested sets: a colonial Batavia street (jalan, kolonial), Giyanti (lapangan + ruangan, kolonial),
Majapahit (tepi-air + halaman, kuno) — the `[SET]` syntax above is all a naskah needs.

**Light at the water**: the stage faces the key light, so `pagi` / `siang` at a `tepi-air` set looks into a bright sky
over the water — the frame washes pale and the silhouettes lose their edge. Prefer `senja` (warm, the look of the
kit), `malam` or `kabut` for shots facing the sea, or put the day scene at a place backed by buildings (`@los-depan`,
`@<building>-depan`) and check the still.

**Maps**: `[PETA]` and `[RUTE]` written right after each other (no sentence between) become ONE map scene (the route,
plus the map's cincin / meletus words) with a `--plan` note. Any scene tag with no sentence under it is an empty scene
(1.6 s, `--plan` warns): narration belongs under the tag it illustrates, `[PENUTUP]` after the last sentences.

**Period costume**: the year sets the European look — before 1600 officers / captains (`kapten`, `perwira`,
`laksamana` …) and soldiers (`serdadu`) wear the **comb morion** helmet (Portuguese / Spanish 1500s; soldiers in
breeches with an arquebus), 1600–1789 the tricorne, after that bicorne / shako. `(morion)` / `(helm)` forces it,
`(tanpa topi)` takes it off.

Limits: six layouts; parametric buildings (no custom plans, no upper-floor interiors); one room per `ruangan` set; signs
carry no text; the stage always looks one way (−z), so a place facing open water puts its people beside the lead.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠