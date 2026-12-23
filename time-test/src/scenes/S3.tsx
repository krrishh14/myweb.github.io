import React from 'react';
import * as THREE from 'three';
import {Actor, FoldChair, FryBox, SodaCup, Table, ToyPickup, ToySedan} from '../lib/sets';
import {Bx, Cam, Cy, Pic, Post, Shadow, Sp, Sun, To, Toon, useTex} from '../lib/three';
import {CREW, Face, HAND, Pose, rr, text, fs} from '../lib/draw';
import {back, INK, kf, lin, out, pop, rnd, V3} from '../lib/util';

const Room: React.FC = () => {
  const floor = useTex((c, w, h) => { c.fillStyle = '#C98D58'; c.fillRect(0, 0, w, h); for (let x = 0; x < 16; x++) for (let y = -1; y < 5; y++) { c.fillStyle = ['#D39A63', '#C48851', '#DBA56F', '#BD8049'][Math.floor(rnd(x * 7 + y) * 4)]; c.fillRect(x * 64 + 2, y * 260 + (x % 2) * 130 + 2, 60, 256); } }, 1024, 1024);
  const wall = useTex((c, w, h) => { c.fillStyle = '#A7D3B8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 20; i++) c.fillRect((i * w) / 20, 0, w / 40, h * 0.68); c.fillStyle = '#F1F5EA'; c.fillRect(0, h * 0.68, w, h * 0.32); c.strokeStyle = '#8DBBA0'; c.lineWidth = 6; c.strokeRect(-9, h * 0.68, w + 20, 16); for (let i = 0; i < 14; i++) c.strokeRect((i * w) / 14 + 14, h * 0.75, w / 14 - 28, h * 0.19); }, 1400, 700);
  const ban = useTex((c, w, h) => { c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, w, h); c.fillStyle = '#E5484D'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 26, w, 26); text(c, 'CRASH SURVIVORS', w / 2, h * 0.36, 116, INK); text(c, '— TUESDAYS 7PM —', w / 2, h * 0.7, 86, '#C2342D'); }, 1300, 380);
  const cork = useTex((c, w, h) => { c.fillStyle = '#C99A62'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = i % 2 ? 'rgba(110,70,30,.3)' : 'rgba(255,230,180,.3)'; c.fillRect(rnd(i) * w, rnd(i + 900) * h, 5, 5); } [['#FFF', 'SEATBELTS', 30, 30], ['#F9E27A', 'HUGS 6PM', 230, 50], ['#BFE4F8', 'free bumper', 60, 200], ['#F7B7C8', 'it was SLOW', 250, 210]].forEach(([k, s, x, y], i) => { c.save(); c.translate(+x, +y); c.rotate((i - 1.5) * 0.05); rr(c, 0, 0, 170, 120, 3); fs(c, k as string, 5); text(c, s as string, 85, 62, 34, INK, HAND); c.beginPath(); c.arc(85, 8, 9, 0, 7); fs(c, '#E5484D', 4); c.restore(); }); }, 460, 360);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 9]} /><Toon map={floor} /></mesh>
      <mesh position={[0, 2, -3]} receiveShadow><planeGeometry args={[8, 4]} /><Toon map={wall} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 2.9, 2, 1]} rotation={[0, -s * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[8, 4]} /><Toon map={wall} /></mesh>)}
      <Bx a={[2.7, 0.86, 0.03]} pos={[0, 2.62, -2.95]} map={ban} /><Cy a={[0.03, 0.03, 2.9, 1]} pos={[0, 3.08, -2.95]} rot={[0, 0, Math.PI / 2]} c="#8A5432" ink={2.5} />
      <Bx a={[1.02, 0.82, 0.05]} pos={[-1.75, 1.62, -2.96]} c="#8A5432" /><Pic map={cork} w={0.92} h={0.72} pos={[-1.75, 1.62, -2.925]} lit />
      {/* wall clock, coffee table, plant */}
      <Cy a={[0.25, 0.25, 0.06, 1]} rot={[Math.PI / 2, 0, 0]} pos={[1.55, 1.72, -2.94]} c="#fff" /><Bx a={[0.02, 0.16, 0.02]} pos={[1.55, 1.79, -2.9]} c={INK} ink={0} /><Bx a={[0.13, 0.02, 0.02]} pos={[1.6, 1.72, -2.9]} c="#E5484D" ink={0} />
      <group position={[1.6, 0, -2.5]}><Bx a={[1.1, 0.06, 0.5]} pos={[0, 0.72, 0]} c="#F5F5F0" />{[-0.48, 0.48].map((x) => <Bx key={x} a={[0.05, 0.7, 0.4]} pos={[x, 0.35, 0]} c="#8C95A3" ink={2.5} />)}<Cy a={[0.14, 0.15, 0.38, 1]} pos={[-0.25, 0.95, 0]} c="#C9CED6" /><Cy a={[0.1, 0.14, 0.08, 1]} pos={[-0.25, 1.17, 0]} c="#30333B" ink={2.5} />{[0.08, 0.22, 0.36].map((x) => <Cy key={x} a={[0.05, 0.04, 0.11, 1]} pos={[x, 0.81, 0.1]} c="#fff" ink={2.5} />)}{[0, 1, 2].map((i) => <To key={i} a={[0.055, 0.028]} pos={[0.2, 0.79 + i * 0.05, -0.12]} rot={[Math.PI / 2, 0, 0]} c="#E9A6B8" ink={2} />)}</group>
      <group position={[-2.3, 0, -2.3]}><Cy a={[0.22, 0.16, 0.36, 1]} pos={[0, 0.18, 0]} c="#D9713A" />{Array.from({length: 7}, (_, i) => <Sp key={i} a={0.16} seg={12} s={[0.5, 2.1, 0.5]} pos={[Math.cos(i) * 0.16, 0.68, Math.sin(i) * 0.16]} rot={[Math.sin(i) * 0.5, 0, -Math.cos(i) * 0.5]} c={i % 2 ? '#3F7F3C' : '#5FA544'} ink={2.5} />)}</group>
    </group>
  );
};
const SIT: Pose = {lL: [48, -6], lR: [48, -6], crouch: 50};

export const S3a: React.FC<{f: number}> = ({f}) => {
  const seats = [-54, 18, 90, 162, 234].map((d, i) => { const a = (d * Math.PI) / 180; return {p: [Math.cos(a) * 1.12, 0, -Math.sin(a) * 1.35 - 0.2] as V3, r: Math.atan2(-Math.cos(a), Math.sin(a)), i}; }).sort((a, b) => a.p[2] - b.p[2]);
  return (
    <>
      <color attach="background" args={['#A7D3B8']} /><Cam pos={[0.35 - (f - 315) * 0.004, 4.3 - (f - 315) * 0.006, 6.4 - (f - 315) * 0.012]} look={[0, 0.98, -0.6]} fov={39} />
      <Sun dir={[-3, 7, 5]} amb={1.85} i={1.6} size={5.5} /><Room />
      <Table pos={[0, 0, -0.2]} r={0.52} h={0.5} /><group position={[-0.17, 0.5, -0.1]} scale={0.22} rotation={[0, 0.7, 0]}><ToyPickup /></group><group position={[0.2, 0.5, -0.24]} scale={0.22} rotation={[0, 2.6, 0]}><ToySedan /></group><group position={[0.05, 0.6, -0.5]} scale={0.5}><SodaCup /></group><group position={[-0.28, 0.56, -0.42]} scale={0.5}><FryBox /></group>
      {seats.map(({p, r, i}) => {
        const at = 319 + i * 4, up = kf(f, [at, at + 7], [0, 1], back), w = Math.sin(f * 0.6 + i) * 9 * up;
        const both = i === 2; const face: Face = up > 0.4 ? {eyes: i % 2 ? 'happy' : 'dot', brow: 'up', mouth: 'grin', blush: true, look: [0, 0]} : {eyes: 'dot', mouth: 'smile', look: [-p[0] * 0.5, 0.3]};
        return <React.Fragment key={i}><FoldChair pos={p} r={i === 0 ? -0.45 : i === 4 ? 0.45 : r} c={['#8C95A3', '#B9857A'][i % 2]} /><Shadow pos={[p[0], 0.01, p[2] + 0.1]} r={0.45} /><Actor look={CREW[i]} pos={[p[0], 0.03 + up * 0.025, p[2] + 0.3]} t={f} lw={8} sq={pop(f, at + 6, -0.05)} face={face} pose={{...SIT, aR: [18 + up * 146 + w, 10 + up * 162 + w * 1.6], aL: both ? [18 + up * 146 - w, 10 + up * 160 - w] : [16, -34], turn: -p[0] * 0.6, tilt: Math.sin(f * 0.2 + i) * 4}} /></React.Fragment>;
      })}
    </>
  );
};

const HIT = 388;
export const S3b: React.FC<{f: number}> = ({f}) => {
  // clock runs normally, then drops to ~1/6 speed at impact
  const s = f < HIT ? f - HIT : (f - HIT) * 0.17 + 2.6 * (1 - Math.exp(-(f - HIT) * 0.28));
  const x = s < 0 ? -s * 0.052 : 0, reb = Math.max(0, s), cr = f >= HIT ? 0.9 : 0;
  const fly = (v: V3, p0: V3, g = 0.0032): V3 => [p0[0] + v[0] * reb, p0[1] + v[1] * reb - g * reb * reb, p0[2] + v[2] * reb];
  const h = 0.6, on = f >= HIT;
  return (
    <>
      <color attach="background" args={['#A7D3B8']} /><Cam pos={[0.32 - (f - 365) * 0.0016, 0.88 + (f - 365) * 0.0006, 3.05 - (f - 365) * 0.004]} look={[0, 0.85, 0]} fov={32} roll={pop(f, HIT, 0.03)} />
      <Sun dir={[-3, 6, 4]} amb={1.8} i={1.75} size={4} /><group position={[0, 0, -0.6]}><Room /></group>
      <Table r={0.95} h={h} />
      <group position={[0, h, 0.12]} rotation={[0, 0.86, 0]}>
        <group position={[-0.33 - x - reb * 0.011, 0.07 * Math.sin(Math.min(3.1, reb * 0.3)) * 0.8, 0]} rotation={[0, reb * 0.02, -Math.sin(Math.min(3.1, reb * 0.28)) * 0.3]} scale={0.42}><ToyPickup spin={-x * 14} crush={cr} /></group>
        <group position={[0.33 + x + reb * 0.012, 0.09 * Math.sin(Math.min(3.1, reb * 0.3)) * 0.8, 0]} rotation={[0, Math.PI - reb * 0.026, -Math.sin(Math.min(3.1, reb * 0.28)) * 0.34]} scale={0.42}><ToySedan spin={-x * 14} crush={cr} /></group>
      </group>
      <group position={on ? fly([0.016, 0.054, 0.012], [0.24, h + 0.105, 0.42]) : [0.24, h + 0.105, 0.42]} rotation={on ? [reb * 0.12, 0, -reb * 0.17] : [0, 0, 0]} scale={0.55}><SodaCup /></group>
      <group position={on ? fly([-0.006, 0.062, 0.016], [-0.24, h + 0.08, -0.24]) : [-0.24, h + 0.08, -0.24]} rotation={on ? [reb * 0.1, 0, reb * 0.19] : [0, 0, 0]} scale={0.55}><FryBox /></group>
      {on && Array.from({length: 16}, (_, i) => <Bx key={i} a={[0.018, 0.13, 0.018]} pos={fly([(rnd(i) - 0.55) * 0.075, 0.045 + rnd(i + 5) * 0.05, (rnd(i + 9) - 0.4) * 0.05], [-0.2, h + 0.2, -0.2])} rot={[i + reb * 0.2, i * 2, i + reb * 0.26]} c="#F9D564" ink={2.5} />)}
      {on && Array.from({length: 9}, (_, i) => <Sp key={i} a={0.012 + rnd(i) * 0.014} seg={10} pos={fly([(rnd(i + 30) - 0.3) * 0.05, 0.06 + rnd(i + 31) * 0.04, (rnd(i + 32) - 0.5) * 0.04], [0.14, h + 0.3, 0.3])} c="#8A4A2A" ink={2} />)}
      {/* comic impact star + sparks */}
      {on && f < HIT + 34 && <Burst f={f - HIT} pos={[0, h + 0.17, 0.32]} />}
      <Actor look={CREW[1]} pos={[0.12, 0, -1.55]} t={f} lw={7} s={1.12} face={{eyes: f > HIT ? 'wide' : 'dot', brow: 'up', mouth: 'grin'}} pose={{aL: [70 + Math.sin(f * 0.25) * 14, 120], aR: [74 - Math.sin(f * 0.25) * 14, 124], tilt: Math.sin(f * 0.18) * 5}} />
      <Actor look={CREW[2]} pos={[-0.78, 0, -1.9]} t={f} face={{eyes: 'dot', mouth: 'smile'}} pose={SIT} /><Actor look={CREW[3]} pos={[0.92, 0, -1.95]} t={f} face={{eyes: 'happy', mouth: 'smile'}} pose={SIT} />
      <Post bloom={0.7} dof={{focus: 2.8, range: 0.52, falloff: 1.1, maxR: 26}} />
    </>
  );
};
const Burst: React.FC<{f: number; pos: V3}> = ({f, pos}) => {
  const t = useTex((c, w) => { c.translate(w / 2, w / 2); for (const [k, col] of [[1, '#E5484D'], [0.76, '#F9A82F'], [0.5, '#FFF6C8']] as [number, string][]) { c.beginPath(); for (let i = 0; i < 22; i++) { const r = (i % 2 ? 0.56 : 0.9 + rnd(i) * 0.1) * (w / 2) * k * 0.95, a = (i / 22) * 6.283; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fs(c, col, 9); } }, 512, 512);
  const s = kf(f, [0, 3, 9, 16], [0.3, 1, 0.75, 0], out);
  return (
    <group position={pos}>
      {f < 16 && <mesh scale={s * 0.46} rotation={[0, 0, f * 0.05]} renderOrder={6}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={t} transparent alphaTest={0.3} toneMapped={false} /></mesh>}
      {Array.from({length: 12}, (_, i) => { const a = i * 0.524 + 0.2, r = 0.12 + kf(f, [0, 34], [0, 0.34], out) * (0.7 + rnd(i) * 0.5), l = kf(f, [0, 5, 34], [0.2, 1, 0], lin); return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0.02]} rotation={[0, 0, a - Math.PI / 2]} scale={[1, l, 1]}><coneGeometry args={[0.011, 0.07, 4]} /><meshBasicMaterial color={new THREE.Color('#FFD23F').multiplyScalar(1.7)} toneMapped={false} /></mesh>; })}
    </group>
  );
};
