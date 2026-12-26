# Words on screen and sound — Roblox-style story shorts (detail)

## Words on screen

- Captions: Nunito Black (900) or any similar rounded open-licence font, 66 px, white #ffffff fill, #141414 stroke 12 px with round joins, a drop shadow rgba(0,0,0,0.55) blur 10 offset y 5 px. Centred at 22 % of the frame height, max width 80 %, line height 1.08, balanced two-line wrap when a chunk is wider than 42 % of the frame.
- Chunking: up to 7 words (typical 3 to 5); break at punctuation once a chunk has 2 or more words, after any sentence end, and at any gap over 0.45 s. A caption holds to the next one's start, at most 0.7 s after its last word. Optional: one emphasis word per sentence in ALL CAPS.
- Captions follow the spoken words exactly (from `words.json`), sentence case, no highlight colour.
- Labels and floating counters (e.g. "x3" over a head, a money counter) are white rounded text with the same stroke, placed below 25 % of the height and never over a face.
- No title cards; the first spoken line is the hook.

## Sound

- Narrator: one bright, fast, deadpan storyteller voice, about 170 to 190 wpm, with dead air removed (no pause longer than about 0.3 s except before a punchline). Characters rarely speak; when they do, the narrator voices the quote.
- The star sound: a deep cartoon boom (about 1.3 s) on each punchline, placed at the end of the punchline word or 0.05 s after, 5 to 10 per short. A heavier bass drop on the single biggest twist, at most once.
- Categories and gains (relative to the boom at 0 dB): meme stingers -6 to -10 dB (a bonk for a hit on the head, a "huh" for confusion, a ding for an idea, a wrong buzzer for a fail, a success chime, a coin sound for money, a bell for a notification); pops -6 dB (things appear or vanish, alternate 3 variants; a small UI ping -10 dB); whooshes -8 to -10 dB (fast camera move, quick cut, big body move or fall, a reverse whoosh that swells INTO a cut, cloth swings for grabs, a slow glide, a power whoosh for flying); impacts -6 to -10 dB (body hits floor, punch, small bump, heavy landing or door slam, a cinematic hit, a crash, breaking glass); risers -10 to -11 dB, 2.6 to 3.9 s long, placed so they END on the twist; fx -9 to -10 dB (glitch for teleport, sparkle for clean or magic, camera shutter, explosion, dizzy spin, slurp for eating).
- Built-in cue names cover the basics (`pop`, `whoosh`, `thud`, `ding`, `riser`, `click`, `tick`, `blip`); for the boom, the bonk and the rest use CC0 sound files saved in the project's assets folder, or synthesize them (a boom = a 45 to 60 Hz sine with a fast pitch drop and 1.2 s decay plus a short noise click).
- Music: an optional light, bouncy bed far under the voice (the mix ducks it); many shorts run with effects only. Loudness about -14 LUFS (K5).
- Script shape (30 to 50 s, about 90 to 150 words): hook line with the rule ("In this world, every time you X, Y happens."), 3 to 5 escalating examples each with a punchline, a twist that turns the rule on the hero, a payoff line. One sentence per beat; 2 to 4 beats per sentence on screen.
