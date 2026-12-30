// Day 13 remake, opening shot 2: one saves another (1.875 s = 4 beats). Pure motion on Rig 2. World x, floor y = 0, both men face +x.
//  0 he hears the shell and sprints   0.33 dives   beat 1 (0.47) hits his friend from behind   0.82 both are down, he lies over him
//  beat 2 (0.94) the wall blows in over them   1.36 the last of it lands   1.42 on: the friend pushes himself up and feels for his hand; the other one never moves again
import { Clip, FORE, headPt, ik, Key, Pose, Pt, sample, Solved, solvePose, UPPER } from "./rig2";
import { runRig, run2Stride } from "./rig2-gait";
import { BEAT, fighter, Fighter, rifleClip, Step } from "./day13-duel";
export const SAVE_S = 1.875, DIVE = 0.33, TOUCH = BEAT, DOWN = 0.82, BLAST = 2 * BEAT, WAKE = 1.42;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** bring one hand to a world point (w = how much), everything else stays */
export const reachTo = (r: Solved, s: "F" | "B", at: Pt, w: number): Solved => { if (w <= 0) return r; const p: Pose = { ...r.pose }, h = s === "F" ? r.handF : r.handB, S = r.shoulder, q = ik(S, [lerp(h[0], at[0], w), lerp(h[1], at[1], w)], UPPER, FORE, 1); p[`sh${s}`] = q.up + r.chestAng; p[`el${s}`] = q.bend; return solvePose(p, [], 0); };
/* ---------- the friend ---------- */
const K: Key[] = [
  { t: -0.1, x: -34, y: -204, hips: 2, chest: 5, neck: 4 }, { t: 0.14, x: -34, y: -204, hips: 2, chest: 5, neck: 4 }, { t: 0.32, x: -36, y: -200, hips: -2, chest: -4, neck: -16 },
  { t: TOUCH, x: -34, y: -198, hips: 0, chest: -2, neck: -14, shF: 40, elF: 60, shB: 50, elB: 50, hpF: 10, knF: 20, ftF: 0, hpB: 0, knB: 20, ftB: 20, hard: ["x", "hips", "chest", "neck"] },
  { t: 0.54, x: 4, y: -184, hips: 22, chest: -10, neck: -24, shF: 72, elF: 40, shB: 84, elB: 30, hpF: 26, knF: 50, ftF: 24, hpB: 8, knB: 44, ftB: 40 },
  { t: 0.65, x: 48, y: -120, hips: 54, chest: 4, neck: -10, shF: 126, elF: 22, shB: 112, elB: 34, hpF: 26, knF: 66, ftF: 60, hpB: 14, knB: 58, ftB: 62 },
  { t: 0.75, x: 84, y: -31, hips: 85, chest: -9, neck: -18, shF: 150, elF: 20, shB: 134, elB: 34, hpF: 10, knF: 12, ftF: 74, hpB: 6, knB: 18, ftB: 74, hard: ["y", "hips"] },
  { t: DOWN, x: 92, y: -33, hips: 85, chest: -10, neck: -12, shF: 150, elF: 30, shB: 146, elB: 30, hpF: 8, knF: 8, ftF: 76, hpB: 4, knB: 10, ftB: 76 },
  { t: BLAST, x: 94, y: -28, hips: 88, chest: -8, neck: -4, shF: 152, elF: 34, shB: 150, elB: 36, hpF: 8, knF: 6, ftF: 76, hpB: 4, knB: 9, ftB: 76, hard: ["y", "neck", "chest"] },
  { t: 1.0, x: 97, y: -33, hips: 87, chest: -14, neck: 4 }, { t: 1.08, x: 98, y: -28, hips: 88, chest: -8, neck: -2 }, { t: WAKE - 0.06, x: 98, y: -28, hips: 88, chest: -8, neck: -2 },
  { t: 1.5, x: 98, y: -28, hips: 87, chest: -20, neck: -16 }, { t: 1.62, x: 98, y: -28, hips: 86, chest: -33, neck: -24 }, { t: 1.74, x: 98, y: -28, hips: 86, chest: -35, neck: -34 }, { t: 1.95, x: 98, y: -28, hips: 86, chest: -36, neck: -30 }];
const FF: Step[] = [{ t0: -1, t1: 9, x: 6 }], FB: Step[] = [{ t0: -1, t1: 9, x: -86, a0: 4, a1: 4 }];
const FG = rifleClip([{ t: -0.1, x: 62, y: 62, r: -34 }, { t: 0.2, x: 62, y: 62, r: -34 }, { t: TOUCH, x: 64, y: 56, r: -26 }, { t: 0.6, x: 64, y: 56, r: -26 }]);
const fr0 = (t: number) => fighter(K, FF, FB, FG, t, { drop: TOUCH + 0.01, hands: "pose", fall: 0.53 });
const PUSH: Pt = [318, -14];
export const friend = (t: number): Fighter => {
  const f = fr0(t), d = TOUCH + 0.01; if (t < d) return f;
  const h = fr0(d - 1e-4).gun, u = t - d, T = 0.34, k = c01(u / T), y = h.y - 120 * u + 0.5 * ((-28 - h.y + 120 * T) * 2 / (T * T)) * u * u;
  const gun = { x: h.x + 1130 * Math.min(u, T) + 26 * (1 - Math.exp(-Math.max(0, u - T) * 9)), y: u < T ? y : -28 - 12 * Math.sin(Math.PI * c01((u - T) / 0.1)), r: lerp(h.r, 358.8, k) - (u > T ? 5 * Math.sin(Math.PI * c01((u - T) / 0.1)) : 0) };
  let rig = reachTo(f.rig, "F", PUSH, sm((t - WAKE + 0.04) / 0.12));
  if (t > 1.5) rig = reachTo(rig, "B", saviour(t).handF, sm((t - 1.5) / 0.28));
  return { ...f, rig, gun };
};
/* ---------- the one who saves him ---------- */
const EFF = 0.95, V = 850, X0 = -680, PH = 0.62, run = (t: number) => { const g = runRig(PH + V * t / run2Stride(EFF), EFF), o = X0 - runRig(PH, EFF).x; return { g, o }; };
const runPose = (t: number): Pose => { const { g, o } = run(t); return { ...g.rig.pose, x: g.rig.pose.x + o, neck: g.rig.pose.neck - 10 * (1 - sm((t - 0.14) / 0.14)) }; };
const R: Key[] = [...[-0.04, -0.02, 0].map((u) => ({ t: DIVE + u, ...runPose(DIVE + u) })),
  { t: TOUCH, x: -285, y: -196, hips: 38, chest: 6, neck: -22, shF: 88, elF: 14, shB: 96, elB: 10, hpF: 26, knF: 40, ftF: 40, hpB: 0, knB: 16, ftB: 60, hard: ["hips", "neck"] },
  { t: 0.56, x: -206, y: -176, hips: 54, chest: 8, neck: -14, shF: 82, elF: 34, shB: 92, elB: 26, hpF: 22, knF: 34, ftF: 56, hpB: 2, knB: 12, ftB: 68 },
  { t: 0.68, x: -112, y: -124, hips: 72, chest: 4, neck: -10, shF: 104, elF: 40, shB: 116, elB: 30, hpF: 18, knF: 30, ftF: 66, hpB: 4, knB: 16, ftB: 72 },
  { t: DOWN, x: -46, y: -84, hips: 80, chest: 0, neck: 4, shF: 102, elF: 34, shB: 120, elB: 20, hpF: -6, knF: 10, ftF: 72, hpB: -14, knB: 6, ftB: 74, hard: ["y", "hips"] },
  { t: 0.88, x: -42, y: -88, hips: 79, chest: 2, neck: 14 },
  { t: BLAST, x: -41, y: -82, hips: 80, chest: 3, neck: 18, shF: 104, elF: 30, shB: 122, elB: 18, hard: ["y", "neck", "chest"] },
  { t: 0.99, x: -36, y: -76, hips: 83, chest: 10, neck: 26, shF: 100, elF: 40, shB: 116, elB: 24 }, { t: 1.1, x: -36, y: -82, hips: 80, chest: 6, neck: 14, shF: 100, elF: 30, shB: 116, elB: 18 },
  // everything goes slack
  { t: 1.24, x: -36, y: -80, hips: 81, chest: 9, neck: 24, shF: 88, elF: 22, shB: 104, elB: 14, hpF: -8, knF: 8, ftF: 74, hpB: -14, knB: 5, ftB: 76 }, { t: WAKE, x: -36, y: -80, hips: 81, chest: 9, neck: 24, shF: 86, elF: 20 },
  { t: 1.62, x: -38, y: -81, hips: 80, chest: 4, neck: 26, shF: 82, elF: 18 }, { t: 1.95, x: -38, y: -81, hips: 80, chest: 4, neck: 28, shF: 80, elF: 16 }];
const RC: Clip = { keys: R, contacts: [] };
export function saviour(t: number): Solved { if (t < DIVE) { const { g, o } = run(t); return solvePose(runPose(t), g.contacts.map((c) => ({ ...c, at: [c.at[0] + o, c.at[1]] as Pt })), PH + V * t / run2Stride(EFF)); } const r = solvePose(sample(RC, t), [], 0), w = sm((t - 0.34) / 0.12) * (1 - sm((t - 0.62) / 0.14)); if (!w) return r; const b = fr0(t).rig.spine(132).p; return reachTo(reachTo(r, "B", [b[0] - 20, b[1] - 6], w), "F", [b[0] - 18, b[1] + 26], w); }
export { headPt };
/* ---------- what the wall throws at them: from its place in the wall to its place on the floor ---------- */
export type Bit = { a: Pt; b: Pt; h: number; tf: number; r0: number; r1: number; w: number; front: boolean; sack?: boolean; d: number };
export const BITS: Bit[] = [
  { a: [-10, -330], b: [-150, -66], h: 190, tf: 0.38, r0: 0, r1: -372, w: 230, front: true, d: 0 }, { a: [170, -390], b: [-250, -20], h: 230, tf: 0.44, r0: 0, r1: 196, w: 190, front: true, d: 0.01 }, { a: [250, -250], b: [520, -6], h: 150, tf: 0.36, r0: 0, r1: 368, w: 210, front: true, d: 0 },
  { a: [80, -200], b: [20, -140], h: 120, tf: 0.3, r0: 0, r1: 14, w: 200, front: false, d: 0 }, { a: [300, -350], b: [420, -34], h: 210, tf: 0.42, r0: 0, r1: 160, w: 170, front: false, d: 0.02 }, { a: [120, -120], b: [210, -128], h: 90, tf: 0.26, r0: 0, r1: -24, w: 220, front: false, d: 0 },
  { a: [-30, -470], b: [-206, -44], h: 170, tf: 0.4, r0: 0, r1: -350, w: 108, front: true, sack: true, d: 0.01 }, { a: [90, -480], b: [-96, -52], h: 220, tf: 0.42, r0: 0, r1: 372, w: 108, front: true, sack: true, d: 0 }, { a: [210, -470], b: [330, -96], h: 240, tf: 0.42, r0: 0, r1: 350, w: 108, front: false, sack: true, d: 0.02 },
  { a: [300, -470], b: [470, -30], h: 230, tf: 0.41, r0: 0, r1: 380, w: 108, front: false, sack: true, d: 0 }, { a: [40, -500], b: [-300, 24], h: 260, tf: 0.43, r0: 0, r1: -340, w: 108, front: true, sack: true, d: 0.02 }];
export const bitAt = (b: Bit, u: number) => { const k = c01((u - b.d) / b.tf), e = u - b.d - b.tf, hop = e > 0 ? 9 * Math.sin(Math.PI * c01(e / 0.09)) : 0; return { x: lerp(b.a[0], b.b[0], k), y: lerp(b.a[1], b.b[1], k) - 4 * b.h * k * (1 - k) - hop, r: lerp(b.r0, b.r1, k), z: 1 + (b.front ? 0.34 : 0.12) * Math.sin(Math.PI * k) }; };
