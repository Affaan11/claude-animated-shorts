// « Les Claps » : vraie petite ville de maisons (murs beiges, fenêtres blanches, toits bleu foncé ou marron), beaucoup d'arbres,
// routes en béton à ligne jaune, trottoirs en dalles blanches. Mode jour (grand soleil) et mode « nuit américaine » (bleutée, très lisible).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ctex, hash } from "./tex";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mats = new Map<string, THREE.Material>();
export const M = (c: string, r = 0.8, extra: THREE.MeshPhysicalMaterialParameters = {}, key = "") => {
  const k = c + r + key; let m = mats.get(k) as THREE.MeshPhysicalMaterial | undefined;
  if (!m) { m = new THREE.MeshPhysicalMaterial({ color: c, roughness: r, ...extra }); mats.set(k, m); } return m;
};
const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };
const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
const bx = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = 0) =>
  add(p, r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), m, x, y, z);
const grp = (p: THREE.Object3D, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };

// ---------- relief ----------
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** hauteur du sol : plat dans le village, collines autour */
export const groundH = (x: number, z: number) => {
  const r = Math.hypot(x / 170, z / 120), e = sstep(1, 2.1, r);
  const roll = Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.027) * 7 + Math.sin(x * 0.009 + z * 0.013) * 12 + Math.sin(x * 0.05 + z * 0.04) * 2;
  return e * (10 + roll + 18 * sstep(2, 4, r));
};

// ---------- textures ----------
const grassTex = () => ctex("fgrass", 512, 512, (g) => { g.fillStyle = "#c4d8a0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const x = hash(i, 1) * 512, y = hash(i, 2) * 512, l = hash(i, 3); g.strokeStyle = l < 0.5 ? `rgba(60,80,40,${0.12 + l * 0.2})` : `rgba(220,230,170,${(l - 0.5) * 0.25})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash(i, 4) - 0.5) * 3, y - 4 - hash(i, 5) * 5); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${hash(i, 7) < 0.5 ? "70,90,40" : "200,200,140"},0.08)`; g.beginPath(); g.arc(hash(i, 8) * 512, hash(i, 9) * 512, 30 + hash(i, 10) * 60, 0, 7); g.fill(); } }, true);
const lawnTex = () => ctex("flawn", 256, 256, (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? "#8cc455" : "#7cb64a"; g.fillRect(x, 0, 32, 256); }
  for (let i = 0; i < 5000; i++) { const x = hash(i, 11) * 256, y = hash(i, 12) * 256; g.fillStyle = `rgba(${hash(i, 13) < 0.5 ? "50,70,30" : "230,240,180"},0.18)`; g.fillRect(x, y, 1.5, 3); } }, true);
const asphaltTex = () => ctex("cconc", 512, 512, (g) => { g.fillStyle = "#c4c0b6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${hash(i, 91) < 0.5 ? "90,88,82" : "245,242,235"},${0.06 + hash(i, 92) * 0.1})`; g.fillRect(hash(i, 93) * 512, hash(i, 94) * 512, 2, 2); }
  g.fillStyle = "rgba(70,68,64,0.45)"; g.fillRect(0, 0, 512, 3); g.fillRect(0, 0, 3, 512);
  for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(120,115,105,0.12)"; g.beginPath(); g.ellipse(hash(i, 95) * 512, hash(i, 96) * 512, 50 + hash(i, 97) * 60, 25 + hash(i, 98) * 30, hash(i, 99) * 3, 0, 7); g.fill(); } }, true);
const asphaltOld = () => ctex("fasph", 512, 512, (g) => { g.fillStyle = "#4e4f56"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) { const l = hash(i, 21); g.fillStyle = `rgba(${l < 0.5 ? "20,20,24" : "200,200,205"},${0.08 + hash(i, 22) * 0.12})`; g.fillRect(hash(i, 23) * 512, hash(i, 24) * 512, 2, 2); }
  g.strokeStyle = "rgba(25,25,30,0.45)"; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { let x = hash(i, 25) * 512, y = hash(i, 26) * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (hash(i * 9 + k, 27) - 0.5) * 50; y += (hash(i * 9 + k, 28) - 0.3) * 40; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(30,30,34,0.18)"; g.beginPath(); g.ellipse(hash(i, 29) * 512, hash(i, 30) * 512, 40 + hash(i, 31) * 60, 20 + hash(i, 32) * 30, hash(i, 33) * 3, 0, 7); g.fill(); } }, true);
const paveTex = () => ctex("cpave", 256, 256, (g) => { g.fillStyle = "#a8a49c"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { const l = 0.94 + hash(x * 7 + y, 41) * 0.08; g.fillStyle = `rgb(${244 * l},${242 * l},${236 * l})`; g.fillRect(x + 2, y + 2, 60, 60); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${hash(i, 42) < 0.5 ? "60,55,50" : "250,245,235"},0.12)`; g.fillRect(hash(i, 43) * 256, hash(i, 44) * 256, 2, 2); } }, true);
const sidingTex = () => ctex("fsiding", 256, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) { const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, "rgba(0,0,0,0.18)"); gr.addColorStop(0.15, "rgba(255,255,255,0.05)"); gr.addColorStop(1, "rgba(0,0,0,0.04)"); g.fillStyle = gr; g.fillRect(0, y, 256, 16); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${hash(i, 51) * 0.05})`; g.fillRect(hash(i, 52) * 256, hash(i, 53) * 256, 6, 1); } }, true);
const shingleTex = () => ctex("fshingle", 256, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 9; c++) { const x = c * 32 - (r % 2) * 16, y = r * 16, l = 0.8 + hash(r * 17 + c, 61) * 0.25; g.fillStyle = `rgb(${255 * l},${255 * l},${255 * l})`; g.beginPath(); g.roundRect(x + 1, y, 30, 17, [0, 0, 6, 6]); g.fill();
    g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(x + 1, y + 14, 30, 3); } }, true);
const brickTex = () => ctex("fbrick", 128, 128, (g) => { g.fillStyle = "#d8d0c4"; g.fillRect(0, 0, 128, 128);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) { const l = 0.85 + hash(r * 9 + c, 71) * 0.25; g.fillStyle = `rgb(${168 * l},${86 * l},${66 * l})`; g.fillRect(c * 32 - (r % 2) * 16 + 2, r * 16 + 2, 28, 12); } }, true);
const leafTex = () => ctex("fleaf", 256, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const l = hash(i, 81); g.fillStyle = l < 0.55 ? `rgba(0,0,0,${0.08 + l * 0.25})` : `rgba(255,255,220,${(l - 0.55) * 0.5})`; g.beginPath(); g.ellipse(hash(i, 82) * 256, hash(i, 83) * 256, 5, 3, hash(i, 84) * 3, 0, 7); g.fill(); } }, true);
const skyTex = () => ctex("fsky", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#1a52c0"); gr.addColorStop(0.18, "#2f74dc"); gr.addColorStop(0.32, "#5a9eec"); gr.addColorStop(0.41, "#9fcdf2"); gr.addColorStop(0.46, "#e6dcd0"); gr.addColorStop(0.49, "#ffd9b0"); gr.addColorStop(0.5, "#ffe8c8"); gr.addColorStop(0.53, "#c8d8a0"); gr.addColorStop(1, "#7a9a60"); /* dégradé premium : bleu profond, azur, pêche doré à l'horizon */ g.fillStyle = gr; g.fillRect(0, 0, 64, 512); });
const cloudTex = (k: number) => ctex(`fcloud${k}`, 512, 256, (g) => { g.clearRect(0, 0, 512, 256);
  for (let i = 0; i < 26; i++) { const x = 70 + hash(i, k * 7 + 1) * 370, y = 150 - Math.sin(((x - 70) / 370) * Math.PI) * (40 + hash(i, k * 7 + 2) * 50), r = 34 + hash(i, k * 7 + 3) * 46;
    const gr = g.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, "rgba(255,252,246,0.95)"); gr.addColorStop(0.6, "rgba(248,240,232,0.8)"); gr.addColorStop(1, "rgba(220,215,225,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const sh = g.createLinearGradient(0, 120, 0, 220); sh.addColorStop(0, "rgba(160,160,190,0)"); sh.addColorStop(1, "rgba(150,150,180,0.35)"); g.globalCompositeOperation = "source-atop"; g.fillStyle = sh; g.fillRect(0, 0, 512, 256); });
const nightSkyTex = () => ctex("cnsky", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#050a2c"); gr.addColorStop(0.22, "#101e58"); gr.addColorStop(0.36, "#1e3678"); gr.addColorStop(0.45, "#3a5296"); gr.addColorStop(0.485, "#6a64a8"); gr.addColorStop(0.5, "#9a7cb0"); gr.addColorStop(0.53, "#2a3048"); gr.addColorStop(1, "#141a28"); /* nuit : bleu nuit, indigo, lueur violette à l'horizon */ g.fillStyle = gr; g.fillRect(0, 0, 64, 512); });
const moonTex = () => ctex("cmoon", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 30, 128, 128, 126); gr.addColorStop(0, "rgba(220,230,255,0.9)"); gr.addColorStop(0.35, "rgba(160,190,255,0.25)"); gr.addColorStop(1, "rgba(120,150,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = "#f4f6ff"; g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fill(); g.fillStyle = "rgba(170,180,210,0.5)"; for (const [x, y, r] of [[116, 118, 9], [140, 140, 6], [134, 112, 4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
const textTex = (txt: string, bg: string, fg: string, w = 512, h = 128) => ctex(`ftxt_${txt}_${bg}`, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `bold ${h * 0.55}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 4); });

// ---------- végétation ----------
const leafM = (c: string) => M(c, 0.85, { map: leafTex(), sheen: 0.6, sheenColor: new THREE.Color(c).lerp(new THREE.Color("#fff6c0"), 0.5) }, "leaf");
const blob = new THREE.IcosahedronGeometry(1, 3);
{ const p = blob.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), n = 1 + 0.12 * Math.sin(v.x * 7 + v.y * 5) * Math.cos(v.z * 6) + 0.06 * Math.sin(v.y * 13); p.setXYZ(i, v.x * n, v.y * n, v.z * n); } blob.computeVertexNormals(); }
export const bush = (p: THREE.Object3D, x: number, z: number, s = 1, seed = 0, col = "#5f7f45", flowers?: string) => {
  const g = grp(p, x, 0, z); g.scale.setScalar(s); const m = leafM(col);
  for (let i = 0; i < 5; i++) { const o = add(g, blob, m, (hash(seed + i, 1) - 0.5) * 1.1, 0.5 + hash(seed + i, 2) * 0.3, (hash(seed + i, 3) - 0.5) * 0.8); o.scale.setScalar(0.45 + hash(seed + i, 4) * 0.25); o.scale.y *= 0.85; }
  if (flowers) for (let i = 0; i < 14; i++) { const a = hash(seed + i, 5) * 6.28, r = 0.5 + hash(seed + i, 6) * 0.3; add(g, new THREE.SphereGeometry(0.06, 6, 5), M(flowers, 0.5, { emissive: flowers, emissiveIntensity: 0.08 }, "fl"), Math.cos(a) * r, 0.55 + hash(seed + i, 7) * 0.45, Math.sin(a) * r * 0.8, false); }
  return g;
};
export const TREES: THREE.Group[] = [];
export const tree = (p: THREE.Object3D, x: number, z: number, s = 1, seed = 0, col = "#6a8a48") => {
  const g = grp(p, x, groundH(x, z), z); g.scale.setScalar(s); TREES.push(g); g.userData.seed = seed;
  add(g, new THREE.CylinderGeometry(0.18, 0.3, 3, 8), M("#6a4e3a", 0.9), 0, 1.5, 0);
  const m = leafM(col), m2 = leafM(new THREE.Color(col).multiplyScalar(0.8).getStyle());
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28 + seed, r = i ? 1.1 : 0, o = add(g, blob, i % 2 ? m : m2, Math.cos(a) * r, 3.6 + (i ? hash(seed + i, 9) * 0.9 : 1.0), Math.sin(a) * r); o.scale.setScalar(i ? 1.1 + hash(seed + i, 8) * 0.4 : 1.6); }
  return g;
};
const pineG = new THREE.ConeGeometry(1, 3.2, 7), pineT = new THREE.CylinderGeometry(0.12, 0.16, 0.8, 5);
const roundG = blob;

/** ruban de route posé sur le relief (largeur w, texture répétée tous les 4 m) */
export const ribbon = (p: THREE.Object3D, pts: [number, number][], w: number, m: THREE.Material, lift = 0.08, N = 120) => {
  const cv = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z))), len = cv.getLength(), vs: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) { const t = i / N, pt = cv.getPoint(t), tg = cv.getTangent(t), nx = -tg.z, nz = tg.x;
    for (const sd of [-1, 1]) { const x = pt.x + nx * sd * w / 2, z = pt.z + nz * sd * w / 2; vs.push(x, groundH(x, z) + lift, z); uv.push(sd < 0 ? 0 : 1, (t * len) / 8); }
    if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(vs, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; p.add(o); return { mesh: o, curve: cv };
};
/** montgolfière (enveloppe à fuseaux colorés, nacelle, cordes) */
export const balloon = (cols: string[]) => { const g = new THREE.Group();
  const tex = ctex(`fballoon_${cols.join("")}`, 512, 256, (q) => { const n = 12; for (let i = 0; i < n; i++) { q.fillStyle = cols[i % cols.length]; q.fillRect((i / n) * 512, 0, 512 / n + 1, 256); }
    q.fillStyle = "rgba(255,255,255,0.85)"; q.fillRect(0, 150, 512, 14); q.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i < n; i++) q.fillRect((i / n) * 512, 0, 3, 256); });
  const env = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 24), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); env.scale.set(1, 1.18, 1); env.position.y = 9; g.add(env);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.0, 2.6, 24, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide })); neck.position.y = 3.4; g.add(neck);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: "#8a5a32", roughness: 0.9 })));
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 4), new THREE.MeshStandardMaterial({ color: "#3a2a1a" })); r.position.set(x * 1.1, 1.4, z * 1.1); g.add(r); }
  return g; };
// ---------- véhicules ----------
const wheel = (p: THREE.Object3D, x: number, z: number, r = 0.36) => { const w = grp(p, x, r, z); add(w, new THREE.CylinderGeometry(r, r, 0.26, 20).rotateX(Math.PI / 2), M("#1d1d20", 0.8)); add(w, new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.28, 16).rotateX(Math.PI / 2), M("#c9ccd4", 0.3, { metalness: 0.8 }, "rim")); return w; };
const glassM = () => M("#2a3a4a", 0.05, { metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 }, "glass");
export const car = (col: string) => { const g = new THREE.Group(), paint = M(col, 0.25, { clearcoat: 1, clearcoatRoughness: 0.06, metalness: 0.35 }, "paint");
  bx(g, 4.2, 0.75, 1.8, paint, 0, 0.75, 0, 0.3); bx(g, 2.3, 0.7, 1.62, paint, -0.2, 1.38, 0, 0.28); bx(g, 2.34, 0.5, 1.5, glassM(), -0.2, 1.42, 0, 0.2); bx(g, 2.0, 0.52, 1.66, glassM(), -0.2, 1.42, 0, 0.2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) wheel(g, sx * 1.35, sz * 0.86);
  for (const sz of [-0.6, 0.6]) { add(g, new THREE.SphereGeometry(0.13, 10, 8), M("#fff6dc", 0.2, { emissive: "#fff2c8", emissiveIntensity: 0.6 }, "hl"), 2.1, 0.85, sz, false); add(g, new THREE.SphereGeometry(0.11, 10, 8), M("#c42a2a", 0.3, { emissive: "#c42a2a", emissiveIntensity: 0.5 }, "tl"), -2.1, 0.85, sz, false); }
  bx(g, 4.3, 0.18, 1.86, M("#2a2a2e", 0.6), 0, 0.42, 0, 0.08); return g; };
/** camion du facteur : fourgon blanc, bande bleu ardoise, « COURRIER » */
export const truck = () => { const g = new THREE.Group(), white = M("#f1eee6", 0.35, { clearcoat: 0.8, clearcoatRoughness: 0.1 }, "van"), blue = M("#3e5f86", 0.4, { clearcoat: 0.6 }, "vanB");
  bx(g, 3.4, 2.3, 2.1, white, -0.7, 1.55, 0, 0.18); bx(g, 1.5, 1.4, 2.0, white, 1.65, 1.05, 0, 0.3); bx(g, 1.0, 0.7, 1.9, glassM(), 1.95, 1.55, 0, 0.12);
  bx(g, 3.42, 0.3, 2.12, blue, -0.7, 1.2, 0, 0.05); bx(g, 1.52, 0.3, 2.02, blue, 1.65, 0.9, 0, 0.05);
  for (const sz of [-1, 1]) { const t = add(g, new THREE.PlaneGeometry(2.6, 0.55), new THREE.MeshStandardMaterial({ map: textTex("COURRIER", "#f1eee6", "#3e5f86"), roughness: 0.4 }), -0.7, 1.95, sz * 1.061, false); t.rotation.y = sz < 0 ? Math.PI : 0; }
  bx(g, 0.9, 0.9, 0.05, glassM(), 1.6, 1.6, 1.0); bx(g, 0.9, 0.9, 0.05, glassM(), 1.6, 1.6, -1.0);
  for (const sx of [-1.6, 1.6]) for (const sz of [-0.95, 0.95]) wheel(g, sx, sz, 0.42);
  for (const sz of [-0.7, 0.7]) add(g, new THREE.SphereGeometry(0.14, 10, 8), M("#fff6dc", 0.2, { emissive: "#fff2c8", emissiveIntensity: 0.6 }, "hl"), 2.42, 0.95, sz, false);
  bx(g, 5.1, 0.2, 2.16, M("#2a2a2e", 0.6), 0.1, 0.45, 0, 0.08); return g; };

// ---------- mobilier ----------
/** ballon de basket (coutures noires) */
export const basketball = () => add(new THREE.Group(), new THREE.SphereGeometry(0.12, 24, 18), M("#ffffff", 0.6, { map: ctex("fball", 256, 128, (g) => { g.fillStyle = "#e0702a"; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${hash(i, 1) < 0.5 ? "0,0,0" : "255,220,180"},0.1)`; g.fillRect(hash(i, 2) * 256, hash(i, 3) * 128, 1.5, 1.5); }
  g.strokeStyle = "#1a1210"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); for (const x of [64, 192]) { g.moveTo(x, 0); g.lineTo(x, 128); } g.stroke();
  for (const x of [0, 128, 256]) { g.beginPath(); g.ellipse(x, 64, 40, 64, 0, 0, 7); g.stroke(); } }) }, "ball")).parent as THREE.Group;
export const mailbox = (p: THREE.Object3D, x: number, z: number, ry = 0, col = "#b8423a") => { const g = grp(p, x, 0, z, ry);
  bx(g, 0.14, 1.1, 0.14, M("#6a4e3a", 0.9), 0, 0.55, 0); const box = grp(g, 0, 1.25, 0);
  bx(box, 0.5, 0.4, 0.75, M(col, 0.35, { clearcoat: 0.7 }, "mb"), 0, 0, 0, 0.12); add(box, new THREE.CylinderGeometry(0.25, 0.25, 0.75, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2), M(col, 0.35, { clearcoat: 0.7 }, "mb"), 0, 0.2, 0);
  const flag = grp(box, 0.27, 0.05, -0.1); bx(flag, 0.03, 0.5, 0.06, M("#e8c040", 0.4), 0, 0.2, 0); bx(flag, 0.03, 0.16, 0.22, M("#e8c040", 0.4), 0, 0.38, 0.1);
  return { g, box, flag }; };
export const bin = (p: THREE.Object3D, x: number, z: number, ry = 0) => { const g = grp(p, x, 0, z, ry), m = M("#4a6a52", 0.5, { clearcoat: 0.3 }, "bin");
  bx(g, 0.75, 1.05, 0.8, m, 0, 0.55, 0, 0.06); bx(g, 0.82, 0.08, 0.9, m, 0, 1.1, -0.02, 0.03); wheel(g, -0.3, -0.42, 0.1); wheel(g, 0.3, -0.42, 0.1); return g; };
export const lamp = (p: THREE.Object3D, x: number, z: number) => { const g = grp(p, x, 0, z), m = M("#2c3236", 0.4, { metalness: 0.6 }, "lamp");
  add(g, new THREE.CylinderGeometry(0.07, 0.11, 4.2, 10), m, 0, 2.1, 0); add(g, new THREE.CylinderGeometry(0.2, 0.25, 0.4, 10), m, 0, 0.2, 0);
  add(g, new THREE.CylinderGeometry(0.12, 0.28, 0.55, 8), M("#fff4d8", 0.3, { emissive: "#ffe6b0", emissiveIntensity: 0.25, transmission: 0.3 }, "lglass"), 0, 4.45, 0); add(g, new THREE.ConeGeometry(0.36, 0.3, 8), m, 0, 4.85, 0); return g; };
const fence = (p: THREE.Object3D, x0: number, x1: number, z: number, gap?: [number, number]) => { const m = M("#f1ece2", 0.6, {}, "fence");
  for (let x = x0; x <= x1; x += 0.32) { if (gap && x > gap[0] && x < gap[1]) continue; const o = bx(p, 0.11, 0.95, 0.05, m, x, 0.48, z); o.castShadow = true; add(p, new THREE.ConeGeometry(0.08, 0.14, 4).rotateY(Math.PI / 4), m, x, 1.02, z, false); }
  for (const y of [0.3, 0.75]) { if (gap) { bx(p, gap[0] - x0, 0.07, 0.04, m, (x0 + gap[0]) / 2, y, z - 0.05); bx(p, x1 - gap[1], 0.07, 0.04, m, (gap[1] + x1) / 2, y, z - 0.05); } else bx(p, x1 - x0, 0.07, 0.04, m, (x0 + x1) / 2, y, z - 0.05); } };

// ---------- maisons ----------
export type HouseOpts = { w?: number; d?: number; h?: number; wall: string; roof: string; trim?: string; door: string; shutter?: string; floors?: number; garage?: boolean; curtain?: string; inner?: string };
export class House {
  root = new THREE.Group(); curtains: THREE.Mesh[] = []; glass: THREE.Mesh[] = []; frames: THREE.Mesh[] = []; muntins: THREE.Mesh[][] = []; posts: THREE.Mesh[] = []; doorway?: THREE.Mesh; chimney!: THREE.Group; door!: THREE.Group; frontWin: THREE.Vector3[] = []; o: HouseOpts;
  constructor(p: THREE.Object3D, x: number, z: number, ry: number, o: HouseOpts, seed = 0) {
    this.o = o; const r = this.root; r.position.set(x, 0, z); r.rotation.y = ry; p.add(r);
    const w = o.w ?? 8.5, d = o.d ?? 7, fl = o.floors ?? 2, h = o.h ?? fl * 2.9, trim = M(o.trim ?? "#f3eee4", 0.55, {}, "trim");
    const wall = M(o.wall, 0.85, { map: rep(sidingTex(), w / 3, h / 3) }, `wall${w}${h}`);
    bx(r, w + 0.35, 0.45, d + 0.35, M("#9a958c", 0.9, { map: rep(paveTex(), 4, 1) }, "found"), 0, 0.22, 0);
    bx(r, w, h, d, wall, 0, 0.45 + h / 2, 0);
    for (const sx of [-1, 1]) bx(r, 0.18, h, 0.18, trim, sx * (w / 2), 0.45 + h / 2, d / 2);
    bx(r, w + 0.1, 0.16, d + 0.1, trim, 0, 0.45 + h, 0);
    // pignon + toit
    const rh = w * 0.36, base = 0.45 + h, shape = new THREE.Shape(); shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, rh); shape.closePath();
    const gm = M(o.wall, 0.85, { map: rep(sidingTex(), 1 / 3, 1 / 3), side: THREE.DoubleSide }, "gab"); // pignons pleins (avant + arrière) + fond intérieur
    for (const zz of [d / 2 - 0.01, -d / 2 + 0.01]) add(r, new THREE.ShapeGeometry(shape), gm, 0, base, zz).castShadow = true;
    add(r, new THREE.ExtrudeGeometry(shape, { depth: d - 0.04, bevelEnabled: false }), gm, 0, base - 0.01, -d / 2 + 0.02);
    const L = Math.hypot(w / 2, rh) + 0.55, slope = Math.atan2(rh, w / 2), rm = M(o.roof, 0.8, { map: rep(shingleTex(), L / 1.6, (d + 1) / 1.6) }, `roof${o.roof}${w}`);
    for (const s of [-1, 1]) { const g = grp(r, s * (w / 4 - 0.05), base + rh / 2 + 0.12, 0); g.rotation.z = -s * slope; const pl = bx(g, L, 0.18, d + 1.0, rm, 0, 0, 0); pl.castShadow = true;
      bx(g, L, 0.22, 0.12, trim, 0, -0.04, (d + 1.0) / 2); bx(g, L, 0.22, 0.12, trim, 0, -0.04, -(d + 1.0) / 2); }
    bx(r, 0.3, 0.3, d + 1.1, M(o.roof, 0.7, {}, "ridge"), 0, base + rh + 0.12, 0);
    const ch = grp(r, w * 0.22, base, -d * 0.2); this.chimney = ch; ch.visible = hash(seed, 77) < 0.6 || !!o.inner; ch.userData.top = rh + 1.75; bx(ch, 0.8, rh + 1.6, 0.8, M("#ffffff", 0.9, { map: rep(brickTex(), 1, 3) }, "chim"), 0, (rh + 1.6) / 2, 0); bx(ch, 0.95, 0.15, 0.95, trim, 0, rh + 1.65, 0);
    // façade : porte + porche, fenêtres à volets
    const fz = d / 2 + 0.02, door = grp(r, 0, 0.45, fz); this.door = door; const dm = M(o.door, 0.35, { clearcoat: 0.8, clearcoatRoughness: 0.1 }, "door");
    bx(r, 1.5, 2.55, 0.12, trim, 0, 0.45 + 1.27, fz);
    const leaf = grp(door, -0.6, 0, 0.06); bx(leaf, 1.2, 2.3, 0.08, dm, 0.6, 1.15, 0); for (const y of [0.6, 1.6]) bx(leaf, 0.85, 0.7, 0.04, M(o.door, 0.45, {}, "doorP"), 0.6, y, 0.05);
    add(leaf, new THREE.SphereGeometry(0.06, 10, 8), M("#d9b84a", 0.2, { metalness: 0.9 }, "knob"), 1.05, 1.1, 0.09, false); this.door.userData.leaf = leaf;
    for (let i = 0; i < 2; i++) bx(r, 2.2 - i * 0.3, 0.2, 0.5 + i * 0.0, M("#a8a298", 0.85, {}, "step"), 0, 0.1 + i * 0.2, fz + 0.75 - i * 0.35);
    bx(r, 2.4, 0.14, 1.3, trim, 0, 0.45 + 2.8, fz + 0.62); for (const sx of [-1, 1]) this.posts.push(add(r, new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), trim, sx * 1.05, 0.45 + 1.4, fz + 1.15));
    add(r, new THREE.SphereGeometry(0.12, 12, 10), M("#fff2d0", 0.2, { emissive: "#ffd890", emissiveIntensity: 0.8 }, "porchL"), 0.9, 0.45 + 2.2, fz + 0.1, false);
    const cols = [-w * 0.3, w * 0.3], glass = hash(seed, 78) < 0.5 ? M("#5d7488", 0.04, { metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2, emissive: "#ffc878", emissiveIntensity: 0 }, "wglassL") : M("#5d7488", 0.04, { metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2 }, "wglass");
    const curtainM = M(o.curtain ?? "#e8d8b8", 0.9, { sheen: 1, sheenColor: new THREE.Color("#ffffff"), emissive: o.curtain ?? "#e8d8b8", emissiveIntensity: 0.06 }, "curt");
    const win = (wx: number, wy: number, wz: number, side = 0, big = false) => { const g = grp(r, wx, wy, wz, side); const ww = big ? 1.6 : 1.15, wh = 1.45;
      this.frames.push(bx(g, ww + 0.22, wh + 0.22, 0.1, trim, 0, 0, 0)); this.glass.push(bx(g, ww, wh, 0.04, glass, 0, 0, 0.04)); this.muntins.push([bx(g, 0.07, wh, 0.07, trim, 0, 0, 0.08), bx(g, ww, 0.07, 0.07, trim, 0, 0, 0.08)]);
      bx(g, ww + 0.45, 0.1, 0.28, trim, 0, -wh / 2 - 0.12, 0.12);
      for (const s of [-1, 1]) { const c = add(g, new THREE.PlaneGeometry(ww * 0.32, wh * 0.94), curtainM, s * ww * 0.34, 0, 0.068, false); this.curtains.push(c); c.userData.side = s; c.userData.ww = ww; }
      if (o.shutter) for (const s of [-1, 1]) { const sh = bx(g, 0.55, wh + 0.1, 0.07, M(o.shutter, 0.55, {}, "shut"), s * (ww / 2 + 0.42), 0, 0.03); for (let k = -3; k <= 3; k++) bx(g, 0.45, 0.04, 0.03, M(new THREE.Color(o.shutter).multiplyScalar(0.8).getStyle(), 0.6, {}, "shutS"), s * (ww / 2 + 0.42), k * 0.2, 0.08); void sh; }
      if (wy < 2.5 && !side) { const bxp = grp(g, 0, -wh / 2 - 0.42, 0.3); bx(bxp, ww + 0.3, 0.35, 0.35, M("#8a5a3a", 0.8, {}, "planter"), 0, 0, 0); for (let k = 0; k < 9; k++) add(bxp, new THREE.SphereGeometry(0.11, 7, 6), M(["#d86a7a", "#e8c040", "#f2efe6", "#c84a4a"][k % 4], 0.5, {}, "pf"), -ww / 2 + (k + 0.5) * (ww + 0.2) / 9, 0.22 + hash(seed + k, 3) * 0.06, 0, false); }
      return g; };
    for (const cx of cols) { win(cx, 0.45 + 1.55, fz, 0, true); this.frontWin.push(V(cx, 0.45 + 1.55, fz)); }
    if (fl > 1) for (const cx of [-w * 0.3, 0, w * 0.3]) win(cx, 0.45 + 4.4, fz);
    for (const s of [-1, 1]) for (const zz of [-d * 0.22, d * 0.22]) win(s * (w / 2 + 0.02), 0.45 + 1.55, zz, s * Math.PI / 2);
    if (o.inner) { // mur intérieur (vu de dedans) avec l'ouverture de la fenêtre avant gauche
      const im = M(o.inner, 0.9, { side: THREE.DoubleSide }, "inner"), wx = -w * 0.3, wy = 0.45 + 1.55, ww = 1.6, wh = 1.45, iz = fz - 0.12, H2 = 0.45 + 2.9;
      const pl = (x0: number, x1: number, y0: number, y1: number) => { const m = add(r, new THREE.PlaneGeometry(x1 - x0, y1 - y0), im, (x0 + x1) / 2, (y0 + y1) / 2, iz, false); m.castShadow = false; };
      this.doorway = add(r, new THREE.PlaneGeometry(1.2, 2.3), M("#2e2018", 0.95, {}, "doorwayF"), 0, 0.45 + 1.15, fz + 0.075, false); this.doorway.castShadow = false; this.doorway.visible = false;
      const back = add(r, new THREE.PlaneGeometry(2.4, 2.8), M("#3a2a20", 0.95, {}, "doorway"), 0, 0.45 + 1.4, fz - 1.4, false); back.castShadow = false;
      pl(-w / 2, wx - ww / 2, 0.45, H2); pl(wx + ww / 2, -0.75, 0.45, H2); pl(0.75, w / 2, 0.45, H2); pl(-0.75, 0.75, 0.45 + 2.4, H2); /* ouverture de la porte */ pl(wx - ww / 2, wx + ww / 2, 0.45, wy - wh / 2); pl(wx - ww / 2, wx + ww / 2, wy + wh / 2, H2); }
    if (o.garage) { const gg = grp(r, w / 2 + 2.1, 0, 0.3); bx(gg, 4, 3, d - 0.6, wall, 0, 1.5, 0); bx(gg, 4.3, 0.25, d - 0.2, M(o.roof, 0.8, {}, "groof"), 0, 3.1, 0);
      const gd = bx(gg, 3.0, 2.3, 0.08, M("#ffffff", 0.6, { map: ctex("fgdoor", 128, 128, (q) => { q.fillStyle = "#f0ece4"; q.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 21) { q.fillStyle = "rgba(0,0,0,0.16)"; q.fillRect(0, y, 128, 3); } }) }, "gdoor"), 0, 1.15, (d - 0.6) / 2 + 0.04);
      this.root.userData.garageDoor = gd; this.root.userData.garage = gg; }
  }
  /** rideaux : 0 = ouverts, 1 = fermés */
  setCurtains(k: number) { for (const c of this.curtains) { const ww = c.userData.ww as number, s = c.userData.side as number; c.scale.x = 1 + k * 0.62; c.position.x = s * ww * (0.34 - k * 0.09); } }
}

/** village complet ; renvoie les éléments animables */
export class Village {
  root = new THREE.Group(); sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; houses: House[] = []; home!: House; homeMail!: ReturnType<typeof mailbox>;
  homeBin!: THREE.Group; balloons: THREE.Group[] = []; birds: THREE.Group[] = []; clouds: THREE.Sprite[] = []; hoop!: THREE.Group; tramp!: THREE.Group; homeBush: THREE.Group[] = []; lamps: THREE.Group[] = []; smoke: { s: THREE.Sprite; o: THREE.Vector3; k: number }[] = []; traffic: THREE.Group[] = []; flies: THREE.Group[] = []; hoopAt = V(-10, 0, 11);
  sky!: THREE.Mesh; stars!: THREE.Points; moon!: THREE.Sprite; lampLights: THREE.PointLight[] = []; isNight = false;
  constructor() {
    const p = this.root;
    // ciel + nuages
    const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false })); p.add(sky); this.sky = sky;
    { const n = 900, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = hash(i, 301) * 6.28, e = 0.08 + hash(i, 302) * 1.4, r = 850; pos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); this.stars = new THREE.Points(gg, new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false })); this.stars.visible = false; p.add(this.stars);
      this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), fog: false, transparent: true, depthWrite: false })); this.moon.position.set(-260, 330, -560); this.moon.scale.setScalar(220); this.moon.visible = false; p.add(this.moon); }
    for (let i = 0; i < 16; i++) { const a = hash(i, 91) * 6.28, r = 420 + hash(i, 92) * 250, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(i % 4), fog: false, transparent: true, depthWrite: false, opacity: 0.85 }));
      sp.position.set(Math.cos(a) * r, 120 + hash(i, 93) * 130, Math.sin(a) * r); sp.scale.set(260 + hash(i, 94) * 160, 120 + hash(i, 95) * 60, 1); p.add(sp); this.clouds.push(sp); }
    // terrain
    const tg = new THREE.PlaneGeometry(900, 900, 240, 240).rotateX(-Math.PI / 2), pos = tg.attributes.position, col: number[] = [];
    const cA = new THREE.Color("#7aaa50"), cB = new THREE.Color("#a6c062"), cC = new THREE.Color("#4a8a3c"), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = groundH(x, z); pos.setY(i, y);
      const n = 0.5 + 0.5 * Math.sin(x * 0.07 + Math.sin(z * 0.05) * 2) * Math.cos(z * 0.06), fields = Math.sin(x * 0.11) > 0.6 && y > 2 ? 0.6 : 0;
      tmp.copy(cA).lerp(cB, n * 0.5 + fields).lerp(cC, Math.min(1, Math.max(0, (y - 14) / 20))); col.push(tmp.r, tmp.g, tmp.b); }
    tg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); tg.computeVertexNormals();
    const terr = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, map: rep(grassTex(), 90, 90), roughness: 0.95 })); terr.receiveShadow = true; p.add(terr);
    // montagnes
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.28 + hash(i, 101) * 0.3, r = 560 + hash(i, 102) * 160, H = 120 + hash(i, 103) * 150, R = 160 + hash(i, 104) * 70;
      const g0 = new THREE.IcosahedronGeometry(1, 6); g0.deleteAttribute("normal"); g0.deleteAttribute("uv"); const g = mergeVertices(g0), pp = g.attributes.position, cc: number[] = []; const rock = new THREE.Color("#7f8cb0"), dark = new THREE.Color("#5a6890"), snow = new THREE.Color("#ffffff"), forest = new THREE.Color("#4f8048");
      for (let k = 0; k < pp.count; k++) { let x = pp.getX(k), y = pp.getY(k), z = pp.getZ(k); const nn = 1 + 0.18 * Math.sin(x * 5 + i) * Math.cos(z * 4 + y * 3) + 0.08 * Math.sin(x * 13 + z * 11); x *= nn; z *= nn; y = Math.max(0, y) * nn;
        pp.setXYZ(k, x * R, y * H - 4, z * R); const t = y, c = tmp.copy(forest).lerp(rock, sstep(0.15, 0.45, t)).lerp(dark, 0.3 * (0.5 + 0.5 * Math.sin(x * 9 + z * 7))); if (t > 0.68 + 0.08 * Math.sin(x * 11 + z * 9)) c.copy(snow); cc.push(c.r, c.g, c.b); }
      g.setAttribute("color", new THREE.Float32BufferAttribute(cc, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.rotation.y = hash(i, 105) * 6; p.add(m); }
    // forêts sur les collines
    { const pts: THREE.Matrix4[] = [], q = new THREE.Quaternion(), d = new THREE.Object3D();
      for (let i = 0; i < 2600; i++) { const x = (hash(i, 111) - 0.5) * 640, z = (hash(i, 112) - 0.5) * 640, r = Math.hypot(x / 105, z / 52); if (r < 1.5 || Math.hypot(x, z) > 300) continue;
        if (Math.sin(x * 0.03 + z * 0.02) + Math.cos(z * 0.035) < -0.2) continue; const s = 2.2 + hash(i, 113) * 2.2; d.position.set(x, groundH(x, z) + s * 1.3, z); d.scale.set(s, s, s); d.rotation.set(0, hash(i, 114) * 6, 0); d.updateMatrix(); pts.push(d.matrix.clone()); }
      const im = new THREE.InstancedMesh(pineG, M("#3f7a40", 0.9, { map: leafTex() }, "pine"), pts.length); pts.forEach((mm, k) => { im.setMatrixAt(k, mm); im.setColorAt(k, tmp.set("#ffffff").multiplyScalar(0.8 + hash(k, 115) * 0.4)); }); im.castShadow = true; im.receiveShadow = true; p.add(im);
      const pts2: THREE.Matrix4[] = []; for (let i = 0; i < 900; i++) { const x = (hash(i, 121) - 0.5) * 520, z = (hash(i, 122) - 0.5) * 520, r = Math.hypot(x / 105, z / 52); if (r < 1.25 || r > 3.2) continue; const s = 2 + hash(i, 123) * 1.8; d.position.set(x, groundH(x, z) + s * 1.1, z); d.scale.set(s, s * 1.1, s); d.updateMatrix(); pts2.push(d.matrix.clone()); }
      const im2 = new THREE.InstancedMesh(roundG, leafM("#6aa848"), pts2.length); pts2.forEach((mm, k) => { im2.setMatrixAt(k, mm); im2.setColorAt(k, tmp.set("#ffffff").multiplyScalar(0.75 + hash(k, 124) * 0.45)); }); im2.castShadow = true; im2.receiveShadow = true; p.add(im2); void q; void pineT; }
    // rue principale (axe x) + rue transversale
    const road = add(p, new THREE.PlaneGeometry(260, 8).rotateX(-Math.PI / 2), M("#ffffff", 0.75, { map: rep(asphaltTex(), 65, 2) }, "asph"), 0, 0.02, 0, false); road.receiveShadow = true;
    // la route principale continue dans les collines des deux côtés : on n'en voit jamais le bout
    { const am = M("#ffffff", 0.75, { map: rep(asphaltTex(), 1, 1), side: THREE.DoubleSide }, "asphR");
      ribbon(p, [[128, 0], [175, 5], [235, -10], [305, 12], [385, 44], [460, 60]], 8, am, 0.03); ribbon(p, [[-128, 0], [-172, -4], [-240, 8], [-318, -14], [-398, -34], [-470, -40]], 8, am, 0.03); }
    const road2 = add(p, new THREE.PlaneGeometry(8, 100).rotateX(-Math.PI / 2), M("#ffffff", 0.75, { map: rep(asphaltTex(), 1, 9) }, "asph2"), 72, 0.021, 0, false); road2.receiveShadow = true;
    for (const zz of [-0.14, 0.14]) bx(p, 256, 0.01, 0.12, M("#f2c230", 0.5, { emissive: "#f2c230", emissiveIntensity: 0.05 }, "ylw"), 0, 0.035, zz);
    for (const s of [-1, 1]) { bx(p, 260, 0.22, 0.25, M("#c8c2b6", 0.8, {}, "curb"), 0, 0.11, s * 4.1); add(p, new THREE.PlaneGeometry(260, 2.6).rotateX(-Math.PI / 2), M("#ffffff", 0.85, { map: rep(paveTex(), 130, 1.3) }, "side"), 0, 0.2, s * 5.5, false).receiveShadow = true; }
    // maisons des deux côtés
    const PAL: [string, string, string, string?][] = [["#ead8b4", "#2a3a5e", "#a8323a", "#2a3a5e"], ["#f0e2c4", "#6a4430", "#2a6a5a"], ["#e2cba2", "#2f4470", "#2f5a8a", "#2f4470"], ["#f4e8d0", "#5a3a28", "#c8743a"],
      ["#e8d2aa", "#26324e", "#3a6a4a"], ["#efdcba", "#6e4a32", "#8a2a3a", "#6e4a32"], ["#dcc49c", "#2c3c64", "#f2efe6"], ["#f2e4c8", "#5e3e2a", "#2a4a7a", "#5e3e2a"], ["#e6d0a8", "#34466e", "#b8543a"]];
    let k = 0;
    for (let i = -7; i <= 7; i++) for (const side of [-1, 1]) { const home = i === 0 && side < 0; if (!home && hash(k + 40, 141) < 0.18) { k++; continue; } const x = i * 16 + (side > 0 ? 6 : 0) + (home ? 0 : (hash(k, 142) - 0.5) * 4), z = side * (15 + (home ? 0 : hash(k, 143) * 2.5)); if (Math.abs(x - 72) < 10) continue; const c = PAL[(k * 3 + (side > 0 ? 1 : 0)) % PAL.length];
      const o: HouseOpts = home ? { wall: "#ecdcbc", roof: "#2a3a5e", door: "#2a3a5e", shutter: "#2a3a5e", garage: true, curtain: "#e2c9a0", inner: "#efe2c8" } : { wall: c[0], roof: c[1], door: c[2], shutter: c[3], garage: hash(k, 131) < 0.4, floors: hash(k, 132) < 0.25 ? 1 : hash(k, 132) > 0.85 ? 3 : 2, w: 7.5 + hash(k, 133) * 3.5, d: 6.5 + hash(k, 145) * 2 };
      const hs = new House(p, x, z, (side < 0 ? 0 : Math.PI) + (home ? 0 : (hash(k, 144) - 0.5) * 0.12), o, k); this.houses.push(hs); if (home) this.home = hs;
      // jardin : pelouse, allée, clôture, haies, boîte aux lettres
      const yard = grp(p, x, 0, side * 6.8, side < 0 ? 0 : Math.PI);
      add(yard, new THREE.PlaneGeometry(15, 8.4).rotateX(-Math.PI / 2), M("#ffffff", 0.95, { map: rep(lawnTex(), 3, 2) }, "lawn"), 0, 0.04, -4.4, false).receiveShadow = true;
      add(yard, new THREE.PlaneGeometry(1.4, 4.4).rotateX(-Math.PI / 2), M("#ffffff", 0.85, { map: rep(paveTex(), 1, 3) }, "path"), 0, 0.06, -2.3, false).receiveShadow = true;
      const court = i === -1 && side > 0; // allée bétonnée + panier des basketteurs
      if (court) { add(yard, new THREE.PlaneGeometry(7, 4.6).rotateX(-Math.PI / 2), M("#e4dccc", 0.8, { map: rep(paveTex(), 3, 2) }, "drive"), 0, 0.07, -2.3, false).receiveShadow = true; this.hoopAt = V(x, 0, side * 11.0); fence(yard, 3.6, 7.2, -0.2); fence(yard, -7.2, -3.6, -0.2); }
      else if (home) { fence(yard, -7.2, 4.4, -0.2, [-1, 1]); add(yard, new THREE.PlaneGeometry(3.4, 4.8).rotateX(-Math.PI / 2), M("#e4dccc", 0.8, { map: rep(paveTex(), 2, 3) }, "drive"), 6.35, 0.07, -2.4, false).receiveShadow = true; }
      else fence(yard, -7.2, 7.2, -0.2, [-1, 1]);
      if (!home) { bush(yard, -5.2, -3.9, 1.3, k * 7, "#5f7f45", hash(k, 134) < 0.5 ? "#d86a7a" : undefined); bush(yard, -2.6, -4.2, 0.9, k * 7 + 5, "#58784a"); }
      bush(yard, 5.4, -3.9, 1.1, k * 7 + 3, "#6a8a4a", hash(k, 135) < 0.5 ? "#f2efe6" : "#e8c040"); bush(yard, 2.8, -4.2, 0.9, k * 7 + 6, "#58784a");
      const mb = mailbox(yard, 1.6, 0.6, Math.PI / 2, ["#b8423a", "#3e5f86", "#4a6a52", "#d9a441"][k % 4]); if (home) { this.homeMail = mb; this.homeBin = bin(yard, -2.55, -4.15, 0.1); this.homeBush = [bush(yard, -5.4, -1.6, 0.9, 999, "#5f7f45"), bush(yard, -6.5, -1.1, 0.85, 998, "#58784a", "#f2efe6")]; }
      if (hash(k, 136) < 0.55 && !home) tree(p, x + (hash(k, 137) - 0.5) * 9, side * (8.5 + hash(k, 138) * 3), 0.9 + hash(k, 139) * 0.4, k);
      k++; }
    // rues parallèles (ville plus fournie) : chaussée béton, ligne jaune, trottoirs blancs, maisons des deux côtés
    for (const zs of [-46, 46]) { const am = M("#ffffff", 0.75, { map: rep(asphaltTex(), 65, 2) }, "asph");
      add(p, new THREE.PlaneGeometry(260, 8).rotateX(-Math.PI / 2), am, 0, 0.02, zs, false).receiveShadow = true;
      for (const zz of [-0.14, 0.14]) bx(p, 256, 0.01, 0.12, M("#f2c230", 0.5, { emissive: "#f2c230", emissiveIntensity: 0.05 }, "ylw"), 0, 0.035, zs + zz);
      for (const s2 of [-1, 1]) { bx(p, 260, 0.22, 0.25, M("#c8c2b6", 0.8, {}, "curb"), 0, 0.11, zs + s2 * 4.1); add(p, new THREE.PlaneGeometry(260, 2.6).rotateX(-Math.PI / 2), M("#ffffff", 0.85, { map: rep(paveTex(), 130, 1.3) }, "side"), 0, 0.2, zs + s2 * 5.5, false).receiveShadow = true; }
      for (let i = -7; i <= 7; i++) for (const side of [-1, 1]) { k++; if (hash(k + 40, 141) < 0.12) continue; const x = i * 16 + (side > 0 ? 7 : 0) + (hash(k, 142) - 0.5) * 4, z = zs + side * (14 + hash(k, 143) * 3); if (Math.abs(x - 72) < 10) continue;
        const c = PAL[(k * 7) % PAL.length], hs = new House(p, x, z, (side < 0 ? 0 : Math.PI) + (hash(k, 144) - 0.5) * 0.12, { wall: c[0], roof: c[1], door: c[2], shutter: c[3], garage: hash(k, 131) < 0.35, floors: hash(k, 132) < 0.3 ? 1 : hash(k, 132) > 0.85 ? 3 : 2, w: 7.5 + hash(k, 133) * 3.5, d: 6.5 + hash(k, 145) * 2 }, k); this.houses.push(hs);
        const yard = grp(p, x, 0, zs + side * 6.8, side < 0 ? 0 : Math.PI);
        add(yard, new THREE.PlaneGeometry(15, 8.4).rotateX(-Math.PI / 2), M("#ffffff", 0.95, { map: rep(lawnTex(), 3, 2) }, "lawn"), 0, 0.04, -4.4, false).receiveShadow = true;
        add(yard, new THREE.PlaneGeometry(1.4, 4.4).rotateX(-Math.PI / 2), M("#ffffff", 0.85, { map: rep(paveTex(), 1, 3) }, "path"), 0, 0.06, -2.3, false).receiveShadow = true;
        if (hash(k, 146) < 0.6) fence(yard, -7.2, 7.2, -0.2, [-1, 1]); bush(yard, -5, -3.9, 1.2, k * 7, "#4f8a3c", hash(k, 134) < 0.5 ? "#f2efe6" : undefined); bush(yard, 5.2, -3.9, 1.0, k * 7 + 3, "#5a9a45");
        mailbox(yard, 1.6, 0.6, Math.PI / 2, ["#b8423a", "#2a3a5e", "#4a6a52", "#f2efe6"][k % 4]); if (hash(k, 136) < 0.8) tree(p, x + (hash(k, 137) - 0.5) * 9, zs + side * (9 + hash(k, 138) * 2.5), 1 + hash(k, 139) * 0.5, k, "#4f8f3c"); }
      for (let x = -120; x <= 120; x += 24) for (const s2 of [-1, 1]) { if (Math.abs(x - 72) < 8) continue; this.lamps.push(lamp(p, x + 12, zs + s2 * 5.9)); } }
    // arbres d'alignement sur les trottoirs de la rue principale (beaucoup de verdure)
    for (let x = -124; x <= 124; x += 12) for (const s2 of [-1, 1]) { if (Math.abs(x - 72) < 8 || Math.abs(x - 12) < 3 || Math.abs(x) < 3) continue; const tx = x + (s2 > 0 ? 6 : 0) + (hash(x, 201) - 0.5) * 2; if (Math.abs(tx) < 4 || Math.abs(tx - 12) < 4) continue; tree(p, tx, s2 * 6.6, 0.75 + hash(x * s2, 202) * 0.3, 300 + x + s2, "#4f8f3c"); }
    // ruelles qui montent dans les collines + maisons éparses (contour irrégulier du village)
    { const placed: THREE.Vector2[] = this.houses.map((h) => new THREE.Vector2(h.root.position.x, h.root.position.z));
      const lm = M("#d8c8a8", 0.85, { map: rep(paveTex(), 1, 1) }, "lane");
      const LANES: [number, number][][] = [[[-40, 6], [-46, 34], [-32, 62], [-8, 88], [10, 110]], [[30, -6], [36, -32], [54, -58], [44, -90]], [[-74, -6], [-84, -36], [-108, -58], [-126, -86]],
        [[72, 44], [88, 70], [116, 84], [140, 110]], [[72, -44], [62, -72], [80, -104]], [[118, 4], [140, 28], [168, 36]], [[-118, 6], [-140, 30], [-150, 62]], [[-8, -20], [-12, -40], [-30, -62], [-60, -74]]];
      let n = 500;
      const plinth = (hs: House, x: number, z: number) => { hs.root.position.y = Math.min(groundH(x, z), groundH(x + 4, z + 4), groundH(x - 4, z - 4), groundH(x + 4, z - 4), groundH(x - 4, z + 4));
        bx(hs.root, 9.5, 4, 8.5, M("#b8ac98", 0.9, { map: rep(paveTex(), 3, 1) }, "plinth"), 0, -2, 0); this.houses.push(hs); };
      for (const L0 of LANES) { const L1 = L0.filter(([x, z]) => Math.abs(z) > 56 || Math.abs(x) > 132); if (L1.length < 2) continue; const L: [number, number][] = Math.abs(L1[0][0]) > 132 ? L1 : [[L1[0][0], Math.sign(L1[0][1]) * 50], ...L1]; const cv = new THREE.CatmullRomCurve3(L.map(([x, z]) => V(x, 0, z))), N = 80, len = cv.getLength();
        const vs: number[] = [], uv: number[] = [], idx: number[] = [];
        for (let i = 0; i <= N; i++) { const t = i / N, pt = cv.getPoint(t), tg = cv.getTangent(t), nx = -tg.z, nz = tg.x;
          for (const sd of [-1, 1]) { const x = pt.x + nx * sd * 2.4, z = pt.z + nz * sd * 2.4; vs.push(x, groundH(x, z) + 0.08, z); uv.push(sd < 0 ? 0 : 1, (t * len) / 4); }
          if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
        const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(vs, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals();
        const lane = new THREE.Mesh(gg, lm); lane.receiveShadow = true; p.add(lane);
        for (let d = 14; d < len - 4; d += 15 + hash(n, 151) * 10) for (const sd of [-1, 1]) { n++; if (hash(n, 152) < 0.25) continue;
          const t = d / len, pt = cv.getPoint(t), tg = cv.getTangent(t), off = 11 + hash(n, 153) * 5, x = pt.x - tg.z * sd * off, z = pt.z + tg.x * sd * off;
          if (Math.abs(z) < 64 && Math.abs(x) < 135) continue; if (placed.some((q) => q.distanceTo(new THREE.Vector2(x, z)) < 15)) continue; placed.push(new THREE.Vector2(x, z));
          const c = PAL[n % PAL.length]; plinth(new House(p, x, z, Math.atan2(pt.x - x, pt.z - z) + (hash(n, 154) - 0.5) * 0.3, { wall: c[0], roof: c[1], door: c[2], shutter: c[3], floors: hash(n, 155) < 0.4 ? 1 : 2, w: 7.5 + hash(n, 156) * 2, garage: hash(n, 157) < 0.3 }, n), x, z);
          const bxp = x + (hash(n, 158) - 0.5) * 10, bzp = z + (hash(n, 159) - 0.5) * 10; bush(p, bxp, bzp, 1.2, n, "#5f9a45", ["#e85a6a", "#f2c230", "#ffffff"][n % 3]).position.y = groundH(bxp, bzp);
          if (hash(n, 160) < 0.7) tree(p, x + (hash(n, 161) < 0.5 ? -1 : 1) * (7 + hash(n, 162) * 3), z + (hash(n, 163) - 0.5) * 8, 0.9 + hash(n, 164) * 0.5, n, "#5fa040"); } }
      // fermes isolées dans les prés
      for (let i = 0; i < 22; i++) { const a = hash(i, 171) * 6.28, r = 1.5 + hash(i, 172) * 1.3, x = Math.cos(a) * r * 105, z = Math.sin(a) * r * 52; if (placed.some((q) => q.distanceTo(new THREE.Vector2(x, z)) < 22)) continue; placed.push(new THREE.Vector2(x, z));
        const c = PAL[(i * 5) % PAL.length]; plinth(new House(p, x, z, hash(i, 173) * 6.28, { wall: c[0], roof: c[1], door: c[2], shutter: c[3], floors: hash(i, 174) < 0.5 ? 1 : 2 }, 900 + i), x, z);
        tree(p, x + 9, z + 3, 1.2, i, "#5fa040"); } }
    // fumée des cheminées (maisons proches), circulation au loin, papillons dans les jardins
    { const tex = ctex("fsmoke", 128, 128, (q) => { q.clearRect(0, 0, 128, 128); const gr = q.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(250,248,244,0.7)"); gr.addColorStop(1, "rgba(250,248,244,0)"); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); });
      for (const h of this.houses) { if (Math.abs(h.root.position.x) > 70 || Math.abs(h.root.position.z) > 30 || hash(h.root.position.x * 3, 191) < 0.45) continue; h.root.updateMatrixWorld(true); const o = h.chimney.localToWorld(V(0, h.chimney.userData.top as number, 0));
        for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); p.add(s); this.smoke.push({ s, o, k: i / 4 + hash(o.x, 192) }); } }
      for (const [c, z] of [["#e8a030", 2.2], ["#3e8a8a", -2.2], ["#c84a4a", 2.2]] as [string, number][]) { const cc = car(c); p.add(cc); cc.userData.lane = z; this.traffic.push(cc); }
      for (let i = 0; i < 4; i++) { const f = new THREE.Group(); const wm = M(["#f2c230", "#ffffff", "#e8803a", "#9ac8f0"][i], 0.6, { side: THREE.DoubleSide, emissive: "#ffffff", emissiveIntensity: 0.05 }, "fly");
        for (const sd of [-1, 1]) { const wg = new THREE.Group(); wg.add(Object.assign(new THREE.Mesh(new THREE.CircleGeometry(0.05, 8).translate(sd * 0.05, 0, 0), wm), {})); f.add(wg); }
        p.add(f); this.flies.push(f); f.userData.base = [V(-3, 0.9, -8.6), V(4.5, 1.0, -9.8), V(13, 1.1, -7.5), V(-6.5, 0.8, -9.5)][i]; } }
    // ciel vivant : montgolfières au loin + vols d'oiseaux
    for (const [x, y, z, c] of [[-70, 62, -170, ["#e8503a", "#f2c230", "#2f6fc0"]], [150, 85, -240, ["#2fae7a", "#ffffff", "#e85a8a"]], [-210, 75, 120, ["#f2a030", "#a8324a"]]] as [number, number, number, string[]][]) {
      const b = balloon(c); b.position.set(x, y, z); b.scale.setScalar(1.3); b.userData.base = V(x, y, z); p.add(b); this.balloons.push(b); }
    for (let f = 0; f < 3; f++) { const fl = new THREE.Group(); fl.position.set(-40 + f * 70, 38 + f * 9, -60 - f * 40); fl.userData.base = fl.position.clone(); p.add(fl); this.birds.push(fl);
      for (let i = 0; i < 7; i++) { const b = new THREE.Group(); b.position.set((hash(f * 9 + i, 181) - 0.5) * 10, (hash(f * 9 + i, 182) - 0.5) * 3, (hash(f * 9 + i, 183) - 0.5) * 8); fl.add(b);
        for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.25), M("#2a2a30", 0.8, {}, "bird")); w.position.x = sd * 0.42; w.rotation.z = sd * 0.35; b.add(w); } } }
    // arbres d'alignement + lampadaires
    for (let x = -120; x <= 120; x += 24) for (const s of [-1, 1]) { if (Math.abs(x - 72) < 8) continue; this.lamps.push(lamp(p, x + 12, s * 5.9)); }
    // place du village : fontaine + clocher au croisement
    { const g = grp(p, 72, 0, -28), stone = M("#cfc6b6", 0.85, { map: rep(paveTex(), 2, 2) }, "stone");
      bx(g, 7, 13, 7, stone, 0, 6.5, 0); bx(g, 5, 7, 5, stone, 0, 16.5, 0); add(g, new THREE.ConeGeometry(4, 8, 4).rotateY(Math.PI / 4), M("#4a5a6a", 0.6, { metalness: 0.3 }, "spire"), 0, 24, 0);
      const clock = add(g, new THREE.CircleGeometry(1.4, 32), new THREE.MeshStandardMaterial({ map: ctex("fclock", 128, 128, (q) => { q.fillStyle = "#f6f0e2"; q.beginPath(); q.arc(64, 64, 62, 0, 7); q.fill(); q.strokeStyle = "#2a2a2a"; q.lineWidth = 6; q.beginPath(); q.moveTo(64, 64); q.lineTo(64, 22); q.moveTo(64, 64); q.lineTo(94, 72); q.stroke(); for (let h = 0; h < 12; h++) { const a = h / 12 * 6.28; q.fillStyle = "#2a2a2a"; q.fillRect(64 + Math.cos(a) * 52 - 3, 64 + Math.sin(a) * 52 - 3, 6, 6); } }), roughness: 0.5 }), 0, 16.5, 2.52, false); void clock;
      const f = grp(p, 72, 0, 12); add(f, new THREE.CylinderGeometry(3, 3.2, 0.7, 32), stone, 0, 0.35, 0); add(f, new THREE.CylinderGeometry(2.7, 2.7, 0.1, 32), M("#6a9ab0", 0.05, { transmission: 0.2, clearcoat: 1, envMapIntensity: 2 }, "water"), 0, 0.66, 0, false); add(f, new THREE.CylinderGeometry(0.3, 0.5, 2.2, 12), stone, 0, 1.4, 0); add(f, new THREE.CylinderGeometry(1.1, 0.4, 0.4, 20), stone, 0, 2.4, 0); }
    // voisins : trampoline (à droite de la maison) + panier de basket (en face)
    { const t = grp(p, 12, 0, -9); this.tramp = t; const fr = M("#3a3e44", 0.4, { metalness: 0.6 }, "tframe"); add(t, new THREE.TorusGeometry(1.8, 0.06, 8, 40).rotateX(Math.PI / 2), fr, 0, 0.9, 0); add(t, new THREE.CylinderGeometry(1.75, 1.75, 0.03, 40), M("#1d1d22", 0.7), 0, 0.88, 0);
      add(t, new THREE.TorusGeometry(1.86, 0.1, 8, 40).rotateX(Math.PI / 2), M("#4f9a94", 0.5, {}, "tpad"), 0, 0.92, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; add(t, new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), fr, Math.cos(a) * 1.8, 0.45, Math.sin(a) * 1.8); } }
    { const hp = grp(p, this.hoopAt.x, 0, this.hoopAt.z, Math.PI); this.hoop = hp; const m = M("#2c3236", 0.4, { metalness: 0.6 }, "hoopP"); add(hp, new THREE.CylinderGeometry(0.08, 0.1, 3.4, 10), m, 0, 1.7, -0.5); bx(hp, 1.8, 1.1, 0.06, M("#f4f2ec", 0.3, { clearcoat: 1 }, "board"), 0, 3.4, -0.4); bx(hp, 0.6, 0.45, 0.07, M("#c4563c", 0.4, {}, "boardS"), 0, 3.2, -0.36);
      add(hp, new THREE.TorusGeometry(0.3, 0.025, 6, 24).rotateX(Math.PI / 2), M("#d8582a", 0.4, {}, "rim"), 0, 3.05, -0.05); add(hp, new THREE.CylinderGeometry(0.3, 0.2, 0.45, 12, 1, true), M("#ffffff", 0.9, { wireframe: true }, "net"), 0, 2.8, -0.05, false); }
    // voitures garées
    for (const [x, z, c, ry] of [[-22, 2.6, "#7a8a9a", 0], [28, -2.6, "#a5523f", Math.PI], [52, 2.6, "#d9c8a0", 0], [-46, -2.6, "#3e5f86", Math.PI]] as [number, number, string, number][]) { const cc = car(c); cc.position.set(x, 0, z); cc.rotation.y = ry; p.add(cc); }
    // lumière : soleil d'après-midi chaud + ciel
    this.sun = new THREE.DirectionalLight("#ffe2b8", 6.4); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    p.add(this.sun, this.sun.target); this.hemi = new THREE.HemisphereLight("#9cc8ff", "#7a9a50", 0.55); p.add(this.hemi);
    this.focus(V(0, 0, -6), 40);
  }
  /** animation du décor (montgolfières qui dérivent, oiseaux qui battent des ailes, nuages) */
  tick(t: number) { this.balloons.forEach((b, i) => { const o = b.userData.base as THREE.Vector3; b.position.set(o.x + t * (0.6 + i * 0.2), o.y + Math.sin(t * 0.4 + i) * 1.2, o.z); b.rotation.y = t * 0.05; });
    this.birds.forEach((fl, f) => { const o = fl.userData.base as THREE.Vector3; fl.position.set(o.x + t * 4, o.y + Math.sin(t * 0.7 + f) * 1.5, o.z + Math.sin(t * 0.2 + f) * 3);
      fl.children.forEach((b, i) => b.children.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * (0.35 + Math.sin(t * 9 + i * 1.3) * 0.5); })); });
    this.clouds.forEach((c, i) => { const b = (c.userData.base ??= c.position.clone()) as THREE.Vector3; c.position.set(b.x + t * (1.5 + (i % 3)), b.y, b.z); });
    // arbres au vent
    for (const g of TREES) { const s = g.userData.seed as number; g.rotation.z = 0.025 * Math.sin(t * 1.3 + s) + 0.01 * Math.sin(t * 3.1 + s * 2); g.rotation.x = 0.018 * Math.sin(t * 1.1 + s * 1.7); }
    // fumée qui monte et s'efface en boucle douce
    for (const m of this.smoke) { const a = ((t * 0.22 + m.k) % 1); m.s.position.set(m.o.x + a * 1.6 + Math.sin(t + m.k * 6) * 0.15, m.o.y + a * 3.2, m.o.z + a * 0.4); m.s.scale.setScalar(0.6 + a * 1.9); (m.s.material as THREE.SpriteMaterial).opacity = Math.sin(a * Math.PI) * 0.55; }
    // voitures qui passent au loin (jamais devant la maison du héros : |x| > 24)
    this.traffic.forEach((c, i) => { const L = 230, sp = 9 + i * 2, dir = (c.userData.lane as number) > 0 ? 1 : -1, x = ((((t * sp + i * 77) % L) + L) % L) - L / 2; const xx = dir > 0 ? x : -x;
      c.visible = Math.abs(xx) > 60; c.position.set(xx, 0, c.userData.lane as number); c.rotation.y = dir > 0 ? 0 : Math.PI; });
    // papillons
    this.flies.forEach((f, i) => { const b = f.userData.base as THREE.Vector3; f.position.set(b.x + Math.sin(t * 0.9 + i) * 1.2, b.y + Math.sin(t * 2.3 + i * 2) * 0.25, b.z + Math.cos(t * 0.7 + i) * 0.8); f.rotation.y = t * 0.9 + i;
      f.children.forEach((wg, k) => { wg.rotation.y = (k ? 1 : -1) * (0.3 + Math.abs(Math.sin(t * 22 + i)) * 1.1); }); }); }
  /** bascule jour / « nuit américaine » : lune bleutée forte (tout reste lisible), lampadaires et fenêtres allumés, étoiles */
  night(on: boolean) { if (on === this.isNight) return; this.isNight = on;
    (this.sky.material as THREE.MeshBasicMaterial).map = on ? nightSkyTex() : skyTex(); (this.sky.material as THREE.MeshBasicMaterial).needsUpdate = true;
    this.stars.visible = on; this.moon.visible = on; for (const b of this.balloons) b.visible = !on; for (const b of this.birds) b.visible = !on; for (const f of this.flies) f.visible = !on;
    for (const c of this.clouds) { (c.material as THREE.SpriteMaterial).color.set(on ? "#4a5a8a" : "#ffffff"); (c.material as THREE.SpriteMaterial).opacity = on ? 0.5 : 0.85; }
    this.sun.color.set(on ? "#7a9aff" : "#ffd6a0"); this.sun.intensity = on ? 2.2 : 6.8; this.hemi.color.set(on ? "#3a58b0" : "#9cc8ff"); this.hemi.groundColor.set(on ? "#141e34" : "#7a9a50"); this.hemi.intensity = on ? 0.7 : 0.45; // premium : clé plus forte et plus chaude, débouchage plus faible et plus froid
    const lg = M("#fff4d8", 0.3, { emissive: "#ffe6b0", emissiveIntensity: 0.25, transmission: 0.3 }, "lglass") as THREE.MeshPhysicalMaterial; lg.emissiveIntensity = on ? 4 : 0.25;
    const wl = M("#5d7488", 0.04, { metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2, emissive: "#ffc878", emissiveIntensity: 0 }, "wglassL") as THREE.MeshPhysicalMaterial; wl.emissiveIntensity = on ? 1.4 : 0;
    const pl = M("#fff2d0", 0.2, { emissive: "#ffd890", emissiveIntensity: 0.8 }, "porchL") as THREE.MeshPhysicalMaterial; pl.emissiveIntensity = on ? 3 : 0.8;
    for (const l of this.lampLights) l.visible = on; }
  /** allume les lampadaires proches d'un point (lumières ponctuelles réelles, limitées aux plus proches) */
  lampsNear(c: THREE.Vector3, n = 4) { if (!this.lampLights.length) for (let i = 0; i < 6; i++) { const l = new THREE.PointLight("#ffd8a0", 0, 16, 1.6); l.visible = false; this.root.add(l); this.lampLights.push(l); }
    const ls = [...this.lamps].sort((a, b) => a.position.distanceTo(c) - b.position.distanceTo(c)).slice(0, n);
    this.lampLights.forEach((l, i) => { const lp = ls[i]; l.intensity = lp && this.isNight ? 60 : 0; if (lp) l.position.set(lp.position.x, 4.3, lp.position.z); }); }
  /** recentre l'ombre portée du soleil sur une zone (net en gros plan, large en plan d'ensemble) */
  focus(c: THREE.Vector3, r: number, d?: THREE.Vector3) { const s = this.sun, dir = (d ?? V(0.62, 0.5, 0.6)).clone().normalize(); s.target.position.copy(c); s.position.copy(c).addScaledVector(dir, 200);
    const cam = s.shadow.camera; cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r; cam.near = 50; cam.far = 400; cam.updateProjectionMatrix(); s.target.updateMatrixWorld(); }
}

// ---------- mobilier propre aux « Claps » ----------
/** panneau d'interdiction rond (rouge et blanc) : deux mains qui claquent, barrées */
const banTex = () => ctex("cban", 512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.fillStyle = "#d42a2a"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(256, 256, 196, 0, 7); g.fill();
  const hand = (sx: number) => { g.save(); g.translate(256 + sx * 52, 270); g.scale(sx, 1); g.rotate(-0.35); g.fillStyle = "#1e1e22"; g.beginPath(); g.roundRect(-38, -40, 76, 110, 26); g.fill();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-36 + i * 19, -118 + Math.abs(i - 1.5) * 10, 16, 90, 8); g.fill(); } g.beginPath(); g.roundRect(28, -30, 50, 18, 9); g.fill(); g.restore(); };
  hand(-1); hand(1); g.strokeStyle = "#1e1e22"; g.lineWidth = 9; g.lineCap = "round"; for (const [a, b, c, d] of [[226, 120, 214, 92], [256, 112, 256, 82], [286, 120, 298, 92]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  g.strokeStyle = "#d42a2a"; g.lineWidth = 50; g.lineCap = "butt"; g.beginPath(); g.moveTo(256 - 150, 256 - 150); g.lineTo(256 + 150, 256 + 150); g.stroke(); });
export const banSign = (p: THREE.Object3D, x: number, z: number, ry = 0) => { const g = grp(p, x, 0, z, ry), m = M("#9aa0a6", 0.35, { metalness: 0.7 }, "post");
  add(g, new THREE.CylinderGeometry(0.05, 0.05, 2.6, 10), m, 0, 1.3, 0); const face = add(g, new THREE.CircleGeometry(0.42, 40), new THREE.MeshStandardMaterial({ map: banTex(), transparent: true, roughness: 0.4 }), 0, 2.45, 0.05, false);
  add(g, new THREE.CylinderGeometry(0.43, 0.43, 0.04, 40).rotateX(Math.PI / 2), m, 0, 2.45, 0.02); void face; return g; };
/** détecteur de claps fixé au lampadaire : boîtier, grille de micro, voyant éteint + « Zzz » (il dort) */
export const clapDetector = (lampG: THREE.Group, ry = 0) => { const g = grp(lampG, 0, 3.15, 0, ry), body = M("#3a4048", 0.35, { metalness: 0.4, clearcoat: 0.6 }, "detB");
  bx(g, 0.42, 0.55, 0.26, body, 0, 0, 0.2, 0.05); bx(g, 0.12, 0.12, 0.2, body, 0, 0, 0.05);
  add(g, new THREE.CircleGeometry(0.13, 24), M("#1a1c20", 0.6, { map: ctex("cgrille", 64, 64, (q) => { q.fillStyle = "#2a2e34"; q.fillRect(0, 0, 64, 64); q.fillStyle = "#0e0f12"; for (let y = 6; y < 64; y += 8) for (let x = 6; x < 64; x += 8) { q.beginPath(); q.arc(x, y, 2.2, 0, 7); q.fill(); } }) }, "detG"), 0, 0.06, 0.335, false);
  const led = add(g, new THREE.SphereGeometry(0.035, 10, 8), M("#5a1a1a", 0.3, { emissive: "#ff2a2a", emissiveIntensity: 0 }, "detLed"), 0.13, -0.19, 0.335, false);
  const zzz = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex("czzz", 256, 256, (q) => { q.clearRect(0, 0, 256, 256); q.font = "bold 70px Arial Black, Arial"; q.fillStyle = "#ffffff"; q.strokeStyle = "#1a2a4a"; q.lineWidth = 10; q.lineJoin = "round";
    for (const [t, x, y, sz] of [["Z", 40, 210, 70], ["Z", 110, 140, 56], ["z", 170, 80, 44]] as [string, number, number, number][]) { q.font = `bold ${sz}px Arial Black, Arial`; q.strokeText(t, x, y); q.fillText(t, x, y); } }), transparent: true, depthWrite: false, fog: false }));
  zzz.position.set(0.45, 0.45, 0.3); zzz.scale.setScalar(0.7); g.add(zzz); g.userData = { led, zzz }; return g; };
/** banc + borne à incendie : petits détails de trottoir */
export const bench = (p: THREE.Object3D, x: number, z: number, ry = 0) => { const g = grp(p, x, 0.2, z, ry), w = M("#8a5a3a", 0.6, {}, "bench"), f = M("#2c3236", 0.4, { metalness: 0.6 }, "benchF");
  for (let i = 0; i < 3; i++) bx(g, 1.8, 0.06, 0.14, w, 0, 0.48, -0.16 + i * 0.16); for (let i = 0; i < 2; i++) bx(g, 1.8, 0.14, 0.05, w, 0, 0.72 + i * 0.18, -0.26); for (const s of [-0.8, 0.8]) bx(g, 0.06, 0.95, 0.5, f, s, 0.45, -0.05); return g; };
export const hydrant = (p: THREE.Object3D, x: number, z: number) => { const g = grp(p, x, 0.2, z), m = M("#c8302a", 0.35, { clearcoat: 0.8 }, "hyd");
  add(g, new THREE.CylinderGeometry(0.16, 0.18, 0.6, 14), m, 0, 0.3, 0); add(g, new THREE.SphereGeometry(0.17, 14, 10, 0, 6.3, 0, 1.6), m, 0, 0.6, 0); add(g, new THREE.CylinderGeometry(0.07, 0.07, 0.42, 10).rotateZ(Math.PI / 2), m, 0, 0.42, 0); return g; };
