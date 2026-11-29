// « Les Claps » : intérieurs détaillés — chambre du garçon (nuit), entrée + escalier + palier avec la porte des parents, cuisine.
// Échelle : 1 unité = 1 m (acteurs à l'échelle 0.36). Chaque pièce est un groupe posé loin du village pour ne pas le traverser.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, hash } from "./tex";
import { M, V } from "./town";

const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
const bx = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = 0) => add(p, r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 20) => add(p, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z);
const grp = (p: THREE.Object3D, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const pane = (p: THREE.Object3D, w: number, h: number, tex: THREE.Texture, x: number, y: number, z: number, ry = 0) => { const m = add(p, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }), x, y, z, false); m.rotation.y = ry; return m; };

// ---------- textures ----------
const wallpaper = (key: string, base: string, motif: string) => ctex(key, 256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(${hash(i, 1) < 0.5 ? "0,0,0" : "255,255,255"},0.03)`; g.fillRect(hash(i, 2) * 256, hash(i, 3) * 256, 3, 3); }
  g.fillStyle = motif; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = c * 64 + 32 + (r % 2) * 32, y = r * 64 + 32; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 3.5 : 8; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } }, true);
const stripes = (key: string, a: string, b: string) => ctex(key, 256, 256, (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? a : b; g.fillRect(x, 0, 32, 256); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${hash(i, 9) * 0.04})`; g.fillRect(hash(i, 10) * 256, hash(i, 11) * 256, 2, 2); } }, true);
const wood = (key: string, c: string) => ctex(key, 256, 256, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, y, 256, 2); const off = hash(y, 21) * 256; g.fillRect(off, y, 2, 32); }
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${hash(i, 22) < 0.5 ? "60,30,10" : "255,230,190"},0.12)`; g.lineWidth = 1; const y = hash(i, 23) * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 3, 160, y - 3, 256, y + 1); g.stroke(); } }, true);
const tiles = (key: string, a: string, b: string) => ctex(key, 256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 32, y * 32, 32, 32); }
  g.strokeStyle = "rgba(0,0,0,0.15)"; g.lineWidth = 2; for (let k = 0; k <= 256; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); } }, true);
const rugTex = (key: string, a: string, b: string, c: string) => ctex(key, 256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineWidth = 14; g.strokeRect(20, 20, 216, 216); g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(42, 42, 172, 172);
  g.fillStyle = b; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(128, 128, 20 + i * 18, 0, 7); g.lineWidth = 4; g.strokeStyle = i % 2 ? b : c; g.stroke(); } });
const nightWin = () => ctex("cnightwin", 256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#0e1a48"); gr.addColorStop(0.7, "#2a4a8a"); gr.addColorStop(1, "#1a2a3a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + hash(i, 31) * 0.6})`; g.fillRect(hash(i, 32) * 256, hash(i, 33) * 160, 2, 2); }
  g.fillStyle = "#f4f6ff"; g.beginPath(); g.arc(180, 60, 22, 0, 7); g.fill(); g.fillStyle = "#16245a"; g.beginPath(); g.arc(190, 54, 19, 0, 7); g.fill();
  g.fillStyle = "#101a2a"; for (let i = 0; i < 7; i++) { const x = i * 40 + hash(i, 34) * 10; g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 6, 190 - hash(i, 35) * 30); g.lineTo(x + 30, 200 - hash(i, 36) * 20); g.lineTo(x + 36, 256); g.fill(); }
  g.fillStyle = "#ffc878"; for (const [x, y] of [[30, 222], [120, 214], [210, 226]]) g.fillRect(x, y, 6, 6); });
const posterTex = (key: string, top: string, bot: string, draw: (g: CanvasRenderingContext2D) => void, title: string) => ctex(key, 256, 360, (g) => { const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 256, 360);
  draw(g); g.fillStyle = "#fff"; g.font = "bold 40px Arial Black, Arial"; g.textAlign = "center"; g.fillText(title, 128, 320); g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 344); });
const frameTex = (key: string, k: number) => ctex(key, 128, 160, (g) => { const sky = ["#9ac8f0", "#f2c890", "#b8e0c0"][k % 3]; g.fillStyle = sky; g.fillRect(0, 0, 128, 160); g.fillStyle = ["#4f8f3c", "#c8743a", "#2a6a8a"][k % 3]; g.beginPath(); g.moveTo(0, 160); g.lineTo(0, 110); g.quadraticCurveTo(64, 70 + k * 10, 128, 105); g.lineTo(128, 160); g.fill();
  if (k % 3 === 1) { g.fillStyle = "#f0c4a2"; for (const x of [44, 84]) { g.beginPath(); g.arc(x, 70, 14, 0, 7); g.fill(); } g.fillStyle = "#a8441c"; g.fillRect(70, 52, 28, 10); } });
/** pancarte en bois en forme de cœur « PAPA ❤ MAMAN » */
const heartTex = () => ctex("cheartsign", 512, 400, (g) => { g.clearRect(0, 0, 512, 400); g.fillStyle = "#c8946a"; g.beginPath(); g.moveTo(256, 380); g.bezierCurveTo(20, 230, 10, 40, 140, 30); g.bezierCurveTo(210, 25, 250, 80, 256, 110); g.bezierCurveTo(262, 80, 302, 25, 372, 30); g.bezierCurveTo(502, 40, 492, 230, 256, 380); g.fill();
  g.strokeStyle = "#8a5a3a"; g.lineWidth = 10; g.stroke(); for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(90,50,20,0.15)"; g.lineWidth = 2; const y = 40 + i * 8; g.beginPath(); g.moveTo(40, y); g.lineTo(470, y + 4); g.stroke(); }
  g.globalCompositeOperation = "source-atop"; g.globalCompositeOperation = "source-over"; g.fillStyle = "#4a2a1a"; g.font = "bold 70px Arial Black, Arial"; g.textAlign = "center"; g.fillText("PAPA", 256, 170);
  g.fillStyle = "#d83a4a"; g.beginPath(); g.moveTo(256, 250); g.bezierCurveTo(220, 225, 222, 190, 244, 192); g.bezierCurveTo(252, 193, 256, 200, 256, 205); g.bezierCurveTo(256, 200, 260, 193, 268, 192); g.bezierCurveTo(290, 190, 292, 225, 256, 250); g.fill();
  g.fillStyle = "#4a2a1a"; g.font = "bold 62px Arial Black, Arial"; g.fillText("MAMAN", 256, 310); });
const clockTex = () => ctex("cclock", 256, 128, (g) => { g.fillStyle = "#14161a"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#ff3a2a"; g.font = "bold 84px 'Courier New', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("23:58", 128, 68); });
const bookTex = (key: string, c: string, t: string) => ctex(key, 128, 160, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 160); g.fillStyle = "rgba(255,255,255,0.85)"; g.font = "bold 22px Arial Black, Arial"; g.textAlign = "center"; g.fillText(t, 64, 60); g.fillStyle = "#f2c230"; g.beginPath(); g.arc(64, 108, 22, 0, 7); g.fill(); });

const books = (p: THREE.Object3D, x0: number, y: number, z: number, n: number, seed: number, maxW = 1) => { let x = x0;
  for (let i = 0; i < n && x - x0 < maxW; i++) { const w = 0.035 + hash(seed + i, 41) * 0.03, h = 0.2 + hash(seed + i, 42) * 0.08; bx(p, w, h, 0.17, M(["#c8453a", "#2f6fc0", "#f2c230", "#3a7a4a", "#e8e0d0", "#6a3a7a", "#e8803a"][(seed + i) % 7], 0.7, {}, "bk"), x + w / 2, y + h / 2, z, 0.008); x += w + 0.004; } };

/** chambre du garçon (vue de nuit) ; lit le long du mur gauche, tête vers le fond (-z) */
export class Bedroom {
  root = new THREE.Group(); bed: THREE.Vector3; pillow: THREE.Vector3; stand: THREE.Vector3; torch: THREE.Group; lampLight: THREE.PointLight; moon: THREE.DirectionalLight; lampM: THREE.MeshStandardMaterial; win: THREE.Vector3; blanket: THREE.Mesh;
  W = 4.6; D = 4.4; H = 2.7;
  constructor(p: THREE.Object3D, pos: THREE.Vector3) {
    const r = this.root, { W, D, H } = this; r.position.copy(pos); p.add(r);
    const wm = M("#ffffff", 0.9, { map: wallpaper("cwp_room", "#5f8ab8", "rgba(250,230,150,0.35)") }, "cwroom");
    add(r, new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), M("#ffffff", 0.55, { map: wood("cwood1", "#b07a4a") }, "cfloor1"), 0, 0.005, 0, false);
    bx(r, W, 0.1, D, M("#f4f0e8", 0.9, {}, "cceil"), 0, H + 0.05, 0);
    bx(r, W, H, 0.12, wm, 0, H / 2, -D / 2); bx(r, 0.12, H, D, wm, -W / 2, H / 2, 0);
    // mur droit avec fenêtre (1.2 x 1.3)
    const ow = 1.2, oh = 1.3, oy = 1.5, wz = -0.2; bx(r, 0.12, H, (D / 2 + wz) - ow / 2, wm, W / 2, H / 2, (-D / 2 + wz - ow / 2) / 2); bx(r, 0.12, H, D / 2 - wz - ow / 2, wm, W / 2, H / 2, (D / 2 + wz + ow / 2) / 2);
    bx(r, 0.12, oy - oh / 2, ow, wm, W / 2, (oy - oh / 2) / 2, wz); bx(r, 0.12, H - oy - oh / 2, ow, wm, W / 2, H - (H - oy - oh / 2) / 2, wz);
    const trim = M("#fbf8f2", 0.5, {}, "ctrim"); for (const y of [oy - oh / 2, oy + oh / 2]) bx(r, 0.2, 0.07, ow + 0.14, trim, W / 2 - 0.02, y, wz); for (const s of [-1, 1]) bx(r, 0.2, oh, 0.07, trim, W / 2 - 0.02, oy, wz + s * ow / 2);
    bx(r, 0.28, 0.06, ow + 0.3, trim, W / 2 - 0.12, oy - oh / 2 - 0.02, wz); bx(r, 0.05, oh, 0.05, trim, W / 2 + 0.02, oy, wz); bx(r, 0.05, 0.05, ow, trim, W / 2 + 0.02, oy, wz);
    pane(r, 3, 2.4, nightWin(), W / 2 + 1.0, oy, wz, -Math.PI / 2); this.win = V(W / 2, oy, wz).add(pos);
    const cm = M("#f2c230", 0.9, { sheen: 1, sheenColor: new THREE.Color("#fff6d0"), side: THREE.DoubleSide }, "ccurt"); for (const s of [-1, 1]) { const c = add(r, new THREE.PlaneGeometry(0.45, 1.8), cm, W / 2 - 0.12, oy - 0.05, wz + s * (ow / 2 + 0.15), false); c.rotation.y = -Math.PI / 2; }
    bx(r, 0.06, 0.06, ow + 1.2, M("#8a5a3a", 0.5, {}, "crod"), W / 2 - 0.12, oy + oh / 2 + 0.22, wz);
    bx(r, W, 0.12, 0.03, M("#e8e0d0", 0.7, {}, "cplinthe"), 0, 0.06, -D / 2 + 0.07); bx(r, 0.03, 0.12, D, M("#e8e0d0", 0.7, {}, "cplinthe"), -W / 2 + 0.07, 0.06, 0);
    // lit (tête au fond), couette orange à petites étoiles, oreiller, tête de lit
    const bed = grp(r, -W / 2 + 0.75, 0, -D / 2 + 1.15), bw = M("#ffffff", 0.6, { map: wood("cwood2", "#8a5a32") }, "cbedw"); this.bed = V(-W / 2 + 0.75, 0, -D / 2 + 1.15).add(pos);
    bx(bed, 1.15, 0.32, 2.1, bw, 0, 0.22, 0, 0.03); bx(bed, 1.08, 0.2, 2.0, M("#f6f4ee", 0.9, {}, "cmat"), 0, 0.48, 0, 0.06);
    bx(bed, 1.2, 1.05, 0.08, bw, 0, 0.6, -1.06, 0.03); bx(bed, 1.2, 0.55, 0.08, bw, 0, 0.36, 1.06, 0.03);
    bx(bed, 0.72, 0.14, 0.36, M("#ffffff", 0.9, { sheen: 1, sheenColor: new THREE.Color("#ffffff") }, "cpill"), 0, 0.66, -0.78, 0.07); this.pillow = V(0, 0.66, -0.78).add(this.bed);
    this.blanket = bx(bed, 1.16, 0.12, 1.3, M("#ffffff", 0.85, { sheen: 1, sheenColor: new THREE.Color("#ffb8a8"), map: ctex("cquiltR", 128, 128, (g) => { g.fillStyle = "#c42c30"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#f4c8b0"; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((i % 4) * 32 + 16 + (Math.floor(i / 4) % 2) * 8, Math.floor(i / 4) * 32 + 16, 4, 0, 7); g.fill(); } g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 2; for (let k = 0; k < 128; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.moveTo(0, k); g.lineTo(128, k); g.stroke(); } }, true) }, "cquiltM"), 0, 0.66, 0.32, 0.05);
    bx(bed, 1.18, 0.1, 0.22, M("#f6f4ee", 0.85, {}, "csheet"), 0, 0.64, -0.36, 0.04);
    // chaussons + voiture jouet + tapis
    for (const s of [-1, 1]) bx(r, 0.11, 0.07, 0.24, M("#3e8ad8", 0.8, {}, "cslip"), -W / 2 + 1.5 + s * 0.08, 0.04, -D / 2 + 0.9 + s * 0.04, 0.03);
    add(r, new THREE.PlaneGeometry(1.8, 1.3).rotateX(-Math.PI / 2), M("#ffffff", 0.95, { map: rugTex("crug1", "#2f6a8a", "#f2c230", "#e8e0d0") }, "crug1"), 0.3, 0.012, 0.3, false);
    { const car = grp(r, 0.6, 0, 0.6, 0.6); bx(car, 0.22, 0.07, 0.11, M("#d8342c", 0.3, { clearcoat: 1 }, "ccar"), 0, 0.06, 0, 0.02); bx(car, 0.11, 0.06, 0.1, M("#d8342c", 0.3, { clearcoat: 1 }, "ccar"), -0.02, 0.12, 0, 0.02); for (const [x, z] of [[-0.07, 0.06], [0.07, 0.06], [-0.07, -0.06], [0.07, -0.06]]) cyl(car, 0.025, 0.025, 0.02, M("#1a1a1a", 0.8, {}, "ctire"), x, 0.025, z, 10).rotation.x = Math.PI / 2; }
    // table de chevet (à droite du lit) : lampe, réveil, livres, lampe torche, verre d'eau
    const ns = grp(r, -W / 2 + 1.65, 0, -D / 2 + 0.35); this.stand = V(-W / 2 + 1.65, 0.56, -D / 2 + 0.35).add(pos); const nw = M("#ffffff", 0.6, { map: wood("cwood3", "#e8d4b0") }, "cnsw");
    bx(ns, 0.5, 0.54, 0.4, nw, 0, 0.27, 0, 0.03); bx(ns, 0.42, 0.18, 0.02, M("#d8c4a0", 0.6, {}, "cdrw"), 0, 0.38, 0.205, 0.01); cyl(ns, 0.02, 0.02, 0.03, M("#c8a24a", 0.3, { metalness: 0.8 }, "cknob"), 0, 0.38, 0.22, 10).rotation.x = Math.PI / 2;
    cyl(ns, 0.07, 0.09, 0.04, M("#2a3a5e", 0.4, {}, "clampB"), -0.13, 0.56, -0.05); cyl(ns, 0.012, 0.012, 0.26, M("#c8a24a", 0.3, { metalness: 0.8 }, "cknob"), -0.13, 0.69, -0.05, 8);
    this.lampM = new THREE.MeshStandardMaterial({ color: "#fff2d6", emissive: "#ffcf80", emissiveIntensity: 0, side: THREE.DoubleSide, roughness: 0.8 }); add(ns, new THREE.CylinderGeometry(0.09, 0.15, 0.17, 20, 1, true), this.lampM, -0.13, 0.86, -0.05, false);
    const clock = grp(ns, 0.08, 0.56, 0.02, -0.3); bx(clock, 0.16, 0.09, 0.07, M("#d8342c", 0.35, { clearcoat: 0.8 }, "cclk"), 0, 0.045, 0, 0.015); add(clock, new THREE.PlaneGeometry(0.13, 0.06), new THREE.MeshStandardMaterial({ map: clockTex(), emissive: "#ffffff", emissiveMap: clockTex(), emissiveIntensity: 0.9 }), 0, 0.048, 0.036, false);
    const bk = grp(ns, 0.12, 0.56, -0.12, 0.25); bx(bk, 0.17, 0.035, 0.23, M("#ffffff", 0.6, { map: bookTex("cbk1", "#2f6fc0", "ÉTOILES") }, "cbk1"), 0, 0.018, 0, 0.005); bx(bk, 0.16, 0.03, 0.22, M("#3a7a4a", 0.6, {}, "cbk2"), 0.01, 0.05, 0, 0.005);
    add(ns, new THREE.CylinderGeometry(0.03, 0.028, 0.09, 14), M("#cfe4f0", 0.05, { transmission: 0.9, thickness: 0.02, transparent: true, opacity: 0.6 }, "cglass"), -0.02, 0.605, 0.12, false);
    this.torch = grp(ns, 0.14, 0.585, 0.1, 0.9); { const tb = M("#2a2c30", 0.35, { metalness: 0.6 }, "ctorch"); cyl(this.torch, 0.022, 0.022, 0.15, tb, 0, 0, 0, 12).rotation.z = Math.PI / 2; cyl(this.torch, 0.034, 0.024, 0.045, tb, 0.095, 0, 0, 14).rotation.z = Math.PI / 2; cyl(this.torch, 0.023, 0.023, 0.03, M("#f2c230", 0.4, {}, "ctorchY"), -0.02, 0, 0, 12).rotation.z = Math.PI / 2; }
    // bureau + chaise + lampe de bureau + cahiers, étagère de livres et jouets, armoire, posters
    const desk = grp(r, W / 2 - 0.55, 0, D / 2 - 1.0, -Math.PI / 2), dw = M("#ffffff", 0.6, { map: wood("cwood3", "#e8d4b0") }, "cnsw");
    bx(desk, 1.2, 0.05, 0.6, dw, 0, 0.74, 0, 0.01); for (const [x, z] of [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]]) bx(desk, 0.05, 0.72, 0.05, dw, x, 0.36, z);
    bx(desk, 0.3, 0.02, 0.22, M("#f6f4ee", 0.8, {}, "cpaper"), -0.2, 0.775, 0.05, 0.005); bx(desk, 0.24, 0.025, 0.18, M("#e8503a", 0.6, {}, "cnote"), 0.25, 0.778, 0.0, 0.005); cyl(desk, 0.035, 0.035, 0.1, M("#2f6fc0", 0.5, {}, "cpot"), 0.45, 0.82, -0.15, 12);
    for (let i = 0; i < 5; i++) cyl(desk, 0.006, 0.006, 0.14, M(["#f2c230", "#d8342c", "#3a7a4a", "#2f6fc0", "#e8803a"][i], 0.5, {}, "cpen"), 0.45 + (i - 2) * 0.01, 0.88, -0.15 + (i % 2) * 0.01, 6);
    { const ch = grp(desk, 0, 0, 0.55); const cmat = M("#3e8ad8", 0.5, {}, "cchair"); bx(ch, 0.42, 0.05, 0.4, cmat, 0, 0.45, 0, 0.02); bx(ch, 0.42, 0.42, 0.05, cmat, 0, 0.68, 0.2, 0.02); for (const [x, z] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) bx(ch, 0.04, 0.44, 0.04, cmat, x, 0.22, z); }
    const shelf = grp(r, 0.45, 0, -D / 2 + 0.16); for (const y of [1.25, 1.65, 2.05]) { bx(shelf, 1.1, 0.03, 0.24, dw, 0, y, 0); books(shelf, -0.5, y + 0.015, 0, 14, Math.round(y * 10), 0.6); }
    { const robot = grp(shelf, 0.35, 1.265, 0); const rm = M("#c8ccd4", 0.3, { metalness: 0.6 }, "crobot"); bx(robot, 0.1, 0.12, 0.08, rm, 0, 0.06, 0, 0.01); bx(robot, 0.08, 0.07, 0.07, rm, 0, 0.16, 0, 0.01); for (const x of [-0.02, 0.02]) add(robot, new THREE.SphereGeometry(0.01, 6, 6), M("#38d8ff", 0.2, { emissive: "#38d8ff", emissiveIntensity: 1.5 }, "ceye"), x, 0.165, 0.036, false); }
    add(shelf, new THREE.SphereGeometry(0.07, 16, 12), M("#3e8ad8", 0.4, { map: ctex("cglobe", 128, 64, (g) => { g.fillStyle = "#3e8ad8"; g.fillRect(0, 0, 128, 64); g.fillStyle = "#5fae5a"; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(hash(i, 51) * 128, 12 + hash(i, 52) * 40, 8 + hash(i, 53) * 10, 5 + hash(i, 54) * 8, 0, 0, 7); g.fill(); } }) }, "cglobeM"), 0.3, 1.75, 0);
    const ward = grp(r, -W / 2 + 0.32, 0, D / 2 - 0.9, Math.PI / 2); bx(ward, 1.1, 2.0, 0.55, M("#ffffff", 0.6, { map: wood("cwood4", "#f0e6d4") }, "cward"), 0, 1.0, 0, 0.02); bx(ward, 0.01, 1.9, 0.01, M("#8a7a6a", 0.6, {}, "cwardL"), 0, 1.0, 0.28);
    for (const x of [-0.06, 0.06]) cyl(ward, 0.015, 0.015, 0.03, M("#c8a24a", 0.3, { metalness: 0.8 }, "cknob"), x, 1.05, 0.29, 8).rotation.x = Math.PI / 2;
    pane(r, 0.6, 0.85, posterTex("cpost1", "#1a2a5a", "#e8603a", (g) => { g.fillStyle = "#f2c230"; g.beginPath(); g.arc(128, 150, 55, 0, 7); g.fill(); g.fillStyle = "#e8e8f0"; g.beginPath(); g.moveTo(128, 40); g.lineTo(150, 120); g.lineTo(106, 120); g.fill(); }, "FUSÉE"), -0.65, 1.75, -D / 2 + 0.065);
    pane(r, 0.55, 0.75, posterTex("cpost2", "#2f8a5a", "#c8e070", (g) => { g.fillStyle = "#4a6a3a"; g.beginPath(); g.ellipse(128, 190, 80, 40, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(190, 180); g.quadraticCurveTo(230, 90, 200, 60); g.lineTo(185, 70); g.quadraticCurveTo(200, 120, 170, 175); g.fill(); }, "DINO"), -W / 2 + 0.065, 1.7, -0.2, Math.PI / 2);
    // guirlande lumineuse au-dessus du lit (petites boules chaudes)
    for (let i = 0; i < 14; i++) { const t = i / 13, x = -W / 2 + 0.08, z = -D / 2 + 0.3 + t * 1.8, y = 2.25 - Math.sin(t * Math.PI) * 0.18; add(r, new THREE.SphereGeometry(0.022, 8, 6), M(["#ffd27a", "#ff9a6a", "#9ad8ff"][i % 3], 0.3, { emissive: ["#ffd27a", "#ff9a6a", "#9ad8ff"][i % 3], emissiveIntensity: 1.6 }, "cbulb"), x, y, z, false); }
    // plafonnier (éteint), interrupteur, prise
    cyl(r, 0.22, 0.28, 0.1, M("#f6f2ea", 0.6, {}, "cceilL"), 0, H - 0.05, 0.2, 24); bx(r, 0.08, 0.12, 0.015, M("#f6f4ee", 0.5, {}, "cswitch"), W / 2 - 0.07, 1.1, 1.4); bx(r, 0.07, 0.07, 0.015, M("#f6f4ee", 0.5, {}, "cswitch"), -1.2, 0.3, -D / 2 + 0.065);
    // lumières : lune froide par la fenêtre + lampe de chevet (allumée sur commande) + débouché doux
    this.moon = new THREE.DirectionalLight("#8aa8ff", 2.2); this.moon.position.set(W / 2 + 4, oy + 3, wz + 1); this.moon.target.position.set(-1, 0.4, -0.6); this.moon.castShadow = true; this.moon.shadow.mapSize.set(2048, 2048);
    const sc = this.moon.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 0.5; sc.far = 14; r.add(this.moon, this.moon.target);
    this.lampLight = new THREE.PointLight("#ffc880", 0, 5, 1.5); this.lampLight.position.set(-W / 2 + 1.52, 0.9, -D / 2 + 0.32); r.add(this.lampLight);
    const fill = new THREE.PointLight("#6a86c8", 1.6, 7, 1.2); fill.position.set(0.5, 2.2, 1.2); r.add(fill);
  }
  /** lampe de chevet : 0 éteinte → 1 allumée */
  setLamp(k: number) { this.lampLight.intensity = 3.2 * k; this.lampM.emissiveIntensity = 1.6 * k; }
}

/** entrée + escalier droit + palier avec la porte des parents (pancarte cœur, lumière qui filtre sous la porte) */
export class Stairwell {
  root = new THREE.Group(); bottom: THREE.Vector3; top: THREE.Vector3; door: THREE.Group; doorPos: THREE.Vector3; leak: THREE.MeshStandardMaterial; frontDoor: THREE.Group; landY = 2.8; stepAt: (t: number) => THREE.Vector3;
  constructor(p: THREE.Object3D, pos: THREE.Vector3) {
    const r = this.root; r.position.copy(pos); p.add(r);
    const L = 9, Wd = 3.2, H = 5.8, wm = M("#ffffff", 0.9, { map: stripes("cwp_hall", "#d8c8a0", "#e2d4b0") }, "cwhall"), wmU = M("#ffffff", 0.9, { map: wallpaper("cwp_up", "#7a9a8a", "rgba(255,240,200,0.25)") }, "cwup");
    const wd = M("#ffffff", 0.55, { map: wood("cwood5", "#9a6a40") }, "cfloor2"), trim = M("#fbf8f2", 0.5, {}, "ctrim");
    add(r, new THREE.PlaneGeometry(L, Wd).rotateX(-Math.PI / 2), wd, 0, 0.005, 0, false);
    // murs : fond (z-) sur deux niveaux, bout gauche, bout droit (porte d'entrée), plafond
    bx(r, L, 2.8, 0.12, wm, 0, 1.4, -Wd / 2); bx(r, L, H - 2.8, 0.12, wmU, 0, 2.8 + (H - 2.8) / 2, -Wd / 2); /* mur gauche percé à la porte des parents (z -0.35 → 0.55, y 2.8 → 4.88) : plan final vu de la chambre */ bx(r, 0.12, 2.8, Wd, wmU, -L / 2, 1.4, 0); bx(r, 0.12, H - 2.8, -0.35 + Wd / 2, wmU, -L / 2, 2.8 + (H - 2.8) / 2, (-Wd / 2 - 0.35) / 2); bx(r, 0.12, H - 2.8, Wd / 2 - 0.55, wmU, -L / 2, 2.8 + (H - 2.8) / 2, (Wd / 2 + 0.55) / 2); bx(r, 0.12, H - 4.88, 0.9, wmU, -L / 2, 4.88 + (H - 4.88) / 2, 0.1); bx(r, 0.12, H, Wd, wm, L / 2, H / 2, 0);
    bx(r, L, 0.1, Wd, M("#f4f0e8", 0.9, {}, "cceil"), 0, H + 0.05, 0);
    bx(r, L, 0.12, 0.03, M("#e8e0d0", 0.7, {}, "cplinthe"), 0, 0.06, -Wd / 2 + 0.07); bx(r, L, 0.06, 0.03, trim, 0, 1.0, -Wd / 2 + 0.07);
    // escalier : monte de x=+2.6 (bas) vers x=-1.6 (haut), le long du mur du fond, largeur 1.1
    const N = 14, run = 0.3, rise = 2.8 / N, sx0 = 2.6, sz = -Wd / 2 + 0.62, sm = M("#ffffff", 0.55, { map: wood("cwood6", "#7a4a2a") }, "cstep"), riser = M("#f4efe4", 0.7, {}, "criser"), runner = M("#a8323a", 0.95, { sheen: 1, sheenColor: new THREE.Color("#ffb0a0") }, "crunner");
    for (let i = 0; i < N; i++) { const x = sx0 - i * run, y = (i + 1) * rise; bx(r, run + 0.02, 0.05, 1.12, sm, x - run / 2, y - 0.025, sz); bx(r, 0.03, rise, 1.1, riser, x, y - rise / 2, sz); bx(r, run, 0.012, 0.6, runner, x - run / 2, y + 0.006, sz); bx(r, 0.012, rise, 0.6, runner, x + 0.003, y - rise / 2, sz);
      cyl(r, 0.018, 0.018, 0.9, M("#f8f4ec", 0.5, {}, "cbal"), x - run / 2, y + 0.45, sz + 0.55, 8); }
    // limon côté pièce + rampe inclinée
    const ln = Math.hypot(N * run, 2.8), ang = Math.atan2(2.8, N * run); { const s = bx(r, ln, 0.28, 0.06, trim, sx0 - (N * run) / 2, 1.4 - 0.1, sz + 0.58); s.rotation.z = -ang; const rail = bx(r, ln + 0.2, 0.06, 0.08, M("#6a3a1e", 0.4, { clearcoat: 0.6 }, "crail"), sx0 - (N * run) / 2, 1.4 + 0.92, sz + 0.55); rail.rotation.z = -ang; }
    cyl(r, 0.06, 0.06, 1.2, M("#6a3a1e", 0.4, { clearcoat: 0.6 }, "crail"), sx0 + 0.05, 0.6, sz + 0.55, 12); add(r, new THREE.SphereGeometry(0.08, 12, 10), M("#6a3a1e", 0.4, { clearcoat: 0.6 }, "crail"), sx0 + 0.05, 1.24, sz + 0.55);
    this.stepAt = (t: number) => V(sx0 - run * 0.5 - t * (N - 1) * run, (1 + t * (N - 1)) * rise, sz).add(pos);
    this.bottom = V(sx0 + 0.9, 0, sz + 0.2).add(pos);
    // palier haut (x de -4.5 à -1.6), garde-corps, couloir
    const lx0 = -L / 2, lx1 = sx0 - N * run; bx(r, lx1 - lx0, 0.2, Wd, wd, (lx0 + lx1) / 2, 2.8 - 0.1, 0); add(r, new THREE.PlaneGeometry(lx1 - lx0 - 0.3, 0.75).rotateX(-Math.PI / 2), M("#ffffff", 0.95, { map: rugTex("crug2", "#a8323a", "#f2c890", "#5a2a2a") }, "crug2"), (lx0 + lx1) / 2 - 0.1, 2.805, 0.2, false);
    for (let x = lx0 + 0.3; x < lx1; x += 0.22) cyl(r, 0.018, 0.018, 0.9, M("#f8f4ec", 0.5, {}, "cbal"), x, 2.8 + 0.45, Wd / 2 - 0.08, 8); bx(r, lx1 - lx0, 0.06, 0.08, M("#6a3a1e", 0.4, { clearcoat: 0.6 }, "crail"), (lx0 + lx1) / 2, 2.8 + 0.92, Wd / 2 - 0.08);
    this.top = V(lx1 - 0.4, 2.8, sz + 0.1).add(pos);
    // porte des parents au bout du palier (mur gauche, x = -L/2), légèrement en retrait
    const dg = grp(r, -L / 2 + 0.07, 2.8, 0.1, Math.PI / 2); this.doorPos = V(-L / 2 + 0.07, 2.8, 0.1).add(pos);
    const dm = M("#ffffff", 0.45, { map: wood("cwood7", "#f2ece0"), clearcoat: 0.4 }, "cpdoor");
    bx(dg, 1.12, 0.1, 0.08, trim, 0, 2.15, 0.02); for (const s of [-1, 1]) bx(dg, 0.1, 2.15, 0.08, trim, s * 0.51, 1.07, 0.02);
    this.door = grp(dg, -0.45, 0, 0.03); bx(this.door, 0.9, 2.08, 0.05, dm, 0.45, 1.04, 0); for (const y of [0.55, 1.5]) bx(this.door, 0.66, 0.7, 0.02, M("#e8e0d0", 0.5, {}, "cpdoorP"), 0.45, y, 0.03, 0.01);
    { const hd = grp(this.door, 0.82, 1.0, 0.05); const brass = M("#d8b04a", 0.2, { metalness: 0.9 }, "cbrass"); bx(hd, 0.05, 0.16, 0.012, brass, 0, 0, 0, 0.01); bx(hd, 0.13, 0.025, 0.025, brass, -0.05, 0.03, 0.03, 0.01); this.door.userData.handle = hd; }
    pane(this.door, 0.5, 0.39, heartTex(), 0.45, 1.62, 0.055).material = new THREE.MeshStandardMaterial({ map: heartTex(), transparent: true, roughness: 0.7 });
    this.leak = new THREE.MeshStandardMaterial({ color: "#000", emissive: "#fff2c8", emissiveIntensity: 2.5 }); add(dg, new THREE.PlaneGeometry(0.88, 0.025), this.leak, 0, 0.012, 0.02, false);
    const leakL = new THREE.PointLight("#ffe8b0", 1.2, 2.2, 1.6); leakL.position.set(-L / 2 + 0.4, 2.85, 0.1); r.add(leakL); this.root.userData.leakL = leakL;
    // décor du couloir : cadres, applique, console + plante, dessin d'enfant, porte d'entrée en bas
    for (let i = 0; i < 4; i++) { const f = grp(r, -3.9 + i * 0.62, 3.95 + (i % 2) * 0.18, -Wd / 2 + 0.07); bx(f, 0.42, 0.52, 0.03, M("#3a2a1e", 0.5, {}, "cframe"), 0, 0, 0); pane(f, 0.34, 0.44, frameTex(`cfr${i}`, i), 0, 0, 0.018); }
    for (let i = 0; i < 3; i++) { const f = grp(r, 1.6 - i * 0.9, 1.7 + i * 0.6 + 0.6, -Wd / 2 + 0.07); bx(f, 0.36, 0.44, 0.03, M("#c8a24a", 0.3, { metalness: 0.6 }, "cframeG"), 0, 0, 0); pane(f, 0.28, 0.36, frameTex(`cfs${i}`, i + 1), 0, 0, 0.018); }
    { const sc = grp(r, -2.2, 4.4, -Wd / 2 + 0.1); cyl(sc, 0.03, 0.03, 0.1, M("#c8a24a", 0.3, { metalness: 0.8 }, "cknob"), 0, 0, 0.04, 8).rotation.x = Math.PI / 2; add(sc, new THREE.CylinderGeometry(0.06, 0.11, 0.16, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#fff2d6", emissive: "#ffc878", emissiveIntensity: 0.9, side: THREE.DoubleSide }), 0, 0.06, 0.1, false);
      const sl = new THREE.PointLight("#ffc888", 1.4, 4, 1.6); sl.position.set(-2.2, 4.3, -Wd / 2 + 0.4); r.add(sl); }
    { const cs = grp(r, -3.4, 2.8, -Wd / 2 + 0.22); const cw = M("#ffffff", 0.6, { map: wood("cwood2", "#8a5a32") }, "cbedw"); bx(cs, 0.8, 0.04, 0.32, cw, 0, 0.8, 0); for (const x of [-0.36, 0.36]) bx(cs, 0.04, 0.8, 0.3, cw, x, 0.4, 0);
      cyl(cs, 0.08, 0.06, 0.16, M("#c8743a", 0.6, {}, "cvase"), 0.2, 0.9, 0); for (let i = 0; i < 6; i++) add(cs, new THREE.SphereGeometry(0.07, 8, 6), M("#4f8f3c", 0.8, {}, "cplant"), 0.2 + (hash(i, 61) - 0.5) * 0.15, 1.05 + hash(i, 62) * 0.12, (hash(i, 63) - 0.5) * 0.12, false);
      bx(cs, 0.14, 0.18, 0.03, M("#c8a24a", 0.3, { metalness: 0.6 }, "cframeG"), -0.2, 0.92, -0.05); }
    pane(r, 0.4, 0.3, ctex("cdrawing", 256, 192, (g) => { g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, 256, 192); g.lineWidth = 6; g.strokeStyle = "#2f6fc0"; g.strokeRect(70, 80, 110, 80); g.strokeStyle = "#d8342c"; g.beginPath(); g.moveTo(60, 82); g.lineTo(125, 30); g.lineTo(190, 82); g.stroke();
      g.fillStyle = "#f2c230"; g.beginPath(); g.arc(215, 35, 18, 0, 7); g.fill(); for (const [x, c] of [[40, "#a8441c"], [210, "#5a3a24"], [228, "#a8441c"]] as [number, string][]) { g.fillStyle = "#f0c4a2"; g.beginPath(); g.arc(x, 130, 10, 0, 7); g.fill(); g.strokeStyle = c; g.beginPath(); g.moveTo(x, 140); g.lineTo(x, 175); g.stroke(); } }), -1.0, 3.6, -Wd / 2 + 0.07);
    // porte d'entrée (bas, mur droit x = +L/2) + paillasson + portemanteau
    this.frontDoor = grp(r, L / 2 - 0.07, 0, 0.3, -Math.PI / 2); { const fd = grp(this.frontDoor, -0.5, 0, 0.03); bx(fd, 1.0, 2.15, 0.06, M("#2a3a5e", 0.4, { clearcoat: 0.7 }, "cfdoor"), 0.5, 1.08, 0); for (const y of [0.6, 1.6]) bx(fd, 0.7, 0.7, 0.02, M("#34466e", 0.45, {}, "cfdoorP"), 0.5, y, 0.035, 0.01); add(fd, new THREE.SphereGeometry(0.04, 10, 8), M("#d8b04a", 0.2, { metalness: 0.9 }, "cbrass"), 0.88, 1.05, 0.06); this.frontDoor.userData.leaf = fd; }
    add(r, new THREE.PlaneGeometry(0.9, 0.6).rotateX(-Math.PI / 2), M("#8a6a4a", 0.95, {}, "cmat2"), L / 2 - 0.6, 0.01, 0.3, false);
    { const cr = grp(r, L / 2 - 0.4, 0, -Wd / 2 + 0.15); const cm = M("#3a2a1e", 0.5, {}, "ccoat"); bx(cr, 0.6, 0.06, 0.06, cm, -0.6, 1.75, 0); for (let i = 0; i < 3; i++) cyl(cr, 0.015, 0.015, 0.1, cm, -0.8 + i * 0.2, 1.72, 0.06, 6).rotation.x = Math.PI / 2;
      bx(cr, 0.32, 0.7, 0.14, M("#c8453a", 0.85, {}, "ccoat1"), -0.8, 1.35, 0.1, 0.05); bx(cr, 0.3, 0.6, 0.12, M("#3e5f86", 0.85, {}, "ccoat2"), -0.4, 1.4, 0.1, 0.05); bx(cr, 0.3, 0.12, 0.25, M("#e8e0d0", 0.7, {}, "cshoe"), -0.6, 0.06, 0.15, 0.04); }
    // lumière : nuit, très douce et bleutée (lune par une imposte), chaleur venant de sous la porte des parents
    const moon = new THREE.PointLight("#7a98e8", 3.5, 12, 1.2); moon.position.set(1.5, 4.8, 0.8); r.add(moon);
    const low = new THREE.PointLight("#8aa0d8", 1.0, 9, 1.2); low.position.set(3, 1.8, 0.9); r.add(low);
  }
  setDoor(k: number) { this.door.rotation.y = -k * 1.6; }
}

/** cuisine (plan « souvenir » au filtre ancien) : évier sous une fenêtre, placards, égouttoir, vaisselle */
export class Kitchen {
  root = new THREE.Group(); sink: THREE.Vector3;
  constructor(p: THREE.Object3D, pos: THREE.Vector3) {
    const r = this.root; r.position.copy(pos); p.add(r);
    const W = 5, D = 4, H = 2.7, wm = M("#ffffff", 0.9, { map: tiles("ctileW", "#f4f0e4", "#e6efe8") }, "cwkit");
    add(r, new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), M("#ffffff", 0.5, { map: tiles("ctileF", "#c8453a", "#f4ecdc") }, "ckfloor"), 0, 0.005, 0, false);
    bx(r, W, H, 0.12, wm, 0, H / 2, -D / 2); bx(r, 0.12, H, D, wm, -W / 2, H / 2, 0); bx(r, 0.12, H, D, wm, W / 2, H / 2, 0); bx(r, W, 0.1, D, M("#f4f0e8", 0.9, {}, "cceil"), 0, H + 0.05, 0);
    const cab = M("#7fb8a8", 0.5, { clearcoat: 0.3 }, "ccab"), top = M("#f2ece0", 0.35, { clearcoat: 0.5 }, "ctop"), knob = M("#d8b04a", 0.2, { metalness: 0.9 }, "cbrass");
    bx(r, W - 0.3, 0.86, 0.6, cab, 0, 0.43, -D / 2 + 0.36); bx(r, W - 0.26, 0.04, 0.64, top, 0, 0.88, -D / 2 + 0.36);
    for (let i = 0; i < 7; i++) { const x = -W / 2 + 0.5 + i * 0.66; bx(r, 0.6, 0.76, 0.02, M("#8cc4b4", 0.5, {}, "ccabD"), x, 0.43, -D / 2 + 0.67, 0.01); add(r, new THREE.SphereGeometry(0.02, 8, 6), knob, x + 0.22, 0.7, -D / 2 + 0.69); }
    bx(r, W - 0.3, 0.7, 0.35, cab, 0, 2.1, -D / 2 + 0.24); for (let i = 0; i < 7; i++) if (i !== 3) bx(r, 0.6, 0.64, 0.02, M("#8cc4b4", 0.5, {}, "ccabD"), -W / 2 + 0.5 + i * 0.66, 2.1, -D / 2 + 0.42, 0.01);
    // évier + robinet + fenêtre au-dessus
    const sx = 0; this.sink = V(sx, 0, -D / 2 + 0.36).add(pos); bx(r, 0.8, 0.05, 0.45, M("#c8ccd4", 0.15, { metalness: 0.9 }, "csink"), sx, 0.89, -D / 2 + 0.36); bx(r, 0.7, 0.03, 0.37, M("#6a8090", 0.05, { clearcoat: 1, transmission: 0.3 }, "cwater"), sx, 0.905, -D / 2 + 0.36);
    { const t = grp(r, sx, 0.9, -D / 2 + 0.16); const ch = M("#d0d4dc", 0.15, { metalness: 0.95 }, "cchrome"); cyl(t, 0.02, 0.02, 0.3, ch, 0, 0.15, 0, 10); const arc = add(t, new THREE.TorusGeometry(0.1, 0.018, 8, 16, Math.PI), ch, 0, 0.3, 0.1); arc.rotation.y = Math.PI / 2; }
    for (let i = 0; i < 5; i++) add(r, new THREE.SphereGeometry(0.035 + hash(i, 71) * 0.02, 8, 6), M("#ffffff", 0.2, { transmission: 0.6, transparent: true, opacity: 0.7, clearcoat: 1 }, "cbubble"), sx - 0.25 + i * 0.12, 0.93, -D / 2 + 0.3 + hash(i, 72) * 0.1, false);
    pane(r, 1.3, 0.95, ctex("cdaywin", 256, 192, (g) => { const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, "#9ac8f0"); gr.addColorStop(1, "#d8ecf6"); g.fillStyle = gr; g.fillRect(0, 0, 256, 192); g.fillStyle = "#5f9a45"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 50 + 20, 170, 40, 0, 7); g.fill(); } }), sx, 1.6, -D / 2 + 0.07);
    bx(r, 1.4, 0.06, 0.06, M("#fbf8f2", 0.5, {}, "ctrim"), sx, 1.6, -D / 2 + 0.09); bx(r, 0.06, 0.95, 0.06, M("#fbf8f2", 0.5, {}, "ctrim"), sx, 1.6, -D / 2 + 0.09); for (const y of [1.12, 2.08]) bx(r, 1.46, 0.08, 0.12, M("#fbf8f2", 0.5, {}, "ctrim"), sx, y, -D / 2 + 0.1);
    for (const s of [-1, 1]) add(r, new THREE.PlaneGeometry(0.35, 1.0), M("#e85a6a", 0.9, { side: THREE.DoubleSide, map: ctex("ccheck", 64, 64, (g) => { g.fillStyle = "#f6f0e6"; g.fillRect(0, 0, 64, 64); g.fillStyle = "rgba(216,52,44,0.7)"; for (let k = 0; k < 64; k += 16) { g.fillRect(k, 0, 8, 64); g.fillRect(0, k, 64, 8); } }, true) }, "ckcurt"), sx + s * 0.78, 1.62, -D / 2 + 0.14, false);
    // égouttoir avec assiettes, pile d'assiettes sales, torchon, plantes aromatiques sur le rebord
    { const dr = grp(r, 0.85, 0.9, -D / 2 + 0.36); bx(dr, 0.5, 0.03, 0.35, M("#d0d4dc", 0.2, { metalness: 0.8 }, "cchrome"), 0, 0.015, 0); for (let i = 0; i < 6; i++) { const pl = add(dr, new THREE.CylinderGeometry(0.11, 0.11, 0.012, 24), M("#f8f6f0", 0.2, { clearcoat: 1 }, "cplate"), -0.18 + i * 0.07, 0.12, 0); pl.rotation.z = Math.PI / 2 - 0.15; } }
    for (let i = 0; i < 5; i++) cyl(r, 0.12, 0.1, 0.02, M("#f8f6f0", 0.2, { clearcoat: 1 }, "cplate"), -0.75, 0.91 + i * 0.022, -D / 2 + 0.38, 24);
    for (let i = 0; i < 3; i++) { cyl(r, 0.035, 0.03, 0.08, M("#c8743a", 0.6, {}, "cvase"), -0.35 + i * 0.35, 1.16, -D / 2 + 0.1, 10); add(r, new THREE.SphereGeometry(0.05, 8, 6), M("#4f8f3c", 0.8, {}, "cplant"), -0.35 + i * 0.35, 1.23, -D / 2 + 0.1, false); }
    bx(r, 0.3, 0.45, 0.01, M("#ffffff", 0.9, { map: ctex("ctowel", 64, 64, (g) => { g.fillStyle = "#f6f0e6"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#2f6fc0"; g.fillRect(0, 10, 64, 6); g.fillRect(0, 48, 64, 6); }) }, "ctowelM"), 1.4, 0.6, -D / 2 + 0.68, 0.005);
    // horloge murale, frigo, table
    { const c = grp(r, -1.6, 2.0, -D / 2 + 0.07); cyl(c, 0.2, 0.2, 0.04, M("#f6f0e2", 0.4, {}, "cwclock"), 0, 0, 0.02, 24).rotation.x = Math.PI / 2; bx(c, 0.015, 0.14, 0.01, M("#1a1a1a", 0.5, {}, "chand"), 0, 0.05, 0.05); bx(c, 0.1, 0.015, 0.01, M("#1a1a1a", 0.5, {}, "chand"), 0.04, 0, 0.05); }
    bx(r, 0.75, 1.9, 0.7, M("#f0ece4", 0.3, { clearcoat: 0.8 }, "cfridge"), W / 2 - 0.5, 0.95, -D / 2 + 0.45, 0.06);
    const L1 = new THREE.PointLight("#ffe8c0", 8, 8, 1.4); L1.position.set(0, 2.3, 0.3); r.add(L1); const L2 = new THREE.DirectionalLight("#fff4dc", 2.0); L2.position.set(0.5, 3, 5); L2.target.position.set(0, 1, -2); L2.castShadow = true; r.add(L2, L2.target);
  }
}
