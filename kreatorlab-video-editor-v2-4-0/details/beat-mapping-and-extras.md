# Beat mapping, user extras, look check, delivery — Kreatorlab Video Editor v2.4.0

Open with `muse.read` when writing the beat sheet / `creative.json`, using the user's own clips/photos/song/text, doing the mandatory look rounds, or writing the delivery summary.

## Beat sheet mapping (phrase → picture)

For each beat write: spoken phrase + word refs · framing (full / card / split / punch / scene) · pattern from `references/visual-ideas.md` and the picture (usually a `SceneBuild` composition) · *why* it explains the phrase · caption emphasis word · transition + SFX.

Mappings: cause→effect, contrast, before→after, list → `Steps`/`StickerStack`/`SceneFeatures`, number → `Counter`, name → `LowerThird`, "lihat ini" → `Callout`, user's extra clip → `BRoll`, a premise above people → `SearchStack`/custom scene, hidden things → `SceneLens`, the shock word → `DepthText` `echo` + camera `shake` (or `Shout`), a loop/habit → `HeadRing` or a `DepthText` `wall`, a number/claim → `DepthText` `stack`, money → `Glossy` coins, a yes/result → `GlowPill`, a theme → `BadgeOrbit`, examples → `SideCards`, a spoken list → `Checklist`, "bukan X tapi Y" → `DepthText` `split`, an inner state (ternyata, susah berhenti, penasaran) → `Doodles`, endless content → `FeedWall`, a payoff/reveal → `Cutout`, the topic of a section → `HeadNote`, the hook word → `BigNote`, things named in one sentence → `NoteTags`, a real list/process → `NoteBoard`, "dulu… tapi sekarang" → `strikeAt`, examples the user has clips/photos of → `NoteClips`.

## User extras

Extra photos/clips the user uploads with the video → `BRoll` overlays (`src` = uploaded path, full frame or card; `enter`/`exit: "cut"` for hard cuts on the words) or `NoteClips` cards around the head (1–3, each with a spoken label). When the user points to their own files ("ambil dari file aku") and the session reaches their computer, pick the clips that show what is being said, cut short segments of them (a few seconds each) on their machine and bring only those in; never use clips that are not theirs. Clips with text burned in under the label area or letterbox bars: pick another moment or crop the bars first. A song they upload → `"music": {"file": "<path>"}` (their licence; say so once). Text they write for the video (offer, brand, name, CTA) → `user_copy` or `"copy": "user"` on that overlay.

## Look before rendering (mandatory, at least two rounds)

Stills at two points per beat, after elements settle. Check: text collisions, text on the face, captions over the mouth, safe zones, phone-size legibility, empty or crowded frames, one focal point, custom scenes composed in the middle of the frame (not crammed at the top). For transitions, extract a motion strip from the preview:

`ffmpeg -i preview.mp4 -vf "select='between(n\,A\,B)',scale=240:-1,tile=8x2" -frames:v 1 -fps_mode passthrough strip.jpg`

## Delivery summary

`RESULT: PASS` (anti-slop and rhythm should be PASS too) + you opened `_qc.jpg`. Then send the MP4 with a short, factual summary in the user's language, for example:

> ✅ Video selesai - gaya **MOGRAPH MIX** (flat), 9:16, **60 FPS**, durasi 0:40 (dari 0:44).
> Konsep: "pencarian terakhir semua orang melayang di atas kepala". Momen khas: kerumunan dengan search bar di atas kepala, "Privacy" jadi label harga yang berayun.
> Dipotong: 18 jeda (4,8 detik). Subtitle sinkron per kata, 6 jenis grafis, 6 transisi, musik + SFX.
> Mau ada yang diubah? Sebut detiknya, misal "detik 5 zoom-nya kurangi".

No Preset Kreator with this skill's style yet, and not offered before in this chat → add one last line: "Suka gayanya? Ketik **simpan preset** biar video berikutnya langsung sama." (`references/preset-kreator.md` §4). Numbers come from the planner/verify output, never estimated. Keep the work folder for revisions.
