# Detail: buyer's computer, fallbacks, and file map

Open with `muse.read` on the buyer's own computer (not a claude.ai chat), when a fallback is needed, or to find which reference/style/example file to open.

## On the buyer's computer (Claude Code, Codex, Gemini / Antigravity)

Skip this section in a claude.ai chat (`/mnt/user-data` exists): there everything is preinstalled.
- **Step 0, first command:** macOS/Linux `bash SKILL_DIR/scripts/setup-tools.sh node=20 ffmpeg python`, Windows
  `powershell -NoProfile -ExecutionPolicy Bypass -File SKILL_DIR\scripts\setup-tools.ps1 node=20 ffmpeg python`.
  With everything present it only checks (under a second). Anything missing (Python 3.12, FFmpeg + ffprobe, Node +
  npm) is installed into `~/.kreatorlab` from conda-forge through micromamba: no admin, no password, no Homebrew/winget,
  about 1–3 minutes. Before that first install tell the user in one plain sentence and ask once. `KREATORLAB TOOLS READY`
  → if a `PATH PREFIX` line was printed, start every later shell command of this session with it; `KREATORLAB TOOLS
  FAILED` → say the reason plainly and stop.
- Then `python3 $S/inspect-media.py --check --fix`: `--fix` pip-installs the missing Python packages (numpy, SciPy,
  OpenCV, sherpa-onnx, onnxruntime, Pillow) into that Python. A headless browser is not needed up front: Remotion downloads
  its own (~90 MB) on the first render, so the full Remotion engine is used, not the FFmpeg fallback.
- Agent sandboxes (Codex, Antigravity, Cursor) often have no network and write only inside the workspace until a
  command is approved. A download that fails with `ENOTFOUND`, `EAI_AGAIN`, `Could not resolve host`, `Operation not
  permitted`, exit 11 from `setup-tools`, or a sandbox notice → re-run that exact command once with network (and, for
  `setup-tools`, full file) permission and `KREATORLAB_ESCALATED=1` (Codex: escalated permissions; Antigravity:
  `BypassSandbox`). Do the same for `transcribe.py --setup`, `npm ci` and the first render. Tell the user why in one
  sentence; never ask them to type commands.
- Work in a folder inside the agent's workspace instead of `/home/claude/work`, and deliver the final MP4 with its full
  path (there is no `/mnt/user-data/outputs`). No `y/n` prompts. On Windows use PowerShell with the printed
  `PATH PREFIX (PowerShell)`, and `python` (or `py -3`) where this file writes `python3`.

## Fallbacks

- **No headless browser / npm blocked** (in a chat; on a computer first retry with network permission) → `render-video.py --engine ffmpeg`: cuts, face zooms, rhythm pushes,
  word-highlight captions, full sound, still 60 FPS, but no cards, overlays or cut transitions. Say so plainly.
- **Models can't download** → ask for the script text → `transcribe.py --script`; if alignment is also blocked,
  timing is `proportional` (approximate) and you must say so.
- **Footage > 3 min** → tell the user up front that transcription and render take several runs; both stop with
  `NOT FINISHED` and continue from where they stopped when you re-run the same command.
- **Upload too large** → ask them to trim or export 1080p H.264 first.
- **Background-removal model blocked** (GitHub download refused) → the render continues: text planned behind the
  speaker is drawn in front, Cutout shows the swapped background without the pop-out, a `HeadRing` shows only its front
  half and a `FeedWall` is left out. Say so in one line.
- **A custom component fails twice** (bundle or render error) → remove it from `custom_components`, use library
  elements for that beat, and say so in one line.

## File map

| Need | Open |
|---|---|
| Style rules, beat ideas, motion & finish, checklist, tokens | `styles/<id>.md` |
| creative.json schema, layouts, every overlay and its variants, time refs | `references/creative-plan.md` |
| What looks AI-made or templated and what to do instead | `references/anti-slop.md` |
| What to show for any kind of line (pattern → picture → kit recipe), motifs, composition rules | `references/visual-ideas.md` |
| Scene kit (`SceneBuild`) schema: every item kind and param | `references/creative-plan.md` → "SceneBuild" |
| Depth pack: type behind the speaker, head rings, doodles, feed wall, shake/glitch hits | `references/creative-plan.md` → "DEPTH PACK"; `references/visual-ideas.md` → "Depth pack" |
| Premium pack: glossy 3D objects, glass pills, badge arcs, side cards, checklists, poster colour fields, glowing type | `references/creative-plan.md` → "PREMIUM PACK"; `references/visual-ideas.md` → "Premium pack" |
| Note pack: mono labels typed above the head, tape strips, the index card, the highlighted big word, the user's clips taped around the head | `references/creative-plan.md` → "NOTE PACK"; `references/visual-ideas.md` → "Note pack" |
| Reels kit (CLEAN, SPOTLIGHT, BOLD, CALM, PODCAST): PageCut, BlurBeat, IconRow, NameStrip, duo captions, the icon list | `references/reels-kit.md` (code: `assets/remotion/src/styles/reels.jsx`) |
| TYPESET: stack captions, TypePage (card / frames / specimen), TypeBlur, WordScatter, field beats | `references/typeset-kit.md` (code: `assets/remotion/src/styles/typeset.jsx`) |
| Zoom kit (MARKER, GRAPHITE, INTERFACE, PRESS): TextZoom, VoidPage, SerifDrift, DeckPage, ChipPop, AppPage, Notif, PressPage, mark / soft / drift captions, the dive reveals | `references/zoom-kit.md` (code: `assets/remotion/src/styles/{zoomkit.js,zoomfx,marker,graphite,interface,press}.jsx`) |
| Writing a per-video custom scene (only when the kit can't) | `references/custom-components.md` |
| Custom scene skeleton + two worked examples | `assets/custom-examples/` (`_Template.jsx`, `SceneCrowd.jsx`, `ScenePriceTag.jsx`) |
| Brand kit: editor schema / the suite file the buyer keeps | `assets/examples/brand-kit.example.json` / `PRESET_KREATOR.md` (mapping: `DETAIL-brand-preset.md`) |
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
