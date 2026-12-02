// Saham cast: two flat 2D characters in the 3D world, reusing the bridge drawing kit
// (toon.ts) and sprite pool (bridge cast.ts Pool/Actor/Fx). Front-facing billboards
// (yawed toward the camera). NO on-screen text anywhere: facts are carried by the
// props (certificate / phone / coin) and the sets.
import * as THREE from "three";
import { Pen, bodyFront, fxContact, Outfit, Expr, FrontOpts } from "../bridge/toon";
import { Pool, Actor, Fx, type Place, type FxPlace, type Stage, type CamInfo } from "../bridge/cast";
import { FPS, SHOTS, INVESTOR_HOME, TRADER_HOME, investorWalk, clamp01 } from "./story";

export { Pool, Actor, Fx };
export type { Place, FxPlace, Stage, CamInfo };

const q = (v: number, n = 120) => Math.round(v * n) / n;
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const CONTACT: [number, number, number] = [0.2, 0.21, 0.33];
const CONTACT_NIGHT: [number, number, number] = [0.08, 0.09, 0.16];

// Investor: navy suit + red tie, holds the certificate (proof of ownership)
export const INVESTOR: Outfit = {
  jacket: "#2f3a5c", pants: "#232a42", boots: "#1a1a1a", tie: "#c0353a",
  hat: "hair", hair: "#2a2018", skin: "#f2c9a0",
};
// Trader: purple hoodie + cap, holds the phone (and, in S12, a gold coin)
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
/** 4-point dizzy star (for the trader's scared face in S7) */
const star4 = (p: Pen, cx: number, cy: number, r: number, col: string) => {
  p.poly([[cx, cy - r], [cx + r * 0.28, cy - r * 0.28], [cx + r, cy], [cx + r * 0.28, cy + r * 0.28],
    [cx, cy + r], [cx - r * 0.28, cy + r * 0.28], [cx - r, cy], [cx - r * 0.28, cy - r * 0.28]], col, 2);
};

/** everyone with a face in shot `id` at time t (t = seconds within the video) */
export const sahamStage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const night = SHOTS[id - 1].light === "night";
  const cc = hexOf(night ? CONTACT_NIGHT : CONTACT, 1);
  const blob = (x: number, y: number, z: number, sc = 1) => {
    out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p: Pen) => fxContact(p, cc), x, y: y + 0.022, z, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot: 0 });
  };
  const put = (who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1) => {
    out.places.push(person(cam, who, x, y, z, fo, scale));
    blob(x, y, z, scale);
  };
  switch (id) {
    case 1: // hook: two worlds — investor + certificate | trader + phone
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", headTilt: -0.1 });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "grin", prop: "phone", headTilt: -0.05 });
      break;
    case 2: { // investor walks to the tower, certificate in hand (tracked by the S2 cameras)
      const [x, , z] = investorWalk(t);
      put(INV, x, 0, z, { mode: "stroll", phase: q((t * 0.7) % 1, 120), expr: "smile", prop: "certificate" });
      break;
    }
    case 3: // shield above the tower, investor calm below, looking up
      put(INV, -11, 0, -8, { mode: "stand", expr: "smile", prop: "certificate", headTilt: -0.25 });
      break;
    case 4: // night city: trader with his phone under the glowing coin
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "smile", prop: "phone", headTilt: -0.05 });
      break;
    case 5: // node network: trader looks up at the glowing cubes
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: -0.15 });
      break;
    case 6: // moon + stars: trader buys at night, phone macro
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "grin", prop: "phone" });
      break;
    case 7: { // the coin flies up, then slams down: grin -> shock, same framing
      // the trader stands UNDER the coin monument for this shot (cut from S6),
      // so the falling coin lands beside him, in frame
      const scared = t >= 30.95;
      const expr: Expr = scared ? "shock" : t >= 30.6 ? "nervous" : "grin";
      put(TRD, 10, 0, -6, { mode: "stand", expr, prop: "phone", headTilt: scared ? -0.1 : 0.05 });
      if (scared) {
        // dizzy stars circling the trader's head
        for (let n = 0; n < 3; n++) {
          const a = t * 2.2 + n * 2.1;
          out.fx.push({
            key: `star|${n}|${q(t, 10)}`, cw: 128, ch: 128,
            draw: (p: Pen) => star4(p, 64, 64, 26, "#ffd60a"),
            x: TRADER_HOME[0] + Math.cos(a) * 0.55, y: 2.45 + Math.sin(a * 1.3) * 0.15, z: TRADER_HOME[2] + 0.4,
            w: 0.5, h: 0.5, soft: false,
          });
        }
      }
      break;
    }
    case 8: // the red barrier drops like a gate; the investor stays calm beside it
      put(INV, -10, 0, -5, { mode: "stand", expr: "smile", prop: "certificate" });
      break;
    case 9: // "mana yang lebih baik?" — both, listening, same framing
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "neutral", prop: "certificate" });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone" });
      break;
    case 10: // golden garden: investor in the sunset, certificate in hand
      put(INV, -4, 0, 2, { mode: "stand", expr: "smile", prop: "certificate" });
      break;
    case 11: // fenced garden (investor) -> wild forest (trader, no fence, phone in hand)
      put(INV, -4, 0, 2, { mode: "stand", expr: "smile", prop: "certificate" });
      put(TRD, 14, 0, 6, { mode: "stand", expr: "nervous", prop: "phone" });
      break;
    case 12: { // P5 pair, same camera: calm investor + certificate vs tense trader + coin
      const second = t >= 1580 / 30; // S12b cut frame — the subject must switch exactly with the camera
      if (!second) put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate" });
      else put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "coin", headTilt: 0.05 });
      break;
    }
    case 13: { // trader puts the phone away and nods; investor smiles
      const nod = 0.08 + 0.05 * Math.sin(t * 4);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate" });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "smile", headTilt: nod });
      break;
    }
    case 14: // certificate + coin side by side on the pedestal
      put(INV, -2.5, 0, 2, { mode: "stand", expr: "smile", prop: "certificate" });
      put(TRD, 2.5, 0, 2, { mode: "stand", expr: "smile" });
      break;
    case 15: // crane-out: both waving and laughing
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8) });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8 + 1) });
      break;
    default: break;
  }
  return out;
};
export { FPS, SHOTS };
