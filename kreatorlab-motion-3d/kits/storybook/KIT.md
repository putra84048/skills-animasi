# STORYBOOK kit — a picture-book script told as a real paper storybook on a table

`node SKILL_DIR/new-project.mjs [folder] --kit=storybook` sets up a project of its own: it copies
`kits/storybook/project/` (not `starter/`) into the folder and marks it with `kreatorlab-kit.json`. A STORYBOOK project
never shares a folder with another style's kit — its director, scripts and Root are its own (the `src/core` library is
the same as the starter's). Node ≥ 22.18 (the scripts import the TypeScript director directly).

| Folder (in the project) | Content |
|---|---|
| `src/director/book.ts` | the naskah parser (header, `TOKOH:` cast lines, `BENDA:` props, `[SAMPUL]`, `[HALAMAN]`, `[PENUTUP]`), cast looks from plain Indonesian descriptions (people, the eight ready critters, any other animal as a `BeastLook`: body plan + traits), page specs (place, time, props, who does what), and the planner (cover → opening → one page turn per page, VO lines kept whole and moved apart so turns fall into pauses) |
| `src/film/` | `BookFilm.tsx` (the book on the table, cover art, title page, printed text, the camera over the pages, the lamp dimming at the end), `PageArt.tsx` (a page from its spec: background per place and time, props, every actor's action) |
| `src/kits/storybook/` | the paper engine: `Book.tsx` (hardcover, page curl turns, page blocks), `bend.ts` (analytic page bend shared by every cut-out on a leaf), `Sheet.tsx` + `paint.ts` (painted cut-paper: wash / crayon / gouache, scissor edges, holes), `Person.tsx` (paper puppet: child / adult / elder, 8 hair styles incl. hijab and peci, 5 outfits), `Critter.tsx` (cat, rabbit, dog, bird, duck, fish, butterfly, living star), `Beast.tsx` (any other animal, built from a `BeastLook`: four-legged / two-legged / bird / fish / crawler / insect + ears, tail, horns, trunk, mane, shell, wings, spikes, stripes or spots), `library.tsx` (`Thing` = a book's own prop; skies, sun / moon / stars / clouds / rainbow / rain, hills, sea, sand, mountains, fields, river, trees, palms, pines, bushes, flowers, houses, village, school, city, bedroom, bed, lamp, boat, kite, balloon, lantern, gift, book, umbrella, Zzz, sparkle), `Puppet.tsx` (brass pins + the prototype's Kid), `Stage.tsx` (reading lamp + grade), `fonts.ts` |
| `stories/` | two example books: `bintang` (night, falling star, peeking, kite, flying) and `mimi` (rain, umbrella, cat, bedroom, rainbow): `naskah.txt` + `VO-elevenlabs.txt` (the narration text); no recordings |
| `scripts/` | `book-make.mjs` (naskah + VO → plan → sound → stills / preview / final → QA), `book-sound.mjs` (VO placement + original music-box lullaby, paper and story sounds, −14 LUFS), `book-qa.mjs` (automated checks + contact sheets + REVIEW.md), `stills.mjs`, `check-env.mjs`, `gl.mjs` |
| `FORMAT-NASKAH-BUKU.md` | the buyer's script guide (Indonesian) |

## Commands

```
node scripts/book-make.mjs <id> --plan                 # stories/<id>/naskah.txt → out/<id>/plan.json (+ warnings)
node scripts/book-make.mjs <id> --stills auto          # the cover + one still per page (its settled picture, never mid-turn)
node scripts/book-make.mjs <id> --stills 1.5s,6s,13s   # chosen seconds → out/<id>/stills/_sheet.jpg (no voice needed)
node scripts/book-make.mjs <id> --preview              # 540×960 @ 30 with narration + sound
node scripts/book-make.mjs <id> --final                # 1080×1920 @ 60, −14 LUFS, then book-qa → out/<id>/qa/
node scripts/book-make.mjs <id> --studio               # MODE STUDIO (a chat): plan + sound, packed for Kreatorlab Studio
#   render profile (PROFIL RENDER line): standar = 1× + SMAA (default) · hemat by itself on light computers / long
#   estimates · --hd = maks ("kualitas maksimal", the 1.5× HD path) — references/storybook.md › HD look
#   voice: stories/<id>/vo.mp3|wav|m4a  ·  --tts (macOS Damayanti, only after approval)
#   --silent (preview / final): no narration even when a vo.* exists — music + paper sounds only. --plan and --stills
#     never need it (they make no sound). Any other unknown --flag is reported and ignored, never silently swallowed.
#   --wide with --stills / --preview / --final: the same book in 16:9 →
#     out/<id>/stills-wide/ · <id>_preview_960x540.mp4 · <id>_1920x1080_60fps.mp4 + out/<id>/qa-wide/
```

**16:9 (`--wide`, opt-in; 9:16 stays the default).** The same naskah, plan, timing and sound — nothing is written
twice. `BookFilm.tsx` stages the book for the wide frame (compositions `BookPreviewWide` / `BookFinalWide`): the open
book is read as a two-page spread — the page's text is printed large on the left page (on the first spread under the
title, author and dedication), the picture sits in the middle of the right page — the camera pulls back for the cover
opening and every page turn, and a page whose action fits a 16:9 frame (one or two characters on the ground, a flier
in the sky, a swimmer, a sleeper) gets a close-up inside the picture; other pages get a slow push on the spread.
`node scripts/book-qa.mjs <id> --wide` re-runs the checks on an existing 16:9 final.

**Still times.** Each page is `a–b` in the `--plan` table; the turn to the next page runs from its `b` for ~1.8 s,
and inside a page the camera goes full page → close-up (30–72 % of the page) → full page. A time at a page's start
or end catches the page turning — use `--stills auto` (it prints the times it picked: the middle of each page, in the
close-up) and never reuse seconds from an older plan: every edit of the text or the VO moves the pages.

Line timings: whisper.cpp when installed (`WHISPER_CLI` / `WHISPER_MODEL`, `whisper-cli` on PATH, Homebrew), snapped
to the real speech runs; without whisper the narration is cut at its pauses (sentence boundaries chosen by length).
Either way the narration must read the naskah's lines in order (cover lines first).

Details: [references/storybook.md](../../references/storybook.md) (workflow) and `references/storybook/` (story
format, directing, limits, QA).

## Check the kit on a new machine

`npm ci`, `npm run check-env`, then `npm run smoke` — plans the `bintang` example and renders four stills to
`out/smoke/_sheet.jpg` (the closed cover, the star falling past the lit window, the crying star, the kite). Look at it
before the first film.

## Any animal, any prop (per book — data only, no engine work)

What the script names is built, never swapped for the nearest ready piece:

```
TOKOH: Kancil = kancil cokelat                     # an animal known by name (~50: gajah, kura-kura, ayam jago, naga, lebah …)
TOKOH: Bobo = hewan berkaki empat cokelat, moncong panjang, ekor tebal, berduri     # any other: its shape in words
BENDA: gerobak = kotak cokelat beroda              # a prop of this book; known names (bola, timun, keranjang …) need no line
```

`--plan` prints what each animal was built as (`tokoh: Kancil [kancil, berkaki empat], Bobo [hewan berkaki empat]`)
and each page's things (`timun(lonjong)`). When it cannot read something it **says so and names it** — it never
swaps silently:

- `TOKOH "Bobo" ("trenggiling cokelat") tidak dikenali sebagai orang maupun hewan → digambar sebagai ANAK …` — describe the shape;
- `TOKOH "…": bentuk tubuhnya tidak disebut → digambar sebagai hewan berkaki empat` — add the body plan;
- `halaman 3: "pasar" di baris [HALAMAN] tidak dikenal … → TIDAK digambar` — a `BENDA:`, a `[SET]`, or take it out;
- `halaman 3: aksi "memanjat" untuk Bobo belum ada → digambar berdiri` — pick a verb the puppets have.

Pass on in one line whatever warning stays. Grammar (plans, traits, shapes, the names): `references/storybook/directing.md`
› TOKOH / BENDA. A built animal stands at 0.85 of its own size (very large ones at most ~7.5 cm wide), a big one
beside someone keeps the camera on the whole page; things stand in a free spot between the cast, in front of it.

## Extending (development work, only when the buyer asks)

A new ready place, a new action or a new kind of body (a trait `Beast.tsx` does not have) is engine work in
`src/kits/storybook/library.tsx`, `Critter.tsx`, `Beast.tsx`, `Person.tsx` or `src/film/PageArt.tsx` (+ its keyword
in `src/director/book.ts`): run `npx tsc --noEmit`, then re-render both examples' stills and look at them. (A new
animal or prop is NOT engine work: see above.) Rules that keep the paper honest: sheet shapes are cached per id (animate with
x / y / rot / scale, never by changing a shape), never toggle a cut-out's visibility on a visible page except the
face parts, keep a puppet's z ≥ 0.1 below anything it stands behind, and only fronts of leaves carry cut-outs
(the left page is printed paper). Per book, write data only (`stories/<id>/`).

## QA gate

`scripts/book-make.mjs` runs the shared QA gate (`scripts/qa-gate.mjs` → `qa-scene.mjs` + `qa-video.mjs`, copied into every
project by `new-project.mjs`; see `references/quality-gates.md` › QA gate): after `--preview` as a report, before
`--final` as a stop (`--force-qa` / `--no-qa` exist for the user's explicit say-so only), then a hard scan of the delivered
file. Results in `out/<id>/qa-gate/` (`-wide` for 16:9). Tagged with `<Solid>` in this kit: nothing — paper puppets move in stepped poses by design and pages hide each other, so the scan of the 3D alone (blinks, pops, z-fights, shimmer) is the check here. Tag anything you
add the same way.

## Set builder (a place built for THIS book)

The ready places (kebun, taman, desa, hutan, pantai, laut, gunung, sawah, sungai, kamar, sekolah, kota, langit) stay
for books that truly happen there. When a story lives somewhere of its own — one kampung street with Pak Darto's
warung, a fishing shore with Ayah's blue boat, a child's own bedroom — write a `[SET <id>]` block and let pages use it.
The layout engine is CERDIK's (`src/setb/build.ts`, same field names as CERDIK's `SET-BUILDER.md`: `layout`, `around`,
`ground`, `buildings` with `id` / `type` / `side` / `hero` / `floors` / `color` / `accent` / `condition`, `room`,
`nature`, `dress`, `boats`, `seed`, `size`); `seed` defaults to one from the story id, so every book gets its own
arrangement. A picture book cannot use a 3D street plan, so `src/setb/page.ts` lays the resolved set out as a **paper
strip** in page centimetres: one row of buildings with the hero in the middle (`side: kiri` to its left, `kanan` to its
right), background `latar-*` buildings fitting `around`, the walkable band in front (road, alley, square, yard with a
picket fence and clothesline, sandy shore with a pier, or a room's floor), the far land behind (`around`: city
skyline, hills, rice fields + volcano, forest, sea). Each page shows the 18 cm of the strip around its `@place`, so
pages in one set look along the same street. `src/setb/PageSet.tsx` draws it in the kit's own hand —
`src/setb/theme.ts` (`STORYBOOK_THEME`: watercolour wash, wax crayon and gouache paints on the paperworld card grain,
scissor-cut edges, lifted soft shadows, time-of-day tints; `models: false`, no photo textures or props). Pieces are
few and round: arched doors and windows, scalloped awnings, blank sign boards (never text), a dome and one minaret,
round trees, palms, bananas, bamboo, shrubs; dressing (`dress`) becomes simple paper stand-ins (basket, crate, pot,
stool, bucket).

```
[SET kampung-sari] {
  "layout": "jalan", "around": "kampung",
  "buildings": [
    { "id": "warung-darto", "type": "warung", "hero": true, "accent": "#1f8a4c" },
    { "id": "rumah-sari", "type": "rumah", "side": "kiri" },
    { "id": "masjid", "type": "masjid", "side": "kanan" }
  ]
}
LATAR: set:kampung-sari                                  (optional: every page that names no place uses it)

[HALAMAN] @rumah-sari, pagi. Sari melambai, Kiki duduk.  (in the book's set)
[HALAMAN] set:sekolah-sari @tiang-bendera, siang. Sari senang.   (another set of the same naskah)
```

- `[SET id] {…}` — JSON, may run over several lines; not narration, not a page. A naskah may hold several sets.
- `[HALAMAN] set:<id> @<place>, <waktu>. …` — `@place` is where the page's first character stands (the others beside
  it, on the side the place does not face); without it the page opens on the action: `tengah-jalan` (jalan / gang),
  `tengah` (lapangan, ruangan), `halaman`, `tepi` (tepi-air). Time words, props (pelangi, hujan, balon, layang, …) and
  every action work as on any page. `[SAMPUL]` keeps its own cover art.
- Places: every building `<id>` (at its door), `<id>-depan`, `<id>-samping`; jalan/gang `tengah-jalan`, `pinggir-kiri`,
  `pinggir-kanan`, `ujung`; lapangan `tengah`, `tengah-depan`, `pinggir-kiri`, `pinggir-kanan`, `tiang-bendera` (hero
  sekolah / kantor / kantor-polisi); halaman `halaman`, `pagar`, `jemuran`; tepi-air `dermaga`, `dermaga-pangkal`,
  `tepi`, `tepi-darat` + each boat `id`; ruangan `tengah`, `pintu`, `jendela` + each furniture id.
  `node scripts/book-make.mjs <id> --places` lists them; `--plan` prints `set:<id>@<place>` per page and warns about
  unknown sets, places, types, furniture and windows that did not fit.
- "mengintip dari jendela" in a set: outside, the window of the page's building (else the hero) becomes a cut-out
  hole and the character looks out of it; in a `ruangan`, the character goes to the room's own window nearest the
  `@place` — a pet sits on the sill looking out, a person stands under it looking up (the window sits high on the
  wall: it reads best with an animal). A room with no window that fit → warning, the character just looks.
- **Who stands where, who is in front**: on a page, characters are taken in the order of the `TOKOH:` lines in the
  header (not the order in the page line). The first one on the page stands on `@place`; the others stand beside it,
  on the side the place does not face; later `TOKOH:` lines are drawn IN FRONT of earlier ones (a hug pulls the two
  together, so a third one declared earlier ends up behind them). Declare the main character first, the pet last.
- **Close-ups and the edge**: pages with one or two characters on the ground get a close-up ≈ 10 cm wide that stays
  within ±3.8 cm of the page centre; three or more stay on the full page (small figures). A place far to a side cuts
  its character — `--plan` warns past 5.5 cm. In a `ruangan`, `tengah` is the free floor nearest the middle: with a
  `kasur` (always at the left wall) it lies right of the bed, with busy middle furniture it moves aside.
- **Rain**: `hujan` on a page in a built `ruangan` falls only behind its windows (outside, behind the frame) — never in
  the room. (The ready `kamar` place is unchanged: `hujan` there still falls over the whole picture — for rain seen through a
  window, use a built `ruangan`.)
- Rooms: tall pieces (lemari, rak, kulkas, tv, kompor) stand against the back wall at the two sides, windows take the
  free middle — **so every tall piece costs window room**: `"windows": 2` with a lemari + rak usually fits ONE.
  `--plan` warns in capitals (`HANYA 1 DARI 2 JENDELA MUAT — lemari, rak …`) and `--places` prints
  `jendela: 1 dari 2`; drop a tall piece or ask for fewer windows; a `kasur` always stands at the left wall (the door then moves right) and awake characters keep off it.

Limits: one row of buildings per set (no buildings in front of the cast); halaman shows at most three buildings; a
room fits ~6 pieces (more are squeezed, `meja-sekolah` rows become one row); no stairs, upper floors or interiors of a
street building; boats are the library sailing boat in the set's colour; the cover does not use sets.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠