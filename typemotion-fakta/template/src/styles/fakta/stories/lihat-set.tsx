import type { V3 } from "../kit/mesin/camera";
import { Panggung } from "../kit/Panggung";
import { CahayaName, SET, SetName } from "../kit/set";
import { Look, POSES } from "../kit/tokoh/Polos";
import type { LightState } from "../kit/mesin/rich/light";
import { JENDELA_KOTA } from "../kit/set/kota";

/** Satu still per set: satu orang berdiri di set itu dengan cahaya pilihan. Untuk memilih set dan sudut kamera. */

const KAMU: Look = { body: "#2E9BD6", skin: "#D3AA88", hair: { style: "quiff", color: "#2A1A12" }, shoes: "#E4572E" };

export const LIHAT: Record<SetName, { cahaya: CahayaName; at: V3; pos: V3; fov: number; look?: V3; ubah?: Partial<LightState> }> = {
  lobi: { cahaya: "LOBI", at: [0.2, 0, 1.4], pos: [0.6, 1.6, 6.2], fov: 50 },
  lobiCermin: { cahaya: "LOBI", at: [3.2, 0, -1.0], pos: [1.6, 1.6, 2.6], look: [3.2, 1.4, -3], fov: 50 },
  ruangBos: { cahaya: "KANTOR", at: [0.6, 0, 0.2], pos: [0.8, 1.6, 4.4], fov: 50, ubah: { lit: { lampu: 1 } } },
  dalamLift: { cahaya: "LIFT", at: [0, 0, -0.2], pos: [0.2, 1.5, 1.45], fov: 62 },
  kota: { cahaya: "MALAM", at: [0.6, 0, -1.6], pos: [1.6, 1.2, 9.5], look: [0, 7, -6], fov: 60, ubah: { pointAt: [2.6, 4.2, 1.2], lit: JENDELA_KOTA } },
  porosLift: { cahaya: "SIANG", at: [-3, 3.4, 0.9], pos: [5, 7, 17], look: [0, 7, 0], fov: 50 },
  minimarket: { cahaya: "MINIMARKET", at: [0, 0, 0.6], pos: [0.4, 1.6, 5.4], look: [0, 1.1, -1], fov: 50 },
  pabrik: { cahaya: "PABRIK", at: [-1.2, 0, 0.4], pos: [1.6, 1.8, 5.6], look: [-0.6, 1.2, -1], fov: 52 },
  bandara: { cahaya: "BANDARA", at: [0.4, 0, 2.2], pos: [1.2, 1.7, 7.6], look: [0, 1.6, -2], fov: 52 },
  lab: { cahaya: "LAB", at: [0.4, 0, 0.6], pos: [1.0, 1.6, 4.8], look: [0, 1.1, -1.2], fov: 50 },
  apartemen: { cahaya: "APARTEMEN", at: [-0.9, 0, 3.3], pos: [-1.7, 1.55, 6.4], look: [-0.6, 1.0, 1.0], fov: 50 },
  apartemenMalam: { cahaya: "APARTEMEN_MALAM", at: [-0.9, 0, 3.3], pos: [-1.7, 1.55, 6.4], look: [-0.6, 1.0, 1.0], fov: 50 },
  jalanKota: { cahaya: "SIANG", at: [-1.9, 0, -1.0], pos: [1.5, 0.9, 2.0], look: [0.3, 1.5, -10], fov: 50 },
};

export const LihatSet: React.FC<{ set: SetName; cahaya?: CahayaName; pos?: V3; look?: V3; at?: V3; fov?: number; tajam?: number }> = ({ set, cahaya, pos, look, at, fov, tajam }) => {
  const v = LIHAT[set];
  const a = at ?? v.at;
  return (
    <Panggung set={SET[set]} cahaya={cahaya ?? v.cahaya} ubah={v.ubah} tajam={tajam} cam={{ pos: pos ?? v.pos, look: look ?? v.look ?? [a[0], 1.0, a[2]], fov: fov ?? v.fov }} orang={[{ pose: POSES.proud, at: a, look: KAMU }]} />
  );
};
