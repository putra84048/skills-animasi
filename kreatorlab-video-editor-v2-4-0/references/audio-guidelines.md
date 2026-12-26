# Audio guidelines

## The voice is the product
- Always keep the original voice. Never replace it with TTS, never generate an avatar, never time-stretch speech.
- Clean-up chain (sound.py): high-pass 75 Hz, −2 dB at 250 Hz (mud), +2.5 dB at 3.2 kHz (presence), compressor
  3:1 at −21 dB, limiter. It levels and clarifies; it does not change the voice's character.
- Cuts get 8 ms fades on both sides (no clicks). Video and audio are cut at the same frame-snapped times.

## Music
- Procedural beds generated in code (no samples, no licence risk): `impact` 118 BPM four-on-the-floor with plucks,
  `system` 110 BPM tech arps, `editorial` 92 BPM soft keys, `note` 86 BPM notebook groove (NOTED: maj7/9 chords, half-time
  kick, soft hats and plucks, light pad), and the v4 beds: `rec` 98 BPM moody vlog groove, `essay` 88 BPM documentary
  pulse (plucked ostinato, no hats), `analog` 72 BPM electric piano on tape (wow, flutter, hiss, no drums), `tally`
  112 BPM counting groove with a clock-tick woodblock, `podcast` 84 BPM laid-back electric piano (sits far under talk).
  Intro opens with a low-pass sweep.
- Level is set by **loudness (LUFS), not RMS**: the bed sits `music_db` LU under the voice (impact −12, system −13,
  editorial −14) and ducks another ~5 dB while the person speaks → roughly −17 LU under speech.
- `hit_at` ends the bed with a hit + chord ring-out (e.g. on "Let's go!"); `break_at` drops drums (use sparingly —
  the end card usually wants energy, not a break).
- If the user supplies music (`music.file` = the uploaded path), it replaces the procedural bed: decoded, looped
  if short, faded in/out, levelled by LUFS and ducked under the voice like the bed. The user is responsible for
  its licence - say so once if they upload a commercial song.

## SFX (automatic, from the plan)
| Trigger | Sound |
|---|---|
| wipe transition | whoosh (pre-rolled so the peak hits mid-wipe) |
| morph layout change | swoosh |
| Badge / Tile / FloatCard / chat reply | pop (pitch varied) |
| caption chip with icon (medium+) | soft pop |
| punch-in (medium+) | low impact −10 dB |
| typing in PromptBar / ChatPanel | typing ticks (medium+) + click on send |
| progress bar completes | ding |
| EndCard wordmark | impact + shimmer; button → pop |
| cut transition whip / push | whoosh (peak on the cut) |
| cut transition zoom / flash / leak | swoosh / low impact / shimmer |
| LowerThird, Callout | soft swoosh |
| Steps item | pop |
| Counter | short riser while counting + ding on landing |
| BRoll | swoosh (whoosh for a whip entrance) |
| HeadNote typing / board title / tag label | quiet typewriter ticks (medium+), a single tick on subtle |
| NoteTags strip laid | `paper` (dry slide + soft tap), pitch varied |
| NoteBoard card in / out | `page` (sheet swish); its lines type with quiet ticks |
| BigNote | soft swoosh as the word lands, `scribble` as the highlighter / circle is drawn |
| strikeAt | `scribble` (marker) |
| NoteClips card | swoosh, then `paper` for its label |

### The object palette (real-world sounds, synthesised in code - no samples, no licence risk)
| Kind | Sounds like | Typical use |
|---|---|---|
| `shutter` | camera shutter (two curtains + mirror slap) | a capture, a freeze, a before/after, photo sequences |
| `focus` | autofocus "bip-bip" | a lock-on, a detail found |
| `servo` (`dur`) | lens zoom motor whir | frame/aspect changes, zooms |
| `recbeep` | relay click + beep | recording starts, power-on |
| `printer` (`dur`) | receipt printer chatter | a receipt/ledger line printing |
| `register` | cash register ka-ching | money lands, a total |
| `clack` | split-flap / counter clack | digits rolling, cells flipping, a flip card |
| `clock` (`dur`) | tick-tock | time passing, deadlines |
| `projector` (`dur`) | 24 fps film projector clatter | film strips, intertitles |
| `burn` (`dur`) | warm film-burn swell with crackle | film-burn transitions |
| `boom` | cinematic sub boom | the line that lands, a reveal (≤ 1 per video) |
| `typekey` / `typewriter` (`until`, `bell`) / `carriage` | typewriter strikes, bell + return | typed titles and notes |
| `scratch` | record scratch | "tunggu dulu", "wait", rewinds |
| `static` (`dur`) | radio static with dropouts | signal lost, something breaks |
| `pin` | map pin pop + thud | pins, markers |
| `stamp` | rubber stamp thump | evidence cards, approvals |
| `notify` | two-note marimba | a tip, a fact that lands (softer than `ding`) |
| `crackle` (`dur`) | vinyl / film crackle | analog texture (sparse) |
| `mic` | mic bump | podcast cold open, a hard cut to a speaker |
| `flap` (`dur`) | split-flap board rattle that slows into the last flap | a flip board spinning, a departure-board reset |
Style packs declare their automatic sounds in the style-config `overlay_sfx` (the reels kit: see below); any overlay can
add explicit `cues`. The kinds above stay available to every plan (a `shutter` on a freeze, `register` on money...).

Levels: the SFX bus is set relative to the voice (`sfx_db`, impact −7 dB); individual cues add `gain_db`.
`sound_effects`: off (none) · subtle (layout moves + explicit only, ×0.8) · medium (default) · energetic (every emphasis, ×1.15).
Rule of thumb: one sound per meaningful visual event, never a sound with no visual cause. plan-edit flags SFX
density above the style limit (`rhythm.maxSfxPerSec`).

### The reels palette (CLEAN, SPOTLIGHT, BOLD, CALM, PODCAST)
Measured on the user's reference Reels: sound there is soft and airy - noise swells that peak where the picture moves
fastest, light swishes as items land, a swell into an emphasis beat, a low sub instead of a hit, the odd quiet tap. No
tonal whooshes, no record scratches, no booms. Every sound below is synthesised in `scripts/sound.py`.

| kind | what it is | where |
|---|---|---|
| `air` | pink-noise air whoosh, band opens then closes, sin^2 swell peaking at 55 % (pre-rolled so the peak lands on `t`) | PageCut fold-in (peak mid-morph) and fold-out (`dir: -1`) |
| `swish` | 0.22 s high airy swish | each PageCut line, the big word of a BlurBeat |
| `bubble` | rounded "bloop" (sine gliding up an octave) | each icon (PageCut icons, IconRow items) |
| `swell` | reverse-cymbal swell (x^3) that closes on `t` | into a BlurBeat, into a black & white moment |
| `sub` | sine 72 -> 40 Hz, no click, no distortion | under the BlurBeat box word |
| `tap` | short warm UI tap | the first word of a key run (`sound.emph_sfx`, gives way to any louder sound within 0.35 s) |
| `swipe` | phone-style swipe | NameStrip |
| `mouse` | press + release click | UI moments the plan asks for |

Levels: SFX bus `sfx_db` -8, `air` -10 / -12, `swish` -16 / -17, `bubble` -15, `swell` -13, `sub` -11, `tap` -19. Measured
on CLEAN: an `air` swell peaks ~7 LU under the voice. Anticipatory sounds (`air`, `swish`, `swell`, `swipe`, `whoosh`,
`riser`) are pre-rolled from their natural length (`DEF_DUR`) when a cue gives no `dur`.

## Mastering
- Two-pass EBU R128 to **−14 LUFS integrated, ≤ −1 dBTP** (Reels/TikTok/YouTube normalise around there).
- verify-output.py checks loudness, true peak, audio presence and A/V sync (cross-correlation with the cut voice,
  tolerance ±20 ms).

## When something sounds wrong (you cannot listen — measure)
- Music inaudible/too loud: compare stem loudness with `sound.lufs_of()`; adjust `music.db` in creative.json.
- Harsh highs: check the band balance of the bed (`numpy.fft` band energy) — 10–20 kHz should be ≥ 25 dB under the lows.
- Voice too quiet vs music after mastering: lower `music.db` 2–3 dB (audio-only changes re-mux in seconds).
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠