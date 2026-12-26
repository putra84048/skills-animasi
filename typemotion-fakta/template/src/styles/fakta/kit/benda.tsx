import { useLayoutEffect, useRef } from "react";
import { font, INK } from "./gaya";

/**
 * Props for the kelapa video, drawn in the Polos ink style: the young coconut (whole, trimmed,
 * opened, its cut top), the golok, the plastic cup of es kelapa, a bandage, the journal, a
 * clipboard, an empty box, an empty bottle, the cut-open coconut with its lock, drops and
 * sparkles. Each draw function fills W x H of its canvas.
 */
type C = CanvasRenderingContext2D;

const ink = (c: C, w: number, color = INK) => {
  c.lineWidth = w;
  c.strokeStyle = color;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.stroke();
};

/** Runs a drawing in a box of size bw x bh units scaled to the canvas, centred. */
const fit = (c: C, W: number, H: number, bw: number, bh: number, fn: () => void) => {
  const s = Math.min(W / bw, H / bh);
  c.save();
  c.translate((W - bw * s) / 2, (H - bh * s) / 2);
  c.scale(s, s);
  fn();
  c.restore();
};

/* ------------------------------------------------------------------ coconut */

/**
 * A young green coconut seen from the side, 100 x 120 units, bottom at y 116.
 * state: "whole" (brown star cap), "cut" (trimmed white cone top), "open" (top sliced off:
 * a white rim and clear water showing). `shine` 0..1 adds a sparkle on the shell.
 */
export const drawNut = (state: "whole" | "cut" | "open", shine = 0) => (c: C, W: number, H: number) =>
  fit(c, W, H, 100, 120, () => {
    // Husk body.
    c.beginPath();
    c.moveTo(50, 116);
    c.bezierCurveTo(10, 116, 4, 82, 8, 62);
    c.bezierCurveTo(12, 40, 26, 30, 50, 28);
    c.bezierCurveTo(74, 30, 88, 40, 92, 62);
    c.bezierCurveTo(96, 82, 90, 116, 50, 116);
    c.closePath();
    const g = c.createLinearGradient(10, 0, 92, 0);
    g.addColorStop(0, "#4E8E2F");
    g.addColorStop(0.45, "#7DBB45");
    g.addColorStop(1, "#5C9A36");
    c.fillStyle = g;
    c.fill();
    // Ridges.
    c.save();
    c.clip();
    c.strokeStyle = "rgba(30,60,20,0.25)";
    c.lineWidth = 3;
    for (const x of [30, 50, 70]) {
      c.beginPath();
      c.moveTo(x, 30);
      c.quadraticCurveTo(x + (x - 50) * 0.4, 75, x, 116);
      c.stroke();
    }
    c.fillStyle = "rgba(255,255,255,0.22)";
    c.beginPath();
    c.ellipse(30, 60, 8, 18, -0.3, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.beginPath();
    c.moveTo(50, 116);
    c.bezierCurveTo(10, 116, 4, 82, 8, 62);
    c.bezierCurveTo(12, 40, 26, 30, 50, 28);
    c.bezierCurveTo(74, 30, 88, 40, 92, 62);
    c.bezierCurveTo(96, 82, 90, 116, 50, 116);
    ink(c, 5);
    if (state === "whole") {
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        const r = k % 2 ? 7 : 14;
        c.lineTo(50 + Math.cos(a) * r, 29 + Math.sin(a) * r * 0.4);
      }
      c.closePath();
      c.fillStyle = "#7A5230";
      c.fill();
      ink(c, 3);
    } else if (state === "cut") {
      c.beginPath();
      c.moveTo(22, 38);
      c.lineTo(42, 6);
      c.lineTo(58, 6);
      c.lineTo(78, 38);
      c.quadraticCurveTo(50, 46, 22, 38);
      c.closePath();
      c.fillStyle = "#F3EBD3";
      c.fill();
      ink(c, 5);
      c.beginPath();
      c.moveTo(34, 26);
      c.lineTo(46, 8);
      ink(c, 3, "rgba(160,140,100,0.6)");
    } else {
      // Opened: the cut face, white flesh ring round clear water.
      c.beginPath();
      c.ellipse(50, 32, 32, 9, 0, 0, Math.PI * 2);
      c.fillStyle = "#F7F2E2";
      c.fill();
      ink(c, 5);
      c.beginPath();
      c.ellipse(50, 32, 20, 5.5, 0, 0, Math.PI * 2);
      c.fillStyle = "#CFEFF7";
      c.fill();
      ink(c, 3);
      c.fillStyle = "rgba(255,255,255,0.8)";
      c.beginPath();
      c.ellipse(44, 31, 6, 1.6, 0, 0, Math.PI * 2);
      c.fill();
    }
    if (shine > 0.01) sparkle(c, 74, 52, 16 * shine);
  });
export const NUT_ASPECT = 120 / 100;

/** The sliced-off cut top, flying. 60 x 50. */
export const drawFlap = (c: C, W: number, H: number) =>
  fit(c, W, H, 60, 50, () => {
    c.beginPath();
    c.moveTo(6, 40);
    c.lineTo(22, 6);
    c.lineTo(38, 6);
    c.lineTo(54, 40);
    c.quadraticCurveTo(30, 48, 6, 40);
    c.closePath();
    c.fillStyle = "#F3EBD3";
    c.fill();
    ink(c, 4);
    c.beginPath();
    c.ellipse(30, 40, 24, 5, 0, 0, Math.PI * 2);
    c.fillStyle = "#7DBB45";
    c.fill();
    ink(c, 3);
  });

/** A four-point sparkle. */
export const sparkle = (c: C, x: number, y: number, r: number) => {
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x + r * 0.15, y - r * 0.15, x + r, y);
  c.quadraticCurveTo(x + r * 0.15, y + r * 0.15, x, y + r);
  c.quadraticCurveTo(x - r * 0.15, y + r * 0.15, x - r, y);
  c.quadraticCurveTo(x - r * 0.15, y - r * 0.15, x, y - r);
  c.fillStyle = "#FFFFFF";
  c.fill();
  ink(c, Math.max(2, r * 0.18));
};
export const drawSparkle = (c: C, W: number, H: number) => fit(c, W, H, 100, 100, () => sparkle(c, 50, 50, 44));

/* ------------------------------------------------------------------ golok */

/**
 * A golok, its grip at the canvas centre and the blade out to the right (canvas 2L wide, so a
 * Billboard rolled round the hand swings the blade round the grip). 240 x 60 units.
 */
export const drawGolok = (c: C, W: number, H: number) =>
  fit(c, W, H, 240, 60, () => {
    // Grip: wood, from x 96 to 132.
    c.beginPath();
    c.roundRect(92, 22, 44, 16, 7);
    c.fillStyle = "#8A5A3C";
    c.fill();
    ink(c, 4);
    for (const x of [104, 116]) {
      c.beginPath();
      c.moveTo(x, 23);
      c.lineTo(x, 37);
      ink(c, 2, "rgba(40,20,10,0.5)");
    }
    // Blade: straight back, belly widening to a broad tip.
    c.beginPath();
    c.moveTo(134, 24);
    c.lineTo(222, 18);
    c.quadraticCurveTo(236, 22, 232, 40);
    c.quadraticCurveTo(190, 50, 134, 38);
    c.closePath();
    const g = c.createLinearGradient(0, 18, 0, 48);
    g.addColorStop(0, "#9FA8B2");
    g.addColorStop(0.55, "#E8EEF3");
    g.addColorStop(1, "#B9C3CC");
    c.fillStyle = g;
    c.fill();
    ink(c, 4);
    c.beginPath();
    c.moveTo(140, 36);
    c.quadraticCurveTo(190, 44, 228, 37);
    ink(c, 2, "rgba(255,255,255,0.9)");
  });
export const GOLOK_ASPECT = 60 / 240;

/* ------------------------------------------------------------------ cup */

/**
 * A clear plastic cup of es kelapa: water to `level` (0..1), ice cubes, white coconut flesh
 * strips, a striped straw (`straw` 0 none, 1 in the cup). 80 x 120 units, bottom at 116.
 */
export const drawCup = (level: number, straw = 1, pourIn = 0) => (c: C, W: number, H: number) =>
  fit(c, W, H, 80, 130, () => {
    c.translate(0, 10);
    const top = 14;
    const bot = 116;
    const xl = (y: number) => 8 + ((y - top) / (bot - top)) * 8;
    const xr = (y: number) => 72 - ((y - top) / (bot - top)) * 8;
    if (straw > 0) {
      c.save();
      c.translate(50, 70);
      c.rotate(0.2);
      c.beginPath();
      c.roundRect(-4, -78, 8, 96, 3);
      c.fillStyle = "#FFFFFF";
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = "#E4572E";
      for (let k = 0; k < 8; k++) c.fillRect(-6, -78 + k * 12, 12, 5);
      c.restore();
      ink(c, 3);
      c.restore();
    }
    // Water.
    const wy = bot - (bot - top - 6) * Math.max(0, Math.min(1, level));
    if (level > 0.01) {
      c.beginPath();
      c.moveTo(xl(wy), wy);
      c.lineTo(xr(wy), wy);
      c.lineTo(xr(bot), bot);
      c.lineTo(xl(bot), bot);
      c.closePath();
      c.fillStyle = "rgba(214,240,236,0.92)";
      c.fill();
      // Ice and flesh.
      const cubes = [[22, 0.3], [44, 0.18], [36, 0.55], [56, 0.42]];
      for (const [x, f] of cubes) {
        const y = wy + 6 + f * (bot - wy - 14);
        if (y > bot - 8) continue;
        c.beginPath();
        c.roundRect(x - 7, y - 7, 14, 14, 3);
        c.fillStyle = "rgba(255,255,255,0.85)";
        c.fill();
        ink(c, 2, "rgba(120,170,190,0.9)");
      }
      c.beginPath();
      c.moveTo(18, bot - 10);
      c.quadraticCurveTo(30, bot - 20, 46, bot - 12);
      ink(c, 5, "#FFFDF4");
      c.beginPath();
      c.moveTo(xl(wy) + 2, wy);
      c.lineTo(xr(wy) - 2, wy);
      ink(c, 2.5, "rgba(90,160,170,0.9)");
    }
    if (pourIn > 0) {
      c.beginPath();
      c.moveTo(40, -10);
      c.quadraticCurveTo(42, wy * 0.5, 40, wy);
      ink(c, 7 * pourIn, "rgba(200,238,245,0.95)");
    }
    // The cup: clear plastic with a rim.
    c.beginPath();
    c.moveTo(xl(top), top);
    c.lineTo(xl(bot), bot);
    c.quadraticCurveTo(40, bot + 4, xr(bot), bot);
    c.lineTo(xr(top), top);
    c.fillStyle = "rgba(235,248,255,0.25)";
    c.fill();
    ink(c, 4.5);
    c.beginPath();
    c.ellipse(40, top, 32, 4, 0, 0, Math.PI * 2);
    ink(c, 4);
    c.fillStyle = "rgba(255,255,255,0.6)";
    c.fillRect(14, 24, 5, 70);
  });
export const CUP_ASPECT = 130 / 80;

/* ------------------------------------------------------------------ ward props */

/** A bandage wrapped round a forearm, a strip of tape across. 80 x 50. */
export const drawBandage = (c: C, W: number, H: number) =>
  fit(c, W, H, 80, 50, () => {
    c.beginPath();
    c.roundRect(6, 8, 68, 34, 12);
    c.fillStyle = "#FFFFFF";
    c.fill();
    ink(c, 4);
    for (const x of [22, 38, 54]) {
      c.beginPath();
      c.moveTo(x, 10);
      c.lineTo(x + 6, 40);
      ink(c, 2, "rgba(150,150,150,0.6)");
    }
    c.save();
    c.translate(40, 25);
    c.rotate(-0.4);
    c.beginPath();
    c.roundRect(-30, -6, 60, 12, 3);
    c.fillStyle = "#F2E2B8";
    c.fill();
    ink(c, 2.5);
    c.restore();
  });

/** The journal, open: 240 x 160. `closed` shows the cover only. */
export const drawJournal = (open: number) => (c: C, W: number, H: number) =>
  fit(c, W, H, 240, 160, () => {
    if (open < 0.5) {
      c.beginPath();
      c.roundRect(60, 8, 124, 146, 8);
      c.fillStyle = "#1F4E8C";
      c.fill();
      ink(c, 5);
      c.fillStyle = "#FFFFFF";
      c.font = `800 15px ${font}`;
      c.textAlign = "center";
      c.fillText("JURNAL", 122, 44);
      c.fillText("KEDOKTERAN", 122, 62);
      c.fillText("DARURAT", 122, 80);
      c.fillStyle = "#FFD21F";
      c.font = `800 22px ${font}`;
      c.fillText("2000", 122, 132);
      c.fillStyle = "#FFFFFF";
      c.font = `800 11px ${font}`;
      c.fillText("AMERIKA", 122, 104);
      return;
    }
    // Two pages.
    c.beginPath();
    c.moveTo(120, 14);
    c.quadraticCurveTo(64, 4, 8, 14);
    c.lineTo(8, 150);
    c.quadraticCurveTo(64, 140, 120, 152);
    c.quadraticCurveTo(176, 140, 232, 150);
    c.lineTo(232, 14);
    c.quadraticCurveTo(176, 4, 120, 14);
    c.closePath();
    c.fillStyle = "#FFFDF6";
    c.fill();
    ink(c, 5);
    c.beginPath();
    c.moveTo(120, 14);
    c.lineTo(120, 152);
    ink(c, 3);
    c.fillStyle = "#1F4E8C";
    c.font = `800 13px ${font}`;
    c.textAlign = "left";
    c.fillText("JURNAL KEDOKTERAN", 18, 34);
    c.fillText("DARURAT · 2000", 18, 50);
    for (let k = 0; k < 6; k++) {
      c.beginPath();
      c.moveTo(18, 66 + k * 13);
      c.lineTo(108 - (k % 3) * 12, 66 + k * 13);
      ink(c, 3, "rgba(60,60,70,0.35)");
    }
    // Right page: a sketch of a coconut on a drip stand.
    c.beginPath();
    c.moveTo(150, 140);
    c.lineTo(150, 36);
    c.lineTo(168, 36);
    ink(c, 3, "#5A6270");
    c.beginPath();
    c.ellipse(170, 56, 14, 16, 0, 0, Math.PI * 2);
    c.fillStyle = "#7DBB45";
    c.fill();
    ink(c, 3);
    c.beginPath();
    c.moveTo(170, 72);
    c.quadraticCurveTo(178, 110, 214, 120);
    ink(c, 2.5, "#4A9BC9");
    c.beginPath();
    c.arc(212, 60, 9, 0, Math.PI * 2);
    ink(c, 3, "#2E9E4F");
    c.beginPath();
    c.moveTo(207, 60);
    c.lineTo(211, 64);
    c.lineTo(218, 55);
    ink(c, 3, "#2E9E4F");
  });

/** A clipboard with lines and a green tick drawn to `tick` (0..1). 120 x 160. */
export const drawClipboard = (tick: number) => (c: C, W: number, H: number) =>
  fit(c, W, H, 120, 160, () => {
    c.beginPath();
    c.roundRect(8, 14, 104, 140, 8);
    c.fillStyle = "#B98A5B";
    c.fill();
    ink(c, 5);
    c.beginPath();
    c.roundRect(18, 26, 84, 118, 4);
    c.fillStyle = "#FFFFFF";
    c.fill();
    ink(c, 3);
    c.beginPath();
    c.roundRect(40, 6, 40, 18, 5);
    c.fillStyle = "#C9CED6";
    c.fill();
    ink(c, 4);
    for (let k = 0; k < 5; k++) {
      c.beginPath();
      c.moveTo(28, 44 + k * 14);
      c.lineTo(88 - (k % 2) * 16, 44 + k * 14);
      ink(c, 3, "rgba(60,60,70,0.35)");
    }
    if (tick > 0) {
      const pts: [number, number][] = [[34, 118], [52, 134], [92, 96]];
      const L1 = 24;
      const L2 = 56;
      const d = tick * (L1 + L2);
      c.beginPath();
      c.moveTo(...pts[0]);
      if (d < L1) c.lineTo(pts[0][0] + (pts[1][0] - pts[0][0]) * (d / L1), pts[0][1] + (pts[1][1] - pts[0][1]) * (d / L1));
      else {
        c.lineTo(...pts[1]);
        const u = (d - L1) / L2;
        c.lineTo(pts[1][0] + (pts[2][0] - pts[1][0]) * u, pts[1][1] + (pts[2][1] - pts[1][1]) * u);
      }
      ink(c, 10, "#2E9E4F");
    }
  });

/** An empty cardboard box marked INFUS, open at the top. 140 x 110. */
export const drawBox = (c: C, W: number, H: number) =>
  fit(c, W, H, 140, 110, () => {
    c.beginPath();
    c.moveTo(12, 30);
    c.lineTo(128, 30);
    c.lineTo(122, 104);
    c.lineTo(18, 104);
    c.closePath();
    c.fillStyle = "#D9A86A";
    c.fill();
    ink(c, 5);
    c.beginPath();
    c.moveTo(12, 30);
    c.lineTo(0, 8);
    c.lineTo(40, 14);
    c.lineTo(50, 30);
    c.moveTo(128, 30);
    c.lineTo(140, 8);
    c.lineTo(100, 14);
    c.lineTo(90, 30);
    c.fillStyle = "#C99558";
    c.fill();
    ink(c, 4);
    c.fillStyle = "#D7261E";
    c.font = `800 26px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("INFUS", 70, 70);
  });

/** An empty water bottle. 50 x 130. */
export const drawBottle = (c: C, W: number, H: number) =>
  fit(c, W, H, 50, 130, () => {
    c.beginPath();
    c.moveTo(18, 6);
    c.lineTo(32, 6);
    c.lineTo(32, 22);
    c.quadraticCurveTo(46, 30, 46, 46);
    c.lineTo(46, 120);
    c.quadraticCurveTo(25, 128, 4, 120);
    c.lineTo(4, 46);
    c.quadraticCurveTo(4, 30, 18, 22);
    c.closePath();
    c.fillStyle = "rgba(220,240,255,0.55)";
    c.fill();
    ink(c, 4);
    c.beginPath();
    c.roundRect(15, 0, 20, 9, 3);
    c.fillStyle = "#2E86AB";
    c.fill();
    ink(c, 3);
    c.beginPath();
    c.roundRect(4, 62, 42, 26, 2);
    c.fillStyle = "#3C8DDE";
    c.fill();
    ink(c, 3);
  });

/** A water drop. 40 x 56. */
export const drawDrop = (c: C, W: number, H: number) =>
  fit(c, W, H, 40, 56, () => {
    c.beginPath();
    c.moveTo(20, 4);
    c.quadraticCurveTo(38, 30, 34, 40);
    c.arc(20, 38, 14, 0.15, Math.PI - 0.15);
    c.quadraticCurveTo(2, 30, 20, 4);
    c.fillStyle = "#BDEBFF";
    c.fill();
    ink(c, 4);
    c.beginPath();
    c.ellipse(15, 36, 3, 6, -0.3, 0, Math.PI * 2);
    c.fillStyle = "#FFFFFF";
    c.fill();
  });

/** A small padlock, the shackle closing as shut goes 0 to 1. 80 x 100. */
export const lock = (c: C, x: number, y: number, s: number, shut: number) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const lift = (1 - shut) * 16;
  c.beginPath();
  c.moveTo(-18, 0 - lift);
  c.lineTo(-18, -22 - lift);
  c.arc(0, -22 - lift, 18, Math.PI, 0);
  c.lineTo(18, 0 - lift * (shut > 0.95 ? 0 : 1));
  ink(c, 9);
  c.beginPath();
  c.moveTo(-18, 0 - lift);
  c.lineTo(-18, -22 - lift);
  c.arc(0, -22 - lift, 18, Math.PI, 0);
  c.lineTo(18, 0 - lift * (shut > 0.95 ? 0 : 1));
  ink(c, 4.5, "#C9CED6");
  c.beginPath();
  c.roundRect(-28, -4, 56, 44, 8);
  c.fillStyle = "#F2C14E";
  c.fill();
  ink(c, 5);
  c.beginPath();
  c.arc(0, 14, 5, 0, Math.PI * 2);
  c.moveTo(0, 16);
  c.lineTo(0, 28);
  ink(c, 4);
  c.restore();
};

/**
 * The coconut cut open down the middle: the green husk, the fibrous layer, the brown shell, the
 * white flesh, the clear water inside (its surface sloshing with `t`). A lock on top shuts
 * with `shut`; `tags` 0..2 floats little bubbles reading "kalium" and "mineral". 300 x 340.
 */
export const drawCutaway = (t: number, shut: number, tags: number, labels: number) => (c: C, W: number, H: number) =>
  fit(c, W, H, 300, 340, () => {
    const cx = 150;
    const cy = 200;
    const layer = (rx: number, ry: number, fill: string, w = 5) => {
      c.beginPath();
      c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      c.fillStyle = fill;
      c.fill();
      ink(c, w);
    };
    layer(140, 132, "#6FAE3E", 6);
    c.beginPath();
    c.ellipse(cx, cy, 140, 132, 0, 0, Math.PI * 2);
    c.save();
    c.clip();
    c.fillStyle = "rgba(255,255,255,0.15)";
    c.beginPath();
    c.ellipse(cx - 70, cy - 60, 30, 50, -0.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
    layer(124, 116, "#E7CFA0", 4);
    // Fibres.
    for (let k = 0; k < 28; k++) {
      const a = (k / 28) * Math.PI * 2;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * 100, cy + Math.sin(a) * 92);
      c.lineTo(cx + Math.cos(a + 0.05) * 120, cy + Math.sin(a + 0.05) * 112);
      ink(c, 2, "rgba(150,110,60,0.55)");
    }
    layer(98, 92, "#6B4226", 5);
    layer(88, 82, "#FFFBF0", 4);
    // Water, sloshing.
    c.save();
    c.beginPath();
    c.ellipse(cx, cy, 74, 68, 0, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = "#DDF3FA";
    c.fillRect(0, 0, 300, 340);
    const surf = cy - 40;
    c.beginPath();
    c.moveTo(cx - 80, surf);
    for (let x = -80; x <= 80; x += 8) c.lineTo(cx + x, surf + Math.sin(x * 0.06 + t * 6) * 4);
    c.lineTo(cx + 80, cy + 80);
    c.lineTo(cx - 80, cy + 80);
    c.closePath();
    c.fillStyle = "#9FDCF2";
    c.fill();
    for (let k = 0; k < 5; k++) {
      const bx = cx - 40 + k * 20;
      const by = cy + 50 - ((t * 40 + k * 23) % 80);
      c.beginPath();
      c.arc(bx, by, 4, 0, Math.PI * 2);
      ink(c, 2, "rgba(255,255,255,0.9)");
    }
    c.restore();
    c.beginPath();
    c.ellipse(cx, cy, 74, 68, 0, 0, Math.PI * 2);
    ink(c, 4);
    // Little tags floating in the water.
    const tag = (txt: string, x: number, y: number, s: number) => {
      if (s <= 0) return;
      c.save();
      c.translate(x, y + Math.sin(t * 4 + x) * 3);
      c.scale(s, s);
      c.font = `800 18px ${font}`;
      const w = c.measureText(txt).width + 18;
      c.beginPath();
      c.roundRect(-w / 2, -14, w, 28, 14);
      c.fillStyle = "#FFFFFF";
      c.fill();
      ink(c, 3.5);
      c.fillStyle = "#1F4E8C";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(txt, 0, 1);
      c.restore();
    };
    tag("kalium", cx - 18, cy + 8, Math.min(1, tags));
    tag("mineral", cx + 14, cy + 42, Math.max(0, Math.min(1, tags - 1)));
    // Layer labels.
    if (labels > 0) {
      c.save();
      c.globalAlpha = Math.min(1, labels);
      c.font = `800 17px ${font}`;
      c.textBaseline = "middle";
      const lab = (txt: string, x0: number, y0: number, x1: number, y1: number) => {
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        ink(c, 3);
        const w = c.measureText(txt).width + 14;
        c.beginPath();
        c.roundRect(x1 - (x1 < cx ? w : 0), y1 - 13, w, 26, 6);
        c.fillStyle = INK;
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.textAlign = "left";
        c.fillText(txt, x1 - (x1 < cx ? w : 0) + 7, y1 + 1);
      };
      lab("sabut", cx + 120, cy + 70, cx + 136, cy + 118);
      lab("batok", cx - 92, cy + 40, cx - 118, cy + 118);
      c.restore();
    }
    // The lock on top.
    if (shut >= 0) lock(c, cx, 56, 0.95, shut);
  });

/* ------------------------------------------------------------------ placing on the frame */

/** A canvas drawing laid on the frame (screen space) at x, y (its centre). */
export const Flat: React.FC<{ x: number; y: number; w: number; h: number; scale?: number; rot?: number; opacity?: number; draw: (c: CanvasRenderingContext2D, W: number, H: number) => void; k: string }> = ({ x, y, w, h, scale = 1, rot = 0, opacity = 1, draw, k }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, w, h);
    draw(c, w, h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, w, h]);
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, opacity, transform: `scale(${scale}) rotate(${rot}rad)` }} />;
};
/** A fist with the thumb up, in a skin colour. 100 x 110. */
export const drawThumb = (skin: string) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const s = Math.min(W / 100, H / 110);
  c.save();
  c.scale(s, s);
  const ink = (w: number) => {
    c.lineWidth = w;
    c.strokeStyle = "#1E1412";
    c.lineJoin = "round";
    c.lineCap = "round";
    c.stroke();
  };
  c.beginPath();
  c.roundRect(34, 8, 26, 50, 13);
  c.fillStyle = skin;
  c.fill();
  ink(7);
  c.beginPath();
  c.roundRect(14, 44, 66, 56, 22);
  c.fillStyle = skin;
  c.fill();
  ink(7);
  for (const y of [60, 74, 88]) {
    c.beginPath();
    c.moveTo(54, y);
    c.lineTo(76, y);
    ink(4);
  }
  c.restore();
};
/** A pointing hand (index finger out to the right). 110 x 70. */
export const drawPoint = (skin: string) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const s = Math.min(W / 110, H / 70);
  c.save();
  c.scale(s, s);
  const ink = (w: number) => {
    c.lineWidth = w;
    c.strokeStyle = "#1E1412";
    c.lineJoin = "round";
    c.lineCap = "round";
    c.stroke();
  };
  c.beginPath();
  c.roundRect(40, 20, 64, 20, 10);
  c.fillStyle = skin;
  c.fill();
  ink(6);
  c.beginPath();
  c.arc(34, 38, 26, 0, Math.PI * 2);
  c.fillStyle = skin;
  c.fill();
  ink(6);
  c.restore();
};
/** Two forearms crossed in a firm X (sleeves at the outer ends, fists at the tips). 200 x 160. */
export const drawXArms = (skin: string, sleeve: string) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const s = Math.min(W / 200, H / 160);
  c.save();
  c.scale(s, s);
  const ink = (w: number) => {
    c.lineWidth = w;
    c.strokeStyle = "#1E1412";
    c.lineJoin = "round";
    c.lineCap = "round";
    c.stroke();
  };
  for (const dir of [1, -1]) {
    c.save();
    c.translate(100, 82);
    c.rotate(dir * 0.72);
    c.beginPath();
    c.roundRect(-92, -15, 150, 30, 15);
    c.fillStyle = skin;
    c.fill();
    ink(6);
    c.beginPath();
    c.roundRect(-96, -19, 46, 38, 12);
    c.fillStyle = sleeve;
    c.fill();
    ink(6);
    c.beginPath();
    c.arc(66, 0, 21, 0, Math.PI * 2);
    c.fillStyle = skin;
    c.fill();
    ink(6);
    c.restore();
  }
  c.restore();
};

/* ------------------------------------------------------------------ snack: bungkus, keripik, truk */

/** Campur dua warna hex (u 0..1). */
const mix = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(",")})`;
};

/** Satu keripik (cakram bergelombang) di (x, y) berjari-jari r, diputar a. `tengik` 0..1 = kusam kehijauan + bintik; `retak` 0..1 = garis patah. */
export const keripik = (c: C, x: number, y: number, r: number, a = 0, tengik = 0, retak = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const warna = tengik > 0 ? mix("#F2B840", "#9A8A4A", tengik) : "#F2B840";
  c.beginPath();
  for (let i = 0; i <= 18; i++) {
    const t = (i / 18) * Math.PI * 2;
    const rr = r * (1 + Math.sin(t * 5) * 0.06);
    const px = Math.cos(t) * rr;
    const py = Math.sin(t) * rr * 0.78;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = warna;
  c.fill();
  ink(c, Math.max(2, r * 0.09));
  c.strokeStyle = tengik > 0 ? "rgba(80,70,30,0.5)" : "rgba(190,120,30,0.55)";
  c.lineWidth = Math.max(1.5, r * 0.06);
  for (let i = -1; i <= 1; i++) {
    c.beginPath();
    c.moveTo(-r * 0.6, i * r * 0.28);
    c.quadraticCurveTo(0, i * r * 0.28 - r * 0.15, r * 0.6, i * r * 0.28);
    c.stroke();
  }
  if (tengik > 0.2) {
    c.fillStyle = `rgba(90,80,40,${0.6 * tengik})`;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.arc(Math.cos(i * 2.1) * r * 0.45, Math.sin(i * 1.7) * r * 0.35, r * 0.08, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (retak > 0) {
    c.beginPath();
    c.moveTo(-r * 0.1, -r * 0.8);
    c.lineTo(r * 0.12 * retak, -r * 0.1);
    c.lineTo(-r * 0.15, r * 0.3 * retak);
    c.lineTo(r * 0.05, r * 0.78);
    ink(c, Math.max(2, r * 0.07));
  }
  c.restore();
};

/** Remah keripik: serpihan kecil acak di sekitar (x, y), selebar `lebar`. */
export const remah = (c: C, x: number, y: number, lebar: number, n = 14, seed = 1) => {
  for (let i = 0; i < n; i++) {
    const r1 = Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    const r2 = Math.abs(Math.sin(i * 39.346 + seed * 11.135) * 24634.6345) % 1;
    c.save();
    c.translate(x + (r1 - 0.5) * lebar, y + (r2 - 0.5) * lebar * 0.4);
    c.rotate(r1 * 6);
    c.beginPath();
    c.moveTo(-lebar * 0.05, 0);
    c.lineTo(0, -lebar * 0.04 - r2 * lebar * 0.03);
    c.lineTo(lebar * 0.05, lebar * 0.01);
    c.closePath();
    c.fillStyle = "#F2B840";
    c.fill();
    ink(c, 2);
    c.restore();
  }
};

export type OpsiBungkus = {
  /** 1 = gembung berisi gas, 0 = biasa, -1 = vakum (plastik menempel, keriput). */
  readonly gembung?: number;
  /** Tinggi tumpukan keripik di dalam 0..1 (terlihat bila `tembus`). */
  readonly isi?: number;
  /** Potongan tembus pandang: dinding depan dibuka, isi terlihat. */
  readonly tembus?: boolean;
  /** Keripik di dalam remuk 0..1. */
  readonly remuk?: number;
  /** Diremas tangan 0..1: lekukan + kerutan. */
  readonly remas?: number;
  /** Sobek di atas. */
  readonly buka?: boolean;
  /** Warna gas di ruang kosong (mis. "rgba(120,180,255,0.35)" untuk nitrogen). */
  readonly gas?: string;
  readonly warna?: string;
  readonly merek?: string;
  /** Keripik tengik 0..1. */
  readonly tengik?: number;
  /** Fase guncangan isi (detik), 0 = diam. */
  readonly goyang?: number;
};

/**
 * Bungkus keripik makro, 200 x 260 unit (merek fiktif "KRIPIKU"). Untuk `<Flat>` atau kartu di set.
 *   drawBungkus({ gembung: 1 })                                   gembung, label terlihat
 *   drawBungkus({ gembung: 1, tembus: true, isi: 0.45, gas: "rgba(120,180,255,0.35)" })  potongan isi + gas
 *   drawBungkus({ gembung: -1, tembus: true, remuk: 1 })          vakum, keripik remuk
 */
export const drawBungkus = (o: OpsiBungkus = {}) => (c: C, W: number, H: number) =>
  fit(c, W, H, 200, 260, () => {
    const g = o.gembung ?? 0.6;
    const remas = o.remas ?? 0;
    const warna = o.warna ?? "#D8322A";
    const top = 22;
    const bot = 242;
    const L = 30 - Math.max(0, g) * 14 + remas * 18;
    const R = 170 + Math.max(0, g) * 14 - remas * 18;
    const bulge = g >= 0 ? 10 + g * 22 - remas * 30 : -8;
    const path = () => {
      c.beginPath();
      if (o.buka) {
        c.moveTo(L + 6, top + 14);
        for (let i = 0; i <= 8; i++) c.lineTo(L + 6 + ((R - L - 12) * i) / 8, top + 14 + (i % 2 ? -12 : 6));
      } else {
        c.moveTo(L + 4, top);
        for (let i = 0; i <= 12; i++) c.lineTo(L + 4 + ((R - L - 8) * i) / 12, top + (i % 2 ? 7 : 0));
      }
      if (g >= 0) c.quadraticCurveTo(R + bulge, 130 + remas * 20, R - 2, bot - 14);
      else for (let i = 1; i <= 8; i++) c.lineTo(R - 4 + Math.sin(i * 2.3) * 9, top + 14 + ((bot - top - 28) * i) / 8);
      for (let i = 0; i <= 12; i++) c.lineTo(R - 4 - ((R - L - 8) * i) / 12, bot - (i % 2 ? 7 : 0));
      if (g >= 0) c.quadraticCurveTo(L - bulge, 130 - remas * 20, L + 4, o.buka ? top + 14 : top);
      else for (let i = 7; i >= 0; i--) c.lineTo(L + 4 + Math.sin(i * 1.7) * 9, top + 14 + ((bot - top - 28) * i) / 8);
      c.closePath();
    };
    path();
    c.fillStyle = warna;
    c.fill();
    if (o.tembus) {
      c.save();
      path();
      c.clip();
      const x0 = L + 14;
      const y0 = top + 26;
      const w0 = R - L - 28;
      const h0 = bot - top - 52;
      c.fillStyle = "#F6EEE0";
      c.fillRect(x0, y0, w0, h0);
      const isi = o.isi ?? 0.5;
      const yIsi = bot - 30 - (bot - top - 60) * isi;
      if (o.gas) {
        c.fillStyle = o.gas;
        c.fillRect(x0, y0, w0, yIsi - y0);
      }
      const remuk = o.remuk ?? 0;
      const gy = o.goyang ?? 0;
      const n = Math.round(10 + isi * 16);
      for (let i = 0; i < n; i++) {
        const r1 = Math.abs(Math.sin(i * 7.13) * 1000) % 1;
        const r2 = Math.abs(Math.sin(i * 3.71 + 1) * 1000) % 1;
        const x = L + 26 + r1 * (R - L - 52);
        const y = yIsi + 12 + r2 * Math.max(4, bot - 40 - yIsi) + (gy ? Math.sin(gy * 18 + i) * 5 : 0);
        if (remuk > 0.5 && i % 2) remah(c, x, y, 34, 5, i);
        else keripik(c, x, y, (remuk > 0.5 ? 11 : 17) * (0.85 + r2 * 0.3), r1 * 3 + gy * 2, o.tengik ?? 0, remuk > 0.2 ? remuk : 0);
      }
      if (remuk > 0.3) remah(c, (L + R) / 2, bot - 38, R - L - 50, Math.round(remuk * 22), 3);
      c.restore();
      c.strokeStyle = "rgba(255,255,255,0.75)";
      c.lineWidth = 4;
      c.setLineDash([10, 8]);
      c.strokeRect(x0, y0, w0, h0);
      c.setLineDash([]);
    } else {
      c.beginPath();
      c.ellipse(100, 140, (R - L) * 0.34, 44, -0.06, 0, Math.PI * 2);
      c.fillStyle = "#FFD21F";
      c.fill();
      ink(c, 5);
      keripik(c, 100, 154, 20, 0.3);
      c.fillStyle = INK;
      c.textAlign = "center";
      c.font = `800 ${24 - remas * 6}px ${font}, Arial Black, sans-serif`;
      c.fillText(o.merek ?? "KRIPIKU", 100, 126);
    }
    path();
    ink(c, 7);
    c.fillStyle = "rgba(0,0,0,0.18)";
    if (!o.buka) c.fillRect(L + 8, top + 6, R - L - 16, 12);
    c.fillRect(L + 8, bot - 18, R - L - 16, 12);
    c.beginPath();
    c.moveTo(L + 18, top + 40);
    c.quadraticCurveTo(L + 6 - Math.max(0, bulge) * 0.4, 110, L + 16, 170);
    ink(c, 7, "rgba(255,255,255,0.55)");
    if (remas > 0 || g < 0) {
      const k = Math.max(remas, -g);
      for (let i = 0; i < Math.round(4 + k * 8); i++) {
        const x = L + 20 + ((i * 37) % (R - L - 40));
        const y = top + 34 + ((i * 53) % (bot - top - 70));
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 14, y + 10 - (i % 3) * 8);
        c.lineTo(x + 6, y + 22);
        ink(c, 3, "rgba(20,14,12,0.45)");
      }
    }
  });

/**
 * Truk boks tampak samping menghadap kanan, 520 x 260 unit (roda di y 218). `t` = detik (roda
 * berputar), `muatan` = tulisan di boks. Pasang sebagai kartu `hadap` tetap yang bergerak di jalan.
 */
export const drawTruk = (t: number, muatan = "KRIPIKU") => (c: C, W: number, H: number) =>
  fit(c, W, H, 520, 260, () => {
    c.beginPath();
    c.roundRect(14, 22, 330, 178, 10);
    c.fillStyle = "#F4F2EA";
    c.fill();
    ink(c, 7);
    c.fillStyle = "#D8322A";
    c.fillRect(20, 150, 318, 18);
    c.beginPath();
    c.ellipse(180, 92, 120, 48, -0.05, 0, Math.PI * 2);
    c.fillStyle = "#FFD21F";
    c.fill();
    ink(c, 5);
    c.fillStyle = "#D8322A";
    c.textAlign = "center";
    c.font = `800 46px ${font}, Arial Black, sans-serif`;
    c.fillText(muatan, 180, 108);
    keripik(c, 290, 70, 20, 0.4);
    c.beginPath();
    c.moveTo(352, 200);
    c.lineTo(352, 62);
    c.lineTo(430, 62);
    c.quadraticCurveTo(470, 66, 490, 128);
    c.lineTo(504, 140);
    c.lineTo(504, 200);
    c.closePath();
    c.fillStyle = "#2E6FD8";
    c.fill();
    ink(c, 7);
    c.beginPath();
    c.moveTo(372, 78);
    c.lineTo(428, 78);
    c.quadraticCurveTo(458, 82, 474, 126);
    c.lineTo(372, 126);
    c.closePath();
    c.fillStyle = "#BFE0F6";
    c.fill();
    ink(c, 5);
    c.beginPath();
    c.arc(412, 112, 20, Math.PI, 0);
    c.fillStyle = "#C8956A";
    c.fill();
    ink(c, 4);
    c.beginPath();
    c.arc(412, 100, 21, Math.PI, 0);
    c.fillStyle = "#F2B33D";
    c.fill();
    ink(c, 4);
    c.fillStyle = INK;
    c.beginPath();
    c.arc(422, 110, 3, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.roundRect(492, 150, 14, 18, 4);
    c.fillStyle = "#FFF2B0";
    c.fill();
    ink(c, 4);
    c.fillStyle = "#3A3A40";
    c.fillRect(352, 196, 160, 14);
    c.fillRect(14, 196, 340, 10);
    for (const x of [86, 250, 440]) {
      c.beginPath();
      c.arc(x, 218, 34, 0, Math.PI * 2);
      c.fillStyle = "#22222A";
      c.fill();
      ink(c, 6);
      c.beginPath();
      c.arc(x, 218, 16, 0, Math.PI * 2);
      c.fillStyle = "#C8CDD4";
      c.fill();
      ink(c, 4);
      for (let i = 0; i < 3; i++) {
        const a = t * 9 + (i * Math.PI * 2) / 3;
        c.beginPath();
        c.moveTo(x, 218);
        c.lineTo(x + Math.cos(a) * 15, 218 + Math.sin(a) * 15);
        ink(c, 4);
      }
    }
  });

/**
 * Truk boks tampak DEPAN (cocok untuk layar tegak: truk datang ke arah kamera), 300 x 330 unit,
 * ban di y 310. `t` = detik (sopir bergoyang, lampu berkedip halus), `kaget` 0..1 = sopir kaget.
 * Pasang sebagai kartu yang selalu menghadap kamera, geser `at` z per waktu + `roll` untuk guncangan.
 */
export const drawTrukDepan = (t: number, kaget = 0, muatan = "KRIPIKU") => (c: C, W: number, H: number) =>
  fit(c, W, H, 300, 330, () => {
    // Boks muatan di belakang kabin (lebih lebar, lebih tinggi).
    c.beginPath();
    c.roundRect(14, 8, 272, 150, 10);
    c.fillStyle = "#F4F2EA";
    c.fill();
    ink(c, 7);
    c.fillStyle = "#D8322A";
    c.fillRect(20, 112, 260, 16);
    c.fillStyle = "#D8322A";
    c.textAlign = "center";
    c.font = `800 40px ${font}, Arial Black, sans-serif`;
    c.fillText(muatan, 150, 70);
    keripik(c, 246, 40, 16, 0.4);
    // Kabin.
    c.beginPath();
    c.roundRect(40, 120, 220, 168, 18);
    c.fillStyle = "#2E6FD8";
    c.fill();
    ink(c, 7);
    // Kaca depan + sopir memegang setir.
    c.beginPath();
    c.roundRect(58, 134, 184, 74, 10);
    c.fillStyle = "#BFE0F6";
    c.fill();
    ink(c, 5);
    const gx = Math.sin(t * 11) * 3;
    c.beginPath();
    c.arc(118 + gx, 186, 24, Math.PI, 0);
    c.fillStyle = "#C8956A";
    c.fill();
    ink(c, 4);
    c.beginPath();
    c.arc(118 + gx, 172, 25, Math.PI, 0);
    c.fillStyle = "#F2B33D";
    c.fill();
    ink(c, 4);
    c.fillStyle = INK;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(118 + gx + s * 9, 184 - kaget * 2, 3 + kaget * 3, 0, Math.PI * 2);
      c.fill();
    }
    c.beginPath();
    c.ellipse(170, 200, 30, 8, 0, 0, Math.PI * 2);
    ink(c, 5);
    c.strokeStyle = "rgba(255,255,255,0.65)";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(200, 142);
    c.lineTo(176, 200);
    c.stroke();
    // Gril, lampu, bumper, plat.
    c.fillStyle = "#1E2E4E";
    c.fillRect(100, 222, 100, 34);
    c.strokeStyle = "#8AA0C8";
    c.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(104, 228 + i * 8);
      c.lineTo(196, 228 + i * 8);
      c.stroke();
    }
    for (const x of [72, 228]) {
      c.beginPath();
      c.arc(x, 238, 16, 0, Math.PI * 2);
      c.fillStyle = "#FFF2B0";
      c.fill();
      ink(c, 4);
    }
    c.beginPath();
    c.roundRect(30, 266, 240, 22, 8);
    c.fillStyle = "#3A3A40";
    c.fill();
    ink(c, 5);
    c.beginPath();
    c.roundRect(122, 268, 56, 18, 3);
    c.fillStyle = "#F4F2EA";
    c.fill();
    ink(c, 3);
    // Ban.
    for (const x of [64, 236]) {
      c.beginPath();
      c.roundRect(x - 22, 284, 44, 34, 10);
      c.fillStyle = "#22222A";
      c.fill();
      ink(c, 5);
    }
  });
