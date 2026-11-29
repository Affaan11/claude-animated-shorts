// « Les Claps » : planches de validation (ville jour / nuit, garçon en tenue de jour et en pyjama, chambre, escalier, porte, cuisine, seconds rôles).
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, addAfterEffect } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, HueSaturationEffect, BrightnessContrastEffect, SMAAEffect, SMAAPreset, DepthOfFieldEffect, LUT3DEffect } from "postprocessing";
import { premium, setRim, gradeLUT, placeEnv } from "./premium";
import { Village, V, groundH, banSign, clapDetector, bench, hydrant } from "./town";
import { Actor, CLA, Expr, Pose } from "./chars";
import { Bedroom, Stairwell, Kitchen } from "./interior";

type Who = [string, number, number, number, Pose?, number?];   // nom, x, z, cap, pose, y (sinon sol)
type View = { dof?: number; F?: THREE.Vector3; P: THREE.Vector3; T: THREE.Vector3; fov: number; focus?: [THREE.Vector3, number]; night?: boolean; inside?: boolean; who?: Who[]; lying?: boolean; lamp?: number; door?: number; torch?: boolean };
const H = (x: number, z: number) => groundH(x, z) + 0.21;
const BR = V(0, -60, 0), SW = V(40, -60, 0), KI = V(80, -60, 0);   // pièces sous le terrain (fermées)
const EX: Expr[] = ["neutral", "worried", "suspicious", "shock", "scared", "focus"];
const bedHead = () => V(BR.x - 2.3 + 0.75, 0, BR.z - 2.2 + 1.15);
const VIEWS: View[] = [
  // 0 : ouverture, vue aérienne basse sur la ville (beaucoup d'arbres, rues parallèles)
  { P: V(-70, 26, 60), T: V(-6, 1, -4), fov: 46, focus: [V(-20, 0, 0), 70], who: [["v1", -12, 5.4, 1.6, { walk: 1 }], ["v2", 6, -5.6, -1.6, { walk: 1 }], ["v8", -26, 5.2, 1.6, { walk: 1 }]] },
  // 1 : fin du travelling : le garçon marche sur le trottoir, le panneau d'interdiction au bord de la route
  { P: V(-4.4, 1.35, 2.6), T: V(-0.6, 1.2, 5.0), F: V(-1.0, 1.2, 5.4), fov: 42, focus: [V(-1, 0, 5), 14], who: [["hero", -1.0, 5.4, -1.75, { walk: 1, expr: "neutral" }], ["v3", 8, 5.6, -1.6, { walk: 1 }], ["v5", 14, -5.4, 1.6, { walk: 1 }]] },
  // 2 : garçon en tenue de jour (en pied, 3/4)
  { P: V(1.8, 1.0, 9.2), T: V(1.0, 0.8, 5.6), fov: 34, focus: [V(1, 0, 5.5), 8], who: [["hero", 1.0, 5.6, 0.45, { expr: "smile" }]] },
  // 3 : pyjama étoilé, en pied (face + 3/4)
  { inside: true, P: V(SW.x + 3.2, SW.y + 1.0, SW.z + 1.4), T: V(SW.x + 3.2, SW.y + 0.75, SW.z - 1.0), fov: 40, who: [["heroPJ", SW.x + 2.75, SW.z - 0.6, 0.2, { expr: "neutral" }, SW.y], ["heroPJ2", SW.x + 3.65, SW.z - 0.6, -0.7, { expr: "worried" }, SW.y]] },
  // 4 → 9 : expressions (pyjama)
  ...EX.map((e): View => ({ inside: true, P: V(SW.x + 3.3, SW.y + 1.25, SW.z + 1.9), T: V(SW.x + 3.2, SW.y + 1.0, SW.z - 0.6), fov: 32, who: [["heroPJ", SW.x + 3.2, SW.z - 0.6, 0.12, { expr: e }, SW.y]] })),
  // 10 : chambre, garçon allongé les yeux ouverts (lune par la fenêtre)
  { inside: true, lying: true, P: V(BR.x + 1.2, BR.y + 2.0, BR.z + 1.9), T: V(BR.x - 1.4, BR.y + 0.6, BR.z - 1.0), fov: 46, lamp: 0 },
  // 11 : table de chevet, lampe allumée (réveil, livres, lampe torche, verre d'eau)
  { inside: true, lying: true, P: V(BR.x - 0.1, BR.y + 1.15, BR.z - 0.9), T: V(BR.x - 0.75, BR.y + 0.62, BR.z - 1.85), fov: 40, lamp: 1 },
  // 12 : rue de nuit, le garçon en pyjama avec sa torche, détecteur de claps sur le lampadaire
  { night: true, torch: true, P: V(9.2, 1.3, 1.2), T: V(11.6, 2.0, 5.6), fov: 50, focus: [V(12, 0, 5), 14], who: [["heroPJ", 10.6, 4.4, 2.6, { expr: "suspicious" }]] },
  // 13 : nuit américaine, plan large de la rue
  { night: true, P: V(-22, 5, 3), T: V(10, 2, -2), fov: 46, focus: [V(0, 0, 0), 40], who: [["heroPJ", -6, 4.8, 1.5, { walk: 1, expr: "worried" }]] },
  // 14 : vue du haut de l'escalier vers le garçon en bas
  { inside: true, P: V(SW.x - 2.0, SW.y + 4.7, SW.z - 0.7), T: V(SW.x + 3.2, SW.y + 0.6, SW.z - 0.3), fov: 46, who: [["heroPJ", SW.x + 3.4, SW.z - 0.4, -1.9, { expr: "scared", headPitch: -0.35 }, SW.y]] },
  // 15 : sur le palier, devant la porte des parents (en pied)
  { inside: true, P: V(SW.x - 1.4, SW.y + 3.9, SW.z + 0.9), T: V(SW.x - 4.2, SW.y + 3.6, SW.z + 0.1), fov: 46, who: [["heroPJ", SW.x - 3.7, SW.z + 0.25, -1.75, { expr: "scared" }, SW.y + 2.8]] },
  // 16 : cuisine, le père et la mère font la vaisselle (3/4)
  { inside: true, P: V(KI.x + 1.9, KI.y + 1.55, KI.z + 0.6), T: V(KI.x - 0.1, KI.y + 1.05, KI.z - 1.6), fov: 44, who: [["papa", KI.x + 0.45, KI.z - 1.15, 2.7, { expr: "smile", reach: 0.6 }, KI.y], ["maman", KI.x - 0.35, KI.z - 1.15, 3.5, { expr: "smile", reach: 0.6 }, KI.y]] },
  // 17 : les parents, de face
  { P: V(-0.6, 1.6, 2.4), T: V(-0.6, 1.25, -5.4), fov: 38, focus: [V(0, 0, -5), 10], who: [["papa", -1.2, -5.4, 0.1, { expr: "smile" }], ["maman", 0.1, -5.4, -0.1, { expr: "smile" }]] },
  // 18 : l'homme au chapeau (souvenir) et la petite fille
  { P: V(4.2, 1.4, 1.6), T: V(4.6, 1.0, -5.5), fov: 38, focus: [V(4.5, 0, -5), 10], who: [["chapeau", 4.0, -5.6, 0.15, { expr: "happy", armsUp: 0.5 }], ["fille", 5.3, -5.2, -0.3, { expr: "shock" }]] },
  // 19 : la maison du garçon (beige, toit bleu foncé), au niveau de la rue
  { P: V(8, 1.6, 7), T: V(-1, 3, -12), fov: 46, focus: [V(0, 0, -10), 20], who: [["v6", 10, 5.4, -1.6, { walk: 1 }]] },
];
export const LOOK_FRAMES = VIEWS.length;

const build = () => {
  const root = new THREE.Group(), vil = new Village(); root.add(vil.root);
  const actors: Record<string, Actor> = {}; let seed = 1;
  for (const k of [...Object.keys(CLA), "heroPJ2"]) { const a = new Actor(CLA[k === "heroPJ2" ? "heroPJ" : k], 0.36, seed++); a.root.visible = false; root.add(a.root); actors[k] = a; }
  actors.heroPJ.addTorch();
  // mobilier de rue des Claps : panneau d'interdiction, détecteur sur le lampadaire, banc, borne
  banSign(vil.root, 0.1, 4.55, -2.3); const lamp = [...vil.lamps].sort((a, b) => a.position.distanceTo(V(12, 0, 6)) - b.position.distanceTo(V(12, 0, 6)))[0]; clapDetector(lamp, Math.PI);
  bench(vil.root, -8, 6.5, Math.PI); hydrant(vil.root, 5.5, 4.6);
  const bed = new Bedroom(root, BR), sw = new Stairwell(root, SW), ki = new Kitchen(root, KI);
  // décor : léger dégradé ciel → sol et liseré discret sur toutes les matières (les personnages ont déjà leurs réglages)
  root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined; for (const x of Array.isArray(m) ? m : m ? [m] : []) if ((x as THREE.MeshStandardMaterial).isMeshStandardMaterial && !x.onBeforeCompile.toString().includes("sh")) premium(x as THREE.MeshStandardMaterial, { grad: 0.14, rim: 0.22 }); });
  // contre-jour (rim light) : placé derrière le sujet par rapport à la caméra, détoure cheveux et épaules
  const rimL = new THREE.DirectionalLight("#fff1d8", 0); root.add(rimL); root.add(rimL.target);
  // lumière de modelé des personnages (côté caméra, en hauteur) : motivée par la lampe, le lampadaire ou la fenêtre
  const keyL = new THREE.DirectionalLight("#ffd8a8", 0); root.add(keyL); root.add(keyL.target);
  // la nuit : tache de lumière chaude localisée sur le personnage (motivée par le lampadaire), sans réchauffer toute la rue
  const keyS = new THREE.SpotLight("#ffc888", 0, 9, 0.42, 0.95, 1); root.add(keyS); root.add(keyS.target);
  return { root, vil, actors, bed, sw, ki, rimL, keyL, keyS };
};

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, invalidate, gl } = useThree();
  const w = useMemo(build, []);
  const fx = useMemo(() => ({ bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 0.9, luminanceSmoothing: 0.3, mipmapBlur: true, radius: 0.7, levels: 8 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.AGX }), lut: new LUT3DEffect(gradeLUT("day")), luts: { day: gradeLUT("day"), night: gradeLUT("night"), warm: gradeLUT("warm") }, sat: new HueSaturationEffect({ saturation: 0.46 }), bc: new BrightnessContrastEffect({ contrast: 0.2, brightness: 0.02 }),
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
  const v = VIEWS[Math.min(f, VIEWS.length - 1)], night = !!v.night;
  w.vil.night(night); w.vil.root.visible = !v.inside;
  scene.background = new THREE.Color(night ? "#1a2c6a" : "#5aa4ee"); const place = v.inside ? (Math.abs(v.P.x - KI.x) < 10 ? "kitchen" : "room") : night ? "night" : "day";
  scene.environment = envs[place]; scene.environmentIntensity = { day: 0.3, night: 0.45, room: 0.4, kitchen: 0.32 }[place];
  fx.lut.lut = place === "day" ? fx.luts.day : place === "night" ? fx.luts.night : place === "kitchen" ? fx.luts.day : fx.luts.warm;
  const warmIn = place === "kitchen" || (v.lamp ?? 0) > 0; setRim(place === "day" ? "#fff0d0" : place === "night" ? "#9cc0ff" : warmIn ? "#ffd8a8" : "#a8c0ff", place === "night" ? 0.6 : place === "day" ? 0.35 : 0.4);
  scene.fog = new THREE.FogExp2(night ? "#22346a" : "#cfe6f8", night ? 0.0035 : 0.0006);
  if (v.focus) w.vil.focus(v.focus[0], v.focus[1], night ? V(-0.4, 0.8, 0.5) : V(0.75, 0.32, 0.55)); // jour : soleil plus bas (fin d'après-midi), ombres longues et modelé
  w.vil.lampsNear(v.focus ? v.focus[0] : V(0, 0, 0), 4);
  for (const a of Object.values(w.actors)) a.root.visible = false;
  for (const [k, x, z, yaw, pose, y] of v.who ?? []) { const a = w.actors[k]; a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.position.set(x, y !== undefined ? y + 0.01 : H(x, z), z); a.pose(0.4, { yaw, ...(pose ?? {}) }); }
  // garçon allongé dans son lit : sur le dos, tête sur l'oreiller, couette jusqu'à la poitrine
  w.bed.blanket.position.y = v.lying ? 0.8 : 0.66; w.bed.blanket.scale.y = v.lying ? 3.2 : 1;
  if (v.lying) { const a = w.actors.heroPJ, b = bedHead(); a.root.visible = true; a.pose(0.4, { expr: "worried", noBlink: true }); a.root.rotation.set(-Math.PI / 2, 0, 0); a.root.position.set(BR.x + b.x - BR.x, BR.y + 0.76, b.z + 0.57); }
  w.bed.setLamp(v.lamp ?? 0); if (w.actors.heroPJ.torch) w.actors.heroPJ.torch.visible = !!v.torch;
  // flou de profondeur : net sur le personnage (ou le point visé), très léger en plan large
  const ft = v.F ?? (v.who?.length ? (() => { const [, x, z, , , y] = v.who![0]; return V(x, (y ?? groundH(x, z)) + 1.2, z); })() : v.lying ? V(bedHead().x, BR.y + 0.8, bedHead().z - 0.6) : v.T);
  dof.target = ft; dof.bokehScale = v.dof ?? (v.P.distanceTo(ft) > 20 ? 0.6 : 2.2); dof.cocMaterial.worldFocusRange = Math.max(1.5, v.P.distanceTo(ft) * 0.35);
  { const d = ft.clone().sub(v.P).setY(0).normalize(); w.rimL.target.position.copy(ft); w.rimL.position.copy(ft).addScaledVector(d, 6).add(V(d.z * 1.5, 4, -d.x * 1.5));
    w.rimL.color.set(place === "day" ? "#fff1d8" : place === "night" ? "#a8c4ff" : warmIn ? "#ffd2a0" : "#a8c0ff"); w.rimL.intensity = place === "day" ? 3.2 : place === "night" ? 3.0 : 2.4;
    const sd = V(d.z, 0, -d.x); w.keyL.target.position.copy(ft); w.keyL.position.copy(ft).addScaledVector(d, -2).addScaledVector(sd, -4.5).add(V(0, 3.5, 0));
    w.keyS.target.position.copy(ft); w.keyS.position.copy(ft).addScaledVector(d, -1.5).addScaledVector(sd, 2.2).add(V(0, 2.6, 0)); w.keyS.intensity = place === "night" ? 7 : place === "day" ? 3.5 : 6; w.keyS.color.set(place === "night" ? "#ffc888" : place === "day" ? "#ffe6c0" : "#ffcf98");
    w.keyL.color.set(place === "night" ? "#ffc888" : place === "kitchen" ? "#fff0d8" : warmIn ? "#ffc890" : place === "day" ? "#fff4e0" : "#c8d4ff"); w.keyL.intensity = place === "day" ? 0.5 : place === "night" ? 0 : 0.6; }
  const cam = camera as THREE.PerspectiveCamera;
  const dbg = (getInputProps() as { dbg?: number[] }).dbg;
  cam.position.copy(v.P); cam.lookAt(v.T); if (dbg) { cam.position.set(dbg[0], dbg[1], dbg[2]); cam.lookAt(dbg[3], dbg[4], dbg[5]); }
  cam.fov = v.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  useEffect(() => { const h = delayRender(`frame ${f}`); let done = false; const finish = () => { if (!done) { done = true; continueRender(h); } };
    const unsub = addAfterEffect(() => { unsub(); finish(); return true; }); invalidate(); return () => { unsub(); finish(); }; }, [f, invalidate]);
  return (<><primitive object={w.root} dispose={null} />{chain}</>);
};

export const Look: React.FC = () => (
  <AbsoluteFill style={{ background: "#0a0c10" }}>
    <ThreeCanvas width={1080} height={1920} frameloop="demand" shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.03, far: 1500 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
