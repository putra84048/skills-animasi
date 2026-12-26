import type { Kit } from "../mesin/rich/kit";
import { LINE } from "../mesin/rich/kit";
import { opening, shade, shellWalls, skyCard } from "../mesin/rich/parts";
import type { Opening, Painter, RoomDef, SetDef, V3 } from "../mesin/rich/set";
import { paintFloorTerrazzo } from "../mesin/rich/textures";
import { paintCatBersih } from "./kantor";
import { atlas, paintBaja, papanTulisan } from "./rakit";

/**
 * LAB (universal, dibangun baru): laboratorium riset modern.
 * Dinding putih + panel bawah mint + pita teal tua, jendela lebar kiri (taman kampus + gedung kaca),
 * dua lemari asam berkaca di dinding belakang dengan cahaya dalam kehijauan, papan tulis kaca
 * berdiagram molekul, rak gelas kimia berwarna, meja pulau tengah berpuncak epoksi hitam dengan
 * mikroskop, gelas ukur, monitor grafik, sentrifus; freezer -80 dan pancuran darurat di kanan,
 * kursi bulat koral, panel lampu plafon.
 *
 * Kamera biasanya di z 3.5..5 melihat ke -z. Titik: `marks.meja`, `mikroskop`, `lemariAsam`,
 * `papan`, `freezer`, `jendela`.
 */

const ROOM: RoomDef = { x: 4.4, left: -4.4, back: -4, front: 5.5, ceiling: 3.3, wall: 0.24 };
const JENDELA: Opening = { wall: "left", y0: 0.95, y1: 2.75, a0: -2.8, a1: 3.4, bars: [0.25, 0.5, 0.75], barWidth: 0.06, rails: [], railWidth: 0.05, curtainNear: 0, curtainFar: 0, curtainLow: 0 };

const MINT = "#BFE8DA";
const TEALTUA = "#0F6B6B";
const KORAL = "#FF6B5A";
const EPOKSI = "#23262E";
const PUTIH = "#F4F6F6";
const CAIR = ["#3DDC84", "#FF4F8B", "#3F8CFF", "#FFC52E", "#9B6CFF", "#FF7A1A"];

/** Taman kampus siang + gedung kaca. */
const paintKampus: Painter = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h * 0.6);
  g.addColorStop(0, "#6FB2F0");
  g.addColorStop(1, "#DDF0FA");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  // Gedung kaca biru kehijauan.
  for (const [x, top, bw, col] of [
    [0.05, 0.22, 0.22, "#7FB8C8"],
    [0.34, 0.3, 0.16, "#9CC8D4"],
    [0.62, 0.16, 0.26, "#6AA6BA"],
  ] as const) {
    c.fillStyle = col;
    c.fillRect(w * x, h * top, w * bw, h * (0.62 - top));
    c.fillStyle = "rgba(255,255,255,0.35)";
    for (let y = top + 0.02; y < 0.6; y += 0.035) c.fillRect(w * x, h * y, w * bw, h * 0.004);
    for (let xx = x; xx < x + bw; xx += 0.03) c.fillRect(w * xx, h * top, w * 0.003, h * (0.62 - top));
  }
  // Pohon bulat + rumput.
  c.fillStyle = "#5FB06A";
  c.fillRect(0, h * 0.6, w, h * 0.4);
  for (let i = 0; i < 7; i++) {
    const x = w * (0.04 + i * 0.15);
    c.fillStyle = "#6E5A48";
    c.fillRect(x - w * 0.006, h * 0.52, w * 0.012, h * 0.1);
    c.fillStyle = i % 2 ? "#3E9A56" : "#2F8A4E";
    c.beginPath();
    c.arc(x, h * 0.5, w * 0.06, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#E6E2D6";
  c.fillRect(0, h * 0.7, w, h * 0.03);
};

/** Papan kaca: diagram molekul + grafik naik. */
const paintPapan: Painter = (c, w, h) => {
  c.fillStyle = "#F7FBFA";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#1F4A8A";
  c.lineWidth = w * 0.012;
  c.lineCap = "round";
  const atoms: [number, number, string][] = [
    [0.18, 0.35, "#E23A3A"],
    [0.3, 0.22, "#1F4A8A"],
    [0.42, 0.35, "#1F4A8A"],
    [0.42, 0.55, "#E23A3A"],
    [0.3, 0.66, "#1F4A8A"],
    [0.18, 0.55, "#1F4A8A"],
  ];
  c.beginPath();
  atoms.forEach(([x, y], i) => {
    const [nx, ny] = atoms[(i + 1) % atoms.length];
    c.moveTo(w * x, h * y);
    c.lineTo(w * nx, h * ny);
  });
  c.stroke();
  for (const [x, y, col] of atoms) {
    c.beginPath();
    c.arc(w * x, h * y, w * 0.035, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  c.strokeStyle = "#0F6B6B";
  c.beginPath();
  c.moveTo(w * 0.56, h * 0.75);
  c.lineTo(w * 0.94, h * 0.75);
  c.moveTo(w * 0.56, h * 0.75);
  c.lineTo(w * 0.56, h * 0.2);
  c.stroke();
  c.strokeStyle = KORAL;
  c.beginPath();
  c.moveTo(w * 0.58, h * 0.7);
  c.bezierCurveTo(w * 0.7, h * 0.68, w * 0.78, h * 0.5, w * 0.92, h * 0.24);
  c.stroke();
  c.fillStyle = "#1F4A8A";
  c.font = `800 ${h * 0.09}px Arial, sans-serif`;
  c.fillText("O2  +  N2 ?", w * 0.1, h * 0.88);
};

/** Layar monitor: grafik garis hijau di latar gelap. */
const paintLayar: Painter = (c, w, h) => {
  c.fillStyle = "#0E1A22";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(61,220,132,0.25)";
  c.lineWidth = 2;
  for (let x = 0; x < w; x += w / 8) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, h);
    c.stroke();
  }
  c.strokeStyle = "#3DDC84";
  c.lineWidth = h * 0.04;
  c.beginPath();
  for (let i = 0; i <= 40; i++) {
    const x = (i / 40) * w;
    const y = h * (0.6 - 0.25 * Math.sin(i * 0.5) * Math.exp(-i * 0.03));
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.stroke();
};

const SIGNS = atlas(2, 4, [
  paintPapan,
  paintLayar,
  papanTulisan("LAB 3", { latar: TEALTUA, tinta: "#FFFFFF", kecil: "RESEARCH WING", tepi: "#FFFFFF" }),
  papanTulisan("-80°C", { latar: "#1F4A8A", tinta: "#FFFFFF", kecil: "FREEZER", tepi: "#FFFFFF" }),
  papanTulisan("SAFETY SHOWER", { latar: "#2EAD5E", tinta: "#FFFFFF", tepi: "#FFFFFF" }),
  papanTulisan("NO FOOD", { latar: "#FFFFFF", tinta: "#E23A3A", tepi: "#E23A3A" }),
  paintLayar,
  papanTulisan("GOGGLES ON", { latar: "#FFC52E", tinta: EPOKSI, tepi: EPOKSI }),
]);

/** Gelas kimia: kaca + cairan berwarna di dalamnya. */
const gelas = (k: Kit, at: V3, warna: string, o: { readonly r?: number; readonly t?: number; readonly isi?: number; readonly labu?: boolean } = {}) => {
  const r = o.r ?? 0.05;
  const t = o.t ?? 0.16;
  const isi = o.isi ?? 0.55;
  if (o.labu) {
    k.cyl("plastic", [at[0], at[1] + t * 0.3, at[2]], r * 0.4, r * 1.3, t * 0.6, warna, { seg: 14, line: LINE.seam });
    k.cyl("glass", [at[0], at[1] + t * 0.8, at[2]], r * 0.35, r * 0.35, t * 0.4, "#DDF2F4", { seg: 10, line: LINE.seam });
    return;
  }
  k.cyl("plastic", [at[0], at[1] + (t * isi) / 2, at[2]], r, r, t * isi, warna, { seg: 14, line: LINE.seam });
  k.cyl("glass", [at[0], at[1] + t * isi + (t * (1 - isi)) / 2, at[2]], r, r, t * (1 - isi), "#E8F6F8", { seg: 14, line: LINE.seam });
};

/** Mikroskop sederhana dari kotak dan tabung. */
const mikroskop = (k: Kit, x: number, y: number, z: number) => {
  k.box("plastic", [x, y + 0.03, z], [0.26, 0.06, 0.2], PUTIH, { line: LINE.ridge });
  k.box("plastic", [x - 0.08, y + 0.2, z], [0.07, 0.32, 0.09], PUTIH, { line: LINE.ridge });
  k.box("plastic", [x + 0.02, y + 0.16, z], [0.16, 0.02, 0.16], EPOKSI, { line: LINE.seam });
  k.cyl("metal", [x + 0.02, y + 0.3, z], 0.035, 0.035, 0.14, "#3A3E46", { seg: 12, line: LINE.seam });
  k.cyl("metal", [x - 0.03, y + 0.42, z], 0.025, 0.025, 0.16, EPOKSI, { seg: 10, line: LINE.seam, rot: [0, 0, 0.6] });
};

const build = (k: Kit, p: Readonly<Record<string, string>>) => {
  const room = ROOM;
  shellWalls(k, room, p, [JENDELA]);
  skyCard(k, [-8, 1.8, 0.4], [0.05, 7, 14]);
  k.box("ground", [-6.2, -0.05, 0.4], [3.6, 0.06, 12], "#5FB06A", { line: LINE.none, noWear: true });
  // Lantai vinil lembar: abu kebiruan, sambungan lebar.
  for (let ix = 0; room.left + ix * 0.8 < room.x; ix++)
    for (let iz = 0; room.back + iz * 0.8 < room.front; iz++)
      k.box("floor", [room.left + 0.4 + ix * 0.8, -0.018, room.back + 0.4 + iz * 0.8], [0.796, 0.036, 0.796], (ix + iz) % 2 ? "#B4C2C8" : "#A8B6BC", { tile: true, line: LINE.seam, noWear: true });
  k.box("plaster", [0, room.ceiling + 0.04, 0.75], [room.x - room.left + 0.6, 0.06, room.front - room.back + 0.6], "#F0F2F2", { line: LINE.none, noWear: true });
  for (let z = room.back + 0.6; z < room.front; z += 0.6) k.box("plaster", [0, room.ceiling + 0.0, z], [room.x - room.left, 0.012, 0.012], "#C8D0D2", { line: LINE.none, noWear: true });
  opening(k, room, JENDELA, "#E2E8EA", p);
  // Panel bawah mint + pita teal tua keliling dinding.
  const lebarX = room.x - room.left;
  const lebarZ = room.front - room.back;
  k.box("plaster", [0, 0.5, room.back + 0.03], [lebarX, 1.0, 0.04], MINT, { line: LINE.seam, noWear: true });
  k.box("plastic", [0, 1.04, room.back + 0.05], [lebarX, 0.08, 0.04], TEALTUA, { line: LINE.seam, noWear: true });
  for (const [x, n] of [
    [room.left + 0.03, 1],
    [room.x - 0.03, -1],
  ] as const) {
    k.box("plaster", [x, 0.45, 0.75], [0.04, 0.9, lebarZ], MINT, { line: LINE.seam, noWear: true });
    k.box("plastic", [x + n * 0.01, 0.92, 0.75], [0.04, 0.06, lebarZ], TEALTUA, { line: LINE.seam, noWear: true });
  }

  // Dua lemari asam di dinding belakang (kiri), kaca geser, dalam bercahaya.
  for (const x of [-2.9, -1.4]) {
    const z = room.back + 0.45;
    k.box("plastic", [x, 0.45, z], [1.4, 0.9, 0.85], PUTIH, { line: LINE.ridge });
    k.box("plastic", [x, 0.92, z], [1.42, 0.05, 0.87], EPOKSI, { line: LINE.ridge });
    k.box("plastic", [x, 2.45, z], [1.4, 0.7, 0.85], PUTIH, { line: LINE.ridge });
    k.box("plastic", [x, 1.5, z - 0.3], [1.3, 1.1, 0.1], "#BFEFE6", { line: LINE.none });
    for (const s of [-1, 1]) k.box("plastic", [x + s * 0.68, 1.5, z], [0.06, 1.1, 0.85], PUTIH, { line: LINE.ridge });
    k.box("glass", [x, 1.62, z + 0.4], [1.28, 0.9, 0.02], "#D8F4EE", { line: LINE.seam });
    k.box("metal", [x, 1.18, z + 0.42], [1.3, 0.05, 0.04], "#9AA2AC", { line: LINE.seam });
    gelas(k, [x - 0.3, 0.95, z - 0.1], CAIR[0], { labu: true, r: 0.08, t: 0.3 });
    gelas(k, [x + 0.25, 0.95, z], CAIR[1], { r: 0.06, t: 0.2 });
  }
  // Papan kaca + layar dinding di belakang kanan.
  k.box("plastic", [1.4, 1.85, room.back + 0.05], [2.2, 1.3, 0.04], "#E2E8EA", { line: LINE.ridge });
  k.papan("decal1", [0, 0], [2, 4], [1.4, 1.85, room.back + 0.08], [2.1, 1.2], 0, { line: LINE.seam });
  k.papan("decal1", [0, 1], [2, 4], [1.4, 2.82, room.back + 0.06], [1.0, 0.36], 0, { line: LINE.seam });
  // Rak dinding kanan belakang: gelas kimia warna-warni.
  for (const y of [1.5, 2.0, 2.5]) {
    k.box("plastic", [3.6, y, room.back + 0.2], [1.3, 0.04, 0.34], PUTIH, { line: LINE.ridge });
    for (let i = 0; i < 6; i++) gelas(k, [3.1 + i * 0.2, y + 0.02, room.back + 0.2], CAIR[(i + Math.round(y * 2)) % CAIR.length], { r: 0.045, t: 0.14 + (i % 3) * 0.04, labu: i % 3 === 1 });
  }

  // Meja pulau tengah: kabinet putih, puncak epoksi, rak reagen di atasnya.
  const mz = -0.4;
  k.box("plastic", [0.4, 0.44, mz], [3.2, 0.88, 1.2], PUTIH, { line: LINE.hero });
  for (let i = 0; i < 4; i++) k.box("plastic", [-0.8 + i * 0.8, 0.5, mz + 0.61], [0.74, 0.7, 0.02], shade(PUTIH, 0.95), { line: LINE.seam });
  for (let i = 0; i < 4; i++) k.box("metal", [-0.8 + i * 0.8, 0.78, mz + 0.63], [0.24, 0.03, 0.03], "#9AA2AC", { line: LINE.none });
  k.box("plastic", [0.4, 0.9, mz], [3.3, 0.05, 1.3], EPOKSI, { line: LINE.ridge });
  for (const s of [-1, 1]) k.cyl("metal", [0.4 + s * 1.5, 1.35, mz], 0.02, 0.02, 0.9, "#9AA2AC", { seg: 8, line: LINE.seam });
  k.box("plastic", [0.4, 1.55, mz], [3.1, 0.04, 0.32], PUTIH, { line: LINE.ridge });
  for (let i = 0; i < 9; i++) gelas(k, [-0.9 + i * 0.32, 1.57, mz], CAIR[i % CAIR.length], { r: 0.05, t: 0.18, labu: i % 4 === 2 });
  mikroskop(k, -0.6, 0.925, mz + 0.25);
  gelas(k, [0.1, 0.925, mz + 0.35], CAIR[2], { r: 0.07, t: 0.2 });
  gelas(k, [0.3, 0.925, mz + 0.28], CAIR[3], { labu: true, r: 0.09, t: 0.3 });
  gelas(k, [0.48, 0.925, mz + 0.4], CAIR[4], { r: 0.035, t: 0.26, isi: 0.7 });
  // Monitor grafik.
  k.box("plastic", [1.2, 1.2, mz + 0.05], [0.62, 0.4, 0.04], EPOKSI, { line: LINE.ridge });
  k.papan("decal1", [1, 0], [2, 4], [1.2, 1.2, mz + 0.075], [0.56, 0.34], 0, { line: LINE.none });
  k.box("plastic", [1.2, 0.98, mz + 0.05], [0.06, 0.12, 0.06], EPOKSI, { line: LINE.seam });
  // Sentrifus.
  k.cyl("plastic", [1.75, 1.03, mz + 0.25], 0.18, 0.2, 0.2, PUTIH, { seg: 20, line: LINE.ridge });
  k.cyl("plastic", [1.75, 1.14, mz + 0.25], 0.15, 0.15, 0.02, TEALTUA, { seg: 20, line: LINE.seam });
  // Kursi bulat koral.
  for (const [x, z] of [
    [-0.7, 0.75],
    [0.9, 0.85],
    [2.4, 0.4],
  ] as const) {
    k.cyl("metal", [x, 0.3, z], 0.025, 0.025, 0.6, "#9AA2AC", { seg: 8, line: LINE.seam });
    k.cyl("plastic", [x, 0.03, z], 0.22, 0.24, 0.05, "#3A3E46", { seg: 16, line: LINE.seam });
    k.cyl("plastic", [x, 0.64, z], 0.2, 0.2, 0.07, KORAL, { seg: 18, line: LINE.ridge });
  }
  // Freezer -80 + pancuran darurat di dinding kanan.
  k.box("plastic", [room.x - 0.45, 1.0, 2.2], [0.8, 2.0, 0.9], "#E8ECEE", { line: LINE.hero });
  k.box("plastic", [room.x - 0.86, 1.0, 2.2], [0.02, 1.9, 0.84], "#D6DCDF", { line: LINE.seam });
  k.papan("decal1", [1, 1], [2, 4], [room.x - 0.88, 1.6, 2.2], [0.6, 0.3], -Math.PI / 2, { line: LINE.seam });
  k.box("metal", [room.x - 0.88, 1.05, 2.5], [0.04, 0.5, 0.04], "#9AA2AC", { line: LINE.seam });
  k.cyl("metal", [room.x - 0.3, 1.2, 3.8], 0.025, 0.025, 2.4, "#2EAD5E", { seg: 8, line: LINE.seam });
  k.cyl("metal", [room.x - 0.5, 2.36, 3.8], 0.16, 0.06, 0.1, "#2EAD5E", { seg: 14, line: LINE.seam });
  k.papan("decal1", [0, 2], [2, 4], [room.x - 0.04, 2.0, 3.2], [0.7, 0.24], -Math.PI / 2, { line: LINE.seam });
  k.papan("decal1", [1, 3], [2, 4], [room.x - 0.04, 1.6, 0.4], [0.6, 0.3], -Math.PI / 2, { line: LINE.seam });
  // Papan pintu LAB 3 di dinding kanan depan.
  k.papan("decal1", [0, 1], [2, 4], [room.x - 0.04, 2.6, -1.6], [0.9, 0.36], -Math.PI / 2, { line: LINE.seam });
  // Tanaman di sudut jendela.
  k.box("plastic", [room.left + 0.4, 0.3, 4.4], [0.5, 0.6, 0.5], TEALTUA, { line: LINE.ridge });
  for (let i = 0; i < 7; i++) k.cyl("plaster", [room.left + 0.4 + Math.cos(i * 2.2) * 0.12, 0.75 + (i % 3) * 0.15, 4.4 + Math.sin(i * 2.2) * 0.12], 0.15, 0.17, 0.26, ["#2F8A5A", "#3FA06A"][i % 2], { seg: 10, line: LINE.seam });
  // Panel lampu plafon (badan; cahaya dari practical tube).
  TABUNG.forEach((t) => k.box("metal", [t[0], t[1] + 0.05, t[2]], [1.3, 0.04, 0.5], "#E8ECEE", { line: LINE.seam }));
};

const TABUNG: readonly V3[] = [
  [-1.6, 3.22, -1.6],
  [1.6, 3.22, -1.6],
  [-1.6, 3.22, 1.6],
  [1.6, 3.22, 1.6],
];

export const LAB: SetDef = {
  id: "lab2",
  room: ROOM,
  openings: [JENDELA],
  skyFrom: [-1, 0, 0.2],
  practicals: TABUNG.map((at, i) => ({ id: `tabung${i}`, kind: "tube" as const, at, onColor: "#F4FBFF", offColor: "#C8CCD0", glowPx: 50 })),
  seats: {},
  marks: { meja: [0.4, 0.95, -0.4], mikroskop: [-0.6, 1.1, -0.15], lemariAsam: [-2.2, 1.5, -3.5], papan: [1.4, 1.85, -4], freezer: [3.95, 1.0, 2.2], jendela: [-4.4, 1.8, 0.4] },
  table: null,
  palette: { wall: "#F2F5F5", floorA: "#CDD8DC", floorB: "#C6D2D7", slab: "#6A767C", wood: "#E2E8EA", woodDark: "#9AA2AC", woodWarm: "#E2E8EA", rod: "#2E2B33", curtain: "#CFC0AB", iron: "#9AA2AC" },
  build,
  bounceAt: [0, 1.4, 0.5],
  paint: { decal1: SIGNS, sky: paintKampus, metal: paintBaja, plaster: paintCatBersih, floor: (c, w) => paintFloorTerrazzo(c, w, "#B2C0C6") },
  paintDaySky: paintKampus,
  decalSize: { decal1: [1024, 1024] },
  matOpts: { plastic: { grime: 0.02, mottle: 0.04 }, plaster: { grime: 0.03, mottle: 0.06 }, metal: { grime: 0.02, mottle: 0.04 }, floor: { grime: 0.04 } },
  contacts: [
    { p: [0.4, 0.012, -0.4], s: [3.4, 1.4] },
    { p: [-2.2, 0.012, -3.5], s: [3.2, 1.0] },
    { p: [3.95, 0.012, 2.2], s: [1.0, 1.1] },
  ],
};
