// Day 13 remake, montage bar 2: the rifle fight from cover (1.875 s = 4 beats). Pure motion on Rig 2.
//  0.05/0.28 enemy bullets rake the bags, A is down behind them   0.47 A comes up, FIRES, the first enemy is hit
//  0.94 the second enemy fires back: B's bag bursts, he drops      1.41 B comes up again, FIRES, the second enemy folds over his own parapet
//  1.2 on: a man uses the covering fire to dash forward          1.64 A fires again to keep them moving
import { Key } from "./rig2";
import { BEAT, fighter, Fighter, rifleClip, RK, Step } from "./day13-duel";
export const COVER_S = 1.875, FA = [BEAT, 1.64], FB = [0.23, 3 * BEAT], FE1 = [0.05, 0.28], FE2 = [2 * BEAT, 1.2], HIT1 = BEAT + 0.034, HIT2 = 3 * BEAT + 0.034;
const DUCK = { y: -106, hips: 42, chest: 24, neck: -18 }, AIM = { y: -196, hips: 7, chest: 5, neck: 7 }, KICK = { y: -192, hips: 1, chest: -4, neck: 5 };
const G_DOWN = { x: 62, y: 60, r: -28 }, G_AIM = { x: 62, y: 6, r: -7 }, G_KICK = { x: 47, y: 2, r: -14 };
const stand: { F: Step[]; B: Step[] } = { F: [{ t0: -1, t1: 9, x: 56 }], B: [{ t0: -1, t1: 9, x: -74, a0: 22, a1: 22 }] };
const shot = (at: number): Key[] => [{ t: at - 0.02, x: 4, ...AIM, hard: ["x", "chest"] }, { t: at + 0.05, x: -9, ...KICK }, { t: at + 0.19, x: 3, ...AIM }];
const UP = { x: 60, y: -4, r: -31 }, UPK = { x: 45, y: 2, r: -38 };
const shotG = (at: number, up?: boolean): RK[] => [{ t: at - 0.02, ...(up ? UP : G_AIM), hard: true }, { t: at + 0.045, ...(up ? UPK : G_KICK) }, { t: at + 0.19, ...(up ? UP : G_AIM) }];
const A: Key[] = [{ t: -0.1, x: 0, ...DUCK }, { t: 0.08, x: -4, ...DUCK, y: -100, chest: 30 }, { t: 0.2, x: 0, ...DUCK }, { t: 0.36, x: 5, ...AIM, y: -200 }, ...shot(FA[0]), { t: 0.78, x: 2, ...AIM }, { t: 0.96, x: -2, ...DUCK, y: -112 }, { t: 1.28, x: 0, ...DUCK, y: -108 }, { t: 1.5, x: 5, ...AIM, y: -200 }, ...shot(FA[1]), { t: 2, x: 3, ...AIM }];
const AG = rifleClip([{ t: -0.1, ...G_DOWN }, { t: 0.2, ...G_DOWN }, { t: 0.36, ...UP }, ...shotG(FA[0], true), { t: 0.78, ...UP }, { t: 0.95, ...G_DOWN }, { t: 1.28, ...G_DOWN }, { t: 1.5, ...UP }, ...shotG(FA[1], true)]);
const B: Key[] = [{ t: -0.1, x: 3, ...AIM }, ...shot(FB[0]), { t: 0.9, x: 4, ...AIM }, { t: 2 * BEAT, x: 2, ...AIM, hard: ["x", "chest", "neck"] }, { t: 1.01, x: -26, y: -176, hips: -6, chest: -10, neck: -16 }, { t: 1.13, x: -12, ...DUCK, y: -110 }, { t: 1.2, x: -8, ...DUCK }, { t: 1.33, x: 5, ...AIM, y: -200 }, ...shot(FB[1]), { t: 2, x: 3, ...AIM }];
const BG = rifleClip([{ t: -0.1, ...G_AIM }, ...shotG(FB[0]), { t: 0.92, ...G_AIM, hard: true }, { t: 1.01, x: 52, y: 26, r: -44 }, { t: 1.14, ...G_DOWN }, { t: 1.2, ...G_DOWN }, { t: 1.33, ...G_AIM }, ...shotG(FB[1])]);
/** first enemy: thrown back and down behind his parapet */
const E1: Key[] = [{ t: -0.1, x: 2, ...AIM }, ...shot(FE1[0]), ...shot(FE1[1]), { t: HIT1, x: 3, ...AIM, shF: 60, elF: 60, shB: 60, elB: 40, hard: ["x", "hips", "chest", "neck"] },
  { t: HIT1 + 0.06, x: -10, y: -196, hips: -6, chest: -18, neck: 16 }, { t: HIT1 + 0.16, x: -46, y: -186, hips: -20, chest: -22, neck: -20, shF: 96, elF: 30, shB: 116, elB: 26 }, { t: HIT1 + 0.34, x: -112, y: -96, hips: -48, chest: -6, neck: 0, shF: 120, elF: 20, shB: 140, elB: 14 }, { t: HIT1 + 0.46, x: -130, y: -30, hips: -84, chest: 3, neck: 8, shF: 80, elF: 14, shB: 170, elB: 8, hard: ["y"] }, { t: 2, x: -132, y: -28, hips: -88, chest: 4, neck: 8, shF: 10, elF: 6, shB: 188, elB: 4 }];
const E1G = rifleClip([{ t: -0.1, ...G_AIM }, ...shotG(FE1[0]), ...shotG(FE1[1])]);
/** second enemy: folds forward over his parapet, the rifle slides out of his hands */
const E2: Key[] = [{ t: -0.1, x: 2, ...AIM }, ...shot(FE2[0]), ...shot(FE2[1]), { t: HIT2, x: 3, ...AIM, shF: 60, elF: 60, shB: 60, elB: 40, hard: ["x", "hips", "chest", "neck"] },
  { t: HIT2 + 0.06, x: -16, y: -196, hips: -4, chest: -14, neck: 18 }, { t: HIT2 + 0.17, x: -6, y: -192, hips: 12, chest: 14, neck: 22, shF: 40, elF: 50, shB: 36, elB: 40 }, { t: HIT2 + 0.34, x: 26, y: -190, hips: 52, chest: 34, neck: 26, shF: 74, elF: 14, shB: 82, elB: 10, hard: ["hips", "chest"] }, { t: HIT2 + 0.4, x: 27, y: -192, hips: 49, chest: 30, neck: 20, shF: 92, elF: 8, shB: 96, elB: 6 }, { t: 2, x: 28, y: -190, hips: 52, chest: 34, neck: 26, shF: 84, elF: 6, shB: 88, elB: 4 }];
const E2G = rifleClip([{ t: -0.1, ...G_AIM }, ...shotG(FE2[0]), ...shotG(FE2[1])]);
const drop = (f: Fighter, h: Fighter, u: number, vx: number): Fighter => ({ ...f, gun: { x: h.gun.x + vx * u, y: h.gun.y - 120 * u + 1375 * u * u, r: h.gun.r + 130 * u } });
export const manA = (t: number) => fighter(A, stand.F, stand.B, AG, t, {});
export const manB = (t: number) => fighter(B, stand.F, stand.B, BG, t, {});
export const foe1 = (t: number) => { const f = fighter(E1, stand.F, stand.B, E1G, t, { drop: HIT1 + 0.05, fall: HIT1 + 0.2, hands: "pose" }); return t < HIT1 + 0.05 ? f : drop(f, fighter(E1, stand.F, stand.B, E1G, HIT1 + 0.049, {}), t - HIT1 - 0.05, 60); };
export const foe2 = (t: number) => { const f = fighter(E2, stand.F, stand.B, E2G, t, { drop: HIT2 + 0.05, hands: "pose" }); return t < HIT2 + 0.05 ? f : drop(f, fighter(E2, stand.F, stand.B, E2G, HIT2 + 0.049, {}), t - HIT2 - 0.05, 170); };
/** 1 -> 0 over the muzzle flash after a shot */
export const flash = (shots: number[], t: number) => shots.reduce((m, a) => Math.max(m, t >= a && t < a + 0.085 ? 1 - (t - a) / 0.085 : 0), 0);
export const muzzle = (f: Fighter): [number, number] => { const a = (f.gun.r * Math.PI) / 180; return [f.gun.x + 204 * Math.cos(a) + 13 * Math.sin(a), f.gun.y + 204 * Math.sin(a) - 13 * Math.cos(a)]; };
