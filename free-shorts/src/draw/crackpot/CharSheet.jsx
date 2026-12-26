// Proof sheet for Crackpot bodies: every look, then poses on two characters.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Character} from './Character.jsx';

const GB = ['engineer', 'boss', 'rival', 'diner1', 'diner2', 'diner3', 'diner4'];
const ROWS = [
  ['Giant Ball cast (day light)', GB.map((l) => [l, {look: l}])],
  ['Engineer poses', ['point', 'cheer', 'shock', 'proud', 'toast', 'think', 'walk'].map((p) => [p, p === 'walk' ? {look: 'engineer', acts: [{at: 0, to: 700, dur: 4}], face: 'happy'} : {look: 'engineer', pose: p, face: p === 'shock' ? 'aghast' : p === 'think' ? 'sceptical' : 'happy'}])],
  ['Boss poses + faces', [['angry', 'yell'], ['fist', 'furious'], ['crossed', 'glare'], ['smoke', 'smug'], ['hold2', 'scream'], ['facepalm', 'fret'], ['sit', 'calm']].map(([p, fc]) => [p + ' / ' + fc, {look: 'boss', pose: p, face: fc}])],
  ['General looks for new stories', ['hero', 'scientist', 'worker', 'chef', 'kid', 'official', 'rival'].map((l) => [l, {look: l, pose: l === 'rival' ? 'toast' : 'stand', face: l === 'rival' ? 'evil' : undefined, hold: l === 'rival' ? {kind: 'cup'} : undefined, acts: l === 'official' ? [{at: 0, turn: -0.6, gaze: 'left'}] : []}])],
];
const CW = 250, CH = 470, HEAD = 40;
export const charSheetSize = () => ({width: 7 * CW, height: ROWS.length * (CH + HEAD) + 50});
export const CharSheet = () => (
  <AbsoluteFill style={{background: '#fafaf8', fontFamily: 'Helvetica, Arial, sans-serif', color: '#1a1a1f'}}>
    <div style={{position: 'absolute', left: 14, top: 10, fontSize: 28}}>Crackpot Club bodies, SVG port (bean body, rubber-hose limbs, lit head)</div>
    {ROWS.map(([title, cells], r) => (
      <div key={r}>
        <div style={{position: 'absolute', left: 14, top: 50 + r * (CH + HEAD) + 6, fontSize: 21, color: '#464650'}}>{title}</div>
        {cells.map(([name, a], i) => (
          <div key={i} style={{position: 'absolute', left: i * CW, top: 50 + r * (CH + HEAD) + HEAD}}>
            <svg width={CW} height={CH} viewBox={`0 0 ${CW} ${CH}`} style={{display: 'block', background: 'linear-gradient(#cfe3fb 0%, #9cc6f2 62%, #2f9e94 62%, #227f78 100%)'}}>
              <Character actor={{id: `s${r}_${i}`, x: CW / 2, size: 34, ...a}} t={name === 'walk' ? 0.4 : 1} groundY={CH - 40} words={[]} light="day" />
            </svg>
            <div style={{textAlign: 'center', fontSize: 17, marginTop: -26, color: '#fff', textShadow: '0 1px 2px #000'}}>{name}</div>
          </div>
        ))}
      </div>
    ))}
  </AbsoluteFill>
);
