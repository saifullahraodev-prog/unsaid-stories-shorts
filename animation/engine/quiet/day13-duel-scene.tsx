// Day 13 remake, the trench fight: set in depth layers + the two men. Motion lives in day13-duel.ts.
// Light = the burning front beyond the trench, seen through a stretch of wall that a shell has blown open: the two men fight
// DARK against that bright gap; the standing walls, the near mud and the blurred foreground fall into shadow around it.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { HELMET } from "./day08-props";
import { HELMET_EN } from "./day11-cast";
import { Lit10 } from "./day10-keys";
import { Rifle11 } from "./day11-props";
import { Wire } from "./day11-sets";
import { FIRE13 } from "./day13-sets";
import { ENEMY13, FACE, Face13, GasMask, Hit13, Mouth, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { StickRig } from "./rig2-stick";
import { runRig, run2Stride } from "./rig2-gait";
import { CUT, enemy, Fighter, HITS, ours, story, WALL, WX } from "./day13-duel";

const INK = "#121416", FLOOR = 1380;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type Cam = { s: number; cx: number };
export const duelCam = (t: number): Cam => {
  if (t < CUT) { const k = sm((t - 0.45) / 0.55); return { s: lerp(1.12, 1.22, sm(t / CUT)), cx: lerp(120, 40, k) }; }
  const p = sm((t - CUT) / 0.9), f = sm((t - 2.86) / 0.62); return { s: lerp(lerp(1.46, 1.54, p), 1.08, f), cx: lerp(110, 318, f) };
};
export const Rock: React.FC<{ seed: number; x: number; y: number; r: number; c?: string }> = ({ seed, x, y, r, c = "#4a3e34" }) => { const q = rng(seed), p = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283, k = r * (0.75 + q() * 0.5); return `${(x + Math.cos(a) * k * 1.3).toFixed(1)},${(y + Math.sin(a) * k * 0.8).toFixed(1)}`; }); return <polygon points={p.join(" ")} fill={c} {...ink(3)} />; };
export const Bag: React.FC<{ x: number; y: number; w?: number; c: string; lit: string; flip?: boolean }> = ({ x, y, w = 122, c, lit }) => <g transform={`translate(${x} ${y})`}>
  <path d={`M8,0 Q-9,-25 8,-50 Q${w / 2},-60 ${w - 8},-50 Q${w + 9},-25 ${w - 8},0 Q${w / 2},9 8,0 Z`} fill={c} {...ink(4)} /><path d={`M${w * 0.5},-49 Q${w * 0.8},-50 ${w - 9},-43 Q${w - 1},-26 ${w - 9},-8`} stroke={lit} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.75} /><path d={`M18,-16 q12,-3 20,1 M${w * 0.4},-28 q10,-3 18,0`} stroke={INK} strokeWidth={2} fill="none" opacity={0.4} /></g>;
/** one standing stretch of trench wall: planks behind posts, sandbags along the top, a torn end where the shell hit */
const Wall: React.FC<{ x0: number; x1: number; torn: 1 | -1; seed: number }> = ({ x0, x1, torn, seed }) => {
  const r = rng(seed), n = 9, ph = 62, T = -n * ph;
  return <g>
    {Array.from({ length: n }, (_, i) => { const j = 26 + r() * 74, y = T + i * ph, a = torn === 1 ? x0 : x0 - j, b = torn === 1 ? x1 + j : x1, e = torn === 1 ? b : a, s = torn;
      return <g key={i}><path d={torn === 1 ? `M${a},${y} L${e - 14},${y + 2} L${e + 8},${y + 16} L${e - 10},${y + 28} L${e + 2},${y + 44} L${e - 16},${y + ph} L${a},${y + ph} Z` : `M${b},${y} L${e + 14},${y + 2} L${e - 8},${y + 18} L${e + 12},${y + 30} L${e - 4},${y + 46} L${e + 16},${y + ph} L${b},${y + ph} Z`} fill={["#5b4a3a", "#524334", "#625040"][i % 3]} {...ink(4)} />
        <path d={`M${lerp(a, b, 0.15)},${y + 20} H${lerp(a, b, 0.5)} M${lerp(a, b, 0.4)},${y + 42} H${lerp(a, b, 0.8)}`} stroke={INK} strokeWidth={2} opacity={0.35} />
        {s === 1 && <path d={`M${e - 14},${y + 5} L${e + 5},${y + 16}`} stroke="#ffcf9a" strokeWidth={4} strokeLinecap="round" opacity={0.8} />}</g>; })}
    {(torn === 1 ? [x1 - 60, x1 - 300] : [x0 + 60, x0 + 300]).map((x) => <g key={x}><rect x={x - 19} y={T - 30} width={38} height={-T + 40} fill="#443628" {...ink(5)} /><path d={`M${x + 13},${T - 24} V0`} stroke="#c99768" strokeWidth={4} opacity={0.55} /></g>)}
    {[0, 1].map((k) => Array.from({ length: 6 }, (_, i) => { const x = torn === 1 ? x1 - 132 - i * 120 - k * 50 : x0 + 14 + i * 120 + k * 50; return <Bag key={`${k}${i}`} x={x} y={T - k * 48 + 4} c={["#6d6f6c", "#62655f"][(i + k) % 2]} lit="#ffd2a2" />; }))}
  </g>;
};
/* ---------- the two men ---------- */
export const Man: React.FC<{ f: Fighter; look: typeof ENEMY13; en?: boolean; face?: Face13; hitO?: number; glint?: number; gunEl?: React.ReactNode }> = ({ f, look, en, face = "stern", hitO = 0, glint, gunEl }) => {
  const F = FACE[face], gun = <Rifle11 />;
  return <g>{f.free && <g transform={`translate(${f.gun.x} ${f.gun.y}) rotate(${f.gun.r})`}>{gun}</g>}
    <StickRig x={0} y={0} look={look} rig={f.rig} hairD={en ? HELMET_EN : HELMET} eye={en ? "none" : F.eye} brow={en ? undefined : F.brow}
      head={en ? <GasMask glint={glint} /> : <g><path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" /><Mouth face={face} /></g>}
      torso={<g><path d="M-22,-300 L24,-300 L24,-290 L-22,-290 Z" fill={en ? "#1d1f22" : "#4e5344"} stroke={INK} strokeWidth={2} /><Hit13 o={hitO} at={[-4, -318]} /></g>}
      itemF={f.free ? undefined : gunEl ? <g transform={`rotate(${f.gun.r})`}>{gunEl}</g> : <g transform={`rotate(${f.gun.r})`}>{gun}</g>} /></g>;
};
export const Lit: React.FC<{ id: string; s: number; k?: string; children: React.ReactNode }> = ({ id, s, k = "url(#dudusk)", children }) => <Lit10 id={id} dir={[0.75, -0.6]} rim="#ffcf9e" shade="#0d1320" u={1.15 / s} rimS={0.5} shadeO={0.5} bloom={0}><g filter={k}>{children}</g></Lit10>;
export const CastSh: React.FC<{ x: number; w: number; o?: number }> = ({ x, w, o = 1 }) => <g opacity={o}><path d={`M${x - w * 0.6},-2 L${x + w * 0.7},-2 L${x - w * 0.2},150 L${x - w * 2.2},150 Z`} fill="url(#ducast)" filter="url(#dusoft)" /><ellipse cx={x} cy={7} rx={w} ry={12} fill="#0b0908" opacity={0.6} /></g>;
/** the burst where a blow lands: short ink-edged spikes + flying bits; k = 0..1 */
export const Burst: React.FC<{ x: number; y: number; u: number; r: number; c: string; seed: number; bits?: string; n?: number; g?: number; dir?: number }> = ({ x, y, u, r, c, seed, bits, n = 9, g = 900, dir = 0 }) => {
  if (u < 0 || u > 0.75) return null; const q = rng(seed), k = c01(u / 0.13);
  return <g transform={`translate(${x} ${y})`}>
    {u < 0.13 && <path d={Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * 6.283 + seed, l = (i % 2 ? 0.34 : 0.8 + 0.4 * q()) * r * (0.55 + 0.45 * k); return `${i ? "L" : "M"}${(Math.cos(a) * l).toFixed(1)},${(Math.sin(a) * l).toFixed(1)}`; }).join(" ") + " Z"} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={u < 0.09 ? 1 : 1 - (u - 0.09) / 0.04} />}
    {bits && Array.from({ length: 12 }, (_, i) => { const a = q() * 6.283, v = (150 + 330 * q()), px = Math.cos(a) * v * u + dir * 170 * u, py = (Math.sin(a) * v - 170) * u + g * u * u, z = 5 + 8 * q(); return <g key={i} opacity={1 - sm((u - 0.45) / 0.3)} transform={`translate(${px} ${py}) rotate(${u * 700 * (q() - 0.5)})`}><path d={`M${-z},${-z * 0.3} L${z},${-z * 0.45} L${z * 0.8},${z * 0.4} L${-z * 0.7},${z * 0.35} Z`} fill={bits} {...ink(2.5)} /></g>; })}
  </g>;
};
export const Puff: React.FC<{ x: number; y: number; u: number; s?: number; c?: string; seed?: number }> = ({ x, y, u, s = 1, c = "#a58a70", seed = 3 }) => { if (u < 0 || u > 0.9) return null; const q = rng(seed); return <g opacity={0.6 * (1 - sm(u / 0.9))} filter="url(#dusoft)">{Array.from({ length: 7 }, (_, i) => { const a = -q() * 3.14, d = s * 95 * (1 - Math.exp(-u * 6)) * (0.4 + q()); return <circle key={i} cx={x + Math.cos(a) * d * 1.4} cy={y + Math.sin(a) * d * 0.6 - 30 * u} r={s * (16 + 34 * c01(u * 3)) * (0.7 + 0.5 * q())} fill={c} />; })}</g>; };

/** gradients + filters shared by the remake scenes */
export const DuDefs: React.FC = () => (
      <defs>
        <linearGradient id="dusky" gradientUnits="userSpaceOnUse" x1="0" y1={-1500} x2="0" y2="0"><stop offset="0" stopColor="#141b2a" /><stop offset="0.28" stopColor="#2c3750" /><stop offset="0.5" stopColor="#6b6c80" /><stop offset="0.68" stopColor="#c69a83" /><stop offset="0.8" stopColor="#efc095" /></linearGradient>
        <radialGradient id="dusun"><stop offset="0" stopColor="#fff2d4" /><stop offset="0.2" stopColor="#ffdba6" stopOpacity={0.95} /><stop offset="0.5" stopColor={FIRE13} stopOpacity={0.45} /><stop offset="1" stopColor={FIRE13} stopOpacity={0} /></radialGradient>
        <linearGradient id="dumud" gradientUnits="userSpaceOnUse" x1="0" y1={-30} x2="0" y2={420}><stop offset="0" stopColor="#8a6d55" /><stop offset="0.3" stopColor="#5a493b" /><stop offset="1" stopColor="#1d1916" /></linearGradient>
        <linearGradient id="durub" gradientUnits="userSpaceOnUse" x1="0" y1={-190} x2="0" y2={20}><stop offset="0" stopColor="#c19a78" /><stop offset="1" stopColor="#86694f" /></linearGradient>
        <linearGradient id="ducast" x1="1" y1="0" x2="0.2" y2="1"><stop offset="0.1" stopColor="#0b0b0d" stopOpacity={0.6} /><stop offset="1" stopColor="#0b0b0d" stopOpacity={0} /></linearGradient>
        <filter id="dusoft" colorInterpolationFilters="sRGB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={8} /></filter>
        <filter id="dusmoke" colorInterpolationFilters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={13} /></filter>
        <filter id="dufg" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" x={-100} y={-100} width={W + 200} height={H + 200}><feGaussianBlur stdDeviation={6} /></filter>
        <filter id="dudusk" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.72 0 0 0 0  0 0.72 0 0 0  0 0 0.77 0 0  0 0 0 1 0" /></filter>
        <filter id="dudusk2" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.5 0 0 0 0.03  0 0.5 0 0 0.03  0 0 0.55 0 0.04  0 0 0 1 0" /></filter>
        <filter id="duwall" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.62 0 0 0 0  0 0.62 0 0 0  0 0 0.68 0 0.01  0 0 0 1 0" /></filter>
        <filter id="duen" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.82 0 0 0 0.045  0 0.82 0 0 0.05  0 0 0.88 0 0.075  0 0 0 1 0" /></filter>
        <filter id="dugrain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.05" numOctaves={3} seed={4} /><feDiffuseLighting surfaceScale={5} lightingColor="#ffffff"><feDistantLight azimuth={330} elevation={38} /></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in" /></filter>
      </defs>
);
export const DuelScene: React.FC<{ T: number; f: number; men?: boolean }> = ({ T, f, men = true }) => {
  const t = story(T), cam = duelCam(T), a = ours(t), b = enemy(t);
  const sk = HITS.reduce((v, [at, , amp]) => { const u = T - at, k = u >= 0 ? Math.max(0, 1 - u / 0.38) ** 2 * amp : 0; return [v[0] + k * Math.sin(u * 95 + 1.4), v[1] + k * Math.cos(u * 78)]; }, [0, 0]);
  /** a layer: p = parallax share (0 sky .. 1 the men .. >1 nearer); drawn in world units, floor y = 0 */
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const u = HITS.map(([at]) => T - at), face: Face13 = t < 0.3 ? "fury" : t < 0.9 ? "stern" : t < 1.2 ? "pain" : t < 1.9 ? "fear" : t < 3.0 ? "fury" : "stern";
  const S = a.rig, hipA = S.hip[0], hipB = WX - b.rig.hip[0], lieB = sm((t - 3.05) / 0.3), small = story(((T + 0.7) % 1.85));
  const clash: Pt2 = [122, -420];
  const run = (x0: number, id: string, look: number, ph: number) => { const g = runRig(ph + 560 * T / run2Stride(0.85), 0.85); return <g transform={`translate(${x0} 0)`}><StickRig x={0} y={0} look={SOL13[look]} rig={g.rig} hairD={HELMET} eye="open" itemF={<g transform="rotate(-12)"><Rifle11 /></g>} /></g>; };
  return (
    <g transform={`translate(${540 + sk[0]} ${960 + sk[1]}) scale(1.03) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky, the fire, smoke */}
      <L p={0.08}><rect x={-900} y={-1700} width={2000} height={2600} fill="url(#dusky)" /><ellipse cx={150} cy={-430} rx={760} ry={680} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={330} y={-500} h={980} w={150} drift={-560} seed={5} f={f} o={0.8} warm={0.9} /><Plume x={-170} y={-470} h={760} w={96} drift={-260} seed={9} f={f} o={0.55} warm={0.4} /></g></L>
      {/* 2 far ridge, pale in the haze */}
      <L p={0.2}><path d={edge(23, -350, 12, 110)} fill="#4a505c" stroke={INK} strokeWidth={2.5} />{[[-150, 130, -5], [-60, 88, 7], [262, 150, 5], [352, 96, -8]].map(([x, h, l], i) => <Tree key={i} x={x} y={-346} h={h} w={18} lean={l} seed={60 + i} c="#4a505c" line={2.5} />)}</L>
      <g transform={`translate(0 ${FLOOR - 1300})`}><Haze id="duh1" top={500} peak={960} o={0.55} /></g>
      {/* 3 the field above: the rest of the battle goes on */}
      <L p={0.45}><path d={edge(37, -262, 10, 90)} fill="#6a594c" stroke={INK} strokeWidth={3} /><g transform="translate(150 -262) scale(0.4)"><Wire x0={0} x1={700} y={0} n={4} /></g>
        {men && <g filter="url(#dudusk2)"><g transform="translate(262 -262) scale(0.34)"><g><Man f={ours(small)} look={SOL13[1]} /></g><g transform={`translate(${WX} 0) scale(-1 1)`}><Man f={enemy(small)} look={ENEMY13} en /></g></g>
          <g transform="translate(-330 -262) scale(0.34)">{run(-560, "r1", 2, 0.2)}{run(-1120, "r2", 0, 0.7)}</g></g>}</L>
      <g transform={`translate(0 ${FLOOR - 1300})`}><Haze id="duh2" top={640} peak={1090} o={0.42} /></g>
      {/* 4 the broken wall */}
      <L p={0.88}>
        <path d={edge(41, -128, 16, 80, (x) => -46 * sm((-60 - x) / 200) - 60 * sm((x - 330) / 160))} fill="url(#durub)" {...ink(5)} />
        {[[-70, -120, 26], [20, -112, 17], [120, -124, 30], [230, -116, 20], [300, -128, 26], [-20, -70, 20], [180, -66, 24]].map(([x, y, r], i) => <Rock key={i} seed={i + 5} x={x} y={y} r={r} c={["#8d7059", "#7d634e"][i % 2]} />)}
        <path d="M30,-96 L196,-168 L206,-146 L44,-72 Z M250,-60 L330,-214 L352,-204 L276,-48 Z" fill="#6d5540" {...ink(4)} />
        <g filter="url(#duwall)"><Wall x0={-1100} x1={-190} torn={1} seed={8} /></g>
        <g filter="url(#duwall)"><Wall x0={600} x1={1500} torn={-1} seed={12} /></g></L>
      {/* 5 the trench floor */}
      <L p={1}>
        <path d={edge(55, -34, 6, 80)} fill="url(#dumud)" {...ink(5)} /><path d={edge(55, -34, 6, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><path d={edge(55, -29, 6, 80)} fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} />
        {Array.from({ length: 15 }, (_, i) => { const x = -690 + i * 104, d = (i * 37) % 9 - 4; return <g key={i}><path d={`M${x + d},-8 L${x + 90 + d},-10 L${x + 82 + d},30 L${x - 10 + d},32 Z`} fill={["#7b6148", "#6e5640", "#846a50"][i % 3]} {...ink(4)} /><path d={`M${x + 8 + d},-3 L${x + 82 + d},-5`} stroke="#e8b98e" strokeWidth={3} opacity={0.6} /></g>; })}
        <Crater x={-250} y={112} rx={190} ry={30} water={1} k={0.8} id="duc1" /><Crater x={330} y={168} rx={250} ry={40} water={1} k={0.75} id="duc2" />
        {/* the corner of sandbags he is slammed against, a post in front of it */}
        <g filter="url(#duwall)">{Array.from({ length: 11 }, (_, r) => [0, 1, 2, 3, 4].map((i) => <Bag key={`${r}${i}`} x={WALL - 136 - i * 121 - (r % 2) * 48 + (r * 13) % 9} y={2 - r * 47} c={["#5d605e", "#545754", "#666864"][(r + i) % 3]} lit={i ? "#8d8a80" : "#ffcf9e"} />))}</g>
        <g transform={`rotate(${1.6 * Math.max(0, 1 - Math.abs(u[1]) / 0.3) * (u[1] >= 0 ? 1 : 0) + 1.2 * (u[2] >= 0 ? Math.max(0, 1 - u[2] / 0.3) : 0)} ${WALL} 0)`}><rect x={WALL - 34} y={-590} width={32} height={596} fill="#5b4632" {...ink(5)} /><path d={`M${WALL - 8},-584 V-4`} stroke="#ffcf9e" strokeWidth={4} opacity={0.7} />
          {u[2] >= 0 && <path d={`M${WALL + 2},-424 L${WALL - 20},-410 L${WALL - 8},-398 L${WALL - 24},-386 L${WALL + 2},-370 Z`} fill="#1c1611" stroke={INK} strokeWidth={3} />}</g>
      </L>
      {men && <L p={1}>
        <CastSh x={hipA} w={78} /><CastSh x={hipB + 40 * lieB} w={lerp(78, 235, lieB)} />
        <Lit id="duE" s={cam.s} k="url(#duen)"><g transform={`translate(${WX} 0) scale(-1 1)`}><Man f={b} look={ENEMY13} en glint={0.8} /></g></Lit>
        <Lit id="duS" s={cam.s}><Man f={a} look={SOL13[0]} face={face} /></Lit>
        <Burst x={clash[0]} y={clash[1]} u={u[0]} r={92} c="#ffe7a8" seed={1} bits="#ffd27a" n={8} />
        <Puff x={WALL + 6} y={-330} u={u[1]} s={1.2} seed={6} /><Burst x={WALL + 10} y={-560} u={u[1] - 0.03} r={0} c="#fff" seed={5} bits="#7d6753" g={1500} dir={0.8} />
        <Burst x={WALL + 8} y={-395} u={u[2]} r={74} c="#ffe2b0" seed={3} bits="#a5805a" dir={1.4} />
        <Burst x={218} y={-266} u={u[3]} r={86} c="#fff3d6" seed={7} n={8} />
        <Burst x={176} y={-378} u={u[4]} r={118} c="#fff3d6" seed={2} n={11} />
        <Puff x={hipB + 20} y={-6} u={T - 3.27} s={1.3} seed={9} /><Puff x={hipB + 170} y={-6} u={T - 3.38} s={1.4} seed={12} />
      </L>}
      {/* 6 near mud, in shadow */}
      <L p={1.3}><path d={edge(71, 262, 18, 120, (x) => 26 * Math.sin(x * 0.006))} fill="#211c18" {...ink(6)} /><path d="M-330,330 L-60,262 L-52,286 L-318,358 Z" fill="#3a2d22" {...ink(5)} />{[[80, 300, 20], [190, 330, 30], [-420, 300, 26], [300, 296, 16]].map(([x, y, r], i) => <Rock key={i} seed={20 + i} x={x} y={y} r={r} c="#2f2822" />)}</L>
      {/* 7 foreground, dark and out of focus */}
      <g filter="url(#dufg)" transform={`translate(${-(cam.cx - 100) * 0.35} ${(cam.s - 1.2) * 260})`}>
        <path d="M-300,2300 V1735 Q-60,1690 120,1742 Q330,1800 560,1784 Q800,1760 960,1700 Q1120,1650 1500,1690 V2300 Z" fill="#0a0a0b" />
        <g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M176,1800 L214,1500" /><path d="M640,1830 L604,1590" /></g><Coil x0={-60} x1={780} y={1770} r={84} w={7} c="#0a0b0e" n={8} />
        <path d="M1120,2100 L1090,-300 L1500,-300 L1500,2100 Z M880,330 L1200,214 L1200,300 L892,398 Z" fill="#0a0b0e" /></g>
      {/* embers drifting across the gap */}
      <g>{Array.from({ length: 26 }, (_, i) => { const q = rng(200 + i), x0 = q() * 1200, y0 = q() * 1500, v = 1.4 + q() * 2.4; return <circle key={i} cx={((x0 - f * v * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * v * 1.6) % 1500) + 8 * Math.sin(f * 0.09 + i)} r={1.8 + q() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * q()} />; })}</g>
      {u[4] >= 0 && u[4] < 0.034 && <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#ffe0b0" opacity={0.16} style={{ mixBlendMode: "screen" }} />}
      <Vignette id="duv" v={0.4} />
    </g>
  );
};
type Pt2 = [number, number];
export const DuelShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><DuelScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
