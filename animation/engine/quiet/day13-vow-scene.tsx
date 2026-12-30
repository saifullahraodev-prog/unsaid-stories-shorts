// Day 13 remake: the end of the speech ("Today... we finish what they started!") and the charge ("ADVANCE!!"). Motion in day13-vow.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { W, H } from "./kit";
import { Dirt } from "./day08-cast";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { Pistol12 } from "./day12-cast";
import { Face13, KID13, SOL13 } from "./day13-cast";
import { SP13_AT, vox } from "./day13-motion";
import { Burst, CastSh, Lit, Man, Puff } from "./day13-duel-scene";
import { Shot } from "./day13-cover-scene";
import { Boom } from "./day13-nade-scene";
import { ComRig } from "./day13-surge-scene";
import { PerchScene } from "./day13-perch-scene";
import { FieldScene } from "./day13-field-scene";
import { StickRig } from "./rig2-stick";
import { runRig, run2Stride } from "./rig2-gait";
import { BAG, PX } from "./day13-perch";
import { cheer, drawer, front, HALF, lead, lerp, PR, riser, runner, SHOUT, sm, taker, vower } from "./day13-vow";
type Pt = [number, number];
const mouth = (v: number, rest: Face13): Face13 => (v >= 7 ? "shout" : v >= 3 ? "talk" : rest);
export const kidLook = KID13;
const Fl = (s: number, y = 655) => y + 1015 * s;
const Shade: React.FC<{ x: number }> = ({ x }) => <ellipse cx={x} cy={BAG + 4} rx={92} ry={10} fill="#0b0908" opacity={0.55} />;
/* ---------- the vow ---------- */
export const VowShot: React.FC<{ men?: boolean }> = ({ men = true }) => { const f = useCurrentFrame() / 2, T = f / 30, a = T < HALF, r = vower(T), v = vox("speech", T + 3 * HALF - SP13_AT), k = sm(T / HALF), s = a ? lerp(2.15, 2.75, k) : lerp(1.04, 1.12, sm((T - HALF) / HALF)) + 0.03 * Math.exp(-(T - HALF) * 9);
  const him = <g><Shade x={PX - r.hip[0]} /><Lit id="vwC" s={s}><g transform={`translate(${PX} ${BAG}) scale(-1 1)`}><ComRig rig={r} face={mouth(v, T > 0.2 && T < 0.56 ? "calm" : "stern")} blood={0} dirt={0.35} sway={-12 * Math.sin(T * 6)} /></g></Lit></g>;
  const m = (x: number, at: number, look: number, flip: boolean) => { const F = riser(T, at); return <g key={x}><ellipse cx={x} cy={5} rx={84} ry={10} fill="#0b0908" opacity={0.6} /><Lit id={`vw${look}`} s={s}><g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}><Man f={F} look={SOL13[look]} face={T > at + 0.1 ? "stern" : "calm"} /></g></Lit><Puff x={x} y={-4} u={T - at - 0.3} s={0.5} seed={look + 90} c="#d3b08c" /></g>; };
  const K = taker(T), kid = <g><ellipse cx={78} cy={5} rx={84} ry={10} fill="#0b0908" opacity={0.6} /><Lit id="vwK" s={s}><g transform="translate(78 0)">{K.free && <g transform={`translate(${K.gun.x} ${K.gun.y}) rotate(${K.gun.r})`}><Rifle11 /></g>}<StickRig x={0} y={0} look={KID13} rig={K.rig} hairD={HELMET} eye="open" brow={T > 3.05 ? -1.3 : 0.4} itemF={K.free ? undefined : <g transform={`rotate(${K.gun.r})`}><Rifle11 /></g>} head={<g><path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" /><path d="M24,-418 Q33,-422 42,-418" stroke="#121416" strokeWidth={3.6} fill="none" strokeLinecap="round" /><Dirt o={0.9} /></g>} torso={<path d="M-22,-300 L24,-300 L24,-290 L-22,-290 Z" fill="#4e5344" stroke="#121416" strokeWidth={2} />} /></g></Lit></g>;
  const cast = !men ? <g /> : a ? him : <g>{him}{m(-92, 2.72, 1, false)}{m(286, 2.0, 0, false)}{m(752, 2.36, 2, true)}{kid}</g>;
  return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><PerchScene T={-6 + T} f={f + 140} noGun={men && !a} view={{ s, cx: a ? lerp(438, 446, k) : lerp(330, 326, k), fl: Fl(s, a ? 860 : 655), pl: true, fg: a ? -1 : 230 - 200 * sm((T - 3.3) / 0.4) }} cast={cast} /></svg></AbsoluteFill>; };
/* ---------- the charge ---------- */
const HITS: [number, number, number][] = [[2.0, 330, 26], [2.16, 700, 10], [2.42, 520, 40], [2.66, 960, 16], [2.95, 760, 44], [3.2, 1330, 14], [3.42, 1080, 40], [3.6, 1500, 24]];
/** second half: running with them; t = seconds since the cut (also used by the hit scene for its first moments) */
export const Line: React.FC<{ t: number; s: number; him?: boolean }> = ({ t, s, him = true }) => { const g = front(t), v = vox("advance", t + HALF - SHOUT);
  const R: [number, number, number, number, number][] = [[-600, 660, 0.31, 2, -30], [-425, 636, 0.62, 1, -14], [-250, 648, 0.05, 0, -34], [-740, 630, 0.8, 0, 6]];
  return <g>{R.map(([x0, vv, ph, look, y], i) => { const F = runner(t, { x0, v: vv, E: 0.9, ph }); return <g key={i} transform={`translate(0 ${y})`}><CastSh x={F.rig.hip[0]} w={70} /><Lit id={`ln${i}`} s={s}><Man f={F} look={SOL13[look]} face="charge" /></Lit></g>; })}
    {him && <g transform="translate(0 12)"><CastSh x={g.hip[0]} w={88} /><Lit id="lnC" s={s}><ComRig rig={g} face={v >= 3 ? "shout" : "fury"} blood={0} dirt={0.4} sway={-26 - 12 * Math.sin(t * 16)} itemF={<g transform="rotate(-6)"><Pistol12 x={-2} y={4} /></g>} /></Lit></g>}</g>; };
export const FarLine: React.FC<{ t: number }> = ({ t }) => <g filter="url(#dudusk)" opacity={0.92}>{[-420, -250, -60, 130, 330].map((x0, i) => { const y = -132 + (i % 2) * 18, z = 0.34, g = runRig(0.23 * i + 1000 * t / run2Stride(0.85), 0.85), x = x0 - runRig(0.23 * i, 0.85).x * z; return <g key={i}><ellipse cx={x + g.x * z} cy={y + 2} rx={22} ry={4} fill="#0b0908" opacity={0.45} /><g transform={`translate(${x} ${y}) scale(${z})`}><StickRig x={0} y={0} look={SOL13[i % 3]} rig={g.rig} hairD={HELMET} eye="open" brow={-1} itemF={<g transform={`rotate(${g.rig.chestAng - 40})`}><Rifle11 /></g>} /></g></g>; })}</g>;
export const runCam = (t: number) => ({ s: lerp(1.06, 0.98, sm(t / 0.5)), cx: lead(t) - lerp(20, 60, sm(t / 1.6)) });
export const Fire: React.FC<{ T: number; from: number }> = ({ T }) => <g>{HITS.map(([a, x, y], i) => <g key={i}><Shot a={[x + 900, y - 330]} b={[x, y]} u={T - a + 0.045} w={5} /><Burst x={x} y={y} u={T - a} r={42} c="#ffe2b0" seed={i + 2} bits="#6b5442" n={7} g={1300} dir={-0.6} /><Puff x={x} y={y} u={T - a} s={0.8} seed={i + 50} c="#a48a72" /></g>)}</g>;
export const ChargeShot: React.FC<{ men?: boolean }> = ({ men = true }) => { const f = useCurrentFrame() / 2, T = f / 30, wrap = (c: React.ReactNode) => <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision">{c}</svg></AbsoluteFill>;
  if (T < HALF) { const d = drawer(T), v = vox("advance", T - SHOUT), pu = sm((T - SHOUT + 0.06) / 0.09) * (1 - sm((T - 1.22) / 0.3)), s = lerp(1.1, 1.06, sm(T / 0.6)) + 0.42 * pu, u = T - SHOUT, q = u > 0 ? Math.max(0, 1 - u / 0.4) ** 2 * 16 : 0, right = d.right;
    const ck = [[-92, 1, 0.06], [78, -1, 0.1], [286, 0, 0], [640, 2, 0.04]] as const;
    const cast = !men ? <g /> : <g><Shade x={right ? PR + d.rig.hip[0] : PX - d.rig.hip[0]} /><Lit id="chC" s={s}><g transform={right ? `translate(${PR} ${BAG})` : `translate(${PX} ${BAG}) scale(-1 1)`}><ComRig rig={d.rig} face={v >= 3 ? (v >= 6 ? "roar" : "shout") : T > SHOUT ? "fury" : "stern"} blood={0} dirt={0.35} sway={-12 * Math.sin(T * 7) - (T > 1.5 ? 24 : 0) + (T > 0.4 && T < 0.62 ? 26 * Math.sin((T - 0.4) * 14) : 0)} itemF={T > 0.3 ? <g transform={`rotate(${d.gun})`}><Pistol12 x={-2} y={4} /></g> : undefined} /></g></Lit>
      {ck.map(([x, look, dl]) => { const F = cheer(T, 1.0 + dl, dl), X = F.rig.hip[0]; return <g key={x}><ellipse cx={x + X} cy={5} rx={78} ry={10} fill="#0b0908" opacity={0.6} /><Lit id={`ch${look + 1}`} s={s}><g transform={`translate(${x} 0)`}><Man f={F} look={look < 0 ? KID13 : SOL13[look]} face={T > 0.98 + dl ? "charge" : "stern"} /></g></Lit></g>; })}<Puff x={500} y={BAG} u={T - 1.52} s={0.8} seed={95} c="#d3b08c" /></g>;
    return wrap(<g transform={`translate(${q * Math.sin(u * 95 + 1.4)} ${q * Math.cos(u * 78)})`}><PerchScene T={-3 + T} f={f + 260} noGun={men} view={{ s, cx: lerp(326, 430, pu) + 40 * sm((T - 1.4) / 0.47), fl: Fl(s, 655 + 60 * pu), pl: true, fg: 30 + 130 * pu }} cast={cast} />{u > 0 && u < 0.14 && <rect width={W} height={H} fill="#fff3dc" opacity={0.14 * (1 - u / 0.14)} />}</g>); }
  const t = T - HALF, c = runCam(t), B: [number, number, number][] = [[0.42, 760, 0.62], [1.2, 420, 0.55]], sk = B.reduce((v, [a, , m]) => { const w = t - a, q = w >= 0 ? Math.max(0, 1 - w / 0.42) ** 2 * 22 * m : 0; return [v[0] + q * Math.sin(w * 95 + 1.4), v[1] + q * Math.cos(w * 78)] as Pt; }, [0, 4 * Math.sin(t * 24)] as Pt);
  return wrap(<FieldScene s={c.s} cx={c.cx} f={f + 260} sk={sk} far={men ? <FarLine t={t} /> : undefined} back={<g><Boom x={860} y={-40} u={t - B[0][0]} s={0.66} seed={21} id="cgb0" /><Boom x={1560} y={-40} u={t - B[1][0]} s={0.6} seed={7} id="cgb1" /></g>} cast={<g>{men && <Line t={t} s={c.s} />}<Fire T={T} from={0} />{[[0.1, -820, -760], [0.72, -900, -700], [1.38, -800, -740]].map(([a, y0, y1], i) => <Shot key={i} a={[lead(t) + 900, y0]} b={[lead(t) - 700, y1]} u={t - a} w={5} />)}</g>} />); };
