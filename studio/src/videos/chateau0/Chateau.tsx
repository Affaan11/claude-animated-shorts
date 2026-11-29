// « Notre Château » (départ à 0 abonné) : composition verticale 1080 x 1920 (agrandie en 2K au montage).
// Chaîne d'image du Facteur (AgX, saturation 0,46, bloom léger, vignette douce) + matières premium (dégradé, liseré),
// surcouches : compteur d'habitants par palier, minuteur 48 h, bulle de commentaire, traits de mouvement, jumelles, tremblement.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, addAfterEffect } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, HueSaturationEffect, BrightnessContrastEffect, SMAAEffect, SMAAPreset } from "postprocessing";
import { TOTAL, FPS, shotAt, uOf, buildWorld, applyShot, gradeOf, counterAt, timerAt, bubbleAt, fxOf } from "./story";
import { premium, setRim, placeEnv } from "./premium";
import { hash } from "./tex";

export const CH0_FRAMES = TOTAL;
export const CHW = 1080, CHH = 1920;

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, invalidate, gl } = useThree();
  const { w, root } = useMemo(() => { const r = buildWorld();
    r.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined; for (const x of Array.isArray(m) ? m : m ? [m] : []) if ((x as THREE.MeshStandardMaterial).isMeshStandardMaterial && !x.userData.premium && !(x as THREE.MeshStandardMaterial).transparent) premium(x as THREE.MeshStandardMaterial, { grad: 0.16, rim: 0.3 }); });
    return r; }, []);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.4, luminanceThreshold: 0.9, luminanceSmoothing: 0.3, mipmapBlur: true, radius: 0.72, levels: 8 });
    const mip = bloom.mipmapBlurPass, setSize = mip.setSize.bind(mip);
    mip.setSize = (ww: number, h: number) => setSize(Math.round((1920 * ww) / Math.max(h, 1)), 1920);
    return { bloom, tone: new ToneMappingEffect({ mode: ToneMappingMode.AGX }), sat: new HueSaturationEffect({ saturation: 0.46 }), bc: new BrightnessContrastEffect({ contrast: 0.14, brightness: 0.02 }),
      smaa: new SMAAEffect({ preset: SMAAPreset.ULTRA }), vig: new VignetteEffect({ offset: 0.3, darkness: 0.38 }) };
  }, []);
  const chain = useMemo(() => (
    <EffectComposer multisampling={0}>
      <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.sat} dispose={null} />
      <primitive object={fx.bc} dispose={null} /><primitive object={fx.smaa} dispose={null} /><primitive object={fx.vig} dispose={null} />
    </EffectComposer>), [fx]);
  const envs = useMemo(() => ({ day: placeEnv(gl, "day"), night: placeEnv(gl, "night") }), [gl]);
  useEffect(() => { gl.shadowMap.type = THREE.PCFSoftShadowMap; }, [gl]);
  const i = shotAt(f), u = uOf(i, f), t = f / FPS, g = gradeOf(i), ef = fxOf(i, u, t);
  scene.background = new THREE.Color(g.bg); scene.environment = g.night ? envs.night : envs.day; scene.environmentIntensity = g.env;
  scene.fog = g.fogD > 0 ? new THREE.FogExp2(g.fog, g.fogD) : null;
  setRim(g.night ? "#9ab8ff" : g.sky === "dusk" ? "#ffb070" : "#fff0d0", g.night ? 0.5 : 0.32);
  fx.sat.saturation = g.sat; fx.bc.contrast = g.con; fx.bc.brightness = g.bri; fx.bloom.intensity = g.bloom;
  const cam = camera as THREE.PerspectiveCamera;
  const s = applyShot(w, i, u, t);
  const c = s.cam(w, u, t);
  cam.position.copy(c.P); cam.up.set(0, 1, 0); cam.lookAt(c.T);
  const sh = ef.shake ?? 0; if (sh > 0) { cam.position.add(new THREE.Vector3((hash(f, 1) - 0.5) * 0.25 * sh, (hash(f, 2) - 0.5) * 0.25 * sh, 0)); cam.rotateZ((hash(f, 3) - 0.5) * 0.02 * sh); }
  cam.fov = c.fov; cam.near = c.fov < 12 ? 2 : 0.3; cam.far = 4500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  const dbg = (getInputProps() as { dbg?: number[] }).dbg; if (dbg) { cam.position.set(dbg[0], dbg[1], dbg[2]); cam.lookAt(dbg[3], dbg[4], dbg[5]); cam.updateMatrixWorld(true); }
  useEffect(() => {
    const h = delayRender(`frame ${f}`); let done = false;
    const finish = () => { if (!done) { done = true; continueRender(h); } };
    const unsub = addAfterEffect(() => { unsub(); finish(); return true; });
    invalidate();
    return () => { unsub(); finish(); };
  }, [f, invalidate]);
  return (<><primitive object={root} dispose={null} />{chain}</>);
};

const fmt = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ");
const Counter: React.FC = () => {
  const f = useCurrentFrame(), c = counterAt(f); if (!c) return null;
  return (<div style={{ position: "absolute", top: 230, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: c.op, transform: `scale(${0.9 + 0.1 * c.op})` }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 124, color: c.gold ? "#ffd458" : "#fff", letterSpacing: 2, WebkitTextStroke: "3px rgba(60,30,0,0.55)", textShadow: "0 7px 0 rgba(0,0,0,0.5), 0 0 34px rgba(0,0,0,0.45)" }}>{fmt(c.n)}</div>
    <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, color: "#fff4d8", letterSpacing: 5, marginTop: -8, textShadow: "0 4px 0 rgba(0,0,0,0.55)" }}>{c.gold ? "HABITANTS" : "HABITANT"}</div>
    {c.gold ? <div style={{ marginTop: 14, padding: "8px 26px", borderRadius: 40, background: "rgba(20,12,4,0.55)", border: "3px solid #ffd458", fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#ffd458", letterSpacing: 3 }}>{c.label}</div> : null}
  </div>);
};
const Timer: React.FC = () => {
  const f = useCurrentFrame(), c = timerAt(f); if (!c) return null; const s = Math.max(0, Math.floor(c.left)), p = (n: number) => String(n).padStart(2, "0");
  return (<div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", opacity: c.op, transform: `scale(${0.85 + 0.15 * c.op})` }}>
    <div style={{ display: "inline-block", padding: "14px 40px", borderRadius: 26, background: "rgba(30,0,0,0.6)", border: "4px solid #ff3a3a", fontFamily: "Montserrat", fontWeight: 900, fontSize: 120, color: "#ff4a4a", letterSpacing: 4, textShadow: "0 0 24px rgba(255,40,40,0.7)" }}>
      {p(Math.floor(s / 3600))}:{p(Math.floor(s / 60) % 60)}:{p(s % 60)}</div></div>);
};
/** bulle de commentaire (icône + trois points qui s'animent) */
const Bubble: React.FC = () => {
  const f = useCurrentFrame(), b = bubbleAt(f); if (!b) return null; const k = b.k, pop = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.15 : 1;
  return (<div style={{ position: "absolute", top: 260, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(1, k * 2) }}>
    <svg width={300} height={250} viewBox="0 0 300 250" style={{ transform: `scale(${pop * Math.min(1, 0.4 + k)})` }}>
      <path d="M40 20 H260 Q285 20 285 45 V160 Q285 185 260 185 H130 L80 232 L92 185 H40 Q15 185 15 160 V45 Q15 20 40 20 Z" fill="#ffffff" stroke="#2a1a0a" strokeWidth={8} />
      {[0, 1, 2].map((j) => <circle key={j} cx={100 + j * 50} cy={102 - Math.max(0, Math.sin(b.t * 9 - j * 0.9)) * 14} r={17} fill="#ff3a5a" />)}
    </svg></div>);
};
const Speed: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  if (k < 0.03) return null; const n = Math.round(18 + 22 * k), lines = [];
  for (let j = 0; j < n; j++) { const a = hash(f * 31 + j, 7) * Math.PI * 2, r0 = 0.62 + hash(f * 31 + j, 8) * 0.25, len = (0.12 + hash(f * 31 + j, 9) * 0.2) * (0.6 + k);
    const cx = 540, cy = 960, R = 1150; lines.push(<line key={j} x1={cx + Math.cos(a) * R * r0} y1={cy + Math.sin(a) * R * r0} x2={cx + Math.cos(a) * R * (r0 + len)} y2={cy + Math.sin(a) * R * (r0 + len)}
      stroke="#ffffff" strokeOpacity={0.5 + 0.35 * k} strokeWidth={3 + hash(f * 31 + j, 10) * 6} strokeLinecap="round" />); }
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{lines}</svg>;
};
const Bino: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><mask id="bm"><rect width={1080} height={1920} fill="white" /><circle cx={330} cy={960} r={420} fill="black" /><circle cx={750} cy={960} r={420} fill="black" /></mask></defs>
    <rect width={1080} height={1920} fill="#050505" mask="url(#bm)" />
  </svg>);
const Overlay: React.FC = () => { const f = useCurrentFrame(); const i = shotAt(f), e = fxOf(i, uOf(i, f), f / FPS);
  return (<>{e.bino ? <Bino /> : null}<Speed k={e.speed ?? 0} f={f} /></>); };

export const Chateau0: React.FC = () => (
  <AbsoluteFill style={{ background: "#05060a" }}>
    <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("fonts/montserrat-latin-900-normal.woff2")})}@font-face{font-family:Montserrat;font-weight:800;src:url(${staticFile("fonts/montserrat-latin-800-normal.woff2")})}`}</style>
    <ThreeCanvas width={CHW} height={CHH} frameloop="demand" shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.3, far: 4500 }}>
      <Inner />
    </ThreeCanvas>
    <Overlay /><Counter /><Timer /><Bubble />
  </AbsoluteFill>
);
