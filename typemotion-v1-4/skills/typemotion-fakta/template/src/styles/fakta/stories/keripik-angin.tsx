import { AbsoluteFill } from "remotion";
import { adegan, kam, tokoh } from "../kit/adegan";
import { drawBungkus, drawTrukDepan, Flat, keripik, remah, sparkle } from "../kit/benda";
import { Film, Shot } from "../kit/film";
import { font, INK, MERAH } from "../kit/gaya";
import { FPS, halus, keluar, lerp, pop } from "../kit/gerak";
import type { V3 } from "../kit/mesin/camera";
import type { Kartu } from "../kit/Panggung";
import { GAYA, gemetar, jalan, orang, PERAN, pose, WAJAH } from "../kit/pose";
import { SET } from "../kit/set";
import { KONVEYOR } from "../kit/set/pabrik";
import { Caption, Judul, Kata, Label, Pita, Redup, Tanda } from "../kit/teks";
import type { PolosPose } from "../kit/tokoh/Polos";
import TIMING from "./keripik-angin-kata.json";

/**
 * "Kenapa bungkus keripik isinya angin?" (±59 dtk).
 * Fakta (NBC: prof. ilmu pangan Fred Caporaso, prof. kimia Joe Schwarcz; byjus): "angin" di bungkus
 * keripik = gas nitrogen. Oksigen di udara bereaksi dengan minyak keripik -> cepat tengik/apek;
 * nitrogen tidak bereaksi. Gas juga bantalan supaya keripik tidak remuk saat disegel dan diguncang
 * di perjalanan, makanya tidak divakum. Skenario "pabrik nurutin komplain lalu vakum" = pengandaian.
 * Tanpa angka. Pabrik/merek fiktif (PT Renyah Jaya, KRIPIKU, Minimart Segar).
 *
 * Lokasi: pabrik (PABRIK), minimarket (MINIMARKET), jalan kampung + truk (SIANG), dapur siang
 * (SIANG_DALAM), dapur malam (LAMPU), + infografis molekul / segel / muatan truk di atas pabrik redup.
 */

const KATA = TIMING.words as Kata[];
export const KERIPIK_DURASI = Math.ceil((TIMING.total + 0.9) * 10) / 10;
export const KERIPIK_FRAMES = Math.round(KERIPIK_DURASI * FPS);
/** Detik awal kalimat ke-i. */
const M = (i: number) => KATA.find((w) => w.line === i)?.s ?? 0;

/* ------------------------------------------------------------------------------- pemeran */

const JOKO = orang({ baju: "#F4F4F0", kulit: 4, rambut: ["short", "hitam"], kostum: { seragam: true, topi: "pet", topiWarna: "#2E9BD6", celemek: "#2E9BD6", shoes: "#2A2A30" } });
const MANDOR = PERAN.insinyur;
const BURUH = orang({ baju: "#F4F4F0", kulit: 2, rambut: ["short", "hitam"], kostum: { seragam: true, topi: "helm", topiWarna: "#F2F0EA", shoes: "#2A2A30" } });
const SINTA = PERAN.pegawaiWanita2;
const KASIR = orang({ baju: "#D8322A", kulit: 3, rambut: ["short", "hitam"], kostum: { seragam: true, topi: "pet", topiWarna: "#D8322A" } });
const BAPAK = orang({ baju: "#2FA39A", kulit: 2, kumis: true, rambut: ["part", "hitam"] });
const RAFI = orang({ baju: "#EF8B2C", kulit: 2, rambut: ["quiff", "hitam"], sepatu: "#E8E2D6" });
const IBU = PERAN.ibu;

const pabrik = { set: SET.pabrik, cahaya: "PABRIK" as const };
const toko = { set: SET.minimarket, cahaya: "MINIMARKET" as const };
const dapurSiang = { set: SET.apartemen, cahaya: "APARTEMEN" as const };
const dapurMalam = { set: SET.apartemenMalam, cahaya: "APARTEMEN_MALAM" as const };
const jalanSiang = { set: SET.jalanKota, cahaya: "SIANG" as const };

const BIRU_N2 = "#3E8EF0";
const MERAH_O2 = "#E8452E";
const GAS_N2 = "rgba(120,180,255,0.38)";

/* ------------------------------------------------------------------------------- lukisan kecil */

/** Pompa tangan berdiri + selang ke kiri (ke mesin). `u` 0..1 tinggi gagang. Kartu 1,4 x 1,2 m. */
const drawPompa = (u: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const X = (m: number) => ((m + 0.7) / 1.4) * W;
  const Y = (m: number) => H - (m / 1.2) * H;
  const px = 0.35;
  // Selang biru ke kiri.
  c.lineCap = "round";
  c.strokeStyle = INK;
  c.lineWidth = 22;
  c.beginPath();
  c.moveTo(X(px - 0.05), Y(0.08));
  c.bezierCurveTo(X(-0.2), Y(-0.05), X(-0.5), Y(0.3), X(-0.7), Y(0.75));
  c.stroke();
  c.strokeStyle = BIRU_N2;
  c.lineWidth = 12;
  c.stroke();
  // Kaki + tabung pompa.
  c.fillStyle = "#3A3A40";
  c.fillRect(X(px - 0.16), Y(0.04), X(0.32) - X(0), Y(0) - Y(0.04));
  c.beginPath();
  c.roundRect(X(px - 0.07), Y(0.52), X(0.14) - X(0), Y(0.04) - Y(0.52), 8);
  c.fillStyle = "#D8322A";
  c.fill();
  c.lineWidth = 6;
  c.strokeStyle = INK;
  c.stroke();
  // Batang + gagang T.
  const hy = 0.6 + 0.24 * u;
  c.fillStyle = "#C8CDD4";
  c.fillRect(X(px - 0.015), Y(hy), X(0.03) - X(0), Y(0.52) - Y(hy));
  c.beginPath();
  c.roundRect(X(px - 0.22), Y(hy + 0.04), X(0.44) - X(0), Y(0) - Y(0.08), 12);
  c.fillStyle = "#F2C230";
  c.fill();
  c.stroke();
  // Pengukur.
  c.beginPath();
  c.arc(X(px), Y(0.32), W * 0.03, 0, Math.PI * 2);
  c.fillStyle = "#F4F2EA";
  c.fill();
  c.lineWidth = 4;
  c.stroke();
};
/** Tinggi gagang pompa (m) untuk fase u, supaya tangan tokoh menempel. */
const tinggiGagang = (u: number) => 0.6 + 0.24 * u + 0.03;
/** Tangan tokoh setinggi y meter (kanvas tokoh 1,62 m: 349 px/m). */
const yTangan = (m: number) => 620 - m * 349;

/** Gumpalan "angin" putih + "PSST". */
const drawPuff = (s: number, teks = "") => (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(s, s);
  for (const [x, y, r] of [
    [-0.18, 0.05, 0.22],
    [0.05, -0.1, 0.26],
    [0.22, 0.08, 0.2],
    [0, 0.14, 0.2],
  ] as const) {
    c.beginPath();
    c.arc(x * W, y * H, r * W, 0, Math.PI * 2);
    c.fillStyle = "rgba(240,248,255,0.92)";
    c.fill();
    c.lineWidth = 6;
    c.strokeStyle = INK;
    c.stroke();
  }
  c.restore();
  if (teks) {
    c.fillStyle = BIRU_N2;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `800 ${W * 0.2}px ${font}, Arial Black, sans-serif`;
    c.fillText(teks, W / 2, H / 2);
  }
};

/** Uap tiga ikal putih naik (fase t). */
const drawUap = (t: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.6 + i / 3) % 1;
    const x = W * (0.3 + i * 0.2) + Math.sin(u * 7 + i) * W * 0.1;
    const y = H * (1 - u);
    c.globalAlpha = Math.sin(u * Math.PI) * 0.75;
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = W * 0.07;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x, y + H * 0.2);
    c.quadraticCurveTo(x + W * 0.15, y + H * 0.1, x, y);
    c.stroke();
  }
  c.globalAlpha = 1;
};

/** Debu jalan: bulatan cokelat muda yang mengembang dan memudar. */
const drawDebu = (u: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.globalAlpha = Math.max(0, 1 - u) * 0.8;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.arc(W * (0.25 + i * 0.17), H * (0.7 - (i % 2) * 0.15), W * (0.12 + u * 0.1), 0, Math.PI * 2);
    c.fillStyle = "#D8C49A";
    c.fill();
  }
  c.globalAlpha = 1;
};

/** Tumpukan surat komplain setinggi n amplop. */
const drawSurat = (n: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  for (let i = 0; i < n; i++) {
    const y = H - 30 - i * 22;
    c.save();
    c.translate(W / 2 + Math.sin(i * 2.7) * 18, y);
    c.rotate(Math.sin(i * 1.9) * 0.12);
    c.fillStyle = i % 3 ? "#F4F1E8" : "#F2E2B8";
    c.fillRect(-W * 0.36, -18, W * 0.72, 36);
    c.strokeStyle = INK;
    c.lineWidth = 4;
    c.strokeRect(-W * 0.36, -18, W * 0.72, 36);
    c.beginPath();
    c.moveTo(-W * 0.36, -18);
    c.lineTo(0, 4);
    c.lineTo(W * 0.36, -18);
    c.stroke();
    if (i % 4 === 0) {
      c.fillStyle = MERAH;
      c.fillRect(W * 0.18, -12, 20, 12);
    }
    c.restore();
  }
};

/** Molekul dua atom: "O" merah (oksigen) atau "N" biru (nitrogen). */
const molekul = (c: CanvasRenderingContext2D, x: number, y: number, r: number, jenis: "O" | "N", a = 0) => {
  const warna = jenis === "O" ? MERAH_O2 : BIRU_N2;
  for (const s of [-1, 1]) {
    const cx = x + Math.cos(a) * r * 0.7 * s;
    const cy = y + Math.sin(a) * r * 0.7 * s;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fillStyle = warna;
    c.fill();
    c.lineWidth = r * 0.16;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `800 ${r * 1.1}px ${font}, Arial Black, sans-serif`;
    c.fillText(jenis, cx, cy + r * 0.05);
  }
};

/** Keripik besar + tetes minyak, dikepung oksigen yang menempel (p 0..1 kemajuan). */
const drawOksigen = (p: number, t: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const cx = W / 2;
  const cy = H * 0.52;
  const R = W * 0.3;
  keripik(c, cx, cy, R, -0.15, Math.min(1, Math.max(0, (p - 0.35) / 0.55)));
  // Tetes minyak mengilap.
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.3;
    const x = cx + Math.cos(a) * R * 0.55;
    const y = cy + Math.sin(a) * R * 0.4;
    c.beginPath();
    c.ellipse(x, y, R * 0.07, R * 0.05, 0, 0, Math.PI * 2);
    c.fillStyle = "rgba(255,240,150,0.95)";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#B8862A";
    c.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const u = halus(p * 1.6 - i * 0.06);
    const r0 = W * 0.6;
    const r1 = R * (0.62 + (i % 3) * 0.08);
    const r = lerp(r0, r1, u);
    const x = cx + Math.cos(a) * r + (u < 1 ? Math.sin(t * 6 + i) * 10 : 0);
    const y = cy + Math.sin(a) * r * 0.78 + (u < 1 ? Math.cos(t * 5 + i) * 10 : 0);
    molekul(c, x, y, W * 0.035, "O", a + t * (1 - u) * 3);
  }
  if (p > 0.7) {
    c.strokeStyle = `rgba(110,150,60,${Math.min(1, (p - 0.7) * 4)})`;
    c.lineWidth = 10;
    c.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const x = cx - R * 0.5 + i * R * 0.5;
      c.beginPath();
      for (let k = 0; k <= 12; k++) {
        const yy = cy - R * 0.9 - k * 14 - ((t * 60) % 30);
        const xx = x + Math.sin(k * 0.9 + t * 6 + i) * 14;
        if (k === 0) c.moveTo(xx, yy);
        else c.lineTo(xx, yy);
      }
      c.stroke();
    }
  }
};

/** Keripik emas + nitrogen yang memantul tanpa menempel. */
const drawNitrogen = (t: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const cx = W / 2;
  const cy = H * 0.52;
  const R = W * 0.3;
  keripik(c, cx, cy, R, -0.15, 0);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.6;
    const ph = Math.abs(Math.sin(t * 2.6 + i * 0.9));
    const r = R * 0.95 + ph * W * 0.18;
    molekul(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, W * 0.035, "N", t * 2 + i);
  }
  const s = 0.6 + 0.4 * Math.abs(Math.sin(t * 4));
  sparkle(c, cx + R * 0.45, cy - R * 0.35, W * 0.07 * s);
  sparkle(c, cx - R * 0.5, cy + R * 0.2, W * 0.045 * (1.4 - s));
};

/** Gambar bungkus di kotak (x, y, w, h) kanvas. */
const bungkusDi = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, o: Parameters<typeof drawBungkus>[0]) => {
  c.save();
  c.translate(x, y);
  drawBungkus(o)(c, w, h);
  c.restore();
};

/** Rahang mesin segel menutup di atas bungkus. `p` 0..1, `vakum` = bungkus kempis dan keripik remuk. */
const drawSegel = (p: number, vakum: boolean, t: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const tekan = halus((p - 0.25) / 0.35);
  const remuk = vakum ? halus((p - 0.45) / 0.3) : 0;
  const bw = W * 0.6;
  const bh = bw * 1.3;
  const bx = (W - bw) / 2;
  const by = H * 0.3;
  bungkusDi(c, bx, by, bw, bh, vakum ? { gembung: -1, tembus: true, isi: 0.85, remuk } : { gembung: 1, tembus: true, isi: 0.4, gas: GAS_N2, goyang: tekan > 0 ? t : 0 });
  // Rahang atas & bawah (merah panas di ujung).
  const gap = lerp(H * 0.16, 0, tekan);
  const yJaw = by + bh * 0.06;
  for (const s of [-1, 1]) {
    const y = yJaw + (s * gap) / 2 - (s < 0 ? H * 0.1 : 0);
    c.beginPath();
    c.roundRect(W * 0.08, y, W * 0.84, H * 0.1, 14);
    c.fillStyle = "#8A929C";
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = MERAH;
    c.fillRect(W * 0.12, s < 0 ? y + H * 0.08 : y, W * 0.76, H * 0.02);
  }
  if (!vakum && tekan > 0.5) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 2;
      molekul(c, W / 2 + Math.cos(a) * bw * 0.22, by + bh * 0.34 + Math.sin(a) * bh * 0.1, W * 0.025, "N", a);
    }
  }
};

/** Bak truk dari dalam: tiga bungkus melompat tiap guncangan. */
const drawKargo = (t: number, vakum: boolean) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#8A6440";
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(40,24,14,0.6)";
  c.lineWidth = 6;
  for (let y = 0; y < H; y += H / 8) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  c.fillStyle = "#5A3A22";
  c.fillRect(0, H * 0.86, W, H * 0.14);
  c.lineWidth = 10;
  c.strokeStyle = INK;
  c.strokeRect(5, 5, W - 10, H - 10);
  for (let i = 0; i < 3; i++) {
    const hop = Math.abs(Math.sin(t * 7 + i * 1.3));
    const bw = W * 0.28;
    const bh = bw * 1.3;
    const x = W * 0.04 + i * W * 0.32;
    const y = H * 0.86 - bh - hop * H * 0.14;
    c.save();
    c.translate(x + bw / 2, y + bh / 2);
    c.rotate(Math.sin(t * 5 + i) * 0.18);
    c.scale(1 + (1 - hop) * 0.06 * (vakum ? 0 : 1), 1 - (1 - hop) * 0.06 * (vakum ? 0 : 1));
    c.translate(-bw / 2, -bh / 2);
    drawBungkus(vakum ? { gembung: -1, tembus: true, isi: 0.85, remuk: 1, goyang: t } : { gembung: 1, tembus: true, isi: 0.4, gas: GAS_N2, goyang: t })(c, bw, bh);
    c.restore();
    if (vakum && hop > 0.85) remah(c, x + bw / 2, y - 20, bw, 6, i + Math.floor(t * 10));
  }
};

/** Telapak tangan terbuka berisi remahan. */
const drawTelapak = (t: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const kulit = "#E6C3A3";
  c.save();
  c.translate(W / 2, H * 0.56);
  c.beginPath();
  c.ellipse(0, 0, W * 0.34, H * 0.22, 0, 0, Math.PI * 2);
  c.fillStyle = kulit;
  c.fill();
  c.lineWidth = 9;
  c.strokeStyle = INK;
  c.stroke();
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.ellipse(-W * 0.22 + i * W * 0.145, -H * 0.24, W * 0.055, H * 0.11, 0, 0, Math.PI * 2);
    c.fillStyle = kulit;
    c.fill();
    c.stroke();
  }
  c.beginPath();
  c.ellipse(W * 0.36, H * 0.02, W * 0.06, H * 0.1, -0.8, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.restore();
  remah(c, W / 2, H * 0.55, W * 0.5, 34, 7);
  remah(c, W / 2, H * 0.6 + Math.sin(t * 20) * 2, W * 0.3, 14, 3);
};

/** Bungkus gembung jadi "satpam": topi satpam + lencana bintang. */
const drawSatpam = (s: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  drawBungkus({ gembung: 1 })(c, W, H);
  c.save();
  c.translate(W / 2, H * 0.1);
  c.scale(s, s);
  c.beginPath();
  c.ellipse(0, 10, W * 0.36, H * 0.04, 0, 0, Math.PI * 2);
  c.fillStyle = "#1E2C4E";
  c.fill();
  c.lineWidth = 7;
  c.strokeStyle = INK;
  c.stroke();
  c.beginPath();
  c.moveTo(-W * 0.26, 4);
  c.quadraticCurveTo(-W * 0.24, -H * 0.1, 0, -H * 0.11);
  c.quadraticCurveTo(W * 0.24, -H * 0.1, W * 0.26, 4);
  c.closePath();
  c.fillStyle = "#2F4E86";
  c.fill();
  c.stroke();
  sparkle(c, 0, -H * 0.05, W * 0.06);
  c.restore();
};

/** Dua bungkus berdampingan: VAKUM (remuk) vs NITROGEN (utuh). */
const drawBanding = (t: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const bw = W * 0.4;
  const bh = bw * 1.3;
  bungkusDi(c, W * 0.06, H * 0.12, bw, bh, { gembung: -1, tembus: true, isi: 0.85, remuk: 1 });
  bungkusDi(c, W * 0.54, H * 0.12 - Math.abs(Math.sin(t * 4)) * 10, bw, bh, { gembung: 1, tembus: true, isi: 0.4, gas: GAS_N2 });
  // Tanda X dan centang.
  c.lineCap = "round";
  const tanda = (x: number, y: number, ok: boolean) => {
    c.beginPath();
    c.arc(x, y, W * 0.07, 0, Math.PI * 2);
    c.fillStyle = ok ? "#3BD07A" : MERAH;
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = INK;
    c.stroke();
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 12;
    c.beginPath();
    if (ok) {
      c.moveTo(x - W * 0.03, y);
      c.lineTo(x - W * 0.005, y + W * 0.025);
      c.lineTo(x + W * 0.035, y - W * 0.025);
    } else {
      c.moveTo(x - W * 0.025, y - W * 0.025);
      c.lineTo(x + W * 0.025, y + W * 0.025);
      c.moveTo(x + W * 0.025, y - W * 0.025);
      c.lineTo(x - W * 0.025, y + W * 0.025);
    }
    c.stroke();
  };
  tanda(W * 0.26, H * 0.12 + bh + H * 0.06, false);
  tanda(W * 0.74, H * 0.12 + bh + H * 0.06, true);
};

/** Bungkus dibuka: sobek + semburan gas "PSST". */
const drawBuka = (p: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const bw = W * 0.62;
  const bh = bw * 1.3;
  bungkusDi(c, (W - bw) / 2, H * 0.32, bw, bh, { gembung: lerp(1, 0.55, p), buka: p > 0.05 });
  if (p > 0.05) {
    const s = keluar(p * 1.5);
    c.save();
    c.globalAlpha = Math.max(0, 1 - (p - 0.6) * 2.2);
    drawPuff(0.5 + s * 0.5)(c, W, H * 0.62);
    c.restore();
    c.save();
    c.globalAlpha = Math.max(0, 1 - (p - 0.7) * 3);
    c.fillStyle = BIRU_N2;
    c.strokeStyle = INK;
    c.lineWidth = 12;
    c.textAlign = "center";
    c.font = `800 ${W * 0.16 * (0.7 + s * 0.3)}px ${font}, Arial Black, sans-serif`;
    c.strokeText("PSST!", W / 2, H * 0.24);
    c.fillText("PSST!", W / 2, H * 0.24);
    c.restore();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.45;
      const r = W * (0.1 + s * 0.28);
      molekul(c, W / 2 + Math.cos(a) * r, H * 0.34 + Math.sin(a) * r * 0.8, W * 0.025, "N", a + p * 4);
    }
  }
};

/** Nosel mengisi bungkus dengan nitrogen (potongan): gas biru naik, molekul N2 masuk. */
const drawIsi = (p: number, t: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const bw = W * 0.6;
  const bh = bw * 1.3;
  const bx = (W - bw) / 2;
  const by = H * 0.3;
  const g = lerp(-0.4, 1, keluar(p * 1.3));
  bungkusDi(c, bx, by, bw, bh, { gembung: g, tembus: true, isi: 0.4, gas: g > 0 ? GAS_N2 : undefined });
  // Nosel dari atas.
  c.fillStyle = "#8A929C";
  c.strokeStyle = INK;
  c.lineWidth = 8;
  c.beginPath();
  c.roundRect(W / 2 - W * 0.06, 0, W * 0.12, by + bh * 0.08, 10);
  c.fill();
  c.stroke();
  c.fillStyle = BIRU_N2;
  c.fillRect(W / 2 - W * 0.06 + 6, by * 0.4, W * 0.12 - 12, H * 0.03);
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.9 + i / 7) % 1;
    const y = lerp(by - H * 0.05, by + bh * 0.45, u);
    const x = W / 2 + Math.sin(u * 9 + i) * bw * 0.25 * u;
    molekul(c, x, y, W * 0.028, "N", u * 5 + i);
  }
};

/* ------------------------------------------------------------------------------- kartu di set */

const NOSEL_X = -2.15;
/** Bungkus di konveyor bergerak ke kanan; mengembang saat lewat nosel. `vakum` = disedot pipih. */
const bungkusKonveyor = (t: number, mode: "angin" | "vakum" = "angin", v = 0.7): Kartu[] => {
  const out: Kartu[] = [];
  const L = KONVEYOR.x1 - 0.2 - (KONVEYOR.x0 + 0.1);
  for (let i = 0; i < 9; i++) {
    const x = KONVEYOR.x0 + 0.1 + ((t * v + i * 0.62) % L);
    const lewat = (x - NOSEL_X) / 0.25;
    let g = lewat < 0 ? -0.5 : lerp(-0.5, 1, Math.min(1.15, keluar(lewat)));
    if (mode === "vakum") g = lewat < 0 ? 0.6 : lerp(0.6, -1, halus(lewat));
    const s = g > 0 ? 1 + 0.08 * g : 1;
    out.push({ at: [x, KONVEYOR.y, KONVEYOR.z + 0.05], size: [0.3 * s, 0.4 * s], paint: drawBungkus({ gembung: g }), key: `b${Math.round(g * 12)}`, melayang: true });
  }
  return out;
};
/** Semburan di nosel tiap ada bungkus lewat. */
const semburNosel = (t: number, v = 0.7): Kartu[] => {
  const ph = ((t * v) % 0.62) / 0.62;
  const s = ph < 0.4 ? keluar(ph / 0.4) : 0;
  return s > 0 ? [{ at: [NOSEL_X + 0.1, 1.12, KONVEYOR.z + 0.15], size: [0.45 * s, 0.38 * s], paint: drawPuff(1), key: "puff", melayang: true }] : [];
};
const uap = (t: number, at: V3): Kartu => ({ at, size: [0.4, 0.8], paint: drawUap(t), key: `u${Math.floor(t * 15)}`, melayang: true });
/** Fase pompa 0..1 (gagang naik-turun). */
const fasePompa = (t: number) => 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.4);
const POMPA_AT: V3 = [-1.25, 0, 0.55];
const pompa = (t: number): Kartu => ({ at: [POMPA_AT[0] - 0.35, 0, POMPA_AT[2] + 0.18], size: [1.4, 1.2], paint: drawPompa(fasePompa(t)), key: `p${Math.round(fasePompa(t) * 20)}` });

/** Joko memompa: tangan di gagang, badan naik-turun ikut gagang. */
const jokoPompa = (t: number, t2: number, wajah: Partial<PolosPose> = WAJAH.smug) => {
  const u = fasePompa(t);
  const y = yTangan(tinggiGagang(u));
  return tokoh(JOKO, POMPA_AT, t2, [[0, pose(GAYA.pegangDepan, wajah, { handL: [214, y], handR: [298, y], crouch: (1 - u) * 30, lean: 0.1 + (1 - u) * 0.12, look: [0.3, 0.3] })]], { seed: 4 });
};

/** Latar pabrik: buruh menggotong kardus lewat di belakang, uap penggoreng. */
const latarPabrik = (t: number, t2: number, geser = 0) => {
  const x = 4 - (((t + geser) * 1.1) % 8);
  return [tokoh(BURUH, [x, 0, -2.6], t2, [[0, pose(jalan(t2, 2), WAJAH.netral, { holds: "paket", look: [-0.7, 0] })]], { seed: 21, flip: true })];
};
const kartuPabrik = (t: number, mode: "angin" | "vakum" = "angin"): Kartu[] => [...bungkusKonveyor(t, mode), ...semburNosel(t), uap(t, [0.4, 1.2, -3.3]), uap(t + 0.5, [1.0, 1.2, -3.3])];

/* ------------------------------------------------------------------------------- minimarket */

/** Pembeli di latar minimarket: ibu dorong keranjang, kakek memilih, anak lewat. */
const latarToko = (t: number, t2: number, seed = 0) => {
  const x = -0.4 + Math.sin((t + seed) * 0.6) * 0.3;
  return [
    tokoh(PERAN.pembeli, [x, 0, -2.2], t2, [[0, pose(jalan(t2, 1.6), WAJAH.netral, { holds: "belanjaan", look: [0.2, 0] })]], { seed: 15 }),
    tokoh(PERAN.pensiunan, [-0.55, 0, -0.4], t2, [[0, pose(GAYA.dagu, WAJAH.bingung, { look: [-0.8, -0.2], back: false })]], { seed: 18, flip: true }),
  ];
};
const sintaMarah = (t2: number, at: V3, remas = 1) =>
  tokoh(SINTA, at, t2, [
    [0, pose(GAYA.angkat, { eyes: "angry", mouth: "scream", brow: -0.6 }, { holds: remas ? "keripikKempis" : "keripik", handR: [360 + Math.sin(t2 * 14) * 10, 170], look: [0.4, -0.5], sweat: true })],
  ], { seed: 17 });

/* ------------------------------------------------------------------------------- shot: hook */

// O1 Frame 0: crane turun ke pabrik; Joko memompa, bungkus mengembang di konveyor.
const O1 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [1.4, 3.6, 5.6], [-1.4, 0.9, -0.4], 54], [1.1, [0.5, 1.9, 3.9], [-1.5, 1.0, -0.3], 48]);
  return { ...pabrik, cam, fokus: POMPA_AT, orang: [jokoPompa(t, t2), ...latarPabrik(t, t2)], kartu: [pompa(t), ...kartuPabrik(t)] };
});

// O2 Sudut rendah menyusuri konveyor: bungkus menggembung datang ke kamera, Joko di kiri.
const O2 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [1.9, 1.15, 2.9], [-1.7, 1.0, -0.3], 48], [1.15, [1.0, 1.1, 2.5], [-1.6, 1.0, -0.2], 48]);
  const mandor = tokoh(MANDOR, [0.4, 0, -1.7], t2, [[0, pose(GAYA.jempol, WAJAH.senang, { look: [0.5, 0] })]], { seed: 3 });
  return { ...pabrik, cam, tajam: 2.4, fokus: [-0.6, 1, -0.6], orang: [jokoPompa(t + 1.1, t2), mandor], kartu: [pompa(t + 1.1), ...kartuPabrik(t + 1.1)] };
});

// O3 Minimarket: Sinta meremas bungkus setengah kosong, marah; sapuan samping.
const O3 = adegan(({ t, t2 }) => {
  const at: V3 = [0.25, 0, 2.6];
  const cam = kam(t, [0, [2.6, 1.55, 6.0], [0.2, 1.0, 2.4], 50], [1.1, [-0.8, 1.45, 5.6], [0.25, 1.05, 2.4], 48]);
  return { ...toko, cam, orang: [sintaMarah(t2, at), ...latarToko(t, t2)] };
});

// O4 Makro: tangan meremas bungkus, keluar angin.
const O4 = adegan(({ t }) => {
  const cam = kam(t, [0, [0.6, 1.5, 4.8], [0.2, 1.2, 2.4], 46], [1.2, [0.4, 1.45, 4.2], [0.2, 1.2, 2.4], 42]);
  const remas = 0.3 + 0.5 * halus(t / 0.5) + Math.sin(t * 20) * 0.04;
  return {
    ...toko,
    cam,
    tajam: 0.4,
    fokus: [0, 1, -2],
    orang: [],
    atas: (
      <>
        <Redup a={0.35} />
        <Flat x={540} y={720} w={600} h={780} scale={1 + t * 0.06} rot={-0.08} draw={drawBungkus({ gembung: 0.2, remas })} k={`r${Math.round(remas * 30)}`} />
        <Flat x={790} y={420} w={300} h={260} scale={pop(t, 0.3, 0.2)} draw={drawPuff(1, "PSST")} k="puff" />
      </>
    ),
  };
});

/* ------------------------------------------------------------------------------- shot: konflik */

// A1 Kasir dikerubuti pembeli yang mengacungkan bungkus kempis.
const A1 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [-1.2, 1.6, 6.2], [1.9, 1.1, 3.4], 48], [1.6, [-0.7, 1.55, 5.6], [2.0, 1.1, 3.4], 46]);
  const kasir = tokoh(KASIR, [3.25, 0, 3.6], t2, [[0, pose(GAYA.kaget, WAJAH.gugup, { look: [-0.7, 0] })]], { seed: 31, flip: true });
  const sinta = sintaMarah(t2, [1.45, 0, 3.0]);
  const bapak = tokoh(BAPAK, [1.2, 0, 4.2], t2, [[0, pose(GAYA.tolak, { eyes: "angry", mouth: "open", brow: -0.5 }, { holds: "keripikKempis", handR: [392 + Math.sin(t2 * 12) * 12, 240], look: [0.8, 0] })]], { seed: 32 });
  const ibu = tokoh(PERAN.pembeli, [0.4, 0, 3.6], t2, [[0, pose(GAYA.pinggang, { eyes: "angry", mouth: "grimace", brow: -0.5 }, { look: [0.8, 0], liftR: Math.max(0, Math.sin(t2 * 9)) * 14 })]], { seed: 15 });
  return { ...toko, cam, fokus: [1.6, 1, 3.4], orang: [kasir, sinta, bapak, ibu] };
});

// A2 Pertanyaan judul: dorong menyusuri lorong rak keripik, judul meletup.
const A2 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [0.1, 1.9, 5.6], [0, 1.0, -2.5], 54], [2.3, [0.05, 1.5, 3.2], [0, 1.0, -2.5], 50]);
  return { ...toko, cam, tajam: 4, fokus: [0, 1, -0.5], orang: latarToko(t, t2, 2), atas: <Judul baris={["ISINYA", "ANGIN?"]} y={330} size={120} skala={pop(t, 0.35, 0.2)} /> };
});

// B1 Makro: bungkus gendut memantul.
const B1 = adegan(({ t }) => {
  const cam = kam(t, [0, [-0.4, 1.4, 1.6], [-1.3, 1.0, -0.8], 46], [1.2, [-0.3, 1.4, 1.2], [-1.3, 1.0, -0.8], 44]);
  const s = 1 + 0.06 * Math.sin(t * 10) * Math.exp(-t * 1.5);
  return { ...toko, cam, tajam: 0.4, fokus: [-1.4, 1, -0.8], orang: [], atas: <><Redup a={0.3} /><Flat x={540} y={740} w={620} h={800} scale={s * pop(t, 0, 0.18)} draw={drawBungkus({ gembung: 1 })} k="g" /></> };
});

// B2 Bapak menyobek bungkus, mengintip: kaget, isinya separuh (makro kecil di samping).
const B2 = adegan(({ t, t2 }) => {
  const at: V3 = [-0.2, 0, 2.2];
  const cam = kam(t, [0, [1.4, 1.5, 6.0], [-0.2, 1.0, 2.0], 48], [2.0, [1.1, 1.5, 5.4], [-0.2, 1.05, 2.0], 46]);
  const bapak = tokoh(BAPAK, at, t2, [
    [0, pose(GAYA.minum, WAJAH.serius, { holds: "keripik", handR: [320, 290], look: [0.4, 0.4] })],
    [0.5, pose(GAYA.condong, { eyes: "squint", mouth: "flat", brow: 0.2 }, { holds: "keripikBuka", handR: [330, 300], look: [0.4, 0.6] }), "halus"],
    [0.9, pose(GAYA.kaget, WAJAH.kaget, { holds: "keripikBuka", look: [0.2, 0] })],
  ], { seed: 32 });
  const h = bapak.kepala(cam);
  return {
    ...toko,
    cam,
    orang: [bapak, ...latarToko(t, t2, 4).slice(0, 1)],
    atas: (
      <>
        <Tanda x={h.x} y={h.y - 10} at={Math.round(0.9 * FPS)} char="?" />
        <Flat x={820} y={760} w={300} h={390} scale={pop(t, 1.0, 0.2)} rot={0.1} draw={drawBungkus({ gembung: 0.8, tembus: true, isi: 0.35, buka: true })} k="separuh" />
      </>
    ),
  };
});

// C1 Meja mandor pabrik: surat komplain menumpuk, telepon berdering, mandor panik.
const C1 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [2.3, 1.6, 6.0], [3.5, 1.0, 2.6], 46], [1.6, [2.6, 1.55, 5.3], [3.5, 1.05, 2.6], 44]);
  const n = Math.min(14, 3 + Math.floor(t * 9));
  const mandor = tokoh(MANDOR, [3.0, 0, 2.2], t2, [[0, pose(GAYA.garuk, WAJAH.gugup, { look: [0.6, 0.4] })]], { seed: 3 });
  const kartu: Kartu[] = [{ at: [3.9, 0.8, 2.95], size: [0.5, 0.9], paint: drawSurat(n), key: `s${n}`, melayang: true }];
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.9 + i * 0.33) % 1;
    kartu.push({ at: [3.4 + i * 0.3 + Math.sin(u * 8 + i) * 0.1, 2.4 - u * 1.6, 2.8], size: [0.3, 0.16], paint: drawSurat(1), key: "s1", roll: u * 4 + i, melayang: true });
  }
  return { ...pabrik, cam, orang: [mandor], kartu, atas: <Pita teks="PENIPUAN!" x={330} y={420} at={Math.round(0.4 * FPS)} warna={MERAH} tinta="#FFFFFF" /> };
});

// C2 Close-up 1: Sinta berteriak mengacungkan bungkus.
const C2 = adegan(({ t, t2 }) => {
  const at: V3 = [0.25, 0, 2.6];
  const cam = kam(t, [0, [0.6, 1.45, 4.5], [0.25, 1.2, 2.6], 42], [1.5, [0.5, 1.45, 4.2], [0.25, 1.22, 2.6], 40]);
  return { ...toko, cam, tajam: 1.5, orang: [gemetarO(sintaMarah(t2, at), t)] };
});
const gemetarO = <T extends { pose: PolosPose }>(o: T, t: number): T => ({ ...o, pose: gemetar(o.pose, t, 2) });

/* ------------------------------------------------------------------------------- shot: pengandaian vakum */

// D1 Bayangin: mandor menunjuk, Joko memutar pompa jadi penyedot (VAKUM).
const D1 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [1.6, 1.7, 5.2], [-1.2, 1.1, 0], 48], [2.0, [1.0, 1.65, 4.4], [-1.3, 1.1, 0], 46]);
  const mandor = tokoh(MANDOR, [0.4, 0, 0.9], t2, [[0, pose(GAYA.tunjukSamping, WAJAH.tegas, { look: [-0.8, 0] })]], { seed: 3, flip: true });
  const joko = tokoh(JOKO, POMPA_AT, t2, [
    [0, pose(GAYA.pegangDepan, WAJAH.bingung, { handL: [214, yTangan(1.0)], handR: [298, yTangan(1.0)], look: [0.6, 0] })],
    [0.9, pose(GAYA.angkatBahu, WAJAH.gugup, { look: [0.6, 0] })],
  ], { seed: 4 });
  return { ...pabrik, cam, orang: [joko, mandor], kartu: [pompa(0.2), ...kartuPabrik(t)], atas: <Pita teks="BAYANGIN..." x={540} y={360} at={0} warna="#FFFFFF" /> };
});

// D2 Konveyor mode vakum: bungkus disedot pipih satu per satu.
const D2 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [1.8, 1.3, 1.4], [-1.6, 0.95, -0.6], 46], [2.0, [0.9, 1.25, 1.0], [-1.6, 0.95, -0.6], 42]);
  const joko = tokoh(JOKO, [-0.6, 0, -1.5], t2, [[0, pose(GAYA.kaget, WAJAH.kaget, { look: [-0.4, 0.4] })]], { seed: 4 });
  return { ...pabrik, cam, tajam: 1.6, fokus: [-1.4, 1, -0.6], orang: [joko], kartu: kartuPabrik(t, "vakum"), atas: <Pita teks="VAKUM" x={540} y={360} at={Math.round(0.2 * FPS)} warna={MERAH} tinta="#FFFFFF" /> };
});

/** Lapisan infografis di atas pabrik yang diredupkan. */
const infoPabrik = (fn: (t: number) => React.ReactNode, cam0: V3 = [0.5, 1.8, 4.2]) =>
  adegan(({ t }) => {
    const cam = kam(t, [0, cam0, [-1.5, 1.2, -1], 50], [3, [cam0[0] - 0.4, cam0[1], cam0[2] - 0.5], [-1.5, 1.2, -1], 50]);
    return { ...pabrik, cam, tajam: 0.3, fokus: [0, 1, -6], orang: [], kartu: kartuPabrik(t), atas: <>{<Redup a={0.6} />}{fn(t)}</> };
  });

// E1 Makro: plastik mengempis menempel ke keripik (potongan).
const E1 = infoPabrik((t) => {
  const g = lerp(0.6, -1, halus(t / 1.0));
  return <Flat x={540} y={760} w={640} h={830} draw={drawBungkus({ gembung: g, tembus: true, isi: 0.85, remuk: halus((t - 0.7) / 0.6) * 0.4 })} k={`e${Math.round(g * 20)}-${Math.round(t * 8)}`} />;
});

// E2 Mekanisme segel: rahang menekan, keripik remuk "KREK".
const E2 = infoPabrik((t) => (
  <>
    <Flat x={540} y={760} w={820} h={1000} draw={drawSegel(t / 1.8, true, t)} k={`sv${Math.round(t * 15)}`} />
    <Pita teks="KREK!" x={760} y={420} at={Math.round(0.95 * FPS)} warna={MERAH} tinta="#FFFFFF" rot={6} size={70} />
  </>
), [1.2, 1.6, 3.6]);

// F1 Truk boks datang di jalan bergelombang: memantul, debu.
const F1 = adegan(({ t, t2 }) => {
  const z = lerp(-9, -3.6, t / 1.6);
  const bump = Math.abs(Math.sin(t * 7)) * 0.16;
  const cam = kam(t, [0, [1.5, 0.55, 2.0], [0.3, 1.5, -10], 50], [1.6, [1.3, 0.9, 1.0], [0.3, 1.4, -5], 50]);
  const ibu = tokoh(PERAN.ibu, [-1.7, 0, lerp(-1.5, -0.6, t / 1.6)], t2, [[0, pose(jalan(t2, 1.7), WAJAH.kaget, { holds: "belanjaan", look: [0.6, -0.2] })]], { seed: 41 });
  const kartu: Kartu[] = [
    { at: [0.3, bump, z], size: [2.4, 2.64], paint: drawTrukDepan(t, Math.min(1, bump * 6)), key: `tr${Math.floor(t * 15)}`, roll: Math.sin(t * 7) * 0.05 },
    { at: [-0.7, 0, z + 0.6], size: [1.4, 0.8], paint: drawDebu((t * 1.7) % 1), key: `d${Math.floor(t * 15)}`, melayang: true },
    { at: [1.3, 0, z + 0.5], size: [1.4, 0.8], paint: drawDebu((t * 1.7 + 0.5) % 1), key: `e${Math.floor(t * 15)}`, melayang: true },
  ];
  return { ...jalanSiang, cam, fokus: [0.3, 1, z], orang: [ibu], kartu, atas: <Pita teks="GUNCANG!" x={300} y={400} at={Math.round(0.5 * FPS)} rot={-6} /> };
});

/** Bak truk tembus di atas jalan yang diredupkan. */
const infoJalan = (fn: (t: number) => React.ReactNode) =>
  adegan(({ t }) => {
    const cam = kam(t, [0, [1.5, 0.9, 2.0], [0.3, 1.4, -6], 50], [2, [1.2, 0.95, 1.4], [0.3, 1.4, -6], 50]);
    const getar = Math.sin(t * 40) * 6 * Math.abs(Math.sin(t * 7));
    return { ...jalanSiang, cam, tajam: 0.3, fokus: [0, 1, -12], orang: [], atas: <AbsoluteFill style={{ transform: `translateY(${getar}px)` }}><Redup a={0.45} />{fn(t)}</AbsoluteFill> };
  });

// F2 Dalam bak truk: bungkus vakum melompat, remuk jadi serpihan.
const F2 = infoJalan((t) => <Flat x={540} y={760} w={860} h={860} draw={drawKargo(t, true)} k={`kv${Math.round(t * 15)}`} />);

// G1 Minimarket: Rafi menuang bungkus ke tangan, yang keluar remahan.
const G1 = adegan(({ t, t2 }) => {
  const at: V3 = [-0.3, 0, 1.0];
  const cam = kam(t, [0, [0.9, 1.5, 4.6], [-0.3, 1.0, 0.6], 48], [1.4, [0.7, 1.5, 4.1], [-0.3, 1.05, 0.6], 46]);
  const rafi = tokoh(RAFI, at, t2, [
    [0, pose(GAYA.minum, WAJAH.senang, { holds: "keripikBuka", handR: [340, 340], handL: [240, 400], look: [0.3, 0.6] })],
    [0.8, pose(GAYA.minum, { eyes: "wide", mouth: "wavy", brow: 0.5 }, { holds: "keripikBuka", handR: [334, 330], handL: [246, 396], look: [0, 0.8], sweat: true })],
  ], { seed: 51 });
  return { ...toko, cam, orang: [rafi, ...latarToko(t, t2, 6)] };
});
// G2 Makro telapak penuh remah.
const G2 = adegan(({ t }) => {
  const cam = kam(t, [0, [0.6, 1.5, 3.4], [-0.3, 1.1, 0.6], 44], [1.3, [0.5, 1.48, 3.1], [-0.3, 1.1, 0.6], 42]);
  return { ...toko, cam, tajam: 0.4, fokus: [0, 1, -3], orang: [], atas: <><Redup a={0.35} /><Flat x={540} y={780} w={780} h={700} scale={1 + t * 0.05} draw={drawTelapak(t)} k={`tp${Math.round(t * 10)}`} /><Pita teks="REMAHAN" x={540} y={420} at={Math.round(0.3 * FPS)} warna="#F2B840" /></> };
});

/* ------------------------------------------------------------------------------- shot: rahasia */

// H1 Rehook: Joko menoleh ke kamera, smug, menunjuk tabung N2.
const H1 = adegan(({ t, t2 }) => {
  const at: V3 = [-2.4, 0, -2.8];
  const cam = kam(t, [0, [-0.6, 1.5, -0.9], [-2.4, 1.0, -2.8], 48], [1.9, [-0.9, 1.5, -1.2], [-2.5, 1.05, -2.9], 46]);
  const joko = tokoh(JOKO, at, t2, [
    [0, pose(GAYA.santai, WAJAH.smug, { back: true })],
    [0.35, pose(GAYA.tunjukKamera, WAJAH.smug, { look: [0, 0] })],
    [1.1, pose(GAYA.tunjukSamping, { eyes: "smug", mouth: "grin", brow: -0.3 }, { look: [-0.3, 0] })],
  ], { seed: 4, flip: true });
  return { ...pabrik, cam, orang: [joko], kartu: [uap(t, [0.4, 1.2, -3.3])], atas: <Judul baris={["BUKAN", "UDARA BIASA"]} y={330} size={96} skala={pop(t, 1.3, 0.2)} /> };
});

// H2 Crane naik menyusuri tabung N2 dan pipa birunya.
const H2 = adegan(({ t }) => {
  const cam = kam(t, [0, [-2.4, 0.6, -1.8], [-4.0, 1.0, -4.3], 52], [1.8, [-2.6, 2.4, -1.6], [-4.0, 2.4, -4.3], 48]);
  return { ...pabrik, cam, tajam: 2.5, fokus: [-4.0, 1.5, -4.3], orang: [], kartu: [uap(t, [0.4, 1.2, -3.3])] };
});

// I1 Nosel mengisi bungkus dengan nitrogen.
const I1 = infoPabrik((t) => (
  <>
    <Flat x={540} y={760} w={760} h={1000} draw={drawIsi(t / 2.2, t)} k={`n${Math.round(t * 15)}`} />
    <Pita teks="GAS NITROGEN" x={540} y={360} at={Math.round(0.3 * FPS)} warna={BIRU_N2} tinta="#FFFFFF" />
  </>
), [-0.6, 1.6, 2.8]);

// J1 Oksigen menempel di minyak keripik.
const J1 = infoPabrik((t) => (
  <>
    <Flat x={540} y={800} w={900} h={900} draw={drawOksigen(t / 3.0, t)} k={`o${Math.round(t * 15)}`} />
    <Pita teks="OKSIGEN" x={300} y={380} at={Math.round(0.2 * FPS)} warna={MERAH_O2} tinta="#FFFFFF" />
    <Pita teks="+ MINYAK" x={760} y={380} at={Math.round(1.6 * FPS)} warna="#F2B840" rot={3} />
  </>
), [1.8, 1.7, 4.4]);

// K1 Dapur siang: ibu mencicipi keripik dari bungkus terbuka kemarin, wajah mengernyit.
const K1 = adegan(({ t, t2 }) => {
  const at: V3 = [-0.9, 0, 3.3];
  const cam = kam(t, [0, [-1.7, 1.55, 6.4], [-0.9, 1.0, 3.0], 46], [1.3, [-1.5, 1.55, 5.9], [-0.9, 1.05, 3.0], 44]);
  const ibu = tokoh(IBU, at, t2, [
    [0, pose(GAYA.minum, WAJAH.nikmat, { holds: "keripikBuka", handR: [300, 250] })],
    [0.6, pose(GAYA.tolak, { eyes: "squint", mouth: "grimace", brow: 0.5 }, { holds: "keripikBuka", headDx: -14, lean: -0.1, look: [-0.4, 0] }), "pantul"],
  ], { seed: 61 });
  return { ...dapurSiang, cam, orang: [ibu] };
});
// K2 Makro keripik tengik + bau.
const K2 = adegan(({ t }) => {
  const cam = kam(t, [0, [0.4, 1.45, 5.0], [-0.6, 1.1, 2.6], 44], [1.2, [0.3, 1.45, 4.6], [-0.6, 1.1, 2.6], 42]);
  return { ...dapurSiang, cam, tajam: 0.4, fokus: [0, 1, -3], orang: [], atas: <><Redup a={0.35} /><Flat x={540} y={800} w={900} h={900} draw={drawOksigen(1, t + 3)} k={`k${Math.round(t * 15)}`} /><Pita teks="TENGIK" x={540} y={400} at={Math.round(0.2 * FPS)} warna="#8AAA4A" /></> };
});

// L1 Nitrogen memantul, keripik tetap renyah.
const L1 = infoPabrik((t) => (
  <>
    <Flat x={540} y={800} w={900} h={900} draw={drawNitrogen(t)} k={`nn${Math.round(t * 15)}`} />
    <Pita teks="NITROGEN" x={540} y={380} at={Math.round(0.15 * FPS)} warna={BIRU_N2} tinta="#FFFFFF" />
  </>
), [-1.0, 1.7, 4.4]);

// L2 Mandor mencicipi keripik dari bungkus baru: KRAUK, wajah puas.
const L2 = adegan(({ t, t2 }) => {
  const at: V3 = [1.2, 0, 0.6];
  const cam = kam(t, [0, [2.4, 1.6, 4.4], [1.0, 1.05, 0.2], 46], [1.4, [2.1, 1.55, 3.9], [1.0, 1.1, 0.2], 44]);
  const mandor = tokoh(MANDOR, at, t2, [
    [0, pose(GAYA.minum, WAJAH.netral, { holds: "keripikBuka", handR: [300, 250] })],
    [0.5, pose(GAYA.jempol, WAJAH.tertawa, { look: [0.3, 0] })],
  ], { seed: 3 });
  return { ...pabrik, cam, orang: [mandor, ...latarPabrik(t, t2, 3)], kartu: kartuPabrik(t), atas: <Pita teks="KRAUK!" x={760} y={460} at={Math.round(0.45 * FPS)} rot={8} size={66} /> };
});

// M1 Segel dengan bantalan gas: keripik aman.
const M1 = infoPabrik((t) => (
  <>
    <Flat x={540} y={760} w={820} h={1000} draw={drawSegel(t / 1.6, false, t)} k={`sn${Math.round(t * 15)}`} />
    <Pita teks="BANTALAN" x={540} y={380} at={Math.round(0.9 * FPS)} warna={BIRU_N2} tinta="#FFFFFF" />
  </>
), [1.2, 1.6, 3.6]);
// M2 Bak truk: bungkus bergas memantul utuh.
const M2 = infoJalan((t) => (
  <>
    <Flat x={540} y={760} w={860} h={860} draw={drawKargo(t, false)} k={`kn${Math.round(t * 15)}`} />
    <Pita teks="UTUH" x={540} y={360} at={Math.round(0.4 * FPS)} warna="#3BD07A" />
  </>
));

// N1 Vakum vs nitrogen.
const N1 = infoPabrik((t) => (
  <>
    <Flat x={540} y={760} w={980} h={980} draw={drawBanding(t)} k={`bd${Math.round(t * 15)}`} />
    <Pita teks="VAKUM" x={290} y={330} at={Math.round(0.1 * FPS)} warna={MERAH} tinta="#FFFFFF" />
    <Pita teks="NITROGEN" x={790} y={330} at={Math.round(0.5 * FPS)} warna={BIRU_N2} tinta="#FFFFFF" rot={3} />
  </>
), [0.4, 1.8, 4.6]);

// N2 Sinta memandangi bungkus gembung: kagum.
const N2 = adegan(({ t, t2 }) => {
  const at: V3 = [-0.4, 0, 0.9];
  const cam = kam(t, [0, [0.8, 1.6, 4.6], [-0.5, 1.0, 0.4], 48], [1.2, [0.5, 1.55, 4.1], [-0.5, 1.05, 0.4], 46]);
  const sinta = tokoh(SINTA, at, t2, [
    [0, pose(GAYA.minum, WAJAH.bingung, { holds: "keripik", handR: [340, 340], look: [0.4, 0.2] })],
    [0.6, pose(GAYA.minum, WAJAH.kagum, { holds: "keripik", handR: [346, 330], look: [0.4, 0.3] })],
  ], { seed: 17 });
  return { ...toko, cam, orang: [sinta, ...latarToko(t, t2, 8)] };
});

// P1 Bungkus jadi satpam (makro).
const P1 = adegan(({ t }) => {
  const cam = kam(t, [0, [0.6, 1.5, 4.0], [-0.5, 1.1, 0.4], 44], [1.3, [0.5, 1.5, 3.6], [-0.5, 1.1, 0.4], 42]);
  return { ...toko, cam, tajam: 0.4, fokus: [0, 1, -3], orang: [], atas: <><Redup a={0.35} /><Flat x={540} y={780} w={620} h={810} scale={pop(t, 0, 0.18) * (1 + 0.03 * Math.sin(t * 6))} draw={drawSatpam(pop(t, 0.35, 0.2))} k={`sp${Math.round(pop(t, 0.35, 0.2) * 20)}`} /><Pita teks="SATPAM" x={540} y={360} at={Math.round(0.4 * FPS)} warna="#2F4E86" tinta="#FFFFFF" /></> };
});

// P2 Sinta tertawa, kasir jempol.
const P2 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [-0.6, 1.6, 6.0], [1.9, 1.1, 3.4], 48], [1.1, [-0.3, 1.55, 5.5], [2.0, 1.1, 3.4], 46]);
  const kasir = tokoh(KASIR, [3.25, 0, 3.6], t2, [[0, pose(GAYA.jempol, WAJAH.senang, { look: [-0.7, 0] })]], { seed: 31, flip: true });
  const sinta = tokoh(SINTA, [1.45, 0, 3.0], t2, [[0, pose(GAYA.pamer, WAJAH.tertawa, { holds: "keripik" })]], { seed: 17 });
  return { ...toko, cam, fokus: [1.6, 1, 3.2], orang: [kasir, sinta] };
});

/* ------------------------------------------------------------------------------- shot: penutup loop */

// Q1 Dapur malam: Rafi mau membuka bungkus, ibu mencuci piring di belakang.
const Q1 = adegan(({ t, t2 }) => {
  const at: V3 = [-0.9, 0, 3.3];
  const cam = kam(t, [0, [-1.8, 1.55, 6.5], [-0.8, 1.0, 2.8], 46], [1.8, [-1.6, 1.55, 5.9], [-0.8, 1.05, 2.8], 44]);
  const rafi = tokoh(RAFI, at, t2, [
    [0, pose(GAYA.pegangDepan, WAJAH.senang, { holds: "keripik", handR: [300, 420], handL: [222, 410], look: [0.3, 0.4] })],
    [1.2, pose(GAYA.pegangDepan, WAJAH.kagum, { holds: "keripik", handR: [316, 400], handL: [206, 392], squash: 0.04, look: [0.3, 0.5] })],
  ], { seed: 51 });
  const ibu = tokoh(IBU, [2.3, 0, -3.85], t2, [[0, pose(GAYA.pegangDepan, WAJAH.senyum, { back: true, handL: [222 + Math.sin(t2 * 9) * 16, 372], handR: [292 - Math.sin(t2 * 9) * 16, 372] })]], { seed: 61 });
  return { ...dapurMalam, cam, orang: [rafi, ibu] };
});
// Q2 Makro: bungkus dibuka, "PSST".
const Q2 = adegan(({ t }) => {
  const cam = kam(t, [0, [0.2, 1.45, 4.8], [-0.6, 1.1, 2.6], 44], [1.6, [0.1, 1.45, 4.4], [-0.6, 1.1, 2.6], 42]);
  return { ...dapurMalam, cam, tajam: 0.4, fokus: [0, 1, -3], orang: [], atas: <><Redup a={0.4} /><Flat x={540} y={760} w={760} h={1000} draw={drawBuka(halus((t - 0.2) / 1.2))} k={`bk${Math.round(t * 15)}`} /></> };
});

// R1 Close-up 2: Joko mengedip ke kamera sambil memompa.
const R1 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [-0.6, 1.5, 2.6], [-1.25, 1.2, 0.55], 42], [1.5, [-0.7, 1.5, 2.3], [-1.25, 1.22, 0.55], 40]);
  const j = jokoPompa(t, t2, { eyes: t2 > 0.7 && t2 < 1.0 ? "happy" : "smug", mouth: "smirk", brow: -0.3 });
  return { ...pabrik, cam, tajam: 1.4, orang: [{ ...j, pose: { ...j.pose, look: [0, 0] as [number, number] } }], kartu: [pompa(t), ...kartuPabrik(t)] };
});
// R2 Loop: crane naik keluar dari pabrik (kebalikan O1), bungkus terus mengembang.
const R2 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [0.5, 1.9, 3.9], [-1.5, 1.0, -0.3], 48], [2.2, [1.4, 3.6, 5.6], [-1.4, 0.9, -0.4], 54]);
  return { ...pabrik, cam, fokus: POMPA_AT, orang: [jokoPompa(t + 5, t2), ...latarPabrik(t, t2, 5)], kartu: [pompa(t + 5), ...kartuPabrik(t + 5)] };
});

/* ------------------------------------------------------------------------------- rangkai */

/** Gambar berganti tiap frasa (±1,2-2,5 dtk); detik = awal kalimat VO (M) + geser di dalam kalimat. */
const SHOTS: Shot[] = [
  { id: "O1", mulai: 0, C: O1, punch: false },
  { id: "O2", mulai: 1.1, C: O2, punch: false },
  { id: "O3", mulai: 2.25, C: O3, punch: false },
  { id: "O4", mulai: 3.35, C: O4, punch: false },
  { id: "A1", mulai: M(1), C: A1, punch: false },
  { id: "A2", mulai: M(1) + 1.65, C: A2, punch: false },
  { id: "B1", mulai: M(2), C: B1, punch: false },
  { id: "B2", mulai: M(2) + 1.2, C: B2, punch: false },
  { id: "C1", mulai: M(3), C: C1, punch: false },
  { id: "C2", mulai: M(3) + 1.6, C: C2, punch: false },
  { id: "D1", mulai: M(4), C: D1, punch: false },
  { id: "D2", mulai: M(4) + 2.0, C: D2, punch: false },
  { id: "E1", mulai: M(5), C: E1, punch: false },
  { id: "E2", mulai: M(5) + 1.5, C: E2, punch: false },
  { id: "F1", mulai: M(6), C: F1, punch: false },
  { id: "F2", mulai: M(6) + 1.5, C: F2, punch: false },
  { id: "G1", mulai: M(7), C: G1, punch: false },
  { id: "G2", mulai: M(7) + 1.4, C: G2, punch: false },
  { id: "H1", mulai: M(8), C: H1, punch: false },
  { id: "H2", mulai: M(8) + 1.9, C: H2, punch: false },
  { id: "I1", mulai: M(9), C: I1, punch: false },
  { id: "J1", mulai: M(10), C: J1, punch: false },
  { id: "K1", mulai: M(11), C: K1, punch: false },
  { id: "K2", mulai: M(11) + 1.3, C: K2, punch: false },
  { id: "L1", mulai: M(12), C: L1, punch: false },
  { id: "L2", mulai: M(12) + 1.4, C: L2, punch: false },
  { id: "M1", mulai: M(13), C: M1, punch: false },
  { id: "M2", mulai: M(13) + 1.9, C: M2, punch: false },
  { id: "N1", mulai: M(14), C: N1, punch: false },
  { id: "N2", mulai: M(14) + 1.5, C: N2, punch: false },
  { id: "P1", mulai: M(15), C: P1, punch: false },
  { id: "P2", mulai: M(15) + 1.3, C: P2, punch: false },
  { id: "Q1", mulai: M(16), C: Q1, punch: false },
  { id: "Q2", mulai: M(16) + 1.8, C: Q2, punch: false },
  { id: "R1", mulai: M(17), C: R1, punch: false },
  { id: "R2", mulai: M(17) + 1.5, C: R2, punch: false },
];

export const KeripikAngin: React.FC = () => (
  <Film shots={SHOTS} durasi={KERIPIK_DURASI} kata={KATA}>
    <Caption kata={KATA} />
    <Label />
  </Film>
);

/** Untuk dokumentasi/laporan: awal tiap shot (detik). */
export const SHOT_KERIPIK = SHOTS.map((s) => ({ id: s.id, mulai: s.mulai }));
