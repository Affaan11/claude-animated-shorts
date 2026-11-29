// Personnages « 24 heures avant » : un squelette commun (hanches, buste, épaules, coudes, genoux), trois familles de formes.
// A = figurines en pâte à modeler (grosse tête, yeux en relief), B = silhouettes de gravure 1912 (réalistes, élancées),
// C = personnages à facettes (low-poly, longues jambes, visage épuré). Tenues d'époque, expressions et poses d'action.
import * as THREE from "three";
import { hash } from "../chateau0/tex";
import type { Style } from "./scene";

export type Outfit = "suit" | "officer" | "stoker" | "dress" | "maid" | "kid" | "girl" | "steward";
export type Hat = "bowler" | "top" | "cap" | "officer" | "lady" | "none";
export type Face = "fear" | "scream" | "anger" | "calm" | "sad" | "shock";
export type Who = { o: Outfit; coat: string; pants?: string; skin?: string; hat?: Hat; hatCol?: string; hair?: string; beard?: boolean; mustache?: boolean; tall?: number };
export type PoseName = "idle" | "panic" | "head" | "cover" | "point" | "punch" | "hit" | "run" | "swim" | "hold" | "pull" | "climb" | "reach" | "sit" | "drown";

const SK = ["#f2c9a4", "#e8b48c", "#d9a07a", "#f5d6bc", "#a8704c"];
type Prop = { head: number; torso: number; leg: number; arm: number; sh: number; hipW: number; limb: number };
const PR: Record<Style, Prop> = {
  A: { head: 0.30, torso: 0.30, leg: 0.30, arm: 0.30, sh: 0.15, hipW: 0.075, limb: 0.06 },
  B: { head: 0.135, torso: 0.33, leg: 0.48, arm: 0.42, sh: 0.115, hipW: 0.055, limb: 0.032 },
  C: { head: 0.16, torso: 0.31, leg: 0.46, arm: 0.41, sh: 0.12, hipW: 0.06, limb: 0.036 },
};

const matCache = new Map<string, THREE.MeshStandardMaterial>();
let clayBump: THREE.CanvasTexture | null = null;
const clay = () => { if (clayBump) return clayBump; const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!;
  g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${hash(i, 1) < 0.5 ? "0,0,0" : "255,255,255"},${0.08 + 0.1 * hash(i, 2)})`; g.lineWidth = 1 + hash(i, 3) * 3; g.beginPath(); const x = hash(i, 4) * 256, y = hash(i, 5) * 256, r = 4 + hash(i, 6) * 14; g.arc(x, y, r, hash(i, 7) * 6, hash(i, 7) * 6 + 1.5 + hash(i, 8)); g.stroke(); }
  clayBump = new THREE.CanvasTexture(cv); clayBump.wrapS = clayBump.wrapT = THREE.RepeatWrapping; return clayBump; };
const M = (st: Style, col: string, extra: THREE.MeshStandardMaterialParameters = {}) => {
  const k = st + col + JSON.stringify(extra); let m = matCache.get(k);
  if (!m) {
    if (st === "A") m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.62, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color(col).lerp(new THREE.Color("#fff"), 0.4), bumpMap: clay(), bumpScale: 1.2, ...extra });
    else m = new THREE.MeshStandardMaterial({ color: col, roughness: st === "C" ? 0.85 : 0.7, flatShading: st === "C", ...extra });
    matCache.set(k, m);
  }
  return m;
};

/** formes par style */
const limbGeo = (st: Style, len: number, r0: number, r1: number) => {
  if (st === "A") { const g = new THREE.CapsuleGeometry((r0 + r1) / 2, Math.max(0.001, len - r0 - r1), 6, 14); g.translate(0, -len / 2, 0); return g; }
  const g = new THREE.CylinderGeometry(r0, r1, len, st === "C" ? 5 : 14, 1); g.translate(0, -len / 2, 0); return g;
};
const ballGeo = (st: Style, r: number) => st === "C" ? new THREE.IcosahedronGeometry(r, 1) : new THREE.SphereGeometry(r, st === "A" ? 28 : 20, st === "A" ? 20 : 14);
const coneGeo = (st: Style, rTop: number, rBot: number, h: number) => { const g = new THREE.CylinderGeometry(rTop, rBot, h, st === "C" ? 7 : 24, 1, st !== "A"); g.translate(0, -h / 2, 0); return g; };

export class Person {
  root = new THREE.Group(); hips = new THREE.Group(); spine = new THREE.Group(); neck = new THREE.Group();
  sh: THREE.Group[] = [new THREE.Group(), new THREE.Group()]; el: THREE.Group[] = [new THREE.Group(), new THREE.Group()];
  hip: THREE.Group[] = [new THREE.Group(), new THREE.Group()]; kn: THREE.Group[] = [new THREE.Group(), new THREE.Group()];
  face = new THREE.Group(); brows: THREE.Mesh[] = []; mouth!: THREE.Mesh; H: number; st: Style; p: Prop; legLen: number;
  constructor(st: Style, w: Who, seed = 0) {
    this.st = st; const p = (this.p = PR[st]);
    const kid = w.o === "kid" || w.o === "girl", H = (this.H = (kid ? 1.2 : w.o === "dress" || w.o === "maid" ? 1.64 : 1.76) * (w.tall ?? 1));
    const skin = M(st, w.skin ?? SK[Math.floor(hash(seed, 9) * SK.length)]), coat = M(st, w.coat), pants = M(st, w.pants ?? "#2a2a30");
    const shoe = M(st, "#151416", { roughness: 0.4 }), white = M(st, "#f2eee4"), dark = M(st, "#141012", { roughness: 0.5 });
    const hairM = M(st, w.hair ?? ["#2a1c14", "#5a3a22", "#8a6a3a", "#1a1614", "#c8c0b4"][Math.floor(hash(seed, 4) * 5)]);
    const skirt = w.o === "dress" || w.o === "maid" || w.o === "girl";
    const hp = kid && st !== "A" ? { ...p, head: p.head * 1.35, leg: p.leg * 0.92 } : p;
    const s = H, legL = (this.legLen = hp.leg * s), torL = hp.torso * s, headR = (hp.head * s) / 2, armL = hp.arm * s, r = hp.limb * s;
    const add = (par: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
    this.root.add(this.hips); this.hips.position.y = legL + r * 0.4;
    // jambes
    [1, -1].forEach((sd, i) => {
      const h = this.hip[i]; h.position.set(sd * hp.hipW * s, 0, 0); this.hips.add(h);
      add(h, limbGeo(st, legL * 0.5, r * 1.25, r * 1.05), skirt ? skin : pants);
      const k = this.kn[i]; k.position.y = -legL * 0.5; h.add(k);
      add(k, limbGeo(st, legL * 0.47, r * 1.0, r * 0.8), skirt ? M(st, "#e8e0d4") : pants);
      const ft = add(k, st === "C" ? new THREE.BoxGeometry(r * 2, r * 1.2, r * 3.6) : ballGeo(st, r * 1.3), shoe, 0, -legL * 0.47, r * 0.9); if (st !== "C") ft.scale.set(1, 0.7, 1.8);
    });
    // buste
    this.hips.add(this.spine);
    const tor = add(this.spine, st === "A" ? (() => { const g = new THREE.CapsuleGeometry(hp.sh * s * 0.78, torL * 0.55, 8, 20); g.translate(0, torL * 0.5, 0); return g; })()
      : (() => { const g = new THREE.CylinderGeometry(hp.sh * s * 0.95, hp.hipW * s * 1.75, torL, st === "C" ? 6 : 20); g.translate(0, torL / 2, 0); return g; })(), coat);
    tor.scale.z = st === "A" ? 0.85 : 0.62;
    if (skirt) { const sk = add(this.hips, coneGeo(st, hp.hipW * s * 1.6, hp.hipW * s * (w.o === "girl" ? 3.4 : 4.4), legL * (w.o === "girl" ? 0.7 : 1.0) + r * 0.4), w.o === "maid" ? M(st, "#16141a") : coat, 0, r * 0.4, 0); sk.scale.z = 0.85;
      if (w.o === "maid") { const ap = add(this.hips, new THREE.BoxGeometry(hp.hipW * s * 3.2, legL * 0.75, 0.01), white, 0, -legL * 0.37, hp.hipW * s * 2.6); ap.rotation.x = -0.12; } }
    if (w.o === "suit" || w.o === "officer" || w.o === "steward") { // pans de veste
      const tail = add(this.hips, coneGeo(st, hp.hipW * s * 1.75, hp.hipW * s * 2.4, legL * (w.o === "officer" ? 0.32 : 0.42)), coat, 0, r * 0.4, 0); tail.scale.z = 0.7; }
    if (w.o === "suit" || w.o === "officer" || w.o === "steward") { // plastron, col, cravate
      const fz = (st === "A" ? 0.85 * hp.sh * s * 0.78 : 0.62 * hp.sh * s * 0.95) * 0.98;
      const bib = add(this.spine, new THREE.CircleGeometry(hp.sh * s * 0.38, 3), w.o === "steward" ? white : white, 0, torL * 0.82, fz); bib.rotation.z = -Math.PI / 2; bib.scale.y = 1.6;
      add(this.spine, new THREE.BoxGeometry(r * 0.5, torL * 0.28, 0.005), dark, 0, torL * 0.78, fz + 0.004);
      if (w.o === "officer") for (const x of [-1, 1]) for (let b = 0; b < 3; b++) add(this.spine, ballGeo(st, r * 0.22), M(st, "#e0b048", { metalness: 0.8, roughness: 0.3 }), x * hp.sh * s * 0.32, torL * (0.25 + b * 0.18), fz);
    }
    if (w.o === "stoker") { add(this.spine, new THREE.BoxGeometry(hp.sh * s * 0.5, torL * 0.6, 0.005), M(st, "#3a2e26"), 0, torL * 0.45, (st === "A" ? 0.85 * hp.sh * s * 0.78 : 0.62 * hp.sh * s * 0.95) * 0.99); }
    // bras
    [1, -1].forEach((sd, i) => {
      const a = this.sh[i]; a.position.set(sd * hp.sh * s * 0.98, torL * (st === "A" ? 0.92 : 0.94), 0); this.spine.add(a);
      const sleeve = w.o === "stoker" ? skin : coat;
      add(a, limbGeo(st, armL * 0.5, r * 1.05, r * 0.9), sleeve);
      const e = this.el[i]; e.position.y = -armL * 0.5; a.add(e);
      add(e, limbGeo(st, armL * 0.42, r * 0.9, r * 0.75), w.o === "stoker" || w.o === "girl" ? skin : coat);
      const hd = add(e, st === "B" ? new THREE.BoxGeometry(r * 1.2, r * 2.6, r * 0.7) : ballGeo(st, r * (st === "A" ? 1.35 : 1.05)), skin, 0, -armL * 0.42 - r * 0.8, 0); if (st === "A") hd.scale.set(1, 1.1, 0.8);
      if (w.o !== "stoker" && w.o !== "girl") add(e, limbGeo(st, r * 0.6, r * 0.95, r * 0.95), w.o === "maid" ? white : white, 0, -armL * 0.39, 0);
    });
    // tête
    this.neck.position.y = torL * (st === "A" ? 1.0 : 1.0); this.spine.add(this.neck);
    if (st !== "A") add(this.neck, limbGeo(st, headR * 0.5, r * 1.0, r * 1.0).translate(0, headR * 0.5, 0), skin);
    const hc = new THREE.Group(); hc.position.y = headR * (st === "A" ? 0.85 : 1.25); this.neck.add(hc);
    const head = add(hc, ballGeo(st, headR), skin); head.scale.set(st === "B" ? 0.86 : 1, st === "B" ? 1.12 : st === "C" ? 1.08 : 0.95, st === "B" ? 0.95 : 0.98);
    if (w.o === "suit" || w.o === "officer" || w.o === "steward") { const col = add(this.neck, limbGeo(st, headR * 0.35, r * 1.35, r * 1.35).translate(0, headR * 0.3, 0), white); col.position.y = 0; }
    // cheveux
    const hairCap = add(hc, new THREE.SphereGeometry(headR * 1.05, st === "C" ? 7 : 24, st === "C" ? 4 : 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM, 0, headR * 0.05, -headR * 0.06);
    hairCap.rotation.x = -0.35;
    if (skirt) { add(hc, ballGeo(st, headR * 0.45), hairM, 0, headR * 0.55, -headR * 0.75); add(hc, ballGeo(st, headR * 0.5), hairM, 0, headR * 0.2, -headR * 0.55); }
    if (w.beard) { const b = add(hc, ballGeo(st, headR * 0.62), hairM, 0, -headR * 0.5, headR * 0.35); b.scale.set(1.1, 0.8, 0.8); }
    if (w.mustache || w.beard) { const m = add(hc, limbGeo(st, headR * 0.7, headR * 0.09, headR * 0.09), hairM, -headR * 0.35, -headR * 0.3, headR * 0.9); m.rotation.z = Math.PI / 2; }
    // chapeau
    const hat = w.hat ?? "none", hm = M(st, w.hatCol ?? "#1a1a1e");
    const brim = (rad: number, y: number, mm = hm) => { const b = add(hc, new THREE.CylinderGeometry(rad, rad, headR * 0.06, st === "C" ? 8 : 28), mm, 0, y, 0); return b; };
    if (hat === "bowler") { brim(headR * 1.4, headR * 0.6); add(hc, new THREE.SphereGeometry(headR * 1.0, st === "C" ? 8 : 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, 0, headR * 0.6, 0); }
    if (hat === "top") { brim(headR * 1.4, headR * 0.62); add(hc, new THREE.CylinderGeometry(headR * 0.92, headR * 0.86, headR * 1.5, st === "C" ? 8 : 24), hm, 0, headR * 1.35, 0); }
    if (hat === "cap") { const c = add(hc, ballGeo(st, headR * 1.08), hm, 0, headR * 0.5, 0); c.scale.set(1, 0.45, 1.1); const v = add(hc, new THREE.BoxGeometry(headR * 1.3, headR * 0.06, headR * 0.6), hm, 0, headR * 0.42, headR * 1.0); v.rotation.x = 0.2; }
    if (hat === "officer") { add(hc, new THREE.CylinderGeometry(headR * 1.12, headR * 1.0, headR * 0.5, st === "C" ? 8 : 24), white, 0, headR * 0.82, 0); add(hc, new THREE.CylinderGeometry(headR * 1.02, headR * 1.02, headR * 0.22, st === "C" ? 8 : 24), dark, 0, headR * 0.55, 0);
      const v = add(hc, new THREE.BoxGeometry(headR * 1.2, headR * 0.06, headR * 0.6), dark, 0, headR * 0.47, headR * 0.95); v.rotation.x = 0.25; }
    if (hat === "lady") { const b = brim(headR * 2.0, headR * 0.7); b.rotation.x = -0.12; add(hc, ballGeo(st, headR * 0.8), hm, 0, headR * 0.85, -headR * 0.1).scale.y = 0.6;
      for (let k = 0; k < 4; k++) add(hc, ballGeo(st, headR * 0.22), M(st, ["#e8506a", "#f2e6d0", "#c84a8a", "#f6c45a"][k]), Math.cos(k) * headR * 0.9, headR * 0.95, Math.sin(k) * headR * 0.6 - headR * 0.3); }
    // visage
    hc.add(this.face); this.face.position.z = headR * (st === "B" ? 0.9 : 0.94);
    const eyeY = st === "A" ? headR * 0.12 : headR * 0.1, eyeX = headR * (st === "A" ? 0.36 : 0.32);
    for (const sd of [-1, 1]) {
      if (st === "A") { add(this.face, new THREE.SphereGeometry(headR * 0.2, 16, 12), M("A", "#fbf8f0", { roughness: 0.25 }), sd * eyeX, eyeY, 0); add(this.face, new THREE.SphereGeometry(headR * 0.1, 12, 10), M("A", "#121014", { roughness: 0.2 }), sd * eyeX, eyeY, headR * 0.14); }
      else if (st === "B") { const e = add(this.face, new THREE.SphereGeometry(headR * 0.09, 10, 8), dark, sd * eyeX, eyeY, -headR * 0.06); e.scale.set(1.4, 0.8, 0.5); }
      else add(this.face, new THREE.BoxGeometry(headR * 0.18, headR * 0.12, headR * 0.05), dark, sd * eyeX, eyeY, 0);
      const br = add(this.face, new THREE.BoxGeometry(headR * (st === "A" ? 0.36 : 0.3), headR * (st === "A" ? 0.09 : 0.06), headR * 0.06), hairM, sd * eyeX, eyeY + headR * (st === "A" ? 0.3 : 0.2), st === "A" ? headR * 0.05 : 0);
      this.brows.push(br);
    }
    if (st === "A") add(this.face, new THREE.SphereGeometry(headR * 0.14, 12, 10), skin, 0, -headR * 0.08, headR * 0.06);
    if (st === "B") { const n = add(this.face, new THREE.ConeGeometry(headR * 0.12, headR * 0.35, 4), skin, 0, -headR * 0.06, headR * 0.08); n.rotation.x = 1.25; }
    if (st === "C") { const n = add(this.face, new THREE.ConeGeometry(headR * 0.12, headR * 0.28, 3), skin, 0, -headR * 0.08, headR * 0.06); n.rotation.x = 1.3; }
    this.mouth = add(this.face, new THREE.SphereGeometry(headR * 0.2, 14, 10), M(st, "#3a0e12", { roughness: 0.5 }), 0, -headR * 0.42, st === "A" ? -headR * 0.02 : -headR * 0.06);
  }
  /** expression : sourcils + bouche */
  expr(f: Face) {
    const [bl, br] = this.brows, inner = { fear: 0.45, scream: 0.5, anger: -0.5, calm: 0, sad: 0.35, shock: 0.15 }[f], lift = { fear: 1.25, scream: 1.3, anger: 0.85, calm: 1, sad: 1, shock: 1.45 }[f];
    bl.rotation.z = inner; br.rotation.z = -inner; bl.position.y *= lift; br.position.y *= lift;
    const m = { fear: [0.8, 0.9], scream: [0.95, 1.6], anger: [1.3, 0.75], calm: [0.9, 0.18], sad: [0.8, 0.22], shock: [0.7, 1.2] }[f];
    this.mouth.scale.set(m[0], m[1], 0.5);
    return this;
  }
  /** pose : rotations des articulations (bras pendants = 0 ; x négatif = vers l'avant) */
  pose(n: PoseName, seed = 0) {
    const j = (a: number) => a + (hash(seed, 11) - 0.5) * 0.25;
    const S = (i: number, x: number, z: number, e = 0) => { this.sh[i].rotation.set(x, 0, z); this.el[i].rotation.x = e; };
    const L = (i: number, h: number, k: number) => { this.hip[i].rotation.x = h; this.kn[i].rotation.x = k; };
    S(0, 0.05, 0.08, -0.15); S(1, 0.05, -0.08, -0.15); L(0, 0, 0); L(1, 0, 0); this.spine.rotation.set(0, 0, 0); this.neck.rotation.set(0, 0, 0);
    switch (n) {
      case "panic": S(0, j(-2.7), 0.45, -0.35); S(1, j(-2.5), -0.5, -0.5); this.neck.rotation.x = -0.25; L(0, -0.15, 0.2); break;
      case "head": S(0, -2.2, 0.95, -2.1); S(1, -2.2, -0.95, -2.1); this.neck.rotation.x = -0.15; break;
      case "cover": S(0, -1.25, 0.1, -2.25); S(1, -1.25, -0.1, -2.25); this.neck.rotation.x = 0.25; this.spine.rotation.x = 0.12; break;
      case "point": S(1, -1.6, -0.15, -0.05); S(0, -0.5, 0.3, -1.0); this.neck.rotation.y = -0.2; break;
      case "punch": S(1, -1.5, 0.15, -0.1); S(0, -1.1, 0.2, -2.0); this.spine.rotation.set(0.15, -0.35, 0); L(0, -0.45, 0.3); L(1, 0.35, 0.15); break;
      case "hit": S(0, -0.6, 1.3, -0.4); S(1, -1.0, -1.1, -0.3); this.spine.rotation.set(-0.3, 0.2, 0.1); this.neck.rotation.set(-0.35, 0.3, 0); L(0, 0.3, 0.1); L(1, -0.35, 0.4); break;
      case "run": S(0, 0.8, 0.1, -1.5); S(1, -1.1, -0.1, -1.4); L(0, -0.75, 0.5); L(1, 0.5, 1.1); this.spine.rotation.x = 0.25; this.neck.rotation.x = -0.15; break;
      case "swim": S(0, j(-2.9), 0.3, -0.3); S(1, -1.5, -0.7, -0.5); this.neck.rotation.x = -0.35; this.spine.rotation.x = -0.15; break;
      case "drown": S(0, -2.95, 0.15, 0); S(1, -2.95, -0.15, -0.1); this.neck.rotation.x = -0.5; break;
      case "hold": S(0, -0.95, 0.05, -1.35); S(1, -0.95, -0.05, -1.35); this.neck.rotation.x = 0.1; break;
      case "pull": S(0, -2.0, 0.15, -0.6); S(1, -1.8, -0.15, -0.7); this.spine.rotation.x = -0.25; L(0, -0.35, 0.3); L(1, 0.25, 0.2); break;
      case "climb": S(0, -1.3, 0.3, -0.7); S(1, -1.3, -0.3, -0.7); L(0, -1.45, 1.7); this.spine.rotation.x = 0.2; break;
      case "reach": S(0, -1.45, 0.1, -0.1); S(1, -1.5, -0.1, -0.15); this.spine.rotation.x = 0.3; this.neck.rotation.x = -0.2; L(0, -0.3, 0.2); break;
      case "sit": L(0, -1.5, 1.5); L(1, -1.5, 1.5); this.hips.position.y = this.legLen * 0.5; S(0, -0.4, 0.15, -0.9); S(1, -0.6, -0.15, -1.2); break;
    }
    return this;
  }
}
