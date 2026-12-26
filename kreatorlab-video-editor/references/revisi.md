# Revisions (KREATORLAB FLOW step 4)

A revision changes the plan of a video that already exists (or of a quick-check preview). It never changes the
buyer's voice, the source footage or the spoken words, and it never re-asks the style.

## Procedure

1. **Snapshot first.** Before touching any file:
   `node SKILL_DIR/scripts/riwayat.mjs simpan <work folder> "<the buyer's sentence, as they wrote it>"`.
   The work folder is the style's own folder (`/home/claude/work/<style>` on claude.ai), the one that holds
   `creative.json`, `edit.json`, `transcript.json`, `media.json` and any `components/*.jsx`. Several styles → each
   folder gets its own history; snapshot only the folder you are about to change.
   The script copies every file of that folder into `<work folder>/.riwayat/NNN/` and prints
   `RIWAYAT TERSIMPAN NNN`. It skips `node_modules`, `out`, `.cache`, `.remotion`, build folders and any file over
   25 MB, so long raw footage is not copied (revisions never change it anyway). If it prints `RIWAYAT GAGAL`, fix
   the path and run it again before editing.
2. **Find the moment.** Times the buyer mentions are on the **edited** timeline (`t:` refs), not the raw clip. Find the
   element active at that time in `edit.json`.
3. **Change only what was asked**, in `creative.json` (or `style_overrides`, or the custom component). Re-run
   plan-edit and read its lines again (`LINT`, `SLOP`, `colour: ORIGINAL`, …).
4. **Re-render the least you can:**
   - visual change in a short range → `render-video.py ... --redo A-B` with the seconds that changed (only those
     chunks re-render);
   - music / SFX / loudness only → re-run the same render command (frames are reused, it takes seconds);
   - colour or grade → everything (the grade is on every frame, not a `--redo` range).
5. **Look** at stills of the changed part, re-run verify, and deliver as `v2`, `v3`… with a 1–2 sentence report in
   casual Indonesian ("Sudah, zoom di detik 5 aku haluskan. Ada lagi?"). Keep delivered MP4s outside the work folder
   (`/mnt/user-data/outputs` on claude.ai, an output folder next to the work folder on a computer): a restore puts the
   work folder back exactly as it was.

## "Balikin yang tadi"

> **Going back is never a revision:** for "balikin yang tadi" run `pulihkan` directly, never `simpan` first. (`pulihkan` saves the current state itself, and with no number it restores the newest saved version that differs from the current project, so an extra `simpan` cannot make it a no-op.)

"Balikin yang tadi", "yang sebelumnya lebih bagus", "undo", "kembali ke versi 2":
- Last revision → `node SKILL_DIR/scripts/riwayat.mjs pulihkan <work folder>`.
- An older one → `node SKILL_DIR/scripts/riwayat.mjs daftar <work folder>` (number, time, the buyer's sentence), pick the
  matching number, then `pulihkan <work folder> <nomor>`.

`pulihkan` first saves the current state as a new snapshot, so a restore can itself be undone. Afterwards re-run
plan-edit and the full render command. Render chunks are not part of the snapshot (they are large and rebuilt from
the plan), so a restore re-renders the whole video, which takes about as long as the first render. Deliver it as the next `v` number and say in one sentence which version
it is ("Ini aku balikin ke versi sebelum zoom-nya diubah.").

## Request → fix

- "terlalu cepat" → longer `dur`/`typing`, later `end`; "terlalu lambat" → the reverse - always in seconds
- "transisi kebanyakan" → `"cut_fx": "none"` or a shorter explicit list; "terlalu kalem" → intensity high
- "zoom-nya jedug / kaget / nggak smooth" → `"jump_zoom": false`, `"cut_fx": "none"`, and soft punches
  (`style_overrides.camera.smooth: true`, or fewer punches) - NOTED is smooth by default
- "warnanya berubah" / "jangan ubah warna/kontras" / "kok jadi kuning/gelap/pudar" → `"colour": "original"`, re-run
  plan-edit (check the `colour: ORIGINAL` line), re-render everything
- "jangan potong 'eh' yang itu" → `keep_words`
- "kok mirip video sebelumnya" / "kurang kreatif" → back to "Direct it first" in SKILL.md: a new concept, a custom
  signature scene, different title layouts/entrances
- "jangan aneh-aneh" / "simpel aja" → fewer scenes, library elements only, no custom code
- Captions: "subtitlenya kegedean/kekecilan, kecilin/gedein dikit" → one step = about 10–15 % (`style_overrides.captions.size`), never below
  the style's caption minimum (54 px at 1080 wide; verify-output warns under it) — if the buyer wants it smaller than
  that, go to the minimum and say in one line that smaller is hard to read on a phone.
- Note pack: "labelnya kekecilan" → `HeadNote` `size` 34–38 / `weight` 600; "selotipnya kebanyakan" → fewer `NoteTags`
  items or move the list to a `NoteBoard`; "kartunya kelamaan" → an earlier board `end`; "coretannya kecepetan" → a
  later `strikeAt`; "teks gedenya ketutup kepala" → `BigNote` higher `y` / `layer: "below"`
- Reels styles: "halamannya kelamaan" → an earlier `PageCut` `end` (2.5–4 s each); "lingkarannya kekecilan" →
  `face.size` 440–520; "tulisannya kekecilan" → shorter page lines (they auto-fit the width); "ikonnya nutupin
  rambut" → `IconRow` `y: 270, size: 100, labelSize: 34`; "blurnya kelamaan" → an earlier `BlurBeat` `end`; "ganti
  kameranya kebanyakan" (PODCAST) → fewer `dur: 0` camera keys; "hitam-putihnya hapus" (CALM) → drop the `MoodGrade`;
  "SFX-nya kekerasan" → `"sound_effects": "subtle"`
- TYPESET: "kata kuncinya kekecilan" → `style_overrides.captions.size` 160–170; "judulnya ketutup kepala" → `Cutout`
  `shrink` 0.75 or a title line that lands earlier; "bidang ungunya kelamaan" → shorter field beats (3–4 s);
  "ganti warna" → `style_overrides.colors` (`accent`, `accentSoft`, `page`) + the field `color`/`color2`
- Zoom styles: "zoom-nya aneh / kecepetan" → a longer `dive.dur` / `diveDur` (0.95-1.1), one dive fewer, or
  `enterDur` / `exitDur` 0.9-1.0 on the page; "halamannya kelamaan" → an earlier page `end`; "angkanya kecepetan" → a
  longer `count` `dur` (1.0-1.4) and a later `dive.at`; "chip-nya nutupin muka" → higher `dy` (3.0-3.9);
  "bubble-nya kebanyakan" → ≤ 3 `messages`; "korannya kelamaan" → fewer `lines` or drop the `dek`; "jangan zoom ke
  teks" → `exit: "zoom"` / `"fade"` instead of `dive`, drop `TextZoom`
- Depth pack: "teks belakangnya kurang kelihatan" → another `look` (`fill`/`extrude`), `tone`, or a higher `y`;
  "cincinnya kecepetan" → lower `speed`; "doodle-nya kebanyakan" → fewer `Doodles` items; "kurang wow" → a depth
  moment on the shock word (`echo` + `shake`) or a `wall`/`FeedWall` signature
- Brand: "ganti warna brand" / "CTA-nya ganti" → update `kreatorlab-brand.json` (the file the buyer keeps) and the
  converted `$W/brand-kit.json` (mapping in SKILL.md → Brand kit), deliver the updated brand file with the video
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠