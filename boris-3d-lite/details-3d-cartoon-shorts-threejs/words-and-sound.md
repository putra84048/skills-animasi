# Words on screen and sound

### Words on screen

- Inter ExtraBold 800 (or similar), white #ffffff, 72 px at 1080x1920, 86 px at 1920x1080.
- Black #000000 outer stroke 0.2 x size (14 px), round joins; a thin white stroke 0.055 x size on top; shadow rgba(0,0,0,0.45), blur 0.18 x size, offset down 0.06 x size.
- Centred; middle at 70.5 % of the height (9:16) or 80 % (16:9). The band 66 to 76 % of the height, 20 to 80 % of the width, never holds a face, eyes or key prop.
- 1 to 2 words, max 15 characters; a short function word ("a", "the", "to") glues to the next; break at sentence ends and commas.
- On 3 frames before the first word, swapped instantly (no animation), held to the next caption if the gap is under 0.7 s, else cleared 0.35 s after the last word. No highlight colour: emphasis comes from the face and the picture. Drawn over transitions too.
- In-world signs: 4 words or fewer, dark text on a light board, labels fade in over 3 to 6 frames.

### Sound

- Narrator: warm, dry, a little mischievous, about 215 words a minute (205 to 240), 125 to 160 words for 35 to 45 s; pauses 0.2 s at sentence ends, 0.18 s at commas, never over 0.3 s; one 0.5 s beat per short, filled with an effect. The hero never speaks.
- SFX only on visible events: 3 to 5 in the first 5 to 8 s, then one every 3 to 5 s (12 to 20 a minute). Under the voice: impacts about 10 LU, pops and whooshes 15, foley 16, landing dings 20, UI ticks 22.
- Built-in cue names map well: `pop` (a prop appears), `thud` (landings), `whoosh` (real camera rushes, throws, whips, zooms), `click` (buttons), `tick` (under a rolling counter), `ding` (a counter lands), `blip` (screens), `riser` (rare build into a reveal). Splashes, coins, doors, glass: CC0 files in `assets/`.
- No music by default; if asked, a bed about 18 LU under the voice, constant. Final mix about -14 LUFS.
