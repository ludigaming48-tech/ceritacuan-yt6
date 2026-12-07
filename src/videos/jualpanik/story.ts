// Timeline of the JUAL PANIK short (CeritaCuan #13, YT 6 style): 12 shots timed
// to the VO lines (voice-jualpanik.wav — speech 59.400 dtk, 146 kata; line
// starts from lines-jualpanik/durations.json + assemble gaps GAP_FRONT 0.40 /
// GAP_BACK 0.20 / TAIL 0.80 => TOTAL 64.400 dtk = 1932 frame; line starts x30,
// round-half-up: L1 f0, L2 f188, L3 f335, L4 f445, L5 f556, L6 f712, L7 f845,
// L8 f939, L9 f1045, L10 f1181, L11 f1286, L12 f1416, L13 f1568, L14 f1691,
// L15 f1832. Dihitung dari durasi baris TERUKUR + rumus assemble yang tetap —
// VERIFIKASI ulang terhadap timing-jualpanik.json / words-jualpanik.json begitu
// worker audio menulisnya; bila berbeda, rebase.
// Narator tunggal ala YT 6: hook tombol jual -> kerugian di atas kertas ->
// pasar tak tahu kamu -> panik yang bikin rugi -> tanpa rencana -> REVEAL
// tulis rencana (S7, L9 ~54%) -> diam / keluar dingin -> ombak napas ->
// rencana dulu, baru beli -> CTA + disclaimer.
// Continuous slow push-ins; big reframes are cuts; impacts are 7-frame kicks
// (kick times TBD from words JSON — KICKS = [] until then).
// Blur OFF TOTAL (perintah L, kanonik §1.7): DOF cInf = 0 di semua shot;
// JualPanik.tsx juga mematikan lens pass. Fakta dibawa papan diegetik
// BERTULIS (kanonik R4: TURUN 10%, JUAL? / JUAL PANIK / -10% / RENCANA DULU /
// KOMEN DI BAWAH!) + caption karaoke; 0 badge overlay.
// ADENDUM CEK NASKAH: baris 1 memakai "menatap" (BUKAN aksi §2.3/R3) —
// staging memberi aksi nyata: S1 Trader MENGANGKAT jari ke tombol jual +
// grafik merah turun (animasi batang). Baris 10 "duduk tenang" = mode sit +
// napas sinus lambat, bukan pose diam. "Turun 10%" = ilustrasi naskah.
export const FPS = 30;
export const TOTAL = 1932;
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
export const COIN_AT: V3 = [14, 6, -16];     // unused in #13 (kept for world compat)
export const INVESTOR_HOME: V3 = [-2.5, 0, 6];
export const TRADER_HOME: V3 = [2.5, 0, 6];
export const PEDESTAL_AT: V3 = [0, 0, 0];
export const GARDEN_TREE: V3 = [-13, 0, -7];
export const FOREST_AT: V3 = [16, 0, 2];
export const CHAT_AT: V3 = [0.5, 2.0, 5.5];  // unused in #13 (kept for world compat)
export const TABLE_AT: V3 = [0, 0, 3.2];     // meja trading (S1/S3/S7)
export const SAFE_AT: V3 = [-3.2, 0, 2.0];   // unused in #13 (kept for world compat)
export const SCALE_AT: V3 = [0, 0, 2.0];     // unused in #13 (kept for world compat)
export const CAL_AT: V3 = [0, 2.3, 3.0];     // unused in #13 (kept for world compat)
export const CHART_AT: V3 = [0, 2.3, 2.0];   // grafik raksasa animasi (S4)
export const FLAG_AT: V3 = [2.6, 0, 0];      // unused in #13 (kept for world compat)
export const SHIELD_AT: V3 = [-3.0, 0, 0];   // unused in #13 (kept for world compat)
export const DOOR_AT: V3 = [-0.5, 0, 2.5];   // pintu keluar (S9)
export const BOARD_AT: V3 = [-4.0, 1.6, 3.0]; // unused (kept for world compat)
// --- BARU #13 ---
export const BUTTON_AT: V3 = [1.2, 1.05, 3.4]; // tombol jual besar di meja (S1/S3)
export const REDCHART_AT: V3 = [-1.2, 2.4, 2.0]; // grafik merah turun (S1/S8 latar)
export const PAPER_AT: V3 = [1.7, 1.55, 5.2];  // kertas "-10%" di tangan Trader (S3)
export const CLOCK_AT: V3 = [0, 2.8, 2.0];    // jam raksasa (S5)
export const BOOK_AT: V3 = [0, 1.05, 3.4];    // buku rencana di meja (S6)
export const WRITE_AT: V3 = [0, 1.25, 3.0];    // kertas tulis besar (S7)
export const CHAIR_AT: V3 = [0, 0, 4.0];      // kursi Trader duduk (S8) — v1.3-rev: z 4.6→4.0 agar dudukan (z 3.5–4.5) SELURUHNYA di belakang bidang billboard Trader (z 4.6); v1.0–v1.2 dudukan menjorok ke depan billboard dan menutupi dada/bahu (map3/map4 f1185, terdiagnosis via render kursi-disembunyikan)
export const WAVE_AT: V3 = [0, 2.3, 2.0];     // grafik ombak (S10)
export const HOOK_BOARD_AT: V3 = [-2.0, 1.9, 3.0]; // papan "TURUN 10%, JUAL?" (S1)
export const PANIC_BOARD_AT: V3 = [-2.0, 1.9, 3.0]; // papan "JUAL PANIK" (S2)
export const PLAN_BOARD_AT: V3 = [0, 2.2, 2.5]; // papan "RENCANA DULU" (S11)
export const CTA_AT: V3 = [0, 2.4, 2.0];      // papan "KOMEN DI BAWAH!" (S12)
export const QUEUE_Z = 4.5;                   // garis kerumunan (S6)

/** tombol jual ditekan (S3b, L4 "Begitu kamu tekan tombol jual"): 0 lepas -> 1 tertekan f445-475, lepas f475-505 */
export const buttonPressAt = (f: number) => smooth((f - 445) / 30) * (1 - smooth((f - 475) / 30));
/** buku rencana terbuka (S6a): 0 tertutup -> 1 terbuka f855-900 */
export const bookOpenAt = (f: number) => smooth((f - 855) / 45);
/** tulisan di kertas S7 muncul progresif: 0 kosong -> 1 lengkap f1055-1150 */
export const writeAt = (f: number) => smooth((f - 1055) / 95);
/** jarum jam S5: putaran cepat — jarum menit 1 putaran / 60 frame dari f712 */
export const clockHandsAt = (f: number) => ((f - 712) / 60) * Math.PI * 2;
/** safe door open — unused in #13 (kept for world compat) */
export const safeOpenAt = (f: number) => 0;
/** scale beam sway — unused in #13 (kept for world compat) */
export const scaleSwayAt = (f: number) => 0;
/** tower lean — unused in #13 (kept for world compat) */
export const towerLeanAt = (f: number) => 0;
/** grafik raksasa S4: tinggi batang k (0..7) pada frame f — naik-turun mandiri; clamp 1.85 agar tak keluar backdrop (top 3,4) */
export const chartBarAt = (k: number, f: number) => {
  const base = [0.5, 1.1, 0.8, 1.5, 0.9, 1.3, 0.6, 1.0][k];
  return Math.min(1.85, Math.max(0.15, base + 0.45 * Math.sin((f - 556) / 28 + k * 1.7) + 0.2 * Math.sin((f - 556) / 11 + k)));
};

// ---------------- shots ----------------
// Boundaries from voice-jualpanik timing (line starts x30, round-half-up):
// L1 f0, L2 f188, L3 f335, L4 f445, L5 f556, L6 f712, L7 f845, L8 f939,
// L9 f1045, L10 f1181, L11 f1286, L12 f1416, L13 f1568, L14 f1691, L15 f1832.
export type Light = "day" | "night" | "golden" | "dusk";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 188, light: "day" },      // L1: hook — grafik merah + jari di tombol jual
  { id: 2, a: 188, b: 335, light: "day" },    // L2: Investor menunjuk Trader pegang kepala
  { id: 3, a: 335, b: 556, light: "day" },    // L3-L4: kertas "-10%" -> tombol ditekan
  { id: 4, a: 556, b: 712, light: "day" },    // L5: grafik raksasa bergerak sendiri
  { id: 5, a: 712, b: 845, light: "day" },    // L6: Trader pegang kepala, jam berdetak cepat
  { id: 6, a: 845, b: 1045, light: "day" },   // L7-L8: buku kosong -> kerumunan berlari
  { id: 7, a: 1045, b: 1181, light: "golden" },// L9: REVEAL — Trader menulis rencana
  { id: 8, a: 1181, b: 1286, light: "golden" },// L10: Trader duduk tenang, napas
  { id: 9, a: 1286, b: 1416, light: "golden" },// L11: Trader berjalan tenang keluar pintu
  { id: 10, a: 1416, b: 1568, light: "golden" },// L12-L13: grafik ombak + napas dalam
  { id: 11, a: 1568, b: 1832, light: "golden" },// L14: papan RENCANA DULU + angguk
  { id: 12, a: 1832, b: TOTAL, light: "golden" }, // L15+penutup: hero + CTA + disclaimer
];
/** no white flash in #13 (the reveal is a written plan, not a flash) */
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

// shot 1 (hook, day): trading desk wide -> CUT CU Trader finger over the SELL button
const S1a = (f: number) => dolly([0.5, 2.4, 18], [0.5, 1.6, 3.5], pushK(f, 0, 0.002), { fov: 56 });
const S1b = (f: number) => dolly([2.5, 1.9, 10.5], [2.2, 1.5, 4.5], pushK(f, 90, 0.002), { fov: 32 });
// shot 2: Investor points at Trader holding his head MS -> CU Trader pained
// S2a — wide dua tokoh: fov 58→66 + pushK 0.0018→0.001
// (v1.1 fov 58 TERBUKTI gagal: strip f210/f240 kedua karakter ~40-50%
//  terpotong tepi — half-width 2,80 m < 2,85 m butuh; fov 66 → 3,28 m
//  @f188, 3,02 m @f260 ✓).
const S2a = (f: number) => dolly([0, 2.3, 15], [0, 1.5, 5], pushK(f, 188, 0.001), { fov: 66 });
const S2b = (f: number) => dolly([2.5, 1.9, 10], [2.5, 1.5, 6], pushK(f, 260, 0.002), { fov: 30 });
// shot 3: paper "-10%" macro -> CUT button press CU (L4 starts f445)
const S3a = (f: number) => dolly([2.2, 2.0, 12.5], [2.2, 1.5, 5], pushK(f, 335, 0.0018), { fov: 44 });
const S3b = (f: number) => dolly([2.6, 2.3, 12], [1.9, 1.3, 4.7], pushK(f, 445, 0.004, 0.012), { fov: 42 }); // v1.3-rev: kamera v1.3 ([0.2,1.9,9] look tombol) TERBUKTI keluarkan Trader dari frame (map4 f475 = tombol saja); mundur agar Trader + tombol se-frame
// shot 4: giant chart wide -> CU Investor pointing at the moving bars
const S4a = (f: number) => dolly([0, 2.6, 16], [0, 2.0, 2], pushK(f, 556, 0.0015), { fov: 56 });
const S4b = (f: number) => dolly([-1.4, 2.0, 11], [-0.8, 1.7, 4.5], pushK(f, 640, 0.002), { fov: 36 });
// shot 5: Trader holding head MS, giant clock behind -> CU clock hands spinning
const S5a = (f: number) => dolly([1.5, 2.3, 15], [1.2, 1.7, 3.5], pushK(f, 712, 0.0018), { fov: 52 });
const S5b = (f: number) => dolly([0, 2.6, 11], [0, 2.8, 2], pushK(f, 790, 0.002), { fov: 34 });
// shot 6: empty plan book opens -> CUT crowd running, Trader follows (L8 f939)
const S6a = (f: number) => dolly([0, 2.2, 13], [-0.3, 1.3, 3.4], pushK(f, 845, 0.0018), { fov: 50 });
const S6b = (f: number) => dolly([0, 2.6, 19], [0, 1.8, 3], pushK(f, 939, 0.0015), { fov: 60 });
// shot 7 (REVEAL — write the plan): OTS Trader writing -> CU paper filling in
const S7a = (f: number) => dolly([1.8, 2.4, 10], [0.3, 1.2, 3.2], pushK(f, 1045, 0.0018), { fov: 44 });
const S7b = (f: number) => dolly([0, 2.0, 11], [0, 1.2, 3.4], pushK(f, 1110, 0.002), { fov: 32 });
// shot 8: Trader sits calmly, red chart behind -> slow push-in to calm face
const S8a = (f: number) => dolly([0, 2.2, 14], [0, 1.4, 4.6], pushK(f, 1181, 0.0015), { fov: 46 });
const S8b = (f: number) => dolly([0, 1.9, 10], [0, 1.17, 4.6], pushK(f, 1240, 0.002), { fov: 30 }); // v1.4: look y 1.4->1.17 (C4: caption menutupi mata+mulut f1240/f1260, mulut ~65% -> target ~57%)
// shot 9: Trader walks calmly out the door (tracking)
const S9a = (f: number) => dolly([0.5, 2.2, 14], [0.8, 1.5, 3.5], pushK(f, 1286, 0.0015), { fov: 52 });
const S9b = (f: number) => dolly([0.5, 2.0, 11], [0.5, 1.5, 3], pushK(f, 1360, 0.0018), { fov: 34 });
// shot 10: wave chart wide -> CU Trader breathing deeply
const S10a = (f: number) => dolly([0, 2.6, 16], [0.8, 1.9, 2.5], pushK(f, 1416, 0.0015), { fov: 54 });
// S10b — CU Trader bernapas, ombak di belakang: x 2.5→1.6 (v1.2
//  memindah Trader S10 x 2.5→1.6 tapi kamera S10b TERTINGGAL di 2.5 —
//  strip f1500/f1530: Trader 0,9 m di luar half-width 0,60 m (fov 30),
//  frame = papan setengah + rumput kosong 55%, 0 karakter 68f = GAGAL).
const S10b = (f: number) => dolly([1.6, 1.9, 10], [1.6, 1.5, 6], pushK(f, 1500, 0.002), { fov: 30 });
// shot 11: Investor holds "RENCANA DULU" board, Trader nods beside him
const S11a = (f: number) => dolly([0, 2.4, 16], [0, 1.8, 4], pushK(f, 1568, 0.0018), { fov: 52 });
const S11b = (f: number) => dolly([1.8, 1.9, 10], [1.8, 1.5, 5.5], pushK(f, 1760, 0.002), { fov: 30 });
// shot 12: hero two-shot + CTA board -> crane-out wide
const S12a = (f: number) => dolly([0, 3.0, 17], [0, 2.0, 6], pushK(f, 1832, 0.002), { fov: 44 });
const S12b = (f: number) => dolly([0, 7, 30], [0, 2.5, 0], pushK(f, 1880, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 90, cut: true, s: S1b },
  ],
  2: [
    { f: 188, s: S2a },
    { f: 260, cut: true, s: S2b },
  ],
  3: [
    { f: 335, s: S3a },
    { f: 445, cut: true, s: S3b },
  ],
  4: [
    { f: 556, s: S4a },
    { f: 640, cut: true, s: S4b },
  ],
  5: [
    { f: 712, s: S5a },
    { f: 790, cut: true, s: S5b },
  ],
  6: [
    { f: 845, s: S6a },
    { f: 939, cut: true, s: S6b },
  ],
  7: [
    { f: 1045, s: S7a },
    { f: 1110, cut: true, s: S7b },
  ],
  8: [
    { f: 1181, s: S8a },
    { f: 1240, cut: true, s: S8b },
  ],
  9: [
    { f: 1286, s: S9a },
    { f: 1360, cut: true, s: S9b },
  ],
  10: [
    { f: 1416, s: S10a },
    { f: 1500, cut: true, s: S10b },
  ],
  11: [
    { f: 1568, s: S11a },
    { f: 1760, cut: true, s: S11b },
  ],
  12: [
    { f: 1832, s: S12a },
    { f: 1880, dur: 52, s: S12b },
  ],
};

// impact kicks (7-frame, sign flips every frame, decays to 0): "nyata"
// (17.074 dtk, L4 — tombol ditekan, kerugian jadi nyata) and "Rencana"
// (56.465 dtk, L14 — callback solusi). Times EXACT from words-jualpanik.json
// (WordBoundary): nyata = 17.074, Rencana = 56.465. "panik" (8.225, L2) =
// kata kunci caption saja, tanpa kick.
const KICKS: [number, number][] = [[17.074, 1.0], [56.465, 1.0]];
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
 *  light, never blur. JualPanik.tsx also disables the lens pass by default. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0, focus: () => [0.5, 1.6, 3.5] },
  { f: 90, cInf: 0, focus: () => [2.2, 1.5, 4.5] },
  { f: 188, cInf: 0, focus: () => [0, 1.5, 5] },
  { f: 260, cInf: 0, focus: () => [2.5, 1.5, 6] },
  { f: 335, cInf: 0, focus: () => [2.2, 1.5, 5] },
  { f: 445, cInf: 0, focus: () => [1.2, 1.1, 3.4] },
  { f: 556, cInf: 0, focus: () => [0, 2.0, 2] },
  { f: 640, cInf: 0, focus: () => [-2.5, 1.6, 6] },
  { f: 712, cInf: 0, focus: () => [1.0, 1.6, 4] },
  { f: 790, cInf: 0, focus: () => [0, 2.8, 2] },
  { f: 845, cInf: 0, focus: () => [0, 1.4, 3.4] },
  { f: 939, cInf: 0, focus: () => [0, 1.8, 3] },
  { f: 1045, cInf: 0, focus: () => [0.5, 1.2, 3.4] },
  { f: 1110, cInf: 0, focus: () => [0, 1.2, 3.4] },
  { f: 1181, cInf: 0, focus: () => [0, 1.4, 4.6] },
  { f: 1240, cInf: 0, focus: () => [0, 1.4, 4.6] },
  { f: 1286, cInf: 0, focus: () => [-0.5, 1.5, 3] },
  { f: 1360, cInf: 0, focus: () => [0.5, 1.5, 3] },
  { f: 1416, cInf: 0, focus: () => [0, 2.0, 2] },
  { f: 1500, cInf: 0, focus: () => [2.5, 1.5, 6] },
  { f: 1568, cInf: 0, focus: () => [0, 1.8, 4] },
  { f: 1760, cInf: 0, focus: () => [0, 1.8, 4] },
  { f: 1832, cInf: 0, focus: () => [0, 2.0, 6] },
  { f: 1880, dur: 52, cInf: 0, focus: () => [0, 2.5, 0] },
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

/** near framing objects: none in #13 v1 (same rationale as FOMO/#11/#12 — foreground
 *  geometry cannot work for these cameras in 9:16 without covering legs). */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
