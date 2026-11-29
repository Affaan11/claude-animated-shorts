// Essai de style « 24 heures avant » : le Titanic qui sombre, de nuit (iceberg, canots, fusée de détresse).
// Une seule scène, trois rendus : A diorama, B gravure, C cinéma low-poly.
import * as THREE from "three";
import { hash } from "../chateau0/tex";

export type Style = "A" | "B" | "C";
const L = 270, HW = 14, Y0 = -11, Y1 = 11, TILT = -0.16, SHIP_Y = -4.5;

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const radial = (stops: [number, string][]) => canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, c] of stops) gr.addColorStop(k, c); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const n2 = (x: number, y: number) => Math.sin(x * 1.7 + Math.sin(y * 0.9) * 1.3) * Math.cos(y * 1.3 - x * 0.4) + 0.5 * Math.sin(x * 3.1 - y * 2.7 + 1.1);

const halfW = (x: number) => {
  const u = (x + L / 2) / L; let k = 1;
  if (u < 0.08) { const a = (0.08 - u) / 0.08; k = Math.sqrt(Math.max(0, 1 - a * a)) * 0.8 + 0.2 * (1 - a); }
  else if (u > 0.64) { const a = (u - 0.64) / 0.36; k = 1 - Math.pow(a, 1.8); }
  return HW * Math.max(k, 0.015);
};
const keelK = (y: number) => 0.45 + 0.55 * THREE.MathUtils.smoothstep(y, Y0, Y0 + 9);

/** coque : texture noire / ligne dorée / rouge sous la flottaison + 4 rangées de hublots (allumés en émissif) */
const hullTex = () => {
  const W = 4096, H = 256, lit: [number, number][] = [];
  const vy = (y: number) => H * (1 - (y - Y0) / (Y1 - Y0));
  const rows = [8, 5.6, 3.2, 0.8];
  rows.forEach((y, r) => { for (let i = 0; i < 122; i++) { const x = 40 + i * 33.2 + (r % 2) * 6; if (hash(i * 7 + r, 3) < 0.8 && x > 90 && x < W - 160) lit.push([x, vy(y)]); } });
  const map = canvasTex(W, H, (g) => {
    g.fillStyle = "#16171b"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#7a1c16"; g.fillRect(0, vy(-0.8), W, H);
    g.fillStyle = "#d9b25a"; g.fillRect(0, vy(10.4), W, 3);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.025 * hash(i, 9)})`; g.fillRect(hash(i, 1) * W, hash(i, 2) * H, 40 + hash(i, 4) * 80, 1); }
    for (const [x, y] of lit) { g.fillStyle = "#ffd28a"; g.beginPath(); g.ellipse(x, y, 3.6, 3, 0, 0, 7); g.fill(); }
  });
  const em = canvasTex(W, H, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    for (const [x, y] of lit) { g.fillStyle = "#ffc370"; g.beginPath(); g.ellipse(x, y, 3.6, 3, 0, 0, 7); g.fill(); } });
  return { map, em };
};

const hullGeo = () => {
  const N = 180, K = 14, pos: number[] = [], uv: number[] = [], idx: number[] = [], R = 2 * (K + 1);
  for (let i = 0; i <= N; i++) {
    const x = -L / 2 + (L * i) / N, w = halfW(x);
    for (let s = 0; s < 2; s++) for (let j = 0; j <= K; j++) {
      const y = s === 0 ? Y1 - ((Y1 - Y0) * j) / K : Y0 + ((Y1 - Y0) * j) / K;
      pos.push(x, y, (s === 0 ? -1 : 1) * w * keelK(y)); uv.push((x + L / 2) / L, (y - Y0) / (Y1 - Y0));
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j, b = a + R; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
};

/** façade blanche à fenêtres (8 m par tuile) */
const houseTiles = () => {
  const draw = (lit: boolean) => (g: CanvasRenderingContext2D) => {
    g.fillStyle = lit ? "#000" : "#e9e2d2"; g.fillRect(0, 0, 256, 96);
    if (!lit) { g.fillStyle = "#b9b0a0"; g.fillRect(0, 88, 256, 8); g.fillRect(0, 0, 256, 5); }
    for (let i = 0; i < 4; i++) { const on = hash(i, 5) < 0.85; if (lit && !on) continue; g.fillStyle = lit ? "#ffc066" : on ? "#ffdca0" : "#3a3a44"; g.fillRect(18 + i * 62, 30, 34, 30); }
  };
  return { map: canvasTex(256, 96, draw(false)), em: canvasTex(256, 96, draw(true)) };
};

export type World = { root: THREE.Group; flare: THREE.Mesh; flarePos: THREE.Vector3 };

export const build = (st: Style): World => {
  const root = new THREE.Group();
  const flat = st === "C";
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: flat, ...p });

  // ciel + étoiles
  const skyG = new THREE.SphereGeometry(3000, 48, 24), col: number[] = [], pa = skyG.attributes.position;
  const zen = new THREE.Color(st === "A" ? "#081030" : st === "B" ? "#3a4256" : "#04071a"), hor = new THREE.Color(st === "A" ? "#34467a" : st === "C" ? "#1d3060" : "#9aa2b4"), low = new THREE.Color("#0a1226");
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) / 3000, c = y > 0 ? hor.clone().lerp(zen, Math.pow(y, 0.45)) : low; col.push(c.r, c.g, c.b); }
  skyG.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  root.add(new THREE.Mesh(skyG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
  const sp: number[] = [];
  for (let i = 0; i < 2500; i++) { const a = hash(i, 1) * Math.PI * 2, e = Math.asin(0.04 + 0.96 * hash(i, 2)), r = 2800; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  root.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: "#dfe8ff", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 })));

  // mer
  let sea: THREE.Mesh;
  if (flat) {
    const g = new THREE.PlaneGeometry(1800, 1800, 110, 110).toNonIndexed(); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, n2(p.getX(i) * 0.035, p.getZ(i) * 0.035) * 0.9);
    g.computeVertexNormals();
    sea = new THREE.Mesh(g, std({ color: "#0b1d3a", roughness: 0.55, metalness: 0, envMapIntensity: 0.15 }));
    const far = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000).rotateX(-Math.PI / 2), std({ color: "#0b1a33", roughness: 0.35 })); far.position.y = -0.6; root.add(far);
  } else {
    const nrm = canvasTex(512, 512, (g) => { const im = g.createImageData(512, 512);
      for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const f = (a: number, b: number) => n2(a / 512 * 6 * Math.PI, b / 512 * 6 * Math.PI) + 0.4 * n2(a / 512 * 14 * Math.PI, b / 512 * 14 * Math.PI);
        const dx = f(x + 1, y) - f(x - 1, y), dy = f(x, y + 1) - f(x, y - 1), o = (y * 512 + x) * 4; im.data[o] = 128 + dx * 60; im.data[o + 1] = 128 + dy * 60; im.data[o + 2] = 255; im.data[o + 3] = 255; }
      g.putImageData(im, 0, 0); }, false);
    nrm.wrapS = nrm.wrapT = THREE.RepeatWrapping; nrm.repeat.set(st === "B" ? 12 : 26, st === "B" ? 12 : 26);
    const brush = st === "A" ? canvasTex(512, 512, (g) => { g.fillStyle = "#13244a"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 1400; i++) { const x = hash(i, 1) * 512, y = hash(i, 2) * 512, l = 20 + hash(i, 3) * 50; g.strokeStyle = hash(i, 4) < 0.5 ? `rgba(60,105,175,${0.12 + 0.18 * hash(i, 5)})` : `rgba(8,18,46,${0.18 + 0.2 * hash(i, 5)})`;
        g.lineWidth = 3 + hash(i, 6) * 5; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y + 1); g.stroke(); } }) : null;
    if (brush) { brush.wrapS = brush.wrapT = THREE.RepeatWrapping; brush.repeat.set(22, 22); }
    sea = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000).rotateX(-Math.PI / 2), std({ color: st === "A" ? "#ffffff" : "#03060c", map: brush, roughness: st === "A" ? 0.4 : 0.5, envMapIntensity: 0.3, normalMap: st === "A" ? null : nrm, normalScale: new THREE.Vector2(0.35, 0.35) }));
  }
  (sea.material as THREE.Material).userData.premium = true; root.add(sea);

  // navire
  const ship = new THREE.Group(); ship.rotation.z = TILT; ship.position.y = SHIP_Y; root.add(ship);
  const ht = hullTex();
  ship.add(new THREE.Mesh(hullGeo(), std({ map: ht.map, emissiveMap: ht.em, emissive: "#ffffff", emissiveIntensity: 2.2, roughness: 0.45, side: THREE.DoubleSide })));
  const outline: THREE.Vector2[] = [];
  for (let i = 0; i <= 120; i++) { const x = -L / 2 + (L * i) / 120; outline.push(new THREE.Vector2(x, halfW(x))); }
  for (let i = 120; i >= 0; i--) { const x = -L / 2 + (L * i) / 120; outline.push(new THREE.Vector2(x, -halfW(x))); }
  const deckTex = canvasTex(512, 64, (g) => { g.fillStyle = "#a88560"; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(60,35,15,${0.25})`; g.fillRect(0, i * 4, 512, 1); } });
  deckTex.wrapS = deckTex.wrapT = THREE.RepeatWrapping; deckTex.repeat.set(1 / 30, 1 / 4);
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(outline)).rotateX(-Math.PI / 2), std({ map: deckTex, roughness: 0.8 })); deck.position.y = Y1; ship.add(deck);
  const ft = houseTiles();
  const box = (len: number, w: number, h: number, x: number, y: number, z = 0, winRow = true) => {
    const mp = ft.map.clone(), me = ft.em.clone(); mp.wrapS = me.wrapS = THREE.RepeatWrapping; mp.repeat.set(len / 8, 1); me.repeat.set(len / 8, 1); mp.needsUpdate = me.needsUpdate = true;
    const side = std({ map: mp, emissiveMap: me, emissive: "#ffffff", emissiveIntensity: winRow ? 1.8 : 0, roughness: 0.55 }), top = std({ color: "#d8d0c0", roughness: 0.7 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, w), [top, top, top, top, side, side]); m.position.set(x, y + h / 2, z); ship.add(m); return m;
  };
  box(160, 25, 3, 12, Y1); box(140, 23, 3, 10, Y1 + 3); box(118, 15, 2.6, 8, Y1 + 6); box(12, 26, 3.2, 84, Y1 + 6, 0, true);
  box(30, 22, 3, -112, Y1); box(26, 22, 2.6, 118, Y1);
  const buff = std({ color: "#e09a48", roughness: 0.5 }), black = std({ color: "#121214", roughness: 0.5 });
  [62, 36, 10, -16].forEach((x) => {
    const g = new THREE.Group(); g.position.set(x, Y1 + 8.6, 0); g.rotation.z = 0.075;
    const f = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 19, 28), buff); f.scale.set(3.7, 1, 2.9); f.position.y = 9.5; g.add(f);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.03, 4.5, 28), black); t.scale.set(3.7, 1, 2.9); t.position.y = 17.3; g.add(t);
    ship.add(g);
  });
  const mastM = std({ color: "#8a6a48" });
  const mast = (x: number, h: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, h, 10), mastM); m.position.set(x, Y1 + h / 2, 0); m.rotation.z = 0.04; ship.add(m); return new THREE.Vector3(x - Math.sin(0.04) * h, Y1 + h, 0); };
  const fm = mast(104, 46), am = mast(-100, 42);
  const wire = new THREE.BufferGeometry().setFromPoints([fm, new THREE.Vector3(L / 2 - 2, Y1 + 1, 0), fm, am, am, new THREE.Vector3(-L / 2 + 4, Y1 + 1, 0), fm, new THREE.Vector3(100, Y1, 12), fm, new THREE.Vector3(100, Y1, -12)]);
  ship.add(new THREE.LineSegments(wire, new THREE.LineBasicMaterial({ color: "#2a2a30" })));
  // hélices + gouvernail (la poupe sort de l'eau)
  const bronze = std({ color: "#b07a3a", metalness: 0.8, roughness: 0.35 });
  [[-128, -6.5, 0], [-124, -7.5, 6.5], [-124, -7.5, -6.5]].forEach(([x, y, z]) => { for (let b = 0; b < 3; b++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.4, 1.4), bronze); bl.position.set(x, y, z); bl.rotation.x = (b * Math.PI * 2) / 3; bl.translateY(1.6); ship.add(bl); } });
  const rud = new THREE.Mesh(new THREE.BoxGeometry(5, 12, 0.8), black); rud.position.set(-135.5, -4, 0); ship.add(rud);
  // passagers sur la poupe
  const pg = new THREE.CapsuleGeometry(0.32, 1.1, 3, 6), ppl = new THREE.InstancedMesh(pg, std({ roughness: 0.8 }), 420), mtx = new THREE.Matrix4(), cc = new THREE.Color();
  for (let i = 0; i < 420; i++) {
    const x = -132 + hash(i, 1) * 80, w = halfW(x) * 0.85, z = (hash(i, 2) * 2 - 1) * w, y = (x > -126 && x < -97 ? Y1 + 3 : Y1) + 0.87;
    mtx.makeTranslation(x, y, z); ppl.setMatrixAt(i, mtx);
    ppl.setColorAt(i, cc.set(["#2a2622", "#3a3230", "#1e2230", "#d8d2c4", "#5a3a2a", "#6a1e22"][Math.floor(hash(i, 3) * 6)]));
  }
  ship.add(ppl);
  // feux de pont
  const glow = radial([[0, "rgba(255,230,180,1)"], [0.25, "rgba(255,180,90,0.55)"], [1, "rgba(255,140,40,0)"]]);
  const lampM = new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  for (let i = 0; i < 26; i++) { const x = -125 + i * 9.5; for (const s of [-1, 1]) { const sp2 = new THREE.Sprite(lampM); sp2.position.set(x, Y1 + 3.6, s * halfW(x) * 0.95); sp2.scale.setScalar(st === "B" ? 3 : 5); ship.add(sp2); } }
  ship.updateMatrixWorld(true);

  // écume et reflets des lumières à la flottaison
  const puff = radial([[0, "rgba(255,255,255,0.9)"], [0.5, "rgba(230,240,255,0.35)"], [1, "rgba(255,255,255,0)"]]);
  const foamM = new THREE.MeshBasicMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0.8 });
  const sinT = Math.sin(TILT), cosT = Math.cos(TILT);
  for (let x = -60; x <= 135; x += 3.5) {
    const yl = (0 - SHIP_Y - x * sinT) / cosT; if (yl < Y0 || yl > Y1 + 8) continue;
    const yc = Math.min(yl, Y1);
    for (const s of [-1, 1]) {
      const p = new THREE.Vector3(x, yc, s * halfW(x) * keelK(yc)).applyMatrix4(ship.matrixWorld);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), foamM); m.position.set(p.x + (hash(x, s) - 0.5) * 3, 0.9, p.z + s * (1 + hash(x, 7) * 3));
      m.scale.set(10 + hash(x * 3, s) * 10, 1, 7 + hash(x * 5, s) * 6); root.add(m);
    }
  }

  // iceberg
  const ig = new THREE.IcosahedronGeometry(1, flat ? 2 : 5), ip = ig.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < ip.count; i++) { v.fromBufferAttribute(ip, i); const r = 1 + 0.22 * n2(v.x * 3 + 2, v.z * 3 - v.y * 2) + 0.08 * n2(v.y * 9, v.x * 8); v.multiplyScalar(r); if (v.y > 0.5) v.y += (v.y - 0.5) * 0.9 * (0.5 + 0.5 * Math.sin(v.x * 4)); ip.setXYZ(i, v.x, v.y, v.z); }
  ig.computeVertexNormals();
  const ice = new THREE.Mesh(ig, std({ color: "#e4f0ff", roughness: 0.5, emissive: "#3a5a8a", emissiveIntensity: 0.12 })); ice.scale.set(70, 62, 55); ice.position.set(-340, -8, -250); ice.rotation.y = 0.6; root.add(ice);

  // canots de sauvetage avec lanternes
  const boatM = std({ color: "#ece6d8", roughness: 0.6 }), inM = std({ color: "#6a4a30" }), headM = std({ color: "#2a2420" });
  const lan = radial([[0, "rgba(255,240,200,1)"], [0.2, "rgba(255,190,90,0.7)"], [1, "rgba(255,150,50,0)"]]);
  const BO = [[125, 58], [78, 82], [45, 48], [165, 22], [10, 75], [-35, 52], [110, -40], [-85, 72], [35, 118], [170, 85], [-140, 40], [-60, -50]];
  BO.forEach(([x, z], i) => {
    const b = new THREE.Group(); b.position.set(x, 0.2, z); b.rotation.y = hash(i, 4) * 3;
    const hullB = new THREE.Mesh(new THREE.CapsuleGeometry(1.2, 6, 4, 10).rotateZ(Math.PI / 2), boatM); hullB.scale.set(1, 0.55, 1); b.add(hullB);
    const inn = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.2, 1.7), inM); inn.position.y = 0.55; b.add(inn);
    for (let k = 0; k < 10; k++) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), headM); h.position.set(-2.6 + (k % 5) * 1.3, 1.05, k < 5 ? -0.45 : 0.45); b.add(h); }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lan, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.position.set(2.6, 2.2, 0); s.scale.setScalar(st === "B" ? 3 : 4.2); b.add(s);
    root.add(b);
  });

  // fusée de détresse : éclat + gerbe d'étincelles + traînée
  const flarePos = new THREE.Vector3(-100, 105, -60);
  const flare = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff2f6").multiplyScalar(4), fog: false })); flare.position.copy(flarePos); root.add(flare);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, "rgba(255,255,255,1)"], [0.12, "rgba(255,236,240,0.75)"], [0.45, "rgba(255,190,205,0.12)"], [1, "rgba(255,160,180,0)"]]), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.position.copy(flarePos); halo.scale.setScalar(st === "B" ? 34 : 48); root.add(halo);
  const spk: number[] = [];
  for (let i = 0; i < 700; i++) { const a = hash(i, 1) * Math.PI * 2, e = (hash(i, 2) - 0.35) * Math.PI, r = 18 + hash(i, 3) * 26, fall = hash(i, 4) * 28;
    spk.push(flarePos.x + Math.cos(a) * Math.cos(e) * r, flarePos.y + Math.sin(e) * r * 0.8 - fall - (r / 44) ** 2 * 18, flarePos.z + Math.sin(a) * Math.cos(e) * r); }
  const spg = new THREE.BufferGeometry(); spg.setAttribute("position", new THREE.Float32BufferAttribute(spk, 3));
  root.add(new THREE.Points(spg, new THREE.PointsMaterial({ color: new THREE.Color("#ffe6f0").multiplyScalar(2.5), size: 1.4, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  const trail: THREE.Vector3[] = []; for (let i = 0; i <= 30; i++) { const k = i / 30; trail.push(new THREE.Vector3(THREE.MathUtils.lerp(-40, flarePos.x, k) + Math.sin(k * 5) * 2, THREE.MathUtils.lerp(30, flarePos.y - 4, Math.sqrt(k)), THREE.MathUtils.lerp(0, flarePos.z, k))); }
  root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(trail), new THREE.LineBasicMaterial({ color: "#c8b8c8", transparent: true, opacity: 0.45 })));

  // vapeur des cheminées
  const steamM = new THREE.SpriteMaterial({ map: puff, color: "#9aa4b8", transparent: true, depthWrite: false, opacity: 0.35 });
  [36, 10].forEach((x, j) => { for (let k = 0; k < 6; k++) { const s = new THREE.Sprite(steamM); const p = new THREE.Vector3(x - k * 3.5, Y1 + 29 + k * 3.5, (hash(k, j) - 0.5) * 4).applyMatrix4(ship.matrixWorld); s.position.copy(p); s.scale.setScalar(6 + k * 2.2); root.add(s); } });

  // lumières
  root.add(new THREE.HemisphereLight(st === "A" ? "#6a80c8" : "#3a4a80", "#060a14", st === "A" ? 1.6 : st === "B" ? 1.9 : 0.9));
  const moon = new THREE.DirectionalLight(st === "C" ? "#7f9cff" : "#a8bcff", st === "B" ? 1.8 : 1.1); moon.position.set(-300, 400, -500); root.add(moon);
  const fl = new THREE.PointLight("#ffe0ee", st === "C" ? 9000 : 6000, 0, 2); fl.position.copy(flarePos); root.add(fl);
    return { root, flare, flarePos };
};

export const CAM = { A: { P: [205, 92, 125], T: [-45, 14, -25], fov: 40 }, B: { P: [195, 70, 120], T: [-45, 18, -25], fov: 40 }, C: { P: [178, 22, 100], T: [-45, 26, -30], fov: 42 } } as const;
