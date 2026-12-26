// Pilot film of SKALA (Kreatorlab Motion 3D, style 22 — references/skala.md): "Rp1 triliun pecahan Rp100.000 kalau
// ditumpuk, setinggi apa?" (±24 s on a planned read, 1080×1920 @ 60, QA gate PASS). A light style on the core: copy this
// file's STRUCTURE — the script as one string → `voice()` → named anchors `T` → the growth/hold plan keyed from `T`, so
// the subject is level with a reference exactly when the voice names it → captions from `S.caps()`; plan track in
// log10, world scale, rise-in references, marker for sub-pixel widths, decade ruler, counter, end card, accent and
// studio tint from the creator's ciri — into src/scenes/<name>/ of a --kit=skala project. Never its subject, numbers,
// ladder, landmarks, script or timings: the buyer's script decides the ladder. Register <Name>Preview, <Name>Final and
// <Name>FinalHD in src/Root.tsx like the Showcase, with durationInFrames={Math.round(SKALA_SECONDS * fps)}.

// SKALA — 3D scale comparison on the core. Pilot film: "Rp1 triliun pecahan Rp100.000 kalau ditumpuk, setinggi apa?"
// One rule makes every size readable: the camera stays at studio scale and the WORLD is scaled so the subject always
// fills the same share of the frame (s = U / framed metres). Objects keep their real metres; a marker line takes over
// when the true width of the stack drops under three pixels (it is labelled, never passed off as the real width).

import React, { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, Material, MeshBasicMaterial,
  MeshStandardMaterial, RepeatWrapping, SphereGeometry, SRGBColorSpace, Vector3,
} from "three";
import { shotAt } from "../../core/camera/director.ts";
import { ease, remap } from "../../core/motion/easing.ts";
import { keys, sample } from "../../core/motion/track.ts";
import { CameraRig, FX_LAYER, Post } from "../../core/render/Post.tsx";
import { NEUTRAL_LOOK, Studio, type Plinth, type StudioLook } from "../../core/studio/Studio.tsx";
import { Stage3D } from "../../core/film/Stage3D.tsx";
import { wideFov } from "../../core/film/frame.ts";
import { voice, type Cap } from "../../core/film/naskah.ts";
import { ciri } from "../../core/film/ciri.ts";
import { FONT, INK, INK_SOFT } from "../../core/type/fonts.ts";
import { projector } from "../../core/type/project.ts";
import { useSoundPlan } from "../../core/sound/plan.ts";

// ---- the script is the clock ----------------------------------------------------------------------------------------
// The narration exactly as it is read. No recording yet → a planned read; with a voice:
//   import vo from "../../../public/audio/vo.timing.json";   const S = voice(SCRIPT, vo.words, { duration: vo.duration });
// Every sentence that names a reference is one rung of the ladder: edit the script and the plan below moves with it.
const SCRIPT = `Satu triliun rupiah, pecahan seratus ribu. Kalau ditumpuk, setinggi apa? Setinggi orang dewasa, itu baru
satu koma tujuh miliar. Setinggi rumah, delapan miliar. Setinggi Monas, baru seratus tiga puluh dua miliar. Gedung
tertinggi di dunia pun masih kurang. Satu triliun itu tingginya sekitar satu kilometer.`;
const S = voice(SCRIPT, null, { wps: 3 });
const CAPS = S.caps();
/** One name per beat: where the voice NAMES each reference, and where it gives the answer. */
const T = {
  orang: S.at("orang dewasa"), rumah: S.at("rumah"), monas: S.at("Monas"), gedung: S.at("Gedung tertinggi"),
  lewat: S.at("Satu triliun itu"), km: S.at("satu kilometer"),
};
export const SKALA_SECONDS = Math.round((S.end + 2.4) * 10) / 10;
const GROW = 1.8; // the longest a growth lasts
/** When the growth toward the reference named at `next` begins: its hold keeps at least 40 % of the time since `prev`. */
const from = (prev: number, next: number) => next - Math.min(GROW, (next - prev) * 0.6);
/** A reference rises out of the floor in the last 40 % of the growth toward it: [start, seconds]. */
const rise = (prev: number, next: number): [number, number] => { const g = next - from(prev, next); return [next - 0.4 * g, 0.34 * g]; };
const CARD = T.km + 0.6; // the answer card comes in once the counter has shown the full amount and gone

// ---- facts (metres) ------------------------------------------------------------------------------------------
const NOTE = { w: 0.151, d: 0.065, sheet: 0.0001 }; // Rp100.000: 151 × 65 mm, one sheet ≈ 0.1 mm
const TOTAL_SHEETS = 10_000_000; // Rp1.000.000.000.000 / Rp100.000
const FULL = TOTAL_SHEETS * NOTE.sheet; // 1 000 m
const PERSON = { x: 0.7, z: -0.25, h: 1.7 };
const HOUSE = { x: 7.6, z: -7, w: 5.8, d: 7.5, wall: 4.9, roof: 3.1 }; // 8 m to the ridge
const MONAS = { x: 60, z: -26, h: 132 };
const TOWER = { x: 330, z: -150, h: 828 };

// ---- staging (world units) -----------------------------------------------------------------------------------
const STAGE: Plinth = { top: -9.6, r: 17, h: 0.9, ring: false };
const U = 14; // the framed height always occupies U world units
// ---- skin: the creator's ciri (src/ciri.json → core/film/ciri.ts; seed 0 = the house look, the first entry) ----------
// One accent (the subject, the numbers, the spoken word) and the studio tint that goes with it. A pinned "aksen" in
// ciri.json (a name here, or a 6-digit hex deep enough to read as type on the pearl studio) wins over the seed.
const SKINS: Record<string, { aksen: string; tint: [number, number, number] }> = {
  merah: { aksen: "#c8323f", tint: [1, 0.86, 0.84] }, biru: { aksen: "#2b5fc4", tint: [0.84, 0.9, 1] }, hijau: { aksen: "#1d8a5a", tint: [0.84, 0.96, 0.88] },
  ungu: { aksen: "#7446c2", tint: [0.9, 0.86, 1] }, jingga: { aksen: "#d0611c", tint: [1, 0.9, 0.78] }, magenta: { aksen: "#b8327f", tint: [1, 0.86, 0.93] },
};
const hex2 = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => `#${hex2(a).map((v, i) => Math.round(v * (1 - k) + hex2(b)[i] * k).toString(16).padStart(2, "0")).join("")}`;
const SKIN = ciri("skala").named("aksen", SKINS, 1, (v) => (/^#[0-9a-f]{6}$/i.test(v) ? { aksen: v, tint: hex2(v).map((c) => 0.8 + (0.2 * c) / 255) as [number, number, number] } : undefined));
const ACC = SKIN.value.aksen;
// the stylised note in the accent: paper edge, its light and dark sheets, the face gradient (house red = the pilot's own)
const PAPER = SKIN.name === "merah" ? { base: "#d4434f", light: "#e7737b", dark: "#b92f3b", a: "#e2525c", b: "#b72c3a" }
  : { base: mix(ACC, "#ffffff", 0.08), light: mix(ACC, "#ffffff", 0.32), dark: mix(ACC, "#000000", 0.1), a: mix(ACC, "#ffffff", 0.14), b: mix(ACC, "#000000", 0.1) };
const LOOK: StudioLook = { ...NEUTRAL_LOOK, envRotation: 0.6, keyAz: (-28 * Math.PI) / 180, keyEl: (58 * Math.PI) / 180, tint: SKIN.value.tint, tintAmount: 0.22 };

// ---- the plan: the ladder keyed from the script -----------------------------------------------------------------------
// time · log10(stack m) · log10(framed m) · target-x share · target-y share · azimuth · elevation
// Each rung: the stack is LEVEL with the reference at the moment the voice names it (T.x), holds while that sentence is
// read, then grows toward the next one — so "the voice names the reference on the hold" is true by construction.
const L = Math.log10;
const PLAN = keys(
  [0, -2, L(0.24), 0.04, 0.16, -16, 24],
  [from(0, T.orang), -2, L(0.24), 0.04, 0.16, -13, 21, "hold"], // the unit, while the question is asked
  [T.orang, L(1.7), L(2.5), 0.2, 0.47, -10, 7],
  [from(T.orang, T.rumah), L(1.7), L(2.5), 0.2, 0.47, -9, 6.5, "hold"],
  [T.rumah, L(8), L(11.5), 0.34, 0.47, -6, 6],
  [from(T.rumah, T.monas), L(8), L(11.5), 0.34, 0.47, -5, 6, "hold"],
  [T.monas, L(132), L(178), 0.2, 0.47, -2, 7],
  [from(T.monas, T.gedung), L(132), L(178), 0.2, 0.47, -1, 7.5, "hold"],
  [T.gedung, L(828), L(1090), 0.2, 0.47, 3, 8],
  [T.lewat, L(828), L(1090), 0.2, 0.47, 3.5, 8.2, "hold"], // the record, held until the answer sentence starts
  [T.km, L(FULL), L(1330), 0.18, 0.47, 5, 8.6], // past it, arriving on "satu kilometer"
  [SKALA_SECONDS, L(FULL), L(1420), 0.16, 0.47, 8, 9.2],
);
// the references: `at` = when the voice names it. Each rises during the growth toward it; its label shows from `at`
// until just before the next one is named (one label at a time).
const REFS = [
  { id: "orang", label: "Orang", sub: "1,7 m", p: [PERSON.x, PERSON.h, PERSON.z], at: T.orang },
  { id: "rumah", label: "Rumah", sub: "8 m", p: [HOUSE.x, HOUSE.wall + HOUSE.roof, HOUSE.z], at: T.rumah },
  { id: "monas", label: "Monas", sub: "132 m", p: [MONAS.x, MONAS.h, MONAS.z], at: T.monas },
  { id: "gedung", label: "Gedung tertinggi dunia", sub: "828 m", p: [TOWER.x, TOWER.h, TOWER.z], at: T.gedung },
].map((r, i, all) => ({ ...r, a: r.at + 0.1, b: i + 1 < all.length ? all[i + 1].at - 0.45 : SKALA_SECONDS + 1, rise: rise(i ? all[i - 1].at : 0, r.at) }));
const at = (t: number) => {
  const [lh, lH, tx, ty, az, el] = sample(PLAN, t);
  const h = 10 ** lh, H = 10 ** lH;
  return { h, H, s: U / H, tx, ty, az, el };
};

// ---- materials -----------------------------------------------------------------------------------------------
const paperStripes = () => {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = PAPER.base; g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 4) { g.fillStyle = y % 8 ? PAPER.light : PAPER.dark; g.fillRect(0, y, 64, 1); }
  g.fillStyle = "#f1e6d8"; g.fillRect(0, 28, 64, 8); // the paper strap of one 100-sheet bundle
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
};
const noteFace = () => {
  // a stylised note: colour, number and margins only — no portrait, emblem or security art of a real note
  const c = document.createElement("canvas");
  c.width = 604; c.height = 260;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 604, 260);
  grd.addColorStop(0, PAPER.a); grd.addColorStop(1, PAPER.b);
  g.fillStyle = grd; g.fillRect(0, 0, 604, 260);
  g.strokeStyle = "rgba(255,240,230,0.55)"; g.lineWidth = 6; g.strokeRect(14, 14, 576, 232);
  g.fillStyle = "rgba(255,240,230,0.18)";
  for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(150, 130, 20 + i * 11, 0, Math.PI * 2); g.lineWidth = 2; g.strokeStyle = "rgba(255,240,230,0.16)"; g.stroke(); }
  g.fillStyle = "#fff4ea"; g.font = "700 74px sans-serif"; g.textAlign = "right"; g.fillText("100.000", 570, 150);
  g.font = "600 26px sans-serif"; g.fillText("SERATUS RIBU", 570, 196);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
};
const std = (color: string, o: Partial<{ roughness: number; metalness: number; map: CanvasTexture; emissive: string; emissiveIntensity: number }> = {}) =>
  new MeshStandardMaterial({ color: new Color(color), roughness: o.roughness ?? 0.6, metalness: o.metalness ?? 0, map: o.map, emissive: new Color(o.emissive ?? "#000000"), emissiveIntensity: o.emissiveIntensity ?? 0 });

// ---- objects (built in metres; a parent group applies the world scale) -----------------------------------------
const Stack: React.FC<{ h: number; s: number; markW: number }> = ({ h, s, markW }) => {
  const m = useMemo(() => {
    const side = paperStripes();
    const top = noteFace();
    const sideMat = std("#ffffff", { map: side, roughness: 0.72 });
    const topMat = std("#ffffff", { map: top, roughness: 0.62 });
    return { side, sideMat, topMat, box: new BoxGeometry(1, 1, 1), mark: new MeshBasicMaterial({ color: new Color(ACC).multiplyScalar(1.6), toneMapped: false }), cap: new SphereGeometry(1, 24, 16) };
  }, []);
  const mats = useMemo<Material[]>(() => [m.sideMat, m.sideMat, m.topMat, m.sideMat, m.sideMat, m.sideMat], [m]);
  useLayoutEffect(() => {
    m.side.repeat.set(1, Math.max(1, h / 0.01)); // one strap per bundle of 100 sheets (1 cm)
  });
  const real = NOTE.w * s;
  const mark = markW > real ? remap(markW / Math.max(real, 1e-6), 1, 2.2) : 0; // fades in as the true width falls under ~3 px
  return (
    <>
      <mesh geometry={m.box} material={mats} position={[0, (h * s) / 2, 0]} scale={[NOTE.w * s, h * s, NOTE.d * s]} castShadow receiveShadow />
      {mark > 0 ? (
        <>
          <mesh geometry={m.box} material={m.mark} layers={FX_LAYER} position={[0, (h * s) / 2, 0]} scale={[markW, h * s, markW]} renderOrder={2} visible={mark > 0.02} />
          <mesh geometry={m.cap} material={m.mark} layers={FX_LAYER} position={[0, h * s, 0]} scale={markW * 1.9 * mark} />
        </>
      ) : null}
    </>
  );
};

const Person: React.FC = () => {
  // an architectural scale figure: neutral, proportioned to 1,7 m, readable at any size
  const g = useMemo(() => ({
    torso: new CapsuleGeometry(0.17, 0.42, 8, 24), hips: new CapsuleGeometry(0.15, 0.08, 8, 24),
    head: new SphereGeometry(0.115, 32, 20), neck: new CylinderGeometry(0.05, 0.055, 0.08, 16),
    leg: new CapsuleGeometry(0.07, 0.7, 6, 16), arm: new CapsuleGeometry(0.05, 0.56, 6, 16),
    shirt: std("#2f7f86", { roughness: 0.75 }), pants: std("#2b3134", { roughness: 0.8 }), skin: std("#c99a78", { roughness: 0.65 }),
  }), []);
  return (
    <group>
      <mesh geometry={g.leg} material={g.pants} position={[-0.09, 0.44, 0]} castShadow />
      <mesh geometry={g.leg} material={g.pants} position={[0.09, 0.44, 0]} castShadow />
      <mesh geometry={g.hips} material={g.pants} position={[0, 0.9, 0]} scale={[1.05, 1, 0.75]} castShadow />
      <mesh geometry={g.torso} material={g.shirt} position={[0, 1.2, 0]} scale={[1.1, 1, 0.68]} castShadow />
      <mesh geometry={g.arm} material={g.shirt} position={[-0.25, 1.13, 0]} rotation={[0, 0, -0.08]} castShadow />
      <mesh geometry={g.arm} material={g.shirt} position={[0.25, 1.13, 0]} rotation={[0, 0, 0.08]} castShadow />
      <mesh geometry={g.neck} material={g.skin} position={[0, 1.47, 0]} castShadow />
      <mesh geometry={g.head} material={g.skin} position={[0, 1.585, 0]} castShadow />
    </group>
  );
};

const House: React.FC = () => {
  const g = useMemo(() => {
    const roof = new CylinderGeometry(1, 1, 1, 3, 1);
    return { box: new BoxGeometry(1, 1, 1), roof, wall: std("#efe6d6", { roughness: 0.85 }), tile: std("#b4553a", { roughness: 0.7 }), dark: std("#2d3436", { roughness: 0.4 }) };
  }, []);
  const { w, d, wall, roof } = HOUSE;
  return (
    <group>
      <mesh geometry={g.box} material={g.wall} position={[0, wall / 2, 0]} scale={[w, wall, d]} castShadow receiveShadow />
      {/* gable roof: a triangular prism along the depth */}
      <mesh geometry={g.roof} material={g.tile} position={[0, wall + roof / 3, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[(w * 1.12) / 1.732, d * 1.06, roof / 1.5]} castShadow />
      <mesh geometry={g.box} material={g.dark} position={[-1.2, 1.1, d / 2 + 0.01]} scale={[1.1, 2.2, 0.05]} />
      <mesh geometry={g.box} material={g.dark} position={[1.5, 2.6, d / 2 + 0.01]} scale={[1.5, 1.2, 0.05]} />
    </group>
  );
};

const Monas: React.FC = () => {
  const g = useMemo(() => ({
    base: new CylinderGeometry(27, 32, 3, 4, 1),
    cup: new CylinderGeometry(22, 14, 14, 4, 1),
    shaft: new CylinderGeometry(4.2, 6.2, 100, 4, 1),
    deck: new CylinderGeometry(6.6, 5.2, 3.5, 4, 1),
    flame: new ConeGeometry(3.4, 12, 18, 1),
    stone: std("#e9e3d6", { roughness: 0.75 }),
    gold: std("#d8a838", { roughness: 0.28, metalness: 1 }),
  }), []);
  const q = Math.PI / 4;
  return (
    <group>
      <mesh geometry={g.base} material={g.stone} position={[0, 1.5, 0]} rotation={[0, q, 0]} castShadow receiveShadow />
      <mesh geometry={g.cup} material={g.stone} position={[0, 10, 0]} rotation={[0, q, 0]} castShadow receiveShadow />
      <mesh geometry={g.shaft} material={g.stone} position={[0, 67, 0]} rotation={[0, q, 0]} castShadow />
      <mesh geometry={g.deck} material={g.stone} position={[0, 118.7, 0]} rotation={[0, q, 0]} castShadow />
      <mesh geometry={g.flame} material={g.gold} position={[0, 126.5, 0]} castShadow />
    </group>
  );
};

const Tower: React.FC = () => {
  // a generic stepped super-tall tower (not a copy of a real building's plan or facade)
  const g = useMemo(() => {
    const tiers = [
      [34, 40, 150], [28, 34, 140], [22, 28, 130], [16, 22, 120], [10, 16, 100], [6, 10, 70],
    ].map(([rt, rb, h]) => ({ geo: new CylinderGeometry(rt, rb, h, 6, 1), h }));
    return { tiers, spire: new ConeGeometry(4, 118, 12, 1), glass: std("#b7c7cf", { roughness: 0.22, metalness: 0.55 }), steel: std("#c9ced1", { roughness: 0.3, metalness: 1 }) };
  }, []);
  let y = 0;
  return (
    <group>
      {g.tiers.map((tier, i) => {
        const yy = y + tier.h / 2;
        y += tier.h;
        return <mesh key={i} geometry={tier.geo} material={g.glass} position={[0, yy, 0]} rotation={[0, i * 0.18, 0]} castShadow receiveShadow />;
      })}
      <mesh geometry={g.spire} material={g.steel} position={[0, 710 + 59, 0]} castShadow />
    </group>
  );
};

/** A landmark at real metres under the current world scale. `rise` (0…1) grows it out of the floor just before its
 *  turn, so a big neighbour never looms in from the frame edge while the camera is still close. */
const Placed: React.FC<{ x: number; z: number; s: number; rise?: number; children: React.ReactNode }> = ({ x, z, s, rise = 1, children }) => (
  <group position={[x * s, STAGE.top, z * s]} scale={[s, s * Math.max(rise, 1e-3), s]} visible={rise > 0.001 && Math.hypot(x * s, z * s) < 60}>
    {children}
  </group>
);
const riseAt = (t: number, [a, d]: [number, number]) => ease.out(remap(t, a, a + d));

// ---- text ----------------------------------------------------------------------------------------------------
const id = (n: number) => Math.round(n).toLocaleString("id-ID");
const metres = (h: number) => (h < 1 ? `${(h * 100).toLocaleString("id-ID", { maximumFractionDigits: h < 0.1 ? 1 : 0 })} cm` : h < 10 ? `${h.toLocaleString("id-ID", { maximumFractionDigits: 1 })} m` : `${id(h)} m`);
const win = (t: number, a: number, b: number, f = 0.35) => Math.min(ease.inOut(remap(t, a, a + f)), 1 - ease.inOut(remap(t, b - f, b)));

// sound (shared engine), every cue from a time the picture already uses: a whoosh as each reference rises, a pop on its
// label, a riser while the stack passes the record, a boom on the answer
const SOUND = {
  duration: SKALA_SECONDS, place: "studio" as const,
  music: [{ t: 0, mood: "penasaran" as const }, { t: T.monas, mood: "kagum" as const }],
  cues: [
    { t: S.times[0], kind: "click" as const },
    ...REFS.map((r) => ({ t: r.rise[0] + 0.25, kind: "whoosh" as const, g: -3 })),
    ...REFS.map((r) => ({ t: r.a, kind: "pop" as const, g: -2 })),
    { t: T.lewat, kind: "riser" as const, dur: CARD - T.lewat, g: -4 },
    { t: CARD, kind: "boom" as const },
  ],
};

/** Captions in SKALA's restrained voice: one quiet line under the counter, no chip; said words in ink, the spoken word in the accent. */
const Captions: React.FC<{ t: number; top: number }> = ({ t, top }) => {
  const cap = [...CAPS].reverse().find((c) => t >= c.a - 0.05 && t < c.b + 0.15) as (Cap & { at?: number[] }) | undefined;
  if (!cap) return null;
  const words = cap.text.split(" ");
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontSize: 38, fontWeight: 500, lineHeight: 1.25, opacity: win(t, cap.a - 0.05, cap.b + 0.15, 0.1) }}>
      {words.map((wd, i) => {
        const s = cap.at?.[i] ?? cap.a + ((cap.b - cap.a) * i) / words.length;
        const on = t >= s && t < (cap.at?.[i + 1] ?? cap.b + 0.15);
        return <span key={i} style={{ display: "inline-block", margin: "0 5px", color: on ? ACC : t >= s ? INK : INK_SOFT, opacity: t >= s ? 1 : 0.6 }}>{wd}</span>;
      })}
    </div>
  );
};

export const Skala: React.FC = () => {
  useSoundPlan(SOUND);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const P = at(t);
  const dist = 36;
  const target: [number, number, number] = [P.tx * U, STAGE.top + P.ty * U, 0];
  const rig = keys([0, target[0], target[1], target[2], P.az, P.el, dist, 36]);
  const shot0 = shotAt(rig, 0, { aperture: 0.00045, maxBlur: 0.0025, exposure: 1.02 });
  const shot = width > height ? { ...shot0, fov: wideFov(shot0.fov) } : shot0;
  // world units per pixel at the stack: the marker never gets thinner than ~3 px
  const wpp = (2 * dist * Math.tan(((shot.fov / 2) * Math.PI) / 180)) / height;
  const markW = 3 * wpp;

  const amount = Math.min(P.h, FULL) / FULL * 1e12;
  const sheets = Math.min(P.h / NOTE.sheet, TOTAL_SHEETS);
  const end = ease.inOut(remap(t, CARD, CARD + 0.8));
  const live = 1 - ease.inOut(remap(t, CARD - 0.3, CARD + 0.1)); // counter, readout and ruler leave before the card arrives
  const marks = REFS;

  return (
    <Stage3D
      overlay={(_k, Lay) => {
        const proj = projector(shot, Lay.w, Lay.h);
        const topY = Lay.wide ? 40 : 150;
        const capY = (Lay.wide ? 236 : 372) + (1 - live) * (Lay.wide ? 110 : 130); // the caption line: under the counter, then (moved before the card arrives) under the answer card
        const stackLabel = win(t, T.monas + 0.3, SKALA_SECONDS + 1) * live;
        const stackLabelY = proj(new Vector3(0, STAGE.top + Math.min(P.h, 600) * P.s * 0.55, 0))[1];
        return (
          <div style={{ position: "absolute", inset: 0, fontFamily: FONT, color: INK }}>
            {/* counter */}
            <div style={{ position: "absolute", top: topY, left: 0, right: 0, textAlign: "center", opacity: ease.inOut(remap(t, 0.2, 0.9)) * live }}>
              <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: "0.32em", paddingLeft: "0.32em", color: INK_SOFT }}>PECAHAN RP100.000</div>
              <div style={{ fontSize: 88, fontWeight: 300, marginTop: 10, color: ACC, fontVariantNumeric: "tabular-nums" }}>Rp{id(Math.max(amount, 1e7))}</div>
              <div style={{ fontSize: 30, fontWeight: 500, marginTop: 8, color: INK_SOFT, fontVariantNumeric: "tabular-nums" }}>{id(Math.max(sheets, 100))} lembar</div>
            </div>
            {/* height readout */}
            <div style={{ position: "absolute", bottom: Lay.wide ? 50 : 210, left: 0, right: 0, textAlign: "center", opacity: ease.inOut(remap(t, 0.5, 1.2)) * live }}>
              <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "0.3em", paddingLeft: "0.3em", color: INK_SOFT }}>TINGGI TUMPUKAN</div>
              <div style={{ fontSize: 104, fontWeight: 200, fontVariantNumeric: "tabular-nums" }}>{metres(P.h)}</div>
            </div>
            {/* SKALA signature: a decade ruler beside the stack (1 cm … 1 km), projected from real heights */}
            {(() => {
              const o = ease.inOut(remap(t, 0.6, 1.4)) * live;
              if (o <= 0.01) return null;
              const ticks = [[0.01, "1 cm"], [0.1, "10 cm"], [1, "1 m"], [10, "10 m"], [100, "100 m"], [1000, "1 km"]] as const;
              const [bx, by] = proj(new Vector3(0, STAGE.top, 0));
              const left = Math.max(Lay.wide ? 80 : 46, bx - (Lay.wide ? 260 : 190));
              return ticks.map(([m, label]) => {
                const [, y] = proj(new Vector3(0, STAGE.top + m * P.s, 0));
                const gap = by - y; // pixels above the floor
                const fadeLow = remap(gap, 20, 70); // too close to the floor or the previous tick
                const fadeHigh = 1 - remap(y, capY + 68, capY + 28); // under the counter and the caption line
                const clear = stackLabel > 0.01 ? remap(Math.abs(y - stackLabelY), 50, 90) : 1; // keep off the stack label
                const k = o * fadeLow * fadeHigh * clear;
                if (k <= 0.01 || y > by) return null;
                return (
                  <div key={label} style={{ position: "absolute", left, top: y, transform: "translateY(-50%)", display: "flex", alignItems: "center", gap: 10, opacity: k }}>
                    <div style={{ fontSize: 24, fontWeight: 600, color: INK_SOFT, width: 92, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{label}</div>
                    <div style={{ width: 34, height: 2, background: INK_SOFT }} />
                  </div>
                );
              });
            })()}
            {/* landmark labels: one at a time, pinned to the projected top */}
            {marks.map((m) => {
              const o = win(t, m.a, m.b) * (1 - end * (m.id === "gedung" ? 0 : 1));
              if (o <= 0.01) return null;
              const [x, y] = proj(new Vector3(m.p[0] * P.s, STAGE.top + m.p[1] * P.s, m.p[2] * P.s));
              return (
                <div key={m.id} style={{ position: "absolute", left: x, top: y - 18, transform: "translate(-50%, -100%)", textAlign: "center", opacity: o, whiteSpace: "nowrap" }}>
                  <div style={{ fontSize: 34, fontWeight: 600 }}>{m.label}</div>
                  <div style={{ fontSize: 30, fontWeight: 400, color: INK_SOFT }}>{m.sub}</div>
                  <div style={{ width: 2, height: 26, background: INK_SOFT, margin: "8px auto 0" }} />
                </div>
              );
            })}
            {/* the marker line is labelled as what it is */}
            {(() => {
              const o = stackLabel;
              if (o <= 0.01) return null;
              const [x] = proj(new Vector3(0, STAGE.top, 0));
              const y = stackLabelY;
              return (
                <div style={{ position: "absolute", left: x - 26, top: y, transform: "translate(-100%, -50%)", textAlign: "right", opacity: o, fontSize: 28, lineHeight: 1.25 }}>
                  <div style={{ fontWeight: 600, color: ACC }}>tumpukan uang</div>
                  <div style={{ color: INK_SOFT }}>lebarnya cuma 15 cm</div>
                </div>
              );
            })()}
            {/* end card */}
            <div style={{ position: "absolute", top: Lay.wide ? 60 : 170, left: 70, right: 70, textAlign: "center", opacity: end }}>
              <div style={{ fontSize: 40, fontWeight: 600, color: INK_SOFT }}>Rp1 triliun ditumpuk</div>
              <div style={{ fontSize: 150, fontWeight: 200, color: ACC, lineHeight: 1.05 }}>± 1 km</div>
              <div style={{ fontSize: 38, fontWeight: 500, marginTop: 10 }}>lebih tinggi dari gedung tertinggi di dunia</div>
            </div>
            <div style={{ position: "absolute", bottom: Lay.wide ? 30 : 120, left: 0, right: 0, textAlign: "center", opacity: end, fontSize: 24, color: INK_SOFT }}>
              10 juta lembar × tebal ±0,1 mm
            </div>
            <Captions t={t} top={capY} />
          </div>
        );
      }}
    >
      <Studio look={LOOK} plinth={STAGE} blob={{ x: 0, z: 0, sx: 4, sz: 4, rot: 0, opacity: 0.12 }} />
      <Placed x={0} z={0} s={P.s}>
        <group scale={1 / P.s}>
          <Stack h={P.h} s={P.s} markW={markW} />
        </group>
      </Placed>
      <Placed x={PERSON.x} z={PERSON.z} s={P.s} rise={riseAt(t, REFS[0].rise)}><Person /></Placed>
      <Placed x={HOUSE.x} z={HOUSE.z} s={P.s} rise={riseAt(t, REFS[1].rise)}><House /></Placed>
      <Placed x={MONAS.x} z={MONAS.z} s={P.s} rise={riseAt(t, REFS[2].rise)}><Monas /></Placed>
      <Placed x={TOWER.x} z={TOWER.z} s={P.s} rise={riseAt(t, REFS[3].rise)}><Tower /></Placed>
      <CameraRig shot={shot} />
      <Post shot={shot} frame={frame} aoRadius={0.4} />
    </Stage3D>
  );
};
