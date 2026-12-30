// Day 13 remake: real sandbags. Soft, heavy sacks that sag into each other, never two alike, in walls that slope and settle.
import React from "react";
import { rng } from "./kit";
const INK = "#121416", f1 = (v: number) => v.toFixed(1);
export type Tone = { c: string[]; dark: string; lit: string };
export const NEAR: Tone = { c: ["#857d66", "#776f5a", "#918870", "#7d7762"], dark: "#1f1a15", lit: "#ffd9a8" }, FAR: Tone = { c: ["#665c50", "#5a5147", "#6f6457"], dark: "#1d1916", lit: "#ffcf9e" }, SHADE: Tone = { c: ["#5b5546", "#524c3f", "#625b4b"], dark: "#17130f", lit: "#c9a57c" };
export const LINE: Tone = { c: ["#b3a684", "#a59877", "#bdb08e", "#aa9e80"], dark: "#33291f", lit: "#ffe2b8" };
/** one sack, centre-bottom at (x, y). end = seen end-on (a round bulge with the tied neck) */
export const Sack: React.FC<{ x: number; y: number; w?: number; h?: number; r?: number; seed: number; tone: Tone; end?: boolean; line?: number }> = ({ x, y, w = 112, h = 46, r = 0, seed, tone, end, line = 4 }) => {
  const q = rng(seed * 7 + 3); q(); const a = w / 2, z = Math.min(1, w / 105), j = () => (q() - 0.5) * 7 * z, c = tone.c[Math.floor(q() * tone.c.length)], sag = (3 + q() * 6) * z, L = -a + j(), R = a + j(), T = -h + j(), id = `M${f1(L + 12 * z)},${f1(1 + j() * 0.3)} C${f1(L - 9 * z)},${f1(-4)} ${f1(L - 8 * z)},${f1(T + 10 * z)} ${f1(L + 14 * z)},${f1(T + 5)} C${f1(-a * 0.35)},${f1(T - 5 + j() * 0.5)} ${f1(-a * 0.1)},${f1(T + sag)} ${f1(a * 0.2)},${f1(T - 1)} S${f1(R - 22 * z)},${f1(T - 4)} ${f1(R - 11 * z)},${f1(T + 7)} C${f1(R + 9 * z)},${f1(T + 14 * z)} ${f1(R + 8 * z)},${f1(-7)} ${f1(R - 11 * z)},${f1(1)} C${f1(a * 0.4)},${f1(6 + sag * 0.6)} ${f1(-a * 0.4)},${f1(6 + sag * 0.6)} ${f1(L + 12 * z)},${f1(1)} Z`;
  return <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(r)})`} strokeLinecap="round" strokeLinejoin="round">
    <path d={id} fill={c} stroke={INK} strokeWidth={line} />
    <path d={`M${f1(L + 6)},${f1(-h * 0.3)} C${f1(-a * 0.4)},${f1(-h * 0.02)} ${f1(a * 0.4)},${f1(-h * 0.02)} ${f1(R - 5)},${f1(-h * 0.3)} C${f1(R)},${f1(-6)} ${f1(R - 6)},${f1(-1)} ${f1(R - 13)},${f1(-1)} C${f1(a * 0.4)},${f1(4 + sag * 0.5)} ${f1(-a * 0.4)},${f1(4 + sag * 0.5)} ${f1(L + 13)},${f1(-1)} C${f1(L + 4)},${f1(-2)} ${f1(L)},${f1(-8)} ${f1(L + 6)},${f1(-h * 0.3)} Z`} fill={tone.dark} opacity={0.32} />
    <path d={`M${f1(a * 0.02)},${f1(T + sag + 3)} Q${f1(a * 0.55)},${f1(T)} ${f1(R - 14)},${f1(T + 10)} Q${f1(R - 3)},${f1(T + 16)} ${f1(R - 3)},${f1(-h * 0.42)}`} fill="none" stroke={tone.lit} strokeWidth={line * 0.9} opacity={0.75} />
    {end ? <g><path d={`M${f1(-7)},${f1(-h * 0.52)} q8,-9 16,0 q-2,10 -8,10 q-7,-1 -8,-10 Z`} fill={tone.dark} opacity={0.7} /><path d={`M0,${f1(-h * 0.7)} L${f1(-a * 0.3)},${f1(T + 9)} M6,${f1(-h * 0.7)} L${f1(a * 0.38)},${f1(T + 10)} M-6,${f1(-h * 0.35)} L${f1(-a * 0.45)},${f1(-h * 0.2)} M10,${f1(-h * 0.35)} L${f1(a * 0.45)},${f1(-h * 0.22)}`} stroke={INK} strokeWidth={2} opacity={0.45} fill="none" /></g>
      : <path d={`M${f1(L + 13)},${f1(T + 13)} q6,${f1(h * 0.28)} 1,${f1(h * 0.52)} M${f1(L + 19)},${f1(T + 14)} l-9,5 m10,6 l-10,4 m10,6 l-10,3 M${f1(-a * 0.25)},${f1(-h * 0.62)} q${f1(a * 0.2)},8 ${f1(a * 0.42)},3 M${f1(a * 0.42)},${f1(-h * 0.5)} q${f1(a * 0.14)},5 ${f1(a * 0.26)},-2`} stroke={INK} strokeWidth={2} fill="none" opacity={0.42} />}
  </g>;
};
/** a laid wall: each row runs from x0 to x1 on its own base line; sacks overlap, tilt and sink a little. hop lifts the top row (a hit) */
export const SackWall: React.FC<{ rows: [number, number][]; y: number; seed: number; tone: Tone; w?: number; h?: number; step?: number; hop?: number; line?: number }> = ({ rows, y, seed, tone, w = 108, h = 46, step = 37, hop = 0, line = 4 }) => {
  const q = rng(seed), out: React.ReactNode[] = [], back = `M${rows[0][0] + 16},${y} ${rows.map(([a], i) => `L${a + 16},${y - i * step - step * 0.7}`).join(" ")} ${[...rows].reverse().map(([, b], i) => `L${b - 16},${y - (rows.length - 1 - i) * step - step * 0.7}`).join(" ")} L${rows[0][1] - 16},${y} Z`;
  rows.forEach(([a, b], k) => { const n = Math.max(1, Math.round((b - a) / (w * 0.93))), W0 = (b - a) / n; for (let i = 0; i < n; i++) { const e = q() < 0.24, top = k === rows.length - 1; out.push(<Sack key={`${k}-${i}`} x={a + W0 * (i + 0.5) + (q() - 0.5) * 10} y={y - k * step + (q() - 0.5) * 0.19 * step - (top ? hop * 12 * (0.4 + q()) : 0)} w={W0 * (1.1 + 0.08 * q())} h={h + (q() - 0.5) * 9} r={(q() - 0.5) * 9 + (top && hop ? hop * 5 : 0)} seed={seed * 31 + k * 13 + i} tone={tone} end={e} line={line} />); } });
  return <g><path d={back} fill={tone.dark} />{out}</g>;
};
