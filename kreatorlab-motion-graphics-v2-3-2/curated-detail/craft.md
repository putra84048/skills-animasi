# Narrative, visual grammar, colour and type, isometric scenes, motion/audio, Remotion

> Open when designing scenes, sound, or Remotion code.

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


## 5. Color, typography, composition

Maintain a consistent identity **within each buyer's chosen channel or brand**, not uniform dark scenes across unrelated customers:

- Identity cues: confident editorial typography; clean geometric details; a recognizable small `SIMULASI`/series marker; yellow accent for key revelations when appropriate.
- Finance / serious suspense: midnight navy `#0D1233`, warm cream `#F8F1DD`, yellow `#FFC83D`. Use these as starting points, not an obligatory full-video background.
- Nature / lifestyle / illustrative episode: cream `#FFFDF6`, sky blue `#CDEBFC`, blue `#398CE6`, coral `#FF775A`, soft green `#9AD6AC`. Adjust contrast and illustration palette to the topic.
- Balance dark and light scenes deliberately. An environment-led episode can be predominantly bright; a serious explainer can be dark with clear contrast beats.
- Mobile-first: headline readable at native phone size. Reserve upper and lower UI margins; for 1080×1920 start with ~100 px side margins, ~160 px top breathing room, and avoid putting critical CTA/labels in the bottom ~280 px. Landscape 1920×1080: ~110 px side margins, ~64 px top, keep the bottom ~120 px free of essential text (player controls). Platform overlays vary; inspect a platform-safe preview.
- Do not use tiny grey disclaimers for essential information; readable contextual labels matter more than decorative detail.
- Use two font roles at most (e.g. bold clean sans for headlines; mono selectively for data/editorial texture). A named look brings its own two fonts; do not mix them with another look's. Prefer the starter's bundled licensed fonts; confirm any replacement font is legally distributable and renders accurately across operating systems.

## 6. Hybrid isometric and environmental scenes

Isometric scenes are the core of the **MINIATUR** look and a capability any look may borrow (redrawn in its language); they are not an excuse to fake photoreal 3D.

1. When a scene needs a city, street, building, snow, rain, or environment, first decide the minimal fidelity necessary: **layered vector 2.5D**, **pre-rendered 3D assets**, or **true 3D**.
2. Prefer reusable vector/isometric components for boxes, roads, signage, flat roofs, stores, trees, simplified people, cars, and weather. Organize into far/background, midground, foreground, weather, highlights, and captions.
3. To transform a tropical town into snow: preserve the base composition, add roof/surface snow masks, recolor ground, layer visible falling particles, change vegetation, and make the state transition readable. Avoid swapping unrelated full-screen images with a simple cut.
4. For depth and parallax, animate individual layers with controlled offsets/scaling. Keep consistent viewpoint, shadows, horizon, and light direction.
5. If a precise orbit, complex character rig, or physically accurate 3D camera move is required, use a proper 3D pipeline / user-provided renders or explain the dependency. A flattened image is **not** freely navigable 3D.
6. For imported illustrations, separate layers and animate them meaningfully; an unlicensed static screenshot is not an acceptable production asset.
7. Use animated maps, thermometers, safety signs, and climate diagrams to break up environment scenes. Don't show one identical wide city for 20 seconds.

## 7. Motion and audio rules

- Animate using frame/time-based deterministic Remotion primitives (`interpolate`, `spring`, Easing, composition FPS), not untracked real-time browser timers. Keep animation reproducible between preview and render.
- Default feel: fast but legible, intentional acceleration/deceleration, clean morph-like shape continuity, decisive cuts on narrative turns, modest parallax, and purposeful reveals. Avoid unnecessary bounce and permanent floating on every item.
- **Audio is the master clock.** Measure the supplied track, map scene and word cues against it, and align the strongest visual changes with the spoken payoff. Do not time animation solely by `script.length / guessed_words_per_second`. A silence-alignment report does **not** prove individual word sync; distinguish phrase-level verified alignment from estimated words.
- When forced alignment/transcription tools aren't available, create a small manual timing sheet and verify by playback or waveform analysis. Do not invent exact word timestamps.
- Captions: use `<WordCaptions>` (word-synced pages) whenever `src/words.json` has words; otherwise short meaningful phrases, 2–6 words when practical; avoid line wrapping over critical graphics. Make emphasized words sync to VO. Strip ElevenLabs expression tags such as `[whispers]` before using script text as on-screen captions. Extra slogans/stickers must not falsely appear to be quoted narration. Add subtitles only if they help, not as a replacement for imagery.
- **Default to a continuous adaptive music/ambience bed** under a narrated short, unless the story deliberately calls for silence. Let the Sound Director decide genre and sections from the script and measured voice. Do not rely on a high SFX count to compensate for missing music. Record any planned silence in `src/audio-plan.json` so QC can distinguish art-directed breaks from accidental dead air.
- Keep SFX purposeful, avoid interfering with VO, and use rights-cleared sound. **14 appropriate cues can be better than 30 random whooshes.** Music must sit behind narration, with gain automation/ducking, and take a clear emotional turn at the twist.
- **No sound effect louder than the voice-over.** `npm run render` first runs `npm run sfx-guard`: it measures every `sfxCues` effect against the VO's speech level at that moment and writes a `gainMax` cap next to your `gain` (`<SfxTrack />` plays the smaller). Rule: while the VO speaks an effect stays ≥ 6 dB under speech (peaks 3 dB under), in pauses ≥ 2 dB under. Choose gains by taste as before; never remove `gainMax` to make a hit "punchier" — make it shorter or brighter instead. `npm run sfx-guard -- --check` lists cues that would be too loud.
- Target approximately **−14 LUFS integrated** and **true peak ≤ −1.5 dBTP** for the final upload when tools permit; verify instead of assuming because a filename says '14LUFS'. Avoid distortion, clipping, chopped beginnings, or unintended silent tails. Run `npm run audio-qc` after mastering.

## 8. Remotion production practices

- Use typed scene components, a central timecoded `beats` list, a global theme, reusable objects, and clear asset paths. Support scene-level themes without duplicating the app.
- Import and render actual audio with the chosen Remotion media components. Match audio start/end against composition and output; keep output FPS fixed at 60 unless user requests another.
- Use available libraries only after checking actual project dependencies. Favor SVG and React geometry for charts, cards, labels, map primitives, and simple illustrations. Avoid installing large dependencies without need.
- Use exported PNG/SVG/rendered 3D objects as legitimate assets when native JSX is too costly; check transparency and pixelation. Do not automatically generate video-sized stills where shapes/components would be sharper.
- Keep code/assets editable, and preserve per-scene structure so future episode changes don't require rebuilding the entire project. Prefer data-driven brand/title/caption settings where possible; the buyer should request revisions in natural language, and the agent edits the code safely.
- Use unique React IDs for SVG gradients/clipPaths when several illustrated components appear on screen; avoid duplicate global `id` collisions. Do not assume the starter's `IsoCity` can handle arbitrary scenes without adjustment.
- Distinguish between actual smooth morph/track continuity and a dissolve that merely disguises a cut.

### Scene-planning schema

Before coding, produce or maintain a concise plan like:

```text
00:00–00:02 | HOOK | bank balance drops 5,000,000→5,000 | UI + numeric change | slam + freeze | 'Besok pagi...'
00:02–00:05 | CONSEQUENCE | viewer reaction / warning | character + card | camera push | 'saldo kamu...'
00:05–00:09 | TWIST | value unchanged | balance gauge / scale | morph | 'uangmu nggak hilang'
```

Actual times must be replaced with measured audio cues; this is format guidance, not a factual timing prescription for any particular MP3.

