// Timeline of the DEPOSITO short (CeritaCuan #11, YT 6 style): 12 shots timed
// to the VO lines (voice-deposito.wav 69.833 s, 149 words; line starts +
// word timings from voice-deposito/words-deposito.json — WordBoundary ASLI
// edge-tts, bukan sintetis). Narator tunggal ala YT 6: hook -> dua sisi
// (deposito / obligasi) -> reveal "mana lebih aman" (S7, ~63%) -> callback
// titip-vs-meminjami (S8) -> bukti cair-vs-pasar (S9) -> CTA + disclaimer.
// Continuous slow push-ins; big reframes are cuts; impacts are 7-frame kicks
// on "aman" (44.52 s, L9) and "meminjami" (54.03 s, L11). NO text/label
// anywhere in the video (fakta dibawa gambar + piktogram); caption +
// disclaimer dibakar belakangan (pola FOMO).
export const FPS = 30;
export const TOTAL = 2095;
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
export const TOWER_AT: V3 = [-14, 0, -20];   // corporate tower (bank + gedung perusahaan)
export const COIN_AT: V3 = [14, 6, -16];     // glowing coin monument (hook + S9)
export const INVESTOR_HOME: V3 = [-2.5, 0, 6];
export const TRADER_HOME: V3 = [2.5, 0, 6];
export const PEDESTAL_AT: V3 = [0, 0, 0];
export const GARDEN_TREE: V3 = [-13, 0, -7];
export const FOREST_AT: V3 = [16, 0, 2];
export const CHAT_AT: V3 = [0.5, 2.0, 5.5];  // unused in Deposito (kept for world compat)
export const TABLE_AT: V3 = [0, 0, 3.2];     // meja 2 amplop (S4)
export const SAFE_AT: V3 = [-2.4, 0, 2.5];   // brankas kecil (S9) — v1.1: digeser ke dalam
export const SCALE_AT: V3 = [0, 0, 2.0];     // timbangan raksasa (S8)
export const CAL_AT: V3 = [0, 2.3, 3.0];     // kalender jatuh tempo, billboard (S5)
export const CHART_AT: V3 = [2.8, 2.3, 2.0]; // layar grafik naik-turun, billboard (S9) — v1.1: 3.6→2.8
export const FLAG_AT: V3 = [2.6, 0, 0];      // bendera negara (S7 kanan) — v1.2: 3.0→2.6 (tepi kanan terpotong di v1.1)
export const SHIELD_AT: V3 = [-3.0, 0, 0];   // perisai LPS berdiri (S7 kiri + S2/S3) — v1.1: -4.6→-3.0
export const DOOR_AT: V3 = [-0.5, 0, 2.5];  // pintu bank (S2+S3) — v1.2b: +3.4 TAK TERLIHAT di frame mana pun (v1.2 overshoot); -0.5 = tepi kanan S2a/S3a, tak menutupi perisai
export const BOARD_AT: V3 = [-4.0, 1.6, 3.0]; // papan kosong (S3+S10) — v1.1 BARU

/** tower lean ("goyah", S6): 0 outside S6, ramps 0 -> 0.05 rad during S6 */
export const towerLeanAt = (f: number) => 0.05 * smooth((f - 1152) / 80) * (1 - smooth((f - 1280) / 30));
/** safe door open (S9): 0 closed -> 1 open across f1665-1750, stays open */
export const safeOpenAt = (f: number) => smooth((f - 1665) / 85);
/** scale beam sway (S8): gentle rocking while the shot runs */
export const scaleSwayAt = (f: number) => (f >= 1515 && f < 1665 ? 0.06 * Math.sin((f - 1515) * 0.08) * (1 - smooth((f - 1600) / 65)) : 0);

// ---------------- shots ----------------
// Boundaries from voice-deposito timing (line starts x30):
// L1 f0, L2 f130, L3 f290, L4 f460, L5 f617, L6 f802, L7 f968, L8 f1152,
// L9 f1310, L10 f1373, L11 f1515, L12 f1665, L13 f1741, L14 f1859, L15 f1995.
export type Light = "day" | "night" | "golden" | "dusk";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 130, light: "night" },     // hook L1: Trader CU + HP, dompet
  { id: 2, a: 130, b: 460, light: "day" },     // L2-L3: pintu bank + perisai LPS
  { id: 3, a: 460, b: 617, light: "day" },     // L4: syarat 3T
  { id: 4, a: 617, b: 968, light: "day" },     // L5-L6: 2 amplop + sertifikat ORI
  { id: 5, a: 968, b: 1152, light: "day" },    // L7: kalender jatuh tempo
  { id: 6, a: 1152, b: 1310, light: "day" },   // L8: gedung perusahaan goyah
  { id: 7, a: 1310, b: 1515, light: "day" },   // L9-L10: REVEAL mana lebih aman
  { id: 8, a: 1515, b: 1665, light: "golden" },// L11: timbangan titip vs meminjami
  { id: 9, a: 1665, b: 1859, light: "day" },   // L12-L13: brankas cair vs grafik pasar
  { id: 10, a: 1859, b: 1995, light: "golden" },// L14: paham dulu
  { id: 11, a: 1995, b: 2040, light: "golden" },// L15: CTA punch (Trader menunjuk bawah)
  { id: 12, a: 2040, b: TOTAL, light: "golden" },// penutup hero + disclaimer
];
/** no white flash in #11 (no crash moment — the reveal is a kick, not a flash) */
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

// shot 1 (hook, night): ECU phone+face -> CUT CU face
// v1.2f (X1): S1a ditarik mundur + naik (z 9.0->10.5, look y 1.3->1.5, fov
// 28->30) — ECU v1.0 mulut Trader di 63-66% = TEPAT di pita caption,
// teks menutupi mulut (terverifikasi firsthand hook-cap f67, sama dgn
// rebuild #1 X1). Target: mulut <=60%, pita 63-70% bersih.
const S1a = (f: number) => dolly([3.2, 2.0, 10.5], [2.5, 1.5, 6.0], pushK(f, 0, 0.003), { fov: 30 });
const S1b = (f: number) => dolly([2.5, 1.8, 10.5], [2.5, 1.7, 6], pushK(f, 63, 0.002), { fov: 34, roll: 0.03 });
// shot 2: investor at the bank door MS -> CU certificate + shield
// v1.2: fov 44 + z14.5 + look -2.2 (v1.1 fov 48/z16: Investor mungil, langit
// 60%, pintu menutupi perisai — pintu kini di KANAN +3.4)
const S2a = (f: number) => dolly([-2.0, 2.2, 14.5], [-2.2, 1.5, 4.5], pushK(f, 130, 0.002), { fov: 44 });
const S2b = (f: number) => dolly([-2.5, 1.9, 10], [-2.5, 1.6, 6], pushK(f, 290, 0.002), { fov: 30 });
// shot 3: syarat board MS -> CU (Investor points at the shield stand)
// v1.2: S3b ditarik mundur + geser kanan (v1.1 kamera menabrak pintu —
// frame penuh monolit biru, Investor tak ada)
const S3a = (f: number) => dolly([-3.0, 2.4, 15], [-2.8, 1.6, 4], pushK(f, 460, 0.002), { fov: 46 });
const S3b = (f: number) => dolly([-2.0, 1.9, 11], [-2.5, 1.6, 5], pushK(f, 540, 0.002), { fov: 30 });
// shot 4: table with 2 envelopes wide -> CU Investor lifts ORI certificate
// v1.1: fov 50 + z17 (v1.0 Investor DI LUAR frame, Trader setengah terpotong)
const S4a = (f: number) => dolly([0, 2.8, 17], [0, 1.5, 4], pushK(f, 617, 0.0018), { fov: 50 });
const S4b = (f: number) => dolly([-1.8, 1.9, 10], [-1.8, 1.6, 6], pushK(f, 802, 0.002), { fov: 30 });
// shot 5: calendar wide -> CU on the maturity date
// v1.1: fov 48 + z15 + look -1.0 (v1.0 Investor ABSEN); S5b z11.5 fov 34
// (v1.0 tanggal merah terpotong)
const S5a = (f: number) => dolly([-1.0, 2.4, 15], [-1.0, 1.9, 4], pushK(f, 968, 0.002), { fov: 48 });
const S5b = (f: number) => dolly([0, 2.3, 11.5], [0, 2.3, 3], pushK(f, 1060, 0.003), { fov: 34 });
// shot 6: low-angle leaning tower + Trader -> CU Trader cemas
const S6a = (f: number) => dolly([2.5, 1.2, 12], [-4, 6, -8], pushK(f, 1152, 0.0018), { fov: 44, roll: 0.06 });
const S6b = (f: number) => dolly([2.5, 1.9, 9.5], [2.5, 1.6, 6], pushK(f, 1230, 0.003), { fov: 30, roll: 0.04 });
// shot 7 (REVEAL): wide two-panel shield vs flag -> CU Investor comparing
// v1.1: fov 52 + z18 (v1.0 perisai + bendera TAK ADA di frame, karakter mungil)
const S7a = (f: number) => dolly([0, 2.6, 18], [0, 1.9, 1], pushK(f, 1310, 0.0018), { fov: 52 });
const S7b = (f: number) => dolly([-1, 2.0, 10], [-1.5, 1.6, 4], pushK(f, 1420, 0.002), { fov: 32 });
// shot 8: scale wide (golden) -> CU Investor + scale
// v1.2e: kamera ditarik keluar + push-in diperlambat (v1.2: push-in 0.0018
// menyempitkan cakupan ke ±2,13 m di akhir S8a — karakter ±1,8 menempel
// tepi, f1560 terpotong)
const S8a = (f: number) => dolly([0, 2.4, 16.5], [0, 1.5, 2.5], pushK(f, 1515, 0.001), { fov: 48 });
// v1.2c: S8b kamera digeser kiri + fov 40 (v1.2b: kotak timbangan masih
// tepat di atas kepala Investor — pan x=−1,6 vs Investor x=−1,8 segaris)
const S8b = (f: number) => dolly([-1.8, 1.9, 12], [-1.8, 1.5, 4], pushK(f, 1590, 0.002), { fov: 40 });
// shot 9: safe opens wide -> CU chart screen + Trader
// v1.2: S9a look -2.0 (v1.1 Investor setengah terpotong tepi kiri)
// v1.2e: push-in 0.001 (v1.2: 0.002 — Investor −4,0 hanyut keluar frame
// di akhir S9a, f1740 hanya selarik lengan)
const S9a = (f: number) => dolly([-2.4, 2.4, 13], [-2.0, 1.4, 3], pushK(f, 1665, 0.001), { fov: 48 });
const S9b = (f: number) => dolly([2.8, 2.0, 10], [2.8, 2.0, 2], pushK(f, 1750, 0.002), { fov: 32 });
// shot 10: Investor + board MS -> CU
// v1.1: fov 46 + z15 + look -3.0 (v1.0 papan tak ada di frame)
const S10a = (f: number) => dolly([-2.8, 2.4, 15], [-3.0, 1.6, 4], pushK(f, 1859, 0.002), { fov: 46 });
const S10b = (f: number) => dolly([-2.5, 1.9, 10], [-2.5, 1.6, 6], pushK(f, 1930, 0.002), { fov: 30 });
// shot 11: CTA punch — Trader CU points down
const S11a = (f: number) => dolly([2.5, 1.9, 9.5], [2.5, 1.5, 6], pushK(f, 1995, 0.004, 0.012), { fov: 30 });
// shot 12: hero two-shot -> crane-out wide
// v1.2: S12a didekatkan (v1.1 karakter ~15% — hero butuh ~20%)
const S12a = (f: number) => dolly([0, 3.5, 18], [0, 2.2, 6], pushK(f, 2040, 0.002), { fov: 44 });
const S12b = (f: number) => dolly([0, 8, 34], [0, 3, 0], pushK(f, 2065, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 63, cut: true, s: S1b },
  ],
  2: [
    { f: 130, s: S2a },
    { f: 290, cut: true, s: S2b },
  ],
  3: [
    { f: 460, s: S3a },
    { f: 540, cut: true, s: S3b },
  ],
  4: [
    { f: 617, s: S4a },
    { f: 802, cut: true, s: S4b },
  ],
  5: [
    { f: 968, s: S5a },
    { f: 1060, cut: true, s: S5b },
  ],
  6: [
    { f: 1152, s: S6a },
    { f: 1230, cut: true, s: S6b },
  ],
  7: [
    { f: 1310, s: S7a },
    { f: 1420, cut: true, s: S7b },
  ],
  8: [
    { f: 1515, s: S8a },
    { f: 1590, cut: true, s: S8b },
  ],
  9: [
    { f: 1665, s: S9a },
    { f: 1750, cut: true, s: S9b },
  ],
  10: [
    { f: 1859, s: S10a },
    { f: 1930, cut: true, s: S10b },
  ],
  11: [{ f: 1995, s: S11a }],
  12: [
    { f: 2040, s: S12a },
    { f: 2065, dur: 30, s: S12b },
  ],
};

// impact kicks (7-frame, sign flips every frame, decays to 0): "aman" (44.52 s,
// L9 — the reveal) and "meminjami" (54.03 s, L11 — the callback).
// Times are EXACT from words-deposito.json (WordBoundary): aman 44.521, meminjami 54.034.
const KICKS: [number, number][] = [[44.52, 1.0], [54.03, 1.0]];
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

// ---------------- lens: depth of field + foreground framing ----------------
/** Lens blur per shot (thin lens). cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  Close-ups focus the eyes / the object (cInf 10-16); wides stay sharp (cInf 0-5). */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: () => [2.5, 1.5, 6] },
  { f: 63, cInf: 14, focus: () => [2.5, 1.7, 6] },
  { f: 130, cInf: 12, focus: () => [-2.5, 1.5, 6] },
  { f: 290, cInf: 14, focus: () => [-2.5, 1.6, 6] },
  { f: 460, cInf: 10, focus: () => [-3.5, 1.5, 3] },
  { f: 540, cInf: 14, focus: () => [-3.8, 1.6, 2] },
  { f: 617, cInf: 8, focus: () => [0, 1.4, 3.2] },
  { f: 802, cInf: 14, focus: () => [-1.8, 1.6, 6] },
  { f: 968, cInf: 10, focus: () => [-1.0, 1.9, 4] },
  { f: 1060, cInf: 14, focus: () => [0, 2.3, 3] },
  { f: 1152, cInf: 8, focus: () => [-4, 6, -8] },
  { f: 1230, cInf: 14, focus: () => [2.5, 1.6, 6] },
  { f: 1310, cInf: 8, focus: () => [0, 1.9, 1] },
  { f: 1420, cInf: 12, focus: () => [-1.5, 1.6, 4] },
  { f: 1515, cInf: 8, focus: () => [0, 1.5, 2.5] },
  { f: 1590, cInf: 12, focus: () => [-1.8, 1.5, 4] },
  { f: 1665, cInf: 10, focus: () => [-2.0, 1.4, 3] },
  { f: 1750, cInf: 14, focus: () => [2.8, 2.0, 2] },
  { f: 1859, cInf: 12, focus: () => [-2.5, 1.5, 6] },
  { f: 1930, cInf: 14, focus: () => [-2.5, 1.6, 6] },
  { f: 1995, cInf: 14, focus: () => [2.5, 1.5, 6] },
  { f: 2040, cInf: 10, focus: () => [0, 1.6, 6] },
  { f: 2065, dur: 30, cInf: 5, focus: () => [0, 3, 0] },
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

/** near framing objects: none in #11 v1 (same rationale as FOMO — foreground
 *  geometry cannot work for these cameras in 9:16 without covering legs). */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
