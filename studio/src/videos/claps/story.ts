// Dans cette ville — « Les Claps » (ép. 2) : 37 plans calés sur la voix (words.json), d'après le découpage de productions/claps-ep01/script.md.
// Caméra toujours en mouvement (glissés fluides), expressions qui changent au mot près, tremblement sur chaque « CLAP », traits blancs ponctuels.
import * as THREE from "three";
import WORDS from "./words.json";
import { Actor, CLA, Pose, Expr } from "./chars";
import { Village, V, groundH, banSign, clapDetector, bench, hydrant, M } from "./town";
import { Bedroom, Stairwell, Kitchen } from "./interior";
import { party, Burst, Room } from "./props";
import { Fx3D } from "./fx";
import { ctex, hash } from "./tex";

export const FPS = 30;
const W = WORDS as { w: string; s: number; e: number }[];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/’/g, "'").replace(/[^a-z0-9' ]/g, "").trim();
const WN = W.map((w) => norm(w.w));
const LAST = W.filter((w, i) => WN[i] !== "").pop()!;
export const TOTAL = Math.round((LAST.e + 0.2) * FPS);   // arrêt net 0,2 s après la dernière syllabe
let cursor = 0;
/** indice du premier mot d'un fragment (recherche à partir du plan précédent, mots vides ignorés) */
const find = (frag: string) => { const f = norm(frag).split(/\s+/); for (let i = cursor; i < WN.length; i++) { let j = i, ok = true; for (const x of f) { while (j < WN.length && WN[j] === "") j++; if (WN[j] !== x) { ok = false; break; } j++; } if (ok) { cursor = i + 1; return i; } } throw new Error("fragment introuvable : " + frag); };
/** instant du n-ième mot exact */
const TW = (word: string, nth = 0) => { let c = 0; for (let i = 0; i < WN.length; i++) if (WN[i] === norm(word)) { if (c++ === nth) return W[i].s; } return 0; };
const CLAPS = W.filter((w, i) => WN[i] === "clap").map((w) => w.s);

const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };
const gl = (x: number) => { const t = Math.min(1, Math.max(0, x)); return 0.4 * t + 0.6 * sm(t); };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, u);
export type Cam = { P: THREE.Vector3; T: THREE.Vector3; fov: number };
/** glissé caméra fluide, trajectoire légèrement courbe */
const G = (P0: THREE.Vector3, P1: THREE.Vector3, T0: THREE.Vector3, T1: THREE.Vector3, fov: number, u: number, f1 = fov): Cam => { const e = gl(u), P = L(P0, P1, e), d = P1.clone().sub(P0);
  const side = new THREE.Vector3(-d.z, 0, d.x); const len = side.length(); if (len > 0.05) P.addScaledVector(side.normalize(), Math.sin(Math.PI * e) * Math.min(0.4, len * 0.1));
  return { P, T: L(T0, T1, e), fov: fov + (f1 - fov) * e }; };
const pulse = (t: number, ts: number[], w = 0.08) => ts.reduce((m, c) => Math.max(m, Math.exp(-(((t - c) / w) ** 2))), 0);
const ex = (u: number, seq: [number, Expr][]): Expr => { let e = seq[0][1]; for (const [k, x] of seq) if (u >= k) e = x; return e; };
const et = (t: number, seq: [number, Expr][]): Expr => { let e = seq[0][1]; for (const [k, x] of seq) if (t >= k) e = x; return e; };

export type Place = "day" | "night" | "room" | "kitchen" | "cinema";
export type Fx = { shake?: number; speed?: number; grey?: boolean; sepia?: boolean; flash?: number; dazzle?: number };
export const BR = V(0, -60, 0), SW = V(40, -60, 0), KI = V(80, -60, 0), CI = V(120, -60, 0), RO = V(160, -60, 0);
export type World = { root: THREE.Group; vil: Village; actors: Record<string, Actor>; bed: Bedroom; sw: Stairwell; ki: Kitchen; ro: Room; roOut: THREE.Group; cine: THREE.Group;
  fx: Fx3D; burst: Burst; hat: THREE.Group; poster: THREE.Group; partyG: THREE.Group; arch: THREE.Group; beam: THREE.SpotLight; cone: THREE.Mesh; moonRO: THREE.DirectionalLight; dazzle: THREE.SpotLight; cam?: THREE.Camera };
type Shot = { w: string; place: Place; cam: (w: World, u: number, t: number) => Cam; st?: (w: World, u: number, t: number) => THREE.Vector3 | void; fx?: (u: number, t: number) => Fx; focus?: [THREE.Vector3, number] };

// ---------------- décors propres aux Claps ----------------
const box = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
/** chapeau melon de l'homme disparu (accessoire indépendant qui tombe) */
const hatProp = () => { const g = new THREE.Group(), m = M("#2a2a30", 0.7, {}, "chapP"); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.22, 24), m); c.position.y = 0.11; g.add(c);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.025, 32), m); g.add(b); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.05, 24), M("#8a2a2a", 0.5, {}, "chapB")); band.position.y = 0.03; g.add(band);
  g.traverse((o) => { o.castShadow = true; }); return g; };
/** avis de recherche (portrait dessiné de l'homme au chapeau) sur un panneau en bois */
const posterTex = () => ctex("cwanted", 512, 720, (g) => { g.fillStyle = "#f2e6c8"; g.fillRect(0, 0, 512, 720); g.strokeStyle = "rgba(120,90,50,0.25)"; for (let i = 0; i < 40; i++) { g.lineWidth = 1; g.beginPath(); g.moveTo(hash(i, 1) * 512, 0); g.lineTo(hash(i, 2) * 512, 720); g.stroke(); }
  g.fillStyle = "#b8262a"; g.font = "bold 66px Arial Black, Arial"; g.textAlign = "center"; g.fillText("AVIS DE", 256, 92); g.fillText("RECHERCHE", 256, 166);
  g.fillStyle = "#e8b48c"; g.fillRect(156, 250, 200, 190); g.fillStyle = "#2a2a30"; g.fillRect(150, 214, 212, 30); g.fillRect(190, 150, 132, 70); g.fillStyle = "#8a2a2a"; g.fillRect(190, 200, 132, 14);
  g.fillStyle = "#1d140f"; for (const x of [210, 286]) { g.beginPath(); g.arc(x + 8, 318, 11, 0, 7); g.fill(); } g.fillStyle = "#3a2a1e"; g.beginPath(); g.ellipse(256, 380, 44, 12, 0, 0, 7); g.fill();
  g.strokeStyle = "#1d140f"; g.lineWidth = 5; g.beginPath(); g.arc(256, 400, 26, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = "#6a6e78"; g.fillRect(140, 440, 232, 70);
  g.fillStyle = "#2a2a30"; g.font = "bold 40px Arial Black, Arial"; g.fillText("DISPARU", 256, 570); g.font = "bold 30px Arial"; g.fillText("IL A TAPÉ DANS SES MAINS", 256, 620); g.fillText("IL Y A 7 ANS", 256, 662); });
const screenTex = () => ctex("cfin", 1024, 440, (g) => { const gr = g.createLinearGradient(0, 0, 0, 440); gr.addColorStop(0, "#1a2a5a"); gr.addColorStop(1, "#e8a060"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 440);
  g.fillStyle = "#fff6e0"; g.font = "bold 170px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FIN", 512, 220); });

export const buildWorld = (root: THREE.Group): World => {
  const vil = new Village(); root.add(vil.root);
  const actors: Record<string, Actor> = {}; let seed = 1;
  for (const k of Object.keys(CLA)) { const a = new Actor(CLA[k], 0.36, seed++); a.root.visible = false; root.add(a.root); actors[k] = a; }
  actors.heroPJ.addTorch();
  banSign(vil.root, 0.1, 4.55, -2.3); const lamp = [...vil.lamps].sort((a, b) => a.position.distanceTo(V(12, 0, 6)) - b.position.distanceTo(V(12, 0, 6)))[0]; clapDetector(lamp, Math.PI);
  bench(vil.root, -8, 6.5, Math.PI); hydrant(vil.root, 5.5, 4.6);
  const bed = new Bedroom(root, BR), sw = new Stairwell(root, SW), ki = new Kitchen(root, KI);
  // anniversaire (jardin), mariage (arche fleurie), avis de recherche
  const partyG = party(); partyG.position.set(-34, groundH(-34, -9) + 0.2, -9); vil.root.add(partyG);
  const arch = new THREE.Group(); arch.position.set(36, groundH(36, -9) + 0.2, -9.5); vil.root.add(arch);
  { const wm = M("#fbf8f2", 0.5, {}, "archW"); const a = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.07, 10, 40, Math.PI), wm); a.position.y = 1.4; arch.add(a); for (const s of [-1, 1]) box(arch, 0.12, 1.4, 0.12, wm, s * 1.5, 0.7, 0);
    for (let i = 0; i < 26; i++) { const an = (i / 25) * Math.PI, f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), M(["#f2b8c8", "#ffffff", "#e85a8a", "#f6e0a0"][i % 4], 0.6, {}, "archF")); f.position.set(Math.cos(an) * 1.5, 1.4 + Math.sin(an) * 1.5, 0.05 * (i % 2)); arch.add(f); }
    box(arch, 4.2, 0.02, 1.2, M("#e8e0d0", 0.9, {}, "archTapis"), 0, 0.01, 2.2); }
  const poster = new THREE.Group(); poster.position.set(-24, groundH(-24, 6.6) + 0.2, 6.6); poster.rotation.y = Math.PI; vil.root.add(poster);
  { const wd = M("#8a5a3a", 0.7, {}, "pBoard"); box(poster, 0.12, 2.4, 0.12, wd, -0.7, 1.2, 0); box(poster, 0.12, 2.4, 0.12, wd, 0.7, 1.2, 0); box(poster, 1.7, 1.3, 0.06, wd, 0, 1.75, 0);
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.2), new THREE.MeshStandardMaterial({ map: posterTex(), roughness: 0.85 })); pm.position.set(0, 1.75, 0.04); pm.rotation.z = 0.03; poster.add(pm);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.4), M("#f6f2e8", 0.9, {}, "pNote")); p2.position.set(0.55, 2.1, 0.035); p2.rotation.z = -0.1; poster.add(p2); }
  // cinéma (sous le terrain) : écran « FIN », rangées de fauteuils rouges, lumière bleutée de l'écran
  const cine = new THREE.Group(); cine.position.copy(CI); root.add(cine);
  { const dark = M("#1a1820", 0.9, {}, "cineW"), seatM = M("#a8262e", 0.7, { sheen: 1, sheenColor: new THREE.Color("#ff8a80") }, "cineS");
    box(cine, 14, 0.1, 14, M("#2a1a22", 0.9, {}, "cineF"), 0, -0.05, 0); box(cine, 14, 6, 0.2, dark, 0, 3, -6); box(cine, 0.2, 6, 14, dark, -7, 3, 0); box(cine, 0.2, 6, 14, dark, 7, 3, 0); box(cine, 14, 0.2, 14, dark, 0, 6, 0); box(cine, 14, 6, 0.2, dark, 0, 3, 6);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.9), new THREE.MeshStandardMaterial({ map: screenTex(), emissive: "#ffffff", emissiveMap: screenTex(), emissiveIntensity: 1.3 })); scr.position.set(0, 3, -5.85); cine.add(scr);
    for (let r = 0; r < 4; r++) for (let c = -4; c <= 4; c++) { const sg = new THREE.Group(); sg.position.set(c * 0.75, r * 0.3, 0.2 + r * 1.1); cine.add(sg); box(sg, 0.62, 0.42, 0.55, seatM, 0, 0.21, 0); box(sg, 0.62, 0.7, 0.12, seatM, 0, 0.6, 0.27); if (r) box(cine, 7, 0.3 * r, 1.1, M("#2a1a22", 0.9, {}, "cineF"), 0, 0.15 * r - 0.0, 0.2 + r * 1.1 - 0.05).scale.y = 1; }
    const sl = new THREE.PointLight("#9ab8ff", 14, 14, 1.2); sl.position.set(0, 3, -4.5); cine.add(sl); const sl2 = new THREE.PointLight("#ffb888", 4, 10, 1.4); sl2.position.set(0, 1.2, -3.5); cine.add(sl2); }
  // pièce vue de l'intérieur (« chaque pièce ») + extérieur nocturne derrière la fenêtre
  const ro = new Room(root, RO, 0, "salon"); const roOut = new THREE.Group(); roOut.position.copy(RO); root.add(roOut);
  { box(roOut, 20, 0.1, 12, M("#3f6a3a", 0.9, {}, "roG"), 0, -0.05, 8.4); box(roOut, 16, 6, 0.3, M("#c8b48e", 0.85, {}, "roHouse"), 0, 3, 11); for (let i = -3; i <= 3; i++) box(roOut, 0.08, 0.8, 0.08, M("#efe8dc", 0.6, {}, "roFence"), i * 0.9, 0.4, 5.2); box(roOut, 6.4, 0.08, 0.06, M("#efe8dc", 0.6, {}, "roFence"), 0, 0.65, 5.2);
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: "#1e3270", fog: false })); sky.position.set(0, 8, 11.2); sky.rotation.y = Math.PI; roOut.add(sky);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.6 + hash(i, 3) * 0.3, 10, 8), M("#2e5a34", 0.9, {}, "roBush")); b.position.set(-5 + i * 2 + hash(i, 4), 0.4, 6 + hash(i, 5) * 2); roOut.add(b); } }
  const moonRO = new THREE.DirectionalLight("#7a9aff", 0); moonRO.position.copy(RO).add(V(-3, 6, 9)); moonRO.target.position.copy(RO).add(V(0, 1, 3)); root.add(moonRO, moonRO.target);
  const hat = hatProp(); hat.visible = false; root.add(hat);
  const burst = new Burst(); root.add(burst.root); const fx = new Fx3D(); root.add(fx.root);
  // faisceau de la lampe torche : lumière + cône lumineux additif
  const beam = new THREE.SpotLight("#fff2d0", 0, 14, 0.32, 0.6, 1.2); root.add(beam, beam.target);
  const cg = new THREE.CylinderGeometry(0.03, 0.75, 4, 24, 1, true).translate(0, -2, 0).rotateX(-Math.PI / 2);
  const cone = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ map: ctex("cbeam", 8, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,240,200,0.0)"); gr.addColorStop(0.05, "rgba(255,240,200,0.35)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  cone.visible = false; root.add(cone);
  // lumière éblouissante du plan final (jamais visible elle-même : derrière la caméra)
  const dazzle = new THREE.SpotLight("#fff8ec", 0, 16, 0.5, 0.5, 1); root.add(dazzle, dazzle.target);
  return { root, vil, actors, bed, sw, ki, ro, roOut, cine, fx, burst, hat, poster, partyG, arch, beam, cone, moonRO, dazzle };
};

const gy = (x: number, z: number) => groundH(x, z) + 0.21;
const put = (w: World, k: string, x: number, z: number, yaw: number, t: number, p: Pose = {}, y?: number) => { const a = w.actors[k]; a.root.visible = true; a.root.rotation.set(0, 0, 0); a.root.position.set(x, y ?? gy(x, z), z); a.pose(t, { yaw, ...p }); return a; };
const walkTo = (w: World, k: string, x0: number, z0: number, x1: number, z1: number, u: number, t: number, p: Pose = {}, sp = 1.3, y?: number) => put(w, k, x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, Math.atan2(x1 - x0, z1 - z0), t, { walk: sp, ...p }, y);
const head = (a: Actor) => { a.root.updateMatrixWorld(true); return a.neck.localToWorld(V(0, 0.75, 0)); };
/** torche : allume le faisceau depuis la lampe tenue par le héros */
const torchOn = (w: World, a: Actor, k = 1) => { const tg = a.torch!; tg.visible = true; a.root.updateMatrixWorld(true); const tip = tg.localToWorld(V(0, 0, 1.55)), fw = tg.localToWorld(V(0, 0, 4)).sub(tip).normalize();
  w.beam.position.copy(tip); w.beam.target.position.copy(tip).addScaledVector(fw, 5); w.beam.intensity = 40 * k; w.cone.visible = k > 0.01; w.cone.position.copy(tip); w.cone.lookAt(tip.clone().add(fw)); (w.cone.material as THREE.MeshBasicMaterial).opacity = k; };
/** garçon allongé (rot 0) → redressé (rot 1) dans son lit ; pivot aux hanches */
const inBed = (w: World, t: number, rise: number, p: Pose = {}) => { const a = w.actors.heroPJ, b = w.bed.bed; a.root.visible = true; a.pose(t, { noBlink: true, ...p });
  const th = -Math.PI / 2 + rise * 1.15, hH = 0.4, hip = V(b.x, BR.y + 0.76, b.z + 0.57 - hH); a.root.rotation.set(th, 0, 0);
  a.root.position.set(hip.x, hip.y - hH * Math.cos(th), hip.z - hH * Math.sin(th)); return a; };
const HB = () => V(BR.x - 2.3 + 0.75, BR.y + 0.9, BR.z - 2.2 + 1.15 - 0.55);
const BH = () => V(BR.x - 2.3 + 0.75, BR.y, BR.z - 2.2 + 1.15);   // pied de la tête du lit (repère caméra)
const SWD = () => SW.clone().add(V(-4.43, 2.8, 0.1));                   // porte des parents (seuil)

const SHOTS: Shot[] = [
  // 1 — travelling (départ plus bas que Le Facteur) jusqu'au héros qui marche, panneau d'interdiction au bord de la route ; fin de 3/4 face
  { w: "Dans cette ville", place: "day", focus: [V(-1, 0, 4), 30], cam: (w, u) => { const e = gl(u), P = new THREE.CatmullRomCurve3([V(-46, 13, 1.0), V(-26, 6.5, 1.4), V(-11, 2.6, 2.2), V(-4.4, 1.35, 2.6)]).getPoint(e);
      return { P, T: L(V(6, 1, 3), V(-0.6, 1.2, 5.0), sm(cl((u - 0.1) / 0.9))), fov: 46 - 4 * e }; },
    st: (w, u, t) => { const a = walkTo(w, "hero", 2.2, 5.5, -1.0, 5.35, u, t, { expr: ex(u, [[0, "neutral"], [0.6, "worried"]]), headYaw: u > 0.7 ? -0.5 : 0 }, 1.1); void a;
      for (const [k, x, z, d] of [["v1", -16, 5.3, 1], ["v2", 10, -5.6, -1], ["v8", -30, -5.5, 1], ["v3", 18, 5.6, -1], ["v6", -40, 5.4, 1]] as [string, number, number, number][]) walkTo(w, k, x, z, x + d * 4, z, u, t, { expr: "smile" });
      return V(-1.0 + (1 - u) * 3, 1.2, 5.4); } },
  // 2 — chaque nuit : léger zoom vers le héros allongé, yeux ouverts
  { w: "Mais chaque nuit", place: "room", cam: (w, u) => G(HB().add(V(1.6, 1.15, 1.7)), HB().add(V(1.2, 0.9, 1.25)), HB().add(V(0, -0.05, 0.15)), HB().add(V(0, 0, 0.1)), 42, u, 38),
    st: (w, u, t) => { inBed(w, t, 0, { expr: ex(u, [[0, "neutral"], [0.55, "worried"]]), headYaw: Math.sin(t) * 0.1 }); w.bed.setLamp(0); return HB(); } },
  // 3 — j'entends la même chose. CLAP : plus proche, lampe allumée, yeux qui s'ouvrent grand
  { w: "j'entends la meme", place: "room", cam: (w, u) => G(HB().add(V(0.95, 0.7, 0.95)), HB().add(V(0.75, 0.6, 0.75)), HB().add(V(0, -0.02, 0.05)), HB().add(V(0, 0, 0.05)), 38, u, 34),
    st: (w, u, t) => { const c = CLAPS[0]; inBed(w, t, 0, { expr: et(t, [[0, "worried"], [c - 0.05, "shock"]]), headPitch: 0.1, headYaw: t > c ? 0.3 : 0 }); w.bed.setLamp(sm((u - 0.1) / 0.3));
      if (w.cam) w.burst.set(HB().add(V(0, 0.15, 0)), w.cam, pulse(t, [c], 0.25), t, 0.32); return HB(); },
    fx: (u, t) => ({ shake: pulse(t, CLAPS, 0.07) * 1.1 }) },
  // 4 — CLAP, CLAP. Comment c'est possible ? : il se redresse dans son lit
  { w: "clap clap comment", place: "room", cam: (w, u) => G(HB().add(V(1.3, 0.55, 1.5)), HB().add(V(1.05, 0.7, 1.2)), HB().add(V(0, 0.05, 0.2)), HB().add(V(0, 0.35, 0.45)), 42, u, 38),
    st: (w, u, t) => { const k = sm((u - 0.15) / 0.45); inBed(w, t, k, { expr: ex(u, [[0, "shock"], [0.45, "scared"], [0.75, "suspicious"]]), headYaw: Math.sin(t * 2.4) * 0.35 * k }); w.bed.setLamp(1);
      if (w.cam) w.burst.set(HB().add(V(0, 0.15 + k * 0.35, 0.4 * k)), w.cam, pulse(t, CLAPS, 0.2), t, 0.32); return HB().add(V(0, k * 0.35, 0.4 * k)); },
    fx: (u, t) => ({ shake: pulse(t, CLAPS, 0.07) * 1.1, speed: pulse(t, CLAPS, 0.08) * 0.4 }) },
  // 5 — Ici, personne ne tape dans ses mains. Ni aux anniversaires : les invités lèvent les mains sans les claquer
  { w: "Ici personne", place: "day", focus: [V(-34, 0, -9), 12], cam: (w, u) => G(V(-31.2, 2.4, -3.2), V(-32.0, 1.9, -4.0), V(-34, 1.3, -9), V(-34, 1.4, -9.2), 46, u, 42),
    st: (w, u, t) => { w.partyG.visible = true; const up = sm((u - 0.35) / 0.25);
      for (const [k, x, z, yaw, e] of [["v1", -35.6, -8.5, 1.3, "smile"], ["v4", -32.4, -8.4, -1.3, "happy"], ["v5", -34.6, -10.1, 0.4, "happy"], ["fille", -33.4, -10.0, -0.3, "smile"], ["v2", -35.9, -9.9, 0.8, "smile"]] as [string, number, number, number, Expr][])
        put(w, k, x, z, yaw, t, { expr: up > 0.5 ? "happy" : e, armsUp: up * (0.82 + 0.05 * Math.sin(t * 5 + x)) });
      w.fx.confetti(V(-34, 2.6, -9), t - TW("anniversaires"), 1.8); return V(-34, 1.3, -9); } },
  // 6 — ni aux mariages : les mariés et les invités lèvent les mains, sans claquer
  { w: "ni aux mariages", place: "day", focus: [V(36, 0, -9), 12], cam: (w, u) => G(V(38.4, 1.7, -2.6), V(37.2, 1.7, -3.4), V(36, 1.6, -9.4), V(36, 1.6, -9.4), 44, u, 40),
    st: (w, u, t) => { w.arch.visible = true; const up = sm(u / 0.3);
      put(w, "mariee", 35.5, -9.2, 0.15, t, { expr: "happy", armsUp: up * 0.85 }); put(w, "marie", 36.5, -9.2, -0.15, t, { expr: "smile", armsUp: up * 0.8 });
      for (const [k, x, z] of [["v3", 33.9, -8.6], ["v6", 38.1, -8.6], ["v8", 33.3, -9.6], ["v7", 38.7, -9.6]] as [string, number, number][]) put(w, k, x, z, (x < 36 ? 1 : -1) * 0.9, t, { expr: "smile", armsUp: up * (0.75 + 0.1 * Math.sin(t * 4 + x)) });
      w.fx.sparkle(V(36, 3.1, -9.5), t - TW("mariages"), 1.2, 8, 0.2); return V(36, 1.5, -9.2); } },
  // 7 — ni même à la fin d'un film : cinéma, le héros parmi les spectateurs, mains levées
  { w: "ni meme a la fin", place: "cinema", cam: (w, u) => G(CI.clone().add(V(-2.4, 2.4, -3.9)), CI.clone().add(V(-1.4, 2.2, -3.5)), CI.clone().add(V(0, 1.5, 1.6)), CI.clone().add(V(0, 1.5, 1.5)), 40, u, 36),
    st: (w, u, t) => { const up = sm((u - 0.3) / 0.3);
      for (const [k, c, r, e] of [["hero", 0, 1, "suspicious"], ["v1", -1, 1, "smile"], ["v5", 1, 1, "happy"], ["v2", -2, 2, "smile"], ["v4", 2, 2, "happy"], ["v7", 0, 2, "smile"], ["v3", 1, 3, "smile"], ["v6", -1, 3, "neutral"]] as [string, number, number, Expr][]) {
        const p = CI.clone().add(V(c * 0.75, r * 0.3 + 0.42, 0.2 + r * 1.1 - 0.05)); const a = put(w, k, p.x, p.z, Math.PI, t, { sit: true, expr: k === "hero" ? ex(u, [[0, "neutral"], [0.5, "suspicious"]]) : e, armsUp: up * (k === "hero" ? 0.7 : 0.8), headYaw: k === "hero" ? -0.3 * up : 0 }, p.y + 0.45);
        void a; }
      return CI.clone().add(V(0, 1.3, 1.3)); } },
  // 8 — souvenir en gris : l'homme au chapeau tape dans ses mains… et disparaît dans un nuage de poussière, son chapeau tombe
  { w: "Le dernier qui", place: "day", focus: [V(-50, 0, 5), 12], cam: (w, u) => G(V(-47.4, 1.5, 9.8), V(-48.2, 1.45, 9.2), V(-50, 1.35, 5.4), V(-50, 1.3, 5.4), 42, u, 38),
    st: (w, u, t) => { const td = TW("disparu"), gone = t >= td;
      if (!gone) { const k = Math.abs(Math.sin(t * 10)); put(w, "chapeau", -50, 5.4, 0.2, t, { expr: "happy", armL: -1.5, armR: -1.5 }); const c = w.actors.chapeau; c.lArm.rotation.z = -0.45 + k * 0.35; c.rArm.rotation.z = 0.45 - k * 0.35; }
      else { w.hat.visible = true; const a = cl((t - td) / 0.45); w.hat.position.set(-50 + a * 0.15, gy(-50, 5.4) + 1.95 * (1 - a * a) + 0.02, 5.4 + a * 0.2); w.hat.rotation.set(a * 1.4, 0, a * 0.6); w.fx.dust(V(-50, gy(-50, 5.4) + 0.4, 5.4), t - td, V(0, 0, 0.3), 10); }
      for (const [k, x, z, yaw] of [["v1", -51.6, 6.6, 2.2], ["v2", -52.6, 4.9, 1.2], ["v7", -51.0, 3.8, 0.9]] as [string, number, number, number][]) put(w, k, x, z, yaw, t, { expr: gone ? "shock" : "worried", cover: gone ? 0.6 : 0 });
      return V(-50, 1.2, 5.4); }, fx: () => ({ grey: true }) },
  // 9 — …il y a six ou sept ans : zoom sur l'avis de recherche (couleurs normales)
  { w: "il y a six", place: "day", focus: [V(-24, 0, 6.6), 8], cam: (w, u) => G(V(-24.2, 1.95, 3.4), V(-24.05, 1.92, 4.9), V(-24, 1.86, 6.6), V(-24, 1.88, 6.6), 40, u, 36), st: () => V(-24, 1.9, 6.6) },
  // 10 — en gris : la petite fille ramasse le chapeau
  { w: "Personne ne l'a jamais", place: "day", focus: [V(-50, 0, 5), 10], cam: (w, u) => G(V(-47.6, 1.45, 9.0), V(-48.0, 1.35, 8.5), V(-50, 0.6, 5.7), V(-50, 0.8, 5.7), 40, u, 36),
    st: (w, u, t) => { const k = sm((u - 0.2) / 0.4), f = put(w, "fille", -50.2, 5.9, Math.PI - 0.3, t, { expr: ex(u, [[0, "sad"], [0.6, "worried"]]), lean: (1 - Math.abs(2 * k - 1)) * 0.5, reach: k > 0.1 ? 0.6 : 0 });
      w.hat.visible = true; if (k < 0.5) { w.hat.position.set(-49.85, gy(-50, 5.4) + 0.02, 5.6); w.hat.rotation.set(1.4, 0, 0.6); } else { f.root.updateMatrixWorld(true); const h = f.handR(); w.hat.position.copy(h).add(V(0, -0.05, 0)); w.hat.rotation.set(0.3, 0, 0.2); }
      return V(-50, 0.8, 5.7); }, fx: () => ({ grey: true }) },
  // 11 — Alors j'ai décidé… : il se lève, debout à côté du lit, regard déterminé (contre-plongée qui monte)
  { w: "Alors j'ai decide", place: "room", cam: (w, u) => G(BH().add(V(1.9, 0.55, 2.3)), BH().add(V(1.7, 0.9, 1.9)), BH().add(V(1.2, 1.05, 0.9)), BH().add(V(1.2, 1.15, 0.9)), 44, u, 40),
    st: (w, u, t) => { w.bed.setLamp(1); put(w, "heroPJ", BH().x + 1.2, BH().z + 0.9, 0.9, t, { expr: ex(u, [[0, "worried"], [0.35, "focus"]]), headPitch: -0.05 }, BR.y); if (w.cam) w.fx.sparkle(BH().add(V(1.2, 1.3, 0.9)), t - TW("decide"), 0.35, 4, 0.12); return BH().add(V(1.2, 1.1, 0.9)); } },
  // 12 — À minuit, j'ai pris ma lampe torche : il attrape la lampe sur la table de chevet (réveil, livres)
  { w: "A minuit", place: "room", cam: (w, u) => { const s = w.bed.stand; return G(s.clone().add(V(1.5, 0.75, 0.55)), s.clone().add(V(1.25, 0.65, 0.45)), s.clone().add(V(0, 0.2, 0.1)), s.clone().add(V(0.15, 0.35, 0.2)), 44, u, 40); },
    st: (w, u, t) => { w.bed.setLamp(1); const s = w.bed.stand, k = sm((u - 0.25) / 0.35), grab = u > 0.6; const a = put(w, "heroPJ", s.x + 0.25, s.z + 0.8, -2.85, t, { expr: grab ? "focus" : "suspicious", armR: -1.1 - k * 0.5, headPitch: 0.3 }, BR.y);
      w.bed.torch.visible = !grab; a.torch!.visible = grab; return s.clone().add(V(0.1, 0.1, 0.1)); } },
  // 13 — J'ai fouillé chaque rue : nuit américaine, torche allumée, il regarde des deux côtés
  { w: "J'ai fouille chaque rue", place: "night", focus: [V(-12, 0, 5), 14], cam: (w, u) => G(V(-9.4, 1.25, 2.4), V(-8.8, 1.3, 2.8), V(-13, 1.15, 5.4), V(-11.2, 1.15, 5.4), 46, u, 42),
    st: (w, u, t) => { const a = walkTo(w, "heroPJ", -15, 5.4, -11, 5.4, u, t, { expr: "suspicious", armR: -1.35, headYaw: Math.sin(u * Math.PI * 2) * 0.7 }, 0.9); a.root.rotation.y += Math.sin(u * Math.PI * 2) * 0.35; torchOn(w, a); return V(-13 + u * 4, 1.1, 5.4); } },
  // 14 — chaque maison : autre angle, il éclaire une façade
  { w: "chaque maison", place: "night", focus: [V(13, 0, -7), 14], cam: (w, u) => G(V(10.4, 1.0, -2.4), V(10.9, 1.05, -2.9), V(14.2, 1.7, -9.5), V(14.4, 1.9, -9.6), 46, u),
    st: (w, u, t) => { const a = put(w, "heroPJ", 12.6, -6.6, Math.PI - 0.35 + Math.sin(t * 2) * 0.12, t, { expr: ex(u, [[0, "suspicious"], [0.5, "susR"]]), armR: -1.7 }); torchOn(w, a); return V(12.6, 1.1, -6.6); } },
  // 15 — chaque pièce : caméra dans une pièce, il regarde par la fenêtre depuis dehors, torche braquée
  { w: "chaque piece", place: "room", cam: (w, u) => G(RO.clone().add(V(0.9, 1.4, -0.6)), RO.clone().add(V(0.6, 1.45, 0.0)), RO.clone().add(V(0, 1.45, 2.4)), RO.clone().add(V(0, 1.45, 2.4)), 44, u, 40),
    st: (w, u, t) => { w.ro.setCurtains(0); w.moonRO.intensity = 2.4; const a = put(w, "heroPJ", RO.x + 0.1, RO.z + 3.0, Math.PI, t, { expr: ex(u, [[0, "suspicious"], [0.5, "susL"]]), armR: -1.45, headYaw: Math.sin(t * 2.5) * 0.25 }, RO.y); torchOn(w, a, 0.8); return RO.clone().add(V(0, 1.4, 3.0)); } },
  // 16 — Silence. Même le détecteur de claps du lampadaire dormait : la torche remonte vers le détecteur (Zzz)
  { w: "Silence", place: "night", focus: [V(12, 0, 5), 12], cam: (w, u) => G(V(9.6, 0.8, 1.8), V(10.2, 1.2, 2.6), V(10.9, 1.1, 4.6), V(12, 3.2, 5.8), 48, u, 44),
    st: (w, u, t) => { const k = sm((u - 0.3) / 0.4); const a = put(w, "heroPJ", 10.8, 4.6, 0.75, t, { expr: ex(u, [[0, "suspicious"], [0.7, "neutral"]]), armR: -1.4 - k * 1.0, headPitch: -0.45 * k }); torchOn(w, a); return V(11, 1.1 + 2 * k, 5); } },
  // 17 — Et là, je l'ai entendu. CLAP ! : gros plan, il écarquille les yeux, traits de surprise
  { w: "Et la je", place: "night", focus: [V(11, 0, 5), 8], cam: (w, u) => G(V(9.6, 1.45, 3.1), V(9.9, 1.42, 3.5), V(10.8, 1.38, 4.6), V(10.8, 1.38, 4.6), 38, u, 32),
    st: (w, u, t) => { const c = TW("clap", 3), a = put(w, "heroPJ", 10.8, 4.6, 0.75 + (t > c ? -0.4 : 0), t, { expr: et(t, [[0, "neutral"], [c - 0.06, "shock"]]), armR: -1.2, headYaw: t > c ? -0.3 : 0 }); torchOn(w, a, 0.6);
      if (w.cam) w.burst.set(head(a), w.cam, sm((t - c) / 0.15), t, 0.36); return head(a).add(V(0, -0.15, 0)); },
    fx: (u, t) => ({ shake: pulse(t, CLAPS, 0.07) * 1.3, speed: pulse(t, CLAPS, 0.1) * 0.7 }) },
  // 18 — Les claps ! J'ai suivi le bruit : il court vers la caméra (travelling arrière)
  { w: "Les claps", place: "night", focus: [V(0, 0, 5), 16], cam: (w, u) => G(V(1.2, 1.1, 5.2), V(-3.8, 1.0, 5.3), V(6, 1.0, 5.4), V(1, 0.9, 5.4), 44, u),
    st: (w, u, t) => { const a = walkTo(w, "heroPJ", 7.5, 5.4, 1.8, 5.4, u, t, { expr: "focus", armR: -1.2, lean: 0.15 }, 2.2); torchOn(w, a, 0.7); w.fx.dust(a.root.position.clone(), (u % 0.5) * 2, V(1, 0, 0), 3); return a.root.position.clone().add(V(0, 1, 0)); },
    fx: () => ({ speed: 0.55 }) },
  // 19 — De plus en plus près : profil, travelling latéral
  { w: "De plus en plus", place: "night", focus: [V(-4, 0, -5), 16], cam: (w, u) => G(V(-1.0, 1.0, -1.2), V(-4.2, 1.0, -1.4), V(-1.2, 0.9, -5.5), V(-4.4, 0.9, -5.5), 44, u),
    st: (w, u, t) => { const a = walkTo(w, "heroPJ", 0.2, -5.5, -5.6, -5.5, u, t, { expr: "scared", armR: -1.2, lean: 0.18 }, 2.3); torchOn(w, a, 0.7); return a.root.position.clone().add(V(0, 1, 0)); },
    fx: () => ({ speed: 0.5 }) },
  // 20 — Ça venait de chez moi : il s'arrête devant sa maison et la regarde (contre-plongée, fenêtre du haut allumée)
  { w: "Ca venait de chez", place: "night", focus: [V(0, 0, -10), 16], cam: (w, u) => G(V(-1.9, 1.0, -3.6), V(-1.5, 1.1, -4.1), V(0.2, 2.3, -12), V(0.1, 3.0, -12), 48, u, 44),
    st: (w, u, t) => { const a = put(w, "heroPJ", -0.5, -6.4, Math.PI - 0.15, t, { expr: ex(u, [[0, "worried"], [0.5, "scared"]]), armR: -0.5, headPitch: -0.3 }); torchOn(w, a, 0.4); return V(-0.5, 1.1, -6.4); } },
  // 21 — Je suis entré. CLAP, CLAP, CLAP : dans l'entrée, la porte s'ouvre, il entre ; tremblement sur chaque CLAP
  { w: "Je suis entre", place: "room", cam: (w, u) => G(SW.clone().add(V(1.3, 1.35, 0.9)), SW.clone().add(V(1.5, 1.3, 0.8)), SW.clone().add(V(4.3, 1.1, 0.3)), SW.clone().add(V(3.9, 1.1, 0.3)), 46, u, 42),
    st: (w, u, t) => { const fd = w.sw.frontDoor.children[0]; const o = sm(u / 0.3); if (fd) fd.rotation.y = -o * 1.3;
      const a = walkTo(w, "heroPJ", SW.x + 4.9, SW.z + 0.3, SW.x + 3.95, SW.z + 0.2, sm(u / 0.5), t, { expr: et(t, [[0, "worried"], [CLAPS[4] - 0.05, "shock"], [CLAPS[6] + 0.3, "scared"]]), armR: -0.9, headPitch: t > CLAPS[4] ? -0.25 : 0 }, 1.0, SW.y);
      torchOn(w, a, 0.35); if (w.cam) w.burst.set(head(a), w.cam, pulse(t, CLAPS, 0.2), t, 0.34); return a.root.position.clone().add(V(0, 1, 0)); },
    fx: (u, t) => ({ shake: pulse(t, CLAPS, 0.07) * 1.2 }) },
  // 22 — Ça venait d'en haut : caméra en haut de l'escalier, le héros en bas, tout petit
  { w: "Ca venait d'en haut", place: "room", cam: (w, u) => G(SW.clone().add(V(-2.2, 4.9, -0.4)), SW.clone().add(V(-1.8, 4.6, -0.5)), SW.clone().add(V(3.4, 0.6, -0.3)), SW.clone().add(V(3.4, 0.8, -0.4)), 46, u, 40),
    st: (w, u, t) => { const a = put(w, "heroPJ", SW.x + 3.5, SW.z - 0.3, -1.6, t, { expr: "scared", headPitch: -0.45, armR: -1.9 }, SW.y); torchOn(w, a, 0.5); return SW.clone().add(V(3.5, 0.9, -0.3)); } },
  // 23 — J'ai pris l'escalier pour prévenir mes parents : il monte, caméra qui le suit de côté
  { w: "J'ai pris l'escalier", place: "room", cam: (w, u) => { const p = w.sw.stepAt(cl(u * 0.9)); return G(p.clone().add(V(1.0, 1.1, 2.5)), p.clone().add(V(0.4, 1.1, 2.4)), p.clone().add(V(0, 1.15, 0)), p.clone().add(V(-0.2, 1.25, 0)), 46, 0.5); },
    st: (w, u, t) => { const p = w.sw.stepAt(cl(u * 0.95)); const a = put(w, "heroPJ", p.x, p.z, -Math.PI / 2, t, { walk: 1.1, expr: ex(u, [[0, "worried"], [0.6, "focus"]]), armR: -1.0 }, p.y); torchOn(w, a, 0.5); return p.clone().add(V(0, 1, 0)); } },
  // 24 — mais plus je m'approchais… plus c'était fort : il avance sur le palier vers la porte (en pied)
  { w: "mais plus je", place: "room", cam: (w, u) => G(SWD().add(V(3.6, 1.2, 1.1)), SWD().add(V(3.0, 1.15, 1.0)), SWD().add(V(0, 1.0, 0)), SWD().add(V(0, 1.0, 0)), 46, u, 42),
    st: (w, u, t) => { const a = walkTo(w, "heroPJ", SWD().x + 2.8, SWD().z + 0.1, SWD().x + 0.9, SWD().z + 0.05, sm(u), t, { expr: ex(u, [[0, "worried"], [0.5, "scared"]]), armR: -0.8 }, 0.9, SWD().y); torchOn(w, a, 0.4); return a.root.position.clone().add(V(0, 1, 0)); } },
  // 25 — CLAP, CLAP, CLAP : plan large en pied devant la porte, léger tremblement
  { w: "clap clap clap ca venait", place: "room", cam: (w, u) => G(SWD().add(V(2.9, 1.9, -0.9)), SWD().add(V(2.7, 1.7, -0.7)), SWD().add(V(0.4, 1.0, 0.1)), SWD().add(V(0.4, 1.0, 0.1)), 46, u, 44),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 0.9, SWD().z + 0.05, -Math.PI / 2, t, { expr: "shock", armR: -0.7, cover: pulse(t, CLAPS, 0.1) * 0.3 }, SWD().y); torchOn(w, a, 0.3); if (w.cam) w.burst.set(head(a), w.cam, pulse(t, CLAPS, 0.2), t, 0.34); w.sw.leak.emissiveIntensity = 2.5 + pulse(t, CLAPS, 0.08) * 4; return SWD().add(V(0.9, 1, 0)); },
    fx: (u, t) => ({ shake: pulse(t, CLAPS, 0.07) * 1.0 }) },
  // 26 — Ça venait de la chambre de papa et maman : il lève la main vers la pancarte « PAPA ❤ MAMAN »
  { w: "Ca venait de la chambre", place: "room", cam: (w, u) => G(SWD().add(V(2.5, 1.6, 1.15)), SWD().add(V(2.2, 1.6, 0.95)), SWD().add(V(0.35, 1.4, 0)), SWD().add(V(0.3, 1.45, 0)), 44, u, 40),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 0.75, SWD().z - 0.1, -Math.PI / 2 + 0.2, t, { expr: ex(u, [[0, "worried"], [0.55, "suspicious"]]), point: sm((u - 0.2) / 0.3) * 1.2 - 0.4, headPitch: -0.1 }, SWD().y); a.torch!.visible = false; w.cone.visible = false; w.beam.intensity = 0; return SWD().add(V(0.3, 1.5, 0)); } },
  // 27 — J'ai collé mon oreille contre la porte. CLAP, CLAP : profil, oreille contre la porte ; sur les CLAP, yeux écarquillés + tremblement
  { w: "J'ai colle mon oreille", place: "room", cam: (w, u) => G(SWD().add(V(0.9, 1.3, 1.45)), SWD().add(V(0.8, 1.25, 1.35)), SWD().add(V(0.35, 1.15, 0)), SWD().add(V(0.35, 1.15, 0)), 46, u, 42),
    st: (w, u, t) => { const k = sm(u / 0.35), c = TW("clap", 10); const a = put(w, "heroPJ", SWD().x + 0.42 - k * 0.0, SWD().z + 0.05, -Math.PI / 2 + Math.PI / 2 * k * 0.9, t, { expr: et(t, [[0, "focus"], [c - 0.05, "shock"]]), lean: k * 0.15, headYaw: 0, armL: -1.3 * k }, SWD().y);
      if (w.cam) w.burst.set(head(a), w.cam, sm((t - c) / 0.12), t, 0.34); return head(a); },
    fx: (u, t) => ({ shake: pulse(t, CLAPS, 0.07) * 1.1 }) },
  // 28 — J'ai frappé : il frappe à la porte (3/4)
  { w: "J'ai frappe", place: "room", cam: (w, u) => G(SWD().add(V(2.6, 1.5, -1.25)), SWD().add(V(2.35, 1.45, -1.05)), SWD().add(V(0.5, 1.15, 0)), SWD().add(V(0.5, 1.15, 0)), 42, u, 38),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 0.7, SWD().z, -Math.PI / 2, t, { expr: "focus", knock: true }, SWD().y); return head(a); } },
  // 29 — Et ça s'est arrêté. Silence. : plus près du visage
  { w: "Et ca s'est arrete", place: "room", cam: (w, u) => G(SWD().add(V(2.5, 1.42, 0.95)), SWD().add(V(2.2, 1.4, 0.75)), SWD().add(V(0.7, 1.25, 0)), SWD().add(V(0.7, 1.27, 0)), 36, u, 32),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 0.7, SWD().z, -Math.PI / 2 + 0.25, t, { expr: ex(u, [[0, "neutral"], [0.45, "worried"]]), headYaw: Math.sin(t * 1.5) * 0.15, headPitch: 0.05 }, SWD().y); w.sw.leak.emissiveIntensity = 1.2; return head(a); } },
  // 30 — Puis ça a recommencé. Plus vite ! : yeux encore plus écarquillés + tremblement rapide
  { w: "Puis ca a recommence", place: "room", cam: (w, u) => G(SWD().add(V(2.3, 1.38, -0.85)), SWD().add(V(1.95, 1.36, -0.65)), SWD().add(V(0.7, 1.27, 0)), SWD().add(V(0.7, 1.27, 0)), 34, u, 28),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 0.7, SWD().z, -Math.PI / 2 - 0.25, t, { expr: ex(u, [[0, "scared"], [0.5, "shock"]]) }, SWD().y); w.sw.leak.emissiveIntensity = 2.5 + Math.max(0, Math.sin(t * 22)) * 3;
      if (w.cam) w.burst.set(head(a), w.cam, sm((u - 0.5) / 0.1), t, 0.34); return head(a); },
    fx: (u, t) => ({ shake: u > 0.3 ? 0.35 + 0.45 * Math.max(0, Math.sin(t * 22)) : 0, speed: u > 0.5 ? 0.35 : 0 }) },
  // 31 — « Maman ! Papa ! Vous avez entendu les claps ? » : il parle à la porte (3/4)
  { w: "Maman Papa", place: "room", cam: (w, u) => G(SWD().add(V(2.75, 1.5, 1.2)), SWD().add(V(2.45, 1.45, 1.0)), SWD().add(V(0.55, 1.15, 0)), SWD().add(V(0.55, 1.15, 0)), 42, u, 38),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 0.75, SWD().z, -Math.PI / 2, t, { expr: "worried", talk: true, headPitch: -0.05 }, SWD().y); return head(a); } },
  // 32 — Ma mère a dit : « Non, mon chéri. : autre angle (contre-plongée de profil)
  { w: "Ma mere a dit", place: "room", cam: (w, u) => G(SWD().add(V(2.1, 0.5, -1.25)), SWD().add(V(1.95, 0.6, -1.05)), SWD().add(V(0.7, 1.3, 0)), SWD().add(V(0.7, 1.3, 0)), 46, u, 42),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 0.75, SWD().z, -Math.PI / 2, t, { expr: ex(u, [[0, "neutral"], [0.5, "suspicious"]]), headYaw: 0.1 }, SWD().y); return head(a); } },
  // 33 — Ça doit être le lave-vaisselle. N'entre pas. : plus proche, buste
  { w: "Ca doit etre", place: "room", cam: (w, u) => G(SWD().add(V(2.6, 1.4, 0.35)), SWD().add(V(2.3, 1.38, 0.25)), SWD().add(V(0.75, 1.25, 0)), SWD().add(V(0.75, 1.25, 0)), 34, u, 30),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 0.75, SWD().z, -Math.PI / 2 + 0.6, t, { expr: ex(u, [[0, "suspicious"], [0.6, "susL"]]), headYaw: -0.4 }, SWD().y); return head(a); } },
  // 34 — On n'a pas de lave-vaisselle : filtre « ancien », papa et maman font la vaisselle à la main
  { w: "On n'a pas de", place: "kitchen", cam: (w, u) => G(KI.clone().add(V(-2.1, 1.7, 1.7)), KI.clone().add(V(-1.7, 1.65, 1.4)), KI.clone().add(V(0.05, 1.2, -1.3)), KI.clone().add(V(0.05, 1.2, -1.3)), 46, u, 42),
    st: (w, u, t) => { put(w, "papa", KI.x + 0.45, KI.z - 1.15, 2.85, t, { expr: "smile", reach: 0.6 + 0.08 * Math.sin(t * 6), headYaw: -0.4 }, KI.y); put(w, "maman", KI.x - 0.35, KI.z - 1.15, 3.4, t, { expr: "happy", reach: 0.55 + 0.08 * Math.sin(t * 6 + 1), headYaw: 0.4 }, KI.y);
      w.fx.sparkle(KI.clone().add(V(0.05, 1.05, -1.6)), (t % 1.2), 0.25, 5, 0.08); return KI.clone().add(V(0.05, 1.2, -1.15)); }, fx: () => ({ sepia: true }) },
  // 35 — J'avais peur, mais il fallait que je sache : de face, buste ; peur → détermination
  { w: "J'avais peur", place: "room", cam: (w, u) => G(SWD().add(V(0.2, 1.35, 0.45)), SWD().add(V(0.2, 1.33, 0.35)), SWD().add(V(1.6, 1.2, 0)), SWD().add(V(1.6, 1.22, 0)), 48, u, 44),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 1.65, SWD().z, -Math.PI / 2 + 0.25, t, { expr: ex(u, [[0, "scared"], [0.45, "worried"], [0.7, "focus"]]), headPitch: u > 0.7 ? -0.08 : 0.05 }, SWD().y); return head(a); } },
  // 36 — J'ai attrapé la poignée : de face, il tend la main vers la poignée
  { w: "J'ai attrape la poignee", place: "room", cam: (w, u) => G(SWD().add(V(0.15, 1.2, -1.05)), SWD().add(V(0.15, 1.15, -0.95)), SWD().add(V(1.1, 1.05, 0.05)), SWD().add(V(1.1, 1.0, 0.05)), 48, u, 44),
    st: (w, u, t) => { const a = put(w, "heroPJ", SWD().x + 1.3, SWD().z + 0.05, -Math.PI / 2 + 0.15, t, { expr: "focus", armR: -1.45 * sm(u / 0.5), headPitch: 0.1 }, SWD().y); return head(a); } },
  // 37 — et j'ai ouvert la porte : caméra dans la chambre, la porte s'ouvre, le héros ébloui par une lumière très forte (source jamais visible) ; coupe nette
  { w: "et j'ai ouvert", place: "room", cam: () => ({ P: SWD().add(V(-1.6, 1.25, -0.25)), T: SWD().add(V(1.0, 1.2, 0.08)), fov: 42 }),
    st: (w, u, t) => { const o = sm((u - 0.05) / 0.35); w.sw.door.rotation.y = o * 1.45; const a = put(w, "heroPJ", SWD().x + 0.85, SWD().z + 0.05, -Math.PI / 2, t, { expr: o > 0.3 ? "shock" : "focus", armR: -1.4 + o * 0.4, cover: o > 0.5 ? (o - 0.5) * 0.9 : 0, lean: -o * 0.08 }, SWD().y);
      w.dazzle.position.copy(SWD().add(V(-1.9, 1.5, -0.3))); w.dazzle.target.position.copy(head(a)); w.dazzle.intensity = o * 45; return head(a); },
    fx: (u) => ({ dazzle: sm((u - 0.15) / 0.5) }) },
];

// --------- index des plans (début = 2 images avant le premier mot du plan) ---------
const STARTS = SHOTS.map((s, i) => (i === 0 ? 0 : Math.max(0, Math.round(W[find(s.w)].s * FPS) - 2)));
export const shotAt = (f: number) => { let i = 0; while (i + 1 < STARTS.length && f >= STARTS[i + 1]) i++; return i; };
export const uOf = (i: number, f: number) => { const a = STARTS[i], b = i + 1 < STARTS.length ? STARTS[i + 1] : TOTAL; return cl((f - a) / Math.max(1, b - a)); };
export const placeOf = (i: number) => SHOTS[i].place;
export const fxOf = (i: number, u: number, t: number): Fx => SHOTS[i].fx?.(u, t) ?? {};
export const SHOT_STARTS = STARTS;

/** remet tout à zéro puis applique le plan ; renvoie la caméra et le point net */
export const applyShot = (w: World, i: number, u: number, t: number) => {
  for (const a of Object.values(w.actors)) { a.root.visible = false; if (a.torch) a.torch.visible = false; }
  w.hat.visible = false; w.partyG.visible = false; w.arch.visible = false; w.cone.visible = false; w.beam.intensity = 0; w.dazzle.intensity = 0; w.moonRO.intensity = 0; w.burst.root.visible = false; w.fx.reset();
  w.bed.torch.visible = true; w.bed.setLamp(0); w.sw.door.rotation.y = 0; w.sw.leak.emissiveIntensity = 2.5; const fd = w.sw.frontDoor.children[0]; if (fd) fd.rotation.y = 0;
  w.bed.blanket.position.y = 0.8; w.bed.blanket.scale.y = 3.2;
  w.vil.tick(t);
  const s = SHOTS[i], night = s.place === "night", inside = s.place !== "day" && s.place !== "night";
  w.vil.night(night || s.place === "room" || s.place === "cinema"); w.vil.root.visible = !inside;
  if (s.focus) w.vil.focus(s.focus[0], s.focus[1], night ? V(-0.4, 0.8, 0.5) : V(0.75, 0.32, 0.55));
  const ft = s.st?.(w, u, t) ?? V(0, 1, 0);
  if (!inside) w.vil.lampsNear(ft, 4);
  return { cam: s.cam(w, u, t), ft, place: s.place };
};
