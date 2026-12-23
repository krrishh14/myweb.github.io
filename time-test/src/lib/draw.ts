/** Hand-drawn 2D illustration kit: everything here paints to a canvas that becomes a billboard texture. */
import {INK, rnd} from './util';
export type C = CanvasRenderingContext2D;
export const HAND = '"Patrick Hand"', BOLD = '"Montserrat"';
type Pt = [number, number];
const rad = Math.PI / 180;

export type Face = {
  eyes?: 'wide' | 'dot' | 'squint' | 'happy' | 'shut' | 'dizzy' | 'dead' | 'panic';
  look?: Pt; brow?: 'none' | 'worry' | 'angry' | 'up' | 'flat' | 'skew';
  mouth?: 'scream' | 'wavy' | 'smile' | 'grin' | 'flat' | 'o' | 'frown' | 'grit' | 'smirk'; blush?: boolean; sweat?: number;
};
export type Pose = {
  /** degrees from straight-down, + = outward. [upper, fore] */
  aL?: Pt; aR?: Pt; lL?: Pt; lR?: Pt; lean?: number; tilt?: number; turn?: number; bob?: number; crouch?: number; hideR?: boolean; hideL?: boolean; foreR?: boolean; stretch?: number;
};
export type Look = {
  outfit: 'lab' | 'jump' | 'tee' | 'hoodie' | 'flannel' | 'dress' | 'polo';
  c1: string; c2?: string; pants?: string; shoes?: string;
  hair?: 'none' | 'wild' | 'short' | 'bun' | 'curly' | 'long' | 'mohawk' | 'tuft'; hairC?: string;
  hat?: 'cap' | 'beanie' | 'visor' | 'none'; hatC?: string; glasses?: boolean; stache?: boolean; beard?: boolean; harness?: boolean;
};
export const SCI: Look = {outfit: 'lab', c1: '#FBFBF6', c2: '#7FB2E5', pants: '#4A5568', shoes: '#5B3A21', hair: 'wild', hairC: '#C9CDD3', glasses: true, stache: true};
export const SUBJ: Look = {outfit: 'jump', c1: '#F47B20', c2: '#D9610B', pants: '#F47B20', shoes: '#30333B', hat: 'cap', hatC: '#E23B34', hair: 'tuft', hairC: '#6B3F22', harness: true};
export const CREW: Look[] = [
  {outfit: 'hoodie', c1: '#8E5BD0', pants: '#3D4663', shoes: '#F2F2F2', hair: 'curly', hairC: '#3A2418'},
  {outfit: 'flannel', c1: '#D6453D', c2: '#7D1F1B', pants: '#34507E', shoes: '#6B4526', beard: true, hair: 'short', hairC: '#A3541F'},
  {outfit: 'dress', c1: '#F2B632', c2: '#E08E12', shoes: '#C2342D', hair: 'long', hairC: '#1F1B2E'},
  {outfit: 'polo', c1: '#2FA58A', c2: '#F5F5F0', pants: '#C8A978', shoes: '#5B3A21', hair: 'none', glasses: true},
  {outfit: 'tee', c1: '#F07AA0', c2: '#FFE8EF', pants: '#4B6CB7', shoes: '#F2F2F2', hair: 'bun', hairC: '#D98A2B'},
];

export const rr = (c: C, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
export const fs = (c: C, fill: string | null, lw: number, st = INK) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = st; c.stroke(); } };
export const poly = (c: C, p: Pt[], close = true) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
export const text = (c: C, s: string, x: number, y: number, size: number, col: string, font = BOLD, align: CanvasTextAlign = 'center', w = 800) => {
  c.font = `${font === BOLD ? w : 400} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y);
};
const oval = (c: C, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); };
const limb = (c: C, p: Pt[], w: number, col: string, lw: number) => {
  c.lineCap = 'round'; c.lineJoin = 'round';
  const go = () => { c.beginPath(); c.moveTo(...p[0]); c.quadraticCurveTo(p[1][0] * 0.94 + (p[0][0] + p[2][0]) * 0.03, p[1][1] * 0.94 + (p[0][1] + p[2][1]) * 0.03, p[2][0], p[2][1]); c.stroke(); };
  c.lineWidth = w + lw * 2; c.strokeStyle = INK; go(); c.lineWidth = w; c.strokeStyle = col; go();
};
const HIP = -235, SH = -452;
export const joints = (p: Pose) => {
  const st = p.stretch ?? 1, dy = p.crouch ?? 0;
  const arm = (s: number, a: Pt = [18, 10]): Pt[] => { const x = s * 58, y = SH + 14; const e: Pt = [x + s * Math.sin(a[0] * rad) * 118 * st, y + Math.cos(a[0] * rad) * 118 * st]; return [[x, y], e, [e[0] + s * Math.sin(a[1] * rad) * 118 * st, e[1] + Math.cos(a[1] * rad) * 118 * st]]; };
  const leg = (s: number, a: Pt = [6, 3]): Pt[] => { const x = s * 34, y = HIP - 5; const e: Pt = [x + s * Math.sin(a[0] * rad) * 112, y + Math.cos(a[0] * rad) * 112]; return [[x, y], e, [e[0] + s * Math.sin(a[1] * rad) * 112, e[1] + Math.cos(a[1] * rad) * 112]]; };
  return {aL: arm(-1, p.aL), aR: arm(1, p.aR), lL: leg(-1, p.lL), lR: leg(1, p.lR), dy};
};

const drop = (c: C, x: number, y: number, s: number, r: number, lw: number) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(16, 2, 13, 18, 0, 18); c.bezierCurveTo(-13, 18, -16, 2, 0, -20); fs(c, '#FFFFFF', lw * 0.8 / s); c.fillStyle = '#BfE2FF'; oval(c, 3, 8, 5, 6); c.fill(); c.restore(); };
export const drawFace = (c: C, f: Face, lw: number, t = 0) => {
  const [px, py] = f.look ?? [0, 0]; c.lineCap = 'round'; c.lineJoin = 'round'; const X = 40, Y = -8;
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * X, Y);
    switch (f.eyes ?? 'dot') {
      case 'wide': oval(c, 0, 0, 29, 34); fs(c, '#fff', lw * 0.85); oval(c, px * 12, py * 14, 11, 13); fs(c, INK, 0); oval(c, px * 12 + 4, py * 14 - 5, 4, 4); fs(c, '#fff', 0); break;
      case 'panic': oval(c, 0, 0, s < 0 ? 35 : 30, s < 0 ? 39 : 34); fs(c, '#fff', lw * 0.85); oval(c, px * 14, py * 14, 6, 7); fs(c, INK, 0); c.beginPath(); for (const a of [2.5, 3.0, 0.3]) { c.moveTo(Math.cos(a) * 27, Math.sin(a) * 27); c.lineTo(Math.cos(a) * 16, Math.sin(a) * 18); } fs(c, null, lw * 0.35, '#E5484D'); break;
      case 'dot': oval(c, px * 8, py * 8, 11, 15); fs(c, INK, 0); oval(c, px * 8 + 4, py * 8 - 6, 4, 4); fs(c, '#fff', 0); break;
      case 'squint': c.save(); c.beginPath(); c.rect(-40, s < 0 ? -9 : -4, 80, s < 0 ? 19 : 12); c.clip(); oval(c, 0, 0, 29, 30); fs(c, '#fff', lw * 0.8); oval(c, px * 14, 0, 11, 12); fs(c, INK, 0); c.restore(); c.beginPath(); c.moveTo(-29, s < 0 ? -9 : -4); c.lineTo(29, s < 0 ? -9 : -4); c.moveTo(-25, s < 0 ? 10 : 8); c.lineTo(25, s < 0 ? 10 : 8); fs(c, null, lw); break;
      case 'happy': c.beginPath(); c.arc(0, 10, 22, Math.PI * 1.1, Math.PI * 1.9); fs(c, null, lw * 1.2); break;
      case 'shut': c.beginPath(); c.moveTo(-18 * s, -9); c.lineTo(12 * s, 0); c.lineTo(-18 * s, 9); fs(c, null, lw * 1.1); break;
      case 'dizzy': oval(c, 0, 0, 33, 36); fs(c, '#fff', lw * 0.85); c.beginPath(); for (let i = 0; i < 46; i++) { const a = i * 0.36 + t * 0.35 * s, r = 1 + i * 0.56; const q: Pt = [Math.cos(a) * r, Math.sin(a) * r * 1.08]; i ? c.lineTo(...q) : c.moveTo(...q); } fs(c, null, lw * 0.6); break;
      case 'dead': oval(c, 0, 0, 27, 27); fs(c, '#fff', lw * 0.8); oval(c, px * 11, 8, 9, 10); fs(c, INK, 0); c.save(); oval(c, 0, 0, 27, 27); c.clip(); c.fillStyle = '#E9E4DA'; c.fillRect(-30, -30, 60, 30); c.restore(); c.beginPath(); c.moveTo(-29, 0); c.lineTo(29, 0); fs(c, null, lw); break;
    }
    const b = f.brow ?? 'none', by = f.eyes === 'dot' || f.eyes === 'happy' ? -34 : -52;
    if (b !== 'none') { c.beginPath(); const d = {worry: [-14 * s, 14 * s], angry: [13 * s, -13 * s], up: [-6, -6], flat: [6, 6], skew: s < 0 ? [2, -16] : [10, 12]}[b]; c.moveTo(-20, by + d[0]); c.quadraticCurveTo(0, by + (d[0] + d[1]) / 2 - (b === 'up' ? 14 : 3), 20, by + d[1]); fs(c, null, lw * 1.35); }
    c.restore();
  }
  if (f.blush) for (const s of [-1, 1]) { oval(c, s * 72, 34, 15, 9); c.fillStyle = 'rgba(244,120,130,.55)'; c.fill(); }
  c.save(); c.translate(px * 5, 50);
  switch (f.mouth ?? 'flat') {
    case 'scream': rr(c, -31, -20, 62, 62, 28); fs(c, '#5A1420', lw * 0.9); c.save(); rr(c, -31, -20, 62, 62, 28); c.clip(); oval(c, 0, 42, 24, 20); fs(c, '#F0737E', 0); c.fillStyle = '#fff'; c.fillRect(-20, -21, 40, 12); c.restore(); break;
    case 'wavy': c.beginPath(); c.moveTo(-36, 6); c.bezierCurveTo(-26, -14, -18, 20, -6, 3); c.bezierCurveTo(4, -14, 14, 20, 34, 0); fs(c, null, lw); break;
    case 'smile': c.beginPath(); c.arc(0, -16, 34, 0.45, Math.PI - 0.45); fs(c, null, lw); break;
    case 'grin': c.beginPath(); c.moveTo(-36, -8); c.lineTo(36, -8); c.quadraticCurveTo(30, 36, 0, 36); c.quadraticCurveTo(-30, 36, -36, -8); c.closePath(); fs(c, '#5A1420', lw * 0.9); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-34, -8, 68, 13); oval(c, 0, 36, 20, 13); fs(c, '#F0737E', 0); c.restore(); break;
    case 'flat': c.beginPath(); c.moveTo(-22, 4); c.lineTo(22, 4); fs(c, null, lw); break;
    case 'o': oval(c, 0, 6, 13, 17); fs(c, '#5A1420', lw * 0.9); break;
    case 'frown': c.beginPath(); c.arc(0, 34, 32, Math.PI + 0.5, -0.5); fs(c, null, lw); break;
    case 'grit': rr(c, -34, -10, 68, 30, 11); fs(c, '#fff', lw * 0.9); c.beginPath(); c.moveTo(-34, 5); c.lineTo(34, 5); for (const x of [-17, 0, 17]) { c.moveTo(x, -10); c.lineTo(x, 20); } fs(c, null, lw * 0.5); break;
    case 'smirk': c.beginPath(); c.moveTo(-20, 8); c.quadraticCurveTo(12, 12, 30, -8); fs(c, null, lw); break;
  }
  c.restore();
  if (f.sweat) for (let i = 0; i < f.sweat; i++) { const k = ((t * 0.045 + i * 0.37) % 1 + 1) % 1; const s = i % 2 ? 1 : -1; drop(c, s * (120 + k * 60), -60 - 60 * Math.sin(k * 3) + (i % 3) * 26, 0.5 + 0.6 * Math.sin(k * Math.PI), s * 0.9, lw); }
};

const hairBack = (c: C, l: Look, lw: number) => {
  const h = l.hairC ?? '#333';
  if (l.hair === 'long') { c.beginPath(); c.moveTo(-112, -40); c.bezierCurveTo(-150, 40, -140, 130, -122, 168); c.lineTo(122, 168); c.bezierCurveTo(140, 130, 150, 40, 112, -40); c.closePath(); fs(c, h, lw); }
  if (l.hair === 'wild') for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 80, -78); c.lineTo(s * 150, -98); c.lineTo(s * 134, -58); c.lineTo(s * 176, -46); c.lineTo(s * 146, -12); c.lineTo(s * 172, 22); c.lineTo(s * 96, 44); c.closePath(); fs(c, h, lw); }
  if (l.hair === 'curly') for (let i = 0; i < 11; i++) { const a = Math.PI * (0.96 + (i / 10) * 1.08); oval(c, Math.cos(a) * 118, Math.sin(a) * 114 - 8, 40, 40); fs(c, h, lw); }
  if (l.hair === 'bun') { oval(c, 6, -146, 44, 40); fs(c, h, lw); c.beginPath(); c.arc(6, -146, 22, 0.4, 3.6); fs(c, null, lw * 0.5); }
};
const hairFront = (c: C, l: Look, lw: number) => {
  const h = l.hairC ?? '#333';
  if (l.hair === 'wild') { c.beginPath(); c.moveTo(-34, -108); c.quadraticCurveTo(-26, -160, 8, -150); c.quadraticCurveTo(-6, -138, 6, -126); c.quadraticCurveTo(24, -152, 44, -136); c.quadraticCurveTo(28, -128, 32, -106); fs(c, h, lw * 0.9); }
  if (l.hair === 'tuft' && l.hat === 'none') { c.beginPath(); c.moveTo(-46, -100); c.quadraticCurveTo(-40, -164, -8, -176); c.quadraticCurveTo(-12, -148, 6, -138); c.quadraticCurveTo(24, -172, 54, -160); c.quadraticCurveTo(38, -138, 48, -98); c.closePath(); fs(c, h, lw); }
  if (l.hair === 'short' || l.hair === 'long' || l.hair === 'bun' || l.hair === 'curly') {
    c.beginPath(); c.arc(0, 0, 118, Math.PI * 1.03, Math.PI * 1.97);
    if (l.hair === 'short') { c.lineTo(84, -62); c.lineTo(52, -42); c.lineTo(20, -66); c.lineTo(-18, -44); c.lineTo(-54, -64); }
    else c.bezierCurveTo(74, -30, 40, -66, 14, -74), c.bezierCurveTo(-20, -48, -78, -40, -116, -8);
    c.closePath(); fs(c, h, lw);
    c.beginPath(); c.arc(0, 0, 98, Math.PI * 1.3, Math.PI * 1.52); fs(c, null, lw * 0.9, 'rgba(255,255,255,.32)');
  }
};
export const drawCap = (c: C, col: string, lw: number, dir = 1) => {
  c.beginPath(); c.moveTo(-116, -44); c.bezierCurveTo(-118, -150, 118, -150, 116, -44); c.closePath(); fs(c, col, lw);
  c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(38, -160, 90, 130); c.restore();
  c.beginPath(); c.moveTo(-36, -46); c.quadraticCurveTo(-34, -110, 0, -124); c.moveTo(36, -46); c.quadraticCurveTo(34, -110, 0, -124); fs(c, null, lw * 0.5);
  oval(c, 0, -126, 13, 9); fs(c, col, lw * 0.8);
  c.beginPath(); c.moveTo(dir * -30, -58); c.quadraticCurveTo(dir * 90, -84, dir * 190, -46); c.quadraticCurveTo(dir * 176, -26, dir * 120, -34); c.quadraticCurveTo(dir * 40, -46, dir * -30, -34); c.closePath(); fs(c, '#B92A25', lw);
  oval(c, dir * -2, -84, 22, 20); fs(c, '#fff', lw * 0.6); text(c, 'T', dir * -2, -83, 28, '#B92A25');
};

export type CharArgs = {look: Look; pose?: Pose; face?: Face; lw?: number; t?: number; prop?: (c: C, j: ReturnType<typeof joints>, lw: number) => void; under?: (c: C, j: ReturnType<typeof joints>, lw: number) => void};
/** origin = feet centre, ~760 units tall */
export const drawChar = (c: C, {look: l, pose: p = {}, face = {}, lw = 7, t = 0, prop, under}: CharArgs) => {
  const j = joints(p), bob = p.bob ?? 0; c.lineJoin = 'round'; c.lineCap = 'round';
  c.save(); c.translate(0, j.dy);
  const pants = l.outfit === 'dress' ? '#FFFFFF' : l.pants ?? '#444', sleeve = l.outfit === 'dress' || l.outfit === 'tee' || l.outfit === 'polo' ? '#FFFFFF' : l.c1;
  for (const [L, s] of [[j.lL, -1], [j.lR, 1]] as [Pt[], number][]) {
    limb(c, L, l.outfit === 'dress' ? 15 : 27, pants, lw);
    c.save(); c.translate(...L[2]); const a = Math.atan2(L[2][1] - L[1][1], L[2][0] - L[1][0]) - Math.PI / 2; c.rotate(a * 0.8);
    c.beginPath(); c.moveTo(-17, -16); c.lineTo(15, -16); c.quadraticCurveTo(s > 0 ? 52 : 16, -4, s > 0 ? 50 : 18, 16); c.lineTo(s > 0 ? -18 : -50, 16); c.quadraticCurveTo(s > 0 ? -18 : -52, -4, -17, -16); fs(c, l.shoes ?? '#333', lw);
    c.beginPath(); c.moveTo(s > 0 ? -16 : -48, 11); c.lineTo(s > 0 ? 48 : 16, 11); fs(c, null, lw * 0.8, '#EDEDED'); c.restore();
  }
  c.save(); c.translate(0, HIP); c.rotate((p.lean ?? 0) * rad); c.translate(0, -HIP + bob);
  under?.(c, j, lw);
  hair: { c.save(); c.translate(0, -592); c.rotate((p.tilt ?? 0) * rad); hairBack(c, l, lw); c.restore(); }
  // neck + torso
  c.beginPath(); c.moveTo(0, SH - 40); c.lineTo(0, SH + 10); fs(c, null, 26 + lw * 2); c.strokeStyle = '#fff'; c.lineWidth = 26; c.stroke();
  const lab = l.outfit === 'lab', dr = l.outfit === 'dress', bot = lab ? -150 : dr ? -140 : HIP + 14, bw = lab ? 92 : dr ? 104 : 62;
  const body = () => { c.beginPath(); c.moveTo(-48, SH - 14); c.quadraticCurveTo(-76, SH - 6, -74, SH + 40); c.lineTo(-bw, bot); c.quadraticCurveTo(0, bot + 14, bw, bot); c.lineTo(74, SH + 40); c.quadraticCurveTo(76, SH - 6, 48, SH - 14); c.closePath(); };
  body(); fs(c, l.c1, lw); c.save(); body(); c.clip();
  if (lab) {
    poly(c, [[-34, SH - 20], [34, SH - 20], [10, -270], [-10, -270]]); fs(c, l.c2!, lw * 0.6);
    poly(c, [[-9, SH - 8], [9, SH - 8], [13, SH + 100], [0, SH + 122], [-13, SH + 100]]); fs(c, '#C43D3D', lw * 0.6);
    poly(c, [[-12, SH - 14], [12, SH - 14], [8, SH + 6], [-8, SH + 6]]); fs(c, '#A52F2F', lw * 0.5);
    for (const s of [-1, 1]) { poly(c, [[s * 34, SH - 20], [s * 62, SH + 52], [s * 40, SH + 62], [s * 48, SH + 76], [s * 6, -262]], false); fs(c, '#fff', lw * 0.7); }
    c.beginPath(); c.moveTo(0, -262); c.lineTo(0, -120); fs(c, null, lw * 0.7);
    for (const y of [-248, -212, -178]) { oval(c, 14, y, 5, 5); fs(c, '#9aa0a8', 0); }
    rr(c, 28, SH + 92, 38, 44, 4); fs(c, '#fff', lw * 0.6); for (const [x, k] of [[36, '#2F6FDB'], [47, '#D93A3A'], [57, '#2b2b2b']] as [number, string][]) { c.fillStyle = k; c.fillRect(x - 3, SH + 74, 6, 26); }
    rr(c, -74, -232, 42, 46, 4); fs(c, '#fff', lw * 0.6);
  }
  if (l.outfit === 'jump') {
    c.beginPath(); c.moveTo(0, SH - 10); c.lineTo(0, HIP + 20); fs(c, null, lw * 0.8, '#B94E05');
    poly(c, [[-30, SH - 20], [0, SH + 26], [30, SH - 20], [46, SH + 6], [0, SH + 52], [-46, SH + 6]]); fs(c, l.c2!, lw * 0.6);
    rr(c, 22, SH + 78, 34, 30, 4); fs(c, l.c2!, lw * 0.6); rr(c, -60, SH + 82, 38, 20, 3); fs(c, '#fff', lw * 0.5); text(c, '07', -41, SH + 93, 18, INK);
  }
  if (l.outfit === 'hoodie') { rr(c, -44, -318, 88, 58, 18); fs(c, 'rgba(0,0,0,.12)', lw * 0.7); c.beginPath(); c.arc(0, SH - 18, 44, 0.2, Math.PI - 0.2); fs(c, null, lw * 2.4, 'rgba(0,0,0,.22)'); c.beginPath(); c.moveTo(-14, SH + 22); c.lineTo(-16, SH + 78); c.moveTo(14, SH + 22); c.lineTo(16, SH + 70); fs(c, null, lw * 0.8, '#fff'); }
  if (l.outfit === 'flannel') { for (let i = 0; i < 5; i++) { c.fillStyle = l.c2!; c.globalAlpha = 0.65; c.fillRect(-80 + i * 38, -480, 13, 300); c.fillRect(-90, -452 + i * 48, 180, 12); } c.globalAlpha = 1; c.beginPath(); c.moveTo(0, SH - 10); c.lineTo(0, -210); fs(c, null, lw * 0.8); poly(c, [[-30, SH - 18], [0, SH + 16], [30, SH - 18], [40, SH + 18], [0, SH + 40], [-40, SH + 18]]); fs(c, l.c1, lw * 0.6); }
  if (dr) { c.beginPath(); c.moveTo(-80, -300); c.lineTo(80, -300); fs(c, null, 16, l.c2); for (let i = 0; i < 12; i++) { oval(c, -84 + (i % 6) * 34, -262 + Math.floor(i / 6) * 58, 8, 8); fs(c, '#FFF6DC', 0); } }
  if (l.outfit === 'polo') { c.fillStyle = l.c2!; c.fillRect(-90, -388, 180, 26); poly(c, [[-34, SH - 20], [0, SH + 24], [34, SH - 20], [40, SH + 12], [0, SH + 44], [-40, SH + 12]]); fs(c, '#fff', lw * 0.6); }
  if (l.outfit === 'tee') { c.fillStyle = l.c2!; for (let i = 0; i < 4; i++) c.fillRect(-90, -420 + i * 50, 180, 20); }
  c.fillStyle = 'rgba(20,20,60,.13)'; c.fillRect(36, -500, 100, 420); c.restore(); body(); fs(c, null, lw);
  if (l.harness) {
    c.save(); body(); c.clip(); for (const w of [1, 0]) { c.beginPath(); c.moveTo(-52, SH - 20); c.lineTo(40, -248); c.moveTo(52, SH - 20); c.lineTo(-40, -248); fs(c, null, 17 + w * lw * 1.3, w ? INK : '#F5D033'); } c.restore();
    rr(c, -68, -262, 136, 24, 6); fs(c, '#F5D033', lw * 0.8); rr(c, -17, -266, 34, 32, 5); fs(c, '#C9CED6', lw * 0.8); oval(c, 0, -346, 14, 14); fs(c, '#C9CED6', lw * 0.8);
  }
  // arms
  const arm = (A: Pt[], s: number, foreOnly: boolean) => {
    if (foreOnly) limb(c, [A[0], [(A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2], A[1]], 25, l.c1, lw);
    else {
      limb(c, A, sleeve === '#FFFFFF' ? 15 : 24, sleeve, lw);
      if (sleeve === '#FFFFFF') limb(c, [A[0], [A[0][0] * 0.75 + A[1][0] * 0.25, A[0][1] * 0.75 + A[1][1] * 0.25], [A[0][0] * 0.5 + A[1][0] * 0.5, A[0][1] * 0.5 + A[1][1] * 0.5]], 30, l.c1, lw);
      const a = Math.atan2(A[2][1] - A[1][1], A[2][0] - A[1][0]); c.save(); c.translate(...A[2]); c.rotate(a);
      for (const q of [-0.62, -0.05, 0.5]) { c.beginPath(); c.moveTo(6, q * 14); c.lineTo(27, q * 27); fs(c, null, 13 + lw * 1.7); c.lineWidth = 13; c.strokeStyle = '#fff'; c.stroke(); }
      c.beginPath(); c.moveTo(4, -s * 6); c.lineTo(8, -s * 27); fs(c, null, 12 + lw * 1.7); c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke();
      oval(c, 6, 0, 17, 17); fs(c, '#fff', lw * 0.85); c.fillStyle = '#fff'; oval(c, 12, 0, 13, 14); c.fill(); c.restore();
    }
  };
  if (!p.hideL) arm(j.aL, -1, false); if (!p.hideR) arm(j.aR, 1, !!p.foreR);
  // head
  c.save(); c.translate(0, -592); c.rotate((p.tilt ?? 0) * rad);
  oval(c, 0, 0, 118, 114); fs(c, '#fff', lw); c.save(); oval(c, 0, 0, 118 - lw / 2, 114 - lw / 2); c.clip(); c.beginPath(); c.rect(-140, -140, 280, 280); c.ellipse(-22, -16, 122, 116, 0, 0, 7, true); c.fillStyle = 'rgba(70,80,130,.13)'; c.fill('evenodd'); c.restore();
  const tx = (p.turn ?? 0) * 30;
  if (l.beard) { c.beginPath(); c.moveTo(-108, 22); c.quadraticCurveTo(-60, 30, -38, 34); c.quadraticCurveTo(0, 14, 38, 34); c.quadraticCurveTo(60, 30, 108, 22); c.quadraticCurveTo(100, 150, 0, 150); c.quadraticCurveTo(-100, 150, -108, 22); fs(c, l.hairC!, lw); }
  hairFront(c, l, lw);
  c.save(); c.translate(tx, 0); drawFace(c, l.stache && face.mouth !== 'scream' && face.mouth !== 'grin' ? {...face} : face, lw, t);
  if (l.stache) { c.save(); c.translate(0, 34); c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(20, -26, 52, -12, 62, 8); c.bezierCurveTo(40, 14, 14, 14, 0, 2); c.bezierCurveTo(-14, 14, -40, 14, -62, 8); c.bezierCurveTo(-52, -12, -20, -26, 0, -12); fs(c, '#8B9099', lw * 0.8); c.restore(); }
  if (l.glasses) { for (const s of [-1, 1]) { oval(c, s * 42, -8, 38, 38); fs(c, 'rgba(190,225,255,.25)', lw); c.beginPath(); c.arc(s * 42, -8, 27, 3.6, 4.5); fs(c, null, lw * 0.6, 'rgba(255,255,255,.95)'); } c.beginPath(); c.moveTo(-6, -12); c.quadraticCurveTo(0, -18, 6, -12); c.moveTo(-80, -12); c.lineTo(-114 - tx, -20); c.moveTo(80, -12); c.lineTo(114 - tx, -20); fs(c, null, lw); }
  c.restore();
  if (l.hat === 'cap') drawCap(c, l.hatC!, lw, (p.turn ?? 0) < 0 ? -1 : 1);
  if (l.hat === 'beanie') { c.beginPath(); c.moveTo(-116, -40); c.bezierCurveTo(-116, -160, 116, -160, 116, -40); c.closePath(); fs(c, l.hatC!, lw); rr(c, -124, -66, 248, 36, 14); fs(c, l.hatC!, lw); }
  c.restore();
  prop?.(c, j, lw);
  c.restore(); c.restore();
};

/* ---------- pigeon: feathers, wing bars, iridescent neck, judgemental eye ---------- */
export const drawPigeon = (c: C, flap: number, lw = 6, blink = false) => {
  c.lineJoin = 'round'; c.lineCap = 'round'; const w = Math.sin(flap);
  const wing = (far: boolean) => {
    c.save(); c.translate(far ? 28 : -4, -22); c.scale(1, -w * 1.0 || 0.05); c.beginPath(); c.moveTo(-46, 0); c.bezierCurveTo(-90, 60, -120, 140, -112, 206);
    for (let i = 0; i < 6; i++) { const x = -100 + i * 27, y = 212 - i * 17; c.quadraticCurveTo(x - 4, y + 22, x + 14, y - 8); } c.bezierCurveTo(74, 90, 66, 30, 52, 0); c.closePath(); fs(c, far ? '#7E8794' : '#A9B3C1', lw);
    c.save(); c.clip(); c.fillStyle = '#4A5160'; c.fillRect(-130, 92, 240, 17); c.fillRect(-130, 126, 240, 17); c.fillStyle = far ? '#5b6270' : '#6E7787'; c.fillRect(-140, 172, 260, 80); c.restore();
    c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(-82 + i * 27, 196 - i * 16); c.lineTo(-66 + i * 22, 112 - i * 6); } fs(c, null, lw * 0.5); c.restore();
  };
  wing(true);
  poly(c, [[-108, -4], [-204, -30], [-214, -2], [-206, 26], [-112, 34]]); fs(c, '#6E7787', lw); c.beginPath(); c.moveTo(-120, 6); c.lineTo(-206, -4); c.moveTo(-120, 20); c.lineTo(-208, 14); fs(c, null, lw * 0.5);
  c.beginPath(); c.moveTo(-122, 10); c.bezierCurveTo(-100, -56, 10, -72, 66, -42); c.bezierCurveTo(74, -92, 96, -118, 132, -118); c.bezierCurveTo(178, -118, 186, -64, 160, -44); c.bezierCurveTo(146, 10, 100, 66, 10, 66); c.bezierCurveTo(-60, 66, -110, 46, -122, 10); c.closePath(); fs(c, '#98A3B3', lw);
  c.save(); c.clip(); c.fillStyle = '#3FA889'; oval(c, 112, -28, 62, 22, -0.5); c.fill(); c.fillStyle = '#8E5FB8'; oval(c, 96, 2, 66, 20, -0.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; oval(c, -10, 62, 100, 24); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; oval(c, 120, -44, 26, 5, -0.5); c.fill(); c.restore();
  for (const x of [0, 26]) { c.beginPath(); c.moveTo(x, 64); c.lineTo(x - 26, 88); c.moveTo(x - 26, 88); c.lineTo(x - 46, 84); c.moveTo(x - 26, 88); c.lineTo(x - 44, 98); fs(c, null, lw * 1.2, '#E06B5E'); }
  wing(false);
  poly(c, [[172, -88], [214, -72], [174, -62]]); fs(c, '#4A4F5A', lw * 0.8); oval(c, 172, -88, 12, 8); fs(c, '#fff', lw * 0.7);
  oval(c, 142, -86, 20, 20); fs(c, '#F58A2C', lw * 0.8); oval(c, 145, -85, 9, 9); fs(c, INK, 0); oval(c, 148, -89, 3, 3); fs(c, '#fff', 0);
  c.save(); oval(c, 142, -86, 20, 20); c.clip(); c.fillStyle = '#7E8794'; c.fillRect(118, -110, 50, blink ? 50 : 18); c.restore(); c.beginPath(); c.moveTo(120, blink ? -70 : -93); c.lineTo(164, blink ? -70 : -91); fs(c, null, lw);
};

/* ---------- mascots ---------- */
export const drawBrain = (c: C, o: {draw?: number; face?: Face; lw?: number; t?: number; panic?: boolean}) => {
  const lw = o.lw ?? 7, d = o.draw ?? 0; c.lineJoin = 'round'; c.lineCap = 'round';
  // stool-sitting legs
  for (const s of [-1, 1]) { limb(c, [[s * 40, -150], [s * 62, -120], [s * 50, -34]], 13, '#F6A8BE', lw); oval(c, s * 58, -26, 28, 14); fs(c, '#5AA7D8', lw); }
  const B = () => { c.beginPath(); c.moveTo(-150, -210); for (const [x, y, r] of [[-170, -270, 56], [-140, -345, 60], [-70, -395, 62], [10, -408, 60], [92, -385, 62], [150, -330, 56], [165, -255, 54], [120, -190, 52], [40, -165, 60], [-50, -165, 60], [-120, -192, 50]]) c.ellipse(x, y, r, r, 0, 0, 7); };
  B(); c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#F6A8BE'; B(); c.fill(); oval(c, 0, -280, 165, 115); c.fill();
  c.beginPath(); c.moveTo(0, -455); c.quadraticCurveTo(-16, -420, 0, -388); for (const s of [-1, 1]) { c.moveTo(s * 40, -440); c.quadraticCurveTo(s * 90, -420, s * 66, -384); c.moveTo(s * 196, -300); c.quadraticCurveTo(s * 150, -306, s * 150, -270); c.moveTo(s * 178, -205); c.quadraticCurveTo(s * 140, -220, s * 128, -190); c.moveTo(s * 60, -128); c.quadraticCurveTo(s * 40, -160, s * 74, -172); c.moveTo(s * 128, -392); c.quadraticCurveTo(s * 150, -370, s * 132, -350); } fs(c, null, lw * 0.85, '#C9607F');
  c.fillStyle = 'rgba(160,40,90,.16)'; oval(c, 60, -150, 130, 40, -0.3); c.fill();
  // green accountant's visor
  c.beginPath(); c.moveTo(-150, -362); c.quadraticCurveTo(0, -402, 150, -362); c.lineTo(150, -336); c.quadraticCurveTo(0, -374, -150, -336); c.closePath(); fs(c, '#23242A', lw);
  c.beginPath(); c.moveTo(-140, -340); c.quadraticCurveTo(0, -376, 140, -340); c.quadraticCurveTo(150, -290, 96, -300); c.quadraticCurveTo(0, -322, -96, -300); c.quadraticCurveTo(-150, -290, -140, -340); c.closePath(); fs(c, 'rgba(40,170,95,.88)', lw);
  c.save(); c.translate(0, -246); c.scale(0.95, 0.95); drawFace(c, o.face ?? {eyes: 'wide', look: [0.5, 0.9], mouth: 'smirk'}, lw, o.t); c.restore();
  limb(c, [[-150, -230], [-210, -180], [-120, -120]], 13, '#F6A8BE', lw); oval(c, -116, -116, 17, 17); fs(c, '#fff', lw);
  const hx = 236 + Math.sin(d * 1.9) * 26, hy = -232 + Math.cos(d * 2.7) * 15; c.save();
  limb(c, [[140, -226], [212, -176], [hx, hy]], 13, '#F6A8BE', lw);
  c.translate(hx, hy); c.rotate(0.5 + Math.sin(d) * 0.12); poly(c, [[-9, -78], [9, -78], [9, 34], [0, 58], [-9, 34]]); fs(c, '#F5C433', lw * 0.8); c.fillStyle = '#E77C93'; c.fillRect(-8, -78, 16, 15); poly(c, [[-5, 46], [5, 46], [0, 58]]); fs(c, INK, 0); oval(c, 0, 0, 18, 18); fs(c, '#fff', lw); c.restore();
};
export const drawAmygdala = (c: C, o: {arm: number; lw?: number; t?: number}) => {
  const lw = o.lw ?? 7; c.lineJoin = 'round'; c.lineCap = 'round'; // almond body
  for (const s of [-1, 1]) { limb(c, [[s * 30, -90], [s * 46, -56], [s * 40, -14]], 12, '#D64B7A', lw); oval(c, s * 50, -10, 24, 12); fs(c, '#fff', lw); }
  c.save(); c.rotate(0.1); c.beginPath(); c.moveTo(0, -330); c.bezierCurveTo(116, -262, 126, -108, 0, -62); c.bezierCurveTo(-126, -108, -116, -262, 0, -330); fs(c, '#D64B7A', lw); c.save(); c.clip(); c.fillStyle = 'rgba(80,0,60,.2)'; oval(c, 86, -160, 60, 130); c.fill(); c.restore();
  c.beginPath(); c.moveTo(-36, -276); c.quadraticCurveTo(-64, -240, -66, -206); c.moveTo(-20, -290); c.quadraticCurveTo(-26, -284, -30, -278); fs(c, null, lw, 'rgba(255,255,255,.6)');
  c.save(); c.translate(0, -180); c.scale(0.82, 0.82); drawFace(c, {eyes: 'panic', brow: 'angry', mouth: 'scream', sweat: 4}, lw, o.t); c.restore(); c.restore();
  for (const s of [-1, 1]) { const a = o.arm; const e: Pt = [s * 122, -190 - a * 60], h: Pt = [s * (110 - a * 6) + 42, -96 - a * 270]; limb(c, [[s * 84, -178], e, h], 12, '#D64B7A', lw); oval(c, h[0], h[1], 20, 20); fs(c, '#fff', lw); }
};

/* ---------- drawings-within-the-drawing ---------- */
export const sketch = (c: C, w: number, h: number, i: number) => {
  c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,120,180,.14)'; c.lineWidth = 1.5; for (let y = 30; y < h; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.save(); c.scale(w / 400, w / 400); const H = (h / w) * 400; const L = 5;
  if (i % 3 === 0) { c.save(); c.translate(230, H * 0.52); c.rotate(-0.9 + i * 0.8); c.scale(0.3, 0.3); c.translate(0, 380); drawChar(c, {look: SUBJ, pose: {aL: [120, 150], aR: [130, 100], lL: [40, 10], lR: [50, 80]}, face: {eyes: 'panic', mouth: 'scream'}, lw: 13}); c.restore(); }
  else if (i % 3 === 1) { c.save(); c.translate(190, H * 0.48); c.scale(0.82, 0.82); drawPigeon(c, 1.1 + i, 7); c.restore(); }
  else { c.save(); c.translate(200, H * 0.55); c.scale(0.9, 0.9); c.translate(0, 0); oval(c, 0, 0, 118, 114); fs(c, '#fff', 8); drawFace(c, {eyes: 'panic', mouth: 'scream', brow: 'worry', sweat: 4}, 8, i * 9); c.restore(); }
  c.strokeStyle = '#3E7BD6'; c.lineWidth = L; for (let k = 0; k < 7; k++) { const x = 30 + rnd(i * 9 + k) * 340; const y = 20 + rnd(i * 5 + k) * 90; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 50 + rnd(k) * 40); c.stroke(); }
  text(c, ['0.01 sec', 'PIGEON!!', '0.02 sec', 'still pigeon', 'my FACE', 'AAAAH'][i % 6], 200, H - 38, 40, '#C2342D', HAND); c.restore();
};
export const cereal = (c: C, w: number, h: number) => {
  c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, w, h); c.save(); c.scale(w / 400, w / 400); const H = (h / w) * 400; text(c, 'NORMAL TUESDAY', 200, 48, 44, INK, HAND);
  c.translate(200, H * 0.55); poly(c, [[-120, -30], [120, -30], [84, 66], [-84, 66]]); fs(c, '#5AA7D8', 8); oval(c, 0, -30, 120, 32); fs(c, '#FFFFFF', 8); for (let i = 0; i < 9; i++) { oval(c, -80 + rnd(i) * 160, -36 + rnd(i + 40) * 16, 13, 8); fs(c, null, 7, '#E0982F'); } c.beginPath(); c.moveTo(66, -40); c.lineTo(138, -116); fs(c, null, 15); fs(c, null, 7, '#D5DAE0'); c.beginPath(); c.moveTo(-90, 16); c.lineTo(90, 16); fs(c, null, 8, '#fff');
  text(c, '(cereal)', 0, H * 0.3, 32, '#7A7A7A', HAND); c.restore();
};

/* ---------- LED matrix ---------- */
const FONT: Record<string, string[]> = {'0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'], '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'], '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'], '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'], '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'], '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'], '.': ['0', '0', '0', '0', '0', '0', '1']};
export const glyph = (ch: string, x: number, y: number) => FONT[ch]?.[y]?.[x] === '1';
/** 7x9 grid with the 5x7 glyph centred: brightness 0..1 per dot */
export const led79 = (vals: {ch: string; k: number}[]) => { const g: number[] = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 7; x++) { let v = 0; for (const {ch, k} of vals) if (glyph(ch, x - 1, y - 1)) v += k; g.push(Math.min(1, v)); } return g; };
export const hazard = (c: C, w: number, h: number, n = 12) => { c.fillStyle = '#F5D033'; c.fillRect(0, 0, w, h); c.fillStyle = '#1A1A1A'; const s = w / n; for (let i = -2; i < n + 2; i++) { poly(c, [[i * s, h], [i * s + s / 2, h], [i * s + s / 2 + h * 0.7, 0], [i * s + h * 0.7, 0]]); c.fill(); } };
