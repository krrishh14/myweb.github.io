import React from 'react';
import {Actor, CapCard, Cloud, ParkFromAbove, Pigeon, Sky, Tower} from '../lib/sets';
import {Cam, Glow, Shadow, Sun} from '../lib/three';
import {Face, Pose, SCI, SUBJ} from '../lib/draw';
import {io, kf, kv, lin, out, pick, pop, rnd, V3} from '../lib/util';

const G = 60, HIT = 3;
const fallY = (t: number) => { const u = Math.max(0, t - 9), k = 15; return u < k ? -0.0115 * u * u : -0.0115 * k * k - 0.023 * k * (u - k) * 0.86; };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mix = (a: V3, b: V3, k: number): V3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k) as V3;

/** The whole drop as one continuous function of t. t = frame for the opening, t = frame - 1200 for the tail:
 *  frame 1199 is t = -1 and frame 0 is t = 0, so the loop point is just two adjacent frames of the same shot. */
export const S1: React.FC<{t: number}> = ({t}) => {
  const PV = 0.8; // body centre above the feet
  const c: V3 = [kf(t, [HIT, 13, 44], [1.42, 2.62, 3.5], out), PV + fallY(t), kf(t, [HIT, 40], [0.25, 0.5])];
  const roll = kf(t, [HIT, 9, 12], [0, -0.35, -0.6], lin) + kf(t, [10, 104], [0, -Math.PI * 4 + 0.6], (x) => 1 - (1 - x) ** 1.8) + (t > 104 ? Math.sin((t - 104) * 0.11) * 0.09 * kf(t, [160, 176], [1, 0]) : 0);
  const falling = t > 9;
  const flail = (o: number) => Math.sin(t * 0.55 + o) * 28;
  const pose: Pose = falling
    ? {aL: [128 + flail(0), 140 + flail(1.2)], aR: [128 + flail(2), 140 + flail(3)], lL: [34 + flail(1) * 0.7, 6 + flail(2)], lR: [34 + flail(4) * 0.7, 6 + flail(5)], turn: kf(t, [98, 106, 150, 156], [0, -0.9, 0.9, 0])}
    : {aL: [kf(t, [HIT, HIT + 4], [20, 95], out), kf(t, [HIT, HIT + 4], [12, 130], out)], aR: [kf(t, [HIT, HIT + 4], [18, 110], out), kf(t, [HIT, HIT + 4], [8, 140], out)], lean: kf(t, [HIT, 9], [0, 12]), turn: 0.6, bob: Math.sin(t * 0.25) * 2, lL: [6, 3], lR: [kf(t, [HIT, 9], [6, 38]), 3]};
  const pg = kf(t, [96, 118, 142, 160], [-1.75, -0.42, 0.42, 1.9], lin);
  const face = pick<Face>(t, [
    [-99, {eyes: 'dot', look: [0.7, 0.5], brow: 'worry', mouth: 'wavy'}],
    [-12, {eyes: 'wide', look: [0.6, 0.9], brow: 'worry', mouth: 'grit', sweat: 1}],
    [HIT, {eyes: 'panic', look: [0, 0.4], brow: 'worry', mouth: 'o'}],
    [10, {eyes: 'panic', look: [0, 0.6], brow: 'worry', mouth: 'scream', sweat: 6}],
    [102, {eyes: 'squint', look: [Math.max(-1, Math.min(1, pg * 1.4)), 0], brow: 'skew', mouth: 'flat'}],
    [148, {eyes: 'dot', look: [0.9, 0], brow: 'up', mouth: 'flat'}],
    [156, {eyes: 'wide', look: [0, 0], brow: 'worry', mouth: 'scream', sweat: 6}]]);
  const sq = pop(t, 10, 0.12) + pop(t, 102, 0.07) + pop(t, 156, -0.12);
  // ---- camera: crane above deck -> chase from above -> swing low beside -> into the pupil
  const drift = t * 0.006;
  const A: V3 = [2.35 + drift + kf(t, [6, 22], [0, 0.5]), 3.95 - drift * 0.6, 4.35 - drift], Al: V3 = [1.12 + kf(t, [6, 22], [0, 0.75]), 0.12 - kf(t, [8, 24], [0, 1.0]), 0.1];
  const sh: V3 = [Math.sin(t * 1.9) * 0.018, Math.sin(t * 2.3) * 0.018, 0];
  const eye: V3 = [c[0] - 0.08, c[1] + 0.4, c[2]];
  const off = kv(t, [24, 48, 92, 116, 164, 190], [[-0.5, 3.0, 2.2], [0.15, 2.75, 1.45], [0.35, 2.1, 1.7], [0.45, -0.75, 2.35], [0.2, -0.2, 2.0], [-0.08, 0.4, 0.17]], io);
  const loo = kv(t, [24, 92, 116, 164, 184], [[0.1, -0.6, 0], [0.15, -0.5, 0], [0.02, 0.28, 0], [0, 0.3, 0], [-0.08, 0.4, 0]], io);
  const k = kf(t, [13, 40], [0, 1]);
  const amp = kf(t, [20, 60, 165, 180], [0, 1, 1, 0]);
  const pos = add(mix(A, add(c, off), k), [sh[0] * amp, sh[1] * amp, 0]);
  const look = t > 186 ? eye : mix(Al, add(c, loo), k);
  // ---- scientist
  const push = kf(t, [-14, -4, 0, HIT, 10, 22], [0, -1, -1, 1, 1, 0], out);
  const sci: Pose = {lean: push > 0 ? push * 16 : push * 9, turn: 0.9, aR: [push > 0 ? 18 + push * 70 : 18 - push * 30, push > 0 ? 10 + push * 80 : 60 - push * 70], aL: [push > 0 ? 18 - push * 100 : 18 + push * 10, push > 0 ? 10 - push * 98 : -50 + push * 60], lR: [6 + Math.max(0, push) * 24, 3], lL: [6 + Math.max(0, push) * 14, 6 + Math.max(0, push) * 16], bob: Math.sin(t * 0.2) * 2};
  const sciF: Face = t < -14 ? {eyes: 'dot', look: [0.6, 0], brow: 'up', mouth: 'smirk'} : t < 14 ? {eyes: 'dot', look: [0.8, 0.2], brow: 'angry', mouth: 'grin'} : {eyes: 'happy', brow: 'up', mouth: 'smile'};
  const capUp = kf(t, [50, 104], [0, 3.4], (x) => x ** 1.5);
  return (
    <>
      <Cam pos={pos} look={look} fov={65} roll={kf(t, [30, 60, 100, 120], [0, 0.16, -0.1, 0])} />
      <Sky pos={[pos[0], 0, pos[2]]} /><Sun at={[Math.min(c[0], 2.2), Math.min(0, c[1]), 0]} dir={[-4, 10, 6]} size={7} />
      <Tower H={G} />
      <ParkFromAbove y={-G} />
      {[[9, -9, -8, 2.2], [-9, -4, -14, 3], [12, -20, 5, 2.6], [-11, -24, 6, 2.4], [10, -30, -16, 3.6], [-7, -38, -22, 4], [6, -44, -30, 4], [2, -26, -34, 5], [15, -14, -30, 5]].map((q, i) => <Cloud key={i} pos={[q[0] + t * 0.004, q[1], q[2]]} s={q[3]} seed={i * 7} />)}
      {t < 46 && <><Shadow pos={[0.42, 0.012, 0.18]} /><Actor look={SCI} pose={sci} face={sciF} pos={[kf(t, [-14, -4, HIT], [0.42, 0.34, 0.5]), 0, 0.15]} t={t} lw={6.5} mode="full" /></>}
      {t < 9 && <Shadow pos={[c[0], 0.012, c[2]]} />}
      <Actor look={{...SUBJ, hat: t < 50 ? 'cap' : 'none'}} pose={pose} face={face} pos={c} pivot={PV} roll={roll} sq={sq} mode="full" t={t} lw={t > 168 ? 5.5 : 6.5} res={t > 162 ? 2 : 1.25} />
      {t >= 50 && t < 125 && <CapCard pos={[c[0] + Math.sin(roll) * -0.4 + capUp * 0.14, c[1] + 0.55 + capUp, c[2] - 0.15]} roll={t * 0.13} />}
      {t > 92 && t < 164 && <Pigeon pos={[c[0] + pg, c[1] + 0.27 + Math.sin(t * 0.16) * 0.04, c[2] + 0.42]} f={t} s={0.62} speed={t > 116 && t < 144 ? 0.3 : 0.7} lw={6.5} order={5} />}
      {/* streaks of air rushing past */}
      {t > 20 && t < 172 && Array.from({length: 26}, (_, i) => { const a = rnd(i) * 6.28, r = 1.5 + rnd(i + 40) * 3.4; const y = ((rnd(i + 9) * 12 + t * 0.72) % 12) - 6; const o = kf(t, [22, 40, 160, 172], [0, 0.7, 0.7, 0]); return <mesh key={i} position={[c[0] + Math.cos(a) * r, c[1] + y, c[2] + Math.sin(a) * r]}><cylinderGeometry args={[0.013, 0.013, 0.7 + rnd(i) * 0.8, 5]} /><Glow c="#ffffff" o={o} /></mesh>; })}
    </>
  );
};
