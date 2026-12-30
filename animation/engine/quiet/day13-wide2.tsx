// Day 13 hook, shot 1 (the wide no-man's-land), set REDRAWN in depth layers (owner brief 2026-12-29). Same action, same moment, same art.
// Rules: the set fills 9:16; 7 layers back to front; every layer behind the men is washed by haze veils (so the farther, the
// lighter, ink lines included); the men are DARK against that light band; one light = the burning front, low behind the
// enemy line on the right (SUN). The near ground falls into shadow and a dark, slightly blurred foreground frames it.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { SideCam } from "./day10-sets";
import { Lit10 } from "./day10-keys";
import { HELMET } from "./day08-props";
import { StickRig } from "./rig2-stick";
import { chestPt, GROUND, Man, manAt, MEN, WOUND } from "./day13-wide2-hits";
import { Rifle11 } from "./day11-props";
import { Sandbags, Tracers, Wire } from "./day11-sets";
import { Blast13, FIRE13, FieldLight13, ground13, MGNest13, NEST13_MUZZLE, NEST13_POS, Rain13, SetField13 } from "./day13-sets";
import { FACE, Face13, Hit13, Mouth, SOL13 } from "./day13-cast";
import { BAR, Spray } from "./day13-motion";

type Pt = [number, number]; type Cam = { s: number; cx: number; cy: number };
const INK = "#121416", SUN: Pt = [830, 1075];
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const FEET = 1300, S0 = 0.62, CX0 = 1035;                            // where the men stand on screen, at the reference camera

/* ---------- small drawn pieces ---------- */
/** a ground edge: smooth bumps from seeded points, closed far below the frame */
export const edge = (seed: number, y: number, amp: number, step = 90, hill?: (x: number) => number) => {
  const r = rng(seed), p: Pt[] = []; for (let x = -500; x <= 1600; x += step) p.push([x, y + (r() - 0.5) * 2 * amp + (hill ? hill(x) : 0)]);
  return p.slice(1, -1).reduce((d, q, i) => { const n = p[i + 2]; return d + ` Q${q[0]},${q[1].toFixed(1)} ${(q[0] + n[0]) / 2},${((q[1] + n[1]) / 2).toFixed(1)}`; }, `M-500,2600 L-500,${y} L${p[0][0]},${p[0][1].toFixed(1)}`) + " L1600,2600 Z";
};
/** a shell-shattered tree: tapering trunk, splintered top, a few snapped limbs */
export const Tree: React.FC<{ x: number; y: number; h: number; w: number; lean?: number; seed: number; c: string; lit?: string; line?: number }> = ({ x, y, h, w, lean = 0, seed, c, lit, line = 4 }) => {
  const r = rng(seed), limbs = Array.from({ length: 4 }, (_, i) => { const u = 0.42 + i * 0.13 + r() * 0.05, sg = i % 2 ? 1 : -1, l = h * (0.10 + r() * 0.13); return [u, sg, l, 0.5 + r() * 0.5]; });
  const hw = (u: number) => w * (0.5 - 0.26 * u);
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean})`}>
      {limbs.map(([u, sg, l, k], i) => <path key={i} d={`M${sg * hw(u) * 0.4},${-h * u + w * 0.22} L${sg * (hw(u) + l)},${-h * u - l * k} L${sg * (hw(u) + l * 0.72)},${-h * u - l * k * 0.84 - w * 0.03} L${sg * hw(u) * 0.4},${-h * u - w * 0.12} Z`} fill={c} {...ink(line)} />)}
      <path d={`M${-w * 0.72},14 Q${-hw(0)},${-h * 0.1} ${-hw(0.5)},${-h * 0.5} L${-hw(1)},${-h * 0.93} L${-hw(1) * 0.35},${-h * 0.88} L${-hw(1) * 0.05},${-h} L${hw(1) * 0.35},${-h * 0.9} L${hw(1)},${-h * 0.96} L${hw(0.5)},${-h * 0.5} Q${hw(0)},${-h * 0.1} ${w * 0.78},14 Z`} fill={c} {...ink(line)} />
      {lit && <path d={`M${hw(0.94) - w * 0.05},${-h * 0.9} L${hw(0.5) - w * 0.06},${-h * 0.5} Q${hw(0) - w * 0.06},${-h * 0.1} ${w * 0.6},2`} stroke={lit} strokeWidth={w * 0.09} strokeLinecap="round" fill="none" opacity={0.8} />}
    </g>
  );
};
/** a shell hole seen from a low angle: torn uneven rim, thrown-up lip, dark far wall, near wall catching the light, water */
export const Crater: React.FC<{ x: number; y: number; rx: number; ry: number; water?: number; k: number; id: string }> = ({ x, y, rx, ry, water = 0, k, id }) => {
  const r = rng(Math.round(x * 7 + y)), n = 17, J = Array.from({ length: n }, () => [0.86 + r() * 0.26, 0.8 + r() * 0.42]);
  const ring = (m: number, dy = 0) => { const p = J.map(([a, b], i) => { const t = (i / n) * Math.PI * 2; return [Math.cos(t) * rx * m * a, Math.sin(t) * ry * m * b + dy]; });
    return p.map((q, i) => { const w = p[(i + 1) % n], z = p[(i + n - 1) % n]; return `${i ? "" : `M${(z[0] + q[0]) / 2},${(z[1] + q[1]) / 2} `}Q${q[0].toFixed(1)},${q[1].toFixed(1)} ${((q[0] + w[0]) / 2).toFixed(1)},${((q[1] + w[1]) / 2).toFixed(1)}`; }).join(" ") + " Z"; };
  const lip = lerp(0, 1, k);
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={`${id}c`}><path d={ring(1)} /></clipPath>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3d4a60" /><stop offset="0.62" stopColor="#b58a72" /><stop offset="1" stopColor="#efb486" /></linearGradient></defs>
      <path d={ring(1.17, -ry * 0.1)} fill={lip > 0.65 ? "#7d6450" : "#4a3c31"} {...ink(3.5)} />
      <path d={ring(1)} fill="#1b1815" {...ink(3.5 + ry * 0.03)} />
      <g clipPath={`url(#${id}c)`}>
        <path d={`M${-rx * 1.3},${ry * 0.12} Q${-rx * 0.4},${ry * 0.5} ${rx * 0.1},${ry * 0.42} Q${rx * 0.7},${ry * 0.4} ${rx * 1.3},${ry * 0.02} L${rx * 1.3},${ry * 2} L${-rx * 1.3},${ry * 2} Z`} fill="#5b4a3c" opacity={0.55 + 0.35 * k} />
        {water > 0 && <g><path d={ring(0.7 * water, ry * 0.34)} fill={`url(#${id}w)`} opacity={0.35 + 0.6 * k} {...ink(3)} />
          <path d={`M${rx * 0.05},${ry * 0.24} h${rx * 0.34} M${-rx * 0.3},${ry * 0.44} h${rx * 0.22}`} stroke="#ffe2bf" strokeWidth={Math.max(2, ry * 0.05)} strokeLinecap="round" opacity={0.75 * k} /></g>}
      </g>
      {[[-1.1, 0.5], [-0.62, 1.12], [0.35, 1.2], [0.98, 0.72], [1.2, -0.1]].map(([a, b], i) => { const q = ry * (0.16 + 0.12 * r()); return <ellipse key={i} cx={a * rx} cy={b * ry} rx={q * 1.7} ry={q} fill={lip > 0.65 ? "#64513f" : "#3b3028"} {...ink(3)} />; })}
    </g>
  );
};
/** loose barbed wire: looping coil with barbs between leaning screw pickets */
export const Coil: React.FC<{ x0: number; x1: number; y: number; r: number; w: number; c: string; n: number }> = ({ x0, x1, y, r, w, c, n }) => {
  const q: Pt[] = Array.from({ length: n * 14 + 1 }, (_, i) => { const a = (i / 14) * Math.PI * 2, u = i / (n * 14); return [lerp(x0, x1, u) + Math.sin(a) * r * 0.62, y - r + Math.cos(a) * r * (0.92 + 0.12 * Math.sin(u * 17)) + 16 * Math.sin(u * 9)]; });
  return <g fill="none" stroke={c} strokeLinecap="round"><path d={"M" + q.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L")} strokeWidth={w} />
    {q.filter((_, i) => i % 5 === 0).map((p, i) => <path key={i} d={`M${p[0] - w * 2},${p[1] - w * 1.6} L${p[0] + w * 2},${p[1] + w * 1.6} M${p[0] + w * 1.8},${p[1] - w * 1.8} L${p[0] - w * 1.8},${p[1] + w * 1.8}`} strokeWidth={w * 0.7} />)}</g>;
};
/** a leaning column of smoke: soft puffs, dark above, warm on the side that faces the fire */
export const Plume: React.FC<{ x: number; y: number; h: number; w: number; drift: number; seed: number; f: number; o: number; warm: number }> = ({ x, y, h, w, drift, seed, f, o, warm }) => {
  const r = rng(seed), P = Array.from({ length: 26 }, (_, i) => { const u = i / 25, k = r(), j = r() - 0.5; return [x + drift * Math.pow(u, 1.5) + j * w * (0.4 + 1.5 * u) + 5 * Math.sin(f * 0.03 + i), y - h * u, w * (0.32 + 0.75 * u) * (0.75 + 0.5 * k), u] as const; });
  return <g opacity={o}>{P.map(([px, py, pr, u], i) => <circle key={i} cx={px + pr * 0.22} cy={py + pr * 0.12} r={pr} fill="#e09a6c" opacity={warm * (1 - u) * 0.6} />)}{P.map(([px, py, pr], i) => <circle key={`d${i}`} cx={px} cy={py} r={pr} fill="#2a3040" opacity={0.42} />)}</g>;
};
/** aerial haze: washes everything drawn before it, strongest along the ground, warm near the fire and cold away from it */
export const Haze: React.FC<{ id: string; top: number; peak: number; o: number }> = ({ id, top, peak, o }) => (
  <g><defs>
    <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#97a3b8" /><stop offset="0.42" stopColor="#c9b3a6" /><stop offset="0.77" stopColor="#ffd0a0" /><stop offset="1" stopColor="#efb68c" /></linearGradient>
    <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.55" stopColor="#fff" stopOpacity={0.55} /><stop offset="1" stopColor="#fff" /></linearGradient>
    <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-500} y={top} width={2100} height={2000}><rect x={-500} y={top} width={2100} height={peak - top} fill={`url(#${id}a)`} /><rect x={-500} y={peak - 0.5} width={2100} height={1200} fill="#fff" /></mask></defs>
    <rect x={-60} y={top} width={W + 120} height={H - top} fill={`url(#${id}c)`} opacity={o} mask={`url(#${id}m)`} /></g>
);

/* ---------- the men: same soldiers, on Rig 2 (motion in day13-wide2-hits.ts), lit from behind ---------- */
export const Man2: React.FC<{ m: Man; T: number; s: number; pose?: ReturnType<typeof manAt>; fire?: number }> = ({ m, T, s, pose, fire = 0 }) => {
  const k = pose ?? manAt(m, T), y = GROUND + m.lane, hx = k.ox + k.rig.hip[0], { lie, u } = k, hit = u >= 0, face: Face13 = hit ? "pain" : m.face, dir = m.hit?.kind === "back" ? -1 : 1;
  const f = FACE[!hit && fire > 0 ? "fury" : face], w = chestPt(k.rig, WOUND);
  const rifle = <g transform={`translate(${k.rifle.x} ${k.rifle.y}) rotate(${k.rifle.r})`}><Rifle11 /></g>;
  const lit = (id: string, el: React.ReactNode) => <Lit10 id={id} dir={[0.8, -0.5]} rim="#ffc796" shade="#0d1320" u={1 / s} rimS={0.42} shadeO={0.6} bloom={0}><g filter="url(#w2dusk)">{el}</g></Lit10>;
  return (
    <g>
      <path d={`M${hx - lerp(46, 200, lie)},${y - 4} L${hx + lerp(60, 200, lie)},${y - 4} L${hx + lerp(-90, 120, lie)},${y + lerp(215, 60, lie)} L${hx + lerp(-330, -300, lie)},${y + lerp(215, 60, lie)} Z`} fill="url(#w2cast)" filter="url(#w2soft)" />
      <ellipse cx={hx + dir * 10 * lie} cy={y + 8} rx={lerp(84, 235, lie)} ry={13} fill="#0b0908" opacity={0.6} />
      {/* the dropped rifle falls on his far side, so it never covers the body */}
      {hit && <g><ellipse cx={k.ox + k.rifle.x + 45} cy={y - 12} rx={150} ry={7} fill="#0b0908" opacity={0.5 * sm((u - 0.15) / 0.35)} />
        {lit(`${m.id}g`, <g transform={`translate(${k.ox} ${y - 16 * sm(u / 0.5)})`}>{rifle}</g>)}</g>}
      {lit(m.id, <g transform={`translate(${k.ox} ${y})`}><StickRig x={0} y={0} look={SOL13[m.look]} rig={k.rig} hairD={HELMET} eye={f.eye} brow={f.brow}
        head={<g><path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" /><Mouth face={!hit && fire > 0 ? "fury" : face} /></g>}
        torso={<g><path d="M-22,-300 L24,-300 L24,-290 L-22,-290 Z" fill="#4e5344" stroke={INK} strokeWidth={2} /><Hit13 o={hit ? 1 : 0} at={[-4, -318]} /></g>}
        itemF={k.rifle.held ? <g transform={`rotate(${k.rifle.r})`}><Rifle11 /></g> : undefined} /></g>)}
      {hit && <g>
        <Spray x={k.ox + w[0]} y={y + w[1]} t={T} at={m.hit!.at} /></g>}
    </g>
  );
};

/** t = seconds into the shot. only = draw just the first n layers (for checking the depth). */
export const WideField2: React.FC<{ t: number; f: number; men?: boolean; upto?: number; cast?: (s: number) => React.ReactNode }> = ({ t, f, men = true, upto = 9, cast }) => {
  const k = sm(t / BAR), cam: Cam = { s: lerp(0.6, 0.645, k), cx: lerp(1000, 1112, k), cy: 0 }; cam.cy = 1500 - (FEET - H / 2) / cam.s;
  const sk = t >= 0.35 ? Math.max(0, 1 - (t - 0.35) / 0.4) * 10 : 0;
  /** one layer: p = how much of the camera move it takes (0 = sky, 1 = the men, > 1 = nearer than the men) */
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s / S0 - 1) * p; return <g filter={filter}><g transform={`translate(${540 - (cam.cx - CX0) * S0 * p} ${FEET}) scale(${z}) translate(-540 ${-FEET})`}>{children}</g></g>; };
  const r = rng(88), clods = Array.from({ length: 95 }, () => { const u = r(); return [-120 + r() * 1320, 1330 + 470 * u, 5 + 20 * u * (0.5 + r()), r()]; });
  return (
    <g transform={`translate(${sk * Math.sin(t * 93)} ${sk * Math.cos(t * 71)}) translate(540 960) scale(1.02) translate(-540 -960)`}>
      <defs>
        <linearGradient id="w2sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f1725" /><stop offset="0.2" stopColor="#1f2a3e" /><stop offset="0.38" stopColor="#43506a" /><stop offset="0.52" stopColor="#8b8a97" /><stop offset="0.6" stopColor="#d3a98e" /></linearGradient>
        <radialGradient id="w2sun"><stop offset="0" stopColor="#fff0cf" /><stop offset="0.16" stopColor="#ffd59c" stopOpacity={0.95} /><stop offset="0.45" stopColor={FIRE13} stopOpacity={0.5} /><stop offset="1" stopColor={FIRE13} stopOpacity={0} /></radialGradient>
        <linearGradient id="w2g4" gradientUnits="userSpaceOnUse" x1="0" y1="1240" x2="0" y2="1640"><stop offset="0" stopColor="#a78669" /><stop offset="0.16" stopColor="#7a624e" /><stop offset="0.6" stopColor="#4a3e34" /><stop offset="1" stopColor="#2f2924" /></linearGradient>
        <linearGradient id="w2g5" gradientUnits="userSpaceOnUse" x1="0" y1="1500" x2="0" y2="1820"><stop offset="0" stopColor="#5e4d3f" /><stop offset="0.5" stopColor="#3b312a" /><stop offset="1" stopColor="#191613" /></linearGradient>
        <linearGradient id="w2cast" x1="1" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#0b0b0d" stopOpacity={0.6} /><stop offset="1" stopColor="#0b0b0d" stopOpacity={0} /></linearGradient>
        <filter id="w2soft" colorInterpolationFilters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={7} /></filter>
        <filter id="w2smoke" colorInterpolationFilters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={13} /></filter>
        <filter id="w2fg" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" x={-80} y={-80} width={W + 160} height={H + 160}><feGaussianBlur stdDeviation={5.5} /></filter>
        <filter id="w2dusk" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.56 0 0 0 0  0 0.57 0 0 0  0 0 0.64 0 0  0 0 0 1 0" /></filter>
        <filter id="w2mud" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.05" numOctaves={3} seed={7} /><feDiffuseLighting surfaceScale={5} lightingColor="#ffffff"><feDistantLight azimuth={330} elevation={38} /></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in" /></filter>
      </defs>
      {/* 1 sky + the light + smoke */}
      <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="url(#w2sky)" />
      <L p={0.05}>
        <ellipse cx={SUN[0]} cy={SUN[1]} rx={900} ry={760} fill="url(#w2sun)" opacity={0.95 + 0.03 * Math.sin(f * 0.6)} />
        <g filter="url(#w2smoke)">
          <Plume x={905} y={1010} h={1080} w={150} drift={-640} seed={5} f={f} o={0.85} warm={0.9} />
          <Plume x={420} y={1000} h={760} w={92} drift={-420} seed={9} f={f} o={0.6} warm={0.45} />
          {[[120, 60, 420, 70], [700, 20, 520, 84], [980, 210, 330, 48], [240, 250, 300, 40]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#0c1320" opacity={0.5} />)}
        </g>
      </L>
      {/* 2 far ridge: the ruined village */}
      {upto > 1 && <L p={0.12}>
        <g fill="#39414f" stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
          <path d="M196,1040 L196,930 L214,930 L214,862 L232,806 L240,846 L250,862 L250,940 L262,930 L276,952 L300,936 L322,962 L322,1040 Z" />
          <path d="M338,1040 L338,972 L356,950 L368,966 L382,962 L396,986 L396,1040 Z M452,1040 L452,956 L466,964 L474,940 L492,956 L492,986 L508,992 L508,1040 Z M560,1040 L560,990 L584,968 L594,984 L606,980 L606,1040 Z" />
          <path d="M36,1040 L36,966 L58,942 L78,964 L78,984 L96,978 L96,1040 Z M668,1034 L668,985 L682,978 L690,992 L704,988 L704,1034 Z" /></g>
        <path d="M222,884 L222,902 L236,902 L236,884 Q229,872 222,884 Z M354,984 h12 v16 h-12 Z M464,980 h12 v18 h-12 Z M54,980 h12 v16 h-12 Z" fill="#b6a9a6" />
        <path d={edge(21, 1034, 9, 120, (x) => -110 * sm((x - 760) / 420))} fill="#39414f" stroke={INK} strokeWidth={2.5} /></L>}
      <Haze id="w2h1" top={640} peak={1040} o={0.5} />
      {/* 3 the enemy line, with the gun */}
      {upto > 2 && <L p={0.3}>
        {[[70, 120, -5], [168, 86, 6], [610, 104, 4], [708, 70, -8], [1068, 150, 5]].map(([x, h, l], i) => <Tree key={i} x={x} y={1104} h={h} w={17} lean={l} seed={30 + i} c="#2c3038" line={2.5} />)}
        <g transform="translate(905 1074) scale(0.33)"><MGNest13 x={0} y={0} f={f} aim={184} /></g>
        <path d={edge(33, 1100, 9, 80, (x) => -34 * sm((x - 700) / 260))} fill="#332f2e" stroke={INK} strokeWidth={3} />
        <g transform="translate(985 1078) scale(0.3)"><Sandbags x={0} y={0} rows={2} n={4} /></g>
        <g transform="translate(300 1108) scale(0.34)"><Wire x0={0} x1={900} y={0} n={5} /></g></L>}
      <Haze id="w2h2" top={760} peak={1120} o={0.42} />
      {/* the gun's fire comes from its own muzzle, passing behind the men */}
      {upto > 2 && <L p={0.3}><Tracers a={[770, 980]} b={[-80, 1128]} f={f} n={5} w={3.6} seed={9} hit="none" /></L>}
      {/* 4 the shattered wood, kept to the two sides so the men have clear light behind them */}
      {upto > 3 && <L p={0.55}>
        <Tree x={128} y={1196} h={430} w={46} lean={-3} seed={41} c="#2a2826" lit="#ffc796" />
        <Tree x={196} y={1202} h={170} w={28} lean={9} seed={44} c="#2a2826" lit="#ffc796" line={3.5} />
        <Tree x={1046} y={1190} h={520} w={54} lean={4} seed={47} c="#2a2826" />
        <Tree x={968} y={1196} h={190} w={28} lean={-9} seed={48} c="#2a2826" line={3.5} />
        <path d={edge(52, 1192, 11, 70)} fill="#4a4038" stroke={INK} strokeWidth={4} />
        <Crater x={420} y={1226} rx={92} ry={13} k={1} id="w2c0" /></L>}
      {/* the shell bursts beyond the wood, inside the haze and on the light's side: it adds no second light direction */}
      {upto > 3 && <L p={0.7}><Blast13 x={1012} y={1232} k={(t - 0.3) / 1.6} s={0.36} seed={4} id="w2b" scorch={false} /></L>}
      <Haze id="w2h3" top={860} peak={1200} o={0.3} />
      {/* 5 the mud they run on */}
      {upto > 4 && <L p={1}>
        <path d={edge(61, 1262, 8, 75)} fill="url(#w2g4)" {...ink(5)} /><path d={edge(61, 1262, 8, 75)} filter="url(#w2mud)" style={{ mixBlendMode: "overlay" }} opacity={0.32} />
        <path d={edge(61, 1268, 8, 75)} fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} />
        <Crater x={120} y={1392} rx={150} ry={26} water={0.9} k={0.7} id="w2c1" /><Crater x={655} y={1424} rx={190} ry={34} water={1} k={1} id="w2c2" /><Crater x={985} y={1352} rx={120} ry={18} k={1} id="w2c3" />
        {clods.filter((c) => c[1] < 1540).map(([x, y, q, a], i) => <g key={i} transform={`translate(${x} ${y})`}><ellipse rx={q} ry={q * 0.5} fill={a < 0.5 ? "#4d4137" : "#5f5145"} {...ink(3)} /><path d={`M${-q * 0.2},${-q * 0.3} Q${q * 0.4},${-q * 0.42} ${q * 0.75},${-q * 0.08}`} stroke="#e2b48c" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.7} /></g>)}
      </L>}
      {men && upto > 4 && <SideCam {...cam}>
        {cast ? cast(cam.s) : MEN.map((m) => <Man2 key={m.id} m={m} T={t} s={cam.s} />)}
        <Wire x0={1660} x1={2240} y={ground13(1900) + 34} n={3} />
      </SideCam>}
      {/* 6 the near shell holes, falling into shadow */}
      {upto > 5 && <L p={1.35}>
        <path d={edge(73, 1560, 20, 130, (x) => 34 * Math.sin(x * 0.005))} fill="url(#w2g5)" {...ink(6)} /><path d={edge(73, 1560, 20, 130, (x) => 34 * Math.sin(x * 0.005))} filter="url(#w2mud)" style={{ mixBlendMode: "overlay" }} opacity={0.26} />
        <Crater x={430} y={1672} rx={270} ry={52} water={1} k={0.62} id="w2c4" />
        <path d="M760,1700 L1010,1606 L1022,1628 L776,1726 Z M842,1734 L1090,1690 L1094,1714 L850,1760 Z" fill="#4b3b2c" {...ink(5)} /><path d="M768,1698 L1010,1608" stroke="#d9a67c" strokeWidth={3} opacity={0.6} /></L>}
      <Rain13 f={f} o={0.5} />
      {/* 7 foreground: dark, slightly out of focus */}
      {upto > 6 && <L p={1.8} filter="url(#w2fg)">
        <Tree x={6} y={1960} h={1660} w={165} lean={0.6} seed={81} c="#0b0d11" line={0} />
        <path d={edge(91, 1828, 18, 140, (x) => -60 * sm((x - 560) / 500) - 50 * sm((260 - x) / 300))} fill="#0a0a0b" />
        <g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M352,1880 L392,1604" /><path d="M930,1880 L886,1520" /></g>
        <Coil x0={150} x1={1190} y={1828} r={104} w={7} c="#0a0b0e" n={12} /></L>}
      <Vignette id="w2v" v={0.34} />
    </g>
  );
};
export const Wide2Shot: React.FC<{ men?: boolean; upto?: number }> = (p) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><WideField2 t={f / 30} f={f} {...p} /></svg></AbsoluteFill>; };
/** the OLD shot without its men (only for measuring how they stand out) */
export const OldEmpty: React.FC = () => { const f = useCurrentFrame() / 2, t = f / 30, k = sm(t / BAR), q = t >= 0.35 ? Math.max(0, 1 - (t - 0.35) / 0.4) : 0, gun = NEST13_MUZZLE(NEST13_POS[0], NEST13_POS[1] + 6, 1, 186);
  return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><g transform={`translate(${10 * q * Math.sin(t * 93)} ${10 * q * Math.cos(t * 71)})`}>
    <SideCam s={lerp(0.52, 0.56, k)} cx={lerp(1150, 1260, k)} cy={lerp(950, 960, k)}><SetField13 f={f} tracers={false} /><Blast13 x={1700} y={ground13(1700)} k={(t - 0.3) / 1.6} s={1.1} seed={4} id="b1a" />
      <Tracers a={gun} b={[1300, ground13(1300) - 260]} f={f} n={6} w={7} seed={9} hit="none" /><Tracers a={gun} b={[900, ground13(900) - 20]} f={f + 5} n={4} w={7} seed={3} /></SideCam><FieldLight13 f={f} /><Rain13 f={f} o={0.6} /></g></svg></AbsoluteFill>; };
