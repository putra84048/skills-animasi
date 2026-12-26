// Three more pieces for the Case File desk:
//   stamp     a verdict stamp on its own (WAR DECLARED, GUILTY, CASE CLOSED): springs 2.2x -> 1x, shakes the frame,
//             blooms a light-burn, stamp + boom on the sound
//   myth      "NOT X. Y.": the wrong claim is typed, the red pen strikes it through (0.3 s), a red NOT lands on it,
//             then the truth types on red tape
//   timeline  a strip of small dated prints pinned along one red string, each landing on its word
import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, mono, type, SEPIA, tone, Tape, typed, Pin, out3, shadow, RedPen, penLine} from '../look/casefile.jsx';
import {Stamp, STAMP_IMPACT, drift, enter} from './exhibits.jsx';
import {seeded, hash} from '../engine/rand.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const sid = (b, tag) => `${tag}-${String(b.id || 'x').replace(/[^A-Za-z0-9_-]/g, '_')}`;

export const STAMP_FS = 64;
export const StampPiece = ({b, t}) => {
  const t0 = b.tIn;
  if (t < t0) return null;
  const dr = drift(hash(String(b.id)) % 97, t, 0.4);
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, transform: `translate(${dr.dx.toFixed(2)}px, ${dr.dy.toFixed(2)}px)`}}>
      <div style={{position: 'absolute', left: b.w / 2, top: b.h / 2, width: 0, height: 0}}>
        <Stamp id={sid(b, 'vs')} text={b.text} t={t} t0={t0} fs={b.fs || STAMP_FS} seed={hash(String(b.text)) % 50 + 3} onPaper={false} color={C.tapeRed} rot={b.rot ?? -9} />
      </div>
    </div>
  );
};
export const STAMP_PIECE_IMPACT = STAMP_IMPACT;

// "NOT X. Y."
export const Myth = ({b, t}) => {
  const s = enter(b, t);
  if (!s.on) return null;
  const imp = b.tIn + (b.impact ?? 0.3);
  const claim = String(b.text || '').toUpperCase();
  const tT = b.labelT ?? imp + 0.1;
  const a = typed(claim, t, tT, b.textCps || 28);
  const claimEnd = tT + claim.length / (b.textCps || 28);
  const strikeT = b.strikeT ?? claimEnd + 0.3;
  const su = clamp01((t - strikeT) / 0.3);
  const notU = clamp01((t - strikeT - 0.3) / 0.18);
  const truthT = b.truthT ?? strikeT + 0.6;
  const fs = b.fs || 34, padX = 40, cw = fs * 0.6;
  const lineY = 70, lw = claim.length * cw;
  const dr = drift(hash(String(b.id)) % 97, t, 0.6);
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, opacity: s.o,
      transform: `translate(${(s.dx + dr.dx).toFixed(1)}px, ${(s.dy + dr.dy).toFixed(1)}px) rotate(${((b.rot || 0) + s.r + dr.r).toFixed(3)}deg) scale(${s.s})`, filter: shadow(s.lift)}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: b.w, height: b.cardH, background: C.card, boxShadow: 'inset 0 0 0 1px rgba(90,70,40,.22), inset 0 0 26px rgba(120,90,50,.22)'}}>
        <div style={{position: 'absolute', left: padX, top: lineY - fs * 0.8, fontFamily: mono, fontWeight: 700, fontSize: fs, color: C.ink, whiteSpace: 'pre', lineHeight: 1}}>{a.txt}{a.cur ? '_' : ''}</div>
        <svg style={{position: 'absolute', left: padX, top: 0, width: lw, height: b.cardH, overflow: 'visible'}}>
          <RedPen d={penLine(-8, lineY - fs * 0.28, lw + 8, lineY - fs * 0.36, hash(claim) % 11)} u={su} width={Math.max(5, fs * 0.17)} />
        </svg>
        {notU > 0 ? <div style={{position: 'absolute', left: padX - 26, top: lineY - fs * 1.9, transform: `rotate(-6deg) scale(${(1.4 - 0.4 * out3(notU)).toFixed(3)})`, transformOrigin: '20% 80%', opacity: notU}}>
          <span style={{fontFamily: type, fontSize: 30, letterSpacing: '0.16em', color: C.tapeRed, border: `3px solid ${C.tapeRed}`, padding: '2px 10px', background: 'rgba(230,218,192,.6)'}}>NOT</span>
        </div> : null}
        <div style={{position: 'absolute', left: 0, top: 0, width: 18, height: b.cardH, background: 'rgba(120,96,60,.08)'}} />
        <div style={{position: 'absolute', left: b.w / 2 - 22 * 0.8, top: -8, zIndex: 5}}><Pin size={22} u={clamp01((t - imp + 0.05) / 0.15)} /></div>
      </div>
      <div style={{position: 'absolute', left: padX - 10, top: b.cardH - 18}}>
        <Tape text={String(b.truth || '').replace(/\.*$/, '.')} t={t} t0={truthT} size={30} red rot={-1.5} cps={b.truthCps} />
      </div>
    </div>
  );
};

// a strip of small dated prints along a red string
export const TL = {photoW: 260, photoH: 190, border: 12, gap: 70, stringY: 30, drawDur: 0.6};
export const Timeline = ({b, t}) => {
  if (t < b.tIn) return null;
  const items = b.items || [];
  const su = out3(clamp01((t - b.tIn) / TL.drawDur));
  const W = b.w, sy = TL.stringY;
  const sag = 26 + 3 * Math.sin(t * 1.4);
  const ex = 20 + (W - 40) * su;
  const cardW = TL.photoW + 2 * TL.border, cardH = TL.photoH + 2 * TL.border + 22;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h}}>
      <svg style={{position: 'absolute', left: 0, top: 0, width: W, height: 120, overflow: 'visible'}}>
        <path d={`M20 ${sy + 6} Q${(20 + ex) / 2} ${sy + sag * su + 6} ${ex} ${sy + 6}`} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="4.5" strokeLinecap="round" />
        <path d={`M20 ${sy} Q${(20 + ex) / 2} ${sy + sag * su} ${ex} ${sy}`} fill="none" stroke={C.string} strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      {items.map((it, i) => {
        const tt = it.t ?? b.tIn + 0.4 + i * 0.5;
        const x = TL.gap / 2 + i * (cardW + TL.gap);
        const cxu = (x + cardW / 2 - 20) / (W - 40);
        const yOn = sy + sag * 4 * cxu * (1 - cxu);
        const e = enter({entrance: 'drop', enterDir: [0, 1]}, t, tt);
        if (!e.on) return null;
        const dr = drift(i * 13 + 5, t, 0.8);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: yOn - 8, width: cardW, height: cardH + 60, opacity: e.o,
            transform: `translate(${(e.dx + dr.dx).toFixed(1)}px, ${(e.dy + dr.dy).toFixed(1)}px) rotate(${(((i % 2) ? 2 : -2) + dr.r).toFixed(2)}deg) scale(${e.s})`, transformOrigin: '50% 0', filter: shadow(e.lift)}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: cardW, height: cardH, background: `linear-gradient(180deg, ${C.borderTop}, ${C.border} 45%, ${C.borderBottom})`}}>
              <div style={{position: 'absolute', left: TL.border, top: TL.border, width: TL.photoW, height: TL.photoH, overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgba(40,28,12,.35)'}}>
                <Img src={staticFile(`pictures/${it.img}`)} style={{width: TL.photoW, height: TL.photoH, objectFit: 'cover', objectPosition: it.pos || '50% 40%', filter: tone(it), display: 'block'}} />
                <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 30px rgba(40,24,8,.35)'}} />
              </div>
            </div>
            <div style={{position: 'absolute', left: cardW / 2 - 22 * 0.8, top: -14, zIndex: 5}}><Pin size={22} u={clamp01((t - tt - 0.3) / 0.15)} /></div>
            <div style={{position: 'absolute', left: 10, top: cardH - 16, zIndex: 4}}>
              <Tape text={it.date || ''} t={t} t0={tt + 0.45} size={22} rot={-1.5} cps={it.cps} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
export const timelineSize = (n) => ({w: n * (TL.photoW + 2 * TL.border + TL.gap), h: TL.stringY + TL.photoH + 2 * TL.border + 100});
