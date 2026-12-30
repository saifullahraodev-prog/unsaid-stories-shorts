// Day 15 remake, hook + ending v2 (owner 2026-12-30: "one natural scene, the kid more kid, the dad more dad-ish, no fear shaking").
// Both are ONE unbroken shot in one room. HK: the boy trots over with the photo, Dad is mending his teddy and simply stops. EN: same place, same people.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { W, H } from "./kit";
import { ink } from "./day01-sets";
import { DuDefs } from "./day13-duel-scene";
import { DADNOW15, Teddy } from "./day15hl-cast";
import { LR_F } from "./day15hl-sets";
import { Back15, Living2 } from "./day15hl-sets2";
import { c01, Defs15, INK, lerp, sm } from "./day15r-kit";
import { act, AQ, mouth, PhotoR, pose, Say, Thumb } from "./day15r-act";
import { Pt, Solved } from "./rig2";
import { StickRig } from "./rig2-stick";

/* ================= the two of them ================= */
export type Mood = "happy" | "ask" | "calm" | "soft" | "sad" | "blank";
export const Mth: React.FC<{ m: Mood; open?: number; x?: number; y?: number; k?: number }> = ({ m, open = 0, x = 33, y = -419, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeLinecap="round" strokeLinejoin="round">
  {open > 0.12 && m === "sad" ? <path d={`M-7,4 Q-5,${-1 - 5 * open} 0,${-1 - 5 * open} Q5,${-1 - 5 * open} 7,4 Q0,${3 + 3 * open} -7,4 Z`} fill="#5a2a2c" strokeWidth={2.6} /> : open > 0.12 ? <path d={`M-8,-3 Q0,-5 8,-3 Q8,${-3 + 13 * open} 0,${-2 + 14 * open} Q-8,${-3 + 13 * open} -8,-3 Z`} fill="#5a2a2c" strokeWidth={2.6} />
    : m === "happy" ? <path d="M-10,-5 Q0,-3 11,-6 Q9,8 0,8 Q-9,7 -10,-5 Z" fill="#5a2a2c" strokeWidth={2.6} />
    : <path d={m === "soft" ? "M-8,-3 Q0,4 9,-4" : m === "sad" ? "M-7,2 Q0,-4 7,2" : m === "ask" ? "M-4,0 Q0,3 4,0" : "M-6,0 L7,-1"} fill="none" strokeWidth={3.2} />}</g>;
/** big shiny eyes; look = where they point (-1..1), lid 0 open .. 1 shut */
export const Eyes: React.FC<{ big?: number; lid?: number; dx?: number; dy?: number; brow?: number; browC?: string; lift?: number }> = ({ big = 1, lid = 0, dx = 0, dy = 0, brow = 0, browC = INK, lift = 0 }) => <g>{[[24, -443, 1], [45, -441, 0.88]].map(([x, y, s], i) => <g key={i} transform={`translate(${x + dx * 3} ${y + dy * 4}) scale(${s})`}>
  {lid > 0.75 ? <path d="M-7,0 Q0,6 7,0" stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" /> : <g transform={`scale(1 ${1 - lid * 0.75})`}><ellipse rx={4.8 * big} ry={6.8 * big} fill={INK} /><circle cx={1.6 * big} cy={-2.6 * big} r={1.7 * big} fill="#fff" /></g>}
  <path d={i ? `M-6,${-15 * big - lift - brow * 6} L8,${-15 * big - lift + brow * 2}` : `M-9,${-15 * big - lift + brow * 2} L6,${-15 * big - lift - brow * 6}`} stroke={browC} strokeWidth={4} strokeLinecap="round" /></g>)}</g>;
const LEAF = "#79b765", LEAFD = "#5f9a4e", SPIKE = "#f0a44a";
export const KID_LOOK = { ...DADNOW15, hair: "#4a3628", style: "messy" as const, top: LEAF, bottom: LEAF, shoe: LEAFD };
/** the boy, about five: big head, short thick limbs, dinosaur pyjamas with a hood, spikes and a tail */
export const Kid5: React.FC<{ rig: Solved; mood: Mood; open?: number; lid?: number; dx?: number; dy?: number; brow?: number; wag?: number }> = ({ rig, mood, open, lid, dx, dy, brow = 0, wag = 0 }) => <StickRig x={0} y={0} look={KID_LOOK} rig={rig} eye="none" headS={1.64} fat={1.5} ink={4.4}
  hairD="M-4,-393 C-46,-392 -62,-432 -48,-466 C-36,-498 14,-508 38,-488 C48,-480 51,-468 47,-460 C32,-474 8,-474 -6,-456 C-18,-438 -14,-410 4,-395 Z" hairC={LEAF}
  itemBehind={<g transform={`translate(${rig.hip[0] - 14} ${rig.hip[1] - 4}) rotate(${wag})`} strokeLinejoin="round"><path d="M10,-20 C-26,-16 -62,14 -96,64 C-58,56 -20,42 12,22 Z" fill={LEAF} {...ink(5)} />{[[-26, -4], [-50, 14], [-72, 36]].map(([x, y], i) => <path key={i} d={`M${x - 12},${y + 10} L${x - 14},${y - 14} L${x + 10},${y - 6} Z`} fill={SPIKE} {...ink(3.4)} />)}</g>}
  torso={<g><path d="M-22,-390 C-40,-340 -50,-262 -40,-206 C-26,-170 34,-168 46,-204 C54,-264 42,-342 26,-390 Z" fill={LEAF} {...ink(4.4)} /><path d="M10,-384 C34,-352 50,-262 42,-208 C34,-186 14,-186 6,-204 C0,-262 0,-330 10,-384 Z" fill="#d8e8b0" opacity={0.95} /><path d="M8,-346 H28 M5,-314 H36 M4,-282 H40 M4,-250 H43 M5,-218 H42" stroke={LEAFD} strokeWidth={3} opacity={0.7} /></g>}
  head={<g strokeLinejoin="round">{[[-20, -494, -28], [-44, -472, -58], [-55, -440, -88], [-46, -410, -120]].map(([x, y, a], i) => <path key={i} d="M-10,4 L0,-16 L10,4 Z" transform={`translate(${x} ${y}) rotate(${a})`} fill={SPIKE} {...ink(3)} />)}
    <path d="M-2,-456 C2,-470 20,-476 40,-468 L46,-460 L34,-463 L31,-452 L22,-463 L14,-450 L8,-461 Z" fill="#4a3628" {...ink(2.4)} />
    {[[6, -495], [27, -497]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={7.5} fill="#fff" {...ink(2.6)} /><circle cx={x + 2.4} cy={y} r={3} fill={INK} /></g>)}
    <ellipse cx={14} cy={-425} rx={8} ry={5} fill="#f29a8e" opacity={0.75} /><ellipse cx={46} cy={-424} rx={4.5} ry={4.5} fill="#f29a8e" opacity={0.75} />
    <Eyes big={1.32} lid={lid} dx={dx} dy={dy} brow={brow} browC="#4a3628" lift={-1} /><Mth m={mood} open={open} x={32} y={-417} k={0.85} /></g>} />;
const CARD = "#8a5140", CARDD = "#6b3c30";
/** the dad today: heavier, beard going grey, reading glasses, cardigan over a shirt, slippers */
export const Dad45: React.FC<{ rig: Solved; mood: Mood; open?: number; lid?: number; dx?: number; dy?: number; brow?: number; lift?: number; tear?: number; big?: number; extra?: React.ReactNode; behind?: React.ReactNode; item?: React.ReactNode; itemB?: React.ReactNode }> = ({ rig, mood, open, lid, dx, dy, brow = 0, lift = 0, tear = 0, big, extra, item, itemB }) => <StickRig x={0} y={0} look={{ ...DADNOW15, hair: "#4b4442", top: CARD, bottom: "#59606c", shoe: "#a9805a" }} rig={rig} eye="none" fat={1.32} ink={3.6} itemF={item} itemB={itemB}
  hairD="M-31,-408 C-46,-424 -48,-456 -34,-473 C-18,-493 16,-494 34,-484 C42,-480 46,-472 46,-466 C32,-473 14,-473 2,-467 C-8,-462 -11,-452 -12,-440 L-17,-426 C-20,-418 -25,-410 -31,-408 Z"
  torso={<g strokeLinejoin="round"><path d="M10,-390 C34,-380 42,-330 46,-292 C48,-258 34,-240 20,-238 L-6,-238 L-2,-390 Z" fill={CARD} {...ink(3.6)} /><path d="M10,-390 C30,-378 39,-330 43,-292 C45,-260 34,-243 22,-241 L18,-300 Z" fill="#e6dcc8" {...ink(2.6)} /><path d="M10,-391 L20,-300 L22,-240" stroke={CARDD} strokeWidth={5} fill="none" />{[-330, -296, -262].map((y) => <circle key={y} cx={14.5} cy={y} r={3} fill="#e0c08a" {...ink(1.6)} />)}<path d="M-24,-388 Q0,-376 26,-390 L24,-378 Q2,-364 -24,-376 Z" fill={CARDD} {...ink(2.6)} /></g>}
  head={<g strokeLinejoin="round"><path d="M-15,-438 C-12,-420 -4,-411 10,-407 C16,-405 19,-409 20,-415 C22,-424 28,-427 35,-425 C42,-427 48,-424 49,-416 C46,-400 26,-391 8,-393 C-10,-396 -22,-412 -21,-430 Z" fill="#8b7c74" {...ink(2.4)} /><path d="M24,-415 Q35,-421 46,-416 Q44,-406 35,-406 Q26,-406 24,-415 Z" fill="#fff" /><path d="M4,-404 L8,-398 M18,-401 L21,-396 M-9,-415 L-5,-409" stroke="#c9beb8" strokeWidth={2.6} strokeLinecap="round" /><path d="M-27,-450 C-28,-440 -26,-432 -22,-426 C-18,-436 -16,-444 -14,-452 Z" fill="#a7a09c" /><path d="M-16,-440 q-8,6 -1,13" stroke={INK} strokeWidth={3} fill="#fff" strokeLinecap="round" /><path d="M48,-440 q9,6 0,10" stroke={INK} strokeWidth={3} fill="#fff" strokeLinecap="round" />
    <Eyes big={big} lid={lid} dx={dx} dy={dy} brow={brow} browC="#4b4442" lift={lift + 3} /><g fill="#fff" fillOpacity={0.14} stroke={INK} strokeWidth={2.6}><rect x={12} y={-452} width={22} height={18} rx={6} /><rect x={37} y={-450} width={18} height={17} rx={6} /><path d="M34,-445 h3 M12,-446 L-14,-449" fill="none" /></g>
    <Mth m={mood} open={open} x={35} y={-412} k={0.86} />{tear > 0 && tear < 1 && <path d="M0,-8 Q6,1 4,5 Q0,9 -4,5 Q-6,1 0,-8 Z" transform={`translate(${26 - 5 * tear} ${-430 + 40 * tear})`} fill="#a9d8f5" {...ink(1.8)} />}{extra}</g>} />;

/* ================= the room, one shot ================= */
type Cam = { z: number; x: number; y: number };
const camAt = (K: [number, Cam][], t: number): Cam => { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) { const [a, p] = K[i], [b, q] = K[i + 1]; if (t <= b) { const k = sm((t - a) / (b - a)); return { z: p.z * Math.pow(q.z / p.z, k), x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) }; } } return K[K.length - 1][1]; };
const key = (K: [number, number][], t: number) => { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], sm((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[K.length - 1][1]; };
const at = (K: [number, Pt][], t: number): Pt => [key(K.map(([a, p]) => [a, p[0]]), t), key(K.map(([a, p]) => [a, p[1]]), t)];
const DX = 330, KS = 0.5, KY = LR_F + 40, K0 = 770, STOP = 5, STEP = 100, T0 = 0.3, DT = 0.175, KEND = K0 - STOP * STEP * KS;
const SEAT = { x: -20, y: -138, fF: [102, 0] as Pt, fB: [72, 0] as Pt };
/** arms aimed at places in the room */
const dadRig = (q: AQ, hF: Pt, hB: Pt): Solved => { const s = pose({ ...SEAT, ...q }).shoulder; return pose({ ...SEAT, ...q, hF: [hF[0] - DX - s[0], hF[1] - LR_F - s[1]], hB: [hB[0] - DX - s[0], hB[1] - LR_F - s[1]] }); };
const kidRig = (q: AQ, hF: Pt, hB: Pt): Solved => { const s = pose(q).shoulder, l = (p: Pt): Pt => [(K0 - p[0]) / KS - s[0], (p[1] - KY) / KS - s[1]]; return pose({ ...q, hF: l(hF), hB: l(hB) }); };
const KNEE: Pt = [DX + 112, LR_F - 134];
const LAP: Pt = [DX + 74, LR_F - 172], PD: Pt = [DX + 112, LR_F - 262], PS = 0.29;
const Bear: React.FC<{ p: Pt; r?: number }> = ({ p, r = 0 }) => <g transform={`translate(${p}) rotate(${r})`}><Teddy s={1.35} /><g stroke="#c0392b" strokeWidth={2.6} strokeLinecap="round"><path d="M-22,14 l8,4 M-20,20 l8,3 M-17,26 l7,2" /></g></g>;
const Box: React.FC = () => <g transform={`translate(905 ${LR_F + 66})`} strokeLinejoin="round"><ellipse cy={4} rx={130} ry={12} opacity={0.35} /><path d="M-92,-112 L-76,-178 L84,-182 L96,-112 Z" fill="#b48c5c" {...ink(4)} /><rect x={-40} y={-140} width={46} height={40} fill="#e8dcc0" {...ink(3)} transform="rotate(-14 -20 -120)" /><rect x={14} y={-130} width={54} height={30} rx={4} fill="#6a5a8a" {...ink(3)} /><path d="M-105,-92 H105 L99,0 H-99 Z" fill="#a8845a" {...ink(5)} /><path d="M-105,-92 l-46,26 l8,-26 Z M105,-92 l48,26 l-10,-24 Z" fill="#c09a6a" {...ink(4)} /></g>;
const Room: React.FC<{ f: number; id: string; c: Cam; dad: React.ReactNode; mid?: React.ReactNode; kid: React.ReactNode; kx: number; children?: React.ReactNode }> = ({ f, id, c, dad, mid, kid, kx, children }) => <AbsoluteFill style={{ background: "#0c0806" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%"><DuDefs /><Defs15 />
  <g transform={`translate(${W / 2} ${H / 2}) scale(${c.z}) translate(${-c.x} ${-c.y})`}><Living2 f={f} id={id} noBox><g filter="url(#d15lamp)"><Box /></g><ellipse cx={DX + 74} cy={LR_F + 4} rx={62} ry={9} opacity={0.4} /><ellipse cx={kx} cy={KY + 4} rx={44} ry={8} opacity={0.4} />
    <Back15 id={`${id}d`} s={c.z} dir={[-1, -0.5]} rim="#ffd59a" lamp><g transform={`translate(${DX} ${LR_F})`}>{dad}</g></Back15>
    <Back15 id={`${id}k`} s={c.z} dir={[-1, -0.5]} rim="#ffd59a" lamp><g transform={`translate(${K0} ${KY}) scale(${-KS} ${KS})`}>{kid}</g></Back15>{mid}</Living2></g>{children}</svg></AbsoluteFill>;

/* ================= the hook ================= */
export const HOOK_S = 4.7;
export const HK: React.FC = () => { const f = useCurrentFrame() / 2, t = f / 30;
  // the boy: five quick little steps, then up on his toes with the photo
  const u = c01((t - T0) / (STOP * DT)) * STOP, i = Math.min(STOP - 1, Math.floor(u)), K = (n: number): AQ => ({ x: n * STEP, y: n === 0 || n === STOP ? -210 : -204, hips: n === STOP ? 2 : 9, chest: n === 0 ? 6 : 3, neck: n === 0 ? 8 : -8, [n % 2 ? "fF" : "fB"]: [n * STEP + (n === STOP ? 22 : 48), 0], [n % 2 ? "fB" : "fF"]: [n * STEP - (n === STOP ? 24 : 48), 0] } as AQ);
  const tEnd = T0 + STOP * DT, keys: [number, AQ][] = [...Array.from({ length: STOP + 1 }, (_, n) => [T0 + n * DT, K(n)] as [number, AQ]), [tEnd + 0.16, { ...K(STOP), y: -214, hips: 5, chest: -2, neck: -16 }], [2.65, { ...K(STOP), y: -213, hips: 6, chest: -1, neck: -16 }], [3.05, { ...K(STOP), y: -209, hips: 9, chest: 5, neck: -22 }], [3.6, { ...K(STOP), y: -209, hips: 11, chest: 5, neck: -20 }]];
  const kq = act(keys, t), run = u > 0 && u < STOP, bob = run ? 16 * Math.sin(Math.PI * (u - i)) : 0; kq.y -= bob; kq.hips += 3 * Math.sin(t * 2.6) * sm((t - 2.9) / 0.4);
  const kx = K0 - kq.x * KS, give = sm((t - 2.72) / 0.42);
  // the photo: at his chest while he runs, up in front of Dad, then in Dad's hand
  const low: Pt = [kx - 84, KY - 146 - bob * KS], up: Pt = [KEND - 86, KY - 262], r1 = sm((t - (tEnd - 0.08)) / 0.24), p0: Pt = [lerp(low[0], up[0], r1), lerp(low[1], up[1], r1)], P: Pt = [lerp(p0[0], PD[0], give), lerp(p0[1], PD[1], give)], pr = lerp(run ? 7 * Math.sin(u * Math.PI) : 4, -5, give);
  const off = sm((t - 2.86) / 0.3), knee: Pt = KNEE, kr = kidRig(kq, [lerp(P[0] + 20, knee[0] + 14, off), lerp(P[1] + 32, knee[1] + 2, off)], [lerp(P[0] + 4, knee[0], off), lerp(P[1] + 36, knee[1] - 2, off)]);
  // Dad: stitching; a glance and a smile for the boy; then he sees who is on the photo, and the needle stays in the air
  const sew = c01((1.5 - t) / 0.05) > 0 ? t : 1.5, ph = sew * 6.4, na: Pt = [LAP[0] + 26 + 16 * Math.sin(ph), LAP[1] - 34 - 30 * Math.max(0, Math.cos(ph))], stop: Pt = [LAP[0] + 26 + 16 * Math.sin(9.6), LAP[1] - 34 - 30 * Math.max(0, Math.cos(9.6))];
  const hF: Pt = t < 1.5 ? na : at([[1.5, stop], [2.05, stop], [2.35, [LAP[0] + 40, LAP[1] - 16]], [2.68, [up[0] - 22, up[1] + 30]], [3.14, [PD[0] - 22, PD[1] + 30]], [9, [PD[0] - 22, PD[1] + 30]]], t);
  const dq: AQ = { hips: key([[0, 2], [1.5, 2], [2.4, 4], [3.2, 0]], t), chest: key([[0, 14], [0.75, 14], [1.05, 9], [2.4, 11], [3.2, 10]], t) + 0.6 * Math.sin(t * 2.2), neck: key([[0, 24], [0.75, 24], [1.02, 6], [1.4, 6], [1.6, 9], [2.6, 10], [3.2, 18], [4.7, 20]], t) }, dr = dadRig(dq, hF, [LAP[0] - 6, LAP[1] + 22]);
  const mood: Mood = t < 0.85 ? "calm" : t < 1.62 ? "happy" : t < 2.75 ? "blank" : t < 4.1 ? "soft" : "blank", blink = (a: number) => Math.max(0, 1 - Math.abs(t - a) / 0.07), needle = t < 2.3;
  const c = camAt([[0, { z: 1.72, x: 552, y: LR_F - 250 }], [0.3, { z: 1.74, x: 550, y: LR_F - 250 }], [1.7, { z: 2.35, x: 450, y: LR_F - 226 }], [3.5, { z: 2.6, x: 446, y: LR_F - 232 }], [HOOK_S, { z: 6.2, x: PD[0] + 2, y: PD[1] - 10 }]], t);
  return <Room f={f} id="hk" c={c} kx={kx} dad={<Dad45 rig={dr} mood={mood} open={t > 2.98 && t < 3.75 ? 0.75 * mouth(t, 2.98, 3.75) : 0} lid={Math.max(t < 0.8 ? 0.35 : 0, blink(2.02), blink(2.62), blink(3.95))} dy={t < 0.8 ? 1 : t < 1.5 ? 0.1 : key([[1.5, 0.1], [2.7, 0.3], [3.2, 0.9]], t)} dx={0.6} brow={key([[1.5, 0], [1.72, 0.5], [2.7, 0.9], [3.1, 0.7]], t)} lift={key([[0.8, 0], [1.0, 3], [1.5, 3], [1.66, 5], [2.7, 1]], t)} />}
    mid={<g filter="url(#d15lamp)"><Bear p={LAP} r={-8} />{needle && <g strokeLinecap="round"><path d={`M${LAP[0] - 16},${LAP[1] + 24} Q${(LAP[0] + hF[0]) / 2},${Math.max(hF[1], LAP[1]) + (t < 1.5 ? 10 : 2)} ${hF[0] + 8},${hF[1] - 8}`} stroke="#c0392b" strokeWidth={2.4} fill="none" /><path d={`M${hF[0] - 2},${hF[1] + 2} L${hF[0] + 14},${hF[1] - 16}`} stroke="#e8edf2" strokeWidth={3.4} /></g>}<PhotoR x={P[0]} y={P[1]} r={pr} s={PS} id="hkp" />{give > 0.02 && <g><circle cx={P[0] - 22} cy={P[1] + 33} r={12} fill="#fff" {...ink(3.6)} /></g>}{give < 0.9 && off < 0.05 && <circle cx={P[0] + 20} cy={P[1] + 34} r={7.5} fill="#fff" {...ink(2.6)} />}</g>}
    kid={<Kid5 rig={kr} mood={t < 0.42 ? "happy" : t > 3.7 ? "calm" : "ask"} open={0.9 * (mouth(t, 0.42, 0.68) || mouth(t, 0.82, 1.55))} lid={Math.max(blink(2.3), blink(3.6))} dy={t < 0.4 ? 0.8 : t < 1 ? 0 : -0.7} dx={0.5} brow={t > 3.3 ? 0.5 : 0.1} wag={run ? 16 * Math.sin(u * Math.PI) : 5 * Math.sin(t * 5) * (t < 2 ? 1 : 0.3)} />}>
    <rect width={W} height={H} fill="#fff3da" opacity={sm((t - 4.42) / 0.28)} /><Say t={t} a={0.4} b={0.76}>Dad!</Say><Say t={t} a={0.8} b={1.85}>Who's this guy?</Say><Say t={t} a={2.95} b={4.2}>...My best friend.</Say></Room>; };

/* ================= the ending ================= */
export const END_S = 6.8;
export const EN: React.FC = () => { const f = useCurrentFrame() / 2, t = f / 30, LIE = 3.35;
  const th = sm((t - 5.0) / 0.4), hug = sm((t - 4.35) / 0.5), sob = Math.exp(-(((t - 2.95) / 0.16) ** 2)) * 5, tp: Pt = [lerp(LAP[0] - 6, PD[0] + 44, th), lerp(LAP[1] + 22, PD[1] - 66, th)];
  const rub = 7 * Math.sin(t * 4.2) * (1 - sm((t - 1.0) / 0.3)), dq: AQ = { hips: 0, chest: 10 + 0.6 * Math.sin(t * 2.2) - sob, neck: key([[0, 20], [2.2, 20], [2.7, 12], [3.2, 14], [4.3, 16], [4.9, 24], [6.8, 22]], t) }, dr = dadRig(dq, [PD[0] - 22, PD[1] + 30], tp), hd = headOf(dr);
  const KE: AQ = { x: STOP * STEP, y: -209, hips: lerp(11, 24, hug), chest: lerp(5, 12, hug), neck: lerp(-20, -6, hug), fF: [STOP * STEP + 22, 0], fB: [STOP * STEP - 24, 0] }, kr = kidRig(KE, [KNEE[0] + 14 - 14 * hug, KNEE[1] + 2 - 4 * hug], [KNEE[0] - 10 * hug, KNEE[1] - 2]);
  const face: Cam = { z: 3.25, x: hd[0] + 44, y: hd[1] + 62 }, two: Cam = { z: 2.5, x: 440, y: LR_F - 232 }, ph: Cam = { z: 6.2, x: PD[0] + 2, y: PD[1] - 10 }, F0: Cam = { ...face, x: DX + 88, y: LR_F - 302 };
  const c = camAt([[0, ph], [0.25, ph], [0.95, F0], [3.2, { z: 4.2, x: DX + 74, y: F0.y - 10 }], [4.15, { z: 4.4, x: DX + 72, y: F0.y - 12 }], [4.9, two], [5.75, { ...two, z: 2.58 }], [END_S, ph]], t), blink = (a: number) => Math.max(0, 1 - Math.abs(t - a) / 0.07), shut = sm((t - 2.5) / 0.15) * (1 - sm((t - 3.1) / 0.12));
  return <Room f={f} id="en" c={c} kx={KEND} dad={<Dad45 rig={dr} mood={t > 5.0 ? "soft" : t > 0.9 ? "sad" : "blank"} open={0.7 * (mouth(t, 0.95, 2.1) || mouth(t, LIE, LIE + 0.55))} lid={Math.max(shut, blink(1.5), blink(4.2))} dy={key([[0, 0.9], [2.4, 0.9], [3.1, 0.2], [4.3, 0.4], [4.9, 1]], t)} dx={0.6} brow={key([[0, 0.7], [2.3, 0.9], [2.8, 1.3], [4.8, 0.9]], t)} lift={0} tear={c01((t - 2.98) / 1.3)} itemB={th > 0.35 ? <Thumb c="#ffffff" /> : undefined} />}
    mid={<g filter="url(#d15lamp)"><Bear p={[LAP[0] - 6, LAP[1] + 4]} r={-12} /><PhotoR x={PD[0]} y={PD[1]} r={-5} s={PS} id="enp" /><circle cx={PD[0] - 22 + rub * 0.4} cy={PD[1] + 33 + rub * 0.2} r={12} fill="#fff" {...ink(3.6)} /></g>}
    kid={<Kid5 rig={kr} mood={t > 1.6 && hug < 0.6 ? "sad" : "calm"} lid={Math.max(blink(1.2), blink(3.0), hug > 0.6 ? 0.9 : 0)} dy={-0.7} dx={0.5} brow={0.9} wag={2 * Math.sin(t * 2)} />}>
    <rect width={W} height={H} fill="#fff3da" opacity={1 - sm(t / 0.35)} /><Say t={t} a={0.95} b={2.4}>He told me he was fine.</Say><Say t={t} a={LIE} b={4.55} size={92}>He lied.</Say></Room>; };
import { headPt } from "./rig2";
const headOf = (r: Solved): Pt => { const h = headPt(r); return [DX + h[0], LR_F + h[1]]; };
export const FAMILY: [string, React.FC, number][] = [["HK", HK, HOOK_S], ["EN", EN, END_S]];
