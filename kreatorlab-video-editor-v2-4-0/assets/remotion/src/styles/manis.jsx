// MANIS (v2.4): the talk as a soft pastel creator video. A pink and lilac glow at the edges of a brighter, softer
// picture, rounded captions with a pink highlight that follows the voice, and everything else made of candy: a
// checklist of hearts, a speech bubble, an hourglass, soap bubbles that carry words up and pop, a phone where the
// speaker's own reminders drop in as notifications. Thick rounded line icons, all our own. The flat rounded shapes
// and bright pastel fills come from our FLATLIFE look (Kreatorlab Motion Graphics). Drawn from scratch in code.
// Captions `manis`: Fredoka on a cream pill, a pink highlight slides under the word being said, a key word in berry
// with a small heart above it.
// Layer `Pastel`: a pink / lilac glow at the frame edges and a few drifting sparkles.
// Elements (creative.json overlays; times are planner time refs):
//   DaftarPage {title, titleAt, items: [{text, sub, icon, at}]}   full frame: the speaker in an oval bubble at the top,
//                                              a title, a checklist card; each item slides in on its word and its heart
//                                              fills. Icons: buku kerja kalender teman hati bintang jam rumah
//   Gelembung  {text, at, text2, text2At}          a speech bubble under the chin with the words (a second line later)
//   Pasir      {text, at, text2, text2At}          a candy hourglass running out beside a label (a second label later)
//   Busa       {items: [{text, at}]}           soap bubbles rise beside the speaker, each carrying words, and pop
//   HpPage     {notes: [{text, at}]}            full frame: a pastel phone plays the speaker; each note drops in as a
//                                              notification and the earlier ones slide down; hearts float up
// Full pages open through a growing heart (`heart` transition, plates.jsx).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, prog} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {Cut} from './plates.jsx';
import {original} from './podkit.jsx';
import {qOut} from './zoomkit.js';
import {capCanvas, capLines, num, rnd, SpeakerVideo, twF, wrapF} from './kitbase.jsx';

const K = {pink: '#FF8FB8', pinkL: '#FFD3E3', lilac: '#B79CFF', lilacL: '#E6DCFF', peach: '#FFC6A8', mint: '#A8E6CF', sky: '#A8D8FF',
  cream: '#FFF6F0', berry: '#E0457B', plum: '#3B2A40', muted: '#8C7590', white: '#FFFFFF'};
const ROUND = 'Fredoka', HAND = 'PatrickHand';
// a soft spring: overshoots a little and settles (0..~1.08..1)
const pop = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 1.7 * Math.pow(p - 1, 3) + 0.7 * Math.pow(p - 1, 2));
const heartD = (cx, cy, s) => `M${cx} ${cy + 0.32 * s} C${cx - 0.6 * s} ${cy - 0.08 * s} ${cx - 0.42 * s} ${cy - 0.62 * s} ${cx} ${cy - 0.3 * s} `
  + `C${cx + 0.42 * s} ${cy - 0.62 * s} ${cx + 0.6 * s} ${cy - 0.08 * s} ${cx} ${cy + 0.32 * s} Z`;
const Heart = ({cx, cy, s, fill = K.pink, stroke = K.plum, sw = 6}) => <path d={heartD(cx, cy, s)} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
const Sparkle = ({x, y, r, color = K.white, op = 1}) => (
  <path d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} fill={color} opacity={op} />
);

// ------------------------------------------------------------------------------------------------ candy line icons
// thick rounded plum outlines over pastel fills, drawn in a 100 x 100 box
const ICONS = {
  buku: (<g><path d="M14 24 Q32 16 50 26 Q68 16 86 24 L86 78 Q68 70 50 80 Q32 70 14 78 Z" fill={K.sky} /><path d="M50 26 L50 80" /><path d="M14 24 Q32 16 50 26 Q68 16 86 24 L86 78 Q68 70 50 80 Q32 70 14 78 Z" fill="none" /></g>),
  kerja: (<g><rect x={14} y={32} width={72} height={50} rx={10} fill={K.peach} /><path d="M38 32 L38 22 Q38 18 42 18 L58 18 Q62 18 62 22 L62 32 M14 52 L86 52" fill="none" /><rect x={44} y={46} width={12} height={12} rx={3} fill={K.cream} /></g>),
  kalender: (<g><rect x={16} y={22} width={68} height={62} rx={12} fill={K.mint} /><path d="M16 40 L84 40 M34 14 L34 28 M66 14 L66 28" fill="none" /><circle cx={38} cy={58} r={5} fill={K.plum} stroke="none" /><circle cx={62} cy={58} r={5} fill={K.berry} stroke="none" /></g>),
  teman: (<g><circle cx={36} cy={36} r={13} fill={K.pinkL} /><circle cx={66} cy={40} r={11} fill={K.lilacL} /><path d="M14 80 Q16 56 36 56 Q56 56 58 80 Z" fill={K.pink} /><path d="M50 62 Q56 58 66 58 Q84 58 86 80 L58 80" fill={K.lilac} /></g>),
  hati: (<g><path d={heartD(50, 54, 70)} fill={K.pink} /></g>),
  bintang: (<g><path d="M50 12 L61 38 L88 40 L67 58 L74 86 L50 71 L26 86 L33 58 L12 40 L39 38 Z" fill="#FFE08A" /></g>),
  jam: (<g><circle cx={50} cy={52} r={34} fill={K.lilacL} /><path d="M50 32 L50 52 L64 60" fill="none" /></g>),
  rumah: (<g><path d="M16 48 L50 18 L84 48 L84 84 L16 84 Z" fill={K.peach} /><rect x={42} y={58} width={16} height={26} rx={4} fill={K.cream} /></g>),
};
const Icon = ({name, x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={K.plum} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">{ICONS[name] || ICONS.hati}</g>
);
const pickIcon = (s) => {
  const x = String(s || '').toLowerCase();
  if (/buku|baca|belajar/.test(x)) return 'buku';
  if (/kerja|kantor|tugas|bisnis/.test(x)) return 'kerja';
  if (/meeting|jadwal|hari|bulan|tanggal/.test(x)) return 'kalender';
  if (/koneksi|teman|kenal|orang/.test(x)) return 'teman';
  if (/waktu|jam/.test(x)) return 'jam';
  if (/rumah|keluarga/.test(x)) return 'rumah';
  if (/mimpi|bintang|sukses/.test(x)) return 'bintang';
  return 'hati';
};

// ------------------------------------------------------------------------------------------------ captions
const ManisCaption = ({E, t, page, pi, S, size, fadeOut}) => {
  const W = E.width;
  const fs = size || 70, lh = Math.round(fs * 1.4), padX = Math.round(fs * 0.5);
  const L = capLines(page.words, Math.min(W * 0.8, 1200), () => [ROUND, 600, fs], 2);
  const q = Math.min(clamp((t - page.start + 0.1) / 0.1), fadeOut ?? 1);
  if (q <= 0.001 || !L.length) return null;
  const y0 = capCanvas(E), top = y0 - (L.length * (lh + 12)) / 2;
  const sc = pop(clamp((t - page.start + 0.1) / 0.28));
  return (
    <div style={{position: 'absolute', left: 0, top: -y0, width: W, height: E.height, pointerEvents: 'none', opacity: q}}>
      {L.map((ln, li) => {
        const pw = ln.w + padX * 2, x0 = W / 2 - pw / 2, y = top + li * (lh + 12);
        // the word being said right now (for the sliding highlight)
        let hx = -1, hw = 0, acc = padX;
        ln.words.forEach((w, k) => { if (t >= w.start - 0.05) { hx = acc; hw = w.ww; } acc += w.ww + (k < ln.words.length - 1 ? w.sp : 0); });
        return (
          <div key={li} style={{position: 'absolute', left: x0, top: y, width: pw, height: lh, borderRadius: lh / 2, background: K.cream,
            boxShadow: `0 6px 0 ${K.pinkL}, 0 10px 24px rgba(59,42,64,0.18)`, transform: `scale(${sc.toFixed(4)})`}}>
            {hx >= 0 ? <div style={{position: 'absolute', left: hx - fs * 0.16, top: lh * 0.14, width: hw + fs * 0.32, height: lh * 0.72, borderRadius: lh * 0.36, background: K.pinkL}} /> : null}
            <div style={{position: 'absolute', left: padX, top: 0, height: lh, whiteSpace: 'nowrap'}}>
              {ln.words.map((w, k) => (
                <span key={k} style={{position: 'relative', display: 'inline-block', marginRight: k < ln.words.length - 1 ? w.sp : 0, fontFamily: ROUND, fontWeight: 600, fontSize: fs,
                  lineHeight: `${lh}px`, color: w.emph ? K.berry : K.plum, opacity: t >= w.start - 0.05 ? 1 : 0.4}}>
                  {w.text}
                  {w.emph && t >= w.start - 0.05 ? (
                    <svg width={44} height={40} style={{position: 'absolute', left: w.ww / 2 - 22, top: -14, overflow: 'visible'}}>
                      <g transform={`translate(22 22) scale(${pop(clamp((t - w.start) / 0.3)).toFixed(3)}) translate(-22 -22)`}><Heart cx={22} cy={22} s={36} fill={K.pink} sw={4} /></g>
                    </svg>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer: pastel glow
const Pastel = ({E, t}) => {
  const W = E.width, H = E.height;
  return (
    <>
      {original(E) ? null : (
        <>
          {/* light, not paint: the glow is screened on, so the picture gets brighter at the edges instead of muddier */}
          <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 62% at 50% 45%, rgba(0,0,0,0) 58%, rgba(255,143,184,0.34) 100%)`, mixBlendMode: 'screen'}} />
          <AbsoluteFill style={{background: `linear-gradient(160deg, rgba(183,156,255,0.22), rgba(0,0,0,0) 32%, rgba(0,0,0,0) 72%, rgba(255,198,168,0.22))`, mixBlendMode: 'screen'}} />
        </>
      )}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 7}, (_, i) => {
          const x = (i % 2 ? W - 60 - rnd(i, 2) * 120 : 60 + rnd(i, 2) * 120), y = ((rnd(i, 3) * H - t * (18 + 10 * rnd(i, 4))) % H + H) % H;
          return <Sparkle key={i} x={x} y={y} r={10 + 8 * rnd(i, 5)} op={0.35 + 0.45 * Math.abs(Math.sin(t * 2 + i))} />;
        })}
      </svg>
    </>
  );
};
// a softer, brighter picture
const manisFootage = () => ({filter: 'saturate(1.06) brightness(1.05) contrast(0.95)'});
const faceOr = (E, a) => faceOnCanvas(E, a) || {x: E.width / 2, y: E.height * 0.36, h: E.height * 0.18};

// ------------------------------------------------------------------------------------------------ DaftarPage
const DaftarPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start;
  const items = (o.items || []).slice(0, 5).map((it, i) => ({s: String(it.text || ''), sub: it.sub ? String(it.sub) : '', at: num(it.at, a + 0.8 + i * 1.4),
    icon: it.icon || pickIcon(it.text)}));
  const titleAt = num(o.titleAt, a + 0.3);
  const ow = Math.min(W * 0.5, 540), oh = ow * 1.12, ox = W / 2 - ow / 2, oy = H * 0.05;
  const cardY = oy + oh + 190, cardH = Math.min(H - cardY - 70, items.length * 205 + 40), rowH = (cardH - 40) / Math.max(1, items.length);
  const tp = pop(clamp((t - titleAt) / 0.35));
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 15% 12%, ${K.pinkL} 0, rgba(255,211,227,0) 38%), radial-gradient(circle at 90% 40%, ${K.lilacL} 0, rgba(230,220,255,0) 40%), radial-gradient(circle at 20% 90%, #FFE6D6 0, rgba(255,230,214,0) 40%), ${K.cream}`}} />
      <AbsoluteFill style={{backgroundImage: `radial-gradient(${K.pinkL} 3px, transparent 3.5px)`, backgroundSize: '54px 54px', opacity: 0.7}} />
      <div style={{position: 'absolute', left: ox + 18, top: oy + 22, width: ow, height: oh, borderRadius: '50%', background: K.pink}} />
      <div style={{position: 'absolute', left: ox, top: oy, width: ow, height: oh, borderRadius: '50%', overflow: 'hidden', border: `12px solid ${K.white}`, boxSizing: 'border-box'}}>
        <SpeakerVideo E={E} at={a + 0.4} w={ow} h={oh} fy={0.46} zoom={1.15} filter="saturate(1.06) brightness(1.05) contrast(0.95)" />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Sparkle x={ox - 30} y={oy + 90} r={30} color={K.lilac} /><Sparkle x={ox + ow + 40} y={oy + oh - 120} r={24} color={K.pink} />
        <Sparkle x={ox + ow + 10} y={oy + 60} r={16} color={K.peach} />
      </svg>
      {o.title ? (
        <div style={{position: 'absolute', left: 0, width: W, top: oy + oh + 34, textAlign: 'center', fontFamily: ROUND, fontWeight: 700, fontSize: 118, lineHeight: '130px',
          color: K.berry, transform: `scale(${tp.toFixed(4)})`, opacity: t >= titleAt - 0.05 ? 1 : 0}}>{String(o.title)}</div>
      ) : null}
      <div style={{position: 'absolute', left: 70, top: cardY, width: W - 140, height: cardH, borderRadius: 48, background: K.white,
        boxShadow: `0 12px 0 ${K.lilacL}, 0 20px 40px rgba(59,42,64,0.14)`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {items.map((it, i) => {
          if (t < it.at - 0.12) return null;
          const p = qOut(clamp((t - it.at + 0.12) / 0.3)), ck = pop(clamp((t - it.at - 0.25) / 0.3));
          const y = cardY + 20 + i * rowH + rowH / 2;
          return (
            <g key={i} opacity={p} transform={`translate(${((1 - p) * 60).toFixed(1)} 0)`}>
              {i > 0 ? <line x1={130} x2={W - 130} y1={y - rowH / 2} y2={y - rowH / 2} stroke={K.lilacL} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" /> : null}
              <Heart cx={170} cy={y + 6} s={92} fill={K.white} stroke={K.lilac} sw={7} />
              {ck > 0 ? <g transform={`translate(170 ${y}) scale(${ck.toFixed(3)}) translate(-170 ${-y})`}><Heart cx={170} cy={y + 6} s={92} fill={K.pink} stroke={K.berry} sw={7} /></g> : null}
              {ck > 0 && ck < 1.02 ? [0, 1, 2, 3, 4].map((k) => {
                const an = (k / 5) * Math.PI * 2 - 0.4, r1 = 62 + 30 * ck;
                return <Sparkle key={k} x={170 + Math.cos(an) * r1} y={y + Math.sin(an) * r1} r={9} color={K.berry} op={1 - ck * 0.6} />;
              }) : null}
              <circle cx={300} cy={y} r={52} fill={K.cream} />
              <Icon name={it.icon} x={300 - 36} y={y - 36} s={0.72} />
            </g>
          );
        })}
      </svg>
      {items.map((it, i) => {
        if (t < it.at - 0.12) return null;
        const p = qOut(clamp((t - it.at + 0.12) / 0.3)), y = cardY + 20 + i * rowH + rowH / 2;
        return (
          <div key={i} style={{position: 'absolute', left: 380, top: y - (it.sub ? 72 : 46), opacity: p, transform: `translateX(${((1 - p) * 60).toFixed(1)}px)`, whiteSpace: 'nowrap'}}>
            <div style={{fontFamily: ROUND, fontWeight: 600, fontSize: 72, lineHeight: '88px', color: K.plum}}>{it.s}</div>
            {it.sub ? <div style={{fontFamily: HAND, fontSize: 50, lineHeight: '56px', color: K.muted}}>{it.sub}</div> : null}
          </div>
        );
      })}
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ Gelembung
const Gelembung = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 2.5);
  const at = num(o.at, a + 0.1), at2 = num(o.text2At, 1e9);
  const lines = [String(o.text || '')].concat(o.text2 && t >= at2 - 0.05 ? [String(o.text2)] : []);
  const f = faceOr(E, a);
  const fs = 74, bw = Math.min(W * 0.86, Math.max(...lines.map((l) => twF(l, fs, 600, ROUND))) + 140);
  const bh = 70 + lines.length * fs * 1.25, bx = W / 2 - bw / 2, by = clamp(f.y + f.h * 0.75, H * 0.3, H * 0.84 - bh);
  const p = pop(clamp((t - at + 0.1) / 0.35)), out = prog(t, b - 0.25, b);
  const tailX = clamp(f.x, bx + 90, bx + bw - 90);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <div style={{position: 'absolute', left: bx, top: by, width: bw, height: bh, transform: `scale(${(p * (1 - 0.2 * out)).toFixed(4)})`, transformOrigin: `${tailX - bx}px 0px`}}>
        <svg width={bw} height={bh} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <path d={`M${tailX - bx - 34} 8 L${tailX - bx} -46 L${tailX - bx + 30} 8 Z`} fill={K.white} stroke={K.pink} strokeWidth={8} strokeLinejoin="round" />
          <rect x={0} y={0} width={bw} height={bh} rx={bh / 2.4} fill={K.white} stroke={K.pink} strokeWidth={8} />
          <rect x={tailX - bx - 30} y={2} width={56} height={14} fill={K.white} />
          <Sparkle x={bw - 26} y={-10} r={26} color={K.lilac} /><Sparkle x={18} y={bh - 6} r={18} color={K.peach} />
        </svg>
        {lines.map((l, i) => (
          <div key={i} style={{position: 'absolute', left: 0, width: bw, top: 35 + i * fs * 1.25, textAlign: 'center', fontFamily: ROUND, fontWeight: 600, fontSize: fs, lineHeight: `${fs * 1.25}px`,
            color: i ? K.berry : K.plum}}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Pasir (hourglass)
const Pasir = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, b = num(o.end, a + 3);
  const at = num(o.at, a + 0.2), at2 = num(o.text2At, 1e9);
  const f = faceOr(E, a);
  const gw = 230, gh = 330, cw = Math.min(W * 0.88, 900), ch = gh + 70;
  const x = W / 2 - cw / 2, y = clamp(f.y + f.h * 0.72, H * 0.3, H * 0.84 - ch);
  const p = pop(clamp((t - a) / 0.35)), out = prog(t, b - 0.25, b);
  const run = clamp((t - a) / Math.max(1, b - a - 0.3));  // sand: top empties as the element plays
  const gx = 50, gy = 35, mid = gy + gh / 2;
  const topH = (gh / 2 - 40) * (1 - run), botH = (gh / 2 - 40) * run;
  const labels = [{s: String(o.text || ''), at}, {s: String(o.text2 || ''), at: at2}].filter((l) => l.s);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <div style={{position: 'absolute', left: x, top: y, width: cw, height: ch, borderRadius: 56, background: 'rgba(255,246,240,0.94)', transform: `scale(${p.toFixed(4)})`,
        boxShadow: `0 10px 0 ${K.lilacL}, 0 20px 40px rgba(59,42,64,0.2)`}}>
        <svg width={cw} height={ch} style={{position: 'absolute', inset: 0}}>
          <defs><clipPath id={`gl${Math.round(a * 100)}`}><path d={`M${gx + 24} ${gy + 24} L${gx + gw - 24} ${gy + 24} Q${gx + gw - 24} ${mid - 30} ${gx + gw / 2 + 12} ${mid} Q${gx + gw - 24} ${mid + 30} ${gx + gw - 24} ${gy + gh - 24} L${gx + 24} ${gy + gh - 24} Q${gx + 24} ${mid + 30} ${gx + gw / 2 - 12} ${mid} Q${gx + 24} ${mid - 30} ${gx + 24} ${gy + 24} Z`} /></clipPath></defs>
          <g clipPath={`url(#gl${Math.round(a * 100)})`}>
            <rect x={gx} y={mid - topH} width={gw} height={topH} fill={K.pink} />
            <rect x={gx} y={gy + gh - 24 - botH} width={gw} height={botH + 2} fill={K.pink} />
            {run < 0.98 ? <rect x={gx + gw / 2 - 4} y={mid} width={8} height={gh / 2 - 24 - botH} fill={K.pink} /> : null}
          </g>
          <path d={`M${gx + 24} ${gy + 24} L${gx + gw - 24} ${gy + 24} Q${gx + gw - 24} ${mid - 30} ${gx + gw / 2 + 12} ${mid} Q${gx + gw - 24} ${mid + 30} ${gx + gw - 24} ${gy + gh - 24} L${gx + 24} ${gy + gh - 24} Q${gx + 24} ${mid + 30} ${gx + gw / 2 - 12} ${mid} Q${gx + 24} ${mid - 30} ${gx + 24} ${gy + 24} Z`}
            fill="none" stroke={K.plum} strokeWidth={8} strokeLinejoin="round" />
          <rect x={gx} y={gy} width={gw} height={26} rx={13} fill={K.lilac} stroke={K.plum} strokeWidth={7} />
          <rect x={gx} y={gy + gh - 26} width={gw} height={26} rx={13} fill={K.lilac} stroke={K.plum} strokeWidth={7} />
        </svg>
        {labels.map((l, i) => {
          if (t < l.at - 0.05) return null;
          const q = pop(clamp((t - l.at + 0.05) / 0.3)), lines = wrapF(l.s, 80, cw - gw - 140, 700, ROUND).slice(0, 2);
          return (
            <div key={i} style={{position: 'absolute', left: gx + gw + 50, top: labels.length > 1 ? 50 + i * 165 : ch / 2 - lines.length * 48, transform: `scale(${q.toFixed(4)})`, transformOrigin: '0% 50%'}}>
              {lines.map((ln, k) => <div key={k} style={{fontFamily: ROUND, fontWeight: 700, fontSize: 80, lineHeight: '92px', color: i ? K.berry : K.plum, whiteSpace: 'nowrap'}}>{ln}</div>)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Busa (soap bubbles)
const Busa = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start;
  const items = (o.items || []).slice(0, 6).map((it, i) => ({s: String(it.text || ''), at: num(it.at, a + 0.2 + i * 0.9)}));
  const life = num(o.life, 2.0);
  return (
    <AbsoluteFill>
      {items.map((it, i) => {
        const age = t - it.at;
        if (age < -0.05 || age > life + 0.25) return null;
        const r = 138, left = i % 2 === 0;
        // they rise along the frame edges, starting above the caption band so they never cross the words
        const top = Math.min(H * 0.6, capCanvas(E) - r - 40);
        const x0 = left ? 36 + r : W - 36 - r, y = lerp(top, top - H * 0.19, clamp(age / (life + 0.4))) + (1 - qOut(clamp(age / 0.3))) * 120;
        const x = x0 + Math.sin(age * 3 + i) * 24;
        const burst = clamp((age - life) / 0.25);
        const s = burst > 0 ? 1 + 0.25 * burst : pop(clamp(age / 0.3));
        // the longest single word sets the size, so a long word shrinks instead of spilling past the rim
        const room = r * 1.62, longest = Math.max(1, ...it.s.split(/\s+/).map((w) => twF(w, 48, 700, ROUND)));
        const fs = Math.max(34, Math.min(48, 48 * room / longest)), lines = wrapF(it.s, fs, room, 700, ROUND).slice(0, 3);
        return (
          <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, transform: `scale(${s.toFixed(4)})`, opacity: 1 - burst}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `5px solid rgba(255,255,255,0.85)`,
              background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0 10%, rgba(255,255,255,0) 22%), conic-gradient(from ${(age * 60).toFixed(0)}deg, rgba(255,143,184,0.45), rgba(183,156,255,0.45), rgba(168,230,207,0.45), rgba(168,216,255,0.45), rgba(255,143,184,0.45))`,
              boxShadow: 'inset 0 0 30px rgba(255,255,255,0.6), 0 8px 24px rgba(59,42,64,0.18)'}} />
            {/* a milky core so the word reads over any footage, the rainbow film stays on the rim */}
            <div style={{position: 'absolute', inset: 14, borderRadius: '50%', background: 'radial-gradient(circle at 50% 52%, rgba(255,248,244,0.92) 0 55%, rgba(255,248,244,0.55) 78%, rgba(255,248,244,0) 100%)'}} />
            <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              {lines.map((l, k) => <div key={k} style={{fontFamily: ROUND, fontWeight: 700, fontSize: fs, lineHeight: `${Math.round(fs * 1.13)}px`, color: K.plum}}>{l}</div>)}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ HpPage
const HpPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start;
  const notes = (o.notes || []).slice(0, 3).map((n, i) => ({s: String(n.text || ''), at: num(n.at, a + 0.8 + i * 1.6)}));
  const pw = Math.min(W * 0.66, 700), ph = pw * 1.95, px = W / 2 - pw / 2, py = H * 0.06;
  const sx = px + 20, sy = py + 20, sw = pw - 40, sh = ph - 40;
  const shown = notes.filter((n) => t >= n.at - 0.05);
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{background: `linear-gradient(170deg, ${K.lilacL}, ${K.pinkL} 55%, #FFE6D6)`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 9}, (_, i) => {
          const yy = ((rnd(i, 2) * H - (t - a) * (90 + 60 * rnd(i, 3))) % (H + 200) + H + 200) % (H + 200) - 100;
          return <Heart key={i} cx={(i % 2 ? W - 90 : 90) + (rnd(i, 4) - 0.5) * 80} cy={yy} s={50 + 40 * rnd(i, 5)} fill={[K.pink, K.lilac, K.peach][i % 3]} stroke="none" sw={0} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, borderRadius: 90, background: K.plum, boxShadow: `14px 18px 0 ${K.pink}, 0 30px 60px rgba(59,42,64,0.3)`}} />
      <div style={{position: 'absolute', left: sx, top: sy, width: sw, height: sh, borderRadius: 72, overflow: 'hidden'}}>
        <SpeakerVideo E={E} at={a + 0.4} w={sw} h={sh} fy={0.38} zoom={1.0} filter="saturate(1.06) brightness(1.05) contrast(0.95)" />
        <div style={{position: 'absolute', left: sw / 2 - 90, top: 22, width: 180, height: 46, borderRadius: 23, background: K.plum}} />
        {shown.map((n, k) => {
          const i = notes.indexOf(n), rank = shown.length - 1 - k;  // the newest note is on top
          const p = qOut(clamp((t - n.at + 0.05) / 0.35)), nh = 170;
          const lines = wrapF(n.s, 50, sw - 210, 600, ROUND).slice(0, 2);
          return (
            <div key={i} style={{position: 'absolute', left: 24, top: 100 + rank * (nh + 18) + (1 - p) * -200, width: sw - 48, height: nh, borderRadius: 40, opacity: p,
              background: 'rgba(255,255,255,0.93)', boxShadow: '0 10px 30px rgba(59,42,64,0.25)', display: 'flex', alignItems: 'center'}}>
              <div style={{width: 96, height: 96, marginLeft: 26, marginRight: 24, borderRadius: 28, background: K.pink, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width={70} height={70}><Heart cx={35} cy={38} s={56} fill={K.white} stroke="none" sw={0} /></svg>
              </div>
              <div>{lines.map((l, j) => <div key={j} style={{fontFamily: ROUND, fontWeight: 600, fontSize: 50, lineHeight: '60px', color: K.plum, whiteSpace: 'nowrap'}}>{l}</div>)}</div>
            </div>
          );
        })}
      </div>
    </Cut>
  );
};

export const OVERLAYS = {DaftarPage, Gelembung, Pasir, Busa, HpPage};
export const CAPTIONS = {manis: ManisCaption};
export const LAYERS = {manis: {under: Pastel}};
export const FOOTAGE = {manis: manisFootage};
