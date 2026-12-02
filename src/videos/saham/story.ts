// Timeline of the Saham vs Kripto short (CeritaCuan #1, YT 6 style): 15 shots timed to
// the VO lines (voice-saham.wav 67.500 s, 142 words; line starts from
// voice-saham/lines-saham/durations.json — FINAL boundaries from words-saham.json).
// Continuous slow push-ins; big reframes are cuts; impacts are 7-frame kicks that
// flip sign every frame; no hand-held float. NO text/label anywhere in the video
// (facts are carried by images + pictograms); captions + disclaimer are burned in
// later, they are not part of this scene.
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
// Ground is y = 0 everywhere. Three sets share the central area and toggle by shot
// (only one visible at a time, so overlap is fine); the coin monument is also
// visible in S1 so the hook shows both worlds at once.
export const TOWER_AT: V3 = [-14, 0, -20];   // corporate tower (day), ~42 m tall
export const COIN_AT: V3 = [14, 6, -16];     // glowing coin monument (night + S1 hook)
export const INVESTOR_HOME: V3 = [-2.5, 0, 6]; // investor's spot in two-shots (P12: +-6 m
export const TRADER_HOME: V3 = [2.5, 0, 6];    // never fit a 9:16 frame — +-2.5 m does)
export const BARRIER_AT: V3 = [-6, 0, -8];   // red barrier (S8), drops like a gate
export const PEDESTAL_AT: V3 = [0, 0, 0];    // certificate + coin side by side (S14)
export const GARDEN_TREE: V3 = [-9, 0, -2]; // tended tree (golden garden, clear of the investor)
export const FOREST_AT: V3 = [16, 0, 2];     // wild forest centre (golden)

/** investor's walk (S2): from (-7,0) to (-11,-8) over t 4.89..10.02 s — the S2
 *  cameras track this, and cast.ts stages the walk from the same function. */
export const investorWalk = (t: number): V3 => {
  const u = smooth((t - 4.89) / 5.13);
  return [-7 - 4 * u, 0, 0 - 8 * u];
};

/** coin centre height over time (S7): rests at 6 m, flies up on "terbang", slams
 *  down on "jatuh" (~30.9 s), stays on the ground after. */
export const coinY = (t: number) => {
  if (t < 28.0) return 6;
  if (t < 30.0) return 6 + 4.5 * smooth((t - 28.0) / 2.0);   // rises to 10.5 m
  if (t < 30.6) return 10.5;
  if (t < 30.95) return 10.5 - 8.0 * easeOut((t - 30.6) / 0.35); // falls to the ground (centre 2.5 m, r 2.5)
  return 2.5;
};
/** coin drift during the fall: it topples forward off its pedestal onto the plaza */
export const coinFallK = (t: number) => clamp01((t - 30.6) / 0.35);
/** barrier bar height over time (S8): hangs at 7 m, drops on "dihentikan" (~36.4 s). */
export const barrierY = (t: number) => {
  if (t < 36.0) return 7;
  if (t < 36.4) return 7 - 5.8 * easeOut((t - 36.0) / 0.4);
  return 1.2;
};

// ---------------- shots ----------------
export type Light = "day" | "night" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 147, light: "day" },     // hook: two worlds — tower + investor | coin + trader
  { id: 2, a: 147, b: 301, light: "day" },   // investor walks to the tower, CU certificate
  { id: 3, a: 301, b: 432, light: "day" },   // shield above the tower, investor calm below
  { id: 4, a: 432, b: 553, light: "night" }, // night city, glowing coin, trader with phone
  { id: 5, a: 553, b: 719, light: "night" }, // network of glowing node cubes
  { id: 6, a: 719, b: 839, light: "night" }, // moon + stars; trader buys at night, macro phone
  { id: 7, a: 839, b: 974, light: "night" }, // coin flies up then slams down; happy -> scared
  { id: 8, a: 974, b: 1130, light: "day" },  // red barrier drops like a gate; investor calm
  { id: 9, a: 1130, b: 1194, light: "day" }, // "mana yang lebih baik?" — both, same framing
  { id: 10, a: 1194, b: 1304, light: "golden" }, // golden garden, investor in the sunset
  { id: 11, a: 1304, b: 1505, light: "golden" }, // fenced garden -> pan to the wild forest
  { id: 12, a: 1505, b: 1654, light: "golden" }, // P5 pair: same framing, calm vs tense
  { id: 13, a: 1654, b: 1774, light: "day" }, // trader puts the phone away, investor nods
  { id: 14, a: 1774, b: 1918, light: "day" }, // certificate + coin side by side
  { id: 15, a: 1918, b: TOTAL, light: "day" }, // crane-out wide, both waving/laughing
];
/** white 4-frame flash at the end of the hook (~4.3 s) */
export const FLASH_AT = 129;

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

// shot 1 (hook, two worlds): establishing wide (tower + coin + both, fov 50 so the
// 28 m span fits 9:16) -> CUT to investor MS -> CUT to trader MS, low-angle
const S1a = (f: number) => dolly([0, 10, 55], [0, 10, -12], pushK(f, 0, 0.002), { fov: 50 });
const S1b = (f: number) => dolly([-2.5, 2.2, 14], [-2.5, 1.5, 6], pushK(f, 30, 0.002), { fov: 38 });
const S1c = (f: number) => dolly([2.5, 1.0, 14], [2.5, 2.0, 6], pushK(f, 72, 0.003), { fov: 38, roll: 0.04 });
// shot 2: investor walks to the tower (side view TRACKING him) -> CU certificate in hand
const S2a = (f: number) => {
  const [x, , z] = investorWalk(f / FPS);
  return dolly([x + 6, 2.2, z + 8], [x, 1.4, z], pushK(f, 147, 0.002), { fov: 40 });
};
const S2b = (f: number) => {
  const [x, , z] = investorWalk(f / FPS);
  return dolly([x + 3, 2.0, z + 5], [x, 1.3, z], pushK(f, 237, 0.002), { fov: 30 });
};
// shot 3: investor + tower base, shield entering at the top -> tilt up to the shield CU
const S3a = (f: number) => dolly([-4, 2, 20], [-12, 8, -16], pushK(f, 301, 0.002), { fov: 44 });
const S3b = (f: number) => dolly([-14, 22, 6], [-14, 26, -13], pushK(f, 333, 0.002), { fov: 36 });
// shot 4: night city wide -> MS trader with phone
const S4a = (f: number) => dolly([20, 8, 30], [4, 6, -14], pushK(f, 432, 0.002), { fov: 46 });
const S4b = (f: number) => dolly([6, 2.5, 14], [2.5, 1.6, 6], pushK(f, 497, 0.002), { fov: 38 });
// shot 5: node network wide -> MS trader looking at his phone
const S5a = (f: number) => dolly([-14, 6, 26], [2, 5, -10], pushK(f, 553, 0.002), { fov: 44 });
const S5b = (f: number) => dolly([5, 2.2, 12], [2.5, 1.4, 6], pushK(f, 620, 0.002), { fov: 36 });
// shot 6: macro phone -> wide night (moon + stars)
const S6a = (f: number) => dolly([3.8, 1.9, 9.5], [2.5, 1.25, 6.2], pushK(f, 719, 0.003), { fov: 30 });
const S6b = (f: number) => dolly([16, 7, 30], [2, 5, -10], pushK(f, 754, 0.002), { fov: 46 });
// shot 7: trader under the coin monument (coin flies up, slams down beside him)
const S7a = (f: number) => dolly([10, 2.6, 6], [11, 2.5, -9], pushK(f, 839, 0.002), { fov: 44 });
const S7b = (f: number) => dolly([10, 2.4, 4], [11, 2.2, -9], pushK(f, 900, 0.0025), { fov: 44, roll: 0.03 });
// shot 8: barrier + investor beside it, wide -> CU on the dropped bar
const S8a = (f: number) => dolly([-7, 3, 14], [-7, 2, -7], pushK(f, 974, 0.002), { fov: 48 });
const S8b = (f: number) => dolly([-6, 2.5, 13], [-6, 1.5, -8], pushK(f, 1039, 0.002), { fov: 34 });
// shot 9: two-shot, question beat (one framing, slow push-in) — camera pulled back
// so BOTH fit 9:16 (half-width 3.3 m at 14 m, characters at +-2.5 m)
const S9a = (f: number) => dolly([0, 2.6, 20], [0, 1.6, 6], pushK(f, 1130, 0.0018), { fov: 46 });
// shot 10: golden garden, investor in the sunset -> wide garden
const S10a = (f: number) => dolly([0, 2.2, 12], [-4, 1.6, 2], pushK(f, 1194, 0.002), { fov: 38 });
const S10b = (f: number) => dolly([12, 6, 24], [0, 2, 2], pushK(f, 1250, 0.0015), { fov: 46 });
// shot 11: fenced garden wide -> slow pan to the wild forest (camera pulled south
// so it looks AT the forest wall instead of standing inside it)
const S11a = (f: number) => dolly([-10, 5, 22], [-2, 2, 0], pushK(f, 1304, 0.0015), { fov: 44 });
const S11b = (f: number) => dolly([14, 7, 30], [14, 3, 2], pushK(f, 1400, 0.0015), { fov: 44 });
// shot 12: P5 pair — SAME camera position for both halves, subject mirrored
const S12a = (f: number) => dolly([0, 2.2, 12], [-2.5, 1.6, 6], pushK(f, 1505, 0.002), { fov: 38 });
const S12b = (f: number) => dolly([0, 2.2, 12], [2.5, 1.6, 6], pushK(f, 1580, 0.002), { fov: 38 });
// shot 13: two-shot -> closer (trader puts phone away, investor nods)
const S13a = (f: number) => dolly([0, 2.6, 20], [0, 1.6, 6], pushK(f, 1654, 0.002), { fov: 46 });
const S13b = (f: number) => dolly([0, 2.4, 17], [0, 1.6, 6], pushK(f, 1700, 0.002), { fov: 44 });
// shot 14: certificate + coin on the pedestal, MS -> CU (look centred between the props)
const S14a = (f: number) => dolly([4, 3, 14], [0, 1.5, 0], pushK(f, 1774, 0.002), { fov: 42 });
const S14b = (f: number) => dolly([2, 2, 10], [-0.2, 1.2, 0], pushK(f, 1850, 0.002), { fov: 34 });
// shot 15: two-shot -> crane-out wide
const S15a = (f: number) => dolly([0, 2.6, 20], [0, 1.6, 6], pushK(f, 1918, 0.002), { fov: 46 });
const S15b = (f: number) => dolly([0, 8, 34], [0, 3, 0], pushK(f, 1970, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 30, cut: true, s: S1b }, // CUT to the investor MS (hook: 3 framings, ~1.5 s each)
    { f: 72, cut: true, s: S1c }, // CUT to the trader MS, low-angle
  ],
  2: [
    { f: 147, s: S2a },
    { f: 237, cut: true, s: S2b }, // cut to the certificate CU
  ],
  3: [
    { f: 301, s: S3a },
    { f: 333, dur: 40, s: S3b }, // glide up to the shield
  ],
  4: [
    { f: 432, s: S4a },
    { f: 497, cut: true, s: S4b }, // cut to the trader MS
  ],
  5: [
    { f: 553, s: S5a },
    { f: 620, dur: 40, s: S5b }, // glide in on the trader
  ],
  6: [
    { f: 719, s: S6a }, // macro phone
    { f: 754, cut: true, s: S6b }, // cut to the wide night
  ],
  7: [
    { f: 839, s: S7a },
    { f: 900, dur: 30, s: S7b }, // push in as the coin falls
  ],
  8: [
    { f: 974, s: S8a },
    { f: 1039, cut: true, s: S8b }, // cut to the barrier CU
  ],
  9: [{ f: 1130, s: S9a }],
  10: [
    { f: 1194, s: S10a },
    { f: 1250, dur: 40, s: S10b }, // glide out to the wide garden
  ],
  11: [
    { f: 1304, s: S11a },
    { f: 1400, dur: 60, s: S11b }, // slow pan garden -> forest
  ],
  12: [
    { f: 1505, s: S12a }, // investor, calm, certificate
    { f: 1580, cut: true, s: S12b }, // trader, tense, coin — same camera position
  ],
  13: [
    { f: 1654, s: S13a },
    { f: 1700, dur: 30, s: S13b },
  ],
  14: [
    { f: 1774, s: S14a },
    { f: 1850, dur: 40, s: S14b }, // glide in on the two props
  ],
  15: [
    { f: 1918, s: S15a },
    { f: 1970, dur: 55, s: S15b }, // crane-out to the end
  ],
};

// impact kicks (7-frame, sign flips every frame, decays to 0): the coin slam
// (~30.9 s, on "jatuh") and the barrier drop (~36.4 s, on "dihentikan").
// Times are estimates from the line starts — refine from words-saham.json.
const KICKS: [number, number][] = [[30.9, 1.2], [36.4, 1.0]];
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
  { f: 0, cInf: 10, focus: () => [0, 10, -12] },   // hook wide: tower + coin sharp, city soft
  { f: 30, dur: 42, cInf: 12, focus: () => [-2.5, 1.5, 6] }, // investor MS (eyes)
  { f: 72, dur: 32, cInf: 12, focus: () => [2.5, 1.8, 6] }, // trader MS, low-angle
  { f: 147, cInf: 8, focus: (f) => { const [x, , z] = investorWalk(f / FPS); return [x, 1.4, z]; } }, // investor walking
  { f: 237, cInf: 14, focus: (f) => { const [x, , z] = investorWalk(f / FPS); return [x, 1.3, z]; } }, // certificate CU
  { f: 301, cInf: 8, focus: () => [-12, 8, -16] }, // investor + tower base
  { f: 333, dur: 40, cInf: 14, focus: () => [-14, 26, -13] }, // shield CU (focus ON the shield plane)
  { f: 432, cInf: 5, focus: () => [4, 6, -14] }, // night wide, mild
  { f: 497, cInf: 12, focus: () => [2.5, 1.6, 6] }, // trader MS (eyes)
  { f: 553, cInf: 6, focus: () => [2, 5, -10] }, // node network
  { f: 620, dur: 40, cInf: 12, focus: () => [2.5, 1.4, 6] },
  { f: 719, cInf: 16, focus: () => [2.5, 1.25, 6.2] }, // macro phone
  { f: 754, cInf: 0 }, // wide night, sharp
  { f: 839, cInf: 12, focus: () => [11, 2.5, -9] }, // trader + coin monument
  { f: 900, dur: 30, cInf: 14, focus: () => [11, 2.2, -9] },
  { f: 974, cInf: 8, focus: () => [-7, 2, -7] }, // barrier wide
  { f: 1039, cInf: 14, focus: () => [-6, 1.5, -8] }, // barrier CU
  { f: 1130, cInf: 10, focus: () => [0, 1.6, 6] }, // question two-shot
  { f: 1194, cInf: 12, focus: () => [-4, 1.6, 2] }, // garden investor
  { f: 1250, dur: 40, cInf: 5, focus: () => [0, 2, 2] },
  { f: 1304, cInf: 5, focus: () => [-2, 2, 0] }, // garden wide
  { f: 1400, dur: 60, cInf: 5, focus: () => [14, 3, 0] }, // forest pan
  { f: 1505, cInf: 12, focus: () => [-2.5, 1.6, 6] }, // P5 investor
  { f: 1580, cInf: 12, focus: () => [2.5, 1.6, 6] }, // P5 trader
  { f: 1654, cInf: 10, focus: () => [0, 1.6, 6] }, // two-shot
  { f: 1700, dur: 30, cInf: 12, focus: () => [0, 1.6, 6] },
  { f: 1774, cInf: 10, focus: () => [0, 1.5, 0] }, // pedestal MS
  { f: 1850, dur: 40, cInf: 14, focus: () => [-0.2, 1.2, 0] }, // props CU
  { f: 1918, cInf: 10, focus: () => [0, 1.6, 6] }, // closing two-shot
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
 *  They sit at 0.3-0.5 x the focus distance and cover 10-25 % of one frame edge, never a face. */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  // hook (S1a wide): a bush in the bottom-right foreground, on the camera axis
  { a: 0, b: 147, kit: "plant_bushDetailed", pos: [5, 0, 32], s: 1.4, yaw: 0.4 },
  // night city (S4a wide): a lantern post in the bottom-left foreground
  { a: 432, b: 553, kit: "lantern", pos: [12, 0, 14], s: 2.2, yaw: 0 },
  // golden garden (S10a): a bush in the bottom-left foreground
  { a: 1194, b: 1304, kit: "plant_bushDetailed", pos: [-2, 0, 8], s: 1.2, yaw: 0.7 },
];
