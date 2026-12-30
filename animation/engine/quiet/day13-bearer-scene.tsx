// Day 13 remake, opening shot 4: the flag bearer is hit, fights to hold the flag up, and it falls into the mud where the young soldier later finds it.
// The set is the approved one of montage bar 8 (day13-mud-scene.tsx), same place, same light. Motion in day13-bearer.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { Wire } from "./day11-sets";
import { FACE, Face13, Hit13, Mouth, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { Burst, CastSh, DuDefs, Lit, Puff, Rock } from "./day13-duel-scene";
import { Shot } from "./day13-cover-scene";
import { Boom } from "./day13-nade-scene";
import { StickRig } from "./rig2-stick";
import { runRig, run2Stride } from "./rig2-gait";
import { Pt } from "./rig2";
import { FlagR, onPole } from "./day13-flag";
import { BEARER_S, bearer, cloth, HEAVE, HELM, helmet, HIT, pole, SLAP } from "./day13-bearer";
const INK = "#121416", FLOOR = 1496, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const IN: [number, Pt, Pt, boolean][] = [[0.05, [900, -430], [-520, -300], false], [0.2, [900, -240], [220, 22], true], [0.33, [900, -240], [-60, 26], true], [HIT - 0.045, [700, -420], [-190, -318], false], [0.7, [900, -480], [-520, -470], false], [1.05, [900, -230], [330, 30], true], [1.24, [900, -470], [-520, -440], false], [1.66, [900, -460], [-520, -400], false]];
const HAIR = "M-40,-432 C-46,-470 -20,-494 8,-490 L14,-500 L22,-488 L34,-494 L36,-480 C46,-476 52,-466 50,-456 C36,-466 18,-468 2,-464 C-12,-460 -24,-448 -32,-428 Z";
export const BearerScene: React.FC<{ T: number; f: number; men?: boolean; view?: { s: number; cx: number } }> = ({ T, f, men = true, view }) => {
  const k = sm((T - 0.12) / 0.62), e = sm((T - 1.05) / 0.5), cam = view ?? { s: lerp(0.98, 1.1, k) - 0.175 * e + 0.02 * T, cx: lerp(-170, -30, k) + 136 * e }, b = bearer(T), o = pole(T), C = cloth(T), us = T - SLAP, ub = T - 0.1, hm = helmet(T);
  const sh = ([[HIT, 20], [HEAVE, 6], [SLAP, 12], [0.1, 6]] as [number, number][]).reduce((v, [a, m]) => { const u = T - a, q = u >= 0 ? Math.max(0, 1 - u / 0.32) ** 2 * m : 0; return [v[0] + q * Math.sin(u * 95 + 1.4), v[1] + q * Math.cos(u * 78)]; }, [0, 0]);
  const face: Face13 = T < HIT ? "charge" : T < 0.84 ? "pain" : T < 1.12 ? "fury" : T < 1.36 ? "fear" : "calm", FC = FACE[face], out = T >= 1.5;
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const flag = <FlagR foot={o.foot} r={o.r} t={T} {...C} />, sunk = sm((us - 0.05) / 0.2);
  return (
    <g transform={`translate(${540 + sh[0]} ${960 + sh[1]}) scale(1.03) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky: the fire sits behind where the flag will open */}
      <L p={0.08}><rect x={-900} y={-1800} width={2000} height={2700} fill="url(#dusky)" /><ellipse cx={90} cy={-640} rx={860} ry={760} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={-330} y={-560} h={900} w={110} drift={-240} seed={65} f={f} o={0.5} warm={0.5} /><Plume x={430} y={-560} h={980} w={140} drift={-260} seed={69} f={f} o={0.65} warm={0.9} /></g></L>
      {/* 2 far ridge */}
      <L p={0.18}><g transform="translate(-160 0)"><path d={edge(37, -400, 12, 110, (x) => -50 * sm((x - 300) / 420))} fill="#4a505c" stroke={INK} strokeWidth={2.5} />{[[-160, 120, -5], [20, 92, 5], [330, 130, -4], [520, 104, 6], [640, 120, -6]].map(([x, h, l], i) => <Tree key={i} x={x} y={-396 - 50 * sm((x - 300) / 420)} h={h} w={18} lean={l} seed={310 + i} c="#4a505c" line={2.5} />)}</g></L>
      <g transform="translate(0 40)"><Haze id="bfh1" top={520} peak={1080} o={0.55} /></g>
      <L p={0.4}><Boom x={500} y={-266} u={ub} s={0.5} seed={21} id="bfb" /></L>
      {/* 3 the field, others going forward */}
      <L p={0.6}><g transform="translate(-160 0)"><path d={edge(49, -214, 9, 80)} fill="#6a594c" stroke={INK} strokeWidth={3.5} /></g><Tree x={-330} y={-210} h={250} w={30} lean={-6} seed={320} c="#3a3634" lit="#ffc796" line={3.5} /><g transform="translate(120 -206) scale(0.42)"><Wire x0={0} x1={1200} y={0} n={8} /></g>
        {men && view && <g filter="url(#dudusk)" opacity={0.92}>{([[470, -146, 0.38, 1], [-40, -186, 0.32, -1]] as const).map(([x, y, z, d], i) => <g key={i} transform={`translate(${x} ${y}) scale(${z * d} ${z})`}><ellipse cx={-230} cy={4} rx={150} ry={12} fill="#0b0908" opacity={0.45} /><StickRig x={0} y={0} look={SOL13[i]} rig={b} hairD={HELMET} eye="shut" brow={0.3} /></g>)}</g>}
        {men && !view && <g filter="url(#dudusk)" opacity={0.92}>{[-560, -300, -40, 210].map((x0, i) => { const y = -170 + (i % 2) * 20, s = 0.36 + (i % 2) * 0.03, g = runRig(0.23 * i + 1000 * T / run2Stride(0.85), 0.85), x = x0 - runRig(0.23 * i, 0.85).x * s; return <g key={i}><ellipse cx={x + g.x * s} cy={y + 2} rx={24} ry={4} fill="#0b0908" opacity={0.45} /><g transform={`translate(${x} ${y}) scale(${s})`}><StickRig x={0} y={0} look={SOL13[i % 3]} rig={g.rig} hairD={HELMET} eye="open" brow={-1} itemF={<g transform={`rotate(${g.rig.chestAng - 40})`}><Rifle11 /></g>} /></g></g>; })}</g>}</L>
      <g transform="translate(0 40)"><Haze id="bfh2" top={760} peak={1330} o={0.28} /></g>
      {/* 4 rubble ground, 5 the mud he kneels in */}
      <L p={1}><g transform="translate(-320 0)"><path d={edge(57, -96, 7, 80)} fill="url(#durub)" {...ink(4.5)} /><path d={edge(57, -96, 7, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /></g><Crater x={-300} y={-66} rx={110} ry={13} k={1} id="bfc0" />
        <g {...ink(4)} fill="#6b513a"><path d="M430,-58 L590,-104 L596,-88 L436,-40 Z" /><path d="M520,-40 L548,-140 L564,-136 L538,-34 Z" /></g>{[[330, -60, 12], [250, -74, 8], [-160, -70, 9]].map(([x, y, r], i) => <Rock key={i} seed={330 + i} x={x} y={y} r={r} c="#6b5846" />)}
        <g transform="translate(-320 0)"><path d={edge(63, -34, 6, 80)} fill="url(#dumud)" {...ink(5)} /><path d={edge(63, -34, 6, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.35} /><path d={edge(63, -29, 6, 80)} fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} /></g>
        {/* wet hollow the flag was trodden into; sky in the water */}
        <path d="M-60,-10 Q120,-34 330,-22 Q560,-24 676,8 Q700,74 520,96 Q300,118 120,84 Q-70,60 -60,-10 Z" fill="#33271e" {...ink(4)} /><path d="M-20,2 Q140,-14 330,-6 Q540,-10 640,14 Q640,58 500,74 Q300,94 140,66 Q-10,46 -20,2 Z" fill="#4a3a2e" /><path d="M300,40 Q420,24 560,34 Q600,50 500,62 Q380,70 300,40 Z" fill="#c69a83" opacity={0.55} /><path d="M360,44 h90 M470,50 h60" stroke="#fff2d4" strokeWidth={3} opacity={0.6} />
        {men && <CastSh x={b.hip[0] + lerp(10, -70, sm((T - 1.4) / 0.25))} w={lerp(84, 150, sm((T - 1.4) / 0.25))} />}
        {men && T < SLAP && <Lit id="bfF0" s={cam.s}>{flag}</Lit>}
        {men && <Lit id="bfK" s={cam.s}><StickRig x={0} y={0} look={SOL13[1]} rig={b} hairD={hm ? HAIR : HELMET} hairC={hm ? "#4a3a2d" : undefined} eye={out ? "shut" : FC.eye} brow={out ? 0.3 : FC.brow}
          head={<g>{!hm && <path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" />}<Mouth face={face} /></g>}
          torso={<g><path d="M-22,-300 L24,-300 L24,-290 L-22,-290 Z" fill="#4e5344" stroke={INK} strokeWidth={2} /><Hit13 o={T >= HIT ? 1 : 0} at={[-4, -318]} /></g>} /></Lit>}
        {men && T >= SLAP && <Lit id="bfF1" s={cam.s}>{flag}</Lit>}
        {/* the mud closes over the pole and the cloth: the same lumps he later has to tear it out of */}
        {sunk > 0 && <g transform={`translate(0 ${26 * (1 - sunk)})`} opacity={Math.min(1, sunk * 4)}><g transform={`translate(440 -20) scale(1 ${lerp(0.2, 1, sunk)}) translate(-440 20)`}><path d="M210,-34 Q300,-62 372,-44 Q420,-70 500,-52 Q560,-78 640,-62 Q690,-40 660,-8 Q600,6 560,-14 Q500,2 450,-16 Q380,8 330,-10 Q250,10 210,-34 Z" fill="#4a3a2e" {...ink(4)} /><path d="M400,56 Q470,30 560,44 Q640,40 660,70 Q600,104 500,96 Q410,100 400,56 Z" fill="#43342a" {...ink(4)} /><path d="M250,-40 q40,-12 80,-6 M520,-56 q50,-12 90,-2" stroke="#ffd9ae" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} /></g></g>}
        {/* the slap: mud and water thrown up along the whole pole */}
        {us >= 0 && us < 0.8 && Array.from({ length: 46 }, (_, i) => { const q = rng(1200 + i), x0 = 120 + 530 * q(), vx = (q() - 0.45) * 420, vy = -(260 + 640 * q()) * (0.5 + 0.5 * (x0 / 650)), x = x0 + vx * us, y = -24 + vy * us + 1300 * us * us, z = 3 + 9 * q() * q(), v = Math.hypot(vx, vy + 2600 * us); return y < 60 && <ellipse key={i} cx={x} cy={y} rx={z * 0.8} ry={z * (1 + v / 900)} transform={`rotate(${Math.atan2(-vx, vy + 2600 * us) * 57.3} ${x} ${y})`} fill={["#4a3a2e", "#6b533f", "#c69a83"][i % 3]} {...ink(2.4)} />; })}
        <Puff x={420} y={-10} u={us} s={1.2} seed={81} c="#6b5442" /><Puff x={-6} y={-8} u={T - 0.62} s={0.6} seed={83} c="#6b5442" /><Puff x={-90} y={-4} u={T - 0.74} s={0.9} seed={84} c="#8f7359" /><Puff x={-300} y={-4} u={T - 1.63} s={1} seed={85} c="#8f7359" /><Puff x={HELM.x} y={-2} u={T - HIT - 0.48} s={0.5} seed={86} c="#8f7359" />
        {/* his helmet, knocked off, ends where it lies in bar 8 */}
        {men && hm && <g transform={`translate(${hm.x} ${hm.y}) rotate(${hm.r}) scale(0.95) translate(-6 470)`} style={{ filter: `brightness(${lerp(0.74, 1, sm((T - HIT) / 0.5))})` }}><path d={HELMET} fill="#4b5141" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>}
        <Burst x={-196} y={-322} u={T - HIT} r={56} c="#fff3d6" seed={2} n={8} />
        {IN.map(([a, p, q, hit], i) => <g key={i}><Shot a={p} b={q} u={T - a} w={5} />{hit && <g><Burst x={q[0]} y={q[1]} u={T - a - 0.045} r={42} c="#ffe2b0" seed={i + 2} bits="#5a4636" n={7} g={1300} dir={-0.6} /><Puff x={q[0]} y={q[1]} u={T - a - 0.045} s={0.7} seed={i + 50} c="#8f7359" /></g>}</g>)}
        {[[-330, 90, 13], [-120, 120, 10], [60, 146, 15], [400, 150, 12], [-420, 40, 11]].map(([x, y, r], i) => <Rock key={i} seed={340 + i} x={x} y={y} r={r} c="#5f4f41" />)}
      </L>
      {/* 6 near mud, 7 blurred foreground */}
      <L p={1.3}><g transform="translate(-300 0)"><path d={edge(80, 206, 16, 120, (x) => 24 * Math.sin(x * 0.006 + 2))} fill="#211c18" {...ink(6)} /></g></L>
      <g filter="url(#dufg)" transform={`translate(${(112 - cam.cx) * 0.4 - 20} ${(cam.s - 1.1) * 120})`}><path d="M-300,2300 V1770 Q-80,1720 90,1784 Q300,1846 540,1836 Q800,1820 980,1764 Q1120,1720 1500,1760 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M30,1820 L-2,1560" /><path d="M900,1850 L930,1660" /></g><Coil x0={-160} x1={420} y={1810} r={84} w={7} c="#0a0b0e" n={6} /></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const r = rng(680 + i), x0 = r() * 1200, y0 = r() * 1500, w = 1.4 + r() * 2.4; return <circle key={i} cx={((x0 - f * w * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * w * 1.6) % 1500)} r={1.8 + r() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * r()} />; })}</g>
      <Vignette id="bfv" v={0.38} />
    </g>
  );
};
export const BEARER_FRAMES = Math.round(BEARER_S * 60);
export const BearerShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><BearerScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
