# CHRONICLE — directing and story format

> One file per working step (v2.2.0: merged from `directing.md`, `story-format.md` to stay under the 200-file upload limit).
> Each `##` section below was one file; read the section the step needs.

## Directing a CHRONICLE film (writing the naskah)

The engine directs shots, light, sound and text from the naskah — your job is the story, the facts and the tags.

### Shape of a good film (45–90 s ≈ 110–230 spoken words)
1. **Hook (1–2 sentences):** a mystery or a contrast told on a place — "Di Makassar, ada makam seorang pangeran dari
   Jawa. Bagaimana ia bisa dimakamkan sejauh ini?" A grave, a ruin, a map pin, a date.
2. **Context (map):** where and when — a `[PETA]` with a `[TANGGAL]`.
3. **Turns (2–5 scenes):** each a place with people doing one clear thing (flee, kneel, negotiate, write, march),
   alternating with maps for journeys and jumps in time (`[RUTE]`, a new `[TANGGAL]`).
4. **Weight:** one striking number (`[ANGKA]`) and one cited sentence (`[SUMBER]`) — not more per scene.
5. **Answer + close:** return to the hook's place or map, answer the question, then `[PENUTUP]` with the sources (and
   a "Bersambung — …" title when it is a series).

### Sentences
- One sentence per line, 6–14 words, said in ~2–5 s. Short sentences make cuts; a long sentence holds a shot.
- Put names and years where they are said; keywords (`*…*`) on the word the viewer must remember.
- Write numbers as digits in the naskah (`1825`, `200.000`); the voice text spells them out (see below).
- A scene of 2–3 sentences is ideal; more than 4 sentences in one place → split it with a map or a second place.

### Choosing places and people
- The script's own place decides. A ready set by keyword (§ Set keywords) only when the scene truly happens there;
  any other place (a mosque court, a temple, a market, a keraton square, a VOC street, a treaty room) is built with
  a `[SET]` block (KIT.md › Set builder) — never the nearest ready set in its stead. Say the time of day — it decides the light: dusk and fire for drama,
  misty morning for marches and journeys, night + candle for loneliness and exile, interior day for meetings.
- Every scene needs one lead the camera can hold: a single named person, optionally with a colour. Give groups a verb
  that matches the sentence (`lari` when they flee, `berbaris` when they gather, `berdoa` at a grave).
- Colours keep one meaning for the whole film: amber = the protagonist, crimson = the enemy, violet = victims / the
  dead, cyan = allies, ivory = a neutral named figure. Two or three contoured figures per scene at most.
- Two single people (`1 X …, 1 Y …`) face each other: use it for negotiations, arrests, betrayals.
- A burning village (`desa terbakar, malam`) for attacks, a forest in fog for guerrilla years, a hall for treaties and
  arrests, a small room with a candle for prison and exile, a harbour or deck for departures, a fort for colonial
  power, a war camp for armies, a grave for the beginning and the end.
- A charge, a duel, a sea battle: the silhouettes cannot act it. Show it as a still tableau built for this film
  (rows with raised weapons, ships at anchor), as a map with a route and counters, or off-screen (the people who
  watch or flee, with sound) — and say in the delivery which one you used.

### Maps
- One map every 2–3 scenes keeps the viewer oriented. `[PETA] X` for "where", `[RUTE] A → B → C` for journeys and
  exiles, rings for something heard or felt far away, `meletus` for eruptions.
- Maps stay north-up; the whole film shares one map region (all map places of the film + margin), so very distant
  places in one film make every map wide and small.

### Facts and sources (non-negotiable)
- Check every date, number, name and quote in at least one reliable source (academic books and articles, archives,
  museum or government heritage pages; Wikipedia only as a pointer to its sources). Prefer the source you cite.
- Write what the sources support: "sekitar 200.000", "menurut catatan Belanda", "menurut legenda". Never turn a guess
  into a fact, never add dialogue to real people.
- `[SUMBER]` inside a scene = a short paraphrase on screen + the source; under `[PENUTUP]` = the full list
  (`Author (year), Title; …`).
- Sensitive history (wars, religion, ethnic conflict, colonial violence): neutral wording, both sides' sources when
  contested, no gore, no mockery.

### The voice text (when the buyer generates the VO)
Give the buyer the narration only (no tags), the same sentence order, numbers as words ("seribu delapan ratus dua
puluh lima"), and — for ElevenLabs v3 — expression tags before sentences (`[calm]`, `[serious]`, `[curious]`, `[tense]`,
`[dramatic]`, `[sad]`, `[somber]`, `[whispers]`, `[sighs]`, `[short pause]`, `[pause]`, `[long pause]`), "…" for a held beat
and CAPS for one stressed word. These tags work only on the v3 model (Multilingual v2 reads them aloud). Suggest a deep,
calm documentary voice, Stability "Natural". Example: `stories/diponegoro/VO-elevenlabs-v3-ekspresi.txt`.

### Rhythm the engine adds (so you don't have to)
- A camera beat per sentence; hard cuts between beats and scenes; slow dolly and handheld drift inside a beat.
- Captions word by word; date / name / counter / citation layout that never stacks; music cue per scene, a gong on
  dates, a whoosh on cuts, ambience per place; the end card holds to the last frame.

## CHRONICLE story format — `stories/<id>/naskah.txt`

Plain text, UTF-8. The buyer's Indonesian version of this guide is `FORMAT-NASKAH.md` in the project.

### Lines
- **Header** (optional, before the first scene): `JUDUL: …`, `SERI: …` (shown above the end-card title), `SUARA: …`
  (a note on the voice; not used by the engine), `TAMPILAN: klasik` (the v1.12 look instead of HD — only on request).
- **Narration:** every other line is spoken text. Long lines are split into sentences automatically. One sentence per
  line is best: each line becomes a caption chunk and (usually) a camera beat.
- **Keywords:** `*kata*` or `*dua kata*` → bold, brighter caption words. 1–2 per sentence.
- **Scene tags** start a new scene and apply to the narration below them until the next scene tag:
  `[PETA] …`, `[RUTE] …`, `[TEMPAT] … TOKOH: …`, `[PENUTUP] …`.
- **Overlay tags** attach to the next narration line (or to the scene start when placed before its first line):
  `[TANGGAL] …`, `[NAMA] …`, `[ANGKA] …`, `[SUMBER] …`.
- Narration without any scene tag is allowed: each paragraph (blank-line separated) becomes its own scene — a map when
  it names a known place and no set keyword, otherwise a set picked from its words. Tagged scripts direct better.
- `#` or `//` lines are comments.

### Scene tags
| Tag | Content | Result |
|---|---|---|
| `[PETA] Yogyakarta` | one known place | close oblique view, slow push, pin |
| `[PETA] Tambora sampai Batavia, cincin dentuman dari Tambora` | several places; `cincin` / `gelombang` / `dentum` | starts close on the first place, sound rings expand, camera pulls out until all fit; pins appear in order |
| `[PETA] Tambora meletus` | `meletus` / `letusan` + a volcano | ash column on that volcano |
| `[RUTE] Magelang → Batavia → Manado → Makassar, kapal` | places in travel order (or `→` / `->` in a [PETA]) | dashed route drawn over the scene, the camera travels with its head, then shows the whole trip |
| `[TEMPAT] pendopo karesidenan, siang. TOKOH: …` | location + time + effects, then the cast | a ready set or a place built for the scene (§ Set keywords), a mood, staged cast, camera beats |
| `[PENUTUP] Bersambung — Tahun Tanpa Musim Panas` | end-card title (`—` splits title / subtitle) | 4 s card over the dimmed map with the sources |

A map scene lasts at least 3 s (route 4.4 s) when paced; with a VO it lasts as long as its sentences.

### Set keywords (the `[TEMPAT]` tag's own words decide; there is no default set)
| Set | Keywords | What it is |
|---|---|---|
| `makam` | makam, kuburan, nisan, pusara, astana | grave with headstones, low fence, frangipani, an old roofed grave, trees |
| `balai` | pendopo, balairung, istana, keraton, kraton, aula, singgasana, karesidenan, balai, ruang sidang, loji | hall interior: pillars, table and chair, red carpet, bright doorway and windows, light shafts |
| `kamar` | kamar, ruang, bilik, penjara, sel, pengasingan | small room: barred window, desk with paper and candle, chair, bed |
| `dek` | geladak, di atas kapal, dek kapal, haluan | ship deck at the rail: mast, rigging, sail, sea and sun |
| `pelabuhan` | pelabuhan, dermaga, bandar, syahbandar | wooden pier into the water, crates, lantern, ships at anchor |
| `benteng` | benteng, kubu, bastion | stone curtain wall with gate, bastion, battlements and flag, courtyard in front (lit from the front-left) |
| `hutan` | hutan, rimba, perbukitan, bukit, gua, goa, lembah, sungai | tall trees, clearing, light shafts, undergrowth |
| `desa` | desa, kampung, rumah, dusun, permukiman | stilt houses, coconut palms, open ground |
| `pantai` | pantai, pesisir, tepi laut | sand, sea, palms, a boat on the beach |
| `medan` | medan, perang, pertempuran, kemah, perkemahan | a war camp: tents, red banners, distant hills — only for war and camp scenes |

**Places the director builds by itself** (set builder, period-true by the film's year; printed as `set:auto-<kind>`):

| Tag names | Built | 
|---|---|
| masjid, surau, langgar, musala | a mosque court: `masjid-kuno` (three-tier roof) before 1945, a domed `masjid` later, kampung houses around |
| candi, stupa | a temple court: three `candi`, two `gapura`, a `pendopo`, forest around |
| pasar | a market: three `los-pasar` sheds with baskets and sacks |
| gereja, kapel, katedral | a colonial church on a small town square |
| alun-alun; halaman / depan / gerbang keraton or istana | an alun-alun: `keraton`, `pendopo`, mosque, twin beringin |
| sawah, ladang | a village road between rice fields |
| lapangan, tanah lapang, padang rumput | an open village square |
| kota, jalan, pecinan | a town street of the era (VOC warehouses and indische houses in the colonial era) |

- A building named first wins over a ready-set word after it (`masjid di desa` → the mosque court; `makam di samping
  masjid` → the grave). For anything more specific — which buildings, where the lead stands, boats, dressing —
  write your own `[SET]` and use `set:<id> @<place>`.
- The narration is read for a place only when the tag names none (`[TEMPAT] senja. TOKOH: …`).
- **A place nothing recognises is never a war camp any more:** it is built as a neutral village ground (period houses,
  trees) and `--plan` warns `tempatnya tidak dikenali → dibangun tanah lapang kampung yang netral … BUKAN tempat
  yang disebut naskah`. Write the `[SET]` the script needs; never deliver with that warning unexplained.

### Time, mood and effects (from the `[TEMPAT]` text)
- **Mood:** `terbakar / kebakaran / api / membara / meletus / letusan` → fire light; `malam / gelap / lilin` → moonlit
  night; `senja / sore / petang` → golden dusk; `fajar / subuh / pagi` → misty morning; `siang / terik` → hazy day;
  default dusk. Interiors (`balai`, `kamar`) use their own day / night lighting.
- **Effects:** `terbakar / api` → flames, smoke, embers on the houses (village) or a campfire (field);
  `meletus / letusan / gunung api` → an erupting volcano with ash (village); `kabut` → denser fog;
  `lilin / pelita / lampu minyak` → a candle (room). `hujan` only cools the room's window (no rain is drawn).

### Cast — `TOKOH:` grammar
Groups separated by commas (commas inside parentheses are fine):
`<count> <role or name> (<attributes>) <verb> = <colour>` — every part except the role/name is optional.
- **count:** a number or `satu, seorang, dua … sepuluh, beberapa (4), banyak (14), puluhan (16), ratusan (24),
  ribuan (30)`; up to 40 per group.
- **role → costume** (the era comes from the first year in the script: before 1790 Europeans wear tricornes, later
  shakos / bicornes):
  - `perwira, opsir, jenderal, gubernur, residen, kapten, laksamana, komandan, kolonel, mayor` (+ names like De Kock,
    Daendels, Raffles, Speelman, Coen) → officer, coat, tricorne / bicorne;
  - `serdadu, tentara, kompeni, marsose, garnisun, VOC` → soldier, coat, musket, tricorne / shako;
  - `ulama, kyai, syekh, imam, wali` → turban + robe; `peziarah, haji, santri` → peci + sarong;
  - `pangeran, raja, sultan, sunan, karaeng, arung, bangsawan, adipati, bupati, patih, tumenggung, panglima, datu` →
    destar + sarong + keris;
  - `laskar, pengikut, pejuang, prajurit, pasukan, gerilyawan, pendekar, pengawal` → destar + sarong + spear;
  - `perempuan, wanita, ibu, istri, putri, ratu, permaisuri, gadis, nyai` → bun + long kain;
  - `anak, bocah` → child; `pelaut, awak, kelasi, nakhoda` → bareheaded sailor; `warga, rakyat, penduduk, petani,
    nelayan, orang, pedagang, kuli, pekerja` → caping + sarong;
  - any other word (a name such as *Diponegoro*) → destar + sarong, overridden by the attributes.
- **attributes** (in parentheses): hats `sorban, peci / kopiah / songkok, destar / ikat kepala / passapu / udeng,
  blangkon, caping, shako, bicorne / topi perwira, tricorne / topi laken, sanggul / konde, rambut, tanpa topi`;
  clothes `jubah, sarung, kain / jarik / kebaya, jas / seragam, celana`; things `senapan / bedil, tombak, obor,
  teropong, bendera / panji, dayung, keris, buntelan / bawaan / karung (on the back), di kepala (load on the head)`.
- **verbs → pose:** `lari / kabur / mengungsi` run, `jalan / berjalan / datang / pergi` walk, `berdiri` stand,
  `tolak pinggang` hands on hips, `menunjuk` point, `meneropong` telescope, `berdoa` pray (kneeling, palms up),
  `sujud / menyembah / menghadap` bow, `berlutut / bersimpuh / jongkok` kneel, `duduk / bersila` sit (chair in `balai`
  / `kamar`, cross-legged elsewhere), `menulis` write at the desk, `berjaga / siaga / mengawal` guard, `berbaris` stand in
  rows, `mengangkat / menyerang / bertempur / melawan` raise a fist / weapon, `berunding / berbicara` talk with gestures,
  `menatap / melihat` look up, `membawa / menjunjung` carry. Without a verb: officers stand, soldiers guard, others stand.
- **colour → contour:** `emas / kuning / utama` amber (hero), `cyan / biru / sekutu` ally, `merah / musuh / lawan` crimson
  (enemy), `ungu / korban / duka` violet (victims, grief, the fallen), `gading / putih / netral` ivory (a named figure
  without a side). No colour = plain silhouette (in dark sets a faint ivory edge is added so it still reads).
- **lead** = the first single person with a colour (else the first single person) — the camera frames the lead.
  A second single person stands opposite and faces the lead (conversations, confrontations). Groups of more than six
  or `berbaris` stand in rows; kneeling / praying groups form an arc in front of the set's focus; runners stream along
  the set's path toward the camera in three lanes (the lead alone in the middle one); others take the set's guard /
  bystander positions, kept ≥ 2 m off the runners' path so nobody is run through.

### Overlay tags
| Tag | Write | Shows |
|---|---|---|
| `[TANGGAL]` | `TEMPAT / TANGGAL` (e.g. `MAGELANG / 28 MARET 1830`) or just a date | kicker + big date stamp with a red rule, ~3.4 s |
| `[NAMA]` | `Nama — peran` (em dash or ` - `) | name in caps + role in italic, ~3.8 s; top of frame, or the lower third when a date / counter / citation is on screen |
| `[ANGKA]` | `200.000 jiwa, korban Perang Jawa` or `4.300 → 2.850 m, Tinggi Tambora` | a number rolling from 0 (or the first value) to the target, unit, label; until the scene ends; that camera beat is kept wide |
| `[SUMBER]` | `paraphrase — source` inside a scene; under `[PENUTUP]`: `source; source; …` | inside a scene: the paraphrase with the source line at the top for the rest of the scene; under PENUTUP: the end-card list (else all scene sources) |

### Place names on maps (gazetteer)
Matched case-insensitively as whole words, longest name first. Missing a place → add `P("Name", lon, lat)` to
`src/director/gazetteer.ts` (checked coordinates). The map covers lon 86–160, lat −48–48 (Southeast Asia to Australia).
- **cities / sites:** Batavia, Jakarta, Sunda Kelapa, Banten, Serang, Bogor, Buitenzorg, Bandung, Cirebon, Tegal,
  Pekalongan, Semarang, Demak, Kudus, Jepara, Rembang, Tuban, Gresik, Surabaya, Sidoarjo, Pasuruan, Probolinggo, Malang,
  Ngantang, Kediri, Madiun, Ponorogo, Surakarta, Solo, Kartasura, Yogyakarta, Jogja, Tegalrejo, Kotagede, Plered,
  Selarong, Magelang, Mataram (Java), Banyumas, Kebumen, Banyuwangi, Blambangan, Jember, Lumajang, Sumenep, Bangkalan,
  Pamekasan, Trowulan, Majapahit, Klungkung, Gelgel, Buleleng, Singaraja, Denpasar, Badung, Karangasem, Ampenan,
  Cakranegara, Sumbawa Besar, Bima, Dompu, Sanggar, Pekat, Ende, Larantuka, Kupang, Dili, Makassar, Ujung Pandang,
  Benteng Rotterdam, Gowa, Somba Opu, Tallo, Maros, Bone, Watampone, Wajo, Soppeng, Luwu, Palopo, Mandar, Bulukumba,
  Bau-Bau, Kendari, Manado, Minahasa, Gorontalo, Palu, Ambon, Saparua, Banda, Banda Neira, Ternate, Tidore, Jayapura,
  Hollandia, Fakfak, Merauke, Banjarmasin, Martapura, Pontianak, Sambas, Kutai, Tenggarong, Samarinda, Balikpapan, Aceh,
  Banda Aceh, Kutaraja, Pidie, Medan, Deli, Padang, Bukittinggi, Pagaruyung, Palembang, Sriwijaya, Jambi, Bengkulu,
  Bencoolen, Lampung, Siak, Pekanbaru, Malaka, Melaka, Johor, Singapura, Temasek, Penang, Kedah, Manila, Sulu, Brunei,
  Darwin
- **islands / regions / rivers:** Jawa, Java, Madura, Bali, Lombok, Sumbawa, Flores, Timor, Sumba, Solor, Buton, Sulawesi,
  Halmahera, Seram, Papua, Kalimantan, Borneo, Bangka, Belitung, Nias, Sumatra, Sumatera, Maluku, Minangkabau, Riau,
  Sungai Brantas, Bengawan Solo
- **seas (labels):** Selat Sunda, Selat Malaka, Laut Jawa, Selat Makassar, Selat Bali, Laut Banda, Laut Flores
- **volcanoes:** Tambora, Gunung Tambora, Krakatau, Merapi, Bromo, Semeru, Kelud, Rinjani, Agung, Galunggung,
  Papandayan, Toba, Sinabung, Tangkuban Parahu

### Timing
- With a VO (`stories/<id>/vo.*`): captions, scene cuts (0.3 s before the next scene's first word) and camera beats
  follow the voice. The naskah must contain the VO's words in order; numbers may be digits in the naskah and words in
  the VO.
- Without a VO (`--plan`, `--stills`): paced at ~2.5 words per second with sentence pauses.
- Camera beats: one per sentence (merged when shorter than 1.7 s); solo casts cycle wide → medium → close → low →
  medium, groups wide → medium → group → close → wide; a running lead keeps wide / group framing.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠