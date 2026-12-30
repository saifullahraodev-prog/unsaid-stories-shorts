// Day 13 remake, montage bar 5: into the enemy trench (1.875 s = 4 beats). Pure motion on Rig 2.
//  0 our man A is dropping off the parapet, the enemy fires up and misses   1 (0.47) A LANDS, folds, drives up out of the crouch
//  0.74 rifle and shoulder into the enemy, legs driving   2 (0.94) SLAMMED into the far wall   1.17 a second man drops in behind
//  3 (1.41) A HEADBUTTS him, helmet to mask; he slides down the wall   4 the way in is open
import { headPt, Key } from "./rig2";
import { BEAT, fighter, Fighter, rifleClip, Step } from "./day13-duel";
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
export const BREACH_S = 1.875, TOP = -424, EDGE = -300, WALLR = 330, FIRE = 0.09, DRIVE = 0.74, LAND = BEAT, LAND2 = 2.5 * BEAT;
export const HITSB: [number, number, number, "land" | "wall" | "head" | "land2"][] = [[LAND, 0.034, 12, "land"], [2 * BEAT, 0.067, 28, "wall"], [LAND2, 0, 6, "land2"], [3 * BEAT, 0.075, 20, "head"]];
export const storyB = (t: number) => { let lag = 0; for (const [a, h] of HITSB) if (h && t > a) lag += t < a + h ? t - a : h * (1 - sm((t - a - h) / 0.3)); return t - lag; };
const G = 2750;
/** ballistic drop that ends with the hip at (x1, y1) at time LAND: x speed vx, y speed at the start vy */
const drop = (x1: number, y1: number, vx: number): Key[] => { const T = LAND, vy = (y1 - (-640) - 0.5 * G * T * T) / T, K: Key[] = [];
  const P: Partial<Key>[] = [{ hips: 14, chest: 10, neck: -6, hpF: 66, knF: 74, ftF: 8, hpB: -18, knB: 62, ftB: 26 }, { hips: 10, chest: 12, neck: -2, hpF: 62, knF: 70, ftF: 6, hpB: 2, knB: 66, ftB: 24 }, { hips: 6, chest: 12, neck: 4, hpF: 48, knF: 50, ftF: 2, hpB: 6, knB: 46, ftB: 16 }, { hips: 6, chest: 8, neck: 2, hpF: 36, knF: 34, ftF: 0, hpB: -4, knB: 26, ftB: 10 }];
  for (let i = 0; i <= 12; i++) { const t = (T * i) / 12, k = (i / 12) * 3, j = Math.min(2, Math.floor(k)), u = sm(k - j), p: any = { t, x: x1 - vx * (T - t), y: -640 + vy * t + 0.5 * G * t * t }; for (const c in P[0]) p[c] = (P[j] as any)[c] + ((P[j + 1] as any)[c] - (P[j] as any)[c]) * u; K.push(p); }
  K[12].hard = ["y"]; return K; };
/* ---------- A ---------- */
const A: Key[] = [...drop(-124, -180, 440),
  { t: 0.565, x: -98, y: -124, hips: 32, chest: 22, neck: -22 }, { t: 0.65, x: -58, y: -144, hips: 34, chest: 16, neck: -18 },
  { t: DRIVE, x: 4, y: -168, hips: 28, chest: 12, neck: -14, hard: ["chest"] }, { t: 0.85, x: 66, y: -178, hips: 28, chest: 10, neck: -12 },
  { t: 2 * BEAT, x: 128, y: -182, hips: 20, chest: 10, neck: -8, hard: ["x", "chest"] }, { t: 1.02, x: 124, y: -182, hips: 18, chest: 6, neck: -4 },
  { t: 1.14, x: 124, y: -184, hips: 17, chest: 8, neck: -2 }, { t: 1.29, x: 112, y: -186, hips: 6, chest: -12, neck: -26 },
  { t: 3 * BEAT, x: 124, y: -184, hips: 16, chest: 14, neck: 22, hard: ["x", "chest", "neck"] }, { t: 1.5, x: 116, y: -190, hips: 10, chest: 4, neck: 6 },
  { t: 1.66, x: 94, y: -198, hips: 6, chest: 6, neck: 14 }, { t: 1.8, x: 80, y: -202, hips: 6, chest: 2, neck: 16 }, { t: 2, x: 78, y: -200, hips: 6, chest: 6, neck: 14 }];
const A_F: Step[] = [{ t0: -1, t1: 0.73, x: -70, a0: 0, a1: 34 }, { t0: 0.9, t1: 1.52, x: 168 }, { t0: 1.7, t1: 9, x: 116 }];
const A_B: Step[] = [{ t0: -1, t1: 0.55, x: -174, a0: 10, a1: 30 }, { t0: 0.72, t1: 0.9, x: 22, a0: 0, a1: 32 }, { t0: 1.05, t1: 9, x: 44, a0: 12, a1: 20 }];
const AIR = [{ t: 0, x: 52, y: 38, r: -44 }, { t: 0.3, x: 60, y: 22, r: -52 }, { t: LAND, x: 58, y: 40, r: -36 }];
const A_G = rifleClip([...AIR, { t: 0.565, x: 56, y: 54, r: -40 }, { t: 0.66, x: 48, y: 74, r: -58 }, { t: DRIVE, x: 68, y: 96, r: -66, hard: true }, { t: 2 * BEAT, x: 72, y: 108, r: -70, hard: true }, { t: 1.03, x: 68, y: 108, r: -70 }, { t: 1.29, x: 84, y: 104, r: -72 }, { t: 3 * BEAT, x: 60, y: 110, r: -70, hard: true }, { t: 1.5, x: 60, y: 104, r: -62 }, { t: 1.7, x: 56, y: 70, r: -48 }, { t: 2, x: 56, y: 70, r: -44 }]);
/* ---------- the defender: own space faces +x; world x = WALLR - local ---------- */
const E: Key[] = [
  { t: 0, x: 172, y: -198, hips: -2, chest: -10, neck: -14 }, { t: FIRE - 0.01, x: 172, y: -198, hips: -2, chest: -10, neck: -14, hard: ["x", "chest"] }, { t: FIRE + 0.06, x: 160, y: -196, hips: -6, chest: -18, neck: -12 }, { t: 0.3, x: 164, y: -198, hips: -4, chest: -8, neck: -4 },
  { t: LAND, x: 158, y: -192, hips: -2, chest: 0, neck: 10 }, { t: 0.62, x: 150, y: -186, hips: -4, chest: -4, neck: 6 },
  { t: DRIVE, x: 146, y: -188, hips: -4, chest: -4, neck: 4, shF: 70, elF: 60, shB: 60, elB: 70, hard: ["x", "hips", "chest", "neck"] }, { t: 0.8, x: 108, y: -188, hips: 10, chest: 14, neck: 20, shF: 82, elF: 44, shB: 74, elB: 50 }, { t: 0.88, x: 60, y: -190, hips: 2, chest: 6, neck: 14, shF: 88, elF: 40, shB: 80, elB: 46 },
  { t: 2 * BEAT, x: 30, y: -194, hips: -2, chest: -4, neck: -14, shF: 84, elF: 40, shB: 78, elB: 46, hard: ["x", "chest", "neck"] }, { t: 1.0, x: 34, y: -188, hips: 0, chest: 2, neck: 16, shF: 60, elF: 70, shB: 54, elB: 76, hard: ["neck"] },
  { t: 1.16, x: 32, y: -192, hips: -1, chest: 0, neck: 4, shF: 62, elF: 74, shB: 52, elB: 84 }, { t: 3 * BEAT, x: 32, y: -192, hips: -1, chest: 0, neck: 2, shF: 60, elF: 76, shB: 52, elB: 84, hard: ["neck", "chest", "shF", "shB"] },
  { t: 1.46, x: 30, y: -188, hips: -2, chest: -5, neck: -20, shF: 44, elF: 50, shB: 36, elB: 60 }, { t: 1.56, x: 32, y: -168, hips: -4, chest: 0, neck: 10, shF: 24, elF: 26, shB: 14, elB: 30 }, { t: 1.7, x: 38, y: -96, hips: -8, chest: 5, neck: 26, shF: 14, elF: 14, shB: 0, elB: 20 },
  { t: 1.8, x: 44, y: -34, hips: -12, chest: 12, neck: 34, shF: 26, elF: 10, shB: 4, elB: 18, hard: ["y"] }, { t: 1.86, x: 45, y: -38, hips: -11, chest: 12, neck: 28 }, { t: 2, x: 45, y: -34, hips: -12, chest: 13, neck: 34, shF: 18, elF: 8, shB: 0, elB: 14 }];
const E_F: Step[] = [{ t0: -1, t1: 0.5, x: 226 }, { t0: 0.62, t1: 0.77, x: 206, a0: 0, a1: -10 }, { t0: 0.93, t1: 1.55, x: 112 }, { t0: 1.76, t1: 9, x: 176, a0: -8, a1: -8 }];
const E_B: Step[] = [{ t0: -1, t1: 0.78, x: 100, a0: 0, a1: 10 }, { t0: 0.9, t1: 1.6, x: 36 }, { t0: 1.8, t1: 9, x: 132 }];
const E_G = rifleClip([{ t: 0, x: 54, y: -14, r: -58 }, { t: FIRE - 0.01, x: 54, y: -14, r: -58, hard: true }, { t: FIRE + 0.05, x: 40, y: -4, r: -67 }, { t: 0.3, x: 58, y: 6, r: -40 }, { t: LAND, x: 64, y: 34, r: -14 }, { t: 0.62, x: 62, y: 44, r: -34 }, { t: DRIVE, x: 62, y: 44, r: -40, hard: true }, { t: 1, x: 62, y: 44, r: -40 }]);
export const breachA = (t: number) => fighter(A, A_F, A_B, A_G, t, { land: LAND - 0.02 });
const eRaw = (t: number, o: object) => fighter(E, E_F, E_B, E_G, t, o);
export const defender = (t: number): Fighter => { const d = DRIVE + 0.02, f = eRaw(t, { drop: d, hands: "pose" }); if (t < d) return f; const h = eRaw(d - 1e-4, {}).gun, u = t - d, u1 = 0.42, y = (q: number) => h.y - 160 * q + 1375 * q * q; const fl = c01(u / u1); return { ...f, gun: { x: h.x + 150 * Math.min(u, u1), y: Math.min(y(u), -28 + (u > u1 ? 0 : 0)), r: h.r + (0 - h.r - 1.2) * sm(fl) + 24 * Math.sin(Math.PI * fl) } }; };
/* ---------- the second man ---------- */
const O2 = LAND2 - LAND, X2 = -186;
const B: Key[] = [...drop(-62, -180, 440), { t: 0.565, x: -40, y: -128, hips: 30, chest: 20, neck: -20 }, { t: 0.72, x: -22, y: -166, hips: 16, chest: 10, neck: -8 }, { t: 0.92, x: -4, y: -192, hips: 8, chest: 8, neck: 0 }, { t: 1.2, x: 2, y: -194, hips: 7, chest: 6, neck: 2 }];
const B_F: Step[] = [{ t0: -1, t1: 0.7, x: -8 }, { t0: 0.86, t1: 9, x: 54 }], B_B: Step[] = [{ t0: -1, t1: 9, x: -112, a0: 10, a1: 30 }];
const B_G = rifleClip([...AIR, { t: 0.565, x: 54, y: 58, r: -48 }, { t: 0.74, x: 52, y: 60, r: -62 }, { t: 0.92, x: 52, y: 62, r: -60 }, { t: 1.2, x: 52, y: 62, r: -58 }]);
/** null until he is over the edge (before that he runs in along the top, off frame) */
export const breachB = (t: number) => { const u = t - O2; return u < 0 ? null : { f: fighter(B, B_F, B_B, B_G, u, { land: LAND - 0.02 }), x: X2 }; };
export { headPt };
