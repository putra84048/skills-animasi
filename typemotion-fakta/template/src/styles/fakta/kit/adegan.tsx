import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Pose, V3 } from "./mesin/camera";
import { atasKepala, FPS, hidup, jalur, kunci, Kunci, KunciKamera, tDuaan } from "./gerak";
import { Orang, Panggung, PanggungProps } from "./Panggung";
import type { Look, PolosPose } from "./tokoh/Polos";

/**
 * ADEGAN: satu shot ditulis sebagai satu fungsi waktu. Ini cara tercepat menulis cerita.
 *
 *   const S3 = adegan(({ t, t2 }) => {
 *     const cam = jalur(t, [[0, camA], [3, camB]]);              // kamera mulus (t)
 *     const raji = tokoh(PERAN.petugasParkir, [0, 0, 7], t2, [      // tokoh on twos (t2)
 *       [0, pose(GAYA.pinggang, WAJAH.smug)],
 *       [0.8, pose(GAYA.tunjukSamping, WAJAH.yakin)],
 *     ], { seed: 1 });
 *     return { set: SET.kota, cahaya: "SIANG", cam, orang: [raji], atas: <Tanda .../> };
 *   });
 *
 * `t` = detik shot (mulus, untuk kamera dan benda), `t2` = detik on twos (untuk tokoh),
 * `f` = frame shot. `atas` = lapisan 2D di atas gambar 3D (tanda ?, kartu makro, garis laju).
 */

export type Isi = PanggungProps & { readonly atas?: React.ReactNode; readonly bawah?: React.ReactNode };

export const adegan =
  (fn: (w: { readonly t: number; readonly t2: number; readonly f: number }) => Isi): React.FC =>
  () => {
    const f = useCurrentFrame();
    const isi = fn({ t: f / FPS, t2: tDuaan(f), f });
    const { atas, bawah, ...p } = isi;
    return (
      <AbsoluteFill>
        {bawah}
        <Panggung {...p} />
        {atas}
      </AbsoluteFill>
    );
  };

export type OrangPlus = Orang & { readonly kepala: (cam: Pose) => { x: number; y: number; k: number } };

/**
 * Satu tokoh hidup: pose dari kunci (on twos), napas + kedip + boil otomatis.
 * `.kepala(cam)` memberi titik layar di atas kepala (untuk Tanda "?").
 */
export const tokoh = (
  look: Look,
  at: V3,
  t2: number,
  keys: readonly Kunci[],
  o: { readonly seed?: number; readonly flip?: boolean; readonly height?: number; readonly amp?: number; readonly ubah?: (p: PolosPose) => PolosPose; readonly roll?: number; readonly melayang?: boolean } = {},
): OrangPlus => {
  const raw = hidup(kunci(t2, keys), t2, o.seed ?? 0, o.amp ?? 1);
  const pose = o.ubah ? o.ubah(raw) : raw;
  const height = o.height ?? 1.62;
  return { pose, at, look, flip: o.flip, height, roll: o.roll, melayang: o.melayang, kepala: (cam: Pose) => atasKepala(cam, at, height, pose, o.flip) };
};

/** Kamera dari kunci, singkat: kam(t, [0, [x,y,z], [lx,ly,lz], fov], [2, ...]). */
export const kam = (t: number, ...keys: readonly (readonly [number, V3, V3, number])[]): Pose => jalur(t, keys.map(([tt, pos, look, fov]) => [tt, { pos, look, fov }] as KunciKamera));

/** Geser titik: [x,y,z] + [dx,dy,dz]. */
export const geser = (a: V3, d: readonly [number, number, number]): V3 => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];
