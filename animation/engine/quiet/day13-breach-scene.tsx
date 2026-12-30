// Day 13 remake, montage bar 5: over the top and into the enemy trench. Tall frame: they drop from the parapet (upper left) to the boards.
// Light = the burning front seen over the broken back of the trench; the walls, near mud and foreground fall into shadow round it.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { Wire } from "./day11-sets";
import { ENEMY13, Face13, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { StickRig } from "./rig2-stick";
import { runRig, run2Stride } from "./rig2-gait";
import { Bag, Burst, CastSh, DuDefs, Lit, Man, Puff, Rock } from "./day13-duel-scene";
import { Flash, Place, Shot } from "./day13-cover-scene";
import { muzzle } from "./day13-cover";
import { BREACH_S, breachA, breachB, defender, DRIVE, EDGE, FIRE, headPt, HITSB, LAND, LAND2, storyB, WALLR } from "./day13-breach";
type Pt = [number, number];
const INK = "#121416", FLOOR = 1390, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const EN: Place = { x: WALLR, y: 0, s: 1, flip: true };
export const breachCam = (t: number) => { const d = sm((t - 0.1) / 0.8), h = sm((t - 1.2) / 0.3), o = sm((t - 1.46) / 0.4); return { s: lerp(1.05, 1.2, d) + 0.05 * h - 0.05 * o, cx: lerp(32, 76, d) + 10 * h - 18 * o }; };
export const BreachScene: React.FC<{ T: number; f: number; men?: boolean }> = ({ T, f, men = true }) => {
  const t = storyB(T), cam = breachCam(T), a = breachA(t), e = defender(t), b = breachB(t), u = HITSB.map(([q]) => T - q);
  const sk = HITSB.reduce((v, [at, , m]) => { const q = T - at, k = q >= 0 ? Math.max(0, 1 - q / 0.36) ** 2 * m : 0; return [v[0] + k * Math.sin(q * 95 + 1.4), v[1] + k * Math.cos(q * 78)]; }, [0, 0]);
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const hipE = WALLR - e.rig.hip[0], face: Face13 = t < 1.5 ? "fury" : "stern", ff = T >= FIRE && T < FIRE + 0.085 ? 1 - (T - FIRE) / 0.085 : 0, mz = muzzle(e), mw: Pt = [WALLR - mz[0], mz[1]], ma = e.gun.r * Math.PI / 180, far: Pt = [mw[0] - 900 * Math.cos(ma), mw[1] + 900 * Math.sin(ma)];
  const hA = headPt(a.rig), hE = headPt(e.rig), bump: Pt = [(hA[0] + WALLR - hE[0]) / 2, (hA[1] + hE[1]) / 2 - 26];
  /** shadow on the boards: smaller and paler while he is still high above them */
  const sh = (hip: Pt, x: number, w = 78) => { const k = c01(1 - (-hip[1] - 200) / 460); return <CastSh x={x} w={w * lerp(0.45, 1, k)} o={lerp(0.12, 1, k * k)} />; };
  const runner = (x0: number, look: number, ph: number, v: number) => { const g = runRig(ph + v * T / run2Stride(0.9), 0.9); return <g key={x0} transform={`translate(${x0} 0)`}><StickRig x={0} y={0} look={SOL13[look]} rig={g.rig} hairD={HELMET} eye="open" brow={-1} itemF={<g transform="rotate(-14)"><Rifle11 /></g>} /></g>; };
  return (
    <g transform={`translate(${540 + sk[0]} ${960 + sk[1]}) scale(1.03) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky, fire, smoke */}
      <L p={0.08}><rect x={-900} y={-1700} width={2000} height={2600} fill="url(#dusky)" /><ellipse cx={90} cy={-500} rx={800} ry={720} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={250} y={-560} h={980} w={150} drift={-600} seed={25} f={f} o={0.8} warm={0.9} /><Plume x={-210} y={-520} h={700} w={90} drift={-240} seed={29} f={f} o={0.5} warm={0.4} /></g></L>
      {/* 2 far ridge */}
      <L p={0.2}><path d={edge(27, -470, 12, 110)} fill="#4a505c" stroke={INK} strokeWidth={2.5} />{[[-170, 120, 5], [-60, 150, -6], [150, 96, 7], [250, 140, -4]].map(([x, h, l], i) => <Tree key={i} x={x} y={-466} h={h} w={18} lean={l} seed={110 + i} c="#4a505c" line={2.5} />)}</L>
      <g transform="translate(0 -10)"><Haze id="brh1" top={420} peak={880} o={0.55} /></g>
      {/* 3 the field behind: more of our men going over */}
      <L p={0.45}><path d={edge(39, -372, 10, 90)} fill="#6a594c" stroke={INK} strokeWidth={3} /><g transform="translate(-20 -372) scale(0.4)"><Wire x0={0} x1={760} y={0} n={5} /></g>
        {men && <g filter="url(#dudusk2)" transform="translate(-300 -372) scale(0.32)">{runner(-300 + 760 * T, 1, 0.15, 760)}{runner(-960 + 800 * T, 2, 0.6, 800)}{runner(-1240 + 780 * T, 0, 0.35, 780)}</g>}</L>
      <g transform="translate(0 40)"><Haze id="brh2" top={560} peak={1030} o={0.4} /></g>
      {/* 4 the back wall of the trench, broken open: bays of plank between leaning posts */}
      <L p={0.88}>
        <path d={edge(43, -236, 14, 80, (x) => -70 * sm((-150 - x) / 120) - 60 * sm((x - 250) / 120))} fill="url(#durub)" {...ink(5)} />
        {[[-40, -226, 22], [60, -232, 16], [140, -222, 26], [200, -236, 14]].map(([x, y, r], i) => <Rock key={i} seed={i + 65} x={x} y={y} r={r} c={["#8d7059", "#7d634e"][i % 2]} />)}
        <g filter="url(#duwall)">{[[-420, -160], [70, 470]].map(([x0, x1], j) => <g key={j}>{Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${x0},${-206 + i * 52 + (i % 2) * 3} L${x1 - (j ? 0 : 20 * ((i * 7) % 3))},${-210 + i * 52} V${-164 + i * 52} L${x0 + (j ? 18 * ((i * 5) % 3) : 0)},${-160 + i * 52} Z`} fill={["#7b634d", "#6d5743", "#846b54"][i % 3]} {...ink(4)} />)}{[x0 + 80, x1 - 60].map((x) => <g key={x}><path d={`M${x - 15},-250 L${x + 15},-254 L${x + 18},0 H${x - 16} Z`} fill="#5b4736" {...ink(4)} /><path d={`M${x + 10},-246 V-8`} stroke="#ffcf9e" strokeWidth={4} opacity={0.6} /></g>)}</g>)}</g>
        <path d="M-120,-60 L30,-250 L46,-238 L-98,-44 Z" fill="#6d5540" {...ink(4)} />
      </L>
      {/* 5 floor, parapet they drop from, the wall he is driven into */}
      <L p={1}>
        <path d={edge(57, -34, 6, 80)} fill="url(#dumud)" {...ink(5)} /><path d={edge(57, -34, 6, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><path d={edge(57, -29, 6, 80)} fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} />
        {Array.from({ length: 15 }, (_, i) => { const x = -690 + i * 104, d = (i * 41) % 9 - 4; return <g key={i}><path d={`M${x + d},-8 L${x + 90 + d},-10 L${x + 82 + d},30 L${x - 10 + d},32 Z`} fill={["#7b6148", "#6e5640", "#846a50"][i % 3]} {...ink(4)} /><path d={`M${x + 8 + d},-3 L${x + 82 + d},-5`} stroke="#e8b98e" strokeWidth={3} opacity={0.6} /></g>; })}
        <Crater x={-190} y={150} rx={230} ry={36} water={1} k={0.8} id="brc1" /><Crater x={360} y={118} rx={170} ry={28} water={1} k={0.75} id="brc2" />
        <g filter="url(#duwall)">{Array.from({ length: 9 }, (_, r) => [0, 1, 2].map((i) => <Bag key={`${r}${i}`} x={EDGE - 122 - i * 121 - (r % 2) * 22} y={2 - r * 47} c={["#6d706d", "#61645f", "#757872"][(r + i) % 3]} lit={i ? "#8d8a80" : "#ffcf9e"} />))}</g>
        <g filter="url(#duwall)">{Array.from({ length: 12 }, (_, r) => [0, 1, 2].map((i) => <Bag key={`${r}${i}`} x={WALLR + 30 + i * 121 + (r % 2) * 30} y={2 - r * 47} c={["#5d605e", "#545754", "#666864"][(r + i) % 3]} lit="#8d8a80" />))}</g>
        <g transform={`rotate(${-1.8 * (u[1] >= 0 ? Math.max(0, 1 - u[1] / 0.3) : 0)} ${WALLR} 0)`}><rect x={WALLR} y={-600} width={34} height={606} fill="#5b4632" {...ink(5)} /><path d={`M${WALLR + 7},-594 V-4`} stroke="#ffcf9e" strokeWidth={4} opacity={0.55} /></g>
      </L>
      {men && <L p={1}>
        {sh(e.rig.hip, hipE)}{sh(a.rig.hip, a.rig.hip[0])}{b && sh(b.f.rig.hip, b.x + b.f.rig.hip[0], 72)}
        {b && <Lit id="brB" s={cam.s}><g transform={`translate(${b.x} 0)`}><Man f={b.f} look={SOL13[1]} face="stern" /></g></Lit>}
        <Lit id="brE" s={cam.s} k="url(#duen)"><g transform={`translate(${WALLR} 0) scale(-1 1)`}><Man f={e} look={ENEMY13} en glint={0.8} /></g></Lit>
        <Lit id="brA" s={cam.s}><Man f={a} look={SOL13[0]} face={face} /></Lit>
        <Shot a={mw} b={far} u={T - FIRE} /><Flash p={EN} f={e} k={ff} />
        <Puff x={-120} y={-6} u={u[0]} s={1.5} seed={6} /><Burst x={-120} y={-10} u={u[0]} r={0} c="#fff" seed={8} bits="#7d6753" g={1500} />
        <Burst x={(a.gun.x + WALLR - e.rig.shoulder[0]) / 2 + 20} y={-268} u={T - DRIVE} r={64} c="#ffe7a8" seed={1} n={8} />
        <Puff x={WALLR - 4} y={-300} u={u[1]} s={1.5} seed={14} /><Burst x={WALLR} y={-560} u={u[1] - 0.02} r={0} c="#fff" seed={5} bits="#7d6753" g={1500} dir={-1} /><Burst x={WALLR} y={-420} u={u[1] - 0.02} r={0} c="#fff" seed={15} bits="#8b725b" g={1500} dir={-0.8} />
        <Puff x={-248} y={-6} u={u[2]} s={1.2} seed={16} />
        <Burst x={bump[0]} y={bump[1]} u={u[3]} r={72} c="#fff3d6" seed={2} n={10} />
        <Puff x={hipE} y={-6} u={T - 1.86} s={1} seed={9} />
      </L>}
      {/* 6 near mud in shadow, 7 blurred foreground */}
      <L p={1.3}><path d={edge(73, 258, 18, 120, (x) => 26 * Math.sin(x * 0.006 + 1))} fill="#211c18" {...ink(6)} /><path d="M60,318 L330,250 L340,274 L74,346 Z" fill="#3a2d22" {...ink(5)} />{[[-60, 300, 22], [-220, 326, 30], [400, 304, 24]].map(([x, y, r], i) => <Rock key={i} seed={90 + i} x={x} y={y} r={r} c="#2f2822" />)}</L>
      <g filter="url(#dufg)" transform={`translate(${-(cam.cx - 32) * 0.2} ${(cam.s - 1.05) * 260})`}><path d="M-300,2300 V1690 Q-80,1650 90,1730 Q300,1810 540,1800 Q800,1790 960,1730 Q1120,1660 1500,1700 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M250,1810 L214,1560" /><path d="M900,1810 L934,1540" /></g><Coil x0={300} x1={1240} y={1780} r={84} w={7} c="#0a0b0e" n={8} /><path d="M1060,2100 L1036,-300 L1500,-300 L1500,2100 Z" fill="#0a0b0e" /></g>
      <g>{Array.from({ length: 26 }, (_, i) => { const q = rng(400 + i), x0 = q() * 1200, y0 = q() * 1500, v = 1.4 + q() * 2.4; return <circle key={i} cx={((x0 - f * v * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * v * 1.6) % 1500)} r={1.8 + q() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * q()} />; })}</g>
      <Vignette id="brv" v={0.38} />
    </g>
  );
};
export const BREACH_FRAMES = Math.round(BREACH_S * 60), KEYS_BR = { LAND, LAND2 };
export const BreachShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><BreachScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
