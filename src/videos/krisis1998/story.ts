// Timeline of the KRISIS 1998 short (CeritaCuan #14, YT 6 style): 12 shots timed
// to the VO lines (voice-krisis1998.wav — speech 66,98 dtk, 149 kata WordBoundary
// ASLI; line starts from timing-krisis1998.json + assemble gaps GAP_FRONT 0.40 /
// GAP_BACK 0.20 / TAIL 0.80 => TOTAL 72,000 dtk = 2160 frame; line starts x30,
// round-half-up: L1 f0, L2 f161, L3 f266, L4 f420, L5 f538, L6 f622, L7 f826,
// L8 f1005, L9 f1135, L10 f1267, L11 f1389, L12 f1570, L13 f1686, L14 f1867,
// L15 f2060. Dihitung dari durasi baris TERUKUR + rumus assemble yang tetap.
// 72,0 dtk DITERIMA koordinator sebagai deviasi terdokumentasi dari format 60-70
// dtk (pace 133,5 kata/mnt sesuai acuan; jeda panjang cocok nada muram 1998).
// Narator tunggal ala YT 6: hook harga mi naik -> rupiah jatuh 2.400->16.000 ->
// float Agustus 1997 -> inflasi 77% -> bank ditutup -> PHK -> REVEAL jaminan
// 100% (S8, L11 ~46%) -> lahir LPS -> 2 pelajaran -> CTA + disclaimer.
// Continuous slow push-ins; big reframes are cuts; impacts are 7-frame kicks
// (kick times TBD from words JSON — KICKS = [] until then).
// Blur OFF TOTAL (perintah L, kanonik §1.7): DOF cInf = 0 di semua shot;
// Krisis1998.tsx juga mematikan lens pass. Fakta dibawa papan diegetik
// BERTULIS (kanonik R4: HARGA NAIK! / Rp2.400 = $1 / Rp16.000 / 100% DIJAMIN /
// DANA DARURAT / MASA DEPAN / KOMEN DI BAWAH!) + caption karaoke; 0 badge.
// Mitigasi MEDIUM: faktual non-politis, tanpa nama tokoh politik, nada menenangkan.
// ADENDUM CEK NASKAH: baris 2 "rupiahnya yang jatuh" → S2 aksi nyata MENUNJUK
// lembar rupiah yang MENYUSUT (scale 1→0,35). Baris 5 "susut hampir tujuh kali"
// → S3 papan kurs 3 step 2.400→8.000→16.000 (8.000 = step ilustrasi perjalanan,
// BUKAN klaim kurs tanggal tertentu — tanpa label tanggal di papan). Baris 6
// "modal asing kabur" → S4 pesawat low-poly TERBANG MENJAUH (translasi + naik).
// Baris 9 "daya beli lenyap" → S7 kerumunan lesu + dompet KOSONG dibuka.
// "Kepanikan berhenti" (baris 11) = kompresi naratif (fact-check caveat 2) —
// naskah dipertahankan apa adanya.
export const FPS = 30;
export const TOTAL = 2160;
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
export const COIN_AT: V3 = [14, 6, -16];     // unused in #14 (kept for world compat)
export const INVESTOR_HOME: V3 = [-2.5, 0, 6];
export const TRADER_HOME: V3 = [2.5, 0, 6];
export const PEDESTAL_AT: V3 = [0, 0, 0];
export const GARDEN_TREE: V3 = [-13, 0, -7];
export const FOREST_AT: V3 = [16, 0, 2];
export const CHAT_AT: V3 = [0.5, 2.0, 5.5];  // unused in #14 (kept for world compat)
export const TABLE_AT: V3 = [0, 0, 3.2];     // meja (S1 bungkus mi, S7 dompet)
export const SAFE_AT: V3 = [-3.2, 0, 2.0];   // unused in #14 (kept for world compat)
export const SCALE_AT: V3 = [0, 0, 2.0];     // unused in #14 (kept for world compat)
export const CAL_AT: V3 = [0, 2.3, 3.0];     // kalender (S11)
export const CHART_AT: V3 = [0, 2.3, 2.0];   // unused in #14 (kept for world compat)
export const FLAG_AT: V3 = [2.6, 0, 0];      // unused in #14 (kept for world compat)
export const SHIELD_AT: V3 = [-3.0, 0, 0];   // unused in #14 (kept for world compat)
export const DOOR_AT: V3 = [-0.5, 0, 2.5];   // unused in #14 (kept for world compat)
export const BOARD_AT: V3 = [-4.0, 1.6, 3.0]; // unused (kept for world compat)
// --- BARU #14 ---
export const NOODLE_AT: V3 = [1.2, 1.4, 3.4]; // bungkus mi di meja (S1)
export const PRICE_AT: V3 = [2.6, 2.0, 3.0];   // label harga 3-step (S1)
export const RUPIAH_AT: V3 = [-1.3, 1.55, 5.2]; // lembar rupiah di depan Investor (S2) — v1.1: geser kanan agar tidak tertutup kepala Investor
export const RATE_BOARD_AT: V3 = [-3.2, 1.9, 3.0]; // papan "Rp2.400 = $1" (S2) — v1.1: geser kanan agar tidak terpotong kiri S2a
export const KURS_AT: V3 = [0, 2.2, 2.0];     // papan kurs 3-step (S3)
export const PLANE_AT: V3 = [3, 3.5, -3];     // pesawat modal asing, posisi awal (S4) — v1.3: mundur (v1.2 scale 1.8 terpotong kanan)
export const ROPE_AT: V3 = [-2.0, 1.5, 5.5];  // tali tambang rupiah (S4)
export const MARKET_AT: V3 = [0, 0, 2.5];     // deretan kios pasar (S5)
export const BANKROW_AT: V3 = [0, 0, 1.5];    // deretan 4 pintu bank (S6)
export const WALLET_AT: V3 = [1.3, 1.25, 5.6]; // dompet kosong (S7) — v1.5: y +0.1 (di atas garis bangku latar)
export const SHIELD_RISE_AT: V3 = [-1.5, 2.2, 4.0]; // perisai "100% DIJAMIN" (S8)
export const SHIELD2_AT: V3 = [1.5, 2.2, 4.5]; // tameng "DANA DARURAT" (S9)
export const SACK_AT: V3 = [2.6, 1.0, 4.5];   // karung $ (S10) — v1.2: geser kanan agar Trader (x 1.2) terlihat
export const QUEUE_Z = 4.5;                   // garis kerumunan (S7/S8)

/** label harga mi S1: 0 "Rp500" -> 1 "Rp1.000" -> 2 "Rp2.000" (toggle f15/45/70) */
export const priceStepAt = (f: number) => (f < 60 ? 0 : f < 110 ? 1 : 2);
/** lembar rupiah S2 menyusut: scale 1 -> 0,35 selama f100-200 */
export const rupiahShrinkAt = (f: number) => 1 - 0.65 * smooth((f - 180) / 220);
/** papan kurs S3: 0 "Rp2.400" f210-260 -> 1 "Rp8.000" f260-300 -> 2 "Rp16.000" f300-330 */
export const kursStepAt = (f: number) => (f < 450 ? 0 : f < 477 ? 1 : 2);
/** pesawat S4 terbang menjauh: 0 di landasan -> 1 jauh+tinggi, f380-470 */
export const planeFlyAt = (f: number) => smooth((f - 600) / 120);
/** tali S4 dilepas: 0 dipegang -> 1 jatuh (rotasi), f340-370 */
export const ropeDropAt = (f: number) => smooth((f - 560) / 30);
/** papan harga pasar S5 naik per kios: kios k naik pada f480+k*45 .. +30 */
export const marketStepAt = (k: number, f: number) => smooth((f - (840 + k * 50)) / 30);
/** pintu bank S6 menutup staggered: pintu k menutup f640+k*40 .. +30 */
export const doorCloseAt = (k: number, f: number) => smooth((f - (1010 + k * 28)) / 20);
/** dompet S7 terbuka: 0 tertutup -> 1 terbuka f800-830 */
export const walletOpenAt = (f: number) => smooth((f - 1150) / 30);
/** perisai S8 naik ke frame: 0 bawah -> 1 posisi hero f940-990 */
export const shieldRiseAt = (f: number) => smooth((f - 1280) / 50);
/** tameng S9 naik ke frame: 0 bawah -> 1 posisi hero f1090-1120 */
export const shield2RiseAt = (f: number) => smooth((f - 1580) / 30);
/** karung $ S10 membesar: scale 1 -> 1,8 selama f1250-1350 */
export const sackGrowAt = (f: number) => 1 + 0.45 * smooth((f - 1700) / 100); // v1.2: 0.8 -> 0.45 (v1.0 karung menelan frame S10b)
/** safe door / scale / tower — unused in #14 (kept for world compat) */
export const safeOpenAt = (f: number) => 0;
export const scaleSwayAt = (f: number) => 0;
export const towerLeanAt = (f: number) => 0;
/** legacy anim hooks (unused in #14, kept for world compat) */
export const buttonPressAt = (f: number) => 0;
export const bookOpenAt = (f: number) => 0;
export const writeAt = (f: number) => 0;
export const clockHandsAt = (f: number) => 0;
export const chartBarAt = (k: number, f: number) => 1;

// ---------------- shots ----------------
// Boundaries from voice-krisis1998 timing (line starts x30, round-half-up):
// L1 f0, L2 f161, L3 f266, L4 f420, L5 f538, L6 f622, L7 f826, L8 f1005,
// L9 f1135, L10 f1267, L11 f1389, L12 f1570, L13 f1686, L14 f1867, L15 f2060.
export type Light = "day" | "night" | "golden" | "dusk";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 161, light: "day" },      // L1: hook — bungkus mi + label harga berubah
  { id: 2, a: 161, b: 420, light: "day" },    // L2-L3: rupiah mengecil; Rp2.400 = $1
  { id: 3, a: 420, b: 538, light: "day" },    // L4-L5: papan kurs 2.400→16.000
  { id: 4, a: 538, b: 826, light: "day" },    // L6: lepas tali tambang, pesawat kabur
  { id: 5, a: 826, b: 1005, light: "day" },   // L7: pasar, label harga naik
  { id: 6, a: 1005, b: 1135, light: "day" },  // L8: pintu bank ditutup satu per satu
  { id: 7, a: 1135, b: 1267, light: "day" },  // L9: kerumunan lesu + dompet kosong
  { id: 8, a: 1267, b: 1570, light: "golden" },// L10-L11: REVEAL — perisai 100% DIJAMIN
  { id: 9, a: 1570, b: 1686, light: "golden" },// L12: tameng DANA DARURAT
  { id: 10, a: 1686, b: 1867, light: "golden" },// L13: karung $ membesar
  { id: 11, a: 1867, b: 2060, light: "golden" },// L14: kalender masa depan + angguk
  { id: 12, a: 2060, b: TOTAL, light: "golden" }, // L15+penutup: hero + CTA + disclaimer
];
/** no white flash in #14 v1 (seperti #13: reveal = perisai, bukan flash) */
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

// shot 1 (hook, day): Trader + bungkus mi wide -> CUT CU label harga
const S1a = (f: number) => dolly([0.5, 2.4, 18], [0.5, 1.6, 3.5], pushK(f, 0, 0.002), { fov: 56 });
const S1b = (f: number) => dolly([2.5, 1.9, 10.5], [2.2, 1.5, 4.5], pushK(f, 80, 0.002), { fov: 32 });
// shot 2: Investor + rupiah menyusut MS -> macro rupiah mengecil
const S2a = (f: number) => dolly([0, 2.3, 15], [-0.5, 1.5, 5], pushK(f, 161, 0.001), { fov: 72 }); // v1.1: fov 72 + look -0.5 agar papan + Trader masuk frame
const S2b = (f: number) => dolly([-1.2, 2.0, 12.5], [-1.8, 1.5, 5], pushK(f, 290, 0.0012), { fov: 42 }); // v1.3: mundur lagi (v1.2 kepala Investor terpotong kiri)
// shot 3: papan kurs wide -> CUT CU "16.000"
const S3a = (f: number) => dolly([0, 2.6, 16], [0, 2.0, 2], pushK(f, 420, 0.0015), { fov: 56 });
const S3b = (f: number) => dolly([-1.2, 2.2, 13.5], [-0.8, 1.9, 3.5], pushK(f, 480, 0.001), { fov: 42 }); // v1.3: mundur (v1.2 'Rp16.00' + 0 terpotong tipis)
// shot 4: Investor + tali wide -> CUT crane naik ikuti pesawat
const S4a = (f: number) => dolly([0, 2.6, 16], [0, 2.0, 2], pushK(f, 538, 0.0005), { fov: 56 }); // v2 iter2: pushK 0.0015->0.001->0.0005 (iter1 f640 masih Investor ~35% terpotong; butuh +~5% jarak kamera di f640: k=0,950, z~15,3)
const S4b = (f: number) => dolly([2, 3.0, 14], [4, 3.5, -2], pushK(f, 680, 0.0015), { fov: 50 });
const S4c = (f: number) => dolly([2, 4.5, 17], [0, 2.2, 4], pushK(f, 700, 0.001), { fov: 56 }); // v1.3: mundur (v1.2 Trader di luar frame)
// shot 5: pasar wide tracking -> CU kios + papan harga naik
const S5a = (f: number) => dolly([0, 2.6, 19], [0, 1.8, 3], pushK(f, 826, 0.0015), { fov: 60 });
const S5b = (f: number) => dolly([2, 2.3, 13.5], [1.3, 2.0, 3.0], pushK(f, 915, 0.0012), { fov: 44 }); // v1.3: mundur + look kanan (v1.2 Trader 60% terpotong)
// shot 6: deretan bank wide -> pan menyusuri pintu yang menutup
const S6a = (f: number) => dolly([0, 2.6, 19], [0, 1.8, 2], pushK(f, 1005, 0.0015), { fov: 60 });
const S6b = (f: number) => dolly([-3, 2.0, 11], [-3, 1.5, 2], pushK(f, 1070, 0.0018), { fov: 34 });
const S6c = (f: number) => dolly([3, 2.0, 11], [3, 1.5, 2], pushK(f, 1085, 0.001), { fov: 34 });
// shot 7: kerumunan lesu wide -> CU dompet kosong
const S7a = (f: number) => dolly([0, 2.6, 19], [0, 1.8, 3], pushK(f, 1135, 0.0015), { fov: 60 });
const S7b = (f: number) => dolly([1.6, 1.65, 11.0], [1.6, 1.25, 5.4], pushK(f, 1200, 0.0015), { fov: 46 }); // v1.5: kamera turun (melihat ke dalam dompet)
// shot 8 (REVEAL — perisai 100% DIJAMIN): hero wide -> low-angle CU perisai
const S8a = (f: number) => dolly([0, 2.4, 16], [0, 1.8, 4], pushK(f, 1267, 0.0018), { fov: 52 });
const S8b = (f: number) => dolly([-1.5, 1.8, 11.5], [-2.0, 1.9, 4], pushK(f, 1420, 0.0015), { fov: 40 }); // v1.3: look kiri — Investor geser kiri label (v1.2 '00' tertutup torso)
// shot 9: Trader + tameng medium -> CU tameng DANA DARURAT
const S9a = (f: number) => dolly([0, 2.4, 14], [0.6, 1.6, 4.5], pushK(f, 1570, 0.0015), { fov: 46 }); // v1.3: look kanan (v1.2 label 'DARURAT' terpotong T)
const S9b = (f: number) => dolly([0.3, 2.2, 13], [0.5, 1.6, 5], pushK(f, 1630, 0.0012), { fov: 46 }); // v1.4: look kiri 0.2 (v1.3 Trader terpotong kiri)
// shot 10: karung $ low-angle wide -> CU karung membesar
const S10a = (f: number) => dolly([0, 2.2, 15], [0, 1.6, 4], pushK(f, 1686, 0.0015), { fov: 52 });
const S10b = (f: number) => dolly([1.9, 2.0, 12.5], [1.9, 1.4, 5], pushK(f, 1775, 0.0012), { fov: 46 }); // v1.2: mundur/lebar — Trader + karung satu frame (v1.0: karung saja)
// shot 11: kalender medium -> CU Trader mengangguk
const S11a = (f: number) => dolly([0, 2.4, 16], [0, 1.8, 4], pushK(f, 1867, 0.0018), { fov: 52 });
const S11b = (f: number) => dolly([1.8, 1.9, 10], [1.8, 1.5, 5.5], pushK(f, 1960, 0.002), { fov: 30 });
// shot 12: hero two-shot + CTA board -> crane-out wide
const S12a = (f: number) => dolly([0, 3.0, 17], [0, 2.0, 6], pushK(f, 2060, 0.002), { fov: 44 });
const S12b = (f: number) => dolly([0, 7, 30], [0, 2.5, 0], pushK(f, 2110, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 80, cut: true, s: S1b },
  ],
  2: [
    { f: 161, s: S2a },
    { f: 290, cut: true, s: S2b },
  ],
  3: [
    { f: 420, s: S3a },
    { f: 480, cut: true, s: S3b },
  ],
  4: [
    { f: 538, s: S4a },
    { f: 680, cut: true, s: S4b },
    { f: 700, dur: 60, s: S4c },
  ],
  5: [
    { f: 826, s: S5a },
    { f: 915, cut: true, s: S5b },
  ],
  6: [
    { f: 1005, s: S6a },
    { f: 1070, cut: true, s: S6b },
    { f: 1085, dur: 50, s: S6c },
  ],
  7: [
    { f: 1135, s: S7a },
    { f: 1200, cut: true, s: S7b },
  ],
  8: [
    { f: 1267, s: S8a },
    { f: 1420, cut: true, s: S8b },
  ],
  9: [
    { f: 1570, s: S9a },
    { f: 1630, cut: true, s: S9b },
  ],
  10: [
    { f: 1686, s: S10a },
    { f: 1775, cut: true, s: S10b },
  ],
  11: [
    { f: 1867, s: S11a },
    { f: 1960, cut: true, s: S11b },
  ],
  12: [
    { f: 2060, s: S12a },
    { f: 2110, dur: 50, s: S12b },
  ],
};

// impact kicks (7-frame, sign flips every frame, decays to 0): "enam belas
// ribu" (15.887 dtk, L4 — angka puncak, S3), "tujuh puluh tujuh" (31.392 dtk,
// L7 — inflasi 77%, S5) dan "LPS" (50.891 dtk, L11 — reveal lembaga, S8).
// Times EXACT from words-krisis1998.json (WordBoundary).
const KICKS: [number, number][] = [[15.887, 1.0], [31.392, 1.0], [50.891, 1.0]];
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
 *  light, never blur. Krisis1998.tsx also disables the lens pass by default. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0, focus: () => [0.5, 1.6, 3.5] },
  { f: 80, cInf: 0, focus: () => [2.2, 1.5, 4.5] },
  { f: 161, cInf: 0, focus: () => [-0.5, 1.5, 5] },
  { f: 290, cInf: 0, focus: () => [-1.8, 1.5, 5] },
  { f: 420, cInf: 0, focus: () => [0, 2.0, 2] },
  { f: 480, cInf: 0, focus: () => [-0.8, 1.9, 3.5] },
  { f: 538, cInf: 0, focus: () => [0, 2.0, 2] },
  { f: 680, cInf: 0, focus: () => [4, 3.5, -2] },
  { f: 700, dur: 60, cInf: 0, focus: () => [0, 2.2, 4] },
  { f: 826, cInf: 0, focus: () => [0, 1.8, 3] },
  { f: 915, cInf: 0, focus: () => [1.3, 2.0, 3.0] },
  { f: 1005, cInf: 0, focus: () => [0, 1.8, 2] },
  { f: 1070, cInf: 0, focus: () => [-3, 1.5, 2] },
  { f: 1085, dur: 50, cInf: 0, focus: () => [3, 1.5, 2] },
  { f: 1135, cInf: 0, focus: () => [0, 1.8, 3] },
  { f: 1200, cInf: 0, focus: () => [1.6, 1.25, 5.4] },
  { f: 1267, cInf: 0, focus: () => [0, 1.8, 4] },
  { f: 1420, cInf: 0, focus: () => [-2.0, 1.9, 4] },
  { f: 1570, cInf: 0, focus: () => [0.6, 1.6, 4.5] },
  { f: 1630, cInf: 0, focus: () => [0.5, 1.6, 5] },
  { f: 1686, cInf: 0, focus: () => [0, 1.6, 4] },
  { f: 1775, cInf: 0, focus: () => [1.9, 1.4, 5] },
  { f: 1867, cInf: 0, focus: () => [0, 1.8, 4] },
  { f: 1960, cInf: 0, focus: () => [1.8, 1.5, 5.5] },
  { f: 2060, cInf: 0, focus: () => [0, 2.0, 6] },
  { f: 2110, dur: 50, cInf: 0, focus: () => [0, 2.5, 0] },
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

/** near framing objects: none in #14 v1 (same rationale as FOMO/#11/#12/#13 — foreground
 *  geometry cannot work for these cameras in 9:16 without covering legs). */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
