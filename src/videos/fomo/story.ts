// Timeline of the FOMO short (CeritaCuan #2, YT 6 style): 15 shots timed to the
// VO lines (voice-fomo.wav 67.500 s, 145 words; line starts + word timings from
// voice-fomo/words-fomo.json — WordBoundary ASLI edge-tts, bukan sintetis).
// Narator tunggal ala YT 6: hook paradoks -> eskalasi -> 3 langkah anti-FOMO
// (S7-S10, 65-75% cerita) -> callback P5 (S13/S14, framing sama, ekspresi beda)
// -> CTA + gag akhir. Continuous slow push-ins; big reframes are cuts; impacts
// are 7-frame kicks on "panik" (25.8 s) and "berhenti" (38.5 s); the hook ends
// on a 4-frame white flash on "turun" (f158). NO text/label anywhere in the
// video (fakta dibawa gambar + piktogram); caption + disclaimer dibakar belakangan.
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
// Ground is y = 0 everywhere. Sets toggle by shot (only one visible at a time);
// the coin monument is the temptation that STANDS all through the night + dusk
// shots (it never falls in FOMO — the trap is the walk TOWARD it).
export const TOWER_AT: V3 = [-14, 0, -20];   // corporate tower (day set, unused in FOMO)
export const COIN_AT: V3 = [14, 6, -16];     // glowing coin monument (night + dusk + S1 hook)
export const INVESTOR_HOME: V3 = [-2.5, 0, 6];
export const TRADER_HOME: V3 = [2.5, 0, 6];
export const BARRIER_AT: V3 = [-6, 0, -8];   // red barrier (S10): stands at 1.2 m as the LIMIT line
export const PEDESTAL_AT: V3 = [0, 0, 0];
export const GARDEN_TREE: V3 = [-13, 0, -7]; // moved out of the S10 sightline (was [-9,0,-2]: covered the investor in S10a)
export const FOREST_AT: V3 = [16, 0, 2];
export const CHAT_AT: V3 = [0.5, 2.0, 5.5];  // chat-bubble pictogram group (S3 only) — centred so the 2.0 m plane fits the S3a frame

/** trader's walk (S5): from his home (2.5,0,6) toward the coin (10,0,-6),
 *  t 20.03..24.70 s — the S5 cameras track this, cast.ts stages it too. */
export const traderWalk = (t: number): V3 => {
  const u = smooth((t - 20.03) / 4.67);
  return [2.5 + 7.5 * u, 0, 6 - 12 * u];
};

/** coin centre height: CONSTANT 6 m in FOMO (the temptation never falls). */
export const coinY = (_t: number) => 6;
/** coin drift: none in FOMO. */
export const coinFallK = (_t: number) => 0;
/** barrier bar height: CONSTANT 1.2 m in FOMO (the limit line stands, it never drops). */
export const barrierY = (_t: number) => 1.2;

// ---------------- shots ----------------
export type Light = "day" | "night" | "golden" | "dusk";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 190, light: "night" },    // hook: trader ECU + phone, chart hijau, "turun" -> flash
  { id: 2, a: 190, b: 345, light: "night" },  // two-shot: "Itu namanya FOMO."
  { id: 3, a: 345, b: 475, light: "night" },  // chat grup (piktogram gelembung) -> macro HP
  { id: 4, a: 475, b: 601, light: "night" },  // investor sendiri: "yang dipamerin cuma yang untung"
  { id: 5, a: 601, b: 741, light: "night" },  // trader berjalan ke koin (jebakan)
  { id: 6, a: 741, b: 904, light: "dusk" },   // KLIMAKS (B7 dusk/api): investor menahan trader di koin
  { id: 7, a: 904, b: 998, light: "golden" }, // pivot: "Begini, ada tiga langkah" + sertifikat
  { id: 8, a: 998, b: 1090, light: "golden" },// langkah 1: tulis dulu kenapa mau beli
  { id: 9, a: 1090, b: 1193, light: "golden" },// "Kalau alasannya cuma 'semua orang beli', berhenti."
  { id: 10, a: 1193, b: 1353, light: "golden" },// langkah 2: barrier merah = BATAS
  { id: 11, a: 1353, b: 1525, light: "night" },// langkah 3: tidur dulu semalam (bulan, high-angle)
  { id: 12, a: 1525, b: 1683, light: "golden" },// pagi: "pasar nggak ke mana-mana"
  { id: 13, a: 1683, b: 1772, light: "golden" },// P5a: trader tegang + koin (cara lama)
  { id: 14, a: 1772, b: 1925, light: "golden" },// P5b: trader tenang + sertifikat (cara baru) — framing SAMA
  { id: 15, a: 1925, b: TOTAL, light: "golden" },// CTA + crane-out, keduanya tertawa
];
/** white 4-frame flash at the end of "turun" (5.27 s, f158) — the crash moment */
export const FLASH_AT = 158;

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

// shot 1 (hook, night): ECU phone+face -> CUT CU face -> CUT wider, low-angle
const S1a = (f: number) => dolly([3.2, 1.9, 9.0], [2.5, 1.3, 6.0], pushK(f, 0, 0.003), { fov: 28 });
const S1b = (f: number) => dolly([2.5, 1.8, 10.5], [2.5, 1.7, 6], pushK(f, 63, 0.002), { fov: 34, roll: 0.03 }); // v1.3.1: push lebih pelan (S1b kini sampai f150, wajah tidak >~36%)
const S1c = (f: number) => dolly([4, 2.5, 14], [2.5, 1.5, 6], pushK(f, 150, 0.002), { fov: 40 }); // v1.3.1: cut f126 -> f150 — recoil f140-150 terjadi di CU S1b
// shot 2: two-shot, "Itu namanya FOMO." -> closer
const S2a = (f: number) => dolly([0, 2.6, 20], [0, 1.6, 6], pushK(f, 190, 0.0018), { fov: 46 });
const S2b = (f: number) => dolly([0, 2.4, 17], [0, 1.6, 6], pushK(f, 270, 0.002), { fov: 44 });
// shot 3: chat bubbles + phone (wide) -> macro phone
// S3a pulled back to z=18 so the 2.0 m chat plane fits whole in 9:16 (was z=13: plane cut at left edge)
const S3a = (f: number) => dolly([1.5, 2.6, 18], [1.5, 1.6, 5.8], pushK(f, 345, 0.002), { fov: 40 });
const S3b = (f: number) => dolly([3.8, 1.9, 9.5], [2.5, 1.25, 6.2], pushK(f, 410, 0.003), { fov: 30 });
// shot 4: investor alone MS -> CU
const S4a = (f: number) => dolly([-2.5, 2.2, 14], [-2.5, 1.5, 6], pushK(f, 475, 0.002), { fov: 38 });
const S4b = (f: number) => dolly([-2.5, 1.9, 10], [-2.5, 1.6, 6], pushK(f, 540, 0.002), { fov: 30 }); // v1.3: lebih dekat (wajah ~21% -> ~28%)
// shot 5: plaza wide to the coin -> TRACKING the trader walking to it
const S5a = (f: number) => dolly([-14, 6, 26], [2, 5, -10], pushK(f, 601, 0.0015), { fov: 44 });
const S5b = (f: number) => {
  const [x, , z] = traderWalk(f / FPS);
  return dolly([x + 5, 2.2, z + 7], [x, 1.4, z], pushK(f, 680, 0.002), { fov: 38 });
};
// shot 6 (dusk climax): hold-back two-shot, tense -> low-angle macro trader face
// (characters at (7,0,-1.5) + (10,0,-4): camera moved LEFT + fov 44 so the investor
// is NOT half-cut at the left edge — v1 S6a cut him at f750/f774)
const S6a = (f: number) => dolly([5.5, 2.6, 7], [8.0, 1.6, -2.5], pushK(f, 741, 0.002), { fov: 44, roll: 0.06 });
const S6b = (f: number) => dolly([8.5, 0.9, 2], [9.1, 1.9, -3.1], pushK(f, 820, 0.003), { fov: 26, roll: 0.08 }); // v1.3.1: look mengikuti Trader yang mundur ke (9.1,0,-3.1) — v1.3 look (10,1.9,-4) membingkai tembok pedestal
// shot 7: investor + certificate MS -> CU certificate
const S7a = (f: number) => dolly([-2.5, 2.2, 12], [-2.5, 1.5, 6], pushK(f, 904, 0.002), { fov: 38 });
const S7b = (f: number) => dolly([-1, 2.0, 9], [-2.5 + 1.3 * smooth((f - 935) / 45), 1.4, 6], pushK(f, 950, 0.002), { fov: 30 }); // v1.3.1: look MENGIKUTI Investor yang berjalan ke -1.2 — v1.3 look statis (-1.2) membingkai rumput kosong di f950-975
// shot 8: two-shot (step 1) -> CU trader nodding
// S8a raised to y=4.0 + look up so the near garden fence (z=16, 4 m ahead) falls
// BELOW the frame — v1 had its blurred post+rails crossing the bottom (f1000)
const S8a = (f: number) => dolly([0, 4.0, 20], [0, 2.6, 6], pushK(f, 998, 0.0018), { fov: 46 });
const S8b = (f: number) => dolly([2.5, 1.9, 9.5], [2.5, 1.45, 6], pushK(f, 1040, 0.002), { fov: 30 }); // v1.3: lebih dekat + lebih rendah (wajah + tangan + sertifikat satu frame)
// shot 9: trader stops, hand up MS -> CU face (relief)
const S9a = (f: number) => dolly([2.5, 2.2, 12], [2.5, 1.5, 6], pushK(f, 1090, 0.002), { fov: 38 });
const S9b = (f: number) => dolly([2.5, 1.9, 10], [2.5, 1.7, 6], pushK(f, 1140, 0.002), { fov: 30 });
// shot 10: barrier wide -> CU on the standing bar (the limit line)
// v1 S10a: trader at (-2.5,0,-2) was OUT of frame right + investor hidden behind
// the garden tree. Fix: trader moved to (-5,0,-2) (cast.ts), tree moved to
// (-13,0,-7), camera re-aimed at the (-10..-5) pair.
const S10a = (f: number) => dolly([-7.5, 3, 13], [-7.5, 1.5, -3], pushK(f, 1193, 0.002), { fov: 48 });
const S10b = (f: number) => dolly([-5, 1.9, 1.8], [-5.3, 1.5, -3], pushK(f, 1270, 0.002), { fov: 30 }); // v1.3.1: kamera 0.7 m lebih dekat (wajah ~19% -> ~21%)
// shot 11 (night, sleep): trader under the moon + clock -> closer
// v1 S11a was a steep dive from y=7: trader a dot, floor filled the frame, no
// moon/clock. Fix: medium high-angle (y=3.2) so the trader fills ~60% + the
// clock (moved to (1.8,3.2,2) in world.ts) reads top-left.
const S11a = (f: number) => dolly([3.5, 2.8, 12.5], [2.8, 1.5, 5], pushK(f, 1353, 0.0015), { fov: 32 }); // v1.3: lebih rendah + dekat (wajah lebih frontal; jam tetap di frame — cek probe)
const S11b = (f: number) => dolly([3.5, 2.7, 12], [2.7, 1.5, 5], pushK(f, 1440, 0.002), { fov: 32 });
// shot 12: trader relief in the golden garden -> wide garden
const S12a = (f: number) => dolly([2.5, 2.2, 14], [2.5, 1.5, 6], pushK(f, 1525, 0.002), { fov: 38 });
const S12b = (f: number) => dolly([12, 6, 24], [0, 2, 2], pushK(f, 1600, 0.0015), { fov: 46 });
// shot 13: P5a — trader tense + coin, CU (same framing as S14)
const S13a = (f: number) => dolly([0, 2.0, 9.5], [2.5, 1.6, 6], pushK(f, 1683, 0.002), { fov: 34 }); // v1.3: lebih dekat (wajah ~15% -> ~26%)
const S14a = (f: number) => dolly([0, 2.0, 9.5], [2.5, 1.6, 6], pushK(f, 1772, 0.002), { fov: 34 }); // v1.3: SAMA PERSIS dengan S13a (P5 pair)
// shot 15: two-shot -> crane-out wide
// S15a raised like S8a (same near-fence blur cross in v1 f1930)
const S15a = (f: number) => dolly([0, 4.0, 20], [0, 2.6, 6], pushK(f, 1925, 0.002), { fov: 46 });
const S15b = (f: number) => dolly([0, 8, 34], [0, 3, 0], pushK(f, 1970, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 63, cut: true, s: S1b }, // CUT to the face CU
    { f: 150, cut: true, s: S1c }, // CUT wider for the "turun" crash + flash (v1.3.1: f126 -> f150, recoil di CU dulu)
  ],
  2: [
    { f: 190, s: S2a },
    { f: 270, cut: true, s: S2b },
  ],
  3: [
    { f: 345, s: S3a }, // chat bubbles + phone
    { f: 410, cut: true, s: S3b }, // cut to the macro phone
  ],
  4: [
    { f: 475, s: S4a },
    { f: 540, cut: true, s: S4b },
  ],
  5: [
    { f: 601, s: S5a },
    { f: 680, cut: true, s: S5b }, // cut to the tracking shot
  ],
  6: [
    { f: 741, s: S6a }, // dusk hold-back
    { f: 820, cut: true, s: S6b }, // cut to the low-angle macro face
  ],
  7: [
    { f: 904, s: S7a },
    { f: 950, cut: true, s: S7b }, // cut to the certificate CU
  ],
  8: [
    { f: 998, s: S8a },
    { f: 1040, cut: true, s: S8b },
  ],
  9: [
    { f: 1090, s: S9a },
    { f: 1140, cut: true, s: S9b },
  ],
  10: [
    { f: 1193, s: S10a },
    { f: 1270, cut: true, s: S10b }, // cut to the barrier bar CU
  ],
  11: [
    { f: 1353, s: S11a }, // high-angle sleep
    { f: 1440, cut: true, s: S11b },
  ],
  12: [
    { f: 1525, s: S12a },
    { f: 1600, dur: 40, s: S12b }, // glide out to the wide garden
  ],
  13: [{ f: 1683, s: S13a }], // P5a (single framing by design — the pair is S13/S14)
  14: [{ f: 1772, s: S14a }], // P5b (same camera as S13)
  15: [
    { f: 1925, s: S15a },
    { f: 1970, dur: 55, s: S15b }, // crane-out to the end
  ],
};

// impact kicks (7-frame, sign flips every frame, decays to 0): "panik" (25.8 s,
// L6 — the trader panics at the coin) and "berhenti" (38.5 s, L9 — the stop).
// Times are EXACT from words-fomo.json (WordBoundary): panik 25.796, berhenti 38.514.
const KICKS: [number, number][] = [[25.8, 1.0], [38.5, 1.0]];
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

// ---------------- lens: depth of field + foreground framing ----------------
/** Lens blur per shot (thin lens). cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  Close-ups focus the eyes / the object (cInf 10-16); wides stay sharp (cInf 0-5). */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: () => [2.5, 1.5, 6] },    // ECU face
  { f: 63, cInf: 14, focus: () => [2.5, 1.7, 6] },   // CU face
  { f: 150, cInf: 10, focus: () => [2.5, 1.5, 6.5] },  // wider hook (v1.3: trader mundur ke z=6.9; v1.3.1: cut pindah ke f150)
  { f: 190, cInf: 10, focus: () => [0, 1.6, 6] },    // two-shot
  { f: 270, cInf: 12, focus: () => [0, 1.6, 6] },
  { f: 345, cInf: 10, focus: () => [1.5, 1.6, 5.8] }, // chat + phone
  { f: 410, cInf: 16, focus: () => [2.5, 1.25, 6.2] },// macro phone
  { f: 475, cInf: 12, focus: () => [-2.5, 1.5, 6] }, // investor MS
  { f: 540, cInf: 14, focus: () => [-2.5, 1.6, 4.4] }, // investor CU (v1.3: investor melangkah ke z=4.4)
  { f: 601, cInf: 5, focus: () => [2, 5, -10] },     // plaza wide
  { f: 680, cInf: 12, focus: (f) => { const [x, , z] = traderWalk(f / FPS); return [x, 1.4, z]; } }, // walking trader
  { f: 741, cInf: 12, focus: () => [8.5, 1.6, -2.5] }, // dusk hold-back
  { f: 820, cInf: 14, focus: () => [9.1, 1.9, -3.1] },  // low-angle macro face (v1.3.1: fokus mengikuti Trader yang mundur)
  { f: 904, cInf: 12, focus: () => [-2.5, 1.5, 6] }, // investor + certificate
  { f: 950, cInf: 14, focus: (f) => [-2.5 + 1.3 * smooth((f - 935) / 45), 1.4, 6] }, // certificate CU (v1.3.1: fokus MENGIKUTI Investor yang berjalan)
  { f: 998, cInf: 10, focus: () => [0, 1.6, 6] },    // two-shot step 1
  { f: 1040, cInf: 12, focus: () => [2.5, 1.5, 6] }, // trader menulis (v1.3: fokus di antara wajah + sertifikat)
  { f: 1090, cInf: 12, focus: () => [2.5, 1.5, 6] }, // trader stops
  { f: 1140, cInf: 14, focus: () => [2.5, 1.7, 6] }, // relief face CU
  { f: 1193, cInf: 8, focus: () => [-7, 2, -7] },    // barrier wide
  { f: 1270, cInf: 14, focus: () => [-5.2, 1.5, -3] }, // trader berhenti di garis (v1.3: fokus Trader, bar tetap terbaca di belakang)
  { f: 1353, cInf: 8, focus: () => [2.5, 0.5, 6] },  // high-angle sleep
  { f: 1440, cInf: 10, focus: () => [2.5, 1.0, 6] },
  { f: 1525, cInf: 12, focus: () => [2.5, 1.5, 6] }, // garden relief
  { f: 1600, dur: 40, cInf: 5, focus: () => [0, 2, 2] },
  { f: 1683, cInf: 12, focus: () => [2.5, 1.6, 6] }, // P5a
  { f: 1772, cInf: 12, focus: () => [2.5, 1.6, 6] }, // P5b
  { f: 1925, cInf: 10, focus: () => [0, 1.6, 6] },   // closing two-shot
  { f: 1970, dur: 55, cInf: 5, focus: () => [0, 3, 0] }, // crane-out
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

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts prop().
 *  They sit at 0.3-0.5 x the focus distance and cover 10-25 % of one frame edge, never a face.
 *  FOMO keeps NO foreground entry: the S12 bush geometry cannot work for the S12a
 *  camera (2.5,2.2,14)->(2.5,1.5,6) — in 9:16 a ground object 2-3 m ahead must sit
 *  within ~0.4 m of the axis, i.e. dead-centre over the trader's legs (v1 [4.5,0,10]
 *  and v1.1 [0.9,0,13.7] were both out of frame; the f1530 still is byte-identical
 *  in both versions). Foreground in this video comes from the garden fence in the
 *  S15b crane-out + the coin pedestal / barrier instead. */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
