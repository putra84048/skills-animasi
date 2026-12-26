import { acak } from "./gerak";
import { BAJU, KULIT, RAMBUT } from "./gaya";
import type { Look, PolosPose } from "./tokoh/Polos";
import { STAND } from "./tokoh/Polos";

/**
 * POSE & WAJAH siap pakai untuk tokoh Polos.
 *
 * Kanvas tokoh 512 x 640: lantai y 620, pinggul (256, 468), bahu ~y 335, kepala tengah ~(256, 200),
 * mulut ~(256, 250). handL = tangan di kiri kanvas (di belakang badan), handR = kanan kanvas
 * (di depan badan, memegang `holds`). Tangan di atas kepala: y 110-170.
 *
 * Pakai: `pose(GAYA.jempol, WAJAH.senang)` -> PolosPose. Pose baru = salin satu baris GAYA dan
 * ubah angka tangan/kaki. Gabung dua pose: `mixPose(a, b, 0.5)`.
 */

type Bagian = Partial<PolosPose>;

const BASE: PolosPose = { ...STAND, footL: 222, footR: 290, handL: [176, 452], handR: [336, 452] };

/** Pose dari bagian-bagian (gaya badan, wajah, tambahan), berurutan; yang belakang menang. */
export const pose = (...parts: Bagian[]): PolosPose => Object.assign({}, BASE, ...parts) as PolosPose;

/** Wajah sesuai momen. Tidak ada wajah murung/sedih: netral, senang, smug, kaget, kagum. */
export const WAJAH = {
  netral: { eyes: "dot", mouth: "flat", brow: 0 },
  senyum: { eyes: "dot", mouth: "smile", brow: -0.05 },
  senang: { eyes: "happy", mouth: "teeth", brow: -0.1 },
  tertawa: { eyes: "happy", mouth: "teeth", brow: 0.1, browUp: 6 },
  smug: { eyes: "smug", mouth: "smirk", brow: -0.25 },
  yakin: { eyes: "dot", mouth: "grin", brow: -0.2 },
  kaget: { eyes: "wide", mouth: "scream", brow: 0.35, browUp: 10 },
  kagum: { eyes: "wide", mouth: "o", brow: 0.15, browUp: 8 },
  bingung: { eyes: "dot", mouth: "wavy", brow: 0.5, browUp: 4 },
  gugup: { eyes: "wide", mouth: "wavy", brow: 0.5, sweat: true },
  serius: { eyes: "half", mouth: "flat", brow: -0.35 },
  tegas: { eyes: "angry", mouth: "open", brow: -0.5 },
  bicara: { eyes: "dot", mouth: "open", brow: -0.05 },
  nikmat: { eyes: "closed", mouth: "smile", brow: 0.15 },
} satisfies Record<string, Bagian>;

/** Gaya badan. Semua lutut/siku menekuk lewat IK; beri `bend`/`lean` supaya tidak kaku. */
export const GAYA = {
  berdiri: { handL: [176, 452], handR: [336, 452], hipDx: 4, bend: 4 },
  santai: { handL: [184, 448], handR: [330, 440], hipDx: 14, lean: -0.03, bend: 8, headTilt: 0.06 },
  pinggang: { handL: [196, 430], handR: [318, 430], hipDx: 6, bend: 6, lean: 0.02 },
  jempol: { handL: [178, 450], handR: [380, 300], lean: 0.04, bend: -10, headTilt: 0.08 },
  pamer: { handL: [116, 236], handR: [396, 236], squash: 0.05, headDy: -6, lean: 0, bend: 0 },
  tunjukAtas: { handL: [184, 440], handR: [372, 132], lean: -0.04, look: [0.45, -0.85], headTilt: -0.1, bend: -12 },
  tunjukSamping: { handL: [182, 446], handR: [476, 300], lean: 0.08, look: [0.8, 0], bend: -14 },
  tunjukKamera: { handL: [182, 446], handR: [340, 318], lean: 0.05, headDy: -4 },
  garuk: { handL: [182, 448], handR: [318, 128], headTilt: -0.16, look: [-0.3, -0.4], bend: 10, hipDx: -8 },
  silang: { handL: [330, 372], handR: [184, 372], lean: -0.03, headDy: -4, squash: 0.03 },
  lambai: { handL: [180, 448], handR: [404, 186], lean: -0.04, headTilt: 0.1 },
  tolak: { handL: [182, 448], handR: [392, 250], lean: -0.06, headTilt: -0.08 },
  minum: { handL: [190, 446], handR: [300, 286], headTilt: 0.06, headDy: 6, bend: 6 },
  pegangDepan: { handL: [222, 372], handR: [292, 372], lean: 0.03, bend: -4 },
  angkat: { handL: [180, 446], handR: [366, 168], lean: -0.05, look: [0.4, -0.6], bend: -10 },
  angkatDua: { handL: [190, 190], handR: [322, 190], lean: 0, squash: 0.06, look: [0, -0.7] },
  kaget: { handL: [96, 250], handR: [416, 250], headDy: -14, squash: 0.08, lean: -0.06 },
  angkatBahu: { handL: [132, 360], handR: [380, 360], headTilt: 0.14, squash: -0.04, headDy: 6 },
  condong: { handL: [196, 420], handR: [320, 410], lean: 0.16, headDx: 22, crouch: 16, bend: -18, look: [0.5, 0.3] },
  jongkok: { handL: [196, 470], handR: [318, 470], crouch: 70, lean: 0.12, bend: -20 },
  kipas: { handL: [182, 450], handR: [352, 214], headTilt: -0.1, look: [-0.2, -0.3], squash: -0.03 },
  dagu: { handL: [204, 400], handR: [292, 286], headTilt: 0.12, look: [-0.4, -0.5], bend: 8 },
  ketuk: { handL: [234, 392], handR: [318, 360], lean: 0.08, headTilt: 0.22, headDx: 12, look: [0.6, 0.4] },
  duduk: { sit: true, handL: [184, 440], handR: [330, 440], crouch: 0 },
} satisfies Record<string, Bagian>;

/**
 * Jalan menghadap samping: kaki bergantian terangkat, pinggul naik-turun, tangan berayun,
 * kepala telat sedikit. `fase` dalam detik * kecepatan langkah.
 */
export const jalan = (t: number, langkah = 2.2): Bagian => {
  const ph = t * langkah * Math.PI * 2;
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  return {
    footL: 226 + s * 46,
    footR: 286 - s * 46,
    liftL: Math.max(0, c) * 26,
    liftR: Math.max(0, -c) * 26,
    crouch: 6 + Math.abs(s) * 8,
    handL: [188 - s * 34, 446 - Math.abs(s) * 10],
    handR: [324 + s * 34, 446 - Math.abs(s) * 10],
    lean: 0.06,
    headDy: -Math.abs(c) * 5,
    headTilt: Math.sin(ph - 0.6) * 0.03,
    bend: -6,
  };
};

/** Tangan yang bergoyang (lambai, kipas, tolak): geser tangan kanan bolak-balik. */
export const kibas = (p: PolosPose, t: number, amp = 30, cepat = 14): PolosPose => ({ ...p, handR: [p.handR[0] + Math.sin(t * cepat) * amp, p.handR[1] + Math.cos(t * cepat) * amp * 0.3] });

/** Gemetar (dingin, takut, tertawa): getar kecil seluruh badan. */
export const gemetar = (p: PolosPose, t: number, amp = 3): PolosPose => ({ ...p, hipDx: (p.hipDx ?? 0) + Math.sin(t * 60) * amp, headDx: p.headDx + Math.sin(t * 52 + 1) * amp, squash: (p.squash ?? 0) + Math.sin(t * 47) * 0.01 });

/* ------------------------------------------------------------------------------- pemeran */

/**
 * Buat pemeran: kulit, rambut, baju beragam. Kepala TIDAK kuning.
 *   orang({ baju: "oranye", kulit: 4, rambut: ["short", "hitam"], kumis: true })
 */
export const orang = (o: {
  baju: keyof typeof BAJU | string;
  kulit?: number;
  rambut?: readonly [NonNullable<Look["hair"]>["style"], keyof typeof RAMBUT | string];
  kumis?: boolean;
  kacamata?: boolean;
  kancing?: boolean;
  rajut?: boolean;
  sepatu?: string;
  topi?: Look["hat"];
  /** Kostum peran: lihat `Look` di tokoh/Polos.tsx. */
  kostum?: Partial<Look>;
}): Look => ({
  body: (BAJU as Record<string, string>)[o.baju] ?? o.baju,
  skin: KULIT[Math.max(0, Math.min(KULIT.length - 1, o.kulit ?? 2))],
  hair: o.rambut ? { style: o.rambut[0], color: (RAMBUT as Record<string, string>)[o.rambut[1]] ?? o.rambut[1] } : undefined,
  mustache: o.kumis,
  glasses: o.kacamata,
  buttons: o.kancing,
  knit: o.rajut,
  shoes: o.sepatu,
  hat: o.topi,
  ...o.kostum,
});

/**
 * PERAN: kostum UNIVERSAL yang langsung terbaca perannya. Pakai apa adanya atau ubah:
 *   { ...PERAN.kasir, skin: KULIT[4] }
 * Tiap peran punya siluet beda (topi/rambut/warna) supaya dua tokoh tidak tertukar.
 * Tidak ada atribut yang terlalu lokal (kerudung, peci, sarung, blangkon, caping, mahkota
 * daerah): kostum harus terbaca sama di negara mana pun.
 */
export const PERAN = {
  /* ---- kantor ---- */
  /** Pegawai kantoran: kemeja, dasi biru, kacamata. */
  pegawai: orang({ baju: "#F2F2EE", kulit: 1, rambut: ["part", "cokelat"], kacamata: true, kostum: { dasi: "#2E5AA8" } }),
  /** Pegawai berjas abu, dasi biru. */
  pegawaiJas: orang({ baju: "#E8F0F6", kulit: 2, rambut: ["quiff", "cokelat"], kostum: { jas: "#6A6E7A", dasi: "#2E5AA8" } }),
  /** Pegawai wanita: rambut bob, blus merah bata. */
  pegawaiWanita: orang({ baju: "#C8563A", kulit: 1, rambut: ["bob", "cokelat"] }),
  /** Pegawai wanita kedua: rambut ekor kuda, blus ungu. */
  pegawaiWanita2: orang({ baju: "#7D5BA6", kulit: 4, rambut: ["pony", "hitam"] }),
  /** Bos berjas: jas biru tua, dasi merah, kumis, rambut belah abu. */
  bos: orang({ baju: "#F2F2EE", kulit: 1, kumis: true, rambut: ["part", "abu"], kostum: { jas: "#24305A", dasi: "#C8322A", shoes: "#16141A" } }),
  /** Bos wanita: blazer merah anggur, rambut sanggul. */
  bosWanita: orang({ baju: "#F2F2EE", kulit: 3, rambut: ["bun", "hitam"], kostum: { jas: "#6A1E2E", shoes: "#16141A" } }),
  /** Petugas keamanan: seragam abu arang, topi pet hitam, lencana. */
  petugasKeamanan: orang({ baju: "#3A3F4A", kulit: 2, rambut: ["short", "hitam"], kostum: { seragam: true, topi: "pet", topiWarna: "#1A1C22", shoes: "#16141A" } }),
  /** Petugas gedung / teknisi: seragam hijau toska, topi pet. */
  petugasGedung: orang({ baju: "#2F8F86", kulit: 4, rambut: ["short", "hitam"], kostum: { seragam: true, topi: "pet", topiWarna: "#1E5E58" } }),
  /** Petugas kebersihan: seragam abu, topi pet biru, celemek. */
  petugasKebersihan: orang({ baju: "#7A8A9A", kulit: 5, rambut: ["short", "hitam"], kostum: { seragam: true, topi: "pet", topiWarna: "#2E5A8A", celemek: "#2E5A8A" } }),
  /* ---- pabrik / teknik ---- */
  /** Insinyur / mandor: helm proyek kuning, kacamata, kemeja biru. */
  insinyur: orang({ baju: "#5A8AC8", kulit: 3, kacamata: true, kancing: true, kostum: { topi: "helm", topiWarna: "#F2C230" } }),
  /** Pekerja pabrik: seragam putih, helm putih, sepatu gelap. */
  pekerjaPabrik: orang({ baju: "#F4F4F0", kulit: 2, rambut: ["short", "hitam"], kostum: { seragam: true, topi: "helm", topiWarna: "#F2F0EA", shoes: "#2A2A30" } }),
  /** Montir modern: overall abu-biru, topi pet merah. */
  montir: orang({ baju: "#4A5A72", kulit: 4, rambut: ["short", "hitam"], kancing: true, kostum: { seragam: true, topi: "pet", topiWarna: "#C8322A" } }),
  /* ---- toko / jalan ---- */
  /** Kurir: rompi hijau, topi pet, bawa paket. */
  kurir: orang({ baju: "#2A2A30", kulit: 4, rambut: ["short", "hitam"], kostum: { rompi: "#3E9A4E", topi: "pet", topiWarna: "#3E9A4E" } }),
  /** Kasir: seragam merah, topi pet merah. */
  kasir: orang({ baju: "#D8322A", kulit: 3, rambut: ["short", "hitam"], kostum: { seragam: true, topi: "pet", topiWarna: "#D8322A" } }),
  /** Pembeli: rambut sanggul, baju kuning, bawa belanjaan. */
  pembeli: orang({ baju: "#E8B03A", kulit: 3, rambut: ["bun", "hitam"] }),
  /** Pembeli kedua: kaus teal, kumis, rambut belah. */
  pembeli2: orang({ baju: "#2FA39A", kulit: 2, kumis: true, rambut: ["part", "hitam"] }),
  /** Ibu (warga umum): rambut bob cokelat, kardigan biru. */
  ibu: orang({ baju: "#3E7A9A", kulit: 2, rambut: ["bob", "cokelat"], kostum: { shoes: "#5A3A2A" } }),
  /** Pensiunan: botak, kacamata, kumis, kemeja kotak cokelat. */
  pensiunan: orang({ baju: "#8A5A3A", kulit: 2, rambut: ["bald", "abu"], kacamata: true, kumis: true, kancing: true, kostum: { hair: { style: "bald", color: "#E8E6E0" } } }),
  /** Petugas parkir / lalu lintas: rompi oranye reflektif, topi pet. */
  petugasParkir: orang({ baju: "#3C5A8A", kulit: 3, kumis: true, rambut: ["short", "hitam"], kostum: { rompi: "#F27A1A", topi: "pet", topiWarna: "#2B3A5E", shoes: "#3A2A20" } }),
  /** Polisi bergaya netral: seragam biru tua, topi polisi (tanpa lambang negara tertentu). */
  polisi: orang({ baju: "#23345E", kulit: 3, kostum: { seragam: true, hat: "police", shoes: "#16141A" } }),
  /* ---- lab / kampus / rumah sakit / dapur ---- */
  /** Ilmuwan lab: jas lab putih, kacamata, rambut keriting. */
  ilmuwan: orang({ baju: "#5A8AC8", kulit: 1, kacamata: true, rambut: ["curly", "cokelat"], kostum: { jas: "#F6F6F2" } }),
  /** Ilmuwan wanita: jas lab putih, ekor kuda. */
  ilmuwanWanita: orang({ baju: "#2FA39A", kulit: 4, rambut: ["pony", "hitam"], kostum: { jas: "#F6F6F2" } }),
  /** Dokter: jas putih, dasi teal, rambut abu. */
  dokter: orang({ baju: "#DCEAF2", kulit: 3, rambut: ["part", "abu"], kostum: { jas: "#F6F6F2", dasi: "#1FA3A0" } }),
  /** Koki: baju putih kancing, topi koki, celemek hitam. */
  koki: orang({ baju: "#F6F6F2", kulit: 3, kumis: true, kancing: true, kostum: { topi: "koki", celemek: "#2A2C32" } }),
  /** Mahasiswa: hoodie oranye, rambut jabrik. */
  mahasiswa: orang({ baju: "#EF8B2C", kulit: 2, rambut: ["spiky", "hitam"], sepatu: "#E8E2D6" }),
  /** Mahasiswi: kaus mint, rambut panjang. */
  mahasiswi: orang({ baju: "#9FD9C4", kulit: 1, rambut: ["long", "cokelat"] }),
  /** Pelajar: kemeja putih, dasi biru tua. */
  pelajar: orang({ baju: "#F4F2EA", kulit: 2, rambut: ["part", "hitam"], kancing: true, kostum: { dasi: "#24305A" } }),
  /* ---- bandara ---- */
  /** Pilot: kemeja putih, jas biru tua, dasi hitam, topi pet biru tua berlencana emas. */
  pilot: orang({ baju: "#F4F4F0", kulit: 2, rambut: ["short", "hitam"], kostum: { jas: "#1E2A4A", dasi: "#16141A", topi: "pet", topiWarna: "#1E2A4A", shoes: "#16141A" } }),
  /** Pramugari: blazer teal, ekor kuda, syal koral. */
  pramugari: orang({ baju: "#F4F4F0", kulit: 1, rambut: ["pony", "hitam"], kostum: { jas: "#1FA3A0", dasi: "#FF6B5A", shoes: "#16141A" } }),
  /** Petugas bandara: rompi kuning reflektif, kemeja biru, topi pet. */
  petugasBandara: orang({ baju: "#2E5A8A", kulit: 4, rambut: ["short", "hitam"], kostum: { rompi: "#F2C230", topi: "pet", topiWarna: "#2E5A8A" } }),
  /** Penumpang: jaket ungu, rambut ikal, bawa koper. */
  penumpang: orang({ baju: "#7D5BA6", kulit: 3, rambut: ["curly", "hitam"] }),
  /* ---- lawan / cerita ---- */
  /** Kaus belang, kupluk, topeng mata. */
  pencuri: orang({ baju: "#EDEBE4", kulit: 1, topi: "beanie", kostum: { belang: true, mask: true, shoes: "#2A2730" } }),
  /** Pencuri kedua: belang juga, tanpa topeng, rambut jabrik, kulit lebih gelap. */
  pencuri2: orang({ baju: "#EDEBE4", kulit: 4, rambut: ["spiky", "hitam"], kostum: { belang: true, shoes: "#2A2730" } }),
} satisfies Record<string, Look>;

/** Figuran acak tapi tetap (untuk kerumunan): seed -> pemeran berbeda. */
export const figuran = (seed: number): Look => {
  const bajus = Object.keys(BAJU) as (keyof typeof BAJU)[];
  const styles = ["short", "spiky", "part", "bun", "long", "curly", "bob", "pony", "quiff"] as const;
  const rambuts = Object.keys(RAMBUT) as (keyof typeof RAMBUT)[];
  return orang({
    baju: bajus[Math.floor(acak(seed) * bajus.length)],
    kulit: Math.floor(acak(seed + 1) * KULIT.length),
    rambut: [styles[Math.floor(acak(seed + 2) * styles.length)], rambuts[Math.floor(acak(seed + 3) * 3)]],
    kumis: acak(seed + 4) > 0.8,
  });
};
