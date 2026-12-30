// Day 13 remake, opening shot 1: the attack that fails (1.875 s = 4 beats). Pure motion on Rig 2; the two hits are the approved ones (day13-wide2-hits.ts).
//  0.14 the lead man fires on the run   0.3 and 0.64 the kneeling man, farther back, fires over them   0.5 the lead man is hit   0.94 the second man fires on the run   1.0 he is hit
//  1.0 the nearest man dives for the shell hole, 1.36 splash, 1.64 he fires back from it   1.12-1.5 the gun's bullets walk along the mud, the kneeling man has to go flat
import { FORE, ik, Key, solvePose, UPPER } from "./rig2";
import { BEAT, fighter, Fighter, rifleClip } from "./day13-duel";
import { Man, manAt, Shot } from "./day13-wide2-hits";
export const LEAD: Man = { id: "w3a", x0: 1010, v: 560, ph: 0.11, look: 0, lane: 0, face: "charge", hit: { at: 0.5, kind: "fwd" } }, SECOND: Man = { id: "w3c", x0: 500, v: 560, ph: 0.2, look: 1, lane: 30, face: "charge", hit: { at: 1.0, kind: "back" } }, DIVER: Man = { id: "w3d", x0: 262, v: 610, ph: 0.255, look: 2, lane: 150, face: "charge" };
export const FA = [0.14], FC = [0.94], FE = [0.3, 0.64], FD = [1.64], DIVE = 1.0, SPLASH = 1.35, HOLE = { x: 1220, lane: 200, rx: 300, ry: 55 }, XE = 760, LANE_E = -168, SE = 0.8;
const sm = (v: number) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
/** a man on the run fires: the rifle kicks back into the shoulder */
export const runFire = (m: Man, t: number, shots: number[]): Shot => { const k = manAt(m, t); if (k.u >= 0) return k; const w = shots.reduce((v, a) => { const u = t - a; return u >= 0 && u < 0.2 ? Math.max(v, u < 0.035 ? u / 0.035 : 1 - sm((u - 0.035) / 0.165)) : v; }, 0), tl = m === SECOND ? -15 * sm((t - 0.7) / 0.16) * (1 - sm((t - 0.965) / 0.035)) : 0; if (!w && !tl) return k;
  const p = { ...k.rig.pose }, d = [-15 * w, -3 * w], S = k.rig.shoulder; for (const s of ["F", "B"] as const) { const c = Math.cos(tl * Math.PI / 180), n = Math.sin(tl * Math.PI / 180), a = k.rig.handF, q = [k.rig.handB[0] - a[0], k.rig.handB[1] - a[1]], h = s === "F" ? a : [a[0] + q[0] * c - q[1] * n, a[1] + q[0] * n + q[1] * c], r = ik(S, [h[0] + d[0], h[1] + d[1]], UPPER, FORE, 1); p[`sh${s}`] = r.up + k.rig.chestAng; p[`el${s}`] = r.bend; }
  return { ...k, rig: solvePose(p, [], 0), rifle: { ...k.rifle, x: k.rifle.x + d[0], y: k.rifle.y + d[1], r: k.rifle.r - 5 * w + tl } }; };
/* ---------- covering fire from one knee, then flat ---------- */
const AIM = { x: 0, y: -122, hips: 7, chest: 3, neck: 0 }, R0 = -20;
const kick = (a: number): Key[] => [{ t: a - 0.02, ...AIM, hard: ["x", "chest"] }, { t: a + 0.05, x: -9, y: -120, hips: 2, chest: -5, neck: 3 }, { t: a + 0.19, ...AIM }];
const KE: Key[] = [{ t: -0.1, ...AIM }, ...kick(FE[0]), { t: 0.5, ...AIM }, ...kick(FE[1]), { t: 1.13, ...AIM }, { t: 1.24, x: 14, y: -112, hips: 34, chest: 24, neck: -6 }, { t: 1.4, x: 34, y: -100, hips: 62, chest: 22, neck: -24 }, { t: 1.6, x: 32, y: -101, hips: 60, chest: 24, neck: -20 }, { t: 2, x: 33, y: -100, hips: 62, chest: 22, neck: -24 }];
const GE = rifleClip([{ t: -0.1, x: 60, y: 2, r: R0 }, ...FE.flatMap((a) => [{ t: a - 0.02, x: 60, y: 2, r: R0, hard: true }, { t: a + 0.045, x: 45, y: 0, r: R0 - 7 }, { t: a + 0.19, x: 60, y: 2, r: R0 }]), { t: 1.13, x: 60, y: 2, r: R0 }, { t: 1.26, x: 62, y: 60, r: -26 }, { t: 1.4, x: 74, y: 62, r: -12 }, { t: 2, x: 74, y: 62, r: -12 }]);
export const kneeler = (t: number) => fighter(KE, [{ t0: -1, t1: 9, x: 82 }], [{ t0: -1, t1: 9, x: -128, a0: 56, a1: 56 }], GE, t, {});
/* ---------- the dive ---------- */
const s0 = manAt(DIVER, DIVE), P0 = s0.rig.pose, X = P0.x, g0 = { x: s0.rig.handF[0] - s0.rig.shoulder[0], y: s0.rig.handF[1] - s0.rig.shoulder[1], r: s0.rifle.r };
const KD: Key[] = [...[-0.04, -0.02, 0].map((u) => ({ t: DIVE + u, ...manAt(DIVER, DIVE + u).rig.pose })),
  { t: DIVE + 0.09, x: X + 64, y: -190, hips: 30, chest: 12, neck: -14, hpF: 34, knF: 58, ftF: 20, hpB: -14, knB: 34, ftB: 50 }, { t: DIVE + 0.2, x: X + 164, y: -178, hips: 62, chest: 10, neck: -30, hpF: 34, knF: 44, ftF: 40, hpB: 18, knB: 40, ftB: 60 },
  { t: SPLASH, x: X + 300, y: -34, hips: 82, chest: -6, neck: -30, hpF: 22, knF: 34, ftF: 66, hpB: 6, knB: 26, ftB: 72, hard: ["y", "hips"] }, { t: SPLASH + 0.06, x: X + 322, y: -44, hips: 78, chest: -12, neck: -24, hpF: 26, knF: 48, ftF: 66, hpB: 8, knB: 30, ftB: 72 },
  { t: 1.52, x: X + 330, y: -34, hips: 74, chest: -24, neck: -28, hpF: 30, knF: 56, ftF: 70, hpB: 4, knB: 12, ftB: 74 }, { t: FD[0] - 0.02, x: X + 332, y: -34, hips: 73, chest: -25, neck: -28, hpF: 30, knF: 56, ftF: 70, hpB: 4, knB: 12, ftB: 74, hard: ["x", "chest"] }, { t: FD[0] + 0.05, x: X + 320, y: -34, hips: 71, chest: -29, neck: -26 }, { t: 1.84, x: X + 332, y: -34, hips: 73, chest: -25, neck: -28 }, { t: 2, x: X + 332, y: -34, hips: 73, chest: -25, neck: -28 }];
const GD = rifleClip([{ t: DIVE - 0.02, ...g0 }, { t: DIVE, ...g0 }, { t: DIVE + 0.12, x: 86, y: 30, r: 0 }, { t: DIVE + 0.24, x: 104, y: 44, r: 6 }, { t: SPLASH, x: 104, y: -6, r: -10 }, { t: 1.52, x: 78, y: 24, r: -6 }, { t: FD[0] - 0.02, x: 76, y: 22, r: -6, hard: true }, { t: FD[0] + 0.045, x: 61, y: 20, r: -13 }, { t: 1.83, x: 76, y: 22, r: -6 }]);
/** his own ground: he sinks into the hole after the leap */
export const sink = (t: number) => 74 * sm((t - DIVE - 0.12) / 0.24);
export const diver = (t: number): { f: Fighter; ox: number } => { if (t < DIVE) { const k = manAt(DIVER, t); return { f: { rig: k.rig, gun: { x: k.rifle.x, y: k.rifle.y, r: k.rifle.r }, reach: 0, free: false }, ox: k.ox }; } return { f: fighter(KD, [{ t0: -1, t1: 9, x: 0 }], [{ t0: -1, t1: 9, x: 0 }], GD, t, { fall: -9 }), ox: s0.ox }; };
/** the machine gun walks its fire along the mud: [time, x, lane] */
export const WALK: [number, number, number][] = [[0.34, 1330, 70], [0.42, 1210, 60], [0.88, 1240, 64], [0.96, 1120, 58], [1.06, 1000, -150], [1.14, 920, -152], [1.22, 850, -150], [1.46, 1560, 130], [1.54, 1460, 122], [1.72, 1500, 130], [1.8, 1400, 124]];
