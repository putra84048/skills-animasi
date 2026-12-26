# Sound

The sound is made after the picture, by `tools/sound.mjs` (the render calls it; `make.mjs <project> --mix` re-does only the sound in about 20 s). You never place sounds by hand: they are cued from the events the engine already put on screen, so every Short gets them.

## The three layers
1. **Voice** on top, untouched.
2. **Music bed:** one steady, quiet, quirky track (no vocals, no drops, no long intro). It sits 21 dB under the voice's speaking level, comes up 5 dB after the last word, and fades out over the last 1.2 s. Leading silence in the file is skipped; a short track loops with a 1 s crossfade.
3. **Effects, "felt, not heard":** short, dry, single hits, every one below the voice. At most one every 0.3 s; when two collide the stronger class wins.

## Which event gets which sound

| Class | Cued by | Level vs voice |
|---|---|---|
| whoosh | whip-pan cut (`join: whip`), set swap | −11 dB |
| swish | smear on a pose swap, a thrown prop | −14 dB |
| thud | punch-in, whole-frame jolt, shake | −9 dB |
| pop | map pin landing, burst | −12 dB |
| stamp | stamp landing on a document | −7 dB |
| scribble | handwriting, route line (−4 dB more) | −16 dB |
| poof | dust puff | −12 dB |
| coins | coin rain, a coin toss | −12 dB |
| splash | spoken word: water, sea, river, splash, drown, sank… | −8 dB |
| crash | spoken word: crash, smash, shattered, collapsed… | −8 dB |
| boom | spoken word: cannon, gun, shot, fired, exploded… | −8 dB |
| bell | spoken word: bell, bells | −12 dB |

Plain pose swaps, wobbles, blinks, mouth flaps and light changes get no sound: they happen too often and would turn into noise.

"Level" is the loudest 100 ms of the effect against the voice's average speaking level, so every file lands at the same felt loudness whatever its own volume. Whooshes and swishes are lined up by their peak (the loudest moment hits the cut); everything else by its first sound.

## The master
Two-pass loudness normalisation to **−14 LUFS integrated, true peak −1.5 dBTP aimed (lands at −1.2 to −1.5)** (YouTube's level). `out/SOUND.md` lists every cue (time, shot, class, why, file) and the measured result. Check that it reads about −14 LUFS.

## Where the sound files come from
Files are found by class name: `<project>/media/sfx/<class>_<n>.(wav|mp3)` first, then the skill's `sounds/<class>_<n>.(wav|mp3)`. Two different files per class are used in turn. Music: `short.json` → `sound.music`, else `<project>/media/music.mp3`, else the first file in `sounds/music/`.

The skill ships without sound files. The first time a Short needs sound, go down this list:
1. **Epidemic Sound connector connected:** search and download two files per class with the brief in the table's "Cued by" column (short, dry, single hit, no music or voices), and one music bed (quirky, sparse, steady, no vocals, 90–120 BPM, at least 100 s). Save them as above.
2. **The user has their own files:** ask for the folder, copy them and rename them by class.
3. **Otherwise, ask the user once** which of these they want:
   - **Free sites:** search free sound sites for each class and one music bed. Before saving a file, open its licence page and check that it allows use in monetised videos. If it needs no credit, note that; if it needs a credit, copy the exact credit line. Skip anything "non-commercial", "personal use" or unclear. Download only from the site's own download link, save the file as `<class>_<n>.<ext>` (music in `sounds/music/`), and write one row per file into `sounds/SOURCES.md`: file, class, title, site, page URL, licence, and the credit line or "no credit needed". Tell the user every credit line to paste into the video description.
   - **Generated:** `node $SKILL/tools/synth.mjs` makes every class (2 variants each) and a simple 8-bar music loop in code, in about 2 seconds, with no downloads and no licence. **They sound more 8-bit and less natural** than recordings. It never overwrites a file that is already there, so a mix of real and generated sounds works.
   - **No sound:** the Short keeps the voice; a missing class is skipped.
Files stay in `sounds/` for every later Short.
**AI sound effects vs code-made ones.** Never use AI-generated sound effects (an AI model that makes audio from a text prompt, e.g. ElevenLabs or Higgsfield sound effects): they cost credits and drift in style from Short to Short. The "Generated" route above is different: `synth.mjs` builds each sound from plain sine waves and noise with fixed recipes, so it is free, offline, the same every time, and not AI. It just sounds more 8-bit.

## short.json → "sound" (all optional)
```
"sound": {
  "music": "bed_2.mp3",      // or false for no music
  "musicRel": -21,           // dB under the voice
  "musicStart": 12.0,        // start the track here (s)
  "sfx": false,              // no effects at all
  "sfxGain": -2,             // all effects quieter (dB)
  "off": ["s14", "bell"],    // no effects in these shots / of these classes
  "add": [{"t": 41.2, "class": "crash", "shot": "s30"}]   // one extra, at a time in seconds
}
```
`"sound": false` keeps the voice alone. `make.mjs --nosound` does the same for one render.
