# short.json

Frame: 1080 × 1920. All x/y below are in that frame (the set fills it). Times are cued to spoken words, never seconds.

```json
{
  "title": "The 1904 Marathon",
  "slug": "marathon-1904",
  "voice": "voice.mp3",
  "words": "words.json",
  "look": {"grade": "warm"},
  "music": {"src": "music.mp3", "volume": 0.1},
  "images": {
    "track": "img/set_track.png",
    "lorz_run": "img/lorz_run.png",
    "lorz_car": "img/lorz_car.png"
  },
  "shots": [
    {
      "say": "The man crossed the finish line first,",
      "set": "track",
      "grade": "gold",
      "cam": [[540, 960, 1.0], [540, 900, 1.12]],
      "layers": [
        {"img": "lorz_run", "x": 540, "y": 1850, "h": 1350, "eyes": "sly",
         "expr": [{"at": "first,", "eyes": "happy"}],
         "moves": [{"at": "crossed", "to": {"x": 600}, "dur": 0.6}]}
      ],
      "punch": ["first,"],
      "sfx": [{"at": "start", "file": "sfx/crowd.mp3", "volume": 0.3}]
    },
    {
      "say": "and the crowd went wild.",
      "set": "track", "join": "whip",
      "layers": [{"img": "crowd", "x": 540, "y": 1300, "h": 900, "eyes": "happy", "enter": "bottom"}]
    }
  ]
}
```

## Shot fields
- `say` (required): the exact words of this shot, in script order. All shots together = the whole script, every word once (the checker stops on the first mismatch and says where).
- `set`: an image key for the background. Leave it out for a full-scene picture used as a layer.
- `cam`: `[[x, y, zoom], [x, y, zoom]]` = where the camera looks and how close, at the shot's start and end (eased). Zoom 1.0 shows the whole frame; 1.15 is a gentle push. Or `[{"at": "word", "v": [x, y, zoom]}, ...]` for keyed moves.
- `punch`: words that snap the zoom in by 14 % (or `{"at": "word", "amt": 0.25}`), with 2 blur frames. **2–4 a minute at most**, on a number or the punchline.
- `shake`: `[{"at": "word", "amt": 18, "dur": 0.35}]`: avoid (Voggle ≤ 0.7/min). Prefer `jolt`.
- `jolt`: `[{"at": "word", "frames": 2, "dir": "h"}]` a whole-frame smear (directional blur + offset) on a hit, an entry or a cut.
- `join`: how the shot comes in: `cut` (default) or `whip` (fast slide with blur; `whipDir` 1 or -1). `flash` is not in the reference: it becomes a smear jolt unless the Short sets `"allowFlash": true`.
- `grade`: `natural`, `warm` (default), `gold`, `cold`, `grey`, `night`, `red`. Change it with the mood (money → cold, a sad beat → grey, danger → red, night).
- `layers`: cut-out people and props, drawn in order of their `y` (lower on screen = in front) unless `z` is given.
- `sfx`: `[{"at": "word", "file": "sfx/<file>.mp3", "volume": 0.5}]`.
- `fx` (sprites, T9): `[{"type": "rain|burst|toss|puff|fall|bloom|rise", "img": "coin_single", "at": "paid", "x": 540, "y": 1200, "size": 120, "count": 10, "dur": 2}]`. `toss` takes `from`, `to`, `arc`; `"coin": true` spins it edge-on; `glyph` instead of `img` draws a character (♪, !).
- `gfx` (graphics, T10): `{"type": "pin", "at", "x", "y"}`, `{"type": "route", "at", "from": [x,y], "to": [x,y], "dur": 1.2}`, `{"type": "write", "at", "text", "x", "y", "size", "pen": "hand_quill", "dur": 1}`, `{"type": "stamp", "at", "text", "x", "y", "size"}` (a seal that pops in 3 frames; sits on the screen).
- `light` (T11): `[{"type": "dim|glow|flicker|blink|flash|ramp", "at": "word", "dur": 0.6, "amt": 0.6, "to": "grey"}]` (`ramp` = change grade inside the shot; `flash` = a camera flash inside a shot, not a transition).
- `setSwap`: `[{"at": "word", "set": "other_set"}]` swaps the background (lights off/on, before/after).

## Layer fields
- `img`: image key. `x, y`: where the bottom-centre of the picture stands. `h`: its height in px. `flip`, `rot` (degrees).
- `eyes`: expression for every face in this picture: `neutral`, `bored`, `deadpan`, `surprised`, `shocked`, `angry`, `sad`, `sceptical`, `sideeye`, `sly`, `happy`, `worried`, `asleep`, `dead`, or `none` (no eyes). A list gives one per face, left to right as found. Eyes and caption are Voggle-exact (STYLE_SPEC §3.4); there are no eye styles to pick.
- `mouth`: a drawn mouth, only for a strong emotion (about 1 face shot in 4): `laugh`, `o`, `teeth`, `wavy`, `flat`, `frown`. Leave it out for the real mouth; expressions never draw one.
- `expr`: `[{"at": "word", "eyes": "shocked"}]` changes the expression on a word.
- `moves`: `[{"at": "word", "to": {"x", "y", "h", "rot"}, "dur": 0.35, "ease": "out", "arc": 200}]` (`ease`: inout, in, out, linear, back; `arc` lifts the path for a throw). Fast moves get motion blur. Don't glide whole characters: use `walk`, `wobble` or a swap.
- `wobble` (T2): a preset name for the whole shot, or `[{"preset", "at", "until" | "dur", "amt", "pivot": "feet|face|top|center"}]`. Presets: `rock`, `rockfeet`, `hop`, `hover`, `shake` (head "no"), `knock`, `laugh`, `sway`, `pendulum`, `poster`, `step`, `gentle`, `settle` (after a drop), `jitter`, `thrash`, `panic`, `bob`, `pump`, `press`.
- `walk` (T3): `[{"at": "word", "scale": 1.1, "dx": 0.05, "dy": 0.02, "dur": 0.84}]` fake walk = scale + drift + step bob (scale < 1 walks away).
- `stretch` (T4): `[{"at", "region": [x0, y0, x1, y1], "sx": 1.1, "sy": 1.1, "dx", "dy", "dur": 0.3, "count": 3, "every": 0.25}]` a feathered region of the picture (fractions) pulses; the rest stays still.
- `loop` (T5): `{"img": "drummer_b", "every": 0.15, "at", "until"}` two-drawing flipbook.
- `exit`: `left`, `right`, `up`, `down`, `flyat` (flies at the lens, 0.42 s), `shrink` (walks away), with `exitAt`, `exitDur`. `enter: "pop"` blooms in from 0.3× with overshoot.
- `mouths` (T12): `[{"at": "word", "mouth": "o"}]` mouth changes on words; `"none"` = the real mouth.
- `prop: true` marks a hand or prop layer (counted as a layer move); `fg: true` puts a cut-out in front, pushed faster and soft (parallax).
- `swap`: `[{"at": "word", "img": "other_pose", "smear": true}]` swaps the picture on the word (T1), behind a 2-frame smear unless `"smear": false`.
- `enter`: `left`, `right`, `bottom`, `top`, `drop` (falls in), with `enterAt` a word.
- `bob: false` stops the gentle breathing; `shadow: false` removes the drop shadow; `fade: [fromFrame, toFrame, fromOpacity, toOpacity]`.

## Motion
Most effects are added by the auto-director from the words and the story's `motion` block: read `motion.md`. Check `out/EFFECTS.md` (rates vs Voggle) and `out/DIRECTOR.md`.

## Video clips (not used in this style)
Voggle uses no AI video, so the skill doesn't either. The engine can still play one: an image key can point to an `.mp4` (a Higgsfield image-to-video clip, see `pictures.md`). Use it like a full scene: `{"img": "clip_s09", "x": 540, "y": 1920, "h": 1920, "shadow": false, "bob": false, "eyes": "deadpan"}`, with no `set`. It plays from the shot's first frame, muted. Faces are tracked on every frame, and `eyes` can be a list in track order (`media/img/<clip>.faces.json`, `faces[]`). Keep the shot shorter than the clip.

## Faces
`make.mjs` finds faces in every picture (`media/img/<name>.faces.json`). If a face is missed or wrong (a painted face, a turned head), place it by hand: write the file with `"manual": true` and the eye centres, eye width, eye gap, mouth centre and width in the picture's pixels. Profiles and backs of heads get `"eyes": "none"`.

## Own voice
Record in a quiet room, no pauses needed. Time it with whisper (`whisper-cli -m <model> -ml 1 -sow -oj media/voice.wav`) and turn the result into `media/words.json` (`[{"w": "The", "s": 0.12, "e": 0.25}, ...]`), one entry per script word.
