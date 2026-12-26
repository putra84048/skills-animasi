# Motion: 2D effects on stills (no AI video)

Every movement in the style is cheap 2D code on still pictures: a pose swapped, a cut-out rocked, a region stretched, a hand slid in, a sprite thrown. **No image-to-video clips.** AI video makes new pixels; this style only moves, stretches or swaps existing ones. Measured on 6 Voggle Shorts (Julius, Mike, Horse, Mincemeat, Spy, Ship); the numbers live in `src/motion.js`.

Each effect lasts 0.2–1.2 s, starts on a spoken word, and is eased. Almost every shot has one.

## You don't place most of it: the auto-director does
`tools/direct.mjs` reads each shot's words and adds the effects the plan leaves out. Its rules are general (any story), and it never overrides what you wrote. What it added, shot by shot, is in `out/DIRECTOR.md`. The rates against Voggle are in `out/EFFECTS.md`; anything out of range is a WARN in `out/CHECKS.md`.

| Rule | Cue (word families, prefixes) | What it adds |
|---|---|---|
| T1 pose swap | a word that one of the character's poses is tagged for (see `cast`) | a hard swap to that pose, half of them behind a 2-frame smear |
| T1 face swap | stressed words: numbers, names, long and slowly spoken words; strong words first (crash, no, laugh, dying, ordered) | new eyes; a drawn mouth comes with every other strong face |
| T2 wobble | impact → settle + dust + whole-frame jolt; negation → head shake; laugh → laugh pulses; fear → panic jitter; dance → rock or hop; music → foot rock | one preset per shot, on the main figure |
| T3 fake walk | walked, went, stepped, sent, away… | scale 1.1 toward the camera with a step bob (0.84 s), or 0.62 away (1.2 s) |
| T4 stretch | a full scene with dancing, music, a crowd or an impact | whole-picture sway + leg-region stretch pulses every 0.42 s |
| T5 loop | dancing, music or work, when the cut-out has a second drawing (`loops`) | two-drawing flipbook every 0.15–0.2 s |
| T7 prop layer | a word listed for a `prop` or `drop` sprite | a hand or prop slides in (0.4 s, rotation settle, motion blur) or drops in with dust |
| T9 sprites | a word listed for a sprite | rain, burst, toss (coins spin), puff, fall or bloom |
| T10 graphics | a map picture / a document picture (`kinds`) | pins pop and a route line draws / one word handwritten with a pen |
| T11 light | night, dark → dim; died, death → grade ramp to grey; heat, sun, fire → glow pulse | one per shot |
| T12 group flap | a crowd or band picture with talk, music or crowd words | one mouth swap per word (~4/s), at most once in 30 s |
| Foreground | a set with people, every ~24 s | the story's foreground cut-out in a bottom corner, pushed 2 %/s faster, soft focus |
| Fallback | a shot with nothing yet | a pose swap if a tagged word fits, else a face swap, a mouth, an idle wobble or a loop (rotated so no rate overshoots); an empty set gets a light pulse |

**Rate limits** (`GAP` in `tools/direct.mjs`, seconds of the whole Short): changes 4.7 s apart (strong words 2.4), wobbles 12.5 (strong 3.2), the same preset 12, loops and scene stretches 10, foreground 24. With these, the Dancing Plague test lands inside every Voggle range. Change `GAP`, not the rules, if a story runs hot or cold.

**Negation:** a word right after "not, no, wasn't, didn't, nobody…" loses its happy, dance, move and impact families ("she wasn't smiling" gets no laugh mouth; "didn't stop" doesn't kneel). **Gloomy shots** (death, fear, impact, a negation, or a grey, red, cold or night grade) take their face changes from worried, surprised, sceptical, side-eye and shocked.

## What the story must declare: `short.json` → `motion`
```json
"motion": {
  "cast": {"doctor": {"doctor_stand": [], "doctor_point": ["talk", "ruled"], "doctor_shrug": ["obvious", "neg"]}},
  "loops": {"drummer": "drummer_b", "dancer_m": "dancer_m_b"},
  "sprites": {
    "dust_puff": {"dust": true},
    "coin_single": {"words": ["paid", "money"], "mode": "rain", "coin": true, "count": 12, "size": 120},
    "hand_point": {"words": ["told", "ordered"], "mode": "prop", "from": "left", "x": 230, "y": 860, "h": 560, "bob": "press"},
    "plank": {"words": ["stages"], "mode": "drop", "x": 560, "y": 1700, "h": 230}
  },
  "kinds": {"map": {"kind": "map", "pins": [[705, 750], [270, 480]]}, "chronicle": {"kind": "doc", "at": [150, 1330], "size": 110}},
  "pen": "hand_quill",
  "fg": "fg_shoulder"
}
```
- `cast`: each character's poses (image keys), each tagged with word families (`dance`, `talk`, `order`, `neg`, `think`, `impact`, `death`, `music`, `move`, `money`, `heat`, `fear`, `shock`, `laugh`…) or word stems (`"shoes"`, `"halls"`). **A pose is only swapped in on a word it is tagged for.** A pose whose tags already fit the shot's words stays.
- `loops`: the second drawing of a cut-out (other leg up, drumstick raised, bow at the other end).
- `sprites`: `mode` is `rain`, `burst`, `toss` (`from`, `to`, `arc`), `puff`, `fall`, `bloom`, `prop` (a layer slides in from `from`) or `drop`. `dust: true` marks the dust puff used on impacts and drops. Positions are in frame px.
- `kinds`: which pictures are maps (pin positions) or documents (where the writing goes; `text: {"s35": "1518"}` overrides the word).

## Writing effects by hand
Everything the director does can be written in a shot (see `plan-format.md`: `wobble`, `walk`, `stretch`, `loop`, `swap` with `smear`, `mouths`, `exit`, `enter: "pop"`, `fx`, `gfx`, `light`, `jolt`, `setSwap`). Hand-written effects count towards the rates. Set `"direct": false` in `short.json` to switch the director off.

## Overdone in our first test (now limits)
- Punch-ins at most 2–4 a minute (we had 11.6). Keep them for numbers and the punchline.
- No white flashes (`join: "flash"` becomes a smear jolt unless `"allowFlash": true`).
- Shakes only as an impact, at most 0.7 a minute. The director uses a settle + jolt instead.
- Idle blinks every 4–6 s (we had 50 a minute); expressions change on words instead.
- No one-way glides of whole characters: a body moves by wobble, walk, swap or loop.
- Camera push 1.7 %/s by default (Voggle 1.1–2.1).

## Rules from the session-4 review (23 Nov 2026, Dancing Plague)
- **Props rest on something.** A drop lands on the floor (the main figure's feet line); a slide-in prop comes up from the frame bottom, as if held by someone off frame. Only a hand prop (`"hand": true` in `motion.sprites`) may hang in the air, because the hand holds it. A cross and a decree stopped in mid-air before this rule.
- **The foreground cut-out never hides the action.** No foreground on a shot where a figure swaps, moves, walks, exits, enters, loops or falls; only on sets listed in `motion.fgSets` (outdoor sets that suit the cut-out: no street peasant in a study); never twice running on the same set.
- **One leaver per shot.** The director adds no walk-away when the plan already has a layer exiting; otherwise the key noun can land on an empty street.
- **A toss is sized to the figure** (at least 11 % of its height) and lands at its feet unless the story gives `to`.
