# Example: The Endurance (1914–16)

A finished 106-second film's data files, made with this skill from the topic "the Endurance":

- `research.md`: the fact file, two sources per claim.
- `script.md`: the plan and the narration.
- `doc.json`: chapters, beats, headlines and pieces, each anchored to a word.
- `pictures.json` and `CREDITS.md`: ten public-domain photographs from Wikimedia Commons, with their licences.
- `voice/`: the four paste-ready chunks, the style line and the paste guide for Google AI Studio.
- `LOG.md`: minutes per stage.

To build it yourself: copy this folder to `projects/endurance/`, run `node tools/pictures.mjs fetch projects/endurance`,
make the voice (stage 5 in `SKILL.md`), then `node tools/make.mjs projects/endurance`.
