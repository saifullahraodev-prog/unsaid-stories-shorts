// Day 15 remake, TEST SCENE (beats 3-5): the entry, cover to cover, hand to hand. Pure motion on Rig 2, on the grid of "Mortals" (89.1 BPM; the drop = the tank).
//  A 0-1.6 window: he runs in, drops to a knee, FIRES 1.35     B 1.6-3.92 the tank's gun comes down on Dad; rocket 2.0; BOOM 2.4, the turret goes up; two men run for cover
//  C 3.92-6.61 he sprints to the barrier under fire, comes up, three shots (first man falls), they answer, he throws a grenade 5.94
//  D 6.61-7.96 it lands behind the car; BOOM 7.29     E 7.96-11.9 a last man is on Dad with a knife (too close to shoot): SLAM 8.63, knife passes over him 9.31, FIST 9.98, BUTT 10.65
import { Clip, headPt, Key, Pose, Pt, sample, Solved, solvePose } from "./rig2";
import { enemy, fighter, Fighter, foot, ours, rest, rifleClip, RK, rot, Step } from "./day13-duel";
import { solveTo } from "./day13-surge";
import { reachTo } from "./day13-save";
import { runRig, run2Stride } from "./rig2-gait";
export { headPt };
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const BM = 60 / 89.1, G = (k: number) => 2.573 + BM * k, FIRE = 1.35, CUT_B = 1.6, BOOM = 2.4, CUT_C = G(2), CUT_D = G(6), BOOM2 = G(7), CUT_E = G(8), FIGHT_S = 11.9;
export const SLAM = G(9), SLASH = G(10), FIST = G(11), BUTT = G(12);
type FT = { at: Pt; a: number };
/* ---------- helpers ---------- */
const unpivot = (p: Pt, a: number): Pt => { const e = a < 0 ? -12 : 46, r = (a * Math.PI) / 180; return [p[0] - e + e * Math.cos(r), p[1] + e * Math.sin(r)]; };
/** any solved figure as (pose, planted feet), shifted by ox: lets a run cycle flow into a keyed pose */
export const parts = (s: Solved, ox = 0) => ({ p: { ...s.pose, x: s.hip[0] + ox, y: s.hip[1] } as Pose, F: { at: unpivot([s.footF[0] + ox, s.footF[1]], s.shoeF), a: s.shoeF } as FT, B: { at: unpivot([s.footB[0] + ox, s.footB[1]], s.shoeB), a: s.shoeB } as FT });
type Parts = ReturnType<typeof parts>;
const mixF = (a: FT, b: FT, k: number, lift = 0): FT => ({ at: [lerp(a.at[0], b.at[0], k), lerp(a.at[1], b.at[1], k) - lift * Math.sin(Math.PI * k)], a: lerp(a.a, b.a, k) });
export const mix = (a: Parts, b: Parts, k: number, lF = 0, lB = 0): Parts => { const p = {} as Pose; for (const c of Object.keys(a.p) as (keyof Pose)[]) p[c] = lerp(a.p[c], b.p[c], k); return { p, F: mixF(a.F, b.F, k, lF), B: mixF(a.B, b.B, k, lB) }; };
/** both hands on a weapon held at g from the shoulder; the second grip slides back if the arm is too short */
export const holding = (q: Parts, g: { x: number; y: number; r: number }, grip2 = 69): Fighter => { let gun = { x: 0, y: 0, r: g.r }; const s = solveTo({ ...q.p }, q.F, q.B, (sh) => { gun = { x: sh[0] + g.x, y: sh[1] + g.y, r: g.r }; let gr = grip2, h: Pt = [0, 0]; for (; gr > -60; gr--) { const b = rot([gr, -4], g.r); h = [gun.x + b[0], gun.y + b[1]]; if (Math.hypot(h[0] - sh[0], h[1] - sh[1]) < 153) break; } return [[gun.x, gun.y], h]; }); return { rig: s.rig, gun, reach: s.reach, free: false }; };
const running = (t: number, x0: number, v: number, ph: number, E = 0.9) => { const g = runRig(ph + (v * t) / run2Stride(E), E), g0 = runRig(ph, E); return parts(g.rig, x0 - g0.x); };
const at = (K: Key[], C: Clip, F: Step[], B: Step[], t: number): { q: Parts; g: { x: number; y: number; r: number } } => { const g = sample(C, t); return { q: { p: sample({ keys: K, contacts: [] }, t), F: foot(F, t), B: foot(B, t) }, g: { x: g.x, y: g.y, r: g.hips } }; };
export const flash = (shots: number[], t: number) => shots.reduce((m, a) => Math.max(m, t >= a && t < a + 0.07 ? 1 - (t - a) / 0.07 : 0), 0);

/* ---------- A: the window ---------- */
const WK: Key[] = [{ t: -0.1, x: -420, y: -200, hips: 14, chest: 8, neck: -12 }, { t: 0.1, x: -290, y: -204, hips: 15, chest: 8, neck: -12 }, { t: 0.32, x: -130, y: -196, hips: 14, chest: 6, neck: -12 }, { t: 0.52, x: 0, y: -166, hips: 4, chest: 4, neck: -6 }, { t: 0.68, x: 26, y: -108, hips: 12, chest: 10, neck: -4 }, { t: 0.84, x: 22, y: -113, hips: 6, chest: 4, neck: 6 },
  { t: FIRE - 0.02, x: 24, y: -112, hips: 7, chest: 5, neck: 7, hard: ["x", "chest", "hips"] }, { t: FIRE + 0.05, x: 4, y: -112, hips: -3, chest: -8, neck: 4 }, { t: FIRE + 0.24, x: 18, y: -112, hips: 4, chest: 1, neck: 4 }, { t: 2, x: 20, y: -112, hips: 5, chest: 2, neck: 2 }];
const WG = rifleClip([{ t: -0.1, x: 34, y: 52, r: -48 }, { t: 0.4, x: 34, y: 40, r: -44 }, { t: 0.62, x: 40, y: 14, r: -20 }, { t: 0.86, x: 40, y: 8, r: 6 }, { t: 1.1, x: 40, y: 6, r: 9 }, { t: FIRE - 0.02, x: 40, y: 6, r: 9, hard: true }, { t: FIRE + 0.05, x: 32, y: 2, r: 1 }, { t: FIRE + 0.26, x: 40, y: 7, r: 8 }, { t: 2, x: 40, y: 8, r: 8 }]);
const WF: Step[] = [{ t0: -1, t1: 0.02, x: -330, a1: 30 }, { t0: 0.3, t1: 9, x: 96 }], WB: Step[] = [{ t0: -1, t1: -0.05, x: -520 }, { t0: 0.1, t1: 0.42, x: -176, a1: 40 }, { t0: 0.62, t1: 9, x: -92, a0: 60, a1: 62 }];
export const shooter = (t: number) => { const { q, g } = at(WK, WG, WF, WB, t); return holding(q, g, 74); };

/* ---------- riflemen: come up, fire, go down ---------- */
const DUCK = { y: -106, hips: 42, chest: 24, neck: -18 }, LOWD = { y: -84, hips: 27, chest: 22, neck: -22 }, AIM = { y: -196, hips: 7, chest: 5, neck: 7 }, KICK = { y: -194, hips: 3, chest: -1, neck: 6 };
const GD = { x: 58, y: 58, r: -30 }, GA = { x: 60, y: 6, r: -4 }, GK = { x: 50, y: 4, r: -9 };
const F0: Step[] = [{ t0: -1, t1: 99, x: 56 }], B0: Step[] = [{ t0: -1, t1: 99, x: -74, a0: 22, a1: 22 }];
const kicks = (S: number[], d = 0.11): Key[] => S.flatMap((a) => [{ t: a - 0.01, x: 3, ...AIM, hard: ["x", "chest"] as Key["hard"] }, { t: a + 0.035, x: -5, ...KICK }, { t: a + d - 0.02, x: 2, ...AIM }]);
const kickG = (S: number[], d = 0.11): RK[] => S.flatMap((a) => [{ t: a - 0.01, ...GA, hard: true }, { t: a + 0.035, ...GK }, { t: a + d - 0.02, ...GA }]);
export type Foe = { shots: number[]; hit?: number; fold?: boolean };
/** an enemy behind cover: stands and fires; when hit he goes down backwards, or folds over the cover */
export const rifleman = (o: Foe, t: number): Fighter => {
  const h = o.hit ?? 99, K: Key[] = [{ t: -1, x: 2, ...AIM }, ...kicks(o.shots.filter((a) => a < h - 0.1))], end = { x: 3, ...AIM, shF: 60, elF: 60, shB: 60, elB: 40 };
  if (h < 90) K.push({ t: h, ...end, hard: ["x", "hips", "chest", "neck"] }, ...(o.fold ? [{ t: h + 0.06, x: -16, y: -196, hips: -4, chest: -14, neck: 18 }, { t: h + 0.18, x: -6, y: -192, hips: 14, chest: 14, neck: 22, shF: 40, elF: 50, shB: 36, elB: 40 }, { t: h + 0.36, x: 22, y: -178, hips: 54, chest: 34, neck: 26, shF: 74, elF: 14, shB: 82, elB: 10, hard: ["hips", "chest"] }, { t: h + 0.44, x: 22, y: -180, hips: 50, chest: 30, neck: 20, shF: 92, elF: 8, shB: 96, elB: 6 }, { t: h + 3, x: 22, y: -178, hips: 54, chest: 34, neck: 26, shF: 84, elF: 6, shB: 88, elB: 4 }] as Key[]
    : [{ t: h + 0.06, x: -12, y: -196, hips: -6, chest: -18, neck: 16 }, { t: h + 0.16, x: -46, y: -186, hips: -20, chest: -22, neck: -20, shF: 96, elF: 30, shB: 116, elB: 26 }, { t: h + 0.34, x: -112, y: -96, hips: -48, chest: -6, neck: 0, shF: 120, elF: 20, shB: 140, elB: 14 }, { t: h + 0.46, x: -130, y: -30, hips: -84, chest: 3, neck: 8, shF: 80, elF: 14, shB: 170, elB: 8, hard: ["y"] }, { t: h + 3, x: -132, y: -28, hips: -88, chest: 4, neck: 8, shF: 10, elF: 6, shB: 188, elB: 4 }] as Key[]));
  const gun = rifleClip([{ t: -1, ...GA }, ...kickG(o.shots.filter((a) => a < h - 0.1))]), d = h + 0.05, f = fighter(K, F0, B0, gun, t, h < 90 ? { drop: d, fall: o.fold ? undefined : h + 0.2, hands: "pose" } : {});
  if (t < d) return f; const g0 = fighter(K, F0, B0, gun, d - 1e-3, {}).gun, u = t - d, r = g0.r + 130 * Math.min(u, 0.6); return { ...f, gun: { x: g0.x + (o.fold ? 90 : 50) * Math.min(u, 0.6), y: Math.min(g0.y - 120 * u + 1375 * u * u, rest(r)), r } }; };
/** a man thrown by a blast: off his feet, over, flat on the ground. u from the blast, dir +1 = away behind him */
export const blown = (u: number, seed = 0): { rig: Solved; y: number } => { const T0 = 0.62 + 0.07 * (seed % 3), K: Key[] = [{ t: 0, x: 0, y: -196, hips: 7, chest: 5, neck: 7, shF: 60, elF: 60, shB: 60, elB: 40, hpF: 14, knF: 14, ftF: 0, hpB: -14, knB: 20, ftB: 10 }, { t: 0.1, x: -34, y: -238, hips: -24, chest: -22, neck: 22, shF: 84, elF: 24, shB: 110, elB: 16, hpF: 44, knF: 30, ftF: 20, hpB: 20, knB: 50, ftB: 20 }, { t: T0 * 0.55, x: -170, y: -262, hips: -64, chest: -14, neck: 6, shF: 128, elF: 18, shB: 158, elB: 12, hpF: 46, knF: 46, ftF: 24, hpB: 12, knB: 70, ftB: 24 }, { t: T0, x: -300, y: -34, hips: -86, chest: 4, neck: 10, shF: 96, elF: 16, shB: 172, elB: 8, hpF: 54, knF: 50, ftF: 16, hpB: 40, knB: 84, ftB: 12, hard: ["y", "x"] }, { t: T0 + 0.1, x: -322, y: -44, hips: -84, chest: 6, neck: 4 }, { t: T0 + 0.2, x: -334, y: -28, hips: -88, chest: 4, neck: 8, shF: 12, elF: 8, shB: 186, elB: 4, hpF: 12, knF: 16, ftF: 6, hpB: 40, knB: 88, ftB: 0, hard: ["y"] }, { t: 9, x: -338, y: -28, hips: -88, chest: 4, neck: 8, shF: 8, elF: 6, shB: 188, elB: 4, hpF: 8, knF: 12, ftF: 6, hpB: 40, knB: 88, ftB: 0 }];
  return { rig: solvePose(sample({ keys: K, contacts: [] }, u), [], 0), y: 0 }; };
export const runner = (t: number, v: number, ph: number, x0: number): { f: Fighter; } => { const q = running(t, x0, v, ph, 0.9); return { f: holding(q, { x: 52, y: 52, r: -24 }) }; };

/* ---------- C: the friend at the barrier (own space: x = 0 behind it) ---------- */
export const CF = [4.97, 5.08, 5.19], CE = [4.06, 4.2, 4.34, 4.48, 5.27, 5.36, 5.45, 6.05, 6.16], THROW15 = G(5), IN = 4.38, SET = 4.62;
const D = (t: number, y = -106, ch = 24): Key => ({ t, x: -6, ...LOWD, y: y + 22, chest: ch - 2 });
const CK: Key[] = [D(SET, -100, 30), D(4.72), { t: 4.88, x: 6, ...AIM, y: -200 }, ...kicks(CF), { t: 5.3, x: 0, ...AIM }, D(5.42, -98, 32), D(5.6), { t: 5.72, x: -8, y: -150, hips: 12, chest: 8, neck: -8 }, { t: 5.84, x: -20, y: -190, hips: -10, chest: -14, neck: 4, hard: ["chest"] }, { t: THROW15, x: 14, y: -198, hips: 14, chest: 16, neck: -10, hard: ["chest", "hips"] }, { t: 6.02, x: 20, y: -188, hips: 24, chest: 24, neck: -14 }, D(6.22, -100, 28), D(6.4), D(7)];
const CG = rifleClip([{ t: SET, ...GD }, { t: 4.74, ...GD }, { t: 4.88, ...GA }, ...kickG(CF), { t: 5.3, ...GA }, { t: 5.42, ...GD }, { t: 5.6, x: 44, y: 84, r: 40 }, { t: THROW15, x: 36, y: 96, r: 58 }, { t: 6.2, x: 48, y: 82, r: 30 }, { t: 6.4, ...GD }, { t: 7, ...GD }]);
const CH = rifleClip([{ t: 5.44, x: 60, y: 60, r: 0 }, { t: 5.56, x: 52, y: 62, r: 0 }, { t: 5.68, x: -10, y: 40, r: 0 }, { t: 5.84, x: -104, y: -58, r: 0 }, { t: 5.9, x: -40, y: -128, r: 0 }, { t: THROW15, x: 96, y: -110, r: 0, hard: true }, { t: 6.02, x: 128, y: 40, r: 0 }, { t: 6.2, x: 80, y: 70, r: 0 }]);
export const cover = (t: number): Fighter & { hand: Pt } => {
  let q: Parts, g = { ...GD } as { x: number; y: number; r: number }; const V = 720;
  if (t < SET) { const k = sm((t - IN) / (SET - IN)), run = running(Math.min(t, IN + 0.12) - 3.9, -520, V, 0.15); q = k <= 0 ? run : mix(run, { p: { ...(sample({ keys: CK, contacts: [] }, SET)) }, F: foot(F0, 0), B: foot(B0, 0) }, k, 20, 34); g = { x: lerp(52, GD.x, k), y: lerp(54, GD.y, k), r: lerp(-24, GD.r, k) }; const R = running(IN - 3.9, -520, V, 0.15).p; void R; }
  else { const a = at(CK, CG, F0, B0, t); q = a.q; g = a.g; }
  const f = holding(q, g), h = sample(CH, t), w = sm((t - 5.42) / 0.12) * (1 - sm((t - 6.14) / 0.16)); const S = f.rig.shoulder, rig = reachTo(f.rig, "B", [S[0] + h.x, S[1] + h.y], w); return { ...f, rig, hand: rig.handB }; };

/* ---------- E: hand to hand ---------- */
export const WX15 = 346, HITS15: [number, number, number][] = [[SLAM, 0.067, 26], [FIST, 0.067, 18], [BUTT, 0.1, 32]];
/** freezes on each blow, then catches up */
export const storyE = (t: number) => { let lag = 0; for (const [a, h] of HITS15) if (t > a) lag += t < a + h ? t - a : h * (1 - sm((t - a - h) / 0.36)); return t - lag; };
const MAP: Clip = { keys: [[SLAM + 0.34, 1.02], [SLASH - 0.2, 1.2], [SLASH, 1.406], [SLASH + 0.16, 1.6], [SLASH + 0.36, 2.02], [FIST, 2.34375], [FIST + 0.12, 2.44], [BUTT - 0.14, 2.7], [BUTT, 2.8125], [BUTT + 0.6, 3.36], [BUTT + 1.4, 3.9]].map(([t, x]) => ({ t, x })) as Key[], contacts: [] };
const dt = (t: number) => sample(MAP, t).x;
const BUMP: Parts = { p: { ...solvePose({ x: -84, y: -180, hips: 30, chest: 20, neck: -24, shF: 0, elF: 0, shB: 0, elB: 0, hpF: 0, knF: 0, ftF: 0, hpB: 0, knB: 0, ftB: 0 }, [], 0).pose, x: -306, y: -180 }, F: { at: [-202, 0], a: 0 }, B: { at: [-410, 0], a: 34 } };
export const friendE = (t: number): Fighter => {
  if (t >= SLAM + 0.34) return ours(dt(t));
  const V = 760, r = running(Math.min(t, SLAM) - SLAM, -318, V, 0.62), gr = { x: 54, y: 40, r: -52 };
  if (t < SLAM) { const k = sm((t - SLAM + 0.11) / 0.11); return holding(k > 0 ? mix(r, BUMP, k) : r, { x: lerp(50, gr.x, k), y: lerp(52, gr.y, k), r: lerp(-26, gr.r, k) }); }
  const e = ours(1.02), k = sm((t - SLAM) / 0.34), S = e.rig.shoulder; return holding(mix(BUMP, parts(e.rig), k, 26, 30), { x: lerp(gr.x, e.gun.x - S[0], k), y: lerp(gr.y, e.gun.y - S[1], k), r: lerp(gr.r, e.gun.r, k) }); };
/** knife man, own space (world = WX15 - x): kneeling over Dad, knocked off him, then the duel */
const NK: Key[] = [{ t: CUT_E - 0.1, x: 270, y: -104, hips: 50, chest: 24, neck: -8 }, { t: 8.3, x: 274, y: -101, hips: 53, chest: 26, neck: -8 }, { t: 8.52, x: 274, y: -103, hips: 52, chest: 24, neck: -20 }, { t: SLAM, x: 270, y: -106, hips: 48, chest: 20, neck: -26, hard: ["x", "hips", "chest", "neck", "y"] }, { t: SLAM + 0.07, x: 226, y: -140, hips: 4, chest: -22, neck: 24 }, { t: SLAM + 0.17, x: 178, y: -176, hips: -20, chest: -18, neck: 6 }, { t: SLAM + 0.34, x: 156, y: -192, hips: 15, chest: 10, neck: -10 }];
const NF: Step[] = [{ t0: 0, t1: SLAM + 0.03, x: 330 }, { t0: SLAM + 0.24, t1: 99, x: 226 }], NB: Step[] = [{ t0: 0, t1: SLAM + 0.01, x: 150, a0: 60, a1: 60 }, { t0: SLAM + 0.17, t1: 99, x: 40, a0: 0, a1: 20 }];
const NH = rifleClip([{ t: CUT_E, x: 40, y: 98, r: 74 }, { t: 8.3, x: 42, y: 112, r: 74 }, { t: SLAM, x: 42, y: 104, r: 70, hard: true }, { t: SLAM + 0.09, x: 120, y: -40, r: -40 }, { t: SLAM + 0.34, x: 96, y: -18, r: -50 }]);
export const knifeman = (t: number): Fighter => {
  if (t < SLAM + 0.34) { const { q, g } = at(NK, NH, NF, NB, t), s = solveTo({ ...q.p }, q.F, q.B, (sh) => { const k = sm((t - SLAM) / 0.1); return [[sh[0] + g.x, sh[1] + g.y], [sh[0] + lerp(48, 60, k), sh[1] + lerp(118, 20, k)]]; }), S = s.rig.shoulder; return { rig: s.rig, gun: { x: S[0] + g.x, y: S[1] + g.y, r: g.r }, reach: s.reach, free: false }; }
  const d = dt(t), e = enemy(d); if (e.free) { const u = t - FIST - 0.06, h = enemy(2.38).gun; return { ...e, gun: { x: h.x - 90 * Math.min(u, 0.42), y: Math.min(h.y - 90 * u + 1375 * u * u, -8), r: lerp(h.r, 360 + 4, c01(u / 0.42)) } }; }
  const S = e.rig.shoulder; return { ...e, rig: reachTo(e.rig, "B", [S[0] + 58, S[1] + 26], 1 - sm((d - 2.34) / 0.05)) }; };
/** where the knife hand is in the world: Dad holds on to it */
export const wrist = (t: number): Pt => { const k = knifeman(t); return [WX15 - k.rig.handF[0], k.rig.handF[1]]; };
/** Dad on his back in the hole, slab on his legs. hands: world targets (own space) or resting */
export const dadPit = (o: { hips?: number; chest?: number; neck?: number; hF?: Pt; hB?: Pt; x?: number }): Solved => { const p: Pose = { x: o.x ?? 0, y: -34, hips: o.hips ?? -24, chest: o.chest ?? 6, neck: o.neck ?? 8, shF: 40, elF: 30, shB: 50, elB: 30, hpF: 84 + (o.hips ?? -24), knF: 4, ftF: 50, hpB: 80 + (o.hips ?? -24), knB: 3, ftB: 50 }, b = solvePose({ ...p }, [], 0); let r = b; if (o.hF) r = reachTo(r, "F", o.hF, 1); if (o.hB) r = reachTo(r, "B", o.hB, 1); return r; };
/** the second man at the car: crouched, coming up behind the first with his rifle UP (never across his friend); sees the grenade and rocks back */
export const second = (k: number): Fighter => { const p = { x: lerp(0, -26, k), y: lerp(-150, -190, k), hips: lerp(26, -8, k), chest: lerp(16, -10, k), neck: lerp(-16, 14, k), shF: 0, elF: 0, shB: 0, elB: 0, hpF: 0, knF: 0, ftF: 0, hpB: 0, knB: 0, ftB: 0 } as Pose; return holding({ p, F: { at: [70, 0], a: 0 }, B: { at: [-80, 0], a: 20 } }, { x: lerp(46, 40, k), y: 50, r: lerp(-66, -78, k) }); };
/** the first man has turned round and looks down at it, rifle low */
export const looking = (k: number): Fighter => holding({ p: { x: lerp(0, -14, k), y: -192, hips: lerp(6, -8, k), chest: lerp(8, -8, k), neck: lerp(18, 22, k), shF: 0, elF: 0, shB: 0, elB: 0, hpF: 0, knF: 0, ftF: 0, hpB: 0, knB: 0, ftB: 0 } as Pose, F: { at: [50, 0], a: 0 }, B: { at: [-70, 0], a: 16 } }, { x: 40, y: 84, r: 52 });
