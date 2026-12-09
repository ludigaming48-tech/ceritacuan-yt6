// Timeline of the Saham vs Kripto REBUILD #1 short (CeritaCuan #1 FRESH, YT 6
// style): 15 shots timed to the VO lines (voice-saham2.wav 67.500 s, 146 words;
// line starts + word timings from voice-saham2/words-saham2.json — WordBoundary
// ASLI edge-tts id-ID-ArdiNeural +26%, bukan sintetis).
// Single narrator: hook paradoks (koin raksasa keluar dari HP kecil tengah malam
// + Investor menutup gerbang bursa) -> penjelasan saham (S2-S6, jam BEI) -> reveal
// ~45% (S7 timbangan, "aturan mainnya") -> kripto 24/7 (S8-S9) -> 1 lot + ARB
// (S10-S11, klimaks dusk) -> kripto jatuh tengah malam (S12) -> callback P5
// (S13a/S13b, framing SAMA, keadaan beda) -> CTA + disclaimer (S14-S15).
// Continuous slow push-ins; big reframes are cuts; impact = 7-frame kick on
// "jatuh" (46.7 s, palang ARB); hook ends on a 4-frame white flash f121-124.
// NO text/caption/label anywhere in the video (fakta dibawa prop diegetik +
// papan kayu); caption karaoke + disclaimer dibakar belakangan (finisher).
// Blur OFF TOTAL (perintah L): DOF/cInf TIDAK dipakai — kedalaman lewat
// layering + cahaya. FAKTA: jam BEI Sen-Kam 09:00-12:00/13:30-15:49, Jumat
// 09:00-11:30/14:00-15:49; 1 lot = 100 lembar; ARB 7%. JANGAN "09:00-16:00".
export const FPS = 30;
export const TOTAL = 2025;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- world layout (shared by world.ts + cast.ts) ----------------
// Ground is y = 0 everywhere. Sets toggle by shot (only one visible at a time).
export const TOWER_AT: V3 = [-14, 0, -20];
export const COIN_AT: V3 = [14, 6, -16];     // glowing coin monument (night + dusk + S12 fall)
export const HOOK_COIN_AT: V3 = [2.5, 3.4, 5.2]; // giant coin emerging from Trader's phone (S1 hook only)
export const INVESTOR_HOME: V3 = [-2.5, 0, 6];
export const TRADER_HOME: V3 = [2.5, 0, 6];
export const BARRIER_AT: V3 = [-6, 0, -8];   // ARB barrier (S11): bar FALLS 1.2 -> 0.15 m
export const GATE_AT: V3 = [-8, 0, -4];      // exchange gate Investor closes (S1c)
export const BOARD_SAHAM_AT: V3 = [-4, 2.6, -2]; // "saham" board (S2a)
export const BOARD_KRIPTO_AT: V3 = [4, 2.6, -2]; // "kripto" board (S2b)
export const BOARD_OJK_AT: V3 = [-2.5, 2.6, -2]; // OJK/BEI board (S4)
export const CLOCK_AT: V3 = [0, 3.5, -1];    // exchange clock, moving hands (S5/S6/S8/S13a)
export const SCALE_AT: V3 = [0, 0, 3];       // balance scale (S7 reveal)
export const STACK_AT: V3 = [3.8, 0, 4];     // stack of 100 sheets (S10) — beside the Trader, not behind him
export const BOARD_LOT_AT: V3 = [2.5, 2.6, -2]; // "1 LOT = 100 SAHAM" board (S10) — on-axis behind the Trader
export const PEDESTAL_AT: V3 = [0, 0, 0];
export const GARDEN_TREE: V3 = [-13, 0, -7];
export const FOREST_AT: V3 = [16, 0, 2];
export const CHAT_AT: V3 = [0.5, 2.0, 5.5];
export const FOREGROUND: { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number }[] = [];

/** hook coin: scale 0 -> 1 + rises out of the phone, f0-100 ("tidur" f85-98) */
export const hookCoinK = (f: number) => smooth((f - 0) / 100);
/** coin monument height: 6 m, EXCEPT S12 it FALLS 6 -> 0.5 m f1551-1580 (crypto falls at midnight),
 *  then BOUNCES 0.5 -> 0.9 -> 0.5 f1580-1609 (v3: beat jatuh kedua, Trader meraih ke bawah) */
export const coinY = (f: number) => {
  if (f < 1580) return 6 - 5.5 * smooth((f - 1551) / 29);
  const b = (f - 1580) / 29;
  return 0.5 + 0.4 * Math.sin(Math.PI * Math.min(1, b)) * (1 - b * 0.5);
};
/** coin fall offset (z drift while falling, S12) */
export const coinFallK = (f: number) => smooth((f - 1551) / 29);
/** ARB barrier bar height: 1.2 m, FALLS to 0.15 m on "jatuh" f1401-1425 (S11 climax),
 *  then BOUNCES 0.15 -> 0.35 -> 0.15 f1425-1450 (v3: palang mental sekali sebelum diam) */
export const barrierY = (f: number) => {
  if (f < 1425) return 1.2 - 1.05 * smooth((f - 1401) / 24);
  const b = (f - 1425) / 25;
  return 0.15 + 0.2 * Math.sin(Math.PI * Math.min(1, b)) * (1 - b);
};
/** exchange gate panel: 0 = open, 1 = closed (Investor closes it f60-120, S1) */
export const gateK = (f: number) => smooth((f - 60) / 60);
/** scale beam tilt (rad): tips toward the "aturan" side on the reveal f860-900 */
export const scaleTilt = (f: number) => 0.22 * smooth((f - 860) / 40) * (1 - 0.4 * smooth((f - 900) / 34));
/** clock hands (rad): S5/S6 slow real-time sweep; S8 spins fast (24h); S13a frozen at close */
export const clockHands = (f: number) => {
  if (f >= 934 && f < 1071) return { hour: (f - 934) * 0.12, min: (f - 934) * 0.9 }; // S8: fast spin
  if (f >= 496 && f < 808) return { hour: -1.2 + (f - 496) * 0.004, min: (f - 496) * 0.02 }; // S5/S6: 09:00 -> 12:00
  return { hour: -1.2, min: 0 };
};
/** stack of sheets height (m): grows as Trader counts f1210-1300 */
export const stackK = (f: number) => smooth((f - 1210) / 90);

// ---------------- shots ----------------
export type Light = "day" | "night" | "golden" | "dusk";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 136, light: "night" },     // hook: koin raksasa keluar HP + gerbang ditutup + flash
  { id: 2, a: 136, b: 264, light: "day" },     // "Ini saham, ini kripto" — dua papan
  { id: 3, a: 264, b: 371, light: "day" },     // sertifikat diangkat
  { id: 4, a: 371, b: 496, light: "day" },     // terdaftar, diawasi OJK dan BEI
  { id: 5, a: 496, b: 657, light: "day" },     // jam Sen-Kam
  { id: 6, a: 657, b: 808, light: "day" },     // jam Jumat (lebih pendek)
  { id: 7, a: 808, b: 934, light: "golden" },  // REVEAL: timbangan — "aturan mainnya"
  { id: 8, a: 934, b: 1071, light: "night" },  // kripto 24/7 — jam berputar tanpa henti
  { id: 9, a: 1071, b: 1205, light: "night" }, // tanpa bursa pusat — menggeleng ke HP
  { id: 10, a: 1205, b: 1327, light: "golden" },// 1 lot = 100 lembar — menghitung
  { id: 11, a: 1327, b: 1497, light: "dusk" }, // KLIMAKS: palang ARB jatuh
  { id: 12, a: 1497, b: 1609, light: "night" },// kripto jatuh tengah malam — HP gelap
  { id: 13, a: 1609, b: 1803, light: "day" },  // P5 callback: a siang menunggu / b malam menatap HP
  { id: 14, a: 1803, b: 1925, light: "golden" },// kenali aturannya — mengangguk + menulis
  { id: 15, a: 1925, b: TOTAL, light: "golden" },// CTA + crane-out pagi cerah
];
/** light actually in force at frame f (S13 splits: day f<1706, night f>=1706) */
export const lightAt = (f: number): Light => {
  if (f >= 1706 && f < 1803) return "night";
  return shotAt(f).light;
};
/** white 4-frame flash at the end of the hook (4.03 s, f121) — after "tidur" */
export const FLASH_AT = 121;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** hard cuts only (no crossfades): one layer per frame */
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (camera stays put): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
/** a roll-only move on top of an existing framing */
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// shot 1 (hook, night): ECU phone+face -> CUT CU face + rising coin -> CUT wide gate closing
const S1a = (f: number) => dolly([3.2, 1.9, 9.0], [2.5, 1.3, 6.0], pushK(f, 0, 0.003), { fov: 28 });
const S1b = (f: number) => dolly([2.5, 1.8, 10.5], [2.5, 1.9, 5.6], pushK(f, 45, 0.002), { fov: 32, roll: 0.03 });
const S1c = (f: number) => dolly([-2.5, 2.4, 11], [-5, 1.6, -3], pushK(f, 100, 0.0018), { fov: 44 }); // wide: Investor closes the gate (flash f121-124 inside)
// shot 2: two boards — Investor points at the saham board -> Trader points at the kripto board
const S2a = (f: number) => dolly([-2.5, 2.2, 11], [-3.0, 1.8, 2], pushK(f, 136, 0.002), { fov: 40 });
const S2b = (f: number) => dolly([2.5, 2.2, 11], [3.0, 1.8, 2], pushK(f, 200, 0.002), { fov: 40 });
// shot 3: investor + certificate MS -> CU certificate raised
const S3a = (f: number) => dolly([-2.5, 2.2, 11], [-2.5, 1.5, 6], pushK(f, 264, 0.002), { fov: 36 });
const S3b = (f: number) => dolly([-2.5, 1.9, 11], [-2.5, 1.4, 6], pushK(f, 315, 0.0015), { fov: 36 }); // v1.2: MS, bukan CU — sertifikat dipegang RENDAH di tangan kiri (rig toon.ts:625), harus masuk frame
// shot 4: investor turns to the OJK/BEI board
const S4a = (f: number) => dolly([-2.5, 2.2, 11], [-2.5, 1.5, 6], pushK(f, 371, 0.002), { fov: 36 });
const S4b = (f: number) => dolly([-2.5, 2.2, 10], [-2.5, 1.8, 2], pushK(f, 430, 0.002), { fov: 36 });
// shot 5: investor + exchange clock MS -> CU clock (hands 09:00 -> 12:00)
const S5a = (f: number) => dolly([-0.5, 2.6, 14], [-2, 2.0, 3], pushK(f, 496, 0.002), { fov: 42 });
const S5b = (f: number) => dolly([0, 3.4, 7], [0, 3.5, -1], pushK(f, 580, 0.002), { fov: 32 });
// shot 6: trader + clock (Friday, shorter session) -> CU trader shaking head
const S6a = (f: number) => dolly([0.5, 2.6, 14], [2, 2.0, 3], pushK(f, 657, 0.002), { fov: 42 });
const S6b = (f: number) => dolly([2.5, 1.9, 9.5], [2.5, 1.5, 6], pushK(f, 730, 0.002), { fov: 30 });
// shot 7 (golden REVEAL): investor + scale MS -> CU scale tipping
const S7a = (f: number) => dolly([0, 2.6, 20], [0, 1.5, 4], pushK(f, 808, 0.002), { fov: 46 });
const S7b = (f: number) => dolly([0, 2.0, 13], [-0.2, 1.3, 3.5], pushK(f, 880, 0.002), { fov: 42 }); // v1.4: look -0.5->-0.2 — jendela geser kanan 0,3 m: piringan kanan (x 0,68..1,52) masuk, Investor (-1,5..-0,9) tetap di dalam
// shot 8 (night 24/7): trader + spinning clock MS -> CU spinning hands
const S8a = (f: number) => dolly([2.5, 2.4, 11], [1.5, 2.2, 1], pushK(f, 934, 0.002), { fov: 40 });
const S8b = (f: number) => dolly([0, 3.4, 7], [0, 3.5, -1], pushK(f, 1010, 0.002), { fov: 32 });
// shot 9 (night): trader shakes head at the phone MS -> CU face
const S9a = (f: number) => dolly([2.5, 2.2, 12], [2.5, 1.5, 6], pushK(f, 1071, 0.002), { fov: 38 });
const S9b = (f: number) => dolly([2.5, 1.9, 9.5], [2.5, 1.7, 6], pushK(f, 1140, 0.002), { fov: 30 });
// shot 10 (golden): trader counting sheets MS -> CU hands + stack
const S10a = (f: number) => dolly([2.5, 2.2, 12], [2.5, 1.2, 4.5], pushK(f, 1205, 0.002), { fov: 38 });
const S10b = (f: number) => dolly([2.5, 2.0, 11], [2.5, 1.6, 6], pushK(f, 1270, 0.0015), { fov: 36 }); // v1.2: mundur 1 m + fov 36 — papan LOT utuh di frame
// shot 11 (dusk CLIMAX): wide barrier + both characters -> CU falling bar
const S11a = (f: number) => dolly([-6, 3.5, 12], [-6, 1.5, -5], pushK(f, 1327, 0.0018), { fov: 48 });
const S11b = (f: number) => dolly([-6, 3.0, 10], [-6, 1.0, -5], pushK(f, 1425, 0.0005), { fov: 48 }); // v3.1: pushK 0.002->0.0005 + fov 44->48 — STILL-01 f1470 GAGAL: push-in menang atas step-back z -0,8, Trader ~40% + Investor ~35% terpotong setengah di tepi (lebar setengah frame fov44 2,66 m vs x -8,6/-3,4); fov 48 = S11a, margin ~0,6 m, push tetap ada (0,33 m)
// shot 12 (night): trader bends for the fallen phone, coin monument drops -> CU dark phone
const S12a = (f: number) => dolly([7, 2.5, 4], [11, 2.5, -6], pushK(f, 1497, 0.0018), { fov: 44 });
const S12b = (f: number) => dolly([10, 1.9, -0.5], [10, 1.1, -4], pushK(f, 1560, 0.002), { fov: 30 });
// shot 13 (P5 callback): SAME camera both halves — a day (Investor waits at the clock) / b night (Trader stares at the phone)
const S13a = (f: number) => dolly([0, 2.2, 12], [0, 1.6, 6], pushK(f, 1609, 0.002), { fov: 38 });
const S13b = (f: number) => dolly([0, 2.2, 12], [0, 1.6, 6], pushK(f, 1706, 0.002), { fov: 38 });
// shot 14: two-shot writing the plan -> CU nodding + writing
const S14a = (f: number) => dolly([0, 2.6, 20], [0, 1.6, 6], pushK(f, 1803, 0.002), { fov: 46 });
const S14b = (f: number) => dolly([2.5, 2.0, 10], [2.5, 1.5, 6], pushK(f, 1870, 0.002), { fov: 32 });
// shot 15: two-shot waving -> crane-out morning
const S15a = (f: number) => dolly([0, 3.0, 18], [0, 1.8, 6], pushK(f, 1925, 0.002), { fov: 44 });
const S15b = (f: number) => dolly([0, 8, 34], [0, 3, 0], pushK(f, 1970, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 45, cut: true, s: S1b }, // CUT to the face CU + rising coin
    { f: 100, cut: true, s: S1c }, // CUT wide: Investor closes the exchange gate (flash f121-124 inside this setup)
  ],
  2: [
    { f: 136, s: S2a }, // Investor points at the saham board
    { f: 200, cut: true, s: S2b }, // CUT: Trader points at the kripto board
  ],
  3: [
    { f: 264, s: S3a },
    { f: 315, cut: true, s: S3b }, // cut to the raised certificate CU
  ],
  4: [
    { f: 371, s: S4a },
    { f: 430, cut: true, s: S4b }, // cut to the OJK/BEI board
  ],
  5: [
    { f: 496, s: S5a },
    { f: 580, cut: true, s: S5b }, // cut to the clock CU
  ],
  6: [
    { f: 657, s: S6a },
    { f: 730, cut: true, s: S6b }, // cut to the head-shake CU
  ],
  7: [
    { f: 808, s: S7a },
    { f: 880, cut: true, s: S7b }, // cut to the tipping scale CU (reveal)
  ],
  8: [
    { f: 934, s: S8a },
    { f: 1010, cut: true, s: S8b }, // cut to the spinning-hands CU
  ],
  9: [
    { f: 1071, s: S9a },
    { f: 1140, cut: true, s: S9b }, // cut to the shake CU
  ],
  10: [
    { f: 1205, s: S10a },
    { f: 1270, cut: true, s: S10b }, // cut to the counting-hands CU
  ],
  11: [
    { f: 1327, s: S11a }, // dusk wide: barrier + both characters
    { f: 1425, cut: true, s: S11b }, // cut to the fallen bar CU (after the fall f1401-1425)
  ],
  12: [
    { f: 1497, s: S12a },
    { f: 1560, cut: true, s: S12b }, // cut to the dark-phone CU
  ],
  13: [
    { f: 1609, s: S13a }, // P5a day: Investor waits at the clock
    { f: 1706, cut: true, s: S13b }, // P5b night: SAME camera, Trader stares at the phone
  ],
  14: [
    { f: 1803, s: S14a },
    { f: 1870, cut: true, s: S14b },
  ],
  15: [
    { f: 1925, s: S15a },
    { f: 1970, dur: 55, s: S15b }, // crane-out to the end
  ],
};

// impact kick (7-frame, sign flips every frame, decays to 0): "jatuh" (46.7 s,
// L11 — the ARB bar drops). Time EXACT from words-saham2.json (WordBoundary):
// jatuh 46.700 s.
const KICKS: [number, number][] = [[46.7, 1.0]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a; // metres at the look distance for 3 px x a
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts prop().
 *  Saham2 keeps NO foreground entry (same finding as FOMO v1.3: in 9:16 a ground
 *  object 2-3 m ahead must sit within ~0.4 m of the axis, i.e. dead-centre over
 *  the character). Foreground comes from the scale / stack / barrier props instead. */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
// FOREGROUND const lives in the world-layout section above (single declaration).
