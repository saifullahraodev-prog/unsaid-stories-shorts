// Day 13 remake, opening shot 4: the flag bearer (1.875 s = 4 beats). Pure motion on Rig 2. Ends exactly where montage bar 8 (day13-mud.ts) begins: pole foot (-6,-12), angle 84, helmet at (-246,-8).
//  0 he charges with the flag   beat 1 (0.47) he is hit, the helmet flies off, he jams the pole into the mud   0.78 on his knees   beat 2 (0.94) he heaves it upright again
//  1.12 it slips from his hand   beat 3 (1.41) the flag slaps into the mud; he sinks back and lies still
import { FORE, Key, Pose, Pt, sample, Solved, solvePose, UPPER } from "./rig2";
import { runRig, run2Stride } from "./rig2-gait";
import { BEAT, RK, rifleClip } from "./day13-duel";
import { onPole } from "./day13-flag";
import { headPt, reachTo } from "./day13-save";
export const BEARER_S = 1.875, HIT = BEAT, HEAVE = 2 * BEAT, SLIP = 1.12, SLAP = 3 * BEAT, HELM = { x: -246, y: -8, r: 196 };
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const EFF = 0.72, V = 500, PH = 0.2, X0 = -452, run = (t: number) => { const g = runRig(PH + V * t / run2Stride(EFF), EFF), o = X0 - runRig(PH, EFF).x; return { g, o }; };
const runPose = (t: number): Pose => { const { g, o } = run(t); return { ...g.rig.pose, x: g.rig.pose.x + o }; };
type W = { t: number; x: number; y: number; hips: number; chest: number; neck: number; F: [number, number, number]; B: [number, number, number]; hard?: Key["hard"] };
/** legs given as world angles: [thigh from straight down (+ forward), knee bend, foot] */
const w = (k: W): Key => ({ t: k.t, x: k.x, y: k.y, hips: k.hips, chest: k.chest, neck: k.neck, hpF: k.F[0] + k.hips, knF: k.F[1], ftF: k.F[2], hpB: k.B[0] + k.hips, knB: k.B[1], ftB: k.B[2], hard: k.hard });
/** on both knees: the front knee stays at KX, th = how far the thigh leans */
const KX = -78, knees = (t: number, th: number, hips: number, chest: number, neck: number, hard?: Key["hard"]): Key => { const a = th * Math.PI / 180; return w({ t, x: KX - 106.7 * Math.sin(a), y: -15 - 106.7 * Math.cos(a), hips, chest, neck, F: [th, th + 86, 62], B: [th - 12, th + 74, 62], hard }); };
const K: Key[] = [...[-0.04, -0.02, 0].map((u) => ({ t: HIT + u, ...runPose(HIT + u) })),
  w({ t: HIT + 0.07, x: -184, y: -200, hips: -4, chest: -17, neck: -26, F: [34, 40, 10], B: [-20, 40, 30] }),
  w({ t: HIT + 0.16, x: -140, y: -176, hips: 4, chest: -6, neck: 8, F: [40, 76, 10], B: [-8, 66, 40] }),
  knees(0.74, 0, 14, 16, 16, ["y"]), knees(0.8, -5, 22, 20, 18), knees(HEAVE, 4, -2, -8, -20), knees(1.04, 4, -2, -7, -18), knees(1.12, 2, 4, 2, -10),
  knees(1.22, -6, 24, 16, -14), knees(1.31, 6, 16, 14, 4),
  w({ t: 1.44, x: -128, y: -74, hips: -14, chest: 0, neck: 22, F: [64, 144, 74], B: [58, 138, 74] }),
  w({ t: 1.5, x: -138, y: -50, hips: -36, chest: 4, neck: 22, F: [104, 160, 98], B: [98, 154, 98] }),
  w({ t: 1.57, x: -146, y: -30, hips: -60, chest: 6, neck: 20, F: [133, 149, 90], B: [131, 147, 86], hard: ["y"] }),
  w({ t: 1.65, x: -152, y: -28, hips: -88, chest: 4, neck: 10, F: [128, 128, 40], B: [129, 126, 36], hard: ["hips"] }),
  w({ t: 1.71, x: -152, y: -33, hips: -86, chest: 5, neck: 4, F: [124, 106, 10], B: [130, 114, 8] }),
  w({ t: 1.8, x: -152, y: -28, hips: -88, chest: 5, neck: 12, F: [110, 58, 4], B: [131, 98, 0], hard: ["y"] }),
  w({ t: 2, x: -152, y: -28, hips: -88, chest: 5, neck: 10, F: [97, 12, 6], B: [132, 92, 0] })];
/* ---------- the pole ---------- */
const P = rifleClip([{ t: HIT, x: 0, y: 0, r: 6 }, { t: 0.56, x: 0, y: 0, r: -11 }, { t: 0.66, x: -6, y: -12, r: -6 }, { t: 0.76, x: -6, y: -12, r: 14 }, { t: 0.82, x: -6, y: -12, r: 19 }, { t: HEAVE, x: -6, y: -12, r: -3 }, { t: 1.04, x: -6, y: -12, r: 0 }, { t: SLIP, x: -6, y: -12, r: 6 }, { t: 1.2, x: -6, y: -12, r: 17 }, { t: 1.3, x: -6, y: -12, r: 41 }, { t: SLAP, x: -6, y: -12, r: 86, hard: true }, { t: 1.45, x: -6, y: -12, r: 81.5 }, { t: 1.51, x: -6, y: -12, r: 84 }, { t: 2, x: -6, y: -12, r: 84 }] as RK[]);
export const pole = (t: number): { foot: Pt; r: number } => {
  const rp = (q: number): { foot: Pt; r: number } => { const h = runPose(q), s = run(q).g.rig; return { foot: [h.x + 74, -138 + 0.6 * (s.pose.y + 200)], r: 5 + 1.5 * Math.sin(q * 26) }; };
  if (t < HIT) return rp(t); const p = sample(P, t), a = rp(HIT), k = sm((t - HIT) / 0.17), tr = t > 0.72 && t < SLIP ? 0.8 * Math.sin(t * 120) : 0;
  return { foot: [lerp(a.foot[0], -6, k), lerp(a.foot[1], -12, k * k)], r: lerp(a.r, p.hips, sm((t - HIT) / 0.08)) + tr }; };
/** the cloth: flying, sagging as he sinks, cracking open at the heave, streaming up as it falls, slapping flat */
const C = rifleClip([{ t: -1, x: 181, y: 6, r: 20 }, { t: HIT, x: 181, y: 6, r: 20 }, { t: 0.6, x: 172, y: 20, r: 26 }, { t: 0.8, x: 146, y: 44, r: 14 }, { t: 0.9, x: 164, y: 26, r: 24 }, { t: 1.0, x: 184, y: 4, r: 22 }, { t: SLIP, x: 180, y: 10, r: 20 }, { t: 1.26, x: 204, y: 12, r: 18 }, { t: SLAP, x: 268, y: 24, r: 14 }, { t: 1.49, x: 352, y: 40, r: 10 }, { t: 1.57, x: 426, y: 8, r: 5, hard: true }, { t: 2, x: 426, y: 8, r: 5 }] as RK[]);
export const cloth = (t: number) => { const c = sample(C, t); return { th: c.x, droop: c.y, amp: c.hips, len: lerp(1, 0.56, sm((t - SLAP) / 0.16)), mud: sm((t - SLAP - 0.02) / 0.2) }; };
/* ---------- the man ---------- */
export const bearer = (t: number): Solved & { off: number } => {
  const B0 = run(t), o = pole(t); let r = t < HIT ? solvePose(runPose(t), B0.g.contacts.map((c) => ({ ...c, at: [c.at[0] + B0.o, c.at[1]] as Pt })), PH + V * t / run2Stride(EFF)) : solvePose(sample({ keys: K, contacts: [] }, t), [], 0);
  const S = r.shoulder, near = (d0: number): Pt => { let best = onPole(o.foot, o.r, d0), bd = 1e9; for (let d = 40; d < 420; d += 2) { const q = onPole(o.foot, o.r, d), c = Math.max(0, Math.hypot(q[0] - S[0], q[1] - S[1]) - (UPPER + FORE - 3)) * 50 + Math.abs(d - d0); if (c < bd) { bd = c; best = q; } } return best; };
  const low = sm((t - HIT) / 0.2), dF = lerp(212, 244 + 52 * sm((t - 0.85) / 0.09), low), dB = lerp(140, 176 + 44 * sm((t - 0.85) / 0.09), low);
  // the back hand lets go first; the front hand slides along the pole, then reaches after it, then falls open
  const wB = 1 - sm((t - 1.06) / 0.12), wF = 1 - sm((t - 1.2) / 0.08), gone = sm((t - 1.3) / 0.3), a = near(lerp(dF, 330, sm((t - SLIP) / 0.1))), b = near(dB);
  const lie = sm((t - 1.42) / 0.2), dropB: Pt = [lerp(S[0] + 26, S[0] + 86, lie), Math.min(-14, lerp(S[1] + 138, -14, lie))], after: Pt = [S[0] + 138, S[1] + 34], dropF: Pt = [S[0] + 128, Math.min(-14, lerp(S[1] + 60, -15, lie))];
  const f: Pt = [lerp(after[0], dropF[0], gone), lerp(after[1], dropF[1], gone)], m = (p: Pt, q: Pt, k: number): Pt => [lerp(q[0], p[0], k), lerp(q[1], p[1], k)];
  const A = m(a, f, wF), Q = m(b, dropB, wB); r = reachTo(reachTo(r, "F", A, 1), "B", Q, 1);
  return { ...r, off: Math.max(wF === 1 ? Math.hypot(r.handF[0] - a[0], r.handF[1] - a[1]) : 0, wB === 1 ? Math.hypot(r.handB[0] - b[0], r.handB[1] - b[1]) : 0) };
};
/* ---------- the helmet: knocked off at the hit, tumbles back, rocks to rest ---------- */
export const helmet = (t: number): { x: number; y: number; r: number } | null => { const u = t - HIT - 0.02; if (u < 0) return null; const s = bearer(HIT + 0.02), c = headPt(s, [4, -470]), a0 = s.chestAng + s.pose.neck, T = 0.46, k = Math.min(u, T), vy = (HELM.y - c[1] - 1375 * T * T) / T, e = u - T;
  const hop = e > 0 && e < 0.13 ? 22 * Math.sin(Math.PI * e / 0.13) : 0, rock = e > 0 ? 17 * Math.exp(-e * 6) * Math.sin(e * 24) : 0, x1 = HELM.x + 16;
  return { x: lerp(c[0], x1, k / T) - 16 * sm(e / 0.13), y: c[1] + vy * k + 1375 * k * k - hop, r: lerp(a0, HELM.r - 360, k / T) + rock }; };
export { headPt };
