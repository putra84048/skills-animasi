---
name: history-shorts
description: Make a 9:16 history Short (60-160 s) from one true, absurd story told deadpan - realistic cut-out people on period sets, cartoon eyes drawn on every face, one word of caption at a time, a cut every 1-3 seconds, and 2D motion on every shot (pose swaps on words, wobbles, fake walks, stretches, props, sprites, pins; no AI video). Pitches true stories, writes the script, hands you the script to voice on the ElevenLabs website (or record it yourself), times every word, makes every picture with Higgsfield through its MCP connector (plan credits), finds every face and draws the eyes, edits and renders in Remotion, adds a quiet music bed and sound effects cued from the on-screen events (mastered to -14 LUFS), then a fresh review agent checks every shot. Use when asked to make, continue or fix a history Short with this skill, or to install it.
---

# History Shorts

You (the agent) write three things: the story, `short.json` (the shot plan) and the picture prompts. The tools time the voice, find faces, draw eyes, check the plan, render and make a contact sheet. You never write drawing code.

Folder map (`$SKILL` = this skill's folder, usually `.claude/skills/history-shorts/` inside the user's Shorts folder): `tools/make.mjs` (check, contact sheet, render, sound), `tools/voice.mjs` (ElevenLabs narration with word timings), `tools/faces.swift` (finds faces with the Mac's Vision framework), `tools/sound.mjs` (music bed, effects cued from the events, master), `tools/synth.mjs` (makes every sound in code when there are no files), `src/` (the Remotion engine), `tools/direct.mjs` (the auto-director: adds 2D motion from the words), `references/` (the rules: `script.md`, `pictures.md`, `plan-format.md`, `motion.md`, `sound.md`, `look.md`, `review.md`), `sounds/` (the user's own sound files by class, see `sound.md`).
**Each Short is its own folder in the user's Shorts folder** (the folder Claude Code is open in), never inside the skill: `<slug>/` with `script.txt`, `short.json`, `media/` (every picture and sound) and `out/` (checks, sheet, the MP4). Run every tool from the Shorts folder: `node $SKILL/tools/make.mjs <slug> --check`.
Tell the user what each step is doing in plain words, and keep a short checklist (story, script, voice, pictures, faces, edit, sound, review, render) ticking down.

## 0. Install (prompt 1: "install the skill")
1. If the user gave a zip: unzip it so the skill sits at `.claude/skills/history-shorts/` in the current folder (make the folders). Don't put anything else there.
2. `node -v` must be 18 or newer (LTS is safest; newer than 26 can break the browser download). If Node is missing or too old, say so and point to nodejs.org; **ask before installing anything**.
3. In `$SKILL`: `npm install` (under 10 s on a fast line), then `node tools/setup.mjs` (downloads, unpacks and test-starts the 85 MB headless browser, about 30 s). npm's "vulnerabilities" count and the esbuild "install-scripts" note are expected: never run `npm audit fix` (it upgrades Remotion and breaks the skill), and don't approve or re-run anything for esbuild.
4. Mac: the face finder builds itself on first use (needs Xcode command line tools: if `xcode-select -p` fails, ask the user to run `xcode-select --install`). Windows: there is no face finder; you must place faces by hand (`references/plan-format.md`), so say that up front.
5. Higgsfield: check the connector with its `balance` tool. If it isn't connected, tell the user how (README, "Connect Higgsfield") and stop until it is. No key, no billing page.
6. Test: `node $SKILL/tools/make.mjs $SKILL/examples/sample` (a 7-second Short, about 30 s). Report the time and where the MP4 is (`$SKILL/examples/sample/out/sample.mp4`), and the Higgsfield balance. Install done.

## 1. Pick a true story
Pitch 10 true stories as a numbered list: a 4-8 word title, the first line, the true fact underneath, and the source you checked it against. Strongest kind first: someone does something absurd, and the consequence is ironic. Check the story hasn't been done by the channels the user names (search YouTube Shorts for the title). Never invent history; say what is uncertain.

## 2. The script
Read `references/script.md` and follow it exactly (length, hook, turn, when the name comes, the flat ironic last line). Fact-check every claim that will be said; list the checked sources under the script. Show the script as one block with its word count and length at 3.3 words/s, and **wait for the user's OK**. Save the approved text as `<slug>/script.txt`, unchanged.
After the OK, give the user the voice step in plain words:
1. The script as **one clean block to copy**: only the words to be spoken, no title, word count, sources or notes.
2. "Paste it into elevenlabs.io → Text to Speech, pick a voice (a calm, deadpan British male narrator suits the style; we used Owen), set Speed about 1.1, Stability 0.5, Style 0.15, generate, download the MP3, and save it as `voice.mp3` in this folder. Then say: My voice is voice.mp3. Make the Short."
3. Or: "record yourself reading it and save it the same way."

## 3. The voice
**Default: the user makes it on the ElevenLabs website** (step 2 told them how) or records it themselves, and drops the file into the Shorts folder.
- Find it: `voice.mp3` (or .wav/.m4a) in the Shorts folder first, or any file the user names in the prompt. Then `node $SKILL/tools/timing.mjs <slug>` (add `--audio "<file>"` for a named file). It copies the file to `<slug>/media/` and times every script word with whisper.cpp on this computer (measured: median 80–100 ms off, 90 % within 0.2–0.3 s). If whisper isn't installed, the tool says what is needed (`brew install whisper-cpp` + a 142 MB model): **ask the user before installing or downloading**.
- **Optional, automatic: ElevenLabs API key.** Only if the user asks for it: they put `ELEVENLABS_API_KEY=...` in a `.env` file in the Shorts folder (never paste it in the chat). `node $SKILL/tools/voice.mjs <slug> --voice <voice_id> --estimate` (characters), then without `--estimate`. It writes `media/voice.mp3` and `media/words.json` itself (no whisper). Owen is `giAoKpl5weRTCJK7uB9b`, `--speed 1.1`.
Then, every route: `node $SKILL/tools/tighten.mjs <slug>` (cuts pauses to the style's pace; use `voice-tight.wav` + `words-tight.json` in `short.json`), and listen-check: `timing.mjs` warns when words weren't heard as written; any missing or extra word is fixed before going on (the user re-generates or re-records that take).

## 4. Pictures (Higgsfield MCP)
Read `references/pictures.md`. Plan the picture list first (sets, people cut-outs, props, full scenes), reuse pictures across shots, and tell the user the credit total from `estimate_image_cost` before generating. Generate in batches with `generate_image_batch`; save every file into `media/img/` with the name the plan uses. People and props are made with a **transparent background** (GPT Image 2.6, `background: transparent`); sets are made empty. Keep one character looking the same by passing their first portrait as a reference image to every later pose. **No image-to-video:** the style's motion is 2D on stills, so add the motion stills from `pictures.md` (2–4 tagged poses per main character, second drawings for dancers and players, hands, props, a dust puff, a foreground cut-out).

## 5. The plan: short.json
Read `references/plan-format.md` and copy the shape of `examples/dancing-plague/short.json` (a full 92 s plan, 55 shots, with its `PICTURES.md` picture list; plan only, no media). One shot per 1-3 seconds of voice; the shots' `say` texts are the script, in order, every word once. Faces stay above or below the caption line (53 % down). Cue every move, swap and expression to a spoken word. Fill the `motion` block (cast poses with their word tags, loops, sprites, map and document pictures, the foreground cut-out): the auto-director then adds pose and face swaps, wobbles, walks, stretches, props, sprites, pins, light and mouth flaps from the words (`references/motion.md`). Keep punches to 2–4 a minute, no white flashes, no one-way glides.

## 6. Check, look, render
1. `node $SKILL/tools/make.mjs <slug> --check` (seconds): checks the plan and writes `out/EFFECTS.md` (every effect per minute against Voggle's range) and `out/DIRECTOR.md` (what the director added). Every rate should read ok; tune the story's tags or `GAP` in `tools/direct.mjs` if not.
2. `node $SKILL/tools/make.mjs <slug> --sheet`: finds faces, checks the plan, writes `out/CHECKS.md`, `out/FACES.md` and `out/sheet.jpg` (3 frames per shot). `--frames 120,340` renders chosen frames full-size into `out/frames/` to check an effect.
3. Fix every ERROR; fix each WARN or say why it stays. At most 3 rounds.
4. **Review agent (always):** start a fresh agent with `references/review.md`; it sees only `out/sheet.jpg`, `script.txt` and `short.json`, and lists problems (eyes off a face, extra limbs, wrong era, a face under the caption, text in a picture, a shot that doesn't show its words). Fix what it finds (re-generate a picture only if a fix in the plan can't solve it), then sheet again.
5. **Sound** (`references/sound.md`): if `$SKILL/sounds/` has no files yet, go in this order: the Epidemic Sound connector if it's connected (two files per class and one music bed); else the user's own files; else **ask the user** whether to find free ones on free sound sites (licence checked for monetised use, credits recorded in `sounds/SOURCES.md`), generate them in code (`node $SKILL/tools/synth.mjs`: more 8-bit, less natural), or go without. You never place sounds by hand: the render cues them from the events.
6. `node $SKILL/tools/make.mjs <slug>` renders `out/<slug>.mp4` and mixes the sound (`out/SOUND.md`: every cue and the measured loudness, about -14 LUFS). `--mix` re-does only the sound in seconds. Say plainly that you can't watch or hear it; ask the user to watch it once with sound. `node $SKILL/tools/measure.mjs <slug>/out/<slug>.mp4 <reference.mp4>` compares local events per minute and moving time with a reference Short on the same yardstick.

## 7. Log
Append to `<slug>/LOG.md`: credits spent (Higgsfield, ElevenLabs characters), what the review found, and one improvement for this skill. Then write that improvement into the right `references/` file as a general rule.
