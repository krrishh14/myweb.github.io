import {Easing, interpolate} from 'remotion';
export type V3 = [number, number, number];
export const INK = '#1A1A1A';
export const io = Easing.inOut(Easing.cubic);
export const out = Easing.out(Easing.cubic);
export const inn = Easing.in(Easing.cubic);
export const lin = (x: number) => x;
export const back = Easing.out(Easing.back(1.8));
/** clamped keyframes */
export const kf = (f: number, x: number[], y: number[], e: (n: number) => number = io) =>
  interpolate(f, x, y, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const kv = (f: number, x: number[], y: V3[], e: (n: number) => number = io): V3 =>
  [0, 1, 2].map((i) => kf(f, x, y.map((v) => v[i]), e)) as V3;
/** stepped (snappy) value lookup */
export const pick = <T,>(f: number, steps: [number, T][]): T => {
  let v = steps[0][1];
  for (const [t, x] of steps) if (f >= t) v = x;
  return v;
};
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** damped squash pop, 0 at rest */
export const pop = (f: number, at: number, amp = 1) => {
  const t = f - at;
  return t < 0 ? 0 : amp * Math.exp(-t * 0.22) * Math.cos(t * 0.75);
};
