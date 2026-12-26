# Detail: QA gate & HD look (teks penuh) — Kreatorlab Motion 3D

Buka dengan `muse.read` saat menjalankan QA gate sebelum preview/final (penandaan Solid, arti FAIL/CHECK, hard scan) dan saat mengatur tampilan HD atau old look.

## QA gate: no tembus, no kedip, no loncat (every style)

Buyers look frame by frame: a hand through a cup, a limb that snaps for one frame, a part that pops, a z-fight that
shimmers or a camera that wobbles reads as cheap even in an otherwise good film. Every style runs the same gate
([references/quality-gates.md](references/quality-gates.md) › QA gate, `starter/scripts/qa-gate.mjs`):

- **Tag what acts** with `<Solid>` (`src/core/qa/scene-qa.tsx`): every character (`kind="body"`), everything a hand holds
  or that moves past a body (`"prop"`, `touch={[holderId]}`), and furniture people sit on, lean on or walk past (`"set"`,
  `touch={["*"]}`). CHARACTER FLOW, CINÉSTORY, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL and NEKAT tag their people, props and furniture already, BONGKAR every part
  (STORYBOOK's paper puppets and PANELVERSE's panels move in designed steps: there the clean-frame scan is the check);
  in the other styles tag them yourself. The probe (`<QaProbe />`) is mounted by `Stage3D`; a kit with its own `ThreeCanvas` mounts it last inside.
- **Before showing a preview and before every final:** `node scripts/qa-scene.mjs --comp=<Preview> --cuts=<planned cuts>`
  (the auto-directors and `render:final` run it themselves). It renders the preview without images and checks
  TEMBUS (tagged solids inside each other where the camera sees it), LONCAT (a part / the camera snapping or flicking for
  one frame), KEDIP (a solid vanishing for one or two frames), then scans small frames of the 3D alone (captions left
  out) for blinks, pops and flicker anywhere in the picture.
- **FAIL** = fix the cause (grip at the rim, arc around, sit on the seat edge, separate coplanar faces, ease the branch
  switch) and run again; never show or deliver it. **CHECK** = open each `qa-video_*.jpg` strip; an instant change that is
  designed (a cartoon blink, typewriter letters, a counter, a fast gesture) gets `"ok: <why>"` in `qa-video.review.json`,
  anything else is fixed. Never write "ok" for something you did not look at.
- After the final render the delivered file gets a hard scan (`qa-video.mjs --hard-only`): black / white runs, full-frame
  blinks, cuts that are not in the plan.
- Tell the buyer only the outcome in plain words ("sudah dicek: tidak ada yang tembus atau berkedip"), never the tool names.


## HD look (every style)

Every style renders its **HD look by default** — nothing to ask or switch on. It keeps each style's identity and
adds: a film-grade light preset (BEDAH, NEGERI, CHRONICLE: golden hour; studio styles: softbox studio), light from the
style's own sky or studio (real reflections on glass, metal, water, paint), a soft rim light, slow camera drift on every
shot (overlays follow it), richer assets where the old ones read as "game" (leaf-card trees, distant hazy ranges,
textured ground, planks, plaster, window glass), keyword-tinted captions and a serif title where the style's type allows.
- **Old look** only when the buyer asks for it, or to match episodes of a series made before v1.13.0 (NEGERI, NEKAT, a
  CHARACTER FLOW / CINÉSTORY series): each style's reference › "HD look" names its switch (`"look": "klasik"`,
  `TAMPILAN: klasik`, `"studio": "klasik"`, `"look": "toy"`, `"look": "siang"` …).

