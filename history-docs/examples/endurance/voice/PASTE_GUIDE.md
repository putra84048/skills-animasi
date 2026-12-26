# Making the voice (free, by hand, about 1 minute per chunk)

1. Open **Google AI Studio** in your browser (aistudio.google.com) and sign in with your Google account.
2. Open the **speech generation** playground (Generate speech). Pick **single speaker**.
3. Voice: pick **Charon** (or any voice you like; use the same one for every chunk).
4. Paste the style instruction from `voice/STYLE.txt` into the style / instructions box once:
   > Read this like a calm history documentary narrator: measured, unhurried pace, low warmth, clear diction. Pause briefly at every full stop. Read every word exactly as written; do not add or skip anything.
5. For each chunk below: paste the whole text of the file, press Run, listen, then **download** the audio.
   Rename the download as shown and put it in this project's `voice/` folder.

| # | Chapter | Paste this file | Characters | Save the download as |
|---|---|---|---|---|
| 01 | Into the Ice | `voice/paste_01.txt` | 315 | `voice_01.wav` |
| 02 | The Ship Is Lost | `voice/paste_02.txt` | 377 | `voice_02.wav` |
| 03 | The Open Boat | `voice/paste_03.txt` | 340 | `voice_03.wav` |
| 04 | All Saved | `voice/paste_04.txt` | 291 | `voice_04.wav` |

6. When all files are in `voice/`, tell Claude "voice is in". It runs `node tools/voice.mjs import projects/endurance`,
   which checks every chunk arrived, trims the start and end close to the words, shortens any pause over 0.4 s to 0.4 s
   (the film never goes quiet for more than half a second) and builds from there.

Names are already respelled for the voice where needed (see `names` in doc.json). If a name still comes out wrong,
change its spelling in doc.json `names`, run `node tools/voice.mjs prep projects/endurance` again and redo that chunk only.
