import { useThree } from "@react-three/fiber";
import { noise2D } from "@remotion/noise";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { usePainted } from "../Toon";
import { Pose } from "../camera";
import { Kit, RichMat } from "./kit";
import { LightState, SHADOW_CARD_LAYER } from "./light";
import { buildMarks, MARK_ATLAS, marksMaterial, paintGroundMarks } from "./groundMarks";
import { DEFAULT_OPTS, LEAF_WIND, richMaterial, RichFormShared } from "./material";
import { OutdoorSky } from "./OutdoorSky";
import { paintGround, paintRoad, paintRoofTiles } from "./outdoorPaint";
import { alongAxis, goboGlsl, intoRoom, normalAxis, OUTDOOR_SHADOW, Practical, SetDef, shadowAimOf, skyDirOf, V3, wallPlane } from "./set";
import { CONE_PENUMBRA } from "./RichFigure";
import { paintBowl, paintCalendar, paintCloth, paintCurtain, paintDaySky, paintFloorTile, paintGlaze, paintMetal, paintPhoto, paintPlaster, paintPlastic, paintPoster, paintSky, paintWood } from "./textures";

/**
 * Flat colours by kind of surface, for scripts/check-beats.mjs, so the same surfaces can be
 * compared under two rigs. Ceiling blue, wall green (and what stands against it), floor
 * cyan, anything else in the room yellow, and whatever is outside the room black.
 */
export const zoneMaterial = (set: SetDef) =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormalW;
void main() {
	vec4 w = modelMatrix * vec4( position, 1.0 );
	vWorld = w.xyz;
	vNormalW = mat3( modelMatrix ) * normal;
	gl_Position = projectionMatrix * viewMatrix * w;
}
`,
    fragmentShader: /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormalW;
uniform vec4 uRoom;
uniform float uCeiling;
void main() {
	vec3 n = normalize( vNormalW ) * ( gl_FrontFacing ? 1.0 : -1.0 );
	float toWall = min( min( vWorld.x - uRoom.x, uRoom.y - vWorld.x ), min( vWorld.z - uRoom.z, uRoom.w - vWorld.z ) );
	vec3 c = vec3( 1.0, 1.0, 0.0 );
	if ( toWall < -0.3 ) c = vec3( 0.0 );
	else if ( n.y < -0.5 && vWorld.y > uCeiling - 1.0 ) c = vec3( 0.0, 0.0, 1.0 );
	else if ( n.y > 0.6 && vWorld.y < 0.2 ) c = vec3( 0.0, 1.0, 1.0 );
	else if ( abs( n.y ) < 0.6 && toWall < 0.5 ) c = vec3( 0.0, 1.0, 0.0 );
	gl_FragColor = vec4( c, 1.0 );
}
`,
    uniforms: {
      uRoom: { value: new THREE.Vector4(set.room?.left ?? -99, set.room?.x ?? 99, set.room?.back ?? -99, set.room?.front ?? 99) },
      uCeiling: { value: set.room?.ceiling ?? 99 },
    },
  });

/**
 * The contact gradient, shared by every baked plane. Grey on black, multiplied into what is
 * under it, so the patch takes the rig's contact colour and reads as shadow in any light.
 */
const paintContact = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.6, "rgba(255,255,255,0.75)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
};

const paintFlame = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const drop = (scale: number, up: number) => {
    const half = w * 0.4 * scale;
    const base = h * (0.94 - up);
    const tip = h * (0.94 - up) - h * 0.86 * scale;
    ctx.beginPath();
    ctx.moveTo(w / 2, tip);
    ctx.bezierCurveTo(w / 2 + half * 0.2, tip + (base - tip) * 0.38, w / 2 + half * 1.25, base - (base - tip) * 0.24, w / 2, base);
    ctx.bezierCurveTo(w / 2 - half * 1.25, base - (base - tip) * 0.24, w / 2 - half * 0.2, tip + (base - tip) * 0.38, w / 2, tip);
    ctx.closePath();
  };
  ctx.clearRect(0, 0, w, h);
  drop(1, 0);
  const outer = ctx.createLinearGradient(0, 0, 0, h);
  outer.addColorStop(0, "#FF8A2E");
  outer.addColorStop(0.7, "#FFD08E");
  outer.addColorStop(1, "#FF9A3D");
  ctx.fillStyle = outer;
  ctx.fill();
  drop(0.68, 0.05);
  ctx.fillStyle = "#FFF3D8";
  ctx.fill();
};

/** A torch seen from in front: a small hot core with a short falloff, and no disc around it. */
const paintCore = (ctx: CanvasRenderingContext2D, w: number) => {
  const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.07, "rgba(255,255,255,0.9)");
  g.addColorStop(0.15, "rgba(255,255,255,0.3)");
  g.addColorStop(0.3, "rgba(255,255,255,0.08)");
  g.addColorStop(0.55, "rgba(255,255,255,0.02)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, w);
};

const paintSteam = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const g = ctx.createLinearGradient(0, h, 0, 0);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.25, "rgba(255,255,255,0.8)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "destination-in";
  const side = ctx.createLinearGradient(0, 0, w, 0);
  side.addColorStop(0, "rgba(255,255,255,0)");
  side.addColorStop(0.5, "rgba(255,255,255,1)");
  side.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = side;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
};

const paintGlow = (ctx: CanvasRenderingContext2D, w: number) => {
  const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  // Stops picked against the render: on a dark wall the halo reads half as bright near
  // 90 px and is gone near 180 px. The curve is steep because display luma is not linear.
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.12, "rgba(255,255,255,0.6)");
  g.addColorStop(0.25, "rgba(255,255,255,0.46)");
  g.addColorStop(0.47, "rgba(255,255,255,0.3)");
  g.addColorStop(0.7, "rgba(255,255,255,0.12)");
  g.addColorStop(0.85, "rgba(255,255,255,0.04)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, w);
};

/** Three.js layer that only the sky's shadow pass looks at. */
const SKY_STOP_LAYER = 3;

/** The room's bounce as a share of the fill. */
const BOUNCE_SHARE = 0.32;
/** The same bounce on whatever faces up, so the floor reads without lighting the walls. */
const FLOOR_BOUNCE_SHARE = 0.03;

/** Halo radius on screen, in pixels, for a practical that does not set its own. */
const GLOW_PX: Readonly<Record<Practical["kind"], number>> = { flame: 190, bulb: 150, tube: 130, screen: 110, torch: 0, sign: 210, window: 130 };

/**
 * The light a window or a bulb throws on the set, at full glow and spill 1. A shadowless point
 * light: `out` in front of the glass (along its facing) and `drop` below its middle, so the
 * pool lands on the wall round it, its sill and frame, and the ground in front. Linear decay
 * is softer than real and reads as a lit room behind the glass rather than one hot spot.
 */
const SPILL: Readonly<Partial<Record<Practical["kind"], { readonly power: number; readonly reach: number; readonly decay: number; readonly out: number; readonly drop: number }>>> = {
  window: { power: 3.4, reach: 4.6, decay: 1.4, out: 0.45, drop: 0.7 },
  bulb: { power: 3.2, reach: 5, decay: 1.6, out: 0, drop: 0 },
};
/** A bulb whose glass is this close to the rig's point source is already lighting the set. */
const SPILL_KEY_NEAR = 0.5;

/** The facing of a practical with a yaw (a window or a sign): 0 faces +z. */
const facingOf = (p: Practical): V3 => [Math.sin(p.yaw ?? 0), 0, Math.cos(p.yaw ?? 0)];

/** Where a practical's spill light sits, or null when it throws none. Fixed per set, so the light count never changes. */
const spillOf = (p: Practical) => {
  const s = SPILL[p.kind];
  const share = p.spill ?? 1;
  if (!s || share <= 0) return null;
  const f = facingOf(p);
  const out = p.kind === "window" ? s.out : 0;
  return { at: [p.at[0] + f[0] * out, p.at[1] - s.drop, p.at[2] + f[2] * out] as V3, power: s.power * share, reach: p.spillReach ?? s.reach, decay: s.decay };
};

/**
 * A lamp-lit room seen through glass, in grey: brighter toward the top middle where the lamp
 * hangs, a darker floor band, and a gathered curtain at each side that the light comes through
 * dimmer. Multiplied by the glass colour, so off it is only a slightly uneven dark pane.
 */
const paintLitWindow = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const v = ctx.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, "rgb(214,214,214)");
  v.addColorStop(0.35, "rgb(236,236,236)");
  v.addColorStop(0.75, "rgb(200,200,200)");
  v.addColorStop(1, "rgb(150,150,150)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  const lamp = ctx.createRadialGradient(w * 0.55, h * 0.22, 0, w * 0.55, h * 0.22, w * 0.7);
  lamp.addColorStop(0, "rgba(255,255,255,0.9)");
  lamp.addColorStop(0.5, "rgba(255,255,255,0.25)");
  lamp.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 0, w, h);
  // Curtains: soft panels with a few folds, wider at the bottom where they are tied back.
  for (const side of [0, 1]) {
    for (let i = 0; i < 4; i++) {
      const top = w * (0.16 - i * 0.02);
      const bottom = w * (0.24 - i * 0.025);
      ctx.beginPath();
      const x0 = side ? w : 0;
      const dir = side ? -1 : 1;
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + dir * top, 0);
      ctx.quadraticCurveTo(x0 + dir * top * 0.7, h * 0.6, x0 + dir * bottom, h);
      ctx.lineTo(x0, h);
      ctx.closePath();
      ctx.fillStyle = `rgba(${i % 2 ? 90 : 70},${i % 2 ? 80 : 60},${i % 2 ? 70 : 50},${i === 0 ? 0.42 : 0.14})`;
      ctx.fill();
    }
  }
};

/** A thin ribbon that always faces the lens, bent from the frame number. */
const SMOKE_VERT = /* glsl */ `
uniform float uFrame;
uniform vec3 uFrom;
varying vec2 vQ;
varying vec3 vWorld;
float smokeNoise( float x ) {
	float i = floor( x );
	float f = fract( x );
	float a = fract( sin( i * 127.1 ) * 43758.5453 );
	float b = fract( sin( ( i + 1.0 ) * 127.1 ) * 43758.5453 );
	return mix( a, b, f * f * ( 3.0 - 2.0 * f ) );
}
void main() {
	float v = position.y + 0.5;
	float t = uFrame * 0.022;
	float wx = ( smokeNoise( v * 3.0 - t + 1.7 ) - 0.5 ) * 0.2 * v + ( smokeNoise( v * 8.0 - t * 1.6 + 9.0 ) - 0.5 ) * 0.06 * v;
	float wz = ( smokeNoise( v * 2.6 - t * 0.8 + 5.0 ) - 0.5 ) * 0.14 * v;
	// It leans a little as it rises.
	vec3 centre = uFrom + vec3( wx, v * 1.3, wz - v * v * 0.95 );
	float w = mix( 0.006, 0.05, v );
	vec3 right = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] );
	vec3 world = centre + right * position.x * w * 2.0;
	vQ = vec2( position.x * 2.0, v );
	vWorld = world;
	gl_Position = projectionMatrix * viewMatrix * vec4( world, 1.0 );
}
`;

export type RichCaster = {
  /** A seat or any world point: x and z place the patch. */
  readonly at: V3;
  /** Darken what is under this person. */
  readonly contact?: boolean;
  /** On the floor, not on a bench. RichSet then leaves the contact to RichFigure, which lays it under the drawn feet. */
  readonly standing?: boolean;
};

export type RichSetProps = {
  readonly set: SetDef;
  /** The frame's light. */
  readonly light: LightState;
  /** Curtain sway, world units. */
  readonly curtain: readonly [number, number];
  /** People in this shot. */
  readonly casters: readonly RichCaster[];
  /** Where this shot's fill sits. Default the set's bounce point. */
  readonly fillAt?: V3;
  /** Which light takes the figures' shadow cards this shot. The other is baked. */
  readonly keyLight?: "point" | "sky";
  /** An all-round point source, or a cone aimed by the rig. */
  readonly keyType?: "omni" | "cone";
  /** Near props and partitions for this shot only, built once from its first pose. */
  readonly extra?: (k: Kit, first: Pose) => void;
  /** The shot's first pose, handed to `extra`. */
  readonly first?: Pose;
  /** Where the lens is on this frame. */
  readonly camPos?: V3;
};

/** The painted textures, one fixed list, so hook order never changes between sets. */
const usePaintedSlots = (set: SetDef) => {
  const p = set.paint ?? {};
  const size = (slot: "decal1" | "decal2" | "decal3", w: number, h: number) => set.decalSize?.[slot] ?? ([w, h] as const);
  const d1 = size("decal1", 290, 416);
  const d2 = size("decal2", 200, 280);
  const d3 = size("decal3", 288, 400);
  return {
    wood: usePainted(512, 512, p.wood ?? paintWood),
    plaster: usePainted(1024, 1024, p.plaster ?? paintPlaster),
    floor: usePainted(512, 512, p.floor ?? ((ctx, w) => paintFloorTile(ctx, w))),
    glaze: usePainted(128, 128, p.glaze ?? paintGlaze),
    metal: usePainted(128, 128, p.metal ?? paintMetal),
    plastic: usePainted(128, 128, p.plastic ?? paintPlastic),
    cloth: usePainted(512, 512, p.cloth ?? paintCloth),
    curtain: usePainted(512, 512, p.curtain ?? paintCurtain),
    decal1: usePainted(d1[0], d1[1], p.decal1 ?? paintCalendar),
    decal2: usePainted(d2[0], d2[1], p.decal2 ?? paintPhoto),
    decal3: usePainted(d3[0], d3[1], p.decal3 ?? paintPoster),
    ware: usePainted(640, 160, p.ware ?? paintBowl),
    sky: usePainted(512, 1024, p.sky ?? paintSky),
    skyDay: usePainted(512, 1024, set.paintDaySky ?? paintDaySky),
    // Outdoors only. A room gets a speck of canvas, so it pays nothing for them.
    ground: usePainted(set.room ? 8 : 1024, set.room ? 8 : 1024, p.ground ?? paintGround),
    road: usePainted(set.room ? 8 : 1024, set.room ? 8 : 1024, p.road ?? paintRoad),
    roof: usePainted(set.room ? 8 : 512, set.room ? 8 : 512, p.roof ?? paintRoofTiles),
  };
};

/** Texture repeats on these slots. */
const REPEATING = ["wood", "plaster", "glaze", "metal", "plastic", "curtain", "cloth", "ground", "road", "roof"] as const;

/** A dark plane multiplied into the room. Output is coverage times (1 - tint), taken off what is there. */
const multiplyProps = {
  transparent: true,
  depthWrite: false,
  toneMapped: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.ZeroFactor,
  blendDst: THREE.OneMinusSrcColorFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

export const RichSet: React.FC<RichSetProps> = ({ set, light, curtain, casters, fillAt, keyLight = "point", keyType = "omni", extra, first, camPos }) => {
  const frame = useCurrentFrame();
  const gl = useThree((s) => s.gl);
  const pointLight = useRef<THREE.PointLight | THREE.SpotLight>(null);
  const skyLight = useRef<THREE.DirectionalLight>(null);
  const fillSun = useRef<THREE.DirectionalLight>(null);
  const skyMix = useRef({ value: 0 }).current;
  // Indoors in daylight the overhead fill throws each figure's silhouette too, and nothing
  // else. Its map holds only the cards, so every person is grounded however the sun falls.
  const overheadCards = Boolean(set.room) && light.skyFill > 0.01;
  const aimTarget = useMemo(() => new THREE.Object3D(), []);
  const skyTarget = useMemo(() => new THREE.Object3D(), []);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const screenHeight = useThree((s) => s.size.height);

  const skyDir = skyDirOf(set, light.skyElev);
  const skyUniform = useRef({ value: new THREE.Vector3() }).current;
  skyUniform.value.set(skyDir[0], skyDir[1], skyDir[2]);
  const pointPos = useRef({ value: new THREE.Vector3() }).current;
  pointPos.value.set(light.pointAt[0], light.pointAt[1], light.pointAt[2]);
  const formShared = useRef<RichFormShared>({
    key: { value: new THREE.Color() },
    keyFall: { value: new THREE.Vector2() },
    tones: { value: new THREE.Vector3() },
    room: { value: new THREE.Vector4(-999, 999, -999, 999) },
    ceiling: { value: 999 },
    ambient: { value: new THREE.Color() },
    glint: { value: 0 },
    mono: { value: 0 },
  }).current;
  formShared.key.value.set(light.pointColor).multiplyScalar(light.point * light.power);
  formShared.keyFall.value.set(light.pointDecay, light.pointReach);
  formShared.tones.value.set(light.formSide, light.formUnder, light.formLift);
  formShared.ambient.value.set(light.hemiSky).multiplyScalar(light.hemi);
  formShared.glint.value = light.formGlint;
  formShared.mono.value = light.setMono;
  if (set.room) {
    formShared.room.value.set(set.room.left, set.room.x, set.room.back, set.room.front);
    formShared.ceiling.value = set.room.ceiling;
  }

  const air = useMemo(() => {
    const gobo = goboGlsl(set);
    const mote = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
varying float vBeam;
${gobo}
void main() {
	vBeam = skyBeam( modelMatrix[ 3 ].xyz, 0.05 );
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`,
      fragmentShader: /* glsl */ `
uniform vec3 uColor;
varying float vBeam;
void main() {
	gl_FragColor = vec4( uColor, vBeam );
}
`,
      transparent: true,
      depthWrite: false,
      uniforms: { uColor: { value: new THREE.Color() }, uSkyDir: skyUniform },
    });
    const flame = set.practicals.find((p) => p.kind === "flame");
    const smoke = new THREE.ShaderMaterial({
      vertexShader: SMOKE_VERT,
      fragmentShader: /* glsl */ `
uniform float uOpacity;
uniform vec3 uColor;
varying vec2 vQ;
varying vec3 vWorld;
${gobo}
void main() {
	float across = 1.0 - smoothstep( 0.25, 1.0, abs( vQ.x ) );
	float along = smoothstep( 0.0, 0.04, vQ.y ) * ( 1.0 - smoothstep( 0.5, 1.0, vQ.y ) );
	float beam = skyBeam( vWorld, 0.1 );
	gl_FragColor = vec4( uColor, across * along * uOpacity * ( 0.2 + 0.8 * beam ) );
}
`,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uFrame: { value: 0 },
        uFrom: { value: new THREE.Vector3(flame?.at[0] ?? 0, (flame?.at[1] ?? 1.3) - 0.12, flame?.at[2] ?? 0) },
        uOpacity: { value: 0 },
        uColor: { value: new THREE.Color("#B8C6F2") },
        uSkyDir: skyUniform,
      },
    });
    return { mote, smoke, ribbon: new THREE.PlaneGeometry(1, 1, 1, 48) };
  }, [set, skyUniform]);

  const kit = useMemo(() => {
    const k = new Kit();
    set.build(k, set.palette);
    if (extra && first) extra(k, first);
    return { geos: k.build(), counts: k.counts(), horizon: k.horizon, marks: buildMarks(k.marks) };
    // The shot's near props are built once: `extra` is expected to be stable for a shot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set]);

  const maps = usePaintedSlots(set);
  const contact = usePainted(64, 64, paintContact);
  // A set with no ground marks pays for a speck of canvas.
  const markMap = usePainted(kit.marks ? MARK_ATLAS : 8, kit.marks ? MARK_ATLAS : 8, paintGroundMarks);
  const markMat = useMemo(() => {
    // The paint is a multiplier, not a colour: it must reach the shader as painted.
    markMap.colorSpace = THREE.NoColorSpace;
    markMap.anisotropy = 16;
    markMap.needsUpdate = true;
    return marksMaterial(markMap);
  }, [markMap]);
  const flame = usePainted(96, 192, paintFlame);
  const steam = usePainted(32, 128, paintSteam);
  const glow = usePainted(128, 128, (ctx, w) => paintGlow(ctx, w));
  const core = usePainted(64, 64, (ctx, w) => paintCore(ctx, w));
  const hasWindow = set.practicals.some((p) => p.kind === "window");
  const windowMap = usePainted(hasWindow ? 96 : 8, hasWindow ? 112 : 8, paintLitWindow);
  const spills = useMemo(() => set.practicals.flatMap((p) => {
    const s = spillOf(p);
    return s ? [{ p, s }] : [];
  }), [set]);

  const sway = useRef({ value: new THREE.Vector2() }).current;

  const materials = useMemo(() => {
    for (const name of REPEATING) {
      const t = maps[name];
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.needsUpdate = true;
    }
    contact.colorSpace = THREE.NoColorSpace;
    contact.needsUpdate = true;
    const make = (slot: RichMat, map: THREE.Texture | null) => richMaterial({ map, pointPos, formShared, ...DEFAULT_OPTS[slot], ...set.matOpts?.[slot] });
    const m: Partial<Record<RichMat, THREE.Material>> = {
      wood: make("wood", maps.wood),
      plaster: make("plaster", maps.plaster),
      floor: make("floor", maps.floor),
      glaze: make("glaze", maps.glaze),
      metal: make("metal", maps.metal),
      plastic: make("plastic", maps.plastic),
      cloth: make("cloth", maps.cloth),
      curtain: richMaterial({ map: maps.curtain, sway, pointPos, formShared, ...DEFAULT_OPTS.curtain, ...set.matOpts?.curtain }),
      paper: make("paper", null),
      decal1: make("decal1", maps.decal1),
      decal2: make("decal2", maps.decal2),
      decal3: make("decal3", maps.decal3),
      ware: make("ware", maps.ware),
      sky: richMaterial({ map: maps.sky, dayMap: maps.skyDay, dayMix: skyMix, pointPos, ...DEFAULT_OPTS.sky, ...set.matOpts?.sky }),
      glass: make("glass", null),
      ground: make("ground", maps.ground),
      road: make("road", maps.road),
      roof: make("roof", maps.roof),
    };
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set, sway, pointPos, contact]);

  const skyKey = keyLight === "sky";
  const coneKey = keyType === "cone";

  useLayoutEffect(() => {
    // The renderer stays alive across frames of a render, so this runs once per tab. The key
    // light sees the figures' cards and is drawn every frame. The other only sees the set,
    // so one pass is enough until it moves.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    const key = skyKey ? skyLight.current : pointLight.current;
    const other = skyKey ? pointLight.current : skyLight.current;
    if (other) {
      other.shadow.autoUpdate = false;
      other.shadow.needsUpdate = true;
    }
    key?.shadow.camera.layers.enable(SHADOW_CARD_LAYER);
    fillSun.current?.shadow.camera.layers.set(SHADOW_CARD_LAYER);
    skyLight.current?.shadow.camera.layers.enable(SKY_STOP_LAYER);
  }, [gl, skyKey, coneKey, overheadCards]);

  // The baked light moves when a rig changes the height of the sky or the place of the lamp.
  const bakeKey = skyKey ? light.pointAt.join() : skyDir.join();
  useLayoutEffect(() => {
    const other = skyKey ? pointLight.current : skyLight.current;
    if (other) other.shadow.needsUpdate = true;
    gl.shadowMap.needsUpdate = true;
  }, [gl, skyKey, bakeKey]);

  // Before the first draw of the frame: poses and the flame moved, so the key's map follows.
  // The chain draws the scene several times per frame; only the first pass spends this.
  useLayoutEffect(() => {
    gl.shadowMap.needsUpdate = true;
  }, [gl, frame]);

  sway.value.set(curtain[0], curtain[1]);
  // Gusts come and go, so the trees never settle into one even rhythm.
  LEAF_WIND.value.set((set.leafWind ?? 0) * (0.72 + 0.28 * Math.sin(frame * 0.019)), frame * 0.052);
  // The sky outside the bars is brighter than any paint, so it blooms.
  (materials.sky as THREE.MeshBasicMaterial).color.set(light.skyCardTint).multiplyScalar(light.skyCard);
  skyMix.value = light.skyDay;
  (materials.cloth as THREE.MeshLambertMaterial).color.setScalar(light.clothTone);
  // A curtain is the other big piece of pale cloth in a room: under a lamp it follows the table cloth, or it outshines the faces.
  (materials.curtain as THREE.MeshLambertMaterial).color.setScalar(Math.min(1, light.clothTone * 1.7));
  air.mote.uniforms.uColor.value.set("#DDE4FF").multiplyScalar(0.3 * Math.min(light.sky / 5, 1.2));
  air.smoke.uniforms.uFrame.value = frame;
  air.smoke.uniforms.uOpacity.value = light.smoke * 0.42;

  const shadowFrame = set.skyShadow ?? (set.room ? { half: [9, 8] as const, far: 32 } : OUTDOOR_SHADOW);
  // A room is centred on the world origin. Outdoors the map sits on what the lens looks at.
  const sunAim = set.room ? ([0, 0, 0] as V3) : shadowAimOf(first, set.skyShadow?.ahead ?? OUTDOOR_SHADOW.ahead);
  const sunStand = set.room ? 16 : shadowFrame.far / 2;
  skyTarget.position.set(sunAim[0], sunAim[1], sunAim[2]);
  skyTarget.updateMatrixWorld();
  const skyPos = [sunAim[0] + skyDir[0] * sunStand, sunAim[1] + skyDir[1] * sunStand, sunAim[2] + skyDir[2] * sunStand] as const;
  const skyHigh = skyDirOf(set, 0.95);
  const skyColor = useMemo(() => new THREE.Color(light.skyColor), [light.skyColor]);
  const pointColor = useMemo(() => new THREE.Color(light.pointColor), [light.pointColor]);
  const fillColor = useMemo(() => new THREE.Color(light.fillColor), [light.fillColor]);
  const contactLeft = useMemo(() => new THREE.Color(1 - light.contactTint[0], 1 - light.contactTint[1], 1 - light.contactTint[2]), [light.contactTint]);

  // The source wanders a centimetre, from the frame number, so the shadows are never quite still.
  const wander = [
    noise2D("point-wander-x", frame * 0.05, 0) * light.wander,
    noise2D("point-wander-y", frame * 0.08, 4) * light.wander * 0.5,
    noise2D("point-wander-z", frame * 0.05, 9) * light.wander,
  ] as const;
  const pointPosition = [light.pointAt[0] + wander[0], light.pointAt[1] + wander[1], light.pointAt[2] + wander[2]] as const;
  const fillPower = light.fill * (1 + (light.power - 1) * light.fillKeyed);
  const fillPosition = fillAt ?? set.bounceAt;
  // sizeAttenuation off keeps a halo one size on screen, whatever the shot's distance.
  const glowScale = (px: number) => ((px * 2) / (screenHeight / 2)) * Math.tan((camera.fov * Math.PI) / 360);

  aimTarget.position.set(light.aim[0], light.aim[1], light.aim[2]);
  aimTarget.updateMatrixWorld();

  const mainOpening = set.room ? set.openings.find((o) => !o.boarded) : undefined;

  const pointShadow = {
    "shadow-mapSize": [1024, 1024],
    "shadow-camera-near": 0.25,
    // Only used when pointReach is 0: three.js takes the shadow's far plane from the light's distance.
    "shadow-camera-far": 11,
    "shadow-bias": -0.002,
    "shadow-normalBias": 0.02,
    "shadow-radius": 4,
  } as const;

  return (
    <group>
      <hemisphereLight color={light.hemiSky} groundColor={light.hemiGround} intensity={light.hemi} />
      {coneKey ? (
        <spotLight
          ref={pointLight as React.RefObject<THREE.SpotLight>}
          position={pointPosition}
          target={aimTarget}
          color={pointColor}
          intensity={light.point * light.power}
          decay={light.pointDecay}
          distance={light.pointReach}
          angle={light.cone > 0 ? light.cone : 0.55}
          penumbra={CONE_PENUMBRA}
          castShadow
          {...pointShadow}
        />
      ) : (
        <pointLight
          ref={pointLight as React.RefObject<THREE.PointLight>}
          position={pointPosition}
          color={pointColor}
          intensity={light.point * light.power}
          decay={light.pointDecay}
          distance={light.pointReach}
          castShadow
          {...pointShadow}
        />
      )}
      {/* The fill behind what the lens looks at. */}
      <pointLight position={fillPosition as [number, number, number]} color={fillColor} intensity={fillPower} decay={2} distance={5} />
      {/* What the lit ceiling and cloth give back to the floor. No shadow: the table must not cut it. */}
      <pointLight position={set.bounceAt as [number, number, number]} color={fillColor} intensity={fillPower * BOUNCE_SHARE} decay={1.2} distance={11} />
      <hemisphereLight color={fillColor} groundColor="#000000" intensity={fillPower * FLOOR_BOUNCE_SHARE} />
      {/* Daylight filling the room from above and from the window side, so a box shows three different faces. */}
      <directionalLight
        ref={fillSun}
        position={[skyHigh[0] * 16, skyHigh[1] * 16, skyHigh[2] * 16]}
        color={skyColor}
        intensity={light.skyFill}
        castShadow={overheadCards}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowFrame.half[0]}
        shadow-camera-right={shadowFrame.half[0]}
        shadow-camera-top={shadowFrame.half[1]}
        shadow-camera-bottom={-shadowFrame.half[1]}
        shadow-camera-near={2}
        shadow-camera-far={shadowFrame.far}
        shadow-bias={-0.0003}
        shadow-radius={1.6}
      />
      <directionalLight
        ref={skyLight}
        position={skyPos}
        target={skyTarget}
        color={skyColor}
        intensity={light.sky}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowFrame.half[0]}
        shadow-camera-right={shadowFrame.half[0]}
        shadow-camera-top={shadowFrame.half[1]}
        shadow-camera-bottom={-shadowFrame.half[1]}
        shadow-camera-near={2}
        shadow-camera-far={shadowFrame.far}
        shadow-bias={-0.0007}
        shadow-normalBias={0.015}
        shadow-radius={set.room ? 2 : 3}
      />
      {set.room ? null : <OutdoorSky light={light} sun={skyDir} frame={frame} painter={set.paintClouds} horizon={kit.horizon} />}
      {[...kit.geos.entries()].map(([name, geometry]) => (
        <mesh key={name} geometry={geometry} material={materials[name]} castShadow={name !== "sky"} receiveShadow={name !== "sky"} onUpdate={(mesh) => mesh.layers.enable(1)} />
      ))}

      {/* Painted cracks, dust and stains. Before the figures, so a figure's soft edge never cuts one. */}
      {kit.marks ? <mesh geometry={kit.marks} material={markMat} renderOrder={-20} /> : null}

      {/* Boxes only the sky's shadow pass sees. */}
      {(set.skyStops ?? []).map(({ p, s }, i) => (
        <mesh key={i} position={p as [number, number, number]} castShadow onUpdate={(mesh) => mesh.layers.set(SKY_STOP_LAYER)}>
          <boxGeometry args={s as [number, number, number]} />
          <meshBasicMaterial />
        </mesh>
      ))}

      {/* Baked contact darkening where things meet the floor. */}
      {(set.contacts ?? []).map(({ p, s }, i) => (
        <mesh key={i} position={p as [number, number, number]} rotation={[-Math.PI / 2, 0, 0]} scale={[s[0], s[1], 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={contact} color={contactLeft.clone().multiplyScalar(0.9)} {...multiplyProps} />
        </mesh>
      ))}

      {/* Contact under each person. */}
      {/* Standing people get theirs from RichFigure's FootContact, under the drawn feet. */}
      {casters
        .filter((c) => c.contact && !c.standing)
        .map(({ at, standing }, i) => (
          <mesh key={i} position={[at[0], (standing ? 0 : (set.seatContact?.benchTop ?? 0)) + 0.01, at[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.62, 0.74, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={contact} color={contactLeft.clone().multiplyScalar(0.82)} {...multiplyProps} />
          </mesh>
        ))}

      {set.practicals.map((p) => (
        <PracticalLamp key={p.id} p={p} light={light} frame={frame} flame={flame} glow={glow} core={core} lens={camPos ?? first?.pos ?? [0, 1.5, 4]} wander={wander} glowScale={glowScale(p.glowPx ?? GLOW_PX[p.kind])} windowMap={windowMap} />
      ))}
      {/* What lit windows and bulbs throw on the set. Always mounted, dark when off, so the shaders never recompile. */}
      {spills.map(({ p, s }) => {
        const keyOnIt = p.kind === "bulb" && light.point * light.power > 0 && Math.hypot(light.pointAt[0] - p.at[0], light.pointAt[1] - p.at[1], light.pointAt[2] - p.at[2]) < SPILL_KEY_NEAR;
        const v = keyOnIt ? 0 : (light.lit[p.id] ?? 0) * light.power;
        return <pointLight key={`spill-${p.id}`} position={s.at as [number, number, number]} color={p.onColor ?? (p.kind === "window" ? "#FFC27E" : "#FFE2B8")} intensity={s.power * v} decay={s.decay} distance={s.reach} />;
      })}
      <mesh geometry={air.ribbon} material={air.smoke} frustumCulled={false} visible={light.smoke > 0.004} />

      {/* Steam, only seen where the point source catches it. */}
      {(set.steam ?? []).map(([x, y, z], i) => {
        const drift = noise2D(`steam-${i}`, frame * 0.018, 0);
        return (
          <mesh key={i} position={[x + drift * 0.04, y, z]}>
            <planeGeometry args={[0.16, 0.6]} />
            <meshBasicMaterial map={steam} color="#FFD5A8" transparent opacity={(0.2 + 0.05 * drift) * light.power * light.steam} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        );
      })}

      {/* Dust, seen only inside the sky's beam, drifting slowly. */}
      {mainOpening && set.room
        ? Array.from({ length: 18 }, (_, i) => {
            const o = mainOpening;
            const room = set.room as NonNullable<SetDef["room"]>;
            const n = normalAxis(o.wall);
            const a = alongAxis(o.wall);
            const toward = skyDir[n === "x" ? 0 : 2] * intoRoom(o.wall);
            if (toward >= -0.001) return null;
            const y0 = o.y0 + (o.y1 - o.y0) * (o.curtainLow + ((i * 0.77) % 1) * (1 - o.curtainLow));
            const a0 = o.a0 + 0.3 + ((i * 0.53) % 1) * (o.a1 - o.a0 - 0.6);
            const across = ((i * 0.37) % 1) * 4.4;
            const y = y0 + across * (skyDir[1] / toward) + noise2D(`dusty${i}`, frame * 0.004, i) * 0.18;
            const along = a0 + across * (skyDir[a === "x" ? 0 : 2] / toward) + noise2D(`dustz${i}`, frame * 0.004, i) * 0.1;
            const depth = wallPlane(room, o.wall) + intoRoom(o.wall) * (0.3 + across + noise2D(`dustx${i}`, frame * 0.004, i) * 0.3);
            const position: [number, number, number] = n === "x" ? [depth, y, along] : [along, y, depth];
            return (
              <mesh key={i} position={position} material={air.mote}>
                <sphereGeometry args={[0.005, 5, 5]} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

type PracticalProps = {
  readonly p: Practical;
  readonly light: LightState;
  readonly frame: number;
  readonly flame: THREE.Texture;
  readonly glow: THREE.Texture;
  readonly core: THREE.Texture;
  readonly lens: V3;
  readonly wander: readonly [number, number, number];
  readonly glowScale: number;
  readonly windowMap: THREE.Texture;
};

/** World size of a torch's core, and how close the lens may come before it fades away. */
const TORCH_CORE = 0.3;
const TORCH_NEAR: readonly [number, number] = [0.5, 1.3];

/** A torch in someone's hand. It rides the point source, a little in front of the drawing. */
const TorchCore: React.FC<{ readonly at: V3; readonly lens: V3; readonly core: THREE.Texture; readonly color: string; readonly v: number }> = ({ at, lens, core, color, v }) => {
  const toLens = new THREE.Vector3(lens[0] - at[0], lens[1] - at[1], lens[2] - at[2]);
  const near = Math.min(1, Math.max(0, (toLens.length() - TORCH_NEAR[0]) / (TORCH_NEAR[1] - TORCH_NEAR[0])));
  // Far enough in front of the billboard that the two never cut each other.
  const toward = toLens.normalize().multiplyScalar(0.22);
  return (
    <sprite position={[at[0] + toward.x, at[1] + toward.y, at[2] + toward.z]} scale={[TORCH_CORE, TORCH_CORE, 1]} visible={v >= 0.02 && near > 0} frustumCulled={false} renderOrder={10}>
      <spriteMaterial map={core} color={new THREE.Color(color).multiplyScalar(1 + v * 3)} opacity={Math.min(1, v * 2) * near} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};

/** How far above off an emitter goes at full glow. Well over the bloom threshold. */
const EMIT = 6;
/** Letters are read, not looked past, so they sit lower than a bare lamp. */
const SIGN_EMIT = 1.4;

/** Glass never takes room light: it is off-colour with one small glint, or it is the light. */
const glassColor = (off: string, on: string, v: number, emit = EMIT) => new THREE.Color(off).lerp(new THREE.Color(on).multiplyScalar(1 + v * emit), Math.min(1, v * 3));

const HaloSprite: React.FC<{ readonly at: readonly [number, number, number]; readonly glow: THREE.Texture; readonly scale: number; readonly color: string; readonly opacity: number; readonly visible: boolean }> = ({ at, glow, scale, color, opacity, visible }) => (
  <sprite position={at as [number, number, number]} scale={[scale, scale, 1]} visible={visible} frustumCulled={false}>
    <spriteMaterial map={glow} color={color} opacity={opacity} sizeAttenuation={false} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </sprite>
);

/** Letters on a clear canvas. The material colours them, so one painting serves dead glass and full glow. */
const paintSignLetters = (ctx: CanvasRenderingContext2D, w: number, h: number, text: string) => {
  ctx.clearRect(0, 0, w, h);
  let size = h * 0.72;
  ctx.font = `800 ${size}px "Baloo Two", sans-serif`;
  size *= Math.min(1, (w * 0.86) / Math.max(1, ctx.measureText(text).width));
  ctx.font = `800 ${size}px "Baloo Two", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = size * 0.05;
  ctx.fillText(text, w / 2, h * 0.54);
  ctx.strokeText(text, w / 2, h * 0.54);
};

/** A sign with letters that glow on the rig's power. Dead glass when it is off, and its panel takes the room's light. */
const SignLamp: React.FC<{ readonly p: Practical; readonly v: number; readonly glow: THREE.Texture; readonly glowScale: number }> = ({ p, v, glow, glowScale }) => {
  const [w, h] = p.size ?? [2.1, 0.86];
  const text = p.text ?? "";
  const canvasH = Math.round((1024 * h) / w);
  const letters = usePainted(1024, canvasH, (ctx, cw, ch) => paintSignLetters(ctx, cw, ch, text), { key: text });
  const on = p.onColor ?? "#5CCBFF";
  const off = p.offColor ?? "#5A5560";
  return (
    <group position={p.at as [number, number, number]} rotation={[0, p.yaw ?? 0, 0]}>
      <mesh>
        <boxGeometry args={[w, h, 0.08]} />
        <meshLambertMaterial color={p.body ?? "#2B2234"} />
      </mesh>
      <mesh position={[0, 0, 0.046]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={letters} color={glassColor(off, on, v, SIGN_EMIT)} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <HaloSprite at={[0, 0, 0.2]} glow={glow} scale={glowScale} color={on} opacity={0.32 * v} visible={v >= 0.02} />
    </group>
  );
};

/** A lit window seen from outside. Off, it is dark glass. */
const WindowLamp: React.FC<{ readonly p: Practical; readonly v: number; readonly glow: THREE.Texture; readonly glowScale: number; readonly map: THREE.Texture }> = ({ p, v, glow, glowScale, map }) => {
  const [w, h] = p.size ?? [1.16, 1.37];
  const on = p.onColor ?? "#FFC27E";
  return (
    <group position={p.at as [number, number, number]} rotation={[0, p.yaw ?? 0, 0]}>
      <mesh>
        <planeGeometry args={[w, h]} />
        {/* Off, the painted room only makes the dark pane a touch uneven, like an unlit room. */}
        <meshBasicMaterial map={map}color={glassColor(p.offColor ?? "#141A26", on, v, 0.34)} toneMapped={false} />
      </mesh>
      <HaloSprite at={[0, 0, 0.2]} glow={glow} scale={glowScale} color={on} opacity={0.2 * v} visible={v >= 0.02} />
    </group>
  );
};

/** A lamp the camera can see: a flame, a bulb, a tube, a glowing screen or a sign. */
const PracticalLamp: React.FC<PracticalProps> = ({ p, light, frame, flame, glow, core, lens, wander, glowScale, windowMap }) => {
  const v = (light.lit[p.id] ?? 0) * light.power;
  const alive = v >= 0.02;
  const [x, y, z] = p.at;
  if (p.kind === "torch") return <TorchCore at={light.pointAt} lens={lens} core={core} color={p.onColor ?? "#E8F0FF"} v={v} />;
  if (p.kind === "sign") return <SignLamp p={p} v={v} glow={glow} glowScale={glowScale} />;
  if (p.kind === "window") return <WindowLamp p={p} v={v} glow={glow} glowScale={glowScale} map={windowMap} />;
  if (p.kind === "flame") {
    const base = y - 0.42;
    return (
      <>
        <group position={[x, base, z]}>
          {p.chimney ? (
            <mesh position={[0, 0.41, 0]}>
              <cylinderGeometry args={[0.085, 0.115, 0.34, 20]} />
              <meshBasicMaterial color="#FFD7A0" transparent opacity={0.12 * v} depthWrite={false} toneMapped={false} />
            </mesh>
          ) : null}
          <group position={[wander[0], wander[1], wander[2]]}>
            <FlameSprite map={flame} frame={frame} power={v} size={light.emitterSize} visible={alive} />
          </group>
        </group>
        <HaloSprite at={[x + wander[0], y + wander[1], z + wander[2]]} glow={glow} scale={glowScale} color="#FFA65A" opacity={0.6 * v} visible={alive} />
        {/* The wick after the flame: a red point. */}
        <sprite position={[x, y - 0.13, z]} scale={[0.06, 0.06, 1]} visible={light.ember > 0.004}>
          <spriteMaterial map={glow} color={"#FF4A18"} opacity={light.ember} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      </>
    );
  }
  const off = p.offColor ?? "#302C36";
  const on = p.onColor ?? "#FFE2B8";
  const body = glassColor(off, on, v);
  if (p.kind === "screen") {
    return <HaloSprite at={p.at} glow={glow} scale={glowScale} color={on} opacity={0.5 * v} visible={alive} />;
  }
  return (
    <>
      {p.kind === "bulb" ? (
        <>
          <mesh position={[x, y, z]}>
            <sphereGeometry args={[0.1, 16, 12]} />
            <meshBasicMaterial color={body} toneMapped={false} />
          </mesh>
          <mesh position={[x, y - 0.12, z]}>
            <sphereGeometry args={[0.03, 8, 6]} />
            <meshBasicMaterial color={body} toneMapped={false} />
          </mesh>
          {/* One small glint, so a dead bulb still reads as glass. */}
          <mesh position={[x - 0.045, y + 0.05, z + 0.06]} visible={!alive}>
            <sphereGeometry args={[0.012, 6, 5]} />
            <meshBasicMaterial color={new THREE.Color(off).multiplyScalar(2.2)} toneMapped={false} />
          </mesh>
        </>
      ) : (
        <mesh position={[x, y, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 1.2, 10]} />
          <meshBasicMaterial color={body} toneMapped={false} />
        </mesh>
      )}
      <HaloSprite at={p.at} glow={glow} scale={glowScale} color={on} opacity={0.55 * v} visible={alive} />
    </>
  );
};

const FlameSprite: React.FC<{
  readonly map: THREE.Texture;
  readonly frame: number;
  readonly power: number;
  readonly size: number;
  readonly visible: boolean;
}> = ({ map, frame, power, size, visible }) => {
  const step = Math.floor(frame / 3);
  const lean = noise2D("flame-lean", step * 0.12, 0) * 0.2;
  const tall = 1 + noise2D("flame-tall", step * 0.11, 0) * 0.22;
  const wide = 1 + noise2D("flame-wide", step * 0.1, 0) * 0.12;
  const scale = (0.72 + 0.28 * power) * size;
  return (
    <sprite position={[0, 0.28, 0]} scale={[0.14 * wide * scale, 0.3 * tall * scale, 1]} center={[0.5, 0.04]} visible={visible}>
      <spriteMaterial map={map} rotation={lean} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  );
};
