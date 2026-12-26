import type { Kit } from "../mesin/rich/kit";
import { LINE } from "../mesin/rich/kit";
import { groundPlane, horizonRing, leafyTree, roadStrip, shade } from "../mesin/rich/parts";
import type { Practical, SetDef, V3 } from "../mesin/rich/set";
import { atlas, papanTulisan, posterIklan } from "./rakit";

/**
 * JALAN KOTA (luar ruang, universal, dibangun baru): jalan raya kota modern lurus sepanjang z,
 * menjauh dari kamera ke cakrawala gedung tinggi. Jalur searah (x -1.1 .. 6.2, tiga lajur,
 * garis putus putih), median beton bertanaman (x 6.2 .. 7.4), jalur seberang. Trotoar lebar
 * di kiri (x -1.1 .. -4.6) dengan lampu jalan, halte kaca, pohon dalam bak, rambu, lalu deret
 * gedung modern (lantai dasar etalase kaca + kanopi, lantai atas pita jendela). Lampu lalu
 * lintas di z -14.
 *
 *   SIANG: CAHAYA.SIANG     MALAM: { ...CAHAYA.MALAM, pointAt: JALAN_KOTA.marks.lampu, lit: LAMPU_JALAN }
 * Kendaraan (truk) = kartu lukisan di lajur kiri x ~0.3 yang bergerak di z.
 * Kamera biasanya di x 0..2, z 1..3, rendah (0.5-1.5) melihat ke -z. Pejalan kaki di x -1.6 .. -3.
 * Titik: `marks.lajur`, `trotoar`, `halte`, `lampu`, `jauh`.
 */

const TEPI = -1.1;
const MEDIAN0 = 6.2;
const MEDIAN1 = 7.4;
const FASAD = -4.7;

const SIGNS = atlas(2, 2, [
  papanTulisan("BUS", { latar: "#1F5FB0", tinta: "#FFFFFF", kecil: "HALTE 12" }),
  posterIklan("CITY RUN", "#1FA3A0", "#FFFFFF"),
  papanTulisan("CAFE", { latar: "#2A2C32", tinta: "#F2C230", tepi: "#F2C230" }),
  posterIklan("SALE", "#FF6B5A", "#FFFFFF"),
]);

/** Gedung di sisi kiri: muka menghadap +x. Lantai dasar etalase kaca + kanopi, atas pita jendela. */
const gedung = (k: Kit, z: number, panjang: number, lantai: number, warna: string, kaca: string, seed: number) => {
  const H = 1 + lantai * 3.2;
  const d = 8;
  const x = FASAD - d / 2;
  k.box("plaster", [x, H / 2, z], [d, H, panjang], warna, { line: LINE.ridge, noWear: true, tex: 0.3 });
  // Etalase lantai dasar.
  k.box("glass", [FASAD + 0.02, 1.5, z], [0.04, 2.6, panjang - 0.8], kaca, { line: LINE.ridge });
  for (let zz = z - panjang / 2 + 1.2; zz < z + panjang / 2 - 0.6; zz += 1.6) k.box("metal", [FASAD + 0.05, 1.5, zz], [0.05, 2.6, 0.06], "#2A2C32", { line: LINE.none });
  k.box("plaster", [FASAD + 0.55, 3.05, z], [1.1, 0.12, panjang - 0.4], seed % 2 ? "#2A2C32" : "#1FA3A0", { line: LINE.ridge });
  // Pita jendela tiap lantai.
  for (let i = 1; i < lantai; i++) {
    const y = 1 + i * 3.2 + 1.2;
    k.box("glass", [FASAD + 0.02, y, z], [0.04, 1.7, panjang - 0.6], shade(kaca, 0.88 + ((i + seed) % 3) * 0.07), { line: LINE.seam });
  }
  for (let zz = z - panjang / 2 + 1.0; zz < z + panjang / 2 - 0.4; zz += 1.4) k.box("metal", [FASAD + 0.06, H / 2 + 1.6, zz], [0.06, H - 3.2, 0.07], shade(warna, 0.75), { line: LINE.none });
  k.box("plaster", [x, H + 0.25, z], [d + 0.2, 0.5, panjang + 0.2], shade(warna, 0.82), { line: LINE.ridge });
};

/** Menara jauh di cakrawala (muka +z). */
const menara = (k: Kit, x: number, z: number, w: number, lantai: number, warna: string) => {
  const H = lantai * 3.4;
  k.box("plaster", [x, H / 2, z], [w, H, w], warna, { line: LINE.ridge, noWear: true, tex: 0.2 });
  for (let i = 1; i < lantai; i += 1) k.box("glass", [x, i * 3.4 + 1.4, z + w / 2 + 0.02], [w - 0.6, 1.6, 0.04], shade("#4A6A86", 0.9 + (i % 3) * 0.06), { line: LINE.seam });
};

const tiangLampu = (k: Kit, x: number, z: number) => {
  k.cyl("metal", [x, 3.0, z], 0.07, 0.1, 6.0, "#3A3E46", { seg: 10, line: LINE.ridge });
  k.box("metal", [x + 0.7, 5.95, z], [1.4, 0.07, 0.1], "#3A3E46", { line: LINE.ridge });
  k.box("metal", [x + 1.35, 5.88, z], [0.5, 0.1, 0.26], "#3A3E46", { line: LINE.ridge });
};

const LAMPU_Z = [2.5, -10, -22.5, -35] as const;
const LAMPU: V3 = [-1.6 + 1.35, 5.78, 2.5];

const build = (k: Kit) => {
  groundPlane(k, { centre: [0, -30], size: 200, colour: "#9A968E" });
  // Aspal jalur dekat + jalur seberang.
  roadStrip(k, { x0: TEPI, x1: MEDIAN0, z0: -90, z1: 14 }, "#6A6A70");
  roadStrip(k, { x0: MEDIAN1, x1: 14.5, z0: -90, z1: 14 }, "#6A6A70");
  // Garis lajur putus-putus + garis tepi utuh.
  for (const x of [1.3, 3.75]) for (let z = -88; z < 14; z += 6) k.box("road", [x, 0.004, z], [0.14, 0.006, 3], "#EDEAE0", { line: LINE.none, noWear: true });
  for (const x of [TEPI + 0.25, MEDIAN0 - 0.2]) k.box("road", [x, 0.004, -38], [0.12, 0.006, 104], x < 0 ? "#EDEAE0" : "#F2C230", { line: LINE.none, noWear: true });
  // Zebra cross di z -12.
  for (let x = TEPI + 0.4; x < MEDIAN0 - 0.2; x += 0.7) k.box("road", [x, 0.005, -12.5], [0.42, 0.006, 3], "#EDEAE0", { line: LINE.none, noWear: true });
  // Median beton + semak.
  k.box("road", [(MEDIAN0 + MEDIAN1) / 2, 0.12, -38], [MEDIAN1 - MEDIAN0, 0.24, 104], "#C8C2B6", { line: LINE.ridge });
  for (let z = -80; z < 12; z += 2.2) k.box("plaster", [(MEDIAN0 + MEDIAN1) / 2, 0.45, z], [0.8, 0.45, 1.6], shade("#4E8A46", 0.85 + ((z * 7) % 3) * 0.08), { line: LINE.seam });
  for (let z = -70; z < 12; z += 12) leafyTree(k, [(MEDIAN0 + MEDIAN1) / 2, z], { height: 4.6, spread: 1.6, seed: 60 + Math.round(-z), detail: 1 });
  // Trotoar berpetak + kerb.
  k.box("road", [(TEPI + FASAD) / 2, -0.01, -38], [TEPI - FASAD, 0.04, 104], "#CFC8BC", { line: LINE.seam, noWear: true });
  for (let z = -88; z < 14; z += 1.2) k.box("road", [(TEPI + FASAD) / 2, 0.012, z], [TEPI - FASAD, 0.002, 0.02], "#B4AEA2", { line: LINE.none, noWear: true });
  k.box("road", [TEPI - 0.1, 0.05, -38], [0.2, 0.1, 104], "#E2DCD0", { line: LINE.ridge });

  // Gedung kiri berderet.
  const warna = ["#D8D2C4", "#9EB2C6", "#C8A88A", "#E0D4BE", "#B8C2CC", "#8EA4B8"];
  let z = 10;
  for (let i = 0; z > -90; i++) {
    const p = 9 + ((i * 5) % 7);
    gedung(k, z - p / 2, p - 0.3, 4 + ((i * 3) % 6), warna[i % warna.length], i % 2 ? "#3E5E7A" : "#4A6E86", i);
    z -= p;
  }
  // Gedung seberang (lebih jauh, muka -x, cukup badan + pita kaca).
  for (let i = 0; i < 9; i++) {
    const zz = 6 - i * 11;
    const H = 12 + ((i * 7) % 5) * 6;
    k.box("plaster", [20, H / 2, zz], [10, H, 9.5], warna[(i + 3) % warna.length], { line: LINE.ridge, noWear: true, tex: 0.2 });
    for (let y = 3; y < H - 1; y += 3.2) k.box("glass", [14.98, y, zz], [0.04, 1.6, 8.6], "#4A6A86", { line: LINE.seam });
  }
  // Cakrawala menara.
  menara(k, -4, -110, 14, 30, "#8EA4B8");
  menara(k, 12, -120, 12, 38, "#A8B4C0");
  menara(k, 26, -105, 10, 22, "#B8C2CC");
  menara(k, -20, -100, 12, 18, "#9EB2C6");

  // Lampu jalan di trotoar.
  for (const lz of LAMPU_Z) tiangLampu(k, -1.6, lz);
  // Halte kaca (z -6).
  k.box("glass", [-3.8, 1.25, -6], [0.04, 2.3, 3.2], "#BFDCE4", { line: LINE.ridge });
  k.box("plaster", [-3.0, 2.5, -6], [1.8, 0.1, 3.4], "#2A2C32", { line: LINE.ridge });
  for (const s of [-1, 1]) k.box("metal", [-2.2, 1.25, -6 + s * 1.6], [0.06, 2.5, 0.06], "#2A2C32", { line: LINE.ridge });
  k.box("wood", [-3.4, 0.62, -6], [0.4, 0.05, 2.4], "#C89A62", { line: LINE.ridge });
  k.papan("decal1", [0, 0], [2, 2], [-3.76, 1.5, -5.1], [0.9, 0.9], Math.PI / 2, { line: LINE.ridge });
  k.papan("decal1", [1, 0], [2, 2], [-3.76, 1.5, -6.9], [0.9, 1.1], Math.PI / 2, { line: LINE.ridge });
  // Pohon dalam bak beton + bangku.
  for (const tz of [-1.5, -17, -29]) {
    k.box("plaster", [-2.6, 0.4, tz], [1.2, 0.5, 1.2], "#B8B2A6", { line: LINE.ridge });
    leafyTree(k, [-2.6, tz], { height: 4.2, spread: 1.7, seed: 30 + Math.round(-tz), detail: 2 });
  }
  // Lampu lalu lintas di z -14 (tiang di trotoar, lengan di atas jalan).
  k.cyl("metal", [-1.5, 2.8, -14], 0.09, 0.11, 5.6, "#2A2C32", { seg: 10, line: LINE.ridge });
  k.box("metal", [1.0, 5.4, -14], [5.0, 0.12, 0.12], "#2A2C32", { line: LINE.ridge });
  for (const x of [1.0, 3.2]) {
    k.box("metal", [x, 4.9, -14], [0.36, 0.95, 0.3], "#1E2026", { line: LINE.ridge });
    for (const [i, col] of [[0, "#5A2A2A"], [1, "#5A4A20"], [2, "#2EE07A"]] as const) k.cyl("glass", [x, 5.2 - i * 0.3, -13.84], 0.1, 0.1, 0.04, col, { seg: 14, rot: [Math.PI / 2, 0, 0], line: LINE.none });
  }
  // Rambu biru di trotoar.
  k.cyl("metal", [-1.5, 1.2, -3.5], 0.03, 0.03, 2.4, "#8A9098", { seg: 8, line: LINE.ridge });
  k.cyl("plastic", [-1.5, 2.5, -3.5], 0.3, 0.3, 0.03, "#1F5FB0", { seg: 20, rot: [Math.PI / 2, 0, 0], line: LINE.ridge });
  k.papan("decal1", [0, 1], [2, 2], [FASAD + 0.06, 3.6, -1.0], [2.4, 0.9], Math.PI / 2, { line: LINE.ridge });
  k.papan("decal1", [1, 1], [2, 2], [FASAD + 0.06, 3.6, -9.0], [1.4, 1.0], Math.PI / 2, { line: LINE.ridge });
  horizonRing(k, { seed: 23, hills: ["#7E92A8", "#6E8298"], trees: ["#5E7288"], clear: (x, zz) => Math.abs(x) < 60 && zz > -130 });
};

/** Semua lampu jalan menyala (malam). */
export const LAMPU_JALAN: Readonly<Record<string, number>> = Object.fromEntries(LAMPU_Z.map((_, i) => [`lampu${i}`, 1]));

export const JALAN_KOTA: SetDef = {
  id: "jalan-kota",
  room: null,
  openings: [],
  skyFrom: [0.62, 0, -0.78],
  practicals: LAMPU_Z.map((lz, i): Practical => ({ id: `lampu${i}`, kind: "bulb", at: [-1.6 + 1.35, 5.78, lz], onColor: "#FFE2B0", offColor: "#55524E", glowPx: 70, spill: 0 })),
  seats: {},
  marks: { lajur: [0.3, 1.2, -6], trotoar: [-2.4, 1.0, -2], halte: [-3.0, 1.2, -6], lampu: LAMPU, jauh: [0, 3, -100], lampuMerah: [1.0, 4.9, -14] },
  table: null,
  palette: {},
  build,
  bounceAt: [0, 1.6, 0],
  paint: { decal1: SIGNS },
  decalSize: { decal1: [1024, 1024] },
  matOpts: { plaster: { grime: 0.05, grimeHigh: 0, mottle: 0.12 }, glaze: { grimeHigh: 0 }, metal: { grimeHigh: 0 }, wood: { grimeHigh: 0 }, road: { grime: 0.2 } },
  contacts: [],
};
