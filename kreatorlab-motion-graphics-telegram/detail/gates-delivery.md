# Detail: Release gates A-I, delivery & iteration, example activations

Full detail for release gates A–I (§9), delivery and iteration (§10), and example activations. Open before QC, render, and delivery.

## 9. Release gates (do not skip)

**A. First-second gate:** Is there an understandable, emotionally interesting visual change within the first ~2 seconds? Check actual frames at 0.2, 1, 2 seconds. If the first frame says only "besok pagi" or shows an unchanged generic city, rework the hook.

**B. Visual diversity gate:** Across the full video, are there recognizable variations in scene type, scale, palette, and movement? Reject endless cards, blank typography, and repeated slides. With a named look, every scene must still read as that look (its paper/grid/desk, its two fonts, its captions); variety comes from stations, scale and camera, not from switching looks.

**C. Comprehension gate:** Can a muted viewer broadly follow the setup, mechanism, and outcome from imagery, not only reading captions?

**D. Mobile gate:** Review at reduced screen size. Check contrast, safe areas, subtitles, tiny charts/footnotes, and important elements.

**E. Synchronization gate:** Spot-check each speech transition and payoff. No premature captions, missing words, or visually incongruent scene changes.

**F. Export gate:** Verify by `ffprobe` or equivalent: 1080×1920 (landscape: 1920×1080; render-safe prints `FORMAT FAIL` on a mismatch), 60 FPS, output duration, video codec, and real audio stream. Measure loudness if tools available.

**F2. Sound department gate:** Confirm a music/ambience stem exists or a documented artistic exception, SFX are synchronized and capped under the VO by sfx-guard, VO remains intelligible, actual mix matches the planned emotion arc, silence regions were intentionally chosen, and the delivered audio was measured via `npm run audio-qc`, and the render's sync gate printed `SYNC PASS`. Do not pass simply because the mix is −14 LUFS.

**G. Visual gate:** Render/contact-sheet representative frames (`npm run stills` writes `sheet.jpg`) (opening, middle, end, scene transitions). Inspect full-resolution representative frames and actual animation playback if accessible. Fix clipped text, malformed artwork, flicker, harsh cuts, blank frames, and frames that are mostly empty background (a station or page the camera reaches before its main object is there). Also no **empty container**: a card, sheet, list, board or panel that arrives before its rows/chalk must show them as faint ghosts (flat 30–40 %) or get scheduled so its first content starts ≤ 0.3 s after it lands (CHAT rule card, PAPAN board after an eraser wipe: `wipeTo()`). **Scene boundaries too:** besides mid-scene frames, add stills at every scene change, about 0.15 s before and 0.15 s after it (`npm run stills -- out/qc <t…>`): a transition that leaves a nearly empty frame (paper + caption only) is invisible in mid-scene stills and is a gate-G failure.

**H. Accuracy gate:** Verify claim-sensitive numbers, scientific facts, and policy references; label hypotheticals explicitly and avoid clickbait that misstates the scenario.

**I. Beginner gate:** Run a clean-project `npm ci` and typecheck when feasible; ensure the delivered source includes every directly imported package. Verify a Windows/Linux-safe font, no private credentials, and a clear instructions path. Keep raw previews and QC images separate from `out/final`, with versioned names that cannot silently overwrite a prior result.

Never claim a video is guaranteed to go viral/FYP. Optimize for clear curiosity, retention, and honest storytelling; success is measured after publication.

## 10. Delivery and iteration

When finished, write these into the production notes file (`out/final/<video-name>_PRODUKSI.md`) and send the buyer only the short delivery message from TALKING TO THE BUYER; share the notes when the buyer asks for details:

1. Exported MP4 and editable source project paths.
2. Actual run-time, dimensions, FPS, and audio measurement/check status.
3. The named look used and why (one line), visual design rationale and main scenes.
4. Any supplied/rendered third-party assets and their provenance/licensing assumptions.
5. Sound department summary: music source/rights, mood transitions, SFX approach, measured loudness/true peak, flagged unintended quiet spans, and intentional silences.
6. Remaining limitations and what could be improved in a revision.

**Iteration = revisions (step 5): follow `references/revisi.md`.** Save a riwayat version with the buyer's sentence before every change, change only what was asked, re-check stills of what changed, render again, and answer in 1–2 plain lines; "balikin yang tadi" restores the previous version. Revisions happen in the same project (in a chat: the same chat).

Never modify, add or delete files inside the installed skill directory during a buyer session; it may be read-only or synced from the buyer's account. If the buyer wants to reuse a look across episodes, save it as a Preset Kreator (`references/preset-kreator.md` §4), written to the chat outputs or the buyer's own working folder; keep reusable components inside their own project folder. (`riwayat.mjs` is run from the skill folder but writes only inside the project.)

### Example activation (no creative prompt required)

Door A: the buyer types only an idea, and the script comes first:

```text
/kreatorlab-motion-graphics kenapa harga gorengan naik terus?
```

Door B: attach the VO file and script, then send only:

```text
/kreatorlab-motion-graphics
```

The longer examples below are **optional overrides**, not necessary setup steps:

```text
/kreatorlab-motion-graphics
Create a 52-second Indonesian what-if explainer from this actual ElevenLabs MP3 and script.
Topic: rupiah redenomination. Format: 1080x1920, 60 FPS.
Show Rp5,000,000→Rp5,000 in the opening; explain unchanged purchasing power.
Build, render, inspect, and deliver the MP4 + Remotion source.
```

```text
/kreatorlab-motion-graphics
Using this VO and script, create a bright environmental explainer about Indonesia
experiencing snow. Use an original isometric miniature neighborhood where roofs,
roads, and trees visibly change, plus animated thermometer and Indonesia map.
Keep the scenario labelled hypothetical. Render and QA the full video.
```
