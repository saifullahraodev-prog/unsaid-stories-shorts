// Day 13 remake, speech shot 2 (1.875 s): "Look at the men | lying in that mud."  Pure motion on Rig 2.
//  0 last step off the ladder onto the sandbags   beat 1 (0.47) full height, arm thrown out: he points   beat 2 (0.94) CUT: the flag bearer by the flag
import { Key, Pt, sample, Solved, solvePose } from "./rig2";
import { BEAT } from "./day13-duel";
import { Hold, path } from "./day13-surge";
import { reachTo } from "./day13-save";
export const PERCH_S = 1.875, CUT = 2 * BEAT, BAG = -566, PX = 480;      // BAG = top of the sandbags, PX = where he stands (world x = PX - x)
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const two = (p: ReturnType<typeof sample>, F: { at: Pt; a: number }, B: { at: Pt; a: number }) => solvePose(p, [{ limb: "footF", t0: -9, t1: 99, at: F.at, a: () => F.a }, { limb: "footB", t0: -9, t1: 99, at: B.at, a: () => B.a }], 0);
const K: Key[] = [{ t: -0.1, x: -14, y: -92, hips: 34, chest: 24, neck: -20 }, { t: 0, x: -8, y: -100, hips: 34, chest: 24, neck: -22 }, { t: 0.16, x: 12, y: -146, hips: 26, chest: 18, neck: -16 }, { t: 0.32, x: 14, y: -196, hips: 8, chest: 6, neck: -2 }, { t: 0.42, x: 6, y: -203, hips: -3, chest: -5, neck: 4 },
  { t: 0.54, x: 12, y: -200, hips: 5, chest: 6, neck: 4 }, { t: 0.68, x: 9, y: -203, hips: 3, chest: 3, neck: 3 }, { t: 1.1, x: 10, y: -202, hips: 4, chest: 4, neck: 4 }];
const KF: Hold[] = [{ t0: -1, t1: 9, at: [46, 0] }], KB: Hold[] = [{ t0: -1, t1: 0.1, at: [-58, 86], a0: 0, a1: 26 }, { t0: 0.36, t1: 9, at: [-34, 0], a0: 0, a1: 0 }];
const HF: [number, number, number][] = [[0.22, 0, 0], [0.4, 34, 74], [0.5, 142, -26], [0.6, 150, 6], [0.72, 150, -4], [1.1, 150, 2]];   // hand from shoulder
export const orator = (t: number): Solved => {
  const p = sample({ keys: K, contacts: [] }, t); let r = two(p, path(KF, t), path(KB, t)); const S = r.shoulder, knee: Pt = [r.kneeF[0] + 6, r.kneeF[1] - 14];
  let i = 0; while (i < HF.length - 2 && t >= HF[i + 1][0]) i++; const a = HF[i], b = HF[i + 1], u = sm((t - a[0]) / (b[0] - a[0])), P = (h: typeof a): Pt => (h === HF[0] ? knee : [S[0] + h[1], S[1] + h[2]]), A = P(a), B = P(b);
  r = reachTo(r, "F", [lerp(A[0], B[0], u), lerp(A[1], B[1], u)], 1);
  const q = sm((t - 0.06) / 0.34); return reachTo(r, "B", [lerp(S[0] + 24, S[0] - 34, q), lerp(S[1] + 128, S[1] + 138, q)], 1);
};
/** the boy, on his feet now, looking up at him */
export const looker = (t: number): Solved => {
  const p = sample({ keys: [{ t: 0, x: 0, y: -202, hips: 1, chest: -2, neck: -12 }, { t: 0.4, x: -3, y: -204, hips: -2, chest: -6, neck: -24 }, { t: 1.1, x: -3, y: -203, hips: -2, chest: -5, neck: -23 }], contacts: [] }, t); p.chest += 0.5 * Math.sin(t * 66); p.neck += 0.5 * Math.sin(t * 74 + 1);
  let r = two(p, { at: [34, 0], a: 0 }, { at: [-46, 0], a: 6 }); const S = r.shoulder; r = reachTo(r, "F", [S[0] + 46, S[1] + 66], 1); return reachTo(r, "B", [S[0] + 34, S[1] + 88], 1);
};
/** the others, still crouched, lifting their eyes to him */
export const listener = (t: number, ph: number): Solved => {
  const k = sm((t - 0.05 - 0.1 * ph) / 0.35), p = sample({ keys: [{ t: 0, x: 0, y: lerp(-108, -118, k), hips: lerp(22, 14, k), chest: lerp(16, 6, k), neck: lerp(-14, -36, k) }], contacts: [] }, 0); p.chest += 0.6 * Math.sin(t * 64 + ph * 9);
  let r = two(p, { at: [62, 0], a: 0 }, { at: [-34, 0], a: 34 }); r = reachTo(r, "B", [r.kneeB[0] - 4, r.kneeB[1] - 18], 1); return reachTo(r, "F", [r.kneeF[0] + 2, r.kneeF[1] - 16], 1);
};
