import * as THREE from "three";
import type { Kit } from "../mesin/rich/kit";
import { LINE } from "../mesin/rich/kit";
import { shade } from "../mesin/rich/parts";
import type { Painter, V3 } from "../mesin/rich/set";

/**
 * RAKIT: benda pengisi set universal (semua dari kotak/silinder, jadi murah).
 * Tiap fungsi menaruh satu benda di titik lantai [x, z] (y = 0 kecuali diberi `y`).
 *
 *   tumpukan(k, [x, y, z], "#F28C1E", 0.07)            piramida buah/bola
 *   keranjang(k, [x, z]), peti(k, [x, z]), ember(k, [x, z]), ban(k, [x, z]), pot(k, [x, z])
 *   lampuGantung(k, [x, y, z], tinggiPlafon)           kabel + fiting (kaca menyala = practical "bulb")
 *   bungkus / barisBungkus / kardus / paletKardus / tabungGas / konveyor / gunungKeripik
 *
 * Benda lokal lama (lapak terpal, bendera segitiga, jemuran, motor bebek, payung pedagang,
 * pohon pisang, kursi plastik) sengaja tidak ada di kit; jangan ditambahkan.
 *
 * Papan nama dan poster: `k.papan("decal1", [kol, baris], [kol, baris], pusat, [lebar, tinggi], yaw)`
 * dengan atlas yang dilukis `atlas(...)` di bawah. Semua angka acak dari `acakSeed(seed)`.
 */

type XZ = readonly [number, number];

export const acakSeed = (seed: number) => {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

/** Rotasi: putar `x` (angguk) dan `z` (miring) dulu, lalu `yaw` di sumbu y. Hasil siap untuk `rot` Kit. */
export const eul = (yaw: number, x = 0, z = 0): V3 => {
  const e = new THREE.Euler(x, yaw, z, "YXZ");
  e.reorder("XYZ");
  return [e.x, e.y, e.z];
};

const rotY = (x: number, z: number, yaw: number): [number, number] => [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];

/* ------------------------------------------------------------------------------ dagangan */

/** Piramida benda bulat (jeruk, tomat, telur, kelapa) di atas permukaan y. */
export const tumpukan = (k: Kit, at: V3, warna: string, r = 0.07, lapis = 3, seed = 1) => {
  const rnd = acakSeed(seed);
  const sphere = new THREE.SphereGeometry(r, 10, 8);
  for (let l = 0; l < lapis; l++) {
    const n = lapis - l;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const x = at[0] + (i - (n - 1) / 2) * r * 1.9 + (rnd() - 0.5) * r * 0.2;
        const z = at[2] + (j - (n - 1) / 2) * r * 1.9 + (rnd() - 0.5) * r * 0.2;
        k.geo("plastic", sphere, [x, at[1] + r + l * r * 1.5, z], shade(warna, 0.9 + rnd() * 0.22), { line: LINE.seam });
      }
  }
};

/** Keranjang anyaman bulat (bisa berisi tumpukan). */
export const keranjang = (k: Kit, at: XZ, o: { readonly y?: number; readonly r?: number; readonly isi?: string; readonly seed?: number } = {}) => {
  const [x, z] = at;
  const y = o.y ?? 0;
  const r = o.r ?? 0.22;
  k.cyl("wood", [x, y + r * 0.45, z], r, r * 0.8, r * 0.9, "#B98A4E", { seg: 18, line: LINE.ridge, tex: 3 });
  k.cyl("wood", [x, y + r * 0.9, z], r * 1.04, r * 1.04, 0.03, "#8E6232", { seg: 18, line: LINE.seam });
  if (o.isi) tumpukan(k, [x, y + r * 0.62, z], o.isi, r * 0.3, 2, o.seed ?? 3);
};

/** Peti kayu buah. */
export const peti = (k: Kit, at: XZ, o: { readonly y?: number; readonly yaw?: number; readonly isi?: string; readonly w?: number } = {}) => {
  const [x, z] = at;
  const y = o.y ?? 0;
  const w = o.w ?? 0.5;
  const h = w * 0.55;
  const yaw = o.yaw ?? 0;
  for (let i = 0; i < 3; i++) k.box("wood", [x, y + h * (0.2 + i * 0.32), z], [w, h * 0.22, w * 0.7], "#C79A5E", { rot: [0, yaw, 0], line: LINE.seam, tex: 2 });
  k.box("wood", [x, y + 0.01, z], [w, 0.02, w * 0.7], "#9A7040", { rot: [0, yaw, 0], line: LINE.none });
  if (o.isi) tumpukan(k, [x, y + h * 0.55, z], o.isi, w * 0.12, 2, 7);
};

/** Ember plastik. */
export const ember = (k: Kit, at: XZ, warna = "#2E8FD8", y = 0) => {
  k.cyl("plastic", [at[0], y + 0.15, at[1]], 0.16, 0.12, 0.3, warna, { seg: 16, line: LINE.ridge });
  k.cyl("plastic", [at[0], y + 0.3, at[1]], 0.17, 0.17, 0.02, shade(warna, 0.8), { seg: 16, line: LINE.seam });
};

/** Pot tanaman dengan daun. */
export const pot = (k: Kit, at: XZ, o: { readonly y?: number; readonly daun?: string; readonly seed?: number } = {}) => {
  const [x, z] = at;
  const y = o.y ?? 0;
  const rnd = acakSeed(o.seed ?? 4);
  k.cyl("glaze", [x, y + 0.16, z], 0.17, 0.12, 0.32, "#B8603E", { seg: 14, line: LINE.ridge });
  const leaf = new THREE.SphereGeometry(0.1, 8, 6);
  for (let i = 0; i < 9; i++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * 0.14;
    k.geo("plaster", leaf, [x + Math.cos(a) * d, y + 0.38 + rnd() * 0.22, z + Math.sin(a) * d], shade(o.daun ?? "#4E9A46", 0.8 + rnd() * 0.4), { line: LINE.seam });
  }
};

/** Ban bekas tergeletak / bertumpuk. */
export const ban = (k: Kit, at: XZ, o: { readonly y?: number; readonly berdiri?: boolean; readonly yaw?: number } = {}) => {
  const g = new THREE.TorusGeometry(0.26, 0.09, 10, 22);
  const rot: V3 = o.berdiri ? [0, o.yaw ?? 0, 0] : [Math.PI / 2, 0, 0];
  k.geo("plastic", g, [at[0], (o.y ?? 0) + (o.berdiri ? 0.35 : 0.09), at[1]], "#26242A", { rot, line: LINE.ridge });
};

/* ------------------------------------------------------------------------------ lain-lain */

/** Kabel + fiting lampu gantung dari plafon/atap setinggi `atas`. Kaca menyala: practical kind "bulb" di `at`. */
export const lampuGantung = (k: Kit, at: V3, atas: number) => {
  k.cyl("plastic", [at[0], (at[1] + atas) / 2 + 0.06, at[2]], 0.006, 0.006, atas - at[1] - 0.1, "#1E1C22", { seg: 5, line: LINE.none });
  k.cyl("metal", [at[0], at[1] + 0.09, at[2]], 0.03, 0.04, 0.08, "#2A2830", { seg: 10, line: LINE.seam });
};
/* ------------------------------------------------------------------------------ atlas papan */

/**
 * Lukis atlas papan nama: `sel` = daftar lukisan per sel (kiri ke kanan, atas ke bawah) di grid
 * `kol x baris`. Pakai sebagai `paint.decal1` sebuah set dan `decalSize: { decal1: [w, h] }`.
 */
export const atlas =
  (kol: number, baris: number, sel: readonly Painter[]): Painter =>
  (c, w, h) => {
    const cw = w / kol;
    const ch = h / baris;
    sel.forEach((p, i) => {
      c.save();
      c.translate((i % kol) * cw, Math.floor(i / kol) * ch);
      c.beginPath();
      c.rect(0, 0, cw, ch);
      c.clip();
      p(c, cw, ch);
      c.restore();
    });
  };

/** Papan nama: latar warna, tulisan besar, tepi. `kecil` = baris kedua. */
export const papanTulisan =
  (teks: string, o: { readonly latar?: string; readonly tinta?: string; readonly kecil?: string; readonly tepi?: string; readonly font?: string } = {}): Painter =>
  (c, w, h) => {
    c.fillStyle = o.tepi ?? "#2A2026";
    c.fillRect(0, 0, w, h);
    c.fillStyle = o.latar ?? "#F2C230";
    c.fillRect(w * 0.025, h * 0.06, w * 0.95, h * 0.88);
    c.fillStyle = o.tinta ?? "#1E1A22";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const f = o.font ?? "800";
    const big = o.kecil ? h * 0.46 : h * 0.6;
    let size = big;
    c.font = `${f} ${size}px Arial Black, Arial, sans-serif`;
    while (c.measureText(teks).width > w * 0.88 && size > 8) {
      size -= 2;
      c.font = `${f} ${size}px Arial Black, Arial, sans-serif`;
    }
    c.fillText(teks, w / 2, o.kecil ? h * 0.4 : h * 0.52);
    if (o.kecil) {
      let s2 = h * 0.2;
      c.font = `700 ${s2}px Arial, sans-serif`;
      while (c.measureText(o.kecil).width > w * 0.88 && s2 > 6) {
        s2 -= 1;
        c.font = `700 ${s2}px Arial, sans-serif`;
      }
      c.fillText(o.kecil, w / 2, h * 0.76);
    }
  };

/** Poster iklan sederhana: blok warna + lingkaran + tulisan pendek. */
export const posterIklan =
  (teks: string, latar = "#2E6FD8", aksen = "#F2C230"): Painter =>
  (c, w, h) => {
    c.fillStyle = latar;
    c.fillRect(0, 0, w, h);
    c.fillStyle = aksen;
    c.beginPath();
    c.arc(w * 0.5, h * 0.42, Math.min(w, h) * 0.28, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.fillRect(w * 0.08, h * 0.76, w * 0.84, h * 0.16);
    c.fillStyle = "#1E1A22";
    c.textAlign = "center";
    c.textBaseline = "middle";
    let s = h * 0.11;
    c.font = `900 ${s}px Arial Black, Arial, sans-serif`;
    while (c.measureText(teks).width > w * 0.8 && s > 6) {
      s -= 1;
      c.font = `900 ${s}px Arial Black, Arial, sans-serif`;
    }
    c.fillText(teks, w / 2, h * 0.84);
  };

/* ------------------------------------------------------------------------------ snack & pabrik */

/** Geometri bantal (bungkus keripik gembung) dipakai bersama: 1 x 1 x 1 sebelum diskalakan. */
const BANTAL = new THREE.SphereGeometry(1, 10, 7);

/**
 * Bungkus keripik/snack gembung berdiri di rak: bantal plastik + segel atas-bawah + label.
 * `s` = skala (1 = 24 x 32 cm). `kempis` 0..1 membuatnya pipih (vakum).
 */
export const bungkus = (k: Kit, at: V3, warna: string, o: { readonly yaw?: number; readonly s?: number; readonly label?: string; readonly kempis?: number } = {}) => {
  const s = o.s ?? 1;
  const yaw = o.yaw ?? 0;
  const tebal = 0.06 * (1 - 0.75 * (o.kempis ?? 0));
  const g = BANTAL.clone().scale(0.12 * s, 0.15 * s, tebal * s);
  k.geo("plastic", g, [at[0], at[1] + 0.16 * s, at[2]], warna, { rot: [0, yaw, 0], line: LINE.seam });
  for (const dy of [0.015, 0.305]) k.box("plastic", [at[0], at[1] + dy * s, at[2]], [0.22 * s, 0.03 * s, 0.02 * s], shade(warna, 0.8), { rot: [0, yaw, 0], line: LINE.seam });
  const [lx, lz] = rotY(0, (tebal * 0.85 + 0.004) * s, yaw);
  k.geo("plastic", new THREE.CircleGeometry(0.075 * s, 14), [at[0] + lx, at[1] + 0.165 * s, at[2] + lz], o.label ?? "#FFD21F", { rot: [0, yaw, 0], line: LINE.none });
};

/** Satu baris bungkus di rak dari x0 ke x1 (sepanjang x) atau z0 ke z1 (`sepanjang: "z"`), warna bergiliran. */
export const barisBungkus = (k: Kit, y: number, dari: number, sampai: number, tetap: number, warna: readonly string[], o: { readonly sepanjang?: "x" | "z"; readonly yaw?: number; readonly s?: number; readonly jarak?: number; readonly seed?: number } = {}) => {
  const jarak = o.jarak ?? 0.26 * (o.s ?? 1);
  const rnd = acakSeed(o.seed ?? 5);
  let i = 0;
  for (let a = dari + jarak / 2; a < sampai; a += jarak, i++) {
    const c = warna[(i + Math.floor(rnd() * 2)) % warna.length];
    const at: V3 = o.sepanjang === "z" ? [tetap, y, a] : [a, y, tetap];
    bungkus(k, at, c, { yaw: (o.yaw ?? 0) + (rnd() - 0.5) * 0.25, s: (o.s ?? 1) * (0.92 + rnd() * 0.12), label: rnd() > 0.5 ? "#FFD21F" : "#F4F2EA" });
  }
};

/** Kardus cokelat berlakban, bisa ditumpuk (`y`). */
export const kardus = (k: Kit, at: XZ, o: { readonly y?: number; readonly w?: number; readonly h?: number; readonly d?: number; readonly yaw?: number; readonly warna?: string } = {}) => {
  const w = o.w ?? 0.6;
  const h = o.h ?? 0.42;
  const d = o.d ?? 0.45;
  const y = (o.y ?? 0) + h / 2;
  const yaw = o.yaw ?? 0;
  k.box("paper", [at[0], y, at[1]], [w, h, d], o.warna ?? "#C8955A", { rot: [0, yaw, 0], line: LINE.ridge });
  k.box("paper", [at[0], y + h / 2 + 0.002, at[1]], [w * 0.16, 0.006, d + 0.004], "#E8D2A0", { rot: [0, yaw, 0], line: LINE.none });
};

/** Palet kayu dengan tumpukan kardus `n x m x lapis`. */
export const paletKardus = (k: Kit, at: XZ, o: { readonly n?: number; readonly m?: number; readonly lapis?: number; readonly yaw?: number; readonly seed?: number } = {}) => {
  const [x, z] = at;
  const n = o.n ?? 2;
  const m = o.m ?? 2;
  const lapis = o.lapis ?? 3;
  const rnd = acakSeed(o.seed ?? 9);
  for (let i = 0; i < 3; i++) k.box("wood", [x, 0.03 + i * 0.05, z], [n * 0.62 + 0.1, 0.04, m * 0.47 + 0.1], i === 1 ? "#8E6232" : "#B98A4E", { line: LINE.seam, tex: 2 });
  for (let l = 0; l < lapis; l++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        if (l === lapis - 1 && rnd() > 0.7) continue;
        kardus(k, [x + (i - (n - 1) / 2) * 0.62 + (rnd() - 0.5) * 0.03, z + (j - (m - 1) / 2) * 0.47], { y: 0.15 + l * 0.43, w: 0.6, h: 0.42, d: 0.45, warna: shade("#C8955A", 0.92 + rnd() * 0.16) });
      }
};

/** Tabung gas tinggi (nitrogen/oksigen) berdiri dengan katup di atas. Warna tabung dari `warna`. */
export const tabungGas = (k: Kit, at: XZ, o: { readonly tinggi?: number; readonly r?: number; readonly warna?: string } = {}) => {
  const [x, z] = at;
  const H = o.tinggi ?? 2.4;
  const r = o.r ?? 0.32;
  const c = o.warna ?? "#2E6FB8";
  k.cyl("metal", [x, H / 2, z], r, r, H - r, c, { seg: 20, line: LINE.ridge });
  k.geo("metal", new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), [x, H - r / 2, z], c, { line: LINE.ridge });
  k.cyl("metal", [x, H + r * 0.35, z], 0.05, 0.05, 0.2, "#B8BEC8", { seg: 10, line: LINE.seam });
  k.cyl("metal", [x, H + r * 0.5, z], 0.09, 0.09, 0.04, "#2A2830", { seg: 12, line: LINE.seam });
  k.cyl("metal", [x, 0.05, z], r * 1.05, r * 1.05, 0.1, "#3A3E46", { seg: 20, line: LINE.seam });
};

/** Ban berjalan (konveyor) sepanjang x di z, permukaan atas `y`: rangka baja, kaki, sabuk gelap, rol di ujung. */
export const konveyor = (k: Kit, x0: number, x1: number, z: number, o: { readonly y?: number; readonly lebar?: number; readonly rangka?: string } = {}) => {
  const y = o.y ?? 0.92;
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  const W = o.lebar ?? 0.7;
  const rangka = o.rangka ?? "#9AA4AE";
  k.box("plastic", [xc, y - 0.02, z], [L, 0.04, W], "#2A2A30", { line: LINE.ridge, noWear: true });
  for (const s of [-1, 1]) {
    k.box("metal", [xc, y - 0.05, z + s * (W / 2 + 0.04)], [L + 0.1, 0.14, 0.06], rangka, { line: LINE.ridge });
    k.box("metal", [xc, y + 0.06, z + s * (W / 2 + 0.06)], [L + 0.1, 0.03, 0.03], "#C8CDD4", { line: LINE.seam });
  }
  for (const x of [x0, x1]) k.cyl("metal", [x, y - 0.05, z], 0.07, 0.07, W + 0.06, "#5A5E66", { rot: [Math.PI / 2, 0, 0], seg: 14, line: LINE.ridge });
  for (let x = x0 + 0.2; x < x1; x += 1.4)
    for (const s of [-1, 1]) k.box("metal", [x, (y - 0.1) / 2, z + s * (W / 2 + 0.04)], [0.06, y - 0.1, 0.06], rangka, { line: LINE.seam });
  for (let x = x0 + 0.2; x < x1; x += 1.4) k.box("metal", [x, 0.25, z], [0.05, 0.05, W + 0.1], rangka, { line: LINE.seam });
};

/**
 * Baja tahan karat bersih (sikat halus, tanpa noda karat) untuk `paint.metal` set modern
 * (minimarket, pabrik makanan, dapur rumah sakit). Tekstur `metal` bawaan sengaja berkarat.
 */
export const paintBaja: Painter = (c, w, h) => {
  c.fillStyle = "#D6D8DC";
  c.fillRect(0, 0, w, h);
  const rnd = acakSeed(77);
  for (let i = 0; i < 160; i++) {
    c.strokeStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.05 + rnd() * 0.12})` : `rgba(60,64,72,${0.03 + rnd() * 0.07})`;
    c.lineWidth = 1 + rnd() * 2;
    const y = rnd() * h;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y + (rnd() - 0.5) * 6);
    c.stroke();
  }
};

/** Gunung keripik: cakram tipis kuning keemasan bertumpuk acak (bukan bola), di atas permukaan y. */
export const gunungKeripik = (k: Kit, at: V3, r = 0.35, o: { readonly seed?: number; readonly n?: number; readonly warna?: string } = {}) => {
  const rnd = acakSeed(o.seed ?? 3);
  const n = o.n ?? Math.round(40 * r * r * 10);
  const disc = new THREE.CylinderGeometry(0.045, 0.05, 0.008, 9);
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * r;
    const hgt = (1 - d / r) * r * 0.7 * (0.6 + rnd() * 0.4);
    k.geo("plastic", disc, [at[0] + Math.cos(a) * d, at[1] + hgt + 0.01, at[2] + Math.sin(a) * d], shade(o.warna ?? "#F2B33D", 0.85 + rnd() * 0.3), { rot: [(rnd() - 0.5) * 1.6, rnd() * 3, (rnd() - 0.5) * 1.6], line: LINE.seam });
  }
};
