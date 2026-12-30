// Day 15 sets REDRAWN with the owner's set-depth rules (2026-12-29, as tried and approved on the Day 13 wide, day13-wide2.tsx):
//   the set fills 9:16; at least 4 depth layers incl. a dark, slightly blurred foreground; the farther, the lighter + hazier
//   (haze veils between layers wash ink lines too); the area behind the characters clearly lighter than them (they are
//   darkened with a warm rim); ONE main light per set: the low dusk sun outside, the floor lamp in the living room, the
//   doorway in the bunker. Same outline style and colours as the rest of the channel.
// Outside: screen-space parallax layers around the world near layer (SetRuins15 layer="near", in SideCam).
import React from "react";
import { AbsoluteFill } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { SideCam } from "./day10-sets";
import { Lit10 } from "./day10-keys";
import { PinHole15, PinFront15, PinClip15, DITCH_D, SetRuins15, SetLiving15, SetBunker15, Tank15, Jet15, Bomb15, F15, ground15, PIN_X, RIDGE_X, WALL_X, LR_F, BK_F, DAD_SIT_X, KID_X, Q_SIT15,
  C15_ALL, C15_PIN, C15_WALL, C15_SNIPE, C15_RUN, C15_BUNK, LAMP_X } from "./day15hl-sets";
import { Rocket15, type Q, DadY15, Friend15, DadNow15, Kid15, Enemy15, Rifle15, Rpg15, Q_PINNED, Q_RPG, Q_AIM, Q_SLUMP, Q_RUN, Photo15, Teddy } from "./day15hl-cast";

type Pt = [number, number]; type Cam = { s: number; cx: number; cy: number };
const INK = "#121416";
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
export const feetY = (c: Cam) => H / 2 + (F15 - c.cy) * c.s;

/* ---------- pieces ---------- */
const edge = (seed: number, y: number, amp: number, step = 90, hill?: (x: number) => number) => {
  const r = rng(seed), p: Pt[] = []; for (let x = -500; x <= 1600; x += step) p.push([x, y + (r() - 0.5) * 2 * amp + (hill ? hill(x) : 0)]);
  return p.slice(1, -1).reduce((d, q, i) => { const n = p[i + 2]; return d + ` Q${q[0]},${q[1].toFixed(1)} ${(q[0] + n[0]) / 2},${((q[1] + n[1]) / 2).toFixed(1)}`; }, `M-500,2600 L-500,${y} L${p[0][0]},${p[0][1].toFixed(1)}`) + " L1600,2600 Z";
};
/** a broken building silhouette in screen units, base at y; windows as holes (lit or dark) */
const Block: React.FC<{ x: number; y: number; w: number; h: number; seed: number; c: string; win?: string; line?: number; lit?: number[] }> = ({ x, y, w, h, seed, c, win = "#1a1420", line = 3, lit = [] }) => {
  const r = rng(seed), n = 7, top = Array.from({ length: n + 1 }, (_, i) => [x + (i / n) * w, y - h * (0.7 + 0.3 * r()) + (i % 3 === 1 ? 40 * r() : 0)] as Pt);
  const d = `M${x},${y + 4} ` + top.map(([a, b]) => `L${a.toFixed(0)},${b.toFixed(0)}`).join(" ") + ` L${x + w},${y + 4} Z`, id = `bl${seed}_${Math.round(x)}`;
  const cols = Math.max(1, Math.floor(w / 46)), rows = Math.max(1, Math.floor(h / 70));
  return <g><defs><clipPath id={id}><path d={d} /></clipPath></defs><path d={d} fill={c} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
    <g clipPath={`url(#${id})`}>{Array.from({ length: rows * cols }).map((_, k) => { const i = k % cols, j = Math.floor(k / cols), wx = x + (i + 0.5) * (w / cols) - 9, wy = y - (j + 1) * (h / (rows + 0.4)) + 8;
      return <rect key={k} x={wx} y={wy} width={18} height={26} fill={lit.includes(k) ? "#ffb060" : win} opacity={lit.includes(k) ? 0.9 : 0.85} />; })}</g></g>;
};
const Plume: React.FC<{ x: number; y: number; h: number; w: number; drift: number; seed: number; f: number; o: number; warm: number }> = ({ x, y, h, w, drift, seed, f, o, warm }) => {
  const r = rng(seed), P = Array.from({ length: 26 }, (_, i) => { const u = i / 25, k = r(), j = r() - 0.5; return [x + drift * Math.pow(u, 1.5) + j * w * (0.4 + 1.5 * u) + 5 * Math.sin(f * 0.03 + i), y - h * u, w * (0.32 + 0.75 * u) * (0.75 + 0.5 * k), u] as const; });
  return <g opacity={o}>{P.map(([px, py, pr, u], i) => <circle key={i} cx={px + pr * 0.22} cy={py + pr * 0.12} r={pr} fill="#f0a070" opacity={warm * (1 - u) * 0.6} />)}{P.map(([px, py, pr], i) => <circle key={`d${i}`} cx={px} cy={py} r={pr} fill="#2a2030" opacity={0.42} />)}</g>;
};
/** aerial haze over everything drawn before it: strongest at the ground line, warm at the sun, violet away from it */
const Haze: React.FC<{ id: string; top: number; peak: number; o: number; sun: number }> = ({ id, top, peak, o, sun }) => {
  const u = sun / W;
  return <g><defs>
    <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a08aa8" /><stop offset={Math.max(0.05, u - 0.3)} stopColor="#d6a7a0" /><stop offset={u} stopColor="#ffd2a0" /><stop offset={Math.min(0.95, u + 0.3)} stopColor="#e0a894" /><stop offset="1" stopColor="#a08aa8" /></linearGradient>
    <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.55" stopColor="#fff" stopOpacity={0.55} /><stop offset="1" stopColor="#fff" /></linearGradient>
    <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-500} y={top} width={2100} height={2400}><rect x={-500} y={top} width={2100} height={peak - top} fill={`url(#${id}a)`} /><rect x={-500} y={peak - 0.5} width={2100} height={1400} fill="#fff" /></mask></defs>
    <rect x={-60} y={top} width={W + 120} height={H - top} fill={`url(#${id}c)`} opacity={o} mask={`url(#${id}m)`} /></g>;
};
const FILTERS: React.FC = () => (
  <defs>
    <filter id="d15fg" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" x={-120} y={-120} width={W + 240} height={H + 240}><feGaussianBlur stdDeviation={6} /></filter>
    <filter id="d15smoke" colorInterpolationFilters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={13} /></filter>
    <filter id="d15dusk" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.58 0 0 0 0  0 0.55 0 0 0  0 0 0.62 0 0  0 0 0 1 0" /></filter>
    <filter id="d15lamp" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.8 0 0 0 0  0 0.72 0 0 0  0 0 0.64 0 0  0 0 0 1 0" /></filter>
    <filter id="d15soft" colorInterpolationFilters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={7} /></filter>
  </defs>
);
/** a character lit from behind by the one light: darkened body, a warm rim on the light's side */
export const Back15: React.FC<{ id: string; s: number; dir?: Pt; rim?: string; lamp?: boolean; children: React.ReactNode }> = ({ id, s, dir = [0.8, -0.5], rim = "#ffc796", lamp, children }) => (
  <Lit10 id={id} dir={dir} rim={rim} shade={lamp ? "#24160e" : "#120d1a"} u={1 / s} rimS={0.42} shadeO={0.55} bloom={0}><g filter={`url(#${lamp ? "d15lamp" : "d15dusk"})`}>{children}</g></Lit10>
);

/* ================= OUTSIDE: the layered ruins ================= */
export type View15 = { cam: Cam; sun: number; name: string };
export const VIEWS15: Record<string, View15> = {
  all: { cam: C15_ALL, sun: 700, name: "street" }, pin: { cam: { s: 0.36, cx: 1350, cy: F15 - 290 / 0.36 }, sun: 760, name: "pinned + tank + squad" }, wall: { cam: C15_WALL, sun: 600, name: "the wall" },
  snipe: { cam: C15_SNIPE, sun: 420, name: "sniper window" }, run: { cam: C15_RUN, sun: 560, name: "mud run" }, bunk: { cam: C15_BUNK, sun: 330, name: "bunker door" },
};
/** ref = the cam.cx the parallax layers are drawn for; a camera move away from it slides each layer by its depth p */
export const Ruins2: React.FC<{ v: View15; cam?: Cam; ref0?: number; f: number; id: string; children?: React.ReactNode; front?: React.ReactNode; fgSeed?: number }> = ({ v, cam: cam0, ref0, f, id, children, front, fgSeed = 1 }) => {
  const cam = cam0 ?? v.cam, FEET = feetY(cam), sun = v.sun, rx = ref0 ?? v.cam.cx;
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => <g filter={filter}><g transform={`translate(${-(cam.cx - rx) * cam.s * p} 0)`}>{children}</g></g>;
  const r = rng(40 + fgSeed);
  return (
    <g>
      <FILTERS />
      <defs>
        <linearGradient id={`${id}sky`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={FEET}><stop offset="0" stopColor="#1a1430" /><stop offset="0.35" stopColor="#3e2648" /><stop offset="0.65" stopColor="#8a3c4c" /><stop offset="0.86" stopColor="#e07850" /><stop offset="1" stopColor="#ffc07a" /></linearGradient>
        <radialGradient id={`${id}sun`}><stop offset="0" stopColor="#fff2d2" /><stop offset="0.14" stopColor="#ffd59c" stopOpacity={0.95} /><stop offset="0.45" stopColor="#ff9a52" stopOpacity={0.5} /><stop offset="1" stopColor="#ff9a52" stopOpacity={0} /></radialGradient>
        <linearGradient id={`${id}nr`} gradientUnits="userSpaceOnUse" x1="0" y1={FEET + 120} x2="0" y2={H}><stop offset="0" stopColor="#3a2a24" stopOpacity={0} /><stop offset="0.25" stopColor="#24180f" stopOpacity={0.75} /><stop offset="1" stopColor="#0e0906" stopOpacity={0.96} /></linearGradient>
      </defs>
      {/* 1 sky, the one light (low sun) and smoke */}
      <rect x={-60} y={-60} width={W + 120} height={H + 120} fill={`url(#${id}sky)`} />
      <L p={0.04}>
        <ellipse cx={sun} cy={FEET - 70} rx={820} ry={700} fill={`url(#${id}sun)`} />
        <circle cx={sun} cy={FEET - 120} r={58} fill="#fff1cf" opacity={0.95} />
        <g filter="url(#d15smoke)">
          <Plume x={sun + 160} y={FEET - 60} h={1100} w={150} drift={-560} seed={5} f={f} o={0.8} warm={0.9} />
          <Plume x={sun - 420} y={FEET - 40} h={800} w={96} drift={-380} seed={9} f={f} o={0.6} warm={0.4} />
          {[[150, 120, 420, 70], [760, 60, 520, 84], [980, 300, 330, 48]].map(([x, y, rx2, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx2} ry={ry} fill="#140c1c" opacity={0.5} />)}
        </g>
      </L>
      {/* 2 the far city skyline */}
      <L p={0.1}>
        {Array.from({ length: 16 }).map((_, i) => { const w = 60 + r() * 90, x = -200 + i * 100 + r() * 30, h = 90 + r() * 260; return <Block key={i} x={x} y={FEET - 30} w={w} h={h} seed={100 + i} c="#4a3250" win="#2a1a30" line={2} lit={r() < 0.3 ? [1] : []} />; })}
        <path d={edge(21, FEET - 28, 6, 120)} fill="#4a3250" stroke={INK} strokeWidth={2} />
      </L>
      <Haze id={`${id}h1`} top={FEET - 620} peak={FEET - 20} o={0.55} sun={sun} />
      {/* 3 mid ruins, kept to the sides so the light band behind the characters stays clear */}
      <L p={0.3}>
        {[[-260, 300, 520], [40, 200, 360], [sun + 230, 220, 420], [sun + 420, 320, 560], [sun - 560, 160, 300]].map(([x, w, h], i) => <Block key={i} x={x} y={FEET - 8} w={w} h={h} seed={200 + i} c="#3a2836" line={3} lit={[2]} />)}
        <path d={edge(33, FEET - 6, 7, 80)} fill="#3a2a30" stroke={INK} strokeWidth={3} />
      </L>
      <Haze id={`${id}h2`} top={FEET - 480} peak={FEET + 10} o={0.4} sun={sun} />
      {/* 4 the near world: where they stand, with its own props (tank, wall, sniper building, bunker) */}
      <SideCam {...cam}><SetRuins15 f={f} id={`${id}w`} layer="near" /></SideCam>
      <Haze id={`${id}h3`} top={FEET - 360} peak={FEET + 30} o={0.14} sun={sun} />
      {children && <SideCam {...cam}>{children}</SideCam>}
      {front && <SideCam {...cam}>{front}</SideCam>}
      {/* 5 the near ground falling into shadow */}
      <rect x={-60} y={FEET + 120} width={W + 120} height={H} fill={`url(#${id}nr)`} />
      <L p={1.35}>
        {Array.from({ length: 22 }).map((_, i) => { const x = -60 + r() * 1200, y = FEET + 260 + r() * 360, k = 14 + r() * 36; return <g key={i} transform={`translate(${x} ${y}) rotate(${r() * 50 - 25})`}><rect x={-k} y={-k * 0.45} width={k * 2} height={k * 0.9} rx={3} fill={i % 3 ? "#2a1e18" : "#3a2620"} {...ink(3)} /><path d={`M${-k * 0.8},${-k * 0.45} L${k * 0.6},${-k * 0.45}`} stroke="#d89a70" strokeWidth={2.4} opacity={0.55} /></g>; })}
      </L>
      {/* 6 foreground: dark, slightly out of focus (rubble ridge, a snapped rebar post, a broken wall corner) */}
      <L p={1.8} filter="url(#d15fg)">
        <path d={edge(90 + fgSeed, H - 150, 34, 110, (x) => -90 * sm((x - 640) / 480) - 70 * sm((300 - x) / 300))} fill="#090706" />
        <g stroke="#0a0807" strokeLinecap="round"><path d={`M${fgSeed % 2 ? 900 : 160},${H + 40} L${fgSeed % 2 ? 870 : 190},${H - 520}`} strokeWidth={30} /><path d={`M${fgSeed % 2 ? 880 : 180},${H - 480} q40,-60 10,-140`} strokeWidth={10} fill="none" /></g>
        <path d={fgSeed % 2 ? `M-60,${H - 60} L-60,${H - 700} L60,${H - 760} L120,${H - 620} L170,${H - 640} L200,${H - 60} Z` : `M${W + 60},${H - 60} L${W + 60},${H - 640} L${W - 70},${H - 700} L${W - 120},${H - 560} L${W - 170},${H - 590} L${W - 200},${H - 60} Z`} fill="#0b0908" />
      </L>
      <Vignette id={`${id}vg`} v={0.38} />
    </g>
  );
};

/* ================= LIVING ROOM, redrawn: lamp-lit wall behind them, dark blurred foreground ================= */
export const Living2: React.FC<{ f: number; id: string; children?: React.ReactNode; noBox?: boolean }> = ({ f, id, children, noBox }) => (
  <g>
    <FILTERS />
    <defs><radialGradient id={`${id}lg`} cx={LAMP_X + 160} cy={LR_F - 780} r={900} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffd59a" stopOpacity={0.55} /><stop offset="0.5" stopColor="#ffb870" stopOpacity={0.18} /><stop offset="1" stopColor="#ffb870" stopOpacity={0} /></radialGradient>
      <linearGradient id={`${id}fl`} x1="0" y1={LR_F + 100} x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#120b07" stopOpacity={0} /><stop offset="1" stopColor="#0b0705" stopOpacity={0.9} /></linearGradient>
      <radialGradient id={`${id}dk`} cx={0.5} cy={0.45} r={0.75}><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#0a0604" stopOpacity={0.75} /></radialGradient></defs>
    {/* 1-3: wall + window, sofa, table (the old set), then the lamp's pool on the wall (the one light) and the far corners in shadow */}
    <SetLiving15 f={f} id={`${id}s`}  noBox={noBox} />
    <rect width={W} height={H} fill={`url(#${id}dk)`} />
    <rect width={W} height={LR_F} fill={`url(#${id}lg)`} style={{ mixBlendMode: "screen" }} />
    <path d={`M${LAMP_X - 80},${LR_F - 640} L${LAMP_X + 80},${LR_F - 640} L${LAMP_X + 520},${LR_F + 60} L${LAMP_X - 300},${LR_F + 60} Z`} fill="#ffd59a" opacity={0.09} />
    {children}
    <rect x={0} y={LR_F + 100} width={W} height={H} fill={`url(#${id}fl)`} />
    {/* foreground, dark + soft: the back of an armchair (left), a house plant (right) */}
    <g filter="url(#d15fg)">
      <path d={`M-60,${H + 40} L-60,${H - 520} Q40,${H - 600} 220,${H - 560} Q300,${H - 540} 310,${H - 420} L330,${H + 40} Z`} fill="#0d0907" />
      <path d={`M150,${H - 560} Q240,${H - 590} 300,${H - 520}`} stroke="#5a3a24" strokeWidth={6} fill="none" opacity={0.6} />
      <path d={`M${W - 60},${H + 40} L${W - 40},${H - 160} L${W + 60},${H - 160} L${W + 80},${H + 40} Z`} fill="#0c0a08" />
      {[[-30, -420, -30], [10, -480, 8], [50, -400, 36], [-70, -330, -55]].map(([dx, dy, a], i) => <ellipse key={i} cx={W + 10 + dx} cy={H - 160 + dy * 0.6} rx={30} ry={120} fill="#0a0c08" transform={`rotate(${a} ${W + 10 + dx} ${H - 160 + dy * 0.6})`} />)}
    </g>
    <Vignette id={`${id}vg`} v={0.42} />
  </g>
);

/* ================= BUNKER inside, redrawn: the doorway is the one light, far wall darker, dark blurred rubble in front ================= */
export const Bunker2: React.FC<{ f: number; id: string; children?: React.ReactNode; noBar?: boolean }> = ({ f, id, children, noBar }) => (
  <g>
    <FILTERS />
    <defs><radialGradient id={`${id}dg`} cx={990} cy={1150} r={1000} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffc27a" stopOpacity={0.5} /><stop offset="0.5" stopColor="#ff9a52" stopOpacity={0.12} /><stop offset="1" stopColor="#ff9a52" stopOpacity={0} /></radialGradient>
      <linearGradient id={`${id}far`} x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#05060a" stopOpacity={0.7} /></linearGradient></defs>
    <SetBunker15 f={f} id={`${id}s`} />
    <rect width={W} height={H} fill={`url(#${id}far)`} />
    <rect width={W} height={H} fill={`url(#${id}dg)`} style={{ mixBlendMode: "screen" }} />
    {/* smoke drifting past the doorway outside */}
    <g filter="url(#d15smoke)" opacity={0.3}><clipPath id={`${id}dc`}><rect x={880} y={720} width={220} height={760} /></clipPath><g clipPath={`url(#${id}dc)`}>{[0, 1, 2].map((k) => <circle key={k} cx={900 + ((f * 1.2 + k * 80) % 260)} cy={900 + k * 170} r={70 + k * 20} fill="#c08a6a" />)}</g></g>
    {children}
    {/* foreground: dark broken concrete + bent rebar + a sandbag, soft */}
    <g filter="url(#d15fg)">
      <path d={edge(77, H - 170, 30, 100, (x) => -80 * sm((x - 700) / 400))} fill="#090808" />
      <path d={`M${W - 260},${H + 40} Q${W - 240},${H - 260} ${W - 60},${H - 300} Q${W + 40},${H - 300} ${W + 60},${H - 200} L${W + 60},${H + 40} Z`} fill="#0d0c0a" />
      {!noBar && <g stroke="#0a0908" strokeLinecap="round" fill="none"><path d={`M220,${H + 40} L260,${H - 480} q30,-50 90,-60`} strokeWidth={14} /><path d={`M300,${H + 40} L330,${H - 360}`} strokeWidth={10} /></g>}
    </g>
    <Vignette id={`${id}vg`} v={0.5} />
  </g>
);

/* ================= the pinned beat, wide: the logic of the shot =================
 * The dad is stuck in a ditch (only his upper body shows, a slab + rubble on his legs), the enemy tank + a squad of 8 come
 * down the street from the right, the tank's gun lowered onto him. His friend kneels on the ridge BEHIND him (left, higher),
 * so the rocket flies over the dad's head straight into the tank. */
export const Q_DITCH: Q = { y: -34, hips: -22, chest: 4, neck: -10, fF: [214, -8], fB: [196, -4], aFF: -46, aFB: -40, hF: [150, 40], hB: [176, 30] };
export const DAD_DITCH_X = PIN_X - 150, TANK_X15 = 2880;
const SQUAD: { x: number; lane: number; s: number; q: Q; fire?: boolean }[] = [
  { x: 1480, lane: 0, s: 1, q: { ...Q_AIM, hips: 8, neck: -8 }, fire: true }, { x: 1700, lane: -34, s: 0.92, q: { ...Q_AIM, fF: [70, 0], fB: [-60, 0], hips: 10 } },
  { x: 1880, lane: 10, s: 1, q: { ...Q_AIM, fF: [60, 0], fB: [-80, -30], aFB: 40, hips: 14 } }, { x: 2060, lane: -46, s: 0.86, q: { ...Q_AIM } },
  { x: 2220, lane: 6, s: 1, q: { ...Q_AIM, fF: [80, 0], fB: [-70, 0], hips: 12 } }, { x: 1600, lane: -74, s: 0.8, q: { ...Q_AIM, fF: [64, 0], fB: [-70, -30], aFB: 40, hips: 14 } },
  { x: 2380, lane: -64, s: 0.84, q: { ...Q_AIM, fF: [60, 0], fB: [-60, 0] } }, { x: 1960, lane: -86, s: 0.78, q: { ...Q_AIM } },
];
export const PinWide15: React.FC<{ f: number; rocket?: number }> = ({ f, rocket = 0.45 }) => {
  const v = VIEWS15.pin, s = v.cam.s;
  const rx0 = RIDGE_X + 330, ry0 = ground15(RIDGE_X) - 300, rx1 = TANK_X15 - 160, ry1 = F15 - 620, rk = rocket;
  return (
    <Ruins2 v={v} f={f} id="pw" fgSeed={1}
      front={<PinFront15 />}>
      <PinHole15 />
      {/* the squad: back row first (smaller, hazier), all facing left */}
      <Tank15 x={TANK_X15} y={F15 - 40} s={0.82} f={f} aim={7} />
      {[...SQUAD].sort((a, b) => a.lane - b.lane).map((m, i) => <Back15 key={i} id={`pws${i}`} s={s}>
        <Enemy15 x={m.x} y={F15 + m.lane} s={m.s} flip q={m.q} itemF={<Rifle15 r={-7} fire={m.fire ? 0.8 : 0} />} /></Back15>)}
      {/* the dad, in the ditch (his legs go under the slab drawn in front) */}
      <PinClip15 id="pwclip"><Back15 id="pwd" s={s}><DadY15 x={DAD_DITCH_X} y={F15 + 150} q={Q_DITCH} face="fear" dirt={0.8} t={0.3} /></Back15></PinClip15>
      {/* the friend on the ridge behind him, firing the rocket over his head */}
      <Back15 id="pwf" s={s}><Friend15 x={RIDGE_X} y={ground15(RIDGE_X)} q={Q_RPG} face="shout" wind={0.6} itemF={<Rpg15 fire={rk < 0.2 ? 1 - rk * 5 : 0} loaded={false} />} /></Back15>
      <Rocket15 x={rx0 + (rx1 - rx0) * rk} y={ry0 + (ry1 - ry0) * rk} r={Math.atan2(ry1 - ry0, rx1 - rx0) * 180 / Math.PI} s={1.1} trail={420 * Math.min(1, rk * 2)} />
    </Ruins2>
  );
};
/* ================= board: the same 8 sets, redrawn, with the cast for scale ================= */
const B = (id: string, s: number, el: React.ReactNode) => <Back15 id={id} s={s}>{el}</Back15>;
const SETS2: { el: React.FC<{ f: number }>; name: string }[] = [
  { name: "1 · Living room", el: ({ f }) => <Living2 f={f} id="n0">
    <Back15 id="nl0" s={1} dir={[-1, -0.5]} rim="#ffd59a" lamp><DadNow15 x={DAD_SIT_X} y={LR_F} q={Q_SIT15} face="sad" itemF={<Photo15 x={14} y={-16} s={0.22} id="nlp" />} /></Back15>
    <Back15 id="nl1" s={1} dir={[-1, -0.5]} rim="#ffd59a" lamp><Kid15 x={KID_X} y={LR_F + 70} flip face="ask" /></Back15>
    <g transform={`translate(${KID_X + 70} ${LR_F + 50})`} filter="url(#d15lamp)"><Teddy s={0.9} /></g></Living2> },
  { name: "2a · The whole street", el: ({ f }) => <Ruins2 v={VIEWS15.all} f={f} id="n1" fgSeed={2} /> },
  { name: "2b · Pinned in the ditch, the tank + squad closing in, the friend fires", el: ({ f }) => <PinWide15 f={f} />, },
  { name: "2c · The wall", el: ({ f }) => <Ruins2 v={VIEWS15.wall} f={f} id="n3" fgSeed={2}>
    {B("nc2", 0.45, <Friend15 x={WALL_X - 700} y={ground15(WALL_X - 700)} q={Q_AIM} face="shout" itemF={<Rifle15 r={-7} fire={1} />} />)}{B("nc3", 0.45, <Enemy15 x={WALL_X + 380} y={F15} flip q={Q_AIM} itemF={<Rifle15 r={-7} />} />)}</Ruins2> },
  { name: "2d · Sniper window", el: ({ f }) => <Ruins2 v={VIEWS15.snipe} f={f} id="n4" fgSeed={1} /> },
  { name: "2e · Mud run + jet", el: ({ f }) => <Ruins2 v={VIEWS15.run} f={f} id="n5" fgSeed={2}><Jet15 x={4600} y={-200} s={0.5} r={-4} /><Bomb15 x={4300} y={500} />
    {B("nc4", 0.4, <DadY15 x={4200} y={ground15(4200)} q={Q_RUN} face="fear" dirt={0.8} />)}</Ruins2> },
  { name: "2f · Bunker door", el: ({ f }) => <Ruins2 v={VIEWS15.bunk} f={f} id="n6" fgSeed={1} /> },
  { name: "3 · Inside the bunker", el: ({ f }) => <Bunker2 f={f} id="n7">
    <Back15 id="nb0" s={1} dir={[1, -0.3]} rim="#ffc27a"><Friend15 x={160} y={BK_F + 40} q={Q_SLUMP} face="weak" wound={1} dirt={0.8} /></Back15>
    <Back15 id="nb1" s={1} dir={[1, -0.3]} rim="#ffc27a"><DadY15 x={760} y={BK_F + 120} flip face="relief" dirt={0.8} /></Back15></Bunker2> },
];
export const Day15Set2: React.FC<{ i: number }> = ({ i }) => { const S = SETS2[i]; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><S.el f={30} /></svg></AbsoluteFill>; };
