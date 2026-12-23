import React, {useMemo} from 'react';
import * as THREE from 'three';
import {drawAmygdala, drawBrain, drawCap, drawChar, drawPigeon, CharArgs, fs, HAND, hazard, led79, poly, rr, text, Face, C} from './draw';
import {Beam, Beams, Billboard, Bx, Cy, Glow, Pic, Sp, To, Toon, useLiveTex, useTex} from './three';
import {INK, rnd, V3} from './util';

/* ================= 2D actors ================= */
const U = 0.002; // 1 drawing unit = 2 mm of set: a character stands ~1.5 units tall
export const Actor: React.FC<CharArgs & {pos?: V3; mode?: 'full' | 'y'; roll?: number; s?: number; sq?: number; res?: number; tint?: string; filter?: string; pivot?: number; flip?: boolean}> = ({pos, mode, roll = 0, s = 1, sq = 0, res = 1, tint = '#fff', filter, pivot = 0, flip, ...a}) => {
  const W = 1000 * res;
  const map = useLiveTex((c) => { if (filter) c.filter = filter; c.scale(res, res); c.translate(500, 940); if (flip) c.scale(-1, 1); drawChar(c, a); }, W, W);
  return (
    <Billboard pos={pos} mode={mode} roll={roll} s={s}>
      <group position={[0, -pivot, 0]} scale={[1 + sq * 0.6, 1 - sq, 1]}>
        <mesh position={[0, 440 * U, 0]} castShadow renderOrder={2}><planeGeometry args={[2, 2]} /><meshBasicMaterial map={map} color={tint} transparent alphaTest={0.35} toneMapped={false} side={THREE.DoubleSide} /></mesh>
      </group>
    </Billboard>
  );
};
/** any other live 2D drawing on a card */
export const Card2D: React.FC<{draw: (c: C) => void; w: number; h: number; ox: number; oy: number; pos?: V3; mode?: 'full' | 'y'; roll?: number; s?: number | V3; res?: number; tint?: string; order?: number; shadow?: boolean}> = ({draw, w, h, ox, oy, pos, mode = 'y', roll, s, res = 1, tint = '#fff', order = 2, shadow = true}) => {
  const map = useLiveTex((c) => { c.scale(res, res); c.translate(ox, oy); draw(c); }, w * res, h * res);
  return (
    <Billboard pos={pos} mode={mode} roll={roll} s={s}>
      <mesh position={[(w / 2 - ox) * U, (oy - h / 2) * U, 0]} castShadow={shadow} renderOrder={order}><planeGeometry args={[w * U, h * U]} /><meshBasicMaterial map={map} color={tint} transparent alphaTest={0.35} toneMapped={false} /></mesh>
    </Billboard>
  );
};
export const Pigeon: React.FC<{pos: V3; f: number; s?: number; roll?: number; lw?: number; speed?: number; order?: number}> = ({pos, f, s = 0.8, roll = 0, lw = 7, speed = 0.75, order}) => (
  <Card2D w={520} h={560} ox={250} oy={280} pos={pos} s={s} roll={roll} mode="full" order={order} draw={(c) => drawPigeon(c, f * speed, lw, f % 60 < 4)} />
);
export const CapCard: React.FC<{pos: V3; roll: number; s?: number}> = ({pos, roll, s = 1}) => <Card2D w={420} h={260} ox={170} oy={190} pos={pos} roll={roll} s={s} mode="full" draw={(c) => drawCap(c, '#E23B34', 7)} />;
export const Brain: React.FC<{pos: V3; f: number; face?: Face; s?: number; tint?: string; flip?: boolean}> = ({pos, f, face, s = 1, tint, flip}) => (
  <Card2D w={620} h={540} ox={300} oy={500} pos={pos} s={flip ? [-s, s, s] : s} tint={tint} draw={(c) => drawBrain(c, {draw: f * 0.42, face, t: f, lw: 7})} />
);
export const Amygdala: React.FC<{pos: V3; f: number; arm: number; s?: number; sq?: number; tint?: string}> = ({pos, f, arm, s = 1, sq = 0, tint}) => (
  <Card2D w={560} h={560} ox={280} oy={530} pos={pos} s={[s * (1 + sq * 0.7), s * (1 - sq), s]} tint={tint} draw={(c) => drawAmygdala(c, {arm, t: f, lw: 8})} />
);

/* ================= sky ================= */
export const Sky: React.FC<{top?: string; mid?: string; bot?: string; pos?: V3; r?: number}> = ({top = '#2D8CFF', mid = '#2D8CFF', bot = '#79BEFF', pos, r = 150}) => {
  const t = useTex((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(0.47, mid); g.addColorStop(0.54, bot); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, w, h); }, 16, 512, top + mid + bot);
  return <mesh position={pos} renderOrder={-10}><sphereGeometry args={[r, 32, 24]} /><meshBasicMaterial map={t} side={THREE.BackSide} toneMapped={false} depthWrite={false} /></mesh>;
};
export const Cloud: React.FC<{pos: V3; s?: number; seed?: number; c?: string; em?: string}> = ({pos, s = 1, seed = 0, c = '#FFFFFF', em = '#5a6f92'}) => {
  const g = useMemo(() => [0, 1, 2, 3, 4, 5].map((i) => ({p: [(i - 2.5) * 0.62, Math.sin((i / 5) * Math.PI) * 0.42 + rnd(seed + i) * 0.16, rnd(seed + i + 9) * 0.5 - 0.25] as V3, r: 0.42 + Math.sin((i / 5) * Math.PI) * 0.34 + rnd(seed + i * 3) * 0.1})), [seed]);
  return <group position={pos} scale={[s, s * 0.82, s * 0.7]}>{g.map((b, i) => <mesh key={i} position={b.p}><sphereGeometry args={[b.r, 20, 14]} /><Toon color={c} emissive={em} emissiveIntensity={0.55} /></mesh>)}</group>;
};

/* ================= tower ================= */
const lattice = (w: number, d: number, y0: number, y1: number, step: number, t = 0.13): Beam[] => {
  const L: Beam[] = []; const X = w / 2, Z = d / 2; const cs: [number, number][] = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]];
  for (const [x, z] of cs) L.push([[x, y0, z], [x, y1, z], t * 1.5]);
  for (let y = y1; y > y0 + 0.01; y -= step) for (let i = 0; i < 4; i++) {
    const [ax, az] = cs[i], [bx, bz] = cs[(i + 1) % 4]; const lo = Math.max(y0, y - step);
    L.push([[ax, y, az], [bx, y, bz], t], [[ax, y, az], [bx, lo, bz], t * 0.75], [[bx, y, bz], [ax, lo, az], t * 0.75]);
  }
  return L;
};
export const Tower: React.FC<{H?: number; queue?: boolean; ink?: number}> = ({H = 60, ink = 3.5}) => {
  const beams = useMemo(() => lattice(3.1, 2.3, -H, -0.32, 2.4), [H]);
  const gus = useMemo(() => { const g: V3[] = []; for (let y = -0.4; y > -14; y -= 2.4) for (const x of [-1.55, 1.55]) g.push([x, y, 1.15]); return g; }, []);
  const rail = useMemo<Beam[]>(() => { const L: Beam[] = []; const P: V3[] = [[-2.1, 0, 1.5], [-2.1, 0, 0], [-2.1, 0, -1.5], [-0.8, 0, -1.5], [0.6, 0, -1.5], [2.0, 0, -1.5]]; P.forEach((p) => L.push([p, [p[0], 0.95, p[2]], 0.07])); for (const y of [0.5, 0.95]) for (let i = 0; i < P.length - 1; i++) L.push([[P[i][0], y, P[i][2]], [P[i + 1][0], y, P[i + 1][2]], 0.065]); return L; }, []);
  const grate = useTex((c, w, h) => { c.fillStyle = '#4A505C'; c.fillRect(0, 0, w, h); c.fillStyle = '#2B2F38'; for (let y = 0; y < 26; y++) for (let x = 0; x < 34; x++) { rr(c, 8 + x * 30, 8 + y * 30, 22, 13, 4); c.fill(); } c.strokeStyle = '#6A7280'; c.lineWidth = 3; for (let x = 0; x < 35; x += 1) { c.beginPath(); c.moveTo(x * 30 + 3, 0); c.lineTo(x * 30 + 3, h); c.stroke(); } c.strokeStyle = '#1f222a'; c.lineWidth = 8; for (const x of [w / 3, (2 * w) / 3]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, 1024, 768);
  const hz = useTex((c, w, h) => hazard(c, w, h, 14), 2048, 128), hz2 = useTex((c, w, h) => hazard(c, w, h, 10), 1536, 128, 1);
  const ban = useTex((c, w, h) => { c.fillStyle = '#1E56C8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(0, 0, w, 40); c.fillRect(0, h - 40, w, 40); c.lineWidth = 12; c.strokeStyle = '#fff'; c.strokeRect(26, 62, w - 52, h - 124); 'FREEFALL'.split('').forEach((k, i) => text(c, k, w / 2, 160 + i * 156, 158, '#fff')); c.fillStyle = '#F5D033'; poly(c, [[w / 2 - 50, h - 160], [w / 2 + 50, h - 160], [w / 2, h - 88]]); c.fill(); }, 300, 1500);
  const warn = useTex((c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#E5484D'; c.fillRect(0, 0, w, 62); text(c, 'NO REFUNDS', w / 2, 32, 42, '#fff'); text(c, 'mid-air', w / 2, 108, 54, INK, HAND); }, 320, 150);
  return (
    <group>
      <Beams list={beams} c="#F28C28" ink={ink} />
      {gus.map((p, i) => <Cy key={i} a={[0.17, 0.17, 0.12, 6]} seg={6} c="#D8741A" pos={p} rot={[Math.PI / 2, 0, 0]} ink={2} />)}
      <Bx a={[4.4, 0.16, 3.2]} pos={[0, -0.09, 0]} c="#3A3F49" ink={ink} />
      <Pic map={grate} w={4.1} h={2.9} pos={[0, 0.001, 0]} rot={[-Math.PI / 2, 0, 0]} lit />
      <Bx a={[4.5, 0.3, 0.12]} pos={[0, -0.1, 1.62]} map={hz} ink={ink} /><Bx a={[4.5, 0.3, 0.12]} pos={[0, -0.1, -1.62]} map={hz} ink={ink} />
      <Bx a={[3.24, 0.3, 0.12]} pos={[2.25, -0.1, 0]} rot={[0, Math.PI / 2, 0]} map={hz2} ink={ink} /><Bx a={[3.24, 0.3, 0.12]} pos={[-2.25, -0.1, 0]} rot={[0, Math.PI / 2, 0]} map={hz2} ink={ink} />
      <Beams list={rail} c="#F5D033" ink={ink} />
      {/* winch: motor housing, drum, cable, hook boom */}
      <group position={[-1.45, 0, -0.95]}>
        <Bx a={[0.8, 0.5, 0.5]} r={0.05} pos={[0, 0.27, 0]} c="#D9483B" ink={ink} /><Cy a={[0.17, 0.17, 0.6, 1]} pos={[0.1, 0.66, 0]} rot={[0, 0, Math.PI / 2]} c="#8C95A3" ink={ink} />
        {[-0.18, 0.38].map((x) => <Cy key={x} a={[0.25, 0.25, 0.05, 1]} pos={[x, 0.66, 0]} rot={[0, 0, Math.PI / 2]} c="#565D69" ink={2} />)}
        <Pic map={warn} w={0.62} h={0.29} pos={[0, 0.27, 0.256]} /><Cy a={[0.05, 0.05, 0.1, 1]} pos={[-0.3, 0.57, 0.1]} c="#6BD36B" ink={2} />
      </group>
      <group position={[0.55, -2.75, 1.28]}><Bx a={[0.98, 4.7, 0.05]} pos={[0, 0, -0.03]} c="#143E94" ink={ink} /><Pic map={ban} w={0.92} h={4.6} pos={[0, 0, 0.012]} />{[-0.4, 0.4].map((x) => <Cy key={x} a={[0.04, 0.04, 0.1, 1]} pos={[x, 2.18, 0.03]} rot={[Math.PI / 2, 0, 0]} c="#C9CED6" ink={2} />)}</group>
    </group>
  );
};

/* ================= park ================= */
export const Tree: React.FC<{pos: V3; s?: number; i?: number; ink?: number; cs?: string[]}> = ({pos, s = 1, i = 0, ink = 2.5, cs = ['#4F8F3A', '#5FA544', '#3F7F3C']}) => (
  <group position={pos} scale={s} rotation={[0, i * 1.7, 0]}>
    <Cy a={[0.13, 0.2, 1.2, 1]} seg={8} c="#8A5A34" pos={[0, 0.6, 0]} ink={ink} />
    {([[0, 1.75, 0, 0.8], [0.52, 1.45, 0.15, 0.55], [-0.5, 1.5, -0.1, 0.58], [0.08, 2.35, 0.05, 0.52]] as number[][]).map((b, k) => <Sp key={k} a={b[3]} seg={14} pos={[b[0], b[1], b[2]]} c={cs[(i + (k > 2 ? 1 : 0)) % cs.length]} ink={ink} />)}
  </group>
);
const CARS = ['#E5484D', '#2F6FDB', '#F5F5F0', '#F5C433', '#30333B', '#2FA58A', '#C9CED6', '#F47B20'];
export const MiniCar: React.FC<{pos: V3; r?: number; c: string}> = ({pos, r = 0, c}) => (
  <group position={pos} rotation={[0, r, 0]}>
    <Bx a={[1.7, 0.55, 3.6]} pos={[0, 0.5, 0]} c={c} ink={2} /><Bx a={[1.45, 0.5, 1.8]} pos={[0, 1.0, -0.2]} c="#BFE0F5" ink={2} /><Bx a={[1.4, 0.1, 1.5]} pos={[0, 1.28, -0.2]} c={c} ink={0} />
    {[[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.1], [0.85, -1.1]].map(([x, z], i) => <Cy key={i} a={[0.36, 0.36, 0.2, 1]} seg={10} pos={[x, 0.36, z]} rot={[0, 0, Math.PI / 2]} c="#23242A" ink={0} />)}
  </group>
);
export const ParkFromAbove: React.FC<{y: number}> = ({y}) => {
  const g = useTex((c, w, h) => {
    c.fillStyle = '#689F38'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i += 2) { c.fillStyle = 'rgba(255,255,170,.10)'; c.fillRect((i * w) / 40, 0, w / 40, h); }
    for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(40,90,20,.35)' : 'rgba(200,230,120,.4)'; c.fillRect(rnd(i) * w, rnd(i + 5000) * h, 4, 9); }
    const S = w / 120; c.save(); c.translate(w / 2, h / 2); c.scale(S, S); // world units, x right, z down
    const path = () => { c.beginPath(); c.moveTo(-60, 20); c.bezierCurveTo(-30, 10, -12, 22, -4, 12); c.bezierCurveTo(6, 0, 2, -20, 20, -60); }; c.lineCap = 'round'; path(); c.lineWidth = 4.4; c.strokeStyle = '#B99B63'; c.stroke(); path(); c.lineWidth = 3.7; c.strokeStyle = '#EAD4A0'; c.stroke();
    c.beginPath(); c.ellipse(-22, -16, 9, 6, 0.3, 0, 7); c.fillStyle = '#4FB4E8'; c.fill(); c.lineWidth = 0.7; c.strokeStyle = '#EAD4A0'; c.stroke();
    c.fillStyle = '#5B6270'; c.beginPath(); c.roundRect(3, -13, 30, 26, 1.5); c.fill(); c.strokeStyle = '#E8E8E8'; c.lineWidth = 0.7; c.stroke(); c.fillRect(33, -3, 30, 6);
    c.strokeStyle = '#fff'; c.lineWidth = 0.22; for (const z of [-12, -1.2, 1.2, 12]) for (let i = 0; i <= 11; i++) { const x = 4.5 + i * 2.5; const d = z < 0 ? (z < -5 ? 5 : -5) : z > 5 ? -5 : 5; c.beginPath(); c.moveTo(x, z); c.lineTo(x, z + d); c.stroke(); }
    c.setLineDash([1.4, 1.2]); c.strokeStyle = '#F5D033'; c.beginPath(); c.moveTo(5, 0); c.lineTo(32, 0); c.stroke(); c.setLineDash([]);
    c.restore();
  }, 2048, 2048);
  const cars = useMemo(() => Array.from({length: 26}, (_, i) => ({x: 5.75 + (i % 11) * 2.5, z: i < 11 ? -9.6 : i < 22 ? 9.6 : 3.6, c: CARS[Math.floor(rnd(i + 3) * 8)], on: rnd(i * 3.3) > 0.22, r: i % 2 ? Math.PI : 0})), []);
  const trees = useMemo(() => Array.from({length: 46}, (_, i) => ({p: [rnd(i) * 96 - 48, 0, rnd(i + 77) * 96 - 48] as V3, s: 1.3 + rnd(i + 5) * 1.3, i})).filter(({p}) => !(p[0] > -3 && p[0] < 37 && Math.abs(p[2]) < 17) && !(Math.abs(p[0] + 22) < 12 && Math.abs(p[2] + 16) < 9)), []);
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[120, 120]} /><meshBasicMaterial map={g} toneMapped={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}><circleGeometry args={[170, 48]} /><meshBasicMaterial color="#78AD45" toneMapped={false} /></mesh>
      {cars.filter((c) => c.on).map((c, i) => <MiniCar key={i} pos={[c.x, 0, c.z]} r={c.r} c={c.c} />)}
      {trees.map((t) => <Tree key={t.i} pos={t.p} s={t.s} i={t.i} ink={2} />)}
      {/* awning stalls */}
      {[[-10, 8], [-15, 2], [-9, -10]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Bx a={[3, 2, 2.4]} pos={[0, 1, 0]} c="#F5F5F0" ink={2} /><Cy a={[0.1, 2.6, 1.3, 1]} seg={4} rot={[0, Math.PI / 4, 0]} pos={[0, 2.6, 0]} c={['#E5484D', '#2F6FDB', '#F5C433'][i]} ink={2} /></group>)}
    </group>
  );
};
export const Ferris: React.FC<{pos: V3; f: number; s?: number}> = ({pos, f, s = 1}) => {
  const a = f * 0.012; const wheel = useMemo<Beam[]>(() => { const L: Beam[] = []; for (const z of [-0.35, 0.35]) for (let i = 0; i < 12; i++) { const p = (k: number, r: number): V3 => [Math.cos((k / 12) * Math.PI * 2) * r, Math.sin((k / 12) * Math.PI * 2) * r, z]; L.push([p(i, 0.3), p(i, 4), 0.08], [p(i, 4), p(i + 1, 4), 0.12], [p(i, 3.3), p(i + 1, 3.3), 0.07]); } return L; }, []);
  const legs = useMemo<Beam[]>(() => [[[-2.2, -5.2, 0.7], [0, 0, 0.5], 0.2], [[2.2, -5.2, 0.7], [0, 0, 0.5], 0.2], [[-2.2, -5.2, -0.7], [0, 0, -0.5], 0.2], [[2.2, -5.2, -0.7], [0, 0, -0.5], 0.2]], []);
  return (
    <group position={pos} scale={s}>
      <Beams list={legs} c="#F5F5F0" ink={2.5} /><group rotation={[0, 0, a]}><Beams list={wheel} c="#E5484D" ink={2} /></group><Cy a={[0.45, 0.45, 1.3, 1]} rot={[Math.PI / 2, 0, 0]} c="#F5C433" ink={2.5} />
      {Array.from({length: 12}, (_, i) => { const t = (i / 12) * Math.PI * 2 + a; return <group key={i} position={[Math.cos(t) * 4, Math.sin(t) * 4 - 0.45, 0]}><Bx a={[0.72, 0.42, 0.62]} pos={[0, -0.12, 0]} c={CARS[i % 6]} ink={2} /><Cy a={[0.08, 0.5, 0.26, 1]} seg={8} pos={[0, 0.42, 0]} c="#fff" ink={2} /><Bx a={[0.05, 0.4, 0.05]} pos={[0, 0.2, 0]} c="#555" ink={0} /></group>; })}
    </group>
  );
};
export const Coaster: React.FC<{pos: V3; f: number; s?: number}> = ({pos, f, s = 1}) => {
  const y = (x: number) => 3.1 + Math.sin(x * 0.62) * 1.9 + Math.sin(x * 0.31 + 1) * 1.1;
  const list = useMemo<Beam[]>(() => { const L: Beam[] = []; for (let x = -13; x < 13; x += 0.45) for (const z of [-0.3, 0.3]) L.push([[x, y(x), z], [x + 0.47, y(x + 0.47), z], 0.13]); for (let x = -13; x < 13; x += 0.9) L.push([[x, y(x), -0.38], [x, y(x), 0.38], 0.08]); return L; }, []);
  const sup = useMemo<Beam[]>(() => { const L: Beam[] = []; for (let x = -12.6; x < 13; x += 1.8) { for (const z of [-0.45, 0.45]) L.push([[x, 0, z * 2], [x, y(x) - 0.05, z * 0.6], 0.1]); L.push([[x, y(x) * 0.5, -0.65], [x, y(x) * 0.5, 0.65], 0.07]); if (x < 11) L.push([[x, 0.2, 0], [x + 1.8, y(x + 1.8) * 0.85, 0], 0.06]); } return L; }, []);
  return (
    <group position={pos} scale={s}><Beams list={list} c="#2F6FDB" ink={2} /><Beams list={sup} c="#F5F5F0" ink={1.5} />
      {[0, 1, 2, 3].map((i) => { const x = -9 + ((f * 0.075) % 18) - i * 0.95; const sl = Math.atan2(y(x + 0.1) - y(x - 0.1), 0.2); return <group key={i} position={[x, y(x) + 0.32, 0]} rotation={[0, 0, sl]}><Bx a={[0.82, 0.4, 0.62]} c={i ? '#F5C433' : '#E5484D'} ink={2} /><Sp a={0.16} seg={10} pos={[0, 0.38, 0]} c="#fff" ink={2} /></group>; })}
    </group>
  );
};

/* ================= CHRONO-2 ================= */
export const LedPanel: React.FC<{vals: {ch: string; k: number}[]; pos: V3; s: number; k?: number}> = ({vals, pos, s, k = 7.5}) => {
  const g = led79(vals); const on = useMemo(() => new THREE.CircleGeometry(0.4, 20), []);
  return (
    <group position={pos} scale={s}>
      <mesh><planeGeometry args={[8, 10]} /><meshBasicMaterial color="#1A0907" toneMapped={false} /></mesh>
      {g.map((v, i) => <mesh key={i} geometry={on} position={[(i % 7) - 3, 4 - Math.floor(i / 7), 0.05]}><Glow c={v > 0.06 ? '#FF110D' : '#4A1410'} k={v > 0.06 ? 0.25 + v * v * k : 1} /></mesh>)}
    </group>
  );
};
export const Chrono: React.FC<{a: {ch: string; k: number}[]; b: {ch: string; k: number}[]; on?: boolean; ink?: number}> = ({a, b, on = true, ink = 4}) => {
  const plate = useTex((c, w, h) => { c.fillStyle = '#2B1D12'; c.fillRect(0, 0, w, h); c.lineWidth = 8; c.strokeStyle = '#E9D9B4'; c.strokeRect(12, 12, w - 24, h - 24); text(c, 'CHRONO-2', w / 2, h / 2 + 4, 84, '#F7E9C6'); }, 560, 140);
  const sw = useTex((c, w, h) => { c.fillStyle = '#EAD9B2'; c.fillRect(0, 0, w, h); text(c, 'OFF', 62, h / 2 + 2, 46, '#3B2A1C'); text(c, 'ON', w - 54, h / 2 + 2, 46, '#C2342D'); }, 420, 90);
  const lab = useTex((c, w, h) => { c.fillStyle = '#EAD9B2'; c.fillRect(0, 0, w, h); text(c, 'NUMBERS / SEC: YES', w / 2, h / 2 + 2, 44, '#5A4330'); }, 560, 70);
  return (
    <group>
      {/* strap */}
      <Cy a={[0.36, 0.36, 0.78, 1]} pos={[0, 0, -0.32]} rot={[0, 0, Math.PI / 2]} s={[1.25, 1, 1]} c="#3A2A20" ink={ink} />
      <Bx a={[1.72, 1.36, 0.34]} r={0.1} c="#7A4E2D" ink={ink} /><Bx a={[1.52, 1.16, 0.1]} r={0.05} pos={[0, 0, 0.16]} c="#EAD9B2" ink={ink * 0.7} />
      {[[-0.77, 0.59], [0.77, 0.59], [-0.77, -0.59], [0.77, -0.59]].map(([x, y], i) => <group key={i} position={[x, y, 0.175]} rotation={[0, 0, 0.6 + i]}><Cy a={[0.05, 0.05, 0.05, 1]} rot={[Math.PI / 2, 0, 0]} c="#C9CED6" ink={2} /><Bx a={[0.075, 0.016, 0.012]} pos={[0, 0, 0.026]} c="#3b3f47" ink={0} /></group>)}
      {[-0.35, 0.35].map((x, i) => <group key={i}><Bx a={[0.62, 0.72, 0.06]} r={0.025} pos={[x, 0.07, 0.215]} c="#2A1C14" ink={2.5} /><LedPanel vals={i ? b : a} pos={[x, 0.07, 0.25]} s={0.064} /></group>)}
      <Bx a={[0.72, 0.19, 0.03]} pos={[0, -0.41, 0.225]} map={plate} ink={2.5} /><Pic map={lab} w={0.5} h={0.0625} pos={[0, -0.545, 0.2145]} />
      <Pic map={sw} w={0.56} h={0.12} pos={[0, 0.5, 0.213]} />
      {/* toggle on top */}
      <Bx a={[0.42, 0.09, 0.2]} r={0.02} pos={[0, 0.71, 0]} c="#C9CED6" ink={2.5} /><Cy a={[0.055, 0.04, 0.2, 1]} pos={[on ? 0.06 : -0.06, 0.82, 0]} rot={[0, 0, on ? -0.5 : 0.5]} c="#E5484D" ink={2.5} />
      {[0.25, 0, -0.25].map((y) => <Cy key={y} a={[0.05, 0.05, 0.08, 1]} pos={[0.88, y, 0]} rot={[0, 0, Math.PI / 2]} c="#D9B45B" ink={2} />)}
    </group>
  );
};

/* ================= brain room ================= */
export const BrainRoom: React.FC<{f: number; red?: number; deskPaper: THREE.Texture; paperAt?: V3; children?: React.ReactNode; sit?: boolean}> = ({f, red = 0, deskPaper, paperAt = [-0.3, 0.046, 0.05], children}) => {
  const wall = useTex((c, w, h) => { c.fillStyle = '#F4E4C1'; c.fillRect(0, 0, w, h); c.lineWidth = 5; c.strokeStyle = '#D9C193'; c.lineJoin = 'round'; for (const x0 of [0.2, 0.5, 0.8]) { c.beginPath(); for (let i = 0; i < 60; i++) { const y = i * 11 + 30, x = x0 * w + (i % 2 ? 9 : -9) + Math.sin(i * 0.4) * 14; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(190,150,90,.16)'; c.beginPath(); c.ellipse(rnd(i) * w, rnd(i + 99) * h, 4 + rnd(i + 7) * 9, 3 + rnd(i) * 6, 0, 0, 7); c.fill(); } }, 2048, 1024);
  const floor = useTex((c, w, h) => { c.fillStyle = '#B97A45'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 5; x++) { c.fillStyle = ['#C08350', '#B07040', '#C98D58', '#A9693A'][Math.floor(rnd(y * 7 + x) * 4)]; c.fillRect(x * 260 + (y % 2) * 130 + 3, y * 64 + 3, 254, 58); } }, 1024, 1024);
  const rug = useTex((c, w) => { ['#E5484D', '#F47B20', '#F5D033', '#4CAF6A', '#2F8FDB', '#7B55C7', '#F07AA0', '#FFF3D6'].forEach((k, i) => { c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 6 - i * 58, 0, 7); fs(c, k, 7); }); }, 1024, 1024);
  const out = useLiveTex((c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2D8CFF'); g.addColorStop(1, '#A9DBFF'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (const [x, y, s] of [[120, 130, 1], [430, 330, 1.3], [760, 120, 1.1]]) { const X = ((x + f * 0.8) % 1100) - 80; c.fillStyle = '#fff'; for (const [a, b, r] of [[0, 0, 40], [44, -20, 48], [92, 0, 40], [46, 14, 44]]) { c.beginPath(); c.ellipse(X + a * s, y + b * s, r * s, r * s * 0.72, 0, 0, 7); c.fill(); } }
    c.save(); c.translate(690 - f * 1.3, -60 - ((f * 1.4) % 120)); c.lineCap = 'butt'; for (const [lw, k] of [[24, INK], [14, '#F28C28']] as [number, string][]) { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); for (const x of [0, 130]) { c.moveTo(x, 0); c.lineTo(x, 900); } for (let y = 0; y < 900; y += 120) { c.moveTo(0, y); c.lineTo(130, y); c.moveTo(0, y); c.lineTo(130, y + 120); c.moveTo(130, y); c.lineTo(0, y + 120); } c.stroke(); } c.restore();
    c.save(); c.translate(60 + f * 3.1, 310 + Math.sin(f * 0.06) * 26); c.scale(0.72, 0.72); drawPigeon(c, f * 0.16, 8, f % 50 < 6); c.restore();
  }, 1024, 512);
  const [wl, wr] = useMemo(() => [0, 0.5].map((o) => { const t = out.clone(); t.repeat.set(0.5, 1); t.offset.set(o, 0); return t; }), [out]);
  wl.needsUpdate = wr.needsUpdate = true;
  const panic = useTex((c, w, h) => { c.fillStyle = '#1A1A1A'; c.fillRect(0, 0, w, h); text(c, 'PANIC', w / 2, h / 2 + 5, 104, '#F5D033'); }, 400, 130);
  const hz = useTex((c, w, h) => hazard(c, w, h, 6), 512, 256);
  const sign = useTex((c, w, h) => { c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2FA58A'; c.fillRect(0, 0, w, 66); text(c, 'DAYS SINCE', w / 2, 34, 44, '#fff'); text(c, 'LAST PANIC', w / 2, 98, 40, INK); text(c, '0', w / 2, 196, 130, '#E5484D'); }, 360, 270);
  const books = useMemo(() => { const b: {x: number; y: number; h: number; w: number; c: string; r: number}[] = []; let n = 0; for (let s = 0; s < 4; s++) { let x = -0.62; while (x < 0.55) { const w = 0.06 + rnd(n) * 0.07; if (rnd(n + 50) > 0.1) b.push({x: x + w / 2, y: 0.18 + s * 0.52, h: 0.28 + rnd(n + 20) * 0.14, w: w * 0.9, c: ['#E5484D', '#2F6FDB', '#2FA58A', '#F5C433', '#8E5BD0', '#F47B20', '#5A4330'][Math.floor(rnd(n + 9) * 7)], r: rnd(n + 70) > 0.85 ? 0.16 : 0}); x += w; n++; } } return b; }, []);
  const Eye = ({x, m}: {x: number; m: THREE.Texture}) => (
    <group key={x} position={[x, 2.72, -2.86]} rotation={[0.1, -x * 0.12, 0]}>
      <mesh><circleGeometry args={[0.74, 40]} /><meshBasicMaterial map={m} toneMapped={false} /></mesh><To a={[0.8, 0.13]} c="#5B3420" /><To a={[0.68, 0.035]} pos={[0, 0, 0.06]} c="#8A5432" ink={2} />
      {Array.from({length: 8}, (_, i) => <Cy key={i} a={[0.04, 0.04, 0.05, 1]} pos={[Math.cos(i * 0.785 + 0.4) * 0.8, Math.sin(i * 0.785 + 0.4) * 0.8, 0.13]} rot={[Math.PI / 2, 0, 0]} c="#D9B45B" ink={1.5} />)}
      <mesh position={[-0.25, 0.3, 0.02]} rotation={[0, 0, 0.7]}><planeGeometry args={[0.5, 0.09]} /><meshBasicMaterial color="#fff" transparent opacity={0.4} /></mesh>
    </group>
  );
  return (
    <group>
      <mesh position={[0, 1.2, 0]} scale={[1.02, 1.06, 1]} rotation={[0, 1.57, 0]} receiveShadow><sphereGeometry args={[4.1, 48, 32]} /><Toon map={wall} side={THREE.BackSide} emissive="#F4E4C1" emissiveIntensity={0.12} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[4.05, 48]} /><Toon map={floor} /></mesh>
      <To a={[3.92, 0.09]} rot={[Math.PI / 2, 0, 0]} pos={[0, 0.06, 0]} c="#8A5432" ink={2.5} />
      <Cy a={[1.75, 1.78, 0.04, 1]} seg={48} pos={[0.1, 0.02, 0.5]} c="#7a4a2a" ink={3} /><Pic map={rug} w={3.5} h={3.5} pos={[0.1, 0.045, 0.5]} rot={[-Math.PI / 2, 0, 0]} tr lit={false} c={red ? '#e8c0c0' : '#fff'} />
      {Eye({x: -1.02, m: wl})}{Eye({x: 1.02, m: wr})}
      {/* drafting desk: tilted board, trestle legs, ledge, tools */}
      <group position={[0.95, 0, -0.55]} rotation={[0, -0.32, 0]}>
        <Beams list={useMemo<Beam[]>(() => [[[-0.75, 0, 0.35], [-0.6, 0.98, 0.1], 0.08], [[-0.75, 0, -0.45], [-0.6, 0.98, -0.1], 0.08], [[0.75, 0, 0.35], [0.6, 0.98, 0.1], 0.08], [[0.75, 0, -0.45], [0.6, 0.98, -0.1], 0.08], [[-0.7, 0.3, 0], [0.7, 0.3, 0], 0.07], [[-0.72, 0.18, 0.3], [-0.72, 0.18, -0.4], 0.06], [[0.72, 0.18, 0.3], [0.72, 0.18, -0.4], 0.06]], [])} c="#8A5432" />
        <group position={[0, 1.04, 0]} rotation={[0.3, 0, 0]}>
          <Bx a={[1.95, 0.08, 1.2]} c="#C98D58" /><Bx a={[1.95, 0.09, 0.05]} pos={[0, 0.05, 0.6]} c="#8A5432" ink={2.5} />
          <Pic map={deskPaper} w={0.72} h={0.9} pos={paperAt} rot={[-Math.PI / 2, 0, 0.04]} />
          <Bx a={[0.72, 0.015, 0.09]} pos={[0.3, 0.055, -0.1]} rot={[0, 1.2, 0]} c="#F5D98A" ink={2} />
          <Cy a={[0.09, 0.08, 0.22, 1]} pos={[0.24, 0.15, -0.42]} c="#2F8FDB" ink={2.5} />{[-0.03, 0.02, 0.05].map((x, i) => <Cy key={i} a={[0.013, 0.013, 0.26, 1]} seg={6} pos={[0.24 + x, 0.32, -0.42 + x * 0.5]} rot={[0.1, 0, -x * 5]} c={['#E5484D', '#F5C433', '#2FA58A'][i]} ink={1.5} />)}
        </group>
        <group position={[0.76, 1.12, -0.36]}>{/* banker's lamp */}
          <Cy a={[0.16, 0.19, 0.05, 1]} c="#D9B45B" ink={2.5} /><Cy a={[0.022, 0.022, 0.46, 1]} pos={[0, 0.24, 0]} c="#D9B45B" ink={2} />
          <Cy a={[0.135, 0.135, 0.52, 1]} th={[0, Math.PI]} open rot={[0, 0, Math.PI / 2]} pos={[-0.08, 0.44, 0.04]} c="#1F9A58" em="#0d5a30" ink={2.5} /><Sp a={0.14} seg={16} s={[0.25, 1, 1]} pos={[-0.34, 0.45, 0.04]} c="#1F9A58" ink={2} /><Sp a={0.14} seg={16} s={[0.25, 1, 1]} pos={[0.18, 0.45, 0.04]} c="#1F9A58" ink={2} />
          <mesh position={[-0.08, 0.43, 0.04]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 0.42, 10]} /><Glow c="#FFE9A8" k={2.2} /></mesh><pointLight position={[-0.1, 0.3, 0.15]} color="#FFD98A" intensity={2.2} distance={2.4} />
          <Cy a={[0.006, 0.006, 0.16, 1]} pos={[0.1, 0.3, 0.1]} c="#D9B45B" ink={1} />
        </group>
      </group>
      {/* bookshelf */}
      <group position={[-2.55, 0, -1.7]} rotation={[0, 0.85, 0]}>
        <Bx a={[1.5, 2.3, 0.06]} pos={[0, 1.15, -0.2]} c="#7A4A2A" /><Bx a={[0.08, 2.3, 0.44]} pos={[-0.74, 1.15, 0]} c="#A9693A" /><Bx a={[0.08, 2.3, 0.44]} pos={[0.74, 1.15, 0]} c="#A9693A" />
        {[0.06, 0.6, 1.12, 1.64, 2.28].map((y) => <Bx key={y} a={[1.5, 0.07, 0.44]} pos={[0, y, 0]} c="#C08350" ink={2.5} />)}{books.map((b, i) => <Bx key={i} a={[b.w, b.h, 0.28]} pos={[b.x, b.y - 0.08 + b.h / 2, 0.03]} rot={[0, 0, b.r]} c={b.c} ink={1.8} />)}
        <Sp a={0.17} pos={[-0.35, 2.52, 0]} c="#4FB4E8" ink={2.5} /><To a={[0.2, 0.014]} pos={[-0.35, 2.52, 0]} rot={[0, 0.4, 0.4]} c="#D9B45B" ink={1.5} /><Cy a={[0.05, 0.11, 0.09, 1]} pos={[-0.35, 2.34, 0]} c="#D9B45B" ink={2} />
        <Cy a={[0.11, 0.08, 0.17, 1]} pos={[0.4, 2.4, 0]} c="#D9713A" ink={2.5} />{[0, 1, 2, 3].map((i) => <Sp key={i} a={0.09} seg={10} s={[0.6, 1.5, 0.6]} pos={[0.4 + Math.cos(i * 1.6) * 0.07, 2.58, Math.sin(i * 1.6) * 0.07]} rot={[Math.sin(i * 1.6) * 0.5, 0, -Math.cos(i * 1.6) * 0.5]} c="#4F8F3A" ink={2} />)}
      </group>
      {/* red alarm: bracket, base, caged dome */}
      <group position={[0, 3.98, -2.25]} rotation={[0.7, 0, 0]}>
        <Bx a={[0.5, 0.12, 0.3]} r={0.03} c="#C9CED6" ink={2.5} /><Cy a={[0.17, 0.2, 0.1, 1]} pos={[0, -0.1, 0]} c="#565D69" ink={2.5} />
        <mesh position={[0, -0.17, 0]} rotation={[Math.PI, 0, 0]}><sphereGeometry args={[0.16, 20, 12, 0, 7, 0, 1.6]} /><Glow c={red ? '#FF3B30' : '#B3282B'} k={red ? 1 + red * 3 : 1} /></mesh>{[0, 1.57].map((r) => <To key={r} a={[0.175, 0.014]} arc={Math.PI} rot={[Math.PI, r, 0]} pos={[0, -0.16, 0]} c="#C9CED6" ink={1.5} />)}
      </group>
      <Pic map={sign} w={0.62} h={0.47} pos={[2.95, 1.95, -1.75]} rot={[0, -1.02, 0]} /><Bx a={[0.7, 0.55, 0.04]} pos={[2.975, 1.95, -1.77]} rot={[0, -1.02, 0]} c="#5B3420" ink={2.5} />
      {/* PANIC button on its post */}
      <group position={[-0.95, 0, 0.55]}>
        <Cy a={[0.24, 0.28, 0.06, 1]} pos={[0, 0.07, 0]} c="#565D69" ink={2.5} /><Cy a={[0.06, 0.06, 0.5, 1]} pos={[0, 0.32, 0]} c="#8C95A3" ink={2.5} />
        <Bx a={[0.62, 0.36, 0.44]} pos={[0, 0.72, 0]} map={hz} /><Bx a={[0.46, 0.16, 0.02]} pos={[0, 0.72, 0.225]} map={panic} ink={2.5} /><Cy a={[0.2, 0.2, 0.05, 1]} pos={[0, 0.92, 0]} c="#C9CED6" ink={2.5} />
        <Cy a={[0.15, 0.16, 0.12, 1]} pos={[0, red > 0 ? 0.955 : 1.0, 0]} c="#E5484D" em={red ? '#ff2010' : '#300'} ink={2.5} />
      </group>
      {children}
    </group>
  );
};

/* ================= toy cars & snacks ================= */
const Wheel: React.FC<{pos: V3; r?: number; spin?: number}> = ({pos, r = 0.17, spin = 0}) => (
  <group position={pos} rotation={[0, 0, spin]}><Cy a={[r, r, 0.12, 1]} rot={[Math.PI / 2, 0, 0]} c="#23242A" ink={2.5} /><Cy a={[r * 0.58, r * 0.58, 0.13, 1]} rot={[Math.PI / 2, 0, 0]} c="#D5DAE0" ink={1.5} /><Bx a={[r * 0.9, 0.03, 0.135]} c="#8C95A3" ink={0} /><Bx a={[0.03, r * 0.9, 0.135]} c="#8C95A3" ink={0} /></group>
);
export const ToyPickup: React.FC<{spin?: number; crush?: number}> = ({spin = 0, crush = 0}) => (
  <group>{/* faces +x */}
    <Bx a={[1.5, 0.22, 0.62]} r={0.06} pos={[0, 0.29, 0]} c="#E23B34" /><group scale={[1 - crush * 0.35, 1, 1]} position={[0.28, 0, 0]}><Bx a={[0.5, 0.2, 0.58]} r={0.06} pos={[0.22, 0.46, 0]} c="#E23B34" />{[-0.18, 0.18].map((z) => <Cy key={z} a={[0.07, 0.07, 0.04, 1]} rot={[0, 0, Math.PI / 2]} pos={[0.475, 0.44, z]} c="#FFF3B0" em="#FFE27A" emi={0.5} ink={2} />)}{[-0.06, 0, 0.06].map((z) => <Bx key={z} a={[0.02, 0.12, 0.03]} pos={[0.475, 0.44, z]} c="#C9CED6" ink={1} />)}<Bx a={[0.09, 0.08, 0.68]} r={0.03} pos={[0.5, 0.26, 0]} c="#D5DAE0" ink={2.5} /></group>
    <Bx a={[0.5, 0.34, 0.56]} r={0.08} pos={[0.02, 0.62, 0]} c="#E23B34" /><Bx a={[0.02, 0.2, 0.44]} pos={[0.272, 0.65, 0]} c="#BFE4F8" ink={2} />{[-0.285, 0.285].map((z) => <Bx key={z} a={[0.34, 0.19, 0.02]} pos={[0.02, 0.66, z]} c="#BFE4F8" ink={2} />)}
    {[-0.29, 0.29].map((z) => <Bx key={z} a={[0.55, 0.16, 0.05]} pos={[-0.48, 0.46, z]} c="#C22F29" ink={2.5} />)}<Bx a={[0.05, 0.16, 0.6]} pos={[-0.74, 0.46, 0]} c="#C22F29" ink={2.5} /><Bx a={[1.3, 0.04, 0.64]} pos={[0, 0.3, 0]} c="#fff" ink={0} />
    {[[-0.45, 0.3], [0.45, 0.3], [-0.45, -0.3], [0.45, -0.3]].map(([x, z], i) => <Wheel key={i} pos={[x, 0.17, z]} spin={spin} />)}
  </group>
);
export const ToySedan: React.FC<{spin?: number; crush?: number}> = ({spin = 0, crush = 0}) => (
  <group>
    <Bx a={[1.5, 0.24, 0.62]} r={0.08} pos={[0, 0.31, 0]} c="#2F6FDB" /><group scale={[1 - crush * 0.35, 1, 1]} position={[0.32, 0, 0]}><Bx a={[0.46, 0.12, 0.58]} r={0.05} pos={[0.18, 0.44, 0]} c="#3F82F0" ink={2.5} />{[-0.2, 0.2].map((z) => <Sp key={z} a={0.065} seg={12} pos={[0.43, 0.36, z]} c="#FFF3B0" em="#FFE27A" emi={0.5} ink={2} />)}<Bx a={[0.08, 0.08, 0.66]} r={0.03} pos={[0.45, 0.24, 0]} c="#D5DAE0" ink={2.5} /></group>
    <Bx a={[0.72, 0.32, 0.54]} r={0.12} pos={[-0.12, 0.58, 0]} c="#2F6FDB" />{[-0.275, 0.275].map((z) => <group key={z}>{[-0.28, 0.05].map((x) => <Bx key={x} a={[0.27, 0.17, 0.02]} pos={[x, 0.61, z]} c="#CFEBFA" ink={2} />)}</group>)}<Bx a={[0.02, 0.18, 0.4]} pos={[0.245, 0.6, 0]} c="#CFEBFA" ink={2} />
    <Bx a={[1.42, 0.03, 0.64]} pos={[0, 0.33, 0]} c="#fff" ink={0} />{[-0.18, 0.18].map((z) => <Bx key={z} a={[0.03, 0.07, 0.12]} pos={[-0.755, 0.36, z]} c="#E5484D" ink={2} />)}
    {[[-0.45, 0.3], [0.45, 0.3], [-0.45, -0.3], [0.45, -0.3]].map(([x, z], i) => <Wheel key={i} pos={[x, 0.17, z]} spin={spin} />)}
  </group>
);
export const SodaCup: React.FC = () => {
  const t = useTex((c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = '#E5484D'; c.fillRect(i * 64, 0, 32, h); } c.fillStyle = '#F5D033'; c.fillRect(0, h * 0.36, w, h * 0.3); for (const x of [128, 384]) text(c, 'SODA', x, h * 0.52, 58, '#C2342D'); }, 512, 256);
  return <group><Cy a={[0.15, 0.11, 0.38, 1]} map={t} ink={3} /><Cy a={[0.17, 0.17, 0.035, 1]} pos={[0, 0.2, 0]} c="#F5F5F0" ink={2.5} /><Cy a={[0.017, 0.017, 0.34, 1]} pos={[0.04, 0.33, 0]} rot={[0, 0, -0.2]} c="#2F6FDB" ink={2} /><Cy a={[0.017, 0.017, 0.13, 1]} pos={[0.13, 0.5, 0]} rot={[0, 0, -1.2]} c="#2F6FDB" ink={2} /></group>;
};
export const FryBox: React.FC = () => <group><Cy a={[0.17, 0.12, 0.26, 1]} seg={4} rot={[0, Math.PI / 4, 0]} c="#E5484D" ink={3} /><Sp a={0.05} seg={10} pos={[0, 0, 0.11]} s={[1, 1, 0.3]} c="#F5D033" ink={2} />{Array.from({length: 7}, (_, i) => <Bx key={i} a={[0.035, 0.26, 0.035]} pos={[(i - 3) * 0.03, 0.17 + rnd(i) * 0.05, (rnd(i + 3) - 0.5) * 0.09]} rot={[0, 0, (rnd(i + 8) - 0.5) * 0.4]} c="#F9D564" ink={2} />)}</group>;

export const FoldChair: React.FC<{pos: V3; r: number; c?: string}> = ({pos, r, c = '#8C95A3'}) => (
  <group position={pos} rotation={[0, r, 0]}>
    <Beams c="#565D69" ink={2} round list={CHAIR} /><Bx a={[0.5, 0.05, 0.44]} r={0.02} pos={[0, 0.46, 0.02]} c={c} ink={2.5} /><Bx a={[0.5, 0.26, 0.04]} r={0.015} pos={[0, 0.86, -0.24]} rot={[-0.12, 0, 0]} c={c} ink={2.5} />
  </group>
);
const CHAIR: Beam[] = [-0.24, 0.24].flatMap((x): Beam[] => [[[x, 0, 0.26], [x, 1.0, -0.26], 0.035], [[x, 0, -0.28], [x, 0.48, 0.2], 0.035]]).concat([[[-0.24, 0.2, 0.15], [0.24, 0.2, 0.15], 0.03], [[-0.24, 0.12, -0.2], [0.24, 0.12, -0.2], 0.03]]);
export const Table: React.FC<{pos?: V3; r?: number; h?: number; c?: string}> = ({pos, r = 0.8, h = 0.6, c = '#C98D58'}) => <group position={pos}><Cy a={[r, r, 0.07, 1]} seg={48} pos={[0, h - 0.035, 0]} c={c} /><Cy a={[r * 0.96, r * 0.92, 0.05, 1]} seg={48} pos={[0, h - 0.09, 0]} c="#8A5432" ink={0} /><Cy a={[0.07, 0.09, h - 0.1, 1]} pos={[0, h / 2 - 0.05, 0]} c="#8A5432" /><Cy a={[0.36, 0.42, 0.06, 1]} pos={[0, 0.03, 0]} c="#6B4022" /></group>;
