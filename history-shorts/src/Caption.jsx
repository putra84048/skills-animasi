// One spoken word at a time. Values measured on 6 Voggle Shorts (research/FRAME_MEASURES.md §1):
// centred at 0.521 H, cap height 0.0315 H, pure white, black outline 0.0058 W, hard black shadow
// +0.0066 W / +0.0037 H, faint dark glow ~0.028 W, no pop: the word is full size on its first frame,
// swaps at its spoken onset and stays until the next word (a caption on every frame).
// Font: Rubik ExtraBold, the closest free Google Font to theirs (estimated match).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Rubik';

const {fontFamily} = loadFont('normal', {weights: ['800']});
const W = 1080, H = 1920;
export const CAPTION_DEFAULT = {y: 0.521, cap: 0.0315};

export const Caption = ({words, look}) => {
  const f = useCurrentFrame();
  const c = {...CAPTION_DEFAULT, ...(look?.caption || {})};
  // the last word that has started (from frame 0 the first word shows)
  let cur = words[0];
  for (let i = 0; i < words.length; i++) { if (words[i].f <= f) cur = words[i]; else break; }
  if (!cur) return null;
  const size = (c.cap * H) / 0.7;            // Rubik cap height ≈ 0.70 em
  const stroke = 0.0058 * W, dx = 0.0066 * W, dy = 0.0037 * H, glow = 0.028 * W;
  const base = {fontFamily, fontWeight: 800, fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', position: 'absolute', left: 0, right: 0, textAlign: 'center', top: c.y * H - size * 0.55};
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* faint glow + hard shadow (drawn as an offset black copy with the same outline) */}
      <div style={{...base, color: '#000', WebkitTextStroke: `${stroke}px #000`, transform: `translate(${dx}px, ${dy}px)`, textShadow: `0 0 ${glow}px rgba(0,0,0,0.55)`}}>{cur.w}</div>
      <div style={{...base, color: '#fff', WebkitTextStroke: `${stroke}px #000`, paintOrder: 'stroke fill'}}>{cur.w}</div>
    </AbsoluteFill>
  );
};
