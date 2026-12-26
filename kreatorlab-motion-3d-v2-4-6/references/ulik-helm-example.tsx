// Second pilot film of ULIK (Kreatorlab Motion 3D, style 23 — references/ulik.md): "Helm kok ada busa tebalnya?"
// (60,6 s, 1080×1920 @ 60, ElevenLabs VO, QA gate PASS, no planned cuts). Where references/ulik-example.tsx (termos) shows
// the basics on a cylinder, this one shows what most buyer topics need: a DOME cut open (layers between concentric arcs,
// ShapeGeometry caps) with a FACE OPENING (pieces intersected with the cut window, rubber-trim caps); a comparison rig
// that ARRIVES mid-take (drop tower: base, anvil and rails grow from the floor, a test headform on a carriage comes
// down, crown-first drops with a hard vs. soft impact, GERAK LAMBAT, meters without invented numbers); a DRESSED SET
// (muted tile wainscot, cap and skirting, window with curtains and sill, wall props beside the subject); a damage zone
// on the section; an SVG chart card; one sourced number card; a sound plan (cues from the picture's own times, camera whooshes, mood changes, two impacts
// that may use the buyer's ElevenLabs effects); and THE SCRIPT CLOCK on a recorded voice: the script is one string,
// `voice(SCRIPT, words)` aligns it to the recording's word times, `T` names every beat, and every rig key, event, label,
// card, tag and sound cue is written from `T` — re-record or edit a sentence and the film moves with it; captions come
// from `S.caps()` and keep the script's words. Copy its STRUCTURE into src/scenes/<name>/ of a --kit=ulik project —
// never its subject, numbers, set, script or timings: the buyer's script decides the beats. Register <Name>Preview,
// <Name>Final and <Name>FinalHD in src/Root.tsx with durationInFrames={Math.round(HELM_SECONDS * fps)}.

// ULIK film: "Helm kok ada busa tebalnya?" — built on the core following references/ulik.md (pilot structure from
// references/ulik-example.tsx: one camera rig, header beats, word captions, a cutaway of a body of revolution with flat
// cap materials, labels at their anchor height, number cards, a summary card). 1 unit = 2 cm; bench seat top at y = 0.

import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BoxGeometry, type BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, LatheGeometry, MeshBasicMaterial,
  MeshPhysicalMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3,
} from "three";
import { shotAt } from "../../core/camera/director.ts";
import { ease, remap } from "../../core/motion/easing.ts";
import { keys } from "../../core/motion/track.ts";
import { CameraRig, FX_LAYER, Post } from "../../core/render/Post.tsx";
import { NEUTRAL_LOOK, Studio, type StudioLook } from "../../core/studio/Studio.tsx";
import { Stage3D } from "../../core/film/Stage3D.tsx";
import { wideFov } from "../../core/film/frame.ts";
import { voice, type Cap, type Word } from "../../core/film/naskah.ts";
import { KARTU, TEKS, TERANG, ciri, rgba } from "../../core/film/ciri.ts";
import { projector } from "../../core/type/project.ts";
import { Solid } from "../../core/qa/scene-qa.tsx";
import { cameraWhooshes, useSoundPlan, type SoundCue } from "../../core/sound/plan.ts";

// ---- type ---------------------------------------------------------------------------------------------------------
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

// ---- the script is the clock ----------------------------------------------------------------------------------------
// The narration exactly as it was written for the voice.
const SCRIPT = `Helm kok ada busa tebalnya? Bukannya yang penting cangkangnya keras? Padahal busa itu yang paling kerja
waktu kamu jatuh. Coba kita jatuhin dua helm. Satu cuma cangkang, satu lengkap. Yang cuma cangkang, kepalanya berhenti
mendadak. Guncangannya gede banget. Yang lengkap, guncangannya jauh lebih kecil. Kok bisa? Kita belah. Paling luar ada
cangkang keras. Tugasnya nahan benda tajam dan nyebarin benturan ke area yang lebih luas. Di bawahnya ada busa tebal
yang keras, mirip gabus. Ini bukan busa empuk. Waktu benturan, busa keras ini penyok pelan-pelan. Kepala kamu jadi
ngerem lebih lama, nggak berhenti sekaligus. Yang empuk di paling dalam cuma busa nyaman, biar pas dan nggak gatal.
Standar uji helm Eropa membatasi guncangan di kepala maksimal 275 kali gravitasi. Nah, busa yang udah penyok nggak bisa
balik lagi. Jadi helm yang pernah kebentur keras, walau cangkangnya mulus, sebaiknya diganti. Cangkang itu tamengnya.
Busa itu remnya. Helm kamu terakhir ganti kapan?`;

// The recording's word times. A film of your own imports them from the file `npm run vo -- public/audio/vo.mp3` writes:
//   import vo from "../../../public/audio/vo.timing.json";   const S = voice(SCRIPT, vo.words, { duration: vo.duration });
// This pilot's recording (ElevenLabs, 59,3 s) is not shipped, so its word times are rebuilt here from the phrase times
// the film was cut to: [start, end, phrase], each phrase's words spread between its start and end.
const VO_PHRASES: [number, number, string][] = [
  [0.09, 0.72, "Helm kok ada"], [0.73, 1.7, "busa tebalnya?"], [1.8, 2.64, "Bukannya yang penting"], [2.66, 3.75, "cangkangnya keras?"],
  [4.04, 4.53, "Padahal busa itu"], [4.54, 5.5, "yang paling kerja"], [5.53, 6.85, "waktu kamu jatuh."],
  [7.08, 7.6, "Coba kita jatuhin"], [7.62, 8.5, "dua helm."], [8.62, 9.4, "Satu cuma cangkang,"], [9.47, 10.6, "satu lengkap."],
  [10.8, 11.48, "Yang cuma cangkang,"], [11.51, 13.25, "kepalanya berhenti mendadak."], [13.4, 14.6, "Guncangannya gede banget."],
  [14.82, 15.26, "Yang lengkap,"], [15.28, 17.2, "guncangannya jauh lebih kecil."],
  [17.46, 18.3, "Kok bisa?"], [18.36, 19.1, "Kita belah."],
  [19.2, 19.7, "Paling luar ada"], [19.73, 20.95, "cangkang keras."], [21.06, 22.15, "Tugasnya nahan benda tajam"],
  [22.17, 23.33, "dan nyebarin benturan"], [23.36, 24.8, "ke area yang lebih luas."],
  [24.92, 25.75, "Di bawahnya ada"], [25.78, 27.05, "busa tebal yang keras,"], [27.08, 28.2, "mirip gabus."], [28.32, 29.5, "Ini bukan busa empuk."],
  [29.73, 30.55, "Waktu benturan,"], [30.57, 31.22, "busa keras ini"], [31.24, 32.6, "penyok pelan-pelan."],
  [32.72, 33.28, "Kepala kamu jadi"], [33.3, 34.3, "ngerem lebih lama,"], [34.32, 35.9, "nggak berhenti sekaligus."],
  [36.1, 37.15, "Yang empuk di paling dalam"], [37.17, 38.2, "cuma busa nyaman,"], [38.22, 39.9, "biar pas dan nggak gatal."],
  [40.22, 41.29, "Standar uji helm Eropa"], [41.31, 43.27, "membatasi guncangan di kepala"], [43.29, 44.57, "maksimal 275"], [44.59, 46.0, "kali gravitasi."],
  [46.26, 47.53, "Nah, busa yang udah penyok"], [47.55, 49.0, "nggak bisa balik lagi."], [49.18, 49.96, "Jadi helm yang pernah"],
  [49.98, 50.86, "kebentur keras,"], [50.88, 52.24, "walau cangkangnya mulus,"], [52.26, 53.5, "sebaiknya diganti."],
  [53.62, 55.5, "Cangkang itu tamengnya."], [55.63, 57.3, "Busa itu remnya."], [57.66, 59.4, "Helm kamu terakhir ganti kapan?"],
];
export const HELM_WORDS: Word[] = VO_PHRASES.flatMap(([a, b, text]) => {
  const ws = text.split(" "), total = ws.reduce((n, x) => n + x.length + 1, 0);
  let done = 0;
  return ws.map((w) => { const t = a + ((b - a) * done) / total; done += w.length + 1; return { t: Math.round(t * 1000) / 1000, w }; });
});
export const HELM_VO_SECONDS = 59.3;

const S = voice(SCRIPT, HELM_WORDS, { duration: HELM_VO_SECONDS }); // no recording yet: voice(SCRIPT, null)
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
/** One name per beat of the script: a phrase must be in the script exactly (the first place it occurs). */
const T = {
  keras: S.at("cangkangnya keras"), padahal: S.at("Padahal"), jatuh: S.at("waktu kamu jatuh"), bukan: S.at("Bukannya"), // hook
  coba: S.at("Coba kita jatuhin"), satu: S.at("Satu cuma cangkang"), lengkap: S.at("satu lengkap"), // the test rig arrives
  polos: S.at("Yang cuma cangkang"), henti: S.at("kepalanya berhenti"), utuh: S.at("Yang lengkap"), // the two drops
  kok: S.at("Kok bisa"), belah: S.at("Kita belah"), // the opening line
  luar: S.at("Paling luar"), cangkang: S.at("cangkang keras"), tajam: S.at("Tugasnya"), sebar: S.at("nyebarin benturan"), // layer 1
  bawah: S.at("Di bawahnya"), eps: S.at("busa tebal yang keras"), bukanEmpuk: S.at("Ini bukan busa empuk"), // layer 2
  bentur: S.at("Waktu benturan"), busaIni: S.at("busa keras ini"), penyok: S.at("penyok pelan-pelan"), rem: S.at("Kepala kamu"), // mechanism
  empuk: S.at("Yang empuk"), nyaman: S.at("busa nyaman"), pas: S.at("biar pas"), // layer 3
  standar: S.at("Standar uji"), // the sourced number
  nah: S.at("Nah"), udah: S.at("udah penyok"), mulus: S.at("cangkangnya mulus"), // the advice
  sum: S.at("Cangkang itu tamengnya"), // verdict
};
export const HELM_SECONDS = Math.round((S.end + 1.0) * 10) / 10;
const SUMMARY_AT = T.sum - 0.1;
const TEST = { in: T.coba + 0.4, out: T.kok - 0.55 }; // the drop rig arrives on "Coba kita jatuhin" and leaves before "Kok bisa?"
const SLOWMO = T.polos - 0.6; // GERAK LAMBAT from just before the first drop is described
const DROP = 0.8; // seconds a headform takes to come down
const SEAM = T.belah - 0.1; // the light seam runs down on "Kita belah"…
const CUT = { a: T.belah + 0.15, b: T.belah + 0.95 }; // …then the wedge peels away

// ---- header beats: one per sentence group, each on its anchor ---------------------------------------------------------
type Beat = { a: number; kicker: string; title: string };
const BEATS: Beat[] = [
  { a: 0, kicker: "TERAS · HELM HARIAN", title: "Helm kok ada *busa tebalnya*?" },
  { a: T.padahal, kicker: "WAKTU KAMU JATUH", title: "Padahal *busa* yang paling kerja" },
  { a: T.coba - 0.1, kicker: "UJI JATUH · DUA HELM", title: "Cangkang doang vs *lengkap*" },
  { a: T.kok - 0.05, kicker: "HELM · DIBELAH", title: "Kok bisa? *Kita belah*." },
  { a: T.luar, kicker: "LAPIS 1 · PALING LUAR", title: "Cangkang: *nahan & nyebarin*" },
  { a: T.bawah, kicker: "LAPIS 2 · DI BAWAHNYA", title: "Busa keras, *mirip gabus*" },
  { a: T.bentur, kicker: "WAKTU BENTURAN", title: "Busanya *penyok pelan-pelan*" },
  { a: T.empuk - 0.1, kicker: "LAPIS 3 · PALING DALAM", title: "Cuma *busa nyaman*" },
  { a: T.standar, kicker: "STANDAR UJI HELM EROPA", title: "Guncangan kepala *dibatasi*" },
  { a: T.nah - 0.05, kicker: "SETELAH KEBENTUR KERAS", title: "Busa penyok *nggak balik lagi*" },
];

// ---- helmet (half-face, the face opening and the visor at the front = +z) --------------------------------------------
// Each layer = a cap over the head (θ 0…FACE_T, all round) + a band down to the ears (θ FACE_T…bottom) that leaves the
// face open (front ±FRONT). The cutaway removes a wedge on the left side; every piece is intersected with that window.
const D = Math.PI / 180;
const H = { rOut: 7.0, rShellIn: 6.72, rEps: 5.2, rComfort: 4.7, ox: 0.88 };
const FACE_T = 64, FRONT = 55, CUT_DIR = -125;
const HELM = { x: -2, z: 0, yaw: 28 };
type Layer = { rIn: number; rOut: number; bottom: number; skin: string; cap: string };
const LAYERS: Layer[] = [
  { rIn: H.rShellIn, rOut: H.rOut, bottom: 104, skin: "paint", cap: "secShell" },
  { rIn: H.rEps, rOut: H.rShellIn, bottom: 102, skin: "eps", cap: "secEps" },
  { rIn: H.rComfort, rOut: H.rEps, bottom: 99, skin: "comfort", cap: "secComfort" },
];
const RIM_Y = H.rOut * Math.cos(104 * D);
const Y_OFF = -RIM_Y + 0.15; // the helmet rests on its rim on the bench
const arc = (r: number, a: number, b: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => { const t = (a + ((b - a) * i) / n) * D; return new Vector2(Math.max(r * Math.sin(t), 1e-4), r * Math.cos(t)); });
/** [a, a+len] (degrees, absolute) ∩ the open window [p0, p0+L]; ends flagged when they are the cutaway's edges. */
const inter = (p0: number, L: number, a: number, len: number) => {
  const out: { s: number; e: number; cutS: boolean; cutE: boolean }[] = [];
  const r = (((a - p0) % 360) + 360) % 360;
  for (const st of [r - 360, r]) {
    const s0 = Math.max(st, 0), e0 = Math.min(st + len, L);
    if (e0 - s0 > 0.01) out.push({ s: p0 + s0, e: p0 + e0, cutS: s0 < 0.01, cutE: e0 > L - 0.01 });
  }
  return out;
};
type Piece = { geos: BufferGeometry[]; caps: { phi: number; mat: string; t0: number; t1: number }[]; skin: string; li: number };
const layerPieces = (l: Layer, li: number, W: number): Piece[] => {
  const p0 = CUT_DIR + W / 2, L = 360 - W, cut = W > 0.01;
  const lathe = (pts: Vector2[], s: number, e: number) => new LatheGeometry(pts, Math.max(8, Math.round((e - s) / 2.4)), s * D, (e - s) * D);
  const rim = (t: number) => [new Vector2(l.rIn * Math.sin(t * D), l.rIn * Math.cos(t * D)), new Vector2(l.rOut * Math.sin(t * D), l.rOut * Math.cos(t * D))];
  const pieces: Piece[] = [];
  // cap over the head
  for (const iv of inter(p0, L, CUT_DIR + W / 2, L)) {
    const caps = cut ? [{ phi: iv.s, mat: l.cap, t0: 0, t1: FACE_T }, { phi: iv.e, mat: l.cap, t0: 0, t1: FACE_T }] : [];
    pieces.push({ geos: [lathe(arc(l.rOut, FACE_T, 0, 40), iv.s, iv.e), lathe(arc(l.rIn, 0, FACE_T, 40), iv.s, iv.e)], caps, skin: l.skin, li });
  }
  // forehead edge of the cap (only where the face is open)
  for (const iv of inter(p0, L, -FRONT, 2 * FRONT)) pieces.push({ geos: [lathe(rim(FACE_T), iv.s, iv.e)], caps: [], skin: "trim", li });
  // band down to the ears, open at the face
  for (const iv of inter(p0, L, FRONT, 360 - 2 * FRONT)) {
    const caps = [
      ...(iv.cutS ? (cut ? [{ phi: iv.s, mat: l.cap }] : []) : [{ phi: iv.s, mat: "trim" }]),
      ...(iv.cutE ? (cut ? [{ phi: iv.e, mat: l.cap }] : []) : [{ phi: iv.e, mat: "trim" }]),
    ].map((c) => ({ ...c, t0: FACE_T, t1: l.bottom }));
    pieces.push({ geos: [lathe(arc(l.rOut, l.bottom, FACE_T, 24), iv.s, iv.e), lathe(arc(l.rIn, FACE_T, l.bottom, 24), iv.s, iv.e), lathe(rim(l.bottom), iv.s, iv.e)], caps, skin: l.skin, li });
  }
  return pieces;
};
/** A layer's section between θ t0…t1 in a meridian plane (x = radial, y = up). */
const capShape = (l: Layer, t0: number, t1: number) => {
  const s = new Shape();
  const o = arc(l.rOut, t0, t1, 30), i = arc(l.rIn, t1, t0, 30);
  s.moveTo(o[0].x, o[0].y);
  for (const p of [...o.slice(1), ...i]) s.lineTo(p.x, p.y);
  return new ShapeGeometry(s, 1);
};
/** World point on the helmet: radius r, polar θ, azimuth φ (degrees, helmet frame). */
const helmPoint = (r: number, t: number, phi: number) => {
  const lx = r * Math.sin(t * D) * Math.sin(phi * D) * H.ox, ly = r * Math.cos(t * D) + Y_OFF, lz = r * Math.sin(t * D) * Math.cos(phi * D);
  const y = HELM.yaw * D;
  return new Vector3(HELM.x + lx * Math.cos(y) + lz * Math.sin(y), ly, HELM.z - lx * Math.sin(y) + lz * Math.cos(y));
};

const phys = (color: string, o: Partial<{ rough: number; metal: number; cc: number; map: CanvasTexture; emissive: string; ei: number; opacity: number }> = {}) =>
  new MeshPhysicalMaterial({
    color: new Color(color), roughness: o.rough ?? 0.6, metalness: o.metal ?? 0, clearcoat: o.cc ?? 0, clearcoatRoughness: 0.12,
    map: o.map ?? null, side: DoubleSide, emissive: new Color(o.emissive ?? "#000000"), emissiveIntensity: o.ei ?? 0,
    transparent: o.opacity !== undefined, opacity: o.opacity ?? 1, depthWrite: o.opacity === undefined,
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
const beadTex = () => canvasTex(256, 256, (g) => { // EPS: fused black beads
  const r = rnd(11);
  g.fillStyle = "#2a2c2f"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 520; i++) { const x = r() * 256, y = r() * 256, s = 5 + r() * 6; g.fillStyle = `rgba(${70 + r() * 30},${72 + r() * 30},${76 + r() * 30},0.55)`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
}, [4, 4]);
const fabricTex = () => canvasTex(128, 128, (g) => {
  g.fillStyle = "#8f959c"; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) { g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(0, y, 128, 2); }
  for (let x = 0; x < 128; x += 16) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x, 0, 1, 128); }
}, [6, 6]);
const tileTex = () => canvasTex(512, 512, (g) => { // terracotta floor tiles
  const r = rnd(5);
  g.fillStyle = "#6e3b26"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const v = r() * 18; g.fillStyle = `rgb(${176 - v},${92 - v * 0.6},${62 - v * 0.4})`; g.fillRect(x * 256 + 4, y * 256 + 4, 248, 248); }
}, [8, 8]);
const plasterTex = () => canvasTex(512, 512, (g) => {
  const r = rnd(9);
  g.fillStyle = "#a9b9a2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "40,50,40"},${0.03 + r() * 0.04})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 6); }
  for (let i = 0; i < 9; i++) { // soft weathering patches
    const x = r() * 512, y = r() * 512, rad = 40 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${r() > 0.5 ? "90,100,80" : "235,240,225"},0.10)`); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}, [3, 2]);
/** Patterned terrace wall tile ("tegel"): cream, terracotta quarter circles, a teal diamond, grout. */
const tegelTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = "#cfc4ad"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#eae1cc"; g.fillRect(3, 3, 250, 250);
  g.fillStyle = "#c79478";
  for (const [x, y] of [[3, 3], [253, 3], [3, 253], [253, 253]]) { g.beginPath(); g.arc(x, y, 62, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#eae1cc";
  for (const [x, y] of [[3, 3], [253, 3], [3, 253], [253, 253]]) { g.beginPath(); g.arc(x, y, 40, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#7fa39b"; g.beginPath(); g.moveTo(128, 64); g.lineTo(192, 128); g.lineTo(128, 192); g.lineTo(64, 128); g.closePath(); g.fill();
  g.fillStyle = "#eae1cc"; g.beginPath(); g.moveTo(128, 96); g.lineTo(160, 128); g.lineTo(128, 160); g.lineTo(96, 128); g.closePath(); g.fill();
  g.fillStyle = "#c79478"; g.beginPath(); g.arc(128, 128, 12, 0, Math.PI * 2); g.fill();
}, [20, 3]);
const clockTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = "#f6f2e8"; g.fillRect(0, 0, 256, 256);
  g.translate(128, 128);
  for (let i = 0; i < 60; i++) { g.save(); g.rotate((i / 60) * Math.PI * 2); g.fillStyle = "#1c1c1c"; g.fillRect(-1.5, -112, 3, i % 5 ? 8 : 18); g.restore(); }
  const hand = (a: number, len: number, w: number, c: string) => { g.save(); g.rotate(a); g.fillStyle = c; g.fillRect(-w / 2, -len, w, len + 14); g.restore(); };
  hand(((4 + 40 / 60) / 12) * Math.PI * 2, 60, 9, "#1c1c1c"); // 16:40
  hand((40 / 60) * Math.PI * 2, 92, 6, "#1c1c1c");
  hand((12 / 60) * Math.PI * 2, 100, 2, "#c23b2b");
  g.fillStyle = "#1c1c1c"; g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill();
});
const calendarTex = () => canvasTex(256, 352, (g) => {
  g.fillStyle = "#fbf8f1"; g.fillRect(0, 0, 256, 352);
  g.fillStyle = "#c8452f"; g.fillRect(0, 0, 256, 96);
  g.fillStyle = "#fff"; g.font = "700 54px sans-serif"; g.textAlign = "center"; g.fillText("NOV", 128, 70);
  g.font = "600 22px sans-serif";
  for (let i = 0; i < 30; i++) { const c = i % 7, r = Math.floor(i / 7); g.fillStyle = c === 0 ? "#c8452f" : "#333"; g.fillText(String(i + 1), 24 + c * 35, 140 + r * 46); }
});
const curtainTex = () => canvasTex(256, 64, (g) => {
  for (let x = 0; x < 256; x++) { const v = 0.82 + 0.18 * Math.sin((x / 256) * Math.PI * 12); g.fillStyle = `rgb(${Math.round(232 * v)},${Math.round(196 * v)},${Math.round(150 * v)})`; g.fillRect(x, 0, 1, 64); }
});
const woodTex = () => canvasTex(1024, 128, (g) => {
  const r = rnd(4);
  g.fillStyle = "#7a5233"; g.fillRect(0, 0, 1024, 128);
  for (let i = 0; i < 160; i++) { const y = r() * 128, x = r() * 1024, l = 100 + r() * 300; g.strokeStyle = `rgba(${r() > 0.5 ? "40,22,10" : "170,120,80"},${0.1 + r() * 0.12})`; g.lineWidth = 0.8 + r() * 1.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + 2, x + l * 0.7, y - 2, x + l, y + r() * 2); g.stroke(); }
}, [2, 1]);

type HelmetProps = { w?: number; crush?: number; at?: [number, number, number]; rot?: [number, number, number]; size?: number; squash?: number; only?: number[]; bare?: boolean };
/** The helmet. Default: on the bench (rim down). Drop rigs pass at/rot/size, `only` (layer indices) and `bare` (no straps). */
const Helmet: React.FC<HelmetProps> = ({ w = 0, crush = 0, at = [HELM.x, Y_OFF, HELM.z], rot = [0, HELM.yaw * D, 0], size = 1, squash = 1, only = [0, 1, 2], bare = false }) => {
  const m = useMemo(() => ({
    paint: phys("#1f4fa8", { rough: 0.22, cc: 1 }),
    eps: phys("#ffffff", { map: beadTex(), rough: 0.85 }),
    comfort: phys("#ffffff", { map: fabricTex(), rough: 0.95 }),
    secShell: phys("#e9edf2", { rough: 0.5 }),
    secEps: phys("#33363a", { rough: 0.9 }),
    secComfort: phys("#a7adb4", { rough: 0.95 }),
    trim: phys("#18191a", { rough: 0.75 }),
    stripe: phys("#f3f1ea", { rough: 0.3, cc: 1 }),
    visor: phys("#5d6b74", { rough: 0.04, cc: 1, opacity: 0.4 }),
    strap: phys("#1b1c1e", { rough: 0.8 }),
    buckle: phys("#9da3a8", { rough: 0.3, metal: 1 }),
    crush: phys("#b4562c", { rough: 0.9, emissive: "#5a2210", ei: 0.4, opacity: 1 }), // the crushed foam, coloured so it reads on the dark section
  }), []);
  const Wr = Math.round(w * 4) / 4;
  const key = only.join(",");
  const pieces = useMemo(() => LAYERS.flatMap((l, i) => (only.includes(i) ? layerPieces(l, i, Wr) : [])), [Wr, key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => pieces.forEach((p) => p.geos.forEach((g) => g.dispose())), [pieces]);
  const capGeo = useMemo(() => {
    const cache = new Map<string, ShapeGeometry>();
    return (li: number, t0: number, t1: number) => {
      const k = `${li}:${t0}:${t1}`;
      if (!cache.has(k)) cache.set(k, capShape(LAYERS[li], t0, t1));
      return cache.get(k)!;
    };
  }, []);
  const parts = useMemo(() => ({
    stripe: new LatheGeometry(arc(H.rOut + 0.012, 0, 62, 40).reverse(), 48, -0.16, 0.32),
    visor: new LatheGeometry(arc(H.rOut + 0.5, 14, 58, 24).reverse(), 64, -70 * D, 140 * D),
    pivot: new CylinderGeometry(0.75, 0.75, 0.3, 32),
    strap: new BoxGeometry(0.9, 6.5, 0.12),
    buckle: new BoxGeometry(1.4, 1.1, 0.4),
  }), []);
  m.crush.opacity = crush;
  const endPhi = CUT_DIR - Wr / 2 + 360; // the cut face the section view looks at (faces increasing φ)
  return (
    <group position={at} rotation={rot} scale={[size, size * squash, size]}>
      <group scale={[H.ox, 1, 1]}>
        {pieces.map((p, i) => (
          <group key={i}>
            {p.geos.map((g, j) => <mesh key={j} geometry={g} material={m[p.skin as keyof typeof m]} castShadow receiveShadow />)}
            {p.caps.map((c, k) => (
              <group key={k} rotation={[0, c.phi * D, 0]}><mesh geometry={capGeo(p.li, c.t0, c.t1)} material={m[c.mat as keyof typeof m]} rotation={[0, -Math.PI / 2, 0]} receiveShadow /></group>
            ))}
          </group>
        ))}
        {crush > 0.01 && Wr > 1 ? (
          <group rotation={[0, (endPhi + 0.25) * D, 0]}><mesh geometry={capGeo(1, 0, 15)} material={m.crush} rotation={[0, -Math.PI / 2, 0]} renderOrder={1} /></group>
        ) : null}
        {only.includes(0) ? <mesh geometry={parts.stripe} material={m.stripe} /> : null}
        <mesh geometry={parts.visor} material={m.visor} renderOrder={2} />
        {[-1, 1].map((s) => <mesh key={s} geometry={parts.pivot} material={m.trim} position={[s * (H.rOut + 0.2), 1.0, 1.2]} rotation={[0, 0, Math.PI / 2]} castShadow />)}
      </group>
      {bare ? null : (
        <>
          {[-1, 1].map((s) => <mesh key={s} geometry={parts.strap} material={m.strap} position={[s * (H.rOut * H.ox - 0.7), RIM_Y - 2.6, 0.4]} rotation={[0.1, 0, s * 0.18]} castShadow />)}
          <mesh geometry={parts.buckle} material={m.buckle} position={[-H.rOut * H.ox + 1.3, RIM_Y - 5.6, 0.7]} rotation={[0.1, 0, -0.18]} castShadow />
        </>
      )}
    </group>
  );
};

// ---- drop test: two headforms with helmets fall crown-first onto steel anvils --------------------------------------------
const FLOOR = -23;
const ANVIL = { r: 5, h: 4, top: FLOOR + 1 + 4 }; // on a 1-unit base plate
const HIT = [T.henti + 0.45, T.utuh + 0.13]; // each impact lands as its sentence says what the head does
const RIGS = [
  { id: "uji-kiri", x: -6.2, z: 18, size: 0.72, only: [0], t0: HIT[0] - DROP, t1: HIT[0], crush: 0 }, // shell only: stops dead
  { id: "uji-kanan", x: 6.4, z: 18, size: 1, only: [0, 1, 2], t0: HIT[1] - DROP, t1: HIT[1], crush: 0.45 }, // complete: the foam gives
];
const RAISE = 9;
const rigY = (r: (typeof RIGS)[number], t: number) => {
  const impact = ANVIL.top + H.rOut * r.size; // dome centre when the crown touches the anvil
  const fall = ease.in(remap(t, r.t0, r.t1));
  const after = t - r.t1;
  const jolt = r.crush === 0 && after > 0 ? 0.22 * Math.exp(-after * 9) * Math.abs(Math.sin(after * 40)) : 0; // a hard little bounce
  const give = r.crush > 0 ? r.crush * ease.out(remap(t, r.t1, r.t1 + 0.35)) : 0; // the crown flattens: the head keeps moving
  return impact + RAISE * (1 - fall) + jolt - give;
};
/** A test headform (smooth metal head: cranium, brow, nose, chin, neck) on a ball joint and an arm to the drop carriage.
 *  Built upright, face +z; the rig turns it crown-down (rotation [π, π, 0]), which keeps the face toward +z. */
const Headform: React.FC = () => {
  const g = useMemo(() => ({
    sph: new SphereGeometry(1, 48, 32), neck: new CylinderGeometry(2.0, 2.2, 4.5, 32), nose: new CylinderGeometry(0.05, 0.62, 1.8, 20),
    box: new BoxGeometry(1, 1, 1), bush: new CylinderGeometry(0.9, 0.9, 3.4, 24),
    skin: phys("#b8bec5", { rough: 0.38, metal: 0.55 }), steel: phys("#8c9196", { rough: 0.3, metal: 0.95 }), dark: phys("#3b3f44", { rough: 0.45, metal: 0.6 }),
    tape: phys("#f2c230", { rough: 0.5 }),
  }), []);
  return (
    <group>
      <mesh geometry={g.sph} material={g.skin} position={[0, 0.2, 0]} scale={[3.78, 4.5, 4.59]} castShadow />
      <mesh geometry={g.sph} material={g.skin} position={[0, -2.4, 1.3]} scale={[2.57, 3.63, 2.64]} castShadow />
      <mesh geometry={g.sph} material={g.skin} position={[0, 0.2, 3.45]} scale={[2.99, 0.9, 1.56]} castShadow />
      <mesh geometry={g.nose} material={g.skin} position={[0, -1.3, 4.05]} rotation={[Math.PI / 2, 0, 0]} castShadow />
      <mesh geometry={g.sph} material={g.skin} position={[0, -4.7, 2.3]} scale={[1.7, 1.53, 1.53]} castShadow />
      <mesh geometry={g.neck} material={g.skin} position={[0, -6.0, -0.5]} castShadow />
      <mesh geometry={g.sph} material={g.steel} position={[0, -8.6, -0.5]} scale={1.5} castShadow />
      <mesh geometry={g.box} material={g.steel} position={[0, -8.6, -3.8]} scale={[1.4, 1.4, 6.6]} castShadow />
      <mesh geometry={g.box} material={g.dark} position={[0, -8.6, -7.6]} scale={[8.6, 3.2, 1.8]} castShadow />
      <mesh geometry={g.box} material={g.tape} position={[0, -8.6, -6.68]} scale={[8.6, 0.6, 0.05]} />
      {[-1, 1].map((sx) => <mesh key={sx} geometry={g.bush} material={g.steel} position={[sx * 3.6, -8.6, -8.6]} castShadow />)}
    </group>
  );
};
const DropRigs: React.FC<{ t: number }> = ({ t }) => {
  const g = useMemo(() => ({
    anvil: new CylinderGeometry(ANVIL.r, ANVIL.r * 1.05, ANVIL.h, 48), steel: phys("#9aa0a6", { rough: 0.3, metal: 1 }),
    rail: new CylinderGeometry(0.4, 0.4, 1, 16), box: new BoxGeometry(1, 1, 1), base: phys("#2f3236", { rough: 0.6, metal: 0.3 }),
    stripe: phys("#f2c230", { rough: 0.5 }),
    ring: new TorusGeometry(1, 0.06, 8, 96), glow: new MeshBasicMaterial({ color: new Color("#fff3c4").multiplyScalar(1.6), toneMapped: false, transparent: true, depthWrite: false }),
    glow2: new MeshBasicMaterial({ color: new Color("#fff3c4").multiplyScalar(1.6), toneMapped: false, transparent: true, depthWrite: false }),
  }), []);
  // the rig arrives during the camera flight: anvils rise out of the floor, the headforms come down from above (no pop)
  // (only once the camera has flown back: a rig coming down in front of the close-up reads as a glitch)
  if (t < TEST.in || t > TEST.out + 1.3) return null;
  const inA = ease.inOut(remap(t, TEST.in, TEST.in + 0.8)), outA = ease.inOut(remap(t, TEST.out, TEST.out + 0.9));
  const lift = 30 * (1 - ease.inOut(remap(t, TEST.in + 0.2, TEST.in + 1.25))) + 30 * outA;
  const grow = Math.max(0.001, inA * (1 - outA));
  return (
    <>
      {RIGS.map((r, i) => {
        const y = rigY(r, t) + lift;
        const after = t - r.t1;
        const ring = after > 0 && after < 0.7 ? after / 0.7 : -1;
        const mat = i === 0 ? g.glow : g.glow2;
        mat.opacity = ring >= 0 ? (1 - ring) * (r.crush === 0 ? 0.9 : 0.45) : 0;
        const squash = r.crush > 0 ? 1 - 0.06 * ease.out(remap(t, r.t1, r.t1 + 0.35)) : 1;
        return (
          <group key={r.id}>
            {/* drop tower: base plate, anvil, two guide rails (they grow out of the floor with the rig) */}
            <mesh geometry={g.box} material={g.base} position={[r.x, FLOOR + 0.5 * grow, r.z - 3]} scale={[13, grow, 17]} castShadow receiveShadow />
            <mesh geometry={g.box} material={g.stripe} position={[r.x, FLOOR + 1.02 * grow, r.z + 5.3]} scale={[13, 0.06 * grow, 1.2]} />
            <mesh geometry={g.anvil} material={g.steel} position={[r.x, FLOOR + 1 * grow + (ANVIL.h * grow) / 2, r.z]} scale={[1, grow, 1]} castShadow receiveShadow />
            {[-1, 1].map((sx) => <mesh key={sx} geometry={g.rail} material={g.steel} position={[r.x + sx * 3.6, FLOOR + 1 + (70 * grow) / 2, r.z - 8.6]} scale={[1, 70 * grow, 1]} castShadow />)}
            <Solid id={r.id} kind="prop" touch={["*"]}>
              <group position={[r.x, y, r.z]} rotation={[Math.PI, Math.PI, 0]}>
                <Helmet at={[0, 0, 0]} rot={[0, 0, 0]} size={r.size} squash={squash} only={r.only} bare />
                <Headform />
              </group>
            </Solid>
            {ring >= 0 ? <mesh geometry={g.ring} material={mat} layers={FX_LAYER} position={[r.x, ANVIL.top + 0.1, r.z]} rotation={[Math.PI / 2, 0, 0]} scale={(r.crush === 0 ? 5 : 4) + ring * (r.crush === 0 ? 12 : 6)} /> : null}
          </group>
        );
      })}
    </>
  );
};

const Teras: React.FC = () => {
  const g = useMemo(() => {
    const wood = phys("#ffffff", { map: woodTex(), rough: 0.6, cc: 0.15 });
    const tile = phys("#ffffff", { map: tileTex(), rough: 0.4, cc: 0.3 });
    const wall = phys("#ffffff", { map: plasterTex(), rough: 0.9 });
    const frame = phys("#5a3a22", { rough: 0.55 });
    const glass = phys("#ffe2b0", { rough: 0.2, emissive: "#ffb766", ei: 0.55 });
    const pot = phys("#b0573a", { rough: 0.8 });
    const leaf = phys("#3f6d3a", { rough: 0.6 });
    const sandal = phys("#2c2c2c", { rough: 0.8 });
    const lamp = phys("#fff1d6", { emissive: "#ffd28f", ei: 2.2 });
    const door = phys("#6b4428", { rough: 0.55, cc: 0.2 });
    const glove = phys("#2b2d30", { rough: 0.75, cc: 0.1 });
    const key = phys("#c9ccce", { rough: 0.25, metal: 1 });
    const keytag = phys("#e0a43a", { rough: 0.4 });
    const mat = phys("#7c6a4c", { rough: 0.95 });
    const tegel = phys("#ffffff", { map: tegelTex(), rough: 0.35, cc: 0.5 });
    const trim = phys("#8f4630", { rough: 0.4, cc: 0.4 });
    const clockFace = phys("#ffffff", { map: clockTex(), rough: 0.3, cc: 0.6 });
    const clockRim = phys("#2a2b2d", { rough: 0.4 });
    const calendar = phys("#ffffff", { map: calendarTex(), rough: 0.85 });
    const switchPlate = phys("#f1efe9", { rough: 0.4 });
    const curtain = phys("#ffffff", { map: curtainTex(), rough: 0.9 });
    return { wood, tile, wall, frame, glass, pot, leaf, sandal, lamp, door, glove, key, keytag, mat, tegel, trim, clockFace, clockRim, calendar, switchPlate, curtain, plane: new PlaneGeometry(1, 1), box: new BoxGeometry(1, 1, 1), cyl: new CylinderGeometry(1, 1, 1, 40), sph: new SphereGeometry(1, 24, 16) };
  }, []);
  return (
    <>
      {/* floor, wall */}
      <mesh geometry={g.box} material={g.tile} position={[0, FLOOR - 1, 10]} scale={[200, 2, 120]} receiveShadow />
      <mesh geometry={g.box} material={g.wall} position={[0, 40, -22]} scale={[200, 130, 1]} receiveShadow />
      {/* tiled lower wall (60 cm, behind the bench) with a glazed cap and a skirting, as on Indonesian terraces */}
      <mesh geometry={g.plane} material={g.tegel} position={[0, (FLOOR + 7) / 2, -21.45]} scale={[200, 7 - FLOOR, 1]} receiveShadow />
      <mesh geometry={g.box} material={g.trim} position={[0, 7.5, -21.2]} scale={[200, 1.2, 0.9]} castShadow receiveShadow />
      <mesh geometry={g.box} material={g.trim} position={[0, FLOOR + 1, -21.2]} scale={[200, 2, 0.7]} receiveShadow />
      {/* wall clock (16:40), calendar, light switch, key rack */}
      <mesh geometry={g.cyl} material={[g.clockRim, g.clockFace, g.clockRim]} position={[26, 24, -21.0]} rotation={[Math.PI / 2, 0, 0]} scale={[4, 0.9, 4]} castShadow />
      <mesh geometry={g.plane} material={g.calendar} position={[11, 18, -21.38]} rotation={[0.02, 0, 0.015]} scale={[9, 12.4, 1]} castShadow />
      <mesh geometry={g.box} material={g.switchPlate} position={[46, 15, -21.3]} scale={[2.6, 4, 0.35]} castShadow />
      <mesh geometry={g.box} material={g.wood} position={[38, 19, -21.1]} scale={[10, 2.2, 0.8]} castShadow />
      {[-3, 0, 3].map((dx, i) => (
        <group key={dx}>
          <mesh geometry={g.box} material={g.key} position={[38 + dx, 16.9, -20.7]} rotation={[0, 0, 0.06 * (i - 1)]} scale={[0.6, 2.6, 0.2]} castShadow />
          <mesh geometry={g.box} material={i === 1 ? g.keytag : g.trim} position={[38 + dx, 15.0, -20.68]} scale={[1.4, 1.7, 0.35]} castShadow />
        </group>
      ))}
      {/* bench: seat + legs */}
      <mesh geometry={g.box} material={g.wood} position={[4, -1.2, -6]} scale={[78, 2.4, 20]} castShadow receiveShadow />
      {[-30, 38].map((x) => [-13, 1].map((z) => <mesh key={`${x}${z}`} geometry={g.box} material={g.wood} position={[x, (FLOOR - 2.4) / 2, z]} scale={[2.4, -FLOOR - 2.4, 2.4]} castShadow />))}
      {/* window with warm light behind it */}
      <mesh geometry={g.box} material={g.frame} position={[-24, 34, -21.2]} scale={[34, 40, 1]} />
      <mesh geometry={g.box} material={g.glass} position={[-24, 34, -20.6]} scale={[30, 36, 0.4]} />
      <mesh geometry={g.box} material={g.frame} position={[-24, 34, -20.3]} scale={[1.4, 36, 0.6]} />
      <mesh geometry={g.box} material={g.frame} position={[-24, 34, -20.3]} scale={[30, 1.4, 0.6]} />
      <mesh geometry={g.plane} material={g.curtain} position={[-35, 34, -20.45]} scale={[9, 35, 1]} />
      <mesh geometry={g.plane} material={g.curtain} position={[-12.5, 34, -20.45]} scale={[8, 35, 1]} />
      <mesh geometry={g.box} material={g.trim} position={[-24, 13.6, -20.0]} scale={[38, 1.2, 3.2]} castShadow receiveShadow />
      {/* wall lamp */}
      <mesh geometry={g.cyl} material={g.frame} position={[22, 46, -20.5]} rotation={[Math.PI / 2, 0, 0]} scale={[2.6, 1.2, 2.6]} />
      <mesh geometry={g.sph} material={g.lamp} position={[22, 46, -18.6]} scale={2.1} />
      {/* plant pot + sandals on the floor */}
      <mesh geometry={g.cyl} material={g.pot} position={[56, FLOOR + 7, -12]} scale={[8, 14, 8]} castShadow receiveShadow />
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} geometry={g.sph} material={g.leaf} position={[56 + 6 * Math.sin(i * 2.4), FLOOR + 20 + (i % 3) * 5, -12 + 6 * Math.cos(i * 2.4)]} scale={[5, 9, 2]} rotation={[0.4 * Math.sin(i), i, 0.5]} castShadow />
      ))}
      {/* door on the right, warm room behind it */}
      <mesh geometry={g.box} material={g.frame} position={[52, 30, -21]} scale={[30, 108, 1.4]} />
      <mesh geometry={g.box} material={g.glass} position={[52, 30, -20.5]} scale={[26, 104, 0.4]} />
      <mesh geometry={g.box} material={g.door} position={[44, 30, -12]} rotation={[0, -1.1, 0]} scale={[25, 104, 1.6]} castShadow />
      {/* a small potted plant on the bench */}
      <mesh geometry={g.cyl} material={g.pot} position={[-22, 2.4, -10]} scale={[2.8, 4.8, 2.8]} castShadow receiveShadow />
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={`b${i}`} geometry={g.sph} material={g.leaf} position={[-22 + 1.8 * Math.sin(i * 2.2), 6.6 + (i % 3) * 1.3, -10 + 1.8 * Math.cos(i * 2.2)]} scale={[1.4, 2.8, 0.7]} rotation={[0.5 * Math.sin(i), i * 0.9, 0.4]} castShadow />
      ))}
      {/* doormat */}
      <mesh geometry={g.box} material={g.mat} position={[40, FLOOR + 0.3, 8]} scale={[30, 0.6, 18]} receiveShadow />
      <mesh geometry={g.box} material={g.sandal} position={[-14, FLOOR + 0.6, 16]} rotation={[0, 0.3, 0]} scale={[5, 1.2, 13]} castShadow receiveShadow />
      <mesh geometry={g.box} material={g.sandal} position={[-7, FLOOR + 0.6, 18]} rotation={[0, -0.15, 0]} scale={[5, 1.2, 13]} castShadow receiveShadow />
    </>
  );
};

// ---- the cut: a light seam runs down the left side, then a 110° wedge peels away ------------------------------------
const CUT_W = 110;
const cutAt = (t: number) => CUT_W * ease.inOut(remap(t, CUT.a, CUT.b));
const END_PHI = CUT_DIR - CUT_W / 2 + 360; // the cut face the camera studies (helmet frame)
const FA = -62; // azimuth its normal points to (world): END_PHI's -x turned by the helmet's yaw
const Seam: React.FC<{ t: number; w: number }> = ({ t, w }) => {
  const g = useMemo(() => ({
    strip: new LatheGeometry(arc(H.rOut + 0.05, 104, 0, 60), 4, -0.006, 0.012),
    mat: new MeshBasicMaterial({ color: new Color(ACC).multiplyScalar(2.2), toneMapped: false, transparent: true, depthWrite: false }),
  }), []);
  const k = Math.min(ease.out(remap(t, SEAM, CUT.a)), 1 - remap(t, CUT.b + 0.1, CUT.b + 0.6));
  if (k <= 0.01) return null;
  g.mat.opacity = k;
  const edges = w > 0.5 ? [CUT_DIR - w / 2, CUT_DIR + w / 2] : [CUT_DIR];
  return (
    <group position={[HELM.x, Y_OFF, HELM.z]} rotation={[0, HELM.yaw * D, 0]}>
      <group scale={[H.ox, 1, 1]}>
        {edges.map((phi, i) => <mesh key={i} geometry={g.strip} material={g.mat} layers={FX_LAYER} rotation={[0, phi * D, 0]} renderOrder={3} />)}
      </group>
    </group>
  );
};

// camera: tx ty tz az el dist fov — one take from the bench to the drop test and back into the opened helmet
const SEC = helmPoint(4.6, 40, END_PHI), TOP = helmPoint(5.6, 16, END_PHI), LOW = helmPoint(4.9, 54, END_PHI);
const RIG = keys(
  [0, -1.0, 6.0, 0, 8, 6, 54, 30], // the helmet on the bench
  [T.bukan + 0.6, -1.0, 6.4, 0, 20, 9, 70, 30],
  [T.padahal, 0.0, 7.0, 0, 26, 11, 84, 30],
  [T.jatuh + 0.25, -2.0, 5.6, 0.5, 28, 12, 52, 30], // in on the foam
  [T.coba - 0.2, -2.0, 5.2, 0.6, 28, 12, 46, 30],
  [T.satu, 0.0, -12.0, 18, 2, 6, 80, 36], // down to the floor: the drop test
  [TEST.out - 0.1, 0.0, -12.0, 18, 6, 7, 80, 36],
  [T.belah - 0.05, -2.0, 4.6, 0, -97, 16, 46, 30], // back up to the helmet's left side for the cut
  [T.luar + 0.2, -2.0, 4.6, 0, -88, 15, 44, 30],
  [T.tajam - 0.25, SEC.x, SEC.y, SEC.z, FA - 28, 12, 38, 30], // the section
  [T.bawah - 0.1, SEC.x, SEC.y, SEC.z, FA - 25, 12, 37, 30],
  [T.bentur - 0.3, SEC.x, SEC.y, SEC.z, FA - 24, 12, 37, 30],
  [T.busaIni, TOP.x, TOP.y, TOP.z, FA - 24, 14, 32, 30], // up to the crown: the foam crushing
  [T.empuk - 0.5, TOP.x, TOP.y, TOP.z, FA - 22, 14, 32, 30],
  [T.empuk + 0.7, LOW.x, LOW.y, LOW.z, FA - 26, 10, 34, 30], // down to the comfort liner
  [T.standar - 0.4, LOW.x, LOW.y, LOW.z, FA - 24, 10, 34, 30],
  [T.standar + 1.0, -2.5, 4.5, -0.8, FA - 30, 14, 46, 30], // back for the number card
  [T.nah - 0.45, -2.5, 4.5, -0.8, FA - 34, 15, 48, 30],
  [T.nah + 0.95, TOP.x, TOP.y, TOP.z, FA - 24, 14, 32, 30], // the crushed foam again
  [T.sum - 0.8, TOP.x, TOP.y, TOP.z, FA - 20, 14, 33, 30],
  [T.sum + 0.8, -2.0, 3.0, 0, -80, 20, 54, 30], // pull back to the whole opened helmet
  [HELM_SECONDS, -2.0, 3.0, 0, -72, 22, 58, 30],
);
const LOOK: StudioLook = { ...NEUTRAL_LOOK, envRotation: 0.7, envIntensity: 0.8, keyAz: -30 * D, keyEl: 52 * D, keyIntensity: 1.5, tint: [0.92, 0.97, 1], tintAmount: 0.2 };

const HEAT = "#FF6A2B", SLOW = "#2F7BE8";
const win = (t: number, a: number, b: number, f = 0.25) => Math.min(ease.out(remap(t, a, a + f)), 1 - ease.in(remap(t, b - f, b)));
const Title: React.FC<{ text: string }> = ({ text }) => (
  <>{text.split(/(\*[^*]+\*)/).map((s, i) => (s.startsWith("*") ? <span key={i} style={{ color: ACC }}>{s.slice(1, -1)}</span> : <span key={i}>{s}</span>))}</>
);
const pill = (bg: string, fg: string): React.CSSProperties => ({
  display: "inline-flex", alignItems: "center", gap: 10, background: bg, color: fg, fontFamily: MONO, fontWeight: 700, fontSize: 21,
  letterSpacing: "0.1em", padding: "7px 14px", borderRadius: rad(8), whiteSpace: "nowrap",
});
const head = (x: number, y: number, ang: number, s = 22) => `${x},${y} ${x - s * Math.cos(ang - 0.45)},${y - s * Math.sin(ang - 0.45)} ${x - s * Math.cos(ang + 0.45)},${y - s * Math.sin(ang + 0.45)}`;


// ---- what appears when: every pin, label, arrow and card on the anchor of the words that name it ---------------------
/** A point on the cut face the camera studies. */
const onCut = (r: number, th: number) => helmPoint(r, th, END_PHI);
const PINS = [ // hook
  { text: "CANGKANG KERAS", a: T.keras, b: T.padahal - 0.1, p: helmPoint(H.rOut, 38, -40) },
  { text: "BUSA", a: T.padahal + 0.1, b: T.coba - 0.25, p: helmPoint(H.rComfort, 93, 172) },
];
const RIG_PILLS = [{ text: "CUMA CANGKANG", a: T.satu + 0.2 }, { text: "LENGKAP", a: T.lengkap + 0.3 }]; // on the two test helmets
const LAYER_LABELS: { text: string; a: number; b: number; p: Vector3; sub?: { text: string; a: number } }[] = [ // left column on the cut face
  { text: "CANGKANG KERAS", a: T.cangkang, b: T.bentur - 0.25, p: onCut(H.rOut - 0.14, 26) },
  { text: "BUSA KERAS", a: T.eps, b: T.bentur - 0.25, p: onCut((H.rShellIn + H.rEps) / 2, 46), sub: { text: "bukan busa empuk", a: T.bukanEmpuk + 0.1 } },
  { text: "PENYOK PELAN-PELAN", a: T.penyok, b: T.empuk - 0.2, p: onCut((H.rShellIn + H.rEps) / 2, 7) },
  { text: "BUSA NYAMAN", a: T.nyaman, b: T.standar - 0.1, p: onCut((H.rEps + H.rComfort) / 2, 60), sub: { text: "biar pas, bukan pelindung", a: T.pas + 0.1 } },
  { text: "BUSA PENYOK ✕", a: T.udah + 0.15, b: SUMMARY_AT, p: onCut((H.rShellIn + H.rEps) / 2, 7) },
  { text: "CANGKANG MULUS ✓", a: T.mulus, b: SUMMARY_AT, p: onCut(H.rOut - 0.1, 22) },
];
const SHARP = { a: T.tajam - 0.05, b: T.bawah }; // a sharp thing stops at the shell…
const SPREAD = { a: T.sebar, b: T.bawah }; // …and the blow spreads along it
const BLOW = { a: T.bentur, b: T.rem - 0.1 }; // the hit on the crown
const CRUSH = { a: T.busaIni, b: T.penyok + 0.95 }; // the foam giving way while "penyok pelan-pelan" is said
const CHART = { a: T.rem, b: T.empuk - 0.1 }; // "ngerem lebih lama": the chart card
const NUMBER = { a: T.standar + 0.4, b: T.nah - 0.15 }; // the sourced number card

// ---- sound: every cue comes from a time the picture already uses (pills, impacts, the cut, labels, cards) ---------------
const SOUND_CUES: SoundCue[] = [
  ...cameraWhooshes(RIG, HELM_SECONDS),
  ...[...PINS, ...RIG_PILLS].map((p): SoundCue => ({ t: p.a, kind: "pop" })), // hook pins, drop-rig pills
  { t: RIGS[0].t1, kind: "impact-hard", g: 3, prompt: "Hard plastic helmet hitting a steel anvil, sharp metallic clank" },
  { t: RIGS[0].t1 + 0.1, kind: "pop", g: -3 }, // its meter
  { t: RIGS[1].t1, kind: "impact-soft", g: 1, prompt: "Padded helmet landing on a steel anvil, muffled soft thud" },
  { t: RIGS[1].t1 + 0.1, kind: "pop", g: -5 },
  { t: SEAM, kind: "blade", dur: 0.22 }, { t: CUT.a + 0.45, kind: "whoosh-fast", g: -2 }, // seam, peel
  { t: SHARP.a + 0.55, kind: "impact-hard", g: -9 }, { t: SPREAD.a + 0.5, kind: "whoosh", g: -6 }, // sharp thing stops, blow spreads
  { t: BLOW.a + 0.5, kind: "impact-soft", g: -1 }, { t: CRUSH.a, kind: "riser", dur: CRUSH.b - CRUSH.a, g: -10 }, // the crown hit, foam giving way
  { t: CHART.a, kind: "slide" }, { t: NUMBER.a + 0.1, kind: "slide" }, { t: NUMBER.a + 0.4, kind: "ding", g: -4 }, // chart, number card
  ...LAYER_LABELS.map((l): SoundCue => ({ t: l.a, kind: "pop", g: -2 })), // layer labels
  ...LAYER_LABELS.flatMap((l): SoundCue[] => (l.sub ? [{ t: l.sub.a, kind: "click" }] : [])),
  { t: SUMMARY_AT, kind: "thump" }, ...[0, 1, 2, 3].map((i): SoundCue => ({ t: SUMMARY_AT + 0.25 + i * 0.35, kind: "click", g: -2 })),
];
const SOUND = {
  duration: HELM_SECONDS, place: "teras" as const, cues: SOUND_CUES,
  music: [{ t: 0, mood: "penasaran" as const }, { t: T.coba - 0.1, mood: "tegang" as const }, { t: T.kok - 0.05, mood: "kagum" as const }, { t: T.bentur, mood: "tegang" as const }, { t: T.empuk - 0.1, mood: "tenang" as const }, { t: SUMMARY_AT, mood: "hangat" as const }],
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

export const Helm: React.FC<{ cut?: number; az?: number }> = ({ cut, az }) => {
  useSoundPlan(SOUND);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const [handle] = useState(() => delayRender("ulik fonts"));
  useEffect(() => { loadFonts().then(() => continueRender(handle), () => continueRender(handle)); }, [handle]);
  const lens = { aperture: 0.0004, maxBlur: 0.004, exposure: 1.0 };
  // props.az: an internal test view (e.g. into the cutaway), never used in the film
  const shot0 = az === undefined ? shotAt(RIG, t, lens) : shotAt(keys([0, HELM.x, 6, HELM.z, az, 14, 40, 30]), 0, lens);
  const shot = width > height ? { ...shot0, fov: wideFov(shot0.fov) } : shot0;
  const w = cut ?? cutAt(t);
  const crush = ease.inOut(remap(t, CRUSH.a, CRUSH.b));
  const sum = ease.out(remap(t, SUMMARY_AT, SUMMARY_AT + 0.35));

  return (
    <Stage3D
      background="#26231f"
      overlay={(_k, Lay) => {
        const P = projector(shot, Lay.w, Lay.h);
        const beat = [...BEATS].reverse().find((b) => t >= b.a) ?? BEATS[0];
        const bt = t - beat.a;
        const headOn = 1 - sum;
        const pins = PINS;
        // labels on the cut face: left column, leader level with the anchor
        const layers = LAYER_LABELS.map((l) => { const [ax, ay] = P(l.p); return { ...l, ax, ay, py: Math.min(1270, Math.max(570, ay)) }; });
        // drop test: pills on the helmets, meters above them
        const rigScreen = RIGS.map((r) => P(new Vector3(r.x, rigY(r, t), r.z)));
        const meter = [ease.out(remap(t, HIT[0] + 0.05, HIT[0] + 0.35)), 0.3 * ease.out(remap(t, HIT[1] + 0.05, HIT[1] + 0.45))];
        const dropOn = win(t, TEST.in - 0.1, TEST.out), slow = win(t, SLOWMO, TEST.out);
        // arrows on the cut face
        const A = (from: Vector3, to: Vector3, k: number) => { const [x0, y0] = P(from), [x1, y1] = P(to); return { x0, y0, x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, ang: Math.atan2(y1 - y0, x1 - x0) }; };
        const sharp = ease.out(remap(t, SHARP.a, SHARP.a + 0.6)), spread = ease.out(remap(t, SPREAD.a, SPREAD.a + 1.2)), hit = ease.out(remap(t, BLOW.a, BLOW.a + 0.55));
        const arcPts = (t0: number, t1: number, k: number) => Array.from({ length: 16 }, (_, i) => P(onCut(H.rOut + 0.55, t0 + (t1 - t0) * k * (i / 15))));
        const chart = win(t, CHART.a, CHART.b), big = win(t, NUMBER.a, NUMBER.b), source = win(t, NUMBER.a - 0.2, NUMBER.b);
        return (
          <div style={{ position: "absolute", inset: 0, fontFamily: SANS, color: "#fff" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 640, background: "linear-gradient(rgba(16,13,10,0.72), rgba(16,13,10,0.35) 55%, rgba(16,13,10,0))" }} />
            <div style={{ position: "absolute", left: 64, top: Lay.wide ? 50 : 250, width: Lay.wide ? 1100 : 860, opacity: headOn }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: "0.14em", color: "rgba(255,255,255,0.74)", opacity: ease.out(remap(bt, 0, 0.2)) }}>{beat.kicker}</div>
              <div style={{ fontWeight: 800, fontSize: 64, lineHeight: 1.1, marginTop: 10, letterSpacing: "-0.01em", opacity: ease.out(remap(bt, 0, 0.22)), transform: `translateY(${(1 - ease.type(remap(bt, 0, 0.3))) * 22}px)`, textShadow: "0 2px 18px rgba(0,0,0,0.35)" }}>
                <Title text={beat.title} />
              </div>
            </div>
            {/* tags */}
            <div style={{ position: "absolute", left: 64, top: Lay.wide ? 230 : 470, display: "flex", gap: 10, opacity: headOn }}>
              {slow > 0.01 ? <div style={{ ...pill(SLOW, "#fff"), opacity: slow }}>GERAK LAMBAT</div> : null}
              {Math.max(slow, win(t, T.luar + 0.2, SUMMARY_AT)) > 0.01 ? <div style={{ ...pill(ACC, DARK), opacity: Math.max(slow, win(t, T.luar + 0.2, SUMMARY_AT)) }}>ILUSTRASI</div> : null}
              {source > 0.01 ? <div style={{ ...pill(chip(0.6), "rgba(255,255,255,0.86)"), fontWeight: 500, fontSize: 19, opacity: source }}>ECE 22.05 · uji tumbukan helm</div> : null}
            </div>
            {/* drop test meters */}
            {dropOn > 0.01 && t > HIT[0] - 0.05 ? RIGS.map((r, i) => {
              const o = win(t, r.t1 + 0.05, TEST.out);
              if (o <= 0.01) return null;
              const [x] = rigScreen[i];
              const c = i === 0 ? "#E4532C" : "#7FD18B";
              return (
                <div key={r.id} style={{ position: "absolute", left: Math.min(Math.max(x, 190), 820), top: 590, transform: "translateX(-50%)", opacity: o, background: CARD, borderRadius: rad(14), padding: "12px 16px 14px", width: 300 }}>
                  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 17, letterSpacing: "0.1em", color: ACC }}>GUNCANGAN DI KEPALA</div>
                  <div style={{ marginTop: 10, height: 22, borderRadius: 6, background: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
                    <div style={{ width: `${meter[i] * 100}%`, height: "100%", background: c }} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 30, marginTop: 8 }}>{i === 0 ? "gede banget" : "jauh lebih kecil"}</div>
                </div>
              );
            }) : null}
            {dropOn > 0.01 ? RIG_PILLS.map((l, i) => {
              const o = Math.min(win(t, l.a, TEST.out), dropOn);
              if (o <= 0.01) return null;
              const [x, y] = rigScreen[i];
              return <div key={l.text} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", opacity: o, ...pill(ACC, DARK) }}>{l.text}</div>;
            }) : null}
            <svg width={Lay.w} height={Lay.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <defs><filter id="glow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
              {pins.map((p) => {
                const o = win(t, p.a, p.b);
                if (o <= 0.01) return null;
                const [x, y] = P(p.p);
                return <g key={p.text} opacity={o}><line x1={x} y1={y} x2={x} y2={y - 90} stroke="#fff" strokeWidth={3} /><circle cx={x} cy={y} r={9} fill={ACC} stroke="#fff" strokeWidth={3} /></g>;
              })}
              {layers.map((l) => {
                const o = win(t, l.a, l.b, 0.3) * (1 - sum);
                if (o <= 0.01 || w < 1) return null;
                const px = 70 + l.text.length * 13.2 + 34;
                const k = ease.out(remap(t, l.a, l.a + 0.35));
                return (
                  <g key={l.text} opacity={o}>
                    <polyline points={`${px},${l.py} ${px + (l.ax - px) * 0.4 * k},${l.py} ${px + (l.ax - px) * k},${l.py + (l.ay - l.py) * k}`} fill="none" stroke="#fff" strokeWidth={3} style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }} />
                    <circle cx={l.ax} cy={l.ay} r={9 * k} fill={ACC} stroke="#fff" strokeWidth={3} />
                  </g>
                );
              })}
              {/* the shell: a sharp thing stops at it, then the blow spreads along it */}
              {sharp > 0.01 && t < SHARP.b ? (() => {
                const q = A(onCut(11, 5), onCut(H.rOut + 0.25, 5), sharp);
                return <g opacity={win(t, SHARP.a, SHARP.b)} filter="url(#glow)"><line x1={q.x0} y1={q.y0} x2={q.x} y2={q.y} stroke="#fff" strokeWidth={8} strokeLinecap="round" /><polygon points={head(q.x, q.y, q.ang, 26)} fill="#fff" /></g>;
              })() : null}
              {spread > 0.01 && t < SPREAD.b ? [[5, 42], [5, 76]].map(([a, b], i) => {
                const pts = arcPts(a, b, spread);
                const last = pts[pts.length - 1], prev = pts[pts.length - 2];
                return <g key={i} opacity={win(t, SPREAD.a, SPREAD.b)} filter="url(#glow)"><polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={HEAT} strokeWidth={7} strokeLinecap="round" /><polygon points={head(last[0], last[1], Math.atan2(last[1] - prev[1], last[0] - prev[0]), 22)} fill={HEAT} /></g>;
              }) : null}
              {hit > 0.01 && t < BLOW.b ? (() => {
                const q = A(onCut(12, 4), onCut(H.rOut + 0.3, 4), hit);
                return <g opacity={win(t, BLOW.a, BLOW.b)} filter="url(#glow)"><line x1={q.x0} y1={q.y0} x2={q.x} y2={q.y} stroke={HEAT} strokeWidth={10} strokeLinecap="round" /><polygon points={head(q.x, q.y, q.ang, 30)} fill={HEAT} /></g>;
              })() : null}
            </svg>
            {pins.map((p) => {
              const o = win(t, p.a, p.b);
              if (o <= 0.01) return null;
              const [x, y] = P(p.p);
              return <div key={p.text} style={{ position: "absolute", left: x, top: y - 90, transform: "translate(-50%, -100%)", opacity: o, ...pill(ACC, DARK) }}>{p.text}</div>;
            })}
            {layers.map((l) => {
              const o = win(t, l.a, l.b, 0.3) * (1 - sum);
              if (o <= 0.01 || w < 1) return null;
              return (
                <div key={l.text} style={{ position: "absolute", left: 70, top: l.py, transform: `translateY(-50%) translateX(${(1 - ease.out(remap(t, l.a, l.a + 0.3))) * -20}px)`, opacity: o }}>
                  <div style={pill(ACC, DARK)}>{l.text}</div>
                  {l.sub && t > l.sub.a ? <div style={{ ...pill(chip(0.7), "#fff"), fontWeight: 500, fontSize: 18, marginTop: 6, opacity: ease.out(remap(t, l.sub.a, l.sub.a + 0.3)) }}>{l.sub.text}</div> : null}
                </div>
              );
            })}
            {/* how long the head takes to stop: no foam = a short sharp spike, foam = lower and longer */}
            {chart > 0.01 ? (
              <div style={{ position: "absolute", left: 64, top: 930, width: 470, opacity: chart, background: CARD, borderRadius: rad(16), padding: "14px 18px 12px" }}>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 18, letterSpacing: "0.1em", color: ACC }}>GUNCANGAN DI KEPALA</div>
                <svg width={434} height={190} style={{ display: "block", marginTop: 8 }}>
                  <line x1={8} y1={170} x2={430} y2={170} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
                  <path d={(() => { const k = ease.out(remap(t, CHART.a + 0.2, CHART.a + 0.9)); return `M 20 170 L ${20 + 40 * k} 170 L ${60 + 14 * k} ${170 - 150 * k} L ${74 + 14 * k} 170`; })()} fill="none" stroke="#E4532C" strokeWidth={5} strokeLinejoin="round" />
                  <path d={(() => { const k = ease.out(remap(t, CHART.a + 0.6, CHART.a + 1.9)); const pts = Array.from({ length: 30 }, (_, i) => { const u = (i / 29) * k; return `${20 + u * 380},${170 - 52 * Math.sin(Math.PI * u) ** 0.8}`; }); return `M ${pts.join(" L ")}`; })()} fill="none" stroke={ACC} strokeWidth={5} strokeLinejoin="round" />
                  <text x={96} y={36} fill="#E4532C" fontFamily={MONO} fontWeight={700} fontSize={17}>tanpa busa</text>
                  <text x={250} y={104} fill={ACC} fontFamily={MONO} fontWeight={700} fontSize={17}>dengan busa</text>
                  <text x={360} y={190} fill="rgba(255,255,255,0.55)" fontFamily={MONO} fontSize={15}>waktu →</text>
                </svg>
              </div>
            ) : null}
            {/* the one real number, with its source */}
            {big > 0.01 ? (
              <div style={{ position: "absolute", left: 64, top: 600, opacity: big, transform: `translateY(${(1 - big) * 16}px)`, background: CARD, borderRadius: rad(18), padding: "16px 26px 18px" }}>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: "0.12em", color: ACC }}>BATAS GUNCANGAN DI KEPALA</div>
                <div style={{ fontWeight: 800, fontSize: 104, lineHeight: 1.0, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>≤ 275<span style={{ fontSize: 56 }}> g</span></div>
                <div style={{ fontFamily: MONO, fontSize: 18, color: "rgba(255,255,255,0.65)", marginTop: 6 }}>275 × gravitasi · standar uji helm Eropa</div>
              </div>
            ) : null}
            {/* summary card */}
            {sum > 0.01 ? (
              <div style={{ position: "absolute", left: 56, right: 150, top: Lay.wide ? 60 : 250, opacity: sum, transform: `translateY(${(1 - sum) * 24}px)`, background: CARD, borderRadius: rad(20), padding: "26px 30px 24px" }}>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", color: ACC }}>HELM: KENAPA ADA BUSA TEBAL</div>
                {[["Cangkang", "tameng: nahan benda tajam, nyebarin benturan"], ["Busa keras", "rem: penyok, kepala ngerem lebih lama"], ["Busa nyaman", "biar pas, bukan pelindung"], ["Pernah kebentur keras?", "ganti helmnya"]].map(([b, s], i) => {
                  const o = ease.out(remap(t, SUMMARY_AT + 0.25 + i * 0.35, SUMMARY_AT + 0.55 + i * 0.35));
                  return (
                    <div key={b} style={{ display: "flex", gap: 14, marginTop: 14, fontSize: 32, lineHeight: 1.22, opacity: o }}>
                      <div style={{ width: 30, height: 30, borderRadius: rad(7), background: ACC, color: DARK, fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 4, flex: "none" }}>✓</div>
                      <div><b style={{ fontWeight: 800 }}>{b}</b> <span style={{ fontWeight: 500 }}>{s}</span></div>
                    </div>
                  );
                })}
                <div style={{ fontFamily: MONO, fontSize: 17, color: "rgba(255,255,255,0.55)", marginTop: 18 }}>Batas uji: ECE 22.05 · gambar ilustrasi</div>
              </div>
            ) : null}
            <Captions t={t} wide={Lay.wide} />
          </div>
        );
      }}
    >
      <Studio look={LOOK} plinth={false} shadow={{ left: -50, right: 50, top: 50, bottom: -40, near: 2, far: 120 }} shadowMap={2048} />
      <pointLight position={[22, 44, -12]} intensity={900} distance={160} decay={2} color="#ffc98a" />
      <directionalLight position={[-30, 22, 30]} intensity={0.35} color="#cfe0ff" />
      <Teras />
      <Solid id="helm" kind="prop"><Helmet w={w} crush={crush} /></Solid>
      <Seam t={t} w={w} />
      <DropRigs t={t} />
      <CameraRig shot={shot} near={0.5} far={600} />
      <Post shot={shot} frame={frame} aoRadius={0.9} hd={{ split: { shadow: [-0.006, 0.0, 0.012], highlight: [0.016, 0.008, -0.01] }, contrast: 0.28, rim: { color: "#ffe2c0", intensity: 0.8 } }} />
    </Stage3D>
  );
};
