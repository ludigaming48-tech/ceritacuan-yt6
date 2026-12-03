// FOMO cast: two flat 2D characters in the 3D world, reusing the bridge drawing kit
// (toon.ts) and sprite pool (bridge cast.ts Pool/Actor/Fx). Front-facing billboards
// (yawed toward the camera). NO on-screen text anywhere: facts are carried by the
// props (certificate / phone / coin) and the sets.
// T5 (STUDY-8-REFERENSI): 12 ekspresi berbeda dari 14 di toon.ts; "smile" hanya
// di 5/15 shot (bukan 9/15 seperti #1); CU wajah 20-45% di S1/S3b/S6b/S7b/S9b/S13/S14.
//
// v1.3 RE-STAGE (3 Des 22:47 — perintah L "Perbaiki al"): 1 VERB GERAKAN TUBUH
// per shot, 15 verb total (G1 studi aksi Penisilin). "Pegang prop sambil berdiri"
// BUKAN action; "menengadah" doang BUKAN action (D8) — tiap verb di bawah adalah
// gerakan tubuh yang TERLIHAT antar frame (posisi / pose / lengan berubah), dan
// mendarat 0-3 frame SEBELUM kata narasi yang dipasangkan (pola #59 B8).
// Word timings EXACT dari voice-fomo/words-fomo.json (WordBoundary edge-tts).
//   S1  TERHENYAK MUNDUR (seluruh badan + kepala jatuh) — "turun" f145
//   S2  MUNDUR SELANGKAH (menjauhi Investor) — "Takut" f286
//   S3  MENGINTIP (condongkan badan ke HP) — "Screenshot" f401
//   S4  MELANGKAH MAJU (2 langkah ke kamera) — "cuma" f496
//   S5  BERJALAN (tracking ke koin; kepala menunduk ke HP lalu menengadah) — f601-741
//   S6  MENAHAN (Investor angkat tangan + Trader terhenyak mundur) — "panik" f773
//   S7  MELANGKAH MENDEKATI (Investor jalan ke Trader) — "tiga langkah" f935
//   S8  MENULIS (menunduk + kepala mengangguk-menulis + sertifikat di tangan) — "tulis" f1022
//   S9  MENGANGKAT TANGAN (isyarat berhenti; sertifikat tetap di tangan kiri) — "berhenti" f1155
//   S10 MELANGKAH KE GARIS + MENGANGKAT TANGAN (berhenti di batas) — "batas" f1234
//   S11 DUDUK + TERTIDUR (kepala menunduk perlahan + napas) lalu TERBANGUN — "tidur" f1375 / "kepala dingin" f1477
//   S12 BERJALAN PELAN (stroll pagi di taman) — "pasar" f1546
//   S13 MEMBUNGKUK MENGGENGGAM KOIN (badan + kepala menunduk ke koin) — "takut" f1730
//   S14 MELANGKAH MAJU + MENGANGGUK (tersenyum) — "senyum" f1823
//   S15 MELAMBAI + MELANGKAH MAJU (ke kamera) — "Komen" f1928
// Proyeksi strict action% dari jendela gerak staging: ~40-43% (gerbang >=35%);
// angka UKUR dari strip 1fps probe (lihat STILL-02-fomo-v1.3.md).
// Catatan wave: toon.ts v1.3 membuat lengan NAIK seiring wave (0 = gantung,
// 1 = terangkat) — sebelumnya wave hanya menggeser tangan menyamping sehingga
// "angkat tangan" adalah pop 1 frame. Sertifikat (tangan kiri) TIDAK terganggu
// wave (tangan kanan); phone/coin (tangan kanan) DIGANTI wave saat lengan naik.
import * as THREE from "three";
import { Pen, bodyFront, fxContact, Outfit, Expr, FrontOpts } from "../bridge/toon";
import { Pool, Actor, Fx, type Place, type FxPlace, type Stage, type CamInfo } from "../bridge/cast";
import { FPS, SHOTS, INVESTOR_HOME, TRADER_HOME, traderWalk, clamp01, smooth } from "./story";

export { Pool, Actor, Fx };
export type { Place, FxPlace, Stage, CamInfo };

const q = (v: number, n = 120) => Math.round(v * n) / n;
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const CONTACT: [number, number, number] = [0.2, 0.21, 0.33];
const CONTACT_NIGHT: [number, number, number] = [0.08, 0.09, 0.16];

// Investor: navy suit + red tie, holds the certificate (the written plan — step 1)
export const INVESTOR: Outfit = {
  jacket: "#2f3a5c", pants: "#232a42", boots: "#1a1a1a", tie: "#c0353a",
  hat: "hair", hair: "#2a2018", skin: "#f2c9a0",
};
// Trader: purple hoodie + cap, holds the phone (and, in S13, a gold coin;
// in S8-S11 + S14, the certificate — Investor handed him the plan in S7)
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
/** 4-point dizzy star (for the trader's scared face in S6) */
const star4 = (p: Pen, cx: number, cy: number, r: number, col: string) => {
  p.poly([[cx, cy - r], [cx + r * 0.28, cy - r * 0.28], [cx + r, cy], [cx + r * 0.28, cy + r * 0.28],
    [cx, cy + r], [cx - r * 0.28, cy + r * 0.28], [cx - r, cy], [cx - r * 0.28, cy - r * 0.28]], col, 2);
};

/** everyone with a face in shot `id` at time t (t = seconds within the video) */
export const fomoStage = (id: number, t: number, cam: CamInfo): Stage => {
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
    case 1: { // hook ECU: TERHENYAK MUNDUR — seluruh badan + kepala jatuh on "turun" (f145)
      const r = seg(140, 165);
      const expr: Expr = t >= 4.852 ? "shock" : "nervous";
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2] + 0.9 * r, { mode: "stand", expr, prop: "phone", headTilt: -0.05 + 0.35 * r, tilt: 0.12 * r });
      break;
    }
    case 2: { // MUNDUR SELANGKAH (menjauhi Investor) on "Takut" (f286) — diagonal agar tidak keluar frame kanan S2b
      const s = seg(286, 310);
      put(INV, -1.8, 0, 6, { mode: "stand", expr: "smile", prop: "certificate", headTilt: -0.1 });
      put(TRD, 1.8 + 0.4 * s, 0, 6 + 0.6 * s, { mode: "stand", expr: "nervous", prop: "phone", headTilt: -0.05 + 0.2 * s, tilt: 0.08 * s });
      break;
    }
    case 3: { // MENGINTIP — condongkan badan ke HP on "Screenshot" (f401)
      const l = seg(401, 425);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: f < 425 ? "dazed" : "shock", prop: "phone", headTilt: -0.1 + 0.25 * l, tilt: 0.2 * l });
      break;
    }
    case 4: { // MELANGKAH MAJU — 2 langkah ke kamera on "cuma" (f496); phase berakhir 3.0 (netral) di f541; lalu MENUNDUK mendekat (settle) f541-560
      const w = seg(496, 541);
      const walking = f >= 496 && f < 541;
      const settle = seg(541, 560);
      const nod4 = f >= 541 ? 0.05 * Math.sin((f - 541) * 0.4) * (1 - seg(570, 585)) : 0;
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2] - 1.6 * w, { mode: walking ? "stroll" : "stand", phase: q(((f - 496) / 15) % 1, 120), expr: "stern", prop: "certificate", headTilt: (f > 540 ? 0.08 : 0) + nod4, tilt: 0.06 * w + 0.09 * settle });
      break;
    }
    case 5: { // BERJALAN ke koin (tracking) — kepala menunduk ke HP, menengadah ke koin di ujung
      const [x, , z] = traderWalk(t);
      const up = seg(715, 741);
      put(TRD, x, 0, z, { mode: "stroll", phase: q((t * 0.7) % 1, 120), expr: f < 740 ? "grin" : "shock", prop: "phone", headTilt: 0.18 - 0.26 * up });
      break;
    }
    case 6: { // MENAHAN — Investor ANGKAT TANGAN + Trader TERHENYAK MUNDUR on "panik" (f773)
      const scared = t >= 25.796; // "panik" (WordBoundary exact)
      const raise = seg(773, 790);
      const rec = seg(773, 800);
      put(INV, 7, 0, -1.5, { mode: "stand", expr: "stern", prop: "certificate", wave: scared ? raise : undefined });
      put(TRD, 10 - 0.9 * rec, 0, -4 + 0.9 * rec, { mode: "stand", expr: scared ? "shock" : "grin", prop: "phone", headTilt: scared ? -0.1 : 0.05, tilt: 0.1 * rec });
      if (scared) {
        // dizzy stars circling the trader's head
        for (let n = 0; n < 3; n++) {
          const a = t * 2.2 + n * 2.1;
          out.fx.push({
            key: `star|${n}|${q(t, 10)}`, cw: 128, ch: 128,
            draw: (p: Pen) => star4(p, 64, 64, 26, "#ffd60a"),
            x: 10 + Math.cos(a) * 0.55, y: 2.45 + Math.sin(a * 1.3) * 0.15, z: -4 + 0.4,
            w: 0.5, h: 0.5, soft: false,
          });
        }
      }
      break;
    }
    case 7: { // MELANGKAH MENDEKATI — Investor jalan ke Trader on "tiga langkah" (f935); phase 3.0 netral di f980
      const w = seg(935, 980);
      const walking = f >= 935 && f < 980;
      put(INV, INVESTOR_HOME[0] + 1.3 * w, 0, INVESTOR_HOME[2], { mode: walking ? "stroll" : "stand", phase: q(((f - 935) / 15) % 1, 120), expr: "smile", prop: "certificate", headTilt: -0.1 });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "whistle", prop: "phone", headTilt: 0.1 });
      break;
    }
    case 8: { // MENULIS — Trader pegang sertifikat, menunduk + kepala mengangguk-menulis on "tulis" (f1022)
      // v1.3.1: anggukan diperbesar (0.05 -> 0.12) + goyangan badan — di v1.3 bob terlalu halus untuk terbaca di strip 1fps
      const bow = seg(1022, 1040);
      const bobW = 0.12 * Math.sin((f - 1040) * 0.35) * bow * (1 - seg(1066, 1080));
      const swayW = 0.04 * Math.sin((f - 1040) * 0.35 + 1.2) * bow * (1 - seg(1066, 1080));
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate" });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "certificate", headTilt: 0.3 * bow + bobW, tilt: 0.1 * bow + swayW });
      break;
    }
    case 9: { // MENGANGKAT TANGAN (isyarat berhenti) on "berhenti" (f1155); sertifikat tetap di tangan kiri
      // wave naik 0->0.6 dalam 10 frame lalu berdenyut (tangan terus bergerak sampai akhir shot)
      const wv = f < 1165 ? 0.6 * seg(1155, 1165) : 0.6 + 0.2 * Math.sin((f - 1165) * 0.4);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "relief_open", prop: "certificate", wave: f >= 1155 ? wv : undefined });
      break;
    }
    case 10: { // MELANGKAH KE GARIS + MENGANGKAT TANGAN — jalan ke garis batas on "batas" (f1234), berhenti + angkat tangan + angguk tegas
      const wk = seg(1234, 1279);
      const walking = f >= 1234 && f < 1279;
      const raise = f < 1279 ? undefined : (f < 1295 ? 0.7 * seg(1279, 1295) : 0.7 + 0.15 * Math.sin((f - 1295) * 0.4));
      const nod10 = f >= 1295 ? 0.06 * Math.sin((f - 1295) * 0.5) * (1 - seg(1330, 1345)) : 0;
      put(INV, -10, 0, -5, { mode: "stand", expr: "smile", prop: "certificate" });
      put(TRD, -5 - 0.2 * wk, 0, -2 - 1.0 * wk, { mode: walking ? "stroll" : "stand", phase: q(((f - 1234) / 15) % 1, 120), expr: "neutral", prop: "certificate", wave: raise, headTilt: nod10 });
      break;
    }
    case 11: { // DUDUK + TERTIDUR — kepala menunduk perlahan (f1353-1440) + napas, lalu TERBANGUN on "kepala dingin" (f1477)
      const drop = seg(1353, 1440);
      const lift = seg(1477, 1500);
      const breathe = 0.03 * Math.sin(f * 0.06);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "sit", expr: f < 1480 ? "smile_closed" : "relief", prop: "certificate", headTilt: -0.15 + 0.5 * drop - 0.4 * lift, tilt: breathe });
      break;
    }
    case 12: { // BERJALAN PELAN — stroll pagi di taman on "pasar" (f1546); phase 5.0 netral di f1600
      const w = seg(1525, 1600);
      const walking = f >= 1525 && f < 1600;
      put(TRD, TRADER_HOME[0] + 1.5 * w, 0, TRADER_HOME[2] - 2.0 * w, { mode: walking ? "stroll" : "stand", phase: q(((f - 1525) / 15) % 1, 120), expr: "relief", prop: "phone" });
      break;
    }
    case 13: { // MEMBUNGKUK MENGGENGGAM KOIN — badan + kepala menunduk ke koin on "takut" (f1730)
      const b = seg(1730, 1755);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "coin", headTilt: 0.05 + 0.25 * b, tilt: 0.18 * b });
      break;
    }
    case 14: { // MELANGKAH MAJU + MENGANGGUK (tersenyum) on "senyum" (f1823); phase 2.0 netral di f1845
      const s = seg(1823, 1845);
      const walking = f >= 1823 && f < 1845;
      const nod = f >= 1845 ? 0.06 * Math.sin((f - 1845) * 0.5) * (1 - seg(1885, 1900)) : 0;
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2] - 0.8 * s, { mode: walking ? "stroll" : "stand", phase: q(((f - 1823) / 11) % 1, 120), expr: "smile", prop: "certificate", headTilt: -0.1 * s + nod });
      break;
    }
    case 15: { // MELAMBAI + MELANGKAH MAJU (ke kamera) on "Komen" (f1928); phase 2.0 netral di f1950
      const s = seg(1928, 1950);
      const walking = f >= 1928 && f < 1950;
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8) });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2] - 0.8 * s, { mode: walking ? "stroll" : "stand", phase: q(((f - 1928) / 11) % 1, 120), expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8 + 1) });
      break;
    }
    default: break;
  }
  return out;
};
export { FPS, SHOTS };
