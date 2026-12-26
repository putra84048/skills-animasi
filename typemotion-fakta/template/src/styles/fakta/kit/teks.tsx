import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FPS, goyang, pop } from "./gerak";
import { font, INK, KUNING, MERAH } from "./gaya";

/**
 * TEKS LAYAR: caption per kata yang ikut VO, judul hook, tanda ? / !, pin lokasi, stempel angka,
 * pita peringatan, label "dibuat pakai TypeMotion". Semua teks penting di y 300-1450.
 */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ------------------------------------------------------------------------------- waktu kata */

/** Satu kata VO: teks, mulai dan selesai dalam detik film. */
export type Kata = { readonly w: string; readonly s: number; readonly e: number; readonly line?: number };

/**
 * Tanpa file timing: bagi tiap kalimat rata menurut panjang kata. `kalimat[i]` mulai di
 * `mulai[i]` detik dan berlangsung `durasi[i]` detik (ukur dari file VO-mu: lihat SKILL.md).
 */
export const kataDariKalimat = (kalimat: readonly string[], mulai: readonly number[], durasi: readonly number[]): Kata[] => {
  const out: Kata[] = [];
  kalimat.forEach((k, line) => {
    const ws = k.split(/\s+/).filter(Boolean);
    const berat = ws.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 2);
    const total = berat.reduce((a, b) => a + b, 0);
    let t = mulai[line];
    ws.forEach((w, i) => {
      const d = (durasi[line] * berat[i]) / total;
      out.push({ w, s: t, e: t + d * 0.9, line });
      t += d;
    });
  });
  return out;
};

/** Ganti kata yang diucapkan dengan tulisan layar, mis. "dua ribu" -> "2000". */
export const gantiKata = (kata: readonly Kata[], dari: readonly string[], jadi: string): Kata[] => {
  const out: Kata[] = [];
  for (let i = 0; i < kata.length; i++) {
    const cocok = dari.every((d, j) => kata[i + j]?.w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") === d.toLowerCase());
    if (cocok) {
      const last = kata[i + dari.length - 1];
      const tanda = last.w.match(/[.,?!…]+$/)?.[0] ?? "";
      out.push({ ...kata[i], w: jadi + tanda, e: last.e });
      i += dari.length - 1;
    } else out.push(kata[i]);
  }
  return out;
};

const PENYAMBUNG = /^(dan|di|ke|yang|itu|kayak|lewat|tapi|si|sama|buat|dari|nggak|ini|kamu)$/i;

/** Kelompokkan kata jadi potongan 1-2 kata (maks 3 bila kata kedua penyambung). Berhenti di tanda baca. */
export const potong = (kata: readonly Kata[], maks = 2): Kata[][] => {
  const out: Kata[][] = [];
  let cur: Kata[] = [];
  kata.forEach((w, i) => {
    cur.push(w);
    const next = kata[i + 1];
    const sambung = PENYAMBUNG.test(w.w);
    const stop = /[.,?!:…]$/.test(w.w) || (cur.length >= maks && !sambung) || cur.length >= maks + 1 || !next || next.line !== w.line || next.s - w.e > 0.35;
    if (stop) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
};

/**
 * Caption: 1-2 kata besar putih bergaris hitam di tengah bawah (y ~1240), kata yang sedang
 * diucapkan kuning. `gaya="pil"`: kotak hitam membulat. `sembunyi(frame)` true = tidak tampil.
 */
export const Caption: React.FC<{ kata: readonly Kata[]; maks?: number; y?: number; size?: number; gaya?: "garis" | "pil"; sembunyi?: (frame: number) => boolean }> = ({ kata, maks = 2, y = 1170, size = 92, gaya = "garis", sembunyi }) => {
  const frame = useCurrentFrame();
  if (sembunyi?.(frame)) return null;
  const t = frame / FPS;
  const chunks = potong(kata, maks);
  const chunk = [...chunks].reverse().find((c) => c[0].s <= t + 0.03);
  if (!chunk || t > chunk[chunk.length - 1].e + 0.3) return null;
  const grow = interpolate(t - chunk[0].s, [0, 0.07], [0.82, 1], clamp) * goyang(t - chunk[0].s - 0.07, 0.06);
  const aktif = (i: number) => t >= chunk[i].s - 0.02 && (i === chunk.length - 1 || t < chunk[i + 1].s);
  const words = chunk.map((w, i) => (
    <span key={i} style={{ color: aktif(i) ? KUNING : "#FFFFFF" }}>
      {(i ? " " : "") + w.w.replace(/[,:;]+$/, "")}
    </span>
  ));
  if (gaya === "pil")
    return (
      <div style={{ position: "absolute", left: 40, right: 40, top: y, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: font, fontWeight: 800, fontSize: size * 0.8, letterSpacing: -1.5, lineHeight: 1.05, background: INK, borderRadius: 30, padding: "18px 36px 26px", transform: `scale(${grow}) rotate(-1.5deg)`, boxShadow: "0 10px 30px rgba(0,0,0,0.35)", textAlign: "center" }}>{words}</div>
      </div>
    );
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: font, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.03, lineHeight: 1.02, textAlign: "center", WebkitTextStroke: `${size * 0.16}px ${INK}`, paintOrder: "stroke fill", transform: `scale(${grow})`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.45))" }}>{words}</div>
    </div>
  );
};

/* ------------------------------------------------------------------------------- judul & tanda */

/** Kata besar bergaris (judul hook, label). Baris kedua kuning. */
export const Judul: React.FC<{ baris: readonly string[]; y: number; size?: number; skala?: number; miring?: number }> = ({ baris, y, size = 104, skala = 1, miring = -2 }) => (
  <div style={{ position: "absolute", left: 30, right: 30, top: y, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${skala}) rotate(${miring}deg)` }}>
    {baris.map((l, i) => (
      <span key={i} style={{ fontFamily: font, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.03, color: i === 1 ? KUNING : "#FFFFFF", WebkitTextStroke: `${size * 0.12}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.04, textAlign: "center", filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.35))" }}>
        {l}
      </span>
    ))}
  </div>
);

/** Judul hook: tampil penuh dari frame 0 sampai `sampai` detik, lalu mengecil hilang. */
export const JudulHook: React.FC<{ baris: readonly string[]; sampai?: number; y?: number; size?: number }> = ({ baris, sampai = 1.9, y = 330, size = 108 }) => {
  const f = useCurrentFrame();
  const end = Math.round(sampai * FPS);
  if (f > end + 8) return null;
  const s = f < end ? 1 + 0.04 * Math.sin(f * 0.35) * Math.exp(-f / 30) : interpolate(f, [end, end + 8], [1, 0], clamp);
  return <Judul baris={baris} y={y} size={size} skala={s} />;
};

/** Tanda "?" atau "!" kuning bergaris yang meletup di atas kepala; `balikDi` membaliknya jadi "!" (frame shot). */
export const Tanda: React.FC<{ x: number; y: number; size?: number; at: number; char?: string; balikDi?: number; sampai?: number; warna?: string }> = ({ x, y, size = 170, at, char = "?", balikDi, sampai = 1e9, warna = KUNING }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= sampai) return null;
  const ds = (frame - at) / FPS;
  const p = interpolate(frame - at, [0, 4], [0.3, 1], clamp) * goyang(ds, 0.45);
  const flip = balikDi === undefined ? 0 : interpolate(frame, [balikDi, balikDi + 5], [0, 180], clamp);
  const c = balikDi !== undefined && flip >= 90 ? "!" : char;
  const kick = balikDi !== undefined && frame >= balikDi ? goyang((frame - balikDi - 5) / FPS, 0.3) : 1;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p * kick}) rotate(${Math.sin(ds * 5) * 7}deg) rotateY(${flip >= 90 ? flip - 180 : flip}deg)` }}>
      <span style={{ fontFamily: font, fontWeight: 800, fontSize: size * 1.15, lineHeight: 1, color: warna, WebkitTextStroke: `${size * 0.09}px ${INK}`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.35))" }}>{c}</span>
    </div>
  );
};

/** Pin lokasi kecil: titik merah + nama tempat (kata kedua kuning). */
export const Pin: React.FC<{ teks: string; sorot?: string; at: number; y?: number }> = ({ teks, sorot, at, y = 330 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 5], [0.4, 1], clamp) * goyang((f - at - 5) / FPS, 0.2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(-2deg)` }}>
      <div style={{ background: "#FFFFFF", border: `7px solid ${INK}`, borderRadius: 22, padding: "10px 28px 14px", fontFamily: font, fontWeight: 800, fontSize: 60, color: INK, display: "flex", alignItems: "center", gap: 18, boxShadow: "0 12px 26px rgba(0,0,0,0.35)" }}>
        <span style={{ width: 30, height: 30, borderRadius: 15, background: MERAH, border: `5px solid ${INK}` }} />
        <span>
          {teks} {sorot ? <span style={{ color: MERAH }}>{sorot}</span> : null}
        </span>
      </div>
    </div>
  );
};

/** Angka/kata besar yang dicap miring (tahun, persen). */
export const Stempel: React.FC<{ teks: string; x: number; y: number; at: number; size?: number; warna?: string }> = ({ teks, x, y, at, size = 150, warna = MERAH }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 3], [2.2, 1], clamp) * goyang((f - at - 3) / FPS, 0.12);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotate(-8deg)`, background: "#FFFFFF", border: `10px solid ${warna}`, borderRadius: 18, padding: "0 26px 8px", fontFamily: font, fontWeight: 800, fontSize: size, color: warna, lineHeight: 1.05, boxShadow: "0 14px 30px rgba(0,0,0,0.35)" }}>{teks}</div>
  );
};

/** Pita peringatan merah (dan pita kecil kuning opsional). */
export const Peringatan: React.FC<{ baris: readonly string[]; at: number; sampai: number; kecil?: string; kecilDi?: number; y?: number }> = ({ baris, at, sampai, kecil, kecilDi = 1e9, y = 330 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= sampai) return null;
  const s = interpolate(f - at, [0, 4], [0.5, 1], clamp) * goyang((f - at) / FPS, 0.25);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${s}) rotate(-2deg)` }}>
      <div style={{ background: "#D7261E", border: `8px solid ${INK}`, borderRadius: 26, padding: "16px 28px 20px", fontFamily: font, fontWeight: 800, fontSize: 70, letterSpacing: -2, lineHeight: 1.02, color: "#FFFFFF", textAlign: "center", boxShadow: "0 14px 30px rgba(0,0,0,0.4)" }}>
        {baris.map((b, i) => (
          <div key={i}>{b}</div>
        ))}
      </div>
      {kecil && f >= kecilDi ? (
        <div style={{ marginTop: 14, background: KUNING, border: `6px solid ${INK}`, borderRadius: 20, padding: "6px 22px 10px", fontFamily: font, fontWeight: 800, fontSize: 50, color: INK, transform: `scale(${goyang((f - kecilDi) / FPS, 0.3)})` }}>{kecil}</div>
      ) : null}
    </div>
  );
};

/** Label kecil di pojok kiri atas (opsional untuk pembeli). Default "dibuat pakai TypeMotion". */
export const Label: React.FC<{ teks?: string }> = ({ teks = "dibuat pakai TypeMotion" }) => (
  <div style={{ position: "absolute", left: 60, top: 250, fontFamily: font, fontWeight: 800, fontSize: 30, letterSpacing: -0.5, color: "#FFFFFF", opacity: 0.88, textShadow: "0 2px 8px rgba(0,0,0,0.65)" }}>{teks}</div>
);

/** Garis kecepatan (jatuh, melesat). `kuat(frame)` 0..1. */
export const GarisLaju: React.FC<{ kuat: (frame: number) => number; arah?: 1 | -1 }> = ({ kuat, arah = -1 }) => {
  const frame = useCurrentFrame();
  const s = kuat(frame);
  if (s <= 0.01) return null;
  const n = Math.round(10 + 26 * s);
  const lines = [];
  for (let i = 0; i < n; i++) {
    const seed = Math.sin(i * 91.7) * 43758.5453;
    const r = seed - Math.floor(seed);
    const x = r * 1080;
    if (Math.abs(x - 540) < 170 && i % 3) continue;
    const len = 160 + r * 380 * s;
    const y0 = ((r * 7919 + frame * (60 + 120 * s)) % (1920 + len)) - len;
    const y = arah < 0 ? 1920 - y0 : y0;
    lines.push(<div key={i} style={{ position: "absolute", left: x, top: y - len / 2, width: 5 + r * 6, height: len, borderRadius: 6, background: "rgba(255,255,255,0.55)", opacity: 0.35 + 0.5 * s }} />);
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{lines}</AbsoluteFill>;
};

/**
 * Pita label kecil (1-3 kata) yang meletup di layar pada frame `at`: kotak warna bergaris tinta.
 * Untuk label infografis ("OKSIGEN", "VAKUM"), bukan untuk caption.
 */
export const Pita: React.FC<{ teks: string; x: number; y: number; at: number; warna?: string; tinta?: string; rot?: number; size?: number }> = ({ teks, x, y, at, warna = KUNING, tinta = INK, rot = -3, size = 54 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = pop(f / FPS, at / FPS, 0.18);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, background: warna, border: `7px solid ${INK}`, borderRadius: 18, padding: "6px 22px 10px", fontFamily: font, fontWeight: 800, fontSize: size, color: tinta, whiteSpace: "nowrap", boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>{teks}</div>
  );
};

/** Latar 3D diredupkan (vignette biru gelap) di bawah infografis/makro, `a` 0..1. */
export const Redup: React.FC<{ a: number }> = ({ a }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(10,16,40,${a * 0.35}) 0%, rgba(6,10,26,${a}) 80%)` }} />;
