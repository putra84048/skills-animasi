import type { Kit } from "../mesin/rich/kit";
import { LINE } from "../mesin/rich/kit";
import { groundPlane, horizonRing, leafyTree, roadStrip, shade } from "../mesin/rich/parts";
import type { Practical, SetDef, V3 } from "../mesin/rich/set";
import { atlas, papanTulisan, posterIklan } from "./rakit";

/**
 * KOTA (luar ruang, universal): trotoar di depan gedung kantor "ARUNA TOWER" (fasad di z -6),
 * menara-menara kaca kiri-kanan dan di belakang, jalan raya di depan (z 2..8), lampu jalan,
 * pohon dalam pot beton, bangku. Malam: jendela-jendela menyala kuning (`JENDELA_KOTA`).
 *
 *   SIANG: CAHAYA.SIANG     MALAM: { ...CAHAYA.MALAM, pointAt: KOTA.marks.lampu, lit: JENDELA_KOTA }
 *
 * POROS_LIFT (potongan bangunan untuk menjelaskan mesin lift): tiga lantai terpotong, poros lift
 * di tengah dengan rel, kabin, kabel, bandul, katrol dan mesin di atas. Latar gelap studio.
 *   CAHAYA: { ...CAHAYA.MALAM, pointAt: POROS_LIFT.marks.lampu, point: 120, lit: {} }
 */

const SIGNS = atlas(2, 2, [
  papanTulisan("ARUNA TOWER", { latar: "#1E2A44", tinta: "#F2D27A", tepi: "#F2D27A" }),
  posterIklan("KOPI PAGI", "#7A3A20", "#F2C230"),
  papanTulisan("BUS STOP", { latar: "#1F5FB0", tinta: "#FFFFFF" }),
  posterIklan("SALE", "#D8322A", "#FFFFFF"),
]);

/** Menara kaca: badan, pita kaca tiap lantai, tiang vertikal, mahkota atap. Muka depan menghadap +z. */
const menara = (k: Kit, x: number, z: number, w: number, d: number, lantai: number, warna: string, kaca = "#3A5A7A") => {
  const H = lantai * 3.4;
  k.box("plaster", [x, H / 2, z], [w, H, d], warna, { line: LINE.ridge, tex: 0.3, noWear: true });
  for (let i = 1; i < lantai; i++) {
    const y = i * 3.4 + 1.6;
    k.box("glass", [x, y, z + d / 2 + 0.02], [w - 0.4, 1.9, 0.04], shade(kaca, 0.9 + (i % 3) * 0.08), { line: LINE.seam });
    for (const s of [-1, 1]) k.box("glass", [x + (s * w) / 2 + s * 0.02, y, z], [0.04, 1.9, d - 0.4], shade(kaca, 0.85), { line: LINE.seam });
  }
  for (let xx = x - w / 2 + 1.2; xx < x + w / 2 - 0.4; xx += 1.2) k.box("metal", [xx, H / 2, z + d / 2 + 0.06], [0.08, H, 0.06], shade(warna, 0.7), { line: LINE.none });
  k.box("plaster", [x, H + 0.3, z], [w + 0.3, 0.6, d + 0.3], shade(warna, 0.8), { line: LINE.ridge });
};

const LAMPU: V3 = [3.2, 5.0, 1.6];
const LAMPU2: V3 = [-5.2, 5.0, 1.6];

/** Jendela gedung utama yang menyala malam hari: [x, lantai]. */
const MENYALA: readonly (readonly [number, number])[] = [
  [-2.2, 2], [1.0, 2], [2.6, 3], [-1.0, 3], [0.2, 4], [-2.6, 5], [2.0, 5], [-0.6, 6], [1.4, 7], [-1.8, 8], [0.6, 9], [2.6, 10],
];

const build = (k: Kit) => {
  groundPlane(k, { centre: [0, -10], size: 180, colour: "#8A8A86" });
  roadStrip(k, { x0: -60, x1: 60, z0: 2.2, z1: 9 }, "#4E4E54");
  for (let x = -58; x < 58; x += 4) k.box("road", [x, 0.004, 5.6], [2, 0.006, 0.14], "#E8E4D6", { line: LINE.none, noWear: true });
  // Trotoar berpetak + tepi.
  k.box("road", [0, -0.03, -2.0], [120, 0.06, 8.4], "#C8C2B6", { line: LINE.seam, noWear: true });
  for (let x = -40; x < 40; x += 1.2) k.box("road", [x, 0.001, -2.0], [0.02, 0.002, 8.4], "#A8A296", { line: LINE.none, noWear: true });
  k.box("road", [0, 0.0, 2.15], [120, 0.08, 0.2], "#E2DCD0", { line: LINE.ridge });

  // Gedung utama + pintu masuk kaca + kanopi + papan nama.
  menara(k, 0, -9.5, 8, 7, 12, "#D8D2C4", "#2E4E6E");
  k.box("glass", [0, 1.4, -5.97], [3.2, 2.6, 0.05], "#4A6A86", { line: LINE.ridge });
  for (const xx of [-0.8, 0, 0.8]) k.box("metal", [xx, 1.4, -5.92], [0.06, 2.6, 0.04], "#2A2A30", { line: LINE.none });
  k.box("plaster", [0, 3.0, -5.2], [4.6, 0.18, 1.8], "#2A2A30", { line: LINE.ridge });
  k.papan("decal1", [0, 0], [2, 2], [0, 3.6, -5.95], [3.6, 1.0], 0, { line: LINE.hero });
  // Menara lain.
  menara(k, -10.5, -10, 9, 8, 9, "#9EB2C6");
  menara(k, 10.5, -10, 9, 8, 15, "#C8A88A");
  menara(k, -21, -12, 10, 9, 18, "#B8C2CC", "#405A70");
  menara(k, 21, -12, 10, 9, 10, "#E0D4BE");
  menara(k, -6, -30, 12, 10, 22, "#8EA4B8");
  menara(k, 9, -32, 12, 10, 26, "#A8B4C0");
  // Lampu jalan.
  for (const [x, z] of [
    [LAMPU[0] + 0.9, LAMPU[2]],
    [LAMPU2[0] + 0.9, LAMPU2[2]],
  ] as const) {
    k.cyl("metal", [x, 2.6, z], 0.06, 0.09, 5.2, "#2A2A30", { seg: 10, line: LINE.ridge });
    k.box("metal", [x - 0.45, 5.15, z], [0.9, 0.06, 0.08], "#2A2A30", { line: LINE.ridge });
    k.box("metal", [x - 0.9, 5.08, z], [0.4, 0.1, 0.24], "#2A2A30", { line: LINE.ridge });
  }
  // Pohon dalam pot beton + bangku + halte.
  for (const x of [-7.5, 6.5]) {
    k.box("plaster", [x, 0.4, 0.6], [1.4, 0.8, 1.4], "#B8B2A6", { line: LINE.ridge });
    leafyTree(k, [x, 0.6], { height: 3.6, spread: 1.8, seed: Math.round(x * 3 + 40), detail: 2 });
  }
  for (const x of [-3.6, 4.6]) {
    k.box("wood", [x, 0.5, -0.6], [1.6, 0.08, 0.5], "#8A6440", { line: LINE.ridge });
    k.box("wood", [x, 0.8, -0.82], [1.6, 0.4, 0.06], "#8A6440", { line: LINE.ridge });
    for (const s of [-0.7, 0.7]) k.box("metal", [x + s, 0.25, -0.6], [0.06, 0.5, 0.46], "#2A2A30", { line: LINE.seam });
  }
  k.papan("decal1", [0, 1], [2, 2], [-12, 1.8, -5.45], [1.0, 1.2], 0, { line: LINE.ridge });
  k.papan("decal1", [1, 1], [2, 2], [12, 1.8, -5.45], [1.0, 1.2], 0, { line: LINE.ridge });
  horizonRing(k, { seed: 19, hills: ["#6E8298", "#5E7288"], trees: ["#4E6278"], clear: (x, z) => Math.abs(x) < 40 && z > -40 });
};

const jendela: Practical[] = MENYALA.map(([x, l], i) => ({ id: `j${i}`, kind: "window", at: [x, l * 3.4 + 1.6, -5.96], yaw: 0, size: [1.0, 1.7], spill: 0, glowPx: 40 }));

/** Semua jendela gedung utama + lampu jalan menyala. */
export const JENDELA_KOTA: Readonly<Record<string, number>> = Object.fromEntries([["lampu", 1], ["lampu2", 1], ...MENYALA.map((_, i) => [`j${i}`, 0.6])]);

export const KOTA: SetDef = {
  id: "kota",
  room: null,
  openings: [],
  skyFrom: [0.6, 0, 0.8],
  practicals: [
    { id: "lampu", kind: "bulb", at: LAMPU, onColor: "#FFE2B0", offColor: "#55524E", glowPx: 70, spill: 0 },
    { id: "lampu2", kind: "bulb", at: LAMPU2, onColor: "#FFE2B0", offColor: "#55524E", glowPx: 70, spill: 0 },
    ...jendela,
  ],
  seats: {},
  marks: { pintu: [0, 1.4, -5.9], lampu: [2.6, 4.2, 1.2], papan: [0, 3.6, -5.95], puncak: [0, 30, -9.5] },
  table: null,
  palette: {},
  build,
  bounceAt: [0, 1.6, 0],
  paint: { decal1: SIGNS },
  decalSize: { decal1: [1024, 512] },
  matOpts: { plaster: { grime: 0.04, grimeHigh: 0, mottle: 0.1 }, glaze: { grimeHigh: 0 }, metal: { grimeHigh: 0 }, wood: { grimeHigh: 0 } },
  contacts: [],
};

/* ------------------------------------------------------------------------------- poros lift */

const porosBuild = (k: Kit) => {
  groundPlane(k, { centre: [0, -10], size: 80, colour: "#3A3E4A" });
  const F = 3.4;
  const W = 4.6;
  // Dinding belakang potongan.
  k.box("plaster", [0, 6.6, -1.6], [W * 2, 13.4, 0.3], "#2E4A6E", { line: LINE.ridge, tex: 0.4 });
  // Pelat lantai di kiri-kanan poros (muka potongan menghadap kamera).
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) k.box("plaster", [s * (1.25 + (W - 1.25) / 2), i * F - 0.12, 0], [W - 1.25, 0.3, 3.2], "#F2EEE6", { line: LINE.ridge });
  }
  k.box("plaster", [0, 4 * F - 0.12, 0], [W * 2, 0.3, 3.2], "#F2EEE6", { line: LINE.ridge });
  // Dinding poros + rel.
  for (const s of [-1, 1]) {
    k.box("plaster", [s * 1.2, 2 * F, -0.2], [0.14, 4 * F, 2.8], "#9AA2B0", { line: LINE.ridge });
    k.box("metal", [s * 1.05, 2 * F, -0.6], [0.06, 4 * F, 0.08], "#5A5E66", { line: LINE.seam });
  }
  k.box("plaster", [0, 2 * F, -1.4], [2.3, 4 * F, 0.1], "#1E2A40", { line: LINE.seam });
  // Mesin di atas poros (kabin, kabel, katrol, bandul bergerak ditambahkan cerita sebagai kartu: lihat lift-cermin.tsx).
  k.box("metal", [-0.9, 4 * F + 0.45, -0.4], [1.0, 0.7, 0.8], "#2E6E4A", { line: LINE.ridge });
  k.box("metal", [0.3, 4 * F + 0.05, -0.4], [1.4, 0.12, 0.6], "#3A3E46", { line: LINE.ridge });
  // Isi lantai: meja, pot, lampu kecil.
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      k.box("wood", [s * 3.0, i * F + 0.75, -0.6], [1.2, 0.06, 0.6], "#8A6440", { line: LINE.ridge });
      k.box("plastic", [s * 3.0, i * F + 1.0, -0.8], [0.5, 0.32, 0.04], "#1E1E24", { line: LINE.seam });
      k.cyl("glaze", [s * 4.0, i * F + 0.3, -0.6], 0.2, 0.16, 0.5, "#E8E2D6", { seg: 12, line: LINE.ridge });
    }
};

export const POROS_LIFT: SetDef = {
  id: "poros-lift",
  room: null,
  openings: [],
  skyFrom: [0.4, 0, 0.9],
  practicals: [],
  seats: {},
  marks: { kabin: [0, 4.65, -0.4], katrol: [0.3, 14.1, -0.4], lampu: [0, 8, 6], lantai0: [-3, 0, 0.9], lantai1: [-3, 3.4, 0.9] },
  table: null,
  palette: {},
  build: porosBuild,
  bounceAt: [0, 6, 3],
  matOpts: { plaster: { grime: 0.3, grimeHigh: 0, mottle: 0.3 } },
  contacts: [],
};
