// Proof sheet for the Crackpot face port: the same rows as face-design/face2d.py's sheet, then every named preset.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CrackpotHead} from './Face.jsx';
import {FACES, resolveFace} from './faces.js';

const ROWS = [
  ['Head turn: features slide, hair shows on the far side, nose points the way', [
    ['turn -1', {turn: -1}], ['turn -0.5', {turn: -0.5}], ['front', {}], ['turn +0.5', {turn: 0.5}], ['turn +1', {turn: 1}], ['back view', {back: true}]]],
  ['Gaze: eyes move on their own, even when the head is turned', [
    ['look left', {gx: -1}], ['look right', {gx: 1}], ['look up', {gy: 1, brows: [[-8, 0.6], [-8, 0.6]]}],
    ['look down', {gy: -1, brows: [[-12, -0.2], [-12, -0.2]]}], ['turned, eyes on us', {turn: 0.8, gx: -0.9}],
    ['wide, darting', {eyes: ['wide', 'wide'], gx: 0.9, gy: 0.3, mouth: 'o'}]]],
  ['Expressions 1: each eye and brow set on its own', [
    ['calm', {}], ['smug', {eyes: ['half:8', 'half:8'], brows: [[-4, 0.1], [12, 0.3]], mouth: 'smirk', gx: 0.5, turn: 0.2}],
    ['angry', {brows: [[30, -0.35], [30, -0.35]], mouth: 'frown'}],
    ['furious', {eyes: ['squint', 'squint'], brows: [[34, -0.2], [34, -0.2]], mouth: 'gritted'}],
    ['happy', {eyes: ['happy', 'happy'], brows: [[-12, 0.45], [-12, 0.45]], mouth: 'smile', blush: 0.8}],
    ['wink', {eyes: ['open', 'happy'], brows: [[-8, 0.55], [14, -0.1]], mouth: 'smirk', turn: -0.25}]]],
  ['Expressions 2: mismatched eyes and brows for big moments', [
    ['sceptical', {eyes: ['open', 'half:-6'], brows: [[-18, 0.8], [22, -0.2]], mouth: 'flat', gx: -0.5, turn: -0.2}],
    ['panic', {eyes: ['wide', 'wide'], brows: [[-26, 0.6], [-26, 0.6]], mouth: 'gritted'}],
    ['shock', {eyes: ['wide', 'wide'], brows: [[-4, 1.0], [-4, 1.0]], mouth: 'o', gy: 0.2}],
    ['laugh', {eyes: ['happy', 'happy'], brows: [[-16, 0.6], [-16, 0.6]], mouth: 'laugh', blush: 0.5, tilt: 0.12}],
    ['worried', {brows: [[-26, 0.3], [-26, 0.3]], mouth: 'wobble', gy: -0.5, gx: -0.3}],
    ['evil grin', {eyes: ['half:-14', 'half:-14'], brows: [[28, -0.2], [28, -0.2]], mouth: 'grin', turn: 0.3}]]],
  ['Light: the card shades like a rounded object and takes the scene colour', [
    ['flat (today)', {eyes: ['half:8', 'half:8'], mouth: 'smirk', hat: 'bowler'}],
    ['day sun', {eyes: ['half:8', 'half:8'], mouth: 'smirk', hat: 'bowler', light: 'day'}],
    ['blue hall', {light: 'hall', turn: 0.3, mouth: 'flat'}],
    ['pink cell', {light: 'pink', eyes: ['happy', 'happy'], mouth: 'smile', blush: 0.6}],
    ['window-bar shadow', {light: 'day', bars: true, brows: [[20, -0.2], [20, -0.2]], mouth: 'frown'}],
    ['turned in sun', {light: 'day', turn: 0.7, gx: -0.4, hat: 'bowler', mouth: 'smirk'}]]],
];
const names = Object.keys(FACES);
for (let i = 0; i < names.length; i += 6) {
  ROWS.push([i === 0 ? 'Named presets (the words a story uses), day light' : '', names.slice(i, i + 6).map((n) => [n, {...resolveFace(n), light: 'day'}])]);
}

const P = 300, GAP = 34, HEAD = 46;
export const faceSheetSize = () => ({width: 6 * P, height: ROWS.length * (HEAD + P + GAP) + 60});

export const FaceSheet = () => {
  let y = 60;
  return (
    <AbsoluteFill style={{background: '#fafaf8', fontFamily: 'Helvetica, Arial, sans-serif', color: '#1a1a1f'}}>
      <div style={{position: 'absolute', left: 16, top: 14, fontSize: 30}}>Crackpot Club face, SVG port for the free engine (same rows as face2d.py)</div>
      {ROWS.map(([title, cells], r) => {
        const top = y;
        y += HEAD + P + GAP;
        return (
          <div key={r}>
            <div style={{position: 'absolute', left: 16, top: top + 10, fontSize: 22, color: '#464650'}}>{title}</div>
            {cells.map(([name, prm], i) => (
              <div key={i} style={{position: 'absolute', left: i * P, top: top + HEAD, width: P, height: P + 30}}>
                <svg width={P} height={P} viewBox={`0 0 ${P} ${P}`} style={{display: 'block', background: '#e8eaee'}}>
                  <CrackpotHead x={P / 2} y={P * 0.56} R={0.34 * P} p={prm} uid={`fs${r}_${i}`} />
                </svg>
                <div style={{textAlign: 'center', fontSize: 19, marginTop: 6}}>{name}</div>
              </div>
            ))}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
