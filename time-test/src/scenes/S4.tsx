import React from 'react';
import {Actor, Chrono, Cloud, Sky, Tower} from '../lib/sets';
import {Beams, Bx, Cam, Post, Shadow, Sp, Sun, useTex} from '../lib/three';
import {CREW, poly, SCI, SUBJ, text} from '../lib/draw';
import {io, kf, kv, pop, rnd, V3} from '../lib/util';

const dig = (f: number, o: number) => String(Math.floor(rnd(f * 3.7 + o) * 10));
export const ledVals = (f: number, o: number) => {
  if (f < 466) return [];
  if (f < 500) return [{ch: dig(Math.floor(f / 3), o), k: 1}];
  if (f < 535) return [{ch: dig(f, o), k: 0.85}, {ch: dig(f - 1, o), k: 0.3}];
  const b = kf(f, [535, 580], [0.6, 0.8]); return [0, 1, 2, 3].map((i) => ({ch: dig(f - i, o), k: b - i * 0.08})); // persistence-of-vision smear
};
export const S4: React.FC<{f: number}> = ({f}) => {
  const W: V3 = [0.1, 0.93, 0.3];
  const sign = useTex((c, w, h) => { c.fillStyle = '#B3282B'; c.fillRect(0, 0, w, h); c.lineWidth = 16; c.strokeStyle = '#F5D033'; c.strokeRect(20, 20, w - 40, h - 40); text(c, 'LONE STAR', w / 2, 120, 134, '#fff'); text(c, 'THRILLS', w / 2, 262, 134, '#F5D033'); for (const x of [84, w - 84]) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 48, a = i * 0.628 - 1.57; c.lineTo(x + Math.cos(a) * r, 262 + Math.sin(a) * r); } c.closePath(); c.fillStyle = '#fff'; c.fill(); } for (let i = 0; i < 24; i++) { c.beginPath(); c.arc(40 + (i * (w - 80)) / 23, 21, 7, 0, 7); c.arc(40 + (i * (w - 80)) / 23, h - 21, 7, 0, 7); c.fillStyle = '#FFF3B0'; c.fill(); } }, 1024, 360);
  const pos = kv(f, [435, 480, 590, 600], [[0.45, 1.5, 4.9], [0.3, 1.4, 4.5], [0.12, 0.93, 1.42], [0.12, 0.925, 1.38]], io);
  const look = kv(f, [435, 480, 590], [[0.12, 0.98, 0], [0.12, 0.98, 0], [0.1, 0.885, 0.3]], io);
  const d = Math.hypot(pos[0] - W[0], pos[1] - W[1], pos[2] - W[2]);
  const tug = f < 472 ? Math.sin(f * 0.7) * 0.012 : 0, snap = pop(f, 466, 0.1);
  return (
    <>
      <Cam pos={pos} look={look} fov={kf(f, [435, 480, 560], [40, 38, 32])} /><Sky /><Sun dir={[-3, 7, 6]} size={5} />
      <Tower H={24} />{[[-5, 3.5, -16, 2.6], [5, 6, -20, 3], [3.5, -5, -24, 3.6], [-7, -3, -20, 4], [7, -1, -18, 3]].map((q, i) => <Cloud key={i} pos={[q[0] + f * 0.004, q[1], q[2]]} s={q[3]} seed={i * 5} />)}
      <group position={[0.08, 0.12, -1.95]} scale={0.8}><Beams list={[[[-1.15, 0, 0], [-1.15, 2.2, 0], 0.09], [[1.15, 0, 0], [1.15, 2.2, 0], 0.09]]} c="#8C95A3" /><Bx a={[2.7, 0.95, 0.08]} pos={[0, 2.28, 0.06]} map={sign} /></group>
      {CREW.slice(0, 4).map((l, i) => <React.Fragment key={i}><Shadow pos={[-0.95 + i * 0.66, 0.012, -1.0]} /><Actor look={l} pos={[-0.95 + i * 0.66, 0, -1.02]} t={f + i * 9} lw={7.5} face={{eyes: 'wide', look: [0, 0.4], brow: 'worry', mouth: i % 2 ? 'wavy' : 'grit', sweat: 1}} pose={{aL: [14, -20], aR: [14, -20], bob: Math.sin(f * 0.3 + i) * 3, tilt: Math.sin(f * 0.1 + i) * 4}} /></React.Fragment>)}
      <Shadow pos={[-0.52, 0.012, 0.1]} /><Actor look={SCI} pos={[-0.55, 0, 0.1]} t={f} lw={6.5} res={1.3} sq={snap * 0.4} face={{eyes: 'dot', look: [0.8, 0.5], brow: f > 466 ? 'up' : 'angry', mouth: f > 466 ? 'grin' : 'smirk'}} pose={{turn: 0.9, lean: 5, aR: [62 + tug * 500, 104 - tug * 400], aL: [-38, kf(f, [466, 476], [-82, -30])]}} />
      <Shadow pos={[0.78, 0.012, 0.05]} /><Actor look={SUBJ} pos={[0.78, 0, 0.06]} t={f} lw={6.5} res={1.3} sq={snap} face={f > 466 ? {eyes: 'wide', look: [-1, 0.6], brow: 'worry', mouth: 'wavy', sweat: 2} : {eyes: 'dot', look: [-0.9, 0.5], brow: 'skew', mouth: 'flat'}} pose={{turn: -0.7, hideL: true, aR: [16, 4]}} />
      {/* the strapped arm is real geometry, so the device has something to sit on in the macro */}
      <Beams list={[[[0.67, 0.855, 0.12], [0.47, 0.85, 0.26], 0.062], [[0.47, 0.85, 0.26], [0.27, 0.92, 0.27], 0.062]]} round c="#F47B20" ink={3} /><Sp a={0.031} pos={[0.47, 0.85, 0.26]} c="#F47B20" ink={0} />
      <group position={[0, tug, 0]}>
        <Beams list={[[[0.31, 0.915, 0.27], [0.27, 0.922, 0.27], 0.085]]} round c="#D9610B" ink={3} /><Beams list={[[[0.28, 0.92, 0.27], [-0.1, 0.93, 0.27], 0.055]]} round c="#ffffff" ink={3} />
        <Sp a={0.05} pos={[-0.12, 0.93, 0.27]} c="#fff" ink={3} />{[-0.035, -0.012, 0.012, 0.035].map((y, i) => <Beams key={i} list={[[[-0.14, 0.93 + y, 0.28], [-0.2 + Math.abs(y) * 0.5, 0.93 + y * 1.5, 0.29], 0.026]]} round c="#fff" ink={2.5} />)}<Beams list={[[[-0.11, 0.96, 0.29], [-0.115, 1.01, 0.3], 0.026]]} round c="#fff" ink={2.5} />
        <group position={W} scale={0.17 * (1 + snap)}><Chrono a={ledVals(f, 1)} b={ledVals(f, 50)} on={f >= 466} ink={f > 520 ? 5 : 3} /></group>
      </group>
      <Post bloom={kf(f, [480, 580], [0.9, 1.5])} radius={0.7} dof={{focus: d, range: kf(f, [480, 580], [1.0, 0.16]), falloff: kf(f, [480, 580], [2.2, 1.3]), maxR: kf(f, [435, 480, 580], [13, 14, 26])}} />
    </>
  );
};
export {poly};
