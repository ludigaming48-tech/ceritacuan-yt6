// Saham2 cast: two flat 2D characters in the 3D world, reusing the bridge drawing
// kit (toon.ts) and sprite pool (bridge cast.ts Pool/Actor/Fx). Front-facing
// billboards (yawed toward the camera). NO on-screen text anywhere: facts are
// carried by the props (certificate / phone / coin / scale / clock / barrier)
// and the diegetic boards.
// 15 verb gerakan tubuh (1/shot, pola FOMO v1.3): "pegang prop sambil berdiri"
// BUKAN action — tiap verb di bawah adalah gerakan tubuh yang TERLIHAT antar
// frame (posisi / pose / lengan berubah), dan mendarat 0-3 frame SEBELUM kata
// narasi yang dipasangkan (pola #59 B8). Word timings EXACT dari
// voice-saham2/words-saham2.json (WordBoundary edge-tts).
//   S1  MENATAP + koin keluar layar (condong ke HP f0-85, recoil f85-110) — "tidur" f85
//   S2  MENUNJUK dua papan (Investor f140-160 "saham", Trader f165-185 "kripto")
//   S3  MENGANGKAT sertifikat (f300-336) — "sungguhan" f320
//   S4  MENOLEH ke papan OJK/BEI (melangkah ke papan f421-460) — "BEI" f449
//   S5  MENUNJUK jam bursa (f530-622, jarum bergerak) — "sembilan" f530
//   S6  MENUNJUK jam + MENGGELENG (tunjuk f680, geleng f700-740) — "Jumat" f659
//   S7  MENIMBANG timbangan (condong + angkat tangan f860-900, beam miring) — "aturan" f875
//   S8  MEMUTAR jam 24 jam (kepala mengikuti jarum f950-1050) — "dua puluh empat jam" f990
//   S9  MENGGELENG ke HP (geleng kuat f1091-1130, HP diturunkan) — "pusat" f1091
//   S10 MENGHITUNG lembar (ketuk-hitung + angguk f1210-1300, tumpukan tumbuh) — "seratus" f1236
//   S11 PALANG ARB JATUH (Investor mundur + Trader recoil f1401-1425 + KICK) — "jatuh" f1401
//   S12 MEMBUNGKUK meraih HP (f1551-1580, koin monumen jatuh) — "jatuh" f1551
//   S13 DUA FRAMING (a siang Investor menunggu di jam bursa / b malam Trader menatap HP — kamera SAMA)
//   S14 MENGANGGUK + MENULIS (Investor angguk, Trader menulis rencana f1813-1900) — "Kenali" f1813
//   S15 MELAMBAI + MELANGKAH MAJU (keduanya f1933-2025) — "Komen" f1933
// Proyeksi strict action% dari jendela gerak staging: ~40% (gerbang >=35%);
// angka UKUR dari strip 1fps probe (lihat STILL-saham2.md).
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

// Investor: navy suit + red tie, holds the certificate (Character Bible §2.1)
export const INVESTOR: Outfit = {
  jacket: "#2f3a5c", pants: "#232a42", boots: "#1a1a1a", tie: "#c0353a",
  hat: "hair", hair: "#2a2018", skin: "#f2c9a0",
};
// Trader: purple hoodie + cap, holds the phone (Character Bible §2.1)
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
export const saham2Stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const light = SHOTS[id - 1].light;
  const dark = light === "night" || light === "dusk" || (id === 13 && t >= 1706 / FPS);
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
    case 1: { // MENATAP + koin keluar layar — condong ke HP f0-85, recoil on "tidur" (f85-110)
      const lean = seg(0, 85);
      const rec = seg(85, 110);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: f < 85 ? "nervous" : "shock", prop: "phone", headTilt: -0.05 + 0.25 * lean - 0.3 * rec, tilt: 0.15 * lean + 0.12 * rec });
      // Investor closes the gate (S1c wide): stands at the gate, arm pushing it shut
      put(INV, -6.5, 0, -3, { mode: "stand", expr: "stern", prop: "certificate", wave: 0.3 + 0.4 * seg(60, 120), headTilt: -0.1 });
      break;
    }
    case 2: { // MENUNJUK dua papan — Investor "saham" f140-160, Trader "kripto" f165-185
      const pInv = seg(140, 160);
      const pTrd = seg(165, 185);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 140 ? 0.7 * pInv : undefined, headTilt: -0.1 });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "grin", prop: "phone", wave: f >= 165 ? 0.7 * pTrd : undefined, headTilt: -0.05 });
      break;
    }
    case 3: { // MENGANGKAT sertifikat — raise f300-336 on "sungguhan" (f320)
      const raise = seg(300, 336);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", wave: 0.8 * raise, headTilt: -0.15 * raise, tilt: -0.08 * raise });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: 0.1 * raise });
      break;
    }
    case 4: { // MENOLEH ke papan OJK/BEI — steps toward the board f421-460 on "BEI" (f449)
      const w = seg(421, 460);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2] - 1.5 * w, { mode: w > 0 && w < 1 ? "stroll" : "stand", phase: q(((f - 421) / 15) % 1, 120), expr: "stern", prop: "certificate", headTilt: -0.2 * w, tilt: 0.08 * w });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: -0.1 * w });
      break;
    }
    case 5: { // MENUNJUK jam bursa — point at the clock f530-622 ("sembilan" f530)
      const p = seg(530, 560);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", wave: f >= 530 ? 0.7 * p : undefined, headTilt: -0.2 * p });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: -0.15 * p });
      break;
    }
    case 6: { // MENUNJUK jam + MENGGELENG — point f680, shake f700-740 ("Jumat" f659)
      const p = seg(680, 700);
      const shake = f >= 700 ? 0.18 * Math.sin((f - 700) * 0.55) * (1 - seg(740, 760)) : 0;
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "neutral", prop: "certificate" });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "nervous", prop: "phone", wave: f >= 680 ? 0.6 * p : undefined, headTilt: -0.1 + shake });
      break;
    }
    case 7: { // MENIMBANG timbangan — lean in + raise arm f860-900, reveal "aturan" (f875)
      const lean = seg(860, 900);
      put(INV, INVESTOR_HOME[0] + 1.3 * lean, 0, INVESTOR_HOME[2] - 1.5 * lean, { mode: lean > 0 && lean < 1 ? "stroll" : "stand", phase: q(((f - 860) / 15) % 1, 120), expr: "smile", prop: "certificate", wave: 0.5 * lean, headTilt: 0.15 * lean });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: 0.15 * lean });
      break;
    }
    case 8: { // MEMUTAR jam 24 jam — head follows the spinning hands f950-1050
      const follow = 0.2 * Math.sin((f - 950) * 0.12) * seg(950, 980) * (1 - seg(1040, 1071));
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "dazed", prop: "phone", wave: 0.6 * seg(950, 980), headTilt: -0.1 + follow, tilt: 0.08 * seg(950, 980) });
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", headTilt: -0.1 });
      break;
    }
    case 9: { // MENGGELENG ke HP — strong shake f1091-1130 ("pusat" f1091), phone lowered
      const shake = f >= 1091 ? 0.25 * Math.sin((f - 1091) * 0.6) * (1 - seg(1130, 1160)) : 0;
      const drop = seg(1091, 1130);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "pained", prop: "phone", headTilt: 0.1 + shake, tilt: 0.12 * drop });
      break;
    }
    case 10: { // MENGHITUNG lembar — tap-count + nod per count f1210-1300 ("seratus" f1236)
      const counting = seg(1210, 1240);
      const tap = 0.5 + 0.4 * Math.sin((f - 1210) * 0.9) * counting * (1 - seg(1300, 1327));
      const nod = 0.08 * Math.sin((f - 1210) * 0.9) * counting * (1 - seg(1300, 1327));
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: null, wave: f >= 1210 ? Math.max(0, tap) : undefined, headTilt: 0.2 * counting + nod });
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", headTilt: -0.1 });
      break;
    }
    case 11: { // PALANG ARB JATUH — Investor steps back + Trader recoils f1401-1425 ("jatuh" f1401)
      const rec = seg(1401, 1425);
      put(INV, -4 + 0.6 * rec, 0, -3 + 0.8 * rec, { mode: "stand", expr: "shock", prop: "certificate", headTilt: -0.2 * rec, tilt: 0.12 * rec });
      put(TRD, -8 - 0.6 * rec, 0, -3 + 0.8 * rec, { mode: "stand", expr: "shock", prop: "phone", headTilt: -0.25 * rec, tilt: 0.15 * rec });
      break;
    }
    case 12: { // MEMBUNGKUK meraih HP — bend down f1551-1580 ("jatuh" f1551), coin monument falls
      const bend = seg(1551, 1580);
      // v1.1: Trader stands at the FOOT of the falling coin monument (10,0,-4) so S12a
      // frames him + the coin together; v1 had him at home (2.5,0,6), out of the S12a frame.
      put(TRD, 10, 0, -4, { mode: "stand", expr: "pained", prop: "phone", headTilt: 0.1 + 0.35 * bend, tilt: 0.25 * bend });
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", headTilt: 0.1 * bend });
      break;
    }
    case 13: { // P5 CALLBACK — a (day): Investor WAITS at the clock, calm; b (night): Trader STARES at the phone, panicked
      // v1.1: characters at x=±0.4 (v1 ±1.0 was OUTSIDE the fov-34 frame — both halves empty).
      if (f < 1706) {
        const tap = 0.03 * Math.sin(f * 0.25); // waiting foot-tap sway
        put(INV, -0.4, 0, 6, { mode: "stand", expr: "neutral", prop: "certificate", headTilt: -0.25, tilt: tap });
      } else {
        const tremble = 0.03 * Math.sin(f * 0.8);
        put(TRD, 0.4, 0, 6, { mode: "stand", expr: "nervous", prop: "phone", headTilt: 0.3, tilt: tremble });
      }
      break;
    }
    case 14: { // MENGANGGUK + MENULIS — Investor nods, Trader writes the plan f1813-1900 ("Kenali" f1813)
      const bow = seg(1813, 1840);
      const bobW = 0.12 * Math.sin((f - 1840) * 0.35) * bow * (1 - seg(1890, 1905));
      const nod14 = f >= 1813 ? 0.07 * Math.sin((f - 1813) * 0.5) * (1 - seg(1890, 1905)) : 0;
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", headTilt: -0.1 + nod14 });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "certificate", headTilt: 0.3 * bow + bobW, tilt: 0.1 * bow });
      break;
    }
    case 15: { // MELAMBAI + MELANGKAH MAJU (ke kamera) on "Komen" (f1933)
      const s = seg(1933, 1955);
      const walking = f >= 1933 && f < 1955;
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8) });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2] - 0.8 * s, { mode: walking ? "stroll" : "stand", phase: q(((f - 1933) / 11) % 1, 120), expr: "laugh", wave: 0.5 + 0.5 * Math.sin(t * 8 + 1) });
      break;
    }
    default: break;
  }
  return out;
};
export { FPS, SHOTS };
