import * as THREE from "three";
import type { Kit } from "../mesin/rich/kit";
import { LINE } from "../mesin/rich/kit";
import { floor, opening, shade, shellWalls, skyCard } from "../mesin/rich/parts";
import type { Opening, Painter, Practical, RoomDef, SetDef, V3 } from "../mesin/rich/set";
import { paintFloorBoards } from "../mesin/rich/textures";
import { paintCatBersih } from "./kantor";
import { atlas, papanTulisan, paintBaja, posterIklan } from "./rakit";

/**
 * APARTEMEN (universal, dibangun baru): dapur terbuka apartemen modern di lantai tinggi.
 * Dinding kiri = jendela kaca dari lantai sampai plafon (kota terlihat: siang biru, malam
 * jendela-jendela menyala). Dinding belakang = deret dapur: kabinet bawah biru petrol, meja
 * marmer putih, bak cuci + keran leher angsa (x 2.3), kompor tanam + tudung baja (x -0.4),
 * kabinet atas putih, backsplash ubin putih, kulkas baja tinggi di sudut kiri. Pulau dapur
 * putih di tengah (z -1.2) dengan tiga kursi bar dan dua lampu gantung, meja makan kayu kecil
 * di z 2.0 dengan lampu gantung sendiri, sofa abu + karpet + lampu lantai di kanan depan,
 * rak terbuka + tanaman di dinding kanan.
 *
 *   SIANG: SET.apartemen + CAHAYA.APARTEMEN
 *   MALAM: SET.apartemenMalam + CAHAYA.APARTEMEN_MALAM (lampu meja makan + pulau menyala)
 * Kamera biasanya di z 5.5..6.5 melihat ke -z. Titik: `marks.meja`, `pulau`, `bakCuci`,
 * `kulkas`, `sofa`, `jendela`, `lampuMeja`.
 */

const ROOM: RoomDef = { x: 3.6, left: -3.6, back: -4.6, front: 7, ceiling: 3.0, wall: 0.22 };
const JENDELA: Opening = { wall: "left", y0: 0.08, y1: 2.86, a0: -3.4, a1: 3.8, bars: [0.2, 0.4, 0.6, 0.8], barWidth: 0.06, rails: [], railWidth: 0.05, curtainNear: 0, curtainFar: 0, curtainLow: 0 };

const PETROL = "#24566A";
const MARMER = "#F2F0EC";
const OAK = "#B8895A";
const ABU = "#8C929A";
const ARANG = "#2A2C32";

/** Lampu gantung: dua di atas pulau, satu di atas meja makan. */
const LAMPU_MEJA: V3 = [-1.2, 2.05, 2.0];
const LAMPU_PULAU: readonly V3[] = [
  [-0.25, 2.1, -1.2],
  [0.85, 2.1, -1.2],
];

/** Kota dari lantai tinggi: menara jauh berjendela. `malam` menyalakan jendela di langit gelap. */
const paintKotaTinggi =
  (malam: boolean): Painter =>
  (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h * 0.75);
    if (malam) {
      g.addColorStop(0, "#0A1030");
      g.addColorStop(1, "#2A3A7A");
    } else {
      g.addColorStop(0, "#5A9AE2");
      g.addColorStop(1, "#D2E6F6");
    }
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    let n = 13;
    const rnd = () => {
      n = (n * 9301 + 49297) % 233280;
      return n / 233280;
    };
    for (const [tone, base, scale] of [
      [malam ? "#1E2A50" : "#A8BCD0", 0.7, 0.8],
      [malam ? "#141C3A" : "#7890AA", 0.8, 1.1],
    ] as const) {
      for (let x = -0.05; x < 1.05; ) {
        const bw = (0.07 + rnd() * 0.1) * scale;
        const bh = (0.2 + rnd() * 0.4) * scale;
        c.fillStyle = shade(tone, 0.9 + rnd() * 0.2);
        c.fillRect(w * x, h * (base - bh), w * bw, h * (1 - base + bh));
        for (let yy = base - bh + 0.02; yy < 0.98; yy += 0.022)
          for (let xx = x + 0.008; xx < x + bw - 0.01; xx += 0.022) {
            const on = rnd();
            if (malam ? on > 0.55 : on > 0.35) {
              c.fillStyle = malam ? (on > 0.85 ? "#FFE2A0" : "#FFC27E") : "rgba(255,255,255,0.4)";
              c.fillRect(w * xx, h * yy, w * 0.01, h * 0.01);
            }
          }
        x += bw + 0.008;
      }
    }
  };

const SIGNS = atlas(2, 2, [
  posterIklan("NORD", "#24566A", "#F2C230"),
  papanTulisan("HOME", { latar: "#F2F0EC", tinta: "#24566A", tepi: "#24566A" }),
  posterIklan("CIAO", "#E8679A", "#FFFFFF"),
  papanTulisan("MENU", { latar: "#2A2C32", tinta: "#F2F0EC", kecil: "SENIN - MINGGU" }),
]);

const kursiBar = (k: Kit, x: number, z: number) => {
  k.cyl("metal", [x, 0.36, z], 0.025, 0.025, 0.72, ARANG, { seg: 8, line: LINE.ridge });
  k.cyl("metal", [x, 0.02, z], 0.2, 0.22, 0.03, ARANG, { seg: 16, line: LINE.seam });
  k.cyl("metal", [x, 0.28, z], 0.16, 0.16, 0.02, ARANG, { seg: 16, line: LINE.seam });
  k.cyl("cloth", [x, 0.76, z], 0.2, 0.19, 0.07, "#E8A24A", { seg: 18, line: LINE.ridge });
};

const kursiMakan = (k: Kit, x: number, z: number, hadap: 1 | -1) => {
  k.box("wood", [x, 0.46, z], [0.44, 0.05, 0.42], OAK, { line: LINE.ridge });
  k.box("wood", [x, 0.78, z - hadap * 0.2], [0.44, 0.6, 0.04], OAK, { line: LINE.ridge });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box("metal", [x + sx * 0.19, 0.22, z + sz * 0.18], [0.03, 0.44, 0.03], ARANG, { line: LINE.seam });
};

const lampuGantungKap = (k: Kit, at: V3, atas: number, warna: string) => {
  k.cyl("plastic", [at[0], (at[1] + atas) / 2 + 0.1, at[2]], 0.006, 0.006, atas - at[1] - 0.15, "#1E1C22", { seg: 5, line: LINE.none });
  const kap = new THREE.ConeGeometry(0.22, 0.24, 18, 1, true);
  k.geo("metal", kap, [at[0], at[1] + 0.1, at[2]], warna, { line: LINE.ridge });
};

const tanaman = (k: Kit, x: number, z: number, s = 1, y = 0) => {
  k.cyl("glaze", [x, y + 0.22 * s, z], 0.2 * s, 0.16 * s, 0.44 * s, "#F2F0EC", { seg: 16, line: LINE.ridge });
  const leaf = new THREE.SphereGeometry(0.13 * s, 8, 6);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4;
    const d = 0.06 + (i % 4) * 0.05;
    k.geo("plaster", leaf, [x + Math.cos(a) * d * s, y + (0.52 + (i % 5) * 0.13) * s, z + Math.sin(a) * d * s], shade("#3E8A4E", 0.8 + (i % 3) * 0.15), { line: LINE.seam });
  }
};

const build = (k: Kit, p: Readonly<Record<string, string>>) => {
  const room = ROOM;
  shellWalls(k, room, p, [JENDELA]);
  skyCard(k, [-8, 1.6, 0.2], [0.05, 9, 18]);
  // Balkon tipis di luar kaca supaya kota terasa jauh di bawah.
  k.box("metal", [-4.4, 0.5, 0.2], [0.04, 1.0, 7.4], "#9AA4AE", { line: LINE.ridge });
  k.box("plaster", [-4.2, -0.06, 0.2], [1.0, 0.1, 7.6], "#B8B4AC", { line: LINE.seam, noWear: true });
  // Lantai papan oak.
  floor(k, room, p, { tile: 0.3 });
  // Plafon + list lampu.
  k.box("plaster", [0, room.ceiling + 0.03, (room.back + room.front) / 2], [room.x - room.left + 0.6, 0.06, room.front - room.back + 0.6], "#F2F0EA", { line: LINE.none, noWear: true });
  opening(k, room, JENDELA, ARANG, p);
  // Plint gelap keliling.
  k.box("plaster", [0, 0.05, room.back + 0.02], [room.x - room.left, 0.1, 0.03], ARANG, { line: LINE.seam, noWear: true });
  k.box("plaster", [room.x - 0.02, 0.05, (room.back + room.front) / 2], [0.03, 0.1, room.front - room.back], ARANG, { line: LINE.seam, noWear: true });

  /* ---- deret dapur di dinding belakang (x -2.2 .. 3.4) ---- */
  const zc = room.back + 0.3;
  const x0 = -2.2;
  const x1 = 3.4;
  const xm = (x0 + x1) / 2;
  k.box("wood", [xm, 0.44, zc], [x1 - x0, 0.88, 0.6], PETROL, { line: LINE.ridge });
  for (let x = x0 + 0.6; x < x1; x += 0.6) k.box("wood", [x - 0.3, 0.44, zc + 0.305], [0.56, 0.8, 0.01], shade(PETROL, 1.08), { line: LINE.seam });
  for (let x = x0 + 0.6; x < x1; x += 0.6) k.box("metal", [x - 0.3, 0.8, zc + 0.32], [0.3, 0.02, 0.02], "#C8CDD4", { line: LINE.none });
  k.box("glaze", [xm, 0.9, zc + 0.02], [x1 - x0 + 0.04, 0.04, 0.64], MARMER, { line: LINE.ridge });
  // Backsplash ubin putih + nat.
  k.box("glaze", [xm, 1.24, room.back + 0.015], [x1 - x0, 0.64, 0.02], "#F4F4F2", { line: LINE.none, noWear: true });
  for (let y = 0.98; y < 1.56; y += 0.08) k.box("glaze", [xm, y, room.back + 0.028], [x1 - x0, 0.006, 0.004], "#C8C8C4", { line: LINE.none, noWear: true });
  // Bak cuci + keran leher angsa (x 2.3).
  k.box("metal", [2.3, 0.88, zc + 0.02], [0.7, 0.03, 0.44], "#9AA2AA", { line: LINE.ridge });
  k.cyl("metal", [2.3, 1.08, zc - 0.18], 0.018, 0.018, 0.36, "#B8BEC8", { seg: 8, line: LINE.seam });
  k.geo("metal", new THREE.TorusGeometry(0.1, 0.016, 6, 14, Math.PI), [2.3, 1.26, zc - 0.08], "#B8BEC8", { rot: [0, Math.PI / 2, 0], line: LINE.seam });
  // Rak piring kecil di samping bak.
  for (let i = 0; i < 5; i++) k.cyl("ware", [1.45 + i * 0.05, 1.05, zc], 0.12, 0.12, 0.015, "#F2F0EA", { seg: 18, rot: [0, 0, Math.PI / 2], line: LINE.seam });
  // Kompor tanam + tudung baja (x -0.4).
  k.box("glass", [-0.4, 0.925, zc + 0.02], [0.6, 0.012, 0.5], "#1A1A20", { line: LINE.seam });
  for (const [dx, dz] of [[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.12], [0.14, 0.12]] as const) k.cyl("glass", [-0.4 + dx, 0.934, zc + dz], 0.08, 0.08, 0.004, "#3A3A44", { seg: 16, line: LINE.none });
  k.box("metal", [-0.4, 2.05, zc + 0.05], [0.8, 0.14, 0.5], "#B8BEC8", { line: LINE.ridge });
  k.box("metal", [-0.4, 2.5, room.back + 0.14], [0.3, 0.8, 0.24], "#B8BEC8", { line: LINE.ridge });
  // Wajan + teko di kompor.
  k.cyl("metal", [-0.54, 0.96, zc - 0.1], 0.13, 0.11, 0.05, ARANG, { seg: 16, line: LINE.ridge });
  k.cyl("metal", [-0.26, 1.02, zc + 0.12], 0.09, 0.1, 0.16, "#D8322A", { seg: 14, line: LINE.ridge });
  // Kabinet atas putih (lewati tudung).
  for (const [a, b] of [[x0, -0.85], [0.05, x1]] as const) {
    k.box("plastic", [(a + b) / 2, 2.15, room.back + 0.18], [b - a, 0.7, 0.34], "#F2F0EA", { line: LINE.ridge });
    for (let x = a + 0.5; x <= b + 0.01; x += 0.5) k.box("plastic", [x - 0.25, 2.15, room.back + 0.355], [0.47, 0.66, 0.01], "#E8E6E0", { line: LINE.seam });
  }
  // Peralatan di meja: mesin kopi, talenan, toples, tanaman herbal.
  k.box("metal", [3.05, 1.1, zc - 0.05], [0.3, 0.38, 0.3], ARANG, { line: LINE.ridge });
  k.cyl("ware", [2.97, 0.98, zc + 0.14], 0.04, 0.04, 0.08, "#F2F0EA", { seg: 12, line: LINE.seam });
  k.box("wood", [0.5, 0.93, zc + 0.05], [0.42, 0.025, 0.3], "#C89A62", { line: LINE.seam });
  for (let i = 0; i < 3; i++) k.cyl("glass", [-1.6 + i * 0.16, 1.02 - i * 0.02, zc - 0.12], 0.06, 0.06, 0.2 - i * 0.04, "#D8E4E8", { seg: 12, line: LINE.seam });
  tanaman(k, 1.0, zc - 0.1, 0.5, 0.92);

  // Kulkas baja tinggi di sudut kiri belakang.
  k.box("metal", [-2.85, 1.0, room.back + 0.38], [0.9, 2.0, 0.72], "#C8CDD4", { line: LINE.hero });
  k.box("metal", [-2.85, 1.3, room.back + 0.75], [0.004, 1.3, 0.01], "#8A9098", { line: LINE.seam });
  for (const s of [-1, 1]) k.box("metal", [-2.85 + s * 0.06, 1.2, room.back + 0.78], [0.025, 0.7, 0.03], "#8A9098", { line: LINE.seam });
  k.box("plastic", [-2.85, 2.5, room.back + 0.38], [0.9, 0.9, 0.72], "#F2F0EA", { line: LINE.ridge });

  /* ---- pulau dapur (z -1.2) ---- */
  k.box("wood", [0.3, 0.45, -1.2], [2.1, 0.9, 0.86], ARANG, { line: LINE.ridge });
  k.box("glaze", [0.3, 0.92, -1.2], [2.3, 0.05, 1.0], MARMER, { line: LINE.hero });
  for (const s of [-1, 1]) k.box("glaze", [0.3 + s * 1.13, 0.46, -1.2], [0.05, 0.92, 1.0], MARMER, { line: LINE.ridge });
  for (const x of [-0.4, 0.3, 1.0]) kursiBar(k, x, -0.42);
  // Mangkuk buah + vas di pulau.
  k.cyl("ware", [-0.1, 0.99, -1.25], 0.2, 0.12, 0.09, "#F2F0EA", { seg: 18, line: LINE.ridge });
  for (const [dx, col] of [[-0.06, "#E8A22E"], [0.06, "#D8322A"], [0, "#7DBA4A"]] as const) k.geo("plastic", new THREE.SphereGeometry(0.055, 10, 8), [-0.1 + dx, 1.06, -1.25 + (dx === 0 ? 0.06 : 0)], col, { line: LINE.seam });
  k.cyl("glass", [0.9, 1.05, -1.3], 0.05, 0.06, 0.22, "#BFDCE4", { seg: 12, line: LINE.seam });
  LAMPU_PULAU.forEach((at) => lampuGantungKap(k, at, room.ceiling, ARANG));

  /* ---- meja makan kayu (z 2.0) ---- */
  k.box("wood", [-1.2, 0.74, 2.0], [1.3, 0.05, 0.8], OAK, { line: LINE.hero, tex: 1 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box("metal", [-1.2 + sx * 0.58, 0.36, 2.0 + sz * 0.33], [0.04, 0.72, 0.04], ARANG, { line: LINE.ridge });
  kursiMakan(k, -1.55, 1.42, 1);
  kursiMakan(k, -0.85, 1.42, 1);
  k.cyl("ware", [-1.35, 0.79, 2.05], 0.12, 0.12, 0.02, "#F2F0EA", { seg: 18, line: LINE.seam });
  k.cyl("ware", [-1.0, 0.82, 1.9], 0.04, 0.035, 0.1, "#2E6FD8", { seg: 12, line: LINE.seam });
  lampuGantungKap(k, LAMPU_MEJA, room.ceiling, "#E8A24A");

  /* ---- ruang duduk kanan depan ---- */
  k.box("cloth", [2.0, 0.006, 3.6], [2.6, 0.012, 2.4], "#D8CFC0", { line: LINE.seam, noWear: true });
  k.box("cloth", [3.15, 0.24, 3.6], [0.8, 0.44, 2.4], ABU, { line: LINE.ridge });
  k.box("cloth", [3.42, 0.62, 3.6], [0.26, 0.5, 2.4], shade(ABU, 0.92), { line: LINE.ridge });
  for (const s of [-1, 1]) k.box("cloth", [3.15, 0.52, 3.6 + s * 1.12], [0.8, 0.3, 0.16], shade(ABU, 0.9), { line: LINE.ridge });
  for (const [z, col] of [[3.1, "#E8A24A"], [4.0, PETROL]] as const) k.box("cloth", [3.18, 0.6, z], [0.14, 0.36, 0.36], col, { line: LINE.seam, rot: [0, 0, -0.2] });
  k.box("wood", [2.05, 0.2, 3.6], [0.7, 0.04, 1.0], OAK, { line: LINE.ridge });
  for (const sx of [-1, 1]) k.box("wood", [2.05 + sx * 0.3, 0.1, 3.6], [0.04, 0.2, 0.9], OAK, { line: LINE.seam });
  // Lampu lantai melengkung.
  k.cyl("metal", [3.3, 0.02, 1.9], 0.16, 0.16, 0.03, ARANG, { seg: 16, line: LINE.seam });
  k.cyl("metal", [3.3, 0.85, 1.9], 0.015, 0.015, 1.7, ARANG, { seg: 6, line: LINE.ridge });
  k.cyl("metal", [3.3, 1.75, 1.9], 0.14, 0.2, 0.18, "#F2F0EA", { seg: 14, line: LINE.ridge });

  /* ---- rak terbuka + poster di dinding kanan ---- */
  for (let r = 0; r < 3; r++) {
    k.box("wood", [room.x - 0.14, 1.2 + r * 0.42, -1.0], [0.26, 0.04, 1.6], OAK, { line: LINE.ridge });
    for (let i = 0; i < 6; i++) k.box("paper", [room.x - 0.15, 1.33 + r * 0.42, -1.6 + i * 0.13 + (r % 2) * 0.4], [0.18, 0.22 + (i % 3) * 0.03, 0.08], ["#24566A", "#E8A24A", "#F2F0EA", "#D8322A", "#7D5BA6"][(i + r) % 5], { line: LINE.seam });
  }
  tanaman(k, room.x - 0.16, -0.3, 0.45, 1.66);
  k.papan("decal1", [0, 0], [2, 2], [room.x - 0.03, 1.6, 0.9], [0.7, 0.9], -Math.PI / 2, { line: LINE.ridge });
  k.papan("decal1", [1, 1], [2, 2], [room.x - 0.03, 1.6, 4.6], [0.8, 0.8], -Math.PI / 2, { line: LINE.ridge });
  // Tanaman besar di sudut depan kiri dekat kaca.
  tanaman(k, -3.1, 4.8, 1.3);
};

const PALET = { wall: "#E6E2DA", floorA: "#D8BC90", floorB: "#CCAE80", slab: "#3A3430", wood: OAK, woodDark: "#5A3A22", woodWarm: "#C8A070", rod: ARANG, curtain: "#D8CFC0", iron: ARANG };

const practicals = (): Practical[] => [
  { id: "meja", kind: "bulb", at: LAMPU_MEJA, onColor: "#FFD9A0", offColor: "#55524E", glowPx: 70, spill: 0.6, spillReach: 3.5 },
  ...LAMPU_PULAU.map((at, i): Practical => ({ id: `pulau${i}`, kind: "bulb", at, onColor: "#FFE2B0", offColor: "#55524E", glowPx: 55, spill: 0.4, spillReach: 3 })),
];

export const apartemen = (o: { readonly malam?: boolean } = {}): SetDef => {
  const langit = paintKotaTinggi(!!o.malam);
  return {
    id: o.malam ? "apartemen-malam" : "apartemen",
    room: ROOM,
    openings: [JENDELA],
    skyFrom: [-0.95, 0, 0.3],
    practicals: practicals(),
    seats: {},
    marks: { meja: [-1.2, 0.76, 2.0], pulau: [0.3, 0.95, -1.2], bakCuci: [2.3, 0.92, -4.3], kulkas: [-2.85, 1.0, -4.2], sofa: [3.15, 0.5, 3.6], jendela: [-3.6, 1.5, 0.2], lampuMeja: LAMPU_MEJA },
    table: null,
    palette: PALET,
    build,
    bounceAt: [0, 1.5, 1.0],
    paint: { decal1: SIGNS, sky: langit, floor: (c, w) => paintFloorBoards(c, w, "#D8BC90"), plaster: paintCatBersih, metal: paintBaja },
    paintDaySky: langit,
    decalSize: { decal1: [1024, 1024] },
    matOpts: { plaster: { grime: 0.05, mottle: 0.1 }, wood: { grime: 0.08 }, metal: { grime: 0.03, mottle: 0.06 }, floor: { grime: 0.08 } },
    contacts: [
      { p: [0.6, 0.012, -4.3], s: [5.8, 0.9] },
      { p: [0.3, 0.012, -1.2], s: [2.4, 1.1] },
      { p: [-1.2, 0.012, 2.0], s: [1.5, 1.0] },
      { p: [3.15, 0.012, 3.6], s: [0.9, 2.5] },
    ],
  };
};
