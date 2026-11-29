// « Les Claps » (Dans cette ville, ép. 2) : composition verticale 1080 x 1920 (agrandie en 2K au montage).
// Rendu premium (productions/claps-ep01/look/plan_premium.md) : clé chaude / débouchage froid / contre-jour par lieu, matières à dégradés,
// environnements par lieu, étalonnage LUT, flou de profondeur ; surcouches : traits de mouvement, filtre gris (souvenir), filtre ancien, éblouissement final.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, addAfterEffect } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, HueSaturationEffect, BrightnessContrastEffect, SMAAEffect, SMAAPreset, DepthOfFieldEffect, LUT3DEffect } from "postprocessing";
import { TOTAL, FPS, shotAt, uOf, buildWorld, applyShot, fxOf, World } from "./story";
import { premium, setRim, gradeLUT, placeEnv } from "./premium";
import { hash } from "./tex";
import { V } from "./town";

export const CL_FRAMES = TOTAL;
export const CLW = 1080, CLH = 1920;

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, invalidate, gl } = useThree();
  const w = useMemo(() => { const root = new THREE.Group(); const w = buildWorld(root) as World & { rimL: THREE.DirectionalLight; keyL: THREE.DirectionalLight; keyS: THREE.SpotLight };
    root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined; for (const x of Array.isArray(m) ? m : m ? [m] : []) if ((x as THREE.MeshStandardMaterial).isMeshStandardMaterial && !x.userData.premium) premium(x as THREE.MeshStandardMaterial, { grad: 0.14, rim: 0.22 }); });
    w.rimL = new THREE.DirectionalLight("#fff1d8", 0); w.keyL = new THREE.DirectionalLight("#ffd8a8", 0); w.keyS = new THREE.SpotLight("#ffc888", 0, 9, 0.42, 0.95, 1);
    for (const l of [w.rimL, w.keyL, w.keyS]) { root.add(l); root.add(l.target); } return w; }, []);
  const motes = useMemo(() => { const n = 70, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) { pos[k * 3] = (hash(k, 1) - 0.5) * 3; pos[k * 3 + 1] = (hash(k, 2) - 0.5) * 4; pos[k * 3 + 2] = -1.2 - hash(k, 3) * 4; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6dc", size: 0.02, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.frustumCulled = false; return m; }, []);
  const fx = useMemo(() => ({ bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 0.85, luminanceSmoothing: 0.35, mipmapBlur: true, radius: 0.75, levels: 8 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.AGX }), lut: new LUT3DEffect(gradeLUT("day")), luts: { day: gradeLUT("day"), night: gradeLUT("night"), warm: gradeLUT("warm") },
    sat: new HueSaturationEffect({ saturation: 0.46 }), bc: new BrightnessContrastEffect({ contrast: 0.2, brightness: 0.02 }),
    smaa: new SMAAEffect({ preset: SMAAPreset.ULTRA }), vig: new VignetteEffect({ offset: 0.3, darkness: 0.4 }) }), []);
  const dof = useMemo(() => new DepthOfFieldEffect(camera, { worldFocusRange: 2.5, bokehScale: 2.2, resolutionScale: 0.75 }), [camera]);
  const chain = useMemo(() => (
    <EffectComposer multisampling={0}>
      <primitive object={dof} dispose={null} />
      <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.lut} dispose={null} /><primitive object={fx.sat} dispose={null} />
      <primitive object={fx.bc} dispose={null} /><primitive object={fx.smaa} dispose={null} /><primitive object={fx.vig} dispose={null} />
    </EffectComposer>), [fx, dof]);
  const envs = useMemo(() => ({ day: placeEnv(gl, "day"), night: placeEnv(gl, "night"), room: placeEnv(gl, "room"), kitchen: placeEnv(gl, "kitchen") }), [gl]);
  useEffect(() => { gl.shadowMap.type = THREE.PCFSoftShadowMap; }, [gl]);
  const i = shotAt(f), u = uOf(i, f), t = f / FPS;
  const cam = camera as THREE.PerspectiveCamera; w.cam = cam;
  const { cam: c, ft, place } = applyShot(w, i, u, t), ef = fxOf(i, u, t);
  const night = place === "night", envK = place === "cinema" ? "room" : place;
  scene.background = new THREE.Color(night ? "#1a2c6a" : place === "day" ? "#5aa4ee" : "#0a0c10"); scene.environment = envs[envK]; scene.environmentIntensity = { day: 0.3, night: 0.45, room: 0.4, kitchen: 0.32, cinema: 0.2 }[place];
  scene.fog = new THREE.FogExp2(night ? "#22346a" : "#cfe6f8", night ? 0.0035 : place === "day" ? 0.0006 : 0.0001);
  fx.lut.lut = place === "day" || place === "kitchen" ? fx.luts.day : night || place === "cinema" ? fx.luts.night : fx.luts.warm;
  fx.sat.saturation = ef.grey ? -1 : ef.sepia ? -0.55 : 0.46;
  const warmIn = place === "kitchen" || place === "room";
  setRim(place === "day" ? "#fff0d0" : night || place === "cinema" ? "#9cc0ff" : "#ffd8a8", night ? 0.6 : place === "day" ? 0.35 : 0.4);
  // éclairage des personnages : contre-jour derrière le sujet, clé de modelé sur le côté, tache de lumière chaude localisée
  { const d = ft.clone().sub(c.P).setY(0); if (d.lengthSq() < 1e-4) d.set(0, 0, -1); d.normalize(); const sd = V(d.z, 0, -d.x);
    w.rimL.target.position.copy(ft); w.rimL.position.copy(ft).addScaledVector(d, 6).add(V(d.z * 1.5, 4, -d.x * 1.5));
    w.rimL.color.set(place === "day" ? "#fff1d8" : night || place === "cinema" ? "#a8c4ff" : "#ffd2a0"); w.rimL.intensity = place === "day" ? 3.2 : night ? 3.0 : place === "cinema" ? 2.6 : 2.2;
    w.keyL.target.position.copy(ft); w.keyL.position.copy(ft).addScaledVector(d, -2).addScaledVector(sd, -4.5).add(V(0, 3.5, 0));
    w.keyL.color.set(warmIn ? "#ffc890" : "#fff4e0"); w.keyL.intensity = place === "day" ? 0.5 : night ? 0 : place === "cinema" ? 0.2 : 0.6;
    w.keyS.target.position.copy(ft); w.keyS.position.copy(ft).addScaledVector(d, -1.5).addScaledVector(sd, 2.2).add(V(0, 2.6, 0));
    w.keyS.color.set(night ? "#ffc888" : place === "day" ? "#ffe6c0" : place === "cinema" ? "#a8c0ff" : "#ffcf98"); w.keyS.intensity = night ? 7 : place === "day" ? 3.5 : place === "cinema" ? 4 : 6; }
  // flou de profondeur : net sur le sujet
  { const dist = c.P.distanceTo(ft); dof.target = ft; dof.bokehScale = dist > 20 ? 0.6 : 2.2; dof.cocMaterial.worldFocusRange = Math.max(1.5, dist * 0.35); }
  cam.position.copy(c.P); cam.up.set(0, 1, 0); cam.lookAt(c.T);
  const sh = ef.shake ?? 0; if (sh > 0) { cam.position.add(new THREE.Vector3((hash(f, 1) - 0.5) * 0.1 * sh, (hash(f, 2) - 0.5) * 0.1 * sh, 0)); cam.rotateZ((hash(f, 3) - 0.5) * 0.04 * sh); }
  cam.fov = c.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  motes.visible = place !== "cinema"; motes.position.copy(cam.position); motes.quaternion.copy(cam.quaternion); motes.updateMatrix();
  (motes.material as THREE.PointsMaterial).color.set(night ? "#cfe0ff" : "#fff6dc");
  { const p = motes.geometry.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) { p.setX(k, (hash(k, 1) - 0.5) * 3 + Math.sin(t * 0.3 + k) * 0.25); p.setY(k, ((((hash(k, 2) * 4 + t * 0.08 * (0.5 + hash(k, 4))) % 4) + 4) % 4) - 2); } p.needsUpdate = true; }
  applyShot(w, i, u, t);   // second passage : éléments qui suivent la caméra (traits de surprise)
  const dbg = (getInputProps() as { dbg?: number[] }).dbg; if (dbg) { cam.position.set(dbg[0], dbg[1], dbg[2]); cam.lookAt(dbg[3], dbg[4], dbg[5]); cam.updateMatrixWorld(true); }
  useEffect(() => { const h = delayRender(`frame ${f}`); let done = false; const finish = () => { if (!done) { done = true; continueRender(h); } };
    const unsub = addAfterEffect(() => { unsub(); finish(); return true; }); invalidate(); return () => { unsub(); finish(); }; }, [f, invalidate]);
  return (<><primitive object={w.root} dispose={null} /><primitive object={motes} dispose={null} />{chain}</>);
};

/** traits de mouvement : tirets blancs radiaux sur les bords, renouvelés à chaque image */
const Speed: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  if (k < 0.03) return null;
  const n = Math.round(18 + 22 * k), lines = [];
  for (let j = 0; j < n; j++) { const a = hash(f * 31 + j, 7) * Math.PI * 2, r0 = 0.62 + hash(f * 31 + j, 8) * 0.25, len = (0.12 + hash(f * 31 + j, 9) * 0.2) * (0.6 + k);
    const cx = 540, cy = 960, R = 1150; lines.push(<line key={j} x1={cx + Math.cos(a) * R * r0} y1={cy + Math.sin(a) * R * r0} x2={cx + Math.cos(a) * R * (r0 + len)} y2={cy + Math.sin(a) * R * (r0 + len)}
      stroke="#ffffff" strokeOpacity={0.55 + 0.35 * k} strokeWidth={3 + hash(f * 31 + j, 10) * 6} strokeLinecap="round" />); }
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{lines}</svg>;
};
/** filtre « ancien » : teinte sépia, vignette marquée, rayures et poussières */
const Old: React.FC<{ f: number }> = ({ f }) => (<>
  <div style={{ position: "absolute", inset: 0, background: "#d8a868", mixBlendMode: "multiply", opacity: 0.55 }} />
  <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(40,22,8,0.75) 100%)" }} />
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{[0, 1, 2].map((j) => <line key={j} x1={hash(f, j + 40) * 1080} y1={0} x2={hash(f, j + 40) * 1080 + 6} y2={1920} stroke="#f6e6c0" strokeOpacity={0.25 * hash(f, j + 50)} strokeWidth={2} />)}
    {[0, 1, 2, 3, 4, 5].map((j) => <circle key={`d${j}`} cx={hash(f, j + 60) * 1080} cy={hash(f, j + 70) * 1920} r={2 + hash(f, j + 80) * 4} fill="#2a1a0a" fillOpacity={0.45} />)}</svg>
</>);
/** éblouissement : la lumière (hors champ) inonde l'image */
const Dazzle: React.FC<{ k: number }> = ({ k }) => k < 0.01 ? null : (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 45% 42%, rgba(255,252,240,${0.9 * k}) 0%, rgba(255,246,225,${0.75 * k}) 35%, rgba(255,240,210,${0.35 * k}) 70%, rgba(255,236,200,${0.15 * k}) 100%)`, mixBlendMode: "screen" }} />);

const Overlay: React.FC = () => { const f = useCurrentFrame(); const i = shotAt(f), fx = fxOf(i, uOf(i, f), f / FPS);
  return (<>{fx.sepia ? <Old f={f} /> : null}<Speed k={fx.speed ?? 0} f={f} /><Dazzle k={fx.dazzle ?? 0} /></>); };

export const Claps: React.FC = () => (
  <AbsoluteFill style={{ background: "#0a0c10" }}>
    <ThreeCanvas width={CLW} height={CLH} frameloop="demand" shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.03, far: 1500 }}>
      <Inner />
    </ThreeCanvas>
    <Overlay />
  </AbsoluteFill>
);
