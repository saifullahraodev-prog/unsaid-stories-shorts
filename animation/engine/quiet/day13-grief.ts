// Day 13 remake, speech shot 3 (1.875 s): "They didn't die | so we could run!"  Pure motion on Rig 2.
//  0 the man who was saved kneels bowed over his friend, holding his hand   0.5 the words reach him, his head comes up
//  beat 2 (0.94) CUT: the young soldier, eyes down   1.2 his chin comes up
import { Key, Pt, sample, Solved, solvePose } from "./rig2";
import { BEAT } from "./day13-duel";
import { headPt, reachTo } from "./day13-save";
import { bearer } from "./day13-bearer";
export const GRIEF_S = 1.875, CUT3 = 2 * BEAT, KX = 250, DX = -236;     // world x = KX - x (mourner), DX - x (the dead man)
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const two = (p: ReturnType<typeof sample>, F: { at: Pt; a: number }, B: { at: Pt; a: number }) => solvePose(p, [{ limb: "footF", t0: -9, t1: 99, at: F.at, a: () => F.a }, { limb: "footB", t0: -9, t1: 99, at: B.at, a: () => B.a }], 0);
/** the clasped hands, world space */
export const clasp = (t: number): Pt => { const g = sm((t - 0.42) / 0.16); return [58 + 16 * g, -112 - 12 * g + 1.6 * Math.sin(t * 40) * (1 - g)]; };
export const dead = (t: number): Solved => { const r = bearer(3), c = clasp(t); return reachTo(r, "F", [DX - c[0], c[1]], 1); };
const M: Key[] = [{ t: -0.1, x: 0, y: -100, hips: 25, chest: 30, neck: 22 }, { t: 0.14, x: 1, y: -99, hips: 26, chest: 33, neck: 25 }, { t: 0.34, x: 0, y: -100, hips: 25, chest: 30, neck: 22 }, { t: 0.46, x: 1, y: -99, hips: 26, chest: 32, neck: 26 },
  { t: 0.66, x: -4, y: -102, hips: 20, chest: 18, neck: -14 }, { t: 0.78, x: -4, y: -102, hips: 19, chest: 17, neck: -22 }, { t: 1.2, x: -4, y: -102, hips: 19, chest: 18, neck: -20 }];
export const mourner = (t: number): Solved => {
  const p = sample({ keys: M, contacts: [] }, t), q = 1 - sm((t - 0.44) / 0.14); p.chest += 1.5 * q * Math.sin(t * 34); p.neck += 1.6 * q * Math.sin(t * 34 + 0.8);
  let r = two(p, { at: [-84, 0], a: 66 }, { at: [-102, 0], a: 66 }); const c = clasp(t);
  r = reachTo(r, "F", [KX - c[0], c[1]], 1); return reachTo(r, "B", [KX - c[0] - 16, c[1] + 12], 1);
};
export const offBy = (t: number) => { const c = clasp(t), m = mourner(t), d = dead(t); return Math.max(Math.hypot(KX - m.handF[0] - c[0], m.handF[1] - c[1]), Math.hypot(DX - d.handF[0] - c[0], d.handF[1] - c[1])); };
/* ---------- the young soldier ---------- */
const Y: Key[] = [{ t: 0.8, x: 0, y: -198, hips: 3, chest: 9, neck: 15 }, { t: 1.1, x: 0, y: -197, hips: 3, chest: 10, neck: 18 }, { t: 1.2, x: 0, y: -196, hips: 3, chest: 11, neck: 19 }, { t: 1.36, x: -2, y: -204, hips: -1, chest: -5, neck: -20 }, { t: 1.46, x: -2, y: -203, hips: -1, chest: -4, neck: -16 }, { t: 2, x: -2, y: -204, hips: -2, chest: -5, neck: -18 }];
export const young = (t: number): Solved => {
  const p = sample({ keys: Y, contacts: [] }, t), q = 1 - sm((t - 1.2) / 0.16); p.chest += 0.8 * q * Math.sin(t * 68); p.neck += 0.9 * q * Math.sin(t * 77 + 1);
  let r = two(p, { at: [34, 0], a: 0 }, { at: [-46, 0], a: 6 }); const S = r.shoulder, g = sm((t - 1.22) / 0.16);
  r = reachTo(r, "F", [S[0] + lerp(24, 24, g), S[1] + lerp(92, 58, g)], 1); return reachTo(r, "B", [S[0] + 8, S[1] + 122], 1);
};
void headPt; void lerp;
