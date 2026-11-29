// Les Dessins : personnages en blocs (repris du Dernier Appel) + crayon en main, bouche sans dents, mode « traits de crayon ».
// Le Monstre : personnages en blocs, version « montée en gamme » (col, ceinture, poches, semelles, casquette, radio modélisés).
// Personnages en blocs (style des références : jambes/torse/bras/tête cubiques aux arêtes adoucies, visage dessiné sur la face avant).
// Nouveaux designs, identité fixe d'un plan à l'autre. Unité interne : 1 « bloc » = 0,36 m (hauteur totale 5,2 blocs ≈ 1,87 m).
import * as THREE from "three";
import { premium } from "./premium";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, hash } from "./tex";

export type Expr = "smile" | "happy" | "neutral" | "sad" | "worried" | "angry" | "scared" | "shout" | "smug" | "focus" | "gummy"
  | "laugh" | "proud" | "shock" | "suspicious" | "susL" | "susR" | "sick" | "tired";
export type Spec = {
  name: string; skin: string; top: string; topDark: string; sleeve: string; pants: string; shoes: string;
  style: "hoodie" | "suit" | "plaid" | "tee" | "cardigan" | "dress" | "jacket" | "uniform" | "shirt"; radio?: boolean;
  inner?: string; hair: "messy" | "joel" | "short" | "long" | "bun" | "bald" | "cap" | "slick" | "curly" | "wavy" | "redcurl" | "blocky" | "mailcap" | "baby" | "buzz" | "blond"; hairCol: string; capCol?: string;
  beard?: string; mustache?: string; chain?: string; glasses?: boolean; backpack?: string; kid?: boolean; star?: string;
  helmet?: string; stripes?: string; headset?: boolean; scarf?: string; stubble?: string; grumpy?: boolean; belly?: number;
  eye?: string; bigBeard?: string; tinyMustache?: boolean; freckles?: boolean; noNose?: boolean; browCol?: string; tall?: number; baby?: boolean; number?: string; kind?: boolean; pj?: boolean; hat?: string;
};

export const CAST0: Record<string, Spec> = {
  hero: { name: "hero", skin: "#f1c7a0", top: "#f2b51c", topDark: "#c98f10", sleeve: "#f2b51c", pants: "#2c3140", shoes: "#e9e9e9", style: "jacket", inner: "#2c3140", hair: "messy", hairCol: "#2a1d16", kid: true },
  dad: { name: "dad", skin: "#f1c7a0", top: "#2d4f8c", topDark: "#1f3866", sleeve: "#2d4f8c", pants: "#4a505c", shoes: "#1a1a1a", style: "uniform", hair: "cap", hairCol: "#1d1712", capCol: "#23407a", mustache: "#2a1d16", radio: true },
  guard: { name: "guard", skin: "#e0ac80", top: "#2a3f6a", topDark: "#1c2c4e", sleeve: "#2a3f6a", pants: "#3b404c", shoes: "#151515", style: "uniform", hair: "cap", hairCol: "#2a1d16", capCol: "#1f3460", radio: true },
  guard2: { name: "guard2", skin: "#8a5a3c", top: "#2a3f6a", topDark: "#1c2c4e", sleeve: "#2a3f6a", pants: "#3b404c", shoes: "#151515", style: "uniform", hair: "cap", hairCol: "#111", capCol: "#1f3460", radio: true },
  pink: { name: "pink", skin: "#f5d0b0", top: "#ff3fa4", topDark: "#d02a82", sleeve: "#ff3fa4", pants: "#33405e", shoes: "#f4f4f4", style: "hoodie", hair: "long", hairCol: "#3a2416" },
  c1: { name: "c1", skin: "#e0ac80", top: "#f08a2a", topDark: "#c46a18", sleeve: "#f08a2a", pants: "#4a4a52", shoes: "#2a2a2a", style: "jacket", inner: "#f4f1ea", hair: "curly", hairCol: "#3a2a1e" },
  c2: { name: "c2", skin: "#7a4a2e", top: "#2fae7a", topDark: "#1f8a5c", sleeve: "#2fae7a", pants: "#2a3a6a", shoes: "#f4f4f4", style: "hoodie", backpack: "#2a2f3a", hair: "short", hairCol: "#111111" },
  c3: { name: "c3", skin: "#c98a5c", top: "#9aa4b2", topDark: "#788292", sleeve: "#9aa4b2", pants: "#3a3f4a", shoes: "#2a2a2a", style: "jacket", inner: "#c4283a", hair: "bald", hairCol: "#3a2a1e", beard: "#3a2a1e" },
  c4: { name: "c4", skin: "#f5d6bc", top: "#5b6fd8", topDark: "#3f50b0", sleeve: "#5b6fd8", pants: "#262a33", shoes: "#c4283a", style: "jacket", inner: "#f4f1ea", hair: "bun", hairCol: "#c08a3a" },
};

/** distribution du « Facteur » (Dans cette ville) : le fils roux, son sosie le facteur, le père chauve barbu, la mère, les familles-copies */
const HERO = { skin: "#f4c9a6", hair: "redcurl" as const, hairCol: "#c4562c", mustache: "#a8441c", tinyMustache: true, freckles: true, eye: "#4f7d3c" };
/** distribution des « Claps » : garçon roux sans moustache (tenue de jour / pyjama étoilé), parents, homme au chapeau, petite fille, figurants */
const KID = { skin: "#f4c9a6", hair: "blocky" as const, hairCol: "#c4682e", freckles: true, eye: "#4f7d3c", kid: true };
export const CLA: Record<string, Spec> = {
  hero: { name: "chero", ...KID, top: "#2f8a7a", topDark: "#226a5e", sleeve: "#2f8a7a", pants: "#3a4462", shoes: "#efe9df", style: "hoodie" },
  heroPJ: { name: "cheroPJ", ...KID, top: "#1c2552", topDark: "#141b3e", sleeve: "#1c2552", pants: "#1c2552", shoes: "#1c2552", style: "tee", pj: true },
  papa: { name: "cpapa", skin: "#eab896", hair: "short", hairCol: "#5a3a24", stubble: "#5a3a24", eye: "#4a3020", top: "#5a7aa0", topDark: "#44607e", sleeve: "#5a7aa0", pants: "#3a3e48", shoes: "#3a2a20", style: "shirt", tall: 1.08 },
  maman: { name: "cmaman", skin: "#f0c4a2", hair: "long", hairCol: "#a8441c", eye: "#4f7d3c", top: "#d8a84a", topDark: "#b88a30", sleeve: "#d8a84a", pants: "#4a4e64", shoes: "#efe9df", style: "cardigan", inner: "#f3e8d8" },
  chapeau: { name: "cchap", skin: "#e8b48c", hair: "short", hairCol: "#3a2a1e", mustache: "#3a2a1e", eye: "#3a2a1e", top: "#6a6e78", topDark: "#4a4e58", sleeve: "#6a6e78", pants: "#3a3e48", shoes: "#1a1a1e", style: "suit", hat: "#2a2a30", tall: 1.05 },
  fille: { name: "cfille", skin: "#f6d3b8", hair: "bun", hairCol: "#d8a650", eye: "#4a78a8", top: "#e85a8a", topDark: "#c0406a", sleeve: "#e85a8a", pants: "#e85a8a", shoes: "#f2efe8", style: "dress", kid: true },
  v1: { name: "cv1", skin: "#e8b48c", hair: "bun", hairCol: "#3a2416", top: "#e85a6a", topDark: "#c04050", sleeve: "#e85a6a", pants: "#3a4a6a", shoes: "#f2efe8", style: "cardigan", inner: "#fff4e0" },
  v2: { name: "cv2", skin: "#8a5a3c", hair: "short", hairCol: "#16120f", top: "#3e8ad8", topDark: "#2c6ab0", sleeve: "#3e8ad8", pants: "#2a2e36", shoes: "#1a1a1e", style: "jacket", inner: "#f4f1ea" },
  v3: { name: "cv3", skin: "#f2cbaa", hair: "slick", hairCol: "#c8c4bc", top: "#a99af0", topDark: "#8a7ad0", sleeve: "#a99af0", pants: "#4a4e64", shoes: "#3a2a20", style: "plaid", mustache: "#c8c4bc" },
  v4: { name: "cv4", skin: "#f6d3b8", hair: "long", hairCol: "#d8a650", top: "#2fae7a", topDark: "#1f8a5c", sleeve: "#2fae7a", pants: "#33405e", shoes: "#f4f4f4", style: "hoodie", kid: true },
  v5: { name: "cv5", skin: "#c98a5c", hair: "curly", hairCol: "#2a1d16", top: "#f2b632", topDark: "#c99020", sleeve: "#f2b632", pants: "#2a3a6a", shoes: "#e9e9e9", style: "tee", kid: true },
  v6: { name: "cv6", skin: "#f0c8a8", hair: "bald", hairCol: "#8a8680", top: "#7a8a9a", topDark: "#5a6a7a", sleeve: "#7a8a9a", pants: "#3a3f4a", shoes: "#2a1d16", style: "suit", glasses: true },
  v7: { name: "cv7", skin: "#9a6644", hair: "buzz", hairCol: "#16120f", top: "#e8803a", topDark: "#c0602a", sleeve: "#e8803a", pants: "#2a2e36", shoes: "#f2efe8", style: "tee" },
  v8: { name: "cv8", skin: "#f3cfb2", hair: "blond", hairCol: "#e0bf72", top: "#8fb4d4", topDark: "#6f94b4", sleeve: "#8fb4d4", pants: "#c8b48a", shoes: "#f2efe8", style: "tee" },
  mariee: { name: "cmariee", skin: "#f0c4a2", hair: "bun", hairCol: "#4a2c1c", top: "#fbf8f2", topDark: "#e8e2d6", sleeve: "#fbf8f2", pants: "#fbf8f2", shoes: "#fbf8f2", style: "dress" },
  marie: { name: "cmarie", skin: "#e2b28c", hair: "slick", hairCol: "#2a1d16", top: "#22252c", topDark: "#16181e", sleeve: "#22252c", pants: "#22252c", shoes: "#111", style: "suit", inner: "#ffffff" },
};
export const FAC: Record<string, Spec> = {
  hero: { name: "fhero", ...HERO, top: "#d9a441", topDark: "#b5832a", sleeve: "#d9a441", pants: "#4a5a78", shoes: "#efe9df", style: "tee", kid: true },
  facteur: { name: "ffact", ...HERO, kind: true, hair: "mailcap", capCol: "#3e5f86", top: "#3e5f86", topDark: "#2d4766", sleeve: "#3e5f86", pants: "#2d3a52", shoes: "#1a1a1e", style: "uniform", tall: 1.05 },
  pere: { name: "fpere", skin: "#e2b28c", hair: "bald", hairCol: "#1a1612", bigBeard: "#0d0b0a", browCol: "#0d0b0a", eye: "#4a3020", top: "#8a3b2e", topDark: "#6a2a20", sleeve: "#8a3b2e", pants: "#3a3e48", shoes: "#3a2a20", style: "plaid", tall: 1.16 },
  mere: { name: "fmere", skin: "#f0c4a2", hair: "long", hairCol: "#4a2c1c", eye: "#5a3a22", top: "#c9877a", topDark: "#a86a5e", sleeve: "#c9877a", pants: "#4a4e64", shoes: "#efe9df", style: "cardigan", inner: "#f3e8d8" },
  mereRobe: { name: "fmereR", skin: "#f0c4a2", hair: "long", hairCol: "#4a2c1c", eye: "#5a3a22", top: "#c23a44", topDark: "#9a2a34", sleeve: "#c23a44", pants: "#c23a44", shoes: "#c23a44", style: "dress" },
  blondP: { name: "fblondP", skin: "#f3cfb2", hair: "blond", hairCol: "#e0bf72", eye: "#4a78a8", top: "#8fb4d4", topDark: "#6f94b4", sleeve: "#8fb4d4", pants: "#c8b48a", shoes: "#f2efe8", style: "tee" },
  blondF: { name: "fblondF", skin: "#f3cfb2", hair: "blond", hairCol: "#e0bf72", eye: "#4a78a8", top: "#8fb4d4", topDark: "#6f94b4", sleeve: "#8fb4d4", pants: "#c8b48a", shoes: "#f2efe8", style: "tee", kid: true },
  ballP: { name: "fballP", skin: "#9a6644", hair: "buzz", hairCol: "#16120f", eye: "#2a1a10", top: "#1e1e22", topDark: "#c9a24a", sleeve: "#1e1e22", pants: "#1e1e22", shoes: "#f2efe8", style: "tee", number: "8" },
  ballF: { name: "fballF", skin: "#9a6644", hair: "buzz", hairCol: "#16120f", eye: "#2a1a10", top: "#1e1e22", topDark: "#c9a24a", sleeve: "#1e1e22", pants: "#1e1e22", shoes: "#f2efe8", style: "tee", number: "8", kid: true },
  vertP: { name: "fvertP", skin: "#efc8a8", hair: "short", hairCol: "#5a3a24", glasses: true, eye: "#5a3a22", top: "#5f8a52", topDark: "#4a6e40", sleeve: "#5f8a52", pants: "#5a4e44", shoes: "#3a2a20", style: "tee" },
  vertF: { name: "fvertF", skin: "#efc8a8", hair: "short", hairCol: "#5a3a24", glasses: true, eye: "#5a3a22", top: "#5f8a52", topDark: "#4a6e40", sleeve: "#5f8a52", pants: "#5a4e44", shoes: "#3a2a20", style: "tee", kid: true },
  jum1: { name: "fjum1", ...HERO, top: "#4f9a94", topDark: "#3a7a74", sleeve: "#4f9a94", pants: "#3a4258", shoes: "#efe9df", style: "tee", kid: true },
  jum2: { name: "fjum2", ...HERO, top: "#4f9a94", topDark: "#3a7a74", sleeve: "#4f9a94", pants: "#3a4258", shoes: "#efe9df", style: "tee", kid: true },
  face: { name: "fface", ...HERO, top: "#b8563f", topDark: "#94402e", sleeve: "#b8563f", pants: "#33384a", shoes: "#efe9df", style: "hoodie", kid: true },
  v1: { name: "fv1", skin: "#e8b48c", hair: "bun", hairCol: "#3a2416", top: "#e85a6a", topDark: "#c04050", sleeve: "#e85a6a", pants: "#3a4a6a", shoes: "#f2efe8", style: "cardigan", inner: "#fff4e0" },
  v2: { name: "fv2", skin: "#8a5a3c", hair: "short", hairCol: "#16120f", top: "#3e8ad8", topDark: "#2c6ab0", sleeve: "#3e8ad8", pants: "#2a2e36", shoes: "#1a1a1e", style: "jacket", inner: "#f4f1ea" },
  v3: { name: "fv3", skin: "#f2cbaa", hair: "slick", hairCol: "#c8c4bc", top: "#a99af0", topDark: "#8a7ad0", sleeve: "#a99af0", pants: "#4a4e64", shoes: "#3a2a20", style: "plaid", mustache: "#c8c4bc" },
  v4: { name: "fv4", skin: "#f6d3b8", hair: "long", hairCol: "#d8a650", top: "#2fae7a", topDark: "#1f8a5c", sleeve: "#2fae7a", pants: "#33405e", shoes: "#f4f4f4", style: "hoodie", kid: true },
  v5: { name: "fv5", skin: "#c98a5c", hair: "curly", hairCol: "#2a1d16", top: "#f2b632", topDark: "#c99020", sleeve: "#f2b632", pants: "#2a3a6a", shoes: "#e9e9e9", style: "tee", kid: true },
  v6: { name: "fv6", skin: "#f0c8a8", hair: "bald", hairCol: "#8a8680", top: "#7a8a9a", topDark: "#5a6a7a", sleeve: "#7a8a9a", pants: "#3a3f4a", shoes: "#2a1d16", style: "suit", glasses: true },
  bebe: { name: "fbebe", ...HERO, hair: "baby", top: "#e6d6ae", topDark: "#cbb98e", sleeve: "#e6d6ae", pants: "#e6d6ae", shoes: "#e6d6ae", style: "tee", kid: true, baby: true },
};

/** distribution des Dessins (ville joyeuse, couleurs vives) */
export const CAST: Record<string, Spec> = {
  hero: { name: "hero", skin: "#f7d6bd", top: "#f2b51c", topDark: "#c98f10", sleeve: "#f2b51c", pants: "#34508a", shoes: "#e9e9e9", style: "hoodie", hair: "messy", hairCol: "#6b4426", kid: true },
  ami: { name: "ami", skin: "#f5d0b0", top: "#2fae7a", topDark: "#1f8a5c", sleeve: "#2fae7a", pants: "#2a3a6a", shoes: "#f4f4f4", style: "hoodie", hair: "curly", hairCol: "#d8a650", kid: true, backpack: "#c4283a" },
  jaden: { name: "jaden", skin: "#f6d3b8", top: "#d8342c", topDark: "#a82620", sleeve: "#d8342c", pants: "#262a33", shoes: "#f4f4f4", style: "jacket", inner: "#f4f1ea", hair: "cap", hairCol: "#2a1d16", capCol: "#2a5cb8", kid: true },
  k1: { name: "k1", skin: "#f7d6bd", top: "#5b6fd8", topDark: "#3f50b0", sleeve: "#5b6fd8", pants: "#262a33", shoes: "#f4f4f4", style: "hoodie", hair: "short", hairCol: "#1d1712", kid: true, backpack: "#2fae7a" },
  k2: { name: "k2", skin: "#f5d0b0", top: "#f08a2a", topDark: "#c46a18", sleeve: "#f08a2a", pants: "#33405e", shoes: "#2a2a2a", style: "jacket", inner: "#f4f1ea", hair: "long", hairCol: "#3a2416", kid: true },
  k3: { name: "k3", skin: "#f2cbaa", top: "#e8c840", topDark: "#c4a420", sleeve: "#e8c840", pants: "#3a3f4a", shoes: "#c4283a", style: "tee", star: "#d8342c", hair: "bun", hairCol: "#c08a3a", kid: true },
  k4: { name: "k4", skin: "#f6d3b8", top: "#9a5ad8", topDark: "#7a40b0", sleeve: "#9a5ad8", pants: "#2a2e36", shoes: "#f4f4f4", style: "hoodie", hair: "messy", hairCol: "#2a1d16", kid: true },
  k5: { name: "k5", skin: "#f7d6bd", top: "#2ab4d8", topDark: "#1a8aac", sleeve: "#2ab4d8", pants: "#3a3f4a", shoes: "#2a2a2a", style: "tee", star: "#f4f4f4", hair: "curly", hairCol: "#5a3a22", kid: true },
  k6: { name: "k6", skin: "#f5d2b6", top: "#ff5fa4", topDark: "#d03a82", sleeve: "#ff5fa4", pants: "#33405e", shoes: "#f4f4f4", style: "hoodie", hair: "long", hairCol: "#c8a060", kid: true },
  k7: { name: "k7", skin: "#f6d3b8", top: "#e84a3a", topDark: "#b83a2a", sleeve: "#e84a3a", pants: "#2a3a6a", shoes: "#f4f4f4", style: "tee", star: "#ffffff", hair: "short", hairCol: "#c8a060", kid: true },
  k8: { name: "k8", skin: "#f5d0b0", top: "#40c8a0", topDark: "#2a9a78", sleeve: "#40c8a0", pants: "#33405e", shoes: "#2a2a2a", style: "cardigan", inner: "#f4f1ea", hair: "bun", hairCol: "#2a1d16", kid: true },
  prof: { name: "prof", skin: "#f6d3b8", top: "#2a8a8a", topDark: "#1c6666", sleeve: "#2a8a8a", pants: "#3a3f4a", shoes: "#5a2a24", style: "cardigan", inner: "#f4ecdc", hair: "bun", hairCol: "#8a5a32", glasses: true },
  girl: { name: "girl", skin: "#f8dcc6", top: "#ff8ec2", topDark: "#e46aa4", sleeve: "#ff8ec2", pants: "#ff8ec2", shoes: "#f4f4f4", style: "dress", hair: "long", hairCol: "#b8562a", kid: true },
  dir: { name: "dir", skin: "#f0c8a8", top: "#4a4f5c", topDark: "#363a44", sleeve: "#4a4f5c", pants: "#363a44", shoes: "#1a1a1a", style: "suit", hair: "bald", hairCol: "#8a8680", mustache: "#6a6660", glasses: true },
  boy: { name: "boy", skin: "#f7d6bd", top: "#3d6fb8", topDark: "#2c5490", sleeve: "#3d6fb8", pants: "#2c3140", shoes: "#e9e9e9", style: "tee", star: "#f2c230", hair: "short", hairCol: "#d8b060", kid: true },
  t1: { name: "t1", skin: "#f4cfb0", top: "#c4283a", topDark: "#9a1e2c", sleeve: "#c4283a", pants: "#2c3140", shoes: "#2a1d16", style: "jacket", inner: "#f4f1ea", hair: "short", hairCol: "#3b2a1e" },
  t2: { name: "t2", skin: "#f6d3b8", top: "#e8c840", topDark: "#c4a420", sleeve: "#e8c840", pants: "#33405e", shoes: "#f4f4f4", style: "cardigan", inner: "#f4f1ea", hair: "long", hairCol: "#2a1d16" },
  t3: { name: "t3", skin: "#f2cbaa", top: "#2a5cb8", topDark: "#1c4490", sleeve: "#2a5cb8", pants: "#3a3f4a", shoes: "#111111", style: "plaid", hair: "curly", hairCol: "#6b4426", beard: "#6b4426" },
  // « Le Nom qui rapporte »
  bart: { name: "bart", skin: "#f6d0b0", top: "#2fae7a", topDark: "#1f8a5c", sleeve: "#2fae7a", pants: "#2a3a6a", shoes: "#ffffff", style: "hoodie", hair: "curly", hairCol: "#c8582a", kid: true },
  maman: { name: "maman", skin: "#e8b890", top: "#ff8a3a", topDark: "#d86a1a", sleeve: "#ff8a3a", pants: "#33405e", shoes: "#f4f4f4", style: "cardigan", inner: "#fff4e0", hair: "long", hairCol: "#2a1d16" },
  pardon: { name: "pardon", skin: "#e8b890", top: "#ff6ab0", topDark: "#e04a90", sleeve: "#ff6ab0", pants: "#ff6ab0", shoes: "#ffffff", style: "dress", hair: "bun", hairCol: "#2a1d16", kid: true },
  chauffeur: { name: "chauffeur", skin: "#c98a5c", top: "#2ac8c0", topDark: "#1a9a94", sleeve: "#2ac8c0", pants: "#2a3a4a", shoes: "#111111", style: "uniform", hair: "cap", hairCol: "#111111", capCol: "#16202c", mustache: "#111111" },
  lamonnaie: { name: "lamonnaie", skin: "#f4cfb0", top: "#6a2a98", topDark: "#4a1a70", sleeve: "#6a2a98", pants: "#2a1a3a", shoes: "#111111", style: "suit", hair: "slick", hairCol: "#2a1d16", mustache: "#2a1d16", chain: "#f2c230", glasses: true },
  maire2: { name: "maire2", skin: "#e0ac80", top: "#2a5cb8", topDark: "#1c4490", sleeve: "#2a5cb8", pants: "#2a3a4a", shoes: "#111111", style: "suit", hair: "bald", hairCol: "#8a8680", beard: "#8a8680" },
  employe: { name: "employe", skin: "#f2cbaa", top: "#f4f0e8", topDark: "#d8d4cc", sleeve: "#f4f0e8", pants: "#3a3f4a", shoes: "#2a1d16", style: "cardigan", inner: "#9ae0c8", hair: "bun", hairCol: "#8a5a32", glasses: true },
  // « Les Mots Gentils » : grand-mère géante, voisin minuscule, maire, boulanger, factrice
  mamie: { name: "mamie", skin: "#f6d3b8", top: "#ff7aa8", topDark: "#d85a88", sleeve: "#ff7aa8", pants: "#7a5ad8", shoes: "#f4f4f4", style: "cardigan", inner: "#fff4e0", hair: "bun", hairCol: "#e8e4e0", glasses: true },
  voisin: { name: "voisin", skin: "#f0c8a8", top: "#8a6a3a", topDark: "#6a4e2a", sleeve: "#8a6a3a", pants: "#3a3f4a", shoes: "#2a1d16", style: "plaid", hair: "bald", hairCol: "#9a9690", mustache: "#9a9690" },
  maire: { name: "maire", skin: "#f4cfb0", top: "#1f2f5a", topDark: "#16223f", sleeve: "#1f2f5a", pants: "#1f2f5a", shoes: "#111111", style: "suit", hair: "slick", hairCol: "#c8c4bc", mustache: "#c8c4bc", chain: "#f2c230" },
  boulanger: { name: "boulanger", skin: "#f2cbaa", top: "#f8f6f0", topDark: "#d8d4cc", sleeve: "#f8f6f0", pants: "#4a5a7a", shoes: "#2a2a2a", style: "tee", hair: "short", hairCol: "#2a1d16", mustache: "#2a1d16" },
  factrice: { name: "factrice", skin: "#e8b890", top: "#2a5cb8", topDark: "#1c4490", sleeve: "#2a5cb8", pants: "#2a3a6a", shoes: "#111111", style: "uniform", hair: "cap", hairCol: "#3a2416", capCol: "#f2c230" },
  // « Tu as tort » : Joël (d'après l'avatar fourni : chemise blanche, barbe de trois jours, sourcils froncés), sa mère,
  // Madame Contraire (championne), présentateur météo, facteur
  joel: { name: "nar", skin: "#eab88c", top: "#2f6fd6", topDark: "#2456a8", sleeve: "#2f6fd6", pants: "#17171b", shoes: "#111114", style: "shirt", hair: "wavy", hairCol: "#2e1a0e", grumpy: true },   // Les Ombres : narrateur d'après la référence utilisateur (coupe ondulée brune, sourcils froncés), chemise bleue
  hutt: { name: "hutt", skin: "#ecc19c", top: "#f6f6f4", topDark: "#d4d4d2", sleeve: "#f6f6f4", pants: "#17171b", shoes: "#111114", style: "shirt", hair: "joel", hairCol: "#1e140e", stubble: "#3a2a1e", grumpy: true },
  doc: { name: "doc", skin: "#f0c8a8", top: "#f8f8f6", topDark: "#dcdcd8", sleeve: "#f8f8f6", pants: "#2a3a5a", shoes: "#1a1a1a", style: "jacket", hair: "short", hairCol: "#6a5a4a", glasses: true },
  mere: { name: "mere", skin: "#f2c8a4", top: "#2ab4a0", topDark: "#1a8a7a", sleeve: "#2ab4a0", pants: "#3a3f5a", shoes: "#f4f4f4", style: "cardigan", inner: "#fff4e0", hair: "bun", hairCol: "#9a948c" },
  contraire: { name: "contraire", skin: "#f4d0b4", top: "#6a2a98", topDark: "#4a1a70", sleeve: "#6a2a98", pants: "#2a1a3a", shoes: "#c4283a", style: "cardigan", inner: "#f4ecdc", hair: "bun", hairCol: "#ecebe8", glasses: true, scarf: "#c4283a" },
  meteo: { name: "meteo", skin: "#f2cbaa", top: "#2a5cb8", topDark: "#1c4490", sleeve: "#2a5cb8", pants: "#1c2440", shoes: "#111111", style: "suit", hair: "slick", hairCol: "#c89a50" },
  facteur: { name: "facteur", skin: "#c98a5c", top: "#2a5cb8", topDark: "#1c4490", sleeve: "#2a5cb8", pants: "#2a3a6a", shoes: "#111111", style: "uniform", hair: "cap", hairCol: "#1d1712", capCol: "#f2c230", mustache: "#1d1712" },
};

const mats = new Map<string, THREE.MeshPhysicalMaterial>();
const SKINS = new Set<string>(); // couleurs de peau : faux SSS (bords chauds)
const fabric = () => ctex("fabric", 128, 128, (g) => { g.fillStyle = "#f2f2f2"; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) { g.fillStyle = `rgba(0,0,0,${0.03 + hash(y, 1) * 0.04})`; g.fillRect(0, y, 128, 1); }
  for (let x = 0; x < 128; x += 2) { g.fillStyle = `rgba(255,255,255,${0.03 + hash(x, 2) * 0.05})`; g.fillRect(x, 0, 1, 128); }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${hash(i, 3) * 0.06})`; g.fillRect(hash(i, 4) * 128, hash(i, 5) * 128, 3, 3); } }, true);
/** pyjama bleu nuit : petites étoiles jaunes et croissants de lune blancs */
const pjDraw = (g: CanvasRenderingContext2D, W: number) => { g.fillStyle = "#1c2552"; g.fillRect(0, 0, W, W);
  const n = Math.round(W / 64);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const x = (c + 0.5 + (r % 2) * 0.5) * (W / n) + (hash(r * 13 + c, 7) - 0.5) * 10, y = (r + 0.5) * (W / n) + (hash(r * 13 + c, 8) - 0.5) * 10, sz = W / n * 0.22;
    if ((r + c) % 2) { g.fillStyle = "#f2c23a"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? sz * 0.42 : sz; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
    else { g.fillStyle = "#f4f2ea"; g.beginPath(); g.arc(x, y, sz * 0.85, 0, 7); g.fill(); g.fillStyle = "#1c2552"; g.beginPath(); g.arc(x + sz * 0.4, y - sz * 0.25, sz * 0.75, 0, 7); g.fill(); } } };
const pjTex = () => ctex("pyjama", 256, 256, (g) => pjDraw(g, 256), true);
const refl = (c: string) => mat(c, { map: null, bumpMap: null, sheen: 0, roughness: 0.25, metalness: 0.3, emissive: c, emissiveIntensity: 0.35 }, "refl");
const mat = (col: string, extra: THREE.MeshPhysicalMaterialParameters = {}, key = "") => {
  const k = col + key; let m = mats.get(k);
  if (!m) { const fb = extra.metalness ? undefined : fabric(); m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.6, metalness: 0, map: fb, bumpMap: fb, bumpScale: 2.5, sheen: 0.7, sheenRoughness: 0.45, sheenColor: new THREE.Color(col).lerp(new THREE.Color("#ffffff"), 0.5), ...extra }); mats.set(k, m); }
  premium(m, { grad: 0.2, sss: SKINS.has(col) ? 0.55 : 0 });
  return m;
};
const geos = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.12) => { const k = `${w}_${h}_${d}_${r}`; let g = geos.get(k); if (!g) { g = new RoundedBoxGeometry(w, h, d, 2, r); geos.set(k, g); } return g; };
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };

const hatchTex = () => ctex("hatch", 128, 128, (g) => { g.fillStyle = "#f6f4ee"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "rgba(40,40,48,0.35)"; g.lineWidth = 1.5;
  for (let i = -128; i < 256; i += 9) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); } }, true);
/** visage (fond transparent), version « Le Facteur » : yeux à iris + reflets, paupières, sourcils épais, petit nez, bouches expressives */
export const faceTex = (s: Spec, e: Expr, blink = false) => ctex(`face_${s.name}_${e}${blink ? "_b" : ""}`, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const ink = "#1d140f", ey = 108, lx = 84, rx = 172, skin = s.skin, iris = s.eye ?? "#6a4428";
  const mouthY = s.bigBeard ? 186 : 178;
  if (s.beard && !s.bigBeard) { g.fillStyle = s.beard; g.beginPath(); g.moveTo(20, 140); g.lineTo(236, 140); g.lineTo(236, 256); g.lineTo(20, 256); g.fill(); }
  if (s.bigBeard) { // barbe noire : masse dense qui mange le bas du visage, bouche dégagée
    g.fillStyle = s.bigBeard; g.beginPath(); g.moveTo(0, 118); g.quadraticCurveTo(30, 150, 70, 150); g.quadraticCurveTo(128, 136, 186, 150); g.quadraticCurveTo(226, 150, 256, 118); g.lineTo(256, 256); g.lineTo(0, 256); g.fill();
    for (let i = 0; i < 900; i++) { const x = hash(i, 21) * 256, y = 140 + hash(i, 22) * 116; g.strokeStyle = `rgba(${hash(i, 23) < 0.5 ? "255,255,255,0.07" : "0,0,0,0.25"})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash(i, 24) - 0.5) * 6, y + 8 + hash(i, 25) * 8); g.stroke(); } }
  const shut = blink || ["happy", "laugh", "proud"].includes(e);
  const big = e === "shock" ? 1.32 : e === "scared" ? 1.18 : 1;
  const lid = ({ suspicious: 0.5, susL: 0.5, susR: 0.5, smug: 0.42, focus: 0.38, sick: 0.55, sad: 0.25, angry: 0.22, tired: 0.6 } as Record<string, number>)[e] ?? 0.08;
  const look = e === "susL" ? -9 : e === "susR" || e === "suspicious" ? 9 : 0, pr = e === "shock" || e === "scared" ? 0.55 : 1;
  const eye = (x: number) => {
    const ex = 21 * big, eyy = 25 * big;
    if (shut) { g.strokeStyle = ink; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); if (e === "laugh") { g.moveTo(x - 16, ey - 8); g.lineTo(x + 2 * Math.sign(128 - x) * 7, ey + 2); g.lineTo(x - 16, ey + 12); } else g.arc(x, ey + 10, 17, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
    g.save(); g.beginPath(); g.ellipse(x, ey, ex, eyy, 0, 0, 7); g.fillStyle = "#fbf8f2"; g.fill(); g.clip();
    g.fillStyle = "rgba(120,90,80,0.18)"; g.fillRect(x - ex, ey - eyy, ex * 2, eyy * 0.5);
    const ix = x + look, iy = ey + 3;
    g.fillStyle = iris; g.beginPath(); g.arc(ix, iy, 14.5 * pr + 2, 0, 7); g.fill();
    const gr = g.createRadialGradient(ix, iy + 4, 2, ix, iy, 15); gr.addColorStop(0, "rgba(255,230,180,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0.25)"); g.fillStyle = gr; g.beginPath(); g.arc(ix, iy, 14.5 * pr + 2, 0, 7); g.fill();
    g.fillStyle = "#0e0a08"; g.beginPath(); g.arc(ix, iy, 8 * pr + 1, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(ix + 5, iy - 6, 4.5, 0, 7); g.fill(); g.beginPath(); g.arc(ix - 5, iy + 6, 2, 0, 7); g.fill();
    if (lid > 0.1) { g.fillStyle = skin; g.fillRect(x - ex - 2, ey - eyy - 2, ex * 2 + 4, eyy * 2 * lid + 2); g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x - ex, ey - eyy + eyy * 2 * lid); g.lineTo(x + ex, ey - eyy + eyy * 2 * lid); g.stroke(); }
    g.restore();
    g.strokeStyle = ink; g.lineWidth = 4.5; g.beginPath(); g.ellipse(x, ey, ex, eyy, 0, 0, 7); g.stroke();
    if (lid <= 0.1) { g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.ellipse(x, ey, ex + 1, eyy + 1, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
  };
  eye(lx); eye(rx);
  // sourcils (épais, arrondis) : [inclinaison, hauteur] par expression
  const bc = s.browCol ?? (s.hair === "bald" ? (s.bigBeard ?? ink) : s.hairCol);
  const B: Record<string, [number, number, number?, number?]> = { neutral: [0, 0], smile: [-2, -2], happy: [-4, -6], laugh: [-4, -8], proud: [-2, -6], sad: [10, -4], worried: [11, -6], scared: [9, -12], shock: [3, -20],
    angry: [-12, 6], focus: [-9, 4], suspicious: [-10, 4, 6, -8], susL: [-10, 4, 6, -8], susR: [-10, 4, 6, -8], smug: [0, 0, -4, -6], sick: [8, 0], shout: [-10, 2], gummy: [-3, -4], tired: [4, 2] };
  const [tilt, dy, tilt2, dy2] = B[e] ?? [0, 0];
  const brow = (x: number, side: number, t: number, d: number) => { const y = ey - 42 + d; g.strokeStyle = bc; g.lineCap = "round"; g.lineWidth = 13;
    g.beginPath(); g.moveTo(x - 20 * side, y + t * 0.2 * -1 - 2); g.quadraticCurveTo(x, y - 7 - t * 0.1, x + 20 * side, y + t); g.stroke(); };
  brow(lx, -1, tilt, dy); brow(rx, 1, tilt2 ?? tilt, dy2 ?? dy);
  // nez : petite forme ombrée
  if (!s.noNose) { g.fillStyle = "rgba(150,70,50,0.22)"; g.beginPath(); g.ellipse(128, ey + 40, 13, 9, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(90,40,30,0.55)"; g.lineWidth = 3.5; g.beginPath(); g.arc(128, ey + 36, 11, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(124, ey + 34, 3, 0, 7); g.fill(); }
  // bouche
  g.strokeStyle = ink; g.lineWidth = 7; g.lineCap = "round";
  const open = (w: number, h: number, teeth = true, oy = 0) => { const y = mouthY + oy; g.fillStyle = "#4a1414"; g.beginPath(); g.moveTo(128 - w, y); g.quadraticCurveTo(128, y - h * 0.15, 128 + w, y); g.quadraticCurveTo(128, y + h * 1.5, 128 - w, y); g.fill();
    g.save(); g.clip(); if (teeth) { g.fillStyle = "#fbf7ee"; g.fillRect(128 - w, y - 4, w * 2, 9); } g.fillStyle = "#e26a74"; g.beginPath(); g.ellipse(128, y + h * 1.05, w * 0.6, h * 0.42, 0, 0, 7); g.fill(); g.restore();
    g.lineWidth = 5; g.beginPath(); g.moveTo(128 - w, y); g.quadraticCurveTo(128, y - h * 0.15, 128 + w, y); g.quadraticCurveTo(128, y + h * 1.5, 128 - w, y); g.stroke(); };
  if (e === "smile") { g.beginPath(); g.moveTo(102, mouthY - 4); g.quadraticCurveTo(128, mouthY + 16, 154, mouthY - 4); g.stroke(); }
  else if (e === "proud") { g.beginPath(); g.moveTo(100, mouthY - 6); g.quadraticCurveTo(128, mouthY + 18, 156, mouthY - 6); g.stroke(); }
  else if (e === "happy") open(30, 20);
  else if (e === "laugh") open(36, 30);
  else if (e === "gummy") open(36, 24);
  else if (e === "shout") open(30, 34, true, -4);
  else if (e === "neutral" || e === "focus" || e === "tired") { g.beginPath(); g.moveTo(110, mouthY); g.lineTo(146, mouthY); g.stroke(); }
  else if (e === "suspicious" || e === "susL" || e === "susR") { g.beginPath(); g.moveTo(108, mouthY + 2); g.quadraticCurveTo(126, mouthY - 2, 146, mouthY - 6); g.stroke(); }
  else if (e === "smug") { g.beginPath(); g.moveTo(106, mouthY); g.quadraticCurveTo(132, mouthY + 6, 152, mouthY - 10); g.stroke(); }
  else if (e === "sad" || e === "angry") { g.beginPath(); g.moveTo(106, mouthY + 8); g.quadraticCurveTo(128, mouthY - 10, 150, mouthY + 8); g.stroke(); }
  else if (e === "worried" || e === "sick") { g.lineWidth = 6; g.beginPath(); g.moveTo(104, mouthY + 4); g.quadraticCurveTo(116, mouthY - 6, 128, mouthY + 2); g.quadraticCurveTo(140, mouthY + 8, 152, mouthY - 2); g.stroke(); }
  else if (e === "scared") open(13, 14, false, 2);
  else if (e === "shock") { g.fillStyle = "#4a1414"; g.beginPath(); g.ellipse(128, mouthY + 8, 17, 24, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = "#e26a74"; g.beginPath(); g.ellipse(128, mouthY + 22, 10, 7, 0, 0, 7); g.fill(); }
  if (s.mustache) { const tiny = s.tinyMustache, w = tiny ? 15 : 22, h = tiny ? 6.5 : 9, y = mouthY - (tiny ? 13 : 16);
    g.fillStyle = s.mustache; g.beginPath(); g.ellipse(128 - w * 0.9, y, w, h, -0.25, 0, 7); g.ellipse(128 + w * 0.9, y, w, h, 0.25, 0, 7); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 1.5; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(128 + i * w * 0.32, y - h * 0.6); g.lineTo(128 + i * w * 0.36, y + h * 0.7); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,0.2)"; g.beginPath(); g.ellipse(128 - w * 0.8, y - h * 0.35, w * 0.5, h * 0.25, -0.2, 0, 7); g.ellipse(128 + w * 0.8, y - h * 0.35, w * 0.5, h * 0.25, 0.2, 0, 7); g.fill(); }
  if (s.freckles) { g.fillStyle = "rgba(170,90,50,0.45)"; for (let i = 0; i < 18; i++) { const sx = i < 9 ? 52 : 204, x = sx + (hash(i, 31) - 0.5) * 34, y = 146 + (hash(i, 32) - 0.5) * 18; g.beginPath(); g.arc(x, y, 2 + hash(i, 33) * 1.6, 0, 7); g.fill(); } }
  if (s.glasses) { g.strokeStyle = "#2a1e18"; g.lineWidth = 7; g.beginPath(); g.roundRect(52, ey - 30, 64, 58, 14); g.roundRect(140, ey - 30, 64, 58, 14); g.moveTo(116, ey - 8); g.quadraticCurveTo(128, ey - 16, 140, ey - 8); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(60, ey - 22); g.lineTo(80, ey - 22); g.lineTo(66, ey + 20); g.lineTo(58, ey + 20); g.fill(); g.beginPath(); g.moveTo(148, ey - 22); g.lineTo(168, ey - 22); g.lineTo(154, ey + 20); g.lineTo(146, ey + 20); g.fill(); }
  const blush = ["smile", "happy", "laugh", "proud", "gummy"].includes(e) ? 0.3 : e === "sick" ? 0.45 : 0.12;
  g.fillStyle = e === "sick" ? `rgba(230,80,70,${blush})` : `rgba(235,110,100,${blush})`; g.beginPath(); g.ellipse(54, 150, 18, 11, 0, 0, 7); g.ellipse(202, 150, 18, 11, 0, 0, 7); g.fill();
  if (e === "sick") { g.fillStyle = "rgba(120,170,90,0.18)"; g.fillRect(30, 60, 196, 70); }
});

/** devant du torse : capuche + poche, costume + chemise, carreaux, t-shirt étoile, gilet, robe */
const torsoTex = (s: Spec) => ctex(`torso_${s.name}`, 256, 256, (g) => {
  g.fillStyle = s.top; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${hash(i, 1) < 0.5 ? "0,0,0" : "255,255,255"},0.04)`; g.fillRect(hash(i, 2) * 256, hash(i, 3) * 256, 3, 3); }
  if (s.style === "hoodie") { g.fillStyle = s.topDark; g.beginPath(); g.roundRect(48, 150, 160, 80, 14); g.fill(); g.fillStyle = s.top; g.fillRect(60, 162, 136, 60);
    g.strokeStyle = "#f4f4f4"; g.lineWidth = 6; g.beginPath(); g.moveTo(104, 0); g.lineTo(100, 80); g.moveTo(152, 0); g.lineTo(156, 80); g.stroke();
    g.fillStyle = s.topDark; g.fillRect(0, 0, 256, 20); }
  if (s.style === "suit" || s.style === "jacket") { const inner = s.inner ?? "#fff"; g.fillStyle = inner; g.beginPath(); g.moveTo(84, 0); g.lineTo(172, 0); g.lineTo(128, s.style === "suit" ? 150 : 256); g.fill();
    if (s.style === "suit") { g.fillStyle = s.name === "rich1" ? "#f2c230" : "#1a1a1a"; g.beginPath(); g.moveTo(120, 20); g.lineTo(136, 20); g.lineTo(140, 130); g.lineTo(128, 146); g.lineTo(116, 130); g.fill(); }
    g.fillStyle = s.topDark; g.beginPath(); g.moveTo(84, 0); g.lineTo(108, 100); g.lineTo(96, 110); g.lineTo(62, 0); g.fill(); g.beginPath(); g.moveTo(172, 0); g.lineTo(148, 100); g.lineTo(160, 110); g.lineTo(194, 0); g.fill();
    g.fillStyle = "#e8e8e8"; for (const y of [170, 210]) { g.beginPath(); g.arc(140, y, 5, 0, 7); g.fill(); } }
  if (s.style === "uniform") { g.fillStyle = s.topDark; g.fillRect(126, 0, 5, 256); g.fillStyle = "#c9ccd4"; for (const y of [60, 110, 160, 210]) { g.beginPath(); g.arc(138, y, 5, 0, 7); g.fill(); }
    g.fillStyle = s.topDark; g.fillRect(30, 70, 70, 52); g.fillRect(156, 70, 70, 52); g.fillStyle = s.top; g.fillRect(30, 70, 70, 10); g.fillRect(156, 70, 70, 10);
    g.fillStyle = "#d9b23a"; g.beginPath(); g.moveTo(190, 30); g.lineTo(206, 40); g.lineTo(200, 58); g.lineTo(180, 58); g.lineTo(174, 40); g.fill(); }
  if (s.style === "plaid") { for (let x = 0; x < 256; x += 42) { g.fillStyle = "rgba(30,40,10,0.35)"; g.fillRect(x, 0, 16, 256); } for (let y = 0; y < 256; y += 42) { g.fillStyle = "rgba(30,40,10,0.3)"; g.fillRect(0, y, 256, 16); }
    for (let x = 20; x < 256; x += 42) { g.fillStyle = "rgba(255,230,160,0.25)"; g.fillRect(x, 0, 3, 256); } g.fillStyle = "#e8e2d0"; for (const y of [60, 120, 180, 230]) { g.beginPath(); g.arc(128, y, 5, 0, 7); g.fill(); } }
  if (s.style === "tee" && s.star) { g.fillStyle = s.star; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 50; g.lineTo(128 + Math.cos(a) * r, 110 + Math.sin(a) * r); } g.fill(); }
  if (s.pj) { pjDraw(g, 256); g.fillStyle = "#f4f2ea"; g.fillRect(124, 0, 8, 256); for (const y of [50, 110, 170, 230]) { g.beginPath(); g.arc(142, y, 7, 0, 7); g.fill(); }
    g.fillStyle = "#141b3e"; g.beginPath(); g.moveTo(70, 0); g.lineTo(128, 60); g.lineTo(186, 0); g.fill(); g.strokeStyle = "#f4f2ea"; g.lineWidth = 6; g.beginPath(); g.moveTo(70, 0); g.lineTo(128, 60); g.lineTo(186, 0); g.stroke(); }
  else if (s.style === "tee") { g.fillStyle = s.topDark; g.fillRect(0, 0, 256, 14); }
  if (s.number) { g.fillStyle = s.topDark; g.fillRect(0, 0, 256, 18); g.font = "bold 130px Arial Black, Arial"; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = s.topDark; g.strokeText(s.number, 128, 190); g.fillStyle = "#f2efe8"; g.fillText(s.number, 128, 190); }
  if (s.style === "cardigan") { g.fillStyle = s.inner ?? "#fff"; g.fillRect(96, 0, 64, 256); g.fillStyle = s.topDark; g.fillRect(90, 0, 8, 256); g.fillRect(158, 0, 8, 256); }
  if (s.style === "shirt") { g.fillStyle = s.skin; g.beginPath(); g.moveTo(96, 0); g.lineTo(160, 0); g.lineTo(128, 70); g.fill();
    g.strokeStyle = "#8e8e94"; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 70); g.lineTo(128, 256); g.stroke();
    g.fillStyle = "#f2f2f2"; g.strokeStyle = "#9a9aa0"; g.lineWidth = 3; g.lineJoin = "round";
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(128 + sx * 32, 0); g.lineTo(128 + sx * 84, 0); g.lineTo(128 + sx * 70, 42); g.lineTo(128 + sx * 4, 66); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = "#dcdce0"; g.strokeStyle = "#a0a0a6"; g.lineWidth = 2; for (const y of [104, 150, 196, 242]) { g.beginPath(); g.arc(136, y, 6, 0, 7); g.fill(); g.stroke(); }
    g.strokeStyle = "rgba(150,150,160,0.5)"; g.lineWidth = 5; g.lineCap = "round"; for (const [x0, y0, x1, y1] of [[14, 150, 66, 128], [22, 196, 92, 176], [242, 150, 190, 128], [234, 200, 168, 178], [70, 238, 112, 228], [186, 236, 150, 226]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 6, x1, y1); g.stroke(); } }
  if (s.style === "dress") { g.fillStyle = s.topDark; g.fillRect(0, 150, 256, 10); g.fillStyle = "rgba(255,255,255,0.15)"; g.beginPath(); g.moveTo(80, 0); g.quadraticCurveTo(128, 70, 176, 0); g.fill(); }
});

export type Pose = {
  walk?: number; wave?: "L" | "R" | "both"; cheer?: boolean; armsUp?: number; point?: number; bang?: boolean; pull?: number;
  yaw?: number; headYaw?: number; headPitch?: number; expr?: Expr; talk?: boolean; sit?: boolean; swim?: boolean; look?: number;
  reach?: number; hold?: number; dribble?: number; noBlink?: boolean; knock?: boolean; cover?: number; lean?: number; carry?: boolean; armL?: number; armR?: number;
};
export class Actor {
  root = new THREE.Group(); body = new THREE.Group(); s: Spec;
  lArm = new THREE.Group(); rArm = new THREE.Group(); lLeg = new THREE.Group(); rLeg = new THREE.Group(); neck = new THREE.Group(); torso: THREE.Mesh;
  face: THREE.Mesh; seed: number; cur: Expr = "smile"; belly?: THREE.Mesh; radio?: THREE.Group; led?: THREE.Mesh; torch?: THREE.Group; hatG?: THREE.Group;
  constructor(s: Spec, scale = 0.36, seed = 0) { SKINS.add(s.skin);
    this.s = s; this.seed = seed;
    const k = s.baby ? 0.6 : s.kid ? 0.72 : 1, legH = s.baby ? 0.75 : s.kid ? 1.3 : 2;
    this.root.add(this.body); this.body.scale.setScalar(scale * (s.baby ? 0.62 : s.kid ? 0.95 : 1) * (s.tall ?? 1));
    const skin = mat(s.skin, { map: null, bumpMap: null, sheen: 0, roughness: 0.62, clearcoat: 0.08, clearcoatRoughness: 0.5 }, "skin"), top = s.pj ? mat("#ffffff", { map: pjTex() }, "pj") : mat(s.top), pants = s.pj ? top : mat(s.style === "dress" ? s.top : s.pants), shoes = s.pj ? mat("#f4c9a6", { map: null, bumpMap: null, sheen: 0, roughness: 0.62 }, "skin") : mat(s.shoes);
    // jambes (pivot à la hanche)
    for (const [leg, x] of [[this.lLeg, -0.5], [this.rLeg, 0.5]] as const) {
      leg.position.set(x, legH, 0); this.body.add(leg);
      if (s.style === "dress") { leg.add(mesh(rbox(0.9, legH * 0.55, 0.9, 0.1), skin, 0, -legH * 0.72, 0)); }
      else leg.add(mesh(rbox(0.98, legH * 0.85, 0.98, 0.1), pants, 0, -legH * 0.43, 0));
      leg.add(mesh(rbox(1.02, legH * 0.18, 1.12, 0.08), shoes, 0, -legH + legH * 0.09 + 0.05, 0.04));
      leg.add(mesh(rbox(1.08, 0.1, 1.2, 0.04), mat("#1a1a1a", { roughness: 0.9 }, "sole"), 0, -legH + 0.05, 0.05));
      if (s.stripes) for (const y of [-legH * 0.62, -legH * 0.74]) leg.add(mesh(rbox(1.03, 0.1, 1.03, 0.03), refl(s.stripes), 0, y, 0));
    }
    if (s.style === "dress") { const sk = mesh(new THREE.CylinderGeometry(1.05, 1.35, legH * 0.55, 4, 1).rotateY(Math.PI / 4), top, 0, legH * 0.72, 0); this.body.add(sk); }
    // torse
    const tm = [top, top, top, top, new THREE.MeshStandardMaterial({ map: torsoTex(s), roughness: 0.72 }), top];
    this.torso = new THREE.Mesh(new THREE.BoxGeometry(2, 2 * k + (s.kid ? 0.3 : 0), 1), tm); this.torso.castShadow = true; this.torso.receiveShadow = true;
    const tH = 2 * k + (s.kid ? 0.3 : 0); this.torso.position.y = legH + tH / 2; this.body.add(this.torso);
    // détails modélisés : col, ceinture + boucle, poches, semelles
    const dark = mat(s.topDark), belt = mat("#1c1c20", { roughness: 0.45, metalness: 0.1 }, "belt"), metal = mat("#c9ccd4", { metalness: 0.9, roughness: 0.3 }, "buckle");
    if (s.style !== "dress") { this.body.add(mesh(rbox(2.06, 0.26, 1.08, 0.06), s.style === "uniform" ? belt : dark, 0, legH + 0.13, 0)); }
    if (s.style === "uniform") { this.body.add(mesh(rbox(0.34, 0.2, 0.08, 0.03), metal, 0, legH + 0.13, 0.55));
      for (const x of [-0.55, 0.55]) this.body.add(mesh(rbox(0.5, 0.14, 0.4, 0.05), dark, x, legH + tH - 0.06, 0.3)); }
    if (s.style === "jacket" || s.style === "uniform" || s.style === "hoodie") { const c = mesh(rbox(1.3, 0.3, 1.1, 0.1), dark, 0, legH + tH + 0.05, 0); this.body.add(c); }
    if (s.belly) { this.belly = mesh(new THREE.SphereGeometry(1.15, 24, 18), top, 0, legH + tH * 0.42, 0.25); this.belly.scale.set(1.05 * s.belly, 0.95 * s.belly, 0.75 * s.belly); this.body.add(this.belly); }
    // cordons + poche ventrale (sweat), fermeture éclair (veste), coutures d'épaule, pouces
    if (s.style === "hoodie") { for (const x of [-0.25, 0.25]) { this.body.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 6), mat("#f4f4f4", { map: null, bumpMap: null }, "cord"), x, legH + tH - 0.45, 0.53)); this.body.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), metal, x, legH + tH - 0.82, 0.54)); }
      this.body.add(mesh(rbox(1.3, 0.55, 0.08, 0.04), dark, 0, legH + 0.55, 0.52)); }
    if (s.style === "jacket") { this.body.add(mesh(rbox(0.06, tH - 0.1, 0.06, 0.02), metal, 0.02, legH + tH / 2, 0.53)); for (const x of [-0.6, 0.6]) this.body.add(mesh(rbox(0.55, 0.06, 0.08, 0.02), dark, x, legH + 0.6, 0.53)); }
    for (const [arm, sx] of [[this.lArm, 1], [this.rArm, -1]] as const) arm.add(mesh(rbox(0.32, 0.42, 0.36, 0.1), skin, sx * 0.4, -tH * 0.86 + 0.3, 0.42));
    if (s.radio) { const r = new THREE.Group(); r.position.set(0.62, legH + tH - 0.55, 0.56); this.body.add(r); this.radio = r;
      r.add(mesh(rbox(0.36, 0.56, 0.2, 0.05), mat("#1b1d22", { roughness: 0.5 }, "radio"), 0, 0, 0)); r.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 6), mat("#111", { roughness: 0.4 }, "ant"), 0.1, 0.5, 0));
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: "#ff5a1e", emissive: "#ff5a1e", emissiveIntensity: 3 })); led.position.set(-0.1, 0.2, 0.11); r.add(led); this.led = led; }
    if (s.chain) { const ch = new THREE.Group(); const cm = mat(s.chain, { metalness: 0.8, roughness: 0.25, emissive: s.chain, emissiveIntensity: 0.12 }, "chain");
      for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.1 + 0.8 * i / 12); ch.add(mesh(new THREE.SphereGeometry(0.09, 8, 6), cm, Math.cos(a) * 0.62, -Math.sin(a) * 0.75, 0)); }
      ch.add(mesh(new THREE.SphereGeometry(0.2, 12, 10), cm, 0, -0.92, 0.02)); ch.position.set(0, legH + tH - 0.05, 0.53); this.body.add(ch); }
    if (s.stripes) for (const y of [legH + 0.55, legH + 0.75]) this.body.add(mesh(rbox(2.07, 0.13, 1.07, 0.03), refl(s.stripes), 0, y, 0));
    if (s.scarf) { const sc = mat(s.scarf); this.body.add(mesh(rbox(1.5, 0.36, 1.2, 0.14), sc, 0, legH + tH + 0.02, 0)); this.body.add(mesh(rbox(0.36, 1.0, 0.14, 0.06), sc, 0.4, legH + tH - 0.55, 0.56)); }
    if (s.backpack) { this.body.add(mesh(rbox(1.6, 1.6, 0.6, 0.15), mat(s.backpack), 0, legH + tH * 0.5, -0.78)); }
    // bras (pivot à l'épaule)
    for (const [arm, x] of [[this.lArm, -1.5], [this.rArm, 1.5]] as const) {
      arm.position.set(x, legH + tH - 0.3, 0); this.body.add(arm);
      arm.add(mesh(rbox(0.98, tH * 0.72, 0.98, 0.1), s.pj ? top : mat(s.style === "dress" ? s.skin : s.sleeve), 0, -tH * 0.36 + 0.3, 0));
      arm.add(mesh(rbox(0.94, tH * 0.3, 0.94, 0.12), skin, 0, -tH * 0.85 + 0.3, 0));
      if (s.style === "shirt") { arm.add(mesh(rbox(1.02, 0.2, 1.02, 0.06), mat(s.top), 0, -tH * 0.72 + 0.3 + 0.1, 0)); arm.add(mesh(rbox(1.03, 0.025, 1.03, 0.01), mat("#a8a8ae", { map: null, bumpMap: null }, "cuffl"), 0, -tH * 0.72 + 0.3 + 0.04, 0)); }
      if (s.stripes) arm.add(mesh(rbox(1.0, 0.12, 1.0, 0.03), refl(s.stripes), 0, -tH * 0.55 + 0.3, 0));
    }
    // tête
    this.neck.position.set(0, legH + tH, 0); this.body.add(this.neck);
    const head = mesh(rbox(1.3, 1.25, 1.25, 0.22), skin, 0, 0.66, 0); this.neck.add(head);
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshPhysicalMaterial({ map: faceTex(s, s.kind ? "happy" : "smile"), transparent: true, roughness: 0.8, clearcoat: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.face.position.set(0, 0.64, 0.63); this.neck.add(this.face);
    this.hair(s);
  }
  private hair(s: Spec) {
    const hm = mat(s.hairCol), h = this.neck;
    const b = (w: number, hh: number, d: number, x: number, y: number, z: number, r = 0.1, rx = 0, rz = 0, m = hm) => { const o = mesh(rbox(w, hh, d, r), m, x, y, z); o.rotation.set(rx, 0, rz); h.add(o); return o; };
    if (s.hat) { const hg = new THREE.Group(), hmat = mat(s.hat, { roughness: 0.7 }, "hat"); hg.position.set(0, 1.32, 0); this.neck.add(hg); this.hatG = hg;
      hg.add(mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.62, 24), hmat, 0, 0.3, 0)); hg.add(mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.07, 32), hmat, 0, 0, 0));
      hg.add(mesh(new THREE.CylinderGeometry(0.705, 0.705, 0.14, 24), mat("#8a2a2a", { roughness: 0.5 }, "hatband"), 0, 0.08, 0)); }
    if (s.hair === "messy") { b(1.42, 0.45, 1.38, 0, 1.33, -0.02); b(1.42, 0.8, 0.3, 0, 0.95, -0.6); for (let i = 0; i < 5; i++) b(0.42, 0.34, 0.5, -0.5 + i * 0.25, 1.52 + hash(i, 3) * 0.08, 0.35 - hash(i, 4) * 0.3, 0.08, 0.3, (hash(i, 5) - 0.5) * 0.8); b(1.4, 0.24, 0.3, 0, 1.18, 0.6, 0.08); }
    if (s.hair === "wavy") { // Les Ombres : coupe ondulée, volumineuse, mèches qui retombent sur le front (référence utilisateur du 2026-11-28)
      const ht = mat("#ffffff", { map: ctex("hairW", 256, 256, (q) => { q.fillStyle = s.hairCol; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 1100; i++) { q.strokeStyle = `rgba(${hash(i, 1) > 0.55 ? "150,100,60" : "20,10,4"},${0.22 + hash(i, 2) * 0.3})`; q.lineWidth = 1.5 + hash(i, 3) * 2.5; const x = hash(i, 4) * 256, y = hash(i, 5) * 256; q.beginPath(); q.moveTo(x, y); q.bezierCurveTo(x + 10, y + 6, x - 6, y + 14, x + 4, y + 26 + hash(i, 6) * 12); q.stroke(); } }, true), bumpMap: null, sheen: 0.5, roughness: 0.7 }, "hairW");
      const tuft = (r: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, rz = 0) => { const o = mesh(new THREE.SphereGeometry(r, 14, 10), ht, x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, 0, rz); h.add(o); return o; };
      b(1.40, 0.42, 1.36, 0, 1.36, -0.03, 0.18, 0, 0, ht); b(1.40, 0.8, 0.32, 0, 0.98, -0.58, 0.14, 0, 0, ht);
      for (const sx of [-1, 1]) { b(0.16, 0.62, 1.12, sx * 0.68, 1.03, -0.1, 0.06, 0, 0, ht); tuft(0.3, sx * 0.72, 1.32, 0.1, 0.8, 0.9, 1.2, 0, sx * 0.5); tuft(0.26, sx * 0.76, 1.05, -0.35, 0.7, 1.0, 1.1, 0, sx * 0.4); tuft(0.22, sx * 0.8, 1.42, -0.3, 1.2, 0.6, 1.0, 0, sx * 0.9); }
      for (let i = 0; i < 9; i++) { const x = -0.5 + (i % 3) * 0.5 + (hash(i, 7) - 0.5) * 0.15, z = -0.42 + Math.floor(i / 3) * 0.38; tuft(0.36 + hash(i, 8) * 0.06, x, 1.56 + hash(i, 9) * 0.08 - Math.abs(x) * 0.12, z, 1.25, 0.5, 1.1, (hash(i, 10) - 0.5) * 0.4, (hash(i, 11) - 0.5) * 0.5); }
      // frange : mèches effilées qui retombent en vagues sur le front, une plus longue au centre-droit
      const lock = (x: number, len: number, rz: number, rx = -0.25) => { const g = new THREE.ConeGeometry(0.17, len, 6).rotateX(Math.PI).translate(0, -len / 2, 0); const o = new THREE.Mesh(g, ht); o.position.set(x, 1.5, 0.6); o.rotation.set(rx, 0, rz); o.castShadow = true; h.add(o); return o; };
      lock(-0.48, 0.42, 0.5); lock(-0.26, 0.5, 0.25); lock(-0.04, 0.46, 0.1); lock(0.16, 0.62, -0.12, -0.18); lock(0.36, 0.48, -0.35); lock(0.55, 0.38, -0.6);
      tuft(0.3, -0.15, 1.5, 0.48, 1.4, 0.55, 0.8, 0.3, 0.2); tuft(0.28, 0.32, 1.52, 0.46, 1.3, 0.55, 0.8, 0.3, -0.25); }
    if (s.hair === "joel") { const ht = mat("#ffffff", { map: ctex("hairJ", 256, 256, (q) => { q.fillStyle = s.hairCol; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { q.strokeStyle = `rgba(${hash(i, 1) > 0.6 ? "90,60,40" : "0,0,0"},${0.2 + hash(i, 2) * 0.25})`; q.lineWidth = 1.5 + hash(i, 3) * 2; const x = hash(i, 4) * 256, y = hash(i, 5) * 256; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 6, y + 8, x + 2, y + 16 + hash(i, 6) * 10); q.stroke(); } }, true), bumpMap: null, sheen: 0.4, roughness: 0.75 }, "hairJ");
      b(1.37, 0.36, 1.33, 0, 1.33, -0.02, 0.17, 0, 0, ht);
      for (const sx of [-1, 1]) { b(0.1, 0.55, 1.1, sx * 0.66, 1.06, -0.1, 0.05, 0, 0, ht); b(0.08, 0.28, 0.3, sx * 0.665, 0.78, 0.18, 0.04, 0, 0, ht); }
      b(1.36, 0.7, 0.14, 0, 1.0, -0.6, 0.07, 0, 0, ht); }
    if (s.hair === "short") { b(1.4, 0.32, 1.36, 0, 1.36, -0.01); b(1.4, 0.6, 0.25, 0, 1.0, -0.6); b(0.12, 0.5, 1.2, -0.68, 1.05, -0.05); b(0.12, 0.5, 1.2, 0.68, 1.05, -0.05); }
    if (s.hair === "slick") { b(1.42, 0.4, 1.38, 0, 1.36, -0.03, 0.15); b(1.42, 0.7, 0.28, 0, 1.0, -0.6); b(1.0, 0.3, 0.5, 0.18, 1.55, 0.28, 0.12, 0.2); }
    if (s.hair === "long") { b(1.44, 0.4, 1.4, 0, 1.36, -0.02); b(1.5, 2.0, 0.42, 0, 0.45, -0.55); b(0.3, 1.7, 1.0, -0.7, 0.55, -0.12); b(0.3, 1.7, 1.0, 0.7, 0.55, -0.12); b(0.9, 0.3, 0.3, 0.25, 1.2, 0.6, 0.08, 0, -0.3); }
    if (s.hair === "bun") { b(1.42, 0.36, 1.38, 0, 1.36, -0.02); b(1.42, 0.7, 0.28, 0, 1.0, -0.6); const bun = mesh(new THREE.SphereGeometry(0.42, 14, 10), hm, 0, 1.6, -0.45); h.add(bun); }
    if (s.hair === "bald") { b(0.18, 0.5, 1.0, -0.7, 0.85, -0.12); b(0.18, 0.5, 1.0, 0.7, 0.85, -0.12); b(1.3, 0.5, 0.2, 0, 0.85, -0.62); }
    if (s.hair === "redcurl" || s.hair === "mailcap" || s.hair === "baby") { // boucles rousses denses (le fils, le facteur, les sosies)
      // roux cuivré naturel : 3 nuances mates (pas de rouge vif), mèches fines dessinées, petites boucles serrées
      const strand = ctex("curlstrand2", 256, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { g.strokeStyle = hash(i, 91) < 0.6 ? `rgba(90,40,10,${0.08 + hash(i, 92) * 0.14})` : `rgba(255,230,190,${0.1 + hash(i, 93) * 0.14})`; g.lineWidth = 0.8 + hash(i, 94) * 0.8;
        const x = hash(i, 95) * 256, y = hash(i, 96) * 256; g.beginPath(); g.arc(x, y, 4 + hash(i, 97) * 7, hash(i, 98) * 6, hash(i, 98) * 6 + 2.6); g.stroke(); } }, true);
      const shade = (k: number) => new THREE.Color(s.hairCol).offsetHSL(0, -0.12, k);
      const cms = [-0.07, 0, 0.06].map((k, i) => mat(shade(k).getStyle(), { map: strand, bumpMap: strand, bumpScale: 1.5, roughness: 0.74, sheen: 0.5, sheenRoughness: 0.5, sheenColor: shade(0.25) }, "curl" + i)), cm = cms[1];
      const sg = new THREE.IcosahedronGeometry(1, 3), cap = s.hair === "mailcap", baby = s.hair === "baby"; let ci = 0;
      const curl = (x: number, y: number, z: number, r: number) => { const o = mesh(sg, cms[(ci++ * 7 + 3) % 3], x, y, z); o.scale.set(r, r * 0.88, r); o.rotation.set(x * 3, y * 5, z * 2); h.add(o);
        const o2 = mesh(sg, cms[(ci + 1) % 3], x * 1.04 + (hash(ci, 31) - 0.5) * 0.12, y + (hash(ci, 32) - 0.3) * 0.1, z * 1.04 + (hash(ci, 33) - 0.5) * 0.12); o2.scale.setScalar(r * 0.62); h.add(o2); };
      if (baby) { for (let i = 0; i < 5; i++) curl(-0.15 + hash(i, 7) * 0.3, 1.33 + hash(i, 8) * 0.1, -0.1 + hash(i, 9) * 0.3, 0.13 + hash(i, 6) * 0.05); }
      else {
        if (!cap) b(1.36, 0.35, 1.32, 0, 1.2, -0.03, 0.15, 0, 0, cm);
        let n = 0; for (let iy = 0; iy < 4; iy++) for (let ia = 0; ia < 14; ia++, n++) { const a = (ia / 14) * Math.PI * 2 + iy * 0.37, ry = [0.78, 1.05, 1.3, 1.5][iy], rr = [0.74, 0.76, 0.68, 0.42][iy];
          const x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.98 - 0.04; if (cap && iy >= 2) continue; if (z > 0.3 && iy < 2 && Math.abs(x) < 0.6) continue; if (cap && z > 0.2 && Math.abs(x) < 0.7) continue;
          curl(x, ry + (hash(n, 3) - 0.5) * 0.08, z, 0.2 + hash(n, 4) * 0.08); }
        if (!cap) { for (let i = 0; i < 6; i++) curl(-0.45 + i * 0.18, 1.3 + hash(i, 11) * 0.06, 0.52 + hash(i, 12) * 0.08, 0.17 + hash(i, 13) * 0.04); for (let i = 0; i < 4; i++) curl(-0.2 + i * 0.14, 1.62, -0.1 + hash(i, 14) * 0.3, 0.22); }
        if (cap) { const cpm = mat(s.capCol!, { roughness: 0.55 }), dk = mat("#1b2333", { roughness: 0.35, clearcoat: 0.6 }, "visor");
          const crown = mesh(new THREE.CylinderGeometry(0.74, 0.7, 0.46, 24), cpm, 0, 1.36, -0.02); crown.scale.set(1, 1, 0.96); h.add(crown);
          b(1.5, 0.1, 0.12, 0, 1.17, 0.66, 0.04, 0, 0, mat("#1b1f28", { roughness: 0.5 }, "band"));
          const vis = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 20, 1, false, -Math.PI / 2, Math.PI), dk, 0, 1.15, 0.62); vis.scale.set(1.05, 1, 0.75); vis.rotation.x = 0.12; h.add(vis);
          b(0.26, 0.2, 0.05, 0, 1.38, 0.73, 0.04, 0, 0, mat("#d9b84a", { metalness: 0.9, roughness: 0.25 }, "badge")); }
      } }
    if (s.hair === "blocky") { // Les Claps : coupe géométrique propre (référence utilisateur du 2026-11-29) — frange en blocs arrondis, pointes triangulaires sur le dessus
      const base = new THREE.Color(s.hairCol), tone = (k: number, l: number) => base.clone().offsetHSL(0, k, l).getStyle();
      const bm = [mat(tone(-0.04, -0.035), { map: null, bumpMap: null, roughness: 0.42, anisotropy: 0.55, anisotropyRotation: 1.5708, sheen: 0.35, sheenRoughness: 0.4, sheenColor: new THREE.Color(tone(0, 0.2)), clearcoat: 0.35, clearcoatRoughness: 0.35 }, "blkA"),
        mat(tone(0, 0.01), { map: null, bumpMap: null, roughness: 0.42, anisotropy: 0.55, anisotropyRotation: 1.5708, sheen: 0.35, sheenRoughness: 0.4, sheenColor: new THREE.Color(tone(0, 0.2)), clearcoat: 0.35, clearcoatRoughness: 0.35 }, "blkB")]; bm.forEach((m) => { m.userData.premium = false; premium(m, { grad: 0.38 }); });
      const sm = new THREE.MeshPhysicalMaterial({ color: tone(0.02, 0.03), roughness: 0.48, flatShading: true, sheen: 0.3, sheenColor: new THREE.Color(tone(0, 0.22)), clearcoat: 0.35, clearcoatRoughness: 0.35 }); premium(sm, { grad: 0.4 });
      b(1.4, 0.3, 1.36, 0, 1.33, -0.02, 0.12, 0, 0, bm[0]); b(1.4, 0.74, 0.22, 0, 0.98, -0.6, 0.08, 0, 0, bm[0]); // calotte + nuque
      // frange : 5 blocs arrondis, juste au-dessus des sourcils
      for (let i = 0; i < 5; i++) { const x = -0.54 + i * 0.27; b(0.27, 0.3 + hash(i, 41) * 0.03, 0.26, x, 1.2 + hash(i, 42) * 0.015, 0.6 - Math.abs(x) * 0.03, 0.075, 0, (hash(i, 43) - 0.5) * 0.05, bm[i % 2]); }
      // côtés : blocs qui descendent aux tempes, le dernier plus long devant l'oreille
      for (const sx of [-1, 1]) for (let j = 0; j < 4; j++) { const z = 0.44 - j * 0.34, hh = j === 0 ? 0.48 : 0.36;
        b(0.24, hh, 0.32, sx * 0.7, 1.2 - (hh - 0.32) / 2 + (j === 0 ? 0 : 0.02), z, 0.075, 0, sx * 0.04, bm[(j + (sx > 0 ? 1 : 0)) % 2]); }
      // arrière : rangée de blocs
      for (let i = 0; i < 5; i++) b(0.28, 0.34, 0.24, -0.56 + i * 0.28, 1.2, -0.66, 0.075, 0, 0, bm[(i + 1) % 2]);
      // pointes : pyramides facettées, plus hautes vers l'arrière, légèrement couchées vers l'arrière/les côtés
      const spike = (x: number, z: number, r: number, hgt: number, rx: number, rz: number, ry = 0) => { const g = new THREE.ConeGeometry(r, hgt, 4).translate(0, hgt / 2, 0); const o = new THREE.Mesh(g, sm); o.position.set(x, 1.4, z); o.rotation.set(rx, ry, rz); o.castShadow = true; h.add(o); return o; };
      spike(-0.42, 0.34, 0.2, 0.34, 0.35, 0.45, 0.3); spike(-0.12, 0.38, 0.19, 0.3, 0.42, 0.1, 0.8); spike(0.2, 0.36, 0.2, 0.36, 0.38, -0.2, 0.2); spike(0.46, 0.3, 0.18, 0.3, 0.3, -0.55, 0.6);
      spike(-0.34, -0.02, 0.24, 0.5, -0.15, 0.4, 0.5); spike(0.02, 0.04, 0.26, 0.6, -0.1, -0.05, 0.1); spike(0.36, -0.04, 0.24, 0.52, -0.2, -0.45, 0.9);
      spike(-0.2, -0.38, 0.24, 0.48, -0.5, 0.25, 0.4); spike(0.18, -0.4, 0.25, 0.5, -0.55, -0.2, 0.7); spike(-0.52, -0.3, 0.2, 0.34, -0.3, 0.8, 0.2); spike(0.54, -0.3, 0.2, 0.34, -0.3, -0.8, 0.5); }
    if (s.hair === "buzz") { b(1.36, 0.16, 1.32, 0, 1.3, -0.01, 0.08); b(1.36, 0.6, 0.12, 0, 1.0, -0.62, 0.05); b(0.06, 0.4, 1.0, -0.66, 1.08, -0.08, 0.03); b(0.06, 0.4, 1.0, 0.66, 1.08, -0.08, 0.03); }
    if (s.hair === "blond") { b(1.4, 0.34, 1.36, 0, 1.36, -0.01); b(1.4, 0.6, 0.25, 0, 1.0, -0.6); b(0.12, 0.5, 1.2, -0.68, 1.05, -0.05); b(0.12, 0.5, 1.2, 0.68, 1.05, -0.05);
      b(1.0, 0.34, 0.5, 0.15, 1.56, 0.36, 0.15, 0.35, 0.08); b(0.5, 0.25, 0.4, -0.38, 1.5, 0.4, 0.12, 0.3, -0.1); }
    if (s.bigBeard) { // énorme barbe noire en volume (ne couvre pas la bouche)
      const bm = mat(s.bigBeard, { roughness: 0.75, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color("#2a2a30"), map: ctex("beardT", 128, 128, (q) => { q.fillStyle = "#ffffff"; q.fillRect(0, 0, 128, 128); for (let i = 0; i < 700; i++) { q.strokeStyle = `rgba(0,0,0,${0.15 + hash(i, 2) * 0.3})`; q.lineWidth = 1.2; const x = hash(i, 3) * 128, y = hash(i, 4) * 128; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 3, y + 6, x + (hash(i, 5) - 0.5) * 4, y + 14); q.stroke(); } }, true) }, "beard");
      b(1.58, 1.0, 0.8, 0, -0.3, 0.24, 0.4, 0, 0, bm); // masse principale, sous la bouche
      b(1.1, 0.62, 0.6, 0, -0.92, 0.26, 0.28, 0, 0, bm); b(0.6, 0.4, 0.4, 0, -1.28, 0.28, 0.18, 0, 0, bm);
      for (const sx of [-1, 1]) { b(0.3, 0.95, 1.1, sx * 0.64, 0.45, 0.02, 0.14, 0, 0, bm); b(0.42, 0.75, 0.55, sx * 0.55, 0.22, 0.42, 0.2, 0, sx * 0.06, bm); } }
    if (s.hair === "curly") { for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const o = mesh(new THREE.SphereGeometry(0.36, 10, 8), hm, Math.cos(a) * 0.5, 1.35 + hash(i, 2) * 0.15, Math.sin(a) * 0.45 - 0.1); h.add(o); } b(1.3, 0.6, 1.2, 0, 1.3, -0.08, 0.3); }
    if (s.helmet) { const hm2 = mat(s.helmet, { map: null, bumpMap: null, sheen: 0, roughness: 0.22, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.08 }, "helm");
      const dome = mesh(new THREE.SphereGeometry(0.86, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), hm2, 0, 1.22, -0.02); dome.scale.set(0.97, 0.78, 1.02); h.add(dome);
      const brim = mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.07, 32), hm2, 0, 1.2, -0.18); brim.scale.set(1, 1, 1.18); h.add(brim);
      b(0.2, 0.2, 1.75, 0, 1.86, -0.05, 0.08, 0, 0, hm2);
      b(0.34, 0.36, 0.06, 0, 1.52, 0.83, 0.05, -0.25, 0, mat("#e0b84a", { map: null, bumpMap: null, metalness: 0.9, roughness: 0.25 }, "badge"));
      b(1.4, 0.5, 0.25, 0, 0.98, -0.6); return; }
    if (s.hair === "cap") { b(1.42, 0.4, 1.38, 0, 1.33, 0, 0.12, 0, 0, mat(s.capCol!)); b(1.3, 0.1, 0.7, 0, 1.18, 0.9, 0.04, 0, 0, mat(s.capCol!)); b(1.42, 0.4, 0.25, 0, 0.98, -0.6); }
  }
  /** casque-micro (opérateur de la caserne) */
  addHeadset() { const m = mat("#16181c", { map: null, bumpMap: null, roughness: 0.4 }, "hs");
    const band = mesh(new THREE.TorusGeometry(0.74, 0.06, 8, 24, Math.PI), m, 0, 0.75, 0); band.rotation.z = 0; this.neck.add(band);
    for (const x of [-0.72, 0.72]) this.neck.add(mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 18).rotateZ(Math.PI / 2), m, x, 0.62, 0));
    const boom = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 6).rotateX(Math.PI / 2), m, 0.6, 0.38, 0.38); boom.rotation.y = -0.5; this.neck.add(boom);
    this.neck.add(mesh(new THREE.SphereGeometry(0.08, 10, 8), m, 0.42, 0.36, 0.72)); }
  pencil?: THREE.Group;
  /** crayon à papier dans la main droite */
  addPencil() {
    const g = new THREE.Group(), k = this.s.kid ? 0.72 : 1, tH = 2 * k + (this.s.kid ? 0.3 : 0);
    g.position.set(0, -tH * 0.95 + 0.3, 0.45); g.rotation.x = Math.PI / 2 + 0.35; this.rArm.add(g); this.pencil = g;
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.5, 6).rotateX(Math.PI / 2), mat("#f2c230", { map: null, bumpMap: null, sheen: 0, roughness: 0.4 }, "pen"), 0, 0, 0.3));
    g.add(mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.16, 12).rotateX(Math.PI / 2), mat("#c9ccd4", { metalness: 0.9, roughness: 0.3 }, "ferrule"), 0, 0, -0.5));
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12).rotateX(Math.PI / 2), mat("#f08a9a", { map: null, bumpMap: null, sheen: 0 }, "rub"), 0, 0, -0.66));
    g.add(mesh(new THREE.ConeGeometry(0.12, 0.34, 6).rotateX(Math.PI / 2), mat("#e8cfa0", { map: null, bumpMap: null, sheen: 0 }, "wood"), 0, 0, 1.22));
    g.add(mesh(new THREE.ConeGeometry(0.04, 0.12, 6).rotateX(Math.PI / 2), mat("#2a2a2e", { map: null, bumpMap: null, sheen: 0, roughness: 0.4 }, "lead"), 0, 0, 1.36));
    return g; }
  /** bras en traits de crayon (k : 0 → 1, de la main vers l'épaule) ; gone : la main gauche disparaît */
  private sk?: { meshes: THREE.Mesh[]; orig: THREE.Material[]; lines: THREE.LineSegments[]; y: number[] };
  setSketch(k: number, goneL = 0) {
    if (!this.sk) { const meshes: THREE.Mesh[] = [], orig: THREE.Material[] = [], lines: THREE.LineSegments[] = [], y: number[] = [];
      const lm = new THREE.LineBasicMaterial({ color: "#2a2a30" });
      for (const arm of [this.lArm, this.rArm]) arm.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || o.parent !== arm) return; meshes.push(m); orig.push(m.material as THREE.Material);
        const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 20), lm); l.visible = false; m.add(l); lines.push(l); y.push(m.position.y); });
      this.sk = { meshes, orig, lines, y }; }
    const paper = mat("#f6f4ee", { map: hatchTex(), bumpMap: null, sheen: 0, roughness: 0.9 }, "paper");
    const ys = this.sk.y, lo = Math.min(...ys), hi = Math.max(...ys);
    this.sk.meshes.forEach((m, i) => { const f = 1 - (ys[i] - lo) / Math.max(1e-3, hi - lo), on = k > 0 && k * 1.2 >= f * 0.9; m.material = on ? paper : this.sk!.orig[i]; this.sk!.lines[i].visible = on; });
    const hand = this.lArm.children.filter((o) => (o as THREE.Mesh).isMesh).sort((a, b) => a.position.y - b.position.y)[0];
    if (hand) { hand.visible = goneL < 0.5; hand.scale.setScalar(1 - Math.min(1, goneL) * 0.3); }
  }
  /** lampe torche dans la main droite (le faisceau est géré par la scène) ; renvoie le bout de la lampe */
  addTorch() {
    const g = new THREE.Group(), k = this.s.kid ? 0.72 : 1, tH = 2 * k + (this.s.kid ? 0.3 : 0);
    g.position.set(0, -tH * 0.85 + 0.3, 0.5); g.rotation.x = Math.PI / 2; this.rArm.add(g); this.torch = g;
    const body = mat("#202226", { roughness: 0.35, metalness: 0.6 }, "torch");
    const c = mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.3, 12).rotateX(Math.PI / 2), body, 0, 0, 0.5); g.add(c);
    g.add(mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.4, 14).rotateX(Math.PI / 2), body, 0, 0, 1.3));
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.29, 18), new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fff6e0", emissiveIntensity: 6 })); lens.position.set(0, 0, 1.51); g.add(lens);
    return g;
  }
  /** position monde de la main droite (pour la balle) */
  handL() { const k = this.s.baby ? 0.6 : this.s.kid ? 0.72 : 1, tH = 2 * k + (this.s.kid ? 0.3 : 0); this.root.updateMatrixWorld(true); return this.lArm.localToWorld(new THREE.Vector3(0, -tH * 0.85 + 0.3 - 0.75, 0.2)); }
  handR() { const k = this.s.baby ? 0.6 : this.s.kid ? 0.72 : 1, tH = 2 * k + (this.s.kid ? 0.3 : 0); this.root.updateMatrixWorld(true); return this.rArm.localToWorld(new THREE.Vector3(0, -tH * 0.85 + 0.3 - 0.75, 0.2)); }
  /** pose à l'instant t (s) */
  pose(t: number, p: Pose = {}) {
    const ph = t * 2 * Math.PI + this.seed * 1.7, br = Math.sin(ph * 0.33);
    this.torso.scale.set(1 + br * 0.012, 1 + br * 0.018, 1 + br * 0.015);
    if (p.yaw !== undefined) this.root.rotation.y = p.yaw;
    let la = 0.05 * Math.sin(ph * 0.3), ra = -0.05 * Math.sin(ph * 0.3 + 1), lz = -0.06, rz = 0.06, ll = 0, rl = 0, by = 0;
    if (p.walk) { const w = Math.sin(t * p.walk * 6 + this.seed); la = w * 0.6; ra = -w * 0.6; ll = -w * 0.55; rl = w * 0.55; by = Math.abs(Math.cos(t * p.walk * 6 + this.seed)) * 0.12; }
    if (p.wave) { const w = Math.sin(t * 9 + this.seed) * 0.35; if (p.wave !== "L") { ra = -2.6; rz = 0.4 + w; } if (p.wave !== "R") { la = -2.6; lz = -0.4 - w; } }
    if (p.cheer) { const w = Math.abs(Math.sin(t * 5 + this.seed)); la = -2.7 - w * 0.3; ra = -2.7 - w * 0.3; lz = -0.35; rz = 0.35; by = w * 0.35; }
    if (p.armsUp) { la = ra = -p.armsUp * 2.9; lz = -0.15; rz = 0.15; }
    if (p.point !== undefined) { ra = -1.5 - p.point * 0.4; rz = 0.1; }
    if (p.bang) { const w = Math.max(0, Math.sin(t * 7 + this.seed)); ra = -1.9 + w * 0.6; la = -1.6 + Math.max(0, Math.sin(t * 7 + this.seed + 2)) * 0.6; by = 0; }
    if (p.pull !== undefined) { ra = la = -2.4 + p.pull * 2.0; rz = 0.12; lz = -0.12; by = -p.pull * 0.4; }
    if (p.sit) { ll = rl = -1.45; by = -1.05; }
    if (p.reach !== undefined) { la = ra = -1.45 * p.reach; lz = -0.05; rz = 0.05; }
    if (p.hold !== undefined) { la = ra = -1.2 - 0.9 * p.hold; lz = -0.28; rz = 0.28; }
    if (p.carry) { la = ra = -1.25; lz = -0.3; rz = 0.3; }
    if (p.knock) { const k = Math.max(0, Math.sin(t * 11 + this.seed)); ra = -1.55 - 0.35 * k; rz = 0.15; }
    if (p.cover !== undefined) { la = ra = -2.45 * p.cover; lz = -0.42 * p.cover; rz = 0.42 * p.cover; }
    if (p.dribble !== undefined) { la = -0.62 + p.dribble * 0.3; lz = -0.08; ra = -0.2; } // balle dans la main gauche
    if (p.armL !== undefined) la = p.armL; if (p.armR !== undefined) ra = p.armR;
    if (p.swim) { const w = Math.sin(t * 4 + this.seed); la = -2.2 + w * 0.6; ra = -2.2 - w * 0.6; lz = -0.3; rz = 0.3; }
    this.lArm.rotation.set(la, 0, lz); this.rArm.rotation.set(ra, 0, rz); this.lLeg.rotation.x = ll; this.rLeg.rotation.x = rl;
    this.body.position.y = by * this.body.scale.y; this.body.rotation.x = p.lean ?? 0;
    this.body.rotation.z = p.walk ? 0 : 0.03 * Math.sin(t * 1.7 + this.seed * 2.3); // léger balancement : jamais figé
    this.neck.rotation.set(p.headPitch ?? 0.03 * Math.sin(ph * 0.25), (p.headYaw ?? 0) + 0.08 * Math.sin(ph * 0.17 + 2), 0.03 * Math.sin(ph * 0.21));
    let e = p.talk && Math.sin(t * 14) > 0.2 ? "shout" : p.expr;
    if (this.s.kind && e && !["smile", "happy", "laugh", "proud", "gummy"].includes(e)) e = "smile"; // le facteur sourit toujours
    if (e) this.cur = e; e = this.cur;
    // clignement des yeux naturel (~ toutes les 3 à 4 s, 4 images), jamais sur une expression yeux fermés ou de choc
    const bp = (t + this.seed * 0.73) % (3.1 + (this.seed % 3) * 0.4), blink = bp < 0.13 && !p.noBlink && !['happy', 'laugh', 'proud', 'shock', 'scared'].includes(e);
    { const m = this.face.material as THREE.MeshStandardMaterial, tx = faceTex(this.s, e, blink); if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } }
    return this;
  }
}
