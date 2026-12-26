# PUSAKA kit — historic places as a cinematic 3D documentary (working name, style candidate 26)

Added to a starter project by `node SKILL_DIR/new-project.mjs <folder> --kit=pusaka` (code into `src/kits/pusaka/`, the
outdoor stage it shares with INFRASTRUKTUR into `src/kits/infrastruktur/`, Barlow Condensed, JetBrains Mono and Plus Jakarta Sans into
`public/fonts/`, the example film registered in `src/Root.tsx`). Art direction and the buyer flow:
[references/pusaka.md](../../references/pusaka.md). This file is how the code is used.

## Files

| File | What it gives a film |
|---|---|
| `tampilan.tsx` | `SUASANA` (four moods: `senjaAbu`, `fajarKabut`, `siangBatu`, `malamLampu`), the camera as working-drawing views (`pandang`, `denah`, `potongan`, the tag `Pandangan`, the plan line `garisDenah`), the skin without boxes (`Skin`, `Judul`, `labelSvg` + `labelText`, `Teks`, `Selubung`, `Sumber`), the house grade (`GRADE.tealEmas`), PUSAKA's own marks (`RelWaktu` the time rail, `ukurSvg` + `ukurText` the engineer's measure), `voice` (the script clock, from the core) |
| `alam.tsx` | the land: `Lereng` (slope), `Hutan`, `Rumput` (foreground blades for a low opening), `Kabut` (mist in three layers), `HujanAbu`, `GunungApi` (ash column, blast, sinar-x conduit), `AwanPanas`, `Aliran` (a glowing stream on the ground), `Burung`; helpers `gabung`, `Tebar`, `jalur`, `dekat`, `slopeY` |
| `bangunan/pura.tsx` | structure 1, a terraced temple: terraces, stairs, split gates, meru, bale, walls, umbrellas, banners, pilgrims, congregation |
| `bangunan/lawangsewu.tsx` | structure 2, a colonial railway office: two arcaded wings in an L, twin water towers, tiled roofs, a water basement, and a front ground block that sinks to open the section (`sink`) |
| `example/Besakih.tsx` (+ `besakih.vo.ts`) | the example film, 51.6 s, narrated |
| `example/LawangSewu.tsx` (+ `lawangsewu.vo.ts`) | film 2, 63 s, narrated: thirteen views, the count, wind, the cut, the prison, the fight |

## How a film is written (copy the structure of `example/Besakih.tsx`)

1. **The script is the clock.** `const S = voice(SCRIPT, words, { duration })`, then `T = { … S.at("a phrase") … }`.
   Every camera key, event, label and sound cue is written from `T`. No recording yet: `voice(SCRIPT, null)`.
2. **One mood per film** from `SUASANA`, spread with the film's own haze distances. Write the mood used into the
   project's `BRIEF.md` so the next film takes another one.
3. **The place**: `Outdoor` (sun shadow box centred on the subject) → `Lereng` → `Hutan` (pass a `skip` that keeps the
   site and every path clear) → the structure → atmosphere (`Kabut`, particles, birds) → `CameraRig` → `Post`.
4. **The camera is a list of views** (`Bidikan[]`): `{ a: T.x, nama: "TAMPAK DEPAN", dari: [position, look-at, fov], ke: […] }`,
   sampled by `pandang(VIEWS, t, END)`. Hard cuts between views; inside a view ONE move that belongs to the picture:
   a straight `dari` → `ke`, or `jalur` (`engsel(…)` folds the plan into the elevation, `ikut(…)` follows a moving
   point, or your own `(k, t) =>` keyed to the event), with `halus` for how it lands and `sambung: true` to continue
   without a cut. references/pusaka.md lists the eight moves; use at least four per film. `denah(x, z, h)` gives a plan view. Export `potongan(VIEWS)` as the film's cuts and pass them to
   `render-final --cuts=`. Open on TAMPAK JAUH (far, level, long lens); close by folding up to DENAH. Every camera position needs a clear sightline (`skip`).
5. **The overlay**: `Judul` (year + name) over the opening, labels on projected points (one at a time, on the word
   that names them), `Teks` captions whose height follows the subject, `Sumber` for the fact line. No boxes.
6. **In and out are dips to dark** (`Skin dark=`). Between views: `<Sambung t views mood lay />` in the overlay sweeps a
   sheet over every cut; give each view `masuk` (the way it moves) and, where the scene has a colour, `tirai`.

## Additive and see-through pieces

Mist, ash, smoke, the stream and the sinar-x shell sit on `FX_LAYER` (they set it themselves). Put any new glow or
volume there too, or the ambient-occlusion and depth-of-field passes will smear or blank the frame.

## Writing a new structure

`bangunan/pura.tsx` is a pattern, not a menu. For another subject (candi, benteng, keraton, masjid kuno, kapal,
jembatan lama) write `bangunan/<name>.tsx` the same way: measurements in metres as constants at the top; boxes merged
with `worldBox` so one stone texture runs unbroken across them; every repeated element (pillar, tier, window, statue)
through `Tebar`; parts of a shrine or roof joined with `gabung` and coloured per part; things that move reshaped from
`t`. A subject must have detail that can be counted in the whole-subject frame. Never bend a script to fit the pura.

## Checks before delivery

`npx tsc --noEmit`; `node scripts/stills.mjs out/cek <seconds…> <Id>Preview` for the look check and one still inside
every beat; then `node scripts/render-final.mjs --comp=<Id>Final --vo=<file> --sound --cuts=<s,s,…>` (it runs the QA gate first).
Read the stills for the three buyer complaints: nothing passing through anything, labels pointing at a visible part,
and the first render timed (`PROFIL RENDER`) before promising a duration.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠