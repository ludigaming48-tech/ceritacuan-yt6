// The Saham2 world (CeritaCuan #1 FRESH, YT 6 style): one three.js scene, three
// sets that toggle by shot — a day corporate plaza (exchange gate + boards +
// clock), a night indigo city (glowing coin monument + node cubes + skyline +
// moon + stars + plaza floor props), and a golden garden (fenced tended garden
// -> wild forest). New vs FomoWorld: hook coin emerging from the phone (S1),
// exchange gate that closes (S1), saham/kripto/OJK boards (S2/S4), exchange
// clock with MOVING hands (S5/S6/S8/S13a), balance scale (S7 reveal), stack of
// 100 sheets + "1 LOT = 100 SAHAM" board (S10), ARB barrier that FALLS (S11),
// coin monument that FALLS at midnight (S12). update(id, f, camera) poses
// everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, lam, Kit, kitClone } from "../bridge/build";
import { ctex, stoneHD, cobbleHD, grassHD, facadeHD, cloudHD, rng } from "../bridge/paint";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, noInkFallback } from "../bridge/ink";
import { Pool, Actor, Fx, saham2Stage } from "./cast";
import { FPS, SHOTS, camAt, coinY, coinFallK, barrierY, hookCoinK, gateK, scaleTilt, clockHands, stackK, lightAt, smooth, V3, ShotDef, TOWER_AT, COIN_AT, HOOK_COIN_AT, BARRIER_AT, GATE_AT, BOARD_SAHAM_AT, BOARD_KRIPTO_AT, BOARD_OJK_AT, CLOCK_AT, SCALE_AT, STACK_AT, BOARD_LOT_AT, PEDESTAL_AT, GARDEN_TREE, FOREST_AT, FOREGROUND } from "./story";

const KENNEY = ["tree_oak", "tree_default", "tree_detailed", "tree_cone", "tree_fat", "plant_bushDetailed", "plant_bush", "lantern", "cart"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
// shield pictogram (no text): navy shield + gold check
const shieldTex = () => ctex("shieldSaham", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  const path = (inset: number) => {
    g.beginPath();
    g.moveTo(60 + inset, 40 + inset);
    g.lineTo(452 - inset, 40 + inset);
    g.lineTo(452 - inset, 330);
    g.quadraticCurveTo(452 - inset, 480, 256, 600 - inset);
    g.quadraticCurveTo(60 + inset, 480, 60 + inset, 330);
    g.closePath();
  };
  path(0); g.fillStyle = "#2f3a5c"; g.fill(); g.lineWidth = 12; g.strokeStyle = "#241726"; g.stroke();
  path(26); g.fillStyle = "#3d4a75"; g.fill();
  g.beginPath(); g.moveTo(150, 320); g.lineTo(235, 415); g.lineTo(375, 195);
  g.lineWidth = 42; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#ffd60a"; g.stroke();
});
// certificate pictogram (no text): cream paper + building + gold seal
const certTex = () => ctex("certSaham", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  g.fillStyle = "#f7f2df"; g.fillRect(24, 24, 464, 592);
  g.lineWidth = 8; g.strokeStyle = "#241726"; g.strokeRect(24, 24, 464, 592);
  g.lineWidth = 3; g.strokeStyle = "#8a7f5c"; g.strokeRect(48, 48, 416, 544);
  // building: red roof + navy body + door
  g.fillStyle = "#c0353a"; g.beginPath(); g.moveTo(130, 250); g.lineTo(256, 150); g.lineTo(382, 250); g.closePath(); g.fill();
  g.fillStyle = "#2f3a5c"; g.fillRect(150, 250, 212, 160);
  g.fillStyle = "#f7f2df"; g.fillRect(232, 330, 48, 80);
  for (const [x, y] of [[180, 280], [300, 280], [180, 330], [300, 330]] as const) { g.fillStyle = "#9fd8ff"; g.fillRect(x, y, 28, 28); }
  // abstract text lines (not letters)
  g.fillStyle = "#8a7f5c";
  for (let i = 0; i < 3; i++) g.fillRect(120, 460 + i * 28, 272 - i * 60, 10);
  // gold seal
  g.beginPath(); g.arc(392, 540, 42, 0, Math.PI * 2); g.fillStyle = "#d9a441"; g.fill();
  g.lineWidth = 5; g.strokeStyle = "#8a6a1c"; g.stroke();
  g.beginPath(); g.arc(392, 540, 22, 0, Math.PI * 2); g.stroke();
});
// clock face pictogram (no numbers): ticks + hands at 3:00
const clockTex = () => ctex("clockSaham", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  g.beginPath(); g.arc(256, 256, 220, 0, Math.PI * 2); g.fillStyle = "#f7f2df"; g.fill();
  g.lineWidth = 14; g.strokeStyle = "#241726"; g.stroke();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(256 + Math.sin(a) * 185, 256 - Math.cos(a) * 185);
    g.lineTo(256 + Math.sin(a) * 205, 256 - Math.cos(a) * 205);
    g.lineWidth = k % 3 === 0 ? 12 : 6; g.strokeStyle = "#241726"; g.stroke();
  }
  g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 110, 256); g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  g.beginPath(); g.moveTo(256, 256); g.lineTo(256, 256 - 150); g.lineWidth = 16; g.stroke();
  g.beginPath(); g.arc(256, 256, 16, 0, Math.PI * 2); g.fillStyle = "#c0353a"; g.fill();
});
// red/white diagonal stripes for the S10 barrier bar
const stripeTex = () => ctex("stripeFomo", 256, 64, (g) => {
  g.fillStyle = "#f1efe6"; g.fillRect(0, 0, 256, 64);
  g.fillStyle = "#c0353a";
  for (let x = -64; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 0); g.lineTo(x + 64, 0); g.lineTo(x + 32, 64); g.closePath(); g.fill(); }
});
// saham board pictogram (S2a): cream board + building + rising bars (no text — the
// building + bars ARE the saham fact; the VO names it)
const boardSahamTex = () => ctex("boardSaham", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  g.fillStyle = "#f7f2df"; g.fillRect(24, 24, 464, 592);
  g.lineWidth = 8; g.strokeStyle = "#241726"; g.strokeRect(24, 24, 464, 592);
  g.fillStyle = "#c0353a"; g.beginPath(); g.moveTo(130, 250); g.lineTo(256, 150); g.lineTo(382, 250); g.closePath(); g.fill();
  g.fillStyle = "#2f3a5c"; g.fillRect(150, 250, 212, 160);
  g.fillStyle = "#f7f2df"; g.fillRect(232, 330, 48, 80);
  for (const [x, y] of [[180, 280], [300, 280], [180, 330], [300, 330]] as const) { g.fillStyle = "#9fd8ff"; g.fillRect(x, y, 28, 28); }
  // rising bars (green) — the market going up
  const bars = [90, 140, 110, 190, 250];
  bars.forEach((h, i) => { g.fillStyle = "#1e9e4a"; g.fillRect(90 + i * 68, 540 - h, 44, h); });
});
// kripto board pictogram (S2b): dark board + neon chart line + gold coin
const boardKriptoTex = () => ctex("boardKripto", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  g.fillStyle = "#141a2e"; g.fillRect(24, 24, 464, 592);
  g.lineWidth = 8; g.strokeStyle = "#7dd8ff"; g.strokeRect(24, 24, 464, 592);
  g.beginPath(); g.moveTo(70, 480); g.lineTo(170, 380); g.lineTo(250, 430); g.lineTo(350, 280); g.lineTo(440, 300);
  g.lineWidth = 14; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#7dd87d"; g.stroke();
  g.beginPath(); g.arc(392, 140, 52, 0, Math.PI * 2); g.fillStyle = "#d9a441"; g.fill();
  g.lineWidth = 6; g.strokeStyle = "#8a6a1c"; g.stroke();
  g.fillStyle = "#141a2e"; g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("B", 392, 142);
});
// OJK/BEI board (S4): shield pictogram + diegetic text "OJK • BEI"
const boardOjkTex = () => ctex("boardOjk", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  g.fillStyle = "#f7f2df"; g.fillRect(24, 24, 464, 592);
  g.lineWidth = 8; g.strokeStyle = "#241726"; g.strokeRect(24, 24, 464, 592);
  g.beginPath(); g.moveTo(156, 90); g.lineTo(356, 90); g.lineTo(356, 280);
  g.quadraticCurveTo(356, 380, 256, 450); g.quadraticCurveTo(156, 380, 156, 280); g.closePath();
  g.fillStyle = "#2f3a5c"; g.fill();
  g.beginPath(); g.moveTo(190, 260); g.lineTo(240, 315); g.lineTo(330, 190);
  g.lineWidth = 30; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#ffd60a"; g.stroke();
  g.fillStyle = "#2f3a5c"; g.font = "bold 56px sans-serif"; g.textAlign = "center"; g.fillText("OJK • BEI", 256, 540);
});
// "1 LOT = 100 SAHAM" board (S10): diegetic wooden board, the fact as an object (spec §2.2)
const boardLotTex = () => ctex("boardLot", 640, 256, (g) => {
  g.clearRect(0, 0, 640, 256);
  g.fillStyle = "#8a6a44"; g.fillRect(0, 0, 640, 256);
  g.lineWidth = 10; g.strokeStyle = "#5d4526"; g.strokeRect(8, 8, 624, 240);
  g.fillStyle = "#f7f2df"; g.font = "bold 56px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("1 LOT = 100 SAHAM", 320, 128); // v1.3: 72px overflowed the 640px canvas (17 chars ≈ 680px) — "1" and "M" were clipped in every S10 still; 56px ≈ 552px fits
});
// "ARB 7%" board (S11): red board on the barrier
const boardArbTex = () => ctex("boardArb", 512, 256, (g) => {
  g.clearRect(0, 0, 512, 256);
  g.fillStyle = "#c0353a"; g.fillRect(0, 0, 512, 256);
  g.lineWidth = 10; g.strokeStyle = "#7a1f22"; g.strokeRect(8, 8, 496, 240);
  g.fillStyle = "#ffffff"; g.font = "bold 110px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("ARB 7%", 256, 132);
});
// paving medallion (v3 X4): variegated tile rings — terracotta / ochre / teal / cream /
// rose / olive — the biggest flat area in the day wide shots; hue variety WITHOUT
// touching global saturation. Sits flat on the plaza under the characters.
const medallionTex = () => ctex("medallionSaham", 1024, 1024, (g, r) => {
  g.clearRect(0, 0, 1024, 1024);
  const rings = ["#c96a3f", "#d9a441", "#3f8a7a", "#e8dcc0", "#a34a5a", "#7a9a4a"];
  for (let i = 5; i >= 0; i--) {
    g.beginPath(); g.arc(512, 512, 512 - i * 82, 0, Math.PI * 2);
    g.fillStyle = rings[i % rings.length]; g.fill();
  }
  // radial spokes, alternating cream / dark, + speckles so no ring reads flat
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    g.save(); g.translate(512, 512); g.rotate(a);
    g.fillStyle = k % 2 ? "rgba(232,220,192,0.5)" : "rgba(60,40,30,0.35)";
    g.fillRect(0, -6, 500, 12); g.restore();
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(255,245,220,0.25)" : "rgba(60,40,30,0.2)";
    g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 4, 0, Math.PI * 2); g.fill();
  }
});
// flower-bed carpet (v3 X4): dense multicolour dots on green — garden foreground strips
const flowerBedTex = () => ctex("flowerBedSaham", 512, 128, (g, r) => {
  g.fillStyle = "#4a7a34"; g.fillRect(0, 0, 512, 128);
  const cols = ["#c0353a", "#ffd60a", "#f7f2df", "#e88bb0", "#ff8c42", "#7a5ac9"];
  for (let i = 0; i < 220; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.beginPath(); g.arc(r() * 512, 10 + r() * 108, 3 + r() * 5, 0, Math.PI * 2); g.fill();
  }
});
// (bunting DIHAPUS 8 Des — menghalangi S7a/S14a/S15a; lihat gardenSet)

type Mats = Record<string, THREE.Material>;
const NIGHT_CLOUD = { lit: "#8fa3cc", mid: "#5a6d9c", shade: "#2c3a5e" };

export class Saham2World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "night" | "golden" | "dusk", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private stars: THREE.Points;
  private daySet = new THREE.Group();
  private nightSet = new THREE.Group();
  private gardenSet = new THREE.Group();
  private coinGroup = new THREE.Group();
  private coinDisc: THREE.Group;
  private barrierGroup = new THREE.Group();
  private barrierBar: THREE.Mesh;
  private hookCoinGroup = new THREE.Group();
  private gateGroup = new THREE.Group();
  private gatePanel!: THREE.Mesh;
  private boardGroup = new THREE.Group();
  private boardSaham!: THREE.Mesh;
  private boardKripto!: THREE.Mesh;
  private boardOjk!: THREE.Mesh;
  private boardLot!: THREE.Mesh;
  private clockGroup2 = new THREE.Group();
  private hourHand!: THREE.Mesh;
  private minHand!: THREE.Mesh;
  private scaleGroup = new THREE.Group();
  private scaleBeam!: THREE.Group;
  private stackGroup = new THREE.Group();
  private stackSheets: THREE.Mesh[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root, M: Mats = {};
    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, NIGHT_CLOUD)),
      dusk: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dusk.cloud)),
    };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    // stars (night only): 400 points on the upper sky dome
    {
      const r = rng(7), n = 400, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, el = Math.asin(0.12 + r() * 0.88), d = 900;
        pos[i * 3] = Math.cos(a) * Math.cos(el) * d; pos[i * 3 + 1] = Math.sin(el) * d; pos[i * 3 + 2] = Math.sin(a) * Math.cos(el) * d;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      this.stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false }));
      this.stars.frustumCulled = false; this.stars.layers.set(NOINK);
      R.add(this.stars);
    }

    // ---- materials ----
    M.cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    M.grass = lam("grassHD", () => ({ map: grassHD() }));
    M.stoneDark = lam("stoneDarkSaham", () => ({ map: stoneHD("stoneDarkSaham", ["#3a3f52", "#333848", "#414659", "#2c3142"], "#222636") }));
    M.stone = lam("stoneSaham", () => ({ map: stoneHD("stoneSaham", ["#ddd0bf", "#d3c5b3", "#e5d9c9", "#cabba8"], "#a39584") }));
    M.facade = lam("facadeSaham", () => ({ map: facadeHD("towerSaham", 6, 14, { wall: "#c9b896", shutter: "#2f3a5c" }) }));
    M.glass = lam("glassSaham", () => ({ color: "#7fb8d8" }));
    M.dark = lam("darkSaham", () => ({ color: "#2a2622" }));
    M.red = lam("redSaham", () => ({ color: "#c0353a" }));
    M.white = lam("whiteSaham", () => ({ color: "#f1efe6" }));
    M.wood = lam("woodSaham", () => ({ map: stoneHD("woodSaham", ["#8a6a44", "#7d5f3c", "#96744e", "#745736"], "#5d4526") }));
    M.nightBox = lam("nightBoxSaham", () => ({ color: "#141a2e" }));
    M.gold = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 0.6) });
    M.goldBright = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.2, 0.9) });
    M.nodeGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 1.6, 2.4) });
    M.nodeGlow2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 2.2, 1.2) }); // green node
    M.nodeGlow3 = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.5) }); // gold node
    M.windowGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.2, 0.6) });
    M.windowGlow2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 1.8, 2.2) }); // cyan window
    M.windowGlow3 = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.0, 1.3) }); // rose window
    // v1.3 (B3 — penyebab tepi v1.2 cuma 1,11%): repeat LAMA stoneDark/cobble = 7
    // di atas bidang 220 m -> 1 tile ~31 m, 1 batu ~9 m lebar = praktis DATAR
    // pada skala frame. stoneDark/cobble 7 -> 28 (tile ~7,9 m, batu ~2,2 m),
    // grass 45 -> 72 (tile ~3,1 m). Pola #59 (tekstur painterly), BUKAN salin kode.
    for (const [m, r] of [[M.cobble, 28], [M.grass, 72], [M.stoneDark, 28]] as const) {
      const mm = m as THREE.MeshLambertMaterial;
      if (mm.map) { mm.map.wrapS = mm.map.wrapT = THREE.RepeatWrapping; mm.map.repeat.set(r, r); }
    }

    // ---- day set: cobble plaza, corporate tower, shield, pedestal, city backdrop ----
    {
      const g = new THREE.PlaneGeometry(220, 220); g.rotateX(-Math.PI / 2);
      const ground = new THREE.Mesh(g, M.cobble); ground.receiveShadow = true; this.daySet.add(ground);
      // corporate tower (~42 m) at TOWER_AT, front face toward the cameras (+z)
      const tower = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(16, 3, 16), M.stoneDark); base.position.y = 1.5; base.castShadow = true; tower.add(base);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(14, 42, 14), M.facade); shaft.position.y = 24; shaft.castShadow = true; shaft.receiveShadow = true; tower.add(shaft);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(15, 2, 15), M.stoneDark); crown.position.y = 46; crown.castShadow = true; tower.add(crown);
      const glassTop = new THREE.Mesh(new THREE.BoxGeometry(10, 3, 10), M.glass); glassTop.position.y = 48.5; tower.add(glassTop);
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4, 0.4), M.dark); door.position.set(0, 2, 7.1); tower.add(door);
      tower.position.set(TOWER_AT[0], 0, TOWER_AT[2]);
      this.daySet.add(tower);
      // shield pictogram on the tower front, high up (S3)
      const shield = new THREE.Mesh(new THREE.PlaneGeometry(5, 6.25),
        new THREE.MeshBasicMaterial({ map: shieldTex(), transparent: true, fog: false }));
      shield.position.set(TOWER_AT[0], 26, TOWER_AT[2] + 7.2); shield.layers.set(NOINK);
      this.daySet.add(shield);
      // pedestal (S14): certificate + coin side by side
      const ped = new THREE.Group();
      const stone = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 1.5), M.stone); stone.position.y = 0.6; stone.castShadow = true; stone.receiveShadow = true; ped.add(stone);
      const cert = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.2),
        new THREE.MeshBasicMaterial({ map: certTex(), transparent: true, fog: false }));
      cert.position.set(-0.6, 2.3, -0.2); cert.rotation.x = -0.12; cert.layers.set(NOINK); ped.add(cert);
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.15, 24), M.gold);
      coin.position.set(0.9, 1.28, 0.2); ped.add(coin);
      ped.position.set(PEDESTAL_AT[0], 0, PEDESTAL_AT[2]);
      this.daySet.add(ped);
      // city backdrop: a few plain blocks with windows, far behind the tower
      for (const [x, z, w, h, d] of [[-42, -42, 12, 18, 12], [-26, -48, 10, 26, 10], [30, -44, 14, 22, 12], [46, -38, 10, 15, 10]] as const) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.facade);
        b.position.set(x, h / 2, z); b.castShadow = true; this.daySet.add(b);
      }
      // v3 X4: paving medallion — variegated tile rings under the characters, the
      // biggest flat hue area in the day wide shots (S2/S4/S5/S6/S13a)
      const med = new THREE.Mesh(new THREE.CircleGeometry(6, 48),
        new THREE.MeshLambertMaterial({ map: medallionTex() }));
      med.rotation.x = -Math.PI / 2; med.position.set(0, 0.02, 4); med.receiveShadow = true;
      this.daySet.add(med);
      // v3 X4 (§2 butir 2): 4 tiang panji warna (merah/hijau/emas/biru) di tepi
      // belakang plaza (z=-4) — hue di wide siang S2/S4/S5/S6/S13a; di belakang
      // papan (z=-2) sehingga bendera (y 4,45–5,35) tampil di atas papan
      // melawan langit; jauh dari karakter (±2,5, z 6) dan dari semua papan.
      const poleCols = ["#c0353a", "#2e9e5b", "#ffd60a", "#2b6fd6"];
      for (const [pi, px] of [-4.5, -1.5, 1.5, 4.5].entries()) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.5, 8),
          new THREE.MeshLambertMaterial({ color: "#4a3f35" }));
        pole.position.set(px, 2.75, -4); this.daySet.add(pole);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.9),
          new THREE.MeshBasicMaterial({ color: poleCols[pi], side: THREE.DoubleSide }));
        flag.position.set(px + 0.68, 4.9, -4); this.daySet.add(flag);
      }
    }
    R.add(this.daySet);

    // ---- night set: dark ground, skyline, node network, clock ----
    {
      const g = new THREE.PlaneGeometry(220, 220); g.rotateX(-Math.PI / 2);
      const ground = new THREE.Mesh(g, M.stoneDark); ground.position.y = -0.02; ground.receiveShadow = true; this.nightSet.add(ground);
      // skyline silhouettes with a few lit windows
      const skyline: [number, number, number, number, number][] = [
        [-38, -34, 9, 20, 9], [-24, -42, 11, 26, 10], [-8, -36, 8, 15, 8], [6, -44, 12, 24, 11],
        [24, -34, 9, 17, 9], [38, -42, 10, 22, 10], [-48, -44, 8, 13, 8], [48, -32, 8, 14, 8],
      ];
      for (const [bi, [x, z, w, h, d]] of skyline.entries()) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.nightBox);
        b.position.set(x, h / 2, z); this.nightSet.add(b);
        for (let k = 0; k < 3; k++) {
          // v3 X4: windows in 3 hues (gold / cyan / rose) instead of 1 — hue variety at night
          const winMat = [M.windowGlow, M.windowGlow2, M.windowGlow3][(k + bi) % 3];
          const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), winMat);
          win.position.set(x - w / 4 + (k % 2) * w / 2, 3 + k * 4, z + d / 2 + 0.05);
          this.nightSet.add(win);
        }
      }
      // node cubes + connecting lines (S5)
      const nodes: V3[] = [[2, 5, -8], [8, 7, -12], [-2, 8, -14], [12, 4, -6], [5, 9, -18], [-6, 6, -10], [16, 8, -14], [0, 4, -4]];
      for (const [ni, [x, y, z]] of nodes.entries()) {
        // v3 X4: nodes in 3 hues (cyan / green / gold)
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), [M.nodeGlow, M.nodeGlow2, M.nodeGlow3][ni % 3]);
        c.position.set(x, y, z); this.nightSet.add(c);
      }
      const links: [number, number][] = [[0, 1], [1, 2], [2, 4], [4, 6], [6, 7], [7, 3], [3, 0], [1, 5], [5, 2]];
      const lp: number[] = [];
      for (const [a, b] of links) lp.push(...nodes[a], ...nodes[b]);
      const lg = new THREE.BufferGeometry();
      lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(lp), 3));
      this.nightSet.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#7dd8ff", transparent: true, opacity: 0.6 })));
      // plaza floor props (B3/T1: the night ground is not flat — carts, bushes,
      // lanterns fill the dead space in the wide shots; all clear of the
      // character homes (+-2.5, z 6) and of the S5 walk line)
      for (const [x, z] of [[-8, 10], [10, 12]] as const) {
        const cart = kitClone(kit, "cart", 1.6);
        if (cart) { cart.position.set(x, 0, z); cart.rotation.y = (x > 0 ? -0.5 : 0.6); this.nightSet.add(cart); }
      }
      for (const [x, z] of [[-6, 14], [8, 16], [-12, -2]] as const) {
        const bush = kitClone(kit, "plant_bushDetailed", 1.3);
        if (bush) { bush.position.set(x, 0, z); this.nightSet.add(bush); }
      }
      for (const [x, z] of [[-4, 10], [6, 14]] as const) {
        const lamp = kitClone(kit, "lantern", 2.0);
        if (lamp) { lamp.position.set(x, 0, z); this.nightSet.add(lamp); }
      }
    }
    R.add(this.nightSet);

    // ---- coin monument (night + S1 hook): stone pedestal + glowing gold disc ----
    {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(5, 3.5, 2.5), M.stone);
      ped.position.set(COIN_AT[0], 1.75, COIN_AT[2]); ped.castShadow = true; ped.receiveShadow = true; this.coinGroup.add(ped);
      this.coinDisc = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.5, 32), M.gold);
      disc.rotation.x = Math.PI / 2; this.coinDisc.add(disc);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.54, 32), M.goldBright);
      face.rotation.x = Math.PI / 2; this.coinDisc.add(face);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.18, 8, 32), M.goldBright);
      this.coinDisc.add(rim);
      this.coinDisc.position.set(COIN_AT[0], COIN_AT[1], COIN_AT[2]);
      this.coinGroup.add(this.coinDisc);
      // v3 X4: scattered gold coins at the monument foot (S12) — warm hue + luminance
      // on the dark night ground; clear of the Trader's S12a spot (10,0,-4)
      const cr = rng(23);
      for (let i = 0; i < 10; i++) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 16), M.goldBright);
        c.position.set(COIN_AT[0] - 3 + cr() * 6, 0.04, COIN_AT[2] + 4 + cr() * 4);
        c.rotation.y = cr() * Math.PI;
        this.coinGroup.add(c);
      }
    }
    R.add(this.coinGroup);

    // ---- garden set (golden): grass, fence, tended tree, flowers, wild forest ----
    {
      const g = new THREE.PlaneGeometry(220, 220); g.rotateX(-Math.PI / 2);
      const ground = new THREE.Mesh(g, M.grass); ground.position.y = -0.04; ground.receiveShadow = true; this.gardenSet.add(ground);
      // white picket fence around the garden rect x -14..14, z -8..16
      const fence = new THREE.Group();
      const postGeo = new THREE.BoxGeometry(0.16, 1.1, 0.16);
      const railGeoX = new THREE.BoxGeometry(28, 0.12, 0.08);
      const railGeoZ = new THREE.BoxGeometry(0.08, 0.12, 24);
      for (let x = -14; x <= 14; x += 3.5) for (const z of [-8, 16]) {
        const p = new THREE.Mesh(postGeo, M.white); p.position.set(x, 0.55, z); fence.add(p);
      }
      for (let z = -8; z <= 16; z += 4) for (const x of [-14, 14]) {
        const p = new THREE.Mesh(postGeo, M.white); p.position.set(x, 0.55, z); fence.add(p);
      }
      for (const z of [-8, 16]) for (const y of [0.45, 0.9]) {
        const r = new THREE.Mesh(railGeoX, M.white); r.position.set(0, y, z); fence.add(r);
      }
      for (const x of [-14, 14]) for (const y of [0.45, 0.9]) {
        const r = new THREE.Mesh(railGeoZ, M.white); r.position.set(x, y, 4); fence.add(r);
      }
      this.gardenSet.add(fence);
      // tended tree + flowers inside the fence (small: it must not dwarf the investor)
      const tree = kitClone(kit, "tree_oak", 4);
      if (tree) { tree.position.set(GARDEN_TREE[0], 0, GARDEN_TREE[2]); this.gardenSet.add(tree); }
      const flowerCols = ["#c0353a", "#ffd60a", "#f7f2df", "#e88bb0", "#ff8c42"];
      const fr = rng(11);
      for (let i = 0; i < 36; i++) { // v3 X4: 12 -> 36 flowers, 5 hues
        let x = -11 + fr() * 20, z = -5 + fr() * 18;
        // keep-out (8 Des, staging): #12/#30 menutupi sertifikat di S10b/S14b —
        // pindah ke balik badan Trader (tersembunyi dari kamera S10b/S14b);
        // fr() tetap dipanggil 2×/bunga, posisi bunga lain TIDAK berubah
        if (i === 11) { x = 2.40; z = 6.13; }
        if (i === 29) { x = 1.92; z = 7.73; }
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 5),
          new THREE.MeshLambertMaterial({ color: "#3a7a3a" }));
        stem.position.set(x, 0.25, z); this.gardenSet.add(stem);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6),
          new THREE.MeshBasicMaterial({ color: flowerCols[i % flowerCols.length] }));
        head.position.set(x, 0.55, z); this.gardenSet.add(head);
      }
      // v3 X4: flower-bed carpets along the front fence (foreground hue in S7/S14/S15 wides)
      for (const x of [-8, 0, 8]) {
        const bed = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.14, 1.1),
          new THREE.MeshLambertMaterial({ map: flowerBedTex() }));
        bed.position.set(x, 0.07, 14); bed.receiveShadow = true; this.gardenSet.add(bed);
      }
      // v3 X4: bunting DIHAPUS (8 Des, staging): bidang 26×2,4 m di z=15.5 tepat di
      // antara kamera S7a/S14a/S15a (di luar pagar, z 18-20) dan karakter — 2 bendera
      // raksasa menutupi ~50% frame f820, karakter hanya kepalanya terlihat.
      // wild forest (dense Kenney trees) around FOREST_AT
      const forestKinds = ["tree_detailed", "tree_cone", "tree_fat", "tree_oak"];
      const forestSpots: [number, number][] = [[10, -8], [14, -10], [18, -6], [22, -2], [12, 2], [16, 6], [20, 10], [24, 4], [10, 12], [14, 14], [18, 12], [22, 14]];
      forestSpots.forEach(([x, z], i) => {
        const o = kitClone(kit, forestKinds[i % forestKinds.length], 7 + (i % 4) * 1.2);
        if (!o) return;
        o.position.set(x, 0, z); o.rotation.y = (i * 1.7) % 6; this.gardenSet.add(o);
      });
      for (const [x, z] of [[8, -4], [24, 10], [12, 16], [20, -10]] as const) {
        const b = kitClone(kit, "plant_bushDetailed", 1.4);
        if (!b) continue;
        b.position.set(x, 0, z); this.gardenSet.add(b);
      }
    }
    R.add(this.gardenSet);

    // ---- red barrier (S10): two posts + striped bar that STANDS at 1.2 m as the limit line ----
    // posts at LOCAL x -3/+3 so the 6.4 m bar spans exactly between them
    {
      for (const x of [-3, 3]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.6, 0.3), M.dark);
        post.position.set(x, 1.3, 0); this.barrierGroup.add(post);
      }
      this.barrierBar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.45, 0.4),
        new THREE.MeshLambertMaterial({ map: stripeTex() }));
      this.barrierBar.castShadow = true; this.barrierGroup.add(this.barrierBar);
      this.barrierGroup.position.set(BARRIER_AT[0], 0, BARRIER_AT[2]);
      const arb = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2),
        new THREE.MeshBasicMaterial({ map: boardArbTex(), transparent: true, fog: false }));
      arb.position.set(0, 2.4, 0.25); arb.layers.set(NOINK); this.barrierGroup.add(arb);
    }
    R.add(this.barrierGroup);

    // ---- hook coin (S1 only): giant gold disc emerging from the Trader's phone ----
    {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.25, 32), M.gold);
      disc.rotation.x = Math.PI / 2; this.hookCoinGroup.add(disc);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.27, 32), M.goldBright);
      face.rotation.x = Math.PI / 2; this.hookCoinGroup.add(face);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.09, 8, 32), M.goldBright);
      this.hookCoinGroup.add(rim);
      this.hookCoinGroup.position.set(HOOK_COIN_AT[0], HOOK_COIN_AT[1], HOOK_COIN_AT[2]);
      this.hookCoinGroup.visible = false;
    }
    R.add(this.hookCoinGroup);

    // ---- exchange gate (S1c): two posts + a sliding panel the Investor closes ----
    {
      for (const x of [-2.2, 2.2]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.4, 0.4), M.dark);
        post.position.set(x, 1.7, 0); this.gateGroup.add(post);
      }
      this.gatePanel = new THREE.Mesh(new THREE.BoxGeometry(4.0, 3.0, 0.15), M.red);
      this.gatePanel.position.set(0, 1.5, 0); this.gatePanel.castShadow = true; this.gateGroup.add(this.gatePanel);
      const top = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.3, 0.3), M.dark);
      top.position.set(0, 3.5, 0); this.gateGroup.add(top);
      this.gateGroup.position.set(GATE_AT[0], 0, GATE_AT[2]);
      this.gateGroup.visible = false;
    }
    R.add(this.gateGroup);

    // ---- diegetic boards: saham (S2a) / kripto (S2b) / OJK-BEI (S4) / 1 LOT (S10) ----
    {
      const mk = (tex: THREE.Texture, w: number, h: number, at: V3) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false }));
        m.position.set(at[0], at[1], at[2]); m.layers.set(NOINK); this.boardGroup.add(m); return m;
      };
      // v1.2: boards are toggled PER SHOT (v1 showed all four whenever the group was
      // visible — the LOT board leaked into S2b and overlapped the kripto board in S10b).
      this.boardSaham = mk(boardSahamTex(), 2.6, 3.25, BOARD_SAHAM_AT);
      this.boardKripto = mk(boardKriptoTex(), 2.6, 3.25, BOARD_KRIPTO_AT);
      this.boardOjk = mk(boardOjkTex(), 2.6, 3.25, BOARD_OJK_AT);
      this.boardLot = mk(boardLotTex(), 3.4, 1.36, BOARD_LOT_AT);
      this.boardGroup.visible = false;
    }
    R.add(this.boardGroup);

    // ---- exchange clock with MOVING hands (S5/S6/S8/S13a): face + 2 hand meshes ----
    {
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6),
        new THREE.MeshBasicMaterial({ map: clockTex(), transparent: true, fog: false }));
      face.layers.set(NOINK); this.clockGroup2.add(face);
      const handGeo = (len: number, w: number) => {
        const geo = new THREE.BoxGeometry(w, len, 0.05);
        geo.translate(0, len / 2, 0); // pivot at the base (clock centre)
        return geo;
      };
      this.hourHand = new THREE.Mesh(handGeo(0.7, 0.14), new THREE.MeshBasicMaterial({ color: "#241726" }));
      this.hourHand.position.z = 0.06; this.clockGroup2.add(this.hourHand);
      this.minHand = new THREE.Mesh(handGeo(1.0, 0.1), new THREE.MeshBasicMaterial({ color: "#c0353a" }));
      this.minHand.position.z = 0.1; this.clockGroup2.add(this.minHand);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12), new THREE.MeshBasicMaterial({ color: "#c0353a" }));
      pin.rotation.x = Math.PI / 2; pin.position.z = 0.12; this.clockGroup2.add(pin);
      this.clockGroup2.position.set(CLOCK_AT[0], CLOCK_AT[1], CLOCK_AT[2]);
      this.clockGroup2.visible = false;
    }
    R.add(this.clockGroup2);

    // ---- balance scale (S7 reveal): post + beam that TIPS + two hanging pans ----
    {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.6, 8), M.dark);
      post.position.set(0, 0.8, 0); this.scaleGroup.add(post);
      this.scaleBeam = new THREE.Group();
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 0.09), M.wood);
      this.scaleBeam.add(beam);
      for (const x of [-1.1, 1.1]) {
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.12, 16), M.gold);
        pan.position.set(x, -0.45, 0); this.scaleBeam.add(pan);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), M.dark);
        rod.position.set(x, -0.2, 0); this.scaleBeam.add(rod);
      }
      this.scaleBeam.position.set(0, 1.6, 0); this.scaleGroup.add(this.scaleBeam);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.7), M.dark);
      base.position.set(0, 0.06, 0); this.scaleGroup.add(base);
      this.scaleGroup.position.set(SCALE_AT[0], 0, SCALE_AT[2]);
      this.scaleGroup.visible = false;
    }
    R.add(this.scaleGroup);

    // ---- stack of 100 sheets (S10): table + 12 thin sheet layers that grow as Trader counts ----
    {
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 1.0), M.wood);
      table.position.set(0, 0.75, 0); table.castShadow = true; this.stackGroup.add(table);
      for (const x of [-0.7, 0.7]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 0.1), M.dark);
        leg.position.set(x, 0.375, 0); this.stackGroup.add(leg);
      }
      for (let i = 0; i < 12; i++) {
        const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.75),
          new THREE.MeshLambertMaterial({ color: i % 2 ? "#f7f2df" : "#efe8d2" }));
        sheet.position.set(0, 0.83 + i * 0.035, 0); sheet.visible = false;
        this.stackSheets.push(sheet); this.stackGroup.add(sheet);
      }
      this.stackGroup.position.set(STACK_AT[0], 0, STACK_AT[2]);
      this.stackGroup.visible = false;
    }
    R.add(this.stackGroup);

    // ---- foreground framing objects (P7): built once, toggled per frame ----
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], light = lightAt(f), L = LIGHTS[light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground);
    // v3 X4 (KECERAHAN, bukan saturasi): lift malam/dusk SAHAM2 saja — frame malam v1.3
    // lum 35-85 + colorful 34-65; hemi 0,30->0,42 dan sunI 1,2->1,7 (night) supaya
    // lum_mean ≥120 tercapai di lebih banyak frame malam + rentang luminansi naik.
    const nightLift = light === "night" ? 1.4 : light === "dusk" ? 1.15 : 1;
    this.hemi.intensity = L.hemiI * nightLift;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * nightLift;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc (golden) / moon disc (night), clouds, stars ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const isNight = light === "night";
    const isDusk = light === "dusk";
    const showDisc = s.light === "golden" || isNight || isDusk;
    this.sunDisc.visible = this.sunHalo.visible = showDisc;
    if (showDisc) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      const ang = isNight ? 0.9 : 1.7; // the moon is smaller than the golden/dusk sun
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(ang)));
      (this.sunDisc.material as THREE.SpriteMaterial).color.set(isNight ? 1.6 : isDusk ? 5.0 : 6.0, isNight ? 1.6 : isDusk ? 2.2 : 4.4, isNight ? 1.5 : isDusk ? 1.2 : 2.4);
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    this.stars.visible = isNight;
    const cloudT = t * 1.5;
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[light][i % 4];
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      m.position.set(Math.cos(a) * d + cloudT * 8 - 160, 120 + (i % 4) * 38, Math.sin(a) * d);
    }
    // ---- set visibility: one set per shot (lightAt: S13 splits day -> night at f1706) ----
    // dusk (S11) uses the night set (coin monument + skyline) under a fire sky.
    this.daySet.visible = light === "day";
    this.nightSet.visible = isNight || isDusk;
    this.gardenSet.visible = light === "golden";
    this.coinGroup.visible = isNight || isDusk;
    this.barrierGroup.visible = id === 11;
    this.hookCoinGroup.visible = id === 1;
    this.gateGroup.visible = id === 1;
    this.boardGroup.visible = id === 2 || id === 4 || id === 10;
    // v1.2: only the boards each shot is ABOUT (S2: saham+kripto; S4: saham+OJK hall;
    // S10: LOT only — the kripto board used to overlap the LOT board in S10b).
    this.boardSaham.visible = id === 2 || id === 4;
    this.boardKripto.visible = id === 2;
    this.boardOjk.visible = id === 4;
    this.boardLot.visible = id === 10;
    this.clockGroup2.visible = id === 5 || id === 6 || id === 8 || (id === 13 && f < 1706);
    this.scaleGroup.visible = id === 7;
    this.stackGroup.visible = id === 10;
    // ---- foreground framing objects: inside their frames AND their own shot ----
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- coin monument: STANDS at 6 m, EXCEPT S12 it FALLS 6 -> 0.5 m (crypto falls at midnight) ----
    this.coinDisc.position.set(COIN_AT[0], coinY(f), COIN_AT[2] + 6 * coinFallK(f));
    // ---- ARB barrier: the bar STANDS at 1.2 m, EXCEPT S11 it FALLS to 0.15 m on "jatuh" ----
    this.barrierBar.position.set(0, barrierY(f), 0);
    // ---- hook coin: emerges from the Trader's phone, scale 0 -> 1 over f0-100 ----
    const hk = hookCoinK(f);
    this.hookCoinGroup.scale.setScalar(Math.max(0.001, hk));
    this.hookCoinGroup.position.set(HOOK_COIN_AT[0], HOOK_COIN_AT[1] + 0.6 * hk, HOOK_COIN_AT[2]);
    // ---- exchange gate: panel slides shut f60-120 (Investor closes it) ----
    // v1 bug: px = -1.9*gateK moved the panel AWAY from the opening (open at the end).
    // v1.1: panel starts parked left (open, px=-4) and slides to centre (closed, px=0).
    this.gatePanel.position.x = -4.0 * (1 - gateK(f));
    // ---- exchange clock hands: slow sweep S5/S6, fast spin S8 ----
    const hands = clockHands(f);
    this.hourHand.rotation.z = -hands.hour;
    this.minHand.rotation.z = -hands.min;
    // ---- scale beam: tips on the reveal ----
    this.scaleBeam.rotation.z = scaleTilt(f);
    // ---- stack of sheets: grows as Trader counts ----
    const nSheets = 1 + Math.floor(stackK(f) * 11);
    this.stackSheets.forEach((sh, i) => { sh.visible = i < nSheets; });
    // ---- cast ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = saham2Stage(id, t, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = light === "golden" ? "#ffcf9e" : light === "dusk" ? "#ff9a6a" : light === "night" ? "#b9c8ff" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    noInkFallback(this.root);
    return focus;
  }
}
