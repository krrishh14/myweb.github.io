import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Actor, Table} from '../lib/sets';
import {Beams, Bx, Cam, Cy, Glow, Pic, Post, Shadow, Sun, Toon, useTex} from '../lib/three';
import {CREW, fs, glyph, HAND, poly, rr, SCI, text} from '../lib/draw';
import {back, kf, pop, rnd, V3} from '../lib/util';

const DIM = 'saturate(0.42) brightness(0.9)';
export const S7: React.FC<{f: number}> = ({f}) => {
  const wall = useTex((c, w, h) => { c.fillStyle = '#3A434D'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2C343D'; c.lineWidth = 7; for (let y = 0; y < 9; y++) for (let x = -1; x < 8; x++) c.strokeRect(x * 190 + (y % 2) * 95, y * 114, 190, 114); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,.025)'; c.fillRect(rnd(i) * w, rnd(i + 70) * h, 160, 60); } }, 1400, 1024);
  const dots = useMemo(() => { const o: {p: V3; on: boolean}[] = []; '418073'.split('').forEach((d, i) => { const X = (i % 3) - 1, Y = i < 3 ? 0 : 1; for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) o.push({p: [X * 1.16 + (x - 2) * 0.17, 4.2 - Y * 1.36 - y * 0.17, 0], on: glyph(d, x, y)}); }); return o; }, []);
  const chart = useTex((c, w, h) => { c.fillStyle = '#B9BDB8'; c.fillRect(0, 0, w, h); text(c, 'RESULTS', w / 2, 40, 48, '#2b2f36'); for (let i = 0; i < 5; i++) { text(c, `#${i + 1}  "uhh..."`, w / 2, 105 + i * 46, 38, '#3a3f49', HAND); } }, 300, 340);
  const flick = f < 859 ? [1, 0.25, 0.9, 0.5][f - 855] ?? 1 : 1; const at = 896;
  const sh = kf(f, [at, at + 5, 938, 946], [0, 1, 1, 0.8], back), z = kf(f, [855, 960], [0, 1], (x) => x);
  const cone = useMemo(() => { const g = new THREE.CylinderGeometry(0.2, 1.75, 2.55, 40, 1, true); const n = g.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const k = (g.attributes.position.getY(i) + 1.275) / 2.55; a.set([1, 0.82, 0.5, 0.03 + 0.3 * k * k], i * 4); } g.setAttribute('color', new THREE.BufferAttribute(a, 4)); return g; }, []);
  const vx = [-0.98, -0.32, 0.34];
  return (
    <>
      <color attach="background" args={['#1d2228']} /><Cam pos={[0.1, 1.85 - z * 0.12, 6.6 - z * 0.85]} look={[0.08, 1.52 - z * 0.08, 0]} fov={43} />
      <ambientLight intensity={0.95} color="#A9BBD0" /><spotLight position={[0, 2.46, 0.35]} target-position={[0, 0, 0.3]} angle={0.92} penumbra={0.35} intensity={42 * flick} color="#FFD180" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.001} /><pointLight position={[0, 3.4, -1.9]} color="#FF3B30" intensity={7} distance={5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 10]} /><Toon color="#48525D" /></mesh>
      <Beams list={Array.from({length: 11}, (_, i) => [[-5 + i, 0.002, -2], [-5 + i, 0.002, 5], 0.018] as [V3, V3, number]).concat(Array.from({length: 7}, (_, i) => [[-5, 0.002, -2 + i], [5, 0.002, -2 + i], 0.018] as [V3, V3, number]))} c="#2C343D" ink={0} />
      {/* wall with observation window */}
      <mesh position={[0, 0.72, -2]} receiveShadow><planeGeometry args={[9, 1.5]} /><Toon map={wall} /></mesh><mesh position={[0, 5.6, -2]}><planeGeometry args={[9, 1.7]} /><Toon color="#333B44" /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[s * 3.3, 3, -2]}><planeGeometry args={[2.5, 6]} /><Toon map={wall} /></mesh>)}
      <Beams list={[[[-2.02, 1.5, -1.98], [2.02, 1.5, -1.98], 0.13], [[-2.02, 4.75, -1.98], [2.02, 4.75, -1.98], 0.13], [[-2.02, 1.5, -1.98], [-2.02, 4.75, -1.98], 0.13], [[2.02, 1.5, -1.98], [2.02, 4.75, -1.98], 0.13]]} c="#6A7683" />
      <mesh position={[0, 3.1, -2.9]}><planeGeometry args={[4.6, 3.6]} /><meshBasicMaterial color="#12090B" toneMapped={false} /></mesh>
      <group position={[0, 0, -2.45]}>{dots.map((d, i) => <mesh key={i} position={d.p} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.068, 0.068, 0.07, 14]} /><Glow c={d.on ? '#FF110D' : '#3A1413'} k={d.on ? 7 * flick : 1} /></mesh>)}</group>
      <mesh position={[0.2, 3.1, -1.96]} rotation={[0, 0, 0.5]}><planeGeometry args={[0.5, 3.4]} /><meshBasicMaterial color="#CFE4FF" transparent opacity={0.055} depthWrite={false} /></mesh><mesh position={[0.85, 3.1, -1.96]} rotation={[0, 0, 0.5]}><planeGeometry args={[0.16, 3.4]} /><meshBasicMaterial color="#CFE4FF" transparent opacity={0.055} depthWrite={false} /></mesh>
      {/* pendant */}
      <Cy a={[0.012, 0.012, 2.8, 1]} pos={[0, 4.1, 0.35]} c="#14171b" ink={1.5} /><Cy a={[0.06, 0.09, 0.14, 1]} pos={[0, 2.77, 0.35]} c="#8C7A55" ink={2.5} /><Cy a={[0.08, 0.36, 0.24, 1]} open pos={[0, 2.6, 0.35]} c="#4B5A52" /><mesh position={[0, 2.51, 0.35]}><sphereGeometry args={[0.095, 16, 12]} /><Glow c="#FFD180" k={3.2 * flick} /></mesh>
      <mesh geometry={cone} position={[0, 1.3, 0.35]} scale={[1, 0.93, 1]} renderOrder={8}><meshBasicMaterial vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} opacity={0.27 * flick} toneMapped={false} /></mesh>
      <Bx a={[0.62, 0.7, 0.03]} pos={[-1.75, 0.85, -1.94]} c="#6B4F3A" ink={2.5} /><Pic map={chart} w={0.54} h={0.61} pos={[-1.75, 0.85, -1.92]} c="#98a0a8" />
      {vx.map((x, i) => <React.Fragment key={i}><Shadow pos={[x, 0.012, 0.1 + (i % 2) * 0.12]} o={0.45} /><Actor look={CREW[[1, 3, 2][i]]} pos={[x, 0, 0.1 + (i % 2) * 0.12]} filter={DIM} t={f} lw={7} sq={pop(f, at + 4, -0.07)} face={sh > 0.5 ? {eyes: i === 1 ? 'dot' : 'wide', look: [0, -0.5], brow: i < 2 ? 'up' : 'skew', mouth: i === 2 ? 'wavy' : 'frown'} : {eyes: 'dot', look: [0, (f % 40) < 20 ? 0.4 : -0.4], brow: 'worry', mouth: 'flat'}} pose={{aL: [14 + sh * 16, -30 + sh * 142], aR: [14 + sh * 16, -30 + sh * 142], bob: -sh * 9, tilt: sh * (i - 1 || 0.6) * 9}} /></React.Fragment>)}
      <Shadow pos={[1.1, 0.012, 0.32]} o={0.45} /><Actor look={SCI} pos={[1.08, 0, 0.3]} filter={DIM} t={f} lw={7} face={{eyes: 'dead', look: [-0.5, 0.8], brow: f > at + 12 ? 'angry' : 'flat', mouth: f > at + 12 ? 'frown' : 'flat'}} pose={{turn: -0.5, tilt: -7, aL: [26, -64 + Math.sin(f * 0.8) * (f < at ? 5 : 0)], aR: [10, -74]}}
        prop={(c, j, lw) => { const x = 6, y = -318; c.save(); c.translate(x, y); c.rotate(-0.08); rr(c, -58, -66, 116, 146, 8); fs(c, '#8A5432', lw); c.fillStyle = '#1D4E7A'; c.fillRect(-48, -48, 96, 118); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-38, -24 + i * 24); c.lineTo(20 + (i % 2) * 16, -24 + i * 24); c.stroke(); } rr(c, -26, -80, 52, 24, 6); fs(c, '#C9CED6', lw * 0.8); c.restore(); for (const h of [j.aL[2], j.aR[2]]) { c.beginPath(); c.arc(h[0], h[1], 18, 0, 7); fs(c, '#fff', lw * 0.85); } }} />
      <Post bloom={0.85} radius={0.66} />
    </>
  );
};
export {poly, Table};
