import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stickman} from './draw/Stickman.jsx';
import {Prop} from './draw/Props.jsx';
import {Sky, World, Vignette} from './draw/Background.jsx';
import {cameraAt, groundOf, propAt} from './lib/scene.js';
import {chunks, chunkText, fitSize, CAPTION} from './lib/captions.js';
import {CrackpotView} from './CrackpotShot.jsx';

export const Shot = ({shot}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <AbsoluteFill style={{background: '#fff'}}><ShotView shot={shot} t={frame / fps} /></AbsoluteFill>;
};

// Pure view of one shot at time t (also used by the contact sheet).
export const ShotView = ({shot, t, width = 1080}) => {
  if (shot.scene?.set) return <CrackpotView shot={shot} t={t} width={width} />;
  const g = groundOf(shot);
  const cam = cameraAt(shot, t);
  const props = shot.props || [];
  const back = props.filter((p) => !p.front), front = props.filter((p) => p.front);
  const tr = `translate(540 960) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})`;
  return (
      <svg width={width} height={(width * 16) / 9} viewBox="0 0 1080 1920" style={{display: 'block'}}>
        <Sky scene={shot.scene} uid={shot.id} />
        <g transform={tr}>
          <World scene={shot.scene} t={t} groundY={g} />
          {props.filter((p) => p.trail).map((p) => <Trail key={'tr' + p.id} prop={p} t={t} />)}
          {back.map((p) => <Prop key={p.id} prop={p} t={t} />)}
          {(shot.actors || []).filter((a) => !(a.hidden)).map((a) => <Stickman key={a.id} actor={a} t={t} groundY={g} outfit={a.outfit} />)}
          {front.map((p) => <Prop key={p.id} prop={p} t={t} />)}
        </g>
        <Vignette uid={shot.id} />
        {shot.captions !== false ? <Captions shot={shot} t={t} /> : null}
      </svg>
  );
};

function Trail({prop, t}) {
  const pts = [];
  for (let k = 0; k <= 40; k++) {
    const tt = prop.trail.from + ((Math.min(t, prop.trail.to ?? t) - prop.trail.from) * k) / 40;
    if (tt < prop.trail.from) continue;
    const s = propAt(prop, tt);
    pts.push(s);
  }
  if (t < prop.trail.from) return null;
  return <g>{pts.map((s, i) => (i % 2 ? <circle key={i} cx={s.x} cy={s.y} r={6} fill="#fff" opacity={0.85} /> : null))}</g>;
}

function Captions({shot, t}) {
  const cs = chunks(shot.words || []);
  const c = cs.find((x) => t >= x.start && t < x.end);
  if (!c) return null;
  const y = shot.captionPos === 'top' ? CAPTION.yTop : CAPTION.yBottom;
  const pop = Math.min(1, (t - c.start) / 0.08);
  return (
    <g transform={`translate(540 ${y}) scale(${0.85 + 0.15 * pop})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight={900} fontSize={fitSize(c)} stroke="#0b0b0b" strokeWidth={fitSize(c) * 0.19} strokeLinejoin="round" paintOrder="stroke" fill="#fff">
        {c.words.map((w, i) => <tspan key={i} fill={t >= w.t0 && t < w.t1 + 0.05 ? '#ffd23f' : '#fff'}>{(i ? ' ' : '') + w.w.toUpperCase()}</tspan>)}
      </text>
    </g>
  );
}
export const _unused = chunkText;
