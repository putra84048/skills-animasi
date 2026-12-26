# Free Shorts: free AI cartoon Shorts you direct in one sentence

Your AI agent pitches a true story, writes the narration, and turns it plus a voice recording into a finished vertical Short: characters, sets, camera moves, captions and sound effects, all drawn and made on your own computer. Two looks: **Stickman** (clean white stickmen with music) and **Crackpot** (cartoon people with big expressive heads, deep layered sets, a camera that never stops, fast narration). Then you direct it like a film: "follow the ball, then a slow push on his face", and only that shot re-renders.

**Cost: nothing.** No account, no API key, no credits, no paid images or music. You need Node.js (free) and an AI coding agent you already use.

## Setup (about 5 minutes, same on Mac and Windows)
1. Install **Node.js LTS** from https://nodejs.org (click the big download button, run the installer, click Next until it's done).
2. Install the free **OpenCode** app from https://opencode.ai/download (or use any AI coding agent you already have).
3. Unzip this folder somewhere easy, like your Documents.
4. In OpenCode, open this folder as the project, pick any model with the **Free** tag, and say: **"Read SKILL.md and do section 0."**
   It installs what it needs (about 300 MB) and makes a test video in `projects/test/out/`. When it asks to run a command, click Allow.

## Make a Short
Say: **"Use the free-shorts skill. Give me 10 ideas for a 45-second Short in the Crackpot look."** (or "Stickman look")
Pick a number, approve the narration, then make the voice (your own recording, Google AI Studio's free speech, ElevenLabs, or the built-in test voice), and say **"Build it."** ElevenLabs' free plan is for testing only: it has no commercial licence, so a channel that earns money needs its Starter plan ($6/month) or one of the other voices.

## Direct it
Watch it once with sound, then say what you'd change, one sentence at a time:
- "In the first shot, put him in an 1800s top hat and waistcoat."
- "On the champion's drive, follow the ball, then a slow push on his face."
- "When the golfer steps up, he trips on the first step, then gets up proud."
- "In the restaurant shot, give the rival a top hat." (Crackpot)
- "When the typhoon hits, push in on the sign and shake harder." (Crackpot)

## If something goes wrong
Tell the agent the exact error. Most fixes are in `SKILL.md` section 7. Slow computer? Ask for a "draft render" first.

## Credits and licences
See `CREDITS.md`. Remotion is free for individuals and companies of up to 3 people; bigger companies need a Remotion company licence.
