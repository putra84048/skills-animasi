# Revisions — step 5 of both doors

The buyer has seen a look check, a preview or a finished video and asks for a change in ordinary words. A revision is
small, safe and reversible: one change, checked, rendered, reported. Never turn it into a new brief.

## The procedure (every revision, every style)

1. **Save first.** Before touching any file:
   `node SKILL_DIR/scripts/riwayat.mjs simpan <project folder> "<the buyer's sentence, as they wrote it>"`
   It copies the project's source into `<project>/.riwayat/NNN/` with the sentence as its note. It skips
   `node_modules`, `out`, `.cache` and other build folders, and any file over 25 MB (renders and raw recordings are not
   changed by a revision, so they are not needed to go back). Output `RIWAYAT TERSIMPAN NNN` = safe to continue. A new
   part of a series is a new story, not a revision, but run `simpan` anyway: rendering it updates the series memory.
2. **Change only what was asked.** Find the one place in the story data (or, in the classic styles, the film's
   source) that controls it. Everything else — the words, the cast, the cuts, the other shots — stays as it was. If the
   request is unclear ("kurang greget"), ask one short question with two or three concrete choices and a recommendation.
3. **Check what changed.** Run the style's plan / lint / cek step if it has one, then stills at the seconds that
   changed (and one second either side). Look at them yourself against the style's QA. The QA gate still runs before
   every final; a revision never skips it.
4. **Render again** with the style's normal final command (director styles: the same `--final`; classic styles:
   `render:final` with the same `--offset` and `--cuts`). Finished segments are reused where the engine supports it.
5. **Report in one or two plain lines:** what changed and where the new file is. No tool names, no QA jargon.
   Example: "Udah: kamera di bagian 'tapi ternyata…' sekarang lebih dekat ke wajahnya. Videonya di tempat yang sama."

> **Going back is never a revision:** for "balikin yang tadi" run `pulihkan` directly, never `simpan` first. (`pulihkan` saves the current state itself, and with no number it restores the newest saved version that differs from the current project, so an extra `simpan` cannot make it a no-op.)

**Going back.** "Balikin yang tadi", "yang sebelumnya lebih bagus", "batal" →
`node SKILL_DIR/scripts/riwayat.mjs pulihkan <project folder>` restores the version from before the last revision (it
first saves the current state, so the undo itself can be undone), then render again. When the buyer means an older
version ("yang versi pertama", "sebelum ganti warna"): `riwayat.mjs daftar <project folder>` lists the saved versions
with their notes and times; pick the one that matches, `pulihkan <project folder> <nomor>`, render. Tell the buyer in
one line which version is back.

**Never:** change the buyer's voice in a visual revision (no speeding up, trimming, re-voicing or re-timing the
recording); change files inside `SKILL_DIR`; claim a change before the new render exists; pile several unrequested
"improvements" into one revision.

## Common requests → what to do in this engine

Director styles keep the story in data: `stories/<id>/story.json` (CINÉSTORY, CHARACTER FLOW, BEDAH, CERDIK, NEGERI,
TIPIKAL, NEKAT, KOTAK, PALUNG), `stories/<id>/naskah.txt` (STORYBOOK, CHRONICLE), `stories/<id>/object.json` (BONGKAR),
`src/pv-stories/<id>/story.ts` (PANELVERSE). Field names are in each style's reference and `KIT.md`; never edit the
kit's `src/` for one video. Classic styles keep it in the film's own source under `src/`.

| The buyer says | What to do |
|---|---|
| "Bagian … kecepetan / kelamaan", "tahan lebih lama" | The voice sets the clock, so move the picture, not the voice: start the next shot on a later or earlier word, split or merge a beat, hold the last shot longer before the fade. Without a VO (captions only) the text pacing can be loosened in the same data. Classic styles: move the cut keys (VO seconds). Never stretch or cut the recording. |
| "Kameranya lebih dekat / jauh / dari samping", "jangan muter-muter" | Set the shot on that beat: the shot kind, `side`, or `move` (push / pull / still / orbit / rise / track in CERDIK, TIPIKAL, NEGERI, BEDAH; a forced shot in CINÉSTORY and CHARACTER FLOW per their shots reference; the panel's camera in PANELVERSE). Check the new path is clear of walls and people on the stills. Classic styles: the camera track keys. |
| "Tulisannya kegedean / kekecilan / ketutup", "ganti teks judul" | Captions and titles come from the story text and the style's caption settings: shorten the line, choose another highlighted word, change the title text, or the size option the style's reference lists. Keep everything inside the TikTok/Reels safe area. PANELVERSE lettering is per cue (`size`). Spoken words cannot change without a new recording. |
| "Tokohnya ganti …", "pakai kerudung", "rambutnya …", "jadi bapak-bapak" | Change the cast entry (look, outfit, colours, hair, headwear). CERDIK, NEGERI, TIPIKAL, NEKAT: `--cast` → show `out/<id>/tokoh.jpg` first, then the final. CHARACTER FLOW / CINÉSTORY: looks and outfits from their character references. STORYBOOK: the `TOKOH:` line. "Simpan tokoh ini" → the style's Tokoh section (`tokoh-*.json`). |
| "Tempatnya ganti jadi …", "adegan … di pasar / sekolah / pantai", "jangan di rumah terus", "tambahin … di belakangnya" (places) | The place is story data, never the engine: change that scene's place field (and its time if asked), or the built set's description (layout, buildings, furniture, dressing, a new `seed` for a new arrangement); a named prop goes in through the style's set builder (KOTAK: `latar` › `benda`, or the prop as a mark). Split a scene when only part of it moves. A place the style cannot build → the closest one it has, say which in one line, and offer KOTAK (builds any place by name) as a new film. Stills of the changed scenes: the right place, the subject readable, nobody inside furniture. Classic styles: the set in the film's own source. |
| "Warnanya lebih terang / hangat", "jadi malam", "pas hujan" | Time of day / light preset / weather fields where the style has them (`time`, `weather: "rain"` in CERDIK, the place time in CHARACTER FLOW and STORYBOOK, pagi–malam in NEGERI). Palette changes stay inside the style's art direction. |
| "Pakai warna / nama channel aku", "tambah logo di akhir" | Brand kit: `kreatorlab-brand.json` → `src/brand.json` (SKILL.md › Brand kit). Name, handle and CTA go into titles and the closing; the accent colour into labels when it stays readable. The 3D world keeps the style's colours unless the buyer asks. No 3D logo unless asked. |
| "Bikin versi landscape / buat YouTube" | Not a change to the portrait film: the same story with the style's landscape switch (SKILL.md › Format), its own stills review, a second file. PALUNG is portrait only — say so kindly. |
| "Musiknya ganti / lebih pelan", "tambah suara …", "efek suaranya kebanyakan" | The score and effects are synthesised per film: change the sound options the style's reference lists, add or remove a named sound on a beat (PANELVERSE `sfx(...)`), or `--no-music` where the kit has it. The master stays at −14 LUFS; the voice stays on top. Licensed music only if the buyer supplies it. |
| "Bikin part 2 / lanjutannya", "hari berikutnya" | A new episode in the **same project folder**: NEKAT `"series"` + `"continue": true` + `"part"`; NEGERI the next day from `series/<name>/world.json`; saved `tokoh-*.json` for the cast elsewhere. The script goes through NASKAH mode LANJUT (Door A) unless the buyer brings a VO. |
| "Ganti kalimatnya", "naskahnya salah satu kata" | With a recording, spoken words can only change with a new recording (offer the voice step again); a misspelled caption or name is fixed in the text without touching the timing. Without a recording, edit the line and re-check its stills. |
| "Ini VO baru / VO-nya aku rekam ulang" | Copy the new file into the project, read its words again (whisper), re-time the story to it (a film on the script clock `core/film/naskah.ts` retimes itself from the new word times: only swap the timing file and check the anchors still exist; a classic film with typed seconds is moved to the clock now), check stills, render. Everything visual that was approved stays. |
| "Gayanya ganti jadi …" | A different style is a new film in a new project folder (a style project never takes another style's kit). Say what will look different, confirm once, then start that style with the same script and voice. |
| "Hapus subtitle-nya" (CINÉSTORY) | `"captions": "off"` in story.json: no burned captions, the `.srt` is still written (cinestory/directing.md › story.json). Other styles' captions are part of their look; offer shorter ones instead. |
| "Balikin yang tadi" | `riwayat.mjs pulihkan` (above), render again. |
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠