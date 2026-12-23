import '@fontsource/montserrat/800.css';
import '@fontsource/patrick-hand/400.css';
import {ThreeCanvas} from '@remotion/three';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useDelayRender} from 'remotion';
import caps from './captions.json';
import {back, inn, kf, out} from './lib/util';
import {S1} from './scenes/S1';
import {S2, S8} from './scenes/Brain';
import {S3a, S3b} from './scenes/S3';
import {S4} from './scenes/S4';
import {S5} from './scenes/S5';
import {S6} from './scenes/S6';
import {S7} from './scenes/S7';
import {S9} from './scenes/S9';

const W = 1080, H = 1920;
const Stage: React.FC<{children: React.ReactNode; dpr?: number}> = ({children}) => (
  <ThreeCanvas width={W} height={H} flat shadows dpr={1} gl={{antialias: true, powerPreference: 'default', preserveDrawingBuffer: true}}>{children}</ThreeCanvas>
);
type S = {from: number; to: number; C: React.FC<{f: number}>; vig?: string};
const Open: React.FC<{f: number}> = ({f}) => <S1 t={f} />;
const Loop: React.FC<{f: number}> = ({f}) => <S1 t={f - 1200} />;
const SCENES: S[] = [
  {from: 0, to: 192, C: Open}, {from: 180, to: 315, C: S2, vig: 'rgba(90,45,10,.28)'}, {from: 315, to: 365, C: S3a, vig: 'rgba(20,60,45,.16)'}, {from: 365, to: 435, C: S3b, vig: 'rgba(20,60,45,.22)'},
  {from: 435, to: 600, C: S4}, {from: 600, to: 705, C: S5, vig: 'rgba(3,18,40,.5)'}, {from: 705, to: 855, C: S6}, {from: 855, to: 960, C: S7, vig: 'rgba(0,0,0,.6)'},
  {from: 960, to: 1065, C: S8, vig: 'rgba(70,0,0,.45)'}, {from: 1065, to: 1165, C: S9, vig: 'rgba(110,40,0,.32)'}, {from: 1165, to: 1200, C: Loop},
];
const Shot: React.FC<S> = ({from, C, vig}) => {
  const f = useCurrentFrame() + from;
  // circular iris: scene 2 opens out of the pupil at screen centre
  const iris = C === S2 && f < 192 ? kf(f, [180, 191], [3, 1120], inn) : null;
  const alarm = C === S8 && f >= 972 ? 0.35 * (0.45 + 0.55 * (0.5 + 0.5 * Math.cos((f - 972) * 0.42))) : 0;
  return (
    <AbsoluteFill style={iris ? {clipPath: `circle(${iris}px at 50% 50%)`} : undefined}>
      <Stage><C f={f} /></Stage>
      {vig && <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 68% at 50% 46%, transparent 55%, ${vig} 100%)`}} />}
      {C === S9 && <AbsoluteFill style={{background: 'linear-gradient(200deg, rgba(244,162,97,.30), rgba(244,162,97,.10) 60%, rgba(150,60,40,.18))', mixBlendMode: 'soft-light'}} />}
      {alarm > 0 && <AbsoluteFill style={{backgroundColor: '#E5484D', opacity: alarm}} />}
      {C === Loop && f < 1169 && <AbsoluteFill style={{backgroundColor: '#FFF6E0', opacity: kf(f, [1165, 1169], [0.75, 0], out)}} />}
    </AbsoluteFill>
  );
};
const Captions: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30; const c = caps.find((x) => t >= x.s - 0.01 && t < x.e); if (!c) return null;
  const k = (t - c.s) * 30, s = kf(k, [0, 4], [0.72, 1], back);
  return (
    <div style={{position: 'absolute', top: 1380, height: 80, left: 0, width: W, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 64, lineHeight: 1, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', transform: `scale(${s})`, whiteSpace: 'nowrap', letterSpacing: '-0.5px'}}>{c.t}</div>
    </div>
  );
};
export const Film: React.FC = () => {
  const [ok, setOk] = useState(false); const {delayRender, continueRender} = useDelayRender(); const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([document.fonts.load('800 60px Montserrat', 'A→'), document.fonts.load('400 60px "Patrick Hand"')]).then(() => { setOk(true); continueRender(h); }); }, [h, continueRender]);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {ok && SCENES.map((s) => <Sequence key={s.from} from={s.from} durationInFrames={s.to - s.from}><Shot {...s} /></Sequence>)}
      {ok && <Captions />}
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
