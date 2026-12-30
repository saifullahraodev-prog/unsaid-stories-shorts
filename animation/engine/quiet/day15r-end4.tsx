// Day 15 remake, ending to hook v4: the same dark room. Dad is down on one knee at the boy's height, the helmet in his hands. One shot, "He lied." is the last line.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { W, H } from "./kit";
import { ink } from "./day01-sets";
import { DuDefs } from "./day13-duel-scene";
import { Back15 } from "./day15hl-sets2";
import { c01, lerp, sm } from "./day15r-kit";
import { act, AQ, mouth, pose, Say, Thumb } from "./day15r-act";
import { Dad45 } from "./day15r-family";
import { BoxC, blink, Chair, Defs, Fore, FY, Helmet, HS, KidG, kidRig, Kid6, KS, Mir, MOON, S, Sh, Shot, Table, key } from "./day15r-hook4";
import { headPt, Pt, Solved } from "./rig2";
export const END4_S = 6.8, LIE = 3.35;
const DK = 648, KX = 446;
const dadRig = (q: AQ, hF: Pt, hB: Pt): Solved => { const s = pose(q).shoulder, l = (p: Pt): Pt => [(DK - p[0]) / S - s[0], (p[1] - FY) / S - s[1]]; return pose({ ...q, hF: l(hF), hB: l(hB) }); };
type V = { z: number; x: number; y: number };
const camAt = (K: [number, V][], t: number): V => { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) { const [a, p] = K[i], [b, q] = K[i + 1]; if (t <= b) { const k = sm((t - a) / (b - a)); return { z: p.z * Math.pow(q.z / p.z, k), x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) }; } } return K[K.length - 1][1]; };
export const EN4: React.FC = () => { const f = useCurrentFrame() / 2, t = f / 30;
  const hug = sm((t - 4.2) / 0.5), th = sm((t - 5.0) / 0.38), low = sm((t - 4.0) / 0.55), sob = 5 * Math.exp(-(((t - 2.95) / 0.16) ** 2)), P: Pt = [lerp(560, 584, low), FY - lerp(172, 158, low)], rub = 5 * Math.sin(t * 4) * (1 - sm((t - 1.1) / 0.3));
  const q: AQ = { y: -112, fF: [70, 0], fB: [-112, -4], aFB: 62, hips: key([[0, 9], [4.1, 9], [4.7, 3]], t), chest: key([[0, 12], [2.3, 12], [3.3, 14], [4.2, 13], [4.8, 4]], t) - sob, neck: key([[0, 20], [0.9, 20], [1.3, 6], [2.3, 8], [2.8, 20], [3.25, 6], [4.2, 8], [4.7, 16], [5.0, 14], [5.35, -14], [6.8, -14]], t) };
  const hB0: Pt = [P[0] - 24, P[1] + 40], rig = dadRig(q, [P[0] + 47 + rub * 0.5, P[1] + 12 + rub], [lerp(hB0[0], 540, th), lerp(hB0[1], FY - 352, th)]), h = headPt(rig), HD: Pt = [DK - h[0] * S, FY + h[1] * S];
  const kq = act([[0, { x: 0, y: -212, hips: 2, chest: 4, neck: 4, fF: [18, 0], fB: [-22, 0] }], [1.2, { x: 0, y: -212, hips: 2, chest: 2, neck: -10, fF: [18, 0], fB: [-22, 0] }], [4.2, { x: 0, y: -212, hips: 3, chest: 3, neck: -8, fF: [18, 0], fB: [-22, 0] }], [4.45, { x: 60, y: -206, hips: 12, chest: 8, neck: 2, fF: [112, 0], fB: [-22, 0] }], [4.75, { x: 118, y: -206, hips: 17, chest: 12, neck: 6, fF: [130, 0], fB: [70, 0] }]], t);
  const kr = kidRig(KX, 1, kq, [lerp(P[0] - 40, DK - 8, hug), lerp(P[1] + 26, FY - 214, hug)], [lerp(P[0] - 46, DK - 4, hug), lerp(P[1] + 30, FY - 196, hug)]), kx = KX + kq.x * KS;
  const cu: V = { z: 6.4, x: P[0] - 2, y: P[1] - 2 }, face: V = { z: 3.6, x: HD[0] - 22, y: HD[1] + 44 }, two: V = { z: 2.35, x: 560, y: 1196 }, c = camAt([[0, cu], [0.3, { ...cu, z: 6.1 }], [1.05, { z: 3.0, x: 556, y: 1150 }], [3.2, { ...face, x: 590, y: FY - 262, z: 3.9 }], [4.1, { x: 590, y: FY - 262, z: 4.1 }], [4.85, two], [5.75, { ...two, z: 2.45 }], [END4_S, { ...cu, z: 6.6 }]], t), shut = sm((t - 2.45) / 0.15) * (1 - sm((t - 3.1) / 0.12));
  return <AbsoluteFill style={{ background: "#060911" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%"><DuDefs /><Defs />
    <Shot v={c} fg={<Chair x={1130} y={120} flip />} over={<g><Say t={t} a={0.95} b={2.4}>He told me he was fine.</Say><Say t={t} a={LIE} b={4.55} size={92}>He lied.</Say></g>}><BoxC tip={0} /><Mir><Table k={1} /></Mir><Sh x={kx} w={46} /><Sh x={DK + 10} w={96} />
      <KidG id="e4k" x={KX} face={1} z={c.z}><Kid6 rig={kr} mood={t > 1.5 && hug < 0.6 ? "sad" : "calm"} lid={Math.max(blink(t, 1.3), blink(t, 3.05), hug > 0.6 ? 0.9 : 0)} dy={t < 0.9 ? 0.6 : -0.5} dx={0.6} brow={0.9} /></KidG>
      <Back15 id="e4d" s={c.z} dir={[-0.6, -0.8]} rim={MOON}><g filter="url(#k4n)"><g transform={`translate(${DK} ${FY}) scale(${-S} ${S})`}><Dad45 rig={rig} mood={t > 4.95 ? "soft" : "sad"} open={0.7 * (mouth(t, 0.95, 2.1) || mouth(t, LIE, LIE + 0.55))} lid={Math.max(shut, blink(t, 1.55), hug > 0.3 && t < 4.98 ? 0.9 : 0)} dx={0.5} dy={key([[0, 0.9], [1.0, 0.2], [2.3, 0.3], [4.2, 0.6], [5.0, 0.3], [5.3, -0.5]], t)} brow={key([[0, 0.7], [2.3, 0.9], [2.8, 1.4], [4.9, 0.9]], t)} tear={c01((t - 2.98) / 1.3)} item={<Fore r={rig} />} itemB={th > 0.35 ? <g transform="scale(1.1)"><Thumb c="#ffffff" /></g> : undefined} /></g></g></Back15>
      <Back15 id="e4h" s={c.z} dir={[0, -1]} rim={MOON}><g filter="url(#k4n)"><g transform={`translate(${P}) scale(${-HS} ${HS})`}><Helmet r={lerp(-4, 6, low)} tail={4 * Math.sin(t * 2.2)} w={2.8} /></g><circle cx={DK - rig.handF[0] * S} cy={FY + rig.handF[1] * S} r={12.6} fill="#fff" {...ink(3.4)} /></g></Back15></Shot></svg></AbsoluteFill>; };
export const END4: [string, React.FC, number][] = [["EN4", EN4, END4_S]];
