// UBIN (v2.4): the talk laid out on a bento board. The picture itself is one big rounded tile on a warm cream board,
// and every idea arrives as another tile that flips down onto the board with a ceramic click: a number that counts
// up, two words that click together, a progress bar that barely moves, one word with a handwritten note, a little
// field that grows rows of seedlings. The full page is the whole board: the speaker in the big tile, the ideas in the
// small ones, the subtitle in a tile of its own. The tidy grid and the counted numbers come from our ANGKA and PAPAN
// looks (Kreatorlab Motion Graphics). Drawn from scratch in code.
// Captions `ubin`: Manrope on a white tile with a coral tab; words go from grey to ink as they are said, a key word
// sits on its own small teal tile.
// Layer `Papan`: the cream board around the picture (the footage becomes a rounded tile) with a faint dot grid.
// Elements (creative.json overlays; times are planner time refs):
//   UbinPage  {kicker, kickerAt, items: [{kind, text, sub, icon, at}]}   full frame: the board; the speaker in the big
//                                         tile, up to 3 tiles flip in on their words (kind angka = a number that
//                                         counts up, kata = a word, ikon = an icon with a label, kali = "kali N": the
//                                         people tile multiplies N times); the subtitle of the moment has its own tile.
//                                         Icons: orang anak rumah buku kerja hati bintang jam
//   Hitung    {text, at, sub, subAt}      a number tile under the chin: the number counts up from zero, a label below
//   Pasangan  {text, at, text2, text2At}  two word tiles (coral, teal) flip in one after the other and click together
//   Batang    {text, at, text2, text2At}  a wide tile with a progress bar that crawls and barely moves, two labels
//   Kata      {kicker, kickerAt, text, at, sub, subAt}   one big word on a tile, a handwritten note above it,
//                                         a butter highlighter swipe behind the word
//   Ladang    {text, at, text2, text2At}  a picture tile: a small house, and rows of seedlings growing in front of it
// Full pages open with tiles laid down top-left first (`tiles` transition, plates.jsx).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp} from '../lib/anim.js';
import {faceOnCanvas} from '../components/Footage.jsx';
import {Cut} from './plates.jsx';
import {original} from './podkit.jsx';
import {qOut} from './zoomkit.js';
import {capCanvas, capLines, num, rnd, SpeakerVideo, twF, wrapF} from './kitbase.jsx';

const K = {board: '#F3EDE3', line: '#E3D9CA', tile: '#FFFFFF', ink: '#1E2229', grey: '#ADA497', coral: '#FF6B4A', coralL: '#FFE1D8',
  teal: '#14A396', tealL: '#D3F1EC', butter: '#FFD166', sand: '#E9DFD0', soil: '#B98B5E', leaf: '#3DBA6F'};
const HEAD = 'BricolageGrotesque', NUM = 'Unbounded', HAND = 'Kalam', BODY = 'Manrope';
// a tile flipping down onto the board: it swings from 80 degrees to flat with a small bounce (0..1)
const land = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 1.6 * Math.pow(p - 1, 3) + 0.6 * Math.pow(p - 1, 2));
const flipStyle = (t, at, origin = '50% 0%') => {
  const q = land(clamp((t - at) / 0.36));
  return {transform: `perspective(1400px) rotateX(${((1 - q) * 80).toFixed(2)}deg)`, transformOrigin: origin, opacity: clamp((t - at) / 0.08)};
};
// the board's tile: white, a hairline edge, a thick sand underside (a tile has depth), a soft shadow
const tileBox = (bg = K.tile, r = 40) => ({borderRadius: r, background: bg, border: `2px solid ${K.line}`, boxShadow: `0 10px 0 ${K.sand}, 0 18px 34px rgba(30,34,41,0.14)`});
const Tile = ({x, y, w, h, t, at, bg, r, origin, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...tileBox(bg, r), ...flipStyle(t, at, origin), ...(style || {})}}>{children}</div>
);
// "7.000-8.000" -> 8000 (the last number said), "8.000" -> 8000 (Indonesian thousands dots)
const parseNum = (s) => {
  const m = String(s || '').match(/\d[\d.,]*/g);
  if (!m) return null;
  const v = parseFloat(m[m.length - 1].replace(/\./g, '').replace(',', '.'));
  return isFinite(v) ? v : null;
};
const fmtNum = (v) => Math.round(v).toLocaleString('id-ID');
// counts up to the number with a fast start and a long settle; keeps any text around the number ("7.000-8.000")
const counted = (s, t, at, dur = 0.9) => {
  if (parseNum(s) == null) return String(s);
  const p = qOut(clamp((t - at) / dur));
  if (p >= 1) return String(s);
  return String(s).replace(/\d[\d.,]*/g, (m) => fmtNum(parseFloat(m.replace(/\./g, '').replace(',', '.')) * p));
};
const faceOr = (E, a) => faceOnCanvas(E, a) || {x: E.width / 2, y: E.height * 0.36, h: E.height * 0.18};

// ------------------------------------------------------------------------------------------------ line icons
// ink outlines, flat coral / teal / butter fills, drawn in a 100 x 100 box
const ICONS = {
  orang: (<g><circle cx={50} cy={32} r={15} fill={K.coralL} /><path d="M22 86 Q24 56 50 56 Q76 56 78 86 Z" fill={K.coral} /></g>),
  anak: (<g><circle cx={34} cy={36} r={11} fill={K.tealL} /><path d="M16 84 Q18 60 34 60 Q50 60 52 84 Z" fill={K.teal} /><circle cx={68} cy={40} r={10} fill={K.coralL} /><path d="M52 84 Q54 62 68 62 Q82 62 84 84 Z" fill={K.coral} /></g>),
  rumah: (<g><path d="M16 50 L50 20 L84 50 L84 84 L16 84 Z" fill={K.butter} /><rect x={42} y={60} width={16} height={24} rx={3} fill={K.tile} /></g>),
  buku: (<g><path d="M14 24 Q32 16 50 26 Q68 16 86 24 L86 78 Q68 70 50 80 Q32 70 14 78 Z" fill={K.tealL} /><path d="M50 26 L50 80" /></g>),
  kerja: (<g><rect x={14} y={32} width={72} height={50} rx={10} fill={K.coralL} /><path d="M38 32 L38 22 Q38 18 42 18 L58 18 Q62 18 62 22 L62 32 M14 52 L86 52" fill="none" /></g>),
  hati: (<g><path d="M50 82 C20 62 14 40 30 28 C40 21 48 26 50 34 C52 26 60 21 70 28 C86 40 80 62 50 82 Z" fill={K.coral} /></g>),
  bintang: (<g><path d="M50 12 L61 38 L88 40 L67 58 L74 86 L50 71 L26 86 L33 58 L12 40 L39 38 Z" fill={K.butter} /></g>),
  jam: (<g><circle cx={50} cy={52} r={34} fill={K.tealL} /><path d="M50 32 L50 52 L64 60" fill="none" /></g>),
};
const Icon = ({name, x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={K.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">{ICONS[name] || ICONS.orang}</g>
);
const pickIcon = (s) => {
  const x = String(s || '').toLowerCase();
  if (/anak|keluarga|istri|suami/.test(x)) return 'anak';
  if (/rumah|ladang|tanah/.test(x)) return 'rumah';
  if (/buku|baca|belajar/.test(x)) return 'buku';
  if (/kerja|kantor|bisnis|perusahaan|tugas/.test(x)) return 'kerja';
  if (/waktu|jam|hari/.test(x)) return 'jam';
  if (/mimpi|sukses|terbaik/.test(x)) return 'bintang';
  if (/cinta|hati|sayang/.test(x)) return 'hati';
  return 'orang';
};

// ------------------------------------------------------------------------------------------------ captions
const UbinCaption = ({E, t, page, pi, S, size, fadeOut, inTile}) => {
  const W = E.width;
  const fs = size || 64, lh = Math.round(fs * 1.32), padX = Math.round(fs * 0.62), padY = Math.round(fs * 0.36);
  const L = capLines(page.words, Math.min(W * 0.78, 1180), () => [BODY, 800, fs], 2);
  const q = Math.min(clamp((t - page.start + 0.1) / 0.08), fadeOut ?? 1);
  if (q <= 0.001 || !L.length) return null;
  const ex = fs * 0.12, lw = (ln) => ln.w + ln.words.filter((w) => w.emph).length * ex * 2;
  const tw = Math.max(...L.map(lw)) + padX * 2, th = L.length * lh + padY * 2;
  const y0 = capCanvas(E), x0 = W / 2 - tw / 2, top = y0 - th / 2;
  return (
    <div style={{position: 'absolute', left: 0, top: inTile ? 0 : -y0, width: W, height: E.height, pointerEvents: 'none', opacity: q}}>
      <div style={{position: 'absolute', left: x0, top: inTile ? -th / 2 : top, width: tw, height: th, ...tileBox(K.tile, 30), ...flipStyle(t, page.start - 0.1, '50% 0%')}}>
        <div style={{position: 'absolute', left: 26, top: -12, width: 56, height: 24, borderRadius: 8, background: K.coral}} />
        {L.map((ln, li) => (
          <div key={li} style={{position: 'absolute', left: (tw - lw(ln)) / 2, top: padY + li * lh, height: lh, whiteSpace: 'nowrap'}}>
            {ln.words.map((w, k) => {
              const on = t >= w.start - 0.05;
              return (
                <span key={k} style={{position: 'relative', display: 'inline-block', marginLeft: w.emph ? ex : 0, marginRight: (k < ln.words.length - 1 ? w.sp : 0) + (w.emph ? ex : 0), fontFamily: BODY, fontWeight: 800,
                  fontSize: fs, lineHeight: `${lh}px`, color: w.emph && on ? K.tile : on ? K.ink : K.grey, zIndex: 1}}>
                  {w.emph && on ? (
                    <span style={{position: 'absolute', left: -ex, right: -ex, top: lh * 0.1, bottom: lh * 0.08, borderRadius: 14, background: K.teal, zIndex: -1,
                      transform: `scale(${land(clamp((t - w.start) / 0.25)).toFixed(3)})`}} />
                  ) : null}
                  {w.text}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ layer: the board
const roundRectD = (x, y, w, h, r) => `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} `
  + `H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
const Papan = ({E}) => {
  const W = E.width, H = E.height, m = 26, r = 58;
  if (original(E)) return null;
  return (
    <>
      {/* the picture's own edge: a soft inner shade so it reads as a tile set into the board */}
      <div style={{position: 'absolute', left: m, top: m, width: W - 2 * m, height: H - 2 * m, borderRadius: r, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.18), inset 0 -40px 60px rgba(0,0,0,0.12)'}} />
      <AbsoluteFill style={{filter: 'drop-shadow(0 6px 10px rgba(30,34,41,0.22))'}}>
        <AbsoluteFill style={{clipPath: `path(evenodd, 'M0 0 H${W} V${H} H0 Z ${roundRectD(m, m, W - 2 * m, H - 2 * m, r)}')`, background: K.board,
          backgroundImage: `radial-gradient(${K.line} 2px, transparent 2.5px)`, backgroundSize: '26px 26px'}} />
      </AbsoluteFill>
    </>
  );
};
// a clean, slightly warm, bright picture
const ubinFootage = () => ({filter: 'saturate(1.04) brightness(1.04) contrast(1.02)'});

// ------------------------------------------------------------------------------------------------ the subtitle of the moment inside a full page
const PageSubs = ({E, t, y}) => {
  const pages = (E.captions && E.captions.pages) || [];
  const pi = pages.findIndex((p) => t >= p.start - 0.08 && t < p.end);
  if (pi < 0) return null;
  const S = (E.style && E.style.captions) || {};
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: E.width}}>
      <UbinCaption E={E} t={t} page={pages[pi]} pi={pi} S={S} size={Math.min(S.size || 64, 60)} inTile />
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ UbinPage
// one small tile's face (kind angka / kata / ikon / kali), centred in a w x h box
const TileFace = ({it, t, w, h}) => {
  const p = clamp((t - it.at) / 0.5);
  if (it.kind === 'angka') {
    const s = counted(it.s, t, it.at + 0.1);
    const fs = Math.min(120, (w - 60) / Math.max(1, twF(it.s, 100, 800, NUM)) * 100);
    return (
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: NUM, fontWeight: 800, fontSize: fs, color: K.coral, lineHeight: 1.05, letterSpacing: -1, fontVariantNumeric: 'tabular-nums'}}>{s}</div>
        {it.sub ? <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 46, color: K.ink, marginTop: 10, opacity: clamp((t - it.at - 0.3) / 0.2)}}>{it.sub}</div> : null}
      </div>
    );
  }
  if (it.kind === 'ikon' || it.kind === 'kali') {
    const n = it.kind === 'kali' ? Math.max(1, Math.min(6, parseNum(it.s) || 3)) : 1;
    const isz = it.kind === 'kali' ? Math.min(150, (w - 80) / n) : Math.min(190, h * 0.5);
    return (
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={isz * n + 20} height={isz + 10} style={{overflow: 'visible'}}>
          {Array.from({length: n}, (_, i) => {
            const qi = land(clamp((t - it.at - 0.12 - i * 0.22) / 0.3));
            return (
              <g key={i} transform={`translate(${10 + i * isz + isz / 2} ${isz / 2 + 5}) scale(${qi.toFixed(3)}) translate(${-isz / 2} ${-isz / 2})`}>
                <rect x={6} y={6} width={isz - 12} height={isz - 12} rx={22} fill={i % 2 ? K.tealL : K.coralL} />
                <Icon name={it.icon} x={isz * 0.14} y={isz * 0.14} s={(isz * 0.72) / 100} />
              </g>
            );
          })}
        </svg>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: Math.min(64, h * 0.17), color: K.ink, marginTop: 12, opacity: clamp(p * 3)}}>{it.s}</div>
      </div>
    );
  }
  const lines = wrapF(it.s, 72, w - 70, 800, HEAD).slice(0, 2);
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      {lines.map((l, i) => <div key={i} style={{fontFamily: HEAD, fontWeight: 800, fontSize: 72, lineHeight: '80px', color: K.ink, whiteSpace: 'nowrap'}}>{l}</div>)}
      {it.sub ? <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 40, color: K.teal, marginTop: 8}}>{it.sub}</div> : null}
    </div>
  );
};
const UbinPage = ({E, t, o}) => {
  const W = E.width, H = E.height, a = o.start, m = 44, g = 26;
  const items = (o.items || []).slice(0, 3).map((it, i) => ({s: String(it.text || ''), sub: it.sub ? String(it.sub) : '', at: num(it.at, a + 0.7 + i * 1.3),
    kind: ['angka', 'kata', 'ikon', 'kali'].includes(it.kind) ? it.kind : (parseNum(it.text) != null && /^\s*[\d.,-]+\s*$/.test(String(it.text)) ? 'angka' : 'kata'),
    icon: it.icon || pickIcon(it.text)}));
  const kAt = num(o.kickerAt, a + 0.25), kicker = String(o.kicker || '');
  const top = 190, bigW = Math.round((W - 2 * m - g) * 0.58), bigH = 840, sideW = W - 2 * m - g - bigW, sideH = (bigH - g) / 2;
  const rowY = top + bigH + g, rowH = 340;
  const slots = [[m + bigW + g, top, sideW, sideH], [m + bigW + g, top + sideH + g, sideW, sideH], [m, rowY, W - 2 * m, rowH]];
  // a wide-row kind fits the bottom slot; the rest fill the side slots in order
  const wideIdx = items.findIndex((it) => it.kind === 'kali');
  const order = [];
  items.forEach((it, i) => { if (i !== wideIdx) order.push(i); });
  if (wideIdx >= 0) order.splice(Math.min(2, order.length), 0, wideIdx);
  const subY = rowY + rowH + g + 84;
  return (
    <Cut E={E} t={t} o={o}>
      <AbsoluteFill style={{background: K.board, backgroundImage: `radial-gradient(${K.line} 2px, transparent 2.5px)`, backgroundSize: '26px 26px'}} />
      {kicker ? (
        <div style={{position: 'absolute', left: m + 6, top: 58, fontFamily: HAND, fontWeight: 700, fontSize: 84, color: K.coral, whiteSpace: 'nowrap',
          transform: `translateY(${((1 - qOut(clamp((t - kAt) / 0.3))) * 30).toFixed(1)}px) rotate(-2deg)`, opacity: clamp((t - kAt) / 0.2)}}>{kicker}</div>
      ) : null}
      <Tile x={m} y={top} w={bigW} h={bigH} t={t} at={a + 0.05} r={48} style={{overflow: 'hidden'}}>
        <SpeakerVideo E={E} at={a + 0.4} w={bigW} h={bigH} fy={0.42} zoom={1.05} filter="saturate(1.04) brightness(1.04)" />
      </Tile>
      {order.map((ix, si) => {
        const it = items[ix], [x, y, w, h] = slots[si];
        if (t < it.at - 0.05) {
          // an empty slot waits as a dashed outline on the board
          return <div key={ix} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 40, border: `4px dashed ${K.line}`}} />;
        }
        return (
          <Tile key={ix} x={x} y={y} w={w} h={h} t={t} at={it.at} r={40} bg={it.kind === 'angka' ? K.tile : K.tile}>
            <TileFace it={it} t={t} w={w} h={h} />
          </Tile>
        );
      })}
      <PageSubs E={E} t={t} y={subY} />
    </Cut>
  );
};

// ------------------------------------------------------------------------------------------------ Hitung
const Hitung = ({E, t, o}) => {
  const W = E.width, a = o.start, at = num(o.at, a + 0.1), subAt = num(o.subAt, at + 0.6);
  const f = faceOr(E, at), s = String(o.text || ''), sub = String(o.sub || '');
  const fs = Math.min(150, (W * 0.62 - 80) / Math.max(1, twF(s, 100, 800, NUM)) * 100);
  const tw = Math.max(W * 0.5, twF(s, fs, 800, NUM) + 120), th = fs * 1.2 + (sub ? 110 : 0) + 60;
  const y = clamp(f.y + f.h * 0.62, E.height * 0.3, capCanvas(E) - th - 90);
  return (
    <AbsoluteFill>
      <Tile x={W / 2 - tw / 2} y={y} w={tw} h={th} t={t} at={at} r={44}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: NUM, fontWeight: 800, fontSize: fs, lineHeight: 1.1, color: K.coral, letterSpacing: -2, fontVariantNumeric: 'tabular-nums'}}>{counted(s, t, at + 0.1)}</div>
          {sub ? (
            <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 6, opacity: clamp((t - subAt) / 0.2), transform: `translateY(${((1 - qOut(clamp((t - subAt) / 0.3))) * 16).toFixed(1)}px)`}}>
              <div style={{width: 22, height: 22, borderRadius: 6, background: K.teal}} />
              <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 56, color: K.ink}}>{sub}</div>
            </div>
          ) : null}
        </div>
      </Tile>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Pasangan
const Pasangan = ({E, t, o}) => {
  const W = E.width, a = o.start, at = num(o.at, a + 0.1), at2 = num(o.text2At, at + 0.9);
  const f = faceOr(E, at), s1 = String(o.text || ''), s2 = String(o.text2 || '');
  const fs = 88, pad = 52, w1 = twF(s1, fs, 800, HEAD) + pad * 2, w2 = twF(s2, fs, 800, HEAD) + pad * 2, h = 170;
  const join = qOut(clamp((t - at2 - 0.3) / 0.3)), gap = lerp(110, 70, join), total = w1 + w2 + gap;
  const sc = Math.min(1, (W - 100) / total), x0 = W / 2 - (total * sc) / 2;
  const y = clamp(f.y + f.h * 0.7, E.height * 0.3, capCanvas(E) - h - 110);
  const pq = land(clamp((t - at2 - 0.15) / 0.3));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: x0, top: y, width: total, height: h, transform: `scale(${sc})`, transformOrigin: '0 0'}}>
        <Tile x={0} y={0} w={w1} h={h} t={t} at={at} r={36} bg={K.coral}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: fs, color: K.tile}}>{s1}</div>
        </Tile>
        {t >= at2 - 0.05 ? (
          <Tile x={w1 + gap} y={0} w={w2} h={h} t={t} at={at2} r={36} bg={K.teal}>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: fs, color: K.tile}}>{s2}</div>
          </Tile>
        ) : null}
        <svg width={gap} height={h} style={{position: 'absolute', left: w1, top: 0, overflow: 'visible'}}>
          <g transform={`translate(${gap / 2} ${h / 2}) scale(${pq.toFixed(3)}) rotate(${((1 - pq) * 90).toFixed(1)})`}>
            <circle r={30} fill={K.butter} stroke={K.ink} strokeWidth={5} />
            <path d="M-13 0 H13 M0 -13 V13" stroke={K.ink} strokeWidth={7} strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Batang
const Batang = ({E, t, o}) => {
  const W = E.width, a = o.start, at = num(o.at, a + 0.1), at2 = num(o.text2At, at + 1.2);
  const f = faceOr(E, at), s1 = String(o.text || ''), s2 = String(o.text2 || '');
  const tw = W - 140, th = s2 ? 330 : 240, x = 70, y = clamp(f.y + f.h * 0.62, E.height * 0.3, capCanvas(E) - th - 100);
  // the bar crawls to a few per cent and stalls, twitching now and then: the work is there, the result is not yet
  const crawl = 0.025 + 0.035 * qOut(clamp((t - at) / 2.4)) + 0.006 * Math.sin((t - at) * 9) * (Math.sin((t - at) * 1.3) > 0.6 ? 1 : 0);
  const bw = tw - 100;
  const dots = t < at ? 0 : Math.floor(((t - at) * 3) % 4);
  return (
    <AbsoluteFill>
      <Tile x={x} y={y} w={tw} h={th} t={t} at={at} r={40}>
        <div style={{position: 'absolute', left: 50, top: 34, fontFamily: BODY, fontWeight: 800, fontSize: 58, color: K.ink, whiteSpace: 'nowrap'}}>
          {s1}<span style={{color: K.grey}}>{'.'.repeat(dots)}</span>
        </div>
        <div style={{position: 'absolute', left: 50, top: 128, width: bw, height: 46, borderRadius: 23, background: K.board, border: `2px solid ${K.line}`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: Math.max(30, bw * crawl), borderRadius: 23, background: K.coral}} />
          <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(115deg, rgba(255,255,255,0) 0 18px, rgba(255,255,255,0.35) 18px 30px)',
            backgroundPosition: `${((t - at) * 60) % 48}px 0`}} />
        </div>
        {s2 ? (
          <div style={{position: 'absolute', left: 50, top: 210, fontFamily: HAND, fontWeight: 700, fontSize: 64, color: K.teal, whiteSpace: 'nowrap',
            opacity: clamp((t - at2) / 0.2), transform: `translateY(${((1 - qOut(clamp((t - at2) / 0.3))) * 20).toFixed(1)}px) rotate(-1.5deg)`}}>{s2}</div>
        ) : null}
      </Tile>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Kata
const Kata = ({E, t, o}) => {
  const W = E.width, a = o.start, at = num(o.at, a + 0.4), kAt = num(o.kickerAt, a + 0.1), subAt = num(o.subAt, at + 0.6);
  const f = faceOr(E, a), s = String(o.text || ''), kicker = String(o.kicker || ''), sub = String(o.sub || '');
  const fs = Math.min(110, (W - 260) / Math.max(1, twF(s, 100, 800, HEAD)) * 100);
  const tw = Math.min(W - 120, twF(s, fs, 800, HEAD) + 130), th = fs * 1.25 + (sub ? 100 : 0) + 70;
  const x = W / 2 - tw / 2, y = clamp(f.y + f.h * 0.75, E.height * 0.32, capCanvas(E) - th - 60);
  const sw = qOut(clamp((t - at - 0.2) / 0.35));
  return (
    <AbsoluteFill>
      {kicker ? (
        // the note is a small coral label pinned above the tile, so it reads over any footage
        <div style={{position: 'absolute', left: x + 24, top: y - 86, padding: '4px 26px 8px', borderRadius: 18, background: K.coral, boxShadow: `0 6px 0 #D9502F`,
          fontFamily: HAND, fontWeight: 700, fontSize: 60, lineHeight: '66px', color: K.tile, whiteSpace: 'nowrap',
          opacity: clamp((t - kAt) / 0.2), transform: `translateY(${((1 - qOut(clamp((t - kAt) / 0.3))) * 24).toFixed(1)}px) rotate(-3deg)`}}>{kicker}</div>
      ) : null}
      {t >= at - 0.05 ? (
        <Tile x={x} y={y} w={tw} h={th} t={t} at={at} r={44}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 34, display: 'flex', justifyContent: 'center'}}>
            <div style={{position: 'relative', fontFamily: HEAD, fontWeight: 800, fontSize: fs, lineHeight: `${Math.round(fs * 1.2)}px`, color: K.ink, whiteSpace: 'nowrap'}}>
              <div style={{position: 'absolute', left: -14, top: fs * 0.55, height: fs * 0.5, width: `calc(${(sw * 100).toFixed(1)}% + 28px)`, background: K.butter, borderRadius: 10, zIndex: 0}} />
              <span style={{position: 'relative'}}>{s}</span>
            </div>
          </div>
          {sub ? <div style={{position: 'absolute', left: 0, right: 0, top: 44 + fs * 1.2, textAlign: 'center', fontFamily: BODY, fontWeight: 800, fontSize: 46, color: K.teal,
            opacity: clamp((t - subAt) / 0.2)}}>{sub}</div> : null}
        </Tile>
      ) : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ Ladang
const Ladang = ({E, t, o}) => {
  const W = E.width, a = o.start, at = num(o.at, a + 0.2), at2 = num(o.text2At, at + 1.0);
  const f = faceOr(E, a), s1 = String(o.text || ''), s2 = String(o.text2 || '');
  const tw = Math.min(W - 160, 820), th = 520, x = W / 2 - tw / 2, y = clamp(f.y + f.h * 0.66, E.height * 0.3, E.height * 0.86 - th);
  const sx = 40, sy = 40, sw = tw - 80, sh = 330;
  const rows = 4, cols = 9;
  return (
    <AbsoluteFill>
      <Tile x={x} y={y} w={tw} h={th} t={t} at={a + 0.05} r={44}>
        <svg width={tw} height={th} style={{position: 'absolute', inset: 0}}>
          <defs><clipPath id="ub-ladang"><rect x={sx} y={sy} width={sw} height={sh} rx={28} /></clipPath></defs>
          <g clipPath="url(#ub-ladang)">
            <rect x={sx} y={sy} width={sw} height={sh} fill={K.tealL} />
            <circle cx={sx + sw - 90} cy={sy + 70} r={36} fill={K.butter} />
            {/* the house at the back */}
            <g transform={`translate(${sx + sw / 2 - 90} ${sy + 34})`} stroke={K.ink} strokeWidth={5} strokeLinejoin="round">
              <path d="M0 70 L90 8 L180 70 Z" fill={K.coral} />
              <rect x={16} y={68} width={148} height={84} fill={K.tile} />
              <rect x={74} y={98} width={32} height={54} rx={4} fill={K.butter} />
              <rect x={30} y={88} width={30} height={26} rx={3} fill={K.tealL} />
              <rect x={120} y={88} width={30} height={26} rx={3} fill={K.tealL} />
            </g>
            {/* the field in front: furrows, and seedlings that come up row by row from the front */}
            <rect x={sx} y={sy + 186} width={sw} height={sh - 186} fill={K.soil} />
            {Array.from({length: rows}, (_, j) => {
              const ry = sy + 205 + j * 33, rq = clamp((t - at - (rows - 1 - j) * 0.28) / 0.5);
              return (
                <g key={j}>
                  <path d={`M${sx + 10} ${ry + 12} H${sx + sw - 10}`} stroke="#9C7148" strokeWidth={6} strokeLinecap="round" />
                  {Array.from({length: cols}, (_, i) => {
                    const cx = sx + 40 + i * ((sw - 80) / (cols - 1)) + (j % 2 ? 16 : 0), q = land(clamp(rq * 1.6 - i * 0.06));
                    if (q <= 0) return null;
                    const hh = (14 + 6 * j) * q, sway = Math.sin(t * 2.4 + i + j) * 2 * q;
                    return (
                      <g key={i} transform={`translate(${cx} ${ry + 8})`}>
                        <path d={`M0 0 Q${sway} ${-hh * 0.6} ${sway} ${-hh}`} stroke={K.leaf} strokeWidth={4} fill="none" strokeLinecap="round" />
                        <ellipse cx={sway - 8 * q} cy={-hh} rx={10 * q} ry={5 * q} fill={K.leaf} transform={`rotate(-30 ${sway - 8 * q} ${-hh})`} />
                        <ellipse cx={sway + 8 * q} cy={-hh - 2} rx={10 * q} ry={5 * q} fill={K.leaf} transform={`rotate(30 ${sway + 8 * q} ${-hh - 2})`} />
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
          <rect x={sx} y={sy} width={sw} height={sh} rx={28} fill="none" stroke={K.line} strokeWidth={3} />
        </svg>
        <div style={{position: 'absolute', left: 50, top: sy + sh + 26, display: 'flex', alignItems: 'baseline', gap: 22, whiteSpace: 'nowrap'}}>
          <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 76, color: K.ink, opacity: clamp((t - at) / 0.2)}}>{s1}</div>
          {s2 ? <div style={{fontFamily: HAND, fontWeight: 700, fontSize: 60, color: K.coral, opacity: clamp((t - at2) / 0.2),
            transform: `translateY(${((1 - qOut(clamp((t - at2) / 0.3))) * 18).toFixed(1)}px)`}}>{s2}</div> : null}
        </div>
      </Tile>
    </AbsoluteFill>
  );
};

export const OVERLAYS = {UbinPage, Hitung, Pasangan, Batang, Kata, Ladang};
export const CAPTIONS = {ubin: UbinCaption};
export const LAYERS = {ubin: {under: Papan}};
export const FOOTAGE = {ubin: ubinFootage};
