import {Outlines, RoundedBox} from '@react-three/drei';
import {ThreeElements, useFrame, useThree} from '@react-three/fiber';
import {Bloom, EffectComposer} from '@react-three/postprocessing';
import {Effect, EffectAttribute} from 'postprocessing';
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {INK, V3} from './util';

/* ---------- toon material: 2-step ramp ---------- */
const ramp = (() => {
  const t = new THREE.DataTexture(new Uint8Array([90, 255]), 2, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
export const Toon: React.FC<Partial<ThreeElements['meshToonMaterial']>> = (p) => <meshToonMaterial gradientMap={ramp} {...(p as object)} />;

type P = {c?: string; pos?: V3; rot?: V3; ink?: number; map?: THREE.Texture; children?: React.ReactNode; s?: V3 | number; em?: string; emi?: number; shadow?: boolean; inkC?: string};
const Mat: React.FC<P> = ({c, map, em, emi}) => <Toon color={map ? (c ?? '#fff') : c} map={map ?? null} emissive={em ?? '#000'} emissiveIntensity={emi ?? 1} />;
const Ink: React.FC<{ink?: number; inkC?: string}> = ({ink = 3.5, inkC}) => (ink ? <Outlines thickness={ink} color={inkC ?? INK} toneMapped={false} /> : null);
const sh = (p: P) => ({position: p.pos, rotation: p.rot, scale: p.s, castShadow: p.shadow !== false, receiveShadow: true});

export const Bx: React.FC<P & {a: V3; r?: number}> = (p) =>
  p.r ? (
    <RoundedBox args={p.a} radius={p.r} smoothness={3} {...sh(p)}><Mat {...p} /><Ink {...p} />{p.children}</RoundedBox>
  ) : (
    <mesh {...sh(p)}><boxGeometry args={p.a} /><Mat {...p} /><Ink {...p} />{p.children}</mesh>
  );
export const Cy: React.FC<P & {a: [number, number, number, number?]; seg?: number; open?: boolean; th?: [number, number]}> = (p) => (
  <mesh {...sh(p)}>
    <cylinderGeometry args={[p.a[0], p.a[1], p.a[2], p.seg ?? 24, 1, p.open ?? false, p.th?.[0] ?? 0, p.th?.[1] ?? Math.PI * 2]} />
    <Mat {...p} /><Ink {...p} />{p.children}
  </mesh>
);
export const Sp: React.FC<P & {a: number; seg?: number}> = (p) => (
  <mesh {...sh(p)}><sphereGeometry args={[p.a, p.seg ?? 24, (p.seg ?? 24) * 0.7]} /><Mat {...p} /><Ink {...p} />{p.children}</mesh>
);
export const To: React.FC<P & {a: [number, number]; arc?: number}> = (p) => (
  <mesh {...sh(p)}><torusGeometry args={[p.a[0], p.a[1], 12, 48, p.arc ?? Math.PI * 2]} /><Mat {...p} /><Ink {...p} />{p.children}</mesh>
);
/** flat picture / decal plane, unlit unless lit */
export const Pic: React.FC<{map: THREE.Texture; w: number; h: number; pos?: V3; rot?: V3; lit?: boolean; tr?: boolean; ds?: boolean; c?: string; order?: number}> = (p) => (
  <mesh position={p.pos} rotation={p.rot} receiveShadow={p.lit} renderOrder={p.order}>
    <planeGeometry args={[p.w, p.h]} />
    {p.lit ? <Toon map={p.map} color={p.c ?? '#fff'} side={p.ds ? THREE.DoubleSide : THREE.FrontSide} /> : <meshBasicMaterial map={p.map} color={p.c ?? '#fff'} transparent={p.tr} alphaTest={p.tr ? 0.3 : 0} toneMapped={false} side={p.ds ? THREE.DoubleSide : THREE.FrontSide} />}
  </mesh>
);
export type Beam = [V3, V3, number];
/** many struts merged into one outlined mesh */
export const Beams: React.FC<{list: Beam[]; c: string; ink?: number; round?: boolean; pos?: V3}> = ({list, c, ink, round, pos}) => {
  const geo = useMemo(() => mergeGeometries(list.map(([a, b, t]) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
    const g: THREE.BufferGeometry = round ? new THREE.CylinderGeometry(t / 2, t / 2, L, 8) : new THREE.BoxGeometry(t, L, t);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    return g;
  }))!, [list, round]);
  return <mesh geometry={geo} position={pos} castShadow receiveShadow><Toon color={c} /><Ink ink={ink} /></mesh>;
};

/* ---------- canvas textures ---------- */
export type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
const mk = (w: number, h: number) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};
export const useTex = (draw: Draw, w: number, h: number, key: unknown = 0) =>
  useMemo(() => {
    const t = mk(w, h); draw((t.image as HTMLCanvasElement).getContext('2d')!, w, h); return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, key]);
/** redrawn on every video frame */
export const useLiveTex = (draw: Draw, w: number, h: number) => {
  const t = useMemo(() => mk(w, h), [w, h]);
  useLayoutEffect(() => {
    const c = (t.image as HTMLCanvasElement).getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, w, h);
    c.save(); draw(c, w, h); c.restore(); t.needsUpdate = true;
  });
  return t;
};

/* ---------- camera ---------- */
export const Cam: React.FC<{pos: V3; look: V3; fov?: number; roll?: number}> = ({pos, look, fov = 45, roll = 0}) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    cam.position.set(...pos); cam.up.set(0, 1, 0); cam.fov = fov; cam.near = 0.05; cam.far = 260;
    cam.lookAt(...look); cam.rotateZ(roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  });
  return null;
};
/** faces the camera; mode 'y' stays upright */
export const Billboard: React.FC<{pos?: V3; mode?: 'full' | 'y'; roll?: number; s?: number | V3; children: React.ReactNode}> = ({pos, mode = 'y', roll = 0, s, children}) => {
  const g = useRef<THREE.Group>(null);
  useFrame(({camera}) => {
    const o = g.current!; const pq = new THREE.Quaternion(); o.parent!.updateWorldMatrix(true, false); o.parent!.getWorldQuaternion(pq);
    let q = camera.quaternion.clone();
    if (mode === 'y') { const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, e.y, 0)); }
    o.quaternion.copy(pq.invert().multiply(q)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll));
  });
  return <group ref={g} position={pos} scale={s}>{children}</group>;
};

/* ---------- light rig ---------- */
export const Sun: React.FC<{dir?: V3; at?: V3; i?: number; amb?: number; c?: string; ac?: string; size?: number; map?: number}> = ({dir = [4, 9, 6], at = [0, 0, 0], i = 1.9, amb = 1.75, c = '#fff', ac = '#fff', size = 8, map = 2048}) => {
  const l = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => { const d = l.current!; d.target.position.set(...at); d.target.updateMatrixWorld(); d.shadow.camera.updateProjectionMatrix(); });
  return (
    <>
      <ambientLight intensity={amb} color={ac} />
      <directionalLight ref={l} position={[at[0] + dir[0], at[1] + dir[1], at[2] + dir[2]]} intensity={i} color={c} castShadow shadow-mapSize={[map, map]} shadow-bias={-0.0006} shadow-normalBias={0.03}
        shadow-camera-left={-size} shadow-camera-right={size} shadow-camera-top={size} shadow-camera-bottom={-size} shadow-camera-near={0.1} shadow-camera-far={40} />
    </>
  );
};

/* ---------- post: depth-aware bokeh DoF (Gustafsson gather) + HDR bloom ---------- */
class DoF extends Effect {
  constructor() {
    super('InkDoF', `
      uniform float focus; uniform float range; uniform float falloff; uniform float maxR;
      float vz(vec2 uv){ return -getViewZ(readDepth(uv)); }
      float coc(float z){ return clamp((abs(z-focus)-range)/falloff*(z<focus?1.4:1.0),0.0,1.0)*maxR; }
      void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor){
        float cz=vz(uv), cs=coc(cz); vec3 col=inputColor.rgb; float tot=1.0, rad=2.2, ang=0.0;
        for(int i=0;i<90;i++){ if(rad>maxR) break;
          ang+=2.39996323; vec2 tc=uv+vec2(cos(ang),sin(ang))*texelSize*rad;
          vec3 sc=min(texture2D(inputBuffer,tc).rgb,vec3(4.0)); float sz=vz(tc), ss=coc(sz);
          if(sz>cz) ss=clamp(ss,0.0,cs*2.0);
          float m=smoothstep(rad-1.5,rad+1.5,ss);
          col+=mix(col/tot,sc,m); tot+=1.0; rad+=4.4/rad; }
        outputColor=vec4(col/tot,inputColor.a);
      }`, {attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION, uniforms: new Map<string, THREE.Uniform>([['focus', new THREE.Uniform(3)], ['range', new THREE.Uniform(0.2)], ['falloff', new THREE.Uniform(2)], ['maxR', new THREE.Uniform(24)]])});
  }
}
export type DofP = {focus: number; range: number; falloff: number; maxR: number};
const DofFx: React.FC<DofP> = (p) => {
  const fx = useMemo(() => new DoF(), []);
  (Object.keys(p) as (keyof DofP)[]).forEach((k) => { fx.uniforms.get(k)!.value = p[k]; });
  return <primitive object={fx} dispose={null} />;
};
export const Post: React.FC<{dof?: DofP; bloom?: number; th?: number; radius?: number}> = ({dof, bloom = 0.9, th = 1.3, radius = 0.7}) => (
  <EffectComposer multisampling={4} stencilBuffer={false}>
    {dof ? <DofFx {...dof} /> : <></>}
    <Bloom mipmapBlur intensity={bloom} luminanceThreshold={th} luminanceSmoothing={0.15} radius={radius} />
  </EffectComposer>
);
/** unlit HDR colour (drives bloom when k > 1) */
export const Glow: React.FC<{c: string; k?: number; o?: number}> = ({c, k = 1, o}) => {
  const col = useMemo(() => new THREE.Color(c).multiplyScalar(k), [c, k]);
  return <meshBasicMaterial color={col} toneMapped={false} transparent={o !== undefined} opacity={o ?? 1} depthWrite={o === undefined} />;
};
export const Shadow: React.FC<{pos: V3; r?: number; o?: number}> = ({pos, r = 0.42, o = 0.28}) => (
  <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.55, 1]}><circleGeometry args={[r, 28]} /><meshBasicMaterial color="#101020" transparent opacity={o} depthWrite={false} /></mesh>
);
