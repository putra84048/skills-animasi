// Contact sheet: small frames in a grid with the shot id, the words and any warning under each.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';

export const SHEET = {cols: 9, tw: 216, th: 384, lab: 58, pad: 6};

export const Sheet = ({tiles = []}) => {
  const {cols, tw, th, lab, pad} = SHEET;
  return (
    <AbsoluteFill style={{background: '#1d1d1d', fontFamily: 'Helvetica, Arial, sans-serif'}}>
      {tiles.map((t, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        return (
          <div key={i} style={{position: 'absolute', left: pad + c * (tw + pad), top: pad + r * (th + lab + pad), width: tw}}>
            <Img src={t.src} style={{width: tw, height: th, display: 'block', outline: t.warn ? '4px solid #ff3b30' : 'none'}} />
            <div style={{color: t.warn ? '#ff8a80' : '#eee', fontSize: 15, lineHeight: '17px', height: lab, overflow: 'hidden', paddingTop: 3}}>
              <b>{t.label}</b> {t.text}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
