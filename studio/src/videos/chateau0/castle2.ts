// « Notre Château » (départ à 0 abonné) : château évolutif en 8 paliers, matières soignées (pierre de taille, tuiles en écailles,
// colombages), villageois partout. Repère local : y = 0 au niveau du plateau (PH), plateau plat jusqu'à r ≈ 82.
//   s0 0 hab. : colline vide, feu de camp, une tente
//   s1 100    : tour de guet en bois + tentes + petite clôture
//   s2 500    : palissade + premières maisons + puits
//   s3 1000   : murailles de pierre + porte fortifiée (la palissade disparaît)
//   s4 2000   : quatre grandes tours + forge (fumée, braises)
//   s5 5000   : donjon, marché, douves, pont-levis
//   s6 10000  : catapultes sur les tours et les remparts
//   s7 20000  : seconde enceinte, 10 tours, grande porte, cathédrale
//   s8 50000  : la plus grande cité du royaume (quartiers, tours de quartier, foule)
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ctex, hash } from "./tex";
import { M, E } from "./kit";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mg = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((q) => (q.index ? q.toNonIndexed() : q)))!;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = cl(x); return t * t * (3 - 2 * t); };
const back = (x: number) => { const t = cl(x), c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ------------------------------------------------------------ géométries à UV en mètres (texture jamais étirée)
const TS = 3.2;
const sbox = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => { const g = new THREE.BoxGeometry(w, h, d), a = g.attributes.uv as THREE.BufferAttribute;
  const dm = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; a.setXY(i, a.getX(i) * dm[f][0] / TS, a.getY(i) * dm[f][1] / TS); }
  return g.translate(x, y + h / 2, z); };
const scyl = (rt: number, rb: number, h: number, seg = 24, y = 0) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg), a = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * Math.round(2 * Math.PI * rb / TS), a.getY(i) * h / TS); return g.translate(0, y + h / 2, 0); };
const scone = (r: number, h: number, seg = 24, y = 0) => { const g = new THREE.ConeGeometry(r, h, seg), a = g.attributes.uv as THREE.BufferAttribute, sl = Math.hypot(r, h);
  for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * Math.round(2 * Math.PI * r / 2.4), a.getY(i) * sl / 2.4); return g.translate(0, y + h / 2, 0); };
const prism = (w: number, h: number, d: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); };
const mesh = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
const grp = (p: THREE.Object3D, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const vc = (q: THREE.BufferGeometry, c: string) => { const cc = new THREE.Color(c), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([cc.r, cc.g, cc.b], i * 3); q.setAttribute("color", new THREE.BufferAttribute(a, 3)); return q; };

// ------------------------------------------------------------ textures peintes
/** pierre de taille (v2) : champ de hauteur calculé (blocs biseautés, joints en creux, surface grenue, éclats) →
 *  couleur (teintes miel / crème / gris chaud par bloc, arêtes usées plus claires, bas des blocs salis, lichen, coulures) + carte de normales */
let ASH: { map: THREE.CanvasTexture; nrm: THREE.CanvasTexture } | null = null;
export const ashlar = () => { if (ASH) return ASH;
  const N = 512, RH = 64, hgt = new Float32Array(N * N), col = new Float32Array(N * N * 3);
  const vn = (x: number, y: number, s: number, k: number) => { const X = x / s, Y = y / s, xi = Math.floor(X), yi = Math.floor(Y), fx = X - xi, fy = Y - yi, n = Math.round(N / s);
    const h = (a: number, b: number) => hash(((a % n) + n) % n * 131 + (((b % n) + n) % n) * 7, k); const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v; };
  const rows: number[][] = []; for (let r = 0; r < N / RH; r++) { const xs: number[] = []; let x = Math.floor(hash(r, 1) * 90); xs.push(x); while (x < N + 200) { x += 70 + Math.floor(hash(r * 17 + xs.length, 2) * 80); xs.push(x); } rows.push(xs); }
  const base = new THREE.Color(), tmp = new THREE.Color();
  for (let y = 0; y < N; y++) { const r = Math.floor(y / RH), xs = rows[r], y0 = r * RH, yl = y - y0;
    for (let x = 0; x < N; x++) {
      let i = 0, xx = x + N; while (i < xs.length - 1 && !(xx >= xs[i] + N * 0 && xx < xs[i + 1])) i++;
      // repère du bloc (avec bouclage horizontal)
      let bi = -1, x0 = 0, x1 = 0; for (let k = 0; k < xs.length - 1; k++) for (const o of [0, -N, N]) { const a = xs[k] + o, b = xs[k + 1] + o; if (x >= a && x < b) { bi = k; x0 = a; x1 = b; } }
      const id = r * 37 + bi, gap = 3.2, e = Math.min(x - x0, x1 - 1 - x, yl, RH - 1 - yl) - gap;
      const grain = vn(x, y, 6, 3) * 0.5 + vn(x, y, 2.5, 4) * 0.25 + vn(x, y, 18, 5) * 0.25;
      const chip = vn(x, y, 10, 9 + id % 5) > 0.82 && e < 9 ? 0.5 : 0;
      let h = e <= 0 ? 0.05 * grain : Math.min(1, e / 7) ** 0.7 * (0.82 + 0.18 * grain) - chip * 0.5 + 0.08 * (vn(x, y, 40, id) - 0.5);
      h = Math.max(0, h); hgt[y * N + x] = h;
      const k3 = (y * N + x) * 3;
      if (e <= 0) { base.setHSL(0.09, 0.12, 0.42 + 0.08 * grain); }
      else { base.setHSL(0.075 + hash(id, 3) * 0.05, 0.22 + hash(id, 4) * 0.22, 0.6 + hash(id, 5) * 0.14);
        base.offsetHSL(0, 0, (grain - 0.5) * 0.08 + (e < 4 ? 0.05 : 0) - (yl / RH) * 0.06 - chip * 0.08);
        const lich = vn(x, y, 30, 21) * vn(x, y, 9, 22); if (lich > 0.42) base.lerp(tmp.setHSL(0.2, 0.32, 0.45), Math.min(0.6, (lich - 0.42) * 3));
        const streak = vn(x * 4, y * 0.25, 16, 23); if (streak > 0.7) base.offsetHSL(0, -0.04, -(streak - 0.7) * 0.25);
        if (hash(id, 6) < 0.12) base.offsetHSL(0, -0.08, -0.08); }                                       // quelques blocs plus gris
      col[k3] = base.r; col[k3 + 1] = base.g; col[k3 + 2] = base.b; } }
  const mk = (fill: (d: Uint8ClampedArray) => void) => { const cv = document.createElement("canvas"); cv.width = cv.height = N; const g = cv.getContext("2d")!, im = g.createImageData(N, N); fill(im.data); g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const H2 = (x: number, y: number) => hgt[((y + N) % N) * N + ((x + N) % N)];
  const map = mk((d) => { for (let i = 0; i < N * N; i++) { const y = Math.floor(i / N), x = i % N, ao = 0.72 + 0.28 * Math.min(1, hgt[i] * 1.6), lit = 1 + 0.18 * (H2(x - 1, y - 1) - H2(x + 1, y + 1));
    for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.min(255, Math.pow(col[i * 3 + c] * ao * lit, 1 / 2.2) * 255); d[i * 4 + 3] = 255; } });
  map.colorSpace = THREE.SRGBColorSpace;
  const nrm = mk((d) => { for (let i = 0; i < N * N; i++) { const y = Math.floor(i / N), x = i % N, nx = (H2(x - 1, y) - H2(x + 1, y)) * 3.2, ny = (H2(x, y + 1) - H2(x, y - 1)) * 3.2, l = Math.hypot(nx, ny, 1);
    d[i * 4] = (nx / l * 0.5 + 0.5) * 255; d[i * 4 + 1] = (ny / l * 0.5 + 0.5) * 255; d[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; d[i * 4 + 3] = 255; } });
  ASH = { map, nrm }; return ASH; };
export const ashlarTex = () => ashlar().map;
/** tuiles en écailles (toits coniques et des maisons) : chaque rangée en dégradé, teintes légèrement variées */
export const scaleTex = (col: string) => ctex("scales_" + col, 256, 256, (q) => {
  const c = new THREE.Color(col); q.fillStyle = col; q.fillRect(0, 0, 256, 256);
  for (let r = -1; r < 17; r++) for (let k = -1; k < 9; k++) { const x = k * 32 + (r & 1 ? 16 : 0), y = r * 16, v = (hash(r * 11 + k, 3) - 0.5) * 0.14, cc = c.clone().offsetHSL(0, 0, v);
    q.fillStyle = `#${cc.getHexString()}`; q.beginPath(); q.moveTo(x, y - 4); q.lineTo(x + 32, y - 4); q.lineTo(x + 32, y + 6); q.arc(x + 16, y + 6, 16, 0, Math.PI); q.closePath(); q.fill();
    const gr = q.createLinearGradient(0, y - 4, 0, y + 22); gr.addColorStop(0, "rgba(0,0,0,0.25)"); gr.addColorStop(0.35, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0.30)"); q.fillStyle = gr; q.fill();
    q.strokeStyle = "rgba(30,15,10,0.35)"; q.lineWidth = 1.4; q.beginPath(); q.arc(x + 16, y + 6, 16, 0, Math.PI); q.stroke(); }
}, true);
export const woodT = () => ctex("woodplank2", 128, 128, (q) => { q.fillStyle = "#a6713f"; q.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 16) { const gr = q.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "rgba(255,220,170,0.18)"); gr.addColorStop(1, "rgba(40,20,5,0.25)"); q.fillStyle = gr; q.fillRect(x, 0, 16, 128); q.fillStyle = "rgba(40,20,5,0.45)"; q.fillRect(x, 0, 1.5, 128); }
  for (let i = 0; i < 300; i++) { q.fillStyle = `rgba(${hash(i, 1) < 0.5 ? "60,30,10" : "230,180,120"},0.14)`; q.fillRect(hash(i, 2) * 128, hash(i, 3) * 128, 1, 6 + hash(i, 4) * 14); } }, true);
/** façade de maison à colombages : enduit chaud, poutres, fenêtre éclairée, volets, jardinière fleurie */
const houseTex = () => ctex("house2", 256, 256, (q) => {
  const gr = q.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#fffaf0"); gr.addColorStop(1, "#e8dcc6"); q.fillStyle = gr; q.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) { q.fillStyle = `rgba(${hash(i, 1) < 0.5 ? "120,100,80" : "255,255,255"},0.06)`; q.fillRect(hash(i, 2) * 256, hash(i, 3) * 256, 3, 3); }
  q.fillStyle = "#6a4024"; for (const y of [0, 120, 246]) q.fillRect(0, y, 256, 10); for (const x of [0, 82, 168, 246]) q.fillRect(x, 0, 10, 256);
  q.lineWidth = 9; q.strokeStyle = "#6a4024"; q.beginPath(); q.moveTo(10, 130); q.lineTo(82, 246); q.moveTo(246, 130); q.lineTo(168, 246); q.stroke();
  const win = (x: number, y: number) => { q.fillStyle = "#3a2a1e"; q.fillRect(x - 3, y - 3, 46, 56); const g2 = q.createLinearGradient(0, y, 0, y + 50); g2.addColorStop(0, "#ffe6a0"); g2.addColorStop(1, "#f0a848"); q.fillStyle = g2; q.fillRect(x, y, 40, 50);
    q.fillStyle = "#3a2a1e"; q.fillRect(x + 18, y, 4, 50); q.fillRect(x, y + 23, 40, 4); q.fillStyle = "#3a6a9a"; q.fillRect(x - 20, y - 3, 15, 56); q.fillRect(x + 45, y - 3, 15, 56);
    q.fillStyle = "#7a4a2a"; q.fillRect(x - 4, y + 52, 48, 8); for (let k = 0; k < 7; k++) { q.fillStyle = ["#e8384a", "#ffd23a", "#ff7ab0", "#ffffff"][k % 4]; q.beginPath(); q.arc(x + 2 + k * 6, y + 51, 4, 0, 7); q.fill(); } };
  win(108, 30); win(28, 30); win(188, 30);
  q.fillStyle = "#5a3418"; q.beginPath(); q.roundRect(104, 150, 48, 96, [22, 22, 0, 0]); q.fill(); q.fillStyle = "#8a5a2e"; q.beginPath(); q.roundRect(109, 156, 38, 90, [18, 18, 0, 0]); q.fill(); q.fillStyle = "#e8c050"; q.beginPath(); q.arc(140, 204, 3, 0, 7); q.fill();
  win(28, 160); win(188, 160);
});
export const flagTex = (key: string, bg: string, fg: string, mark: "lion" | "claw") => ctex("flag2_" + key, 128, 192, (q) => {
  const gr = q.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, bg); gr.addColorStop(1, new THREE.Color(bg).offsetHSL(0, 0, -0.08).getStyle()); q.fillStyle = gr; q.fillRect(0, 0, 128, 192); q.fillStyle = fg;
  if (mark === "lion") { q.beginPath(); q.moveTo(64, 40); q.lineTo(96, 70); q.lineTo(86, 120); q.lineTo(64, 140); q.lineTo(42, 120); q.lineTo(32, 70); q.closePath(); q.fill(); q.fillStyle = bg; q.beginPath(); q.arc(64, 88, 14, 0, 7); q.fill(); }
  else { q.beginPath(); q.arc(64, 90, 40, 0, 7); q.fill(); q.strokeStyle = bg; q.lineWidth = 9; for (const dx of [-16, 0, 16]) { q.beginPath(); q.moveTo(64 + dx - 8, 60); q.lineTo(64 + dx + 8, 120); q.stroke(); } }
  q.fillStyle = fg; q.fillRect(0, 0, 128, 10); q.fillRect(0, 182, 128, 10); });
const stripeTex = (a: string, b: string) => ctex(`awn_${a}_${b}`, 128, 64, (q) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? b : a; q.fillRect(i * 16, 0, 16, 64); } const gr = q.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(255,255,255,0.15)"); gr.addColorStop(1, "rgba(0,0,0,0.2)"); q.fillStyle = gr; q.fillRect(0, 0, 128, 64); });
export const puff = () => ctex("puff", 64, 64, (q) => { const g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)"); q.fillStyle = g; q.fillRect(0, 0, 64, 64); });
export const flameT = () => ctex("flame2", 64, 128, (q) => { const gr = q.createRadialGradient(32, 96, 2, 32, 80, 52); gr.addColorStop(0, "rgba(255,255,230,1)"); gr.addColorStop(0.3, "rgba(255,190,70,0.9)"); gr.addColorStop(0.7, "rgba(255,90,10,0.35)"); gr.addColorStop(1, "rgba(255,60,0,0)"); q.fillStyle = gr; q.beginPath(); q.ellipse(32, 78, 26, 50, 0, 0, 7); q.fill(); });

// matériaux
const stoneM = new Map<string, THREE.MeshStandardMaterial>();
const stoneMat = (c: string) => { let m = stoneM.get(c); if (!m) { const a = ashlar(); m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.86, map: a.map, normalMap: a.nrm, normalScale: new THREE.Vector2(1.3, 1.3) }); stoneM.set(c, m); } return m; };
export const STONE = () => stoneMat("#ffffff");
const STONEC = () => stoneMat("#e8e0d0");
const SLATE = () => M("#ffffff", 0.55, scaleTex("#3f63b0"));
const TILE = () => M("#ffffff", 0.6, scaleTex("#c8553a"));
const GREEN = () => M("#ffffff", 0.6, scaleTex("#3a8a6a"));
const WOOD = () => M("#ffffff", 0.85, woodT());
const DARK = () => M("#2a1e18", 0.9);
const GOLD = () => M("#e8b84a", 0.3, undefined, { metalness: 0.85 });

/** drapeau qui ondule */
export class Flag { mesh: THREE.Mesh; private g: THREE.PlaneGeometry; private x0: Float32Array; ph: number;
  constructor(p: THREE.Object3D, w: number, h: number, map: THREE.Texture, x: number, y: number, z: number, ry = 0, ph = 0) {
    this.g = new THREE.PlaneGeometry(w, h, 8, 4).translate(w / 2, 0, 0); this.x0 = Float32Array.from((this.g.attributes.position as THREE.BufferAttribute).array as Float32Array);
    this.mesh = new THREE.Mesh(this.g, new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.85 })); this.mesh.position.set(x, y, z); this.mesh.rotation.y = ry; this.mesh.castShadow = true; p.add(this.mesh); this.ph = ph; }
  wave(t: number, amp = 1) { const a = this.g.attributes.position as THREE.BufferAttribute, w = this.x0;
    for (let i = 0; i < a.count; i++) { const x = w[i * 3]; a.setZ(i, Math.sin(x * 1.1 - t * 6 + this.ph) * 0.18 * x * amp); } a.needsUpdate = true; this.g.computeVertexNormals(); } }

// ------------------------------------------------------------ pièces
const FT = () => flagTex("ours", "#1f4fa8", "#f6c83a", "lion");
/** tour ronde : fût en pierre de taille, mâchicoulis, créneaux, toit conique en écailles + épi doré + drapeau, archères et fenêtres chaudes */
const tower = (p: THREE.Object3D, r: number, h: number, roof: THREE.Material, flags: Flag[], roofH = 2.4) => {
  const g = new THREE.Group(); p.add(g); const st = STONE();
  mesh(g, scyl(r, r * 1.1, h), st); mesh(g, scyl(r * 1.16, r * 1.1, 0.5, 24, 0), STONEC());
  mesh(g, scyl(r * 1.22, r * 1.0, 1.2, 24, h - 0.2), st);                                    // encorbellement
  const n = Math.max(10, Math.round(r * 4)); const cs: THREE.BufferGeometry[] = [], ms: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) { const b = i / n * Math.PI * 2; ms.push(sbox(0.5, 0.9, 0.5).translate(0, h - 1.1, 0).translate(Math.cos(b) * r * 1.12, 0, Math.sin(b) * r * 1.12));
    if (i % 2 === 0) cs.push(sbox(r * 0.5, 1.1, 0.5).rotateY(-b + Math.PI / 2).translate(Math.cos(b) * r * 1.16, h + 1.0, Math.sin(b) * r * 1.16)); }
  mesh(g, mg(ms), STONEC()); mesh(g, mg(cs), st);
  mesh(g, scone(r * 1.32, r * roofH, 24, h + 1.0), roof);
  mesh(g, new THREE.SphereGeometry(0.28, 10, 8).translate(0, h + 1.0 + r * roofH + 0.1, 0), GOLD());
  mesh(g, new THREE.CylinderGeometry(0.07, 0.07, 3, 6).translate(0, h + 1.0 + r * roofH + 1.5, 0), DARK());
  flags.push(new Flag(g, 2.4, 1.6, FT(), 0.05, h + 1.0 + r * roofH + 2.2, 0, 0, hash(flags.length, 3) * 6));
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; mesh(g, sbox(0.7, 1.3, 0.2), k % 2 ? E("#ffb24a", 0.9) : DARK(), Math.cos(a) * r * 1.05, h * (0.35 + (k % 3) * 0.18), Math.sin(a) * r * 1.05, -a + Math.PI / 2); }
  return g; };
/** créneaux d'un mur droit (longueur len, centré, axe x) */
const crenels = (len: number, y: number, z: number) => { const gs: THREE.BufferGeometry[] = []; for (let x = -len / 2 + 0.6; x <= len / 2 - 0.5; x += 1.8) gs.push(sbox(1.0, 1.2, 0.6, x, y, z)); return mg(gs); };
/** enceinte polygonale de rayon r (segments + chemin de ronde + créneaux) ; un passage au sud (porte) */
const ring = (p: THREE.Object3D, r: number, h: number, nSeg: number, th = 2.6) => {
  const g = new THREE.Group(); p.add(g); const st = STONE(), sc = STONEC(); const ws: THREE.BufferGeometry[] = [], cs: THREE.BufferGeometry[] = [], bs: THREE.BufferGeometry[] = [];
  for (let k = 0; k < nSeg; k++) { const a0 = k / nSeg * Math.PI * 2 + Math.PI / 2 + Math.PI / nSeg, a1 = a0 + Math.PI * 2 / nSeg;
    const x0 = Math.cos(a0) * r, z0 = Math.sin(a0) * r, x1 = Math.cos(a1) * r, z1 = Math.sin(a1) * r, len = Math.hypot(x1 - x0, z1 - z0) + 0.4, ang = Math.atan2(z1 - z0, x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    const T = new THREE.Matrix4().makeRotationY(-ang).setPosition(mx, 0, mz);
    ws.push(sbox(len, h, th).applyMatrix4(T)); bs.push(sbox(len, 0.6, th + 0.8, 0, -0.2, 0).applyMatrix4(T), sbox(len, 0.5, th + 0.5, 0, h - 0.4, 0).applyMatrix4(T));
    cs.push(crenels(len, h, th / 2).applyMatrix4(T), crenels(len, h, -th / 2 + 0.1).applyMatrix4(T).translate(0, -0.5, 0)); }
  mesh(g, mg(ws), st); mesh(g, mg(bs), sc); mesh(g, mg(cs), st);
  return g; };
/** porte fortifiée : deux tours rondes, arche, herse dorée, voûte sombre */
const gatehouse = (p: THREE.Object3D, z: number, h: number, flags: Flag[], s = 1) => { const g = grp(p, 0, 0, z); g.scale.setScalar(s); const st = STONE();
  mesh(g, sbox(11, h + 2, 5.2), st); mesh(g, crenels(11, h + 2, 2.3), st); mesh(g, crenels(11, h + 2, -2.3), st);
  const arch = new THREE.Shape(); arch.moveTo(-2.4, 0); arch.lineTo(-2.4, 4.2); arch.absarc(0, 4.2, 2.4, Math.PI, 0, true); arch.lineTo(2.4, 0); arch.lineTo(-2.4, 0);
  const ag = new THREE.ShapeGeometry(arch); mesh(g, ag, M("#140e0a", 1), 0, 0, 2.65); mesh(g, ag, M("#140e0a", 1), 0, 0, -2.65).rotation.y = Math.PI;
  const hz = grp(g, 0, 2.2, 2.7); for (let i = -2; i <= 2; i++) mesh(hz, new THREE.BoxGeometry(0.18, 4.4, 0.18).translate(i * 0.9, 0, 0), GOLD()); for (let j = 0; j < 4; j++) mesh(hz, new THREE.BoxGeometry(4.4, 0.16, 0.16).translate(0, -1.6 + j * 1.1, 0), GOLD());
  for (const sx of [-1, 1]) { const t = tower(g, 2.6, h + 4, SLATE(), flags, 2.2); t.position.set(sx * 6.4, 0, 0.6); }
  return g; };
const woodTower = (p: THREE.Object3D, h: number) => { const g = new THREE.Group(); p.add(g); const wd = WOOD();
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) mesh(g, new THREE.CylinderGeometry(0.22, 0.28, h + 0.4, 7).translate(x * 1.5, h / 2, z * 1.5).rotateZ(-x * 0.03), wd);
  for (const y of [h * 0.3, h * 0.62]) for (const r of [0, 1, 2, 3]) mesh(g, new THREE.BoxGeometry(3.6, 0.16, 0.16).rotateZ(0.6 * (r % 2 ? 1 : -1)).translate(0, y, 1.5), wd, 0, 0, 0, r * Math.PI / 2);
  mesh(g, sbox(4.4, 0.35, 4.4, 0, h, 0), wd); for (const r of [0, 1, 2, 3]) mesh(g, sbox(4.4, 1.1, 0.16, 0, h + 0.35, 2.15), wd, 0, 0, 0, r * Math.PI / 2);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) mesh(g, new THREE.CylinderGeometry(0.12, 0.12, 2.6, 6).translate(x * 2.0, h + 1.6, z * 2.0), wd);
  mesh(g, scone(3.6, 2.4, 4, h + 2.8).rotateY(Math.PI / 4), M("#ffffff", 0.9, scaleTex("#9a6a3a")));
  for (let i = 0; i < 9; i++) mesh(g, new THREE.BoxGeometry(1.0, 0.1, 0.1).translate(0, 0.5 + i * h / 9, 2.3), wd);   // échelle
  mesh(g, new THREE.CylinderGeometry(0.06, 0.06, 3, 6).translate(0, h + 5.4, 0), DARK()); const fl: Flag[] = []; new Flag(g, 1.8, 1.2, FT(), 0.05, h + 6.4, 0, 0.4).wave(0);
  void fl; return g; };
const tent = (p: THREE.Object3D, x: number, z: number, a: string, b: string, ry: number) => { const g = grp(p, x, 0, z, ry); mesh(g, prism(3.4, 2.6, 3.8), M("#ffffff", 0.9, stripeTex(a, b)));
  mesh(g, new THREE.CylinderGeometry(0.05, 0.05, 3.6, 5).translate(0, 1.8, 2.0), DARK()); return g; };
/** palissade (instanciée) */
const palisade = (p: THREE.Object3D, r: number, h: number) => {
  const n = Math.round(2 * Math.PI * r / 0.72), geo = new THREE.CylinderGeometry(0.34, 0.38, 1, 7).translate(0, 0.5, 0), tip = new THREE.ConeGeometry(0.36, 0.8, 7).translate(0, 0.4, 0);
  const im = new THREE.InstancedMesh(geo, M("#ffffff", 0.95, woodT()), n), it = new THREE.InstancedMesh(tip, M("#c8a070", 0.95), n), d = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 3.4 / r) continue; const hh = h * (0.9 + hash(i, 12) * 0.2);
    d.position.set(Math.cos(a) * r, -0.3, Math.sin(a) * r); d.rotation.set(0, -a, 0); d.scale.set(1, hh, 1); d.updateMatrix(); im.setMatrixAt(k, d.matrix);
    d.position.y += hh; d.scale.set(1, 1, 1); d.updateMatrix(); it.setMatrixAt(k, d.matrix); k++; }
  im.count = it.count = k; im.castShadow = it.castShadow = true; im.receiveShadow = true;
  const g = new THREE.Group(); g.add(im, it); p.add(g);
  const gg = grp(g, 0, 0, r); const wd = WOOD(); for (const sx of [-1, 1]) { mesh(gg, sbox(0.8, h + 3, 0.8, sx * 3.2, 0, 0), wd); const lf = mesh(gg, sbox(2.8, h + 0.4, 0.3, sx * 1.4, 0, 0.2), wd); lf.rotation.y = sx * 0.9; }
  mesh(gg, sbox(7.6, 0.8, 1, 0, h + 2.4, 0), wd); return g; };
const keep = (p: THREE.Object3D, w: number, h: number, flags: Flag[]) => { const g = new THREE.Group(); p.add(g); const st = STONE();
  mesh(g, sbox(w + 1.2, 1.2, w + 1.2), STONEC()); mesh(g, sbox(w, h, w), st); mesh(g, sbox(w + 1.0, 0.8, w + 1.0, 0, h - 0.3, 0), STONEC());
  for (const r of [0, 1, 2, 3]) { mesh(g, crenels(w + 0.8, h + 0.5, w / 2 + 0.2), st, 0, 0, 0, r * Math.PI / 2); for (let k = 0; k < 3; k++) for (const sx of [-1, 1]) mesh(g, sbox(1.1, 2.2, 0.25, sx * w * 0.25, h * (0.3 + k * 0.22), w / 2 + 0.05), k === 0 ? DARK() : E("#ffb24a", 0.9), 0, 0, 0, r * Math.PI / 2).rotation.y = r * Math.PI / 2; }
  mesh(g, scone(w * 0.62, w * 0.75, 4, h + 0.4).rotateY(Math.PI / 4), SLATE());
  mesh(g, sbox(3.4, 5, 0.6, 0, 0, w / 2 + 0.1), WOOD());
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const t = tower(g, w * 0.17, h * 1.25, SLATE(), flags, 2.6); t.position.set(sx * w / 2, 0, sz * w / 2); }
  const t = tower(g, w * 0.2, h * 1.6, SLATE(), flags, 2.8); t.position.set(-w * 0.18, h, -w * 0.18);   // tour maîtresse au sommet
  return g; };
const forge = (p: THREE.Object3D) => { const g = new THREE.Group(); p.add(g); mesh(g, sbox(8, 5, 6), STONE()); const r = mesh(g, prism(8.8, 3.4, 6.8), TILE()); r.position.y = 5;
  mesh(g, sbox(1.6, 11, 1.6, 2.6, 0, -1.6), STONEC()); mesh(g, sbox(3.2, 2.6, 0.3, -1.5, 0, 3.05), E("#ff7a20", 2.2)); mesh(g, sbox(9, 0.3, 4, 0, 3.6, 5), WOOD());
  for (const sx of [-4.2, 4.2]) mesh(g, new THREE.CylinderGeometry(0.15, 0.15, 3.7, 6).translate(sx, 1.85, 6.8), WOOD());
  mesh(g, mg([new THREE.BoxGeometry(1.4, 0.5, 0.6).translate(0, 1.1, 0), new THREE.BoxGeometry(0.5, 0.9, 0.5).translate(0, 0.45, 0)]), M("#3a3a42", 0.35, undefined, { metalness: 0.8 }), 1.5, 0, 5.5);
  return g; };
const stall = (p: THREE.Object3D, x: number, z: number, ry: number, a: string, b: string) => { const g = grp(p, x, 0, z, ry); const wd = WOOD();
  mesh(g, sbox(3.2, 1.0, 1.6), wd); for (const sx of [-1.5, 1.5]) for (const sz of [-0.7, 0.7]) mesh(g, new THREE.CylinderGeometry(0.07, 0.07, 2.6, 5).translate(sx, 1.3, sz), wd);
  const aw = mesh(g, new THREE.BoxGeometry(3.6, 0.08, 2.2), M("#ffffff", 0.9, stripeTex(a, b))); aw.position.y = 2.6; aw.rotation.x = 0.18;
  const cols = ["#e84a3a", "#f4c030", "#7ac04a", "#f08a2a", "#c87ad8"]; for (let i = 0; i < 6; i++) mesh(g, new THREE.SphereGeometry(0.2, 8, 6), M(cols[(i + Math.round(x)) % 5], 0.5), -1.2 + i * 0.48, 1.15, (i % 2) * 0.3 - 0.15);
  mesh(g, new THREE.CylinderGeometry(0.45, 0.45, 0.9, 10).translate(0, 0.45, 0), wd, 2.2, 0, 0.6); return g; };
/** catapulte en bois : châssis, roues, montants, bras + cuillère + pierre */
export class Catapult { g: THREE.Group; arm: THREE.Group; rock: THREE.Mesh;
  constructor(p: THREE.Object3D) { this.g = new THREE.Group(); p.add(this.g); const wd = WOOD(), dk = M("#5a3a22", 0.9);
    for (const sz of [-1, 1]) { mesh(this.g, sbox(4.4, 0.4, 0.4, 0, 0.6, sz * 1.1), wd); for (const sx of [-1.5, 1.5]) mesh(this.g, new THREE.CylinderGeometry(0.6, 0.6, 0.25, 12).rotateX(Math.PI / 2).translate(sx, 0.6, sz * 1.35), dk);
      mesh(this.g, sbox(0.35, 2.6, 0.35, 0.3, 0.8, sz * 1.0), wd).rotation.z = 0.12; }
    mesh(this.g, sbox(0.4, 0.4, 2.6, 0.3, 3.2, 0), wd); for (const sx of [-1.2, 1.4]) mesh(this.g, sbox(0.3, 0.3, 2.4, sx, 0.8, 0), wd);
    this.arm = grp(this.g, 0.3, 1.4, 0); mesh(this.arm, sbox(5.6, 0.3, 0.3, -2.4, -0.15, 0), wd); const cup = mesh(this.arm, new THREE.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), dk, -5.1, 0.2, 0); cup.rotation.x = Math.PI;
    this.rock = mesh(this.arm, new THREE.DodecahedronGeometry(0.42), M("#8a8478", 0.9), -5.1, 0.5, 0);
    mesh(this.g, sbox(1.0, 1.0, 1.0, 1.8, 0.8, 0), M("#6a6a6a", 0.9)); }
  /** a : 0 = armé (bras bas vers l'arrière), 1 = tiré (bras vertical) */
  pose(a: number) { this.arm.rotation.z = -0.35 - 1.5 * a; } }

// ------------------------------------------------------------ château évolutif
type Part = { o: THREE.Object3D; born: number; died: number; k: number; r: number };
const SPAN = 0.5;
export const IN_R = 40, OUT_R = 78, MOAT0 = 44, MOAT1 = 49;
const TOWER_A = [Math.PI / 4, 3 * Math.PI / 4, 5 * Math.PI / 4, 7 * Math.PI / 4];
/** catapultes sur le chemin de ronde, entre les tours */
export const CAT_A = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => k * Math.PI / 4 + Math.PI / 8);

export class Castle {
  root = new THREE.Group(); parts: Part[] = []; flags: Flag[] = []; cats: Catapult[] = []; bridge: THREE.Group; fire = new THREE.Group(); fireL: THREE.PointLight; flames: THREE.Sprite[] = [];
  forgeL: THREE.PointLight; forgePos = V(22, 0, -16); smoke: THREE.Points; private smk: { x: number; z: number; ph: number; kind: number }[] = [];
  private hw: THREE.InstancedMesh; private hr: THREE.InstancedMesh; private hc: THREE.InstancedMesh; private houses: { x: number; z: number; ry: number; w: number; d: number; h: number; born: number; r: number }[] = [];
  private dust: THREE.Points; private dustP: { x: number; z: number; st: number; r: number }[] = []; private d = new THREE.Object3D();
  people: THREE.InstancedMesh; peopleB: THREE.InstancedMesh; private ppl: { x: number; z: number; a: number; sp: number; born: number; r: number; walk: boolean }[] = [];
  s = 0; bridgeK: number | null = null; tent!: THREE.Object3D;
  constructor() {
    const R = this.root, P = (o: THREE.Object3D, born: number, died = 99, x = 0, z = 0, ry = 0) => { o.position.set(x, o.position.y, z); o.rotation.y = ry;
      this.parts.push({ o, born, died, k: hash(this.parts.length, 5) * 0.1, r: Math.hypot(x, z) }); return o; };
    // s0 : feu de camp + une tente + bûches
    const fc = this.fire; R.add(fc); fc.position.set(5, 0, 12);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; mesh(fc, new THREE.DodecahedronGeometry(0.32), M("#8a8478", 0.9), Math.cos(a) * 1.0, 0.15, Math.sin(a) * 1.0); }
    for (let i = 0; i < 4; i++) mesh(fc, new THREE.CylinderGeometry(0.13, 0.15, 1.6, 7).rotateZ(Math.PI / 2 - 0.5).rotateY(i * Math.PI / 2), M("#5a3a22", 0.9), 0, 0.45, 0);
    mesh(fc, new THREE.CylinderGeometry(0.35, 0.35, 1.8, 8).rotateZ(Math.PI / 2), M("#7a5232", 0.9, woodT()), 0, 0.35, -2.4).rotation.y = 0.4;   // banc-rondin
    for (let k = 0; k < 3; k++) { const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameT(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.6, 1.5, 0.6) })); fl.position.set((k - 1) * 0.25, 0.9, 0); fl.scale.set(1.0, 1.8, 1); fc.add(fl); this.flames.push(fl); }
    this.fireL = new THREE.PointLight("#ff9a40", 30, 18, 1.6); this.fireL.position.set(0, 1.3, 0); fc.add(this.fireL);
    this.tent = P(tent(R, 0, 0, "#f2e6cc", "#c4553a", 0), -1, 2.4, 9.5, 8, -0.7);
    // s1 : tour de guet en bois + tentes + petite clôture
    P(woodTower(R, 8), 1, 3.3, -8, -6);
    ([["#f2e6cc", "#2a5cb8", -3, 6, 0.4], ["#f4e0a0", "#2fae7a", 2, -6, 2.5], ["#f2e6cc", "#8a5ad8", 9, -2, -1.6], ["#fff0d0", "#e8a030", -10, 4, 1.1]] as [string, string, number, number, number][])
      .forEach(([a, b, x, z, r], i) => P(tent(R, 0, 0, a, b, 0), 1.08 + i * 0.05, 2.4, x, z, r));
    P(palisade(R, 15, 1.4), 1.2, 2.2);
    // s2 : palissade + puits
    P(palisade(R, 31, 3.2), 2, 3.25);
    { const wl = new THREE.Group(); R.add(wl); mesh(wl, scyl(1.3, 1.4, 1.0), STONE()); for (const sx of [-1.1, 1.1]) mesh(wl, new THREE.CylinderGeometry(0.1, 0.1, 2.4, 5).translate(sx, 1.2, 0), WOOD()); mesh(wl, prism(2.8, 1.0, 1.6), TILE()).position.y = 2.3; P(wl, 2.2, 5, -6, 22); }
    // s3 : murailles de pierre + porte
    P(ring(R, IN_R, 8, 18), 3); P(gatehouse(R, 0, 8, this.flags), 3.12, 99, 0, IN_R);
    // s4 : quatre grandes tours + forge
    TOWER_A.forEach((a, i) => P(tower(R, 4.4, 15, SLATE(), this.flags, 2.4), 4 + i * 0.07, 99, Math.cos(a) * IN_R, Math.sin(a) * IN_R));
    P(forge(R), 4.25, 99, this.forgePos.x, this.forgePos.z, -0.6);
    this.forgeL = new THREE.PointLight("#ff7a20", 0, 22, 1.6); this.forgeL.position.set(this.forgePos.x - 1, 2.0, this.forgePos.z + 4); R.add(this.forgeL);
    // s5 : donjon, marché, douves, pont-levis
    P(keep(R, 13, 19, this.flags), 5);
    const mk = new THREE.Group(); R.add(mk); ([["#e84a3a", "#fff4e0"], ["#2a7ad8", "#fff4e0"], ["#f4c030", "#c4383a"], ["#2fae7a", "#fff4e0"], ["#8a5ad8", "#ffe6a0"], ["#f08a2a", "#fff4e0"]] as [string, string][])
      .forEach(([a, b], i) => { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2); stall(mk, side * 7.5, 18 + row * 5, side > 0 ? -Math.PI / 2 : Math.PI / 2, a, b); });
    P(mk, 5.15);
    { const mo = new THREE.Group(); R.add(mo); const wm = new THREE.MeshPhysicalMaterial({ color: "#3a8ac8", roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.92 });
      const water = new THREE.Mesh(new THREE.RingGeometry(MOAT0, MOAT1, 128, 1).rotateX(-Math.PI / 2), wm); water.position.y = 0.12; water.receiveShadow = true; mo.add(water);
      for (const [r, dr] of [[MOAT0, -0.5], [MOAT1, 0.5]]) mesh(mo, scyl(r + dr, r + dr, 0.7, 128), STONEC()).material = (() => { const m = stoneMat("#e8e0d0").clone(); m.side = THREE.DoubleSide; return m; })();
      P(mo, 5.2); }
    this.bridge = new THREE.Group(); R.add(this.bridge); this.bridge.position.set(0, 0.7, IN_R + 2.8);
    { const bp = new THREE.Group(); this.bridge.add(bp); mesh(bp, sbox(5, 0.4, 10, 0, -0.2, 5), WOOD()); for (const sx of [-2.5, 2.5]) mesh(bp, sbox(0.25, 0.9, 10, sx, 0, 5), WOOD()); }
    P(this.bridge, 5.1, 99, 0, IN_R + 2.8);
    // s6 : catapultes sur les tours et les remparts
    CAT_A.forEach((a, i) => { const c = new Catapult(R); c.g.scale.setScalar(0.62); c.g.rotation.y = -a; this.cats.push(c); P(c.g, 6 + i * 0.05, 99, Math.cos(a) * (IN_R - 0.1), Math.sin(a) * (IN_R - 0.1), -a); c.g.position.y = 8.05; });
    // s7 : cité — seconde enceinte, 10 tours, grande porte, cathédrale, tours de quartier
    P(ring(R, OUT_R, 11, 30, 3.2), 7); P(gatehouse(R, 0, 11, this.flags, 1.25), 7.05, 99, 0, OUT_R);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.PI / 2 + Math.PI / 10; P(tower(R, 4.6, 18, k % 2 ? TILE() : SLATE(), this.flags, 2.5), 7.03 + k * 0.025, 99, Math.cos(a) * OUT_R, Math.sin(a) * OUT_R); }
    { const ca = new THREE.Group(); R.add(ca); mesh(ca, sbox(10, 12, 22), STONE()); const rf = mesh(ca, prism(11, 7, 23), SLATE()); rf.position.y = 12;
      for (const sx of [-3.4, 3.4]) { mesh(ca, sbox(4.6, 24, 4.6, sx, 0, 12), STONE()); mesh(ca, scone(3.4, 9, 4, 24).rotateY(Math.PI / 4), SLATE(), sx, 0, 12); mesh(ca, new THREE.SphereGeometry(0.35, 8, 6).translate(sx, 33.4, 12), GOLD()); }
      const rose = new THREE.Mesh(new THREE.CircleGeometry(2.0, 24), E("#ff9ad0", 1.4)); rose.position.set(0, 9, 11.05); ca.add(rose);
      for (let k = -3; k <= 3; k++) for (const sx of [-1, 1]) mesh(ca, sbox(0.25, 4, 1.6), E("#8ab8ff", 1.0), sx * 5.05, 4.5, k * 2.8);
      P(ca, 7.12, 99, -50, -38, 0.9); }
    P(tower(R, 3.2, 30, GREEN(), this.flags, 3.2), 8.1, 99, 52, -44);
    P(tower(R, 2.8, 22, TILE(), this.flags, 3.0), 8.2, 99, -60, 28);
    // maisons (instanciées) : quartier 1 (palissade), quartier 2 (murailles), cité (seconde enceinte)
    for (let gx = -16; gx <= 16; gx++) for (let gz = -16; gz <= 16; gz++) {
      const x = gx * 4.9 + (hash(gx * 37 + gz, 1) - 0.5) * 2.4, z = gz * 4.9 + (hash(gx * 37 + gz, 2) - 0.5) * 2.4, r = Math.hypot(x, z);
      if (r < 11 || (r > 37 && r < 53) || r > 73.5 || Math.abs(x) < 3.4 || Math.abs(z) < 2.6) continue;
      if ((Math.abs(x) < 12 && z > 14 && z < 36) || Math.hypot(x - this.forgePos.x, z - this.forgePos.z) < 8 || Math.hypot(x + 8, z + 6) < 4 || Math.hypot(x + 6, z - 22) < 3) continue;
      if (Math.hypot(x + 50, z + 38) < 15 || Math.hypot(x - 52, z + 44) < 6 || Math.hypot(x + 60, z - 28) < 6) continue;
      if (TOWER_A.some((a) => Math.hypot(x - Math.cos(a) * IN_R, z - Math.sin(a) * IN_R) < 7)) continue;
      if (Math.abs(x) < 9 && r > 60) continue;
      const born = r < 31 ? 2.08 + (r - 11) / 20 * 0.4 : r < 38 ? 3.25 + hash(gx, gz) * 0.2 : 8.05 + (r - 53) / 21 * 0.5, i = this.houses.length;
      this.houses.push({ x, z, ry: Math.atan2(x, z) + (hash(i, 3) - 0.5) * 0.5, w: 3.2 + hash(i, 4) * 1.4, d: 3.6 + hash(i, 5) * 1.6, h: 2.8 + hash(i, 6) * 2.4 + (r > 53 ? 1 : 0), born, r }); }
    const n = this.houses.length;
    this.hw = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), M("#ffffff", 0.9, houseTex()), n);
    this.hr = new THREE.InstancedMesh(prism(1, 1, 1), M("#ffffff", 0.6, scaleTex("#e0e0e0")), n);
    this.hc = new THREE.InstancedMesh(sbox(0.7, 1.6, 0.7), STONEC(), n);
    const walls = ["#fff6e8", "#ffe8c8", "#ffe0d8", "#f0f4e0", "#ffefb8", "#e8f0ff"], roofs = ["#c8452e", "#d8603a", "#3f63b0", "#a8452e", "#e07a3a", "#2f7a6a", "#7a4ab0"];
    this.houses.forEach((h, i) => { this.hw.setColorAt(i, new THREE.Color(walls[Math.floor(hash(i, 8) * 6)])); this.hr.setColorAt(i, new THREE.Color(roofs[Math.floor(hash(i, 9) * 7)])); });
    for (const m of [this.hw, this.hr, this.hc]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; R.add(m); }
    // villageois (figurines instanciées) : dans les rues, au marché, autour du puits, sur les remparts
    const pg = mg([vc(sbox(0.24, 0.8, 0.28, -0.15), "#3a2c22"), vc(sbox(0.24, 0.8, 0.28, 0.15), "#3a2c22"), vc(sbox(0.52, 0.5, 0.5, 0, 1.52), "#f0c8a6"), vc(sbox(0.56, 0.16, 0.54, 0, 2.0), "#4a2e1a"), vc(sbox(0.56, 0.2, 0.18, 0, 1.86, -0.2), "#4a2e1a"),
      vc(sbox(0.12, 0.1, 0.02, -0.12, 1.7, 0.26), "#1a1a1a"), vc(sbox(0.12, 0.1, 0.02, 0.12, 1.7, 0.26), "#1a1a1a")]);
    const cg = mg([sbox(0.66, 0.74, 0.4, 0, 0.78), sbox(0.18, 0.68, 0.22, -0.44, 0.86), sbox(0.18, 0.68, 0.22, 0.44, 0.86), sbox(0.7, 0.12, 0.44, 0, 0.8)]);
    const add = (x: number, z: number, a: number, sp: number, born: number, walk = true) => { if (Math.hypot(x, z) < 7.2) return; this.ppl.push({ x, z, a, sp, born, r: Math.hypot(x, z), walk }); };
    for (let i = 0; i < 2200; i++) { const along = (hash(i, 21) - 0.5) * 150, side = (hash(i, 22) - 0.5) * 5.0, ax = hash(i, 23) < 0.5, x = ax ? side : along, z = ax ? along : side, r = Math.hypot(x, z);
      if (r > 74 || (r > 37.5 && r < 52)) continue; add(x, z, ax ? 0 : Math.PI / 2, (hash(i, 24) - 0.5) * 2.4, r < 31 ? 2.15 : r < 38 ? 3.3 : 8.1); }
    for (let i = 0; i < 1400; i++) { const a = hash(i, 26) * Math.PI * 2, r = 11 + hash(i, 27) * 63; if (r > 37 && r < 53) continue; const x = Math.cos(a) * r, z = Math.sin(a) * r;   // promeneurs entre les maisons
      add(x, z, hash(i, 28) * 6, (hash(i, 29) - 0.5) * 1.4, r < 31 ? 2.2 : r < 38 ? 3.35 : 8.15); }
    for (let i = 0; i < 120; i++) add((hash(i, 31) - 0.5) * 12, 16 + hash(i, 32) * 18, hash(i, 33) * 6, 0, 5.2, false);                                       // foule du marché
    for (let i = 0; i < 26; i++) { const a = hash(i, 34) * Math.PI * 2, r = 2.6 + hash(i, 35) * 3; add(-6 + Math.cos(a) * r, 22 + Math.sin(a) * r, -a + Math.PI / 2, 0, 2.3, false); }   // autour du puits
    for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2 + 0.03, r = IN_R; if (Math.abs(a - Math.PI / 2) < 0.12) continue; this.ppl.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, a: -a + Math.PI / 2, sp: 0, born: 3.3, r: 0, walk: false }); }   // gardes sur les remparts
    this.people = new THREE.InstancedMesh(cg, M("#ffffff", 0.8), this.ppl.length); this.peopleB = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), this.ppl.length);
    this.peopleB.castShadow = true; this.people.castShadow = true; this.people.frustumCulled = this.peopleB.frustumCulled = false; const pc = ["#d8383a", "#2a6cd8", "#f4b830", "#2fbe7a", "#f4f0e8", "#9a5ae8", "#ff7ab0", "#f08a2a"];
    this.ppl.forEach((p, i) => this.people.setColorAt(i, new THREE.Color(p.r === 0 ? "#3f63b0" : pc[Math.floor(hash(i, 25) * pc.length)]))); R.add(this.people, this.peopleB);
    // colline : touffes d'herbe, fleurs, petits buissons (cachés sous les bâtiments une fois construits)
    { const tuft = vc(mg([new THREE.ConeGeometry(0.18, 0.7, 4).translate(0, 0.35, 0), new THREE.ConeGeometry(0.15, 0.55, 4).rotateZ(0.4).translate(0.15, 0.25, 0), new THREE.ConeGeometry(0.15, 0.6, 4).rotateZ(-0.4).translate(-0.15, 0.28, 0.05)]), "#ffffff");
      const fl = mg([vc(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 4).translate(0, 0.22, 0), "#3a7a2a"), vc(new THREE.IcosahedronGeometry(0.11, 0).translate(0, 0.48, 0), "#ffffff")]);
      const bush = vc(mg([new THREE.IcosahedronGeometry(0.9, 1).translate(0, 0.6, 0), new THREE.IcosahedronGeometry(0.7, 1).translate(0.7, 0.45, 0.2), new THREE.IcosahedronGeometry(0.6, 1).translate(-0.6, 0.4, -0.1)]), "#ffffff");
      const d = new THREE.Object3D(), mkI = (geo: THREE.BufferGeometry, n: number, cols: string[], sz: [number, number], seed: number, rMax: number, flat = false) => { const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: flat }), n); let k = 0;
        for (let i = 0; i < n * 3 && k < n; i++) { const a = hash(i, seed) * 6.283, r = Math.sqrt(hash(i, seed + 1)) * rMax, x = Math.cos(a) * r, z = Math.sin(a) * r; if ((Math.abs(x) < 3 && z > 0) || Math.hypot(x - 5, z - 12) < 5 || Math.hypot(x - 2, z + 74) < 5) continue;
          d.position.set(x, -0.05, z); d.rotation.set(0, hash(i, seed + 2) * 6, 0); d.scale.setScalar(sz[0] + hash(i, seed + 3) * sz[1]); d.updateMatrix(); im.setMatrixAt(k, d.matrix); im.setColorAt(k, new THREE.Color(cols[Math.floor(hash(i, seed + 4) * cols.length)])); k++; }
        im.count = k; im.receiveShadow = true; im.castShadow = !flat ? false : true; R.add(im); return im; };
      mkI(tuft, 5000, ["#5aa63a", "#6ab844", "#4a9a34", "#7ac04a"], [0.7, 0.8], 61, 82);
      mkI(fl, 1600, ["#ffffff", "#ffe24a", "#ff7ab0", "#b88aff", "#ff5a4a"], [0.8, 0.6], 71, 80);
      mkI(bush, 140, ["#3f8a34", "#4a9a3a", "#357a2e"], [0.7, 0.9], 81, 84, true); }
    // poussière de construction et fumées (forge, cheminées)
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(1400 * 3), 3));
    for (let i = 0; i < 1400; i++) { const st = 1 + Math.floor(hash(i, 31) * 8), r = [0, 4 + hash(i, 32) * 12, 12 + hash(i, 32) * 22, IN_R + (hash(i, 32) - 0.5) * 6, IN_R + (hash(i, 32) - 0.5) * 8, hash(i, 32) * 30, IN_R, OUT_R + (hash(i, 32) - 0.5) * 8, 52 + hash(i, 32) * 24][st], a = hash(i, 33) * 7;
      this.dustP.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, st, r }); }
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: "#f0e2c4", size: 2.2, transparent: true, opacity: 0.6, depthWrite: false, map: puff() })); this.dust.frustumCulled = false; R.add(this.dust);
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(260 * 3), 3));
    for (let i = 0; i < 260; i++) this.smk.push({ x: 0, z: 0, ph: hash(i, 51), kind: i < 60 ? 0 : i < 100 ? 1 : 2 });
    this.smoke = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#d8d4d0", size: 2.6, transparent: true, opacity: 0.4, depthWrite: false, map: puff() })); this.smoke.frustumCulled = false; R.add(this.smoke);
  }
  /** s : palier continu 0 → 8,6 ; col : effondrement 0 → 1 (de l'extérieur vers le centre) */
  set(s: number, t: number, col = 0) {
    this.s = s; const fall = (r: number) => col <= 0 ? 1 : 1 - sm((col * 1.25 - (1 - r / 85) * 0.45) / 0.35);
    for (const p of this.parts) { const a = back((s - p.born - p.k) / SPAN), b = p.died < 99 ? sm((s - p.died) / 0.3) : 0, k = Math.max(0, a * (1 - b)) * fall(p.r);
      p.o.visible = k > 0.002; p.o.scale.set(0.8 + 0.2 * Math.min(1, k), Math.max(1e-4, k), 0.8 + 0.2 * Math.min(1, k)); }
    const fo = col > 0 ? sm((col - 0.8) / 0.2) : s < 2.4 ? 1 - sm((s - 2.1) / 0.3) : 0; this.fire.visible = fo > 0.01; this.fire.scale.setScalar(Math.max(1e-3, fo));
    this.flames.forEach((f, k) => { const q = 0.85 + 0.15 * Math.sin(t * 17 + k * 2) + 0.08 * Math.sin(t * 31 + k); f.scale.set(1.0 * q, 1.9 * q, 1); f.position.y = 0.9 + 0.05 * Math.sin(t * 13 + k); });
    this.fireL.intensity = 30 * (0.85 + 0.15 * Math.sin(t * 19));
    const br = this.bridgeK ?? cl((s - 5.3) / 0.5); this.bridge.rotation.x = -Math.PI / 2 * (1 - sm(br));
    const d = this.d;
    this.houses.forEach((h, i) => { const k = Math.max(0, back((s - h.born) / SPAN)) * fall(h.r), z0 = k > 0.002 ? 1 : 0; d.position.set(h.x, 0, h.z); d.rotation.set(0, h.ry, 0);
      d.scale.set(z0 * h.w * (0.75 + 0.25 * Math.min(1, k)), z0 * (h.h * k + 1e-4), z0 * h.d * (0.75 + 0.25 * Math.min(1, k))); d.updateMatrix(); this.hw.setMatrixAt(i, d.matrix);
      d.position.y = h.h * k; d.scale.set(z0 * (h.w + 0.7), z0 * (2.2 * k + 1e-4), z0 * (h.d + 0.7)); d.updateMatrix(); this.hr.setMatrixAt(i, d.matrix);
      d.position.set(h.x + Math.cos(h.ry) * h.w * 0.25, h.h * k + 0.6 * k, h.z - Math.sin(h.ry) * h.w * 0.25); d.scale.setScalar(z0 * Math.max(1e-4, k)); d.updateMatrix(); this.hc.setMatrixAt(i, d.matrix); });
    for (const m of [this.hw, this.hr, this.hc]) m.instanceMatrix.needsUpdate = true;
    this.ppl.forEach((p, i) => { const k = sm((s - p.born) / 0.4) * fall(p.r || IN_R); if (k < 0.01) { d.scale.setScalar(0); d.updateMatrix(); this.people.setMatrixAt(i, d.matrix); this.peopleB.setMatrixAt(i, d.matrix); return; }
      let x = p.x, z = p.z, a = p.a; if (p.walk && p.sp !== 0) { const off = ((t * p.sp) % 16 + 16) % 16 - 8; if (p.a === 0) z += off; else if (p.a === Math.PI / 2) x += off; else { x += Math.sin(p.a) * off * 0.4; z += Math.cos(p.a) * off * 0.4; } a = p.a + (p.sp < 0 ? Math.PI : 0); }
      else a = p.a + 0.3 * Math.sin(t * 1.3 + i);
      const y = (p.r === 0 ? 8.0 : 0) + (p.walk ? Math.abs(Math.sin(t * 8 + i)) * 0.12 : Math.abs(Math.sin(t * 3 + i)) * 0.04);
      d.position.set(x, y, z); d.rotation.set(0, a, 0); d.scale.setScalar(k); d.updateMatrix(); this.people.setMatrixAt(i, d.matrix); this.peopleB.setMatrixAt(i, d.matrix); });
    this.people.instanceMatrix.needsUpdate = true; this.peopleB.instanceMatrix.needsUpdate = true;
    // poussière : autour des éléments qui poussent (ou partout pendant l'effondrement)
    const a = this.dust.geometry.attributes.position as THREE.BufferAttribute; let any = false;
    this.dustP.forEach((p, i) => { const q = col > 0 && col < 1 ? (col * 1.25 - (1 - p.r / 85) * 0.45 + 0.1) / 0.6 : (s - p.st + 0.05) / 0.9; const on = q > 0 && q < 1; if (on) any = true;
      a.setXYZ(i, on ? p.x * (1 + q * 0.1) : 0, on ? 0.5 + q * (3 + hash(i, 34) * 6) : -999, on ? p.z * (1 + q * 0.1) : 0); });
    a.needsUpdate = true; this.dust.visible = any;
    // fumée de la forge (s ≥ 4,3) + cheminées de la cité
    const fg = s >= 4.3 && col < 0.3, sa = this.smoke.geometry.attributes.position as THREE.BufferAttribute;
    this.smk.forEach((p, i) => { const life = (t * 0.18 + p.ph) % 1; let bx = 0, bz = 0, by = 0, on = false;
      if (p.kind === 0 && fg) { bx = this.forgePos.x + 2.6 * Math.cos(-0.6) + 1.6 * Math.sin(-0.6); bz = this.forgePos.z; by = 11; on = true; }
      else if (p.kind === 1 && fo > 0.5) { bx = this.fire.position.x; bz = this.fire.position.z; by = 1.5; on = true; }
      else if (p.kind === 2 && s >= 2.3 && col < 0.2) { const h = this.houses[Math.floor(hash(i, 52) * this.houses.length)]; if (s >= h.born + 0.4) { bx = h.x; bz = h.z; by = h.h + 2.6; on = true; } }
      sa.setXYZ(i, on ? bx + life * 4 + Math.sin(life * 6 + i) * 0.6 : 0, on ? by + life * (p.kind === 1 ? 6 : 12) : -999, on ? bz + life * 1.5 : 0); });
    sa.needsUpdate = true;
    this.forgeL.intensity = fg ? 60 * (0.8 + 0.2 * Math.sin(t * 13)) : 0;
    for (const f of this.flags) f.wave(t);
  }
}
