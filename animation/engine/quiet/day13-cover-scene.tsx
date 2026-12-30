// Day 13 remake, montage bar 2: the rifle fight. Two of our men in two trench lines (near, and one behind it), the enemy line dug into the rise (upper right, in haze),
// two more dashing forward between them. One light: the burning front behind the enemy. Motion in day13-cover.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { Wire } from "./day11-sets";
import { ENEMY13, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { StickRig } from "./rig2-stick";
import { runRig, run2Stride } from "./rig2-gait";
import { Bag, Burst, CastSh, DuDefs, Lit, Man, Puff, Rock } from "./day13-duel-scene";
import { FAR, LINE, NEAR, Sack, SackWall } from "./day13-sacks";
import { COVER_S, FA, FB, FE1, FE2, flash, foe1, foe2, HIT1, HIT2, manA, manB, muzzle } from "./day13-cover";
type Pt = [number, number]; export type Place = { x: number; y: number; s: number; flip?: boolean };
const INK = "#121416", FLOOR = 1420, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const PA: Place = { x: -30, y: 212, s: 0.95 }, PB: Place = { x: -262, y: -52, s: 0.58 }, P1: Place = { x: 392, y: -262, s: 0.54, flip: true }, P2: Place = { x: 540, y: -266, s: 0.54, flip: true };
/** size of the trench line behind, against the near one */
const KB = 0.58 / 0.95;
const at = (p: Place, q: Pt): Pt => [p.x + (p.flip ? -1 : 1) * q[0] * p.s, p.y + q[1] * p.s];
const Put: React.FC<{ p: Place; children: React.ReactNode }> = ({ p, children }) => <g transform={`translate(${p.x} ${p.y}) scale(${p.flip ? -p.s : p.s} ${p.s})`}>{children}</g>;
/** a sandbag wall: front face to us, ragged top */
export const Bags: React.FC<{ x: number; y: number; n: number; rows: number; s: number; seed: number; hop?: number; far?: boolean }> = ({ x, y, n, rows, s, seed, hop = 0, far }) => { const r = rng(seed); return <g transform={`translate(${x} ${y}) scale(${s})`}>{Array.from({ length: rows }, (_, k) => Array.from({ length: n - (k === rows - 1 ? 1 : 0) }, (__, i) => { const top = k === rows - 1 && i === 0; return <g key={`${k}${i}`} transform={top ? `translate(${-10 * hop} ${-16 * hop}) rotate(${-9 * hop})` : undefined}><Bag x={i * 119 + (k % 2) * 46 + (r() - 0.5) * 12} y={-k * 47} c={(far ? ["#565049", "#4d4842", "#5e574f"] : ["#6f716b", "#62655e", "#787a72"])[(k + i) % 3]} lit="#ffcf9e" /></g>; }))}</g>; };
/** a trench seen from our side, floor at y = 210: the far wall (earth, one long sandbag line, planks) goes behind the men, TrenchLip (near edge) in front of their legs */
export const TrenchBack: React.FC<{ seed: number; hop?: number; X?: number }> = ({ seed, hop = 0, X = 760 }) => { const n = Math.ceil(2 * X / 178); return <g>
  <path d={edge(seed, -58, 9, 60)} fill="#5e4b39" {...ink(4.5)} /><SackWall rows={[[-X, X], [-X + 20, X + 10], [-X - 10, X]]} y={-8} seed={seed + 8} tone={LINE} hop={hop} />
  <rect x={-X - 40} y={-14} width={2 * X + 80} height={220} fill="#2a2119" />{[0, 1, 2].map((k) => <path key={k} d={`M${-X - 40},${-6 + k * 38} H${X + 40} V${28 + k * 38} H${-X - 40} Z`} fill={["#5d4a39", "#4f3f31", "#433529"][k]} {...ink(4)} />)}
  {Array.from({ length: n }, (_, i) => { const x = -X + 70 + i * 178; return <g key={i}><path d={`M${x},-24 h30 v230 h-30 Z`} fill="#6a533e" {...ink(4)} /><path d={`M${x + 25},-20 v120`} stroke="#ffcf9e" strokeWidth={3} opacity={0.5} /></g>; })}<path d={`M${-X - 40},-12 H${X + 40} V22 H${-X - 40} Z`} fill="#0c0a09" opacity={0.35} /></g>; };
export const TrenchLip: React.FC<{ seed: number; fill?: string }> = ({ seed, fill = "url(#dumud)" }) => <g><path d={edge(seed, 44, 8, 70)} fill={fill} {...ink(5)} /><path d={edge(seed, 44, 8, 70)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><path d={edge(seed, 49, 8, 70)} fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} /></g>;
/** a bullet: a short bright streak that crosses in ~3 frames */
export const Shot: React.FC<{ a: Pt; b: Pt; u: number; w?: number }> = ({ a, b, u, w = 6 }) => { if (u < 0 || u > 0.05) return null; const k = c01(u / 0.045), k0 = c01(k - 0.4), p = (q: number): Pt => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)], h = p(k), l = p(k0); return <g strokeLinecap="round"><path d={`M${l} L${h}`} stroke="#ffb35a" strokeWidth={w * 2.4} opacity={0.35} /><path d={`M${l} L${h}`} stroke="#fff3cf" strokeWidth={w} /></g>; };

/** muzzle flash: a short forward tongue of fire with side spikes */
export const Flash: React.FC<{ p: Place; f: ReturnType<typeof manA>; k: number }> = ({ p, f, k }) => { if (k <= 0) return null; const m = at(p, muzzle(f)), a = p.flip ? 180 - f.gun.r : f.gun.r, z = p.s * (0.75 + 0.5 * k); return <g><circle cx={m[0]} cy={m[1]} r={210 * p.s} fill="url(#dusun)" opacity={0.55 * k} /><g transform={`translate(${m}) rotate(${a}) scale(${z})`} strokeLinejoin="round"><path d="M-6,-10 L16,-40 L30,-15 L62,-30 L66,-10 L122,0 L66,11 L62,31 L30,15 L16,40 L-6,10 Z" fill="#ff9a3c" stroke={INK} strokeWidth={3.5} /><path d="M0,-6 L30,-9 L86,0 L30,9 L0,6 Z" fill="#fff6d8" /></g></g>; };

export const CoverScene: React.FC<{ T: number; f: number; men?: boolean }> = ({ T, f, men = true }) => {
  const k = sm(T / COVER_S), cam = { s: lerp(1.12, 1.2, k), cx: lerp(108, 130, k) }, A = manA(T), B = manB(T), E1 = foe1(T), E2 = foe2(T);
  const kicks: [number, number][] = [[FA[0], 11], [FA[1], 9], [2 * 0.46875, 12], [FB[1], 7], [FE1[0], 6]];
  const sk = kicks.reduce((v, [a, m]) => { const u = T - a, q = u >= 0 ? Math.max(0, 1 - u / 0.26) ** 2 * m : 0; return [v[0] + q * Math.sin(u * 95 + 1.4), v[1] + q * Math.cos(u * 78)]; }, [0, 0]);
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const chest: Pt = [10, -300], t1 = at(P1, chest), t2 = at(P2, chest), gun = (sh: number[]) => { const q = flash(sh, T); return <Rifle11 key={q ? 1 : 0} />; };
  const dash = (x0: number, t0: number, look: number, ph: number, y: number, s: number) => { const u = Math.max(0, T - t0), g = runRig(ph + 1250 * u / run2Stride(0.9), 0.9), x = x0 + g.x * s; if (T < t0) return null;
    return <g key={x0}><g transform={`translate(0 ${y}) scale(1)`}><CastSh x={x} w={50} /></g><g transform={`translate(${x0} ${y}) scale(${s})`}><StickRig x={0} y={0} look={SOL13[look]} rig={g.rig} hairD={HELMET} eye="open" brow={-1} itemF={<g transform={`rotate(${g.rig.chestAng - 16})`}><Rifle11 /></g>} /></g></g>; };
  const smoke = (p: Pt, sh: number[], s: number, seed: number) => sh.map((a) => <Puff key={a} x={p[0]} y={p[1]} u={T - a - 0.03} s={s} c="#cdbfae" seed={seed} />);
  return (
    <g transform={`translate(${540 + sk[0]} ${960 + sk[1]}) scale(1.03) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky, fire, smoke */}
      <L p={0.08}><rect x={-900} y={-1700} width={2000} height={2600} fill="url(#dusky)" /><ellipse cx={330} cy={-520} rx={780} ry={700} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={400} y={-600} h={960} w={150} drift={-660} seed={15} f={f} o={0.8} warm={0.9} /><Plume x={-60} y={-560} h={700} w={92} drift={-330} seed={19} f={f} o={0.55} warm={0.4} /></g></L>
      {/* 2 far ridge */}
      <L p={0.18}><path d={edge(24, -452, 12, 110, (x) => -50 * sm((x - 100) / 400))} fill="#4a505c" stroke={INK} strokeWidth={2.5} />{[[-230, 120, -5], [-120, 84, 7], [40, 104, 4], [150, 70, -7]].map(([x, h, l], i) => <Tree key={i} x={x} y={-446} h={h} w={17} lean={l} seed={70 + i} c="#4a505c" line={2.5} />)}</L>
      <g transform="translate(0 40)"><Haze id="cvh1" top={440} peak={900} o={0.55} /></g>
      {/* 3 the slope below the enemy */}
      <L p={0.6}><path d={edge(38, -262, 9, 80, (x) => -62 * sm((x - 60) / 220))} fill="#6a594c" stroke={INK} strokeWidth={3.5} /><Tree x={-392} y={-268} h={230} w={28} lean={-4} seed={90} c="#3a3634" lit="#ffc796" line={3.5} /><g transform="translate(-250 -268) scale(0.42)"><Wire x0={0} x1={640} y={0} n={5} /></g></L>
      {/* the enemy line: dug into the rise, sandbags along it and out of frame, earth banked over its near end */}
      <L p={1}>
        {men && <g><Lit id="cv1" s={cam.s / 0.6} k="url(#duen)"><Put p={P1}><Man f={E1} look={ENEMY13} en glint={0.8} hitO={T >= HIT1 ? 1 : 0} gunEl={gun(FE1)} /></Put></Lit>
          <Lit id="cv2" s={cam.s / 0.6} k="url(#duen)"><Put p={P2}><Man f={E2} look={ENEMY13} en glint={0.8} hitO={T >= HIT2 ? 1 : 0} gunEl={gun(FE2)} /></Put></Lit></g>}
        <SackWall rows={[[150, 760], [150, 760], [150, 760], [156, 760], [204, 760]]} y={-306} seed={91} tone={FAR} w={62} h={27} step={21} line={3} />
        <path d={edge(44, -240, 8, 80, (x) => -128 * sm((x + 40) / 220))} fill="#8a705a" {...ink(4)} />
      </L>
      <g transform="translate(0 60)"><Haze id="cvh2" top={620} peak={1130} o={0.27} /></g>
      {/* 4 the open ground they dash across */}
      <L p={1}><path d={edge(46, -284, 6, 80)} fill="url(#durub)" {...ink(4.5)} /><path d={edge(46, -284, 6, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><Crater x={330} y={-262} rx={90} ry={9} k={1} id="cvc0" />
        {men && <g filter="url(#dudusk)">{dash(-420, 1.2, 2, 0.1, -268, 0.47)}</g>}
        {/* B in the trench line behind */}
        <g transform={`translate(0 ${PB.y - 210 * KB}) scale(${KB})`}><TrenchBack seed={63} X={1240} hop={T >= 0.94 ? Math.sin(Math.PI * c01((T - 0.94) / 0.3)) : 0} /></g>
        {men && <Lit id="cvB" s={cam.s / 0.7}><Put p={PB}><Man f={B} look={SOL13[1]} face={T > 0.94 && T < 1.22 ? "fear" : flash(FB, T) > 0 ? "fury" : "stern"} gunEl={gun(FB)} /></Put></Lit>}
        <g transform={`translate(0 ${PB.y - 210 * KB}) scale(${KB})`}><g transform="translate(-330 0)"><TrenchLip seed={52} fill="#80674f" /></g></g>
        {[[330, -124, 11], [-190, -128, 9], [100, -132, 8]].map(([x, y, r], i) => <Rock key={i} seed={80 + i} x={x} y={y} r={r} c="#5f4f41" />)}<g transform="translate(20 -104) scale(0.5)"><Wire x0={0} x1={1300} y={0} n={8} /></g>{smoke(at(PB, muzzle(manB(FB[0]))), FB, 0.5, 22)}</L>
      {/* 5 A in the near trench */}
      <L p={1}><TrenchBack seed={59} hop={0.7 * Math.sin(Math.PI * c01((T - 0.1) / 0.24))} />{[[-560, -116], [330, -118], [440, -114]].map(([x, y], i) => <Sack key={i} x={x} y={y} r={[-5, 4, -3][i]} seed={33 + i} tone={LINE} />)}
        {men && <Lit id="cvA" s={cam.s}><Put p={PA}><Man f={A} look={SOL13[0]} face={T < 0.3 ? "fear" : flash(FA, T) > 0 ? "fury" : "stern"} gunEl={gun(FA)} /></Put></Lit>}
        <TrenchLip seed={58} />
        <SackWall rows={[[-760, -330], [-740, -400]]} y={78} seed={75} tone={NEAR} w={116} h={50} step={40} /><SackWall rows={[[400, 780], [470, 780]]} y={80} seed={77} tone={NEAR} w={116} h={50} step={40} />
        <Crater x={230} y={150} rx={230} ry={32} water={1} k={0.85} id="cvc1" />{[[-60, 100, 13], [60, 84, 9], [-220, 124, 14], [-20, 160, 16]].map(([x, y, r], i) => <Rock key={i} seed={40 + i} x={x} y={y} r={r} c="#5f4f41" />)}
        {/* bullets, hits, dirt */}
        <Shot a={at(P1, muzzle(E1))} b={[104, -128]} u={T - FE1[0]} w={5} /><Shot a={at(P1, muzzle(E1))} b={[146, -126]} u={T - FE1[1]} w={5} /><Shot a={at(P2, muzzle(E2))} b={[-196, -258]} u={T - FE2[0] + 0.035} w={5} /><Shot a={at(P2, muzzle(E2))} b={[204, -128]} u={T - FE2[1]} w={5} />
        <Shot a={at(PA, muzzle(A))} b={t1} u={T - FA[0]} /><Shot a={at(PB, muzzle(B))} b={[470, -404]} u={T - FB[0]} w={5} /><Shot a={at(PB, muzzle(B))} b={t2} u={T - FB[1]} /><Shot a={at(PA, muzzle(A))} b={[600, -520]} u={T - FA[1]} />
        {[[106, -128, FE1[0] + 0.045, 0.9, 3], [148, -126, FE1[1] + 0.045, 0.75, 4], [-194, -260, 2 * 0.46875, 0.9, 6], [206, -126, FE2[1] + 0.045, 0.7, 8], [472, -402, FB[0] + 0.045, 0.6, 9]].map(([x, y, a, s, sd], i) => <g key={i}><Puff x={x} y={y} u={T - a} s={s * 0.9} seed={sd} c="#c4a586" /><Burst x={x} y={y} u={T - a} r={62 * s} c="#ffe2b0" seed={sd} bits="#8d7459" n={7} g={1300} dir={-0.8} /></g>)}
        <Burst x={t1[0]} y={t1[1]} u={T - HIT1} r={44} c="#fff3d6" seed={2} n={7} /><Burst x={t2[0]} y={t2[1]} u={T - HIT2} r={44} c="#fff3d6" seed={5} n={7} />
        {smoke(at(PA, muzzle(manA(FA[0]))), FA, 0.8, 21)}{smoke(at(P2, muzzle(foe2(FE2[0]))), FE2, 0.4, 23)}
<Flash p={PA} f={A} k={flash(FA, T)} /><Flash p={PB} f={B} k={flash(FB, T)} /><Flash p={P1} f={E1} k={flash(FE1, T)} /><Flash p={P2} f={E2} k={flash(FE2, T)} />
      </L>
      {/* 6 near mud in shadow, 7 blurred foreground */}
      <L p={1.3}><path d={edge(72, 214, 18, 120, (x) => 26 * Math.sin(x * 0.006 + 2))} fill="#211c18" {...ink(6)} />{[[150, 262, 24], [-40, 280, 18], [260, 300, 30]].map(([x, y, r], i) => <Rock key={i} seed={50 + i} x={x} y={y} r={r} c="#2f2822" />)}</L>
      <g filter="url(#dufg)" transform={`translate(${-(cam.cx - 92) * 1.4} ${(cam.s - 1.2) * 300})`}><path d="M-300,2300 V1700 Q-80,1640 90,1716 Q300,1806 540,1800 Q800,1792 980,1716 Q1120,1660 1500,1700 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M930,1800 L888,1520" /><path d="M470,1840 L500,1620" /></g><Coil x0={380} x1={1180} y={1790} r={84} w={7} c="#0a0b0e" n={8} /><path d="M-300,2100 L-300,520 L10,430 L46,560 L34,760 L74,2100 Z" fill="#0a0b0e" /></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const q = rng(300 + i), x0 = q() * 1200, y0 = q() * 1500, v = 1.4 + q() * 2.4; return <circle key={i} cx={((x0 - f * v * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * v * 1.6) % 1500)} r={1.8 + q() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * q()} />; })}</g>
      <Vignette id="cvv" v={0.38} />
    </g>
  );
};
export const CoverShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><CoverScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
