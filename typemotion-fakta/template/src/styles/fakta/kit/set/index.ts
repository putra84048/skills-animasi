import type { LightState } from "../mesin/rich/light";
import { PRESET } from "../mesin/rich/rigs";
import type { SetDef } from "../mesin/rich/set";
import { apartemen } from "./apartemen";
import { BANDARA } from "./bandara";
import { JALAN_KOTA } from "./jalanKota";
import { DALAM_LIFT, lobi, RUANG_BOS } from "./kantor";
import { KOTA, POROS_LIFT } from "./kota";
import { LAB } from "./lab";
import { MINIMARKET } from "./minimarket";
import { PABRIK } from "./pabrik";

/**
 * Daftar set siap pakai. Semua set di sini UNIVERSAL dan dibangun baru untuk gaya ini
 * (tidak ada set yang terlalu lokal). Tiap set = data
 * (SetDef) + satu fungsi `build` yang menaruh bagian dari `mesin/rich/parts.ts` dan `rakit.ts`.
 * Set yang sama bisa dipakai dengan cahaya apa pun.
 *
 * Set BARU untuk cerita baru: salin file set yang paling mirip (ruangan: minimarket.ts / lab.ts /
 * apartemen.ts; luar ruang: kota.ts / jalanKota.ts), ganti angka ROOM, bukaan, dan isi `build`,
 * lalu daftarkan di sini. Jangan menambah set yang terlalu lokal.
 */
export const SET = {
  /** Lobi gedung kantor: dua lift + penunjuk lantai, jendela kota, resepsionis, bangku. */
  lobi: lobi(),
  /** Lobi yang sama dengan cermin besar di samping lift. */
  lobiCermin: lobi({ cermin: true }),
  /** Ruang pemilik gedung: jendela kota, meja kayu besar, rak buku, lampu meja. */
  ruangBos: RUANG_BOS,
  /** Dalam lift sempit: panel baja, cermin, tombol. Kamera di z 1..1.5. */
  dalamLift: DALAM_LIFT,
  /** Trotoar kota di depan gedung kaca ARUNA TOWER, menara kiri-kanan, jalan, lampu jalan. */
  kota: KOTA,
  /** Potongan bangunan: poros lift, kabin, kabel, katrol, mesin. Untuk menjelaskan mekanisme. */
  porosLift: POROS_LIFT,
  /** Minimarket siang: etalase kaca, dua rak gondola penuh bungkus snack, kulkas minuman, kasir. */
  minimarket: MINIMARKET,
  /** Pabrik snack: ban berjalan, mesin pengemas + nosel gas, tabung N2, penggoreng, palet kardus, meja mandor. */
  pabrik: PABRIK,
  /** Ruang tunggu bandara: kaca tirai + pesawat, papan jadwal, konter check-in, kursi tunggu. */
  bandara: BANDARA,
  /** Laboratorium modern: lemari asam, meja pulau epoksi, gelas warna, mikroskop, freezer -80. */
  lab: LAB,
  /** Dapur terbuka apartemen modern siang: kaca kota, deret dapur, pulau, meja makan, sofa. */
  apartemen: apartemen(),
  /** Apartemen yang sama malam: kota berjendela menyala di balik kaca (cahaya APARTEMEN_MALAM). */
  apartemenMalam: apartemen({ malam: true }),
  /** Jalan raya kota modern: tiga lajur, median, trotoar lebar, halte, lampu jalan, gedung kaca. */
  jalanKota: JALAN_KOTA,
} satisfies Record<string, SetDef>;

export type SetName = keyof typeof SET;

/**
 * Cahaya bernama. Satu cahaya per beat cerita. Yang paling sering dipakai:
 *   ruangan siang: DAY_WINDOWS   ruangan lampu bohlam: BULB   senja di jendela: DUSK
 *   ruangan gelap + senter HP: PHONE_TORCH   mati lampu: BLACKOUT   bulan saja: MOON_ONLY
 *   luar siang: EXTERIOR_DAY   luar senja: EXTERIOR_DUSK   luar malam: EXTERIOR_NIGHT
 *   teduh pohon: EXTERIOR_SHADE_DAY   api besar: EXTERIOR_BLAZE   subuh: EXTERIOR_FIRST_LIGHT
 */
const SIANG: LightState = { ...PRESET.EXTERIOR_DAY, skyColor: "#FFE6C0", hemiGround: "#D8A870", figAmbientColor: "#F6E4D0", hazeColor: "#E8E0D0", hazeMix: 0.12, sat: 1.32, gain: 1.3, bloomThreshold: 2.2 };
const SENJA: LightState = {
  ...PRESET.EXTERIOR_DUSK,
  sky: 4.6,
  skyElev: 0.3,
  skyColor: "#FFC490",
  skyZenith: "#2E4C9E",
  skyMid: "#F08A5A",
  sunGlow: 1,
  cloudColor: "#FFC48A",
  cloudShade: "#B0607A",
  hemi: 2.3,
  hemiSky: "#9A82D0",
  hemiGround: "#C8A088",
  figCostume: 0,
  figAmbientColor: "#E8D4CC",
  hazeColor: "#E8B090",
  hazeMix: 0.14,
  sat: 1.1,
  gain: 1.12,
  skinSkyNear: [1.5, 0.86, 0.62],
  skinSkyFar: [1.25, 0.92, 1.05],
  vignette: 0.14,
  contactTint: [0.4, 0.28, 0.42],
};
const MALAM: LightState = {
  ...PRESET.EXTERIOR_NIGHT,
  hemi: 1.5,
  hemiSky: "#2E46B0",
  hemiGround: "#2A2E5A",
  sky: 1.2,
  skyColor: "#7E9AF2",
  skyZenith: "#060A2E",
  skyMid: "#1A2A7A",
  hazeColor: "#1C2A6A",
  hazeMix: 0.38,
  figAmbient: 0.55,
  figAmbientColor: "#7088E0",
  point: 190,
  airPoint: 0.012,
  sat: 1.25,
  gain: 2.1,
  vignette: 0.2,
};
const LAMPU: LightState = { ...PRESET.BULB, pointColor: "#FFC880", fillColor: "#FFC890", hemi: 2.4, sat: 1.22, gain: 2, figAmbient: 0.6, vignette: 0.16 };
/*
 * BATAS TERANG (dalam ruangan): langit di balik kaca harus tetap berwarna (skyCard x gain <= ~1,2), tidak ada
 * matahari yang membakar lantai, fill/ambient rendah supaya lantai dan dinding tidak pucat, kontras (toe) dan
 * saturasi sedikit naik, bloom hanya untuk lampu (bloomThreshold >= 2,4). Tokoh dijaga lewat figAmbient/figSky.
 * Ukur: piksel luma > 245 di still lokasi < 2% (lihat STYLE.md "Batas terang").
 */
const LIFT: LightState = { ...PRESET.BULB, pointAt: [0, 2.15, 0.3], pointColor: "#F4F6FF", point: 6.5, fillColor: "#E8F0FF", fill: 2.0, hemi: 2.0, hemiSky: "#DCE6F6", hemiGround: "#8A867E", figAmbient: 0.85, figAmbientColor: "#EEF2F8", sat: 1.16, gain: 1.42, toe: 0.008, vignette: 0.16, bloomThreshold: 2.6, lit: {} };
const KANTOR: LightState = { ...PRESET.DAY_WINDOWS, sky: 3.4, skyColor: "#FFF2E2", skyCard: 0.72, skyFill: 1.3, hemi: 1.9, hemiSky: "#B8CCE8", hemiGround: "#C8B8A0", fill: 1.0, fillColor: "#FFF0DE", gain: 1.5, toe: 0.007, sat: 1.24, vignette: 0.16, bloomThreshold: 2.6, figAmbient: 1.25, figAmbientColor: "#F4EEE6" };
const LOBI: LightState = { ...KANTOR, fillColor: "#FFE0B8", hemiGround: "#A8805A", hemiSky: "#A8B8D8", gain: 1.48, sat: 1.26, figAmbientColor: "#F6EAD8", lit: { gantung0: 1, gantung1: 1, gantung2: 1, gantung3: 1 } };
/** Minimarket: neon putih netral dari plafon + cahaya etalase. */
const MINIMARKET_C: LightState = { ...KANTOR, skyColor: "#FFF4E8", fillColor: "#F0F2FA", fill: 1.0, hemi: 1.6, hemiSky: "#C8D4EA", hemiGround: "#B8AC98", figAmbientColor: "#F2F2F4", gain: 1.36, sat: 1.26, lit: { tabung0: 1, tabung1: 1, tabung2: 1, tabung3: 1, tabung4: 1, tabung5: 1 } };
/** Pabrik: jendela tinggi siang + lampu gantung industri hangat. */
const PABRIK_C: LightState = { ...KANTOR, skyColor: "#FFE8C8", fillColor: "#FFD8A8", fill: 1.2, hemiSky: "#B8C8E0", hemiGround: "#A08060", figAmbientColor: "#F6E6D2", gain: 1.5, sat: 1.26, vignette: 0.18, lit: { lampu0: 1, lampu1: 1, lampu2: 1, lampu3: 1 } };
const SIANG_DALAM: LightState = { ...PRESET.DAY_WINDOWS, skyColor: "#FFE2B0", fillColor: "#FFE0B0", hemiGround: "#FFD8A0", sat: 1.2 };
/** Bandara siang: cahaya langit dingin dari kaca raksasa + lampu gantung hangat kecil. */
const BANDARA_C: LightState = { ...KANTOR, sky: 2.4, skyColor: "#F4F8FF", skyCard: 0.5, skyFill: 1.0, hemi: 1.6, hemiSky: "#B8CCE6", hemiGround: "#9AA0AA", fill: 0.9, fillColor: "#FFF2E2", figAmbientColor: "#F2F4F8", gain: 1.3, sat: 1.28, hazeMix: 0.03, vignette: 0.16, lit: { lampu0: 1, lampu1: 1, lampu2: 1, lampu3: 1 } };
/** Lab: panel neon putih sejuk + jendela siang di kiri. */
const LAB_C: LightState = { ...KANTOR, sky: 2.6, skyColor: "#F6FBFF", skyCard: 0.55, fillColor: "#EEF8FF", fill: 1.0, hemi: 1.6, hemiSky: "#C4DCE4", hemiGround: "#A4B0B4", figAmbientColor: "#F2F6F8", gain: 1.36, sat: 1.24, vignette: 0.16, lit: { tabung0: 1, tabung1: 1, tabung2: 1, tabung3: 1 } };
/** Apartemen siang: kaca kota besar di kiri. */
const APARTEMEN_C: LightState = { ...KANTOR, sky: 3.0, skyColor: "#FFF0DC", fillColor: "#FFE6C8", fill: 1.0, hemiSky: "#B8CCE8", hemiGround: "#B89870", figAmbientColor: "#F6ECE0", gain: 1.42, sat: 1.24, vignette: 0.16 };
/** Apartemen malam: bohlam hangat di atas meja makan (pointAt) + lampu pulau, langit biru gelap di kaca. */
const APARTEMEN_MALAM_C: LightState = { ...LAMPU, pointAt: [-0.8, 1.85, 2.7], point: 11, pointColor: "#FFC88A", hemiSky: "#4A5AA0", hemiGround: "#6A5040", hemi: 1.8, fill: 1.6, gain: 1.55, toe: 0.008, sat: 1.24, vignette: 0.2, bloomThreshold: 2.4, figAmbient: 0.75, lit: { meja: 0.7, pulau0: 0.7, pulau1: 0.7 } };

export const CAHAYA = {
  ...PRESET,
  /** Luar siang: matahari hangat, bayangan tegas, langit biru berawan. */
  SIANG,
  /** Luar senja: matahari rendah oranye, bayangan panjang, langit oranye-ungu. */
  SENJA,
  /** Luar malam: biru pekat, satu lampu hangat (set pointAt + lit), jendela kuning menyala. */
  MALAM,
  /** Dalam ruangan malam: bohlam kuning hangat. */
  LAMPU,
  /** Dalam ruangan siang: cahaya jendela hangat. */
  SIANG_DALAM,
  /** Kantor siang: jendela besar, cahaya netral terang (lobi, ruang kerja). */
  KANTOR,
  /** Lobi kantor: siang dari jendela + lampu gantung hangat menyala. */
  LOBI,
  /** Dalam lift / ruang neon: putih sejuk netral. */
  LIFT,
  /** Minimarket siang: neon netral + etalase. */
  MINIMARKET: MINIMARKET_C,
  /** Pabrik siang: jendela tinggi + lampu gantung hangat. */
  PABRIK: PABRIK_C,
  /** Bandara siang: cahaya langit dingin dari kaca raksasa + lampu gantung hangat kecil. */
  BANDARA: BANDARA_C,
  /** Lab: panel neon putih sejuk + jendela siang di kiri. */
  LAB: LAB_C,
  /** Apartemen siang: cahaya kaca kota dari kiri, netral sedikit hangat. */
  APARTEMEN: APARTEMEN_C,
  /** Apartemen malam (pakai SET.apartemenMalam): lampu meja makan + pulau hangat, kota biru di kaca. */
  APARTEMEN_MALAM: APARTEMEN_MALAM_C,
} satisfies Record<string, LightState>;
export type CahayaName = keyof typeof CAHAYA;

export const cahayaOf = (name: CahayaName): LightState => {
  const rig = (CAHAYA as Readonly<Record<string, LightState>>)[name];
  if (!rig) throw new Error(`Tidak ada cahaya bernama ${name} di CAHAYA.`);
  return rig;
};
