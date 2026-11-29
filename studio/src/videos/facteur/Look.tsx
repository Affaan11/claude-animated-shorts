// « Le Facteur » : planches de validation (monde + personnages). Une image = une vue (index = numéro d'image).
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, addAfterEffect } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, HueSaturationEffect, BrightnessContrastEffect, SMAAEffect, SMAAPreset } from "postprocessing";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Village, V, truck, groundH, basketball } from "./village";
import { Actor, FAC, Expr, Pose } from "./chars";

export const LOOK_FRAMES = 24;
type View = { sunDir?: THREE.Vector3; P: THREE.Vector3; T: THREE.Vector3; fov: number; focus: [THREE.Vector3, number]; who?: [string, number, number, number, Pose?][]; truck?: [number, number, number]; balls?: number[] };
const H = (x: number, z: number) => groundH(x, z);
const EXPR: Expr[] = ["neutral", "suspicious", "shock", "happy", "sick", "laugh"];
const heroAt = V(-1.2, 0, -5.2);
const VIEWS: View[] = [
  // 0 : plan d'ensemble, très haut, bord du village → rue centrale, montagnes derrière
  { P: V(-150, 70, 95), T: V(-10, 0, -10), fov: 46, focus: [V(-40, 0, 0), 140], who: [["blondP", -20, 5, 0, { walk: 1 }], ["mere", 6, -5, 0, { walk: 1 }]] },
  // 1 : fin de la descente : au-dessus de la rue centrale
  { P: V(-34, 11, 3), T: V(4, 1.5, -4), fov: 44, focus: [V(-6, 0, -2), 45], who: [["blondP", -12, 5, 1.2, { walk: 1 }], ["blondF", -11, 5.3, 1.2, { walk: 1 }], ["vertP", 8, -5.2, -1.4, {}], ["face", 20, 5.4, 0, {}]] },
  // 2 : maison du héros, au niveau de la rue
  { P: V(7, 1.6, 7.5), T: V(-1, 2.6, -10), fov: 44, focus: [V(0, 0, -8), 18], who: [["hero", -1.2, -5.2, 0.35, { expr: "suspicious" }]], truck: [-9, 0, 2.2] },
  // 3 : la rue vers la place et le clocher
  { P: V(40, 2.2, 3), T: V(74, 6, -22), fov: 46, focus: [V(60, 0, -8), 30] },
  // 4 : distribution complète devant la maison
  { P: V(0, 1.6, 5.6), T: V(0, 1.1, -6), fov: 46, focus: [V(0, 0, -5), 12], who: [["pere", -4.6, -5, 0.15, { expr: "neutral" }], ["mere", -3.1, -5, 0.1, { expr: "smile" }], ["hero", -1.8, -4.6, 0.1, { expr: "neutral" }], ["facteur", -0.3, -5, 0, { expr: "smile" }],
    ["bebe", 0.75, -4.4, 0, { expr: "happy" }], ["jum1", 1.6, -4.6, -0.1, { expr: "happy" }], ["jum2", 2.4, -4.6, -0.1, { expr: "happy" }], ["face", 3.3, -4.7, -0.15, { expr: "smile" }], ["mereRobe", 4.5, -5.1, -0.2, { expr: "smile" }]] },
  // 5 : les trois familles-copies
  { P: V(-3.15, 1.4, 1.5), T: V(-3.15, 1.0, -5), fov: 32, focus: [V(-3, 0, -5), 8], who: [["blondP", -3.6, -5, 0.2, { expr: "smile" }], ["blondF", -2.7, -4.8, 0.2, { expr: "smile" }]] },
  // 6 → 11 : expressions du héros (gros plan)
  ...EXPR.map((e) => ({ P: V(heroAt.x + 0.5, 1.3, heroAt.z + 3.3), T: V(heroAt.x, 1.12, heroAt.z), fov: 30, focus: [heroAt, 5] as [THREE.Vector3, number], who: [["hero", heroAt.x, heroAt.z, 0.15, { expr: e }]] as View["who"] })),
  // 12 : le facteur et son camion
  { P: V(1.5, 1.6, 9.5), T: V(-7, 1.5, 2.5), fov: 38, focus: [V(-7, 0, 3), 10], who: [["facteur", -5.4, 4.6, 0.9, { expr: "smile", wave: "R" }]], truck: [-9.5, 0, 2.2] },
  // 13 : le père en contre-plongée
  { P: V(-0.9, 0.5, -2.0), T: V(-1, 2.1, -5.2), fov: 50, focus: [V(-1, 0, -5), 6], who: [["pere", -1, -5.2, 0.25, { expr: "neutral" }]] },
  // 14 : le père et le fils côte à côte
  { P: V(-1.25, 1.5, 1.0), T: V(-1.25, 1.1, -5.2), fov: 34, focus: [V(-1, 0, -5), 6], who: [["pere", -1.9, -5.3, 0.2, { expr: "neutral" }], ["hero", -0.6, -5.0, -0.1, { expr: "worried", headYaw: 0.4 }]] },
  // 15 : la mère (cardigan / plus belle robe)
  { P: V(-0.5, 1.5, 1.0), T: V(-0.5, 1.1, -5.2), fov: 34, focus: [V(-0.5, 0, -5), 6], who: [["mere", -1.3, -5.2, 0.2, { expr: "smile" }], ["mereRobe", 0.3, -5.2, -0.2, { expr: "smug" }]] },
  // 16 : jumeaux au trampoline
  { P: V(9, 2.2, -3), T: V(12, 1.8, -9), fov: 44, focus: [V(12, 0, -9), 8], who: [["jum1", 11.4, -9, 0.4, { expr: "happy", cheer: true }], ["jum2", 12.7, -9.2, -0.4, { expr: "laugh", cheer: true }]] },
  // 17 : le bébé
  { P: V(-1.1, 0.75, -2.6), T: V(-1.1, 0.55, -5.2), fov: 30, focus: [V(-1, 0, -5), 5], who: [["bebe", -1.1, -5.2, 0.2, { expr: "neutral" }]] },
  // 18, 19 : les basketteurs, les « verts »
  { sunDir: V(0.5, 0.62, -0.6), P: V(-10, 1.5, 0.8), T: V(-10, 1.9, 9), fov: 44, focus: [V(-10, 0, 8), 8], who: [["ballP", -10.6, 8.2, Math.PI, { expr: "focus", dribble: 0.25 }], ["ballF", -9.4, 8.0, Math.PI, { expr: "focus", dribble: 0.25 }]], balls: [0.25, 0.25] },
  { P: V(2.95, 1.4, 1.5), T: V(2.95, 1.0, -5), fov: 32, focus: [V(3, 0, -5), 8], who: [["vertP", 2.5, -5, -0.2, { expr: "laugh" }], ["vertF", 3.4, -4.8, -0.2, { expr: "laugh" }]] },
];

const build = () => {
  const root = new THREE.Group(), vil = new Village(); root.add(vil.root);
  const actors: Record<string, Actor> = {}; let seed = 1;
  for (const k of Object.keys(FAC)) { const a = new Actor(FAC[k], 0.36, seed++); a.root.visible = false; root.add(a.root); actors[k] = a; }
  const tr = truck(); tr.visible = false; root.add(tr);
  const balls = [basketball(), basketball()]; for (const b of balls) { b.visible = false; root.add(b); }
  return { root, vil, actors, tr, balls };
};

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, invalidate, gl } = useThree();
  const w = useMemo(build, []);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.35, luminanceThreshold: 0.95, luminanceSmoothing: 0.3, mipmapBlur: true, radius: 0.7, levels: 8 });
    return { bloom, tone: new ToneMappingEffect({ mode: ToneMappingMode.AGX }), sat: new HueSaturationEffect({ saturation: 0.46 }), bc: new BrightnessContrastEffect({ contrast: 0.14, brightness: 0.03 }),
      smaa: new SMAAEffect({ preset: SMAAPreset.ULTRA }), vig: new VignetteEffect({ offset: 0.3, darkness: 0.35 }) };
  }, []);
  const chain = useMemo(() => (
    <EffectComposer multisampling={0}>
      <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.sat} dispose={null} />
      <primitive object={fx.bc} dispose={null} /><primitive object={fx.smaa} dispose={null} /><primitive object={fx.vig} dispose={null} />
    </EffectComposer>), [fx]);
  const env = useMemo(() => { const pm = new THREE.PMREMGenerator(gl); const e = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); return e; }, [gl]);
  useEffect(() => { gl.shadowMap.type = THREE.PCFSoftShadowMap; }, [gl]);
  const v = VIEWS[Math.min(f, VIEWS.length - 1)];
  scene.background = new THREE.Color("#5aa4ee"); scene.environment = env; scene.environmentIntensity = 0.16; scene.fog = new THREE.FogExp2("#cfe6f8", 0.0006);
  w.vil.focus(v.focus[0], v.focus[1], v.sunDir);
  for (const a of Object.values(w.actors)) a.root.visible = false;
  for (const [k, x, z, yaw, pose] of v.who ?? []) { const a = w.actors[k]; a.root.visible = true; a.root.position.set(x, H(x, z) + (k === "jum1" || k === "jum2" ? 1.0 : 0.21), z); a.pose(0.4, { yaw, ...(pose ?? {}) }); }
  w.balls.forEach((b, i) => { const k = v.balls?.[i]; b.visible = k !== undefined; if (k === undefined) return; const who = v.who!.filter(([n]) => n.startsWith("ball"))[i], a = w.actors[who[0]], hd = a.handL();
    const gy = H(hd.x, hd.z) + 0.2 + 0.12; b.position.set(hd.x, hd.y - 0.14 + (gy - (hd.y - 0.14)) * k, hd.z); b.rotation.x = k * 3; });
  w.tr.visible = !!v.truck; if (v.truck) { w.tr.position.set(v.truck[0], 0, v.truck[2]); w.tr.rotation.y = 0; }
  const cam = camera as THREE.PerspectiveCamera;
  const dbg = (getInputProps() as { dbg?: number[] }).dbg;
  cam.position.copy(v.P); cam.lookAt(v.T); if (dbg) { cam.position.set(dbg[0], dbg[1], dbg[2]); cam.lookAt(dbg[3], dbg[4], dbg[5]); }
  cam.fov = v.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  useEffect(() => { const h = delayRender(`frame ${f}`); let done = false; const finish = () => { if (!done) { done = true; continueRender(h); } };
    const unsub = addAfterEffect(() => { unsub(); finish(); return true; }); invalidate(); return () => { unsub(); finish(); }; }, [f, invalidate]);
  return (<><primitive object={w.root} dispose={null} />{chain}</>);
};

export const Look: React.FC = () => (
  <AbsoluteFill style={{ background: "#0a0c10" }}>
    <ThreeCanvas width={1080} height={1920} frameloop="demand" shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.05, far: 1500 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
