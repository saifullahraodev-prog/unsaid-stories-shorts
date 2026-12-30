// The three men of the Day 13 wide shot on RIG 2 (owner: "Fix the hits", 2026-12-29). Pure motion, no drawing.
// Run = runRig (planted feet never slide). At the hit the fall STARTS from that very run pose and speed, so nothing snaps:
//   "fwd"  = the legs give way, he drops to his knees and pitches onto his chest
//   "back" = the bullet stops his chest, his legs run out from under him, he lands seat, back, head
// The rifle leaves the hands on its own path: gravity, muzzle dips, touches down, slaps flat, rests.
import { Clip, ik, Key, Pose, Pt, sample, Solved, solvePose, UPPER, FORE } from "./rig2";
import { runRig, run2Stride } from "./rig2-gait";
export type Man = { id: string; x0: number; v: number; ph: number; look: number; lane: number; face: "charge" | "fear"; hit?: { at: number; kind: "fwd" | "back" } };
/** x0 = where he is at t 0; ph = where in the step he starts (so a foot has just landed when he is hit); lane = nearer the camera (+) */
export const MEN: Man[] = [
  { id: "w2r3", x0: -145, v: 560, ph: 0.3, look: 2, lane: -26, face: "fear" },
  { id: "w2r1", x0: 985, v: 560, ph: 0.11, look: 0, lane: 0, face: "charge", hit: { at: 0.5, kind: "fwd" } },
  { id: "w2r2", x0: 375, v: 560, ph: 0.2, look: 1, lane: 40, face: "charge", hit: { at: 1.0, kind: "back" } },
];
export const EFF = 0.85, GROUND = 1492, WOUND: Pt = [2, -312], G = 2750;          // 280 units = 1 m, so gravity = 2750 units/s2
const RAD = Math.PI / 180, STR = run2Stride(EFF);
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** a point drawn in the chest frame (original coordinates) -> rig space */
export const chestPt = (r: Solved, q: Pt): Pt => { const a = r.chestAng * RAD, x = q[0], y = q[1] + 368; return [r.shoulder[0] + x * Math.cos(a) - y * Math.sin(a), r.shoulder[1] + x * Math.sin(a) + y * Math.cos(a)]; };
const GRIP_F: Pt = [64, -318], GRIP_B: Pt = [132, -330];
const running = (m: Man, t: number) => {
  const q = m.ph + (m.v * t) / STR, g = runRig(q, EFF), p: Pose = { ...g.rig.pose };
  for (const [s, at] of [["F", GRIP_F], ["B", GRIP_B]] as const) { const r = ik(g.rig.shoulder, chestPt(g.rig, at), UPPER, FORE, 1); p[`sh${s}`] = r.up + g.rig.chestAng; p[`el${s}`] = r.bend; }
  return { rig: solvePose(p, g.contacts, q), contacts: g.contacts, q };
};
const FWD: Key[] = [
  // the chest is punched back while the hips keep going; the hands open
  { t: 0.06, y: -200, hips: 0, chest: -15, neck: 16 },
  { t: 0.13, y: -188, hips: 1, chest: -14, neck: -12, shF: 66, elF: 46, shB: 82, elB: 30, hpF: 24, knF: 62, ftF: 20 },
  // the front leg takes no weight: both knees go down
  { t: 0.24, y: -150, hips: 8, chest: 2, neck: -12, shF: 60, elF: 40, shB: 66, elB: 34, hpF: 34, knF: 92, ftF: 40, hpB: 6, knB: 60, ftB: 40 },
  { t: 0.33, y: -123, hips: 17, chest: 14, neck: 10, shF: 48, elF: 36, shB: 52, elB: 40, hpF: 22, knF: 92, ftF: 62, hpB: 10, knB: 80, ftB: 62, hard: ["y"] },
  // hangs there a beat, then pitches over
  { t: 0.42, y: -119, hips: 34, chest: 14, neck: 14, shF: 84, elF: 22, shB: 66, elB: 40, hpF: 26, knF: 84, ftF: 62, hpB: 16, knB: 76, ftB: 62 },
  { t: 0.55, y: -74, hips: 70, chest: 2, neck: -4, shF: 146, elF: 16, shB: 110, elB: 50, hpF: 18, knF: 44, ftF: 66, hpB: 14, knB: 40, ftB: 66 },
  { t: 0.62, y: -30, hips: 88, chest: -11, neck: -16, shF: 160, elF: 4, shB: 136, elB: 34, hpF: 10, knF: 8, ftF: 74, hpB: 6, knB: 14, ftB: 74, hard: ["y", "hips"] },
  { t: 0.67, y: -37, hips: 86, chest: -14, neck: -20 },
  { t: 0.73, y: -28, hips: 89, chest: -11, neck: -12, shF: 158, elF: 2, shB: 148, elB: 16, hpF: 8, knF: 4, ftF: 76, hpB: 4, knB: 9, ftB: 76, hard: ["y"] },
  { t: 0.9, y: -28, hips: 89, chest: -11, neck: -10, shF: 158, elF: 2, shB: 149, elB: 14 },
];
const FWD_X: [number, number][] = [[0.06, 32], [0.13, 66], [0.24, 108], [0.33, 134], [0.42, 146], [0.55, 172], [0.62, 186], [0.73, 192], [0.9, 192]];
const BACK: Key[] = [
  { t: 0.05, y: -202, hips: -4, chest: -14, neck: 18 },
  { t: 0.13, y: -194, hips: -14, chest: -24, neck: -14, shF: 78, elF: 42, shB: 92, elB: 30, hpB: 34, knB: 74, ftB: 10 },
  { t: 0.25, y: -156, hips: -30, chest: -18, neck: -16, shF: 112, elF: 26, shB: 128, elB: 22, hpF: 26, knF: 34, ftF: -8, hpB: 60, knB: 66, ftB: 4 },
  { t: 0.36, y: -94, hips: -44, chest: -4, neck: 4, shF: 112, elF: 24, shB: 134, elB: 20, hpF: 58, knF: 40, ftF: 0, hpB: 72, knB: 62, ftB: 6 },
  { t: 0.45, y: -28, hips: -54, chest: 8, neck: 16, shF: 88, elF: 22, shB: 134, elB: 16, hpF: 64, knF: 44, ftF: 8, hpB: 74, knB: 70, ftB: 8, hard: ["y"] },
  { t: 0.54, y: -29, hips: -87, chest: 3, neck: 10, shF: 58, elF: 18, shB: 152, elB: 12, hpF: 56, knF: 36, ftF: 14, hpB: 68, knB: 76, ftB: 10, hard: ["hips"] },
  { t: 0.58, y: -36, hips: -84, chest: 6, neck: 6, hard: ["neck"] },
  { t: 0.63, neck: 14, shF: 10, elF: 6, hpF: 36, knF: 22, ftF: 14, shB: 178, elB: 8, hpB: 56, knB: 92, ftB: 0, hard: ["shF"] },
  { t: 0.66, y: -28, hips: -88, chest: 5, hard: ["y"] },
  { t: 0.72, neck: 9, shF: 6, hpF: 6, knF: 9, ftF: 6, hpB: 48, knB: 94, ftB: 0, shB: 191, elB: 3, hard: ["hpF"] },
  { t: 0.9, y: -28, hips: -88, chest: 5, neck: 8, shF: 2, elF: 2, shB: 192, elB: 2, hpF: 9, knF: 12, ftF: 6, hpB: 46, knB: 92, ftB: 0 },
];
const BACK_X: [number, number][] = [[0.05, 26], [0.13, 60], [0.25, 98], [0.36, 122], [0.45, 134], [0.54, 146], [0.66, 154], [0.9, 156]];
const made = new Map<string, { clip: Clip; hx: number; hand: Pt; rot: number }>();
const fallOf = (m: Man) => {
  let c = made.get(m.id); if (c) return c;
  const h = m.hit!, hx = running(m, h.at).rig.pose.x, X = h.kind === "fwd" ? FWD_X : BACK_X;
  const pre: Key[] = [-0.05, -0.025, 0].map((u) => ({ t: u, ...running(m, h.at + u).rig.pose }));
  const now = running(m, h.at), st = h.kind === "fwd" ? "footB" : "footF", pin = now.contacts.find((k) => k.limb === st)!, roll = pin.a as (q: number) => number;
  const keys = [...pre, ...(h.kind === "fwd" ? FWD : BACK).map((k) => { const x = X.find((e) => e[0] === k.t); return x ? { ...k, x: hx + x[1] } : k; })];
  const end = h.kind === "fwd" ? 0.2 : 0.19, a0 = roll(now.q);
  const contacts = [{ limb: st, t0: -1, t1: end, at: pin.at, out: h.kind === "fwd" ? 0.14 : 0.26, a: (u: number) => (h.kind === "fwd" ? roll(now.q + (m.v * Math.min(u, end)) / STR) : lerp(a0, -22, sm(u / end))) }] as Clip["contacts"];
  c = { clip: { keys, contacts }, hx, hand: now.rig.handF, rot: now.rig.chestAng - 7 }; made.set(m.id, c); return c;
};
/** the rifle's lowest points (stock heel, magazine, muzzle): it can never sink into the mud at any angle */
const LOW: Pt[] = [[-106, 28], [38, 31], [202, -6]];
export const rifleRest = (r: number) => -Math.max(...LOW.map(([x, y]) => x * Math.sin(r * RAD) + y * Math.cos(r * RAD)));
export type Rifle = { x: number; y: number; r: number; held: boolean };
const rifleAt = (m: Man, u: number): Rifle => {
  const f = fallOf(m), vx = m.hit!.kind === "fwd" ? 60 : 30, vy = -150, REST = -1.2;
  const R: [number, number][] = [[0, f.rot], [0.2, 10], [0.4, 27], [0.485, 25], [0.56, REST], [0.6, 5], [0.65, REST]];
  let r = REST; for (let i = 1; i < R.length; i++) if (u <= R[i][0]) { const k = (u - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); r = lerp(R[i - 1][1], R[i][1], i < 3 ? k : k * k * 0.6 + k * 0.4); break; }
  const slide = u < 0.5 ? vx * u : vx * 0.5 + 14 * (1 - Math.exp(-(u - 0.5) * 9));
  return { x: f.hand[0] + slide, y: Math.min(f.hand[1] + vy * u + (G / 2) * u * u, rifleRest(r)), r, held: false };
};
export type Shot = { rig: Solved; ox: number; rifle: Rifle; u: number; lie: number; slack: number };
/** everything about one man at time t (seconds into the shot); ox = world x of his rig's origin */
export const manAt = (m: Man, t: number): Shot => {
  const ox = m.x0 - runRig(m.ph, EFF).x, u = m.hit ? t - m.hit.at : -1;
  if (u < 0) { const g = running(m, t); return { rig: g.rig, ox, rifle: { x: g.rig.handF[0], y: g.rig.handF[1], r: g.rig.chestAng - 7, held: true }, u, lie: 0, slack: 0 }; }
  const f = fallOf(m), rig = solvePose(sample(f.clip, u), f.clip.contacts, u);
  return { rig, ox, rifle: rifleAt(m, u), u, lie: sm((u - 0.3) / 0.32), slack: c01(u / 0.06) };
};
