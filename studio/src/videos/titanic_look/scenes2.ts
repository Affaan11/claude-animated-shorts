// Plans rapprochés de l'essai Titanic : le pont qui penche (foule, bagarre, naufragés, canot) et le grand escalier inondé.
import * as THREE from "three";
import { hash } from "../chateau0/tex";
import type { Style } from "./scene";
import { Person, Who, PoseName, Face } from "./people";

export type Shot = { root: THREE.Group; cam: { P: number[]; T: number[]; fov: number }; tilt: { offset: number; area: number } };

const cvTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] | null = null, srgb = true) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
};
const radial = (stops: [number, string][]) => cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, c] of stops) gr.addColorStop(k, c); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const GLOW = () => radial([[0, "rgba(255,236,190,1)"], [0.22, "rgba(255,190,100,0.6)"], [1, "rgba(255,140,40,0)"]]);
const FOAM = () => cvTex(256, 256, (g) => { for (let i = 0; i < 260; i++) { const a = hash(i, 1) * 6.28, r = 50 + hash(i, 2) * 60, s = 2 + hash(i, 3) * 6; g.fillStyle = `rgba(235,245,255,${0.08 + 0.22 * hash(i, 4)})`; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, s, 0, 7); g.fill(); } });

const std = (st: Style, p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: st === "C", ...p });
const box = (par: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
const cyl = (par: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };

const sea = (st: Style, col: string, y = 0, op = 1) => {
  let g: THREE.BufferGeometry;
  if (st === "C") { g = new THREE.PlaneGeometry(400, 400, 160, 160).toNonIndexed(); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.5 + p.getZ(i) * 0.3) * 0.12 + Math.sin(p.getZ(i) * 0.9 - p.getX(i) * 0.2) * 0.08); g.computeVertexNormals(); }
  else g = new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2);
  const nrm = cvTex(256, 256, (gg) => { const im = gg.createImageData(256, 256);
    for (let yy = 0; yy < 256; yy++) for (let x = 0; x < 256; x++) { const f = (a: number, b: number) => Math.sin(a / 256 * 4 * Math.PI * 2 + Math.sin(b / 256 * Math.PI * 6)) + 0.5 * Math.sin(b / 256 * Math.PI * 10 - a / 256 * Math.PI * 4);
      const dx = f(x + 1, yy) - f(x - 1, yy), dy = f(x, yy + 1) - f(x, yy - 1), o = (yy * 256 + x) * 4; im.data[o] = 128 + dx * 70; im.data[o + 1] = 128 + dy * 70; im.data[o + 2] = 255; im.data[o + 3] = 255; }
    gg.putImageData(im, 0, 0); }, [60, 60], false);
  const m = std(st, { color: col, roughness: 0.15, metalness: 0.1, normalMap: st === "C" ? null : nrm, normalScale: new THREE.Vector2(0.5, 0.5), transparent: op < 1, opacity: op, envMapIntensity: 0.6 });
  m.userData.premium = true;
  const o = new THREE.Mesh(g, m); o.position.y = y; o.receiveShadow = true; return o;
};

/** place un personnage : x, z, cap (rad), pose, visage */
type Spot = [Who, number, number, number, PoseName, Face];

export const deckShot = (st: Style): Shot => {
  const root = new THREE.Group();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ color: st === "B" ? "#a8b0c0" : "#0a1230", side: THREE.BackSide, fog: false })); root.add(sky);
  const sp: number[] = []; for (let i = 0; i < 900; i++) { const a = hash(i, 1) * 6.28, e = 0.1 + hash(i, 2) * 1.4; sp.push(Math.cos(a) * Math.cos(e) * 850, Math.sin(e) * 850, Math.sin(a) * Math.cos(e) * 850); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); if (st !== "B") root.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: "#e8eeff", size: 2, sizeAttenuation: false, fog: false })));
  root.add(sea(st, st === "B" ? "#2a3444" : "#0a1a32"));

  // tronçon du navire, incliné vers la proue (+x)
  const ship = new THREE.Group(); ship.rotation.z = -0.17; ship.position.y = 2.5; root.add(ship);
  const plank = cvTex(512, 512, (g) => { g.fillStyle = "#b08a5e"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 32; i++) { g.fillStyle = `hsl(30,${30 + hash(i, 1) * 15}%,${36 + hash(i, 2) * 12}%)`; g.fillRect(0, i * 16, 512, 15); g.fillStyle = "rgba(30,15,5,0.7)"; g.fillRect(0, i * 16 + 15, 512, 1);
      for (let k = 0; k < 3; k++) g.fillRect(hash(i, k + 3) * 512, i * 16, 1, 15); } }, [8, 6]);
  box(ship, 60, 0.3, 14, std(st, { map: plank, roughness: 0.75 }), 0, -0.15, -5.8);
  // coque avec hublots
  const hull = cvTex(1024, 256, (g) => { g.fillStyle = "#18191d"; g.fillRect(0, 0, 1024, 256); g.fillStyle = "#e8e2d4"; g.fillRect(0, 0, 1024, 10); g.fillStyle = "#c9a24a"; g.fillRect(0, 14, 1024, 3);
    for (const y of [60, 130, 200]) for (let i = 0; i < 26; i++) { const on = hash(i * 3 + y, 2) < 0.75; g.fillStyle = "#3a3a40"; g.beginPath(); g.arc(20 + i * 39.4, y, 9, 0, 7); g.fill(); g.fillStyle = on ? "#ffd08a" : "#0c0c10"; g.beginPath(); g.arc(20 + i * 39.4, y, 6.5, 0, 7); g.fill(); } }, [3, 1]);
  const hullEm = cvTex(1024, 256, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 256); for (const y of [60, 130, 200]) for (let i = 0; i < 26; i++) if (hash(i * 3 + y, 2) < 0.75) { g.fillStyle = "#ffbf6a"; g.beginPath(); g.arc(20 + i * 39.4, y, 6.5, 0, 7); g.fill(); } }, [3, 1]);
  box(ship, 60, 16, 0.6, std(st, { map: hull, emissiveMap: hullEm, emissive: "#ffffff", emissiveIntensity: 1.6, roughness: 0.45 }), 0, -8, 1.3);
  // bastingage
  const rail = std(st, { color: "#f0ebe0", roughness: 0.4 }), wood = std(st, { color: "#7a4e2a", roughness: 0.5 });
  for (let x = -29; x <= 29; x += 1.25) cyl(ship, 0.035, 0.035, 1.05, rail, x, 0.52, 1.0, 8);
  box(ship, 60, 0.09, 0.14, wood, 0, 1.08, 1.0); for (const y of [0.4, 0.75]) box(ship, 60, 0.03, 0.03, rail, 0, y, 1.0);
  // bouée
  const buoyT = cvTex(256, 32, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#d8342c"; g.fillRect(i * 32, 0, 32, 32); } });
  const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.11, 12, 32), std(st, { map: buoyT, roughness: 0.5 })); buoy.position.set(-1.6, 0.75, 1.12); ship.add(buoy);
  // rouf blanc à fenêtres + lampes
  const house = cvTex(512, 128, (g) => { g.fillStyle = "#ece6d8"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#c8c0b0"; g.fillRect(0, 0, 512, 8); g.fillRect(0, 120, 512, 8);
    for (let i = 0; i < 4; i++) { g.fillStyle = "#6a5a48"; g.fillRect(28 + i * 128, 30, 72, 60); g.fillStyle = "#ffd890"; g.fillRect(34 + i * 128, 36, 28, 48); g.fillRect(66 + i * 128, 36, 28, 48); } }, [6, 1]);
  const houseEm = cvTex(512, 128, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 4; i++) { g.fillStyle = "#ffb860"; g.fillRect(34 + i * 128, 36, 28, 48); g.fillRect(66 + i * 128, 36, 28, 48); } }, [6, 1]);
  box(ship, 50, 3.2, 0.4, std(st, { map: house, emissiveMap: houseEm, emissive: "#fff", emissiveIntensity: 1.5 }), 0, 1.6, -6.5);
  box(ship, 52, 0.25, 3, std(st, { color: "#d8d0c0" }), 0, 3.3, -5.3);
  const glow = GLOW(), lampM = new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  for (const x of [-9, -3, 3, 9]) { const s = new THREE.Sprite(lampM); s.position.set(x, 2.7, -6.2); s.scale.setScalar(2.2); ship.add(s); const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: "#fff2d0" })); b.position.copy(s.position); ship.add(b);
    const l = new THREE.PointLight("#ffb868", 16, 14, 1.6); l.position.set(x, 2.6, -5.8); ship.add(l); }
  // cheminée au fond
  const fun = cyl(ship, 3.6, 3.7, 30, std(st, { color: "#b07838" }), -15, 18, -22, 40); fun.scale.z = 0.8;
  // bossoirs + cordages
  for (const x of [-9.5, -4.5]) { const d = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.09, 8, 16, Math.PI * 0.6), std(st, { color: "#e8e2d4" })); d.rotation.set(0, Math.PI / 2, 0.3); d.position.set(x, 1.9, 1.0); ship.add(d); }
  // chaises de pont renversées, valise
  const chair = (x: number, z: number, ry: number, rz: number) => { const g = new THREE.Group(); g.position.set(x, 0.25, z); g.rotation.set(0, ry, rz); ship.add(g); box(g, 0.6, 0.06, 1.4, wood, 0, 0.2, 0); box(g, 0.6, 0.7, 0.06, wood, 0, 0.55, -0.7).rotation.x = -0.4; };
  chair(6.5, -1.2, 0.6, 1.2); chair(-6.8, -2.8, -0.3, 0); chair(1.2, -5, 2, 0);
  box(ship, 0.7, 0.45, 0.25, std(st, { color: "#6a3a22" }), -0.3, 0.22, -0.6).rotation.y = 0.5;

  // foule sur le pont
  const P = (w: Who, x: number, z: number, yaw: number, pose: PoseName, f: Face, seed: number, par: THREE.Object3D = ship) => { const p = new Person(st, w, seed); p.pose(pose, seed).expr(f); p.root.position.set(x, 0, z); p.root.rotation.y = yaw; par.add(p.root); return p; };
  const crowd: Spot[] = [
    [{ o: "officer", coat: "#1a2034", pants: "#1a2034", hat: "officer", mustache: true }, 0.3, 0.1, 0.15, "point", "anger"],
    [{ o: "stoker", coat: "#4a4440", pants: "#2e2a28", hat: "cap", hatCol: "#3a3430" }, -2.9, -0.9, 1.1, "punch", "anger"],
    [{ o: "suit", coat: "#3a3a46", pants: "#2a2a32", hat: "bowler", beard: true }, -1.9, -0.6, -1.3, "hit", "shock"],
    [{ o: "dress", coat: "#6a2a4a", hat: "lady", hatCol: "#2a1a24" }, 2.0, -0.2, -0.25, "cover", "sad"],
    [{ o: "dress", coat: "#2a4a6a", hat: "lady", hatCol: "#e8dcc8" }, 3.6, -1.5, -0.5, "reach", "fear"],
    [{ o: "girl", coat: "#e8c8d0" }, 4.4, -0.4, 0.3, "head", "scream"],
    [{ o: "suit", coat: "#2a2a30", pants: "#2a2a30", hat: "none" }, 5.6, 0.5, -0.3, "climb", "fear"],
    [{ o: "suit", coat: "#18181c", pants: "#18181c", hat: "top", mustache: true }, -5.0, -3.4, 0.4, "idle", "calm"],
    [{ o: "steward", coat: "#f0ece2", pants: "#20222a" }, 1.2, -3.1, 1.5, "run", "fear"],
    [{ o: "suit", coat: "#5a4a3a", hat: "cap", hatCol: "#4a3a2a" }, -0.9, -4.0, 0.2, "panic", "scream"],
    [{ o: "dress", coat: "#8a6a3a", hat: "lady", hatCol: "#5a3a2a" }, 3.2, -4.4, -0.2, "head", "fear"],
    [{ o: "maid", coat: "#16141a" }, -1.3, -2.2, -1.6, "run", "fear"],
    [{ o: "suit", coat: "#3a4a3a", hat: "bowler" }, 6.8, -3.0, -0.6, "panic", "scream"],
    [{ o: "officer", coat: "#1a2034", pants: "#1a2034", hat: "officer" }, -5.8, 0.2, 0.5, "pull", "anger"],
    [{ o: "kid", coat: "#4a5a7a", pants: "#3a3a3a", hat: "cap", hatCol: "#5a5a5a" }, -3.6, -2.4, 0.6, "panic", "scream"],
    [{ o: "suit", coat: "#4a3a4a", hat: "top" }, -3.4, -4.6, 0.1, "point", "shock"],
  ];
  crowd.forEach(([w, x, z, yaw, po, f], i) => P(w, x, z, yaw, po, f, i + 1));

  // naufragés dans l'eau + écume
  const foamM = new THREE.MeshBasicMaterial({ map: FOAM(), transparent: true, depthWrite: false });
  const swim: Spot[] = [
    [{ o: "suit", coat: "#2a2a30" }, 0.4, 2.8, 0.2, "drown", "scream"], [{ o: "dress", coat: "#5a3a5a" }, -0.7, 5.0, -0.3, "swim", "fear"],
    [{ o: "stoker", coat: "#4a4440" }, 2.3, 3.7, -0.5, "swim", "scream"], [{ o: "suit", coat: "#3a3a46", hat: "none", mustache: true }, 1.1, 5.6, -0.2, "swim", "fear"],
    [{ o: "steward", coat: "#f0ece2" }, -1.7, 3.3, 0.4, "drown", "scream"], [{ o: "dress", coat: "#2a4a6a" }, 3.4, 2.3, -0.6, "swim", "sad"],
  ];
  swim.forEach(([w, x, z, yaw, po, f], i) => { const p = P(w, x, z, yaw, po, f, 40 + i, root); p.root.position.y = -(p.legLen + p.H * 0.18);
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6).rotateX(-Math.PI / 2), foamM); fm.position.set(x, 0.03, z); root.add(fm); });
  // homme agrippé à une bouée
  const b2 = buoy.clone(); b2.position.set(-2.6, 0.05, 2.2); b2.rotation.x = Math.PI / 2; root.add(b2);
  { const p = P({ o: "suit", coat: "#4a4a40", hat: "none" }, -2.6, 2.0, 0.3, "hold", "fear", 60, root); p.root.position.y = -(p.legLen + p.H * 0.22); }
  // canot de sauvetage
  const boat = new THREE.Group(); boat.position.set(-4.6, 0.1, 5.4); boat.rotation.y = 0.9; root.add(boat);
  const hullB = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std(st, { color: "#f2ece0", side: THREE.DoubleSide })); hullB.scale.set(4, 0.9, 1.3); boat.add(hullB);
  box(boat, 7, 0.06, 2.3, std(st, { color: "#7a5a3a" }), 0, -0.25, 0).scale.set(1, 1, 1);
  for (let k = 0; k < 5; k++) { const p = P([{ o: "dress", coat: "#6a5a7a", hat: "lady" }, { o: "suit", coat: "#3a3a40", hat: "bowler" }, { o: "dress", coat: "#8a3a3a" }, { o: "kid", coat: "#4a6a8a" }, { o: "steward", coat: "#f0ece2" }][k] as Who, -2.6 + k * 1.3, 0, Math.PI * (k % 2 ? 0.1 : -0.1) + 0.2, "sit", k === 2 ? "sad" : "fear", 70 + k, boat); p.root.position.y = -0.55; }

  // lumières
  root.add(new THREE.HemisphereLight(st === "B" ? "#8a9ab8" : "#4a5c9a", "#0a0e18", st === "B" ? 2.2 : st === "A" ? 1.5 : 1.0));
  const key = new THREE.DirectionalLight(st === "C" ? "#ffd2e4" : "#ffe4ee", st === "B" ? 2.4 : 1.8); key.position.set(30, 50, 40); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 160 }); key.shadow.bias = -0.0006; root.add(key);
  const rim = new THREE.DirectionalLight("#7f9cff", 1.4); rim.position.set(-20, 15, -40); root.add(rim);
  const fl = new THREE.PointLight("#ffd8e8", 900, 0, 1.6); fl.position.set(14, 28, 12); root.add(fl);
  return { root, cam: { P: [0.8, 4.4, 11.0], T: [0.4, 1.6, 0], fov: 55 }, tilt: { offset: 0.05, area: 0.55 } };
};

export const stairShot = (st: Style): Shot => {
  const root = new THREE.Group();
  const room = new THREE.Group(); room.rotation.z = 0.07; root.add(room);
  const panel = cvTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, "#6a4024"); gr.addColorStop(0.5, "#8a5a32"); gr.addColorStop(1, "#6a4024"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 300; i++) { g.strokeStyle = `rgba(40,20,8,${0.08 + 0.1 * hash(i, 1)})`; g.lineWidth = 1; g.beginPath(); const x = hash(i, 2) * 512; g.moveTo(x, 0); g.bezierCurveTo(x + 12, 170, x - 12, 340, x + 4, 512); g.stroke(); }
    for (const [x, y, w, h] of [[40, 40, 432, 200], [40, 280, 432, 192]]) { g.strokeStyle = "rgba(255,220,160,0.35)"; g.lineWidth = 6; g.strokeRect(x, y, w, h); g.strokeStyle = "rgba(30,12,4,0.6)"; g.lineWidth = 4; g.strokeRect(x + 8, y + 8, w - 16, h - 16); } }, [6, 2]);
  const wallM = std(st, { map: panel, roughness: 0.45 });
  const tiles = cvTex(256, 256, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#e8e2d4" : "#2a2622"; g.fillRect(x * 64, y * 64, 64, 64); } }, [12, 12]);
  box(room, 20, 0.2, 24, std(st, { map: tiles, roughness: 0.2 }), 0, -0.1, -2);
  box(room, 20, 12, 0.4, wallM, 0, 6, -11); for (const x of [-10, 10]) box(room, 0.4, 12, 24, wallM, x, 6, -2);
  // escalier
  const stepM = std(st, { color: "#7a4a28", roughness: 0.4 }), carpet = std(st, { color: "#8a1e24", roughness: 0.85 }), brass = std(st, { color: "#d8a848", metalness: 0.85, roughness: 0.3 });
  for (let k = 0; k < 14; k++) { const y = (k + 1) * 0.3, z = -k * 0.5; box(room, 6.4, 0.3, 0.5, stepM, 0, y - 0.15, z - 0.25); box(room, 3.8, 0.02, 0.5, carpet, 0, y + 0.01, z - 0.25); }
  box(room, 20, 4.2, 4, stepM, 0, 2.1, -9); box(room, 6, 0.02, 4, carpet, 0, 4.21, -9);
  const balM = std(st, { color: "#5a3418", roughness: 0.35 });
  for (const sx of [-3.3, 3.3]) { for (let k = 0; k < 15; k++) cyl(room, 0.05, 0.07, 1.0, std(st, { color: "#e8dcc0", roughness: 0.4 }), sx, k * 0.3 + 0.8, -k * 0.5 + 0.1, 10);
    const hr = box(room, 0.16, 0.12, 8.4, balM, sx, 2.2 + 2.1, -3.4); hr.rotation.x = Math.atan2(0.3, 0.5); hr.position.y = 3.35; hr.position.z = -3.25;
    cyl(room, 0.2, 0.24, 1.6, balM, sx, 0.8, 0.5, 12);
    const lampB = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff0c8").multiplyScalar(2.5) })); lampB.position.set(sx, 2.25, 0.5); room.add(lampB);
    cyl(room, 0.04, 0.04, 0.6, brass, sx, 1.85, 0.5, 8);
    const l = new THREE.PointLight("#ffc070", 10, 9, 1.6); l.position.set(sx, 2.3, 0.6); room.add(l); }
  // horloge et panneau sculpté au palier
  const clock = cvTex(256, 256, (g) => { g.fillStyle = "#5a3418"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#c8a048"; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.fill(); g.fillStyle = "#f4ecd8"; g.beginPath(); g.arc(128, 128, 84, 0, 7); g.fill();
    g.fillStyle = "#2a1a10"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 70 - 3, 128 - Math.cos(a) * 70 - 6, 6, 12); }
    g.strokeStyle = "#1a1008"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 36, 128 - 18); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 8, 128 - 66); g.stroke(); });
  const cm = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), std(st, { map: clock, roughness: 0.4 })); cm.position.set(0, 7.0, -10.75); room.add(cm);
  box(room, 4.6, 4.2, 0.2, std(st, { color: "#6a3e1e", roughness: 0.4 }), 0, 7.0, -10.85);
  // verrière et lustre
  const dome = cvTex(512, 512, (g) => { g.fillStyle = "#1a2a4a"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#e8d8b0"; g.lineWidth = 6;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256); g.stroke(); }
    for (const r of [60, 130, 200, 250]) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } });
  const dm = new THREE.Mesh(new THREE.CircleGeometry(6, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: dome, emissiveMap: dome, emissive: "#8aa8e0", emissiveIntensity: 0.5, side: THREE.DoubleSide })); dm.position.set(0, 11.9, -3); room.add(dm);
  box(room, 20, 0.3, 24, std(st, { color: "#e8e0cc" }), 0, 12.1, -2);
  const ch = new THREE.Group(); ch.position.set(0, 9.4, -3); room.add(ch); cyl(ch, 0.03, 0.03, 2.5, brass, 0, 1.25, 0, 6);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff2d0").multiplyScalar(3) })); b.position.set(Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1); ch.add(b); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 8, 40).rotateX(Math.PI / 2), brass); ch.add(ring);
  const cl = new THREE.PointLight("#ffd090", 120, 30, 1.4); ch.add(cl);
  const glowS = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); glowS.scale.setScalar(5); ch.add(glowS);
  // appliques murales
  for (const [x, z] of [[-9.7, -7], [9.7, -7], [-9.7, 1], [9.7, 1]]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW(), blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(x * 0.98, 4.5, z); s.scale.setScalar(1.8); room.add(s);
    const l = new THREE.PointLight("#ffb060", 8, 10, 1.6); l.position.set(x * 0.9, 4.5, z); room.add(l); }
  // eau qui monte (horizontale : la pièce penche)
  root.add(sea(st, st === "B" ? "#4a5a64" : "#18485a", 1.05, st === "B" ? 1 : 0.82));
  // débris flottants
  box(root, 0.8, 0.12, 0.5, std(st, { color: "#6a3a22" }), 2.6, 1.1, 2.4).rotation.y = 0.6; box(root, 1.2, 0.1, 0.6, std(st, { color: "#8a5a32" }), -3.2, 1.1, 3.6).rotation.y = -0.4;
  for (let i = 0; i < 8; i++) { const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4).rotateX(-Math.PI / 2), std(st, { color: "#f4f0e4", side: THREE.DoubleSide })); pp.position.set(-4 + hash(i, 1) * 8, 1.07, 1 + hash(i, 2) * 4); pp.rotation.y = hash(i, 3) * 3; root.add(pp); }
  const foamM = new THREE.MeshBasicMaterial({ map: FOAM(), transparent: true, depthWrite: false });

  const P = (w: Who, x: number, y: number, z: number, yaw: number, pose: PoseName, f: Face, seed: number) => { const p = new Person(st, w, seed); p.pose(pose, seed).expr(f); p.root.position.set(x, y, z); p.root.rotation.y = yaw; room.add(p.root); return p; };
  const step = (k: number) => [(k + 1) * 0.3, -k * 0.5 - 0.25] as const;
  const onStep = (w: Who, k: number, x: number, yaw: number, pose: PoseName, f: Face, seed: number) => { const [y, z] = step(k); return P(w, x, y, z, yaw, pose, f, seed); };
  onStep({ o: "steward", coat: "#f0ece2", pants: "#20222a" }, 13, 0.4, 0.1, "point", "anger", 1);
  onStep({ o: "dress", coat: "#2a5a4a", hat: "lady", hatCol: "#e8dcc8" }, 9, -1.4, Math.PI - 0.3, "run", "fear", 2);
  onStep({ o: "suit", coat: "#2a2a30", hat: "bowler" }, 8, 1.6, Math.PI + 0.4, "run", "fear", 3);
  onStep({ o: "suit", coat: "#3a3a46", hat: "top", mustache: true }, 6, -0.5, 0.6, "punch", "anger", 4);
  onStep({ o: "stoker", coat: "#4a4440", pants: "#2e2a28", hat: "cap", hatCol: "#3a3430" }, 6, 0.6, -2.3, "hit", "shock", 5);
  onStep({ o: "suit", coat: "#5a5a60", beard: true, hat: "none", hair: "#d8d4cc" }, 4, 2.4, -0.3, "sit", "calm", 6);
  onStep({ o: "maid", coat: "#16141a" }, 3, -2.2, 0.2, "head", "scream", 7);
  onStep({ o: "girl", coat: "#d8b8c8" }, 11, 2.3, Math.PI, "panic", "scream", 8);
  P({ o: "dress", coat: "#7a2a3a", hat: "lady", hatCol: "#2a1a24" }, 0.4, 0.3, 1.0, 0.2, "panic", "scream", 9);
  const wader = P({ o: "suit", coat: "#3a4a3a", hat: "cap", hatCol: "#4a4038" }, -2.0, 0, 3.4, 0.3, "hold", "fear", 10);
  P({ o: "kid", coat: "#4a5a7a", pants: "#3a3a3a" }, -2.0, 0.85, 3.85, 0.3, "head", "scream", 11);
  P({ o: "officer", coat: "#1a2034", pants: "#1a2034", hat: "officer" }, 3.4, 0, 2.6, -0.5, "reach", "fear", 12);
  for (const [x, z] of [[-2, 3.4], [3.4, 2.6], [0.4, 1.0]]) { const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6).rotateX(-Math.PI / 2), foamM); fm.position.set(x, 1.08, z); root.add(fm); }
  void wader;
  root.add(new THREE.HemisphereLight("#ffe0b0", "#2a1a10", st === "B" ? 2.0 : 0.9));
  const key = new THREE.DirectionalLight("#ffe2b8", st === "B" ? 1.6 : 0.9); key.position.set(6, 14, 10); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); key.shadow.bias = -0.0006; root.add(key);
  return { root, cam: { P: [1.6, 2.6, 9.5], T: [0, 4.4, -4], fov: 58 }, tilt: { offset: 0.0, area: 0.55 } };
};
