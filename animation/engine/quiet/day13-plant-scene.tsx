// Day 13 remake, montage bar 10: our flag goes into the top of the hill. The captured enemy trench runs across behind, our men in it.
// One light: the burning front, now with the first gold of morning in it (right, low). Motion in day13-plant.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H as HH } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { Wire } from "./day11-sets";
import { ENEMY13, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { DuDefs, Lit, Man, Puff, Rock, Burst } from "./day13-duel-scene";
import { Flash, Shot } from "./day13-cover-scene";
import { FAR, Sack, SackWall } from "./day13-sacks";
import { flash, muzzle } from "./day13-cover";
import { StickRig } from "./rig2-stick";
import { runRig, run2Stride } from "./rig2-gait";
import { Pt } from "./rig2";
import { FlagR } from "./day13-flag";
import { ComRig } from "./day13-surge-scene";
import { bearer, chief, CX, DROP, flagAt, G, gz, man, PL, PLANT_S, PX, st, UP3 } from "./day13-plant";
const INK = "#121416", FLOOR = 1390, Z = 0.94, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const MEN: { x: number; y: number; s: number; look: number; shots: number[]; late: number }[] = [{ x: 318, y: 6, s: 0.6, look: 1, shots: [0.1, 0.52], late: 0.02 }, { x: 452, y: 10, s: 0.6, look: 0, shots: [0.3, 0.72], late: 0.09 }];
const top = (x: number) => 190 * sm((-x - 250) / 420);
export const PlantScene: React.FC<{ T: number; f: number; men?: boolean; view?: { s: number; cx: number }; crew?: React.ReactNode; boss?: React.ReactNode; gold?: number; pump?: (i: number) => ReturnType<typeof man> }> = ({ T, f, men = true, view, crew, boss, gold = 0, pump }) => {
  const t = st(T), inn = sm(T / 0.85), out = sm((T - PL - 0.06) / 0.75), cam = view ?? { s: lerp(1.0, 1.1, inn) - 0.13 * out + (T > PL ? 0.05 * Math.exp(-(T - PL) * 9) : 0), cx: lerp(-20, 34, inn) - 12 * out }, C = chief(t), B = bearer(t), o = flagAt(t), up = T - PL;
  const lift = sm((t - 0.6) / 0.2) * (1 - sm((t - PL) / 0.12)), snap = t > PL ? -26 * Math.exp(-(t - PL) * 5) * Math.cos((t - PL) * 21) : 0, cloth = { th: 183 + 16 * lift + snap, droop: 4 - 12 * lift, amp: 20 + (t > PL ? 9 * Math.exp(-(t - PL) * 3) : 0), len: 1, mud: 0.34 };
  const sh = ([[G, 4], [PL, 26], [UP3, 7]] as [number, number][]).reduce((v, [a, m]) => { const u = T - a, q = u >= 0 ? Math.max(0, 1 - u / 0.42) ** 2 * m : 0; return [v[0] + q * 0.6 * Math.sin(u * 95 + 1.4), v[1] + q * Math.cos(u * 78)]; }, [0, 0]);
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const face = T < 0.6 ? "stern" : T < PL - 0.03 ? "fury" : T < PL + 0.25 ? "roar" : T < UP3 - 0.08 ? "fury" : "roar", hit: Pt = [PX * Z, 4];
  return (
    <g transform={`translate(${540 + sh[0]} ${960 + sh[1]}) scale(1.035) translate(-540 -960)`}>
      <DuDefs />
      <defs><radialGradient id="plgold"><stop offset="0" stopColor="#fff3c4" /><stop offset="0.4" stopColor="#ffd37e" stopOpacity={0.75} /><stop offset="1" stopColor="#ffb14a" stopOpacity={0} /></radialGradient></defs>
      {/* 1 sky, first gold */}
      <L p={0.08}><rect x={-900} y={-1800} width={2000} height={2700} fill="url(#dusky)" /><ellipse cx={120} cy={-520} rx={960} ry={860} fill="url(#dusun)" opacity={0.95} /><ellipse cx={300} cy={-300} rx={620} ry={520} fill="url(#plgold)" opacity={0.7 + 0.25 * sm((T - PL) / 0.6)} />{gold > 0 && <g><ellipse cx={250} cy={-330 - 60 * gold} rx={900} ry={760} fill="url(#plgold)" opacity={0.75 * gold} /><circle cx={250} cy={lerp(-300, -560, gold)} r={92} fill="#fff6d8" /><circle cx={250} cy={lerp(-300, -560, gold)} r={230} fill="url(#plgold)" opacity={0.9} /></g>}
        <g filter="url(#dusmoke)"><Plume x={-400} y={-380} h={980} w={100} drift={-160} seed={85} f={f} o={0.42} warm={0.5} /><Plume x={450} y={-420} h={980} w={110} drift={-120} seed={89} f={f} o={0.45} warm={0.9} /></g></L>
      {/* 2 far ridges, 3 the plain below: seen from the top */}
      <L p={0.18}><g transform="translate(-200 0)"><path d={edge(41, -250, 14, 110)} fill="#565b66" stroke={INK} strokeWidth={2.5} />{[[-140, 84, -5], [60, 64, 5], [420, 76, -4], [640, 90, 5]].map(([x, h, l], i) => <Tree key={i} x={x} y={-246} h={h} w={13} lean={l} seed={400 + i} c="#565b66" line={2.2} />)}</g></L>
      <g transform="translate(0 40)"><Haze id="plh1" top={760} peak={1210} o={0.55} /></g>
      <L p={0.4}><g transform="translate(-200 0)"><path d={edge(43, -166, 9, 90)} fill="#75675a" stroke={INK} strokeWidth={3} /></g>
        {/* the enemy running away */}
        {men && !crew && <g filter="url(#dudusk)" opacity={0.85}>{[250, 330, 430].map((x0, i) => { const g = runRig(0.3 * i + 900 * T / run2Stride(0.9), 0.9), s = 0.24, x = x0 + (g.x - runRig(0.3 * i, 0.9).x) * s; return <g key={i} transform={`translate(${x} ${-150 + (i % 2) * 10}) scale(${s}) translate(${-g.x} 0)`}><Man f={{ rig: g.rig, gun: { x: 0, y: 0, r: 0 }, reach: 0, free: false }} look={ENEMY13} en gunEl={<g />} /></g>; })}</g>}</L>
      <g transform="translate(0 40)"><Haze id="plh2" top={900} peak={1330} o={0.3} /></g>
      {/* 4 the captured trench: our men, one long sandbag line, the hilltop in front */}
      <L p={1}><Tree x={-436} y={60} h={330} w={34} lean={-7} seed={410} c="#4a4038" lit="#ffc796" line={4} />
        {men && !crew && MEN.map((m, i) => { const F = pump ? pump(i) : man(T, m.shots, m.late), k = pump ? 0 : flash(m.shots, T); return <Lit key={i} id={`plm${i}`} s={cam.s / 0.7}><g transform={`translate(${m.x} ${m.y + top(m.x)}) scale(${m.s})`}><Man f={F} look={SOL13[m.look]} face={T > UP3 - 0.1 ? "charge" : k > 0 ? "fury" : "stern"} /><Flash p={{ x: 0, y: 0, s: 1 }} f={F} k={k} /></g></Lit>; })}
        <SackWall rows={[[-250, 900], [-240, 900], [-226, 900]]} y={-52} seed={121} tone={FAR} w={70} h={31} step={24} line={3.4} />
        <g transform="translate(-300 0)"><path d={edge(83, -62, 6, 80, (x) => top(x - 300) + 26 * sm((x - 700) / 300))} fill="#94775e" {...ink(4)} /><path d={edge(83, -62, 6, 80, (x) => top(x - 300) + 26 * sm((x - 700) / 300))} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /></g>
        <g transform="translate(300 -44) scale(0.42)"><Wire x0={0} x1={900} y={0} n={6} /></g><Crater x={-160} y={-34} rx={70} ry={9} k={1} id="plc0" /></L>
      {/* 5 the top itself */}
      <L p={1}><g transform="translate(-300 0)"><path d={edge(87, -8, 5, 70, (x) => gz(x - 300) * 0.95)} fill="url(#dumud)" {...ink(5)} /><path d={edge(87, -8, 5, 70, (x) => gz(x - 300) * 0.95)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.35} /><path d={edge(87, -3, 5, 70, (x) => gz(x - 300) * 0.95)} fill="none" stroke="#ffe0b0" strokeWidth={5} opacity={0.65} /></g>
        {[[-380, 220, 14], [-150, 96, 12], [300, 70, 16], [430, 34, 11], [60, 130, 13], [220, 160, 10]].map(([x, y, r], i) => <Rock key={i} seed={420 + i} x={x} y={y} r={r} c="#5f4f41" />)}<Sack x={352} y={22} seed={51} tone={FAR} w={86} h={38} r={8} />
        <g transform={`scale(${Z})`}>
          {men && <g><ellipse cx={CX - 14} cy={4} rx={112} ry={13} fill="#0b0908" opacity={0.6} /><path d={`M${CX - 110},0 L${CX + 70},0 L${CX - 40},150 L${CX - 270},150 Z`} fill="url(#ducast)" filter="url(#dusoft)" /><ellipse opacity={crew ? 0 : 0.5} cx={B.rig.hip[0] - 20} cy={gz(B.rig.hip[0]) + 6} rx={82} ry={11} fill="#0b0908" /></g>}
          {crew}
          {men && !crew && <Lit id="plB" s={cam.s * Z}><g transform={`translate(0 ${DROP - 6})`}><g transform={`translate(${B.rig.shoulder[0]} ${B.rig.shoulder[1]}) rotate(${B.rig.chestAng}) translate(-30 74) rotate(-124) scale(0.94)`}><Rifle11 /></g><Man f={{ rig: B.rig, gun: B.gun, reach: 0, free: false }} look={SOL13[2]} face={T < 0.7 ? "stern" : T < UP3 - 0.12 ? "proud" : "charge"} gunEl={<g />} /></g></Lit>}
          {men && T >= PL && <path d={`M${PX - 44},4 Q${PX - 26},-20 ${PX - 6},-18 Q${PX + 22},-24 ${PX + 46},4 Z`} fill="#4a392c" {...ink(4)} />}
          {men && <Lit id="plF" s={cam.s * Z}><clipPath id="plground"><rect x={-1200} y={-1600} width={2600} height={T >= PL - 0.02 ? 1602 : 2600} /></clipPath><g clipPath="url(#plground)"><FlagR foot={o.foot} r={o.r} t={T} {...cloth} /></g></Lit>}
          {men && boss}{men && !boss && <Lit id="plC" s={cam.s * Z}><g transform={`translate(${CX} 0) scale(-1 1)`}><ComRig rig={C.rig} face={face} sway={10 + 8 * Math.sin(T * 7) + 34 * (up > 0 ? Math.exp(-up * 4) : 0)} /></g></Lit>}
          {men && T >= PL && <path d={`M${PX - 34},8 Q${PX - 20},-12 ${PX},-9 Q${PX + 18},-13 ${PX + 36},8 Z`} fill="#6b533f" {...ink(4)} />}
        </g>
        {/* the ground takes it */}
        {up >= 0 && up < 0.8 && Array.from({ length: 34 }, (_, i) => { const q = rng(1300 + i), side = q() < 0.5 ? -1 : 1, vx = side * (60 + 420 * q()), vy = -260 - 620 * q(), x = hit[0] + side * 12 * q() + vx * up, y = -6 + vy * up + 1400 * up * up, z = 4 + 10 * q() * q(); return y < 40 && <g key={i} transform={`translate(${x} ${y}) rotate(${up * 900 * (q() - 0.5)})`}><path d={`M${-z * 1.7},${z * 0.1} L${-z * 0.7},${-z * 0.8} L${z * 0.4},${-z * 0.5} L${z * 1.6},${-z * 0.7} L${z * 0.9},${z * 0.3} L${z * 0.2},${z * 0.9} L${-z * 0.6},${z * 0.4} Z`} fill={i % 3 ? "#5a4636" : "#7c654f"} {...ink(2.6)} /></g>; })}
        <Puff x={hit[0] - 60} y={0} u={up} s={1.3} seed={95} c="#b2967a" /><Puff x={hit[0] + 70} y={0} u={up} s={1.2} seed={96} c="#b2967a" />
        {([[0.16, [-600, -520], [900, -560]], [0.36, [900, -470], [-600, -600]]] as [number, Pt, Pt][]).map(([a, p, q], i) => <Shot key={i} a={p} b={q} u={T - a} w={5} />)}<Burst x={-60} y={6} u={T - 0.22} r={40} c="#ffe2b0" seed={6} bits="#7c654f" n={6} g={1300} dir={-0.5} />
      </L>
      {/* 6 near mud, 7 blurred foreground */}
      <L p={1.3}><g transform="translate(-300 0)"><path d={edge(89, 290, 16, 120, (x) => 60 * sm((400 - x) / 500))} fill="#211c18" {...ink(6)} /></g></L>
      <g filter="url(#dufg)" transform={`translate(${-(cam.cx + 20) * 0.6 - 20} 0)`}><path d="M-300,2300 V1780 Q-80,1770 90,1806 Q300,1850 540,1838 Q800,1820 980,1770 Q1120,1730 1500,1740 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M70,1820 L40,1560" /><path d="M1000,1830 L1026,1640" /></g><Coil x0={-160} x1={330} y={1800} r={82} w={7} c="#0a0b0e" n={5} /></g>
      <g>{Array.from({ length: 30 }, (_, i) => { const r = rng(760 + i), x0 = r() * 1200, y0 = r() * 1500, w = 1.4 + r() * 2.4; return <circle key={i} cx={((x0 - f * w * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * w * 1.6) % 1500)} r={1.8 + r() * 2.8} fill="#ffc27a" opacity={0.35 + 0.5 * r()} />; })}</g>
      {up >= 0 && up < 0.1 && <rect x={-60} y={-60} width={W + 120} height={HH + 120} fill="#ffe3b0" opacity={0.16 * (1 - up / 0.1)} style={{ mixBlendMode: "screen" }} />}
      <Vignette id="plv" v={0.36} />
    </g>
  );
};
export const PLANT_FRAMES = Math.round(PLANT_S * 60);
export const PlantShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${HH}`} width="100%" height="100%" shapeRendering="geometricPrecision"><PlantScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
