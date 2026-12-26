import * as THREE from "three";
import type { Kit } from "../mesin/rich/kit";
import { LINE } from "../mesin/rich/kit";
import { floor, opening, shade, shellWalls, skyCard } from "../mesin/rich/parts";
import type { Opening, Painter, RoomDef, SetDef, V3 } from "../mesin/rich/set";
import { paintFloorBoards, paintFloorTerrazzo } from "../mesin/rich/textures";
import { atlas, papanTulisan, posterIklan } from "./rakit";

/**
 * KANTOR (universal, bukan khas satu negara): tiga ruang gedung kantor kota.
 *   lobi({ cermin })   lobi lift: dua pintu lift baja + penunjuk lantai, (opsional) cermin besar di kanan lift,
 *                      jendela kota di kiri, meja resepsionis, bangku, tanaman, lampu panel.
 *   RUANG_BOS          ruang pemilik gedung: jendela kota lebar, meja kayu, rak buku, lampu meja.
 *   DALAM_LIFT         dalam lift sempit: dinding panel baja, cermin di belakang, panel tombol, pegangan.
 * Semua titik lantai y = 0. Lihat `marks` tiap set untuk titik penting (pintu lift, cermin, meja).
 *
 *   LOBI siang: CAHAYA.SIANG_DALAM   RUANG_BOS: CAHAYA.LAMPU + ubah { pointAt: RUANG_BOS.marks.lampu }
 *   DALAM_LIFT: CAHAYA.LIFT (neon putih sejuk)
 */

/* ------------------------------------------------------------------------------- lukisan */

/** Langit kota siang di balik jendela: gedung-gedung tinggi berjendela. */
export const paintKotaSiang: Painter = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h * 0.8);
  g.addColorStop(0, "#4E8CD6");
  g.addColorStop(1, "#BFDDF2");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  let n = 7;
  const rnd = () => {
    n = (n * 9301 + 49297) % 233280;
    return n / 233280;
  };
  for (const [tone, base, scale] of [
    ["#9DB4C8", 0.62, 0.7],
    ["#6F8BA6", 0.72, 1],
  ] as const) {
    for (let x = -0.05; x < 1.05; ) {
      const bw = (0.08 + rnd() * 0.12) * scale;
      const bh = (0.18 + rnd() * 0.36) * scale;
      c.fillStyle = shade(tone, 0.9 + rnd() * 0.2);
      c.fillRect(w * x, h * (base - bh), w * bw, h * (1 - base + bh));
      c.fillStyle = "rgba(255,250,220,0.45)";
      for (let yy = base - bh + 0.02; yy < base; yy += 0.025) for (let xx = x + 0.01; xx < x + bw - 0.01; xx += 0.025) if (rnd() > 0.3) c.fillRect(w * xx, h * yy, w * 0.012, h * 0.012);
      x += bw + 0.01;
    }
  }
};

/** Cermin: perak kebiruan dengan pantulan miring. */
export const paintCermin: Painter = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#8FA6B8");
  g.addColorStop(0.5, "#5E7488");
  g.addColorStop(1, "#9AB0C2");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(235,245,255,0.45)";
  for (const [x0, ww] of [
    [0.1, 0.12],
    [0.3, 0.05],
    [0.62, 0.16],
  ] as const) {
    c.beginPath();
    c.moveTo(w * x0, h);
    c.lineTo(w * (x0 + ww), h);
    c.lineTo(w * (x0 + ww + 0.4), 0);
    c.lineTo(w * (x0 + 0.4), 0);
    c.closePath();
    c.fill();
  }
};

/** Penunjuk lantai: panel hitam, panah, angka merah. */
const paintPenunjuk =
  (angka: string): Painter =>
  (c, w, h) => {
    c.fillStyle = "#16161C";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#FF5A3A";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${h * 0.7}px Arial Black, Arial, sans-serif`;
    c.fillText(angka, w * 0.62, h * 0.55);
    c.beginPath();
    c.moveTo(w * 0.22, h * 0.2);
    c.lineTo(w * 0.34, h * 0.5);
    c.lineTo(w * 0.1, h * 0.5);
    c.closePath();
    c.fill();
  };

/** Panel tombol lift. */
const paintTombol: Painter = (c, w, h) => {
  c.fillStyle = "#B8BEC6";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#16161C";
  c.fillRect(w * 0.15, h * 0.05, w * 0.7, h * 0.12);
  c.fillStyle = "#FF5A3A";
  c.font = `900 ${h * 0.09}px Arial Black, Arial, sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText("7", w / 2, h * 0.11);
  for (let r = 0; r < 6; r++)
    for (let i = 0; i < 2; i++) {
      const x = w * (0.32 + i * 0.36);
      const y = h * (0.28 + r * 0.11);
      c.beginPath();
      c.arc(x, y, w * 0.12, 0, Math.PI * 2);
      c.fillStyle = r === 2 && i === 1 ? "#FFD94A" : "#E8ECF0";
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = "#3A3A44";
      c.stroke();
      c.fillStyle = "#3A3A44";
      c.font = `800 ${w * 0.12}px Arial, sans-serif`;
      c.fillText(String(12 - (r * 2 + i)), x, y + 1);
    }
};

const SIGNS = atlas(2, 4, [
  papanTulisan("ARUNA TOWER", { latar: "#1E2A44", tinta: "#F2D27A", kecil: "OFFICE & BUSINESS", tepi: "#F2D27A" }),
  papanTulisan("LIFT", { latar: "#2A2A30", tinta: "#FFFFFF", kecil: "LANTAI 1 - 20", tepi: "#9AA0A8" }),
  papanTulisan("RESEPSIONIS", { latar: "#F2EEE4", tinta: "#1E2A44" }),
  posterIklan("TERIMA KASIH", "#2E8F86", "#F2D27A"),
  papanTulisan("CEO", { latar: "#6A4A2E", tinta: "#F2D27A", kecil: "B. HARTONO", tepi: "#F2D27A" }),
  posterIklan("VISI KAMI", "#24305A", "#F2C230"),
  papanTulisan("DILARANG MEROKOK", { latar: "#FFFFFF", tinta: "#C8322A" }),
  papanTulisan("TANGGA DARURAT", { latar: "#2E9A5E", tinta: "#FFFFFF" }),
]);

/* ------------------------------------------------------------------------------- bagian */

/** Tanaman pot besar. */
const tanaman = (k: Kit, x: number, z: number, s = 1) => {
  k.cyl("glaze", [x, 0.3 * s, z], 0.26 * s, 0.2 * s, 0.6 * s, "#E8E2D6", { seg: 16, line: LINE.ridge });
  const leaf = new THREE.SphereGeometry(0.16 * s, 8, 6);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    const d = 0.08 + (i % 4) * 0.06;
    k.geo("plaster", leaf, [x + Math.cos(a) * d * s, (0.7 + (i % 5) * 0.16) * s, z + Math.sin(a) * d * s], shade("#4E9A56", 0.8 + (i % 3) * 0.15), { line: LINE.seam });
  }
};

/** Plafon datar + list. */
const plafon = (k: Kit, room: RoomDef, warna: string) => {
  const xc = (room.x + room.left) / 2;
  const zc = (room.back + room.front) / 2;
  k.box("plaster", [xc, room.ceiling + 0.03, zc], [room.x - room.left + 0.6, 0.06, room.front - room.back + 0.6], warna, { line: LINE.none, noWear: true, tex: 0.4 });
  k.box("plaster", [xc, room.ceiling + 0.25, zc], [room.x - room.left + 1, 0.05, room.front - room.back + 1], "#1A1520", { line: LINE.none, noWear: true });
};

/** Dinding kantor bersih: cat rata dengan noise sangat halus (tanpa noda). */
export const paintCatBersih: Painter = (c, w, h) => {
  c.fillStyle = "#C8C8C8";
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 12345.678) % 1;
    c.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";
    c.fillRect(Math.abs(x) * w, Math.abs(y) * h, 6, 6);
  }
};

/* ------------------------------------------------------------------------------- lobi */

const LOBI_ROOM: RoomDef = { x: 4.4, left: -4.4, back: -3, front: 7, ceiling: 3.8, wall: 0.22 };
const LOBI_WINDOW: Opening = { wall: "left", y0: 0.6, y1: 3.3, a0: 0.6, a1: 5.6, bars: [0.2, 0.4, 0.6, 0.8], barWidth: 0.08, rails: [0.5], railWidth: 0.06, curtainNear: 0, curtainFar: 0, curtainLow: 0 };
const LIFT_A = -1.25;
const LIFT_B = 1.25;
/** Cermin di dinding belakang, kanan lift B. */
export const CERMIN = { x: 3.2, y0: 0.3, y1: 2.6, w: 1.16, z: -3 } as const;
const CERMIN_HOLE: Opening = { wall: "back", y0: CERMIN.y0, y1: CERMIN.y1, a0: CERMIN.x - CERMIN.w / 2, a1: CERMIN.x + CERMIN.w / 2, bars: [], barWidth: 0.03, rails: [], railWidth: 0.03, curtainNear: 0, curtainFar: 0, curtainLow: 0 };
/** Lampu gantung bola (glow hangat). */
const PENDANT: readonly V3[] = [
  [-2.2, 2.75, 1.2],
  [0, 2.75, 1.2],
  [2.2, 2.75, 1.2],
  [0, 2.75, 4.4],
];

const HIJAU = "#2E5A4A";
const NAVY = "#24305A";
const EMAS = "#C8A050";
const WALNUT = "#5A3A22";

/** Direktori lantai: papan navy, tulisan emas. */
const paintDirektori: Painter = (c, w, h) => {
  c.fillStyle = NAVY;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = EMAS;
  c.lineWidth = 8;
  c.strokeRect(10, 10, w - 20, h - 20);
  c.fillStyle = "#F2D27A";
  c.textAlign = "center";
  c.font = `900 ${h * 0.07}px Arial Black, Arial, sans-serif`;
  c.fillText("DIREKTORI", w / 2, h * 0.11);
  c.textAlign = "left";
  c.font = `700 ${h * 0.042}px Arial, sans-serif`;
  const rows = ["20  ARUNA HOLDINGS", "18  KANTOR HUKUM", "15  STUDIO DESAIN", "12  ASURANSI", "9   KLINIK GIGI", "7   AKUNTAN", "5   AGEN TRAVEL", "3   KAFE & RESTO", "1   LOBI"];
  rows.forEach((r, i) => c.fillText(r, w * 0.1, h * (0.22 + i * 0.085)));
};

/** Lukisan: bukit dan matahari. */
const paintLukisan =
  (a: string, b: string, cc: string): Painter =>
  (c, w, h) => {
    c.fillStyle = a;
    c.fillRect(0, 0, w, h);
    c.fillStyle = cc;
    c.beginPath();
    c.arc(w * 0.68, h * 0.32, w * 0.16, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = b;
    c.beginPath();
    c.moveTo(0, h * 0.75);
    c.quadraticCurveTo(w * 0.3, h * 0.45, w * 0.55, h * 0.7);
    c.quadraticCurveTo(w * 0.8, h * 0.5, w, h * 0.65);
    c.lineTo(w, h);
    c.lineTo(0, h);
    c.fill();
  };

const LOBI_SIGNS = atlas(2, 4, [
  papanTulisan("ARUNA TOWER", { latar: NAVY, tinta: "#F2D27A", tepi: EMAS }),
  papanTulisan("LIFT", { latar: "#1E1E24", tinta: "#F2D27A", kecil: "LANTAI 1 - 20", tepi: EMAS }),
  papanTulisan("RESEPSIONIS", { latar: "#F2EEE4", tinta: NAVY, tepi: EMAS }),
  paintLukisan("#E8C890", "#3E7A5A", "#E2452E"),
  paintLukisan("#9AC4E2", "#2E5A8A", "#F2C230"),
  posterIklan("KAFE LANTAI 3", "#7A3A20", "#F2C230"),
  papanTulisan("TANGGA DARURAT", { latar: "#2E9A5E", tinta: "#FFFFFF" }),
  papanTulisan("SELAMAT PAGI", { latar: "#F2EEE4", tinta: "#7A2E2A", tepi: EMAS }),
]);

/** Lantai marmer hangat: kotak krem dan hijau tua berselang. */
const lantaiCatur = (k: Kit, x0: number, x1: number, z0: number, z1: number) => {
  const s = 0.9;
  for (let ix = 0; x0 + ix * s < x1; ix++)
    for (let iz = 0; z0 + iz * s < z1; iz++) {
      const x = x0 + s / 2 + ix * s;
      const z = z0 + s / 2 + iz * s;
      const dark = (ix + iz) % 2 === 1;
      k.box("floor", [x, -0.018, z], [s - 0.004, 0.036, s - 0.004], dark ? "#3E5E4E" : "#E2C9A0", { tile: true, turn: (ix * 3 + iz) % 4, line: LINE.seam });
    }
  k.box("plaster", [(x0 + x1) / 2, -0.05, (z0 + z1) / 2], [x1 - x0 + 0.4, 0.02, z1 - z0 + 0.4], "#1A1410", { line: LINE.none, noWear: true });
};

/** Dinding berpanel: kayu walnut bawah, hijau tua atas, lis emas. */
const dindingPanel = (k: Kit, at: (a: number, y: number, n: number) => V3, size: (sa: number, sy: number, sn: number) => V3, a0: number, a1: number, skip: (a: number) => boolean = () => false) => {
  for (let a = a0; a < a1 - 0.01; a += 0.6) {
    const am = a + 0.3;
    if (skip(am)) continue;
    k.box("wood", at(am, 0.65, 0.03), size(0.58, 1.2, 0.05), WALNUT, { line: LINE.seam, tex: 1.4 });
    k.box("wood", at(am, 0.65, 0.06), size(0.42, 0.95, 0.02), shade(WALNUT, 1.2), { line: LINE.seam, tex: 1.4 });
    k.box("plaster", at(am, 2.5, 0.02), size(0.6, 2.4, 0.03), HIJAU, { line: LINE.none, noWear: true, tex: 0.6 });
    k.box("metal", at(am, 1.28, 0.06), size(0.6, 0.05, 0.05), EMAS, { line: LINE.seam });
    k.box("metal", at(am, 3.62, 0.06), size(0.6, 0.08, 0.08), EMAS, { line: LINE.seam });
  }
};

/** Bingkai kuningan + pintu baja lift + panel penunjuk (angka ditempel dari cerita). */
const pintuLiftMewah = (k: Kit, x: number, z: number) => {
  k.box("metal", [x, 1.3, z + 0.04], [1.7, 2.7, 0.08], EMAS, { line: LINE.ridge });
  k.box("metal", [x, 1.22, z + 0.07], [1.36, 2.42, 0.04], "#3A3A40", { line: LINE.ridge });
  for (const s of [-1, 1]) k.box("plastic", [x + s * 0.33, 1.2, z + 0.1], [0.64, 2.36, 0.03], "#C8CDD4", { line: LINE.ridge });
  k.box("plastic", [x, 1.2, z + 0.12], [0.012, 2.36, 0.01], "#2A2A30", { line: LINE.none });
  k.box("metal", [x, 2.95, z + 0.06], [0.72, 0.36, 0.06], EMAS, { line: LINE.ridge });
  k.box("decal3", [x, 2.95, z + 0.095], [0.58, 0.26, 0.02], "#FFFFFF", { tile: true, line: LINE.seam });
};

/** Sofa tunggu berlengan, menghadap +x (di dinding kiri). */
const sofa = (k: Kit, x: number, z: number, panjang: number, warna: string) => {
  k.box("cloth", [x, 0.32, z], [0.8, 0.3, panjang], warna, { line: LINE.ridge });
  k.box("cloth", [x - 0.32, 0.72, z], [0.18, 0.62, panjang], shade(warna, 0.9), { line: LINE.ridge });
  for (const s of [-1, 1]) k.box("cloth", [x, 0.55, z + s * (panjang / 2 + 0.06)], [0.8, 0.5, 0.14], shade(warna, 0.85), { line: LINE.ridge });
  for (let i = 0; i < Math.round(panjang / 0.7); i++) k.box("cloth", [x + 0.04, 0.52, z - panjang / 2 + 0.35 + i * 0.7], [0.7, 0.12, 0.66], shade(warna, 1.1), { line: LINE.seam });
};

export type LobiOpts = { readonly cermin?: boolean };

export const lobi = (o: LobiOpts = {}): SetDef => {
  const room = LOBI_ROOM;
  const openings = o.cermin ? [LOBI_WINDOW, CERMIN_HOLE] : [LOBI_WINDOW];
  const palette = { wall: HIJAU, floorA: "#E2C9A0", floorB: "#3E5E4E", slab: "#1A1410", wood: "#8A6440", woodDark: WALNUT, woodWarm: "#A87A4A", rod: "#2E2B33", curtain: "#CFC0AB", iron: EMAS };
  const build = (k: Kit, p: Readonly<Record<string, string>>) => {
    shellWalls(k, room, p, openings);
    skyCard(k, [-8, 2.6, 3], [0.05, 10, 18]);
    lantaiCatur(k, room.left, room.x, room.back, room.front);
    plafon(k, room, "#E8DCC4");
    for (let z = -2.2; z < 7; z += 1.6) k.box("wood", [0, room.ceiling - 0.08, z], [8.8, 0.16, 0.18], WALNUT, { line: LINE.ridge });
    for (const x of [-2.9, 0, 2.9]) k.box("wood", [x, room.ceiling - 0.08, 2], [0.18, 0.16, 10], WALNUT, { line: LINE.ridge });
    opening(k, room, LOBI_WINDOW, EMAS, p);
    const B = room.back;
    const skipBack = (a: number) => Math.abs(a - LIFT_A) < 0.95 || Math.abs(a - LIFT_B) < 0.95 || (!!o.cermin && Math.abs(a - CERMIN.x) < 0.75);
    dindingPanel(k, (a, y, n) => [a, y, B + n], (sa, sy, sn) => [sa, sy, sn], room.left, room.x, skipBack);
    dindingPanel(k, (a, y, n) => [room.x - n, y, a], (sa, sy, sn) => [sn, sy, sa], room.back, room.front);
    dindingPanel(k, (a, y, n) => [room.left + n, y, a], (sa, sy, sn) => [sn, sy, sa], room.back, LOBI_WINDOW.a0);
    pintuLiftMewah(k, LIFT_A, B);
    pintuLiftMewah(k, LIFT_B, B);
    // Tombol panggil, papan LIFT, jam dinding besar (jarum dari cerita), direktori.
    k.box("metal", [0, 1.15, B + 0.06], [0.18, 0.4, 0.05], EMAS, { line: LINE.ridge });
    for (const y of [1.24, 1.06]) k.cyl("glass", [0, y, B + 0.1], 0.04, 0.04, 0.02, "#FFD94A", { rot: [Math.PI / 2, 0, 0], seg: 12, line: LINE.seam });
    k.papan("decal1", [1, 0], [2, 4], [0, 3.25, B + 0.07], [0.9, 0.45], 0, { line: LINE.ridge });
    k.cyl("metal", [0, 2.3, B + 0.06], 0.42, 0.42, 0.06, EMAS, { rot: [Math.PI / 2, 0, 0], seg: 32, line: LINE.ridge });
    k.cyl("plastic", [0, 2.3, B + 0.08], 0.36, 0.36, 0.04, "#F6F2E8", { rot: [Math.PI / 2, 0, 0], seg: 32, line: LINE.seam });
    k.box("decal2", [-3.0, 1.75, B + 0.05], [1.2, 1.6, 0.02], "#FFFFFF", { tile: true, line: LINE.hero });
    k.box("metal", [-3.0, 1.75, B + 0.035], [1.3, 1.7, 0.02], EMAS, { line: LINE.ridge });
    // Lukisan di dinding kanan, poster kafe di kiri.
    for (const [z, cell] of [
      [-0.6, [1, 1]],
      [1.8, [0, 2]],
    ] as const) {
      k.box("metal", [room.x - 0.04, 2.2, z], [0.04, 1.0, 1.3], EMAS, { line: LINE.ridge });
      k.papan("decal1", cell, [2, 4], [room.x - 0.07, 2.2, z], [1.16, 0.86], -Math.PI / 2, { line: LINE.seam });
    }
    k.papan("decal1", [1, 2], [2, 4], [room.left + 0.06, 2.0, -1.5], [0.9, 0.9], Math.PI / 2, { line: LINE.ridge });
    // Resepsionis kanan depan: meja navy berlis emas, papan nama, lampu meja, telepon, cangkir kopi.
    k.box("wood", [3.2, 0.55, 4.0], [0.9, 1.1, 2.8], NAVY, { line: LINE.hero });
    k.box("metal", [2.74, 0.55, 4.0], [0.02, 0.9, 2.6], EMAS, { line: LINE.ridge });
    k.box("wood", [3.2, 1.13, 4.0], [1.05, 0.06, 2.95], WALNUT, { line: LINE.ridge });
    k.papan("decal1", [0, 0], [2, 4], [2.72, 0.7, 4.0], [1.8, 0.5], -Math.PI / 2, { line: LINE.ridge });
    k.papan("decal1", [0, 1], [2, 4], [room.x - 0.06, 2.9, 4.0], [1.8, 0.6], -Math.PI / 2, { line: LINE.ridge });
    k.box("plastic", [3.4, 1.34, 3.4], [0.06, 0.36, 0.52], "#1E1E24", { line: LINE.ridge });
    k.cyl("metal", [3.3, 1.38, 4.9], 0.02, 0.02, 0.44, "#2A2A30", { seg: 6 });
    k.cyl("metal", [3.3, 1.62, 4.9], 0.1, 0.18, 0.18, "#2E6E4A", { seg: 14, line: LINE.ridge });
    k.cyl("glaze", [2.95, 1.2, 4.4], 0.05, 0.04, 0.1, "#F2EEE6", { seg: 12, line: LINE.seam });
    // Sofa tunggu, meja kopi + majalah, tanaman besar, tempat payung, karpet.
    sofa(k, -3.9, 3.0, 2.4, NAVY);
    k.box("wood", [-2.9, 0.42, 3.0], [0.7, 0.05, 1.2], WALNUT, { line: LINE.ridge });
    k.box("wood", [-2.9, 0.2, 3.0], [0.6, 0.4, 1.0], shade(WALNUT, 0.8), { line: LINE.seam });
    for (let i = 0; i < 3; i++) k.box("paper", [-2.9 + (i - 1) * 0.18, 0.46, 2.8 + i * 0.12], [0.22, 0.02, 0.3], ["#C8322A", "#2E8FD8", "#F2C230"][i], { line: LINE.seam, rot: [0, i * 0.3, 0] });
    tanaman(k, -3.7, -2.3, 1.35);
    tanaman(k, 2.35, -2.45, 1.1);
    tanaman(k, -3.8, 5.6, 1.2);
    tanaman(k, 3.8, 1.6, 1.25);
    k.cyl("metal", [-2.4, 0.3, -2.5], 0.14, 0.14, 0.6, EMAS, { seg: 14, line: LINE.ridge });
    k.box("cloth", [0, 0.006, 0.4], [3.6, 0.012, 2.0], "#7A2E2A", { line: LINE.seam, noWear: true });
    k.box("cloth", [0, 0.008, 0.4], [3.3, 0.012, 1.7], "#9A3E36", { line: LINE.none, noWear: true });
    for (const s of [-1, 1]) k.box("cloth", [0, 0.01, 0.4 + s * 0.78], [3.3, 0.012, 0.06], EMAS, { line: LINE.none, noWear: true });
    // Lampu gantung bola.
    PENDANT.forEach((pt) => {
      k.cyl("metal", [pt[0], (pt[1] + room.ceiling) / 2 + 0.1, pt[2]], 0.008, 0.008, room.ceiling - pt[1] - 0.2, "#2A2A30", { seg: 5, line: LINE.none });
      k.cyl("metal", [pt[0], pt[1] + 0.18, pt[2]], 0.05, 0.08, 0.08, EMAS, { seg: 12, line: LINE.seam });
    });
    // Cermin: bingkai kuningan + ruang pantulan di balik dinding (bayangan cermin sisi kanan lobi).
    if (o.cermin) {
      const { x, y0, y1, w } = CERMIN;
      for (const s of [-1, 1]) k.box("metal", [x + s * (w / 2 + 0.06), (y0 + y1) / 2, B + 0.06], [0.12, y1 - y0 + 0.24, 0.12], EMAS, { line: LINE.hero });
      for (const y of [y0 - 0.06, y1 + 0.06]) k.box("metal", [x, y, B + 0.06], [w + 0.24, 0.12, 0.12], EMAS, { line: LINE.hero });
      const zM = B - 7;
      lantaiCatur(k, x - 2.4, room.x + 0.2, zM, B - 0.12);
      k.box("plaster", [x, 2, zM], [5, 4, 0.2], HIJAU, { line: LINE.ridge, noWear: true });
      dindingPanel(k, (a, y, n) => [room.x - n, y, a], (sa, sy, sn) => [sn, sy, sa], zM, B - 0.2);
      dindingPanel(k, (a, y, n) => [x - 2.4 + n, y, a], (sa, sy, sn) => [sn, sy, sa], zM, B - 0.2);
      k.box("plaster", [x, room.ceiling + 0.03, (zM + B) / 2], [5, 0.06, 7.2], "#E8DCC4", { line: LINE.none, noWear: true });
      tanaman(k, 3.8, B - 4.6, 1.25);
      k.box("wood", [3.2, 0.55, B - 7 + 0.6], [0.9, 1.1, 1.2], NAVY, { line: LINE.ridge });
    }
  };
  return {
    id: o.cermin ? "lobi-cermin" : "lobi",
    room,
    openings,
    skyFrom: [-0.85, 0, 0.5],
    practicals: PENDANT.map((pt, i) => ({ id: `gantung${i}`, kind: "bulb" as const, at: pt, onColor: "#FFD9A0", offColor: "#8A8070", glowPx: 70, spill: i === 3 ? 0.8 : 0.5, spillReach: 4 })),
    seats: {},
    marks: {
      liftA: [LIFT_A, 1.2, room.back],
      liftB: [LIFT_B, 1.2, room.back],
      penunjukA: [LIFT_A, 2.95, room.back + 0.11],
      penunjukB: [LIFT_B, 2.95, room.back + 0.11],
      jam: [0, 2.3, room.back + 0.11],
      cermin: [CERMIN.x, (CERMIN.y0 + CERMIN.y1) / 2, room.back],
      resepsionis: [3.2, 1.13, 4.0],
      kopi: [2.95, 1.25, 4.4],
    },
    table: null,
    palette,
    build,
    bounceAt: [0, 1.6, 2],
    paint: { decal1: LOBI_SIGNS, decal2: paintDirektori, decal3: paintPenunjuk("7"), floor: (c, w) => paintMarmer(c, w), sky: paintKotaSiang, plaster: paintCatBersih },
    paintDaySky: paintKotaSiang,
    decalSize: { decal1: [1024, 1024], decal2: [400, 540], decal3: [256, 120] },
    matOpts: { plaster: { grime: 0.04, mottle: 0.12 }, wood: { grime: 0.12 }, floor: { grime: 0.08 }, metal: { grime: 0.02, mottle: 0.05 } },
    contacts: [],
  };
};

/** Lantai marmer: urat halus + lis emas (warna dari warna tegel). */
const paintMarmer = (c: CanvasRenderingContext2D, w: number) => {
  c.fillStyle = "#F4F0E8";
  c.fillRect(0, 0, w, w);
  c.strokeStyle = "rgba(120,100,70,0.3)";
  c.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(0, w * (0.1 + i * 0.2));
    c.bezierCurveTo(w * 0.3, w * (0.2 + i * 0.17), w * 0.6, w * (0.05 + i * 0.2), w, w * (0.18 + i * 0.19));
    c.stroke();
  }
  c.strokeStyle = "rgba(200,160,80,0.5)";
  c.lineWidth = 6;
  c.strokeRect(3, 3, w - 6, w - 6);
};

/* ------------------------------------------------------------------------------- ruang bos */

const BOS_ROOM: RoomDef = { x: 3.2, left: -3.2, back: -2.6, front: 5, ceiling: 3.3, wall: 0.22 };
const BOS_WINDOW: Opening = { wall: "back", y0: 0.6, y1: 3.0, a0: -2.8, a1: 2.8, bars: [0.25, 0.5, 0.75], barWidth: 0.08, rails: [], railWidth: 0.05, curtainNear: 0, curtainFar: 0, curtainLow: 0 };
const LAMPU_BOS: V3 = [-1.0, 1.55, -0.9];

const bosBuild = (k: Kit, p: Readonly<Record<string, string>>) => {
  const room = BOS_ROOM;
  shellWalls(k, room, p, [BOS_WINDOW]);
  skyCard(k, [0, 2.4, -6], [16, 10, 0.05]);
  floor(k, room, p, { tile: 0.3 });
  plafon(k, room, "#EFE8DA");
  opening(k, room, BOS_WINDOW, "#2E2E36", p);
  // Karpet, meja kayu besar, kursi bos.
  k.box("cloth", [0, 0.006, 0.2], [4.2, 0.012, 3], "#6A2E2A", { line: LINE.seam, noWear: true });
  k.box("wood", [0, 0.78, -0.9], [2.6, 0.08, 1.1], "#6A4426", { line: LINE.hero, tex: 1 });
  k.box("wood", [0, 0.4, -0.6], [2.5, 0.72, 0.06], "#5A3A20", { line: LINE.ridge });
  for (const s of [-1, 1]) k.box("wood", [s * 1.2, 0.4, -0.9], [0.08, 0.76, 1.0], "#5A3A20", { line: LINE.ridge });
  k.box("cloth", [0, 0.55, -1.75], [0.7, 0.12, 0.6], "#1E1E24", { line: LINE.ridge });
  k.box("cloth", [0, 1.15, -2.05], [0.7, 1.1, 0.14], "#1E1E24", { line: LINE.ridge });
  // Monitor, lampu meja, papan nama.
  k.box("plastic", [0.8, 1.12, -1.2], [0.7, 0.42, 0.04], "#1E1E24", { line: LINE.ridge });
  k.box("plastic", [0.8, 0.88, -1.2], [0.06, 0.16, 0.06], "#3A3A44", { line: LINE.seam });
  k.cyl("metal", [-1.0, 1.05, -0.9], 0.012, 0.012, 0.5, "#2A2830", { seg: 6 });
  k.cyl("metal", [-1.0, 1.4, -0.9], 0.08, 0.16, 0.16, "#2E6E4A", { seg: 14, line: LINE.ridge });
  k.papan("decal1", [0, 2], [2, 4], [0.0, 0.92, -0.33], [0.5, 0.2], 0, { line: LINE.ridge });
  // Rak buku kanan + poster kiri.
  for (let r = 0; r < 4; r++) {
    k.box("wood", [room.x - 0.25, 0.45 + r * 0.6, 1.2], [0.4, 0.04, 2.2], "#6A4426", { line: LINE.ridge });
    for (let i = 0; i < 12; i++) k.box("paper", [room.x - 0.27, 0.62 + r * 0.6, 0.2 + i * 0.17], [0.28, 0.28 + (i % 3) * 0.05, 0.12], ["#B5413A", "#2E5A8A", "#D8B04A", "#3E7A4E", "#E8E2D6"][(i + r) % 5], { line: LINE.seam });
  }
  k.papan("decal1", [1, 2], [2, 4], [room.left + 0.03, 1.8, 0.8], [1.0, 1.0], Math.PI / 2, { line: LINE.ridge });
  // Tanaman di sudut.
  tanaman(k, -2.6, -2.1, 1.1);
};

export const RUANG_BOS: SetDef = {
  id: "ruang-bos",
  room: BOS_ROOM,
  openings: [BOS_WINDOW],
  skyFrom: [0.3, 0, -0.95],
  practicals: [{ id: "lampu", kind: "bulb", at: LAMPU_BOS, onColor: "#FFE2A8", offColor: "#55524E", glowPx: 60, spill: 0 }],
  seats: {},
  marks: { meja: [0, 0.82, -0.9], lampu: LAMPU_BOS, kursi: [0, 0.6, -1.75] },
  table: null,
  palette: { wall: "#E6D8BE", floorA: "#8A6440", floorB: "#7A5634", slab: "#2A2018", wood: "#5A3E26", woodDark: "#3A2818", woodWarm: "#7A5634", rod: "#2E2B33", curtain: "#CFC0AB", iron: "#2E2E36" },
  build: bosBuild,
  bounceAt: [0, 1.5, 0.5],
  paint: { decal1: SIGNS, sky: paintKotaSiang, floor: (c, w) => paintFloorBoards(c, w, "#8A6440"), plaster: paintCatBersih },
  paintDaySky: paintKotaSiang,
  decalSize: { decal1: [1024, 1024] },
  matOpts: { plaster: { grime: 0.15, mottle: 0.25 }, wood: { grime: 0.2 } },
  contacts: [],
};

/* ------------------------------------------------------------------------------- dalam lift */

const LIFT_ROOM: RoomDef = { x: 1.05, left: -1.05, back: -1.0, front: 1.6, ceiling: 2.5, wall: 0.08 };

const liftBuild = (k: Kit) => {
  const room = LIFT_ROOM;
  // Lantai, dinding panel baja, plafon lampu.
  k.box("floor", [0, -0.02, 0.3], [2.1, 0.04, 2.6], "#5A5652", { line: LINE.seam, tile: true });
  for (const s of [-1, 1]) {
    k.box("metal", [s * 1.08, 1.25, 0.3], [0.06, 2.5, 2.6], "#B8BEC6", { line: LINE.ridge });
    for (let i = 0; i < 3; i++) k.box("metal", [s * 1.04, 1.25, -0.6 + i * 0.75], [0.02, 2.3, 0.7], shade("#C8CDD4", 0.95 + i * 0.03), { line: LINE.seam });
    k.cyl("metal", [s * 0.98, 0.95, 0.2], 0.025, 0.025, 1.8, "#D8DCE2", { rot: [Math.PI / 2, 0, 0], seg: 10, line: LINE.ridge });
  }
  k.box("metal", [0, 1.25, room.back - 0.03], [2.2, 2.5, 0.06], "#B8BEC6", { line: LINE.ridge });
  k.box("metal", [0, 1.4, room.back + 0.01], [1.5, 2.0, 0.02], "#D8B86A", { line: LINE.ridge });
  k.box("decal2", [0, 1.4, room.back + 0.03], [1.36, 1.86, 0.02], "#FFFFFF", { tile: true, line: LINE.seam });
  k.box("decal3", [0.96, 1.3, 1.0], [0.02, 0.62, 0.22], "#FFFFFF", { tile: true, rot: [0, -Math.PI / 2, 0], line: LINE.ridge });
  k.box("plaster", [0, room.ceiling + 0.03, 0.3], [2.2, 0.06, 2.8], "#E8ECF0", { line: LINE.none, noWear: true });
  k.box("glass", [0, room.ceiling - 0.02, 0.1], [1.4, 0.03, 1.2], "#F6F8F0", { line: LINE.seam });
  // Pintu di depan (di belakang kamera, menutup ruang).
  k.box("metal", [0, 1.25, room.front + 0.04], [2.2, 2.5, 0.06], "#A8AEB6", { line: LINE.ridge });
};

export const DALAM_LIFT: SetDef = {
  id: "dalam-lift",
  room: LIFT_ROOM,
  openings: [],
  skyFrom: [0, 0, 1],
  practicals: [],
  seats: {},
  marks: { cermin: [0, 1.4, -0.98], tombol: [0.96, 1.3, 1.0], lampu: [0, 2.3, 0.1] },
  table: null,
  palette: { wall: "#B8BEC6", floorA: "#5A5652", floorB: "#4A4642", slab: "#222" },
  build: liftBuild,
  bounceAt: [0, 1.4, 0.3],
  paint: { decal2: paintCermin, decal3: paintTombol, floor: (c, w) => paintFloorTerrazzo(c, w, "#6A6660") },
  decalSize: { decal2: [300, 420], decal3: [160, 460] },
  matOpts: { metal: { grime: 0.02, mottle: 0.05 }, plaster: { grime: 0.05 } },
  contacts: [],
};
