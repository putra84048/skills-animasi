import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FPS } from "./gerak";
import type { Kata } from "./teks";

/**
 * FILM: rangkai shot di atas garis waktu VO.
 *
 *   const SHOTS: Shot[] = [{ id: "H1", mulai: 0, C: H1 }, { id: "H2", mulai: 0.8, C: H2 }, ...];
 *   <Film shots={SHOTS} durasi={41.3} kata={KATA}>{caption, judul, tanda di sini}</Film>
 *
 * Tiap shot = komponen yang membaca `useCurrentFrame()` mulai 0 di awal shot-nya. Potongan keras
 * (hard cut) di antara shot. Di dalam shot yang lebih dari ~1,5 dtk, kamera "punch-in" 1,15x
 * bergantian pada kata yang diucapkan (tiap ~1,3-2 dtk), supaya gambar tidak pernah diam.
 */

export type Shot = {
  readonly id: string;
  /** Detik film saat shot mulai (biasanya awal kata/kalimat). */
  readonly mulai: number;
  readonly C: React.FC;
  /** false = tanpa punch-in (hook cepat, infografis, shot yang sudah mendorong kamera). */
  readonly punch?: boolean;
};

const RITME = [1.4, 2.0, 1.6, 1.8];

/** Frame-frame (lokal shot) tempat punch-in berganti. */
export const titikPunch = (shots: readonly Shot[], durasi: number, kata: readonly Kata[]): Record<string, number[]> => {
  const out: Record<string, number[]> = {};
  let k = 0;
  shots.forEach((s, i) => {
    if (s.punch === false) return;
    const a = s.mulai;
    const b = shots[i + 1]?.mulai ?? durasi;
    const cuts: number[] = [];
    let last = 0;
    for (const w of kata) {
      const tl = w.s - a;
      if (tl < 0.6 || w.s > b - 0.5) continue;
      if (tl - last >= RITME[k % RITME.length]) {
        cuts.push(Math.round(tl * FPS));
        last = tl;
        k++;
      }
    }
    out[s.id] = cuts;
  });
  return out;
};

const Punch: React.FC<{ cuts: readonly number[]; skala: number; children: React.ReactNode }> = ({ cuts, skala, children }) => {
  const frame = useCurrentFrame();
  const n = cuts.filter((c) => frame >= c).length;
  return <AbsoluteFill style={{ transform: `scale(${n % 2 ? skala : 1})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

export const Film: React.FC<{ shots: readonly Shot[]; durasi: number; kata: readonly Kata[]; skalaPunch?: number; children?: React.ReactNode }> = ({ shots, durasi, kata, skalaPunch = 1.15, children }) => {
  const punches = titikPunch(shots, durasi, kata);
  const total = Math.round(durasi * FPS);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {shots.map((s, i) => {
        const from = Math.round(s.mulai * FPS);
        const to = i + 1 < shots.length ? Math.round(shots[i + 1].mulai * FPS) : total;
        return (
          <Sequence key={s.id} from={from} durationInFrames={Math.max(1, to - from)} premountFor={0}>
            <Punch cuts={punches[s.id] ?? []} skala={skalaPunch}>
              <s.C />
            </Punch>
          </Sequence>
        );
      })}
      {children}
    </AbsoluteFill>
  );
};

/** Frame film saat shot `id` mulai (untuk menyembunyikan caption, dsb.). */
export const mulaiShot = (shots: readonly Shot[], id: string) => Math.round((shots.find((s) => s.id === id)?.mulai ?? 0) * FPS);
