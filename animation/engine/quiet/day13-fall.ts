// Day 13 remake: the hit (4.92 s), "I said advance" (0.93 s) and the sunrise (4.77 s). Pure motion on Rig 2.
//  HIT  0.12 a shell lands right in front of him   0.2-1.42 slow motion: he is thrown back, over, and lands on his face   1.6 what he sees: his men falling back
//  2.6 his hand   3.0 it closes in the mud, his eyes open   3.3 he pushes himself up   3.655 "I said..."   4.1 one knee   4.45 he stands
//  He lands where montage bar 1 finds him: beside our trench, world x = XC of day13-surge.ts.
import { headPt, Key, Pose, Pt, sample, Solved, solvePose } from "./rig2";
import { Fighter } from "./day13-duel";
import { commander } from "./day13-surge";
import { reachTo } from "./day13-save";
import { chief, CX, flagAt, gz } from "./day13-plant";
import { onPole } from "./day13-flag";
import { armed, front, HALF, hold, lead, runner, sm, track, two } from "./day13-vow";
export const HIT_S = 4.92, SAID_S = 0.93, SUN_S = 4.77, BANG = 0.12, FLY = 0.2, LAND = 1.42, POV = 1.6, HAND = 2.6, UP = 3.3, GRIP = 3.0;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/* ---------- thrown ---------- */
export const HX = lead(HALF + BANG), F0 = front(HALF + BANG).pose;
const T0: Key[] = [{ ...F0, t: BANG }, { ...F0, t: FLY, x: F0.x - 10, y: -224, hips: -14, chest: -16, neck: 14, hard: ["x", "hips"] },
  { t: 0.42, x: HX - 120, y: -404, hips: -62, chest: -22, neck: 18, shF: 104, elF: 24, shB: 70, elB: 30, hpF: 58, knF: 44, ftF: 0, hpB: 30, knB: 26, ftB: 0 },
  { t: 0.72, x: HX - 226, y: -478, hips: -138, chest: 14, neck: 16, shF: 138, elF: 30, shB: 104, elB: 40, hpF: 62, knF: 74, ftF: 10, hpB: 34, knB: 58, ftB: 20 },
  { t: 1.06, x: HX - 326, y: -352, hips: -216, chest: 12, neck: 4, shF: 128, elF: 34, shB: 150, elB: 24, hpF: 40, knF: 60, ftF: 30, hpB: 16, knB: 44, ftB: 40 },
  { t: LAND, x: HX - 410, y: -40, hips: -272, chest: -10, neck: -14, shF: 150, elF: 24, shB: 142, elB: 30, hpF: 10, knF: 14, ftF: 74, hpB: 6, knB: 16, ftB: 74, hard: ["y", "hips"] },
  { t: LAND + 0.07, x: HX - 420, y: -58, hips: -277, chest: -14, neck: -8, knF: 22, knB: 26 }, { t: LAND + 0.16, x: HX - 424, y: -34, hips: -274, chest: -8, neck: -2, shF: 152, elF: 30, shB: 148, elB: 34, hpF: 8, knF: 8, ftF: 76, hpB: 4, knB: 10, ftB: 76 }, { t: 2, x: HX - 424, y: -34, hips: -274, chest: -8, neck: -2 }];
export const thrown = (t: number): Solved => (t < BANG ? front(HALF + t) : solvePose(sample({ keys: T0, contacts: [] }, t), [], 0));
/* ---------- getting up (own space: 0 = where he stands in bar 1) ---------- */
const R: Key[] = [{ t: 2.5, x: 62, y: -32, hips: 86, chest: -8, neck: -2, hpF: 8, knF: 8, ftF: 76, hpB: 4, knB: 10, ftB: 76 }, { t: GRIP - 0.04, x: 62, y: -32, hips: 86, chest: -8, neck: -2 }, { t: GRIP + 0.14, x: 62, y: -32, hips: 86, chest: -14, neck: -16 }, { t: UP, x: 62, y: -32, hips: 86, chest: -13, neck: -14, hpF: 8, knF: 8, ftF: 76, hpB: 4, knB: 10, ftB: 76 },
  { t: 3.5, x: 56, y: -38, hips: 80, chest: -34, neck: -20 }, { t: 3.6, x: 54, y: -38, hips: 80, chest: -33, neck: -12 }, { t: 3.76, x: 34, y: -78, hips: 66, chest: -14, neck: -18 }, { t: 3.92, x: 8, y: -108, hips: 50, chest: 8, neck: -26 }, { t: 4.1, x: -14, y: -116, hips: 22, chest: 18, neck: 10 }, { t: 4.24, x: -14, y: -114, hips: 21, chest: 21, neck: 14 }, { t: 4.42, x: -12, y: -117, hips: 20, chest: 16, neck: 0 },
  { t: 4.56, x: 4, y: -146, hips: 27, chest: 18, neck: -12 }, { t: 4.74, x: -2, y: -192, hips: 9, chest: 6, neck: -4 }, { t: 4.92, x: -10, y: -199, hips: 4, chest: 6, neck: 2 }, { t: 5.2, x: -10, y: -199, hips: 4, chest: 6, neck: 2 }];
export const rise = (t: number): Solved => {
  const p = sample({ keys: R, contacts: [] }, t), br = sm((t - 4.05) / 0.1) * (1 - sm((t - 4.4) / 0.1)); p.chest += 2 * br * Math.sin(t * 15); if (t > UP && t < 4) p.chest += 0.9 * Math.sin(t * 60);
  const bx = lerp(-122, -72, sm((t - 4.5) / 0.2)), ba = lerp(64, 14, sm((t - 4.5) / 0.24)), by = -26 * Math.sin(Math.PI * c01((t - 4.5) / 0.2));
  let r = solvePose(p, [{ limb: "footB", t0: 3.84, t1: 99, at: [bx, by], in: 0.32, a: () => ba }, { limb: "footF", t0: 4.04, t1: 99, at: [50, 0], in: 0.26, a: () => 0 }], t);
  const F = track([[2.5, 306, -14], [GRIP - 0.03, 306, -14], [GRIP + 0.1, 292, -14], [UP, 290, -14], [3.5, 236, -14], [3.72, 214, -14], [3.98, 170, -14], [4.1, 72, -112], [4.44, 70, -110], [4.74, 34, -206], [5.2, 30, -204]], t), B = track([[2.5, 236, -14], [UP, 236, -14], [3.5, 200, -14], [3.9, 160, -14], [4.1, 22, -194], [4.44, 24, -190], [4.76, 14, -258], [5.2, 14, -262]], t);
  r = reachTo(r, "F", F, 1); return reachTo(r, "B", B, 1);
};
/** men who give up: they run back to the trench (own space faces +x; drawn mirrored) */
export const back = (t: number, ph: number) => runner(t, { x0: 0, v: 470, E: 0.6, ph });
/** the one who stops and looks at him, rifle sinking */
export const doubt = (t: number): Fighter => { const k = sm((t - POV - 0.3) / 0.5); return hold({ x: 8 - 10 * k, y: -200, hips: 2, chest: lerp(2, 8, k) + 0.8 * Math.sin(t * 50), neck: lerp(-6, 10, k) }, 48, -40, 0, { x: 52, y: lerp(50, 104, k), r: lerp(-58, -76, k) }); };
/** men thrown flat against the ground by the blast, close behind him */
export const cower = (t: number, ph: number): Fighter => hold({ x: 0, y: -106 + 3 * Math.sin(t * 9 + ph), hips: 32, chest: 30 + 0.9 * Math.sin(t * 60 + ph * 5), neck: -4 }, 62, -34, 34, { x: 44, y: 84, r: -70 });
/* ---------- "I said advance": ends in the first pose of montage bar 1 ---------- */
export const snarl = (t: number): Solved => {
  const a = commander(0).rig, k = sm((t - 0.06) / 0.4), q = a.pose, j = 1.1 * Math.sin(t * 66) * (1 - sm((t - 0.86) / 0.06)), p: Pose = { ...q, x: lerp(-8, q.x, k), y: lerp(-197, q.y, k), hips: lerp(4, q.hips, k), chest: lerp(9, q.chest, k) + j, neck: lerp(9, q.neck, k) - j * 0.6 };
  let r = two(p, { at: [34, 0], a: 0 }, { at: [-72, 0], a: 14 }); const S = r.shoulder, s0 = a.shoulder, h = track([[0, 38, 128], [0.12, 52, 112], [0.42, a.handF[0] - s0[0], a.handF[1] - s0[1]], [1.2, a.handF[0] - s0[0], a.handF[1] - s0[1]]], t);
  r = reachTo(r, "F", [S[0] + h[0] + j, S[1] + h[1]], 1); return reachTo(r, "B", [S[0] + 26, S[1] + 104], 1);
};
/* ---------- sunrise ---------- */
/** a man cheering, then quiet, looking up at the flag; pumps his rifle while w = 1 */
export const glad = (t: number, ph: number): Fighter => { const w = 1 - sm((t - 2.3 - 0.35 * ph) / 0.45), up = 0.5 - 0.5 * Math.cos((t * 1.07 + ph) * 6.283), hi = lerp(0, 0.55 + 0.45 * up, w), d = 1 - Math.abs(2 * up - 1); return hold({ x: 8, y: -204 + 9 * d * w + 0.8 * Math.sin(t * 2.6 + ph * 6), hips: 2 - 4 * hi, chest: -2 - 6 * hi + 0.8 * Math.sin(t * 2.6 + ph * 6), neck: -9 - 4 * w }, 50, -40, 0, { x: lerp(50, 42, hi), y: lerp(58, -124, hi), r: lerp(-66, -78, hi) }); };
export const BOY = 300, TOUCH2 = 2.35;
export const lad = (t: number): Fighter => { const u = sm((t - TOUCH2) / 0.1) * (1 - sm((t - TOUCH2 - 0.1) / 0.3)), s = sm((t - TOUCH2 - 0.15) / 0.5); return hold({ x: 4, y: -202 + 6 * u, hips: -1, chest: -4 + 4 * u + 0.6 * Math.sin(t * 2.4), neck: lerp(-20, -13, s) + 6 * u }, 34, -46, 0, { x: 40, y: 78, r: -80 }); };
export const shoulderOf = (t: number): Pt => { const r = lad(t).rig; return [BOY - r.shoulder[0] + 4, r.shoulder[1] - 14]; };
/** the commander beside the flag: the fist comes down, and the hand goes to the boy's shoulder (own space faces -x of the world) */
export const victor = (t: number): Solved => {
  const c0 = chief(2).rig, o = flagAt(2), k = sm((t - 0.9) / 0.6), b = 0.9 * Math.sin(t * 2.2); let p: Pose = { ...c0.pose, x: lerp(c0.pose.x, 16, k), y: lerp(c0.pose.y, -200, k), hips: lerp(c0.pose.hips, -1, k), chest: lerp(c0.pose.chest, -4, k) + b, neck: lerp(c0.pose.neck, -10, k) - 5 * sm((t - 1.4) / 0.6) };
  let r = two(p, { at: [98, 0], a: 0 }, { at: [-62, 0], a: 4 }); const g = onPole(o.foot, o.r, 226), S = r.shoulder, s = shoulderOf(t), up: Pt = [S[0] - 126, S[1] - 86 + 5 * Math.sin(t * 13) * (1 - k)], low: Pt = [S[0] - 40, S[1] + 136], on: Pt = [CX - s[0], s[1]], a = sm((t - 0.9) / 0.6), z = sm((t - 1.85) / 0.5);
  r = reachTo(r, "F", [CX - g[0], g[1]], 1);
  const swing: Pt = [S[0] - 148, S[1] + 34], m = (q: Pt, w: Pt, e: number): Pt => [lerp(q[0], w[0], e), lerp(q[1], w[1], e)], A = m(m(up, swing, a), m(swing, low, a), a), Z = m(m(low, [S[0] - 130, S[1] + 50], z), m([S[0] - 130, S[1] + 50], on, z), z);
  return reachTo(r, "B", t < 1.85 ? A : Z, 1);
};
export const offBoy = (t: number) => { const v = victor(t), s = shoulderOf(t); return Math.hypot(CX - v.handB[0] - s[0], v.handB[1] - s[1]); };
export { armed, gz, headPt };
