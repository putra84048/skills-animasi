# Engine API — Camera framing and kinds detail

Detail for `engine_api.md` §9. Open with `muse.read` when choosing a framing or camera kind.

Framings (`frame`): the head's size is measured against the frame WIDTH in 9:16, and the head centre always lands above the caption band:

| frame | ecu | cu | mcu | ms | mws | ws | ews | aerial |
|---|---|---|---|---|---|---|---|---|
| head width / frame width | 128 % | 57 % | 40 % | 27 % | 19 % | 11 % | 4 % | 1.7 % |
| head centre (from the top) | 44 % | 40 % | 36 % | 32 % | 33 % | 40 % | 46 % | 50 % |
| default height angle | 6° | 6° | 6° | 6° | 6° | 6° | 18° | 70° |

- An object subject (`on: prop`): the frame width = 0.45 / 0.85 / 1.2 / 1.7 / 2.4 / 4.2 / 11 / 26 x the object's size for ecu ... aerial, centred at 45 %. A point subject (`on: [x, y, z]`): a 0.6 m object at that point. A number (`frame: 3.4`): the frame is that many metres tall at the subject (actors' heads at 38 %, objects centred).

| kind | what (defaults) |
|---|---|
| `creep` | the default: framing `frame` ('ms'), creeping in ~6 %/s after a 0.4 s ease-in |
| `static` | no creep, no follow (a deliberate still: ≤ 2 per short, each < 1 s) |
| `push` | log-zoom from `from` ('ms') to `to` ('cu'), `at` (S.t0), `dur` (to the shot end), `ease` ('inOutSine') |
| `move` | like push (to 'ws' by default), with the creep on top: a reframe in any direction |
| `reveal` (= `pull`) | the pull-out: `from` → `to` ('ws'), `at`, `dur 1.6`, ease-in for a few frames then a long settle, a slight tilt up (`tilt`) |
| `pan` | re-aim from `on` to `toward` (an actor / object / point) in 18 frames cubic-out at `at` (S.t0 + 0.4), `frame2` |
| `orbit` | `deg 30` around the subject over `dur` (the shot) from `at`, ease inOutSine |
| `crane` | rise from `height` to `height2` (40) over `dur`, `frame2` |
| `track` | alongside a walker, re-solved every frame: absolute `yaw` 90 (the camera on +x: for a walker moving along z; `yaw: 0` for one moving along x) |
| `follow` | keep a moving thing in frame, the look-at lagging `lag .12` s (`mix .85`) |
| `keys` | `keys: [{ t, p: [x,y,z], l: [x,y,z], fov, roll }]` (absolute times), `ease 'inOutCubic'`, `focus` |
| `fly` | `path: [[x,y,z], ...]` (camera), `look: [[x,y,z], ...]` (or one point), `from` / `to` (times: the shot), `ease 'inOutSine'`, `fov`, `focus` (fly-throughs, aerial sweeps) |



## Camera options (full list)

- Options on every kind (except keys / fly): `on`, `frame` (the start framing; push / move also `from`), `to` (end framing), `side` (degrees around the subject from its facing; + = toward its left), `yaw` (absolute degrees: 0 = the camera at +z looking toward -z), `height` (degrees above), `zoom` (x the distance), `place: [x, y]` (move the subject in the frame, -1..1: `[0, .15]` raises it), `offset: [x, y, z]` (metres added to the look-at), `fov` (34 for ecu / cu, else 40; 60 for corridors and arrivals, 22 for a tele two-shot), `roll` (degrees), `lockAt` (the time the subject is framed at; default the shot start), `follow` (true: re-solve every frame; false: don't carry the camera along a walking subject), `creep` (.06 = 6 % of the distance a second, at most 35 %), `drift` (1: the sub-pixel wander that keeps holds alive), `into` (true or seconds: a cubic-in push whose speed peaks ON the cut; `intoAmt` .42), `react` (`t` or `[{ at, amt: .3, frames: 19 }]`: the reaction push, sine in, settles back 15 %), `end: { ... }` (options for the END framing only).
