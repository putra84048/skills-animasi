# Revisions — step 5 of the Kreatorlab flow

Read this before changing anything in a video the buyer has already seen: the delivered MP4, or the look-check sheet
in Door A. A revision is a small, exact edit to the existing episode project, never a new production. The QC gates,
the sync gate and every render rule in SKILL.md still apply to the revised file.

## The episode project

Revisions happen in the episode project folder made by `bootstrap.mjs` (`mograph-projects/<topic>-<time>`; in a
Claude chat `/home/claude/mograph-projects/<topic>-<time>`), the folder that holds `src/`, `public/`, `input/` and
`out/`. Use its absolute path everywhere below as `<project>`.

A new Claude chat starts from an empty sandbox, so a project from another chat is gone. Say so in one plain line and
offer to make the video again from the same voice and script (they attach them again); never pretend to revise it.

## Procedure (every revision, in this order)

1. **Save first.** Before touching any file:

   ```bash
   node <skill-dir>/scripts/riwayat.mjs simpan <project> "<the buyer's sentence, as they wrote it>"
   ```

   One save per buyer message, even when the message asks for three things. It copies the project's source files to
   `<project>/.riwayat/NNN/` with the sentence as the note. It skips `node_modules`, `out`, `.cache`, `.remotion`
   and any file over 25 MB, so the MP4s in `out/final/` are not in it; they do not need to be, because a render never
   overwrites an earlier MP4.
2. **Change only what was asked.** No "while I'm here" improvements: do not re-pick the look, re-time other scenes,
   regenerate the music, rename things or tidy code the buyer did not mention. When the sentence maps to one concrete
   action (table below), do it without asking. Ask one short question only when two readings would give clearly
   different videos ("ganti warnanya" without saying which part).
3. **Never change the buyer's voice in a visual revision.** `public/audio/voiceover.*` is not cut, stretched,
   re-recorded or re-generated unless the buyer asks for exactly that (rows "kepanjangan" and "suara baru" below).
4. **Check what changed.** `npm run typecheck`, then `npm run stills -- out/qc <times>` around every changed moment
   (a second before, during, a second after) and look at `out/qc/sheet.jpg` with gates A, D and G of SKILL.md §9 in
   mind. A whole-video change (look, colours, captions, format) gets a spread of times across the video. Fix silently.
5. **Render again.**
   - A change inside one span → `npm run render -- --redo A-B` (seconds, with a second of margin each side). Only the
     chunks touching that span are rendered again.
   - A change that only touches sound (music level, music bed, SFX) → the picture is the same, so also
     `npm run render -- --redo A-B` with the changed span; for a whole-video sound change any short span such as
     `--redo 0-1` is enough, because the sound is always mixed again in full when the project changed.
   - Everything else (look, colours, captions everywhere, format, character in many scenes) → `npm run render`. The
     render notices the change and starts the picture over by itself.
   - In a chat, repeat the same command until `READY`, exactly as in production. Then `npm run audio-qc` when the sound
     changed; the render's sync gate must still print `SYNC PASS`.
6. **Report in 1–2 buyer lines.** Present the new MP4, then say what changed in plain words, e.g.
   "Sudah: tulisan di detik 12 sekarang tampil lebih lama, jadi sempat kebaca. Ada lagi yang mau diubah?"
   No file names, no commands, no list of checks. A limit the buyer will notice gets one plain line ("Efek suaranya
   sudah di batas paling keras supaya suaramu tetap jelas.").

During the look check (Door A, step A2) the same procedure applies, except step 5: new stills replace the render, and
the reply is the look-check pair of lines again.

## "Balikin yang tadi" — going back

> **Going back is never a revision:** for "balikin yang tadi" run `pulihkan` directly, never `simpan` first. (`pulihkan` saves the current state itself, and with no number it restores the newest saved version that differs from the current project, so an extra `simpan` cannot make it a no-op.)

| The buyer says | Do |
| --- | --- |
| "balikin yang tadi", "yang sebelumnya lebih bagus", "batalin perubahan terakhir" | `node <skill-dir>/scripts/riwayat.mjs pulihkan <project>` |
| "balikin ke versi pertama", "yang sebelum ganti warna", "dua revisi lalu" | `node <skill-dir>/scripts/riwayat.mjs daftar <project>`, find the entry, then `riwayat.mjs pulihkan <project> <nomor>` |

- Entry `NNN` is the project **as it was just before** the revision whose sentence is its note. To undo "musiknya lebih
  pelan", restore the entry whose note is that sentence.
- `pulihkan` first saves the current state as a new entry ("sebelum pulihkan ke …"), so a restore can itself be undone.
- Then render again (`npm run render`). Exception: when the restored state is exactly what an earlier MP4 was
  rendered from (nothing changed between that render and the save), present that MP4 from `out/final/` again
  instead of rendering; renders never overwrite, so it is still there.
- Reply: "Sudah aku balikin ke versi sebelum <perubahan itu>." plus the MP4.

## Common requests → what to do in this engine

Times the buyer says ("detik 12") are video times, which are voice-over times: the VO starts at frame 0.

| Buyer says | What you change | Render |
| --- | --- | --- |
| "detik 12 terlalu cepat", "nggak kebaca", "kecepetan" | The voice cannot slow down, so the picture must hold longer: find the beat around that second in `Main.tsx`; let the text or object enter earlier (in the pause before), move its exit or the next transition to a later spoken word (`at('…')`), or drop one element so less has to be read | `--redo` span |
| "detik 20 kelamaan", "bagian ini ngebosenin", "gambarnya diem" | Nothing may sit unchanged for more than about 4 s: add a reframe, close-up, camera move or the next element of that beat earlier | `--redo` span |
| "subtitle telat/duluan di detik X" | Check the words around X in `src/words.json` (a low-confidence word, a repeated phrase picked with the wrong `nth`); fix the cue (`at(phrase, nth)`) or that word's times. The sync gate must pass afterwards | `--redo` span |
| "tulisannya kegedean/kekecilan" | That element's font size, about 15–25 % per step; labels never under ~30 px; keep it inside the safe area and check wrapping. "Semua tulisan" → the look's headline and caption size constants | `--redo` or full |
| "subtitlenya naikin/turunin", "ketutup tombol TikTok" | The caption's `y` (`<WordCaptions y=…>` or the look's `Caption` position prop, see the look's kit). Portrait: out of the top ~160 px and the bottom ~280 px; landscape: inside y 64–960 | full |
| "nggak usah subtitle" | Remove the caption layer (or `hidden` ranges for some spans). LANTANG's words are the picture itself: say so in one line and offer smaller words instead | full |
| quieter: "musiknya pelanin / kecilin / kekencengan / ganggu suaranya"; louder: "musiknya kerasin / gedein / kepelanan / nggak kedengeran" (tempo is "temponya", not "pelanin") | `musicVolume` in `src/project.json`, ×0.7 per step quieter (about −3 dB) or ×1.4 louder, then `npm run auto-duck -- public/audio/voiceover.<ext> src/project.json --replace` so the ducking curve follows. The voice is never lowered | `--redo 0-1` |
| "efek suaranya ganggu", "kebanyakan", "kurang kerasa" | `gain` of the cues in `src/audio-plan.json` › `sfxCues`, or remove/add cues. `sfx-guard` still caps every cue under the voice: never delete `gainMax`; "lebih keras" stops at the cap, so make the effect shorter or brighter instead | `--redo` span |
| "musiknya ganti", "lebih tegang/ceria di bagian tengah" | The sections (mood, energy) in `src/audio-plan.json`, then a new bed under a **new** file name: `npm run style-score -- <look> src/audio-plan.json public/audio/music/<name>-2.wav` (or `npm run score -- src/audio-plan.json public/audio/music/<name>-2.wav`) and point `musicFile` at it. Keep the old bed: riwayat skips files over 25 MB (a long WAV bed), so "balikin yang tadi" can only return to the old music if its file is still there | `--redo 0-1` |
| "tanpa musik" | `"musicFile": null` and a `scorelessReason` that says the buyer asked for it | `--redo 0-1` |
| "ganti gaya", "pakai gaya X" | The biggest revision: same voice, words, script and timing, every scene rebuilt in look X (read its section in `references/STYLES.md`), `npm run style-sfx -- <x>`, a new bed with `style-score`, all QC gates. Tell the buyer once that it takes about as long as a new video | full |
| "bikin versi landscape", "buat YouTube" | SKILL.md › FORMAT › Both formats: the portrait MP4 stays, set `"format": "landscape"`, add the wide positions with `fr.pick()` / `fr.wide`, stills QC on wide frames, deliver both files | full |
| "tokohnya ganti jadi …", "maskotnya kucing" | ORBIT, TAJUK, CUAN, KONGLO, BATIN, SENYAP (`SENYAP_CAST` + `SiluetLook`), PELITA (`CAST_PELITA` + its look), MERINDING (`MRD_CAST` + `MrdLook`), PENDAR (`PENDAR_CAST` + `SosokLook`): change that character's one line in the episode `CAST` (a preset plus spread fields: skin, hair, hijab, peci, outfit, prop; CUAN also species) and check it with the look's cast-sheet still. BABAD: `costume()` and the `npm run cast` lineup. Other looks: the rig options in the look's section (the kit's `PersonFigure` has a hijab option). Never a real person's likeness or a brand mascot | full, or `--redo` for one scene |
| "pakai warna brand aku", sends `kreatorlab-brand.json` | `npm run brand -- <kit>` (contrast-checked; relay each `NOTE:` once). A named look keeps its palette and shows the brand name/logo in its tab, header or end card; recolour the look's accents only when the buyer asks for their colours in the picture, then check contrast on the stills | full |
| "tambahin logo / nama channel / ajakan follow di akhir" | The brand kit's logo, name and CTA on a short end card in the last beat (no long branded outro) | `--redo` last seconds |
| "ganti tulisan di detik X", "ada typo" | The on-screen text in that scene. A caption typo: the `word` of that token in `src/words.json` (times unchanged) and the same word in `input/script.clean.txt`. A changed number or fact still goes through the accuracy gate | `--redo` span |
| "kegelapan", "kurang kontras", "warnanya pucat" | Contrast or brightness of that scene within the look's own palette | `--redo` or full |
| "gambarnya nggak nyambung di detik X" | Redesign that beat so the image shows what the voice says at that moment (comprehension gate) | `--redo` span |
| "jangan goyang-goyang", "tanpa halus", "lebih halus" | `"halus"` in `src/project.json`: `"off"` for flat and still, `"full"` for more | full |
| "kepanjangan", "potong bagian X" | The length follows the voice. Offer in one line: a shorter script with a new voice, or cutting whole sentences out of their recording. Only after a yes: cut at the pauses into a new file, `npm run prepare-vo -- <new file> --replace`, update `input/script.clean.txt`, align again, re-check every cue, `npm run auto-duck -- public/audio/voiceover.<ext> src/project.json --replace` | full |
| sends a new voice file, "suaranya ganti" | Their request is the permission: `npm run prepare-vo -- <file> --replace`, align with the matching script, re-check every cue (`at()` re-times; a phrase that is no longer spoken throws), `npm run auto-duck -- public/audio/voiceover.<ext> src/project.json --replace` | full |

Anything not in the table: find the smallest edit that does exactly what the sentence asks, in the scene or file it
names, and follow the same six steps.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠