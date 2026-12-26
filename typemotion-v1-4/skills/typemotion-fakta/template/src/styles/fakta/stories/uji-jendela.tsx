import { adegan, kam, tokoh } from "../kit/adegan";
import { Flat } from "../kit/benda";
import { Film, Shot } from "../kit/film";
import { font, INK, KUNING, MERAH } from "../kit/gaya";
import { FPS, halus, lerp } from "../kit/gerak";
import type { V3 } from "../kit/mesin/camera";
import { GAYA, jalan, PERAN, pose, WAJAH } from "../kit/pose";
import { SET } from "../kit/set";
import { Caption, kataDariKalimat, Label, Pita, Redup, Tanda } from "../kit/teks";

/**
 * UJI: cerita pendek universal di set BANDARA (±19,4 dtk).
 * "Penumpang yang mengira jendela pesawatnya bolong."
 * Fakta: jendela kabin pesawat penumpang terdiri dari tiga lapis (luar, tengah, dalam). Lubang
 * kecil ("breather hole") ada di lapis TENGAH: menyamakan tekanan antara kabin dan celah udara,
 * sehingga beban tekanan kabin ditanggung lapis LUAR; lapis tengah jadi cadangan bila lapis luar
 * gagal; lubang juga mengalirkan uap air supaya kaca tidak berembun/beku. (Dijelaskan pihak
 * produsen pesawat dan banyak maskapai; diulas mis. Travel + Leisure dan Popular Mechanics.)
 * Tanpa angka, nama maskapai, atau tahun.
 * Lokasi: ruang tunggu bandara (BANDARA) + infografis makro di atas set yang dikaburkan.
 */

const KALIMAT = [
  "Penumpang ini teriak: jendela pesawatnya bolong!",
  "Ada lubang kecil di kacanya.",
  "Pilot malah santai: lubang itu memang sengaja.",
  "Jendela pesawat punya tiga lapis kaca, lubangnya di kaca tengah.",
  "Tekanan kabin ditanggung kaca luar, dan kaca tidak berembun.",
  "Kaca tengah itu cadangan, kalau kaca luar sampai retak.",
];
const MULAI = [0, 3.0, 5.4, 8.4, 12.0, 15.8];
const DURASI = [2.8, 2.2, 2.8, 3.4, 3.6, 3.2];
export const UJI_DURASI = 19.4;
export const UJI_FRAMES = Math.round(UJI_DURASI * FPS);
const KATA = kataDariKalimat(KALIMAT, MULAI, DURASI);

const DIKA = PERAN.mahasiswa;
const PILOT = PERAN.pilot;
const PRAMUGARI = PERAN.pramugari;
const PETUGAS = PERAN.petugasBandara;
const PENUMPANG = PERAN.penumpang;

const bandara = { set: SET.bandara, cahaya: "BANDARA" as const };
const P_DIKA: V3 = [-0.5, 0, -2.6];
const P_PILOT: V3 = [1.0, 0, -1.6];

/* ------------------------------------------------------------------------------- lukisan makro */

const BIRU_LANGIT = "#5AA6EE";
const TEAL = "#1FA3A0";

const tulis = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, warna = "#FFFFFF") => {
  c.font = `800 ${size}px ${font}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.lineWidth = size * 0.22;
  c.strokeStyle = INK;
  c.strokeText(s, x, y);
  c.fillStyle = warna;
  c.fillText(s, x, y);
};

/** Jendela kabin dari dalam: bingkai plastik krem, kaca bulat-lonjong, langit + awan, lubang kecil di bawah. */
const drawJendela = (t: number, embun = 0) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const cx = W / 2;
  const cy = H * 0.48;
  // Dinding kabin.
  c.fillStyle = "#E8E2D6";
  c.beginPath();
  c.roundRect(W * 0.04, H * 0.03, W * 0.92, H * 0.92, 60);
  c.fill();
  c.lineWidth = 10;
  c.strokeStyle = INK;
  c.stroke();
  // Bingkai.
  const fw = W * 0.62;
  const fh = H * 0.74;
  c.fillStyle = "#D2CABA";
  c.beginPath();
  c.roundRect(cx - fw / 2, cy - fh / 2, fw, fh, fw * 0.42);
  c.fill();
  c.stroke();
  // Kaca + langit.
  const gw = fw * 0.78;
  const gh = fh * 0.8;
  c.save();
  c.beginPath();
  c.roundRect(cx - gw / 2, cy - gh / 2, gw, gh, gw * 0.42);
  c.clip();
  const g = c.createLinearGradient(0, cy - gh / 2, 0, cy + gh / 2);
  g.addColorStop(0, "#2F78D8");
  g.addColorStop(1, "#BFE0FA");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.fillStyle = "#FFFFFF";
  for (const [x, y, r] of [[0.32, 0.62, 0.09], [0.45, 0.6, 0.11], [0.6, 0.64, 0.08], [0.7, 0.4, 0.06], [0.62, 0.38, 0.05]] as const) {
    c.beginPath();
    c.arc(W * x - ((t * 30) % 60), H * y, W * r, 0, Math.PI * 2);
    c.fill();
  }
  // Ujung sayap.
  c.fillStyle = "#E8ECF2";
  c.beginPath();
  c.moveTo(cx - gw / 2, cy + gh * 0.32);
  c.lineTo(cx + gw * 0.25, cy + gh * 0.18);
  c.lineTo(cx + gw * 0.3, cy + gh * 0.24);
  c.lineTo(cx - gw / 2, cy + gh * 0.46);
  c.fill();
  // Embun.
  if (embun > 0) {
    c.fillStyle = `rgba(235,240,245,${0.78 * embun})`;
    c.fillRect(0, 0, W, H);
    c.fillStyle = `rgba(255,255,255,${0.5 * embun})`;
    for (let i = 0; i < 70; i++) {
      c.beginPath();
      c.arc(cx - gw / 2 + ((i * 97) % 100) / 100 * gw, cy - gh / 2 + ((i * 53) % 100) / 100 * gh, 4 + (i % 4) * 2, 0, Math.PI * 2);
      c.fill();
    }
  }
  // Kilau kaca.
  c.fillStyle = "rgba(255,255,255,0.25)";
  c.beginPath();
  c.moveTo(cx - gw * 0.3, cy - gh / 2);
  c.lineTo(cx - gw * 0.1, cy - gh / 2);
  c.lineTo(cx - gw * 0.45, cy + gh / 2);
  c.lineTo(cx - gw * 0.65, cy + gh / 2);
  c.fill();
  c.restore();
  c.lineWidth = 8;
  c.beginPath();
  c.roundRect(cx - gw / 2, cy - gh / 2, gw, gh, gw * 0.42);
  c.stroke();
  // Lubang kecil di bawah + lingkaran kuning berdenyut.
  const hx = cx;
  const hy = cy + gh * 0.36;
  c.fillStyle = INK;
  c.beginPath();
  c.arc(hx, hy, 9, 0, Math.PI * 2);
  c.fill();
  const r = 46 + Math.sin(t * 9) * 8;
  c.lineWidth = 12;
  c.strokeStyle = KUNING;
  c.beginPath();
  c.arc(hx, hy, r, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.beginPath();
  c.arc(hx, hy, r + 8, 0, Math.PI * 2);
  c.stroke();
};

/**
 * Potongan tiga lapis kaca (dilihat dari samping): luar di kiri (langit), dalam di kanan (kabin).
 * `p` 0..1 menyalakan langkah: lapisan muncul, panah tekanan masuk lewat lubang, kaca luar menahan.
 */
const drawLapis = (p: number, t: number, mode: "lapis" | "tekanan") => (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#F4F1EA";
  c.beginPath();
  c.roundRect(W * 0.03, H * 0.04, W * 0.94, H * 0.9, 50);
  c.fill();
  c.lineWidth = 10;
  c.strokeStyle = INK;
  c.stroke();
  // Langit di kiri, kabin di kanan.
  c.fillStyle = BIRU_LANGIT;
  c.fillRect(W * 0.06, H * 0.2, W * 0.2, H * 0.64);
  c.fillStyle = "#F2E2C8";
  c.fillRect(W * 0.74, H * 0.2, W * 0.2, H * 0.64);
  tulis(c, "LUAR", W * 0.16, H * 0.13, 46, "#FFFFFF");
  tulis(c, "KABIN", W * 0.84, H * 0.13, 46, KUNING);
  const panes = [
    { x: 0.3, w: 0.07, nama: "LUAR", warna: "#9ED0F0", muncul: 0 },
    { x: 0.5, w: 0.05, nama: "TENGAH", warna: "#BFE4F6", muncul: 0.2 },
    { x: 0.68, w: 0.03, nama: "DALAM", warna: "#E2F2FA", muncul: 0.4 },
  ];
  const yTop = H * 0.22;
  const yBot = H * 0.82;
  for (const pane of panes) {
    const a = halus((p - pane.muncul) / 0.2);
    if (a <= 0) continue;
    c.globalAlpha = a;
    c.fillStyle = pane.warna;
    c.fillRect(W * pane.x, yTop, W * pane.w, yBot - yTop);
    c.lineWidth = 7;
    c.strokeStyle = INK;
    c.strokeRect(W * pane.x, yTop, W * pane.w, yBot - yTop);
    tulis(c, pane.nama, W * (pane.x + pane.w / 2), H * 0.89, 38, pane.nama === "TENGAH" ? KUNING : "#FFFFFF");
    c.globalAlpha = 1;
  }
  // Lubang di kaca tengah.
  const lub = halus((p - 0.55) / 0.15);
  const hy = H * 0.7;
  if (lub > 0) {
    c.fillStyle = "#F4F1EA";
    c.fillRect(W * 0.5 - 2, hy - 12, W * 0.05 + 4, 24);
    c.lineWidth = 5;
    c.strokeStyle = INK;
    c.beginPath();
    c.moveTo(W * 0.5, hy - 12);
    c.lineTo(W * 0.55, hy - 12);
    c.moveTo(W * 0.5, hy + 12);
    c.lineTo(W * 0.55, hy + 12);
    c.stroke();
    c.lineWidth = 10;
    c.strokeStyle = KUNING;
    c.beginPath();
    c.arc(W * 0.525, hy, 40 + Math.sin(t * 9) * 6 * lub, 0, Math.PI * 2);
    c.stroke();
  }
  if (mode !== "tekanan") return;
  // Panah tekanan kabin: masuk lewat lubang, mendorong kaca luar.
  const arrow = (x0: number, y0: number, x1: number, y1: number, warna: string) => {
    c.lineWidth = 14;
    c.strokeStyle = warna;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.stroke();
    const ang = Math.atan2(y1 - y0, x1 - x0);
    c.fillStyle = warna;
    c.beginPath();
    c.moveTo(x1 + Math.cos(ang) * 22, y1 + Math.sin(ang) * 22);
    c.lineTo(x1 + Math.cos(ang + 2.4) * 26, y1 + Math.sin(ang + 2.4) * 26);
    c.lineTo(x1 + Math.cos(ang - 2.4) * 26, y1 + Math.sin(ang - 2.4) * 26);
    c.closePath();
    c.fill();
  };
  const run = (t * 0.9) % 1;
  for (let i = 0; i < 4; i++) {
    const y = H * (0.3 + i * 0.14);
    arrow(W * 0.92, y, W * (0.8 - 0.04 * run), y, MERAH);
  }
  // Lewat lubang ke celah antara kaca luar dan tengah.
  arrow(W * 0.64, hy, W * lerp(0.6, 0.42, run), hy, MERAH);
  for (let i = 0; i < 3; i++) arrow(W * 0.47, H * (0.32 + i * 0.14), W * 0.39, H * (0.32 + i * 0.14), MERAH);
  // Kaca luar menahan: kilat kuning di tepinya.
  c.lineWidth = 10;
  c.strokeStyle = KUNING;
  c.strokeRect(W * 0.3 - 6, yTop - 6, W * 0.07 + 12, yBot - yTop + 12);
  // Tetes uap keluar dari celah lewat lubang (embun hilang).
  c.fillStyle = "#FFFFFF";
  for (let i = 0; i < 5; i++) {
    const k = (run + i / 5) % 1;
    c.globalAlpha = 1 - k;
    c.beginPath();
    c.arc(W * lerp(0.46, 0.6, k), hy - 30 - i * 6, 9, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
  }
  c.globalAlpha = 1;
};

/* ------------------------------------------------------------------------------- shot */

// 1a (0.0) Hook: Dika berlari ke kaca sambil menunjuk pesawat, kamera rendah menyapu.
const U1 = adegan(({ t, t2 }) => {
  const x = lerp(-2.4, -0.5, Math.min(1, t / 1.2));
  const cam = kam(t, [0, [-2.6, 0.5, 2.6], [-0.8, 1.4, -4], 54], [1.4, [-1.4, 0.8, 1.8], [-0.4, 1.5, -4], 52]);
  const dika = tokoh(DIKA, [x, 0, -2.6], t2, [[0, pose(t2 < 1.1 ? jalan(t2, 2.6) : GAYA.tunjukAtas, WAJAH.kaget, { holds: "suitcase", look: [0.2, -0.4], back: t2 < 1.1 })]], { seed: 2 });
  const lewat = tokoh(PETUGAS, [lerp(2.6, 1.4, t / 1.4), 0, -3.4], t2, [[0, pose(jalan(t2, 2), WAJAH.netral, { look: [-0.6, 0] })]], { seed: 7, flip: true });
  return { ...bandara, cam, fokus: [-0.5, 1.2, -2.6], orang: [dika, lewat] };
});

// 1b (1.4) Dika menempel di kaca menunjuk pesawat; pilot di belakang menoleh.
const U1b = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [1.4, 1.5, 3.2], [-0.2, 1.4, -3.4], 50], [1.6, [1.0, 1.6, 2.4], [-0.3, 1.5, -3.6], 48]);
  const dika = tokoh(DIKA, P_DIKA, t2, [
    [0, pose(GAYA.tunjukSamping, WAJAH.kaget, { look: [-0.4, -0.2], handR: [470, 250] })],
    [0.8, pose(GAYA.kaget, { eyes: "wide", mouth: "scream", brow: 0.4 }, { look: [0.6, 0] })],
  ], { seed: 2 });
  const pilot = tokoh(PILOT, P_PILOT, t2, [
    [0, pose(GAYA.santai, WAJAH.netral, { holds: "kopi", back: true })],
    [0.6, pose(GAYA.santai, WAJAH.bingung, { holds: "kopi", look: [-0.7, 0] })],
  ], { seed: 1, flip: true });
  const h = dika.kepala(cam);
  return { ...bandara, cam, fokus: P_DIKA, orang: [dika, pilot], atas: <Tanda x={h.x} y={h.y - 30} at={Math.round(0.8 * FPS)} char="!" size={170} warna={MERAH} /> };
});

// 2 (3.0) Makro: jendela kabin dengan lubang kecil di bawah kaca.
const U2 = adegan(({ t }) => {
  const cam = kam(t, [0, [0.2, 1.6, 3.0], [-0.4, 1.6, -4], 46], [2.4, [0.0, 1.6, 2.4], [-0.4, 1.6, -4], 44]);
  return { ...bandara, cam, tajam: 0.3, fokus: [0, 1, -12], orang: [], atas: <><Redup a={0.55} /><Flat x={540} y={720} w={620} h={720} scale={1 + t * 0.04} draw={drawJendela(t)} k={`j${Math.round(t * 15)}`} /><Pita teks="BOLONG?!" x={540} y={340} at={Math.round(0.5 * FPS)} warna={MERAH} tinta="#FFFFFF" rot={-4} /></> };
});

// 3 (5.4) Pilot santai, jempol + smug; Dika bingung "?".
const U3 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [2.6, 1.55, 3.6], [0.3, 1.1, -2.0], 48], [3.0, [2.2, 1.55, 3.0], [0.3, 1.15, -2.0], 46]);
  const pilot = tokoh(PILOT, P_PILOT, t2, [
    [0, pose(GAYA.santai, WAJAH.smug, { holds: "kopi", look: [-0.6, 0] })],
    [0.7, pose(GAYA.jempol, WAJAH.yakin, { look: [-0.6, 0] })],
    [1.9, pose(GAYA.tunjukSamping, WAJAH.smug, { look: [-0.7, -0.2] })],
  ], { seed: 1, flip: true });
  const dika = tokoh(DIKA, P_DIKA, t2, [[0, pose(GAYA.garuk, WAJAH.bingung, { look: [0.7, 0] })]], { seed: 2 });
  const lewat = tokoh(PENUMPANG, [lerp(-3.0, -1.6, t / 3), 0, -0.4], t2, [[0, pose(jalan(t2, 1.8), WAJAH.netral, { holds: "suitcase", look: [0.6, 0] })]], { seed: 9 });
  const h = dika.kepala(cam);
  return { ...bandara, cam, fokus: [0.3, 1, -2.0], orang: [pilot, dika, lewat], atas: <Tanda x={h.x} y={h.y - 30} at={Math.round(0.9 * FPS)} /> };
});

/** Infografis di atas set bandara yang dikaburkan. */
const info = (fn: (t: number) => React.ReactNode, look: V3) =>
  adegan(({ t }) => {
    const cam = kam(t, [0, [0.6, 1.7, 3.4], look, 46], [3.8, [0.3, 1.7, 2.8], look, 44]);
    return { ...bandara, cam, tajam: 0.3, fokus: [0, 1, -12], orang: [], atas: <><Redup a={0.6} />{fn(t)}</> };
  });

// 4 (8.4) Tiga lapis kaca muncul satu-satu, lubang di kaca tengah.
const U4 = info((t) => (
  <>
    <Flat x={540} y={720} w={940} h={740} draw={drawLapis(t / 2.6, t, "lapis")} k={`l${Math.round(t * 15)}`} />
    <Pita teks="3 LAPIS" x={540} y={340} at={Math.round(0.2 * FPS)} warna={TEAL} tinta="#FFFFFF" />
  </>
), [1.6, 2.4, -4]);

// 5 (12.0) Tekanan kabin lewat lubang, ditahan kaca luar; uap keluar.
const U5 = info((t) => (
  <>
    <Flat x={540} y={720} w={940} h={740} draw={drawLapis(1, t, "tekanan")} k={`p${Math.round(t * 15)}`} />
    <Pita teks="KACA LUAR" x={300} y={340} at={Math.round(0.3 * FPS)} warna={KUNING} size={46} />
    <Pita teks="ANTI EMBUN" x={770} y={340} at={Math.round(2.0 * FPS)} warna={TEAL} tinta="#FFFFFF" rot={3} size={46} />
  </>
), [-1.6, 2.2, -4]);

// 6 (15.8) Pramugari datang, pilot menjelaskan; Dika kagum lalu menempel lagi ke kaca.
const U6 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [0.9, 1.6, 4.6], [0.6, 1.1, -2.0], 50], [3.6, [1.0, 1.5, 3.8], [0.45, 1.15, -2.2], 48]);
  const pilot = tokoh(PILOT, [0.55, 0, -1.9], t2, [
    [0, pose(GAYA.tunjukAtas, WAJAH.yakin, { look: [-0.6, -0.3] })],
    [1.6, pose(GAYA.silang, WAJAH.smug, { look: [-0.6, 0] })],
  ], { seed: 1, flip: true });
  const pram = tokoh(PRAMUGARI, [lerp(2.4, 1.4, Math.min(1, t / 1.2)), 0, -1.3], t2, [[0, pose(t2 < 1.2 ? jalan(t2, 2) : GAYA.lambai, WAJAH.senyum, { holds: t2 < 1.2 ? "suitcase" : undefined, look: [-0.7, 0] })]], { seed: 5, flip: true });
  const dika = tokoh(DIKA, P_DIKA, t2, [
    [0, pose(GAYA.dagu, WAJAH.bingung, { look: [0.7, -0.1] })],
    [1.2, pose(GAYA.kaget, WAJAH.kagum, { look: [0.6, -0.1] })],
    [2.4, pose(GAYA.condong, WAJAH.kagum, { back: true, look: [0, -0.3] })],
  ], { seed: 2 });
  return { ...bandara, cam, fokus: [0.2, 1, -2.0], orang: [dika, pilot, pram] };
});

const SHOTS: Shot[] = [
  { id: "U1", mulai: 0, C: U1, punch: false },
  { id: "U1b", mulai: 1.4, C: U1b, punch: false },
  { id: "U2", mulai: 3.0, C: U2, punch: false },
  { id: "U3", mulai: 5.4, C: U3 },
  { id: "U4", mulai: 8.4, C: U4, punch: false },
  { id: "U5", mulai: 12.0, C: U5, punch: false },
  { id: "U6", mulai: 15.8, C: U6, punch: false },
];

export const UjiJendela: React.FC = () => (
  <Film shots={SHOTS} durasi={UJI_DURASI} kata={KATA}>
    <Caption kata={KATA} />
    <Label />
  </Film>
);
