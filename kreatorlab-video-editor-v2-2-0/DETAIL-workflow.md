# Detail: beat sheet, user extras, and planning checks

Open with `muse.read` when writing `creative.json`, planning beats, using user-uploaded clips/photos/songs/text, or checking a transition with a motion strip. The main document keeps the workflow commands, the direct-it-first rules, and the plan-edit/look checks in summary.

**Beat sheet (write it before the JSON).** Concept + motif + signature first. Then for each beat: spoken phrase + word refs ·
framing (full / card / split / punch / scene) · its pattern from visual-ideas.md and the picture (usually a
`SceneBuild` composition) · *why* it explains the phrase (cause→effect,
contrast, before→after, list → `Steps`/`StickerStack`/`SceneFeatures`, number → `Counter`, name → `LowerThird`,
"lihat ini" → `Callout`, user's extra clip → `BRoll`, a premise above people → `SearchStack`/custom scene, hidden
things → `SceneLens`, the shock word → `DepthText` `echo` + camera `shake` (or `Shout`), a loop/habit → `HeadRing` or a
`DepthText` `wall`, a number/claim → `DepthText` `stack`, money → `Glossy` coins, a yes/result → `GlowPill`, a theme → `BadgeOrbit`,
examples → `SideCards`, a spoken list → `Checklist`, "bukan X tapi Y" → `DepthText` `split`, an inner state
(ternyata, susah berhenti, penasaran) → `Doodles`, endless content → `FeedWall`, a payoff/reveal → `Cutout`, the topic of a
section → `HeadNote`, the hook word → `BigNote`, things named in one sentence → `NoteTags`, a real list/process → `NoteBoard`,
"dulu… tapi sekarang" → `strikeAt`, examples the user has clips/photos of → `NoteClips`) ·
caption emphasis word · transition + SFX. Rules: one hero idea per beat, the face on screen and uncovered most of
the time (MOGRAPH MIX: face and scenes alternate, scenes 40–60 % of the runtime), three consecutive beats never
share a layout, a 25–35 s video gets 4–6 distinct compositions, graphics never just repeat the captions, and no two
kinetic titles look alike.

**User extras.** Extra photos/clips the user uploads with the video → `BRoll` overlays (`src` = uploaded path, full frame
or card; `enter`/`exit: "cut"` for hard cuts on the words) or `NoteClips` cards around the head (1–3, each with a spoken
label). When the user points to their own files ("ambil dari file aku") and the session reaches their computer, pick the
clips that show what is being said, cut short segments of them (a few seconds each) on their machine and bring only those
in; never use clips that are not theirs. Clips with text burned in under the label area or letterbox bars: pick another
moment or crop the bars first.
A song they upload → `"music": {"file": "<path>"}` (their licence; say so once). Text they write for the video
(offer, brand, name, CTA) → `user_copy` or `"copy": "user"` on that overlay.

**Style isolation.** A new style never overwrites the source, an earlier `creative.json`/`edit.json` or a delivered
MP4. Each style gets its own `work/<id>/` folder and output name (`final_impact.mp4`, `final_editorial.mp4`).
Spoken content, voice and CTA stay identical across versions so only the visuals differ.

Motion strip for transitions (from step 5):

`ffmpeg -i preview.mp4 -vf "select='between(n\,A\,B)',scale=240:-1,tile=8x2" -frames:v 1 -fps_mode passthrough strip.jpg`

## Workflow steps 1-8 in full

1. **Inspect.** Report the real facts in one line (resolution after rotation, duration, source fps/VFR, HDR, audio, face found). Always render from `$W/source.mp4`.
2. **Transcribe.** Read `transcript.json` fully: text, `low_confidence`, sentence breaks. Mark the hook, each beat, proof/demo moments, numbers, lists, the CTA, and anything the speaker restarted.
3. **Direct and plan (`creative.json`).** Read, in this order: `styles/<id>.md` (full) → `references/editing-standards.md` → `references/anti-slop.md` → `references/creative-plan.md` (schema and every overlay) → `references/talking-head-direction.md` → `references/visual-ideas.md` (what to show for each kind of line) → `references/custom-components.md` (only when the kit cannot compose the signature). The worked plans in `assets/examples/` show the schema and a concept each; never reuse their word indices, hooks, brand, CTA or compositions. Anchor everything to word refs (`"w:12"`). An empty `{}` plan is valid: clean cuts + captions + zooms + transitions + sound — right for "potong jeda + subtitle aja" (no concept needed then).
4. **Plan-edit.** Read every line it prints:
   - `variety:` how many different devices, signature moments and custom components the plan has.
   - `NOTE: CONCEPT?` / `NOTE: SIGNATURE?` → the plan is a template. Go back to "Direct it first" (skip only for "potong jeda + subtitle aja" requests).
   - `NOTE: RETAKE? …` → read the quoted words; if it really is a restart, add the range to `remove_words`.
   - `LINT:` (safe zones, caption band, missing files, unknown overlay types, custom component problems) and `SLOP:` (`references/anti-slop.md`, including `monotony` and `same look`) → fix the plan and re-run until it prints `CLEAN: no LINT, no SLOP`. If you deliberately keep a flagged choice, tell the user why in one line.
5. **Look before rendering — mandatory, at least two rounds.** Stills at two points per beat, after elements settle. Check: text collisions, text on the face, captions over the mouth, safe zones, phone-size legibility, empty or crowded frames, one focal point, custom scenes composed in the middle of the frame (not crammed at the top). Motion-strip command for transitions: above.
6. **Quick check.** The preview at real speed, 8–10 s (`--range A-B`: the opening, or the seconds around the style-defining moment), re-run on `NOT FINISHED`. Look at it, then show it to the buyer and wait for "Lanjut?" as in Flow step 2, unless that step says to skip (then render 0–6 s for your own check only).
7. **Render.** 60 FPS with motion blur renders ≈ 3–4 frames/s on 2 CPUs: a 30 s video (1,800 frames) takes about 9–10 minutes = 3–4 runs of the same command. Frames are chunked and cached; audio is mixed separately. Tell the user once that it takes a few minutes.
8. **Verify and deliver.** `RESULT: PASS` (anti-slop and rhythm should be PASS too) + you opened `_qc.jpg`. Then send the MP4 with a short, factual summary in the user's language, for example:

   > ✅ Video selesai - gaya **MOGRAPH MIX** (flat), 9:16, **60 FPS**, durasi 0:40 (dari 0:44).
   > Konsep: "pencarian terakhir semua orang melayang di atas kepala". Momen khas: kerumunan dengan search bar di atas
   > kepala, "Privacy" jadi label harga yang berayun.
   > Dipotong: 18 jeda (4,8 detik). Subtitle sinkron per kata, 6 jenis grafis, 6 transisi, musik + SFX.
   > Mau ada yang diubah? Sebut detiknya, misal "detik 5 zoom-nya kurangi".

   No Preset Kreator with this skill's style yet, and not offered before in this chat → add one last line: "Suka gayanya? Ketik **simpan preset** biar video berikutnya langsung sama." (`references/preset-kreator.md` §4).

   Numbers come from the planner/verify output, never estimated. Keep the work folder for revisions.

## Revisions ("di detik 5 ...", "zoom-nya kebanyakan", "musiknya kekecilan", "balikin yang tadi")

Read `references/revisi.md` on the first revision of a session: the full procedure, riwayat details and the request → fix list (speed, transitions, zoom, colour, fillers, every pack and style family). The core:

1. **Snapshot first:** `node $S/riwayat.mjs simpan $W "<the buyer's sentence>"` before changing anything (`$W` = the style's work folder with creative.json, edit.json, transcript.json; several styles → each folder on its own).
2. Times the user mentions are on the **edited** timeline (`t:` refs). Find the element active at that time in `edit.json`, change only what was asked in `creative.json` (or `style_overrides`, or the custom component), re-run plan-edit.
3. Re-render: visual change in a short range → `render-video.py ... --redo 4-7` (only those chunks re-render); music/SFX/loudness only → re-run render (frames are reused); colour/grade → everything.
4. Look at stills of the changed part, re-verify, deliver as `v2`, `v3`… (outside the work folder) with a 1–2 sentence report, without asking the style again.

"Balikin yang tadi" / "yang sebelumnya lebih bagus" → `node $S/riwayat.mjs pulihkan $W` (or `daftar $W`, then `pulihkan $W <nomor>`), re-run plan-edit and the full render command (render chunks are not kept in the snapshot, so a restore re-renders the video; that is expected), deliver. Revisions never change the buyer's voice or the source footage.
