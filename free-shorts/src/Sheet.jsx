import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ShotView} from './Shot.jsx';

// Contact sheet: one row per shot, 3 frames (start, middle, end) + labels and any flagged problems.
export const SHEET = {cell: 270, cols: 3, label: 300};
export const sheetSize = (n) => ({width: SHEET.label + SHEET.cols * (SHEET.cell + 10) + 10, height: n * (SHEET.cell * 16 / 9 + 10) + 10});

export const Sheet = ({rows}) => (
  <AbsoluteFill style={{background: '#1e1e1e', fontFamily: 'Arial, Helvetica, sans-serif', color: '#fff'}}>
    {rows.map((r, i) => (
      <div key={i} style={{position: 'absolute', left: 10, top: 10 + i * (SHEET.cell * 16 / 9 + 10), display: 'flex', gap: 10}}>
        <div style={{width: SHEET.label - 10, fontSize: 22, lineHeight: 1.3}}>
          <div style={{fontSize: 34, fontWeight: 900}}>{r.shot.id}</div>
          <div>{r.shot.duration.toFixed(2)} s</div>
          <div style={{color: '#bbb', fontSize: 19, marginTop: 8}}>{r.text}</div>
          {r.flags.map((f, j) => <div key={j} style={{color: '#ff6b6b', fontSize: 19, marginTop: 6}}>⚠ {f}</div>)}
        </div>
        {r.times.map((t, j) => (
          <div key={j} style={{position: 'relative'}}>
            <ShotView shot={r.shot} t={t} width={SHEET.cell} />
            <div style={{position: 'absolute', left: 6, top: 4, fontSize: 18, background: 'rgba(0,0,0,.6)', padding: '1px 5px'}}>{t.toFixed(2)}s</div>
          </div>
        ))}
      </div>
    ))}
  </AbsoluteFill>
);
