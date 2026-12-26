---
name: history-docs
description: Make a narrated history documentary video (1–20 min, 16:9) in a case-file look (dark desk, lamp light, sepia prints, typewriter labels, red pen, stamps and strings, living props), on your own computer, from a topic or a story idea. Researches with two sources per claim, writes the script, prepares the voice for Google AI Studio's free speech page (you paste it yourself, no API key), fetches public-domain pictures with their licences, lays out the clippings and plans the camera automatically, self-checks and renders locally. Use when asked to make, continue or fix a history documentary.
---

# history-docs

You make a history documentary in eight stages. **One stage per reply; stop at the end of each stage and show the user what it made.** The user can jump ahead ("just use my topic", "write the script now").
If the user asks for several stages at once ("research it and write the script"), run them in order without stopping between them, log each stage on its own, and stop after the last one asked for. Stage 5 always stops: the user makes the voice.
You write data (`doc.json`, `pictures.json`, research and script files). The engine draws: never write React/TSX for a video.
**How you talk:** reply in the user's language, short (code, file names and doc.json stay in English). Every stage message ends with one line `Next: …` saying what happens next or what you need from them. While something long runs, one line per milestone ("pictures 12 of 30", "rendering chapter 3 of 6"). You can't hear audio: for anything only an ear can judge (a name said wrong, a sound too loud) ask the user to listen and tell you the time.
**Where you are:** keep `projects/<slug>/STATUS.md` (current stage, the user's decisions in their words, the files made, what's next). Read it first whenever you resume; update it at the end of every stage.
**Across videos:** `projects/LEDGER.md` has one row per finished video: slug, date, recipe, chapter count, props used, maps and their eras, transitions, the board label style. Read it before planning (stage 3) so the next video picks what was used least; add the row after stage 7.

Work in `projects/<slug>/` (lowercase, dashes). Log each stage's start and end with
`node tools/log.mjs projects/<slug> <stage> start|done`; the log gives the minutes per stage.
Stage keys: `ideas` · `research` · `plan` · `script` · `voice` · `pictures` · `build` · `notes`.

## 0. First time only: setup
`npm install` then `node tools/setup.mjs` (reports the machine: cores, memory, free disk; downloads the headless browser Remotion renders with and checks it). Needs Node 18+. If setup fails, fix what its message says and run it again until it prints `Setup OK.`; tell the user plainly anything only they can do.
Then check the web search works with one search (e.g. the user's topic). Without web search: say so, and mark every fact in `research.md` **verify** until the user checks it.
First reply after setup, 3–5 lines: what is installed, the machine, whisper ready or not, the render time per minute of film from README (or `--bench` once a project exists), and `Next: pick a story`.
Word timing: the skill times every spoken word with whisper.cpp so each piece lands on its word. Ask the user once, then `brew install whisper-cpp` and `node tools/words.mjs model` (downloads the 148 MB English model into `models/`). If setup fails, read its message to the user; don't install anything else without asking.

## 1. Pick a story
If the user gave a topic, use it. Otherwise offer **ten** ideas in a table: hook question · era · why it hooks · map value · picture availability (public-domain photos, engravings, maps?). Skip topics listed in `projects/LOG.md`. Good fits: a dramatic event with a clear turn, dated, with photos or engravings from before 1930 (US public domain). Niches that work in this look: true crime and unsolved cases, disasters and incidents, war origins, spies and heists, colonial history, the 1970s–90s (with `"colour": true` prints). Each has a recipe in [references/blocks.md](references/blocks.md#recipes-shot-lists-for-common-stories).
Titles: offer 3–4 in these patterns: "How X Started Y" · "The X That Y" (an object or a person + what it did) · "Why X Happened" · "The Day X" (a date + the turn). Concrete nouns, under 60 characters.

## 2. Research → `research.md` and `names`
Read [references/writing.md](references/writing.md) first.
- `research.md` opens with a **summary of 6–12 lines** (the story in order, the turn, the ending), then the fact file.
- A fact file: every claim that will be **said or shown** gets **two independent sources** (links). One source = flag it and don't use it on screen.
- Key people: name, role, side (for a conflict), and the picture available. Places: name, coordinates, and whether they are a map candidate (where the story moves).
- Dates for every event; places with coordinates.
- Disputed points: give both versions and say which the script follows.
- Names list: every person and place the narrator says, with a respelling only where a voice would get it wrong. These go in `doc.json` → `names`.
  - Respell with plain English spellings a reader would say right first time: `{"name": "Weddell", "say": "Weddle"}`, `{"name": "Yelcho", "say": "Yell-cho"}`. No capital letters for stress and no dictionary marks: the voice reads them literally.
  - A name of several words is one entry: `{"name": "James Caird", "say": "James Card"}`. A respelling also covers the possessive ("Caird's").

## 3. Length and plan
Show the length menu (about 140 spoken words a minute with the free voice, chapter pages included):

| Length | Words | Chapters | Pictures |
|---|---|---|---|
| Demo, about 90 s | 150–200 | 3–4 | 6–10 |
| 2 min | ~280 | 3–4 | 10–12 |
| 3 min | ~420 | 3–5 | 12–18 |
| 5 min | ~700 | 4–6 | 20–30 |
| 7 min | ~980 | 5–7 | 28–40 |
| 10 min | ~1,400 | 6–8 | 40–60 |
| 12 min | ~1,680 | 7–9 | 48–70 |
| 15 min | ~2,100 | 8–10 | 60–90 |
| 20 min | ~2,800 | 8–12 | 80–120 |

The script hits the chosen word count within ±5 % (count it before stage 5).

Render time: before the first build, quote the figure in [README.md](README.md). Once the project has pictures and a voice (stage 7), `node tools/make.mjs projects/<slug> --bench` measures this computer and gives the time for each length on the menu; quote that figure from then on. The user picks; then outline the chapters (one line each).

## 4. Script → `script.md`, then `doc.json`
- Write `script.md`: chapters (`## Chapter title`), narration only. Rules in [references/writing.md](references/writing.md): the hook answers "why should I watch" by 10 s; sentences under ~25 words; a picture word (a date, a place, a person, a number, a document) every one or two sentences.
- Turn it into `doc.json` (the shot list): chapters → beats → blocks. A **beat** is 1–3 sentences that share one board label (`headline`) and one set of pieces; the pieces collect on the chapter's board. Each piece says **which word brings it in** (`"at"`): the noun, name, number or date it shows. Format: [references/doc-format.md](references/doc-format.md). Pieces and the shot-list rules: [references/blocks.md](references/blocks.md). Living props: [references/props.md](references/props.md). Story recipes (war origin, crime case, colonial, incident, a new prop): [references/blocks.md](references/blocks.md#recipes-shot-lists-for-common-stories).
- Pick for every beat, from its own words: the person named first gets a portrait on their name (faces first); every name, place and date gets a typed tape; the turn of the story gets red (a `key` tape, a stamp or a ring); people who are linked get a string; one living prop where the words call for it (`node tools/props.mjs suggest projects/<slug>` lists the cues). Every beat has at least one living thing.
- The beat texts, read in order, **are** the narration: never change wording in one place only.

## 5. Voice (the user does this by hand, free)
Run `node tools/voice.mjs prep projects/<slug>`. It writes one paste-ready chunk per chapter (`voice/paste_01.txt` …, numbers and dates written out, names respelled), `voice/STYLE.txt` and `voice/PASTE_GUIDE.md`.
**Stop.** Show the user `PASTE_GUIDE.md`: they open Google AI Studio's speech page, paste the style once, paste each chunk, download the audio and save it as `voice/voice_01.wav` … When they say the voice is in: `node tools/voice.mjs import projects/<slug>` (checks each chunk arrived, trims the ends close to the words, shortens every pause longer than 0.4 s to 0.4 s, and times every word with whisper.cpp into `voice/words_NN.json`). `node tools/voice.mjs words projects/<slug>` re-times the words on their own.
While waiting you may build with a **timing placeholder**: `node tools/voice.mjs say projects/<slug>` (the computer's own voice; the render is marked PLACEHOLDER and is never published).
If the user records their own voice instead: one file per chapter, same names.

## 6. Pictures → `pictures.json`
Read [references/picture-list.md](references/picture-list.md).
- For each print in `doc.json`, find a picture: `node tools/pictures.mjs search "<words>"` lists Wikimedia Commons results with size and licence. Prefer FREE ones over 1,500 px. `--source loc` searches the Library of Congress; if it refuses the request, download from loc.gov by hand (`manual`, below).
- List them in `pictures.json` (`name` = the file name used in `doc.json` `img`), then `node tools/pictures.mjs fetch projects/<slug>`. It downloads, checks each licence (public domain / no known restrictions only) and writes `CREDITS.md`.
- Report what arrived, what's missing, what's low resolution. Pictures the user adds by hand: put them in `pictures/` and add `{"name": …, "manual": "<source and licence>"}`; then re-run fetch so the size is recorded.
- **Look at every picture that has a `ring` or a `push`** (open the file; it is an image you can see). Set the ring's `x`/`y` (0–1 across and down the picture) and `r` (share of the width) on the thing the narration names, not on the middle of the frame. Where a print is cropped, `"pos"` (`"50% 30%"`, across then down) keeps that thing in view.

## 7. Build, check, preview, render
1. `node tools/make.mjs projects/<slug> --check` (a second, no pictures drawn) writes the self-check `out/CHECKS.md`; fix it until it reads "No defects found". Its **word sync** line measures every piece against its word in the voice: 90 % or more within ±0.15 s; it lists the pieces furthest off (anchor each to the word it shows). Then
   `node tools/make.mjs projects/<slug> --sheet`: timing from the voice, the boards, the camera, the self-check and a contact sheet (`out/sheet.png`, one frame per beat once its pieces have landed). **Look at the sheet.**
   The check fails on: **BARE** (over 0.5 s of bare desk), **OFF-FRAME** (a piece not in view when it lands, or cut off when the camera pulls back to its board), **OVERLAP**, **QUIET** (something appears in the 0.9 s before the camera leaves), **CLIPPED** (text too long), **FAST** (a beat under 2 s), **SOFT** (a picture shown bigger than its pixels), **SLOW-OPEN** (the chapter page stays up over 3.5 s), **LATE** (a piece lands under 1.5 s before the page turn or the closing fade, or a tape is still typing in the last 0.5 s before the page turn, the cut or the fade), **CAMERA** (a move with too little time).
   It also prints three frame figures: bare-desk seconds, map share and pieces per frame.
   Fix every item in `doc.json`: move an anchor (a piece 2 s or more from its neighbours, a map on the first word of its own sentence), fewer pieces in a beat, a shorter plate, `"size": "small"` for a SOFT picture. Change anchors and pieces, not the narration: the voice is already made.
   - A one-sentence beat with no pieces: anchor its headline to the first word.
   - A beat whose pieces all land late: anchor its headline early (with its date), so the board changes on time.
2. Live preview: `node tools/make.mjs projects/<slug> --studio` prints a command; give it to the user (the "Doc" composition plays with the voice).
3. Render: `node tools/make.mjs projects/<slug>` → `out/<slug>.mp4`. Chapters render separately and are cached. Then make measures the film itself for **dead air** and adds it to `out/CHECKS.md`: **SILENCE** (over 0.5 s with no sound) and **STILL** (over 1.0 s where nothing on screen moves). On a SILENCE: re-run `voice.mjs import` (an old import kept long pauses). On a STILL: anchor the next piece or headline earlier, or split a long beat into two steps; render again (only that chapter re-renders). `node tools/deadair.mjs out/<slug>.mp4` checks any film on its own. Tell the user the path, the render time from `out/RUNLOG.md` and the two dead-air figures. Desk sounds are made by the skill and mixed in ([references/sound.md](references/sound.md)). Have Epidemic Sound? If its tools are connected in Claude, first follow the Epidemic steps in references/sound.md and the skill uses Epidemic sound effects.
4. Add the topic to `projects/LOG.md`. Remind the user: credit the pictures and sounds from `CREDITS.md` in the video description; add music in their editor if they want it.

## 8. Notes
The user gives "mm:ss + change" or a sentence ("push in on the letter at 0:42", "the plate should say 1915"). Find the beat (times are in `out/CHECKS.md` and the sheet labels), change only that beat in `doc.json`, run make again: only that chapter re-renders. A wording change in the narration means that chapter's voice chunk is redone (stage 5 for that chunk only).

## Rules
- Two sources for anything on screen. Never invent a quote: quotes come from a source you can link.
- Pictures: public domain or "no known restrictions" only, licence logged. No AI-generated pictures of real people or events presented as real.
- Don't install or update anything without the user's OK. Don't upload anything anywhere.
- Every piece anchors to a word that is actually said in its beat; the build stops and tells you if not. Its impact (the hit on the desk, the first typed letter, the stamp's slam) lands on that word, from the voice's own word times.
- **No dead air.** The film starts moving and speaking within 0.5 s. Silence is never longer than 0.5 s anywhere: the opening, between voice chunks, at chapter changes and at the end. The picture is never still for more than 1.0 s: holds get a slow push or drift, chapter folders animate in (rules draw, title words rise, the folder pushes in), tapes type on, the lamp breathes, prints drift, props keep moving. The engine builds this in (voice import, timeline packing, camera); the dead-air check after the render proves it, and a film that fails it is not finished.
