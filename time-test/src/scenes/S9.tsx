import React from 'react';
import * as THREE from 'three';
import {Actor, Sky, Tree} from '../lib/sets';
import {Beam, Beams, Bx, Cam, Cy, Glow, Pic, Post, Shadow, Sp, Sun, Toon, useTex} from '../lib/three';
import {CREW, sketch, SUBJ} from '../lib/draw';
import {inn, kf, kv, pick, rnd, V3} from '../lib/util';

const TINT = '#FFE0BC';
const Page: React.FC<{i: number; a: number}> = ({i, a}) => {
  const t = useTex((c, w, h) => { sketch(c, w, h, i); c.lineWidth = 8; c.strokeStyle = '#1A1A1A'; c.strokeRect(0, 0, w, h); }, 400, 480, i % 12);
  return <group rotation={[a, 0, 0]}><mesh position={[0, -0.24, 0]}><planeGeometry args={[0.4, 0.48, 1, 1]} /><meshBasicMaterial map={t} color="#FFEBD0" side={THREE.DoubleSide} toneMapped={false} /></mesh></group>;
};
export const S9: React.FC<{f: number}> = ({f}) => {
  const n = f - 1065; const wires: V3[][] = [[[-3.2, 3.0, -1.6], [0.2, 2.45, -1.3], [3.2, 3.15, -1.6]], [[-3.2, 3.5, -2.4], [-0.5, 2.85, -2.2], [3.2, 3.6, -2.5]]];
  const q = (w: V3[], k: number): V3 => [0, 1, 2].map((i) => (1 - k) ** 2 * w[0][i] + 2 * k * (1 - k) * w[1][i] + k * k * w[2][i]) as V3;
  const wb: Beam[] = wires.flatMap((w) => Array.from({length: 24}, (_, i) => [q(w, i / 24), q(w, (i + 1) / 24), 0.018] as Beam));
  const B: V3 = [0.02, 0.83, 0.64]; // flipbook
  const pos = kv(f, [1065, 1148, 1165], [[0.55, 1.5, 4.5], [0.25, 1.38, 3.85], [B[0], B[1] - 0.18, B[2] + 0.42]], f > 1148 ? inn : undefined), look = kv(f, [1065, 1148, 1165], [[0.02, 0.9, 0], [0.02, 0.86, 0], [B[0], B[1] - 0.24, B[2]]]);
  const d = Math.hypot(pos[0] - 0, pos[1] - 1, pos[2] - 0.3);
  const plank = ['#B5703C', '#A86434', '#C07A43'];
  return (
    <>
      <Cam pos={pos} look={look} fov={40} /><Sky top="#E8794E" mid="#F4A261" bot="#FFD9A0" />
      <Sun dir={[-6, 3.6, 2.5]} c="#FFB870" ac="#FFD0A0" amb={1.55} i={2.0} size={5} />
      <mesh position={[-4.6, 3.4, -30]}><circleGeometry args={[2.6, 40]} /><Glow c="#FFE2A0" k={1.35} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[16, 14]} /><Toon color="#8FA03C" /></mesh>{Array.from({length: 70}, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 6, 0.05, (rnd(i + 90) - 0.55) * 4.4]} rotation={[0, i, 0]}><coneGeometry args={[0.03, 0.13, 3]} /><Toon color={i % 2 ? '#6E8A2F' : '#B7B84E'} /></mesh>)}
      {Array.from({length: 26}, (_, i) => <Bx key={i} a={[0.26, 1.5 + (i % 2) * 0.05, 0.05]} pos={[-3.6 + i * 0.285, 0.78, -2.6]} c={plank[i % 3]} ink={2.5} />)}{[0.4, 1.2].map((y) => <Bx key={y} a={[7.6, 0.1, 0.05]} pos={[0, y, -2.54]} c="#8A5432" ink={2.5} />)}
      <Tree pos={[-3.3, 0, -5.4]} s={1.5} i={1} cs={['#C98A2E', '#D9A03C', '#A8752A']} /><Tree pos={[3.0, 0, -6]} s={1.6} i={2} cs={['#C98A2E', '#D9A03C', '#A8752A']} />
      <Beams list={wb} c="#3A2A20" ink={0} />{wires.flatMap((w, j) => Array.from({length: 11}, (_, i) => { const p = q(w, (i + 0.5) / 11); const tw = 1.8 + Math.sin(f * 0.12 + i * 1.7 + j) * 0.35; return <group key={`${j}${i}`} position={[p[0], p[1] - 0.05, p[2]]}><Cy a={[0.02, 0.025, 0.05, 1]} c="#3A2A20" ink={0} /><mesh position={[0, -0.065, 0]}><sphereGeometry args={[0.05, 14, 10]} /><Glow c="#FFC56B" k={tw} /></mesh></group>; }))}
      {/* kettle grill + cooler */}
      <group position={[1.5, 0, -1.75]}><Beams list={[[[-0.2, 0, 0.15], [0, 0.6, 0], 0.04], [[0.2, 0, 0.15], [0, 0.6, 0], 0.04], [[0, 0, -0.25], [0, 0.6, 0], 0.04]]} c="#565D69" ink={2.5} /><Sp a={0.34} s={[1, 0.8, 1]} pos={[0, 0.8, 0]} c="#B3282B" /><Cy a={[0.35, 0.35, 0.03, 1]} pos={[0, 0.82, 0]} c="#C9CED6" ink={2} /><Cy a={[0.03, 0.03, 0.08, 1]} pos={[0, 1.1, 0]} c="#30333B" ink={2.5} /></group>
      <group position={[-0.95, 0, 0.75]}><Bx a={[0.44, 0.28, 0.3]} r={0.03} pos={[0, 0.15, 0]} c="#2F8FDB" /><Bx a={[0.46, 0.08, 0.32]} r={0.03} pos={[0, 0.33, 0]} c="#F5F5F0" /><Cy a={[0.05, 0.05, 0.16, 1]} pos={[0.08, 0.45, 0]} c="#E5484D" ink={2.5} /><Cy a={[0.051, 0.051, 0.05, 1]} pos={[0.08, 0.45, 0]} c="#fff" ink={0} /></group>
      {/* webbed lawn chair */}
      <group position={[0, 0, 0.06]}>
        <Beams round c="#D5DAE0" list={[[[-0.36, 0, 0.42], [-0.36, 0.62, 0.3], 0.04], [[0.36, 0, 0.42], [0.36, 0.62, 0.3], 0.04], [[-0.36, 0, -0.3], [-0.36, 0.62, 0.05], 0.04], [[0.36, 0, -0.3], [0.36, 0.62, 0.05], 0.04], [[-0.36, 0.36, 0.36], [-0.36, 1.3, -0.36], 0.04], [[0.36, 0.36, 0.36], [0.36, 1.3, -0.36], 0.04], [[-0.36, 1.3, -0.36], [0.36, 1.3, -0.36], 0.04], [[-0.36, 0.36, 0.36], [0.36, 0.36, 0.36], 0.04]]} />
        {[-0.38, 0.38].map((x) => <Bx key={x} a={[0.08, 0.04, 0.5]} r={0.015} pos={[x, 0.65, 0.12]} c="#F5F5F0" ink={2.5} />)}
        {Array.from({length: 7}, (_, i) => <Bx key={i} a={[0.7, 0.09, 0.02]} pos={[0, 0.44 + i * 0.125, 0.29 - i * 0.096]} rot={[-0.65, 0, 0]} c={i % 2 ? '#fff' : '#2FA58A'} ink={2} />)}{[-0.24, -0.08, 0.08, 0.24].map((x, i) => <Bx key={x} a={[0.08, 1.08, 0.022]} pos={[x, 0.82, 0.005]} rot={[-0.65, 0, 0]} c={i % 2 ? '#2FA58A' : '#fff'} ink={1.5} />)}
      </group>
      <Shadow pos={[0, 0.012, 0.3]} r={0.7} />
      {([[0, -0.66, -0.12, 1], [2, 0.68, -0.18, -1]] as number[][]).map(([l, x, z, s]) => <React.Fragment key={l}><Shadow pos={[x, 0.012, z]} /><Actor look={CREW[l]} pos={[x, 0, z]} tint={TINT} t={f} lw={7} face={pick(f, [[1000, {eyes: 'wide', look: [s * 0.8, 0.8], brow: 'up', mouth: 'o'}], [1100 + l * 6, {eyes: 'happy', brow: 'up', mouth: 'grin', blush: true}], [1138, {eyes: 'wide', look: [s * 0.8, 0.8], brow: 'up', mouth: 'grin'}]])} pose={{lean: s * (11 + Math.sin(f * 0.1 + l) * 2), turn: s * 0.9, aL: s > 0 ? [18, 20] : [-20, -80], aR: s > 0 ? [-20, -80] : [18, 20], tilt: s * 6, bob: Math.abs(Math.sin(f * 0.16 + l)) * -6}} /></React.Fragment>)}
      <Actor look={{...SUBJ, harness: false}} pos={[0, 0.06, 0.4]} tint={TINT} t={f} lw={7} res={1.3} face={{eyes: 'happy', brow: 'up', mouth: f % 44 < 26 ? 'grin' : 'smile', blush: true}} pose={{lL: [46, -4], lR: [46, -4], crouch: 50, aL: [30, -30], aR: [30, -30], tilt: Math.sin(f * 0.12) * 4}} />
      {/* thick stack, bound at the top, pages riffling toward us */}
      <group position={B} rotation={[-0.28, 0, 0]}>
        {Array.from({length: 12}, (_, i) => <Bx key={i} a={[0.4 + rnd(i) * 0.015, 0.48, 0.012]} pos={[(rnd(i + 4) - 0.5) * 0.012, -0.24, -0.02 - i * 0.012]} c={i % 2 ? '#FFF6DF' : '#D9C7A0'} ink={i === 11 ? 3 : 0} />)}
        <Page i={f >= 1150 ? 0 : Math.floor(n / 3)} a={-0.03} />{f < 1158 && [0, 1, 2].map((j) => { const p = ((n / 9 + j / 3) % 1); return <Page key={j} i={Math.floor(n / 9 + j / 3) * 3 + j + 1} a={-p * p * 1.75 - 0.05} />; })}
        <Bx a={[0.42, 0.06, 0.19]} pos={[0, 0.0, -0.08]} c="#30333B" ink={2.5} />
      </group>
      {[-0.21, 0.21].map((x) => <Sp key={x} a={0.042} pos={[x, 0.66, 0.67]} c="#FFE0BC" ink={3} />)}
      {Array.from({length: 14}, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 3, 0.5 + rnd(i + 5) * 1.9 + Math.sin(f * 0.04 + i) * 0.1, -0.8 + rnd(i + 8) * 1.4 + Math.cos(f * 0.03 + i) * 0.1]}><sphereGeometry args={[0.012, 6, 6]} /><Glow c="#FFE27A" k={1.75 + Math.sin(f * 0.15 + i * 2) * 0.55} /></mesh>)}
      <Post bloom={0.75} radius={0.75} dof={{focus: d, range: 1.1, falloff: 3, maxR: f > 1150 ? 8 : 13}} />
    </>
  );
};
