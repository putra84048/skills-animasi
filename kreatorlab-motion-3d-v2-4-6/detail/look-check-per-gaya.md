# Detail: Look check per gaya (Door A langkah 2) — Kreatorlab Motion 3D

Dari SKILL-original.md. Buka dengan muse.read saat menjalankan look check untuk gaya tertentu. Aturan umum look check ada di SKILL-original.md.


**2 · Look check** (cheap, before any voice; skipped when a Preset Kreator holds this skill's style, see above). Set the project up as usual (Setup steps 0–2 below; on a machine's first
project this is where the one-line notice about the first download is said), build **only the opening beat** (the hook
+ the first 1–2 sentences) with provisional timing (≈ 2.5 spoken words per second), render 3 stills or the style's
contact sheet, check them yourself against the style's QA and fix what you see, then show the buyer the sheet with one
sentence on what the picture shows + "Udah sreg? Balas **gas**, atau bilang aja yang mau diganti." Changes here are cheap (no voice yet): apply
them and show again. "Gas", "lanjut", "oke", "sip" → step 3. Never render a full video at this step. Put the approved script in the story files with every
`[lowercase]` emotion tag removed (step 4 explains why). Per style:

| Style | Look check of the opening beat |
|---|---|
| STORYBOOK | The whole naskah → `stories/<id>/naskah.txt`; `node scripts/book-make.mjs <id> --plan`, then `--stills <the cover + the first page or two>` (no voice needed). |
| CHRONICLE | The whole naskah → `stories/<id>/naskah.txt`; `node scripts/make.mjs <id> --plan`, then `--stills <seconds in the first scene and the first map>` (no voice needed). |
| BEDAH | Parts the opening needs + `story.json` for the opening lines; `--plan` without warnings, then `node scripts/make.mjs <id> --stills <one time inside each opening shot>`. |
| CERDIK, NEGERI | `story.json` for the opening lines; `--plan` without warnings, `node scripts/make.mjs <id> --stills auto` and `--cast` (`out/<id>/tokoh.jpg`) — show the cast card with the stills, as their references already ask. |
| TIPIKAL, NEKAT | `story.json` for the header + the first type / the title + level 1; `--plan`, `--stills auto`, `--cast`. |
| BONGKAR | Model the object; `node scripts/make.ts <id> --look` (four sides) is the check, plus `--plan` and `--stills` for the assembled object and the first parts lifting. |
| KOTAK, PALUNG | `story.json` with `"naskah"` = the opening lines; `node scripts/make.mjs <id> --cek`, then `--stills` → `out/<id>/stills.jpg`. |
| CINÉSTORY 3D, CHARACTER FLOW, PANELVERSE | These directors time everything from a voice. Under a throwaway id `<id>-cek`, make a **provisional offline voice of the opening lines only** with the project's `scripts/tts.mjs <opening.txt> public/audio/<id>-cek.mp3 --words=<story folder>/words.json`, direct that opening (CINÉSTORY: build only the places and objects it needs), then `make.mjs <story.json> --stills=…` (PANELVERSE: `pv-make.mjs <story.ts> --lint`, then `--stills=…`). |
| PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE, SKALA, ULIK, INFRASTRUKTUR, RANCANG, PUSAKA, LIDI, RINTIS, TARKAM | Their **look development** (production contract step 6: a 3–5 s render of the highest-risk element, stills against `references/quality-bar/`) is the look check: do it now, on the opening beat, before the voice. |

The provisional voice exists only to place the stills: it is never delivered, never reused in production (the real
film uses the real id and the real recording) and never explained technically to the buyer. It needs the offline macOS
voice (`check-env` reports it); without it, skip the look check for those three styles and say in one line that the
first pictures come with the video.

