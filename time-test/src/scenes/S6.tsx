import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Actor, Cloud, Coaster, Ferris, Sky, Tree} from '../lib/sets';
import {Beam, Beams, Bx, Cam, Cy, Pic, Shadow, Sp, Sun, To, useTex} from '../lib/three';
import {CREW, Look, SCI, SUBJ, text} from '../lib/draw';
import {Label} from './Brain';
import {back, inn, io, kf, lin, out, pop, rnd, V3} from '../lib/util';

const HIT = 712, NY = 1.0;
export const Stopwatch: React.FC<{pos: V3; s?: number; txt: string}> = ({pos, s = 1, txt}) => {
  const d = useTex((c, w) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 7); c.fill(); for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283, r = i % 5 ? 226 : 210; c.beginPath(); c.moveTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); c.lineTo(256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240); c.lineWidth = i % 5 ? 4 : 9; c.strokeStyle = '#1A1A1A'; c.stroke(); } c.fillStyle = '#CFE3C4'; c.strokeStyle = '#1A1A1A'; c.lineWidth = 9; c.beginPath(); c.roundRect(76, 176, 360, 160, 18); c.fill(); c.stroke(); text(c, txt, 256, 262, 148, '#1A1A1A'); text(c, 'SECONDS', 256, 384, 44, '#C2342D'); }, 512, 512, txt);
  return <group position={pos} scale={s}><Cy a={[0.3, 0.3, 0.1, 1]} rot={[Math.PI / 2, 0, 0]} c="#C9CED6" /><To a={[0.3, 0.035]} pos={[0, 0, 0.05]} c="#8C95A3" ink={3} /><Pic map={d} w={0.55} h={0.55} pos={[0, 0, 0.056]} tr /><Cy a={[0.045, 0.045, 0.1, 1]} pos={[0, 0.36, 0]} c="#8C95A3" ink={2.5} /><Cy a={[0.075, 0.075, 0.06, 1]} pos={[0, 0.43, 0]} c="#E5484D" ink={2.5} />{[-0.75, 0.75].map((a) => <Cy key={a} a={[0.035, 0.035, 0.1, 1]} pos={[Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0]} rot={[0, 0, -a]} c="#8C95A3" ink={2.5} />)}</group>;
};
const Net: React.FC<{dip: number; x: number}> = ({dip, x}) => {
  const N = 14, S = 1.45; const y = (a: number, b: number) => { const e = (1 - (a / S) ** 2) * (1 - (b / S) ** 2); return NY - 0.1 * e - dip * e ** 1.6 * Math.exp(-((a - x) ** 2) * 0.6); };
  const list: Beam[] = []; for (let i = 0; i <= N; i++) { const u = -S + (i / N) * 2 * S; for (let j = 0; j < 12; j++) { const a = -S + (j / 12) * 2 * S, b = -S + ((j + 1) / 12) * 2 * S; list.push([[u, y(u, a), a], [u, y(u, b), b], 0.024], [[a, y(a, u), u], [b, y(b, u), u], 0.024]); } }
  const fr = useMemo<Beam[]>(() => { const L: Beam[] = [], E = 1.6; const c: [number, number][] = [[-E, -E], [E, -E], [E, E], [-E, E]]; c.forEach(([a, b], i) => { const [p, q] = c[(i + 1) % 4]; L.push([[a, NY, b], [p, NY, q], 0.13], [[a, 0, b], [a, NY, b], 0.13], [[a, 0.12, b], [p, 0.12, q], 0.07], [[a, NY, b], [a + (p - a) * 0.3, 0.12, b + (q - b) * 0.3], 0.07], [[p, NY, q], [p - (p - a) * 0.3, 0.12, q - (q - b) * 0.3], 0.07]); }); return L; }, []);
  const spr = useMemo<V3[]>(() => { const p: V3[] = []; for (let i = 0; i <= 8; i++) { const u = -1.4 + i * 0.35; p.push([u, NY, 1.53], [u, NY, -1.53], [1.53, NY, u], [-1.53, NY, u]); } return p; }, []);
  return <group><Beams list={list} c="#23242A" ink={0} /><Beams list={fr} c="#F28C28" />{spr.map((p, i) => <Sp key={i} a={0.035} seg={8} pos={p} c="#C9CED6" ink={1.5} />)}</group>;
};
export const S6: React.FC<{f: number}> = ({f}) => {
  const grass = useTex((c, w, h) => { c.fillStyle = '#7CB342'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,170,.13)'; for (let i = 0; i < 16; i += 2) c.fillRect((i * w) / 16, 0, w / 16, h); for (let i = 0; i < 1400; i++) { c.fillStyle = i % 3 ? 'rgba(60,110,30,.4)' : 'rgba(225,245,140,.55)'; c.fillRect(rnd(i) * w, rnd(i + 3000) * h, 3, 9); } c.fillStyle = '#EAD4A0'; c.fillRect(0, h * 0.42, w, h * 0.045); }, 2048, 1024); grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(4, 1);
  const u = f - HIT; const dip = u < 0 ? 0 : 0.46 * Math.exp(-u * 0.055) * Math.max(-0.25, Math.cos(u * 0.3 - 0.9) / 0.62) * kf(u, [0, 3], [0, 1], lin);
  const air = u < 0 ? kf(f, [704, HIT], [3.6, 0], inn) : u > 7 && u < 25 ? 0.95 * Math.sin(((u - 7) / 18) * Math.PI) : u >= 25 && u < 35 ? 0.22 * Math.sin(((u - 25) / 10) * Math.PI) : 0;
  const sq = u < 0 ? -0.24 : u < 7 ? kf(u, [0, 3, 7], [0.1, 0.42, 0.05]) : u < 25 ? -0.12 * Math.cos(((u - 7) / 18) * Math.PI) : pop(u, 25, 0.2);
  const camX = kf(f, [742, 842], [0.1, 9.05], (x) => 0.5 - Math.cos(x * Math.PI) / 2), px = [2.75, 4.7, 6.65];
  const lines = ['"AN HOUR!"', '"SO. LONG."', '"I AGED!"']; const look: Look[] = [CREW[0], CREW[2], CREW[4]];
  return (
    <>
      <Cam pos={[camX + 0.15, kf(f, [705, 745, 790], [2.3, 2.0, 1.5]) + pop(f, HIT, 0.05), kf(f, [705, 745, 800, 855], [5.7, 5.4, 4.9, 4.1])]} look={[camX, kf(f, [705, 745, 790], [1.7, 1.45, 1.06]), 0]} fov={45} />
      <Sky bot="#BFE6FF" pos={[camX, 0, 0]} /><Sun at={[camX, 0, 0]} dir={[-4, 8, 6]} size={5.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5, 0, -8]}><planeGeometry args={[80, 40]} /><meshBasicMaterial map={grass} toneMapped={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5, -0.05, 0]}><circleGeometry args={[150, 40]} /><meshBasicMaterial color="#8CC152" toneMapped={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5, 0.004, 0]} receiveShadow><planeGeometry args={[30, 12]} /><shadowMaterial transparent opacity={0.24} /></mesh>
      <Ferris pos={[1.2, 7.4, -17]} f={f} s={1.4} /><Coaster pos={[11, 0, -19]} f={f} s={1.25} /><Ferris pos={[17, 4.2, -26]} f={f * 1.3} s={0.8} />
      {[-9, -4.6, -2.2, 4.6, 6.4, 9.2, 12.6, 15.5, 18].map((x, i) => <Tree key={i} pos={[x, 0, -10 - (i % 3) * 2]} s={1.15 + rnd(i) * 0.5} i={i} />)}
      {[[-3, 11, -40, 5], [7, 14, -44, 6], [16, 10, -40, 5], [2.5, 8, -46, 5]].map((q, i) => <Cloud key={i} pos={[q[0], q[1], q[2]]} s={q[3]} seed={i * 11} />)}
      {[[4.2, '#E5484D'], [8.4, '#2F6FDB'], [12.2, '#F5C433']].map(([x, c], i) => <group key={i} position={[x as number, 0, -6.4]}>{[-0.9, 0.9].map((k) => <Bx key={k} a={[0.08, 1.7, 0.08]} pos={[k, 0.85, 0.5]} c="#fff" ink={2.5} />)}<Bx a={[2, 0.8, 1.1]} pos={[0, 0.4, 0]} c="#F5F5F0" ink={2.5} />{Array.from({length: 8}, (_, j) => <Bx key={j} a={[0.27, 0.08, 1.5]} pos={[-0.95 + j * 0.27, 1.78, 0.1]} rot={[0.25, 0, 0]} c={j % 2 ? '#fff' : (c as string)} ink={2} />)}</group>)}
      <Bunting />
      <Net dip={dip} x={0} /><Actor look={{...SUBJ, hat: 'none'}} pos={[0, NY + 0.7 - Math.max(0, dip) + air, 0]} t={f} lw={6.5} sq={sq} roll={u >= 7 && u < 25 ? -(((u - 7) / 18) ** 1.0) * Math.PI * 2 : Math.sin(f * 0.2) * 0.04} pivot={0.8}
        face={u < 0 ? {eyes: 'panic', brow: 'worry', mouth: 'scream', sweat: 3} : u < 30 ? {eyes: 'shut', mouth: 'grit'} : {eyes: 'dizzy', brow: 'worry', mouth: 'wavy'}} pose={u < 0 ? {aL: [160, 170], aR: [160, 170], lL: [14, 20], lR: [14, 20]} : u < 25 ? {aL: [100, 80], aR: [100, 80], lL: [40, -20], lR: [40, -20], crouch: 40} : {aL: [60 + Math.sin(f * 0.3) * 12, 90], aR: [60 - Math.sin(f * 0.3) * 12, 90], lL: [24, -8], lR: [24, -8], crouch: 16, tilt: Math.sin(f * 0.25) * 10}} />
      {px.map((x, i) => { const s = 764 + i * 14, k = kf(f, [s, s + 9, s + 13, s + 28], [0.15, 1, 0.9, 1.28], out), w = Math.sin(f * 0.45 + i * 2) * 4; return (
        <React.Fragment key={i}><Shadow pos={[x, 0.012, 0]} r={0.5} /><Actor look={look[i]} pos={[x, 0, 0]} t={f} lw={6.5} sq={pop(f, s + 9, -0.08)} face={{eyes: 'dizzy', brow: 'up', mouth: i === 1 ? 'scream' : 'grin', sweat: 2}} pose={{aL: [20 + k * 66 + w, 10 + k * 78 - w], aR: [20 + k * 66 - w, 10 + k * 78 + w], stretch: 0.8 + k * 0.32, tilt: Math.sin(f * 0.3 + i) * 9, lean: Math.sin(f * 0.2 + i) * 4, lL: [14, 6], lR: [14, 6]}} />
          {f > s + 6 && <group position={[x, 1.86, 0.1]} scale={kf(f, [s + 6, s + 13], [0, 1], back)}><Label s={lines[i]} size={0.32} w={560} pos={[0, 0, 0]} rot={[0, 0, (i - 1) * -0.08]} /></group>}
          {[0, 1, 2].map((q) => { const a = f * 0.13 + q * 2.1; return <mesh key={q} position={[x + Math.cos(a) * 0.32, 1.52 + Math.sin(a) * 0.05, Math.sin(a) * 0.3]} rotation={[0, 0, a]}><octahedronGeometry args={[0.045]} /><meshBasicMaterial color="#F5D033" toneMapped={false} /></mesh>; })}
        </React.Fragment>); })}
      <Shadow pos={[9.0, 0.012, 0]} r={0.5} /><Actor look={SCI} pos={[8.85, 0, 0]} t={f} lw={6.5} res={1.3} face={{eyes: 'dead', look: [f > 838 ? 0 : -0.6, 0], brow: 'flat', mouth: 'flat'}} pose={{aR: [38, 120], aL: [14, -46], turn: f > 838 ? 0 : -0.4}} />
      {[-0.05, 0, 0.05].map((x) => <Sp key={x} a={0.034} s={[0.8, 1.35, 0.8]} pos={[9.31 + x, 0.9, 0.225]} c="#fff" ink={2.5} />)}<Stopwatch pos={[9.31, 1.13, 0.14]} s={0.86 * (1 + pop(f, 838, 0.18))} txt="2.49" />
    </>
  );
};
const Bunting: React.FC = () => <group>{Array.from({length: 34}, (_, i) => { const x = -2.4 + i * 0.45, y = 3.3 + Math.cos(((i % 11) / 11) * Math.PI * 2) * 0.16; return <mesh key={i} position={[x, y, -3.4]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.15, 0.32, 3]} /><meshBasicMaterial color={['#E5484D', '#F5D033', '#2F6FDB', '#fff'][i % 4]} toneMapped={false} /></mesh>; })}</group>;
