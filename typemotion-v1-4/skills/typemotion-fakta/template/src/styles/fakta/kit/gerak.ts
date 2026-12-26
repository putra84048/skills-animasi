import type { Pose, V3 } from "./mesin/camera";
import { mixPose, PolosPose, STAND } from "./tokoh/Polos";

/**
 * GERAK: semua waktu dari nomor frame (tanpa Math.random), jadi tiap frame bisa dirender sendiri.
 *
 *   t = detik di dalam shot (frame / 30). Tokoh digambar "on twos": pakai `duaan(frame)`.
 *   pose  = kunci(t, [[0, A], [0.4, B, "pantul"], [1.2, C]])   -> pose tokoh pada detik t
 *   kamera = jalur(t, [[0, camA], [2, camB]])                    -> kamera yang selalu bergerak
 */

export const FPS = 30;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Halus masuk-keluar. */
export const halus = (u: number) => {
  const v = clamp01(u);
  return v * v * (3 - 2 * v);
};
/** Cepat lalu melambat. */
export const keluar = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
/** Lewat sedikit (overshoot) lalu kembali: gerak kartun yang hidup. */
export const pantul = (u: number) => {
  const v = clamp01(u);
  const c1 = 2.2;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2);
};
/** Goyang yang meredam: 1 + amp * ... untuk benda yang "pop" muncul. */
export const goyang = (ds: number, amp: number) => (ds < 0 ? 1 : 1 + amp * Math.exp(-ds * 7) * Math.cos(ds * 20));
/** Muncul dengan pop: 0 sebelum `at`, lewat 1 lalu menetap. */
export const pop = (t: number, at: number, dur = 0.16) => {
  const u = (t - at) / dur;
  if (u <= 0) return 0;
  if (u >= 1) return 1 + 0.14 * Math.exp(-(u - 1) * 2.2) * Math.cos((u - 1) * 5);
  return 1.15 * Math.sin((u * Math.PI) / 2);
};

/** Frame dibulatkan ke genap: tokoh berganti gambar tiap 2 frame (15 gambar/detik), kamera tetap mulus. */
export const duaan = (frame: number) => Math.floor(frame / 2) * 2;
/** Detik shot dari frame, on twos. */
export const tDuaan = (frame: number) => duaan(frame) / FPS;

/** Angka acak tetap dari bilangan bulat (pengganti Math.random). */
export const acak = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type Ease = "halus" | "pantul" | "keluar" | "tahan";
const EASE: Record<Ease, (u: number) => number> = { halus, pantul, keluar, tahan: (u) => (u >= 1 ? 1 : 0) };

export type Kunci = readonly [t: number, pose: PolosPose, ease?: Ease, dur?: number];

/**
 * Pose pada detik t dari daftar kunci. Tiap kunci [t, pose, ease, dur]: sampai di pose itu pada
 * detik t, bergerak dari kunci sebelumnya selama `dur` detik terakhir (default seluruh jarak,
 * maks 0,35 dtk) dengan `ease` (default "pantul": antisipasi kecil + lewat sedikit).
 * Antisipasi yang jelas = sisipkan kunci kecil berlawanan arah ~0,1 dtk sebelum aksi.
 */
export const kunci = (t: number, keys: readonly Kunci[]): PolosPose => {
  if (keys.length === 0) return STAND;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, p1, e = "pantul", d] = keys[i];
    if (t < t1) {
      const [t0, p0] = keys[i - 1];
      const dur = Math.min(t1 - t0, d ?? 0.35);
      const u = (t - (t1 - dur)) / dur;
      if (u <= 0) return p0;
      return mixPose(p0, p1, EASE[e](u));
    }
  }
  return keys[keys.length - 1][1];
};

/** Kedip otomatis tiap ~2,5-4 dtk (tiap orang beda lewat seed). Hasil: nilai `lid` atau undefined. */
export const kedip = (t: number, seed = 0): number | undefined => {
  const period = 2.6 + acak(seed) * 1.4;
  const ph = (t + acak(seed + 7) * period) % period;
  if (ph < 0.07) return 1;
  if (ph < 0.12) return 0.6;
  return undefined;
};

/** Mulut bicara: buka-tutup mengikuti ritme suku kata. */
export const bicara = (t: number, seed = 0): PolosPose["mouth"] => {
  const v = Math.sin(t * 17 + seed) + Math.sin(t * 11.3 + seed * 2);
  return v > 0.4 ? "open" : v > -0.5 ? "smile" : "flat";
};

/**
 * Hidup: napas, kepala bergoyang pelan, kedip, gambar bergetar halus (boil). Selalu bungkus
 * pose tokoh dengan ini supaya tidak pernah diam seperti patung.
 */
export const hidup = (p: PolosPose, t: number, seed = 0, amp = 1): PolosPose => {
  const b = Math.sin(t * 2.6 + seed) * amp;
  const lid = p.eyes === "happy" || p.eyes === "closed" ? p.lid : (kedip(t, seed) ?? p.lid);
  return {
    ...p,
    headDy: p.headDy + b * 3,
    headTilt: p.headTilt + Math.sin(t * 1.3 + seed * 3) * 0.025 * amp,
    handL: [p.handL[0], p.handL[1] + b * 4],
    handR: [p.handR[0], p.handR[1] - b * 3],
    squash: (p.squash ?? 0) + b * 0.012,
    lid,
    boil: Math.floor(t * 15) % 3,
  };
};

/* ------------------------------------------------------------------------------- kamera */

export type KunciKamera = readonly [t: number, cam: Pose];

/**
 * Kamera yang tidak pernah diam: halus di antara kunci, ditambah sedikit goyang tangan
 * (`goyangTangan` meter). Satu shot biasanya 2 kunci: mulai dan akhir (dorong masuk, geser, mengitari).
 */
export const jalur = (t: number, keys: readonly KunciKamera[], goyangTangan = 0.012): Pose => {
  let cam = keys[0][1];
  if (t >= keys[keys.length - 1][0]) cam = keys[keys.length - 1][1];
  else
    for (let i = 1; i < keys.length; i++) {
      if (t < keys[i][0]) {
        const [t0, a] = keys[i - 1];
        const [t1, b] = keys[i];
        const u = halus((t - t0) / (t1 - t0));
        cam = { pos: lerp3(a.pos, b.pos, u), look: lerp3(a.look, b.look, u), fov: lerp(a.fov, b.fov, u) };
        break;
      }
    }
  const g = goyangTangan;
  const dx = (Math.sin(t * 1.7) + Math.sin(t * 2.9 + 1)) * g;
  const dy = (Math.sin(t * 1.3 + 2) + Math.sin(t * 3.7)) * g * 0.7;
  return { pos: [cam.pos[0] + dx, cam.pos[1] + dy, cam.pos[2]], look: [cam.look[0] + dx * 0.4, cam.look[1] + dy * 0.4, cam.look[2]], fov: cam.fov };
};

/** Kamera dari posisi tokoh: `dekat` (wajah), `sedang` (pinggang ke atas), `lebar` (seluruh badan + set). */
export const bidik = (at: V3, jenis: "dekat" | "sedang" | "lebar" | "rendah" | "tinggi", arah: readonly [number, number] = [0.25, 1], tinggi = 1.62): Pose => {
  const [ax, az] = arah;
  const l = Math.hypot(ax, az) || 1;
  const d = { dekat: 1.25, sedang: 2.1, lebar: 3.6, rendah: 2.0, tinggi: 2.8 }[jenis];
  const y = { dekat: tinggi * 0.86, sedang: tinggi * 0.8, lebar: tinggi * 0.85, rendah: 0.35, tinggi: tinggi * 1.9 }[jenis];
  const ly = { dekat: tinggi * 0.84, sedang: tinggi * 0.68, lebar: tinggi * 0.55, rendah: tinggi * 0.75, tinggi: tinggi * 0.5 }[jenis];
  const fov = { dekat: 40, sedang: 42, lebar: 44, rendah: 46, tinggi: 42 }[jenis];
  return { pos: [at[0] + (ax / l) * d, at[1] + y, at[2] + (az / l) * d], look: [at[0], at[1] + ly, at[2]], fov };
};

/* ------------------------------------------------------------------------------- layar */

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Titik dunia -> titik layar 1080x1920 (x, y) dan k = piksel per meter di titik itu. Untuk menaruh teks/tanda di atas benda 3D. */
export const layar = (cam: Pose, p: V3): { x: number; y: number; k: number } => {
  const fwd = norm(sub(cam.look, cam.pos));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  const d = sub(p, cam.pos);
  const z = Math.max(0.01, dot(d, fwd));
  const foc = 960 / Math.tan((cam.fov * Math.PI) / 360);
  return { x: 540 + (dot(d, right) * foc) / z, y: 960 - (dot(d, up) * foc) / z, k: foc / z };
};

/**
 * Titik pada gambar tokoh (kanvas 512x640, lantai y 620) -> titik dunia. Untuk menaruh benda
 * di tangan (`p.handR`), di atas kepala ([256, 60]), dsb. `maju` menarik titik ke arah kamera
 * supaya benda tergambar di depan tokoh.
 */
export const titikTokoh = (at: V3, camPos: V3, height: number, flip: boolean, pt: readonly [number, number], maju = 0.06): V3 => {
  const unit = height / 566;
  const yaw = Math.atan2(camPos[0] - at[0], camPos[2] - at[2]);
  const lx = (pt[0] - 256) * unit * (flip ? -1 : 1);
  const ly = (620 - pt[1]) * unit;
  return [at[0] + lx * Math.cos(yaw) + Math.sin(yaw) * maju, at[1] + ly, at[2] - lx * Math.sin(yaw) + Math.cos(yaw) * maju];
};

/** Titik layar tepat di atas kepala tokoh (untuk tanda ? / !). */
export const atasKepala = (cam: Pose, at: V3, height: number, p: PolosPose, flip = false) => {
  const w = titikTokoh(at, cam.pos, height, flip, [256 + p.headDx * (flip ? -1 : 1), 70 - p.headDy + (p.crouch ?? 0)], 0);
  const s = layar(cam, w);
  return { x: s.x, y: s.y - 0.18 * s.k, k: s.k };
};
