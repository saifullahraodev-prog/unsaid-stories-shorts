// Day 13 remake: no man's land as a long strip, so the camera can run with the men (the charge, second half) and see the shell that stops them.
// Same light and colours as the approved sets; one light: the burning front ahead (right).
import React from "react";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { Wire } from "./day11-sets";
import { Coil, Crater, Haze, Plume, Tree } from "./day13-wide2";
import { DuDefs, Rock } from "./day13-duel-scene";
const INK = "#121416"; export const FLD = 1340;
/** a ground line of any length */
const strip = (seed: number, y: number, amp: number, step: number, x0: number, x1: number) => { const r = rng(seed), p: [number, number][] = []; for (let x = x0; x <= x1; x += step) p.push([x, y + (r() - 0.5) * 2 * amp]); return p.slice(1, -1).reduce((d, q, i) => { const n = p[i + 2]; return d + ` Q${q[0]},${q[1].toFixed(1)} ${(q[0] + n[0]) / 2},${((q[1] + n[1]) / 2).toFixed(1)}`; }, `M${x0},2400 L${p[0][0]},${p[0][1].toFixed(1)}`) + ` L${x1},2400 Z`; };
const FAR0 = strip(35, -330, 12, 110, -900, 1500), MID = strip(45, -176, 9, 80, -900, 2400), RUB = strip(53, -58, 7, 80, -1200, 3000), MUD = strip(63, -16, 6, 80, -1200, 3000), MUDL = strip(63, -11, 6, 80, -1200, 3000), NEARM = strip(80, 236, 18, 120, -1500, 4000);
export const FieldScene: React.FC<{ s: number; cx: number; f: number; sk?: [number, number]; far?: React.ReactNode; back?: React.ReactNode; cast?: React.ReactNode }> = ({ s, cx, f, sk = [0, 0], far, back, cast }) => {
  const L: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => { const z = 1 + (s - 1) * p; return <g transform={`translate(${540 - cx * z * p} ${FLD}) scale(${z})`}>{children}</g>; };
  return (
    <g transform={`translate(${540 + sk[0]} ${960 + sk[1]}) scale(1.05) translate(-540 -960)`}>
      <DuDefs />
      <L p={0.08}><rect x={-900} y={-1900} width={2400} height={2800} fill="url(#dusky)" /><ellipse cx={330} cy={-450} rx={840} ry={740} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={-220} y={-440} h={900} w={120} drift={-360} seed={55} f={f} o={0.6} warm={0.5} /><Plume x={500} y={-440} h={960} w={130} drift={-400} seed={59} f={f} o={0.65} warm={0.9} /></g></L>
      <L p={0.18}><path d={FAR0} fill="#4a505c" stroke={INK} strokeWidth={2.5} />{[[-300, 120, -5], [-40, 96, 5], [170, 140, -4], [380, 104, 6], [620, 124, -6], [840, 100, 4]].map(([x, h, l], i) => <Tree key={i} x={x} y={-326} h={h} w={18} lean={l} seed={260 + i} c="#4a505c" line={2.5} />)}</L>
      <g transform="translate(0 60)"><Haze id="flh1" top={380} peak={920} o={0.55} /></g>
      <L p={0.6}><path d={MID} fill="#6a594c" stroke={INK} strokeWidth={3.5} />{[[-260, 240, -6, 320], [520, 210, 7, 321], [1180, 250, -5, 322]].map(([x, h, l, q]) => <Tree key={q} x={x} y={-172} h={h} w={28} lean={l} seed={q} c="#3a3634" lit="#ffc796" line={3.5} />)}<g transform="translate(560 -168) scale(0.42)"><Wire x0={0} x1={1300} y={0} n={9} /></g>{far}</L>
      <g transform="translate(0 40)"><Haze id="flh2" top={660} peak={1180} o={0.26} /></g>
      <L p={1}><path d={RUB} fill="url(#durub)" {...ink(4.5)} />{[-520, 180, 760, 1320, 1840].map((x, i) => <Crater key={x} x={x} y={-34} rx={100 + 18 * (i % 3)} ry={11} k={1} id={`flc${i}`} />)}{Array.from({ length: 22 }, (_, i) => { const q = rng(900 + i); return <Rock key={i} seed={330 + i} x={-700 + i * 140 + 60 * q()} y={-46 + 12 * q()} r={7 + 7 * q()} c="#6b5846" />; })}
        {back}
        <path d={MUD} fill="url(#dumud)" {...ink(5)} /><path d={MUDL} fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} />
        {[-300, 520, 1240, 1900].map((x, i) => <Crater key={x} x={x} y={132} rx={200} ry={26} water={1} k={0.85} id={`flw${i}`} />)}{Array.from({ length: 40 }, (_, i) => { const q = rng(1900 + i); return <Rock key={i} seed={400 + i} x={-800 + i * 84 + 50 * q()} y={44 + 130 * q()} r={7 + 9 * q()} c="#5f4f41" />; })}
        {cast}</L>
      <L p={1.3}><path d={NEARM} fill="#211c18" {...ink(6)} />{Array.from({ length: 16 }, (_, i) => <Rock key={i} seed={410 + i} x={-900 + i * 260} y={292} r={16 + (i * 7) % 12} c="#2f2822" />)}</L>
      <g filter="url(#dufg)"><g transform={`translate(${-((cx * 1.9 + 600) % 2100) + 500} 0)`}>{[0, 2100].map((o) => <g key={o} transform={`translate(${o} 0)`}><path d="M-700,2300 V1790 Q-400,1740 -100,1800 Q300,1850 640,1810 Q1000,1740 1400,1790 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M30,1840 L-2,1560" /><path d="M900,1850 L930,1620" /></g><Coil x0={-60} x1={860} y={1800} r={84} w={7} c="#0a0b0e" n={11} /></g>)}</g></g>
      <g>{Array.from({ length: 26 }, (_, i) => { const r = rng(640 + i), x0 = r() * 1200, y0 = r() * 1500, w = 1.4 + r() * 2.4; return <circle key={i} cx={((x0 - f * w * 1.1 - cx * 0.5) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * w * 1.6) % 1500)} r={1.8 + r() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * r()} />; })}</g>
      <Vignette id="flv" v={0.38} />
    </g>
  );
};
export const FULL = { W, H };
