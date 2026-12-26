import React from 'react';
import {Composition, Still} from 'remotion';
import {Shot} from './Shot.jsx';
import {Sheet, sheetSize} from './Sheet.jsx';
import {FaceSheet, faceSheetSize} from './draw/crackpot/FaceSheet.jsx';
import {CharSheet, charSheetSize} from './draw/crackpot/CharSheet.jsx';
import {Strip, stripSize} from './Strip.jsx';

const demo = {id: 'demo', frames: 60, duration: 2, scene: {preset: 'golf'}, actors: [{id: 'hero', x: 540, acts: []}], props: [], camera: {}, words: []};

export const Root = () => (
  <>
    <Composition id="Shot" component={Shot} width={1080} height={1920} fps={30} durationInFrames={60}
      defaultProps={{shot: demo}}
      calculateMetadata={({props}) => ({durationInFrames: props.shot.frames})} />
    <Still id="Sheet" component={Sheet} width={1000} height={1000}
      defaultProps={{rows: [{shot: demo, times: [0, 1, 1.9], text: 'demo', flags: []}]}}
      calculateMetadata={({props}) => sheetSize(props.rows.length)} />
    <Still id="FaceSheet" component={FaceSheet} width={1800} height={1000} defaultProps={{}} calculateMetadata={() => faceSheetSize()} />
    <Still id="CharSheet" component={CharSheet} width={1750} height={1000} defaultProps={{}} calculateMetadata={() => charSheetSize()} />
    <Still id="Strip" component={Strip} width={1000} height={1000} defaultProps={{cells: []}} calculateMetadata={({props}) => stripSize(props)} />
  </>
);
