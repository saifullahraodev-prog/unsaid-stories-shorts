// Day 13 remake, montage bar 4: our tank takes the machine gun's fire on its front while three of ours creep along behind it; one shell, the nest is gone.
// One light: the burning front up the slope (right). Motion in day13-tank.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { Wire } from "./day11-sets";
import { ENEMY13, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { Burst, DuDefs, Lit, Man, Puff, Rock } from "./day13-duel-scene";
import { Shot } from "./day13-cover-scene";
import { FAR, NEAR, Sack, SackWall, SHADE } from "./day13-sacks";
import { Boom, Heavy } from "./day13-nade-scene";
import { BOOM, G1, G2, gunner, loader, P2, PIVOT, storyN } from "./day13-nade";
import { AXIS, crewT, FIRE, gunTip, hull, IMPACT, mate, MATES, mateX, NMUZ, NP, nest, onTank, roll, ROUNDS4, TANK_S, tankX, TIP, Z } from "./day13-tank";
type Pt = [number, number];
const INK = "#121416", FLOOR = 1400, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const Put: React.FC<{ p: P2; children: React.ReactNode }> = ({ p, children }) => <g transform={`translate(${p.x} ${p.y}) scale(${p.flip ? -p.s : p.s} ${p.s})`}>{children}</g>;
const C = { hull: "#59614c", up: "#69715a", lo: "#434a3a", dk: "#22251f", tr: "#2b2d27", lit: "#ffd9a8" };
const TRACK = "M-690,-238 L640,-292 Q764,-286 766,-196 Q758,-128 604,-8 L-566,-4 Q-742,-68 -748,-152 Q-746,-228 -690,-238 Z";
/** the running gear stays on the ground; hull, turret and gun ride on it. Real size against the men (280 units = 1 m): 5.6 m long, 2.7 m high */
const Tank: React.FC<{ T: number }> = ({ T }) => {
  const h = hull(T), d = roll(T) / Z, spin = (r: number) => (d / r) * 57.3;
  const wheel = (x: number, y: number, r: number, k: number) => <g key={`${x}`} transform={`translate(${x} ${y})`}><circle r={r} fill="#3b4035" {...ink(6)} /><circle r={r * 0.72} fill={C.lo} stroke={INK} strokeWidth={3} /><g transform={`rotate(${spin(r) + k * 23})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos(a / 57.3) * r * 0.47} cy={Math.sin(a / 57.3) * r * 0.47} r={r * 0.13} fill={C.dk} />)}</g><circle r={r * 0.22} fill={C.up} stroke={INK} strokeWidth={3} /></g>;
  return <g transform={`translate(${tankX(T)} 0) scale(${Z})`} strokeLinejoin="round">
    {/* tracks */}
    <path d={TRACK} fill="#1a1b18" {...ink(30)} /><path d={TRACK} fill="none" stroke="#4d4f46" strokeWidth={19} strokeDasharray="30 12" strokeDashoffset={-d} /><path d={TRACK} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
    {wheel(664, -196, 84, 1)}{wheel(-664, -150, 72, 2)}{[-500, -340, -110, 50, 280, 440].map((x, i) => wheel(x, -86 + (T < 1.15 ? 4 * Math.sin(T * 26 + i * 1.7) : 0), 74, i))}
    {[-420, -30, 360].map((x) => <g key={x}><path d={`M${x - 74},-108 L${x - 30},-196 H${x + 30} L${x + 74},-108 L${x + 44},-104 L${x},-150 L${x - 44},-104 Z`} fill="#565d49" {...ink(5)} /><circle cx={x} cy={-212} r={20} fill={C.lo} {...ink(4)} /></g>)}
    <g transform={`translate(${h.x} ${h.y - 120}) rotate(${-h.pitch}) translate(0 120)`}>
      {/* antenna */}
      <path d={`M-250,-700 Q${-262 - 14 * Math.sin(T * 15)},-860 ${-290 - 30 * Math.sin(T * 15 - 0.6)},-1010`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* gun, then turret over its root */}
      <g transform={`translate(${AXIS[0]} ${AXIS[1]}) rotate(${h.aim})`}><g transform={`translate(${-74 * h.kick} 0)`}><path d={`M-40,-27 L${TIP - 6},-19 V19 L-40,27 Z`} fill="#555d49" {...ink(6)} /><path d={`M0,-19 L${TIP - 14},-12`} stroke={C.lit} strokeWidth={6} opacity={0.65} strokeLinecap="round" /><rect x={TIP - 46} y={-25} width={46} height={50} rx={7} fill="#474e3d" {...ink(6)} /></g></g>
      <path d="M-330,-470 Q-352,-560 -300,-650 Q-262,-706 -150,-716 L170,-722 Q300,-716 356,-660 Q404,-606 398,-520 L380,-470 Z" fill={C.up} {...ink(7)} />
      <path d="M-330,-470 Q-346,-530 -326,-590 Q-60,-520 396,-548 L380,-470 Z" fill={C.lo} opacity={0.6} /><path d="M-130,-707 L168,-712 Q292,-706 346,-652 Q376,-618 384,-584" stroke={C.lit} strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d="M330,-672 Q440,-660 446,-596 Q442,-530 334,-520 Q360,-596 330,-672 Z" fill="#59614c" {...ink(6)} /><circle cx={386} cy={-630} r={8} fill={INK} />
      <path d="M-120,-716 V-752 Q-116,-766 -96,-766 H66 Q88,-766 90,-752 V-718 Z" fill={C.hull} {...ink(6)} /><path d="M-96,-766 Q-110,-806 -60,-812 L-6,-808 L-14,-766 Z" fill={C.up} {...ink(5)} /><path d="M20,-742 h48 v14 h-48 Z" fill={INK} />
      <path d="M-160,-640 v52 M-120,-640 h40 v26 h-40 v26 h40" stroke="#d9dccf" strokeWidth={11} fill="none" opacity={0.75} />
      {/* kit on the turret's back */}
      <path d="M-330,-560 Q-420,-556 -424,-600 Q-420,-650 -316,-640 Z" fill="#7c735a" {...ink(5)} /><path d="M-384,-646 q-10,46 4,88 M-346,-644 q-8,44 2,84" stroke={INK} strokeWidth={5} fill="none" opacity={0.6} />
      {/* hull */}
      <path d="M-790,-270 L-768,-452 L-700,-486 L520,-486 L716,-330 Q800,-318 792,-262 Q782,-206 706,-212 L640,-268 Z" fill={C.hull} {...ink(7)} />
      <path d="M-788,-286 L-782,-340 Q0,-300 760,-318 Q800,-306 792,-262 Q782,-206 706,-212 L640,-268 L-790,-270 Z" fill={C.dk} opacity={0.34} /><path d="M-690,-478 L516,-478 L704,-330" stroke={C.lit} strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d="M-330,-486 V-274 M250,-486 V-272 M-756,-366 H-340 M520,-480 L520,-272" stroke={INK} strokeWidth={4} opacity={0.4} />{[-700, -620, -540, -460, -380, -280, -200, -100, 0, 100, 190, 300, 400, 480].map((x) => <circle key={x} cx={x} cy={-290} r={6} fill={INK} opacity={0.45} />)}
      {/* spare track, tow cable, tools, cans */}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-22} y={-14} width={44} height={26} rx={4} transform={`translate(${566 + i * 36} ${-462 + i * 28}) rotate(38)`} fill="#4a4c43" {...ink(4)} />)}
      <path d="M-300,-420 Q-120,-372 90,-404 T240,-430" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /><path d="M-300,-420 Q-120,-372 90,-404 T240,-430" stroke="#8a806a" strokeWidth={6} fill="none" strokeDasharray="10 5" />
      <path d="M290,-392 H470" stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d="M290,-392 H440" stroke="#8b6b46" strokeWidth={7} strokeLinecap="round" /><path d="M448,-412 h36 v40 h-36 Z" fill="#4b4f4c" {...ink(4)} />
      {[-690, -620].map((x) => <g key={x}><rect x={x} y={-560} width={60} height={78} rx={8} fill="#6d6b4c" {...ink(5)} /><path d={`M${x + 10},-548 l40,52 m0,-52 l-40,52`} stroke={INK} strokeWidth={4} opacity={0.5} /></g>)}<path d="M-540,-486 Q-550,-546 -470,-548 L-400,-546 Q-372,-530 -380,-486 Z" fill="#7c735a" {...ink(5)} /><path d="M-500,-544 q-8,30 0,56 M-430,-546 q-8,30 0,58" stroke={INK} strokeWidth={5} fill="none" opacity={0.6} />
      {/* sandbags the crew stacked on the glacis */}
      <g transform="translate(-6 0)">{[[560, -404, 40], [628, -350, 40], [692, -300, 38], [590, -448, 40], [660, -392, 40]].map(([x, y, r], i) => <Sack key={i} x={x} y={y} w={104} h={50} r={r} seed={i + 90} tone={NEAR} />)}</g>
      <path d="M-790,-276 h-40 v-34 h44 Z" fill={C.lo} {...ink(5)} />
    </g>
    {/* mud caked on the lower run */}
    <path d="M-700,-60 Q-560,-40 -500,-28 T-240,-34 T60,-26 T340,-36 T620,-30 L600,2 H-570 Z" fill="#6b5340" opacity={0.75} />
  </g>;
};
const Dust: React.FC<{ T: number }> = ({ T }) => <g filter="url(#dusoft)">{Array.from({ length: 16 }, (_, i) => { const q = rng(700 + i), life = 0.75, u = ((T + q() * life) % life) / life, T0 = T - u * life, go = 1 - sm((T0 - 0.85) / 0.25); if (T0 < -0.7 || go <= 0) return null; const x0 = tankX(Math.max(0, T0)) + (T0 < 0 ? 125 * T0 : 0) + (i % 3 === 0 ? 180 : -300) * (0.8 + 0.3 * q()); return <ellipse key={i} cx={x0 - 60 * u} cy={-10 - 52 * u - 10 * q()} rx={26 + 62 * u} ry={15 + 34 * u} fill="#c4a487" opacity={0.34 * go * Math.sin(Math.PI * Math.min(1, u + 0.12))} />; })}</g>;
export const TankScene: React.FC<{ T: number; f: number; men?: boolean }> = ({ T, f, men = true }) => {
  const t = storyN(crewT(T)), g1 = gunner(t), g2 = loader(t), ub = t - BOOM, qb = T - IMPACT, blown = qb >= 0, uf = T - FIRE;
  const k = sm((T - 0.35) / 0.85), cam = { s: lerp(1.0, 0.83, k), cx: lerp(-190, 164, k) };
  const amp = (uf >= 0 ? Math.max(0, 1 - uf / 0.2) ** 2 * 24 : 0) + (qb >= 0 ? Math.max(0, 1 - qb / 0.42) ** 2 * 24 : 0) + (T < 1 ? 1.8 : 0), sk = [amp * Math.sin(T * 95 + 1.4), amp * Math.cos(T * 78)];
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const shot = ROUNDS4.filter((r) => T >= r.t && T < r.t + 0.034)[0], kick = shot ? 1 : 0, tip0 = gunTip(FIRE - 0.001), aim = hull(T).aim, tipR = gunTip(T), tip: Pt = [tipR[0] - 74 * Z * hull(T).kick, tipR[1]], HITP: Pt = [NP.x - 30, NP.y - 40];
  const N = `translate(${NP.x} ${NP.y}) scale(${NP.k}) translate(-372 262)`;
  return (
    <g transform={`translate(${540 + sk[0]} ${960 + sk[1]}) scale(1.045) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky, fire, smoke */}
      <L p={0.08}><rect x={-900} y={-1700} width={2000} height={2600} fill="url(#dusky)" /><ellipse cx={330} cy={-500} rx={800} ry={700} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={-150} y={-560} h={860} w={120} drift={-420} seed={45} f={f} o={0.6} warm={0.6} /><Plume x={420} y={-560} h={900} w={130} drift={-460} seed={49} f={f} o={0.6} warm={0.9} /></g></L>
      {/* 2 far ridge */}
      <L p={0.18}><g transform="translate(-160 0)"><path d={edge(33, -440, 12, 110, (x) => -40 * sm((x - 160) / 420))} fill="#4a505c" stroke={INK} strokeWidth={2.5} />{[[-280, 110, -5], [-130, 140, 6], [30, 90, 4], [210, 120, -6], [420, 96, 5]].map(([x, h, l], i) => <Tree key={i} x={x} y={-436 - 40 * sm((x - 160) / 420)} h={h} w={18} lean={l} seed={210 + i} c="#4a505c" line={2.5} />)}</g></L>
      <g transform="translate(0 40)"><Haze id="tkh1" top={420} peak={920} o={0.55} /></g>
      {/* 3 the slope, wire */}
      <L p={0.6}><g transform="translate(-260 0)"><path d={edge(41, -258, 10, 80, (x) => -70 * sm((x - 480) / 260))} fill="#6a594c" stroke={INK} strokeWidth={3.5} /><Tree x={-120} y={-256} h={230} w={28} lean={-5} seed={220} c="#3a3634" lit="#ffc796" line={3.5} /><g transform="translate(40 -262) scale(0.42)"><Wire x0={0} x1={900} y={0} n={7} /></g></g></L>
      {/* 4 the nest dug into the rise; its line runs on out of frame */}
      <L p={1}>
        <g transform={N}>
          {men && <g><Lit id="tk2" s={cam.s / 0.5} k="url(#duen)"><Put p={G2}><Man f={g2} look={ENEMY13} en glint={0.8} gunEl={<g />} /></Put></Lit><Lit id="tk1" s={cam.s / 0.5} k="url(#duen)"><Put p={G1}><Man f={g1} look={ENEMY13} en glint={0.8} gunEl={<g />} /></Put></Lit></g>}
          {!blown && <g transform={`translate(${PIVOT[0] + 5 * kick} ${PIVOT[1]}) scale(0.54) rotate(${-1.4 * kick})`}><Heavy belt={kick} /></g>}
          {!blown ? <SackWall rows={[[176, 900], [180, 900], [186, 900], [214, 900]]} y={-272} seed={97} tone={FAR} w={62} h={27} step={21} line={3.4} /> : <g><SackWall rows={[[470, 900], [500, 900], [540, 900], [600, 900]]} y={-272} seed={97} tone={FAR} w={62} h={27} step={21} line={3.4} />{[[190, -262, -9], [262, -258, 6], [420, -262, -6]].map(([x, y, r], i) => <Sack key={i} x={x} y={y} r={r} w={62} h={27} seed={i + 40} tone={SHADE} line={3} />)}</g>}
        </g>
        <g transform="translate(-320 0)"><path d={edge(47, -214, 8, 80, (x) => -108 * sm((x - 740) / 190))} fill="#8a705a" {...ink(4)} /></g>
      </L>
      <g transform="translate(0 70)"><Haze id="tkh2" top={640} peak={1120} o={blown ? 0.16 : 0.24} /></g>
      <L p={1}><Boom x={NP.x - 14} y={NP.y + 6} u={qb} s={0.8} seed={11} id="tkb" />
        {qb > 0.034 && Array.from({ length: 10 }, (_, i) => { const r = rng(80 + i), vx = (r() - 0.6) * 760, vy = -420 - 620 * r(), y = NP.y - 20 - 10 * (i % 3) + vy * ub + 1150 * ub * ub; return y < -200 && <g key={i} transform={`translate(${NP.x - 90 + i * 18 + vx * ub} ${y}) rotate(${(r() - 0.5) * 900 * ub}) scale(0.38)`}><Sack x={0} y={22} seed={i + 50} tone={FAR} /></g>; })}
        {qb > 0.034 && <g transform={`translate(${nest(PIVOT)[0] - 260 * ub} ${nest(PIVOT)[1] - 900 * ub + 1150 * ub * ub}) rotate(${-520 * ub}) scale(${0.54 * NP.k})`}><Heavy /></g>}</L>
      {/* 5 the field the tank crosses: shell holes, broken wire, its own ruts */}
      <L p={1}><g transform="translate(-300 0)"><path d={edge(49, -196, 7, 80)} fill="url(#durub)" {...ink(4.5)} /><path d={edge(49, -196, 7, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /></g>
        <g transform="translate(470 -84) scale(0.42)"><Wire x0={0} x1={900} y={0} n={5} /></g>
        {[[520, -60, 12], [-420, -150, 10], [610, -30, 15], [470, -160, 8], [-560, -120, 9]].map(([x, y, r], i) => <Rock key={i} seed={230 + i} x={x} y={y} r={r} c="#6b5846" />)}
        <g transform="translate(-400 0)"><path d={edge(61, -44, 6, 80)} fill="url(#dumud)" {...ink(4.5)} /><path d={edge(61, -44, 6, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><path d={edge(61, -40, 6, 80)} fill="none" stroke="#ffd9ae" strokeWidth={3} opacity={0.4} /></g>
        {/* ruts */}
        <path d={`M-900,2 H${tankX(T) + 250} V22 H-900 Z`} fill="#2a211a" opacity={0.6} /><path d={`M-900,12 H${tankX(T) - 200}`} stroke="#6b5442" strokeWidth={8} strokeDasharray="13 7" opacity={0.8} />
        <Dust T={T} />
        {/* exhaust: thin, blurred, blown back */}
        <g filter="url(#dusoft)">{Array.from({ length: 9 }, (_, i) => { const u = ((T * 1.5 + i / 9) % 1), p = onTank(Math.max(0, T - u / 1.5), [-820, -300]); return <circle key={i} cx={p[0] - 70 * u} cy={p[1] - 74 * u} r={8 + 30 * u} fill="#4d4a4a" opacity={0.34 * Math.sin(Math.PI * Math.min(1, u + 0.1))} />; })}</g>
        {/* the men, then the tank in front of them */}
        <g><path d={`M${tankX(T) - 380},4 L${tankX(T) + 350},4 L${tankX(T) + 150},150 L${tankX(T) - 640},150 Z`} fill="url(#ducast)" filter="url(#dusoft)" opacity={0.95} /><ellipse cx={tankX(T)} cy={10} rx={372} ry={17} fill="#0b0908" opacity={0.7} /></g>
        {men && MATES.map((m, i) => { const { f: b } = mate(m, T), x = mateX(m), hx = x + Z * b.rig.hip[0]; return <g key={i}><ellipse cx={hx + 6} cy={8} rx={44} ry={7} fill="#0b0908" opacity={0.6} /><Lit id={`tkm${i}`} s={cam.s / 0.24}><g transform={`translate(${x} 6) scale(${Z})`}><Man f={b} look={SOL13[[0, 2, 1][i]]} face={uf > 0.02 && uf < 0.24 ? "fear" : "stern"} /></g></Lit></g>; }).reverse()}
        <Lit id="tkT" s={cam.s / 0.6} k="url(#dudusk)"><Tank T={T} /></Lit>
        {/* machine-gun fire on the armour: a spark, a ricochet flying off, no dent in the men */}
        {ROUNDS4.map((r, i) => { const u = T - r.t - 0.045, q = rng(400 + i), a = -(0.5 + 1.5 * q()), v = 1500; return <g key={i}><Shot a={NMUZ} b={r.to} u={T - r.t} w={4} />{r.hit && u >= 0 && u < 0.3 && <g>
          <Burst x={r.to[0]} y={r.to[1]} u={u} r={36} c="#fff3cf" seed={i + 2} n={7} />
          {u < 0.13 && <path d={`M${r.to[0] + Math.cos(a) * v * Math.max(0, u - 0.035)},${r.to[1] + Math.sin(a) * v * Math.max(0, u - 0.035)} L${r.to[0] + Math.cos(a) * v * u},${r.to[1] + Math.sin(a) * v * u}`} stroke="#ffe3a0" strokeWidth={4} strokeLinecap="round" opacity={1 - u / 0.13} />}
          {Array.from({ length: 7 }, (_, j) => { const b = -0.2 - 2.7 * q(), w = 170 + 330 * q(), X = (z: number) => r.to[0] + Math.cos(b) * w * z, Y = (z: number) => r.to[1] + Math.sin(b) * w * z + 700 * z * z, z0 = Math.max(0, u - 0.03); return <path key={j} d={`M${X(z0)},${Y(z0)} L${X(u)},${Y(u)}`} stroke="#ffc25e" strokeWidth={4.5 * (1 - u / 0.3)} strokeLinecap="round" />; })}</g>}</g>; })}
        {shot && <g transform={`translate(${NMUZ[0]} ${NMUZ[1]}) scale(0.42)`}><circle r={230} fill="url(#dusun)" opacity={0.6} /><path d="M6,-6 L-16,-44 L-34,-16 L-74,-34 L-72,-10 L-150,0 L-72,12 L-74,36 L-34,18 L-16,46 L6,10 Z" fill="#ff9a3c" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M0,-6 L-40,-10 L-104,0 L-40,11 L0,8 Z" fill="#fff6d8" /></g>}
        {/* the tank's gun */}
        {uf >= 0 && uf < 0.05 && <path d={`M${tip0[0] + 40},${tip0[1] - 4} L${lerp(tip0[0] + 40, HITP[0], c01(uf / 0.04))},${lerp(tip0[1] - 4, HITP[1], c01(uf / 0.04))}`} stroke="#fff3cf" strokeWidth={11} strokeLinecap="round" />}
        {uf >= 0 && uf < 0.1 && <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${aim}) scale(${0.95 + 2 * uf})`} opacity={uf < 0.07 ? 1 : (0.1 - uf) / 0.03}><circle cx={40} r={330} fill="url(#dusun)" opacity={0.8} /><path d="M-8,-12 L4,-82 L36,-34 L92,-66 L96,-24 L206,0 L96,24 L92,66 L36,34 L4,82 L-8,12 Z" fill="#ff9a3c" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-4,-10 L50,-18 L148,0 L50,18 L-4,10 Z" fill="#fff6d8" /></g>}
        <Puff x={tip0[0] + 40} y={tip0[1]} u={uf - 0.05} s={1.0} seed={61} c="#d8cab8" /><Puff x={tip0[0] - 10} y={tip0[1] + 20} u={uf - 0.07} s={0.7} seed={63} c="#c9b8a4" />
        {/* the shock lifts the dust off the ground in a low sheet */}
        {uf > 0.01 && uf < 0.6 && <g filter="url(#dusoft)">{Array.from({ length: 14 }, (_, i) => { const q = rng(820 + i), g = 1 - Math.exp(-uf * 7), x = tankX(FIRE) - 360 + i * 60 + (i < 6 ? -1 : 1) * 60 * g; return <ellipse key={i} cx={x} cy={12 - 26 * g * q()} rx={40 + 60 * g} ry={6 + 17 * g * (0.5 + q())} fill="#cdb193" opacity={0.36 * (1 - sm(uf / 0.6))} />; })}</g>}
        {/* near ground */}
        <Crater x={330} y={134} rx={220} ry={32} water={1} k={0.85} id="tkc1" />{[[-120, 92, 13], [40, 74, 9], [-330, 116, 15], [110, 150, 12], [610, 96, 14], [-520, 84, 10]].map(([x, y, r], i) => <Rock key={i} seed={240 + i} x={x} y={y} r={r} c="#5f4f41" />)}
      </L>
      {/* 6 near mud, 7 blurred foreground */}
      <L p={1.3}><g transform="translate(-420 0)"><path d={edge(76, 220, 18, 120, (x) => 26 * Math.sin(x * 0.006 + 1))} fill="#211c18" {...ink(6)} /></g>{[[-240, 270, 24], [110, 266, 22], [420, 296, 30]].map(([x, y, r], i) => <Rock key={i} seed={250 + i} x={x} y={y} r={r} c="#2f2822" />)}</L>
      <g filter="url(#dufg)" transform={`translate(${-(cam.cx + 190) * 0.28} ${(cam.s - 1) * 200})`}><path d="M-300,2300 V1730 Q-80,1690 90,1730 Q300,1796 540,1790 Q800,1784 980,1720 Q1200,1650 1500,1710 Q1700,1740 1900,1700 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M250,1800 L286,1560" /><path d="M820,1840 L800,1600" /><path d="M1330,1800 L1364,1520" /></g><Coil x0={300} x1={1500} y={1784} r={84} w={7} c="#0a0b0e" n={12} /></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const r = rng(600 + i), x0 = r() * 1200, y0 = r() * 1500, v = 1.4 + r() * 2.4; return <circle key={i} cx={((x0 - f * v * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * v * 1.6) % 1500)} r={1.8 + r() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * r()} />; })}</g>
      {uf >= 0 && uf < 0.22 && <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#ffcf90" opacity={0.13 * (1 - uf / 0.22)} style={{ mixBlendMode: "screen" }} />}
      <Vignette id="tkv" v={0.38} />
    </g>
  );
};
export const TANK_FRAMES = Math.round(TANK_S * 60);
export const TankShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><TankScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
