// The 3-second acting test on Rig 2: he stands, gets hit, falls, gets up. Poses are joint angles; times are story seconds.
import { Clip } from "./rig2";
export const T_HIT = 0.42, T_BUTT = 0.88, T_BACK = 0.99, HIT_HOLD = 4 / 60;
/** frame (60 fps) -> story time: a 4-frame hit-stop on contact */
export const storyT = (sec: number) => (sec < T_HIT ? sec : sec < T_HIT + HIT_HOLD ? T_HIT : sec - HIT_HOLD);
export const HIT: Clip = {
  lagFrom: 1.3, lag: { chest: 0.02, neck: 0.04, shB: 0.05, elB: 0.07, elF: 0.02 },
  keys: [
    { t: 0, x: 0, y: -214, hips: 1, chest: 1, neck: 0, shF: 5, elF: 6, shB: -2, elB: 8, hpF: 0, knF: 0, ftF: 0, hpB: 0, knB: 0, ftB: 0 },
    { t: 0.26, x: 1, y: -213.6, hips: 2, chest: 2, neck: 1, shF: 6, elF: 8, shB: -2, elB: 9 },
    // anticipation: he sees it, sinks and draws back, hands start up
    { t: T_HIT, x: -7, y: -209.5, hips: -4, chest: 7, neck: 5, shF: 26, elF: 52, shB: 18, elB: 40, hard: ["neck", "chest", "x"] },
    // the head goes first, the chest follows, the hips last; the arms are left behind
    { t: 0.48, neck: -34, chest: -10, hips: -5 },
    { t: 0.60, x: -52, y: -192, hips: -20, chest: -22, neck: -26, shF: 72, elF: 34, shB: 86, elB: 26 },
    { t: 0.74, x: -112, y: -126, hips: -36, chest: -8, neck: 2, shF: 100, elF: 26, shB: 118, elB: 22 },
    // seat, then back, then head: three separate landings
    { t: T_BUTT, x: -150, y: -28, hips: -46, chest: 8, neck: 16, shF: 82, elF: 22, shB: 128, elB: 18, hpF: 60, knF: 60, ftF: 10, hpB: 66, knB: 80, ftB: 10, hard: ["y", "x"] },
    { t: T_BACK, x: -160, y: -29, hips: -87, chest: 3, neck: 10, shF: 60, elF: 20, shB: 150, elB: 14, hpF: 54, knF: 38, ftF: 16, hpB: 70, knB: 74, ftB: 14, hard: ["hips"] },
    { t: 1.03, neck: 7, hard: ["neck"] },
    { t: 1.05, y: -37, hips: -84, chest: 6 },
    { t: 1.08, neck: 15, shF: 8, elF: 6, hpF: 40, knF: 24, ftF: 14, hard: ["shF"] },
    { t: 1.12, y: -28, hips: -88, chest: 5, shF: 16, shB: 188, elB: 6, hard: ["y", "shB"] },
    { t: 1.15, neck: 9, hpB: 46, knB: 92, ftB: 0 },
    { t: 1.18, shF: 6, shB: 182, hpF: 4, knF: 9, ftF: 6, hard: ["hpF"] },
    { t: 1.24, y: -28, shB: 188, hpF: 8, knF: 13 },
    { t: 1.30, x: -161, y: -28, hips: -88, chest: 5, neck: 8, shF: 4, elF: 8, shB: 188, elB: 8, hpF: 5, knF: 10, ftF: 4 },
    // he gathers himself: chin first, then the ribs curl, then the hips let go of the floor
    { t: 1.42, x: -162, y: -28, hips: -82, chest: 24, neck: 22, shF: 8, elF: 22, shB: 150, elB: 30, hpF: 16, knF: 34, ftF: 0 },
    { t: 1.66, x: -160, y: -29, hips: -40, chest: 26, neck: 14, shF: -30, elF: 10, shB: 72, elB: 40, hpF: 66, knF: 104, ftF: -4 },
    // push off the planted hand, the weight travels over the feet
    { t: 1.76, x: -155, y: -37, hips: -35, chest: 26, neck: 10 },
    { t: 1.88, x: -122, y: -68, hips: 0, chest: 28, neck: 2, shB: 66, elB: 48, shF: -34, elF: 8, hpF: 90, knF: 120, ftF: 0 },
    { t: 2.04, x: -76, y: -104, hips: 32, chest: 22, neck: -14, shF: -6, elF: 24, shB: 44, elB: 40 },
    { t: 2.30, x: -48, y: -176, hips: 24, chest: 14, neck: -14, shF: 26, elF: 30, shB: 14, elB: 26 },
    // rises past the pose, settles back into it
    { t: 2.54, x: -44, y: -213.7, hips: -3, chest: -5, neck: 5, shF: -8, elF: 10, shB: -14, elB: 10 },
    { t: 2.74, x: -42, y: -211, hips: 4, chest: 6, neck: 2, shF: 12, elF: 18, shB: 6, elB: 18 },
    { t: 2.95, x: -42, y: -213.2, hips: 2, chest: 3, neck: 2, shF: 6, elF: 14, shB: 0, elB: 16 },
  ],
  contacts: [
    { limb: "footF", t0: 0, t1: 0.47, at: [16, 0] },
    { limb: "footB", t0: 0, t1: 0.52, at: [-20, 0] },
    { limb: "footF", t0: 0.47, t1: 0.84, at: [16, 0], out: 0.12, a: [0, -34] },
    { limb: "footB", t0: 0.52, t1: 0.87, at: [-20, 0], out: 0.12, a: [0, -22] },
    { limb: "footB", t0: 1.20, t1: 9, at: [-62, 0], in: 0.14 },
    { limb: "footF", t0: 1.70, t1: 9, at: [-24, 0], in: 0.22 },
    { limb: "handF", t0: 1.53, t1: 1.71, at: [-250, -14], in: 0.13, out: 0.16 },
  ],
};
/** face over story time */
export const face = (t: number): { eye: "open" | "wide" | "shut" | "soft"; brow?: number } =>
  t < 0.3 ? { eye: "open" } : t < T_HIT ? { eye: "wide", brow: 0.6 } : t < 1.34 ? { eye: "shut", brow: 1 } : t < 1.5 ? { eye: "soft", brow: 0.8 } : t < 2.3 ? { eye: "open", brow: -0.7 } : { eye: "open", brow: -0.9 };
