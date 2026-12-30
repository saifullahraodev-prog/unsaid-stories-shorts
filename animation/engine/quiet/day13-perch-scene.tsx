// Day 13 remake, speech shot 2: same trench as shot 1, camera low and higher up the wall. He steps onto the sandbags against the burning sky and points; then the flag bearer in the mud. Motion in day13-perch.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { Dirt } from "./day08-cast";
import { HELMET } from "./day08-props";
import { Rifle11 } from "./day11-props";
import { FACE, Face13, KID13, Mouth, SOL13 } from "./day13-cast";
import { SP13_AT, vox } from "./day13-motion";
import { ComRig } from "./day13-surge-scene";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { DuDefs, Lit, Puff, Rock } from "./day13-duel-scene";
import { Boom } from "./day13-nade-scene";
import { Ladder, Planks, Post } from "./day13-save-scene";
import { LINE, NEAR, SackWall } from "./day13-sacks";
import { StickRig } from "./rig2-stick";
import { Shot } from "./day13-cover-scene";
import { BearerScene } from "./day13-bearer-scene";
import { BAG, CUT, listener, looker, orator, PERCH_S, PX } from "./day13-perch";
const BOOMS = [0.3], VO = PERCH_S - SP13_AT;
type Clod = { t0: number; x: number; z: number; v: number; s: number };
const INK = "#121416", FLOOR = 1850, DROP = 0, TOPY = -510, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const CLODS: Clod[] = BOOMS.flatMap((b, j) => Array.from({ length: [22][j] }, (_, i) => { const q = rng(900 + j * 50 + i); q(); return { t0: b + 0.02 + 0.3 * q() * q(), x: lerp(-330, 640, q()), z: 3.5 + 8 * q() * q(), v: 60 + 160 * q(), s: j * 50 + i }; }));
export const PerchScene: React.FC<{ T: number; f: number; men?: boolean; view?: { s: number; cx: number; fl: number; pl?: boolean; fg?: number }; noGun?: boolean; cast?: React.ReactNode }> = ({ T, f, men = true, view, cast, noGun }) => {
  const r = looker(T), c = orator(T), k = sm(T / 1), fl = view?.fl ?? FLOOR, cam = view ?? { s: lerp(1.16, 1.25, k) + 0.03 * T, cx: lerp(372, 344, k) }, v = vox("speech", T + VO), dL = listener(T, 0), dR = listener(T, 1);
  const sk = BOOMS.reduce((v, a, i) => { const w = T - a, q = w >= 0 ? Math.max(0, 1 - w / 0.42) ** 2 * [10][i] : 0; return [v[0] + q * Math.sin(w * 95 + 1.4), v[1] + q * Math.cos(w * 78)]; }, [0, 0]);
  const flare = BOOMS.reduce((v, a, i) => { const w = T - a; return w >= 0 ? Math.max(v, [0.7][i] * (1 - sm((w - 0.03) / 0.36))) : v; }, 0);
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${view?.pl ? FLOOR + (fl - FLOOR) * p : fl}) scale(${z})`}>{children}</g></g>; };
  const FC = FACE.fear, blink = T > 0.62 && T < 0.67, cf: Face13 = v >= 7 ? "shout" : v >= 3 ? "talk" : "stern";
  const hop = BOOMS.reduce((v, a) => (T >= a ? Math.max(v, Math.sin(Math.PI * c01((T - a) / 0.22))) : v), 0);
  const clods = (front: boolean) => CLODS.map((o, i) => { if ((o.s % 4 === 0) !== front) return null; const u = T - o.t0; if (u < 0) return null; const tl = (-o.v + Math.sqrt(o.v * o.v + 5500 * -TOPY)) / 2750, w = Math.min(u, tl), e = u - tl, y = TOPY + o.v * w + 1375 * w * w - (e > 0 ? 16 * Math.sin(Math.PI * c01(e / 0.12)) : 0); return <path key={i} transform={`translate(${o.x + (o.s % 7 - 3) * 6 * w} ${y + (front ? 16 : -4) * c01(y / 40 + 1)}) rotate(${(o.s % 2 ? 1 : -1) * 420 * w})`} d={`M${-o.z},${o.z * 0.2} L${-o.z * 0.5},${-o.z * 0.75} L${o.z * 0.55},${-o.z * 0.65} L${o.z},${o.z * 0.1} L${o.z * 0.4},${o.z * 0.75} L${-o.z * 0.5},${o.z * 0.65} Z`} fill={["#6f5542", "#8a6b52", "#5d4838"][i % 3]} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />; });
  /** thin curtains of dust shaken out between the planks and over the bags */
  const veil = (b: number, x: number, w: number, i: number) => { const u = T - b; if (u < 0 || u > 1) return null; const y1 = Math.min(0, TOPY + 200 * u + 900 * u * u), y0 = Math.min(y1, TOPY + 900 * Math.max(0, u - 0.24) ** 2 * 1.4); return <path key={`${b}${i}`} d={`M${x - w * 0.4},${y0} L${x + w * 0.4},${y0} L${x + w},${y1} L${x - w},${y1} Z`} fill="#dcb893" opacity={0.5 * (1 - sm(u / 0.9))} filter="url(#dusoft)" />; };
  const by = 1 - sm((T - 0.3) / 0.12);
  const sweat = [0, 1].map((n) => { const u = (T * 0.7 + n * 0.5) % 1; return <path key={n} d={`M${-14 + n * 26},${-452 + u * 36} q4,6 0,9 q-4,-3 0,-9 Z`} fill="#cfe4f7" stroke={INK} strokeWidth={1.4} opacity={1 - u} />; });
  return (
    <g transform={`translate(${540 + sk[0]} ${960 + sk[1]}) scale(1.045) translate(-540 -960)`}>
      <DuDefs /><defs><linearGradient id="scsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0a09" stopOpacity={0} /><stop offset="1" stopColor="#0c0a09" stopOpacity={0.16} /></linearGradient></defs>
      {/* 1 sky, fire, smoke */}
      <L p={0.08}><rect x={-900} y={-2300} width={2000} height={3200} fill="url(#dusky)" /><ellipse cx={210} cy={-960} rx={820} ry={760} fill="url(#dusun)" opacity={0.8 + 0.2 * flare} />
        <g filter="url(#dusmoke)"><Plume x={-300} y={-860} h={900} w={120} drift={-300} seed={65} f={f} o={0.6} warm={0.5} /><Plume x={440} y={-860} h={900} w={130} drift={-380} seed={69} f={f} o={0.6} warm={0.9} /></g></L>
      {/* 2 far ridge, 3 field above the trench */}
      <L p={0.18}><g transform="translate(0 -128)"><g transform="translate(-160 0)"><path d={edge(33, -660, 12, 110)} fill="#4a505c" stroke={INK} strokeWidth={2.5} /></g>{[[-300, 110, -5], [-60, 130, 6], [160, 100, -4], [350, 120, 6]].map(([x, h, l], i) => <Tree key={i} x={x} y={-656} h={h} w={18} lean={l} seed={460 + i} c="#4a505c" line={2.5} />)}</g></L>
      <g transform="translate(0 180)"><Haze id="pch1" top={300} peak={800} o={0.5} /></g>
      <L p={0.6}><g transform="translate(0 -72)"><g transform="translate(-200 0)"><path d={edge(42, -590, 9, 80)} fill="#6a594c" stroke={INK} strokeWidth={3} /></g><Tree x={-250} y={-582} h={230} w={26} lean={-5} seed={470} c="#3a3634" lit="#ffc796" line={3} /><Boom x={-60} y={-560} u={T - BOOMS[0]} s={0.5} seed={7} id="pcb2" /></g></L>
      {/* 4 the wall: bags, planks, posts, ladder */}
      <L p={1}><g transform={`translate(0 ${DROP})`}>
        <SackWall rows={[[-820, 900], [-790, 880], [-830, 900]]} y={-450} seed={221} tone={LINE} hop={0.5 * hop} line={3} /><Planks x0={-820} x1={920} seed={14} />
        {[-520, -300, 196, 420, 640].map((x) => <Post key={x} x={x} />)}<Ladder x={-392} /><Ladder x={540} /><path d="M-820,-452 H920 V-424 H-820 Z" fill="#0c0a09" opacity={0.28} /></g>
        <rect x={-820} y={-230} width={1740} height={232} fill="url(#scsh)" />
        <ellipse cx={300} cy={-560} rx={560} ry={330} fill="url(#dusun)" opacity={0.1 + 0.36 * flare} style={{ mixBlendMode: "screen" }} />
        {!noGun && <g transform="translate(178 -98) rotate(-98) scale(0.95)"><Rifle11 /></g>}</L>
      {/* 5 floor */}
      <L p={1}><g transform="translate(-300 0)"><path d={edge(57, -14, 4, 80)} fill="url(#dumud)" {...ink(4)} /><path d={edge(57, -14, 4, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><path d={edge(57, -10, 4, 80)} fill="none" stroke="#ffd9ae" strokeWidth={3} opacity={0.5} /></g>
        {Array.from({ length: 14 }, (_, i) => { const x = -690 + i * 104, d = (i * 41) % 9 - 4; return <g key={i}><path d={`M${x + d},-5 L${x + 90 + d},-6 L${x + 82 + d},30 L${x - 10 + d},32 Z`} fill={["#8a6f54", "#7c634b", "#937759"][i % 3]} {...ink(3.2)} /><path d={`M${x + 8 + d},0 L${x + 82 + d},-1`} stroke="#e8b98e" strokeWidth={2.4} opacity={0.6} /></g>; })}
        <Crater x={-60} y={92} rx={190} ry={20} water={1} k={0.85} id="enc1" /><Crater x={450} y={104} rx={150} ry={17} water={1} k={0.8} id="enc2" />{[[-60, 78, 9], [20, 96, 12], [-140, 100, 8]].map(([x, y, s], i) => <Rock key={i} seed={480 + i} x={x} y={y} r={s} c="#5f4f41" />)}
        {BOOMS.flatMap((b) => [[-150, 40], [100, 30], [330, 60], [520, 40]].map(([x, w], i) => veil(b, x + 30 * b, w, i)))}{clods(false)}</L>
      {cast && <L p={1}>{cast}</L>}
      {men && !cast && <L p={1}>
        <g transform={`translate(${PX - c.hip[0]} ${BAG})`}><ellipse cx={0} cy={4} rx={92} ry={10} fill="#0b0908" opacity={0.55 * (1 - by)} /></g>
        <Shot a={[1000, -960]} b={[-300, -900]} u={T - 0.12} w={5} /><Shot a={[1000, -800]} b={[-300, -830]} u={T - 0.6} w={5} />
        <Lit id="pcC" s={cam.s}><g transform={`translate(${PX} ${BAG}) scale(-1 1)`}><ComRig rig={c} face={cf} blood={0} dirt={0.35} sway={-14 * Math.sin(T * 9) - 22 * by} />{T > 0.4 && (() => { const [ex, ey] = c.elbowF, [hx, hy] = c.handF, d = Math.hypot(hx - ex, hy - ey), g = sm((T - 0.4) / 0.08), X = hx + (hx - ex) / d * 25 * g, Y = hy + (hy - ey) / d * 25 * g; return <g strokeLinecap="round"><path d={`M${hx},${hy} L${X},${Y}`} stroke={INK} strokeWidth={15} /><path d={`M${hx},${hy} L${X},${Y}`} stroke="#eef0f1" strokeWidth={8.5} /></g>; })()}</g></Lit>
        <Puff x={PX - 46} y={BAG} u={T - 0.02} s={0.45} seed={93} c="#d3b08c" /><Puff x={PX + 34} y={BAG} u={T - 0.36} s={0.5} seed={94} c="#d3b08c" />
        {[[262, dL, 0, false], [752, dR, 2, true]].map(([x, d, l, flip]) => { const X = x as number, D = d as typeof dL; return <Lit key={X} id={`pc${l}`} s={cam.s}><g transform={`translate(${X} 0) scale(${flip ? -1 : 1} 1)`}><StickRig x={0} y={0} look={SOL13[l as number]} rig={D} hairD={HELMET} eye="open" brow={0.6} head={<g><path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" /><Mouth face="stern" /></g>} torso={<path d="M-22,-300 L24,-300 L24,-290 L-22,-290 Z" fill="#4e5344" stroke={INK} strokeWidth={2} />} /></g></Lit>; })}
        <Lit id="pcK" s={cam.s}><g transform="translate(78 0)"><StickRig x={0} y={0} look={KID13} rig={r} hairD={HELMET} eye={blink ? "shut" : FC.eye} brow={1.5}
          head={<g><path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" /><Mouth face="stern" /><Dirt o={0.9} />{sweat}</g>}
          torso={<path d="M-22,-300 L24,-300 L24,-290 L-22,-290 Z" fill="#4e5344" stroke={INK} strokeWidth={2} />} /></g></Lit>
      </L>}
      <L p={1}>{clods(true)}</L>
      {/* 6 near mud in shadow, 7 blurred foreground */}
      <g filter="url(#dufg)" opacity={view?.fg === -1 ? 0 : 1}><g transform={`translate(${view?.pl ? -(cam.cx - 330) * 1.6 : view ? 130 - (cam.cx - 100) * 3 : -(cam.cx - 372) * 1.6} ${view?.pl ? view.fg ?? 0 : view ? 60 : (cam.s - 1.16) * 260})`}>{[[330, 1850, 3.1, -5], [905, 1890, 3.3, 6]].map(([x, y, z, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${z}) translate(0 440)`}><path d="M-30,-420 L30,-420 L70,-360 L-70,-360 Z" fill="#0a0a0b" /><circle cx={0} cy={-440} r={44} fill="#0a0a0b" /><path d={HELMET} fill="#0c0d0d" /></g>)}</g></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const q = rng(1000 + i), x0 = q() * 1200, y0 = q() * 1500, v = 1.4 + q() * 2.4; return <circle key={i} cx={((x0 - f * v * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * v * 1.6) % 1500)} r={1.8 + q() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * q()} />; })}</g>
      <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#ffcf90" opacity={0.13 * flare} style={{ mixBlendMode: "screen" }} />
      <Vignette id="pcv" v={0.4} />
    </g>
  );
};
/** the cutaway: the same place where opening shot 4 left him */
export const PerchShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2, T = f / 30, u = T - CUT; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision">{u < 0 ? <PerchScene T={T} f={f} men={men} /> : <BearerScene T={3 + u} f={f + 60} men={men} view={{ s: 1.52 - 0.12 * sm((u - 0.2) / 0.62), cx: lerp(-196, 330, sm((u - 0.2) / 0.62)) + 14 * u }} />}</svg></AbsoluteFill>; };
