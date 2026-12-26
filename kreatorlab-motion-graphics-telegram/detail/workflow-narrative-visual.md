# Detail: End-to-end workflow, narrative direction, adaptive visual grammar

Full detail for the end-to-end workflow (§2), narrative direction (§3), and adaptive visual grammar (§4, including HALUS). Open when planning beats/storyboard, choosing visual building blocks, or applying HALUS.

## 2. Mandatory end-to-end workflow

1. **Preflight.** Bootstrap and check the isolated starter as described in §0. Inspect project state and available tools. Use `ffprobe` for narration duration and format; inspect whether there is silence at head/tail. Verify assets can legally be used. Identify factual claims and mark hypotheticals as simulations.
2. **Script breakdown.** Divide narration into meaningful beats, usually 1–5 seconds. Each beat needs a purpose: hook, situation, consequence, explanation, twist, payoff, or CTA. Build a timecoded plan from actual audio; avoid arbitrary timing based only on word count.
3. **Visual direction.** Choose the visual grammar by meaning, not by forcing every episode into the same layout. Decide a scene palette and 2–4 recurring identity cues. Prefer imagery that demonstrates the idea over subtitles that restate it.
4. **Storyboards and asset plan.** For each beat, specify on-screen action, dominant illustration, transition, spoken words/captions, audio cue, and source of assets. Identify scene complexity and honest 2D/3D limitations.
5. **Build.** Implement original scene components in Remotion/React/TypeScript. Assemble all beats into one continuous composition synchronized to the actual narration. Reuse appropriate starter helpers and components, but vary the framing and storytelling. The bundled three generic demo beats **must be replaced or redesigned**, not stretched to 60 seconds.
6. **Sound department.** Read and execute **`references/SOUND_DESIGN_SYSTEM.md`**. Work through its five internal roles, create a timecoded music-and-SFX plan matched to the actual VO, add an adaptive bed with deliberate emotional changes and defined intentional-silence windows, place/fade individual effects, and mix behind narration. If no licensed track is available, use the bundled **original procedural `npm run score` fallback** and document its sonic limitations; do not steal/reference-rip copyrighted audio. Set `needsSoundDesign: false` **only after** the mix has been reviewed.
7. **Render.** Use the safe versioned render script and produce the final MP4 at the requested resolution/FPS (in a chat: repeat `npm run render` until `READY`). A preview is not a completed delivery. If missing dependencies block work, report the exact blocker.
8. **Quality check.** Review first 3 seconds, scene boundaries, subtitles, visual readability, last frame, audio levels, and output metadata. Run `npm run audio-qc -- <out/final/your-video.mp4> [--plan src/audio-plan.json]` and read the **sync gate** that `npm run render` prints (`npm run sync-check -- <video> public/<voice-over> src/words.json`: voice-over delay must be within ±40 ms and caption phrase starts within ~0.12 s median of the spoken phrases; a `SYNC FAIL` file is never delivered), investigate unintended dry gaps, and manually audition if audio playback is available. Fix defects and rerender before declaring the video ready. Automated continuity and LUFS measurements cannot judge taste or prove perfect SFX sync.
9. **Handoff.** Write the production notes file `out/final/<video-name>_PRODUKSI.md`: actual MP4 path, source project path, render settings, scene list, music source/licensing notes, audio QC and sync status, and outstanding limitations. The buyer gets the short delivery message (TALKING TO THE BUYER), not this report. Do not claim effects, source files, or checks that were not created or performed.

## 3. Narrative direction: information thriller

Build a short story rather than a PowerPoint deck.

- **0–2 seconds:** show the provocative *consequence*, not a logo, plain opening city, or long setup. Use an oversized focal visual/headline with contrast or motion. Examples: balance changes `Rp5.000.000 → Rp5.000`; a tropical city instantly gains snow. Make the consequence legible on the **first displayed frame** when possible.
- **2–8 seconds:** establish a relatable real-world situation: a bank app, a warung, a street, a phone, or a person making a decision.
- **Middle:** reveal one new thing per beat. Alternate wide illustration, close-up, diagram, and typographic emphasis. Make cause and effect physically visible where possible.
- **Payoff:** show the mechanism or surprising nuance, not just a definition.
- **Ending:** a short viewer-facing choice, dilemma, or question when the script supports it. No drawn-out branded outro.
- **Accuracy:** differentiate hypothetical scenarios, actual science, and real policy. For non-verified claims, seek sources or remove specifics. In simulations use a readable `SIMULASI` / `WHAT IF` label where needed; don't imply a policy takes effect tomorrow.

Every scene should answer: **What new information does this image provide? Why can't an unchanged background + subtitle convey it as well?** If the answer is weak, redesign the scene.

## 4. Adaptive visual grammar

Choose the named look first (§4A), then a purposeful combination of these **visual building blocks** drawn in that look's language:

| Building block | Good for | Execution |
| --- | --- | --- |
| Kinetic typography | Hook, big contrast, reveal, CTA | Per-word emphasis, masked text, numeric interpolation |
| UI simulation | Money, apps, QRIS, buying, social systems | Original stylized interfaces; avoid unauthorized brand replicas. Kit: `PhoneFrame`, `BankAppScreen`, `NotificationCard`, `ChatBubble` |
| Charts and infographics | Mechanisms, statistics, prices, temperatures | Animated SVG, scales, counters, and direct-label graphics. Kit: `RupiahCounter`, `BarChart`, `LineChart`, `PercentRing`, `Thermometer`, `PriceTag` |
| Vector illustration | Daily-life metaphor, characters, objects | React/SVG layered shapes with restrained motion. Kit: `PersonFigure`, `Warung`, `Banknote`, `Callout` |
| Maps and geographic stories | Indonesia, weather, trade, locations | Custom/appropriately licensed vector map with animated highlights. Kit: `IndonesiaMap` (Natural Earth, public domain) with pins and routes |
| Isometric / 2.5D scenes | Streets, shops, miniature cities, environments | Layered SVG or properly sourced rendered assets with depth masks |
| Live-action or image compositing | Emotional realism, places, products | Licensed/user assets; deliberate parallax and typography overlays |

### Visual selection heuristics

- **Financial explainer (e.g. rupiah):** strong number changes, paper money, bank-app-like UI, shopping examples, purchasing-power diagrams. Avoid using three nearly identical card scenes in a row.
- **Environment explainer (e.g. snow in Indonesia):** bright miniature city, weather layers, temperature graphics, map, changing vegetation, mountains; show the *world* changing.
- **Everyday behavior (e.g. cash rejected):** show the person, store, payment exchange, phone battery, signal, and consequences; prefer a visual micro-story over abstract icons alone.
- **Psychology/science:** make invisible mechanisms visible with illustration, experimentation, diagrams, and punchy contrast.
- **HALUS: the picture never freezes.** Every look's kit applies a slow per-scene drift (push-in / gentle pull-back) to the picture while captions, HUD and title cards stay still; the illustrated looks with a cast (MINIATUR, FLATLIFE, MABAR, BABAD, SEMESTA, TUBUH, CHAT, PAPAN) also get soft contact and panel shadows, a light top-light/vignette, blurred foreground props, livelier idle on characters and zoom-dissolve instead of plain whip/drop (signature transitions such as the PAPAN eraser stay). Build scenes through the look's scene helper (its kit header says which) so this comes for free. Switch in `src/project.json` `"halus"`: `"auto"` (default), `"full"`, `"drift"`, `"off"` — buyer says "tanpa halus"/"flat" → `"off"`. Colours stay flat: shading is only soft ink-tinted shadow, never glow or coloured gradients. QA: `npm run halus-ba -- <LOOK>` renders the look's demo off vs on side by side.
- Reset the arrangement and background regularly when doing so serves the narrative; don't randomly change styles every second. As a guideline, if a scene or camera composition stays substantially unchanged for **over ~4 seconds**, justify it with continuous illustrative development, or add a purposeful close-up/contrast/reframe. Avoid 8–10 seconds of tiny labels on the same diagram.

