// EMAS vs PROPERTI cast: two flat 2D characters in the 3D world, reusing the bridge
// drawing kit (toon.ts) and sprite pool (bridge cast.ts Pool/Actor/Fx).
// Front-facing billboards (yawed toward the camera). Facts are carried by
// diegetic boards (SAKU vs KPR / RUMAH vs EMAS / 0,5 GRAM / CAIR HARI ITU JUGA /
// EMAS DIAM SAJA / CICILAN PULUHAN TAHUN / JUALNYA LAMA / BISA DISEWAKAN /
// HARGA BISA TURUN / GAMPANG vs BERAT / TANYA DIRIMU / KOMEN DI BAWAH!) + props
// (batangan emas, rumah, kasir toko emas, brankas, jam, dokumen KPR, kalender,
// papan DIJUAL, uang sewa, grafik, timbangan, cermin, kerumunan) and the sets
// (day plaza, golden garden); caption + disclaimer burned later.
// Crowd = extra billboard figures with varied outfits (same bodyFront
// rig, different colours/hats — never the same two outfits twice in a row).
//
// 1 VERB GERAKAN TUBUH per shot, 12 verb total (pola FOMO v1.3 G1).
// "Pegang prop sambil berdiri" BUKAN action — tiap verb di bawah adalah
// gerakan tubuh yang TERLIHAT antar frame (posisi / pose / lengan berubah).
// Frame windows VO NYATA (TOTAL 2133; line starts timing-emasproperti.json x30,
// lihat story.ts).
//   S1  MEMASUKKAN emas ke saku (f10-40) + MENUNJUK rumah (f75-105)
//   S2  BERJALAN ke rumah impian (f141-203, stroll) + MENOLEH ke emas (f203-233)
//   S3  MENGANGKAT batangan 0,5 gram ke kamera (f290-330; kilau f290-360) + Trader MENGGANGGUK (f300-332, LEMAH: Trader di luar frame S3a/S3b)
//   S4  MENYERAHKAN emas ke penjual (f403-443; emas hilang f423-443, tunai f443-463)
//   S5  MEMBUKA brankas (f546-576; pintu terbuka; jarum jam berputar f536-696)
//   S6  MENUNJUK rumah+dokumen KPR (f706-736) + MEMBAYAR cicilan (f766-796)
//   S7  BERJALAN mondar-mandir menunggu (f860-944, march) + MENGETUK papan (f954-994)
//   S8  MENERIMA uang sewa dari penyewa (f1042-1082)
//   S9  MENUNJUK grafik datar lalu turun (f1215-1245; batang turun f1268-1340)
//   S10 MENUNJUK timbangan (f1482-1512) + MENIMBANG (beam miring ke rumah f1482-1542) + MENGGELENG (f1616-1700)
//   S11 MENUNJUK diri di cermin (f1790-1820) + MENUTUP telinga (f1977-2007)
//   S12 MENUNJUK ke bawah (f2038-2068) + MELAMBAI (f2068-2133) + Investor MENGGANGGUK (f2083-2133)
// Proyeksi strict action% dari jendela gerak staging: ~39,1% (835/2133, gerbang >=35%);
// angka UKUR dari strip 1fps probe (lihat STILL-15-emasproperti-v1.md).
import * as THREE from "three";
import { Pen, bodyFront, fxContact, Outfit, Expr, FrontOpts } from "../bridge/toon";
import { Pool, Actor, Fx, type Place, type FxPlace, type Stage, type CamInfo } from "../bridge/cast";
import { FPS, SHOTS, INVESTOR_HOME, TRADER_HOME, SELLER_AT, clamp01, smooth } from "./story";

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

const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1, mirror = false): Place => {
  const tmp = new THREE.Vector3();
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const f2: FrontOpts = { ...fo, seed: seedOf(who.i) };
  return {
    key: `F|${who.okey}|${mirror ? "m" : ""}|${fkey(f2)}`, x, y, z, scale,
    yaw: Math.atan2(cam.pos.x - x, cam.pos.z - z),
    draw: (p: Pen) => bodyFront(p, who.o, f2),
    size: [w, h, k],
    mirror,
  };
};

/** everyone with a face in shot `id` at time t (t = seconds within the video) */
export const emasPropertiStage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const light = SHOTS[id - 1].light;
  const dark = light === "night" || light === "dusk";
  const cc = hexOf(CONTACT, 1);
  const blob = (x: number, y: number, z: number, sc = 1) => {
    out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p: Pen) => fxContact(p, cc), x, y: y + 0.022, z, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot: 0 });
  };
  const put = (who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1, mirror = false) => {
    out.places.push(person(cam, who, x, y, z, fo, scale, mirror));
    if (!mirror) blob(x, y, z, scale);
  };
  // f = frame; seg(a,b) = 0 sebelum frame a, 1 sesudah frame b (smoothstep)
  const f = t * FPS;
  const seg = (a: number, b: number) => smooth((f - a) / (b - a));
  switch (id) {
    case 1: { // MEMASUKKAN emas ke saku (f10-40) + MENUNJUK rumah (f55-85)
      const pocket = seg(10, 40);
      const point = seg(75, 105);
      const arm = f < 75 ? 0.55 * (1 - pocket) : 0.55 * point;
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "grin", prop: f < 40 ? "coin" : "phone", wave: arm, headTilt: -0.1 });
      break;
    }
    case 2: { // BERJALAN ke rumah impian (f95-145) + MENOLEH ke emas (f150-180)
      const w = seg(141, 203);
      const walking = f >= 141 && f < 203;
      const turn = seg(203, 233);
      put(TRD, 2.5 - 2.0 * w, 0, 6 - 1.0 * w, { mode: walking ? "stroll" : "stand", phase: q(((f - 141) / 15) % 1, 120), expr: walking ? "neutral" : "nervous", prop: "coin", headTilt: -0.25 + 0.4 * turn });
      break;
    }
    case 3: { // MENGANGKAT batangan 0,5 gram ke kamera (f230-280)
      const lift = seg(290, 330);
      put(INV, -0.5, 0, 5.5, { mode: "stand", expr: "smile", prop: "coin", wave: f >= 290 ? 0.6 * lift : undefined, headTilt: -0.08 });
      const nod3 = f >= 300 ? 0.12 * Math.sin((f - 300) * 0.5) * (1 - seg(325, 332)) : 0;
      put(TRD, 2.5, 0, TRADER_HOME[2], { mode: "stand", expr: "smile", prop: "phone", headTilt: -0.1 + nod3 });
      break;
    }
    case 4: { // MENYERAHKAN emas ke penjual (f370-410)
      const give = seg(403, 443);
      put(TRD, 1.8, 0, 6, { mode: "stand", expr: "relief", prop: f < 423 ? "coin" : "phone", wave: f >= 403 ? 0.55 * give : undefined, headTilt: -0.1 });
      put(QUEUE[0], SELLER_AT[0], 0, SELLER_AT[2], { mode: "stand", expr: "smile", headTilt: 0.05 });
      break;
    }
    case 5: { // MEMBUKA brankas (f490-520) — emas diam di dalam, jam berputar
      const open = seg(546, 576);
      put(INV, INVESTOR_HOME[0], 0, 5.5, { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 546 ? 0.55 * open : undefined, headTilt: -0.12 });
      break;
    }
    case 6: { // MENUNJUK rumah+dokumen (f640-680) + MEMBAYAR cicilan (f710-750)
      const point = seg(706, 736);
      const pay = seg(766, 796);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 706 ? 0.55 * point : undefined, headTilt: -0.12 });
      put(TRD, 1.8, 0, 6, { mode: "stand", expr: "nervous", prop: "phone", wave: f >= 766 ? 0.5 * pay : undefined, headTilt: -0.2 });
      break;
    }
    case 7: { // BERJALAN mondar-mandir menunggu (f810-880) + MENGETUK papan (f890-930)
      const pacing = f >= 860 && f < 944;
      const px = 1.5 + 1.2 * Math.sin((f - 860) * 0.08) * (pacing ? 1 : 0);
      const tap = f >= 954 ? 0.3 + 0.25 * Math.sin((f - 954) * 0.9) : 0;
      put(TRD, px, 0, 6, { mode: pacing ? "march" : "stand", phase: q(((f - 860) / 24) % 1, 120), expr: "pained", prop: "phone", wave: f >= 954 ? tap : undefined, headTilt: -0.2 });
      break;
    }
    case 8: { // MENERIMA uang sewa dari penyewa (f970-1010)
      const recv = seg(1042, 1082);
      put(INV, -1.8, 0, 5.5, { mode: "stand", expr: "smile", prop: "certificate", wave: f >= 1042 ? 0.6 * recv : undefined, headTilt: -0.08 });
      put(QUEUE[1], 1.8, 0, 5.5, { mode: "stand", expr: "neutral", headTilt: -0.05 });
      break;
    }
    case 9: { // MENUNJUK grafik datar lalu turun (f1120-1150)
      const point = seg(1215, 1245);
      put(INV, -1.4, 0, 5.5, { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 1215 ? 0.55 * point : undefined, headTilt: -0.12 });
      put(TRD, 2.2, 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "phone", tilt: 0.18, headTilt: -0.25 });
      break;
    }
    case 10: { // MENUNJUK timbangan (f1482-1512) + MENIMBANG (beam miring f1482-1542) + MENGGELENG (f1616-1700)
      const point = seg(1482, 1512);
      const shake = f >= 1616 ? 0.2 * Math.sin((f - 1616) * 0.45) * (1 - seg(1690, 1700)) : 0;
      put(INV, INVESTOR_HOME[0], 0, 5.5, { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 1482 && f < 1542 ? 0.55 * point : undefined, headTilt: -0.1 + shake });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: -0.08 });
      break;
    }
    case 11: { // MENUNJUK diri di cermin (f1390-1420) + MENUTUP telinga (f1520-1550)
      const point = seg(1790, 1820);
      const cover = seg(1977, 2007);
      put(TRD, 1.5, 0, 6, { mode: "stand", expr: f < 1901 ? "smile" : "pained", prop: "phone", wave: f >= 1790 && f < 1820 ? 0.75 * point : f >= 1977 ? 0.8 * cover : undefined, headTilt: f >= 1977 ? -0.3 : -0.08 });
      // pantulan di cermin (billboard cermin, tanpa bayangan kontak)
      out.places.push(person(cam, TRD, 1.5, 0, 2.8, { mode: "stand", expr: f < 1901 ? "smile" : "pained", prop: "phone", wave: f >= 1790 && f < 1820 ? 0.55 * point : f >= 1977 ? 0.8 * cover : undefined, headTilt: f >= 1977 ? -0.3 : -0.08 }, 1, true));
      for (let k = 0; k < 3; k++) {
        const qx = [-3.5, -0.5, 3.8][k];
        const shout = f >= 1901 ? 0.5 + 0.4 * Math.sin(t * 9 + k * 2) : 0;
        put(QUEUE[k], qx, 0, 3.5, { mode: "stand", expr: "shock", wave: shout, headTilt: -0.15 });
      }
      break;
    }
    case 12: { // MENUNJUK ke bawah (f1570-1620) + MELAMBAI (f1630-1800) + angguk Investor (f1650-1750)
      const point = seg(2038, 2068);
      const nod = f >= 2083 ? 0.08 * Math.sin((f - 2083) * 0.5) * (1 - seg(2123, 2133)) : 0;
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8), headTilt: 0.06 + nod });
      const waving = f >= 2068;
      put(TRD, 1.8, 0, TRADER_HOME[2], { mode: "stand", expr: "laugh", wave: f >= 2038 && f < 2068 ? 0.75 * point : waving ? 0.5 + 0.5 * Math.sin(t * 8 + 1) : 0.5, headTilt: -0.06 });
      break;
    }
    default: break;
  }
  return out;
};
export { FPS, SHOTS };
