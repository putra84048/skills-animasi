import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { Pose, V3 } from "./mesin/camera";
import { FIGURE_RIG, keyPool } from "./mesin/lighting";
import { RigProvider } from "./mesin/Paint";
import { LightState, strongerKey } from "./mesin/rich/light";
import { RichFigure } from "./mesin/rich/RichFigure";
import { RichPost } from "./mesin/rich/RichPost";
import { RichSet } from "./mesin/rich/RichSet";
import { farSideFill, SetDef, skyDirOf } from "./mesin/rich/set";
import { GL, Rig } from "./mesin/Toon";
import { cahayaOf, CahayaName } from "./set";
import { Look, Polos, PolosPose } from "./tokoh/Polos";

/**
 * PANGGUNG: satu shot = satu set 3D + satu cahaya + satu kamera + orang-orang + kartu.
 *
 * Semua dari props, jadi tiap frame bisa digambar sendiri (Remotion merender frame acak).
 * Orang adalah gambar 2D (Polos) yang berdiri di set sebagai bidang yang selalu menghadap
 * kamera, diterangi cahaya set, dengan bayangan kontak di lantai.
 *
 *   <Panggung set={SET.apartemen} cahaya="APARTEMEN" cam={{ pos, look, fov }}
 *     orang={[{ pose, at: [x, 0, z], look: KAMU }]} kartu={[...]}>
 *     {benda 3D lain di sini (mesh three.js)}
 *   </Panggung>
 *
 * Koordinat three.js: y ke atas, satuan meter. Orang 1,62 m tingginya.
 */

export type Orang = {
  readonly pose: PolosPose;
  /** Titik kaki di lantai. y = tinggi lantai/dudukan (duduk: y = tinggi bangku, pose.sit = true). */
  readonly at: V3;
  readonly look: Look;
  readonly height?: number;
  /** Cerminkan gambar (menghadap ke kiri layar). */
  readonly flip?: boolean;
  /** Putar di bidang gambar (radian), untuk jatuh/melayang. */
  readonly roll?: number;
  /** Menghadap kamera penuh (juga pitch), untuk kamera sangat tinggi/rendah. */
  readonly full?: boolean;
  /** Tanpa bayangan kontak (melayang/jatuh). */
  readonly melayang?: boolean;
};

/** Benda datar yang dilukis di canvas 2D dan berdiri di set (papan, jam, kelapa besar). Selalu menghadap kamera. */
export type Kartu = {
  readonly at: V3;
  /** Lebar dan tinggi dalam meter. */
  readonly size: readonly [number, number];
  readonly paint: (c: CanvasRenderingContext2D, w: number, h: number) => void;
  /** Lukis ulang saat nilai ini berubah (mis. `lvl${Math.round(level*20)}`). */
  readonly key?: string;
  /** Rotasi di bidang gambar (radian). */
  readonly roll?: number;
  /** Tanpa bayangan kontak (benda di udara/di tangan). */
  readonly melayang?: boolean;
  /** Arah hadap tetap (radian sumbu y, 0 = menghadap +z) untuk benda yang menempel di dinding/panel. Tanpa ini kartu selalu menghadap kamera. */
  readonly hadap?: number;
};

const CardMesh: React.FC<{ readonly card: Kartu; readonly camPos: V3 }> = ({ card, camPos }) => {
  const mesh = useRef<THREE.Mesh>(null);
  const w = 512;
  const h = Math.max(8, Math.round((w * card.size[1]) / card.size[0]));
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }, [w, h]);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);
  useLayoutEffect(() => {
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
    ctx.clearRect(0, 0, w, h);
    card.paint(ctx, w, h);
    texture.needsUpdate = true;
    if (mesh.current) {
      mesh.current.userData.head = [0, card.size[1] * 0.8];
      mesh.current.userData.feet = [[-card.size[0] * 0.2, 0, 0, 0.05], [card.size[0] * 0.2, 0, 0, 0.05]];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas, texture, card.key]);
  const yaw = card.hadap ?? Math.atan2(camPos[0] - card.at[0], camPos[2] - card.at[2]);
  return (
    <group position={[card.at[0], card.at[1] + card.size[1] / 2, card.at[2]]} rotation={new THREE.Euler(0, yaw, card.roll ?? 0, "YXZ")}>
      <mesh ref={mesh}>
        <planeGeometry args={[card.size[0], card.size[1]]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.05} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
};

export type PanggungProps = {
  readonly set: SetDef;
  /** Nama cahaya dari `CAHAYA` (kit/set/index.ts) atau LightState sendiri. */
  readonly cahaya: CahayaName | LightState;
  /** Ubah sebagian cahaya (mis. { gain: 1.1 }). */
  readonly ubah?: Partial<LightState>;
  readonly cam: Pose;
  readonly orang?: readonly Orang[];
  readonly kartu?: readonly Kartu[];
  /** Titik fokus lensa; default orang pertama. */
  readonly fokus?: V3;
  /** Lebar area tajam (meter). Kecil = latar lebih kabur. */
  readonly tajam?: number;
  readonly children?: React.ReactNode;
};

export const Panggung: React.FC<PanggungProps> = ({ set, cahaya, ubah, cam, orang = [], kartu = [], fokus, tajam = 3.2, children }) => {
  const { width, height: h } = useVideoConfig();
  const base = typeof cahaya === "string" ? cahayaOf(cahaya) : cahaya;
  const light = { ...base, ...ubah } as LightState;
  const target = fokus ?? orang[0]?.at ?? kartu[0]?.at ?? cam.look;
  const focus = Math.max(0.4, Math.hypot(cam.pos[0] - target[0], cam.pos[2] - target[2]));
  const keyLight = strongerKey(light);
  const sky = skyDirOf(set, light.skyElev);
  const keyAt: V3 = keyLight === "point" ? [light.pointAt[0], light.pointAt[1], light.pointAt[2]] : [sky[0] * 6, 1.3 + sky[1] * 6, sky[2] * 6];
  const fillAt = farSideFill(cam, focus, set.room);
  const casters = [
    ...orang.filter((p) => !p.melayang).map((p) => ({ at: p.at, contact: true, standing: true })),
    ...kartu.filter((c) => !c.melayang).map((c) => ({ at: c.at, contact: true, standing: true })),
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <ThreeCanvas width={width} height={h} shadows="percentage" flat gl={GL} camera={{ fov: cam.fov }}>
        <RigProvider rig={FIGURE_RIG} pools={[keyPool(keyAt)]} shadowSrc={[0, 1.36, 0, 1]}>
          <Rig {...cam} />
          <RichSet set={set} light={light} curtain={[0, 0]} casters={casters} fillAt={fillAt} keyLight={keyLight} keyType="omni" first={cam} camPos={cam.pos} />
          {orang.map((p, i) => (
            <RichFigure key={`p${i}`} set={set} light={light} at={p.at} camPos={cam.pos} height={p.height ?? 1.62} skin={false} paint={0} castCard={!p.melayang} contact={!p.melayang} standing={!p.melayang} keyLight={keyLight} keyType="omni">
              <Polos pose={p.pose} position={p.at} camPos={cam.pos} height={p.height ?? 1.62} look={p.look} flip={p.flip} roll={p.roll} full={p.full} basic />
            </RichFigure>
          ))}
          {kartu.map((c, i) => (
            <RichFigure key={`c${i}`} set={set} light={light} at={c.at} camPos={cam.pos} height={c.size[1]} skin={false} paint={0} castCard={!c.melayang} contact={false} keyLight={keyLight} keyType="omni">
              <CardMesh card={c} camPos={cam.pos} />
            </RichFigure>
          ))}
          {children}
          <RichPost set={set} focus={focus} focusBand={tajam} focusRamp={tajam * 1.9} light={light} keyType="omni" />
        </RigProvider>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
