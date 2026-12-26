# Direct it first + Workflow steps 0–8 in full

Open with muse.read before writing creative.json, planning beats, running plan-edit/render, checking stills/motion strip, or delivering. Work skeleton stays in SKILL-original.md.


## Direct it first (concept → signature → beats)

This is the step that makes two videos different. Do it after reading the transcript, before writing any JSON.

1. **Concept** - one sentence: what is this video *about*, as an image? Not the topic ("privasi"), the picture
   ("everyone's last three searches float above their heads"). Look for the script's own metaphor, its strongest
   concrete noun, its before/after, its number, its "bayangin…". Pick **one motif** that returns and evolves.
2. **Pictures per beat** - open `references/visual-ideas.md`: name each beat's pattern (premise, everyone, two people,
   number, money, comparison, time, growth, process, cause→effect, selling, secret, idea, question, win, place,
   choice, quote, search, features, CTA…) and take its picture. Compose it with the **scene kit** (`SceneBuild`:
   figures with poses, crowds, 48 objects, tags, bubbles, cards, search bars, counters, charts, meters, arrows, steps,
   the speaker in a phone frame - full-screen scenes or things around the head). This works for any script: the kit
   is a set of parts, the script decides the composition.
3. **Signature** - the one moment only this video has: usually the motif's strongest scene (a composed SceneBuild),
   or the key word huge **behind the speaker's head** (`DepthText`), the motif as a **ring of words orbiting the head**
   (`HeadRing`), an **endless feed wall** behind the speaker (`FeedWall`), a **Cutout** on the reveal, the user's own b-roll
(full frame, or taped as cards around the head with `NoteClips`), an **index card** whose list gets crossed out on the turn
(`NoteBoard` + `strikeAt`), the hook word **highlighted with a margin note** (`BigNote`), or - only
   when the kit cannot compose it - a custom component (`references/custom-components.md`). Mark library elements
   chosen as the signature with `"signature": true`.
4. Write it into creative.json: `"concept": {"idea": "...", "signature": "..."}`. Use the whole library across styles:
   every overlay renders in every style in that style's colours and fonts.

**Variety rules (the planner enforces them):** one overlay type at most `max(5, duration/8 s)` times; never the same
look three times (same type + layout + entrance + height); vary kinetic titles with `layout` (center/left/right),
`stack`, `layer: "behind"`, `fx` (rise/slam/slide/type), `sizes`, and position. A beat with nothing to illustrate
gets a camera move, not a graphic.

## Workflow

```bash
S=SKILL_DIR/scripts; W=/home/claude/work/<style>; mkdir -p $W
# local computer only, before anything else (skip in a claude.ai chat):  bash $S/setup-tools.sh node=20 ffmpeg python
python3 $S/inspect-media.py --check --fix                                  # 0. environment (once per session)
python3 $S/transcribe.py --setup                                           #    models ~860 MB, resumable (once)
python3 $S/inspect-media.py INPUT --work $W --normalize --faces --fps 60   # 1. facts, rotation, HDR->SDR, VFR->60 CFR, face track
python3 $S/transcribe.py $W/audio16k.wav --lang id --out $W/transcript.json  # 2. words + 20 ms timestamps (re-run on NOT FINISHED)
#    user gave the script? add --script script.txt · other language: --lang en/ms/jv/...
#    3. direct it (concept + signature), write $W/creative.json (+ $W/components/*.jsx in creative mode)
#    podcast styles: real photos for the named places/things -> python3 $S/find-photos.py "query" ... --out $W/photos (look at sheet.jpg)
#      public figures by name: find-photos.py --person "Soekarno" ...; the user's own photos (HEIC ok): find-photos.py --own FILE ...
python3 $S/plan-edit.py --work $W --creative $W/creative.json --fps 60     # 4. -> edit.json + variety/NOTE/LINT/SLOP lines
python3 $S/render-video.py $W/edit.json --stills 0.4,1.6,...               # 5. contact sheet -> LOOK -> fix -> repeat
python3 $S/render-video.py $W/edit.json --range 0-10 --out $W/preview.mp4 --budget 170  # 6. quick check: 8-10 s preview (FLOW step 2)
python3 $S/render-video.py $W/edit.json --out OUT/final.mp4 --budget 170   # 7. re-run until DONE
python3 $S/verify-output.py OUT/final.mp4 --edit $W/edit.json              # 8. QC -> LOOK at _qc.jpg -> deliver
```

**1. Inspect.** Report the real facts in one line (resolution after rotation, duration, source fps/VFR, HDR, audio,
face found). Always render from `$W/source.mp4`.

**2. Transcribe.** Read `transcript.json` fully: text, `low_confidence`, sentence breaks. Mark the hook, each beat,
proof/demo moments, numbers, lists, the CTA, and anything the speaker restarted.

**3. Direct and plan (`creative.json`).** Read, in this order: `styles/<id>.md` (full) → `references/editing-standards.md` →
`references/anti-slop.md` → `references/creative-plan.md` (schema and every overlay) →
`references/talking-head-direction.md` → `references/visual-ideas.md` (what to show for each kind of line) →
`references/custom-components.md` (only when the kit cannot compose the signature).
The worked plans in `assets/examples/` show the schema and a concept each; never reuse their word indices, hooks,
brand, CTA or compositions. Anchor everything to word refs (`"w:12"`). An empty `{}` plan is valid: clean cuts +
captions + zooms + transitions + sound - right for "potong jeda + subtitle aja" (no concept needed then).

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

**4. Plan-edit.** Read every line it prints:
- `variety:` how many different devices, signature moments and custom components the plan has.
- `NOTE: CONCEPT?` / `NOTE: SIGNATURE?` → the plan is a template. Go back to "Direct it first" (skip only for
  "potong jeda + subtitle aja" requests).
- `NOTE: RETAKE? …` → read the quoted words; if it really is a restart, add the range to `remove_words`.
- `LINT:` (safe zones, caption band, missing files, unknown overlay types, custom component problems) and `SLOP:`
  (anti-slop.md, including `monotony` and `same look`) → fix the plan and re-run until it prints
  `CLEAN: no LINT, no SLOP`. If you deliberately keep a flagged choice, tell the user why in one line.

**5. Look before rendering - mandatory, at least two rounds.** Stills at two points per beat, after elements
settle. Check: text collisions, text on the face, captions over the mouth, safe zones, phone-size legibility,
empty or crowded frames, one focal point, custom scenes composed in the middle of the frame (not crammed at the top).
For transitions, extract a motion strip from the preview:
`ffmpeg -i preview.mp4 -vf "select='between(n\,A\,B)',scale=240:-1,tile=8x2" -frames:v 1 -fps_mode passthrough strip.jpg`.

**6. Quick check.** The preview at real speed, 8–10 s (`--range A-B`: the opening, or the seconds around the
style-defining moment), re-run on `NOT FINISHED`. Look at it, then show it to the buyer and wait for "Lanjut?" as in
KREATORLAB FLOW step 2, unless that step says to skip (then render 0–6 s for your own check only).

**7. Render.** 60 FPS with motion blur renders ≈ 3–4 frames/s on 2 CPUs: a 30 s video (1,800 frames) takes about
9–10 minutes = 3–4 runs of the same command. Frames are chunked and cached; audio is mixed separately. Tell the user
once that it takes a few minutes.

**8. Verify and deliver.** `RESULT: PASS` (anti-slop and rhythm should be PASS too) + you opened `_qc.jpg`.
Then send the MP4 with a short, factual summary in the user's language, for example:

> ✅ Video selesai - gaya **MOGRAPH MIX** (flat), 9:16, **60 FPS**, durasi 0:40 (dari 0:44).
> Konsep: "pencarian terakhir semua orang melayang di atas kepala". Momen khas: kerumunan dengan search bar di atas
> kepala, "Privacy" jadi label harga yang berayun.
> Dipotong: 18 jeda (4,8 detik). Subtitle sinkron per kata, 6 jenis grafis, 6 transisi, musik + SFX.
> Mau ada yang diubah? Sebut detiknya, misal "detik 5 zoom-nya kurangi".

No Preset Kreator with this skill's style yet, and not offered before in this chat → add one last line: "Suka gayanya?
Ketik **simpan preset** biar video berikutnya langsung sama." (`references/preset-kreator.md` §4).

Numbers come from the planner/verify output, never estimated. Keep the work folder for revisions.
