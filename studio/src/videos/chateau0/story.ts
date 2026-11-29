// « Notre Château » — départ à 0 abonné : plans calés sur la voix (words.json, voix_off_v7). Grammaire du Facteur
// (un plan par membre de phrase, caméra toujours en mouvement, expressions vivantes, petits effets) + grands travellings de drone
// sur le château, la vallée et l'armée. Château en 8 paliers (castle2.ts), armée ultra mixte (army2.ts).
import * as THREE from "three";
import WORDS from "./words.json";
import { Actor } from "./chars";
import { V, H, PH, RIDGE, terrainMesh, Nature, Ruins, VILLAGES, CHEF, GUET, SOLD, VIL, dressChef } from "./world";
import { Castle, IN_R, OUT_R, CAT_A, puff, flameT } from "./castle2";
import { Army2, allyGeo, Kind } from "./army2";
import { ctex, hash, signTex } from "./tex";
import { M } from "./kit";

export const FPS = 30;
const W = WORDS as { w: string; s: number; e: number }[];
const LAST = W.filter((w) => /[a-zà-ÿ]/i.test(w.w)).pop()!;
export const TOTAL = Math.round((LAST.e + 0.2) * FPS);   // arrêt net 0,2 s après la dernière syllabe
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/’/g, "'").replace(/[^a-z0-9' ]/g, "").trim();
const WN = W.map((w) => norm(w.w));
const find = (frag: string, from = 0) => { const f = norm(frag).split(/\s+/).filter(Boolean); for (let i = from; i < WN.length; i++) if (f.every((x, k) => WN[i + k] === x)) return i; throw new Error("fragment introuvable : " + frag); };
const TW = (frag: string, from = 0) => W[find(frag, from)].s;
const TE = (frag: string, from = 0) => { const i = find(frag, from), n = norm(frag).split(/\s+/).filter(Boolean).length; return W[i + n - 1].e; };

const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = cl(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const gl = (x: number) => { const t = cl(x); return 0.4 * t + 0.6 * sm(t); };
const ex = (x: number) => { const t = cl(x); return t < 0.5 ? 0.5 * Math.pow(2, 20 * t - 10) : 1 - 0.5 * Math.pow(2, -20 * t + 10); };
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const L = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, u);
type Cam = { P: THREE.Vector3; T: THREE.Vector3; fov: number };
const G = (P0: THREE.Vector3, P1: THREE.Vector3, T0: THREE.Vector3, T1: THREE.Vector3, fov: number, u: number, f1 = fov, e = gl): Cam => { const k = e(u); return { P: L(P0, P1, k), T: L(T0, T1, k), fov: fov + (f1 - fov) * k }; };
/** orbite de drone autour de c : angle, rayon, hauteur et visée interpolés */
const O = (c: THREE.Vector3, a0: number, a1: number, r0: number, r1: number, y0: number, y1: number, ty0: number, ty1: number, u: number, fov = 42, e = gl): Cam => { const k = e(u), a = a0 + (a1 - a0) * k, r = r0 + (r1 - r0) * k;
  return { P: V(c.x + Math.sin(a) * r, c.y + y0 + (y1 - y0) * k, c.z + Math.cos(a) * r), T: V(c.x, c.y + ty0 + (ty1 - ty0) * k, c.z), fov }; };
const g = (x: number, dy: number, z: number) => V(x, H(x, z) + dy, z);
const C0 = V(0, PH, 0);
const lc = (x: number, y: number, z: number) => V(x, PH + y, z);   // repère du château → monde

export type World = { root: THREE.Group; castle: Castle; army: Army2; ruins: Ruins; nature: Nature; actors: Record<string, Actor>; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight;
  sky: THREE.Mesh; skies: Record<string, THREE.Texture>; glow: THREE.Sprite; allies: THREE.Group[]; labels: THREE.Sprite[]; bursts: Burst[]; flyRock: THREE.Mesh; chefCape?: THREE.Mesh; birds: THREE.Group };
export type Grade = { sat: number; con: number; bri: number; bloom: number; bg: string; fog: string; fogD: number; env: number; sky: string; sun: number; sunCol: string; hemi: number; night: boolean };
export type Fx = { speed?: number; bino?: boolean; shake?: number };

/** gerbe d'étincelles dorées (apparition d'un habitant, d'une unité) */
class Burst { pts: THREE.Points; private d: THREE.Vector3[] = [];
  constructor(root: THREE.Group, col = "#ffd870", n = 46) { const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let i = 0; i < n; i++) { const a = hash(i, 1) * 6.283, b = hash(i, 2) * 2 - 0.4; this.d.push(V(Math.cos(a) * (1 - Math.abs(b) * 0.5), b + 0.6, Math.sin(a) * (1 - Math.abs(b) * 0.5))); }
    this.pts = new THREE.Points(gg, new THREE.PointsMaterial({ color: new THREE.Color(col).multiplyScalar(2.2), size: 0.35, map: puff(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.pts.frustumCulled = false; this.pts.visible = false; root.add(this.pts); }
  /** k : 0 → 1 (vie de la gerbe), s : taille */
  set(P: THREE.Vector3, k: number, s = 1.6) { this.pts.visible = k > 0 && k < 1; if (!this.pts.visible) return; const a = this.pts.geometry.attributes.position as THREE.BufferAttribute, r = eo(k) * s;
    this.d.forEach((d, i) => a.setXYZ(i, P.x + d.x * r, P.y + d.y * r - k * k * 0.8, P.z + d.z * r)); a.needsUpdate = true; (this.pts.material as THREE.PointsMaterial).opacity = 1 - k * k; } }

const skyTex = (k: string, stops: [number, string][], stars = false) => ctex("sky2_" + k, 64, 512, (q) => { const gr = q.createLinearGradient(0, 0, 0, 512); for (const [o, c] of stops) gr.addColorStop(o, c); q.fillStyle = gr; q.fillRect(0, 0, 64, 512);
  if (stars) for (let i = 0; i < 140; i++) { q.fillStyle = `rgba(255,255,255,${0.3 + hash(i, 2) * 0.7})`; q.fillRect(hash(i, 3) * 64, hash(i, 4) * 230, 1, 1); } });
export const AZ2 = -380;                     // premier rang de l'armée (au départ)
const MARCH = 1.0;
const marchAt = (t: number) => t * MARCH;
const GUET_ROCK = V(2, 0, -74);
const UNITS: { k: Kind; name: string; x: number; s: number }[] = [
  { k: "knight", name: "CHEVALIER", x: -13, s: 1 }, { k: "archer", name: "ARCHER", x: -8, s: 1 }, { k: "horse", name: "CAVALIER", x: -2.2, s: 1 },
  { k: "sword", name: "ÉPÉISTE", x: 3.6, s: 1 }, { k: "spear", name: "LANCIER", x: 8.4, s: 1 }, { k: "giant", name: "GÉANT", x: 15, s: 0.62 }];

export const buildWorld = () => {
  const root = new THREE.Group();
  const nature = new Nature(), castle = new Castle(), army = new Army2(AZ2, H), ruins = new Ruins();
  castle.root.position.y = PH;
  root.add(terrainMesh(), nature.root, castle.root, army.root, ruins.root);
  const skies = { day: skyTex("day", [[0, "#2f74d0"], [0.32, "#5aa4ee"], [0.47, "#a8d4f6"], [0.52, "#e8f2f8"], [1, "#e8f2f8"]]),
    night: skyTex("night", [[0, "#060a1c"], [0.38, "#14244a"], [0.49, "#3a3a62"], [0.53, "#6a4a5a"], [1, "#1a1a28"]], true),
    dusk: skyTex("dusk", [[0, "#2a3a7a"], [0.33, "#7a5a9a"], [0.46, "#f2905a"], [0.52, "#ffd08a"], [1, "#ffd08a"]]) };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(3800, 32, 16), new THREE.MeshBasicMaterial({ map: skies.day, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; root.add(sky);
  const sun = new THREE.DirectionalLight("#fff0d8", 3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); const sc = sun.shadow.camera; sc.left = sc.bottom = -150; sc.right = sc.top = 150; sc.near = 1; sc.far = 1600;
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.6; sun.shadow.radius = 3; root.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight("#cfe4ff", "#6a8a4a", 0.9); root.add(hemi);
  const gt = ctex("hglow3", 256, 64, (q) => { q.save(); q.scale(1, 0.25); const gr = q.createRadialGradient(128, 256, 0, 128, 256, 128); gr.addColorStop(0, "rgba(255,150,60,0.9)"); gr.addColorStop(1, "rgba(255,90,20,0)"); q.fillStyle = gr; q.fillRect(0, 0, 256, 256); q.restore(); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.scale.set(1100, 150, 1); glow.position.set(0, 26, RIDGE - 60); glow.visible = false; root.add(glow);
  // rocher du guetteur au bord nord de la colline
  const rk = new THREE.Group(); root.add(rk); rk.position.set(GUET_ROCK.x, PH - 0.6, GUET_ROCK.z);
  [[0, 0, 0, 2.6], [2.4, -0.4, 1.0, 1.7], [-2.0, -0.6, 0.8, 1.5], [0.6, -0.8, -2.0, 1.6]].forEach(([x, y, z, s], i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M("#a49a8a", 0.95, undefined, { flatShading: true })); m.position.set(x, y + s * 0.55, z); m.rotation.set(hash(i, 1) * 3, hash(i, 2) * 3, 0); m.scale.y = 0.75; m.castShadow = m.receiveShadow = true; rk.add(m); });
  // personnages
  const mk = (k: string, s: typeof CHEF, seed: number) => { const a = new Actor(s, 0.36, seed); root.add(a.root); a.root.visible = false; return [k, a] as const; };
  const actors = Object.fromEntries([mk("guet", GUET, 3), mk("chef", CHEF, 4), mk("e1", SOLD, 5), mk("e2", SOLD, 6), ...VIL.map((s, i) => mk("v" + (i + 1), s, 10 + i))]) as Record<string, Actor>;
  const chefCape = dressChef(actors.chef);
  // unités alliées (bleu et or) + étiquettes, pour « quel soldat tu veux être »
  const allies: THREE.Group[] = [], labels: THREE.Sprite[] = [];
  UNITS.forEach((u, i) => { const gg = new THREE.Group(); const m = new THREE.Mesh(allyGeo(u.k), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.45 })); m.castShadow = true; gg.add(m);
    gg.position.copy(lc(u.x, 0, -1.5)); gg.scale.setScalar(u.s * 1.3); gg.visible = false; root.add(gg); allies.push(gg);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex("unit" + i, u.name, "#f6c83a", "#2a1a0a", 1024, 220, 130), transparent: true, depthWrite: false })); sp.scale.set(2.9, 0.62, 1); sp.visible = false; root.add(sp); labels.push(sp); });
  const bursts = [0, 1, 2, 3, 4, 5, 6, 7].map(() => new Burst(root));
  const flyRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42), M("#8a8478", 0.9)); flyRock.visible = false; flyRock.castShadow = true; root.add(flyRock);
  // oiseaux au loin (petits « v » qui battent des ailes)
  const birds = new THREE.Group(); root.add(birds); const bg = new THREE.BufferGeometry().setFromPoints([V(-1, 0.3, 0), V(0, 0, 0), V(1, 0.3, 0)]);
  for (let i = 0; i < 14; i++) { const l = new THREE.Line(bg, new THREE.LineBasicMaterial({ color: "#2a2a30" })); l.position.set(-60 + hash(i, 1) * 120, PH + 45 + hash(i, 2) * 25, -40 + hash(i, 3) * 80); l.scale.setScalar(1.2 + hash(i, 4)); birds.add(l); }
  const w: World = { root, castle, army, ruins, nature, actors, sun, hemi, sky, skies, glow, allies, labels, bursts, flyRock, chefCape, birds };
  return { w, root };
};

// ---------------- ambiances (base Facteur : grand soleil, ciel bleu franc, saturation 0,46)
const DAY: Partial<Grade> = { bg: "#5aa4ee", fog: "#d8ecfa", fogD: 0.00042, sat: 0.46, con: 0.14, bri: 0.02, bloom: 0.4, env: 0.22, sky: "day", sun: 3.4, sunCol: "#fff0d8", hemi: 0.95 };
const NIGHT: Partial<Grade> = { bg: "#0a1430", fog: "#1a2850", fogD: 0.0009, sat: 0.4, con: 0.18, bri: 0.02, bloom: 1.0, env: 0.12, sky: "night", sun: 0.9, sunCol: "#9ab8ff", hemi: 0.42, night: true };
const DUSK: Partial<Grade> = { bg: "#3a2a4a", fog: "#f0b080", fogD: 0.0007, sat: 0.46, con: 0.15, bri: 0.0, bloom: 0.8, env: 0.25, sky: "dusk", sun: 2.8, sunCol: "#ffaa60", hemi: 0.6 };
const DEF: Grade = { sat: 0.46, con: 0.14, bri: 0.02, bloom: 0.4, bg: "#5aa4ee", fog: "#d8ecfa", fogD: 0.0004, env: 0.22, sky: "day", sun: 3.4, sunCol: "#fff0d8", hemi: 0.95, night: false };

// ---------------- paliers du château
const T_PARCE = TW("Parce que"), T_RIEN = TE("il n'y a rien"), T_VITE = TW("Mais il faut");
const PAL = [TW("À cent"), TW("À cinq cents"), TW("À mille"), TW("À deux mille"), TW("À cinq mille"), TW("À dix mille"), TW("À vingt mille"), TW("Et à cinquante mille")];
const PVAL = [100, 500, 1000, 2000, 5000, 10000, 20000, 50000];
const PLAB = ["TOUR DE GUET", "PALISSADE", "MURAILLES", "TOURS + FORGE", "DONJON", "CATAPULTES", "CATHÉDRALE", "CITÉ ROYALE"];
const BUILD = 1.25;
/** palier continu et effondrement à l'instant t */
const stageAt = (t: number): { s: number; col: number } => {
  if (t < T_PARCE) return { s: 8.85, col: 0 };
  if (t < T_RIEN + 0.15) return { s: 8.85, col: cl((t - T_PARCE) / (T_RIEN + 0.15 - T_PARCE)) };
  if (t >= T_VITE) { const c = cl((t - T_VITE) / 0.85); return c >= 1 ? { s: 0, col: 0 } : { s: 8.85, col: c }; }
  return { s: 0, col: 0 }; };
// palier k (0 = 100 hab.) : étape k+0,85 → k+1,85 en BUILD secondes à partir du mot du palier
const stageS = (t: number) => { let s = 0; for (let k = 0; k < 8; k++) { const t0 = PAL[k] - 0.05, a = k === 0 ? 0 : k + 0.85; if (t >= t0) s = a + (k + 1.85 - a) * sm((t - t0) / BUILD); } return s; };
const stage = (t: number) => { const a = stageAt(t); if (t >= T_RIEN + 0.15 && t < T_VITE) return { s: stageS(t), col: 0 }; return a; };

// ---------------- surimpressions (compteur, minuteur, bulle de commentaire)
const T_AUJ = TW("Aujourd'hui"), T_ZERO = TW("zéro"), T_48 = TW("Ils seront là"), T_DIS = TW("Dis-moi"), T_NUIT = TW("Et sans murailles");
export const counterAt = (f: number): { n: number; label: string; op: number; gold: boolean } | null => { const t = f / FPS;
  if (t >= T_AUJ - 0.1 && t < PAL[0] - 0.05) return { n: 0, label: "HABITANT", op: cl((t - T_ZERO + 0.25) * 5), gold: false };
  if (t >= PAL[0] - 0.05 && t < T_VITE + 0.2) { let k = 0; while (k + 1 < 8 && t >= PAL[k + 1] - 0.05) k++; const prev = k ? PVAL[k - 1] : 0, n = prev + (PVAL[k] - prev) * eo((t - PAL[k] + 0.05) / 0.7);
    return { n, label: PLAB[k], op: cl((T_VITE + 0.2 - t) * 5), gold: true }; }
  return null; };
export const timerAt = (f: number) => { const t = f / FPS; if (t < T_48 - 0.05 || t >= T_NUIT) return null; const left = 48 * 3600 - (t - T_48) * 2400; return { left, op: cl((t - T_48 + 0.05) * 6) * cl((T_NUIT - t) * 6) }; };
export const bubbleAt = (f: number) => { const t = f / FPS; if (t < T_DIS - 0.05) return null; return { k: cl((t - T_DIS + 0.05) * 3), t: t - T_DIS }; };

// ---------------- personnages
const put = (w: World, k: string, P: THREE.Vector3, yaw: number) => { const a = w.actors[k]; a.root.visible = true; a.root.position.copy(P); a.root.rotation.set(0, yaw, 0); return a; };
const headOf = (a: Actor) => { a.root.updateMatrixWorld(true); return a.neck.localToWorld(V(0, 0.7, 0)); };
const FIRE = lc(5, 0, 12);
const guetFire = (w: World, t: number, p: object = {}) => put(w, "guet", lc(2.4, 0, 13.4), Math.PI / 2 + 0.25).pose(t, { expr: "worried", ...p });
const guetRock = (w: World, t: number, p: object = {}) => put(w, "guet", lc(GUET_ROCK.x, 2.75, GUET_ROCK.z + 0.3), Math.PI).pose(t, { expr: "worried", ...p });
const VPOS: [number, number, number][] = [[2.2, 9.0, 0.6], [8.6, 9.6, -0.5], [9.2, 15.2, -2.2], [1.8, 16.0, 2.4]];
const villagers = (w: World, t: number, k: (i: number) => number, p: (i: number) => object) => VPOS.forEach(([x, z, yaw], i) => { const s = k(i); if (s <= 0.01) return;
  const a = put(w, "v" + (i + 1), lc(x, 0, z), yaw); a.root.scale.setScalar(s); a.pose(t + i, p(i)); });
const chefAt = (t: number) => g(0, 0, AZ2 + 14 + marchAt(t));
const chef = (w: World, t: number, extra = {}) => { const p = chefAt(t); const a = put(w, "chef", p, 0); a.pose(t, { walk: 1.0, expr: "angry", ...extra });
  if (w.chefCape) w.chefCape.rotation.x = 0.25 + 0.1 * Math.sin(t * 5);
  for (const [k, dx] of [["e1", -3.4], ["e2", 3.4]] as [string, number][]) put(w, k, g(dx, 0, AZ2 + 11 + marchAt(t)), 0).pose(t + dx, { walk: 1.0, expr: "angry", armR: -2.8 });
  return a; };
const armyP = (k: Kind, i: number, t: number) => { const p = (WORLD!.army.pos[k])[i]; const z = p.z + marchAt(t); return V(p.x, H(p.x, z), z); };
let WORLD: World | null = null;

type Shot = { w: string; g?: Partial<Grade>; fr: string; cam: (w: World, u: number, t: number) => Cam; st?: (w: World, u: number, t: number) => void; fx?: (u: number, t: number) => Fx };
const TWR = (i: number) => { const a = [Math.PI / 4, 3 * Math.PI / 4, 5 * Math.PI / 4, 7 * Math.PI / 4][i]; return lc(Math.cos(a) * IN_R, 0, Math.sin(a) * IN_R); };
const CATH = lc(-50, 0, -38), FORGE = lc(22, 0, -16);

const SHOTS: Shot[] = [
  // ——— Voici le château le plus imposant du royaume.
  { w: "Voici", fr: "Drone : part au ras des toits de la cité, monte le long du donjon et s'envole en spirale au-dessus de la vallée", g: DAY, fx: (u) => ({ speed: 0.35 * (1 - u) }),
    cam: (_w, u) => { const k = sm(u), a = -0.5 + 1.9 * k, r = 26 + 210 * k * k, y = 6 + 34 * k + 120 * k * k; return { P: V(Math.sin(a) * r, PH + y, Math.cos(a) * r), T: V(0, PH + 22 - 14 * k, 0), fov: 46 - 6 * k }; } },
  // ——— Enfin… il le sera.
  { w: "Enfin", fr: "Grand plan de drone lent : la cité, le lac, la forêt, les montagnes enneigées", g: DAY, cam: (_w, u) => O(C0, 1.4, 1.75, 236, 225, 140, 120, 10, 14, u, 40) },
  // ——— Parce que pour l'instant, il n'y a rien.
  { w: "Parce que", fr: "La cité s'effondre de l'extérieur vers le centre dans un nuage de poussière ; le drone plonge vers la colline", g: DAY, fx: (u) => ({ shake: 0.5 * Math.sin(u * Math.PI) }),
    cam: (_w, u) => { const a = 1.75 + 0.8 * gl(u), k = gl(u), r = 225 - 185 * k, y = 70 - 60 * k; return { P: V(FIRE.x + Math.sin(a) * r, PH + y, FIRE.z + Math.cos(a) * r), T: V(FIRE.x * k, PH + 14 - 12.5 * k, FIRE.z * k), fov: 42 }; } },
  // ——— Chaque abonné, c'est un habitant.
  { w: "Chaque abonné", fr: "Colline vide, feu de camp : des habitants apparaissent dans des étincelles dorées, ils saluent", g: DAY,
    cam: (_w, u) => O(FIRE, -0.7, 0.3, 15, 12.5, 3.4, 2.8, 1.8, 1.5, u, 40),
    st: (w, u, t) => { const ts = [0.12, 0.45, 0.55, 0.65]; villagers(w, t, (i) => sm((u - ts[i]) / 0.12), (i) => ({ expr: i % 2 ? "happy" : "smile", wave: u > ts[i] + 0.1 ? (i % 2 ? "R" : "L") : undefined }));
      ts.forEach((s, i) => w.bursts[i].set(lc(VPOS[i][0], 1.2, VPOS[i][1]), (u - s) / 0.3)); } },
  // ——— Aujourd'hui, nous sommes zéro.
  { w: "Aujourd'hui", fr: "Les habitants disparaissent (pouf) : le guetteur seul près du feu ; le drone recule et monte, la vallée vide", g: DAY,
    cam: (_w, u) => G(lc(-2, 2.6, 20), lc(-34, 22, 62), lc(3, 1.6, 13), lc(4, 2, 6), 40, u, 42),
    st: (w, u, t) => { villagers(w, t, () => 1 - sm(u / 0.15), () => ({ expr: "scared" })); VPOS.forEach((v, i) => w.bursts[i].set(lc(v[0], 1.2, v[1]), (u - 0.02) / 0.3));
      guetFire(w, t, { expr: u > 0.4 ? "sad" : "worried", headPitch: 0.1 }); } },
  // ——— À cent habitants, on plante une tour de guet en bois.
  { w: "À cent", fr: "La tour de guet en bois pousse ; le drone remonte le long de la tour jusqu'au drapeau, les tentes autour", g: DAY,
    cam: (_w, u) => G(lc(10, 2, 14), lc(6, 15, 10), lc(-8, 3, -6), lc(-8, 10, -6), 42, u) },
  // ——— À cinq cents, une palissade et les premières maisons.
  { w: "À cinq cents", fr: "Vue de drone en plongée qui tourne : la palissade se referme, les maisons poussent, les habitants arrivent", g: DAY,
    cam: (_w, u) => O(C0, 0.3, 1.5, 34, 46, 70, 52, 0, 0, u, 44) },
  // ——— À mille, de vraies murailles de pierre.
  { w: "À mille", fr: "Au ras du sol : la muraille de pierre jaillit devant l'objectif, puis le drone monte au chemin de ronde (gardes)", g: DAY, fx: (u) => ({ shake: u < 0.35 ? 0.35 : 0 }),
    cam: (_w, u) => { const k = gl(u), a = 1.2 - 0.4 * k, r = 56 + 2 * k, y = 1.6 + 3 * k, ta = a - 0.3; return { P: V(Math.cos(a) * r, PH + y, Math.sin(a) * r), T: V(Math.cos(ta) * IN_R, PH + 4 + 4 * k, Math.sin(ta) * IN_R), fov: 46 }; } },
  { w: "Hautes de dix mètres", fr: "Grue le long de la muraille jusqu'au chemin de ronde où marchent les gardes", g: DAY,
    cam: (_w, u) => { const k = gl(u), a = 0.8 - 0.25 * k, r = 50 + 10 * k, ta = a - 0.12; return { P: V(Math.cos(a) * r, PH + 1.5 + 19 * k, Math.sin(a) * r), T: V(Math.cos(ta) * IN_R, PH + 6 + 3 * k, Math.sin(ta) * IN_R), fov: 46 }; } },
  // ——— À deux mille, quatre tours et une forge.
  { w: "À deux mille", fr: "Une grande tour sort de terre au premier plan, le drone tourne autour du château et passe au-dessus de la forge fumante", g: DAY,
    cam: (_w, u) => { const k = gl(u), a = 1.3 + 0.95 * k, r = 100 - 34 * k; return { P: V(Math.sin(a) * r, PH + 46 - 12 * k, Math.cos(a) * r), T: L(V(0, PH + 8, 0), FORGE.clone().add(V(0, 4, 0)), k), fov: 44 }; } },
  // ——— À cinq mille, un donjon, un marché, et un pont-levis.
  { w: "À cinq mille", fr: "Contre-plongée : le donjon jaillit, le drone remonte ses tours", g: DAY, fx: (u) => ({ shake: u < 0.3 ? 0.3 : 0 }),
    cam: (_w, u) => G(lc(14, 2.5, 30), lc(10, 9, 24), lc(0, 8, 0), lc(0, 30, 0), 50, u) },
  { w: "un marché", fr: "Le drone glisse au-dessus du marché : étals rayés, foule", g: DAY, cam: (_w, u) => G(lc(-3, 7, 38), lc(2, 5.5, 22), lc(0, 1, 18), lc(0, 1.5, 8), 44, u) },
  { w: "et un pont-levis", fr: "Le pont-levis s'abaisse sur les douves ; le drone recule au-dessus de l'eau", g: DAY,
    cam: (_w, u) => G(lc(9, 3.5, 56), lc(14, 9, 76), lc(0, 3, 44), lc(0, 4, 36), 44, u), st: (w, u) => { w.castle.bridgeK = sm(u / 0.7); } },
  // ——— À dix mille, des catapultes sur chaque rempart.
  { w: "À dix mille", fr: "Gros plan : une catapulte apparaît sur la tour, se tend et tire ; la pierre s'envole vers la vallée", g: DAY,
    fx: (u) => ({ shake: u > 0.55 && u < 0.68 ? 0.6 : 0, speed: u > 0.55 && u < 0.75 ? 0.4 : 0 }),
    cam: (_w, u) => { const a = CAT_A[0], o = V(Math.cos(a), 0, Math.sin(a)), sd = V(-o.z, 0, o.x), c = lc(o.x * IN_R, 8, o.z * IN_R); return G(c.clone().add(V(0, 5.5, 0)).addScaledVector(sd, -7).addScaledVector(o, 3.5), c.clone().add(V(0, 6.5, 0)).addScaledVector(sd, -6).addScaledVector(o, 6), c.clone().add(V(0, 1.4, 0)), c.clone().add(V(0, 2.2, 0)).addScaledVector(o, 2.5), 48, u); },
    st: (w, u, t) => { const c = w.castle.cats[0], a = u < 0.55 ? 0 : cl((u - 0.55) / 0.07); w.castle.cats.forEach((q, i) => q.pose(i === 0 ? a : 0)); c.rock.visible = a < 0.95;
      const k = (u - 0.6) / 0.4; w.flyRock.visible = k > 0 && k < 1; if (w.flyRock.visible) { const o = V(Math.cos(CAT_A[0]), 0, Math.sin(CAT_A[0])); w.flyRock.position.copy(lc(o.x * IN_R, 12 + 18 * k - 16 * k * k, o.z * IN_R)).addScaledVector(o, 2 + 60 * k); w.flyRock.rotation.set(t * 5, t * 3, 0); } void t; } },
  // ——— À vingt mille, une deuxième muraille et une cathédrale.
  { w: "À vingt mille", fr: "Grand travelling circulaire en hauteur : la seconde enceinte et ses dix tours se lèvent tout autour", g: DAY, cam: (_w, u) => O(C0, 2.4, 3.3, 150, 165, 70, 80, 2, 4, u, 44) },
  { w: "et une cathédrale", fr: "Contre-plongée : le drone monte le long des flèches de la cathédrale, rosace éclairée", g: DAY,
    cam: (_w, u) => { const f = V(Math.sin(0.9), 0, Math.cos(0.9)); return G(CATH.clone().addScaledVector(f, 34).add(V(0, 52, 0)), CATH.clone().addScaledVector(f, 18).add(V(0, 28, 0)), CATH.clone().add(V(0, 14, 0)), CATH.clone().addScaledVector(f, 4).add(V(0, 18, 0)), 46, u); } },
  // ——— Et à cinquante mille… la plus grande cité du royaume, que personne n'a jamais réussi à prendre.
  { w: "Et à cinquante mille", fr: "Les quartiers jaillissent entre les deux enceintes ; spirale de drone qui s'éloigne", g: DAY, fx: (u) => ({ speed: 0.25 * Math.sin(u * Math.PI) }),
    cam: (_w, u) => O(C0, 3.4, 4.3, 70, 150, 26, 80, 10, 6, u, 44) },
  { w: "la plus grande cité", fr: "Le plus grand plan : la cité dans sa vallée, rivière, lac, forêt, montagnes", g: DAY, cam: (_w, u) => O(C0, 4.3, 4.6, 260, 250, 175, 165, 0, 0, u, 40) },
  { w: "que personne", fr: "Le drone remonte la grande muraille extérieure et ses bannières, puis découvre la cité", g: DAY,
    cam: (_w, u) => G(lc(10, 2.5, 120), lc(6, 34, 104), lc(0, 13, OUT_R), lc(0, 8, 10), 46, u) },
  // ——— Mais il faut faire vite.
  { w: "Mais il faut", fr: "Tout s'effondre ; le drone plonge vers le guetteur seul près du feu", g: DAY, fx: (u) => ({ shake: 0.4 * Math.sin(u * Math.PI), speed: 0.3 * u }),
    cam: (_w, u) => G(lc(60, 50, 120), lc(-3, 3.4, 22), lc(0, 8, 0), lc(3, 1.8, 13.2), 42, u, 40, ex), st: (w, u, t) => guetFire(w, t, { expr: u > 0.6 ? "scared" : "worried" }) },
  // ——— Ce matin, derrière les collines, on a vu une ligne noire. Et elle avançait.
  { w: "Ce matin", fr: "Le guetteur sur son rocher au bord de la colline, de profil ; les collines du nord derrière lui", g: DAY,
    cam: (_w, u) => { const P = lc(GUET_ROCK.x, 0, GUET_ROCK.z); return G(P.clone().add(V(5.6, 4.4, -1.0)), P.clone().add(V(4.4, 4.5, -2.6)), P.clone().add(V(-0.2, 4.4, 0.1)), P.clone().add(V(-0.9, 4.5, -1.2)), 44, u); },
    st: (w, u, t) => guetRock(w, t, { expr: u > 0.5 ? "worried" : "focus", headPitch: -0.05 }) },
  { w: "on a vu une ligne", fr: "Vue aux jumelles : une ligne noire apparaît sur la crête", g: DAY, fx: () => ({ bino: true }),
    cam: (_w, u, t) => { const E = lc(GUET_ROCK.x, 4.4, GUET_ROCK.z - 0.6); return G(E, E, g(-30, 6, RIDGE - 8), g(-26, 6, RIDGE - 8), 9, u, 7); } },
  { w: "Et elle avançait", fr: "Plus serré aux jumelles : les silhouettes, étendards et géants passent la crête", g: DAY, fx: () => ({ bino: true }),
    cam: (_w, u, t) => { const E = lc(GUET_ROCK.x, 4.4, GUET_ROCK.z - 0.6); return G(E, E, g(-6, 5, RIDGE - 10), g(-4, 5, RIDGE - 10), 4.2, u, 3.4); } },
  // ——— C'était une armée.
  { w: "C'était une armée", fr: "Travelling fulgurant depuis la colline au-dessus des villages jusqu'à l'armée qui couvre la plaine", g: DAY, fx: (u) => ({ speed: Math.sin(u * Math.PI) }),
    cam: (_w, u, t) => { const m = marchAt(t); return G(lc(GUET_ROCK.x, 4.4, GUET_ROCK.z - 0.6), V(70, 70, AZ2 + 90 + m), g(-6, 2.5, RIDGE - 10), V(0, 0, AZ2 - 80 + m), 30, u, 50, ex); } },
  // ——— Des milliers de soldats, des chevaliers, des cavaliers, et même des géants.
  { w: "Si grande", fr: "Le drone s'élève très haut : l'armée couvre la plaine jusqu'à l'horizon", g: DAY,
    cam: (_w, u, t) => { const m = marchAt(t); return G(V(70, 70, AZ2 + 90 + m), V(150, 170, AZ2 + 170 + m), V(0, 0, AZ2 - 80 + m), V(-20, 0, AZ2 - 230 + m), 50, u, 46); } },
  { w: "Des milliers", fr: "Glissé de drone en rase-mottes au-dessus des régiments, étendards et tours de siège", g: DAY,
    cam: (_w, u, t) => { const m = marchAt(t); return G(g(-110, 16, AZ2 - 10 + m), g(-20, 12, AZ2 - 30 + m), g(-80, 0, AZ2 - 90 + m), g(10, 0, AZ2 - 120 + m), 48, u); } },
  { w: "des chevaliers", fr: "Au ras des heaumes : les chevaliers en armure brillante, plumets rouges", g: DAY,
    cam: (_w, u, t) => { const m = marchAt(t), z = AZ2 + 6 + m; return G(g(-16, 3.2, z), g(-4, 3.0, z), g(-10, 2.2, z - 8), g(2, 2.2, z - 8), 44, u); } },
  { w: "des cavaliers", fr: "Travelling latéral le long de la cavalerie de l'aile gauche, lances baissées", g: DAY,
    cam: (_w, u, t) => { const m = marchAt(t), z = AZ2 + 16 + m; return G(g(-90, 4.0, z), g(-58, 4.2, z), g(-80, 2.6, z - 10), g(-48, 2.6, z - 10), 46, u); } },
  { w: "et même des géants", fr: "Contre-plongée qui remonte le long d'un géant à massue ; le sol tremble à chaque pas", g: DAY, fx: (u, t) => ({ shake: 0.45 * Math.max(0, Math.sin(t * 4.0 * Math.PI / 2 * 2)) ** 8 + 0 * u }),
    cam: (_w, u, t) => { const p = armyP("giant", 1, t); return G(p.clone().add(V(5, 1.2, 10)), p.clone().add(V(6.5, 4.0, 12.5)), p.clone().add(V(0, 2.5, 0)), p.clone().add(V(0, 6.8, 0)), 50, u); } },
  // ——— Ils ont déjà pris trois villages.
  { w: "Ils ont déjà pris", fr: "Drone au-dessus des villages brûlés : colonnes de fumée, braises", g: DAY,
    cam: (_w, u) => G(V(110, PH + 70, -110), V(80, PH + 56, -140), g(-10, 0, -240), g(-14, 0, -250), 46, u) },
  // ——— À leur tête, un seul homme, qui n'a jamais perdu une bataille.
  { w: "À leur tête", fr: "Plongée rapide depuis le ciel jusqu'au chef qui marche devant l'armée", g: DAY, fx: (u) => ({ speed: 0.4 * (1 - u) }),
    cam: (w, u, t) => { const h = headOf(w.actors.chef); return G(h.clone().add(V(40, 70, 60)), h.clone().add(V(3.2, 0.3, 7.5)), V(0, 0, AZ2 - 40 + marchAt(t)), h.clone().add(V(0, -0.4, 0)), 48, u, 40, ex); },
    st: (w, _u, t) => { chef(w, t); } },
  { w: "qui n'a jamais", fr: "Orbite en contre-plongée autour du chef, l'armée derrière lui", g: DAY,
    cam: (w, u) => { const h = headOf(w.actors.chef), a = 0.4 + 1.6 * gl(u), R = 6.8 - 1.2 * gl(u); return { P: h.clone().add(V(Math.sin(a) * R, -1.0, Math.cos(a) * R)), T: h.clone().add(V(0, -0.3, 0)), fov: 44 }; },
    st: (w, u, t) => { chef(w, t, { expr: u > 0.55 ? "smug" : "angry" }); } },
  { w: "Ses soldats", fr: "Gros plan en contre-plongée sur le chef, cape au vent ; il sourit, puis son regard se durcit", g: DAY,
    cam: (w, u) => { const h = headOf(w.actors.chef); return G(h.clone().add(V(1.8, -0.9, 5.2)), h.clone().add(V(1.0, -0.6, 3.6)), h.clone().add(V(0, -0.2, 0)), h.clone().add(V(0, -0.1, 0)), 42, u); },
    st: (w, u, t) => { chef(w, t, { expr: u < 0.5 ? "smug" : "angry" }); } },
  // ——— Ils seront là dans quarante-huit heures.
  { w: "Ils seront là", fr: "Le chef pointe vers la colline ; grue qui s'élève derrière lui : l'armée marche vers la colline au loin ; minuteur 48:00:00", g: DAY,
    cam: (w, u) => { const h = headOf(w.actors.chef); return G(h.clone().add(V(2.2, -0.8, 6.0)), h.clone().add(V(3, 5, -14)), h.clone().add(V(0, -0.3, 0)), h.clone().add(V(0, 1, 60)), 44, u, 46); },
    st: (w, u, t) => { chef(w, t, { point: sm(u * 4), talk: u < 0.4 }); } },
  { w: "Et le Roi Noir", fr: "Contre-plongée : le Roi Noir rugit, poing levé, l'armée derrière lui ; la caméra recule en tremblant", g: DAY, fx: (u) => ({ shake: u > 0.35 ? 0.35 : 0, speed: u > 0.35 ? 0.3 : 0 }),
    cam: (w, u) => { const h = headOf(w.actors.chef); return G(h.clone().add(V(-1.2, -1.3, 3.4)), h.clone().add(V(-2.2, -1.1, 6.2)), h.clone().add(V(0, 0.2, 0)), h.clone().add(V(0, 0.6, 0)), 46, u); },
    st: (w, u, t) => { chef(w, t, { expr: u > 0.3 ? "shout" : "angry", armsUp: sm((u - 0.25) / 0.2), walk: u < 0.3 ? 1 : 0 }); } },
  // ——— Et sans murailles, on ne tiendra pas une nuit.
  { w: "Et sans murailles", fr: "Nuit : la colline nue, le guetteur près du feu, la lueur des torches ennemies derrière les collines", g: NIGHT,
    cam: (_w, u) => G(lc(10, 4.5, 30), lc(6, 3.2, 22), lc(2, 1.6, 6), lc(1, 2.4, 0), 44, u),
    st: (w, u, t) => { w.glow.visible = true; guetFire(w, t, { expr: u > 0.5 ? "scared" : "worried", headYaw: -0.6 * sm(u * 2), headPitch: -0.05 }); } },
  // ——— Dis-moi en commentaire quel soldat tu veux être, et abonne-toi.
  { w: "Dis-moi", fr: "Le guetteur se tourne vers nous et parle ; une bulle de commentaire apparaît", g: DUSK,
    cam: (_w, u) => G(lc(-1.0, 3.0, 19.5), lc(-0.6, 2.9, 18.0), lc(2.4, 2.6, 13.4), lc(2.4, 2.6, 13.4), 40, u),
    st: (w, _u, t) => { put(w, "guet", lc(2.4, 0, 13.4), -0.55).pose(t, { expr: "smile", talk: true, point: 0.4 }); } },
  { w: "quel soldat", fr: "Travelling latéral : les unités alliées (bleu et or) apparaissent une à une avec leur nom", g: DUSK,
    cam: (_w, u) => G(lc(-15, 4.2, 15), lc(14, 5.0, 17), lc(-11, 2.6, -1.5), lc(12, 3.4, -1.5), 44, u),
    st: (w, u, t) => { w.castle.tent.visible = false; put(w, "guet", lc(2.4, 0, 13.4), -0.3).pose(t, { expr: "happy", wave: "R" }); UNITS.forEach((un, i) => { const s0 = 0.04 + i * 0.13, k = sm((u - s0) / 0.12);
      w.allies[i].visible = k > 0.01; w.allies[i].scale.setScalar(1.3 * un.s * Math.max(0.01, k)); w.allies[i].position.y = PH + Math.abs(Math.sin(t * 4 + i)) * 0.06; w.allies[i].rotation.y = 0.15 * Math.sin(t + i);
      w.labels[i].visible = k > 0.5; w.labels[i].position.copy(lc(un.x, (un.k === "giant" ? 9.4 : un.k === "horse" ? 6.2 : 4.5), -1.5)); w.bursts[i].set(lc(un.x, 1.6, -1.5), (u - s0) / 0.3, 2.4); }); } },
  { w: "et abonne-toi", fr: "Le drone s'élève : le guetteur salue avec ses futurs soldats, au crépuscule ; la lueur de l'armée à l'horizon", g: DUSK,
    cam: (_w, u) => G(lc(4, 4.5, 26), lc(10, 26, 52), lc(2, 2.4, 4), lc(0, 4, -20), 44, u),
    st: (w, _u, t) => { w.castle.tent.visible = false; w.glow.visible = true; put(w, "guet", lc(2.4, 0, 13.4), -0.1).pose(t, { expr: "happy", cheer: true }); UNITS.forEach((un, i) => { w.allies[i].visible = true; w.allies[i].scale.setScalar(1.3 * un.s); w.labels[i].visible = true; w.labels[i].position.copy(lc(un.x, (un.k === "giant" ? 9.4 : un.k === "horse" ? 6.2 : 4.5), -1.5)); }); } },
];

export const SHOT_START = (() => { let from = 0; return SHOTS.map((s) => { const i = find(s.w, from); from = i + 1; return i; }); })();
export const START = SHOT_START.map((wi, i) => (i === 0 ? 0 : Math.round(W[wi].s * FPS) - 2));
export const shotAt = (f: number) => { let i = 0; while (i + 1 < START.length && START[i + 1] <= f) i++; return i; };
export const uOf = (i: number, f: number) => { const a = START[i], b = i + 1 < START.length ? START[i + 1] : TOTAL; return Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a - 1))); };
export const gradeOf = (i: number): Grade => ({ ...DEF, ...(SHOTS[i].g ?? {}) });
export const fxOf = (i: number, u: number, t: number): Fx => SHOTS[i].fx?.(u, t) ?? {};
export const shotList = () => SHOTS.map((s, i) => ({ i, w: s.w, fr: s.fr, f0: START[i] }));
const SUN_DIR = V(0.55, 0.45, 0.62).normalize();

export const applyShot = (w: World, i: number, u: number, t: number) => {
  WORLD = w; const s = SHOTS[i], gr = gradeOf(i);
  for (const a of Object.values(w.actors)) { a.root.visible = false; a.root.scale.setScalar(1); }
  w.allies.forEach((a) => (a.visible = false)); w.labels.forEach((l) => (l.visible = false)); w.bursts.forEach((b) => b.set(V(0, 0, 0), -1)); w.flyRock.visible = false;
  w.glow.visible = false; w.army.torches.visible = gr.night; w.castle.bridgeK = null; w.castle.cats.forEach((c) => { c.pose(0); c.rock.visible = true; });
  const st = stage(t); w.castle.set(st.s, t, st.col); w.army.set(t, marchAt(t)); w.ruins.set(t);
  (w.sky.material as THREE.MeshBasicMaterial).map = w.skies[gr.sky]; w.sun.intensity = gr.sun; w.sun.color.set(gr.sunCol); w.hemi.intensity = gr.hemi;
  w.birds.children.forEach((b, k) => { b.position.x = -60 + hash(k, 1) * 120 + ((t * 3 + k * 9) % 60); b.scale.y = (1.2 + hash(k, 4)) * (0.4 + 0.6 * Math.abs(Math.sin(t * 7 + k))); });
  s.st?.(w, u, t);
  // le feu de camp reste sous la lune / au crépuscule (sa lumière compte davantage)
  return { cam: (ww: World, uu: number, tt: number) => { const c = s.cam(ww, uu, tt); c.P.y = Math.max(c.P.y, H(c.P.x, c.P.z) + 0.7); const foc = c.T.clone().lerp(c.P, 0.3); foc.y = H(foc.x, foc.z);
    ww.sun.target.position.copy(foc); ww.sun.position.copy(foc).addScaledVector(gr.night ? V(-0.4, 0.7, -0.5).normalize() : SUN_DIR, 700); ww.sun.target.updateMatrixWorld();
    const span = Math.min(260, Math.max(70, c.P.distanceTo(c.T) * 0.9)); const sc = ww.sun.shadow.camera; if (sc.right !== span) { sc.left = sc.bottom = -span; sc.right = sc.top = span; sc.updateProjectionMatrix(); }
    return c; } };
};
void flameT;
