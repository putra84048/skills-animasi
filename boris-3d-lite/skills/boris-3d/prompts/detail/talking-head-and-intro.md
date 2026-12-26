# Talking-head recut + Intro edit — Boris 3D prompt detail (P65–P68)

Full prompt entries P65–P68: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## Talking-head recut

### P65 Full tutorial recut

- Makes: a tight, verified edit of a raw tutorial recording with every restart and dead stretch removed
- Route: ffmpeg + overlay page
- Settings: source resolution and fps, 20 ms crossfades, -55 dBFS gated threshold, playback <= 15 s, no overlays

~~~text
Make a finished edit of my raw recording: [FILES: tutorial_raw.mp4 (screen + good mic) and cam_a.mp4, cam_b.mp4]. Goal: [GOAL: a 15 to 20 minute tutorial on building a budget spreadsheet, drop the warm-up chatter].
What to make: one edited screen file and one continuous facecam file, same length, same start, plus a 32-bit float WAV master and script.md.
Look: picture untouched, source resolution and frame rate, no zooms, no transitions, hard cuts only. Encode x264 CRF 16, 24-bit PCM audio.
Scene / Shots: build the edit script-first. Read the whole per-utterance transcript in order and list only the sentences the viewer needs, each from its LAST clean take, only the words I meant. Drop echoes, thinking aloud, waiting commentary, reactions that say nothing, fragments, transitions said twice, other-language lines, off-mic talk. Keep every fact, number, price and call to action. Obey spoken orders in the recording such as "cut this part". Keep screen playback only for what must be seen, 8 to 15 s each.
Motion: none. Every cut sits on the quietest 10 ms frame near a word edge; never clip a word ending or a soft first sound; remove in-sentence gaps over 150 ms; 20 ms equal-power crossfade at every join.
Words on screen: none.
Sound: speech threshold -55 dBFS if my mic is gated, else 15 dB over the noise floor. No music, no effects, no loudness change.
Checks: before rendering video, read the edit back against script.md and fail on any filler, doubled word or more than 120 ms of sound that is no kept word; scan every join for clicks. After rendering, frame counts must equal duration x fps exactly, lipsync of each camera within half a frame, and show me a contact sheet of 4 points plus every camera switch. Report raw length to edited length, takes used, playback kept, factual slips you noticed but did not fix.
~~~

### P66 Short clip with captions

- Makes: a 45 to 60 s vertical clip cut from one long talk, with burned word captions and a name plate
- Route: ffmpeg + overlay page
- Settings: 1080x1920, 30 fps, 45 to 60 s, centre crop of the speaker, keyed caption overlay

~~~text
Make a 45 to 60 second vertical clip from my long recording [FILE: garden_talk.mp4] about [MOMENT: why I stopped watering my tomatoes every day].
What to make: 1080x1920 at 30 fps, the speaker centre-cropped from the 16:9 source (crop 608x1080 around the face, scale to 1080x1920), one MP4 with sound.
Look: footage untouched apart from the crop. Hard cuts only, no zoom bounce, no shake, no transitions.
Scene / Shots: find the strongest continuous answer to the moment above. Open on the sentence that states the point, then the reasons, then one closing line. Use each sentence's last clean take, only the words meant; remove restarts, ums, inhales and pauses over 150 ms with 20 ms crossfades at every join, cuts on the quietest 10 ms frame. Never cut a word ending.
Motion: captions swap instantly on each word group, no pop or bounce. A name plate enters at 1.0 s: a 260x10 px accent rule `#34C759` grows from the left in 0.6 s, the name slides up from a mask in 0.7 s, decelerating; it leaves upward at 5.0 s in 0.45 s, accelerating.
Words on screen: captions 2 to 4 words each, bold sans 64 px white `#FFFFFF` with a 6 px `#111111` stroke, centred at 78 % of the height, each group on screen 3 frames before its first word, held until the next group, cleared after a pause over 0.7 s. Name plate text: [NAME: Mara Ellison, allotment grower], 72 px bold over 40 px medium `#E5E5EA`, left edge at x 80, y 1500. No soft shadows, solid shapes only so the overlay keys cleanly.
Sound: original voice only, levelled to about -14 LUFS, true peak -1 dBTP. No music.
Checks: show me one test frame at 2.0 s with the plate and a caption before rendering, and a 12-frame sheet of the final. No caption may cover the mouth; no green fringe on caption edges.
~~~

## Intro edit

### P67 Full intro with glass cards

- Makes: a 30 to 45 s on-camera intro with 6 to 8 glass UI cards, one zoom per beat and a keyed sound pass
- Route: ffmpeg + overlay page
- Settings: 1920x1080, source fps, clip length, plate drawn in page, one accent, no music

~~~text
Make a finished intro from my on-camera read [FILE: intro_take3.mp4] for a video about [TOPIC: how I cut my grocery bill in half in three months].
What to make: the same length as the read (splice out false starts only, 20 ms crossfades), 1920x1080 at the clip's frame rate, footage untouched apart from zoom.
Look: graphics sit beside me, never on my face: measure the face-and-hands box from 8 stills first. Dark glass cards: radius 20 px, fill rgba(28,28,30,.78), 20 px backdrop blur, 1.5 px inner stroke rgba(255,255,255,.18), shadow 0 12px 30px rgba(0,0,0,.35). Inter: headlines 86 px bold, tracking -0.02 em; labels 24 px medium `#8E8E93`. White text, one accent: `#FF9500` if my room is warm, `#007AFF` if cool.
Scene / Shots: one card per spoken thought, 6 to 8 cards, each visualising the idea rather than captioning it: a receipt card whose total counts down from 412 to 198, chips for three habits, a bar that drains, a weekly calendar ticking off. Leave the frame clean on personal lines and the first second.
Motion: entrances cubic-bezier(0.08,0.98,0.18,1), 0.67 to 1.0 s, starting 0.08 s before the stressed word; exits cubic-bezier(0.70,0,0.84,0) in 0.45 s; repositions cubic-bezier(0.70,0,0.30,1). Word ramps: 0.5 s per word, 0.085 s stagger, 0.12 em blur only. The next card starts at the midpoint of the previous exit. Anything held over 1.5 s drifts 12 px. Zoom: punch to 106 % in 0.45 s on two key words, drift to 108 %, release in 0.7 s; final push to 112 % into the cut. No shake, no crossfades, no glow, no bounce.
Words on screen: headlines 5 words per line at most, 2 lines max, left-aligned in the free column, 100 px from every edge at full zoom.
Sound: my voice plus short effects on moves: whoosh on each card's fastest moment, click on each landing, ticks under the counter, one soft thud on the big number. Effects 12 to 20 dB under the voice. No music.
Checks: show me stills at every landing and every zoom peak before rendering; nothing inside my face box.
~~~

### P68 Counter card beat

- Makes: a single 6 to 9 s beat: a stat card slides in, counts up on the spoken number, holds, exits
- Route: ffmpeg + overlay page
- Settings: 1920x1080, 30 fps, 6 to 9 s window of the clip, right column card 560 px wide, one punch-in

~~~text
Make one 6 to 9 second beat over my clip [FILE: intro_take3.mp4] from [WINDOW: 14.2 s to 22.0 s], where I say [LINE: "we went from zero to twelve hundred subscribers in one winter"].
What to make: 1920x1080 at 30 fps, exactly that window, my footage untouched apart from one gentle zoom.
Look: one dark glass card in the free right column (x 1280 to 1810, centred on y 520), 560 px wide, radius 20 px, fill rgba(28,28,30,.78), 20 px backdrop blur, 1.5 px inner stroke rgba(255,255,255,.18). Inside: a 24 px medium label "Subscribers" in `#8E8E93`, a 150 px bold tabular number in white, a 17 px tall progress bar track rgba(255,255,255,.14) filling in accent `#34C759`, and a small pill "one winter" with a 13 px green dot.
Scene / Shots: the card is the only graphic; my face box stays clear.
Motion: the card enters from the right 0.45 s before "zero": from x +110 px, y +30 px, rotation 3 deg, scale 0.96, 0.8 s with cubic-bezier(0.08,0.98,0.18,1), opacity only over the first 5 frames. The number counts 0 to 1200 with the same ease, running from "zero" to the end of "hundred". The bar fills with it. The pill slides up from a mask on "winter". While holding, the card drifts 12 px left. Exit right in 0.45 s with cubic-bezier(0.70,0,0.84,0) on the last word plus 0.3 s. Camera: punch to 105 % on "twelve" in 0.45 s, origin between my face and the card, drift to 106.5 %, release in 0.7 s before the exit.
Words on screen: only the card content; no captions.
Sound: whoosh peaking 0.1 s into the entrance at -26 dB, panned right; quiet ticks under the count, rising slightly, -30 dB; a click when the pill lands, -24 dB; a soft whoosh on the exit, -29 dB.
Checks: show me frames at the card landing, at "twelve" and mid-exit before rendering.
~~~
