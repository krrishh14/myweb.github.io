import React from 'react';
import {LedPanel} from '../lib/sets';
import {Bx, Cam, Cy, Pic, Post, Sp, Sun, useLiveTex, useTex} from '../lib/three';
import {C, HAND, poly, text} from '../lib/draw';
import {io, kf, out, rnd} from '../lib/util';

const WH = '#F2F8FF', SOFT = 'rgba(230,242,255,.75)';
/** wobbly chalk line */
const chalk = (c: C, x0: number, y0: number, x1: number, y1: number, w = 5, col = WH) => { const n = Math.max(2, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 40)); c.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? (rnd(x0 + y0 * 3 + i * 7) - 0.5) * 3 : 0; c.lineTo(x0 + (x1 - x0) * k + j, y0 + (y1 - y0) * k + j); } c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); };
const dim = (c: C, x0: number, y0: number, x1: number, y1: number, s: string, tx: number, ty: number, r = 0) => { chalk(c, x0, y0, x1, y1, 3, SOFT); const a = Math.atan2(y1 - y0, x1 - x0); for (const [x, y, d] of [[x0, y0, 0], [x1, y1, Math.PI]]) { c.save(); c.translate(x, y); c.rotate(a + d); poly(c, [[0, 0], [20, -7], [20, 7]]); c.fillStyle = SOFT; c.fill(); c.restore(); } c.save(); c.translate(tx, ty); c.rotate(r); text(c, s, 0, 0, 42, WH, HAND); c.restore(); };
const CX = 1960, CY = 640, R = 305;

export const S5: React.FC<{f: number}> = ({f}) => {
  const paper = useTex((c, w, h) => {
    c.fillStyle = '#1D4E7A'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.018)' : 'rgba(0,10,40,.05)'; c.beginPath(); c.ellipse(rnd(i) * w, rnd(i + 300) * h, 40 + rnd(i + 7) * 150, 30 + rnd(i + 8) * 90, i, 0, 7); c.fill(); }
    for (let i = 0; i * 25 < w; i++) { c.fillStyle = i % 5 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.15)'; c.fillRect(i * 25, 0, 2, h); if (i * 25 < h) c.fillRect(0, i * 25, w, 2); }
    c.lineWidth = 6; c.strokeStyle = WH; c.strokeRect(40, 40, w - 80, h - 80); c.lineWidth = 2; c.strokeRect(54, 54, w - 108, h - 108);
    text(c, 'HYPOTHESIS:', 130, 215, 104, WH, undefined, 'left'); text(c, 'TIME SLOWS →', 130, 325, 84, WH, HAND, 'left'); text(c, 'CAN READ #', 130, 410, 84, WH, HAND, 'left'); chalk(c, 130, 466, 520, 460, 7); chalk(c, 140, 480, 500, 476, 3, SOFT);
    // schematic tower
    const x0 = 330, x1 = 560, top = 590, bot = 1560; for (const x of [x0, x1]) { chalk(c, x, top, x, bot, 6); chalk(c, x + 16, top, x + 16, bot, 2, SOFT); }
    for (let y = top; y < bot; y += 121) { chalk(c, x0, y, x1, y, 4); chalk(c, x0, y, x1, y + 121, 3, SOFT); chalk(c, x1, y, x0, y + 121, 3, SOFT); }
    chalk(c, x0 - 60, top, x1 + 120, top, 9); chalk(c, x0 - 60, top - 24, x1 + 120, top - 24, 4); for (let i = 0; i < 13; i++) chalk(c, x0 - 50 + i * 32, top, x0 - 34 + i * 32, top - 24, 3); chalk(c, 200, bot, 1330, bot, 7); for (let i = 0; i < 28; i++) chalk(c, 210 + i * 40, bot + 26, 232 + i * 40, bot, 3, SOFT);
    dim(c, 240, top + 6, 240, bot - 6, '31 m', 200, 1050, -Math.PI / 2); dim(c, 700, 1480, 1130, 1480, 'NET (hopefully)', 915, 1440);
    c.strokeStyle = WH; c.lineWidth = 5; c.beginPath(); c.moveTo(700, 1510); c.quadraticCurveTo(915, 1560, 1130, 1510); c.stroke();
    // equations
    text(c, 'v = g·t', 1290, 250, 76, WH, HAND); text(c, 't = 2.49 s', 1300, 345, 66, SOFT, HAND); text(c, '∴ brain ×3 faster??', 1330, 1090, 58, SOFT, HAND);
    // detail callout
    for (const [r, w2] of [[R, 10], [R - 22, 3]]) { c.beginPath(); c.arc(CX, CY, r, 0, 7); c.lineWidth = w2; c.strokeStyle = WH; c.stroke(); } text(c, 'DETAIL A: DISPLAY', CX, 270, 62, WH); chalk(c, CX - 300, 312, CX + 300, 312, 4);
    c.lineWidth = 5; c.strokeStyle = WH; c.beginPath(); c.roundRect(CX - 222, CY - 178, 444, 330, 26); c.stroke(); for (const [a, b] of [[-196, -152], [196, -152], [-196, 126], [196, 126]]) { c.beginPath(); c.arc(CX + a, CY + b, 10, 0, 7); c.lineWidth = 3; c.stroke(); } text(c, 'CHRONO-2', CX, CY + 186, 40, WH);
    dim(c, CX - 222, CY + 224, CX + 222, CY + 224, '', 0, 0);
    // title block
    c.fillStyle = 'rgba(10,40,80,.45)'; c.fillRect(1590, 1272, 760, 330); c.lineWidth = 6; c.strokeStyle = WH; c.strokeRect(1590, 1272, 760, 330); chalk(c, 1590, 1382, 2350, 1382, 4); chalk(c, 1590, 1492, 2350, 1492, 4); chalk(c, 1960, 1382, 1960, 1602, 4);
    text(c, 'PROJECT: TIME TEST', 1620, 1329, 58, WH, undefined, 'left'); text(c, 'DWG NO. 7', 1620, 1439, 46, WH, undefined, 'left'); text(c, 'SCALE 1:200', 1985, 1439, 46, WH, undefined, 'left'); text(c, 'DRAWN: the scientist', 1620, 1548, 38, SOFT, HAND, 'left'); text(c, 'APPROVED: nobody', 1985, 1548, 38, SOFT, HAND, 'left');
    c.beginPath(); c.ellipse(2540, 380, 120, 116, 0, 0, 7); c.lineWidth = 12; c.strokeStyle = 'rgba(120,75,40,.35)'; c.stroke();
  }, 2800, 1800);
  // falling chalk figure
  const p = kf(f, [606, 676], [0, 1], (x) => x * x * 0.55 + x * 0.45), fy = 640 + p * 620, r = p * 7.2;
  const live = useLiveTex((c) => {
    c.scale(0.5, 0.5); c.lineCap = 'round'; const x = 752, L = (a: number, b: number, d: number, e: number, w = 9) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineWidth = w; c.strokeStyle = WH; c.stroke(); };
    c.setLineDash([14, 16]); c.beginPath(); c.moveTo(x, 610); c.lineTo(x, fy); c.lineWidth = 4; c.strokeStyle = SOFT; c.stroke(); c.setLineDash([]); for (let i = 0; i < 4; i++) { const y = 700 + i * i * 52 + i * 40; if (fy > y) { L(x - 22, y, x + 22, y, 4); text(c, `${(i * 0.6 + 0.6).toFixed(1)}s`, x + 74, y, 38, WH, HAND); } }
    c.save(); c.translate(x, fy); c.rotate(r); const k = Math.sin(f * 0.6) * 0.4; c.beginPath(); c.arc(0, -66, 36, 0, 7); c.lineWidth = 9; c.strokeStyle = WH; c.fillStyle = '#1D4E7A'; c.fill(); c.stroke(); L(-14, -74, -14, -68, 9); L(14, -74, 14, -68, 9); c.beginPath(); c.arc(0, -52, 9, 0, 7); c.lineWidth = 5; c.stroke(); L(0, -30, 0, 50); L(0, 50, -38, 104 + k * 20); L(0, 50, 42, 98 - k * 20); L(0, -12, -56, -52 + k * 30); L(0, -12, 60, -44 - k * 30); c.fillStyle = '#FF3B30'; c.fillRect(38, -56 - k * 22, 26, 22); c.lineWidth = 4; c.strokeRect(38, -56 - k * 22, 26, 22); c.restore();
    const lk = kf(f, [636, 656], [0, 1], out); if (lk > 0) { c.beginPath(); c.moveTo(822, 900); c.lineTo(822 + (CX - R - 40 - 822) * lk, 900 + (CY + 60 - 900) * lk); c.lineWidth = 5; c.setLineDash([22, 12]); c.strokeStyle = WH; c.stroke(); c.setLineDash([]); }
  }, 1400, 900);
  const X = (px: number) => (px - 1400) / 500, Y = (py: number) => (900 - py) / 500;
  const cx = kf(f, [600, 630, 660, 705], [X(480), X(492), X(1890), X(1985)], io);
  // digits roll fast, then lock on 4 7
  const roll = (o: number, lock: number, d: string) => { if (f >= lock) return [{ch: d, k: 1}]; const st = f < 655 ? 1 : f < 664 ? 3 : 5; const a = Math.floor(f / st); return st === 1 ? [0, 1, 2].map((i) => ({ch: String(Math.floor(rnd(a - i + o) * 10)), k: 0.45})) : [{ch: String(Math.floor(rnd(a * 1.7 + o) * 10)), k: 0.9}]; };
  return (
    <>
      <color attach="background" args={['#123552']} /><Cam pos={[cx - 0.35, 0.02, 4.05 - kf(f, [664, 705], [0, 0.25])]} look={[cx, 0.02, 0]} fov={39.5} roll={-0.012} /><Sun dir={[-3, 5, 7]} amb={2.1} i={1.1} size={5} />
      <Bx a={[9, 6, 0.1]} pos={[0, 0, -0.12]} c="#163E61" ink={0} /><Bx a={[5.7, 3.7, 0.05]} pos={[0, 0, -0.035]} c="#0F2F4C" ink={3} />
      <Pic map={paper} w={5.6} h={3.6} /><Pic map={live} w={5.6} h={3.6} pos={[0, 0, 0.004]} tr />
      {([[0, '4', 669], [1, '7', 674]] as [number, string, number][]).map(([i, d, l]) => <LedPanel key={i} vals={roll(i * 40, l, d)} pos={[X(CX) + (i ? 0.2 : -0.2), Y(CY) + 0.04, 0.03]} s={0.0465} />)}
      {/* bulldog clip + pins */}
      {[X(640), X(1900)].map((x) => <group key={x} position={[x, 1.72, 0.06]}><Bx a={[0.8, 0.2, 0.12]} r={0.03} c="#C9CED6" /><Bx a={[0.86, 0.07, 0.16]} r={0.03} pos={[0, -0.09, 0]} c="#8C95A3" />{[-0.18, 0.18].map((k) => <Cy key={k} a={[0.035, 0.035, 0.02, 1]} pos={[k, 0.02, 0.07]} rot={[Math.PI / 2, 0, 0]} c="#565D69" ink={2} />)}</group>)}
      {[[90, 90], [2710, 90], [90, 1710], [2710, 1710], [1400, 1720]].map(([a, b], i) => <group key={i} position={[X(a), Y(b), 0.05]}><Sp a={0.055} pos={[0, 0, 0.05]} c="#E5484D" ink={2.5} /><Cy a={[0.03, 0.04, 0.06, 1]} rot={[Math.PI / 2, 0, 0]} c="#B3282B" ink={2} /></group>)}
      <Post bloom={0.85} />
    </>
  );
};
