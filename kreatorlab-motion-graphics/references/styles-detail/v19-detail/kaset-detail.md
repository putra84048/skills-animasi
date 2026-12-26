# KASET detail — worn VHS tape (v1.9 / v1.11 landscape / v1.16 HALUS)

Full reference for building KASET. Essentials are in `../v19.md`; open this file with `muse.read` before building VHS scenes/deck states/bands, LITE renders, or wide shots.

## KASET — a worn VHS tape of a 90s TV broadcast (v1.9)

**Look.** The video is a home-recorded VHS tape of a 90s TV special, built in three layers like the real signal chain.
- **Picture (taped).** Bold 90s TV graphics: tabs, DVE cards, chrome titles, stat rows, colour bars, studio sets with rays, floor grid and wireframe globe. One SVG filter (`VhsFilter`) degrades them: soft luma, chroma smeared 6 px and delayed 7 px right, a red/cyan fringe, lifted warm blacks. The picture also wobbles slightly.
- **Tape.** Streak grain at 30 Hz, dropouts, head-switching noise, and picture slices re-rendered as tracking bands, glitch cuts, FF/REW scrub bars and the pause band.
- **Deck + TV (crisp).** VCR OSD (PLAY ▶ / PAUSE ‖ / FF ▶▶ / REW ◀◀ / STOP ■, `SP` counter, two-line date stamp), Line-21 captions, scanlines, vignette and rounded tube corners.

Palette `K`: VHS blue `#1530C8`, navy `#0A1240`, ink `#05071A`, tungsten `#F2C38B`, TV red `#D8322B`, OSD white `#F4F4F4`, graphic yellow `#F6D64A`; prop colours are in `TONE`.

**The deck acts out the story.** Use REW for a replay or flashback, PAUSE on the big question, FF across years while the date stamp rolls, and STOP on an ending. After a CRT power squash the clock blinks `12:00`.

**Type.** `'Kas Head'` (Bebas Neue, capitals only) for all TV graphics; `'Kas OSD'` (Share Tech Mono) for the OSD, date stamp, captions and labels. Both are registered by `<StyleFonts />` and exported as `HEAD` and `OSD`. Neither font has ▶ ‖ ■ glyphs, so `Icon` draws them as SVG. Bebas has no true minus sign: write `-3`.

**World and camera.** The episode is a timeline `sceneAt(t)` of full-bleed broadcast scenes, composed as `<VhsFilter/> <PictureStack t scene={sceneAt} bands={bandsAt(t)} jitter/> <TapeLayer t/> <Osd …/> <CC t pages/> <Crt/>`. The OSD and CC sit outside `PictureStack`, so they never smear.
- **Transitions** live inside `sceneAt`: `VRoll`, `Push`, `Flip` (pass `under` = the incoming scene) and `Dive`. A cut gets `glitchBands` at a frame-aligned time (`Math.ceil(x * 60) / 60`).
- **Deck states are time remaps:**
  - PAUSE = `scene(T)` + jitter held 4 frames + `pauseBand`.
  - REW = `scene(s - (t - s) * 3)` + `scrubBands(-1)`.
  - FF = sped-up time + `scrubBands(1)`.
- **Inside a scene:** a slow push, or a vertical world pan between two panels (fade out the panel you leave).

**Kit (`src/styles/kaset/kit.tsx`, one file).**
- **Tokens and helpers:** `K`/`KASET`, `TONE`, `HEAD`, `OSD`, `cl`, `ext(n, c)` (extrusion), `slam(t, at, from)`, `slide(t, at, dx, dy, dur)`, `burst`, `STREAK`/`SNOW`/`GRAIN`, `VHS_QUALITY`, `lq(full, lite)`, `FRINGE`.
- **Graphics:** `Tab` (`bg fg size`), `Chrome` (`text size grad deep n glint`; with `GOLD`/`SILVER`/`RUBY`), `Big` (`size color deep`), `StatRow` (`label value w size accent`), `StationBug`.
- **Signal chain and deck:** `VhsFilter`, `PictureStack` (`t scene bands jitter bug`), band builders (`trackBand`, `glitchBands`, `hitBands`, `scrubBands`, `pauseBand`), `TapeLayer`, `Crt`, `Squash` (`k`), `Osd` (`mode pop counter line1 line2 line2On stampPop`), `Icon`, `hms`, `OSD_GLOW`, `CC`.
- **Transitions:** `VRoll`, `Push`, `Flip`, `Dive` (`q` = 0..1).
- **Drawings (generic; names only as plain label text):** `VhsTape`/`BetaTape` (`w label accent t amount sil`), `Vcr` (`w body accent label readout led`), `CrtTv` (`w screen={(sw, sh) => …}`), `BarsPattern`, `TestCard`, `Tank`, `Factory`, `LicenseDoc`, `PriceTag`, `Spine`, `FilmStrip`, `Belt`, `Rosette`, `Mark`, `Person` (`kind 0–2`), `Romulus`/`Suspect` (generic king and lineup silhouettes), `Sofa`, `Lamp`, `Globe`, `Floor`.

**Captions.** `<CC t pages top={1462} />`: Line-21 white Share Tech Mono 58 px capitals on black boxes, painted on word by word, frame-exact, left-anchored. Build pages with `pagesFor(words, 4, 22)`.

**Topic label.** In-picture tabs such as `SIARAN KHUSUS` / `BERITA KILAT`, plus the invented station bug `KANAL 9`. Line 1 of the date stamp doubles as a time label (`AKHIR 70-AN`, `TAHUN 1975`). Show only years the script gives (a year computed from the script is fine), never a month or day.

**Sound.** `npm run style-sfx -- kaset` → `click`, `whir`, `rew`, `ff`, `pause`, `static`, `beep`, `glitch`, `thunk`, `tvon`, `chime`, `whoosh`.
- Placement: deck states get `rew`/`ff`/`pause`, cuts get `glitch`, rolls get `static`, reveals get `tvon`, slams get `thunk`, title cards get `chime`. The demo used 48 cues in 67 s.
- Bed: 96 BPM 90s TV synth with a Rhodes-style EP, gated snare, synth bass and faint tape hiss; tense = dark pad + news-clock ticks.

**Reference episode.** `references/examples/KASET_VHS-vs-Betamax.tsx` (67 s): a boxing-broadcast TV special with an instant replay, three rounds with a score bug, FF to 2002, STOP, power squash and lesson. It uses the workspace's `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()`, Main.tsx audio and `audio-plan.json` `sfxCues`. Do NOT copy its `draftNoAudio` prop.

**Render quality.** `VHS_QUALITY` follows the shared `renderQuality()`: input prop `quality`, else software GL + ≤ 4 threads → lite. The starter passes `quality:'lite'` in chat sandboxes. The KASET prop `{"vhs":"full"|"lite"}` overrides both.

Lite keeps layout and timing but swaps the expensive parts:

| Full | Lite |
|---|---|
| SVG picture filter | hard `FRINGE` text-shadow on kit type + a flat warm overlay |
| bands re-render the scene | overlay strips |
| grain, rolling bar, blurred shadows | none (hard offsets instead; use `lq()` in scenes) |
| extrusion up to 16 layers | ≤ 6 layers |
| picture wobble | none (only the pause/search jitter) |
| rotating rays, floor, globe | static |
| overlays repainted every frame | static overlays on their own compositor layer |

Chrome CPU per frame (software GL `swangle`, 2 workers, 60 frames). A 2-core sandbox needs about CPU ÷ 2 of wall time.

| Scene | Lite v1 | Lite now |
|---|---|---|
| room | 3.13 s | 0.39 s |
| showroom | 2.13 s | 0.38 s |
| shelves | 1.72 s | 0.36 s |
| factory line + FF | 2.49 s | 0.64 s |
| winner | 2.19 s | 0.57 s |

So a 67 s video ≈ 12–20 min of sandbox wall time. Full needs a GPU (the 67 s draft took 9 min here). Remaining cost: FF/REW/PAUSE jitter still moves the whole picture on the frames it plays, and confetti/bobbing props repaint their own regions.

**Pitfalls.**
- **Whole-frame motion forces a full re-raster every frame.** This was the single biggest cost on CPU-only renderers. A picture wobble, a slowly rotating ray fan or a drifting camera scale over a full-screen set all do it; dropping the wobble alone cut a scene from 1.50 to 0.67 s CPU/frame. In lite (or any CPU-bound look), let only the things that tell the story move and keep backgrounds still.
- **Crisp vs taped.** OSD and captions go outside `PictureStack`. Footage marks (in-picture `REC ●`, corner brackets) go inside, so they freeze on PAUSE.
- **Flicker:**
  - Hold random jitter, dropouts and glitch slices 3–4 frames.
  - A glitch cut whose base scene and slices switch on different frames made a 1-frame pop (scan score 74): frame-align the cut and use `glitchBands`.
  - Date and counter rolls tick at ≤ 20 Hz.
  - The roll, push seam, dive and slam turnarounds are flagged by the scanner but are monotonic motion: check frame strips.
- **Repeated cue phrases.** `at('yang menang')` hit "VHS yang menang" at 25 s, not the lesson at 61 s, and a scene was silently skipped. Use nth and read the word list.
- **Never an empty frame:**
  - Flip with `under`.
  - Put hero objects on stage as a silhouette with "?" and light them on the word.
  - Give late rows, bars and slots a dashed "?" placeholder.
  - Fade a panel you pan away from, or it parks under the OSD.
- **Chrome type.** `text-shadow` paints over `background-clip:text`, so `Chrome` uses a back copy. Use the `glint` prop for a sweep (an overlay div spills past the glyphs).
- **Contrast and colour.** The OSD needs `OSD_GLOW`'s dark outline on light pictures. The chroma smear eats small coloured type: keep in-picture text ≥ 40 px, light-on-dark or dark-on-light, red only in tabs with white text.
- **Never a black frame.** The CRT power-off `Squash` keeps a bright band while the OSD and CC stay on screen.
- **Generic hardware.** No maker logos or real product shapes.
- **Fonts.** `StyleFonts` loaded before frame 0 in every render here (no `delayRender` needed).

**HALUS (v1.16):** drift only, tape picture only: wrap each scene root in `<TapeDrift t from to i>` with the scene's own (pause-frozen) t; bug, bands, OSD, CC and CRT stay locked.

#### Landscape 16:9 (v1.11) — KASET

Wide reference: `Look-KASET-Wide`.

- The whole 1920×1080 frame is the taped picture (never a pillarboxed 4:3). Same chain, every layer sizes from useFrame():
  `<VhsFilter/> <PictureStack t scene bands jitter/> <TapeLayer t/> <Osd …/> <CC t pages/> <Crt/>`. Only PictureStack is
  degraded; OSD, date stamp and CC stay crisp. Reference: `src/styles/kaset/demo.tsx` → `WideScene` (Look-KASET-Wide).
- Grid (side margins 110): left column x 110–890 under the OSD — tab y 226, Chrome title 330–580 (240 px), StatRow y 640
  (w 780). Right column — `CrtTv w={600}` at (1150, 316) (antenna tips ≥ y 64, feet clear of the caption row), tape
  overlapping its bottom-right. `Floor horizon={720}`, Globe r 330 behind the title. Keep in-picture content out of the
  bottom 250 px (floor only) — that band belongs to the stamp (left) and CC (centre).
- Deck layer is automatic: OSD mode/counter at left 100 (top 70 / 152); date stamp bottom-left at H − 236; `CC` centred,
  default top H − 248 (beside the stamp), sides 110, still 58 px; StationBug at W − 230, top 74.
- Band builders take the frame height as an optional LAST argument, default = the film's format from src/project.json
  (1920 portrait, 1080 landscape): `trackBand(t,s,e,H)`, `glitchBands(t,cut,seed,n,H)`, `scrubBands(t,s,e,dir,H)`,
  `pauseBand(t,s,e,H)`. A landscape episode needs nothing extra; pass `useFrame().H` only in a QA comp whose size differs
  from project.json (the Look-KASET-Wide demo does).
  `hitBands(t, at, y0, span)`: y0/span are picture rows — re-pick them for the wide layout (demo 330, 260 = the title).
- Transitions read the frame: VRoll rolls by H + 150, Push slides by W, Dive's focus ends at the frame centre (fx/fy are
  wide-scene coordinates, e.g. the TV screen centre), Flip / Squash / Crt are inset-based. Floor spans W from `horizon`
  to H (horizon ≈ 680–760 in 16:9; its vertical lines fan out from W/2).
- Scenes are the episode's job: re-place every portrait coordinate of KASET_VHS-vs-Betamax.tsx into two columns
  (headline/stat stack left, prop/TV/person right) or side-by-side cards (VHS vs Betamax tale-of-the-tape = two cards
  ~760 wide). Romulus/Suspect busts (600×1400) run off frame: width ≈ 380–420, crop at the chest.
- Re-tune radial backgrounds for 16:9 (demo: `ellipse 72% 92% at 46% 30%`); portrait strings stay as they were.
- Lite unchanged (no filter, overlay bands, static floor/globe) and works in landscape. Cost: 120 wide frames ≈ portrait
  + 5 % (full chain); pixel count is the same.
