// Day 14 ("ADVANCE", sword era) motion. f = frame in 30 fps units, t = seconds.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { W, H, rng, BOLD } from "./kit";
import { SideCam } from "./day10-sets";
import { Lit10 } from "./day10-keys";
import { runCycle, runStride } from "./day04-cast";
import { Rain13, FIRE13 } from "./day13-sets";
import { Flag13, SPEAK_F, FLAG_F, FLAG_B, type Face13 } from "./day13-cast";
import { vox, SP13_AT } from "./day13-motion";
import { CROUCH } from "./day11-cast";
import { Horse14, Commander14, Knight14, Black14, Spear14, Sword14, Shield14, SPEAR_F, SPEAR_B, RIDE14, REINS_B, SWORD_UP, SWORD_POINT, GUARD_F, SHIELD_B, SEAT14 } from "./day14-cast";
import { SetWorld14, Light14, ground14, Fireball14, FireHit14, Volley14, STAKES_X, SetGateFront14, SetKeepFront14, GF_GROUND, GF_TOP, GF_GX, GF_LADDERS, KF_GROUND, KF_DOOR, kfStair, KEEP_TOP, TOP_X14 } from "./day14-sets";
import { KNEEL, PUSHUP_F } from "./day14-cast";

type P = [number, number]; type Arm = [P, P]; type Legs = { F: [P, P]; B: [P, P]; off: number }; type Cam = { s: number; cx: number; cy: number };
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lp = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const la = (a: Arm, b: Arm, k: number): Arm => [lp(a[0], b[0], k), lp(a[1], b[1], k)];
const ll = (a: Legs, b: Legs, k: number): Legs => ({ F: [lp(a.F[0], b.F[0], k), lp(a.F[1], b.F[1], k)], B: [lp(a.B[0], b.B[0], k), lp(a.B[1], b.B[1], k)], off: lerp(a.off, b.off, k) });
const shake = (t: number, at: number, a: number, d = 0.3): P => { const k = t >= at ? Math.max(0, 1 - (t - at) / d) : 0; return [a * k * Math.sin(t * 93), a * k * Math.cos(t * 71)]; };
const bump = (t: number, a: number, b: number) => { const u = seg(t, a, b); return Math.sin(Math.PI * u) ** 0.8; };
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision">{children}</svg></AbsoluteFill>;
const LitC: React.FC<{ id: string; s: number; children: React.ReactNode }> = ({ id, s, children }) => <Lit10 id={id} dir={[1, -0.5]} rim={FIRE13} shade="#1d2738" u={1 / s} rimS={0.5} shadeO={0.36} bloom={0.14}>{children}</Lit10>;
const Contact: React.FC<{ x: number; y: number; w?: number; o?: number }> = ({ x, y, w = 70, o = 0.5 }) => <ellipse cx={x} cy={y + 6} rx={w} ry={w * 0.16} fill="#050407" opacity={o} />;
const STAND: Legs = { F: [[16, -106], [22, 4]], B: [[-10, -106], [-20, 4]], off: 0 };
const FLAIL: Legs = { F: [[70, -120], [110, -20]], B: [[20, -110], [-30, -10]], off: 0 };
/** one gallop stride covers this much ground (no foot slide): 2R / stance = 236 / 0.38 */
const HSTRIDE = 789;
const cl = (a: Cam, b: Cam, k: number): Cam => ({ s: lerp(a.s, b.s, k), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) });

/* ---------- horse lab: stand -> rear "ADVANCE!" -> gallop -> fireball -> thrown off, the horse bolts ---------- */
export const HL_X0 = 250, HL_REAR = [0.9, 2.3] as const, HL_GO = 2.2, HL_HIT = 4.2;
const horseX = (t: number) => { const u = Math.max(0, t - HL_GO); return u < 1.2 ? HL_X0 + 542 * u * u : HL_X0 + 780 + 1300 * (u - 1.2); };
export const HorseLab14: React.FC = () => {
  const fr = useCurrentFrame(), T = fr / 60;
  // hit-stop: freeze 0.14 s on the impact
  const FZ = 0.14, t = T < HL_HIT ? T : T < HL_HIT + FZ ? HL_HIT : T - FZ, f = 30 + t * 30;
  const hit = t >= HL_HIT, u = t - HL_HIT;
  // the horse: rear, gallop; on the hit it shies up hard, then bolts off right without him
  // on the hit: the blast jolts the horse up, knocks it down (pushed away from the fire, legs folding, coat scorched),
  // it thrashes, gets its front legs under it, heaves up, turns away from the fire and bolts back left past him, stumbling once
  const hxRun = horseX(Math.min(t, HL_HIT)), TURN = [2.0, 2.15] as const, w = u - TURN[1];
  const dist = !hit || w < 0 ? 0 : w < 0.35 ? 1500 * w * w / 0.7 : 1500 * (0.175 + (w - 0.35));
  const hx = hit ? hxRun - 50 * sm(c01(u / 0.5)) - dist : hxRun, hy = ground14(hx);
  const g = hit ? c01(1 - u / 0.12) + sm(c01((u - 2.1) / 0.25)) : sm(seg(t, HL_GO, HL_GO + 0.5));
  const rear = hit ? 0.6 * bump(u, 0, 0.35) : bump(t, HL_REAR[0], HL_REAR[1]);
  const downF = hit ? sm(c01((u - 0.18) / 0.32)) * (1 - sm(c01((u - 1.45) / 0.3))) + 0.35 * bump(u, 2.55, 2.85) : 0;
  const downH = hit ? sm(c01((u - 0.24) / 0.34)) * (1 - sm(c01((u - 1.75) / 0.3))) : 0;
  const struggle = hit ? c01((u - 0.5) / 0.2) * (1 - c01((u - 1.4) / 0.3)) : 0, scorch = hit ? sm(c01(u / 0.3)) : 0;
  const turnK = hit ? sm(seg(u, TURN[0], TURN[1])) : 0, sx = Math.cos(Math.PI * turnK);
  const p = hit && u > TURN[0] ? (hxRun - hx) / HSTRIDE + 0.3 : hx / HSTRIDE;
  const neck = hit ? 16 * bump(u, 0, 0.5) - 10 * c01((u - 0.5) / 0.3) * (1 - c01((u - 1.4) / 0.3)) : 4 * Math.sin(t * 2.2) * (1 - g);
  // the rider on the horse until the hit; then thrown back + up, a backwards tumble, slams down and slides
  const swordArm: Arm = t < 1.0 ? la(REINS_B, SWORD_UP, sm(seg(t, 0.4, 0.9))) : t < HL_GO + 0.6 ? SWORD_UP : la(SWORD_UP, SWORD_POINT, sm(seg(t, HL_GO + 0.6, HL_GO + 1.0)));
  const face = hit ? "pain" : t > 0.8 ? "shout" : "stern";
  // world seat position at the hit (approx: horse bobs + seat) for the throw origin
  const seat0: P = [hxRun + SEAT14[0], ground14(hxRun) + SEAT14[1] - 214];
  const FLY = 0.62, fk = c01(u / FLY), land = u > FLY, after = Math.max(0, u - FLY);
  const hipX = !hit ? 0 : land ? seat0[0] - 660 - 90 * sm(c01(after / 0.5)) : seat0[0] - 660 * fk;
  const gy = ground14(seat0[0] - 700);
  const hipY = !hit ? 0 : land ? gy - 46 - 16 * Math.abs(Math.sin(after * 14)) * Math.max(0, 1 - after / 0.3) : lerp(seat0[1], gy - 46, fk) - 360 * Math.sin(Math.PI * fk);
  const rot = !hit ? 0 : land ? -90 + 8 * Math.sin(after * 15) * Math.max(0, 1 - after / 0.4) : -200 * fk + 110 * sm(c01((fk - 0.55) / 0.45));
  const flop = sm(c01(after / 0.2));
  const legs: Legs = !hit ? (RIDE14 as Legs) : land ? ll(FLAIL, { F: [[22, -108], [30, 4]], B: [[-2, -106], [8, 4]], off: 0 }, flop) : ll(RIDE14 as Legs, FLAIL, sm(fk * 3));
  const armsF: Arm = land ? la([[60, -420], [110, -470]], [[-36, -400], [-50, -470]], flop) : [[60, -420], [110, -470]];
  const armsB: Arm = land ? la([[30, -420], [-30, -480]], [[-30, -404], [-26, -480]], flop) : [[30, -420], [-30, -480]];
  // the sword spins away
  const sw = hit ? (() => { const k = c01(u / 0.9), sx = lerp(seat0[0] + 80, seat0[0] - 260, k), sy = lerp(seat0[1] - 300, gy - 4, k) - 420 * Math.sin(Math.PI * k); return { sx, sy, r: -810 * k }; })() : null;
  // the fireball: in from the upper right, lands just ahead of the horse
  const IMP: P = [hxRun + 380, ground14(hxRun + 380)], FB0: P = [IMP[0] + 1900, IMP[1] - 2100], fbk = seg(t, HL_HIT - 0.85, HL_HIT);
  const fb: P = [lerp(FB0[0], IMP[0], fbk), lerp(FB0[1], IMP[1], fbk ** 1.2)];
  // the line following: three knights run in behind from the left, flinch on the blast
  const knights = [0, 1, 2].map((i) => { const st = HL_GO + 0.3 + i * 0.18, run = Math.max(0, Math.min(t, HL_HIT + 0.2) - st), x = -260 - i * 260 + 560 * run, rc = runCycle(run * 560 / runStride(0.85), 0.85), stop = sm(c01((t - HL_HIT) / 0.4));
    return { x, rc, stop, i }; });
  // camera: framed on the rear, then tracks the gallop; on the hit a punch-in + shake, then settles on him in the mud
  const camRun: Cam = { s: 0.5, cx: Math.max(HL_X0 + 120, Math.min(hxRun + 160, horseX(HL_HIT) + 40)), cy: ground14(hxRun) - 290 / 0.5 - 40 };
  const camEnd: Cam = { s: 0.6, cx: seat0[0] - 480, cy: gy - 290 / 0.62 + 40 };
  const ck = hit ? sm(c01(u / 1.1)) : 0, punch = hit ? 0.1 * Math.max(0, 1 - u / 0.35) : 0;
  const cam: Cam = { s: lerp(camRun.s, camEnd.s, ck) * (1 + punch), cx: lerp(camRun.cx, camEnd.cx, ck), cy: lerp(camRun.cy, camEnd.cy, ck) };
  const sk = shake(T, HL_HIT, 34, 0.7), flash = T >= HL_HIT ? Math.max(0, 1 - (T - HL_HIT) / 0.22) : 0;
  const rider = <Commander14 x={0} y={0} face={face} legsCustom={RIDE14} lean={t < HL_GO ? 6 + 8 * rear : 14} armF={swordArm} armB={REINS_B} holdF={<Sword14 x={swordArm[1][0]} y={swordArm[1][1]} r={t < HL_GO + 0.6 ? 14 : lerp(14, 70, sm(seg(t, HL_GO + 0.6, HL_GO + 1)))} />} wind={0.2 + 0.6 * g} t={t} />;
  return (
    <Svg><g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="hl" />
        {knights.map(({ x, rc, stop, i }) => x > -900 && <g key={i}><Contact x={x} y={ground14(x)} /><LitC id={`hk${i}`} s={cam.s}><Knight14 x={x} y={ground14(x)} v={i} face={stop > 0.3 ? "fear" : "charge"} lean={lerp(rc.lean, -8, stop)} legsCustom={ll(rc.legs as Legs, STAND, stop) as never} footRoll
          armF={GUARD_F} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />} holdF={<Sword14 x={GUARD_F[1][0]} y={GUARD_F[1][1]} r={40} />} /></LitC></g>)}
        <g transform={`translate(${hx} 0) scale(${Math.abs(sx) < 0.08 ? 0.08 : Math.abs(sx)} 1) translate(${-hx} 0)`}><LitC id="hlh" s={cam.s}><Horse14 x={hx} y={hy} armor flip={sx < 0} p={p} g={c01(g)} rear={rear} neck={neck} t={t * 1.6} downF={downF} downH={downH} struggle={struggle} scorch={scorch} id="hlx" eye={hit || rear > 0.2 ? "wide" : "open"} rider={hit ? undefined : rider} /></LitC></g>
        {hit && scorch > 0 && [0, 1, 2, 3, 4].map((k) => { const q = ((t * 0.9 + k / 5) % 1), bx = hx + (sx < 0 ? -1 : 1) * (60 - k * 50) - q * 60, by = hy - 420 + 205 * (downF + downH) / 2 - q * 380; return <circle key={`sm${k}`} cx={bx} cy={by} r={30 + q * 70} fill="#3a3632" opacity={0.45 * (1 - q) * Math.min(1, 3 - u * 0.4)} />; })}
        {hit && <g>
          <Contact x={hipX - 80} y={gy} w={lerp(60, 220, land ? 1 : 0.3)} o={land ? 0.5 : 0.2} />
          {sw && <g transform={`translate(${sw.sx} ${sw.sy}) rotate(${sw.r})`}><Sword14 x={0} y={0} r={0} /></g>}
          <g transform={`rotate(${rot} ${hipX} ${hipY})`}><LitC id="hlc" s={cam.s}><Commander14 x={hipX} y={hipY + 214} face="pain" blood={land ? 1 : 0.5} dirt={land ? 0.8 : 0} legsCustom={legs as never} armF={armsF} armB={armsB} wind={0.3} t={t} /></LitC></g>
          {land && after < 0.6 && [0, 1, 2, 3, 4, 5].map((k) => { const a = after, px = hipX - 120 + k * 40 + (k - 2.5) * 260 * a, py = gy - 10 - (300 + k * 40) * a + 1400 * a * a; return py < gy + 10 ? <circle key={k} cx={px} cy={py} r={10 - k} fill="#3a332b" stroke="#121416" strokeWidth={2} /> : null; })}
        </g>}
        {fbk > 0 && !hit && <Fireball14 x={fb[0]} y={fb[1]} f={f} dir={Math.atan2(FB0[1] - IMP[1], FB0[0] - IMP[0]) * 180 / Math.PI} s={1.15} />}
        {hit && <FireHit14 x={IMP[0]} y={IMP[1]} k={u / 1.8} s={1.25} id="hlb" />}
      </SideCam>
      <Light14 f={f} rain={1} />
      <Rain13 f={f} o={0.55} />
      {flash > 0 && <rect width={W} height={H} fill="#fff3d8" opacity={flash * 0.9} />}
    </g></Svg>
  );
};

/* ---------- gallop check: 8 phases of one stride, side by side ---------- */
export const GallopStrip14: React.FC<{ g?: number }> = () => (
  <AbsoluteFill style={{ background: "#2a2e36" }}><svg viewBox="0 0 4000 700" width="100%" height="100%">
    <path d="M0,600 L4000,600" stroke="#555" strokeWidth={4} />
    {Array.from({ length: 8 }).map((_, i) => <g key={i}><Horse14 x={260 + i * 490} y={600} s={0.62} p={i / 8} g={1} t={i * 0.1} /><text x={260 + i * 490} y={680} fill="#ddd" fontSize={40} textAnchor="middle">{(i / 8).toFixed(3)}</text></g>)}
  </svg></AbsoluteFill>
);
/** fall check: down poses + scorch */
export const FallStrip14: React.FC = () => (
  <AbsoluteFill style={{ background: "#2a2e36" }}><svg viewBox="0 0 4000 700" width="100%" height="100%">
    <path d="M0,600 L4000,600" stroke="#555" strokeWidth={4} />
    {[[0, 0, 0], [0.5, 0.5, 0], [1, 1, 0.3], [1, 1, 1], [0, 1, 0.5], [0, 0.5, 0], [0, 0, 0]].map(([dF, dH, st], i) => <g key={i}><Horse14 x={300 + i * 560} y={600} s={0.62} armor downF={dF} downH={dH} struggle={st} t={i * 0.3} scorch={i ? 1 : 0} id={`fs${i}`} tack /></g>)}
  </svg></AbsoluteFill>
);

/* ================= shot 1: the hook (4 bars = 7.5 s, one beat per bar, hard cuts: we're LOSING) =================
   1 wide field: our knights charge, an arrow storm falls from the walls, two go down, one runs on under his shield
   2 the stake line: a catapult fireball lands among our men, one is thrown, the others crouch behind shields
   3 close: the squire scrambling back from the line in the mud, arrows thudding in around him
   4 slow motion: the banner-bearer takes an arrow, our red banner tips and falls into the mud                     */
export const BAR = 1.875;
const ink2 = { stroke: "#121416", strokeWidth: 2 };
/** an arrow stuck in something: tip at (0,0), shaft back along angle a (deg) */
const Stuck: React.FC<{ x: number; y: number; a: number; s?: number; l?: number }> = ({ x, y, a, s = 1, l = 150 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><path d={`M0,0 L${-l},0`} stroke="#121416" strokeWidth={7} strokeLinecap="round" /><path d={`M0,0 L${-l},0`} stroke="#7a6248" strokeWidth={3.5} /><path d={`M${-l},0 l-18,-11 l12,11 l-12,11 Z`} fill="#d8d2c4" {...ink2} /></g>
);
const crumple = (T: number, at: number, dir: 1 | -1, slow = 1) => {
  const u = (T - at) / slow, k1 = sm(c01(u / 0.1)), k2 = sm(c01((u - 0.08) / 0.3)), k3 = c01((u - 0.32) / 0.42);
  const bounce = k3 >= 1 ? 3 * Math.max(0, 1 - (u - 0.74) / 0.25) * Math.sin((u - 0.74) * 30) : 0;
  const BUCKLE: Legs = { F: [[72, -150], [12, -106]], B: [[58, -146], [-14, -108]], off: 106 };
  return { on: T >= at, k3, lean: 24 * k1 * (1 - k2) * -dir + 16 * k2 * -dir, legs: ll(STAND, BUCKLE, k2), rot: dir * (84 * k3 ** 1.5 + bounce),
    arms: [[[34, -360], [lerp(40, 70, k1), lerp(-300, -450, k1)]], [[-20, -360], [lerp(-20, -60, k1), lerp(-300, -440, k1)]]] as [Arm, Arm] };
};
/** a knight running right; hit by an arrow at hitAt: he crumples backwards, the sword drops */
const KnightDown: React.FC<{ id: string; x0: number; v: number; T: number; hitAt?: number; look: number; s: number; shieldUp?: boolean }> = ({ id, x0, v, T, hitAt, look, s, shieldUp }) => {
  const runT = hitAt === undefined ? T : Math.min(T, hitAt), x = x0 + v * runT, y = ground14(x), rc = runCycle(Math.max(0, x - x0) / runStride(0.85), 0.85);
  const c = hitAt === undefined ? null : crumple(T, hitAt, -1);
  const UP_F: Arm = [[40, -380], [60, -430]], UP_B: Arm = [[30, -400], [56, -470]];
  if (!c || !c.on) return <g><Contact x={x} y={y} /><LitC id={id} s={s}><Knight14 x={x} y={y} v={look} face={shieldUp ? "fear" : "charge"} lean={rc.lean} legsCustom={rc.legs as never} footRoll
    armF={shieldUp ? UP_F : GUARD_F} armB={shieldUp ? UP_B : SHIELD_B} holdM={shieldUp ? undefined : <Shield14 x={34} y={-272} s={0.92} />} holdB={shieldUp ? <g transform="translate(70 -470) rotate(-70)"><Shield14 x={0} y={0} s={0.92} /></g> : undefined}
    holdF={<Sword14 x={(shieldUp ? UP_F : GUARD_F)[1][0]} y={(shieldUp ? UP_F : GUARD_F)[1][1]} r={40} />} /></LitC></g>;
  return (
    <g>
      <Contact x={x - 200 * c.k3} y={y} w={lerp(70, 170, c.k3)} />
      <g transform={`translate(${x + 130 * c.k3} ${y - 4}) rotate(${70 + 20 * c.k3})`}><Sword14 x={0} y={0} r={0} /></g>
      <g transform={`rotate(${c.rot} ${x - 40} ${y})`}><LitC id={id} s={s}><Knight14 x={x} y={y} v={look} face="pain" blood={1} lean={c.lean} legsCustom={c.legs as never} armF={c.arms[0]} armB={c.arms[1]} holdM={<Shield14 x={34} y={-272} s={0.92} />} /></LitC>
        <Stuck x={x + 10} y={y - 330 + c.legs.off} a={-150} s={0.8} /></g>
    </g>
  );
};

/* ---------- beat 1: the wide field, the arrow storm ---------- */
const H1: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const cam: Cam = cl({ s: 0.58, cx: 1250, cy: ground14(1250) - 290 / 0.58 - 60 }, { s: 0.62, cx: 1480, cy: ground14(1480) - 290 / 0.62 - 60 }, sm(t / BAR));
  const vk = seg(t, 0.05, 1.05), sk = shake(t, 0.9, 7, 0.3);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="h1" />
        <KnightDown id="k1a" x0={1050} v={520} T={t} hitAt={0.95} look={0} s={cam.s} />
        <KnightDown id="k1b" x0={700} v={560} T={t} hitAt={1.2} look={1} s={cam.s} />
        <KnightDown id="k1c" x0={330} v={580} T={t} look={2} s={cam.s} shieldUp />
        <KnightDown id="k1d" x0={80} v={600} T={t} look={1} s={cam.s} />
        <Volley14 a={[2900, 500]} b={[1450, 1450]} k={vk} n={46} seed={5} arc={500} />
        {/* arrows that already landed, thudding into the mud */}
        {[[1320, 0.9], [1560, 0.95], [1180, 1.0], [1740, 1.05], [990, 1.1], [1430, 1.12]].map(([x, at], i) => t > at && <Stuck key={i} x={x} y={ground14(x) + 10} a={118 + i * 4} s={0.8} />)}
      </SideCam>
      <Light14 f={f} rain={1} />
      <Rain13 f={f} o={0.6} />
    </g>
  );
};

/* ---------- beat 2: the stake line, a fireball lands among our men ---------- */
const H2: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const HIT = 0.55, u = t - HIT, hit = t >= HIT, X = STAKES_X - 520, GY = ground14(X);
  const sk = shake(t, HIT, 28, 0.6), flash = hit ? Math.max(0, 1 - u / 0.18) : 0;
  const cam: Cam = { s: 0.72 + 0.06 * sm(seg(t, HIT, HIT + 0.2)), cx: X + 60, cy: GY - 290 / 0.72 + 30 };
  const IMP: P = [X + 80, GY], FB0: P = [X + 1800, GY - 2200], fk = seg(t, 0, HIT), fb: P = [lerp(FB0[0], IMP[0], fk), lerp(FB0[1], IMP[1], fk ** 1.15)];
  // a knight by the blast: blown backwards off his feet, turns in the air, lands flat on his back
  const fl = c01(u / 0.55), land = u > 0.55, after = Math.max(0, u - 0.55);
  const hipX = !hit ? X + 200 : land ? X + 620 + 30 * sm(c01(after / 0.35)) : lerp(X + 200, X + 620, fl);
  const hipY = !hit ? GY - 214 : land ? GY - 46 - 18 * Math.abs(Math.sin(after * 14)) * Math.max(0, 1 - after / 0.3) : lerp(GY - 214, GY - 46, fl) - 260 * Math.sin(Math.PI * fl);
  const arot = !hit ? 0 : land ? 90 - 7 * Math.sin(after * 16) * Math.max(0, 1 - after / 0.35) : 90 * sm(fl) ** 0.8;
  const flop = sm(c01(after / 0.18));
  const aLegs: Legs = !hit ? STAND : { F: [lp([34, -100], [22, -108], flop), lp([44, 2], [30, 4], flop)], B: [lp([-4, -104], [-2, -106], flop), lp([12, 0], [8, 4], flop)], off: 0 };
  const dk = sm(seg(t, HIT + 0.05, HIT + 0.3)), DUCK_F: Arm = [[50, -360], [70, -420]];
  const men = [[X - 300, 0], [X - 620, 2], [X + 560, 1]] as const;
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="h2" />
        {men.map(([mx, v], i) => <g key={i}><Contact x={mx} y={ground14(mx)} /><LitC id={`h2m${i}`} s={cam.s}><Knight14 x={mx} y={ground14(mx)} v={v} flip={i === 2} face={hit ? "fear" : "stern"} t={t}
          legsCustom={ll(STAND, CROUCH as Legs, dk) as never} lean={14 * dk} armF={hit ? la(GUARD_F, DUCK_F, dk) : GUARD_F} armB={SHIELD_B}
          holdM={<g transform={`translate(0 ${-60 * dk})`}><Shield14 x={34} y={-272} s={0.92} /></g>} holdF={<Sword14 x={GUARD_F[1][0]} y={GUARD_F[1][1]} r={40} />} /></LitC></g>)}
        <Contact x={hipX + 90} y={GY} w={lerp(60, 220, land ? 1 : 0.3)} o={land ? 0.5 : 0.2} />
        {hit && (() => { const k = c01(u / 0.7), rx = lerp(X + 240, X + 900, k), ry = lerp(GY - 330, GY - 6, k) - 320 * Math.sin(Math.PI * k); return <g transform={`translate(${rx} ${ry}) rotate(${720 * k})`}><Sword14 x={0} y={0} r={0} /></g>; })()}
        <g transform={`rotate(${arot} ${hipX} ${hipY})`}><LitC id="h2a" s={cam.s}><Knight14 x={hipX} y={hipY + 214} v={2} flip face={hit ? "pain" : "stern"} blood={hit ? 1 : 0} legsCustom={aLegs as never}
          armF={hit ? [[44, -380], [104, -420]] : GUARD_F} armB={hit ? [[30, -392], [84, -472]] : SHIELD_B} holdM={hit ? undefined : <Shield14 x={34} y={-272} s={0.92} />} holdF={hit ? undefined : <Sword14 x={GUARD_F[1][0]} y={GUARD_F[1][1]} r={40} />} /></LitC></g>
        {!hit && <Fireball14 x={fb[0]} y={fb[1]} f={f} dir={Math.atan2(FB0[1] - IMP[1], FB0[0] - IMP[0]) * 180 / Math.PI} s={1.1} />}
        {hit && <FireHit14 x={IMP[0]} y={IMP[1]} k={u / 1.5} s={1.2} id="h2b" />}
      </SideCam>
      <Light14 f={f} rain={1} />
      <Rain13 f={f} o={0.5} />
      {flash > 0 && <rect width={W} height={H} fill="#fff3d8" opacity={flash * 0.9} />}
    </g>
  );
};

/* ---------- beat 3: close on the squire, scrambling back, arrows thudding in ---------- */
const H3: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  // he's down on his backside in the mud, scooting back on his heels and one hand, the other arm up over his face
  const push = t + 0.12 * Math.sin(t * 9), SX = 800 - 110 * push, GY = ground14(760), cam: Cam = cl({ s: 1.7, cx: 760, cy: GY - 260 }, { s: 1.95, cx: 700, cy: GY - 280 }, sm(t / BAR));
  const jit = 2.4 * Math.sin(t * 80), kick = Math.sin(t * 9);
  const COWER_F: Arm = [[66, -400], [44, -468]], COWER_B: Arm = [[-34, -320], [-80, -186]];
  const SIT: Legs = { F: [[96 + 16 * kick, -300], [176 + 26 * kick, -180]], B: [[84 - 14 * kick, -296], [156 - 22 * kick, -180]], off: 180 };
  const thuds: [number, number, number][] = [[0.35, 880, 120], [0.8, 560, 126], [1.2, 940, 114], [1.5, 640, 122]];
  const sk = thuds.reduce((a, [at]) => { const q = shake(t, at, 5, 0.2); return [a[0] + q[0], a[1] + q[1]] as P; }, [0, 0] as P);
  const r = rng(12);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="h3" />
        <Contact x={SX} y={GY} w={90} />
        <LitC id="h3s" s={cam.s}><Knight14 x={SX + jit} y={GY} squire face="fear" t={t * 1.4} legsCustom={SIT as never} lean={-22} armF={COWER_F} armB={COWER_B} /></LitC>
        {thuds.map(([at, x, a], i) => t > at && <g key={i}><Stuck x={x} y={GY + 8} a={a} s={0.9} />
          {t - at < 0.35 && Array.from({ length: 6 }).map((_, k) => { const q = t - at, vx = (r() - 0.5) * 300, vy = 200 + r() * 200; const py = GY - vy * q + 1500 * q * q; return py < GY + 6 ? <circle key={k} cx={x + vx * q} cy={py} r={4 + k} fill="#3a332b" {...ink2} /> : null; })}</g>)}
      </SideCam>
      <Light14 f={f} rain={1} />
      <Rain13 f={f} o={0.7} />
    </g>
  );
};

/* ---------- beat 4: slow motion, the banner-bearer takes an arrow, our banner falls into the mud ---------- */
const H4: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const HIT = 0.2, tt = t < HIT ? t : t < HIT + 0.09 ? HIT : t - 0.09;
  const BX = 1100, by = ground14(BX), footX = BX + 100, footY = by;
  const jolt = sm(seg(tt, HIT, HIT + 0.08)) * (1 - sm(seg(tt, HIT + 0.1, HIT + 0.35))), kn = sm(seg(tt, HIT + 0.12, 0.72));
  const rel = sm(seg(tt, 0.78, 0.95)), top = sm(seg(tt, 0.85, 1.3)) ** 1.4, settle = tt > 1.3 ? 2 * Math.sin((tt - 1.3) * 26) * Math.max(0, 1 - (tt - 1.3) / 0.25) : 0;
  const CARRY_F: Arm = [[56, -345], [96, -390]], CARRY_B: Arm = [[44, -305], [94, -315]], REACH_F: Arm = [[62, -350], [126, -372]], REACH_B: Arm = [[40, -330], [100, -330]];
  const OVER_F: Arm = [[26, -474], [30, -596]], OVER_B: Arm = [[16, -468], [18, -588]], ov = sm(seg(tt, 1.0, 1.32));
  const bLegs = ll(ll(STAND, KNEEL as Legs, kn), { F: [[26, -108], [30, 2]], B: [[-2, -106], [-6, 2]], off: 0 }, top), hit = tt >= HIT;
  const FALL0 = 0.8, FALL1 = 1.44, fk = c01((tt - FALL0) / (FALL1 - FALL0)), landed = tt >= FALL1, ad = Math.max(0, tt - FALL1);
  const fr = tt < FALL0 ? -4 * Math.sin(Math.PI * seg(tt, 0.45, FALL0)) : landed ? 88 - 5 * Math.abs(Math.sin(ad * 18)) * Math.max(0, 1 - ad / 0.3) : 88 * fk * fk;
  const trail = landed ? 0.85 * (1 - sm(c01(ad / 0.1))) : 0.85 * sm(seg(fk, 0.25, 0.8)), flat = landed ? sm(c01(ad / 0.12)) : 0;
  const cam0: Cam = { s: 1.05, cx: BX + 160, cy: by - 330 }, camF: Cam = { s: 0.98, cx: BX + 330, cy: by - 250 }, camL: Cam = { s: 1.22, cx: BX + 400, cy: by - 130 };
  let cam = cl(cam0, { s: 1.22, cx: BX + 130, cy: by - 340 }, sm(seg(tt, HIT, HIT + 0.05)) * (1 - sm(seg(tt, HIT + 0.1, 0.6))));
  cam = cl(cam, camF, sm(seg(tt, 0.7, 1.3)));
  cam = cl(cam, camL, sm(seg(tt, FALL1 + 0.05, 1.85)));
  const sk = shake(tt, HIT, 12, 0.3), sk2 = shake(tt, FALL1, 16, 0.4), flash = hit ? Math.max(0, 1 - (tt - HIT) / 0.12) : 0;
  const r = rng(33), splash = Array.from({ length: 12 }, () => [r(), r(), r()]);
  // the arrow in flight, slowed right down, in from the right
  const ak = seg(tt, 0, HIT), arrow: P = [lerp(BX + 900, BX + 20, ak), lerp(by - 620, by - 330, ak)];
  return (
    <g transform={`translate(${sk[0] + sk2[0]} ${sk[1] + sk2[1]})`}>
      <SideCam {...cam}>
        <SetWorld14 f={f * 0.4} id="h4" />
        <Flag13 x={footX} y={footY} r={fr} t={tt * (1.5 + 4 * fk * (landed ? 0 : 1))} wind={landed ? 0.05 : 1} trail={trail} flat={flat} mud={sm(c01(ad / 0.4))} />
        {landed && ad < 0.6 && splash.map(([a, b, c], k) => { const x0 = footX + 200 + a * 440, vx = (b - 0.5) * 240, vy = 260 + c * 380, px = x0 + vx * ad, py = footY - 6 - vy * ad + 1300 * ad * ad;
          return py < footY + 4 ? <circle key={k} cx={px} cy={py} r={5 + c * 7} fill="#3a332b" stroke="#121416" strokeWidth={1.6} /> : null; })}
        <Contact x={BX + 230 * top} y={by} w={lerp(70, 240, top)} />
        <g transform={`translate(0 ${-34 * top}) rotate(${84 * top + settle} ${BX + lerp(72, 0, top)} ${by})`}><LitC id="h4b" s={cam.s}><Knight14 x={BX} y={by} v={2} face={hit ? "pain" : "charge"} blood={hit ? 1 : 0}
          lean={-18 * jolt} legsCustom={bLegs as never}
          armF={hit ? [lp(lp(CARRY_F[0], REACH_F[0], rel), OVER_F[0], ov), lp(lp(CARRY_F[1], REACH_F[1], rel), OVER_F[1], ov)] : CARRY_F} armB={hit ? [lp(lp(CARRY_B[0], REACH_B[0], rel), OVER_B[0], ov), lp(lp(CARRY_B[1], REACH_B[1], rel), OVER_B[1], ov)] : CARRY_B} /></LitC>
          {hit && <Stuck x={BX + 14} y={by - 330 + bLegs.off} a={-160} s={0.9} />}</g>
        {!hit && <g transform={`translate(${arrow[0]} ${arrow[1]}) rotate(${Math.atan2(-290, -880) * 180 / Math.PI + 180})`}><Stuck x={0} y={0} a={180} s={1} /></g>}
      </SideCam>
      <Light14 f={f} rain={1} />
      <Rain13 f={f * 0.4} o={0.7} />
      {flash > 0 && <rect width={W} height={H} fill="#fff1dc" opacity={0.5 * flash} />}
    </g>
  );
};
export const HOOK14_S = 4 * BAR;
const HookShot14: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, b = Math.min(3, Math.floor(t / BAR)), tb = t - b * BAR;
  return <Svg>{b === 0 ? <H1 t={tb} f={f} /> : b === 1 ? <H2 t={tb} f={f} /> : b === 2 ? <H3 t={tb} f={f} /> : <H4 t={tb} f={f} />}</Svg>;
};
/* ================= shot 2: the speech (5 bars = 9.375 s; music low under his voice) =================
   bar 1  wide on the stake line, the men crouched behind shields, the castle burning: he rides in along the front, reins in,
          the horse stamps; he faces his men
   bar 2  lower + closer on him in the saddle, fire behind: "Look at the men lying in that mud."
   bar 3  cutaways: the squire looks up at him, then an older knight: (VO) "They didn't die so we could run."
   bar 4  closer; he turns in the saddle to the castle: "Today..."
   bar 5  tight on his face, back to his men: "...we finish what they started."                                        */
export const SPEECH14_S = 5 * BAR;
export const SP_HX = 1080;
const SpeechShot14: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, b = Math.min(4, Math.floor(t / BAR)), tb = t - b * BAR;
  const blastsAt = [0.9, 3.1, 5.0, 9.05], flash = blastsAt.reduce((a, at) => a + (t >= at ? Math.max(0, 1 - (t - at) / 0.5) : 0), 0);
  const sk = blastsAt.reduce((a, at) => { const q = shake(t, at, 4, 0.4); return [a[0] + q[0], a[1] + q[1]] as P; }, [0, 0] as P);
  // the ride in: from the right, along the front, facing his men (left); slows and stops by 1.4 s
  const ARR = 1.4, k = c01(t / ARR), HX = lerp(2200, SP_HX, 1 - (1 - k) ** 2), GY = ground14(SP_HX);
  const gait = t < ARR ? 0.6 * (1 - k) ** 0.7 : 0, dist = 2200 - HX, hp = dist / (0.6 * HSTRIDE);
  const stamp = t > ARR ? Math.max(0, Math.sin((t - ARR) * 3.2)) ** 6 : 0, toss = Math.sin(t * 1.7) * 3 + 8 * Math.max(0, Math.sin((t - 2.6) * 2.2)) ** 8;
  const sv = vox("speech", t - SP13_AT), face: Face13 = sv >= 7 ? "shout" : sv >= 3 ? "talk" : b >= 3 ? "stern" : "calm";
  const lookCastle = t >= 6.55 && t < 7.65;
  const GEST_F: Arm = b === 1 ? la(SPEAK_F, [[52, -380], [96, -420]], sm(seg(tb, 0.3, 0.7))) : b === 4 ? [[50, -360], [80, -410]] : SPEAK_F;
  const rider = <Commander14 x={0} y={0} flip={lookCastle} face={face} tilt={lookCastle ? 0 : b >= 1 ? 6 : 0} legsCustom={RIDE14} lean={4} armF={GEST_F} armB={REINS_B}
    wind={0.25} t={t} />;
  // the men: the squire crouched up front, an older knight, kneeling men behind the stakes
  const sqLook = b === 2 && tb < 0.95 ? sm(seg(tb, 0.1, 0.5)) : b >= 2 ? 1 : 0.3, oldLook = b === 2 && tb >= 0.95 ? sm(seg(tb, 1.0, 1.35)) : b >= 3 ? 1 : 0.3;
  const Men = ({ s }: { s: number }) => <g>
    {[[-760, 0, true], [-560, 2, false], [-1000, 1, true]].map(([mx, v, kn], i) => <g key={i}><Contact x={mx as number} y={ground14(mx as number)} /><LitC id={`sm${i}`} s={s}><Knight14 x={mx as number} y={ground14(mx as number)} v={v as number} face="calm" tilt={-8}
      legsCustom={kn ? (KNEEL as never) : undefined} armF={GUARD_F} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />} holdF={<Sword14 x={GUARD_F[1][0]} y={GUARD_F[1][1]} r={40} />} /></LitC></g>)}
    <Contact x={-180} y={ground14(-180)} w={90} />
    <LitC id="ssq" s={s}><Knight14 x={-180} y={ground14(-180)} squire face={sqLook > 0.5 ? "calm" : "fear"} t={t * 1.4} tilt={-18 * sqLook} legsCustom={CROUCH as never} lean={8 * (1 - sqLook)} armF={[[56, -300], [80, -250]]} armB={[[30, -300], [60, -250]]} /></LitC>
    <Contact x={-380} y={ground14(-380)} />
    <LitC id="sold" s={s}><Knight14 x={-380} y={ground14(-380)} v={1} face={oldLook > 0.5 ? "stern" : "calm"} tilt={-14 * oldLook} dirt={0.5} armF={GUARD_F} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />} holdF={<Sword14 x={GUARD_F[1][0]} y={GUARD_F[1][1]} r={40} />} /></LitC>
  </g>;
  const FY = GY - 236 - 440;   // his face height
  let cam: Cam;
  if (b === 0) cam = cl({ s: 0.48, cx: 420, cy: GY - 290 / 0.48 - 60 }, { s: 0.54, cx: 400, cy: GY - 290 / 0.56 - 60 }, sm(tb / BAR));
  else if (b === 1) cam = cl({ s: 1.0, cx: SP_HX - 120, cy: GY - 420 }, { s: 1.12, cx: SP_HX - 100, cy: GY - 450 }, sm(tb / BAR));
  else if (b === 2) cam = tb < 0.95 ? cl({ s: 2.4, cx: -170, cy: ground14(-180) - 300 }, { s: 2.6, cx: -170, cy: ground14(-180) - 310 }, tb / 0.95) : cl({ s: 2.3, cx: -360, cy: ground14(-380) - 430 }, { s: 2.5, cx: -360, cy: ground14(-380) - 440 }, (tb - 0.95) / 0.925);
  else if (b === 3) cam = cl({ s: 2.0, cx: SP_HX - 20, cy: FY + 150 }, { s: 2.3, cx: SP_HX - 20, cy: FY + 120 }, sm(tb / BAR));
  else cam = cl({ s: 3.4, cx: SP_HX - 14, cy: FY + 20 }, { s: 3.7, cx: SP_HX - 14, cy: FY + 16 }, sm(tb / BAR));
  return (
    <Svg>
      <g transform={`translate(${sk[0]} ${sk[1]})`}>
        <SideCam {...cam}>
          <SetWorld14 f={f} id="sp" />
          <Men s={cam.s} />
          <Contact x={HX} y={GY} w={260} o={0.35} />
          <LitC id="sph" s={cam.s}><Horse14 x={HX} y={ground14(HX)} flip armor p={hp + 0.4 * stamp} g={gait + 0.25 * stamp} neck={toss} head={-toss * 0.5} t={t} rider={rider} id="sphx" /></LitC>
        </SideCam>
        <Light14 f={f} rain={1} />
        <Rain13 f={f} o={0.6} />
        {flash > 0 && <rect width={W} height={H} fill="#ffb070" opacity={0.18 * Math.min(1, flash)} style={{ mixBlendMode: "screen" }} />}
      </g>
    </Svg>
  );
};
/* real-voice lip-sync for the Erwin takes (loudness per 1/30 s, 0..9), from D:/shorts/Day14_Advance_Sword/3_audio/voice/PICK_* */
const VOX14 = {
  advance: "135999989866656899999999898999999999988899978756531",
  erwin: "58777899987778888899877877778788998877999878987668887787878778888878888888888888876788620",
  said: "566679999998866666679998888888766779898888888777877799899998677778899988878888889997762",
} as const;
const vox14 = (k: keyof typeof VOX14, t: number) => { const q = VOX14[k], i = Math.floor(t * 30); return i >= 0 && i < q.length ? +q[i] : 0; };
export const ADV14_AT = 0.8;

/* ================= shot 3: the charge (2 bars = 3.75 s) =================
   bar 1  low + close on him in the saddle, facing the castle: the sword goes up to the sky; "ADVANCE!!" and the horse rears,
          camera punches in; behind him the men rise from behind the stakes, swords up
   bar 2  side-on, tracking: he gallops for the castle, the line roaring after him through the mud, arrows overhead      */
export const CHARGE14_S = 2 * BAR;
export const CH_X0 = 1080;
/** the army: three rows deep (back rows smaller, higher and darker), crouched behind the stakes -> rising -> charging.
 *  mode "rise": crouch 1..0 (k), in place; mode "run": everyone runs right at v px/s from their start x, t = time running */
const ArmyRows: React.FC<{ mode: "rise" | "run"; k: number; t: number; x0: number; x1: number; v: number; s: number; idp: string }> = ({ mode, k, t, x0, x1, v, s, idp }) => {
  const rows = [{ sc: 0.62, dy: -150, n: 16, dim: 0.55, seed: 41 }, { sc: 0.8, dy: -70, n: 12, dim: 0.75, seed: 42 }, { sc: 1, dy: 0, n: 8, dim: 1, seed: 43 }];
  return <g>{rows.map((R, ri) => { const r = rng(R.seed);
    return <g key={ri}>{Array.from({ length: R.n }).map((_, i) => {
      const bx = x0 + (i + 0.2 + r() * 0.6) * (x1 - x0) / R.n, ph = r(), late = r() * 0.25, v2 = v * (0.92 + r() * 0.14), look = Math.floor(r() * 3), flag = ri < 2 && r() < 0.18;
      const run = mode === "run" ? Math.max(0, t - late) : 0, x = bx + v2 * run, gy = ground14(x) + R.dy;
      const rc = runCycle(ph + (v2 * run) / runStride(0.9), 0.9), cr = mode === "rise" ? sm(c01((k - late * 0.8) / 0.75)) : 1;
      const armF = mode === "rise" ? la(GUARD_F, SWORD_UP, cr) : (i % 3 === 0 ? SWORD_UP : GUARD_F);
      const fig = <Knight14 x={0} y={0} v={look} face="charge" t={t + i} legsCustom={(mode === "run" ? rc.legs : ll(CROUCH as Legs, STAND, cr)) as never} lean={mode === "run" ? rc.lean : 10 * (1 - cr)} footRoll={mode === "run"}
        armF={flag ? [[40, -330], [60, -300]] : armF} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />}
        holdF={flag ? <g><path d="M60,-300 L84,-760" stroke="#121416" strokeWidth={9} /><path d="M60,-300 L84,-760" stroke="#5a4632" strokeWidth={5} /><path d={`M84,-760 Q160,${-760 + 12 * Math.sin(t * 9 + i)} 250,-730 Q170,-712 84,-690 Z`} fill="#5a6349" stroke="#121416" strokeWidth={3} /></g>
          : <Sword14 x={armF[1][0]} y={armF[1][1]} r={armF === SWORD_UP || (mode === "rise" && cr > 0.5) ? 14 : 40} />} />;
      return <g key={i} transform={`translate(${x} ${gy}) scale(${R.sc})`}>
        <ellipse cx={0} cy={6} rx={70} ry={11} fill="#050407" opacity={0.45} />
        {ri === 2 ? <LitC id={`${idp}${ri}${i}`} s={s}>{fig}</LitC> : <g style={{ filter: `brightness(${R.dim}) saturate(${0.6 + 0.4 * R.dim})` }}>{fig}</g>}
      </g>; })}</g>; })}</g>;
};
const ChargeShot14: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, b = t < BAR ? 0 : 1, tb = t - b * BAR;
  const av = vox14("advance", t - ADV14_AT), shout = av >= 3;
  const up = sm(seg(t, 0.15, 0.6)), rear = b === 0 ? bump(t, 0.85, 1.95) : 0;
  // bar 2 (a cut, mid-charge): he's already at the gallop, the whole army flooding after him; the camera tracks alongside
  const V = 720, HX = b === 0 ? CH_X0 : 1200 + V * tb, g = b === 0 ? 0 : 1;
  const swordArm: Arm = b === 0 ? la(REINS_B, SWORD_UP, up) : SWORD_POINT;
  const rider = <Commander14 x={0} y={0} face={shout || b === 1 ? "shout" : "stern"} legsCustom={RIDE14} lean={b === 0 ? 4 + 10 * rear : 14} armF={swordArm} armB={REINS_B}
    holdF={<Sword14 x={swordArm[1][0]} y={swordArm[1][1]} r={b === 0 ? 14 : 70} />} wind={b === 0 ? 0.3 + 0.3 * rear : 0.8} t={t} />;
  const GY = ground14(CH_X0), FY = GY - 236 - 440;
  const punch = b === 0 ? 0.12 * sm(seg(t, 0.85, 0.95)) * (1 - 0.6 * sm(seg(t, 1.2, 1.8))) : 0;
  // bar 1: close + low on him, then after the rear a pull-back WIDE over the whole army rising behind the stakes
  const camC = cl({ s: 1.05, cx: CH_X0 - 60, cy: FY + 260 }, { s: 1.15, cx: CH_X0 - 40, cy: FY + 220 }, sm(t / 1.3));
  const camW = { s: 0.4, cx: CH_X0 - 900, cy: GY - 290 / 0.4 - 140 };
  const cam: Cam = b === 0 ? cl(camC, camW, sm(seg(t, 1.3, 1.8))) : { s: 0.46, cx: HX - 560, cy: ground14(HX) - 290 / 0.46 - 110 };
  const cs = { ...cam, s: cam.s * (1 + punch) };
  const sk = shake(t, 0.9, 10, 0.5), rumble: P = b === 1 ? [3 * Math.sin(t * 61), 3 * Math.cos(t * 47)] : [0, 0];
  return (
    <Svg><g transform={`translate(${sk[0] + rumble[0]} ${sk[1] + rumble[1]})`}>
      <SideCam {...cs}>
        <SetWorld14 f={f} id="ch" army={b === 0 ? 1 : 0} />
        {b === 0 ? <ArmyRows mode="rise" k={seg(t, 1.25, 1.85)} t={t} x0={-2200} x1={-150} v={0} s={cs.s} idp="ar" />
          : <ArmyRows mode="run" k={1} t={tb + 0.4} x0={HX - 2900 - V * (tb + 0.4)} x1={HX - 380 - V * (tb + 0.4)} v={V * 0.98} s={cs.s} idp="ac" />}
        <Contact x={HX} y={ground14(HX)} w={260} o={0.35} />
        <LitC id="chh" s={cs.s}><Horse14 x={HX} y={ground14(HX)} armor p={HX / HSTRIDE} g={g} rear={rear} neck={b === 0 ? 6 * rear : 0} t={t * 1.4} eye={rear > 0.2 || b === 1 ? "wide" : "open"} rider={rider} id="chhx" /></LitC>
        {b === 1 && <Volley14 a={[HX + 1800, ground14(HX) - 1700]} b={[HX - 1500, ground14(HX) - 300]} k={seg(tb, 0.1, 1.8)} n={26} seed={8} arc={250} />}
      </SideCam>
      <Light14 f={f} rain={1} />
      <Rain13 f={f} o={0.6} />
    </g></Svg>
  );
};
/* ================= shot 4: the hit (4.94 s; music cut: ringing + heartbeat) =================
   0.00  still at the gallop, the army behind; a fireball streaks down; 0.35 it lands right ahead: white-out + hit-stop
   0.40  the horse is jolted up and knocked down (burnt), he is thrown backwards off it, tumbling, and slams face-down in the mud
   0.80  (VO, one of his knights) "COMMANDER ERWIN!"
   1.75  his POV, blurred + tilted: the horse heaves up and bolts; his men stop and turn back, one of them shouting his name
   2.70  close on his hand in the mud: it twitches, claws, grips
   3.30  he pushes up onto one knee, bloody, head down, breathing; 3.90 "I SAID ADVANCE..." begins; 4.45 he rises      */
export const HIT14_S = 4.94, ERW14_AT = 0.8, SAID14_AT = 3.9;
/** the horse after the blast (u = s since the hit): jolt, knocked down, thrashes, gets up, turns away + bolts left */
const horseHit = (u: number, hx0: number) => {
  const TURN = [2.0, 2.15], w = u - TURN[1], dist = w < 0 ? 0 : w < 0.35 ? 1500 * w * w / 0.7 : 1500 * (0.175 + (w - 0.35));
  const hx = hx0 - 50 * sm(c01(u / 0.5)) - dist, turnK = sm(seg(u, TURN[0], TURN[1]));
  return { hx, sx: Math.cos(Math.PI * turnK), g: c01(1 - u / 0.12) + sm(c01((u - 2.1) / 0.25)), rear: 0.6 * bump(u, 0, 0.35),
    downF: sm(c01((u - 0.18) / 0.32)) * (1 - sm(c01((u - 1.45) / 0.3))) + 0.35 * bump(u, 2.55, 2.85), downH: sm(c01((u - 0.24) / 0.34)) * (1 - sm(c01((u - 1.75) / 0.3))),
    struggle: c01((u - 0.5) / 0.2) * (1 - c01((u - 1.4) / 0.3)), scorch: sm(c01(u / 0.3)), neck: 16 * bump(u, 0, 0.5) - 10 * c01((u - 0.5) / 0.3) * (1 - c01((u - 1.4) / 0.3)),
    p: u > TURN[0] ? (hx0 - hx) / HSTRIDE + 0.3 : hx0 / HSTRIDE };
};
const HorseAt: React.FC<{ u: number; hx0: number; s: number; t: number; id: string; rider?: React.ReactNode; run?: { hx: number; g: number } }> = ({ u, hx0, s, t, id, rider, run }) => {
  if (run) return <LitC id={id} s={s}><Horse14 x={run.hx} y={ground14(run.hx)} armor p={run.hx / HSTRIDE} g={run.g} t={t * 1.4} eye="wide" rider={rider} id={`${id}x`} /></LitC>;
  const h = horseHit(u, hx0), hy = ground14(h.hx);
  return <g>
    {h.scorch > 0 && [0, 1, 2, 3, 4].map((k) => { const q = ((t * 0.9 + k / 5) % 1), bx = h.hx + (h.sx < 0 ? -1 : 1) * (60 - k * 50) - q * 60, by = hy - 420 + 205 * (h.downF + h.downH) / 2 - q * 380; return <circle key={k} cx={bx} cy={by} r={30 + q * 70} fill="#3a3632" opacity={0.45 * (1 - q) * Math.min(1, 3 - u * 0.4)} />; })}
    <g transform={`translate(${h.hx} 0) scale(${Math.max(0.08, Math.abs(h.sx))} 1) translate(${-h.hx} 0)`}><LitC id={id} s={s}><Horse14 x={h.hx} y={hy} armor flip={h.sx < 0} p={h.p} g={c01(h.g)} rear={h.rear} neck={h.neck} t={t * 1.6} downF={h.downF} downH={h.downH} struggle={h.struggle} scorch={h.scorch} eye="wide" id={`${id}x`} /></LitC></g>
  </g>;
};
const Vig14: React.FC<{ o: number }> = ({ o }) => <g><defs><radialGradient id="vig14" cx="50%" cy="50%" r="70%"><stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={1} /></radialGradient></defs><rect width={W} height={H} fill="url(#vig14)" opacity={o} /></g>;
const HitShot14: React.FC<{ f: number }> = ({ f }) => {
  const T = f / 30, BOOM = 0.35, FZ = 0.12, t = T < BOOM ? T : T < BOOM + FZ ? BOOM : T - FZ;   // hit-stop on the impact
  const LAND = BOOM + 0.62, CUT0 = 1.2, POV0 = 1.85, HAND0 = 2.7, UP0 = 3.3, KNEE1 = 4.1, STAND0 = 4.45;
  const V = 1000, HX0 = 1700, hxHit = HX0 + V * BOOM, IMP: P = [hxHit + 380, ground14(hxHit + 380)];
  const seat: P = [hxHit + SEAT14[0], ground14(hxHit) + SEAT14[1] - 214], L = seat[0] - 660, gyL = ground14(L - 214), FX = L - 214, gyF = gyL;
  const u = t - BOOM, hit = t >= BOOM;
  const white = T >= BOOM ? Math.max(0, 1 - Math.max(0, T - BOOM - 0.1) / 0.45) : 0;
  const ev = vox14("erwin", T - ERW14_AT);
  // his men: they ran in behind him; after the blast they slow, stop and turn back to him (one shouts his name)
  const men = [[hxHit - 520, 0], [hxHit - 820, 1], [hxHit - 1100, 2]] as const;
  const Man = ({ x0, v, i, s }: { x0: number; v: number; i: number; s: number }) => {
    const stop = BOOM + 1.35 + i * 0.15, turnAt = stop + 0.1, uu = Math.max(0, t), d = Math.min(uu, stop), vel = 900, x = x0 + vel * (d - (d > BOOM ? (d - BOOM) ** 2 / (2 * (stop - BOOM)) : 0)), y = ground14(x);
    const rc = runCycle((x + i * 200) / runStride(0.9), 0.9), k = sm(seg(t, stop - 0.3, stop)), turned = t >= turnAt;
    const fc: Face13 = turned ? (i === 0 ? (ev >= 3 ? "shout" : "fear") : "fear") : "charge";
    return <g><Contact x={x} y={y} /><LitC id={`hm${i}`} s={s}><Knight14 x={x} y={y} v={v} flip={turned} face={fc} lean={rc.lean * (1 - k)} legsCustom={ll(rc.legs as Legs, STAND, k) as never} footRoll={k < 1}
      armF={turned && i === 0 ? [[46, -380], [80, -440]] : GUARD_F} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />} holdF={<Sword14 x={GUARD_F[1][0]} y={GUARD_F[1][1]} r={40} />} /></LitC></g>;
  };
  // ---------- cutaway: one of his knights, close, turned back toward him, screaming his name ----------
  if (T >= CUT0 && T < POV0) {
    const cu = T - CUT0, KX = hxHit + 300, KY = ground14(KX), cam: Cam = cl({ s: 2.5, cx: KX - 40, cy: KY - 400 }, { s: 2.8, cx: KX - 50, cy: KY - 420 }, sm(cu / (POV0 - CUT0)));
    const reach = sm(seg(cu, 0.05, 0.3)), sk: P = [3 * Math.sin(T * 70), 2.5 * Math.cos(T * 57)];
    return (
      <Svg><g transform={`translate(${sk[0]} ${sk[1]})`}>
        <defs><filter id="cut14" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={6} /></filter></defs>
        <g filter="url(#cut14)"><SideCam {...cam}><SetWorld14 f={f} id="hk" army={0} /><FireHit14 x={KX - 700} y={ground14(KX - 700)} k={u / 2.2} s={1.3} id="hkb" /></SideCam></g>
        <SideCam {...cam}>
          <LitC id="hkk" s={cam.s}><Knight14 x={KX} y={KY} v={0} flip face={ev >= 3 ? "shout" : "fear"} dirt={0.6} lean={-6 + 3 * Math.sin(T * 8)} legsCustom={STAND as never}
            armF={la(GUARD_F, [[44, -390], [96, -430]], reach)} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />} /></LitC>
        </SideCam>
        <Light14 f={f} rain={1} />
        <Rain13 f={f * 0.6} o={0.6} />
      </g><Vig14 o={0.5} /></Svg>
    );
  }
  // ---------- A + B: the gallop, the fireball, the throw ----------
  if (T < CUT0) {
    const hxRun = HX0 + V * Math.min(t, BOOM);
    const fbk = seg(t, BOOM - 0.6, BOOM), FB0: P = [IMP[0] + 1500, IMP[1] - 1700], fb: P = [lerp(FB0[0], IMP[0], fbk), lerp(FB0[1], IMP[1], fbk ** 1.2)];
    const fk = c01(u / (LAND - BOOM)), landed = t >= LAND, ad = Math.max(0, t - LAND);
    const hipX = !hit ? 0 : landed ? L : lerp(seat[0], L, fk), hipY = !hit ? 0 : landed ? gyL - 36 - 16 * Math.abs(Math.sin(ad * 20)) * Math.max(0, 1 - ad / 0.15) : lerp(seat[1], gyL - 36, fk) - 380 * Math.sin(Math.PI * fk);
    const rot = !hit ? 0 : landed ? 90 : -270 * (1 - (1 - fk) ** 1.6);
    const flail: [Arm, Arm] = [[[44, -400], [70 + 30 * Math.sin(t * 9), -480]], [[-30, -400], [-70, -470 + 30 * Math.cos(t * 8)]]];
    const rider = <Commander14 x={0} y={0} face="shout" legsCustom={RIDE14} lean={14} armF={SWORD_POINT} armB={REINS_B} holdF={<Sword14 x={SWORD_POINT[1][0]} y={SWORD_POINT[1][1]} r={70} />} wind={0.8} t={t} />;
    const camRun: Cam = { s: 0.5, cx: hxRun - 200, cy: ground14(hxRun) - 290 / 0.5 - 60 }, camEnd: Cam = { s: 0.62, cx: L + 200, cy: gyL - 290 / 0.62 + 40 };
    const ck = hit ? sm(c01(u / 1.0)) : 0, punch = hit ? 0.1 * Math.max(0, 1 - u / 0.35) : 0;
    const cam: Cam = { s: lerp(camRun.s, camEnd.s, ck) * (1 + punch), cx: lerp(camRun.cx, camEnd.cx, ck), cy: lerp(camRun.cy, camEnd.cy, ck) };
    const sk = shake(T, BOOM, 34, 0.7), sk2 = shake(t, LAND, 18, 0.35);
    const r = rng(41), clods = Array.from({ length: 16 }, () => [r() - 0.5, r(), r()]);
    return (
      <Svg><g transform={`translate(${sk[0] + sk2[0]} ${sk[1] + sk2[1]})`}>
        <SideCam {...cam}>
          <SetWorld14 f={f} id="hs" army={0} />
          {men.map(([x0, v], i) => <Man key={i} x0={x0} v={v} i={i} s={cam.s} />)}
          <HorseAt u={u} hx0={hxHit} s={cam.s} t={t} id="hsh" rider={hit ? undefined : rider} run={hit ? undefined : { hx: hxRun, g: 1 }} />
          {hit && <g>
            {(() => { const k = c01(u / 0.9), sx = lerp(seat[0] + 80, seat[0] - 300, k), sy = lerp(seat[1] - 300, gyL - 4, k) - 420 * Math.sin(Math.PI * k); return <g transform={`translate(${sx} ${sy}) rotate(${-810 * k})`}><Sword14 x={0} y={0} r={0} /></g>; })()}
            <Contact x={hipX} y={gyL} w={landed ? 240 : 90} o={landed ? 0.5 : 0.25} />
            <g transform={`rotate(${rot} ${hipX} ${hipY})`}><LitC id="hsc" s={cam.s}><Commander14 x={hipX} y={hipY + 214} face="pain" blood={1} dirt={landed ? 1 : 0.4}
              legsCustom={(landed ? { F: [[34, -100], [44, 2]], B: [[-6, -104], [12, 0]], off: 0 } : ll(RIDE14 as Legs, FLAIL, sm(fk * 3))) as never}
              armF={landed ? [[26, -474], [30, -596]] : flail[0]} armB={landed ? [[16, -468], [18, -588]] : flail[1]} wind={0.4} t={t} /></LitC></g>
            {landed && ad < 0.6 && clods.slice(0, 8).map(([vx, vy, sz], k) => { const px = L + vx * 600 * ad, py = gyL - 10 - (300 + 300 * vy) * ad + 1400 * ad * ad; return py < gyL + 10 ? <circle key={k} cx={px} cy={py} r={6 + sz * 8} fill="#3a332b" stroke="#121416" strokeWidth={2} /> : null; })}
            {clods.map(([vx, vy, sz], i) => { const q = u * 0.55, px = IMP[0] + vx * 1500 * q, py = IMP[1] - (600 + 700 * vy) * q + 1600 * q * q; return py < ground14(px) ? <circle key={`c${i}`} cx={px} cy={py} r={8 + sz * 14} fill="#3b342c" stroke="#121416" strokeWidth={2.5} /> : null; })}
          </g>}
          {!hit && fbk > 0 && <Fireball14 x={fb[0]} y={fb[1]} f={f} dir={Math.atan2(FB0[1] - IMP[1], FB0[0] - IMP[0]) * 180 / Math.PI} s={1.2} />}
          {hit && <FireHit14 x={IMP[0]} y={IMP[1]} k={u / 2.2} s={1.3} id="hsb" />}
        </SideCam>
        <Light14 f={f} rain={1} />
        <Rain13 f={f * (hit ? 0.35 : 1)} o={0.6} />
      </g>
      {white > 0 && <rect width={W} height={H} fill="#fff6e6" opacity={Math.min(1, white * 1.2)} />}
      </Svg>
    );
  }
  // ---------- C: his POV from the mud: the horse heaves up and bolts, his men stop and turn back ----------
  if (T < HAND0) {
    const uu = T - POV0, blur = lerp(9, 3, sm(uu / 0.9)), cam: Cam = { s: 0.55, cx: L + 1100, cy: gyL - 300 };
    const lid = uu < 0.25 ? 1 - sm(uu / 0.25) : T > 2.3 && T < 2.5 ? 0.85 * Math.sin(Math.PI * seg(T, 2.3, 2.5)) : 0;
    return (
      <Svg>
        <defs><filter id="pov14" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={blur} /><feColorMatrix type="saturate" values="0.35" /></filter></defs>
        <g filter="url(#pov14)" transform={`rotate(${-13 + 2 * Math.sin(uu * 2)} ${W / 2} ${H / 2}) translate(${W / 2} ${H / 2}) scale(1.4) translate(${-W / 2} ${-H / 2})`}>
          <SideCam {...cam}>
            <SetWorld14 f={f * 0.5} id="hp" army={0} />
            <FireHit14 x={IMP[0]} y={IMP[1]} k={u / 2.2} s={1.3} id="hpb" />
            {men.map(([x0, v], i) => <Man key={i} x0={x0} v={v} i={i} s={cam.s} />)}
            <HorseAt u={u} hx0={hxHit} s={cam.s} t={t} id="hph" />
          </SideCam>
          <Light14 f={f} rain={1} />
        </g>
        <rect width={W} height={H} fill="#0a0806" opacity={0.25} />
        <Vig14 o={0.85} />
        {lid > 0 && <g fill="#050505"><rect width={W} height={(H / 2) * lid} /><rect y={H - (H / 2) * lid} width={W} height={(H / 2) * lid} /></g>}
      </Svg>
    );
  }
  // ---------- D + E: the hand grips the mud; he gets up ----------
  const top = 1 - sm(seg(T, UP0, KNEE1)), st = sm(seg(T, STAND0, HIT14_S - 0.05));
  const flatLegs: Legs = { F: [[26, -108], [30, 2]], B: [[-2, -106], [-6, 2]], off: 0 };
  const legs = st > 0 ? ll(KNEEL as Legs, STAND, st) : ll(KNEEL as Legs, flatLegs, top);
  const grip = sm(seg(T, 3.05, 3.22)), twitch = T < 3.05 ? 6 * Math.max(0, Math.sin((T - HAND0) * 30)) * (T > 2.85 ? 1 : 0) : 0;
  const OVER_F: Arm = [[26, -474], [30 + twitch, -596 + 20 * grip]], OVER_B: Arm = [[16, -468], [18, -588]];
  const KNEE_F: Arm = [[54, -300], [76, -244]], KNEE_B: Arm = [[30, -310], [60, -250]];
  const push = sm(seg(T, UP0, UP0 + 0.35));
  const armF: Arm = T < UP0 ? OVER_F : top > 0.05 ? la(OVER_F, PUSHUP_F as Arm, push) : st > 0 ? la(KNEE_F, [[30, -320], [40, -250]], st) : KNEE_F;
  const armB: Arm = T < UP0 ? OVER_B : top > 0.05 ? la(OVER_B, [[40, -320], [70, -270]], push) : st > 0 ? la(KNEE_B, [[-20, -320], [-30, -250]], st) : KNEE_B;
  const breathe = top < 0.05 && st < 1 ? 4 * Math.sin(T * 9) : 0, hv = vox14("said", T - SAID14_AT);
  const rotP = 88 * top, pivX = FX + lerp(0, 72, 1 - top) * (1 - st), lift = -34 * top;
  const handW: P = [FX + 597, gyF - 25];
  const camD: Cam = { s: 3.0, cx: handW[0] - 20, cy: handW[1] - 90 }, camE0: Cam = { s: 1.2, cx: FX + 260, cy: gyF - 340 }, camE1: Cam = { s: 1.5, cx: FX + 120, cy: gyF - 400 };
  const cam: Cam = T < UP0 ? cl(camD, { ...camD, s: 3.2 }, seg(T, HAND0, UP0)) : cl(camE0, camE1, sm(seg(T, UP0, HIT14_S)));
  const sk = shake(T, 3.05, 6, 0.25), ring = 0.25 * (1 - seg(T, HAND0, HIT14_S));
  return (
    <Svg>
      <g transform={`translate(${sk[0]} ${sk[1]})`}>
        <SideCam {...cam}>
          <SetWorld14 f={f * 0.6} id="hg" army={0} />
          <FireHit14 x={IMP[0]} y={IMP[1]} k={u / 2.2} s={1.3} id="hgb" />
          {men.map(([x0, v], i) => <Man key={i} x0={x0} v={v} i={i} s={cam.s} />)}
          <Contact x={FX + 200 * top + 40} y={gyF} w={lerp(80, 240, top)} />
          {grip > 0 && top > 0.9 && [[-26, 8, 10], [20, 10, 9], [0, 16, 12], [32, -2, 7]].map(([dx, dy, rr], i) => <circle key={i} cx={handW[0] + dx} cy={handW[1] + 14 + dy - 6 * grip} r={rr * grip} fill="#3a332b" stroke="#121416" strokeWidth={2} />)}
          <g transform={`translate(0 ${lift}) rotate(${rotP + breathe * 0.3} ${pivX} ${gyF})`}><LitC id="hgc" s={cam.s}><Commander14 x={FX} y={gyF} face={hv >= 6 ? "fury" : hv >= 3 ? "talk" : st > 0.6 ? "stern" : "pain"} blood={1} dirt={1}
            tilt={top < 0.05 && st < 0.5 ? 18 : 0} lean={top < 0.05 ? 8 * (1 - st) + breathe * 0.5 : 0} legsCustom={legs as never} armF={armF} armB={armB} wind={0.2} t={T} /></LitC></g>
        </SideCam>
        <Light14 f={f} rain={1} />
        <Rain13 f={f * 0.6} o={0.6} />
      </g>
      <Vig14 o={0.5 + ring} />
    </Svg>
  );
};
/* ================= shot 5: "I SAID ADVANCE..." (0.93 s): his face fills the screen, bloody and filthy, the field soft
   behind; his fist comes up into frame as he snarls the line; the camera creeps in. "GODDAMMIT!!" lands on the drop. */
export const SAID14_S = 0.93;
const SaidShot14: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, X = 1180, gy = ground14(X);
  const up = sm(seg(t, 0.05, 0.42)), FIST: Arm = [[-44, -440], [-66, -548]], LOW: Arm = [[-20, -320], [-30, -250]];
  const v = vox14("said", t + HIT14_S - SAID14_AT), face: Face13 = v >= 6 ? "fury" : v >= 3 ? "talk" : "stern";
  const cam: Cam = cl({ s: 4.4, cx: X + 14, cy: gy - 452 }, { s: 5.1, cx: X + 16, cy: gy - 448 }, sm(t / SAID14_S));
  const sk: P = [2.5 * Math.sin(t * 70), 2 * Math.cos(t * 57)];
  return (
    <Svg>
      <g transform={`translate(${sk[0]} ${sk[1]})`}>
        <defs><filter id="said14" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={7} /></filter></defs>
        <g filter="url(#said14)"><SideCam {...cam}><SetWorld14 f={f * 0.6} id="sw" army={0} /><FireHit14 x={X + 700} y={ground14(X + 700)} k={0.8 + t / 3} s={1.3} id="swb" /></SideCam></g>
        <SideCam {...cam}>
          <LitC id="swc" s={cam.s}><Commander14 x={X} y={gy} face={face} blood={1} dirt={1} lean={4 * Math.sin(t * 9)} armB={la(LOW, FIST, up)} armF={[[30, -320], [40, -250]]} wind={0.3} t={t} /></LitC>
        </SideCam>
        <Light14 f={f} rain={1} />
        <Rain13 f={f * 0.6} o={0.5} />
      </g>
      <Vig14 o={0.55} />
    </Svg>
  );
};
/* ================= shot 6: the montage (10 bars = 18.75 s, one hard cut per bar; the sky warms toward sunrise) =================
   1 GODDAMMIT!! he roars, fist up, his knights surge past him      2 his burnt horse gallops back to him, he swings up into the saddle
   3 he rides out in front again, the army behind                   4 the gate, front-on: the ram's blows crack it, the third bursts it open
   5 ladders up the wall: our knights climb, the first over the top cuts down a black knight
   6 in the courtyard the black knights drop their spears and run   7 the squire pulls our banner out of the mud
   8 the charge up the keep stair                                    9 on the keep top the banner passes hand to hand to him
   10 he plants it on the tower                                                                                      */
export const MONT14_S = 10 * BAR;
type RunK = { id: string; x: number; y: number; s: number; d: number; v?: number; sc?: number; eff?: number; face?: Face13; flip?: boolean; lean?: number; squire?: boolean; armF?: Arm; armB?: Arm; holdF?: React.ReactNode; holdB?: React.ReactNode; holdM?: React.ReactNode; legs?: Legs; shield?: boolean };
const RunK14: React.FC<RunK> = ({ id, x, y, s, d, v = 0, sc = 1, eff = 0.9, face = "charge", flip, lean = 0, squire, armF = GUARD_F, armB = SHIELD_B, holdF, holdB, holdM, legs, shield = true }) => {
  const rc = runCycle(Math.abs(d) / sc / runStride(eff), eff);
  return <g><Contact x={x} y={y} w={70 * sc} /><LitC id={id} s={s * sc}><Knight14 x={x} y={y} s={sc} v={v} squire={squire} flip={flip} face={face} t={d * 0.01} lean={rc.lean + lean} legsCustom={(legs ?? rc.legs) as never} footRoll={!legs}
    armF={armF} armB={armB} holdM={holdM ?? (shield && !squire ? <Shield14 x={34} y={-272} s={0.92} /> : undefined)} holdF={holdF === undefined ? (squire ? undefined : <Sword14 x={armF[1][0]} y={armF[1][1]} r={40} />) : holdF} holdB={holdB} /></LitC></g>;
};
const FIST14: Arm = [[-44, -440], [-66, -548]];
type MP = { t: number; f: number; dawn: number };
const M1: React.FC<MP> = ({ t, f, dawn }) => {
  const X = 1180, gy = ground14(X), punch = 1 - sm(seg(t, 0, 0.35)), cam: Cam = { s: 1.2 + 0.25 * punch, cx: X + 90, cy: gy - 330 }, sk = shake(t, 0, 30, 0.6);
  const v = vox14("said", t + HIT14_S + SAID14_S - SAID14_AT), face: Face13 = v >= 5 ? "roar" : "fury";
  const men = [[-500, 0, 640], [-900, 1, 700], [-300, 2, 600], [-1300, 0, 720], [-1050, 2, 660]] as const;
  const M = (i: number) => { const [x0, vv, sp] = men[i], x = X + x0 + sp * t; return <RunK14 key={i} id={`n1${i}`} x={x} y={ground14(x)} s={cam.s} d={x - x0} v={vv} armF={i % 2 ? SWORD_UP : GUARD_F} />; };
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="n1" dawn={dawn} army={0} />
        {[0, 2, 4].map(M)}
        <LitC id="n1c" s={cam.s}><Commander14 x={X} y={gy} face={face} blood={1} dirt={1} lean={-4} legsCustom={{ F: [[30, -106], [44, 4]], B: [[-18, -106], [-36, 4]], off: 4 } as never} armB={FIST14} armF={[[30, -320], [40, -250]]} wind={0.4} t={t} /></LitC>
        {[1, 3].map(M)}
      </SideCam>
      <Light14 f={f} dawn={dawn} rain={1 - dawn} /><Rain13 f={f} o={0.5 * (1 - dawn)} />
    </g>
  );
};
const M2: React.FC<MP> = ({ t, f, dawn }) => {
  // the horse comes back at the gallop from the left and slows beside him; he grabs the saddle and swings up; it wheels
  const X = 1300, gy = ground14(X), ARR = 0.85, k = c01(t / ARR), HX = lerp(X - 1500, X + 40, 1 - (1 - k) ** 2), gl = t < ARR ? 1 - k ** 2 : 0;
  const climb = sm(seg(t, 0.75, 1.3)), seated = t >= 1.3;
  const seatW: P = [HX + SEAT14[0], gy + SEAT14[1]];
  const rx = lerp(X - 120, seatW[0], climb), ry = lerp(gy, seatW[1], climb) - 120 * Math.sin(Math.PI * climb);
  const rider = <Commander14 x={0} y={0} face="fury" blood={1} dirt={1} legsCustom={RIDE14} lean={12} armF={FIST14.map((q) => [-q[0] + 10, q[1]]) as Arm} armB={REINS_B} wind={0.5} t={t} />;
  const cam: Cam = { s: 0.78, cx: X - 80, cy: gy - 420 };
  return (
    <g>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="n2" dawn={dawn} army={0} />
        <Contact x={HX} y={gy} w={260} o={0.35} />
        {!seated && <g><Contact x={rx} y={gy} /><LitC id="n2c" s={cam.s}><Commander14 x={rx} y={ry} face="fury" blood={1} dirt={1} lean={14 * climb} legsCustom={ll(STAND, RIDE14 as Legs, climb) as never} armF={la([[30, -320], [40, -250]], [[50, -330], [110, -300]], sm(seg(t, 0.5, 0.8)))} armB={la([[-20, -320], [-30, -250]], REINS_B, climb)} wind={0.3} t={t} /></LitC></g>}
        <LitC id="n2h" s={cam.s}><Horse14 x={HX} y={ground14(HX)} armor scorch={1} p={HX / (0.9 * HSTRIDE)} g={gl} rear={seated ? 0.5 * bump(t, 1.35, 1.85) : 0} neck={8 * Math.sin(t * 3)} t={t * 1.4} eye="wide" rider={seated ? rider : undefined} id="n2hx" /></LitC>
      </SideCam>
      <Light14 f={f} dawn={dawn} rain={1 - dawn} /><Rain13 f={f} o={0.45 * (1 - dawn)} />
    </g>
  );
};
const M3: React.FC<MP> = ({ t, f, dawn }) => {
  const V = 760, HX = 1500 + V * t, cam: Cam = { s: 0.5, cx: HX - 520, cy: ground14(HX) - 290 / 0.5 - 90 };
  const rider = <Commander14 x={0} y={0} face="roar" blood={1} dirt={1} legsCustom={RIDE14} lean={14} armF={FIST14.map((q) => [-q[0] + 20, q[1] + 20]) as Arm} armB={REINS_B} wind={0.9} t={t} />;
  return (
    <g transform={`translate(${2 * Math.sin(t * 61)} ${2 * Math.cos(t * 47)})`}>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="n3" dawn={dawn} army={0} />
        <ArmyRows mode="run" k={1} t={t + 0.4} x0={HX - 2900 - V * (t + 0.4)} x1={HX - 380 - V * (t + 0.4)} v={V * 0.98} s={cam.s} idp="n3a" />
        <Contact x={HX} y={ground14(HX)} w={260} o={0.35} />
        <LitC id="n3h" s={cam.s}><Horse14 x={HX} y={ground14(HX)} armor scorch={1} p={HX / HSTRIDE} g={1} t={t * 1.4} eye="wide" rider={rider} id="n3hx" /></LitC>
      </SideCam>
      <Light14 f={f} dawn={dawn} rain={1 - dawn} /><Rain13 f={f} o={0.4 * (1 - dawn)} />
    </g>
  );
};
const M4: React.FC<MP> = ({ t, f, dawn }) => {
  // the gate, front-on: three blows of the ram shake it, crack it, and the third bursts it open, splinters flying at us
  const hits = [0.3, 0.85, 1.35], n = hits.filter((h) => t >= h).length, gate = n === 0 ? 0 : n === 1 ? 0.35 : n === 2 ? 0.7 : 1;
  const sk = hits.reduce((a, h) => { const q = shake(t, h, h === 1.35 ? 30 : 14, 0.35); return [a[0] + q[0], a[1] + q[1]] as P; }, [0, 0] as P);
  const bu = t - 1.35, G = GF_GROUND, r = rng(91), spl = Array.from({ length: 14 }, () => [r() - 0.5, r(), r()]);
  const head = bu > 0 ? sm(c01(bu / 0.25)) : 0;
  const stag = (h: number) => hits.reduce((a, at) => a + (t >= at ? Math.max(0, 1 - (t - at) / 0.4) : 0), 0) * h;
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SetGateFront14 f={f} id="n4" gate={gate} ladders={false} dawn={dawn}>
        <LitC id="n4b0" s={0.62}><Black14 x={380} y={GF_TOP + 40} s={0.62} glow={0.6} lean={-8 * stag(1)} armF={SPEAR_F} armB={SPEAR_B} holdF={<Spear14 x={70} y={-316} r={-10} />} /></LitC>
        <LitC id="n4b1" s={0.62}><Black14 x={720} y={GF_TOP + 40} s={0.62} flip glow={0.6} lean={-8 * stag(1)} /></LitC>
      </SetGateFront14>
      {/* dust shaken down the wall on each blow */}
      {hits.map((h, j) => t >= h && t - h < 0.6 ? Array.from({ length: 10 }).map((_, i) => { const q = t - h, x = 260 + ((i * 97 + j * 31) % 560), y = G - 760 + 700 * q * q * 2.5; return <circle key={`${j}${i}`} cx={x} cy={y} r={4 + (i % 3) * 2} fill="#8a8070" opacity={0.7 * (1 - q / 0.6)} />; }) : null)}
      {/* the ram's iron head bursting through + splinters flying at camera */}
      {head > 0 && <g><circle cx={GF_GX} cy={G - 330} r={lerp(30, 150, head)} fill="#5a4630" stroke="#121416" strokeWidth={8} /><circle cx={GF_GX} cy={G - 330} r={lerp(20, 110, head)} fill="#6e767e" stroke="#121416" strokeWidth={6} /></g>}
      {bu > 0 && bu < 0.6 && spl.map(([vx, vy, rr], i) => { const q = bu, sz = 1 + q * 3; return <g key={i} transform={`translate(${GF_GX + vx * 1600 * q} ${G - 330 + (vy - 0.6) * 1200 * q + 900 * q * q}) rotate(${q * 900 * (rr - 0.5)}) scale(${sz})`}><rect x={-40} y={-9} width={80} height={18} fill={i % 2 ? "#6b4e32" : "#7a5e3e"} stroke="#121416" strokeWidth={3} /></g>; })}
      <Light14 f={f} dawn={dawn} />
      {bu >= 0 && bu < 0.15 && <rect width={W} height={H} fill="#ffd9a0" opacity={0.5 * (1 - bu / 0.15)} />}
    </g>
  );
};
/** a knight seen from behind climbing a front-facing ladder (olive surcoat, helmet dome, shield on his back) */
const BackKnight14: React.FC<{ x: number; y: number; s?: number; step: number; up?: number }> = ({ x, y, s = 1, step, up = 0 }) => {
  const INKC = "#121416", ph = Math.sin(step * Math.PI * 2), L = (sd: number) => Math.max(0, sd * ph);
  const Tube: React.FC<{ pts: P[]; c: string; w?: number }> = ({ pts, c, w = 22 }) => { const d = `M${pts.map((q) => q.join(",")).join(" L")}`;
    return <g><path d={d} stroke={INKC} strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>; };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((sd) => <Tube key={`l${sd}`} pts={[[sd * 14, -205], [sd * 34, -110 - 70 * L(sd)], [sd * 22, -10 - 90 * L(sd)]]} c="#4c5257" />)}
      <path d="M-42,-392 Q0,-402 42,-392 L50,-150 Q0,-140 -50,-150 Z" fill="#5a6349" stroke={INKC} strokeWidth={4} strokeLinejoin="round" />
      <g transform="translate(0 -290) scale(0.85)"><path d="M-62,-120 Q0,-138 62,-120 Q64,10 0,130 Q-64,10 -62,-120 Z" fill="#5a6349" stroke={INKC} strokeWidth={6} /><path d="M-50,-108 Q0,-122 50,-108" stroke="#c9b98a" strokeWidth={6} fill="none" /></g>
      {[-1, 1].map((sd) => <g key={`a${sd}`}><Tube pts={[[sd * 34, -372], [sd * 56, -440 - 40 * L(-sd) - 60 * up], [sd * 52, -520 - 70 * L(-sd) - 80 * up]]} c="#4c5257" /><circle cx={sd * 52} cy={-520 - 70 * L(-sd) - 80 * up} r={12} fill="#ffffff" stroke={INKC} strokeWidth={3.4} /></g>)}
      <circle cx={0} cy={-440} r={46} fill="#ffffff" stroke={INKC} strokeWidth={4.4} />
      <path d="M-50,-440 Q-50,-500 0,-504 Q50,-500 50,-440 Z" fill="#8a929b" stroke={INKC} strokeWidth={4} /><path d="M-50,-446 L50,-446" stroke={INKC} strokeWidth={4} />
    </g>
  );
};
const M5: React.FC<MP> = ({ t, f, dawn }) => {
  // ladders up the wall face; two knights climb; the first goes over the top and the black knight there is cut down
  const SC = 0.62, climbers = [{ l: 0, t0: 0, sp: 0.62 }, { l: 1, t0: 0.15, sp: 0.5 }, { l: 0, t0: 0.7, sp: 0.55 }];
  const OVER = 1.25, cut = t >= OVER, ck = sm(seg(t, OVER, OVER + 0.45));
  const cam = { s: 1 };
  return (
    <g>
      <SetGateFront14 f={f} id="n5" gate={0} dawn={dawn}>
        <g transform={cut ? `translate(${-40 * ck} ${260 * ck * ck}) rotate(${-50 * ck} 330 ${GF_TOP + 40})` : ""}><LitC id="n5b0" s={SC}><Black14 x={330} y={GF_TOP + 40} s={SC} glow={0.6} flip={false} armF={cut ? [[30, -380], [10, -440]] : SPEAR_F} armB={SPEAR_B} holdF={cut ? undefined : <Spear14 x={70} y={-316} r={20} />} /></LitC></g>
        <LitC id="n5b1" s={SC}><Black14 x={760} y={GF_TOP + 40} s={SC} flip glow={0.6} lean={6 * Math.sin(t * 3)} armF={SPEAR_F} armB={SPEAR_B} holdF={<Spear14 x={70} y={-316} r={30} />} /></LitC>
      </SetGateFront14>
      {climbers.map((c, i) => { const [a, b] = GF_LADDERS[c.l], k = Math.min(1, Math.max(0, (t - c.t0) * c.sp)), kk = i === 0 ? Math.min(k, 0.93) : Math.min(k, 0.9);
        const x = lerp(a[0], b[0], kk), y = lerp(a[1], b[1], kk) + 210 * SC, over = i === 0 && t > OVER - 0.2;
        return <LitC key={i} id={`n5c${i}`} s={SC}><BackKnight14 x={x} y={y + (over ? -60 * sm(seg(t, OVER - 0.2, OVER)) : 0)} s={SC} step={(t - c.t0) * 2.2} up={over ? 1 : 0} /></LitC>; })}
      {cut && t - OVER < 0.15 && <path d={`M250,${GF_TOP - 40} L420,${GF_TOP + 120}`} stroke="#ffffff" strokeWidth={10} opacity={1 - (t - OVER) / 0.15} strokeLinecap="round" />}
      <Light14 f={f} dawn={dawn} />
      <Vig14 o={0.3 + 0 * cam.s} />
    </g>
  );
};
const M6: React.FC<MP> = ({ t, f, dawn }) => {
  // the courtyard: three black knights drop their spears, put their hands up, then turn and run; our knights pour in
  const SC = 0.62, G = KF_GROUND, xs = [430, 620, 800], drop = 0.25, turn = 0.95, go = Math.max(0, t - turn);
  const UP_F: Arm = [[44, -430], [56, -520]], UP_B: Arm = [[-30, -430], [-40, -520]], hands = sm(seg(t, 0.4, 0.65));
  return (
    <g>
      <SetKeepFront14 f={f} id="n6" dawn={dawn} noCata />
      {xs.map((x0, i) => { const rk = c01((t - drop - i * 0.05) / 0.4), sx = x0 - 50 * SC, sy = G - lerp(320, 6, rk * rk) * SC;
        return t > drop ? <g key={`s${i}`} transform={`translate(${sx} ${sy}) rotate(${lerp(-10, -88, rk)}) scale(${SC})`}><Spear14 x={0} y={0} r={0} /></g> : null; })}
      {xs.map((x0, i) => { const x = t >= turn ? x0 + go * 700 * (1 + 0.12 * i) : x0, rc = runCycle(go * 700 / SC / runStride(0.95), 0.95), on = t >= turn;
        return <g key={i}><Contact x={x} y={G} w={44} /><LitC id={`n6e${i}`} s={SC}><Black14 x={x} y={G} s={SC} flip={!on} glow={0.5} lean={on ? rc.lean + 8 : 0} legsCustom={(on ? rc.legs : STAND) as never} footRoll={on}
          armF={on ? [[40, -330], [80, -300]] : t < drop ? SPEAR_F : la(SPEAR_F, UP_F, hands)} armB={on ? [[-30, -320], [-60, -280]] : t < drop ? SPEAR_B : la(SPEAR_B, UP_B, hands)} holdF={t < drop ? <Spear14 x={70} y={-316} r={-10} /> : undefined} /></LitC></g>; })}
      {[[-200, 0], [-420, 1], [-640, 2]].map(([x0, v], i) => { const x = x0 + 760 * Math.max(0, t - 0.85); return t > 0.85 ? <RunK14 key={i} id={`n6k${i}`} x={x} y={G} s={1} sc={SC} d={x} v={v} armF={i === 1 ? SWORD_UP : GUARD_F} /> : null; })}
      <Light14 f={f} dawn={dawn} />
    </g>
  );
};
const M7: React.FC<MP> = ({ t, f, dawn }) => {
  const FXb = 1650, gy = ground14(FXb), up = sm(seg(t, 0.35, 1.35)), kidUp = sm(seg(t, 0.7, 1.5));
  const r = 88 * (1 - up), flat = 1 - sm(seg(t, 0.35, 0.6)), wind = sm(seg(t, 0.8, 1.6));
  const KX = FXb - 70, armF: Arm = la([[60, -280], [110, -200]], FLAG_F, up), armB: Arm = la([[50, -260], [100, -170]], FLAG_B, up);
  const cam: Cam = cl({ s: 1.3, cx: FXb + 120, cy: gy - 220 }, { s: 1.15, cx: FXb + 60, cy: gy - 380 }, sm(seg(t, 0.4, 1.6)));
  return (
    <g>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="n7" dawn={dawn} army={0} />
        <Flag13 x={FXb} y={gy} r={r} t={t * 2} wind={wind} flat={flat} mud={1} />
        <Contact x={KX} y={gy} />
        <LitC id="n7k" s={cam.s}><Knight14 x={KX} y={gy} squire face={t < 1.1 ? "charge" : "proud"} dirt={0.8} legsCustom={ll(KNEEL as Legs, STAND, kidUp) as never} lean={16 * (1 - kidUp)} armF={armF} armB={armB} /></LitC>
      </SideCam>
      <Light14 f={f} dawn={dawn} rain={0.6 - dawn * 0.6} />
    </g>
  );
};
const M8: React.FC<MP> = ({ t, f, dawn }) => {
  // the charge up the keep's outside stair: he leads (fist up), the squire with the banner right behind, the knights after
  const SC = 0.62, V = 330, stairPos = (x: number) => kfStair(x);
  const run = [[0, "cmd"], [-150, "sq"], [-290, 0], [-430, 1], [-570, 2], [-700, 0]] as const;
  return (
    <g>
      <SetKeepFront14 f={f} id="n8" dawn={dawn} noCata />
      {run.map(([dx, who], i) => { const x = Math.min(560, 140 + dx + V * t), y = stairPos(x), d = 140 + dx + V * t;
        if (who === "cmd") { const rc = runCycle(d / SC / runStride(0.6), 0.6); return <g key={i}><Contact x={x} y={y} w={44} /><LitC id="n8c" s={SC}><Commander14 x={x} y={y} s={SC} face="roar" blood={1} dirt={1} lean={rc.lean + 14} legsCustom={rc.legs as never} footRoll armF={[[46, -330], [20, -320]]} armB={FIST14} wind={0.6} t={t} /></LitC></g>; }
        if (who === "sq") return <RunK14 key={i} id="n8q" x={x} y={y} s={1} sc={SC} d={d} squire face="charge" lean={10} armF={FLAG_F} armB={FLAG_B} holdF={null} holdB={<Flag13 x={86} y={-60} t={t * 2} wind={1} mud={1} />} />;
        return <RunK14 key={i} id={`n8k${i}`} x={x} y={y} s={1} sc={SC} d={d + i * 90} v={who as number} lean={10} armF={i % 2 ? SWORD_UP : GUARD_F} />; })}
      <Light14 f={f} dawn={dawn} />
    </g>
  );
};
const KT = KEEP_TOP - 20;
const M9: React.FC<MP> = ({ t, f, dawn }) => {
  const XK = TOP_X14 - 260, XS = TOP_X14 - 130, XC = TOP_X14, P1 = [0.45, 0.8], P2 = [1.1, 1.45];
  const k1 = sm(seg(t, P1[0], P1[1])), k2 = sm(seg(t, P2[0], P2[1]));
  const holder = t < P1[1] ? 0 : t < P2[1] ? 1 : 2, px = lerp(lerp(XK + 86, XS + 86, k1), XC + 86, k2), py = KT - 60;
  const reach: Arm = [[60, -380], [110, -430]];
  const cam: Cam = { s: 0.95, cx: TOP_X14 - 120, cy: KT - 360 };
  return (
    <g>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="n9" dawn={dawn} army={0} gate={1} />
        <Flag13 x={px} y={py} r={4 * Math.sin(t * 3)} t={t * 2} wind={1} mud={1} />
        <Contact x={XK} y={KT} /><LitC id="n9k" s={cam.s}><Knight14 x={XK} y={KT} squire face="proud" dirt={0.8} armF={holder === 0 ? FLAG_F : [[30, -320], [40, -250]]} armB={holder === 0 ? FLAG_B : [[-20, -320], [-30, -250]]} /></LitC>
        <Contact x={XS} y={KT} /><LitC id="n9s" s={cam.s}><Knight14 x={XS} y={KT} v={1} face="stern" dirt={0.5} armF={holder === 1 ? FLAG_F : t > P1[0] - 0.25 && holder === 0 ? reach : GUARD_F} armB={holder === 1 ? FLAG_B : SHIELD_B} /></LitC>
        <Contact x={XC} y={KT} /><LitC id="n9c" s={cam.s}><Commander14 x={XC} y={KT} face={holder === 2 ? "proud" : "stern"} blood={1} dirt={1} armF={holder === 2 ? FLAG_F : t > P2[0] - 0.25 ? reach : [[30, -320], [40, -250]]} armB={holder === 2 ? FLAG_B : [[-20, -320], [-30, -250]]} wind={0.4} t={t} /></LitC>
      </SideCam>
      <Light14 f={f} dawn={dawn} />
    </g>
  );
};
const M10: React.FC<MP> = ({ t, f, dawn }) => {
  const X = TOP_X14 - 90, gy = KT, PLANT = 0.85, lift = sm(seg(t, 0, 0.6)), down = t >= PLANT, ad = Math.max(0, t - PLANT);
  const poleX = X + 86, poleY = down ? gy + 30 : gy - 60 - 160 * lift + 220 * sm(seg(t, 0.65, PLANT));
  const UPF: Arm = [[70, -430], [92, -560]], UPB: Arm = [[60, -380], [88, -470]];
  const armF: Arm = down ? [[66, -380], [86, -440]] : la(FLAG_F, UPF, lift), armB: Arm = down ? [[-20, -320], [-30, -250]] : la(FLAG_B, UPB, lift);
  const cam: Cam = cl({ s: 0.95, cx: X + 60, cy: gy - 420 }, { s: 0.8, cx: X + 80, cy: gy - 470 }, sm(seg(t, PLANT, BAR)));
  const sk = shake(t, PLANT, 22, 0.45);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="n10" dawn={dawn} army={0} gate={1} />
        <Flag13 x={poleX} y={poleY} t={t * 2.5} wind={down ? 1 : 0.6} mud={1} />
        {down && ad < 0.5 && [[-50, 0], [-20, 1], [30, 2], [60, 3]].map(([dx, k]) => <circle key={k} cx={poleX + dx * (1 + ad * 3)} cy={gy - 20 - 220 * ad + 900 * ad * ad} r={8} fill="#6a6a6e" stroke="#121416" strokeWidth={2} />)}
        <Contact x={X} y={gy} />
        <LitC id="n10c" s={cam.s}><Commander14 x={X} y={gy} face={down ? "proud" : "fury"} blood={1} dirt={1} legsCustom={(down ? { F: [[30, -106], [44, 4]], B: [[-18, -106], [-36, 4]], off: 4 } : STAND) as never} armF={armF} armB={armB} wind={0.5} t={t} /></LitC>
      </SideCam>
      <Light14 f={f} dawn={dawn} />
    </g>
  );
};
/* ---------- sword fighting: pose keys, blade geometry, clash sparks ---------- */
type SP = { a: Arm; r: number };
const poseAt = (t: number, keys: [number, SP][]): SP => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, p0] = keys[i - 1], [t1, p1] = keys[i], k = sm((t - t0) / (t1 - t0)); return { a: la(p0.a, p1.a, k), r: lerp(p0.r, p1.r, k) }; }
  return keys[keys.length - 1][1];
};
/** a point `u` (0 hilt .. 1 tip) along a held sword, in world space */
const bladePt = (ox: number, oy: number, p: SP, flip: boolean, s: number, u: number): P => {
  const sg = flip ? -1 : 1, hx = ox + sg * p.a[1][0] * s, hy = oy + p.a[1][1] * s, rr = p.r * Math.PI / 180, L = 268 * s * u;
  return [hx + sg * Math.sin(rr) * L, hy - Math.cos(rr) * L];
};
const Spark14: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k < 0 || k > 1) return null;
  const o = 1 - k, R = (40 + 200 * k) * s;
  return <g opacity={o}>
    <circle cx={x} cy={y} r={(70 + 60 * k) * s} fill="#fff4c8" opacity={0.55 * o} />
    {Array.from({ length: 10 }).map((_, i) => { const an = i * 0.63 + 0.3, r0 = R * 0.35, r1 = R * (0.8 + 0.4 * ((i * 7) % 3) / 2);
      return <path key={i} d={`M${x + Math.cos(an) * r0},${y + Math.sin(an) * r0} L${x + Math.cos(an) * r1},${y + Math.sin(an) * r1 + 60 * k * k * s}`} stroke={i % 2 ? "#ffd35a" : "#ffffff"} strokeWidth={7 * s} strokeLinecap="round" />; })}
    <circle cx={x} cy={y} r={22 * s * (1 - k * 0.5)} fill="#ffffff" />
  </g>;
};
// his men's poses (facing right, sword hand space)
const S_READY: SP = { a: [[44, -330], [80, -360]], r: 40 }, S_RAISE: SP = { a: [[20, -440], [0, -540]], r: -40 }, S_HI: SP = { a: [[60, -430], [100, -480]], r: 60 };
const S_BACK: SP = { a: [[20, -360], [-40, -380]], r: -100 }, S_MID: SP = { a: [[60, -380], [110, -410]], r: 80 }, S_BLOCK: SP = { a: [[56, -420], [96, -480]], r: 15 };
const S_WIND: SP = { a: [[30, -450], [-10, -540]], r: -50 }, S_CUT: SP = { a: [[66, -380], [130, -340]], r: 140 };
/** a duel on the ground between one of ours (facing right) and a black knight: clashes at cl[], then ours cuts him down at kill */
const duelPoses = (t: number, cl: number[], kill: number) => {
  const ours: [number, SP][] = [[0, S_READY]], theirs: [number, SP][] = [[0, S_READY]];
  cl.forEach((c, i) => { const att = i % 2 === 0;   // even: ours attacks, they block; odd: they attack, ours blocks
    const A = att ? ours : theirs, D = att ? theirs : ours; A.push([c - 0.22, S_RAISE], [c, S_HI]); D.push([c - 0.12, S_BLOCK], [c, S_BLOCK]);
    A.push([c + 0.12, S_READY]); D.push([c + 0.14, S_READY]); });
  ours.push([kill - 0.2, S_WIND], [kill, S_CUT], [kill + 0.4, S_CUT]);
  return { o: poseAt(t, ours), e: poseAt(t, theirs) };
};
const Duel14: React.FC<{ t: number; xo: number; xe: number; y: number; s: number; sc: number; cl: number[]; kill: number; v?: number; id: string; spark?: boolean; mirror?: boolean }> = ({ t, xo, xe, y, s, sc, cl, kill, v = 0, id, spark = true, mirror }) => {
  // mirror: ours faces left (on the right), the black knight faces right
  const { o, e } = duelPoses(t, cl, kill), c = crumple(t, kill + 0.05, mirror ? -1 : 1), fo = !!mirror, fe = !mirror;
  const step = (i: number) => cl.reduce((acc, cc, j) => acc + (j % 2 === i ? 24 * bump(t, cc - 0.25, cc + 0.1) : 0), 0);
  const sg = mirror ? -1 : 1, XO = xo + sg * step(0), XE = xe - sg * step(1);
  const sparks = cl.map((cc) => { const k = (t - cc) / 0.22; if (k < 0 || k > 1) return null;
    const a = bladePt(XO, y, o, fo, sc, 0.75), b = bladePt(XE, y, e, fe, sc, 0.75); return <Spark14 key={cc} x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2} k={k} s={sc} />; });
  return <g>
    <Contact x={XE + sg * 160 * c.k3 * sc} y={y} w={lerp(70, 170, c.k3) * sc} />
    <g transform={`rotate(${c.on ? c.rot : 0} ${XE + sg * 40 * sc} ${y})`}><LitC id={`${id}e`} s={s * sc}><Black14 x={XE} y={y} s={sc} flip={fe} glow={0.5} lean={c.on ? c.lean : 0} legsCustom={(c.on ? c.legs : { F: [[40, -106], [62, 2]], B: [[-30, -106], [-50, 2]], off: 0 }) as never}
      armF={c.on ? c.arms[0] : e.a} armB={c.on ? c.arms[1] : [[20, -330], [50, -300]]} holdF={c.on ? undefined : <Sword14 x={e.a[1][0]} y={e.a[1][1]} r={e.r} glint={0.4} />} /></LitC></g>
    {c.on && (() => { const q = c3(t - kill - 0.05), px = XE + sg * 120 * q * sc, py = y - lerp(400, 8, q * q) * sc; return <g transform={`translate(${px} ${py}) rotate(${sg * lerp(30, 100, q)}) scale(${sc})`}><Sword14 x={0} y={0} r={0} glint={0.3} /></g>; })()}
    <Contact x={XO} y={y} w={70 * sc} />
    <LitC id={`${id}o`} s={s * sc}><Knight14 x={XO} y={y} s={sc} v={v} flip={fo} face={t > kill ? "fury" : "charge"} dirt={0.5} lean={t > kill - 0.2 && t < kill + 0.2 ? 10 : 0}
      legsCustom={{ F: [[40, -106], [62, 2]], B: [[-30, -106], [-50, 2]], off: 0 } as never} armF={o.a} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />} holdF={<Sword14 x={o.a[1][0]} y={o.a[1][1]} r={o.r} blood={t > kill + 0.03 ? 1 : 0} />} /></LitC>
    {spark && sparks}
  </g>;
};
const c3 = (u: number) => c01(u / 0.45);
const duelShake = (t: number, cl: number[], kill: number, a = 14) => [...cl, kill].reduce((acc, at) => { const q = shake(t, at, at === kill ? a * 1.6 : a, 0.3); return [acc[0] + q[0], acc[1] + q[1]] as P; }, [0, 0] as P);

/* beat 3: the commander's duel from the saddle: a black knight lunges at him twice, he parries both, then cuts him down; the horse rears */
const D3: React.FC<MP> = ({ t, f, dawn }) => {
  const HX = 1300, gy = ground14(HX), seat: P = [HX + SEAT14[0], gy + SEAT14[1]], BX = seat[0] + 560;
  const C1 = 0.38, C2 = 0.82, KILL = 1.18;
  const C_READY: SP = { a: [[50, -400], [90, -430]], r: 60 }, C_HI: SP = { a: [[56, -440], [100, -520]], r: 82 }, C_LOW: SP = { a: [[60, -340], [120, -300]], r: 150 };
  const C_WIND: SP = { a: [[30, -450], [-10, -540]], r: -50 }, C_CUT: SP = { a: [[66, -380], [140, -340]], r: 125 }, C_UP: SP = { a: SWORD_UP, r: 14 };
  const cp = poseAt(t, [[0, C_READY], [0.24, C_HI], [C1 + 0.05, C_HI], [C2 - 0.14, C_LOW], [C2 + 0.04, C_LOW], [KILL - 0.2, C_WIND], [KILL, C_CUT], [KILL + 0.25, C_CUT], [KILL + 0.5, C_UP]]);
  const B_HI: SP = { a: [[60, -430], [90, -480]], r: 50 }, B_MIDb: SP = { a: [[60, -380], [110, -420]], r: 75 };
  const bp = poseAt(t, [[0, S_READY], [0.2, S_RAISE], [C1, B_HI], [C1 + 0.12, S_READY], [C2 - 0.22, S_BACK], [C2, B_MIDb], [C2 + 0.15, S_READY], [KILL, S_RAISE]]);
  const c = crumple(t, KILL + 0.04, 1);
  const lunge = 40 * bump(t, C1 - 0.2, C1 + 0.15) + 50 * bump(t, C2 - 0.2, C2 + 0.15), bx = BX - lunge;
  const rear = 0.55 * bump(t, KILL + 0.3, BAR), punch = [C1, C2, KILL].reduce((a, at) => a + (t >= at ? 0.06 * Math.max(0, 1 - (t - at) / 0.2) : 0), 0);
  const cam: Cam = { s: 0.82 * (1 + punch), cx: (seat[0] + bx) / 2 - 60, cy: gy - 520 }, sk = duelShake(t, [C1, C2], KILL, 16);
  const tipC = (u: number) => bladePt(seat[0], seat[1], cp, false, 1, u), tipB = (u: number) => bladePt(bx, ground14(bx), bp, true, 1, u);
  const sp = (at: number) => { const k = (t - at) / 0.22, a = tipC(0.7), b = tipB(0.75); return <Spark14 x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2} k={k} s={1.1} />; };
  // distant clashes behind them
  const far = [[HX - 900, 0.1], [HX - 300, 0.55], [HX + 1300, 0.3]] as const;
  const rider = <Commander14 x={0} y={0} face={t > KILL ? "roar" : "fury"} blood={1} dirt={1} legsCustom={RIDE14} lean={t > KILL - 0.2 && t < KILL + 0.2 ? 18 : 8} armF={cp.a} armB={REINS_B}
    holdF={<Sword14 x={cp.a[1][0]} y={cp.a[1][1]} r={cp.r} blood={t > KILL + 0.03 ? 1 : 0} />} wind={0.6} t={t} />;
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="d3" dawn={dawn} army={0} />
        {far.map(([x, off], i) => { const lt = (t + off) % 0.9; return <g key={i} opacity={0.85}><Duel14 t={lt + 0.3} xo={x} xe={x + 230} y={ground14(x) - 90} s={cam.s} sc={0.62} cl={[0.4, 0.8]} kill={9} v={i % 3} id={`d3f${i}`} mirror={i === 2} /></g>; })}
        <Contact x={HX} y={gy} w={260} o={0.4} />
        <LitC id="d3h" s={cam.s}><Horse14 x={HX} y={gy} armor scorch={1} p={0.1} g={0} rear={rear} neck={6 * Math.sin(t * 4)} t={t * 1.4} eye="wide" rider={rider} id="d3hx" /></LitC>
        <Contact x={bx + 160 * c.k3} y={ground14(bx)} w={lerp(70, 170, c.k3)} />
        <g transform={`rotate(${c.on ? c.rot : 0} ${bx + 40} ${ground14(bx)})`}><LitC id="d3b" s={cam.s}><Black14 x={bx} y={ground14(bx)} flip glow={0.7} lean={c.on ? c.lean : -6 * (lunge / 50)} legsCustom={(c.on ? c.legs : { F: [[40, -106], [70, 2]], B: [[-30, -106], [-56, 2]], off: 0 }) as never}
          armF={c.on ? c.arms[0] : bp.a} armB={c.on ? c.arms[1] : [[20, -330], [50, -300]]} holdF={c.on ? undefined : <Sword14 x={bp.a[1][0]} y={bp.a[1][1]} r={bp.r} glint={0.4} />} /></LitC></g>
        {c.on && (() => { const q = c3(t - KILL), px = bx + 160 * q, py = ground14(bx) - lerp(480, 8, q * q); return <g transform={`translate(${px} ${py}) rotate(${lerp(60, 100, q)})`}><Sword14 x={0} y={0} r={0} glint={0.3} /></g>; })()}
        {sp(C1)}{sp(C2)}
        {t >= KILL && t < KILL + 0.12 && (() => { const a = tipC(0.2), b = tipC(1); return <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#ffffff" strokeWidth={14} opacity={1 - (t - KILL) / 0.12} strokeLinecap="round" />; })()}
      </SideCam>
      <Light14 f={f} dawn={dawn} rain={1 - dawn} /><Rain13 f={f} o={0.4 * (1 - dawn)} />
    </g>
  );
};
/* beat 6: the courtyard melee, front-on: two of our knights cross swords with black knights, sparks, and cut them down */
const D6: React.FC<MP> = ({ t, f, dawn }) => {
  const SC = 0.62, G = KF_GROUND;
  const sk = duelShake(t, [0.3, 0.45, 0.68, 0.85], 1.05, 8);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SetKeepFront14 f={f} id="d6" dawn={dawn} noCata />
      <Duel14 t={t} xo={250} xe={420} y={G} s={1} sc={SC} cl={[0.3, 0.68, 1.0]} kill={1.25} v={0} id="d6a" />
      <Duel14 t={t} xo={860} xe={680} y={G} s={1} sc={SC} cl={[0.45, 0.85]} kill={1.05} v={1} id="d6b" mirror />
      {[[-160, 2], [-360, 0]].map(([x0, v], i) => { const x = x0 + 700 * Math.max(0, t - 1.2); return t > 1.2 ? <RunK14 key={i} id={`d6k${i}`} x={x} y={G} s={1} sc={SC} d={x} v={v} armF={SWORD_UP} /> : null; })}
      <Light14 f={f} dawn={dawn} />
    </g>
  );
};
const MONT14 = [M1, M2, D3, M4, M5, D6, M7, M8, M9, M10];
const MontShot14: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, b = Math.min(9, Math.floor(t / BAR)), tb = t - b * BAR, dawn = Math.min(0.8, (b + tb / BAR) * 0.085);
  const M = MONT14[b];
  return <Svg><M t={tb} f={f} dawn={dawn} /></Svg>;
};
/* ================= shot 7: sunrise on the keep top (4.77 s) =================
   wide on the tower top: the commander, bloodied and alive, stands under our planted banner with the sun coming up behind;
   his knights and the squire around him cheer and thrust their swords up; the camera eases back; hold, then fade to black. */
export const SUN14_S = 4.77;
const SunShot14: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, X = TOP_X14 - 90, gy = KT, poleX = X + 86, dawn = lerp(0.85, 1, sm(t / SUN14_S));
  const cam: Cam = cl({ s: 0.66, cx: X + 160, cy: gy - 380 }, { s: 0.52, cx: X + 260, cy: gy - 440 }, sm(seg(t, 0, SUN14_S)));
  const fade = sm(seg(t, SUN14_S - 1.1, SUN14_S));
  const men = [[-330, 0, false, 0.0], [270, 2, true, 0.15], [430, 1, true, 0.45]] as const;
  const sunY = gy - lerp(620, 1000, sm(t / SUN14_S)), sunX = X + 380;
  return (
    <Svg>
      <SideCam {...cam}>
        <SetWorld14 f={f} id="sun" dawn={dawn} army={0} gate={1} fires={0.3} />
        <defs><radialGradient id="sunG"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.95} /><stop offset="35%" stopColor="#ffc46a" stopOpacity={0.5} /><stop offset="100%" stopColor="#ff9a4a" stopOpacity={0} /></radialGradient></defs>
        <circle cx={sunX} cy={sunY} r={900} fill="url(#sunG)" /><circle cx={sunX} cy={sunY} r={150} fill="#fff1c4" />
        <Flag13 x={poleX} y={gy + 30} t={t * 2} wind={1} mud={1} />
        {men.map(([dx, v, flip, ph], i) => { const x = X + dx, cheer = Math.max(0, Math.sin((t + ph) * 5.5)), up = sm(seg(t, 0.1 + ph * 0.4, 0.4 + ph * 0.4)), arm = la(GUARD_F, SWORD_UP, up);
          return <g key={i}><Contact x={x} y={gy} /><LitC id={`sn${i}`} s={cam.s}><Knight14 x={x} y={gy - 18 * cheer * up} v={v} flip={flip} face={cheer > 0.3 ? "shout" : "proud"} dirt={0.6}
            armF={arm} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />} holdF={<Sword14 x={arm[1][0]} y={arm[1][1]} r={lerp(40, 14, up)} />} /></LitC></g>; })}
        <Contact x={X - 175} y={gy} /><LitC id="snk" s={cam.s}><Knight14 x={X - 175} y={gy} squire face="proud" dirt={0.8} tilt={-14} armF={[[40, -330], [58, -270]]} armB={[[-20, -320], [-30, -250]]} /></LitC>
        <Contact x={X} y={gy} />
        <LitC id="snc" s={cam.s}><Commander14 x={X} y={gy} face="proud" blood={1} dirt={1} tilt={-6} lean={2 * Math.sin(t * 2)} armF={[[66, -380], [86, -440]]} armB={[[-20, -320], [-30, -250]]} wind={0.5} t={t} /></LitC>
      </SideCam>
      <Light14 f={f} dawn={dawn} />
      {fade > 0 && <rect width={W} height={H} fill="#000" opacity={fade} />}
    </Svg>
  );
};
export const D14M: { id: string; frames: number; el: React.FC<{ f: number }> }[] = [
  { id: "hook", frames: Math.round(HOOK14_S * 60), el: HookShot14 },
  { id: "speech", frames: Math.round(SPEECH14_S * 60), el: SpeechShot14 },
  { id: "charge", frames: Math.round(CHARGE14_S * 60), el: ChargeShot14 },
  { id: "hit", frames: Math.round(HIT14_S * 60), el: HitShot14 },
  { id: "said", frames: Math.round(SAID14_S * 60), el: SaidShot14 },
  { id: "montage", frames: Math.round(MONT14_S * 60), el: MontShot14 },
  { id: "sunrise", frames: Math.round(SUN14_S * 60), el: SunShot14 },
];
export const Day14Motion: React.FC<{ i: number }> = ({ i }) => { const f = useCurrentFrame() / 2; const M = D14M[i]; return <M.el f={f} />; };

/* bold captions (as Day 13), timed to the real takes; drawn over the finished cut as one transparent overlay */
type Cue14 = [number, number, string[], boolean?, number?];
const CAPS14: Record<string, Cue14[]> = {
  speech: [[1.5, 3.55, ["LOOK AT THE MEN", "LYING IN THAT MUD."]], [3.88, 5.75, ["THEY DIDN'T DIE", "SO WE COULD RUN!"]], [6.12, 7.08, ["TODAY..."]], [7.08, 9.3, ["WE FINISH", "WHAT THEY STARTED!"]]],
  charge: [[0.85, 2.7, ["ADVANCE!!"], true]],
  hit: [[ERW14_AT + 0.05, ERW14_AT + 2.9, ["COMMANDER", "ERWIN!!"], true], [SAID14_AT, SAID14_AT + 0.6, ["I SAID..."]], [SAID14_AT + 0.6, HIT14_S, ["I SAID", "ADVANCE..."]]],
  said: [[0, SAID14_S, ["I SAID", "ADVANCE..."], false, 1440]],
  montage: [[0, 1.1, ["GODDAMMIT!!"], true]],
};
const BOLD14 = BOLD;
const Caps14: React.FC<{ id: string; t: number }> = ({ id, t }) => {
  const c = (CAPS14[id] ?? []).find(([a, b]) => t >= a && t < b); if (!c) return null;
  const [a, , lines, big, yc = 1250] = c, fs = Math.min(big ? 150 : 92, 990 / (0.7 * Math.max(...lines.map((l) => l.length)))), pop = 0.82 + 0.18 * sm((t - a) / 0.09), y0 = yc - ((lines.length - 1) * fs * 1.1) / 2;
  return <AbsoluteFill><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
    <g transform={`translate(540 ${y0}) scale(${pop}) translate(-540 ${-y0})`}>
      {lines.map((s, k) => <text key={k} x={540} y={y0 + k * fs * 1.1} textAnchor="middle" fontFamily={BOLD14} fontWeight={800} fontSize={fs} letterSpacing={2}
        fill={big ? "#ffb347" : "#fffaf2"} stroke="#0b0806" strokeWidth={big ? 16 : 12} strokeLinejoin="round" paintOrder="stroke">{s}</text>)}
    </g></svg></AbsoluteFill>;
};
export const D14_TOTAL = D14M.reduce((a, m) => a + m.frames, 0);
export const Day14Caps: React.FC = () => {
  let fr = useCurrentFrame(), k = 0;
  while (k < D14M.length - 1 && fr >= D14M[k].frames) { fr -= D14M[k].frames; k++; }
  return <Caps14 id={D14M[k].id} t={fr / 60} />;
};
