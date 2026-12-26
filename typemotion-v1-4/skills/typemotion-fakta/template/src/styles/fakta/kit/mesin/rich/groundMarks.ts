import * as THREE from "three";
import type { Painter } from "./set";

/**
 * Painted detail lying on the ground: cracks, dust drifts and stains. Each mark is one flat
 * quad mapped to a cell of a painted atlas, and it MODULATES what is already drawn under it
 * (out = floor x 2 x paint): 50% grey leaves the floor alone, darker paint darkens it, lighter
 * paint lifts it. So a mark takes the floor's own colour, light and cast shadows in any rig: a
 * crack is a dark gash with a pale broken lip at noon and nearly nothing in the dark.
 *
 * A set adds marks with Kit.mark, or with crackField / dustAlongWall / groundStains in
 * parts.ts. RichSet draws them all in one draw call, before the figures. Everything is
 * painted from fixed seeds, so a render is exact.
 */

/** Cells of the atlas, 4 x 4. */
export const MARK = {
  /** Long tapering cracks with branches, 0 to 3. */
  crack: [0, 1, 2, 3],
  /** Drought mud: a few nodes where three or four cracks meet, 4 to 7. */
  crackNet: [4, 5, 6, 7],
  /** Short hairline crazing, 8 to 11. */
  hairline: [8, 9, 10, 11],
  /** Dust piled against a wall. The cell's top edge (local -z of the quad) is the wall side. 12, 13. */
  dust: [12, 13],
  /** A darker damp or oily patch. */
  stain: [14],
  /** A paler worn, swept patch. */
  scuff: [15],
} as const;

export const MARK_GRID = 4;
export const MARK_ATLAS = 2048;

export type GroundMark = {
  readonly cell: number;
  readonly centre: readonly [number, number, number];
  /** Along the quad's local x and local z, world units. */
  readonly size: readonly [number, number];
  /** Turn around y. Local x runs along (cos yaw, 0, -sin yaw). */
  readonly yaw: number;
  /** 0 nothing, 1 the paint as painted. */
  readonly strength: number;
};

const seeded = (seed: number) => {
  let s = (seed * 7919 + 104729) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

type Ctx = CanvasRenderingContext2D;

/** A grey value of the modulate paint: 0.5 leaves the floor alone. */
const grey = (v: number, a = 1) => {
  const c = Math.round(Math.min(1, Math.max(0, v)) * 255);
  return `rgba(${c},${c},${c},${a})`;
};

type Seg = { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number; readonly w: number };

/**
 * One crack: a wandering line that keeps some of its heading, thins from its root to a
 * hairline tip and throws thinner branches. Segments go into `out`; the passes paint them.
 */
const grow = (out: Seg[], r: () => number, x: number, y: number, heading: number, width: number, length: number, depth: number, box: readonly [number, number, number, number]) => {
  const stride = 5;
  const steps = Math.max(2, Math.floor(length / stride));
  let turn = 0;
  for (let i = 0; i < steps; i++) {
    turn = turn * 0.7 + (r() - 0.5) * 0.34;
    heading += turn;
    const nx = x + Math.cos(heading) * stride;
    const ny = y + Math.sin(heading) * stride;
    // Thin out near the cell's edge too, so nothing is ever cut by it.
    const edge = Math.min(nx - box[0], box[2] - nx, ny - box[1], box[3] - ny);
    if (edge < 2) break;
    const t = i / steps;
    const w = Math.max(0.45, width * Math.pow(1 - t, 0.85)) * Math.min(1, edge / 26 + 0.25);
    out.push({ x0: x, y0: y, x1: nx, y1: ny, w });
    x = nx;
    y = ny;
    if (depth > 0 && i > 2 && i < steps - 4 && r() < 0.075) {
      const side = r() < 0.5 ? -1 : 1;
      grow(out, r, x, y, heading + side * (0.55 + r() * 0.75), w * (0.5 + r() * 0.2), length * (1 - t) * (0.35 + r() * 0.35), depth - 1, box);
    }
  }
};

/** Paints a set of crack segments: a soft sunken shade, a pale broken lip, the dark gap. */
const paintCracks = (ctx: Ctx, segs: readonly Seg[], lip: number, core: number) => {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const pass = (blur: number, colour: string, width: (w: number) => number, dx = 0, dy = 0) => {
    ctx.filter = blur > 0 ? `blur(${blur}px)` : "none";
    ctx.strokeStyle = colour;
    for (const s of segs) {
      ctx.lineWidth = width(s.w);
      ctx.beginPath();
      ctx.moveTo(s.x0 + dx, s.y0 + dy);
      ctx.lineTo(s.x1 + dx, s.y1 + dy);
      ctx.stroke();
    }
  };
  // The ground sinks a little toward a crack.
  pass(6, grey(0.42, 0.6), (w) => w * 5 + 8);
  // The broken edge is dry and pale, and stands a hair proud.
  pass(1.6, grey(0.5 + 0.17 * lip, 0.9), (w) => w * 2.2 + 3.2, -0.8, -1);
  // The gap: dark, darkest where it is widest.
  pass(0.5, grey(0.5 - 0.5 * core, 0.6), (w) => w * 1.35 + 0.6);
  pass(0, grey(0.07 + 0.2 * (1 - core)), (w) => w);
  ctx.filter = "none";
};

const blob = (ctx: Ctx, x: number, y: number, rx: number, ry: number, v: number, a: number, blur: number) => {
  ctx.filter = `blur(${blur}px)`;
  ctx.fillStyle = grey(v, a);
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.filter = "none";
};

const paintCell = (ctx: Ctx, cell: number, x0: number, y0: number, S: number) => {
  const r = seeded(31 + cell * 17);
  const m = S * 0.06;
  const box = [x0 + m, y0 + m, x0 + S - m, y0 + S - m] as const;
  const cx = x0 + S / 2;
  const cy = y0 + S / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0 + 2, y0 + 2, S - 4, S - 4);
  ctx.clip();
  const segs: Seg[] = [];
  if ((MARK.crack as readonly number[]).includes(cell)) {
    // One long crack through the cell, both ways from its root, with branches.
    const a = r() * Math.PI;
    const w = 5 + r() * 2.2;
    const ox = cx + (r() - 0.5) * S * 0.12;
    const oy = cy + (r() - 0.5) * S * 0.12;
    grow(segs, r, ox, oy, a, w, S * (0.38 + r() * 0.1), 2, box);
    grow(segs, r, ox, oy, a + Math.PI + (r() - 0.5) * 0.5, w * 0.8, S * (0.3 + r() * 0.12), 2, box);
    if (r() < 0.6) grow(segs, r, ox, oy, a + Math.PI / 2 + (r() - 0.5) * 0.8, w * 0.55, S * 0.2, 1, box);
    paintCracks(ctx, segs, 1, 1);
  } else if ((MARK.crackNet as readonly number[]).includes(cell)) {
    // Mud dries into plates: a few nodes, each with three arms near 120 degrees apart.
    const nodes = 2 + Math.floor(r() * 2);
    for (let n = 0; n < nodes; n++) {
      const nx = cx + (r() - 0.5) * S * 0.42;
      const ny = cy + (r() - 0.5) * S * 0.42;
      const base = r() * Math.PI * 2;
      const arms = r() < 0.75 ? 3 : 4;
      for (let i = 0; i < arms; i++) {
        const heading = base + (i * Math.PI * 2) / arms + (r() - 0.5) * 0.5;
        grow(segs, r, nx, ny, heading, 3.6 + r() * 1.8, S * (0.16 + r() * 0.2), 1, box);
      }
    }
    paintCracks(ctx, segs, 0.9, 0.9);
  } else if ((MARK.hairline as readonly number[]).includes(cell)) {
    const count = 5 + Math.floor(r() * 5);
    for (let i = 0; i < count; i++) {
      grow(segs, r, x0 + m * 2 + r() * (S - m * 4), y0 + m * 2 + r() * (S - m * 4), r() * Math.PI * 2, 1.6 + r() * 1.2, S * (0.1 + r() * 0.18), 1, box);
    }
    paintCracks(ctx, segs, 0.6, 0.6);
  } else if ((MARK.dust as readonly number[]).includes(cell)) {
    // Fine dust banks up at the foot of a wall and thins away from it in a ragged edge.
    // Fades out at the left and right of the cell, so drifts laid end to end overlap without a seam.
    const sideFade = (x: number) => Math.min(1, Math.max(0, (Math.min(x - x0, x0 + S - x) - m) / (S * 0.22)));
    for (let i = 0; i < 260; i++) {
      const x = x0 + m + r() * (S - 2 * m);
      const t = Math.pow(r(), 1.8);
      const y = y0 + m * 0.6 + t * S * 0.62;
      const rad = (8 + r() * 26) * (1 - t * 0.5);
      blob(ctx, x, y, rad * 1.8, rad * 0.8, 0.6 + r() * 0.06, (0.1 + r() * 0.12) * (1 - t * 0.8) * sideFade(x), 6);
    }
    for (let i = 0; i < 900; i++) {
      const x = x0 + m + r() * (S - 2 * m);
      const t = Math.pow(r(), 1.4);
      const y = y0 + m * 0.6 + t * S * 0.7;
      ctx.fillStyle = r() < 0.6 ? grey(0.64, 0.35 * (1 - t) * sideFade(x)) : grey(0.4, 0.22 * (1 - t) * sideFade(x));
      ctx.fillRect(x, y, 1 + r() * 1.5, 1 + r() * 1.5);
    }
  } else if ((MARK.stain as readonly number[]).includes(cell)) {
    for (let i = 0; i < 14; i++) {
      const a = r() * Math.PI * 2;
      const d = r() * S * 0.2;
      blob(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, S * (0.06 + r() * 0.1), S * (0.05 + r() * 0.07), 0.38 + r() * 0.06, 0.35, 10);
    }
  } else {
    // A scuffed, swept patch: paler, in streaks one way.
    for (let i = 0; i < 40; i++) {
      const x = cx + (r() - 0.5) * S * 0.6;
      const y = cy + (r() - 0.5) * S * 0.4;
      blob(ctx, x, y, S * (0.06 + r() * 0.08), S * (0.012 + r() * 0.02), 0.58 + r() * 0.04, 0.3, 4);
    }
  }
  ctx.restore();
};

/** The whole atlas. Neutral grey everywhere a cell paints nothing. */
export const paintGroundMarks: Painter = (ctx, w, h) => {
  ctx.filter = "none";
  ctx.fillStyle = grey(0.5);
  ctx.fillRect(0, 0, w, h);
  const S = w / MARK_GRID;
  for (let cell = 0; cell < MARK_GRID * MARK_GRID; cell++) {
    paintCell(ctx, cell, (cell % MARK_GRID) * S, Math.floor(cell / MARK_GRID) * (h / MARK_GRID), S);
  }
};

/** All of a set's marks as one geometry: position, atlas uv and strength. Null when there are none. */
export const buildMarks = (marks: readonly GroundMark[]): THREE.BufferGeometry | null => {
  if (marks.length === 0) return null;
  const position: number[] = [];
  const uv: number[] = [];
  const strength: number[] = [];
  const index: number[] = [];
  // Half a texel in from the cell edge, so a mip never reads the neighbour.
  const inset = 0.5 / (MARK_ATLAS / MARK_GRID);
  marks.forEach((m, i) => {
    const c = Math.cos(m.yaw);
    const s = Math.sin(m.yaw);
    const col = m.cell % MARK_GRID;
    const row = Math.floor(m.cell / MARK_GRID);
    for (const [cu, cv] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ] as const) {
      const lx = (cu - 0.5) * m.size[0];
      const lz = (cv - 0.5) * m.size[1];
      position.push(m.centre[0] + lx * c + lz * s, m.centre[1], m.centre[2] - lx * s + lz * c);
      const tu = inset + cu * (1 - 2 * inset);
      const tv = inset + cv * (1 - 2 * inset);
      // Canvas y runs down and the texture is flipped, so local -z (cv 0) is the cell's top edge.
      uv.push((col + tu) / MARK_GRID, 1 - (row + tv) / MARK_GRID);
      strength.push(m.strength);
    }
    const b = i * 4;
    index.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aStrength", new THREE.Float32BufferAttribute(strength, 1));
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
};

/**
 * The modulate material. gain scales every mark toward neutral (0 off, 1 as painted), for a
 * rig or a set that wants its ground calmer.
 */
export const marksMaterial = (map: THREE.Texture) =>
  new THREE.ShaderMaterial({
    uniforms: { uMap: { value: map }, uGain: { value: 1 } },
    vertexShader: /* glsl */ `
attribute float aStrength;
varying vec2 vUv;
varying float vStrength;
void main() {
	vUv = uv;
	vStrength = aStrength;
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`,
    fragmentShader: /* glsl */ `
uniform sampler2D uMap;
uniform float uGain;
varying vec2 vUv;
varying float vStrength;
void main() {
	vec3 paint = mix( vec3( 0.5 ), texture2D( uMap, vUv ).rgb, clamp( vStrength * uGain, 0.0, 1.0 ) );
	gl_FragColor = vec4( paint, 1.0 );
}
`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    // dst x src + src x dst: twice the floor times the paint.
    blendSrc: THREE.DstColorFactor,
    blendDst: THREE.SrcColorFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
