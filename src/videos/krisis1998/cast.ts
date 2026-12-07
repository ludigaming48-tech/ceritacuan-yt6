// KRISIS 1998 cast: two flat 2D characters in the 3D world, reusing the bridge
// drawing kit (toon.ts) and sprite pool (bridge cast.ts Pool/Actor/Fx).
// Front-facing billboards (yawed toward the camera). Facts are carried by
// diegetic boards (HARGA NAIK! / Rp2.400 = $1 / Rp16.000 / 100% DIJAMIN /
// DANA DARURAT / MASA DEPAN / KOMEN DI BAWAH!) + props (bungkus mi, lembar
// rupiah, papan kurs, pesawat, kios pasar, pintu bank, dompet, perisai,
// tameng, karung $, kalender) and the sets (day plaza, market, bank row,
// golden garden); caption + disclaimer burned later.
// Crowd = extra billboard figures with varied outfits (same bodyFront
// rig, different colours/hats — never the same two outfits twice in a row).
//
// 1 VERB GERAKAN TUBUH per shot, 12 verb total (pola FOMO v1.3 G1).
// "Pegang prop sambil berdiri" BUKAN action — tiap verb di bawah adalah
// gerakan tubuh yang TERLIHAT antar frame (posisi / pose / lengan berubah).
// Frame windows VO-ALIGNED (TOTAL 2160; line starts: L1 f0, L2 f161, L3 f266,
// L4 f420, L5 f538, L6 f622, L7 f826, L8 f1005, L9 f1135, L10 f1267, L11 f1389,
// L12 f1570, L13 f1686, L14 f1867, L15 f2060 — lihat story.ts).
//   S1  MENGANGKAT bungkus mi (f10-40) + label harga berganti (prop f60/110)
//   S2  MENUNJUK lembar rupiah yang MENYUSUT (f170-200; bill 1→0,35 f180-400)
//   S3  MENUNJUK papan kurs (f430-460; angka 2.400→8.000→16.000, 16.000 @f477)
//   S4  MELEPAS tali tambang (f560-590; tali jatuh; pesawat terbang f600-720)
//   S5  BERJALAN menyusuri pasar (f830-960, stroll; papan harga naik per kios)
//   S6  MENUTUP pintu bank (f1010-1040; 4 pintu menutup staggered f1010-1114)
//   S7  BERJALAN lesu (f1140-1240, march lambat, kepala menunduk) + dompet dibuka
//   S8  MENGANGKAT perisai "100% DIJAMIN" (f1280-1310; antrean bubar f1340-1500)
//   S9  MENGANGKAT tameng "DANA DARURAT" (f1580-1610)
//   S10 MEMIKUL karung $ (f1700-1740; karung membesar f1700-1800)
//   S11 MENUNJUK kalender (f1880-1910) + MENGGANGGUK tenang (f1920-2020)
//   S12 MELAMBAI + MELANGKAH MAJU (f2060-2090; lambaian s.d. akhir)
// Proyeksi strict action% dari jendela gerak staging: ~59% (gerbang >=35%);
// angka UKUR dari strip 1fps probe (lihat STILL-14-krisis1998-v1.md).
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
export const krisis1998Stage = (id: number, t: number, cam: CamInfo): Stage => {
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
    case 1: { // MENGANGKAT bungkus mi (f10-40) — label harga berganti di belakang
      const raise = seg(10, 40);
      const tremble = f >= 40 ? 0.03 * Math.sin((f - 40) * 0.9) : 0; // jari gemetar di atas bungkus
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "shock", prop: "phone", wave: f >= 10 ? 0.6 * raise : undefined, headTilt: -0.12 + tremble });
      break;
    }
    case 2: { // Investor MENUNJUK lembar rupiah yang MENYUSUT (f100-130)
      const point = seg(170, 200);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 170 ? 0.55 * point : undefined, headTilt: -0.1 });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "phone", tilt: 0.15, headTilt: -0.2 });
      break;
    }
    case 3: { // MENUNJUK papan kurs 2.400 -> 16.000 (f220-250)
      const point = seg(430, 460);
      put(INV, -1.4, 0, 5.5, { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 430 ? 0.55 * point : undefined, headTilt: -0.12 });
      put(TRD, 2.2, 0, TRADER_HOME[2], { mode: "stand", expr: "shock", prop: "phone", tilt: 0.2, headTilt: -0.25 });
      break;
    }
    case 4: { // MELEPAS tali tambang (f340-370) — lengan turun, pesawat terbang
      const release = seg(560, 590);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", wave: f < 560 ? 0.55 : 0.55 * (1 - release), headTilt: -0.1 + 0.15 * release });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "phone", tilt: 0.15, headTilt: -0.2 });
      break;
    }
    case 5: { // BERJALAN menyusuri pasar (f480-600, stroll) — label harga naik per kios
      const w = seg(830, 960);
      const walking = f >= 830 && f < 960;
      put(TRD, -2.5 + 5.0 * w, 0, 6 - 1.0 * w, { mode: walking ? "stroll" : "stand", phase: q(((f - 830) / 15) % 1, 120), expr: "nervous", prop: "phone", headTilt: 0.08 });
      put(INV, -3.5, 0, 5.5, { mode: "stand", expr: "stern", prop: "certificate", headTilt: -0.08 }); // v1.1: -4.5 -> -3.5 (S5a: Investor 95% terpotong kiri)
      break;
    }
    case 6: { // MENUTUP pintu bank (f640-670) — Investor dorong, 4 pintu menutup
      const push = seg(1010, 1040);
      put(INV, -1.4, 0, 5.5, { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 1010 ? 0.55 * push : undefined, headTilt: -0.12 });
      put(TRD, 2.5, 0, TRADER_HOME[2], { mode: "stand", expr: "pained", prop: "phone", tilt: 0.18, headTilt: -0.25 });
      break;
    }
    case 7: { // BERJALAN lesu (f790-920, march lambat, kepala menunduk) + dompet dibuka
      const march = seg(1140, 1240);
      for (let k = 0; k < 5; k++) {
        const qx = [-4.2, -3.0, -1.9, 1.9, 3.2][k];
        put(QUEUE[k], qx, 0, 7.5 - 2.5 * march, { mode: "march", phase: q(((f - 1140) / 24 + k * 0.2) % 1, 120), expr: "dazed", headTilt: 0.28 });
      }
      const w = seg(1150, 1180);
      put(TRD, 2.5 - 0.5 * w, 0, TRADER_HOME[2], { mode: "stand", expr: "pained", prop: "phone", wave: f >= 1150 ? 0.4 * w : undefined, headTilt: -0.2 });
      break;
    }
    case 8: { // MENGANGKAT perisai "100% DIJAMIN" (f940-970) — antrean bubar tenang
      const raise = seg(1280, 1310);
      put(INV, -2.7, 0, 5.5, { mode: "stand", expr: "smile", prop: "certificate", wave: f >= 1280 ? 0.6 * raise : undefined, headTilt: -0.08 }); // v1.3: kiri label (v1.2 torso menutup "00")
      const disp = seg(1340, 1500);
      for (let k = 0; k < 3; k++) {
        const qx = [-4.0, 0, 4.0][k];
        put(QUEUE[k], qx, 0, 6 + 2.0 * disp, { mode: disp > 0 && disp < 1 ? "march" : "stand", phase: q(((f - 1340) / 18 + k * 0.2) % 1, 120), expr: "relief", headTilt: 0.05 });
      }
      put(TRD, 2.5, 0, TRADER_HOME[2], { mode: "stand", expr: "relief", prop: "phone", headTilt: 0.06 });
      break;
    }
    case 9: { // MENGANGKAT tameng "DANA DARURAT" (f1090-1120)
      const raise = seg(1580, 1610);
      put(TRD, -0.8, 0, 6, { mode: "stand", expr: "smile", prop: "phone", wave: f >= 1580 ? 0.6 * raise : undefined, headTilt: -0.06 }); // v1.2: kiri tameng (v1.0 Trader tertutup tameng)
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", headTilt: -0.08 });
      break;
    }
    case 10: { // MEMIKUL karung $ yang membesar (f1240-1280)
      const lift = seg(1700, 1740);
      put(TRD, 1.2, 0, 5.5, { mode: "stand", expr: "pained", prop: "phone", tilt: 0.2 * lift + 0.05, headTilt: -0.2 - 0.1 * lift }); // v1.2: kiri karung (v1.0 Trader tertutup karung di S10b)
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", headTilt: -0.1 }); // v1.2: -2.5 -> -1.8 (S10a: Investor 95% terpotong kiri)
      break;
    }
    case 11: { // MENUNJUK kalender (f1390-1420) + Trader MENGGANGGUK (f1450-1600)
      const point = seg(1880, 1910);
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", wave: f >= 1880 ? 0.55 * point : undefined, headTilt: -0.08 });
      const nod = f >= 1920 ? 0.08 * Math.sin((f - 1920) * 0.5) * (1 - seg(2020, 2060)) : 0;
      put(TRD, 1.8, 0, TRADER_HOME[2], { mode: "stand", expr: "relief", prop: "phone", headTilt: 0.06 + nod });
      break;
    }
    case 12: { // MELAMBAI + MELANGKAH MAJU (ke kamera) on "Komen" (f~1660)
      const s = seg(2060, 2090);
      const walking = f >= 2060 && f < 2090;
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8) });
      put(TRD, 1.8, 0, TRADER_HOME[2] - 0.8 * s, { mode: walking ? "stroll" : "stand", phase: q(((f - 2060) / 11) % 1, 120), expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8 + 1) });
      break;
    }
    default: break;
  }
  return out;
};
export { FPS, SHOTS };
