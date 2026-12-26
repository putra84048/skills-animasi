import type { Kit } from "../mesin/rich/kit";
import { LINE } from "../mesin/rich/kit";
import { opening, shade, shellWalls, skyCard } from "../mesin/rich/parts";
import type { Opening, Painter, RoomDef, SetDef, V3 } from "../mesin/rich/set";
import { paintFloorTerrazzo } from "../mesin/rich/textures";
import { paintCatBersih } from "./kantor";
import { atlas, paintBaja, papanTulisan } from "./rakit";

/**
 * BANDARA (universal, dibangun baru): ruang tunggu keberangkatan terminal modern.
 * Dinding belakang = kaca tirai setinggi 5 m menghadap apron (pesawat + garbarata dilukis),
 * plafon bilah kayu bergelombang, lantai granit abu besar dengan garis arah teal, papan jadwal
 * keberangkatan gantung (huruf kuning), konter check-in bercahaya di kiri, deret kursi tunggu
 * di kanan, pilar putih, troli koper, pot tanaman.
 *
 * Palet: abu dingin + kayu madu + aksen teal dan koral (bukan krem-hangat set lama).
 * Kamera biasanya di z 4..8 melihat ke -z (kaca + pesawat). Titik: `marks.tengah`, `papan`,
 * `konter`, `kursi`, `kaca`.
 */

const ROOM: RoomDef = { x: 6, left: -6, back: -6, front: 9, ceiling: 5.6, wall: 0.3 };
const KACA: Opening = { wall: "back", y0: 0.06, y1: 5.0, a0: -5.8, a1: 5.8, bars: [0.083, 0.167, 0.25, 0.333, 0.417, 0.5, 0.583, 0.667, 0.75, 0.833, 0.917], barWidth: 0.07, rails: [0.36, 0.72], railWidth: 0.05, curtainNear: 0, curtainFar: 0, curtainLow: 0 };

const TEAL = "#1FA3A0";
const KORAL = "#FF6B5A";
const MADU = "#C9925A";
const ARANG = "#262A33";
const PUTIH = "#F2F4F6";

/**
 * Apron siang: langit biru, pesawat besar berekor koral, garbarata, landasan.
 * Kartu langit 26 x 9 m (pusat y 2.6) memakai kanvas tegak, jadi semua digambar dalam meter
 * lewat X()/Y() supaya proporsi pesawat benar setelah direntang.
 */
export const paintApron: Painter = (c, w, h) => {
  const X = (m: number) => w * (m / 26 + 0.5);
  const Y = (m: number) => h * ((7.1 - m) / 9);
  const g = c.createLinearGradient(0, 0, 0, Y(1.6));
  g.addColorStop(0, "#4E98E6");
  g.addColorStop(1, "#CFE8FA");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(255,255,255,0.8)";
  for (const [x, y] of [
    [-9, 5.6],
    [3, 6.2],
    [9, 5.0],
  ] as const)
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.ellipse(X(x + i * 0.9), Y(y + (i % 2) * 0.15), X(1.1) - X(0), h * 0.022, 0, 0, Math.PI * 2);
      c.fill();
    }
  // Gedung terminal seberang + menara kontrol.
  c.fillStyle = "#A8BCCC";
  c.fillRect(0, Y(2.3), w, Y(1.6) - Y(2.3));
  c.fillStyle = "#8AA4B8";
  c.fillRect(X(8.4), Y(4.6), X(9.0) - X(8.4), Y(1.6) - Y(4.6));
  c.fillRect(X(8.0), Y(5.1), X(9.4) - X(8.0), Y(4.6) - Y(5.1));
  // Apron beton + garis kuning.
  c.fillStyle = "#9A9EA4";
  c.fillRect(0, Y(1.6), w, h - Y(1.6));
  c.fillStyle = "#F2C230";
  c.fillRect(0, Y(0.5), w, h * 0.008);
  // Pesawat tampak samping, moncong ke kiri, menutupi tengah kaca.
  const yC = 2.4;
  const r = 1.2;
  const nose = -7.5;
  const tail = 7.5;
  c.fillStyle = "#F7F8FA";
  c.beginPath();
  c.moveTo(X(nose), Y(yC - r * 0.3));
  c.quadraticCurveTo(X(nose - 0.4), Y(yC + r * 0.9), X(nose + 2.2), Y(yC + r));
  c.lineTo(X(tail - 1.5), Y(yC + r));
  c.lineTo(X(tail + 1.2), Y(yC + r * 0.6));
  c.lineTo(X(tail), Y(yC - r * 0.4));
  c.lineTo(X(nose + 2.2), Y(yC - r));
  c.quadraticCurveTo(X(nose), Y(yC - r), X(nose), Y(yC - r * 0.3));
  c.closePath();
  c.fill();
  // Ekor koral + garis koral.
  c.fillStyle = KORAL;
  c.beginPath();
  c.moveTo(X(tail - 2.6), Y(yC + r));
  c.lineTo(X(tail - 0.2), Y(yC + r + 3.2));
  c.lineTo(X(tail + 1.2), Y(yC + r + 3.2));
  c.lineTo(X(tail + 1.0), Y(yC + r * 0.6));
  c.closePath();
  c.fill();
  c.fillRect(X(nose + 1), Y(yC - r * 0.2), X(tail) - X(nose + 1), h * 0.012);
  // Jendela kabin + kokpit.
  c.fillStyle = "#2A3A4A";
  for (let x = nose + 3; x < tail - 2; x += 0.55) c.fillRect(X(x), Y(yC + r * 0.45), X(0.22) - X(0), h * 0.014);
  c.beginPath();
  c.moveTo(X(nose + 0.4), Y(yC + r * 0.5));
  c.lineTo(X(nose + 1.4), Y(yC + r * 0.62));
  c.lineTo(X(nose + 1.4), Y(yC + r * 0.3));
  c.lineTo(X(nose + 0.2), Y(yC + r * 0.25));
  c.closePath();
  c.fill();
  // Sayap + mesin.
  c.fillStyle = "#D2D7DE";
  c.beginPath();
  c.moveTo(X(-1.5), Y(yC - r * 0.5));
  c.lineTo(X(2.5), Y(yC - r * 1.4));
  c.lineTo(X(3.3), Y(yC - r * 1.4));
  c.lineTo(X(1.2), Y(yC - r * 0.5));
  c.closePath();
  c.fill();
  c.fillStyle = "#AEB6C0";
  c.beginPath();
  c.ellipse(X(0.6), Y(yC - r * 1.2), X(1.1) - X(0), h * 0.04, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#2A2E36";
  c.beginPath();
  c.ellipse(X(-0.45), Y(yC - r * 1.2), X(0.15) - X(0), h * 0.032, 0, 0, Math.PI * 2);
  c.fill();
  // Roda.
  for (const x of [nose + 2, 0.8, 1.6]) {
    c.fillStyle = "#555B64";
    c.fillRect(X(x) - 2, Y(yC - r), 4, Y(0.4) - Y(yC - r));
    c.fillStyle = "#1E2026";
    c.beginPath();
    c.arc(X(x), Y(0.35), h * 0.018, 0, Math.PI * 2);
    c.fill();
  }
  // Garbarata dari kiri ke pintu depan.
  c.fillStyle = "#C8CDD4";
  c.fillRect(0, Y(yC + 1.3), X(nose + 2.6), Y(yC - 0.2) - Y(yC + 1.3));
  c.fillStyle = "#9AA2AC";
  c.fillRect(X(-11), Y(yC - 0.2), X(-10.6) - X(-11), Y(0) - Y(yC - 0.2));
  c.fillStyle = "rgba(40,60,80,0.35)";
  for (let x = -13; x < nose + 2; x += 0.9) c.fillRect(X(x), Y(yC + 0.9), X(0.5) - X(0), Y(yC + 0.3) - Y(yC + 0.9));
  // Mobil bagasi kuning.
  c.fillStyle = "#F2C230";
  c.fillRect(X(-3.5), Y(1.1), X(1.8) - X(0), Y(0.2) - Y(1.1));
  c.fillStyle = "#2A3A4A";
  c.fillRect(X(-2.4), Y(1.5), X(0.6) - X(0), Y(1.1) - Y(1.5));
};

/** Papan jadwal keberangkatan: latar arang, huruf kuning, status warna. */
const paintJadwal: Painter = (c, w, h) => {
  c.fillStyle = "#14171E";
  c.fillRect(0, 0, w, h);
  c.fillStyle = TEAL;
  c.fillRect(0, 0, w, h * 0.16);
  c.fillStyle = "#FFFFFF";
  c.font = `900 ${h * 0.1}px Arial Black, Arial, sans-serif`;
  c.textBaseline = "middle";
  c.textAlign = "left";
  c.fillText("DEPARTURES", w * 0.04, h * 0.085);
  c.textAlign = "right";
  c.fillText("09:41", w * 0.96, h * 0.085);
  const rows = [
    ["08:55", "LISBON", "GATE 7", "BOARDING", "#3DDC84"],
    ["09:20", "OSLO", "GATE 12", "DELAYED", KORAL],
    ["09:45", "TOKYO", "GATE 3", "ON TIME", "#FFD21F"],
    ["10:10", "NAIROBI", "GATE 9", "ON TIME", "#FFD21F"],
    ["10:35", "LIMA", "GATE 1", "CANCELLED", KORAL],
    ["11:00", "SEOUL", "GATE 14", "ON TIME", "#FFD21F"],
  ];
  c.font = `800 ${h * 0.078}px Arial, sans-serif`;
  rows.forEach((r, i) => {
    const y = h * (0.25 + i * 0.13);
    c.fillStyle = i % 2 ? "#1C2029" : "#181B23";
    c.fillRect(0, y - h * 0.06, w, h * 0.12);
    c.textAlign = "left";
    c.fillStyle = "#FFD21F";
    c.fillText(r[0], w * 0.04, y);
    c.fillText(r[1], w * 0.22, y);
    c.fillText(r[2], w * 0.52, y);
    c.fillStyle = r[4];
    c.textAlign = "right";
    c.fillText(r[3], w * 0.96, y);
  });
};

/** Papan arah gantung: arang, ikon pesawat, panah. */
const paintArah: Painter = (c, w, h) => {
  c.fillStyle = "#FFD21F";
  c.fillRect(0, 0, w, h);
  c.fillStyle = ARANG;
  c.font = `900 ${h * 0.46}px Arial Black, Arial, sans-serif`;
  c.textBaseline = "middle";
  c.textAlign = "left";
  c.fillText("GATES 1-14", w * 0.24, h * 0.52);
  // Ikon pesawat.
  c.save();
  c.translate(w * 0.11, h * 0.5);
  c.rotate(-0.6);
  c.fillRect(-h * 0.3, -h * 0.05, h * 0.6, h * 0.1);
  c.beginPath();
  c.moveTo(-h * 0.05, 0);
  c.lineTo(h * 0.08, -h * 0.3);
  c.lineTo(h * 0.15, -h * 0.3);
  c.lineTo(h * 0.1, 0);
  c.lineTo(h * 0.15, h * 0.3);
  c.lineTo(h * 0.08, h * 0.3);
  c.closePath();
  c.fill();
  c.restore();
  c.beginPath();
  c.moveTo(w * 0.86, h * 0.25);
  c.lineTo(w * 0.96, h * 0.5);
  c.lineTo(w * 0.86, h * 0.75);
  c.closePath();
  c.fill();
  c.fillRect(w * 0.8, h * 0.42, w * 0.07, h * 0.16);
};

const SIGNS = atlas(2, 4, [
  paintJadwal,
  paintArah,
  papanTulisan("CHECK-IN A", { latar: TEAL, tinta: "#FFFFFF", kecil: "COUNTERS 1-6", tepi: ARANG }),
  papanTulisan("CHECK-IN B", { latar: KORAL, tinta: "#FFFFFF", kecil: "COUNTERS 7-12", tepi: ARANG }),
  papanTulisan("GATE 7", { latar: ARANG, tinta: "#FFD21F", kecil: "LISBON 08:55", tepi: "#FFD21F" }),
  papanTulisan("1", { latar: "#FFFFFF", tinta: ARANG, tepi: TEAL }),
  papanTulisan("2", { latar: "#FFFFFF", tinta: ARANG, tepi: TEAL }),
  papanTulisan("3", { latar: "#FFFFFF", tinta: ARANG, tepi: TEAL }),
]);

/** Lantai granit besar + garis arah. */
const lantai = (k: Kit, room: RoomDef) => {
  const s = 1.2;
  for (let ix = 0; room.left + ix * s < room.x; ix++)
    for (let iz = 0; room.back + iz * s < room.front; iz++) {
      const x = room.left + s / 2 + ix * s;
      const z = room.back + s / 2 + iz * s;
      k.box("floor", [x, -0.018, z], [s - 0.006, 0.036, s - 0.006], (ix * 7 + iz * 3) % 5 === 0 ? "#A8AFBA" : "#BCC2CB", { tile: true, turn: (ix + iz) % 4, line: LINE.seam });
    }
  k.box("plaster", [0, -0.05, (room.back + room.front) / 2], [room.x - room.left + 0.6, 0.02, room.front - room.back + 0.6], "#8A9098", { line: LINE.none, noWear: true });
  // Garis arah teal + koral menuju kaca.
  k.box("plastic", [-0.35, 0.003, 1.5], [0.16, 0.008, 15], TEAL, { line: LINE.none, noWear: true });
  k.box("plastic", [0.35, 0.003, 1.5], [0.16, 0.008, 15], KORAL, { line: LINE.none, noWear: true });
};

/** Plafon bilah kayu bergelombang. */
const plafon = (k: Kit, room: RoomDef) => {
  k.box("plaster", [0, room.ceiling + 0.05, 1.5], [room.x - room.left + 1, 0.06, room.front - room.back + 1], "#E8EAEE", { line: LINE.none, noWear: true });
  for (let z = room.back + 0.2; z < room.front; z += 0.34) {
    const y = room.ceiling - 0.45 - 0.35 * Math.sin((z + 6) * 0.42);
    k.box("wood", [0, y, z], [room.x - room.left, 0.1, 0.1], MADU, { line: LINE.seam, tex: 1.2 });
  }
};

/** Pilar putih bulat dengan cincin teal. */
const pilar = (k: Kit, x: number, z: number, top: number) => {
  k.cyl("plaster", [x, top / 2, z], 0.32, 0.32, top, PUTIH, { seg: 24, line: LINE.ridge });
  k.cyl("plastic", [x, 2.2, z], 0.335, 0.335, 0.1, TEAL, { seg: 24, line: LINE.seam });
  k.cyl("plaster", [x, 0.06, z], 0.4, 0.4, 0.12, "#C9CED6", { seg: 24, line: LINE.seam });
};

/** Deret kursi tunggu: balok baja + dudukan berwarna, menghadap -x (ke lorong tengah). */
const kursiDeret = (k: Kit, x: number, z0: number, n: number, warna: string) => {
  const zc = z0 + (n * 0.62) / 2;
  k.box("metal", [x, 0.32, zc], [0.08, 0.06, n * 0.62], "#9AA2AC", { line: LINE.seam });
  for (const z of [z0 + 0.2, z0 + n * 0.62 - 0.2]) k.box("metal", [x, 0.16, z], [0.5, 0.32, 0.06], "#7A828C", { line: LINE.seam });
  for (let i = 0; i < n; i++) {
    const z = z0 + 0.31 + i * 0.62;
    k.box("plastic", [x, 0.42, z], [0.5, 0.06, 0.54], warna, { line: LINE.ridge });
    k.box("plastic", [x + 0.24, 0.72, z], [0.06, 0.56, 0.54], warna, { line: LINE.ridge, rot: [0, 0, -0.12] });
    k.box("metal", [x, 0.55, z + 0.3], [0.4, 0.04, 0.04], "#9AA2AC", { line: LINE.none });
  }
};

/** Koper berdiri dengan gagang tarik. */
const koper = (k: Kit, x: number, z: number, warna: string, yaw = 0) => {
  k.box("plastic", [x, 0.36, z], [0.42, 0.62, 0.26], warna, { line: LINE.ridge, rot: [0, yaw, 0] });
  for (const d of [-0.1, 0.1]) k.box("plastic", [x + d * Math.cos(yaw), 0.37, z - d * Math.sin(yaw)], [0.03, 0.6, 0.27], shade(warna, 0.8), { line: LINE.none, rot: [0, yaw, 0] });
  k.cyl("metal", [x, 0.85, z], 0.012, 0.012, 0.36, "#3A3E46", { seg: 6, line: LINE.none });
  k.box("metal", [x, 1.03, z], [0.18, 0.03, 0.03], "#3A3E46", { line: LINE.none, rot: [0, yaw, 0] });
};

/** Pot tanaman modern (kotak arang) berisi semak bulat. */
const potModern = (k: Kit, x: number, z: number) => {
  k.box("plastic", [x, 0.35, z], [0.7, 0.7, 0.7], ARANG, { line: LINE.ridge });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.1;
    k.cyl("plaster", [x + Math.cos(a) * 0.16, 0.85 + (i % 3) * 0.14, z + Math.sin(a) * 0.16], 0.2, 0.22, 0.3, ["#2F8A5A", "#3FA06A", "#25704A"][i % 3], { seg: 10, line: LINE.seam });
  }
};

/** Konter check-in di dinding kiri: meja putih, timbangan bagasi, layar, papan nomor menyala. */
const konter = (k: Kit, z: number, cell: readonly [number, number]) => {
  const x = ROOM.left + 1.0;
  k.box("plastic", [x, 0.55, z], [0.7, 1.1, 1.5], PUTIH, { line: LINE.hero });
  k.box("plastic", [x + 0.36, 0.55, z], [0.02, 1.0, 1.4], TEAL, { line: LINE.seam });
  k.box("plastic", [x, 1.12, z], [0.8, 0.05, 1.6], "#B8BEC6", { line: LINE.ridge });
  k.box("plastic", [x - 0.05, 1.32, z + 0.3], [0.05, 0.34, 0.48], ARANG, { line: LINE.ridge });
  // Timbangan + ban bagasi.
  k.box("metal", [x + 0.75, 0.2, z - 0.2], [0.7, 0.4, 0.9], "#9AA2AC", { line: LINE.ridge });
  k.box("plastic", [x + 0.75, 0.41, z - 0.2], [0.66, 0.02, 0.86], "#3A3E46", { line: LINE.seam });
  k.papan("decal1", cell, [2, 4], [ROOM.left + 0.08, 2.2, z], [0.6, 0.5], Math.PI / 2, { line: LINE.ridge });
};

const build = (k: Kit, p: Readonly<Record<string, string>>) => {
  const room = ROOM;
  shellWalls(k, room, p, [KACA]);
  skyCard(k, [0, 2.6, -11], [26, 9, 0.05]);
  // Apron di luar kaca (lantai beton) agar tepi kaca tidak melayang.
  k.box("road", [0, -0.04, -8.5], [16, 0.06, 5], "#9A9EA4", { line: LINE.none, noWear: true });
  lantai(k, room);
  plafon(k, room);
  opening(k, room, KACA, "#3A3E46", p);
  // Panel dinding samping: putih dengan pita teal setinggi 1 m + lis arang.
  for (const [x, n] of [
    [room.left + 0.03, 1],
    [room.x - 0.03, -1],
  ] as const) {
    k.box("plaster", [x, 0.5, 1.5], [0.04, 1.0, room.front - room.back], "#D6E2E6", { line: LINE.seam, noWear: true });
    k.box("plastic", [x + n * 0.01, 1.04, 1.5], [0.04, 0.08, room.front - room.back], TEAL, { line: LINE.seam, noWear: true });
  }
  // Papan jadwal gantung + papan arah.
  const fz = -1.6;
  k.box("plastic", [1.6, 3.5, fz], [3.0, 1.62, 0.16], ARANG, { line: LINE.hero });
  k.papan("decal1", [0, 0], [2, 4], [1.6, 3.5, fz + 0.09], [2.8, 1.44], 0, { line: LINE.ridge });
  for (const s of [-1, 1]) k.cyl("metal", [1.6 + s * 1.2, 4.9, fz], 0.012, 0.012, 1.2, "#3A3E46", { seg: 4, line: LINE.none });
  k.box("plastic", [-2.6, 3.9, 0.6], [2.4, 0.5, 0.1], "#FFD21F", { line: LINE.ridge });
  k.papan("decal1", [1, 0], [2, 4], [-2.6, 3.9, 0.66], [2.36, 0.46], 0, { line: LINE.seam });
  for (const s of [-1, 1]) k.cyl("metal", [-2.6 + s * 1.0, 4.85, 0.6], 0.01, 0.01, 1.4, "#3A3E46", { seg: 4, line: LINE.none });
  // Gerbang kaca: papan GATE 7 di atas pintu kaca keluar.
  k.box("plastic", [4.2, 3.1, room.back + 0.25], [1.4, 0.56, 0.08], ARANG, { line: LINE.ridge });
  k.papan("decal1", [0, 2], [2, 4], [4.2, 3.1, room.back + 0.3], [1.36, 0.52], 0, { line: LINE.seam });
  k.box("plastic", [4.2, 0.6, room.back + 1.0], [1.3, 1.2, 0.5], PUTIH, { line: LINE.ridge });
  k.box("plastic", [4.2, 1.22, room.back + 1.0], [1.4, 0.05, 0.6], TEAL, { line: LINE.seam });
  // Pilar.
  for (const [x, z] of [
    [-3.4, -3.2],
    [3.4, -3.2],
    [-3.4, 3.0],
    [3.4, 3.0],
  ] as const)
    pilar(k, x, z, room.ceiling);
  // Konter check-in kiri.
  konter(k, -2.6, [0, 1]);
  konter(k, 0.6, [1, 1]);
  konter(k, 3.8, [0, 1]);
  // Deret kursi tunggu kanan.
  kursiDeret(k, 4.6, -2.6, 5, TEAL);
  kursiDeret(k, 4.6, 1.0, 5, KORAL);
  kursiDeret(k, 2.6, -2.6, 4, TEAL);
  // Troli + koper, pot tanaman.
  koper(k, -1.6, -3.6, KORAL, 0.3);
  koper(k, -1.1, -3.9, "#3F6FD8", -0.2);
  koper(k, 2.0, 3.6, "#FFD21F", 0.5);
  koper(k, 5.3, 4.6, "#6C5CE7", 0);
  potModern(k, -5.2, -5.0);
  potModern(k, 5.2, -5.0);
  potModern(k, -5.2, 6.2);
  // Lampu gantung silinder.
  for (const [x, z] of LAMPU) {
    k.cyl("metal", [x, 4.6, z], 0.008, 0.008, 1.0, "#3A3E46", { seg: 4, line: LINE.none });
    k.cyl("metal", [x, 4.06, z], 0.18, 0.18, 0.12, ARANG, { seg: 16, line: LINE.seam });
  }
};

const LAMPU: readonly (readonly [number, number])[] = [
  [-1.6, 2.4],
  [1.6, 2.4],
  [-1.6, 5.4],
  [1.6, 5.4],
];

export const BANDARA: SetDef = {
  id: "bandara2",
  room: ROOM,
  openings: [KACA],
  skyFrom: [0.25, 0, -1],
  practicals: LAMPU.map(([x, z], i) => ({ id: `lampu${i}`, kind: "bulb" as const, at: [x, 3.96, z] as V3, onColor: "#FFF1D8", offColor: "#8A8070", glowPx: 50, spill: 0.4, spillReach: 4 })),
  seats: {},
  marks: { tengah: [0, 1.0, 1.0], papan: [1.6, 3.5, -1.6], konter: [-4.8, 1.1, 0.6], kursi: [4.6, 0.5, 2.5], kaca: [0, 2.0, -6], gate: [4.2, 1.0, -5] },
  table: null,
  palette: { wall: "#E9EEF1", floorA: "#DADEE4", floorB: "#C9CED6", slab: "#8A9098", wood: "#C9CED4", woodDark: "#5A626C", woodWarm: MADU, rod: "#2E2B33", curtain: "#CFC0AB", iron: "#3A3E46" },
  build,
  bounceAt: [0, 1.5, 0],
  paint: { decal1: SIGNS, sky: paintApron, metal: paintBaja, plaster: paintCatBersih, floor: (c, w) => paintFloorTerrazzo(c, w, "#B8BEC6") },
  paintDaySky: paintApron,
  decalSize: { decal1: [1024, 1024] },
  matOpts: { plastic: { grime: 0.02, mottle: 0.04 }, plaster: { grime: 0.04, mottle: 0.08 }, metal: { grime: 0.02, mottle: 0.04 }, floor: { grime: 0.05 } },
  contacts: [
    { p: [4.6, 0.012, -1.0], s: [0.8, 3.2] },
    { p: [4.6, 0.012, 2.5], s: [0.8, 3.2] },
    { p: [-4.6, 0.012, 0.6], s: [1.4, 7] },
  ],
};
