# Preset Kreator — the buyer's saved content style (Kreatorlab v2.2.0)

Shared by the three Kreatorlab skills (Video Editor, Motion Graphics, Motion 3D). A creator has their own content
style; the Preset Kreator keeps it so that every next video looks and sounds like theirs and is made in **one go**: the
style was approved once, so it is never chosen, asked or look-checked again. Claude forgets between chats, so the style
lives in a file the buyer keeps. Buyer guide: `PRESET_KREATOR.md`. Tool: `node SKILL_DIR/scripts/preset.mjs`
(`cari`, `baca`, `brand`, `tulis`). Never mention file formats, keys or commands to the buyer; say "Preset Kreator".

## 1. The file

`preset-<channel>.md`: a readable part for the buyer (Indonesian) + a final ```json block that the skills read.
`preset.mjs tulis` writes both from one data object, so they never drift apart: never hand-write or hand-edit the
readable part. One preset per channel; a buyer with two channels has two. The logo file sits next to the preset.

Data keys (all optional except `preset`, `versi`, `nama`; `tulis` fills those three):

| Key | Holds |
|---|---|
| `brand` `handle` `cta` `colors.primary/accent/background` `font` `logo` | identity: the same keys as `kreatorlab-brand.json`, rules in `PRESET_KREATOR.md` › Identitas |
| `kesan` | 1–2 sentences: the feel, and what the channel is about |
| `gaya.motion-graphics` | `{"look": "<LOOK>", "catatan": [...]}` |
| `gaya.motion-3d` | `{"style": "<STYLE>", "catatan": [...]}` |
| `gaya.video-editor` | `{"style": "<id>", "look": "<look>", "defaults": {...}, "styles": {...}, "glossary": {...}, "copy": [...], "catatan": [...]}`: `defaults`/`styles`/`glossary`/`copy` are the editor's own brand-kit keys |
| `naskah` | `{"nada", "durasi" (s), "sapaan", "ekspresi", "catatan": [...]}`: how scripts are written |
| `pembuka` / `penutup` | the opening and closing pattern, what is seen and said ("pertanyaan besar di layar + angka harga") |
| `suara` | `{"narasi": "rekam sendiri" or "ElevenLabs", "elevenlabs": {"nama", "id"}, "tokoh": {"<NAMA>": {"nama", "id"}}, "musik", "sfx"}`: `elevenlabs` = the narrator, `tokoh` = recurring characters (optional) |
| `ciri_khas` | 1–3 signature elements that appear in **every** video: concrete and visible ("angka harga selalu di lingkaran oranye"), never adjectives |
| `boleh_beda` | what may change per video (default: scene composition, illustrations/objects, background colour between scenes from the same palette, camera moves) |
| `riwayat` | `[{versi, tanggal, catatan}]`, kept by `tulis` |

`catatan` per skill = concrete visual choices of that skill that the look/style alone does not fix (caption position
and colour, title case, pace, density, a recurring character, a camera habit). An old `kreatorlab-brand.json` /
`voynann-brand.json` is a preset with identity only (and, for the editor, its saved `defaults`): it keeps working
exactly as before.

## 2. Find it (first thing, every request)

Look in this order: the chat attachments; a file shown in a Claude Project (its content is in your context but often
not on disk: write it verbatim to `<work>/preset-<channel>.md` first); `node SKILL_DIR/scripts/preset.mjs cari
<working folder>` (the working folder, `input/`, the chat uploads); text pasted in the chat. Then `preset.mjs baca
<file>` and keep its output in mind for the whole request.

- Several channels and the message does not say which → the only allowed question: "Pakai Preset Kreator yang mana:
  **A** atau **B**?" Same channel twice → the highest version.
- A preset and an old brand kit → the preset.
- `PRESET RUSAK` (the data block was edited or cut off) → rebuild the data object from the readable part, with
  `versi` = the version shown there + 1 and its riwayat lines copied, `tulis` it as a new file (§4 step 4, no
  `--dari`), and say in one line: "Preset Kreator-mu sempat rusak, sudah aku rapikan; pakai file yang baru ya."
- No preset → everything runs exactly as without this feature.

## 3. Use it

**Priority: the buyer's words in this message > the preset > the skill's own defaults.** A buyer who names another
look/style for this video gets it for this video only; the preset does not change unless they ask to save it.

- **This skill has a section** → its look/style is **locked**: never pick one from the story, never ask the style
  question, never offer other looks. **The look check / preview is skipped** (the style was approved when the preset
  was made), unless the buyer asks to see it first ("lihat dulu", "cek dulu"). Door B stays zero-prompt.
- **This skill has no section yet** (the preset was made in another Kreatorlab skill) → identity, naskah, pembuka/
  penutup, suara and ciri khas still apply where the medium allows; choose the look/style as usual, with the normal
  look check in Door A. After the buyer approves it, offer once to add this skill's section (§4).
- **Identity** → `preset.mjs brand <preset> <path>/kreatorlab-brand.json --skill <id>` writes the brand kit this skill's
  existing brand step already reads (logo copied next to it); then follow the skill's own brand-kit rules unchanged.
- **Script** (Door A of Motion Graphics and Motion 3D): `naskah` replaces NASKAH's smart defaults (duration, tone,
  expression, how viewers are addressed) and its first line names the preset's look: "gaya CAIR (Preset Kreator-mu)".
  Write the opening and closing lines in the preset's `pembuka`/`penutup` pattern. The menu and tweaks stay.
- **Voice** (Door A): `suara.narasi` decides the recommended choice: "ElevenLabs" with a saved voice → recommend it
  and use that same voice (`elevenlabs.id`; a recurring character keeps its `tokoh.<NAMA>` voice); "rekam sendiri" → recommend recording. Music mood and SFX amount follow
  `suara.musik` / `suara.sfx` inside the skill's own sound rules.
- **Every video**: build the `pembuka` and `penutup` pattern and every `ciri_khas`; vary only what `boleh_beda` allows.
  The topic, the story and the words are always new.
- **Check**: the stills you already check before delivery must show each ciri khas and the opening/closing pattern;
  fix silently when one is missing.
- **Topic that fits another look better**: keep the preset (consistency is what the buyer asked for). You may add one
  plain line to the delivery: "Topik ini mungkin lebih pas gaya <X>; bilang aja kalau mau coba."
- **Delivery**: name the preset once where the look is named: "gaya CAIR · Preset Kreator v3".

## 4. Save it ("simpan preset")

Triggers: "simpan preset", "simpan gaya", "simpan gayanya", "pakai gaya ini terus", "biar konsisten", "bikin preset", "update
preset", and the words from before the rename ("kartu gaya", "update kartu"). **Offer** it in one line, at most once per
chat: as the last line of the first delivery made without a preset
(or without this skill's section) — "Suka gayanya? Ketik **simpan preset** biar video berikutnya langsung sama." — and
after the first taste revision of a video made with a preset — "Perubahan ini mau aku masukkan ke Preset Kreator-mu? Ketik
**simpan preset**."

To save:
1. Collect the data from **what was delivered**, not from the first plan: the look/style and every taste revision
   (colours, pace, captions, music/SFX level, opening/closing), identity from the brand kit or the buyer's words, the
   naskah settings of the approved script (tone, length, address, expression), the voice source (and the ElevenLabs
   voice name + id if one was used). For the editor: the settings it actually ran with (`defaults`, `styles.<id>`).
2. `ciri_khas`: pick 1–3 concrete elements that really are in this video and make it recognisable; `pembuka`/
   `penutup`: describe what this video's opening and closing actually do. `kesan` in the buyer's words where possible.
3. An existing preset → load its data (`preset.mjs baca` shows it), change only this skill's section and what the buyer
   changed, keep everything else, and write with `--dari <old preset>` (the version goes up, the history stays).
4. Write the data to `<work>/preset-data.json`, then `node SKILL_DIR/scripts/preset.mjs tulis <work>/preset-data.json
   <out> [--dari <old>] --catatan "<what changed, in plain Indonesian>"`. `<out>`: in a Claude chat
   `/mnt/user-data/outputs/` (present the file); on the buyer's computer their **working folder** (not the project
   subfolder, never the skill folder), so the next `cari` finds it. Copy the logo next to it when there is one.
5. Tell the buyer, exactly this shape (2–3 lines):

   > Ini Preset Kreator-mu (**v1**). Simpan filenya, lalu kirim bareng bahan video berikutnya (atau taruh di Project /
   > folder kerjamu): gayanya langsung sama, tanpa ditanya lagi.
   > Ciri khasnya: <ciri khas, short>. Mau diubah? Bilang aja.

   On a computer the file is already in the working folder: say so instead of "kirim bareng".

## 5. From the buyer's old content ("bikin dari konten lamaku")

The buyer sends 3–5 screenshots or videos of content they already post. Study them (open the images; for a video,
pull a few frames with ffmpeg): palette, title and caption treatment, density, pace, the opening and closing, what
recurs. Pick this skill's **closest** look/style and the adjustments (`catatan`), the bundled font closest to theirs,
1–3 ciri khas. Take the feel, never someone else's logo, character or footage. Then make it real on a topic: Door A
with the normal look check on their next topic (no topic → "Mau dicoba ke topik apa?"); when they approve the look
check, write the preset (§4) and continue the video. Be honest in one line: the result comes close, built on one of the
skill's looks, not a copy.

## 6. Change it later ("v2")

Content revisions (words, facts, order, one scene) never touch the preset. Taste revisions do, but only when the buyer
says to save: then §4 with `--dari`. A buyer who edited the readable part by hand → read what they changed, apply it
to the data, write a new version.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠