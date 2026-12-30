// Day 13 remake, opening shot 3: the young soldier alone at the foot of the trench wall. Same trench as shot 2 (day13-save-scene.tsx), seen close.
// One light: the front beyond the wall; each shell makes it flare. Motion in day13-scared.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { Dirt } from "./day08-cast";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { FACE, Face13, KID13, Mouth } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { DuDefs, Lit, Puff, Rock } from "./day13-duel-scene";
import { Boom } from "./day13-nade-scene";
import { Ladder, Planks, Post } from "./day13-save-scene";
import { LINE, NEAR, SackWall } from "./day13-sacks";
import { StickRig } from "./rig2-stick";
import { BEAT } from "./day13-duel";
import { BOOMS, Clod, clodAt, kid, SCARED_S } from "./day13-scared";
const INK = "#121416", FLOOR = 1440, DROP = 40, TOPY = -470, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const CLODS: Clod[] = BOOMS.flatMap((b, j) => Array.from({ length: [16, 14, 30][j] }, (_, i) => { const q = rng(900 + j * 50 + i); q(); return { t0: b - (j ? 0 : 0.22) + 0.02 + 0.3 * q() * q(), x: lerp(-190, 300, q()), z: 3.5 + 8 * q() * q(), v: 60 + 160 * q(), s: j * 50 + i }; }));
export const ScaredScene: React.FC<{ T: number; f: number; men?: boolean }> = ({ T, f, men = true }) => {
  const r = kid(T), k = sm(T / SCARED_S), cam = { s: lerp(1.66, 1.92, k), cx: lerp(40, 62, k) };
  const sk = BOOMS.reduce((v, a, i) => { const w = T - a, q = w >= 0 ? Math.max(0, 1 - w / 0.42) ** 2 * [18, 13, 34][i] : 0; return [v[0] + q * Math.sin(w * 95 + 1.4), v[1] + q * Math.cos(w * 78)]; }, [0, 0]);
  const flare = BOOMS.reduce((v, a, i) => { const w = T - a; return w >= 0 ? Math.max(v, [0.7, 0.5, 1][i] * (1 - sm((w - 0.03) / 0.36))) : v; }, 0);
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const shut = T < 0.74 || (T >= 3 * BEAT && T < 1.66), face: Face13 = shut ? "pain" : "fear", FC = FACE[face], blink = T > 1.16 && T < 1.21;
  const hop = BOOMS.reduce((v, a) => (T >= a ? Math.max(v, Math.sin(Math.PI * c01((T - a) / 0.22))) : v), 0);
  const clods = (front: boolean) => CLODS.map((c, i) => { if ((c.s % 3 === 0 && Math.abs(c.x - 80) > 125) === front) { const p = clodAt(c, T, TOPY); return p && <path key={i} transform={`translate(${p.x} ${p.y - c.z * 0.4 + (front ? 12 : -4) * c01(p.y / 40 + 1)}) rotate(${p.r})`} d={`M${-c.z},${c.z * 0.2} L${-c.z * 0.5},${-c.z * 0.75} L${c.z * 0.55},${-c.z * 0.65} L${c.z},${c.z * 0.1} L${c.z * 0.4},${c.z * 0.75} L${-c.z * 0.5},${c.z * 0.65} Z`} fill={["#6f5542", "#8a6b52", "#5d4838"][i % 3]} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />; } return null; });
  /** thin curtains of dust shaken out between the planks and over the bags */
  const veil = (b: number, x: number, w: number, i: number) => { const u = T - b; if (u < 0 || u > 1) return null; const y1 = Math.min(0, TOPY + 200 * u + 900 * u * u), y0 = Math.min(y1, TOPY + 900 * Math.max(0, u - 0.24) ** 2 * 1.4); return <path key={`${b}${i}`} d={`M${x - w * 0.4},${y0} L${x + w * 0.4},${y0} L${x + w},${y1} L${x - w},${y1} Z`} fill="#dcb893" opacity={0.5 * (1 - sm(u / 0.9))} filter="url(#dusoft)" />; };
  const sweat = [0, 1].map((n) => { const u = (T * 0.7 + n * 0.5) % 1; return <path key={n} d={`M${-14 + n * 26},${-452 + u * 36} q4,6 0,9 q-4,-3 0,-9 Z`} fill="#cfe4f7" stroke={INK} strokeWidth={1.4} opacity={1 - u} />; });
  return (
    <g transform={`translate(${540 + sk[0]} ${960 + sk[1]}) scale(1.045) translate(-540 -960)`}>
      <DuDefs /><defs><linearGradient id="scsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0a09" stopOpacity={0} /><stop offset="1" stopColor="#0c0a09" stopOpacity={0.16} /></linearGradient></defs>
      {/* 1 sky, fire, smoke */}
      <L p={0.08}><rect x={-900} y={-1700} width={2000} height={2600} fill="url(#dusky)" /><ellipse cx={240} cy={-820} rx={800} ry={700} fill="url(#dusun)" opacity={0.8 + 0.2 * flare} />
        <g filter="url(#dusmoke)"><Plume x={-260} y={-760} h={760} w={120} drift={-300} seed={65} f={f} o={0.6} warm={0.5} /><Plume x={400} y={-760} h={800} w={130} drift={-380} seed={69} f={f} o={0.6} warm={0.9} /></g></L>
      {/* 2 far ridge, 3 field above the trench */}
      <L p={0.18}><g transform="translate(-160 0)"><path d={edge(33, -846, 12, 110)} fill="#4a505c" stroke={INK} strokeWidth={2.5} /></g>{[[-300, 110, -5], [-60, 130, 6], [160, 100, -4], [350, 120, 6]].map(([x, h, l], i) => <Tree key={i} x={x} y={-842} h={h} w={18} lean={l} seed={460 + i} c="#4a505c" line={2.5} />)}</L>
      <g transform="translate(0 -160)"><Haze id="sch1" top={300} peak={800} o={0.5} /></g>
      <L p={0.6}><g transform="translate(-200 0)"><path d={edge(42, -642, 9, 80)} fill="#6a594c" stroke={INK} strokeWidth={3} /></g><Tree x={-250} y={-630} h={190} w={26} lean={-5} seed={470} c="#3a3634" lit="#ffc796" line={3} /><Boom x={210} y={-620} u={T - 3 * BEAT} s={0.62} seed={7} id="scb2" /><Boom x={-120} y={-620} u={T - BEAT} s={0.34} seed={21} id="scb1" /></L>
      {/* 4 the wall: bags, planks, posts, ladder */}
      <L p={1}><g transform={`translate(0 ${DROP})`}>
        <SackWall rows={[[-820, 900], [-790, 880], [-830, 900]]} y={-450} seed={221} tone={LINE} hop={0.5 * hop} line={3} /><Planks x0={-820} x1={920} seed={14} />
        {[-300, 196, 420].map((x) => <Post key={x} x={x} />)}<Ladder x={-156} /><path d="M-820,-452 H920 V-424 H-820 Z" fill="#0c0a09" opacity={0.28} /></g>
        <rect x={-820} y={-230} width={1740} height={232} fill="url(#scsh)" />
        <ellipse cx={150} cy={-470} rx={560} ry={330} fill="url(#dusun)" opacity={0.1 + 0.36 * flare} style={{ mixBlendMode: "screen" }} />
        <g transform="translate(262 -98) rotate(-98) scale(0.95)"><Rifle11 /></g></L>
      {/* 5 floor */}
      <L p={1}><g transform="translate(-300 0)"><path d={edge(57, -14, 4, 80)} fill="url(#dumud)" {...ink(4)} /><path d={edge(57, -14, 4, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><path d={edge(57, -10, 4, 80)} fill="none" stroke="#ffd9ae" strokeWidth={3} opacity={0.5} /></g>
        {Array.from({ length: 14 }, (_, i) => { const x = -690 + i * 104, d = (i * 41) % 9 - 4; return <g key={i}><path d={`M${x + d},-5 L${x + 90 + d},-6 L${x + 82 + d},30 L${x - 10 + d},32 Z`} fill={["#8a6f54", "#7c634b", "#937759"][i % 3]} {...ink(3.2)} /><path d={`M${x + 8 + d},0 L${x + 82 + d},-1`} stroke="#e8b98e" strokeWidth={2.4} opacity={0.6} /></g>; })}
        <Crater x={210} y={104} rx={150} ry={20} water={1} k={0.85} id="scc1" />{[[-60, 78, 9], [20, 96, 12], [-140, 100, 8]].map(([x, y, s], i) => <Rock key={i} seed={480 + i} x={x} y={y} r={s} c="#5f4f41" />)}
        {BOOMS.flatMap((b) => [[-90, 34], [70, 22], [240, 40]].map(([x, w], i) => veil(b - (b ? 0 : 0.18), x + 30 * b, w, i)))}{clods(false)}</L>
      {men && <L p={1}>
        <g><path d="M-44,0 L150,0 L70,96 L-190,96 Z" fill="url(#ducast)" filter="url(#dusoft)" /><ellipse cx={42} cy={5} rx={112} ry={10} fill="#0b0908" opacity={0.6} /></g>
        <Lit id="scK" s={cam.s}><StickRig x={0} y={0} look={KID13} rig={r} hairD={HELMET} eye={shut || blink ? "shut" : FC.eye} brow={shut ? 1.2 : 1.5}
          head={<g><path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" /><Mouth face={face} /><Dirt o={0.9} />{sweat}</g>}
          torso={<path d="M-22,-300 L24,-300 L24,-290 L-22,-290 Z" fill="#4e5344" stroke={INK} strokeWidth={2} />} /></Lit>
      </L>}
      <L p={1}>{clods(true)}{BOOMS.map((b, i) => <Puff key={i} x={60} y={-300} u={T - b - 0.3} s={0.55} seed={90 + i} c="#d3b08c" />)}</L>
      {/* 6 near mud in shadow, 7 blurred foreground */}
      <L p={1.2}><g transform="translate(-300 0)"><path d={edge(76, 136, 9, 90)} fill="#211c18" {...ink(5)} /></g><Rock seed={490} x={120} y={160} r={14} c="#2f2822" /></L>
      <g filter="url(#dufg)"><g transform={`translate(${-(cam.cx - 40) * 3} ${(cam.s - 1.66) * 180})`}><path d="M-300,2400 V1760 Q-60,1700 130,1772 Q330,1850 560,1846 Q800,1840 960,1770 Q1120,1700 1500,1740 V2400 Z" fill="#0a0a0b" /><g opacity={0.98} style={{ filter: "brightness(0.13)" }}><SackWall rows={[[-260, 230], [-280, 150], [-260, 90]]} y={1850} seed={231} tone={NEAR} w={190} h={92} step={74} /></g><path d="M1010,1900 L984,1500" stroke="#0a0b0e" strokeWidth={26} strokeLinecap="round" /><Coil x0={760} x1={1400} y={1800} r={84} w={7} c="#0a0b0e" n={6} /></g></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const q = rng(1000 + i), x0 = q() * 1200, y0 = q() * 1500, v = 1.4 + q() * 2.4; return <circle key={i} cx={((x0 - f * v * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * v * 1.6) % 1500)} r={1.8 + q() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * q()} />; })}</g>
      <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#ffcf90" opacity={0.13 * flare} style={{ mixBlendMode: "screen" }} />
      <Vignette id="scv" v={0.4} />
    </g>
  );
};
export const ScaredShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><ScaredScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
