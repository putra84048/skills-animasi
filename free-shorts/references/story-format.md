# story.json format

One file per Short: `projects/<name>/story.json`. Copy `examples/golf/story.json` and change it. World units are pixels of a 1080x1920 frame at zoom 1; the ground is at y = 1500 (bigger y = lower); x can go far past 1080 for things that fly or walk away.

## Top level
| Field | Meaning |
|---|---|
| `title`, `slug` | Name; `slug` names the MP4 |
| `voice` | Voice file in the project folder (wav or mp3) |
| `sentences` | The approved narration, one sentence per item, word for word as voiced |
| `facts` | `{"true": …, "invented": …}` — what is real and what was made up |
| `cast` | Characters by id: `{"hero": {"outfit": {...}, "fill": "#f3f3f3", "shade": "#bdbcb9", "D": 76}}`. `D` = head size in px (76 adult, 60 child) |
| `music` | `"bright"` (default), `"tense"` or `"none"`; `musicVolume` 0-1 (default 0.4, about 10 dB under the voice) |
| `captions` | `false` to turn captions off |
| `tail` | Seconds of picture after the voice ends (default 0.5) |
| `shots` | The shots, in order |

## A shot
```json
{"id": "s04", "say": [3], "scene": {"preset": "golf"},
 "camera": {"start": {"x": 430, "y": 1250, "zoom": 1.45}, "moves": [...]},
 "actors": [{"id": "champ", "x": 520, "hold": "club", "acts": [...]}],
 "props": [{"id": "ball", "kind": "golfball", "x": 640, "y": 1478, "moves": [...]}],
 "sfx": [{"at": "swings+0.6", "name": "whoosh"}],
 "captionPos": "top"}
```
- `say`: the sentence numbers (from 0) this shot shows, usually one. Every sentence must be in exactly one shot, in order. The shot lasts exactly as long as its sentences in the voice.
- **Times** (`at`, `until`, `appear`): a number of seconds from the shot start, or a spoken word in this shot: `"crack"`, `"crack+0.2"`, `"ball#2"` (second time "ball" is said), `"start"`, `"end-0.5"`.

## Sets: `scene`
`preset`: golf, farm, city, lab, stage. Add scenery with `items` (drawn behind everyone): `sun {x,y}`, `cloud {x,y,s,speed}`, `hill {x,w,h,color}`, `tree {x,s}`, `building {x,w,h,color}`, `clubhouse {x,w,h}`, `barn {x,w,h}`, `fence {x0,x1}`, `bunker {x,w}`, `table {x,w}`, `rails`, `spot {x}`. Override `sky: [top, bottom]`, `ground`, `ground2`, `stripes`; move the floor line with `floorY` (default 1500). `replaceItems: true` drops the preset's scenery.

## Actors
`{"id", "x", "face": 1 (right) | -1 (left), "pose", "hold", "outfit", "acts": [...]}` — `id` picks the cast entry; shot fields override it.

**Poses:** stand, walk-a, walk-b, point, arms-crossed, laugh-a, laugh-b, crouch, hammer-up, hammer-down, address, swing-back, swing-through, cheer, slump, think, shock, proud, trip, fallen, kneel, kneel-up, sit-floor, paint, wave, hold. Walking is automatic while an actor moves.

**acts** (each has `at`):
- `{"at": "laughs", "pose": "point", "dur": 0.3}` — blend to a pose over `dur` seconds.
- `{"at": "laughs", "cycle": ["laugh-a", "laugh-b"], "every": 0.22, "until": "bets"}` — repeat poses.
- `{"at": "steps", "to": 450, "dur": 1.2}` — walk to x (`"walk": false` to slide).
- `{"at": "jumps", "lift": 120, "dur": 0.5}` hop; `{"at": "hit", "shake": 6, "dur": 0.4}` wobble; `{"at": "turns", "face": -1}`.
- `{"at": "grabs", "hold": "hammer"}` / `"hold": null` — change what's in the hand.
- add `"sfx": "thud"` to any act, and `"on": "<word>"` if it illustrates that word.

**hold:** `club`, `hammer`, `brush` (`color`), `sign` (`{"kind": "sign", "text": "POTATO?", "w": 3.2}`), `bucket`, `trophy`, `phone`, `cup`.

**outfit:** `hat`: tophat, cap, bowler, hardhat, crown (+ `hatColor`); `torso`: waistcoat, labcoat, shirt (+ `torsoColor`); `tie`: "red" or "bow" (+ `tieColor`).

## Props
`{"id", "kind", "x", "y", "size", "front": true (in front of actors), "appear": "<time>", "startAt": "champ.hand", "moves": [...], "trail": {"from": "<time>"}}`
- kinds: `golfball {dents}`, `trophy`, `flag {text}`, `marker {text}`, `sign {text,w,h,color}`, `text {text,fontSize,color}`, `tee`, `bucket {paint}`, `box {w,h,color,text}`, `cow {stripes,face}`, `flies {count,radius}`, `pow`, `rock`, `coin`, `airflow {r,hug}` (air streaming past a ball: `hug: true` clings, `false` peels off with a big wake).
- moves: `{"at", "to": [x, y], "dur", "arc": 600 (height of a throw/flight), "spin": 360, "sfx": "hit", "on": "<word>"}`, `{"at", "scale": 1.3, "dur"}`, `{"at", "hide": true}`.

## Camera
`start`: `{"x", "y", "zoom"}` (default 540, 1250, 1.45 = two people waist-up-ish) or `{"on": "hero.head", "zoom": 2}`.
`moves` (in order, each from where the last left off):
- `{"type": "push", "at", "dur", "on": "hero.head", "zoom": 2.2, "dy": 120, "slow": true}` — push in (or out, with a smaller zoom).
- `{"type": "pan", "at", "dur", "x": 900, "y": 1250}`.
- `{"type": "follow", "at", "dur", "on": "ball", "dy": -150, "zoom": 1.1}` — track a moving actor or prop.
- `{"type": "shake", "at", "dur": 0.4, "amount": 14}`.
Targets: `<actorId>`, `<actorId>.head`, `.hand`, `.feet`, `<propId>`, or `[x, y]`. `dx`/`dy` offset the framing (positive `dy` puts the target higher on screen).

## Sound effects
`whoosh, thud, hit, tock, ding, pop, tap, clank, boing, cheer, buzz` — all synthesised in code, no files, no licences.

## Directing table: one sentence → the edit
| The user says | Change in that shot |
|---|---|
| "put him in an 1800s top hat and waistcoat" | actor `"outfit": {"hat": "tophat", "torso": "waistcoat"}` |
| "follow the ball, then a slow push on his face" | `camera.moves`: `follow` on the ball from launch, then `push` `"on": "<him>.head", "slow": true, "zoom": 2.2`, dur ≥ 1.2 s |
| "he trips on the first step, then gets up proud" | `acts`: short walk, `trip` (0.15 s, sfx thud), `fallen`, `kneel-up`, `stand`, `proud` with `neck` up |
| "make the champion laugh harder" | `cycle` laugh-a/laugh-b with a smaller `every` (0.16) and a `shake` |
| "zoom out at the end" | `push` with `zoom` 1.0 at `"end-1.2"` |
| "give the farmer a red cap everywhere" | `cast.farmer.outfit` (every shot with him re-renders: say so) |
