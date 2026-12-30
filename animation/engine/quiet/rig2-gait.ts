// Walk and run on Rig 2 (owner request 2026-12-29). The approved key poses of gait.ts / day04-cast.tsx, as joint angles;
// every stance foot is pinned to one spot on the ground and rolls heel -> flat -> toe, so nothing slides.
// t = cycle time (1 = two steps, like walkGait / runCycle). Everything is a closed function of t: any frame can be drawn alone.
import { Contact, ik, pivot, Pose, Pt, SHIN, Solved, solvePose, THIGH } from "./rig2";

type Key = [number, number, number, number];                       // [t, thigh (+ forward, from vertical), knee fold, shoe (+ heel up)]; WALK/RUN thighs also drive the arms
const WALK: Key[] = [[0, 24, 6, -16], [0.14, 16, 18, 0], [0.30, -7, 4, 0], [0.48, -22, 12, 14], [0.60, -17, 40, 38], [0.72, 6, 56, 22], [0.84, 25, 28, -4], [0.94, 28, 6, -16]];
const RUN: Key[] = [[0, 24, 18, -4], [0.12, 6, 42, 0], [0.25, -28, 10, 48], [0.38, -32, 66, 62], [0.52, -6, 120, 50], [0.70, 44, 106, 22], [0.86, 46, 44, 0]];
const herm = (keys: Key[], t: number, j: 1 | 2 | 3) => {
  const n = keys.length, u = ((t % 1) + 1) % 1;
  let i = 0; for (let q = 0; q < n; q++) if (keys[q][0] <= u) i = q;
  const at = (q: number) => { const m = ((q % n) + n) % n; return [keys[m][0] + Math.floor(q / n), keys[m][j]]; };
  const [t0, p0] = at(i), [t1, p1] = at(i + 1), [tm, pm] = at(i - 1), [t2, p2] = at(i + 2);
  const m0 = (p1 - pm) / (t1 - tm), m1 = (p2 - p0) / (t2 - t0), h = t1 - t0, s = (u - t0) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * h * m0 + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * h * m1;
};
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const c = c01(v); return c * c * (3 - 2 * c); };
const TAU = Math.PI * 2;
export type Gait = { rig: Solved; contacts: Contact[]; x: number };

type Ang = [number, number, number];                                // thigh, knee, shoe
/** One foot's whole life, from the hip path: planted = 2-bone solve to the pinned spot; swing = a smooth curve in ANGLE space
 *  that leaves with the planted leg's own angles and speed, passes the swing keys [u, thigh, knee, shoe], and arrives with
 *  the next landing's angles and speed. No cross-fade, so the knee cannot snap at toe-off. */
type LegSpec = { hip: (t: number) => Pt; land: (t0: number) => number; dur: (t0: number) => number; roll: (u: number, t0: number) => number; swing: (t: number) => Key[] };
const legOf = (L: LegSpec, ph: number, t: number): Ang => {
  const t0 = Math.floor(t - ph) + ph, t1 = t0 + L.dur(t0);
  const planted = (q: number, a0: number): Ang => { const sh = L.roll((q - a0) / L.dur(a0), a0), r = ik(L.hip(q), pivot([L.land(a0), 0], sh), THIGH, SHIN, -1); return [r.up, r.bend, sh]; };
  if (t <= t1) return planted(t, t0);
  const n0 = t0 + 1, D = n0 - t1, h = 1e-4, u = (t - t1) / D;
  const a = planted(t1, t0), a_ = planted(t1 - h, t0), b = planted(n0, n0), b_ = planted(n0 + h, n0), K = L.swing(t);
  return [0, 1, 2].map((c) => {
    const P: [number, number][] = [[0, a[c]], ...K.map((k) => [k[0], k[c + 1]] as [number, number]), [1, b[c]]], N = P.length;
    const m = (i: number) => (i === 0 ? (a[c] - a_[c]) / h * D : i === N - 1 ? landing(c) : (P[i + 1][1] - P[i - 1][1]) / (P[i + 1][0] - P[i - 1][0]));
    // the knee may not dip past straight to meet the landing: it settles, then the ground bends it
    const landing = (j: number) => { const v = (b_[j] - b[j]) / h * D, sec = (b[j] - P[N - 2][1]) / (1 - P[N - 2][0]); return j === 1 && v * sec < 0 ? 0 : v; };
    let i = 0; while (i < N - 2 && u >= P[i + 1][0]) i++;
    const w = P[i + 1][0] - P[i][0], s = (u - P[i][0]) / w, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * P[i][1] + (s3 - 2 * s2 + s) * w * m(i) + (-2 * s3 + 3 * s2) * P[i + 1][1] + (s3 - s2) * w * m(i + 1);
  }) as Ang;
};
/** the pins themselves around time t (for the solver and for drawing the planted marks): F lands at whole t, B at half t */
const pins = (L: LegSpec, t: number): Contact[] => (["footF", "footB"] as const).map((limb, i) => {
  const t0 = Math.floor(t - i / 2) + i / 2, d = L.dur(t0);
  return { limb, t0, t1: t0 + d, at: [L.land(t0), 0] as Pt, a: (q: number) => L.roll((q - t0) / d, t0) };
});

/** ground covered per cycle at stride 1 (same as the approved walk) */
export const WALK2_STRIDE = 362.3;
/** Walk: x = body travel is built in (place the figure at x0, the rig walks away from it; follow it with the camera). */
export function walkRig(t: number, o: { stride?: number; lean?: number; armSwing?: number } = {}): Gait {
  const { stride = 1, lean = 5, armSwing = 1 } = o, V = WALK2_STRIDE * stride;
  const X = (q: number) => V * q + 2.2 * stride * Math.sin(2 * TAU * (q - 0.02));
  const Y = (q: number) => { const c = 2 * TAU * (q - 0.02), k = stride * stride; return -208 - 5 * (1 - k) + k * (5.5 * Math.cos(c) + 1.2 * Math.cos(2 * c)); };
  const L: LegSpec = { hip: (q) => [X(q), Y(q)], land: (q) => X(q) + 78 * stride, dur: () => 0.56,
    roll: (u) => -16 * (1 - sm(u / 0.2)) + 40 * Math.pow(c01((u - 0.5) / 0.5), 1.7),
    swing: () => [[0.34, 4 * stride, 58, 26], [0.62, 25 * stride, 34, -2], [0.87, 26 * stride, 9, -14]] };
  const contacts = pins(L, t), F = legOf(L, 0, t), B = legOf(L, 0.5, t);
  const hips = lean * 0.5 + 1.1 * Math.cos(2 * TAU * (t - 0.10)), chest = lean * 0.6 + 1.8 * Math.cos(2 * TAU * (t - 0.17));
  const swing = (q: number) => -0.72 * herm(WALK, q, 1) * stride * armSwing;
  const pose: Pose = {
    x: X(t), y: Y(t), hips, chest,
    neck: -(hips + chest) * 0.75 + 1.8 * Math.cos(2 * TAU * (t - 0.24)),
    shF: swing(t - 0.03), elF: 17 + 0.55 * Math.max(-12, swing(t - 0.10)), shB: swing(t + 0.47), elB: 17 + 0.55 * Math.max(-12, swing(t + 0.40)),
    hpF: F[0] + hips, knF: F[1], ftF: F[2] + F[0] - F[1], hpB: B[0] + hips, knB: B[1], ftB: B[2] + B[0] - B[1],
  };
  return { rig: solvePose(pose, contacts, t), contacts, x: pose.x };
}

/** ground covered per cycle (same as the approved run): a jog takes shorter steps */
export const run2Stride = (e = 1) => 745 * (0.5 + 0.5 * e);
/** Run: effort 0.3 = heavy jog .. 1 = race pace; pass a function of t to speed up or slow down (planted feet still never slide). */
export function runRig(t: number, effort: number | ((t: number) => number) = 1): Gait {
  const E = typeof effort === "number" ? () => effort : effort;
  const X = (q: number) => {                                        // travel = the stride summed over time
    if (typeof effort === "number") return run2Stride(effort) * q;
    const n = 48; let a = 0; for (let i = 0; i < n; i++) a += run2Stride(E(q * (i + 0.5) / n)); return a * q / n;
  };
  const e = E(t), kT = 0.5 + 0.5 * e, kK = 0.55 + 0.45 * e;
  const Y = (q: number) => -205 + (4 + 7 * E(q)) * Math.cos(2 * TAU * (q - 0.115));
  const L: LegSpec = { hip: (q) => [X(q), Y(q)], land: (q) => X(q) + 46, dur: (q) => 0.36 - 0.12 * E(q),
    roll: (u, q) => -4 * (1 - sm(u / 0.15)) + (38 + 12 * E(q)) * Math.pow(c01((u - 0.4) / 0.6), 1.5),
    swing: () => [[0.18, -32 * kT, 72 * kK, 62], [0.38, -4 * kT, 120 * kK, 48], [0.60, 44 * kT, 104 * kK, 20], [0.80, 46 * kT, 50 * kK, -1], [0.93, 30 * (0.8 + 0.2 * e), 22, -4]] };
  const contacts = pins(L, t), F = legOf(L, 0, t), B = legOf(L, 0.5, t);
  const hips = 3 + 4 * e + 2.2 * Math.cos(2 * TAU * (t - 0.20)), chest = 3 + 3 * e + 3 * Math.cos(2 * TAU * (t - 0.13));
  const swing = (q: number) => -(herm(RUN, q, 1) - 7) * (0.42 + 0.55 * e);
  const pose: Pose = {
    x: X(t), y: Y(t), hips, chest,
    neck: -(hips + chest) * 0.7 + 2.4 * Math.cos(2 * TAU * (t - 0.20)),
    shF: swing(t - 0.02), elF: 84 + 0.3 * swing(t - 0.07), shB: swing(t + 0.48), elB: 84 + 0.3 * swing(t + 0.43),
    hpF: F[0] + hips, knF: F[1], ftF: F[2] + F[0] - F[1], hpB: B[0] + hips, knB: B[1], ftB: B[2] + B[0] - B[1],
  };
  return { rig: solvePose(pose, contacts, t), contacts, x: pose.x };
}
