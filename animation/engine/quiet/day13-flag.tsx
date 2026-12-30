// Day 13 remake: the red flag as real cloth. It hangs from the pole by its short edge; each strip of cloth takes its own direction, so it can lie, trail, droop and fly.
import React from "react";
import { rng } from "./kit";
import { FLAG_RED } from "./day13-cast";
import { Pt } from "./rig2";
const INK = "#121416", RAD = Math.PI / 180, N = 14;
export const POLE = 616, CLOTH = 250, HOIST = 170;
/** a point on the pole, d units up from its foot */
export const onPole = (foot: Pt, r: number, d: number): Pt => [foot[0] + d * Math.sin(r * RAD), foot[1] - d * Math.cos(r * RAD)];
/** r = pole angle (deg, + leans right). th = where the cloth streams in the world (deg: 0 right, 90 down, 180 left). droop bends it down toward its free end.
 *  amp = wave size (deg), len = how much of the cloth is spread, mud 0..1 */
export const FlagR: React.FC<{ foot: Pt; r: number; th: number; droop?: number; amp?: number; len?: number; t: number; w?: number; mud?: number; sink?: number }> = ({ foot, r, th, droop = 0, amp = 18, len = 1, t, w = 9, mud = 0 }) => {
  const row = (v: number): { p: Pt; a: number }[] => { let p = onPole(foot, r, POLE - 6 - v * HOIST); const out = [{ p, a: th }]; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, a = th + droop * u + amp * (0.25 + 0.75 * u) * Math.sin(t * w - u * 5.2 + v * 0.7) + amp * 0.3 * Math.sin(t * w * 1.7 - u * 9 + 1); p = [p[0] + Math.cos(a * RAD) * CLOTH * len / N, p[1] + Math.sin(a * RAD) * CLOTH * len / N]; out.push({ p, a }); } return out; };
  const R = [0, 0.25, 0.5, 0.75, 1].map(row), S = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`, top = R[0], bot = R[4], tip = onPole(foot, r, POLE + 8), q = rng(77);
  const fly = Array.from({ length: 5 }, (_, j) => { const e = R[j][N].p, i = R[j][N - 1].p, k = j % 2 ? 0.9 : 0; return [e[0] + (i[0] - e[0]) * k, e[1] + (i[1] - e[1]) * k] as Pt; });
  const d = `M${top.slice(0, N).map((o) => S(o.p)).join(" L")} L${fly.map(S).join(" L")} L${bot.slice(0, N).reverse().map((o) => S(o.p)).join(" L")} Z`;
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d={`M${S(foot)} L${S(tip)}`} stroke={INK} strokeWidth={17} /><path d={`M${S(foot)} L${S(tip)}`} stroke="#7a5d3d" strokeWidth={10} /><path d={`M${S(onPole([foot[0] + 3, foot[1]], r, 20))} L${S(onPole([foot[0] + 3, foot[1]], r, POLE - 10))}`} stroke="#ffcf9e" strokeWidth={2.6} opacity={0.7} />
    <path d={d} fill={FLAG_RED} />
    {/* folds: a strip turned away from the light goes dark, one turned to it goes bright */}
    <clipPath id="fl13clip"><path d={d} /></clipPath><g clipPath="url(#fl13clip)">{Array.from({ length: N }, (_, i) => { const s = (top[i + 1].a - th - droop * ((i + 0.5) / N)) / Math.max(8, amp), o = Math.min(0.42, Math.abs(s) * 0.34), end = i === N - 1; if (end) return null; return <path key={i} d={`M${S(top[i].p)} L${S(top[i + 1].p)} L${R.slice(1).map((x) => S(x[i + 1].p)).join(" L")} L${R.slice(1).reverse().map((x) => S(x[i].p)).join(" L")} Z`} fill={s > 0 ? "#6d0f14" : "#ff8d6a"} opacity={o} />; })}</g>
    {/* mud soaked into the free end and the lower edge: one ragged stain that follows the cloth, plus a few splashes */}
    {mud > 0 && (() => { const mix = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], jag = Array.from({ length: N }, (_, i) => Math.min(0.97, (0.12 + 0.5 * (i / N) ** 1.6 + 0.2 * q()) * (0.35 + 0.75 * mud)));
      const edge = jag.map((h, i) => mix(bot[i].p, top[i].p, h)); return <g fill="#4b3a2b" clipPath="url(#fl13clip)"><path d={`M${bot.slice(0, N).map((o) => S(o.p)).join(" L")} L${edge.reverse().map(S).join(" L")} Z`} opacity={0.72} />{Array.from({ length: 6 }, (_, k) => { const i = 2 + Math.floor(q() * (N - 5)), c = mix(top[i].p, bot[i].p, 0.15 + 0.4 * q()), z = 3 + 5 * q(); return <path key={k} d={`M${c[0] - z * 2.4},${c[1]} l${z * 1.6},${-z} l${z * 2},${z * 0.4} l${z * 1.2},${z * 0.9} l${-z * 2.2},${z * 0.6} Z`} opacity={0.6} />; })}</g>; })()}
    <path d={d} fill="none" stroke={INK} strokeWidth={6} />
    {[0.04, 0.96].map((v) => { const p = onPole(foot, r, POLE - 6 - v * HOIST); return <circle key={v} cx={p[0]} cy={p[1]} r={7} fill="#c9a640" stroke={INK} strokeWidth={3} />; })}
    <circle cx={tip[0]} cy={tip[1]} r={11} fill="#c9a640" stroke={INK} strokeWidth={4.5} />
  </g>;
};
