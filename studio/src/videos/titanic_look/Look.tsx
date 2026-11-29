// Essai de style « 24 heures avant » (Titanic) : une image fixe par style, prop { style: "A" | "B" | "C" }.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, addAfterEffect } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, HueSaturationEffect, BrightnessContrastEffect, TiltShiftEffect, KernelSize, Effect, GodRaysEffect, SMAAEffect } from "postprocessing";
import { build, CAM, Style } from "./scene";
import { deckShot, stairShot } from "./scenes2";
export type Scene = "ext" | "deck" | "stair";
import { premium, placeEnv } from "../chateau0/premium";

export const TLW = 1080, TLH = 1920;

/** gravure : papier sépia, hachures croisées selon la luminance, contours à l'encre, une seule couleur d'accent (lumières chaudes) */
const ENGRAVE = /* glsl */ `
uniform float uGain;
float lu(vec3 c) { return dot(min(c, vec3(1.0)), vec3(0.299, 0.587, 0.114)); }
float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hatch(vec2 p, float a, float sp, float w) { vec2 d = vec2(cos(a), sin(a)); float t = dot(p, d) / sp; t += 0.08 * sin(dot(p, vec2(-d.y, d.x)) * 0.05);
  return smoothstep(w + 0.12, w - 0.12, abs(fract(t) - 0.5) * 2.0); }
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = inputColor.rgb; float L = pow(clamp(lu(c) * uGain, 0.0, 1.0), 0.75);
  vec2 p = uv * resolution * (1920.0 / resolution.y);
  vec2 tx = texelSize * 1.5;
  float gx = lu(texture2D(inputBuffer, uv + vec2(tx.x, 0.0)).rgb) - lu(texture2D(inputBuffer, uv - vec2(tx.x, 0.0)).rgb);
  float gy = lu(texture2D(inputBuffer, uv + vec2(0.0, tx.y)).rgb) - lu(texture2D(inputBuffer, uv - vec2(0.0, tx.y)).rgb);
  float e = smoothstep(0.035, 0.12, length(vec2(gx, gy)) * uGain);
  float ink = 0.0;
  ink = max(ink, hatch(p, 0.785, 7.0, 0.30) * smoothstep(0.78, 0.62, L));
  ink = max(ink, hatch(p, -0.785, 7.0, 0.30) * smoothstep(0.55, 0.40, L));
  ink = max(ink, hatch(p, 0.0, 5.0, 0.34) * smoothstep(0.34, 0.20, L));
  ink = max(ink, hatch(p, 1.571, 4.0, 0.45) * smoothstep(0.16, 0.06, L));
  float n = hsh(floor(p * 0.5)) * 0.06 + hsh(floor(p / 9.0)) * 0.05;
  vec3 paper = vec3(0.93, 0.87, 0.74) - n, inkc = vec3(0.17, 0.12, 0.09);
  vec3 col = mix(paper, inkc, max(ink * 0.92, e * 0.85));
  float warm = smoothstep(0.08, 0.35, c.r - c.b) * smoothstep(0.25, 0.7, lu(c));
  vec3 acc = mix(vec3(0.86, 0.32, 0.12), vec3(1.0, 0.86, 0.55), smoothstep(0.75, 1.0, lu(c)));
  col = mix(col, acc, warm);
  float flare = smoothstep(0.92, 1.0, lu(c)) * (1.0 - warm); col = mix(col, vec3(0.98, 0.95, 0.88), flare);
  outputColor = vec4(col, 1.0);
}`;
class Engrave extends Effect { constructor() { super("Engrave", ENGRAVE, { uniforms: new Map([["uGain", new THREE.Uniform(2.1)]]) }); } }

const Inner: React.FC<{ st: Style; sc: Scene }> = ({ st, sc }) => {
  const f = useCurrentFrame();
  const { camera, scene, invalidate, gl } = useThree();
  const w = useMemo(() => { const r: { root: THREE.Group; flare?: THREE.Mesh; cam: { P: readonly number[]; T: readonly number[]; fov: number }; tilt: { offset: number; area: number } } = sc === "ext" ? { ...build(st), cam: CAM[st], tilt: { offset: 0.04, area: 0.42 } } : sc === "deck" ? deckShot(st) : stairShot(st);
    if (st !== "B") r.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined; for (const x of Array.isArray(m) ? m : m ? [m] : []) if ((x as THREE.MeshStandardMaterial).isMeshStandardMaterial && !(x as THREE.MeshStandardMaterial).transparent) premium(x as THREE.MeshStandardMaterial, { grad: st === "A" ? 0.22 : 0.14, rim: st === "A" ? 0.5 : 0.35 }); });
    return r; }, [st, sc]);
  const cam = camera as THREE.PerspectiveCamera;
  const fx = useMemo(() => {
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.AGX });
    if (st === "B") return [new BloomEffect({ intensity: 0.25, luminanceThreshold: 0.95, mipmapBlur: true }), tone, new Engrave()];
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: st === "A" ? 0.75 : 0.6, luminanceThreshold: 0.85, luminanceSmoothing: 0.3, mipmapBlur: true, radius: 0.75, levels: 8 });
    const sat = new HueSaturationEffect({ saturation: st === "A" ? 0.36 : 0.32 }), bc = new BrightnessContrastEffect({ contrast: st === "A" ? 0.12 : 0.2, brightness: st === "A" ? 0.04 : 0 });
    const vig = new VignetteEffect({ offset: 0.3, darkness: st === "A" ? 0.35 : 0.5 });
    if (st === "A") return [bloom, tone, sat, bc, new SMAAEffect(), new TiltShiftEffect({ offset: w.tilt.offset, focusArea: w.tilt.area, feather: 0.25, kernelSize: KernelSize.MEDIUM, resolutionScale: 0.6 }), vig];
    if (!w.flare) return [bloom, tone, sat, bc, new SMAAEffect(), vig];
    const rays = new GodRaysEffect(cam, w.flare, { density: 0.9, decay: 0.93, weight: 0.5, exposure: 0.55, samples: 60, clampMax: 1, blur: true });
    return [rays, bloom, tone, sat, bc, new SMAAEffect(), vig];
  }, [st, w, cam]);
  const chain = useMemo(() => (<EffectComposer multisampling={0}>{fx.map((e, k) => <primitive key={k} object={e} dispose={null} />)}</EffectComposer>), [fx]);
  const env = useMemo(() => placeEnv(gl, "night"), [gl]);
  const c = w.cam;
  scene.background = new THREE.Color("#04071a"); scene.environment = env; scene.environmentIntensity = st === "B" ? 0.9 : 0.6;
  scene.fog = sc === "stair" ? null : new THREE.FogExp2(st === "C" ? "#14244a" : st === "B" ? "#8a92a4" : "#16264c", (st === "C" ? 0.0011 : 0.0007) * (sc === "deck" ? 4 : 1));
  cam.position.set(c.P[0], c.P[1], c.P[2]); cam.lookAt(c.T[0], c.T[1], c.T[2]); cam.fov = c.fov; cam.near = sc === "ext" ? 1 : 0.1; cam.far = 6000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  useEffect(() => {
    const h = delayRender(`frame ${f}`); let done = false;
    const finish = () => { if (!done) { done = true; continueRender(h); } };
    const unsub = addAfterEffect(() => { unsub(); finish(); return true; });
    invalidate(); return () => { unsub(); finish(); };
  }, [f, invalidate]);
  return (<><primitive object={w.root} dispose={null} />{chain}</>);
};

export const TitanicLook: React.FC<{ style: Style; scene?: Scene }> = ({ style, scene = "ext" }) => (
  <AbsoluteFill style={{ background: "#04071a" }}>
    <ThreeCanvas width={TLW} height={TLH} frameloop="demand" shadows gl={{ antialias: false, stencil: false }} camera={{ fov: 42, near: 1, far: 6000 }}>
      <Inner st={style} sc={scene} />
    </ThreeCanvas>
  </AbsoluteFill>
);
