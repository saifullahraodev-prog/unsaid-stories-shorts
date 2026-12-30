// Day 13 remake, montage bar 8: the flag out of the mud (1.875 s = 4 beats). Pure motion on Rig 2.
//  0 the young soldier drops to a knee beside it   0.24 both hands on the pole   1 (0.47) he heaves, the mud holds   2 (0.94) it RIPS free
//  3 (1.41) it is up, the wind takes it and the cloth cracks open   1.6 he looks up at it, shouting
import { Clip, Key, Pt, sample } from "./rig2";
import { BEAT, RK, rifleClip } from "./day13-duel";
import { Body, Hold, path, solveTo } from "./day13-surge";
import { UPPER, FORE } from "./rig2";
import { onPole } from "./day13-flag";
export const MUD_S = 1.875, GRAB = 0.24, HEAVE = BEAT, RIP = 2 * BEAT, OPEN = 3 * BEAT;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** the pole: x, y of its foot, r = its angle */
const P: Clip = rifleClip([{ t: -0.1, x: -6, y: -12, r: 84 }, { t: 0.41, x: -6, y: -12, r: 84 }, { t: 0.5, x: -8, y: -13, r: 74 }, { t: 0.6, x: -8, y: -13, r: 75 }, { t: 0.72, x: -6, y: -12, r: 81 }, { t: 0.88, x: -6, y: -12, r: 82 }, { t: RIP, x: -8, y: -12, r: 73, hard: true }, { t: 1.06, x: -2, y: -46, r: 40 }, { t: 1.2, x: 40, y: -112, r: 8 }, { t: 1.32, x: 92, y: -156, r: -9 }, { t: OPEN, x: 104, y: -166, r: -6 }, { t: 1.6, x: 112, y: -160, r: -3 }, { t: 1.75, x: 124, y: -164, r: -1 }, { t: 2, x: 142, y: -162, r: 2 }] as RK[]);
export const pole = (t: number): { foot: Pt; r: number } => { const p = sample(P, t), sh = t > HEAVE && t < 0.62 ? 0.8 * Math.sin(t * 160) : 0; return { foot: [p.x, p.y], r: p.hips + sh }; };
/** the cloth: stuck down in the mud, dragged, hanging, then the wind */
export const cloth = (t: number) => { const a = sm((t - RIP) / 0.14), b = sm((t - 1.12) / 0.2), c = c01((t - 1.34) / 0.1), ring = t > 1.44 ? 16 * Math.exp(-(t - 1.44) * 7) * Math.cos((t - 1.44) * 26) : 0;
  return { th: lerp(lerp(lerp(66, 52, a), 104, b), 181, sm(c)) + ring, droop: lerp(lerp(8, 40, a), 6, sm(c)), amp: lerp(lerp(5, 16, a), 21, sm(c)), len: lerp(0.56, 1, sm((t - RIP) / 0.2)), mud: lerp(1, 0.34, sm((t - RIP) / 0.5)) }; };
const K: Key[] = [{ t: -0.1, x: -190, y: -150, hips: 26, chest: 14, neck: -22 }, { t: 0.0, x: -140, y: -128, hips: 34, chest: 18, neck: -28 }, { t: 0.12, x: -66, y: -106, hips: 48, chest: 28, neck: -40 }, { t: GRAB, x: -18, y: -108, hips: 62, chest: 34, neck: -48 }, { t: 0.4, x: -14, y: -104, hips: 63, chest: 36, neck: -44 },
  { t: 0.5, x: -38, y: -118, hips: 53, chest: 27, neck: -30 }, { t: 0.6, x: -40, y: -117, hips: 53, chest: 28, neck: -32 }, { t: 0.74, x: -22, y: -108, hips: 58, chest: 34, neck: -40 }, { t: 0.87, x: -14, y: -102, hips: 63, chest: 37, neck: -40 }, { t: RIP, x: -34, y: -118, hips: 53, chest: 27, neck: -28, hard: ["y"] },
  { t: 1.06, x: -30, y: -160, hips: 26, chest: 10, neck: -12 }, { t: 1.2, x: -18, y: -190, hips: 2, chest: -7, neck: -4 }, { t: 1.32, x: -8, y: -200, hips: -3, chest: -10, neck: -8 }, { t: OPEN, x: 0, y: -200, hips: 2, chest: -6, neck: -16 }, { t: 1.6, x: 8, y: -203, hips: 3, chest: -6, neck: -20 }, { t: 1.75, x: 20, y: -201, hips: 7, chest: 2, neck: -14 }, { t: 2, x: 40, y: -198, hips: 11, chest: 7, neck: -10 }];
const F: Hold[] = [{ t0: -1, t1: -0.05, at: [-40, 0] }, { t0: 0.1, t1: 9, at: [88, 0], a0: -6, a1: 0 }], B: Hold[] = [{ t0: -1, t1: -0.02, at: [-250, 0], a0: 30, a1: 50 }, { t0: 0.16, t1: 1.0, at: [-150, 0], a0: 58, a1: 58 }, { t0: 1.16, t1: 9, at: [-92, 0], a0: 10, a1: 24 }];
const clampTo = (sh: Pt, q: Pt): Pt => { const d = Math.hypot(q[0] - sh[0], q[1] - sh[1]), m = UPPER + FORE - 2; return d <= m ? q : [sh[0] + (q[0] - sh[0]) * m / d, sh[1] + (q[1] - sh[1]) * m / d]; };
export const kid = (t: number): Body & { off: number } => { const p = sample({ keys: K, contacts: [] }, t), o = pole(t), g = sm((t - 0.04) / 0.2), hi = sm((t - 1.0) / 0.3); let off = 0;
  const hold = (sh: Pt, d0: number): Pt => { let best = onPole(o.foot, o.r, d0), bd = 1e9; for (let d = 30; d < 420; d += 2) { const q = onPole(o.foot, o.r, d), over = Math.max(0, Math.hypot(q[0] - sh[0], q[1] - sh[1]) - (UPPER + FORE - 3)), c = over * 50 + Math.abs(d - d0); if (c < bd) { bd = c; best = q; } } return best; };
  const s = solveTo(p, path(F, t), path(B, t), (sh) => { const a = hold(sh, lerp(196, 212, hi)), b = hold(sh, lerp(104, 96, hi)), A = clampTo(sh, a), Q = clampTo(sh, b); if (t > GRAB) off = Math.max(Math.hypot(A[0] - a[0], A[1] - a[1]), Math.hypot(Q[0] - b[0], Q[1] - b[1])); const f0: Pt = [sh[0] + 96, sh[1] + 70], b0: Pt = [sh[0] + 40, sh[1] + 116]; return [[lerp(f0[0], A[0], g), lerp(f0[1], A[1], g)], [lerp(b0[0], Q[0], g), lerp(b0[1], Q[1], g)]]; });
  return { ...s, gun: { x: 0, y: 0, r: 0 }, off }; };
