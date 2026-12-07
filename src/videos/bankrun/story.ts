// Timeline of the BANK RUN short (CeritaCuan #12, YT 6 style): 12 shots timed
// to the VO lines (voice-bankrun.wav 67.900 s, 149 kata teks / 148 WordBoundary;
// line starts + word timings from voice-bankrun/words-bankrun.json — WordBoundary
// ASLI edge-tts, bukan sintetis). Narator tunggal ala YT 6: hook antrean ->
// cara kerja (brankas kosong, uang dipinjam) -> kasus SVB $42 miliar (S5,
// kick "42") -> segel regulator (S6) -> REVEAL LPS (S7, kick "LPS", ~56%) ->
// syarat 3T + OJK (S8) -> jangan ikut panik (S9-S11) -> CTA + disclaimer.
// Continuous slow push-ins; big reframes are cuts; impacts are 7-frame kicks
// on "42" (31.24 s, L7) and "LPS" (38.23 s, L9). NO flash (FLASH_AT = -1).
// Blur OFF TOTAL (perintah L, kanonik §1.7): DOF cInf = 0 di semua shot;
// BankRun.tsx juga mematikan lens pass. Fakta dibawa papan diegetik BERTULIS
// (kanonik R4: BANK RUN, 10 MARET 2023, $42 MILIAR, SALDO HABIS, DIJAMIN LPS,
// OJK, 3 syarat, KOMEN DI BAWAH!) + caption karaoke; 0 badge overlay.
// ADENDUM CEK NASKAH: reveal LPS di baris 9 (baris 8 = penutup kasus SVB);
// baris 1 + 7 memakai "menatap" (BUKAN aksi §2.3/R3) — staging memberi aksi
// nyata: S1 Trader MELANGKAH menyusuri antrean + dolly; S5 Trader TERHENYAK
// + punch push-in ke angka.
export const FPS = 30;
export const TOTAL = 2037;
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
export const TOWER_AT: V3 = [-14, 0, -20];   // corporate tower (backdrop day)
export const COIN_AT: V3 = [14, 6, -16];     // unused in #12 (kept for world compat)
export const INVESTOR_HOME: V3 = [-2.5, 0, 6];
export const TRADER_HOME: V3 = [2.5, 0, 6];
export const PEDESTAL_AT: V3 = [0, 0, 0];
export const GARDEN_TREE: V3 = [-13, 0, -7];
export const FOREST_AT: V3 = [16, 0, 2];
export const CHAT_AT: V3 = [0.5, 2.0, 5.5];  // unused in #12 (kept for world compat)
export const TABLE_AT: V3 = [0, 0, 3.2];     // meja serah uang (S3)
export const SAFE_AT: V3 = [-3.2, 0, 2.0];   // brankas kecil (S3, berongga + uang) — v1.1: -2.4→-3.2 agar Investor tak menutupi uang
export const SCALE_AT: V3 = [0, 0, 2.0];     // unused in #12 (kept for world compat)
export const CAL_AT: V3 = [0, 2.3, 3.0];     // unused in #12 (kept for world compat)
export const CHART_AT: V3 = [2.8, 2.3, 2.0]; // unused in #12 (kept for world compat)
export const FLAG_AT: V3 = [2.6, 0, 0];      // unused in #12 (kept for world compat)
export const SHIELD_AT: V3 = [-3.0, 0, 0];   // perisai LPS berdiri (S2/S7/S8)
export const DOOR_AT: V3 = [-0.5, 0, 2.5];   // pintu bank (S1/S2/S6 — segel di S6)
export const BOARD_AT: V3 = [-4.0, 1.6, 3.0]; // papan kosong (unused, kept compat)
// --- BARU #12 ---
export const QUEUE_Z = 4.5;                   // garis antrean (S1/S9/S11), x -4.5..0.7
export const BANKRUN_BOARD_AT: V3 = [-3.2, 1.9, 3.0]; // papan "BANK RUN" (S2) — v1.2: -3.6→-3.2 agar utuh di S2a
export const ATM_AT: V3 = [2.2, 0, 2.5];      // ATM "SALDO HABIS" (S4)
export const NEWS_AT: V3 = [0, 2.4, 2.0];     // layar berita "$42 MILIAR" (S5)
export const DATE_AT: V3 = [-2.8, 1.9, 3.0];  // papan "10 MARET 2023" (S6)
export const HOUSE_AT: V3 = [-2.6, 0, 1.2];   // rumah pinjaman 1 (S4)
export const HOUSE2_AT: V3 = [2.4, 0, 1.5];   // toko pinjaman 2 (S4) — v1.1: 2.9→2.4 agar masuk frame S4a
export const OJK_AT: V3 = [2.2, 0, 2.0];      // gedung OJK (S8) — v1.1: 2.6→2.2 agar masuk frame S8a
export const SYARAT_AT: V3 = [-3.0, 1.9, 3.0]; // papan 3 syarat (S8) — v1.7: -3.4→-3.0 agar utuh di S8a
export const PHONE_AT: V3 = [1.2, 2.0, 3.0];    // HP raksasa centang DIJAMIN LPS (S10) — v1.1: 0→1.2 agar se-frame dgn Trader
export const CTA_AT: V3 = [0, 2.4, 2.0];      // papan "KOMEN DI BAWAH!" (S12)

/** safe door open (S3): 0 closed -> 1 open across f291-376, stays open */
export const safeOpenAt = (f: number) => smooth((f - 291) / 85);
/** scale beam sway — unused in #12 (kept for world compat) */
export const scaleSwayAt = (f: number) => 0;
/** tower lean — unused in #12 (kept for world compat) */
export const towerLeanAt = (f: number) => 0;

// ---------------- shots ----------------
// Boundaries from voice-bankrun timing (line starts x30, round-half-up):
// L1 f0, L2 f155, L3 f291, L4 f440, L5 f566, L6 f687, L7 f787, L8 f1004,
// L9 f1099, L10 f1237, L11 f1370, L12 f1523, L13 f1639, L14 f1803, L15 f1937.
export type Light = "day" | "night" | "golden" | "dusk";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 155, light: "day" },      // L1: antrean panjang + Trader di ujung
  { id: 2, a: 155, b: 291, light: "day" },    // L2: Investor depan papan BANK RUN
  { id: 3, a: 291, b: 566, light: "day" },    // L3-L4: brankas + serah uang
  { id: 4, a: 566, b: 787, light: "day" },    // L5-L6: ATM SALDO HABIS + rumah/toko
  { id: 5, a: 787, b: 1004, light: "day" },   // L7: layar berita $42 miliar
  { id: 6, a: 1004, b: 1099, light: "day" },  // L8: papan 10 Maret 2023 + segel
  { id: 7, a: 1099, b: 1237, light: "day" },  // L9: REVEAL perisai LPS
  { id: 8, a: 1237, b: 1523, light: "day" },  // L10-L11: papan 3 syarat + OJK
  { id: 9, a: 1523, b: 1639, light: "day" },  // L12: Trader menahan diri + mundur
  { id: 10, a: 1639, b: 1803, light: "day" }, // L13: aplikasi HP centang DIJAMIN LPS
  { id: 11, a: 1803, b: 1937, light: "day" }, // L14: kerumunan berlari, Trader menjauh
  { id: 12, a: 1937, b: TOTAL, light: "golden" }, // L15+penutup: hero + CTA + disclaimer
];
/** no white flash in #12 (the reveal is a kick, not a flash) */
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
/** a roll-only move on top of an existing framing */
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// shot 1 (hook, day): dolly along the queue -> CUT CU Trader at the queue end
const S1a = (f: number) => {
  const tx = 3.2 - 1.6 * smooth(clamp01(f / 90)); // posisi Trader (cast seg(0,90))
  const lx = -1 + (tx - 0.8 + 1) * smooth(clamp01(f / 63)); // look: tengah antrean -> ikut Trader
  return dolly([5, 2.6, 19], [lx, 1.4, 4.5], pushK(f, 0, 0.005), { fov: 60 });
};
const S1b = (f: number) => dolly([2.5, 2.1, 11.5], [2.5, 1.2, 6], pushK(f, 63, 0.002), { fov: 34 });
// shot 2: Investor at the BANK RUN board MS -> CU (points at the board)
const S2a = (f: number) => dolly([-2.0, 2.3, 14], [-2.4, 1.5, 4.5], pushK(f, 155, 0.002), { fov: 44 });
const S2b = (f: number) => dolly([-0.5, 1.9, 10.5], [-0.5, 1.6, 4.8], pushK(f, 220, 0.002), { fov: 32 });
// shot 3: safe + table wide -> CU Investor hands money to the borrower
const S3a = (f: number) => dolly([0, 2.2, 15], [-0.6, 1.3, 3], pushK(f, 291, 0.0008), { fov: 46 });
const S3b = (f: number) => dolly([0, 2.2, 16], [-0.3, 1.5, 5], pushK(f, 440, 0.002), { fov: 48 });
// shot 4: ATM + houses wide -> CU Trader at the ATM
const S4a = (f: number) => dolly([0.5, 2.4, 18], [0.4, 1.5, 3.5], pushK(f, 566, 0.0018), { fov: 56 });
const S4b = (f: number) => dolly([3.6, 1.9, 10], [3.0, 1.6, 4.5], pushK(f, 687, 0.002), { fov: 38 });
// shot 5: news screen wide -> punch CU Trader shocked (kick "42" f937)
const S5a = (f: number) => dolly([1.0, 2.4, 15], [0.8, 1.8, 3], pushK(f, 787, 0.0012), { fov: 50 });
const S5b = (f: number) => dolly([3.2, 1.9, 10.5], [3.2, 1.6, 6], pushK(f, 937, 0.004, 0.012), { fov: 32 });
// shot 6: date board + sealed bank door wide -> CU Investor
const S6a = (f: number) => dolly([0, 2.4, 18], [-1, 1.8, 2.5], pushK(f, 1004, 0.0018), { fov: 54 });
const S6b = (f: number) => dolly([-2.5, 1.9, 10], [-2.5, 1.6, 6], pushK(f, 1050, 0.002), { fov: 30 });
// shot 7 (REVEAL LPS): shield wide -> CU Investor lifts the shield (kick "LPS" f1147)
const S7a = (f: number) => dolly([0, 2.6, 17], [0, 2.0, 1], pushK(f, 1099, 0.0018), { fov: 50 });
const S7b = (f: number) => dolly([-0.5, 1.9, 10], [-0.5, 1.6, 4], pushK(f, 1147, 0.002), { fov: 30 });
// shot 8: syarat board + OJK building wide -> CU Investor
const S8a = (f: number) => dolly([0, 2.4, 20], [-0.5, 1.8, 3], pushK(f, 1237, 0.0008), { fov: 58 });
const S8b = (f: number) => dolly([-2.5, 1.9, 10], [-2.5, 1.6, 6], pushK(f, 1370, 0.002), { fov: 30 });
// shot 9: Trader at the queue end MS -> CU stepping back (tracking mundur)
const S9a = (f: number) => dolly([2.5, 2.2, 13], [2.0, 1.6, 5.5], pushK(f, 1523, 0.0015), { fov: 48 });
const S9b = (f: number) => dolly([2.5, 1.9, 10], [2.5, 1.42, 6], pushK(f, 1580, 0.002), { fov: 30 }); // v1.9: look y 1.6→1.42 (mulut Trader 69%→~61%, bebas caption cue 35)
// shot 10: giant phone wide -> CU Trader nods (centang hijau)
const S10a = (f: number) => dolly([1.8, 2.0, 12], [1.8, 1.5, 4], pushK(f, 1639, 0.0018), { fov: 42 }); // v1.8: look y 1.8→1.5 ("✓ AMAN" bebas caption)
const S10b = (f: number) => dolly([2.5, 1.9, 10], [2.5, 1.6, 6], pushK(f, 1720, 0.002), { fov: 30 });
// shot 11: crowd wide -> tracking Trader walking calmly away
const S11a = (f: number) => dolly([0, 2.6, 19], [0, 1.8, 3], pushK(f, 1803, 0.0015), { fov: 56 });
const S11b = (f: number) => dolly([2.5, 2.0, 11], [2.5, 1.6, 6], pushK(f, 1870, 0.0018), { fov: 34 });
// shot 12: hero two-shot + CTA board -> crane-out wide
const S12a = (f: number) => dolly([0, 3.0, 17], [0, 2.0, 6], pushK(f, 1937, 0.002), { fov: 44 });
const S12b = (f: number) => dolly([0, 7, 30], [0, 2.5, 0], pushK(f, 2000, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 63, cut: true, s: S1b },
  ],
  2: [
    { f: 155, s: S2a },
    { f: 220, cut: true, s: S2b },
  ],
  3: [
    { f: 291, s: S3a },
    { f: 440, cut: true, s: S3b },
  ],
  4: [
    { f: 566, s: S4a },
    { f: 687, cut: true, s: S4b },
  ],
  5: [
    { f: 787, s: S5a },
    { f: 937, cut: true, s: S5b },
  ],
  6: [
    { f: 1004, s: S6a },
    { f: 1050, cut: true, s: S6b },
  ],
  7: [
    { f: 1099, s: S7a },
    { f: 1147, cut: true, s: S7b },
  ],
  8: [
    { f: 1237, s: S8a },
    { f: 1370, cut: true, s: S8b },
  ],
  9: [
    { f: 1523, s: S9a },
    { f: 1580, cut: true, s: S9b },
  ],
  10: [
    { f: 1639, s: S10a },
    { f: 1720, cut: true, s: S10b },
  ],
  11: [
    { f: 1803, s: S11a },
    { f: 1870, cut: true, s: S11b },
  ],
  12: [
    { f: 1937, s: S12a },
    { f: 2000, dur: 37, s: S12b },
  ],
};

// impact kicks (7-frame, sign flips every frame, decays to 0): "42" (31.24 s,
// L7 — the SVB number) and "LPS" (38.23 s, L9 — the reveal).
// Times are EXACT from words-bankrun.json (WordBoundary): 42 = 31.237, LPS = 38.227.
const KICKS: [number, number][] = [[31.24, 1.0], [38.23, 1.0]];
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
 *  light, never blur. BankRun.tsx also disables the lens pass by default. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0, focus: () => [2.5, 1.5, 6] },
  { f: 63, cInf: 0, focus: () => [2.5, 1.7, 6] },
  { f: 155, cInf: 0, focus: () => [-2.5, 1.5, 6] },
  { f: 220, cInf: 0, focus: () => [-0.5, 1.6, 4.8] },
  { f: 291, cInf: 0, focus: () => [-1, 1.5, 3] },
  { f: 440, cInf: 0, focus: () => [-0.3, 1.5, 5] },
  { f: 566, cInf: 0, focus: () => [0.4, 1.5, 3.5] },
  { f: 687, cInf: 0, focus: () => [3.0, 1.6, 4.5] },
  { f: 787, cInf: 0, focus: () => [1.4, 1.8, 3] },
  { f: 937, cInf: 0, focus: () => [3.2, 1.6, 6] },
  { f: 1004, cInf: 0, focus: () => [-1, 2.2, 2.5] },
  { f: 1050, cInf: 0, focus: () => [-2.5, 1.6, 6] },
  { f: 1099, cInf: 0, focus: () => [0, 2.0, 1] },
  { f: 1147, cInf: 0, focus: () => [-0.5, 1.6, 4] },
  { f: 1237, cInf: 0, focus: () => [-1, 1.8, 3] },
  { f: 1370, cInf: 0, focus: () => [-2.5, 1.6, 6] },
  { f: 1523, cInf: 0, focus: () => [2.5, 1.6, 6] },
  { f: 1580, cInf: 0, focus: () => [2.5, 1.42, 6] }, // v1.9: ikut look S9b
  { f: 1639, cInf: 0, focus: () => [2.5, 1.8, 4] },
  { f: 1720, cInf: 0, focus: () => [2.5, 1.6, 6] },
  { f: 1803, cInf: 0, focus: () => [0, 1.8, 3] },
  { f: 1870, cInf: 0, focus: () => [2.5, 1.6, 6] },
  { f: 1937, cInf: 0, focus: () => [0, 2.0, 6] },
  { f: 2000, dur: 37, cInf: 0, focus: () => [0, 2.5, 0] },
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

/** near framing objects: none in #12 v1 (same rationale as FOMO/#11 — foreground
 *  geometry cannot work for these cameras in 9:16 without covering legs). */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
