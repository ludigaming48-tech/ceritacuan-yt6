// FOMO cast: two flat 2D characters in the 3D world, reusing the bridge drawing kit
// (toon.ts) and sprite pool (bridge cast.ts Pool/Actor/Fx). Front-facing billboards
// (yawed toward the camera). NO on-screen text anywhere: facts are carried by the
// props (certificate / phone / coin) and the sets.
// T5 (STUDY-8-REFERENSI): 12 ekspresi berbeda dari 14 di toon.ts; "smile" hanya
// di 5/15 shot (bukan 9/15 seperti #1); CU wajah 20-45% di S1/S3b/S6b/S7b/S9b/S13/S14.
import * as THREE from "three";
import { Pen, bodyFront, fxContact, Outfit, Expr, FrontOpts } from "../bridge/toon";
import { Pool, Actor, Fx, type Place, type FxPlace, type Stage, type CamInfo } from "../bridge/cast";
import { FPS, SHOTS, INVESTOR_HOME, TRADER_HOME, traderWalk, clamp01 } from "./story";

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
// Trader: purple hoodie + cap, holds the phone (and, in S13, a gold coin)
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
  switch (id) {
    case 1: { // hook ECU: trader stares at his phone — nervous, then SHOCK on "turun" (4.852 s)
      const expr: Expr = t >= 4.852 ? "shock" : "nervous";
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr, prop: "phone", headTilt: -0.05 });
      break;
    }
    case 2: // "Itu namanya FOMO." — investor calm, trader nervous
      // pair pulled to +-1.8 m: at the S2b distance (11 m, fov 44) the +-2.5 m
      // homes put both centres AT the frame edges (v1 geometry)
      put(INV, -1.8, 0, 6, { mode: "stand", expr: "smile", prop: "certificate", headTilt: -0.1 });
      put(TRD, 1.8, 0, 6, { mode: "stand", expr: "nervous", prop: "phone", headTilt: -0.05 });
      break;
    case 3: // group chat: trader DAZED, staring at the bubbles
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "dazed", prop: "phone", headTilt: -0.1 });
      break;
    case 4: // "yang dipamerin cuma yang untung" — investor alone, STERN
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate" });
      break;
    case 5: { // trader walks to the glowing coin (the trap), GRIN — tempted
      const [x, , z] = traderWalk(t);
      put(TRD, x, 0, z, { mode: "stroll", phase: q((t * 0.7) % 1, 120), expr: "grin", prop: "phone" });
      break;
    }
    case 6: { // DUSK climax: investor holds the trader back at the coin
      const scared = t >= 25.796; // "panik" (WordBoundary exact)
      put(INV, 7, 0, -1.5, { mode: "stand", expr: "stern", prop: "certificate" });
      put(TRD, 10, 0, -4, { mode: "stand", expr: scared ? "shock" : "grin", prop: "phone", headTilt: scared ? -0.1 : 0.05 });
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
    case 7: // pivot: investor shows the certificate, trader curious (whistle = thinking)
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", headTilt: -0.1 });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "whistle", prop: "phone", headTilt: 0.1 });
      break;
    case 8: { // step 1: trader nods as he writes his reason down
      const nod = 0.08 + 0.05 * Math.sin(t * 4);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate" });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: nod });
      break;
    }
    case 9: // "berhenti" — trader stops, hand raised, RELIEF_OPEN
      // the hand rises ON the word (38.514 s): wave must be ABSENT before 38.3 s —
      // toon.ts draws the arm raised whenever `wave` is defined, even wave=0
      // (v1.1 gated the VALUE but not the prop, so the arm was half-up at f1100)
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "relief_open", prop: "phone", wave: t >= 38.3 ? 0.6 * Math.min(1, (t - 38.3) / 0.3) : undefined });
      break;
    case 10: // step 2: the barrier is the LIMIT — investor calm beside it, trader behind the line
      // trader at (-5,0,-2): v1 (-2.5,0,-2) was 4.5 m right of the S10a axis = out of frame
      put(INV, -10, 0, -5, { mode: "stand", expr: "smile", prop: "certificate" });
      put(TRD, -5, 0, -2, { mode: "stand", expr: "neutral", prop: "phone" });
      break;
    case 11: // step 3: sleep — trader eyes closed (smile_closed), phone AWAY, moon above
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "smile_closed", headTilt: -0.15 });
      break;
    case 12: // morning: trader RELIEF in the golden garden, phone showing a flat chart
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "relief", prop: "phone" });
      break;
    case 13: // P5a: the OLD way — trader TENSE with the coin (same framing as S14)
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "coin", headTilt: 0.05 });
      break;
    case 14: // P5b: the NEW way — trader calm with the certificate (same framing as S13)
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "smile", prop: "certificate" });
      break;
    case 15: // CTA + crane-out: both waving and laughing
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8) });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8 + 1) });
      break;
    default: break;
  }
  return out;
};
export { FPS, SHOTS };
