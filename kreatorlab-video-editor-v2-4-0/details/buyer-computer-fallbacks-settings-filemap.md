# On the buyer's computer, fallbacks, settings, file map — Kreatorlab Video Editor v2.4.0

Open with `muse.read` when: the session is NOT claude.ai (`/mnt/user-data` absent); a render/transcription/model/download fails; the buyer names a setting; or you need to locate a reference/example/script.

## On the buyer's computer (Claude Code, Codex, Gemini / Antigravity)

Skip this section in a claude.ai chat (`/mnt/user-data` exists): there everything is preinstalled.

- **Step 0, first command:** macOS/Linux `bash SKILL_DIR/scripts/setup-tools.sh node=20 ffmpeg python`, Windows `powershell -NoProfile -ExecutionPolicy Bypass -File SKILL_DIR\scripts\setup-tools.ps1 node=20 ffmpeg python`. With everything present it only checks (under a second). Anything missing (Python 3.12, FFmpeg + ffprobe, Node + npm) is installed into `~/.kreatorlab` from conda-forge through micromamba: no admin, no password, no Homebrew/winget, about 1–3 minutes. Before that first install tell the user in one plain sentence and ask once. `KREATORLAB TOOLS READY` → if a `PATH PREFIX` line was printed, start every later shell command of this session with it; `KREATORLAB TOOLS FAILED` → say the reason plainly and stop.
- Then `python3 $S/inspect-media.py --check --fix`: `--fix` pip-installs the missing Python packages (numpy, SciPy, OpenCV, sherpa-onnx, onnxruntime, Pillow) into that Python. A headless browser is not needed up front: Remotion downloads its own (~90 MB) on the first render, so the full Remotion engine is used, not the FFmpeg fallback.
- Agent sandboxes (Codex, Antigravity, Cursor) often have no network and write only inside the workspace until a command is approved. A download that fails with `ENOTFOUND`, `EAI_AGAIN`, `Could not resolve host`, `Operation not permitted`, exit 11 from `setup-tools`, or a sandbox notice → re-run that exact command once with network (and, for `setup-tools`, full file) permission and `KREATORLAB_ESCALATED=1` (Codex: escalated permissions; Antigravity: `BypassSandbox`). Do the same for `transcribe.py --setup`, `npm ci` and the first render. Tell the user why in one sentence; never ask them to type commands.
- **A chat sandbox outside claude.ai** (the Gemini app, Codex cloud, an office network) may send HTTPS through its own proxy: curl and pip work, but npm fails with `SELF_SIGNED_CERT_IN_CHAIN` / `UNABLE_TO_VERIFY_LEAF_SIGNATURE`. `render-video.py` handles this itself: before installing Remotion it probes npm, and on a certificate error it hands npm and Node the certificate file the sandbox already has (log line `npm works with <file>`), then renders with the full engine. Never switch certificate checking off (`strict-ssl=false`, `NODE_TLS_REJECT_UNAUTHORIZED=0`): if no file works the script falls back by itself (see Fallbacks). `python3 $S/sandbox_ca.py` prints what npm can reach.
- Work in a folder inside the agent's workspace instead of `/home/claude/work`, and deliver the final MP4 with its full path (there is no `/mnt/user-data/outputs`). No `y/n` prompts. On Windows use PowerShell with the printed `PATH PREFIX (PowerShell)`, and `python` (or `py -3`) where this file writes `python3`.

## Fallbacks

- **No headless browser / npm blocked** (in a chat; on a computer first retry with network permission) → `render-video.py --engine ffmpeg`: cuts, face zooms, rhythm pushes, word-highlight captions, full sound, still 60 FPS, but no cards, overlays or cut transitions. Say so plainly. With the default engine the script does this by itself when npm cannot reach its registry: it answers in seconds with `WARNING: Remotion cannot be installed ... -> FFmpeg fallback` and still writes the video. Relay that to the user. `RENDER BLOCKED` (exit 3) = nothing was rendered; the line says why.
- **Models can't download** → `transcribe.py` prints `SPEECH MODELS NOT AVAILABLE` (exit 3) instead of a transcript. Ask for the script text → `transcribe.py AUDIO --script FILE`: it works with no models and no internet, timing is then `proportional` (approximate) and you must say so. `inspect-media.py --check` showing only `python:sherpa_onnx` / `python:onnxruntime` MISSING does not stop this path: go on with `--script`.
- **Footage > 3 min** → tell the user up front that transcription and render take several runs; both stop with `NOT FINISHED` and continue from where they stopped when you re-run the same command.
- **Upload too large** → ask them to trim or export 1080p H.264 first.
- **Background-removal model blocked** (GitHub download refused) → the render continues: text planned behind the speaker is drawn in front, Cutout shows the swapped background without the pop-out, a `HeadRing` shows only its front half and a `FeedWall` is left out. Say so in one line.
- **A custom component fails twice** (bundle or render error) → remove it from `custom_components`, use library elements for that beat, and say so in one line.

## Settings the user can name

style (table in `details/styles-table-and-aliases.md`) · editing_intensity low/medium/high · aspect_ratio 9:16/16:9/1:1/4:5 · target_duration seconds · caption_style clean/kinetic/highlighted · music enabled/disabled (or their own song) · sound_effects off/subtle/medium/energetic · visual_overlays minimal/moderate/extensive · remove_fillers on/off · cut transitions auto/none · colour style/original ("warna asli": no grading) · creative mode on/off · Preset Kreator or brand kit (file) · brand colours/fonts via `style_overrides` · MOGRAPH MIX look `aurora` (default) / `flat` (no gradients: "tanpa gradasi", "flat", "clean", "nggak kayak AI"). FPS is fixed at 60. Music bed override values: `style_overrides.sound.bed`: impact, system, editorial, playful, cinematic, depth, lumen, note, rec, essay, analog, tally, podcast.

## File map

| Need | Open |
|---|---|
| Style rules, beat ideas, motion & finish, checklist, tokens | `styles/<id>.md` |
| creative.json schema, layouts, every overlay and its variants, time refs | `references/creative-plan.md` |
| What looks AI-made or templated and what to do instead | `references/anti-slop.md` |
| What to show for any kind of line (pattern → picture → kit recipe), motifs, composition rules | `references/visual-ideas.md` |
| Scene kit (`SceneBuild`) schema: every item kind and param | `references/creative-plan.md` → "SceneBuild" |
| Depth pack: type behind the speaker, head rings, doodles, feed wall, shake/glitch hits, camera moves DollyZoom / FrameEscape | `references/creative-plan.md` → "DEPTH PACK"; `references/visual-ideas.md` → "Depth pack" |
| Premium pack: glossy 3D objects, glass pills, badge arcs, side cards, checklists, poster colour fields, glowing type | `references/creative-plan.md` → "PREMIUM PACK"; `references/visual-ideas.md` → "Premium pack" |
| Note pack: mono labels typed above the head, tape strips, the index card, the highlighted big word, the user's clips taped around the head | `references/creative-plan.md` → "NOTE PACK"; `references/visual-ideas.md` → "Note pack" |
| Reels kit (CLEAN, SPOTLIGHT, BOLD, CALM, PODCAST): PageCut, BlurBeat, IconRow, NameStrip, duo captions, the icon list | `references/reels-kit.md` (code: `assets/remotion/src/styles/reels.jsx`) |
| TYPESET: stack captions, TypePage (card / frames / specimen), TypeBlur, WordScatter, field beats | `references/typeset-kit.md` (code: `assets/remotion/src/styles/typeset.jsx`) |
| Zoom kit (MARKER, GRAPHITE, INTERFACE, PRESS): TextZoom, VoidPage, SerifDrift, DeckPage, ChipPop, AppPage, Notif, PressPage, mark / soft / drift captions, the dive reveals | `references/zoom-kit.md` (code: `assets/remotion/src/styles/{zoomkit.js,zoomfx,marker,graphite,interface,press}.jsx`) |
| Podcast kit (RENUNG, TINTA, PIJAR, KUPAS, KENANG, SAYUP): Plate scenes, Wide, Mono, Statement, InkPage, NeonPage, ParchPage, DuoPage, Signature, rasi / tinta / pijar / kupas / label / sayup captions, crop fit, colour wash | `references/podcast-kit.md` (code: `assets/remotion/src/styles/{podkit,plates}.jsx`) |
| Theme kit (MISI, BERKAS, SURAU, GULIR, BIDIK, TEMPEL, LIPUTAN, MANIS, UBIN, GORES): each world's captions, layer, elements, pages and transition; camera moves DollyZoom / FrameEscape | `references/theme-kit.md` (code: `assets/remotion/src/styles/<id>.jsx`; camera moves `components/{Footage,Depth}.jsx`) |
| Writing a per-video custom scene (only when the kit can't) | `references/custom-components.md` |
| Custom scene skeleton + worked examples | `assets/custom-examples/` (`_Template.jsx`, `SceneCrowd.jsx`, `ScenePriceTag.jsx`; `DrawnScenes.jsx` = podcast plate parts drawn per video) |
| Brand kit: editor schema / the suite file the buyer keeps | `assets/examples/brand-kit.example.json` / `PRESET_KREATOR.md` (mapping: `details/brand-kit-and-preset.md`) |
| Preset Kreator: rules / buyer guide / tool | `references/preset-kreator.md` / `PRESET_KREATOR.md` / `scripts/preset.mjs` (`cari`, `baca`, `brand`, `tulis`) |
| Revisions: riwayat (snapshot, undo), request → fix list | `references/revisi.md` |
| Easing, motion blur, text fx, cut transitions, finish | `references/motion-design.md` |
| Cutting, fillers, retakes, rhythm, framing, safe zones, review loop | `references/editing-standards.md` |
| Talking-head storytelling beats | `references/talking-head-direction.md` |
| Caption accuracy, timing, looks | `references/caption-guidelines.md` |
| Voice chain, music, SFX, loudness | `references/audio-guidelines.md` |
| Errors, blocked network, slow renders, HDR, licences | `references/troubleshooting.md` |
| Worked plans (schema + concept each; never copy compositions) | `assets/examples/*.creative.json` (`scene-kit.creative.json`: a whole video composed with SceneBuild; `depth-pack.creative.json`: ring, wall, echo, split, doodles, cutout; `depth.creative.json`, `lumen.creative.json`, `poster.creative.json`, `noted.creative.json`, `clean.creative.json`, `spotlight.creative.json`, `bold.creative.json`, `calm.creative.json`, `podcast.creative.json`: one video per style) |
| Remotion compositor (React) | `assets/remotion/src/` - library overlays; custom scenes go in the work folder |
