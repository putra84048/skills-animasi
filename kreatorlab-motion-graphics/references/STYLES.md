# Kreatorlab Motion Graphics — named looks (v1.5–v2.3, 42 looks)

The skill stays **adaptive**: every video gets its own storyboard. A named look is a complete visual/sonic language for one video — palette, type, world/camera, signature moves, captions, music, SFX. Forty ship as kits in `src/styles/`; MIDNIGHT/MINIATUR are the v1.5 kit. Read the look's detail section (Detail Files) before building — that is the difference between "uses the colours" and "looks like the demo".

## Picking a look (zero-prompt)

- Pick yourself from the script. **Never ask "which style?"** Buyer spelling ("pakai gaya ARSIP", "style blueprint") wins.
- One look per video. Borrow from another only redrawn in the chosen language (a SKETSA chart is a hand-drawn `Pie`, not clean SVG).
- Tie-break by signature move: stamp verdict → ARSIP · mechanism locking → BLUEPRINT · feeling visible → SKETSA · legend played out → HIKAYAT · number changing everything → GEOMETRIK · other screen → TERMINAL · word stretch/squeeze → LANTANG · character acting → FLATLIFE · filling/flowing → CAIR · line on map → PETA · clipping stamped → KLIPING · modelled/baked → LEMPUNG · tape rewound → KASET · bar filling/level → PIKSEL · units counted → TITIK · button once more → MABAR · costumed cast → BABAD · shadow/orbit/ray in sky → SEMESTA · cell/organ reacting → TUBUH · message on phone → CHAT · numbers as objects → ANGKA · chalkboard lesson → PAPAN · wrong reflection/silhouette → SENYAP · flame freezes/shadow missing → PELITA · impossible phone → MERINDING · zoom across scales → ORBIT · claim+chart+source → TAJUK · deadpan mascot → CUAN · fortune documentary → KONGLO · study as drawn story → BATIN · light/shadow carrying feeling → PENDAR/dark looks · pantangan object → LAWAS · road follower → SUAR · clay well → LILIN · warning card → JELAGA.
- Name the look first in the delivery message ("gaya ARSIP"); reason goes in production notes. Do not announce before the video exists.
- Full tie-breakers + exact label strings: `references/styles-detail/routing-and-labels.md`. Short version: horror — city silhouettes → SENYAP, kampung lamp folklore → PELITA, teen+chat → MERINDING, 1990s paper Java → LAWAS, night road → SUAR, clay kampung → LILIN, soot warning → JELAGA. History — evidence/verdict → ARSIP, wonder legend → HIKAYAT, acted event → BABAD, map-as-story → PETA, company rise/fall → KONGLO. Mind — notebook feeling → SKETSA, acted behaviour → FLATLIFE, study explains mind → BATIN, two people/love no study → PENDAR, quiet lonely light → dark five below. Numbers — few big → GEOMETRIK, many units → TITIK, operation acted → ANGKA, school board → PAPAN, words carry rule → LANTANG. Screens — victim's phone → CHAT, behind screen → TERMINAL, public rumours → KLIPING, evidenced why → TAJUK. Body — characters inside → TUBUH, quantity flowing → CAIR. Sky — picture-book myth+science → SEMESTA, scale journey → ORBIT, machine section → BLUEPRINT. Place — life inside one place → MINIATUR, relations between places → PETA. Money — grid → GEOMETRIK, person acting → FLATLIFE, toy economy mascot → CUAN, study explainer → TAJUK.

## The 42 looks

| Look | Pick when | Ships as |
|---|---|---|
| MIDNIGHT | what-if sim, money/apps/rules, suspense | v1.5 kit + `theme.ts` |
| MINIATUR | places/cities/crowds, area-wide policy | `IsoCity` 2.5D |
| ARSIP | history investigation, records, suspects, verdict | `arsip/kit.tsx` |
| BLUEPRINT | how it works: machines, safety, internals | `blueprint/kit.tsx` |
| SKETSA | feelings, habits, psychology, reflective studies | `sketsa/kit.tsx` |
| HIKAYAT | legend/folklore/place origins told with wonder | `hikayat/kit.tsx` |
| GEOMETRIK | money/stats/business numbers compared | `geometrik/kit.tsx` |
| TERMINAL | scams/privacy/AI behind the screen | `terminal/kit.tsx` |
| LANTANG | rule/idea carried by words alone, kinetic type | `lantang/kit.tsx` |
| FLATLIFE | everyday behaviour acted by one character | `flatlife/kit.tsx` |
| CAIR | body/liquid science, volume flowing/filling | `cair/kit.tsx` |
| PETA | real-map geography, borders/routes/"why here?" | `peta/kit.tsx` (+`map-nusantara.json`) |
| KLIPING | hoaxes, media literacy, viral rumours | `kliping/kit.tsx` |
| LEMPUNG | food/making science, cute clay warmth | `lempung/kit.tsx` |
| KASET | 70s–2000s media/gadget history, format wars | `kaset/kit.tsx` |
| PIKSEL | habits/progress/streaks as RPG quest | `piksel/kit.tsx` (+sprites) |
| TITIK | probability/statistics, unit-by-unit counts | `titik/kit.tsx` |
| MABAR | gaming/gacha/dark patterns, life-as-game | `mabar/kit.tsx` (+props) |
| BABAD | real history acted by costumed cast, comic timing | `babad/kit.tsx` (+props, costumes) |
| SEMESTA | sky/space picture book, myth then science | `semesta/kit.tsx` (+props) |
| TUBUH | inside-body reactions with cute cast | `tubuh/kit.tsx` (+props) |
| CHAT | phone-chat story: scams, group comedy, texting things | `chat/kit.tsx` (+props) |
| ANGKA | arithmetic acted out with physical numbers | `angka/kit.tsx` (+props) |
| PAPAN | classroom maths lesson, chalkboard "kenapa?" | `papan/kit.tsx` (+props) |
| ORBIT | science journey across scales, one zoom take | `orbit/kit.tsx` (+sets, props) |
| TAJUK | evidenced editorial "why": study+chart+source | `tajuk/kit.tsx` (+sets, props) |
| CUAN | money mechanics, deadpan toy economy | `cuan/kit.tsx` (+sets) |
| KONGLO | company/empire rise-fall documentary | `konglo/kit.tsx` (+props, sets) |
| BATIN | mind/behaviour via study, one ink canvas glide | `batin/kit.tsx` (+sets) |
| SENYAP | city horror series, silhouettes/reflections `[BERSAMBUNG]` | `senyap/kit.tsx` (+figure, sets) |
| PELITA | kampung folklore horror, oil-lamp shadows | `pelita/kit.tsx` (+props, sets) |
| MERINDING | teen phone horror, kos chat at midnight | `merinding/kit.tsx` (+cast, sets, phone) |
| PENDAR | relationships/love shown softly, warm ending | `pendar/kit.tsx` (+figure, sets) |
| TEDUH | quiet night rooms, faceless figures, one bulb | `teduh/kit.tsx` (+ `gelap.tsx`) |
| HENING | tube figures on black, split choice, red counter | `hening/kit.tsx` (+ `gelap.tsx`) |
| LIDI | stick cartoon: dusk street + spotlight thought | `lidi/kit.tsx` (+ `gelap.tsx`) |
| TEMARAM | gold-rimmed silhouettes, huge word swaps | `temaram/kit.tsx` (+ `gelap.tsx`) |
| PIKTO | pictogram diagrams on black, grow on words | `pikto/kit.tsx` (+ `gelap.tsx`) |
| LAWAS | 1990s Java paper-doll horror, mirror/lamp/tape | `lawas/kit.tsx` (+doll, sets) |
| SUAR | night-road horror, fog/headlamp/follower | `suar/kit.tsx` (+figure, sets) |
| LILIN | clay kampung diorama horror, well/kitchen | `lilin/kit.tsx` |
| JELAGA | soot-room warning horror, banner + chips | `jelaga/kit.tsx` |

Ships-as paths are relative to `src/styles/`; exact paths in detail files.

## Shared rules

- **Labels:** use the look's label system (exact strings in `routing-and-labels.md`). What-if = `SIMULASI`; money = education, never advice ("ILUSTRASI · BUKAN SARAN KEUANGAN" near advice); health = "ILUSTRASI · BUKAN SARAN MEDIS" near self-diagnosis; security shows what a code protects, never an attack. Uncertain anecdotes: "konon"/"belum pasti", never stamped as fact. Horror: series header + "cerita fiksi", no gore, no mocked real religion, no real brands (CHAT app **Obrol**, MERINDING app **Sapa**). Exaggerated scale labelled ("tidak sesuai skala"). Numbers computed/verified, never invented.
- **SFX:** 25–45 cues/min (horror/dark ~25–35). Entrances, reveals, payoffs — not every line.
- **Cues:** `at('jadi')` finds the first match. Use two-word phrases or `at('jadi', 1)`; check the word list.
- **Never empty frame:** main object already present on arrival; words reveal details. Portrait content covers y 170–1460. CUAN: white is canvas not content — mascot ≥45% height, ground+set always, big slam title top third.
- **Flicker:** `shake()` ~14 Hz strobes — short/small or kit `punch` ≤6 Hz. Counters ≤20 Hz, blinks ≤4 Hz, cap spins, slams ≤1.6× easing in ~5 frames. Stop-motion holds are not blinks.
- **Brand/originality:** logo may appear but palette stays (never recolour ARSIP/BLUEPRINT). Generic figures only — no real channel/game/app/person likenesses, logos or trade dress.

## Landscape 16:9

Portrait default. Landscape: `"format": "landscape"` in `src/project.json`, compose 1920×1080, wide reference `Look-<LOOK>-Wide` (`style-preview-wide`). `useFrame()` → `W,H,wide,cx,cy,safe,captionY,captionW,pick(p,l)`. Frame-sized pieces size themselves; placed pieces are repositioned by you. Safe x110–1810 y64–960: visual ≈⅔ + text column ≈⅓ or side-by-side pair. Stacked stations become left-to-right. Per-look wide recipes in detail files — read with portrait rules.

## Shared helpers (`src/styles/shared.tsx`)

`useTime()` {t,frame,fps} · `p/pb/pio(t,a,b)` progress (overshoot/in-out) · `camera()+<World>` moves in pauses, centre (540,960)/(960,540) · `useFrame()` format layout · `shake()` impacts (see flicker) · `drawOn(q)` stroke draw-on — never also pass pathLength/dash/opacity (TS2783), wrap extra opacity in `<g>`, dashed via growing clipPath · `roughLine/Ellipse/Rect, spline` seeded hand geometry · `noise()` tileable texture · `PAGES/pagesFor/pageAt` caption pages · `<StyleFonts/>` once (horror/dark looks register their own fonts — see detail). Preview: `style-preview` / `style-preview-wide` / `Look-<LOOK>(-Wide)` (QA only, never delivered).

## HALUS (v1.16)

`src/lib/halus.tsx`: slow drift/push per scene, captions/HUD/titles still. `project.json "halus": auto|full|drift|off` (off = v1.15 identical). Cast/set looks (MINIATUR, FLATLIFE, MABAR, BABAD, SEMESTA, TUBUH, CHAT, PAPAN) `full` by default (shadows, top-light, idle, zoom-dissolve added); others `drift`. Signature transitions unchanged, artwork stays flat. Build via the look's helper; one shot = one drift index. QA `halus-ba -- <LOOK>`. Own-camera looks (ORBIT, TAJUK, CUAN, KONGLO, BATIN, SENYAP, PELITA, MERINDING, PENDAR, dark five) ignore the switch. Per-look notes in detail files.

## Reference demos (`references/examples/`)

Read for structure, never reuse story/text/layout: ARSIP_Februari-Dirampok, BLUEPRINT_Tali-Lift-Putus, SKETSA_Lampu-Sorot, HIKAYAT_Legenda-Danau-Toba, GEOMETRIK_Aturan-72, TERMINAL_Kode-OTP, LANTANG_Hukum-Parkinson, FLATLIFE_Efek-IKEA, CAIR_Ginjal-180-Liter, PETA_Garis-Wallace, KLIPING_Hoaks-Lebih-Cepat, LEMPUNG_Roti-Mengembang, KASET_VHS-vs-Betamax, PIKSEL_66-Hari, TITIK_Paradoks-Ulang-Tahun, MABAR_Gacha-Bikin-Nagih, BABAD_Sultan-Agung-Kalah-Karena-Beras, BABAD_Mongol-Diusir-dari-Jawa, SEMESTA_Bulan-Ditelan-Raksasa, TUBUH_Sambal-Nggak-Panas, CHAT_Undangan-APK, ANGKA_Kenapa-Nggak-Boleh-Bagi-0, PAPAN_Kenapa-1-Jam-60-Menit, ORBIT_Kita-Lagi-Ngebut, TAJUK_Kenapa-Harga-Rp9999, CUAN_Kenapa-Harga-Gorengan-Naik, KONGLO_VOC-Bangkrut, BATIN_Tugas-Belum-Selesai, SENYAP_Pantulan-Kamar-Ujung, PELITA_Tiga-Kali-Panggil, MERINDING_Terkirim-dari-Akunku, PENDAR_Bahasa-Sayang-Ayah, TEDUH_Tempat-Cerita, HENING_Menunda, LIDI_Lingkaran, TEMARAM_Anak-Pertama, PIKTO_Kecepatan-Sendiri, LAWAS_Jarik-Simbah, SUAR_Lampu-di-Belakang, LILIN_Sumur-Belakang, JELAGA_Jangan-Ada-Nyala. SENYAP/PELITA/MERINDING/PENDAR compile as starter `Main.tsx`; v1.19 examples do not — take wiring from `demo.tsx` + starter `Main.tsx`. MIDNIGHT/MINIATUR have no episode example: their references are starter `Main.tsx` and `KitGallery` (`kit-preview` / `kit-preview-wide`).

## Building checklist

1. Pick look; read its detail section (+ Landscape note; set format first for 16:9). 2. `npm run style-sfx -- <look>`. 3. `Main.tsx`: `<StyleFonts/>` + look font hook; scenes from kit timed by `at()`; look's `<Caption>`, not `WordCaptions` (exceptions per look). 4. `audio-plan.json` + `sfxCues`, then `style-score` (delete old bed wav first — it refuses overwrite) or `npm run score`; set `musicFile`; `auto-duck`. 5. QC `Mograph` stills (wide in landscape). 6. Traps: `words.json` is `{method,duration,words[]}`, nth 0-based whole-word; SFX via `<SfxTrack/>`; never copy demo `makeCues/EpisodeAudio/draftNoAudio` — starter uses `at()/endOf()` + `--silent-draft`. 7. Horror scripts: HOROR formula first, silences in `intentionalSilences`. Renders: `KREATORLAB_CONCURRENCY` overrides `min(4,cores)`.

## Per-look signatures (detail = kit/sound/pitfalls/cost/landscape)

MIDNIGHT navy UI-money, `SIMULASI` · MINIATUR iso miniature city · ARSIP desk/cork/stamps/red string · BLUEPRINT grid draw-on, yellow=explained · SKETSA boiling notebook, pencil→ink · HIKAYAT wayang kelir/lontar/gunungan · GEOMETRIK giant numbers as shapes · TERMINAL CRT windows/typed commands · LANTANG kinetic cards, width=meaning · FLATLIFE big flat people, iris wipes, podiums · CAIR goo+glass liquid, sweeps · PETA real map fly/draw/fill/pin · KLIPING 12fps zine collage/ransom/stamps · LEMPUNG clay tabletop, dough rises, held clock · KASET VHS deck acts story · PIKSEL RPG pixel UI/LEVEL UP · TITIK 1dot=1unit morphs, exact computed numbers · MABAR avatar game UI, HUD counter, `[SYSTEM]` · BABAD chibi history, title slams, modular costumes+lineup check · SEMESTA posterized picture-book sky, parallax · TUBUH body cast, `[LABEL]`, iris dive · CHAT Obrol chat narrative, typing→pop · ANGKA Garis+physical maths machines · PAPAN chalk write-on, eraser wipes, class reacts · ORBIT one-take scale zoom, globe spin, critters · TAJUK engraved figures, marker/highlighter, source lines · CUAN marker Kapi, hard-cut deadpan · KONGLO parallax documentary, map routes, mood grade · BATIN one-canvas ink glide, draw-on→wipe, brain mascot · SENYAP silhouettes vs warm light, eyes/reflections · PELITA lamp screen, huge shadows, flame freezes · MERINDING teen+Sapa phone, rain, red beats · PENDAR glowing stick people, warm turn · TEDUH faceless night rooms, bulb/phone/door · HENING tube figures split-screen choice · LIDI dusk street vs spotlight cloud · TEMARAM gold-rim silhouettes, word swaps · PIKTO pictogram diagrams · LAWAS paper dolls, lamp-hole night, REKAMAN mode · SUAR fog road, mirror/headlamp, follower · LILIN clay diorama lumps, well · JELAGA soot room, warning banner/chips. Files: MIDNIGHT–TERMINAL → v15-v17 · LANTANG–KLIPING → v18 · LEMPUNG–MABAR → v19 · BABAD/SEMESTA → v112-v114 · TUBUH–PAPAN → v115 · ORBIT–BATIN → v119 · SENYAP–JELAGA → horror-and-dark.

## Detail Files

- `references/styles-detail/routing-and-labels.md` — the 42-look pick table (pick-when + script signals), tie-breakers/disambiguations, exact label strings for every look. Open with `muse.read` on a routing tie or label-string need.
- `references/styles-detail/v15-v17.md` — ARSIP, BLUEPRINT, SKETSA, MIDNIGHT/MINIATUR, HIKAYAT, GEOMETRIK, TERMINAL full sections. Open before building any.
- `references/styles-detail/v18.md` — LANTANG, FLATLIFE, CAIR, PETA, KLIPING full sections. Open before building any.
- `references/styles-detail/v19.md` — LEMPUNG, KASET, PIKSEL, TITIK, MABAR full sections. Open before building any.
- `references/styles-detail/v112-v114.md` — BABAD (v1.13 costume/casting/hat sheet), SEMESTA full sections. Open before building either.
- `references/styles-detail/v115.md` — TUBUH, CHAT, ANGKA, PAPAN full sections. Open before building any.
- `references/styles-detail/v119.md` — ORBIT, TAJUK, CUAN, KONGLO, BATIN full sections. Open before building any.
- `references/styles-detail/horror-and-dark-v21-v23.md` — SENYAP, PELITA, MERINDING, PENDAR, TEDUH/HENING/LIDI/TEMARAM/PIKTO, LAWAS/SUAR/LILIN/JELAGA full sections. Open before building any.
