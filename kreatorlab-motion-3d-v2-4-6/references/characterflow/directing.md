# CHARACTER FLOW — directing, story.json, environments, actions, characters and camera

> One file per working step (v2.2.0: merged from `directing.md`, `story-format.md`, `environments.md`, `actions.md`, `characters.md`, `shots.md` to stay under the 200-file upload limit).
> Each `##` section below was one file; read the section the step needs.

## Directing a voice-over (transcript → story.json)

The director engine does blocking, acting curves, camera, sound and captions. Your job is the part a human director does: decide **who is where, and what they do on which spoken word**. Work in this order.

### 1 · Understand the VO
Read all of `words.json`. Write for yourself (not the buyer), in 3–6 lines:
- the situation (who, where, what goes wrong / what is learned),
- the turn (the "tapi…", "padahal…", "jadi…" moment),
- the ending feeling (relief, laugh, advice, warmth).

### 2 · Choose the place(s)
The place comes from the VO, never from the list. Write down where each situation really happens, then:
- **It is one of the six ready places** ([directing.md › Environments](directing.md) has the table) — a campus
  walkway (`campus`), a small bedroom (`bedroom`), a classroom (`classroom`), a small office (`office`), a café
  (`cafe`), a family living room (`livingroom`) → use it.
- **Anywhere else** (a kos room, a kitchen, a hospital ward, a market street, a beach, a village yard, an alley,
  a bigger office…) → **build it**: `"env": "set"` + `"set": { … }`
  ([characterflow.md › set builder](../characterflow.md)). Never move the story to a ready place because it
  exists, and never tell the buyer the place is "not supported".
- **A place even the builder cannot make** (inside a car or a train, under water, a stadium full of people):
  keep the sentence, build the nearest real spot of that same situation (the roadside, the front of a `stasiun`,
  the shore) and tell the buyer in one line what stands in and why.

Time: `night` for sleep / anxiety / late work, `day` otherwise, `sunset` for a warm ending (built rooms `day`
`sunset` `night`, built outdoor sets `day` `sunset`; a ready place: its row in the table).
- One situation → one place. A VO that jumps between situations or lists examples ("di rumah,
  sekolah, kantor…", "salah kirim chat… ditolak gebetan…") → `scenes`, one place per idea, each ≥ 2.5 s,
  cut on the word that names the new situation; come back to the opening place for the ending if it fits.

### 3 · Cast (1–2 people per place)
- One person: the "kamu/kita/aku" of the VO. Two people only when the VO has another person (teman, dia, orang lain, bos, ibu, pacar). With scenes the story may have up to 4 people (e.g. the hero, a friend, a parent, a boss), at most 2 in one scene.
- Looks ([directing.md › Characters](directing.md)): main person `raka`, `naya`, `dinda` or `sari` (hijab); others `bima`, `dimas`, `boss`, `ibu`, `ayah`, `adit` (pupil). Fit the place (a pupil in the classroom, a boss in the office, ibu/ayah at home); `outfit` for a hijab, a uniform colour or to tell two people apart. Vary looks between videos.
- Props: `phone` if anyone scrolls/chats/checks HP; `bag` if someone fiddles with a bag; `both` if both happen. Only give props that are used. Any other object the VO names: [directing.md › Characters › Props](directing.md).

### 4 · Beats — one per idea, every 2–4 seconds
Go sentence by sentence. For each, pick the action that shows the line literally or emotionally ([directing.md › Action library](directing.md)) and cue it on the **word where the action should start** (usually the key verb/noun, not the first word of the sentence).
- Start strong: the first beat on the first 1–3 words (a walk, a think with a thought bubble, an overwhelmed, a surprised).
- Alternate body actions with face actions; avoid the same action twice in a row.
- Two people: give the other person reactions too (`notice`, `lookBack`, `embarrassed`, `smile`), use `eyeContact` for "mata kalian bertemu", `pass` for "lewat begitu saja", `meet` to end up face to face, `highFive`/`wave` for greetings.
- Advice part of a VO ("jadi…", "coba…", "mulai sekarang…"): `standUp` (if sitting) → `explain` → `point` → `proud`/`smile`/`calm`.
- Questions in the VO ("kenapa…?") → `think` or `confused` with a short **thought** (≤ 6 words) or an icon.
- Feelings: worry/pressure → `overwhelmed`; regret → `facepalm`/`sad`; joy → `happy`/`laugh`; relief → `calm`.
- Leave ≥ 1.2 s between two beats of the same person (shorter windows are merged by the camera).
- Seated people act from the seat (talk, think, phone, laugh…); `standUp` / `sitDown` only when the VO moves them.

### 5 · Extras (optional, use sparingly)
- `thought` bubbles: text (short, conversational, the character's inner voice), an `icon`, or a `vignette` (tiny scene inside the bubble). Max ~1 per 6 s.
- `highlights`: 3–6 key phrases from the VO, exactly as spoken — they light up in the captions.
- `cards`: a title card for a time jump ("5 DETIK KEMUDIAN…") or a chapter; 1–2 per video at most.
- Comedy (campus only): `board` = a pop-up sign that comments on the situation (title + 2 sides), `tumbleweed` = awkward silence gag right after an awkward moment.
- `mood`: the music baseline — `playful` (default, comedy/relatable), `warm` (wholesome), `tense` (pressure), `calm` (night, reflective). The music also follows the actions automatically.

### 6 · Self-check before building
- Every cue word is spoken in the VO (`"dia#1"` = the 2nd "dia"); dashes and punctuation dropped ("tiba-tiba" → `"tibatiba"`).
- Each line of the VO has something happening on screen; no beat sits on silence > 4 s.
- The story makes sense with the sound off.

Then build with `--stills` and look ([qa.md › QA](qa.md)).

### Sound (automatic)

`scripts/sound-story.ts` (run by `make.mjs`) compiles the story exactly like the picture and builds
`public/audio/<id>-mix.wav` entirely from synthesis (no samples, no licensing issues):

- **Ambience** per environment and time (campus: open air, distant chatter, bird chirps; bedroom: low room tone + night crickets or daytime birds outside; crickets in awkward-silence moments).
- **Footsteps** from the real heel strikes of every walker and every turn; sneakers outdoors, socks indoors.
- **SFX per action** (pop, squeak, sparkle, boing, ding, slap, clap, zip, whoosh, heartbeat, breath, click…, see [directing.md › Action library](directing.md)), panned to where the person is.
- **Music**: an original adaptive bed; baseline from `mood` (`playful`, `warm`, `tense`, `calm`) and sections that follow the acting (sad/awkward/warm moments), nearly silent (with crickets) under awkward moments and the tumbleweed gag.
- **Mix**: everything is ducked under the voice (≈ −16 dB below the VO while speaking); the VO is never altered, cut or covered.
- **Master** (final): −14 LUFS integrated, −2 dBFS true-peak ceiling, AAC 48 kHz.

No new voices or dialogue are ever added. To change the music feel, change `mood`.

## story.json

One file per video: `stories/<id>/story.json`. Everything else is derived from it.

```json
{
  "id": "menunda",
  "title": "Kenapa kita suka menunda?",
  "vo": { "file": "audio/menunda.mp3", "offset": 0.4 },
  "words": "words.json",
  "env": "bedroom",
  "time": "day",
  "cast": [ { "id": "naya", "look": "naya", "prop": "phone" } ],
  "start": { "naya": "sit" },
  "mood": "playful",
  "beats": [
    { "at": "kenapa", "do": "think", "thought": { "text": "Nanti aja deh…" } },
    { "at": "tugas", "do": "overwhelmed" },
    { "at": "tangan", "do": "phone" },
    { "at": "jadi", "do": "standUp" },
    { "at": "coba", "do": "explain" },
    { "at": "kerjakan", "do": "point" },
    { "at": "biasanya", "do": "proud" }
  ],
  "highlights": ["menunda", "langkah kecil", "lima menit"]
}
```

### Fields

| Field | Required | Meaning |
|---|---|---|
| `id` | ✓ | a-z, 0-9, "-". Output goes to `out/<id>/`. |
| `title` | ✓ | for you; not shown. |
| `vo.file` | ✓ | path inside `public/` (e.g. `audio/<id>.mp3`). |
| `vo.offset` | | when the VO starts in the film, seconds (default 0.4). |
| `words` | ✓ | `"words.json"` (file next to story.json, from transcribe/tts) or the inline array `[[word, start, end], …]` in VO seconds. |
| `env` | ✓* | the (first) place: `"set"` = a place built for this story from `set`, or — when the VO really happens there — a ready place `campus` `bedroom` `classroom` `office` `cafe` `livingroom` ([directing.md › Environments](directing.md)). *May be left out when `set` is given. |
| `set` | | the built place: a set object (`layout`, `seed`, `ground`, `around`, `buildings`, `room`, `nature`, `dress`, `boats`), or the name of one in `sets` ([characterflow.md › set builder](../characterflow.md)). |
| `sets` | | named sets, defined once and used by name in the story and its scenes: `{ "kantor": { "layout": "ruangan", … } }`. |
| `time` | | per env ([directing.md › Environments](directing.md)); default: the first listed. |
| `cast` | ✓ | 1–2 entries `{ id, look, prop?, outfit? }` (with `scenes`: up to 4, at most 2 per scene). `id` is your name for them (used in `who`/`target`); `look` ∈ `raka naya bima dimas boss sari dinda ibu ayah adit` ([directing.md › Characters](directing.md)); `prop` ∈ `phone bag both`; `outfit` changes colours / clothes ([directing.md › Characters](directing.md)). |
| `start` | | per id: a seat or mark name of the place (`tableL`, `sofaR`, `board`, `window`…; a built set: `make.mjs <story> --places` lists them), or `walk` (campus path or a built outdoor set), `stand`, `sit`, `lie` · `sitBed` (the bedroom bed or a built room's `kasur`). Default: inferred from the first beats (walk if their first beat is `walk` or they `pass`/`meet`; sit if they `standUp` before `sitDown`; else stand). |
| `inScene` | | with `scenes` and more than 2 people: who is in the first scene. |
| `scenes` | | later places, in order: `[{ "at": cue, "env"?, "set"?, "time"?, "cast"?: [ids], "start"?: {…} }]` (`env` a ready place, or `set` = a built one) — see below. |
| `beats` | ✓ | the acting, see below. |
| `highlights` | | phrases from the VO that light up in captions. |
| `cards` | | `[{ "at": cue, "until"?: cue, "text": "5 DETIK KEMUDIAN…" }]` full-width title cards. |
| `board` | | campus or a built outdoor set: `{ "at", "swap"?, "until", "face1": { "kicker", "title", "left"?, "right"? }, "face2"? }` pop-up sign beside the path. |
| `tumbleweed` | | campus or a built outdoor set: `{ "at", "until" }` awkward-silence gag. |
| `mood` | | `playful` · `warm` · `tense` · `calm` music baseline. |
| `look` | | `"hd"` (default: place light, rim, split tone, camera drift, detailed sets) · `"klasik"` (the v1.12 look, only when the buyer asks for it). |
| `tail` | | seconds of picture after the VO ends (default 1.8). |

### Scenes — more than one place

```json
"env": "bedroom", "time": "day", "start": { "raka": "lie" }, "inScene": ["raka"],
"scenes": [
  { "at": "jurusan", "env": "classroom", "cast": ["raka"], "start": { "raka": "deskL" } },
  { "at": "gebetan", "env": "cafe", "cast": ["raka", "sari"], "start": { "raka": "tableL", "sari": "tableR" } },
  { "at": "jadi", "env": "bedroom", "time": "night", "start": { "raka": "sitBed" } }
]
```
- The story's own `env` / `time` / `start` / `inScene` are the first scene; each entry of `scenes` cuts to a
  place just before its cue word. Beats belong to the scene they fall in (by time).
- `cast` = who is there (default: everyone, max 2); `start` = where they are when the scene opens (a person
  can walk at the start of a campus scene or a built outdoor set). Each scene opens with a wide of the place.
- A scene in a built place: `{ "at": "pasar", "env": "set", "set": { … } }`, or `"set": "<name>"` of a named
  set (then no `env`).
- Give a scene ≥ 2.5 s (a sentence or two); a montage of 3–6 places reads well, more turns into flicker.
- Keep a person's look the same in every scene (the same `cast` entry).

### Beats

`{ "at": cue, "do": action, "who"?: id | [ids], "target"?: id, "thought"?: {…}, "shot"?: shot, "face"?: expression }`

- `at` — a **spoken word** (case and punctuation ignored, "tiba-tiba" → `"tibatiba"`), `"word#n"` for its n-th occurrence (0-based: `"dia#1"` = second "dia"), or a number = film seconds.
- `do` — an action from [directing.md › Action library](directing.md). It lasts until that person's next beat.
- `who` — default: the first cast member (both people for `eyeContact`, `pass`, `meet`, `highFive`). An array plays the same action on both.
- `target` — who to look/wave/point at (default: the other person, else ahead).
- `thought` — bubble above `who` while the beat lasts: `{ "text": "Lomba apa?" }`, `{ "icon": "question" }`, or `{ "vignette": "friends" }`. Icons: `question exclaim cross clock chat cloud heart chart bell dots`. Vignettes (tiny scene in the bubble, played by the thinker and the other cast member — or a generic friend in a one-person story): `friends` (the two of them high-fiving, back when they were close), `forgot` (the thinker waves, the other draws a blank), `weird` (a huge wave, a baffled stare). `confused` adds a "?" icon and `surprised` a "!" icon automatically when no thought is given.
- `shot` — force a camera shot ([directing.md › Camera shot library](directing.md)); normally leave it out.
- `face` — force an expression ([directing.md › Characters](directing.md)).

### Validation
`make.mjs` validates the story first and prints every problem in plain words (unknown word, action, look, seat or mark name, colour, a walker asked to sit, a bed action outside the bedroom, a scene with too many people, …), scene by scene. Fix them all, rerun. A cue word that is spoken more than once lands on its **first** occurrence — use `"word#n"` for a later one (with scenes a wrong occurrence puts the beat in the wrong place).

### Complete examples
`kits/characterflow/examples/teman-lama.story.json` (campus, two people, walking, pass, board, tumbleweed, card) and `kits/characterflow/examples/menunda.story.json` (bedroom, one person, sit → stand, phone, text thoughts). Structure reference only — never copy their beats, cast or place, also when the buyer's VO has the same topic (old friends, procrastination): the buyer's film is written from the buyer's words.

## Environments

Two ways to a place, in this order: **the set builder** (`"env": "set"` + `"set": { … }` — a room, a street, an
alley, a square, a yard or a shore built for this story; [characterflow.md › set builder](../characterflow.md)
has the fields, furniture, marks and limits) and **six ready places** for a VO that really happens in one of
them. A ready place is never the answer to "the VO's place is not in the list" — that place is built. Every
place, built or ready, comes with camera bounds and keep-out zones, standing marks, seats, ambience and lighting
per time of day — the director only uses this data. A story plays in one place, or moves between several with
`scenes` ([directing.md › story.json](directing.md)): each scene cuts to a place on a spoken word, with its own
time of day and who is there.

The six ready places:

| `env` | Place | `time` | Seats (`start`) | Marks (`start`) |
|---|---|---|---|---|
| `campus` | university walkway: long paver path, lecture building "GEDUNG KULIAH B", trees, benches, lamps | `day` `sunset` | `benchL` `benchR` (bench, side by side) | `center` `talkL` `talkR` `lawn` · walking path |
| `bedroom` | small bedroom: bed with a live blanket, bedside lamp + clock, study desk with laptop and swivel chair, window | `night` `day` | `chair` (desk chair) `bedEdge` · bed: `lie` / `sitBed` | `center` `talkL` `talkR` `rug` `window` |
| `classroom` | empty classroom after lessons: whiteboard, teacher's desk, two rows of school desks, windows, door | `day` `sunset` | `deskL` `deskR` (front row, facing the board) | `center` `board` (teacher at the board) `talkL` `talkR` `window` `door` |
| `office` | small modern office: two desks with laptops facing the room, window wall with the city, shelf, dispenser | `day` `night` | `deskA` `deskB` (behind the desks, facing the cameras) | `center` `talkL` `talkR` `window` `dispenser` `door` |
| `cafe` | cosy café: counter with espresso machine and chalk menu, pendant lamps, small tables, street window | `day` `night` | `tableL` `tableR` (across one table, face to face) `window` (window table) `bar` (stool, back to camera) | `center` `counter` (back to camera) `talkL` `talkR` `window` `door` |
| `livingroom` | family living room: sofa, coffee table, TV cabinet, armchair, family photos, window, front door | `day` `night` | `sofaL` `sofaR` (side by side) `armchair` | `center` `talkL` `talkR` `window` `door` (back to camera) `tv` |

- `start.<id>` takes a seat or mark name from the table (`"start": { "naya": "tableL", "bima": "tableR" }`),
  or `sit` / `stand` (then the first seats / `talkL`+`talkR` / `center` are used), `walk` (campus), `lie` /
  `sitBed` (bedroom).
- Two people who talk: put them on two seats of one table / sofa / bench, or on `talkL` + `talkR`. Seats far
  apart (sofa + armchair) work, but the opening wide may show one of them from behind.
- Marks marked "back to camera" suit 1–2 beats (ordering at the counter, opening the front door), not a
  whole scene.
- Night in a room: the lamps are on and the windows show the night outside; day: daylight through the
  windows. Office and café lamps glow by day too.
- Ambience: campus = outdoor air, chatter, birds; bedroom / living room = room tone (crickets at night,
  birds by day); classroom = room tone + distant voices; office = hum + keyboards; café = chatter, cups,
  the espresso machine. Footsteps follow the floor.

### Choosing (the place the VO names decides)
| The VO happens… | place |
|---|---|
| on a campus walkway / university grounds (walking, meeting or avoiding someone there) | `campus` |
| in a small bedroom with a bed and a study desk (night thoughts, sleep, phone in bed) | `bedroom` |
| in a classroom with school desks and a board (lessons, exams, a teacher) | `classroom` |
| in a small two-desk office (a boss, deadlines, a job interview, HR) | `office` |
| in a café (hanging out, a date, "nongkrong", ordering) | `cafe` |
| in a family living room (parents, guests, TV, a parcel at the door) | `livingroom` |
| anywhere else — a kos room, a kitchen, a dining room, a hospital ward, a big open office, a street, a market, an alley, a school yard, a house yard, a beach, a harbour — or a room / street that must look its own way | `"env": "set"` (the set builder) |
A VO that moves between situations ("di rumah, sekolah, kantor…", a montage of examples) → one scene per
situation, each in its own place (built or ready).

### Adding a permanent ready environment (developer task — only on request)
A place for one film is never this: it is built per video with the set builder. This is only for a buyer who
explicitly asks for a new permanent ready place in the kit **and** agrees it is extra development work. Do it in
the buyer's project (never in the installed skill).
- **A room** (most new places): one more `RoomLayout` in `src/kits/characterflow/env/room.data.ts` — the room
  box, windows / door, furniture pieces (`desk`, `schoolDesk`, `chair`, `stool`, `sofa`, `armchair`,
  `coffeeTable`, `cafeTable`, `counter`, `shelf`, `board`, `tv`, `plant`, `rug`, `frame`, `clock`,
  `dispenser`, `cabinet`, `lamp`) and named marks; a piece with `seat` / `seats` becomes a seat. Add its id
  to `EnvId`, `ROOM_NAMES`, `ROOM_TIMES` and `ENVS` in `env/registry.ts`. Nothing else changes.
- **An outdoor or special set**: `<name>.data.ts` + `<Name>.tsx` geometry + an `EnvData` entry in
  `env/registry.ts` (bounds, blockers, viewSide, path, marks, seats, ambience, times, light, grade) + the
  component in `env/components.tsx`.
- Test with a short story using every mark and seat, check stills from all shots, then a final render.

## Action library

Every action works for every look (one shared rig: planted-foot walking with leg IK, arm IK, 5 performance channels — body, left arm, right arm, face, gaze — with blinks, breathing and eye darts on top). An action lasts until the same person's next beat; arm actions release the arm by themselves after a moment.

### Blocking — moves people

| Action | What happens | Needs |
|---|---|---|
| `walk` | walks along the path (natural speed, real footsteps); a later `walk` resumes speed after a slow-down | campus or a built outdoor set, person **starts** walking (first beat of the scene or `start: walk`) |
| `stop` | slows and stops; stands there afterwards (can still turn, act) | a walker |
| `pass` | both walk toward each other and pass at this word (whoosh), then stop a little later | campus or a built outdoor set, 2 people |
| `meet` | both walk toward each other and stop face to face at this word | campus or a built outdoor set, 2 people |
| `turn` | turns around 180° in place (feet re-plant) | standing |
| `sitDown` / `standUp` | sits on / stands up from the seat (bench, desk chair, school desk, café chair, sofa, armchair — the `start` seat, else the first seat) | person starts on a seat, `sit` or `stand` (not a walker) |
| `lieDown` / `sitUp` | lies down / sits up in bed | bedroom or a built room with a `kasur`, start `lie` or `sitBed` |

Standing people who `wave`/`smile`/`talk`/`explain`/`point`/`highFive`/`laugh`/`happy`/`nod`/`shrug`/`proud` at someone behind them turn toward them first (automatic). While walking, acting actions play on top of the walk and slow it down where reading would be unclear (`think`, `phone`, `confused`, `notice`, …).

### Acting — plays on top of the body

| Action | What you see | Default shot | Sound |
|---|---|---|---|
| `idle` | settles, looks at target/ahead | medium | — |
| `talk` | conversational right-hand gestures | medium | — |
| `explain` | bigger explaining gestures | explain | pop |
| `point` | points at target (or forward) | explain | pop |
| `think` | hand to chin, eyes up; good with a `thought` | think (headroom) | bubble pop (with a thought) |
| `confused` | scratches head, "?" bubble | think | squeak |
| `happy` | bounce + big smile | reaction | sparkle |
| `laugh` | laughing shake | medium | sparkle |
| `sad` | slumps, looks down | close-up | — |
| `embarrassed` / `shy` | hand to neck, eyes away, blush | reaction / close-up | squeak |
| `surprised` | recoil, "!" bubble | reaction | boing |
| `wave` | waves at target | medium | high pop |
| `facepalm` | hand on face, slump | close-up | slap |
| `notice` | head snaps to target | over-the-shoulder | ding |
| `eyeContact` | both look at each other (2 people) | split close-ups | ding |
| `phone` | takes the phone out, reads/scrolls; puts it away when the hand is needed | medium | whoosh |
| `bag` | swings the bag to the front, opens it, rummages | medium | whoosh + zip |
| `lookBack` | looks back over the shoulder | close-up | pop |
| `highFive` | both high-five (2 people, near each other) | two-shot | clap + sparkle |
| `nod` / `shake` | nods yes / shakes no | close-up | — |
| `shrug` | palms-up shrug | medium | squeak |
| `overwhelmed` | head in hands, trembling, fast breath | medium | heartbeat |
| `calm` | hand on chest, long exhale | medium | breath |
| `smile` | warm smile at target | close-up | sparkle |
| `proud` | hands on hips | medium-wide | — |
| `lampOff` / `lampOn` | reaches to the bedside lamp, light changes | — | click |

While the phone is in hand, `think`/`confused`/`embarrassed`/`shy`/`calm` keep it (face and bubble only) instead of putting it away.

**Lying in bed:** acting is face, gaze and thought bubble only (arm/body gestures are for sitting or standing); `lampOff`/`lampOn` work lying down. `phone`/`bag` need `sitUp` first (the director stops with that message). For gestures in bed, `sitUp` first — sitting in bed allows all acting actions.

### Expressions
Each action brings its expression; override with `"face"`: `neutral content happy sleepy asleep asleepSmile startled alert thinking worried anxious overwhelmed dread exhale calm focused relieved embarrassed angry laughing sad talk confused surprised shy proud`.

### Not in this version — and how the sentence is still shown
These are limits of the rig and the director (no place or object you build changes them): running, jumping,
dancing, carrying / handing objects other than phone and bag, eating / drinking, writing (a notebook and a pen
exist only as unused parts, not in the director), hugging, fighting, lip-sync to the VO, walking on paths other
than the main straight one, more than 2 people in one place, vehicles, animals, crowds.

The VO sentence stays in the film; show it the closest honest way and tell the buyer in one line what stands in
and why (never drop the sentence, never rewrite the story around it):

| The VO says… | Staging that exists |
|---|---|
| eating / drinking | both seated at a built room's `meja-makan` (plates and mugs stand on it) or, when the VO is in a café, its `tableL` + `tableR` (cups on it); act it with `talk`, `nod`, `happy`, `laugh` — nobody lifts food to the mouth |
| writing / studying / working on a laptop | seated at a `meja` / `meja-kerja` (books, laptop, monitor or mug on it), `think` + `"face": "focused"`; the hand does not write |
| holding / giving another object (a letter, a gift, money) | the two at `<desk>-seberang` or `talkL` + `talkR`, `point` / `explain` toward the other, the object named in a `thought` text or a `cards` line; a still stand-in of it only where the builder has one (Props below) |
| running / chasing / being late | `walk` from the start of the scene, then cut: a new scene with the person already there (`surprised`, `overwhelmed`), a `cards` line for the time jump |
| hugging / fighting | `meet` or `talkL` + `talkR` with `happy` + `smile` (a hug), `shake` + `point` with `"face": "angry"` (a quarrel); no body contact beyond `highFive` |
| a vehicle, an animal, a crowd | off screen: the person `notice`s / `lookBack`s / is `surprised`, a `thought` text names it; the place is the roadside, the yard or the square where it would be |
| a third person in the same place | up to 4 people in the story, 2 per scene: cut to a new scene of the same place (a named `set`) with the other pair |

When the story depends on such an action throughout (a chase, a dance, a football match), say so before
rendering and offer the style that does it properly, if one does.

## Characters

One procedural rig (stylized, soft-plastic 3D look) shared by all looks: big expressive eyes with
lids/brows, blinks, eye darts, blush, mouth shapes; planted-foot walking with leg IK; arm IK for props
and gestures; breathing and weight shifts. All actions work for all looks.

| `look` | Who | Good as |
|---|---|---|
| `raka` | young man, swept dark hair, yellow T-shirt, blue jeans (socks indoors) | main "kamu/aku" (male) |
| `naya` | young woman, hair in a bun, coral hoodie, cream trousers | main "kamu/aku" (female) |
| `bima` | tall young man, curly hair, round glasses, sage hoodie, khakis | friend / the other person |
| `dimas` | young man, short crop, blue shirt, dark trousers | friend / classmate |
| `boss` | older man, grey hair, glasses, white shirt with dark-red tie | boss, lecturer, parent figure |
| `sari` | young woman in a hijab (pink), white tunic, long blue skirt | main "kamu/aku" (female, hijab), friend, colleague |
| `dinda` | young woman, shoulder-length hair, light-blue tee, jeans | main "kamu/aku" (female), friend, crush |
| `ibu` | mother in a green hijab, terracotta tunic, long skirt | mother, aunt, neighbour, teacher |
| `ayah` | father: greying hair, moustache, glasses, brown shirt | father, uncle, teacher, older colleague |
| `adit` | teenager / school student: white school shirt, grey trousers | pupil, younger sibling, junior |

Two people in one story should be two different looks.

### Outfit — the same look in other clothes / colours
`"outfit"` in the cast entry changes any of: `top` (colour), `topKind` (`tee` `shirt` `hoodie`), `sleeve`
(`short` `long`), `bottom` (colour), `bottomKind` (`pants` `shorts` `skirt`), `hair` (colour), `hairStyle`
(`swoop` `crop` `bun` `curly` `long` `hijab`), `scarf` (hijab colour), `glasses` (true / false), `skin`,
`shoes` (colour). Colours as `"#rrggbb"`. Examples:
```json
{ "id": "naya", "look": "naya", "outfit": { "hairStyle": "hijab", "scarf": "#3d5a80" } }
{ "id": "boss", "look": "boss", "outfit": { "top": "#2b3a55", "topKind": "shirt" } }
```
Use it to fit the story (school uniform, office shirt, a hijab) or to tell two people apart — not to
recreate a real person.

### Props
`prop` in the cast: `phone` (taken out of the pocket for `phone`, held in the right hand, screen lit),
`bag` (sling bag across the body, swung to the front and opened for `bag`), `both`. These two are the only
objects a hand can hold (an engine limit: each has its own grip and arm motion).

**Another object the VO names** is a still piece of the place, built with the set builder — never left out:
- **In a room** (`"layout": "ruangan"`): the `furniture` kinds — `meja` / `meja-kerja` (the seed puts a laptop,
  books, a mug or a monitor on it), `meja-makan` (plates and mugs), `sofa`, `kasur`, `tv`, `lemari`, `rak`,
  `kulkas`, `kompor`, `papan-tulis`, `tanaman`, `kipas`, `kursi`, `meja-sekolah`. A room takes no `dress`.
- **Outdoors**: `"dress": [{ "kind": "<name>", "n": 1–12, "near": "<place>" }]` in the `set` scatters it 1.2–3 m
  from that place (off the marks and the walk line), drawn as a soft-plastic stand-in: a pot plant (`pot`,
  `tanaman`), a barrel / bucket (`ember`, `barrel`), anything else a crate (`kardus` = a cardboard box). Plus
  the things the layout brings: a bench, a fence and a clothesline (`halaman`), a flagpole (`lapangan` with a
  `sekolah` / `kantor` hero), a pier and boats (`tepi-air`), trees / palms / banana plants / bamboo / flowers
  (`nature`).
- **An outdoor object that has to read as itself** (a cart, a mailbox, a well): add one branch for its `kind`
  to the `dress` part of `Item` in the project's `src/setb/SetScene.tsx` — a few primitives in the theme's paint
  wrapped in `<Solid>` like the crate next to it — then place it with `dress` and check it in the `--stills` sheet. It stands
  still; nobody picks it up. Taller than ~1 m: add its height, `"h": 2.2` (metres), to the `dress` entry — the cameras then keep
  out of it and, on a street / square / yard, it stands on the far side of the walk line instead of in front of the lens.
  It lands 1.2–3 m round `near` (a `dress` object on the walk line steps aside, it never vanishes): to have it in the
  picture, start the person at that same spot (`pinggir-kiri/kanan`, `<building>-samping`) and force `"shot": "wide"` on
  the beat that names it.
- **Not possible as an object** (in a hand, moving, or a new shape inside a room): name it in a `thought` text
  or icon, a `cards` line or the campus / outdoor `board`, act the sentence around it, and say so in one line.

### Expressions (for `"face"` overrides)
`neutral content happy sleepy asleep asleepSmile startled alert thinking worried anxious overwhelmed
dread exhale calm focused relieved embarrassed angry laughing sad talk confused surprised shy proud`

### Character proof sheet
The `CharacterFlowLook` composition renders every look, expression and gesture card:
`node scripts/stills.mjs out/look 0,6,12,18,24 CharacterFlowLook`.

### Not available
Custom faces/likenesses of real people, new body types or garments beyond the list above (dresses, jackets,
uniform badges), mouth lip-sync to the VO, hair/cloth simulation beyond the blanket (a hijab and long hair
move with the head, not by themselves).

## Camera shot library (automatic)

Shots are chosen per beat from what the beat needs; you normally never pick one. Every camera is
kept on the open side of the set, inside its bounds, never inside a tree/furniture, and slides
forward past anything that would block the subject. The side of the action line is decided once per
shot, so a camera never flips mid-shot. All shots frame for a 9:16 portrait picture; with `--wide` the same shot names frame for 16:9 (vertical sizes kept, close-ups a little looser, wides closer, two-shots across the width, looking room for one person).

| Shot | Frames | Chosen for |
|---|---|---|
| `establish` | high wide crane-down onto the place | the opening on campus |
| `wide` | whole body + surroundings | the opening in the bedroom; bed actions |
| `track` | walking person, moving with them | `walk` |
| `mediumWide` | knees up, room for arms | `proud`, `stop`, `point` alt, `sitDown`/`standUp` alt |
| `medium` | waist up | talk, laugh, wave, phone, bag, shrug, overwhelmed, calm |
| `explain` | waist up from a wider angle so the arm reads | explain, point |
| `closeUp` | face and shoulders | sad, facepalm, lookBack, nod, shake, smile, shy |
| `reaction` | close-up with a slow push-in | happy, surprised, embarrassed |
| `think` | chest up with headroom for the bubble | think, confused, any beat with a big thought |
| `sitStand` | full body from the side | sitDown, standUp (never merged away) |
| `turn` | orbits slightly while someone turns | turn |
| `ots` | over the shoulder of the noticer toward the other | notice (2 people) |
| `pathDown` | down the path from behind one toward the other far away | notice at distance, walking toward each other |
| `twoShot` | both people side-on | pass, meet, highFive, both acting at once |
| `boardWide` | the people + the pop-up sign | while a `board` is up |
| `bedWide` | from the foot of the bed, high: the whole person in bed | lying, `sitUp`, `lieDown`, lamp (camera does not swing while they move) |
| `bedClose` | face and shoulders from above the foot of the bed | lying + close actions (sad, smile, …) |
| `bedThink` | from the side of the bed with headroom for the bubble | lying + `think`/`confused`/any thought |

### Rules the director applies
0. Someone lying in bed is always framed with the bed shots (the head's facing is meaningless while lying).
1. Both people act at the same moment → `twoShot` (or split close-ups for `eyeContact`).
2. The same framing twice in a row → the action's alternative framing (variety).
3. A `pass` is shown from 1.4 s before it happens.
4. A beat longer than ~4.5 s gets a second angle.
5. Shots shorter than 1 s are merged into the previous one (close-ups and sit/stand excepted).
6. With two people, a one-person shot swings around its subject (up to 60°) when the other person would block the lens or the gesture.
7. Captions move to the top when a face would sit under them.

### Overriding
`"shot": "closeUp"` on a beat forces that framing for the beat. Use it only to fix what you saw in
the stills (e.g. an arm action cropped in a close-up → `"shot": "medium"`; a small sitting person →
`"shot": "medium"`). Shot names: `establish wide closeUp medium mediumWide twoShot ots track pathDown reaction explain think sitStand turn boardWide bedWide bedClose bedThink`.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠