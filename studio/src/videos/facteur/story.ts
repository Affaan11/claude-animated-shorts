// Dans cette ville — « Le Facteur » : 44 plans calés sur la voix (words.json), d'après le découpage de l'utilisateur (docs/grammaire-plans.md).
// Caméra toujours en mouvement (sauf le dernier plan), personnages toujours animés, expressions qui changent pendant les plans.
import * as THREE from "three";
import WORDS from "./words.json";
import { Actor, FAC, Pose, Expr } from "./chars";
import { Village, V, truck, car, basketball, groundH } from "./village";
import { Fx3D } from "./fx";
import { sign, party, bike, socks, thermometer, soup, binoculars, stroller, scooter, Burst, Room } from "./props";

export const FPS = 30;
const W = WORDS as { w: string; s: number; e: number }[];
const LAST = W.filter((w) => /[a-zà-ÿ]/i.test(w.w)).pop()!;
export const TOTAL = Math.round((LAST.e + 0.2) * FPS);   // la vidéo s'arrête net 0,2 s après la dernière syllabe
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/’/g, "'").replace(/[^a-z0-9' ]/g, "").trim();
const WN = W.map((w) => norm(w.w));
let cursor = 0;
const find = (frag: string) => { const f = norm(frag).split(/\s+/); for (let i = cursor; i < WN.length; i++) if (f.every((x, k) => WN[i + k] === x)) { cursor = i + 1; return i; } throw new Error("fragment introuvable : " + frag); };
/** instant d'un mot (recherche globale, n-ième occurrence) */
const TW = (frag: string, nth = 0) => { const f = norm(frag).split(/\s+/); let c = 0; for (let i = 0; i < WN.length; i++) if (f.every((x, k) => WN[i + k] === x)) { if (c++ === nth) return W[i].s; } return 0; };
const HUSS = W.map((w, i) => (norm(w.w) === "huss" ? i : -1)).filter((i) => i >= 0);
// HUSS des basketteurs refaits (« heusse », x1,4, voix_off_v4 / words_v4.json) ; le découpage des plans garde words.json (v3)
const H1 = [3.698, 3.955, 4.212, 4.698, 4.955, 5.212], H2 = HUSS.slice(6).map((i) => W[i].s);

const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };
const gl = (x: number) => { const t = Math.min(1, Math.max(0, x)); return 0.4 * t + 0.6 * sm(t); };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, u);
export type Cam = { P: THREE.Vector3; T: THREE.Vector3; fov: number; roll?: number };
/** glissé caméra : trajectoire légèrement COURBE (arc perpendiculaire au déplacement) + léger flottement d'épaule */
const G = (P0: THREE.Vector3, P1: THREE.Vector3, T0: THREE.Vector3, T1: THREE.Vector3, fov: number, u: number, f1 = fov): Cam => { const e = gl(u), P = L(P0, P1, e), d = P1.clone().sub(P0);
  const side = new THREE.Vector3(-d.z, 0, d.x); const len = side.length(); if (len > 0.05) P.addScaledVector(side.normalize(), Math.sin(Math.PI * e) * Math.min(0.6, len * 0.12) * (Math.sin(P0.x * 7.1 + P0.z * 3.3) > 0 ? 1 : -1));
  return { P, T: L(T0, T1, e), fov: fov + (f1 - fov) * e }; };
const pulse = (t: number, ts: number[], w = 0.09) => ts.reduce((m, c) => Math.max(m, Math.exp(-(((t - c) / w) ** 2))), 0);
/** hauteur de la balle (0 = dans la main, 1 = au sol) : touche le sol exactement sur chaque « HUSS » */
const bounce = (t: number, ts: number[]) => { if (t < ts[0]) return sm((t - (ts[0] - 0.28)) / 0.28) ** 2; const n = ts.length - 1; if (t >= ts[n]) return 1 - sm((t - ts[n]) / 0.3);
  let i = 0; while (i < n - 1 && t >= ts[i + 1]) i++; const p = (t - ts[i]) / (ts[i + 1] - ts[i]); return Math.abs(Math.cos(p * Math.PI)) ** 1.6; };

export type Fx = { shake?: number; bino?: boolean; speed?: number; flash?: number };
export type World = { vil: Village; actors: Record<string, Actor>; tr: THREE.Group; dadCar: THREE.Group; balls: THREE.Group[]; P: Record<string, THREE.Object3D>; bed: Room; liv: Room; burst: Burst; fx: Fx3D; vitre: THREE.Mesh; inL: THREE.PointLight; cam?: THREE.Camera };
type Shot = { w: string; cam: (w: World, u: number, t: number) => Cam; st?: (w: World, u: number, t: number) => void; fx?: (u: number, t: number) => Fx; sun?: THREE.Vector3; focus?: [THREE.Vector3, number]; inside?: boolean };

export const buildWorld = (root: THREE.Object3D): World => {
  const vil = new Village(); root.add(vil.root);
  const actors: Record<string, Actor> = {}; let seed = 1;
  for (const k of Object.keys(FAC)) { const a = new Actor(FAC[k], 0.36, seed++); a.root.visible = false; root.add(a.root); actors[k] = a; }
  const tr = truck(); root.add(tr); const dadCar = car("#5a7a9a"); root.add(dadCar);
  const balls = [basketball(), basketball()]; balls.forEach((b) => root.add(b));
  const P: Record<string, THREE.Object3D> = { sign: sign("DIMANCHE"), party: party(), bike: bike(), socks: socks(), thermo: thermometer(), soup: soup(), bino: binoculars(), stroller: stroller(), scooter: scooter(), letters: new THREE.Group() };
  const env = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.18), new THREE.MeshStandardMaterial({ color: "#f6f2e8", roughness: 0.7 })); P.letters.add(env);
  for (const o of Object.values(P)) root.add(o);
  // les jumelles pendent au cou du héros (unités du corps : 1 / 0,342)
  const bn = binoculars(); bn.scale.setScalar(2.9); bn.position.set(0, 1.3 + 1.74 - 0.55, 0.62); actors.hero.body.add(bn); bn.visible = false; actors.hero.root.userData.bino = bn;
  const bed = new Room(root, V(-45, 0, -32), 0, "chambre"), liv = new Room(root, V(-45, 0, -42), Math.PI, "salon");
  const burst = new Burst(); root.add(burst.root); const fx = new Fx3D(); root.add(fx.root);
  const vitre = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.45), new THREE.MeshPhysicalMaterial({ color: "#cfe4f4", roughness: 0.05, transparent: true, opacity: 0.16, clearcoat: 1, side: THREE.DoubleSide }));
  root.add(vitre);
  const inL = new THREE.PointLight("#ffd29a", 0, 6, 2); root.add(inL); // lumière intérieure (vestibule, visage contre la vitre) ; éteinte ailleurs
  return { vil, actors, tr, dadCar, balls, P, bed, liv, burst, fx, vitre, inL };
};

// ---------- placement ----------
const gy = (x: number, z: number) => groundH(x, z) + (Math.abs(z) > 4.2 && Math.abs(z) < 6.8 ? 0.21 : 0.05);
const put = (w: World, k: string, x: number, z: number, yaw: number, t: number, p: Pose = {}, y?: number) => { const a = w.actors[k]; a.root.visible = true; a.root.position.set(x, y ?? gy(x, z), z); a.pose(t, { yaw, ...p }); return a; };
const walkTo = (w: World, k: string, x0: number, z0: number, x1: number, z1: number, u: number, t: number, p: Pose = {}, sp = 1.3) => put(w, k, x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, Math.atan2(x1 - x0, z1 - z0), t, { walk: sp, ...p });
const head = (a: Actor) => { a.root.updateMatrixWorld(true); return a.neck.localToWorld(V(0, 0.66, 0.3)); };
/** expression qui change au fil du plan : [[u, expr], ...] */
const ex = (u: number, seq: [number, Expr][]): Expr => { let e = seq[0][1]; for (const [k, x] of seq) if (u >= k) e = x; return e; };
const HOME = { door: V(0, 0.45, -11.48), mb: V(1.6, 1.25, -6.2), bin: V(-2.55, 0, -10.95), bush: V(-5.4, 0, -8.4), win: V(-2.55, 2.0, -11.48), garage: V(6.35, 0, -14.7) };
/** trajectoire d'un véhicule (avant = +x local) */
const drive = (o: THREE.Object3D, pts: THREE.Vector3[], u: number) => { const c = new THREE.CatmullRomCurve3(pts), p = c.getPoint(cl(u)), d = c.getTangent(cl(u)); o.visible = true; o.position.set(p.x, groundH(p.x, p.z), p.z); o.rotation.set(0, -Math.atan2(d.z, d.x), 0); };
const eo = (u: number) => 1 - (1 - cl(u)) ** 3;   // arrivée qui freine

const SUNR = V(0.5, 0.62, -0.6);   // soleil côté rue pour les maisons du côté sud (sinon elles sont à contre-jour)

const SHOTS: Shot[] = [
  // 1 — grand travelling aérien : bord de la ville → rue centrale, de haut en bas, fini dans l'axe de la rue
  { w: "Dans cette ville", focus: [V(-50, 0, 0), 120], cam: (w, u) => { const e = gl(u), P = new THREE.CatmullRomCurve3([V(-150, 70, 95), V(-120, 40, 50), V(-88, 14, 12), V(-66, 3.4, 0)]).getPoint(e);
      return { P, T: L(V(-10, 0, -10), V(10, 2.2, 0), sm(cl((u - 0.15) / 0.85))), fov: 46 - 4 * e }; },
    st: (w, u, t) => { const people: [string, number, number, number][] = [["v1", -80, 5.4, 1], ["v2", -70, -5.4, -1], ["v3", -58, 5.6, -1], ["v4", -50, -5.5, 1], ["v5", -46, -5.2, 1], ["v6", -36, 5.5, 1], ["mere", -64, -5.6, 1], ["vertP", -26, -5.4, -1]];
      for (const [k, x, z, d] of people) walkTo(w, k, x, z, x + d * 6, z, u, t); } },
  // 2 — à son père : les blonds marchent, travelling latéral, le fils imite le père
  { w: "a son pere", focus: [V(-14, 0, 5), 10], sun: SUNR, cam: (w, u) => G(V(-17.0, 1.35, -1.8), V(-13.2, 1.35, -1.6), V(-16.4, 1.05, 5.3), V(-12.8, 1.05, 5.3), 44, u),
    st: (w, u, t) => { const x = -17.4 + u * 3.6; for (const [k, dx] of [["blondP", 0], ["blondF", 0.85]] as [string, number][]) put(w, k, x + dx, 5.3, Math.PI / 2 + 0.55, t, { walk: 1.2, expr: ex(u, [[0, "smile"], [0.55, "happy"]]), headYaw: 0.35, wave: u > 0.55 ? "R" : undefined }); } },
  // 3 — HUSS ×6 : basketteurs de face, devant le panier, rebonds synchrones sur chaque « HUSS »
  { w: "huss", sun: SUNR, focus: [V(-10, 0, 9), 9], cam: (w, u) => { const h = w.vil.hoopAt; return G(V(h.x + 0.4, 1.5, h.z - 11.5), V(h.x + 0.1, 1.4, h.z - 10.0), V(h.x, 1.7, h.z - 1.5), V(h.x, 1.5, h.z - 2), 44, u, 42); },
    st: (w, u, t) => { const h = w.vil.hoopAt, k = bounce(t, H1); for (const l of w.vil.lamps) if (Math.abs(l.position.x - h.x) < 5 && l.position.z > 0) l.visible = false;
      [["ballP", -0.6, -2.8], ["ballF", 0.6, -2.95]].forEach(([n, dx, dz], i) => { const hop = Math.max(0, Math.sin(Math.PI * cl(1 - k))) * 0.07; const a = put(w, n as string, h.x + (dx as number), h.z + (dz as number), Math.PI, t, { expr: ex(k, [[0, "focus"], [0.9, "smug"]]), dribble: k * 0.8, headPitch: 0.15 + k * 0.1 }, gy(h.x, h.z - 2.8) + hop);
        const hd = a.handL(), g0 = gy(hd.x, hd.z) + 0.12, b = w.balls[i]; b.visible = true; b.position.set(hd.x, hd.y - 0.14 + (g0 - (hd.y - 0.14)) * k, hd.z); b.rotation.x = t * 6; if (w.cam && i === 0) w.fx.shine(b.position.clone().add(V(0, 0.05, 0)), w.cam, pulse(t, H1, 0.1), t); }); },
    fx: (u, t) => ({ speed: pulse(t, H1, 0.08) * 0.8, shake: pulse(t, H1, 0.07) * 1.1 }) },
  // 4 — Même nez : les « verts », zoom lent sur les deux nez identiques
  { w: "Meme nez", focus: [V(-32, 0, -5), 8], cam: (w, u) => G(V(-31.6, 1.4, 0.6), V(-31.6, 1.45, -0.4), V(-31.6, 1.25, -5.2), V(-31.6, 1.3, -5.2), 40, u, 36),
    st: (w, u, t) => { for (const [k, x] of [["vertP", -32.1], ["vertF", -31.15]] as [string, number][]) { const a = put(w, k, x, -5.3, 0, t, { expr: ex(u, [[0, "neutral"], [0.5, "smile"]]), headYaw: Math.sin(t * 2) * 0.06, headPitch: -0.05 }); w.fx.sparkle(head(a).add(V(0, -0.12, 0.02)), t - TW("nez") - (k === "vertF" ? 0.12 : 0), 0.06, 2, 0.12); } } },
  // 5 — mêmes cheveux : les blonds, plongée qui descend des cheveux vers les visages, les deux se recoiffent
  { w: "memes cheveux", sun: SUNR, focus: [V(20, 0, 5), 8], cam: (w, u) => G(V(20.4, 3.0, -0.6), V(20.4, 1.7, -0.4), V(20.4, 1.8, 5.3), V(20.4, 1.2, 5.3), 42, u),
    st: (w, u, t) => { const arm = -2.6 + Math.sin(t * 8) * 0.25; for (const [k, x] of [["blondP", 19.9], ["blondF", 20.9]] as [string, number][]) { const a = put(w, k, x, 5.3, Math.PI, t, { expr: "smug", armR: u > 0.2 ? arm : undefined }); w.fx.sparkle(head(a).add(V(0, 0.18, -0.05)), t - TW("cheveux") - 0.1, 0.25, 3, 0.16); if (w.cam && k === "blondP") w.fx.shine(head(a).add(V(0, 0.12, -0.1)), w.cam, sm((t - TW("cheveux")) / 0.15), t); } } },
  // 6 — même rire bizarre : les verts éclatent du même rire, travelling latéral
  { w: "meme rire", focus: [V(-32, 0, -5), 8], cam: (w, u) => G(V(-34.4, 1.35, 0.6), V(-29.4, 1.4, 0.8), V(-32.0, 1.15, -5.2), V(-31.2, 1.15, -5.2), 44, u),
    st: (w, u, t) => { const b = Math.abs(Math.sin(t * 11)); for (const [k, x] of [["vertP", -32.1], ["vertF", -31.15]] as [string, number][]) { const L = sm((u - 0.25) / 0.2); const a = put(w, k, x, -5.3, 0.1, t, { expr: L < 0.5 ? "neutral" : (b > 0.5 ? "laugh" : "happy"), headPitch: (-0.15 - b * 0.12) * L, armsUp: L * (0.62 + b * 0.12), lean: -0.06 * L }, gy(x, -5.3) + L * b * 0.05);
      if (w.cam) w.fx.shine(head(a).add(V(0, 0.14, 0)), w.cam, L, t, true); } } },
  // 7 — Sauf moi : le héros à côté de son père, recul
  { w: "Sauf moi", focus: [V(0, 0, -5), 8], cam: (w, u) => G(V(-0.25, 1.45, 0.4), V(-0.25, 1.55, 1.6), V(-0.25, 1.2, -5.3), V(-0.25, 1.25, -5.3), 46, u),
    st: (w, u, t) => { put(w, "pere", -0.95, -5.4, 0.15, t, { expr: "neutral", headYaw: 0.5, headPitch: 0.2 }); put(w, "hero", 0.45, -5.2, -0.1, t, { expr: ex(u, [[0, "neutral"], [0.35, "sad"]]), headYaw: -0.2, headPitch: sm((u - 0.35) / 0.3) * 0.25 }); } },
  // 8 — Mon père est grand : contre-plongée qui remonte le long du père
  { w: "Mon pere est grand", focus: [V(-1, 0, -5), 6], cam: (w, u) => G(V(-0.5, 0.25, -3.3), V(-0.6, 0.85, -3.1), V(-1, 0.5, -5.3), V(-1, 2.25, -5.3), 56, u, 50),
    st: (w, u, t) => { put(w, "pere", -1, -5.4, 0.2, t, { expr: "neutral", headPitch: 0.25 }); } },
  // 9 — chauve, énorme barbe : plongée qui descend vers la barbe, il la caresse
  { w: "chauve", focus: [V(-1, 0, -5), 6], cam: (w, u) => G(V(-0.6, 3.5, -3.7), V(-0.7, 2.45, -3.5), V(-1, 2.3, -5.3), V(-1, 1.75, -5.3), 40, u),
    st: (w, u, t) => { const a = put(w, "pere", -1, -5.4, 0.2, t, { expr: ex(u, [[0, "neutral"], [0.5, "smug"]]), armR: u > 0.4 ? -1.9 + Math.sin(t * 6) * 0.15 : undefined, headPitch: 0.08 }); const ag = t - TW("chauve");
      if (w.cam) w.fx.shine(head(a).add(V(0, 0.2, -0.1)), w.cam, sm(ag / 0.15) * (1 - sm((ag - 1.2) / 0.3)), t); w.fx.sparkle(head(a).add(V(0.1, 0.2, 0)), ag, 0.1, 2, 0.18); } },
  // 10 — Moi, cheveux roux, petite moustache : zoom progressif sur le héros
  { w: "Moi j'ai", focus: [V(0, 0, -5), 6], cam: (w, u) => G(V(0.75, 1.25, -1.6), V(0.6, 1.22, -2.9), V(0.45, 1.15, -5.2), V(0.45, 1.2, -5.2), 34, u, 30),
    st: (w, u, t) => { const a = put(w, "hero", 0.45, -5.2, 0, t, { expr: ex(u, [[0, "neutral"], [0.3, "proud"], [0.7, "smile"]]), armR: u > 0.25 && u < 0.6 ? -2.7 : undefined, headYaw: Math.sin(t * 1.5) * 0.15 });
      w.fx.sparkle(head(a).add(V(0, 0.15, 0)), t - TW("roux"), 0.3, 3, 0.15); w.fx.sparkle(head(a).add(V(0, -0.18, 0.02)), t - TW("moustache"), 0.05, 2, 0.12); } },
  // 11 — Tu sais qui d'autre… : au bord de la route, le camion arrive sur le côté
  { w: "Tu sais qui", focus: [V(-1, 0, -3), 14], cam: (w, u) => G(V(-5.6, 1.0, 0.6), V(-4.6, 1.1, 0.9), V(-0.6, 1.0, -4.6), V(-0.4, 1.1, -3.4), 40, u),
    st: (w, u, t) => { put(w, "hero", -0.8, -4.7, 0.3, t, { expr: ex(u, [[0, "neutral"], [0.55, "suspicious"]]), headYaw: u > 0.45 ? -1.1 : 0, headPitch: -0.05 });
      drive(w.tr, [V(40, 0, -2.3), V(14, 0, -2.3), V(1.6, 0, -2.3)], eo(u * 1.1)); w.fx.dust(w.tr.position.clone().add(V(3.2, 0, 0)), (u - 0.55) * 4, V(1, 0, 0)); }, fx: (u) => ({ speed: u > 0.4 && u < 0.85 ? 0.45 : 0 }) },
  // 12 — Notre facteur : il sort du camion, copie du héros en grand, sourire
  { w: "Notre facteur", focus: [V(-1, 0, -3), 10], cam: (w, u) => G(V(-4.6, 1.5, -1.0), V(-3.6, 1.55, -1.8), V(-0.2, 1.6, -4.2), V(-0.4, 1.65, -4.8), 40, u, 36),
    st: (w, u, t) => { drive(w.tr, [V(1.5, 0, -2.3), V(1.6, 0, -2.3)], 1); const k = sm(u * 1.3); const a = put(w, "facteur", -0.05 - k * 0.35, -3.6 - k * 1.4, -0.4 - k * 0.5, t, { walk: k < 1 ? 1 : 0, expr: "happy", wave: u > 0.55 ? "R" : undefined }); w.fx.sparkle(head(a), t - TW("facteur") - 0.15, 0.45, 6, 0.2); } },
  // 13 — trois fois par jour : il glisse le courrier dans la boîte aux lettres, le drapeau se lève
  { w: "Il passe trois fois", focus: [V(1.6, 0, -6), 8], cam: (w, u) => G(V(3.8, 1.75, -8.4), V(3.0, 1.7, -8.2), V(1.6, 1.35, -5.4), V(1.6, 1.35, -5.2), 44, u),
    st: (w, u, t) => { const a = put(w, "facteur", 1.65, -5.05, Math.PI, t, { expr: "happy", reach: u > 0.15 && u < 0.7 ? 0.9 : 0.3, headYaw: u > 0.7 ? 0.9 : 0 });
      const hd = a.handR(); w.P.letters.visible = u < 0.62; w.P.letters.position.copy(hd); w.P.letters.rotation.set(0, -1.0, 0.2); w.vil.homeMail.flag.rotation.x = -sm((u - 0.6) / 0.2) * 1.4; if (w.cam) w.fx.shine(V(1.85, 1.75, -6.2), w.cam, sm((u - 0.62) / 0.1) * (1 - sm((u - 0.9) / 0.1)), t); } },
  // 14 — Même le dimanche : le père assis devant la maison avec sa pancarte « DIMANCHE »
  { w: "Meme le dimanche", focus: [V(0, 0, -10), 8], cam: (w, u) => G(V(0.4, 3.0, -6.0), V(0.3, 1.5, -7.0), V(0, 1.2, -10.6), V(0, 1.15, -10.6), 40, u),
    st: (w, u, t) => { const sig = Math.sin(Math.PI * cl((u - 0.45) / 0.35)); const a = put(w, "pere", 0, -10.55, 0, t, { sit: true, hold: 0.55, expr: ex(u, [[0, "neutral"], [0.55, "tired"]]), headYaw: Math.sin(t * 0.8) * 0.2, headPitch: sig * 0.15 }, 0.47 + sig * 0.04);
      w.P.sign.visible = true; a.root.updateMatrixWorld(true); w.P.sign.position.copy(a.root.localToWorld(V(0, 0.98, 0.42))); w.P.sign.rotation.set(-0.1, 0, Math.sin(t * 1.4) * 0.03); } },
  // 15 — même sans courrier : le facteur lève les mains vides, toujours souriant
  { w: "meme quand", focus: [V(1.6, 0, -6), 8], cam: (w, u) => G(V(2.4, 1.45, -2.0), V(2.4, 1.6, -3.0), V(2.4, 1.6, -5.3), V(2.4, 1.75, -5.3), 36, u, 32),
    st: (w, u, t) => { put(w, "facteur", 2.4, -5.3, 0, t, { expr: u > 0.5 ? "laugh" : "happy", armsUp: 0.42 + Math.sin(t * 5) * 0.04 }); } },
  // 16 — anniversaire : table à nappe rose, cadeaux, le héros entre ses parents ; travelling latéral
  { w: "Il n'oublie", focus: [V(3, 0, -9), 8], cam: (w, u) => G(V(1.0, 2.3, -3.0), V(5.0, 2.2, -3.2), V(2.8, 1.25, -9.1), V(3.2, 1.25, -9.1), 50, u),
    st: (w, u, t) => { const pt = w.P.party; pt.visible = true; pt.position.set(3, 0.05, -8.6); pt.rotation.y = 0;
      put(w, "mere", 1.9, -9.5, 0.2, t, { expr: "smile", wave: u > 0.5 ? "L" : undefined }); put(w, "hero", 3.0, -9.45, 0, t, { expr: ex(u, [[0, "smile"], [0.3, "happy"]]), cheer: u > 0.5 }); put(w, "pere", 4.2, -9.6, -0.2, t, { expr: ex(u, [[0, "neutral"], [0.5, "smile"]]) }); w.fx.confetti(V(3, 1.6, -8.9), t - TW("anniversaire") + 0.1); } },
  // 17 — le vélo : le facteur arrive en poussant un vélo à gros nœud ; le héros explose de joie
  { w: "L'an dernier", focus: [V(3, 0, -8), 9], cam: (w, u) => { const k = eo(u * 1.4), x = 8.5 - k * 3.2; return { P: V(x - 0.6, 2.0, -3.0), T: V(x - 0.5, 1.05, -8.0), fov: 50 }; },
    st: (w, u, t) => { const pt = w.P.party; pt.visible = true; pt.position.set(3, 0.05, -8.6); const k = eo(u * 1.4), x = 8.5 - k * 3.2;
      put(w, "facteur", x, -7.5, -Math.PI / 2, t, { walk: k < 0.98 ? 1.2 : 0, expr: "happy", reach: 0.5 }); const b = w.P.bike; b.visible = true; b.position.set(x - 0.9, 0.08, -7.5); b.rotation.y = 0; b.scale.setScalar(1);
      put(w, "hero", 3.0, -9.45, 0.5, t, { expr: ex(u, [[0, "shock"], [0.45, "happy"]]), armsUp: u > 0.45 ? 0.95 : 0, headYaw: 0.6 }, gy(3, -9.45) + (u > 0.45 ? Math.abs(Math.sin(t * 7)) * 0.18 : 0)); w.fx.sparkle(b.position.clone().add(V(0, 0.9, 0)), t - TW("velo"), 0.6, 8, 0.22); } },
  // 18 — les chaussettes : le père tend des chaussettes, le visage du héros retombe
  { w: "Papa lui", focus: [V(3, 0, -9), 7], cam: (w, u) => G(V(5.6, 2.0, -5.6), V(5.2, 1.9, -6.0), V(3.6, 1.3, -9.5), V(3.4, 1.3, -9.5), 44, u, 40),
    st: (w, u, t) => { const pt = w.P.party; pt.visible = true; pt.position.set(3, 0.05, -8.6); const a = put(w, "pere", 4.2, -9.6, -0.6, t, { expr: "smile", reach: 0.75 });
      const hd = a.handR(); w.P.socks.visible = true; w.P.socks.position.copy(hd).add(V(-0.05, -0.05, 0.05)); w.P.socks.rotation.set(0, 0.5, 0);
      put(w, "hero", 3.0, -9.45, 0.5, t, { expr: ex(u, [[0, "happy"], [0.35, "neutral"], [0.6, "sad"]]), headYaw: 0.5, headPitch: sm((u - 0.5) / 0.3) * 0.22, armsUp: u < 0.3 ? 0.5 : 0, lean: sm((u - 0.5) / 0.3) * 0.06 }); } },
  // 19 — la grippe : le héros malade au lit, thermomètre dans la bouche
  { w: "Quand j'ai eu", inside: true, cam: (w, u) => { const r = w.bed.root; return G(r.localToWorld(V(0.6, 1.4, 1.2)), r.localToWorld(V(0.2, 1.25, 0.4)), r.localToWorld(V(-0.9, 1.05, -0.9)), r.localToWorld(V(-0.9, 1.0, -0.9)), 40, u, 36); },
    st: (w, u, t) => { const r = w.bed.root, p = r.localToWorld(V(-0.9, 0, -0.95)); const a = put(w, "hero", p.x, p.z, 0, t, { sit: true, expr: ex(u, [[0, "sick"], [0.6, "tired"]]), headPitch: 0.05 + Math.sin(t * 3) * 0.04, hold: 0.25 }, 0.6); a.body.rotation.z = Math.sin(t * 38) * 0.012;
      const h = head(a); w.P.thermo.visible = true; w.P.thermo.position.copy(h).add(V(0.06, -0.14, 0.08)); w.P.thermo.rotation.set(0, Math.PI / 2 - 0.3, -0.2); if (w.cam) w.fx.shine(h.clone().add(V(0, 0.22, -0.1)), w.cam, sm(u / 0.2), t, true); } },
  // 20 — la soupe par la fenêtre : le facteur surgit à la fenêtre de la chambre
  { w: "il m'a apporte de la soupe", inside: true, cam: (w, u) => { const r = w.bed.root; return G(r.localToWorld(V(-1.9, 1.5, -1.6)), r.localToWorld(V(-1.5, 1.5, -1.0)), r.localToWorld(V(0, 1.5, 2.2)), r.localToWorld(V(0, 1.55, 2.2)), 42, u); },
    st: (w, u, t) => { const r = w.bed.root, p = r.localToWorld(V(-0.9, 0, -0.95)); const a = put(w, "hero", p.x, p.z, 0.4, t, { sit: true, expr: ex(u, [[0, "sick"], [0.45, "shock"], [0.75, "smile"]]), headYaw: u > 0.35 ? 0.5 : 0 }, 0.6);
      const h = head(a); w.P.thermo.visible = true; w.P.thermo.position.copy(h).add(V(0.06, -0.14, 0.08)); w.P.thermo.rotation.set(0, Math.PI / 2 - 0.3, -0.2);
      const k = eo((u - 0.15) * 2.2), f = r.localToWorld(V(0, 0, 2.75)); const m = put(w, "facteur", f.x, f.z, Math.PI, t, { expr: "happy", hold: 0.65 }, -1.0 + k * 0.85);
      m.root.updateMatrixWorld(true); w.P.soup.visible = true; w.P.soup.position.copy(m.root.localToWorld(V(0, 1.12, 0.5))); w.fx.sparkle(w.P.soup.position.clone().add(V(0, 0.15, 0)), t - TW("soupe"), 0.35, 5, 0.16); } },
  // 21 — papa part au travail : la porte du garage s'ouvre, la voiture sort et s'en va
  { w: "Et chaque fois", focus: [V(4, 0, -6), 16], cam: (w, u) => G(V(-3.5, 1.8, 2.6), V(-1.0, 1.6, 2.0), V(6.0, 1.2, -9.0), V(3.0, 1.0, -3.0), 42, u),
    st: (w, u, t) => { const gd = w.vil.home.root.userData.garageDoor as THREE.Mesh, k = sm(u / 0.3); gd.scale.y = 1 - k * 0.92; gd.position.y = 2.3 - 1.15 * (1 - k * 0.92);
      drive(w.dadCar, [V(6.35, 0, -13.2), V(6.35, 0, -7), V(5.0, 0, -2.6), V(-2, 0, -2.2), V(-30, 0, -2.2)], cl((u - 0.25) / 0.75) ** 1.6); w.fx.dust(w.dadCar.position.clone().add(V(2.4, 0, 0)), (u - 0.6) * 3, V(1, 0, 0)); } },
  // 22 — deux minutes plus tard : le héros se tourne, le camion déboule
  { w: "le facteur arrive", focus: [V(-1, 0, -3), 14], cam: (w, u) => G(V(-5.4, 1.7, -7.6), V(-5.0, 1.65, -7.4), V(0.6, 1.0, -3.6), V(3.6, 1.0, -2.6), 46, u),
    st: (w, u, t) => { put(w, "hero", -0.9, -4.8, Math.PI * 0.5, t, { expr: ex(u, [[0, "neutral"], [0.4, "susR"]]), headYaw: u > 0.3 ? 0.7 : 0 }); drive(w.tr, [V(60, 0, -2.3), V(20, 0, -2.3), V(2.5, 0, -2.3)], eo(u * 1.15)); w.fx.dust(w.tr.position.clone().add(V(2.8, 0, 0)), (u - 0.7) * 3, V(1, 0, 0)); },
    fx: (u) => ({ speed: u > 0.2 && u < 0.8 ? 0.8 : 0, shake: u > 0.78 && u < 0.86 ? 0.4 : 0 }) },
  // 23 — Maman dit… : la mère au salon, qui parle en souriant
  { w: "Maman dit", inside: true, cam: (w, u) => { const r = w.liv.root; return G(r.localToWorld(V(1.2, 1.55, 2.0)), r.localToWorld(V(0.5, 1.5, 1.8)), r.localToWorld(V(0, 1.25, -0.9)), r.localToWorld(V(0, 1.3, -0.9)), 48, u, 44); },
    st: (w, u, t) => { const r = w.liv.root, p = r.localToWorld(V(0, 0, -0.9)); put(w, "mere", p.x, p.z, Math.PI, t, { talk: true, expr: "smile", armR: -0.9 + Math.sin(t * 4) * 0.3, headYaw: Math.sin(t * 1.3) * 0.2 }, 0.05); } },
  // 24 — un truc bizarre : le héros dehors, le soupçon monte (traits graphiques)
  { w: "Puis j'ai commence", focus: [V(0, 0, -5), 6], cam: (w, u) => { return G(V(0.9, 1.2, -1.9), V(0.55, 1.2, -2.8), V(0.45, 1.1, -5.2), V(0.45, 1.15, -5.2), 36, u, 32); },
    st: (w, u, t) => { const a = put(w, "hero", 0.45, -5.2, 0, t, { expr: ex(u, [[0, "neutral"], [0.3, "susL"], [0.65, "susR"]]), headYaw: u > 0.3 ? (u > 0.65 ? -0.25 : 0.25) : 0 });
      if (w.cam) w.burst.set(head(a).add(V(0, 0.02, 0)), w.cam, sm((u - 0.35) / 0.2), t, 0.36); } },
  // 25 — les jumeaux d'à côté : trampoline, sauts synchrones, grue qui monte
  { w: "Les jumeaux", focus: [V(12, 0, -9), 8], cam: (w, u) => G(V(9.6, 1.0, -3.4), V(9.4, 2.6, -3.0), V(12, 1.6, -9), V(12, 1.9, -9), 42, u),
    st: (w, u, t) => { const b = Math.abs(Math.sin(t * 4.2)); for (const [k, dx] of [["jum1", -0.6], ["jum2", 0.6]] as [string, number][]) put(w, k, 12 + dx, -9, 0.4 - dx * 0.6, t, { expr: b > 0.5 ? "laugh" : "happy", armsUp: 0.6 + b * 0.35 }, 0.9 + b * 0.9); } },
  // 26 — le gamin d'en face : trottinette, travelling latéral
  { w: "Le gamin", sun: SUNR, focus: [V(-8, 0, 5), 10], cam: (w, u) => G(V(-12.2, 1.2, 0.4), V(-5.0, 1.2, 0.4), V(-12.2, 0.9, 5.4), V(-5.0, 0.9, 5.4), 42, u),
    st: (w, u, t) => { const x = -13 + gl(u) * 7.5; put(w, "face", x, 5.4, Math.PI / 2, t, { expr: "happy", hold: 0.3, lean: 0.06 }, 0.36); const s = w.P.scooter; s.visible = true; s.position.set(x + 0.05, 0.21, 5.4); s.rotation.y = Math.PI / 2; } },
  // 27 — le bébé moustachu : zoom vers la moustache
  { w: "Et le bebe", sun: SUNR, focus: [V(16, 0, 5), 6], cam: (w, u) => G(V(14.4, 1.25, 3.0), V(15.1, 1.1, 3.8), V(16, 0.85, 5.4), V(16, 0.95, 5.4), 38, u, 30),
    st: (w, u, t) => { const s = w.P.stroller; s.visible = true; s.position.set(16, 0.21, 5.5); s.rotation.y = 0; const a = put(w, "bebe", 16, 5.47, Math.PI, t, { sit: true, expr: ex(u, [[0, "neutral"], [0.55, "smug"]]), headYaw: Math.sin(t * 2) * 0.25 }, 0.76); a.lArm.visible = false; a.rArm.visible = false;
      w.fx.sparkle(head(a).add(V(0, -0.12, 0.02)), t - TW("moustache", 2), 0.04, 2, 0.1); } },
  // 28 — découvrir la vérité : contre-plongée, grue qui monte, regard déterminé
  { w: "Alors hier", focus: [V(0, 0, -6), 6], cam: (w, u) => G(V(0.9, 0.3, -3.6), V(0.8, 0.75, -3.4), V(0.45, 1.0, -5.6), V(0.45, 1.35, -5.6), 50, u),
    st: (w, u, t) => { const a = put(w, "hero", 0.45, -5.6, 0.1, t, { expr: ex(u, [[0, "suspicious"], [0.5, "focus"]]), armL: -0.9 * sm((u - 0.45) / 0.15), armR: -0.9 * sm((u - 0.45) / 0.15), headPitch: -0.1 }, gy(0.45, -5.6) + Math.sin(Math.PI * cl((u - 0.45) / 0.15)) * 0.06); if (w.cam) w.burst.set(head(a), w.cam, sm((u - 0.5) / 0.15), t, 0.38); } },
  // 29 — caché dans les buissons : il saute dans le buisson, jumelles au cou
  { w: "Je me suis cache", focus: [V(-5, 0, -8), 8], cam: (w, u) => G(V(-1.2, 2.2, -5.4), V(-1.8, 2.0, -5.8), V(-3.9, 0.9, -7.7), V(-4.9, 0.8, -8.2), 44, u),
    st: (w, u, t) => { const k = sm(cl((u - 0.15) / 0.45)), x = -3.4 - k * 2.0, z = -7.4 - k * 1.0, y = 0.05 + Math.sin(k * Math.PI) * 0.9 - k * 0.3; const a = put(w, "hero", x, z, -0.9, t, { expr: ex(u, [[0, "focus"], [0.2, "shout"], [0.65, "suspicious"]]), armsUp: k > 0 && k < 1 ? 0.8 : 0, lean: k * 0.3 }, y);
      (a.root.userData.bino as THREE.Object3D).visible = true; w.fx.leafBurst(V(-5.4, 0.5, -8.4), (u - 0.55) * 2.6); for (const b of w.vil.homeBush) b.rotation.z = k > 0.9 ? Math.sin(t * 30) * 0.06 * (1 - sm((u - 0.6) / 0.3)) : 0; },
    fx: (u) => ({ speed: u > 0.15 && u < 0.6 ? 0.7 : 0 }) },
  // 30 — vue jumelles : la voiture de papa s'en va
  { w: "La voiture de papa", focus: [V(2, 0, -4), 16], cam: (w, u) => G(V(-5.2, 1.5, -9.3), V(-5.2, 1.5, -9.3), V(4.0, 1.0, -3.2), V(-6.0, 1.0, -2.4), 34, u),
    st: (w, u, t) => { drive(w.dadCar, [V(6.35, 0, -6.5), V(5.0, 0, -2.6), V(-2, 0, -2.2), V(-24, 0, -2.2)], u); void t; }, fx: () => ({ bino: true }) },
  // 31 — le camion se gare devant chez nous : arrivée rapide, freinage
  { w: "Deux minutes plus tard le camion", focus: [V(0, 0, -3), 16], cam: (w, u) => G(V(-7.0, 1.3, 2.8), V(-5.6, 1.2, 2.2), V(6.0, 1.3, -2.6), V(1.0, 1.3, -2.6), 40, u),
    st: (w, u, t) => { drive(w.tr, [V(55, 0, -2.3), V(14, 0, -2.3), V(1.5, 0, -2.3)], eo(u * 1.2)); w.fx.dust(w.tr.position.clone().add(V(2.8, 0, 0)), (u - 0.72) * 3, V(1, 0, 0)); w.tr.rotation.z = u > 0.78 && u < 0.92 ? Math.sin(t * 40) * 0.01 : 0; },
    fx: (u) => ({ speed: u < 0.7 ? 0.75 : 0, shake: u > 0.8 && u < 0.88 ? 0.35 : 0 }) },
  // 32 — il sonne
  { w: "Le facteur a sonne", focus: [V(0, 0, -10), 6], cam: (w, u) => G(V(-3.4, 1.7, -5.6), V(-3.0, 1.7, -6.1), V(-0.1, 1.35, -10.4), V(-0.1, 1.4, -10.5), 42, u, 40),
    st: (w, u, t) => { put(w, "facteur", 0.2, -10.35, Math.PI - 0.6, t, { knock: u > 0.2 && u < 0.7, expr: "happy", headYaw: u > 0.6 ? -0.5 : 0 }, 0.47); w.vil.home.posts[0].visible = false; w.fx.sparkle(V(0.85, 1.55, -11.4), t - TW("sonne"), 0.12, 3, 0.14); } },
  // 33 — maman ouvre la porte, souriante, dans sa robe rouge
  { w: "Maman a ouvert", focus: [V(0, 0, -10), 6], cam: (w, u) => G(V(-3.0, 1.7, -5.8), V(-2.6, 1.7, -6.3), V(0.2, 1.35, -11.0), V(0.2, 1.4, -11.1), 42, u, 40),
    st: (w, u, t) => { const lf = w.vil.home.door.userData.leaf as THREE.Group; lf.rotation.y = sm(u / 0.4) * 1.5;
      w.vil.home.doorway!.visible = lf.rotation.y > 0.05; put(w, "mereRobe", 0, -11.22, 0, t, { expr: ex(u, [[0, "smile"], [0.5, "happy"]]), wave: u > 0.55 ? "R" : undefined }, 0.47); put(w, "facteur", 0.95, -10.3, Math.PI + 0.5, t, { expr: "happy" }, 0.47); w.vil.home.posts[0].visible = false; } },
  // 34 — Sa plus belle robe : vue jumelles, la mère et le facteur sur le seuil
  { w: "Sa plus belle", focus: [V(0, 0, -10), 8], cam: (w, u) => G(V(-4.6, 1.5, -7.4), V(-4.6, 1.5, -7.4), V(0.3, 1.6, -11.0), V(0.4, 1.62, -11.0), 46, u, 42),
    st: (w, u, t) => { const lf = w.vil.home.door.userData.leaf as THREE.Group; lf.rotation.y = 1.5; w.vil.home.doorway!.visible = true; const mr = put(w, "mereRobe", -0.1, -11.22, 0.4, t, { expr: "smug", headYaw: 0.4 }, 0.47); mr.root.updateMatrixWorld(true); w.fx.sparkle(mr.root.localToWorld(V(0, 0.9, 0.2)), t - TW("robe"), 0.4, 7, 0.18); w.vil.home.posts[1].visible = false; put(w, "facteur", 1.0, -10.6, Math.PI - 0.5, t, { expr: "happy" }, 0.47); w.vil.home.posts[0].visible = false; },
    fx: () => ({ bino: true }) },
  // 35 — il entre sans lettre, la porte se ferme
  { w: "Il est entre", focus: [V(0, 0, -10), 7], cam: (w, u) => G(V(-1.8, 1.7, -6.8), V(-1.5, 1.7, -7.3), V(0, 1.4, -11.0), V(0, 1.45, -11.2), 44, u),
    st: (w, u, t) => { const lf = w.vil.home.door.userData.leaf as THREE.Group; lf.rotation.y = 1.5 * (1 - sm((u - 0.68) / 0.24)); const hm = w.vil.home; hm.vest!.visible = lf.rotation.y > 0.02; hm.doorBack!.visible = false; hm.doorway!.visible = false;
      w.inL.position.set(0, 2.55, -12.9); w.inL.intensity = lf.rotation.y > 0.02 ? 6 : 0; // vraie ouverture : il entre dans le vestibule éclairé, puis la porte se referme derrière lui
      if (u < 0.74) walkTo(w, "facteur", 0.3, -10.4, 0.05, -13.3, sm(u / 0.74), t, { expr: "happy" }).root.position.y = 0.47; w.vil.home.posts[0].visible = false; } },
  // 36 — les rideaux se ferment
  { w: "Puis les rideaux", focus: [V(-2.5, 0, -11), 6], cam: (w, u) => G(V(-1.8, 2.6, -6.6), V(-2.2, 2.4, -8.2), V(-2.55, 2.0, -11.5), V(-2.55, 2.0, -11.5), 38, u),
    st: (w, u) => { w.vil.home.setCurtains(sm((u - 0.15) / 0.6)); } },
  // 37 — de l'intérieur, je les ai entendus… : la tête du héros sort du buisson, zoom
  { w: "Et de l'interieur", focus: [V(-5, 0, -8), 6], cam: (w, u) => G(V(-5.1, 1.35, -11.2), V(-5.2, 1.3, -10.9), V(-5.4, 1.15, -8.3), V(-5.4, 1.15, -8.3), 44, u, 36),
    st: (w, u, t) => { const a = put(w, "hero", -5.4, -8.25, Math.PI, t, { expr: ex(u, [[0, "suspicious"], [0.5, "worried"]]), headYaw: Math.sin(t * 2) * 0.2 }, -0.45 + sm(u / 0.35) * 0.45); (a.root.userData.bino as THREE.Object3D).visible = true; if (w.cam) w.burst.set(head(a), w.cam, sm((u - 0.6) / 0.2), t, 0.36); } },
  // 38 — HUSS ×6 : la maison, l'image tremble sur chaque « HUSS »
  { w: "huss", focus: [V(0, 0, -12), 18], cam: (w, u) => G(V(1.5, 1.7, 3.0), V(0.8, 2.0, 1.6), V(0, 3.6, -14), V(0, 3.8, -14), 42, u),
    st: (w) => { w.vil.home.setCurtains(1); }, fx: (u, t) => ({ shake: pulse(t, H2.slice(0, 6), 0.06) * 0.9, speed: pulse(t, H2.slice(0, 6), 0.06) * 0.35 }) },
  // 39 — HUSS ×3 : la boîte aux lettres tremble en rythme
  { w: "huss huss huss encore", focus: [V(1.6, 0, -6), 5], cam: (w, u) => G(V(3.4, 1.5, -2.8), V(3.0, 1.45, -3.3), V(1.6, 1.15, -6.2), V(1.6, 1.15, -6.2), 40, u),
    st: (w, u, t) => { const k = pulse(t, H2.slice(6), 0.07); w.vil.homeMail.box.rotation.set(Math.sin(t * 60) * 0.12 * k, 0, Math.sin(t * 47) * 0.1 * k); w.vil.homeMail.flag.rotation.x = -k * 0.8; },
    fx: (u, t) => ({ shake: pulse(t, H2.slice(6), 0.06) * 0.7, speed: pulse(t, H2.slice(6), 0.06) * 0.3 }) },
  // 40 — Encore et encore : le héros de 3/4 gauche, perplexe
  { w: "Encore et encore", focus: [V(-5, 0, -8), 6], cam: (w, u) => G(V(-7.2, 1.35, -11.0), V(-6.9, 1.3, -10.8), V(-5.4, 1.12, -8.3), V(-5.4, 1.12, -8.3), 40, u, 36),
    st: (w, u, t) => { const a = put(w, "hero", -5.4, -8.25, Math.PI, t, { expr: ex(u, [[0, "worried"], [0.5, "susL"]]), headYaw: -0.3 + Math.sin(u * Math.PI * 2) * 0.25, headPitch: Math.sin(t * 3) * 0.05 }, -0.05); (a.root.userData.bino as THREE.Object3D).visible = true; } },
  // 41 — Maman doit l'aider à s'entraîner : 3/4 droit, sourire naïf
  { w: "Maman doit", focus: [V(-5, 0, -8), 6], cam: (w, u) => G(V(-3.6, 1.35, -11.0), V(-3.9, 1.3, -10.8), V(-5.4, 1.12, -8.3), V(-5.4, 1.12, -8.3), 40, u, 36),
    st: (w, u, t) => { const a = put(w, "hero", -5.4, -8.25, Math.PI, t, { expr: ex(u, [[0, "neutral"], [0.4, "smile"]]), headYaw: 0.3, headPitch: 0.08 * Math.sin(t * 7) }, -0.05); (a.root.userData.bino as THREE.Object3D).visible = true; } },
  // 42 — il court jusqu'à la fenêtre : profil, travelling latéral
  { w: "J'ai couru", focus: [V(-4, 0, -9), 7], cam: (w, u) => G(V(-7.6, 1.2, -11.0), V(-5.6, 1.2, -12.0), V(-4.6, 0.8, -8.6), V(-2.6, 0.8, -10.3), 46, u),
    st: (w, u, t) => { const a = walkTo(w, "hero", -5.0, -8.2, -2.6, -10.3, sm(u), t, { expr: "focus", lean: 0.12 }, 2.3); (a.root.userData.bino as THREE.Object3D).visible = true; w.fx.dust(a.root.position.clone().add(V(0, -0.2, 0)), (u % 0.5) * 2, V(-0.6, 0, 0.6), 3); },
    fx: () => ({ speed: 0.5 }) },
  // 43 — il monte sur la poubelle
  { w: "je suis monte", focus: [V(-2.5, 0, -10), 6], cam: (w, u) => G(V(-0.6, 0.9, -7.6), V(-0.8, 2.1, -7.9), V(-2.55, 0.9, -10.6), V(-2.55, 1.9, -10.8), 40, u),
    st: (w, u, t) => { const k = sm(u / 0.7); const a = put(w, "hero", -2.55, -10.5, Math.PI, t, { expr: ex(u, [[0, "focus"], [0.7, "suspicious"]]), armsUp: (1 - k) * 0.8, lean: (1 - k) * 0.25 }, 0.05 + k * 1.12);
      (a.root.userData.bino as THREE.Object3D).visible = true; } },
  // 44 — SEUL PLAN FIXE : caméra à la place de la vitre ; il se colle contre la vitre et écarquille les yeux sur « et… »
  { w: "j'ai colle", focus: [V(-2.5, 0, -10), 5], cam: () => ({ P: V(-2.55, 2.3, -12.6), T: V(-2.55, 2.25, -8.0), fov: 46 }),
    st: (w, u, t) => { const eT = W[W.length - 1].s, sh = t >= eT - 0.08; const k = sm(u / 0.55);
      const a = put(w, "hero", -2.55, -10.1 - k * 0.98, Math.PI, t, { expr: sh ? "shock" : ex(u, [[0, "suspicious"], [0.5, "focus"]]), lean: k * 0.12, armL: -1.9 * k, armR: -1.9 * k }, 1.17);
      (a.root.userData.bino as THREE.Object3D).visible = true; w.vil.home.setCurtains(0); w.vil.home.glass[0].visible = false; w.vil.home.frames[0].visible = false; w.vil.home.muntins[0].forEach((m) => (m.visible = false)); if (sh && w.cam) w.burst.set(head(a), w.cam, 1, t, 0.4); w.vitre.visible = true; w.vitre.position.set(-2.55, 2.0, -11.42); w.inL.position.set(-2.15, 2.85, -12.5); w.inL.intensity = 2.0 + 1.0 * k; } }, // lumière chaude de l'intérieur sur le visage
];

// --------- index des plans (début = 2 images avant le premier mot du plan) ---------
const STARTS = SHOTS.map((s, i) => (i === 0 ? 0 : Math.max(0, Math.round(W[find(s.w)].s * FPS) - 2)));
export const shotAt = (f: number) => { let i = 0; while (i + 1 < STARTS.length && f >= STARTS[i + 1]) i++; return i; };
export const uOf = (i: number, f: number) => { const a = STARTS[i], b = i + 1 < STARTS.length ? STARTS[i + 1] : TOTAL; return cl((f - a) / Math.max(1, b - a)); };
export const SHOT_STARTS = STARTS;

/** passants d'arrière-plan : marchent en continu sur les trottoirs, cachés s'ils passeraient trop près de la caméra */
const EXTRA: [string, number, number, number][] = [["v1", 5.5, 1.1, 0], ["v2", -5.5, -1.2, 40], ["v3", 5.6, -0.9, 85], ["v6", -5.6, 1.0, 120], ["v4", 5.4, 1.4, 160], ["v5", -5.4, -1.3, 200]];
const extras = (w: World, t: number) => { const c = w.cam?.position; for (const [k, z, sp, off] of EXTRA) { const a = w.actors[k]; if (a.root.visible) continue;
    const x = ((((t * sp + off) % 90) + 90) % 90) - 45; if (c && (Math.hypot(x - c.x, z - c.z) < 7 || Math.abs(x) < 3.5)) continue; put(w, k, x, z, sp > 0 ? Math.PI / 2 : -Math.PI / 2, t, { walk: 1.1, expr: "smile" }); } };
/** remet le décor à zéro puis applique le plan */
export const applyShot = (w: World, i: number, u: number, t: number) => {
  for (const a of Object.values(w.actors)) { a.root.visible = false; a.lArm.visible = true; a.rArm.visible = true; }
  for (const o of Object.values(w.P)) o.visible = false;
  w.tr.visible = false; w.dadCar.visible = false; w.balls.forEach((b) => (b.visible = false)); w.burst.root.visible = false; w.fx.reset(); w.vitre.visible = false; w.inL.intensity = 0;
  const h = w.vil.home; if (h.doorway) h.doorway.visible = false; if (h.vest) h.vest.visible = false; if (h.doorBack) h.doorBack.visible = true; h.setCurtains(0); h.posts.forEach((p) => (p.visible = true)); h.frames.forEach((g) => (g.visible = true)); h.muntins.forEach((l) => l.forEach((m) => (m.visible = true))); w.vil.lamps.forEach((l) => (l.visible = true)); (h.door.userData.leaf as THREE.Group).rotation.y = 0; h.glass.forEach((g) => (g.visible = true));
  const gd = h.root.userData.garageDoor as THREE.Mesh; gd.scale.y = 1; gd.position.y = 1.15;
  w.vil.homeMail.flag.rotation.x = 0; w.vil.homeMail.box.rotation.set(0, 0, 0); for (const b of w.vil.homeBush) b.rotation.z = 0;
  (w.actors.hero.root.userData.bino as THREE.Object3D).visible = false;
  w.vil.tick(t);
  const s = SHOTS[i]; w.vil.focus(s.focus?.[0] ?? V(0, 0, -6), s.focus?.[1] ?? 20, s.sun);
  s.st?.(w, u, t);
  if (!s.inside && i > 0) extras(w, t);
  return s;
};
export const fxOf = (i: number, u: number, t: number): Fx => SHOTS[i].fx?.(u, t) ?? {};
export const isInside = (i: number) => !!SHOTS[i].inside;
