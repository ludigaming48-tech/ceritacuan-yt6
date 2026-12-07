// DEPOSITO cast: two flat 2D characters in the 3D world, reusing the bridge
// drawing kit (toon.ts) and sprite pool (bridge cast.ts Pool/Actor/Fx).
// Front-facing billboards (yawed toward the camera). NO on-screen text
// anywhere: facts are carried by the props (certificate / phone / coin) and
// the sets (shield, calendar, chart, safe, scale, envelopes).
//
// 1 VERB GERAKAN TUBUH per shot, 12 verb total (pola FOMO v1.3 G1).
// "Pegang prop sambil berdiri" BUKAN action — tiap verb di bawah adalah
// gerakan tubuh yang TERLIHAT antar frame (posisi / pose / lengan berubah),
// dan mendarat 0-3 frame SEBELUM kata narasi yang dipasangkan (pola #59 B8).
// Word timings EXACT dari voice-deposito/words-deposito.json (WordBoundary).
//   S1  MENATAP (condong ke HP) — "nganggur" f3
//   S2  MELANGKAH MAJU + MENGANGKAT TANGAN (menunjuk pintu bank) — "deposito" f145
//   S3  MENGANGKAT (buku tabungan + perisai) — "dijamin" f364
//   S4  MEMBUNGKUK (ke 2 amplop) lalu MENGANGKAT sertifikat ORI — "obligasi" f688 / "ORI" f829
//   S5  MENUNJUK kalender — "jatuh tempo" f1010
//   S6  MENATAP ke atas + TERHENYAK (gedung goyah) — "perusahaan" f1190
//   S7  MENOLEH (perisai kiri -> bendera kanan) — "aman" f1336 (KICK)
//   S8  MENGGELENG + MENUNJUK timbangan — "meminjami" f1621 (KICK)
//   S9  MEMBUKA brankas + MENATAP grafik — "cair" f1677 / "pasar" f1800
//   S10 MENGANGKAT TANGAN (menunjuk papan) + MENGANGGUK — "pahami" f1920
//   S11 MENUNJUK KE BAWAH (CTA) — "Komen" f1998
//   S12 MELAMBAI + MELANGKAH MAJU (ke kamera) — "gini" f2040
// Proyeksi strict action% dari jendela gerak staging: ~38-42% (gerbang >=35%);
// angka UKUR dari strip 1fps probe (lihat STILL-11-deposito-v1.md).
import * as THREE from "three";
import { Pen, bodyFront, fxContact, Outfit, Expr, FrontOpts } from "../bridge/toon";
import { Pool, Actor, Fx, type Place, type FxPlace, type Stage, type CamInfo } from "../bridge/cast";
import { FPS, SHOTS, INVESTOR_HOME, TRADER_HOME, clamp01, smooth } from "./story";

export { Pool, Actor, Fx };
export type { Place, FxPlace, Stage, CamInfo };

const q = (v: number, n = 120) => Math.round(v * n) / n;
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const CONTACT: [number, number, number] = [0.2, 0.21, 0.33];
const CONTACT_NIGHT: [number, number, number] = [0.08, 0.09, 0.16];

// Investor: navy suit + red tie, holds the certificate (sertifikat ORI — S4)
export const INVESTOR: Outfit = {
  jacket: "#2f3a5c", pants: "#232a42", boots: "#1a1a1a", tie: "#c0353a",
  hat: "hair", hair: "#2a2018", skin: "#f2c9a0",
};
// Trader: purple hoodie + cap, holds the phone (and, in S9, a gold coin)
export const TRADER: Outfit = {
  jacket: "#7b5ac9", pants: "#2e2a3a", boots: "#1a1a1a",
  hat: "cap", cap: "#5a3fa0", hair: "#1a1410", skin: "#e8b88a",
};

const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const INV: Who = { i: 1, o: INVESTOR, okey: "inv" };
const TRD: Who = { i: 2, o: TRADER, okey: "trd" };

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
export const depositoStage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const light = SHOTS[id - 1].light;
  const dark = light === "night" || light === "dusk";
  const cc = hexOf(dark ? CONTACT_NIGHT : CONTACT, 1);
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
    case 1: { // MENATAP — condong ke HP on "nganggur" (f3)
      const l = seg(20, 50);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "phone", headTilt: 0.05 + 0.2 * l, tilt: 0.12 * l });
      break;
    }
    case 2: { // MELANGKAH MAJU + MENGANGKAT TANGAN (menunjuk pintu bank) on "deposito" (f145)
      const w = seg(145, 190);
      const walking = f >= 145 && f < 190;
      const raise = seg(190, 210);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2] - 1.2 * w, { mode: walking ? "stroll" : "stand", phase: q(((f - 145) / 15) % 1, 120), expr: "smile", prop: "certificate", wave: f >= 190 ? 0.5 * raise : undefined, headTilt: -0.08 });
      break;
    }
    case 3: { // MENGANGKAT (buku tabungan + perisai) on "dijamin" (f364)
      const raise = seg(364, 390);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", wave: f >= 364 ? 0.6 * raise + 0.1 * Math.sin((f - 390) * 0.3) * raise : undefined, headTilt: -0.1 });
      break;
    }
    case 4: { // MEMBUNGKUK ke 2 amplop on "obligasi" (f688), lalu MENGANGKAT sertifikat ORI on "ORI" (f829)
      // v1.1: posisi ke dalam (Investor -1.8 / Trader 1.3) — v1.0 Investor DI LUAR frame
      const bow = seg(688, 715);
      const raise = seg(829, 855);
      put(TRD, 1.3, 0, 4.5, { mode: "stand", expr: "neutral", prop: "phone", headTilt: 0.05 + 0.25 * bow * (1 - seg(780, 802)), tilt: 0.15 * bow * (1 - seg(780, 802)) });
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", wave: f >= 829 ? 0.6 * raise : undefined, headTilt: -0.08 });
      break;
    }
    case 5: { // MENUNJUK kalender on "jatuh tempo" (f1010)
      const raise = seg(1010, 1035);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 1010 ? 0.55 * raise : undefined, headTilt: -0.12 });
      break;
    }
    case 6: { // MENATAP ke atas + TERHENYAK (gedung goyah) on "perusahaan" (f1190)
      const rec = seg(1190, 1215);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: f < 1215 ? "shock" : "nervous", prop: "phone", headTilt: -0.25 + 0.15 * rec, tilt: 0.1 * rec });
      break;
    }
    case 7: { // MENOLEH — perisai kiri -> bendera kanan, on "aman" (f1336, KICK)
      const swing = seg(1336, 1400);
      const look = -0.18 + 0.36 * swing;
      put(INV, -1.5, 0, 4, { mode: "stand", expr: "smile", prop: "certificate", headTilt: look });
      put(TRD, 1.5, 0, 4, { mode: "stand", expr: "neutral", prop: "phone", headTilt: look * 0.7 });
      break;
    }
    case 8: { // MENGGELENG + MENUNJUK timbangan on "meminjami" (f1621, KICK)
      // v1.2c: Investor −2,6 di S8b (v1.2b: pan timbangan x=−1,6 segaris dgn
      // Investor x=−1,8 → kotak di atas kepala; cut f1590 sembunyikan lompatan)
      const invX = f < 1590 ? -1.8 : -2.6;
      const shake = f >= 1590 ? 0.1 * Math.sin((f - 1590) * 0.5) * (1 - seg(1640, 1665)) : 0;
      const raise = seg(1621, 1640);
      put(INV, invX, 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", headTilt: shake });
      put(TRD, 1.8, 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "coin", wave: f >= 1621 ? 0.5 * raise : undefined, headTilt: -0.08 });
      break;
    }
    case 9: { // MEMBUKA brankas (Investor) + MENATAP grafik (Trader) on "cair" (f1677) / "pasar" (f1800)
      // v1.2e: Investor -3.8 (v1.2 -4.0: tepi kiri −4,25 di luar cakupan
      // akhir S9a; −3,8 = 1,4 m di kiri brankas, tetap "di samping", bukan di depan)
      const open = seg(1677, 1720);
      put(INV, -3.8, 0, 4.0, { mode: "stand", expr: "smile", prop: "certificate", wave: f >= 1677 ? 0.5 * open : undefined });
      put(TRD, 2.8, 0, 4.5, { mode: "stand", expr: f < 1800 ? "neutral" : "relief", prop: "phone", headTilt: -0.15 + 0.1 * seg(1800, 1830) });
      break;
    }
    case 10: { // MENGANGKAT TANGAN (menunjuk papan) + MENGANGGUK on "pahami" (f1920)
      const raise = seg(1870, 1895);
      const nod = f >= 1920 ? 0.06 * Math.sin((f - 1920) * 0.5) * (1 - seg(1960, 1980)) : 0;
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", wave: f >= 1870 ? 0.55 * raise : undefined, headTilt: -0.08 + nod });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "smile", prop: "phone", headTilt: nod });
      break;
    }
    case 11: { // MENUNJUK KE BAWAH (CTA) on "Komen" (f1998)
      const raise = seg(1998, 2015);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "grin", prop: "phone", wave: f >= 1998 ? 0.7 * raise : undefined, headTilt: 0.12 });
      break;
    }
    case 12: { // MELAMBAI + MELANGKAH MAJU (ke kamera) on "gini" (f2040)
      // v1.2b: posisi ±1.8 (v1.2 kamera z18: karakter ±2.5 setengah terpotong
      // di tepi frame; v1.1 z20 utuh tapi mungil ~15%)
      const s = seg(2040, 2060);
      const walking = f >= 2040 && f < 2060;
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8) });
      put(TRD, 1.8, 0, TRADER_HOME[2] - 0.8 * s, { mode: walking ? "stroll" : "stand", phase: q(((f - 2040) / 11) % 1, 120), expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8 + 1) });
      break;
    }
    default: break;
  }
  return out;
};
export { FPS, SHOTS };
