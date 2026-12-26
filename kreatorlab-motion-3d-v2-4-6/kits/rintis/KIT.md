# RINTIS + TARKAM kit — two styles, one kit (styles 28 and 29)

The two styles ship together: `node SKILL_DIR/new-project.mjs <folder> --kit=rintis` (or `--kit=tarkam`, the same kit)
copies both into `src/kits/rintis/` and `src/kits/tarkam/`. **Read only the half for the style you are making:**
RINTIS below, [TARKAM](#tarkam--a-big-club-loses-to-eleven-things-that-cannot-play-style-29) after it.

# RINTIS — a small business built in front of you, then counted honestly (style 28)

This half is the map of `src/kits/rintis/` (plus what the kit shares: the outdoor stage, site and rounded-box helpers into
`src/kits/infrastruktur/`, RANCANG's skin — script clock, cut camera, font loader, rain — into
`src/kits/rancang/skin.tsx`, the fonts, and two helper scripts into `scripts/`), and the style reference.

## Identity

A pastel toy diorama on a wooden deck: one business, started from a single purchase and grown through three
problems, then the month counted on a cream studio shelf. The viewer is "kamu". Calculation cards sit at the top,
coins stack on the floor as the day's income, a yellow block is the month's omzet and every cost is sliced off it.
Colours are muted on purpose (a brighter first palette was rejected as "terlalu terang"): do not brighten the kit.

## What is here

| File | What it gives |
|---|---|
| `kit.tsx` | `useMat` (the muted palette), `Papan` / `useTeks` (text on a board, shrinks to fit), `Pohon`, `Semak`, `Lahan` (grass, kerb, road), `Kota`, `Studio` (cream void, optional shelf), `Balok`, `KartuHitung` (the calculation card), `Teks` (captions: words arrive as spoken, number phrases ride a yellow pill in digits) |
| `kit2.tsx` | `Tokoh` (walk, sit, drink, reach, cheer, droop; `bawa` puts a thing in the right fist; `rupa` makes it the person the script names), `langkah` (a walk at a safe, near-constant speed), `Dek` (the deck and back wall every business stands on), `DariDus` (a purchase falls in as a box, the box opens, the thing rises out), `Kardus`, `Koin`, `Minuman`, `Booth`, `Tenda`, `Bangku`, `Kulkas`, `Nampan` (tray of months), `Timbangan`, `KubusTanya`, `Konfeti`, and `pegas` / `pop` / `tumbuh` (nothing appears at full size) |
| `hitung.tsx` | **The counting act, shared by every film**: give it one `Hitung` object (omzet, costs with their times, modal, months, the two halves of the twist) and it returns the shots, cards, sounds and studio props of omzet → potong → bersih → balik modal → belah → timbang → "bisnis apa lagi?" |
| `example/EsTeh.tsx`, `example/Laundry.tsx` | Two reference films from unrelated businesses (a tea stall: tent, benches, fridge, flavours; a laundry: washers from boxes, a clothesline in the rain, baskets queueing, an express service). **Start from Laundry.** A pattern, not a menu: a third film must not look like either |
| `Films.tsx` | Registers `EsTehPreview` / `…Final` / `…FinalHD` and the same for `Laundry` (and mounts TARKAM's list). A new film adds one line |
| `scripts/potong.mts` | `node scripts/potong.mts <path to the film .tsx>` → `CUTS=` (for `qa-scene.mjs` / `render-final.mjs --cuts=`), `MID=` (one still time inside every shot), `DUR=`. Rebuilds the film's clock from its source, so run it again after any change of script, shots or voice |
| `scripts/tinjau.py` | `python3 scripts/tinjau.py out/qa-scene/<Id>Preview` stacks the QA strips into one image and lists the ids still without a verdict |

## The grammar

1. **Hook, one object per phrase.** "Kalau kamu beli *X* *harga*, sama *Y* *harga*, terus kamu *jual/terima* *Z*
   *harga*, kamu udah berhasil bikin *usaha*." A box drops, X rises out of it, Y pops beside it, a customer walks in,
   the sign pops on the last phrase. No wide establishing shot first: open close on the box.
2. **First income.** "Sehari laku *n*, kamu dapet *Rp*." Coins stack on the floor (one coin per fixed amount).
3. **Three rounds of Tapi / Jadi.** "Tapi *masalah yang kelihatan*." then "Jadi kamu *beli/pasang/buka* *solusi*,
   *harga*. Sekarang *pendapatan baru* sehari." Each problem must be something the picture can show going wrong
   (a tiny cup emptied in one sip, a queue wilting in the sun, laundry that will not dry, baskets piling up), each
   fix a thing that visibly arrives. The third fix introduces a second product at a higher price: it sets up the twist.
4. **Omzet sebulan.** "Sehari laku *a* yang biasa, *b* yang baru. Omzetnya jadi *N* juta sebulan."
5. **Potong.** "Tapi itu belum untung. Jadi kamu potong dulu. *Biaya 1* ..., *biaya 2* ..., ..." then
   "Bersihnya *M* juta sebulan."
6. **Balik modal.** "Sekarang kamu hitung. Modal awalnya *K* juta. Dibagi bersih *M* juta, berarti balik modalnya
   sekitar *b* bulan."
7. **Twist.** "Tapi pas omzetnya kamu belah, yang *biasa* *p* juta, yang *baru* *q* juta." with q > p.
8. **Close.** "Selamat, kamu udah berhasil bikin *usaha*, yang omzetnya malah gedean *yang baru*. Mau bikin bisnis
   apa lagi?"

Narration is second person, casual ("kamu", "udah", "nggak"), numbers spoken as words. About 190 to 210 words gives
75 to 80 seconds at a brisk narrator pace.

## When the buyer's script leaves the grammar

The buyer's words stay. Map them to the closest steps and leave out what the script does not have:
- **No closing question** ("Mau bikin bisnis apa lagi?"): leave `apa` out of `H.T`. The three mystery cubes, their
  shot and their cut disappear (in `potong.mts` too); the film ends on the party shot.
- **A twist without numbers** ("ternyata yang paling untung gorengannya"): the balance needs two halves that add up to
  the omzet. Choose them so the script's winner is the heavier half, keep the card's "ilustrasi" line, and name the
  two assumed numbers to the buyer at delivery so they can send the real ones.
- **No twist at all**: still give `kiri` / `kanan` (the main product against everything else) or, if the script has one
  product only, split the omzet into "hari biasa" and "akhir pekan" and say so at delivery.
- **Balik modal said in one sentence** ("Modal tujuh setengah juta balik dalam satu bulan"): put `hitung`, `modalV` on
  "Modal", `dibagi`, `berarti` on "balik", `bulanV` on the number of months; `bulan: 1` gives a one-slot tray.
- **A product that was never introduced** (the twist names gorengan, the rounds never did): let it arrive in the
  party shot at the latest, better in the round where it would start selling.

Framing: at fov 30 (the RINTIS shots) a portrait frame shows a width of about 0.3 x distance, so people who must be
seen together stand within that width; a customer never stands between the camera and the seller.

## People follow the script

The default person is anonymous on purpose ("kamu"). As soon as the script says who someone is, show it with `rupa`
on `Tokoh`; never leave a named kind of person as the default figure.

| The script says | `rupa` |
|---|---|
| ibu, mbak, penjual berhijab | `{ kepala: "hijab", tutup: "#a9b7a0" }` (or `"panjang"` / `"kuncir"` for hair) |
| bapak, pak haji, kakek | `{ kepala: "peci" }`, `{ kepala: "botak" }`, `rambut: "#9a9a9a"` for grey hair |
| anak, adik, murid | `{ tinggi: 0.7, kepala: "kuncir" }` (the head stays large, like a child's) |
| koki, barista, tukang, kasir | `{ celemek: "#3d5ea6" }`, `{ kepala: "topi", tutup: "#b5533c" }` |
| a uniform or brand colour | `baju`, `celana` as colours, muted like the palette |

One person keeps one `rupa` for the whole film (declare it once as a constant). What `Rupa` does not have (glasses, a
helmet, a backpack, an ojek jacket with text, an animal, a robot) is drawn in the film file from `RB`, `UNIT` shapes and
`cat("#colour")`, exactly like a new prop, and placed on the figure's group or passed as `bawa`. Check every changed
person in a still from the front and from behind before the gate.


Pick round numbers and check every one before showing the script:
- each daily income = quantity x price, exactly as the card will print it;
- omzet = daily total x 30; the two halves of the twist add up to the omzet;
- bersih = omzet minus the costs listed; modal = the sum of everything bought in the hook and the rounds;
- balik modal = modal / bersih, a whole number of months (the tray shows one slot per month, five per row).
- the twist compares exactly two halves. With three or more products, group them: "yang biasa" against
  "yang baru" (print and binding together against plain copies).

They are illustrations, and every card already says "Ilustrasi, angka tiap daerah beda". Tell the buyer the numbers
are invented unless they supplied them.

## How a film file is laid out (follow `example/Laundry.tsx` top to bottom)

- `SCRIPT`, then `S = voice(SCRIPT, VO.words, …)` (or `voice(SCRIPT, null)` until there is a recording).
- `T`: one anchor per beat and per event, `at("first words of the phrase")` or `after("words before a number")`.
  A phrase must be unique in the script up to that point; `at()` returns the first match.
- `FRASA`: number phrases and how captions print them (`["dua belas juta", "12 juta"]`), longest first, plus the
  keywords that deserve a yellow pill.
- `H: Hitung`: omzet, modal, bulan, the costs with their times, the two halves, and the map from this film's anchors
  to the counting act's. That one object drives the shots, cards, sounds and props of steps 4 to 8 (`hitung.tsx`).
- `KARTU`: the calculation cards of act 1, then `...kartuHitung(H)`.
- This film's own props (a part is 10 to 40 lines), `SHOTS` for act 1 followed by `...shotsHitung(H, ST[1])`.
- `CUES`: a soft whoosh per cut, one sound per visible event, `...cuesHitung(H)`; music moods per beat.
- The component: states as functions of `t`, the scene, the studio group at `ST` for inserts and the counting act.

## Parts that exist

`kit.tsx`: `useMat` (the muted palette), `Papan`/`useTeks` (text on a board), `Pohon`, `Semak`, `Lahan` (grass, kerb,
road), `Kota`, `Studio` (cream void, optional shelf), `Balok`, `KartuHitung`, `Teks` (captions).
`kit2.tsx`: `Tokoh` (walk, sit, drink, reach, cheer, droop; `bawa` puts a thing in the right fist; `rupa` makes it the person the script names), `Dek` (the wooden
deck and back wall every business stands on), `DariDus`, `Kardus`, `Koin`, `Minuman`, `Booth`, `Tenda`, `Bangku`,
`Kulkas`, `Nampan`, `Timbangan`, `KubusTanya`, `Konfeti`, and `pegas` / `pop` / `tumbuh`.
`hitung.tsx`: the counting act.

## Direction notes

- One shot per beat, hard cuts, a slow move inside each shot. Close on the thing being talked about; wide only for
  "kamu udah berhasil" and the coin counts.
- Studio inserts (a product alone on the cream shelf) break up the diorama. One or two per film is enough; use them
  where the fix is a product or a price, and frame the product large (it should fill a third of the frame height).
- Wide shots stay close enough that people read: camera distance 20 or less on an 8-metre deck. A wide shot where
  the people are a few pixels tall over an empty floor is the most common weak frame.
- Check every still for a counter or sign cut by the frame edge, one board covering another, and a caption pill
  sitting on the thing it names. Boards shrink their text to fit, so a long label just gets small: widen the board.
- If the script says a queue reaches the door, there must be a door. Build the thing the sentence names.
- A canopy or roof hides the people from high angles: keep tent shots at 16 to 20 degrees elevation.
- Seated customers face the stall, backs to the camera, like the reference. A closeup of one of them needs the
  camera on the side that is not behind a wall.
- The owner reacts: cheers on "berhasil", droops on a problem.

## Making a film from a buyer's idea

1. **Script** in the grammar above, numbers checked, shown to the buyer (Door A step 1). A buyer's VO is transcribed
   and used as the script; if it does not follow the grammar, keep its words and map its beats to the closest steps.
2. **Film file** in `src/scenes/<name>/<Film>.tsx`, copied from `example/Laundry.tsx` in structure only; start with
   `const S = voice(SCRIPT, null);` (copying an example's recording line would time the film to another voice).
   Register it in `Films.tsx`.
3. **Props**: build every thing the script names (10 to 40 lines of rounded boxes each). If the script says a queue
   reaches the door, there is a door.
4. **Stills**: one inside every shot (`potong.mts` prints the times), look at the sheet, fix, repeat. Two or three
   rounds are normal. This is the look check of Door A.
5. **Gate, then the test render without narration**; with the voice: `npm run vo`, wire the timing in, `potong.mts`
   again, stills of the shortest shots, gate, `render-final.mjs --vo=… --sound`. `npm run vo` finds whisper.cpp by
   itself; if it prints `NO WORD TIMING`, fix that first (`npm run check-env`), never build on evenly spread words.
   `render-final.mjs` keeps its review notes in `out/qa/<name of the output file>/qa-video.review.json`; "ok: …"
   lines written after a stand-alone `qa-scene.mjs` run (`out/qa-scene/<Id>Preview/`) are brought over automatically.

`potong.mts` reads the source as text: anchors must be written `name: at("…")` / `name: after("…")` inside `T`, and
shots `{ id: "x", a: T.name, …` (an offset `a: T.name - 0.2,` is understood; the first shot's `a: 0` is skipped).
Count the cuts it prints against the shot list once.

## Known behaviour

- **People never spin.** Turn through the nearest direction: from facing −x (−π/2) to facing the wall use −π, not
  +π (a 270° pirouette). End a walk on a whole step (`d = n·π / 4.6`) so the legs do not snap when it stops.
- **Walks strobe above about 3 m/s** and the gate reports LONCAT on a leg. Use `langkah(t, a, jarak)` for the
  progress, keep entrances to 3–4 m, and give each person in a queue a spot of their own at least 1 m apart.
- **A non-uniform scale of zero renders black** for a frame: use `tumbuh(k)` with `visible={k > 0.001}`.
- **A test render without narration is about a quarter longer** than the narrated film will be (the planned clock
  reads slower than a narrator). Say so, or the buyer thinks the film is too long.
- **The twist compares two halves.** Three products are grouped into "yang biasa" and "yang baru".
- Scene QA runs in one tab (`--concurrency=1`) and takes about 3 minutes for a 100-second film. Designed changes the
  video scan flags in most films: a box falling into frame, a coin landing, a cut piece leaving the shelf, a cube
  dropping on the balance. Look at each strip before writing "ok: …".
- Portrait only is checked. Landscape follows production-kit.md › Landscape and needs its own stills round.
- Tested on macOS Apple Silicon. One buyer-style test from a fresh project (a photocopy shop, un-narrated) reached a
  delivered MP4; its weak frames were wide shots with tiny people and props cut by the frame edge: check for those.

---

# TARKAM — a big club loses to eleven things that cannot play (style 29)

This half is the map of `src/kits/tarkam/` (it uses the same shared files and the same two scripts as RINTIS) and
the style reference.

## Identity

A football broadcast played straight: a stadium with a confetti crowd, toy players with numbers, a score bug, big
two-line titles, a dry commentator. The opponent is eleven identical objects, and every goal comes from what that
object really does. Lit by a side sun with real shadows on the grass.

## What is here

| File | What it gives |
|---|---|
| `kit.tsx` | `useMat`, `Stadion` (striped pitch, lines, four stands with the crowd, boards), `Gawang`, `Bola`, `Pemain` (run, kick, cheer, jump, fall, droop, arms up; `baju` merah / kiper / pln or any colour for another club; `celana`, `rambut`, `nomor`, `kepala`; `tulisan` replaces the number), `Kipas` (the example opponent), `Angin` (wind streaks), and the broadcast skin: `Skor`, `Judul`, `Pil`, `Komik`, `Label`, `KartuStat`, `Kilau` |
| `example/KipasAngin.tsx` | The reference film, "MU vs 11 kipas angin". Copy its structure, never its gags or its opponent |
| `Films.tsx` | Registers `KipasPreview` / `KipasFinal` / `KipasFinalHD` (mounted through RINTIS's `Films.tsx`). A new film adds one line |
| `scripts/potong.mts`, `scripts/tinjau.py` | Cut times and still times of a film from its source; QA strips stacked for review (described in the RINTIS half) |

## The grammar

1. **Opening title.** "Laga persahabatan hari ini. MU melawan sebelas *benda*." A low line-up shot, both teams
   facing the camera; titles "LAGA PERSAHABATAN / HARI INI" then "MU VS 11 / *BENDA*".
   From the second episode on, open with a recap instead: "Episode pertama, MU kalah tiga nol dari sebelas *benda
   lama*. *Satu kalimat lucu.*" in a washed-out sepia grade, one line per earlier episode, then today's match.
2. **Three traits**, one short sentence each, shown as stacked pills ("3 KECEPATAN", "BISA GELENG", "TIDAK BISA
   LARI"). The last one is always what it cannot do.
3. **Formation from above** with numbered markers, then the size comparison beside one player (height labels,
   "Gampang!" bubble) and the beat "Kelihatannya gampang. Kelihatannya."
4. **The match, minute by minute.** Each incident: "Menit *n*." then two or three sentences of five words or fewer,
   one picture each, ending on the score read aloud ("Satu nol untuk *benda*."). Every gag comes from the object's
   real property (fans blow, trays reflect the sun, poles do not move). Usual shape: the object scores twice by
   accident, the big team scores once for the wrong reason (a power cut, a linesman), the object scores again.
5. **Full time.** "Peluit panjang. *Benda* menang tiga satu." The statistics card: possession 100 percent for the
   losers, shots, distance run, goals with a footnote, player of the match.
6. **Suggestion and question.** "Mungkin MU mending *kegiatan yang cocok dengan benda itu* aja." then "Setuju?"

Sentences are short and dry; the comedy is in stating absurd things like a commentator. Short sentences mean many
pauses, so this style reads slowly: count 2.1 to 2.3 words per second (measured: 156 words = 68 s, 168 words = 80 s).
For a 60 to 65 second film write 130 to 145 words; say the expected length to the buyer from this count, before the
voice is made.

**Text for the voice vs text on screen.** In the narration write a club's short name the way it is spoken ("Em Yu",
"Pe Es Ge"), because a voice generator reads "MU" as a word; titles, the score bug and labels keep "MU". Scores and
numbers are written as words in `SCRIPT` ("Satu nol untuk kipas"); a transcriber returns them as digits ("1-0"), which
the script clock spells out by itself, so anchors on numbers need no hand correction.

**The club and its players follow the script.** Another club is another shirt: `<Pemain baju="#2a5bd7"
celana="#ffffff" />`, with `nomor="#1c1c28"` on a light shirt; the score bug and titles take the club's short name.
Club names are text only: no crest, no sponsor, no real player's face or name. A women's team, a veteran team or a
referee is `kepala` ("panjang", "hijab", "botak"), `rambut` and a shirt colour. The eleven opponents are always built
new for the script's object (the fan is only the example): give the object its number, one or two true properties
that can decide a match, and a way to "move" that fits it.

## On screen

`Skor` (score bug, top left, flashes on a goal), `Judul` (two lines, white over yellow; a single big coloured line
for goals), `Pil` (caption pill near the bottom: the short version of what was just said), `Komik` (one slammed-in
word per big moment: "WUSSS!", "MATI LAMPU"), `Label` (pinned measurements), `KartuStat`. There are no word-by-word
captions in this style: the titles and pills carry the text.

## How a film file is laid out (follow `example/KipasAngin.tsx`)

`SCRIPT` and `T` as in the other style, then `SHOTS`, `SKOR` (score and minute per moment), `JUDUL`, `PIL`, `CUES`,
and three functions of the current shot: where the ball is, which players stand where doing what, and where the
objects stand. A shot shows only what it needs; positions change on cuts.

Geometry: the pitch runs along x from -30 to 30 and z from -19 to 19. The club defends the goal at x = -30 and
attacks toward +x; the objects face -x. `Pemain` faces +z by default (rotate +PI/2 to face +x). A camera azimuth of
0 stands on the +z side; a portrait frame at fov 44 shows a width of about 0.45 x distance.

## Parts that exist (`kit.tsx`)

`useMat`, `Stadion` (striped pitch, lines, four stands with the crowd, boards), `Gawang`, `Bola`, `Pemain` (run, kick,
cheer, jump, fall, droop, arms up; `baju` merah / kiper / pln or any colour for another club; `celana`, `rambut`, `nomor`, `kepala`; `tulisan` replaces the number), `Kipas`, `Angin`
(wind streaks), and the 2D parts above. A new opponent is one component the size of `Kipas`, numbered on its base.

## Direction notes

- Sun from the side (`SUN_AZ` about 108, elevation 40) so shadows lie across the grass; from the camera's side they
  hide behind the bodies, from behind the far stand everything is backlit and dull.
- Keep the wind streaks away from the lens: a streak a metre from the camera is a white bar across the frame.
- Corner kicks and other two-place events need two shots (the corner, then the goal); one static shot cannot hold
  both in a portrait frame.
- A "mati lampu" or night beat is a dark multiply layer over the picture, about 50 percent; more than that and the
  celebration that follows is unreadable.
- Real club names as text only. No crests, no sponsor names on shirts, no real players' names or likenesses.

## Making an episode

1. **Script** in the grammar above (Door A step 1): pick the object, list what it really does, and turn three or four
   of those properties into incidents. A series keeps a line per earlier episode for the recap.
2. **Film file** in `src/scenes/<name>/<Film>.tsx` from the example's structure, starting with
   `const S = voice(SCRIPT, null);`, registered in `Films.tsx`. Build the opponent as one component.
3. **Stills** inside every shot (`node scripts/potong.mts <film path>` prints the times), fix, repeat.
4. **Gate, the test render, then the voice** as in production-kit.md.

## Known behaviour

- Players, fans and the ball are **not tagged with `<Solid>`** in the example, so the gate checks the picture only:
  check celebrations and crowded frames by eye in stills, or tag them in a new film.
- The video scan flags spinning blades at the frame edge, wind streaks and things rising fast (a kite): designed.
- A camera `far` below the sky dome leaves the sky black: `<CameraRig far={3600} />`.
- A test render without narration is about a quarter longer than the narrated film.
- Portrait only is checked. Tested on macOS Apple Silicon; one narrated film, no buyer-style test yet.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠