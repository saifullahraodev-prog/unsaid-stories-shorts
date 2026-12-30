// RIG 2: the Stick figure as a real skeleton (owner request 2026-12-29). Same look as day01-cast.tsx, different bones:
//   - a pose is JOINT ANGLES (degrees) + the hip position; never joint positions
//   - bone lengths are constants, so a limb can never stretch or shrink between poses
//   - the spine bends in two parts: `hips` turns the lower half, `chest` bends the upper half on top of it
//   - contacts pin a foot or hand to a world point; 2-bone IK turns the pin back into joint angles, so lengths still hold
// Local units: ground y = 0, y down, facing +x. 0 degrees everywhere = standing straight with the arms hanging.
export type Pt = [number, number];
export const THIGH = 106.7, SHIN = 108.3, UPPER = 78.2, FORE = 78, SPINE = 154, SPINE_MID = 86;
const BEND = 30;                                                   // the spine joint is a soft bend over +-30 units

/** hips = lean of the lower spine (+ forward), chest = extra bend of the upper spine, neck = head turn on the chest.
 *  sh/hp = arm/thigh swing from the torso line (+ forward); el/kn = fold (never negative); ft = ankle (+ toe down). */
export type Pose = { x: number; y: number; hips: number; chest: number; neck: number;
  shF: number; elF: number; shB: number; elB: number; hpF: number; knF: number; ftF: number; hpB: number; knB: number; ftB: number };
export type Chan = keyof Pose;
export const CHANS: Chan[] = ["x", "y", "hips", "chest", "neck", "shF", "elF", "shB", "elB", "hpF", "knF", "ftF", "hpB", "knB", "ftB"];
/** hard = channels that hit something at this key (arrive at full speed, leave at a new speed): a landing, a punch. */
export type Key = Partial<Pose> & { t: number; hard?: Chan[] };
export type Limb = "footF" | "footB" | "handF" | "handB";
/** Pinned from t0 to t1. in/out = seconds to ease onto and off the pin. a = shoe angle [at t0, at t1] in world degrees. */
export type Contact = { limb: Limb; t0: number; t1: number; at: Pt; in?: number; out?: number; a?: [number, number] | ((t: number) => number) };
export type Clip = { keys: Key[]; contacts: Contact[]; lag?: Partial<Record<Chan, number>>; lagFrom?: number };
export type Solved = { pose: Pose; hip: Pt; shoulder: Pt; chestAng: number; footF: Pt; footB: Pt; kneeF: Pt; kneeB: Pt; handF: Pt; handB: Pt;
  elbowF: Pt; elbowB: Pt; shoeF: number; shoeB: number; spine: (v: number) => { p: Pt; a: number }; pulled: number };

const RAD = Math.PI / 180, DEG = 180 / Math.PI;
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const sm = (v: number) => { const c = c01(v); return c * c * (3 - 2 * c); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const near = (a: number, ref: number) => a + 360 * Math.round((ref - a) / 360);
/** a bone end: angle from straight down, + = forward */
const down = (p: Pt, ang: number, L: number): Pt => [p[0] + Math.sin(ang * RAD) * L, p[1] + Math.cos(ang * RAD) * L];

/* ---------- curves: monotone cubic through the keys (no accidental overshoot); hard keys break the slope ---------- */
type K1 = { t: number; v: number; hard: boolean };
const curve = (ks: K1[], t: number): number => {
  const n = ks.length;
  if (t <= ks[0].t) return ks[0].v;
  if (t >= ks[n - 1].t) return ks[n - 1].v;
  let i = 0; while (t >= ks[i + 1].t) i++;
  const d = (j: number) => (ks[j + 1].v - ks[j].v) / (ks[j + 1].t - ks[j].t);
  const soft = (j: number) => {
    if (j === 0 || j === n - 1) return 0;
    const a = d(j - 1), b = d(j); if (a * b <= 0) return 0;
    const h0 = ks[j].t - ks[j - 1].t, h1 = ks[j + 1].t - ks[j].t, w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / a + w2 / b);
  };
  const D = d(i), A = ks[i], B = ks[i + 1], h = B.t - A.t;
  let m0 = A.hard ? 0 : soft(i), m1 = B.hard ? 0 : soft(i + 1);
  if (A.hard && B.hard) { m0 = D; m1 = D; }
  else if (B.hard) m1 = 2 * D - m0;                                // constant acceleration into the hit
  else if (A.hard) m0 = 2 * D - m1;                                // full speed out of it, slowing down
  const s = (t - A.t) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * A.v + (s3 - 2 * s2 + s) * h * m0 + (-2 * s3 + 3 * s2) * B.v + (s3 - s2) * h * m1;
};
export const sample = (clip: Clip, t: number): Pose => {
  const out = {} as Pose;
  for (const c of CHANS) {
    const lag = clip.lag?.[c] ?? 0, from = clip.lagFrom ?? 0;
    const ks = clip.keys.filter((k) => k[c] !== undefined).map((k) => ({ t: k.t + (k.t >= from ? lag : 0), v: k[c] as number, hard: !!k.hard?.includes(c) }));
    out[c] = ks.length ? curve(ks, t) : 0;
  }
  for (const c of ["elF", "elB", "knF", "knB"] as const) out[c] = Math.max(0, out[c]);
  return out;
};

/** 2-bone IK -> angles from straight down. fold = +1 elbow (forearm folds forward), -1 knee (shin folds back). */
export const ik = (from: Pt, to: Pt, l1: number, l2: number, fold: 1 | -1) => {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const L = Math.max(Math.abs(l1 - l2) + 1, Math.min(l1 + l2 - 0.02, Math.hypot(dx, dy)));
  const bend = Math.acos(Math.max(-1, Math.min(1, (L * L - l1 * l1 - l2 * l2) / (2 * l1 * l2)))) * DEG;
  const off = Math.atan2(l2 * Math.sin(bend * RAD), l1 + l2 * Math.cos(bend * RAD)) * DEG;
  return { up: Math.atan2(dx, dy) * DEG - fold * off, bend };
};
/** how far the shoe reaches below its heel point at a given shoe angle (the figure's ground clearance) */
export const shoeDrop = (r: number) => Math.max(0, -12 * Math.sin(r * RAD), 46 * Math.sin(r * RAD));

/** where the shoe's origin (heel point) sits when a planted shoe tips on its heel (a < 0) or toe (a > 0): the edge on the floor never moves */
export const pivot = (at: Pt, a: number): Pt => { const e = a < 0 ? -12 : 46; return [at[0] + e - e * Math.cos(a * RAD), at[1] - e * Math.sin(a * RAD)]; };
const pinAng = (c: Contact, t: number) => (typeof c.a === "function" ? c.a(t) : c.a ? lerp(c.a[0], c.a[1], sm((t - c.t0) / (c.t1 - c.t0))) : 0);

export const solve = (clip: Clip, t: number): Solved => solvePose(sample(clip, t), clip.contacts, t);
/** Same, from a ready pose (gaits compute theirs per cycle instead of keying a clip). The pose object is updated in place. */
export const solvePose = (p: Pose, contacts: Contact[], t: number): Solved => {
  const weight = (c: Contact) => (t < c.t0 ? (c.in ? sm((t - c.t0 + c.in) / c.in) : 0) : t > c.t1 ? (c.out ? 1 - sm((t - c.t1) / c.out) : 0) : 1);
  const best = (limb: Limb) => contacts.filter((c) => c.limb === limb).map((c) => ({ c, w: weight(c) })).sort((a, b) => b.w - a.w)[0];
  // 1. the hip must stay within reach of every planted foot
  let hip: Pt = [p.x, p.y], pulled = 0;
  for (let n = 0; n < 4; n++) for (const l of ["footF", "footB"] as const) {
    const b = best(l); if (!b || b.w < 1) continue;
    const q = pivot(b.c.at, pinAng(b.c, t)), dx = hip[0] - q[0], dy = hip[1] - q[1], L = Math.hypot(dx, dy), max = THIGH + SHIN - 0.05;
    if (L > max) { hip = [q[0] + dx / L * max, q[1] + dy / L * max]; pulled = Math.max(pulled, L - max); }
  }
  p.x = hip[0]; p.y = hip[1];
  // 2. the two-part spine: angle eases from `hips` to `hips + chest` around the middle joint, length is constant
  const steps = 77, dv = SPINE / steps, line: Pt[] = [hip];
  const angAt = (v: number) => p.hips + p.chest * sm((v - SPINE_MID + BEND) / (2 * BEND));
  for (let i = 0; i < steps; i++) { const a = angAt((i + 0.5) * dv) * RAD, q = line[i]; line.push([q[0] + Math.sin(a) * dv, q[1] - Math.cos(a) * dv]); }
  const spine = (v: number) => {
    const a = angAt(v), k = Math.max(0, Math.min(steps - 1e-6, v / dv)), i = Math.floor(k), f = k - i, over = v < 0 ? v : v > SPINE ? v - SPINE : 0;
    return { a, p: [lerp(line[i][0], line[i + 1][0], f) + Math.sin(a * RAD) * over, lerp(line[i][1], line[i + 1][1], f) - Math.cos(a * RAD) * over] as Pt };
  };
  const shoulder = line[steps], chestAng = p.hips + p.chest;
  // 3. limbs: angles -> positions, pins and the floor -> angles again
  const leg = (s: "F" | "B") => {
    const hp = `hp${s}` as Chan, kn = `kn${s}` as Chan, ft = `ft${s}` as Chan, b = best(`foot${s}` as Limb);
    let th = p[hp] - p.hips, kb = p[kn];
    let shoe = p[ft] - (th - kb);
    if (b && b.w > 0) {
      const a = pinAng(b.c, t), r = ik(hip, pivot(b.c.at, a), THIGH, SHIN, -1);
      th = lerp(th, near(r.up, th), b.w); kb = lerp(kb, r.bend, b.w);
      shoe = lerp(near(p[ft] - (th - kb), 0), a, b.w);
    }
    let knee = down(hip, th, THIGH), foot = down(knee, th - kb, SHIN);
    const floor = -shoeDrop(shoe);
    if (foot[1] > floor + 0.01 && !(b && b.w === 1)) { const r = ik(hip, [foot[0], floor], THIGH, SHIN, -1); th = r.up; kb = r.bend; knee = down(hip, th, THIGH); foot = down(knee, th - kb, SHIN); }
    p[hp] = th + p.hips; p[kn] = kb; p[ft] = shoe + (th - kb);
    return { knee, foot, shoe };
  };
  const arm = (s: "F" | "B") => {
    const sh = `sh${s}` as Chan, el = `el${s}` as Chan, b = best(`hand${s}` as Limb);
    let up = p[sh] - chestAng, eb = p[el];
    if (b && b.w > 0) { const r = ik(shoulder, b.c.at, UPPER, FORE, 1); up = lerp(up, near(r.up, up), b.w); eb = lerp(eb, r.bend, b.w); }
    let elbow = down(shoulder, up, UPPER), hand = down(elbow, up + eb, FORE);
    if (hand[1] > -14 && !(b && b.w === 1)) { const r = ik(shoulder, [hand[0], -14], UPPER, FORE, 1); up = r.up; eb = r.bend; elbow = down(shoulder, up, UPPER); hand = down(elbow, up + eb, FORE); }
    p[sh] = up + chestAng; p[el] = eb;
    return { elbow, hand };
  };
  const F = leg("F"), B = leg("B"), aF = arm("F"), aB = arm("B");
  return { pose: p, hip, shoulder, chestAng, footF: F.foot, footB: B.foot, kneeF: F.knee, kneeB: B.knee, shoeF: F.shoe, shoeB: B.shoe,
    handF: aF.hand, handB: aB.hand, elbowF: aF.elbow, elbowB: aB.elbow, spine, pulled };
};
/** a point of the original drawing (shoulder/head space, e.g. head centre [4,-440]) carried by the chest + neck */
export const headPt = (s: Solved, q: Pt = [4, -440]): Pt => {
  const rot = (v: Pt, a: number): Pt => [v[0] * Math.cos(a * RAD) - v[1] * Math.sin(a * RAD), v[0] * Math.sin(a * RAD) + v[1] * Math.cos(a * RAD)];
  const n = rot([q[0] - 4, q[1] + 400], s.pose.neck), c = rot([4 + n[0], -400 + n[1] + 368], s.chestAng);
  return [s.shoulder[0] + c[0], s.shoulder[1] + c[1]];
};
