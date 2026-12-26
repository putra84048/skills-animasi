# PALUNG — deep-sea mystery dives ("misteri laut dalam")

**In this package:** the PALUNG project in `kits/palung/project/`:
- **Director:** a `story.json` (scenes keyed to words of the script / VO) becomes the film: one continuous dive of a
  yellow bathyscaphe (the hero) with a depth curve that only ever goes down, a left depth ruler with a pill, scale
  props hung upside-down from the surface so their tip marks the real depth (Monas 132 m, Burj Khalifa 828 m,
  Everest 8.849 m), creatures (blue whale, anglerfish "monster", giant squid, glowing jellyfish) that cross in front of
  the lamps, lamps that switch on in the dark, a sea floor at the end, a stylised **globe** world (map points, rings
  spreading over the ocean, great-circle arcs, camera flying between the points) and an **iceberg** world seen from
  under the surface (cracks grow, a chunk breaks off). Neighbouring scenes in one world flow without a cut; a change
  of world is a cut through a navy dip.
- **Camera:** always moving — third-person keys around the sub that change angle, height and distance every few
  seconds, widen for creatures, look up from below at the start, shake on booms; never parked.
- **Look:** the SINEMATIK accumulation renderer (real motion blur, thin-lens depth of field, bokeh marine snow, god
  rays and caustics near the surface, bloom, AgX, teal / navy grade with lifted blacks, grain). Overlay grammar:
  big heavy titles + a small sub line (styles: plain, `gelombang` waveform, `tahun` counter, `coret`
  struck through), white label pills tracked to 3D things, word captions lower-centre with keywords tinted, sound rings.
- **Sound:** synthesised water bed, slow minor pad per mood (misteri, tegang, tenang, kagum), deep "bloop" booms,
  sonar / marker pings, whooshes on cuts, lamp relays, whale song, creature groan, year ticks, ice creaks + crash,
  a riser into the last line; ducked under the VO; −14 LUFS.
- **QA:** the delivered film is scanned (`qa-video --hard-only`: unplanned jumps, blinks, black / white runs).
- **Render profiles** (`scripts/perangkat.mjs`, chosen by `make --final` itself): **kualitas standar** by default
  (every sub-frame, SMAA edge smoothing, high-quality encode); **mode hemat** on lighter computers (≤ 8 GB RAM) or
  when the estimate is over 20 min (half the sub-frames; motion blur, bokeh snow, god rays, bloom, grade and fog
  stay); **kualitas maksimal** only when the buyer asks for it (`--hd` / `KREATORLAB_QUALITY=maks`): PALUNG has no
  separate 1.5× HD version, so maksimal renders exactly like standar.

Kit commands and files: § Kit below; the full `story.json` format is § Format below.

## Identity
The deep-sea / ocean-mystery genre (the most watched mystery shorts: "How deep is the ocean", "suara aneh di laut
dalam", "kamera dijatuhkan ke Palung Mariana", Titik Nemo, the Bloop): a descent with a depth counter and familiar
things for scale, one hero vehicle filling the frame, stylised creatures, a mysterious sound or record, a twist or a
fact, and a question to the viewer. One short line of caption, big titles for numbers and names.

Choose PALUNG for **ocean / deep-sea mysteries, depth and scale comparisons, mysterious sea sounds, sea creatures,
trenches, icebergs, anything "di bawah laut"**. Prefer CHRONICLE for history with people and maps on land, BEDAH for
how a built thing works, CINÉSTORY for a story with people. Facts must be true and sourced by the AI: check every
number (depths, years, distances) before it goes on screen; when unsure, say less.

## Workflow — zero-prompt (overrides the general guided flow for this style)
A request like **"Buatkan video PALUNG tentang <the buyer's deep-sea topic>"**, "video misteri laut dalam tentang
<a sound / a creature / a trench / a wreck>", "video kedalaman laut seperti …", a script in that pattern, or a VO +
such a request is the complete brief **and** the go-ahead for setup, direction and the final. The film is always
written from the buyer's own script or topic — the bundled stories (`mariana`, `bloop`) only show the format, also
when the buyer's topic is Palung Mariana or the Bloop (§ Hard bans). Do not recap or stop for approval; ask only when truly blocked. Friendly
Indonesian; say once what you do and how long (≈ 10–25 min).

1. **Project.** In a PALUNG project (`kreatorlab-kit.json` says `palung`) continue there. Otherwise
   `node SKILL_DIR/new-project.mjs --kit=palung` in the current folder (allowed when it holds only hidden files and the
   buyer's VO / script); if it refuses, `node SKILL_DIR/new-project.mjs palung-project --kit=palung` and work inside.
   `npm ci`, `npm run check-env`; on a machine's first project `npm run smoke`.
2. **Script.** Choose the `id` (a-z 0-9 -) and make `stories/<id>/`.
   - **Buyer's script:** keep it word for word in `"naskah"`.
   - **Topic only:** write a ±40–55 s narration (hook with a number or a year → the descent / the mystery with 2–3
     scale or creature beats → the twist or the record → a question to the viewer), simple spoken Indonesian, one idea
     per sentence, true facts only. No narrator is synthesised: without a VO the film runs on captions + music + SFX
     timed from the text; offer the buyer the script with ElevenLabs tags (`[calm, mysterious]`, `[whispers]`,
     `[dramatic pause]`, `[revealing]`) and suggested settings (narrator, slow) so they can record it.
   - **VO:** copy it to `stories/<id>/vo.mp3` (+ `"vo": "vo.mp3"`; keep the matching text in `"naskah"`). Word timing
     needs whisper.cpp: when `make --cek` says it is missing, run `node SKILL_DIR/scripts/setup-whisper.mjs` once.
3. **Story.** First the variety check (§ Variasi below). Write `stories/<id>/story.json` (§ Format): one scene per 1–2 sentences with `mulai` =
   the first words of that sentence; `dunia` laut / bumi / es; depths that grow; a scale prop when the script names a
   depth that compares (`monas`, `menara`, `everest`); a creature when it names one; a `judul` on every number,
   year, place name or twist word (at the exact word with `peristiwa.saat`); map points with real lat / lon on `bumi`;
   `dentum` on a loud sound the script mentions; `retak` → `pecah` on ice; `"dasar": true` on the last sea scene when the film ends at the
   bottom. A creature or an object the script names that the kit lacks is built (§ Limits), not replaced.
   **Pacing comes from the script's own beats.** Everything on screen is something the script says: a creature only
   where it names one, a scale prop only where it names that comparison, a `dentum` only on a sound it mentions,
   `bumi` points only for places it names. A run of sentences over the sub alone stays a run over the sub — the
   camera changes angle, height and distance every ≈ 3 s by itself and the depth ruler keeps counting, so a held
   stretch already has camera life; give it what its own words carry (a `judul` on each number / year / name, `kunci`
   words in the captions, `lampu` where the script says it gets dark, `bumi` when the sentence is about where on the
   map). Never add a creature, a scale prop or a boom the script does not mention to fill time.
   `node scripts/make.mjs <id> --cek` until there are no ✗ errors; an ℹ "hanya kapal selam" note asks you to re-read
   that stretch for script beats you missed — it is not an order to add content (other ℹ notes only explain what was adjusted).
4. **Stills.** `node scripts/make.mjs <id> --stills` → `out/<id>/stills.jpg` (each world, each title, each creature).
   Check: titles readable and not covering the sub, labels pointing at the right thing, the globe showing the points,
   nothing passing through the sub. Fix the story (depths, timings) and repeat.
5. **Final.** `node scripts/make.mjs <id> --final` → `out/<id>/PALUNG_<id>_1080x1920_60fps.mp4` (render in 4-second
   parts, sound, VO mix, QA). It first times one second of the film and prints `PROFIL RENDER: …` (plus
   `PERKIRAAN RENDER: …` when it moves itself to mode hemat): tell the buyer in one plain sentence ("Render sekitar
   8 menit."). Add `--hd` only when the buyer asks for "kualitas maksimal". In a Claude chat it may print
   `NOT FINISHED nn%` (time budget): run the same command again until `READY` (a resumed render keeps its profile).
   If QA reports a jump / blink, look at the strip it names, fix the cause, run again.
6. **Deliver** the MP4 (in a Claude chat the `DELIVER:` path), say in one or two lines what the film shows, and offer
   revisions (other creatures, depths, titles, a VO). Then record the film (§ Variasi).

## Variasi (wajib)
Each dive of the buyer's should feel like a different sea, not the last film with new captions.
- Before choosing the worlds and beats: `node SKILL_DIR/scripts/variasi.mjs lihat palung`.
- Ledger keys for PALUNG: **dunia** = the sea / place of the topic and the world mix (`dunia` laut / bumi / es, the
  `titik` lat / lon: Mariana, Laut Banda, Samudra Selatan, Titik Nemo…) · **tata** = the dive plan: world order,
  `kedalaman` / `kedalaman_akhir`, `dasar`, and the scale marker `skala` (monas / menara / everest) · **waktu** = the
  light zone the film lives in (sunlit near the surface, twilight, the dark with `lampu`), set by the depths and
  `lampu` · **cuaca** = what happens in the water: the creatures (`makhluk` paus / monster / cumi / ubur) and events
  (`dentum`, `es` retak → pecah) · **palet** = the title and point colours (`judul.warna`, `titik.warna`) and the
  original element's colours · **kamera** = PALUNG's camera is automatic; record its signature from the worlds
  used (e.g. `orbit kapal`, `terbang antar titik`, `dari bawah es`, `lebar ke makhluk`).
- A new film differs from each of the last 3 in at least 3 keys: `node SKILL_DIR/scripts/variasi.mjs cek palung
  '{"judul":"…","dunia":"Laut Banda, bumi→laut","tata":"0→7.400 m, monas, dasar","waktu":"senja→gelap","cuaca":"ubur+dentum","palet":"tosca+kuning","kamera":"orbit kapal","elemen":"…"}'`
  before writing story.json (exit 3 = too similar → another sea, creature, depth plan or colours).
- **One original element per film** (`elemen`): a creature or object made only for this story — first choice: the
  thing the script itself names that the kit lacks (its own creature, wreck, probe, buoy, cave mouth). Build it in a new file
  `src/palung/<nama>.ts` exporting `build<Nama>()` → `{ g, pose(t) }` in the style of `src/palung/creatures.ts`
  (simple shapes, emissive spots for the dark), add it in `src/Scene.tsx` next to the squid / jelly (`world.add`,
  show and pose it in `update` for its time window, near `subAt(t)` or `creatureAt(t, …)`), and name it with a
  `judul` at its word (a label pill needs one `<Pill>` line in `src/Overlay.tsx`). Keep it in the lamp light and clear
  of the sub.
- After delivery: `node SKILL_DIR/scripts/variasi.mjs catat palung '<same json>'`.

## Limits — and what to do when the script names something the kit lacks
The script decides, not the kit: what it names is built or, for a real engine limit, kept and shown the closest
honest way. Never swap the script's creature for one of the four, never drop a sentence, never offer another topic.
- **Not in the library → build it.** The kit ships four creatures (`paus`, `monster`, `cumi`, `ubur`) and three
  scale props (`monas`, `menara`, `everest`); `makhluk.jenis` and `skala` accept only those names (`--cek` rejects
  others). Another creature (a shark, a coelacanth, a siphonophore), a shipwreck, a cave mouth, a probe, a cable, a
  hydrothermal vent, another landmark for scale: build it with the file pattern of the original element (§ Variasi):
  `src/palung/<nama>.ts` exporting `build<Nama>()` → `{ g, pose(t) }` in the style of `src/palung/creatures.ts`,
  added in `src/Scene.tsx` next to the squid / jelly (`world.add`; show and pose it in `update` for the seconds of
  its sentence, near `subAt(t)` or `creatureAt(t, …)`), named with a `judul` at its word (+ one `<Pill>` line in
  `src/Overlay.tsx` for a label). A wreck or a cave is a still shape the sub passes, seen from outside. Check it in
  `--stills`.
- **Engine limits** (keep the sentence; say in one line what stands in and why): one bathyscaphe, no people or
  divers (a diver or a crew → the sub and its lamps carry the sentence, the people named in a `judul`); the sub only
  ever goes down (a climb back up → a `judul`, or a cut to `bumi`); the sea is open water beside a cliff — nothing
  is entered (the inside of a wreck, a cave or a cabin → its outside / mouth as a built shape, the inside told by
  the caption and a `judul`); the globe is a stylised map, not satellite imagery; portrait 9:16 only (no 16:9 yet);
  tested on macOS Apple Silicon.

## Hard bans
- Copying the example stories (`mariana`, `bloop`) — their scenes, depth plan, creatures, titles or wording — into
  the buyer's film, also when the buyer's topic is the same as an example's (Palung Mariana, the Bloop): write the
  buyer's own story from the buyer's script or your own checked facts.
- Adding a creature, a scale prop, a boom or a map point the script does not mention, or replacing a creature or
  object the script names with one the kit already has.

## Kit

A project of its own (`node SKILL_DIR/new-project.mjs <folder> --kit=palung`). Remotion 4 + React Three Fiber, Node
≥ 22.18 (the planner's `.ts` files run directly in node). Everything is procedural: no image or model assets; the
globe's land outline is Natural Earth 110 m (public domain), one OFL font (Baloo 2, shared with TIPIKAL).

```
npm ci
npm run check-env                               # Node ≥ 22.18, ffmpeg, whisper.cpp (VO only)
npm run smoke                                   # stills of the example → out/mariana/stills.jpg
node scripts/make.mjs <id> --cek                # check stories/<id>/story.json: plain-language errors + worlds, titles, creatures
node scripts/make.mjs <id> --stills             # one frame per world / title / creature → out/<id>/stills.jpg
node scripts/make.mjs <id> --final              # render (resumable parts) + sound + VO mix + QA → out/<id>/PALUNG_<id>_1080x1920_60fps.mp4
node scripts/make.mjs <id> --studio             # MODE STUDIO (a chat): sound + VO mix, packed for Kreatorlab Studio
```
Flags: `--samples=N` (sub-frames per frame; 24 local, 8 in a Claude chat), `--hd` (kualitas maksimal, only when the
buyer asks), `--no-qa`. `--final` renders in 4-second parts into `out/<id>/parts_*`; when it prints
`NOT FINISHED nn%` (Claude chat time budget, `KREATORLAB_BUDGET` seconds) run the same command again — finished parts
are kept, with the profile they started with. A changed story.json or code starts the parts again.
Render profiles (`scripts/perangkat.mjs`; `--final` times the first second and prints `PROFIL RENDER: …`, relay it
as one sentence): `standar` by default — all sub-frames, SMAA after the tone mapping and before the grain
(`src/core/render/kualitas.ts`), crf 14; `hemat` — automatic on ≤ 8 GB RAM or when the estimate is over 20 min: half the sub-frames (the thin-lens
DOF / bokeh snow lives inside the sub-frames and costs nothing extra, so it stays; so do god rays, bloom, grade, fog);
`maks` (`--hd` / `KREATORLAB_QUALITY=maks`) = `standar`, PALUNG has no 1.5× HD twin. Browser tabs come from the
profile (`KREATORLAB_CONCURRENCY` overrides).
Times on an Apple Silicon Mac: stills ≈ 40 s, final ≈ 5–8 min for a 50 s film (24 sub-frames); mode hemat renders
about a quarter faster.

## Files
- `src/palung/plan.ts` — pure planner (Node + browser): scene starts from VO words (tolerant matching), worlds and
  cuts, the depth curve (scene depths, scale props passed mid-scene, only ever down), lamps, creatures, titles and
  their spans, booms, globe points / arcs / camera keys, ice events, sea camera keys, label pills, captions, sound cues.
- `src/timeline.ts` — the plan for the current story (`src/generated/current.json`, written by make.mjs).
- `src/Scene.tsx` — the SINEMATIK accumulation renderer (motion blur, thin-lens DOF, AA, bloom, AgX, SMAA, grade with
  grain; reads the render profile) and the sea world: bathyscaphe, surface, god rays, cliff, marine snow, bioluminescence, lamps, creatures, scale props, sea floor.
- `src/globe.ts` (map globe + `src/palung/land.json`), `src/ice.ts` (iceberg), `src/whale.ts`,
  `src/palung/creatures.ts` (giant squid, jellyfish, tower, Everest summit, sea floor).
- `src/Overlay.tsx` — titles, captions, depth ruler, label pills, sound rings.
- `scripts/make.mjs` (whisper.cpp word timing cached in `stories/<id>/words.json`; without whisper the script's words
  are spread over the VO length), `sound-plan.mjs` (synth bed + SFX from the plan), `qa-video.mjs`, `stills.mjs`.
- Examples: `mariana` (Palung Mariana: globe → dive past Monas, Burj Khalifa, giant squid, jellyfish, Everest → sea
  floor at 10.935 m), `bloop` (the 1997 Bloop sound: sea → globe with sensors and an arc → whale → anglerfish → years
  → Antarctica → iceberg cracks and breaks → sea; the author's VO film — its `vo.mp3` is not shipped, so it runs on
  the script text).

## Known limits
One bathyscaphe, no people or divers; creatures: paus, monster (anglerfish), cumi, ubur; scale props: monas, menara,
everest; worlds: laut, bumi, es; the globe is a stylised map; portrait 9:16 only; tested on macOS Apple Silicon.
Another creature, a shipwreck, a cave mouth, a probe or a ship's hull is not in the library: it is built as a new
`src/palung/<nama>.ts` (§ Limits), never left out; only interiors cannot be entered.

## Format — `story.json` (Bahasa Indonesia, as for the buyer)

Satu folder per video: `stories/<nama>/story.json` (+ `vo.mp3` kalau ada). Lalu:

```
node scripts/make.mjs <nama> --cek      # cek naskah: adegan, judul, makhluk, kedalaman
node scripts/make.mjs <nama> --stills   # gambar contoh → out/<nama>/stills.jpg
node scripts/make.mjs <nama> --final    # render + musik/SFX + mix VO + QA → out/<nama>/PALUNG_<nama>_1080x1920_60fps.mp4
```

Film selalu satu kapal selam kuning (tokoh utama) yang turun ke laut dalam, dengan penggaris kedalaman di kiri.
Di antaranya bisa pindah ke **bola bumi** (titik di peta, gelombang, garis) dan ke **gunung es** di bawah permukaan.

### Isi utama
| kunci | arti |
|---|---|
| `naskah` | teks VO lengkap. Tanpa `vo.mp3`, waktunya dihitung otomatis dari teks ini |
| `vo` | nama file VO (mis. `"vo.mp3"`). Ada VO → ditranskrip whisper, semua adegan & caption ikut kata VO |
| `kunci` | kata yang dikuningkan di caption |
| `kedalaman_akhir` | kedalaman (m) di akhir film, default 4000. Palung Mariana: 10935 |
| `musik` | `misteri` (default) · `tegang` · `tenang` · `kagum` |
| `adegan` | urutan adegan (lihat bawah) |

### Adegan
```json
{ "mulai": "kata dari naskah", "dunia": "laut | bumi | es",
  "kedalaman": 1650, "skala": "monas", "makhluk": { "jenis": "paus", "label": "Paus biru" },
  "lampu": "menyala", "dasar": true,
  "judul": { "teks": "…", "sub": "…", "warna": "oranye", "gaya": "tahun", "dari": 1997, "ke": 2005 },
  "titik": [ { "nama": "Sumber suara", "lat": -50, "lon": -100, "warna": "oranye", "gelombang": true, "saat": "kata" } ],
  "peristiwa": [ { "saat": "kata di VO", "judul": { … }, "dentum": true, "es": "retak | pecah", "garis": ["Titik A", "Titik B"] } ] }
```
- **mulai** — kata/kalimat pendek dari naskah tempat adegan ini mulai (adegan pertama tidak perlu). Ejaan boleh
  sedikit beda dari hasil whisper ("lima ribu" ↔ "5.000" sebaiknya tulis yang muncul di caption).
- **dunia** — `laut` (kapal selam turun), `bumi` (bola bumi bergaya peta), `es` (gunung es dari bawah air).
  Adegan berurutan di dunia yang sama menyambung tanpa potongan; pindah dunia = potongan dengan kedip biru gelap.
- **kedalaman** (laut) — kedalaman yang dicapai di akhir adegan. Kosong = dibagi rata otomatis. Kapal selam tidak
  pernah naik (angka yang lebih dangkal disamakan).
- **skala** (laut) — benda pembanding yang digantung terbalik dari permukaan, ujungnya di kedalaman aslinya, lewat di
  tengah adegan: `monas` (132 m), `menara` (Burj Khalifa 828 m), `everest` (8.849 m). Boleh daftar: `["monas", "menara"]`.
- **makhluk** (laut) — `paus` (lewat di atas), `monster` (ikan pemancing raksasa, lampu kapal mengarah ke dia),
  `cumi` (cumi raksasa), `ubur` (ubur-ubur menyala). `label` = tulisan pil putih (kosong untuk monster = tanpa label).
  `saat` (opsional) = kata kapan muncul.
- **lampu** — `"menyala"`: lampu kapal menyala di adegan ini. Tanpa ini lampu menyala sendiri saat laut mulai gelap (±800 m).
- **dasar** — `true` di adegan laut terakhir: dasar laut muncul di bawah kapal selam di akhir film.
- **judul** — tulisan besar di atas. `gaya`: `gelombang` (bentuk gelombang suara di bawahnya), `tahun` (angka
  berjalan `dari` → `ke`, `teks` dikosongkan), `coret` (dicoret merah: "bukan …"). `warna`: putih (default), oranye,
  kuning, merah, tosca, biru, es, hijau, atau `#hex`. Judul di adegan = sepanjang adegan; di peristiwa = mulai di kata itu.
- **titik** (bumi) — `nama`, `lat`, `lon` (derajat), `warna`, `gelombang` (cincin menyebar), `saat` (kata kapan muncul),
  `tambahan`: titik kecil lain berwarna sama `[[lat, lon], …]` (mis. sensor lain). Label nama ikut tampil.
- **peristiwa** — `saat` = kata di VO. `dentum` = cincin suara + guncangan + dentuman rendah. `es`: `retak` (retakan
  bercahaya tumbuh) lalu `pecah` (bongkahan jatuh, gelembung) — hanya di dunia `es`. `garis` = busur di bola bumi dari
  titik A ke titik B (nama titik yang sudah ada).

### Contoh
- `stories/bloop/` — suara misterius Bloop 1997 (laut → bumi → laut + paus + monster → bumi → es → laut), VO asli.
- `stories/mariana/` — Palung Mariana tanpa VO (bumi → laut dengan Monas, Burj Khalifa, cumi, ubur-ubur, Everest, dasar laut).

### Batas
Satu kapal selam per film, tidak ada orang/penyelam; makhluk bawaan 4 jenis dan skala 3 jenis — makhluk lain, kapal
karam, mulut gua atau benda lain yang disebut naskah dibuat baru (§ Limits: `src/palung/<nama>.ts`), bukan diganti
dan bukan dibuang; ruang dalam (isi kapal karam / gua) tidak bisa dimasuki; bola bumi bergaya peta (bukan foto
satelit); portrait 9:16; fakta harus dicek sendiri (penggaris memakai angka dari naskah). Isi layar mengikuti naskah:
jangan menambah makhluk, skala atau dentum yang tidak disebut naskah.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠