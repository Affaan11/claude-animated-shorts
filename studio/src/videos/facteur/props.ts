// « Le Facteur » : accessoires (pancarte, table d'anniversaire, vélo à nœud, chaussettes, thermomètre, soupe, jumelles,
// poussette, trottinette) et pièces intérieures (chambre, salon) avec une vraie fenêtre qui donne sur le village.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, hash } from "./tex";
import { M, V } from "./village";

const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
const bx = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = 0) => add(p, r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 20) => add(p, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z);
const grp = (p?: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; };
const txt = (s: string, bg: string, fg: string, w = 512, h = 256, font = "Arial Black, Arial") => ctex(`fp_${s}_${bg}_${fg}`, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.font = `bold ${Math.round(h * 0.42)}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, w / 2, h / 2 + 4); });

/** pancarte tenue à deux mains (« DIMANCHE ») */
export const sign = (s: string) => { const g = grp(); bx(g, 1.1, 0.6, 0.04, new THREE.MeshStandardMaterial({ map: txt(s, "#f6f0e2", "#c4303c"), roughness: 0.7 }), 0, 0, 0);
  bx(g, 1.16, 0.66, 0.03, M("#8a5a32", 0.8), 0, 0, -0.025); bx(g, 0.05, 0.8, 0.05, M("#8a5a32", 0.8), 0, -0.6, -0.05); return g; };
/** table d'anniversaire : nappe rose, gâteau à bougies, cadeaux */
export const party = () => { const g = grp(); const pink = M("#f28ab0", 0.85, { sheen: 1, sheenColor: new THREE.Color("#ffffff") }, "nappe");
  bx(g, 2.4, 0.06, 1.1, pink, 0, 0.78, 0, 0.02); bx(g, 2.42, 0.4, 1.12, pink, 0, 0.6, 0, 0.02);
  for (const [x, z] of [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]]) bx(g, 0.07, 0.4, 0.07, M("#f2efe8", 0.6), x, 0.2, z);
  const cake = grp(g, 0, 0.81, 0); cyl(cake, 0.28, 0.28, 0.2, M("#fff2e0", 0.6), 0, 0.1, 0, 28); cyl(cake, 0.29, 0.29, 0.04, M("#e85a8a", 0.5), 0, 0.2, 0, 28); cyl(cake, 0.2, 0.2, 0.12, M("#fff2e0", 0.6), 0, 0.28, 0, 24);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; cyl(cake, 0.012, 0.012, 0.12, M(["#4aa8e8", "#f2c230", "#2fae7a"][i % 3], 0.5), Math.cos(a) * 0.12, 0.4, Math.sin(a) * 0.12, 6);
    add(cake, new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshStandardMaterial({ color: "#ffd060", emissive: "#ffa020", emissiveIntensity: 3 }), Math.cos(a) * 0.12, 0.48, Math.sin(a) * 0.12, false); }
  for (const [x, z, c, r, s] of [[-0.8, 0.1, "#3e8ad8", "#f2c230", 0.32], [0.75, -0.05, "#2fae7a", "#e8503a", 0.28], [0.55, 0.3, "#f2c230", "#3e5f86", 0.22], [-0.45, -0.25, "#a99af0", "#ffffff", 0.2]] as [number, number, string, string, number][]) {
    const p = grp(g, x, 0.81 + s / 2, z); bx(p, s, s, s, M(c, 0.5, { clearcoat: 0.6 }), 0, 0, 0, 0.02); bx(p, s + 0.01, s + 0.01, 0.05, M(r, 0.4), 0, 0, 0); bx(p, 0.05, s + 0.01, s + 0.01, M(r, 0.4), 0, 0, 0);
    add(p, new THREE.TorusGeometry(0.06, 0.02, 6, 12), M(r, 0.4), 0.04, s / 2 + 0.04, 0).rotation.y = 0.6; add(p, new THREE.TorusGeometry(0.06, 0.02, 6, 12), M(r, 0.4), -0.04, s / 2 + 0.04, 0).rotation.y = -0.6; }
  // guirlande de fanions
  for (let i = 0; i < 9; i++) { const f = add(g, new THREE.ConeGeometry(0.1, 0.22, 3), M(["#e8503a", "#f2c230", "#3e8ad8", "#2fae7a"][i % 4], 0.6, { side: THREE.DoubleSide }, "fanion"), -1.2 + i * 0.3, 2.3 - Math.sin((i / 8) * Math.PI) * 0.25, -0.5, false); f.rotation.x = Math.PI; f.scale.z = 0.15; }
  return g; };
/** vélo d'enfant avec un énorme nœud cadeau */
export const bike = () => { const g = grp(); const red = M("#d8342c", 0.3, { clearcoat: 1, clearcoatRoughness: 0.1 }, "bike"), blk = M("#1d1d20", 0.7), chrome = M("#d0d4dc", 0.2, { metalness: 0.9 }, "chrome");
  for (const x of [-0.42, 0.42]) { const w = add(g, new THREE.TorusGeometry(0.26, 0.04, 8, 28), blk, x, 0.3, 0); w.rotation.y = Math.PI / 2; for (let k = 0; k < 6; k++) { const s = add(g, new THREE.CylinderGeometry(0.006, 0.006, 0.5, 4), chrome, x, 0.3, 0, false); s.rotation.x = (k / 6) * Math.PI; } }
  const bar = (x0: number, y0: number, x1: number, y1: number) => { const l = Math.hypot(x1 - x0, y1 - y0), o = add(g, new THREE.CylinderGeometry(0.03, 0.03, l, 8), red, (x0 + x1) / 2, (y0 + y1) / 2, 0); o.rotation.z = Math.atan2(x0 - x1, y1 - y0); };
  bar(-0.42, 0.3, -0.05, 0.65); bar(-0.05, 0.65, 0.35, 0.68); bar(-0.42, 0.3, 0.05, 0.3); bar(0.05, 0.3, -0.05, 0.65); bar(0.05, 0.3, 0.35, 0.68); bar(0.35, 0.68, 0.42, 0.3);
  bx(g, 0.22, 0.05, 0.1, blk, -0.08, 0.72, 0, 0.02); cyl(g, 0.02, 0.02, 0.25, chrome, 0.36, 0.8, 0).rotation.z = 0.2; const hb = cyl(g, 0.018, 0.018, 0.45, chrome, 0.38, 0.9, 0); hb.rotation.x = Math.PI / 2;
  // nœud
  const bow = grp(g, -0.05, 0.95, 0), rib = M("#f2c230", 0.4, { sheen: 1, sheenColor: new THREE.Color("#fff4c0") }, "bow");
  for (const s of [-1, 1]) { const l = add(bow, new THREE.TorusGeometry(0.14, 0.05, 8, 20), rib, s * 0.14, 0.05, 0); l.scale.set(1, 0.8, 0.5); l.rotation.z = s * 0.4; const t = bx(bow, 0.06, 0.28, 0.03, rib, s * 0.08, -0.16, 0); t.rotation.z = s * 0.35; }
  add(bow, new THREE.SphereGeometry(0.07, 12, 10), rib, 0, 0.04, 0); return g; };
/** paire de chaussettes grises (offertes par papa) */
export const socks = () => { const g = grp(), m = M("#9a9a9e", 0.95, { sheen: 1, sheenColor: new THREE.Color("#ffffff") }, "socks"), st = M("#c4c4c8", 0.95, {}, "sockS");
  for (const x of [-0.06, 0.07]) { const s = grp(g, x, 0, 0); bx(s, 0.09, 0.3, 0.06, m, 0, 0, 0, 0.03); bx(s, 0.09, 0.08, 0.16, m, 0, -0.13, 0.05, 0.035); bx(s, 0.095, 0.03, 0.065, st, 0, 0.12, 0); s.rotation.z = x * 2; } return g; };
export const thermometer = () => { const g = grp(); cyl(g, 0.012, 0.012, 0.16, M("#f6f6f8", 0.2, { clearcoat: 1 }, "thermo"), 0, 0, 0, 8).rotation.z = Math.PI / 2; add(g, new THREE.SphereGeometry(0.016, 8, 6), M("#e8303a", 0.3, { emissive: "#c01020", emissiveIntensity: 0.4 }, "thermR"), 0.08, 0, 0); return g; };
export const soup = () => { const g = grp(); const bowl = add(g, new THREE.SphereGeometry(0.14, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M("#f2efe8", 0.3, { side: THREE.DoubleSide, clearcoat: 0.8 }, "bowl"), 0, 0.1, 0); void bowl;
  cyl(g, 0.13, 0.13, 0.01, M("#e8a040", 0.3, { emissive: "#a05010", emissiveIntensity: 0.15 }, "soupL"), 0, 0.075, 0, 20); for (let i = 0; i < 3; i++) { const s = add(g, new THREE.TorusGeometry(0.04, 0.008, 6, 12, Math.PI), M("#ffffff", 0.9, { transparent: true, opacity: 0.5 }, "steam"), -0.04 + i * 0.04, 0.16 + i * 0.03, 0, false); s.rotation.z = Math.PI / 2; }
  const sp = cyl(g, 0.008, 0.008, 0.22, M("#d0d4dc", 0.2, { metalness: 0.9 }, "chrome"), 0.06, 0.15, 0, 6); sp.rotation.z = -0.5; return g; };
export const binoculars = () => { const g = grp(), m = M("#22262c", 0.4, { metalness: 0.3 }, "bino");
  for (const x of [-0.06, 0.06]) { cyl(g, 0.04, 0.045, 0.14, m, x, 0, 0, 14).rotation.x = Math.PI / 2; add(g, new THREE.CircleGeometry(0.035, 14), M("#6aa0d0", 0.05, { metalness: 0.5 }, "lens"), x, 0, 0.071, false); }
  bx(g, 0.06, 0.04, 0.06, m, 0, 0, 0); return g; };
/** poussette (le bébé moustachu s'assoit dedans) */
export const stroller = () => { const g = grp(), c = M("#3e8a8a", 0.6, { sheen: 1, sheenColor: new THREE.Color("#cfeee8") }, "strol"), cd = M("#2f6e6e", 0.6, {}, "strolD"), f = M("#2a2a2e", 0.35, { metalness: 0.7 }, "strolF"), wh = M("#1d1d20", 0.7, {}, "strolW");
  // nacelle : fond + 4 parois matelassées (le bébé s'assoit dedans, rien ne dépasse sauf la tête et le haut du buste)
  const seat = grp(g, 0, 0.5, 0); bx(seat, 0.5, 0.06, 0.62, cd, 0, 0, 0, 0.02);
  bx(seat, 0.06, 0.36, 0.62, c, -0.25, 0.18, 0, 0.03); bx(seat, 0.06, 0.36, 0.62, c, 0.25, 0.18, 0, 0.03); bx(seat, 0.5, 0.42, 0.06, c, 0, 0.21, 0.3, 0.03); bx(seat, 0.5, 0.26, 0.06, c, 0, 0.13, -0.3, 0.03);
  for (const x of [-0.25, 0.25]) bx(seat, 0.075, 0.05, 0.64, cd, x, 0.37, 0, 0.02);
  // capote repliée derrière la tête (côté poignée, +z)
  for (let i = 0; i < 4; i++) { const h = add(seat, new THREE.TorusGeometry(0.27 - i * 0.015, 0.035, 8, 20, Math.PI), i % 2 ? cd : c, 0, 0.36, 0.3 - i * 0.05); h.rotation.set(-0.35 - i * 0.18, 0, 0); h.scale.set(1, 0.9, 1); }
  // châssis + roues
  for (const x of [-0.27, 0.27]) { const l1 = cyl(g, 0.015, 0.015, 0.75, f, x, 0.3, -0.12, 8); l1.rotation.x = 0.55; const l2 = cyl(g, 0.015, 0.015, 0.75, f, x, 0.3, 0.12, 8); l2.rotation.x = -0.55;
    for (const z of [-0.33, 0.33]) { const w = add(g, new THREE.TorusGeometry(0.09, 0.028, 8, 18), wh, x + Math.sign(x) * 0.03, 0.1, z); w.rotation.y = Math.PI / 2; add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10).rotateZ(Math.PI / 2), f, x + Math.sign(x) * 0.03, 0.1, z); } }
  // poignée derrière
  for (const x of [-0.22, 0.22]) { const p = cyl(g, 0.016, 0.016, 0.62, f, x, 0.85, 0.48, 8); p.rotation.x = -0.45; }
  const hb = cyl(g, 0.03, 0.03, 0.5, M("#1d1d20", 0.8), 0, 1.13, 0.61, 10); hb.rotation.z = Math.PI / 2;
  bx(g, 0.42, 0.05, 0.28, f, 0, 0.16, 0, 0.01); return g; };
export const scooter = () => { const g = grp(), m = M("#e8503a", 0.3, { clearcoat: 1 }, "scoot"), f = M("#1d1d20", 0.6);
  bx(g, 0.18, 0.04, 0.75, m, 0, 0.1, 0, 0.02); for (const z of [-0.36, 0.36]) { const w = add(g, new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), f, 0, 0.07, z); w.rotation.z = Math.PI / 2; }
  cyl(g, 0.02, 0.02, 0.8, M("#d0d4dc", 0.2, { metalness: 0.9 }, "chrome"), 0, 0.5, 0.36); cyl(g, 0.02, 0.02, 0.4, f, 0, 0.9, 0.36).rotation.z = Math.PI / 2; return g; };
/** traits de soupçon / de surprise (petits tirets autour d'une tête, toujours face caméra) */
export class Burst { root = new THREE.Group(); dashes: THREE.Mesh[] = [];
  constructor(col = "#ffffff", n = 7) { const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, depthTest: false, fog: false }); for (let i = 0; i < n; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.14), m); d.renderOrder = 10; this.root.add(d); this.dashes.push(d); } }
  /** at : centre (tête), cam : caméra, k : 0..1 (apparition), t : temps (vibration) */
  set(at: THREE.Vector3, cam: THREE.Camera, k: number, t: number, r = 0.42, arc = Math.PI * 0.9) { this.root.visible = k > 0.01; if (!this.root.visible) return; this.root.position.copy(at); this.root.quaternion.copy(cam.quaternion);
    const n = this.dashes.length; this.dashes.forEach((d, i) => { const a = Math.PI / 2 - arc / 2 + (i / (n - 1)) * arc, rr = r * (0.9 + 0.12 * Math.sin(t * 20 + i)); d.position.set(Math.cos(a) * rr * (i % 2 ? 1 : 1.08), Math.sin(a) * rr, 0); d.rotation.z = a - Math.PI / 2; d.scale.set(1, k, 1); }); } }

// ---------------- pièces intérieures ----------------
const wallTex = (a: string, b: string) => ctex(`fwall_${a}${b}`, 256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { g.fillStyle = b; g.fillRect(x, 0, 12, 256); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${hash(i, 3) * 0.04})`; g.fillRect(hash(i, 1) * 256, hash(i, 2) * 256, 2, 2); } }, true);
const woodTex = () => ctex("fwood", 256, 256, (g) => { for (let y = 0; y < 256; y += 32) { const l = 0.85 + hash(y, 1) * 0.2; g.fillStyle = `rgb(${190 * l},${130 * l},${84 * l})`; g.fillRect(0, y, 256, 31); g.fillStyle = "rgba(60,30,10,0.35)"; g.fillRect(0, y + 31, 256, 1);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(90,50,20,${0.08 + hash(y + i, 2) * 0.1})`; g.beginPath(); g.moveTo(0, y + hash(y + i, 3) * 30); g.bezierCurveTo(80, y + hash(y + i, 4) * 30, 170, y + hash(y + i, 5) * 30, 256, y + hash(y + i, 6) * 30); g.stroke(); } } }, true);
/** pièce de 5 x 4 m, fenêtre (ouverture réelle) au milieu du mur +z ; kind : chambre (lit) ou salon (canapé) */
export class Room { root = new THREE.Group(); win: THREE.Vector3; bedY = 0; curtains: THREE.Mesh[] = [];
  constructor(p: THREE.Object3D, pos: THREE.Vector3, ry: number, kind: "chambre" | "salon") {
    const r = this.root; r.position.copy(pos); r.rotation.y = ry; p.add(r);
    const W = 5, D = 4.4, H = 2.7, wm = M("#ffffff", 0.9, { map: kind === "chambre" ? wallTex("#9ec8e8", "#b2d4ee") : wallTex("#f2dcb0", "#f6e4c0") }, `rw${kind}`);
    const fl = add(r, new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), M("#ffffff", 0.6, { map: woodTex() }, "rfloor"), 0, 0.01, 0, false); fl.receiveShadow = true;
    bx(r, W, 0.1, D, M("#fbf8f2", 0.9, {}, "ceil"), 0, H + 0.05, 0);
    bx(r, W, H, 0.12, wm, 0, H / 2, -D / 2); bx(r, 0.12, H, D, wm, -W / 2, H / 2, 0); bx(r, 0.12, H, D, wm, W / 2, H / 2, 0);
    // mur fenêtre : 4 morceaux autour d'une ouverture 1.3 x 1.3
    const ow = 1.3, oh = 1.3, oy = 1.55; bx(r, (W - ow) / 2, H, 0.12, wm, -(W + ow) / 4, H / 2, D / 2); bx(r, (W - ow) / 2, H, 0.12, wm, (W + ow) / 4, H / 2, D / 2);
    bx(r, ow, oy - oh / 2, 0.12, wm, 0, (oy - oh / 2) / 2, D / 2); bx(r, ow, H - oy - oh / 2, 0.12, wm, 0, H - (H - oy - oh / 2) / 2, D / 2);
    const trim = M("#ffffff", 0.5, {}, "rtrim"); bx(r, ow + 0.16, 0.08, 0.2, trim, 0, oy - oh / 2, D / 2); bx(r, ow + 0.16, 0.08, 0.2, trim, 0, oy + oh / 2, D / 2); for (const s of [-1, 1]) bx(r, 0.08, oh, 0.2, trim, s * ow / 2, oy, D / 2);
    bx(r, 0.05, oh, 0.05, trim, 0, oy, D / 2 + 0.05); bx(r, ow, 0.05, 0.05, trim, 0, oy, D / 2 + 0.05);
    this.win = V(0, oy, D / 2);
    const cm = M(kind === "chambre" ? "#f2c230" : "#c4563c", 0.9, { sheen: 1, sheenColor: new THREE.Color("#ffffff"), side: THREE.DoubleSide }, `rcurt${kind}`);
    for (const s of [-1, 1]) { const c = add(r, new THREE.PlaneGeometry(0.5, 1.7), cm, s * (ow / 2 + 0.2), oy - 0.1, D / 2 - 0.1, false); c.userData.side = s; this.curtains.push(c); }
    bx(r, W, 0.12, 0.1, M("#e8e0d0", 0.7, {}, "plinthe"), 0, 0.06, -D / 2 + 0.07);
    // lumière intérieure chaude
    const L1 = new THREE.PointLight("#ffe2b8", 9, 9, 1.4); L1.position.set(0.4, H - 0.4, 0); r.add(L1);
    const L2 = new THREE.PointLight("#cfe4ff", 5, 6, 1.6); L2.position.set(0, oy, D / 2 - 0.6); r.add(L2);
    if (kind === "chambre") { // lit, table de chevet, lampe, poster, jouets
      const bed = new THREE.Group(); bed.position.set(-0.9, 0, -0.6); r.add(bed); bx(bed, 1.3, 0.4, 2.1, M("#8a5a32", 0.7), 0, 0.25, 0, 0.04); bx(bed, 1.22, 0.22, 2.0, M("#f6f4ee", 0.9, {}, "matelas"), 0, 0.55, 0, 0.08);
      bx(bed, 1.26, 0.16, 1.4, M("#3e8ad8", 0.85, { sheen: 1, sheenColor: new THREE.Color("#cfe4ff"), map: ctex("fquilt", 128, 128, (g) => { g.fillStyle = "#3e8ad8"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#f2c230"; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((i % 4) * 32 + 16, Math.floor(i / 4) * 32 + 16, 6, 0, 7); g.fill(); } }, true) }, "quilt"), 0, 0.7, 0.28, 0.07);
      bx(bed, 0.8, 0.18, 0.4, M("#ffffff", 0.9, {}, "oreiller"), 0, 0.74, -0.75, 0.08); bx(bed, 1.3, 0.9, 0.1, M("#8a5a32", 0.7), 0, 0.5, -1.05, 0.04); this.bedY = 0.7;
      const ns = new THREE.Group(); ns.position.set(0.2, 0, -1.4); r.add(ns); bx(ns, 0.5, 0.55, 0.45, M("#e8d8c0", 0.7), 0, 0.28, 0, 0.03); cyl(ns, 0.12, 0.16, 0.3, M("#f2c230", 0.5), 0, 0.72, 0);
      const lamp = add(ns, new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: "#ffd890", emissiveIntensity: 1.2 }), 0, 0.95, 0, false); void lamp;
      const post = add(r, new THREE.PlaneGeometry(0.7, 1.0), new THREE.MeshStandardMaterial({ map: ctex("fposter", 256, 360, (g) => { const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, "#1a2a5a"); gr.addColorStop(1, "#e8603a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 360);
        g.fillStyle = "#f2c230"; g.beginPath(); g.arc(128, 150, 60, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 44px Arial Black"; g.textAlign = "center"; g.fillText("FUSÉE", 128, 300); }), roughness: 0.7 }), 1.2, 1.7, -D / 2 + 0.07, false); void post;
      for (let i = 0; i < 5; i++) bx(r, 0.18, 0.18, 0.18, M(["#e8503a", "#2fae7a", "#f2c230", "#3e8ad8", "#a99af0"][i], 0.5, { clearcoat: 0.5 }), 1.6 - i * 0.22, 0.09, 1.2 + (i % 2) * 0.2, 0.04);
    } else { // salon : canapé, tapis, plante, cadres, lampadaire
      const sofa = new THREE.Group(); sofa.position.set(0, 0, -1.6); r.add(sofa); const sm = M("#4a7a6a", 0.8, { sheen: 1, sheenColor: new THREE.Color("#cfe8dc") }, "sofa");
      bx(sofa, 2.4, 0.45, 0.9, sm, 0, 0.3, 0, 0.1); bx(sofa, 2.4, 0.7, 0.25, sm, 0, 0.75, -0.35, 0.1); for (const s of [-1, 1]) bx(sofa, 0.25, 0.6, 0.9, sm, s * 1.2, 0.5, 0, 0.1);
      for (const s of [-1, 1]) bx(sofa, 0.45, 0.4, 0.15, M("#f2c230", 0.8, {}, "coussin"), s * 0.7, 0.72, -0.18, 0.08);
      add(r, new THREE.CylinderGeometry(1.3, 1.3, 0.02, 40), M("#c4563c", 0.95, { map: ctex("frug", 128, 128, (g) => { g.fillStyle = "#c4563c"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#f2dcb0"; g.lineWidth = 4; for (let k = 1; k < 6; k++) { g.beginPath(); g.arc(64, 64, k * 11, 0, 7); g.stroke(); } }) }, "rug"), 0, 0.02, -0.2, false);
      const pl = new THREE.Group(); pl.position.set(-2.0, 0, -1.7); r.add(pl); cyl(pl, 0.2, 0.15, 0.4, M("#e8e0d0", 0.5), 0, 0.2, 0); for (let i = 0; i < 6; i++) { const l = add(pl, new THREE.SphereGeometry(0.25, 10, 8), M("#4a9a4a", 0.7, {}, "plante"), (hash(i, 1) - 0.5) * 0.4, 0.6 + i * 0.12, (hash(i, 2) - 0.5) * 0.4); l.scale.set(1, 0.5, 0.6); }
      for (const [x, c] of [[-0.8, "#3e8ad8"], [0.3, "#f2c230"], [1.2, "#e85a8a"]] as [number, string][]) { bx(r, 0.55, 0.42, 0.04, M("#5a3a22", 0.6), x, 1.85, -D / 2 + 0.08); bx(r, 0.45, 0.32, 0.02, M(c, 0.6), x, 1.85, -D / 2 + 0.1); }
      const fl2 = new THREE.Group(); fl2.position.set(2.0, 0, -1.6); r.add(fl2); cyl(fl2, 0.02, 0.02, 1.6, M("#2a2a2e", 0.4), 0, 0.8, 0); cyl(fl2, 0.12, 0.28, 0.3, new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: "#ffd890", emissiveIntensity: 0.8 }), 0, 1.7, 0);
    }
  }
  setCurtains(k: number) { for (const c of this.curtains) { const s = c.userData.side as number; c.position.x = s * (0.85 - k * 0.38); c.scale.x = 1 + k * 0.35; } }
}
