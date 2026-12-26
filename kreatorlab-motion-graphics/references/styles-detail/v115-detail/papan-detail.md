# PAPAN detail

Palette, kit API, reference episode, sound lists, and landscape layout for PAPAN. Open with `muse.read` before building PAPAN board scenes, inserts, or wide shots. Look, routing, captions, and pitfalls essentials are in `v115.md`.

## Palette

`PAP`: board `#2F6B4F` with a flat lighter diagonal band `#3A7A5C` (two flat stripes, not a gradient) and dust `#4C8A6A`; frame wood `#A0673A` / `#7E4E2A` / `#B87A48`; chalk white `#F4F1E8`, yellow `#F7D774`, pink `#F59AA6`, blue `#9AD3F0`; wall `#F2E3C6`, wainscot `#E2C79A`, floor `#C98E5B`, desks `#D9A066` / top `#E9B97F`; uniform red `#C8102E`; batik `#7A3E1D` + motif `#D9A25E`; paper `#FFFDF6`; caption outline `#2B1D14`.

## Type detail

`'Pap Head'` = Baloo 2 400–800 (titles 800). `chalkW()` measures text with a canvas.

## World and camera detail

The board sits at world (`L.boardX`, 0); put board scenes under `<g transform={`translate(${L.boardX} 0)`}>`.

## Signature detail

- `ChalkText` writes left→right, eased per character (handwriting rhythm). `ChalkLine` draws rough strokes (`roughLine`/`roughEllipse`/`roughRect`): yellow circles around the answer, double underlines, arrows (`arrowHead`), a pink cross-out, `CHECK` ✓, `Hatch` fills.
- Eraser wipe: the felt eraser hops off the tray, sweeps three rows (L→R, R→L, L→R) in 0.55 s leaving flat dust streaks + falling specks, flips back and lands with a squash (`eraserFor(t, wipes)`). A wipe that ended 0.5 s before the next write left a blank green board for a second — schedule wipes to end on the first cue word.
- The class reacts: Dodi's hand shoots up with a chalk cloud "KENAPA NGGAK 100?" (`SpeechCloud`), giggles (`laughBob`, "HA!" `Mark`s), "aha" finger + `Bulb`, a student counting on fingers; the teacher shrugs, nods, scratches his head, waves at the end.
- Inserts (`insertY` + `InsertPanel`): the counting hand (`BigHand`, thumb walks the 12 finger segments with numbered `CountDisc`s, the other hand folds five fingers) and a notebook page (`NotebookPage` + `PencilHand` following `chalkTipX`).
- Chalk-off-board gag: the same `ChalkText` drawn again on the wall with `outline` and no grain, clipped to the wall area, continues past the frame.

## Kit

`src/styles/papan/kit.tsx` + `./props`:

- kit: palette `PAP`, fonts `CHALK`, `HEAD`, `OLW`, `usePapFonts`, `measure`, `chalkW`; timing `clamp01`, `lin`, `eio`, `eout`, `pop` (0 → 1.12 → 1), `popIO` (pop in + swell-out), `hold(t, a, b, ramp)`, `lidAt` (blinks), `squash`; chalk `ChalkDefs` (grain + batik patterns), `ChalkText` (id must be UNIQUE: it names a clipPath; `grain`, `outline`, `double`, `tip`), `chalkTipX`, `ChalkLine`, `arrowHead`; board `BOARD`, `BoardBack`, `Tray`, `Eraser`, wipes `Wipe`, `ROWS`, `sweepPos`, `wipeRemain`, `wipeDone`, `Wiped`, `Reveal`, `EraserState`, `ERASER_REST`, `eraserFor`, `WipeDust`, `DustSpecks`; room `Room` (`x0/x1`), `Bunting`, `Clock`, `Window`, `TeacherDesk`, `Desk` (`notebook`, `closed`), `cloudPath`; characters `Kid` (`KidLook` skin/hair spike|bob|buzz/bow; `Mood` smile|grin|o|flat|worry; arms `KID_ARMS` rest|cheek|raise|write|chin + `mirrorArm`, `lerpArm`; hands `HandKind` ball|open|thumb|one; `pencil`, `bob`, `sy`), `Teacher` (`aim`/`aimW` pointer IK, `tap`, `shrug`, `nod`, `tilt`, `talk`, `rArm`/`rW`/`rHand` with `TEACH_ARMS` up|wave|head|palm, `bounce`), `pointerArm`, `teacherLocal`, `handShape`, `Mark` ("?", "!", "HA!"), `Bulb`; screen type `Title` (thumbnail slam), `Caption`.
- props: set `CLASS` (`ClassLayout`: room, view, floorY, boardX, clock, bell, windows, bunting, teacherDesk, teacher, kids, cams), `useClass`, `boardPt`, `ClassSvg`, `ClassroomBack` (wall, bunting, windows, bell `ring`, ticking clock), `KID_LOOKS`; board `BoardScenes` + `BoardScene`, `rowLayout`, `ChalkRow`, `PencilLine`; inserts `insertY(t, in, out, d, h)`, `InsertPanel`, `DeskTop`, `NotebookPage`, `PencilHand`; hand `BigHand` (`bend`, `fold`, `thumbTarget`, `thumbW`, `thumbFold`, `hi`), `HAND`, `segPoint`, `fingerTip`, `THUMB_REST`, `thumbPose`, `handToScreen`, `CountDisc`, `Pill`; chalk drawings `ChalkStamp`, `CHECK`, `Hatch`, `wedgePath` (clock pizza), `starPath`, `crescentPath`, `wedgeOne` / `wedgeTen` (cuneiform), `handOutline`, `pyramidPath`; `SchoolBell`, `SpeechCloud`; acting `talkAt(t, words)`, `bump`, `blinkTimes(seed)`, `laughBob`, `aimAt(t, aims, rest)`.

## Reference episode

`references/examples/PAPAN_Kenapa-1-Jam-60-Menit.tsx` (98.9 s, 11 board scenes + 2 inserts, one classroom): wall-clock close-up (ticking) → the board writes "1 jam = 60 menit", Dodi asks "kenapa nggak 100?" (chalk cloud) → wipe → chalk map of Mesopotamia (Tigris/Efrat, "± 4.000 tahun lalu") → Sumeria → Babilonia, clay tablet with cuneiform wedges, "basis 60 / bukan 10" (Budi shows ten fingers) → "60 gampang dibagi": ÷2 … ÷30 each written and circled on its spoken word, "semua bulat ✓" → "100 ÷ 3 = 33,333…" runs off the board onto the wall, the class laughs, the teacher scratches his head → clock pizza ½ = 30, ⅓ = 20, stamp "RAPI!" → Sari looks at her hand → insert: thumb counts 12 segments, the other hand folds 5 fingers → board 12 × 5 = 60, stamp "TEORI", "belum ada bukti pasti" → "24 JAM?" → Egypt: pyramids, sun with 12 rays, 12 stars popping one by one → insert: Budi's notebook 12 + 12 = 24 → French decimal clock 1793–1795, crossed out + "BATAL", class laughs on "Nggak laku" → the teacher points at the real wall clock, "matematika umur ribuan tahun", school bell, kids cheer, title "1 JAM = 60 MENIT" end card.

## Captions detail

The dark pill keeps the caption clean over desk props (books, apple, pencil cup). The layout's wide station puts the kids' heads above the caption band.

## Transitions detail

Inserts slide up from the bottom (0.4 s ease-out) with a dark edge, leave upward; inside an insert, a horizontal pan from one hand to the other. End: wide class + `Title` slam + bell.

## Sound detail

`npm run style-sfx -- papan` → `chalk` (+ `chalk2`, `chalk3` variants), `squeak` (chalk squeak accent), `erase` (felt eraser sweep ~0.7 s), `tap` (wooden pointer on the board), `pop`, `ding` (aha bell), `tick` (clock), `page` (notebook page), `whoosh`, `stamp`, `bell` (school bell ~1.5 s), `dong`. Placement: one `erase` per wipe, `chalk` on the key numbers only (not every word), `tap` on the pointer hits that matter, `ding` on each payoff ("bulat", "12 ruas", the circled answer), `stamp` on stamps, `pop` for clouds/marks/laughs, `page` in/out of inserts, `tick` for the clock, `bell` at the end.

Music (`npm run style-score -- papan …`): warm classroom, 96 BPM D major — ukulele strums, plucked bass, shaker, marimba answers; mood `curious` = a modal ostinato over a drone + frame drum (Mesopotamia/Egypt); `dark` = a deflated comedic vamp (pair with an `accents` deflate for a flop: "nggak laku"); `calm` = marimba arps + soft strums for the ending.

## Pitfalls — extra detail

- Separately measured Kalam segments drift — hence one string per equation line.
- Thin chalk lines + the batik pattern flag `flicker-scan` during fast pushes.
- A raised hand stays below a cloud.
- `KID_LOOKS` (Sari, Budi, Dodi) and the teacher are the demo cast; the board texts and the "1 jam = 60 menit" lesson belong to the demo.

## Performance

One 2600×4200 (landscape 4600×4200) world SVG + screen-space inserts. Chalk grain is a static pattern. Renders at normal speed on a laptop.

## Landscape 16:9

Wide reference: `Look-PAPAN-Wide` (`src/styles/papan/demo.tsx`, 8 s).

- `const L = useClass()` → `CLASS.landscape`: a wider room (x −2300…2300, world SVG via `ClassSvg`), bunting low (y −30) either side of the board, the wall clock + bell LEFT of the board (≈ (−930, 150)) instead of above it, windows at x −1640 and 1300, board at the same place (boardX −480), teacher right of the board (765, 1600).
- The three students sit nearer the camera: desks at x −1150 / 0 / 1150, y ≈ 2042–2060, scale 1.3 — in the wide station (`L.cams.wide` = (0, 1080) × 0.46) their heads sit at screen y ≈ 620–790, above the caption (top 884), and the board fills the top half.
- Board station (`L.cams.board` = (240, 640) × 0.78): the board left of centre (≈ ½ the width), the teacher waist-up on the right third — the board ⅔ / character ⅓ split; the caption lands on the tray, not on the chalk.
- A title slam on the wide shot goes at y ≈ 556 (one line, ≤ 96 px) between the board's tray and the kids' heads; portrait y ≈ 1000.
- Inserts: `insertY(t, in, out, 0.4, fr.H)` + `<InsertPanel y>` (full-frame, slides up the frame height). The counting hand goes left of centre (≈ (700, 1210) × 1.3, wrist below the frame) with its pills in the right third (x ≈ 1420); a notebook page: `NotebookPage x y w h` sized to ≈ 1100 × 900 left, the pencil hand from the right.
- Speech clouds go beside the asker on the free side (Dodi on the right → cloud ≈ (1560, 1080), tail down-left), never over the teacher.
