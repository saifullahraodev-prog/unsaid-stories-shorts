// Day 15 ("HE LIED") sets, empty of people. Scale as the cast: a man at s = 1 ~490 px (1.75 m), 1 m ~280 px.
//   1  Living room (screen units 1080x1920, NIGHT): warm floor lamp, sofa, a shelf with his old helmet + dog tags, rain on
//      the window, an open box of old things on the coffee table (where the kid found the photo). LR_F = floor line.
//   2  Ruins (ONE long side-on world at DUSK, SideCam, world units, F15 = ground). Left -> right, in story order:
//      the ridge (friend drops on it) -> the rubble pile (dad pinned) -> the street (tank rolls in from the right)
//      -> the low wall (grenades over it) -> the sniper's building (high window) -> the mud run -> the concrete bunker.
//   3  Bunker inside (screen units): concrete walls, a slit of dusk light from the doorway, dust falling.
// Props: Tank15 (the enemy tank, ~6 m, Day 13 tank in dark enemy paint, facing LEFT), Jet15 (fighter, side view), Bomb15.
import React from "react";
import { AbsoluteFill } from "remotion";
import { rng, W, H, BOLD } from "./kit";
import { Light, Vignette, ink } from "./day01-sets";
import { MotivatedLight } from "./lighting";
import { Smoke as FireSmoke } from "./day05-sets";
import { SideCam } from "./day10-sets";
import { Flames } from "./day11-sets";
import { Lit10 } from "./day10-keys";
import { Tank13 } from "./day13-sets";
import { HELMET } from "./day08-props";
import { DadY15, Friend15, DadNow15, Kid15, Enemy15, Rifle15, Rpg15, Q_PINNED, Q_RPG, Q_AIM, Q_SLUMP, Q_PHOTO, Photo15, Teddy } from "./day15hl-cast";

type Pt = [number, number];
const INK = "#121416";
export const DUSK15 = "#ff9a52", FIRE15 = "#ff8f45", LAMP15 = "#ffcf8a", MOON15 = "#9fb4d8";
const Grad: React.FC<{ id: string; stops: [number, string, number?][]; x2?: number; y2?: number }> = ({ id, stops, x2 = 0, y2 = 1 }) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</linearGradient>
);
const Smoke: React.FC<React.ComponentProps<typeof FireSmoke>> = (p) => <g style={{ filter: "saturate(0.25)" }}><FireSmoke {...p} /></g>;
const Rain: React.FC<{ f: number; x0: number; y0: number; w: number; h: number; n?: number; seed?: number }> = ({ f, x0, y0, w, h, n = 40, seed = 3 }) => {
  const r = rng(seed);
  return <g stroke="#cfe0f5" strokeLinecap="round">{Array.from({ length: n }).map((_, i) => { const x = x0 + r() * w, sp = 26 + r() * 18, y = y0 + ((r() * h + f * sp) % h), l = 24 + r() * 30;
    return <path key={i} d={`M${x},${y} L${x - l * 0.15},${Math.min(y0 + h, y + l)}`} strokeWidth={1.4} opacity={0.2 + r() * 0.3} />; })}</g>;
};

/* ================= 1) LIVING ROOM (screen units) ================= */
export const LR_F = 1560, SOFA_X = 560, TABLE_X = 740, DAD_SIT_X = 340, KID_X = 950, LAMP_X = 150, WIN_X = 820, SHELF_X = 330;
export const SetLiving15: React.FC<{ f?: number; id?: string; noBox?: boolean }> = ({ f = 0, id = "lr", noBox }) => {
  const r = rng(15);
  return (
    <g>
      <defs><Grad id={`${id}w`} stops={[[0, "#4a3a32"], [1, "#2e241f"]]} /><Grad id={`${id}fl`} stops={[[0, "#5a3f2c"], [1, "#2a1d15"]]} />
        <Grad id={`${id}nt`} stops={[[0, "#0d1322"], [1, "#1f2a40"]]} /><Grad id={`${id}so`} stops={[[0, "#5b6f7a"], [1, "#3a4851"]]} /></defs>
      {/* wall + soft vertical wallpaper stripes + skirting */}
      <rect width={W} height={LR_F} fill={`url(#${id}w)`} />
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 96} y={0} width={44} height={LR_F} fill="#ffffff" opacity={0.025} />)}
      <rect y={LR_F - 40} width={W} height={40} fill="#3a2b22" {...ink(4)} />
      {/* the window (right): night rain, city lights far off */}
      <g transform={`translate(${WIN_X} 520)`}>
        <rect x={-190} y={0} width={380} height={520} fill={`url(#${id}nt)`} {...ink(6)} />
        {[[-150, 430, 50, 90], [-90, 400, 40, 120], [-40, 440, 70, 80], [40, 380, 46, 140], [100, 420, 60, 100]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#141a28" />{[0, 1, 2].map((k) => <rect key={k} x={x + 8 + (k % 2) * 18} y={y + 12 + k * 26} width={8} height={10} fill="#ffd58a" opacity={0.6} />)}</g>)}
        <circle cx={110} cy={90} r={34} fill="#dfe8f8" opacity={0.85} /><circle cx={110} cy={90} r={80} fill={MOON15} opacity={0.15} />
        <Rain f={f} x0={-190} y0={0} w={380} h={520} n={34} />
        {Array.from({ length: 9 }).map((_, i) => { const x = -170 + r() * 340, y = 40 + ((r() * 460 + f * (1 + r())) % 460); return <ellipse key={i} cx={x} cy={y} rx={3} ry={5} fill="#cfe0f5" opacity={0.5} />; })}
        <path d="M0,0 L0,520 M-190,260 L190,260" stroke="#3a2b22" strokeWidth={14} />
        <rect x={-210} y={520} width={420} height={26} rx={4} fill="#4a3628" {...ink(5)} />
        {/* curtains */}
        <path d="M-250,-40 Q-220,260 -240,600 L-180,600 Q-200,260 -190,-40 Z" fill="#7a3d34" {...ink(4)} /><path d="M250,-40 Q220,260 240,600 L180,600 Q200,260 190,-40 Z" fill="#7a3d34" {...ink(4)} />
        <rect x={-270} y={-56} width={540} height={18} rx={9} fill="#2a1d15" {...ink(3)} />
      </g>
      {/* the shelf (left-centre): his old helmet, dog tags hanging, a medal box, books */}
      <g transform={`translate(${SHELF_X} 760)`}>
        <rect x={-170} y={0} width={340} height={22} fill="#5a3f2c" {...ink(4)} />
        <g transform="translate(-70 0) scale(0.42)"><path d={HELMET} transform="translate(0 446)" fill="#5f6559" stroke={INK} strokeWidth={8} /></g>
        <path d="M-10,0 L-6,40 M4,0 L2,46" stroke="#9aa0a6" strokeWidth={2} /><rect x={-16} y={38} width={18} height={26} rx={5} fill="#c2c7cc" {...ink(2)} /><rect x={-4} y={44} width={18} height={26} rx={5} fill="#aeb4b9" {...ink(2)} />
        {[[40, 54, "#6a3a30"], [64, 60, "#3e5566"], [86, 48, "#7a6a3a"], [104, 58, "#4a4a5a"]].map(([x, h, c], i) => <rect key={i} x={x as number} y={-(h as number)} width={20} height={h as number} fill={c as string} {...ink(3)} />)}
        <rect x={130} y={-26} width={34} height={26} rx={3} fill="#2a2a3a" {...ink(3)} />
      </g>
      {/* a framed picture on the wall over the sofa: kid's drawing */}
      <g transform="translate(560 640)"><rect x={-90} y={-70} width={180} height={140} fill="#f2ecdf" stroke="#3a2b22" strokeWidth={10} /><path d="M-60,40 L-30,-10 L0,40 Z" fill="#6fbf73" /><circle cx={40} cy={-30} r={18} fill="#ffcf6a" /><path d="M-70,44 L70,44" stroke="#5aa0d8" strokeWidth={6} /></g>
      {/* the floor + rug */}
      <rect y={LR_F} width={W} height={H - LR_F} fill={`url(#${id}fl)`} />
      {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M0,${LR_F + 30 + i * 52} L${W},${LR_F + 30 + i * 52}`} stroke="#1f150f" strokeWidth={3} opacity={0.5} />)}
      <ellipse cx={560} cy={LR_F + 130} rx={460} ry={90} fill="#6a4a3a" {...ink(4)} /><ellipse cx={560} cy={LR_F + 130} rx={400} ry={70} fill="none" stroke="#8a6248" strokeWidth={8} />
      {/* the sofa (seat at 0.45 m), back to the wall */}
      <g transform={`translate(${SOFA_X} ${LR_F})`}>
        <path d="M-330,-250 Q-330,-330 -260,-330 L260,-330 Q330,-330 330,-250 L330,-120 L-330,-120 Z" fill={`url(#${id}so)`} {...ink(6)} />
        <rect x={-330} y={-124} width={660} height={84} rx={20} fill="#4f616b" {...ink(6)} />
        <path d="M0,-122 L0,-44" stroke={INK} strokeWidth={4} />
        <rect x={-380} y={-230} width={90} height={190} rx={36} fill="#566a74" {...ink(6)} /><rect x={290} y={-230} width={90} height={190} rx={36} fill="#566a74" {...ink(6)} />
        <rect x={-300} y={-40} width={22} height={40} fill="#2a1d15" /><rect x={278} y={-40} width={22} height={40} fill="#2a1d15" />
        <rect x={-220} y={-250} width={130} height={100} rx={20} fill="#b38a4a" {...ink(4)} transform="rotate(-8 -155 -200)" />
      </g>
      {/* the floor lamp (left): the warm key */}
      <g transform={`translate(${LAMP_X} ${LR_F})`}>
        <ellipse cx={0} cy={-4} rx={60} ry={12} fill="#2a2420" {...ink(4)} /><path d="M0,-4 L0,-640" stroke={INK} strokeWidth={14} /><path d="M0,-4 L0,-640" stroke="#3a3430" strokeWidth={8} />
        <path d="M-90,-640 L90,-640 L60,-780 L-60,-780 Z" fill="#f3d9a6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-80,-646 L80,-646" stroke="#fff2d0" strokeWidth={6} />
      </g>
      {!noBox && 
      <g transform={`translate(${TABLE_X} ${LR_F + 150})`}>
        <rect x={-170} y={-130} width={340} height={30} rx={6} fill="#6a4a32" {...ink(5)} /><rect x={-150} y={-100} width={20} height={100} fill="#4a3424" {...ink(3)} /><rect x={130} y={-100} width={20} height={100} fill="#4a3424" {...ink(3)} />
        {!noBox && <><path d="M-120,-130 L-110,-220 L60,-220 L70,-130 Z" fill="#a8845a" {...ink(4)} /><path d="M-110,-220 L-140,-268 L36,-272 L60,-220 Z" fill="#c09a6a" {...ink(4)} />
        <path d="M-90,-214 L-60,-236 L-20,-226 L10,-240 L40,-220" stroke="#e8e0cc" strokeWidth={8} fill="none" />
        </>}
        <rect x={110} y={-150} width={60} height={20} rx={3} fill="#eae2d2" {...ink(2)} transform="rotate(-6 140 -140)" />
      </g>}
    </g>
  );
};
export const LivingLight15: React.FC<{ f?: number }> = ({ f = 0 }) => (
  <g><rect width={W} height={H} fill="#3a2414" opacity={0.18} style={{ mixBlendMode: "multiply" }} />
    <MotivatedLight id="lr15l" x={LAMP_X} y={LR_F - 700} color={LAMP15} core={0.04} pool={900} intensity={0.85 + 0.02 * Math.sin(f * 0.2)} />
    <MotivatedLight id="lr15m" x={WIN_X} y={780} color={MOON15} core={0.01} pool={520} intensity={0.25} />
    <Vignette id="lr15v" v={0.62} /></g>
);

/* ================= 2) RUINS at dusk: one long side-on world ================= */
export const F15 = 1500;
export const RIDGE_X = 200, RIDGE_H = 240, PIN_X = 900, STREET_X0 = 1300, WALL_X = 2500, SNIPE_X = 3100, RUN_X0 = 3500, BUNKER_X = 5600;
export const DITCH_W = 330, DITCH_D = 210;
export const SNIPE_WIN: Pt = [SNIPE_X + 40, F15 - 1280];
const RX0 = -4000, RX1 = 10000, RY0 = -6000, RY1 = 8000;
export const ground15 = (x: number) => {
  const ridge = x > RIDGE_X - 520 && x < RIDGE_X + 420 ? RIDGE_H * Math.cos(((x - RIDGE_X + 50) / 940) * Math.PI) ** 2 * (Math.abs(x - RIDGE_X + 50) < 470 ? 1 : 0) : 0;
  // the ditch the dad is stuck in: ~0.75 m deep, ~2 m wide, soft-edged
  const ditch = 0;   // the ditch is drawn as a hole (PinHole15 behind him, PinFront15 in front), the ground line stays level
  return F15 - ridge + ditch + 10 * Math.sin(x * 0.005);
};
/** a ruined building facade: jagged broken top, window holes (some glowing), exposed floor slabs + rebar */
const Ruin: React.FC<{ x: number; w: number; h: number; seed: number; c?: string; far?: number; glow?: number[]; hole?: [number, number] }> = ({ x, w, h, seed, c = "#4a4448", far = 0, glow = [], hole }) => {
  const r = rng(seed), n = 9, y0 = F15;
  const top = Array.from({ length: n + 1 }, (_, i) => [x - w / 2 + (i / n) * w, y0 - h * (0.62 + 0.38 * r()) + (i % 3 === 0 ? 60 * r() : 0)]);
  const d = `M${x - w / 2},${y0} ` + top.map(([a, b]) => `L${a.toFixed(0)},${b.toFixed(0)}`).join(" ") + ` L${x + w / 2},${y0} Z`;
  const cols = Math.max(2, Math.floor(w / 150)), rows = Math.max(2, Math.floor(h / 230));
  const minTop = (xx: number) => { const i = Math.min(n - 1, Math.max(0, Math.floor(((xx - x + w / 2) / w) * n))); return Math.max(top[i][1], top[i + 1][1]); };
  const cid = `rn${seed}_${Math.round(x)}`;
  return (
    <g>
      <defs><clipPath id={cid}><path d={d} /></clipPath></defs>
      <path d={d} fill={c} {...ink(far ? 3 : 6)} />
      <g clipPath={`url(#${cid})`}>
      {Array.from({ length: rows }).map((_, j) => <path key={`f${j}`} d={`M${x - w / 2},${y0 - (j + 1) * (h / (rows + 0.6))} L${x + w / 2},${y0 - (j + 1) * (h / (rows + 0.6))}`} stroke={INK} strokeWidth={far ? 3 : 6} opacity={0.5} />)}
      {Array.from({ length: rows }).map((_, j) => Array.from({ length: cols }).map((_, i) => {
        const wx = x - w / 2 + (i + 0.5) * (w / cols) - 34, wy = y0 - (j + 1) * (h / (rows + 0.6)) + 40;
        if (wy < minTop(wx + 34) + 30) return null;
        const g = glow.includes(j * cols + i);
        return <g key={`${j}-${i}`}><rect x={wx} y={wy} width={68} height={100} fill={g ? "#ff9a4a" : "#16141a"} {...ink(far ? 2 : 4)} />{g && <rect x={wx} y={wy} width={68} height={100} fill="#ffd27a" opacity={0.4} />}</g>;
      }))}
      </g>
      {hole && <path d={`M${hole[0] - 90},${hole[1]} q30,-60 90,-50 q70,10 90,60 q-20,60 -90,60 q-70,-6 -90,-70 Z`} fill="#16141a" {...ink(5)} />}
      {!far && top.filter((_, i) => i % 2).map(([a, b], i) => <path key={i} d={`M${a},${b + 10} l${-10 + 20 * r()},${-40 - 30 * r()} M${a + 20},${b + 14} l${10 * r()},${-36}`} stroke="#2a2a2e" strokeWidth={4} strokeLinecap="round" />)}
    </g>
  );
};
/** loose rubble: broken blocks, bricks, a bent rebar */
const Rubble: React.FC<{ x: number; w: number; n?: number; seed: number; h?: number }> = ({ x, w, n = 26, seed, h = 120 }) => {
  const r = rng(seed);
  return <g>{Array.from({ length: n }).map((_, i) => { const bx = x - w / 2 + r() * w, k = 1 - Math.abs(bx - x) / (w / 2), by = ground15(bx) + 8 - k * h * r() * 0.4, s = 20 + r() * 50 * (0.4 + k);
    return <path key={i} transform={`translate(${bx} ${by}) rotate(${r() * 360})`} d={`M${-s},${-s * 0.4} L${s * 0.6},${-s * 0.6} L${s},${s * 0.3} L${-s * 0.4},${s * 0.5} Z`} fill={i % 3 ? "#6a6266" : "#7a5a4a"} {...ink(3)} />; })}</g>;
};
/** the low wall (1.2 m, broken), grenades go over it; enemies hide behind it */
const LowWall: React.FC<{ x: number }> = ({ x }) => (
  <g><path d={`M${x - 260},${F15} L${x - 260},${F15 - 330} L${x - 120},${F15 - 340} L${x - 60},${F15 - 280} L${x + 40},${F15 - 336} L${x + 260},${F15 - 320} L${x + 260},${F15} Z`} fill="#6a6068" {...ink(6)} />
    {[0, 1, 2, 3].map((j) => <path key={j} d={`M${x - 260},${F15 - 80 - j * 70} L${x + 260},${F15 - 80 - j * 70}`} stroke={INK} strokeWidth={3} opacity={0.4} />)}
    {[[-200, 1], [-40, 2], [120, 3], [200, 1]].map(([dx, j], i) => <path key={i} d={`M${x + dx},${F15 - 10 - j * 70} l0,-70`} stroke={INK} strokeWidth={3} opacity={0.4} />)}</g>
);
/** the concrete bunker (side): a squat box half dug in, a dark doorway facing LEFT (they dive in from the left) */
export const BUNKER_DOOR: Pt = [BUNKER_X - 300, F15];
export const Bunker: React.FC<{ x: number }> = ({ x }) => (
  <g><path d={`M${x - 560},${F15} L${x - 520},${F15 - 470} Q${x - 500},${F15 - 520} ${x - 440},${F15 - 520} L${x + 520},${F15 - 520} L${x + 560},${F15} Z`} fill="#8a8582" {...ink(7)} />
    <path d={`M${x - 600},${F15 - 520} L${x + 600},${F15 - 520} L${x + 580},${F15 - 600} L${x - 580},${F15 - 600} Z`} fill="#9a9592" {...ink(6)} />
    {[x - 460, x - 140, x + 200].map((cx, i) => <path key={i} d={`M${cx},${F15 - 520} l${40 - i * 20},120 l-30,80`} stroke="#4a4644" strokeWidth={4} fill="none" />)}
    <path d={`M${x - 420},${F15} L${x - 420},${F15 - 380} L${x - 180},${F15 - 380} L${x - 180},${F15} Z`} fill="#0e0d10" {...ink(6)} />
    <rect x={x + 60} y={F15 - 420} width={300} height={50} fill="#0e0d10" {...ink(5)} />
    {[-1, 1].map((k) => <path key={k} d={`M${x - 560 + (k < 0 ? -80 : 0)},${F15} q${k < 0 ? -40 : 1200},-60 ${k < 0 ? -200 : 1280},0`} fill="#4a3e34" />)}
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${x + 380 + (i % 3) * 50},${F15 - 520 - 40 - Math.floor(i / 3) * 40} q30,-24 60,0 q-30,24 -60,0 Z`} fill="#8a7a5a" {...ink(3)} />)}
  </g>
);
export const SetRuins15: React.FC<{ f?: number; id?: string; layer?: "far" | "near" | "all"; fires?: number }> = ({ f = 0, id = "ru", layer = "all", fires = 1 }) => {
  const far = layer !== "near", near = layer !== "far", r = rng(71);
  const xs = Array.from({ length: 500 }, (_, i) => RX0 + (i / 499) * (RX1 - RX0));
  const gd = `M${RX0},${RY1} ` + xs.map((x) => `L${x.toFixed(0)},${ground15(x).toFixed(1)}`).join(" ") + ` L${RX1},${RY1} Z`;
  return (
    <g>
      <defs><Grad id={`${id}sk`} stops={[[0, "#1a1430"], [0.3, "#4a2a4a"], [0.46, "#a8464a"], [0.55, "#ff8a4e"], [0.6, "#ffc27a"]]} />
        <Grad id={`${id}gr`} stops={[[0, "#5a4438"], [0.1, "#3e2e26"], [1, "#140f0c"]]} />
        <filter id={`${id}mud`} x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={3} seed={9} /><feDiffuseLighting surfaceScale={6} lightingColor="#ffffff"><feDistantLight azimuth={20} elevation={30} /></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in" /></filter></defs>
      {far && <g>
        <rect x={RX0} y={RY0} width={RX1 - RX0} height={RY1 - RY0} fill={`url(#${id}sk)`} />
        {/* the low sun sinking behind the far city (right), haze */}
        <Light id={`${id}sun`} x={4200} y={1250} rx={3200} ry={1100} c={DUSK15} o={0.8} /><circle cx={4200} cy={1180} r={230} fill="#ffe2a8" opacity={0.9} />
        {/* the far skyline, broken, flat purple */}
        {Array.from({ length: 34 }).map((_, i) => { const x = RX0 + 300 + i * 410 + r() * 80, w = 220 + r() * 260, h = 380 + r() * 700;
          return <path key={i} d={`M${x},${F15} L${x},${F15 - h} L${x + w * 0.3},${F15 - h - 40 * r()} L${x + w * 0.55},${F15 - h * (0.7 + 0.2 * r())} L${x + w},${F15 - h * (0.8 + 0.2 * r())} L${x + w},${F15} Z`} fill="#3a2440" opacity={0.85} />; })}
        {/* smoke columns + fire glows across the city */}
        {[[-900, 1300, 700], [1700, 1250, 520], [3000, 1200, 600], [4800, 1150, 640], [6800, 1200, 600]].map(([x, y, w], i) => <g key={i}><Light id={`${id}fg${i}`} x={x} y={y} rx={w} ry={w * 0.45} c={FIRE15} o={0.55 * fires} /><Smoke f={f + i * 40} x={x} y={y} id={`${id}s${i}`} s={3.2} o={0.6} seed={2 + i * 4} /></g>)}
        {/* mid ruins (darker, behind the street) */}
        {[[-1600, 700, 1100], [-600, 620, 900], [1500, 760, 1200], [2100, 520, 800], [4100, 900, 1300], [4900, 620, 900], [6600, 800, 1100]].map(([x, w, h], i) => <Ruin key={i} x={x} w={w} h={h} seed={20 + i} c="#3c3038" far={1} glow={i % 2 ? [1] : [4]} />)}
      </g>}
      {near && <g>
        {/* the sniper's building: tall, the high window lit by nothing (a black hole), right of the wall */}
        <Ruin x={SNIPE_X} w={640} h={1640} seed={7} c="#5a5058" glow={[2]} />
        <rect x={SNIPE_WIN[0] - 50} y={SNIPE_WIN[1] - 70} width={100} height={140} fill="#08070a" {...ink(5)} />
        <path d={`M${SNIPE_WIN[0] - 60},${SNIPE_WIN[1] - 80} l120,0`} stroke="#2a2a2e" strokeWidth={10} />
        <path d={gd} fill={`url(#${id}gr)`} {...ink(6)} /><path d={gd} filter={`url(#${id}mud)`} style={{ mixBlendMode: "overlay" }} opacity={0.3} />
        {/* the ridge: a mound of earth + broken concrete the friend drops onto */}
        <Rubble x={RIDGE_X} w={700} n={30} seed={4} h={240} />
        {/* the ditch: broken concrete heaped on both rims */}
        <Rubble x={PIN_X - DITCH_W - 60} w={260} n={14} seed={5} h={90} />
        <Rubble x={PIN_X + DITCH_W + 80} w={300} n={16} seed={6} h={110} />
        {/* the street: a burnt car, potholes */}
        <g transform={`translate(${STREET_X0 + 400} ${F15})`}><path d="M-300,-40 L-280,-170 L-160,-180 L-100,-260 L140,-260 L220,-170 L300,-150 L300,-40 Z" fill="#2a2426" {...ink(6)} /><circle cx={-180} cy={-30} r={52} fill="#141214" {...ink(5)} /><circle cx={180} cy={-30} r={52} fill="#141214" {...ink(5)} /><path d="M-80,-250 L-60,-180 M60,-250 L80,-180" stroke="#4a3a3a" strokeWidth={6} /></g>
        <LowWall x={WALL_X} />
        <Rubble x={WALL_X + 420} w={300} n={14} seed={8} h={60} />
        {/* the mud run: puddles holding the sky */}
        {[RUN_X0 + 200, RUN_X0 + 900, RUN_X0 + 1500].map((x, i) => <g key={i}><ellipse cx={x} cy={ground15(x) + 30} rx={220} ry={22} fill="#6a4a4a" stroke={INK} strokeWidth={3} /><path d={`M${x - 140},${ground15(x) + 26} L${x + 60},${ground15(x) + 24}`} stroke="#ffb27a" strokeWidth={5} opacity={0.6} /></g>)}
        {[RUN_X0 + 600, RUN_X0 + 1200].map((x, i) => <ellipse key={i} cx={x} cy={ground15(x) + 14} rx={180} ry={26} fill="#1c1410" stroke={INK} strokeWidth={4} />)}
        <Bunker x={BUNKER_X} />
        {/* fires on the street */}
        {fires > 0 && [[STREET_X0 + 420, 160], [WALL_X + 560, 120], [RUN_X0 + 1300, 140]].map(([x, h], i) => <g key={i}><Light id={`${id}nf${i}`} x={x} y={F15 - 80} rx={600} ry={300} c={FIRE15} o={0.7 * fires} /><Flames x={x} y={ground15(x) + 6} w={150} h={h} f={f} seed={i + 2} /></g>)}
        {/* foreground: loose stones, bricks, scraps of rebar and tyre ruts, thicker near the camera */}
        {Array.from({ length: 520 }).map((_, i) => { const x = RX0 + 2000 + r() * 9000, u = r(), y = ground15(x) + 20 + u * u * 1400, k = (6 + r() * 22) * (0.6 + u), rot = r() * 360, kind = r();
          return kind < 0.6 ? <ellipse key={i} cx={x} cy={y} rx={k} ry={k * 0.5} fill={kind < 0.3 ? "#2a201a" : "#4a3a30"} stroke={INK} strokeWidth={2} />
            : kind < 0.85 ? <rect key={i} x={x} y={y} width={k * 1.8} height={k * 0.9} fill={kind < 0.72 ? "#7a4a3a" : "#6a6266"} stroke={INK} strokeWidth={2.5} transform={`rotate(${rot % 40 - 20} ${x} ${y})`} />
            : <path key={i} d={`M${x},${y} q${k},${-k * 0.6} ${k * 2.4},${-k * 0.2}`} stroke="#2e2a2a" strokeWidth={4} fill="none" strokeLinecap="round" />; })}
      </g>}
    </g>
  );
};
/** what lies ON the dad in the ditch, drawn after him: a cracked slab across his legs + rubble heaped on it + the near lip.
 *  lift 0..1 = the friend heaving the slab off (it tips up on its far end) */
/** the hole he is stuck in, drawn BEHIND him: the dark far wall + the opening's back rim */
export const PinHole15: React.FC = () => (
  <g>
    <path d={`M${PIN_X - DITCH_W},${F15 + 10} Q${PIN_X - DITCH_W + 30},${F15 - 30} ${PIN_X},${F15 - 34} Q${PIN_X + DITCH_W - 30},${F15 - 30} ${PIN_X + DITCH_W},${F15 + 10} L${PIN_X + DITCH_W},${F15 + 60} L${PIN_X - DITCH_W},${F15 + 60} Z`} fill="#1a120e" {...ink(5)} />
    <path d={`M${PIN_X - DITCH_W + 40},${F15 - 10} Q${PIN_X},${F15 - 40} ${PIN_X + DITCH_W - 40},${F15 - 10}`} stroke="#d89a70" strokeWidth={5} fill="none" opacity={0.5} />
  </g>
);
/** what lies ON him, drawn after him: a cracked slab across his legs, out to the far rim, rubble heaped on it, then the
 *  near lip of earth (ground coloured, no side edges) hiding everything below his chest. lift 0..1 = the slab heaved off. */
export const PIN_LIP = `M${PIN_X - DITCH_W - 260},${F15 + 2} C${PIN_X - DITCH_W},${F15} ${PIN_X - DITCH_W + 80},${F15 + 46} ${PIN_X - 160},${F15 + 52} C${PIN_X},${F15 + 58} ${PIN_X + 160},${F15 + 40} ${PIN_X + DITCH_W - 60},${F15 + 44} C${PIN_X + DITCH_W + 40},${F15 + 40} ${PIN_X + DITCH_W + 120},${F15} ${PIN_X + DITCH_W + 320},${F15 + 2}`;
/** clip region = everything ABOVE the near lip: whatever is in the hole is cut off where the earth in front would hide it */
export const PinClip15: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <g><defs><clipPath id={id}><path d={`${PIN_LIP} L${PIN_X + DITCH_W + 320},-6000 L${PIN_X - DITCH_W - 260},-6000 Z M-9000,-6000 L${PIN_X - DITCH_W - 260},-6000 L${PIN_X - DITCH_W - 260},9000 L-9000,9000 Z M${PIN_X + DITCH_W + 320},-6000 L20000,-6000 L20000,9000 L${PIN_X + DITCH_W + 320},9000 Z`} /></clipPath></defs><g clipPath={`url(#${id})`}>{children}</g></g>
);
export const PinFront15: React.FC<{ lift?: number }> = ({ lift = 0 }) => {
  const r = rng(12), A: Pt = [PIN_X - 40, F15 + 50], B: Pt = [PIN_X + DITCH_W + 170, F15 - 4];
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI, L = Math.hypot(B[0] - A[0], B[1] - A[1]), T = 74, rot = -38 * lift, lip = PIN_LIP;
  return (
    <g>
      <defs><linearGradient id="pinlip" gradientUnits="userSpaceOnUse" x1="0" y1={F15} x2="0" y2={F15 + 600}><stop offset="0" stopColor="#5a4438" /><stop offset="0.5" stopColor="#3e2e26" /><stop offset="1" stopColor="#2a1e18" /></linearGradient></defs>
      <PinClip15 id="pinslab"><g transform={`rotate(${rot} ${B[0]} ${B[1]}) translate(${A[0]} ${A[1]}) rotate(${ang})`}>
        <path d={`M-10,${-T} L${L},${-T + 6} L${L + 10},4 L0,0 Z`} fill="#8a8286" {...ink(6)} />
        <path d={`M-10,${-T} L${L},${-T + 6}`} stroke="#e0b898" strokeWidth={5} opacity={0.6} />
        <path d={`M${L * 0.3},${-T + 4} l30,34 l-16,36 M${L * 0.66},${-T + 6} l-24,40`} stroke="#4a4446" strokeWidth={4} fill="none" />
        <path d={`M10,2 q-6,30 8,52 M50,2 q10,24 -4,46`} stroke="#3a3a3e" strokeWidth={6} fill="none" strokeLinecap="round" />
        {lift < 0.5 && Array.from({ length: 12 }).map((_, i) => { const bx = 20 + r() * (L - 60), k = 18 + r() * 30; return <path key={i} transform={`translate(${bx} ${-T - 8 - r() * 26}) rotate(${r() * 360})`} d={`M${-k},${-k * 0.4} L${k * 0.6},${-k * 0.6} L${k},${k * 0.3} L${-k * 0.4},${k * 0.5} Z`} fill={i % 3 ? "#6a6266" : "#7a5a4a"} {...ink(3)} />; })}
      </g></PinClip15>
      <path d={lip} stroke={INK} strokeWidth={5} fill="none" />
      <path d={lip} stroke="#e8b48c" strokeWidth={3} fill="none" opacity={0.45} transform="translate(0 6)" />
      {Array.from({ length: 12 }).map((_, i) => { const bx = PIN_X - 320 + r() * 640, by = F15 + 46 + r() * 30, k = 14 + r() * 24; return <path key={i} transform={`translate(${bx} ${by}) rotate(${r() * 360})`} d={`M${-k},${-k * 0.4} L${k * 0.6},${-k * 0.6} L${k},${k * 0.3} L${-k * 0.4},${k * 0.5} Z`} fill={i % 2 ? "#5a5054" : "#6a4a3a"} {...ink(3)} />; })}
    </g>
  );
};
export const RuinsLight15: React.FC<{ f?: number; flash?: number }> = ({ f = 0, flash = 0 }) => (
  <g><rect width={W} height={H} fill="#5a2a4a" opacity={0.18} style={{ mixBlendMode: "multiply" }} />
    <MotivatedLight id="ru15s" x={W} y={1100} color={DUSK15} core={0.01} pool={1000} intensity={0.5 + 0.06 * Math.sin(f * 0.6) + 0.5 * flash} />
    <MotivatedLight id="ru15c" x={0} y={300} color="#a088c8" core={0.01} pool={800} intensity={0.22} />
    <Vignette id="ru15v" v={0.6} /></g>
);
/* framings (cy = ground - 290 / s puts the ground ~65% down) */
export const C15_ALL = { s: 0.15, cx: 2800, cy: 900 }, C15_PIN = { s: 0.5, cx: 750, cy: 940 }, C15_WALL = { s: 0.45, cx: 2300, cy: 900 },
  C15_SNIPE = { s: 0.32, cx: 2700, cy: 900 }, C15_RUN = { s: 0.4, cx: 4300, cy: 860 }, C15_BUNK = { s: 0.38, cx: 5300, cy: 800 };

/* ---------- war props ---------- */
/** the enemy tank: Day 13's tank in dark enemy paint, facing LEFT. (x, y) = ground; s 0.9 ~ 6 m long */
export const Tank15: React.FC<{ x: number; y: number; s?: number; f?: number; fire?: number; aim?: number }> = ({ x, y, ...p }) => (
  <g transform={`translate(${2 * x} 0) scale(-1 1)`} style={{ filter: "brightness(0.62) saturate(0.35) hue-rotate(-12deg)" }}><Tank13 x={x} y={y} {...p} /></g>
);
/** a fighter jet, side view, nose +x; ~16 m long at s 1 (4400 px). burn 0..1 = afterburner */
export const Jet15: React.FC<{ x: number; y: number; s?: number; r?: number; burn?: number }> = ({ x, y, s = 1, r = 0, burn = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {burn > 0 && <g opacity={burn}><path d="M-2200,-40 L-2900,0 L-2200,60 Z" fill="#ffb24a" /><path d="M-2200,-10 L-2600,10 L-2200,40 Z" fill="#fff2c0" /></g>}
    <path d="M-2200,-90 L-1900,-120 L900,-140 Q1700,-120 2200,-20 Q1700,40 900,60 L-2200,80 Z" fill="#4e5660" {...ink(14)} />
    <path d="M-1800,-120 L-2300,-620 L-1900,-620 L-1200,-130 Z" fill="#454c55" {...ink(12)} />
    <path d="M-400,40 L-1300,520 L-900,540 L400,50 Z" fill="#3e444c" {...ink(12)} />
    <path d="M700,-140 Q1000,-300 1400,-150 Z" fill="#9ab4cc" {...ink(10)} />
    <path d="M-1000,70 L-600,160 L-200,160 L-200,70 Z" fill="#2e333a" {...ink(8)} />
    <path d="M-1900,-20 L1800,-30" stroke="#6a727c" strokeWidth={20} opacity={0.5} />
  </g>
);
/** a falling bomb (nose down-right) */
export const Bomb15: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 70, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M-120,-34 L80,-34 Q150,0 80,34 L-120,34 Z" fill="#3a3e42" {...ink(6)} /><path d="M-120,-34 L-180,-70 L-180,70 L-120,34 Z" fill="#2e3236" {...ink(5)} /></g>
);

/* ================= 3) BUNKER inside (screen units) ================= */
export const BK_F = 1480;
export const SetBunker15: React.FC<{ f?: number; id?: string; dust?: number }> = ({ f = 0, id = "bk", dust = 1 }) => {
  const r = rng(33);
  return (
    <g>
      <defs><Grad id={`${id}w`} stops={[[0, "#5a5654"], [1, "#2e2c2b"]]} /><Grad id={`${id}beam`} stops={[[0, "#ffc27a", 0.55], [1, "#ffc27a", 0]]} x2={1} y2={0.4} /></defs>
      <rect width={W} height={BK_F} fill={`url(#${id}w)`} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M0,${200 + i * 220} L${W},${200 + i * 220}`} stroke="#1e1c1b" strokeWidth={4} opacity={0.5} />)}
      {[200, 560, 900].map((x) => <path key={x} d={`M${x},0 L${x},${BK_F}`} stroke="#1e1c1b" strokeWidth={4} opacity={0.4} />)}
      {[[260, 420], [780, 700], [480, 1100]].map(([x, y], i) => <path key={i} d={`M${x},${y} l40,30 l-20,50 l50,40`} stroke="#1a1817" strokeWidth={4} fill="none" />)}
      {/* low ceiling slab */}
      <rect x={-20} y={-20} width={W + 40} height={300} fill="#3e3a38" {...ink(6)} />
      {/* the doorway (right edge), dusk light pouring in, smoke drifting past it */}
      <rect x={880} y={720} width={220} height={BK_F - 720} fill="#ffb26a" {...ink(6)} /><rect x={880} y={720} width={220} height={BK_F - 720} fill="#ff7a4a" opacity={0.35} />
      <path d={`M880,720 L-200,${BK_F + 200} L880,${BK_F} Z`} fill={`url(#${id}beam)`} opacity={0.55} />
      {/* a crate + a dropped canteen */}
      <rect x={60} y={BK_F - 200} width={240} height={200} fill="#5a4a34" {...ink(5)} /><path d="M60,1380 L300,1380 M180,1280 L180,1480" stroke="#3a2f22" strokeWidth={6} />
      <ellipse cx={620} cy={BK_F + 60} rx={40} ry={26} fill="#4e5344" {...ink(4)} />
      {/* the floor: dirt + broken concrete */}
      <rect y={BK_F} width={W} height={H - BK_F} fill="#2a2420" />
      {Array.from({ length: 30 }).map((_, i) => { const x = r() * W, y = BK_F + 20 + r() * 400, k = 6 + r() * 20; return <ellipse key={i} cx={x} cy={y} rx={k} ry={k * 0.5} fill="#4a403a" stroke={INK} strokeWidth={2} />; })}
      {/* dust falling from the ceiling cracks, caught in the light */}
      {dust > 0 && <g opacity={dust}>{Array.from({ length: 60 }).map((_, i) => { const x = r() * W, sp = 2 + r() * 4, y = 280 + ((r() * 1300 + f * sp) % 1300); return <circle key={i} cx={x + 10 * Math.sin(f * 0.05 + i)} cy={y} r={1.5 + r() * 2.5} fill="#e8d4b0" opacity={0.25 + r() * 0.4} />; })}
        {[300, 640].map((x, i) => <path key={i} d={`M${x},280 q${6 * Math.sin(f * 0.1 + i)},300 0,600`} stroke="#d8c4a0" strokeWidth={3} opacity={0.25} />)}</g>}
    </g>
  );
};
export const BunkerLight15: React.FC<{ f?: number }> = ({ f = 0 }) => (
  <g><rect width={W} height={H} fill="#1a2030" opacity={0.3} style={{ mixBlendMode: "multiply" }} />
    <MotivatedLight id="bk15d" x={980} y={1100} color={DUSK15} core={0.02} pool={900} intensity={0.7 + 0.03 * Math.sin(f * 0.3)} />
    <Vignette id="bk15v" v={0.7} /></g>
);

/** sitting on the sofa (seat top ~0.44 m = LR_F - 124 in screen units), feet on the floor, looking down at the photo */
export const Q_SIT15 = { x: -20, y: -132, hips: -6, chest: 10, neck: 16, fF: [96, 0] as Pt, fB: [76, 0] as Pt, hF: [66, 70] as Pt, hB: [86, 64] as Pt };
/* ================= board ================= */
const L = (id: string, el: React.ReactNode, rim = DUSK15, shade = "#2a1d30") => <Lit10 id={id} dir={[1, -0.5]} rim={rim} shade={shade} u={1} rimS={0.4} shadeO={0.35} bloom={0.12}>{el}</Lit10>;
const SETS: { el: React.FC<{ f: number; id: string }>; cast?: React.FC; name: string }[] = [
  { el: (p) => <g><SetLiving15 {...p} /><LivingLight15 f={p.f} /></g>, name: "1 · Living room, night (warm lamp, rain)",
    cast: () => <g>{L("lc0", <DadNow15 x={DAD_SIT_X} y={LR_F} q={Q_SIT15} face="sad" itemF={<Photo15 x={14} y={-16} s={0.22} id="lcp" />} />, LAMP15, "#3b2c24")}{L("lc1", <Kid15 x={KID_X} y={LR_F + 70} flip face="ask" />, LAMP15, "#3b2c24")}<g transform={`translate(${KID_X + 70} ${LR_F + 50})`}><Teddy s={0.9} /></g></g> },
  { el: (p) => <g><SideCam {...C15_ALL}><SetRuins15 {...p} /></SideCam><RuinsLight15 f={p.f} /></g>, name: "2a · Ruins at dusk: the whole street" },
  { el: (p) => <g><SideCam {...C15_PIN}><SetRuins15 {...p} /><Tank15 x={1700} y={F15 + 6} f={p.f} /></SideCam><RuinsLight15 f={p.f} /></g>, name: "2b · Ridge + the pinned spot + the tank",
    cast: () => <SideCam {...C15_PIN}>{L("rc0", <DadY15 x={PIN_X - 60} y={ground15(PIN_X - 60)} q={Q_PINNED} face="fear" dirt={0.6} />)}{L("rc1", <Friend15 x={RIDGE_X} y={ground15(RIDGE_X)} q={Q_RPG} face="shout" itemF={<Rpg15 />} />)}</SideCam> },
  { el: (p) => <g><SideCam {...C15_WALL}><SetRuins15 {...p} /></SideCam><RuinsLight15 f={p.f} /></g>, name: "2c · The low wall (grenades)",
    cast: () => <SideCam {...C15_WALL}>{L("wc0", <Friend15 x={WALL_X - 700} y={ground15(WALL_X - 700)} q={Q_AIM} face="shout" itemF={<Rifle15 r={-7} fire={1} />} />)}{L("wc1", <Enemy15 x={WALL_X + 380} y={F15} flip q={Q_AIM} itemF={<Rifle15 r={-7} />} />)}</SideCam> },
  { el: (p) => <g><SideCam {...C15_SNIPE}><SetRuins15 {...p} /></SideCam><RuinsLight15 f={p.f} /></g>, name: "2d · The sniper's high window" },
  { el: (p) => <g><SideCam {...C15_RUN}><SetRuins15 {...p} /><Jet15 x={4600} y={-200} s={0.5} r={-4} /><Bomb15 x={4300} y={500} /></SideCam><RuinsLight15 f={p.f} /></g>, name: "2e · The mud run + a jet" },
  { el: (p) => <g><SideCam {...C15_BUNK}><SetRuins15 {...p} /></SideCam><RuinsLight15 f={p.f} /></g>, name: "2f · The bunker doorway" },
  { el: (p) => <g><SetBunker15 {...p} /><BunkerLight15 f={p.f} /></g>, name: "3 · Inside the bunker (dust)",
    cast: () => <g>{L("bc0", <Friend15 x={160} y={BK_F + 40} q={Q_SLUMP} face="weak" wound={1} dirt={0.8} />)}{L("bc1", <DadY15 x={760} y={BK_F + 120} flip face="relief" dirt={0.8} />)}</g> },
];
export const Day15Set: React.FC<{ i: number; cast?: boolean }> = ({ i, cast }) => { const S = SETS[i]; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><S.el f={30} id={`d15s${i}`} />{cast && S.cast && <S.cast />}<text x={30} y={60} fontFamily={BOLD} fontWeight={800} fontSize={30} fill="#ffffff" opacity={0}>{S.name}</text></svg></AbsoluteFill>; };
export const DAY15_SET_NAMES = SETS.map((s) => s.name);
