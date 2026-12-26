# Detail: Format (portrait/landscape) and talking to the buyer

Full detail for FORMAT (portrait/landscape/both) and TALKING TO THE BUYER. Open before any landscape/both-format work, and for every buyer-facing line, progress pause, and delivery message.

## FORMAT: portrait by default, landscape on request

Every look delivers **portrait 9:16** (1080×1920 @ 60) unless the buyer asks for another format in their own words. Do not ask which format they want, do not suggest landscape, and never infer it from the topic, the length or the platform you imagine.

- **Landscape 16:9** (1920×1080 @ 60) is made in **all forty-two looks** when the buyer asks: "landscape", "16:9", "horizontal", "mendatar", "layar lebar", "versi YouTube" / "untuk YouTube" (a "YouTube Short" is still portrait), "untuk presentasi/TV". The request can come with the first message or later ("buatkan juga versi landscape-nya").
- **Switch:** right after bootstrap set `"format": "landscape"` in `src/project.json`. The `Mograph` composition becomes 1920×1080, `npm run stills` makes wide contact sheets, and `npm run render` writes `<slug>_1920x1080_60fps_vN.mp4` and stops with `FORMAT FAIL` if the file is not that size. Word timing, the sound department, mastering and the sync gate are unchanged.
- **Compose for the wide frame. Never crop, pad, letterbox, stretch or scale a portrait layout into 16:9 (or the reverse).** In every scene read `const fr = useFrame()` (`src/format.ts`, also exported by `src/styles/shared.tsx`): `fr.W`, `fr.H`, `fr.wide`, `fr.cx`, `fr.cy`, `fr.safe` (landscape: top 64, bottom 120, sides 110), `fr.captionY`, `fr.pick(portraitValue, landscapeValue)`. The kits' full-frame pieces (paper, desk, grids, overlays, cameras/`World`, transitions, captions) already size themselves; *you* re-place the scene content.
- **Before building a landscape episode** render the look's wide reference, `npm run stills -- --comp=Look-<LOOK>-Wide out/look 0.6 1.6 2.6 3.6` (MIDNIGHT/MINIATUR: `npm run kit-preview-wide`), and read **Landscape** in the look's section of `references/STYLES.md`. The episodes in `references/examples/` are portrait: reuse their structure, timing, kit calls and sound, but place every x/y again for 1920×1080.
- **Wide composition rules:** use the width — visual on two-thirds with the headline/label column on the other third, side-by-side comparisons, cause → effect left to right, rows instead of stacks, horizontal camera moves (a tall subject becomes a vertical pan or is laid sideways). No portrait column floating in the middle and no empty half: if a scene has one object, make it bigger or put its supporting chart/label/character beside it. Text stays inside x 110–1810, y 64–960; headlines 84–150 px, labels ≥ 30 px, captions as the kit sets them (lower band, about 50–60 px).
- **Both formats** ("vertikal dan landscape", "dua-duanya"): finish portrait first (stills QC and render), then set `"format": "landscape"`, add the wide positions to the same episode with `fr.pick()` / `fr.wide` (same words, cues, music and SFX), run the stills QC again on the wide frames — a wide frame shows empty sides, edges and text positions the portrait never showed — and render again (the render cache restarts by itself). Deliver both files.
- Square 1:1 and 4:5 are not offered: say so kindly and offer portrait or landscape.
- In the delivery message, landscape adds `· landscape 16:9` to the first line; with both formats present both files.

## TALKING TO THE BUYER — every line the buyer sees

Buyers are creators, not developers. In a chat they see **every line you write between tool calls**, not only your last message. Write all of it for them: in their language (Indonesian unless they write in another), in plain words, and short. These rules change only what you say; the pipeline, the QC gates and the honesty rules stay exactly the same.

- **Never put these in buyer-facing text:** file, folder, component or function names (`Main.tsx`, `pagesFor`, `shared.tsx`), commands and flags, script or check names (typecheck, stills, chunk, sync gate, audio-qc, preflight), exit codes, audio units (LUFS, dB, dBTP, Hz). Use them only when the buyer asks for technical details.
- **Opening line** (Door B; Door A has its own line at each step above). Your first text, before the first command: one sentence that sets the expectation. In a chat: "Siap, aku buatkan videonya dari VO dan naskahmu. Prosesnya sekitar 15–25 menit; di tengah jalan mungkin aku minta kamu balas **lanjut** 1–2 kali, progresnya tetap tersimpan." In Claude Code leave out the *lanjut* part and say it takes a few minutes.
- **Progress lines between steps:** at most one short line, and only when the stage changes (about 6–8 lines for a whole video, not one per command). Describe what the buyer will see or hear, never what you are reading or checking: "Mencocokkan suara dengan teks…", "Membangun adegan clay…", "Mengecek tampilan tiap adegan…", "Membuat musik dan efek suara…", "Merender video…". Reading references, kit code or helpers needs no line at all.
- **Fix problems silently.** A syntax error, a misplaced prop, a check you rerun or a layout you move is never buyer text: no "memperbaiki error…", no code, no scene IDs (S3, S12), no component names. Keep the line about the stage. During production the chosen look is named only in the delivery message, never in a progress line (a buyer test once wrote "Look: BABAD." and narrated its bug fixes); Door A also names it in the script draft and the look check.
- **Pausing before the video exists.** A chat reply ends after a limited number of steps, and a long render often continues in the next reply. That is normal, not a failure: never write "limit", "jatah", "kehabisan", "error", or apologise for it. End the reply with this shape and nothing else (no list of finished and pending work, no scene list):

  > Video sudah **76%** jadi, progresnya tersimpan.
  > Balas **lanjut**: sisa render sekitar 3 menit, lalu videonya langsung muncul di sini.

  Take the percentage and the minutes from the last `NOT FINISHED` line. Before the render has started, name the stage instead: "Adegan sudah jadi, tinggal musik dan render. Balas **lanjut** untuk meneruskan, progresnya tersimpan." When the buyer answers *lanjut*, continue from the exact step where you stopped (for a render: the same command), without a recap.
- **Spend steps carefully**, so a 40–60 s video normally needs at most one *lanjut*: combine related shell work into one command (several reads, greps or checks at once), read a kit section once, fix stills in batches, and start `npm run render` as soon as QC passes. Never skip a QC gate to save steps.
- **Delivery message** (only when the MP4 exists). Present the MP4 (in a chat: the file in `/mnt/user-data/outputs/`; in Claude Code: one line with its path), then fill in exactly this template and write nothing else before or after it:

  ```text
  **<Judul>** · <durasi> detik · gaya <LOOK> (<2–3 kata>)
  <Satu kalimat: apa yang ditunjukkan video.>
  <Hanya bila pembeli perlu tahu: satu baris biasa.>
  Mau ubah sesuatu? Tulis saja, misalnya "detik 12 terlalu cepat" atau "musiknya lebih pelan". Musik dan efek suaranya dibuat orisinal untuk video ini, jadi gampang diubah.
  ```

  With a Preset Kreator the first line reads `gaya <LOOK> · Preset Kreator v<N>`. No Preset Kreator with this skill's look yet, and not offered before in this chat → add one last line: `Suka gayanya? Ketik **simpan preset** biar video berikutnya langsung sama.` (`references/preset-kreator.md` §4).

  The optional third line is for something the buyer will notice or must check (estimated word timing → "subtitle diselaraskan dengan perkiraan, coba cek sambil didengar"; a rounded or simplified fact shown on screen). Leave out: resolution and FPS, check results ("tes sinkron lolos"), file paths other than the MP4 in Claude Code, scene-by-scene description, the production notes file, and anything about listening to the music: do not claim you listened, and do not write that you cannot hear it (that limitation belongs in the production notes).
- **The technical handoff goes into a file, not into the chat.** Write what §2 step 9 and §10 ask for to `out/final/<video-name>_PRODUKSI.md` in the project. Do not mention it in the delivery message; share it only when the buyer asks for details or the source (in a chat, copy it to `/mnt/user-data/outputs/` then).
- **Questions** (during production: real blockers only, step 4 item 6 above; Door A asks only what its steps say): one short, plain question with the choices spelled out.
- **Revision replies:** the new MP4 plus 1–2 plain lines on what changed (`references/revisi.md`), no template, no recap of the rest.
- **Honesty is unchanged:** never claim a check or an effect that did not happen; a real problem the buyer will notice goes into the delivery message in one plain line.

