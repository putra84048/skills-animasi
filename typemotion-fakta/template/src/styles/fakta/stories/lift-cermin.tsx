import { AbsoluteFill, useCurrentFrame } from "remotion";
import { adegan, kam, OrangPlus, tokoh } from "../kit/adegan";
import { Flat, sparkle } from "../kit/benda";
import { Film, Shot } from "../kit/film";
import { font, INK, KUNING } from "../kit/gaya";
import { FPS, halus, keluar, layar, lerp, pop } from "../kit/gerak";
import type { Pose, V3 } from "../kit/mesin/camera";
import type { Kartu, Orang } from "../kit/Panggung";
import { figuran, GAYA, jalan, orang, PERAN, pose, WAJAH } from "../kit/pose";
import { SET } from "../kit/set";
import { CERMIN } from "../kit/set/kantor";
import { JENDELA_KOTA } from "../kit/set/kota";
import { Caption, Judul, Kata, Label, Tanda } from "../kit/teks";
import type { Look, PolosPose } from "../kit/tokoh/Polos";
import TIMING from "./lift-cermin-kata.json";

/**
 * CONTOH: "Kenapa hampir semua lift ada cerminnya?" (±55 dtk).
 * Fakta (esai psikologi antrean 1985 + liputan media): gedung dibanjiri komplain lift lambat,
 * solusi teknis mahal, lalu cermin dipasang di dekat lift: waktu tunggu sama, komplain hampir
 * hilang, karena menunggu tanpa kegiatan terasa lebih lama. Tanpa nama gedung/kota/tahun/angka.
 *
 * Teks per kata dari `lift-cermin-kata.json` (waktu kata VO: { w, s, e, line }). Ganti file itu
 * dengan timing VO-mu sendiri; shot mengikuti awal tiap kalimat (`M(i)`).
 * Lokasi: lobi kantor (LOBI), ruang pemilik (KANTOR hangat), poros lift potongan (SIANG),
 * lobi bercermin (LOBI), dalam lift (LIFT), kota malam (MALAM).
 *
 * Trik cermin: `SET.lobiCermin` punya lubang di dinding dan "ruang pantulan" di baliknya.
 * `pantul(orang)` menaruh salinan tokoh di balik bidang cermin (z dicerminkan, wajah/punggung
 * ditukar), dan `<KacaCermin cam>` memberi warna kaca kebiruan + kilau di atas lubangnya.
 */

const KATA = TIMING.words as Kata[];
export const LIFT_DURASI = Math.ceil((TIMING.total + 0.9) * 10) / 10;
export const LIFT_FRAMES = Math.round(LIFT_DURASI * FPS);
/** Detik awal kalimat ke-i. */
const M = (i: number) => KATA.find((w) => w.line === i)?.s ?? 0;

/* ------------------------------------------------------------------------------- pemeran */

const BRAM = PERAN.bos;
const LENA = PERAN.insinyur;
const DODI = PERAN.petugasGedung;
const RINA = PERAN.pegawaiWanita;
const ANTO = PERAN.pegawaiJas;
const SARI = PERAN.pegawaiWanita2;
/** Warga berkemeja biru, rambut ikal: kostum universal. */
const WARGA = orang({ baju: "#3E7A9A", kulit: 2, rambut: ["curly", "hitam"], kostum: { shoes: "#5A3A2A" } });

const lobi = { set: SET.lobi, cahaya: "LOBI" as const };
const lobiC = { set: SET.lobiCermin, cahaya: "LOBI" as const };
const kantorHangat = { set: SET.ruangBos, cahaya: "KANTOR" as const, ubah: { fillColor: "#FFE2C0", hemiGround: "#E8C8A0", lit: { lampu: 1 } } };

/* ------------------------------------------------------------------------------- lukisan */

const drawAngka = (n: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#16161C";
  c.fillRect(0, 0, W, H);
  c.fillStyle = "#FF5A3A";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `900 ${H * 0.72}px Arial Black, Arial, sans-serif`;
  c.fillText(String(n), W * 0.62, H * 0.55);
  c.beginPath();
  c.moveTo(W * 0.22, H * 0.75);
  c.lineTo(W * 0.34, H * 0.45);
  c.lineTo(W * 0.1, H * 0.45);
  c.closePath();
  c.fill();
};

/** Jarum jam dinding saja (latar transparan): ditempel di muka jam lobi. */
const drawJarum = (menit: number) => (c: CanvasRenderingContext2D, W: number) => {
  const r = W / 2;
  c.save();
  c.translate(r, r);
  c.strokeStyle = INK;
  c.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.lineWidth = i % 3 ? 6 : 12;
    c.beginPath();
    c.moveTo(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78);
    c.lineTo(Math.sin(a) * r * 0.9, -Math.cos(a) * r * 0.9);
    c.stroke();
  }
  const hand = (a: number, len: number, w: number, col: string) => {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Math.sin(a) * len, -Math.cos(a) * len);
    c.stroke();
  };
  hand(((menit % 60) / 60) * Math.PI * 2, r * 0.72, 12, INK);
  hand(((8 + menit / 60) / 12) * Math.PI * 2, r * 0.48, 18, INK);
  c.fillStyle = "#C8322A";
  c.beginPath();
  c.arc(0, 0, r * 0.07, 0, Math.PI * 2);
  c.fill();
  c.restore();
};

/** Kertas komplain ditempel di dinding: "LIFT RUSAK?!" tulisan tangan. */
const drawStiker = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.save();
  c.translate(W / 2, H / 2);
  c.rotate(-0.08);
  c.fillStyle = "#FFF3A0";
  c.fillRect(-W * 0.44, -H * 0.4, W * 0.88, H * 0.8);
  c.strokeStyle = INK;
  c.lineWidth = 5;
  c.strokeRect(-W * 0.44, -H * 0.4, W * 0.88, H * 0.8);
  c.fillStyle = "rgba(200,200,200,0.8)";
  c.fillRect(-W * 0.14, -H * 0.48, W * 0.28, H * 0.14);
  c.fillStyle = "#C8322A";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `900 ${H * 0.22}px "Comic Sans MS", Arial Black, sans-serif`;
  c.fillText("LIFT", 0, -H * 0.12);
  c.fillText("RUSAK?!", 0, H * 0.16);
  c.restore();
};

/** Tumpukan surat komplain setinggi `n` amplop. */
const drawSurat = (n: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  for (let i = 0; i < n; i++) {
    const y = H - 30 - i * 22;
    const dx = Math.sin(i * 2.7) * 18;
    c.save();
    c.translate(W / 2 + dx, y);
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
      c.fillStyle = "#D8322A";
      c.fillRect(W * 0.18, -12, 20, 12);
    }
    c.restore();
  }
};

/** Uap kopi: tiga ikal putih yang naik (fase `t`). */
const drawUap = (t: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.6 + i / 3) % 1;
    const x = W * (0.3 + i * 0.2) + Math.sin(u * 7 + i) * W * 0.1;
    const y = H * (1 - u);
    c.globalAlpha = Math.sin(u * Math.PI) * 0.8;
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

/** Jam (infografis). `melar` 1 = normal, >1 lonjong tinggi (waktu terasa lama). */
const drawJam = (menit: number, melar = 1, warna = "#FFFFFF") => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const r = Math.min(W, H / melar) * 0.42;
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(1, melar);
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fillStyle = warna;
  c.fill();
  c.lineWidth = 14 / melar;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 6 / melar;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.beginPath();
    c.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82);
    c.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
    c.stroke();
  }
  const hand = (a: number, len: number, w: number) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Math.sin(a) * len, -Math.cos(a) * len);
    c.lineWidth = w / melar;
    c.strokeStyle = INK;
    c.lineCap = "round";
    c.stroke();
  };
  hand(((menit % 60) / 60) * Math.PI * 2, r * 0.75, 10);
  hand(((8 + menit / 60) / 12) * Math.PI * 2, r * 0.5, 14);
  c.beginPath();
  c.arc(0, 0, r * 0.06, 0, Math.PI * 2);
  c.fillStyle = "#D8322A";
  c.fill();
  c.restore();
};

/** Kabin lift tampak depan (untuk potongan poros). */
const drawKabin = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#F2C230";
  c.fillRect(W * 0.04, H * 0.04, W * 0.92, H * 0.92);
  c.lineWidth = 10;
  c.strokeStyle = INK;
  c.strokeRect(W * 0.04, H * 0.04, W * 0.92, H * 0.92);
  c.fillStyle = "#C8CDD4";
  c.fillRect(W * 0.2, H * 0.14, W * 0.29, H * 0.78);
  c.fillRect(W * 0.51, H * 0.14, W * 0.29, H * 0.78);
  c.lineWidth = 6;
  c.strokeRect(W * 0.2, H * 0.14, W * 0.29, H * 0.78);
  c.strokeRect(W * 0.51, H * 0.14, W * 0.29, H * 0.78);
  c.fillStyle = "#16161C";
  c.fillRect(W * 0.38, H * 0.06, W * 0.24, H * 0.06);
};

/** Katrol beroda jari-jari (diputar lewat `roll`). */
const drawKatrol = (c: CanvasRenderingContext2D, W: number) => {
  const r = W / 2;
  c.save();
  c.translate(r, r);
  c.beginPath();
  c.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  c.fillStyle = "#3A3E46";
  c.fill();
  c.lineWidth = 10;
  c.strokeStyle = INK;
  c.stroke();
  c.strokeStyle = "#C8CDD4";
  c.lineWidth = 12;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  c.fillStyle = "#D8322A";
  c.fill();
  c.restore();
};

const drawGaris = (col: string) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = col;
  c.fillRect(W * 0.1, 0, W * 0.25, H);
  c.fillRect(W * 0.65, 0, W * 0.25, H);
};

const drawBandul = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#5A5E66";
  c.fillRect(W * 0.05, H * 0.05, W * 0.9, H * 0.9);
  c.lineWidth = 8;
  c.strokeStyle = INK;
  c.strokeRect(W * 0.05, H * 0.05, W * 0.9, H * 0.9);
  for (let i = 1; i < 5; i++) {
    c.beginPath();
    c.moveTo(W * 0.05, H * (0.05 + i * 0.18));
    c.lineTo(W * 0.95, H * (0.05 + i * 0.18));
    c.lineWidth = 4;
    c.stroke();
  }
};

const drawKilau = (c: CanvasRenderingContext2D, W: number, H: number) => sparkle(c, W / 2, H / 2, W * 0.45);

/* ------------------------------------------------------------------------------- kartu di set */

/** Angka penunjuk lantai, ditempel rata di panel lift (tidak menghadap kamera). */
const angkaLantai = (t: number, mulai: number, x: number): Kartu => {
  const n = Math.max(1, mulai - Math.floor(t / 1.6));
  return { at: [x, 2.82, -2.885], size: [0.58, 0.26], paint: drawAngka(n), key: `a${n}`, melayang: true, hadap: 0 };
};
/** Jarum jam dinding lobi. */
const jarum = (t: number): Kartu => ({ at: [0, 1.94, -2.89], size: [0.72, 0.72], paint: drawJarum(14 + t * 0.6), key: `j${Math.round(t * 2)}`, melayang: true, hadap: 0 });
const stiker: Kartu = { at: [-2.45, 1.25, -2.92], size: [0.5, 0.42], paint: drawStiker, key: "stiker", melayang: true, hadap: 0.0 };
const stiker2: Kartu = { at: [2.3, 1.45, -2.92], size: [0.42, 0.36], paint: drawStiker, key: "stiker", melayang: true, hadap: 0.0, roll: 0.15 };
const uap = (t: number, at: V3): Kartu => ({ at, size: [0.22, 0.4], paint: drawUap(t), key: `u${Math.floor(t * 15)}`, melayang: true });
const kartuLobi = (t: number, komplain = true): Kartu[] => [angkaLantai(t, 9, -1.25), angkaLantai(t + 0.8, 12, 1.25), jarum(t), uap(t, [2.95, 1.26, 4.4]), ...(komplain ? [stiker, stiker2] : [])];

/* ------------------------------------------------------------------------------- cermin */

/** Salinan tokoh di balik bidang cermin: z dicerminkan, punggung/wajah ditukar. */
const pantul = (o: OrangPlus): Orang => ({ ...o, at: [o.at[0], o.at[1], 2 * CERMIN.z - o.at[2]], pose: { ...o.pose, back: !o.pose.back }, melayang: true });

/** Kaca cermin: warna kebiruan + kilau di atas lubang cermin (sudut-sudutnya diproyeksikan dari kamera). */
const KacaCermin: React.FC<{ cam: Pose; t: number; tinggi?: number }> = ({ cam, t, tinggi = 1920 }) => {
  const { x, y0, y1, w, z } = CERMIN;
  const k = tinggi / 1920;
  const L = (q: V3) => {
    const s = layar(cam, q);
    return { x: 540 + (s.x - 540) * k, y: tinggi / 2 + (s.y - 960) * k };
  };
  const p = [L([x - w / 2, y1, z + 0.02]), L([x + w / 2, y1, z + 0.02]), L([x + w / 2, y0, z + 0.02]), L([x - w / 2, y0, z + 0.02])];
  const pts = p.map((q) => `${q.x},${q.y}`).join(" ");
  const kx = ((t * 0.25) % 1.6) - 0.3;
  const lerpP = (a: { x: number; y: number }, b: { x: number; y: number }, u: number) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
  const band = (u: number, lebar: number) => {
    const a = lerpP(p[0], p[1], u);
    const b = lerpP(p[0], p[1], u + lebar);
    const c2 = lerpP(p[3], p[2], u + lebar - 0.25);
    const d = lerpP(p[3], p[2], u - 0.25);
    return `${a.x},${a.y} ${b.x},${b.y} ${c2.x},${c2.y} ${d.x},${d.y}`;
  };
  return (
    <svg width={1080} height={tinggi} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <clipPath id="kaca">
          <polygon points={pts} />
        </clipPath>
      </defs>
      <polygon points={pts} fill="rgba(150,190,240,0.16)" />
      <g clipPath="url(#kaca)">
        <polygon points={band(kx, 0.14)} fill="rgba(255,255,255,0.22)" />
        <polygon points={band(kx + 0.3, 0.05)} fill="rgba(255,255,255,0.18)" />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------------- kerumunan */

type Warga = { look: Look; at: V3; seed: number; holds?: PolosPose["holds"] };

/** 13 orang menunggu: kurir, pembeli, pegawai jas, pelajar, petugas kebersihan, pensiunan... (kostum universal) */
const KERUMUN: readonly Warga[] = [
  { look: RINA, at: [-0.5, 0, -1.0], seed: 11 },
  { look: ANTO, at: [0.7, 0, -1.3], seed: 12, holds: "kopi" },
  { look: WARGA, at: [1.7, 0, -0.7], seed: 13 },
  { look: PERAN.kurir, at: [-1.6, 0, -0.5], seed: 14, holds: "paket" },
  { look: PERAN.pembeli, at: [0.15, 0, 0.3], seed: 15, holds: "belanjaan" },
  { look: PERAN.pelajar, at: [-2.4, 0, -1.6], seed: 16 },
  { look: SARI, at: [2.6, 0, -1.7], seed: 17, holds: "phone" },
  { look: PERAN.pensiunan, at: [-1.0, 0, 1.0], seed: 18 },
  { look: PERAN.petugasKebersihan, at: [-3.3, 0, 0.6], seed: 19, holds: "pel" },
  { look: figuran(21), at: [1.2, 0, 0.9], seed: 20 },
  { look: PERAN.pegawai, at: [-0.1, 0, -2.2], seed: 21 },
  { look: figuran(34), at: [2.2, 0, 0.4], seed: 22 },
  { look: figuran(47), at: [-2.1, 0, 1.7], seed: 23 },
];

/** Tiap orang punya cara kesal sendiri: ketuk kaki, lihat jam, silang tangan, menguap, menengadah, gelisah. */
const tunggu = (i: number, t2: number, holds?: PolosPose["holds"]): PolosPose => {
  const tap = Math.max(0, Math.sin(t2 * 9 + i * 1.7)) * 16;
  const k = i % 7;
  const ex = holds ? { holds } : {};
  if (k === 0) return pose(GAYA.minum, { eyes: "angry", mouth: "grimace", brow: -0.5 }, { handR: [320, 300], look: [0.4, 0.7], liftR: tap });
  if (k === 1) return pose(GAYA.santai, { eyes: "half", mouth: "frown", brow: -0.2 }, { look: [-0.3, -0.6], liftL: tap, ...ex });
  if (k === 2) return pose(GAYA.silang, { eyes: "squint", mouth: "wavy", brow: 0.4 }, { look: [0.3, -0.7], liftR: tap });
  if (k === 3) return pose(GAYA.pinggang, { eyes: "tired", mouth: "yawn", brow: 0.3 }, { look: [0, -0.5], ...ex });
  if (k === 4) return pose(GAYA.santai, { eyes: "dot", mouth: "frown", brow: 0.5, sweat: true }, { look: [0.5, -0.4], liftL: tap, ...ex });
  if (k === 5) return pose(GAYA.angkatBahu, { eyes: "half", mouth: "flat", brow: -0.4 }, { look: [-0.5, -0.2] });
  return pose(GAYA.santai, { eyes: "angry", mouth: "flat", brow: -0.6 }, { look: [0.2, 0.6], ...ex, liftR: tap });
};

const kerumun = (t2: number, n = KERUMUN.length, ubah?: (i: number, p: PolosPose) => PolosPose) =>
  KERUMUN.slice(0, n).map((o, i) => tokoh(o.look, o.at, t2, [[0, ubah ? ubah(i, tunggu(i, t2, o.holds)) : tunggu(i, t2, o.holds)]], { seed: o.seed }));

/* ------------------------------------------------------------------------------- 2D di atas */

const Redup: React.FC<{ a: number }> = ({ a }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(10,16,40,${a * 0.35}) 0%, rgba(6,10,26,${a}) 80%)` }} />;

const Pita: React.FC<{ teks: string; x: number; y: number; at: number; warna?: string; rot?: number }> = ({ teks, x, y, at, warna = KUNING, rot = -3 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = pop(f / FPS, at / FPS, 0.18);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, background: warna, border: `7px solid ${INK}`, borderRadius: 18, padding: "6px 22px 10px", fontFamily: font, fontWeight: 800, fontSize: 54, color: INK, whiteSpace: "nowrap", boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>{teks}</div>
  );
};

/* ------------------------------------------------------------------------------- shot */

// 0 Hook: lobi penuh orang kesal, angka lantai lambat, stiker "LIFT RUSAK?!".
const S0 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [2.6, 1.75, 5.8], [-0.3, 1.3, -1.4], 52], [2.0, [2.2, 1.65, 5.0], [-0.3, 1.35, -1.4], 50]);
  return { ...lobi, cam, tajam: 2.6, fokus: [0, 1, -0.6], orang: kerumun(t2), kartu: kartuLobi(t) };
});
const S0b = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [-0.6, 1.5, 3.6], [0.5, 1.0, -1.3], 46], [1.2, [-0.6, 1.48, 3.2], [0.5, 1.05, -1.3], 46]);
  const orang = kerumun(t2, 4, (i, p) => (i === 1 ? pose(p, { look: [0.6, 0.7], eyes: "angry", mouth: "grimace", sweat: true }) : p));
  return { ...lobi, cam, tajam: 1.2, fokus: [0.7, 1.3, -1.3], orang, kartu: kartuLobi(t) };
});

// 1 Katanya: lama banget! Close-up Rina lihat jam tangan lalu teriak kesal; stiker di belakang.
const S1 = adegan(({ t, t2 }) => {
  const at: V3 = [-0.5, 0, -1.0];
  const cam = kam(t, [0, [0.6, 1.45, 2.9], [-0.5, 0.95, -1.0], 46], [2.0, [0.45, 1.45, 2.5], [-0.5, 1.0, -1.0], 46]);
  const rina = tokoh(RINA, at, t2, [
    [0, pose(GAYA.minum, WAJAH.serius, { handR: [320, 300], look: [0.4, 0.7] })],
    [0.8, pose(GAYA.kaget, { eyes: "angry", mouth: "scream", brow: -0.5 }, { look: [0.3, -0.2] })],
  ], { seed: 11 });
  const latar = kerumun(t2).filter((_, i) => [5, 6, 10].includes(i));
  return { ...lobi, cam, orang: [rina, ...latar], kartu: kartuLobi(t) };
});

// 3 Surat komplain menumpuk; amplop berjatuhan; kopi mengepul.
const S3 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [1.6, 1.6, 2.6], [0, 1.15, -1.0], 46], [2.8, [1.3, 1.6, 2.0], [0, 1.2, -1.0], 44]);
  const n = Math.min(16, 4 + Math.floor(t * 5));
  const bram = tokoh(BRAM, [-0.55, 0, -1.6], t2, [
    [0, pose(GAYA.dagu, WAJAH.serius, { look: [0.6, 0.4] })],
    [1.2, pose(GAYA.kaget, { eyes: "wide", mouth: "wavy", brow: 0.5, sweat: true }, { look: [0.6, 0.2] })],
  ], { seed: 1 });
  const kartu: Kartu[] = [{ at: [0.45, 0.82, -0.85], size: [0.7, 1.2], paint: drawSurat(n), key: `s${n}` }, uap(t, [-0.75, 0.9, -0.7])];
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.9 + i * 0.33) % 1;
    kartu.push({ at: [0.2 + i * 0.35 + Math.sin(u * 8 + i) * 0.12, 2.4 - u * 1.6, -0.6 + i * 0.1], size: [0.3, 0.18], paint: drawSurat(1), key: "s1", roll: u * 4 + i, melayang: true });
  }
  return { ...kantorHangat, cam, orang: [bram], kartu };
});

// Potongan poros: kabin naik-turun, kabel dan bandul bergerak, katrol berputar.
const POROS_F = 3.4;
const porosKartu = (t: number, cepat = 1): Kartu[] => {
  const y = POROS_F * (0.15 + 0.85 * (0.5 - 0.5 * Math.cos(t * 0.9 * cepat)));
  const top = 4 * POROS_F - 0.55;
  const atasKabin = y + 2.5;
  const yb = 2 * POROS_F + 2.2 - (y - POROS_F) * 1.0;
  return [
    { at: [-0.05, atasKabin, -0.35], size: [0.22, Math.max(0.1, top - atasKabin)], paint: drawGaris("#1E1E24"), key: "kabel", melayang: true, hadap: 0 },
    { at: [0, y, -0.3], size: [1.8, 2.5], paint: drawKabin, key: "kabin", melayang: true, hadap: 0 },
    { at: [0.82, yb + 1.6, -0.55], size: [0.12, Math.max(0.1, top - yb - 1.6)], paint: drawGaris("#1E1E24"), key: "kabel2", melayang: true, hadap: 0 },
    { at: [0.82, yb, -0.55], size: [0.4, 1.6], paint: drawBandul, key: "bandul", melayang: true, hadap: 0 },
    { at: [0.35, top - 0.55, -0.2], size: [1.1, 1.1], paint: drawKatrol, key: "katrol", melayang: true, hadap: 0, roll: -t * 2.2 * cepat * Math.sin(t * 0.9 * cepat) },
  ];
};

// 4 Insinyur di potongan poros: kabin bergerak, label tambah lift / mesin baru.
const S4 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [2.2, 5.1, 6.0], [-0.9, 4.8, 0], 50], [3.6, [1.7, 4.9, 5.0], [-1.1, 4.7, 0], 48]);
  const lena = tokoh(LENA, [-2.2, POROS_F, 0.9], t2, [
    [0, pose(GAYA.tunjukSamping, WAJAH.yakin, { look: [0.8, 0] })],
    [1.8, pose(GAYA.tunjukAtas, WAJAH.bicara, { look: [0.5, -0.8] })],
  ], { seed: 3 });
  return {
    set: SET.porosLift,
    cahaya: "SIANG",
    cam,
    orang: [lena],
    kartu: porosKartu(t),
    atas: (
      <>
        <Pita teks="+1 LIFT BARU?" x={720} y={470} at={Math.round(0.7 * FPS)} />
        <Pita teks="MESIN LEBIH CEPAT?" x={470} y={330} at={Math.round(2.0 * FPS)} warna="#FFFFFF" rot={3} />
      </>
    ),
  };
});

// 5 Bongkar gedung: retakan merah, getar; lalu Pak Bram kaget.
const S5 = adegan(({ t }) => {
  const cam = kam(t, [0, [2.6, 4.9, 7.0], [-0.6, 5.0, 0], 48], [2.0, [2.2, 6.0, 12.5], [0, 6.5, 0], 50]);
  const getar = t > 0.4 ? Math.sin(t * 60) * 7 * Math.max(0, 1 - (t - 0.4) / 1.2) : 0;
  const u = keluar((t - 0.3) / 0.5);
  return {
    set: SET.porosLift,
    cahaya: "SIANG",
    cam,
    orang: [tokoh(LENA, [-2.2, POROS_F, 0.9], t, [[0, pose(GAYA.kaget, WAJAH.kaget, { look: [0.6, -0.3] })]], { seed: 3 })],
    kartu: porosKartu(t + 4, 0.4),
    atas: (
      <AbsoluteFill style={{ transform: `translateX(${getar}px)` }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {[0, 1, 2, 3].map((i) => (
            <polyline key={i} points={`${280 + i * 170},${420 + i * 90} ${320 + i * 170},${520 + i * 90} ${270 + i * 170},${640 + i * 90} ${330 + i * 170},${780 + i * 90}`} fill="none" stroke="#E2352C" strokeWidth={16} strokeDasharray={`${u * 440} 999`} strokeLinecap="round" />
          ))}
        </svg>
        <Pita teks="BONGKAR GEDUNG" x={540} y={1020} at={Math.round(0.5 * FPS)} warna="#E2352C" />
      </AbsoluteFill>
    ),
  };
});
const S5b = adegan(({ t, t2 }) => {
  const at: V3 = [-0.55, 0, -1.6];
  const cam = kam(t, [0, [0.6, 1.6, 1.0], [-0.55, 1.45, -1.6], 40], [1.6, [0.45, 1.6, 0.6], [-0.55, 1.5, -1.6], 36]);
  const bram = tokoh(BRAM, at, t2, [
    [0, pose(GAYA.kaget, WAJAH.kaget, { sweat: true, look: [0.4, 0] }), "pantul", 0.15],
    [0.9, pose(GAYA.garuk, { eyes: "wide", mouth: "wavy", brow: 0.6, sweat: true }, { look: [0.3, -0.3] })],
  ], { seed: 1 });
  return { ...kantorHangat, cam, orang: [bram], kartu: [{ at: [0.45, 0.82, -0.85], size: [0.7, 1.2], paint: drawSurat(16), key: "s16" }, uap(t, [-0.75, 0.9, -0.7])] };
});

const S7b = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [3.5, 1.7, 5.4], [-0.4, 1.0, -1.0], 48], [2.0, [3.3, 1.65, 4.8], [-0.6, 1.05, -1.0], 48]);
  return { ...lobi, cam, tajam: 2.2, fokus: [0.7, 1, -0.8], orang: kerumun(t2), kartu: kartuLobi(t) };
});

// 9 Usul aneh: cermin. Dodi di ruang Pak Bram, Pak Bram bingung "?".
const S9 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [2.0, 1.5, 4.6], [-0.1, 1.0, -0.8], 48], [2.6, [1.8, 1.5, 4.2], [-0.1, 1.05, -0.8], 48]);
  const dodi = tokoh(DODI, [0.75, 0, 0.3], t2, [
    [0, pose(GAYA.tunjukAtas, WAJAH.yakin, { look: [-0.6, -0.3] })],
    [1.2, pose(GAYA.pamer, WAJAH.senang, { look: [-0.6, 0] })],
  ], { seed: 4, flip: true });
  const bram = tokoh(BRAM, [-0.55, 0, -1.6], t2, [[0, pose(GAYA.garuk, WAJAH.bingung, { look: [0.6, 0] })]], { seed: 1 });
  const h = bram.kepala(cam);
  return { ...kantorHangat, cam, orang: [bram, dodi], kartu: [{ at: [0.45, 0.82, -0.85], size: [0.7, 1.2], paint: drawSurat(16), key: "s16" }, uap(t, [-0.75, 0.9, -0.7])], atas: <Tanda x={h.x} y={h.y - 10} at={Math.round(0.8 * FPS)} /> };
});

/* Orang di depan cermin + pantulannya. */
const diCermin = (t2: number) => {
  const rina = tokoh(RINA, [2.95, 0, -1.9], t2, [[0, pose(GAYA.garuk, WAJAH.senyum, { handR: [310 + Math.sin(t2 * 10) * 26, 120], look: [0, -0.3], back: true })]], { seed: 11 });
  const anto = tokoh(ANTO, [3.65, 0, -1.55], t2, [[0, pose(GAYA.pegangDepan, WAJAH.smug, { handL: [238, 372 + Math.sin(t2 * 8) * 8], handR: [278, 362], back: true })]], { seed: 12 });
  return [rina, anto];
};

// 14 Komplain hampir hilang: tumpukan surat menyusut ke satu, Pak Bram lega.
const S14 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [1.4, 1.6, 2.4], [-0.2, 1.15, -1.0], 44], [2.0, [1.2, 1.55, 2.0], [-0.2, 1.2, -1.0], 42]);
  const n = Math.max(1, 16 - Math.floor(t * 16));
  const bram = tokoh(BRAM, [-0.55, 0, -1.6], t2, [
    [0, pose(GAYA.dagu, WAJAH.kagum, { look: [0.6, 0.4] })],
    [0.8, pose(GAYA.angkatDua, WAJAH.tertawa)],
  ], { seed: 1 });
  return { ...kantorHangat, cam, orang: [bram], kartu: [{ at: [0.45, 0.82, -0.85], size: [0.7, 1.2], paint: drawSurat(n), key: `s${n}` }, uap(t, [-0.75, 0.9, -0.7])] };
});

// 15 Rehook: Dodi smug di depan cermin (pantulannya ikut), judul "BUKAN LAMANYA".
const S15 = adegan(({ t, t2 }) => {
  const at: V3 = [2.3, 0, -0.9];
  const cam = kam(t, [0, [0.9, 1.5, 3.8], [2.3, 0.95, -0.9], 46], [2.6, [1.0, 1.5, 3.3], [2.3, 1.0, -0.9], 46]);
  const dodi = tokoh(DODI, at, t2, [
    [0, pose(GAYA.tunjukKamera, WAJAH.smug, { look: [-0.3, 0] })],
    [1.3, pose(GAYA.ketuk, { eyes: "smug", mouth: "grin", brow: -0.3 }, { handR: [338, 150], look: [-0.3, 0] })],
  ], { seed: 4 });
  return { ...lobiC, cam, orang: [dodi], kartu: kartuLobi(t, false), atas: <Judul baris={["BUKAN", "LAMANYA"]} y={330} size={104} skala={pop(t, 0.8, 0.2)} /> };
});

// 16 Alasan: menunggu tanpa kegiatan terasa lebih lama — jam melar vs jam normal.
const S16 = adegan(({ t }) => {
  const cam = kam(t, [0, [0.4, 1.6, 5], [0, 1.6, -2], 46], [4, [0.0, 1.6, 4.4], [0, 1.6, -2], 46]);
  const melar = 1 + 0.75 * halus((t - 0.6) / 1.2) + Math.sin(t * 6) * 0.04;
  const menit = 4 * Math.min(1, t / 3);
  return {
    ...lobiC,
    cam,
    tajam: 0.3,
    orang: [],
    kartu: kartuLobi(t, false),
    atas: (
      <>
        <Redup a={0.55} />
        <Flat x={300} y={760} w={420} h={640} draw={drawJam(menit, melar, "#F2E6E0")} k={`m${Math.round(melar * 40)}-${Math.round(menit * 10)}`} />
        <Flat x={780} y={760} w={420} h={640} draw={drawJam(menit, 1, "#E6F6EA")} k={`n-${Math.round(menit * 10)}`} />
        <Pita teks="BOSAN" x={300} y={360} at={Math.round(0.3 * FPS)} warna="#E2352C" />
        <Pita teks="SIBUK NGACA" x={780} y={360} at={Math.round(1.3 * FPS)} />
      </>
    ),
  };
});

// 17 Kota malam: gedung-gedung bercahaya, kamera naik.
const S17 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [1.8, 1.2, 9.5], [0, 3.5, -6], 60], [2.6, [1.2, 1.6, 8.2], [0, 9, -6], 60]);
  const lalu = [
    tokoh(ANTO, [lerp(-3.5, -1.2, t / 2.6), 0, -1.4], t2, [[0, pose(jalan(t2, 1.8), WAJAH.senyum, { look: [0.6, 0] })]], { seed: 12 }),
    tokoh(PERAN.kurir, [lerp(3.2, 1.6, t / 2.6), 0, -0.4], t2, [[0, pose(jalan(t2, 2), WAJAH.netral, { look: [-0.6, 0], holds: "paket" })]], { seed: 14, flip: true }),
  ];
  return { set: SET.kota, cahaya: "MALAM", ubah: { pointAt: [2.6, 4.2, 1.2], lit: JENDELA_KOTA }, cam, orang: lalu };
});

// 18 Penutup loop: dalam lift, ngaca, lalu menoleh ke kamera.
const S18 = adegan(({ t, t2 }) => {
  const at: V3 = [0.05, 0, -0.35];
  const cam = kam(t, [0, [0.3, 1.45, 1.5], [0.0, 1.0, -0.6], 74], [3.4, [0.2, 1.48, 1.3], [0.0, 1.05, -0.6], 68]);
  const anto = tokoh(ANTO, at, t2, [
    [0, pose(GAYA.pegangDepan, WAJAH.senyum, { back: true, handL: [238, 372], handR: [278, 362] })],
    [1.4, pose(GAYA.santai, WAJAH.kaget, { look: [0, 0] }), "pantul", 0.2],
    [2.4, pose(GAYA.tunjukKamera, WAJAH.smug, { look: [0, 0] })],
  ], { seed: 12 });
  const h = anto.kepala(cam);
  return { set: SET.dalamLift, cahaya: "LIFT", cam, orang: [anto], atas: <Tanda x={h.x} y={h.y - 20} at={Math.round(1.45 * FPS)} char="!" size={190} sampai={Math.round(2.4 * FPS)} /> };
});

/* ------------------------------------------------------------------------------- revisi panel */

/** Orang ngaca dilihat serong dari depan: orang (punggung) dan pantulannya (wajah) sama-sama jelas. */
const serong = (look: Look, keys: (t2: number) => PolosPose, seed: number, x = 3.4) =>
  adegan(({ t, t2 }) => {
    const cam = kam(t, [0, [2.15, 1.6, 3.8], [3.1, 1.2, -3], 40], [1.8, [2.2, 1.58, 3.1], [3.12, 1.22, -3], 38]);
    const p = tokoh(look, [x, 0, -1.6], t2, [[0, { ...keys(t2), back: true }]], { seed });
    return { ...lobiC, cam, tajam: 2.6, fokus: [3.3, 1.4, -3], orang: [p, pantul(p)], kartu: kartuLobi(t, false), atas: <KacaCermin cam={cam} t={t} /> };
  });

// H0 Hook: pria ngaca di depan cermin lobi, merapikan rambut, kamera dorong.
const H0 = serong(ANTO, (t2) => pose(GAYA.garuk, WAJAH.smug, { handR: [300 + Math.sin(t2 * 11) * 28, 118], look: [0, -0.3], headTilt: -0.12 }), 12);

// H1 Konon gara-gara satu petugas gedung: Dodi mengedip smug, pel di tangan.
const H1 = adegan(({ t, t2 }) => {
  const at: V3 = [1.8, 0, 0.4];
  const cam = kam(t, [0, [0.6, 1.4, 4.2], [1.8, 0.95, 0.4], 44], [2.2, [0.8, 1.4, 3.6], [1.8, 1.0, 0.4], 44]);
  const dodi = tokoh(DODI, at, t2, [
    [0, pose(GAYA.santai, WAJAH.smug, { look: [-0.3, 0], holds: "pel" })],
    [0.9, pose(GAYA.jempol, { eyes: "smug", mouth: "grin", brow: -0.3 }, { look: [-0.4, 0] })],
  ], { seed: 4 });
  return { ...lobiC, cam, orang: [dodi], kartu: kartuLobi(t, false) };
});

// 8 Bengong menatap pintu: tiga wajah berbeda, potongan cepat.
const bengong = (i: number, wajah: Partial<PolosPose>) =>
  adegan(({ t, t2 }) => {
    const o = KERUMUN[i];
    const cam = kam(t, [0, [o.at[0] + 0.3, 1.4, o.at[2] + 3.2], [o.at[0], 0.95, o.at[2]], 44], [0.8, [o.at[0] + 0.25, 1.4, o.at[2] + 2.9], [o.at[0], 0.98, o.at[2]], 44]);
    const p = tokoh(o.look, o.at, t2, [[0, pose(GAYA.santai, { look: [0, -0.5], ...wajah }, o.holds ? { holds: o.holds } : {})]], { seed: o.seed });
    return { ...lobi, cam, orang: [p] };
  });
const S8a = bengong(7, { eyes: "half", mouth: "flat", brow: 0.2 });
const S8b = bengong(5, { eyes: "tired", mouth: "wavy", brow: 0.3 });
const S8c = bengong(3, { eyes: "half", mouth: "yawn", brow: 0.4 });

/** Cermin yang sedang diangkat (kartu datar). */
const drawCerminBaru = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#C8A050";
  c.fillRect(0, 0, W, H);
  c.strokeStyle = INK;
  c.lineWidth = 10;
  c.strokeRect(5, 5, W - 10, H - 10);
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#9AB6CC");
  g.addColorStop(0.5, "#6E8AA2");
  g.addColorStop(1, "#AEC6D8");
  c.fillStyle = g;
  c.fillRect(W * 0.1, H * 0.06, W * 0.8, H * 0.88);
  c.fillStyle = "rgba(255,255,255,0.45)";
  c.beginPath();
  c.moveTo(W * 0.2, H * 0.94);
  c.lineTo(W * 0.34, H * 0.94);
  c.lineTo(W * 0.78, H * 0.06);
  c.lineTo(W * 0.64, H * 0.06);
  c.closePath();
  c.fill();
};

// 10 Besoknya cermin dipasang: dua petugas mengangkat cermin ke dinding, lalu kilau.
const S10a = adegan(({ t, t2 }) => {
  const u = halus(t / 1.0);
  const x = lerp(1.7, 3.2, u);
  const z = lerp(-1.2, -2.86, halus((t - 0.7) / 0.5));
  const cam = kam(t, [0, [0.6, 1.6, 2.6], [2.6, 1.3, -2.2], 48], [1.9, [0.9, 1.6, 2.1], [2.9, 1.35, -2.2], 46]);
  const angkat = pose(GAYA.angkatDua, WAJAH.yakin, { handL: [170, 250], handR: [342, 250] });
  const a = tokoh(DODI, [x - 0.85, 0, z + 0.5], t2, [[0, pose(angkat, { look: [0.6, -0.2] })]], { seed: 4, ubah: (p) => (t < 1 ? { ...p, ...jalan(t2, 2.2), handL: p.handL, handR: p.handR } : p) });
  const b = tokoh(PERAN.petugasKebersihan, [x + 0.85, 0, z + 0.5], t2, [[0, pose(angkat, { look: [-0.6, -0.2], eyes: "happy", mouth: "teeth" })]], { seed: 19, flip: true });
  const s = pop(t, 1.25, 0.2);
  const kartu: Kartu[] = [{ at: [x, 0.3, z], size: [1.16, 2.3], paint: drawCerminBaru, key: "cb", melayang: true, hadap: 0 }];
  if (s > 0) kartu.push({ at: [x + 0.45, 2.1, z + 0.05], size: [0.55 * s, 0.55 * s], paint: drawKilau, key: "k", roll: t * 2, melayang: true });
  return { ...lobi, cam, orang: [a, b], kartu: [...kartuLobi(t, false), ...kartu] };
});

// 11 Orang-orang mulai ngaca: serong dari depan, orang + pantulan jelas.
const S11s = serong(RINA, (t2) => pose(GAYA.garuk, WAJAH.senyum, { handR: [300 + Math.sin(t2 * 10) * 30, 120], handL: [200, 140], look: [0, -0.4], headTilt: -0.15 }), 11);
const S11t = serong(ANTO, (t2) => pose(GAYA.pegangDepan, { eyes: "dot", mouth: "grimace", brow: -0.2 }, { handL: [238, 372 + Math.sin(t2 * 8) * 8], handR: [278, 362], look: [0, 0.4], headDy: 6 }), 12);
// 12 Ada yang malah pengin lift lebih lama: Sari bergaya.
const S12s = serong(SARI, (t2) => pose(t2 % 1.2 < 0.6 ? GAYA.pamer : GAYA.jempol, WAJAH.tertawa, { look: [0, 0], squash: 0.05 }), 17);

/** Penghitung waktu tunggu identik (00:00 -> 00:45) di bawah jam. */
const Hitung: React.FC<{ x: number; t: number; warna: string }> = ({ x, t, warna }) => {
  const d = Math.min(45, Math.floor(t * 28));
  return (
    <div style={{ position: "absolute", left: x - 170, top: 930, width: 340, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 84, color: warna, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{`00:${String(d).padStart(2, "0")}`}</div>
  );
};

// 13 Dua jam berjalan bersamaan: waktunya sama persis.
const S13b = adegan(({ t }) => {
  const cam = kam(t, [0, [0.4, 1.6, 5], [0, 1.6, -2], 46], [2, [0.2, 1.6, 4.6], [0, 1.6, -2], 46]);
  const menit = Math.min(45, t * 28) / 60;
  const label = (x: number, teks: string, warna: string) => (
    <div style={{ position: "absolute", left: x - 210, top: 380, width: 420, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 54, color: warna, WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{teks}</div>
  );
  return {
    ...lobiC,
    cam,
    tajam: 0.3,
    orang: [],
    kartu: kartuLobi(t, false),
    atas: (
      <>
        <Redup a={0.6} />
        {label(300, "TANPA CERMIN", "#FFFFFF")}
        {label(780, "PAKAI CERMIN", KUNING)}
        <Flat x={300} y={680} w={380} h={380} draw={drawJam(menit * 60)} k={`j1-${Math.round(menit * 600)}`} />
        <Flat x={780} y={680} w={380} h={380} draw={drawJam(menit * 60)} k={`j2-${Math.round(menit * 600)}`} />
        <Hitung x={300} t={t} warna="#FFFFFF" />
        <Hitung x={780} t={t} warna={KUNING} />
        <Pita teks="SAMA: 45 DETIK" x={540} y={1120} at={Math.round(1.65 * FPS)} warna="#3BD07A" rot={-2} />
      </>
    ),
  };
});

/* ------------------------------------------------------------------------------- pembuka cepat */

/** Aksi kecil di latar lobi: petugas kebersihan mengepel, orang lewat di belakang kerumunan. */
const latar = (t: number, t2: number, seed = 0) => {
  const pel = tokoh(PERAN.petugasKebersihan, [-3.3, 0, 1.4], t2, [[0, pose(GAYA.santai, WAJAH.netral, { holds: "pel", look: [0.3, 0.6] })]], {
    seed: 19,
    ubah: (p) => ({ ...p, handR: [p.handR[0] + Math.sin(t2 * 7) * 26, p.handR[1]], lean: 0.08 + Math.sin(t2 * 7) * 0.04 }),
  });
  const x = -4 + (((t + seed) * 1.4) % 8);
  const lewat = tokoh(figuran(60 + seed), [x, 0, -2.35], t2, [[0, pose(jalan(t2, 2), WAJAH.netral, { look: [0.7, 0], holds: "phone" })]], { seed: 61 });
  return [pel, lewat];
};

/** Dodi berlari menggotong cermin raksasa. */
const lari = (t2: number) => pose(jalan(t2, 3.6), WAJAH.yakin, { handL: [150, 250], handR: [362, 250], lean: 0.16, mouth: "teeth" });
const cerminDibawa = (at: V3, t: number): Kartu[] => [
  { at: [at[0], 0.45, at[2] - 0.18], size: [1.0, 2.0], paint: drawCerminBaru, key: "cb", melayang: true },
  { at: [at[0] + 0.3, 1.9, at[2] - 0.1], size: [0.4, 0.4], paint: drawKilau, key: "k", roll: t * 3, melayang: true },
];
const marah = (t2: number) => kerumun(t2, 10, (i, p) => (i % 3 === 0 ? pose(p, { mouth: "scream", eyes: "angry", brow: -0.6 }) : p));

// O1 Frame 0: crane turun ke lobi yang marah, Dodi menerobos dari kanan dengan cermin.
const O1 = adegan(({ t, t2 }) => {
  const at: V3 = [lerp(4.0, 2.4, t / 1.1), 0, 1.0];
  const cam = kam(t, [0, [0.4, 3.5, 6.6], [1.4, 0.8, 0], 54], [1.1, [1.0, 2.1, 5.4], [1.8, 1.0, 0], 50]);
  const dodi = tokoh(DODI, at, t2, [[0, lari(t2)]], { seed: 4, flip: true });
  const orang = marah(t2).map((o, i) => (i < 4 ? { ...o, pose: { ...o.pose, look: [0.8, 0] as [number, number], eyes: "wide" as const } } : o));
  return { ...lobi, cam, orang: [...orang, dodi, ...latar(t, t2)], kartu: [...kartuLobi(t), ...cerminDibawa(at, t)] };
});

// O2 Sudut rendah: Dodi lari ke arah kamera, satu orang hampir tertabrak dan terjengkang.
const O2 = adegan(({ t, t2 }) => {
  const at: V3 = [lerp(2.6, 1.7, t / 1.1), 0, lerp(0.2, 1.3, t / 1.1)];
  const cam = kam(t, [0, [0.6, 0.35, 3.4], [2.2, 1.1, -0.2], 58], [1.1, [0.2, 0.5, 3.0], [1.8, 1.2, 0.2], 56]);
  const dodi = tokoh(DODI, at, t2, [[0, lari(t2)]], { seed: 4, flip: true });
  const anto = tokoh(ANTO, [0.9, 0, 0.7], t2, [
    [0, pose(GAYA.santai, WAJAH.serius, { look: [0.6, 0], holds: "kopi" })],
    [0.35, pose(GAYA.kaget, WAJAH.kaget, { lean: -0.22, look: [0.7, 0], liftR: 26, hairUp: 0.5 }), "pantul", 0.12],
  ], { seed: 12 });
  return { ...lobi, cam, orang: [anto, dodi, ...marah(t2).slice(4)], kartu: [...kartuLobi(t), ...cerminDibawa(at, t)] };
});

// O3 Sapuan samping mengikuti Dodi ke dinding, orang-orang menoleh.
const O3 = adegan(({ t, t2 }) => {
  const at: V3 = [lerp(2.0, 3.1, t / 1.0), 0, lerp(-0.6, -2.0, t / 1.0)];
  const cam = kam(t, [0, [-0.4, 1.5, 2.8], [1.8, 1.1, -1.2], 50], [1.0, [1.2, 1.6, 2.2], [3.0, 1.2, -2.2], 48]);
  const dodi = tokoh(DODI, at, t2, [[0, lari(t2)]], { seed: 4, flip: true });
  const orang = kerumun(t2, 8, (i, p) => pose(p, { look: [0.8, -0.1], eyes: i % 2 ? "wide" : "dot", mouth: i % 2 ? "o" : "wavy" }));
  return { ...lobi, cam, orang: [...orang, dodi], kartu: [...kartuLobi(t), ...cerminDibawa(at, t)] };
});

// O4 Cermin menempel di dinding: kilau besar, Dodi mundur jempol.
const O4 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [1.4, 1.7, 3.8], [3.0, 1.3, -2.8], 46], [1.0, [2.1, 1.55, 2.2], [3.1, 1.3, -2.9], 44]);
  const dodi = tokoh(DODI, [2.4, 0, -1.2], t2, [[0, pose(GAYA.jempol, WAJAH.senang, { look: [0.5, 0] })]], { seed: 4 });
  const s = pop(t, 0.1, 0.2);
  return {
    ...lobiC,
    cam,
    orang: [dodi, pantul(dodi), ...kerumun(t2, 6, (i, p) => pose(p, { look: [0.8, 0], eyes: "wide", mouth: "o" }))],
    kartu: [...kartuLobi(t, false), { at: [CERMIN.x + 0.35, 2.0, -2.85], size: [0.7 * s, 0.7 * s], paint: drawKilau, key: "k", roll: t * 2, melayang: true }],
    atas: <KacaCermin cam={cam} t={t} />,
  };
});

// O5 "Anehnya, komplainnya hilang": orang-orang tersenyum ngaca, crane mundur.
const O5 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [2.0, 1.6, 2.2], [3.0, 1.25, -2.8], 46], [1.3, [0.8, 2.3, 4.4], [2.4, 1.0, -2.2], 50]);
  const ngaca = diCermin(t2);
  const orang = kerumun(t2, 9, (i, p) => pose(p, { look: [0.8, -0.1], eyes: i % 2 ? "happy" : "dot", mouth: i % 2 ? "teeth" : "smile", brow: 0, liftL: 0, liftR: 0 }));
  return { ...lobiC, cam, orang: [...ngaca, ...ngaca.map(pantul), ...orang.slice(2)], kartu: kartuLobi(t, false), atas: <KacaCermin cam={cam} t={t} /> };
});

// K1 "Kenapa hampir semua lift ada cermin?": kota siang, kamera naik menyusuri menara.
const K1 = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [2.6, 1.0, 10.5], [0, 2.5, -6], 56], [1.8, [1.4, 2.2, 8.4], [0, 12, -8], 60]);
  const lalu = [
    tokoh(ANTO, [lerp(-3.2, -1.4, t / 1.8), 0, -1.2], t2, [[0, pose(jalan(t2, 1.8), WAJAH.senyum, { look: [0.6, 0], holds: "kopi" })]], { seed: 12 }),
    tokoh(PERAN.pembeli, [lerp(3.0, 1.8, t / 1.8), 0, -0.2], t2, [[0, pose(jalan(t2, 1.6), WAJAH.netral, { look: [-0.6, 0], holds: "belanjaan" })]], { seed: 15, flip: true }),
  ];
  return { set: SET.kota, cahaya: "SIANG", cam, orang: lalu };
});

// KAKI Sudut lantai: kaki-kaki mengetuk tidak sabar.
const KAKI = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [3.1, 0.34, 0.6], [0, 0.32, -0.9], 50], [1.2, [2.8, 0.36, 0.2], [-0.2, 0.34, -1.0], 48]);
  return { ...lobi, cam, orang: kerumun(t2), kartu: kartuLobi(t) };
});

// IND Makro angka lantai: kamera naik ke panel, angka turun lambat.
const IND = adegan(({ t, t2 }) => {
  const cam = kam(t, [0, [0.6, 1.8, 0.2], [1.25, 2.5, -2.9], 44], [1.6, [1.1, 2.6, -1.2], [1.25, 2.95, -2.9], 32]);
  return { ...lobi, cam, orang: kerumun(t2, 6, (i, p) => pose(p, { back: true })), kartu: [angkaLantai(t * 2.5, 12, 1.25), angkaLantai(t, 9, -1.25), jarum(t), stiker, stiker2] };
});

/* ------------------------------------------------------------------------------- rangkai */

/** Gambar berganti tiap frasa (±1,2-2,5 dtk). Detik = awal kalimat VO (M) + geser di dalam kalimat. */
const SHOTS: Shot[] = [
  { id: "O1", mulai: 0, C: O1, punch: false },
  { id: "O2", mulai: 1.1, C: O2, punch: false },
  { id: "O3", mulai: 2.2, C: O3, punch: false },
  { id: "O4", mulai: 3.2, C: O4, punch: false },
  { id: "O5", mulai: M(1), C: O5, punch: false },
  { id: "H0", mulai: M(1) + 1.3, C: H0, punch: false },
  { id: "K1", mulai: M(2), C: K1, punch: false },
  { id: "S0", mulai: M(3), C: S0, punch: false },
  { id: "S0b", mulai: M(3) + 1.7, C: S0b, punch: false },
  { id: "KAKI", mulai: M(4), C: KAKI, punch: false },
  { id: "S1", mulai: M(4) + 1.2, C: S1, punch: false },
  { id: "IND", mulai: M(4) + 2.3, C: IND, punch: false },
  { id: "S3", mulai: M(5), C: S3, punch: false },
  { id: "S4", mulai: M(6), C: S4, punch: false },
  { id: "S5", mulai: M(7), C: S5, punch: false },
  { id: "S5b", mulai: M(7) + 1.4, C: S5b, punch: false },
  { id: "H1", mulai: M(8), C: H1, punch: false },
  { id: "S7b", mulai: M(8) + 1.4, C: S7b, punch: false },
  { id: "S8a", mulai: M(9), C: S8a, punch: false },
  { id: "S8b", mulai: M(9) + 1.3, C: S8b, punch: false },
  { id: "S8c", mulai: M(9) + 2.6, C: S8c, punch: false },
  { id: "S9", mulai: M(10), C: S9, punch: false },
  { id: "S10a", mulai: M(10) + 1.0, C: S10a, punch: false },
  { id: "S11s", mulai: M(11), C: S11s, punch: false },
  { id: "S11t", mulai: M(11) + 2.0, C: S11t, punch: false },
  { id: "S12s", mulai: M(12), C: S12s, punch: false },
  { id: "S13b", mulai: M(13), C: S13b, punch: false },
  { id: "S14", mulai: M(14), C: S14, punch: false },
  { id: "S15", mulai: M(15), C: S15, punch: false },
  { id: "S16", mulai: M(16), C: S16, punch: false },
  { id: "S17", mulai: M(17), C: S17, punch: false },
  { id: "S18", mulai: M(18), C: S18, punch: false },
];

export const LiftCermin: React.FC = () => (
  <Film shots={SHOTS} durasi={LIFT_DURASI} kata={KATA}>
    <Caption kata={KATA} />
    <Label />
  </Film>
);

/** Pantulan + kaca untuk dipakai sampul. */
export { diCermin, KacaCermin, kartuLobi, pantul };
