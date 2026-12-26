# STORYBOOK — directing and script format

> One file per working step (v2.2.0: merged from `directing.md`, `story-format.md` to stay under the 200-file upload limit).
> Each `##` section below was one file; read the section the step needs.

## Directing a STORYBOOK book

### Pages
- One page = one moment the eye can take in: a place, one to three characters, one action. 4–8 pages for a 30–70 s
  book; 1–3 short sentences (≤ ~25 words) per page — the text is printed under the picture and must fit.
- Read the buyer's text and cut it where the picture changes (a new place, a new time, someone arrives, a feeling
  turns). Never cut inside a sentence; never move sentences between pages out of order.
- Write each `[HALAMAN]` tag from what the sentences show: time + place + the props the text names + every character
  on the page with its verb. If a sentence says it ("hujan turun", "pelangi muncul", "bintang jatuh"), put it in the tag.
- The cast is declared once (`TOKOH:`), and the same look is used on every page — describe colours that tell
  characters apart (a yellow shirt and a blue dress, not two blue outfits).

### Rhythm and variety
- Alternate places or times when the story allows (garden → rain → bedroom → rainbow → night); avoid two consecutive
  pages with the same place, time and action.
- Give every page a visible change: someone walks in, falls, jumps, peeks, hugs, starts crying, falls asleep.
- A page with three or more characters keeps the camera on the whole page (no close-up); one or two characters get a
  close-up on the picture in the middle of the page.
- The cover shows the lead (and a friend) on the story's mood (`[SAMPUL] malam, bukit, bulan. Nara melambai, Bintang.`).
- End softly: a hug, a sleep, a home-coming; `[PENUTUP] Tamat` or `[PENUTUP] Selamat tidur.`

### Writing an original story (idea only)
- Simple words, present the problem early (page 2), let the child character solve it with kindness or courage, end
  warm. Give every book its **own** characters, names and place, grown from the buyer's idea (short names that are
  easy to say) — never the example books' names or cast (Nara, Bintang, Raka, Mimi), never a default place.
- The idea's own animals, things and places go into the naskah as themselves: an animal with `TOKOH:` (its name or
  its shape), a thing with `BENDA:`, a place with `[SET]`. Do not rewrite a kancil into a cat or a market into a
  garden because the ready pieces are nearer.
- Indonesian for children: short sentences, a little repetition ("tinggi, tinggi sekali"), a quoted line now and then
  ("Aku mau pulang," bisiknya).
- Retold folk tales are fine (say "diceritakan kembali"); never use copyrighted or brand characters.

### The narration
- The VO reads the cover lines, then every page's lines in order — nothing else (no "halaman satu", no tags).
- For a VO the buyer generates: give `VO-elevenlabs.txt` with all lines in order and numbers written as words; for
  ElevenLabs v3 an expressive copy with tags such as `[softly]`, `[warmly]`, `[curious]`, `[whispers]`, `[pause]`,
  `[long pause]` between pages (tags are not part of the naskah).
- A calm storyteller voice, unhurried; pauses between pages are added by the director anyway.

### Example
`stories/mimi/naskah.txt` (rain, umbrella, a cat, a bedroom, a rainbow) and `stories/bintang/naskah.txt` (a star falls
past a lit window, cries, is sent home with a kite) show every feature. They are examples of the format only: never
a buyer's book — not their characters, names, places, pages or sentences, **also when the buyer asks for the same
topic** (a star that falls, a cat in the rain). Write that book new, from the buyer's own words.

## STORYBOOK script format (naskah.txt)

The buyer's guide in Indonesian is `FORMAT-NASKAH-BUKU.md` in the project; this is the exact grammar the director reads
(`src/director/book.ts`).

```
JUDUL: Mimi dan Payung Kuning                 ← cover + title page
OLEH: Kreatorlab                                 ← optional: "oleh …" on the cover and the title page
PERSEMBAHAN: untuk yang suka berbagi payung   ← optional: title page dedication
SUARA: lembut, pendongeng                     ← optional note for the narration (not used by the director)
TAMPILAN: klasik                              ← optional, only on request: the v1.12 look instead of HD
TOKOH: Raka = anak laki-laki, rambut pendek hitam, kaos kuning, celana pendek biru
TOKOH: Mimi = kucing oranye
TOKOH: Ibu = ibu berhijab hijau, baju krem
BENDA: gerobak = kotak cokelat beroda         ← optional: a prop of this book (drawn on pages whose tag names it)

[SAMPUL] siang, kebun. Raka melambai, Mimi.   ← optional; lines under it are read over the closed cover

[HALAMAN] mendung, kebun, hujan, payung. Raka memegang payung, Mimi menangis.
Raka membagi payung kuningnya dengan si kucing kecil.     ← printed under the picture AND narrated

[PENUTUP] Tamat                               ← optional; printed in italics under the last page's text
```

- Every non-tag line after a `[HALAMAN]` is page text: one sentence or more per line; sentences are split at `. ! ? …`.
  Narration order = cover lines, then the pages' lines in order. The VO must read exactly these.
- `*kata*` is allowed but has no effect (the stars are removed from the print).
- Lines starting with `#` or `//` are comments.

### TOKOH (cast) — declared once, referred to by name
`TOKOH: <Name> = <description>` (`:` also works instead of `=`). The name must appear in the page lines' tag to put the
character on that page.
- **Animals / friends.** The first animal the description names makes the character an animal — unless a person
  word comes before it (`anak perempuan yang memeluk kucing` is a girl; `anak gajah`, `ibu bebek`, `si kancil` are
  animals). The first colour word colours it (`kucing oranye`), a second one its accent (mane, shell, stripes).
  - **Ready critters:** `kucing`, `kelinci`, `anjing`, `burung` (pipit, merpati), `bebek` / itik, `ikan`, `kupu`,
    `bintang` (a living star).
  - **Any other animal is built** from its name: kancil / pelanduk, rusa / kijang, gajah, harimau / macan, singa,
    kuda, zebra, keledai, kuda nil, sapi / lembu, kerbau, kambing, domba, babi, badak, jerapah, buaya, komodo / kadal
    / cicak, kura-kura / penyu, rubah, serigala, beruang, tikus, tupai, landak, naga, dinosaurus · monyet / kera,
    orangutan, katak / kodok, kanguru · ayam, ayam jago, anak ayam, burung hantu, elang / garuda, bangau, merak,
    angsa, gagak, penguin · paus, hiu, lumba-lumba · ular, cacing, ulat · lebah / tawon, semut, kumbang / kepik,
    capung, belalang.
  - **An animal with no known name is described** — a body plan + traits, and it is built the same way:
    `TOKOH: Bobo = hewan berkaki empat cokelat, moncong panjang, ekor tebal, berduri`. Plan: `berkaki empat` ·
    `berkaki dua` · `burung` / berparuh · `ikan` / bersirip · `melata` · `serangga`. Traits (they also change a named
    animal: `gajah kecil`, `kancil bertanduk`): `telinga panjang / runcing / bulat / lebar / jatuh`, `tanpa telinga`,
    `ekor panjang / pendek / lebat / berjumbai / tebal / kipas`, `tanpa ekor`, `bertanduk`, `tanduk bercabang`,
    `bercula`, `belalai`, `moncong`, `rahang` (long jaws with teeth), `surai`, `tempurung`, `bersayap`, `berduri`, `gading`,
    `jengger`, `leher panjang`, `kaki panjang / pendek`, `belang / loreng`, `totol / bintik`, `besar / kecil /
    raksasa / mungil`.
  - A description that is neither a person (no `anak / ibu / …`, no clothes or hair) nor a readable animal becomes a
    child puppet **with a `--plan` warning naming the character** — fix the line (never leave it: a trenggiling drawn
    as a child is the bug this warning exists for).
- **People:** build from words — `anak` → child; `ibu ayah bapak guru paman bibi tante om petani nelayan dewasa` →
  adult; `nenek kakek tua lansia` → elder (grey hair, slight stoop). Female if `perempuan ibu nenek bibi tante gadis
  putri`.
  - hair: `hijab / kerudung / jilbab` · `peci / kopiah / songkok` · `kuncir dua` (two puffs) · `sanggul / konde / cepol`
    (bun) · `rambut panjang` · `rambut pendek / cepak` · `botak` · `bob / poni`; defaults: girl bob, woman bun,
    male short.
  - outfit: `gaun` (dress) · `rok panjang / kebaya / kain` (long skirt) · `jubah / gamis` (robe) · `celana panjang /
    baju koko` · `celana pendek / kaos`; defaults: girl dress, woman long skirt, man shirt + trousers, boy shirt + shorts.
  - colours after the garment word (one word may sit between: `celana pendek biru`): `gaun / baju / kaos / kemeja /
    jubah / gamis / kebaya` → top; `celana / rok / kain / sarung` → bottom; `rambut` → hair; `hijab / kerudung` → scarf.
    Colours: merah, merah muda / pink, oranye / jingga, kuning, hijau, hijau muda, toska, biru, biru muda, biru tua,
    ungu, coklat, krem, putih, hitam, abu(-abu), emas, perak.
  - extras: `berbintik / polkadot` dots, `bergaris` stripes, `kacamata`, `jenggot / janggut`, `kulit sawo / gelap /
    terang`.

### BENDA (props of this book) — optional
`BENDA: <nama> = <shape> <colour> [extras]` — shape `kotak` · `bulat` · `lonjong` · `segitiga` · `tiang`; extras
`besar / kecil`, `beroda` (two wheels), `bergagang` (a handle), `bertangkai` (a stalk and leaf). It is drawn on every
page whose tag names it, on the ground between the cast (in the hand of a person who `memegang / membawa` it when no
balloon, lantern or umbrella is on the page). Known by name without a `BENDA:` line: bola, batu, keranjang / bakul,
ember, peti / kotak / kardus, gerobak, tong / gentong, tenda, apel, jeruk, mangga, tomat, semangka / labu, timun,
pisang, jagung, wortel, telur, kue / roti, tiang / tongkat. Up to 4 things a page.

### [HALAMAN] tag line — what the picture shows
Free words, any order. Recognised (first match wins) — **a scenery word that is none of these is not drawn and
`--plan` says so** (`"pasar" … tidak dikenal → TIDAK digambar`): make it a `BENDA:`, build the place with `[SET]`,
or take the word out and tell the buyer:
- **Time:** malam · senja / sore / petang · mendung / hujan / gerimis · siang · pagi. Default siang.
- **Place:** kamar / tempat tidur / ruang · sekolah / kelas · kota · pantai · laut · gunung · sawah / ladang · sungai /
  kali · hutan · desa / kampung · taman · langit / awan (no ground: flying pages) · kebun / halaman / rumah. Default kebun.
- **Props:** rumah, pohon, bunga, semak, awan, bulan, matahari, bintang, pelangi, hujan, perahu, layang(-layang), balon,
  lentera / lampion, kado / hadiah, buku, payung, tempat tidur, lampu, kupu(-kupu), burung, kelapa, cemara, kilau.
  Places add their own scenery (a garden has a house, a tree, hills and bushes; a bedroom a window and a rug; a beach
  sea, sand, a palm and a boat).
- **Actions:** for every declared name in the tag, the verb **after the name in its clause** (clauses split at `.`, `;`
  and `, <Capital>`): mengintip (needs the house: garden pages) · jatuh · terbang / melayang · berenang · layang (flies
  a kite) · memeluk <Name> (both hug) · menangis · sedih / murung · terkejut / kaget · senang / tertawa / gembira /
  tersenyum · tidur (bed in a bedroom, else on the grass) · duduk / jongkok · menunjuk · melambai · melompat · berlari ·
  berjalan / pulang / pergi / datang · menatap / melihat / mendongak · memegang / membawa (balloon, lantern, umbrella
  when that prop is on the page, else the page's first `BENDA` thing) · berdiri. A name with no verb stands; a verb
  the puppets cannot act (`memanjat`, `makan`, `menari` …) also stands, **with a `--plan` warning** — choose a verb
  from the list or say in one line that the page shows the character standing.
- Up to 5 characters on the ground per page (slots across the picture); fliers, fallers and peekers do not take a slot.

### Timing
Without a VO the lines are paced at a read-aloud speed. With a VO every line keeps its own audio; the director only
inserts pauses between pages (≈ 2 s page turn) and keeps the narrator's own pauses inside a page. A page lasts at least
3.2 s. Cover lines play over the closed cover, then the cover opens (1.8 s).
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠