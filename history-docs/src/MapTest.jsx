// MapTest: one map sheet with every map feature acting at once: modern borders with side tints, Belgium focused
// (wash, glow, outline), hatching over the aggressor, two arrows on one word, 3 tanks, a plane pair, a ship then a
// burst, a missile, fire on a city, troops, and two people pinned beside the sheet with red strings. 10 s, 1920 x 1080.
// The chart comes from: node tools/mapcut.mjs chart maps/maptest_block.json maps/maptest_chart.json
// The people prints need pictures/: render with --public-dir pointing at a project folder that has
// pictures/shackleton_portrait.jpg and pictures/frank_worsley.jpg (e.g. the Endurance example).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from './look/casefile.jsx';
import {MapSheet} from './blocks/map.jsx';
import {sizeBlock} from './engine/layout.js';
import block from '../maps/maptest_block.json';
import chart from '../maps/maptest_chart.json';

// the times resolve.js would give on these words (seconds)
const T_IN = 0.3;
const PLACE_T = [1.0, 1.15, 1.3, 1.45, 1.6];
const ACT_T = [
  {t: 2.6, t1: 3.15}, {t: 2.74, t1: 3.29},          // two arrows on one word, 0.14 s apart
  {t: 3.2, t1: 5.8},                                // 3 tanks, 0.14 s apart, arriving together
  {t: 3.6, t1: 6.0},                                // two planes, 0.25 s apart
  {t: 4.0, t1: 6.4},                                // ship
  {t: 6.48, t1: 7.78},                              // burst 0.08 s after the ship lands
  {t: 6.0, t1: 7.4},                                // missile
  {t: 5.0, t1: null},                               // fire on Liege
  {t: 4.4, t1: 7.4},                                // troops
];
const PEOPLE_T = [7.6, 7.75];

const sized = sizeBlock({...block, chart}, {}, 0, null);
const B = {
  ...sized, id: 'maptest', tIn: T_IN, impact: 0.3, chart,
  places: block.places.map((p, i) => ({...p, t: PLACE_T[i]})),
  focus: block.focus.map((f) => ({...f, t: 2.0})),
  actions: block.actions.map((a, i) => ({...a, ...ACT_T[i]})),
  people: block.people.map((p, i) => ({...p, t: PEOPLE_T[i], stringT: PEOPLE_T[i] + 0.35})),
};

export const MapTest = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const z = Math.min((width - 120) / B.w, (height - 100) / B.h);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${C.desk} 0%, ${C.desk} 38%, ${C.deskEdge} 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: (width - B.w * z) / 2, top: (height - B.h * z) / 2, width: B.w, height: B.h, transformOrigin: '0 0', transform: `scale(${z})`}}>
        <MapSheet b={{...B, x: 0, y: 0}} t={t} />
      </div>
    </AbsoluteFill>
  );
};
export default MapTest;
