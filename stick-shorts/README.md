# Stick Shorts: "two choices" split-screen stickman Shorts

A 14-second vertical Short with no voice: two faceless stickmen face the same situation, on a split screen, and make opposite choices. A live counter shows who's winning, short speech bubbles pop up, a two-line end line types on, and the Short rewinds to its first frame so it loops. The world behind them is a painted, moving scene; Claude draws and animates the stickmen and every effect in code, on your own computer.

The finished example Short ("Overthinker vs Doer: Same Moonlit Ramp") and its world come with the skill, so your first test render costs nothing.

## What it costs
| Route | What paints the world, music and effects | Per Short |
|---|---|---|
| Reuse the shipped ramp world, music and effects | Nothing new | **$0** |
| Higgsfield (default) | Higgsfield through Claude's Higgsfield connector | About 12 credits for a new world (about **$0.83** on the $19 Starter plan, 270 credits a month); 0-2 credits when you reuse a world |
| Without Higgsfield | Your own OpenAI key for pictures (about $0.05 each), optional fal.ai key for the moving loop (about $0.56), free music and effects you download, or pictures made by hand in the free Gemini app | **$0-0.75**, no monthly fee |

Prices checked 24 Nov 2026; they change. Claude shows you the credits before it spends any, and stops to ask before one Short goes over 30 credits.

You also need **Claude Code** (a paid Claude plan) and **Node.js** (free). Built and tested on a Mac; Windows should work (Remotion runs there) but isn't tested yet.

## Install (about 5 minutes)
1. Install **Node.js LTS** from https://nodejs.org if you don't have it.
2. Optional: connect Higgsfield to Claude (Claude settings → Connectors → Higgsfield, then sign in). Skip this for the free route.
3. Put the zip in your Downloads folder, open Claude Code in your videos folder and paste:
   **Install the stick-shorts skill from stick-shorts.zip in my Downloads folder into this folder, then read stick-shorts/SKILL.md and do section 0.**
   Claude installs what it needs (about 300 MB) and renders the example Short to `stick-shorts/out/test.mp4`. When it asks to run a command, click Allow.

## Make a Short
Say: **"Use the stick-shorts skill. Pitch me 10 two-choice ideas that fit the moonlit ramp world."** (or "in a new world: a rainy street at night")
Pick one. Claude writes the beat sheet (who does what, second by second), shows it to you, then builds, checks and renders it.

## Without Higgsfield
Say: **"Use the stick-shorts skill without Higgsfield (section 13)."** If you have an OpenAI or fal.ai key, put it in a plain-text file called `.env` in the `stick-shorts` folder (`OPENAI_API_KEY=...`, `FAL_KEY=...`). Never paste a key into the chat.

## If something goes wrong
Paste the exact error to Claude. Render crash ("Target closed"): SKILL.md section 0 step 4. Missing ffmpeg: the notes under section 0.

## Credits and licences
See `CREDITS.md`.
