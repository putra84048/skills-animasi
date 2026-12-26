// DrawnScenes - a worked example of drawing what the podcast scene kit lacks (podcast-kit.md, "When the kit has no
// picture for it"). The clip: "anak kecil punya mimpi... saya pengen jadi dokter, pilot... astronot... gue pengen naik
// ke atas sana, lihat luasnya alam semesta". The kit has a ward, a city and children, but no doctor, no cockpit, no
// astronaut, no space, no rocket, no galaxy, so they are drawn here in the kit's look (INK silhouettes, one visible
// light, a glow behind the figure, the top third calm for the line) and used in the Plate shots like kit parts:
//
//   "custom_components": ["/abs/path/work/<id>/components/DrawnScenes.jsx"],
//   {"type": "Plate", "start": "w:5-0.1", "end": "w:26e+0.55", "shots": [
//     {"scene": "school", "lead": {"text": "lu kecil ditanya", "at": "w:6"}, "word": "jadi apa?", "wordAt": "w:11"},
//     {"at": "w:18-0.1", "scene": {"set": "ward", "time": "night", "who": [{"pose": "PoseDoctor", "x": 0.55, "s": 1.6}],
//       "props": [{"name": "glow", "x": 0.55, "color": "#CFE8F0", "op": 0.28, "r": 300, "back": true}]},
//      "lead": {"text": "saya pengen jadi", "at": "w:18"}, "word": "dokter", "wordAt": "w:21"},
//     {"at": "w:26-0.12", "scene": {"set": "SetCockpit", "who": [{"pose": "back", "x": 0.27, "hat": "police"}, {"pose": "back", "x": 0.73, "hat": "police"}],
//       "props": [{"name": "glow", "x": 0.27, "y": 1640, "r": 170, "color": "#5FC8E8", "op": 0.35, "back": true},
//                 {"name": "glow", "x": 0.73, "y": 1640, "r": 170, "color": "#5FC8E8", "op": 0.35, "back": true}]},
//      "word": "pilot", "wordAt": "w:26"}]},
//   {"type": "Plate", "start": "w:39-0.15", "end": "w:55e+0.1", "shots": [
//     {"scene": {"set": "SetSpace", "who": [{"pose": "PoseAstronaut", "x": 0.5, "y": 1400, "s": 1.7}],
//       "props": [{"name": "glow", "x": 0.5, "y": 1330, "r": 300, "color": "#8FC8FF", "op": 0.2, "back": true}]},
//      "word": "astronot", "wordAt": "w:39", "tail": {"text": "mungkin itu mimpinya", "at": "w:40"}},
//     {"at": "w:43-0.1", "scene": {"set": "city", "time": "night", "who": [{"pose": "PoseGaze", "x": 0.3, "s": 1.2}],
//       "props": [{"name": "PropMoon", "x": 0.74, "y": 900, "back": true}, {"name": "PropMeteor", "x0": 180, "y0": 760, "at": 1.4, "back": true}]},
//      "lead": {"text": "mimpi jadi astronot", "at": "w:43"}, "word": "belum gue bunuh", "wordAt": "w:50"}]},
//   {"type": "Plate", "start": "w:68-0.1", "end": "w:85e+0.3", "shots": [
//     {"draw": "DrawLaunch", "lead": {"text": "gue pengen", "at": "w:68"}, "word": "naik ke atas sana", "wordAt": "w:70"},
//     {"at": "w:80-0.15", "draw": "DrawUniverse", "lead": {"text": "luasnya", "at": "w:80"}, "word": "alam semesta", "wordAt": "w:81",
//      "tail": {"text": "seperti apa", "at": "w:84"}}]}
//
// Copy the approach, not the pictures: every clip names its own places and things.
import React from 'react';
import {Fig, LIMBS, Sky, Stars, INK, hash, cl, clamp, lerp, qOut} from '../../lib/kit.js';

// ------------------------------------------------------------------ poses
// a doctor: white coat (a longer, flared torso with a pale lapel), stethoscope, a clipboard at the chest
export const PoseDoctor = {H: 296, head: [50, 20], draw: () => (
  <>
    {LIMBS.head}
    {LIMBS.leg(-1)}{LIMBS.leg(1)}
    <rect x="45" y="33" width="10" height="10" />
    <path d="M27 50 Q30 42 42 41 L58 41 Q70 42 73 50 L82 214 L18 214 Z" />
    <path d="M44 42 L50 74 L56 42" stroke="#CFE8F0" strokeWidth="2" fill="none" opacity=".55" />
    <path d="M73 52 L82 214" stroke="#CFE8F0" strokeWidth="2" opacity=".35" />
    {LIMBS.arm(-1)}
    <path d="M70 52 L84 110 L58 118 L56 108 L74 102 L64 60 Z" />
    <rect x="46" y="82" width="32" height="42" rx="3" fill="#D9E4E8" transform="rotate(-8 62 103)" />
    <path d="M40 44 Q34 78 44 96 M60 44 Q66 78 56 96 M44 96 Q50 106 56 96" stroke="#9FB4C4" strokeWidth="3" fill="none" />
    <circle cx="50" cy="104" r="5" fill="#9FB4C4" />
  </>
)};

// someone standing still with the head tilted back, hands in the pockets: looking up at the sky
export const PoseGaze = {H: 296, head: [56, 16], draw: () => (
  <>
    <ellipse cx="56" cy="17" rx="13" ry="17" transform="rotate(32 54 30)" />
    <rect x="45" y="33" width="11" height="10" />
    <path d="M28 50 Q30 42 42 41 L58 41 Q70 42 72 50 L75 150 L25 150 Z" />
    <path d="M30 148 L70 148 L66 170 L34 170Z" />
    <path d="M28 50 L16 104 L30 132 L38 124 L28 102 L36 64 Z" />
    <path d="M72 50 L84 104 L70 132 L62 124 L72 102 L64 64 Z" />
    {LIMBS.leg(-1)}{LIMBS.leg(1)}
  </>
)};

// an astronaut floating: helmet with a gold visor, backpack, thick limbs; rim light from the sun on the right
export const PoseAstronaut = {H: 296, head: [50, 22], float: true, draw: (a, o) => {
  const d = o.d || 0, r = Math.sin(d * 0.55 + 0.6) * 7, dy = Math.sin(d * 0.8) * 10;
  return (
    <g transform={`translate(0 ${dy.toFixed(1)}) rotate(${r.toFixed(2)} 50 150)`}>
      <rect x="14" y="52" width="72" height="96" rx="14" />
      <path d="M26 56 Q28 46 42 46 L58 46 Q72 46 74 56 L78 156 Q78 166 68 166 L32 166 Q22 166 22 156 Z" />
      <path d="M26 58 Q8 70 2 108 Q0 122 10 124 Q18 124 20 112 Q24 88 36 76 Z" />
      <path d="M74 58 Q96 64 106 96 Q110 110 100 114 Q92 116 88 104 Q82 84 66 76 Z" />
      <circle cx="10" cy="126" r="9" /><circle cx="101" cy="112" r="9" />
      <path d="M30 160 Q24 210 30 246 Q32 262 26 282 L46 286 Q50 262 48 244 Q48 210 52 166 Z" />
      <path d="M52 166 Q60 210 66 236 Q70 254 78 272 L96 264 Q86 244 84 228 Q80 200 72 160 Z" />
      <rect x="22" y="278" width="28" height="14" rx="5" />
      <rect x="76" y="262" width="26" height="14" rx="5" transform="rotate(-24 89 269)" />
      <circle cx="50" cy="24" r="25" />
      <ellipse cx="53" cy="25" rx="17" ry="13" fill="#D9904E" opacity=".92" />
      <path d="M42 18 Q50 13 60 16" stroke="#FFE2B8" strokeWidth="3" fill="none" />
      <path d="M74 25 Q74 0 50 -1 M76 60 Q80 110 78 156 M106 96 Q110 110 100 114" stroke="#EAF0FF" strokeWidth="2.5" fill="none" opacity=".5" />
      <rect x="40" y="80" width="20" height="14" rx="2" fill="#0E1620" />
      <circle cx="45" cy="87" r="2.2" fill="#7FE0A8" opacity={0.5 + 0.5 * Math.sin(d * 3)} /><circle cx="55" cy="87" r="2.2" fill="#FF6A4A" />
    </g>
  );
}};

// ------------------------------------------------------------------ props
// a full moon with its halo; y = the moon's centre
export const PropMoon = ({x = 800, y = 860, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r="260" fill="#CFE0FF" opacity=".12" filter="url(#scB40)" />
    <circle r="74" fill="#EDE8DA" />
    <circle cx="-22" cy="-14" r="15" fill="#D2CCBC" /><circle cx="18" cy="20" r="10" fill="#D2CCBC" /><circle cx="26" cy="-22" r="7" fill="#D6D0C0" />
  </g>
);
// a shooting star crossing the sky once (from x0, y0, starting at `at` seconds)
export const PropMeteor = ({x0 = 260, y0 = 640, at = 0.5, d}) => {
  const u = clamp((d - at) / 0.9);
  if (u <= 0 || u >= 1) return null;
  const x = x0 + u * 520, y = y0 + u * 230, op = Math.sin(Math.PI * u);
  return <line x1={x - 150} y1={y - 66} x2={x} y2={y} stroke="#F4F8FF" strokeWidth="3" strokeLinecap="round" opacity={op} />;
};

// ------------------------------------------------------------------ sets
// a cockpit at night, seen from behind the pilots: the sky and a city far below through the windshield (banking
// slowly), the overhead panel, the glowing instrument panel; the seat backs are drawn in front of the pilots
export const SetCockpit = ({d}) => {
  const bank = Math.sin(d * 0.45) * 2.4;
  const panes = 'M60 470 L515 400 L515 1170 L30 1170 Z M565 400 L1020 470 L1050 1170 L565 1170 Z';
  return {floor: 1720, s: 2.2, x: 0.5, back: (
    <>
      <defs><clipPath id="mmPanes"><path d={panes} /></clipPath></defs>
      <rect width="1080" height="1920" fill="#030406" />
      <g clipPath="url(#mmPanes)">
        <g transform={`rotate(${bank.toFixed(2)} 540 960)`}>
          <Sky id="mmCkSky" time="night" y0={-200} y1={980} />
          <rect x="-200" y="700" width="1480" height="280" fill="#2A3A58" opacity=".55" filter="url(#scB40)" />
          <Stars d={d} n={70} h={900} seed={140} />
          <circle cx="800" cy="860" r="30" fill="#EDE8DA" /><circle cx="800" cy="860" r="130" fill="#CFE0FF" opacity=".14" filter="url(#scB40)" />
          <rect x="-200" y="980" width="1480" height="500" fill="#05070B" />
          {Array.from({length: 150}, (_, k) => {
            const yy = 990 + hash(k + 400) ** 1.6 * 190, xx = -150 + hash(k + 500) * 1380;
            return <circle key={k} cx={xx} cy={yy} r={0.8 + (yy - 980) / 120} fill={hash(k + 600) > 0.3 ? '#FFC77A' : '#CFE0FF'} opacity={0.35 + 0.5 * hash(k + 700)} />;
          })}
          <ellipse cx="540" cy="1000" rx="700" ry="40" fill="#FFB86A" opacity=".16" filter="url(#scB30)" />
        </g>
      </g>
      <path d={panes} fill="none" stroke="#0B0F14" strokeWidth="16" />
      {[[120, 220], [300, 190], [480, 175], [660, 175], [840, 190], [1000, 220]].map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r="5" fill={k % 2 ? '#FFB45A' : '#7FE0A8'} opacity={0.5 + 0.4 * Math.sin(d * 1.3 + k)} />
      ))}
      <path d="M0 1200 Q540 1120 1080 1200 L1080 1920 L0 1920 Z" fill="#06080B" />
      <path d="M0 1200 Q540 1120 1080 1200" stroke="#1A222C" strokeWidth="6" fill="none" />
      {[90, 330, 600, 840].map((x, k) => (
        <g key={k}>
          <rect x={x} y="1240" width="160" height="120" rx="6" fill="#0C2230" />
          <rect x={x} y="1240" width="160" height="120" rx="6" fill="#5FC8E8" opacity=".1" />
          <path d={Array.from({length: 9}, (_, i) => `${i ? 'L' : 'M'}${x + 12 + i * 17} ${1310 + Math.sin(i * 0.9 + d * 1.6 + k) * 20}`).join(' ')} stroke={k % 2 ? '#7FE0A8' : '#5FC8E8'} strokeWidth="3" fill="none" />
        </g>
      ))}
      <rect x="0" y="1180" width="1080" height="260" fill="#5FC8E8" opacity=".08" filter="url(#scB40)" />
    </>
  ), front: (
    <>
      {[0.27, 0.73].map((x, k) => (
        <path key={k} d={`M${x * 1080 - 170} 1920 L${x * 1080 - 150} 1580 Q${x * 1080} 1550 ${x * 1080 + 150} 1580 L${x * 1080 + 170} 1920 Z`} fill={INK} />
      ))}
      {[0.27, 0.73].map((x, k) => (
        <path key={k} d={`M${x * 1080 - 150} 1580 Q${x * 1080} 1550 ${x * 1080 + 150} 1580`} stroke="#1E2A36" strokeWidth="4" fill="none" />
      ))}
    </>
  )};
};

// space: stars, a faint Milky Way, the sun's flare at the right, the Earth's lit curve along the bottom
export const SetSpace = ({d}) => ({floor: 1420, s: 1.35, x: 0.5, back: (
  <>
    <defs>
      <linearGradient id="mmSpace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#010205" /><stop offset="1" stopColor="#060A16" /></linearGradient>
      <radialGradient id="mmEarth" cx="0.62" cy="0.1" r="0.7"><stop offset="0" stopColor="#3C6E9E" /><stop offset="0.45" stopColor="#173250" /><stop offset="1" stopColor="#040A14" /></radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#mmSpace)" />
    <ellipse cx="540" cy="760" rx="900" ry="120" fill="#8A7FB8" opacity=".12" filter="url(#scB40)" transform="rotate(-28 540 760)" />
    <Stars d={d} n={190} h={1920} seed={210} />
    <circle cx="930" cy="790" r="300" fill="#FFE2B8" opacity=".16" filter="url(#scB40)" />
    <circle cx="930" cy="790" r="26" fill="#FFF6E6" />
    <circle cx="540" cy="3020" r="1380" fill="url(#mmEarth)" />
    <g opacity=".22">
      {Array.from({length: 26}, (_, k) => {
        const u = (hash(k + 900) + d * 0.004) % 1, ang = Math.PI * (1.18 + u * 0.64);
        const rr = 1380 - 20 - hash(k + 950) * 160;
        return <ellipse key={k} cx={540 + Math.cos(ang) * rr} cy={3020 + Math.sin(ang) * rr} rx={40 + hash(k) * 70} ry="9" fill="#EAF0FF" transform={`rotate(${(ang * 180 / Math.PI + 90).toFixed(1)} ${(540 + Math.cos(ang) * rr).toFixed(1)} ${(3020 + Math.sin(ang) * rr).toFixed(1)})`} />;
      })}
    </g>
    <circle cx="540" cy="3020" r="1384" fill="none" stroke="#8FC8FF" strokeWidth="14" opacity=".55" filter="url(#scB8)" />
    <circle cx="540" cy="3020" r="1380" fill="none" stroke="#CFE8FF" strokeWidth="3" opacity=".8" />
  </>
)});

// ------------------------------------------------------------------ whole pictures
// a rocket lifting off at dusk, watched by a child from a hill: smoke rolls out, the flame lights everything orange
export const DrawLaunch = ({d}) => {
  const u = clamp((d - 0.35) / 2.2), lift = 400 * u * u;
  const ramp = clamp((d - 0.3) / 0.4), shake = 3 * ramp * Math.sin(d * 47), flick = 1 + 0.12 * Math.sin(d * 37) + 0.08 * Math.sin(d * 61);
  const rx = 540, base = 1500 - lift;
  return (
    <g transform={`translate(${shake.toFixed(2)} ${(shake * 0.6).toFixed(2)})`}>
      <Sky id="mmLnSky" time="dusk" y1={1520} />
      <circle cx="300" cy="1380" r="90" fill="#F6C27A" opacity=".55" filter="url(#scB30)" />
      <rect x="-20" y="1500" width="1120" height="420" fill="#120C0A" />
      <rect x="640" y="900" width="34" height="600" fill="#0B0807" />
      {Array.from({length: 12}, (_, k) => <path key={k} d={`M640 ${910 + k * 50} L674 ${935 + k * 50} M674 ${910 + k * 50} L640 ${935 + k * 50}`} stroke="#0B0807" strokeWidth="4" />)}
      <rect x="600" y="1060" width="44" height="10" fill="#0B0807" opacity={1 - ramp} />
      {/* the steam trail under the rising rocket */}
      {Array.from({length: 10}, (_, k) => {
        const f = (k + 0.5) / 10, yy = lerp(1490, base + 40, f), r = (36 + 24 * f) * (0.2 + 0.8 * cl((u - f * 0.4) * 3));
        return r > 2 ? <circle key={k} cx={rx + Math.sin(k * 2.1) * 10} cy={yy} r={r} fill="#9C8478" opacity={0.55 * (1 - f * 0.5)} /> : null;
      })}
      {/* the rocket */}
      <g transform={`translate(${rx} ${base.toFixed(1)})`}>
        <ellipse cx="0" cy={90 * flick} rx={34 * flick} ry={120 * flick} fill="#FFB24A" opacity={0.95 * ramp} filter="url(#scB6)" />
        <ellipse cx="0" cy={60 * flick} rx={16} ry={66 * flick} fill="#FFF4D6" opacity={ramp} />
        <path d="M-34 0 L-34 -300 Q-34 -360 0 -410 Q34 -360 34 -300 L34 0 Z" fill="#0A0706" />
        <path d="M-34 -40 L-70 10 L-70 22 L-34 10 Z M34 -40 L70 10 L70 22 L34 10 Z" fill="#0A0706" />
        <path d="M24 -300 Q26 -340 2 -386" stroke="#FFC77A" strokeWidth="4" fill="none" opacity=".5" />
      </g>
      {/* smoke rolling out of the pad, lit from below */}
      {Array.from({length: 16}, (_, k) => {
        const side = k % 2 ? 1 : -1, g = clamp((d - 0.3 - hash(k) * 0.5) / 2.6), sp = qOut(g);
        const cx = 540 + side * (40 + sp * (180 + hash(k + 30) * 380)), cy = 1490 - sp * hash(k + 60) * 120, r = 30 + sp * (90 + hash(k + 90) * 90);
        return g > 0 ? <g key={k}><circle cx={cx} cy={cy} r={r} fill="#7A6458" opacity=".9" /><circle cx={cx} cy={cy + r * 0.35} r={r * 0.8} fill="#FF9A3C" opacity={0.35 * ramp} filter="url(#scB8)" /></g> : null;
      })}
      <ellipse cx="540" cy="1470" rx="520" ry="160" fill="#FF8A2A" opacity={0.3 * ramp * flick} filter="url(#scB40)" />
      {/* the hill and the child watching */}
      <path d="M-20 1700 Q260 1610 560 1690 Q820 1760 1100 1720 L1100 1940 L-20 1940 Z" fill={INK} />
      <ellipse cx="270" cy="1560" rx="140" ry="160" fill="#FF9A3C" opacity={0.18 * ramp} filter="url(#scB40)" />
      <Fig pose="child" x={270} y={1660} s={1.45} d={d} still />
    </g>
  );
};

// the size of the universe: a big spiral galaxy turning slowly, nebula light, one small astronaut drifting in front of it
export const DrawUniverse = ({d}) => {
  const spin = d * 0.06;
  const dots = [], arms = [];
  for (let arm = 0; arm < 2; arm++) {
    const pts = [];
    for (let i = 0; i < 320; i++) {
      const th = i * 0.04, r = 30 * Math.exp(0.21 * th), a = th + arm * Math.PI + spin;
      const j = (hash(i * 7 + arm * 1000) - 0.5) * r * 0.36, k = (hash(i * 7 + arm * 1000 + 3) - 0.5) * r * 0.36;
      if (i % 8 === 0) pts.push(`${pts.length ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`);
      dots.push(<circle key={`${arm}-${i}`} cx={Math.cos(a) * r + j} cy={Math.sin(a) * r + k} r={1.2 + hash(i + arm * 77) * 2.8}
        fill={hash(i + 31 + arm) > 0.6 ? '#FFD9B0' : '#D6E4FF'} opacity={(1 - r / 560) * (0.55 + 0.45 * hash(i + 55))} />);
    }
    arms.push(<path key={arm} d={pts.join(' ')} stroke="#8E9CE0" strokeWidth="70" strokeLinecap="round" fill="none" opacity=".22" filter="url(#scB30)" />);
  }
  return (
    <>
      <rect width="1080" height="1920" fill="#020208" />
      <Stars d={d} n={220} h={1920} seed={333} />
      <ellipse cx="220" cy="820" rx="340" ry="220" fill="#5A3C8C" opacity=".24" filter="url(#scB40)" />
      <ellipse cx="880" cy="1420" rx="320" ry="240" fill="#1E6E84" opacity=".22" filter="url(#scB40)" />
      <g transform="translate(540 1080) rotate(-24) scale(1 0.5)">
        <circle r="470" fill="#4A4A8A" opacity=".2" filter="url(#scB60)" />
        {arms}
        {dots}
        <circle r="110" fill="#FFE8C8" opacity=".75" filter="url(#scB30)" />
        <circle r="40" fill="#FFF8EC" />
      </g>
      <Fig pose={PoseAstronaut} x={840} y={1800} s={0.8} d={d} face="left" />
    </>
  );
};
