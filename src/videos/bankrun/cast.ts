// BANK RUN cast: two flat 2D characters in the 3D world, reusing the bridge
// drawing kit (toon.ts) and sprite pool (bridge cast.ts Pool/Actor/Fx).
// Front-facing billboards (yawed toward the camera). Facts are carried by
// diegetic boards (BANK RUN / 10 MARET 2023 / $42 MILIAR / SALDO HABIS /
// DIJAMIN LPS / OJK / 3 syarat / KOMEN DI BAWAH!) + props (safe, ATM, phone)
// and the sets (shield, tower, houses); caption + disclaimer burned later.
// Queue/crowd = extra billboard figures with varied outfits (same bodyFront
// rig, different colours/hats — never the same two outfits twice in a row).
//
// 1 VERB GERAKAN TUBUH per shot, 12 verb total (pola FOMO v1.3 G1).
// "Pegang prop sambil berdiri" BUKAN action — tiap verb di bawah adalah
// gerakan tubuh yang TERLIHAT antar frame (posisi / pose / lengan berubah),
// dan mendarat 0-3 frame SEBELUM kata narasi yang dipasangkan (pola #59 B8).
// Word timings EXACT dari voice-bankrun/words-bankrun.json (WordBoundary).
//   S1  MELANGKAH menyusuri antrean (Trader stroll f0-90) — "Bayangkan" f3
//   S2  MELANGKAH + MENUNJUK papan BANK RUN — "tumbang" f236 (KICK? tidak —
//       kick di "42"/"LPS"; "tumbang" = kata kunci caption saja)
//   S3  MEMBUKA brankas (f300-340) + MEMBUNGKUK menyerahkan uang (f440-500)
//       — "brankas" f391 / "dipinjamkan" f462
//   S4  MENGETUK ATM (f600-630) + MENUNJUK rumah pinjaman (f700-735)
//       — "tunai" f642 / "dipinjam" f708
//   S5  TERHENYAK (f800-830) + MENUNJUK layar berita (f937-965, KICK "42")
//   S6  MENUNJUK papan tanggal (f1020-1050) + MENUNJUK segel (f1050-1075)
//       — "regulator" f1055
//   S7  MENGANGKAT perisai LPS (f1100-1140) + MENOLEH (f1147-1190, KICK "LPS")
//   S8  MENUNJUK papan syarat (f1250-1290) + MENUNJUK gedung OJK (f1400-1440)
//       — "LPS" f1328 (ke-2) / "menjamin" f1481
//   S9  MENAHAN DIRI + MUNDUR dari antrean (f1530-1600) — "panik" f1601
//   S10 MENGETUK HP (f1650-1685) + MENGANGGUK (f1750-1800) — "aman" f1764
//   S11 BERJALAN TENANG MENJAUH (Trader stroll f1810-1900) + kerumunan
//       MARCH ke bank (f1803-1937) — "panik" f1898
//   S12 MELAMBAI + MELANGKAH MAJU (f1940-2037) — "Komen" f1940
// Proyeksi strict action% dari jendela gerak staging: ~46% (gerbang >=35%);
// angka UKUR dari strip 1fps probe (lihat STILL-12-bankrun-v1.md).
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
// Queue/crowd figures: varied jackets + hats (never Investor/Trader outfits)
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
export const bankrunStage = (id: number, t: number, cam: CamInfo): Stage => {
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
    case 1: { // MELANGKAH menyusuri antrean — Trader stroll f0-90, lalu CU condong
      if (f < 63) {
        const w = seg(0, 90);
        for (let k = 0; k < 4; k++) {
          const qx = [-3.6, -2.4, -1.2, 0.0][k];
          put(QUEUE[k], qx, 0, QUEUE_Z, { mode: "stand", expr: k % 2 ? "neutral" : "nervous", headTilt: 0.05 * (k % 2 ? 1 : -1) });
        }
        const walking = f >= 0 && f < 90;
        put(TRD, 3.2 - 1.6 * w, 0, TRADER_HOME[2], { mode: walking ? "stroll" : "stand", phase: q(((f) / 15) % 1, 120), expr: "nervous", prop: "phone", headTilt: 0.08 });
      } else {
        const l = seg(63, 90);
        put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "phone", headTilt: 0.05 + 0.2 * l, tilt: 0.12 * l });
      }
      break;
    }
    case 2: { // MELANGKAH + MENUNJUK papan BANK RUN on "tumbang" (f236)
      const w = seg(155, 190);
      const walking = f >= 155 && f < 220;
      const raise = seg(190, 220);
      const step = seg(190, 220);
      put(INV, INVESTOR_HOME[0] + 2.0 * step, 0, INVESTOR_HOME[2] - 1.2 * w, { mode: walking ? "stroll" : "stand", phase: q(((f - 155) / 15) % 1, 120), expr: "stern", prop: "certificate", wave: f >= 190 ? 0.5 * raise : undefined, headTilt: -0.08 });
      break;
    }
    case 3: { // MEMBUKA brankas (f300-340) + MEMBUNGKUK serahkan uang (f440-500)
      const raise = seg(300, 340);
      const bow = seg(440, 470);
      const give = seg(470, 500);
      // peminjam = Trader (hoodie) di seberang meja, membungkuk menerima
      put(TRD, 1.3, 0, 4.5, { mode: "stand", expr: "neutral", prop: "phone", headTilt: 0.05 + 0.25 * bow * (1 - seg(470, 500)), tilt: 0.15 * bow * (1 - seg(470, 500)) });
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", wave: f >= 300 ? 0.5 * raise + (f >= 470 ? 0.4 * give : 0) : undefined, headTilt: -0.08 });
      break;
    }
    case 4: { // MENGETUK ATM (Trader f600-630) + MENUNJUK rumah pinjaman (Investor f700-735)
      const tap = seg(600, 630);
      const point = seg(700, 735);
      put(TRD, 3.4, 0, 4.5, { mode: "stand", expr: "shock", prop: "phone", wave: f >= 600 ? 0.5 * tap : undefined, headTilt: -0.12 });
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 700 ? 0.55 * point : undefined, headTilt: -0.1 });
      break;
    }
    case 5: { // TERHENYAK (f800-830) + MENUNJUK layar berita (f937-965, KICK "42")
      const rec = seg(800, 830);
      const point = seg(937, 965);
      put(TRD, f >= 937 ? 3.2 : 2.2, 0, TRADER_HOME[2], { mode: "stand", expr: f < 830 ? "shock" : "nervous", prop: "phone", wave: f >= 937 ? 0.55 * point : undefined, headTilt: -0.25 + 0.15 * rec });
      break;
    }
    case 6: { // MENUNJUK papan tanggal (f1020-1050) + MENUNJUK segel (f1050-1075)
      const p1 = seg(1020, 1050);
      const p2 = seg(1050, 1075);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", wave: 0.55 * Math.max(p1, p2), headTilt: -0.12 + 0.1 * p2 });
      break;
    }
    case 7: { // MENGANGKAT perisai LPS (f1100-1140) + MENOLEH (f1147-1190, KICK "LPS")
      const raise = seg(1100, 1140);
      const swing = seg(1147, 1190);
      const look = -0.18 + 0.36 * swing;
      put(INV, f >= 1147 ? -0.5 : -1.5, 0, 4, { mode: "stand", expr: "smile", prop: "certificate", wave: f >= 1100 ? 0.6 * raise : undefined, headTilt: look });
      put(TRD, 1.5, 0, 4, { mode: "stand", expr: "relief", prop: "phone", headTilt: look * 0.7 });
      break;
    }
    case 8: { // MENUNJUK papan syarat (f1250-1290) + MENUNJUK gedung OJK (f1400-1440)
      const p1 = seg(1250, 1290);
      const p2 = seg(1400, 1440);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", wave: 0.55 * Math.max(p1, p2), headTilt: -0.1 });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: 0.06 * p2 });
      break;
    }
    case 9: { // MENAHAN DIRI + MUNDUR dari antrean (f1530-1600) — "panik" f1601
      const back = seg(1530, 1600);
      const shake = f >= 1560 ? 0.08 * Math.sin((f - 1560) * 0.5) * (1 - seg(1600, 1639)) : 0;
      put(QUEUE[3], 0.7, 0, QUEUE_Z, { mode: "stand", expr: "nervous" });
      put(QUEUE[4], 1.6, 0, QUEUE_Z, { mode: "stand", expr: "neutral" });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2] + 1.2 * back, { mode: "stand", expr: "nervous", prop: "phone", headTilt: shake });
      break;
    }
    case 10: { // MENGETUK HP (f1650-1685) + MENGANGGUK (f1750-1800) — "aman" f1764
      const tap = seg(1650, 1685);
      const nod = f >= 1750 ? 0.06 * Math.sin((f - 1750) * 0.5) * (1 - seg(1790, 1803)) : 0;
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "relief", prop: "phone", wave: f >= 1650 ? 0.5 * tap : undefined, headTilt: 0.1 + nod });
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", headTilt: nod });
      break;
    }
    case 11: { // BERJALAN TENANG MENJAUH (Trader stroll f1810-1900) + kerumunan MARCH ke bank
      const march = seg(1803, 1937);
      for (let k = 0; k < 5; k++) {
        const qx = [-4.5, -3.2, -1.9, -0.6, 0.7][k];
        put(QUEUE[k], qx, 0, 6 - 3.5 * march, { mode: "march", phase: q(((f - 1803) / 12 + k * 0.2) % 1, 120), expr: "nervous", headTilt: 0.05 });
      }
      const w = seg(1810, 1900);
      const walking = f >= 1810 && f < 1900;
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2] + 1.2 * w, { mode: walking ? "stroll" : "stand", phase: q(((f - 1810) / 15) % 1, 120), expr: "neutral", prop: "phone", headTilt: 0.08 });
      break;
    }
    case 12: { // MELAMBAI + MELANGKAH MAJU (ke kamera) on "Komen" (f1940)
      const s = seg(1940, 1970);
      const walking = f >= 1940 && f < 1970;
      put(INV, -1.8, 0, INVESTOR_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8) });
      put(TRD, 1.8, 0, TRADER_HOME[2] - 0.8 * s, { mode: walking ? "stroll" : "stand", phase: q(((f - 1940) / 11) % 1, 120), expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8 + 1) });
      break;
    }
    default: break;
  }
  return out;
};
export { FPS, SHOTS };
