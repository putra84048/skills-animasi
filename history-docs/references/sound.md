# Sound

Every film comes with desk sounds that follow the picture: a soft paper slap when a print or card lands and the red pin
pushing in, the typewriter typing every tape, card and quote letter by letter (a soft carriage zip after a long line),
the stamp, the red pen, the red string pulled taut, numbers and dates rolling, the case folder turning at each chapter,
soft air under the long camera moves, and pins and red routes on the maps. Each living prop has its own sound: the candle's
match, flame and blow-out, the clock's sweep and ticks, the ship's creaks and water, the train's chug and whistle, the
gunshot, the snow wind, the compass needle, the hourglass, the fire and the coins. The skill makes them itself, in code, so
there is nothing to download and nothing to license. They sit well under the narrator, every hit is a slightly different
take so repeats never sound the same, and the props that keep sounding (flame, water, steam, wind, sand, fire) are seamless
loops at least 14 dB under a slap.

`make.mjs` places them from the same timing as the picture and mixes them with the voice to -14 LUFS with the
true peak under -1.5 dBFS. Nothing to do: render as usual.

Have Epidemic Sound? Connect it in Claude and the skill uses Epidemic sound effects.

## Settings in doc.json
| Key | What |
|---|---|
| `"sound": false` | No desk sounds: the voice alone. |
| `"sfxGain": -14` | How far the sounds sit under the voice, in dB. -10 is more present, -18 quieter. |
| `"projector": false` | Turns off the film projector sound (a soft gate clatter, mains hum and hiss 30 dB under the voice) that runs under the whole film by default. |
| `"room": true` | A quiet room and paper tone under the whole film instead of the projector. |
| `"bedGain": -30` | How far the projector or room bed sits under the voice, in dB. |

## Listen to the set
- `node tools/sfx.mjs preview projects/<slug>/sounds/preview` writes one WAV per sound (three takes each, 8 s of each loop).
- `node tools/sfx.mjs list` prints every cue type, what it follows on screen, and its Epidemic Sound search words.

## Which sound follows what
| Cue | On screen | Epidemic search words |
|---|---|---|
| `slap` | a print, card, quote, calendar leaf or map sheet lands on the desk | photo dropped on desk, paper drop on table |
| `pin` | the red pin pushes into a print, card or map; a place pops on a map | push pin into cork, thumbtack |
| `type` | a tape, card, label, place name or quote types on, one key per letter | typewriter typing, typewriter keys |
| `stamp` | the rubber stamp slams | rubber stamp, stamp on paper |
| `ring` | the red pen circles a detail or underlines a quote | pen circle on paper, marker pen stroke |
| `string` | a red string pulls taut between two pins | string pluck, rope twang, thread pulled tight |
| `roll` | a counter, a year or a calendar day rolls to its value | mechanical counter, number wheel spin, odometer roll |
| `page` | the chapter folder slides away, the next one slides in | paper sheet slide, page flip |
| `whoosh` | the camera makes a long glide or a map flight | soft air whoosh, subtle swish |
| `route` | a red route draws on the map | pen writing on paper, pen scratch on paper |
| `match` | candle: the match strikes | match strike, lighting a match |
| `flame` | candle: burns while lit (loop) | candle flame, candle burning |
| `blowout` | candle: goes out | blow out candle, candle extinguish |
| `sweep` | clock: the minute hand sweeps to the time | clock hands winding, clock gear ratchet |
| `tick` | clock: ticks each second after the sweep | clock tick, pocket watch tick |
| `whirr` | clock: the hands spin (`spin`) | clockwork whirr, gear mechanism spin |
| `creak` | ship: the hull creaks | wooden ship creak, boat hull creak |
| `ship` | ship: water laps at the hull (loop) | water lapping boat, waves on hull |
| `train` | train: the steam chug (loop) | steam train chugging, steam locomotive |
| `whistle` | train: one whistle as it arrives | steam train whistle, locomotive whistle distant |
| `gunshot` | gunshot: the shot | old pistol shot, single gunshot room |
| `wind` | snow: soft cold wind (loop) | cold wind, winter wind soft |
| `compass` | compass: set down, the needle swings to rest | compass needle, small metal rattle |
| `flip` | hourglass: flipped over | hourglass turn over, wooden clunk |
| `sand` | hourglass: the sand runs (loop) | sand pouring hourglass, sand trickle |
| `fire` | fire: crackling flames (loop) | fire crackle, campfire crackling |
| `coin` | coins: each coin lands, one by one | coin drop on table, single coin clink |
| `room` | the room tone (only with `"room": true`) | quiet room tone, library ambience |
| `projector` | the film projector under the whole film (default) | film projector running, 16mm projector |
| `beep` | a small beep as the red highlight word of a board label types | soft beep, ui beep short |
| `flyover` | map: a plane flies over (engine drone bending down as it passes) | propeller plane flyby, ww2 bomber flyover |
| `tank` | map: a tank rolls (rumble and track clanks) | tank tracks moving, tank engine rumble |
| `mapburst` | map: a burst lands (pop and crackle) | distant explosion, artillery impact |
| `whip` | a map arrow sweeps; a whip or slide chapter cut; the fastest point of a map flight or a long pull-back | whoosh swipe short, whip swish |
| `boom` | under a verdict stamp, a hero year landing and every shot; a cannon (`"cannon": true` on a gunshot) | cinematic boom, low impact boom |
| `bell` | typewriter: the carriage bell after a long label (16+ letters, at most one every 5 s) | typewriter bell, typewriter ding |
| `riser` | a rising air 0.6 s into each big light-burn (stamps, hero dates, chapter changes) | short riser whoosh, reverse whoosh |

A looping prop sounds from its landing until its `untilAt` word, or for its `for` seconds (8 by default); a candle
burns until its `outAt` word.

## Epidemic Sound (when the connector is in this Claude)
Do this only when the Epidemic Sound tools `SearchSoundEffects` and `DownloadSoundEffect` are available. Without them,
the film uses the skill's own sounds; say nothing about it.

1. Run `node tools/sfx.mjs list` for the cue types and their search words.
2. For each cue type, call `SearchSoundEffects` with `query: {term: "<search words>"}` and `first: 10`. Use
   `filter: {duration: {max: 1500}}` (milliseconds) for the hits (`slap`, `pin`, `stamp`, `string`, `match`, `blowout`,
   `tick`, `creak`, `whistle`, `gunshot`, `flip`, `coin`),
   `filter: {duration: {min: 1000, max: 6000}}` for the strokes (`type`, `ring`, `roll`, `page`, `whoosh`, `route`,
   `sweep`, `whirr`, `compass`), and `filter: {duration: {min: 5000}}` for the loops (`flame`, `ship`, `train`, `wind`,
   `sand`, `fire`). For `room`, only when `"room": true`: `filter: {duration: {min: 30000}}`.
   Try the next search words of the cue when the first give nothing that fits.
3. Pick one natural, quiet, single sound per cue: one paper drop, one stamp, one page turn, one coin. For `type`, a
   steady run of typewriter keys with no bell; for a loop, an even stretch with no single loud event. Skip anything
   cartoonish, electronic, musical, or with several hits or a voice in it. The titles and tags tell you; prefer the plainest.
   One or two picks may also go in a list for a cue (the takes rotate between them).
4. Call `DownloadSoundEffect` with `id: "<the sound's id>"` and `options: {fileType: "WAV"}`. It returns `assetUrl`.
   Save it: `curl -L -o projects/<slug>/sounds/<cue>.wav "<assetUrl>"` (one file per cue: `slap.wav`, `type.wav` ...).
5. Write `projects/<slug>/sounds/sounds.json`, one entry per downloaded cue:
   ```json
   {
     "slap":  {"file": "slap.wav",  "title": "<Epidemic title>", "id": "<Epidemic id>", "source": "Epidemic Sound"},
     "stamp": {"file": "stamp.wav", "title": "<Epidemic title>", "id": "<Epidemic id>", "source": "Epidemic Sound"}
   }
   ```
   A cue with more than one file: `"slap": [{"file": "slap.wav", ...}, {"file": "slap_2.wav", ...}]`.
6. Run `node tools/sfx.mjs credits projects/<slug>`. It writes the Sounds section of the project's `CREDITS.md`
   (cue, file, title, id); `make.mjs` refreshes it on every render.
7. Render as usual. Each cue type with a file in `sounds.json` plays that file (silence in front trimmed, its hit lined
   up on the picture, level matched to the set, strokes cut to the length of the stroke, loops crossfaded end to start
   and run for as long as the prop sounds); every other cue plays the skill's own sound. An older `"ticks"` entry plays
   as `roll`.

To go back to the skill's sounds for a cue, remove its entry from `sounds.json`.

## Credits
- The skill's own sounds: "Sounds made by the skill" (written to `CREDITS.md`).
- Epidemic Sound files: listed in `CREDITS.md`, and covered by the user's Epidemic Sound subscription.
