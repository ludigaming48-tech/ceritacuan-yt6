// The KRISIS 1998 world (CeritaCuan #14, YT 6 style): one three.js scene, three sets
// that toggle by shot — a day corporate plaza (bank door + tower), a night
// indigo city, and a golden garden. New vs JualPanikWorld: bungkus mi + label
// harga 3-step (S1), lembar rupiah menyusut + papan "Rp2.400 = $1" (S2),
// papan kurs 3-step 2.400→16.000 (S3), pesawat modal asing + tali tambang (S4),
// pasar 3 kios + papan harga naik (S5), deretan 4 pintu bank menutup (S6),
// dompet kosong terbuka (S7), perisai "100% DIJAMIN" naik (S8), tameng
// "DANA DARURAT" (S9), karung $ membesar (S10), kalender + papan "MASA DEPAN"
// (S11), papan "KOMEN DI BAWAH!" (S12).
// Reused from #13: day plaza + tower, bank door (doorTex), table (S1/S7),
// calendar (S11), shield (shieldTex), crowd outfits, golden garden (S8-S12).
// update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, lam, Kit, kitClone } from "../bridge/build";
import { ctex, stoneHD, cobbleHD, grassHD, facadeHD, cloudHD, rng } from "../bridge/paint";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, noInkFallback } from "../bridge/ink";
import { Pool, Actor, Fx, krisis1998Stage } from "./cast";
import { FPS, SHOTS, camAt, smooth, V3, ShotDef, TOWER_AT, COIN_AT, PEDESTAL_AT, GARDEN_TREE, FOREST_AT, FOREGROUND, TABLE_AT, SAFE_AT, SCALE_AT, CAL_AT, CHART_AT, FLAG_AT, SHIELD_AT, DOOR_AT, BOARD_AT, NOODLE_AT, PRICE_AT, RUPIAH_AT, RATE_BOARD_AT, KURS_AT, PLANE_AT, ROPE_AT, MARKET_AT, BANKROW_AT, WALLET_AT, SHIELD_RISE_AT, SHIELD2_AT, SACK_AT, towerLeanAt, safeOpenAt, scaleSwayAt, buttonPressAt, bookOpenAt, writeAt, clockHandsAt, chartBarAt, priceStepAt, rupiahShrinkAt, kursStepAt, planeFlyAt, ropeDropAt, marketStepAt, doorCloseAt, walletOpenAt, shieldRiseAt, shield2RiseAt, sackGrowAt } from "./story";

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
// clock face WITHOUT hands (S5 giant clock — hands are separate meshes that spin)
const clockFaceTex = () => ctex("clockFaceJual", 512, 512, (g) => {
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
  g.beginPath(); g.arc(256, 256, 16, 0, Math.PI * 2); g.fillStyle = "#c0353a"; g.fill();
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
// chat-bubble pictogram (S3, NO text): green/white bubbles + a rising chart line
const chatTex = () => ctex("chatFomo", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  const bubble = (x: number, y: number, w: number, h: number, col: string, tailLeft: boolean) => {
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(x, y, w, h, 28); g.fill();
    g.beginPath();
    if (tailLeft) { g.moveTo(x + 30, y + h); g.lineTo(x + 8, y + h + 26); g.lineTo(x + 62, y + h); }
    else { g.moveTo(x + w - 30, y + h); g.lineTo(x + w - 8, y + h + 26); g.lineTo(x + w - 62, y + h); }
    g.closePath(); g.fill();
  };
  // incoming (white) bubble + outgoing (green) bubble, abstract lines inside (not letters)
  bubble(36, 40, 300, 120, "#f1efe6", true);
  g.fillStyle = "#b9c4d8";
  for (let i = 0; i < 2; i++) g.fillRect(66, 76 + i * 34, 240 - i * 50, 12);
  bubble(176, 200, 300, 120, "#7dd87d", false);
  g.fillStyle = "#2e7a2e";
  for (let i = 0; i < 2; i++) g.fillRect(206, 236 + i * 34, 240 - i * 50, 12);
  // rising chart line (green) across the third bubble
  bubble(36, 360, 440, 200, "#f1efe6", true);
  g.beginPath(); g.moveTo(70, 520); g.lineTo(170, 460); g.lineTo(250, 490); g.lineTo(350, 410); g.lineTo(440, 400);
  g.lineWidth = 14; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#1e9e4a"; g.stroke();
  // chart arrow head
  g.beginPath(); g.moveTo(440, 400); g.lineTo(408, 398); g.lineTo(436, 428); g.closePath(); g.fillStyle = "#1e9e4a"; g.fill();
});

// envelope pictogram (no text): coloured paper + flap triangle + gold seal
const envelopeTex = (col: string) => ctex("envDepo" + col.replace("#", ""), 256, 192, (g) => {
  g.clearRect(0, 0, 256, 192);
  g.fillStyle = col; g.fillRect(8, 8, 240, 176);
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 176);
  g.beginPath(); g.moveTo(8, 8); g.lineTo(128, 100); g.lineTo(248, 8); g.closePath();
  // v1.2: flap KREM pekat (v1.1 rgba 0.25 tak terbaca — amplop tampak lempeng gelap)
  g.fillStyle = "#f7f2df"; g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.arc(128, 110, 16, 0, Math.PI * 2); g.fillStyle = "#d9a441"; g.fill();
});
// calendar pictogram (no text): cream page + header bar + grid, one date circled red
const calendarTex = () => ctex("calDepo", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  g.fillStyle = "#f7f2df"; g.fillRect(24, 24, 464, 592);
  g.lineWidth = 8; g.strokeStyle = "#241726"; g.strokeRect(24, 24, 464, 592);
  g.fillStyle = "#c0353a"; g.fillRect(24, 24, 464, 90);
  g.fillStyle = "#8a7f5c";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g.fillRect(64 + c * 80, 160 + r * 100, 48, 48);
  g.beginPath(); g.arc(104, 210, 42, 0, Math.PI * 2);
  g.lineWidth = 10; g.strokeStyle = "#c0353a"; g.stroke();
});
// chart pictogram (no text): dark screen + bars + yellow line
const chartTex = () => ctex("chartDepo", 512, 384, (g) => {
  g.fillStyle = "#141a2e"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#3a4a6a"; g.lineWidth = 3;
  for (let y = 64; y < 384; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = "#1e9e4a";
  for (let i = 0; i < 8; i++) { const h = 40 + ((i * 37) % 120); g.fillRect(40 + i * 56, 320 - h, 28, h); }
  g.beginPath(); g.moveTo(30, 300); g.lineTo(130, 220); g.lineTo(210, 250); g.lineTo(310, 150); g.lineTo(410, 180); g.lineTo(480, 110);
  g.lineWidth = 12; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#ffd60a"; g.stroke();
});
// flag pictogram (no text): red over white, two bands
const flagTex = () => ctex("flagDepo", 256, 160, (g) => {
  g.fillStyle = "#c0353a"; g.fillRect(0, 0, 256, 80);
  g.fillStyle = "#f7f2df"; g.fillRect(0, 80, 256, 80);
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(0, 0, 256, 160);
});
// bank door pictogram (no text): dark blue arched door + gold handle + steps
// v1.2: biru diterangkan + gagang diperbesar (v1.1 monolit gelap, detail tak terbaca)
const doorTex = () => ctex("doorDepo", 256, 384, (g) => {
  g.clearRect(0, 0, 256, 384);
  g.fillStyle = "#3a4a72"; g.fillRect(28, 60, 200, 324);
  g.beginPath(); g.arc(128, 60, 100, Math.PI, 0); g.fillStyle = "#3a4a72"; g.fill();
  g.strokeStyle = "#f7f2df"; g.lineWidth = 6; g.strokeRect(28, 60, 200, 324);
  g.beginPath(); g.arc(128, 60, 100, Math.PI, 0); g.stroke();
  g.strokeStyle = "#241726"; g.lineWidth = 4; g.strokeRect(28, 60, 200, 324);
  g.beginPath(); g.arc(196, 240, 22, 0, Math.PI * 2); g.fillStyle = "#d9a441"; g.fill();
  g.fillStyle = "#8a8f9c"; g.fillRect(8, 340, 240, 20); g.fillRect(0, 364, 256, 20);
});
// diegetic text label (kanonik R4 — papan bertulis BOLEH, badge overlay dilarang):
// bold canvas text on a coloured board. `lines` = centred lines, `size` px each.
const labelTex = (name: string, lines: string[], bg: string, fg: string, size: number, w = 512, h = 320) => ctex(name, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `bold ${size}px sans-serif`;
  const n = lines.length;
  lines.forEach((ln, i) => g.fillText(ln, w / 2, (h / (n + 1)) * (i + 1)));
});
// bungkus mi (S1): kuning + pita merah "MI INSTAN"
const noodleTex = () => ctex("noodleKrisis", 512, 320, (g) => {
  g.fillStyle = "#e8a020"; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 310);
  g.fillStyle = "#c0353a"; g.fillRect(0, 100, 512, 120);
  g.fillStyle = "#f7f2df"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 64px sans-serif"; g.fillText("MI INSTAN", 256, 160);
  g.fillStyle = "#241726"; g.font = "bold 40px sans-serif"; g.fillText("★ ★ ★", 256, 260);
});
// lembar rupiah (S2/S4): hijau + "Rp" + segel emas
const rupiahTex = () => ctex("rupiahKrisis", 512, 256, (g) => {
  g.fillStyle = "#2e7a4a"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#f7f2df"; g.lineWidth = 8; g.strokeRect(12, 12, 488, 232);
  g.fillStyle = "#f7f2df"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 90px sans-serif"; g.fillText("Rp", 256, 128);
  g.beginPath(); g.arc(430, 60, 30, 0, Math.PI * 2); g.fillStyle = "#ffd60a"; g.fill();
});
// red falling chart (S1/S8 backdrop): dark screen + red bars falling + red line down
const redChartTex = () => ctex("redChartJual", 512, 384, (g) => {
  g.fillStyle = "#141a2e"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#3a4a6a"; g.lineWidth = 3;
  for (let y = 64; y < 384; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = "#c0353a";
  const hs = [180, 150, 120, 95, 70, 45, 30, 18];
  for (let i = 0; i < 8; i++) { const h = hs[i]; g.fillRect(40 + i * 56, 320 - h, 28, h); }
  g.beginPath(); g.moveTo(30, 130); g.lineTo(130, 160); g.lineTo(210, 200); g.lineTo(310, 250); g.lineTo(410, 290); g.lineTo(480, 310);
  g.lineWidth = 12; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#ff3b30"; g.stroke();
});
// paper "-10%" (S3): white paper + big red -10%
const paperTex = () => ctex("paperJual", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  g.fillStyle = "#f7f2df"; g.fillRect(24, 24, 464, 592);
  g.lineWidth = 8; g.strokeStyle = "#241726"; g.strokeRect(24, 24, 464, 592);
  g.fillStyle = "#c0353a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 150px sans-serif"; g.fillText("-10%", 256, 300);
  g.fillStyle = "#8a7f5c";
  for (let i = 0; i < 3; i++) g.fillRect(120, 460 + i * 28, 272 - i * 60, 10);
});
// blank book page (S6): cream page + abstract lines (not letters)
const bookPageTex = () => ctex("bookJual", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  g.fillStyle = "#f7f2df"; g.fillRect(24, 24, 464, 592);
  g.lineWidth = 8; g.strokeStyle = "#241726"; g.strokeRect(24, 24, 464, 592);
  g.fillStyle = "#b9c4d8";
  for (let i = 0; i < 6; i++) g.fillRect(80, 120 + i * 64, 352 - (i % 2) * 60, 12);
});
// written plan overlay (S7): the two questions, appear progressively via opacity
const writeTex = () => ctex("writeJual", 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  g.fillStyle = "#241726"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 48px sans-serif"; g.fillText("KENAPA BELI?", 256, 240);
  g.fillText("KAPAN KELUAR?", 256, 360);
});
// giant phone screen: white screen + green check circle + DIJAMIN LPS
const phoneTex = () => ctex("phoneBankrun", 512, 896, (g) => {
  g.fillStyle = "#f7f2df"; g.fillRect(0, 0, 512, 896);
  g.strokeStyle = "#241726"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 884);
  g.beginPath(); g.arc(256, 300, 130, 0, Math.PI * 2); g.fillStyle = "#1e9e4a"; g.fill();
  g.beginPath(); g.moveTo(190, 300); g.lineTo(240, 355); g.lineTo(330, 245);
  g.lineWidth = 36; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#f7f2df"; g.stroke();
  g.fillStyle = "#241726"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 64px sans-serif"; g.fillText("DIJAMIN", 256, 560);
  g.fillText("LPS", 256, 640);
  g.font = "bold 40px sans-serif"; g.fillStyle = "#1e9e4a"; g.fillText("✓ AMAN", 256, 730);
});

// empty board pictogram (no text): white board + dark frame (text lives in captions)
const boardTex = () => ctex("boardDepo", 256, 192, (g) => {
  g.fillStyle = "#f7f2df"; g.fillRect(0, 0, 256, 192);
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 182);
  g.strokeStyle = "#8a7f5c"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(30, 60); g.lineTo(226, 60); g.moveTo(30, 96); g.lineTo(180, 96); g.moveTo(30, 132); g.lineTo(200, 132); g.stroke();
});
type Mats = Record<string, THREE.Material>;
const NIGHT_CLOUD = { lit: "#8fa3cc", mid: "#5a6d9c", shade: "#2c3a5e" };

export class Krisis1998World {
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
  private towerGroup = new THREE.Group();
  private clockGroup = new THREE.Group();
  private tableGroup = new THREE.Group();
  private safeGroup = new THREE.Group();
  private safeDoor!: THREE.Group;
  private scaleGroup = new THREE.Group();
  private scaleBeam!: THREE.Group;
  private calendarGroup = new THREE.Group();
  private chartGroup = new THREE.Group();
  private flagGroup = new THREE.Group();
  private shieldGroup = new THREE.Group();
  private doorGroup = new THREE.Group();
  private boardGroup = new THREE.Group();
  private noodleGroup = new THREE.Group();
  private priceGroup = new THREE.Group();
  private pricePlanes: THREE.Mesh[] = [];
  private rupiahGroup = new THREE.Group();
  private rateBoardGroup = new THREE.Group();
  private kursGroup = new THREE.Group();
  private kursPlanes: THREE.Mesh[] = [];
  private planeGroup = new THREE.Group();
  private ropePivot = new THREE.Group();
  private marketGroup = new THREE.Group();
  private marketPlanes: THREE.Mesh[][] = [];
  private bankRowGroup = new THREE.Group();
  private bankDoors: THREE.Group[] = [];
  private walletGroup = new THREE.Group();
  private walletFlap!: THREE.Group;
  private shieldRiseGroup = new THREE.Group();
  private shield2Group = new THREE.Group();
  private sackGroup = new THREE.Group();
  private hookBoardGroup = new THREE.Group();
  private futureBoardGroup = new THREE.Group();
  private ctaGroup = new THREE.Group();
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
    M.windowGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.2, 0.6) });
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
      const tower = this.towerGroup;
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
      // v1.1: pedestal day-set DIHAPUS — papan sertifikat raksasa + bata + koin
      // emasnya intruder di semua shot day S2/S3/S4/S5/S7/S9 (bukan bagian
      // naskah #11); sertifikat ORI dibawa sebagai prop tangan Investor.
      // city backdrop: a few plain blocks with windows, far behind the tower
      for (const [x, z, w, h, d] of [[-42, -42, 12, 18, 12], [-26, -48, 10, 26, 10], [30, -44, 14, 22, 12], [46, -38, 10, 15, 10]] as const) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.facade);
        b.position.set(x, h / 2, z); b.castShadow = true; this.daySet.add(b);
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
      for (const [x, z, w, h, d] of skyline) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.nightBox);
        b.position.set(x, h / 2, z); this.nightSet.add(b);
        for (let k = 0; k < 3; k++) {
          const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), M.windowGlow);
          win.position.set(x - w / 4 + (k % 2) * w / 2, 3 + k * 4, z + d / 2 + 0.05);
          this.nightSet.add(win);
        }
      }
      // node cubes + connecting lines (S5)
      const nodes: V3[] = [[2, 5, -8], [8, 7, -12], [-2, 8, -14], [12, 4, -6], [5, 9, -18], [-6, 6, -10], [16, 8, -14], [0, 4, -4]];
      for (const [x, y, z] of nodes) {
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), M.nodeGlow);
        c.position.set(x, y, z); this.nightSet.add(c);
      }
      const links: [number, number][] = [[0, 1], [1, 2], [2, 4], [4, 6], [6, 7], [7, 3], [3, 0], [1, 5], [5, 2]];
      const lp: number[] = [];
      for (const [a, b] of links) lp.push(...nodes[a], ...nodes[b]);
      const lg = new THREE.BufferGeometry();
      lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(lp), 3));
      this.nightSet.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#7dd8ff", transparent: true, opacity: 0.6 })));
      // clock pictogram on a pole (S11 — "tidur dulu semalam": time passes)
      // moved into the S11a frame (was (10,3.6,-4): out of frame from the v1 dive camera)
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.4, 8), M.dark);
      pole.position.set(1.8, 1.2, 2); this.clockGroup.add(pole);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6),
        new THREE.MeshBasicMaterial({ map: clockFaceTex(), transparent: true, fog: false }));
      face.position.set(1.8, 3.2, 2); face.scale.setScalar(0.6); face.layers.set(NOINK); this.clockGroup.add(face);
      R.add(this.clockGroup);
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
      for (let i = 0; i < 12; i++) {
        const x = -11 + fr() * 20, z = -5 + fr() * 18;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 5),
          new THREE.MeshLambertMaterial({ color: "#3a7a3a" }));
        stem.position.set(x, 0.25, z); this.gardenSet.add(stem);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6),
          new THREE.MeshBasicMaterial({ color: flowerCols[i % flowerCols.length] }));
        head.position.set(x, 0.55, z); this.gardenSet.add(head);
      }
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

    // ---- NEW (#11): meja 2 amplop (S4) ----
    {
      const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 1.6), M.wood);
      top.position.set(TABLE_AT[0], 0.95, TABLE_AT[2]); top.castShadow = true; this.tableGroup.add(top);
      for (const [dx, dz] of [[-1.5, 0], [1.5, 0]] as const) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), M.dark);
        leg.position.set(TABLE_AT[0] + dx, 0.48, TABLE_AT[2] + dz); this.tableGroup.add(leg);
      }
      // #13: amplop #11 DIHAPUS — meja trading hanya meja + buku + tombol (amplop
      // gelap tak terbaca sebagai objek di S6, membingungkan)
    }
    R.add(this.tableGroup);
    // ---- NEW (#11): brankas kecil (S9) — pintu berengsel terbuka saat S9 ----
    // v1.2: badan BERONGGA (5 panel, depan terbuka) — v1.1 kotak PADAT menelan
    // tumpukan uang (f1720: interior gelap, uang tak terlihat)
    {
      const shell = (w: number, h: number, d: number, x: number, y: number, z: number) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.stoneDark);
        p.position.set(x, y, z); p.castShadow = true; this.safeGroup.add(p);
      };
      shell(1.6, 1.6, 0.1, SAFE_AT[0], 0.8, SAFE_AT[2] - 0.55); // belakang
      shell(1.6, 0.1, 1.2, SAFE_AT[0], 1.55, SAFE_AT[2]);      // atas
      shell(1.6, 0.1, 1.2, SAFE_AT[0], 0.05, SAFE_AT[2]);      // bawah
      shell(0.1, 1.6, 1.2, SAFE_AT[0] - 0.75, 0.8, SAFE_AT[2]); // kiri
      shell(0.1, 1.6, 1.2, SAFE_AT[0] + 0.75, 0.8, SAFE_AT[2]); // kanan
      const pivot = new THREE.Group();
      pivot.position.set(SAFE_AT[0] - 0.65, 0.8, SAFE_AT[2] + 0.62);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 0.12), M.dark);
      door.position.set(0.65, 0, 0);
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), M.gold);
      dial.rotation.x = Math.PI / 2; dial.position.set(0.35, 0.1, 0.08); door.add(dial);
      pivot.add(door); this.safeGroup.add(pivot); this.safeDoor = pivot;
      // tumpukan uang di dalam (terlihat saat pintu terbuka) — emisif + maju 0.15
      for (let i = 0; i < 3; i++) {
        const stack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.6),
          new THREE.MeshLambertMaterial({ color: "#7dd87d", emissive: "#2a6e2a" }));
        stack.position.set(SAFE_AT[0], 0.35 + i * 0.14, SAFE_AT[2] + 0.15); this.safeGroup.add(stack);
      }
    }
    R.add(this.safeGroup);
    // ---- NEW (#11): timbangan raksasa (S8) — beam bergoyang pelan ----
    {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.2, 8), M.dark);
      post.position.set(SCALE_AT[0], 1.1, SCALE_AT[2]); this.scaleGroup.add(post);
      const beam = new THREE.Group();
      beam.position.set(SCALE_AT[0], 2.1, SCALE_AT[2]);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.12), M.wood);
      beam.add(bar);
      for (const x of [-1.6, 1.6]) {
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.4, 0.12, 20), M.gold);
        pan.position.set(x, -0.35, 0); beam.add(pan);
      }
      // kiri: kotak titipan (krem) / kanan: amplop pinjaman (biru)
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.6), M.white);
      box.position.set(-1.6, -0.1, 0); beam.add(box);
      const env = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.5),
        new THREE.MeshLambertMaterial({ map: envelopeTex("#2f3a5c") }));
      env.position.set(1.6, -0.12, 0); beam.add(env);
      this.scaleGroup.add(beam); this.scaleBeam = beam;
    }
    R.add(this.scaleGroup);
    // ---- NEW (#11): kalender jatuh tempo (S5) + layar grafik (S9), plane hadap +z ----
    {
      const cal = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0),
        new THREE.MeshBasicMaterial({ map: calendarTex(), transparent: true, fog: false }));
      cal.layers.set(NOINK); this.calendarGroup.add(cal);
      this.calendarGroup.position.set(CAL_AT[0], CAL_AT[1], CAL_AT[2]);
      // v1.1: easel legs (pedestal day-set dihapus — kalender tak boleh melayang)
      for (const dx of [-0.9, 0.9]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), M.dark);
        leg.position.set(dx, -1.8, -0.1); this.calendarGroup.add(leg);
      }
    }
    R.add(this.calendarGroup);
    // (chart plane #11 DIHAPUS di #13 — chartGroup kini = batang animasi S4, dibangun di bawah)
    // ---- NEW (#11): bendera negara (S7 kanan) + perisai LPS berdiri (S7 kiri, S2/S3) ----
    {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.5, 8), M.dark);
      pole.position.set(FLAG_AT[0], 2.25, FLAG_AT[2]); this.flagGroup.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1),
        new THREE.MeshBasicMaterial({ map: flagTex(), transparent: false, fog: false, side: THREE.DoubleSide }));
      flag.position.set(FLAG_AT[0] + 0.95, 3.9, FLAG_AT[2]); flag.layers.set(NOINK); this.flagGroup.add(flag);
    }
    R.add(this.flagGroup);
    {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.6, 8), M.dark);
      stand.position.set(SHIELD_AT[0], 0.8, SHIELD_AT[2]); this.shieldGroup.add(stand);
      const shield = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.1),
        new THREE.MeshBasicMaterial({ map: shieldTex(), transparent: true, fog: false }));
      shield.position.set(SHIELD_AT[0], 2.4, SHIELD_AT[2]); shield.layers.set(NOINK); this.shieldGroup.add(shield);
    }
    R.add(this.shieldGroup);
    // ---- NEW v1.1 (#11): pintu bank (S2+S3) + papan kosong (S3+S10) ----
    // v1.2: pintu diperkecil 1.8x2.7 + dipindah kanan (DOOR_AT +3.4)
    {
      const door = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.7),
        new THREE.MeshBasicMaterial({ map: doorTex(), transparent: true, fog: false }));
      door.position.set(DOOR_AT[0], 1.35, DOOR_AT[2]); door.layers.set(NOINK); this.doorGroup.add(door);
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 1.0), M.stone);
      step.position.set(DOOR_AT[0], 0.12, DOOR_AT[2] + 0.4); this.doorGroup.add(step);
    }
    R.add(this.doorGroup);
    {
      const board = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.45),
        new THREE.MeshBasicMaterial({ map: boardTex(), transparent: false, fog: false }));
      board.position.set(BOARD_AT[0], BOARD_AT[1], BOARD_AT[2]); board.layers.set(NOINK); this.boardGroup.add(board);
      for (const dx of [-0.8, 0.8]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), M.dark);
        leg.position.set(BOARD_AT[0] + dx, 0.5, BOARD_AT[2]); this.boardGroup.add(leg);
      }
    }
    R.add(this.boardGroup);

    // ---- NEW (#14): bungkus mi (S1) + label harga 3-step (S1) ----
    {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.5),
        new THREE.MeshLambertMaterial({ color: "#e8a020" }));
      box.position.set(NOODLE_AT[0], NOODLE_AT[1], NOODLE_AT[2]); box.castShadow = true; this.noodleGroup.add(box);
      const label = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6),
        new THREE.MeshBasicMaterial({ map: noodleTex(), transparent: false, fog: false }));
      label.position.set(NOODLE_AT[0], NOODLE_AT[1], NOODLE_AT[2] + 0.26); label.layers.set(NOINK); this.noodleGroup.add(label);
    }
    R.add(this.noodleGroup);
    {
      // 3 label harga bertumpuk; visibilitas toggle per frame (update)
      const mk = (tex: THREE.Texture) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0),
          new THREE.MeshBasicMaterial({ map: tex, transparent: false, fog: false }));
        m.position.set(PRICE_AT[0], PRICE_AT[1], PRICE_AT[2]); m.layers.set(NOINK);
        this.priceGroup.add(m); return m;
      };
      this.pricePlanes = [
        mk(labelTex("priceKrisis0", ["Rp500"], "#f7f2df", "#c0353a", 110, 512, 256)),
        mk(labelTex("priceKrisis1", ["Rp1.000"], "#f7f2df", "#c0353a", 100, 512, 256)),
        mk(labelTex("priceKrisis2", ["Rp2.000"], "#c0353a", "#f7f2df", 100, 512, 256)),
      ];
    }
    R.add(this.priceGroup);
    // ---- NEW (#14): lembar rupiah menyusut (S2) + papan "Rp2.400 = $1" (S2) ----
    {
      const bill = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8),
        new THREE.MeshBasicMaterial({ map: rupiahTex(), transparent: false, fog: false, side: THREE.DoubleSide }));
      bill.position.set(0, 0, 0); bill.layers.set(NOINK); this.rupiahGroup.add(bill);
      this.rupiahGroup.position.set(RUPIAH_AT[0], RUPIAH_AT[1], RUPIAH_AT[2]);
    }
    R.add(this.rupiahGroup);
    {
      const board = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), // v1.1: 2.6 -> 2.2 agar muat S2a
        new THREE.MeshBasicMaterial({ map: labelTex("rateKrisis", ["Rp2.400", "= $1"], "#141a2e", "#ffd60a", 92), transparent: false, fog: false }));
      board.position.set(RATE_BOARD_AT[0], RATE_BOARD_AT[1], RATE_BOARD_AT[2]); board.layers.set(NOINK); this.rateBoardGroup.add(board);
      for (const dx of [-0.9, 0.9]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), M.dark);
        leg.position.set(RATE_BOARD_AT[0] + dx, RATE_BOARD_AT[1] - 1.3, RATE_BOARD_AT[2]); this.rateBoardGroup.add(leg);
      }
    }
    R.add(this.rateBoardGroup);
    // ---- NEW (#14): papan kurs 3-step (S3) ----
    {
      const mk = (tex: THREE.Texture) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.7),
          new THREE.MeshBasicMaterial({ map: tex, transparent: false, fog: false }));
        m.position.set(KURS_AT[0], KURS_AT[1], KURS_AT[2]); m.layers.set(NOINK);
        this.kursGroup.add(m); return m;
      };
      this.kursPlanes = [
        mk(labelTex("kursKrisis0", ["Rp2.400"], "#f7f2df", "#241726", 110, 512, 320)),
        mk(labelTex("kursKrisis1", ["Rp8.000"], "#f7f2df", "#c0353a", 110, 512, 320)),
        mk(labelTex("kursKrisis2", ["Rp16.000"], "#c0353a", "#f7f2df", 96, 512, 320)),
      ];
    }
    R.add(this.kursGroup);
    // ---- NEW (#14): pesawat modal asing (S4) + tali tambang (S4) ----
    {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.6, 12), M.white);
      body.rotation.z = Math.PI / 2; this.planeGroup.add(body);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.8, 12), M.red);
      nose.rotation.z = -Math.PI / 2; nose.position.set(1.7, 0, 0); this.planeGroup.add(nose);
      for (const dz of [-1.1, 1.1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 1.6), M.red);
        wing.position.set(0.2, 0, dz * 0.9); this.planeGroup.add(wing);
      }
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.1), M.red);
      tail.position.set(-1.2, 0.3, 0); this.planeGroup.add(tail);
      this.planeGroup.scale.setScalar(1.3); // v1.3: 1.8 -> 1.3 (v1.2 terpotong kanan di S4a)
      this.planeGroup.position.set(PLANE_AT[0], PLANE_AT[1], PLANE_AT[2]);
    }
    R.add(this.planeGroup);
    {
      // tali: silinder tipis vertikal dari tangan Investor ke bawah
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.0, 8), M.wood); // v1.1: tebal + kayu agar terlihat
      rope.position.set(0, -0.8, 0); this.ropePivot.add(rope);
      const bill = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), // v1.1: lebih besar
        new THREE.MeshBasicMaterial({ map: rupiahTex(), transparent: false, fog: false, side: THREE.DoubleSide }));
      bill.position.set(0, -1.6, 0); bill.layers.set(NOINK); this.ropePivot.add(bill);
      this.ropePivot.position.set(ROPE_AT[0], ROPE_AT[1], ROPE_AT[2]);
    }
    R.add(this.ropePivot);
    // ---- NEW (#14): pasar 3 kios + papan harga naik (S5) ----
    {
      for (let k = 0; k < 3; k++) {
        const x = [-4, 0, 4][k];
        const stall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 1.4), M.wood);
        stall.position.set(x, 0.6, MARKET_AT[2]); stall.castShadow = true; this.marketGroup.add(stall);
        const awn = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.8), M.red);
        awn.position.set(x, 1.5, MARKET_AT[2]); awn.rotation.x = 0.25; this.marketGroup.add(awn);
        // papan harga kios: 2 state bertumpuk (naik = merah besar)
        const mk = (tex: THREE.Texture) => {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9),
            new THREE.MeshBasicMaterial({ map: tex, transparent: false, fog: false }));
          m.position.set(x, 2.2, MARKET_AT[2] + 0.2); m.layers.set(NOINK);
          this.marketGroup.add(m); return m;
        };
        const lo = mk(labelTex(`marketKrisis${k}lo`, ["Rp500"], "#f7f2df", "#241726", 90, 512, 256));
        const hi = mk(labelTex(`marketKrisis${k}hi`, ["Rp2.000"], "#c0353a", "#f7f2df", 90, 512, 256));
        this.marketPlanes.push([lo, hi]);
      }
    }
    R.add(this.marketGroup);
    // ---- NEW (#14): deretan 4 pintu bank menutup (S6) ----
    {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 3.4, 0.4), M.stone);
      wall.position.set(BANKROW_AT[0], 1.7, BANKROW_AT[2] - 0.3); wall.castShadow = true; this.bankRowGroup.add(wall);
      for (let k = 0; k < 4; k++) {
        const x = [-6, -2, 2, 6][k];
        const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.0, 0.15), M.dark);
        frame.position.set(x, 1.5, BANKROW_AT[2] + 0.05); this.bankRowGroup.add(frame);
        const pivot = new THREE.Group();
        pivot.position.set(x - 0.9, 1.5, BANKROW_AT[2] + 0.15);
        const door = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.7),
          new THREE.MeshBasicMaterial({ map: doorTex(), transparent: true, fog: false, side: THREE.DoubleSide }));
        door.position.set(0.9, 0, 0); door.layers.set(NOINK); pivot.add(door);
        this.bankRowGroup.add(pivot); this.bankDoors.push(pivot);
      }
    }
    R.add(this.bankRowGroup);
    // ---- NEW (#14): dompet kosong (S7) — 2 panel, sudut buka 0→90° ----
    {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.7), M.wood); // v1.2: M.dark -> kayu (v1.0 dompet terbaca kotak hitam)
      base.position.set(WALLET_AT[0], WALLET_AT[1], WALLET_AT[2]); base.rotation.x = -0.4; this.walletGroup.add(base);
      const pivot = new THREE.Group();
      pivot.position.set(WALLET_AT[0], WALLET_AT[1] + 0.02, WALLET_AT[2] - 0.3);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.65),
        new THREE.MeshLambertMaterial({ color: "#c89b6a" })); // v1.4: cokelat muda (v1.3 flap gelap terbaca dinding)
      flap.position.set(0, 0, 0.32); pivot.add(flap);
      this.walletGroup.add(pivot); this.walletFlap = pivot;
    }
    R.add(this.walletGroup);
    // ---- NEW (#14): perisai "100% DIJAMIN" naik (S8) + tameng "DANA DARURAT" (S9) ----
    {
      const mkShield = (group: THREE.Group, at: V3, label: string[]) => {
        const shield = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.1),
          new THREE.MeshBasicMaterial({ map: shieldTex(), transparent: true, fog: false }));
        shield.position.set(0, 0.4, 0); shield.layers.set(NOINK); group.add(shield);
        const board = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.35), // v1.3: 2.2 -> 1.9 (label 'DARURAT'/'00' muat frame)
          new THREE.MeshBasicMaterial({ map: labelTex(`shieldKrisis${label[0]}`, label, "#ffd60a", "#241726", 84), transparent: false, fog: false }));
        board.position.set(0, -1.4, 0); board.layers.set(NOINK); group.add(board);
        group.position.set(at[0], at[1], at[2]);
      };
      mkShield(this.shieldRiseGroup, SHIELD_RISE_AT, ["100%", "DIJAMIN"]);
      mkShield(this.shield2Group, SHIELD2_AT, ["DANA", "DARURAT"]);
    }
    R.add(this.shieldRiseGroup);
    R.add(this.shield2Group);
    // ---- NEW (#14): karung $ membesar (S10) ----
    {
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12),
        new THREE.MeshLambertMaterial({ color: "#8a6a44" }));
      sack.scale.set(1, 1.25, 1); sack.position.set(0, 0, 0); sack.castShadow = true; this.sackGroup.add(sack);
      const knot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.4, 8),
        new THREE.MeshLambertMaterial({ color: "#6a4a2c" }));
      knot.position.set(0, 1.05, 0); this.sackGroup.add(knot);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7),
        new THREE.MeshBasicMaterial({ map: labelTex("sackKrisis", ["$"], "#f7f2df", "#1e9e4a", 150, 256, 256), transparent: false, fog: false }));
      tag.position.set(0, 0.1, 0.82); tag.layers.set(NOINK); this.sackGroup.add(tag);
      this.sackGroup.position.set(SACK_AT[0], SACK_AT[1], SACK_AT[2]);
    }
    R.add(this.sackGroup);
    // ---- NEW (#14): papan diegetik HARGA NAIK! (S1) / MASA DEPAN (S11) / CTA (S12) ----
    {
      const mkBoard = (group: THREE.Group, at: V3, tex: THREE.Texture, w: number, h: number) => {
        const board = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: tex, transparent: false, fog: false }));
        board.position.set(at[0], at[1], at[2]); board.layers.set(NOINK); group.add(board);
        for (const dx of [-w / 2 + 0.2, w / 2 - 0.2]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), M.dark);
          leg.position.set(at[0] + dx, at[1] - h / 2 - 0.5, at[2]); group.add(leg);
        }
      };
      mkBoard(this.hookBoardGroup, [-2.0, 1.9, 3.0], labelTex("boardKrisisHook", ["HARGA", "NAIK!"], "#c0353a", "#f7f2df", 92), 2.6, 1.6);
      mkBoard(this.futureBoardGroup, [2.6, 2.2, 2.5], labelTex("boardKrisisFuture", ["MASA", "DEPAN"], "#ffd60a", "#241726", 92), 2.0, 1.6); // v1.2: geser kiri + kecil (v1.0 blok kuning terpotong di S11b)
      mkBoard(this.ctaGroup, [0, 2.4, 2.0], labelTex("ctaKrisis", ["KOMEN", "DI BAWAH!"], "#ffd60a", "#241726", 92), 2.6, 1.6);
    }
    R.add(this.hookBoardGroup);
    R.add(this.futureBoardGroup);
    R.add(this.ctaGroup);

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
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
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
    const isNight = s.light === "night";
    const isDusk = s.light === "dusk";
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
      mat.map = this.cloudMaps[s.light][i % 4];
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      m.position.set(Math.cos(a) * d + cloudT * 8 - 160, 120 + (i % 4) * 38, Math.sin(a) * d);
    }
    // ---- set visibility: one set per shot; the coin also shows in the S1 hook + S9 ----
    // dusk uses the night set under a fire sky (unused in #11 — kept for compat).
    this.daySet.visible = s.light === "day";
    this.nightSet.visible = isNight || isDusk;
    this.gardenSet.visible = s.light === "golden";
    this.coinGroup.visible = false; // #13: koin tidak dipakai
    this.clockGroup.visible = false; // jam kecil #11 disembunyikan (S5 pakai jam raksasa)
    this.tableGroup.visible = id === 1 || id === 7; // meja: bungkus mi S1 + dompet S7
    this.safeGroup.visible = false; // #14: brankas tidak dipakai
    this.scaleGroup.visible = false; // #14: timbangan tidak dipakai
    this.calendarGroup.visible = id === 11; // kalender masa depan
    this.chartGroup.visible = false; // #14: grafik batang tidak dipakai
    this.flagGroup.visible = false; // #14: bendera tidak dipakai
    this.shieldGroup.visible = false; // #14: perisai berdiri #11 tidak dipakai (S8/S9 pakai grup naik)
    this.doorGroup.visible = false; // #14: pintu tunggal #11 tidak dipakai (S6 pakai deretan)
    this.boardGroup.visible = false; // #14: papan abstrak tidak dipakai
    this.noodleGroup.visible = id === 1;
    this.priceGroup.visible = id === 1;
    this.rupiahGroup.visible = id === 2;
    this.rateBoardGroup.visible = id === 2;
    this.kursGroup.visible = id === 3;
    this.planeGroup.visible = id === 4;
    this.ropePivot.visible = id === 4; // v1.1: BUG v1.0 f<470 (acuan lama) — tali hilang sebelum lepas f560-590
    this.marketGroup.visible = id === 5;
    this.bankRowGroup.visible = id === 6;
    this.walletGroup.visible = id === 7;
    this.shieldRiseGroup.visible = id === 8;
    this.shield2Group.visible = id === 9;
    this.sackGroup.visible = id === 10;
    this.hookBoardGroup.visible = id === 1;
    this.futureBoardGroup.visible = id === 11;
    this.ctaGroup.visible = id === 12;
    // ---- foreground framing objects: inside their frames AND their own shot ----
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- coin (#12): hidden, kept for compat ----
    this.coinDisc.position.set(COIN_AT[0], 6, COIN_AT[2]);
    // ---- animasi #13 (murni fungsi f) ----
    // ---- animasi #14 (murni fungsi f) ----
    for (let i = 0; i < this.pricePlanes.length; i++) this.pricePlanes[i].visible = priceStepAt(f) === i;
    this.rupiahGroup.scale.setScalar(rupiahShrinkAt(f));
    for (let i = 0; i < this.kursPlanes.length; i++) this.kursPlanes[i].visible = kursStepAt(f) === i;
    const fly = planeFlyAt(f);
    this.planeGroup.position.set(PLANE_AT[0] + 10 * fly, PLANE_AT[1] + 6 * fly, PLANE_AT[2] - 22 * fly); // v1.1: jalur lebih dekat
    this.ropePivot.rotation.z = ropeDropAt(f) * 1.2;
    for (let k = 0; k < this.marketPlanes.length; k++) {
      const up = marketStepAt(k, f) >= 0.5;
      this.marketPlanes[k][0].visible = !up;
      this.marketPlanes[k][1].visible = up;
    }
    for (let k = 0; k < this.bankDoors.length; k++) this.bankDoors[k].rotation.y = -(1 - doorCloseAt(k, f)) * 1.4;
    this.walletFlap.rotation.x = -walletOpenAt(f) * 0.9; // v1.5: 1.5 -> 0.9 (flap tegak 90° menutup dompet dari kamera — 52° memperlihatkan isi)
    this.shieldRiseGroup.position.y = SHIELD_RISE_AT[1] - 1.6 * (1 - shieldRiseAt(f));
    this.shield2Group.position.y = SHIELD2_AT[1] - 1.6 * (1 - shield2RiseAt(f));
    this.sackGroup.scale.setScalar(sackGrowAt(f));
    // ---- tower lean / safe door / scale sway (unused #14, kept compat) ----
    this.towerGroup.rotation.z = towerLeanAt(f);
    this.safeDoor.rotation.y = -1.9 * safeOpenAt(f);
    this.scaleBeam.rotation.z = scaleSwayAt(f);
    // ---- cast ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = krisis1998Stage(id, t, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : s.light === "dusk" ? "#ff9a6a" : s.light === "night" ? "#b9c8ff" : "#ffffff";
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
