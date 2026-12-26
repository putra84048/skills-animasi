import React from 'react';
import {Composition, Still} from 'remotion';
import {Short} from './Short.jsx';
import {Sheet, SHEET} from './Sheet.jsx';

export const Root = () => (
  <>
    <Composition
      id="Short"
      component={Short}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
      defaultProps={{plan: null}}
      calculateMetadata={({props}) => ({durationInFrames: Math.max(1, props.plan?.durationInFrames || 300)})}
    />
    <Still id="Sheet" component={Sheet} width={SHEET.pad + SHEET.cols * (SHEET.tw + SHEET.pad)} height={1000} defaultProps={{tiles: []}}
      calculateMetadata={({props}) => ({height: SHEET.pad + Math.max(1, Math.ceil(props.tiles.length / SHEET.cols)) * (SHEET.th + SHEET.lab + SHEET.pad)})} />
  </>
);
