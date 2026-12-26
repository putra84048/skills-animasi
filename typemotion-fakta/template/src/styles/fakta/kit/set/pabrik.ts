import type { Kit } from "../mesin/rich/kit";
import { LINE } from "../mesin/rich/kit";
import { floor, opening, shade, shellWalls, skyCard } from "../mesin/rich/parts";
import type { Opening, Painter, RoomDef, SetDef, V3 } from "../mesin/rich/set";
import { paintFloorTerrazzo } from "../mesin/rich/textures";
import { atlas, bungkus, kardus, konveyor, gunungKeripik, lampuGantung, paintBaja, paletKardus, papanTulisan, posterIklan, tabungGas } from "./rakit";

/**
 * PABRIK MAKANAN (universal): ruang produksi snack. Jendela tinggi di dinding kiri, rangka atap
 * baja, lampu gantung industri hangat, lantai epoksi hijau bergaris kuning. Ban berjalan sepanjang
 * x di z = KONVEYOR.z (atas y 0,92) dari mesin pengemas (kiri, corong + nosel gas) ke kardus (kanan),
 * tiga tabung gas biru "N2" berpipa ke mesin, penggoreng + tumpukan keripik di belakang, palet
 * kardus di kanan, meja mandor (telepon, kertas) di kanan depan, papan nama perusahaan fiktif.
 *
 *   SIANG: CAHAYA.PABRIK (jendela siang + lampu gantung hangat)
 * Bungkus yang bergerak/mengembang di konveyor = kartu dari cerita (`marks.nosel`, `KONVEYOR`).
 */

const ROOM: RoomDef = { x: 5.5, left: -5.5, back: -5, front: 6.5, ceiling: 4.6, wall: 0.22 };
const JENDELA: Opening = { wall: "left", y0: 2.9, y1: 4.2, a0: -4.2, a1: 4.6, bars: [0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875], barWidth: 0.07, rails: [0.5], railWidth: 0.05, curtainNear: 0, curtainFar: 0, curtainLow: 0 };
/** Ban berjalan: dari x0 ke x1 di z, permukaan atas y. */
export const KONVEYOR = { x0: -2.4, x1: 3.0, z: -0.6, y: 0.92 } as const;
const NOSEL: V3 = [-2.15, 1.55, -0.6];
const LAMPU: readonly V3[] = [
  [-2.6, 3.3, -0.6],
  [0.6, 3.3, -0.6],
  [3.4, 3.3, -0.6],
  [0.6, 3.3, 3.0],
];
const HIJAU = "#4E7E6E";
const KREM = "#EAD9AE";
const BIRU = "#2E6FB8";

const SIGNS = atlas(2, 4, [
  papanTulisan("PT RENYAH JAYA", { latar: "#1F5FB0", tinta: "#FFFFFF", kecil: "PABRIK KERIPIK", tepi: "#F2C230" }),
  papanTulisan("N2", { latar: BIRU, tinta: "#FFFFFF", kecil: "NITROGEN", tepi: "#F2F0EA" }),
  papanTulisan("AREA HIGIENIS", { latar: "#2E9A5E", tinta: "#FFFFFF", tepi: "#F2F0EA" }),
  papanTulisan("PAKAI PENUTUP RAMBUT", { latar: "#F2C230", tinta: "#1E1A22" }),
  posterIklan("KRIPIKU", "#D8322A", "#F2C230"),
  papanTulisan("PENGEMASAN", { latar: "#F2F0EA", tinta: "#1F5FB0", tepi: "#1F5FB0" }),
  papanTulisan("AWAS MESIN", { latar: "#F2C230", tinta: "#D8322A", tepi: "#1E1A22" }),
  papanTulisan("MANDOR", { latar: "#F2F0EA", tinta: "#1E1A22", tepi: "#5A3A22" }),
]);

/** Langit siang di balik jendela tinggi: biru + atap pabrik tetangga. */
const paintLangit: Painter = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#6FA8E8");
  g.addColorStop(1, "#D8E8F6");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#9AA4AE";
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo((i / 4) * w, h * 0.62);
    c.lineTo((i / 4 + 0.125) * w, h * 0.54);
    c.lineTo(((i + 1) / 4) * w, h * 0.62);
    c.fill();
  }
  c.fillRect(0, h * 0.62, w, h);
};

/** Mesin pengemas tegak: badan baja, corong di atas berisi keripik, panel kontrol, nosel gas menghadap konveyor. */
const mesinKemas = (k: Kit) => {
  const x = -3.25;
  const z = KONVEYOR.z;
  k.box("metal", [x, 1.25, z], [1.3, 2.5, 1.2], "#C8CDD4", { line: LINE.hero });
  k.box("metal", [x + 0.66, 1.6, z], [0.04, 1.4, 0.9], "#AEB4BC", { line: LINE.ridge });
  k.box("glass", [x + 0.68, 1.75, z], [0.02, 0.7, 0.6], "#3A4A5A", { line: LINE.seam });
  k.cyl("metal", [x, 2.95, z], 0.55, 0.22, 0.9, "#B8BEC8", { seg: 20, line: LINE.ridge });
  gunungKeripik(k, [x, 3.2, z], 0.4, { seed: 4 });
  k.box("plastic", [x + 0.4, 1.1, z + 0.62], [0.42, 0.5, 0.06], "#2A2A30", { line: LINE.ridge });
  for (let i = 0; i < 3; i++) k.cyl("plastic", [x + 0.28 + i * 0.12, 1.0, z + 0.66], 0.03, 0.03, 0.03, ["#2E9A5E", "#F2C230", "#D8322A"][i], { rot: [Math.PI / 2, 0, 0], seg: 10, line: LINE.seam });
  // Nosel gas: pipa dari mesin ke atas konveyor.
  k.cyl("metal", [x + 0.95, NOSEL[1] + 0.05, z], 0.05, 0.05, 0.6, "#B8BEC8", { rot: [0, 0, Math.PI / 2], seg: 10, line: LINE.ridge });
  k.cyl("metal", [NOSEL[0], NOSEL[1] - 0.1, z], 0.07, 0.035, 0.22, "#5A5E66", { seg: 12, line: LINE.ridge });
  k.papan("decal1", [1, 2], [2, 4], [x, 2.25, z + 0.61], [1.0, 0.25], 0, { line: LINE.ridge });
};

/** Tiga tabung N2 di belakang kiri, pipa biru ke mesin. */
const tabungN2 = (k: Kit) => {
  const xs = [-4.7, -4.0, -3.3];
  xs.forEach((x) => {
    tabungGas(k, [x, -4.3], { tinggi: 2.6, r: 0.3, warna: BIRU });
    k.papan("decal1", [1, 0], [2, 4], [x, 1.5, -4.3 + 0.31], [0.42, 0.42], 0, { line: LINE.ridge });
  });
  k.cyl("metal", [-4.0, 3.0, -4.3], 0.05, 0.05, 1.6, BIRU, { rot: [0, 0, Math.PI / 2], seg: 10, line: LINE.ridge });
  for (const x of xs) k.cyl("metal", [x, 2.85, -4.3], 0.035, 0.035, 0.3, BIRU, { seg: 8, line: LINE.seam });
  k.cyl("metal", [-3.25, 3.0, -2.45], 0.05, 0.05, 3.7, BIRU, { rot: [Math.PI / 2, 0, 0], seg: 10, line: LINE.ridge });
  k.cyl("metal", [-3.25, 2.75, -0.6], 0.05, 0.05, 0.5, BIRU, { seg: 10, line: LINE.ridge });
};

/** Penggoreng besar + nampan keripik di belakang tengah. */
const penggoreng = (k: Kit) => {
  const x = 0.6;
  const z = -4.0;
  k.box("metal", [x, 0.55, z], [2.6, 1.1, 1.3], "#B8BEC8", { line: LINE.hero });
  k.box("metal", [x, 1.12, z], [2.5, 0.06, 1.2], "#5A4A2A", { line: LINE.ridge });
  k.box("metal", [x + 0.4, 2.6, z], [2.0, 0.7, 1.4], "#C8CDD4", { line: LINE.ridge });
  k.box("metal", [x + 0.4, 3.6, z], [0.6, 1.4, 0.6], "#AEB4BC", { line: LINE.ridge });
  for (const s of [-1, 1]) k.box("metal", [x + s * 1.25, 1.75, z + 0.5], [0.08, 1.2, 0.08], "#3A3E46", { line: LINE.seam });
  // Nampan keripik matang di depan penggoreng.
  k.box("metal", [x + 0.2, 0.85, z + 1.2], [1.6, 0.08, 0.7], "#C8CDD4", { line: LINE.ridge });
  for (const s of [-1, 1]) for (const t of [-1, 1]) k.box("metal", [x + 0.2 + s * 0.75, 0.4, z + 1.2 + t * 0.3], [0.05, 0.8, 0.05], "#3A3E46", { line: LINE.seam });
  gunungKeripik(k, [x - 0.2, 0.89, z + 1.2], 0.42, { seed: 9 });
  gunungKeripik(k, [x + 0.6, 0.89, z + 1.2], 0.3, { seed: 13, warna: "#E8A830" });
  k.papan("decal1", [0, 3], [2, 4], [x + 0.4, 2.6, z + 0.71], [1.6, 0.35], 0, { line: LINE.ridge });
};

/** Meja mandor di kanan depan: meja kayu, telepon, tumpukan map, kursi. */
const mejaMandor = (k: Kit) => {
  const x = 3.6;
  const z = 2.9;
  k.box("wood", [x, 0.76, z], [1.6, 0.06, 0.8], "#7A5232", { line: LINE.hero, tex: 1.2 });
  k.box("wood", [x, 0.38, z - 0.36], [1.5, 0.7, 0.04], "#5A3A22", { line: LINE.ridge });
  for (const s of [-1, 1]) k.box("wood", [x + s * 0.74, 0.38, z], [0.06, 0.74, 0.74], "#5A3A22", { line: LINE.ridge });
  k.box("plastic", [x + 0.5, 0.84, z - 0.1], [0.26, 0.1, 0.2], "#2A2A30", { line: LINE.ridge });
  for (let i = 0; i < 5; i++) k.box("paper", [x - 0.4, 0.8 + i * 0.03, z], [0.34, 0.025, 0.26], i % 2 ? "#F4F1E8" : "#F2E2B8", { rot: [0, i * 0.15, 0], line: LINE.seam });
  k.papan("decal1", [1, 3], [2, 4], [x, 2.0, ROOM.front - 0.05], [0.8, 0.4], Math.PI, { line: LINE.ridge });
};

const build = (k: Kit, p: Readonly<Record<string, string>>) => {
  const room = ROOM;
  shellWalls(k, room, p, [JENDELA]);
  skyCard(k, [-8.5, 3.4, 0.2], [0.05, 6, 14]);
  floor(k, room, p, { tile: 1.0 });
  // Garis keselamatan kuning di lantai sepanjang konveyor dan lorong.
  for (const z of [KONVEYOR.z - 0.75, KONVEYOR.z + 0.75, 1.9]) k.box("road", [0.3, 0.004, z], [9.6, 0.006, 0.09], "#F2C230", { line: LINE.none, noWear: true });
  for (let x = -4.6; x < 5; x += 0.6) k.box("road", [x, 0.005, 1.9], [0.26, 0.007, 0.09], "#1E1A22", { line: LINE.none, noWear: true });
  // Dinding dua warna: hijau bawah, krem atas (dari palette.wall), lis gelap.
  for (const [at, size] of [
    [[0, 0.7, room.back + 0.02], [room.x - room.left, 1.4, 0.03]],
    [[room.x - 0.02, 0.7, (room.back + room.front) / 2], [0.03, 1.4, room.front - room.back]],
    [[room.left + 0.02, 0.7, (room.back + room.front) / 2], [0.03, 1.4, room.front - room.back]],
  ] as const) {
    k.box("plaster", at as V3, size as V3, HIJAU, { line: LINE.seam, tex: 0.6 });
  }
  k.box("metal", [0, 1.42, room.back + 0.04], [room.x - room.left, 0.06, 0.05], "#2E3A3A", { line: LINE.seam });
  k.box("metal", [room.x - 0.04, 1.42, (room.back + room.front) / 2], [0.05, 0.06, room.front - room.back], "#2E3A3A", { line: LINE.seam });
  opening(k, room, JENDELA, "#3A4A5A", p);
  // Atap: pelat seng + rangka baja melintang.
  k.box("roof", [0, room.ceiling + 0.05, (room.back + room.front) / 2], [room.x - room.left + 0.6, 0.08, room.front - room.back + 0.6], "#8A949E", { line: LINE.none, noWear: true });
  for (let z = room.back + 0.8; z < room.front; z += 1.8) {
    k.box("metal", [0, room.ceiling - 0.15, z], [room.x - room.left, 0.22, 0.12], "#3A4A5E", { line: LINE.ridge });
    for (let x = room.left + 0.8; x < room.x; x += 1.6) k.box("metal", [x, room.ceiling - 0.4, z], [0.06, 0.5, 0.06], "#3A4A5E", { line: LINE.seam, rot: [0, 0, 0.5] });
  }
  for (const x of [-2.6, 0.6, 3.4]) k.box("metal", [x, room.ceiling - 0.6, (room.back + room.front) / 2], [0.12, 0.12, room.front - room.back], "#3A4A5E", { line: LINE.ridge });
  // Lampu gantung industri: kap kerucut hijau tua (kaca menyala = practical).
  LAMPU.forEach((pt) => {
    lampuGantung(k, pt, room.ceiling - 0.6);
    k.cyl("metal", [pt[0], pt[1] + 0.1, pt[2]], 0.08, 0.34, 0.22, "#2E5A4A", { seg: 16, line: LINE.ridge });
  });
  // Papan nama besar di dinding belakang + poster.
  k.papan("decal1", [0, 0], [2, 4], [-2.0, 2.45, room.back + 0.05], [2.6, 0.7], 0, { line: LINE.hero });
  k.papan("decal1", [0, 1], [2, 4], [3.2, 2.1, room.back + 0.05], [1.4, 0.45], 0, { line: LINE.ridge });
  k.papan("decal1", [0, 2], [2, 4], [room.x - 0.05, 2.0, -2.0], [0.7, 0.9], -Math.PI / 2, { line: LINE.ridge });
  k.papan("decal1", [1, 1], [2, 4], [room.left + 0.05, 2.0, 2.2], [1.6, 0.5], Math.PI / 2, { line: LINE.ridge });

  konveyor(k, KONVEYOR.x0, KONVEYOR.x1, KONVEYOR.z, { y: KONVEYOR.y });
  mesinKemas(k);
  tabungN2(k);
  penggoreng(k);
  mejaMandor(k);
  // Ujung konveyor: kardus penampung berisi bungkus.
  kardus(k, [3.55, KONVEYOR.z], { w: 0.7, h: 0.6, d: 0.6 });
  for (let i = 0; i < 3; i++) bungkus(k, [3.4 + i * 0.15, 0.55, KONVEYOR.z + (i - 1) * 0.12], "#D8322A", { yaw: 0.4 * i, s: 0.8 });
  // Palet kardus di kanan, tumpukan bungkus jadi di rak kecil.
  paletKardus(k, [4.5, -3.6], { n: 2, m: 2, lapis: 3, seed: 3 });
  paletKardus(k, [4.6, -1.6], { n: 2, m: 2, lapis: 2, seed: 7 });
  paletKardus(k, [-4.4, 3.4], { n: 2, m: 2, lapis: 3, seed: 11 });
  k.box("metal", [-4.9, 1.0, 0.8], [0.5, 2.0, 1.6], "#9AA4AE", { line: LINE.ridge });
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 5; i++) bungkus(k, [-4.85, 0.25 + r * 0.45, 0.2 + i * 0.3], i % 2 ? "#D8322A" : shade("#D8322A", 0.85), { yaw: Math.PI / 2, s: 0.9 });
  // Troli + ember di depan.
  k.box("metal", [-1.2, 0.35, 2.8], [0.9, 0.06, 0.6], "#5A5E66", { line: LINE.ridge });
  kardus(k, [-1.2, 2.8], { y: 0.38, w: 0.6, h: 0.4, d: 0.45 });
  for (const s of [-1, 1]) k.cyl("plastic", [-1.2 + s * 0.35, 0.1, 2.8], 0.1, 0.1, 0.06, "#1E1E24", { rot: [Math.PI / 2, 0, 0], seg: 12, line: LINE.seam });
};

export const PABRIK: SetDef = {
  id: "pabrik",
  room: ROOM,
  openings: [JENDELA],
  skyFrom: [-0.95, 0, 0.2],
  practicals: LAMPU.map((at, i) => ({ id: `lampu${i}`, kind: "bulb" as const, at, onColor: "#FFD9A0", offColor: "#55524E", glowPx: 70, spill: 0.6, spillReach: 5 })),
  seats: {},
  marks: { nosel: NOSEL, mesin: [-3.25, 1.3, KONVEYOR.z], tabung: [-4.0, 1.5, -4.3], penggoreng: [0.6, 1.0, -4.0], meja: [3.6, 0.8, 2.9], kardus: [3.55, 0.6, KONVEYOR.z], lampu: LAMPU[1] },
  table: null,
  palette: { wall: KREM, floorA: "#7E9A8E", floorB: "#72907F", slab: "#2A302E", wood: "#7A5232", woodDark: "#5A3A22", woodWarm: "#A87A4A", rod: "#2E2B33", curtain: "#CFC0AB", iron: "#3A4A5A" },
  build,
  bounceAt: [0, 1.6, 0.5],
  paint: { decal1: SIGNS, sky: paintLangit, floor: (c, w) => paintFloorTerrazzo(c, w, "#7E9A8E"), metal: paintBaja },
  paintDaySky: paintLangit,
  decalSize: { decal1: [1024, 1024] },
  matOpts: { plaster: { grime: 0.25, mottle: 0.3 }, metal: { grime: 0.06, mottle: 0.1 }, floor: { grime: 0.2 } },
  contacts: [{ p: [0.3, 0.012, KONVEYOR.z], s: [6, 1] }],
};
