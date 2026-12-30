// Day 13 remake, speech shot 3: back in the blown-in bay of opening shot 2, then the young soldier close. Motion in day13-grief.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { W, H } from "./kit";
import { Dirt } from "./day08-cast";
import { HELMET } from "./day08-props";
import { FACE, Hit13, KID13, Mouth, SOL13 } from "./day13-cast";
import { Lit } from "./day13-duel-scene";
import { StickRig } from "./rig2-stick";
import { SaveScene } from "./day13-save-scene";
import { PerchScene } from "./day13-perch-scene";
import { CUT3, dead, DX, KX, mourner, young } from "./day13-grief";
const INK = "#121416", c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
const strap = <path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" />, belt = <path d="M-22,-300 L24,-300 L24,-290 L-22,-290 Z" fill="#4e5344" stroke={INK} strokeWidth={2} />;
const Two: React.FC<{ T: number; s: number }> = ({ T, s }) => { const up = T > 0.56, wet = "#cfe4f7";
  return <g>
    <ellipse cx={60} cy={6} rx={150} ry={12} fill="#0b0908" opacity={0.6} /><ellipse cx={KX + 26} cy={6} rx={96} ry={11} fill="#0b0908" opacity={0.6} />
    <Lit id="grD" s={s}><g transform={`translate(${DX} 0) scale(-1 1)`}><StickRig x={0} y={0} look={SOL13[0]} rig={dead(T)} hairD={HELMET} eye="shut" brow={0.3} head={<g>{strap}<Mouth face="calm" /><Dirt o={0.8} /></g>} torso={<g>{belt}<Hit13 o={1} at={[-10, -318]} /></g>} /></g></Lit>
    <Lit id="grM" s={s}><g transform={`translate(${KX} 0) scale(-1 1)`}><StickRig x={0} y={0} look={SOL13[1]} rig={mourner(T)} hairD={HELMET} eye={up ? "open" : "shut"} brow={up ? 0.8 : 1.4} head={<g>{strap}<Mouth face={up ? "stern" : "pain"} /><Dirt o={0.9} />{[[-2, 0], [26, 0.45]].map(([x, d], i) => { const u = (T * 0.9 + d) % 1; return <path key={i} d={`M${x},${-438 + 34 * u} q5,7 0,11 q-5,-4 0,-11 Z`} fill={wet} stroke={INK} strokeWidth={1.4} opacity={1 - u * u} />; })}</g>} torso={belt} /></g></Lit>
  </g>; };
const Boy: React.FC<{ T: number; s: number }> = ({ T, s }) => { const up = T > 1.27, blink = T > 1.2 && T < 1.27, sw = (T * 0.7) % 1;
  return <Lit id="grY" s={s}><g transform="translate(78 0)"><StickRig x={0} y={0} look={KID13} rig={young(T)} hairD={HELMET} eye={blink ? "shut" : up ? "open" : FACE.fear.eye} brow={up ? -0.7 : 1.5} head={<g>{strap}<Mouth face="stern" /><Dirt o={0.9} /><path d={`M-16,${-452 + sw * 36} q4,6 0,9 q-4,-3 0,-9 Z`} fill="#cfe4f7" stroke={INK} strokeWidth={1.4} opacity={1 - sw} /></g>} torso={belt} /></g></Lit>; };
export const GriefShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2, T = f / 30, u = T - CUT3, a = { s: 1.62 + 0.1 * T, cx: 150 }, b = { s: 2.3 + 0.16 * sm(u / 0.9) + 0.05 * u, cx: 104, fl: 1960 };
  return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision">{u < 0 ? <SaveScene T={6 + T} f={f + 200} view={a} cast={men === false ? <g /> : <Two T={T} s={a.s} />} /> : <PerchScene T={-1.5 + u} f={f + 90} view={b} cast={men === false ? <g /> : <Boy T={T} s={b.s} />} />}</svg></AbsoluteFill>; };
