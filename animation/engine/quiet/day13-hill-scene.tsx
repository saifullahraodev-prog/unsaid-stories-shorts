// Day 13 remake, montage bar 9: the flag goes up the hill under fire. The enemy trench runs along the top and out of frame; our rifleman answers it from one knee.
// One light: the burning front behind the crest (upper right). Motion in day13-hill.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H as HH } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { Wire } from "./day11-sets";
import { ENEMY13, KID13, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { Burst, DuDefs, Lit, Man, Puff, Rock } from "./day13-duel-scene";
import { Flash, Shot } from "./day13-cover-scene";
import { Boom } from "./day13-nade-scene";
import { FAR, SackWall } from "./day13-sacks";
import { FE1, FE2, flash, HIT1, HIT2, muzzle } from "./day13-cover";
import { StickRig } from "./rig2-stick";
import { runRig, run2Stride } from "./rig2-gait";
import { Pt, Solved } from "./rig2";
import { FlagR } from "./day13-flag";
import { C, e1T, e2T, flagAt, foeA, foeB, gy, H, HILL_S, kidH, nextH, rifleman, S1, S2, SL, st } from "./day13-hill";
const INK = "#121416", FLOOR = 1452, Z = 0.8, RAD = Math.PI / 180, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type P4 = { x: number; y: number; s: number; r: number; flip?: boolean };
const PS: P4 = { x: 118, y: -SL * 118 + 6, s: Z, r: -10 }, PA: P4 = { x: 420, y: -452, s: 0.56, r: 22, flip: true }, PB: P4 = { x: 552, y: -456, s: 0.56, r: 22, flip: true };
const loc = (p: P4, q: Pt): Pt => { const a = p.r * RAD, x = q[0] * Math.cos(a) - q[1] * Math.sin(a), y = q[0] * Math.sin(a) + q[1] * Math.cos(a); return [p.x + (p.flip ? -1 : 1) * x * p.s, p.y + y * p.s]; };
const Put: React.FC<{ p: P4; children: React.ReactNode }> = ({ p, children }) => <g transform={`translate(${p.x} ${p.y}) scale(${p.flip ? -p.s : p.s} ${p.s}) rotate(${p.r})`}>{children}</g>;
/** runners' space -> scene */
const w2 = (q: Pt): Pt => [q[0] * Z, (q[1] + SL * 900) * Z];
const Slung: React.FC<{ r: Solved; slip?: number }> = ({ r, slip = 0 }) => <g transform={`translate(${r.shoulder[0]} ${r.shoulder[1]}) rotate(${r.chestAng}) translate(${-30 - 6 * slip} ${74 + 74 * slip}) rotate(${-124 - 12 * slip}) scale(0.94)`}><Rifle11 /></g>;
const Strap: React.FC<{ r: Solved }> = ({ r }) => <path d={`M${r.spine(140).p.map((v, i) => v + (i ? -4 : -20))} L${r.spine(30).p.map((v, i) => v + (i ? 0 : 20))}`} stroke="#3b2f22" strokeWidth={7} strokeLinecap="round" />;
const crest = (x: number) => -196 - 336 * sm((x + 400) / 620), up = (x: number) => -SL * x;
const IN: [number, Pt, Pt][] = [[0.12, [430, -590], [-250, 66]], [0.62, [900, -520], [-60, 26]], [0.86, [900, -560], [40, 6]], [1.1, [900, -540], [-330, 84]], [1.62, [900, -560], [-160, 48]]];
export const HillScene: React.FC<{ T: number; f: number; men?: boolean }> = ({ T, f, men = true }) => {
  const t = st(T), k = sm(T / HILL_S), cam = { s: lerp(1.0, 1.07, k), cx: lerp(-30, 54, k) }, kid = kidH(t), nx = nextH(t), S = rifleman(T), o = flagAt(t), A = foeA(T), B = foeB(T);
  const tip = sm((t - H - 0.1) / 0.35) * (1 - sm((t - C - 0.06) / 0.2)), snap = t > C + 0.2 ? 14 * Math.exp(-(t - C - 0.2) * 6) * Math.cos((t - C - 0.2) * 24) : 0, cloth = { th: lerp(184, 158, tip) + snap, droop: lerp(4, -30, tip), amp: lerp(20, 13, tip), len: 1, mud: 0.34 };
  const sh = ([[H, 15], [C, 9], [S1, 8], [S2, 9]] as [number, number][]).reduce((v, [a, m]) => { const u = T - a, q = u >= 0 ? Math.max(0, 1 - u / 0.3) ** 2 * m : 0; return [v[0] + q * Math.sin(u * 95 + 1.4), v[1] + q * Math.cos(u * 78)]; }, [0, 0]);
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const eA = e1T(T), eB = e2T(T), chest: Pt = [10, -290], mS1 = loc(PS, muzzle(rifleman(S1))), mS2 = loc(PS, muzzle(rifleman(S2))), hitA = loc(PA, chest), hitB = loc(PB, chest), mB = loc(PB, muzzle(foeB(H - 0.03))), kh = kidH(H), leg = w2([(kh.rig.hip[0] + kh.rig.kneeF[0]) / 2 + 8, (kh.rig.hip[1] + kh.rig.kneeF[1]) / 2]), id: P4 = { x: 0, y: 0, s: 1, r: 0 };
  const thigh: Pt = [lerp(kid.rig.hip[0], kid.rig.kneeF[0], 0.6), lerp(kid.rig.hip[1], kid.rig.kneeF[1], 0.6)], thA = Math.atan2(kid.rig.kneeF[1] - kid.rig.hip[1], kid.rig.kneeF[0] - kid.rig.hip[0]) / RAD;
  const shade = (x: number, w: number) => <g transform={`translate(${x} ${gy(x)}) rotate(${-Math.atan(SL) / RAD})`}><path d={`M${-w * 0.6},-2 L${w * 0.7},-2 L${-w * 0.2},130 L${-w * 2.1},130 Z`} fill="url(#ducast)" filter="url(#dusoft)" /><ellipse cx={0} cy={5} rx={w} ry={11} fill="#0b0908" opacity={0.55} /></g>;
  return (
    <g transform={`translate(${540 + sh[0]} ${960 + sh[1]}) scale(1.03) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky */}
      <L p={0.08}><rect x={-900} y={-1800} width={2000} height={2700} fill="url(#dusky)" /><ellipse cx={150} cy={-700} rx={880} ry={780} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={-380} y={-460} h={960} w={110} drift={-200} seed={75} f={f} o={0.5} warm={0.5} /><Plume x={400} y={-640} h={920} w={150} drift={-420} seed={79} f={f} o={0.65} warm={0.9} /></g></L>
      {/* 2 far ridge, low on the left: the ground already won */}
      <L p={0.18}><g transform="translate(-200 0)"><path d={edge(39, -330, 12, 110)} fill="#4a505c" stroke={INK} strokeWidth={2.5} />{[[-250, 110, -5], [-120, 84, 5], [20, 120, -4]].map(([x, h, l], i) => <Tree key={i} x={x} y={-326} h={h} w={17} lean={l} seed={350 + i} c="#4a505c" line={2.5} />)}</g></L>
      <g transform="translate(0 40)"><Haze id="hlh1" top={560} peak={1120} o={0.55} /></g>
      <L p={0.35}><Boom x={-330} y={-262} u={T - 1.12} s={0.46} seed={21} id="hlb" /></L>
      {/* 3 the enemy trench along the top: men, one long sandbag line, earth banked over it */}
      <L p={1}><Tree x={690} y={-520} h={250} w={30} lean={8} seed={360} c="#3a3634" lit="#ffc796" line={3.5} /><Tree x={120} y={-486} h={170} w={24} lean={-7} seed={362} c="#4a4441" lit="#ffc796" line={3.5} />
        {men && <g><Lit id="hlA" s={cam.s / 0.6} k="url(#duen)"><Put p={PA}><Man f={A} look={ENEMY13} en glint={0.8} hitO={eA >= HIT1 ? 1 : 0} /><Flash p={id} f={A} k={flash(FE1, eA)} /></Put></Lit>
          <Lit id="hlB" s={cam.s / 0.6} k="url(#duen)"><Put p={PB}><Man f={B} look={ENEMY13} en glint={0.8} hitO={eB >= HIT2 ? 1 : 0} /><Flash p={id} f={B} k={flash(FE2, eB)} /></Put></Lit></g>}
        <SackWall rows={[[236, 960], [240, 960], [244, 960], [256, 960], [290, 960]]} y={-466} seed={111} tone={FAR} w={62} h={27} step={21} line={3} />
        <g transform="translate(-300 0)"><path d={edge(67, 0, 7, 80, (x) => crest(x - 300))} fill="#94775e" {...ink(4)} /><path d={edge(67, 0, 7, 80, (x) => crest(x - 300))} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /></g>
        <Crater x={300} y={-330} rx={74} ry={12} k={1} id="hlc0" /><Crater x={-60} y={-236} rx={58} ry={9} k={1} id="hlc1" />{[[200, -380, 9], [470, -390, 10], [90, -300, 8], [-190, -210, 8]].map(([x, y, r], i) => <Rock key={i} seed={370 + i} x={x} y={y} r={r} c="#6b5846" />)}
        <g transform="translate(60 -392) rotate(-17) scale(0.4)"><Wire x0={0} x1={1000} y={0} n={7} /></g>
        {/* more of ours working up the far side of the slope */}
        {men && <g filter="url(#dudusk)" opacity={0.94}>{[[-600, 0.1, 0], [-440, 0.55, 2]].map(([x0, ph, l], i) => { const s = 0.4, g = runRig(ph + 440 * T / run2Stride(0.4), 0.4), x = x0 + (g.x - runRig(ph, 0.4).x) * s, y = crest(x) + 34; return <g key={i}><ellipse cx={x} cy={y + 2} rx={26} ry={5} fill="#0b0908" opacity={0.45} /><g transform={`translate(${x} ${y}) scale(${s}) translate(${-g.x} 0)`}><StickRig x={0} y={0} look={SOL13[l]} rig={g.rig} hairD={HELMET} eye="open" brow={-1} itemF={<g transform={`rotate(${g.rig.chestAng - 40})`}><Rifle11 /></g>} /></g></g>; })}</g>}
        <Puff x={hitA[0]} y={hitA[1]} u={T - S1 - 0.04} s={0.5} seed={90} c="#cdbfae" /><Puff x={hitB[0]} y={hitB[1]} u={T - S2 - 0.04} s={0.5} seed={91} c="#cdbfae" /></L>
      <g transform="translate(0 40)"><Haze id="hlh2" top={820} peak={1400} o={0.26} /></g>
      {/* 4 the slope they climb */}
      <L p={1}><g transform="translate(-300 0)"><path d={edge(71, -58, 7, 80, (x) => up(x - 300))} fill="url(#durub)" {...ink(4.5)} /><path d={edge(71, -58, 7, 80, (x) => up(x - 300))} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><path d={edge(73, -10, 6, 80, (x) => up(x - 300))} fill="url(#dumud)" {...ink(5)} /><path d={edge(73, -10, 6, 80, (x) => up(x - 300))} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.35} /><path d={edge(73, -5, 6, 80, (x) => up(x - 300))} fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} /></g>
        {[[-420, 150, 12], [-120, 120, 15], [260, 40, 11], [400, 20, 14], [40, 150, 10], [-300, 220, 14]].map(([x, y, r], i) => <Rock key={i} seed={380 + i} x={x} y={y} r={r} c="#5f4f41" />)}<g transform="translate(430 -92) rotate(-12)" {...ink(4)} fill="#6b513a"><path d="M-70,0 L90,-46 L96,-30 L-64,16 Z" /><path d="M6,10 L30,-92 L46,-88 L24,14 Z" /></g>
        <g transform={`translate(0 ${SL * 900 * Z}) scale(${Z})`}>
          {men && <g>{shade(nx.rig.hip[0], 60)}{shade(kid.rig.hip[0], 72)}</g>}
          {men && <Lit id="hlF" s={cam.s * Z}><FlagR foot={o.foot} r={o.r} t={T} {...cloth} /></Lit>}
          {men && <Lit id="hlN" s={cam.s * Z}><g transform="translate(0 -14)"><Slung r={nx.rig} /><Man f={{ rig: nx.rig, gun: nx.gun, reach: 0, free: false }} look={SOL13[2]} face={T > C - 0.2 && T < C + 0.25 ? "fury" : "charge"} gunEl={<g />} /><Strap r={nx.rig} /></g></Lit>}
          {men && <Lit id="hlK" s={cam.s * Z}><Slung r={kid.rig} slip={sm((t - H - 0.08) / 0.24)} /><Man f={{ rig: kid.rig, gun: kid.gun, reach: 0, free: false }} look={KID13} face={T < H ? "charge" : T < H + 0.3 ? "fear" : T < 1.2 ? "fury" : "charge"} gunEl={<g />} /><Strap r={kid.rig} />
            {T >= H && <g transform={`translate(${thigh[0]} ${thigh[1]}) rotate(${thA})`}><path d="M-15,-8 Q-4,-12 12,-7 Q18,0 11,7 Q-2,11 -14,6 Z" fill="#b01d22" /></g>}</Lit>}
        </g>
        <Burst x={leg[0]} y={leg[1]} u={T - H} r={50} c="#ffe2b0" seed={8} bits="#7c654f" n={5} g={1300} dir={-0.5} />
        <Shot a={mB} b={leg} u={T - H + 0.045} w={5} />{IN.map(([a, p, q], i) => <Shot key={i} a={p} b={q} u={T - a} w={5} />)}
        {/* our rifleman, nearest to us */}
        {men && <g><g transform={`translate(${PS.x - 14} ${PS.y}) rotate(-12)`}><path d="M-80,-2 L70,-2 L-30,110 L-190,110 Z" fill="url(#ducast)" filter="url(#dusoft)" /><ellipse cx={0} cy={4} rx={96} ry={11} fill="#0b0908" opacity={0.55} /></g><Lit id="hlS" s={cam.s * Z}><Put p={PS}><Man f={S} look={SOL13[1]} face={flash([S1, S2], T) > 0 ? "fury" : "stern"} /><Flash p={id} f={S} k={flash([S1, S2], T)} /></Put></Lit><Puff x={mS1[0]} y={mS1[1]} u={T - S1 - 0.03} s={0.7} c="#cdbfae" seed={92} /><Puff x={mS2[0]} y={mS2[1]} u={T - S2 - 0.03} s={0.7} c="#cdbfae" seed={93} /></g>}
        {/* fire both ways */}
        <Shot a={mS1} b={hitA} u={T - S1} w={5} /><Shot a={mS2} b={hitB} u={T - S2} w={5} />
        {IN.map(([a, p, q], i) => <g key={i}><Burst x={q[0]} y={q[1]} u={T - a - 0.045} r={42} c="#ffe2b0" seed={i + 2} bits="#7c654f" n={7} g={1300} dir={-0.6} /><Puff x={q[0]} y={q[1]} u={T - a - 0.045} s={0.7} seed={i + 60} c="#a98c70" /></g>)}
      </L>
      {/* 5 near mud, 6 blurred foreground */}
      <L p={1.3}><g transform="translate(-300 0)"><path d={edge(82, 250, 16, 120, (x) => -0.12 * (x - 300))} fill="#211c18" {...ink(6)} /></g></L>
      <g filter="url(#dufg)" transform={`translate(${-(cam.cx + 64) * 0.5 - 20} 0)`}><path d="M-300,2300 V1830 Q-80,1800 90,1822 Q300,1840 540,1806 Q800,1760 980,1700 Q1120,1660 1500,1640 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M1010,1760 L1040,1500" /><path d="M150,1850 L126,1660" /></g><Coil x0={640} x1={1300} y={1770} r={80} w={7} c="#0a0b0e" n={7} /></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const r = rng(720 + i), x0 = r() * 1200, y0 = r() * 1500, w = 1.4 + r() * 2.4; return <circle key={i} cx={((x0 - f * w * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * w * 1.6) % 1500)} r={1.8 + r() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * r()} />; })}</g>
      <Vignette id="hlv" v={0.38} />
    </g>
  );
};
export const HillShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${HH}`} width="100%" height="100%" shapeRendering="geometricPrecision"><HillScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
