# Detail: Voice (Door A langkah 3) lengkap — Kreatorlab Motion 3D

Dari SKILL-original.md. Buka dengan muse.read saat masuk langkah Voice: ElevenLabs connector/key, paste-ready, file per speaker, atau rekam sendiri.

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
  No network to ElevenLabs here, or a buyer who would rather not connect ("tempel sendiri aja", "manual aja") → the
  **paste-ready text**: `node scripts/suara.mjs tempel <naskah>`, relay everything under its `---` line exactly as
  printed, code blocks as code blocks (one short line before it is fine, nothing after it). One voice → one box; several
  speakers → **one box per speaker** (all of that speaker's turns, a blank line between turns), each with its own copy
  button and its voice description: the buyer copies once per speaker and sends back one file per speaker. Never give
  a several-speaker script as one block, never one box per turn unless the buyer asks for it (`--giliran`), and never
  send the buyer to a separate ElevenLabs editor to mark lines by hand.
- **Another voice site** (not ElevenLabs): `node scripts/suara.mjs tempel <naskah> --polos` (other sites read brackets
  aloud): the spoken lines without expression cues and labels, one box per speaker, one file per speaker sent back.
- **One file per speaker arrives** (as many files as the script has speakers; any file names): `node
  <skill-dir>/scripts/setup-whisper.mjs` first (it lets the cuts follow the words; skip it only when it reports NOT
  AVAILABLE), then `node scripts/suara.mjs susun <story folder>/vo.wav <files…> --naskah <naskah>`. It finds which file
  is whose, cuts every file into its turns and joins them in script order. `SUSUN SIAP` → step 4, no question. `SUSUN
  PERLU DICEK` → read its `!` lines: a file that does not match its speaker → ask the buyer once which file is which
  voice, then run it again with `"pak darto=<file>"` pairs and a new output name; unclear cuts → go on and let the
  style's own word timing show whether the order holds. Fewer files than speakers → ask for the missing voice by name.
- **Numbered pieces per turn** (01-narator, 02-pak-darto, …) are fine as a recording: `node scripts/suara.mjs gabung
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

