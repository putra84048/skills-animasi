# sz-niche and sz-story detail (detail file)

Full niche and story chapters from v1.2.0. Open with muse.read when choosing a niche/brand kit or going topic -> design -> script -> Gate A -> voice -> timeline.

# sz-niche

---
name: sz-niche
description: Step 0 of the Segment Zero style pack - choose a niche and build the channel's identity. Use when the user wants to find or validate a niche for faceless story Shorts, research what is trending, compare niche options, name a channel, or create the brand and design kit (palette, logo, avatar, banner, end card, thumbnail template, character style, narrator voice tests) and the first scored topic list, or when CHANNEL.md is missing or incomplete.
---

# Step 0: niche, brand and design kit

Output of this step: three scored niche proposals with a recommendation, the user's choice, a complete brand and design kit in `brand/`, a narrator voice, `CHANNEL.md` filled in, and `topics.md` with 20–30 scored topics. Typical time: one to two sessions.

Principles:
- **The niche must be the user's own.** Something they know or can research for a year. Never a remake of another channel's niche list, topics or look.
- **No income promises.** RPM and audience value appear only as a caveat ("varies a lot; not a promise").
- **The style is shared, the identity is the user's.** The figure construction (round white heads, rounded costume bodies, thin dark limbs, the rig), the light and the camera are the Segment Zero style the user bought: they are locked. What makes the channel its own: niche, stories, worlds, palette, costumes, names, end card and signature sound. Never copy the SEGMENT ZERO channel's published videos, topics or name, or another channel's characters, scenes or topics. The pack's 12 ready characters, 4 ready worlds and props are licensed for the user's videos (`LICENSE.md`): use them as they are or re-dressed, never discourage them.
- Paid steps here (voice tests, look-target images) only after an estimate and a yes.

## 1. Interview (`references/interview.md`)

Ask in small groups, propose defaults, write the answers into `brand/interview.md`. Covers: knowledge and interests, language and audience region, hours per week, budget, goal, red lines, existing channel or not.

## 2. Research and scoring (`references/research-and-scoring.md`)

1. From the interview, list 8–12 candidate niches that have **true stories with a mechanism**.
2. Research each with web search: what is trending now, what already owns the space on the Shorts shelf, search interest over time.
3. **Story-supply test:** can you write 20 topic lines that pass the five questions (`sz-story`)? Try 5 per candidate quickly.
4. Score with the matrix, keep the top three.

## 3. Three proposals

For each of the three: one-paragraph pitch, the audience, 5 example topics (one line each: object, strange act, twist), the scores with reasons, what makes it hard, and what the world and cast would look like. Recommend one and say why. **Wait for the user's choice.**

## 4. Brand and design kit (`references/brand-kit.md`)

After the choice, build in this order, showing each piece before the next:
1. Channel name ideas (8–12) with the reasoning; the user checks handles and domains themselves.
2. Tagline and format promise (one sentence a viewer would repeat).
3. Palette and look card; type; caption style.
4. **Character style bible** (`references/character-style.md`): the locked figure plus the channel's costume palette, headwear, hair and traits, tested on the engine's rig next to the example episode's frame.
5. Logo / avatar, banner, watermark, end card, thumbnail template: drawn in code or SVG first (free); paid image tools only after an estimate and a yes.
6. Signature sound: one short recording the user owns or has licensed.
7. **Narrator:** 2–3 voice tests on one hook line after a cost estimate (`references/brand-kit.md` §narrator).
8. First look target for the world (optional at this step; full process in `sz-visual` → `references/assets.md`).

## 5. Topics

Write `topics.md` from `templates/topics.md`: 20–30 topics, each with object, strange act, twist, payoff object, sources (at least one verified), score, status `idea`. Use the five questions and the scoring in `sz-story` → `references/topics-and-design.md`. Mark 3–5 that reuse one world (cheaper second and third videos). Before writing them, read `sz-visual` → `CATALOG.md` (about 100 ready places, props and characters with previews): topics that fit ready assets are faster to make and look finished sooner, so prefer them and note the catalog ids next to each topic.

## 6. Finish

Fill `CHANNEL.md` from `templates/CHANNEL.md` (keep the `Setup` section from sz-setup). Add a line to `LESSONS.md`. Tell the user the next step: `sz-story` with the top topic.

## Cheaper path

One interview, research on the user's favourite niche only, a palette + character style + voice choice, 10 topics. **You lose:** no comparison, so a weaker niche is more likely to slip through; the brand kit gets built piece by piece later, which usually means inconsistency.


---

# sz-story

---
name: sz-story
description: Step 1 of the Segment Zero style pack - from a topic to an approved script and a timed voice-over. Use when the user picks or tests a Short topic, designs a video before writing, writes or reviews a script with a twist, wants Gate A, generates the narrator voice through the ElevenLabs connector (with a cost estimate), fixes tempo and pauses, builds the word timeline, or needs a pickup for one wrong sentence.
---

# Step 1: topic → design → script → Gate A → voice → timeline

Output: `episodes/<slug>/design.md`, `script.md` (approved at **Gate A**), `lines.json`, `audio/vo.wav`, `timeline.json`. Typical time: 1–3 hours including the user's review.

## Order

1. **Topic** from `topics.md` (or a new one): run the five questions (`references/topics-and-design.md` §2). All five must be yes. Create `episodes/<slug>/` and `STATUS.md`.
   **First Short of the channel: offer three equal ways** (one line each, recommend the one closest to the topic, the user chooses; write the choice into `STATUS.md`):
   - **remix the demo** (`sz-visual` → `references/remix-demo.md`): the topic plays in one of the ready worlds (a railway line at night, a railway depot by day, a small town square, a home kitchen) with at most three characters and one new prop → `Path: remix (<world>)`;
   - **start from an example episode** (`node tools/new-episode.mjs --list-examples`): `golden-spike` (a blow with a tool and a crowd that reacts, outdoors in a low sun) or `town-square` (a town place with traffic and a before/after change); the topic shares its kind of action or place, and the story, cast and props are replaced → `Path: example (<name>)`;
   - **build from the catalog** (`sz-visual` → `CATALOG.md`): the topic fits ready places, props and characters of the library → `Path: catalog (<ids>)`.
   Later Shorts are free in place.
2. **Video design** before any script (`references/topics-and-design.md` §4): core, story type, three openings of different types, beats → length, world (first check `sz-visual` → `CATALOG.md` for a ready place, props and characters, and name their catalog ids), shots by beat, ending. Write `design.md` from `templates/design.md`.
3. **Script** (`references/script.md`): third person, roles instead of names, 1–2 visible actions per sentence, the rule of the twist planted as a physical object and paid off with the same object, at most 3–5 s after the payoff. Facts with two sources. Run the lint checks.
4. **Gate A** (`references/script.md` §Gate A): show the five answers, the chosen and rejected openings, the numbered script with length at 240 wpm, plant/payoff sentence numbers, lint result, facts. **Stop and wait.** Expect 2–4 versions. Write `Gate A: approved (script vN)` to `STATUS.md` only on the user's explicit OK.
5. **Budget cap, then voice.** Before the episode's first estimate ask once: "What is the most you want to spend on this episode, in credits or in dollars (voice and images)?" Write `Budget cap: <cap> (voice + images)` into `STATUS.md`. Show the voice estimate together with a rough plan for the images that fits the rest of the cap (`sz-visual` → `references/look-targets.md` §1c); never plan spare calls for retries. **Voice** (`references/voice.md`): cost estimate → one take of the whole script in **plain text, no delivery or audio tags** → download → voice test file in film tempo for the user to hear before any picture is built.
6. **Timeline** (`references/timeline.md`): tempo to ~240 wpm, designated pauses, optional slower hook, word timeline, transcript check ≥ 0.99 **with every difference read**, level of each sentence. Pickups instead of a full retake when one or two sentences are wrong.

Then hand over to `sz-visual` (camera plan → animatic). Tell the user the voice file and timeline are the clock of the whole film: every camera key and sound is written by word index.

## Cheaper path

Script directly with the rules in `references/script.md` and a one-paragraph design (core, opening, world, ending); skip the transcript check and listen once yourself. **You lose:** camera and asset plans are decided later and cost more; openings are weaker on average; a misread word can reach the final video.


---

