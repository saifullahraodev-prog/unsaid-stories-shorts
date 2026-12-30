// Day 13 remake, opening shot 2: our trench from the inside. Full-height plank wall, sandbags on top; a shell blows one bay of it in over two men.
// One light: the burning front beyond the wall, which pours in through the hole once it is open. Motion in day13-save.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { FACE, Face13, Hit13, Mouth, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { Burst, CastSh, DuDefs, Lit, Man, Puff, Rock } from "./day13-duel-scene";
import { Boom } from "./day13-nade-scene";
import { LINE, Sack, SackWall } from "./day13-sacks";
import { StickRig } from "./rig2-stick";
import { BITS, bitAt, BLAST, DOWN, friend, saviour, SAVE_S, TOUCH, WAKE } from "./day13-save";
const INK = "#121416", FLOOR = 1330, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const PL = ["#a98b69", "#9b7e5f", "#b39472", "#a18463"], H0 = -90, H1 = 350, TOP = -452, ROWS = 9, RH = 49;
/** planks from x0 to x1; ragged = how far the broken ends stick out on the left / right */
export const Planks: React.FC<{ x0: number; x1: number; l?: number; r?: number; seed: number }> = ({ x0, x1, l = 0, r = 0, seed }) => { const q = rng(seed); return <g>{Array.from({ length: ROWS }, (_, i) => { const y = TOP + i * RH, a = x0 - l * q(), b = x1 + r * q(), j = 5 + 9 * q(), c = PL[Math.floor(q() * 4)]; return <g key={i}><path d={`M${a},${y} L${b},${y} ${r ? `L${b - j},${y + 14} L${b + j},${y + 25} L${b - 6},${y + 36}` : ""} L${b},${y + RH - 3} L${a},${y + RH - 3} ${l ? `L${a + j},${y + 32} L${a - j},${y + 20}` : ""} Z`} fill={c} {...ink(3.5)} /><path d={`M${a + 16},${y + 17 + 8 * q()} H${lerp(a, b, 0.3 + 0.5 * q())}`} stroke={INK} strokeWidth={2} opacity={0.28} /></g>; })}</g>; };
export const Post: React.FC<{ x: number }> = ({ x }) => <g><path d={`M${x - 17},${TOP - 20} h34 V4 h-34 Z`} fill="#7d6148" {...ink(4.5)} /><path d={`M${x + 11},${TOP - 14} V-6`} stroke="#ffcf9e" strokeWidth={4} opacity={0.6} /></g>;
export const Ladder: React.FC<{ x: number }> = ({ x }) => <g strokeLinecap="round">{[["", INK, 17], ["", "#c9a574", 9]].map(([, c, w], i) => <g key={i} stroke={c as string} strokeWidth={w as number} fill="none"><path d={`M${x - 36},2 L${x - 26},${TOP - 96} M${x + 36},2 L${x + 26},${TOP - 96} ${Array.from({ length: 10 }, (_, k) => `M${x - 33 + k},${-34 - k * 52} H${x + 33 - k}`).join(" ")}`} /></g>)}</g>;
const Plank: React.FC<{ w: number; seed: number }> = ({ w, seed }) => <g><path d={`M${-w / 2},-22 L${w / 2 - 12},-22 L${w / 2 + 6},-8 L${w / 2 - 9},4 L${w / 2 + 3},22 L${-w / 2 + 10},22 L${-w / 2 - 8},8 L${-w / 2 + 6},-4 Z`} fill={PL[seed % 4]} {...ink(4)} /><path d={`M${-w / 2 + 14},-15 H${w / 2 - 22}`} stroke="#ffe0b4" strokeWidth={4} opacity={0.7} /><path d={`M${-w * 0.3},4 H${w * 0.22}`} stroke={INK} strokeWidth={2} opacity={0.35} /></g>;
const Bits: React.FC<{ u: number; front: boolean }> = ({ u, front }) => u < 0.02 ? null : <g>{BITS.map((b, i) => { if (b.front !== front) return null; const p = bitAt(b, u); return <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.z})`}>{b.sack ? <Sack x={0} y={23} seed={i + 70} tone={LINE} /> : <Plank w={b.w} seed={i} />}</g>; })}</g>;
export const SaveScene: React.FC<{ T: number; f: number; men?: boolean; view?: { s: number; cx: number }; cast?: React.ReactNode }> = ({ T, f, men = true, view, cast }) => {
  const u = T - BLAST, open = u >= 0.02, S = saviour(T), F = friend(T), g = sm((u - 0.1) / 0.32);
  const go = sm((T - 0.1) / 0.75), push = sm((T - 1.08) / 0.75), cam = view ?? { s: lerp(1.02, 1.1, go) + 0.26 * push, cx: lerp(-140, 10, go) + 92 * push };
  const sk = ([[TOUCH, 9, 0.24], [DOWN, 8, 0.2], [BLAST, 40, 0.6]] as const).reduce((v, [a, m, d]) => { const w = T - a, q = w >= 0 ? Math.max(0, 1 - w / d) ** 2 * m : 0; return [v[0] + q * Math.sin(w * 95 + 1.4), v[1] + q * Math.cos(w * 78)]; }, [0, 0]);
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const faceF: Face13 = T < 0.2 ? "stern" : T < 0.5 ? "fear" : T < WAKE ? "pain" : "fear", faceS: Face13 = T < TOUCH ? "roar" : T < 1.1 ? "pain" : "calm", FS = FACE[faceS], limp = T >= 1.1;
  const wh = (T - 0.62) / (BLAST - 0.62), shell = (k: number): [number, number] => [lerp(760, 140, k), lerp(-1500, TOP - 60, k)];
  return (
    <g transform={`translate(${540 + sk[0]} ${960 + sk[1]}) scale(1.05) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky, fire, smoke */}
      <L p={0.08}><rect x={-900} y={-1700} width={2000} height={2600} fill="url(#dusky)" /><ellipse cx={210} cy={-560} rx={800} ry={700} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={-230} y={-560} h={840} w={120} drift={-360} seed={45} f={f} o={0.6} warm={0.5} /><Plume x={430} y={-560} h={900} w={130} drift={-420} seed={49} f={f} o={0.6} warm={0.9} /></g></L>
      {/* 2 far ridge */}
      <L p={0.18}><g transform="translate(-100 0)"><path d={edge(31, -560, 12, 110)} fill="#4a505c" stroke={INK} strokeWidth={2.5} /></g>{[[-330, 120, -5], [-120, 96, 6], [100, 140, -4], [330, 110, 6]].map(([x, h, l], i) => <Tree key={i} x={x} y={-556} h={h} w={18} lean={l} seed={360 + i} c="#4a505c" line={2.5} />)}</L>
      <g transform="translate(0 -40)"><Haze id="svh1" top={330} peak={840} o={0.55} /></g>
      {/* 3 the field above the trench: stumps and wire */}
      <L p={0.6}><g transform="translate(-160 0)"><path d={edge(41, -496, 9, 80)} fill="#6a594c" stroke={INK} strokeWidth={3.5} /></g><Tree x={-330} y={-490} h={270} w={30} lean={-5} seed={370} c="#3a3634" lit="#ffc796" line={3.5} /><Tree x={440} y={-490} h={220} w={26} lean={7} seed={371} c="#3a3634" lit="#ffc796" line={3.5} /></L>
      <g transform="translate(0 -30)"><Haze id="svh2" top={500} peak={1000} o={0.24} /></g>
      {open && <L p={0.6}><ellipse cx={120} cy={-520} rx={420} ry={250} fill="url(#dusun)" opacity={0.6 * sm(u / 0.3)} /></L>}
      {/* the shell coming down */}
      {wh > 0 && wh < 1 && <L p={1}>{(() => { const a = shell(wh ** 1.3), b = shell(Math.max(0, wh - 0.22) ** 1.3); return <g strokeLinecap="round"><path d={`M${b} L${a}`} stroke="#ffb35a" strokeWidth={22} opacity={0.35} /><path d={`M${b} L${a}`} stroke="#fff3cf" strokeWidth={8} /></g>; })()}</L>}
      {/* 4 the earth behind the wall (seen once the bay is gone), the wall itself */}
      <L p={1}>
        <g transform="translate(-200 0)"><path d={edge(47, open ? -470 : -440, 7, 60, (x) => open ? 190 * sm((x - 200 - H0 + 40) / 210) * (1 - sm((x - 200 - H1 + 190) / 210)) : 0)} fill="url(#durub)" {...ink(4.5)} /></g>
        {open && <g><path d="M-70,-452 Q30,-300 118,-288 Q230,-296 338,-452" fill="none" stroke="#ffe2b8" strokeWidth={6} opacity={0.75} />{[[-20, -330, 15], [60, -262, 19], [150, -240, 13], [236, -290, 18], [300, -330, 12], [110, -210, 11]].map(([x, y, r], i) => <Rock key={i} seed={420 + i} x={x} y={y} r={r} c={["#9a775a", "#866750"][i % 2]} />)}<path d="M-60,-380 q30,18 26,52 q26,12 22,40 M322,-388 q-30,20 -22,54 q-24,10 -20,36" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} /></g>}
        <SackWall rows={[[-820, H0 - 6], [-800, H0 - 22], [-830, H0 - 50]]} y={TOP + 2} seed={121} tone={LINE} /><SackWall rows={[[H1 + 4, 900], [H1 + 24, 920], [H1 + 40, 900]]} y={TOP + 2} seed={123} tone={LINE} />
        <Planks x0={-820} x1={H0} r={46} seed={11} /><Planks x0={H1} x1={920} l={46} seed={12} />
        {!open && <g><SackWall rows={[[H0 - 14, H1 + 12], [H0 - 30, H1 + 30], [H0 - 50, H1 + 46]]} y={TOP + 2} seed={122} tone={LINE} /><Planks x0={H0} x1={H1} seed={13} /></g>}
        {[-690, -470, -270, H0, 130, H1, 560, 760].filter((x) => !(open && x === 130)).map((x) => <Post key={x} x={x} />)}
        <Ladder x={-372} /><Ladder x={456} />
        <path d={`M-820,${TOP} H920 V${TOP + 30} H-820 Z`} fill="#0c0a09" opacity={open ? 0 : 0.28} />
        {(() => { const k = c01((u - 0.03) / 0.3) ** 2; return <g transform={`translate(${-232 - 70 * k} ${-96 + 70 * k}) rotate(${-82 - 97 * k}) scale(0.95)`}><Rifle11 /></g>; })()}
      </L>
      {/* 5 the floor: boards, mud, water */}
      <L p={1}>
        <path d={edge(57, -20, 5, 80)} transform="translate(-300 0)" fill="url(#dumud)" {...ink(5)} /><path d={edge(57, -20, 5, 80)} transform="translate(-300 0)" filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><path d={edge(57, -15, 5, 80)} transform="translate(-300 0)" fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} />
        {Array.from({ length: 16 }, (_, i) => { const x = -790 + i * 104, d = (i * 41) % 9 - 4; return <g key={i}><path d={`M${x + d},-4 L${x + 90 + d},-6 L${x + 82 + d},34 L${x - 10 + d},36 Z`} fill={["#8a6f54", "#7c634b", "#937759"][i % 3]} {...ink(4)} /><path d={`M${x + 8 + d},1 L${x + 82 + d},-1`} stroke="#e8b98e" strokeWidth={3} opacity={0.6} /></g>; })}
        <Crater x={-250} y={150} rx={230} ry={34} water={1} k={0.85} id="svc1" /><Crater x={300} y={170} rx={200} ry={30} water={1} k={0.8} id="svc2" />{[[60, 110, 12], [-20, 150, 16], [120, 96, 9], [-480, 110, 13]].map(([x, y, r], i) => <Rock key={i} seed={380 + i} x={x} y={y} r={r} c="#5f4f41" />)}
        <g opacity={1 - sm((u - 0.3) / 0.3)}><Boom x={130} y={-250 - 620 * sm((u - 0.16) / 0.6)} u={u} s={0.92} seed={21} id="svb" /></g>
        {/* earth sliding in through the hole, down to the floor behind them */}
        {u > 0.05 && <g><path d={`M${H0 - 4},${-150 * g} Q${40},${-210 * g} 130,${-196 * g} Q${260},${-214 * g} ${H1 + 6},${-140 * g} Q${lerp(H1, 520, g)},${-52 * g} ${lerp(H1, 640, g)},14 L${lerp(H0, -330, g)},14 Q${lerp(H0, -190, g)},${-60 * g} ${H0 - 4},${-150 * g} Z`} fill="#b8916f" {...ink(4.5)} /><path d={`M${H0 + 6},${-150 * g + 8} Q${40},${-210 * g + 8} 130,${-196 * g + 8} Q${260},${-214 * g + 8} ${H1 - 6},${-140 * g + 10}`} stroke="#ffe0b4" strokeWidth={5} fill="none" opacity={0.7 * g} />{g > 0.6 && [[-40, -110, 15], [40, -160, 11], [380, -70, 17], [280, -150, 12], [-150, -40, 13], [450, -34, 12]].map(([x, y, r], i) => <Rock key={i} seed={390 + i} x={x} y={y} r={r} c="#8d6c52" />)}</g>}
        <Bits u={u} front={false} />
        {/* crumbs still running down the slope */}
        {u > 0.4 && Array.from({ length: 12 }, (_, i) => { const q = rng(700 + i), k = ((u * (0.9 + q()) + q()) % 1), x = lerp(-60 + 420 * q(), -140 + 640 * q(), k); return <circle key={i} cx={x} cy={lerp(-190, -110, k * k)} r={2.5 + 3 * q()} fill="#8d6c52" stroke={INK} strokeWidth={1.5} opacity={Math.sin(Math.PI * k)} />; })}
      </L>
      {cast && <L p={1}>{cast}</L>}
      {men && !cast && <L p={1}>
        {T < DOWN && <CastSh x={S.hip[0] + 6} w={78} />}<CastSh x={F.rig.hip[0] + lerp(6, 40, sm((T - 0.6) / 0.2))} w={lerp(78, 170, sm((T - 0.6) / 0.2))} o={lerp(1, 0.75, sm((T - 0.6) / 0.2))} />
        <Lit id="svF" s={cam.s}><Man f={F} look={SOL13[1]} face={faceF} /></Lit>
        <Lit id="svS" s={cam.s}><StickRig x={0} y={0} look={SOL13[0]} rig={S} hairD={HELMET} eye={limp ? "shut" : FS.eye} brow={limp ? 0.4 : FS.brow}
          head={<g><path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" /><Mouth face={faceS} /></g>}
          torso={<g><path d="M-22,-300 L24,-300 L24,-290 L-22,-290 Z" fill="#4e5344" stroke={INK} strokeWidth={2} /><Hit13 o={u >= 0.02 ? 1 : 0} at={[-10, -318]} /></g>} /></Lit>
      </L>}
      <L p={1}>
        {/* the same earth coming over their legs */}
        {u > 0.08 && <g transform="translate(-60 0)"><path d={`M${lerp(-90, -350, g)},40 Q${-250},${lerp(40, -30, g)} ${-172},${lerp(30, -72, g)} Q-110,${lerp(30, -104, g)} -52,${lerp(30, -78, g)} Q10,${lerp(34, -28, g)} 84,42 Q-120,66 ${lerp(-90, -350, g)},40 Z`} fill="#8f6f55" {...ink(4.5)} opacity={g > 0.03 ? 1 : 0} /><path d={`M-240,${lerp(40, -22, g)} Q-180,${lerp(30, -66, g)} -110,${lerp(30, -86, g)} Q-60,${lerp(30, -74, g)} -34,${lerp(30, -54, g)}`} stroke="#ffd9ae" strokeWidth={4} fill="none" opacity={0.6 * g} />{g > 0.7 && [[-200, 8, 13], [-70, 12, 16], [10, 26, 9]].map(([x, y, r], i) => <Rock key={i} seed={400 + i} x={x} y={y} r={r} c="#6f5644" />)}</g>}
        <Bits u={u} front />
        <Puff x={F.rig.shoulder[0]} y={-4} u={T - 0.77} s={1.3} seed={6} /><Puff x={-40} y={-4} u={T - TOUCH} s={0.8} seed={4} />
        {[[-60, -300, 5], [130, -200, 8], [290, -320, 15]].map(([x, y, s], i) => <Burst key={i} x={x} y={y} u={u - 0.01} r={0} c="#fff" seed={s} bits={["#8b725b", "#a98b69", "#6d5743"][i]} g={1500} dir={i - 1} />)}
        {[[-120, -20, 0.1], [60, -60, 0.05], [260, -30, 0.1], [400, -20, 0.16], [-240, -10, 0.2]].map(([x, y, d], i) => <Puff key={i} x={x} y={y} u={u - d} s={1.9} seed={60 + i} c="#d3b08c" />)}
      </L>
      {/* 6 near mud in shadow, 7 blurred foreground */}
      <L p={1.3}><path d={edge(74, 236, 16, 120, (x) => 26 * Math.sin(x * 0.006 + 1))} transform="translate(-300 0)" fill="#211c18" {...ink(6)} />{[[150, 286, 24], [-60, 300, 18]].map(([x, y, r], i) => <Rock key={i} seed={410 + i} x={x} y={y} r={r} c="#2f2822" />)}</L>
      <g filter="url(#dufg)"><g transform={`translate(${-(cam.cx + 120) * 0.7} ${(cam.s - 1.02) * 260})`}><path d="M-300,2300 V1690 Q-80,1640 90,1716 Q300,1800 540,1796 Q800,1786 980,1706 Q1120,1650 1600,1690 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M1040,1800 L1010,1500" /><path d="M640,1840 L668,1640" /></g><Coil x0={560} x1={1400} y={1780} r={84} w={7} c="#0a0b0e" n={8} /><path d="M-300,2100 V200 L-40,180 L4,420 L-10,900 L22,2100 Z" fill="#0a0b0e" /></g></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const r = rng(800 + i), x0 = r() * 1200, y0 = r() * 1500, v = 1.4 + r() * 2.4; return <circle key={i} cx={((x0 - f * v * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * v * 1.6) % 1500)} r={1.8 + r() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * r()} />; })}</g>
      {u >= 0 && u < 0.2 && <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#ffcf90" opacity={0.34 * (1 - u / 0.2)} style={{ mixBlendMode: "screen" }} />}
      <Vignette id="svv" v={0.38} />
    </g>
  );
};
export const SaveShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><SaveScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
export const SAVE_FRAMES = Math.round(SAVE_S * 60);
