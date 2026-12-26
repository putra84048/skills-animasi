import { Panggung } from "../kit/Panggung";
import { SET } from "../kit/set";
import { GAYA, PERAN, pose, WAJAH } from "../kit/pose";

/** PERAN berjajar satu baris (maks 4) untuk memeriksa kostum: props { nama: ["pilot", "koki", ...] }. */
export const LihatTokoh: React.FC<{ nama: string[] }> = ({ nama }) => {
  const faces = [WAJAH.smug, WAJAH.kaget, WAJAH.senang, WAJAH.bingung];
  const n = nama.length;
  const gap = 0.95;
  const d = 1.6 + n * 0.95;
  return (
    <Panggung
      set={SET.kota}
      cahaya="SIANG"
      cam={{ pos: [0, 1.25, -1.4 + d], look: [0, 0.95, -1.4], fov: 40 }}
      orang={nama.map((k, i) => ({ pose: pose(i % 2 ? GAYA.pinggang : GAYA.santai, faces[i % 4], { holds: (["karcis", "peluit", undefined, "kaleng"] as const)[i % 4] }), at: [(i - (n - 1) / 2) * gap, 0, -1.4] as [number, number, number], look: PERAN[k as keyof typeof PERAN] }))}
    />
  );
};
