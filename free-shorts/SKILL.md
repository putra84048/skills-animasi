---
name: free-shorts
description: Make a narrated 9:16 cartoon Short (30-75 s) from a true story and a voice file, drawn entirely in code, in one of two looks - Stickman (white stickmen, simple sets, music) or Crackpot (bean-bodied cartoon people with big lit heads, layered sets with depth, a camera that never stops, one-word captions, fast narration). Pitches 10 true "hidden-physics underdog" story ideas, writes the narration, syncs every shot to the voice, moves the camera and lets the user direct any shot in one sentence ("give the rival a top hat", "push in on the sign when the typhoon hits"), re-rendering only that shot. Free and local: no accounts, no API keys, no paid images, voices or music. Use when asked to make, edit or direct a Short with this skill, or to install it.
---

# Free Shorts

You (the agent) write a `story.json`. The engine draws, times, renders and checks it. You never write drawing code.

Everything here is free and runs on the user's computer: Node.js, Remotion (free for individuals and teams of up to 3), its built-in ffmpeg, code-drawn stickmen and sets, code-synthesised music and sound effects. Never add a paid service, an API key or an account.

Folder map: `tools/make.mjs` (the one command), `tools/voice.mjs` (free placeholder voice), `tools/tighten.mjs` (cuts the pauses out of a voice, for the Crackpot pace), `tools/check_script.mjs` (checks a Crackpot narration), `examples/golf/` and `examples/giant-ball/` (a finished story in each look), `references/story-format.md` (every field), `references/crackpot-format.md` and `references/crackpot-rules.md` (the Crackpot look), `projects/<name>/` (one folder per Short; outputs go in its `out/`).

**Two looks.** Ask the user once which look they want, unless they already said:
- **Stickman**: white stickmen, simple sets, a music bed. Quick and clean. Follow sections 1-6 as written.
- **Crackpot**: cartoon people with big expressive heads, deep layered sets, a camera that never stops, one big word of caption at a time, fast narration with no pauses, sound effects and no music. Follow sections 1-6 with the **Crackpot** notes in each section.

## 0. Install (first time only)

Do these in the skill folder and tell the user what you are doing in one line each:
1. Check Node.js 18 or newer: `node -v`. If it's missing, ask the user to install the LTS from nodejs.org (one click), then continue.
2. `npm install` (about 1-3 minutes; downloads Remotion, which brings its own ffmpeg). **Windows:** if PowerShell says "running scripts is disabled on this system", use `npm.cmd install` instead (same for `npx.cmd`); don't change the user's execution policy.
3. `node tools/setup.mjs` (downloads the small headless browser Remotion draws with, checks it really unpacked, and fixes file permissions).
4. Test render: copy `examples/golf` to `projects/test` with `node -e "require('fs').cpSync('examples/golf','projects/test',{recursive:true})"` (works the same on Mac, Windows and Linux), run `node tools/voice.mjs projects/test`, then `node tools/make.mjs projects/test` (full size, so later one-sentence notes re-use these shots instead of re-rendering all of them). Tell the user how long it took and where the MP4 is (`projects/test/out/golf-dents.mp4`).
If a render fails with "Target closed" or a browser crash, create `local.json` in the skill folder pointing at the user's Google Chrome and retry. Mac: `{"browserExecutable": "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}`. Windows: `{"browserExecutable": "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"}`.
Commands here use forward slashes (`node tools/make.mjs projects/test`); they work as written in Mac Terminal, Windows PowerShell and cmd.

## 1. Ten true ideas

Ask how long the Short should be: 30 s (about 80 words, 6-7 shots), 45 s (about 120 words, 8-10 shots) or 60 s (about 160 words, 11-13 shots). If the user asks for more than 60 s, say honestly that it's no longer a Short and story Shorts this style perform best at 30-45 s, then do what they choose.

Unless the user brings a topic, pitch exactly 10 ideas, numbered. Strongest pattern first: **the hidden-physics underdog** — someone does something that looks stupid, people laugh, and a real, checkable principle of physics or nature proves them right. Then: a weird real experiment; a clever real trick with a twist. Never a pure "what if" fantasy, never a lecture with no main character.

For each idea give: a 4-8 word title, the first line of narration, the true fact underneath, and its fact status: "checked" (you looked it up now, name the source) or "not checked" (you couldn't search). If you can search the web, check every fact you will show as true. Never present an unchecked fact as checked.

## 2. The narration
**Crackpot:** read `references/crackpot-rules.md` section 1 first; its script rules replace the length and pace below (about 215 words a minute with no pauses: 205-235 words for about 65 s, or 140-170 words for about 45 s). After writing, run `node tools/check_script.mjs projects/<name>` (add `--short` for the 45 s length), fix every FAIL, and fix each WARN or tell the user in one line why it stays.

Before writing, say in one line what is true and what is invented (rivals, names and exact yardages may be invented; the mechanism may not).
- Line 1 is the hook: a person doing the strange thing, with one specific number. A statement, never a question. Don't open with How, What, Why, Imagine or Did you.
- Present tense. Each sentence is something the viewer can SEE, and each one follows from the last.
- Beats: hook, who's against whom and for what, the mocking (one short quote), the attempt, the turn, "You see," plus the real mechanism in one plain sentence (the narrator explains, the hero never does), the payoff image (the doubter gets what they laughed at).
- 8-17 words per sentence, one short punchy one. Numbers as digits. Every sentence ends with a full stop, ! or ?, and commas only where a speaker would pause.
- One sentence becomes one shot.
Show the narration as one clean block the user can paste into a voice tool, count the words, and wait for their OK before going on. Write the approved sentences into `projects/<name>/story.json` (`sentences`) exactly as approved.

## 3. The voice (free)

Offer, in this order:
1. **Their own voice**: record the block on a phone in a quiet room, leaving a short breath between sentences. Save as `voice.wav` or `voice.mp3` in the project folder.
2. **ElevenLabs** (elevenlabs.io): paste the block into Text to Speech, pick a voice, download the MP3 into the project folder. Always say when you offer it: the free plan (no card) is for testing only and has **no commercial licence**; a channel that earns money needs Starter ($6/month) or higher, or one of the other voices.
3. **Google AI Studio's free speech** (aistudio.google.com, "Generate speech", a free Google account, no card), good for longer narration: paste the block, pick a voice, download the audio into the project folder.
4. **The computer's built-in voice**, for a quick test: `node tools/voice.mjs projects/<name>`. It sounds robotic; use it to check timing, then swap in a better voice.
Set `"voice"` in story.json to the file name.
**Crackpot:** record or generate it with a short breath between sentences anyway (that makes the timing exact), then run `node tools/tighten.mjs projects/<name>`. It cuts every pause down to a blink, moves every word's time by exactly what it cut, and points story.json at the tight voice. Tell the user the before/after length and words a minute it prints. Never cut, speed up or edit the voice: the picture follows it. If the voice doesn't match the approved words, stop and say so.

## 4. The storyboard: story.json

Read `references/story-format.md` now. Copy the shape of `examples/golf/story.json`.
**Crackpot:** also read `references/crackpot-format.md` and section 2 of `references/crackpot-rules.md`, and copy the shape of `examples/giant-ball/story.json` instead. Set `"look": "crackpot"`, a `set` in every shot and a `look` on every cast member. Mix the joins (plain whip cuts, `"join": "white"`, `"join": "zoom"`), keep faces above the caption band, and give each wide shot people big enough to read (head `size` 58-70). For each sentence write one shot: the set, who is in it and what they do on which spoken word, props, camera, and sound effects. Rules:
- **Cue actions to spoken words**, not seconds: `"at": "crack"`, `"at": "swings+0.5"`, `"at": "end-0.4"`. Tag an action with `"on": "<word>"` when it illustrates that word, so the check can catch it if it drifts.
- At least one camera move every 2 shots (push in on a reaction, follow a flying object, pan to a new character). Keep faces out of the bottom 15 % of the frame (the Shorts buttons live there).
- Something changes on screen at least every 2 seconds.
- Keep the main character recognisable across shots (same `cast` entry).

## 5. Check, look, render

1. `node tools/make.mjs projects/<name> --sheet` — plan check (every sentence has a shot, every cue word is really spoken, every pose and prop exists), self-check, and a contact sheet at `out/sheet.png` (start, middle and end of every shot, problems in red).
2. Read `out/CHECKS.md`. Safe fixes (a late cue, a caption over a sign or face) are applied with `--fix`; fix the rest in story.json yourself, using only what each line says:
   - LATE CUE "... at the end of the shot": the action is cued on the shot's last word or after it, so it never shows (with the Crackpot tight voice a shot ends the moment its last word ends). Cue it on an earlier word, or `end-0.3`, or delete it.
   - OFF-FRAME for the shot's main character: move them toward the camera, or zoom less (a camera at `x` with `zoom` z shows the set from x − 540/z to x + 540/z across, and y − 960/z to y + 960/z down). For anyone else, especially while the camera pushes in on another face, a cut head is fine: leave it.
   - **At most 3 rounds** of fix + `--sheet`. Then render anyway and tell the user, one line each, which notes are left. Never write your own scripts to probe or debug the tools: the check line is the whole answer.
   Then **look at `out/sheet.png`** and fix anything that reads wrong: a pose that doesn't match its sentence, a number nobody can read, a character facing the wrong way. Tell the user what the check found and what you changed (honestly; if it found nothing, say so).
3. `node tools/make.mjs projects/<name>` renders. On a slow computer add `--draft` (720p, faster) first; say how long it took.
4. Give the user the MP4 path. Say plainly: **you can't hear or watch the video**; ask them to watch it once with sound and tell you any moment that feels off.

## 6. Directing in one sentence

When the user gives a note ("in shot 3 give him a top hat", "follow the ball, then a slow push on his face", "make him trip on the first step and get up proud"):
1. Work out which shot it means (ask only if it's truly unclear) and change **only that shot** in story.json. A note about a character "everywhere" goes in `cast`, and then every shot with that character re-renders: say so first.
2. Map the words to fields (see the directing table in `references/story-format.md`): outfit → `outfit`; camera → `camera.moves`; acting → `acts` with poses on spoken words.
3. Run `--sheet`, look, then render. The run log (`out/RUNLOG.md`) lists which shots re-rendered and how many stayed byte-identical; tell the user both.

## 7. If something breaks

- ffmpeg "permission denied" / an error ending in EACCES: run `node tools/setup.mjs` (npm installs Remotion's ffmpeg without the run permission; the tools fix it).
- "can't find a browser" although `npx remotion browser ensure` said "Got Headless Shell": the archive was downloaded but not unpacked (seen with Node 26). `node tools/setup.mjs` unpacks it and writes its path to `local.json`.
- Windows, "running scripts is disabled on this system" for npm or npx: use `npm.cmd` / `npx.cmd`.

- "cue word … is not spoken": the word in `at` isn't in that shot's sentence; use a word that is.
- "No pause found after sentence N": the voice runs sentences together. Re-record with a breath, or accept the estimate.
- "Unknown pose / prop": use one from `references/story-format.md`.
- Render is slow: `--draft`, or close other apps. Out of disk: delete `projects/*/out/shots*`.
