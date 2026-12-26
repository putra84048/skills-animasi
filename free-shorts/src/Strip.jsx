// Dev/QA: a grid of shot frames (one cell per [shot, t]).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ShotView} from './Shot.jsx';
export const stripSize = ({cells, cell = 240, cols = 9}) => ({width: Math.min(cols, cells.length) * (cell + 4), height: Math.ceil(Math.ceil(cells.length / cols) * (cell * 16 / 9 + 4))});
export const Strip = ({cells, cell = 240, cols = 9}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {cells.map((c, i) => (
      <div key={i} style={{position: 'absolute', left: (i % cols) * (cell + 4), top: Math.floor(i / cols) * (cell * 16 / 9 + 4)}}>
        <ShotView shot={c.shot} t={c.t} width={cell} />
      </div>
    ))}
  </AbsoluteFill>
);
