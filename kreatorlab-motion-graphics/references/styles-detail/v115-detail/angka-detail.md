# ANGKA detail

Palettes, kit API, reference episode, sound list, and landscape framing for ANGKA. Open with `muse.read` before building ANGKA stations, props, or wide shots. Look, routing, captions, and pitfalls essentials are in `v115.md`.

## Palettes

`NGK`: paper `#F4F1EA`, floor band `#E9E3D6`, flat shadow `#D9D1C1`, ink `#1C1C22`, teal `#1FB5A6` (Garis, ✓), coral `#FF5A4E` (zero, error, danger, stamps), mustard `#F2B705` (?, operators, underline bars), blue `#3A7BFF` (second number, the press ram), muted `#B3A994`, paper2 `#EEE9DD`. Hard shade tones `SHADE`: `#CFC6B4`, `#C49400`, `#C9443A`, `#2A5FCC`, `#178C80`.

## Type detail

`'Ngk Num'` is Inter variable (SIL OFL; same file as GEOMETRIK's 'Geo Text', which is the fallback). `<StyleFonts />` registers the family.

## World and camera detail

Stations every ~1500 world px: calculator → baskets → press → finale. `GCam = {x, s, gs}` (world x at the screen centre, scale, screen y of the floor); keys `{from, to, x?, s?, gs?}`; `<g transform={gcamTransform(cam, G, fr.W)}>`. Floor: `groundPath(x0, x1, G, dentFn)` filled with `NGK.band` + an ink stroke on top, `FloorRuler`, dents from `dentAt(x, t, dents, impacts)`.

## Signature detail

- Numbers carried overhead in `HOLD` hands; a thrown number leaves from where the hands are at release.
- `Door` (÷ ↔ × revolving door: `ang` 0→180); `Machine` (× 0 press: `ram` 0..1, `chamber` slot clipped to the window); `Basket` "( )" with `basketSpot`; `Calculator` (keys = ledges via `calcKey`, `press(id)`, ERROR screen, a sulking face); `Blade` (−), `Plus` (+ hammer), `Hook` (?), `Lock` + straps, `Barrier`, `RuleSign` (crossed with `cross`), `Stamp`.
- `EqLane` states `{from, to, toks}`; pills for words (`pill: NGK.coral` "TIDAK TERDEFINISI").
- Garis: run cycle phase follows distance; sitting tired with sweat drops.

## Kit

`src/styles/angka/kit.tsx` + `./props`:

- kit: `NGK`, `NUM`, `useNgkFonts`; motion `clamp01`, `lin`, `eio`, `eout`, `ein`, `smooth`, `frac`, `pop` (0→1.12→1), `popIO`, `land` (squash after an impact), `lidAt` (blink times), `fall`; geometry `P`, `add`, `rot`, `lerpP`, `bez`, `ik`; rig `RIG`, `Pose`, `mk` (hands relative to the shoulder), `mkAbs`, `lerpPose`, `shoulderOf`, `ARMS` (down/hips/up/flail), `stand`, `runCycle`, `Figure` (`kind` garis|romulus|plain, `lid`, `behind`/`front` slots), `Shadow`, `figShadow`; maths objects `Num`, `Blade`, `Plus`, `Hook` + `QHOOK`, `Chip`, `IColumn` (serif "I" as a Roman column), `Glint`, `Puff`; floor `Dent`, `Impact`, `dentAt`, `groundPath`; `Caption`, `Tag` (coral tag with a hard offset shadow), `seeded`; long-episode motion `GCam`, `GKey`, `sio`, `gcam`, `gcamTransform`, `toScreen`, `viewX`, `kf`/`kfn` (keyframes), `bump` (0→1→0), `Seg` + `seq` (pose segments blended over a fade), `jump`, `hipOn`, `crouch`, `sit`, `headOf`, `shoulder`, `measure`.
- props: `SHADE`; `Calculator` + `CALC`, `CALC_KEYS`, `calcKey`; `Block` + `BLOCK`; `Basket` + `BASKET`, `basketSpot`; `Door`; `Machine` + `MACH` (funnel, window, bed, ram, slot geometry); `Lock`; `Stamp`; `RuleSign` (`hang` on ropes, `cross`); `Barrier`; `Pedestal`; `Sweat`; `Check`, `Cross` (draw-on); `Critter`; `ProfGear`; `FloorRuler`; `EqLane` + `LaneTok`, `LaneState`; `TitleWords` + `TitleWord`, `TitleLine` (HTML title words that pop on their cues and leave together); `qIO`, `between`, `lin01`.

## Reference episode

`references/examples/ANGKA_Kenapa-Nggak-Boleh-Bagi-0.tsx` (73 s, one floor, four stations): Garis jumps on a giant calculator's keys 6 ÷ 0 = (beep each) → ERROR, the calculator hops, sulks and throws him off → title "KENAPA SIH NGGAK BOLEH BAGI 0?" → a heavy 6 and a 2 drop, six blocks are dealt into two "( )" baskets, 3 and 3 → he pushes the ÷ door round to × and the blocks fly home: 3 × 2 = 6 ✓ → "? × 0 = 6": a × 0 press drops in; 1 and 100 are caught and thrown in, a giant 1.000.000 lands on the funnel and is sucked in — every one comes out a tiny coral 0; the 6 on its pedestal gets a padlock → 0 ÷ 0: every number fits, a crowd jams the press, the JAWABAN counter spins and lands on "?" → three mathematicians nod, a TIDAK TERDEFINISI stamp, the "dilarang" sign is crossed out, Garis puts a barrier in front of ÷ 0 and sits on it. Read it for the pose segments (`seq`), word-pinned beats (`W(i, 'word')` guards), the press choreography and the SFX list.

## Captions detail

The mustard bar slides to the next word (`transformOrigin` left→right).

## Transitions detail

The camera trucks along the floor to the next station in a pause (`gcam` key ≈ 0.6–1.3 s); the next station's main object is already standing or drops in on its word; title words pop out upward (`TitleWords out`).

## Sound detail

`npm run style-sfx -- angka` → 14 one-shots: `thud`, `tap`, `whoosh`, `pop`, `beep`, `error`, `boing`, `slice`, `crunch`, `clank`, `suck`, `stamp`, `ding`, `dong`. `npm run style-score -- angka …`: quirky-clever bed at 100 BPM (pizz bass, woodblock, glockenspiel motif with rests); dark sections = a mechanical tick-tock build (the press); calm = glock arps.

## Pitfalls — extra detail

- Wide shots leave the top third and lower band empty easily (the weak spot of the demo's wide shots).
- The press squashes (`land` on its sx/sy) on every slam.
- A cubic camera pan made the ruler ticks wagon-wheel; use sine (`sio`).

## Performance

One HTML caption + title layer; renders like SEMESTA (fast). Cull stations with `viewX`.

## Landscape 16:9

Wide reference: `Look-ANGKA-Wide` (`src/styles/angka/demo.tsx`, 6 s).

- `const fr = useFrame()`; size the SVG `fr.W × fr.H`, transform the world with `gcamTransform(cam, G, fr.W)`, cull with `viewX(cam, m, fr.W)`. Use one camera per format (`fr.wide ? gcam(…) : gcam(…)`): landscape rest ≈ `{s: 0.9–1.0, gs: 790}` (portrait ≈ `{s: 0.94–1.2, gs: 1180–1200}`).
- The wide frame shows ≈ 2000 world px: stage a station as a full row — queue/inputs on the left, Garis + machine in the middle, results/target on the right (the demo: numbers queueing at −700/−860, the press at 0, the pile, "= 6" locked at 830).
- `EqLane` defaults to the top (y 140, size 100) above the world; `Caption` sits under the floor line (top H − 205); title words go in a side column or are dropped (the lane is the headline). Keep a giant falling number's resting top below ~200.
- Portrait coordinates in the example are for 1080×1920 (camera centre x 540): re-place every station for 1920×1080.
