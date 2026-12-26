# Theme kit (v2.4) - MISI, BERKAS, SURAU, GULIR, BIDIK, TEMPEL, LIPUTAN, MANIS, UBIN, GORES

Ten styles that turn the whole talk into one world: MISI (the speaker is the hero of a 16-bit RPG), BERKAS (a case
file on a desk), SURAU (a mosque courtyard at dusk), GULIR (a black-and-white feed), BIDIK (a 90s camcorder tape),
TEMPEL (a cut-and-paste zine), LIPUTAN (a short documentary), MANIS (pastel candy), UBIN (a bento board) and GORES (one
chalk line). Each has its own captions, a layer that stays on over the talking head, elements over the footage,
full-frame pages, a page transition, music and sounds. Code: `assets/remotion/src/styles/<id>.jsx` (pages use `Cut`
and the transitions in `plates.jsx`). Rules, the "Moment → element" table and beat recipes: `styles/<id>.md`; worked
plans `assets/examples/<id>.creative.json`. Two camera moves work in every style: see "Camera moves" at the end.

Every word on screen comes from the plan and is spoken (the anti-slop check holds these elements to it). Times are
planner time refs (`w:12`, `w:12e+0.2`, `s:3.4`, `end`); any key ending in `At` is a time too. The style-configs give
each element its default layer, caption hiding, lint and sounds (`overlay_sfx`): nothing to add by hand.

## MISI - `misi.jsx`

The pixel language is our PIKSEL look (Kreatorlab Motion Graphics): the PIKSEL-16 palette, notched dithered windows,
sprites on a 4 px grid (1080×1920 = 270×480 logical px). Press Start 2P for titles and numbers (CAPS), Pixelify Sans
for dialog, labels and items.

- **Captions `misi`**: an RPG dialog box low on the frame (`captions.boxY`, default 0.69 of the height); the letters
  of each word type in on their own time, emphasised words gold, a ▼ blinks when the page is said. `captions.name`
  adds a name tag (only a name the user gives).
- **Layer `Hud`** (always on): LV / HP / XP top-left. One XP cell per emphasised word; a `LevelUp` fills and flashes
  the bar and raises the LV. Hidden under full pages and the end card. `style_overrides.hud`: `false` hides it,
  `{"lv": 7, "cells": 6}` changes the start level / bar length.

| Element | Props | Notes |
|---|---|---|
| `QuestCard` | `title`, `titleAt`, `items` [{`text`, `at`, `doneAt`}], `clearAt`, `y` | A quest log over the chest, kept above the dialog box. Each item types on its word, its box ticks at `doneAt`. `clearAt` = a QUEST CLEAR banner (only on a real "done"). 2-4 items, each readable ≥ 2 s. |
| `LevelUp` | `at`, `text`, `lv`, `y` | A LEVEL UP! banner with rays and sparkles; `text` one short line under it (spoken words). `lv` sets the new level (else +1). Over a full page it needs `layer: "top"`. |
| `ItemGet` | `at`, `item`, `icon` | An item sprite rises over the head (or beside it when the HUD is in the way) with its name above it. |
| `PixelPage` `mode: "title"` | `kicker`, `title`, `titleAt`, `sub`, `subAt`, `icon`, `iconAt` | A title screen: turning rays, a big sprite, the title window, the sub line typed in gold. |
| `PixelPage` `mode: "choice"` | `title`, `titleAt`, `options` [{`text`, `at`, `pickAt`}], `result`, `resultAt` | A game menu: the question window, the options window with an empty dashed slot per option (filled when it is said), the pointer steps to each pick, the hero below thinks ("?") and cheers on the last pick, an optional result banner. 2-4 options. |
| `PixelPage` `mode: "stats"` | `title`, `titleAt`, `bars` [{`label`, `value` 0..1, `at`, `num`}] | A stat screen: bars fill in steps, `num` the number shown at the right. |
| `PixelPage` `mode: "map"` | `title`, `titleAt`, `stops` [{`text`, `at`, `icon`}] | A world map that builds itself: a dotted path to each stop on its word, the building pops up, the hero walks on and cheers at the last one. 2-5 stops. Hold it to the end (`"end": "end"`) when it closes the video. |

Icons (`icon`, `stops[].icon`): `coin star heart crystal gem medal scroll book check key potion brick wall house castle hero`.
Full pages come in with the `pixel` transition (60 px blocks growing in steps, a warp + confirm blip) and leave the
same way.

Sounds (chip-tune, made in `sound.py`): dialog `blip`, menu `select` / `confirm`, `coin` on a key word and a ticked
item, `jump` on an icon and a map stop, `item`, `levelup`, `fanfare` on QUEST CLEAR and a result. Music bed `quest`
(118 bpm, pulse arpeggio + triangle bass).

## BERKAS - `berkas.jsx`

The paper language is our ARSIP look: manila, cream paper, ink, red stamp ink, cork. Courier Prime bold for
everything typed, Anton for stamps (CAPS), Ms Madi for one handwritten name on the polaroid.

- **Captions `berkas`**: each page typed on a torn paper strip, taped on top, centred on the caption line; the letters
  of each word type in on their own time, a hair off the line. An emphasised word sits under a black redaction bar
  until it is said, then the bar peels off and the word shows in red. 3-7 per 30 s: names, numbers, turning words.
- **Layer `Lamp`**: a warm desk-lamp glow from the upper right and a brown vignette over the talking head (dropped for
  `"colour": "original"`).

| Element | Props | Notes |
|---|---|---|
| `CaseTag` | `title`, `titleAt`, `sub`, `no`, `stamp`, `stampAt`, `y` | A manila folder tab slides in top-left: `BERKAS NO. <no>`, the title and sub typed on its label; `stamp` (one word) lands on it at `stampAt`. Early, 2.5-4 s. |
| `Stamp` | `text`, `sub`, `at`, `x`, `y`, `rot`, `size`, `color`, `fade` | A rubber stamp slammed onto the picture under the face, kept clear of the caption strip; falls, shakes once, fades (`fade` s, default 0.25). One spoken word; 1-3 per video, each a different word. On a full page: `layer: "top"`, `x`/`y` (fractions) on the polaroid or the report, ended as the page starts to leave with `fade: 0.06`. |
| `BoardPage` | `title`, `titleAt`, `items` [{`text`, `sub`, `at`, `from`}] | Full frame: a cork board with scraps pinned at the edges, the speaker still talking in a pinned polaroid (`title` handwritten under it), an index card pinned on each item's word and a red string run to it from the polaroid (`from`: the index of another card to run it from). 2-5 cards (up to 6). |
| `FilePage` | `title`, `titleAt`, `no`, `lines` [{`text`, `at`}], `circle` {`line`}, `circleAt`, `stamp` {`text`, `sub`}, `stampAt`, `photo` | Full frame: a manila folder on the desk; the cover (`BERKAS NO.`, the title, RAHASIA) flips away and the typed report shows: the header, the title, the speaker's photo clipped to it (`photo: false` drops it), numbered lines typed on their words, a red marker loop round line `circle.line` at `circleAt`, a stamp at `stampAt`. The folder fits its lines. 2-5 lines. |

Full pages are tossed in from the left like a sheet onto the desk and leave to the right (`paper` transition: a paper
whoosh and a slap as it lands).

Sounds: `typekey` (captions' punch-ins, every typed line), `carriage` at the open, `paper` / `slap` / `page` for the
sheets, `stamp`, `pin` and `string` on the board, `scribble` for the marker loop and the handwriting, a soft `swipe`
when a redaction bar peels off. Music bed `case` (84 bpm, low tape-warm keys, a clock tick, no drums on top).

**Real people**: write a name only when the transcript has it clearly or the user confirms it. A misheard name is cut
from the edit (`remove_words`) and the graphics use a role (MENTOR, PENDIRI, BAPAKNYA). No document that passes for a
real one: no real logos, seals, police or court marks, ID numbers.

## SURAU - `surau.jsx`

Our HIKAYAT warmth moved into a mosque courtyard at dusk: emerald, ivory, brass, eight-point star lattices, lanterns,
pointed arches. Cormorant Garamond for words, Cinzel capitals for key words and plaques. **Never** Arabic or Quranic
text, mosque or organisation marks: the ornament is geometry and light only.

- **Captions `surau`**: ivory words, dim until said, then they brighten; a brass rule with a star above each page;
  emphasised words in glowing brass Cinzel capitals.
- **Layer `Lentera`**: a warm emerald vignette, lantern glow from above, slow dust in the light.

| Element | Props | Notes |
|---|---|---|
| `Mihrab` | `title`, `titleAt` | A pointed arch closes in round the speaker; the title (1-4 spoken words) is written under it. |
| `Pelita` | `text`, `textAt`, `side` | A brass lantern drops in on its chain, swings and settles; its plaque carries 1-3 spoken words. |
| `Waktu` | `at`, `toAt`, `from`, `to` | A brass arc carries a sun across into a crescent; `from` / `to` are the spoken words at each end. |
| `KitabPage` | `title`, `titleAt`, `lines` [{`text`, `at`}] | Full frame: an illuminated manuscript leaf, each line written in on its word. 2-4 lines. |
| `BintangPage` | `title`, `titleAt`, `sub`, `subAt` | Full frame: a star window with lanterns, the closing advice in capitals. Last. |

Pages open through a pointed arch (`arch`). Sounds: `bedug`, `kentongan`, `chain`, `shimmer`, `page`, `air`; bed
`surau` (a slow oud line in Hijaz colour, frame drum).

## GULIR - `gulir.jsx`

Black and white only (grade `sat` 0), JetBrains Mono for everything, our TERMINAL typing.

- **Captions `gulir`**: a glass panel with a grey `›` prompt, the words typed as said with a block cursor;
  emphasised words inverted to white blocks.
- **Layer `Kaca`**: frosted glass under the text and a thin scroll bar down the right edge.

| Element | Props | Notes |
|---|---|---|
| `Hook` | `lines` [{`text`, `at`}], `y` | The opening line warped in as a block of capitals fitted to one width. 2-4 short lines. |
| `Counter` | `from`, `to`, `at`, `toAt`, `label` | An odometer that rolls to the spoken number; `label` the spoken unit. |
| `Roller` | `lead`, `leadAt`, `items` [{`text`, `at`}] | A slot reel spins and lands on each item on its word; `lead` the repeated words. |
| `Prompt` | `text`, `at` | One spoken instruction typed at the top of the frame. |
| `Ask` | `text`, `at`, `choices` [{`text`, `at`}], `pick`, `pickAt` | A dialog: the pointer hesitates between 2-3 spoken answers, then clicks `pick`. |
| `FeedPage` | `lines` [{`text`, `at`, `key`}] | Full frame: the speaker in a rounded card at the top, a glass card per line on its word; `key` inverts a line (the last). |

Pages flick up like a feed (`scroll`). Sounds: `typekey`, `ratchet`, `lock`, `click`, `mouse`, `tap`, `swipe`; bed
`scroll` (a clean minimal groove).

## BIDIK - `bidik.jsx`

A 90s home video played back on tape, our KASET colour. VT323 for the camcorder letters, Kalam for crayon.

- **Captions `bidik`**: camcorder title capitals with a hard shadow and a red / cyan fringe, one word per beat;
  emphasised words title yellow.
- **Layer `Jendela`**: the viewfinder (REC, battery, running timecode, corner brackets), tape softness, scanlines and
  a tracking line that rolls by now and then.

| Element | Props | Notes |
|---|---|---|
| `Fokus` | `at`, `text` | The picture hunts for focus, then locks; `text` an optional spoken line. Early. |
| `Coret` | `items` [{`icon`, `at`, `label`, `labelAt`, `cross`}] | Children's crayon drawn on the tape beside the speaker; `cross` scribbles one out. Icons: `kursi kastil roket bintang matahari rumah hati mahkota awan bulan`. |
| `Kaset` | `title`, `titleAt` | A cassette slides in with the spoken title on a handwritten label. |
| `Tracking` | `at`, `dur`, `mode` ff / rew | The tape fast-forwards (or rewinds) through time, 0.6-1.2 s. |
| `TvPage` | `lines` [{`text`, `at`}], `offAt` | Full frame: an old wooden TV playing the speaker, subtitles under it; it switches off at `offAt`. |

Pages roll in like a tape losing vertical hold (`rewind`). Sounds: `recbeep`, `servo`, `focus`, `cassette`,
`rewind`, `static`, `tvoff`, `scribble`; bed `home` (lo-fi on worn tape).

## TEMPEL - `tempel.jsx`

A cut-and-paste zine, our KLIPING paper. Everything paper moves at 12 drawings a second with a slight boil.

- **Captions `tempel`**: torn white paper strips at a small tilt in DM Serif Display; emphasised words cut out of
  coloured paper.
- **Layer `Kraft`**: the picture as a photo pasted on kraft paper: a torn frame, tape on the corners, grain.

| Element | Props | Notes |
|---|---|---|
| `Guntingan` | `word`, `at`, `lead`, `leadAt` | One spoken word in ransom letters slapped on one by one; `lead` a spoken lead-in. |
| `Cap` | `items` [{`text`, `at`, `color`}] | Rubber stamps slammed one by one on an index card under the chin, 1-3 spoken words. |
| `Sobek` | `text`, `tearAt`, `after`, `afterAt` | A paper strip torn in two on the word that breaks it; `after` written on what is left. |
| `Pusaran` | `text`, `at` | A marker spiral drawn round the head; the cut-out words ride it inwards. |
| `Stiker` | `text`, `items` [{`at`}] | One sticker per repetition of a word, each on its word. |
| `Kliping` | `title`, `cutAt`, `notes` [{`text`, `at`}] | A newspaper story cut out with scissors; title 2-4 spoken words. |
| `TempelPage` | `title`, `titleAt`, `notes` [{`text`, `at`}] | Full frame: the zine page, a ransom title and 1-3 notes. |

Pages slide up as a torn sheet (`tear`). Sounds: `snip`, `rip`, `tape`, `stamp`, `slap`, `paper`, `scribble`; bed
`zine` (a bedroom DIY bed with a strummed guitar).

## LIPUTAN - `liputan.jsx`

A short documentary, our PETA dark map and data pages. Barlow Condensed and Bebas Neue.

- **Captions `liputan`**: documentary subtitles on a translucent dark band, two lines at most; key words doc yellow.
- **Layer `Lensa`**: letterbox bars and a cooler, flatter grade.

| Element | Props | Notes |
|---|---|---|
| `Judul` | `kicker`, `kickerAt`, `title`, `at` | A chapter title rising from behind a rule. |
| `Lokasi` | `text`, `at` | A location tag typed in with a pin. |
| `Banding` | `items` [{`text`, `at`}, {`text`, `at`}] | Two bars that compare (what they see vs what they have). |
| `Kalender` | `items` [{`text`, `at`}], `stamp`, `stampAt` | Calendar pages running out; `stamp` one spoken word stamped on the last. |
| `RutePage` | `kicker`, `kickerAt`, `stops` [{`text`, `at`}], `rainAt` | Full frame: the route drawn on a night map on the spoken times, rain from `rainAt`, a red light at the end. |
| `LinimasaPage` | `title`, `titleAt`, `items` [{`text`, `at`, `miss`}] | Full frame: a timeline of what others reached; the `miss` item stays empty in red. |

Pages slip in like a frame through the gate (`slip`). Sounds: `projector`, `typekey`, `pin`, `tick`, `stamp`, `rain`,
`flap`; bed `docu` (a felt-piano underscore).

## MANIS - `manis.jsx`

Soft pastel candy, our FLATLIFE rounded shapes; Fredoka, Patrick Hand for small notes. Thick rounded line icons.

- **Captions `manis`**: a cream pill with a pink under-shadow; a pink highlight slides under the word being said;
  emphasised words berry with a small heart.
- **Layer `Pastel`**: a pink and lilac glow at the edges (screen blend), the picture a touch brighter and softer.

| Element | Props | Notes |
|---|---|---|
| `DaftarPage` | `title`, `titleAt`, `items` [{`text`, `sub`, `icon`, `at`}] | Full frame: a checklist of hearts that fill as each step is said. Icons: `buku kerja kalender teman hati bintang jam rumah`. |
| `Gelembung` | `text`, `at`, `text2`, `text2At` | A speech bubble beside the head. |
| `Pasir` | `text`, `at`, `text2`, `text2At` | An hourglass running out. |
| `Busa` | `items` [{`text`, `at`}] | Soap bubbles that carry each word up and pop 2 s later. |
| `HpPage` | `notes` [{`text`, `at`}] | Full frame: a generic phone where the spoken reminders drop in as notifications. Last. |

Pages open through a growing heart (`heart`). Sounds: `boop`, `bubble`, `pop`, `twinkle`, `notify`, `clock`; bed
`candy` (glockenspiel bedroom pop).

## UBIN - `ubin.jsx`

A bento board, our ANGKA counting and PAPAN grid. Manrope, Bricolage Grotesque, Unbounded numbers, Kalam notes.

- **Captions `ubin`**: a white tile with a coral tab, words grey to ink as said; emphasised words on a small teal tile.
- **Layer `Papan`**: the picture set as one big rounded tile into a cream board with a faint dot grid.

| Element | Props | Notes |
|---|---|---|
| `UbinPage` | `kicker`, `kickerAt`, `items` [{`kind`, `text`, `sub`, `icon`, `at`}] | Full frame: the speaker in the big tile, ideas in small ones. Kinds `angka` (counts up), `kata`, `ikon`, `kali` (the icon times the number said). Icons: `orang anak rumah buku kerja hati bintang jam`. |
| `Hitung` | `text`, `at`, `sub`, `subAt` | A tile whose number counts up; every number in a range counts. |
| `Pasangan` | `text`, `at`, `text2`, `text2At` | Two word tiles that click together. |
| `Batang` | `text`, `at`, `text2`, `text2At` | A progress bar that barely moves. |
| `Kata` | `kicker`, `kickerAt`, `text`, `at`, `sub`, `subAt` | One word on a tile, the kicker on a coral label, a handwritten note. |
| `Ladang` | `text`, `at`, `text2`, `text2At` | A small house and rows of seedlings coming up, below the chin. |

Pages are laid tile by tile (`tiles`). Sounds: `tile`, `flip`, `click`, `ratchet`, `tick`; bed `bento` (marimba).

## GORES - `gores.jsx`

One chalk line, never lifted, our PIKTO pictograms. Inter Tight, Instrument Serif italic labels, Geist Mono tags.

- **Captions `gores`**: chalk white with a soft shadow; a chalk line runs under the words already said; emphasised
  words ember with a faint glow.
- **Layer `Gelap`**: the footage darker and less saturated, a deep vignette.

| Element | Props | Notes |
|---|---|---|
| `Gores` | `shape`, `at`, `text`, `textAt`, `shape2`, `shape2At`, `text2`, `text2At`, `layout` center / left / right | The line draws a pictogram beside the speaker, then blends into `shape2`. Vary `layout`. |
| `GarisPage` | `items` [{`shape`, `text`, `at`, `tremble`}] | Full frame: the speaker in a circle the line drew, one line changing shape under them, the label on each word. |
| `Coret` | `kicker`, `kickerAt`, `text`, `at`, `strikeAt` | A spoken word crossed out with a wavy ember stroke. |
| `Bukti` | `text`, `at`, `text2`, `text2At` | A hand-drawn box ticked on the word. |

Shapes: `api apiKecil apiBesar hati tetes naik orang bintang buku centang rumah garis`; any two blend; `tremble: true`
makes a shape shiver. Pages are swept in by the pen row by row (`scan`). Sounds: `gores`, `morph`, `scribble`,
`confirm`; bed `garis` (a slow heartbeat with glass notes).

## Camera moves (every style) - `DollyZoom`, `FrameEscape`

Two moves on the person matte, usable in any style (code: `components/Footage.jsx` `dollyAt` / `escapeAt`,
`components/Depth.jsx`). The planner puts them on the `behind` layer, so the matte is computed for their seconds.
At most one per beat (6 s apart); 1-2 per video.

| Element | Props | Notes |
|---|---|---|
| `DollyZoom` | `start`, `end`, `amount` (0.06-0.4, default 0.2), `pull` | The vertigo shot on a key line: both layers punch in on the word, then only the room eases back while the speaker keeps their size, with soft radial streaks while it moves. 1.2-3 s. Without a matte it is a plain punch-in. |
| `FrameEscape` | `start`, `end`, `scale` (0.8), `text`, `at`, `bg`, `edge`, `edgeWidth`, `pattern` | The picture shrinks into a card cut off under the chin and the head breaks out over its edge. `text` one short spoken word, big, above the head (the hair covers its lower part); it leaves before the card opens back. The edge colour is picked for contrast with the backdrop. 1.6-3.5 s. |

Sounds: DollyZoom a low `sub` hit and a long `air`; FrameEscape a `swoosh` and a `whoosh` on the word.

⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠