// Day 13 remake, montage bar 8: the young soldier drags our flag out of the mud and raises it. Red against the lit sky is the picture.
// One light: the burning front (right). Motion in day13-mud.ts, cloth in day13-flag.tsx.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { Wire } from "./day11-sets";
import { KID13, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { Burst, CastSh, DuDefs, Lit, Man, Puff, Rock } from "./day13-duel-scene";
import { Shot } from "./day13-cover-scene";
import { Boom } from "./day13-nade-scene";
import { StickRig } from "./rig2-stick";
import { runRig, run2Stride } from "./rig2-gait";
import { Pt } from "./rig2";
import { FlagR, onPole } from "./day13-flag";
import { cloth, HEAVE, kid, MUD_S, OPEN, pole, RIP } from "./day13-mud";
const INK = "#121416", FLOOR = 1496, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const IN: [number, Pt, Pt, boolean][] = [[0.1, [900, -250], [-210, 14], true], [0.33, [900, -430], [-420, -400], false], [0.66, [900, -240], [300, 20], true], [0.8, [900, -480], [-420, -430], false], [1.12, [900, -230], [-190, 30], true], [1.62, [900, -240], [330, 16], true]];
export const MudScene: React.FC<{ T: number; f: number; men?: boolean }> = ({ T, f, men = true }) => {
  const k = sm((T - 0.9) / 0.6), cam = { s: lerp(1.1, 1.02, k) + 0.02 * T, cx: lerp(262, 62, k) }, b = kid(T), o = pole(T), C = cloth(T), ur = T - RIP, uh = T - HEAVE, ub = T - 0.28;
  const sh = ([[HEAVE, 7], [RIP, 17], [OPEN, 11], [0.28, 7]] as [number, number][]).reduce((v, [a, m]) => { const u = T - a, q = u >= 0 ? Math.max(0, 1 - u / 0.32) ** 2 * m : 0; return [v[0] + q * Math.sin(u * 95 + 1.4), v[1] + q * Math.cos(u * 78)]; }, [0, 0]);
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const shR = b.rig.shoulder, flag = <FlagR foot={o.foot} r={o.r} t={T} {...C} />;
  return (
    <g transform={`translate(${540 + sh[0]} ${960 + sh[1]}) scale(1.03) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky: the fire sits behind where the flag will open */}
      <L p={0.08}><rect x={-900} y={-1800} width={2000} height={2700} fill="url(#dusky)" /><ellipse cx={90} cy={-640} rx={860} ry={760} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={-330} y={-560} h={900} w={110} drift={-240} seed={65} f={f} o={0.5} warm={0.5} /><Plume x={430} y={-560} h={980} w={140} drift={-260} seed={69} f={f} o={0.65} warm={0.9} /></g></L>
      {/* 2 far ridge */}
      <L p={0.18}><g transform="translate(-160 0)"><path d={edge(37, -400, 12, 110, (x) => -50 * sm((x - 300) / 420))} fill="#4a505c" stroke={INK} strokeWidth={2.5} />{[[-160, 120, -5], [20, 92, 5], [330, 130, -4], [520, 104, 6], [640, 120, -6]].map(([x, h, l], i) => <Tree key={i} x={x} y={-396 - 50 * sm((x - 300) / 420)} h={h} w={18} lean={l} seed={310 + i} c="#4a505c" line={2.5} />)}</g></L>
      <g transform="translate(0 40)"><Haze id="mdh1" top={520} peak={1080} o={0.55} /></g>
      <L p={0.4}><Boom x={500} y={-266} u={ub} s={0.5} seed={21} id="mdb" /></L>
      {/* 3 the field, others going forward */}
      <L p={0.6}><g transform="translate(-160 0)"><path d={edge(49, -214, 9, 80)} fill="#6a594c" stroke={INK} strokeWidth={3.5} /></g><Tree x={-330} y={-210} h={250} w={30} lean={-6} seed={320} c="#3a3634" lit="#ffc796" line={3.5} /><g transform="translate(120 -206) scale(0.42)"><Wire x0={0} x1={1200} y={0} n={8} /></g>
        {men && <g filter="url(#dudusk)" opacity={0.92}>{[-560, -300, -40, 210].map((x0, i) => { const y = -170 + (i % 2) * 20, s = 0.36 + (i % 2) * 0.03, g = runRig(0.23 * i + 1000 * T / run2Stride(0.85), 0.85), x = x0 - runRig(0.23 * i, 0.85).x * s; return <g key={i}><ellipse cx={x + g.x * s} cy={y + 2} rx={24} ry={4} fill="#0b0908" opacity={0.45} /><g transform={`translate(${x} ${y}) scale(${s})`}><StickRig x={0} y={0} look={SOL13[i % 3]} rig={g.rig} hairD={HELMET} eye="open" brow={-1} itemF={<g transform={`rotate(${g.rig.chestAng - 40})`}><Rifle11 /></g>} /></g></g>; })}</g>}</L>
      <g transform="translate(0 40)"><Haze id="mdh2" top={760} peak={1330} o={0.28} /></g>
      {/* 4 rubble ground, 5 the mud he kneels in */}
      <L p={1}><g transform="translate(-200 0)"><path d={edge(57, -96, 7, 80)} fill="url(#durub)" {...ink(4.5)} /><path d={edge(57, -96, 7, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /></g><Crater x={-300} y={-66} rx={110} ry={13} k={1} id="mdc0" />
        <g {...ink(4)} fill="#6b513a"><path d="M430,-58 L590,-104 L596,-88 L436,-40 Z" /><path d="M520,-40 L548,-140 L564,-136 L538,-34 Z" /></g>{[[330, -60, 12], [250, -74, 8], [-160, -70, 9]].map(([x, y, r], i) => <Rock key={i} seed={330 + i} x={x} y={y} r={r} c="#6b5846" />)}
        <g transform="translate(-200 0)"><path d={edge(63, -34, 6, 80)} fill="url(#dumud)" {...ink(5)} /><path d={edge(63, -34, 6, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.35} /><path d={edge(63, -29, 6, 80)} fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} /></g>
        {/* wet hollow the flag was trodden into; sky in the water */}
        <path d="M-60,-10 Q120,-34 330,-22 Q560,-24 676,8 Q700,74 520,96 Q300,118 120,84 Q-70,60 -60,-10 Z" fill="#33271e" {...ink(4)} /><path d="M-20,2 Q140,-14 330,-6 Q540,-10 640,14 Q640,58 500,74 Q300,94 140,66 Q-10,46 -20,2 Z" fill="#4a3a2e" /><path d="M300,40 Q420,24 560,34 Q600,50 500,62 Q380,70 300,40 Z" fill="#c69a83" opacity={0.55} /><path d="M360,44 h90 M470,50 h60" stroke="#fff2d4" strokeWidth={3} opacity={0.6} />
        {/* the helmet of the man who carried it */}
        <g transform="translate(-246 -8) rotate(196) scale(0.95) translate(-6 470)"><path d={HELMET} fill="#4b5141" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
        {men && <CastSh x={b.rig.hip[0] + 20} w={84} />}
        {men && T < RIP + 0.02 && <Lit id="mdF0" s={cam.s}>{flag}</Lit>}
        {/* mud lying over the pole and the cloth until it tears loose */}
        {T < RIP + 0.015 && <g><path d="M210,-34 Q300,-62 372,-44 Q420,-70 500,-52 Q560,-78 640,-62 Q690,-40 660,-8 Q600,6 560,-14 Q500,2 450,-16 Q380,8 330,-10 Q250,10 210,-34 Z" fill="#4a3a2e" {...ink(4)} /><path d="M400,56 Q470,30 560,44 Q640,40 660,70 Q600,104 500,96 Q410,100 400,56 Z" fill="#43342a" {...ink(4)} /><path d="M250,-40 q40,-12 80,-6 M520,-56 q50,-12 90,-2" stroke="#ffd9ae" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} /></g>}
        {/* strings of mud stretching when he heaves */}
        {uh >= 0 && T < RIP + 0.05 && [230, 300, 380, 450, 520].map((d, i) => { const q = onPole(o.foot, o.r, d), h = Math.max(0, -q[1] - 34 - d * 0.03); return h > 6 && h < 74 && <path key={i} d={`M${q[0] - 10},${q[1] + 3} Q${q[0] - 1},${q[1] + h * 0.35} ${q[0] - 1.5 + (i % 3) * 3},${q[1] + h * 0.55} Q${q[0]},${q[1] + h * 0.8} ${q[0] - 16},-22 L${q[0] + 18},-22 Q${q[0] + 4},${q[1] + h * 0.8} ${q[0] + 2.5 + (i % 3) * 3},${q[1] + h * 0.55} Q${q[0] + 3},${q[1] + h * 0.35} ${q[0] + 10},${q[1] + 3} Z`} fill="#4a3a2e" {...ink(3)} />; })}
        {men && T >= RIP + 0.02 && <Lit id="mdF1" s={cam.s}>{flag}</Lit>}
        {men && <Lit id="mdK" s={cam.s}><g transform={`translate(${shR[0]} ${shR[1]}) rotate(${b.rig.chestAng}) translate(-30 74) rotate(-124) scale(0.94)`}><Rifle11 /></g><Man f={{ rig: b.rig, gun: b.gun, reach: 0, free: false }} look={KID13} face={T < 0.4 ? "fear" : T < 1.36 ? "fury" : "charge"} gunEl={<g />} /><path d={`M${b.rig.spine(140).p.map((v, i) => v + (i ? -4 : -20))} L${b.rig.spine(30).p.map((v, i) => v + (i ? 0 : 20))}`} stroke="#3b2f22" strokeWidth={7} strokeLinecap="round" /></Lit>}
        {/* it tears loose: clods thrown up all along the pole */}
        {ur >= 0 && ur < 0.8 && Array.from({ length: 30 }, (_, i) => { const q = rng(1000 + i), x0 = 190 + 450 * q(), vx = -260 * q() - 40 + (i % 4 === 0 ? 260 : 0), vy = -420 - 640 * q(), x = x0 + vx * ur, y = -30 + vy * ur + 1300 * ur * ur, z = 4 + 11 * q() * q(); return y < 60 && <g key={i} transform={`translate(${x} ${y}) rotate(${ur * 900 * (q() - 0.5)})`}><path d={`M${-z * 1.7},${z * 0.1} L${-z * 0.7},${-z * 0.8} L${z * 0.4},${-z * 0.5} L${z * 1.6},${-z * 0.7} L${z * 0.9},${z * 0.3} L${z * 0.2},${z * 0.9} L${-z * 0.6},${z * 0.4} Z`} fill={i % 3 ? "#4a3a2e" : "#6b533f"} {...ink(3)} /></g>; })}
        <Puff x={420} y={-10} u={ur} s={1.2} seed={81} c="#6b5442" /><Puff x={250} y={-10} u={uh} s={0.6} seed={83} c="#6b5442" />
        {/* drops shaken out of the cloth as the wind takes it */}
        {T > OPEN && T < OPEN + 0.42 && Array.from({ length: 12 }, (_, i) => { const q = rng(1100 + i), u = T - OPEN, c0 = onPole(o.foot, o.r, 540), x = c0[0] - 60 - 190 * q() - 420 * q() * u, y = c0[1] + 70 * q() - 160 * u + 1200 * u * u; const z = 2.5 + 3.5 * q(); return <ellipse key={i} cx={x} cy={y} rx={z * 1.7} ry={z * 0.8} transform={`rotate(${-20 + u * 200} ${x} ${y})`} fill="#4a3a2e" stroke={INK} strokeWidth={1.6} />; })}
        {IN.map(([a, p, q, hit], i) => <g key={i}><Shot a={p} b={q} u={T - a} w={5} />{hit && <g><Burst x={q[0]} y={q[1]} u={T - a - 0.045} r={42} c="#ffe2b0" seed={i + 2} bits="#5a4636" n={7} g={1300} dir={-0.6} /><Puff x={q[0]} y={q[1]} u={T - a - 0.045} s={0.7} seed={i + 50} c="#8f7359" /></g>}</g>)}
        {[[-330, 90, 13], [-120, 120, 10], [60, 146, 15], [400, 150, 12], [-420, 40, 11]].map(([x, y, r], i) => <Rock key={i} seed={340 + i} x={x} y={y} r={r} c="#5f4f41" />)}
      </L>
      {/* 6 near mud, 7 blurred foreground */}
      <L p={1.3}><g transform="translate(-300 0)"><path d={edge(80, 206, 16, 120, (x) => 24 * Math.sin(x * 0.006 + 2))} fill="#211c18" {...ink(6)} /></g></L>
      <g filter="url(#dufg)" transform={`translate(${(262 - cam.cx) * 0.4 - 60} ${(cam.s - 1.1) * 120})`}><path d="M-300,2300 V1770 Q-80,1720 90,1784 Q300,1846 540,1836 Q800,1820 980,1764 Q1120,1720 1500,1760 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M30,1820 L-2,1560" /><path d="M900,1850 L930,1660" /></g><Coil x0={-160} x1={420} y={1810} r={84} w={7} c="#0a0b0e" n={6} /></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const r = rng(680 + i), x0 = r() * 1200, y0 = r() * 1500, w = 1.4 + r() * 2.4; return <circle key={i} cx={((x0 - f * w * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * w * 1.6) % 1500)} r={1.8 + r() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * r()} />; })}</g>
      <Vignette id="mdv" v={0.38} />
    </g>
  );
};
export const MUD_FRAMES = Math.round(MUD_S * 60);
export const MudShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><MudScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
