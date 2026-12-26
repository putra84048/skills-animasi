# Kreatorlab Motion Graphics — Production, Sound & QC detail

Full §0 bootstrap, §1 contract extras, §2 workflow extras, §4 visual grammar table/heuristics, §5 composition detail, §6 iso scenes, §7 motion/audio detail, §8 Remotion practices + scene-plan schema, §9 gates full text, §10 delivery notes list, and example activations. Open with `muse.read` when bootstrapping a new project, planning scenes, mixing/mastering, running QC gates, or writing production notes.

## 0. Mandatory bootstrap and buyer safety

- Locate this skill directory, `SKILL.md`, the bundled `assets/starter`, and `scripts/bootstrap.mjs`. Use the **same installed directory**; do not look for or copy dependencies from the author's previous episode folders.
- For a genuinely new project, choose a dedicated **new or empty** working folder and run `node <skill-dir>/scripts/bootstrap.mjs <project-folder>`. This refuses non-empty destinations. **Never copy the starter over an existing user project**. If modifying a user's existing Remotion project, inspect it first and work in a separate branch/copy or integrate selectively with permission.
- In the project folder, run `node scripts/check-env.mjs` **before** installing. Missing Node/FFmpeg/ffprobe on a local computer → run Step 0 (`setup-tools`) yourself; it installs only into `~/.kreatorlab` (no system packages, no admin) after you asked the buyer once. Only when it prints `KREATORLAB TOOLS FAILED` explain the blocker in plain words. Locally, Chrome is optional because Remotion downloads a supported headless browser during the first render; in a chat sandbox the scripts use the preinstalled Chromium (`check-env` shows its path).
- Use **`npm ci` from this starter lockfile**; do not copy `node_modules` or a lockfile from another project. All direct Remotion imports (`remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`) are pinned to the **same exact version**. If `npm ci` fails, report the precise error; do not substitute arbitrary upgrades without telling the user. If it fails with a network error (`E403`, `403 Forbidden`, `ENOTFOUND`, `EAI_AGAIN`, `ECONNREFUSED`, `ETIMEDOUT`, a proxy/tunnel error) or is cut off while fetching, run `node <skill-dir>/scripts/preflight.mjs` and relay its buyer message; never route around a blocked registry.
- For real narration, run `npm run prepare-vo -- <actual-vo-path>`; this measures duration and updates the project config. It **only proportionally stretches placeholder beats**. You MUST replace those beats with an audio-verified timing plan from the supplied script. Use `--replace` only after explicit user authorization to overwrite existing project narration.
- `src/project.json` starts with `needsStoryboard: true` **and** `needsSoundDesign: true`. After replacing placeholder scenes and designing/mixing the actual score/SFX, set both flags to `false` before the final `npm run render`. The render script **refuses a premature final** while either remains true. Silent draft previews are allowed for design review only.
- Starter metadata and content: `src/project.json` controls brand/title/VO/duration/beat fields and optional `musicFile`, `musicVolume`, `musicAutomation`. Starter components (`IsoCity`, `theme.ts`, generic hook/mechanism/payoff, the component kit in `src/components/kit`, `WordCaptions`), the bundled procedural SFX, and optional `npm run score` generator are **starting points to customize**, not mandatory scene choices. `src/project.json` starts with a silent 12-second demonstration; it must never be passed off as a delivered narrated video.
- Verify `npm run typecheck`, inspect `npm run stills -- out/qc <times>` (its `sheet.jpg` shows all times in one image; `npm run dev` only on a local computer), then use `npm run render` to create a **new versioned file** under `out/final`. Rendering is chunked and resumable (see “Where this runs”); `--redo A-B` re-renders only a small changed span, `--fresh` discards the cache. Do not render to or overwrite an existing MP4. For preview without narration only, `npm run render -- --silent-draft` is allowed, clearly labelled silent.
- The starter includes licensed redistributable fonts under `public/fonts`: Plus Jakarta Sans for headlines (`FONT`) and body text (`TEXT`), DejaVu Sans as automatic glyph fallback and DejaVu Sans Mono (`MONO`); licences in `OFL-LICENSES.txt` (every SIL OFL font, one section each) and `FONT_LICENSE.txt` (DejaVu), so Linux, macOS, and Windows can render the same glyph metrics. The named looks add their own OFL fonts (Playfair Display + Courier Prime for ARSIP, Space Grotesk + IBM Plex Mono for BLUEPRINT, Caveat Brush + Patrick Hand for SKETSA, Cinzel + Cormorant Garamond for HIKAYAT, Archivo + Inter for GEOMETRIK, VT323 + JetBrains Mono for TERMINAL, Anybody (variable width) for LANTANG, Fredoka + Nunito for FLATLIFE, Sora for CAIR, DM Serif Display + Barlow Condensed for PETA, Abril Fatface + Bungee + Kalam for KLIPING, Baloo 2 for LEMPUNG, Bebas Neue + Share Tech Mono for KASET, Press Start 2P + Pixelify Sans for PIKSEL, Manrope + Martian Mono for TITIK, Baloo 2 + Nunito for MABAR, Lilita One + Nunito for BABAD, Outfit for SEMESTA, Baloo 2 + Nunito for TUBUH, Inter + Plus Jakarta Sans for CHAT, Inter for ANGKA, Kalam + Baloo 2 for PAPAN, Outfit for ORBIT, Playfair Display + Instrument Sans + IM Fell English for TAJUK, Kalam + Nunito for CUAN, Bebas Neue + DM Serif Display + Barlow Condensed for KONGLO, Lilita One + Kalam + Nunito for BATIN; PENDAR registers Playfair Display + Inter itself with `<PendarFonts />`; the v2.3 looks register theirs in the kit: TEDUH Outfit + Playfair Display, HENING JetBrains Mono, LIDI Nunito + Lilita One, TEMARAM Cormorant Garamond + Cinzel, PIKTO Inter, LILIN Lilita One + Nunito, JELAGA Barlow Condensed + Inter (all with `<FontFaces />` + `useFonts()` from `src/styles/gelap.tsx`), LAWAS Inter + Courier Prime with `<LawasFonts />`, SUAR Manrope with `<SuarFonts />`), registered by `<StyleFonts />` from `src/styles/shared.tsx`; the three horror looks register their own families in their kit (render `<SenyapFonts />` / `<PelitaFonts />` / `<MerindingFonts />` and call the matching `use…Fonts()` hook): IM Fell English + Cormorant Garamond for SENYAP, Cormorant Garamond + Manrope for PELITA, Baloo 2 + Inter + Bebas Neue for MERINDING. Do not bundle Avenir Next or other system-only fonts; avoid OS-dependent emoji in critical labels, use vector icons.
- Respect brand neutrality: do not add the skill author's own channel branding or any other creator's logo, scripts, personal voice, or unique episode captions to a buyer's video unless they ask. Ask the buyer for their brand or use an unobtrusive neutral placeholder. Keep any user-provided private assets out of shareable skill packages.
- **Production is not one-click guaranteed.** In a chat the buyer needs code execution enabled and network egress allowed (package managers only is enough: npm, PyPI, GitHub); on a local computer a supported Node environment, available npm registry on first setup, FFmpeg and sufficient disk/CPU for Remotion. Both need an actual voice file. Word-level alignment is bundled (`npm run align`); if it reports estimated or unavailable timing, mark word cues estimated and ask the user to review with sound. The `KitGallery` and `StyleGallery` compositions are QA sheets for the kits and are never delivered; the render always uses `Mograph`.

---

## 1. Contract and inputs

- Accept Indonesian naturally; preserve the narration's language and intended meaning.
- Required for final production: the actual narration audio file, or explicit permission to create a silent draft. A script/transcript is strongly preferred (a Door A buyer gets both through steps A1 and A3). If absent, ask once for the script text (Door B rule above; never for a topic) or clearly mark timing as provisional; **never pretend audio has been inspected**.
- Accept optional topic, script, MP3/WAV, supplied imagery/footage, brand colors, references, aspect ratio, FPS, style preferences, music, subtitles, and desired platform.
- Defaults: **1080 × 1920**, **60 FPS** (**1920 × 1080** when the buyer asks for landscape: FORMAT above), H.264 video + AAC audio, one video matched to narration duration, and optional 0.5–2 s intentional end hold if needed. Follow explicit user overrides.
- In every new project set `title` in `src/project.json` to the video's title (it also names the MP4 file) and `brand` to the brand kit's name, or `""` without a kit; never ship the starter's "Your Story" / "YOUR BRAND".
- Treat user examples as direction, not assets to reproduce verbatim. Use only licensed/user-owned assets and fonts.
- Preserve existing files, projects, audio, and unrelated skills. Inspect before overwriting. Never modify `/kreatorlab-motion-3d` as part of this skill.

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

---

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

---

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

---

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
