// JUAL PANIK cast: two flat 2D characters in the 3D world, reusing the bridge
// drawing kit (toon.ts) and sprite pool (bridge cast.ts Pool/Actor/Fx).
// Front-facing billboards (yawed toward the camera). Facts are carried by
// diegetic boards (TURUN 10%, JUAL? / JUAL PANIK / -10% / RENCANA DULU /
// KOMEN DI BAWAH!) + props (sell button, paper, book, clock, wave chart)
// and the sets (red chart, door, chair); caption + disclaimer burned later.
// Crowd = extra billboard figures with varied outfits (same bodyFront
// rig, different colours/hats — never the same two outfits twice in a row).
//
// 1 VERB GERAKAN TUBUH per shot, 12 verb total (pola FOMO v1.3 G1).
// "Pegang prop sambil berdiri" BUKAN action — tiap verb di bawah adalah
// gerakan tubuh yang TERLIHAT antar frame (posisi / pose / lengan berubah).
// Frame windows VO-ALIGNED (TOTAL 1932; line starts: L1 f0, L2 f188, L3 f335,
// L4 f445, L5 f556, L6 f712, L7 f845, L8 f939, L9 f1045, L10 f1181, L11 f1286,
// L12 f1416, L13 f1568, L14 f1691, L15 f1832 — lihat story.ts).
//   S1  MENGANGKAT jari ke tombol jual (f10-40) — "Harga turun" f3
//   S2  MENUNJUK Trader yang MEMEGANG kepala (f198-230) — "Jual panik" f~200
//   S3  MENGANGKAT kertas "-10%" (f345-380) + MENEKAN tombol (f445-475, L4)
//   S4  MENUNJUK grafik raksasa (f566-600) — "Pasar tidak tahu kamu ada"
//   S5  MEMEGANG kepala + jam berdetak (f722-760; S5b = CU jam, jarum putar)
//   S6  MEMBUKA buku rencana kosong (f855-900) + MENGIKUTI kerumunan (f939-1000)
//   S7  MENULIS rencana (f1055-1150, tangan berosilasi) — REVEAL
//   S8  DUDUK tenang + BERNAPAS lambat (f1181-1286, mode sit, tilt sinus)
//   S9  BERJALAN tenang keluar pintu (f1286-1400, stroll ke pintu)
//   S10 BERNAPAS dalam (f1416-1568, tilt sinus lambat, grafik ombak)
//   S11 MEMEGANG papan RENCANA DULU + MENGGANGGUK (f1600-1750)
//   S12 MELAMBAI + MELANGKAH MAJU (f1842-1872) — "Komen" f~1840
// Proyeksi strict action% dari jendela gerak staging: ~46% (gerbang >=35%);
// angka UKUR dari strip 1fps probe (lihat STILL-13-jualpanik-v1.md).
import * as THREE from "three";
import { Pen, bodyFront, fxContact, Outfit, Expr, FrontOpts } from "../bridge/toon";
import { Pool, Actor, Fx, type Place, type FxPlace, type Stage, type CamInfo } from "../bridge/cast";
import { FPS, SHOTS, INVESTOR_HOME, TRADER_HOME, QUEUE_Z, clamp01, smooth } from "./story";

export { Pool, Actor, Fx };
export type { Place, FxPlace, Stage, CamInfo };

const q = (v: number, n = 120) => Math.round(v * n) / n;
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const CONTACT: [number, number, number] = [0.2, 0.21, 0.33];

// Investor: navy suit + red tie, holds the certificate
export const INVESTOR: Outfit = {
  jacket: "#2f3a5c", pants: "#232a42", boots: "#1a1a1a", tie: "#c0353a",
  hat: "hair", hair: "#2a2018", skin: "#f2c9a0",
};
// Trader: purple hoodie + cap, holds the phone
export const TRADER: Outfit = {
  jacket: "#7b5ac9", pants: "#2e2a3a", boots: "#1a1a1a",
  hat: "cap", cap: "#5a3fa0", hair: "#1a1410", skin: "#e8b88a",
};
// Crowd figures: varied jackets + hats (never Investor/Trader outfits)
const Q_OUTFITS: Outfit[] = [
  { jacket: "#3a7a5c", pants: "#2e2a3a", boots: "#1a1a1a", hat: "hair", hair: "#3a2a1a", skin: "#e8b88a" },
  { jacket: "#b07830", pants: "#3a3f52", boots: "#1a1a1a", hat: "cap", cap: "#7a4a1a", hair: "#1a1410", skin: "#f2c9a0" },
  { jacket: "#5c6a8a", pants: "#232a42", boots: "#1a1a1a", hat: "hair", hair: "#4a3020", skin: "#c99067" },
  { jacket: "#8a3a5c", pants: "#2e2a3a", boots: "#1a1a1a", hat: "hair", hair: "#2a2018", skin: "#f2c9a0" },
  { jacket: "#2a7a8a", pants: "#3b3f52", boots: "#1a1a1a", hat: "cap", cap: "#1a4a5a", hair: "#1a1410", skin: "#e8b88a" },
];

const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const INV: Who = { i: 1, o: INVESTOR, okey: "inv" };
const TRD: Who = { i: 2, o: TRADER, okey: "trd" };
const QUEUE: Who[] = Q_OUTFITS.map((o, k) => ({ i: 3 + k, o, okey: `q${k}` }));

const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1): Place => {
  const tmp = new THREE.Vector3();
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const f2: FrontOpts = { ...fo, seed: seedOf(who.i) };
  return {
    key: `F|${who.okey}|${fkey(f2)}`, x, y, z, scale,
    yaw: Math.atan2(cam.pos.x - x, cam.pos.z - z),
    draw: (p: Pen) => bodyFront(p, who.o, f2),
    size: [w, h, k],
  };
};

/** everyone with a face in shot `id` at time t (t = seconds within the video) */
export const jualpanikStage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const light = SHOTS[id - 1].light;
  const dark = light === "night" || light === "dusk";
  const cc = hexOf(CONTACT, 1);
  const blob = (x: number, y: number, z: number, sc = 1) => {
    out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p: Pen) => fxContact(p, cc), x, y: y + 0.022, z, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot: 0 });
  };
  const put = (who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1) => {
    out.places.push(person(cam, who, x, y, z, fo, scale));
    blob(x, y, z, scale);
  };
  // f = frame; seg(a,b) = 0 sebelum frame a, 1 sesudah frame b (smoothstep)
  const f = t * FPS;
  const seg = (a: number, b: number) => smooth((f - a) / (b - a));
  switch (id) {
    case 1: { // MENGANGKAT jari ke tombol jual (f10-40) — grafik merah turun di belakang
      const raise = seg(10, 40);
      const tremble = f >= 40 ? 0.03 * Math.sin((f - 40) * 0.9) : 0; // jari gemetar di atas tombol
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "phone", wave: f >= 10 ? 0.6 * raise : undefined, headTilt: -0.12 + tremble });
      break;
    }
    case 2: { // Investor MENUNJUK Trader yang MEMEGANG kepala
      const point = seg(198, 230);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 198 ? 0.55 * point : undefined, headTilt: -0.1 });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "pained", prop: "phone", tilt: 0.22, headTilt: -0.28 });
      break;
    }
    case 3: { // MENGANGKAT kertas "-10%" (f345-380) + MENEKAN tombol (f445-475)
      const raise = seg(345, 380);
      const press = seg(445, 475);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: press > 0.5 ? "pained" : "shock", prop: "phone", wave: f >= 345 ? 0.55 * raise : undefined, tilt: 0.15 * press, headTilt: -0.15 - 0.1 * press });
      break;
    }
    case 4: { // MENUNJUK grafik raksasa yang bergerak sendiri
      const point = seg(566, 600);
      put(INV, -1.4, 0, 5.5, { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 566 ? 0.55 * point : undefined, headTilt: -0.12 });
      break;
    }
    case 5: { // MEMEGANG kepala (S5a) — S5b = CU jam, jarum berputar (tanpa karakter, 2 dtk)
      if (f < 790) {
        const grip = seg(722, 760);
        put(TRD, 1.8, 0, TRADER_HOME[2], { mode: "stand", expr: "pained", prop: "phone", tilt: 0.25 * grip, headTilt: -0.3 * grip });
      }
      break;
    }
    case 6: { // MEMBUKA buku rencana kosong (f855-900) -> MENGIKUTI kerumunan (f939-1000)
      if (f < 939) {
        const open = seg(855, 900);
        put(INV, -1.4, 0, INVESTOR_HOME[2], { mode: "stand", expr: "neutral", prop: "certificate", wave: f >= 855 ? 0.5 * open : undefined, headTilt: -0.08 });
      } else {
        const march = seg(939, 1000);
        for (let k = 0; k < 5; k++) {
          const qx = [-4.2, -3.0, -1.9, 1.9, 3.2][k]; // v1.2: lebar, lewat SAMPING meja (v1.0 x -4.5..0.7 menabrak meja z3.2)
          put(QUEUE[k], qx, 0, 6 - 3.5 * march, { mode: "march", phase: q(((f - 939) / 12 + k * 0.2) % 1, 120), expr: "nervous", headTilt: 0.05 });
        }
        const w = seg(945, 1000);
        put(TRD, 2.5 - 0.9 * w, 0, TRADER_HOME[2] + 0.6 * w, { mode: "stroll", phase: q(((f - 945) / 15) % 1, 120), expr: "nervous", prop: "phone", headTilt: 0.08 });
      }
      break;
    }
    case 7: { // MENULIS rencana — tangan berosilasi (menulis), kepala menunduk
      const writing = f >= 1055 ? 0.35 + 0.1 * Math.sin((f - 1055) * 0.6) : 0;
      put(TRD, 1.2, 0, 4.6, { mode: "stand", expr: "neutral", wave: f >= 1055 ? writing : undefined, headTilt: 0.22 });
      break;
    }
    case 8: { // DUDUK tenang + BERNAPAS lambat (mode sit, tilt sinus ~1 napas / 3 dtk)
      const breath = 0.05 * Math.sin((f - 1181) / 14);
      put(TRD, 0, 0, 4.6, { mode: "sit", expr: "relief", tilt: breath, headTilt: 0.05 + breath });
      break;
    }
    case 9: { // BERJALAN tenang keluar pintu
      const w = seg(1286, 1400);
      const walking = f >= 1286 && f < 1400;
      put(TRD, 2.5 - 3.0 * w, 0, 6 - 3.0 * w, { mode: walking ? "stroll" : "stand", phase: q(((f - 1286) / 15) % 1, 120), expr: "relief", prop: "phone", headTilt: 0.06 });
      break;
    }
    case 10: { // BERNAPAS dalam — napas lambat (1 napas / ~4,7 dtk), grafik ombak di belakang
      const breath = 0.08 * Math.sin((f - 1416) / 22);
      put(TRD, 1.6, 0, TRADER_HOME[2], { mode: "stand", expr: "relief", tilt: breath, headTilt: 0.1 + breath * 0.5 });
      break;
    }
    case 11: { // MEMEGANG papan RENCANA DULU + MENGGANGGUK
      const nod = f >= 1700 ? 0.08 * Math.sin((f - 1700) * 0.5) * (1 - seg(1750, 1832)) : 0;
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", wave: 0.6, headTilt: -0.08 });
      put(TRD, 1.8, 0, TRADER_HOME[2], { mode: "stand", expr: "smile", prop: "phone", headTilt: 0.06 + nod });
      break;
    }
    case 12: { // MELAMBAI + MELANGKAH MAJU (ke kamera) on "Komen" (f~1842)
      const s = seg(1842, 1872);
      const walking = f >= 1842 && f < 1872;
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8) });
      put(TRD, 1.8, 0, TRADER_HOME[2] - 0.8 * s, { mode: walking ? "stroll" : "stand", phase: q(((f - 1842) / 11) % 1, 120), expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8 + 1) });
      break;
    }
    default: break;
  }
  return out;
};
export { FPS, SHOTS };
