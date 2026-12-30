// Day 13 remake: the hit, "I said advance" and the sunrise. Motion in day13-fall.ts; places: the field strip, the trench edge of montage bar 1, the hilltop of bar 10.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { Dirt } from "./day08-cast";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { Pistol12 } from "./day12-cast";
import { Face13, KID13, SOL13 } from "./day13-cast";
import { SAID13_AT, vox } from "./day13-motion";
import { CastSh, Lit, Man, Puff } from "./day13-duel-scene";
import { Boom } from "./day13-nade-scene";
import { ComRig, SurgeScene } from "./day13-surge-scene";
import { FieldScene, FLD } from "./day13-field-scene";
import { FarLine, Fire, Line, runCam } from "./day13-vow-scene";
import { PlantScene } from "./day13-plant-scene";
import { XC } from "./day13-surge";
import { CX, gz } from "./day13-plant";
import { HALF, lerp, sm } from "./day13-vow";
import { back, BANG, BOY, cower, doubt, FLY, glad, GRIP, HAND, HIT_S, HX, lad, LAND, POV, rise, snarl, SUN_S, thrown, UP, victor } from "./day13-fall";
type Pt = [number, number]; const INK = "#121416", c01 = (v: number) => Math.max(0, Math.min(1, v));
const wrap = (c: React.ReactNode) => <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision">{c}</svg></AbsoluteFill>;
const jolt = (T: number, L: [number, number, number][]): Pt => L.reduce((v, [a, m, d]) => { const w = T - a, q = w >= 0 ? Math.max(0, 1 - w / d) ** 2 * m : 0; return [v[0] + q * Math.sin(w * 95 + 1.4), v[1] + q * Math.cos(w * 78)] as Pt; }, [0, 0] as Pt);
/** a clod or splash thrown from a point, in slow motion */
const Clods: React.FC<{ x: number; y: number; u: number; n: number; seed: number; v: number; z?: number }> = ({ x, y, u, n, seed, v, z = 1 }) => u < 0 ? null : <g>{Array.from({ length: n }, (_, i) => { const q = rng(seed + i), vx = (q() * 2 - 1) * v * 0.7, vy = -v * (0.35 + 0.75 * q()), X = x + vx * u, Y = y + vy * u + 1100 * u * u, s = (4 + 12 * q() * q()) * z; return Y < y + 30 && <path key={i} transform={`translate(${X} ${Y}) rotate(${u * 700 * (q() - 0.5)})`} d={`M${-s},${s * 0.2} L${-s * 0.5},${-s * 0.75} L${s * 0.55},${-s * 0.65} L${s},${s * 0.1} L${s * 0.4},${s * 0.75} L${-s * 0.5},${s * 0.65} Z`} fill={["#5a4636", "#7c654f", "#463729"][i % 3]} {...ink(2.4)} />; })}</g>;
/** the hand that closes: fingers and the mud that comes up between them */
const Claw: React.FC<{ at: Pt; g: number }> = ({ at, g }) => <g transform={`translate(${at[0]} ${at[1]})`}>
  {[[-9, 6, 20, 13], [-1, 9, 26, 14], [8, 8, 26, 11], [14, 2, 22, 5]].map(([x, y, l, d], i) => { const tx = x + l * lerp(1, 0.42, g), ty = y + lerp(d * 0.35, d + 3, g), mx = (x + tx) / 2 + 4 * g, my = (y + ty) / 2 - lerp(2, 13, g), P = `M${x},${y - 4} Q${mx},${my} ${tx},${ty}`; return <g key={i} strokeLinecap="round" fill="none"><path d={P} stroke={INK} strokeWidth={11} /><path d={P} stroke="#d5d6dc" strokeWidth={6.4} /></g>; })}
  {g > 0.05 && [[-22, 14, 9], [24, 14, 10], [2, 20, 11], [38, 10, 7], [-36, 16, 6]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y - 7 * g} rx={r * g * 1.2} ry={r * g} fill={i % 2 ? "#5a4636" : "#463729"} {...ink(2)} />)}</g>;
const Peek: React.FC<{ s: number; T: number }> = ({ s, T }) => <g>{[[-216, 246, 1, 0], [-318, 232, 2, 0.12]].map(([x, y, l, d]) => { const k = sm((T - 3.72 - d) / 0.4); return <Lit key={x} id={`pk${l}`} s={s}><g transform={`translate(${x} ${y + 34 * (1 - k)})`}><Man f={doubt(9)} look={SOL13[l]} face={k > 0.5 ? "stern" : "fear"} gunEl={<g />} /></g></Lit>; })}</g>;
export const HitShot: React.FC<{ men?: boolean }> = ({ men = true }) => { const f = useCurrentFrame() / 2, T = f / 30;
  if (T < POV) { const c0 = runCam(HALF + Math.min(T, BANG)), k = sm((T - FLY) / 0.6), z = 1 + 0.05 * Math.exp(-Math.max(0, T - BANG) * 9) * (T >= BANG ? 1 : 0), s = lerp(c0.s, 0.96, k) * z, cx = lerp(c0.cx, HX - 190, k) + 24 * sm((T - 0.8) / 0.8), slow = T < BANG ? T : BANG + (T - BANG) * 0.42, u = slow - BANG, r = thrown(T), sk = jolt(T, [[BANG, 46, 0.7], [LAND, 18, 0.35]]), wh = T >= BANG ? Math.max(0, 1 - Math.max(0, T - BANG - 0.07) / 0.38) : 0, lie = sm((T - LAND + 0.1) / 0.1), hang = T >= BANG && T < LAND;
    const pu = T - BANG, px = HX + 120 - 60 * pu, py = lerp(-380, -8, c01(pu / 1.15)) - 280 * Math.sin(Math.PI * c01(pu / 1.15));
    return wrap(<g><FieldScene s={s} cx={cx} f={f * 0.6 + 380} sk={sk} far={men ? <FarLine t={HALF + slow} /> : undefined}
      back={<g><Boom x={1560} y={-40} u={HALF + slow - 1.2} s={0.6} seed={7} id="cgb1" /><Boom x={HX + 210} y={-18} u={u * 0.9} s={1.22} seed={33} id="htb" /></g>}
      cast={<g>{men && T < 0.32 && <Line t={HALF + Math.min(T, BANG)} s={s} him={false} />}{men && T >= 0.32 && [[HX - 750, 1, 0], [HX - 890, 2, 0.1]].map(([x, l, d]) => { const F = cower(T, d); return <g key={x}><CastSh x={x} w={74} /><Lit id={`hd${l}`} s={s}><g transform={`translate(${x} -14)`}><Man f={F} look={SOL13[l]} face="fear" /></g></Lit></g>; })}
        <Clods x={HX + 200} y={0} u={u} n={46} seed={2100} v={1150} z={1.5} />
        {men && <g transform="translate(0 12)"><ellipse cx={r.hip[0] + 60 * lie} cy={6} rx={lerp(hang ? 70 : 88, 190, lie)} ry={11} fill="#0b0908" opacity={hang ? 0.3 : 0.6} /><Lit id="htC" s={s}><ComRig rig={r} tumble={T >= BANG} face={T < BANG ? "shout" : "pain"} blood={T >= BANG ? 1 : 0} dirt={T >= BANG ? 1 : 0.4} sway={T < BANG ? -30 : 0} itemF={T < BANG ? <g transform="rotate(-6)"><Pistol12 x={-2} y={4} /></g> : undefined} /></Lit></g>}
        {men && T >= BANG && <Pistol12 x={px} y={py} r={-8 - 760 * c01(pu / 1.15)} />}
        <Clods x={HX - 330} y={6} u={(T - LAND) * 0.7} n={26} seed={2300} v={560} /><Puff x={HX - 380} y={-4} u={(T - LAND) * 0.8} s={1.7} seed={61} c="#a48a72" /><Puff x={HX - 240} y={-4} u={(T - LAND) * 0.8} s={1.4} seed={62} c="#a48a72" /></g>} />
      {wh > 0 && <rect width={W} height={H} fill="#fff6e6" opacity={Math.min(0.96, wh * 1.15)} />}</g>); }
  const dead = (V: Pt) => V; void dead;
  if (T < HAND) { const u = T - POV, lid = u < 0.22 ? 1 - sm(u / 0.22) : T > 2.2 && T < 2.4 ? 0.9 * Math.sin(Math.PI * (T - 2.2) / 0.2) : T > 2.5 ? sm((T - 2.5) / 0.1) : 0, s = 1.18, D = doubt(T);
    const cast = men ? <g>{[[330, 0, 0.1], [520, 2, 0.55]].map(([x0, l, ph]) => { const F = back(u + 0.1, ph); return <g key={x0} transform={`translate(${x0} 6) scale(-1 1)`}><Lit id={`pv${l}`} s={s}><Man f={F} look={SOL13[l]} face="fear" /></Lit></g>; })}<g transform="translate(246 10)"><CastSh x={0} w={80} /><Lit id="pvD" s={s}><Man f={D} look={SOL13[1]} face="fear" /></Lit></g></g> : <g />;
    return wrap(<g><defs><filter id="pov13r" filterUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400} colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={lerp(16, 5, sm(u / 0.7))} /><feColorMatrix type="saturate" values="0.45" /></filter></defs>
      <g filter="url(#pov13r)"><g transform={`rotate(${-12 + 2.5 * Math.sin(u * 2.4)} 540 960) translate(540 960) scale(1.42) translate(-540 -960)`}><SurgeScene T={-3 + u * 0.5} f={f * 0.5 + 400} view={{ s, cx: 268, fl: 1240 }} cast={cast} /></g></g>
      <rect width={W} height={H} fill="#0a0806" opacity={0.22} /><Vignette id="pvv" v={0.75} />
      {lid > 0 && <g fill="#050505"><path d={`M0,0 H${W} V${900 * lid} Q540,${900 * lid + 130 * lid} 0,${900 * lid} Z`} /><path d={`M0,${H} H${W} V${H - 900 * lid} Q540,${H - 900 * lid - 130 * lid} 0,${H - 900 * lid} Z`} /></g>}</g>); }
  const r = rise(T), close = T < UP, g = sm((T - GRIP) / 0.12), tw = T > 2.74 && T < 2.9 ? 0.25 * Math.sin((T - 2.74) * 39) : 0, v = vox("said", T - SAID13_AT), up = sm((T - UP) / (HIT_S - UP)), s = close ? 2.35 + 0.14 * (T - HAND) : lerp(1.22, 1.42, up), cx = close ? XC + 240 : lerp(XC + 92, XC + 14, sm((T - UP) / 0.9)), fl = close ? 1130 : lerp(1262, 1330, up), lie = 1 - sm((T - 3.62) / 0.4), sk = jolt(T, [[GRIP, 7, 0.25]]);
  const face: Face13 = v >= 6 ? "fury" : v >= 3 ? "talk" : T < GRIP + 0.03 ? "pain" : T < 3.62 ? "pain" : T < 4.4 ? (T > 4.12 && T < 4.3 ? "pain" : "stern") : "stern";
  return wrap(<g><g transform={`translate(${sk[0]} ${sk[1]})`}><SurgeScene T={-3} f={f * 0.6 + 420} view={{ s, cx, fl }} back={men && !close ? <Peek s={s} T={T} /> : undefined} cast={men ? <g transform={`translate(${XC} 10)`}><ellipse cx={r.hip[0] + 70 * lie} cy={4} rx={lerp(100, 200, lie)} ry={11} fill="#0b0908" opacity={0.6} /><path d={`M-90,-2 L${110 + 160 * lie},-2 L${-20 + 100 * lie},120 L-300,120 Z`} fill="url(#ducast)" filter="url(#dusoft)" />
    <Lit id="hrC" s={s}><ComRig rig={r} tumble={T < 4.02} face={close && T > GRIP + 0.06 ? "stern" : face} blood={1} dirt={1} press={T > 4.1} sway={-6 * Math.sin(T * 5)} />{T < 3.98 && <Claw at={r.handF} g={Math.max(g, Math.abs(tw))} />}</Lit></g> : <g />} /></g>
    <Vignette id="hrv" v={close ? 0.55 : 0.4} /></g>); };
/* ---------- "I SAID ADVANCE..." ---------- */
export const SaidShot: React.FC<{ men?: boolean }> = ({ men = true }) => { const f = useCurrentFrame() / 2, T = f / 30, r = snarl(T), v = vox("said", T + HIT_S - SAID13_AT), s = lerp(3.75, 4.35, sm(T / 0.93)), cx = XC + lerp(20, -38, sm((T - 0.04) / 0.42)), fl = 850 + 432 * s, face: Face13 = v >= 6 ? "fury" : v >= 3 ? "talk" : T > 0.3 ? "fury" : "stern", j: Pt = [3 * Math.sin(T * 70), 2.4 * Math.cos(T * 57)];
  return wrap(<g transform={`translate(${j[0]} ${j[1]})`}><defs><filter id="sdblur" filterUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400} colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={7} /></filter></defs>
    <g filter="url(#sdblur)"><SurgeScene T={-3} f={f * 0.6 + 470} view={{ s, cx, fl }} cast={<g />} /></g>
    {men && <g transform="translate(540 960) scale(1.03) translate(-540 -960)"><g transform={`translate(${540 - cx * s} ${fl}) scale(${s})`}><g transform={`translate(${XC} 10)`}><Lit id="sdC" s={s}><ComRig rig={r} face={face} blood={1} dirt={1} press /></Lit></g></g></g>}
    <Vignette id="sdv" v={0.5} /></g>); };
/* ---------- sunrise ---------- */
export const SunShot: React.FC<{ men?: boolean }> = ({ men = true }) => { const f = useCurrentFrame() / 2, T = f / 30, k = sm(T / SUN_S), s = lerp(0.98, 0.85, k), cx = lerp(30, 72, k), r = victor(T), B = lad(T), smile = T > 2.6;
  const crew = men ? <g>{[[-318, 0, 0.0, false], [-478, 2, 0.32, false], [512, 1, 0.18, true], [672, 0, 0.5, true]].map(([x, l, ph, fl]) => { const X = x as number, y = X < 0 ? gz(X) : 0, F = glad(T, ph as number); return <g key={X}><ellipse cx={X} cy={y + 5} rx={78} ry={10} fill="#0b0908" opacity={0.55} /><Lit id={`sg${X}`} s={s}><g transform={`translate(${X} ${y}) scale(${fl ? -1 : 1} 1)`}><Man f={F} look={SOL13[l as number]} face={T < 2.3 + 0.35 * (ph as number) ? "charge" : "proud"} /></g></Lit></g>; })}
    <ellipse cx={BOY} cy={5} rx={78} ry={10} fill="#0b0908" opacity={0.55} /><Lit id="sgK" s={s}><g transform={`translate(${BOY} 0) scale(-1 1)`}><g transform={`translate(${B.gun.x} ${B.gun.y}) rotate(${B.gun.r})`}><Rifle11 /></g><Man f={{ ...B }} look={KID13} face={smile ? "proud" : "calm"} /></g></Lit></g> : undefined;
  const boss = <g><g transform={`translate(${CX} 0) scale(-1 1)`}><ComRig rig={r} face={T < 0.8 ? "roar" : T < 2.7 ? "stern" : "proud"} sway={10 + 9 * Math.sin(T * 3)} /></g></g>;
  const fade = sm((T - SUN_S + 1.1) / 1.05);
  return wrap(<g><PlantScene T={2.6 + T} f={f + 113} men={men} view={{ s, cx }} crew={crew ?? <g />} boss={<Lit id="sgC" s={s}>{boss}</Lit>} gold={k} pump={(i) => glad(T, 0.2 + 0.4 * i)} />{fade > 0 && <rect width={W} height={H} fill="#000" opacity={fade} />}</g>); };
void FLD; void Dirt; void HELMET; void Fire;
