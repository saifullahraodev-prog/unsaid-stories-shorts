// Side by side: the approved walk and run on the OLD Stick vs the same on Rig 2. 3 s walk, then 3 s run (jog -> race pace).
// The camera follows the hip; the floor marks are fixed to the ground, so a sliding foot shows against them.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BOLD } from "./kit";
import { Look } from "./people";
import { Stick } from "./day01-cast";
import { runCycle, runStride } from "./day04-cast";
import { Rim, Shadow } from "./day07-light";
import { walkGait } from "./gait";
import { Gait, runRig, walkRig } from "./rig2-gait";
import { StickRig } from "./rig2-stick";

const HERO: Look = { skin: "#ffffff", hair: "#d4d8dc", style: "bald", top: "#ffffff", bottom: "#e4e7ea", shoe: "#c4c9ce" };
const PW = 960, PH = 1080, FLOOR = 850, S = 1.2, CX = 470;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const c = c01(v); return c * c * (3 - 2 * c); };
export const WALK_RATE = 0.95;                                      // cycles per second
/** run clock: cadence rises 1.25 -> 1.9 cycles/s over the first 1.8 s */
const RT = 1.8, runPhase = (s: number) => { const n = 60; let a = 0; for (let i = 0; i < n; i++) a += 1.25 + 0.65 * sm((s * (i + 0.5) / n) / RT); return a * s / n; };
const secOf = (() => { const tab = Array.from({ length: 401 }, (_, i) => runPhase(i / 100)); return (ph: number) => { if (ph <= 0) return 0; let i = 0; while (i < 399 && tab[i + 1] < ph) i++; return (i + (ph - tab[i]) / (tab[i + 1] - tab[i])) / 100; }; })();
const effortAt = (ph: number) => 0.4 + 0.6 * sm(secOf(ph) / RT);
const oldTravel = (ph: number) => { const n = 60; let a = 0; for (let i = 0; i < n; i++) a += runStride(effortAt(ph * (i + 0.5) / n)); return a * ph / n; };

const Panel: React.FC<{ id: string; label: string; sub: string; camX: number; fig: React.ReactNode; marks?: React.ReactNode; f: number }> = ({ id, label, sub, camX, fig, marks }) => {
  const GAP = 150, first = Math.floor((camX * S - CX) / GAP) * GAP;
  return (
    <svg x={0} y={0} width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`}>
      <defs>
        <radialGradient id={`w${id}`} cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#4a5057" /><stop offset="1" stopColor="#17191c" /></radialGradient>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a6067" /><stop offset="1" stopColor="#1b1d20" /></linearGradient>
        <radialGradient id={`p${id}`}><stop offset="0" stopColor="#e6eeff" stopOpacity={0.42} /><stop offset="1" stopColor="#e6eeff" stopOpacity={0} /></radialGradient>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe8ff" stopOpacity={0.13} /><stop offset="1" stopColor="#dfe8ff" stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={PW} height={FLOOR - 40} fill={`url(#w${id})`} /><rect y={FLOOR - 40} width={PW} height={PH - FLOOR + 40} fill={`url(#f${id})`} />
      <path d={`M370,0 L570,0 L910,${FLOOR + 40} L30,${FLOOR + 40} Z`} fill={`url(#c${id})`} /><ellipse cx={CX} cy={FLOOR + 8} rx={440} ry={62} fill={`url(#p${id})`} />
      {Array.from({ length: 9 }, (_, i) => { const x = first + i * GAP - camX * S + CX; return <line key={i} x1={x} y1={FLOOR + 5} x2={x - 26} y2={FLOOR + 46} stroke="#dfe5ea" strokeOpacity={0.4} strokeWidth={5} strokeLinecap="round" />; })}
      <Shadow rig="ring" id={`s${id}`} feet={[CX, FLOOR]}>{() => fig}</Shadow>
      <Rim rig="ring" id={`r${id}`} x={CX} strength={0.5} bloom={0.32}>{fig}</Rim>
      {marks}
      <text x={PW / 2} y={92} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={54} fill="#ffffff">{label}</text>
      <text x={PW / 2} y={140} textAnchor="middle" fontFamily={BOLD} fontWeight={700} fontSize={28} fill="#aab1b8">{sub}</text>
    </svg>
  );
};
export const Rig2Gait: React.FC<{ slow?: number; bones?: boolean; part?: number; from?: number }> = ({ slow = 1, bones = false, part = 3, from = 0 }) => {
  const n = useCurrentFrame() / 60 / slow, walking = n < part, sec = (walking ? n : n - part + (from ? from : 0));
  let g: Gait, old: React.ReactNode, ox: number;
  if (walking) {
    const t = sec * WALK_RATE + 0.05, w = walkGait(t);
    g = walkRig(t); ox = w.x;
    old = <Stick x={CX} y={FLOOR} s={S} look={HERO} legsCustom={w.legs} armF={w.armF} armB={w.armB} lean={w.lean} tilt={w.headTilt} footAngleF={w.footAngleF} footAngleB={w.footAngleB} />;
  } else {
    const t = runPhase(sec), r = runCycle(t, effortAt(t));
    g = runRig(t, effortAt); ox = oldTravel(t);
    old = <Stick x={CX} y={FLOOR} s={S} look={HERO} footRoll legsCustom={r.legs} armF={r.armF} armB={r.armB} lean={r.lean} />;
  }
  const t = walking ? sec * WALK_RATE + 0.05 : runPhase(sec), r = g.rig, gx = CX - g.x * S;
  const marks = bones ? <g transform={`translate(${gx} ${FLOOR}) scale(${S})`}>
    {[[r.hip, r.kneeF, r.footF], [r.hip, r.kneeB, r.footB], [r.shoulder, r.elbowF, r.handF], [r.shoulder, r.elbowB, r.handB], [r.hip, r.spine(43).p, r.spine(86).p, r.spine(120).p, r.shoulder]].map((l, i) => <polyline key={i} points={l.map((p) => p.join(",")).join(" ")} fill="none" stroke={i === 4 ? "#ff8a3c" : "#2f8cff"} strokeWidth={3.5} strokeLinecap="round" />)}
    {g.contacts.filter((c) => t >= c.t0 && t <= c.t1).map((c, i) => <circle key={i} cx={c.at[0]} cy={0} r={17} fill="none" stroke="#35d07f" strokeWidth={5} />)}
  </g> : null;
  const what = walking ? "WALK" : "RUN";
  return (
    <AbsoluteFill style={{ background: "#0e0f12" }}><svg viewBox="0 0 1920 1080" width="100%" height="100%" shapeRendering="geometricPrecision">
      <Panel id="o" f={n} label="OLD" sub={what} camX={ox} fig={old} />
      <g transform="translate(960 0)"><Panel id="n" f={n} label="NEW" sub={bones ? `${what}   (green ring = planted)` : what} camX={g.x} fig={<StickRig x={gx} y={FLOOR} s={S} look={HERO} rig={r} />} marks={marks} /></g>
      <rect x={957} width={6} height={1080} fill="#0e0f12" />
    </svg></AbsoluteFill>
  );
};
