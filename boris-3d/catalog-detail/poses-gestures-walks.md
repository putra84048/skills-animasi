# Catalog detail — Poses, gestures, walks

Pose names, gesture timing table and walk styles. Open when timing a gesture or choosing a walk style.

Dumped from the engine registries on 2026-10-23; this detail was split out of the catalog index. When this detail and the engine disagree, the engine wins.

---

## 3. Poses (`a.pose(name)`, `S.char(id, { pose })`) and gestures (`a.gesture(name)`)

Standing poses: `stand` (arms hanging), `armsCrossed`, `handsOnHips`, `thinking` (hand on the chin), `handsOnHead`
(panic), `cheer` (V), `armsUp` (surrender), `shrug`, `cower`, `facepalm`, `point`, `present` (open hand to the side),
`explain` (one hand, palm up), `fidget` (hands together, nervous), `handsBack`, `pockets`, `wave`, `fist` (one fist
raised), `bow`, `stretch`.
Seated poses (`posture` of `sit`): `upright` (hands on the thighs), `slumped`, `leanTable` (forearms on the table),
`headInHands`, `typing`, `eating`, `phoneLap`.

| gesture | in / hold / out (frames) | what |
|---|---|---|
| `wave` | 5 / 24 / 5 | arm up, forearm swings every 2-3 frames |
| `point` | 5 / 28 / 5 | accelerating in, hard stop, slow creep (`a.point(target)` aims it) |
| `reach` | 4 / 24 / 4 | toward someone, stops 0.3 heads short |
| `shrug` | 5 / 16 / 6 | |
| `crossArms` | 8 / 48 / 6 | |
| `thinking` (= `chin`) | 6 / 40 / 6 | hand to the chin |
| `facepalm` | 4 / 24 / 6 | |
| `handsOnHead` | 2 / 18 / 7 | snaps on in 2 frames, no in-betweens |
| `fistPump` | 3 / 14 / 5 | fist down 3 f, punch up 3 f |
| `cheer` | 6 / 28 / 5 | both arms up in a V, no anticipation |
| `celebrate` | 6 / 36 / 5 | arms up and bouncing |
| `clap` | 4 / 30 / 4 | one clap every 3 frames |
| `cower` | 4 / 30 / 8 | |
| `handsOnHips` | 6 / 40 / 6 | |
| `fidget` | 5 / 48 / 5 | hands rubbing (loop 12 f) |
| `talk` (= `explain`) | 5 / 20 / 5 | talking hand with small beats (loop 14 f) |
| `present` | 6 / 30 / 6 | open-hand presenting |
| `armsUp` | 3 / 30 / 6 | hands up |
| `stretch` | 10 / 20 / 8 | |
| `bow` | 8 / 10 / 8 | |
| `laugh` | 3 / 36 / 6 | snap forward 3 f, then a 6-frame bob (+ face `happy`) |
| `headScratch` | 6 / 30 / 6 | scratch the head (loop 5 f) |
| `fist` | 5 / 40 / 5 | one fist raised and held |

`hold` in the options is SECONDS (`{ hold: 1.2 }`), `until` an end time; `side: 'L' | 'R'` for one-handed ones.

### Walks (`a.walk(to, at, { style })`)

| style | frames a step | what |
|---|---|---|
| `normal` | 8.7 | everyday walk, arms +-12 deg (the default) |
| `medium` | 7.5 | a bit quicker |
| `brisk` | 5 | quick purposeful walk, arms +35 / -23 |
| `slow` | 10 | slow, head a little down |
| `tired` | 8.7 | heavy, head down |
| `sad` | 10 | sad shuffle, head down |
| `sneak` | 9 | tiptoe, knees bent, arms up (not in the references) |
| `kid` | 5.8 | child walk (the default for kids) |
| `elderly` | 10 | bent forward (not in the references) |
| `jog` | 4.5 | |
| `run` | 3.5 | adult run, lean 15-20 deg, elbows 90 pumping |
| `kidRun` | 4.2 | child run, very bouncy |

