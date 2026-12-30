// Side-by-side test: OLD Stick (Day 7's approved fall + get-up poses, joint positions blended in straight lines) vs
// Rig 2 (joint angles, fixed bones, planted hands/feet, two-part spine). Same art, light, fist, hit time and length.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BOLD } from "./kit";
import { Look, tone } from "./people";
import { Stick } from "./day01-cast";
import { legKnee, makeFall } from "./day07-knock";
import { Rim, Shadow } from "./day07-light";
import { headPt, Pt, solve, Solved } from "./rig2";
import { StickRig } from "./rig2-stick";
import { face, HIT, storyT, T_BACK, T_HIT } from "./rig2-hit";

const HERO: Look = { skin: "#ffffff", hair: "#d4d8dc", style: "bald", top: "#ffffff", bottom: "#e4e7ea", shoe: "#c4c9ce" };
const INKC = "#121416";
const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const c = c01(v); return c * c * (3 - 2 * c); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpP = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
type Two = [Pt, Pt];
const lerpA = (a: Two, b: Two, k: number): Two => [lerpP(a[0], b[0], k), lerpP(a[1], b[1], k)];

/* ---------- OLD: the poses and blend() of day07-comeback.tsx, squeezed into the same 3 seconds ---------- */
type BP = Parameters<typeof makeFall>[0];
const HIP: Pt = [0, -214];
const kneeUp = (a: Pt, c: Pt): Pt => { const j = legKnee(a, c), dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1, k = ((j[0] - a[0]) * dx + (j[1] - a[1]) * dy) / L, m: Pt = [a[0] + dx / L * k, a[1] + dy / L * k], o: Pt = [2 * m[0] - j[0], 2 * m[1] - j[1]]; return j[1] < o[1] ? j : o; };
const STAND: BP = { legs: { B: [[-12, -108], [-20, 0]], F: [[10, -108], [16, 0]], off: 0 }, armB: [[-6, -290], [-4, -212]], armF: [[6, -290], [8, -212]], lean: 0, tilt: 0, footAngleF: 0, footAngleB: 0, dx: 0, hot: null, stun: 0 };
const SIT: BP = { legs: { F: [kneeUp(HIP, [150, -196]), [150, -196]], B: [kneeUp(HIP, [178, -196]), [178, -196]], off: 196 }, armF: [[40, -300], [92, -272]], armB: [[-44, -296], [-88, -214]], lean: -12, tilt: 20, footAngleF: -66, footAngleB: -72, dx: -82, hot: null, stun: 0 };
const KNEE: BP = { legs: { F: [legKnee(HIP, [76, -120]), [76, -120]], B: [[-32, -128], [-142, -124]], off: 120 }, armF: [[44, -300], [84, -236]], armB: [[-10, -292], [-4, -214]], lean: 20, tilt: 18, footAngleF: 0, footAngleB: -62, dx: -34, hot: null, stun: 0 };
const blend = (a: BP, b: BP, k: number): BP => ({ ...a, legs: { F: lerpA(a.legs.F, b.legs.F, k), B: lerpA(a.legs.B, b.legs.B, k), off: lerp(a.legs.off, b.legs.off, k) }, armF: lerpA(a.armF, b.armF, k), armB: lerpA(a.armB, b.armB, k),
  lean: lerp(a.lean, b.lean, k), tilt: lerp(a.tilt, b.tilt, k), footAngleF: lerp(a.footAngleF, b.footAngleF, k), footAngleB: lerp(a.footAngleB, b.footAngleB, k), dx: lerp(a.dx, b.dx, k) });
const oldFall = makeFall(STAND);
export const oldAt = (t: number): BP => t < T_HIT ? STAND : t < 1.4 ? oldFall(t - T_HIT) : t < 1.75 ? blend(oldFall(1.4 - T_HIT), SIT, sm((t - 1.4) / 0.35)) : t < 2.15 ? blend(SIT, KNEE, sm((t - 1.75) / 0.4)) : blend(KNEE, { ...STAND, dx: -34 }, sm((t - 2.15) / 0.5));

/* ---------- the panel both versions share ---------- */
const PW = 960, PH = 1080, FLOOR = 850, S = 1.12, X0 = 590;
/** the grey fist that hits him: in from the right edge, through the contact point, out again */
const Fist: React.FC<{ t: number; hit: Pt }> = ({ t, hit }) => {
  const k = t < T_HIT ? Math.pow(c01((t - 0.3) / (T_HIT - 0.3)), 1.6) : 1 - sm((t - T_HIT - 0.05) / 0.22);
  if (t < 0.3 || k <= 0) return null;
  const push = 34 * sm((t - T_HIT) / 0.05), h: Pt = [lerp(560, hit[0] + 16, k) - push, lerp(hit[1] + 26, hit[1], k)], e: Pt = [h[0] + 88, h[1] + 14], sh: Pt = [h[0] + 260, h[1] + 34];
  const pl = [sh, e, h].map((p) => p.join(",")).join(" ");
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points={pl} stroke={INKC} strokeWidth={22.4} /><polyline points={pl} stroke="#5c6268" strokeWidth={16} /><circle cx={h[0]} cy={h[1]} r={15} fill="#a9aeb3" stroke={INKC} strokeWidth={3.4} /></g>;
};
const Panel: React.FC<{ id: string; t: number; label: string; sub: string; fig: React.ReactNode; hipX: number; hit: Pt; marks?: React.ReactNode }> = ({ id, t, label, sub, fig, hipX, hit, marks }) => {
  const v = t - T_BACK, vh = t - T_HIT, shake = (v > 0 ? 7 * Math.exp(-v * 14) * Math.sin(v * 80) : 0) + (vh > 0 ? 5 * Math.exp(-vh * 18) * Math.sin(vh * 110) : 0), fx = X0 + hipX * S;
  return (
    <svg x={0} y={0} width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`}>
      <defs>
        <radialGradient id={`w${id}`} cx="0.52" cy="0.42" r="0.75"><stop offset="0" stopColor="#4a5057" /><stop offset="1" stopColor="#17191c" /></radialGradient>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a6067" /><stop offset="1" stopColor="#1b1d20" /></linearGradient>
        <radialGradient id={`p${id}`}><stop offset="0" stopColor="#e6eeff" stopOpacity={0.42} /><stop offset="1" stopColor="#e6eeff" stopOpacity={0} /></radialGradient>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe8ff" stopOpacity={0.13} /><stop offset="1" stopColor="#dfe8ff" stopOpacity={0} /></linearGradient>
      </defs>
      <g transform={`translate(${shake} ${shake * 0.6})`}>
        <rect x={-20} y={-20} width={PW + 40} height={FLOOR - 10} fill={`url(#w${id})`} />
        <rect x={-20} y={FLOOR - 40} width={PW + 40} height={PH - FLOOR + 80} fill={`url(#f${id})`} />
        <path d={`M400,-20 L600,-20 L940,${FLOOR + 40} L60,${FLOOR + 40} Z`} fill={`url(#c${id})`} />
        <ellipse cx={500} cy={FLOOR + 8} rx={440} ry={62} fill={`url(#p${id})`} />
        <Shadow rig="ring" id={`s${id}`} feet={[fx, FLOOR]}>{() => fig}</Shadow>
        <Rim rig="ring" id={`r${id}`} x={fx} strength={0.5} bloom={0.32}>{fig}</Rim>
        <g transform={`translate(${X0} ${FLOOR}) scale(${S})`}>
          <Fist t={t} hit={hit} />
          {vh >= 0 && vh < 0.09 && <g stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={1 - vh / 0.1}>{[-70, -35, 0, 35, 70].map((a) => { const r = a * Math.PI / 180, R0 = 26 + 260 * vh, R1 = R0 + 30; return <line key={a} x1={hit[0] + 10 + Math.sin(r) * R0} y1={hit[1] - 30 - Math.cos(r) * R0} x2={hit[0] + 10 + Math.sin(r) * R1} y2={hit[1] - 30 - Math.cos(r) * R1} />; })}</g>}
          {marks}
        </g>
      </g>
      <text x={PW / 2} y={92} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={54} fill="#ffffff">{label}</text>
      <text x={PW / 2} y={140} textAnchor="middle" fontFamily={BOLD} fontWeight={700} fontSize={28} fill="#aab1b8">{sub}</text>
    </svg>
  );
};

/** slow = 1 for the real test; > 1 plays the same story slower for checking. bones = draw the skeleton and the pinned points on the new one. */
export const Rig2SideBySide: React.FC<{ slow?: number; bones?: boolean }> = ({ slow = 1, bones = false }) => {
  const t = storyT(useCurrentFrame() / 60 / slow), o = oldAt(t), r: Solved = solve(HIT, t), fc = face(t);
  const eye = { eye: fc.eye, brow: fc.brow };
  const hitNew = headPt(solve(HIT, T_HIT), [50, -432]);
  const old = <Stick x={X0 + o.dx * S} y={FLOOR} s={S} look={HERO} legsCustom={o.legs} armF={o.armF} armB={o.armB} lean={o.lean} tilt={o.tilt} footAngleF={o.footAngleF} footAngleB={o.footAngleB} {...eye} />;
  const live = HIT.contacts.filter((c) => t >= c.t0 && t <= c.t1);
  const marks = bones ? <g>
    {[[r.hip, r.kneeF, r.footF], [r.hip, r.kneeB, r.footB], [r.shoulder, r.elbowF, r.handF], [r.shoulder, r.elbowB, r.handB], [r.hip, r.spine(43).p, r.spine(86).p, r.spine(120).p, r.shoulder]].map((l, i) => <g key={i}><polyline points={l.map((p) => p.join(",")).join(" ")} fill="none" stroke={i === 4 ? "#ff8a3c" : "#2f8cff"} strokeWidth={3.5} />{(i === 4 ? [l[0], l[2], l[4]] : l).map((p, j) => <circle key={j} cx={p[0]} cy={p[1]} r={5} fill={i === 4 ? "#ff8a3c" : "#2f8cff"} />)}</g>)}
    {live.map((c, i) => <circle key={i} cx={c.at[0]} cy={c.at[1]} r={17} fill="none" stroke="#35d07f" strokeWidth={5} />)}
  </g> : null;
  return (
    <AbsoluteFill style={{ background: "#0e0f12" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%" shapeRendering="geometricPrecision">
        <Panel id="o" t={t} label="OLD" sub="joint positions, slid between poses" fig={old} hipX={o.dx} hit={[50, -432]} />
        <g transform="translate(960 0)"><Panel id="n" t={t} label="NEW" sub={bones ? "green ring = planted   orange = two-part spine" : "joint angles, fixed bones, planted contacts"} fig={<StickRig x={X0} y={FLOOR} s={S} look={HERO} rig={r} {...eye} />} hipX={r.hip[0]} hit={hitNew} marks={marks} /></g>
        <rect x={957} width={6} height={1080} fill="#0e0f12" />
      </svg>
    </AbsoluteFill>
  );
};
/** Same-look check: both figures in the identical standing pose. */
export const Rig2Look: React.FC = () => {
  const r = solve({ keys: [{ t: 0, x: 0, y: -214, shF: 3, shB: -4.4, elB: 5.9 }], contacts: [{ limb: "footF", t0: 0, t1: 1, at: [16, 0] }, { limb: "footB", t0: 0, t1: 1, at: [-20, 0] }] }, 0.5);
  return <AbsoluteFill style={{ background: "#3a3f45" }}><svg viewBox="0 0 1200 1080" width="100%" height="100%">
    <Stick x={330} y={1000} s={1.9} look={HERO} /><StickRig x={870} y={1000} s={1.9} look={HERO} rig={r} />
  </svg></AbsoluteFill>;
};
