import React, {useMemo} from 'react';
import {Amygdala, Brain, BrainRoom} from '../lib/sets';
import {Bx, Cam, Cy, Pic, Post, Sun, useLiveTex, useTex} from '../lib/three';
import {cereal, HAND, sketch, text} from '../lib/draw';
import {back, inn, io, kf, kv, out, pop, rnd, V3} from '../lib/util';

const Stool: React.FC<{pos: V3; h?: number}> = ({pos, h = 0.62}) => (
  <group position={pos}><Cy a={[0.24, 0.24, 0.07, 1]} pos={[0, h - 0.035, 0]} c="#E5484D" />{[0, 1, 2, 3].map((i) => { const a = i * 1.57 + 0.6; return <Cy key={i} a={[0.022, 0.026, h - 0.06, 1]} pos={[Math.cos(a) * 0.19, h / 2 - 0.04, Math.sin(a) * 0.19]} rot={[-Math.sin(a) * -0.14, 0, Math.cos(a) * 0.14]} c="#C98D58" ink={2.5} />; })}<Cy a={[0.2, 0.2, 0.025, 1]} pos={[0, 0.2, 0]} open c="#8C95A3" ink={2} /></group>
);
/** SCENE 2: warm brain room */
export const S2: React.FC<{f: number}> = ({f}) => {
  const paper = useLiveTex((c, w, h) => { sketch(c, w, h, 1 + Math.floor((f - 180) / 34)); c.fillStyle = '#FFFDF4'; const k = ((f - 180) % 34) / 30; if (k < 1) c.fillRect(0, h * k, w, h * (1 - k)); }, 400, 500);
  const a = kf(f, [180, 300], [-0.52, 0.2], (x) => x), up = kf(f, [262, 306], [0, 1]);
  const R = kf(f, [180, 230, 262, 306], [2.6, 3.35, 3.35, 3.0]);
  const pos: V3 = [Math.sin(a) * R + 0.2, 1.75 - up * 0.1, Math.cos(a) * R];
  const look: V3 = [0.32 - up * 0.3, 1.12 + up * 1.35, -0.4 - up * 2];
  return (
    <>
      <color attach="background" args={['#5a3b22']} />
      <Cam pos={pos} look={look} fov={62 - up * 12} /><Sun amb={1.95} i={1.55} dir={[-2.2, 4.2, 3.2]} c="#FFF0D2" ac="#FFF3DF" size={4.5} />
      <BrainRoom f={f - 180} deskPaper={paper} paperAt={[-0.52, 0.046, 0.12]}>
        <Stool pos={[-0.36, 0, -0.16]} h={0.72} /><Brain pos={[-0.36, 0.43, 0.14]} f={f} s={1.18} face={{eyes: 'wide', look: [0.8, 0.8], brow: f % 48 < 24 ? 'angry' : 'skew', mouth: f % 40 < 20 ? 'smirk' : 'grit', sweat: 2}} />
        {/* discarded sheets */}
        {Array.from({length: 9}, (_, i) => <Sheet key={i} i={i} pos={[Math.cos(i * 2.3) * (0.9 + rnd(i) * 0.9), 0.055 + i * 0.003, 0.7 + Math.sin(i * 2.3) * 0.8]} rot={[-Math.PI / 2, 0, i * 1.3]} />)}
        {f > 200 && <Sheet i={4} pos={[0.6 - kf(f, [204, 250], [0, 1.1]), 1.5 + Math.sin(kf(f, [204, 250], [0, 3])) * 0.5 - kf(f, [204, 250], [0, 1.4]), 0.55]} rot={[-1 + Math.sin(f * 0.2) * 0.5, Math.sin(f * 0.11) * 0.5, 0.4]} />}
      </BrainRoom>
      <Post bloom={0.55} />
    </>
  );
};
const Sheet: React.FC<{i: number; pos: V3; rot: V3; s?: number}> = ({i, pos, rot, s = 1}) => { const t = useTex((c, w, h) => { sketch(c, w, h, i); c.lineWidth = 6; c.strokeStyle = '#1A1A1A'; c.strokeRect(0, 0, w, h); }, 320, 400, i); return <Pic map={t} w={0.44 * s} h={0.55 * s} pos={pos} rot={rot} ds />; };

/** SCENE 8: the same room, alarm on */
export const S8: React.FC<{f: number}> = ({f}) => {
  const SLAM = 972; const hit = f >= SLAM; const pulse = hit ? 0.5 + 0.5 * Math.cos((f - SLAM) * 0.42) : 0;
  const paper = useTex(cereal, 480, 600);
  const arm = kf(f, [960, 968, SLAM, SLAM + 7, SLAM + 16], [0.75, 1, 0, 0.12, 0], hit ? out : io);
  const z = kf(f, [990, 1016], [0, 1]);
  const shake = hit ? pop(f, SLAM, 0.07) + Math.sin(f * 2.1) * 0.006 : 0;
  const n = Math.floor(kf(f, [1002, 1062], [0, 64], (x) => x));
  const rise = n * 0.0185;
  const pos = kv(f, [960, 990, 1016, 1064], [[-0.45, 1.6, 3.45], [-0.62, 1.55, 3.1], [0.72, 2.12, 1.95], [0.66, 2.3, 2.6]]);
  const look = kv(f, [960, 990, 1016, 1064], [[-0.88, 1.0, 0.3], [-1.0, 1.02, 0.3], [1.0, 1.08, -0.3], [1.14, 1.42, -0.3]]);
  const cols = useMemo(() => Array.from({length: 64}, (_, i) => ({x: (rnd(i) - 0.5) * 0.045, z: (rnd(i + 9) - 0.5) * 0.045, r: (rnd(i + 5) - 0.5) * 0.24, c: ['#FFFDF4', '#F6EFD9', '#FFFFFF'][i % 3]})), []);
  const tint = z > 0.5 ? '#ffe3e0' : '#fff';
  return (
    <>
      <color attach="background" args={['#3a0d0d']} />
      <Cam pos={[pos[0] + shake, pos[1] + shake * 0.7, pos[2]]} look={look} fov={kf(f, [990, 1016], [58, 46])} roll={shake * 0.5} />
      <Sun amb={hit ? 1.0 : 1.9} i={hit ? 1.2 : 1.5} dir={[-2.2, 4.2, 3.2]} c={hit ? '#FFC9B8' : '#FFF0D2'} ac={hit ? '#FFB8AE' : '#FFF3DF'} size={4.5} />
      {hit && <pointLight position={[0, 3.5, -1.8]} color="#FF2A1C" intensity={13 * pulse + 3} distance={9} />}
      <BrainRoom f={f - 700} red={hit ? 0.35 + pulse * 0.65 : 0} deskPaper={paper}>
        {/* step ladder for the shortest employee */}
        {[0.24, 0.48, 0.72].map((h, i) => <Bx key={i} a={[0.42, 0.05, 0.6 - i * 0.14]} pos={[-1.42, h - 0.025, 0.5 - i * 0.02]} c="#F5C433" ink={2.5} />)}{[-1.61, -1.23].map((x) => <Bx key={x} a={[0.05, 0.7, 0.4]} pos={[x, 0.35, 0.46]} c="#C98D58" ink={2.5} />)}
        <Amygdala pos={[-1.4, 0.72 + kf(f, [964, 968, SLAM], [0, 0.16, 0], hit ? inn : out), 0.55]} f={f} arm={arm} s={1.08} sq={pop(f, SLAM, 0.22)} />
        {hit && f < SLAM + 9 && Array.from({length: 9}, (_, i) => { const a = i * 0.7, r = 0.2 + (f - SLAM) * 0.045; return <Bx key={i} a={[0.025, 0.12, 0.02]} pos={[-0.95 + Math.cos(a) * r, 1.05 + Math.sin(a) * r, 0.7]} rot={[0, 0, a - 1.57]} c="#FFF3B0" em="#FFE27A" ink={2} />; })}
        <Stool pos={[-0.12, 0, -0.1]} /><Brain pos={[-0.12, 0.33, 0.22]} f={f * 2.6} s={1.15} tint={tint} face={{eyes: 'panic', look: [0.8, 0.6], brow: 'worry', mouth: 'grit', sweat: 5}} />
        {/* the pile */}
        <group position={[0.95, 0, -0.55]} rotation={[0, -0.32, 0]}>
          <group position={[0.6, 1.0, 0.24]}>
            <Bx a={[0.62, 0.05, 0.62]} pos={[0, -0.0, 0]} c="#8A5432" ink={2.5} />
            {cols.slice(0, n).map((q, i) => <mesh key={i} position={[q.x + Math.sin(i * 0.12 + f * 0.09) * i * 0.0011, 0.035 + i * 0.0185, q.z]} rotation={[0, q.r, 0]}><boxGeometry args={[0.44, 0.012, 0.55]} /><meshBasicMaterial color={i % 4 === 3 ? '#B9A88C' : q.c} toneMapped={false} /></mesh>)}
            {n > 0 && <Sheet i={n} pos={[0, 0.05 + rise, 0]} rot={[-Math.PI / 2, 0, cols[n - 1].r]} />}
            {n > 0 && n < 64 && [0, 1, 2].map((j) => { const p = ((f * 0.13 + j / 3) % 1); return <Sheet key={j} i={Math.floor(f * 0.13 + j / 3) * 3 + j} pos={[-1.05 * (1 - p), rise + 0.05 + Math.sin(p * 3.0) * 0.55 + (1 - p) * -0.1 * rise, 0.1 * (1 - p)]} rot={[-1.57 + (1 - p) * 1.1, (1 - p) * 0.8, (1 - p) * 2.2]} />; })}
          </group>
        </group>
      </BrainRoom>
      <Post bloom={0.8} />
    </>
  );
};
export const Label: React.FC<{s: string; pos: V3; size?: number; c?: string; rot?: V3; w?: number}> = ({s, pos, size = 0.3, c = '#fff', rot, w = 512}) => { const t = useTex((x, a, b) => { x.lineJoin = 'round'; x.font = `400 92px ${HAND}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 18; x.strokeStyle = '#1A1A1A'; x.strokeText(s, a / 2, b / 2); text(x, s, a / 2, b / 2, 92, c, HAND); }, w, 128, s); return <Pic map={t} w={(size * w) / 128} h={size} pos={pos} rot={rot} tr order={6} />; };
export {back, Stool};
