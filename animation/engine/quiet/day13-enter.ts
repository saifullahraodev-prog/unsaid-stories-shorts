// Day 13 remake, speech shot 1 (1.875 s): the commander walks in under fire and pulls the young soldier to his feet. Pure motion on Rig 2.
//  0 he walks along the trench (to the left)   beat 1 (0.47) a shell: everyone ducks, he does not   0.72 he stops, bends down   beat 2 (0.94) he has him by the webbing and PULLS
//  1.24 the boy is on his feet   1.45 "Look at the men..." (voice), face to face
import { Key, Pose, Pt, sample, Solved, solvePose } from "./rig2";
import { WALK2_STRIDE, walkRig } from "./rig2-gait";
import { BEAT } from "./day13-duel";
import { Hold, path } from "./day13-surge";
import { headPt, reachTo } from "./day13-save";
export const ENTER_S = 1.875, STOP = 0.72, PULL = 2 * BEAT, VOICE = 1.45, BLASTS = [BEAT, 1.2];
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const pinned = (p: Pose, F: { at: Pt; a: number }, B: { at: Pt; a: number }) => solvePose(p, [{ limb: "footF", t0: -9, t1: 99, at: F.at, a: () => F.a }, { limb: "footB", t0: -9, t1: 99, at: B.at, a: () => B.a }], 0);
/* ---------- the young soldier (faces +x, hip starts at 0: same place as opening shot 3) ---------- */
const K: Key[] = [{ t: -0.1, x: 5, y: -19, hips: 12, chest: 34, neck: 6 }, { t: BEAT, x: 4, y: -20, hips: 11, chest: 31, neck: 4, hard: ["chest", "neck"] }, { t: BEAT + 0.07, x: 7, y: -17, hips: 14, chest: 42, neck: 14 }, { t: 0.62, x: 6, y: -18, hips: 12, chest: 36, neck: 8 },
  { t: 0.82, x: 0, y: -22, hips: 5, chest: 15, neck: -18 }, { t: PULL, x: 0, y: -22, hips: 4, chest: 14, neck: -20, hard: ["x", "y", "chest", "hips", "neck"] },
  { t: 1.04, x: 32, y: -84, hips: 24, chest: 12, neck: 8 }, { t: 1.15, x: 64, y: -164, hips: 16, chest: 2, neck: 12 }, { t: 1.24, x: 86, y: -206, hips: 1, chest: -3, neck: -12 }, { t: 1.36, x: 78, y: -196, hips: 3, chest: 0, neck: -2 }, { t: 1.5, x: 78, y: -203, hips: 0, chest: -4, neck: -9 }, { t: 2, x: 77, y: -202, hips: 1, chest: -1, neck: -8 }];
const KF: Hold[] = [{ t0: -1, t1: 9, at: [111, 0] }], KB: Hold[] = [{ t0: -1, t1: 1.12, at: [94, 0] }, { t0: 1.27, t1: 9, at: [22, 0], a0: 8, a1: 4 }];
const boyBody = (t: number): Solved => { const p = sample({ keys: K, contacts: [] }, t), q = 1 - 0.5 * sm((t - 1.2) / 0.3); p.chest += 1.1 * q * Math.sin(t * 71); p.neck += 1.3 * q * Math.sin(t * 83 + 1); return pinned(p, path(KF, t), path(KB, t)); };
/** the spot on his webbing that is grabbed */
export const chestOf = (r: Solved): Pt => { const c = r.spine(122), a = c.a * Math.PI / 180; return [c.p[0] + 20 * Math.cos(a), c.p[1] + 20 * Math.sin(a)]; };
/* ---------- the commander (own space faces +x; world x = CX - x) ---------- */
const PH = 0.2, RATE = 0.9 / STOP, gait = (t: number) => walkRig(PH + RATE * t, { lean: 4, armSwing: 0.8 }), G1 = gait(STOP), H0 = G1.rig.pose.x, FX = G1.rig.footF[0], BX = G1.rig.footB[0];
export const CX = 246 + H0; void WALK2_STRIDE;
const C: Key[] = [...[-0.04, -0.02, 0].map((u) => ({ t: STOP + u, ...gait(STOP + u).rig.pose })),
  { t: 0.84, x: H0 + 16, y: -166, hips: 18, chest: 14, neck: -10 }, { t: PULL, x: H0 + 16, y: -128, hips: 27, chest: 21, neck: -26, shB: -30, elB: 50, hard: ["y", "hips", "chest"] }, { t: 1.04, x: H0 + 4, y: -158, hips: 12, chest: 9, neck: -8, shB: -34, elB: 60 },
  { t: 1.2, x: H0 - 4, y: -201, hips: -1, chest: -1, neck: 3, shB: -26, elB: 40 }, { t: 1.36, x: H0 - 2, y: -200, hips: 0, chest: 1, neck: 4, shB: -14, elB: 26 }, { t: 1.55, x: H0 - 1, y: -202, hips: 1, chest: 1, neck: 6, shB: -10, elB: 22 }, { t: 2, x: H0 + 1, y: -201, hips: 2, chest: 3, neck: 3, shB: -10, elB: 22 }];
const CF: Hold[] = [{ t0: -1, t1: 9, at: [FX, 0] }], CB: Hold[] = [{ t0: -1, t1: STOP + 0.01, at: [BX, 0], a0: G1.rig.shoeB, a1: G1.rig.shoeB }, { t0: STOP + 0.17, t1: 9, at: [FX - 118, 0], a0: 18, a1: 10 }];
export const boss = (t: number): Solved & { off: number } => {
  if (t < STOP) return { ...gait(t).rig, off: 0 };
  let r = pinned(sample({ keys: C, contacts: [] }, t), path(CF, t), path(CB, t)); const g = chestOf(boyBody(t)), T: Pt = [CX - g[0], g[1]], w = sm((t - 0.76) / 0.15);
  r = reachTo(r, "F", T, w); return { ...r, off: t > PULL - 0.02 ? Math.hypot(r.handF[0] - T[0], r.handF[1] - T[1]) : 0 };
};
export const boy = (t: number): Solved => {
  let r = boyBody(t); const c = boss(t), arm: Pt = [CX - lerp(c.elbowF[0], c.handF[0], 0.45), lerp(c.elbowF[1], c.handF[1], 0.45) + 4], n = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], S = r.shoulder;
  const down: Pt = [S[0] + 10, S[1] + 148], f = n(n(headPt(r, [36, -484]), [r.kneeF[0] + 8, r.kneeF[1] - 14], sm((t - 0.64) / 0.2)), arm, sm((t - 0.95) / 0.12));
  r = reachTo(r, "F", f, 1); return reachTo(r, "B", n(headPt(r, [44, -494]), down, sm((t - 1.0) / 0.26)), 1);
};
/* ---------- the others, pressed down against the wall ---------- */
export const ducker = (t: number, ph: number): Solved => {
  const hit = BLASTS.reduce((v, a) => { const u = t - a - 0.02 * ph; return u >= 0 ? Math.max(v, u < 0.11 ? sm(u / 0.11) : 1 - 0.75 * sm((u - 0.11) / 0.45)) : v; }, 0.25), up = sm((t - 1.42 - 0.06 * ph) / 0.3) * 0.9, k = hit * (1 - up);
  const p = sample({ keys: [{ t: 0, x: 0, y: lerp(-112, -88, k), hips: lerp(20, 36, k), chest: lerp(16, 38, k), neck: lerp(-8, 14, k) - 12 * up }], contacts: [] }, 0); p.chest += 0.9 * Math.sin(t * 66 + ph * 9); p.neck += Math.sin(t * 77 + ph * 5);
  let r = pinned(p, { at: [62, 0], a: 0 }, { at: [-34, 0], a: 34 }); r = reachTo(r, "B", headPt(r, [40, -494]), 1); return reachTo(r, "F", [lerp(headPt(r, [30, -486])[0], r.kneeF[0] + 4, up), lerp(headPt(r, [30, -486])[1], r.kneeF[1] - 16, up)], 1);
};
