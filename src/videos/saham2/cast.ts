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
//       v3: TANPA wave (wave = HP hilang, toon.ts) — tunduk f0-60 + angkat kepala
//       f60-85 + sway; HP tetap di tangan depan (jendela gerak 0-110)
//   S2  MENUNJUK dua papan (Investor f140-160 "saham", Trader f165-185 "kripto")
//       v3: + SWEEP lengan f165-200 / f190-230 + TURUN pelan f200-230 / f230-264 +
//       Investor melangkah ke papan f200-230 (jendela gerak 139-264)
//   S3  MENGANGKAT sertifikat (f300-336) — "sungguhan" f320
//       v3: + TURUN pelan f336-371 + Trader MENOLEH f300-340
//   S4  MENOLEH ke papan OJK/BEI (melangkah ke papan f421-460) — "BEI" f449
//   S5  MENUNJUK jam bursa (f530-622, jarum bergerak) — "sembilan" f530
//   S6  MENUNJUK jam + MENGGELENG (tunjuk f680, geleng f700-740) — "Jumat" f659
//   S7  MENIMBANG timbangan (condong + angkat tangan f860-900, beam miring) — "aturan" f875
//       v3: + TUNJUK timbangan f900-934 (wave+bob) + Trader CONDONG f900-934
//   S8  MEMUTAR jam 24 jam (kepala mengikuti jarum f950-1050) — "dua puluh empat jam" f990
//   S9  MENGGELENG ke HP (geleng kuat f1091-1130, HP diturunkan) — "pusat" f1091
//       v3: TANPA wave (HP hilang) — mundur + condong f1130-1170 + toleh f1170-1205
//   S10 MENGHITUNG lembar (ketuk-hitung + angguk f1210-1300, tumpukan tumbuh) — "seratus" f1236
//       v3: tap diperkuat (0,4->0,55) + Investor TUNJUK tumpukan f1245-1300
//   S11 PALANG ARB JATUH (Investor mundur + Trader recoil f1401-1425 + KICK) — "jatuh" f1401
//       v3: + MUNDUR 2 langkah MENJAUH dari kamera (z -0,8, f1425-1470) + Trader condong
//       + getar kecil f1470-1497 TANPA wave (HP tetap) + palang BOUNCE
//   S12 MEMBUNGKUK meraih HP (f1551-1580, koin monumen jatuh) — "jatuh" f1551
//       v3: + RAIH ke bawah f1580-1609 + koin BOUNCE
//   S13 DUA FRAMING (a siang Investor menunggu di jam bursa / b malam Trader menatap HP — kamera SAMA)
//       v3: a JALAN 2 langkah ke jam f1615-1660 + TUNJUK jam f1660-1706;
//       b CONDONG ke HP f1721-1750 TANPA wave (HP tetap) + SCROLL/bob f1750-1780 + GELENG f1780-1803
//   S14 MENGANGGUK + MENULIS (Investor angguk, Trader menulis rencana f1813-1900) — "Kenali" f1813
//       v3: + BALIK halaman f1900-1925 + angguk lanjut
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
      // v3: TANPA wave — wave mematikan prop phone (toon.ts: phone hanya digambar
      // bila lengan depan aktif; wave menggantinya -> HP hilang f20+). Gantinya:
      // tunduk ke HP f0-60, angkat kepala f60-85, recoil f85-110 + sway badan.
      // HP tetap di tangan depan sepanjang shot (verifikasi: f0 v2 HP terlihat).
      const lean = seg(0, 85);
      const rec = seg(85, 110);
      const lookDown = seg(0, 60) * (1 - seg(60, 85));
      const sway = 0.08 * Math.sin(f * 0.25) * lean * (1 - rec);
      const bob = 0.05 * Math.sin(f * 0.35) * lean * (1 - rec);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: f < 85 ? "nervous" : "shock", prop: "phone",
        headTilt: -0.05 + 0.15 * lookDown + 0.25 * lean - 0.3 * rec + bob, tilt: 0.15 * lean + 0.12 * rec + sway });
      // Investor closes the gate (S1c wide): stands at the gate, arm pushing it shut
      put(INV, -6.5, 0, -3, { mode: "stand", expr: "stern", prop: "certificate", wave: 0.3 + 0.4 * seg(60, 120), headTilt: -0.1 });
      break;
    }
    case 2: { // MENUNJUK dua papan — Investor "saham" f139, Trader "kripto" f165
      // v3: raise -> SWEEP (sin, tanpa hold statis) -> TURUN pelan; Investor melangkah ke papan f200-230
      const rInv = seg(139, 165), lowInv = seg(200, 230), stepInv = seg(200, 230);
      const wInv = f < 165 ? 0.7 * rInv : f < 200 ? 0.7 + 0.15 * Math.sin((f - 165) * 0.25) : 0.7 * (1 - lowInv);
      const rTrd = seg(165, 190), lowTrd = seg(230, 264);
      const wTrd = f < 190 ? 0.7 * rTrd : f < 230 ? 0.7 + 0.15 * Math.sin((f - 190) * 0.25) : 0.7 * (1 - lowTrd);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2] - 0.8 * stepInv,
        { mode: stepInv > 0 && stepInv < 1 ? "stroll" : "stand", phase: q(((f - 200) / 15) % 1, 120),
          expr: "stern", prop: "certificate", wave: f >= 139 ? wInv : undefined,
          headTilt: -0.1 - 0.15 * rInv + 0.08 * Math.sin((f - 165) * 0.25) * seg(165, 230) });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "grin", prop: "phone",
        wave: f >= 165 ? wTrd : undefined, headTilt: -0.05 - 0.12 * rTrd + 0.08 * Math.sin((f - 190) * 0.25) * seg(190, 230) });
      break;
    }
    case 3: { // MENGANGKAT sertifikat — raise f300-336 on "sungguhan" (f320)
      // v3: + TURUN pelan f336-371 + Trader MENOLEH ke Investor f300-340
      const raise = seg(300, 336);
      const lower = seg(336, 371);
      const turn = seg(300, 340);
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate",
        wave: 0.8 * raise * (1 - 0.7 * lower), headTilt: -0.15 * raise + 0.1 * lower, tilt: -0.08 * raise + 0.05 * lower });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: 0.1 * raise - 0.25 * turn });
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
      // v3: + TUNJUK timbangan f900-934 (wave+bob, tanpa hold statis) + Trader CONDONG f900-934
      const lean = seg(860, 900);
      const point = seg(900, 934);
      const pointBob = 0.1 * Math.sin((f - 900) * 0.3) * point;
      put(INV, INVESTOR_HOME[0] + 1.3 * lean, 0, INVESTOR_HOME[2] - 1.5 * lean, { mode: lean > 0 && lean < 1 ? "stroll" : "stand", phase: q(((f - 860) / 15) % 1, 120), expr: "smile", prop: "certificate", wave: 0.5 * lean + 0.3 * point, headTilt: 0.15 * lean - 0.1 * point + pointBob });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "phone", headTilt: 0.15 * lean + 0.15 * point, tilt: 0.1 * point });
      break;
    }
    case 8: { // MEMUTAR jam 24 jam — head follows the spinning hands f950-1050
      const follow = 0.2 * Math.sin((f - 950) * 0.12) * seg(950, 980) * (1 - seg(1040, 1071));
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "dazed", prop: "phone", wave: 0.6 * seg(950, 980), headTilt: -0.1 + follow, tilt: 0.08 * seg(950, 980) });
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", headTilt: -0.1 });
      break;
    }
    case 9: { // MENGGELENG ke HP — strong shake f1091-1130 ("pusat" f1091), phone lowered
      // v3: TANPA wave (HP hilang bila wave) — gantinya: mundur selangkah + condong
      // ke belakang f1130-1170 + TOLEH pelan f1170-1205. HP tetap di tangan.
      const shake = f >= 1091 ? 0.25 * Math.sin((f - 1091) * 0.6) * (1 - seg(1130, 1160)) : 0;
      const drop = seg(1091, 1130);
      const back = seg(1130, 1170);
      const turn = seg(1170, 1205);
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2] + 0.5 * back, { mode: "stand", expr: "pained", prop: "phone",
        headTilt: 0.1 + shake + 0.25 * turn, tilt: 0.12 * drop + 0.1 * back });
      break;
    }
    case 10: { // MENGHITUNG lembar — tap-count + nod per count f1210-1300 ("seratus" f1236)
      // v3: tap diperkuat 0,4->0,55 + Investor TUNJUK tumpukan f1245-1300
      const counting = seg(1210, 1240);
      const tap = 0.5 + 0.55 * Math.sin((f - 1210) * 0.9) * counting * (1 - seg(1300, 1327));
      const nod = 0.12 * Math.sin((f - 1210) * 0.9) * counting * (1 - seg(1300, 1327));
      const pointInv = seg(1245, 1270) * (1 - seg(1300, 1327));
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: null, wave: f >= 1210 ? Math.max(0, tap) : undefined, headTilt: 0.2 * counting + nod });
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate",
        wave: f >= 1245 ? 0.4 * pointInv : undefined, headTilt: -0.1 - 0.1 * pointInv });
      break;
    }
    case 11: { // PALANG ARB JATUH — Investor steps back + Trader recoils f1401-1425 ("jatuh" f1401)
      // v3: + MUNDUR 2 langkah (z saja, f1425-1470 — x tetap supaya tak keluar frame S11b)
      // + Trader ANGKAT HP (memotret) f1470-1497; palang BOUNCE di story.ts
      const rec = seg(1401, 1425);
      const stepBack = seg(1425, 1470);
      const film = seg(1470, 1497);
      const filmShake = f >= 1470 ? 0.08 * Math.sin((f - 1470) * 0.5) * film : 0;
      // v3: mundur MENJAUH dari kamera (z -0.8) — mundur ke arah kamera (+z) malah
      // mendorong keduanya KELUAR frame S11a (f1470: 0 karakter terlihat, push-in
      // menyempit). Menjauh = sudut mengecil, tetap di dalam frame.
      put(INV, -4 + 0.6 * rec, 0, -3 + 0.8 * rec - 0.8 * stepBack, { mode: stepBack > 0 && stepBack < 1 ? "stroll" : "stand", phase: q(((f - 1425) / 15) % 1, 120), expr: "shock", prop: "certificate", headTilt: -0.2 * rec - 0.1 * stepBack, tilt: 0.12 * rec + 0.08 * stepBack });
      // v3: TANPA wave (HP hilang bila wave) — Trader mundur + condong + kepala
      // bergetar kecil sambil memegang HP (memotret). HP tetap di tangan.
      put(TRD, -8 - 0.6 * rec, 0, -3 + 0.8 * rec - 0.8 * stepBack - 0.4 * film, { mode: stepBack > 0 && stepBack < 1 ? "stroll" : "stand", phase: q(((f - 1425) / 15) % 1, 120), expr: "shock", prop: "phone", headTilt: -0.25 * rec + filmShake, tilt: 0.15 * rec + 0.08 * stepBack + 0.05 * film });
      break;
    }
    case 12: { // MEMBUNGKUK meraih HP — bend down f1551-1580 ("jatuh" f1551), coin monument falls
      // v3: + RAIH ke bawah f1580-1609 (tilt + headTilt lanjut); koin BOUNCE di story.ts
      const bend = seg(1551, 1580);
      const reach = seg(1580, 1609);
      // v1.1: Trader stands at the FOOT of the falling coin monument (10,0,-4) so S12a
      // frames him + the coin together; v1 had him at home (2.5,0,6), out of the S12a frame.
      put(TRD, 10, 0, -4, { mode: "stand", expr: "pained", prop: "phone", headTilt: 0.1 + 0.35 * bend + 0.2 * reach, tilt: 0.25 * bend + 0.2 * reach });
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "stern", prop: "certificate", headTilt: 0.1 * bend + 0.15 * reach });
      break;
    }
    case 13: { // P5 CALLBACK — a (day): Investor WAITS at the clock, calm; b (night): Trader STARES at the phone, panicked
      // v3: a JALAN 2 langkah ke jam f1615-1660 + TUNJUK jam f1660-1706 (kamera SAMA, P5 terjaga);
      // b ANGKAT HP f1721-1750 + SCROLL/bob f1750-1780 + GELENG f1780-1803.
      // v1.1: characters at x=±0.4 (v1 ±1.0 was OUTSIDE the fov-34 frame — both halves empty).
      if (f < 1706) {
        const walk = seg(1615, 1660);
        const point = seg(1660, 1706);
        const pointBob = 0.08 * Math.sin((f - 1660) * 0.3) * point;
        put(INV, -0.4 + 0.2 * walk, 0, 6 - 0.8 * walk, { mode: walk > 0 && walk < 1 ? "stroll" : "stand", phase: q(((f - 1615) / 15) % 1, 120), expr: "neutral", prop: "certificate", wave: f >= 1660 ? 0.7 * point : undefined, headTilt: -0.25 + 0.15 * walk - 0.1 * point + pointBob, tilt: 0.05 * walk });
      } else {
        // v3: TANPA wave (HP hilang bila wave) — Trader CONDONG ke HP f1721-1750
        // (tilt, HP tetap di tangan) + SCROLL/bob f1750-1780 + GELENG f1780-1803.
        const leanIn = seg(1721, 1750);
        const scroll = 0.06 * Math.sin((f - 1750) * 0.4) * seg(1750, 1780);
        const shake = f >= 1780 ? 0.12 * Math.sin((f - 1780) * 0.55) * (1 - seg(1795, 1803)) : 0;
        put(TRD, 0.4, 0, 6, { mode: "stand", expr: "nervous", prop: "phone", headTilt: 0.3 - 0.1 * leanIn + scroll + shake, tilt: 0.05 + 0.15 * leanIn });
      }
      break;
    }
    case 14: { // MENGANGGUK + MENULIS — Investor nods, Trader writes the plan f1813-1900 ("Kenali" f1813)
      // v3: + BALIK halaman (wave sweep) f1900-1925 + angguk Investor lanjut f1900-1925
      const bow = seg(1813, 1840);
      const bobW = 0.12 * Math.sin((f - 1840) * 0.35) * bow * (1 - seg(1890, 1905));
      const nod14 = f >= 1813 ? 0.07 * Math.sin((f - 1813) * 0.5) * (1 - seg(1890, 1905)) : 0;
      const flip = f >= 1900 ? 0.5 * Math.sin((f - 1900) * 0.25) * (1 - seg(1915, 1925)) : 0;
      const nod14b = f >= 1900 ? 0.07 * Math.sin((f - 1900) * 0.5) : 0;
      put(INV, INVESTOR_HOME[0], 0, INVESTOR_HOME[2], { mode: "stand", expr: "smile", prop: "certificate", headTilt: -0.1 + nod14 + nod14b });
      put(TRD, TRADER_HOME[0], 0, TRADER_HOME[2], { mode: "stand", expr: "neutral", prop: "certificate",
        wave: f >= 1900 ? 0.5 + flip : undefined, headTilt: 0.3 * bow + bobW + 0.1 * flip, tilt: 0.1 * bow });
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
