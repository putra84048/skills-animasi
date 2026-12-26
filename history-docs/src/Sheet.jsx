// Contact sheet for the self-check: one frame per beat, with its time, words and any problems found.
import React from 'react';
import {AbsoluteFill} from 'remotion';

export const Sheet = ({tiles, title}) => (
  <AbsoluteFill style={{background: '#101413', color: '#e8e2d2', fontFamily: 'Menlo, monospace', padding: 30}}>
    <div style={{fontSize: 30, marginBottom: 20}}>{title}</div>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 20}}>
      {tiles.map((x, i) => (
        <div key={i} style={{width: 450, height: 310}}>
          <img src={x.src} style={{width: 450, height: 253, display: 'block', outline: x.flags.length ? '4px solid #e0a030' : 'none'}} />
          <div style={{fontSize: 15, marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{x.label}</div>
          {x.flags.length ? <div style={{fontSize: 13, color: '#e0a030', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{x.flags.join(' · ')}</div> : null}
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
