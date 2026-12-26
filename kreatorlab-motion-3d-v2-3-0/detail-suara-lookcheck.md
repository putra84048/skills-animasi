# Detail: look check & langkah Voice (Door A) — Kreatorlab Motion 3D

Buka dengan `muse.read` saat menjalankan Door A langkah 2 (look check per gaya, termasuk provisional voice) atau langkah 3 (pilihan suara: rekam sendiri / ElevenLabs connector / API key / situs lain, teks persis ke pembeli).

**2 · Look check** (cheap, before any voice; skipped when a Preset Kreator holds this skill's style — lihat Preset Kreator di `SKILL-original.md`). Set the project up as usual (Setup steps 0–2 below; on a machine's first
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

**3 · Voice.** One message, three choices, one recommendation (ElevenLabs when the script carries expression cues —
NASKAH's default —, own recording when the buyer removed them):
- **Rekam sendiri:** HP ±20 cm dari mulut, ruangan sepi, seluruh naskah sekali ambil → kirim filenya di chat ini.
- **ElevenLabs.** Connection, in this order: the **ElevenLabs connector** in this session (tools that list voices, turn
  text into speech and report a generation's status; pick them by what they do) = connected, no key; otherwise
  `node scripts/suara.mjs cek` in the project (a key on this computer, for Codex / Antigravity / no connectors).
  `node scripts/suara.mjs rencana <naskah> --tulis input/suara.json` lists the speakers (narrator + every `NAMA:` line,
  described by the naskah's `SUARA:` lines) and the credits (≈ 1 per character, model Eleven v4).
  Connected → "Aku buatkan langsung di ElevenLabs: ±<N> kredit dari akunmu", one proposed voice per speaker under the
  choices (`Narator → Sari · Pak Darto → …`, Preset Kreator voice first, speakers clearly different) + "Mau ganti suara?
  Sebut aja namanya."; generate only after that yes (the credits are the buyer's). Connector (tools like `creative_list_voices`
  with `languages: ["id"]`, `creative_generate_speech` with `estimate_only: true` first for the exact price, then model
  eleven_v4 and `generations_count: 1` — its default 2 doubles the cost —, one `flow_id` per film, results via
  `creative_get_generations` → `full_res_url`): one voice → the whole script at once, several speakers → one clip per turn of `suara.mjs rencana
  <naskah> --json` named `input/klip/NN-<speaker>.mp3`; read a background generation's status until done (never start
  it again meanwhile), download each audio link at once (links expire), check it is audio, then `node
  scripts/suara.mjs gabung <story folder>/vo.wav input/klip --naskah <naskah>`. Key: ids into `input/suara.json`, `node
  scripts/suara.mjs buat <naskah> <story folder>/vo.mp3 --suara input/suara.json --ya`. Then step 4.
  Not connected → "Sambungkan ElevenLabs sekali, cukup login (tanpa kunci)"; if picked: "Di aplikasi Claude buka
  **Customize → Connectors**, cari **ElevenLabs**, Connect, login, lalu balas **sudah** (kalau belum terbaca, mulai chat
  baru)." Never ask for a key while the connector route exists; only without connectors: "elevenlabs.io → Developers →
  API Keys → Create key (izin Text to Speech + Voices (Read), boleh User (Read), pasang batas kredit), tempel di sini" →
  `node scripts/suara.mjs kunci <key>` (kept only on this computer; never repeat it or write it into project files).
  No network to ElevenLabs here → a block headed `👉 Tempel ke ElevenLabs:` with the spoken lines and their expression
  cues only (no direction lines, headers or labels) + "pilih model Eleven v4 (atau v3), unduh MP3-nya, kirim ke sini" (several
  speakers: "pakai ElevenLabs Studio, satu suara per tokoh, export satu MP3").
- **Another voice site** (not ElevenLabs): give the spoken lines without expression cues and labels (other sites
  read brackets aloud); several speakers → one numbered block per turn (`01 · Narator`, `02 · Pak Darto`, …), each
  saved under its number.
- **Numbered pieces per speaker** (01-narator, 02-pak-darto, …) are fine as a recording: `node scripts/suara.mjs gabung
  <story folder>/vo.wav <files…> --naskah <naskah>` joins them (silence trimmed, voices levelled); check the printed
  order against the script's turns, then step 4.
- "Lepas ElevenLabs" / "hapus kunci" at any time → `node scripts/suara.mjs lepas`, then one line confirming it.
- **The third choice depends on the style:** CINÉSTORY 3D, CHARACTER FLOW, PANELVERSE, STORYBOOK and CHRONICLE on a Mac →
  the offline voice for a draft (say a recorded voice sounds better; choosing it is the approval of text and voice their
  references require). BEDAH, CERDIK, NEGERI, KOTAK and PALUNG → "tanpa narator dulu" (captions + music + SFX paced from
  the text, as their references describe; when a recording comes later, run `--final` again). TIPIKAL, NEKAT, BONGKAR →
  no voice step (see above). Classic styles → a VO or music/SFX only (production contract step 3).
- Mark the recommended choice with ` (saran aku)` at the end of its line.
- **The buyer picks "rekam sendiri":** reply with exactly one line, "Siap, aku tunggu rekamannya ya. Kirim file suaranya
  ke sini kalau sudah." If the script has expression cues, put the spoken lines once more under it without them (one
  code block), so it reads cleanly aloud.
- One take for the whole script, never per scene (the intonation must flow). The recording's words must be the script's
  words — say so once.
- When the file arrives → step 4 without another question, with the approved script and look.

