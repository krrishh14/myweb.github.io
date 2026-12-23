import '@fontsource/montserrat/800.css';
import {ThreeCanvas} from '@remotion/three';
import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useDelayRender, useVideoConfig} from 'remotion';
import {joints, Pose, SUBJ} from './lib/draw';
import {Actor, Chrono, Cloud, ParkFromAbove, Pigeon, Sky, Tower} from './lib/sets';
import {Cam, Post, Sun} from './lib/three';
import {V3} from './lib/util';

const lit = (ch: string) => [{ch, k: 1}];
/** Cover art. Everything in front is placed in camera space: at(x, y, depth) with x, y in -1..1 of the frame. */
export const Thumb: React.FC = () => {
  const {width: W, height: H} = useVideoConfig(), tall = H > W;
  const [ok, setOk] = useState(false); const {delayRender, continueRender} = useDelayRender(); const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { document.fonts.load('800 60px Montserrat').then(() => { setOk(true); continueRender(h); }); }, [h, continueRender]);
  const fov = 65, cam: V3 = [2.9, -8, 3.2], look: V3 = [3.4, -14, 1.2], roll = tall ? 0.12 : 0.05;
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam), new THREE.Vector3(...look), new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll));
  const at = (x: number, y: number, d: number): V3 => { const t = Math.tan((fov * Math.PI) / 360) * d; const v = new THREE.Vector3((x * t * W) / H, y * t, -d).applyQuaternion(q).add(new THREE.Vector3(...cam)); return [v.x, v.y, v.z]; };
  const pose: Pose = {aL: [142, 166], aR: [98, 164], lL: [48, 12], lR: [40, 78], turn: 0, stretch: 1.2};
  const D = tall ? 1.72 : 1.36, body: [number, number] = tall ? [-0.24, -0.3] : [0.42, -0.3], PV = 0.95, tilt = tall ? 0.06 : -0.04;
  // wrist of the raised right arm, rotated with the body, then expressed as frame coordinates
  const [, e, w] = joints(pose).aR, wx = (e[0] + (w[0] - e[0]) * 0.1) * 0.002, wy = -(e[1] + (w[1] - e[1]) * 0.1) * 0.002 - PV;
  const half = Math.tan((fov * Math.PI) / 360) * D;
  const wrist = at(body[0] + (wx * Math.cos(tilt) - wy * Math.sin(tilt)) / (half * (W / H)), body[1] + (wx * Math.sin(tilt) + wy * Math.cos(tilt)) / half, D - 0.12);
  const line = (s: string, size: number, c: string) => <div style={{fontSize: size, color: c, WebkitTextStroke: `${size * 0.17}px #111`, paintOrder: 'stroke fill', lineHeight: 0.98}}>{s}</div>;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {ok && <ThreeCanvas width={W} height={H} flat shadows dpr={1} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <Cam pos={cam} look={look} fov={fov} roll={roll} /><Sky pos={[cam[0], 0, cam[2]]} /><Sun at={[2, -9, 0]} dir={[-4, 10, 6]} size={7} />
        <Tower H={60} /><ParkFromAbove y={-60} />
        <Cloud pos={[-6, -34, -16]} s={3} seed={7} /><Cloud pos={[17, -36, -6]} s={3} seed={21} />
        <Actor look={{...SUBJ, hat: 'none'}} pose={pose} face={{eyes: 'panic', look: [0.1, 0.1], brow: 'worry', mouth: 'scream', sweat: 6}} pos={at(body[0], body[1], D)} pivot={PV} roll={tilt} mode="full" t={8} lw={8} res={2} />
        <Pigeon pos={tall ? at(-0.62, -0.72, 1.45) : at(-0.12, -0.62, 1.7)} f={6} s={tall ? 0.42 : 0.5} lw={8} order={5} />
        <group position={wrist} quaternion={q}><group rotation={[0.08, -0.16, -0.1]} scale={tall ? 0.235 : 0.225}><Chrono a={lit('4')} b={lit('7')} ink={5} /></group></group>
        <Post bloom={0.8} />
      </ThreeCanvas>}
      <div style={{position: 'absolute', fontFamily: 'Montserrat', fontWeight: 800, letterSpacing: '-0.03em', ...(tall ? {top: 250, width: W, textAlign: 'center'} : {top: 130, left: 56})} as React.CSSProperties}>
        {line('DID TIME', tall ? 178 : 114, '#fff')}{line('STOP?', tall ? 270 : 188, '#FFD91A')}
      </div>
    </AbsoluteFill>
  );
};
