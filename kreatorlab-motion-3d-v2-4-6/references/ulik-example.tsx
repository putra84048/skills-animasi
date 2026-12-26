// Pilot film of ULIK (Kreatorlab Motion 3D, style 23 — references/ulik.md): "Termos kok bisa tahan panas?" (±22 s,
// 1080×1920 @ 60, QA gate PASS, no planned cuts, no recording: a planned read). A light style on the core: copy this
// file's STRUCTURE — the script as one string → `voice()` → named anchors `T` → every rig key, event, label, card, tag
// and sound cue written from `T` (never a bare second) → captions from `S.caps()`; one camera rig, header beats,
// lathe-window cutaway with flat cap materials, labels at their anchor height, arrows on the cut face, number cards,
// summary card, the skin read from the creator's ciri — into src/scenes/<name>/ of a --kit=ulik project (which also
// copies the fonts it loads). Never its subject, numbers, set, script or timings: the buyer's script decides the beats.
// Register <Name>Preview, <Name>Final and <Name>FinalHD in src/Root.tsx like the Showcase, with
// durationInFrames={Math.round(ULIK_SECONDS * fps)} (the length comes from the script).

// ULIK — everyday-tech explainer told as one continuous 3D take that opens the object up (style 23, light style on
// the core). Pilot film: "Termos kok bisa tahan panas?". Grammar: a lived-in warm set, one camera that never
// cuts and flies from the situation into the object, an A-vs-B comparison with a DIPERCEPAT clock, the object cut open
// on the line that says so (a cutaway that peels a wedge away), the layers named one per sentence with pinned labels,
// the mechanism drawn as arrows on the cut face, and a summary card. Overlay: a header (mono kicker + title with one
// yellow keyword) that changes every beat, word captions with the spoken word highlighted, ILUSTRASI / source / speed
// tags, number cards.

import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BoxGeometry, type BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, LatheGeometry, MeshBasicMaterial,
  MeshPhysicalMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, SpriteMaterial, TorusGeometry, Vector2, Vector3,
} from "three";
import { shotAt } from "../../core/camera/director.ts";
import { ease, remap } from "../../core/motion/easing.ts";
import { keys } from "../../core/motion/track.ts";
import { CameraRig, FX_LAYER, Post } from "../../core/render/Post.tsx";
import { NEUTRAL_LOOK, Studio, type StudioLook } from "../../core/studio/Studio.tsx";
import { Stage3D } from "../../core/film/Stage3D.tsx";
import { wideFov } from "../../core/film/frame.ts";
import { voice, type Cap } from "../../core/film/naskah.ts";
import { KARTU, TEKS, TERANG, ciri, rgba } from "../../core/film/ciri.ts";
import { projector } from "../../core/type/project.ts";
import { Solid } from "../../core/qa/scene-qa.tsx";
import { cameraWhooshes, useSoundPlan, type SoundCue } from "../../core/sound/plan.ts";

// ---- the script is the clock ----------------------------------------------------------------------------------------
// The narration exactly as it is read (here also the caption text). No recording yet → a planned read; with a voice:
//   import vo from "../../../public/audio/vo.timing.json";   const S = voice(SCRIPT, vo.words, { duration: vo.duration });
// Edit a sentence or re-record and every time below moves with it.
const SCRIPT = `Teh di mug cepat dingin, di termos bisa panas berjam-jam. Enam jam kemudian, termos masih tujuh puluhan
derajat. Kok bisa? Kita belah. Dindingnya ternyata dua lapis, dan di antaranya ruang hampa. Panas nggak bisa merambat
di ruang hampa, pancarannya dipantul lapisan mengkilap. Jadi panasnya kekunci di dalam.`;
const S = voice(SCRIPT, null, { wps: 3.2, lead: 0.7 }); // the planned pace and the breath before the first word
/** `S.caps()` can leave one word alone at the end of a sentence; here it takes the last word of the chunk before it. */
const balance = (caps: (Cap & { at?: number[] })[]) => {
  for (let i = 1; i < caps.length; i++) {
    const c = caps[i], p = caps[i - 1], pw = p.text.split(" ");
    if (c.text.includes(" ") || pw.length < 3 || /[.!?,;:]$/.test(p.text) || !p.at || !c.at) continue;
    const w = pw.pop()!, at = p.at.pop()!;
    p.text = pw.join(" "); p.b = at - 0.04;
    c.text = `${w} ${c.text}`; c.a = at; c.at.unshift(at);
  }
  return caps;
};
const CAPS = balance(S.caps());
/** One name per beat of the script: a phrase must be in the script exactly. */
const T = {
  mug: S.at("mug"), termos: S.at("di termos"), // hook: the two things
  enam: S.at("Enam jam"), // the comparison, time-lapsed
  kok: S.at("Kok bisa"), belah: S.at("Kita belah"), // the opening line
  dua: S.at("Dindingnya"), lapis: S.at("dua lapis"), hampa: S.at("dan di antaranya"), ruang: S.at("ruang hampa"), // inside
  panas: S.at("Panas nggak"), mentok: S.at("di ruang hampa"), pantul: S.at("pancarannya"), kilap: S.at("lapisan mengkilap"), // mechanism
  jadi: S.at("Jadi panasnya"), // verdict
};
export const ULIK_SECONDS = Math.round((S.end + 1.4) * 10) / 10;
const SUMMARY_AT = T.jadi - 0.1;
const LAPSE = { a: T.enam, b: T.kok - 0.9 }; // the DIPERCEPAT clock runs while the sentence about the six hours is read
const SEAM = { a: T.belah + 0.1, b: T.belah + 0.5 }; // the light seam runs down on "Kita belah"…
const CUT = { a: T.belah + 0.6, b: T.belah + 1.45 }; // …then the wedge peels away

// ---- type: Plus Jakarta Sans (titles, captions) + JetBrains Mono (kickers, labels, numbers) ---------------------
const SANS = "UlikSans", MONO = "UlikMono";
let fontsReady: Promise<void> | null = null;
const loadFonts = () => {
  if (fontsReady) return fontsReady;
  if (typeof document === "undefined") return (fontsReady = Promise.resolve());
  const faces = [
    new FontFace(SANS, `url(${staticFile("fonts/PlusJakartaSans_500Medium.ttf")})`, { weight: "500" }),
    new FontFace(SANS, `url(${staticFile("fonts/PlusJakartaSans_700Bold.ttf")})`, { weight: "700" }),
    new FontFace(SANS, `url(${staticFile("fonts/PlusJakartaSans_800ExtraBold.ttf")})`, { weight: "800" }),
    new FontFace(MONO, `url(${staticFile("fonts/JetBrainsMono-Var.ttf")})`, { weight: "100 800" }),
  ];
  fontsReady = Promise.all(faces.map(async (f) => {
    await f.load();
    (document.fonts as unknown as { add(f: FontFace): void }).add(f);
  })).then(() => undefined);
  return fontsReady;
};

// ---- skin: the creator's ciri (src/ciri.json → core/film/ciri.ts; seed 0 = the house look, first of every list) ------
const C = ciri("ulik");
const ACC = C.named("aksen", TERANG, 1).value; // the one highlight colour: title keyword, spoken word, label pills
const TONE = C.named("kartu", KARTU, 2, () => undefined).value; // card tone
const SUDUT = C.oneOf("sudut", [8, 20, 2] as const, 3); // pill corner; chips and cards scale from it
const SPOKEN = C.oneOf("teks", TEKS, 4); // how the spoken word is marked
const rad = (base: number) => Math.min(base <= 9 ? 99 : 28, Math.round((base * SUDUT) / 8));
const DARK = "#17120b";
const CARD = rgba(TONE, 0.84);
const chip = (a: number) => rgba(TONE, a, 0.91); // caption chip and grey tags: the card tone, a shade deeper
const HEAT = "#FF6A2B";
const FAST = "#E4532C"; // DIPERCEPAT (GERAK LAMBAT would be #2F7BE8)

// ---- header beats: one per sentence group, each on its anchor (a beat leads its sentence by a breath) ------------------
type Beat = { a: number; kicker: string; title: string };
const BEATS: Beat[] = [
  { a: 0, kicker: "DAPUR · TERMOS VS MUG", title: "Termos kok bisa *tahan panas*?" },
  { a: T.enam - 0.2, kicker: "SUHU TEH · 6 JAM", title: "Termos *masih panas*" },
  { a: T.kok - 0.1, kicker: "TERMOS · DIBELAH", title: "Kok bisa? *Kita belah*." },
  { a: T.dua - 0.1, kicker: "DINDING TERMOS", title: "Dindingnya *dua lapis*" },
  { a: T.hampa, kicker: "DI ANTARA DINDING", title: "Tengahnya *ruang hampa*" },
  { a: T.panas, kicker: "PANAS LEWAT DINDING", title: "Panasnya *mentok*" },
  { a: T.pantul, kicker: "LAPISAN MENGKILAP", title: "Pancarannya *dipantul*" },
];

// ---- set (1 unit = 2 cm; counter top at y = 0) ---------------------------------------------------------------
const TERMOS = { x: -3.3, z: 0 };
const MUG = { x: 3.5, z: 1.2 };
// wall thicknesses exaggerated ~2× for reading (the film says so: "tebal dinding diperbesar")
const R = {
  out: 1.9, outIn: 1.78, // outer wall (painted steel)
  coat: 1.42, inOut: 1.37, inIn: 1.27, // reflective coating on the inner wall's outside, inner wall
  body: 10.6, neck: 10.85,
  lid: 2.0, lidIn: 1.9, lid0: 10.2, lid1: 12.9,
  tea: 8.4,
};
const CUT_DIR = 28; // degrees: the wedge that is peeled away faces the camera of the cut
const CUT_W = 112;
const cutAt = (t: number) => CUT_W * ease.inOut(remap(t, CUT.a, CUT.b));

// camera: tx ty tz az el dist fov — one continuous take, no cuts
const D = Math.PI / 180;
// the section view frames the left cut face square-on: its normal points at azimuth CUT_DIR - CUT_W/2 + 90
const FACE = CUT_DIR - CUT_W / 2 + 90;
const wall = (r: number) => [TERMOS.x + r * Math.sin((CUT_DIR - CUT_W / 2) * D), TERMOS.z + r * Math.cos((CUT_DIR - CUT_W / 2) * D)];
const [wx, wz] = wall(1.15);
const RIG = keys(
  [0, 3.0, 4.4, 1.2, -14, 9, 24, 30], // close on the mug's steam
  [T.termos - 0.1, 1.2, 6.0, 0.8, -8, 11, 36, 30], // back to show both
  [T.enam - 0.2, 0.3, 7.4, 0.6, -3, 12, 46, 30, "hold"], // the comparison, held while the clock runs
  [T.kok - 0.4, 0.0, 7.6, 0.6, 4, 13, 47, 30],
  [T.belah + 0.3, -3.1, 7.0, 0.1, 20, 12, 33, 30], // push to the termos for the cut
  [CUT.b + 0.05, -3.2, 7.0, 0.0, 28, 12, 30, 30],
  [T.hampa, wx, 6.2, wz, FACE - 16, 9, 17.5, 30], // square-on to the cut face
  [T.panas, wx, 6.1, wz, FACE - 13, 9, 17, 30, "hold"],
  [T.jadi - 0.5, wx, 6.0, wz, FACE - 8, 10, 17.5, 30],
  [T.jadi + 1.1, -3.3, 9.6, 0.0, 46, 15, 36, 30], // pull back to the whole opened object
  [ULIK_SECONDS, -3.3, 9.8, 0.0, 40, 16, 39, 30],
);

const LOOK: StudioLook = { ...NEUTRAL_LOOK, envRotation: 1.9, envIntensity: 0.85, keyAz: -38 * D, keyEl: 46 * D, keyIntensity: 1.9, tint: [1, 0.92, 0.82], tintAmount: 0.3 };

// ---- materials and textures ----------------------------------------------------------------------------------
const phys = (color: string, o: Partial<{ rough: number; metal: number; cc: number; map: CanvasTexture; side: typeof DoubleSide; emissive: string; ei: number }> = {}) =>
  new MeshPhysicalMaterial({
    color: new Color(color), roughness: o.rough ?? 0.6, metalness: o.metal ?? 0, clearcoat: o.cc ?? 0, clearcoatRoughness: 0.2,
    map: o.map ?? null, side: o.side ?? DoubleSide, emissive: new Color(o.emissive ?? "#000000"), emissiveIntensity: o.ei ?? 0,
  });
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
const rnd = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const woodTex = () => canvasTex(1024, 256, (g) => {
  const r = rnd(7);
  g.fillStyle = "#94653f"; g.fillRect(0, 0, 1024, 256);
  for (let p = 0; p < 4; p++) { // planks
    g.fillStyle = ["#9a6941", "#8e5f3a", "#a06f46", "#93633d"][p];
    g.fillRect(0, p * 64, 1024, 62);
    g.fillStyle = "rgba(40,22,10,0.55)"; g.fillRect(0, p * 64 + 62, 1024, 2);
  }
  for (let i = 0; i < 260; i++) { // grain
    const y = r() * 256, x = r() * 1024, l = 80 + r() * 300;
    g.strokeStyle = `rgba(${r() > 0.5 ? "60,34,16" : "190,140,95"},${0.08 + r() * 0.12})`;
    g.lineWidth = 0.6 + r() * 1.4;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + 2, x + l * 0.7, y - 2, x + l, y + r() * 2); g.stroke();
  }
}, [3, 4]);
const tileTex = () => canvasTex(512, 512, (g) => {
  const r = rnd(3);
  g.fillStyle = "#cdbfa8"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const v = 236 - r() * 10;
    g.fillStyle = `rgb(${v},${v - 6},${v - 18})`;
    g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x * 128 + 8, y * 128 + 8, 40, 3);
  }
}, [7, 4]);
const steamTex = () => canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.4, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

// ---- cutaway solids of revolution ---------------------------------------------------------------------------------
// A ring (rIn..rOut, y0..y1) turned around +y over the window [p0, p0 + pl]; when a wedge is removed (pl < 2π) both
// cut faces get a cap in the section material. Every part of the object uses the same window, so it opens as one.
// cap materials are flat, non-metal colours (a metal face seen square-on mirrors the room and goes dark)
type Ring = { rIn: number; rOut: number; y0: number; y1: number; skin: string; cap: string; inner?: string; capOnly?: boolean };
const ringGeos = (g: Ring, p0: number, pl: number) => {
  const seg = Math.max(12, Math.round(128 * pl / (2 * Math.PI)));
  const L = (pts: [number, number][]) => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg, p0, pl);
  const out: BufferGeometry[] = [L([[g.rOut, g.y0], [g.rOut, g.y1]]), L([[g.rOut, g.y1], [g.rIn, g.y1]]), L([[g.rIn, g.y0], [g.rOut, g.y0]])];
  if (g.rIn > 1e-3) out.push(L([[g.rIn, g.y1], [g.rIn, g.y0]]));
  return out;
};
const PLANE = new PlaneGeometry(1, 1);

const TERMOS_RINGS: Ring[] = [
  { rIn: R.outIn, rOut: R.out, y0: 0, y1: R.body, skin: "paint", cap: "secSteel", inner: "steelDark" }, // outer wall (bare steel inside)
  { rIn: R.coat, rOut: R.outIn, y0: 0.42, y1: R.body, skin: "", cap: "vacuum", capOnly: true }, // the vacuum: drawn on the cut only
  { rIn: 0, rOut: R.outIn, y0: 0, y1: 0.12, skin: "steel", cap: "secSteel" }, // outer base
  { rIn: R.inOut, rOut: R.coat, y0: 0.42, y1: R.body, skin: "mirror", cap: "secMirror" }, // reflective coating
  { rIn: R.inIn, rOut: R.inOut, y0: 0.42, y1: R.body, skin: "steelIn", cap: "secSteel" }, // inner wall
  { rIn: 0, rOut: R.inOut, y0: 0.42, y1: 0.52, skin: "steelIn", cap: "secSteel" }, // inner base
  { rIn: R.inIn, rOut: R.out, y0: R.body, y1: R.neck, skin: "steel", cap: "secSteel" }, // neck weld: closes the vacuum
  { rIn: 0, rOut: R.inIn - 0.01, y0: 0.52, y1: R.tea, skin: "tea", cap: "teaCut" }, // tea
  { rIn: 0, rOut: R.inIn - 0.05, y0: 9.4, y1: 11.25, skin: "plug", cap: "plugCut" }, // stopper
  { rIn: R.lidIn, rOut: R.lid, y0: R.lid0, y1: R.lid1 - 0.2, skin: "paint", cap: "plugCut", inner: "plug" }, // cup lid wall
  { rIn: 0, rOut: R.lid, y0: R.lid1 - 0.2, y1: R.lid1, skin: "paint", cap: "plugCut" }, // cup lid top
];

const Termos: React.FC<{ w: number; t: number }> = ({ w, t }) => {
  const mats = useMemo(() => ({
    paint: phys("#c0503a", { rough: 0.42, cc: 0.5 }),
    steel: phys("#c9ccce", { rough: 0.32, metal: 0.9 }),
    steelIn: phys("#b9bcbe", { rough: 0.24, metal: 1 }),
    steelDark: phys("#7d8286", { rough: 0.4, metal: 0.85 }),
    secSteel: phys("#c6cbcf", { rough: 0.55 }),
    secMirror: phys("#fbfaf4", { rough: 0.3, emissive: "#fff6dc", ei: 0.35 }),
    vacuum: phys("#262b33", { rough: 0.9 }),
    mirror: phys("#f2f0ea", { rough: 0.06, metal: 1 }),
    tea: phys("#7a3a12", { rough: 0.12 }),
    teaCut: phys("#9b4c1c", { rough: 0.5 }),
    plug: phys("#2e3134", { rough: 0.7 }),
    plugCut: phys("#3d4145", { rough: 0.8 }),
    glow: new MeshBasicMaterial({ color: new Color(ACC).multiplyScalar(2.2), toneMapped: false, transparent: true, depthWrite: false }),
  }), []);
  const W = w * D;
  const p0 = CUT_DIR * D + W / 2, pl = 2 * Math.PI - W;
  const geos = useMemo(() => TERMOS_RINGS.map((g) => (g.capOnly ? [] : ringGeos(g, p0, pl))), [p0, pl]);
  useEffect(() => () => geos.forEach((list) => list.forEach((g) => g.dispose())), [geos]);
  // the cut line: a glowing seam runs down the front before the wedge peels away, then rides the two cut edges
  const line = Math.min(ease.out(remap(t, SEAM.a, SEAM.b)), 1 - remap(t, CUT.b + 0.05, CUT.b + 0.55));
  const edges = w > 0.01 ? [p0, p0 + pl] : [CUT_DIR * D];
  mats.glow.opacity = Math.max(line, 0);
  return (
    <group position={[TERMOS.x, 0, TERMOS.z]}>
      {TERMOS_RINGS.map((g, i) => (
        <group key={i}>
          {geos[i].map((geo, j) => <mesh key={j} geometry={geo} material={mats[(j === 3 && g.inner ? g.inner : g.skin) as keyof typeof mats]} castShadow receiveShadow />)}
          {w > 0.01 ? [p0, p0 + pl].map((phi, k) => (
            <group key={k} rotation={[0, phi, 0]}>
              <mesh geometry={PLANE} material={mats[g.cap as keyof typeof mats]} rotation={[0, Math.PI / 2, 0]}
                position={[0, (g.y0 + g.y1) / 2, (g.rIn + g.rOut) / 2]} scale={[g.rOut - g.rIn, g.y1 - g.y0, 1]} receiveShadow />
            </group>
          )) : null}
        </group>
      ))}
      {line > 0.01 ? edges.map((phi, k) => {
        const h = R.lid1 * (w > 0.01 ? 1 : ease.inOut(remap(t, SEAM.a, SEAM.b)));
        return (
          <group key={`e${k}`} rotation={[0, phi, 0]}>
            <mesh geometry={PLANE} material={mats.glow} layers={FX_LAYER} position={[0, R.lid1 - h / 2, R.lid + 0.03]} scale={[0.05, h, 1]} renderOrder={3} />
          </group>
        );
      }) : null}
    </group>
  );
};

const Mug: React.FC = () => {
  const g = useMemo(() => {
    const glaze = phys("#efe6d6", { rough: 0.28, cc: 0.8 });
    const band = phys("#3f7f86", { rough: 0.3, cc: 0.8 });
    const tea = phys("#5e2c0e", { rough: 0.08 });
    const rings: [Ring, typeof glaze][] = [
      [{ rIn: 1.86, rOut: 2.1, y0: 0, y1: 4.8, skin: "", cap: "" }, glaze],
      [{ rIn: 0, rOut: 1.86, y0: 0, y1: 0.3, skin: "", cap: "" }, glaze],
      [{ rIn: 2.1, rOut: 2.12, y0: 0.5, y1: 1.1, skin: "", cap: "" }, band],
      [{ rIn: 0, rOut: 1.85, y0: 0.3, y1: 4.15, skin: "", cap: "" }, tea],
    ];
    return { rings: rings.map(([r, m]) => ({ geos: ringGeos(r, 0, 2 * Math.PI), m })), handle: new TorusGeometry(1.05, 0.22, 20, 48, Math.PI), glaze };
  }, []);
  return (
    <group position={[MUG.x, 0, MUG.z]}>
      {g.rings.map((r, i) => r.geos.map((geo, j) => <mesh key={`${i}-${j}`} geometry={geo} material={r.m} castShadow receiveShadow />))}
      <mesh geometry={g.handle} material={g.glaze} position={[2.0, 2.5, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow />
    </group>
  );
};

/** Steam puffs (sprites on the FX layer), a pure function of time: `heat` 0…1 fades them as the drink cools. */
const Steam: React.FC<{ x: number; y: number; z: number; t: number; heat: number }> = ({ x, y, z, t, heat }) => {
  const tex = useMemo(() => steamTex(), []);
  const mats = useMemo(() => Array.from({ length: 9 }, () => new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })), [tex]);
  return (
    <>
      {mats.map((m, i) => {
        const u = (t / 2.6 + i / mats.length) % 1;
        m.opacity = Math.sin(Math.PI * u) * 0.34 * heat;
        const s = 1.1 + u * 3.2;
        return <sprite key={i} material={m} layers={FX_LAYER} position={[x + 0.45 * Math.sin(u * 4 + i * 1.7), y + u * 6, z + 0.3 * Math.cos(i)]} scale={[s, s * 1.3, 1]} visible={m.opacity > 0.003} />;
      })}
    </>
  );
};

const Kitchen: React.FC = () => {
  const g = useMemo(() => {
    const wood = phys("#ffffff", { map: woodTex(), rough: 0.55, cc: 0.25 });
    const tile = phys("#ffffff", { map: tileTex(), rough: 0.35, cc: 0.4 });
    const metal = phys("#b8b4ae", { rough: 0.28, metal: 1 });
    const black = phys("#232323", { rough: 0.6 });
    const sage = phys("#8ea68a", { rough: 0.4, cc: 0.4 });
    const board = phys("#c39a68", { rough: 0.6 });
    const kettle = new LatheGeometry([[0.01, 0], [2.6, 0], [2.9, 0.4], [3.0, 2.4], [2.6, 4.4], [1.3, 5.2], [0.9, 5.4], [0.01, 5.5]].map(([r, y]) => new Vector2(r, y)), 64);
    return { wood, tile, metal, black, sage, board, kettle, box: new BoxGeometry(1, 1, 1), cyl: new CylinderGeometry(1, 1, 1, 48), handle: new TorusGeometry(2.1, 0.22, 16, 40, Math.PI) };
  }, []);
  return (
    <>
      <mesh geometry={g.box} material={g.wood} position={[0, -1, 4]} scale={[80, 2, 36]} receiveShadow />
      <mesh geometry={g.box} material={g.tile} position={[0, 20, -14]} scale={[80, 40, 0.6]} receiveShadow />
      <mesh geometry={g.box} material={g.tile} position={[-30, 20, 12]} scale={[0.6, 40, 52]} receiveShadow />
      {/* kettle back left */}
      <group position={[-12.5, 0, -8.5]}>
        <mesh geometry={g.kettle} material={g.metal} castShadow receiveShadow />
        <mesh geometry={g.handle} material={g.black} position={[0, 5.2, 0]} rotation={[0, Math.PI / 2, 0]} castShadow />
        <mesh geometry={g.cyl} material={g.metal} position={[2.9, 3.4, 0]} rotation={[0, 0, -0.9]} scale={[0.35, 2.6, 0.35]} castShadow />
      </group>
      {/* canisters back right */}
      <mesh geometry={g.cyl} material={g.sage} position={[10.5, 3, -9.5]} scale={[2.2, 6, 2.2]} castShadow receiveShadow />
      <mesh geometry={g.cyl} material={g.metal} position={[10.5, 6.25, -9.5]} scale={[2.25, 0.5, 2.25]} castShadow />
      <mesh geometry={g.cyl} material={g.sage} position={[15.2, 2.2, -9.8]} scale={[1.8, 4.4, 1.8]} castShadow receiveShadow />
      <mesh geometry={g.cyl} material={g.metal} position={[15.2, 4.65, -9.8]} scale={[1.85, 0.5, 1.85]} castShadow />
      {/* cutting board leaning on the wall */}
      <mesh geometry={g.box} material={g.board} position={[-20, 7, -12.6]} rotation={[-0.12, 0.1, 0]} scale={[9, 14, 0.6]} castShadow receiveShadow />
    </>
  );
};

// ---- overlay helpers ----------------------------------------------------------------------------------------------
const win = (t: number, a: number, b: number, f = 0.25) => Math.min(ease.out(remap(t, a, a + f)), 1 - ease.in(remap(t, b - f, b)));
const Title: React.FC<{ text: string }> = ({ text }) => (
  <>{text.split(/(\*[^*]+\*)/).map((s, i) => (s.startsWith("*") ? <span key={i} style={{ color: ACC }}>{s.slice(1, -1)}</span> : <span key={i}>{s}</span>))}</>
);
const pill = (bg: string, fg: string): React.CSSProperties => ({
  display: "inline-flex", alignItems: "center", gap: 10, background: bg, color: fg, fontFamily: MONO, fontWeight: 700, fontSize: 21,
  letterSpacing: "0.1em", padding: "7px 14px", borderRadius: rad(8), whiteSpace: "nowrap",
});
const GREY_TAG = { ...pill(chip(0.6), "rgba(255,255,255,0.86)"), fontWeight: 500, fontSize: 19 } as React.CSSProperties;
/** Point on a cut face (cylindrical r, y at angle phi) of the termos, in world space. */
const onCut = (phi: number, r: number, y: number) => new Vector3(TERMOS.x + r * Math.sin(phi), y, TERMOS.z + r * Math.cos(phi));

// ---- what appears when: every label, pill and arrow on the anchor of the words that name it ---------------------------
const PILLS = [
  { text: "MUG", a: T.mug, p: new Vector3(MUG.x, 5.4, MUG.z) },
  { text: "TERMOS", a: T.termos + 0.2, p: new Vector3(TERMOS.x, 9.2, TERMOS.z + R.out + 0.3) },
];
const LAYER_LABELS = [
  { text: "DINDING LUAR", a: T.dua + 0.5, r: (R.out + R.outIn) / 2, y: 7.7 },
  { text: "DINDING DALAM", a: T.lapis + 0.1, r: (R.inOut + R.inIn) / 2, y: 5.6 },
  { text: "RUANG HAMPA", a: T.ruang, r: (R.outIn + R.coat) / 2, y: 6.9 },
  { text: "LAPISAN MENGKILAP", a: T.pantul + 0.3, r: (R.coat + R.inOut) / 2, y: 4.8 },
];
const HEAT_IN = { a: T.panas + 0.2, b: T.mentok - 0.1 }; // conduction runs to the inner wall while "merambat" is said…
const BLOCKED = T.mentok + 0.25; // …and stops at the vacuum on "di ruang hampa"
const SHINE = { a: T.pantul + 0.2, b: T.kilap - 0.1 }; // radiation goes out on "pancarannya", bounces on "lapisan mengkilap"

// ---- sound: every cue from a time the picture already uses ----------------------------------------------------------
const SOUND_CUES: SoundCue[] = [
  ...cameraWhooshes(RIG, ULIK_SECONDS),
  ...PILLS.map((p): SoundCue => ({ t: p.a, kind: "pop" })), // object pills
  { t: LAPSE.a, kind: "slide" }, // the number cards
  ...Array.from({ length: 12 }, (_, i): SoundCue => ({ t: LAPSE.a + 0.05 + (i * (LAPSE.b - LAPSE.a)) / 12, kind: "tick", g: -5 - (i % 2) * 3 })), // DIPERCEPAT clock
  { t: SEAM.a, kind: "blade", dur: 0.2 }, { t: CUT.a + 0.4, kind: "whoosh-fast", g: -2 }, // seam, peel
  ...LAYER_LABELS.map((l): SoundCue => ({ t: l.a, kind: "pop", g: -2 })), // layer labels
  { t: HEAT_IN.b, kind: "whoosh", g: -8 }, { t: BLOCKED, kind: "click" }, { t: SHINE.b, kind: "sparkle", g: -4 }, // heat stops, the shine reflects
  { t: SUMMARY_AT, kind: "thump" }, ...[0, 1, 2].map((i): SoundCue => ({ t: SUMMARY_AT + 0.25 + i * 0.35, kind: "click", g: -2 })),
];
const SOUND = {
  duration: ULIK_SECONDS, place: "dapur" as const, cues: SOUND_CUES,
  music: [{ t: 0, mood: "hangat" as const }, { t: T.enam - 0.2, mood: "penasaran" as const }, { t: T.kok - 0.1, mood: "kagum" as const }, { t: SUMMARY_AT, mood: "hangat" as const }],
};

/** Word captions from `S.caps()`: the chunk on a dark chip, each word lit from its own time, the spoken one marked in the ciri's style. */
const Captions: React.FC<{ t: number; wide: boolean }> = ({ t, wide }) => {
  const cap = [...CAPS].reverse().find((c) => t >= c.a - 0.05 && t < c.b + 0.15) as (Cap & { at?: number[] }) | undefined;
  if (!cap) return null;
  const words = cap.text.split(" ");
  return (
    <div style={{ position: "absolute", left: 90, right: 160, top: wide ? 860 : 1330, display: "flex", justifyContent: "center", opacity: win(t, cap.a - 0.05, cap.b + 0.15, 0.08) }}>
      <div style={{ background: chip(0.8), borderRadius: rad(16), padding: "10px 18px", fontWeight: 700, fontSize: 52, lineHeight: 1.3, textAlign: "center", maxWidth: "100%" }}>
        {words.map((wd, i) => {
          const s = cap.at?.[i] ?? cap.a + ((cap.b - cap.a) * i) / words.length;
          const on = t >= s && t < (cap.at?.[i + 1] ?? cap.b + 0.15);
          const mark: React.CSSProperties = !on ? { color: t >= s ? "#fff" : "rgba(255,255,255,0.5)" }
            : SPOKEN === "blok" ? { background: ACC, color: DARK, borderRadius: rad(9) }
            : SPOKEN === "garis" ? { color: ACC, boxShadow: `inset 0 -5px 0 ${ACC}` }
            : { color: ACC, transform: "translateY(-5px)", textShadow: `0 5px 0 ${rgba(TONE, 0.9, 0.6)}` };
          return <span key={i} style={{ display: "inline-block", whiteSpace: "nowrap", padding: "0 7px", ...mark }}>{wd}</span>;
        })}
      </div>
    </div>
  );
};

export const Ulik: React.FC = () => {
  useSoundPlan(SOUND);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const [handle] = useState(() => delayRender("ulik fonts"));
  useEffect(() => { loadFonts().then(() => continueRender(handle), () => continueRender(handle)); }, [handle]);

  const shot0 = shotAt(RIG, t, { aperture: 0.00055, maxBlur: 0.004, exposure: 1.02 });
  const shot = width > height ? { ...shot0, fov: wideFov(shot0.fov) } : shot0;
  const w = cutAt(t);
  const pEnd = (CUT_DIR - w / 2) * D; // the cut face on the left of frame (faces the camera most)
  const mugHeat = 1 - ease.inOut(remap(t, LAPSE.a + 0.2, LAPSE.b - 0.2));
  const clock = remap(t, LAPSE.a, LAPSE.b) * 6; // six hours, shown while the sentence is read
  const sum = ease.out(remap(t, SUMMARY_AT, SUMMARY_AT + 0.35));

  return (
    <Stage3D
      background="#2a2119"
      overlay={(_k, Lay) => {
        const proj = projector(shot, Lay.w, Lay.h);
        const P = (v: Vector3) => proj(v);
        const beat = [...BEATS].reverse().find((b) => t >= b.a) ?? BEATS[0];
        const bt = t - beat.a;
        const head = 1 - sum;
        const labelsOut = 1 - ease.in(remap(t, SUMMARY_AT - 0.3, SUMMARY_AT));
        // layer labels: left column, leader to the cut face
        const layers = LAYER_LABELS.map((l) => ({ ...l, py: P(onCut(pEnd, l.r, l.y))[1] }));
        // heat arrows drawn on the cut face
        const arrow = (k: number, from: Vector3, to: Vector3) => {
          const [x0, y0] = P(from), [x1, y1] = P(to);
          return { x0, y0, x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, ang: Math.atan2(y1 - y0, x1 - x0) };
        };
        const a1 = ease.out(remap(t, HEAT_IN.a, HEAT_IN.b)), a1b = ease.out(remap(t, HEAT_IN.b, HEAT_IN.b + 0.3)), x1 = win(t, BLOCKED, SUMMARY_AT - 0.2, 0.18);
        const a2 = ease.out(remap(t, SHINE.a, SHINE.b)), a2b = ease.out(remap(t, SHINE.b, SHINE.b + 0.6));
        const lapse = win(t, LAPSE.a - 0.1, T.kok - 0.1), inside = win(t, T.dua, ULIK_SECONDS + 1);
        const heatOut = labelsOut;
        return (
          <div style={{ position: "absolute", inset: 0, fontFamily: SANS, color: "#fff" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 640, background: "linear-gradient(rgba(16,11,6,0.72), rgba(16,11,6,0.35) 55%, rgba(16,11,6,0))" }} />
            {/* header: mono kicker + title with one yellow keyword, re-set on every beat */}
            <div style={{ position: "absolute", left: 64, top: Lay.wide ? 50 : 250, width: Lay.wide ? 1100 : 860, opacity: head }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: "0.14em", color: "rgba(255,255,255,0.74)", opacity: ease.out(remap(bt, 0, 0.2)) }}>{beat.kicker}</div>
              <div style={{ fontWeight: 800, fontSize: 64, lineHeight: 1.1, marginTop: 10, letterSpacing: "-0.01em", opacity: ease.out(remap(bt, 0, 0.22)), transform: `translateY(${(1 - ease.type(remap(bt, 0, 0.3))) * 22}px)`, textShadow: "0 2px 18px rgba(0,0,0,0.35)" }}>
                <Title text={beat.title} />
              </div>
            </div>
            {/* tags: ILUSTRASI, speed + clock, source */}
            <div style={{ position: "absolute", left: 64, top: Lay.wide ? 230 : 470, display: "flex", gap: 10, flexWrap: "wrap", width: 860, opacity: head }}>
              {lapse > 0.01 ? <div style={{ ...pill(FAST, "#fff"), opacity: lapse }}>DIPERCEPAT <span style={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{`${String(Math.floor(clock)).padStart(2, "0")}:${String(Math.floor((clock % 1) * 60)).padStart(2, "0")} JAM`}</span></div> : null}
              {Math.max(lapse, inside) > 0.01 ? <div style={{ ...pill(ACC, DARK), opacity: Math.max(lapse, inside) }}>ILUSTRASI</div> : null}
              {win(t, LAPSE.a + 0.1, T.kok - 0.1) > 0.01 ? <div style={{ ...GREY_TAG, opacity: win(t, LAPSE.a + 0.1, T.kok - 0.1) }}>angka contoh · tiap merek beda</div> : null}
              {win(t, T.dua + 0.2, SUMMARY_AT) > 0.01 ? <div style={{ ...GREY_TAG, opacity: win(t, T.dua + 0.2, SUMMARY_AT) }}>tebal dinding diperbesar</div> : null}
            </div>
            {/* object pills (hook) */}
            {PILLS.map((l) => {
              const o = win(t, l.a, T.enam - 0.1);
              if (o <= 0.01) return null;
              const [x, y] = P(l.p);
              return <div key={l.text} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${0.9 + 0.1 * o})`, opacity: o, ...pill(ACC, DARK) }}>{l.text}</div>;
            })}
            {/* number cards: the comparison, counting while the clock runs */}
            {[{ id: "MUG", to: 30, p: new Vector3(MUG.x, 6.0, MUG.z) }, { id: "TERMOS", to: 75, p: new Vector3(TERMOS.x, 6.0, TERMOS.z + 2) }].map((c) => {
              const o = win(t, LAPSE.a, T.kok);
              if (o <= 0.01) return null;
              const v = Math.round(90 + (c.to - 90) * ease.inOut(remap(t, LAPSE.a + 0.2, LAPSE.b)));
              const [x, y] = P(c.p);
              return (
                <div key={c.id} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)", opacity: o, background: CARD, borderRadius: rad(16), padding: "12px 22px 14px", textAlign: "center", minWidth: 210 }}>
                  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: "0.12em", color: ACC }}>{c.id}</div>
                  <div style={{ fontWeight: 800, fontSize: 70, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>{v}<span style={{ fontSize: 40, fontWeight: 700 }}> °C</span></div>
                  <div style={{ fontFamily: MONO, fontSize: 19, color: "rgba(255,255,255,0.62)" }}>awal 90 °C</div>
                </div>
              );
            })}
            {/* leaders + heat arrows (SVG) */}
            <svg width={Lay.w} height={Lay.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <defs>
                <filter id="glow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              </defs>
              {layers.map((l) => {
                const o = win(t, l.a, SUMMARY_AT + 1, 0.3) * labelsOut;
                if (o <= 0.01 || w < 1) return null;
                const [ax, ay] = P(onCut(pEnd, l.r, l.y));
                const px = 70 + l.text.length * 13.2 + 34;
                const k = ease.out(remap(t, l.a, l.a + 0.35));
                return (
                  <g key={l.text} opacity={o}>
                    <polyline points={`${px},${l.py} ${px + (ax - px) * 0.35 * k},${l.py} ${px + (ax - px) * k},${l.py + (ay - l.py) * k}`} fill="none" stroke="#fff" strokeWidth={3} style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }} />
                    <circle cx={ax} cy={ay} r={9 * k} fill={ACC} stroke="#fff" strokeWidth={3} />
                  </g>
                );
              })}
              {(() => {
                if (heatOut <= 0.01 || a1 <= 0) return null;
                const A = arrow(a1, onCut(pEnd, 0.25, 6.25), onCut(pEnd, R.inIn, 6.25));
                const B = arrow(a1b, onCut(pEnd, R.inIn, 6.25), onCut(pEnd, R.coat - 0.01, 6.25));
                const xc = P(onCut(pEnd, (R.outIn + R.coat) / 2, 6.25));
                const head = (x: number, y: number, ang: number, s = 20) => `${x},${y} ${x - s * Math.cos(ang - 0.45)},${y - s * Math.sin(ang - 0.45)} ${x - s * Math.cos(ang + 0.45)},${y - s * Math.sin(ang + 0.45)}`;
                const R2 = arrow(a2, onCut(pEnd, 0.2, 4.6), onCut(pEnd, (R.coat + R.inOut) / 2, 5.15));
                const R2b = arrow(a2b, onCut(pEnd, (R.coat + R.inOut) / 2, 5.15), onCut(pEnd, 0.3, 5.75));
                const wave = (q: typeof R2) => {
                  const n = 28, pts: string[] = [];
                  const dx = q.x - q.x0, dy = q.y - q.y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
                  for (let i = 0; i <= n; i++) { const s = i / n, a = Math.sin(s * len / 11) * 7; pts.push(`${q.x0 + dx * s + nx * a},${q.y0 + dy * s + ny * a}`); }
                  return pts.join(" ");
                };
                return (
                  <g opacity={heatOut} filter="url(#glow)">
                    <line x1={A.x0} y1={A.y0} x2={A.x} y2={A.y} stroke={HEAT} strokeWidth={9} strokeLinecap="round" />
                    {a1 > 0.05 && a1b < 0.05 ? <polygon points={head(A.x, A.y, A.ang, 26)} fill={HEAT} /> : null}
                    {a1b > 0.02 ? <><line x1={B.x0} y1={B.y0} x2={B.x} y2={B.y} stroke={HEAT} strokeWidth={9} strokeLinecap="round" /><polygon points={head(B.x, B.y, B.ang, 26)} fill={HEAT} /></> : null}
                    {x1 > 0.01 ? (
                      <g opacity={x1} transform={`translate(${xc[0]},${xc[1]}) scale(${0.7 + 0.3 * x1})`}>
                        <circle r={22} fill="#fff" />
                        <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" stroke="#d23a2a" strokeWidth={6} strokeLinecap="round" />
                      </g>
                    ) : null}
                    {a2 > 0.01 ? <><polyline points={wave(R2)} fill="none" stroke={HEAT} strokeWidth={7} strokeLinecap="round" /><polygon points={head(R2.x, R2.y, R2.ang, 22)} fill={HEAT} /></> : null}
                    {a2b > 0.02 ? <><polyline points={wave(R2b)} fill="none" stroke="#FFB13B" strokeWidth={7} strokeLinecap="round" /><polygon points={head(R2b.x, R2b.y, R2b.ang, 22)} fill="#FFB13B" /></> : null}
                  </g>
                );
              })()}
            </svg>
            {layers.map((l) => {
              const o = win(t, l.a, SUMMARY_AT + 1, 0.3) * labelsOut;
              if (o <= 0.01 || w < 1) return null;
              return <div key={l.text} style={{ position: "absolute", left: 70, top: l.py, transform: `translateY(-50%) translateX(${(1 - ease.out(remap(t, l.a, l.a + 0.3))) * -20}px)`, opacity: o, ...pill(ACC, DARK) }}>{l.text}</div>;
            })}
            {x1 > 0.01 && labelsOut > 0.01 ? (() => {
              const [x, y] = P(onCut(pEnd, (R.outIn + R.coat) / 2, 6.25));
              return <div style={{ position: "absolute", left: x + 34, top: y, transform: "translateY(-50%)", opacity: x1 * labelsOut, ...pill("#fff", "#b8301f") }}>NGGAK LEWAT</div>;
            })() : null}
            {/* summary card */}
            {sum > 0.01 ? (
              <div style={{ position: "absolute", left: 56, right: 150, top: Lay.wide ? 60 : 250, opacity: sum, transform: `translateY(${(1 - sum) * 24}px)`, background: CARD, borderRadius: rad(20), padding: "26px 30px 24px" }}>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", color: ACC }}>TERMOS: KENAPA TAHAN PANAS</div>
                {[["Dua dinding", "teh nggak langsung nyentuh luar"], ["Ruang hampa", "panas nggak bisa merambat"], ["Lapisan mengkilap", "pancaran panas dipantul balik"]].map(([b, s], i) => {
                  const o = ease.out(remap(t, SUMMARY_AT + 0.25 + i * 0.35, SUMMARY_AT + 0.55 + i * 0.35));
                  return (
                    <div key={b} style={{ display: "flex", gap: 14, marginTop: 16, fontSize: 34, lineHeight: 1.22, opacity: o }}>
                      <div style={{ width: 30, height: 30, borderRadius: rad(7), background: ACC, color: DARK, fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 5, flex: "none" }}>✓</div>
                      <div><b style={{ fontWeight: 800 }}>{b}:</b> <span style={{ fontWeight: 500 }}>{s}</span></div>
                    </div>
                  );
                })}
                <div style={{ fontFamily: MONO, fontSize: 17, color: "rgba(255,255,255,0.55)", marginTop: 20 }}>Termos hampa: James Dewar, 1892 · gambar ilustrasi</div>
              </div>
            ) : null}
            <Captions t={t} wide={Lay.wide} />
          </div>
        );
      }}
    >
      <Studio look={LOOK} plinth={false} shadow={{ left: -20, right: 20, top: 22, bottom: -14, near: 4, far: 80 }} shadowMap={2048} />
      <directionalLight position={[24, 12, -8]} intensity={0.7} color="#ffd2a3" />
      <directionalLight position={[-26, 10, 14]} intensity={0.45} color="#ffb070" />
      <Kitchen />
      <Solid id="termos" kind="prop"><Termos w={w} t={t} /></Solid>
      <Solid id="mug" kind="prop"><Mug /></Solid>
      <Steam x={MUG.x} y={4.4} z={MUG.z} t={t} heat={mugHeat} />
      <CameraRig shot={shot} near={0.5} far={400} />
      <Post shot={shot} frame={frame} aoRadius={0.35} hd={{ split: { shadow: [-0.004, 0.0, 0.012], highlight: [0.02, 0.008, -0.014] }, contrast: 0.3, rim: { color: "#ffd9b3", intensity: 0.9 } }} />
    </Stage3D>
  );
};
