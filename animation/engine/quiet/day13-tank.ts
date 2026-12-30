// Day 13 remake, montage bar 4: the tank (1.875 s = 4 beats). Pure motion on Rig 2.
//  0 it grinds forward, the machine gun's rounds spark off its front, our men creep along behind it   0.85 it brakes, the barrel swings onto the nest
//  1.16 the crew sees it and stops firing   3 (1.39) it FIRES, rocks back on its springs   1.44 the nest blows   1.6 the men look up
import { Key, Pt } from "./rig2";
import { BEAT, fighter, rifleClip, Step } from "./day13-duel";
import { BOOM, MUZ, NEST, STOPS } from "./day13-nade";
export const TANK_S = 1.875, Z = 0.46, FIRE = 3 * BEAT - 0.015, IMPACT = FIRE + 0.045, REAR = -790;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
/** crew time: the nade scene's crew, shifted so their blast is our IMPACT */
export const crewT = (T: number) => T - (IMPACT - BOOM); export const QUIET = STOPS + IMPACT - BOOM;
/** metres rolled, in world units: steady, then braking to a stop */
const V = 125, T0 = 0.8, T1 = 1.15;
export const roll = (T: number) => { if (T <= T0) return V * T; const d = T1 - T0, u = c01((T - T0) / d); return V * T0 + V * d * (u - u * u / 2); };
export const tankX = (T: number) => -112 + roll(T);
/** hull: pitch (deg, nose up +) and heave, on its springs; the barrel's elevation and recoil */
export const hull = (T: number) => { const u = T - FIRE, b = T - T1 + 0.1, go = 1 - sm((T - T0) / 0.35);
  const rock = u > 0 ? 3.1 * Math.exp(-u * 5.5) * Math.sin(Math.min(u, 9) * 17 + 0.15) : 0, dip = b > 0 ? -1.3 * Math.exp(-b * 7) * Math.sin(b * 14) : 0;
  return { pitch: rock + dip + go * (0.5 * Math.sin(T * 9.5) + 0.25 * Math.sin(T * 17 + 1)), y: go * (3.5 * Math.sin(T * 12.4 + 0.6) + 2 * Math.sin(T * 21)), x: u > 0 ? -26 * Math.exp(-u * 5) * Math.sin(Math.min(1.57, u * 40)) : 0, aim: 5 - 11 * sm((T - 0.82) / 0.36), kick: u > 0 ? Math.min(1, u / 0.02) * (1 - sm((u - 0.03) / 0.3)) : 0 }; };
export const AXIS: Pt = [400, -592], TIP = 560;
/** a point given in the tank's own units -> world */
export const onTank = (T: number, p: Pt): Pt => { const h = hull(T), a = -h.pitch * Math.PI / 180, x = p[0], y = p[1] + 120; return [tankX(T) + Z * (h.x + x * Math.cos(a) - y * Math.sin(a)), Z * (h.y - 120 + x * Math.sin(a) + y * Math.cos(a))]; };
export const gunTip = (T: number): Pt => { const a = hull(T).aim * Math.PI / 180; return onTank(T, [AXIS[0] + TIP * Math.cos(a), AXIS[1] + TIP * Math.sin(a)]); };
/* ---------- the nest up the slope ---------- */
export const NP = { x: 694, y: -300, k: 0.44 };
export const nest = (p: Pt): Pt => [NP.x + (p[0] - NEST.x) * NP.k, NP.y + (p[1] - NEST.y) * NP.k];
export const NMUZ = nest(MUZ);
/** rounds: [time, place on the tank (own units) or a miss in world units, hit?] */
const ON: Pt[] = [[742, -372], [664, -474], [560, -640], [716, -420], [470, -700], [770, -330], [610, -560]];
export const ROUNDS4: { t: number; to: Pt; hit: boolean }[] = Array.from({ length: 15 }, (_, i) => ({ t: 0.015 + i * 0.0785, i })).filter(({ t }) => t < QUIET).map(({ t, i }) => i % 6 === 4 ? { t, to: [-700, -392 - 14 * i] as Pt, hit: false } : { t, to: onTank(t + 0.045, ON[i % 7]), hit: true });
/* ---------- the men: a crouched creep, driven by the ground the tank covers, so no foot slides ---------- */
const ST = 236;                                                    // ground per cycle (two steps), own units
const steps = (o: number): Step[] => Array.from({ length: 7 }, (_, i) => { const n = i - 2 + o; return { t0: n, t1: n + 0.62, x: ST * n + 74, a0: -8, a1: 26 }; });
const SF = steps(0), SB = steps(0.5);
export type Mate = { gap: number; ph: number; low: number; late: number };
export const MATES: Mate[] = [{ gap: 128, ph: 0.12, low: 0, late: 0 }, { gap: 304, ph: 0.58, low: 6, late: 0.05 }, { gap: 474, ph: 0.3, low: -4, late: 0.09 }];
export const mate = (m: Mate, T: number) => { const c = m.ph + roll(T) / Z / ST, u = T - FIRE - 0.03 - m.late, duck = u > 0 ? sm(u / 0.08) * (1 - sm((u - 0.16) / 0.2)) : 0, up = sm((u - 0.2) / 0.2), br = Math.sin(T * 5 + m.ph * 6);
  const K: Key[] = Array.from({ length: 29 }, (_, i) => { const q = -1 + i / 8, w = Math.cos(4 * Math.PI * (q - 0.06)); return { t: q, x: ST * q, y: -158 + m.low + 5 * w + 30 * duck - 14 * up + 1.2 * br, hips: 30 + 1.5 * w + 9 * duck - 9 * up, chest: 17 - 1.5 * w + 11 * duck - 6 * up + br, neck: -30 + 26 * duck - 4 * up }; });
  const G = rifleClip([{ t: -1, x: 60, y: 50 - 10 * duck, r: -76 }, { t: 3, x: 60, y: 50 - 10 * duck, r: -76 }]);
  return { f: fighter(K, SF, SB, G, c, {}), dx: -ST * m.ph }; };
/** where that man's own origin stands in the world (his travel is inside the rig) */
export const mateX = (m: Mate) => tankX(0) + Z * (REAR - m.gap) - Z * ST * m.ph;
