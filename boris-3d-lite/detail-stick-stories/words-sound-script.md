# Stick stories — words, sound, script (full)

Detail for `stick-stories.md` (S09). Open with `muse.read` when building that part.

### Words on screen

- Burned captions are OFF by default in this style (the pictures carry the words: pills, labels, counters). If the user wants them: Open Sans 800, 46 px at 1920x1080 (64 px on 9:16, my own scaling), cream #fbefdd fill, outline #1a1210 at 0.16 x size, centred at 86 % of the frame height (inside the bottom bar edge it sits just above the picture's bottom), 4 words per caption, no highlight word. On 9:16 move them to 72 % so they clear the lower UI.
- Every spoken number appears on screen in its shot, in digits, landing on its word ("seventy" -> 70).
- Title: "WHAT IF YOU ..." in two lines of Open Sans 800 caps, cream with an amber second line or a soft glow, centred over a striking frozen wide, a boom under it; lands by 12 to 30 s.
- Time and place labels in a corner (never full screen): "TUESDAY - 8:14 A.M." (write a plain hyphen or a middle dot).
- End card (8 to 11 s): the cast in a ring of light on a night background, the question in cream + amber caps.
- Graphics text: caps, wide tracking on small labels, spelled right, invented names only.

### Sound

- Narrator: calm, low, close, deadpan on jokes, slower and quieter on emotional beats; fast inside a sentence (185 to 200 wpm) with about 0.75 s between sentences and real silences, so the whole video runs at about 100 wpm. Voice only 30 to 40 % of the runtime. Character voices are level-matched to the narrator.
- Effects on VISIBLE events only, 15 to 25 a minute (35+ in action runs), at least 0.4 s apart: a high tick (2.3 to 3.3 kHz, 30 to 60 ms) on every pill, tag, label, counter step and HUD pop (use the tools' `blip` or `tick`); `whoosh` on scene-changing cuts that fall in a pause; `click`, `pop`, `thud` on hand actions in inserts; footsteps on walks; a deep boom with a 1.2 to 1.8 s `riser` before it on reveals, the title and act changes (10 to 20 a video); `ding` for notifications. Other sounds (doors, rain, crowd, heart monitor) from CC0 files in the project's assets.
- Music: soft, melodic, mid-tempo, no strong beat, mellow (little above 6 kHz), near-mono; one cue per story section (playful, warm, tense, mystery); the bare music sits about 19 dB under the voice, music plus effects about 15 dB under it, never closer than 14 dB. Almost no ducking (under 1 dB). Drop to silence 1 to 3 times (5 to 20 s) at the darkest or most shocking moment; swell into montages, the reunion and the sequel hook. A room tone runs under everything about 30 dB below the voice; pauses are never dead silent.
- Loudness: the reference mixes measured -15 LUFS integrated, true peak -1.5 to -1.8 dBTP; the shared mix (K5) lands about -14 LUFS, which is fine.

**The script ("What if you..." structure).** Premise: "What if you..." + ONE extreme, quantified condition applied to an ordinary life. Spine: the power isolates you, a loved one is hurt by something the power could not foresee, you use the power for someone else, the missing spark returns; then a twist or sequel hook and one question to the viewer.

| # | Beat | 8:00 version | Words | 90 s version (my scaling) |
|---|---|---|---|---|
| 1 | Hook: 6 to 8 concrete fragments of the condition in daily life, deadpan punchline | 0:00-0:20 | 40 | 0:00-0:08 |
| 2 | Fact frame + premise: a real number, then the extreme number; title | 0:20-0:35 | 25 | 0:08-0:14 |
| 3 | Rules + world; 2 tiny dialogue exchanges; the HUD counter appears | 0:35-1:15 | 85 | 0:14-0:24 |
| 4 | "Plus," montage of fun consequences, + icon, prediction tags | 1:15-2:20 | 140 | 0:24-0:36 |
| 5 | "Minus," / "The catch?": one real science fact, an analogy, - icon | 2:20-3:20 | 120 | 0:36-0:46 |
| 6 | Heart: the loved one's small sacrifices | 3:20-3:55 | 60 | 0:46-0:52 |
| 7 | Inciting hit on the loved one, mostly dialogue; music drops | 3:55-4:35 | 80 | 0:52-1:00 |
| 8 | Low point + moral choice (two option pills) | 4:35-5:05 | 50 | 1:00-1:05 |
| 9 | Action: the power used outward; maps, timer, scope bars | 5:05-6:15 | 110 | 1:05-1:17 |
| 10 | Payoff + twist; news chyron, counter montage | 6:15-6:55 | 60 | 1:17-1:23 |
| 11 | Resolution: warm wide, a callback paid | 6:55-7:30 | 70 | 1:23-1:27 |
| 12 | Sequel hook + the question + comment ask over the end card | 7:30-8:00 | 40 | 1:27-1:30 |

- Words: 850 (+-50) for 8:00 (about 600 narrator + 250 dialogue) plus about 115 s of written silences; a 90 s short is about 150 to 170 words. Mean sentence 5.3 words, 30 % are 1 to 3 words, hard cap 17. 10 to 15 questions, most answered at once ("Your test scores? Always 100."). 2 to 4 concrete, oddly specific numbers a minute.
- Second person, present tense ("You close your fist. Everything stops."). The hero has a short name only other characters say. Side characters: 1 to 2 syllable invented names, each with one trait and one prop.
- File format: one sentence per line; `[Name] line` = a character speaks (tag never spoken); `(beat 2s)` = a real silence of that length (31 to 33 short beats of 2 to 4 s per 8 minutes, 2 to 3 long ones of 8 to 14 s at climaxes, a 3 s tail on the end card). Numbers are written as words for the voice and shown as digits on screen.
- Devices: one running counter; prediction tags with percentages; corner time and place labels; Plus / Minus / The catch? / The price? sections; plant and payoff callbacks (at least 3, the strongest in the last 20 %); one news chyron; phone UI for every message; one real fact per section; one side character with a catchphrase; the end question (12 to 21 words, starting 8 to 11 s before the end).
- Storyboard before code: one row per shot with the spoken words, type, literal picture, place + framing, who does what on which word, faces, graphic and its word, camera, transition, sound. Picture mix per 100 shots: 32 inserts (hands, props, screens), 23 face close-ups, 15 one-person acting, 8 two-person, 8 wides, 8 full-frame graphics, 3 title cards, 2 split screens. Word-free shots are 22 to 45 % of all shots. Hook: 7 to 11 shots in the first 15 s.
- Never: self-harm, real people, real brands or channels, any notice that the voice is synthetic.
