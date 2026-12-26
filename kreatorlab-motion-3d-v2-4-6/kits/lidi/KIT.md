# LIDI kit — drawn stick people acting inside a built 3D world (style 27)

This one file is both the style's reference (identity, look rules, camera rules, acting, sound, facts, avoid — the
second half) and the map of the code that `node SKILL_DIR/new-project.mjs <folder> --kit=lidi` copies into `src/kits/lidi/` (plus
`scripts/lidi-blur.mjs`, and the Baloo 2 face into `public/fonts/`).

## What is here

| File | What it gives |
|---|---|
| `tokoh.tsx` | **The figure**: flat ink-lined parts, each real geometry on its own depth, turned to the camera around its feet. `hitung({rupa, pos, kam, arah, pose, raih})` works out the frame and returns `tangan` / `kepalaDunia` in world space; `Tokoh` draws it (`raut`, `bicara`, `pegang`, `rona`, `surya`). `POSE`, `RAUT`, `RUPA` (Indonesian and 1920s-Europe casts), `campur`, `urut` (pose keys with a snap), `urutRaut`, `hidup` (never still), `jalan`, `ngomong` (stepped mouth). Drawing tools for props: `bentuk`, `Rupa2D`, `Bag`, `Ruas`, `pita`, `bulat`, `telur`, `poli`, `Papan` (a drawn thing standing in the world). |
| `dunia.tsx` | **The 3D set**: `cel()` soft matte material, `Kotak` / `Tabung` / `Batang` (with an optional ink hull), painted surfaces (`texPaving`, `texPapan`, `texDinding`, `texGenteng`, `texGaris`, `texButir`, `texDindingKertas`, `texKarpet`, `texCatur`, `texGedung`, `texTirai`, `texKemasan`, `texTulisan`), light: `Langit` + `SUASANA` (siang, sore, malam) outdoors, `CahayaRuang` indoors; scenery `Pohon`, `Rumah`, `Tiang`, `Gedung`, `MenaraBesi`. |
| `skin.tsx` | **The script clock** `voice()` (from the core); **the camera** `alur(kunci, end)`; overlay: `Skin`, `Judul` (the hook, one `*keyword*`), `Teks` (word captions), `Balon`, `Chip`, `GarisFokus`, `win`; `useHuruf`. |
| `pasca.tsx` | **The finishing chain** `Pasca` (use it instead of the core `Post`): ambient occlusion → ink on every edge of the world → lens blur → glow → tone map → SMAA → grade (bold colour, warm highlights, cool shadows, a floor that is never black, vignette, grain). `rupa` tunes it per shot. |
| `example/Warung.tsx` | Reference film 1, "Utang es teh" (10 s, one take, four beats): a street stall at dusk, a glass slid along the counter and taken from it, a snap-in. **Start from this one.** |
| `example/Ronda.tsx` | Reference film 2, "Ronda" (10 s): night, one bulb against the moon, figures dimmed by `rona`, a time cut, a figure asleep on the edge of a floor. Made with the same kit to show what a script changes. |
| `Films.tsx` | Registers `<Name>Preview`, `<Name>Final` and `<Name>Blur` (240 fps, for `lidi-blur.mjs`). |
| `scripts/lidi-blur.mjs` | The final with motion blur, glow and sound. About 4× the render time of a plain final. |

## The script decides, not the kit

The stall and the watch post show how to build; they are not a menu. Whatever the buyer's script tells, build THAT:
- A new place is 30–60 lines of `Kotak` / `Tabung` with painted surfaces, written in the film. Several places = several
  set components, one mounted at a time, a `potong` key between them.
- A new person is a new `Rupa` (skin, shirt, proportions, hair, hat, moustache, apron…). A thing a person holds is a
  drawn prop (`bentuk` + `Rupa2D`), 5–15 lines.
- The number of beats, who is on, what changes hands, and every time come from the sentences (`voice().at("…")`).
- Only the grammar is fixed: drawn figures in a built world, ink on the world, the flowing camera, word captions, the
  script clock, facts that are true (or a film that says it is a made-up skit), the QA gate.

## How a film is written (copy the structure of `example/Warung.tsx`)

1. `SCRIPT` → `S = voice(SCRIPT, words)` → anchors `T = { … at("a phrase") }` → `SECONDS = S.end + 1.5…2`.
2. Where things are (metres): counter height, where each person stands, where a thing is handed over.
3. `KUNCI` for `alur()`: one entry per beat — `cam` where the move starts, `ke` where it ends.
4. Per person, per frame: `pose = hidup(urut(t, [[time, POSE.x, seconds], …]), t, seed)`, `raut = urutRaut(…)`,
   `h = hitung({…, raih: { dpn: [worldPoint, weight] } })`, then `<Tokoh h={h} … />`.
5. A thing that changes hands is drawn in the world at `h.tangan.dpn` of whoever holds it (see the glass): the hand
   reaches the hand-over point with `raih` weight 1 before the owner changes, so it never jumps.
6. Overlay: `projector(shot, lay.w, lay.h)` puts balloons and chips at `h.kepalaDunia`.
7. `<CameraRig shot={shot} />` and `<Pasca shot={shot} frame={frame} />` last.

## Checks before showing anything

- Stills at every beat (`node scripts/stills.mjs out/x 1s,3s,… <Name>Final 0.5`): faces whole and readable, nothing
  important under the captions, no post or prop standing in front of a face.
- **Held**: at the hand-over frame and one frame either side, the thing is in the hand (zoom the still).
- **Through**: a seated figure's plane is in FRONT of the seat's front edge; an arm that reaches over a counter is above it.
- **Weight**: `Pasca` adds one extra scene pass (ink). Measure ms per frame at 1080 × 1920 and say the number; the
  profile "hemat" drops AO and lens blur. `lidi-blur.mjs` is 4× a plain final — offer it, do not assume it. In a Claude chat (MODE HP) the final is always the plain one; `lidi-blur.mjs` only when the buyer asks for it after hearing it takes about four times as long.
- The QA gate (`render-final.mjs` without `--no-qa`) on the preview, with the film's `potong` times as `--cuts`.
  Three things the gate always raises in this style, and what to do: (1) the scene probe lists a camera jump on frame 1
  of the film (it reads the camera once before the rig is mounted; stills of frames 0–3 are identical) — add `0.033`
  to `--cuts`; (2) blinks, the stepped mouth of a spoken line and a snapped pose key come up as KEDIP / LONCAT — look at
  each strip, and write `ok: <what it is>` in `qa-video.review.json` only for those; (3) small swaying things far away
  (strings of sachets, leaves) can come up as FLICKER — keep them few in wide shots. Figures are not wrapped in
  `<Solid>` yet, so "held" and "through" are checked by eye in the stills, not by the probe.
- Measured on the Warung example (10.5 s, 1080 × 1920 @ 60, MacBook Pro M-series 16-core GPU, 3 tabs): plain final
  4.1 s per film-second (`standar`), 3.6 s (`hemat`); `lidi-blur.mjs` 12.4 s per film-second. Say the buyer's own
  number from the `cost:` line, never this one.

## Known limits (say so, do not hide)

- Figures are flat: they do not catch the key light by themselves. `rona` multiplies their colours (night, a lamp).
- A reach longer than ~0.7 m is not reached: move the person, not the limit.
- One set is mounted at a time; the whip pan between takes hides a cut, it is not one continuous world.
- The fedora's hat band draws as a jagged dark strip and is left out (cause not found).

---

# The style

A story short where the people are flat, ink-lined drawings with thin limbs and big heads, and the world around them
is real 3D with ink on its edges. The camera never stops travelling through that world. For true-story hooks, small
histories, scams, "kenapa…?" told by characters, and comedy skits.

**Fits:** a story with 1–6 people, things that change hands, places that can be built from boxes (a stall, a room, a
street, a station), a punchline.  **Does not fit:** a mechanism to open up (ULIK, RANCANG, BEDAH), big structures as
the subject (INFRASTRUKTUR, PUSAKA), sombre news, anything that needs realistic faces.

## The look (each rule was measured against films of this genre; keep all of them)

1. **People**: head ~0.3 of the height, a soft rounded-square head in a skin tone, a small nose, oval eyes with a
   highlight, limbs that are ink lines ~4 cm thick, round hands that hold. One ink colour for every figure
   (`TINTA`, a deep indigo — not black, not brown). Identity comes from hair, hat, moustache, hijab, apron, shirt.
2. **Ink on the world**: a line on the edges of the whole 3D set (`Pasca`), plus a thin hull on the things near the
   figures (`garis`). Without it the figures look pasted on.
3. **Colour**: bold and saturated. Warm highlights, blue shadows by day, purple at dusk, deep blue at night. The
   darkest tone on screen is never pure black; large pure white is avoided too.
4. **Surfaces are painted**: every stone its own tone, grain in the planks, dark gaps between them, grime at the foot
   of a wall. No flat untextured ground or wall near the camera.
5. **Light has a direction**: a low sun from the side (never from the camera), a cool bounce opposite, and a lamp of
   its own inside a roofed place. Figures cast a whole shadow (`surya`).
6. **Lens**: the background is clearly blurred; the figure in focus is sharp.
7. **Type**: one rounded heavy face (Baloo 2). Hook title top, one keyword on a yellow slab; captions of 1–2 words,
   the spoken word yellow and a size up, at ~68 % of the height; balloons and chips with an ink border and a hard shadow.

## The camera (`alur`)

- One continuous take per set. Each beat is ONE slow move — a dolly, a crane or an orbit — from `cam` to `ke`, as
  long as the beat. Positions and aim points are joined by a smooth curve, so the camera travels through the set and
  things near the lens slide past. It is never still and never jumps.
- Getting to the next subject takes ~0.7 s, slow in, slow out. Only the transition between sets is fast.
- **Hook (0–2 s)**: low and close to the people, already moving. Then crane up and back until the subject of the
  story is whole in frame.
- Alternate the side the camera is on from beat to beat (az + then −), so every move crosses the set.
- A new set opens far and high and lands on the person; sets are joined by a whip pan (`potong`). No white flash.
- `kejut` (a 0.3 s snap-in with `GarisFokus`) for a punchline: once per 10–15 s at most.
- Keep one calm stretch of ~2 s in the middle of the film.
- Check stills every 2 s: two that look alike mean the move is too small.

## Acting

- A pose change every 1–2 s (`urut`, 0.2–0.4 s each, with the small overshoot it has); faces change faster (0.1–0.2 s).
- The listener reacts (a glance, brows, sweat). Whoever speaks a quoted line moves the mouth (`ngomong`, or the
  recording's loudness at 12 a second).
- People enter by walking (`jalan`), never by appearing.
- One shot of two people together for every two close-ups.

## Sound

`useSoundPlan` from the same anchors: `...takeSounds(CAM)` (a varied sweep on every camera travel and cut), one sound per event, the music
mood changing with the story. With a voice-over the bed ducks under it (`lidi-blur.mjs --vo --sound`).
Word times: where no word-level transcript is trusted, take phrase starts from the pauses in the recording
(`vo-analyze.mjs`) and spread the words of each phrase by syllables — phrase starts are then exact.

## Facts

A true story: check every date, name and place against two sources before writing, and leave out numbers that cannot
be confirmed. A made-up skit says so in the file's first comment and never shows a real person or brand.

## Avoid

- Copying another channel's characters, hats, palette or exact shots: the genre is shared, the drawing is ours.
- Toon/cel three-tone materials on the set (flat and harsh); the sun behind the camera (no form); pastel grading.
- A hard cut per sentence with a slow drift inside it: it reads as slides.
- A post, a sign or a prop in front of a face; a title over the subject; a chip on top of a hat.
- Colour filters in ffmpeg on YUV planes (the picture turns pink): convert to `gbrp` first.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠