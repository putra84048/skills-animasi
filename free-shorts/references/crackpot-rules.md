# Crackpot rules: writing and directing a Short in this look

Read this before you write a Crackpot script or its story.json. The fields are in `crackpot-format.md` and `story-format.md`; this file says how to use them well. The ids in brackets ([W3], [R7], [S2]) trace each rule to the original rulebooks. [Sx] means `node tools/check_script.mjs projects/<name>` tests it. Everything else you check by reading, or by looking at `out/sheet.png`.

Run the script check after writing the narration and again after the shots. Fix every FAIL. Fix each WARN, or tell the user in one line why it stays.

## 1. The script

**Topic [W1].** A real mechanism, a hero doing something that looks wrong, and people who laugh at it. Best: the hidden-physics underdog. Next: a weird real experiment. Then: a clever real scheme or loophole. Never a plain lecture with no hero. Never pure fiction with no true fact underneath.

**Truth [W15].** Check the fact before you write. Fill `facts`: `true` is what really happened, `invented` lists the story devices (the rival, the boss, the doubters, exact story numbers). Invented parts are people and jokes, never fake science.

**Length [W2, S1].** Full: 205-235 words (about 65 s). Short: 140-170 words (about 45 s); run the check with `--short`. This look is built for 45-70 s. If the user picks 30 s, tell them S1 will FAIL on length and go on.

**Hook [W3, S2, S2b, S2c].**
- One sentence, 5-18 words (never over 23). A statement, never a question.
- It shows a person doing the strange action, with one hard detail: "A young engineer hung a 660-ton steel ball at the top of the world's tallest building." It names the hero's role, never a bare "He".
- Never open with How, What, Why, Did you, Imagine, Look at or Ever. It must be something the camera can show already happening.

**Hook pull [W17].** The strange action lands in the first 11 or so words. The hook plants one question and hints at who could lose. Sentences 2-3 do not answer it. Only the why may wait, never what is happening. If the obvious guess is wrong, rule it out early. Pairing two unrelated things helps (a steel ball and a restaurant).

**Sentences [W4, S3, S3b].** Longest 26 words (never over 34). Mean 10-17. About one punchy line of 3-6 words. Present tense after the hook. Link lines with So, But, Then, Meanwhile, but only where the logic is real.

**One picture per line [W5, S5, S5b].** Every sentence names something the viewer can see: a person, an object, a place, or a number on a prop. A line with nothing visible is allowed only as a short reaction (6 words or fewer) shown on a face. No filler words: actually, basically, fascinating, essentially, literally, process, system.

**Transfer verbs [W6, S14].** A line that pours, throws, drops, swings, pushes or slides something names where it starts and where it lands.

**Beats [W7].**
- In order: HOOK, SETUP, DOUBT, ESCALATE, TURN, REVEAL, BUTTON. Optional: ANALOGY plus MAP after the reveal, and REHOOK.
- ESCALATE has 2-3 time-stamped steps ("One windy afternoon", "Then") and one visible clue that the weird thing is working.
- The last sentence is the BUTTON (the payoff image) or the REVEAL.
- story.json has no beat field, so label each sentence's beat when you show the script to the user. You check S10, not the tool.

**The pivot [W8, S6].** "You see," once at the reveal, between 45 % and 90 % of the way through. Once more near the start is fine. Never more than twice. The "You see, ... really ..." sentence states only what is true. Story exaggeration goes in the line after it.

**Doubters and jokes [W9, S7].**
- 1-4 dialogue lines, each 14 words or fewer, mostly said by doubters.
- Write them inside `sentences` in double quotes; the captions drop the marks and S7 counts them.
- The hero never explains himself.
- At least 3 jokes: mocking quips plus one big exaggeration that a character acts out ("his boss nearly swallows his cigar").
- Callbacks land twice: a second doubter echoes the first insult, and the ending pays off a doubter's own line ("glass still raised").
- Insults are specific.

**Numbers [W10, S8, S8b].**
- At least 2 specific, odd numbers (660 tons, 3:00 a.m.). Write them as digits.
- Each one also goes on a prop or label. At most one year; otherwise say "back then".
- Numbers stay consistent. The viewer must know what is being counted before the number.
- A size that should sound big gets a comparison or a visible effect ("a ball the size of a house").
- Never two big numbers of the same unit close together.

**Analogy [W11].** Optional, at most one. Use it only when the viewer cannot picture the mechanism otherwise. An everyday "you" action ("It tips left, you lean right"), then a mapping line back to the real object. If the events already make it obvious, cut it.

**Ending [W12, W17, S12, S19, S20].** The last line is 25 words or fewer and lands the image or the ironic twist. A complete sentence: never end on "because", "and", "so", a dash or an ellipsis. No loop back into the hook. No question to the viewer, no moral, no "subscribe", no channel name anywhere [S11].

**Original wording [W13, S13].** Write every line yourself. Never reuse another video's story, characters, gags or lines. Reuse only the shape.

**Producible [W14].** One world with 2-3 zones built from the sets in `crackpot-format.md`, plus at most one analogy set (`lake`). At most 3 speaking roles plus extras. Name both parties and the gap between them in the first 10 seconds. The payoff is a full change of state with people affected.

**Who is who [W16].** "He" is always the hero. Side characters hang off him: "his boss", "his rival". When there are two of a thing, say which one ("at the rival tower across the street"). A push line says who pushes what. Read each line cold: if a stranger would ask "which one?", fix it.

**Pace of the story [W17, S15, S16, S17].** Voiced length 75 s at most. Never 3 sentences in a row opening on a time marker. If the reveal to the last line runs over 12 s, add a line in that stretch that opens the question the ending answers. Never two mockeries back to back.

**Followable on one hearing [W18].** The check counts words; it cannot tell if the story makes sense. So:
- Every sentence follows from the last. "So" only for a real result, "But" only for a real reversal.
- If the events only make sense once you know the hero's plan, state the plan by sentence 3.
- Every test or action says where it happens and what it is for.
- Track every object: if one is used up, say where the next one comes from. Every clue pays off or goes.
- Verbs keep their object ("keeps gluing" what?). Places and things are introduced before they matter.
- One idea per line, or link two with "because". Gags need a stated cause.
- Read the whole script once as a stranger would, with no pictures. Fix every "wait, what?".

**Hook text [W17, S18].** If the user adds on-screen title text, it says the same thing as the spoken hook and the first picture.

## 2. Directing the shots

**The camera floats [R0].**
- The camera moves from one thing to the next. Hard cuts are kept for real place changes.
- Before you cut, ask in order: can the camera pan or push there? Can the next thing stand just off-screen so it can?
- Can the join hide inside a push into something that fills the frame (`"join": "zoom"`), or a quick white dip (`"join": "white"`)?
- Only then a plain cut. Mix the joins across a Short; never cut between two views of the same place.
- Keep consecutive sentences on the same `set` while the story stays there, and start each shot's `camera.start` close to where the last shot ended, so it reads as one move.
- Day and night change on the same set (`mode`).

**Rhythm [R0].** About 15-20 camera moves a minute, each usually under a second, with the camera settling for at least about a second between them. Merge back-to-back short moves into one longer one. The usual move between subjects: pull back a little, whip across (`pan` with `"sfx": "whoosh"`), push in on the next one.

**Literal, on the word [R1].** Show what the line says: nouns get the object, verbs get the action. Cue it to the word with `at`, and land it 0.1-0.4 s early (`"at": "swings-0.2"`). Tag it with `"on": "<word>"` so the plan check can catch drift. A new action gets at least 1 s on screen; if there is no room, stay on the last image. A line about a person shows that person on the word.

**Complete action [R2].** A transfer shows where it starts, the path and where it lands in one frame for at least 0.5 s. Use a prop `moves` entry with `to` (and `arc` for a throw), or a camera `follow`. Show the change from its start state: an empty thing fills, a still thing starts to swing. A prop that is used stays one object.

**Geography first [R3].** Before any action across space, show one wide frame with both places and the gap, at most 3 s before the action. The first time a second party is named, show them in the same frame as ours. Re-show the two sides about every 10 s while it matters. Keep screen direction fixed: the hero's side stays the hero's side (`x`, `dir`).

**Cause, then effect [R4].**
- The effect appears right after its cause, in the same shot if possible.
- Us against them goes in one continuous move: our result, then a `pan` across to theirs.
- Make their result several times bigger, but never so big it breaks the world (Giant Ball: hero tower `lean` about 1 degree, `rivalLean` about 8; the whole restaurant `tilt`s and slides).
- The bad side gets a `shake`, `rattle` or `crash`; the good side stays calm.
- The payoff is a full change with people in it.
- When a line singles out one person in a group payoff ("his rival sliding with it"), let the group effect finish first, then on that person's own words they do it themselves in frame (`to` slide, a wild `face`, held prop still up).

**Analogy set [R5].** Enter the `lake` (or another clean set) through a match: push into the swinging ball, land on the rocking canoe (`"join": "zoom"`). One of our characters does the everyday action. Come back to the real world about 1 s before the mapping sentence (`cutAt` and a `cont` shot), so the mapping plays over the real object.

**No magic entrances [R6].** A character is already there, is revealed by the camera, or walks in from off-screen (`to` from an x outside the frame). Nobody pops into view mid-frame. Props always have someone or something carrying them.

**Ongoing actions keep running [R7].** A held prop stays in the hand through the payoff: keep `hold` on that actor in every shot until the end ("glass still raised", "coffee in hand").

**Reveals are camera moves [R8].** "Up ahead" or "across the street" is a `pan` or `push` from the character to the thing, landing within 0.5 s of the noun. Not a cut to an insert.

**Big threats get an extreme wide [R9].** A storm or a giant thing gets a wide shot (low `zoom`) with the people or buildings small against it.

**Labels carry the facts [R10].**
- Numbers, names and stakes go on readable props: a `text` prop, a `roadsign` with `text`, a `sign` in a hand, a `ball` `label`, a `board`.
- Text stays inside its sign. One number per quantity on screen. Show who and where instead of saying it (a "BOSS" sign in his office).
- Similes are acted by the subject, not cut away to.
- Weather follows the script: start in `"mode": "day"` and switch to `"storm"` (with `rain` and `flash`) on the word that announces it, then keep it for the rest of that world.

**Tableau for states [R11].** A line about how things ended up is a held wide where every affected person shows the state.

**Hook frame is mid-action [R12].** Frame 1 is already moving: a camera move `"at": 0`, and the hook's verb happening in the first seconds.

**One world [R13].** Rooms belong inside their building. Use `skyline` with `cutaway: true` to show the hidden mechanism from outside, then push in to `atrium`. When the building moves, the room moves (`tilt`).

**Readable swings [R14].** A sway, lean or swing that the story counts cycles every 2.5-4 s, never a jitter. Key `swing` and `lean` so the counter-motion is opposite at every peak.

**Faces clear of the captions [R15].** No face between 64 % and 77 % of the frame height, in any frame. The check flags it and `--fix` raises the camera (`shiftY`). For a low angle under a big object, frame wider.

**Nothing passes through anything [R16].** Characters stand beside furniture, never inside it (`x` against `deskX`).

**Reaction shots.** After a mockery, a reveal or a payoff, give the person who reacts a short push on their face (`push` `"on": "<id>.head"`) with a clear `face` and `gaze`. A short reaction line is one of these.

## 3. The look

**Format [§1].** 1080x1920, 30 fps. Record or generate the voice so the first word comes at once (never trim the voice afterwards). Loudness -14 LUFS, true peak under -2 dB (`lufs`, done by the engine). The ending is a complete payoff, not a loop.

**Voice [§2].** One bright, punchy storyteller at about 200-215 words a minute, no faster. If the voice has no pauses between sentences, give the engine a `words` file. Dialogue lines in a different voice per role if the user can do it, at the same loudness as the narration.

**Sound [§3].** No music: `"music": "none"`. The voice always wins over the effects. Roughly one effect a second: a `whoosh` on every fast camera move, a matching sound on prop actions (`clang`, `clink`, `creak`, `splash`), `thunder` and `rain` in a storm, and one big hit near the end.

**Characters [§4].**
- Near-white bean bodies with big round lit heads, thin rubber-hose limbs, painted clothes.
- Pick a `cast` look per role and keep it the same in every shot. Cast the lead to fit the part (good or bad, smart or dumb); extras can be anyone.
- The eyes carry the emotion: set `face` for the expression and `gaze` separately.
- Expressions snap; turns and gaze ease. Good and bad read through expression, never through stereotypes.
- Never darken a whole face; dirt is a smudge.

**Sets [§5].**
- Vivid colour is the look. One strong hue owns each set. Never beige, grey or olive as the main colour.
- Night is saturated blue, not grey.
- Our side reads warm and friendly; the rival's side reads darker and sharper, never cartoon-evil (hero tower teal, rival tower violet).
- Sets lean realistic while people stay cartoons. Big moments have real force (debris, smoke) but never blood or gore.
- One or two funny background details per long shot, away from faces and the caption band.

**Camera [§6].** The camera never stops: the Crackpot drift is always on, so leave `drift` alone. Wide feel, heads close to the lens. Calm drift on talk, quick pushes on beats, whips between subjects. A small `shake` on every impact.

**Captions [§7].** One word at a time, big white letters with a black outline, about 70 % down the frame. The engine draws them; leave captions on. Keep faces, signs and boards above the band.

## 4. Checklist before render

- [ ] `facts` is filled; the "You see, ... really" line states only what is true.
- [ ] `node tools/check_script.mjs projects/<name>`: 0 FAIL; every WARN fixed or explained to the user.
- [ ] The hook names the hero's role, shows the strange action, and frame 1 is already moving.
- [ ] Beats are all there, labelled for the user; ESCALATE has a visible clue.
- [ ] Dialogue is in double quotes; at least 3 jokes; the ending pays off a doubter's line.
- [ ] Every number in the script also sits on a prop or label, inside its sign.
- [ ] Both parties and the gap are shown in one wide before the action between them.
- [ ] Us and them look different, and their result is clearly bigger.
- [ ] The camera moves between beats and settles about a second on each; joins mix push, zoom, white and cut.
- [ ] Every action is cued to its word with `at` and tagged with `on`.
- [ ] Held props stay held through the payoff; nobody pops in or stands inside furniture.
- [ ] Weather changes on its word; swings cycle every 2.5-4 s.
- [ ] `--sheet` is clean: no face in the caption band, nothing cut by the frame edge.
- [ ] Read the script once as a stranger: no "which one?", no "wait, what?".
