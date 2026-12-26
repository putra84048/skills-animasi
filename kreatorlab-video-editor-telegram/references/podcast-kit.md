# Podcast kit (v2.3) - RENUNG, TINTA, PIJAR, KUPAS, KENANG, SAYUP

Code: `assets/remotion/src/styles/podkit.jsx` (captions `rasi`, `tinta`, `pijar`, `kupas`, `label`, `sayup`; the colour
wash; `RasiBlock`), `plates.jsx` (`Plate`, `Wide`, `Mono`, `Statement`, `InkPage`, `NeonPage`, `ParchPage`, `DuoPage`,
`Signature`; the transitions), `scenes.jsx` (the drawn scene kit: sets, poses, props, presets). Style rules and beat recipes: `styles/<id>.md`; worked plans:
`assets/examples/{renung,tinta,pijar,kupas,kenang,sayup}.creative.json` (one 30 s podcast clip in six styles).
Every element renders in every style, coloured by that style's tokens (`colors.key / key2 / page / pageInk / dark /
darkInk / crimson / neon / label / sepia / parch`, fonts `body`, `display`, `serif`, `accent`, `slab`, `script`).

These styles are made for clips cut from a podcast: one locked camera, no b-roll, usually 16:9. So:
- **Crop fit.** The style-configs set `"fit": "crop"`: wide footage fills the 9:16 canvas, cropped on the tracked face,
  instead of the whole frame over a blurred copy. Any style can ask for it with a top-level `"fit": "crop"` in
  creative.json; `"fit": "contain"` there brings the whole frame back.
- **The cutaways are drawn scenes, pages, the speaker's own picture, and real free-licence photos** of the real
  people, places and things the speaker names (`find-photos.py`, below). Never paid stock, never a random web image.
- **The b-roll follows the script.** A drawn scene shows what the line says (the place, the people, the thing the
  speaker names), and when the speaker moves on to the next thing, the scene changes on that word: a `Plate` with
  `shots` (a montage). "sukses di umur 20 ... 30 ... 40" = a campus, an office, a home; "ngutang dari bapaknya ...
  bayarin anaknya sekolah" = a room where one figure hands money to another, then a child in front of a school.
  Never one mood picture held over three different things.
- **Any topic, not only motivation.** Before planning, list what the clip talks about (the people, places, things,
  events and actions, word by word) and give each one a picture (table below). A scam, a crime case, history,
  business, health, sport: the kit has scenes for them, real photos cover the named real things, and anything else is
  drawn for the video (below, "When the kit has no picture for it").
- **Nothing pops in.** Every full-frame cutaway comes in and leaves with the style's transition and a sound (below);
  the planner sets both.
- **Colour wash.** `style.pod.wash` = colour layers over the footage (`[{bg (any CSS background), blend, op}]`), between
  the picture and the captions. `"colour": "original"` drops the wash, `Mono`, and the plates' amber tone.

Layers, caption hiding and sounds come from the style-configs: every page, `Plate`, `Wide`, `Statement` and
`Signature` is `top` and hides the captions; `Mono` is `below` (the captions stay on the black-and-white picture).

**Text rule**: every word on a plate or page is spoken in the video, on its own time (`at` / `wordAt` = the word ref).
A person's name card (`Statement`) only for a person the speaker names. `Signature` is the user's own copy
(`"copy": "user"`). **Rhythm rule**: pages 2.2-4 s; a montage plate up to ~7 s when every shot is a new thing the
speaker says; never two of the same scene in a row; ≥ 1.5 s (better 3 s) of the speaker between two cutaways unless they
are one thought (then start the next where this one ends: the planner chains them). Never a sliver of the speaker
between two: the planner flags < 1.2 s as SLOP "speaker flash". Show the speaker for the hook (the first line or two).

Short lines are `{text, at}` (or a plain string timed from the element's start): the words appear one every 0.12 s
from `at`, so give each line the ref of its first word and keep it ≤ 5 words. Page lines take `gap` (s per word) when
the words are spoken slower than that.

## Captions
| variant | Look | style.captions keys |
|---|---|---|
| `rasi` (RENUNG, KENANG) | ONE big word (lowercase) on the chest; the words before it small above its left edge, the words after it small under its right edge (KENANG: a serif italic tail) | `size` (big word, 150), `small` (40), `keyCase`, `keyColor`, `keyOpacity`, `postSerif`, `postColor`, `chest` (1.45 face heights under the face centre), `drift` |
| `tinta` (TINTA) | bold sans words flowing on one baseline; the key run a big crimson serif italic that inks in | `size` (64), `keyScale` (1.9), `key`, `keyFont` |
| `pijar` (PIJAR) | 1-3 glowing words; the key a neon tube that ignites (≈ 0.2 s stutter) then hums | `size` (60), `keyScale` (1.85), `neon`, `neonGlow`, `keyLook` `"red"` / `"yellow"` |
| `kupas` (KUPAS) | Title Case heavy serif in 2-3 short lines stepping in like a staircase, low beside the speaker, key words yellow; changes side every two pages | `size` (84), `key`, `lineChars` (12), `side` `auto` / `left` / `right` |
| `label` (zone variant) | the line in white italic on a red label that wipes open | `labelSize`, `label` |
| `sayup` (SAYUP) | a small serif-italic line, ONE heavy sans line (the key run), a tiny serif footnote; slow blur fades | `size` (112), `small` (56), `foot` (36) |
The key is the `emphasize`d run of the page, else its longest content word (never a function word): mark one word
per sentence in `emphasize`. The label zone: `"captions": {"zones": [{"from": "w:33-0.05", "to": "w:34e+0.05", "variant": "label"}]}` - end it before the
next word starts, or that word's page turns into a label too.

## Plate - a drawn scene with the line
```json
{"type": "Plate", "scene": "behind", "start": "w:6-0.2", "end": "w:12e+0.4",
 "lead": {"text": "jalan lu lebih", "at": "w:6"}, "word": "lambat", "wordAt": "w:9",
 "tail": {"text": "dibanding orang lain", "at": "w:10"}, "tailSerif": false,
 "tone": "night" | "amber", "y": 0.3, "size": 170, "push": 0.06}
```
The scene fills the frame with a slow push; the line is a `RasiBlock` (small `lead`, big `word`, small `tail`) in
the sky at `y` (fraction of the height). `tone` defaults to the style (`pod.plate`: RENUNG / PIJAR / SAYUP / TINTA night,
KENANG / KUPAS amber).

**Montage - the scene changes with the script.** `shots` replaces `scene`: each shot has its own scene and its own
line, and comes in at `at` (the word ref where the speaker gets to it; the first shot starts with the plate):
```json
{"type": "Plate", "start": "w:19-0.1", "end": "w:34e+0.35", "shots": [
  {"scene": "campus", "lead": {"text": "di umur", "at": "w:19"}, "word": "20", "wordAt": "w:21"},
  {"at": "w:25-0.1", "scene": "office", "lead": {"text": "di", "at": "w:25"}, "word": "30", "wordAt": "w:26"},
  {"at": "w:31-0.1", "scene": "home", "lead": {"text": "juga di", "at": "w:30"}, "word": "40", "wordAt": "w:32", "tail": {"text": "gak masalah", "at": "w:33"}}]}
```
Between shots: `shotCut` `cut` | `dissolve` | `whip` | `flash` (default the style's `pod.shot`). 2-4 shots, each on
screen ≥ 0.75 s after its word (the planner flags a shot that leaves before it can be read: put the next `at` later).
A shot without a `word` keeps the plate's line.

**Print frame** (`"frame": "print"`, TINTA and KUPAS by default through `pod.frame`): each shot is a photo print
dropped on the style's page (cream paper, or parchment for KUPAS), the earlier prints stay under it, the line sits
under the print in the style's type (TINTA crimson serif, KUPAS sepia slab Title Case). `printY` moves the print.
The print shows the middle-low band of a drawn scene (y ≈ 724-1810 of the 1080 x 1920 canvas; `focus` 0-1 moves it).
A drawn scene's shadows are lifted before it is toned, so the night kit (stairs, ridge, rooms) still reads in sepia or
B/W; `"printLift": 0` (shot, plate or `pod`) turns that off for a scene drawn in mid-tones for the print.

### Picking the picture for each thing said
| What the line names | Picture |
|---|---|
| a real, named place, building, city, landmark, country ("Manila", "Borobudur", "Monas") | a real photo |
| a real kind of thing or work ("pabrik tebu", "tambak garam", "truk", "tambang batubara", "sawah") | a real photo, or a scene |
| a public figure by name (a historical person, a well-known founder) | a real photo (`find-photos.py --person`) if a free one exists, else a `Statement` name card |
| a person, place or thing in the user's own photos ("ini foto gue waktu kecil", the shop, the family) | the user's photo (`"own": true`) |
| a historical event or era ("zaman Belanda", "VOC", "kerajaan", "perang") | an archive photo (often public domain) or a history scene |
| a feeling, an idea, a choice, a generic person ("orang", "lu", "temen gue") | a drawn scene |
| a scam, a crime, a victim, an arrest, a court case, a recent news story | a drawn scene ONLY: news photos are copyrighted and real victims / suspects are never shown |
| money, numbers, growth, loss | a drawn scene (`invest`, `money`, `crash`, `rise`) |
| anything the kit has no scene or part for (an astronaut, a pilot, a volcano, a stadium, a machine, an animal) and no free photo shows | draw it for this video (below) |
Mix them in one montage: a photo where the thing is real and nameable, a drawing for the rest.

### Real photos in a shot (`find-photos.py`)
```bash
python3 $S/find-photos.py "Manila skyline" "sugar factory Indonesia" "salt evaporation pond" --out $W/photos --n 3
```
It searches Wikimedia Commons and Openverse and keeps only licences that allow commercial use and changes (public
domain, CC0, CC BY, CC BY-SA; never NC / ND), saves the candidates with `photos.json` and a numbered `sheet.jpg`.
Search in English for kinds of things and places, proper names as they are; try two or three wordings when one finds
nothing. **Look at `sheet.jpg` and pick** the picture that shows the line: the search returns noise too (a mall called
"Power Plant", a towel for "flour sacks"); never use a photo you have not looked at. Then:
```json
{"at": "w:17-0.1", "photo": "/abs/path/work/<id>/photos/manila-skyline-2.jpg", "lead": {"text": "monopoli", "at": "w:17"},
 "word": "air", "wordAt": "w:19", "tail": {"text": "di Filipina", "at": "w:20"}, "focusX": 0.5, "focusY": 0.45, "pan": 0.14}
```
The photo fills the frame with a slow pan (`focusX` / `focusY` = where to centre the crop, 0-1; `pan` = how far it
travels) graded to the style (`pod.photo`: RENUNG night, PIJAR neon, KENANG warm, SAYUP soft); in a print frame it is
the style's B/W (TINTA) or sepia (KUPAS) print. A plate with one photo can take `photo` instead of `shots`.
**Credits**: the planner copies each photo in, writes its credit small on the picture (on the print's margin in a print
frame) and lists every photo in `work/<id>/credits.txt`: tell the user to paste it into the post's caption (CC BY / BY-SA
ask for it). The user's own photos: `"own": true` (below), no credit. Offline or nothing found: draw
the shot with a scene, and say so.

**People** (`--person`): `python3 $S/find-photos.py --person "Soekarno" "B. J. Habibie" --out $W/photos`. Wikidata
finds the person the name means (so "Soekarno" is the man, not the airport named after him): their main portrait
comes first, then photos from their Commons category, photos where a face shows before the rest. Only public figures
the speaker names, shown where they are named. Never a private person by search (a friend, "bokap gue": the user's
own photo or a drawn figure), never a real person in a scam / crime / news case, never a person beside a product or a
call to action as if they endorse it. Nothing free found: a `Statement` name card or a drawn figure.

**The user's own photos** (sent with the footage or the script: an old photo, the shop, the product, a person they
talk about): use them first, they are the truest picture. Any phone format works (HEIC included). Either prepare them
(`python3 $S/find-photos.py --own /path/IMG_0412.HEIC /path/toko.jpg --out $W/photos`: upright JPEGs, faces found, a
`sheet.jpg` to look at) or put the path straight in a shot with `"own": true`. Own photos carry no credit. Ask which
photo goes with which line only when you cannot tell by looking.

**Faces stay clear of the line.** The planner finds the faces in every photo: the crop centres on the face, and in a
full frame a portrait whose face would sit under the words becomes a card (`"fit": "card"`: the photo framed in the
lower half, its own blur behind, the credit under it). In a print frame (TINTA, KUPAS) the print centres on the face.
Set `fit` / `focusX` / `focusY` yourself to override; check the stills. Text burned into a photo (a press photo's name
bar, a watermark, a logo) or a stranger at its edge is never shown cut in half: cut it off with
`"crop": [x0, y0, x1, y1]` (fractions of the photo; the faces and the card follow the crop), or pick another photo.

### The scene kit (`scenes.jsx`)
A scene is a ready preset or a composition: `{"set", "time", "who": [{pose, x, y, s, face, ...}], "props": [{name, x, y, s, ...}]}`
(x = fraction of the width; y = the feet / the base in px on the 1080 x 1920 canvas, default the set's floor; s = scale).
`{"preset": "behind", "time": "dusk"}` = a preset with changes.

| preset | Picture | For |
|---|---|---|
| `lamp` | a figure alone under a street lamp at night, fog | alone, waiting, late at night |
| `lake` | a figure seated on a jetty, moon on the water | patience, thinking back, calm |
| `crowd` | grey figures walking, one red figure standing still | others vs me, comparison |
| `road` | a long road, street lamps, a figure walking away | the path, the years, the process |
| `behind` | others walking far ahead on the road, one figure behind | slower than others, late, "lambat" |
| `sky` | stars, a crescent moon, a figure on a ridge | dreams, scale, hope |
| `pole` | a power pole at dusk, birds, a small figure | memory, home, the past |
| `campus` | a school building at dawn, a graduate throwing a cap | studying, graduating, young success, "umur 20" |
| `office` | a figure at a desk by a city window at night, monitor light | work, a career, "umur 30", late nights |
| `home` | a house at night, a parent and a child at the lit door | family, settling down, "umur 40", parents |
| `school` | a child with a school bag in front of a school | school, children, fees, education |
| `boxes` | a figure sitting bowed on a crate, moving boxes | starting over, moving, losing a home, "tata ulang" |
| `stairs` | a figure climbing stairs to a lit door | progress, getting there, success after effort |
| `crash` | a figure kneeling in a spotlight, a chart falling | bankrupt, a crash, failure, losing money |
| `rise` | a figure with arms up, a chart rising | success, profit, growth |
| `debt` | a room at night: one figure hands money to another under a hanging lamp | borrowing, debt, asking for help |
| `peak` | a figure standing on a podium in a spotlight | pride, arrogance, the top, fame |
| `fallen` | a figure kneeling in the rain in a spotlight | falling, shame, hitting bottom |
| `study` | a figure at a desk with books and a lamp at night | learning, studying, the lesson |
| `money` | a figure with arms up, bills falling | money, getting rich, spending |
| `rooftop` | a figure on a rooftop over the city at night | ambition, the city, making it |
| `trophy` | a figure beside a trophy on a table | winning, an award, an achievement |
| **scams, crime** | | |
| `scamcall` | a hooded figure on the phone, a big phone screen ringing (unknown caller) | a scam call, "ditelepon", a fake CS |
| `scamchat` | a figure waiting, a phone screen with messages arriving | a chat scam, DMs, "di-chat", online shop fraud |
| `hacker` | a hooded figure at a laptop with green code | hacking, a stolen account, phishing |
| `transfer` | a figure on the phone, a "transfer done" screen, bills flying off | "transfer", money sent and gone |
| `victim` | a figure bowed on a crate, a red alert on the phone on the floor | the victim, "ketipu", losing everything |
| `alert` | a big phone with a red warning | a warning, "hati-hati", a red flag |
| `arrest` | a handcuffed figure and a police officer in an alley, siren light | caught, arrested, "ditangkap" |
| `police` | a police car with its siren, an officer, the city at night | the police, a report, "lapor polisi" |
| `jail` | a figure bowed in a cell behind bars, moonlight | prison, "dipenjara", the sentence |
| `court` | a judge behind the bench, the scales, a handcuffed figure, a gavel strike | the trial, the verdict, "divonis" |
| `crime` | a police line across an alley, siren light | the crime scene, "TKP", a case |
| `cctv` | a camera on a wall turning, a hooded figure walking | caught on camera, being watched, evidence |
| `fled` | a hooded figure walking off, bills dropping | running off with the money, "kabur" |
| `atm` | a figure at an ATM at night | an ATM, an account, a bank, "rekening" |
| **history** | | |
| `king` | a king (crown) in a royal hall, two subjects kneeling | a kingdom, a king, power, ruling |
| `temple` | a stepped temple at dawn, mist, a figure watching | an ancient kingdom, a temple, the old days |
| `ship` | a three-masted sailing ship at dusk | traders arriving, colonisers, a voyage, the VOC |
| `soldiers` | three soldiers marching on a smoking battlefield | war, an army, the struggle |
| `struggle` | a figure (peci) with a raised fist, a red-and-white flag, smoke | independence, the fight, heroes |
| `colonial` | an old colonial building, gas lamps, figures in hats | the colonial era, "zaman Belanda" |
| `speech` | a figure (peci) reading at a microphone, a flag | a speech, a proclamation, an announcement |
| `map` | an old map with a route drawing itself | a journey, a trade route, territory, conquest |
| `document` | an old scroll with a seal | a treaty, a decree, a letter, a document |
| `market` | night market stalls, string lights, people | trade, a market, merchants |
| **business, work** | | |
| `shop` | a shopfront with full shelves, the seller behind the counter, a buyer | a shop, a warung, selling, small business |
| `factory` | a factory with chimneys at dusk, workers in helmets | a factory, industry, workers, "pabrik" |
| `invest` | coin stacks growing in a spotlight, a chart rising | investing, savings, a conglomerate, wealth |
| **health** | | |
| `hospital` | a patient in a hospital bed, a drip, a heart monitor, a visitor | hospital, illness, caring for someone |
| `pulse` | a heart monitor beating | health, staying alive, tension |
| `flatline` | a heart monitor with a flat red line | death, the end, "meninggal" |

Sets: `street road lake ridge dusk crowd room office house school stairs stage city alley jail court sea temple
palace colonial field market shop factory ward` (`time`: `night` | `dusk` | `dawn` | `day` where the set has a sky or
a window). Poses: `stand walk child kneel sit desk arms give bow back point phone cuffed march fist read lie`
(`face: "left"` turns a figure; `bag: true` gives a child a school bag; `bowed: true` bows a sitting head; `hat`:
`police peci crown helmet hood hat`). Props: `cap money bills chart boxes crate books lamp hanging table chair door
trophy podium rain spot monitor phone (screen call | chat | transfer | warn) laptop atm bars gavel siren tape cctv car
coins sack flag (colors) mic map scroll ship counter bed drip ecg (flat) glow` (`back: true` draws a prop behind the
figures; `glow` is a soft light behind a figure so it reads on a dark set). When no preset fits the line, build the scene from these parts: the place follows
the script, never the preset list.

### When the kit has no picture for it: draw it
The ready scenes and parts are examples, not the limit. When the line names something the kit cannot show (an
astronaut, a cockpit, a volcano, a stadium, a machine, an animal) and no free photo fits (or it must stay drawn, like a
crime), draw it for this video, the way Motion Graphics draws every episode's places:

1. **List** every place, person, thing and action the clip names, word by word. For each one: a ready scene, else a
   composition of kit parts, else a drawn part. Never put a line on a picture of something else because the kit lacks it.
2. **Write one file** `$W/components/<Clip>.jsx`, list it in `creative.json` `"custom_components"`. It exports parts by
   prefix, and the shots use them by name exactly like kit parts:

| export | Shape | Used in a shot as |
|---|---|---|
| `SetName` | `({d, time}) => ({back, front?, floor, s, x?})`: a place; `front` draws over the figures | `"scene": {"set": "SetName", "who": [...], "props": [...]}` |
| `PropName` | `({x, y, s, d, floor, ...}) => <g>...</g>`: a thing; x in px, y its base | `{"name": "PropName", "x": 0.7, "y": 900, "back": true}` |
| `PoseName` | `{H, head: [x, y], float?, draw: (a, o) => <>...</>}`: a body in the 100-wide unit box, feet at y = H; `o.d` = seconds; `float: true` drops the ground shadow | `{"pose": "PoseName", "x": 0.5, "s": 1.2, "hat": "police"}` |
| `DrawName` | `({d}) => <>...</>`: a whole 1080 x 1920 picture | `{"draw": "DrawName", "word": "..."}` |

   Mix freely: a kit set with a drawn pose (a doctor in the `ward`), a drawn set with kit poses (two pilots from `back`
   with `hat: "police"` in a `SetCockpit`), a preset plus a drawn prop. Import only from `'../../lib/kit.js'`: `Fig`
   (`<Fig pose="child" x={270} y={1660} s={1.4} d={d} still />`; a drawn pose object works too), `LIMBS` (the kit's
   `arm(side, deg)`, `leg(side, deg)`, `torso`, `head`, so a new pose has the same body), `SETS` / `PROPS` (a kit set or
   thing inside a drawing), `Sky` `{id, time, y0, y1}`, `Stars` `{d, n, h, seed}`, `Skyline`, `INK`, `hash(i)` (a fixed
   0-1 per i), `clamp`, `lerp`, `qOut`, `sine`. Blur filters are defined: `url(#scB2)`, `#scB6`, `#scB8`, `#scB30`,
   `#scB40`, `#scB60`, `#scGlow`; give your own gradient / clip ids a prefix of the clip (`mmSky`).
3. **The house look**, so a drawn shot sits next to the ready ones: people and buildings are flat silhouettes in `INK`
   or near-black; ONE light you can see (a moon, a lamp, a screen, a flame, the sun) with its blurred glow, and a
   `glow` behind a figure on a dark set; depth in 2-4 layers (sky, far, near, foreground), darker toward the camera;
   muted colours, the accents only from the light (amber, moon blue, screen cyan); the subject in the lower 60%, the
   top third calm sky for the line (`y` 0.3); a figure at least 300 px tall. Motion small and constant, a pure function
   of `d` (a slow bank, rolling smoke, a turning galaxy, a flickering flame, a rocket that rises). Never `Math.random`,
   `Date`, state or URLs (no `xmlns`: it is already inside the kit's `<svg>`).
4. **Look at it**: `render-video.py $W/edit.json --stills <a time inside each drawn shot>` and check every still: does it
   read as the thing in under a second, is the line clear of it, does it sit with the shots beside it? Fix, look again.
   The planner flags every unknown set, pose, prop, scene or draw name (it would show the lamp scene, a standing
   figure, or nothing).

Worked example: `assets/custom-examples/DrawnScenes.jsx` (a doctor, a cockpit, an astronaut in space, a rocket launch,
a galaxy) with the shots that use it in its header.

## Wide - the whole room
`{"type": "Wide", "start", "end", "lead", "word", "wordAt", "tail", "tailSerif", "frameY": 0.64, "y": 0.27, "scale": 1.12, "bg": "#060708", "push": 0.05}`
The whole source frame (wide shot) low in the canvas, its edges fading into the dark, graded and washed like the
footage; the line above it. Use for a long thought or the closing line.

## Mono - black and white
`{"type": "Mono", "start", "end", "push": 0.05, "contrast": 1.18, "bright": 0.92}` - the footage in black and white
with a slow push towards the face, fading in and out (0.14 s). The captions stay. 0-1 per video, on the heaviest line.

## Statement - a name card
`{"type": "Statement", "start", "end", "title": "Ray Dalio", "titleAt": "w:58", "byline": "pernah jatuh bangkrut", "bylineAt": "w:61", "y": 0.66, "size": 118}`
The footage in black and white and darkened; the title (upper case) tracks in (letters closing up), a rule grows
under it, the byline (serif italic) follows. Title and byline are spoken.

## InkPage - a paper page (TINTA)
```json
{"type": "InkPage", "mode": "words", "start", "end", "tone": "light" | "dark", "y": 0.46, "lineSize": 92,
 "lines": [{"text": "sukses di umur 20,", "at": "w:18"}, {"text": "30, juga di *40.*", "at": "w:26", "gap": 0.26}, {"text": "_gak masalah._", "at": "w:33"}]}
{"type": "InkPage", "mode": "disc", "start", "end", "lead": {"text", "at"}, "word": "kesuksesan", "wordAt": "w:50", "tail": {"text", "at"}, "radius": 300}
{"type": "InkPage", "mode": "strike", "start", "end", "lead": {"text", "at"}, "was": "ketinggalan", "wasAt": "w:3", "strikeAt": "w:6", "now": "lambat", "nowAt": "w:9"}
```
`words`: each line centred, `*key*` in a big crimson serif italic that inks in, `_serif_` italic, `~muted~` grey.
`disc`: a crimson disc springs open with the word in it. `strike`: `was` in heavy sans, a crimson stroke crosses it at
`strikeAt`, `now` is written under it in crimson italic ("bukan X, tapi Y").

## NeonPage - a dark page with a neon sign (PIJAR)
`{"type": "NeonPage", "start", "end", "icon": {"name": "clock", "at": "w:6"}, "ring": true, "iconY": 0.33, "iconSize": 300, "lines": [{"text": "lebih *lambat*", "at": "w:8"}, {"text": "dibanding orang lain", "at": "w:10"}], "lineSize": 76}`
The line icon (names: the line-icon set, `references/reels-kit.md`) ignites like a neon tube with a ring drawn around
it; the lines glow under it, the `*key*` word a neon tube of its own. Light the icon at the page start (`icon.at` = the
first line's word): a dark page with only a small line on it reads as black frames and fails `verify-output`.

## ParchPage - an old parchment page (KUPAS)
```json
{"type": "ParchPage", "mode": "ring", "start", "end", "icon": {"name": "hourglass", "at": "w:17"},
 "ring": [{"text": "umur 20", "at": "w:20", "angle": -90}, {"text": "30", "at": "w:26", "angle": 30}, {"text": "40", "at": "w:32", "angle": 150}]}
{"type": "ParchPage", "mode": "title", "start", "end", "icon": {"name": "trophy", "at": "w:47"}, "lead": {"text", "at"}, "word": "kesuksesan", "wordAt": "w:50", "tail": {"text", "at"}}
```
`ring`: the icon draws itself in a circle; 2-4 spoken words around it (angle in degrees, -90 = top), each joined by a
dashed line on its word. A word is pushed out along its angle until it clears the circle and kept inside the canvas
(`gap` = the space to the circle, 34), so long words work at any angle. `title`: icon, a small serif lead, ONE big Fraunces word (Title Case), a serif tail.

## DuoPage - two lines against each other
`{"type": "DuoPage", "start", "end", "tone": "dark" | "light", "a": {"text": "sangat sombong", "at": "w:79"}, "b": {"text": "belajar", "at": "w:86"}, "cutAt": "w:81"}`
`a` (heavy sans) in the upper half; at `cutAt` it dims and a rule draws; `b` is written in the lower half in the key
colour (serif italic). Before vs after, them vs us, the mistake vs the lesson.

## Signature - a handwritten sign-off
`{"type": "Signature", "start", "end", "text": "Nama Kamu", "sub": "@handle", "at", "y": 0.72, "copy": "user"}` -
the user's own name in a script font, written left to right over the picture, at the very end. Only with the user's
own copy (brand kit / Preset Kreator `copy`).

## Transitions and sounds
Every full-frame cutaway (`Plate`, `Wide`, `Statement` and the pages) comes in with `enter` and leaves with `exit`
(default the style's `pod.cut`; `Mono` fades by itself, under the captions):
| transition | Look | Sound (the planner adds it) | Default for |
|---|---|---|---|
| `zoom` | blur-zoom in, settles | whoosh, a pop as it lands | RENUNG |
| `slide` | the page slides up over the speaker with a shadow | swish, a pop as it lands | TINTA |
| `flicker` | a neon tube powering on | crackle, a pop | PIJAR |
| `whip` | a fast push from the side with motion blur | whoosh, a pop | KUPAS |
| `flash` | a short warm burst of light, the picture cross-fades under it | whoosh, a pop | KENANG |
| `dissolve` | a soft blur fade | air, a soft pop | SAYUP |
| `iris`, `fade`, `cut` | a circle opens / a plain fade / a hard cut | whoosh + pop / air / pop | - |
| `pixel` | 60 px blocks growing in steps, a warp | warp, confirm blip | MISI |
| `paper` | a sheet tossed in from the left onto the desk | paper whoosh, a slap | BERKAS |
| `arch` | a pointed arch rising from the bottom opens the page | air, a rebana tap | SURAU |
| `scroll` | flicked up from the bottom like a feed, away to the top | swipe, a tap | GULIR |
| `rewind` | a tape losing vertical hold rolls the page in | rewind whirr, a clack | BIDIK |
| `tear` | a torn sheet slides up | rip, tape | TEMPEL |
| `slip` | a film frame slipping through the gate | projector, a shutter | LIPUTAN |
| `heart` | the page opens through a growing heart | boop, twinkle | MANIS |
| `tiles` | laid down tile by tile, top-left first | three tile clicks; out a flip | UBIN |
| `scan` | swept in by a pen, row by row | one long chalk stroke | GORES |
Exits get a quieter version. A name card (`Statement`) fades in a slide or whip style (it is the speaker's own picture:
a sliding copy would show two faces). **Chained cutaways** (the next starts where this one ends, ≤ 0.05 s apart) are one
thought: the planner holds this one (`exit: "hold"`) under the next one's entrance, so the speaker never flashes
between them. A shot change in a montage gets its own sound (a whoosh and a pop; `cut`: a pop). `"sfx": "none"` on an
overlay (or a shot) silences it.

Content sounds (style-config `overlay_sfx`): Plate / Wide: a sub on the word · Mono: a soft swell · Statement: impact on
the title, swish on the byline · InkPage: pop on the disc word, scribble on the strike, a swish per line · NeonPage: a
crackle per line · ParchPage: sub on the word, scribble per ring word · DuoPage: snap at the cut · Signature: scribble.
Music beds: RENUNG `reflect`, TINTA `essay`, PIJAR `night`, KUPAS `depth`, KENANG `analog`, SAYUP `lumen`.
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠