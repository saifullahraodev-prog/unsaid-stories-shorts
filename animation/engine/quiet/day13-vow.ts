// Day 13 remake, speech end (3.75 s) and the charge (3.75 s). Pure motion on Rig 2.
//  VOW  0.57 "Today..." he lifts his head   1.5 "we finish" fist up   CUT 1.875 the men stand one by one: 2.0, 2.36, 2.72; 2.86-3.28 the young soldier takes his rifle, last
//  CHARGE  0.3 pistol out   0.46 he turns to the enemy   0.8 "ADVANCE!!" pistol to the sky   1.4 the men throw their rifles up and go   1.5 he goes first   1.875 the line runs with him
import { Key, Pose, Pt, sample, Solved, solvePose } from "./rig2";
import { fighter, Fighter, rifleClip } from "./day13-duel";
import { Hold, path, solveTo } from "./day13-surge";
import { runRig, run2Stride } from "./rig2-gait";
import { reachTo } from "./day13-save";
export const VOW_S = 3.75, CHARGE_S = 3.75, HALF = 1.875, TAKE = 3.28;
const RAD = Math.PI / 180, c01 = (v: number) => Math.max(0, Math.min(1, v)); export const sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** a point through timed keys, eased between them */
export const track = (K: [number, number, number][], t: number): Pt => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = sm((t - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };
export const rot = (p: Pt, r: number): Pt => [p[0] * Math.cos(r * RAD) - p[1] * Math.sin(r * RAD), p[0] * Math.sin(r * RAD) + p[1] * Math.cos(r * RAD)];
export const two = (p: Pose, F: { at: Pt; a: number }, B: { at: Pt; a: number }) => solvePose(p, [{ limb: "footF", t0: -9, t1: 99, at: F.at, a: () => F.a }, { limb: "footB", t0: -9, t1: 99, at: B.at, a: () => B.a }], 0);
/** one frozen pose with a rifle: hip, lean, feet, rifle from the shoulder */
export const hold = (b: { x: number; y: number; hips: number; chest: number; neck: number }, fF: number, fB: number, aB: number, g: { x: number; y: number; r: number }): Fighter => fighter([{ t: 0, ...b }], [{ t0: -1, t1: 9, x: fF }], [{ t0: -1, t1: 9, x: fB, a0: aB, a1: aB }], rifleClip([{ t: 0, ...g }]), 0, {});
/* ---------- the vow: him (own space faces +x, drawn mirrored at PX) ---------- */
const V: Key[] = [{ t: -0.1, x: 10, y: -202, hips: 4, chest: 4, neck: 4 }, { t: 0.05, x: 10, y: -202, hips: 4, chest: 4, neck: 4 }, { t: 0.34, x: 8, y: -200, hips: 4, chest: 9, neck: 15 }, { t: 0.5, x: 8, y: -200, hips: 4, chest: 10, neck: 16 }, { t: 0.72, x: 9, y: -203, hips: 2, chest: 1, neck: -3 }, { t: 1.3, x: 9, y: -203, hips: 2, chest: 0, neck: -2 }, { t: 1.46, x: 5, y: -203, hips: -1, chest: -5, neck: 0 }, { t: 1.62, x: 18, y: -199, hips: 8, chest: 9, neck: 0 }, { t: 1.8, x: 16, y: -200, hips: 7, chest: 7, neck: 0 }, { t: 2.7, x: 14, y: -201, hips: 5, chest: 5, neck: 2 }, { t: 3.8, x: 12, y: -202, hips: 4, chest: 4, neck: 4 }];
export const vower = (t: number): Solved => {
  let r = two(sample({ keys: V, contacts: [] }, t), { at: [46, 0], a: 0 }, { at: [-34, 0], a: 0 }); const S = r.shoulder, sh = 1.6 * Math.sin(t * 52) * sm((t - 1.5) / 0.1) * (1 - sm((t - 2.6) / 0.4));
  const h = track([[0, 150, 2], [0.36, 52, 118], [0.6, 52, 116], [0.95, 78, 60], [1.42, 58, 40], [1.6, 84, -44], [2.2, 82, -36], [3.3, 78, -26]], t);
  r = reachTo(r, "F", [S[0] + h[0], S[1] + h[1] + sh], 1); return reachTo(r, "B", [S[0] - 34, S[1] + 138], 1);
};
/** a man who was crouching gets up, rifle across his chest */
export const riser = (t: number, at: number): Fighter => {
  const k = sm((t - at) / 0.36), dip = Math.sin(Math.PI * c01((t - at + 0.12) / 0.2)) * (1 - k), set = Math.sin(Math.PI * c01((t - at - 0.3) / 0.24)), tr = (1 - k) * 0.6 * Math.sin(t * 64 + at * 9);
  return hold({ x: lerp(0, 12, k), y: lerp(-116, -204, k) + 10 * dip + 5 * set, hips: lerp(16, 0, k) + 6 * dip, chest: lerp(8, -5, k) + tr, neck: lerp(-32, -15, k) }, 62, -34, lerp(34, 0, k), { x: lerp(56, 48, k), y: lerp(88, 56, k), r: lerp(-22, -64, k) + 4 * set });
};
/** the young soldier takes his rifle from the wall (own space, he stands at 78) */
export const GUN0 = { x: 100, y: -98, r: -98 };
export const taker = (t: number): Fighter => {
  const a = sm((t - 2.62) / 0.24), k = sm((t - 3.0) / 0.28), snap = Math.sin(Math.PI * c01((t - TAKE + 0.02) / 0.2)), look = sm((t - 2.5) / 0.16) * (1 - sm((t - 3.06) / 0.2));
  let r = two({ ...sample({ keys: [{ t: 0, x: 0, y: -203, hips: 0, chest: 0, neck: 0 }], contacts: [] }, 0), x: lerp(-2, 7, a * (1 - k)), y: -203 + 7 * a * (1 - k) + 4 * snap, hips: lerp(-2, 5, a * (1 - k)), chest: lerp(-5, 8, a * (1 - k)) - 2 * k, neck: lerp(-18, 16, look) + 2 * k }, { at: [34, 0], a: 0 }, { at: [-46, 0], a: 6 });
  const S = r.shoulder, g = { x: lerp(GUN0.x, S[0] + 48, k), y: lerp(GUN0.y, S[1] + 56, k) - 26 * Math.sin(Math.PI * k), r: lerp(GUN0.r, -64, k) - 5 * snap }, d = lerp(146, 62, k), b = rot([d, -4], g.r), rest: Pt = [S[0] + 26, S[1] + 104], f: Pt = [S[0] + 24, S[1] + 60];
  r = reachTo(r, "B", [lerp(rest[0], g.x + b[0], a), lerp(rest[1], g.y + b[1], a)], 1); const j = sm((t - 3.08) / 0.18); r = reachTo(r, "F", [lerp(f[0], g.x, j), lerp(f[1], g.y, j)], 1);
  return { rig: r, gun: g, reach: 0, free: t < 3.26 };
};
/* ---------- standing -> running, without a jump ---------- */
const stride = (E: number) => run2Stride(E);
export const intoRun = (base: Solved, u: number, o: { v: number; E: number; ph: number; x0: number }): { p: Pose; F: { at: Pt; a: number }; B: { at: Pt; a: number } } => {
  const k = sm(u / 0.2), g = runRig(o.ph + Math.max(0, u) * o.v / stride(o.E), o.E), dx = o.x0 - runRig(o.ph, o.E).x, q = g.rig, P = base.pose, mix = (a: Pt, b: Pt): Pt => [lerp(a[0], b[0] + dx, k), lerp(a[1], b[1], k)];
  return { p: { ...P, x: lerp(P.x, q.pose.x + dx, k), y: lerp(P.y, q.pose.y, k), hips: lerp(P.hips, q.pose.hips, k), chest: lerp(P.chest, q.pose.chest, k), neck: lerp(P.neck, q.pose.neck, k) }, F: { at: mix(base.footF, q.footF), a: lerp(base.shoeF, q.shoeF, k) }, B: { at: mix(base.footB, q.footB), a: lerp(base.shoeB, q.shoeB, k) } };
};
/** any body + rifle offset from the shoulder -> Fighter */
export const armed = (b: ReturnType<typeof intoRun>, g: { x: number; y: number; r: number }): Fighter => { let gun = { x: 0, y: 0, r: 0 }; const s = solveTo(b.p, b.F, b.B, (sh) => { gun = { x: sh[0] + g.x, y: sh[1] + g.y, r: g.r }; let gr = 69, h: Pt = [0, 0]; for (; gr > -60; gr--) { const q = rot([gr, -4], g.r); h = [gun.x + q[0], gun.y + q[1]]; if (Math.hypot(h[0] - sh[0], h[1] - sh[1]) < 153) break; } return [[gun.x, gun.y], h]; }); return { rig: s.rig, gun, reach: 0, free: false }; };
export const runner = (t: number, o: { x0: number; v: number; E: number; ph: number }): Fighter => { const g = runRig(o.ph + t * o.v / stride(o.E), o.E), dx = o.x0 - runRig(o.ph, o.E).x, q = g.rig; return armed({ p: { ...q.pose, x: q.pose.x + dx }, F: { at: [q.footF[0] + dx, q.footF[1]], a: q.shoeF }, B: { at: [q.footB[0] + dx, q.footB[1]], a: q.shoeB } }, { x: 58, y: 50 + 5 * Math.sin((o.ph + t * o.v / stride(o.E)) * 12.57), r: -58 }); };
/* ---------- the charge: him ---------- */
export const TURN = 0.46, SHOUT = 0.8, GO = 1.5, PR = 460;
const D: Key[] = [{ t: -0.1, x: 12, y: -202, hips: 4, chest: 4, neck: 4 }, { t: 0.05, x: 12, y: -202, hips: 4, chest: 4, neck: 4 }, { t: 0.28, x: 6, y: -199, hips: 3, chest: 8, neck: 6 }, { t: TURN, x: 6, y: -200, hips: 0, chest: 0, neck: 0 }, { t: 0.64, x: 8, y: -186, hips: 6, chest: 14, neck: 6 }, { t: SHOUT, x: 16, y: -206, hips: -5, chest: -13, neck: -9, hard: ["y", "chest", "hips"] }, { t: 0.9, x: 16, y: -201, hips: -3, chest: -9, neck: -10 }, { t: 1.3, x: 16, y: -203, hips: -4, chest: -10, neck: -9 }, { t: GO, x: 34, y: -186, hips: 16, chest: 14, neck: -14 }, { t: 2, x: 34, y: -186, hips: 16, chest: 14, neck: -14 }];
export const drawer = (t: number): { rig: Solved; right: boolean; gun: number } => {
  const right = t >= TURN, fF: { at: Pt; a: number } = { at: [46, 0], a: 0 }, fB: { at: Pt; a: number } = { at: [-34, 0], a: 26 * sm((t - 1.36) / 0.14) }, base = two(sample({ keys: D, contacts: [] }, Math.min(t, GO)), fF, fB);
  const H = track(t < TURN ? [[0, 78, -26], [0.24, 14, 122], [0.34, 14, 118], [TURN, 46, 92]] : [[TURN, 40, 92], [0.62, 78, 70], [0.7, 128, -40], [SHOUT, 108, -106], [1.34, 106, -108], [1.48, 146, -30], [2, 148, -34]], t), gun = t < TURN ? lerp(80, 20, sm((t - 0.34) / 0.12)) : track([[TURN, 10, 0], [0.66, -20, 0], [SHOUT, -74, 0], [1.34, -72, 0], [1.48, -10, 0], [2, -8, 0]], t)[0];
  const jit = t > SHOUT && t < 1.34 ? 2 * Math.sin(t * 60) : 0, B: Pt = t < SHOUT ? [-34, 138] : track([[SHOUT, -60, 120], [1.34, -58, 118], [1.5, -70, 100], [2, -70, 100]], t);
  if (t < GO) { const S = base.shoulder; let r = reachTo(base, "F", [S[0] + H[0], S[1] + H[1] + jit], 1); r = reachTo(r, "B", [S[0] + B[0], S[1] + B[1]], 1); return { rig: r, right, gun }; }
  const b = intoRun(base, t - GO, { v: 780, E: 0.9, ph: 0.44, x0: 34 }), sw = 34 * Math.sin((t - GO) * 14), s = solveTo(b.p, b.F, b.B, (sh) => [[sh[0] + H[0], sh[1] + H[1]], [sh[0] - 62 + sw, sh[1] + 104]]); return { rig: s.rig, right, gun };
};
/** the men below: rifles thrown up on the shout, then they go */
export const cheer = (t: number, at: number, ph: number): Fighter => {
  const up = sm((t - at) / 0.13) * (1 - sm((t - at - 0.42) / 0.16)), dip = Math.sin(Math.PI * c01((t - at + 0.16) / 0.16)), g0 = at + 0.5, pump = up * 12 * Math.sin((t - at) * 22), b = { x: 12, y: -204 + 14 * dip, hips: 5 * dip - 3 * up, chest: -5 + 8 * dip - 6 * up, neck: -15 }, g = { x: lerp(48, 42, up), y: lerp(56, -118, up) + pump, r: lerp(-64, -78, up) };
  if (t < g0) return hold(b, 62, -34, 0, g); return armed(intoRun(hold(b, 62, -34, 0, g).rig, t - g0, { v: 760, E: 0.85, ph: 0.44 + 0 * ph, x0: 12 }), { x: lerp(g.x, 58, sm((t - g0) / 0.2)), y: lerp(g.y, 50, sm((t - g0) / 0.2)), r: lerp(g.r, -34, sm((t - g0) / 0.2)) });
};
/** out in front, pistol forward (world x of his hip = lead(t)) */
export const VL = 640; export const lead = (t: number) => VL * t;
export const front = (t: number): Solved => { const E = 0.92, ph = 0.1, g = runRig(ph + t * VL / stride(E), E), dx = -runRig(ph, E).x, q = g.rig, c = (ph + t * VL / stride(E)) * 6.283; return solveTo({ ...q.pose, x: q.pose.x + dx, neck: q.pose.neck - 4 }, { at: [q.footF[0] + dx, q.footF[1]], a: q.shoeF }, { at: [q.footB[0] + dx, q.footB[1]], a: q.shoeB }, (sh) => [[sh[0] + 147, sh[1] - 30 + 6 * Math.sin(2 * c)], [sh[0] - 46 + 56 * Math.sin(c), sh[1] + 96 - 14 * Math.cos(2 * c)]]).rig; };
