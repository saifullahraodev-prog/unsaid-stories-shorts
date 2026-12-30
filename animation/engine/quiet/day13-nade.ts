// Day 13 remake, montage bar 3: the grenade (1.875 s = 4 beats). Pure motion on Rig 2.
//  0 pinned: the machine gun chews his sandbags   0.15 he pulls the pin   0.34 up and wound back   1 (0.47) THROW, hip-chest-arm
//  0.75 back down, hands on his helmet   2.5 (1.17) it clinks onto the nest wall, the gun stops, the crew sees it   3 (1.41) it BLOWS   1.65 he looks up
import { Clip, Key, Pt, sample, Solved, solvePose } from "./rig2";
import { BEAT, Fighter, foot, rifleClip, RK, Step } from "./day13-duel";
export const NADE_S = 1.875, PIN = 0.15, THROW = BEAT, CLINK = 2.5 * BEAT, BOOM = 3 * BEAT, STOPS = CLINK + 0.03, HOLD = 0.06;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
export const storyN = (t: number) => t - (t > BOOM ? (t < BOOM + HOLD ? t - BOOM : HOLD * (1 - sm((t - BOOM - HOLD) / 0.3))) : 0);
export type P2 = { x: number; y: number; s: number; flip?: boolean };
export const PT: P2 = { x: -212, y: 210, s: 0.95 }, NEST: P2 = { x: 372, y: -262, s: 0.54 }, G1: P2 = { x: 432, y: -262, s: 0.54, flip: true }, G2: P2 = { x: 522, y: -266, s: 0.54, flip: true };
export const at = (p: P2, q: Pt): Pt => [p.x + (p.flip ? -1 : 1) * q[0] * p.s, p.y + q[1] * p.s];
/** a man whose hands follow points given relative to his shoulder (w = how much they do) */
const body = (keys: Key[], F: Step[], B: Step[], t: number, hF: (sh: Pt) => [Pt, number], hB: (sh: Pt) => [Pt, number], off = 99): Solved => {
  const p = sample({ keys, contacts: [] }, t), fF = foot(F, t), fB = foot(B, t);
  const C: Clip["contacts"] = ([["footF", fF], ["footB", fB]] as const).map(([limb, f]) => ({ limb, t0: -9, t1: off, at: f.at, out: 0.12, a: () => f.a }));
  const sh = solvePose({ ...p }, C, t).shoulder;
  for (const [limb, h] of [["handF", hF], ["handB", hB]] as const) { const [q, w] = h(sh); if (w >= 1) C.push({ limb, t0: -9, t1: 99, at: q }); else if (w > 0) C.push({ limb, t0: t + 1, t1: t + 2, in: 1 / (1 - invSm(w)), at: q }); }
  return solvePose(p, C, t);
};
const invSm = (w: number) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (m * m * (3 - 2 * m) < w) a = m; else b = m; } return (a + b) / 2; };
const rel = (c: Clip, t: number) => (sh: Pt): [Pt, number] => { const g = sample(c, t); return [[sh[0] + g.x, sh[1] + g.y], 1]; };
/* ---------- the thrower ---------- */
const LOW = { y: -146, hips: 34, chest: 18, neck: -14 };
const T: Key[] = [{ t: -0.1, x: 0, ...LOW }, { t: 0.1, x: -3, ...LOW, y: -141 }, { t: PIN, x: -2, ...LOW, neck: -8 }, { t: 0.22, x: -2, y: -158, hips: 34, chest: 16, neck: -14 },
  { t: 0.36, x: -34, y: -192, hips: -14, chest: -20, neck: 14 }, { t: 0.4, x: -34, y: -194, hips: -12, chest: -22, neck: 16 }, { t: THROW, x: 24, y: -192, hips: 14, chest: 16, neck: -10, hard: ["chest"] },
  { t: 0.56, x: 44, y: -176, hips: 34, chest: 26, neck: -26 }, { t: 0.64, x: 40, y: -164, hips: 36, chest: 24, neck: -26 }, { t: 0.82, x: 10, y: -106, hips: 42, chest: 30, neck: 2 }, { t: 1.0, x: 8, y: -102, hips: 43, chest: 31, neck: 4 },
  { t: BOOM, x: 8, y: -102, hips: 43, chest: 31, neck: 4, hard: ["x", "y", "chest"] }, { t: BOOM + 0.07, x: -14, y: -94, hips: 46, chest: 36, neck: 12 }, { t: 1.62, x: -8, y: -104, hips: 42, chest: 28, neck: 0 }, { t: 1.8, x: 2, y: -134, hips: 28, chest: 12, neck: -20 }, { t: 2, x: 4, y: -146, hips: 24, chest: 8, neck: -18 }];
const T_F: Step[] = [{ t0: -1, t1: 0.3, x: 40 }, { t0: 0.44, t1: 9, x: 92 }], T_B: Step[] = [{ t0: -1, t1: 0.44, x: -84, a0: 16, a1: 10 }, { t0: 0.6, t1: 9, x: -70, a0: 40, a1: 24 }];
const T_HF = rifleClip([{ t: -0.1, x: 66, y: 66, r: 0 }, { t: 0.2, x: 58, y: 66, r: 0 }, { t: 0.265, x: 10, y: 122, r: 0 }, { t: 0.32, x: -84, y: 92, r: 0 }, { t: 0.375, x: -138, y: -8, r: 0 }, { t: 0.41, x: -136, y: -30, r: 0 }, { t: 0.44, x: -72, y: -124, r: 0 }, { t: THROW, x: 78, y: -120, r: 0, hard: true }, { t: 0.52, x: 142, y: 6, r: 0 }, { t: 0.58, x: 96, y: 108, r: 0 }, { t: 0.66, x: 60, y: 100, r: 0 }, { t: 0.84, x: 96, y: -44, r: 0 }, { t: 1.62, x: 96, y: -44, r: 0 }, { t: 1.8, x: 84, y: 60, r: 0 }, { t: 2, x: 84, y: 66, r: 0 }] as RK[]);
const T_HB = rifleClip([{ t: -0.1, x: 76, y: 58, r: 0 }, { t: PIN - 0.03, x: 74, y: 56, r: 0, hard: true }, { t: PIN + 0.05, x: 116, y: 6, r: 0 }, { t: 0.36, x: 140, y: -44, r: 0 }, { t: 0.41, x: 138, y: -40, r: 0 }, { t: THROW, x: 40, y: 70, r: 0 }, { t: 0.58, x: -40, y: 92, r: 0 }, { t: 0.68, x: 10, y: 92, r: 0 }, { t: 0.86, x: 66, y: -46, r: 0 }, { t: 1.62, x: 66, y: -46, r: 0 }, { t: 1.82, x: 60, y: 78, r: 0 }, { t: 2, x: 60, y: 82, r: 0 }] as RK[]);
const wrap = (rig: Solved): Fighter => ({ rig, gun: { x: 0, y: 0, r: 0 }, reach: 0, free: false });
export const thrower = (t: number) => wrap(body(T, T_F, T_B, t, rel(T_HF, t), rel(T_HB, t)));
/* ---------- the gun crew: own space faces +x, drawn flipped ---------- */
/** where the gun's grips are, in the gunner's own space */
const pivot: Pt = at(NEST, [-60, -270]), GRIP: Pt = [(G1.x - (pivot[0] + 50)) / G1.s, (pivot[1] - 4 - G1.y) / G1.s];
export const PIVOT = pivot, MUZ: Pt = [pivot[0] - 306 * NEST.s, pivot[1] + 306 * Math.sin(0.02) * NEST.s];
const fly = (t0: number, a: { x: number; y: number }, vx: number, vy: number, spin: number, h0: number): Key[] => [0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.56].map((u, i) => ({ t: t0 + u, x: a.x + vx * u, y: a.y + vy * u + 1375 * u * u, hips: h0 + spin * u, chest: [-24, -14, -4, 4, 8, 8, 8][i], neck: [22, 10, 0, -8, -10, -8, -8][i], shF: 110 + 20 * i, elF: 20, shB: 150 - 16 * i, elB: 24, hpF: 40 + 5 * i, knF: 50, ftF: 20, hpB: -10 - 4 * i, knB: 44, ftB: 24 }));
const E1: Key[] = [{ t: -0.1, x: 14, y: -188, hips: 14, chest: 10, neck: -8 }, { t: STOPS, x: 14, y: -188, hips: 14, chest: 10, neck: -8, shF: 60, elF: 40, shB: 60, elB: 40, hard: ["x", "chest", "neck"] }, { t: STOPS + 0.07, x: 6, y: -192, hips: 6, chest: 6, neck: 26, shF: 66, elF: 60, shB: 66, elB: 60 },
  { t: BOOM - 0.02, x: -26, y: -190, hips: -10, chest: -12, neck: 20, shF: 96, elF: 50, shB: 84, elB: 60, hpF: 14, knF: 8, ftF: 0, hpB: -14, knB: 10, ftB: 0, hard: ["x", "y", "hips", "chest", "neck", "shF", "shB"] }, ...fly(BOOM, { x: -26, y: -190 }, -190, -1080, -230, -10)];
const E2: Key[] = [{ t: -0.1, x: 0, y: -168, hips: 26, chest: 18, neck: -10, shF: 58, elF: 40, shB: 40, elB: 60 }, { t: STOPS + 0.03, x: 0, y: -168, hips: 26, chest: 18, neck: -10, shF: 58, elF: 40, shB: 40, elB: 60, hard: ["y", "hips", "chest", "neck", "shF"] },
  { t: STOPS + 0.13, x: -14, y: -202, hips: -4, chest: -8, neck: 14, shF: 80, elF: 10, shB: 20, elB: 50 }, { t: BOOM - 0.02, x: -36, y: -184, hips: -16, chest: -8, neck: 12, shF: 100, elF: 40, shB: 90, elB: 60, hpF: 20, knF: 20, ftF: 0, hpB: -12, knB: 16, ftB: 0, hard: ["x", "y", "hips", "chest", "neck", "shF", "shB"] }, ...fly(BOOM, { x: -36, y: -184 }, -520, -800, -300, -16)];
const st: Step[] = [{ t0: -1, t1: 9, x: 52 }], sb: Step[] = [{ t0: -1, t1: 9, x: -78, a0: 18, a1: 18 }], none = (): [Pt, number] => [[0, 0], 0];
export const gunner = (t: number) => { const j = t < STOPS ? Math.sin(t * 150) : 0, K = t < STOPS ? E1.map((k) => ({ ...k, x: k.x === undefined ? undefined : k.x - 2.4 * j - 2 })) : E1, w = t < STOPS + 0.02 ? 1 : 1 - sm((t - STOPS - 0.02) / 0.09); return wrap(body(K as Key[], st, sb, t, () => [[GRIP[0] - 2 * j, GRIP[1]], w], () => [[GRIP[0] + 6 - 2 * j, GRIP[1] + 10], w], BOOM)); };
export const loader = (t: number) => wrap(body(E2, st, sb, t, none, none, BOOM));
/* ---------- the grenade ---------- */
export const HAND0 = at(PT, thrower(THROW).rig.handF), LANDS: Pt = [NEST.x - 116, NEST.y - 106];
const TF = CLINK - THROW, GR = 3700, VX = (LANDS[0] - HAND0[0]) / TF, VY = (LANDS[1] - HAND0[1] - 0.5 * GR * TF * TF) / TF;
export const nadeAt = (t: number): { p: Pt; r: number; s: number } => {
  if (t < THROW) { const h = at(PT, thrower(t).rig.handF); return { p: h, r: 0, s: PT.s }; }
  if (t < CLINK) { const u = t - THROW, k = u / TF; return { p: [HAND0[0] + VX * u, HAND0[1] + VY * u + 0.5 * GR * u * u], r: 900 * u, s: PT.s + (0.62 - PT.s) * k }; }
  const u = c01((t - CLINK) / 0.15); return { p: [LANDS[0] + 26 * u, LANDS[1] - 30 * 4 * u * (1 - u)], r: 900 * TF + 190 * u, s: 0.62 };
};
/** machine-gun rounds: [time, where it goes, does it hit] */
export const ROUNDS: [number, Pt, boolean][] = Array.from({ length: 15 }, (_, i) => { const t = 0.02 + i * 0.0785, up = t > 0.24 && t < 0.66; return [t, up ? [-640, -190 - (i % 3) * 45] : [[64, -130], [150, -128], [2, -134], [232, -130], [106, -134]][i % 5] as Pt, !up]; });
