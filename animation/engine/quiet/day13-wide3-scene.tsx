// Day 13 remake, opening shot 1: the approved wide set (day13-wide2.tsx) with men who fight. Motion in day13-wide3.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink } from "./day01-sets";
import { Lit10 } from "./day10-keys";
import { Man2, WideField2 } from "./day13-wide2";
import { GROUND, Man as Runner } from "./day13-wide2-hits";
import { SOL13 } from "./day13-cast";
import { Burst, DuDefs, Man, Puff } from "./day13-duel-scene";
import { Fighter } from "./day13-duel";
import { Flash, Shot } from "./day13-cover-scene";
import { flash, muzzle } from "./day13-cover";
import { DIVE, diver, DIVER, FA, FC, FD, FE, HOLE, kneeler, LANE_E, SE, LEAD, runFire, SECOND, sink, SPLASH, WALK, XE } from "./day13-wide3";
type Pt = [number, number]; const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const Glow: React.FC<{ id: string; s: number; children: React.ReactNode }> = ({ id, s, children }) => <Lit10 id={id} dir={[0.8, -0.5]} rim="#ffc796" shade="#0d1320" u={1 / s} rimS={0.42} shadeO={0.6} bloom={0}><g filter="url(#w2dusk)">{children}</g></Lit10>;
const Ground: React.FC<{ x: number; y: number; lie: number; o?: number }> = ({ x, y, lie, o = 1 }) => <g opacity={o}><path d={`M${x - lerp(46, 200, lie)},${y - 4} L${x + lerp(60, 200, lie)},${y - 4} L${x + lerp(-90, 120, lie)},${y + lerp(215, 60, lie)} L${x + lerp(-330, -300, lie)},${y + lerp(215, 60, lie)} Z`} fill="url(#w2cast)" filter="url(#w2soft)" /><ellipse cx={x} cy={y + 8} rx={lerp(84, 200, lie)} ry={13} fill="#0b0908" opacity={0.6} /></g>;
const asF = (k: ReturnType<typeof runFire>): Fighter => ({ rig: k.rig, gun: { x: k.rifle.x, y: k.rifle.y, r: k.rifle.r }, reach: 0, free: false });
/** flash, tracer and smoke for one man's shots; pose at the moment of each shot */
const Fire: React.FC<{ ox: number; y: number; T: number; shots: number[]; at: (t: number) => Fighter; to: Pt }> = ({ ox, y, T, shots, at, to }) => <g>{shots.map((a) => { const m = muzzle(at(a)), A: Pt = [ox + m[0], y + m[1]]; return <g key={a}><Shot a={A} b={[A[0] + to[0], A[1] + to[1]]} u={T - a} w={9} /><Puff x={A[0]} y={A[1]} u={T - a - 0.03} s={1} c="#cdbfae" seed={30} /></g>; })}{flash(shots, T) > 0 && <g transform={`translate(${ox} ${y})`}><Flash p={{ x: 0, y: 0, s: 1 }} f={at(T)} k={flash(shots, T)} /></g>}</g>;
export const Cast3: React.FC<{ T: number; s: number }> = ({ T, s }) => {
  const R = (m: Runner, sh: number[]) => { const k = runFire(m, T, sh), at = (t: number) => asF(runFire(m, t, sh)); return <g key={m.id}><Man2 m={m} T={T} s={s} pose={k} fire={flash(sh, T)} />{T < m.hit!.at && <Fire ox={k.ox} y={GROUND + m.lane} T={T} shots={sh} at={at} to={m === SECOND ? [1500, -350] : [1500, -40]} />}</g>; };
  const E = kneeler(T), yE = GROUND + LANE_E, d = diver(T), yD = GROUND + lerp(DIVER.lane, HOLE.lane, sm((T - DIVE) / 0.3)) + sink(T) * 0.6, inHole = T > DIVE + 0.2, us = T - SPLASH, hx = d.ox + d.f.rig.hip[0], hy = GROUND + HOLE.lane, wx = 1110;
  return <g><DuDefs />
    {/* covering fire, on one knee, farthest from us */}
    <Ground x={XE} y={yE} lie={0.25} /><Glow id="w3e" s={s}><g transform={`translate(${XE} ${yE}) scale(${SE})`}><Man f={E} look={SOL13[1]} face={flash(FE, T) > 0 ? "fury" : T > 1.1 ? "fear" : "stern"} /></g></Glow><g transform={`translate(${XE} ${yE}) scale(${SE})`}><Fire ox={0} y={0} T={T} shots={FE} at={kneeler} to={[1500, -550]} /></g>
    {R(LEAD, FA)}{R(SECOND, FC)}
    {/* the gun's bullets walking along the mud */}
    {WALK.map(([a, x, l], i) => <g key={i}><Shot a={[x + 900, GROUND + l - 300]} b={[x, GROUND + l]} u={T - a + 0.045} w={8} /><Burst x={x} y={GROUND + l} u={T - a} r={60} c="#ffe2b0" seed={i + 3} bits="#6b5645" n={7} g={1500} dir={-0.5} /><Puff x={x} y={GROUND + l - 10} u={T - a} s={1.1} seed={i + 40} c="#a48a72" /></g>)}
    {/* the nearest man: runs, dives into the shell hole, fires from it */}
    {!inHole && <Ground x={hx} y={GROUND + DIVER.lane} lie={sm((T - DIVE) / 0.2)} o={1 - sm((T - DIVE - 0.05) / 0.15)} />}
    <defs><clipPath id="w3hole"><path d={`M-4000,-4000 H6000 V${hy + 6} H${HOLE.x + HOLE.rx * 1.02} Q${HOLE.x + HOLE.rx * 0.86},${hy + HOLE.ry * 0.86} ${HOLE.x + HOLE.rx * 0.2},${hy + HOLE.ry * 0.98} Q${HOLE.x - HOLE.rx * 0.7},${hy + HOLE.ry * 0.96} ${HOLE.x - HOLE.rx * 1.02},${hy + 6} H-4000 Z`} /></clipPath></defs>
    <g clipPath={inHole ? "url(#w3hole)" : undefined}><Glow id="w3d" s={s}><g transform={`translate(${d.ox} ${yD})`}><Man f={d.f} look={SOL13[DIVER.look]} face={T < 0.9 ? "charge" : T < 1.5 ? "fear" : flash(FD, T) > 0 ? "fury" : "stern"} /></g></Glow></g>
    <Fire ox={d.ox} y={yD} T={T} shots={FD} at={(t) => diver(t).f} to={[1300, -140]} />
    {/* splash */}
    {us >= 0 && us < 0.8 && <g>{Array.from({ length: 74 }, (_, i) => { const q = rng(1500 + i), late = 0.09 * q(), u = us - late; if (u < 0) return null; const sd = q() * 2 - 1, vx = sd * 330 + 60, vy = -(1 - 0.55 * Math.abs(sd)) * (420 + 620 * q()), x = wx + 60 + sd * 190 + vx * u, y = hy + 8 + vy * u + 1500 * u * u, z = 3 + 6.5 * q() * q(), v = Math.hypot(vx, vy + 3000 * u); return y < hy + 26 && <ellipse key={i} cx={x} cy={y} rx={z * 0.75} ry={z * (1 + v / 700)} transform={`rotate(${Math.atan2(-vx, vy + 3000 * u) * 57.3} ${x} ${y})`} fill={["#d8b8a0", "#8d97a8", "#5b4a3c"][i % 3]} {...ink(1.8)} />; })}
      {[0, 0.1].map((d, i) => us > d && <ellipse key={i} cx={wx + 70} cy={hy + 20} rx={90 + 420 * (us - d)} ry={12 + 46 * (us - d)} fill="none" stroke="#ffe2bf" strokeWidth={4} opacity={0.6 * (1 - c01((us - d) / 0.6))} clipPath="url(#w3hole)" />)}</g>}
  </g>;
};
export const Wide3Shot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2, T = f / 30; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><WideField2 t={T} f={f} men={men} cast={(s) => <Cast3 T={T} s={s} />} /></svg></AbsoluteFill>; };
