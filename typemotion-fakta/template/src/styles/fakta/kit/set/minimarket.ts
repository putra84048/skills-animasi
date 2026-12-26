import type { Kit } from "../mesin/rich/kit";
import { LINE } from "../mesin/rich/kit";
import { floor, opening, shellWalls, skyCard } from "../mesin/rich/parts";
import type { Opening, Painter, RoomDef, SetDef, V3 } from "../mesin/rich/set";
import { paintFloorTerrazzo } from "../mesin/rich/textures";
import { atlas, barisBungkus, bungkus, kardus, paintBaja, papanTulisan, posterIklan } from "./rakit";

/**
 * MINIMARKET (universal): toko swalayan kecil siang hari. Etalase kaca lebar di dinding kiri
 * (jalan dan toko seberang terlihat), dua rak gondola berisi bungkus snack warna-warni di tengah
 * (lorong utama x -0.75..0.75), kulkas minuman berpintu kaca di dinding belakang, dinding snack
 * di kanan, meja kasir di kanan depan, lampu tabung di plafon, pita merah-kuning khas minimarket.
 *
 *   SIANG: CAHAYA.MINIMARKET (neon netral + cahaya etalase)
 * Kamera biasanya di z 4..6 melihat ke -z (lorong) atau dari lorong ke kasir (x +).
 * Titik: `marks.lorong`, `kasir`, `rakKiri`, `rakKanan`, `kulkas`, `pintu`.
 */

const ROOM: RoomDef = { x: 3.8, left: -3.8, back: -4.2, front: 6, ceiling: 3.2, wall: 0.22 };
const ETALASE: Opening = { wall: "left", y0: 0.12, y1: 2.6, a0: -1.2, a1: 5.2, bars: [0.2, 0.4, 0.6, 0.8], barWidth: 0.07, rails: [0.86], railWidth: 0.05, curtainNear: 0, curtainFar: 0, curtainLow: 0 };
const MERAH = "#D8322A";
const KUNING = "#F2C230";
const SNACK = ["#D8322A", "#F2C230", "#2E6FD8", "#2E9A5E", "#EF8B2C", "#7D5BA6", "#E8679A", "#2FA39A"];
/** Lampu tabung di plafon (practical "tube" sepanjang x). */
const TABUNG: readonly V3[] = [
  [-1.6, 3.12, -2.6],
  [1.6, 3.12, -2.6],
  [-1.6, 3.12, 0.4],
  [1.6, 3.12, 0.4],
  [-1.6, 3.12, 3.4],
  [1.6, 3.12, 3.4],
];

/** Jalan siang di balik etalase: langit, toko seberang berwarna, aspal, motor parkir. */
const paintJalan: Painter = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h * 0.55);
  g.addColorStop(0, "#7EB4EE");
  g.addColorStop(1, "#CFE4F6");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const ruko = ["#E89A7C", "#F0D28E", "#8CC7B0", "#9EC4E2", "#E8B03A"];
  for (let i = 0; i < 5; i++) {
    const x = (i / 5) * w;
    const top = h * (0.3 + (i % 2) * 0.05);
    c.fillStyle = ruko[i];
    c.fillRect(x, top, w / 5 + 1, h * 0.62 - top);
    c.fillStyle = "rgba(40,50,70,0.55)";
    for (let r = 0; r < 2; r++) c.fillRect(x + w * 0.03, top + h * (0.04 + r * 0.1), w * 0.14, h * 0.06);
    c.fillStyle = ["#1F5FB0", "#D8322A", "#2E9A5E", "#7A3AA0", "#F28C1E"][i];
    c.fillRect(x + w * 0.01, h * 0.5, w / 5 - w * 0.02, h * 0.035);
  }
  c.fillStyle = "#8C8A86";
  c.fillRect(0, h * 0.62, w, h * 0.38);
  c.fillStyle = "#EDE8DA";
  for (let x = 0; x < w; x += w / 6) c.fillRect(x, h * 0.75, w / 12, h * 0.01);
  c.fillStyle = "#B8B4AA";
  c.fillRect(0, h * 0.62, w, h * 0.04);
};

const SIGNS = atlas(2, 4, [
  papanTulisan("MINIMART SEGAR", { latar: MERAH, tinta: "#FFFFFF", kecil: "BUKA SETIAP HARI", tepi: KUNING }),
  papanTulisan("KASIR", { latar: KUNING, tinta: MERAH, tepi: MERAH }),
  papanTulisan("KERIPIK & SNACK", { latar: "#1F5FB0", tinta: "#FFFFFF", tepi: KUNING }),
  papanTulisan("MINUMAN DINGIN", { latar: "#2E9A5E", tinta: "#FFFFFF", tepi: "#F2F0EA" }),
  posterIklan("KRIPIKU", MERAH, KUNING),
  posterIklan("HEMAT!", KUNING, MERAH),
  papanTulisan("PROMO", { latar: KUNING, tinta: MERAH, kecil: "BELI 2 LEBIH HEMAT", tepi: MERAH }),
  papanTulisan("SELAMAT DATANG", { latar: "#F2F0EA", tinta: MERAH, tepi: MERAH }),
]);

/** Rak gondola dua muka sepanjang z di x, dari z0 ke z1: alas, sekat tengah, 4 tingkat bungkus di tiap muka. */
const gondola = (k: Kit, x: number, z0: number, z1: number, seed: number) => {
  const L = z1 - z0;
  const zc = (z0 + z1) / 2;
  k.box("plastic", [x, 0.08, zc], [0.9, 0.16, L], "#E8E6E0", { line: LINE.ridge });
  k.box("metal", [x, 0.95, zc], [0.06, 1.75, L], "#D8D6CE", { line: LINE.ridge });
  k.box("metal", [x, 1.86, zc], [0.12, 0.08, L + 0.04], MERAH, { line: LINE.ridge });
  for (const s of [-1, 1]) {
    for (const [i, y] of [0.18, 0.58, 0.98, 1.38].entries()) {
      k.box("plastic", [x + s * 0.22, y, zc], [0.4, 0.03, L], "#ECEAE4", { line: LINE.seam });
      k.box("plastic", [x + s * 0.43, y + 0.02, zc], [0.02, 0.06, L], i % 2 ? KUNING : "#F4F2EA", { line: LINE.seam });
      barisBungkus(k, y + 0.015, z0, z1, x + s * 0.24, SNACK, { sepanjang: "z", yaw: s * (Math.PI / 2), s: 0.9, seed: seed + i * 7 + (s > 0 ? 3 : 0) });
    }
  }
  for (const zz of [z0, z1]) k.box("plastic", [x, 0.95, zz], [0.9, 1.9, 0.04], "#E2E0D8", { line: LINE.ridge });
  k.papan("decal1", [0, 1], [2, 4], [x, 2.1, z1 + 0.03], [0.8, 0.4], 0, { line: LINE.ridge });
};

const build = (k: Kit, p: Readonly<Record<string, string>>) => {
  const room = ROOM;
  shellWalls(k, room, p, [ETALASE]);
  skyCard(k, [-7.5, 1.6, 2], [0.05, 7, 16]);
  // Trotoar di luar etalase.
  k.box("road", [-5.2, -0.03, 2], [2.6, 0.06, 12], "#B8B4AA", { line: LINE.seam, noWear: true });
  floor(k, room, p, { tile: 0.6 });
  k.box("plaster", [0, room.ceiling + 0.03, (room.back + room.front) / 2], [room.x - room.left + 0.6, 0.06, room.front - room.back + 0.6], "#EEEAE0", { line: LINE.none, noWear: true });
  for (let z = room.back + 0.6; z < room.front; z += 0.6) k.box("plaster", [0, room.ceiling + 0.0, z], [room.x - room.left, 0.012, 0.012], "#C8C4BA", { line: LINE.none, noWear: true });
  opening(k, room, ETALASE, "#C8CDD4", p);
  // Pita khas minimarket keliling dinding: merah + kuning.
  for (const [y, h, c] of [
    [2.78, 0.24, MERAH],
    [2.6, 0.1, KUNING],
  ] as const) {
    k.box("plaster", [0, y, room.back + 0.03], [room.x - room.left, h, 0.03], c, { line: LINE.seam, noWear: true });
    k.box("plaster", [room.x - 0.03, y, (room.back + room.front) / 2], [0.03, h, room.front - room.back], c, { line: LINE.seam, noWear: true });
  }
  k.box("plaster", [0, 0.06, room.back + 0.02], [room.x - room.left, 0.12, 0.03], "#3A3A40", { line: LINE.seam, noWear: true });
  // Papan nama besar di dinding belakang.
  k.papan("decal1", [0, 0], [2, 4], [-0.2, 2.45, room.back + 0.06], [2.6, 0.72], 0, { line: LINE.hero });

  // Kulkas minuman berpintu kaca di dinding belakang (x -3.6 .. 0.4).
  const kz = room.back + 0.42;
  k.box("plastic", [-1.6, 1.0, kz], [4.0, 2.0, 0.8], "#E8ECF0", { line: LINE.ridge });
  for (let d = 0; d < 4; d++) {
    const x = -3.1 + d * 1.0;
    k.box("plastic", [x, 1.0, kz + 0.38], [0.92, 1.8, 0.04], "#2A3A4A", { line: LINE.seam });
    for (let r = 0; r < 4; r++) {
      k.box("metal", [x, 0.32 + r * 0.42, kz + 0.2], [0.86, 0.02, 0.3], "#C8CDD4", { line: LINE.none });
      for (let i = 0; i < 6; i++) k.cyl("plastic", [x - 0.36 + i * 0.145, 0.44 + r * 0.42, kz + 0.24], 0.04, 0.04, 0.22, SNACK[(i + r + d) % SNACK.length], { seg: 8, line: LINE.seam });
    }
    k.box("glass", [x, 1.0, kz + 0.41], [0.86, 1.72, 0.012], "#D8E8F6", { line: LINE.none });
    k.box("metal", [x + 0.38, 1.0, kz + 0.44], [0.03, 0.5, 0.03], "#B8BEC8", { line: LINE.seam });
  }
  k.papan("decal1", [1, 1], [2, 4], [-1.6, 2.15, kz + 0.42], [1.4, 0.3], 0, { line: LINE.ridge });

  // Rak snack tinggi di dinding kanan + papan KERIPIK & SNACK.
  const rx = room.x - 0.28;
  k.box("plastic", [rx, 0.95, -0.9], [0.5, 1.9, 5.6], "#E2E0D8", { line: LINE.ridge });
  for (const [i, y] of [0.18, 0.56, 0.94, 1.32, 1.7].entries()) {
    k.box("plastic", [rx - 0.05, y, -0.9], [0.44, 0.03, 5.6], "#ECEAE4", { line: LINE.seam });
    barisBungkus(k, y + 0.015, -3.7, 1.9, rx - 0.08, SNACK, { sepanjang: "z", yaw: -Math.PI / 2, s: 0.95, seed: 40 + i * 5 });
  }
  k.papan("decal1", [0, 1], [2, 4], [room.x - 0.05, 2.2, -0.9], [2.2, 0.5], -Math.PI / 2, { line: LINE.ridge });
  k.papan("decal1", [0, 2], [2, 4], [room.x - 0.05, 2.2, 2.4], [0.7, 0.9], -Math.PI / 2, { line: LINE.ridge });

  // Dua gondola di tengah.
  gondola(k, -1.45, -3.0, 1.2, 11);
  gondola(k, 1.45, -3.0, 1.2, 23);
  // Keranjang belanja merah bertumpuk + papan PROMO + kardus stok.
  for (let i = 0; i < 4; i++) k.box("plastic", [-3.1, 0.12 + i * 0.07, 4.9], [0.5, 0.2, 0.34], MERAH, { line: LINE.ridge });
  k.papan("decal1", [0, 3], [2, 4], [0, 2.6, -1.8], [1.1, 0.55], 0, { line: LINE.ridge });
  k.cyl("metal", [0, 2.98, -1.8], 0.006, 0.006, 0.3, "#2A2830", { seg: 4, line: LINE.none });
  kardus(k, [-0.1, -3.55], { w: 0.5, h: 0.36, d: 0.4 });
  kardus(k, [0.45, -3.6], { w: 0.5, h: 0.3, d: 0.4, yaw: 0.2 });
  // Keranjang promo snack di dekat etalase (bungkus menumpuk), di luar lorong supaya tidak menutupi tokoh.
  k.box("plastic", [-2.9, 0.35, 2.6], [0.9, 0.7, 0.6], "#E8E6E0", { line: LINE.ridge });
  k.box("plastic", [-2.9, 0.72, 2.6], [0.94, 0.06, 0.64], KUNING, { line: LINE.ridge });
  for (let i = 0; i < 7; i++) bungkus(k, [-3.22 + (i % 4) * 0.21, 0.72 + Math.floor(i / 4) * 0.1, 2.52 + (i % 2) * 0.12], SNACK[i % 3 === 0 ? 0 : i % SNACK.length], { yaw: (i - 3) * 0.2, s: 0.95 });
  k.papan("decal1", [1, 2], [2, 4], [-2.9, 1.0, 2.92], [0.6, 0.5], 0, { line: LINE.ridge });

  // Kasir kanan depan: meja L, mesin kasir, rak permen, papan KASIR.
  k.box("wood", [2.5, 0.5, 3.6], [0.7, 1.0, 2.2], MERAH, { line: LINE.hero });
  k.box("plastic", [2.5, 1.02, 3.6], [0.8, 0.05, 2.3], "#F2F0EA", { line: LINE.ridge });
  k.box("wood", [1.9, 0.5, 4.75], [1.9, 1.0, 0.6], MERAH, { line: LINE.ridge });
  k.box("plastic", [1.9, 1.02, 4.75], [2.0, 0.05, 0.7], "#F2F0EA", { line: LINE.ridge });
  k.box("plastic", [2.55, 1.18, 3.1], [0.36, 0.24, 0.4], "#2A2A30", { line: LINE.ridge });
  k.box("plastic", [2.62, 1.42, 3.1], [0.06, 0.24, 0.34], "#3A4A5A", { line: LINE.seam, rot: [0, 0, 0.3] });
  for (let i = 0; i < 6; i++) bungkus(k, [2.3 + (i % 2) * 0.22, 1.05 + Math.floor(i / 2) * 0.0, 3.9 + Math.floor(i / 2) * 0.22], SNACK[i % SNACK.length], { yaw: -Math.PI / 2, s: 0.7 });
  k.box("plastic", [room.x - 0.25, 1.4, 4.0], [0.4, 1.6, 1.8], "#E2E0D8", { line: LINE.ridge });
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 8; i++) k.box("paper", [room.x - 0.32, 0.75 + r * 0.38, 3.25 + i * 0.2], [0.14, 0.24, 0.16], SNACK[(i * 3 + r) % SNACK.length], { line: LINE.seam });
  k.papan("decal1", [1, 0], [2, 4], [2.5, 2.4, 3.6], [0.9, 0.45], -Math.PI / 2, { line: LINE.ridge });
  k.cyl("metal", [2.5, 2.85, 3.6], 0.006, 0.006, 0.4, "#2A2830", { seg: 4, line: LINE.none });
  // Poster di dinding kiri dekat etalase, keset di pintu.
  k.papan("decal1", [1, 3], [2, 4], [room.left + 0.04, 1.9, -2.6], [1.2, 0.6], Math.PI / 2, { line: LINE.ridge });
  k.papan("decal1", [0, 2], [2, 4], [room.left + 0.04, 1.6, -1.9 + 0.0], [0.5, 0.7], Math.PI / 2, { line: LINE.ridge });
  k.box("cloth", [-3.0, 0.006, 5.2], [1.2, 0.012, 0.8], "#2E5A3A", { line: LINE.seam, noWear: true });
  // Lampu tabung (badan lampu; cahayanya practical).
  TABUNG.forEach((t) => k.box("metal", [t[0], t[1] + 0.05, t[2]], [1.36, 0.05, 0.16], "#D8DCE2", { line: LINE.seam }));
};

export const MINIMARKET: SetDef = {
  id: "minimarket",
  room: ROOM,
  openings: [ETALASE],
  skyFrom: [-0.95, 0, 0.3],
  practicals: TABUNG.map((at, i) => ({ id: `tabung${i}`, kind: "tube" as const, at, onColor: "#F6FAFF", offColor: "#C8CCD0", glowPx: 60 })),
  seats: {},
  marks: { lorong: [0, 1.0, -0.8], kasir: [2.5, 1.05, 3.6], rakKiri: [-1.45, 1.0, -0.8], rakKanan: [1.45, 1.0, -0.8], kulkas: [-1.6, 1.0, -3.4], pintu: [-3.8, 1.2, 4.6], promo: [-2.9, 0.8, 2.6] },
  table: null,
  palette: { wall: "#F2E8D4", floorA: "#CFC6B2", floorB: "#BAB09A", slab: "#3A3430", wood: "#8A6440", woodDark: "#5A3A22", woodWarm: "#A87A4A", rod: "#2E2B33", curtain: "#CFC0AB", iron: "#9AA4AE" },
  build,
  bounceAt: [0, 1.5, 1],
  paint: { decal1: SIGNS, sky: paintJalan, floor: (c, w) => paintFloorTerrazzo(c, w, "#D0C8B6"), metal: paintBaja },
  paintDaySky: paintJalan,
  decalSize: { decal1: [1024, 1024] },
  matOpts: { plaster: { grime: 0.08, mottle: 0.15 }, metal: { grime: 0.03, mottle: 0.06 }, floor: { grime: 0.12 } },
  contacts: [
    { p: [-1.45, 0.012, -0.9], s: [1.1, 4.4] },
    { p: [1.45, 0.012, -0.9], s: [1.1, 4.4] },
    { p: [2.5, 0.012, 3.8], s: [1.0, 2.6] },
  ],
};

/** Warna bungkus snack yang dipakai set ini (untuk kartu bungkus di cerita). */
export const WARNA_SNACK = SNACK;
