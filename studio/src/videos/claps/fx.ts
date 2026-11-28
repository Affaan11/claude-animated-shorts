// « Le Facteur » : petits détails animés ponctuels (jamais en boucle) — confettis, étincelles, feuilles, poussière, brillances.
// Tout est analytique (position = f(âge)) : une image donnée est toujours identique, quel que soit l'ordre de rendu.
import * as THREE from "three";
import { ctex, hash } from "./tex";

const starTex = () => ctex("fstar", 128, 128, (g) => { g.clearRect(0, 0, 128, 128); const gr = g.createRadialGradient(64, 64, 2, 64, 64, 60); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,250,220,0.8)"); gr.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = "#ffffff"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 9 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); });
const puffTex = () => ctex("fpuff", 128, 128, (g) => { g.clearRect(0, 0, 128, 128); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(235,225,205,0.75)"); gr.addColorStop(1, "rgba(235,225,205,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const COLS = ["#e8503a", "#f2c230", "#3e8ad8", "#2fae7a", "#e85a8a", "#a99af0", "#ffffff"];
const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

export class Fx3D {
  root = new THREE.Group(); private conf: THREE.InstancedMesh; private leaves: THREE.InstancedMesh; private stars: THREE.Sprite[] = []; private puffs: THREE.Sprite[] = []; private dash: THREE.Mesh[] = [];
  private d = new THREE.Object3D(); private nConf = 160; private nLeaf = 40;
  constructor() {
    this.conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.08), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5 }), this.nConf);
    const c = new THREE.Color(); for (let i = 0; i < this.nConf; i++) this.conf.setColorAt(i, c.set(COLS[i % COLS.length]));
    this.leaves = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 5).scale(1, 0.55, 1), new THREE.MeshStandardMaterial({ color: "#5f8f45", side: THREE.DoubleSide, roughness: 0.8 }), this.nLeaf);
    for (let i = 0; i < this.nLeaf; i++) this.leaves.setColorAt(i, c.set(i % 3 ? "#6a9a4a" : "#4f7a3a"));
    this.root.add(this.conf, this.leaves);
    for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.root.add(s); this.stars.push(s); }
    for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, fog: false })); this.root.add(s); this.puffs.push(s); }
    const dm = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthTest: false, fog: false });
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.09), dm); m.renderOrder = 11; this.root.add(m); this.dash.push(m); }
    this.reset();
  }
  reset() { this.conf.visible = false; this.leaves.visible = false; for (const s of [...this.stars, ...this.puffs, ...this.dash]) s.visible = false; }
  /** confettis : explosion à t0 au-dessus de o, retombée en ~2 s puis disparition */
  confetti(o: THREE.Vector3, age: number, spread = 1.6) { if (age < 0 || age > 2.4) return; this.conf.visible = true; const d = this.d;
    for (let i = 0; i < this.nConf; i++) { const a = hash(i, 1) * Math.PI * 2, r = spread * (0.3 + hash(i, 2)), up = 2.2 + hash(i, 3) * 1.6, tt = age;
      const drag = 1 - Math.exp(-tt * 2.2), x = Math.cos(a) * r * drag, z = Math.sin(a) * r * drag * 0.7, y = up * drag - 0.55 * Math.max(0, tt - 0.4) ** 1.2;
      d.position.set(o.x + x + Math.sin(tt * 6 + i) * 0.06, o.y + y, o.z + z); d.rotation.set(tt * (3 + hash(i, 4) * 6), tt * 4 + i, tt * 2); const k = age > 2.0 ? 1 - (age - 2.0) / 0.4 : 1; d.scale.setScalar(k); d.updateMatrix(); this.conf.setMatrixAt(i, d.matrix); }
    this.conf.instanceMatrix.needsUpdate = true; }
  /** feuilles qui volent hors d'un buisson */
  leafBurst(o: THREE.Vector3, age: number) { if (age < 0 || age > 1.6) return; this.leaves.visible = true; const d = this.d;
    for (let i = 0; i < this.nLeaf; i++) { const a = hash(i, 11) * Math.PI * 2, v = 1.2 + hash(i, 12) * 1.6, tt = age; d.position.set(o.x + Math.cos(a) * v * tt * 0.8, o.y + 0.4 + (2.2 * hash(i, 13)) * tt - 1.6 * tt * tt, o.z + Math.sin(a) * v * tt * 0.8);
      d.rotation.set(tt * 7 + i, tt * 5, tt * 3); d.scale.setScalar(1 - sm((age - 1.2) / 0.4)); d.updateMatrix(); this.leaves.setMatrixAt(i, d.matrix); }
    this.leaves.instanceMatrix.needsUpdate = true; }
  /** étincelles (étoiles qui scintillent) autour de o, pendant ~1,2 s */
  sparkle(o: THREE.Vector3, age: number, r = 0.5, n = 6, size = 0.22) { if (age < 0 || age > 1.3) return;
    for (let i = 0; i < Math.min(n, this.stars.length); i++) { const s = this.stars[i], ph = cl01((age - i * 0.1) / 0.6), k = Math.sin(ph * Math.PI); if (k <= 0) continue; s.visible = true;
      const a = hash(i, 21) * Math.PI * 2; s.position.set(o.x + Math.cos(a) * r * (0.5 + hash(i, 22) * 0.5), o.y + (hash(i, 23) - 0.3) * r, o.z + Math.sin(a) * r * 0.5); s.scale.setScalar(size * k); s.material.rotation = age * 2 + i; } }
  /** poussière soulevée (bouffées qui gonflent et s'effacent) */
  dust(o: THREE.Vector3, age: number, dir = new THREE.Vector3(-1, 0, 0), n = 6) { if (age < 0 || age > 1.4) return;
    for (let i = 0; i < Math.min(n, this.puffs.length); i++) { const s = this.puffs[i], a = age - i * 0.06; if (a < 0) continue; s.visible = true; const k = a / 1.4;
      s.position.set(o.x + dir.x * a * 1.2 + (hash(i, 31) - 0.5) * 0.8, o.y + 0.25 + a * 0.5, o.z + dir.z * a * 1.2 + (hash(i, 32) - 0.5) * 0.6); s.scale.setScalar(0.5 + k * 1.6); (s.material as THREE.SpriteMaterial).opacity = (1 - k) * 0.85; } }
  /** légers traits blancs (brillance / chaleur) au-dessus d'un point, face caméra */
  shine(o: THREE.Vector3, cam: THREE.Camera, k: number, t: number, wavy = false) { if (k <= 0.01) return; const n = wavy ? 5 : 7;
    for (let i = 0; i < n; i++) { const m = this.dash[i]; m.visible = true; m.quaternion.copy(cam.quaternion); const a = Math.PI / 2 + (i - (n - 1) / 2) * (wavy ? 0.28 : 0.35);
      const off = new THREE.Vector3(Math.cos(a) * 0.22, Math.sin(a) * 0.22 + (wavy ? 0.05 * Math.sin(t * 6 + i) : 0), 0).applyQuaternion(cam.quaternion);
      m.position.copy(o).add(off); m.rotation.z += a - Math.PI / 2 + (wavy ? 0.4 * Math.sin(t * 8 + i) : 0); m.scale.set(1, k * (0.8 + 0.3 * Math.sin(t * 9 + i)), 1); (m.material as THREE.MeshBasicMaterial).opacity = 0.85 * k; } }
}
const cl01 = (x: number) => Math.min(1, Math.max(0, x));
