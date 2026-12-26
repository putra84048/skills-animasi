# KOTAK — "Di kota ini…" blocky-avatar world-rule stories

**In this package:** the KOTAK project in `kits/kotak/project/`:
- **Director:** a `story.json` (cast + scenes keyed to words of the script / VO) becomes the film: blocking on named
  marks, walking, sitting, lying on beds, 27 actions, 18 drawn expressions with blinks, effects that live ON the
  character (number / label over the head, sign icons, a personal cloud that grows into rain and a storm, sun,
  colour drain, shrink / grow, float, transparent, pop in / out), held props, crowds that react together, an
  **automatic camera per shot** (avoids people and furniture in the line of sight, stays inside rooms, fits a group
  in a wide, never shows the back of the subject's head) and a key light that follows the camera.
- **Look:** our own tall blocky toy people, about 4 heads high — a rounded-column head (≈ 27 % of the figure,
  narrower than the shoulders, flat-ish top) with a bold drawn face that reads at phone size, **hair as chunky
  sculpted pieces** (12 hairstyles) and hats that can carry the creator's own letter, an upright block torso,
  straight block arms from square shoulders ending in block mitts, two long block legs on flat block feet, light
  toy-plastic bevels, slightly glossy;
  printed clothing (batik, plaid, stripes, school / police / doctor uniforms, hijab, peci, caping…); candy-coloured
  3D places under a clean blue sky, soft key + fill + a subtle rim light, soft contact shadows; rendered with the
  SINEMATIK accumulation engine (real motion blur, light depth of field, soft sun shadows, a little bloom, clean
  saturated grade). The camera goes close and low on the hero more often than wide.
  Captions: 1–2 bold white words with a dark outline in the middle of the frame, the keyword coloured.
  **The look is KOTAK's own and must not be dressed up as any existing game's avatars** (no stock faces, studs,
  logos, UI or body proportions copied from a game) **nor as another channel's mascot** (§ Hair, hats and the letter).
  `"tampilan": "klasik"` in story.json renders the look of films made before this one (slim figures with a small
  head, pale grade, ≤ 3-word captions low in the frame, the old shot mix) — for re-rendering an older film as it was.
- **Places:** hand-made `kota` (street, pastel houses, gapura with the town's name, smile-scanner gate with a text
  screen), `kelas` (whiteboard text, 6 desks), `rumah` (living room, TV text) — and the **set builder**
  (`src/sets/placeplan.ts`), which builds a place **as that place only when it has a recipe for it**. The 27 recipes (ruang_guru and the four coast places added with the sinema work):
  kamar, dapur, rumah sakit, pasar, warung, kantor, perpustakaan, kantin, bengkel, salon, taman, pantai, jalan raya,
  lapangan, hutan, halte, **sawah** (bunded paddies with rice in rows, a dirt track, a hut to sit in, a scarecrow),
  **stasiun** (low platform, track with a standing coach, canopy, bench, name board, ticket window), **kebun** (crop
  beds in rows, fruit trees, a picket fence, a harvest basket), **restoran** (round clothed tables, pendant lamps,
  cashier), **bank** (glassed tellers, queue ropes, waiting seats, cash machine, vault door), **kantor polisi**
  (holding cell, duty desk, filing cabinets), **dermaga** (a sandy shore, a plank jetty, a moored outrigger boat, crates and
  nets, a keeper's house, a lighthouse far off), **mercusuar** (the striped lighthouse with its door, gallery and turning
  beams, on grass by the sea), **ruang_lampu** (the lamp room: the big lens on its pedestal, a generator, a toolbox,
  window panes, a spiral stair), **laut** (open water with whitecaps and no ground: a fishing boat rides it, a
  lighthouse on the horizon). A name without a recipe is **not** built as that place: the nearest
  recipe or a generic room / yard stands in so the plan still runs, and `--cek` prints a **⚠ PENGGANTI** line naming
  what was asked and what was built (§ The script decides). Props the script names as marks are added
  (`"di": "ranjang"` in an office → a bed is placed).
- **Captions follow the script, not the transcriber:** with a VO, whisper's words give the *times*; the words shown
  and matched (`mulai`, `saat`, `dialog`) are the story's own `naskah` (a misheard "teller" → "Taylor" never reaches
  the screen). `make` says how many words were heard differently; when script and VO agree on less than half the
  words it warns and falls back to the transcript — then make `naskah` say what the VO says.
- **Sound:** synth score per mood (ceria, sedih, tegang, misteri, lucu) + SFX for every effect; ducked under the VO;
  −14 LUFS.
- **QA:** the final is scanned (`qa-video --hard-only`: unplanned jumps, blinks, black / white runs).
- **Render profiles** (`scripts/perangkat.mjs`, chosen by `make --final` itself): **kualitas standar** by default
  (every sub-frame, SMAA edge smoothing, high-quality encode); **mode hemat** on lighter computers (≤ 8 GB RAM) or
  when the estimate is over 20 min (half the sub-frames, no lens depth of field — motion blur, soft shadows, bloom,
  grade and fog stay); **kualitas maksimal** only when the buyer asks for it (`--hd` / `KREATORLAB_QUALITY=maks`):
  KOTAK has no separate 1.5× HD version, so maksimal renders exactly like standar.

Kit commands and files: `kits/kotak/KIT.md`.

## Identity
The "Di kota ini…" genre (Indonesian YouTube / TikTok shorts, 1–7 M views): a town with one strange rule ("di kota
ini, setiap kali kamu bilang *nanti*, muncul awan di atas kepalamu"), shown on blocky game-like avatars; the rule is
visible ON people (a number over the head, a cloud, colour fading) and on in-world signs (gapura, gate screen,
whiteboard, TV); a main character breaks or suffers the rule; a twist / lesson; often a question to the viewer.
Fast cuts (~2 s), one-to-two-word captions in the middle of the frame, confident close-ups and low angles on the
hero, bright clean light, readable backgrounds (no heavy blur).

Choose KOTAK for **"Di kota ini / Di dunia ini / Di sekolah ini…" rule stories, blocky-avatar game-story shorts, moral
fables with blocky characters**. Prefer CERDIK for a clever trick mocked then proven right (stick figures),
TIPIKAL for "tipe-tipe orang" lists, CHARACTER FLOW for one person's inner monologue, NEKAT for an escalating
challenge. Never use real game IP: no platform names, logos, default faces or famous avatars; our own avatars only. The look
is KOTAK's own: never dress a film up as an existing game's avatars (its stock faces, hair or accessory models,
studs, UI, exact body proportions) or as another channel's mascot, word mark or catchphrase — also when the buyer
shows such a video as the reference: take the craft (blocky toy figure, bold face, close camera, short captions), not the
character.

## The script decides, not the kit (KOTAK)
The general rule is SKILL.md › "The script decides, not the kit". What it means in this kit:

- **A place the script names is built as that place.** It has a recipe → use the recipe's own name as `tempat`
  (`sawah`, not `sawah_pagi`: the time goes in `waktu`). It has none → **write the recipe before the story** (pattern
  below); for a one-film variation furnish a recipe with `latar` (`dasar` + `benda`). Never move the scene to a place
  that happens to exist, and never leave a stand-in in the film because it "reads close enough".
- **`⚠ PENGGANTI` is never ignored.** `make.mjs` prints it at every run (and again before `READY`) whenever something
  the script names was not built as such: a place that got the nearest recipe (`terminal` → halte, `kafe` → restoran,
  `stadion` → lapangan…), a name that only partly matches a recipe (`pasar_malam` → pasar), a place with no recipe at
  all (→ a generic room / yard with the name on a board), a `latar` prop the kit does not have (not built). For each
  line: **fix it** (recipe, prop or `latar`, then `--cek` again until the line is gone) — or, only when it truly
  cannot be built here, keep the scene and **tell the buyer in one line at delivery** what stands in and why
  ("Terminalnya saya buat sebagai halte bus besar dulu, ya — mau saya bangun terminal yang lengkap?"). `ℹ` lines are
  only information (a prop added for a mark, another word for the same place, a place furnished through `latar`).
- **Examples are never the buyer's film (hard ban).** `marah-mengecil`, `angka-teman`, `awan-nanti`, the JSON under
  § Format are format demos and the smoke test.
  Never deliver one, never copy an example's `stories/<id>/` folder as the start of a film, never reuse its cast
  (names + looks), its scene list, its order of places, its board texts or its town name — **also when the buyer's
  topic is the same as an example's** ("yang marah mengecil", "angka teman di atas kepala", "bilang nanti muncul
  awan", "kacamata patah"): then the buyer's own script is written fresh and directed fresh — another cast, other
  places, another opening shot, their own town name. All three examples live only in `kota` / `kelas` / `rumah`;
  those three sets are not the menu of places.
- **Two buyers, two films.** Every project carries the creator's own seed (`src/ciri.json`, filled once per computer
  by `new-project.mjs`); a story can pin its own with a top-level `"seed"`. The seed decides each built place's
  layout (mirrored left ↔ right with its door and windows, loose decor moved, an indoor wall tint, the backdrop) and
  who the crowd is. The hand-made `kota` / `kelas` / `rumah` have one layout for everybody — one more reason to
  prefer built places and `latar`.
- **An object in the scene** that is not in the prop list (a well, a cart, a machine, a small building): build it as
  a set prop for this film — a `case` in `buildProp3` + a `PROP_INFO` line (pattern below) — and place it with
  `latar.benda`, in a recipe, or by naming it as a mark. Never substitute a listed prop.
- **An animal:** the cast is people only, so an animal is a **set prop built for this film** (same pattern: a
  chicken, a goat, a buffalo from `ball` / `box` / `cyl`). It stands where it is placed and does not move: show what
  it does by its effect (an `sfx`, a `tanda`, people reacting — `kaget`, `lari`, `tunjuk`), keep it in frame at the
  word that names it, and say so in one line ("Ayamnya saya buat diam di tempat — gaya ini belum bisa menggerakkan
  hewan."). When the animal is the main actor (it has to run, chase, fly), say that and offer a style that can
  (SKILL.md › The script decides) instead of bending the script.
- **An object in the hand (`bawa`)** — the list is fixed: kardus hp buku bunga uang es_krim tas_belanja kunci surat
  piala senter ikan. Anything else is an error in `--cek`, never a silent swap ("payung" is not "bunga"). Extend it for the film:
  add the name to `PROPS` and a `case` to `buildProp` in `src/kotak/fx.ts` (avatar units, origin in the right hand,
  about 1 unit tall; `--cek` reads the list from that file, so the name is accepted at once). Honest fallback for
  what a hand cannot hold here (two-handed or bigger than the person: a ladder, a bicycle, a sack — only `kardus`
  is carried with both arms): build it as a set prop standing next to the person (`"di": "depan_<benda>"`) and say
  so in one line.

**Pattern — a recipe for a place that has none** (here `kandang_ayam`; the same three steps for any place):
```ts
// 1. src/sets/placeplan.ts › R — the place. Outdoors: a 40 × 40 field, the camera looks towards −z, so what makes
//    the place recognisable stands BEHIND the stage (z < −2) and beside it. Indoors: a room (w × d, default 16 × 12),
//    back wall at z = −d/2, door on the right wall at z ≈ 2.4. Keep x −6…6, z −2…5 round the stage free (people).
kandang_ayam: { jenis: "luar", floor: "tanah", papan: "#8a5a2a", stage: [0, 1.0],
  props: [P("kandang", 0, -5.4), P("ayam", 3.2, -2.2, 0.6), P("ayam", -3.6, -2.6, -0.9), P("ayam", 4.4, -3.4, 2.4),
          P("pagar", -6, -8.4), P("pagar", 0, -8.4), P("pagar", 6, -8.4), P("keranjang", -5.2, -1.6), P("pohon", -12, -9)],
  marks: { pintu_kandang: { x: 0, z: -3.2, yaw: Math.PI } },            // a spot of the place's own (optional)
  crowd: [[8.5, -2.5, -1.2], [-9, -3, 1.0]] },                           // where "warga" stand (optional)
// 2. src/sets/placeplan.ts › PROP_INFO — the footprint of every NEW prop (w along x, d along z; front = +z)
kandang: { w: 6, d: 3.6 }, ayam: { w: 0.8, d: 1.0 },
// 3. src/sets/props.ts › buildProp3 — the model, in chunky rounded blocks (box / cyl / ball / inst), origin on the floor
case "ayam": { ball(g, 0.34, 0, 0.5, 0, "#f4efe6"); ball(g, 0.2, 0, 0.92, 0.26, "#f4efe6"); box(g, 0.1, 0.08, 0.16, 0, 0.9, 0.48, "#f2b705", 0.02);
  box(g, 0.06, 0.16, 0.14, 0, 1.12, 0.26, "#d63a3a", 0.02); for (const s of [-1, 1]) cyl(g, 0.03, 0.03, 0.24, s * 0.12, 0.12, 0, "#f2b705", 6); break; }
case "kandang": { box(g, 6, 2.2, 3.4, 0, 1.5, 0, "#b98a55", 0.08, 0.8); box(g, 6.6, 0.2, 4.2, 0, 2.75, 0, "#8a5a3a", 0.06, 0.8);
  for (let i = 0; i < 4; i++) cyl(g, 0.1, 0.1, 0.5, (i % 2 ? 1 : -1) * 2.7, 0.25, (i < 2 ? 1 : -1) * 1.4, "#6b4430", 8); box(g, 1.2, 1.4, 0.06, 0, 1.3, 1.72, "#3a2a20", 0.04); break; }
```
`PROP_INFO` flags: `seats: [{ x, z, y }]` (people can sit: marks `<prop>_1…`), `lie`, `counter: true` (someone
behind + `pembeli` in front), `board: true` (+ `bd: { y, w, h, f }`: it carries the place's text), `flat: true`
(lies on the ground or hangs overhead: no mark, the camera passes), `area: true` (a flat ground area other props
keep off: a paddy, a pond). Recipe fields: `jenis`, `w` / `d` / `wall` (indoors), `floor`, `props`, `stage`,
`marks`, `crowd`, `papan` (board colour), `path` (paved walk), `road` / `rel` (z of a road / a railway along x),
`sea`, `back` (the camera never goes behind this z), `boardWall` (indoors). Then `node scripts/make.mjs <id> --cek`
(the ⚠ line for that place is gone) and `--stills`: **look** that the place reads as what the script says.

## Hair, hats and the letter (the head is what people recognise)
At phone size a character is its **head: hair + hat + face**. Give every named character its own combination; the
crowd is varied by itself. Proof sheet of all of them: `node scripts/stills.mjs Kepala 1 0` → `out/st/qsheet.jpg`
(all expressions: `Faces`, all actions: `Aksi 0.5 0 1 2 3`).

| `rambut` | reads as | | `topi` | reads as |
|---|---|---|---|---|
| `cepak` | short, neat | | `kupluk` | beanie with a cuff and a pom — the best place for a letter |
| `belah` | side part, swept fringe | | `topi` | cap with a peak |
| `acak` | short and messy, jagged fringe | | `peci` | peci |
| `jabrik` | spiky, standing up | | `caping` | farmer's cone hat (no letter) |
| `bob` | chin-length bob with a fringe | | `helm` | rider's helmet with a visor |
| `panjang` | long, centre part, down the back | | `helm_proyek` | hard hat |
| `kuncir` | ponytail with a band | | `topi_polisi` | peaked uniform cap |
| `cepol` | bun on top | | `baret` · `topi_tinggi` · `topi_koki` | beret · top hat · chef's hat |
| `keriting` | curly cap | | `mahkota` | crown (no letter) |
| `botak_samping` | bald on top, hair at the sides | | `tidak` | removes the role's hat |
| `botak` | bald (the brows carry the face) | | | |
| `hijab` | hijab (colour = `warna_rambut`) | | | |

Hair colours (`warna_rambut`): hitam cokelat_tua cokelat pirang merah oranye abu putih pink biru ungu hijau or #hex.
A hat sits over the hair (the top tufts, bun or ponytail are left out under it). `warna_topi` colours it.

**A letter on the hat — the creator's own mark.** `"topi": "kupluk", "warna_topi": "#e23d3d", "huruf_topi": "N",
"warna_huruf": "#ffffff"` (or the long form `"topi": { "jenis": "kupluk", "warna": "#e23d3d", "huruf": "N",
"warnaHuruf": "#ffffff" }`) prints one letter or a short mark (≤ 4 characters, capitals) bold on the front of the
hat; without `warna_huruf` it is white on a dark hat and dark on a light one. The same mark can go on the chest
with `"tulisan"` (hoodie, kaos, jersey). Use it for the buyer's own initial or channel mark and keep it the same in
every film of theirs — it is what makes the hero theirs. The kit's own demo hero wears a red or green beanie with a
white / cream **N**. **The letter and its colours are the buyer's own: never recreate another channel's mascot or
word mark** (for example a blue beanie with a yellow letter that belongs to an existing "in this town" channel, its
name on the chest, its catchphrase) — when a buyer asks for exactly that, give them their own letter in their own
colour pair and say why in one line.

## Workflow — zero-prompt (overrides the general guided flow for this style)
A request like **"Buatkan video KOTAK: di kota ini semua orang wajib tersenyum…"**, "video gaya game kotak-kotak 'di kota
ini…'", a script in that pattern, or a VO + such a request is the complete brief **and** the go-ahead for setup,
direction and the final. Do not recap or stop for approval; ask only when truly blocked. Friendly Indonesian; say
once what you do and how long (≈ 10–20 min).

1. **Project.** In a KOTAK project (`kreatorlab-kit.json` says `kotak`) continue there. Otherwise
   `node SKILL_DIR/new-project.mjs --kit=kotak` in the current folder (allowed when it holds only hidden files and
   the buyer's VO / script); if it refuses, `node SKILL_DIR/new-project.mjs kotak-project --kit=kotak` and work
   inside. `npm ci`, `npm run check-env`; on a machine's first project `npm run smoke`.
2. **Script.** Choose the `id` (a-z 0-9 -) and make `stories/<id>/`.
   - **Buyer's script:** keep it word for word in `"naskah"`.
   - **Idea only:** write a ±35–50 s narration in the genre (hook rule → main character → 2–3 escalating beats → twist /
     lesson → question to the viewer), simple spoken Indonesian, one idea per sentence. No narrator is synthesised:
     without a VO the film runs on captions + music + SFX timed from the text; offer the buyer the script with
     ElevenLabs expression tags (`[mysterious, slow]`, `[playful]`, `[sad]`, `[warm, relieved]`) so they can record it.
   - **VO:** copy it to `stories/<id>/vo.mp3` (+ `"vo": "vo.mp3"`; keep the matching text in `"naskah"`). Word timing
     needs whisper.cpp: when `make --cek` says it is missing, run `node SKILL_DIR/scripts/setup-whisper.mjs` once.
3. **Story.** First the variety check (§ Variasi below). List every place, object, animal and held thing the script
   names and check each against the kit (§ The script decides): what is missing is built first. Write
   `stories/<id>/story.json` (Format below), never from an example's file: cast (peran + overrides so the main
   character is recognisable), one scene per 1–2 sentences with `mulai` = the first words of that sentence, places,
   marks, actions, faces, and the rule as effects / labels / board texts at the exact word (`peristiwa.saat`). Make
   the rule visible every time it is spoken. `node scripts/make.mjs <id> --cek` until there are no ✗ errors **and
   every `⚠ PENGGANTI` line is either fixed or written down to pass on to the buyer** (one line each at delivery);
   `ℹ` lines are information only.
4. **Stills.** `node scripts/make.mjs <id> --stills` → `out/<id>/stills.jpg` (one frame per shot). Check: the subject
   readable and not hidden, faces not under the caption band, the rule visible (cloud / label / board in frame), no
   body inside furniture or another body, and **the place reads as the place the script names** (a sawah shows
   paddies, a stasiun its track and train) with every named object in frame at its word. Fix in the story (kamera
   list, `fokus`, marks, a `ke` path via `lorong`, timing) or in the recipe / prop. Up to 3 rounds.
5. **Final.** `node scripts/make.mjs <id> --final` in the foreground with the longest timeout; repeat on
   `NOT FINISHED`. It first times one second of the film and prints `PROFIL RENDER: …` (plus `PERKIRAAN RENDER: …`
   when it moves itself to mode hemat): tell the buyer in one plain sentence ("Render sekitar 6 menit."). Add `--hd`
   only when the buyer asks for "kualitas maksimal". It ends with `READY <path>` (in a Claude chat also
   `DELIVER: /mnt/user-data/outputs/...`). QA lines with FAIL → fix and render again (only the changed story
   re-renders all parts; a resumed render keeps its profile).
6. **Deliver:** the MP4, one line on what happens, **one line for each stand-in still in the film** (a `⚠ PENGGANTI`
   you could not build away, an animal or object shown as a still prop), and offers ("mau ganti tokoh / tempat /
   warna?"). Plain words, no file or tool names. Then record the film (§ Variasi).

## Variasi (wajib)
Each film of the buyer's should look like a new town, not the last one re-cast.
- Before choosing places and cast: `node SKILL_DIR/scripts/variasi.mjs lihat kotak`.
- Ledger keys for KOTAK: **dunia** = the places (`tempat` of the scenes: `kota` / `kelas` / `rumah` or a built place —
  pasar, pantai, sawah, stasiun, kebun, halte…; the places come from the script, and where the script leaves the
  choice open prefer the set builder with `latar` over the same three hand-made sets) ·
  **tata** = layout: the film's `seed` when pinned, the `latar` override (`dasar` recipe, `benda` list and
  positions) and the marks used ·
  **waktu** = `waktu` (siang / sore / malam) · **cuaca** = KOTAK has no weather: `cerah` (outdoor sky) or `dalam`
  (mostly indoors) · **palet** = the main cast's `warna_baju` / `motif` / `warna_rambut` + `latar.dinding` /
  `lantai` · **kamera** = the `kamera` lists and moves (e.g. `udara + orbit`, `rendah + dorong`, `otomatis`).
- A new film differs from each of the last 3 in at least 3 keys: `node SKILL_DIR/scripts/variasi.mjs cek kotak
  '{"judul":"…","dunia":"pasar+kamar","tata":"warung, lapak di tengah","waktu":"sore","cuaca":"cerah","palet":"kuning+biru tua, dinding mint","kamera":"rendah+dorong","elemen":"…"}'`
  before writing story.json (exit 3 = too similar → change places, time, colours or camera).
- **One original element per film** (`elemen`): a prop or small building made only for this story (a smile-meter
  pole, a "NANTI" clock tower, a cloud-catching umbrella stand…). Add a `case "<nama>"` to `buildProp3` in
  `src/sets/props.ts` (same chunky rounded blocks: `box` / `cyl` / `ball`) and its footprint to `PROP_INFO` in
  `src/sets/placeplan.ts`, then place it in a built place with `"latar": { "<tempat>": { "benda": [{ "jenis":
  "<nama>", "di": [x, z] }] } }` or use it as a mark (`depan_<nama>`); in the hand-made `kota` / `kelas` / `rumah`
  add it in `src/sets/kota.ts` / `kelas.ts` / `rumah.ts`. Show it in at least one shot.
- After delivery: `node SKILL_DIR/scripts/variasi.mjs catat kotak '<same json>'`.

## Format (`stories/<id>/story.json`)
```json
{ "judul": "Awan Nanti", "naskah": "Di kota ini, setiap kali kamu bilang nanti…", "vo": "vo.mp3", "musik": "ceria",
  "kota": { "nama": "KOTA NANTI", "sub": "JANGAN BILANG NANTI" }, "kunci": ["nanti", "awan"],
  "tokoh": { "raka": { "peran": "pelajar_smp", "rambut": "acak", "mata": "bulat" }, "ibu": { "peran": "ibu" } },
  "adegan": [
    { "tempat": "kota", "kamera": ["udara", "sedang"], "warga": 8,
      "tokoh": [ { "siapa": "raka", "di": "trotoar", "aksi": "diam", "wajah": "datar" } ],
      "peristiwa": [ { "saat": "sebuah awan", "siapa": "raka", "efek": "awan", "wajah": "kaget", "aksi": "lihat_atas" } ] },
    { "mulai": "Raka bilang", "tempat": "rumah", "papan": { "teks": "Kartun pagi", "sub": "TV" },
      "tokoh": [ { "siapa": "raka", "di": "sofa", "aksi": "main_hp", "bawa": "hp" }, { "siapa": "ibu", "di": "tengah", "aksi": "tunjuk", "wajah": "marah", "hadap": "raka" } ],
      "peristiwa": [ { "saat": "membereskan", "siapa": "raka", "label": { "teks": "NANTI ×1", "warna": "kuning" } } ] }
  ] }
```
- **Top:** `naskah` (the full narration; required without VO), `vo`, `vo_mulai` (VO offset s, default 0.3),
  `musik` (ceria · sedih · tegang · misteri · lucu), `kota` (gapura text), `kunci` (yellow caption words),
  `tampilan` (absent = the current look; `"klasik"` = the look of films made before it, for re-rendering one as it
  was), `seed` (optional whole number: this film's own layout and crowd; absent = the creator's seed in `src/ciri.json`;
  change it for another arrangement of the same places), `latar` (optional place overrides, below), `tokoh`,
  `adegan`.
- **tokoh:** `peran` — pelajar_sd, siswi_sd, pelajar_smp, pelajar_sma, siswi_sma, guru, bu_guru, polisi, satpam,
  dokter, pedagang, petani, ibu, bapak, pak_rt, nenek, kakek, bos, kurir, gamer, cewek, cowok, koki, raja, pemadam,
  atlet, anak, warga (random). Overrides: `badan` (dewasa wanita anak gemuk lansia), `kulit` (putih terang sawo
  sawo_gelap cokelat gelap or #hex), `mata` (titik anime bulat), `bulu_mata`, `kumis`, `jenggot`, `bintik`, `pipi`,
  `rambut` (cepak belah acak jabrik bob panjang kuncir cepol keriting botak_samping botak hijab), `warna_rambut`,
  `topi` (topi peci caping helm topi_polisi kupluk baret topi_tinggi mahkota helm_proyek topi_koki tidak),
  `warna_topi`, `arah_topi` (`belakang` = worn backwards: peak at the back, strap and a tuft of hair at the front;
  also `"topi": { "jenis": "topi", "arah": "belakang" }`), `huruf_topi` + `warna_huruf` (the creator's own letter
  on the hat, § Hair, hats and the letter; on a backwards cap it sits on the back),
  `baju` (kaos kemeja hoodie jaket jas polisi sekolah batik rompi celemek dokter jersey gamis kebaya satpam sweter),
  `warna_baju`, `warna_baju2`, `motif` (polos garis garis_tegak kotak batik titik argyle denim loreng), `tulisan`,
  `lengan`, `bawahan` (celana celana_pendek rok rok_panjang gamis sarung), `warna_bawahan`, `motif_bawahan`,
  `sepatu`, `kaus_kaki` (a sock colour: a band above the shoe, shows with shorts), `aksesoris` [kacamata
  kacamata_kotak kacamata_hitam tas headphone kalung masker jam gelang].
- **adegan:** `mulai` (first words of the sentence where the scene starts; not for scene 1), `tempat`, `waktu`
  (siang sore malam), `cuaca` (cerah · hujan = rain outdoors · badai = slanted rain, lightning flashes, boats rock
  harder), `lampu` (the place's own lamps — a lighthouse lamp, a boat lantern, the room's light: `nyala` (default) ·
  `mati` · `{ "mati": "<words>", "nyala": "<words>" }` = switched at those words of the VO; indoors the room goes
  dark with them, `--cek` says when the words are not found), `kamera` (udara lebar sedang dekat rendah bahu atas papan — one or a list, one per shot; empty
  = automatic; add a move after a space: "dekat dorong", "lebar naik" — dorong tarik orbit geser naik turun diam;
  without one every shot gets its own move automatically, checked for a clear path, with a punch-in on the shot's
  event and a handheld feel in tegang / misteri scenes), `fokus`, `warga` (crowd size; kota 7 by default), `musik`, `papan` {teks, warna, sub} (gate screen /
  whiteboard / TV / the place's sign), `kunci`, `tokoh` [], `peristiwa` [].
- **tokoh in a scene / peristiwa:** `siapa` (a tokoh id; in peristiwa also `"warga"` = the whole crowd reacts),
  `di` (mark or [x, z]), `ke` (walk to a mark, or a list of marks as a path), `hadap` (a tokoh id or "kamera"),
  `aksi`, `wajah`, `efek` (one or a list), `label` ("120" or {teks, dari, ke, format "Rp{n}", warna, detik} =
  counting), `tanda`, `bawa`; peristiwa also `saat` (words in the VO) or `detik` (s after the scene start),
  `papan`, `sfx`, and in `"gaya": "sinema"` `sorot` (a built thing of the place, e.g. `"lensa_mercusuar"`: a cut
  right at `saat`, about 1.4 s on that thing, then back to the people — for the moment the script turns on an object).
- **aksi:** diam jalan lari lambai tunjuk sorak kaget pegang_kepala sedih nangis bicara mikir lompat duduk bawa
  menari tunduk pinggang takut marah rebah tepuk angkat_bahu lihat_atas telepon main_hp baca saku (hands in the
  pockets, a cocky lean).
- **wajah:** senang sedih kaget marah takut nangis bingung ketawa datar malu ngantuk licik kagum teriak lega jijik
  syok sombong. The five a rule story lives on are drawn strongest: `syok` (shock: tiny pupils, screaming mouth,
  gloom over the brow), `sombong` (smug: side glance, one brow up, smirk), `nangis` (streams of tears), `marah`
  (gritted teeth, a vein), `ketawa` (wide open laugh, tears of joy).
- **efek** (stay with the person into later scenes until undone): luntur / warna, melayang / turun, mengecil /
  membesar / normal, transparan / nyata, muncul / hilang, awan → awan_besar → awan_hujan → badai, cerah (cloud
  gone), matahari / lepas_matahari, lepas_label.
- **tanda:** ! ? hati marah zzz benar salah bintang ide uang matahari. **bawa:** kardus hp buku bunga uang es_krim
  tas_belanja kunci surat piala senter ikan tidak. **sfx:** ding buzzer pop naik turun hujan badai kaget tepuk boing whoosh.
- **Marks** — kota: trotoar trotoar2 trotoar3 gerbang depan_gerbang belakang_gerbang jalan seberang taman taman2
  ujung ujung2 gapura · kelas: papan meja_guru depan pintu belakang lorong lorong2 bangku_1…6 (sit) · rumah: sofa
  sofa2 (sit) tengah tengah2 pintu jendela tv belakang · **any other place:** tengah depan kiri kanan belakang papan
  + pintu (indoors) / jauh ujung ujung2 (outdoors), and marks from its props: `kursi_1…`, `sofa_1…`,
  `bangku_taman_1…`, `halte_1…` (sit), `ranjang`, `ranjang_rs` (lie), `kasir` + `pembeli`, `penjual` + `pembeli`
  (lapak), `depan_<prop>` for the rest; and the new places' own: sawah `gubuk_1` `gubuk_2` (sit) `pematang` `petak`
  `petak_2` (in the paddy) `depan_orang_sawah` · stasiun `peron` `tepi_peron` (facing the train) `bangku_taman_1…`
  (sit) `loket` + `pembeli` `depan_papan_stasiun` · kebun `lorong_kebun` `bedeng` `bedeng_2` `depan_keranjang`
  `depan_pohon_buah…` · restoran `kursi_1…4` (sit) `kasir` + `pembeli` `depan_meja_resto` · bank `teller` `teller_2`
  + `pembeli` `pembeli_2`, `kursi_tunggu_1…3` (sit) `depan_atm` `depan_brankas` · kantor polisi `meja_jaga` +
  `pembeli` `depan_sel` `dalam_sel` `kursi_tunggu_1…3` (sit) · dermaga `ujung_dermaga` `perahu` (by the moored boat) · mercusuar `pintu_mercusuar` ·
  ruang_lampu `depan_lensa` `sisi_lensa` `depan_genset` · laut `di_perahu` or `perahu_nelayan` (seated in the boat).
  `--cek` lists a place's marks whenever one is missing.
  A mark the place lacks becomes an automatic position (an ℹ note, not an error) — when that mark is a thing the
  script names, the thing is **not** built by this: add it as a prop. A prop named as a mark (`kursi_3`, `motor`,
  `sel`) is added to the place. `[x, z]` positions are written in the recipe's coordinates and mirror with the
  place when the seed mirrors it.
- **latar** (optional): `"latar": { "toko_kue": { "dasar": "warung", "dinding": "#ffd6e7", "lantai": "kayu",
  "benda": [ { "jenis": "meja", "di": [2, -3], "hadap": 0 } ] } }`. Props: ranjang ranjang_rs kursi sofa
  bangku_taman halte meja meja_makan meja_kerja lemari lemari_arsip rak_buku rak_toko kulkas dapur kompor kasir
  lapak gerobak tanaman karpet infus tirai wastafel dispenser papan baliho tv pohon pohon_kelapa semak batu ayunan
  air_mancur lampu_jalan lampu_merah motor mobil payung_pantai perahu gawang kotak_sampah lampu_lantai · petak_sawah
  jalan_tanah pematang gubuk orang_sawah · kereta kanopi_peron papan_stasiun · bedeng pohon_buah pagar keranjang
  plang · meja_resto lampu_gantung · teller_bank atm kursi_tunggu tiang_antre brankas · sel perisai · mercusuar
  rumah_jaga dermaga tiang_tambat peti_ikan jaring karang perahu_nelayan lensa_mercusuar jendela_kaca genset
  kotak_alat tangga_putar. Floors: kayu
  keramik keramik_putih karpet_abu (indoors) · rumput rumput_lapangan pasir tanah paving air (outdoors; `air` = open
  water, nothing to stand on but a boat).
  `dasar` must be one of the 27 recipes. A `latar` with `benda` counts as building the place for this film; a
  `dasar` alone (no `benda`) under another name is still that recipe and prints `⚠ PENGGANTI`; a `benda` the kit
  does not have is not built and prints `⚠ PENGGANTI` (make the prop first).

## Directing tips
- Proportions: a figure is about 2.7 units tall (dewasa: legs 0.98, torso 0.95, head 0.73 — about 4 heads); seats,
  grips, labels, clouds, floating and shrinking are fitted to it, and labels sit above the hair or hat. The
  automatic shot mix leads with `dekat` and `rendah` on the hero; a `sedang` shows the figure from the knees up, a
  `dekat` head and chest (it steps back while a label, cloud or sun is over the head). The caption sits in the
  middle of the frame, so the camera keeps faces in the upper half — do not fight it with `atas` on a talking face.
- A busy frame: raise `warga`. Passers-by walk in file (evenly spaced, one direction per lane), so a big number packs
  the pavements without anyone walking through anyone. In a place with its own crowd spots (stasiun, sawah, kebun…)
  the people beyond those spots gather in rows behind the scene's named people and beside them, facing the camera,
  and a `lebar` of a scene with `warga` ≥ 8 steps back and looks down a little so the rows stack up the frame. Put
  the hero a few steps in front of the back edge of the place (`"di": [0, 2.4]` at a station) so there is room
  behind; 9:16 is only about 4 units wide at that distance, so depth, not width, fills it.
- One idea per shot, ±2–3 s; let the planner cut (no `kamera`) or give a list. Camera moves vary by themselves;
  name one only for a specific effect ("dekat dorong" on a realisation, "lebar naik" to open a place, "sedang tarik" to end). `dekat` for the face of the rule,
  `lebar` / `udara` to open a place, `papan` to read a sign, `rendah` for a hero / giant, `bahu` for two people
  talking (falls back to `sedang` when the subject walks).
- The rule must be seen: put the effect / label / board change at the word that says it.
- A label that is a word (`BOHONG`, `NANTI ×2`) is wider than a `dekat` frame and gets cut at both ends: show it in
  `sedang` (the camera pulls back and up a little while a label or sign is over the head); only short numbers fit a
  `dekat`. A person who floats (`melayang`) rises about a head and a half: not inside
  a cell or under a low roof.
- Up to 3 named people per scene read well in 9:16; crowds come from `warga`.
- Seats are approached from the side (desks) or the front (sofa, bench); walks are straight lines — route with
  `lorong` / a `ke` list in the classroom.
- Rain / storm clouds rain indoors too (it is the person's cloud): fine for the genre.

## Limits
No lip-sync; no fights, hugs or touching between people; the cast is people only (an animal is a still set prop
built for the film); vehicles and the train stand parked; a hand holds only the `bawa` list (extendable in
`fx.ts`); walks are straight lines; built places are simple compared with the three hand-made sets, and a place
without a recipe is a flagged stand-in until its recipe is written; the hand-made `kota` / `kelas` / `rumah` do not
vary with the seed; portrait 9:16 (16:9 on request); tested on macOS Apple Silicon.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠