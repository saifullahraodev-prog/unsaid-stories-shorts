// Day 13 remake, montage bar 10: the commander plants the flag on the top (1.875 s = 4 beats). Pure motion on Rig 2.
//  0 the flag bearer climbs the last steps   1 (0.47) he puts the pole in the commander's hands   0.8 the commander has it high over his head
//  2 (0.94) he drives it into the ground with his whole weight   3 (1.41) he stands, fist up, roaring; the men behind raise their rifles
// World: hilltop y = 0, the slope falls away to the left. The commander faces LEFT (down to his men): his own space is x -> CX - x.
import { FORE, Key, Pose, Pt, pivot, sample, UPPER } from "./rig2";
import { runRig, run2Stride } from "./rig2-gait";
import { BEAT, fighter, rifleClip, RK } from "./day13-duel";
import { Hold, path, solveTo } from "./day13-surge";
import { onPole } from "./day13-flag";
export const PLANT_S = 1.875, G = BEAT, PL = 2 * BEAT, UP3 = 3 * BEAT, CX = 160, PX = CX - 118;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k, mix = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
export const gz = (x: number) => { const d = Math.max(0, -110 - x); return 0.34 * d * d / (d + 90); };
/** the plant holds 4 frames, then the motion catches up */
export const st = (T: number) => T - (T > PL ? (T < PL + 0.067 ? T - PL : 0.067 * (1 - sm((T - PL - 0.067) / 0.3))) : 0);
const R = UPPER + FORE - 3, clampTo = (sh: Pt, q: Pt): Pt => { const d = Math.hypot(q[0] - sh[0], q[1] - sh[1]); return d <= R ? q : [sh[0] + (q[0] - sh[0]) * R / d, sh[1] + (q[1] - sh[1]) * R / d]; };
type Feet = { p: Pose; F: { at: Pt; a: number }; B: { at: Pt; a: number } };
const LIFT = 460;   // the rig's own floor is y = 0, so the slope is solved higher up and shifted back when drawn
export const DROP = LIFT;
const run = (x: number, ph0: number, xr: number, E: number): Feet => { const g = runRig(ph0 + 4 + (x - xr) / run2Stride(E), E), r = g.rig, dx = x - g.x, un = (q: Pt, a: number) => { const o = pivot([0, 0], a), X = q[0] + dx - o[0]; return { at: [X, q[1] - o[1] + gz(X) - LIFT] as Pt, a }; }; return { p: { ...r.pose, x, y: r.pose.y + gz(x) - LIFT + 8, hips: r.pose.hips + 5 }, F: un(r.footF, r.shoeF), B: un(r.footB, r.shoeB) }; };
/* ---------- the man who carried it ---------- */
const T0 = 0.37, SX = -196, at0 = run(SX, 0.03, SX, 0.4), k = (t: number, x: number, y: number, hips: number, chest: number, neck: number): Key => ({ t, x: SX + x, y: y - LIFT + gz(SX + x), hips, chest, neck });
const K1: Key[] = [k(T0, 0, at0.p.y + LIFT - gz(SX), at0.p.hips, at0.p.chest, at0.p.neck), k(G, 24, -192, 12, 9, -12), k(0.6, 26, -188, 12, 6, -12), k(0.76, -34, -176, 8, 6, -12), k(0.9, -82, -140, 8, 10, -18), k(1.02, -96, -112, 12, 12, -24), k(1.12, -96, -108, 14, 12, -28), k(1.34, -94, -112, 8, 4, -26), k(UP3 + 0.05, -92, -118, -2, -8, -20), k(2, -92, -116, -1, -6, -22)];
const F1: Hold[] = [{ t0: 0, t1: 0.64, at: at0.F.at, a0: at0.F.a, a1: 0 }, { t0: 0.86, t1: 9, at: [SX - 14, gz(SX - 14) - LIFT] }], bx = SX - 238, B1: Hold[] = [{ t0: 0, t1: T0, at: at0.B.at, a0: at0.B.a, a1: at0.B.a }, { t0: G + 0.04, t1: 0.72, at: [SX - 74, gz(SX - 74) - LIFT], a0: 8, a1: 26 }, { t0: 0.96, t1: 9, at: [bx, gz(bx) - LIFT], a0: 56, a1: 56 }];
const body = (t: number): Feet => t < T0 ? run(SX + (t - T0) * 640, 0.03, SX, 0.4) : { p: sample({ keys: K1, contacts: [] }, t), F: path(F1, t), B: path(B1, t) };
const sh1 = (t: number): Pt => { const b = body(t), s = solveTo({ ...b.p }, b.F, b.B, (sh) => [[sh[0] + 60, sh[1] + 60], [sh[0] + 60, sh[1] + 60]]).rig.shoulder; return [s[0], s[1] + LIFT]; };
/* ---------- the pole (world) ---------- */
const PK = rifleClip([{ t: G + 0.05, x: CX - 172, y: -160, r: 9 }, { t: 0.62, x: CX - 112, y: -214, r: 4 }, { t: 0.8, x: CX - 78, y: -258, r: 9 }, { t: 0.85, x: CX - 80, y: -254, r: 8 }, { t: PL, x: PX, y: 30, r: -5, hard: true }, { t: 1.2, x: PX, y: 32, r: -4 }, { t: 1.4, x: PX, y: 32, r: 0 }, { t: 2, x: PX, y: 32, r: 0 }] as RK[]);
export const flagAt = (t: number): { foot: Pt; r: number } => { const s = sh1(Math.min(t, G + 0.05)), give = sm((t - 0.2) / 0.27), a = { foot: [s[0] + lerp(66, 86, give), s[1] + 182] as Pt, r: lerp(-4, 9, give) }; const p = sample(PK, t), w = sm((t - G) / 0.12), ring = t > PL ? 2.6 * Math.exp(-(t - PL) * 7) * Math.sin((t - PL) * 44) : 0; return { foot: mix(a.foot, [p.x, p.y], w), r: lerp(a.r, p.hips, w) + ring }; };
/** nearest reachable grip to d0 along the pole; own = maps world into the man's own space */
const grip = (o: { foot: Pt; r: number }, own: (q: Pt) => Pt, sh: Pt, d0: number) => { let best: Pt = [0, 0], bd = 1e9, ov = 0; for (let d = 30; d < 430; d += 2) { const q = own(onPole(o.foot, o.r, d)), over = Math.max(0, Math.hypot(q[0] - sh[0], q[1] - sh[1]) - R), c = over * 50 + Math.abs(d - d0); if (c < bd) { bd = c; best = q; ov = over; } } return { p: clampTo(sh, best), off: ov }; };
/** a hand that swings around the shoulder instead of through it */
const arc = (a: Pt, m: Pt, b: Pt, k: number): Pt => mix(mix(a, m, k), mix(m, b, k), k);
const none = { x: 0, y: 0, r: 0 };
export const bearer = (t: number) => { const b = body(t), o = flagAt(t), own = (q: Pt): Pt => [q[0], q[1] - LIFT], go = sm((t - G - 0.07) / 0.18), up = sm((t - UP3 + 0.16) / 0.18); let off = 0;
  const s = solveTo(b.p, b.F, b.B, (sh) => { const f = grip(o, own, sh, 182), q = grip(o, own, sh, 84); if (t < G + 0.06) off = Math.max(f.off, q.off); const kn: Pt = [SX - 20, sh[1] + 126]; return [mix(f.p, arc(clampTo(sh, kn), [sh[0] + 170, sh[1] - 20], [sh[0] + 62, sh[1] - 138], up), go), mix(q.p, clampTo(sh, [sh[0] + 44, sh[1] + 128]), go)]; }); return { ...s, gun: none, off }; };
/* ---------- the commander (own space, facing +x) ---------- */
const KC: Key[] = [{ t: -0.1, x: 0, y: -203, hips: 3, chest: 3, neck: -6 }, { t: 0.2, x: 4, y: -202, hips: 5, chest: 5, neck: -8 }, { t: G, x: 22, y: -196, hips: 11, chest: 10, neck: -12 }, { t: 0.62, x: 4, y: -202, hips: 1, chest: -3, neck: -8 }, { t: 0.8, x: -8, y: -207, hips: -9, chest: -14, neck: 0 }, { t: 0.85, x: -6, y: -206, hips: -8, chest: -14, neck: 0 },
  { t: PL, x: 38, y: -156, hips: 28, chest: 26, neck: -20, hard: ["y", "hips", "chest"] }, { t: PL + 0.08, x: 40, y: -150, hips: 31, chest: 27, neck: -22 }, { t: 1.2, x: 38, y: -156, hips: 27, chest: 22, neck: -20 }, { t: UP3, x: 20, y: -196, hips: -2, chest: -12, neck: -2, hard: ["chest"] }, { t: UP3 + 0.1, x: 18, y: -198, hips: -4, chest: -13, neck: -4 }, { t: 2, x: 18, y: -198, hips: -2, chest: -10, neck: -4 }];
const CF: Hold[] = [{ t0: -1, t1: 0.7, at: [52, 0] }, { t0: 0.92, t1: 9, at: [98, 0] }], CB: Hold[] = [{ t0: 0.5, t1: 0.94, at: [-62, 0], a0: 6, a1: 28 }, { t0: 0.945, t1: 1.5, at: [-62, 0], a0: 28, a1: 12 }];
export const chief = (t: number) => { const p = sample({ keys: KC, contacts: [] }, t), o = flagAt(t), own = (q: Pt): Pt => [CX - q[0], q[1]], rch = sm((t - 0.22) / 0.22), fist = sm((t - 1.2) / 0.21); let off = 0;
  const s = solveTo(p, path(CF, t), path(CB, t), (sh) => { const f = grip(o, own, sh, lerp(250, 226, sm((t - G) / 0.2))), q = grip(o, own, sh, 130); if (t > G - 0.02) off = Math.max(f.off, t < 1.2 ? q.off : 0); const wound: Pt = [sh[0] + 26, sh[1] + 104], up: Pt = [sh[0] - 126, sh[1] - 86 + 4 * Math.sin(t * 40) * fist];
    return [mix([sh[0] + 70, sh[1] + 96], f.p, rch), arc(mix(wound, q.p, sm((t - 0.3) / 0.17)), [sh[0] + 150, sh[1] - 110], up, fist)]; }); return { ...s, gun: none, off }; };
/* ---------- men in the captured trench: firing after the enemy, then rifles up ---------- */
export const man = (t: number, shots: number[], late: number) => { const A = { x: 0, y: -196, hips: 6, chest: 4, neck: -4 }, c = UP3 + late, K: Key[] = [{ t: -0.1, ...A }], Q: RK[] = [{ t: -0.1, x: 62, y: 2, r: -4 }];
  for (const a of shots) { K.push({ t: a - 0.02, ...A, hard: ["x", "chest"] }, { t: a + 0.05, ...A, x: -10, chest: -4 }, { t: a + 0.18, ...A }); Q.push({ t: a - 0.02, x: 62, y: 2, r: -4, hard: true }, { t: a + 0.045, x: 47, y: 0, r: -11 }, { t: a + 0.18, x: 62, y: 2, r: -4 }); }
  K.push({ t: c - 0.26, ...A }, { t: c - 0.1, x: 0, y: -182, hips: 6, chest: 6, neck: -4 }, { t: c, x: 0, y: -204, hips: -2, chest: -8, neck: -10 }, { t: c + 0.16, x: 0, y: -196, hips: 0, chest: -5, neck: -8 }, { t: c + 0.32, x: 0, y: -204, hips: -2, chest: -8, neck: -10 }); Q.push({ t: c - 0.26, x: 62, y: 2, r: -4 }, { t: c - 0.1, x: 60, y: 30, r: -40 }, { t: c, x: 44, y: -128, r: -74 }, { t: c + 0.16, x: 48, y: -104, r: -70 }, { t: c + 0.32, x: 44, y: -128, r: -74 });
  return fighter(K, [{ t0: -1, t1: 9, x: 50 }], [{ t0: -1, t1: 9, x: -60, a0: 14, a1: 14 }], rifleClip(Q), t, {}); };
