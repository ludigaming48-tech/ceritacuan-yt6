// Timeline of the EMAS vs PROPERTI short (CeritaCuan #15, YT 6 style): 12 shots
// timed to the VO lines (VO NYATA Worker A: 71,100 dtk, 148 kata WordBoundary
// ASLI; TOTAL 2133 frame = 71,100 dtk. Line starts x30 round-half-up:
// L1 f0, L2 f136, L3 f270, L4 f393, L5 f536, L6 f696, L7 f855, L8 f1032,
// L9 f1205, L10 f1330, L11 f1472, L12 f1637, L13 f1780, L14 f1901, L15 f2033.
// Shot boundaries dari line starts: S1 0–136, S2 136–270, S3 270–393,
// S4 393–536, S5 536–696, S6 696–855, S7 855–1032, S8 1032–1205, S9 1205–1472,
// S10 1472–1780, S11 1780–2033, S12 2033–2133 (L15 + disclaimer).
// Narator tunggal: hook emas di saku vs KPR -> rumah impian -> 0,5 gram ->
// cair hari itu juga -> emas diam di brankas -> KPR/cicilan -> jual lama ->
// bisa disewakan -> harga bisa turun -> REVEAL timbangan gampang vs berat
// (S10) -> tanya dirimu -> bukan kata orang -> CTA + disclaimer.
// Continuous slow push-ins (rate 0,001–0,0012 — PELAJARAN #14: S4a #14 LEMAH,
// Investor ~50% terpotong di akhir push-in 0,0015; di #15 pushK dijaga agar
// karakter TIDAK keluar frame sebelum beat selesai, D2/D3); big reframes are
// cuts; impacts are 7-frame kicks (kick times TBD from words JSON — KICKS
// di bawah = perkiraan dari detik naskah, BUKAN WordBoundary).
// Blur OFF TOTAL (perintah L, kanonik §1.7): DOF cInf = 0 di semua shot;
// EmasProperti.tsx juga mematikan lens pass. Fakta dibawa papan diegetik
// BERTULIS (kanonik R4: SAKU vs KPR / RUMAH vs EMAS / 0,5 GRAM / CAIR HARI
// ITU JUGA / EMAS DIAM SAJA / CICILAN PULUHAN TAHUN / JUALNYA LAMA / BISA
// DISEWAKAN / HARGA BISA TURUN / GAMPANG vs BERAT / TANYA DIRIMU / KOMEN DI
// BAWAH!) + caption karaoke; 0 badge. TIDAK ADA angka harga apa pun di layar
// (naskah tidak menyebut harga; fakta 0,5 gram saja).
export const FPS = 30;
export const TOTAL = 2133;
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
export const COIN_AT: V3 = [14, 6, -16];     // unused in #15 (kept for world compat)
export const INVESTOR_HOME: V3 = [-2.5, 0, 6];
export const TRADER_HOME: V3 = [2.5, 0, 6];
export const PEDESTAL_AT: V3 = [0, 0, 0];
export const GARDEN_TREE: V3 = [-13, 0, -7];
export const FOREST_AT: V3 = [16, 0, 2];
export const CHAT_AT: V3 = [0.5, 2.0, 5.5];  // unused in #15 (kept for world compat)
export const TABLE_AT: V3 = [0, 0, 3.2];     // meja kasir toko emas (S4) + dokumen KPR (S6)
export const SAFE_AT: V3 = [-3.2, 0, 2.0];   // brankas (S5)
export const SCALE_AT: V3 = [0, 0, 2.0];     // timbangan raksasa (S10)
export const CAL_AT: V3 = [0, 2.3, 3.0];     // kalender (S6c/S7b)
export const CHART_AT: V3 = [0, 2.3, 2.0];   // grafik harga properti (S9)
export const FLAG_AT: V3 = [2.6, 0, 0];      // unused in #15 (kept for world compat)
export const SHIELD_AT: V3 = [-3.0, 0, 0];   // unused in #15 (kept for world compat)
export const DOOR_AT: V3 = [-0.5, 0, 2.5];   // unused in #15 (kept for world compat)
export const BOARD_AT: V3 = [-4.0, 1.6, 3.0]; // unused (kept for world compat)
// --- BARU #15 ---
export const GOLD_AT: V3 = [2.35, 1.25, 5.9];   // batangan emas kecil di tangan Trader (S1)
export const POCKET_AT: V3 = [2.5, 1.0, 5.8]; // saku Trader — emas masuk ke sini (S1)
export const HOUSE_AT: V3 = [0, 0, -4];       // rumah (dipindah/skala per shot di update)
export const SHOP_CASH_AT: V3 = [1.8, 1.25, 5.4]; // uang tunai di tangan Trader (S4b)
export const CLOCK_AT: V3 = [2.5, 2.6, 1.5];  // jam dinding brankas (S5)
export const DOCS_AT: V3 = [0, 1.05, 3.2];    // tumpukan dokumen KPR di meja (S6)
export const SELLER_AT: V3 = [0, 0, 2.0];     // penjual toko emas di balik kasir (S4)
export const MIRROR_AT: V3 = [1.5, 1.8, 3.0]; // cermin (S11) — sejajar Trader x1.5
export const QUEUE_Z = 4.5;                   // garis kerumunan (S11)

/** emas S1 masuk saku: 0 di tangan -> 1 di saku, f10-40 */
export const goldPocketAt = (f: number) => smooth((f - 10) / 30);
/** kilau emas S3: denyut kilau saat Investor mengangkat batangan, f230-300 */
export const goldGlintAt = (f: number) => (f < 290 ? 0 : f < 360 ? 0.5 + 0.5 * Math.sin((f - 290) * 0.35) : 0);
/** emas di kasir S4: 1 di meja -> 0 diserahkan, f390-410 */
export const goldShopAt = (f: number) => 1 - smooth((f - 423) / 20);
/** uang tunai S4: 0 -> 1 diterima Trader, f410-430 */
export const cashShopAt = (f: number) => smooth((f - 443) / 20);
/** pintu brankas S5 terbuka: 0 tertutup -> 1 terbuka f490-520 */
export const safeOpenAt = (f: number) => smooth((f - 546) / 30);
/** jarum jam S5 berputar cepat: sudut menit (rad), f480-630 */
export const clockHandsAt = (f: number) => (f < 536 ? 0 : (f - 536) * 0.12);
/** uang cicilan S6: 0 di tangan Trader -> 1 di atas dokumen, f710-750 */
export const docPayAt = (f: number) => smooth((f - 766) / 30);
/** halaman kalender berbalik: 0 -> 1 (S6c f760-800, S7b f890-930) */
export const calFlipAt = (f: number) => Math.max(smooth((f - 806) / 40), smooth((f - 954) / 40));
/** grafik harga S9: batang k tinggi 1 (datar) -> turun untuk k>=5, f1170-1230 */
export const chartBarAt = (k: number, f: number) => {
  if (k < 5) return 1;
  const drop = [0.85, 0.6, 0.45][k - 5];
  return 1 - (1 - drop) * smooth((f - (1268 + (k - 5) * 15)) / 25);
};
/** timbangan S10 miring ke sisi rumah (kanan, berat): 0 -> -0,14 rad, f1240-1300 */
export const scaleSwayAt = (f: number) => -0.14 * smooth((f - 1482) / 60);
/** kerumunan S11 berteriak: amplitudo lambaian, f1450-1560 */
export const crowdShoutAt = (f: number) => (f < 1901 ? 0 : 1);
/** legacy anim hooks (unused in #15, kept for world compat) */
export const towerLeanAt = (f: number) => 0;
export const buttonPressAt = (f: number) => 0;
export const bookOpenAt = (f: number) => 0;
export const writeAt = (f: number) => 0;
export const ropeDropAt = (f: number) => 0;
export const planeFlyAt = (f: number) => 0;
export const priceStepAt = (f: number) => 0;
export const rupiahShrinkAt = (f: number) => 1;
export const kursStepAt = (f: number) => 0;
export const marketStepAt = (k: number, f: number) => 0;
export const doorCloseAt = (k: number, f: number) => 0;
export const walletOpenAt = (f: number) => 0;
export const shieldRiseAt = (f: number) => 0;
export const shield2RiseAt = (f: number) => 0;
export const sackGrowAt = (f: number) => 1;

// ---------------- shots ----------------
// Boundaries from voice-emasproperti timing (line starts x30, round-half-up):
// L1 f0, L2 f136, L3 f270, L4 f393, L5 f536, L6 f696, L7 f855, L8 f1032,
// L9 f1205, L10 f1330, L11 f1472, L12 f1637, L13 f1780, L14 f1901, L15 f2033.
export type Light = "day" | "night" | "golden" | "dusk";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 136, light: "day" },       // L1: hook — emas masuk saku, tunjuk rumah
  { id: 2, a: 136, b: 270, light: "day" },     // L2: tatap rumah impian, menoleh ke emas
  { id: 3, a: 270, b: 393, light: "day" },     // L3: batangan 0,5 gram di telapak tangan
  { id: 4, a: 393, b: 536, light: "day" },     // L4: serahkan emas, terima uang tunai
  { id: 5, a: 536, b: 696, light: "day" },     // L5: emas diam di brankas, jam berputar
  { id: 6, a: 696, b: 855, light: "day" },     // L6-L7: rumah + dokumen KPR, bayar cicilan
  { id: 7, a: 855, b: 1032, light: "day" },    // L8: menunggu + papan DIJUAL, kalender berputar
  { id: 8, a: 1032, b: 1205, light: "day" },   // L9: terima uang sewa dari penyewa
  { id: 9, a: 1205, b: 1472, light: "day" },   // L10: grafik datar lalu turun
  { id: 10, a: 1472, b: 1780, light: "golden" },// L11-L12: REVEAL timbangan + menggeleng
  { id: 11, a: 1780, b: 2033, light: "golden" },// L13-L14: cermin + tutup telinga
  { id: 12, a: 2033, b: TOTAL, light: "golden" }, // L15+penutup: hero + CTA + disclaimer
];
/** no white flash in #15 v1 (seperti #13/#14: reveal = timbangan, bukan flash) */
export const FLASH_AT = -1;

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

// shot 1 (hook, day): Trader + rumah besar wide -> CUT CU saku (emas masuk)
const S1a = (f: number) => dolly([0.5, 2.4, 17], [0.5, 1.6, 4], pushK(f, 0, 0.001), { fov: 56 });
const S1b = (f: number) => dolly([2.0, 1.9, 10.5], [2.2, 1.5, 5], pushK(f, 68, 0.0012), { fov: 34 });
// shot 2: Trader + rumah impian medium -> CUT CU emas di tangan (menoleh)
const S2a = (f: number) => dolly([0, 2.3, 15], [-0.5, 1.6, 4.5], pushK(f, 136, 0.001), { fov: 56 });
const S2b = (f: number) => dolly([0.5, 2.0, 12], [0.5, 1.5, 5], pushK(f, 203, 0.001), { fov: 40 });
// shot 3: macro batangan di telapak Investor -> CUT CU angkat ke kamera
const S3a = (f: number) => dolly([0, 2.2, 12], [0, 1.6, 5], pushK(f, 270, 0.001), { fov: 40 });
const S3b = (f: number) => dolly([0.5, 2.0, 11], [0, 1.7, 5], pushK(f, 332, 0.001), { fov: 36 });
// shot 4: kasir toko emas medium -> CUT CU uang tunai di tangan Trader
const S4a = (f: number) => dolly([0, 2.4, 16], [0, 1.7, 3.5], pushK(f, 393, 0.001), { fov: 52 });
const S4b = (f: number) => dolly([1.8, 2.0, 11], [1.8, 1.4, 5], pushK(f, 465, 0.001), { fov: 38 });
// shot 5: brankas terbuka wide -> CUT CU jam berputar
const S5a = (f: number) => dolly([0, 2.6, 18], [0, 1.8, 3], pushK(f, 536, 0.001), { fov: 56 });
const S5b = (f: number) => dolly([0, 2.6, 12], [1.5, 2.6, 2.0], pushK(f, 616, 0.001), { fov: 40 });
// shot 6: rumah + dokumen KPR wide -> CUT CU bayar cicilan -> CUT CU kalender
const S6a = (f: number) => dolly([0, 2.6, 18], [0, 1.8, 3], pushK(f, 696, 0.001), { fov: 58 });
const S6b = (f: number) => dolly([1.8, 2.0, 11.5], [1.8, 1.4, 5], pushK(f, 756, 0.001), { fov: 38 });
const S6c = (f: number) => dolly([0, 2.2, 12], [0, 2.2, 3], pushK(f, 806, 0.001), { fov: 40 });
// shot 7: Trader menunggu + papan DIJUAL medium -> CUT CU kalender + ketuk papan
const S7a = (f: number) => dolly([0, 2.4, 16], [0, 1.7, 3.5], pushK(f, 855, 0.001), { fov: 52 });
const S7b = (f: number) => dolly([1.5, 2.0, 11.5], [1.5, 1.9, 3.5], pushK(f, 944, 0.001), { fov: 40 });
// shot 8: serah-terima uang sewa medium -> CUT CU uang di tangan Investor
const S8a = (f: number) => dolly([0, 2.4, 15], [0, 1.6, 4.5], pushK(f, 1032, 0.001), { fov: 52 });
const S8b = (f: number) => dolly([1.8, 2.0, 11], [1.8, 1.4, 5], pushK(f, 1119, 0.001), { fov: 38 });
// shot 9: Investor + grafik medium -> CUT CU grafik datar lalu turun
const S9a = (f: number) => dolly([0, 2.4, 15], [0, 1.8, 3], pushK(f, 1205, 0.001), { fov: 52 });
const S9b = (f: number) => dolly([0, 2.2, 12], [0, 2.0, 2.5], pushK(f, 1268, 0.001), { fov: 40 });
// shot 10 (REVEAL — timbangan): wide timbangan -> CU sisi berat + Investor menggeleng
const S10a = (f: number) => dolly([0, 2.6, 18], [0, 1.8, 2.5], pushK(f, 1472, 0.001), { fov: 56 });
const S10b = (f: number) => dolly([-1.8, 2.0, 12], [-1.8, 1.7, 4], pushK(f, 1606, 0.001), { fov: 40 });
// shot 11: Trader di depan cermin medium -> CU wajah di cermin -> CU tutup telinga
const S11a = (f: number) => dolly([0, 2.4, 15], [0, 1.6, 4.5], pushK(f, 1780, 0.001), { fov: 52 });
const S11b = (f: number) => dolly([1.5, 2.0, 11], [1.5, 1.6, 5], pushK(f, 1901, 0.001), { fov: 38 });
const S11c = (f: number) => dolly([1.5, 2.0, 10.5], [1.5, 1.6, 5], pushK(f, 1967, 0.001), { fov: 34 });
// shot 12: hero two-shot + CTA board -> crane-out wide
const S12a = (f: number) => dolly([0, 3.0, 17], [0, 2.0, 6], pushK(f, 2033, 0.001), { fov: 44 });
const S12b = (f: number) => dolly([0, 7, 30], [0, 2.5, 0], pushK(f, 2083, 0.001), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 68, cut: true, s: S1b },
  ],
  2: [
    { f: 136, s: S2a },
    { f: 203, cut: true, s: S2b },
  ],
  3: [
    { f: 270, s: S3a },
    { f: 332, cut: true, s: S3b },
  ],
  4: [
    { f: 393, s: S4a },
    { f: 465, cut: true, s: S4b },
  ],
  5: [
    { f: 536, s: S5a },
    { f: 616, cut: true, s: S5b },
  ],
  6: [
    { f: 696, s: S6a },
    { f: 756, cut: true, s: S6b },
    { f: 806, cut: true, s: S6c },
  ],
  7: [
    { f: 855, s: S7a },
    { f: 944, cut: true, s: S7b },
  ],
  8: [
    { f: 1032, s: S8a },
    { f: 1119, cut: true, s: S8b },
  ],
  9: [
    { f: 1205, s: S9a },
    { f: 1268, cut: true, s: S9b },
  ],
  10: [
    { f: 1472, s: S10a },
    { f: 1606, cut: true, s: S10b },
  ],
  11: [
    { f: 1780, s: S11a },
    { f: 1901, cut: true, s: S11b },
    { f: 1967, cut: true, s: S11c },
  ],
  12: [
    { f: 2033, s: S12a },
    { f: 2083, dur: 50, s: S12b },
  ],
};

// impact kicks (7-frame, sign flips every frame, decays to 0): "setengah"
// (11,360 dtk, S3), "gampang" (49,425 dtk, S10 reveal) dan "menguntungkan"
// (55,851 dtk, S10).
const KICKS: [number, number][] = [[11.360, 1.0], [49.425, 1.0], [55.851, 1.0]];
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
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: Blur OFF TOTAL (perintah L, kanonik §1.7) ----------------
/** cInf = 0 everywhere: no depth-of-field blur. Depth comes from layering +
 *  light, never blur. EmasProperti.tsx also disables the lens pass by default. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0, focus: () => [0.5, 1.6, 4] },
  { f: 68, cInf: 0, focus: () => [2.2, 1.5, 5] },
  { f: 136, cInf: 0, focus: () => [-0.5, 1.6, 4.5] },
  { f: 203, cInf: 0, focus: () => [0.5, 1.5, 5] },
  { f: 270, cInf: 0, focus: () => [0, 1.6, 5] },
  { f: 332, cInf: 0, focus: () => [0, 1.7, 5] },
  { f: 393, cInf: 0, focus: () => [0, 1.7, 3.5] },
  { f: 465, cInf: 0, focus: () => [1.8, 1.4, 5] },
  { f: 536, cInf: 0, focus: () => [0, 1.8, 3] },
  { f: 616, cInf: 0, focus: () => [1.5, 2.6, 2.0] },
  { f: 696, cInf: 0, focus: () => [0, 1.8, 3] },
  { f: 756, cInf: 0, focus: () => [1.8, 1.4, 5] },
  { f: 806, cInf: 0, focus: () => [0, 2.2, 3] },
  { f: 855, cInf: 0, focus: () => [0, 1.7, 3.5] },
  { f: 944, cInf: 0, focus: () => [1.5, 1.9, 3.5] },
  { f: 1032, cInf: 0, focus: () => [0, 1.6, 4.5] },
  { f: 1119, cInf: 0, focus: () => [1.8, 1.4, 5] },
  { f: 1205, cInf: 0, focus: () => [0, 1.8, 3] },
  { f: 1268, cInf: 0, focus: () => [0, 2.0, 2.5] },
  { f: 1472, cInf: 0, focus: () => [0, 1.8, 2.5] },
  { f: 1606, cInf: 0, focus: () => [-1.8, 1.7, 4] },
  { f: 1780, cInf: 0, focus: () => [0, 1.6, 4.5] },
  { f: 1901, cInf: 0, focus: () => [1.5, 1.6, 5] },
  { f: 1967, cInf: 0, focus: () => [1.5, 1.6, 5] },
  { f: 2033, cInf: 0, focus: () => [0, 2.0, 6] },
  { f: 2083, dur: 50, cInf: 0, focus: () => [0, 2.5, 0] },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** what the lens focuses on (DOF): the DOF table's focus point, else the camera look point */
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects: none in #15 v1 (same rationale as FOMO/#11/#12/#13/#14 — foreground
 *  geometry cannot work for these cameras in 9:16 without covering legs). */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
