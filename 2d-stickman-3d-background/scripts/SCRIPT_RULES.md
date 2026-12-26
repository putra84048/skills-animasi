<!-- 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md. -->
# Script rules

The writing rules for every script. **[auto Sx]** means `$PY -I scripts/check_script.py <draft>` tests it (FAIL / WARN / INFO / PASS, exit code 1 on any FAIL). **[eye]** means Claude checks it before sending the draft. A draft is ready for review only with **0 FAIL** and every WARN either fixed or explained in one line.

## Workflow (one script)
1. **Topic.** Pick from the strongest categories, in this order: A hidden-physics underdog > C weird real experiment or institution > B scheme or loophole. Propose 5 (title + one-line hook) and pick the strongest by W1.
2. **Fact base.** One quick web check. Write 2–4 lines at the top of the draft: what is true, what is invented, and which line stamps the truth.
3. **Write** the draft as a table in `scripts/drafts/<slug>.md` (format in the `check_script.py` docstring: `title:`, `format:` story | whatif | explainer, `length:` full | short, `cast:`, `props:`, optional `text_hook:`, then a `## Script` table with `# | beat | line | picture`). One row per sentence or quoted dialogue line. Write the picture before polishing the line.
4. **Check:** run `check_script.py`, fix to 0 FAIL, go through the [eye] checklist, then run the blind read (W18).
5. **Review:** notes on the script are applied, and any note that generalises upgrades a rule here (with an [auto] check in `check_script.py` where it can be detected) and gets a line in the Learning log.
6. **Hand-off:** the approved table feeds `beats.json` directly (`line` → `line`, `picture` → `visual`, rule tags → `rules`). Plain VO text for TTS: `$PY -I scripts/check_script.py <draft> --vo`.

## Rules
**W1 Topic.** A real mechanism + a protagonist doing something that looks wrong + doubters. No plain explainer without a protagonist, and no fiction without a true fact underneath. [eye]

**W2 Length.** Full: 205–235 words (60–68 s at 205 wpm); 190–250 is WARN, outside that FAIL. Short: 140–170 words; 125–185 is WARN, outside that FAIL. [auto S1]

**W3 Hook.** One sentence, 5–18 words (19–23 is WARN, over 23 FAIL), a statement, not a question. It opens on a person doing the strange action (`A <role> + past verb + concrete object + the insane detail`) or a hard contradiction. Never open with How / What / Why / Did you / Have you / In this / Today / Imagine / Look at / You just / Ever, and never end the hook on a question mark (FAIL). It must be filmable mid-action (R12). **The hook names the hero's role** ("A young engineer hung…", "A sergeant ordered…"), never a bare He / She / They / His / Her (WARN): the viewer knows who he is from the first line. [auto S2, S2b, S2c; eye for filmable]

**W4 Sentences.** Longest ≤ 26 words (27–34 is WARN, over 34 FAIL); mean 10–17 words, aiming for 14.4 (WARN outside 10–17). About one 3–6-word punch. Present tense after the hook. Lines start with connectives (So, / But / Then, / Meanwhile). [auto S3, S3b; eye for tense]

**W5 One picture per line.** Every row has a `picture` with a concrete noun (FAIL if missing or abstract). Every narration line names something visible: a person, object, place, name, quote or number on a prop. A line with none is INFO when it is a reaction beat of ≤ 6 words (make the picture a face or an action) and WARN when longer. No filler words (actually, basically, fascinating, essentially). [auto S4, S5, S5b]

**W6 Transfer verbs.** Pour / throw / toss / drop / swing / board / jump / push / pull / drag / slide / kick / fling / carry / fire / shoot lines name the source and the target in the line, and the picture writes `source → path → target` (`→` or `->`) (R2). [auto S14 for the arrow; eye for the line]

**W7 Beats.** Tags: HOOK SETUP DOUBT ESCALATE TURN REVEAL REHOOK ANALOGY MAP BUTTON (a row without a tag continues the previous beat; any other tag is WARN). Required per format, each missing one FAIL:
- story: HOOK, SETUP, DOUBT, ESCALATE, TURN, REVEAL, BUTTON;
- whatif: HOOK, SETUP, ESCALATE, TURN, REVEAL, BUTTON;
- explainer: HOOK, SETUP, REVEAL, BUTTON.

The first row is HOOK (FAIL otherwise). The last row is BUTTON (payoff image), REVEAL (the reframing line) or MAP (FAIL otherwise). ESCALATE has 2–3 time-stamped steps, with at least 2 escalation time markers in the script (WARN, except explainers), and one visible clue that the hero's weird thing is working. [auto S10, S9; eye for the clue]

**W8 The pivot.** "You see," once for context (sentence 2, optional) and once at the reveal, with the last one 0.45–0.90 of the way through the script. Use one; never more than two. No pivot at all is WARN (story and whatif formats). The reveal's "You see, … really …" sentence states only what is true; storytelling exaggeration (e.g. "literally destroys itself") goes in the line after it, never inside it. [auto S6; eye for truth]

**W9 Doubters and jokes.** Story format: 1–4 dialogue lines, each ≤ 14 words, said mostly by doubters (each gets its own voice in the edit). The hero refuses to explain. At least 3 jokes: mocker quips plus about one comic hyperbole that the subject *acts out* (R10). Callbacks: a second doubter can echo the first one's insult, and the button pays off a doubter's own line ("glass still raised"). [auto S7 count and length; eye for jokes]

**W10 Numbers.** At least 2 specific, odd numbers (39 feet, 300 soldiers, 3:00 a.m.), each shown on a prop or label. At most 1 year or date: say "back then". Numbers stay consistent (300 soldiers = 600 boots). [auto S8, S8b; eye for consistency]

**W11 Analogy.** Optional, at most one per script: an everyday second-person action, entered by a match object, followed by a mapping line that returns to the real object (R5). Use one only when the viewer can't otherwise picture how the thing works. If the events already make it obvious, cut it. [eye]

**W12 Ending.** The last line is ≤ 25 words (WARN) and lands the image or the ironic reframe. No question at the end in story format (WARN). No moral, no CTA, no channel name anywhere. Banned phrases, each FAIL: subscribe, like and, in this video, did you know, let's dive, fascinating, today we, welcome back, stay tuned, comment below, the moral, lesson here. [auto S11, S12]

**W13 Original wording.** No 6-word run shared with the corpus (WARN); an 8-word run is FAIL. Never reuse a corpus story, character, gag or signature line; reuse only the grammar. The kit ships no corpus: the check runs only when you put your own transcripts in `scripts/corpus/*.txt` (one plain-text transcript per file), and passes otherwise. [auto S13]

**W14 Producible.** 1 world (2–3 zones) + at most 1 analogy set, ≤ 3 speaking roles plus extras, original characters only. The payoff is a full state change with people affected (R4). Geography (both parties + the gap) is named in the first ~10 s (R3). [eye]

**W15 Truth.** The fact base is checked; the "real stamp" line states only what is true; invented parts are story devices (rival, doubters), never fake facts. [eye]

**W16 Always clear who is who.** Every he / his / it / the ___ points at exactly one person or thing. [eye]
- "He" always means the hero.
- Side characters hang off him by a possessive: "his boss", "his rival", "his captain".
- When there are two of something (two towers, two regiments), the line names which one: "at the rival tower across the street", "his men" vs "the other regiment".
- A pushing or shoving line says who pushes what: "shoving the tower back every time the wind shoves it".
- Read each line cold, with no pictures: if a stranger would ask "which one?", fix it.

**W17 Retention pass.** Warnings, not failures.
- **Runtime:** voiced length ≤ 75 s at 215 wpm (full length; numbers count as spoken words). 67–75 s is fine when the script earns it. [auto S15]
- **No loop endings:** the last line lands the payoff as a complete sentence. Never end on a hinge that runs into the hook ("because", "and", "so") or on a dash or ellipsis (FAIL). [auto S20]
- **No spoken comment-bait:** end on the story, not on a question to the viewer. Put the prompt in a pinned comment, as a real question about the story. [auto S19]
- **Strange action first:** it lands within the first ~11 spoken words (~3 s), and the whole hook stays ≤ 23 words. Pair two unrelated things where possible, like a bathtub and a battleship. [eye]
- **One question, held:** the hook plants one question in every viewer's head, and sentences 2–3 don't answer it. Ruling out the obvious wrong guess sharpens it ("with no fire anywhere"). Hold back only the why, never what's happening (W18); let the picture hint at the answer. [eye]
- **Hook carries conflict:** it hints at who loses or what's at stake ("days before the deadline"). [eye]
- **Hook alignment:** spoken, visual and on-screen text mean the same thing; plan the text in a `text_hook:` header (INFO when missing). [auto S18 reminder; eye for alignment]
- **No "and then" chains:** never 3 lines in a row opening on a time marker (Meanwhile, Then, Later, Next, Soon, After, Eventually, Finally, That night, Three days later, …). [auto S16] Links in the middle are But / So where the logic is real, never forced (W18). [eye]
- **Close one question, open the next:** if REVEAL to BUTTON runs over 12 s, add a `REHOOK` row inside that stretch that opens the question the button pays off. [auto S17]
- **No repeated emotion back to back:** two mockeries in a row need something different between them; one mockery per beat. [eye]
- **Big numbers apart:** two big numbers in the same unit are never heard close together; move one onto a prop. [eye]

**W18 Followable on one hearing.** The checker counts words; it can't tell whether a sentence makes sense. Simple words are not enough. [eye + blind read]
- **Real links:** every sentence follows from the last. "So" only for a real result, "But" only for a real reversal. If "and then" would fit, the link is fake.
- **The viewer always understands what's happening; only the why can wait.** If each event makes sense on its own, the hero's plan can be the twist (a prisoner begs to stay locked up, a pickpocket returns every wallet). If the events only make sense once you know the plan, state the plan by sentence 3.
- **Always know where we are and what's being tried:** every test or action says where it happens and what it's for.
- **Track every object:** if something was used up, dropped or left behind, say where the next one comes from. Every clue pays off or gets cut.
- **Numbers make sense when spoken:** the viewer already knows what's being counted ("1,040 per crate" fails when nobody knows yet what the crates hold). A measurement whose drama depends on its size gets a comparison or a visible effect, because bare numbers can sound small.
- **Verbs keep their object:** "keeps gluing" what? Say it, or make sure the last sentence did. Restate the object even when it seems obvious.
- **Anything that switches on needs a stated trigger** ("their heat-activated timers start").
- **Places and things are introduced before they matter:** the base, the fuel tank.
- **One idea per line, or link two with "because".** "This bomb was real, and animals hide in gaps" reads as two unrelated facts.
- **Say why the analogy is here:** "It's like a mouse in your attic" beats a bare "Ever had a mouse?".
- **Gags need a stated cause:** "his front teeth blown out", not teeth that are simply missing. Insults are specific and mean.
- **Blind read before sending:** two fresh readers with no context get the draft unlabelled among at least two strong published scripts in the same format, heard once, and flag every "wait, what?". The draft must not rank last, and every flagged line is fixed or explained. Reader scores are noisy, so act on the flagged lines more than on the scores.

## [eye] checklist before sending
- [ ] The hook is filmable mid-action (W3) and the topic fits W1.
- [ ] Present tense after the hook; one viewer-voice doubt line ("Wait, …?") where natural.
- [ ] ≥ 3 jokes; the hyperbole is acted by the subject.
- [ ] There's a visible clue in ESCALATE.
- [ ] Numbers are consistent and on props.
- [ ] Any analogy explains something the viewer couldn't otherwise picture, and has a match object and a mapping line.
- [ ] The payoff is a full state change with people.
- [ ] Set and cast budget is OK (W14); the fact base is honest (W15).
- [ ] Read cold with no pictures, nobody would ask "which one?" (W16).
- [ ] Retention pass: the hook's question survives sentences 2–3, the hook carries conflict, and no two same-emotion beats sit back to back (W17).

## Learning log
Notes on scripts that generalise are folded in here, then into the matching W-rule (and an [auto] check where detectable).
Format: script, the note → the lesson → the rule changed.
