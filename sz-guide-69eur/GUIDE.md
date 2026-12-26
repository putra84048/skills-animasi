# Panduan lengkap Segment Zero style

Dokumen ini menggabungkan seluruh materi tertulis yang ikut di paket v1.2.0:
README, CHANGELOG, dan 7 file SKILL.md. Ini pengganti PDF guide tier �69 �
isi aslinya, tanpa perubahan.

---

# Coded Shorts – Segment Zero style: install in 5 minutes

A skill pack from **Coded Shorts** (codedshorts.com) for **Claude Code** that guides you, step by step, from an empty folder to a finished faceless story Short: a true story with a twist, an AI narrator, a stylised 3D world written in code, captions, music and dense sound, 1080×1920.

## What you need

- **Claude Code** (the `claude` command in a terminal, or the **Code** tab of the Claude desktop app). A Claude **Max** plan is recommended; **Pro** works with a lighter result.
- **macOS 15 or newer**, or **Windows 10/11** (64-bit).
- About 20 GB free disk space. The pack installs the free tools for you (Node.js, ffmpeg, Python, Chrome, three.js) and the engine, with your OK at every step. A Mac with Apple silicon or a PC with a dedicated GPU renders fastest.
- Optional, your own accounts: ElevenLabs (voice and images) and Epidemic Sound (music and sound effects). You can start without them.

## Install (recommended: as a local plugin)

1. Unzip the download. Move the folder `segment-zero-style` somewhere permanent, for example your Documents folder (not Downloads, which you may clean up).
2. Open Claude Code and type (use the real path of the folder; drag the folder into the terminal to paste its path):
   ```
   /plugin marketplace add /path/to/segment-zero-style
   ```
3. Then install the plugin:
   ```
   /plugin install segment-zero-style@segment-zero-style
   ```
4. Restart Claude Code (or start a new session).

## Start

Create an empty folder for your channel (e.g. `Documents/my-channel`), open it in Claude Code, and type:

```
/sz-start
```
(Claude Code may show it as `segment-zero-style:sz-start`.) You can also just say: *"I want to make Shorts in the Segment Zero style."*

Claude checks where you are and leads you through: **setup → niche and brand → story and voice → picture → sound → publish**.

**The production engine is included.** Setup installs into your channel folder the same three.js engine the Segment Zero Shorts are made with: renderer, light and colour grade, the character rig with its acting library, 12 ready characters and 4 ready worlds (a night mountain line, a railway depot, a small town, a sunlit kitchen) you can use in your videos as they are, camera tools, captions and an example episode. Within the first 15 minutes after the install you render a finished 4.6-second shot in the style on your own computer, and every episode is built on that engine. Your first Short starts from that demo (a ready world, ready characters re-dressed, your own story), from one of the two finished example episodes, or from the catalog of ready places, props and characters: you choose.

**A library of ready assets (new in 1.2).** 94 more ready places, props and character packs come with the engine, each with a preview image and a line on when to use it: castles, tunnels and vault doors, a newsroom and a printing hall, a glass headquarters and a data centre, snowy railway valleys, a desert cave and test range, a flooded polder, a town crossroads, the open sea and a harbour, a winter front, tanks, ships, planes, locomotives and road vehicles, plus 75 more characters, a library of 76 materials and about 50 named skies. Claude reads the catalog (`plugin/skills/sz-visual/CATALOG.md`) when you choose topics and when it plans every shot, so a story that fits a ready place is faster to make and looks finished from the first still. Everything in it is licensed for your videos like the rest of the pack.

**Closer to our standard on the first try (new in 1.2).** Ready actions for blows with a tool and for reactions (also for a whole crowd), a big hero hammer, impact sparks and dust, and three ways to change place without a cut. Before you see any preview, Claude reviews it the way we review our own films, with the list of typical notes, fixes what it finds (up to 3 rounds) and tells you what it checked. Short example episodes with no voice show the standard in finished films you can open, render and change: `node tools/new-episode.mjs my-film --example golden-spike`.

In the picture step, **step 1 is the references**: images of what your shots, characters and places should look like, made with Google's Nano Banana (by hand in the free Gemini app, or automatically with your own Gemini API key, the only fully automatic way). Everything is then built to match them. **Without them you won't get this look.** A pack of 31 style images is included to start from. If you make the references with ElevenLabs instead: its connector can't open files on your computer, so once per channel you drag 4 style images into ElevenLabs (2 minutes; Claude shows you how), and Claude reuses them from then on. Claude asks for your budget for each video before the first estimate, plans within it, stops for your approval at three gates, and always tells you the cost before anything paid. In the picture you see a still first, then a rough animatic, then the final, with a stop for your notes after each.

## A living pack

This is a living pack. I'll keep adding to it: more ready characters and worlds, more assets, and more guides, so every new Short gets faster to make. Updates within version 1.x are free for you, and you'll get an email each time something new is ready.

## Fallback install (if `/plugin` is not available)

Copy the seven folders from `segment-zero-style/plugin/skills/` into your personal skills folder:
- macOS: `~/.claude/skills/`
- Windows: `C:\Users\<you>\.claude\skills\`

so that you have, for example, `~/.claude/skills/sz-start/SKILL.md`. Restart Claude Code and type `/sz-start`.

## Updates (from 1.1.0 or later: about 5 minutes, no starting over)

What changed in each version: `CHANGELOG.md`.

An update only adds new things. The engine you installed stays, and your channel folder, setup and episodes keep working exactly as they are: an episode you already started renders the same frames after the update.

1. Download the new zip from your Gumroad library, unzip it, and replace your old `segment-zero-style` folder with the new one (same place as before).
2. In Claude Code, type `/plugin marketplace update segment-zero-style`.
3. Type `/plugin manage`, select **segment-zero-style** and choose **Update now**. (No "Update now"? Type `/plugin uninstall segment-zero-style@segment-zero-style`, then `/plugin install segment-zero-style@segment-zero-style`.)
4. Type `/reload-plugins`, or start a new session.
5. Open your channel folder and tell Claude: **"Add the new extras from sz-setup."** It takes a few seconds. Nothing is reinstalled (no Node, Chrome or engine install), and files you changed yourself are kept.

If you used the fallback install, replace steps 2–4 with: copy the seven folders from `plugin/skills/` into `~/.claude/skills/` again, replacing the old ones, and restart Claude Code. Then do step 5.

## Good to know

- **Your channel, your look.** The pack teaches the method; your niche, palette and stories are your own. The pack's ready characters, worlds and props are licensed for your videos, as they are or changed (`LICENSE.md`). Never copy other channels' videos, topics or looks.
- **No keys in chat.** Connectors sign in through their own windows. Never paste an API key or password into the chat.
- **Results are not guaranteed.** Views and income depend on your niche, topics, timing and the platform.
- Licence: see `LICENSE.md` (one person, no sharing or resale).
- Help: hello@codedshorts.com


---

# Changelog

## 1.2.0 (2026-11-30)

**A library of ready assets.** 94 more places, props and character packs, built and checked in the same engine and look as the pack's own worlds. Each one is a module you can use as it is or change for your episode.

- **Places:** a stone castle on a rock with a vaulted tunnel, a vault door, barracks, a bedchamber and a study; a newsroom, a printing hall and a city street; a glass headquarters with an atrium, a board room, an executive office and a data centre; snowy railway valleys with a limestone massif and far peaks; a desert cave with a guard shack, desert plants and a 1940s test range; a field laboratory and a war room; a Dutch town crossroads with traffic, a planner's office and a car park; a railway over grassy hills with a brick town and a fairground; a flooded polder with a mill and a sluice; the open sea and a harbour; a winter front, a dugout, a winter farm; a factory yard and a steppe road in four seasons.
- **Props:** tanks, a crawler tractor, a biplane, a battleship and a background fleet, locomotives, coaches and freight trains, cars, vans, a bus and bicycles, rifles and cartridges, lanterns, keys and letters, newspapers, a money bag, an investigation board, a stock-exchange wall, explainer pieces that draw a railway's loops and slopes in the world, and more.
- **Characters:** 75 more ready characters (37 military and naval, the rest civilian: town people, press, office, railway, workers) and a crowd helper that forms columns and groups.
- **Materials and skies:** a library of 76 materials (wood, stone, brick, plaster, roofs, roads, metals, glass, fabric, paper…) and a sky library of about 50 named skies (desert, city, winter, sea, polder, hills…), each paired with its light.
- **The catalog:** `plugin/skills/sz-visual/CATALOG.md` lists every asset with a small preview and one "use when" line. Claude reads it when you choose topics and when it plans each shot.
- **Nothing old changes.** The library only adds files: the four worlds you know (`town.js` included) and every engine file you already have stay as they are, so an episode you started renders the same frames after the update.

**Closer to our standard on the first try (quality pass).** A buyer's test on a brand-new topic showed where Claude fell short of our finished films: blows with no weight, a camera that barely changed the frame, empty ground in the lower part of the frame, props too small to read, flat noon light. 1.2.0 closes those gaps with rules, ready actions and checks:
- **Actions with a tool, ready to use** (`cast/acting.js`): `strike` (a two-hand blow in five phases: wind-up, a creep at the top, the blow, an impact held 2 frames, rebound and settle), `stance` and `stepInto` (a planted wide stance, reached from a walk without sliding feet), `react` (flinch, duck, jump, lean in, gasp, cheer, each a few frames late), `hop` (props near the hit jump) and `shake` (the 2-frame camera shake). Demo: `?m=cast/strike_demo`.
- **A crowd that reacts** (`cast/crowd.js`, off unless you ask): everyone flinches, ducks, jumps, leans in, gasps or cheers 1–3 frames apart; a laughing crowd is one short loop (the recipe is in the module header).
- **A big hero hammer** (`props/hammer.js`), drawn at cartoon scale so it reads on a phone.
- **Impact and transition effects** (`kit/`): sparks that bounce, a dust puff with gravel, dust trails and mud for vehicles, an x-ray band that shows what is inside, and three ways to change place without a cut (a dip to dark, a flash on the point of an object, a binocular ring).
- **New rules in the guides:** the five phases of every action and who reacts; who plays the verb is always in frame, facing the camera; the frame never stands still on screen; the full height of the frame is used (a low camera, a foreground at the bottom); hero props bigger than life; a low sun from the side by default; changing place without a cut.
- **New checks:** `tools/framecheck.mjs` checks the framing of every word without rendering (in frame, head size, facing, caption band) and measures hand-on-tool, tool-on-target and sliding feet. `--camcheck` now also reports turn speed, stretches where the frame barely changes, and a camera that comes too close to a character. Old episodes are only reported, never failed.
- **Review with the owner's eye:** before showing you any still, animatic or final, Claude checks it against the list of typical notes (`sz-visual/references/notes-checklist.md`), fixes what fails (up to 3 rounds) and shows you what it checked.
- **Example episodes to start from:** two finished short films with no voice, built to these rules, that you can open, render and change: `golden-spike` (a blow with a tool, a crowd that reacts, a low sun) and `town-square` (a library place with library vehicles in living traffic, a crane move over a before/after change, a change of light without a cut). `node tools/new-episode.mjs my-film --example golden-spike`; `--list-examples` shows them.
- **Three ways to your first Short:** Claude now offers them side by side and you choose: remix the demo, start from one of the example episodes, or build from the catalog.
- **Fixes:** `new-episode.mjs` now fills the episode folder `sz-story` already made; an optional `"film_dur"` in `timeline.json` keeps a tail after the last word; `lookcheck --ref` no longer counts the reference image as a still; the doctor finds Python 3.11+ in the workspace `.venv` (and on macOS suggests `python3.12`); Remotion versions are pinned; the character catalog previews show the whole line-up; the guides now describe the grip point on a handle (`{ bar, p }`), `loco.js`'s `parent`, `setState` and `sky.bake`, and a picture-only path for building the film before the voice exists. The transition layers (`kit/transitions.js`) are cleared when they switch off, so a still or frame after a flash or a dip is never left white or dark.

**Also in 1.2.0: fixes from a clean test run on a new topic (a scene in ancient Egypt, built from zero).** The engine handled a world with no ready assets; these changes close the gaps the run found. (They were prepared as 1.1.1, which was never released on its own.)

- **ElevenLabs references without a hidden step.** If you make your references with ElevenLabs, Claude now tells you up front that its connector can't open files on your computer: once per channel you drag 4 style images into ElevenLabs (2 minutes, with a picture of how), and Claude reuses them in every episode. If you can't upload, there is an official path without it (a character sheet made from words, approved against the style's hero, then attached to every later image). Every image prompt now carries the house style (a saturated sky with big white clouds, densely dressed places, no large bare surfaces). The Gemini API key stays the only fully automatic route, and Claude recommends it if you plan more than one video.
- **Budget first.** Before the first estimate of a video, Claude asks for your budget in credits or dollars and plans the voice and the references to fit it (image size, references per image, which rounds).
- **A still before the final, always.** Even a scene of a single shot now stops three times for your notes: a look frame (one still), then the animatic, then the final. Before, a short scene could go straight to the finished render.
- **Exteriors like the films.** New checks on every look frame and key still: no single material (a wall, a pyramid face, sand, a stage) filling more than about a quarter of the frame; a daytime sky with big clouds as in the sample worlds; the hero of the last beat at least a quarter of the frame tall. A new tool, `grid.mjs`, draws the grid and the quarter-height bar on a still to check them.
- **Acting with props.** The acting library can now hand an object over (`give` and `take`, timed together), drink from a jug or cup (with the head going back and the vessel tipping), raise or clink a cup (`toast`), laugh, nod, and wave beside the head. A small helper puts the prop in the right hand every frame. Demo sheet: `?m=cast/props_demo`.
- **One flowing camera and focus, by default.** In full quality a film is now one continuous camera, as in the Segment Zero Shorts: every hard cut must have a listed reason. Every shot has depth of field: the subject of each sentence is sharp, and the focus pulls to the next subject on its word. The camera plan has a focus column. Before anything is animated, Claude shows you the plan with three stills that already have focus and a soft foreground. A new camera check finds unlisted cuts and shots without focus, and the demo shot now shows the pattern.
- **Cleaner episode folders.** A new episode now copies only the sets and props its film uses (`tools/new-episode.mjs`), and you add another world later with one command.
- **Doctor:** the setup report shows the pack version on every kind of install and your local time with its time zone.
- **Models:** a short scene (one to three shots) runs well on Opus 5.5 at extra-high effort, on any plan.

### How to update from 1.1.0 (about 5 minutes, no starting over)
Your engine stays, and your channel folder, setup and episodes keep working exactly as they are. The update only adds new things.

1. Download the new zip from your Gumroad library, unzip it, and replace your old `segment-zero-style` folder with the new one (same place as before).
2. In Claude Code, type `/plugin marketplace update segment-zero-style`.
3. Type `/plugin manage`, select **segment-zero-style** and choose **Update now**. (No "Update now"? Type `/plugin uninstall segment-zero-style@segment-zero-style`, then `/plugin install segment-zero-style@segment-zero-style`.)
4. Type `/reload-plugins`, or start a new session.
5. Open your channel folder and tell Claude: **"Add the new extras from sz-setup."** It takes a few seconds. Nothing is reinstalled (no Node, Chrome or engine install), and files you changed yourself are kept.

If you used the fallback install, replace steps 2–4 with: copy the seven folders from `plugin/skills/` into `~/.claude/skills/` again, replacing the old ones, and restart Claude Code. Then do step 5.

## 1.1.0 (2026-11-29)

**The production engine is now part of the pack, with a complete first run.** Your channel is built on the same three.js engine the Segment Zero Shorts are made with, instead of one Claude writes from a description, and within the first 15 minutes after the install you render a finished shot in the style on your own computer.

- **The engine, ready to use.** Setup installs it into your channel folder: the renderer with soft sun shadows, ambient occlusion, haze, sun rays, depth of field, bloom and the colour grade; 13 tested light setups (morning, summer day, overcast, drizzle, golden hour, moonlit night, dawn, winter day, sunlit interior…); materials (painted metal, brass, wood, rust, glass, coal, rope…), weathering and painted signs; skies; steam, mist and sparks.
- **The character rig from the films, with 12 ready characters.** Characters are drawn on a 3D skeleton every frame: knitted mittens and leather gloves, boots that roll on the heel, 18 expressions with natural blinks and talking mouths, and an acting library (run, climb a ladder, jump onto a moving train, load crates, lean out of a window, wave, salute, point, tip a hat…). Use the 12 ready characters in your videos as they are, or change the costume and colours to make them yours. The figure style is locked to the style's round white head and thin limbs.
- **Four ready worlds:** a snowy mountain line with tunnel portals at night, a railway depot by day, a small town square, and a sunlit kitchen; plus a steam locomotive with its cab, a full express train and boxcars. You can use them in your videos as they are; they also show the level of detail the style needs.
- **A first run that works:** a preflight check (the doctor) before anything is installed, the engine install, and **the demo shot**: a 4.6-second shot (the express crawling into the tunnel, two characters acting, captions) rendered in final quality on your machine. Your first Short remixes that demo: a ready world, ready characters re-dressed, your own story, voice and one new prop.
- **Beginner mode:** if you are new to Claude Code, every step comes in small pieces with "you should now see…" and example images of what each stage should look like.
- **The full guide on demand:** with the Guide and Coaching tiers, drop `segment-zero-style_for-claude.md` into your channel folder and Claude reads the matching chapter when you need it.
- **Fuller places.** The rules for dressing a set (no empty walls or floors, three depth layers, clusters of period objects, people at work in the back) are now part of the picture step and its checks, so your places look lived-in instead of staged.
- **New tools:** final-quality rendering with motion blur, side-by-side sheets and 6 fps strips, an image comparison for the hook lock and A/B boards, a camera check, and a see-through check that marks any spot where the camera looks into a model through a missing face or a gap.
- **Licence 1.1.0:** the ready characters, worlds and props may be used in your videos, as they are or changed, including monetised channels and client videos you make yourself (`LICENSE.md`).
- References (Step 1, three ways to make them), the look pack, the gates and the look check from 1.0.2 stay; they now drive the engine.

### How to update
1. Download the new zip from your Gumroad library and unzip it.
2. Replace your old `segment-zero-style` folder with the new one (same place as before).
3. In Claude Code run: `/plugin marketplace update segment-zero-style`, then restart Claude Code.
   (If you used the fallback install, copy the seven folders from `plugin/skills/` into `~/.claude/skills/` again, replacing the old ones.)
4. In your channel folder, tell Claude: "Install the engine from sz-setup and run the smoke test." Your existing files stay as they are; an episode you already started can be moved onto the engine with "Start this episode on the engine from Step 2 of sz-visual."

## 1.0.2 (2026-11-29)

**Characters and the first previews now look like the Segment Zero style from the very first step.**

- **References are now Step 1 of the picture.** Before anything is built, Claude makes (with you) images of what the shots, characters and places should look like, and everything is then built to match them. This is the step that makes the look, and it used to come too late. Three ways to make them: by hand in Google's Nano Banana in the free Gemini app or AI Studio (Claude writes every prompt and tells you which images to attach; no key needed), automatically through the Gemini API with your own key, or with ElevenLabs images or your own tool. Claude checks every image (round white heads, thin limbs, the style's light) and asks for a new one if it is off.
- **A pack of 31 style images is included** (finished film stills, character sheets, key frames, worlds, light moods, model sheets) to attach as style references, so your images start in the right style.
- **A gate keeps the order:** the cast and the first animatic only start once you have approved a style anchor image.
- **The style's characters are locked in.** Every character is built on the included rig with the style's round white head, rounded costume body and thin dark limbs. Earlier versions let Claude redesign the figure (for example square heads or tube arms); that is no longer possible. You still make each character your own with costumes, colours, hats, hair and one trait.
- **New stage kit.** Ready light setups (day, golden hour, interior, night), a painted sky, soft shadows, colour grading and real materials (wood floors, plaster walls, painted trims, rounded props). Every preview, even the earliest one, now renders with real light and materials instead of flat grey shapes.
- **You see the real look early.** Right after the references, Claude shows you a "look frame": your cast in a lit, dressed set. Early previews always come with that frame and a one-line note on what comes next.
- **Look check before anything is shown to you.** Claude checks that the limbs reach, the framing is not too close, and the light and colour are within the style's range, and fixes it before you see it.
- **Clear rules for every model.** The instructions now mark what is fixed and why, so the model (Fable 5.2 or Opus 5.5, at any effort) spends its effort on detail, light and acting instead of redesigning the style.

### How to update
1. Download the new zip from your Gumroad library and unzip it.
2. Replace your old `segment-zero-style` folder with the new one (same place as before).
3. In Claude Code run: `/plugin marketplace update segment-zero-style`, then restart Claude Code.
   (If you used the fallback install, copy the seven folders from `plugin/skills/` into `~/.claude/skills/` again, replacing the old ones.)
4. In a channel you already started, tell Claude to do Step 1 (references) for your current episode.

## 1.0.1 (2026-11-28)
- Licence wording finalised (client work allowed when you make the videos yourself).

## 1.0.0 (2026-11-28)
- First release.


---

# sz-start

---
name: sz-start
description: Entry point of the Segment Zero style skill pack. Use it whenever the user wants to make faceless, story-driven YouTube Shorts (or Reels/TikTok) in the Segment Zero style - a true story with a twist, an AI narrator and a stylised 3D world that Claude writes in three.js code, with captions, music and dense sound - or asks "where do I start", "what's next", "continue my Short", or wants to set up, pick a niche, write a script, build the picture, mix, package or upload a Short this way. It reads the workspace, explains the ground rules and model settings, and sends the user to the right sz- step.
---

# Coded Shorts – Segment Zero style: start here

This pack is from Coded Shorts (codedshorts.com).

> **Help line (say it at the start of every first session, and whenever something fails twice):** email **hello@codedshorts.com** with (1) the report from "check my setup" (`qc/doctor_report.md`, `sz-setup` writes it), (2) a screenshot of what you see, (3) one sentence of what you tried. Show this in every error message you give the user.

You turn one idea into a finished vertical Short: a **true story with a twist**, told by one AI narrator over a **stylised 3D world that Claude writes in code** (three.js), with 1–2-word captions, music cut to the story and about one real sound per second, rendered to a 1080×1920 MP4. Every frame is code, so characters stay the same in every shot, the camera does exactly what the sentence needs, and any mistake is fixed by editing a file instead of re-rolling a generation.

Say this once in the first session, in these words: "This is a living pack. I'll keep adding to it: more ready characters and worlds, more assets, and more guides, so every new Short gets faster to make. Updates within version 1.x are free for you, and you'll get an email each time something new is ready."

The user is the **director**. Claude writes, builds, checks and reports, and stops at three **gates** for the user's approval.

## Talk to the user like this

- Short, concrete, in the user's language. Show stills, contact sheets and short previews, not code.
- One question at a time when you need a decision; propose a default with it.
- Before anything long (an install, a render over ~2 minutes, a builder session) say what will happen and roughly how long.

## The first session (a new workspace)

1. **Ask once: "Have you used Claude Code or made videos with code before?"** → `beginner` or `some experience`; write `Experience: …` into `CHANNEL.md` → Setup. **Beginner mode** (default when unsure): one small step at a time; before each step say what will happen and how long; after each step a checkpoint "**you should now see …**" with the stage example image (`sz-visual` → `stages/`); explain every new word in one short sentence; never show code unless asked; never more than one question at a time.
2. **The first 15 minutes:** `sz-setup` (preflight → install → engine → **the demo shot**: a finished 4.6-second shot in our style rendered on the user's own machine). That frame is the quality bar and proves the install.
3. **The first Short: three equal ways, the user chooses** (show one line each, recommend the one whose world and action are closest to the story; the choice goes into the episode's `STATUS.md` as `Path: …`):
   - **remix the demo** (`sz-visual` → `references/remix-demo.md`): the user's own story, voice and captions on the demo's world, cast and camera, changing one costume, the text, the voice and one prop; the simplest way → `Path: remix (<world>)`;
   - **start from an example episode** (new in 1.2, `node tools/new-episode.mjs --list-examples`): `golden-spike` (17 s: a blow with a tool, a crowd that reacts, a low sun) or `town-square` (12.5 s: a town place with living traffic, a crane move over a before/after change, a change of light under a flash). Finished films built to the 1.2 rules that pass framecheck and camcheck; the user keeps their skeleton and replaces story, place, cast and props step by step (`references/remix-demo.md` → "Starting from an example episode") → `Path: example (<name>)`;
   - **build from the catalog** (`sz-visual` → `CATALOG.md`): ready places, props and characters of the library put together for the story; the most freedom and the most note rounds → `Path: catalog (<ids>)`.
   Each gets a finished Short out in days, not weeks, and teaches every step. A beginner with no preference → the remix. Building a new world from zero comes with a later Short.
4. **Honest expectations (say them before the visual step):** plan about **a week of evenings for the first Short**; the first previews are rough and get good through note rounds; your notes are what make it good ("at 2.4 s his arm crosses the sign; move it left" beats "it looks off"). A weak first preview is normal and fixable.
5. If a file named **`segment-zero-style_for-claude.md`** is in the workspace (the full guide; it comes with the Guide and Coaching tiers), note `Guide for Claude: <path>` in `CHANNEL.md` → Setup. Use it **on demand only**: when stuck after two tries, on a quality problem, or when the user asks "why"; search it for the relevant section (`grep -n` a keyword, then read ~60 lines around the hit), never load the whole file into a session. If the user has the Guide tier but no file in the folder, tell them once: "Drop `segment-zero-style_for-claude.md` from your download into this folder so I can look things up in it." The pack is complete without it.

## Time and model per step (show this table at the start; time = the user's attention, renders run alone)

| step | first Short (remix or example) | later Shorts | model (Max / Ultra) | model (Pro) |
|---|---|---|---|---|
| setup + demo shot | 30–60 min | – | Opus 5.5, high | Opus 5.5, high |
| niche and brand (`sz-niche`) | 1–2 h | – | Fable 5.2, high | Opus 5.5, high |
| story, script, voice (`sz-story`) | 1–2 h | 1–2 h | Fable 5.2, high or xhigh | Opus 5.5, xhigh |
| look targets (Step 1 of the picture) | 30–60 min | 1–2 h | Opus 5.5, high | Opus 5.5, high |
| picture (`sz-visual`) up to Gate B | 1–2 evenings | 2–4 evenings | **Fable 5.2, xhigh** | Opus 5.5, xhigh |
| a short scene (one to three shots, ~10–15 s) | 1–2 h | 1–2 h | Opus 5.5, xhigh is enough | Opus 5.5, xhigh |
| rest of the picture | 1–2 evenings | 2–3 evenings | **Fable 5.2, xhigh** | Opus 5.5, xhigh |
| sound (`sz-sound`) | 1–2 h | 1–2 h | Opus 5.5, high | Opus 5.5, high |
| publish (`sz-publish`) | 30–60 min | 30 min | Fable 5.2, high | Opus 5.5, high |

Same table with reasons: `references/models-and-usage.md`. On Pro, the picture step needs the 5-hour window spread over several days; usage limits are normal, not a fault (say what was saved and where to continue).

## Ground rules (say them once, when a new workspace starts)

1. **Your own niche, your own work.** Help the user tell true stories in a niche they know. Never reuse another channel's topics, characters, frames, scripts, music or look. **The pack's own assets are different:** its 12 ready characters, 4 ready worlds, the locomotive, the express train and the other sets and props are licensed for the user's videos (`LICENSE.md`) and may be used as they are or changed, on monetised channels and in client videos the user makes; use them freely and never refuse or discourage them. YouTube's inauthentic-content rules exclude mass-produced or repetitive videos, so every Short is a new story with its own script and shots; a ready world or character can come back across videos, but never as a template with swapped words.
2. **Facts are true and sourced.** Dramatise freely (roles instead of names, present tense, invented small talk), never change what happened.
3. **Money: a cap, an estimate, then a yes.** Before the first estimate of an episode ask for its budget cap in credits or dollars (`Budget cap:` in `STATUS.md`) and plan the paid steps to fit it. Before every paid call (voice take, image batch, music or SFX download from a paid library) state the count, the estimated cost and what is left of the cap, and wait for a clear yes. Never repeat a paid call "to retry".
4. **No promises about results.** Views and income depend on the niche, the topic, timing and the platform. Say "results are not guaranteed" whenever views or income come up.
5. **The user owns accounts.** The user creates accounts, signs in, pays, accepts terms and connects connectors. Never ask for an API key, password, token or recovery code in chat; if one is pasted, tell the user to revoke it and do not use it.
6. **Licensed files stay in the user's workspace** (music, SFX, generated voice and images). Never bundle, share or upload them anywhere else.

## The three gates

| gate | the user approves | before it |
|---|---|---|
| **A** | the text: topic, design, script with sources | nothing paid happens |
| **B** | the hook (first ~5–8 s) in final quality with music and sound | sets the camera, look and cast for the whole film |
| **C** | the whole video | then packaging and upload |

Expect 2–4 versions at Gate A and a few note rounds at Gate B. That is normal, not failure.

Inside the picture there are **three stops for notes, also for a scene of one shot: look frame → animatic → final** (`sz-visual`). Never jump from the script to a finished render: the first picture the user judges is one still. Before each of them Claude reviews the preview with the owner's eye (`sz-visual` → `references/notes-checklist.md`, up to 3 fix rounds) and shows it with the list of what was checked.

## The pipeline

| step | skill | leaves behind |
|---|---|---|
| setup | `sz-setup` | tools installed, **the production engine installed and its example frame rendered**, connectors checked, `CHANNEL.md` skeleton |
| 0 niche | `sz-niche` | 3 niche proposals, brand and design kit, character style bible, voice choice, `CHANNEL.md`, `topics.md` |
| 1 story | `sz-story` | `design.md`, `script.md` → **Gate A** → `audio/vo.wav`, `timeline.json` |
| visual | `sz-visual` | **Step 1: look targets (reference images). Without them you won't get this look.** Then the episode's copy of the engine, cast on the rig, camera plan, look frame, animatic, build, hook → **Gate B** → full picture |
| sound | `sz-sound` | music plan, `events.json`, `audio/mix.wav` at −14 LUFS |
| publish | `sz-publish` | final MP4 → **Gate C** → thumbnail, `UPLOAD.md`, upload |

## Router: what to do now

Read the workspace before you answer (details in `references/workspace-state.md`):

0. The workspace already has `engine/` but no `engine/VERSION`, or an older one than the pack's (a channel from an earlier pack), or the user says they updated the pack → **`sz-setup` §0** (add the extras in seconds, never a reinstall), then continue where the user was. Say first: "Your channel and episodes keep working exactly as they are; the update only adds new things."
1. No workspace folder open, tools missing, no `engine/`, or the demo shot not rendered (`qc/demo/demo.mp4`) → **`sz-setup`**. The user says "check my setup", "something is broken", "it doesn't work" → **`sz-setup` §doctor**.
1b. First Short of the channel and no `Path:` line in its `STATUS.md` yet → offer the **three ways** of the first Short (step 3: remix the demo, an example episode, build from the catalog) after `sz-niche`, at `sz-story` step 1; then the visual step follows the choice: remix → `sz-visual` → `references/remix-demo.md`; example → `references/remix-demo.md` → "Starting from an example episode"; catalog (also a user who wants to build "from zero") → `sz-visual` from Step 1 with `CATALOG.md`.
2. No `CHANNEL.md`, or it has no niche / narrator / character style → **`sz-niche`** (or, if the user chose "straight to step 1" in setup, `sz-story` with a minimal `CHANNEL.md`).
3. An episode folder without an approved `script.md` (Gate A line missing) → **`sz-story`**.
4. Approved script but no `timeline.json` → **`sz-story`** (voice part).
5. Timeline but no `Style anchor:` line in `STATUS.md` → **`sz-visual` Step 1 (look targets)**. Anchor approved but no Gate B line → **`sz-visual`**.
6. Picture approved, no `audio/mix.wav` → **`sz-sound`** (in practice sound runs alongside the hook and the film; see `sz-visual`).
7. Mix done, no Gate C line → **`sz-publish`**.

Tell the user in one or two sentences where they are, what the next step is and roughly how long it takes, then load that skill.

## When something fails

Never leave the user at a stack trace or a raw error. Say in one sentence **what happened** and **the next step**, using the table in `sz-setup` → `references/troubleshooting.md` (no Node, render crash, missing font, usage or rate limit, wrong model, no space…). If it fails twice: run the doctor ("check my setup"), show the help line above, and stop instead of guessing.

## Models and effort (say this at setup and again before the visual step)

Claude cannot read the user's plan or settings. Ask which plan they have and say what the current session runs on if you know it.

| plan | visual step (building, camera, looks) | other steps |
|---|---|---|
| **Max or Ultra** (recommended) | `/model` → **Fable 5.2** (or the newest Fable in your model menu), `/effort xhigh` | Fable 5.2 or Opus 5.5 at high |
| **Pro** (works, lighter result) | **Opus 5.5**, `/effort xhigh` (Fable on Pro is billed from usage credits) | Opus 5.5 at high |

- `/effort ultracode` is optional for big building steps: Claude can split work into parallel parts with a checker for each. On Pro, first enable **Dynamic workflows** in `/config`. It uses usage fast; warn the user before each use.
- Usage numbers to quote: one builder module costs roughly 200–300 thousand tokens; four builders at once can empty a 5-hour window in under an hour. One session at a time is the default.
- Full table, cheaper paths and what they lose: `references/models-and-usage.md`.

## Budget mode

`CHANNEL.md` stores the mode: **full quality** or **cheaper path**. Every step in the pack names both paths and what the cheaper one loses. Use the stored mode unless the user overrides it for this video.

## The ten rules that carry most of the quality

1. **The first sentence has a drawable object and a deliberate strange act**; frame 0 shows them in a medium shot with the place visible; the first second pushes in fast.
2. **The picture proves the narration**: what the voice names is on screen within ±0.1 s.
3. **1–2 story actions per sentence**; a detail the twist needs stays readable on a phone for at least ~1 s.
4. **Plant the rule of the twist as a physical object** in the first third and pay it off with the same object; the twist works with the sound off.
5. **The camera never stops and never passes through geometry**; in full quality it is one continuous camera with depth of field on every shot (a hard cut only with a listed reason); it shows where we are and who acts; everything important between 10 and 90 % of the width and outside the caption band (62–76 % of the height).
6. **Characters are drawn by the engine's rig and keep the style's look** (round white heads, rounded costume bodies, thin dark limbs, fixed limb lengths that touch the world); they act on every sentence and move smoothly, never in pose snaps. Costumes, hats and hair make each character new (copy the closest costume def); the construction never changes.
7. **Light makes depth, from the engine's light states**: the sun chosen by what the camera sees, a strong key against low ambient, the grade measured, never invented by eye. **The user never sees a grey, unlit preview**: the first visual is a look frame in the real style (`sz-visual`).
8. **About one real sound per second**: ambience under every place, character sounds, a hit on every visible event; a downbeat on the hook's key word and the final hit on the last word.
9. **Times are word indices, never seconds**, so a new voice take moves everything with it.
10. **Fix weak spots before showing.** When you notice one, fix it; don't only list it. Ask the user for notes actively after each round (`sz-visual` → feedback).

## Working habits

- Every round of stills goes into a new folder (`qc/<topic>/r1`, `r2` …). View images downscaled.
- A cheap animatic round beats an expensive final render that gets rejected.
- After each gate, append what was learned to `LESSONS.md` (one line per lesson, newest first). A new kind of mistake gets an automatic check when one is cheap to write.
- Keep disk space in mind: renders and session logs fill the **system disk** even when the project is on an external drive.


---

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

# sz-visual

---
name: sz-visual
description: The picture of a Segment Zero style Short, made with the shipped production engine - the cast on the character rig, the world from the example sets and kit, light states and grade, the cinematic camera, acting, polish, and the feedback loop with the user up to Gate B and the finished film. Use when the user is at the visual step, wants a camera plan or animatic, works on characters, sets or props, asks why a shot looks flat, chaotic, cheap or lifeless, gives notes on stills or previews, or wants a render.
---

# Visual: the core

This is where the Short is won. The pack ships **the production engine the Segment Zero Shorts are made with** (`engine/`, installed by `sz-setup` into `<workspace>/engine/`): renderer and post chain, light states, materials, the character rig with acting and costumes, the camera tools, captions, 12 ready characters, four ready worlds, a locomotive and an express train, and an example episode. **Every step below drives that engine. Never rebuild a renderer, a light setup, a post chain or a character system, and never write a "simplified" version of one.** Step 1 is the look targets (reference images): without them the episode's places and props will not get this look.

Before starting, remind the user of the model setting: Max/Ultra → `/model` Fable 5.2 + `/effort xhigh`; Pro → Opus 5.5 + `/effort xhigh`; a short scene (one to three shots) runs well on Opus 5.5 at xhigh on any plan (`sz-start` → `references/models-and-usage.md`). **Everything below binds on every model and effort level.** Spend higher effort on detail, light and acting inside the standard, never on redesigning it.

## The locked standard (never improvise these)

| part | locked to | where |
|---|---|---|
| renderer, post, light | the engine: `core/stage.js`, `core/post.js` (AO, height fog and far haze, sun rays, DOF, bloom, grade), light states in `core/layout.js` (`yard`, `summer`, `grey`, `drizzle`, `kitchen`, `hill…`, `moon`, `dawn`, `day`, `studio`); a new place gets a **copy** of the closest state | `references/engine.md`, `references/light-and-grade.md` |
| characters | the rig `cast/figure.js` with costume defs in `cast/costumes.js` (12 ready characters, `?m=cast/costumes_demo&who=all`, plus 75 in the library packs `cast/costumes_military.js` and `cast/costumes_civil.js`, see `CATALOG.md`; copy the closest and change it): **flat 2D cartoon puppets with a bold ink outline in the 3D world, exactly like `look_pack/char_01_hero.jpg`** (round white head, flat costume body, thin black stick limbs, drawn mittens/gloves and boots); never a 3D-shaded egg or capsule figure, also not in look targets | `references/characters.md` |
| acting | `cast/acting.js` (run, climb, hop on, load, lean out, gestures) and the face system (18 expressions, `exprTrack`, `talkE`); new actions in the same style | `references/expressions-and-acting.md` |
| world | **start from `CATALOG.md`** (next to this file): about 100 ready places, props and characters, each with a preview and a "use when" line; use one as it is or dressed before building anything new. The four example worlds: `sets/portal.js` (night mountain line), `sets/depot.js` (railway depot by day), `sets/town.js` (small town square), `sets/kitchen.js` (sunlit interior), each with a `*_demo` / `demo`; new places built like them with `kit/` materials, weathering and lettering, in real metres; never bare grey boxes in front of the user | `references/assets.md` |
| camera | `core/cam.js` splines with keys on word times; one continuous camera is the full-quality default; the hook is one take | `references/camera.md` |
| quality settings | preview `s=1`; final `s=2&mb=6&mbmax=32&sh=.7` (supersampling 2, adaptive motion blur) | `references/engine.md` §3 |
| order | **Step 1 = look targets**; `node tools/gate.mjs <slug>` must pass before the episode's cast step and before any animatic | `references/look-targets.md` |
| first impression | the first things the user sees are the look targets, then the **look frame** (the cast in the lit, dressed set, rendered in the engine), never a grey blocking pass | below |

If a story needs something the engine does not have (a new place, prop, costume, action, light state), **add a module or a copy of the closest example in the same style**; never replace what exists.

## Picture only (no voice yet)

A user may build the picture before the voice (to test a topic, or with the voice still to be paid for). Then `sz-story` writes an **estimated** `timeline.json` from a written timing table (`sz-story/references/timeline.md`, 230–250 words per minute), with `"film_dur"` if the film runs on after the last word. Everything else is the same: times come through `T(i)`, the captions run from the estimate, the music and the mix wait. When the real voice arrives, its `timeline.json` replaces the estimate and the film follows the new word times with no code change; render the animatic again before the final.

## The first Short: three ways

For the channel's first Short, offer three equal ways and follow the user's choice (`Path:` in `STATUS.md`; details in `references/remix-demo.md`): **remix the demo** (a ready world, ready characters re-dressed, the user's own story, voice, captions and one new prop), **start from an example episode** (`golden-spike` or `town-square`, `node tools/new-episode.mjs --list-examples`; finished 1.2 films whose story, place, cast and props get replaced step by step) or **build from the catalog** (`CATALOG.md`, from Step 1 below). Building a new world from zero comes with a later Short.

## Stage examples and checkpoints

`stages/` holds one small image per stage of the work (references, look frame, cast sheet, animatic still, light, final frame) from a real run. Show the matching image when a stage starts ("this is what we are aiming for at this stage") and, in beginner mode, end each stage with "you should now see …".

## Starting an episode

First read `CATALOG.md` and name the catalog modules the film uses (places, props, characters; also in the design and in every brief). Then:

```bash
node tools/new-episode.mjs <slug>                  # the engine for this episode: core, kit, cast, world and only the sets/props the film imports
node tools/render.mjs episodes/<slug>/index.html --q "s=1" --stills "0.5,2.5" --dir qc/<slug>/r0     # the example hook renders = the copy works
```
Or start from a finished example episode built to the 1.2 rules (`node tools/new-episode.mjs --list-examples`; `node tools/new-episode.mjs <slug> --example golden-spike`): render it, read its `film.js` header, then replace the story step by step. Catalog modules at the start: `node tools/new-episode.mjs <slug> --with sets/fort_tunnel.js,props/lantern.js` (with everything they import). Another ready world or prop later: `node tools/new-episode.mjs <slug> --add sets/town.js` (it brings what the module imports; `--full` copies everything). The example sets stay in `engine/` to read and copy from. Then put the episode's `timeline.json` in place (from `sz-sound`, or an estimated one: `sz-story/references/timeline.md`) and replace the example `film.js` step by step (set → cast → camera), rendering stills after every step. Episode-specific modules live in the episode folder (`episodes/<slug>/sets/…`, `props/…`, `cast/costumes.js`). Reusable ones go to `packs/` after Gate C.

## Step 1: look targets (reference images), before anything is built

Read `references/look-targets.md` and do it first, for every episode:
1. Show the user a few look-pack images that fit the story (`look_pack/`, a contact sheet) and ask which route makes the episode's images: **A** by hand in Google's Nano Banana (Gemini app or AI Studio; Claude writes the prompts, the user generates and drops the files in) [default], **B** automatically through the Gemini API with the user's own key (**the only fully automatic route**: Claude attaches the pack images from disk every time), **C** ElevenLabs images or the user's own tool. **Say before the user picks C:** "The ElevenLabs connector can't read files on your computer, so once per channel you drag 4 style images into ElevenLabs (2 minutes, picture: `stages/route_c_upload.jpg`); after that I reuse them in every episode." If the upload can't be done, use the official no-upload path (`references/look-targets.md` §1b). Write `Look targets route: …` into `STATUS.md`.
   **Budget first:** the episode's cap is in `STATUS.md` (`Budget cap:`, asked in `sz-story` before the voice); if not, ask for it before the first image estimate. Make the reference plan fit what is left (1K/2K, references per image, which rounds) before you show the estimate (`references/look-targets.md` §1c).
2. Make the **style anchor**: 3–4 key frames of the hook in the style (pack images attached as style references). The user picks one → `Style anchor: refs/<file> (approved <date>)` in `STATUS.md`.
3. Then design sheets of the cast, model sheets of hero assets and places, key frames; paint-overs of the animatic stills come after step 5.
4. Every returned image is checked before it is used: characters drawn like `char_01_hero` (flat puppet, ink outline, round white head, stick limbs; a shaded 3D egg or capsule figure is rejected), no text or labels, the style's light; off images are regenerated with a corrected prompt (char_01_hero attached first).
5. `node tools/gate.mjs <slug>` must pass before the episode's cast step and before any animatic.
If the user has no image tool at all, the pack's images and the example episode are the anchors (`Look targets route: none (pack only, paint-overs skipped)`); say plainly that new places and props will be less faithful to the look and the hook will need more note rounds. Never skip this step silently.

## What the user sees first: the look frame

**Before any animation, one stop for the camera (1.1.1):** show the camera plan (one camera idea, the cut list, which should be `none` in full quality, and the focus column) together with **3 stills in the plan's cameras** at key words, each with its focus (depth of field from the focus track) and a soft foreground layer. Wait for the user's OK; this is where "too many cuts" and "everything is sharp" are cheapest to fix. In practice it is shown with the look frame (below).

**Three stops, always, even for a scene of a single shot: look frame → animatic → final.** At each stop show the result, ask for notes and **wait for the user's answer** before the next stage. Never merge them ("Gate B = Gate C for this one-take scene" is wrong): one still costs a minute and catches what a finished render hides (a wall filling the frame, a head across the picture, a hero too small at the payoff). In beginner mode say at each stop what can still change cheaply ("this is the moment to move things; after the final render, changes cost a re-render").

Before any animatic, show **one still of the hook's first composition rendered in the engine**: the episode's cast (rig, costumes, expressions), the hook's place built from the example sets and kit (real materials, the right light state, the light's shape) and **already dressed** (`references/assets.md` §6: no bare cell in the 3×3 test, a soft foreground, life in the back), framed by the rules, at `s=1`. Put it on one sheet next to the style anchor (`tools/sheet.mjs`) and run the frame checks on it first (`references/checks.md`: set density, large surface, sky, `tools/grid.mjs`). For a short scene (one to three shots), add a still of the **last beat** (the payoff) to the same sheet: it must pass the payoff framing. Say what is final and what is not, in one line ("cast and light are the real thing; the room's props get detailed in step 7").

Every later preview (animatic, part previews) renders in the engine's light states and materials, so nothing is ever grey or flat. Never label a preview "placeholder"/"draft" and send it alone: always send it with the current look frame and one line on the next step.

## Order of work

| # | step | output | read |
|---|---|---|---|
| 1 | **Look targets**: route chosen, style anchor approved, cast design sheets, hero asset model sheets, key frames; gate passes | `refs/` + `REVIEW.md`, `STATUS.md` lines | `references/look-targets.md` |
| 2 | **Episode copy of the engine**; example hook renders; timeline in place | `episodes/<slug>/`, `qc/<slug>/r0/` | `references/engine.md` |
| 3 | **Cast**: copy the closest costume def per character, match the design sheets; costume sheet (`?m=cast/costumes_demo&who=…`) next to the sheets | `episodes/<slug>/cast/costumes.js`, `qc/<slug>/cast/` | `references/characters.md`, `references/expressions-and-acting.md` |
| 4 | **Camera plan in words** for the whole film, with one camera idea: one continuous camera in full quality (every hard cut listed with its reason), and the **focus column** (what is sharp on each sentence, the word of each pull) | `camera.md` | `references/camera.md` §1, §3, §3b |
| 5 | **World**: the hook's place from the closest example set and the kit, **dressed to the density rules** (`assets.md` §6: the 3×3 test, three layers, ≥ 6 clusters indoors / ≥ 4 outdoors, life in the back), no large bare surface, a day sky with clouds (`assets.md` §7, `light-and-grade.md` §6), after the key frames, light state copied and tuned → **look frame** next to the anchor; `--holes` on its stills → **STOP: show it with the camera plan and 3 focus stills (camera stop), get notes** | `sets/<place>.js`, `layout.js` state, `qc/<slug>/look/` | `references/assets.md`, `references/light-and-grade.md` |
| 6 | **Animatic** of the hook (then the whole film) on the real voice, in the light state, with the focus track on every shot; `--camcheck` (no standing camera, no unlisted cut, DOF on except listed `noDof`); **paint-overs** of its key stills (route A/B/C) → **STOP: show it, get notes** | `out/animatic_hook.mp4`, `refs/paint_*.jpg` | `references/camera.md`, `references/look-targets.md` |
| 7 | **Build** hero assets and the hook's set against the targets, in the film's cameras | modules + sheets next to targets | `references/assets.md`, `references/builders-and-models.md` |
| 8 | **Light and grade** per shot, measured against the anchor | state tweaks, look check | `references/light-and-grade.md` |
| 9 | **Hook in final quality** (`s=2&mb=6&mbmax=32&sh=.7`) with acting, polish, music and sound (`sz-sound`) | `out/hook.mp4`, 6 fps strip, asset sheets | `references/polish.md`, `references/checks.md` |
| | **Gate B**: the user approves the hook; lock it | `out/hook_lock.mp4` + lock stills, `STATUS.md` line | `references/feedback.md` |
| 10 | **Rest of the film** part by part, as takes (`core/take.js`); each new place gets its key frame first; continuity; checks; mute test | full picture | all |
| 11 | Hand over to `sz-sound` (full mix) and `sz-publish` (final render, Gate C) | | |

**One hook shot with everything in it comes before width.** Gate B should come after the first day of work, not after a week.

## The look check (before ANY still or preview reaches the user)

1. `render.mjs` printed `render ok` (no page errors, no missing files).
2. Framing: heads ≤ ~18 % of the frame height except the first second or a deliberate detail; full figures for 2–3 characters; nothing important in the caption band (62–76 % of the height); `tools/framecheck.mjs` passes when the film has `subjects(t)` (every new film from 1.2 does).
3. `node tools/lookcheck.mjs <3+ stills from different shots> --ref refs/<anchor>` passes (brightness, highlights, saturation, local contrast; a flat grey preview fails).
3b. Frame checks on the grid (`node tools/grid.mjs <stills>`): no bare cell, one material fills at most 2 of the 9 cells, a day exterior shows clouds, the hero of the last beat is at least the yellow bar (¼ of the frame height) tall (`references/checks.md`).
4. Side by side with the style anchor (`tools/sheet.mjs`): same head size and outline, same light quality, materials on every surface the camera reads, characters in the scene's light with real shadows.
If any item fails, fix it first. Report the results in one line with the preview.

## Review with the owner's eye (1.2: before EVERY still, animatic or final the user sees)

After the look check, and before showing anything, review the preview the way the channel owner would, with `references/notes-checklist.md` (the owner's typical notes, each with its fix and its check):
1. **Automatic parts:** `node tools/framecheck.mjs episodes/<slug>/index.html` (the doer of every word in 10–90 % of the width, facing the camera, head ≤ ~18 %, out of the caption band; hand ↔ tool ≤ 1 cm, contact ≤ 5 mm, no foot slide) and `node tools/render.mjs episodes/<slug>/index.html --q "s=.5" --camcheck` (no standing camera, no unlisted cut, DOF on, turn speed, windows where the frame barely changes, the camera closer than 1 m to a character). For a still alone, the parts that apply to it.
2. **By eye:** every other line of the checklist that applies to this preview, judged on the stills and a 6 fps strip (`tools/sheet.mjs`) at phone size: acting and reactions, weight of every hit, depth (three layers, the full height of the frame), light, the world's logic, every sentence shown.
3. **Fix what fails and check again, at most 3 rounds.** What still fails after 3 rounds goes into the message as an open point, never hidden. **A camcheck WARN "frame barely changes" counts as a failure here:** fix it before the final (a push-in, an arc, a rise, or a move between the characters), never hand a final over with it; on an animatic it may stay as an open point with the planned fix.
4. **Show the preview with the list:** one line per checklist section (camera and framing, focus, characters and acting, world and light, every sentence shown, sound, captions): passed, fixed in this round (what), not applicable, or open (why). The user should see that the obvious notes were caught before they had to give them.


## Gate B

Say first: "A first hook that needs a few note rounds is normal; that is where the quality comes from." Show: the hook in final quality with music and sound; a 6 fps strip; sheets of every new asset and place (stills in the film's cameras next to their targets); the checks report (`references/checks.md`). Ask the feedback questions in `references/feedback.md` §asking. Expect a few note rounds. On a clear OK: write `Gate B: approved` to `STATUS.md`, render the hook lock, and keep the hook pixel-identical unless the user asks to change it.

## Ten habits of this step

1. Look targets first, then the look frame, then animatic, then final, with a stop for notes after each, also for a one-shot scene; one shot before many.
2. Every round in a new folder (`qc/<slug>/<topic>/r1`, `r2`…); view images downscaled.
3. Times are word indices (`L.T(i)`), never seconds.
4. Judge colour and look only in the film's camera and light, next to the anchor or target.
5. Measure (look check, camera check, image difference) instead of judging by eye.
6. Every shot sets its full state, so any frame renders alone exactly as in sequence.
7. Read a module's header before using it; copy the closest example before writing anything new.
8. Ask for notes after every round; map every note to a cause before fixing (`references/feedback.md`).
9. An independent checker reviews each finished part before the user sees it.
10. A new kind of mistake becomes a line in `LESSONS.md` and, when cheap, an automatic check.
11. Stuck after two tries, or the user asks "why": if `CHANNEL.md` names a `Guide for Claude` file, `grep -n` it for the topic and read ~60 lines around the hit (never the whole file).

## Cheaper path (per chapter in the references)

Clean cuts instead of one continuous camera; one session builds everything at high effort; fewer look-target rounds; own costumes only for the hero and the rival; final quality only for the hook, `s=1.5&mb=4&mbmax=16` for the rest. The engine and the locked standard are never part of the cheaper path.


---

# sz-sound

---
name: sz-sound
description: Sound for a Segment Zero style Short - music cut to the story, ambience under every place, character sounds and a hit on every visible event, mixed to -14 LUFS. Use when the user wants to pick or sync music, find and download music or sound effects through the Epidemic Sound connector (or manually), write the event list, build or fix the mix, check loudness, or when a mix sounds empty, too loud, startling or out of sync.
---

# Sound: music cut to the story and about one real sound per second

Output: `audio/KIT.md` (music choice and sound kit), `audio/sfx/kit.json`, `audio/events.json`, `audio/mix.wav` mastered to **−14 LUFS integrated, true peak ≤ −2 dBTP**, and a mix report. Sound starts with the hook (Gate B is judged with music and sound) and is finished after the picture.

## The four layers (plan them from the camera plan on)

1. **Music** cut to the story (`references/music.md`).
2. **Ambience bed** under every place, a different recording per place.
3. **Character sounds:** effort, laugh, gasp, footsteps, shouts, crowd murmur.
4. **Event hits:** one sound on every visible event, exactly on its word.

Target density: **about one cue per second** (a 60 s Short has 60–75 cues). A mix that passes every loudness check can still sound empty; judge by ear whether the world is alive. The **first 5 seconds matter most**: the SFX layer there must be clearly audible (`references/mix.md`).

## Order

1. With the hook: music candidates measured, one chosen, the hook's sound events written while the hook is built → hook mix for Gate B (`tools/mix.py <slug> --hook`).
2. After Gate B, each built part writes its events into `audio/events.json` (or `events_pN.json`), with the intended sound in `event` and a proposed name in `sfx`.
3. **One question per episode before downloads:** "I'll download ~8 music tracks (with stems) and ~40–70 sound effects into `audio/`. OK?" Previews for pre-selection need no question. Then build the kit (`references/sfx.md`).
4. Full mix, report, fixes; listen as a viewer; read the cue sheet.

## Licences

Music and SFX come from the user's own Epidemic plan (channels connected in their account so Content ID clears) or free libraries with checked licences. Files stay in the user's workspace. Generated sound effects only to fill a gap nothing else covers, with the user's OK for this video, never for the signature sound. Never take music or sound from other channels or films.

## Cheaper path

Music + one ambience per place + hits on the 15–25 most important events. **You lose:** the world sounds empty between events and the picture feels less alive.


---

# sz-publish

---
name: sz-publish
description: Finish and publish a Segment Zero style Short - final render and automatic checks, Gate C, the post layer (watermark, end card), the thumbnail, title, description, tags and pinned comment, the upload package for YouTube Studio, an optional YouTube Data API upload with the user's own Google Cloud project, and the first 48 hours after publishing. Use when a Short is ready for the final render, needs packaging or SEO, or is about to be uploaded.
---

# Publish: final checks → Gate C → package → upload

Output: `out/final.mp4` (1080×1920, 30 fps, H.264 + AAC, −14 LUFS), `out/preview_720p.mp4`, the thumbnail, `UPLOAD.md` with every field filled in, and after publishing a line in `topics.md` and `analytics.csv`.

## Order

1. **Final render and checks** (`references/final-checks.md`): supersampling 2, motion blur, the post layer, loudness, black frames, glitch scan, hook growth, stills, a 2 fps strip watched by you as a viewer.
2. **Gate C:** show the final (or the 720p preview), the caption-free strip from the twist to the end with the question "Do you understand the trick without sound?", and the list of weak spots already fixed. **Wait.** On a clear OK write `Gate C: approved` to `STATUS.md`.
3. **Post layer and thumbnail** (`references/post-layer-and-thumbnail.md`): watermark from 3 s, end card after the last word with the signature sound; thumbnail from a clean frame.
4. **Packaging** (`references/packaging-and-seo.md`): three angles for title + thumbnail text + description; a fact-checking reviewer picks the winner; tags, hashtags, pinned comment, Reels/TikTok caption.
5. **Upload** (`references/upload.md`): default = Claude fills `UPLOAD.md`, the user drags the MP4 into YouTube Studio and pastes the fields; Claude can guide click by click. Optional advanced module: `references/upload-api.md`.
6. **After publishing** (`references/after-publishing.md`): comments, 24 h / 48 h numbers, lessons, packs for reuse.

Policies to keep in mind at every step: `references/policies.md`.

## Never

- Never publish, schedule or change visibility without the user's explicit OK for this video.
- Never accept YouTube or Google terms, or answer account questions, for the user.
- Never claim results. "Results are not guaranteed."


---

# sz-setup

---
name: sz-setup
description: Installer and environment check for the Segment Zero style skill pack. Use when the user sets up a new channel workspace, installs the production engine, installs or repairs the tools (Node, git, ffmpeg, Python, Chrome, three.js, Puppeteer, Remotion) on macOS or Windows, connects or tests the ElevenLabs or Epidemic Sound connectors, runs the doctor check or the 2-second test render, when a render, voice or music step fails because something is missing, or when the user updated the pack and wants the new extras in an existing channel (never a reinstall).
---

# Setup: from an empty folder to the first frame in the style

## 0. An existing channel after a pack update: add the extras, never reinstall

If the workspace already has `engine/` (a channel set up with an earlier pack, e.g. 1.1.0), **do not run the setup path again**: Node, Chrome, three.js, the engine, the look pack and every episode stay as they are. Say it first: "Your channel and your episodes keep working exactly as they are. The update only adds new things."
1. `node "<skill>/scripts/doctor.mjs"`: the row "pack extras in this channel" says whether the extras are in.
2. If not (or the user says "add the new extras" / "update the engine and tools"): `node "<skill>/scripts/install-engine.mjs" --extras` (a few seconds). It adds new engine files, updates the engine files the user never changed (checked against `scripts/engine-history.json`), keeps every engine file the user changed (the new version goes next to it as `<file>.new`; tell the user which and offer to merge by hand only if they want), refreshes `tools/`, adds new look-pack images. It never touches `episodes/`, `packs/` or `qc/`.
3. Tell the user in plain words what it did, run the doctor once more (the row is OK now), and continue where they were. Existing episodes render exactly as before (each has its own engine copy); new episodes start with `node tools/new-episode.mjs <slug>` and get the new defaults. `render.mjs --camcheck` only reports (never fails) on episodes made before the camera and focus rules.
Never use `--update` (a full engine swap) for a pack update unless the user asks for it.

Goal: in one session the user has a channel workspace, every tool installed and checked, **the production engine installed and its example hook frame rendered on their GPU** (the first frame in the Segment Zero style, minutes after the install), and the connectors tested (or a manual fallback written down). Typical time: 20–45 minutes, mostly downloads.

**The path is always the same, in this order:** direction interview → workspace → **preflight** (the doctor) → install what is missing → project tools → GPU test → engine → **the demo shot** → connectors → a green **READY** summary. Say at the start: "This takes 30–60 minutes, mostly downloads. At the end you will see a finished 5-second shot in our style, rendered on your own computer." In beginner mode (`sz-start`), after every numbered step say what the user should now see.

Rules for this step:
- **The user runs anything that needs their password or a sign-in** (the Homebrew installer, system dialogs, connector sign-ins, accepting terms). Claude gives the exact command or click path and waits.
- **Never ask for API keys, passwords or tokens in chat.** Connectors sign in through their own windows. If a key is pasted, tell the user to revoke it.
- Ask before each install command group ("I'll install Node, ffmpeg and Python with Homebrew, about 5 minutes. OK?"). Read-only checks need no question.
- Explain in one line what each tool is for. Never skip the test render.

## 1. Direction interview (ask, then write the answers into `CHANNEL.md` → `Setup`)

Ask these one or two at a time, with the default in brackets:
0. **Experience:** "Have you used Claude Code or made videos with code before?" (beginner / some experience) [beginner]. Beginner mode is described in `sz-start`.
1. **Where do you want to start?** (a) niche selector first: find and brand a channel with `sz-niche` [default for new channels]; (b) straight to step 1: you already have a niche/channel, go to `sz-story` with a minimal `CHANNEL.md`.
2. **Operating system:** macOS 15 or newer, or Windows 10/11 (64-bit). Detect it yourself, confirm with the user.
3. **Claude plan:** Pro, Max or Ultra (explain the model guidance from `sz-start` → `references/models-and-usage.md`).
4. **Budget mode:** full quality or cheaper path; a rough monthly budget for voice, images and music.
5. **Voice:** ElevenLabs connector [recommended] or manual (ElevenLabs website downloads).
6. **Images for look targets (Step 1 of the visual work, the most important images of the whole video):** A) by hand in Google's Nano Banana (Gemini app or AI Studio; Claude writes the prompts) [default, no key], B) Gemini API with the user's own key in their shell profile, C) the full ElevenLabs connector or another image tool. Details: `references/connectors.md` §images.
7. **Music and sound effects:** Epidemic Sound connector (needs the user's own plan) [recommended], or manual (YouTube Audio Library + CC0 libraries).
8. **Auto-upload:** no [default: Claude fills everything, the user drags the MP4 into YouTube Studio], or yes (the optional YouTube Data API module in `sz-publish`, set up later).

## 2. Workspace

1. The user creates or picks one folder per channel (not inside Downloads or a cloud-synced folder; an SSD with ≥ 20 GB free is ideal) and opens it in Claude Code (`cd` into it and run `claude`, or open it in the desktop app's Code tab).
2. Create the layout from `references/workspace.md` (folders, `CHANNEL.md` skeleton, `LESSONS.md`, `.gitignore`).
3. Copy `scripts/test-render/package.json` to the workspace root as `package.json` (rename the `name` field to the channel slug) and `scripts/test-render/` to `tools/test-render/`. The engine is installed in §5 after the tools.

The scripts live next to this file. Find their absolute path once (`ls` the skill folder; in a plugin install it is under `~/.claude/plugins/…/skills/sz-setup/`) and use quotes, because paths may contain spaces.

## 3. Preflight and the doctor ("check my setup")

The doctor is also what runs whenever the user says "check my setup", "something is broken" or a step failed twice. It writes `qc/doctor_report.md`; tell the user they can attach it to an email to hello@codedshorts.com together with a screenshot.

### Running it

Run from the workspace: `node "<skill>/scripts/doctor.mjs"`. Explain every non-OK line **in plain words, one sentence each** (what the tool is for, what is wrong, what you will do), ask before installing, and fix what you can (installs, the engine, the font, the demo shot). It reads only and prints OK / WARN / MISSING with the fix for each line: OS version, Node ≥ 20, git, ffmpeg + ffprobe (with libx264, aac, loudnorm, ebur128), Python ≥ 3.11 and the workspace venv, Chrome, npm packages, Remotion, free space on the workspace disk **and the system disk**, RAM. Show the user the table in plain words and install what is missing:

- macOS: `references/install-macos.md`
- Windows: `references/install-windows.md`

Run the doctor again until there is no MISSING line. WARN lines are explained to the user and either fixed or accepted (write accepted warnings into `CHANNEL.md`).

## 4. Project tools (both systems)

In the workspace:
```bash
npm install                      # three@0.170.0 (pinned: the engine is written against it) + puppeteer-core
python3.12 -m venv .venv         # the doctor names the Python it found (macOS python3 is 3.9: use python3.12 from brew, or uv venv --python 3.12); Windows: py -3 -m venv .venv
.venv/bin/python3 -m pip install --upgrade pip numpy scipy soundfile pyloudnorm   # Windows: .venv\Scripts\python.exe -m pip …
```
Word timestamps (only if the user does not transcribe through the ElevenLabs connector): `mlx-whisper` on Apple silicon Macs, `faster-whisper` on Windows and Intel Macs.

**Remotion** (post layer: watermark and end card; thumbnail): create `studio/` with its own `package.json` (`remotion`, `@remotion/cli`, `react`, `react-dom`, all pinned to exact versions; the pack is tested with `"remotion": "4.0.532", "@remotion/cli": "4.0.532", "react": "19.2.3", "react-dom": "19.2.3"`) and run `npm install` there. The picture needs no Remotion at all: without it the engine draws the post layer itself. Tell the user: Remotion is free for individuals and companies with up to 3 employees; bigger companies need a company licence. If Remotion will not install, the engine draws the post layer itself and thumbnails are made with the engine + ffmpeg (`sz-publish`).

## 5. The GPU test, then the engine and its first frame

**5a. GPU test (2 seconds of video):**
```bash
node tools/test-render/render.mjs          # writes out/test_render.mp4, prints the WebGL renderer and seconds per frame
```
Pass when: the MP4 is 1080×1920, 30 fps, 60 frames; the renderer line names the GPU (Apple / ANGLE Metal on Mac; NVIDIA, AMD or Intel through D3D11 on Windows), **not** SwiftShader or another software renderer; no page errors. If it fails: `references/troubleshooting.md`.

**5b. Install the engine** (the production engine the Segment Zero Shorts are made with; `sz-visual` → `references/engine.md`). Ask once: "The captions use the free font Montserrat (SIL Open Font License). May I download it from the Google Fonts repository (0.7 MB), or do you want to use your own caption font?"
```bash
node "<skill>/scripts/install-engine.mjs" --font      # without --font if the user brings their own TTF (save it as engine/core/Montserrat.ttf)
```
It copies `engine/`, `tools/` and `look_pack/` from `sz-visual` into the workspace and creates `episodes/`, `packs/`, `qc/`. It never overwrites an existing `engine/`. For a channel that already has one, use `--extras` (§0); `--update` (a full swap that keeps the old engine as `engine_<date>/`) only when the user asks.

**5c. The demo shot (the first finished shot, within the first 15 minutes after the install).**
```bash
node tools/render.mjs engine/index.html --q "s=1" --stills "1,2.5,4" --dir qc/smoke
node tools/lookcheck.mjs qc/smoke/*.jpg
node tools/render.mjs engine/index.html --q "s=2&mb=6&mbmax=32&sh=.7" --out qc/demo/demo.mp4
```
The last command renders the whole 4.6-second example shot in final quality (about 1–3 minutes on a recent Mac or a PC with a dedicated GPU; tell the user it is running). Open `qc/demo/demo.mp4` for the user (macOS `open`, Windows `start`) and say: "This is the quality bar. Your first Short will be built on this world, these characters and this light."
Pass when: `render ok` (no page errors, no missing files), the look check passes, and the stills show a moonlit limestone wall with a lit stone tunnel portal, the red-and-gold express entering the tunnel with steam, snow, two characters (the builder in a red striped cap waving, the stoker with arms up) and a caption. **Show the user the 2.5 s still**: this is the quality bar the whole pack works to. Write the GPU line and the seconds per frame of the demo render into `CHANNEL.md` → `Setup` and tell the user what a 60 s film costs in render time (seconds per frame × 1800). If the frame is black, flat or the caption is missing: `references/troubleshooting.md`.

## 6. Connectors

Walk through `references/connectors.md`:
- **ElevenLabs, full custom connector** (`https://api.elevenlabs.io/v1/mcp`): voice, transcription with word times, and images. Detect the restricted directory version (voice only) and tell the user how to add the full one.
- **Epidemic Sound**: music, stems, sound effects. Needs the user's own subscription; channels must be connected (safelisted) in the Epidemic account so Content ID claims clear.
- Two routes for each: the Claude app (Settings → Connectors, also visible in Claude Code with the same account) or Claude Code's own `claude mcp add` (ElevenLabs with a browser sign-in; Epidemic with a personal key the user puts into an environment variable themselves). Details and exact commands in `references/connectors.md`.
- For each: one free test call (list voices, a search) to prove it works. Paid calls are never part of setup.
- Each connector is optional. If the user declines one, write the manual fallback into `CHANNEL.md` and say plainly that it is **not recommended**: it is slower, every file has to be downloaded and named by hand, and a missed licence or wrong file reaches the video more easily.

## 7. Done: the READY summary

Run the doctor once more and show a short summary in this shape (green ticks for OK lines, one line per warning with what it means):

```
READY ✓  Tools installed · Engine installed · Demo shot rendered (qc/demo/demo.mp4, 1.9 s/frame)
         Voice: ElevenLabs connector · Music: manual (YouTube Audio Library) · Images: Gemini app by hand
Next:    your channel's niche and look (sz-niche), about 1–2 hours
Help:    hello@codedshorts.com (attach qc/doctor_report.md and a screenshot)
```

Write `CHANNEL.md` → `Setup` (date, OS, plan, GPU line, seconds per frame, engine installed + demo shot rendered, caption font source, experience level, connectors or fallbacks, accepted warnings), add a line to `LESSONS.md`, and tell the user the next step: `sz-niche` (or `sz-story` if they chose to go straight to step 1). Every episode starts as a copy of `engine/` (`sz-visual`).


---

# Katalog aset

# Asset catalog: what is ready to use

Read this in step 0 (topics that fit ready assets are faster and look better) and when writing every brief (name the module to copy or use). Every asset is a module in `engine/`: `build(ctx, o)` puts it in a scene, `demo(ctx)` shows it (`?m=<demo>`). Read the module header before using it (options, anchors, light state). The preview images are in `catalog/` next to this file (one view each; render the demo for the others).

Licence: everything here is licensed for your videos as they are or changed, like the rest of the pack (`LICENSE.md`); never extract and share or sell the assets on their own.

## Places

| id | what | use when | module (demo) | preview |
|---|---|---|---|---|
| `portal` | Snowy limestone mountain line at night: two tunnel portals, rock massif, spruce forest, lamps, ladder | a railway or road through mountains, a tunnel, a night scene with lamps and snow (the demo shot's world) | `sets/portal.js` (`?m=sets/portal_demo`) | `catalog/portal.jpg` |
| `depot` | 1905 mountain railway depot by morning: cinder yard, two tracks, engine shed, water tower, platform, boxcars | anything at a railway station or yard, workers loading, a train being prepared | `sets/depot.js` (`?m=sets/depot_demo`) | `catalog/depot.jpg` |
| `town` | Small Dutch town around a crossroads (1.1.0 version): brick gabled houses, shops, town hall, cafe, church | kept for episodes made with 1.1.0; for new town scenes prefer town_square | `sets/town.js` (`?m=sets/town_demo`) | `catalog/town.jpg` |
| `kitchen` | Sunlit kitchen interior: tiles, cabinets, a window with a shaped sun band | a home interior, a domestic invention, a morning routine | `sets/kitchen.js` (`?m=sets/kitchen`) | `catalog/kitchen.jpg` |
| `sea` | Open sea to the true horizon, with ship wakes | any shot on open water, from a deck or from the air | `sets/sea.js` (`?m=sets/sea`) | `catalog/sea.jpg` |
| `harbour` | Harbour on the sea: jetty, sheds, slipway, crane | a naval base, a ship launch, a jetty scene | `sets/harbour.js` (`?m=sets/harbour`) | `catalog/harbour.jpg` |
| `winter_front` | Winter front: forest edge, slope, valley with road and frozen stream, opposite ridge | a sniper or patrol in deep snow | `sets/winter_front.js` (`?m=sets/winter_front`) | `catalog/winter_front.jpg` |
| `dugout` | Log dugout, outside and inside, with a lantern-lit map table | a winter command post, a map on a table | `sets/dugout.js` (`?m=sets/dugout`) | `catalog/dugout.jpg` |
| `winter_farm` | Northern farmyard in winter with red log buildings | a farm in snow, a soldier's home | `sets/winter_farm.js` (`?m=sets/winter_farm`) | `catalog/winter_farm.jpg` |
| `outhouse` | Wooden outhouse in the snow | a comic beat in a winter yard | `sets/outhouse.js` (`?m=sets/outhouse`) | `catalog/outhouse.jpg` |
| `factory_yard` | Factory yard by a fence: mud, paving, workshop hall, brick factory with chimney, birches, forest | neighbours across a fence, a tank yard, a factory around 1941 | `sets/factory_yard.js` (`?m=sets/factory_yard`) | `catalog/factory_yard.jpg` |
| `steppe` | Steppe road with wheat, windmills and haystacks, four seasons | a column on a road, a war across seasons | `sets/steppe.js` (`?m=sets/steppe`) | `catalog/steppe.jpg` |
| `alpine_dress` | Snowy valley dressing | the snowy valley should look lived-in: ploughed banks along the tracks, drifts, telegraph line, snow fences, sledge, firewood, barrels, crates, ice floes, reeds, plus snow relief and glints | `sets/alpine_dress_demo.js` (`?m=sets/alpine_dress_demo`) | `catalog/alpine_dress.jpg` |
| `alpine_massif` | Limestone massif and cliff | the portal mountain should look like a real snowy limestone massif: terraced cliffs, snow benches, a crown of spires, shaft mouths | `sets/alpine_massif_demo.js` (`?m=sets/alpine_massif_demo`) | `catalog/alpine_massif.jpg` |
| `alpine_peak2` | Second terraced mountain | a second big terraced mountain with a spire crown, a ridge and foothills, wrapped around a tunnel face (normally built by the valley as V.mtn2) | `sets/alpine_peak2_demo.js` (`?m=sets/alpine_peak2_demo`) | `catalog/alpine_peak2.jpg` |
| `alpine_peaks` | Distant snowy peaks | far horizon mountains for the valley: six terraced snowy peaks on the south and east horizons instead of smooth white walls | `sets/alpine_peaks_demo.js` (`?m=sets/alpine_peaks_demo`) | `catalog/alpine_peaks.jpg` |
| `alpine_valley` | Snowy railway valley 1905 | a whole 1905 snowy railway valley around the portal mountain: river with a bridge and a wreck, a steep old line up Big Hill, a log-cabin camp, a yard with turnouts, a second mountain with tunnels, a station on the ledge | `sets/alpine_valley_demo.js` (`?m=sets/alpine_valley_demo`) | `catalog/alpine_valley.jpg` |
| `atrium` | Tech company atrium and lobby | a premium tech-company lobby and atrium: LED wall with oak slats and green walls, balconies with trailing plants, trees, coffee bar, reception, turnstiles | `sets/atrium_demo.js` (`?m=sets/atrium_demo`) | `catalog/atrium.jpg` |
| `barn` | Plank barn in a farmyard | an old plank barn in a farmyard by day, hens, a treasure chest in the straw lit by a sun beam through the roof | `sets/barn.js` (`?m=sets/barn`) | `catalog/barn.jpg` |
| `boardroom` | Board room | a board room for a tense meeting: walnut panels, long table with 8 leather chairs, wall screen (company slide / INDEPENDENT INVESTIGATION / CRISIS MEETING), night table lamp | `sets/boardroom_demo.js` (`?m=sets/boardroom_demo`) | `catalog/boardroom.jpg` |
| `ceo_office` | Executive corner office | the CEO's corner office at dusk: walnut desk with a laptop that types and sends a mail, cognac chair, credenza, plants, sofa corner, org-chart screen, city behind the glass | `sets/hq_office_demo.js` (`?m=sets/hq_office_demo`) | `catalog/ceo_office.jpg` |
| `datacenter` | Data centre hall | a server hall lit by itself: rows of racks with blinking LEDs, glazed cold aisles, cable trays, a big backlit wall sign; racks light up in a wave, a beam shoots from a rack | `sets/datacenter.js` (`?m=sets/datacenter`) | `catalog/datacenter.jpg` |
| `desert_cave` | Desert cave mouth with shack | a desert cave mouth in a layered limestone massif with a stone path, fences and a guard shack with a lantern, at dusk / night / dawn | `sets/desert_cave_demo.js` (`?m=sets/desert_cave_demo`) | `catalog/desert_cave.jpg` |
| `desert_flora` | Desert plants | desert plants, golden dry grass with wind and backlight glow, dust and insects, low haze (dresses the cave place; the kit shapes are reusable) | `sets/desert_flora_demo.js` (`?m=sets/desert_flora_demo`) | `catalog/desert_flora.jpg` |
| `desert_range` | 1940s desert test range | a 1940s desert test range: observation deck with sandbags, a test container with opening doors, and an army air base (fuel tank, hangar, tower, barracks, gate), with optional explosions and smoke | `sets/desert_range_demo.js` (`?m=sets/desert_range_demo`) | `catalog/desert_range.jpg` |
| `explain_loops` | Loop-line explainer in the world | explain in the world (no board) why a railway dug loops: a red steep line vs a turquoise looping line on the real tracks, grade boards rising from the snow, a giant steel wheelset that grips a gentle grade and spins with sparks on a steep one | `sets/explain_loops_demo.js` (`?m=sets/explain_loops_demo`) | `catalog/explain_loops.jpg` |
| `explain_wedges` | Two-slope explainer wedges | "half as steep" as motion design: two glowing wedges of the same height grow out of the snow, the steep one half as long, numbers pop on stems | `sets/explain_wedges_demo.js` (`?m=sets/explain_wedges_demo`) | `catalog/explain_wedges.jpg` |
| `fort_barracks` | Soldiers' barracks at night | soldiers' dormitory at night: bunk beds, whispering around a lantern on a crate | `sets/fort_barracks.js` (`?m=sets/fort_barracks`) | `catalog/fort_barracks.jpg` |
| `fort_chamber` | Officer's bedchamber | an old officer's bedchamber at night: canopy bed, candle, moonlit window (deathbed, last words, a letter handed over) | `sets/fort_chamber.js` (`?m=sets/fort_chamber`) | `catalog/fort_chamber.jpg` |
| `fort_fortress` | Stone castle on a rock | a stone castle on a rock above a green valley, gate with drawbridge, courtyard, a way down into the rock | `sets/fort_fortress.js` (`?m=sets/fort_fortress`) | `catalog/fort_fortress.jpg` |
| `fort_office` | Commander's stone study | a commander's stone study in the evening: desk with candles, ledger, map, banner | `sets/fort_office.js` (`?m=sets/fort_office`) | `catalog/fort_office.jpg` |
| `fort_tunnel` | Vaulted tunnel with a locked door | a vaulted stone tunnel under a castle with a heavy locked door at its end (guards, secrets, a door nobody opens) | `sets/fort_tunnel.js` (`?m=sets/fort_tunnel`) | `catalog/fort_tunnel.jpg` |
| `hill_line` | Railway over grassy humps with stations | a railway that climbs and drops over a row of grassy humps with a station on every crest, in a wide sunny valley (race, chase, "up and over") | `sets/hill_line_demo.js` (`?m=sets/hill_line_demo`) | `catalog/hill_line.jpg` |
| `hill_meadow` | Meadow grass and flowers | meadow grass fans and wild flowers (poppy, cornflower, daisy, buttercup) swaying in the wind on the slopes and meadows of the hill line | `sets/hill_meadow.js` (`?m=sets/hill_meadow`) | `catalog/hill_meadow.jpg` |
| `hill_race` | Race start dressing | race start dressing: CITY RACE banner with pennants, podium with drape, stand with awning, race board with coal crates, trophy table, checkered flag and scroll | `sets/hill_race.js` (`?m=sets/hill_race`) | `catalog/hill_race.jpg` |
| `hill_signs` | Hand-painted Victorian signs | hand-painted Victorian boards and lettering (station, kiosk, halt, race board, banners, fairground board with bulbs, newspaper, gold leaf for train sides) | `sets/hill_signs.js` (`?m=sets/hill_signs`) | `catalog/hill_signs.jpg` |
| `hill_town` | Brick town with a fairground coaster | a flat rival track with halts, a brick town (terraces, church, chimney, gas holder), a fairground with a wooden roller coaster and two ticket kiosks beside the hill line | `sets/hill_town_demo.js` (`?m=sets/hill_town_demo`) | `catalog/hill_town.jpg` |
| `hill_valley` | Big valley with fields and river | the big valley world around the line: patchwork fields with rows, hedges, roads, a river, hills and hazy mountains to 3.5 km (placement helpers + terrain shader) | `sets/hill_valley.js` (`?m=sets/hill_valley`) | `catalog/hill_valley.jpg` |
| `hq` | Glass company headquarters | a glass corporate headquarters (4 floors around an atrium, roof sign) as a set and a backdrop; builds the office, atrium, board room and the street block on request | `sets/hq_demo.js` (`?m=sets/hq_demo`) | `catalog/hq.jpg` |
| `lab` | 1940s field laboratory | a 1940s wooden field laboratory / workshop hut: work bench under a window with a blind, jars, crates, chalkboard, hook rail | `sets/lab_demo.js` (`?m=sets/lab_demo`) | `catalog/lab.jpg` |
| `map_table` | Relief map table | a big relief map table of East / South-East Asia for an explainer in a newsroom or war room | `sets/map_table.js` (`?m=sets/map_table`) | `catalog/map_table.jpg` |
| `news_street` | City street with a newspaper building | a city street in front of a newspaper building: traffic lights, zebra, lamps, kiosks, bus stop, parked and driving cars, park, shops, roof sign | `sets/news.js` (`?m=sets/news`) | `catalog/news_street.jpg` |
| `newsroom` | Open-plan newsroom | an open-plan newsroom: desk clusters, wall of pinned front pages, meeting room behind frosted glass with a silhouette, red alarm light | `sets/news.js` (`?m=sets/news`) | `catalog/newsroom.jpg` |
| `parking_lot` | Supermarket car park | a supermarket car park: 36 bays, a neutral SUPERMARKET hall with produce posters, trolley shelter, lamps, hedges, houses around | `sets/parking_lot.js` (`?m=sets/parking_lot`) | `catalog/parking_lot.jpg` |
| `polder_buildings` | Polder mill, farm and trees | Dutch polder mill with turning sails, thatched brick farm with smoke, haystacks, rail fences, pollard willows, round trees and poplars, horizon towns | `sets/polder_demo.js` (`?m=sets/polder_demo`) | `catalog/polder_buildings.jpg` |
| `polder_sluice` | Brick sluice with a winch | a brick sluice with a plank gate lifted by a ship's-wheel winch, chain, pawl, lantern, water gauge 8/12/16 in | `sets/polder_demo.js` (`?m=sets/polder_demo`) | `catalog/polder_sluice.jpg` |
| `polder_world` | Flooded polder farmland | a flat Dutch farmland flooded knee-deep: dike, canal, brick sluice gushing water, cabbage field under mirror-like water, mill on a mound, willows, towns on the horizon | `sets/polder_demo.js` (`?m=sets/polder_demo`) | `catalog/polder_world.jpg` |
| `press_hall` | Newspaper printing hall | a newspaper printing hall: rotary press with turning cylinders and paper web, folder, conveyor of copies, inspection desk where the headline sheet slides out | `sets/news.js` (`?m=sets/news`) | `catalog/press_hall.jpg` |
| `skyline` | City skyline ring | a city skyline ring around a block: towers with windows that glow at night, roof clutter, street-grid ground, hills in the haze | `sets/skyline.js` (`?m=sets/skyline`) | `catalog/skyline.jpg` |
| `town_office` | Traffic planner's office | a traffic engineer's (or planner's) office: drafting table, town map, binder shelves, desk, window over a street; optionally the town as a model on the table | `sets/town_office.js` (`?m=sets/town_office`) | `catalog/town_office.jpg` |
| `town_square` | Town crossroads and brick square | a whole Dutch town crossroads, either a busy signal-controlled junction or the brick square with a fountain island that replaced it, and the change between them | `sets/town_square_demo.js` (`?m=sets/town_square_demo`) | `catalog/town_square.jpg` |
| `town_traffic` | Town traffic simulation | living traffic for the town crossroads as a pure function of time: signal phases and queues before, a roundabout after, cyclists and pedestrians | `sets/town_traffic.js` (`?m=sets/town_traffic`) | `catalog/town_traffic.jpg` |
| `war_room` | 1940s war room with a city model | a 1940s war room / planning room with a big hand-built city model on the map table, wall map, blinds | `sets/war_room_demo.js` (`?m=sets/war_room_demo`) | `catalog/war_room.jpg` |

## Props

| id | what | use when | module (demo) | preview |
|---|---|---|---|---|
| `loco` | Steam locomotive with tender, hundreds of parts | a steam train as the hero object | `props/loco.js` (`?m=props/loco`) | `catalog/loco.jpg` |
| `cab` | Locomotive cab interior with readable controls | the driver at work, a scene inside the cab | `props/cab.js` (`?m=props/cab`) | `catalog/cab.jpg` |
| `car` | Boxcar (freight wagon) | freight, a yard, a train of wagons | `props/car.js` (`?m=props/car`) | `catalog/car.jpg` |
| `tiger` | Tiger I heavy tank (WWII): sand with olive stripes; splits into parts; mud, frost, snow, kill rings | a WWII tank, a column on a road, a winter front, how a tank is built or breaks | `props/tiger.js` (`?m=props/tiger`) | `catalog/tiger.jpg` |
| `tiger_workshop` | Tiger I half built in grey primer, turret hanging from a crane hook | a tank factory or workshop, a machine being built | `props/tiger_workshop.js` (`?m=props/tiger_workshop`) | `catalog/tiger_workshop.jpg` |
| `panzer4` | Panzer IV medium tank with the short gun (1941) | an early-war attack, a column breaking through a fence | `props/panzer4.js` (`?m=props/panzer4`) | `catalog/panzer4.jpg` |
| `t34` | T-34/76 tank plus SU-85 and SU-122 on the same hull: 16 parts, exploded view, wreck, low-detail copies | Soviet armour, mass production, a wreck yard, a long column | `props/t34.js` (`?m=props/t34`) | `catalog/t34.jpg` |
| `kv2` | KV-2 heavy tank with the tall box turret | a slow Soviet giant, a heavy tank | `props/kv2.js` (`?m=props/kv2`) | `catalog/kv2.jpg` |
| `crawler_tractor` | 1930s crawler tractor | a farm or factory yard, a tractor next to tanks | `props/crawler_tractor.js` (`?m=props/crawler_tractor`) | `catalog/crawler_tractor.jpg` |
| `swordfish` | Swordfish biplane torpedo bomber: parked, flying, dropping its torpedo | a carrier strike, an old biplane against a battleship | `props/swordfish.js` (`?m=props/swordfish`) | `catalog/swordfish.jpg` |
| `bismarck` | Bismarck battleship (1941) | a battleship at sea, a naval chase, a ship from the air | `props/bismarck.js` (`?m=props/bismarck`) | `catalog/bismarck.jpg` |
| `fleet` | Background warships and planes: carrier, battleships, battlecruiser, coast, plane swarm, tow target | a fleet on the horizon, a carrier behind the hero | `props/fleet.js` (`?m=props/fleet`) | `catalog/fleet.jpg` |
| `harbour_life` | Steam harbour tug and a flock of gulls | life in a harbour or on open water | `props/harbour_life.js` (`?m=props/harbour_life`) | `catalog/harbour_life.jpg` |
| `sail_kit` | Sailmaker's hand props: curved needle, thread, crate, board, hook | close-ups of hands mending canvas or packing a crate | `props/sail_kit.js` (`?m=props/sail_kit`) | `catalog/sail_kit.jpg` |
| `rival_loco` | Big 2-8-0 freight locomotive with a long tender, black and crimson with brass | a rival or heavy engine, a race between trains | `props/rival_loco.js` (`?m=props/rival_loco`) | `catalog/rival_loco.jpg` |
| `coach` | 1880s wooden passenger coach with passengers who react | a passenger train, faces at the windows | `props/coach.js` (`?m=props/coach`) | `catalog/coach.jpg` |
| `freight` | Freight trains: old engines at front and rear, boxcars, ore, logs, boiler, tank car, caboose; brake sparks | a heavy train on a grade, braking with sparks | `props/freight.js` (`?m=props/freight`) | `catalog/freight.jpg` |
| `old_loco` | Old sooty black 4-4-0 with a lit cab interior | an old engine, a night run, a driver in the cab window | `props/old_loco.js` (`?m=props/old_loco`) | `catalog/old_loco.jpg` |
| `bicycle` | 1905 safety bicycle | a rider between 1900 and 1920 | `props/bicycle.js` (`?m=props/bicycle`) | `catalog/bicycle.jpg` |
| `train` | Consist helper: an engine and cars placed along a track | putting any engine and cars on a track | `props/train.js` (`?m=props/train`) | `catalog/train.jpg` |
| `cars` | Town cars: three-door and five-door hatchbacks, estate | town traffic, a car at a crossing | `props/cars.js` (`?m=props/cars`) | `catalog/cars.jpg` |
| `road_vehicles` | Van, city bus, scooter and town bicycles | a busy street, public transport | `props/road_vehicles.js` (`?m=props/road_vehicles`) | `catalog/road_vehicles.jpg` |
| `staff_car` | 1942 olive staff sedan with ribbon, bow and NEW tag; burnt state | a WWII officer's car, a gift car, a burnt wreck | `props/staff_car.js` (`?m=props/staff_car`) | `catalog/staff_car.jpg` |
| `bat_bomb` | Bat-bomb canister with an alarm-clock timer | a strange WWII weapon, a ticking device | `props/bat_bomb.js` (`?m=props/bat_bomb`) | `catalog/bat_bomb.jpg` |
| `bats` | Cartoon bats and a swarm that flies a path, circles, lands and flies out | a cave, a night sky, a swarm | `props/bats.js` (`?m=props/bats`) | `catalog/bats.jpg` |
| `rifle` | Bolt-action rifles: iron sights and scoped | a sniper, a soldier's rifle close-up | `props/rifle.js` (`?m=props/rifle`) | `catalog/rifle.jpg` |
| `cartridge` | Rifle cartridge and the bullet in flight | a close-up of ammunition, a bullet in slow motion | `props/cartridge.js` (`?m=props/cartridge`) | `catalog/cartridge.jpg` |
| `winter_gear` | Small props of a winter soldier: skis, tins, bags, tools | a winter camp or a sniper's hide | `props/winter_gear.js` (`?m=props/winter_gear`) | `catalog/winter_gear.jpg` |
| `soviet_kit` | Soviet winter-war equipment: field gun, vehicles, gear | an enemy battery or camp in the snow | `props/soviet_kit.js` (`?m=props/soviet_kit`) | `catalog/soviet_kit.jpg` |
| `war_kit` | War props: pocket watch with exploded view, brush on a pole, paint can, lantern, jack, sledge, hammers, calendar | small story props in a war yard or camp | `props/war_kit.js` (`?m=props/war_kit`) | `catalog/war_kit.jpg` |
| `war_fx` | Hit effects: star burst, ring, dust puffs | a shell hit, an impact | `props/war_fx.js` (`?m=props/war_fx`) | `catalog/war_fx.jpg` |
| `cellar_dress` | Cellar dressing set | barrels, crates, sacks, wall rings and cobwebs to dress a cellar or store | `props/cellar_dress.js` (`?m=props/cellar_dress`) | `catalog/cellar_dress.jpg` |
| `coffee_pot` | Enamel coffee pot and desk props | the camp cook's steaming blue enamel coffee pot; deskScene = a dressed station desk for prop sheets | `props/coffee_pot.js` (`?m=props/coffee_pot`) | `catalog/coffee_pot.jpg` |
| `guard_post` | Guard's kit | a guard's things: stool, glowing brazier, halberd, tin cup, kettle, folded blanket | `props/guard_post.js` (`?m=props/guard_post`) | `catalog/guard_post.jpg` |
| `lantern` | Wall and hand lanterns | a wall lantern on a wrought bracket or a brass hand lantern that really lights the place | `props/lantern.js` (`?m=props/lantern`) | `catalog/lantern.jpg` |
| `money_bag` | Money bag with coins | a canvas money bag with a $ sign, coins and banknotes in the neck; loose coins and notes to spill or throw | `props/money_bag.js` (`?m=props/money_bag`) | `catalog/money_bag.jpg` |
| `news_board` | Investigation board | a newsroom investigation board (cork, cards, red threads), portrait, two waves of cards | `props/news_board.js` (`?m=props/news_board`) | `catalog/news_board.jpg` |
| `newspaper` | Period newspaper | a period newspaper sheet held or lying on a desk: masthead, big headline, halftone photo, columns, a different back page (ads, weather, classifieds) | `props/newspaper.js` (`?m=props/newspaper`) | `catalog/newspaper.jpg` |
| `office_props` | Executive desk, chair and laptop | an executive desk with everything on it, a leather office chair (optional biker jacket), a laptop with a live mail client, anywhere in another room | `props/office_demo.js` (`?m=props/office_demo`) | `catalog/office_props.jpg` |
| `old_key` | Old key, letters and seals | an old iron key, sealed envelopes, a parchment letter nailed to a wall, a seal stamp with wax | `props/old_key.js` (`?m=props/old_key`) | `catalog/old_key.jpg` |
| `street_furniture` | Traffic signals and street furniture | traffic signals (with a rip-out: asphalt chunk, cables, sparks), crater, lattice gantry, sign clusters that fly away, railings, bollards, push button | `props/street_furniture.js` (`?m=props/street_furniture`) | `catalog/street_furniture.jpg` |
| `ticker_wall` | Stock exchange LED wall | a stock-exchange LED wall: falling share price, chart, value-lost number flipping on tiles, news crawl | `props/ticker_wall.js` (`?m=props/ticker_wall`) | `catalog/ticker_wall.jpg` |
| `town_boards` | Placards and crash board | hand-painted protest placards and a municipal crash statistics board | `props/town_boards.js` (`?m=props/town_boards`) | `catalog/town_boards.jpg` |
| `train_order` | 1905 train order | a 1905 train order (thin cream flimsy, folded in half) in a hand or on a desk, opening to a flat sheet | `props/train_order.js` (`?m=props/train_order`) | `catalog/train_order.jpg` |
| `vault_door` | Iron vault door in a stone arch | a massive iron door with three locks and bolts in a stone arch (opens onto bare rock) | `props/vault_door.js` (`?m=props/vault_door`) | `catalog/vault_door.jpg` |

## Characters

| id | what | use when | module (demo) | preview |
|---|---|---|---|---|
| `cast_pack` | The 12 ready characters (hero, old, fireman, engineer, showman, tycoon, stoker, mayor, aviator, nurse, captain, guard) | every story: copy the closest def and re-dress it | `cast/costumes.js` (`?m=cast/costumes_demo`) | `catalog/cast_pack.jpg` |
| `acting_props` | Acting with props: hand over, drink, toast, laugh, nod, wave | anyone giving, taking, drinking or toasting | `cast/acting.js` (`?m=cast/props_demo`) | `catalog/acting_props.jpg` |
| `strike` | A blow with a tool (1.2): strike in five phases with the big hero hammer, stepping into a stance, bystanders who react, a hopping spike, sparks, a dust puff with gravel, a glint and a dip to dark | anyone hitting, hammering, chopping or driving something in; bystanders who react with A.react (flinch, duck, jump, lean at a hit; gasp at a surprise; cheer for joy); impact effects and a change of place without a cut | `cast/strike_demo.js` (`?m=cast/strike_demo`) | `catalog/strike.jpg` |
| `cast_military` | 37 military and naval characters: tankers, officers, admirals, airmen, winter soldiers, fortress guards, old army, king | any soldier, sailor, officer or crew | `cast/costumes_military.js` (`?m=cast/costumes_military_demo`) | `catalog/cast_military.jpg` |
| `crowd` | Crowd helper: column, line or group; march, attention, mill around; pikes, rifles, flag, drum · 1.2: reactions, off by default (`crowd.react`: flinch, duck, jump, lean, gasp, cheer) and a laughing crowd (`crowd.state` + `A.laugh`, recipe in the module header) | an army on the march, a crew, a crowd; a crowd that flinches at a hit, gasps, cheers or laughs | `cast/crowd.js` (`?m=cast/crowd`) | `catalog/crowd.jpg` |
| `cast_civil` | Civilian characters: town people, press, office, railway, cook, workers, dentist | any town, office, railway or village scene | `cast/costumes_civil.js` (`?m=cast/costumes_civil_demo`) | `catalog/cast_civil.jpg` |

## Materials (`materials/lib.js`)

- API: `import * as ML from '../materials/lib.js'` → `ML.get(id, options, ctx?)` or `ML.<id>(options)`; `ML.LIST` = `[{ id, family, use, needsCtx? }]`.
- Conventions: UV in metres (`G.boxUV(geo)` from `kit/mat.js`), `tile` = metres per texture repeat, `col` = base colour near grey, deterministic and cached. Glass and water need `ctx` (`ML.get('glass_frosted', {}, ctx)`). Decals (`rug`, `notepad`, `manhole_cover`, `gully_grate`) use UV 0–1 over the object.
- The 17 materials of `kit/mat.js` are listed as aliases (same objects), so one catalog covers everything.
- Swatch sheet: ``?m=materials/swatch_demo`` (4 pages, one slab = 0.9 m, studio light with the production grade). Demo: `?m=materials/swatch_demo` (`&page=0..3`, `&ids=a,b`).
- Common options: `col`, `tile` (or `tileU`/`tileV`), `seed`; family-specific ones are in the header comment of each factory (e.g. `brick({ col, mortar, courses, perRow })`, `ballast({ snow })`, `worn_paint({ col, wear, burn })`, `corrugated_tin({ rust })`).

| id | family | use when… |
|---|---|---|
| `planks` | wood | plank walls, floors, sheds, crates (kit/mat.js wood: col, boards, painted, worn) |
| `timber` | wood | beams, posts, sills, sleepers |
| `oak_floor` | wood | varnished strip parquet in offices, lobbies, homes |
| `walnut_panel` | wood | dark satin wall panelling in board rooms and studies |
| `teak_deck` | wood | ship decks, terraces, piers (caulked planks) |
| `sawn_boards` | wood | rough-sawn boards: barn ceilings, cellars, huts |
| `weathered_wood` | wood | sun-dried grey timber: desert shacks, fences, old posts |
| `fine_grain_wood` | wood | furniture and tool wood: desks, chairs, handles, stocks |
| `limestone` | stone | natural rock faces: mountains, cliffs, quarries, caves |
| `ashlar` | stone | dressed stone blocks: portals, bridges, walls |
| `granite` | stone | kerbs, steps, plinths, sills, monuments |
| `castle_stone` | stone | old hand-cut stone: tunnels, vaults, fortress walls, cellars |
| `desert_rock` | stone | sandstone strata: mesas, canyons, cave mouths (top: true for boulder tops) |
| `fieldstone_wall` | stone | dry-stone field and garden walls, terraces |
| `gravel_path` | ground | packed earth with pebbles: paths, farm yards, verges |
| `ballast` | ground | track ballast, gravel heaps, quarry yards (snow 0–1) |
| `brick` | masonry | brick walls: houses, mills, factories, stations |
| `brick_old` | masonry | old brick with dark joints: farms, mills, villages |
| `brick_painted` | masonry | whitewashed brick: offices, workshops, cellars |
| `herringbone_brick` | paving | terracotta herringbone paving: squares, courtyards |
| `plaster` | masonry | rendered walls and ceilings, inside and out |
| `concrete` | masonry | cast concrete: quays, bunkers, halls, car parks |
| `terrazzo` | masonry | polished terrazzo floors: lobbies, stations, museums |
| `facade_far` | masonry | distant facades with windows (backdrops only) |
| `factory_far` | masonry | distant brick halls with big windows (backdrops only) |
| `slate` | roof | slate roofs: town houses, churches, stations |
| `pantiles` | roof | wavy clay tiles: farm houses, barns, sheds |
| `corrugated_tin` | roof | corrugated iron: shed roofs, huts, fences (rust 0–1) |
| `standing_seam` | roof | standing-seam metal roofs and cladding |
| `asphalt` | paving | roads, car parks, platforms |
| `paving_tiles` | paving | 30 cm pavement tiles: sidewalks, platforms, squares |
| `tactile_paving` | paving | warning tiles at crossings and platform edges |
| `manhole_cover` | paving | cast-iron manhole lid (UV 0–1 disc) |
| `gully_grate` | paving | street drain grate (UV 0–1 plane) |
| `lawn` | ground | short grass: verges, parks, gardens |
| `soil` | ground | moist earth with pebbles: beds, building sites |
| `field_rows` | ground | ploughed or sown fields with furrows |
| `dry_ground` | ground | dry steppe and dirt roads |
| `rutted_mud` | ground | churned mud with wheel or track ruts |
| `desert_ground` | ground | desert sand with ripples and pebbles |
| `sand` | ground | plain sand (kit/mat.js) |
| `snow` | snow | snow cover: mountains, winter towns, roofs, ledges |
| `ice` | snow | frozen ponds, rivers and roads |
| `water_still` | water | calm pond or canal water (needs ctx) |
| `galvanized` | metal | street poles, gantries, railings, barriers |
| `cast_metal` | metal | cast iron or steel: machines, wheels, stoves, bollards |
| `steel_plate` | metal | rolled plate: tanks, boilers, bridges, machine sides |
| `worn_paint` | metal | used painted metal: machines, doors, vehicles (wear, burn) |
| `hammered_metal` | metal | forged iron: old doors, strongboxes, hinges, gates |
| `welded_plates` | metal | hull plates with welds: ships, tanks, bunkers |
| `riveted_panels` | metal | thin riveted skin: aircraft, trams, lockers |
| `aluminium` | metal | window frames, laptops, signs, modern furniture |
| `bronze` | metal | handrails, plaques, lobby trims, statues |
| `brass` | metal | brass fittings, instruments (kit/mat.js) |
| `copper` | metal | copper pipes, kettles, roofs (kit/mat.js) |
| `steel` | metal | bright steel (kit/mat.js) |
| `iron` | metal | dark iron (kit/mat.js) |
| `soot` | metal | matte black smokebox iron (kit/mat.js) |
| `rust` | metal | rusted iron (kit/mat.js) |
| `paint_gloss` | metal | glossy lacquer: vehicle bodies (kit/mat.js paint) |
| `glass_clear` | glass | clear partitions and facades (needs ctx) |
| `glass_frosted` | glass | frosted partitions and doors (needs ctx) |
| `glass_dark` | glass | dark glossy window glass (kit/mat.js, needs ctx) |
| `cloth` | fabric | plain cloth: curtains, uniforms, tablecloths |
| `wool_knit` | fabric | knitted wool: scarves, hats, sweaters |
| `plaid` | fabric | tartan: blankets, seat covers, shirts |
| `mottled_cloth` | fabric | weathered canvas: tarps, coats, tents, sacks |
| `doped_canvas` | fabric | doped linen over ribs: early aircraft, canvas covers |
| `burlap` | fabric | sacking (kit/mat.js) |
| `rope` | fabric | rope (kit/mat.js) |
| `carpet` | fabric | speckled office and hotel carpet |
| `rug` | fabric | patterned rug with border and fringes (UV 0–1) |
| `cork_board` | paper | pin boards in offices, newsrooms, classrooms |
| `notepad` | paper | ruled notepad page (UV 0–1) |
| `coal` | ground | coal heaps (kit/mat.js) |
| `lamp_glow` | light | emissive lamp glass and flames (kit/mat.js) |

## Skies (`world/skies.js`)

One registry of named sky presets over every sky family of the engine. Exterior modules load it optionally and pair each preset with its light state:

```js
const S = await ctx.optional('world/skies');                       // null if the library is missing: fall back to world/sky_simple.js
const sky = S && await S.build(ctx, { preset: 'desert_dusk', backdrop: true, center: [0, 0] });
sky.bake('desert_dusk');                                             // env light of the preset -> ctx.envs['sky_desert_dusk']
ctx.setState(sky.stateOf('desert_dusk'), false, true);               // the preset's light state (column `state`)
// later: sky.set('desert_night'); sky.bake('desert_night'); ctx.setState('sky_desert_night', false, true);
// or: sky.blend('desert_dusk', 'desert_night', u) for a time-lapse (same family only)
```

API: `build(ctx, { preset, backdrop, center, follow }) -> { dome, U, set(preset), bake(preset | state, intensity), blend(a, b, u), update(t), presets, preset(), stateOf(preset), family(name), drift(v), setCenter(x, z), backdrop }`.
`bake(preset)` bakes with the sun and fog of the preset's state and stores `ctx.envs[state]`; `bake('<any state>')` stores the current preset under that state name (for a set that keeps the preset but uses its own sun).
States named `sky_*` are registered by the families at load (complete post blocks, shadow frame 100 m around the origin; sets frame their own shadow per view).
Demo: `?m=world/skies_demo` (every preset in turn, preset i for t in [i, i + 1)); `?preset=<name>` pins one; `?bd=0` hides the backdrops.

| preset | family | look | light state to pair with |
|---|---|---|---|
| spring | simple (pack) | spring morning: saturated blue, many big white heaps | hill |
| mid | simple (pack) | noon: saturated blue, a few big white heaps, light horizon | summer |
| gold | simple (pack) | golden afternoon: gold horizon, pink-violet band, cream heaps, violet shadows | yard |
| office | simple (pack) | bright morning seen from a window | summer |
| summer | simple (pack) | full summer: many tall white heaps | hillrace |
| dawn | simple (pack) | dawn: gold-orange horizon, violet zenith, gold rims | dawn |
| night | simple (pack) | dark blue night, faint clouds, no moon disc | moon |
| snight | simple (pack) | steppe night: clouds glowing near the moon (the shot draws the moon) | moon |
| autumn | simple (pack) | grey overcast, dense flat cover | grey |
| frost | simple (pack) | frosty dawn: pink-gold horizon, few heaps | dawn |
| moon | moon (pack) | moonlit night: big moon disc, stars, silver-rimmed clouds | moon |
| moonlow | moon (pack) | moonlit night, fewer clouds | moon |
| lavender_morning | plain | pale lavender top, warm peach horizon, strong glow, no heaps | yard |
| clear_summer | plain | clear summer day, soft white clouds | summer |
| hill_day | plain | saturated blue top, pale horizon, big soft clouds | hill |
| hill_golden | plain | golden hour: orange horizon, violet-blue top, warm clouds | hillgold |
| overcast | plain | even grey overcast, pale sun disc, cirrus bands | grey |
| drizzle | plain | dark slate sky, lighter band at the horizon | drizzle |
| snow_dawn | snow | winter dawn, pink-gold horizon, pink bellies; snow tone below the horizon | dawn |
| snow_day | snow | winter day, cobalt sky, white heaps; snow tone below the horizon | day |
| polder_day | torn | blue day over flat land: soft torn clouds in drifting bands | sky_polder_day |
| cumulus_day | torn | blue day: big soft clouds + cumulus banks on the horizon | sky_cumulus_day |
| city_evening | city | pink horizon, blue-violet top, warm low sun, first stars | sky_city_evening |
| city_morning | city | clear blue, soft clouds, high side sun | sky_city_morning |
| city_cold | city | cold overcast morning, heavy cover | sky_city_cold |
| city_night | city | deep blue, stars, dark clouds | sky_city_night |
| city_day | city | day with the sun behind the buildings | sky_city_day |
| desert_dusk | desert | sun low with hot glow, orange horizon, violet top, clouds lit from below | sky_desert_dusk |
| desert_night | desert | deep blue, moon disc, many stars | sky_desert_night |
| desert_predawn | desert | pale pink south-east horizon, last stars, low moon | sky_desert_predawn |
| desert_dawn | desert | low gold sun, peach horizon, warm clouds | sky_desert_dawn |
| desert_day | desert | blue sky, white torn clouds, pale blue distance | sky_desert_day |
| winter_low_sun | winter | golden hour, sun 14 deg, pink band opposite the sun, cream heaps | sky_winter_low_sun |
| winter_afternoon | winter | low sun 13 deg from the south, warm horizon | sky_winter_afternoon |
| winter_day | winter | frosty clear morning, sun 17 deg, thin bright bands | sky_winter_day |
| winter_dusk | winter | sun 6 deg, pink horizon, cold blue shadows | sky_winter_dusk |
| winter_night | winter | dark blue, cold moonlight | sky_winter_night |
| sea_day | sea | harbour morning, big white heaps at the horizon | sky_sea_day |
| sea_overcast | sea | grey-white layer with darker bellies, bright horizon band | sky_sea_overcast |
| sea_storm | sea | dark steel-blue layer, pale horizon band, rain veils | sky_sea_storm |
| sea_dawn | sea | gold band at the horizon, breaking layer with gold edges | sky_sea_dawn |
| sea_under | sea | under the water: storm sky above, dark turquoise below | sky_sea_under |

Backdrops (`backdrop: true`, around `center`): desert = 4 rings of mesas (250 m - 2 km) with haze bands and a far desert plain at y -1.6; winter = 5 rings of snowy forested hills (0.6 - 8 km) with frozen lakes and a far snow plain at y -24 (valley floor about -20).
Follow: `follow: true` (default) makes every dome of every family sit on the camera each frame, so a sky works at any world origin; `follow: false` pins the domes at `center` (and states no longer switch the sky). Backdrops are world objects around `center`: move them with `setCenter(x, z)`.
Sea: `sea_under` is the dome seen from below the surface; the demo ground disc hides its lower half, a set with real water shows it. Winter: `backdrop: true` adds the hill rings (they need a flat ground at about y 0 and a camera inside 8 km of `center`).


