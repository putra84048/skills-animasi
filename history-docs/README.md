# history-docs

Make narrated history documentaries with Claude Code, on your own computer. You pick a story; Claude researches it
(two sources per claim), writes the script, prepares the voice for Google AI Studio's free speech page, fetches
public-domain pictures with their licences, lays out the clippings, plans the camera and renders the video.

## What you need
- **A Mac with macOS 15 or newer** (Remotion, the video engine, needs it).
- Node.js 18 or newer (nodejs.org, the LTS).
- Claude Code (the Code tab of the Claude desktop app, or the `claude` command), on a Claude Pro or Max plan.
- A Google account for the free voice (you paste the text into AI Studio yourself; no API key, no card).
- An internet connection for the first setup (`npm install` and `node tools/setup.mjs`) and for fetching pictures. Rendering works offline: the three fonts are installed with the skill.

## First run
1. Unzip this folder somewhere you keep projects (not in iCloud Drive or another synced folder).
2. In a terminal in this folder: `npm install`, then `node tools/setup.mjs`.
3. Open the folder in Claude Code and say: *"Make a history documentary about …"* (or *"give me ten story ideas"*).
Claude follows `SKILL.md` one stage at a time and stops after each one for you.

## Render time
On an M1 Pro MacBook Pro (10 cores), the 107-second Endurance film in `examples/endurance/` renders in about 3 minutes
(1.8 seconds per second of video), then the finished film is encoded in 2.3 minutes (1.3 seconds per second): about
3.1 seconds per second of video in all, so a 10-minute film takes about 31 minutes. The finished film is 15 Mbit/s,
about 1.9 MB per second of video (202 MB for the Endurance film); `"bitrate"` in doc.json changes it.
A note re-renders only the chapters it touches; the film encode runs once at the end.
Once your project has pictures and a voice, `node tools/make.mjs projects/<slug> --bench` gives the figure for your computer.

## What's in the free version
Research, script, voice prep with word timing, picture fetch with licence log, and boards that build up through each chapter in a case-file look: a dark desk under a warm lamp, sepia prints pinned with red pins, typewriter tapes that type on their word, calendar leaves, rolling serif numbers, typed letters and index cards, the red pen, rubber stamps and red strings between people. Living props: candle, clock, ship, train, gunshot, snow, compass, hourglass, fire and coins. Parchment maps for every chapter: the place, red pins with rings and a red dashed route, drawn on Natural Earth land.
Chapter pages and page turns, automatic layout and camera, a self-check with a contact sheet and word sync, a dead-air check on the finished film (no silence over 0.5 s, nothing still over 1 s), a live preview and a cached chapter-by-chapter render with the voice normalised to -14 LUFS.
Sounds made by the skill: every film gets desk sounds that follow the picture, mixed to -14 LUFS. Have Epidemic Sound? Connect it in Claude and the skill uses Epidemic sound effects.
No music is included; add your own in your editor.

## What the community version adds
Fancier maps (arrows, moving fronts, terrain), an evidence board with strings, a timeline strip, side-by-side compare, a zoom inside a photo and a before/after reveal.

## Licences
- The code in this folder: free to use for your own videos.
- Remotion is free for individuals and companies of up to 3 people; bigger companies need a Remotion company licence (remotion.dev/license).
- Fonts: Special Elite (Apache License 2.0), Old Standard TT and Courier Prime (SIL Open Font License), installed with the skill as npm packages from Fontsource.
- Word timing: whisper.cpp (`brew install whisper-cpp`) with its English model (`node tools/words.mjs model`, 148 MB).
- Map land: Natural Earth (public domain), in `maps/land.json`.
- Pictures you fetch carry their own licences: the tool only accepts public domain / "no known restrictions" and writes each one to your project's `CREDITS.md`. Put those credits in your video description.
