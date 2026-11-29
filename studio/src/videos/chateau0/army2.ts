// « Notre Château » (départ à 0) : armée ultra mixte — piquiers, lanciers, soldats à grandes épées, chevaliers en armure brillante,
// archers, cavaliers (chevaux caparaçonnés + lances), géants à massue, tours de siège, catapultes, étendards rouges.
// Chaque type = une géométrie fusionnée à couleurs de sommets, instanciée ; l'armée marche vers +z (vers le château).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hash } from "./tex";
import { M } from "./kit";
import { Flag, flagTex, woodT, Catapult, puff } from "./castle2";

const mg = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((q) => (q.index ? q.toNonIndexed() : q)))!;
const C = (g: THREE.BufferGeometry, col: string) => { const q = g.index ? g.toNonIndexed() : g, cc = new THREE.Color(col), n = q.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([cc.r, cc.g, cc.b], i * 3); q.setAttribute("color", new THREE.BufferAttribute(a, 3)); q.deleteAttribute("uv"); return q; };
const bx = (w: number, h: number, d: number, x: number, y: number, z: number, col: string) => C(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), col);
const cy = (rt: number, rb: number, h: number, x: number, y: number, z: number, col: string, seg = 6) => C(new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y + h / 2, z), col);
const tilt = (g: THREE.BufferGeometry, rx: number, rz: number, px: number, py: number, pz: number) => g.translate(-px, -py, -pz).rotateX(rx).rotateZ(rz).translate(px, py, pz);

const STEEL = "#8a909c", DSTEEL = "#3a3d46", BRIGHT = "#c8ced8", RED = "#b8141e", DRED = "#7a0e14", BLACK = "#16171c", LEATHER = "#5a3a22", WOODC = "#6a4a2e", SKIN = ["#e8b890", "#c88a5c", "#f0c8a6", "#8a5a3c"];
type H = { legs: string; torso: string; tabard?: string; arms: string; skin: string; head: "helm" | "great" | "hood" | "cap" | "bare"; helm?: string; plume?: string; pauld?: string; hair?: string; beard?: string };
/** corps de base (pieds à y = 0, face vers +z), même style bloc que les personnages de la série */
const human = (o: H, y0 = 0) => { const g: THREE.BufferGeometry[] = [];
  for (const sx of [-0.22, 0.22]) { g.push(bx(0.36, 0.9, 0.4, sx, y0, 0, o.legs), bx(0.42, 0.26, 0.52, sx, y0, 0.04, "#2a1c12")); }
  g.push(bx(0.95, 1.0, 0.6, 0, y0 + 0.9, 0, o.torso), bx(1.0, 0.14, 0.64, 0, y0 + 0.95, 0, "#3a2a1a"));
  if (o.tabard) g.push(bx(0.62, 1.1, 0.04, 0, y0 + 0.78, 0.31, o.tabard), bx(0.62, 1.1, 0.04, 0, y0 + 0.78, -0.31, o.tabard), bx(0.2, 0.5, 0.05, 0, y0 + 1.25, 0.335, BLACK));
  for (const sx of [-0.64, 0.64]) { g.push(bx(0.28, 0.9, 0.32, sx, y0 + 1.0, 0, o.arms), bx(0.3, 0.22, 0.34, sx, y0 + 0.86, 0, "#2a1c12")); if (o.pauld) g.push(bx(0.46, 0.24, 0.54, sx * 1.0, y0 + 1.78, 0, o.pauld)); }
  const eyes = (y: number, z: number) => [bx(0.12, 0.1, 0.03, -0.13, y, z, "#141414"), bx(0.12, 0.1, 0.03, 0.13, y, z, "#141414")];
  if (o.head === "great") { g.push(bx(0.74, 0.82, 0.72, 0, y0 + 1.88, 0, o.helm ?? BRIGHT), bx(0.52, 0.07, 0.03, 0, y0 + 2.3, 0.37, "#0a0a0a"), bx(0.08, 0.3, 0.03, 0, y0 + 2.02, 0.37, "#0a0a0a"));
    if (o.plume) g.push(bx(0.14, 0.55, 0.7, 0, y0 + 2.68, -0.08, o.plume)); }
  else { g.push(bx(0.62, 0.62, 0.6, 0, y0 + 1.9, 0, o.skin), ...eyes(y0 + 2.18, 0.31));
    if (o.head === "helm") g.push(bx(0.7, 0.36, 0.68, 0, y0 + 2.26, 0, o.helm ?? DSTEEL), bx(0.1, 0.36, 0.06, 0, y0 + 1.98, 0.34, o.helm ?? DSTEEL), bx(0.72, 0.1, 0.7, 0, y0 + 2.24, 0, "#2a2c34"));
    if (o.head === "cap") g.push(bx(0.68, 0.24, 0.66, 0, y0 + 2.38, 0, o.helm ?? STEEL), bx(0.9, 0.06, 0.86, 0, y0 + 2.36, 0, o.helm ?? STEEL));
    if (o.head === "hood") g.push(bx(0.72, 0.3, 0.7, 0, y0 + 2.34, -0.02, o.hair ?? "#3a4a2a"), bx(0.08, 0.66, 0.66, -0.36, y0 + 1.86, -0.02, o.hair ?? "#3a4a2a"), bx(0.08, 0.66, 0.66, 0.36, y0 + 1.86, -0.02, o.hair ?? "#3a4a2a"), bx(0.72, 0.66, 0.1, 0, y0 + 1.86, -0.34, o.hair ?? "#3a4a2a"));
    if (o.head === "bare") g.push(bx(0.66, 0.2, 0.64, 0, y0 + 2.44, 0, o.hair ?? "#2a1a10"), bx(0.66, 0.5, 0.12, 0, y0 + 2.0, -0.3, o.hair ?? "#2a1a10"));
    if (o.beard) g.push(bx(0.62, 0.3, 0.1, 0, y0 + 1.84, 0.31, o.beard)); }
  return g; };
const spear = (x: number, len: number, z = 0.15) => [cy(0.045, 0.05, len, x, 0.3, z, WOODC), C(new THREE.ConeGeometry(0.11, 0.5, 5).translate(x, 0.3 + len + 0.25, z), BRIGHT)];
const roundShield = (col: string, col2: string) => { const s = C(new THREE.CylinderGeometry(0.58, 0.58, 0.1, 14).rotateX(Math.PI / 2).translate(-0.62, 1.35, 0.42), col);
  return [s, C(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10).rotateX(Math.PI / 2).translate(-0.62, 1.35, 0.46), col2), bx(1.1, 0.12, 0.04, -0.62, 1.29, 0.48, col2)]; };

// ------------------------------------------------------------ types d'unités
const U = {
  /** lancier : armure sombre, tabard rouge, bouclier rond, lance */
  spear: () => mg([...human({ legs: DSTEEL, torso: DSTEEL, tabard: RED, arms: DSTEEL, skin: SKIN[0], head: "helm", pauld: STEEL }), ...roundShield(DRED, BLACK), ...spear(0.72, 4.0)]),
  /** piquier : bonnet d'acier, cuir, pique de 7 m */
  pike: () => mg([...human({ legs: LEATHER, torso: "#4a2e1e", tabard: DRED, arms: LEATHER, skin: SKIN[1], head: "cap", beard: "#2a1a10" }), ...spear(0.7, 7.0, 0.1)]),
  /** soldat à grande épée sur l'épaule : cuir + épaulières, tête nue barbue */
  sword: () => { const b = bx(0.16, 2.7, 0.05, 0, 0, 0, BRIGHT), gd = bx(0.8, 0.12, 0.14, 0, -0.05, 0, "#c8a040"), hl = bx(0.12, 0.6, 0.12, 0, -0.65, 0, LEATHER);
    const sw = mg([b, gd, hl]); tilt(sw, -0.75, -0.25, 0, 0, 0); sw.translate(0.62, 1.95, 0.1);
    return mg([...human({ legs: "#2a2c34", torso: "#3a2a22", tabard: RED, arms: "#3a2a22", skin: SKIN[2], head: "bare", pauld: STEEL, hair: "#1a1410", beard: "#1a1410" }), sw]); },
  /** chevalier : armure brillante, heaume à plumet rouge, écu blanc à croix rouge, épée */
  knight: () => mg([...human({ legs: BRIGHT, torso: BRIGHT, tabard: RED, arms: BRIGHT, skin: SKIN[0], head: "great", helm: BRIGHT, plume: "#e8202a", pauld: BRIGHT }),
    bx(0.9, 1.3, 0.1, -0.72, 0.8, 0.4, "#f2ece0"), bx(0.2, 1.1, 0.12, -0.72, 0.9, 0.42, RED), bx(0.8, 0.2, 0.12, -0.72, 1.45, 0.42, RED), bx(0.1, 1.5, 0.06, 0.64, 0.1, 0.2, BRIGHT), bx(0.42, 0.1, 0.12, 0.64, 1.5, 0.2, "#c8a040")]),
  /** archer : capuche, arc, carquois */
  archer: () => { const bow = C(new THREE.TorusGeometry(0.95, 0.045, 4, 14, Math.PI).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2).translate(-0.8, 1.35, 0.25), WOODC);
    return mg([...human({ legs: "#3a3020", torso: "#4a5a2e", tabard: DRED, arms: "#4a5a2e", skin: SKIN[3], head: "hood", hair: "#2e3a22" }), bow, bx(0.02, 1.9, 0.02, -0.8, 0.4, 0.25, "#e8e0c8"), cy(0.17, 0.15, 0.9, 0.2, 1.4, -0.42, LEATHER), cy(0.02, 0.02, 0.4, 0.2, 2.3, -0.42, "#e8e0c8")]); },
  /** cavalier : cheval caparaçonné rouge et noir + chevalier à lance */
  horse: () => { const hc = "#2a1e18", g: THREE.BufferGeometry[] = [];
    g.push(bx(1.1, 1.1, 2.9, 0, 1.35, 0, hc), bx(1.28, 0.95, 3.1, 0, 1.0, 0, RED), bx(1.3, 0.16, 3.12, 0, 1.0, 0, BLACK));
    g.push(tilt(bx(0.62, 1.4, 0.75, 0, 2.0, 1.25, hc), -0.55, 0, 0, 2.0, 1.25), bx(0.56, 0.6, 1.15, 0, 2.95, 1.9, hc), bx(0.6, 0.62, 0.7, 0, 2.95, 1.75, DSTEEL), bx(0.14, 0.9, 0.5, 0, 2.6, 1.05, BLACK));
    for (const [sx, sz] of [[-0.38, 1.1], [0.38, 1.1], [-0.38, -1.1], [0.38, -1.1]]) g.push(bx(0.28, 1.4, 0.32, sx, 0, sz, hc), bx(0.32, 0.22, 0.36, sx, 0, sz, "#111"));
    g.push(tilt(bx(0.22, 1.2, 0.22, 0, 1.3, -1.5, BLACK), 0.5, 0, 0, 2.4, -1.5));
    const rider = human({ legs: BRIGHT, torso: BRIGHT, tabard: RED, arms: BRIGHT, skin: SKIN[0], head: "great", helm: STEEL, plume: "#f2ece0", pauld: BRIGHT }, 1.7).slice(4);
    g.push(...rider, bx(0.3, 0.9, 0.5, -0.66, 1.6, 0.1, BRIGHT), bx(0.3, 0.9, 0.5, 0.66, 1.6, 0.1, BRIGHT));
    const lance = mg([cy(0.06, 0.1, 6.2, 0, 0, 0, "#e8e0d0"), C(new THREE.ConeGeometry(0.1, 0.6, 5).translate(0, 6.5, 0), BRIGHT), cy(0.22, 0.12, 0.6, 0, 1.2, 0, RED)]);
    tilt(lance, 1.15, 0, 0, 0, 0); lance.translate(0.75, 3.0, -0.6); g.push(lance);
    g.push(bx(0.9, 1.2, 0.1, -0.85, 2.7, 0.3, "#f2ece0"), bx(0.2, 1.0, 0.12, -0.85, 2.8, 0.32, RED));
    return mg(g); },
  /** géant (≈ 2,6 fois un homme) : peau grise, fourrure, massue */
  giant: () => { const sk = "#9a8a7a", fur = "#5a4030", g: THREE.BufferGeometry[] = [];
    for (const sx of [-0.62, 0.62]) g.push(bx(0.95, 2.5, 1.05, sx, 0, 0, sk), bx(1.05, 0.5, 1.25, sx, 0, 0.1, "#3a2a1e"));
    g.push(bx(2.3, 1.1, 1.5, 0, 2.2, 0, fur), bx(2.7, 2.5, 1.6, 0, 2.9, 0, sk), bx(2.4, 1.2, 0.3, 0, 3.0, 0.8, "#aa9a88"), bx(3.0, 0.7, 1.9, 0, 5.0, -0.05, fur));
    for (const sx of [-1.75, 1.75]) g.push(bx(0.85, 2.9, 0.95, sx, 2.4, 0, sk), bx(0.95, 0.7, 1.05, sx, 2.0, 0, "#3a2a1e"));
    g.push(bx(1.4, 1.35, 1.35, 0, 5.3, 0.15, sk), bx(1.5, 0.28, 0.4, 0, 6.15, 0.75, "#6a5a4a"), bx(0.2, 0.18, 0.05, -0.33, 5.9, 0.83, "#ffd040"), bx(0.2, 0.18, 0.05, 0.33, 5.9, 0.83, "#ffd040"),
      bx(1.3, 0.75, 0.2, 0, 5.15, 0.8, "#4a3424"), bx(0.16, 0.36, 0.12, -0.35, 5.35, 0.92, "#f4ecd8"), bx(0.16, 0.36, 0.12, 0.35, 5.35, 0.92, "#f4ecd8"), bx(1.45, 0.4, 1.45, 0, 6.55, 0.1, "#3a2a1e"));
    const club = mg([cy(0.2, 0.32, 3.4, 0, 0, 0, "#5a3a20"), cy(0.55, 0.5, 1.6, 0, 3.2, 0, "#4a2e18", 8)]);
    tilt(club, 0.9, -0.15, 0, 0, 0); club.translate(1.85, 2.1, 0.5); g.push(club);
    return mg(g); },
};
type Kind = keyof typeof U;
const STYLE: Record<Kind, { rough: number; metal: number; bob: number; freq: number; sway: number }> = {
  spear: { rough: 0.45, metal: 0.45, bob: 0.14, freq: 4.2, sway: 0.03 }, pike: { rough: 0.6, metal: 0.25, bob: 0.14, freq: 4.2, sway: 0.03 },
  sword: { rough: 0.5, metal: 0.35, bob: 0.15, freq: 4.4, sway: 0.04 }, knight: { rough: 0.25, metal: 0.75, bob: 0.13, freq: 4.0, sway: 0.03 },
  archer: { rough: 0.7, metal: 0.1, bob: 0.14, freq: 4.3, sway: 0.03 }, horse: { rough: 0.45, metal: 0.4, bob: 0.3, freq: 5.6, sway: 0.02 }, giant: { rough: 0.8, metal: 0.05, bob: 0.35, freq: 2.0, sway: 0.07 },
};

export class Army2 {
  root = new THREE.Group(); flags: Flag[] = []; towers: THREE.Group[] = []; torches: THREE.Points; dust: THREE.Sprite[] = []; cats: Catapult[] = [];
  private ims: Partial<Record<Kind, THREE.InstancedMesh>> = {}; pos: Record<Kind, { x: number; z: number; y: number; ph: number; ry: number }[]> = { spear: [], pike: [], sword: [], knight: [], archer: [], horse: [], giant: [] };
  private d = new THREE.Object3D();
  /** front de l'armée (z), hauteur du sol */
  constructor(public AZ: number, private H: (x: number, z: number) => number) {
    const add = (k: Kind, x: number, z: number, ry = 0) => this.pos[k].push({ x, z, y: H(x, z), ph: hash(this.pos[k].length * 7 + 3, k.length) * 6, ry });
    const block = (k: Kind, x0: number, z0: number, cols: number, rows: number, sp: number, seed: number) => {
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { if (hash(i * 31 + j, seed) < 0.03) continue; add(k, x0 + (i - (cols - 1) / 2) * sp + (hash(i * 97 + j, seed + 1) - 0.5) * sp * 0.3, z0 - j * sp * (k === "horse" ? 1.9 : 1) + (hash(i + j * 53, seed + 2) - 0.5) * sp * 0.3); }
      const ft = flagTex("enemy", RED, BLACK, "claw");
      for (const fx of [x0 - cols * sp * 0.3, x0 + cols * sp * 0.3]) { const g = new THREE.Group(); g.position.set(fx, H(fx, z0 + 1), z0 + 1); this.root.add(g);
        g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 10, 6).translate(0, 5, 0), M("#2a2420", 0.7))); this.flags.push(new Flag(g, 4.4, 3.0, ft, 0.1, 8.3, 0, -Math.PI / 2, hash(this.flags.length, 2) * 6)); } };
    const Z = AZ;
    // premier rang : chevaliers au centre (derrière le chef), cavalerie sur les ailes
    block("knight", 0, Z - 2, 16, 8, 2.3, 1);
    block("horse", -62, Z + 4, 18, 5, 2.6, 2); block("horse", 62, Z + 4, 18, 5, 2.6, 3);
    block("horse", -150, Z - 6, 16, 4, 2.6, 4); block("horse", 150, Z - 6, 16, 4, 2.6, 5);
    // corps de bataille : régiments variés, largeurs et espacements irréguliers
    const kinds: Kind[] = ["spear", "sword", "pike", "spear", "knight", "sword", "pike", "spear"];
    let x = -250; let r = 0;
    while (x < 250) { const k = kinds[r % kinds.length], cols = 12 + Math.floor(hash(r, 7) * 12), w = cols * 2.3; const zx = Z - 26 - hash(r, 8) * 10;
      if (Math.abs(x + w / 2) > 30 || zx < Z - 30) block(k, x + w / 2, zx, cols, 14 + Math.floor(hash(r, 9) * 8), 2.3, 10 + r);
      block(kinds[(r + 3) % kinds.length], x + w / 2, zx - 52, cols, 16, 2.3, 40 + r);
      x += w + 7 + hash(r, 10) * 9; r++; }
    // archers à l'arrière
    for (let k = -4; k <= 4; k++) block("archer", k * 58, Z - 140 - hash(k + 9, 11) * 8, 20, 9, 2.2, 70 + k);
    // géants : trois en tête (devant les chevaliers), les autres répartis dans les allées et entre les régiments
    for (const gx of [-32, 26, 96]) add("giant", gx, Z + 9);
    for (let k = 0; k < 34; k++) add("giant", -230 + k * 14 + (hash(k, 12) - 0.5) * 8, Z - 10 - hash(k, 13) * 130);
    // instanciation
    (Object.keys(U) as Kind[]).forEach((k) => { const n = this.pos[k].length; if (!n) return; const st = STYLE[k];
      const im = new THREE.InstancedMesh(U[k](), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: st.rough, metalness: st.metal }), n);
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; this.ims[k] = im; this.root.add(im); });
    // tours de siège + catapultes à l'arrière
    for (let k = 0; k < 8; k++) { const x2 = -230 + k * 66 + (hash(k, 1) - 0.5) * 16, z = Z - 170 - hash(k, 2) * 50; const g = new THREE.Group(); g.position.set(x2, H(x2, z), z); this.root.add(g); this.towers.push(g); siege(g, k); }
    for (let k = 0; k < 6; k++) { const x2 = -200 + k * 80 + 33, z = Z - 120 - hash(k, 3) * 20; const c = new Catapult(this.root); c.g.position.set(x2, H(x2, z), z); c.g.rotation.y = -Math.PI / 2; c.g.scale.setScalar(1.5); c.pose(0); this.cats.push(c); }
    // torches (nuit) : une pour six fantassins
    const all = [...this.pos.spear, ...this.pos.sword, ...this.pos.pike, ...this.pos.knight];
    const tg = new THREE.BufferGeometry(), tp = new Float32Array(Math.ceil(all.length / 6) * 3); for (let i = 0, k = 0; i < all.length; i += 6, k++) { const p = all[i]; tp.set([p.x - 0.7, p.y + 3.0, p.z + 0.2], k * 3); }
    tg.setAttribute("position", new THREE.BufferAttribute(tp, 3)); this.torches = new THREE.Points(tg, new THREE.PointsMaterial({ color: new THREE.Color(4, 1.6, 0.4), size: 1.5, map: puff(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.torches.visible = false; this.torches.frustumCulled = false; this.root.add(this.torches);
    // nuages de poussière soulevés par la marche (derrière et autour de la cavalerie)
    for (let k = 0; k < 70; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff(), color: "#d8c8a8", transparent: true, opacity: 0.32, depthWrite: false }));
      const xx = (hash(k, 21) - 0.5) * 520, zz = Z - 30 - hash(k, 22) * 220; s.position.set(xx, H(xx, zz) + 4 + hash(k, 23) * 6, zz); const sc = 30 + hash(k, 24) * 40; s.scale.set(sc, sc * 0.45, 1); this.root.add(s); this.dust.push(s); }
  }
  count() { return Object.values(this.pos).reduce((a, p) => a + p.length, 0); }
  /** m : avancée ; t : temps */
  set(t: number, m: number, step = 1) {
    this.root.position.z = m; const d = this.d;
    (Object.keys(this.pos) as Kind[]).forEach((k) => { const im = this.ims[k]; if (!im) return; const st = STYLE[k];
      this.pos[k].forEach((p, i) => { const w = Math.sin(t * st.freq * step + p.ph); d.position.set(p.x, this.H(p.x, p.z + m) + Math.abs(w) * st.bob * step, p.z); d.rotation.set(k === "horse" ? 0.04 * w * step : 0, p.ry, w * st.sway * step); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
      im.instanceMatrix.needsUpdate = true; });
    for (const f of this.flags) f.wave(t, 0.8);
    this.dust.forEach((s, k) => { s.position.x += Math.sin(t * 0.2 + k) * 0.02; (s.material as THREE.SpriteMaterial).opacity = 0.26 + 0.08 * Math.sin(t * 0.5 + k); });
  }
}
const siege = (g: THREE.Group, k: number) => { const wd = M("#ffffff", 0.95, woodT()), hide = M("#5a3424", 0.95), h = 30;
  const mesh = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  mesh(new THREE.CylinderGeometry(4.2 / Math.SQRT2, 6.2 / Math.SQRT2, h, 4).rotateY(Math.PI / 4).translate(0, h / 2 + 1.2, 0), wd);
  mesh(new THREE.BoxGeometry(6.2, h * 0.75, 0.3).translate(0, 3 + h * 0.375, 3.0), hide);
  for (let y = 4; y < h; y += 5) mesh(new THREE.BoxGeometry(6.5, 0.4, 6.5).translate(0, y, 0), M("#4a3020", 0.9));
  mesh(new THREE.BoxGeometry(5.2, 1.2, 5.2).translate(0, h + 1.8, 0), wd); for (const s of [-1, 1]) for (const z of [-2, 2]) mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.5, 14).rotateZ(Math.PI / 2).translate(s * 3.2, 1.2, z), M("#3a2a1e", 0.9));
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 6, 6).translate(0, h + 5.4, 0), M("#2a2420", 0.7));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4).translate(1.8, 0, 0), new THREE.MeshStandardMaterial({ map: flagTex("enemy", RED, BLACK, "claw"), side: THREE.DoubleSide })); f.position.set(0, h + 7, 0); f.rotation.y = -Math.PI / 2 + hash(k, 4) * 0.4; g.add(f); };

/** unité alliée (même modèle, couleurs bleu et or) pour le choix final « quel soldat tu veux être » */
export const allyGeo = (k: Kind) => { const g = U[k](), c = g.attributes.color as THREE.BufferAttribute, map: [string, string][] = [[RED, "#1f4fa8"], [DRED, "#173a7a"], ["#e8202a", "#f6c83a"], [BLACK, "#f6c83a"], [DSTEEL, "#5a6478"]];
  const cs = map.map(([a, b]) => [new THREE.Color(a), new THREE.Color(b)] as const);
  for (let i = 0; i < c.count; i++) for (const [a, b] of cs) if (Math.abs(c.getX(i) - a.r) + Math.abs(c.getY(i) - a.g) + Math.abs(c.getZ(i) - a.b) < 0.01) { c.setXYZ(i, b.r, b.g, b.b); break; }
  return g; };
export type { Kind };
