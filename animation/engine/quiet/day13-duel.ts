// Day 13 remake: the ONE-ON-ONE in the enemy trench (3.75 s = 2 bars, 128 BPM, one beat = 0.469 s). Pure motion on Rig 2.
//  beat 1 (0.47) he chops down, our man BLOCKS   2 (0.94) driven back, SLAMMED into the bags   3 (1.41) he strikes, our man DUCKS, wood splits
//  cut (1.875)   beat 5 (2.34) a FIST in the belly   6 (2.81) the rifle BUTT comes up under the jaw   7-8 he goes down; our man stands over him, breathing
// Feet follow stepped paths (planted between steps), hands are solved onto the rifles, so nothing slides or stretches.
import { Clip, ik, Key, Pose, Pt, sample, shoeDrop, Solved, solvePose, UPPER, FORE } from "./rig2";
const RAD = Math.PI / 180, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const BEAT = 1.875 / 4, CUT = 1.875, DUEL_S = 3.75, WX = 360, WALL = -222;
/** hits: [time, hit-stop seconds, camera shake px, kind] */
export const HITS: [number, number, number, "steel" | "wall" | "wood" | "fist" | "butt"][] = [[BEAT, 0.05, 12, "steel"], [2 * BEAT, 0.05, 20, "wall"], [3 * BEAT, 0.05, 14, "wood"], [5 * BEAT, 0.067, 16, "fist"], [6 * BEAT, 0.1, 30, "butt"]];
/** story time: freezes for a few frames on each hit, then catches up before the next beat */
export const story = (t: number) => { let lag = 0; for (const [a, h] of HITS) if (t > a) lag += t < a + h ? t - a : h * (1 - sm((t - a - h) / 0.33)); return t - lag; };
export type Step = { t0: number; t1: number; x: number; a0?: number; a1?: number };       // planted at x from t0 to t1; shoe angle a0 -> a1 (heel up +)
export const foot = (S: Step[], t: number): { at: Pt; a: number } => {
  for (let i = 0; i < S.length; i++) { const s = S[i], n = S[i + 1];
    if (t <= s.t1 || !n) return { at: [s.x, 0], a: lerp(s.a0 ?? 0, s.a1 ?? 0, sm((t - s.t0) / (s.t1 - s.t0))) };
    if (t < n.t0) { const u = (t - s.t1) / (n.t0 - s.t1), k = sm(u), d = Math.abs(n.x - s.x), a = lerp(s.a1 ?? 0, n.a0 ?? 0, k) + 16 * Math.sin(Math.PI * u); return { at: [lerp(s.x, n.x, k), -Math.sin(Math.PI * u) * Math.min(34, 8 + d * 0.16)], a }; } }
  return { at: [S[0].x, 0], a: 0 };
};
export type RK = { t: number; x: number; y: number; r: number; hard?: boolean };
export const rifleClip = (K: RK[]): Clip => ({ keys: K.map((k) => ({ t: k.t, x: k.x, y: k.y, hips: k.r, hard: k.hard ? ["x", "y", "hips"] : undefined }) as Key), contacts: [] });
export const rot = (p: Pt, r: number): Pt => [p[0] * Math.cos(r * RAD) - p[1] * Math.sin(r * RAD), p[0] * Math.sin(r * RAD) + p[1] * Math.cos(r * RAD)];
export type Gun = { x: number; y: number; r: number };
export type Fighter = { rig: Solved; gun: Gun; reach: number; free: boolean };
const GRIP_B: Pt = [69, -4], LOW: Pt[] = [[-106, 28], [38, 31], [202, -6]];
export const rest = (r: number) => -Math.max(...LOW.map((p) => rot(p, r)[1]));

/* ---------- our man (faces +x; world = local) ---------- */
const S: Key[] = [
  { t: 0, x: 4, y: -200, hips: 6, chest: 8, neck: -8 },
  { t: 0.28, x: 8, y: -192, hips: 2, chest: 4, neck: -12 },
  { t: BEAT, x: 0, y: -186, hips: -3, chest: 2, neck: -10, hard: ["y"] },
  { t: 0.56, x: -10, y: -172, hips: -6, chest: 6, neck: -4 },
  { t: 0.74, x: -66, y: -182, hips: -8, chest: 0, neck: 2 },
  { t: 2 * BEAT, x: -128, y: -190, hips: -8, chest: -8, neck: 8, hard: ["x", "chest"] },
  { t: 1.0, x: -126, y: -186, hips: -8, chest: -11, neck: -16, hard: ["neck"] },
  { t: 1.14, x: -122, y: -184, hips: -4, chest: 0, neck: -4 },
  { t: 1.24, x: -120, y: -176, hips: 4, chest: 6, neck: -6 },
  { t: 1.38, x: -108, y: -122, hips: 34, chest: 26, neck: -12 },
  { t: 1.6, x: -106, y: -116, hips: 35, chest: 25, neck: -14 },
  { t: CUT, x: -106, y: -120, hips: 32, chest: 24, neck: -20 },
  { t: 2.12, x: -112, y: -132, hips: 20, chest: 4, neck: -14 },
  { t: 5 * BEAT, x: -16, y: -176, hips: 24, chest: 18, neck: -16, hard: ["x", "chest"] },
  { t: 2.44, x: -10, y: -176, hips: 24, chest: 16, neck: -14 },
  { t: 2.64, x: -30, y: -162, hips: 12, chest: -4, neck: -4 },
  { t: 6 * BEAT, x: -8, y: -198, hips: 12, chest: 14, neck: -8, hard: ["y", "chest"] },
  { t: 2.94, x: 8, y: -208, hips: 8, chest: 2, neck: -2 },
  { t: 3.2, x: 14, y: -205, hips: 10, chest: 14, neck: 6 },
  { t: 3.42, x: 16, y: -207, hips: 8, chest: 4, neck: 4 }, { t: 3.62, x: 16, y: -205, hips: 9, chest: 12, neck: 8 }, { t: 3.9, x: 16, y: -207, hips: 7, chest: 4, neck: 0 },
];
const S_F: Step[] = [{ t0: -1, t1: 0.56, x: 66 }, { t0: 0.72, t1: 2.14, x: -46 }, { t0: 2.32, t1: 9, x: 56 }];
const S_B: Step[] = [{ t0: -1, t1: 0.44, x: -76, a0: 14, a1: 6 }, { t0: 0.6, t1: 2.44, x: -178, a0: 0, a1: 34 }, { t0: 2.62, t1: 9, x: -82, a0: 0, a1: 16 }];
const S_G = rifleClip([
  { t: 0, x: 66, y: 44, r: -26 }, { t: 0.24, x: 72, y: 24, r: -40 }, { t: BEAT, x: 94, y: -18, r: -58, hard: true }, { t: 0.56, x: 76, y: 4, r: -68 }, { t: 2 * BEAT, x: 72, y: 2, r: -70 },
  { t: 1.16, x: 82, y: 6, r: -62 }, { t: 1.38, x: 80, y: 46, r: 12 }, { t: CUT, x: 76, y: 46, r: 8 }, { t: 2.12, x: 40, y: 72, r: -22 }, { t: 5 * BEAT, x: 26, y: 78, r: -34 },
  { t: 2.46, x: 24, y: 72, r: -44 }, { t: 2.62, x: 66, y: 74, r: -84 }, { t: 2.72, x: 86, y: 58, r: -136 }, { t: 6 * BEAT, x: 48, y: 22, r: -206, hard: true }, { t: 2.95, x: 66, y: -34, r: -232 }, { t: 3.02, x: 68, y: -30, r: -236 }, { t: 3.3, x: 62, y: 42, r: -286 }, { t: 3.56, x: 60, y: 62, r: -334 }, { t: 3.9, x: 62, y: 60, r: -342 }]);
/** back fist, relative to the shoulder (only between letting go of the rifle and taking it back) */
const S_FIST = rifleClip([{ t: 1.9, x: 120, y: 60, r: 0 }, { t: 2.12, x: -34, y: 62, r: 0 }, { t: 5 * BEAT, x: 146, y: 40, r: 0, hard: true }, { t: 2.42, x: 144, y: 42, r: 0 }, { t: 2.6, x: 60, y: 40, r: 0 }]);

/* ---------- the enemy (own space faces +x; world x = WX - local) ---------- */
const E: Key[] = [
  { t: 0, x: -66, y: -204, hips: 2, chest: -4, neck: 2 },
  { t: 0.26, x: -36, y: -206, hips: -8, chest: -14, neck: 8 },
  { t: BEAT, x: 28, y: -188, hips: 16, chest: 16, neck: -12, hard: ["x", "chest"] },
  { t: 0.56, x: 40, y: -184, hips: 18, chest: 14, neck: -12 },
  { t: 0.74, x: 104, y: -190, hips: 20, chest: 8, neck: -10 },
  { t: 2 * BEAT, x: 160, y: -192, hips: 18, chest: 12, neck: -12, hard: ["x"] },
  { t: 1.02, x: 156, y: -192, hips: 15, chest: 10, neck: -10 },
  { t: 1.2, x: 126, y: -200, hips: -2, chest: -10, neck: 6 },
  { t: 3 * BEAT, x: 176, y: -192, hips: 20, chest: 18, neck: -16, hard: ["x", "chest"] },
  { t: 1.6, x: 170, y: -194, hips: 16, chest: 8, neck: -8 }, { t: 1.74, x: 160, y: -194, hips: 10, chest: 4, neck: 4 }, { t: 1.86, x: 166, y: -194, hips: 13, chest: 7, neck: 6 },
  { t: 2.1, x: 116, y: -200, hips: 4, chest: -2, neck: 12 },
  { t: 5 * BEAT, x: 108, y: -200, hips: 6, chest: 0, neck: 8, hard: ["x", "hips", "chest", "neck"] },
  { t: 2.42, x: 62, y: -194, hips: 20, chest: 22, neck: 14 },
  { t: 2.6, x: 62, y: -186, hips: 20, chest: 24, neck: 10 },
  { t: 6 * BEAT, x: 66, y: -190, hips: 18, chest: 22, neck: 6, hard: ["neck", "chest", "hips"] },
  // jaw first, then chest, then hips; the feet are the last to know
  { t: 2.88, x: 56, y: -196, hips: 6, chest: -8, neck: -34, shF: 40, elF: 40, shB: 30, elB: 40 },
  { t: 2.99, x: 26, y: -190, hips: -16, chest: -24, neck: -26, shF: 74, elF: 34, shB: 88, elB: 26 },
  { t: 3.12, x: -30, y: -126, hips: -36, chest: -8, neck: 2, shF: 102, elF: 26, shB: 120, elB: 20, hpF: 40, knF: 50, ftF: 4, hpB: 46, knB: 66, ftB: 4 },
  { t: 3.25, x: -68, y: -28, hips: -48, chest: 8, neck: 16, shF: 84, elF: 22, shB: 130, elB: 16, hpF: 60, knF: 56, ftF: 10, hpB: 66, knB: 80, ftB: 10, hard: ["y"] },
  { t: 3.36, x: -80, y: -29, hips: -87, chest: 3, neck: 10, shF: 58, elF: 18, shB: 152, elB: 12, hpF: 54, knF: 36, ftF: 16, hpB: 68, knB: 76, ftB: 12, hard: ["hips"] },
  { t: 3.42, y: -36, hips: -84, chest: 6, neck: 6 },
  { t: 3.5, x: -84, y: -28, hips: -88, chest: 5, neck: 12, shF: 8, elF: 6, shB: 190, elB: 4, hpF: 36, knF: 24, ftF: 12, hpB: 52, knB: 92, ftB: 0, hard: ["y", "shF", "shB"] },
  { t: 3.62, x: -85, y: -28, hips: -88, chest: 5, neck: 8, shF: 3, elF: 3, shB: 192, elB: 2, hpF: 6, knF: 9, ftF: 6, hpB: 46, knB: 92, ftB: 0, hard: ["hpF"] },
  { t: 3.9, x: -85, y: -28, hips: -88, chest: 5, neck: 8, shF: 2, elF: 2, shB: 192, elB: 2, hpF: 9, knF: 12, ftF: 6, hpB: 46, knB: 92, ftB: 0 },
];
const E_F: Step[] = [{ t0: -1, t1: 0.2, x: 0 }, { t0: 0.42, t1: 0.7, x: 104 }, { t0: 0.88, t1: 1.94, x: 226 }, { t0: 2.1, t1: 2.44, x: 172 }, { t0: 2.6, t1: 9, x: 122 }];
const E_B: Step[] = [{ t0: -1, t1: 0.5, x: -130, a0: 10, a1: 34 }, { t0: 0.7, t1: 1.1, x: 40, a0: 0, a1: 20 }, { t0: 1.24, t1: 2.04, x: 78, a0: 0, a1: 10 }, { t0: 2.2, t1: 2.4, x: 30 }, { t0: 2.54, t1: 9, x: -20 }];
const E_G = rifleClip([
  { t: 0, x: 60, y: -24, r: -70 }, { t: 0.26, x: 52, y: -70, r: -112 }, { t: BEAT, x: 120, y: -46, r: -46, hard: true }, { t: 0.58, x: 104, y: -24, r: -54 }, { t: 2 * BEAT, x: 98, y: -22, r: -56 }, { t: 1.02, x: 96, y: -18, r: -50 },
  { t: 1.2, x: 40, y: -8, r: -10 }, { t: 3 * BEAT, x: 128, y: -54, r: -4, hard: true }, { t: 1.62, x: 130, y: -48, r: -6 }, { t: 1.74, x: 124, y: -52, r: 2 }, { t: 1.86, x: 128, y: -50, r: -7 }, { t: 2.1, x: 76, y: 8, r: -20 }, { t: 5 * BEAT, x: 72, y: 22, r: -24 }, { t: 2.5, x: 72, y: 40, r: 0 }]);
const E_DROP = 5 * BEAT + 0.05;

export const fighter = (keys: Key[], F: Step[], B: Step[], gun: Clip, t: number, o: { fist?: boolean; drop?: number; fall?: number; hands?: "pose"; land?: number }): Fighter => {
  const p = sample({ keys, contacts: [] }, t), fF = foot(F, t), fB = foot(B, t), off = o.fall ?? 99;
  const C: Clip["contacts"] = ([["footF", fF], ["footB", fB]] as const).map(([limb, f]) => ({ limb, t0: o.land ?? -9, t1: off, at: f.at, in: o.land === undefined ? undefined : 0.07, out: 0.2, a: () => f.a }));
  let rig = solvePose({ ...p }, C, t); const sh = rig.shoulder, g = sample(gun, t);
  const G: Gun = { x: sh[0] + g.x, y: sh[1] + g.y, r: g.hips }, free = o.drop !== undefined && t >= o.drop;
  let reach = 0; const q: Pose = { ...rig.pose };
  const set = (s: "F" | "B", at: Pt, w = 1) => { reach = Math.max(reach, w === 1 ? Math.hypot(at[0] - sh[0], at[1] - sh[1]) - (UPPER + FORE) : 0); const r = ik(sh, at, UPPER, FORE, 1); q[`sh${s}`] = lerp(q[`sh${s}`], r.up + rig.chestAng, w); q[`el${s}`] = lerp(q[`el${s}`], r.bend, w); };
  // the second hand slides along the rifle: as far forward as the arm really reaches
  let gr = GRIP_B[0], at: Pt = [0, 0]; for (; gr > -74; gr -= 1) { const b = rot([gr, -4], G.r); at = [G.x + b[0], G.y + b[1]]; if (Math.hypot(at[0] - sh[0], at[1] - sh[1]) < UPPER + FORE - 3) break; }
  if (!free) {
    set("F", [G.x, G.y]);
    if (o.fist && t > 1.9 && t < 2.66) { const h = sample(S_FIST, t), k = sm((t - 1.9) / 0.14) * (1 - sm((t - 2.46) / 0.18)); at = [lerp(at[0], sh[0] + h.x, k), lerp(at[1], sh[1] + h.y, k)]; }
    if (o.fist && t > 2.88) { const k = sm((t - 2.88) / 0.16) * (1 - sm((t - 3.34) / 0.24)); at = [lerp(at[0], sh[0] + 34, k), lerp(at[1], sh[1] + 118, k)]; }
    set("B", at);
  } else if (o.hands === "pose") { // the hands leave the rifle and join the pose's own arms
    const k = 1 - sm((t - o.drop!) / 0.12); if (k > 0) { set("F", [G.x, G.y], k); set("B", at, k); }
  } else { // he lets go: both hands go to his belly, then the fall takes over
    const k = 1 - sm((t - 6 * BEAT) / 0.1), h = sm((t - E_DROP) / 0.16), m = rig.spine(70).p;
    if (k > 0) { set("F", [lerp(G.x, m[0] + 34, h), lerp(G.y, m[1] + 4, h)], k); set("B", [lerp(at[0], m[0] + 30, h), lerp(at[1], m[1] - 22, h)], k); }
  }
  rig = solvePose(q, C, t); return { rig, gun: G, reach, free };
};
export const ours = (t: number) => fighter(S, S_F, S_B, S_G, t, { fist: true });
export const enemy = (t: number): Fighter => {
  const f = fighter(E, E_F, E_B, E_G, t, { drop: E_DROP, fall: 3.0 });
  if (t >= E_DROP) { const h = fighter(E, E_F, E_B, E_G, E_DROP - 1e-4, { drop: E_DROP }).gun, u = t - E_DROP, T: [number, number][] = [[0, h.r], [0.2, 16], [0.36, 26], [0.45, -1.2], [0.5, 5], [0.55, -1.2]];
    let r = -1.2; for (let i = 1; i < T.length; i++) if (u <= T[i][0]) { r = lerp(T[i - 1][1], T[i][1], (u - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); break; }
    f.gun = { x: h.x + 60 * Math.min(u, 0.42), y: Math.min(h.y - 60 * u + 1375 * u * u, rest(r)), r }; }
  return f;
};
export const clear = shoeDrop;
