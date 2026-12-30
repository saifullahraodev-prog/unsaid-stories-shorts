// Day 13 remake, montage bar 9: the flag goes up the hill (1.875 s = 4 beats). Pure motion on Rig 2.
//  0.23 our rifleman, kneeling ahead, FIRES: the first enemy drops   1 (0.47) the second enemy fires: the young soldier is hit in the LEG, goes to one knee, still holding the flag up
//  2 (0.94) it tips back - the next man CATCHES it   3 (1.41) our rifleman fires again: the second enemy folds, the flag is up and climbing. The young soldier lives (he stands by the flag at sunrise).
// World of the runners: ground gy(x) climbs to the right.
import { FORE, Key, Pose, Pt, pivot, sample, UPPER } from "./rig2";
import { runRig, run2Stride } from "./rig2-gait";
import { BEAT, fighter, rifleClip, RK, Step } from "./day13-duel";
import { foe1, foe2, HIT1, HIT2 } from "./day13-cover";
import { Hold, path, solveTo } from "./day13-surge";
import { onPole } from "./day13-flag";
export const HILL_S = 1.875, SL = 0.22, H = BEAT, C = 2 * BEAT, X0 = -230, S1 = 0.23, S2 = 3 * BEAT;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k, mix = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
export const gy = (x: number) => -SL * (x + 900);
/** the hit holds for 3 frames, then the motion catches up */
export const st = (T: number) => T - (T > H ? (T < H + 0.055 ? T - H : 0.055 * (1 - sm((T - H - 0.055) / 0.3))) : 0);
type Feet = { p: Pose; F: { at: Pt; a: number }; B: { at: Pt; a: number }; hF: Pt; hB: Pt };
const run = (x: number, ph0: number, xr: number, E: number): Feet => { const g = runRig(ph0 + 4 + (x - xr) / run2Stride(E), E), r = g.rig, dx = x - g.x, un = (q: Pt, a: number) => { const o = pivot([0, 0], a), X = q[0] + dx - o[0]; return { at: [X, q[1] - o[1] + gy(X)] as Pt, a }; };
  return { p: { ...r.pose, x, y: r.pose.y + gy(x) + 9, hips: r.pose.hips + 4 }, F: un(r.footF, r.shoeF), B: un(r.footB, r.shoeB), hF: [r.handF[0] - r.shoulder[0], r.handF[1] - r.shoulder[1]], hB: [r.handB[0] - r.shoulder[0], r.handB[1] - r.shoulder[1]] }; };
const R = UPPER + FORE - 3, clampTo = (sh: Pt, q: Pt): Pt => { const d = Math.hypot(q[0] - sh[0], q[1] - sh[1]); return d <= R ? q : [sh[0] + (q[0] - sh[0]) * R / d, sh[1] + (q[1] - sh[1]) * R / d]; };
const CARRY = (sh: Pt) => ({ foot: [sh[0] + 66, sh[1] + 182] as Pt, r: -4 });
/* ---------- the young soldier ---------- */
const at0 = run(X0, 0.02, X0, 0.5), G0 = gy(X0), k = (t: number, x: number, y: number, hips: number, chest: number, neck: number, hard?: Key["hard"]): Key => ({ t, x: X0 + x, y: G0 + y, hips, chest, neck, hard });
const K1: Key[] = [k(H, 0, at0.p.y - G0, at0.p.hips, at0.p.chest, at0.p.neck), k(H + 0.06, 10, -186, 14, -10, 14), k(H + 0.16, 2, -160, 16, 2, 14), k(H + 0.29, -26, -110, 14, 8, 12, ["y"]), k(H + 0.36, -28, -116, 10, 4, 4), k(C - 0.04, -30, -112, 4, -6, -8), k(C + 0.14, -26, -110, 14, 10, -10), k(1.36, -22, -106, 24, 16, -26), k(1.6, -22, -108, 20, 14, -30), k(2, -22, -107, 22, 15, -30)];
const F1: Hold[] = [{ t0: H - 1, t1: 9, at: at0.F.at, a0: at0.F.a, a1: 0 }], B1: Hold[] = [{ t0: H - 0.01, t1: H, at: at0.B.at, a0: at0.B.a, a1: at0.B.a }, { t0: H + 0.24, t1: 9, at: [X0 - 172, gy(X0 - 172)], a0: 56, a1: 56 }];
const kidBody = (t: number) => t < H ? run(X0 + (t - H) * 700, 0.02, X0, 0.5) : { ...at0, p: sample({ keys: K1, contacts: [] }, t), F: path(F1, t), B: path(B1, t) };
const shOf = (b: Feet) => solveTo({ ...b.p }, b.F, b.B, (sh) => [[sh[0] + 60, sh[1] + 60], [sh[0] + 60, sh[1] + 60]]).rig;
/* ---------- the next man ---------- */
const XC = X0 - 214, V = (t: number) => lerp(760, 440, sm((t - C + 0.1) / 0.2)) - 170 * Math.exp(-(((t - C - 0.03) / 0.09) ** 2));
const X2 = (t: number) => { let x = XC; const n = 60, d = (t - C) / n; for (let i = 0; i < n; i++) x += V(C + (i + 0.5) * d) * d; return x; };
const nextBody = (t: number) => { const b = run(X2(t), 0.06, XC, 0.35), g = Math.exp(-(((t - C - 0.03) / 0.12) ** 2)); return { ...b, p: { ...b.p, y: b.p.y + 9 * g, hips: b.p.hips + 7 * g, chest: b.p.chest + 9 * g, neck: b.p.neck - 12 * g } }; };
/* ---------- the pole: carried, propped on the ground, tipping, caught, carried ---------- */
export const flagAt = (t: number): { foot: Pt; r: number } => { const prop: Pt = [X0 + 84, gy(X0 + 84)];
  if (t < H) return CARRY(shOf(kidBody(t)).shoulder);
  const a = CARRY(shOf(kidBody(H)).shoulder), k1 = sm((t - H) / 0.28), tip = c01((t - H - 0.2) / (C - H - 0.2)), p = { foot: mix(a.foot, prop, k1), r: lerp(lerp(a.r, 7, sm((t - H) / 0.1)), 2, k1) - 30 * tip * tip };
  if (t < C) return p; const b = CARRY(shOf(nextBody(t)).shoulder), q = sm((t - C) / 0.34), lag = 9 * Math.sin(Math.PI * c01((t - C) / 0.5)); return { foot: mix(p.foot, b.foot, q), r: lerp(p.r + 5 * Math.sin(Math.PI * c01((t - C) / 0.1)) * -1, b.r, sm((t - C - 0.02) / 0.36)) - lag * 0.4 }; };
const grip = (o: { foot: Pt; r: number }, sh: Pt, d0: number): { p: Pt; off: number } => { let best = onPole(o.foot, o.r, d0), bd = 1e9, ov = 0; for (let d = 30; d < 430; d += 2) { const q = onPole(o.foot, o.r, d), over = Math.max(0, Math.hypot(q[0] - sh[0], q[1] - sh[1]) - R), c = over * 50 + Math.abs(d - d0); if (c < bd) { bd = c; best = q; ov = over; } } return { p: clampTo(sh, best), off: ov }; };
export const kidH = (t: number) => { const b = kidBody(t), o = flagAt(t), pre = shOf(b), let1 = sm((t - C - 0.02) / 0.16), up = sm((t - 1.18) / 0.2); let off = 0;
  const s = solveTo(b.p, b.F, b.B, (sh) => { const f = grip(o, sh, 182), q = grip(o, sh, 84); if (t < C) off = Math.max(f.off, q.off); const th = mix(pre.hip, pre.kneeF, 0.62), wound: Pt = [th[0] + 4, th[1] - 12], go: Pt = [sh[0] + 128, sh[1] - 74 + 5 * Math.sin(t * 22)];
    return [mix(f.p, mix(clampTo(sh, [wound[0] + 14, wound[1]]), clampTo(sh, go), up), let1), mix(q.p, clampTo(sh, wound), let1)]; }); return { ...s, gun: { x: 0, y: 0, r: 0 }, off }; };
export const nextH = (t: number) => { const b = nextBody(t), o = flagAt(t), w = sm((t - C + 0.24) / 0.22), up = sm((t - C - 0.03) / 0.24); let off = 0;
  const s = solveTo(b.p, b.F, b.B, (sh) => { const f = grip(o, sh, lerp(340, 182, up)), q = grip(o, sh, lerp(284, 84, up)); if (t >= C) off = Math.max(f.off, q.off); return [mix([sh[0] + b.hF[0], sh[1] + b.hF[1]], f.p, w), mix([sh[0] + b.hB[0], sh[1] + b.hB[1]], q.p, w)]; }); return { ...s, gun: { x: 0, y: 0, r: 0 }, off }; };
/* ---------- our rifleman, on one knee; drawn turned with the slope ---------- */
const RS1 = -47, RS2 = -33; const AIM = { x: 0, y: -122, hips: 8, chest: 2, neck: -12 }, KICK = { x: -9, y: -120, hips: 3, chest: -5, neck: -8 }, LOW = { x: -8, y: -108, hips: 30, chest: 22, neck: -18 };
const shotK = (a: number): Key[] => [{ t: a - 0.02, ...AIM, hard: ["x", "chest"] }, { t: a + 0.05, ...KICK }, { t: a + 0.19, ...AIM }], shotG = (a: number, RS: number): RK[] => [{ t: a - 0.02, x: 60, y: -6, r: RS, hard: true }, { t: a + 0.045, x: 45, y: 0, r: RS - 7 }, { t: a + 0.19, x: 60, y: -6, r: RS }];
const K3: Key[] = [{ t: -0.1, ...AIM }, ...shotK(S1), { t: 0.5, ...AIM }, { t: 0.64, ...LOW }, { t: 0.98, ...LOW, chest: 18 }, { t: 1.22, ...AIM }, ...shotK(S2), { t: 1.72, ...AIM }, { t: 2, ...AIM, x: 4 }];
const G3 = rifleClip([{ t: -0.1, x: 60, y: -6, r: RS1 }, ...shotG(S1, RS1), { t: 0.5, x: 60, y: -6, r: RS1 }, { t: 0.64, x: 58, y: 48, r: -42 }, { t: 0.98, x: 58, y: 48, r: -42 }, { t: 1.22, x: 60, y: -6, r: RS2 }, ...shotG(S2, RS2)]);
const SF: Step[] = [{ t0: -1, t1: 9, x: 82 }], SB: Step[] = [{ t0: -1, t1: 9, x: -128, a0: 56, a1: 56 }];
export const rifleman = (t: number) => fighter(K3, SF, SB, G3, t, {});
/* ---------- the two enemies above: the rifle-fight performances on this shot's clock ---------- */
export const e1T = (t: number) => t + HIT1 - S1 - 0.034; export const e2T = (t: number) => t < 0.85 ? t + H : t < HIT2 ? lerp(0.85 + H, HIT2, (t - 0.85) / (HIT2 - 0.85)) : t;
export const foeA = (t: number) => foe1(e1T(t)), foeB = (t: number) => foe2(e2T(t));
