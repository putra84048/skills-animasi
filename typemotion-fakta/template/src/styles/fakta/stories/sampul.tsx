import { AbsoluteFill } from "remotion";
import { tokoh } from "../kit/adegan";
import { font, INK, KUNING } from "../kit/gaya";
import type { Pose } from "../kit/mesin/camera";
import { Panggung } from "../kit/Panggung";
import { GAYA, PERAN, pose, WAJAH } from "../kit/pose";
import { SET } from "../kit/set";
import { Judul, Tanda } from "../kit/teks";
import { diCermin, KacaCermin, kartuLobi, pantul } from "./lift-cermin";

/** SAMPUL 1080x1350: judul besar + orang ngaca beserta pantulannya + bos heran. Judul dan wajah di area aman. */
export const Sampul: React.FC = () => {
  const cam: Pose = { pos: [2.55, 1.5, 2.2], look: [3.05, 1.25, -3], fov: 44 };
  const bram = tokoh(PERAN.bos, [2.7, 0, -1.4], 0, [[0, pose(GAYA.garuk, WAJAH.bingung, { look: [-0.3, -0.1] })]], { seed: 1 });
  const kaca = [diCermin(0.4)[1]];
  const h = bram.kepala(cam);
  return (
    <AbsoluteFill>
      <Panggung set={SET.lobiCermin} cahaya="LOBI" cam={cam} orang={[bram, pantul(bram), ...kaca, ...kaca.map(pantul)]} kartu={kartuLobi(0, false)} />
      <KacaCermin cam={cam} t={0.6} tinggi={1350} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,14,34,0.6) 0%, rgba(10,14,34,0) 30%, rgba(10,14,34,0) 80%, rgba(10,14,34,0.45) 100%)" }} />
      <Judul baris={["KENAPA LIFT", "ADA CERMINNYA?"]} y={110} size={100} />
      <Tanda x={Math.min(980, Math.max(100, h.x - 40))} y={Math.max(430, h.y - 70)} at={-10} size={150} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center" }}>
        <div style={{ background: KUNING, border: `8px solid ${INK}`, borderRadius: 26, padding: "8px 30px 12px", fontFamily: font, fontWeight: 800, fontSize: 50, color: INK, transform: "rotate(-2deg)" }}>Kartun Cerita Aneh 3D · TypeMotion</div>
      </div>
    </AbsoluteFill>
  );
};
