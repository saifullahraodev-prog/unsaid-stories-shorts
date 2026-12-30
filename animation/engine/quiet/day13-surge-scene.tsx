// Day 13 remake, montage bar 1: GODDAMMIT!! Over the top. A cut through our trench: the wounded commander on its edge, his men climbing out past him.
// One light: the burning front ahead (right). Motion in day13-surge.ts. ComRig = the commander's look (Day 13 cast) on Rig 2.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { Dirt } from "./day08-cast";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { Wire } from "./day11-sets";
import { Stubble } from "./day12-cast";
import { CAP13, CapBits, CMD13, FACE, Face13, Hit13, Mouth, Scar, SOL13, Wound } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { Burst, DuDefs, Lit, Man, Puff, Rock } from "./day13-duel-scene";
import { Shot } from "./day13-cover-scene";
import { Boom } from "./day13-nade-scene";
import { LINE, NEAR, Sack, SackWall, SHADE } from "./day13-sacks";
import { Caps13, HIT13_S, SAID13_AT, SAID13_S, vox } from "./day13-motion";
import { StickRig } from "./rig2-stick";
import { runRig, run2Stride } from "./rig2-gait";
import { Pt, Solved } from "./rig2";
import { climber, commander, MEN, SURGE_S, SWING2, XC } from "./day13-surge";
const INK = "#121416", FLOOR = 1262, RAD = Math.PI / 180, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const TORSO = (blood: number) => <g><path d="M-18,-388 L4,-350 L-4,-388 Z M26,-388 L12,-350 L20,-388 Z" fill="#3c4234" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />{[-336, -306, -280].map((y) => <g key={y}><circle cx={0} cy={y} r={3.6} fill="#d9b44a" stroke={INK} strokeWidth={1.4} /><circle cx={18} cy={y} r={3.6} fill="#d9b44a" stroke={INK} strokeWidth={1.4} /></g>)}<path d="M-22,-384 L-34,-404 L-10,-394 Z M28,-384 L38,-404 L18,-394 Z" fill="#454c3b" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" /><Hit13 o={blood} at={[-4, -318]} /></g>;
/** the commander on Rig 2: greatcoat whose hem follows the legs, peaked cap, scar; wounded = blood on face and chest, back hand pressed to his side */
export const ComRig: React.FC<{ rig: Solved; face: Face13; blood?: number; dirt?: number; sway?: number; press?: boolean; itemF?: React.ReactNode; tumble?: boolean }> = ({ rig: r, face, blood = 1, dirt = 0.8, sway = 0, press, itemF, tumble }) => {
  const F = FACE[face], a = r.pose.hips * RAD, at = (x: number, y: number): Pt => [r.hip[0] + x * Math.cos(a) - (y + 214) * Math.sin(a), r.hip[1] + x * Math.sin(a) + (y + 214) * Math.cos(a)];
  const q = (k: Pt, f: Pt): Pt => [lerp(k[0], f[0], 0.5), lerp(k[1], f[1], 0.5)], f1 = q(r.kneeF, r.footF), b1 = q(r.kneeB, r.footB), R = f1[0] >= b1[0] ? [r.kneeF, f1] : [r.kneeB, b1], L = f1[0] >= b1[0] ? [r.kneeB, b1] : [r.kneeF, f1];
  if (tumble) { const U: Pt = [Math.cos(a), Math.sin(a)], V: Pt = [-U[1], U[0]], du = (p: Pt) => p[0] * U[0] + p[1] * U[1], mv = (p: Pt, u: number, v: number): Pt => [p[0] + U[0] * u + V[0] * v, p[1] + U[1] * u + V[1] * v], [R2, L2] = du(f1) >= du(b1) ? [[r.kneeF, f1], [r.kneeB, b1]] : [[r.kneeB, b1], [r.kneeF, f1]], c0 = at(-26, -250), c1 = at(27, -250), h1 = mv(R2[1], 26, 0), h0 = mv(L2[1], -28 + sway, 4), S = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    return <g><StickRig x={0} y={0} look={CMD13} rig={r} hairD={CAP13} eye={F.eye} brow={F.brow} itemF={itemF} torso={TORSO(blood)} head={<g><Stubble /><Scar /><Mouth face={face} /><CapBits /><Wound o={blood} />{dirt > 0 && <Dirt o={dirt} />}</g>} />
      <path d={`M${S(c0)} L${S(c1)} Q${S(mv(R2[0], 30, -20))} ${S(h1)} Q${S(mv([(h1[0] + h0[0]) / 2, (h1[1] + h0[1]) / 2], 0, 14))} ${S(h0)} Q${S(mv(L2[0], -28, -10))} ${S(c0)} Z`} fill="#4a5240" stroke={INK} strokeWidth={6.4} strokeLinejoin="round" style={{ paintOrder: "stroke" }} />
      <g transform={`translate(${r.hip[0]} ${r.hip[1]}) rotate(${r.pose.hips}) translate(0 214)`}><path d="M-25,-262 L27,-262 L27,-247 L-25,-247 Z" fill="#2a2d24" stroke={INK} strokeWidth={2.4} /><rect x={-2} y={-264} width={14} height={18} rx={2} fill="#c9a640" stroke={INK} strokeWidth={1.8} /></g></g>; }
  const w0 = at(-26, -250), w1 = at(27, -250), hr: Pt = [R[1][0] + 30 + sway * 0.5, R[1][1]], hl: Pt = [L[1][0] - 34 + sway, L[1][1] + 4], P = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  return <g><StickRig x={0} y={0} look={CMD13} rig={r} hairD={CAP13} eye={F.eye} brow={F.brow} itemF={itemF}
      torso={<g><path d="M-18,-388 L4,-350 L-4,-388 Z M26,-388 L12,-350 L20,-388 Z" fill="#3c4234" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />{[-336, -306, -280].map((y) => <g key={y}><circle cx={0} cy={y} r={3.6} fill="#d9b44a" stroke={INK} strokeWidth={1.4} /><circle cx={18} cy={y} r={3.6} fill="#d9b44a" stroke={INK} strokeWidth={1.4} /></g>)}<path d="M-22,-384 L-34,-404 L-10,-394 Z M28,-384 L38,-404 L18,-394 Z" fill="#454c3b" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" /><Hit13 o={blood} at={[-4, -318]} /></g>}
      head={<g><Stubble /><Scar /><Mouth face={face} /><CapBits /><Wound o={blood} />{dirt > 0 && <Dirt o={dirt} />}</g>} />
    <path d={`M${P(w0)} L${P(w1)} Q${P([R[0][0] + 30, R[0][1] - 20])} ${P(hr)} Q${P([(hr[0] + hl[0]) / 2, Math.max(hr[1], hl[1]) + 14])} ${P(hl)} Q${P([L[0][0] - 28 + sway * 0.3, L[0][1] - 10])} ${P(w0)} Z`} fill="#4a5240" stroke={INK} strokeWidth={6.4} strokeLinejoin="round" style={{ paintOrder: "stroke" }} />
    <path d={`M${P([lerp(w0[0], w1[0], 0.62), lerp(w0[1], w1[1], 0.62)])} Q${P([lerp(L[0][0], R[0][0], 0.6), lerp(L[0][1], R[0][1], 0.5)])} ${P([lerp(hl[0], hr[0], 0.6), lerp(hl[1], hr[1], 0.6)])}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />
    <g transform={`translate(${r.hip[0]} ${r.hip[1]}) rotate(${r.pose.hips}) translate(0 214)`}><path d="M-25,-262 L27,-262 L27,-247 L-25,-247 Z" fill="#2a2d24" stroke={INK} strokeWidth={2.4} /><rect x={-2} y={-264} width={14} height={18} rx={2} fill="#c9a640" stroke={INK} strokeWidth={1.8} /></g>
    {press && <g strokeLinecap="round"><path d={`M${P(r.elbowB)} L${P(r.handB)}`} stroke={INK} strokeWidth={21.4} /><path d={`M${P(r.elbowB)} L${P(r.handB)}`} stroke="#454c3b" strokeWidth={15} /><circle cx={r.handB[0]} cy={r.handB[1]} r={11} fill="#eef0f1" stroke={INK} strokeWidth={6.4} style={{ paintOrder: "stroke" }} /><path d={`M${r.handB[0] - 4},${r.handB[1] + 3} q7,6 12,-3`} stroke="#c41e24" strokeWidth={5} fill="none" /></g>}
  </g>;
};
/** rounds coming in: [time, from, to, hits the ground?] */
const IN: [number, Pt, Pt, boolean][] = [[0.12, [900, -600], [-420, -690], false], [0.3, [900, -300], [392, 2], true], [0.52, [900, -640], [-420, -600], false], [0.78, [900, -260], [58, -66], true], [1.02, [900, -590], [-420, -660], false], [1.24, [900, -280], [470, 4], true], [1.55, [900, -620], [-420, -580], false], [1.7, [900, -300], [330, 2], true]];
export const SurgeScene: React.FC<{ T: number; f: number; men?: boolean; view?: { s: number; cx: number; fl: number }; cast?: React.ReactNode; back?: React.ReactNode }> = ({ T, f, men: men0 = true, view, cast, back }) => {
  const men = men0 && !cast, punch = 1 - sm(T / 0.34), k = sm(T / SURGE_S), cam = view ?? { s: lerp(0.94, 0.9, k) + 0.24 * punch, cx: lerp(156, 172, k) + 60 * punch };
  const sh = ([[0, 22], [SWING2, 9], [0.94, 13]] as [number, number][]).reduce((v, [a, m]) => { const u = T - a, q = u >= 0 ? Math.max(0, 1 - u / 0.4) ** 2 * m : 0; return [v[0] + q * Math.sin(u * 95 + 1.4), v[1] + q * Math.cos(u * 78)]; }, [0, 0]);
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${view ? FLOOR + (view.fl - FLOOR) * p : FLOOR}) scale(${z})`}>{children}</g></g>; };
  const v = vox("said", T + HIT13_S + SAID13_S - SAID13_AT), face: Face13 = v >= 5 ? "roar" : v >= 3 || T < 1.2 || T > SWING2 - 0.02 ? "fury" : "stern", C = commander(T), ub = T - 0.94;
  const man = (i: number) => { const m = MEN[i], u = T - m.d; if (u < -0.7 || u > 1.15) return null; const b = climber(u); if (b.rig.hip[0] > 900) return null; return <g key={i}>{u > 0.4 && <ellipse cx={b.rig.hip[0]} cy={-8} rx={62} ry={9} fill="#0b0908" opacity={0.5} />}<Lit id={`sgm${i}`} s={cam.s}><g transform="translate(0 -12)"><Man f={{ rig: b.rig, gun: b.gun, reach: 0, free: false }} look={SOL13[m.look]} face={u > 0.1 ? "charge" : "stern"} /></g></Lit></g>; };
  return (
    <g transform={`translate(${540 + sh[0]} ${960 + sh[1]}) scale(1.03) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky, fire, smoke */}
      <L p={0.08}><rect x={-900} y={-1700} width={2000} height={2600} fill="url(#dusky)" /><ellipse cx={330} cy={-420} rx={800} ry={700} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={-190} y={-480} h={860} w={120} drift={-380} seed={55} f={f} o={0.6} warm={0.5} /><Plume x={470} y={-470} h={940} w={130} drift={-420} seed={59} f={f} o={0.65} warm={0.9} /></g></L>
      {/* 2 far ridge */}
      <L p={0.18}><g transform="translate(-140 0)"><path d={edge(35, -330, 12, 110, (x) => -46 * sm((x - 200) / 420))} fill="#4a505c" stroke={INK} strokeWidth={2.5} /></g>{[[-300, 120, -5], [-60, 96, 5], [90, 140, -4], [270, 104, 6], [420, 120, -6]].map(([x, h, l], i) => <Tree key={i} x={x} y={-326 - 46 * sm((x - 60) / 420)} h={h} w={18} lean={l} seed={260 + i} c="#4a505c" line={2.5} />)}</L>
      <g transform="translate(0 40)"><Haze id="sgh1" top={380} peak={900} o={0.55} /></g>
      {/* a shell far out in no man's land */}
      <L p={0.4}><Boom x={-330} y={-222} u={ub} s={0.5} seed={21} id="sgb" /></L>
      {/* 3 the field; the rest of the line already running */}
      <L p={0.6}><g transform="translate(-160 0)"><path d={edge(45, -168, 9, 80)} fill="#6a594c" stroke={INK} strokeWidth={3.5} /></g><Tree x={520} y={-164} h={230} w={28} lean={6} seed={270} c="#3a3634" lit="#ffc796" line={3.5} /><g transform="translate(150 -160) scale(0.42)"><Wire x0={0} x1={1200} y={0} n={8} /></g>
        {men && <g filter="url(#dudusk)" opacity={0.92}>{[-420, -190, 60, -660, 250].map((x0, i) => { const y = -128 + (i % 2) * 18, s = 0.32 + (i % 2) * 0.03, g = runRig(0.23 * i + 1000 * T / run2Stride(0.85), 0.85), x = x0 - runRig(0.23 * i, 0.85).x * s; return <g key={i}><ellipse cx={x + g.x * s} cy={y + 2} rx={22} ry={4} fill="#0b0908" opacity={0.45} /><g transform={`translate(${x} ${y}) scale(${s})`}><StickRig x={0} y={0} look={SOL13[i % 3]} rig={g.rig} hairD={HELMET} eye="open" brow={-1} itemF={<g transform={`rotate(${g.rig.chestAng - 40})`}><Rifle11 /></g>} /></g></g>; })}</g>}</L>
      <g transform="translate(0 20)"><Haze id="sgh2" top={640} peak={1130} o={0.26} /></g>
      {/* 4 ground beyond, then the trench seen running away behind the men: bags, planks */}
      <L p={1}><path d={edge(53, -46, 7, 80)} fill="url(#durub)" {...ink(4.5)} /><path d={edge(53, -46, 7, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} />
        {[[560, -26, 11], [430, -30, 8], [250, -28, 7]].map(([x, y, r], i) => <Rock key={i} seed={280 + i} x={x} y={y} r={r} c="#6b5846" />)}
        <SackWall rows={[[-760, -30], [-740, -40], [-770, -56]]} y={-4} seed={101} tone={LINE} />
        <rect x={-800} y={-8} width={800} height={470} fill="#2a2119" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M-800,${-4 + i * 46} H0 V${38 + i * 46} H-800 Z`} fill={["#b0906e", "#a18362", "#a98a68"][i % 3]} {...ink(4)} />)}
        {[-660, -480, -300].map((x) => <g key={x}><path d={`M${x},-20 h34 v480 h-34 Z`} fill="#8c6f53" {...ink(4)} /><path d={`M${x + 28},-16 v300`} stroke="#ffcf9e" strokeWidth={3} opacity={0.45} /></g>)}<rect x={-800} y={150} width={800} height={320} fill="url(#ducast)" opacity={0.25} /><path d="M-800,-8 H0 V40 H-800 Z" fill="#0c0a09" opacity={0.35} />
        {/* the cut earth: lip, footholds, floor */}
        <path d="M1300,-6 Q1000,8 760,-4 T330,4 T96,-4 L-52,2 Q-66,60 -60,122 L-132,122 Q-140,190 -136,252 L-262,252 Q-270,350 -266,442 L-900,444 V1100 H1300 Z" fill="url(#dumud)" {...ink(6)} /><path d="M1300,-6 Q1000,8 760,-4 T330,4 T96,-4 L-52,2 Q-66,60 -60,122 L-132,122 Q-140,190 -136,252 L-262,252 Q-270,350 -266,442 L-900,444 V1100 H1300 Z" filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.35} />
        <path d="M1300,0 Q1000,14 760,2 T330,10 T100,3" stroke="#ffd9ae" strokeWidth={5} fill="none" opacity={0.6} />
        {/* layers, stones and roots in the cut */}
        <path d="M-40,70 Q200,40 460,84 T900,70 M-120,200 Q160,176 420,214 T900,196" stroke={INK} strokeWidth={3} fill="none" opacity={0.28} />{[[140, 110, 17], [360, 60, 12], [520, 150, 22], [60, 210, 14], [260, 250, 20], [640, 90, 13], [430, 300, 16], [-60, 330, 18], [-190, 330, 13]].map(([x, y, r], i) => <Rock key={i} seed={290 + i} x={x} y={y} r={r} c="#5a4a3c" />)}
        {/* footholds of bags and boards */}
        <Sack x={-100} y={164} w={92} h={44} seed={12} tone={SHADE} /><Sack x={-100} y={206} w={92} h={44} seed={15} tone={SHADE} /><path d="M-272,250 h142 v18 h-142 Z M-272,442 h-640 v20 h640 Z" fill="#6a533e" {...ink(4)} />{[-340, -430, -520, -610].map((x) => <path key={x} d={`M${x},442 v20`} stroke={INK} strokeWidth={4} />)}
        {back}
        <SackWall rows={[[-86, 100], [-70, 74]]} y={0} seed={103} tone={NEAR} hop={T > 0.82 && T < 1 ? Math.sin(Math.PI * (T - 0.82) / 0.18) * 0.7 : 0} />
        {cast}
        {men && [4, 3, 2, 1, 0].map(man)}
        {/* the commander, in front of them all */}
        {men && <g transform={`translate(${XC} 10)`}><path d="M-90,-2 L110,-2 L-20,120 L-300,120 Z" fill="url(#ducast)" filter="url(#dusoft)" /><ellipse cx={10} cy={2} rx={104} ry={11} fill="#0b0908" opacity={0.6} /><Lit id="sgC" s={cam.s}><ComRig rig={C.rig} face={face} press sway={-14 - 12 * Math.sin(T * 7) - 26 * (T > 0.05 ? Math.exp(-(T - 0.05) * 5) : 0)} /></Lit></g>}
        {/* fire coming in, dirt kicked up under running feet */}
        {IN.map(([a, p, q, hit], i) => <g key={i}><Shot a={p} b={q} u={T - a} w={5} />{hit && <g><Burst x={q[0]} y={q[1]} u={T - a - 0.045} r={44} c="#ffe2b0" seed={i + 2} bits="#8d7459" n={7} g={1300} dir={-0.7} /><Puff x={q[0]} y={q[1]} u={T - a - 0.045} s={0.75} seed={i + 40} c="#c4a586" /></g>}</g>)}
        {MEN.map((m, i) => <Puff key={i} x={196} y={-8} u={T - m.d - 0.52} s={0.6} seed={70 + i} c="#c4a586" />)}
      </L>
      {/* 6 near mud, 7 blurred foreground */}
      <L p={1.3}><g transform="translate(-300 0)"><path d={edge(78, 408, 18, 120, (x) => -54 * sm((x - 420) / 500))} fill="#211c18" {...ink(6)} /></g>{[[-240, 450, 24], [120, 440, 22], [380, 420, 30]].map(([x, y, r], i) => <Rock key={i} seed={300 + i} x={x} y={y} r={r} c="#2f2822" />)}</L>
      <g filter="url(#dufg)" transform={`translate(${-(cam.cx - 156) * 0.5} ${(cam.s - 0.94) * 260})`}><path d="M-300,2300 V1800 Q-80,1770 90,1806 Q300,1850 540,1830 Q800,1800 980,1716 Q1120,1660 1500,1700 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M960,1800 L930,1470" /><path d="M640,1880 L664,1640" /></g><Coil x0={560} x1={1240} y={1790} r={84} w={7} c="#0a0b0e" n={7} /></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const r = rng(640 + i), x0 = r() * 1200, y0 = r() * 1500, w = 1.4 + r() * 2.4; return <circle key={i} cx={((x0 - f * w * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * w * 1.6) % 1500)} r={1.8 + r() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * r()} />; })}</g>
      {T >= 0 && T < 0.12 && <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#ffcf90" opacity={0.1 * (1 - T / 0.12)} style={{ mixBlendMode: "screen" }} />}
      <Vignette id="sgv" v={0.38} />
    </g>
  );
};
export const SurgeShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><SurgeScene T={f / 30} f={f} men={men} /></svg>{men !== false && <AbsoluteFill style={{ transform: "translateY(11.4%)" }}><Caps13 id="montage" t={f / 30} /></AbsoluteFill>}</AbsoluteFill>; };
