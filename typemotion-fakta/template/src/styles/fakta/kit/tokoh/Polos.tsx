import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * The plain person of this style: a round head with skin, hair and a face that acts, a body of
 * one colour, limbs of one line. Not a mascot: everyone in these videos is drawn this way.
 *
 * Drawn in code on a canvas, 512 x 640, the ground at y 620, and stood in the 3D room as a
 * lit plane that throws its own shadow. A pose is plain numbers, so two poses can be mixed.
 */

const W = 512;
const H = 640;
const GROUND = 620;
const TALL = 566;
const INK = "#1E1412";

type Ctx = CanvasRenderingContext2D;
type P = readonly [number, number];

export type Eyes = "dot" | "wide" | "squint" | "closed" | "happy" | "tired" | "half" | "angry" | "smug";
export type Mouth = "flat" | "smile" | "open" | "grimace" | "o" | "grin" | "frown" | "smirk" | "yawn" | "teeth" | "wavy" | "scream";

export type PolosPose = {
  /** Hands, on the canvas. The left hand is the canvas left. */
  readonly handL: P;
  readonly handR: P;
  /** Feet, on the ground line: x only. */
  readonly footL: number;
  readonly footR: number;
  /** Radians. The whole body leans, the head tilts on top of it. */
  readonly lean: number;
  readonly headTilt: number;
  /** The head's own shift, for a recoil or a peer forward. */
  readonly headDx: number;
  readonly headDy: number;
  /** Where the eyes look, -1 to 1 each way. */
  readonly look: P;
  /** Brow angle: plus is worried, minus is cross. 0 hides nothing, the brows are always drawn. */
  readonly brow: number;
  readonly eyes: Eyes;
  readonly mouth: Mouth;
  /** What the right hand holds. */
  readonly holds?: "phone" | "bat" | "key" | "keys" | "mug" | "suitcase" | "karcis" | "sandal" | "kunciInggris" | "peluit" | "kaleng" | "uang" | "belanjaan" | "pel" | "paket" | "kopi" | "keripik" | "keripikKempis" | "keripikBuka";
  /** How high each foot is lifted off the ground, in canvas px. */
  readonly liftL?: number;
  readonly liftR?: number;
  /** Seated: the knees come forward and the shins go down. */
  readonly sit?: boolean;
  /** The hips drop this far, canvas px: the knees bend to keep the feet down. */
  readonly crouch?: number;
  /** The hips slide sideways, canvas px: weight on one leg. */
  readonly hipDx?: number;
  /** Spine curve, canvas px: plus bows the back out to the canvas right. */
  readonly bend?: number;
  /** Squash and stretch, about -0.3 to 0.3: plus is tall and thin. Volume is kept. */
  readonly squash?: number;
  /** Head turn, -1 to 1: the face slides round the head. Defaults from the look. */
  readonly turn?: number;
  /** Seen from behind: no face. */
  readonly back?: boolean;
  /** Drawing number: lines wobble a hair from one drawing to the next, as hand drawing does. */
  readonly boil?: number;
  /** Upper lids, 0 open to 1 shut: overrides what the eye kind gives. A blink is lid 1. */
  readonly lid?: number;
  /** Brows raised this far, canvas px. */
  readonly browUp?: number;
  /** Seen from the front: feet point at the camera and the legs stay under the hips. */
  readonly view?: "front" | "side";
  /** A sweat drop on the forehead. */
  readonly sweat?: boolean;
  /** Weightless or falling: the hair stands up, 0 to 1. */
  readonly hairUp?: number;
  /** Comic melting in the heat, 0 to 1: drips, sweat, a puddle, steam. */
  readonly melt?: number;
};

/** What makes one person look like themselves. */
export type Look = {
  readonly body: string;
  readonly hat?: "beanie" | "police";
  /** A black band across the eyes. */
  readonly mask?: boolean;
  readonly pony?: boolean;
  readonly mustache?: boolean;
  /** Knit lines down the body, for a sweater. */
  readonly knit?: boolean;
  /** Buttons and a pocket, for a shirt. */
  readonly buttons?: boolean;
  /** The colour of the suitcase they pull, when they pull one. */
  readonly bag?: string;
  /** Skin colour. */
  readonly skin?: string;
  readonly hair?: Hair;
  readonly glasses?: boolean;
  /** Pink cheeks, off unless asked for. */
  readonly blush?: boolean;
  /** Shoe colour. */
  readonly shoes?: string;
  /* ---- Kostum peran (langsung terbaca dari jauh) ---- */
  /**
   * Topi universal: topi pet petugas/pilot (lencana emas), helm proyek, topi koki putih tinggi.
   * Tanpa atribut yang terlalu lokal (peci, blangkon, caping, kerudung, sarung sudah dihapus dari kit).
   */
  readonly topi?: "pet" | "helm" | "koki";
  /** Warna topi pet/helm. */
  readonly topiWarna?: string;
  /** Kaus belang hitam-putih (pencuri). Warna badan jadi putih. */
  readonly belang?: boolean;
  /** Rompi warna ini dengan dua garis reflektif (tukang parkir, petugas jalan). Baju di tengah = `body`. */
  readonly rompi?: string;
  /** Seragam: saku, papan nama, tanda pangkat di bahu, ikat pinggang. */
  readonly seragam?: boolean;
  /** Dasi warna ini. */
  readonly dasi?: string;
  /** Jenggot warna ini (kakek: putih). */
  readonly jenggot?: string;
  /** Celemek warna ini (pedagang, juru masak). */
  readonly celemek?: string;
  /** Warna alas kaki kiri saja (mis. warna kulit = kaki telanjang, sandal sebelah). */
  readonly sepatuKiri?: string;
  /** Jas warna ini di atas kemeja `body` (bos, pegawai kantor). Pakai dengan `dasi`. */
  readonly jas?: string;
};

export const STAND: PolosPose = { handL: [156, 440], handR: [356, 440], footL: 218, footR: 294, lean: 0, headTilt: 0, headDx: 0, headDy: 0, look: [0, 0], brow: 0, eyes: "dot", mouth: "flat" };

export const POSES = {
  stand: STAND,
  /** Hears their own voice note. */
  cringe: { ...STAND, handR: [338, 250], handL: [150, 380], lean: -0.05, headTilt: -0.16, headDx: -22, headDy: 6, look: [0.7, 0.1], brow: 0.5, eyes: "squint", mouth: "grimace", holds: "phone" },
  /** Reads the phone, calm. */
  phone: { ...STAND, handR: [330, 330], handL: [160, 430], headTilt: 0.08, headDy: 8, look: [0.5, 0.8], eyes: "dot", mouth: "flat", holds: "phone" },
  shock: { ...STAND, handL: [96, 250], handR: [416, 250], headDy: -12, look: [0, 0], brow: 0.3, eyes: "wide", mouth: "o" },
  proud: { ...STAND, handL: [176, 372], handR: [336, 372], lean: 0.03, headTilt: 0.06, headDy: -6, brow: -0.2, eyes: "happy", mouth: "grin" },
  talk: { ...STAND, handR: [392, 300], handL: [160, 430], headTilt: 0.05, look: [0.3, 0], eyes: "dot", mouth: "open" },
} satisfies Record<string, PolosPose>;

const line = (c: Ctx, width: number, color = INK) => {
  c.lineWidth = width;
  c.strokeStyle = color;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.stroke();
};

const phone = (c: Ctx, at: P, glow: number) => {
  c.save();
  c.translate(at[0] + 6, at[1] - 34);
  c.rotate(-0.16);
  c.beginPath();
  c.roundRect(-24, -44, 48, 88, 10);
  c.fillStyle = "#2B2A33";
  c.fill();
  line(c, 7);
  c.beginPath();
  c.roundRect(-17, -36, 34, 66, 5);
  c.fillStyle = `rgb(${Math.round(120 + 135 * glow)}, ${Math.round(190 + 60 * glow)}, 255)`;
  c.fill();
  c.restore();
};

const bat = (c: Ctx, at: P, turn: number) => {
  c.save();
  c.translate(at[0], at[1]);
  c.rotate(turn);
  c.beginPath();
  c.moveTo(-7, 30);
  c.lineTo(-13, -150);
  c.quadraticCurveTo(0, -176, 13, -150);
  c.lineTo(7, 30);
  c.closePath();
  c.fillStyle = "#B9844E";
  c.fill();
  line(c, 7);
  c.beginPath();
  c.moveTo(-4, -140);
  c.lineTo(-2, -40);
  line(c, 5, "rgba(255,240,210,0.6)");
  c.restore();
};

const key = (c: Ctx, at: P, n: number) => {
  for (let i = 0; i < n; i++) {
    c.save();
    c.translate(at[0] + 4 + i * 14, at[1] - 22 - i * 6);
    c.rotate(-0.5 + i * 0.5);
    c.beginPath();
    c.arc(0, 0, 14, 0, Math.PI * 2);
    c.moveTo(0, 14);
    c.lineTo(0, 56);
    c.moveTo(0, 44);
    c.lineTo(10, 44);
    c.moveTo(0, 54);
    c.lineTo(12, 54);
    c.fillStyle = "#F2C14E";
    c.fill();
    line(c, 6);
    c.restore();
  }
};

const mug = (c: Ctx, at: P) => {
  c.beginPath();
  c.roundRect(at[0] - 6, at[1] - 52, 44, 50, 8);
  c.fillStyle = "#FFFFFF";
  c.fill();
  line(c, 7);
  c.beginPath();
  c.arc(at[0] + 40, at[1] - 28, 12, -1.3, 1.3);
  line(c, 7);
  c.beginPath();
  c.moveTo(at[0] + 8, at[1] - 64);
  c.quadraticCurveTo(at[0] + 2, at[1] - 76, at[0] + 10, at[1] - 88);
  c.moveTo(at[0] + 24, at[1] - 62);
  c.quadraticCurveTo(at[0] + 18, at[1] - 74, at[0] + 26, at[1] - 86);
  line(c, 5, "rgba(255,255,255,0.8)");
};

/** Karcis parkir kecil dengan tepi sobekan zig-zag di bawah. */
const karcis = (c: Ctx, at: P) => {
  c.save();
  c.translate(at[0] + 4, at[1] - 40);
  c.rotate(-0.12);
  c.beginPath();
  c.moveTo(-26, -34);
  c.lineTo(26, -34);
  c.lineTo(26, 26);
  for (let i = 0; i <= 6; i++) c.lineTo(26 - (i * 52) / 6, 26 + (i % 2 ? 9 : 0));
  c.closePath();
  c.fillStyle = "#FFE9A6";
  c.fill();
  line(c, 5);
  c.fillStyle = "#C8322A";
  c.fillRect(-18, -26, 36, 10);
  c.fillStyle = "#3A3030";
  for (let i = 0; i < 3; i++) c.fillRect(-18, -8 + i * 10, 36 - i * 8, 4);
  c.restore();
};

/** Sandal jepit dipegang di tali. */
const sandal = (c: Ctx, at: P) => {
  c.save();
  c.translate(at[0] + 8, at[1] - 6);
  c.rotate(0.5);
  c.beginPath();
  c.ellipse(0, 56, 32, 66, 0, 0, Math.PI * 2);
  c.fillStyle = "#2F7FD0";
  c.fill();
  line(c, 6);
  c.beginPath();
  c.moveTo(-22, 44);
  c.lineTo(0, 10);
  c.lineTo(22, 44);
  line(c, 6, "#F4F1E8");
  c.restore();
};

/** Kunci Inggris. */
const kunciInggris = (c: Ctx, at: P) => {
  c.save();
  c.translate(at[0], at[1]);
  c.rotate(-0.7);
  c.beginPath();
  c.roundRect(-8, -110, 16, 110, 6);
  c.fillStyle = "#B8BEC8";
  c.fill();
  line(c, 6);
  c.beginPath();
  c.arc(0, -118, 20, 0.9, Math.PI * 2 + 0.9 - 1.4);
  c.lineWidth = 16;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 9;
  c.strokeStyle = "#C9CED6";
  c.stroke();
  c.restore();
};

/** Peluit di mulut tangan. */
const peluit = (c: Ctx, at: P) => {
  c.beginPath();
  c.roundRect(at[0] - 4, at[1] - 30, 40, 22, 9);
  c.fillStyle = "#D8DCE2";
  c.fill();
  line(c, 5);
  c.beginPath();
  c.arc(at[0] + 28, at[1] - 19, 5, 0, Math.PI * 2);
  c.fillStyle = INK;
  c.fill();
};

/**
 * Bungkus keripik di tangan (merek fiktif): "keripik" gembung berisi gas, "keripikKempis" diremas
 * setengah kosong, "keripikBuka" sobek di atas dengan keripik mengintip. Merah + label kuning.
 */
const keripikTangan = (c: Ctx, at: P, mode: "keripik" | "keripikKempis" | "keripikBuka") => {
  const kempis = mode === "keripikKempis";
  const x = at[0] + 6;
  const top = at[1] - 96;
  const bot = at[1] + 14;
  const mid = (top + bot) / 2;
  const w = kempis ? 30 : 44;
  c.save();
  if (kempis) {
    c.translate(x, mid);
    c.rotate(0.18);
    c.translate(-x, -mid);
  }
  c.beginPath();
  c.moveTo(x - w + 6, top + 8);
  c.quadraticCurveTo(x - w - (kempis ? 2 : 14), mid, x - w + 6, bot - 8);
  if (kempis) {
    c.lineTo(x - 8, bot - 20);
    c.lineTo(x + 6, bot - 6);
  }
  c.lineTo(x + w - 6, bot - 8);
  c.quadraticCurveTo(x + w + (kempis ? 2 : 14), mid, x + w - 6, top + 8);
  if (mode === "keripikBuka") {
    c.lineTo(x + 18, top + 2);
    c.lineTo(x + 6, top + 14);
    c.lineTo(x - 8, top + 1);
    c.lineTo(x - 22, top + 12);
  } else if (kempis) {
    c.lineTo(x + 10, top + 22);
    c.lineTo(x - 6, top + 4);
  }
  c.closePath();
  c.fillStyle = "#D8322A";
  c.fill();
  line(c, 6);
  c.beginPath();
  c.ellipse(x, mid + 4, w * 0.62, 20, -0.08, 0, Math.PI * 2);
  c.fillStyle = "#FFD21F";
  c.fill();
  line(c, 4);
  c.beginPath();
  c.ellipse(x + 2, mid + 4, 12, 8, 0.4, 0, Math.PI * 2);
  c.fillStyle = "#F2B33D";
  c.fill();
  line(c, 3);
  c.strokeStyle = "rgba(255,255,255,0.6)";
  c.lineWidth = 5;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x - w + 14, top + 22);
  c.quadraticCurveTo(x - w + 6, mid - 8, x - w + 12, mid - 20);
  c.stroke();
  c.fillStyle = "#B02A22";
  if (mode !== "keripikBuka") c.fillRect(x - w + 6, top + 4, w * 2 - 12, 9);
  c.fillRect(x - w + 6, bot - 13, w * 2 - 12, 9);
  if (mode === "keripikBuka")
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(x - 12 + i * 12, top + 6 - (i % 2) * 6, 11, 7, -0.5 + i * 0.5, 0, Math.PI * 2);
      c.fillStyle = "#F2C14E";
      c.fill();
      line(c, 3);
    }
  if (kempis) {
    c.strokeStyle = "rgba(30,20,18,0.55)";
    c.lineWidth = 3;
    for (const [a, b, d, e] of [
      [-14, -40, 4, -18],
      [-18, 6, 6, 22],
      [8, -30, 16, -6],
    ]) {
      c.beginPath();
      c.moveTo(x + a, mid + b);
      c.lineTo(x + d, mid + e);
      c.stroke();
    }
  }
  c.restore();
};

/** Tas belanja berisi sayur/roti. */
const belanjaan = (c: Ctx, at: P) => {
  c.beginPath();
  c.moveTo(at[0] - 34, at[1] + 10);
  c.lineTo(at[0] + 34, at[1] + 10);
  c.lineTo(at[0] + 28, at[1] + 86);
  c.lineTo(at[0] - 28, at[1] + 86);
  c.closePath();
  c.fillStyle = "#E8D2A0";
  c.fill();
  line(c, 6);
  c.beginPath();
  c.arc(at[0], at[1] + 10, 20, Math.PI, 0);
  line(c, 5);
  c.beginPath();
  c.ellipse(at[0] - 12, at[1] + 2, 10, 24, -0.3, 0, Math.PI * 2);
  c.fillStyle = "#5FA83A";
  c.fill();
  line(c, 4);
  c.beginPath();
  c.roundRect(at[0] + 2, at[1] - 22, 16, 34, 6);
  c.fillStyle = "#C8823A";
  c.fill();
  line(c, 4);
};

/** Gagang pel dengan kepala pel di bawah. */
const pel = (c: Ctx, at: P) => {
  c.beginPath();
  c.moveTo(at[0] - 10, at[1] - 150);
  c.lineTo(at[0] + 30, at[1] + 150);
  line(c, 9, "#C89A5E");
  c.beginPath();
  c.moveTo(at[0] - 10, at[1] - 150);
  c.lineTo(at[0] + 30, at[1] + 150);
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.beginPath();
  c.ellipse(at[0] + 32, at[1] + 168, 42, 18, 0, 0, Math.PI * 2);
  c.fillStyle = "#E8E6E0";
  c.fill();
  line(c, 5);
};

/** Kotak paket kurir. */
const paket = (c: Ctx, at: P) => {
  c.beginPath();
  c.rect(at[0] - 50, at[1] - 70, 100, 76);
  c.fillStyle = "#C8955A";
  c.fill();
  line(c, 6);
  c.fillStyle = "#E8C88A";
  c.fillRect(at[0] - 8, at[1] - 70, 16, 76);
  c.fillStyle = "#FFFFFF";
  c.fillRect(at[0] + 14, at[1] - 52, 28, 18);
};

/** Gelas kopi kertas. */
const kopi = (c: Ctx, at: P) => {
  c.beginPath();
  c.moveTo(at[0] - 18, at[1] - 60);
  c.lineTo(at[0] + 18, at[1] - 60);
  c.lineTo(at[0] + 14, at[1] - 6);
  c.lineTo(at[0] - 14, at[1] - 6);
  c.closePath();
  c.fillStyle = "#F2EEE6";
  c.fill();
  line(c, 5);
  c.fillStyle = "#8A5A3A";
  c.fillRect(at[0] - 17, at[1] - 44, 34, 14);
  c.beginPath();
  c.roundRect(at[0] - 21, at[1] - 68, 42, 10, 4);
  c.fillStyle = "#3A2A20";
  c.fill();
};

/** Uang kertas hijau dipegang. */
const uang = (c: Ctx, at: P) => {
  for (let i = 0; i < 2; i++) {
    c.save();
    c.translate(at[0] + 10 + i * 8, at[1] - 30 - i * 6);
    c.rotate(-0.3 + i * 0.25);
    c.beginPath();
    c.roundRect(-40, -22, 80, 44, 5);
    c.fillStyle = i ? "#7FC89A" : "#5FAE7E";
    c.fill();
    line(c, 5);
    c.beginPath();
    c.arc(0, 0, 11, 0, Math.PI * 2);
    line(c, 3, "rgba(20,60,30,0.6)");
    c.restore();
  }
};

/** Kaleng biskuit kecil (wadah sobekan karcis). */
const kaleng = (c: Ctx, at: P) => {
  c.beginPath();
  c.roundRect(at[0] - 30, at[1] - 66, 64, 58, 8);
  c.fillStyle = "#2E6FB8";
  c.fill();
  line(c, 6);
  c.fillStyle = "#F2C14E";
  c.fillRect(at[0] - 26, at[1] - 46, 56, 10);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(at[0] - 18 + i * 13, at[1] - 70);
    c.rotate(-0.3 + i * 0.2);
    c.fillStyle = "#FFE9A6";
    c.fillRect(-6, -12, 12, 18);
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.strokeRect(-6, -12, 12, 18);
    c.restore();
  }
};

/* ------------------------------------------------------------------------------------------
 * The rubber rig. Studied from viral cartoon shorts frame by frame: the body is a soft bean that bends
 * along a curved spine and squashes and stretches, knees and elbows really bend (two bone IK,
 * drawn as one smooth noodle), the head turns so the face slides round it, and there is a back.
 * ---------------------------------------------------------------------------------------- */

type V = [number, number];
const vAdd = (a: P, b: P): V => [a[0] + b[0], a[1] + b[1]];
const vSub = (a: P, b: P): V => [a[0] - b[0], a[1] - b[1]];
const vMul = (a: P, k: number): V => [a[0] * k, a[1] * k];
const vLen = (a: P) => Math.hypot(a[0], a[1]);
const vNorm = (a: P): V => {
  const l = vLen(a) || 1;
  return [a[0] / l, a[1] / l];
};

/** A colour made darker (k < 1) or lighter toward white (k > 1). */
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (k <= 1 ? v * k : v + (255 - v) * (k - 1)));
  return `rgb(${ch.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(",")})`;
};

/** The same small wobble for the same drawing and point. */
const jit = (seed: number, i: number, amp: number) => {
  const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2 * amp;
};

/** Where the elbow or knee goes: two bones from root to target, bent toward `prefer`. Too far and they stretch. */
const joint = (root: P, target: P, a: number, b: number, prefer: P): V => {
  const d = Math.max(1, vLen(vSub(target, root)));
  const dir = vNorm(vSub(target, root));
  let A = a;
  let B = b;
  if (d > A + B) {
    const k = d / (A + B);
    A *= k;
    B *= k;
  }
  const x = (A * A - B * B + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, A * A - x * x));
  const perp: V = [-dir[1], dir[0]];
  const s = perp[0] * prefer[0] + perp[1] * prefer[1] >= 0 ? 1 : -1;
  return vAdd(vAdd(root, vMul(dir, x)), vMul(perp, h * s));
};

/** One smooth line through root, joint and end. */
const noodle = (c: Ctx, a: P, m: P, b: P, width: number) => {
  const ctrl = vSub(vMul(m, 2), vMul(vAdd(a, b), 0.5));
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.quadraticCurveTo(ctrl[0], ctrl[1], b[0], b[1]);
  line(c, width);
};

type Spine = { readonly s0: V; readonly cp: V; readonly s1: V };
const spAt = (sp: Spine, s: number): V => {
  const u = 1 - s;
  return [u * u * sp.s0[0] + 2 * u * s * sp.cp[0] + s * s * sp.s1[0], u * u * sp.s0[1] + 2 * u * s * sp.cp[1] + s * s * sp.s1[1]];
};
/** The way up the spine at s. */
const spDir = (sp: Spine, s: number): V => vNorm(vAdd(vMul(vSub(sp.cp, sp.s0), 2 * (1 - s)), vMul(vSub(sp.s1, sp.cp), 2 * s)));
/** To the canvas right of the spine at s. */
const spRight = (sp: Spine, s: number): V => {
  const t = spDir(sp, s);
  return [-t[1], t[0]];
};

/** The body outline: offset both sides of the spine, rounded at both ends. */
const bodyPath = (c: Ctx, sp: Spine, hw: (s: number) => number, cap: number) => {
  const N = 12;
  const right: V[] = [];
  const left: V[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const p = spAt(sp, s);
    const r = spRight(sp, s);
    right.push(vAdd(p, vMul(r, hw(s))));
    left.push(vSub(p, vMul(r, hw(s))));
  }
  const k = 0.56;
  const t1 = spDir(sp, 1);
  const r1 = spRight(sp, 1);
  const top = vAdd(sp.s1, vMul(t1, cap));
  const t0 = spDir(sp, 0);
  const r0 = spRight(sp, 0);
  const bot = vSub(sp.s0, vMul(t0, cap));
  c.beginPath();
  c.moveTo(right[0][0], right[0][1]);
  for (let i = 1; i <= N; i++) c.lineTo(right[i][0], right[i][1]);
  const R1 = right[N];
  const L1 = left[N];
  let a = vAdd(R1, vMul(t1, cap * k));
  let b = vAdd(top, vMul(r1, hw(1) * k));
  c.bezierCurveTo(a[0], a[1], b[0], b[1], top[0], top[1]);
  a = vSub(top, vMul(r1, hw(1) * k));
  b = vAdd(L1, vMul(t1, cap * k));
  c.bezierCurveTo(a[0], a[1], b[0], b[1], L1[0], L1[1]);
  for (let i = N - 1; i >= 0; i--) c.lineTo(left[i][0], left[i][1]);
  const L0 = left[0];
  const R0 = right[0];
  a = vSub(L0, vMul(t0, cap * k));
  b = vSub(bot, vMul(r0, hw(0) * k));
  c.bezierCurveTo(a[0], a[1], b[0], b[1], bot[0], bot[1]);
  a = vAdd(bot, vMul(r0, hw(0) * k));
  b = vSub(R0, vMul(t0, cap * k));
  c.bezierCurveTo(a[0], a[1], b[0], b[1], R0[0], R0[1]);
  c.closePath();
};

/** Light from the canvas right (1) or left (-1). */
const LIGHT = 1;

/* ------------------------------------------------------------------------------------------
 * Faces and hair. Eyes are white with a pupil and real lids, so a face can be tired, bored,
 * cross or scared by how far the lids come down and how the brows sit, not by symbols.
 * ---------------------------------------------------------------------------------------- */

export type Hair = { readonly style: "short" | "spiky" | "part" | "bun" | "long" | "curly" | "bald" | "bob" | "pony" | "quiff"; readonly color: string };

const SKIN = "#F0C49C";

const LIDS: Record<Eyes, number> = { dot: 0, wide: 0, squint: 0.46, closed: 1, happy: 1, tired: 0.56, half: 0.38, angry: 0.3, smug: 0.48 };
const LOWER: Partial<Record<Eyes, number>> = { squint: 0.3, angry: 0.12, happy: 0 };

const eyeOf = (c: Ctx, x: number, y: number, kind: Eyes, look: P, k: number, skin: string, lidOver: number | undefined, side: number, brow: number) => {
  const lid = Math.max(0, Math.min(1, lidOver ?? LIDS[kind]));
  if (kind === "happy") {
    c.beginPath();
    c.moveTo(x - 14 * k, y + 4);
    c.quadraticCurveTo(x, y - 14, x + 14 * k, y + 4);
    line(c, 6);
    return;
  }
  if (lid >= 0.95) {
    c.beginPath();
    c.moveTo(x - 15 * k, y);
    c.quadraticCurveTo(x, y + 9, x + 15 * k, y);
    line(c, 6);
    return;
  }
  if (kind !== "wide") {
    // The eyes: small solid dark ovals; a lid comes down over them as a flat line, which
    // is all a smug, bored, tired or cross face needs.
    const erx = 9.5 * k;
    const ery = 13.5;
    const ex = x + look[0] * 5 * k;
    const ey = y + look[1] * 4;
    const tilt = -brow * 4 - (kind === "smug" ? 2 : 0);
    const inner = ex - side * (erx + 5);
    const outer = ex + side * (erx + 5);
    const yl = ey - ery + 2 * ery * lid;
    // Only the part of the eye between the lids is drawn, so no rim shows above a lid.
    const lowK = LOWER[kind] ?? 0;
    const yb = ey + ery - 2 * ery * lowK;
    c.save();
    c.beginPath();
    c.moveTo(inner, yl + tilt);
    c.lineTo(outer, yl - tilt);
    c.lineTo(outer, lowK > 0 ? yb : ey + ery + 4);
    c.lineTo(inner, lowK > 0 ? yb : ey + ery + 4);
    c.closePath();
    c.clip();
    c.beginPath();
    c.ellipse(ex, ey, erx, ery, 0, 0, Math.PI * 2);
    c.fillStyle = INK;
    c.fill();
    c.restore();
    if (lid > 0.05) {
      c.beginPath();
      c.moveTo(inner, yl + tilt);
      c.lineTo(outer, yl - tilt);
      line(c, 5.5);
    }
    return;
  }
  const erx = 19 * k;
  const ery = 22;
  const pr = 5;
  c.save();
  c.beginPath();
  c.ellipse(x, y, erx, ery, 0, 0, Math.PI * 2);
  c.fillStyle = "#FFFFFF";
  c.fill();
  c.clip();
  const px = x + look[0] * 7 * k;
  const py = y + look[1] * 6 + lid * 4;
  c.beginPath();
  c.ellipse(px, py, pr * k, pr * 1.15, 0, 0, Math.PI * 2);
  c.fillStyle = "#231A17";
  c.fill();
  c.beginPath();
  c.arc(px + 3 * k, py - 3.5, 2.6, 0, Math.PI * 2);
  c.fillStyle = "#FFFFFF";
  c.fill();
  // Lids: skin drawn down over the white; a cross brow tips the lid down toward the nose.
  const tilt = -brow * 5;
  const inner = x - side * (erx + 2);
  const outer = x + side * (erx + 2);
  const yl = y - ery + 2 * ery * lid;
  c.beginPath();
  c.moveTo(inner, y - ery - 4);
  c.lineTo(outer, y - ery - 4);
  c.lineTo(outer, yl - tilt);
  c.lineTo(inner, yl + tilt);
  c.closePath();
  c.fillStyle = shade(skin, 0.9);
  c.fill();
  const low = LOWER[kind] ?? 0;
  if (low > 0) {
    const yb = y + ery - 2 * ery * low;
    c.beginPath();
    c.moveTo(inner, y + ery + 4);
    c.lineTo(outer, y + ery + 4);
    c.lineTo(outer, yb);
    c.lineTo(inner, yb);
    c.closePath();
    c.fill();
  }
  c.restore();
  c.beginPath();
  c.ellipse(x, y, erx, ery, 0, 0, Math.PI * 2);
  line(c, 4);
  if (lid > 0.05) {
    c.beginPath();
    c.moveTo(inner, yl + tilt);
    c.lineTo(outer, yl - tilt);
    line(c, 5.5);
  }
};

const MOUTH_IN = "#5B1F22";
const TONGUE = "#E07A7A";

const mouthOf = (c: Ctx, x: number, y: number, kind: Mouth, k: number) => {
  c.save();
  c.translate(x, y);
  c.scale(k, 1);
  c.beginPath();
  if (kind === "flat") {
    c.moveTo(-14, 0);
    c.quadraticCurveTo(0, 2, 14, -1);
    line(c, 5.5);
  } else if (kind === "teeth" || kind === "scream") {
    // "teeth": a big happy open grin, corners up, the upper teeth showing, a tongue below.
    // "scream": a tall open yell for falling or panic, the upper teeth along the top.
    const scream = kind === "scream";
    const shape = () => {
      c.beginPath();
      if (scream) {
        c.moveTo(-17, -10);
        c.quadraticCurveTo(0, -16, 17, -10);
        c.quadraticCurveTo(24, 16, 0, 34);
        c.quadraticCurveTo(-24, 16, -17, -10);
      } else {
        c.moveTo(-32, -12);
        c.quadraticCurveTo(0, -4, 32, -12);
        c.quadraticCurveTo(26, 30, 0, 30);
        c.quadraticCurveTo(-26, 30, -32, -12);
      }
      c.closePath();
    };
    shape();
    c.fillStyle = MOUTH_IN;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = "#FFFFFF";
    c.fillRect(-34, -18, 68, scream ? 13 : 16);
    c.beginPath();
    c.ellipse(0, scream ? 32 : 28, scream ? 12 : 16, scream ? 9 : 10, 0, 0, Math.PI * 2);
    c.fillStyle = TONGUE;
    c.fill();
    c.restore();
    shape();
    line(c, 5);
  } else if (kind === "wavy") {
    // Nervous: a wobble of a mouth.
    c.moveTo(-18, 2);
    c.quadraticCurveTo(-12, -6, -6, 2);
    c.quadraticCurveTo(0, 9, 6, 2);
    c.quadraticCurveTo(12, -6, 18, 2);
    line(c, 5);
  } else if (kind === "frown") {
    c.moveTo(-16, 6);
    c.quadraticCurveTo(0, -8, 16, 6);
    line(c, 5.5);
  } else if (kind === "smirk") {
    c.moveTo(-14, 2);
    c.quadraticCurveTo(4, 6, 18, -8);
    line(c, 5.5);
  } else if (kind === "smile") {
    c.moveTo(-20, -4);
    c.quadraticCurveTo(0, 16, 20, -4);
    line(c, 5.5);
  } else if (kind === "o" || kind === "yawn") {
    const big = kind === "yawn";
    c.ellipse(0, big ? 8 : 4, big ? 17 : 10, big ? 26 : 13, 0, 0, Math.PI * 2);
    c.fillStyle = MOUTH_IN;
    c.fill();
    c.save();
    c.clip();
    c.beginPath();
    c.ellipse(0, big ? 30 : 15, big ? 13 : 8, big ? 10 : 6, 0, 0, Math.PI * 2);
    c.fillStyle = TONGUE;
    c.fill();
    c.restore();
    c.beginPath();
    c.ellipse(0, big ? 8 : 4, big ? 17 : 10, big ? 26 : 13, 0, 0, Math.PI * 2);
    line(c, 5);
  } else if (kind === "open" || kind === "grin") {
    c.moveTo(-22, -4);
    c.quadraticCurveTo(0, kind === "grin" ? 30 : 26, 22, -4);
    c.closePath();
    c.fillStyle = MOUTH_IN;
    c.fill();
    c.save();
    c.clip();
    if (kind === "grin") {
      c.fillStyle = "#FFFFFF";
      c.fillRect(-24, -6, 48, 9);
    }
    c.beginPath();
    c.ellipse(0, 18, 12, 8, 0, 0, Math.PI * 2);
    c.fillStyle = TONGUE;
    c.fill();
    c.restore();
    c.beginPath();
    c.moveTo(-22, -4);
    c.quadraticCurveTo(0, kind === "grin" ? 30 : 26, 22, -4);
    c.closePath();
    line(c, 5);
  } else {
    // A grimace: teeth clenched in a wide, wobbly box.
    c.moveTo(-24, -7);
    c.quadraticCurveTo(0, -12, 24, -6);
    c.quadraticCurveTo(27, 3, 22, 10);
    c.quadraticCurveTo(0, 6, -22, 11);
    c.quadraticCurveTo(-28, 3, -24, -7);
    c.closePath();
    c.fillStyle = "#FFFFFF";
    c.fill();
    line(c, 5);
    c.beginPath();
    c.moveTo(-23, 2);
    c.lineTo(23, 2);
    for (const dx of [-12, 0, 12]) {
      c.moveTo(dx, -9);
      c.lineTo(dx, 8);
    }
    line(c, 3);
  }
  c.restore();
};

/** Hair that hangs behind the head: long hair, a bob, a ponytail. */
const hairBack = (c: Ctx, h: Hair, hx: number, hy: number, rx: number, ry: number, turn: number, back: boolean) => {
  c.beginPath();
  if (h.style === "long" || h.style === "bob") {
    const bottom = hy + ry * (h.style === "long" ? 1.25 : 0.62);
    c.moveTo(hx - rx - 10, hy - 6);
    c.quadraticCurveTo(hx - rx - 16, bottom - 30, hx - rx + 10, bottom);
    c.quadraticCurveTo(hx, bottom + 14, hx + rx - 10, bottom);
    c.quadraticCurveTo(hx + rx + 16, bottom - 30, hx + rx + 10, hy - 6);
    c.closePath();
  } else if (h.style === "pony") {
    c.ellipse(hx + (back ? 0 : rx * 0.86) - turn * 30, hy - 4, 32, 66, back ? 0 : 0.45, 0, Math.PI * 2);
  } else {
    return;
  }
  c.fillStyle = shade(h.color, 0.85);
  c.fill();
  line(c, 7);
};

/** The hair on top: a cap with a fringe of its own shape, turned with the face. */
const hairFront = (c: Ctx, h: Hair, hx: number, hy: number, rx: number, ry: number, turn: number, back: boolean) => {
  const fill = () => {
    c.fillStyle = h.color;
    c.fill();
    line(c, 7);
  };
  if (h.style === "bald") {
    // Bald: only a shine on the dome says so.
    c.beginPath();
    c.ellipse(hx + 20, hy - ry * 0.7, rx * 0.32, 10, -0.2, Math.PI * 1.1, Math.PI * 1.9);
    line(c, 7, "rgba(255,255,255,0.55)");
    return;
  }
  if (h.style === "bun") {
    c.beginPath();
    c.arc(hx - turn * 10, hy - ry - 14, 30, 0, Math.PI * 2);
    fill();
  }
  if (back) {
    c.beginPath();
    c.ellipse(hx, hy - 4, rx + 7, ry + 9, 0, Math.PI - 0.5, Math.PI * 2 + 0.5, false);
    c.quadraticCurveTo(hx, hy + ry * 0.95, hx - (rx + 7) * Math.cos(0.5), hy - 4 + (ry + 9) * Math.sin(0.5));
    c.closePath();
    fill();
    return;
  }
  const deep = h.style === "long" || h.style === "bob" || h.style === "pony" ? 0.3 : 0.1;
  const px = hx + turn * 40;
  const tR: P = [hx + rx * 0.9, hy - ry * 0.12];
  const tL: P = [hx - rx * 0.9, hy - ry * 0.12];
  c.beginPath();
  c.ellipse(hx, hy - 4, rx + 7, ry + 9, 0, Math.PI - deep, Math.PI * 2 + deep, false);
  c.lineTo(tR[0], tR[1]);
  if (h.style === "spiky") {
    const n = 7;
    for (let i = 1; i <= n; i++) {
      const x = tR[0] + ((tL[0] - tR[0]) * i) / n;
      const y = hy - ry * 0.5 + (i % 2 === 0 ? -16 : 10) + turn * 4;
      c.lineTo(x, y);
    }
  } else if (h.style === "part" || h.style === "long" || h.style === "bob" || h.style === "pony") {
    c.quadraticCurveTo(px + rx * 0.4, hy - ry * 0.58, px + 22, hy - ry * 0.82);
    c.quadraticCurveTo(px - rx * 0.5, hy - ry * 0.48, tL[0], tL[1]);
  } else {
    c.quadraticCurveTo(px + rx * 0.42, hy - ry * 0.7, px + 4, hy - ry * 0.54);
    c.quadraticCurveTo(px - rx * 0.42, hy - ry * 0.7, tL[0], tL[1]);
  }
  c.closePath();
  fill();
  // A soft shine across the top.
  c.beginPath();
  c.ellipse(hx + 18, hy - ry * 0.78, rx * 0.42, 9, -0.15, Math.PI * 1.1, Math.PI * 1.9);
  line(c, 6, shade(h.color, 1.35));
  if (h.style === "quiff") {
    // One curl standing up off the crown.
    const qx = hx + turn * 20;
    const qy = hy - ry - 4;
    c.beginPath();
    c.moveTo(qx - 16, qy + 10);
    c.quadraticCurveTo(qx - 22, qy - 40, qx + 8, qy - 62);
    c.quadraticCurveTo(qx + 26, qy - 70, qx + 30, qy - 52);
    c.quadraticCurveTo(qx + 10, qy - 52, qx + 6, qy - 30);
    c.quadraticCurveTo(qx + 4, qy - 6, qx + 16, qy + 10);
    c.closePath();
    fill();
  }
  if (h.style === "curly") {
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (1.05 + (i / 8) * 0.9);
      c.beginPath();
      c.arc(hx + Math.cos(a) * (rx + 4), hy - 4 + Math.sin(a) * (ry + 6), 22, 0, Math.PI * 2);
      fill();
    }
  }
  if (h.style === "long" || h.style === "bob") {
    for (const side of [-1, 1]) {
      c.beginPath();
      const x0 = hx + side * (rx - 4);
      c.moveTo(x0, hy - ry * 0.2);
      c.quadraticCurveTo(x0 + side * 10, hy + ry * 0.3, x0 - side * 8, hy + ry * (h.style === "long" ? 0.95 : 0.55));
      c.lineTo(x0 + side * 14, hy + ry * (h.style === "long" ? 0.95 : 0.55));
      c.quadraticCurveTo(x0 + side * 22, hy + ry * 0.2, x0 + side * 10, hy - ry * 0.3);
      c.closePath();
      fill();
    }
  }
  if (h.style === "pony") {
    c.beginPath();
    c.ellipse(hx + rx * 0.72 - turn * 30, hy - ry * 0.5, 13, 10, 0.4, 0, Math.PI * 2);
    c.fillStyle = "#FF5F8F";
    c.fill();
    line(c, 5);
  }
};

/** Kostum di badan (dipanggil di dalam clip badan): belang, rompi, seragam, dasi, celemek. */
const costume = (c: Ctx, sp: Spine, halfW: number, cap: number, lk: Look, turn: number, back: boolean) => {
  const ext = (cap / 116) * 1.2;
  const band = (sA: number, sB: number, wA: number, wB: number, dx: number, fill: string) => {
    const a = spAt(sp, sA);
    const b = spAt(sp, sB);
    const ra = spRight(sp, Math.max(0, Math.min(1, sA)));
    const rb = spRight(sp, Math.max(0, Math.min(1, sB)));
    const p1 = vAdd(vAdd(a, vMul(ra, dx)), vMul(ra, -wA));
    const p2 = vAdd(vAdd(a, vMul(ra, dx)), vMul(ra, wA));
    const p3 = vAdd(vAdd(b, vMul(rb, dx)), vMul(rb, wB));
    const p4 = vAdd(vAdd(b, vMul(rb, dx)), vMul(rb, -wB));
    c.beginPath();
    c.moveTo(p1[0], p1[1]);
    c.lineTo(p2[0], p2[1]);
    c.lineTo(p3[0], p3[1]);
    c.lineTo(p4[0], p4[1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  const W = halfW * 1.6;
  const front = !back;
  if (lk.belang) {
    for (let s = -ext; s < 1 + ext; s += 0.2) {
      band(s, s + 0.1, W, W, 0, "#1E1D25");
    }
  }
  if (lk.rompi) {
    band(-ext - 0.2, 1 + ext, W, W, 0, lk.rompi);
    for (const s of [0.12, 0.46]) {
      band(s, s + 0.08, W, W, 0, "#F4F6F2");
      band(s + 0.025, s + 0.055, W, W, 0, "#C9CED2");
    }
    if (front) band(-ext - 0.2, 1 + ext, halfW * 0.26, halfW * 0.34, turn * 22, lk.body);
  }
  if (lk.celemek && front) {
    band(-ext - 0.2, 0.72, halfW * 0.72, halfW * 0.62, turn * 20, lk.celemek);
    band(0.72, 1 + ext, 4, 4, turn * 20 - halfW * 0.5, shade(lk.celemek, 0.8));
    band(0.72, 1 + ext, 4, 4, turn * 20 + halfW * 0.5, shade(lk.celemek, 0.8));
    band(0.3, 0.33, halfW * 0.72, halfW * 0.72, turn * 20, shade(lk.celemek, 0.82));
  }
  if (lk.seragam) {
    // Ikat pinggang + gesper.
    band(-0.04, 0.06, W, W, 0, "#1C1A22");
    if (front) {
      band(-0.03, 0.05, 12, 12, turn * 22, "#E8C04A");
      // Dua saku berpenutup.
      for (const side of [-1, 1]) {
        band(0.6, 0.78, 17, 17, turn * 22 + side * halfW * 0.48, shade(lk.body, 0.85));
        band(0.76, 0.8, 19, 19, turn * 22 + side * halfW * 0.48, shade(lk.body, 0.65));
      }
      // Papan nama putih di dada kanan.
      band(0.84, 0.9, 20, 20, turn * 22 + halfW * 0.48, "#F4F2EA");
      band(0.86, 0.88, 14, 14, turn * 22 + halfW * 0.48, "#2A2A30");
      // Lencana kuning di dada kiri.
      band(0.82, 0.9, 9, 9, turn * 22 - halfW * 0.48, "#F2C14E");
    }
    // Tanda pangkat di bahu.
    for (const side of [-1, 1]) band(0.97, 1.02, 16, 16, side * halfW * 0.78, "#1C1A22");
  }
  if (lk.jas) {
    band(-ext - 0.2, 1 + ext, W, W, 0, lk.jas);
    if (front) {
      band(0.5, 1 + ext, 2, halfW * 0.42, turn * 22, lk.body);
      band(0.5, 1 + ext, 4, 6, turn * 22 - halfW * 0.22, shade(lk.jas, 0.6));
      band(0.5, 1 + ext, 4, 6, turn * 22 + halfW * 0.22, shade(lk.jas, 0.6));
      for (const s of [0.18, 0.36]) band(s, s + 0.05, 6, 6, turn * 22 + 4, shade(lk.jas, 1.6));
      band(0.7, 0.74, 14, 14, turn * 22 - halfW * 0.5, shade(lk.jas, 0.7));
    }
  }
  if (lk.dasi && front) {
    band(0.95, 1.02, 7, 9, turn * 22, shade(lk.dasi, 0.8));
    band(0.4, 0.95, 13, 8, turn * 22, lk.dasi);
    band(0.34, 0.4, 2, 13, turn * 22, lk.dasi);
  }
};

/** Topi baru: digambar di atas kepala sesudah rambut. */
const topiOf = (c: Ctx, lk: Look, hx: number, hy: number, rx: number, ry: number, turn: number, back: boolean) => {
  const kind = lk.topi;
  if (!kind) return;
  const tx = hx + turn * 10;
  if (kind === "pet") {
    const col = lk.topiWarna ?? "#2C3E66";
    const top = hy - ry - 30;
    c.beginPath();
    c.moveTo(hx - rx - 2, hy - 40);
    c.quadraticCurveTo(hx - rx + 6, top, tx, top);
    c.quadraticCurveTo(hx + rx - 6, top, hx + rx + 2, hy - 40);
    c.quadraticCurveTo(tx, hy - 30, hx - rx - 2, hy - 40);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    line(c, 8);
    if (!back) {
      const dir = turn >= 0 ? 1 : -1;
      const vx = hx + turn * 70;
      c.beginPath();
      c.moveTo(vx - 70 + dir * 6, hy - 44);
      c.quadraticCurveTo(vx + dir * 30, hy - 18, vx + 72 + dir * 30, hy - 40);
      c.quadraticCurveTo(vx + dir * 20, hy - 52, vx - 70 + dir * 6, hy - 44);
      c.closePath();
      c.fillStyle = shade(col, 0.6);
      c.fill();
      line(c, 6);
      c.beginPath();
      c.arc(tx + turn * 30, hy - ry + 6, 12, 0, Math.PI * 2);
      c.fillStyle = "#F2C14E";
      c.fill();
      line(c, 4);
    }
  } else if (kind === "helm") {
    const col = lk.topiWarna ?? "#F2C230";
    c.beginPath();
    c.ellipse(hx, hy - ry * 0.42, rx * 1.02, ry * 0.78, 0, Math.PI, Math.PI * 2);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    line(c, 8);
    c.beginPath();
    c.roundRect(hx - rx * 1.18, hy - ry * 0.48, rx * 2.36, 22, 10);
    c.fillStyle = shade(col, 0.85);
    c.fill();
    line(c, 6);
    c.beginPath();
    c.moveTo(tx, hy - ry * 1.18);
    c.lineTo(tx, hy - ry * 0.5);
    line(c, 6, shade(col, 0.7));
  } else if (kind === "koki") {
    // Topi koki: pita lurus di dahi + mahkota kain mengembang tiga gumpal.
    const col = lk.topiWarna ?? "#F8F6F0";
    const base = hy - ry * 0.55;
    const band = 34;
    c.beginPath();
    c.moveTo(hx - rx * 0.82, base);
    c.quadraticCurveTo(hx - rx * 1.25, base - band - 90, hx - rx * 0.35, base - band - 70);
    c.quadraticCurveTo(tx, base - band - 150, hx + rx * 0.35, base - band - 70);
    c.quadraticCurveTo(hx + rx * 1.25, base - band - 90, hx + rx * 0.82, base);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    line(c, 7);
    c.beginPath();
    c.roundRect(hx - rx * 0.86, base - band, rx * 1.72, band + 6, 8);
    c.fillStyle = shade(col, 0.93);
    c.fill();
    line(c, 6);
    for (const dx of [-0.35, 0.35]) {
      c.beginPath();
      c.moveTo(hx + rx * dx + turn * 8, base - band - 8);
      c.quadraticCurveTo(hx + rx * dx * 0.8, base - band - 50, hx + rx * dx * 1.2 + turn * 8, base - band - 74);
      line(c, 3, "rgba(120,110,100,0.4)");
    }
  }
};

/** Jenggot di bawah mulut. */
const jenggotOf = (c: Ctx, col: string, fx: number, fy: number) => {
  c.beginPath();
  c.moveTo(fx - 46, fy + 40);
  c.quadraticCurveTo(fx - 44, fy + 96, fx, fy + 112);
  c.quadraticCurveTo(fx + 44, fy + 96, fx + 46, fy + 40);
  c.quadraticCurveTo(fx, fy + 76, fx - 46, fy + 40);
  c.closePath();
  c.fillStyle = col;
  c.fill();
  line(c, 5);
};

const drawRig = (c: Ctx, p: PolosPose, lk: Look, phoneGlow: number) => {
  c.clearRect(0, 0, W, H);
  const seed = p.boil ?? 0;
  const sq = p.squash ?? 0;
  const crouch = p.crouch ?? 0;
  const turn = Math.max(-1, Math.min(1, p.turn ?? p.look[0] * 0.55));
  const back = !!p.back;

  // Hips: the root of everything.
  const hip: V = [256 + (p.hipDx ?? 0), 468 + crouch];
  const up: V = [Math.sin(p.lean), -Math.cos(p.lean)];
  const len = 116 * (1 + sq);
  const halfW = 60 * (1 - sq * 0.7);
  const s0 = vAdd(hip, vMul(up, 30));
  const s1 = vAdd(s0, vMul(up, len));
  const mid = vMul(vAdd(s0, s1), 0.5);
  const sideways: V = [-up[1], up[0]];
  const cp = vAdd(mid, vMul(sideways, (p.bend ?? 0) + jit(seed, 1, 0.8)));
  const sp: Spine = { s0, cp, s1 };
  const hw = (s: number) => halfW * (1.06 - 0.12 * s);
  const cap = 40 * (1 - sq * 0.4);

  // A suitcase rolls behind, pulled by the far hand, on its own wheels on the floor.
  if (p.holds === "suitcase") {
    const col = lk.bag ?? "#C44536";
    const hL = p.handL;
    const top: V = [hL[0] - 34, GROUND - 150];
    c.beginPath();
    c.moveTo(hL[0], hL[1]);
    c.lineTo(top[0] + 26, top[1] + 4);
    line(c, 7, "#5A5D66");
    c.save();
    c.translate(top[0], top[1]);
    c.rotate(-0.22);
    c.beginPath();
    c.roundRect(-44, 0, 92, 128, 14);
    c.fillStyle = col;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = shade(col, 0.72);
    c.fillRect(-44, 0, 26, 128);
    c.fillStyle = shade(col, 1.25);
    c.fillRect(30, 0, 10, 128);
    c.restore();
    line(c, 7);
    for (const x of [-16, 14]) {
      c.beginPath();
      c.moveTo(x, 8);
      c.lineTo(x, 120);
      line(c, 4, "rgba(0,0,0,0.3)");
    }
    for (const x of [-30, 34]) {
      c.beginPath();
      c.arc(x, 136, 9, 0, Math.PI * 2);
      c.fillStyle = "#222";
      c.fill();
    }
    c.restore();
  }

  // Legs: hips to feet, knees forward, on the ground unless lifted.
  const legW = 15;
  const feet: [number, number][] = [
    [p.footL, p.sit ? 0 : (p.liftL ?? 0)],
    [p.footR, p.sit ? 0 : (p.liftR ?? 0)],
  ];
  feet.forEach(([fx, lift], i) => {
    const side = i === 0 ? -1 : 1;
    const h: V = [hip[0] + side * 20, hip[1] - 2];
    if (p.view === "front") {
      // From the front a lifted foot comes at the lens: it rises less than it lifts and grows.
      const ankle: V = [fx, GROUND - 12 - lift * 0.5];
      const knee: V = [(h[0] + ankle[0]) / 2 + side * (5 + lift * 0.12), (h[1] + ankle[1]) / 2 - lift * 0.2];
      noodle(c, h, [knee[0] + jit(seed, 10 + i, 1), knee[1]], ankle, legW);
      const k = 1 + lift * 0.007;
      c.beginPath();
      c.ellipse(ankle[0] + side * 3, ankle[1] + 4, 19 * k, 11 * k, 0, 0, Math.PI * 2);
      c.fillStyle = lk.shoes ?? "#2E2622";
      c.fill();
      line(c, 6);
      return;
    }
    const ankle: V = [fx, GROUND - 10 - lift];
    const knee: V = p.sit ? [h[0] + side * 30, hip[1] + 34] : joint(h, ankle, 76, 76, [1, -0.15]);
    noodle(c, h, [knee[0] + jit(seed, 10 + i, 1), knee[1] + jit(seed, 12 + i, 1)], ankle, legW);
    // The foot: toes down a little when it is lifted.
    const a = lift * 0.012;
    const heel = vAdd(ankle, [-12 * Math.cos(a), -12 * Math.sin(a)]);
    const toe = vAdd(ankle, [24 * Math.cos(a), 24 * Math.sin(a)]);
    c.beginPath();
    c.moveTo(heel[0], heel[1] + 1);
    c.lineTo(toe[0], toe[1] + 1);
    line(c, 16);
    const alas = i === 0 && lk.sepatuKiri ? lk.sepatuKiri : lk.shoes;
    if (alas) {
      c.beginPath();
      c.moveTo(heel[0] + 2, heel[1] + 1);
      c.lineTo(toe[0] - 2, toe[1] + 1);
      line(c, 8, alas);
    }
  });

  // Shoulders sit on the spine near its top.
  const ps = spAt(sp, 0.9);
  const pr = spRight(sp, 0.9);
  const shL = vSub(ps, vMul(pr, hw(0.9) - 6));
  const shR = vAdd(ps, vMul(pr, hw(0.9) - 6));
  const arm = (sh: V, hand: P, out: number, i: number) => {
    const el = joint(sh, hand, 68, 68, [out, 0.7]);
    noodle(c, sh, [el[0] + jit(seed, 20 + i, 1), el[1] + jit(seed, 22 + i, 1)], hand, 14);
  };

  // The far arm, behind the body.
  arm(shL, p.handL, -1, 0);

  // Body: fill, then soft light across it, then detail, then ink.
  bodyPath(c, sp, hw, cap);
  c.fillStyle = lk.body;
  c.fill();
  c.save();
  bodyPath(c, sp, hw, cap);
  c.clip();
  const across = spRight(sp, 0.5);
  const m = spAt(sp, 0.5);
  const lightSide = back ? -LIGHT : LIGHT;
  const g0 = vSub(m, vMul(across, halfW * lightSide));
  const g1 = vAdd(m, vMul(across, halfW * lightSide));
  const grad = c.createLinearGradient(g0[0], g0[1], g1[0], g1[1]);
  grad.addColorStop(0, shade(lk.body, 0.62));
  grad.addColorStop(0.34, shade(lk.body, 0.86));
  grad.addColorStop(0.62, lk.body);
  grad.addColorStop(0.9, shade(lk.body, 1.18));
  grad.addColorStop(1, shade(lk.body, 1.32));
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);
  if (lk.knit) {
    for (let k = -4; k <= 4; k++) {
      c.beginPath();
      for (let i = 0; i <= 10; i++) {
        const s = -0.25 + (i / 10) * 1.5;
        const q = vAdd(spAt(sp, Math.max(0, Math.min(1, s))), vMul(spRight(sp, Math.max(0, Math.min(1, s))), (k / 4.5) * halfW));
        if (i === 0) c.moveTo(q[0], q[1]);
        else c.lineTo(q[0], q[1]);
      }
      line(c, 3, "rgba(0,0,0,0.28)");
    }
  }
  if (lk.buttons && !back) {
    for (let i = 0; i < 4; i++) {
      const q = vAdd(spAt(sp, 0.12 + i * 0.26), vMul(spRight(sp, 0.5), turn * 22));
      c.beginPath();
      c.arc(q[0], q[1], 5, 0, Math.PI * 2);
      c.fillStyle = shade(lk.body, 1.45);
      c.fill();
    }
    const pk = vAdd(spAt(sp, 0.78), vMul(spRight(sp, 0.78), 22 + turn * 14));
    c.beginPath();
    c.roundRect(pk[0] - 15, pk[1] - 4, 30, 26, 4);
    line(c, 4, "rgba(0,0,0,0.35)");
  }
  costume(c, sp, halfW, cap, lk, turn, back);
  c.restore();
  bodyPath(c, sp, hw, cap);
  line(c, 9);

  // Head: on top of the spine, following its lean a little less than fully.
  const t1 = spDir(sp, 1);
  const topPt = vAdd(s1, vMul(t1, cap));
  const lean = Math.atan2(t1[0], -t1[1]);
  // The head rides the top of the spine but stays nearer upright, as a balanced head does,
  // and sits low on the body so there is never a neck gap however the spine bends.
  const headUp = vNorm(vAdd(t1, [0, -1]));
  const hc = vAdd(vAdd(topPt, vMul(headUp, 78)), [p.headDx * 0.6 + jit(seed, 30, 0.6), p.headDy + jit(seed, 31, 0.6)]);
  const hx = hc[0];
  const hy = hc[1];
  const rx = 106 * (1 - sq * 0.25);
  const ry = 100 * (1 + sq * 0.3);
  const skin = lk.skin ?? SKIN;
  const hair = lk.hair ?? (lk.pony ? { style: "pony" as const, color: "#2A1A14" } : undefined);
  c.save();
  c.translate(hx, hy + 84);
  c.rotate(p.headTilt + lean * 0.45);
  c.translate(-hx, -(hy + 84));
  const fx = hx + turn * 44;
  if (hair) hairBack(c, hair, hx, hy, rx, ry, turn, back);
  // The skull: skin, lit from one side, a little rim light.
  c.beginPath();
  c.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = shade(skin, 0.84);
  c.fill();
  c.save();
  c.clip();
  c.beginPath();
  c.ellipse(hx + 14 * lightSide, hy - 14, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = skin;
  c.fill();
  c.beginPath();
  c.ellipse(hx - 10 * lightSide, hy + 6, rx, ry, 0, 0, Math.PI * 2);
  c.lineWidth = 9;
  c.strokeStyle = "rgba(255,244,228,0.45)";
  c.stroke();
  if (!back && lk.blush) {
    for (const side of [-1, 1]) {
      c.beginPath();
      c.ellipse(fx + side * 50 * (1 - Math.abs(turn) * 0.25), hy + 30, 17, 10, 0, 0, Math.PI * 2);
      c.fillStyle = "rgba(235,95,95,0.22)";
      c.fill();
    }
  }
  c.restore();
  c.beginPath();
  c.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
  line(c, 8);

  // The face slides round the head as it turns; the far eye gets narrower.
  const fy = hy + 4 + p.look[1] * 8;
  const gap = 34 * (1 - Math.abs(turn) * 0.28);
  const kL = 1 - Math.max(0, turn) * 0.3;
  const kR = 1 - Math.max(0, -turn) * 0.3;
  if (lk.mask) {
    c.beginPath();
    c.roundRect(hx - rx - 2, fy - 30, rx * 2 + 4, 58, 26);
    c.fillStyle = "#16151C";
    c.fill();
    line(c, 6);
    if (back) {
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(hx + side * 14, fy - 2, 15, 10, side * 0.35, 0, Math.PI * 2);
        c.fillStyle = "#24232E";
        c.fill();
        line(c, 4);
      }
    }
  }
  if (!back) {
    const lid = p.lid;
    // Topeng: lubang mata putih, mata + kelopak tetap berakting di dalamnya.
    const holes: [number, number][] = lk.mask ? [[fx - gap, kL], [fx + gap, kR]] : [];
    for (const [ex, k] of holes) {
      c.beginPath();
      c.ellipse(ex, fy, 25 * k, 25, 0, 0, Math.PI * 2);
      c.fillStyle = "#FFFFFF";
      c.fill();
      line(c, 4);
    }
    eyeOf(c, fx - gap, fy, p.eyes, p.look, kL, skin, lid, -1, p.brow);
    eyeOf(c, fx + gap, fy, p.eyes, p.look, kR, skin, lid, 1, p.brow);
    if (lk.mask) {
      const lv = Math.max(0, Math.min(1, lid ?? LIDS[p.eyes]));
      if (lv > 0.05 && p.eyes !== "wide") {
        holes.forEach(([ex, k], i) => {
          const side = i ? 1 : -1;
          const tilt = -p.brow * 6 * side;
          const yl = fy - 25 + 50 * lv;
          c.save();
          c.beginPath();
          c.ellipse(ex, fy, 25 * k, 25, 0, 0, Math.PI * 2);
          c.clip();
          c.beginPath();
          c.moveTo(ex - 30, fy - 30);
          c.lineTo(ex + 30, fy - 30);
          c.lineTo(ex + 30, yl - tilt);
          c.lineTo(ex - 30, yl + tilt);
          c.closePath();
          c.fillStyle = shade(skin, 0.9);
          c.fill();
          c.beginPath();
          c.moveTo(ex - 30, yl + tilt);
          c.lineTo(ex + 30, yl - tilt);
          line(c, 5);
          c.restore();
          c.beginPath();
          c.ellipse(ex, fy, 25 * k, 25, 0, 0, Math.PI * 2);
          line(c, 4);
        });
        if (lv >= 0.95) {
          eyeOf(c, fx - gap, fy, p.eyes, p.look, kL, skin, lid, -1, p.brow);
          eyeOf(c, fx + gap, fy, p.eyes, p.look, kR, skin, lid, 1, p.brow);
        }
      }
    }
    // No nose: eyes, brows and mouth do everything. A nervous face sweats.
    if (p.sweat) {
      const sx = hx + rx * 0.62 * (turn >= 0 ? 1 : -1);
      const sy = hy - ry * 0.45;
      c.beginPath();
      c.moveTo(sx, sy - 16);
      c.quadraticCurveTo(sx + 12, sy + 2, sx, sy + 8);
      c.quadraticCurveTo(sx - 12, sy + 2, sx, sy - 16);
      c.fillStyle = "#9FD8FF";
      c.fill();
      line(c, 4);
    }
    if (lk.glasses) {
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(fx + side * gap, fy, 25 * (side < 0 ? kL : kR), 22, 0, 0, Math.PI * 2);
        line(c, 5);
      }
      c.beginPath();
      c.moveTo(fx - gap + 24 * kL, fy - 4);
      c.quadraticCurveTo(fx, fy - 10, fx + gap - 24 * kR, fy - 4);
      line(c, 5);
    }
    if (lk.mustache) {
      const mx = fx + turn * 6;
      const my = fy + 34;
      c.beginPath();
      c.moveTo(mx, my);
      c.quadraticCurveTo(mx - 22, my - 7, mx - 40, my + 9);
      c.quadraticCurveTo(mx - 18, my + 13, mx, my + 6);
      c.quadraticCurveTo(mx + 18, my + 13, mx + 40, my + 9);
      c.quadraticCurveTo(mx + 22, my - 7, mx, my);
      c.fillStyle = (lk.hair?.color ?? "#2A1A14");
      c.fill();
      line(c, 3);
    }
    // Brows: thick, rounded, and they do most of the acting.
    for (const side of [-1, 1]) {
      const k = side < 0 ? kL : kR;
      const bx = fx + side * gap;
      const by = fy - 30 - (p.browUp ?? 0);
      const inner = by - p.brow * 10;
      const outer = by + p.brow * 10;
      c.beginPath();
      c.moveTo(bx + side * 17 * k, outer);
      c.quadraticCurveTo(bx, Math.min(inner, outer) - 6, bx - side * 15 * k, inner);
      line(c, 9, lk.hair?.color ? shade(lk.hair.color, 0.8) : INK);
    }
    if (lk.jenggot) jenggotOf(c, lk.jenggot, fx + turn * 8, fy);
    mouthOf(c, fx + turn * 8, fy + 50 + (lk.mustache ? 6 : 0), p.mouth, 1 - Math.abs(turn) * 0.2);
  }
  if (hair) hairFront(c, hair, hx, hy, rx, ry, turn, back);
  const hup = p.hairUp ?? 0;
  if (hup > 0.02) {
    // Tufts standing up off the crown, swaying a little from drawing to drawing.
    const col = hair?.color ?? "#2A1A14";
    for (let k = -3; k <= 3; k++) {
      const bx = hx + k * 24;
      const by = hy - ry * Math.sqrt(Math.max(0, 1 - Math.pow((k * 24) / rx, 2))) + 10;
      const len = (46 + (3 - Math.abs(k)) * 12) * hup;
      const sway = jit(seed, 60 + k, 7) + k * 5 * hup;
      c.beginPath();
      c.moveTo(bx - 13, by + 4);
      c.quadraticCurveTo(bx - 6 + sway * 0.5, by - len * 0.6, bx + sway, by - len);
      c.quadraticCurveTo(bx + 6 + sway * 0.5, by - len * 0.5, bx + 13, by + 4);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      line(c, 6);
    }
  }
  const hatX = hx + turn * 8;
  if (lk.hat === "beanie") {
    const top = hy - ry - 34;
    c.beginPath();
    c.moveTo(hx - rx + 2, hy - 26);
    c.quadraticCurveTo(hx - rx + 4, top, hatX, top);
    c.quadraticCurveTo(hx + rx - 4, top, hx + rx - 2, hy - 26);
    c.closePath();
    c.fillStyle = "#1E1D25";
    c.fill();
    line(c, 8);
    c.beginPath();
    c.roundRect(hx - rx - 6, hy - 56, rx * 2 + 12, 36, 14);
    c.fillStyle = "#2C2B35";
    c.fill();
    line(c, 7);
  } else if (lk.hat === "police") {
    c.beginPath();
    c.moveTo(hx - 92, hy - 52);
    c.lineTo(hx - 114, hy - 116);
    c.quadraticCurveTo(hatX, hy - 154, hx + 114, hy - 116);
    c.lineTo(hx + 92, hy - 52);
    c.closePath();
    c.fillStyle = "#24314F";
    c.fill();
    line(c, 8);
    if (!back) {
      c.beginPath();
      c.moveTo(hx - 96, hy - 54);
      c.quadraticCurveTo(hatX, hy - 18, hx + 96, hy - 54);
      c.quadraticCurveTo(hatX, hy - 40, hx - 96, hy - 54);
      c.fillStyle = "#121218";
      c.fill();
      line(c, 6);
      c.beginPath();
      c.arc(hatX + turn * 26, hy - 90, 14, 0, Math.PI * 2);
      c.fillStyle = "#F2C14E";
      c.fill();
      line(c, 5);
    }
  }
  topiOf(c, lk, hx, hy, rx, ry, turn, back);
  c.restore();

  // The near arm and what it holds, over everything.
  arm(shR, p.handR, 1, 1);
  const hR = p.handR;
  if (p.holds === "phone") phone(c, hR, phoneGlow);
  if (p.holds === "bat") bat(c, hR, -0.35);
  if (p.holds === "key") key(c, hR, 1);
  if (p.holds === "keys") key(c, hR, 3);
  if (p.holds === "mug") mug(c, hR);
  if (p.holds === "karcis") karcis(c, hR);
  if (p.holds === "sandal") sandal(c, hR);
  if (p.holds === "kunciInggris") kunciInggris(c, hR);
  if (p.holds === "peluit") peluit(c, hR);
  if (p.holds === "kaleng") kaleng(c, hR);
  if (p.holds === "uang") uang(c, hR);
  if (p.holds === "belanjaan") belanjaan(c, hR);
  if (p.holds === "pel") pel(c, hR);
  if (p.holds === "paket") paket(c, hR);
  if (p.holds === "kopi") kopi(c, hR);
  if (p.holds === "keripik" || p.holds === "keripikKempis" || p.holds === "keripikBuka") keripikTangan(c, hR, p.holds);
  for (const h of [p.handL, p.handR]) {
    c.beginPath();
    c.arc(h[0], h[1], 13, 0, Math.PI * 2);
    c.fillStyle = lk.skin ?? SKIN;
    c.fill();
    line(c, 7);
  }
  const melt = p.melt ?? 0;
  if (melt > 0.02) {
    // Drips running off the body and a puddle round the feet, all in the body's own colour.
    const col = lk.body;
    const bot = vSub(sp.s0, vMul(spDir(sp, 0), cap * 0.55));
    for (let k = 1; k < 4; k++) {
      const q = vAdd(bot, vMul(spRight(sp, 0), (k - 2) * halfW * 0.45));
      const y0 = q[1] - 14 + Math.abs(k - 2) * -6;
      const len = (12 + ((k * 37) % 20)) * melt + jit(seed, 80 + k, 2);
      const r = 6 + melt * 2;
      c.beginPath();
      c.moveTo(q[0] - r, y0);
      c.lineTo(q[0] - r * 0.7, y0 + len);
      c.arc(q[0], y0 + len, r * 0.9, Math.PI, 0, true);
      c.lineTo(q[0] + r, y0);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      c.beginPath();
      c.moveTo(q[0] - r, y0 + 10);
      c.lineTo(q[0] - r * 0.7, y0 + len);
      c.arc(q[0], y0 + len, r * 0.9, Math.PI, 0, true);
      c.lineTo(q[0] + r, y0 + 10);
      line(c, 5);
    }
    c.beginPath();
    c.ellipse(256 + (p.hipDx ?? 0), GROUND - 6, 70 + 50 * melt, 12 + 6 * melt, 0, 0, Math.PI * 2);
    c.fillStyle = "#9FD8FF";
    c.fill();
    line(c, 6);
    // Sweat flying off the head.
    for (let k = 0; k < 4; k++) {
      const side = k % 2 ? 1 : -1;
      const sx = hx + side * (rx + 8 + k * 6) + jit(seed, 90 + k, 4);
      const sy = hy - 40 + k * 26;
      c.beginPath();
      c.moveTo(sx, sy - 18);
      c.quadraticCurveTo(sx + 13, sy + 2, sx, sy + 9);
      c.quadraticCurveTo(sx - 13, sy + 2, sx, sy - 18);
      c.fillStyle = "#9FD8FF";
      c.fill();
      line(c, 4);
    }
    // Steam wisps over the head.
    for (let k = -1; k <= 1; k++) {
      const sx = hx + k * 46;
      const sy = hy - ry - 18;
      c.beginPath();
      c.moveTo(sx, sy);
      c.bezierCurveTo(sx + 16, sy - 16, sx - 16, sy - 30, sx + jit(seed, 99 + k, 6), sy - 50 * melt);
      line(c, 7, "rgba(255,255,255,0.85)");
    }
  }
};

const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
const mixP = (a: P, b: P, t: number): P => [mixN(a[0], b[0], t), mixN(a[1], b[1], t)];

/** Between two poses. The face and what is held switch at the half way point. */
export const mixPose = (a: PolosPose, b: PolosPose, t: number): PolosPose => ({
  handL: mixP(a.handL, b.handL, t),
  handR: mixP(a.handR, b.handR, t),
  footL: mixN(a.footL, b.footL, t),
  footR: mixN(a.footR, b.footR, t),
  lean: mixN(a.lean, b.lean, t),
  headTilt: mixN(a.headTilt, b.headTilt, t),
  headDx: mixN(a.headDx, b.headDx, t),
  headDy: mixN(a.headDy, b.headDy, t),
  look: mixP(a.look, b.look, t),
  brow: mixN(a.brow, b.brow, t),
  liftL: mixN(a.liftL ?? 0, b.liftL ?? 0, t),
  liftR: mixN(a.liftR ?? 0, b.liftR ?? 0, t),
  crouch: mixN(a.crouch ?? 0, b.crouch ?? 0, t),
  hipDx: mixN(a.hipDx ?? 0, b.hipDx ?? 0, t),
  bend: mixN(a.bend ?? 0, b.bend ?? 0, t),
  squash: mixN(a.squash ?? 0, b.squash ?? 0, t),
  turn: mixN(a.turn ?? a.look[0] * 0.55, b.turn ?? b.look[0] * 0.55, t),
  back: t < 0.5 ? a.back : b.back,
  lid: a.lid === undefined && b.lid === undefined ? undefined : mixN(a.lid ?? LIDS[a.eyes], b.lid ?? LIDS[b.eyes], t),
  browUp: mixN(a.browUp ?? 0, b.browUp ?? 0, t),
  view: t < 0.5 ? a.view : b.view,
  sweat: t < 0.5 ? a.sweat : b.sweat,
  hairUp: mixN(a.hairUp ?? 0, b.hairUp ?? 0, t),
  melt: mixN(a.melt ?? 0, b.melt ?? 0, t),
  boil: t < 0.5 ? a.boil : b.boil,
  sit: t < 0.5 ? a.sit : b.sit,
  eyes: t < 0.5 ? a.eyes : b.eyes,
  mouth: t < 0.5 ? a.mouth : b.mouth,
  holds: t < 0.5 ? a.holds : b.holds,
});

type Props = {
  readonly pose: PolosPose;
  readonly position: readonly [number, number, number];
  /** Turns the plane toward this point, round y only. */
  readonly camPos: readonly [number, number, number];
  /** How tall the person stands, in world units. */
  readonly height?: number;
  readonly body?: string;
  /** Hat, mask and the rest. Its body wins over `body`. */
  readonly look?: Look;
  readonly flip?: boolean;
  /** 0 to 1: how bright the phone's screen is. */
  readonly phoneGlow?: number;
  /** How much of its own colour the drawing keeps in the dark, 0 to 1. */
  readonly self?: number;
  /** Flat colour for a RichFigure to light: the rich sets light the drawing themselves. */
  readonly basic?: boolean;
  /** With basic: the scene light on the drawing, multiplied over it. */
  readonly tint?: string;
  /** Turn to the camera fully (pitch too), for people seen from far above or below. */
  readonly full?: boolean;
  /** Roll in the picture plane, radians, round the middle of the body. */
  readonly roll?: number;
};

export const Polos: React.FC<Props> = ({ pose, position, camPos, height = 1.6, body = "#FF3B2F", look, flip = false, phoneGlow = 1, self = 0.32, basic = false, tint = "#FFFFFF", full = false, roll = 0 }) => {
  const mesh = useRef<THREE.Mesh>(null);
  const res = 2;
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = W * res;
    c.height = H * res;
    return c;
  }, []);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);
  // The shadow is the drawing's own shape, not the plane's.
  const depth = useMemo(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texture, alphaTest: 0.5, side: THREE.DoubleSide }), [texture]);

  useLayoutEffect(() => {
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
    ctx.setTransform(res, 0, 0, res, 0, 0);
    drawRig(ctx, pose, look ?? { body }, phoneGlow);
    texture.needsUpdate = true;
    // Where the head and the feet are, for RichFigure's shading and floor contact.
    if (mesh.current) {
      const u = height / TALL;
      mesh.current.userData.head = [(256 + pose.headDx) * u - (W / 2) * u, (GROUND - 176 - pose.headDy) * u];
      mesh.current.userData.feet = [pose.footL, pose.footR].map((x) => [(x - W / 2) * u * (flip ? -1 : 1), 0, 0, 20 * u] as const);
    }
  }, [canvas, texture, pose, body, look, phoneGlow, height, flip]);

  const unit = height / TALL;
  const yaw = Math.atan2(camPos[0] - position[0], camPos[2] - position[2]);
  // Pivot round the middle of the body (canvas y 330) so a tumble or tilt stays in place.
  const mid = (GROUND - 330) * unit;
  const flat = Math.hypot(camPos[0] - position[0], camPos[2] - position[2]);
  const pitch = full ? -Math.atan2(camPos[1] - (position[1] + mid), flat) : 0;
  return (
    <group position={[position[0], position[1] + mid, position[2]]} rotation={new THREE.Euler(pitch, yaw, roll, "YXZ")}>
      <group>
        <mesh ref={mesh} position={[0, (GROUND - H / 2) * unit - mid, 0]} scale={[flip ? -1 : 1, 1, 1]} castShadow={!basic} customDepthMaterial={depth}>
          <planeGeometry args={[W * unit, H * unit]} />
          {basic ? (
            <meshBasicMaterial map={texture} color={tint} transparent={false} alphaTest={0.5} side={THREE.DoubleSide} toneMapped={false} />
          ) : (
            <meshStandardMaterial map={texture} emissiveMap={texture} emissive="#FFFFFF" emissiveIntensity={self} transparent alphaTest={0.4} side={THREE.DoubleSide} roughness={1} metalness={0} />
          )}
        </mesh>
      </group>
    </group>
  );
};
