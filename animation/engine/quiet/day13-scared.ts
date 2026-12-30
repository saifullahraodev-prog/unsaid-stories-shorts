// Day 13 remake, opening shot 3: the young soldier (1.875 s = 4 beats). Pure motion on Rig 2; he sits curled on the trench floor, facing +x.
//  0 a shell lands above him: he curls up   beat 1 (0.47) another   0.75-1.38 it goes quiet, he dares to look up   beat 3 (1.41) the closest one slams him down   1.65 eyes open again
import { headPt, Key, Pt, sample, Solved, solvePose } from "./rig2";
import { BEAT } from "./day13-duel";
import { Hold, path } from "./day13-surge";
import { reachTo } from "./day13-save";
export const SCARED_S = 1.875, BOOMS = [0, BEAT, 3 * BEAT];
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const K: Key[] = [
  { t: -0.1, x: 0, y: -22, hips: 6, chest: 20, neck: -6 }, { t: 0, x: 0, y: -22, hips: 7, chest: 22, neck: -4, hard: ["chest", "neck"] },
  { t: 0.07, x: 4, y: -17, hips: 14, chest: 42, neck: 14 }, { t: 0.18, x: 3, y: -19, hips: 12, chest: 36, neck: 10 }, { t: BEAT, x: 2, y: -20, hips: 10, chest: 30, neck: 5, hard: ["chest", "neck"] },
  { t: BEAT + 0.07, x: 6, y: -17, hips: 14, chest: 41, neck: 15 }, { t: 0.7, x: 5, y: -19, hips: 12, chest: 37, neck: 11 },
  { t: 0.98, x: 0, y: -22, hips: 4, chest: 15, neck: -14 }, { t: 1.2, x: 0, y: -22, hips: 3, chest: 13, neck: -19 }, { t: 3 * BEAT, x: 0, y: -22, hips: 4, chest: 15, neck: -17, hard: ["chest", "neck", "hips", "y"] },
  { t: 3 * BEAT + 0.075, x: 9, y: -15, hips: 17, chest: 46, neck: 18 }, { t: 1.6, x: 7, y: -18, hips: 14, chest: 40, neck: 13 }, { t: 1.8, x: 5, y: -19, hips: 12, chest: 33, neck: 2 }, { t: 2, x: 5, y: -19, hips: 12, chest: 32, neck: 0 }];
// the heels scrape in a little closer each time
const F: Hold[] = [{ t0: -1, t1: 0.02, at: [128, 0] }, { t0: 0.1, t1: 1.42, at: [121, 0] }, { t0: 1.5, t1: 9, at: [111, 0] }], B: Hold[] = [{ t0: -1, t1: 0.49, at: [104, 0] }, { t0: 0.57, t1: 9, at: [94, 0] }];
/** how hard he shakes */
export const shake = (t: number) => 0.7 + BOOMS.reduce((v, a) => (t >= a ? Math.max(v, 1.5 * (1 - sm((t - a) / 0.5))) : v), 0);
export const kid = (t: number): Solved => {
  const p = sample({ keys: K, contacts: [] }, t), q = shake(t), flat = (h: Hold[]) => { const s = path(h, t); return { at: [s.at[0], 0] as Pt, a: 0 }; }, fF = flat(F), fB = flat(B), br = Math.sin(t * 2 * Math.PI * 2.4);
  p.chest += 1.1 * q * Math.sin(t * 71) + 1.6 * br; p.neck += 1.3 * q * Math.sin(t * 83 + 1) - 1.2 * br; p.hips += 0.5 * q * Math.sin(t * 64 + 2);
  let r = solvePose(p, [{ limb: "footF", t0: -9, t1: 99, at: fF.at, a: () => 0 }, { limb: "footB", t0: -9, t1: 99, at: fB.at, a: () => 0 }], 0);
  // both hands hold the helmet down; when he looks up they loosen a little
  const o = sm((t - 0.76) / 0.2) * (1 - sm((t - 3 * BEAT) / 0.05));
  const g = sm((t - 0.72) / 0.24) * (1 - sm((t - 3 * BEAT + 0.01) / 0.08)), H = headPt(r, [36, -484]), N: Pt = [r.kneeF[0] + 8, r.kneeF[1] - 14];
  // the front hand slips down to his knee when he dares to look, on an arc in front of the face
  r = reachTo(r, "F", [lerp(H[0], N[0], g) + 46 * Math.sin(Math.PI * g), lerp(H[1], N[1], g)], 1); r = reachTo(r, "B", headPt(r, [lerp(44, 60, o), lerp(-494, -474, o)]), 1); return r;
};
export { headPt };
/* ---------- the earth that comes down on him ---------- */
const G = 2750;
export type Clod = { t0: number; x: number; z: number; v: number; s: number };
/** where a clod is at time t: it falls from the parapet, knocks on the helmet if that is in its way, and ends on the floor */
export const clodAt = (c: Clod, t: number, top: number): { x: number; y: number; r: number; rest: number } | null => {
  const u = t - c.t0; if (u < 0) return null; const fall = (a: number) => top + c.v * a + (G / 2) * a * a, th = (y: number) => (-c.v + Math.sqrt(c.v * c.v + 2 * G * (y - top))) / G;
  // first guess of the helmet, taken at the moment he is reached
  let tk = 0, hit = false; for (let i = 0, y = -290; i < 3; i++) { tk = th(y); const h = headPt(kid(c.t0 + tk), [4, -440]), d = c.x - h[0]; hit = Math.abs(d) < 52; y = h[1] - Math.sqrt(Math.max(0, 58 * 58 - d * d)); if (!hit) break; }
  const rot = 420 * (c.s % 2 ? 1 : -1);
  if (hit && u > tk) { const h = headPt(kid(c.t0 + tk), [4, -440]), d = (c.x - h[0]) / 58, w = u - tk, y0 = fall(tk), vx = d * 300 + (c.s % 5 - 2) * 26, vy = -230 - 24 * (c.s % 6), tl = (-vy + Math.sqrt(vy * vy + 2 * G * -y0)) / G, k = Math.min(w, tl); return { x: c.x + vx * k, y: y0 + vy * k + (G / 2) * k * k, r: rot * (tk + 1.6 * k), rest: w - tl }; }
  const tl = th(0), k = Math.min(u, tl); return { x: c.x + (c.s % 7 - 3) * 6 * k, y: fall(k), r: rot * k, rest: u - tl };
};
