// Day 13 remake, montage bar 1: over the top (1.875 s = 4 beats). Pure motion on Rig 2.
//  0 GODDAMMIT!! - the commander's arm swings forward on the drop   0.1 / 0.55 / 1.0 / 1.45 a man clears the sandbags and runs past him
//  3 (1.41) he swings again: go, go
// World: ground y = 0, trench lip x = 0, bags on it to y = -80, footholds at y = 120 and 250, floor y = 440.
import { Clip, Key, Pose, Pt, sample, Solved, solvePose, UPPER, FORE } from "./rig2";
import { runRig, run2Stride } from "./rig2-gait";
import { BEAT, rifleClip } from "./day13-duel";
export const SURGE_S = 1.875, BAGTOP = -80, SWING2 = 3 * BEAT;
const RAD = Math.PI / 180, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export type Hold = { t0: number; t1: number; at: Pt; a0?: number; a1?: number };
/** a foot that goes from hold to hold; climbing swings go up first, then over, so the toe clears the edge */
export const path = (S: Hold[], t: number): { at: Pt; a: number } => { for (let i = 0; i < S.length; i++) { const s = S[i], n = S[i + 1]; if (t <= s.t1 || !n) return { at: s.at, a: lerp(s.a0 ?? 0, s.a1 ?? 0, sm((t - s.t0) / (s.t1 - s.t0))) };
  if (t < n.t0) { const u = (t - s.t1) / (n.t0 - s.t1), k = sm(u), up = n.at[1] < s.at[1] - 40; return { at: [lerp(s.at[0], n.at[0], k), lerp(s.at[1], n.at[1], k) - Math.sin(Math.PI * u) * (up ? 8 : 30)], a: lerp(s.a1 ?? 0, n.a0 ?? 0, k) + 18 * Math.sin(Math.PI * u) }; } } return { at: S[0].at, a: 0 }; };
export type Body = { rig: Solved; gun: { x: number; y: number; r: number }; reach: number };
const rot = (p: Pt, r: number): Pt => [p[0] * Math.cos(r * RAD) - p[1] * Math.sin(r * RAD), p[0] * Math.sin(r * RAD) + p[1] * Math.cos(r * RAD)];
/** feet and hands are solved onto their targets; hand targets are given from the shoulder */
export const solveTo = (p: Pose, fF: { at: Pt; a: number }, fB: { at: Pt; a: number }, hands: (sh: Pt) => [Pt, Pt]) => {
  const C: Clip["contacts"] = [{ limb: "footF", t0: -9, t1: 99, at: fF.at, a: () => fF.a }, { limb: "footB", t0: -9, t1: 99, at: fB.at, a: () => fB.a }], sh = solvePose({ ...p }, C, 0).shoulder, [hF, hB] = hands(sh);
  C.push({ limb: "handF", t0: -9, t1: 99, at: hF }, { limb: "handB", t0: -9, t1: 99, at: hB });
  return { rig: solvePose(p, C, 0), reach: Math.max(Math.hypot(hF[0] - sh[0], hF[1] - sh[1]), Math.hypot(hB[0] - sh[0], hB[1] - sh[1])) - UPPER - FORE };
};
/* ---------- the commander ---------- */
const lunge = (t: number, w: number): Key[] => [{ t: t + 0.1, x: 32 * w, y: -184, hips: 14 * w, chest: 16 * w, neck: -17, hard: ["chest"] }, { t: t + 0.2, x: 27 * w, y: -187, hips: 11 * w, chest: 11 * w, neck: -11 }];
const C: Key[] = [{ t: -0.1, x: -16, y: -200, hips: -8, chest: -12, neck: 2 }, { t: 0.02, x: -14, y: -199, hips: -8, chest: -13, neck: 2 }, ...lunge(0, 1), { t: 0.5, x: 24, y: -190, hips: 9, chest: 9, neck: -9 }, { t: 0.85, x: 20, y: -192, hips: 7, chest: 6, neck: -6 }, { t: 1.12, x: 14, y: -194, hips: 2, chest: 0, neck: -2 }, { t: SWING2 - 0.05, x: 6, y: -198, hips: -3, chest: -9, neck: 0 }, ...lunge(SWING2 - 0.03, 1.04), { t: 2, x: 26, y: -188, hips: 10, chest: 10, neck: -10 }];
const C_F: Hold[] = [{ t0: -1, t1: 0.01, at: [34, 0] }, { t0: 0.11, t1: 9, at: [94, 0] }], C_B: Hold[] = [{ t0: -1, t1: 9, at: [-72, 0], a0: 12, a1: 26 }];
const C_H = rifleClip([{ t: -0.1, x: 72, y: -134, r: 0 }, { t: 0.015, x: 70, y: -136, r: 0 }, { t: 0.055, x: 112, y: -104, r: 0 }, { t: 0.1, x: 151, y: -20, r: 0, hard: true }, { t: 0.17, x: 146, y: -44, r: 0 }, { t: 0.5, x: 148, y: -36, r: 0 }, { t: 0.9, x: 146, y: -30, r: 0 }, { t: 1.12, x: 112, y: -78, r: 0 }, { t: SWING2 - 0.05, x: 66, y: -138, r: 0 }, { t: SWING2 + 0.01, x: 112, y: -104, r: 0 }, { t: SWING2 + 0.06, x: 152, y: -22, r: 0, hard: true }, { t: SWING2 + 0.14, x: 146, y: -44, r: 0 }, { t: 2, x: 148, y: -38, r: 0 }]);
export const commander = (t: number): Body => { const p = sample({ keys: C, contacts: [] }, t), h = sample(C_H, t), tr = 2.2 * Math.sin(t * 46) * (t > 0.1 && t < 1 ? 1 : 0.3); return { ...solveTo(p, path(C_F, t), path(C_B, t), (sh) => [[sh[0] + h.x, sh[1] + h.y + tr], [sh[0] + 26, sh[1] + 104]]), gun: { x: 0, y: 0, r: 0 } }; };
/* ---------- a man going over the top: u = 0 he is on the footholds, 0.26 on the bags, 0.38 in the air, 0.5 running ---------- */
const M: Key[] = [{ t: -0.7, x: -560, y: 252, hips: 20, chest: 12, neck: -16 }, { t: -0.44, x: -425, y: 248, hips: 22, chest: 12, neck: -20 }, { t: -0.28, x: -322, y: 236, hips: 24, chest: 14, neck: -26 }, { t: -0.14, x: -240, y: 142, hips: 26, chest: 16, neck: -32 }, { t: 0, x: -160, y: 58, hips: 30, chest: 20, neck: -36 }, { t: 0.14, x: -92, y: -52, hips: 34, chest: 20, neck: -34 }, { t: 0.26, x: -14, y: -196, hips: 28, chest: 14, neck: -24 }, { t: 0.37, x: 70, y: -268, hips: 16, chest: 10, neck: -14 }, { t: 0.5, x: 180, y: -250, hips: 10, chest: 8, neck: -8 }, { t: 0.7, x: 360, y: -210, hips: 8, chest: 8, neck: -8 }];
const M_F: Hold[] = [{ t0: -2, t1: -0.46, at: [-440, 440], a1: 20 }, { t0: -0.45, t1: -0.4, at: [-440, 440], a0: 20, a1: 30 }, { t0: -0.24, t1: 0.02, at: [-205, 250], a1: 30 }, { t0: 0.15, t1: 0.37, at: [-4, BAGTOP], a1: 44 }, { t0: 0.6, t1: 9, at: [120, -60], a0: 60 }];
const M_B: Hold[] = [{ t0: -2, t1: -0.62, at: [-560, 440], a1: 30 }, { t0: -0.45, t1: -0.29, at: [-340, 440], a1: 30 }, { t0: -0.1, t1: 0.165, at: [-98, 120], a1: 36 }, { t0: 0.44, t1: 9, at: [220, -60] }];
const E = 0.8, SP = 900, J0 = 0.34, J1 = 0.5;
const runAt = (u: number) => { const st = run2Stride(E), ph0 = 0.446, r = runRig(ph0 + (u - 0.46) * SP / st, E), dx = 148 - runRig(ph0, E).x; return { r, dx }; };
export const PLANT: Pt = [26, BAGTOP - 4];
export const climber = (u: number): Body => {
  const k = sm((u - J0) / (J1 - J0)), a = sample({ keys: M, contacts: [] }, Math.min(u, 0.69)), fa = path(M_F, u), fb = path(M_B, u); let p: Pose = a, F = fa, B = fb;
  if (k > 0) { const { r, dx } = runAt(u), q = r.rig; p = { ...a, x: lerp(a.x, q.pose.x + dx, k), y: lerp(a.y, q.pose.y, k), hips: lerp(a.hips, q.pose.hips, k), chest: lerp(a.chest, q.pose.chest, k), neck: lerp(a.neck, q.pose.neck, k) };
    F = { at: [lerp(fa.at[0], q.footF[0] + dx, k), lerp(fa.at[1], q.footF[1], k)], a: lerp(fa.a, q.shoeF, k) }; B = { at: [lerp(fb.at[0], q.footB[0] + dx, k), lerp(fb.at[1], q.footB[1], k)], a: lerp(fb.a, q.shoeB, k) }; }
  const up = sm((u + 0.1) / 0.14) * (1 - sm((u - 0.24) / 0.2)), g = { x: 58 + 22 * up, y: 52 - 34 * up + 3 * Math.sin(u * 17), r: -70 + 4 * up }, w = sm((u + 0.13) / 0.16) * (1 - sm((u - 0.17) / 0.17)); let gun = { x: 0, y: 0, r: 0 };
  const s = solveTo(p, F, B, (sh) => { gun = { x: sh[0] + g.x, y: sh[1] + g.y, r: g.r }; let gr = 69, h: Pt = [0, 0]; for (; gr > -60; gr--) { const b = rot([gr, -4], g.r); h = [gun.x + b[0], gun.y + b[1]]; if (Math.hypot(h[0] - sh[0], h[1] - sh[1]) < UPPER + FORE - 3) break; } let q: Pt = [lerp(h[0], PLANT[0], w), lerp(h[1], PLANT[1], w)]; const d = Math.hypot(q[0] - sh[0], q[1] - sh[1]), m = UPPER + FORE - 2; if (d > m) q = [sh[0] + (q[0] - sh[0]) * m / d, sh[1] + (q[1] - sh[1]) * m / d]; return [[gun.x, gun.y], q]; });
  return { ...s, gun };
};
/** when each man's u = 0 falls */
export const MEN = [{ d: -0.2, look: 0 }, { d: 0.25, look: 2 }, { d: 0.71, look: 1 }, { d: 1.17, look: 0 }, { d: 1.62, look: 2 }];
export const XC = 322;
