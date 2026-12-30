// Day 14 ("ADVANCE", sword era) background sets, empty of people. Same scale as Day 13: a person at s = 1 is ~490 px (1.75 m),
// 1 m ~ 280 px. Our side is LEFT, the castle RIGHT. Cold rainy dawn with orange fire light; `dawn` 0..1 warms to sunrise gold.
// Red only for blood and the banner (never in the sets).
// ONE long side-on world (SideCam, world units, F14 = ground line), left to right:
//   our camp (torn tents, a campfire, olive pennants) -> our STAKE LINE (sharpened logs) -> the muddy field (fireball craters,
//   arrows stuck in the mud, a broken cart) -> the CASTLE in cross-section: the curtain wall (stone, battlements on top, the
//   GATE tunnel through its base with a wooden gate on its outer mouth) -> the courtyard (cobbles, the enemy catapult) ->
//   the KEEP (a tall square tower, an outside stair to its door, battlements; the banner is planted on its top at sunrise).
//   Behind it all (far layer): the castle's elevation silhouette, towers and wall fires, so the section reads as one big castle.
// Props: Catapult14 (enemy, ~4 m), Fireball14 (a burning boulder in flight), Ram14 (our covered battering ram, ~5 m),
//   Ladder14 (a siege ladder, ~8 m), Volley14 (an arrow storm), Stakes14.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { Light, Vignette, ink } from "./day01-sets";
import { MotivatedLight } from "./lighting";
import { Smoke as FireSmoke } from "./day05-sets";
import { SideCam } from "./day10-sets";
import { Lit10 } from "./day10-keys";
import { Rain13, Blast13, FIRE13, COLD13, SUN13 } from "./day13-sets";
import { Flag13 } from "./day13-cast";
import { Horse14, Commander14, Knight14, Black14, Sword14, Shield14, Spear14, RIDE14, REINS_B, SWORD_UP, GUARD_F, SHIELD_B, SPEAR_F, SPEAR_B } from "./day14-cast";
import { FLAG_F, FLAG_B } from "./day13-cast";

type P = { f?: number; id?: string; dawn?: number };
type Pt = [number, number];
const INK = "#121416";
const Grad: React.FC<{ id: string; stops: [number, string, number?][]; x2?: number; y2?: number }> = ({ id, stops, x2 = 0, y2 = 1 }) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</linearGradient>
);
const blob = (r: () => number, rx: number, ry: number, n = 9, j = 0.3) => {
  const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 - j + r() * j * 2; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; });
  return pts.map((p, i) => { const q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return `${i ? "" : `M${((p[0] + pts[n - 1][0]) / 2).toFixed(1)},${((p[1] + pts[n - 1][1]) / 2).toFixed(1)} `}Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${m[0].toFixed(1)},${m[1].toFixed(1)}`; }).join(" ") + " Z";
};
const Smoke: React.FC<React.ComponentProps<typeof FireSmoke>> = (p) => <g style={{ filter: "saturate(0.2)" }}><FireSmoke {...p} /></g>;
const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
const skyStops = (d: number): [number, string][] => [[0, mix("#0b111b", "#3b4a66", d)], [0.4, mix("#1d2738", "#8a6a62", d)], [0.56, mix("#3b4356", "#e08a54", d)], [0.64, mix("#6a5450", "#ffcf86", d)]];
/** an outlined coloured line (ink under, colour on top) */
const OL: React.FC<{ d: string; c: string; w: number; o?: number }> = ({ d, c, w, o = 4 }) => <g><path d={d} stroke={INK} strokeWidth={w + 2 * o} fill="none" strokeLinecap="round" /><path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" /></g>;
const STONE = "#5d6066", STONE_D = "#45484e", STONE_L = "#74777d", WOOD = "#6b5236", WOOD_D = "#4a3826";

/* ================= world layout ================= */
export const F14 = 1500;
export const CAMP_X0 = -1500, STAKES_X = 0, CART_X = 1500, WALL_X0 = 3000, WALL_X1 = 3520, WALL_H = 2300, GATE_H = 640;
export const KEEP_X0 = 5000, KEEP_X1 = 5800, KEEP_H = 3400, TOP_X14 = 5400, CATA_X = 4150, STAIR_X0 = 4450, DOOR_Y = F14 - 1300;
export const WALL_TOP = F14 - WALL_H, KEEP_TOP = F14 - KEEP_H;
const FX0 = -8000, FX1 = 13000, FY0 = -13000, FY1 = 9000;
/** the ground line: our side is soft mud with a little roll; inside the castle the courtyard is flat */
export const ground14 = (x: number) => x > WALL_X0 && x < KEEP_X1 + 400 ? F14 : F14 + 12 * Math.sin(x * 0.004) + (x < STAKES_X - 300 ? -10 : 0);
/** the outside stair up the keep's left face: from the courtyard (STAIR_X0) to the keep door */
export const stairY = (x: number) => x <= STAIR_X0 ? F14 : x >= KEEP_X0 ? DOOR_Y : F14 - ((x - STAIR_X0) / (KEEP_X0 - STAIR_X0)) * (F14 - DOOR_Y);

/* ================= props ================= */
/** Day 14 fire: layered tongues (dark-red rim -> orange -> yellow core -> a white-hot base), each swaying and flickering on its
 *  own beat, licks that tear off the tips and rise away, embers drifting up, and a soft glow. (x, y) = the LEFT end of the base;
 *  w, h = the size of the fire; f = time in 30 fps frames. */
export const Fire14: React.FC<{ x: number; y: number; w: number; h: number; f: number; seed?: number; embers?: number; glow?: number; peak?: number }> = ({ x, y, w, h, f, seed = 1, embers = 1, glow = 1, peak = 0 }) => {
  /** peak > 0: the base rises to a roof ridge in the middle (px), so the fire burns along a roof instead of a flat line */
  const by = (u: number) => y - peak * (1 - Math.abs(2 * u - 1));
  const r = rng(seed * 7 + 3), n = Math.max(3, Math.round(w / 38));
  const T = Array.from({ length: n }, (_, i) => ({ u: (i + 0.5) / n + (r() - 0.5) * 0.4 / n, hk: 0.55 + 0.45 * r(), ph: r() * 6.28, sp: 0.8 + r() * 0.6 }));
  const tongue = (cx: number, hh: number, ww: number, sway: number, y0: number) => `M${cx - ww / 2},${y0 + 8} C${cx - ww * 0.62},${y0 - hh * 0.45} ${cx + sway - ww * 0.22},${y0 - hh * 0.7} ${cx + sway},${y0 - hh} C${cx + sway + ww * 0.16},${y0 - hh * 0.68} ${cx + ww * 0.6},${y0 - hh * 0.42} ${cx + ww / 2},${y0 + 8} Z`;
  const layer = (k: number, kh: number, fill: string, stroke?: string) => T.map((t, i) => {
    const env = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, t.u)));
    const fl = 0.78 + 0.16 * Math.sin(f * 0.42 * t.sp + t.ph) + 0.08 * Math.sin(f * 1.13 * t.sp + t.ph * 2);
    const hh = h * t.hk * env * fl * kh, ww = (w / n) * 1.9 * k, sway = Math.sin(f * 0.21 * t.sp + t.ph) * ww * 0.45 + Math.sin(f * 0.07 + t.ph) * ww * 0.2;
    return <path key={`${fill}${i}`} d={tongue(x + t.u * w, hh, ww, sway, by(t.u))} fill={fill} stroke={stroke} strokeWidth={stroke ? 3 : 0} strokeLinejoin="round" />;
  });
  const licks = Array.from({ length: Math.max(2, Math.round(n * 0.8)) }, (_, i) => { const u = ((f * (0.022 + r() * 0.012) + r()) % 1), cx = x + (0.15 + r() * 0.7) * w + Math.sin(f * 0.2 + i) * w * 0.06, sz = (w / n) * (1 - u) * 0.9, cy = by((cx - x) / w) - h * (0.55 + 0.75 * u);
    return sz > 1 ? <path key={i} d={`M${cx - sz / 2},${cy} Q${cx},${cy - sz * 2.4} ${cx + sz / 2},${cy} Q${cx},${cy + sz * 0.5} ${cx - sz / 2},${cy} Z`} fill={u < 0.5 ? "#ff8a2a" : "#e2501c"} opacity={1 - u} /> : null; });
  const em = Array.from({ length: Math.round(10 * embers * Math.max(1, w / 160)) }, (_, i) => { const u = ((f * (0.012 + r() * 0.014) + r()) % 1), ex = x + r() * w + Math.sin(f * 0.09 + i * 1.7) * 40 * u + 60 * u, ey = y - peak - h * 0.4 - u * h * 2.4;
    return <circle key={i} cx={ex} cy={ey} r={2 + r() * 3.5 * (1 - u)} fill={r() < 0.5 ? "#ffd27a" : "#ff9a40"} opacity={(1 - u) * (0.5 + 0.5 * Math.sin(f * 0.8 + i))} />; });
  const gid = `f14g${seed}${Math.round(x)}${Math.round(y)}`.replace(/-/g, "m");
  return (
    <g>
      {glow > 0 && <g><defs><radialGradient id={gid}><stop offset="0" stopColor="#ffb05a" stopOpacity={0.55 * glow} /><stop offset="0.5" stopColor="#ff7a2a" stopOpacity={0.2 * glow} /><stop offset="1" stopColor="#ff7a2a" stopOpacity={0} /></radialGradient></defs>
        <ellipse cx={x + w / 2} cy={y - peak * 0.6 - h * 0.4} rx={w * 1.1 + h * 0.4} ry={h * 1.1 + peak * 0.5} fill={`url(#${gid})`} style={{ mixBlendMode: "screen" }} opacity={0.85 + 0.15 * Math.sin(f * 0.5 + seed)} /></g>}
      {licks}
      <g>{layer(1, 1, "#d23a18", "#6e1a0c")}</g>
      <g>{layer(0.74, 0.78, "#ff7a1e")}</g>
      <g>{layer(0.46, 0.52, "#ffc246")}</g>
      <g>{layer(0.24, 0.26, "#fff0b8")}</g>
      {em}
    </g>
  );
};
/** a stake line: sharpened logs dug in, pointing at the enemy (right) */
export const Stakes14: React.FC<{ x: number; y: number; n?: number; seed?: number }> = ({ x, y, n = 6, seed = 4 }) => {
  const r = rng(seed);
  return <g>{Array.from({ length: n }).map((_, i) => { const xx = x + (i - n / 2) * 90 + (r() - 0.5) * 30, a = -34 - r() * 10, l = 420 + r() * 120;
    return <g key={i} transform={`translate(${xx} ${y + 8}) rotate(${a})`}><path d={`M0,-14 L${l - 60},-16 L${l},0 L${l - 60},16 L0,14 Z`} fill={i % 2 ? WOOD : "#5e4830"} {...ink(5)} /><path d={`M${l - 60},-16 L${l},0 L${l - 60},16 Z`} fill="#b59a72" {...ink(3)} /><path d={`M20,-4 L${l - 80},-6`} stroke={WOOD_D} strokeWidth={3} opacity={0.6} /></g>; })}
    <path d={`M${x - n * 50},${y + 10} L${x + n * 50},${y + 10}`} stroke="#2a2520" strokeWidth={30} strokeLinecap="round" /></g>;
};
/** a torn canvas tent (A-frame side-on), ~3 m long */
const Tent: React.FC<{ x: number; y: number; s?: number; torn?: boolean; c?: string; stripe?: string }> = ({ x, y, s = 1, torn, c = "#8d8470", stripe }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-560,30 L0,-620 L560,30" fill="none" stroke="#c9bfa8" strokeWidth={3} opacity={0.6} />
    <path d="M-420,0 L0,-620 L420,0 Z" fill={c} {...ink(6)} />
    {stripe && [-260, -90, 90, 260].map((sx, i) => <path key={i} d={`M${sx * 0.06},-600 L${sx - 40},0 L${sx + 40},0 L${sx * 0.06 + 6},-600 Z`} fill={stripe} opacity={0.85} />)}
    <path d="M-420,0 L0,-620 L420,0 Z" fill="none" {...ink(6)} /><path d="M-420,0 Q-210,-30 0,-20 Q210,-30 420,0" fill="none" stroke={INK} strokeWidth={4} opacity={0.4} /><path d="M0,-620 L0,0" stroke={INK} strokeWidth={4} opacity={0.6} />
    <path d="M-120,0 L0,-180 L120,0 Z" fill="#1a1712" {...ink(4)} />
    {torn && <path d="M140,-300 L240,-250 L200,-170 L260,-120 L150,-150 Z" fill="#14120e" {...ink(3)} />}
    <OL d="M0,-620 L0,-700" c={WOOD} w={14} o={4} /><path d="M-420,0 L-520,40 M420,0 L520,40" stroke="#c9bfa8" strokeWidth={3} opacity={0.7} />
  </g>
);
/** a pennant pole with an OLIVE pennant (not red: red is only the banner) */
const Pennant: React.FC<{ x: number; y: number; f: number; c?: string }> = ({ x, y, f, c = "#5a6349" }) => {
  const w = Math.sin(f * 0.25) * 14;
  return <g><rect x={x - 6} y={y - 900} width={12} height={900} rx={4} fill={WOOD} {...ink(4)} /><path d={`M${x + 6},${y - 890} Q${x + 120},${y - 870 + w} ${x + 240},${y - 840 + w * 1.4} Q${x + 120},${y - 820 + w} ${x + 6},${y - 790} Z`} fill={c} {...ink(4)} /></g>;
};
/** a broken supply cart lying on its side-ish (one wheel off) */
const Cart: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform="rotate(-9)"><rect x={-360} y={-300} width={620} height={150} fill={WOOD} {...ink(6)} />{[-280, -160, -40, 80, 200].map((px) => <path key={px} d={`M${px},-300 L${px},-150`} stroke={WOOD_D} strokeWidth={5} />)}
      <OL d="M260,-230 L520,-200" c={WOOD} w={22} o={5} /></g>
    <g><circle cx={-200} cy={-120} r={120} fill="none" stroke={INK} strokeWidth={30} /><circle cx={-200} cy={-120} r={120} fill="none" stroke={WOOD} strokeWidth={18} />{[0, 45, 90, 135].map((a) => <path key={a} d={`M${-200 + 118 * Math.cos(a * Math.PI / 180)},${-120 + 118 * Math.sin(a * Math.PI / 180)} L${-200 - 118 * Math.cos(a * Math.PI / 180)},${-120 - 118 * Math.sin(a * Math.PI / 180)}`} stroke={WOOD_D} strokeWidth={10} />)}</g>
    <g transform="translate(320 -12) scale(1 0.32)"><circle r={120} fill="none" stroke={INK} strokeWidth={30} /><circle r={120} fill="none" stroke={WOOD} strokeWidth={18} /></g>
  </g>
);
/** arrows stuck in the mud across a stretch of ground */
const StuckArrows: React.FC<{ x0: number; x1: number; n: number; seed: number; skip?: (x: number) => boolean }> = ({ x0, x1, n, seed, skip }) => {
  const r = rng(seed);
  return <g>{Array.from({ length: n }).map((_, i) => { const x = x0 + r() * (x1 - x0), a = -60 - r() * 25, l = 150 + r() * 60;
    return skip?.(x) ? null : <g key={i} transform={`translate(${x} ${ground14(x) + 6}) rotate(${a})`}><path d={`M0,0 L${l},0`} stroke={INK} strokeWidth={8} strokeLinecap="round" /><path d={`M0,0 L${l},0`} stroke="#7a6248" strokeWidth={4} strokeLinecap="round" /><path d={`M${l - 34},0 l20,-12 l14,0 l-10,12 l10,12 l-14,0 Z`} fill="#d8d2c4" stroke={INK} strokeWidth={2} /></g>; })}</g>;
};
/** the enemy catapult (a mangonel), facing LEFT (throws at us). arm: 0 = cocked back (bucket right, low), 1 = thrown (arm up-left).
 *  load = a fireball in the bucket. (x, y) = ground, s 1 ~ real (4 m long) */
export const CATA_PIVOT: Pt = [0, -560];
export const Catapult14: React.FC<{ x: number; y: number; s?: number; arm?: number; load?: boolean; f?: number }> = ({ x, y, s = 1, arm = 0, load = true, f = 0 }) => {
  const deg = 20 - 140 * arm;   // the arm (drawn pointing right) swings from down-right (cocked, +20) over the top to up-left (-120, thrown)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-560} y={-170} width={1120} height={70} fill={WOOD_D} {...ink(6)} />
      {[-420, 420].map((wx) => <g key={wx}><circle cx={wx} cy={-100} r={100} fill="#3a2c1e" {...ink(6)} /><circle cx={wx} cy={-100} r={26} fill={INK} /></g>)}
      <path d="M-260,-170 L0,-600 L260,-170" fill="none" stroke={INK} strokeWidth={46} strokeLinejoin="round" /><path d="M-260,-170 L0,-600 L260,-170" fill="none" stroke={WOOD} strokeWidth={32} strokeLinejoin="round" />
      <path d="M-160,-330 L160,-330" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M-160,-330 L160,-330" stroke={WOOD} strokeWidth={20} strokeLinecap="round" />
      {/* the rope bundle (torsion) at the pivot */}
      <circle cx={0} cy={-560} r={54} fill="#8a7a5a" {...ink(5)} />{[-30, 0, 30].map((k) => <path key={k} d={`M${k - 20},-600 L${k + 20},-520`} stroke="#5c4f38" strokeWidth={5} />)}
      <g transform={`rotate(${deg} 0 -560)`}>
        <path d="M0,-560 L640,-560" stroke={INK} strokeWidth={44} strokeLinecap="round" /><path d="M0,-560 L640,-560" stroke="#7a5e3e" strokeWidth={28} strokeLinecap="round" />
        <path d="M600,-600 Q680,-640 720,-560 Q680,-500 600,-520 Z" fill="#4a3826" {...ink(5)} />
        {load && <g transform="translate(662 -590)"><Fireball14 x={0} y={0} s={0.8} f={f} trail={0} /></g>}
      </g>
    </g>
  );
};
/** a burning boulder (~0.8 m): rock core, wrapped flames that stream back along `dir` (deg, direction of travel), a smoke trail */
export const Fireball14: React.FC<{ x: number; y: number; s?: number; f?: number; dir?: number; trail?: number }> = ({ x, y, s = 1, f = 0, dir = 180, trail = 1 }) => {
  const fl = (k: number) => 1 + 0.12 * Math.sin(f * 0.9 + k * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`rotate(${dir + 180})`}>
        {trail > 0 && <g opacity={0.8 * trail}>{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={140 + k * 150} cy={Math.sin(f * 0.3 + k) * 20} r={70 + k * 26} fill="#3a3632" opacity={0.55 - k * 0.09} />)}
          <path d={`M0,-90 Q${260 * fl(1)},-70 ${420 * trail * fl(2)},0 Q${260 * fl(3)},70 0,90 Z`} fill="#ff7a2a" opacity={0.9} /><path d={`M0,-60 Q${180 * fl(2)},-40 ${280 * trail * fl(1)},0 Q${180 * fl(3)},40 0,60 Z`} fill="#ffc24a" /></g>}
      </g>
      <circle r={120 * fl(0)} fill="#ff8a32" opacity={0.85} />
      <path d={blob(rng(7), 90, 82)} fill="#3a3430" {...ink(5)} /><path d="M-40,-40 Q-10,-60 30,-44" stroke="#ffb35a" strokeWidth={10} fill="none" strokeLinecap="round" />
      <circle r={70} fill="#ffd27a" opacity={0.45} />
    </g>
  );
};
/** the fireball's landing: a Day 13 blast, hotter, with burning debris left on the ground */
export const FireHit14: React.FC<{ x: number; y: number; k: number; s?: number; id: string; seed?: number }> = ({ x, y, k, s = 1, id, seed = 2 }) => (
  <g><Blast13 x={x} y={y} k={k} s={s} id={id} seed={seed} />{k > 0.15 && <g opacity={Math.min(1, (k - 0.15) * 4)}><Fire14 x={x - 120 * s} y={y} w={240 * s} h={160 * s} f={k * 90} seed={seed} /></g>}</g>
);
/** our covered battering ram (~5 m): a plank roof shed on four wheels, the iron-capped log hanging inside on chains.
 *  swing = log swing (-1 back .. 1 forward); (x, y) = ground under its middle; facing right */
export const Ram14: React.FC<{ x: number; y: number; s?: number; swing?: number; f?: number }> = ({ x, y, s = 1, swing = 0, f = 0 }) => {
  const sw = swing * 90;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the log on its chains (under the roof) */}
      <path d={`M-200,-560 L${-200 + sw},-360 M200,-560 L${200 + sw},-360`} stroke="#2c2f33" strokeWidth={8} strokeDasharray="14 8" />
      <path d={`M${-620 + sw},-360 L${760 + sw},-360`} stroke={INK} strokeWidth={84} strokeLinecap="round" /><path d={`M${-620 + sw},-360 L${760 + sw},-360`} stroke="#6b4e32" strokeWidth={66} strokeLinecap="round" />
      <path d={`M${700 + sw},-404 L${820 + sw},-390 Q${850 + sw},-360 ${820 + sw},-330 L${700 + sw},-316 Z`} fill="#6e767e" {...ink(5)} />
      {/* frame posts + the sloped plank roof covered in wet hides */}
      {[-560, 560].map((px) => <rect key={px} x={px - 18} y={-620} width={36} height={500} fill={WOOD_D} {...ink(5)} />)}
      <path d="M-700,-560 L0,-760 L700,-560 L640,-520 L0,-700 L-640,-520 Z" fill="#5e4830" {...ink(6)} />
      <path d="M-640,-570 Q-300,-690 0,-720 Q300,-690 640,-570 L600,-540 Q300,-640 0,-670 Q-300,-640 -600,-540 Z" fill="#6e5a44" opacity={0.9} />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${-560 + i * 140},${-600 - (i < 5 ? i : 8 - i) * 30} l0,40`} stroke={INK} strokeWidth={4} opacity={0.5} />)}
      <rect x={-640} y={-140} width={1280} height={40} fill={WOOD_D} {...ink(5)} />
      {[-480, -160, 160, 480].map((wx) => <g key={wx}><circle cx={wx} cy={-80} r={80} fill="#3a2c1e" {...ink(6)} /><path d={`M${wx},-80 L${wx + 70 * Math.cos(f * 0.2)},${-80 + 70 * Math.sin(f * 0.2)}`} stroke={INK} strokeWidth={10} /></g>)}
    </g>
  );
};
/** a siege ladder from a foot point to a top point (two rails + rungs) */
export const Ladder14: React.FC<{ a: Pt; b: Pt; w?: number }> = ({ a, b, w = 90 }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * w / 2, ny = dx / L * w / 2, n = Math.floor(L / 120);
  return <g>{[1, -1].map((k) => <g key={k}><path d={`M${a[0] + nx * k},${a[1] + ny * k} L${b[0] + nx * k},${b[1] + ny * k}`} stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d={`M${a[0] + nx * k},${a[1] + ny * k} L${b[0] + nx * k},${b[1] + ny * k}`} stroke="#7a5e3e" strokeWidth={16} strokeLinecap="round" /></g>)}
    {Array.from({ length: n }).map((_, i) => { const u = (i + 0.5) / n, px = a[0] + dx * u, py = a[1] + dy * u; return <OL key={i} d={`M${px + nx},${py + ny} L${px - nx},${py - ny}`} c="#7a5e3e" w={12} o={3} />; })}</g>;
};
/** an arrow storm: n arrows flying from around `a` to around `b`, k 0..1 = progress along the arc */
export const Volley14: React.FC<{ a: Pt; b: Pt; k: number; n?: number; seed?: number; arc?: number }> = ({ a, b, k, n = 40, seed = 3, arc = 900 }) => {
  if (k <= 0 || k >= 1) return null;
  const r = rng(seed);
  return <g>{Array.from({ length: n }).map((_, i) => {
    const ox = (r() - 0.5) * 700, oy = (r() - 0.5) * 300, kk = Math.max(0, Math.min(1, k * 1.15 - r() * 0.15));
    const px = a[0] + ox * 0.3 + (b[0] + ox - a[0]) * kk, py = a[1] + oy * 0.3 + (b[1] + oy - a[1]) * kk - arc * 4 * kk * (1 - kk);
    const vx = b[0] - a[0], vy = (b[1] - a[1]) - arc * 4 * (1 - 2 * kk), ang = Math.atan2(vy, vx) * 180 / Math.PI;
    return <g key={i} transform={`translate(${px} ${py}) rotate(${ang})`}><path d="M-170,0 L0,0" stroke={INK} strokeWidth={7} strokeLinecap="round" /><path d="M-170,0 L0,0" stroke="#7a6248" strokeWidth={3.5} /><path d="M0,0 l-22,-9 l0,18 Z" fill="#9aa3ac" stroke={INK} strokeWidth={2} /><path d="M-170,0 l-20,-12 l14,12 l-14,12 Z" fill="#d8d2c4" stroke={INK} strokeWidth={1.6} /></g>; })}</g>;
};
/** a stone block face: fill + a running-bond course pattern clipped inside a rectangle */
const Stones: React.FC<{ id: string; x: number; y: number; w: number; h: number; c?: string; cw?: number; ch?: number; seed?: number }> = ({ id, x, y, w, h, c = STONE, cw = 150, ch = 80, seed = 1 }) => {
  const r = rng(seed), rows = Math.ceil(h / ch);
  return <g><defs><clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath></defs><rect x={x} y={y} width={w} height={h} fill={c} {...ink(6)} />
    <g clipPath={`url(#${id})`} stroke="#2a2c30" strokeWidth={3} opacity={0.75}>{Array.from({ length: rows }).map((_, j) => { const yy = y + (j + 1) * ch, off = (j % 2) * cw / 2;
      return <g key={j}><path d={`M${x},${yy} L${x + w},${yy}`} />{Array.from({ length: Math.ceil(w / cw) + 1 }).map((_, i) => <path key={i} d={`M${x + i * cw - off},${yy - ch} L${x + i * cw - off},${yy}`} />)}
        {r() < 0.35 && <rect x={x + r() * w} y={yy - ch + 6} width={cw * 0.7} height={ch - 12} fill={r() < 0.5 ? STONE_D : STONE_L} stroke="none" opacity={0.6} />}</g>; })}</g></g>;
};
/** battlements along a top edge: merlons from x0 to x1 sitting on y */
const Merlons: React.FC<{ x0: number; x1: number; y: number; h?: number; w?: number; gap?: number; c?: string }> = ({ x0, x1, y, h = 180, w = 140, gap = 100, c = STONE }) => (
  <g>{Array.from({ length: Math.floor((x1 - x0 + gap) / (w + gap)) }).map((_, i) => <rect key={i} x={x0 + i * (w + gap)} y={y - h} width={w} height={h + 6} fill={c} {...ink(6)} />)}</g>
);

/** a weapons rack: spears + shields leaning on a frame */
const Rack14: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <OL d="M-200,0 L-200,-300 M200,0 L200,-300 M-230,-280 L230,-280" c={WOOD} w={16} o={4} />
    {[-150, -80, -10, 60, 130].map((sx, i) => <g key={i} transform={`translate(${sx} 0) rotate(${-8 + i * 3})`}><OL d="M0,0 L0,-560" c="#4a3a2a" w={8} o={3} /><path d="M0,-610 L9,-565 L0,-555 L-9,-565 Z" fill="#9aa3ac" {...ink(2)} /></g>)}
    {[-120, 110].map((sx, i) => <g key={i} transform={`translate(${sx} -90) rotate(${i ? 8 : -6}) scale(0.55)`}><path d="M-62,-120 Q0,-138 62,-120 Q64,10 0,130 Q-64,10 -62,-120 Z" fill={i ? "#5a6349" : "#6b5a46"} {...ink(6)} /></g>)}
  </g>
);
const Barrels14: React.FC<{ x: number; y: number; n?: number }> = ({ x, y, n = 3 }) => (
  <g>{Array.from({ length: n }).map((_, i) => { const bx = x + (i % 2 ? 110 : 0) + Math.floor(i / 2) * 230, by = y + 6 - (i === 2 ? 0 : 0);
    return <g key={i} transform={`translate(${bx} ${by})`}><path d="M-70,0 Q-86,-110 -70,-220 L70,-220 Q86,-110 70,0 Z" fill="#6b4e32" {...ink(5)} /><path d="M-80,-60 L80,-60 M-80,-160 L80,-160" stroke="#2c2f33" strokeWidth={10} /></g>; })}</g>
);
/** rows of our men seen in the back, simple silhouettes (helmet, shoulders, a spear or a pennant); dim + a fire rim */
export const ArmyRanks14: React.FC<{ x0: number; x1: number; y: number; s?: number; n: number; seed: number; f?: number; c?: string }> = ({ x0, x1, y, s = 0.8, n, seed, f = 0, c = "#2e3329" }) => {
  const r = rng(seed);
  return <g>{Array.from({ length: n }).map((_, i) => { const x = x0 + (i + r() * 0.6) * (x1 - x0) / n, h = (440 + r() * 60) * s, bob = Math.sin(f * 0.1 + i) * 3, kind = r();
    return <g key={i} transform={`translate(${x} ${y + bob})`}>
      {kind < 0.55 && <OL d={`M${30 * s},${-h + 60 * s} L${40 * s},${-h - 260 * s}`} c="#3a3226" w={6 * s + 2} o={2} />}
      {kind > 0.9 && <g><OL d={`M${30 * s},${-h + 60 * s} L${30 * s},${-h - 400 * s}`} c="#3a3226" w={8 * s + 2} o={2} /><path d={`M${34 * s},${-h - 400 * s} l${150 * s},${30 * s} l${-150 * s},${40 * s} Z`} fill="#5a6349" {...ink(3)} /></g>}
      <path d={`M${-50 * s},0 L${-46 * s},${-h + 120 * s} Q${-40 * s},${-h + 70 * s} 0,${-h + 70 * s} Q${40 * s},${-h + 70 * s} ${46 * s},${-h + 120 * s} L${50 * s},0 Z`} fill={c} {...ink(4)} />
      <circle cx={0} cy={-h + 30 * s} r={46 * s} fill="#c9ced2" {...ink(4)} /><path d={`M${-48 * s},${-h + 30 * s} Q${-44 * s},${-h - 40 * s} 0,${-h - 50 * s} Q${44 * s},${-h - 40 * s} ${48 * s},${-h + 30 * s} Z`} fill="#6c737b" {...ink(4)} />
      {kind > 0.7 && kind <= 0.9 && <path d={`M${-30 * s},${-h + 160 * s} Q0,${-h + 140 * s} ${30 * s},${-h + 160 * s} L${24 * s},${-h + 320 * s} L0,${-h + 360 * s} L${-24 * s},${-h + 320 * s} Z`} fill="#5a6349" {...ink(3)} />}
    </g>; })}</g>;
};
/** the field: dropped shields, swords + broken spears, small burning heaps, puddles holding the fire light */
const FieldLitter14: React.FC<{ f: number; fireO: number; id: string }> = ({ f, fireO, id }) => {
  const r = rng(77);
  return <g>
    {[[420, 120], [1160, 160], [2250, 140], [2780, 110]].map(([x, w], i) => <g key={`p${i}`}><ellipse cx={x} cy={ground14(x) + 40} rx={w} ry={w * 0.13} fill="#3e3c3e" stroke="#16181b" strokeWidth={4} /><path d={`M${x - w * 0.6},${ground14(x) + 38} L${x + w * 0.3},${ground14(x) + 36}`} stroke="#ffa36a" strokeWidth={5} opacity={0.5 * fireO + 0.1} /></g>)}
    {Array.from({ length: 9 }).map((_, i) => { const x = 300 + r() * 2600, a = (r() - 0.5) * 30; return <g key={`s${i}`} transform={`translate(${x} ${ground14(x) + 14}) rotate(${a}) scale(${0.5 + r() * 0.2} 0.32)`}><path d="M-62,-120 Q0,-138 62,-120 Q64,10 0,130 Q-64,10 -62,-120 Z" fill={r() < 0.5 ? "#5a6349" : "#4f4a3e"} {...ink(8)} /></g>; })}
    {Array.from({ length: 8 }).map((_, i) => { const x = 300 + r() * 2600, a = -8 + r() * 16, l = 240 + r() * 200; return <g key={`w${i}`} transform={`translate(${x} ${ground14(x) + 12}) rotate(${a})`}><OL d={`M0,0 L${l},0`} c={i % 2 ? "#4a3a2a" : "#c9d0d6"} w={8} o={3} /></g>; })}
    {[[900, 1], [1750, 0.8], [2450, 0.9]].map(([x, k], i) => <g key={`f${i}`}><Light id={`${id}lf${i}`} x={x} y={ground14(x) - 60} rx={360} ry={180} c={FIRE13} o={0.6 * fireO} /><Fire14 x={x - 60 * k} y={ground14(x) + 6} w={120 * k} h={120 * k} f={f + i * 11} seed={6 + i} /><OL d={`M${x - 90},${ground14(x) + 6} L${x + 80},${ground14(x) - 14}`} c={WOOD_D} w={14} o={4} /></g>)}
  </g>;
};
/** the castle facade, facing us (world units, ground F14): curtain wall with battlements, the gatehouse between two round towers
 *  (arched gate, portcullis + oak doors; gate 0..1: 0 shut, 0.5 cracked, 1 smashed open), a corner tower, the keep rising behind,
 *  dark enemy pennants (NOT red), lit windows, torches at the gate */
export const GATE_X14 = 3900, GATE_W14 = 520, GATE_HH = 900;
export const CastleFacade14: React.FC<{ f: number; id: string; gate?: number; dawn?: number; fireO?: number }> = ({ f, id, gate = 0, dawn = 0, fireO = 1 }) => {
  const wallTop = F14 - 1900, ghTop = F14 - 2300, twTop = F14 - 2800;
  const Tower: React.FC<{ x: number; top: number; w?: number; k: string }> = ({ x, top, w = 440, k }) => (
    <g><defs><linearGradient id={`${id}tw${k}`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.35} /><stop offset="0.35" stopColor="#000" stopOpacity={0} /><stop offset="0.8" stopColor="#000" stopOpacity={0.1} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></linearGradient></defs>
      <Stones id={`${id}ts${k}`} x={x - w / 2} y={top} w={w} h={F14 - top} c={STONE} cw={150} ch={86} seed={k.length + 3} />
      <rect x={x - w / 2} y={top} width={w} height={F14 - top} fill={`url(#${id}tw${k})`} />
      <rect x={x - w / 2 - 30} y={top - 10} width={w + 60} height={50} fill={STONE_L} {...ink(6)} /><Merlons x0={x - w / 2 - 30} x1={x + w / 2 + 30} y={top - 10} w={110} gap={60} c={STONE_L} />
      <path d={`M${x - w / 2 - 50},${top - 190} L${x},${top - 820} L${x + w / 2 + 50},${top - 190} Z`} fill={mix("#2e3644", "#5a4e52", dawn)} {...ink(6)} />
      <path d={`M${x - 40},${top - 640} L${x},${top - 820} L${x + 20},${top - 680}`} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.15} />
      <OL d={`M${x},${top - 820} L${x},${top - 1080}`} c="#2a2420" w={10} o={3} /><path d={`M${x + 4},${top - 1070} Q${x + 110},${top - 1050 + Math.sin(f * 0.2) * 14} ${x + 210},${top - 1020} Q${x + 110},${top - 1000} ${x + 4},${top - 980} Z`} fill="#25282c" {...ink(3)} />
      {[0.3, 0.55, 0.8].map((u) => <rect key={u} x={x - 16} y={top + (F14 - top) * u - 100} width={32} height={130} rx={10} fill="#0d0e10" />)}
      <rect x={x - 26} y={top + 180} width={52} height={90} rx={26} fill="#ffb15a" opacity={0.6 * (1 - 0.7 * dawn)} />
    </g>
  );
  return (
    <g>
      {/* the keep behind the wall */}
      <Stones id={`${id}kp`} x={KEEP_X0} y={KEEP_TOP} w={KEEP_X1 - KEEP_X0} h={KEEP_H} c={STONE_D} cw={170} ch={90} seed={5} />
      <rect x={KEEP_X0 - 40} y={KEEP_TOP - 20} width={KEEP_X1 - KEEP_X0 + 80} height={60} fill={STONE} {...ink(6)} /><Merlons x0={KEEP_X0 - 40} x1={KEEP_X1 + 40} y={KEEP_TOP - 20} c={STONE} />
      {[-3000, -2600, -2200].map((dy, i) => <rect key={dy} x={KEEP_X0 + 160 + i * 200} y={F14 + dy} width={44} height={150} rx={18} fill={i === 1 ? "#ffb15a" : "#0d0e10"} opacity={i === 1 ? 0.6 * (1 - 0.7 * dawn) : 1} />)}
      {/* the curtain wall */}
      <Stones id={`${id}cw`} x={3000} y={wallTop} w={3600} h={1900} c={STONE} cw={170} ch={90} seed={3} />
      <rect x={3000} y={wallTop} width={3600} height={1900} fill="#000" opacity={0.12} />
      <rect x={2980} y={wallTop - 10} width={3640} height={50} fill={STONE_L} {...ink(6)} /><Merlons x0={2980} x1={6620} y={wallTop - 10} w={130} gap={80} c={STONE_L} />
      <path d={`M3000,${F14 - 60} L6600,${F14 - 60}`} stroke="#2a2c30" strokeWidth={30} opacity={0.4} />
      {/* fire scorch + flames on the wall top */}
      {fireO > 0.05 && <g opacity={fireO}><path d={`M4560,${wallTop + 40} q60,200 -20,420 q120,-180 160,-420 Z`} fill="#141210" opacity={0.6} /><path d={`M6080,${wallTop + 40} q60,240 0,380 q100,-160 120,-380 Z`} fill="#141210" opacity={0.6} /></g>}
      {/* the gatehouse block */}
      <Stones id={`${id}gh`} x={GATE_X14 - 440} y={ghTop} w={880} h={F14 - ghTop} c={STONE_L} cw={150} ch={86} seed={8} />
      <rect x={GATE_X14 - 470} y={ghTop - 10} width={940} height={50} fill={STONE} {...ink(6)} /><Merlons x0={GATE_X14 - 470} x1={GATE_X14 + 470} y={ghTop - 10} w={120} gap={70} c={STONE} />
      {/* the gate arch: dark passage, oak doors, the portcullis grid above */}
      <path d={`M${GATE_X14 - GATE_W14 / 2},${F14} L${GATE_X14 - GATE_W14 / 2},${F14 - GATE_HH + 240} Q${GATE_X14},${F14 - GATE_HH - 80} ${GATE_X14 + GATE_W14 / 2},${F14 - GATE_HH + 240} L${GATE_X14 + GATE_W14 / 2},${F14} Z`} fill="#0f0d0b" {...ink(7)} />
      {gate >= 1 && <g><Light id={`${id}gl`} x={GATE_X14} y={F14 - 300} rx={300} ry={300} c={FIRE13} o={0.8} /></g>}
      {gate < 1 ? <g>
        {[-1, 1].map((sd) => <g key={sd} transform={`translate(${GATE_X14 + sd * GATE_W14 / 4} ${F14}) scale(${1 - gate * 0.25 * (sd > 0 ? 1 : 0.6)} 1) translate(${-GATE_X14 - sd * GATE_W14 / 4} ${-F14})`}>
          <path d={`M${GATE_X14 + (sd < 0 ? -GATE_W14 / 2 + 14 : 0)},${F14} L${GATE_X14 + (sd < 0 ? -GATE_W14 / 2 + 14 : 0)},${F14 - GATE_HH + 250} Q${GATE_X14 + sd * GATE_W14 / 4},${F14 - GATE_HH + 60} ${GATE_X14 + (sd < 0 ? 0 : GATE_W14 / 2 - 14)},${F14 - GATE_HH + 250} L${GATE_X14 + (sd < 0 ? 0 : GATE_W14 / 2 - 14)},${F14} Z`} fill={WOOD} {...ink(5)} />
          {[0.2, 0.5, 0.8].map((u) => <rect key={u} x={GATE_X14 + (sd < 0 ? -GATE_W14 / 2 + 14 : 0)} y={F14 - (GATE_HH - 260) * u - 14} width={GATE_W14 / 2 - 14} height={28} fill="#2c2f33" {...ink(3)} />)}
          {Array.from({ length: 3 }).map((_, k) => <path key={k} d={`M${GATE_X14 + sd * (40 + k * 70)},${F14} L${GATE_X14 + sd * (40 + k * 70)},${F14 - GATE_HH + 300}`} stroke={WOOD_D} strokeWidth={4} />)}
        </g>)}
        {gate > 0 && <path d={`M${GATE_X14 - 30},${F14 - 560} L${GATE_X14 + 40},${F14 - 470} L${GATE_X14 - 10},${F14 - 400} L${GATE_X14 + 60},${F14 - 300}`} stroke="#e8d9b4" strokeWidth={8} fill="none" opacity={gate} />}
      </g> : <g>
        <path d={`M${GATE_X14 - 260},${F14} L${GATE_X14 - 120},${F14 - 420} L${GATE_X14 - 70},${F14 - 400} L${GATE_X14 - 200},${F14 + 10} Z`} fill={WOOD} {...ink(5)} />
        <path d={`M${GATE_X14 + 250},${F14} L${GATE_X14 + 150},${F14 - 360} L${GATE_X14 + 200},${F14 - 380} L${GATE_X14 + 300},${F14 - 10} Z`} fill={WOOD_D} {...ink(5)} />
        <path d={`M${GATE_X14 - 200},${F14 + 10} L${GATE_X14 + 120},${F14 - 30} L${GATE_X14 + 130},${F14 + 10} Z`} fill={WOOD} {...ink(4)} />
      </g>}
      <g>{Array.from({ length: 6 }).map((_, k) => <OL key={k} d={`M${GATE_X14 - GATE_W14 / 2 + 40 + k * 88},${F14 - GATE_HH + 120} L${GATE_X14 - GATE_W14 / 2 + 40 + k * 88},${F14 - GATE_HH + 40 + (gate >= 1 ? -40 : 140)}`} c="#2a2d31" w={12} o={3} />)}</g>
      {/* torches either side of the gate */}
      {[-1, 1].map((sd) => { const tx = GATE_X14 + sd * (GATE_W14 / 2 + 90); return <g key={sd}><Light id={`${id}to${sd}`} x={tx} y={F14 - 900} rx={260} ry={260} c={FIRE13} o={0.8} /><OL d={`M${tx},${F14 - 760} L${tx},${F14 - 860}`} c="#3a2c1e" w={14} o={4} /><Fire14 x={tx - 30} y={F14 - 860} w={60} h={90} f={f + sd * 7} seed={9 + sd} /></g>; })}
      {/* the round towers flanking the gate + a corner tower */}
      <Tower x={GATE_X14 - 640} top={twTop} k="a" /><Tower x={GATE_X14 + 640} top={twTop - 80} k="bb" /><Tower x={6500} top={twTop + 200} w={400} k="ccc" />
    </g>
  );
};

/* ================= the world ================= */
export const SetWorld14: React.FC<P & { layer?: "far" | "near" | "all"; gate?: number; fires?: number; army?: number }> = ({ f = 0, id = "w14", dawn = 0, layer = "all", gate = 0, fires = 1, army = 1 }) => {
  const far = layer !== "near", near = layer !== "far";
  const xs = Array.from({ length: 500 }, (_, i) => FX0 + (i / 499) * (FX1 - FX0));
  const gd = `M${FX0},${FY1} ` + xs.map((x) => `L${x.toFixed(0)},${ground14(x).toFixed(1)}`).join(" ") + ` L${FX1},${FY1} Z`;
  const sunY = 300 - 500 * dawn, fireO = fires * (1 - 0.6 * dawn);
  const skip = (x: number) => x > WALL_X0 - 60 || Math.abs(x - CART_X) < 400 || Math.abs(x - STAKES_X) < 300;
  return (
    <g>
      <defs><Grad id={`${id}sk`} stops={skyStops(dawn)} /><Grad id={`${id}gr`} stops={[[0, mix("#46403a", "#6a5848", dawn)], [0.15, mix("#36322d", "#4e4236", dawn)], [1, "#17150f"]]} />
        <filter id={`${id}mud`} x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={3} seed={9} /><feDiffuseLighting surfaceScale={6} lightingColor="#ffffff"><feDistantLight azimuth={225} elevation={36} /></feDiffuseLighting></filter></defs>
      {far && <g>
        <rect x={FX0} y={FY0} width={FX1 - FX0} height={FY1 - FY0} fill={`url(#${id}sk)`} />
        {dawn > 0 && <g opacity={dawn}><Light id={`${id}sun`} x={6500} y={sunY} rx={2600} ry={1100} c={SUN13} o={0.85} /><circle cx={6500} cy={sunY} r={200} fill="#fff1c4" /></g>}
        {/* distant hills */}
        <path d={`M${FX0},1250 Q-2000,1050 0,1180 Q1500,1080 2600,1140 Q4400,1000 6400,1100 Q8000,1160 ${FX1},1080 L${FX1},2600 L${FX0},2600 Z`} fill={mix("#161b25", "#4a3e3a", dawn)} />
        {/* far towers of the castle town beyond, dim */}
        <g fill={mix("#1c222c", "#4e423e", dawn)} stroke={mix("#12161c", "#3a302c", dawn)} strokeWidth={6}>
          {[[6900, 1500], [7600, 2100], [8300, 1700]].map(([tx, th], i) => <g key={i}><rect x={tx - 200} y={F14 - th} width={400} height={th} /><path d={`M${tx - 250},${F14 - th} L${tx},${F14 - th - 520} L${tx + 250},${F14 - th} Z`} /></g>)}
          <rect x={6600} y={F14 - 1100} width={2400} height={1100} />
        </g>
        {/* fires on the walls + our burning camp; smoke columns */}
        {[[-1100, 1300, 700], [1300, 1260, 460], [3900, F14 - 2400, 700], [6300, F14 - 2000, 520], [2200, 1300, 420], [-300, 1320, 380]].map(([x, y, w], i) => <g key={i}><Light id={`${id}fg${i}`} x={x} y={y} rx={w} ry={w * 0.5} c={FIRE13} o={0.75 * fireO} /><Smoke f={f + i * 40} x={x} y={y} id={`${id}s${i}`} s={3.2} o={0.55 * (1 - 0.85 * dawn)} seed={2 + i * 4} /></g>)}
        {fireO > 0.05 && [[4700, F14 - 1940], [6200, F14 - 1940]].map(([x, y], i) => <g key={i} opacity={fireO}><Fire14 x={x - 150} y={y} w={300} h={300} f={f + i * 17} seed={4 + i} /></g>)}
      </g>}
      {near && <g>
        <path d={gd} fill={`url(#${id}gr)`} {...ink(6)} /><path d={gd} filter={`url(#${id}mud)`} style={{ mixBlendMode: "overlay" }} opacity={0.3} />
        {/* our camp */}
        <Tent x={-2300} y={ground14(-2300) + 6} s={1.1} c="#7f7764" stripe="#5a6349" /><Tent x={-1700} y={ground14(-1700) + 6} s={1.05} c="#8d8470" /><Tent x={-1050} y={ground14(-1050) + 6} torn stripe="#6b5a46" /><Tent x={-520} y={ground14(-520) + 6} s={0.8} c="#958b75" torn />
        <Rack14 x={-1380} y={ground14(-1380)} /><Barrels14 x={-640} y={ground14(-640)} /><Barrels14 x={-1950} y={ground14(-1950)} n={2} />
        <Pennant x={-1350} y={ground14(-1350)} f={f} /><Pennant x={-760} y={ground14(-760)} f={f + 9} c="#7a6a48" /><Pennant x={-260} y={ground14(-260)} f={f + 4} />
        <g><Fire14 x={-930} y={ground14(-860)} w={140} h={170} f={f} seed={3} /><OL d="M-940,1508 L-780,1490 M-930,1492 L-790,1510" c={WOOD_D} w={16} o={4} /></g>
        <Stakes14 x={STAKES_X - 60} y={ground14(STAKES_X)} n={7} seed={8} /><Stakes14 x={STAKES_X + 120} y={ground14(STAKES_X) + 30} n={7} />
        {/* the field: fireball craters, arrows in the mud, the broken cart */}
        {[700, 1950, 2550].map((x, i) => <g key={i}><ellipse cx={x} cy={ground14(x) + 10} rx={170 + i * 20} ry={26} fill="#1c1a17" stroke={INK} strokeWidth={4} /><ellipse cx={x} cy={ground14(x) + 6} rx={90} ry={12} fill="#ff8a3a" opacity={0.18 * fireO} /></g>)}
        <Cart x={CART_X} y={ground14(CART_X) + 6} />
        <StuckArrows x0={300} x1={2900} n={46} seed={11} skip={skip} />
        {/* our army's back ranks (behind the camp + following the charge) */}
        {army > 0 && <g opacity={army}><ArmyRanks14 x0={-2600} x1={-300} y={ground14(-1200) - 40} s={0.72} n={30} seed={21} f={f} /><ArmyRanks14 x0={-2300} x1={-200} y={ground14(-1000) - 10} s={0.86} n={22} seed={23} f={f} /></g>}
        {/* the field litter: dropped shields, swords, broken spears, small fires, puddles */}
        <FieldLitter14 f={f} fireO={fireO} id={id} />
        {/* the castle */}
        <CastleFacade14 f={f} id={id} gate={gate} dawn={dawn} fireO={fireO} />
        <RubbleP seed={52} x0={-2400} x1={2900} y0={F14 + 30} y1={F14 + 1700} n={620} />
      </g>}
    </g>
  );
};
const RubbleP: React.FC<{ seed: number; x0: number; x1: number; y0: number; y1: number; n: number }> = ({ seed, x0, x1, y0, y1, n }) => {
  const r = rng(seed);
  return <g>{Array.from({ length: n }).map((_, i) => { const v = r() ** 2.2, x = x0 + r() * (x1 - x0), y = y0 + v * (y1 - y0), k = 6 + 64 * v ** 1.2, o = 0.3 + 0.7 * v, d = blob(r, k, k * (0.45 + 0.2 * v)), c = r() < 0.5 ? "#3d3a36" : "#514c45";
    return <path key={i} transform={`translate(${x} ${y})`} d={d} fill={c} stroke={INK} strokeWidth={1 + 3 * v} opacity={o} />; })}</g>;
};

/* ================= front-on sets (screen units, 1080 x 1920; a person ~300 px at s 0.62) ================= */
export const GF_GROUND = 1560, GF_TOP = 300, GF_GX = 540, GF_GW = 560, GF_GH = 780;
export const GF_LADDERS: [Pt, Pt][] = [[[200, GF_GROUND], [282, GF_TOP - 40]], [[880, GF_GROUND], [800, GF_TOP - 40]]];
/** the castle wall seen straight on: stone face filling the frame, the gate in the middle (gate 0..1), round towers at the
 *  edges, battlements on top (black knights stand BEHIND them: draw the people between `back` and the merlons via children),
 *  the fire glow over the wall, torches, ladders against the face, the mud in front */
export const SetGateFront14: React.FC<P & { gate?: number; ladders?: boolean; children?: React.ReactNode; rain?: number }> = ({ f = 0, id = "gf", gate = 0, ladders = true, children, dawn = 0 }) => {
  const r = rng(31), G = GF_GROUND;
  return (
    <g>
      <defs><Grad id={`${id}sk`} stops={skyStops(dawn * 0.8)} /><Grad id={`${id}gr`} stops={[[0, "#3a352f"], [1, "#17150f"]]} /></defs>
      <rect width={W} height={H} fill={`url(#${id}sk)`} />
      {[[300, 120, 520], [820, 80, 460]].map(([x, y, w], i) => <g key={i}><Light id={`${id}g${i}`} x={x} y={y + 200} rx={w} ry={w * 0.5} c={FIRE13} o={0.75} /><Smoke f={f + i * 30} x={x} y={y + 180} id={`${id}s${i}`} s={2} o={0.6} seed={4 + i * 3} /></g>)}
      <Stones id={`${id}w`} x={-20} y={GF_TOP} w={W + 40} h={G - GF_TOP} c={STONE} cw={130} ch={74} seed={12} />
      <rect x={-20} y={GF_TOP} width={W + 40} height={G - GF_TOP} fill="#000" opacity={0.1} />
      {/* the people on the wall walk (behind the merlons) */}
      {children}
      <rect x={-20} y={GF_TOP - 8} width={W + 40} height={40} fill={STONE_L} {...ink(5)} /><Merlons x0={-40} x1={W + 60} y={GF_TOP - 8} h={130} w={110} gap={80} c={STONE_L} />
      {/* the gate */}
      <path d={`M${GF_GX - GF_GW / 2 - 60},${G} L${GF_GX - GF_GW / 2 - 60},${G - GF_GH + 200} Q${GF_GX},${G - GF_GH - 180} ${GF_GX + GF_GW / 2 + 60},${G - GF_GH + 200} L${GF_GX + GF_GW / 2 + 60},${G} Z`} fill={STONE_L} {...ink(6)} />
      <path d={`M${GF_GX - GF_GW / 2},${G} L${GF_GX - GF_GW / 2},${G - GF_GH + 220} Q${GF_GX},${G - GF_GH - 90} ${GF_GX + GF_GW / 2},${G - GF_GH + 220} L${GF_GX + GF_GW / 2},${G} Z`} fill="#0f0d0b" {...ink(6)} />
      {gate >= 1 && <g><Light id={`${id}in`} x={GF_GX} y={G - 300} rx={340} ry={360} c={FIRE13} o={0.9} /><Fire14 x={GF_GX - 160} y={G - 20} w={320} h={220} f={f} seed={5} /></g>}
      {gate < 1 ? [-1, 1].map((sd) => <g key={sd} transform={`rotate(${sd * gate * 4} ${GF_GX + sd * GF_GW / 2} ${G})`}>
        <path d={`M${GF_GX},${G} L${GF_GX},${G - GF_GH - 70} Q${GF_GX + sd * GF_GW / 4},${G - GF_GH - 40} ${GF_GX + sd * (GF_GW / 2 - 6)},${G - GF_GH + 222} L${GF_GX + sd * (GF_GW / 2 - 6)},${G} Z`} fill={sd < 0 ? WOOD : "#644c33"} {...ink(5)} />
        {[0.18, 0.48, 0.78].map((u) => <path key={u} d={`M${GF_GX},${G - GF_GH * u} L${GF_GX + sd * (GF_GW / 2 - 6)},${G - GF_GH * u}`} stroke={INK} strokeWidth={30} />)}
        {[0.18, 0.48, 0.78].map((u) => <path key={`b${u}`} d={`M${GF_GX},${G - GF_GH * u} L${GF_GX + sd * (GF_GW / 2 - 6)},${G - GF_GH * u}`} stroke="#33373c" strokeWidth={20} />)}
        {[0.3, 0.6].map((u) => <path key={`p${u}`} d={`M${GF_GX + sd * GF_GW / 2 * u},${G} L${GF_GX + sd * GF_GW / 2 * u},${G - GF_GH + 40}`} stroke={WOOD_D} strokeWidth={5} />)}
        {[0.18, 0.48, 0.78].map((u) => [0.25, 0.6, 0.9].map((v) => <circle key={`${u}${v}`} cx={GF_GX + sd * (GF_GW / 2 - 6) * v} cy={G - GF_GH * u} r={5} fill="#9aa3ac" />))}
      </g>) : <g>
        <path d={`M${GF_GX - 300},${G + 20} L${GF_GX - 180},${G - 360} L${GF_GX - 110},${G - 330} L${GF_GX - 200},${G + 30} Z`} fill={WOOD} {...ink(5)} />
        <path d={`M${GF_GX + 280},${G + 20} L${GF_GX + 160},${G - 300} L${GF_GX + 230},${G - 320} L${GF_GX + 340},${G + 10} Z`} fill="#644c33" {...ink(5)} />
        <path d={`M${GF_GX - 200},${G + 40} L${GF_GX + 150},${G - 10} L${GF_GX + 160},${G + 40} Z`} fill={WOOD_D} {...ink(4)} /></g>}
      {gate > 0 && gate < 1 && <path d={`M${GF_GX - 10},${G - 640} L${GF_GX + 60},${G - 520} L${GF_GX - 20},${G - 430} L${GF_GX + 70},${G - 300}`} stroke="#e8d9b4" strokeWidth={7} fill="none" opacity={gate * 1.4} />}
      {/* the portcullis teeth in the arch top */}
      {Array.from({ length: 7 }).map((_, k) => { const x = GF_GX - GF_GW / 2 + 40 + k * 80; return <OL key={k} d={`M${x},${G - GF_GH + 160 - (k === 0 || k === 6 ? -80 : 0)} L${x},${G - GF_GH + (gate >= 1 ? 60 : 250)}`} c="#2a2d31" w={12} o={3} />; })}
      {/* torches */}
      {[-1, 1].map((sd) => { const tx = GF_GX + sd * (GF_GW / 2 + 150); return <g key={sd}><Light id={`${id}t${sd}`} x={tx} y={G - 780} rx={240} ry={240} c={FIRE13} o={0.85} /><OL d={`M${tx},${G - 640} L${tx},${G - 740}`} c="#3a2c1e" w={14} o={4} /><Fire14 x={tx - 26} y={G - 740} w={52} h={80} f={f + sd * 5} seed={8 + sd} /></g>; })}
      {/* tower edges at the frame sides */}
      {[-60, W + 60].map((tx, i) => <g key={i}><Stones id={`${id}tw${i}`} x={tx - 160} y={GF_TOP - 260} w={320} h={G - GF_TOP + 260} c={STONE_D} cw={120} ch={74} seed={14 + i} /><rect x={tx - 180} y={GF_TOP - 280} width={360} height={40} fill={STONE} {...ink(5)} /><Merlons x0={tx - 180} x1={tx + 180} y={GF_TOP - 280} h={120} w={90} gap={60} c={STONE} /></g>)}
      {/* the mud in front: arrows, a dropped shield, puddles */}
      <rect x={-20} y={G} width={W + 40} height={H - G} fill={`url(#${id}gr)`} {...ink(5)} />
      {[[210, 1700, 150], [800, 1790, 190]].map(([x, y, w], i) => <g key={i}><ellipse cx={x} cy={y} rx={w} ry={w * 0.13} fill="#3e3c3e" stroke="#16181b" strokeWidth={4} /><path d={`M${x - w * 0.6},${y - 2} L${x + w * 0.3},${y - 4}`} stroke="#ffa36a" strokeWidth={4} opacity={0.5} /></g>)}
      {Array.from({ length: 16 }).map((_, i) => { const x = r() * W, y = G + 60 + r() * 320, k = 10 + r() * 26; return <path key={i} transform={`translate(${x} ${y})`} d={blob(r, k, k * 0.5)} fill="#3a332b" stroke={INK} strokeWidth={2.5} />; })}
      {Array.from({ length: 10 }).map((_, i) => { const x = 40 + r() * 1000, y = G + 40 + r() * 300, a = -70 - r() * 30; return <g key={`a${i}`} transform={`translate(${x} ${y}) rotate(${a}) scale(0.6)`}><OL d="M0,0 L170,0" c="#7a6248" w={4} o={2} /><path d="M136,0 l20,-12 l14,0 l-10,12 l10,12 l-14,0 Z" fill="#d8d2c4" stroke={INK} strokeWidth={2} /></g>; })}
      {ladders && GF_LADDERS.map(([a, b], i) => <Ladder14 key={i} a={a} b={b} w={110} />)}
    </g>
  );
};
/** inside the walls: the courtyard looking at the keep. The keep's face rises out of frame; an outside stone stair climbs its face
 *  to the door; burning stables left + right; the enemy catapult at the right; cobbles. (screen units) */
export const KF_GROUND = 1600, KF_DOOR: Pt = [600, 1020];
export const kfStair = (x: number) => x <= 150 ? KF_GROUND : x >= 520 ? KF_DOOR[1] + 190 : KF_GROUND - ((x - 150) / 370) * (KF_GROUND - KF_DOOR[1] - 190);
export const SetKeepFront14: React.FC<P & { cata?: number; cataLoad?: boolean; noCata?: boolean }> = ({ f = 0, id = "kf", dawn = 0, cata = 0.1, cataLoad = true, noCata }) => {
  const r = rng(41), G = KF_GROUND;
  return (
    <g>
      <defs><Grad id={`${id}sk`} stops={skyStops(dawn)} /></defs>
      <rect width={W} height={H} fill={`url(#${id}sk)`} />
      <Stones id={`${id}kp`} x={200} y={-40} w={700} h={G + 40} c={STONE_D} cw={140} ch={78} seed={22} />
      <rect x={200} y={-40} width={700} height={G + 40} fill="#000" opacity={0.08} />
      {[[400, 200], [700, 260], [560, 560]].map(([x, y], i) => <rect key={i} x={x - 18} y={y} width={36} height={130} rx={14} fill={i === 2 ? "#ffb15a" : "#0d0e10"} opacity={i === 2 ? 0.6 : 1} />)}
      {/* the door at the top of the stair */}
      <path d={`M${KF_DOOR[0] - 90},${KF_DOOR[1] + 190} L${KF_DOOR[0] - 90},${KF_DOOR[1] + 20} Q${KF_DOOR[0]},${KF_DOOR[1] - 80} ${KF_DOOR[0] + 90},${KF_DOOR[1] + 20} L${KF_DOOR[0] + 90},${KF_DOOR[1] + 190} Z`} fill="#140f0c" {...ink(6)} />
      {/* the outside stair (a stone ramp of steps with a low wall) climbing the face from left to the door */}
      <path d={`M100,${G} L150,${G} L520,${KF_DOOR[1] + 190} L700,${KF_DOOR[1] + 190} L700,${KF_DOOR[1] + 250} L560,${KF_DOOR[1] + 250} L230,${G} Z`} fill={STONE} {...ink(6)} />
      {Array.from({ length: 12 }).map((_, i) => { const x = 150 + ((i + 1) / 13) * 370, y = kfStair(x); return <path key={i} d={`M${x - 30},${y} L${x - 30},${y - 34} L${x},${y - 34}`} stroke={INK} strokeWidth={4} fill="none" />; })}
      {/* burning stables at the sides */}
      {[[-80, 260, -1], [860, 1180, 1]].map(([x0, x1, sd], i) => <g key={i}>
        <path d={`M${x0},${G} L${x0},${G - 380} L${(x0 + x1) / 2},${G - 560} L${x1},${G - 380} L${x1},${G} Z`} fill="#4a3826" {...ink(6)} />
        <path d={`M${x0 - 30},${G - 380} L${(x0 + x1) / 2},${G - 580} L${x1 + 30},${G - 380}`} fill="none" stroke="#2a2018" strokeWidth={26} />
        <path d={`M${x0 + 40},${G} L${x0 + 40},${G - 260} L${x1 - 40},${G - 260} L${x1 - 40},${G} Z`} fill="#1a120c" {...ink(4)} />
        <Light id={`${id}st${i}`} x={(x0 + x1) / 2} y={G - 500} rx={420} ry={300} c={FIRE13} o={0.9} />
        <Fire14 x={x0 - 20} y={G - 380} w={x1 - x0 + 40} h={300} peak={180} f={f + i * 13} seed={11 + i} />
        {[0.2, 0.42, 0.64, 0.86].map((u, k) => { const bx = x0 + (x1 - x0) * u, top = G - 380 - 180 * (1 - Math.abs(2 * u - 1)); return <path key={k} d={`M${bx - 6},${top - 40 - (k % 2) * 30} L${bx + 4},${G - 380} L${bx + 18},${G - 380} L${bx + 10},${top - 20 - (k % 2) * 30} Z`} fill="#1a120c" stroke={INK} strokeWidth={3} />; })}
        <path d={`M${x0 - 30},${G - 380} L${(x0 + x1) / 2 - 40},${G - 540}`} stroke="#1a120c" strokeWidth={16} strokeLinecap="round" /><path d={`M${(x0 + x1) / 2 + 60},${G - 520} L${x1 + 30},${G - 380}`} stroke="#1a120c" strokeWidth={16} strokeLinecap="round" />
        <Smoke f={f + i * 20} x={(x0 + x1) / 2} y={G - 620} id={`${id}sm${i}`} s={2} o={0.6} seed={6 + i} />
      </g>)}
      {/* cobbles */}
      <rect x={-20} y={G} width={W + 40} height={H - G} fill="#3d3e41" {...ink(5)} />
      {Array.from({ length: 70 }).map((_, i) => { const row = Math.floor(i / 10), x = (i % 10) * 116 + (row % 2) * 58 + (r() - 0.5) * 10, y = G + 30 + row * (40 + row * 6); return <ellipse key={i} cx={x} cy={y} rx={46 + row * 4} ry={12 + row * 2} fill={r() < 0.5 ? "#55575b" : "#4b4d51"} stroke={INK} strokeWidth={2} />; })}
      {!noCata && <Catapult14 x={930} y={G + 30} s={0.55} arm={cata} load={cataLoad} f={f} />}
    </g>
  );
};
/** the scene grade + light (screen units) */
export const Light14: React.FC<{ f?: number; dawn?: number; rain?: number }> = ({ f = 0, dawn = 0, rain = 0 }) => (
  <g><rect width={W} height={H} fill={mix("#2e4670", "#a8743e", dawn)} opacity={0.12} style={{ mixBlendMode: "multiply" }} />
    <MotivatedLight id="w14m" x={120} y={260} color={mix(COLD13, SUN13, dawn)} core={0.01} pool={900} intensity={0.4 + 0.2 * dawn} />
    <MotivatedLight id="w14f" x={W} y={1000 - 200 * dawn} color={dawn > 0.5 ? SUN13 : FIRE13} core={0.01} pool={900} intensity={0.5 + 0.05 * Math.sin(f * 0.7) + 0.25 * dawn} />
    <Rain13 f={f} o={rain} />
    <Vignette id="w14v" v={0.5 - 0.12 * dawn} /></g>
);
/* framings (also the motion cameras); ground ~65% down the frame: cy = ground - 290 / s */
export const C14_ALL = { s: 0.11, cx: 2300, cy: -1100 }, C14_CAMP = { s: 0.42, cx: -380, cy: 810 }, C14_FIELD = { s: 0.4, cx: 1500, cy: 775 },
  C14_CASTLE = { s: 0.2, cx: 3600, cy: 50 }, C14_TOP = { s: 0.48, cx: TOP_X14, cy: KEEP_TOP - 20 - 290 / 0.48 + 120 };

/* ================= board ================= */
const L = (id: string, el: React.ReactNode, dawn = 0) => <Lit10 id={id} dir={[1, -0.5]} rim={dawn > 0.5 ? SUN13 : FIRE13} shade="#1d2738" u={1} rimS={0.4} shadeO={0.35} bloom={0.12}>{el}</Lit10>;
const SETS: { el: React.FC<{ f: number; id: string; cast?: boolean }>; name: string }[] = [
  { name: "1 · Our camp + stake line (rain): the speech", el: ({ f, id, cast }) => <g><SideCam {...C14_CAMP}><SetWorld14 f={f} id={id} />
    {cast && <g>{L("c1", <Knight14 x={-760} y={ground14(-760)} squire face="fear" t={0.3} />)}{L("c2", <Knight14 x={-560} y={ground14(-560)} v={1} face="stern" armF={GUARD_F} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />} holdF={<Sword14 x={GUARD_F[1][0]} y={GUARD_F[1][1]} r={40} />} />)}
      {L("c3", <Horse14 x={-480} y={ground14(-480)} flip armor t={0.4} rider={<Commander14 x={0} y={0} face="calm" legsCustom={RIDE14} armB={REINS_B} wind={0.2} />} />)}</g>}
    </SideCam><Light14 f={f} rain={1} /></g> },
  { name: "2 · The field: arrows, fireball, litter, fires", el: ({ f, id }) => <g><SideCam {...C14_FIELD}><SetWorld14 f={f} id={id} />
    <Fireball14 x={2150} y={300} f={f} dir={160} s={1.1} /><FireHit14 x={1000} y={ground14(1000)} k={0.32} s={0.9} id={`${id}h`} /><Volley14 a={[3200, 0]} b={[700, 1400]} k={0.62} n={30} /></SideCam><Light14 f={f} rain={0.7} /></g> },
  { name: "3 · The castle from the field (gate + towers)", el: ({ f, id, cast }) => <g><SideCam {...C14_CASTLE}><SetWorld14 f={f} id={id} />
    <Ram14 x={3050} y={ground14(3050)} f={f} swing={0.2} />
    {cast && <g>{L("c6", <Knight14 x={2500} y={ground14(2500)} v={0} face="charge" armF={SWORD_UP} holdF={<Sword14 x={SWORD_UP[1][0]} y={SWORD_UP[1][1]} r={16} />} />)}</g>}
    </SideCam><Light14 f={f} /></g> },
  { name: "4 · The gate, front-on (ladders, black knights on top)", el: ({ f, id, cast }) => <g><SetGateFront14 f={f} id={id} gate={0.4}>
    {cast && <g>{L("c4", <Black14 x={420} y={GF_TOP + 40} s={0.62} glow={0.6} armF={SPEAR_F} armB={SPEAR_B} holdF={<Spear14 x={70} y={-316} r={-10} />} />)}{L("c5", <Black14 x={700} y={GF_TOP + 40} s={0.62} flip />)}</g>}
    </SetGateFront14>{cast && L("c9", <Knight14 x={260} y={900} s={0.62} v={2} face="charge" lean={-10} armF={[[30, -380], [50, -440]]} armB={[[20, -300], [40, -360]]} />)}<Light14 f={f} /></g> },
  { name: "5 · Inside: the courtyard + the keep stair", el: ({ f, id }) => <g><SetKeepFront14 f={f} id={id} dawn={0.3} /><Light14 f={f} dawn={0.3} /></g> },
  { name: "6 · The keep top at sunrise (banner)", el: ({ f, id, cast }) => <g><SideCam {...C14_TOP}><SetWorld14 f={f} id={id} dawn={1} gate={1} />
    {cast && <g>{L("c7", <Commander14 x={TOP_X14} y={KEEP_TOP - 20} face="proud" blood={1} dirt={0.6} armF={FLAG_F} armB={FLAG_B} holdB={<Flag13 x={86} y={-60} t={0.6} />} wind={0.4} />, 1)}
      {L("c8", <Knight14 x={TOP_X14 - 300} y={KEEP_TOP - 20} v={1} face="proud" armF={SWORD_UP} holdF={<Sword14 x={SWORD_UP[1][0]} y={SWORD_UP[1][1]} r={14} />} />, 1)}</g>}
    </SideCam><Light14 f={f} dawn={1} /></g> },
  { name: "7 · The whole line (camp -> field -> castle)", el: ({ f, id }) => <g><SideCam {...C14_ALL}><SetWorld14 f={f} id={id} /></SideCam><Light14 f={f} /></g> },
];
export const Day14Set: React.FC<{ i: number; cast?: boolean }> = ({ i, cast }) => { const S = SETS[i]; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><S.el f={30} id={`d14s${i}`} cast={cast} /></svg></AbsoluteFill>; };
export const DAY14_SET_N = SETS.length;
/** a set, animated (fire / rain / smoke tests): f = frame / 2 at 60 fps */
export const Day14SetAnim: React.FC<{ i: number; cast?: boolean }> = ({ i, cast }) => { const fr = useCurrentFrame(), S = SETS[i]; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><S.el f={30 + fr / 2} id={`d14a${i}`} cast={cast} /></svg></AbsoluteFill>; };
