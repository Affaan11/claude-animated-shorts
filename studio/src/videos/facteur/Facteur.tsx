// « Le Facteur » (Dans cette ville) : composition verticale 1080 x 1920 (agrandie en 2K au montage).
// Chaîne d'image validée sur les planches : PBR, ombres douces, AgX, saturation 0,46, bloom léger, vignette douce.
// Surcouches 2D : traits de mouvement (speed lines), masque « jumelles », tremblement de caméra.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, addAfterEffect } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, HueSaturationEffect, BrightnessContrastEffect, SMAAEffect, SMAAPreset } from "postprocessing";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { TOTAL, FPS, shotAt, uOf, buildWorld, applyShot, fxOf, isInside, World } from "./story";
import { hash } from "./tex";

export const FC_FRAMES = TOTAL;
export const FCW = 1080, FCH = 1920;

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, invalidate, gl } = useThree();
  const w = useMemo(() => { const root = new THREE.Group(); const w: World & { root: THREE.Group } = Object.assign(buildWorld(root), { root }); return w; }, []);
  // poussières de lumière qui flottent devant la caméra (extérieurs)
  const motes = useMemo(() => { const n = 70, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) { pos[k * 3] = (hash(k, 1) - 0.5) * 3; pos[k * 3 + 1] = (hash(k, 2) - 0.5) * 4; pos[k * 3 + 2] = -1.2 - hash(k, 3) * 4; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6dc", size: 0.022, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.frustumCulled = false; return m; }, []);
  const fx = useMemo(() => ({ bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.35, luminanceThreshold: 0.95, luminanceSmoothing: 0.3, mipmapBlur: true, radius: 0.7, levels: 8 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.AGX }), sat: new HueSaturationEffect({ saturation: 0.46 }), bc: new BrightnessContrastEffect({ contrast: 0.14, brightness: 0.03 }),
    smaa: new SMAAEffect({ preset: SMAAPreset.ULTRA }), vig: new VignetteEffect({ offset: 0.3, darkness: 0.35 }) }), []);
  const chain = useMemo(() => (
    <EffectComposer multisampling={0}>
      <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.sat} dispose={null} />
      <primitive object={fx.bc} dispose={null} /><primitive object={fx.smaa} dispose={null} /><primitive object={fx.vig} dispose={null} />
    </EffectComposer>), [fx]);
  const env = useMemo(() => { const pm = new THREE.PMREMGenerator(gl); const e = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); return e; }, [gl]);
  useEffect(() => { gl.shadowMap.type = THREE.PCFSoftShadowMap; }, [gl]);
  const i = shotAt(f), u = uOf(i, f), t = f / FPS, inside = isInside(i);
  scene.background = new THREE.Color("#5aa4ee"); scene.environment = env; scene.environmentIntensity = inside ? 0.45 : 0.16;
  scene.fog = new THREE.FogExp2("#cfe6f8", 0.0006);
  const cam = camera as THREE.PerspectiveCamera; w.cam = cam;
  const s = applyShot(w, i, u, t), c = s.cam(w, u, t), ef = fxOf(i, u, t);
  cam.position.copy(c.P); cam.up.set(0, 1, 0); cam.lookAt(c.T);
  const sh = ef.shake ?? 0; if (sh > 0) { cam.position.add(new THREE.Vector3((hash(f, 1) - 0.5) * 0.12 * sh, (hash(f, 2) - 0.5) * 0.12 * sh, 0)); cam.rotateZ((hash(f, 3) - 0.5) * 0.03 * sh); }
  if (c.roll) cam.rotateZ(c.roll);
  cam.fov = c.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  motes.visible = !inside && i < 43; motes.position.copy(cam.position); motes.quaternion.copy(cam.quaternion); motes.updateMatrix();
  { const p = motes.geometry.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) { p.setX(k, (hash(k, 1) - 0.5) * 3 + Math.sin(t * 0.3 + k) * 0.25); p.setY(k, ((((hash(k, 2) * 4 + t * 0.08 * (0.5 + hash(k, 4))) % 4) + 4) % 4) - 2); } p.needsUpdate = true; }
  applyShot(w, i, u, t);   // second passage : les éléments qui suivent la caméra (traits de soupçon)
  const dbg = (getInputProps() as { dbg?: number[] }).dbg; if (dbg) { cam.position.set(dbg[0], dbg[1], dbg[2]); cam.lookAt(dbg[3], dbg[4], dbg[5]); cam.updateMatrixWorld(true); }
  useEffect(() => { const h = delayRender(`frame ${f}`); let done = false; const finish = () => { if (!done) { done = true; continueRender(h); } };
    const unsub = addAfterEffect(() => { unsub(); finish(); return true; }); invalidate(); return () => { unsub(); finish(); }; }, [f, invalidate]);
  return (<><primitive object={w.root} dispose={null} /><primitive object={motes} dispose={null} />{chain}</>);
};

/** traits de mouvement : tirets blancs radiaux sur les bords de l'image, renouvelés à chaque image */
const Speed: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  if (k < 0.03) return null;
  const n = Math.round(18 + 22 * k), lines = [];
  for (let j = 0; j < n; j++) { const a = hash(f * 31 + j, 7) * Math.PI * 2, r0 = 0.62 + hash(f * 31 + j, 8) * 0.25, len = (0.12 + hash(f * 31 + j, 9) * 0.2) * (0.6 + k);
    const cx = 540, cy = 960, R = 1150; lines.push(<line key={j} x1={cx + Math.cos(a) * R * r0} y1={cy + Math.sin(a) * R * r0} x2={cx + Math.cos(a) * R * (r0 + len)} y2={cy + Math.sin(a) * R * (r0 + len)}
      stroke="#ffffff" strokeOpacity={0.55 + 0.35 * k} strokeWidth={3 + hash(f * 31 + j, 10) * 6} strokeLinecap="round" />); }
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{lines}</svg>;
};
/** masque « jumelles » : deux cercles qui se chevauchent, le reste noir (≈ tiers haut et bas cachés) */
const Bino: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><mask id="bm"><rect width={1080} height={1920} fill="white" /><circle cx={330} cy={960} r={420} fill="black" /><circle cx={750} cy={960} r={420} fill="black" /></mask></defs>
    <rect width={1080} height={1920} fill="#050505" mask="url(#bm)" />
  </svg>);

const Overlay: React.FC = () => { const f = useCurrentFrame(); const i = shotAt(f), fx = fxOf(i, uOf(i, f), f / FPS);
  return (<>{fx.bino ? <Bino /> : null}<Speed k={fx.speed ?? 0} f={f} /></>); };

export const Facteur: React.FC = () => (
  <AbsoluteFill style={{ background: "#0a0c10" }}>
    <ThreeCanvas width={FCW} height={FCH} frameloop="demand" shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.03, far: 1500 }}>
      <Inner />
    </ThreeCanvas>
    <Overlay />
  </AbsoluteFill>
);
