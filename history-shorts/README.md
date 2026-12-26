<!-- Numbers are labelled: measured (from our own run, 23 Nov 2026), quoted (a free price check, no credits spent), estimated, or not checked. -->

# History Shorts: a free Claude skill

## 1. What you get

A Claude skill that makes funny, true history Shorts for you. Claude pitches you true stories, you pick one, and Claude writes and fact-checks the script. You turn it into a voice file on the ElevenLabs website (copy, paste, download). Then Claude times every word, makes every picture through Higgsfield, draws cartoon eyes on every face, adds 2D motion to every shot (pose swaps, wobbles, walks, props) and sound, has a second Claude check every shot, and renders the video. You do four small things: paste three prompts, pick a story, OK the script, and make the voice on elevenlabs.io.

**What comes out:** one MP4 file, upright 9:16 (1080 × 1920), 60 to 160 seconds long, ready to upload as a YouTube Short, TikTok or Reel.

The whole thing is three prompts:
1. Install the skill.
2. Pitch me true stories (you pick one, Claude writes and checks the script).
3. Make the Short (after you've made voice.mp3).

The exact prompts are in the guide that came with this zip (and in the video).

**Your folder:** make one empty folder for your Shorts (e.g. `My Shorts` in Documents) and open Claude Code in it. Prompt 1 puts the skill in a hidden `.claude/skills/history-shorts` folder inside it. Every Short you make gets its own folder next to it (e.g. `My Shorts/dancing-plague/`), and the finished video is in that folder's `out/` folder.

---

## 2. What you need

| You need | Which one | Notes |
|---|---|---|
| **A Mac** | Apple Silicon or Intel. | Windows isn't supported yet (see below). |
| **Claude Code** | A paid Claude plan (Pro or higher). | Claude Code is not on the free plan. *Not checked today: confirm on claude.com/pricing.* |
| **A Higgsfield account** | A plan with credits. | One Short used about 80 credits in our test (see section 6). Plans (*quoted 24 Nov 2026* on higgsfield.ai/pricing): Starter $19/month = 270 credits, Plus $59/month = 1,200 credits; first-month and yearly discounts come and go. Credits don't roll over. *Not checked: whether the Claude connector works on Starter.* |
| **Node.js** | Version 18 or newer. The "LTS" download from nodejs.org is the safest. | Very new versions (newer than 26) can break the first-time setup. The setup step tells you if yours is too new. |
| **Xcode command line tools** (Mac only) | Free from Apple. | The face finder uses the Mac's own face detection (Apple Vision), so it needs these to build itself. Your Mac asks to install them the first time if they're missing. |
| **ffmpeg** | Nothing to install. | It comes inside the video engine (Remotion) the skill installs. |
| **A voice** | A free ElevenLabs account (elevenlabs.io), or your own recording. | See section 4. |
| **whisper.cpp** (times every word) | Free. | If it's missing, Claude asks, then installs it with Homebrew (`brew install whisper-cpp`) plus one 142 MB model file. |
| **Disk space** | About 1.5 GB free. | The skill's tools take about 340 MB (*measured*, including the 85 MB headless browser). Our test Short's folder was 737 MB with pictures, voice, checks and two renders (*measured*). |

**Mac only for now.** The skill needs a Mac (Apple Silicon or Intel, macOS 13 or newer is safest: *not checked on older versions*). The face finder that puts the cartoon eyes on every face uses Apple's built-in face detection, which only exists on a Mac. **Windows isn't supported yet.** The rest of the skill would run there, but every face would have to be placed by hand, so we don't recommend it.

**Time per Short:** the final render took about 1 minute 45 seconds for a 93-second Short on an M1 Pro MacBook (*measured*). The full run from story to finished file has *not been timed yet*.

---

## 3. Connect Higgsfield to Claude

Higgsfield makes the pictures. Claude talks to it through a "connector" (an MCP server). There's no API key to copy and no billing page to set up: you just sign in.

The address you need:

```
https://mcp.higgsfield.ai/mcp
```

### If you use Claude Code in the Terminal (Mac) or Command Prompt (Windows)

1. **You're in:** Terminal (Mac) or Command Prompt (Windows). **Do:** paste this and press Return (Enter on Windows):

```
claude mcp add --transport http higgsfield https://mcp.higgsfield.ai/mcp --scope user
```

   **You see:** a line saying the server was added. (`--scope user` makes it work in every folder, not just this one.)
   *Command checked against Claude Code's own help, version 2.1.329.*

2. **Do:** start Claude Code:

```
claude
```

3. **You're in:** Claude Code. **Do:** type this and press Return:

```
/mcp
```

   **You see:** a list of connectors. **Do:** pick `higgsfield`, then **Authenticate**. Your browser opens; sign in to Higgsfield and allow access. **You see:** `higgsfield` now shows as connected.

### If you use the Claude desktop app

1. **You're in:** the Claude app. **Do:** click your name (bottom left) → **Settings** → **Connectors** → **Add custom connector**.
2. **Do:** name it `Higgsfield` and paste the address above. Click **Add**, then **Connect**, and sign in to Higgsfield in the browser window that opens.
3. **You see:** Higgsfield listed under Connectors.

*Not checked: whether a connector added here also shows up in Claude Code in the Terminal. If it doesn't, use the Terminal steps too.*

### Check it works

**You're in:** Claude Code. **Do:** type:

```
What is my Higgsfield balance?
```

**You see:** Claude uses Higgsfield's balance tool and tells you how many credits you have. If it can't, see Troubleshooting.

---

## 4. The voice

You make the voice yourself on the ElevenLabs website: no API key, nothing to set up. After prompt 2, Claude gives you the finished script as one block to copy.

### How to make it on elevenlabs.io
1. Sign in at **elevenlabs.io** (a free account is fine for testing, but the free plan has **no commercial licence**: for a monetised channel you need Starter, $6/month, or higher; *quoted 24 Nov 2026*).
2. Open **Text to Speech** and paste the whole script.
3. Pick a voice. A calm, deadpan British male narrator suits the style. We used **Owen** (search the Voice Library for "Owen").
4. Settings we used: **Speed about 1.1**, **Stability 0.5**, **Style 0.15** (Similarity 0.8, Speaker boost on).
5. Generate, listen once, and download the MP3.
6. Save it as **`voice.mp3`** in your Shorts folder (the folder Claude Code is open in).
7. Prompt 3: *My voice is voice.mp3. Make the Short.*

Our 93-second script was 1,548 characters (*measured*), well inside the free plan's monthly allowance (*quoted 24 Nov 2026: 10,000 credits a month*).

**Claude times every word for you.** The captions and cuts need the exact time of each word, so Claude listens to your file with **whisper.cpp**, a free program that runs offline on your Mac. *Measured on our Mac:* each word lands within about 0.1 s of the real time (median), in under 10 seconds. If whisper isn't installed, Claude asks first, then installs it with Homebrew plus a 142 MB model file. Claude also cuts the pauses down to the style's pace (about 3.1 words a second).

### Other ways
- **Record your own voice.** Read the script in a quiet room, save it as `voice.mp3` (or `.wav`) in the same place, and use the same prompt 3. Any file name works if you say it: *My voice is take2.wav. Make the Short.*
- **ElevenLabs API key (optional, automatic).** If you'd rather Claude makes the voice itself, put a file called `.env` in your Shorts folder with one line `ELEVENLABS_API_KEY=your-key` (TextEdit: Format → Make Plain Text first). **Never paste the key into the chat.** Then say in prompt 3 which voice to use. *Not checked: whether the free plan's API works with Voice Library voices.*

---

## 5. Sound

The skill adds a quiet music bed under the voice and short sound effects on the moments that need them (a whoosh on a fast cut, a stamp, falling coins), then sets the whole Short to −14 LUFS, the loudness YouTube and TikTok expect. You never place a sound: the skill puts each one where something happens on screen.

We can't give you sound files (they're licensed). The skill gets them the first time, in this order:
1. **Epidemic Sound connector:** if you have Epidemic Sound connected to Claude, the skill just gets the effects and the music from there.
2. **Your own files:** if you have some, tell Claude the folder and it sorts them by type.
3. **Otherwise Claude asks you** which you want:
   - **Free sound sites:** Claude finds free effects and music, checks each licence allows monetised videos, and writes down any credit line you need to put in your description (in `sounds/SOURCES.md`).
   - **Generated:** Claude makes its own effects and a simple music loop in code, in seconds. No downloads, no licences, but they **sound more 8-bit and less natural** than real recordings.
   - **No sound:** the Short works with the voice alone.

Whatever you pick stays for every later Short.

Files go in `.claude/skills/history-shorts/sounds/`, two per type, named like `whoosh_1.wav`, `whoosh_2.mp3`. Music goes in `sounds/music/` (any name). The skill decides where each sound goes from what happens on screen; you never place them.

| Name | Plays on | What to look for |
|---|---|---|
| whoosh | fast cuts between scenes | short whoosh, under 0.7 s |
| swish | a character snapping to a new pose, a thrown object | tiny fast swish, under 0.4 s |
| thud | camera punch-ins, jolts | soft low thud |
| pop | a map pin, something bursting | small pop or pluck |
| stamp | a stamp on a document | rubber stamp on paper |
| scribble | handwriting on screen | pen or quill on paper, 1–1.5 s |
| poof | a dust puff | soft poof |
| coins | coins raining or tossed | a few coins dropping |
| splash, crash, boom, bell | the narrator says "water", "crashed", "cannon", "bell"… | one clean hit each |

Music: quirky and sparse, no vocals, steady from the first second, at least 100 seconds. It plays 21 dB under the voice. Everything is then set to −14 LUFS (measured on our test Short: −14.1).

---

## 6. What it costs (from our test Short)

Our test: "The Dancing Plague", a 93-second Short, made 23 Nov 2026.

| What | Amount | Label |
|---|---|---|
| A person or prop cut-out (GPT Image 2.6, medium quality, 1k, see-through background) | 1 credit | measured |
| A set or full scene (GPT Image 2.6, high quality, 2k, 9:16) | 2 credits | measured |
| Pictures in the Short | 66 (39 in the first two rounds: sets, scenes, people and their poses; then 27 more poses, props and sprites for the 2D motion) | measured |
| **Higgsfield credits for the Short (pictures only)** | **80** | measured |
| Same, counting 4 video clips we made and then removed (Kling 3.0, 4.5 credits each) | 98 | measured |
| Look tests before the Short (separate) | 8 | measured |
| ElevenLabs voice | 1,548 characters | measured |
| A typical 90-second Short | 50 to 80 credits | estimated |
| How many Shorts a plan covers | Starter (270 credits): about 3. Plus (1,200): about 15–20 | estimated |

The skill doesn't use AI video: all the motion is 2D on still pictures, which keeps it cheap. Claude always tells you the credit total and waits for your OK before it makes pictures. Prices change, so it checks the price again before every batch.

---

## 7. Make it yours

Remaking our Short gets you nothing. Change these four things:

- **Your corner of history.** Wars, science, crime, food, medicine, one country or one century. Tell Claude in prompt 2 and the pitches stay in your lane.
- **Your voice.** Record it yourself, or pick an ElevenLabs voice nobody else in your niche uses.
- **Your look.** Every picture prompt ends with one "look" paragraph in `references/look.md`. Change that paragraph (say, oil painting, or black-and-white 1920s photo) and every picture follows. Ask Claude for two test pictures first, before a whole Short.
- **Your eyes.** The skill ships one eye style. Ask Claude to draw your own (a different shape, colour or outline), and to show you all the expressions on one test picture before you use it.

After every Short, Claude writes one lesson into the skill's rules, so the next one comes out better.

---

## 8. Troubleshooting

**0. npm prints "13 vulnerabilities" and an esbuild "install-scripts" note during install.** That's normal for the video engine's toolchain (Remotion 4.0.290), which runs only on your own Mac. Nothing to do. **Don't run `npm audit fix --force`**: it upgrades the engine and breaks the skill. *Checked 23 Nov 2026: a fresh install with both messages renders fine.*

**1. "Node is too old" or setup fails on a very new Node.**
Check your version:

```
node -v
```

Below 18, or above 26: install the **LTS** version from nodejs.org, close and reopen Terminal, and run prompt 1 again.

**2. The headless browser won't download** ("No browser", "Still no browser binary").
The video engine renders through a hidden copy of Chrome that it downloads the first time. Run the setup again:

```
node tools/setup.mjs
```

If it still fails, tell Claude: "Use my Google Chrome for rendering." It writes Chrome's location into `local.json`.

**3. Mac: "Could not build the face finder".**
The Xcode command line tools are missing. Install them:

```
xcode-select --install
```

Click **Install** in the window that appears, wait for it to finish, then run prompt 3 again. If it broke after a macOS update, open **System Settings → General → Software Update** and install any "Command Line Tools" update.

**4. Claude can't find Higgsfield, or says you're not signed in.**
In Claude Code, type:

```
/mcp
```

Pick `higgsfield` → **Authenticate** and sign in again. In the desktop app: **Settings → Connectors → Higgsfield → Connect**. If it isn't listed at all, add it again (section 3), then quit and reopen Claude Code.

**5. Out of credits.**
Ask "What is my Higgsfield balance?" Then top up or change plan on higgsfield.ai. Or make the pictures yourself: ask Claude for the list of picture prompts and file names, make them on higgsfield.ai (or any image tool), put them in the Short's `media/img` folder with those names, and tell Claude "The pictures are in. Carry on."
