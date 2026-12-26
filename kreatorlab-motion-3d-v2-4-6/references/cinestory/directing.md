# CINÉSTORY — directing, story.json, portrait, characters, camera and sound

> One file per working step (v2.2.0: merged from `directing.md`, `story-format.md`, `portrait.md`, `characters.md`, `shots.md`, `sound.md` to stay under the 200-file upload limit).
> Each `##` section below was one file; read the section the step needs.

## Directing a CINÉSTORY film

CINÉSTORY = a short cinematic film that *shows* the narration: a story played by 3D people in a real
place (≈60%), and a clear visual explanation (≈40%) — mystery → understanding. The VO is the master
clock: every cut and action is placed on its words.

### 1. Read the VO as a film
Read all of words.json. Mark: the hook (first 5–10 s), the turning point(s), the explanation, the reveal,
the last line. Map each sentence to *what we see*. Typical shape:

| part | mood | what we see |
|---|---|---|
| hook / cold open | `mystery` | establishing shot of the place at night, the person, something strange (a light, a sound, a shape) |
| build-up | `tense` | closer: the person reacts (peer, freeze, startle), POV / long lens on the strange thing, strategic `quiet` |
| explanation | `science` | the `mind` studio or a `map` / high view with `ui` callouts and a card — 1 idea per beat |
| reveal | `reveal` | the same place in clear light (`tubes: 1`, `dawn`/`day`, `boat: 1`): it was ordinary |
| reflection / ending | `warm` / `calm` | the person relaxed (smile, sigh), a `pull` back, end card |
Not every VO is a mystery: a calm story can stay `calm`/`warm`; a memory can use `memory`; a story-within-
the-story (someone telling a rumour) uses `told`.

### 2. Scenes
- A new scene when the place, the time of day or the mood changes — on a sentence start.
- Re-use places: going back to the same place later (in clear light) is the strongest reveal.
- Time jumps (later that night, next morning) → `"cut": "fade"`.
- 4–9 scenes for 60–90 s is typical. A scene shorter than ~3 s rarely reads.

### 3. Beats (one every 2–4 s)
- Put an action ON its word: "ia menoleh" → `{ "at": "menoleh", "do": "look", "target": … }`.
- Alternate person and subject: reaction (cu) ↔ what they see (`show` → long lens). Show the strange
  thing small and unclear first, bigger later.
- Give walks room: 3–5 s for a few metres, from a mark with a clear line to the destination.
- Use `set` for story changes the audience must notice: lights on, a light at sea appears, fog thickens,
  a door opens. Change one thing at a time.
- Explanations: one short `ui` per idea (callout on the thing, or a card with ≤ 3 lines). Use the VO's
  own words; never invent numbers or study results.
- `hit` on the big reveal word, `quiet` on the breath before it.

### 4. People
- 1–2 people. Give each a look that reads instantly (colour, cap/hijab/beard) and keep it.
- Their emotion is carried by action + face + framing: freeze/startle → cu; relief → sigh/smile; doubt → think.
- `talk` only when the VO is that person speaking (narration is not dialogue).

### 5. Cards and honesty
- Title card after the hook (2–5 s in), not over the first word.
- A fictional story told as an illustration gets a `disclaimer` ("Kisah ilustrasi — tokoh dan kejadian fiktif").
- End card: the film's title (and the series name if the buyer has one).

### 6. Check the plan
`make.mjs` prints the shot list. Read it: is every strange thing shown at least once? Does every scene
open with a readable establishing shot? Too many similar shots in a row? Then stills (qa.md).

### Directing for the vertical frame (portrait, the default)
- One subject at a time: faces and hands read on a phone, wide geography does not. Establish a place once, then
  stay with the person; show the important object in a shot of its own.
- Reactions on the words (menoleh, kaget, berpikir) — the director gives them close-ups; give each long passage
  something new every 2–4 s (a look, a turn, a reach, a step, an insert of the thing).
- Stage in depth, not side by side: two people one behind the other, the path towards / away from the camera,
  corridors and aisles along the frame.
- Give handling marks room (≥ 1 m in front and on one side) — a person squeezed into a corner can only be filmed
  from behind.
- Explanations stay in the story's world: the thing itself in a close shot, a card or callout over it, a person
  reacting. The `mind` studio only where the script is about the brain / thoughts, briefly.
- Night stays night but faces read: keep a practical light (lamp, screen, window) near where people act.
- Lights going out: show the room getting dark (a wide, the person in the last light) — never a close shot of a lamp
  or panel (bloom burns the frame white; QA fails "no blown-out highlights").
- Darkness has a shape: a dark room seen from outside keeps a sliver of light (the doorway edge, a screen, a window,
  the person's lit face in the foreground) — a practically black shot fails QA "readable on a phone".
- A person at a window, a wall or a mirror: a face shot needs room for the camera in front of the face. Put the mark
  ≥ 1.5 m from the window / wall and let them look at it at an angle, or show the view over the shoulder (`ots`,
  `reveal`) and the face on the next beat — the preflight stops a close-up that shows only the back of the head.
- A big fire, a disaster far away (forest fire, burning building, eruption) is told by what reaches the people: the
  sky turning orange / grey, smoke over the street (`fog`), a glow behind roofs, faces turning to it, a tag with the
  distance. Never make it a shot of `fire` fixtures — they are campfires and read as orange blurs in the dark.
- The reveal of a person (the double, a figure in the dark) shows the face — a close-up from the front or side; the
  camera search refuses close-ups from behind the head.

## story.json

One file per video: `stories/<id>/story.json`. Everything else is derived from it. A complete example:
[examples/cahaya-di-tengah-laut.story.json](examples/cahaya-di-tengah-laut.story.json) (structure reference
only — never copy its beats for another topic).

```json
{
  "id": "cahaya-laut",
  "title": "Cahaya di Tengah Laut",
  "vo": { "file": "audio/cahaya-laut.mp3", "offset": 1.5 },
  "words": "words.json",
  "world": "coast",
  "cast": [{ "id": "darma", "look": "penjaga-mercusuar", "name": "Pak Darma", "prop": "binoculars" }],
  "titleCard": { "at": "Malam", "until": "ini", "text": "CAHAYA DI TENGAH LAUT" },
  "disclaimer": { "at": "Seperti", "until": "tipis", "text": "Kisah ilustrasi — tokoh dan kejadian fiktif" },
  "endCard": { "text": "CAHAYA DI TENGAH LAUT" },
  "scenes": [
    {
      "at": 0, "place": "cliff", "time": "night", "mood": "mystery",
      "set": { "beam": 1, "seaLight": 0, "fog": 0.25 },
      "cast": { "darma": { "at": "lighthouse-door" } },
      "beats": [
        { "at": "Malam" },
        { "at": "Pak", "do": "walk", "to": "cottage-door" }
      ]
    },
    {
      "at": "Seperti", "place": "cottage", "mood": "calm",
      "cast": { "darma": { "at": "desk", "do": "sit" } },
      "beats": [
        { "at": "Seperti", "do": "write" },
        { "at": "Angin", "shot": { "type": "insert", "target": "logbook" } },
        { "at": "Lalu", "do": "look", "target": "window" },
        { "at": "Jauh", "show": "light", "set": { "seaLight": 1 }, "fade": 1.5 }
      ]
    }
  ]
}
```

### Top level
| Field | Required | Meaning |
|---|---|---|
| `id` | ✓ | a-z, 0-9, "-". Output goes to `out/<id>/`. |
| `title` | ✓ | the film's name (end card default). |
| `vo.file` | ✓ | path inside `public/` (`audio/<id>.mp3`, written by transcribe.mjs). |
| `vo.offset` | | seconds of picture before the VO starts (default 1.5 — room for an establishing shot). |
| `words` | ✓ | `"words.json"` (next to story.json) or the inline array `[[word, start, end], …]` (VO seconds). |
| `world` | ✓ | `coast`, `kos` ([worlds.md › Worlds](worlds.md)) or the name of a dynamic world: `stories/<id>/<name>.world.json` or `worlds/<name>.world.json` ([worlds.md › Dynamic worlds](worlds.md)). |
| `cast` | | people: `{ id, look, name?, prop?, custom?, phoneText? }` ([directing.md › Characters](directing.md)). 0–3 people. |
| `scenes` | ✓ | in VO order, see below. |
| `titleCard` | | `{ at, until?, text, sub?, kicker? }` — big title over the picture (usually after the hook). `kicker` / `sub`: the story's own words only — never a channel / product name (branding comes from the user's brand kit). |
| `disclaimer` | | `{ at, until?, text }` — small lower-left line; use it for fictional illustrations. |
| `endCard` | | `{ text?, sub?, seconds? }` — after the VO ends (default 4 s, text = title; the brand kit adds logo / name / handle / CTA under it). No channel or product name in `sub`. |
| `tail` | | seconds of picture after the VO before the end card (default 1.2). |
| `format` | | `"portrait"` (default) 1080×1920 @ 60 · `"landscape"` 1920×1080 @ 60 (only when the user asks for YouTube / 16:9). Each is directed for its own frame. |
| `look` | | `"hd"` (default: sky light, rim, split tone, camera drift, detailed sets) · `"klasik"` (the v1.12 picture, only when the buyer asks for it). |
| `captions` | | `"burn"` (portrait default: word-timed captions in the picture, inside the safe area) · `"off"` (landscape default). An `.srt` is always written. |
| `brand` | | `false` = no branding even when a `kreatorlab-brand.json` exists. Branding comes only from the user's brand kit ([directing.md › Portrait (9:16)](directing.md)). |

### Scenes
`{ at, place, time?, mood?, set?, cast?, cut?, beats }`

| Field | Meaning |
|---|---|
| `at` | the cue where the scene starts (the first scene starts at the film start whatever you write). The cut lands in the VO pause just before the word. |
| `place` | a place of the world, or `mind` (studio, every world). |
| `time` | the world's time of day (`night`, `day`, …). Default: the previous scene's. |
| `mood` | `mystery` · `tense` · `calm` · `memory` · `told` · `reveal` · `science` · `warm` · `cctv`. Sets grade, letterbox (landscape only, off for `science`/`cctv`; portrait shades top and bottom instead), camera hand-held amount and the score. Default: previous scene's. |
| `set` | set props at the scene start (instant), e.g. `{ "tubes": 0, "fog": 0.4 }`. Props keep their value until changed. |
| `cast` | who is in this scene and where they start: `{ "<id>": { "at": <mark>, "do"?: "stand"|"sit"|"lie", "face"?: <face>, "holding"?: <object id> } }`. Only these people appear. A scene may have no cast (`{}`): then it shows the place / a `show` target. |
| `cut` | transition INTO this scene: `cut` (default) · `fade` (through black, for time jumps) · `dip` (white) · `flash` (hit). |
| `beats` | the visual beats, in VO order. |

### Beats
`{ at, until?, do?, who?, to?, target?, show?, face?, shot?, set?, fade?, sfx?, ui?, hit?, quiet? }`

| Field | Meaning |
|---|---|
| `at` | a spoken word or short phrase (see cues). The action starts ON the word; the camera cut lands in the pause just before it. |
| `do` | an action ([worlds.md › Acting library](worlds.md)). It lasts until that person's next beat. |
| `who` | a cast id or array (default: the scene's first cast member). |
| `to` | a mark: destination for `walk`/`run`, the seat for `sit` (a person not at the seat walks there first). |
| `target` | what they look/point/aim at: a POI, a mark, a cast id, or an object anchor `"<object>:<anchor>"`. Also the camera's target for over-the-shoulder / long-lens shots. |
| `show` | camera-only beat: show this POI or person (nobody has to act). |
| `face` | force an expression (`fear`, `smile`, … [directing.md › Characters](directing.md)). |
| `shot` | force a camera: `"cu"` or `{ "type": "insert", "target": "logbook", "subject"?: id, "side"?: "left"|"right", "fov"?: deg }`. Normally leave it out. |
| `set` | change set props from this beat, fading over `fade` seconds (default 0.6): `{ "seaLight": 1 }`, `{ "tubes": 1 }`. |
| `sfx` | extra sound effects by name ([directing.md › Sound](directing.md)), e.g. `"knock"`, `["thunder", "wind-gust"]`. |
| `ui` | on-screen graphics (one or an array), visible until the next beat or `until`: see below. |
| `until` | end cue for this beat's `ui` (and `quiet`). |
| `hit` | a musical hit + sound accent (reveals, shocks). Also forces a cut here. |
| `quiet` | the music drops out while this beat lasts (strategic silence before a scare/reveal). |
| `obj` | the object an interaction handles (push / pickUp / give / open / close) — [worlds.md › Interacting with objects](worlds.md). |
| `move` | an object moves by itself: `{ "obj": "kursi-roda", "to": "<mark>" or [x, z], "dur"?: s }`. |

A beat with only `set`, `ui`, `sfx` or `quiet` does not cut — it plays inside the current shot.

#### ui
| type | fields | look |
|---|---|---|
| `title` | `text`, `sub?`, `kicker?` | big centred title |
| `lower` | `text`, `sub?` | lower-third statement |
| `tag` | `text`, `sub?`, `pos?` (`tl` `tr` `bl` `br` `c`) | small label |
| `callout` | `text`, `sub?`, `poi` | a dot on a 3D point + leader line + label (follows the camera); `poi` = a POI of the place, an object id, or a cast id (the label sits above that person's head and follows them) |
| `card` | `title?`, `lines` (≤ 4 short lines), `pos?` (`l`/`r`) | glass card, lines appear one by one |
| `stamp` | `text` | rubber-stamp word ("MITOS", "FAKTA") |
| `clock` | `text`, `sub?` | time stamp ("02.17") |
| `steps` | `items` (2–4) | a flow of steps lighting up in order |

### Cues
- A word: `"cahaya"` — case and punctuation ignored. Without `#n`, it means **the next time this word is spoken after the previous beat** (scene starts count too), so beats written in VO order never need counting.
- A short phrase: `"di balik"`, `"Nelayan memasang"` — use a phrase when a word repeats nearby.
- `"word#n"` — the n-th occurrence in the whole VO (0-based), when you really need it.
- A number — VO seconds.
- `words.json` keeps the script's spelling when `--script` is given (with or without whisper.cpp); whisper alone may write digits ("30") or misspell names — check it.

### Validation
`make.mjs` validates first and prints every problem in plain words with the valid choices (unknown word,
mark, POI, action, prop, look; a person asked to walk while sitting; a beat outside its scene; …).
Warnings (⚠) are printed with the shot plan — e.g. a walk that had to be cut short. Fix all, rerun.

### Shot `fov`
A `fov` written in a shot spec is a landscape lens (vertical degrees of a 16:9 frame). In portrait it is widened so
the frame holds the same width (capped at 62°) — a telephoto written for 16:9 does not become a slit in 9:16. Prefer
leaving `fov` out: every framing has its own portrait lens.

## Portrait (9:16) — the vertical frame

CINÉSTORY is directed for a vertical phone screen by default (1080×1920 @ 60). Nothing is cropped from a landscape
film: every shot type has its own portrait framing, and the 2D layer has its own layout.

### Framings (automatic)
| shot | portrait framing |
|---|---|
| `ecu` | both eyes and the nose |
| `cu` | head and shoulders, eyes on the upper third |
| `medium` | waist up (the default reaction shot is `cu` in portrait: a face reads on a phone; a gesture with the hands — `think`, `shiver` — is framed waist up) |
| `mediumWide` · `wide` | the whole figure in its place, more depth than width, camera a little high |
| `track` · `lead` | from behind / in front, close to the line of the path; the way ahead above the figure |
| `ots` · `reveal` | well behind the shoulder: the shoulder is a dark edge low in frame, the thing seen fills the rest |
| `twoShot` | staggered in depth: past one person's shoulder onto the other's face (two people side by side do not fit) |
| `insert` | from above, hand + thing in the middle of the tall frame; a phone in use: over the shoulder onto its screen; a `target` the person looks at but does not hold (QR stand, sign, screen on a counter): on the eye line, close to its face |
| `establish` · `long` · places without people | the depth of the place (corridors, aisles, rows) with a wider vertical lens |

Every candidate framing is scored before use: the lens pushed by walls, the view to the subject / target blocked,
the subject outside the narrow frame, the subject far off centre, a surface right at the lens (a wall in a corridor,
an open door leaf) or in front of the person covering the picture. The best one is used; the preflight reports
`camera-crowded` / `subject-out-of-frame` when none is good — then give the people room (≥ 1 m around handling
marks), move a mark, or force another shot / side.

### Pacing
A static shot longer than 4.6 s is cut into a second framing in a VO pause (moving shots may run ~7 s; a forced face
framing or insert alternates too, `cu` / `insert` → `medium`). A reaction close-up comes only when the same face's last
close-up ended ≥ 4 s before (a `startle` / `freeze` keeps its own); the same face (or the same insert) in the same
framing twice in a row — also across a scene cut in the same place, and also when both are forced — becomes another
framing automatically. Force a shot only to fix something seen on the stills; forcing `cu` on every reaction makes the
film a row of faces. The director
warns (`⚠ pacing`) when the `mind` studio fills > 25 % of the film, one graphic object is the only thing on screen
for 4 shots in a row, or a person stays on screen > 9 s in a scene with ≤ 1 action — add reactions on the words.

### Light for a phone
The portrait grade opens the shadows and eases the vignette; in dark scenes a soft eye-light from the camera side
lights the face of the shot's subject (short reach: the room stays night). QA fails when more than 15 % of the shots
sink below a mean luma of 22, when a shot is practically black, or when more than 12 % of the middle of the
picture burns white for 0.5 s (a lamp in close-up, a pale screen glowing). Pale emissive screens and signs glow
just under white; floors (`tiles`, `vinyl`) are satin, so ceiling lights do not mirror into a white pool.

### Safe area and text
Kept clear: top 230 px (app bar), bottom 420 px (caption / buttons), right 150 px (button column). Inside it: tags
(`tl` `tr` `bl` `br` `c`), cards (top), lower thirds (above the captions), stamps, the clock, steps (stacked
vertically), callouts (led towards the side with room), title and end cards (wrapped), the disclaimer (top).
Captions: short word-timed lines (≤ 4 words) on a dark plate, the spoken word lit, centred in the lower third of the
safe area, hidden under the title / end card. Lower thirds sit on glass; the clock, titles and their subs carry a dark
edge — all read on a white floor, a bright sky or a shirt of the caption's colour. Once the end card shows, the
story's overlays are gone for good. Keep `ui` text short (≤ 28 characters a line). Titles, tags, cards, stamps and the
clock move off the subject's face automatically (below it when there is room, else above it; in a close-up that
fills the frame, to the top of the safe area over the hair). While a title / stamp / card / clock / steps or the title card is on screen
the director frames waist-up instead of a close-up (unless the shot is forced).

### Branding (the user's own, optional)
`kreatorlab-brand.json` in the project folder (or `stories/<id>/`) — the Kreatorlab brand kit:
```json
{ "brand": "Nama Channel", "handle": "@namachannel", "cta": "Ikuti untuk cerita berikutnya",
  "colors": { "accent": "#7fd8ff" }, "logo": "logo.png", "watermark": false, "intro": { "seconds": 1.2 } }
```
- outro: under the end card — logo, name, handle, CTA; the accent colour lights the spoken caption word;
- `watermark: true`: the logo small at the bottom right of the safe area, under the captions (portrait), top left in landscape;
- `intro`: the logo + name before the VO starts (needs `vo.offset` ≥ 0.9 s).
No kit → no branding. `"brand": false` in story.json switches a kit off for one film. Never put a channel name into
story text yourself.

## Characters

Stylized procedural 3D people (one rig, many people): sculpted heads, eyes with lids and lashes, brows,
lips, hair/caps/hijab/beards, clothes with woven or batik textures. Faces animate through brows, lids,
eyes, mouth shape and head; the mouth opens with the VO only for `talk` (no phoneme lip-sync).

### Looks
| look | who |
|---|---|
| `pemuda` | young man, dark blue hoodie, sandals |
| `pemuda-kaos` | young man, mustard t-shirt, messy hair |
| `pemudi` | young woman, long hair, sage jacket |
| `pemudi-hijab` | young woman, cream hijab, pink jacket |
| `bapak` | middle-aged man, batik shirt, glasses |
| `ibu` | middle-aged woman, navy hijab, batik jacket |
| `kakek` | old man, grey hair, white beard, glasses, cardigan |
| `anak` | child (~9), striped tee |
| `penjaga-mercusuar` | lighthouse keeper / fisherman: knit cap, grey beard, navy jacket |
| `perawat` | nurse: light hijab, teal scrubs |
| `dokter` | doctor: white coat, glasses |
| `pedagang` | market seller: mustard hijab, teal blouse |
| `pendaki` | hiker: beanie, orange jacket |

Run `npm run look:cast` to see them all (out/look/cast/_sheet.jpg).

### Customizing (`custom`)
Any look can be changed per story; the change holds for the whole film.
```json
{ "id": "rani", "look": "pemudi-hijab", "name": "Rani", "custom": { "hijab": "#3d5a80", "topColor": "#c9a227" } }
```
| field | values |
|---|---|
| `skin`, `hair`, `brow`, `lip`, `iris` | colours (`#rrggbb`) |
| `top` | `hoodie` · `tee` · `jacket`; `topColor`, `trim` colours; `batik` (ink colour → batik pattern) |
| `legs`, `sandal` | colours; `feet`: `sandal` · `shoe` |
| `hairStyle` | `crop` · `messy` · `long` · `bald` |
| `cap` | knit cap colour · `hijab` colour · `beard` colour · `glasses`: true |
| `scale` | body size (0.66 child … 0.95 tall man), `headScale` (1.05–1.22) |
| `face` | `{ jaw, cheek, nose, brow, chin }` 0…1 — face shape |

### Props (`"prop"` on the cast member)
| prop | shown | used by |
|---|---|---|
| `phone` | only while reading | `phone` (screen: `"phoneText": { "from": "Ibu", "text": "Sudah sampai?", "time": "23.47" }`) |
| `binoculars` | only while raised | `binoculars` |
| `lantern` | always, glowing (lights the scene around them) | `raise` lifts it |
| `flashlight` | always; casts a real light beam forward | `raise` aims it |
| `mug`, `book` | always, left hand | — |
A pen appears automatically for `write`.

### Faces
`neutral calm alert fear panic squint read sleep drowsy smile laugh sad think uneasy serious relief surprised curious`

## Camera library (automatic)

Every beat that changes what we should see (`do`, `show`, `shot`, `hit`) gets a camera. Cuts land in
the VO pause just before the beat's word, so actions start on screen exactly on their word. All shots
are computed from the people's real positions every frame (no pre-baked paths), with their own framings for portrait 9:16 (default) and landscape 16:9 — see [directing.md › Portrait (9:16)](directing.md).

Automatic safety: cameras stay inside the place's camera space, are pushed out of walls/furniture (the push is eased
in over ≈ 0.5 s, so a camera path grazing a wall or leaving a room never jumps), and
framings around a person swing around them (once per shot, never mid-shot) when the ideal spot is
blocked. Depth of field focuses on the shot's subject. Hand-held drift follows the mood (none in
`science`, strongest in `tense`). Smoothing never reaches across a scene cut.

| shot | frames | automatic for |
|---|---|---|
| `establish` | high wide crane-in onto the place | the first shot in a place the film has not shown yet (exterior) |
| `drone` | higher, wider establishing move | — (force it for a grand opening / explanation overview) |
| `wide` | whole person + surroundings | first shot in an interior seen for the first time; `stand` |
| `mediumWide` | knees up | sit, standUp, reach, raise, sitUp, point (near target) |
| `medium` | waist up | think, talk, nod, shake, turn, shiver, look (near target) |
| `cu` | face and shoulders, slow push | startle, freeze, every second talk/think |
| `ecu` | eyes | — (force for a beat of realisation) |
| `ots` | over the shoulder toward `target` | look / peer / binoculars / point at a far target |
| `pov` | from the eyes (person hidden), hand-held | — (force for "what he sees") |
| `long` | telephoto onto the far `target` / `show` from beside the person (from an interior with a window: from just outside the window) | second angle of a far look; `show` of a far POI |
| `track` | behind a walking person | walk, run |
| `lead` | in front of a walking person | every second walk |
| `profile` | side view | — |
| `low` / `high` | low hero angle / from above | lie, sleep, wake (`high`) |
| `insert` | hands / prop close-up (`target` within reach, else the hand); a far `target` becomes a `long` | phone, write |
| `orbit` | slow move around the subject or POI | studio scenes; scenes without people |
| `push` / `pull` | dolly in / pull back to reveal | — (force for tension / endings) |
| `reveal` | starts on the person, pans to `target` | `show` of a POI that is near (≤ 12 m) |
| `map` | high top-down over the place | — (force for explanations with callouts) |
| `twoShot` | two people side-on | — |

### Rules the director applies
1. First shot in a place seen for the first time: `establish` (exterior) / `wide` (interior) / `orbit` (studio).
2. The same framing twice in a row → its alternative (variety), unless forced.
3. Beats closer than 0.9 s play inside the previous shot (unless they have `shot` or `hit`).
4. A shot longer than 5.6 s gets a second angle in a VO pause near its middle (ots → long).
5. A shot shorter than 0.85 s (not forced) is folded into the shot before it.
6. A scene with nobody in it uses establish / orbit / long on the shown POI.

### Overriding
`"shot": "cu"` or `"shot": { "type": "insert", "target": "logbook" }` on a beat. Use it to fix what you
saw in the stills, or for a deliberate cinematic choice (a `pov` scare, a `pull` ending, a `map` explanation).

## Sound (automatic)

`scripts/sound-story.ts` compiles the same plan as the picture and synthesises everything — no samples,
no third-party music, nothing to license. The VO is laid in untouched at `vo.offset`; everything else
ducks under speech (music −9 dB, ambience −5 dB, SFX −3 dB while the VO speaks). The final is mastered
to −14 LUFS, true peak ≤ −1 dBTP.

### Ambience per place (follows the cuts, cross-faded)
| place ambience | what you hear |
|---|---|
| `coast` | surf below the cliff, waves on the rocks, gusting wind, crickets at night, gulls by day, the lighthouse motor when `beam` is on |
| `gallery` | strong wind with a whistle on the railing, the sea far below, lamp motor + clockwork tick |
| `cottage` | room tone, muffled sea and wind, wall clock, oil-lamp hiss when `lamp` is on |
| `sea` | water lapping on the hull, open swell, the boat's generator when `boat` is on, gulls by day |
| `room` / `hall` / `outdoor` | room tone + faint crickets / long-hall air / night air + crickets (kos) |
| `studio` | airy neural shimmer |
| `hospital` | ventilation hum, distant monitor beeps, a far trolley |
| `market` | crowd murmur, distant calls, rustling plastic, a radio far away |
| `forest` | night insects, wind in the leaves, an owl now and then, twigs |

### Foley
Footsteps from the real walk/run cycles (on screen contacts), per surface: grass, wood (with creaks),
metal, tile/stone. Action sounds come automatically (see [worlds.md › Acting library](worlds.md)); set changes too
(doors creak open / thud shut, lamps click, the lighthouse lamp clunks on, the sea light shimmers in,
the boat reveal swells).

### Score (one section per scene mood, D minor world resolving to D major)
| mood | music |
|---|---|
| `mystery` | low drone, sparse high bells and piano notes |
| `tense` | rising dissonant drone, sub pulses, ticking, a riser into the next scene |
| `calm` | soft pad, rare bells |
| `memory` | warm electric-piano chords |
| `told` | detuned pad, soft whooshes (a story told by someone) |
| `reveal` | major pad + rising bell arpeggio |
| `science` | light plucked arpeggio + pulse (explanations) |
| `warm` | D-major electric piano + kalimba sparkle (endings) |
| `cctv` | mains hum only |
The title card gets a low boom; `hit` adds a boom + whoosh; `quiet` drops the music (strategic silence);
`fade` cuts get a soft whoosh; the end card holds a resolving chord.

### Extra SFX names (`"sfx"` on a beat)
`knock` `door-open` `door-close` `slam` `click` `creak` `machine` `shimmer` `reveal` `hit` `heartbeat`
`rustle` `breath` `whoosh` `boom` `riser` `foghorn` `bell` `radio` `static` `wave-crash` `gull` `notif`
`ping` `tick` `thunder` `splash` `engine` `stamp` `wind-gust`

### Added for dynamic worlds
SFX names: `roll` (wheels on a floor), `beep` (monitor), `twig` (a twig snapping), `coins`, `bag` (plastic bag).
Doors of dynamic worlds creak open / thud shut on their own; pushing an object rolls automatically.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠