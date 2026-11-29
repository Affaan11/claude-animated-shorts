// « Les Claps » — rendu premium façon Toy Story (productions/claps-ep01/look/plan_premium.md) :
// dégradés de lumière sur les matières (ciel → sol), liseré de contre-jour, faux SSS de la peau, étalonnage LUT, cartes d'environnement par lieu.
import * as THREE from "three";
import { LookupTexture } from "postprocessing";

/** couleur et force du liseré (réglées par plan : chaud de jour, bleu la nuit, ambré à la lampe) */
export const RIM = { col: { value: new THREE.Color("#fff0d0") }, k: { value: 0.35 } };
export const setRim = (c: string, k: number) => { RIM.col.value.set(c); RIM.k.value = k; };

type P = { grad?: number; sss?: number; rim?: number };
/** ajoute au shader physique : dégradé selon l'orientation (dessus plus clair, dessous plus sombre), liseré fresnel, faux SSS (bords chauds) */
export const premium = <M extends THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial>(m: M, p: P = {}): M => {
  if (m.userData.premium) return m; m.userData.premium = true;
  const grad = (p.grad ?? 0.2).toFixed(3), sss = (p.sss ?? 0).toFixed(3), rim = (p.rim ?? 1).toFixed(3);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRimCol = RIM.col; sh.uniforms.uRimK = RIM.k;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWN;")
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvWN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWN;\nuniform vec3 uRimCol;\nuniform float uRimK;")
      .replace("#include <color_fragment>", `#include <color_fragment>\n{ float up = clamp(vWN.y * 0.5 + 0.5, 0.0, 1.0); diffuseColor.rgb *= mix(1.0 - ${grad}, 1.0 + ${grad} * 0.55, smoothstep(0.0, 1.0, up)); }`)
      .replace("#include <opaque_fragment>", `{ float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
  outgoingLight += uRimCol * uRimK * ${rim} * fr * (0.35 + 0.65 * clamp(vWN.y * 0.5 + 0.6, 0.0, 1.0));
  outgoingLight += diffuseColor.rgb * vec3(1.0, 0.32, 0.22) * ${sss} * fr * 0.9; }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `prem${grad}_${sss}_${rim}`;
  m.needsUpdate = true; return m;
};

/** étalonnage « dessin animé haut de gamme » : ombres légèrement teal/violettes, hautes lumières chaudes, courbe en S douce */
export const gradeLUT = (mood: "day" | "night" | "warm") => {
  const N = 32, lut = LookupTexture.createNeutral(N), d = lut.image.data as Float32Array;
  const sh = mood === "night" ? [-0.012, 0.004, 0.05] : mood === "warm" ? [0.01, -0.004, 0.03] : [-0.01, 0.012, 0.035];
  const hi = mood === "night" ? [0.02, 0.025, 0.04] : mood === "warm" ? [0.06, 0.025, -0.03] : [0.045, 0.022, -0.02];
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const ws = (1 - l) ** 2.2, wh = l ** 2;
    for (let c = 0; c < 3; c++) { let v = d[i + c] + sh[c] * ws + hi[c] * wh; v = v + (v - v * v) * (v - 0.5) * 0.35; d[i + c] = Math.min(1, Math.max(0, v)); }
  }
  lut.needsUpdate = true; return lut;
};

/** carte d'environnement d'un lieu : dôme en dégradé (ciel / horizon / sol) + panneaux lumineux (fenêtres, lampes) → reflets teintés */
export const placeEnv = (gl: THREE.WebGLRenderer, kind: "day" | "night" | "room" | "kitchen") => {
  const sc = new THREE.Scene();
  const C = { day: ["#5aa4ee", "#d8ecff", "#7aa860"], night: ["#0c1640", "#33508a", "#141a26"], room: ["#1c2a5a", "#6a5a7a", "#3a2a24"], kitchen: ["#f4ead6", "#fff6e6", "#b89a7a"] }[kind];
  const g = new THREE.SphereGeometry(10, 48, 24), col: number[] = [], pa = g.attributes.position, top = new THREE.Color(C[0]), mid = new THREE.Color(C[1]), bot = new THREE.Color(C[2]);
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) / 10, c = y > 0 ? mid.clone().lerp(top, Math.pow(y, 0.6)) : mid.clone().lerp(bot, Math.pow(-y, 0.4)); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (c: string, k: number, w: number, h: number, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
  if (kind === "day") { panel("#fff4dc", 14, 2.2, 2.2, 5, 7, 3); panel("#ffffff", 2, 8, 3, -6, 3, -5); }
  if (kind === "night") { panel("#ffc878", 10, 0.8, 0.8, 4, 3, 5); panel("#ffc878", 8, 0.8, 0.8, -5, 3, 4); panel("#b8d0ff", 5, 1.6, 1.6, -3, 8, -4); panel("#ffd8a0", 3, 1.6, 1.0, 6, 1.5, -5); }
  if (kind === "room") { panel("#ffc890", 12, 0.9, 0.9, -4, 2, -3); panel("#9ab8ff", 4, 3, 2.4, 5, 3, 2); }
  if (kind === "kitchen") { panel("#fff2dc", 9, 4, 1.2, 0, 8, 0); panel("#dff0ff", 5, 3, 2.4, -6, 3, -3); }
  const pm = new THREE.PMREMGenerator(gl), t = pm.fromScene(sc, 0.02).texture; pm.dispose(); return t;
};
