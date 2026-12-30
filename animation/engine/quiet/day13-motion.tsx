// Day 13 ("ADVANCE", rifle era) motion tests, silent, 30 fps timing (rendered at 60). f = frame in 30 fps units, t = seconds.
// Music grid: 128 BPM, one bar = 1.875 s; every shot cut lands on a bar line (pack v1).
//   hook  0-7.5 s, 4 bars, one beat per bar, hard cuts (we're LOSING):
//         1 wide field: our men charge into the wire, the MG cuts two of them down, a shell bursts behind
//         2 our trench: a shell lands on the parapet, sandbags fly, a man is thrown, the others duck
//         3 close: the young soldier pressed against the wall, hands over his helmet, shaking; dirt rains down
//         4 slow motion: the flag-bearer is hit, our red flag tips over and falls into the mud
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { W, H, rng, BOLD } from "./kit";
import { SideCam } from "./day10-sets";
import { Lit10 } from "./day10-keys";
import { runCycle, runStride } from "./day04-cast";
import { Rifle11 } from "./day11-props";
import { CROUCH } from "./day11-cast";
import { Tracers } from "./day11-sets";
import { Soldier13, Commander13, Enemy13, Flag13, HOLD_F, HOLD_B, KNEEL, SPEAK_F, SPEAK_B, RAISE_F, POINT_F, PUSHUP_F, FLAG_F, FLAG_B, BLOOD13, type Face13 } from "./day13-cast";
import { Pistol12 } from "./day12-cast";
import { SetTrench13, TrenchLight13, SetField13, FieldLight13, Blast13, Rain13, ground13, surface13, NEST13_MUZZLE, NEST13_POS, T_FLOOR, T_STEP, T_TOP, FIRE13, Tank13, EN_T0, EN_T1, NEST_X13, TOP_X } from "./day13-sets";
import { Smoke } from "./day05-sets";

type P = [number, number]; type Arm = [P, P]; type Legs = { F: [P, P]; B: [P, P]; off: number }; type Cam = { s: number; cx: number; cy: number };
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lp = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const ll = (a: Legs, b: Legs, k: number): Legs => ({ F: [lp(a.F[0], b.F[0], k), lp(a.F[1], b.F[1], k)], B: [lp(a.B[0], b.B[0], k), lp(a.B[1], b.B[1], k)], off: lerp(a.off, b.off, k) });
const shake = (t: number, at: number, a: number, d = 0.3): P => { const k = t >= at ? Math.max(0, 1 - (t - at) / d) : 0; return [a * k * Math.sin(t * 93), a * k * Math.cos(t * 71)]; };
const STAND: Legs = { F: [[16, -106], [22, 4]], B: [[-10, -106], [-20, 4]], off: 0 };
const BUCKLE: Legs = { F: [[72, -150], [12, -106]], B: [[58, -146], [-14, -108]], off: 106 };
export const BAR = 1.875;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision">{children}</svg></AbsoluteFill>;
const LitC: React.FC<{ id: string; s: number; children: React.ReactNode }> = ({ id, s, children }) => <Lit10 id={id} dir={[1, -0.5]} rim={FIRE13} shade="#1d2738" u={1 / s} rimS={0.5} shadeO={0.38} bloom={0.14}>{children}</Lit10>;
const Contact: React.FC<{ x: number; y: number; w?: number; o?: number }> = ({ x, y, w = 70, o = 0.5 }) => <ellipse cx={x} cy={y + 6} rx={w} ry={w * 0.16} fill="#050407" opacity={o} />;
const cl = (a: Cam, b: Cam, k: number): Cam => ({ s: lerp(a.s, b.s, k), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) });
/** real seconds -> story seconds through [real, story] key pairs */
const warp = (t: number, k: [number, number][]) => { for (let i = 1; i < k.length; i++) if (t <= k[i][0] || i === k.length - 1) { const [a0, b0] = k[i - 1], [a1, b1] = k[i]; return b0 + (b1 - b0) * ((t - a0) / (a1 - a0)); } return t; };

/* real-voice lip-sync: loudness of the approved ElevenLabs takes per 1/30 s (0 silent .. 9 loudest), from
   D:/shorts/Day13_Advance/3_audio/voice/PICK_*.  Where each line starts:
     speech   1.45 s into the speech shot
     advance  0.80 s into the charge shot; runs on into the hit and is cut by the blast (hit 0.12)
     said     3.655 s into the hit shot -> said shot (+1.265) -> montage bar 1 (+2.195): "GODDAMMIT" lands on the drop */
export const VOX13 = {
  speech: "0013344498638710875668876566788777765675577771035567777753320000000000000048786786355420038788887722377657614784554457988884458700000000000000248732178877765421000000000000478886000000088882765445358700087733321048887763432000000000000",
  advance: "000025777777778712210589888888888888888888888888888888877765100000000000000000047778850110489888888888888888888888888888877655311111110000000",
  said: "0056666432221158877578831222000599999998830121000015999887221000000389999996587752012000000000000",
} as const;
export const vox = (k: keyof typeof VOX13, t: number) => { const s = VOX13[k], i = Math.floor(t * 30); return i >= 0 && i < s.length ? +s[i] : 0; };
export const SP13_AT = 1.45, ADV13_AT = 0.8, SAID13_AT = 3.655;

/** a hit and a crumple: jolt, knees buckle, the body goes down (dir -1 = falls back toward -x, away from a shot from the right) */
export const crumple = (T: number, at: number, dir: 1 | -1, slow = 1) => {
  const u = (T - at) / slow, k1 = sm(c01(u / 0.1)), k2 = sm(c01((u - 0.08) / 0.3)), k3 = c01((u - 0.32) / 0.42);
  const bounce = k3 >= 1 ? 3 * Math.max(0, 1 - (u - 0.74) / 0.25) * Math.sin((u - 0.74) * 30) : 0;
  return { on: T >= at, k3, lean: 24 * k1 * (1 - k2) * -dir + 16 * k2 * -dir, legs: ll(STAND, BUCKLE, k2), rot: dir * (84 * k3 ** 1.5 + bounce),
    arms: [[[34, -360], [lerp(40, 70, k1), lerp(-300, -450, k1)]], [[-20, -360], [lerp(-20, -60, k1), lerp(-300, -440, k1)]]] as [Arm, Arm] };
};
export const Spray: React.FC<{ x: number; y: number; t: number; at: number; dir?: number }> = ({ x, y, t, at, dir = -1 }) => {
  const u = t - at; if (u < 0 || u > 0.45) return null;
  return <g opacity={1 - u / 0.45}>{[[1, -0.6], [1.3, -0.1], [0.8, 0.3], [1.1, -1]].map(([vx, vy], k) => <circle key={k} cx={x + dir * vx * 260 * u} cy={y + vy * 160 * u + 600 * u * u} r={7 - k} fill={BLOOD13} />)}</g>;
};
/** a soldier who runs, is hit at `hitAt` and crumples; rifle drops beside him */
const RunnerDown: React.FC<{ id: string; x0: number; v: number; T: number; hitAt?: number; look: number; s: number; face?: Face13; kid?: boolean; gy: (x: number) => number }> = ({ id, x0, v, T, hitAt, look, s, face = "charge", kid, gy }) => {
  const runT = hitAt === undefined ? T : Math.min(T, hitAt), x = x0 + v * runT, y = gy(x), rc = runCycle(Math.max(0, x - x0) / runStride(0.85), 0.85);
  const c = hitAt === undefined ? null : crumple(T, hitAt, -1);
  if (!c || !c.on) return <g><Contact x={x} y={y} /><LitC id={id} s={s}><Soldier13 x={x} y={y} v={look} kid={kid} face={face} lean={rc.lean} legsCustom={rc.legs} footRoll armF={HOLD_F} armB={HOLD_B} holdF={<Rifle11 x={64} y={-318} r={-7} />} /></LitC></g>;
  return (
    <g>
      <Contact x={x - 200 * c.k3} y={y} w={lerp(70, 170, c.k3)} />
      <g transform={`translate(${x + 120 * c.k3} ${y - 6}) rotate(${-8 + 20 * c.k3})`}><Rifle11 x={0} y={0} s={0.95} /></g>
      <g transform={`rotate(${c.rot} ${x - 40} ${y})`}><LitC id={id} s={s}><Soldier13 x={x} y={y} v={look} kid={kid} face="pain" blood={1} lean={c.lean} legsCustom={c.legs} armF={c.arms[0]} armB={c.arms[1]} /></LitC></g>
      <Spray x={x} y={y - 330} t={T} at={hitAt!} />
    </g>
  );
};

/* ---------- beat 1: the wide field, the MG cuts the charge down ---------- */
const Beat1: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const cam: Cam = cl({ s: 0.52, cx: 1150, cy: 950 }, { s: 0.56, cx: 1260, cy: 960 }, sm(t / BAR));
  const gun = NEST13_MUZZLE(NEST13_POS[0], NEST13_POS[1] + 6, 1, 186), sk = shake(t, 0.35, 10, 0.4);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetField13 f={f} tracers={false} />
        <Blast13 x={1700} y={ground13(1700)} k={(t - 0.3) / 1.6} s={1.1} seed={4} id="b1a" />
        <RunnerDown id="r1" x0={1000} v={560} T={t} hitAt={0.75} look={0} s={cam.s} gy={ground13} />
        <RunnerDown id="r2" x0={620} v={600} T={t} hitAt={1.2} look={1} s={cam.s} gy={ground13} />
        <RunnerDown id="r3" x0={160} v={620} T={t} look={2} s={cam.s} gy={ground13} face="fear" />
        <Tracers a={gun} b={[1300, ground13(1300) - 260]} f={f} n={6} w={7} seed={9} hit="none" />
        <Tracers a={gun} b={[900, ground13(900) - 20]} f={f + 5} n={4} w={7} seed={3} />
      </SideCam>
      <FieldLight13 f={f} />
      <Rain13 f={f} o={0.6} />
    </g>
  );
};

/* ---------- beat 2: the trench, a shell lands on the parapet ---------- */
const Beat2: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const HIT = 0.4, kb = (t - HIT) / 1.4, sk = shake(t, HIT, 26, 0.6), flash = t >= HIT ? Math.max(0, 1 - (t - HIT) / 0.18) : 0;
  const cam: Cam = { s: 1.04 + 0.06 * sm(seg(t, HIT, HIT + 0.2)), cx: 540, cy: 990 };
  // soldier A by the blast: blown backwards off his feet, the body turns in the air about the hips and lands flat on his back
  const u = t - HIT, fl = c01(u / 0.55), land = u > 0.55, after = Math.max(0, u - 0.55);
  const hipX = u < 0 ? 760 : land ? 400 - 30 * sm(c01(after / 0.35)) : lerp(760, 400, fl);
  const hipY = u < 0 ? T_FLOOR - 214 : land ? T_FLOOR - 46 - 18 * Math.abs(Math.sin(after * 14)) * Math.max(0, 1 - after / 0.3) : lerp(T_FLOOR - 214, T_FLOOR - 46, fl) - 230 * Math.sin(Math.PI * fl);
  const arot = u < 0 ? 0 : land ? -90 + 7 * Math.sin(after * 16) * Math.max(0, 1 - after / 0.35) : -90 * sm(fl) ** 0.8;
  const flop = sm(c01(after / 0.18));
  const aLegs: Legs = u < 0 ? STAND : { F: [lp([34, -100], [22, -108], flop), lp([44, 2], [30, 4], flop)], B: [lp([-4, -104], [-2, -106], flop), lp([12, 0], [8, 4], flop)], off: 0 };
  const aArmF: Arm = [lp([44, -380], [-36, -400], flop), lp([104, -420], [-40, -474], flop)], aArmB: Arm = [lp([30, -392], [-30, -404], flop), lp([84, -472], [-26, -480], flop)];
  // soldier B: ducks, hands on his helmet
  const dk = sm(seg(t, HIT + 0.05, HIT + 0.3)), DUCK_F: Arm = [[60, -430], [24, -506]], DUCK_B: Arm = [[50, -440], [-4, -508]];
  const r = rng(7);
  const bags = Array.from({ length: 5 }, () => [r() - 0.5, r(), r()]);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetTrench13 f={f} />
        {/* soldier B, right of the blast */}
        <Contact x={960} y={T_FLOOR} />
        <LitC id="b2" s={cam.s}><Soldier13 x={960} y={T_FLOOR} v={1} face={t > HIT ? "fear" : "calm"} legsCustom={ll(STAND, CROUCH as Legs, dk) as never} lean={14 * dk}
          armF={t > HIT ? [lp(HOLD_F[0], DUCK_F[0], dk), lp(HOLD_F[1], DUCK_F[1], dk)] : HOLD_F} armB={t > HIT ? [lp(HOLD_B[0], DUCK_B[0], dk), lp(HOLD_B[1], DUCK_B[1], dk)] : HOLD_B}
          holdF={t > HIT ? undefined : <Rifle11 x={64} y={-318} r={-7} />} /></LitC>
        {t > HIT && <g transform={`translate(${900 - 60 * dk} ${T_FLOOR - 8}) rotate(${-4})`}><Rifle11 x={0} y={0} /></g>}
        {/* soldier A: his rifle spins away, he flies back and lands flat */}
        <Contact x={hipX - 90} y={T_FLOOR} w={lerp(60, 220, c01((hipY - (T_FLOOR - 300)) / 254))} o={0.25 + 0.25 * c01((hipY - (T_FLOOR - 300)) / 254)} />
        {u > 0 && (() => { const k = c01(u / 0.7), rx = lerp(820, 720, k), ry = lerp(T_FLOOR - 320, T_FLOOR - 10, k) - 300 * Math.sin(Math.PI * k); return <g transform={`translate(${rx} ${ry}) rotate(${-720 * k})`}><Rifle11 x={0} y={0} /></g>; })()}
        <g transform={`rotate(${arot} ${hipX} ${hipY})`}><LitC id="a2" s={cam.s}><Soldier13 x={hipX} y={hipY + 214} v={0} face={u > 0 ? "pain" : "calm"} blood={u > 0 ? 1 : 0}
          legsCustom={aLegs as never} armF={u > 0 ? aArmF : HOLD_F} armB={u > 0 ? aArmB : HOLD_B} holdF={u > 0 ? undefined : <Rifle11 x={64} y={-318} r={-7} />} /></LitC></g>
        {/* the shell on the parapet + sandbags flying */}
        <Blast13 x={700} y={T_TOP - 40} k={kb} s={1.05} seed={11} id="b2b" scorch={false} />
        {t > HIT && bags.map(([vx, vy, sp], i) => { const u = t - HIT, px = 700 + vx * 1400 * u, py = T_TOP - 60 - (700 + 500 * vy) * u + 1400 * u * u;
          return py < H ? <g key={i} transform={`translate(${px} ${py}) rotate(${u * 600 * (sp - 0.5)})`}><path d="M-52,22 Q-62,0 -52,-22 Q0,-30 52,-22 Q62,0 52,22 Q0,28 -52,22 Z" fill="#62666a" stroke="#121416" strokeWidth={4} /></g> : null; })}
      </SideCam>
      <TrenchLight13 f={f} flash={flash + (t > HIT ? 0.4 * Math.max(0, 1 - (t - HIT) / 1) : 0)} />
      {flash > 0 && <rect width={W} height={H} fill="#fff6e0" opacity={flash * 0.9} />}
    </g>
  );
};

/* ---------- beat 3: close on the young soldier, pressed against the wall, shaking ---------- */
const Beat3: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const KX = 560, cam: Cam = cl({ s: 1.9, cx: KX + 20, cy: T_FLOOR - 330 }, { s: 2.3, cx: KX + 30, cy: T_FLOOR - 400 }, sm(t / BAR));
  const jit = 2.4 * Math.sin(t * 80), DUCK_F: Arm = [[62, -424], [26, -504]], DUCK_B: Arm = [[52, -436], [-2, -506]];
  const boom = [0.5, 1.4], sk = boom.reduce((a, at) => { const q = shake(t, at, 9, 0.35); return [a[0] + q[0], a[1] + q[1]] as P; }, [0, 0] as P);
  const lit = boom.reduce((a, at) => a + (t >= at ? Math.max(0, 1 - (t - at) / 0.4) : 0), 0);
  const r = rng(21);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetTrench13 f={f} />
        <Contact x={KX} y={T_FLOOR} w={90} />
        <LitC id="k3" s={cam.s}><Soldier13 x={KX + jit} y={T_FLOOR} kid face="fear" t={t * 1.4} legsCustom={CROUCH as never} lean={10} armF={DUCK_F} armB={DUCK_B} /></LitC>
        {/* dirt shaken loose from the parapet, raining down after each blast */}
        {boom.map((at, b) => t >= at ? Array.from({ length: 14 }).map((_, i) => { const x = KX - 260 + r() * 520, u = t - at - r() * 0.2, y = T_TOP + 40 + 900 * Math.max(0, u) * Math.max(0, u) * 2.2, k = 4 + r() * 8;
          return u > 0 && y < T_FLOOR ? <circle key={`${b}-${i}`} cx={x} cy={y} r={k} fill="#3b342c" stroke="#121416" strokeWidth={1.5} /> : null; }) : null)}
      </SideCam>
      <TrenchLight13 f={f} flash={0.6 * lit} />
    </g>
  );
};

/* ---------- beat 4: slow motion, the flag-bearer is hit and our flag falls into the mud ---------- */
const Beat4: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  // slow motion throughout; a hit-stop freeze on the hit; the flag tips, falls under gravity with the cloth streaming, and slams into the mud
  const HIT = 0.2, tt = t < HIT ? t : t < HIT + 0.09 ? HIT : t - 0.09;
  const BX = 260, by = surface13(BX), footX = BX + 100, footY = by;
  // the bearer: jolt, sag to his knees holding the pole, let go, topple forward reaching for it
  const jolt = sm(seg(tt, HIT, HIT + 0.08)) * (1 - sm(seg(tt, HIT + 0.1, HIT + 0.35))), kn = sm(seg(tt, HIT + 0.12, 0.72));
  const rel = sm(seg(tt, 0.78, 0.95)), top = sm(seg(tt, 0.85, 1.3)) ** 1.4, settle = tt > 1.3 ? 2 * Math.sin((tt - 1.3) * 26) * Math.max(0, 1 - (tt - 1.3) / 0.25) : 0;
  const CARRY_F: Arm = [[56, -345], [96, -390]], CARRY_B: Arm = [[44, -305], [94, -315]], REACH_F: Arm = [[62, -350], [126, -372]], REACH_B: Arm = [[40, -330], [100, -330]];
  const OVER_F: Arm = [[26, -474], [30, -596]], OVER_B: Arm = [[16, -468], [18, -588]], ov = sm(seg(tt, 1.0, 1.32));   // flat on his face, arms out ahead toward the flag
  const bLegs = ll(ll(STAND, KNEEL as Legs, kn), { F: [[26, -108], [30, 2]], B: [[-2, -106], [-6, 2]], off: 0 }, top), hit = tt >= HIT;
  // the flag: a little wobble back as he sags, then it goes over under gravity
  const FALL0 = 0.8, FALL1 = 1.44, fk = c01((tt - FALL0) / (FALL1 - FALL0)), landed = tt >= FALL1, ad = Math.max(0, tt - FALL1);
  const fr = tt < FALL0 ? -4 * Math.sin(Math.PI * seg(tt, 0.45, FALL0)) : landed ? 88 - 5 * Math.abs(Math.sin(ad * 18)) * Math.max(0, 1 - ad / 0.3) : 88 * fk * fk;
  const trail = landed ? 0.85 * (1 - sm(c01(ad / 0.1))) : 0.85 * sm(seg(fk, 0.25, 0.8)), flat = landed ? sm(c01(ad / 0.12)) : 0;
  const cam0: Cam = { s: 1.05, cx: BX + 160, cy: by - 330 }, camF: Cam = { s: 0.98, cx: BX + 330, cy: by - 250 }, camL: Cam = { s: 1.22, cx: BX + 400, cy: by - 130 };
  let cam = cl(cam0, { s: 1.22, cx: BX + 130, cy: by - 340 }, sm(seg(tt, HIT, HIT + 0.05)) * (1 - sm(seg(tt, HIT + 0.1, 0.6))));
  cam = cl(cam, camF, sm(seg(tt, 0.7, 1.3)));
  cam = cl(cam, camL, sm(seg(tt, FALL1 + 0.05, 1.85)));
  const sk = shake(tt, HIT, 12, 0.3), sk2 = shake(tt, FALL1, 16, 0.4), flash = hit ? Math.max(0, 1 - (tt - HIT) / 0.12) : 0;
  const r = rng(33), splash = Array.from({ length: 12 }, () => [r(), r(), r()]);
  return (
    <g transform={`translate(${sk[0] + sk2[0]} ${sk[1] + sk2[1]})`}>
      <SideCam {...cam}>
        <SetField13 f={f * 0.4} tracers={false} />
        <Flag13 x={footX} y={footY} r={fr} t={tt * (1.5 + 4 * fk * (landed ? 0 : 1))} wind={landed ? 0.05 : 1} trail={trail} flat={flat} mud={sm(c01(ad / 0.4))} />
        {/* mud thrown up where the pole and cloth slam down */}
        {landed && ad < 0.6 && splash.map(([a, b, c], k) => { const x0 = footX + 200 + a * 440, vx = (b - 0.5) * 240, vy = 260 + c * 380, px = x0 + vx * ad, py = footY - 6 - vy * ad + 1300 * ad * ad;
          return py < footY + 4 ? <circle key={k} cx={px} cy={py} r={5 + c * 7} fill="#3a332b" stroke="#121416" strokeWidth={1.6} /> : null; })}
        <Contact x={BX + 230 * top} y={by} w={lerp(70, 240, top)} />
        <g transform={`translate(0 ${-34 * top}) rotate(${84 * top + settle} ${BX + lerp(72, 0, top)} ${by})`}><LitC id="fb" s={cam.s}><Soldier13 x={BX} y={by} v={2} face={hit ? "pain" : "charge"} blood={hit ? 1 : 0}
          lean={-18 * jolt} legsCustom={bLegs as never}
          armF={hit ? [lp(lp(CARRY_F[0], REACH_F[0], rel), OVER_F[0], ov), lp(lp(CARRY_F[1], REACH_F[1], rel), OVER_F[1], ov)] : CARRY_F} armB={hit ? [lp(lp(CARRY_B[0], REACH_B[0], rel), OVER_B[0], ov), lp(lp(CARRY_B[1], REACH_B[1], rel), OVER_B[1], ov)] : CARRY_B} /></LitC></g>
        <Spray x={BX} y={by - 330} t={tt} at={HIT} />
        <Tracers a={NEST13_MUZZLE(NEST13_POS[0], NEST13_POS[1] + 6, 1, 186)} b={[BX + 10, by - 330]} f={f * 0.4} n={3} w={7} seed={5} hit="none" />
      </SideCam>
      <FieldLight13 f={f} />
      <Rain13 f={f * 0.4} o={0.7} />
      {flash > 0 && <rect width={W} height={H} fill="#fff1dc" opacity={0.5 * flash} />}
    </g>
  );
};

export const HOOK13_S = 4 * BAR;
const HookShot13: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, b = Math.min(3, Math.floor(t / BAR)), tb = t - b * BAR;
  return <Svg>{b === 0 ? <Beat1 t={tb} f={f} /> : b === 1 ? <Beat2 t={tb} f={f} /> : b === 2 ? <Beat3 t={tb} f={f} /> : <Beat4 t={tb} f={f} />}</Svg>;
};

/* ================= shot 2: the speech (5 bars = 9.375 s; music low under his voice) =================
   bar 1  wide from the trench floor: dirt raining, men crouched; he climbs the middle ladder and stands up on the parapet
   bar 2  low angle on him up there, the battle glowing behind: "Look at the men lying in that mud."
   bar 3  cutaways: the kid looks up at him, then an older soldier: (VO) "They didn't die so we could run."
   bar 4  closer on him; he turns his head to the field: "Today..."
   bar 5  tight on his face, back to his men: "...we finish what they started."
   His mouth follows the real voice (VOX13.speech from 1.45 s).                                                     */
export const SPEECH13_S = 5 * BAR;
const PARAPET = 824;
const DirtFall: React.FC<{ t: number; seed: number; x0: number; x1: number; y0: number; y1: number; n?: number }> = ({ t, seed, x0, x1, y0, y1, n = 26 }) => {
  const r = rng(seed);
  return <g>{Array.from({ length: n }).map((_, i) => { const x = x0 + r() * (x1 - x0), per = 0.9 + r() * 0.8, ph = r() * per, k = ((t + ph) % per) / per, y = y0 + (y1 - y0) * k * k, sz = 3 + r() * 6;
    return <circle key={i} cx={x + 10 * Math.sin(t * 2 + i)} cy={y} r={sz} fill="#3b342c" stroke="#121416" strokeWidth={1.2} opacity={0.85} />; })}</g>;
};
/** the commander seen from behind on a front-facing ladder (the trench wall faces the camera): cap, greatcoat, hands on the
 *  rails, one foot stepping up a rung while the opposite hand reaches; `haul` 0..1 = hands on the parapet, pulling over */
const BackClimber: React.FC<{ x: number; y: number; step: number; sf: number; haul: number }> = ({ x, y, step, sf, haul }) => {
  const INKC = "#121416", rail = (yy: number) => 46 - 22 * c01((T_FLOOR - yy) / (T_FLOOR - (T_TOP - 150)));
  const lift = haul > 0 ? 0 : Math.sin(Math.PI * sf), leftUp = step % 2 === 0;
  const Tube: React.FC<{ pts: P[]; c: string; w?: number }> = ({ pts, c, w = 22 }) => { const d = `M${pts.map((q) => q.join(",")).join(" L")}`;
    return <g><path d={d} stroke={INKC} strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>; };
  const leg = (sd: number, up: number): P[] => [[x + sd * 14, y - 205], [x + sd * lerp(18, 34 + 30 * haul, up), y - lerp(104, 150 + 120 * haul, up)], [x + sd * 20, y - lerp(80, 200, haul) * up]];
  const hand = (sd: number, up: number): P => { const hy = Math.max(PARAPET - 4, y - 440 - 100 * up); const onRail: P = [x + sd * (rail(hy) + 12), hy]; return haul > 0 ? lp([x + sd * 60, PARAPET - 4], [x + sd * 74, PARAPET - 4], haul) : hy <= PARAPET - 3 ? [x + sd * 60, PARAPET - 4] : onRail; };
  const arm = (sd: number, up: number): P[] => { const sh: P = [x + sd * 30, y - 372], h = hand(sd, up); return [sh, [(sh[0] + h[0]) / 2 + sd * 16, (sh[1] + h[1]) / 2 + 6], h]; };
  const upL = leftUp ? lift : 0, upR = leftUp ? 0 : lift, kneeHaul = haul;   // the opposite hand reaches as each foot steps
  return (
    <g>
      <Tube pts={leg(-1, Math.max(upL, kneeHaul))} c="#454c3b" /><Tube pts={leg(1, upR)} c="#454c3b" />
      {[-1, 1].map((sd) => { const f = leg(sd, sd < 0 ? Math.max(upL, kneeHaul) : upR)[2]; return <ellipse key={sd} cx={f[0]} cy={f[1] + 2} rx={17} ry={10} fill="#1f211c" stroke={INKC} strokeWidth={3.4} />; })}
      <path d={`M${x - 40},${y - 388} Q${x},${y - 398} ${x + 40},${y - 388} L${x + 48},${y - 150} Q${x},${y - 140} ${x - 48},${y - 150} Z`} fill="#4f5744" stroke={INKC} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x},${y - 384} L${x},${y - 150}`} stroke="#3c4234" strokeWidth={4} />
      <path d={`M${x - 44},${y - 268} L${x + 44},${y - 268} L${x + 45},${y - 254} L${x - 45},${y - 254} Z`} fill="#2a2d24" stroke={INKC} strokeWidth={2.6} />
      {haul > 0.05 && <Tube pts={leg(-1, Math.max(upL, kneeHaul))} c="#454c3b" />}
      <Tube pts={arm(-1, leftUp ? 0.25 : 0.25 + 0.75 * lift)} c="#4f5744" /><Tube pts={arm(1, leftUp ? 0.25 + 0.75 * lift : 0.25)} c="#4f5744" />
      {[-1, 1].map((sd) => { const h = hand(sd, sd < 0 ? (leftUp ? 0.25 : 0.25 + 0.75 * lift) : (leftUp ? 0.25 + 0.75 * lift : 0.25)); return <circle key={sd} cx={h[0]} cy={h[1]} r={11} fill="#ffffff" stroke={INKC} strokeWidth={3.4} />; })}
      <path d={`M${x - 30},${y - 392} L${x - 22},${y - 412} L${x + 22},${y - 412} L${x + 30},${y - 392} Z`} fill="#454c3b" stroke={INKC} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={x} cy={y - 440} r={46} fill="#ffffff" stroke={INKC} strokeWidth={4.4} />
      <path d={`M${x - 52},${y - 466} Q${x - 58},${y - 528} ${x},${y - 532} Q${x + 58},${y - 528} ${x + 52},${y - 466} Z`} fill="#3e4436" stroke={INKC} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x - 52},${y - 484} L${x + 52},${y - 484} L${x + 52},${y - 466} L${x - 52},${y - 466} Z`} fill="#23261f" stroke={INKC} strokeWidth={3} />
    </g>
  );
};
const SpeechShot13: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, b = Math.min(4, Math.floor(t / BAR)), tb = t - b * BAR;
  const blastsAt = [0.9, 3.1, 5.0, 9.05], flash = blastsAt.reduce((a, at) => a + (t >= at ? Math.max(0, 1 - (t - at) / 0.5) : 0), 0);
  const sk = blastsAt.reduce((a, at) => { const q = shake(t, at, 4, 0.4); return [a[0] + q[0], a[1] + q[1]] as P; }, [0, 0] as P);
  const LX = 560;
  // him (bar 1): seen from BEHIND climbing the ladder rung by rung (5 steps), hands on the rails; at the top he plants both
  // hands on the sandbags and hauls himself over, then (profile again) he's kneeling up there and rises to his full height
  const CLIMB1 = 1.3, HAUL1 = 1.6, RISE1 = 1.875, climbing = b === 0 && tb < HAUL1, stepD = CLIMB1 / 5;
  const si = Math.min(4, Math.floor(tb / stepD)), sf = tb < CLIMB1 ? (tb - si * stepD) / stepD : 1;
  const haul = sm(seg(tb, CLIMB1, HAUL1)), backY = tb < CLIMB1 ? 1480 - 66 * (si + sm(sf)) : 1150 - 130 * haul;
  const rise = sm(seg(tb, HAUL1, RISE1)), cy = PARAPET;
  const cLegs: Legs = b === 0 ? ll(KNEEL as Legs, STAND, rise) : STAND;
  const cArmF: Arm = b === 0 ? [lp([40, -300], SPEAK_F[0], rise), lp([70, -240], SPEAK_F[1], rise)] : SPEAK_F, cArmB: Arm = b === 0 ? [lp([30, -300], SPEAK_B[0], rise), lp([60, -236], SPEAK_B[1], rise)] : SPEAK_B;
  const lookField = t >= 6.55 && t < 7.65, cmdFlip = !lookField;
  const sv = vox("speech", t - SP13_AT), cmdFace: Face13 = sv >= 7 ? "shout" : sv >= 3 ? "talk" : b >= 3 ? "stern" : "calm";
  const Cmd = ({ s }: { s: number }) => climbing
    ? <LitC id="cmdb" s={s}><BackClimber x={LX} y={backY} step={si} sf={sf} haul={haul} /></LitC>
    : <g><LitC id="cmd" s={s}><Commander13 x={LX} y={cy} flip={cmdFlip} face={cmdFace} tilt={b >= 1 && !lookField ? 8 : 0} legsCustom={cLegs as never} lean={b === 0 ? 14 * (1 - rise) : 0} armF={b === 3 && t > 6.2 ? [[52, -350], [70, -400]] : cArmF} armB={cArmB} /></LitC></g>;
  // the men below: the kid crouched left, an older soldier right, one more on the fire step
  const kidLook = t >= 3.95 ? sm(seg(t, 3.95, 4.4)) : b === 0 ? sm(seg(tb, 1.1, 1.6)) : 1, oldLook = t >= 4.9 ? sm(seg(t, 4.9, 5.3)) : b === 0 ? sm(seg(tb, 1.3, 1.8)) : 1;
  const Men = ({ s }: { s: number }) => <g>
    <Contact x={300} y={T_FLOOR} w={90} />
    <LitC id="m1" s={s}><Soldier13 x={300} y={T_FLOOR} kid face={kidLook > 0.5 ? "calm" : "fear"} t={t * 1.4} tilt={-16 * kidLook} legsCustom={CROUCH as never} lean={10 * (1 - kidLook)} armF={[[56, -300], [80, -250]]} armB={HOLD_B} holdF={<Rifle11 x={80} y={-250} r={-60} />} /></LitC>
    <Contact x={830} y={T_FLOOR} />
    <LitC id="m2" s={s}><Soldier13 x={830} y={T_FLOOR} v={1} flip face={oldLook > 0.5 ? "stern" : "calm"} tilt={-14 * oldLook} armF={HOLD_F} armB={HOLD_B} holdF={<Rifle11 x={64} y={-318} r={-7} />} /></LitC>
    <LitC id="m3" s={s}><Soldier13 x={1000} y={T_STEP} v={2} flip face="calm" tilt={-10} legsCustom={KNEEL as never} armF={HOLD_F} armB={HOLD_B} /></LitC>
  </g>;
  let cam: Cam;
  if (b === 0) cam = cl({ s: 1.02, cx: 560, cy: 1010 }, { s: 1.08, cx: 560, cy: 960 }, sm(tb / BAR));
  else if (b === 1) cam = cl({ s: 1.45, cx: 620, cy: 640 }, { s: 1.6, cx: 600, cy: 610 }, sm(tb / BAR));
  else if (b === 2) cam = tb < 0.95 ? cl({ s: 2.5, cx: 330, cy: T_FLOOR - 330 }, { s: 2.7, cx: 330, cy: T_FLOOR - 340 }, tb / 0.95) : cl({ s: 2.4, cx: 800, cy: T_FLOOR - 430 }, { s: 2.6, cx: 800, cy: T_FLOOR - 440 }, (tb - 0.95) / 0.925);
  else if (b === 3) cam = cl({ s: 2.0, cx: 590, cy: PARAPET - 330 }, { s: 2.3, cx: 590, cy: PARAPET - 360 }, sm(tb / BAR));
  else cam = cl({ s: 3.4, cx: 585, cy: PARAPET - 428 }, { s: 3.7, cx: 585, cy: PARAPET - 432 }, sm(tb / BAR));
  return (
    <Svg>
      <g transform={`translate(${sk[0]} ${sk[1]})`}>
        <SideCam {...cam}>
          <SetTrench13 f={f} blasts={1 + 0.6 * flash} />
          <Men s={cam.s} />
          <Cmd s={cam.s} />
          <DirtFall t={t} seed={17} x0={0} x1={1080} y0={PARAPET - 20} y1={T_FLOOR} />
        </SideCam>
        <TrenchLight13 f={f} flash={0.5 * flash} />
      </g>
    </Svg>
  );
};

/* ================= shot 3: the charge (2 bars = 3.75 s) =================
   bar 1  on the parapet, low angle: he draws his pistol from the belt and thrusts it to the sky, camera punches in on
          "ADVANCE!!"; pull back wide: men haul themselves over the sandbags at the other ladders; he turns and goes first
   bar 2  side-on in no-man's land, the camera tracking him: pistol forward, the line roaring behind him through the mud,
          shells bursting beyond, tracers overhead                                                                       */
export const CHARGE13_S = 2 * BAR;
const ChargeShot13: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, b = t < BAR ? 0 : 1, tb = t - b * BAR;
  if (b === 0) {
    const LX = 560, DRAW = 0.45, UP = 0.8, SHOUT = [0.8, 1.55] as const, TURN = 1.45, GO = 1.6;
    const dk = sm(seg(tb, 0.1, DRAW)), uk = sm(seg(tb, DRAW, UP)), shout = tb >= SHOUT[0] && tb < SHOUT[1];
    const turned = tb >= TURN, run = tb >= GO, rd = Math.max(0, tb - GO) * 560;
    const HIP_F: Arm = [[24, -320], [4, -262]];
    let aF: Arm = tb < DRAW ? [lp(SPEAK_F[0], HIP_F[0], dk), lp(SPEAK_F[1], HIP_F[1], dk)] : [lp(HIP_F[0], RAISE_F[0], uk), lp(HIP_F[1], RAISE_F[1], uk)];
    if (turned) aF = [lp(RAISE_F[0], POINT_F[0], sm(seg(tb, TURN, TURN + 0.15))), lp(RAISE_F[1], POINT_F[1], sm(seg(tb, TURN, TURN + 0.15)))];
    const pr = tb < DRAW ? 90 : turned ? -18 : lerp(90, -90, uk), hand = aF[1];
    const rc = runCycle(rd / runStride(0.9), 0.9), rk = sm(seg(tb, GO, GO + 0.15));
    const legs: Legs = run ? ll(STAND, rc.legs as Legs, rk) : shout ? { F: [[30, -106], [44, 4]], B: [[-18, -106], [-36, 4]], off: 4 } : STAND;
    const face: Face13 = vox("advance", tb - ADV13_AT) >= 3 ? "shout" : tb >= SHOUT[1] ? "charge" : "stern";
    const punch = sm(seg(tb, UP, UP + 0.07)) * (1 - sm(seg(tb, 1.2, 1.5)));
    let cam: Cam = cl({ s: 1.5, cx: 620, cy: 640 }, { s: 1.95, cx: 600, cy: 470 }, punch);
    cam = cl(cam, { s: 0.98, cx: 560, cy: 880 }, sm(seg(tb, 1.3, 1.75)));
    const sk = shake(tb, UP, 14, 0.35);
    // the men pouring over at the other two ladders: head + shoulders appear, haul, kneel up top, stand, run right
    const Over = ({ x, at, v }: { x: number; at: number; v: number }) => {
      const u = tb - at; if (u < 0) return null;
      const up = sm(c01(u / 0.22)), st = sm(seg(u, 0.22, 0.4)), go = Math.max(0, u - 0.4) * 520, orc = runCycle(go / runStride(0.9), 0.9);
      const yy = lerp(PARAPET + 300, PARAPET, up), lg: Legs = u > 0.4 ? (orc.legs as Legs) : ll(KNEEL as Legs, STAND, st);
      return <g clipPath="url(#ovclip)"><LitC id={`ov${x}`} s={cam.s}><Soldier13 x={x + go} y={yy} v={v} face="charge" legsCustom={lg as never} lean={u > 0.4 ? orc.lean : 12 * (1 - st)} footRoll={u > 0.4} armF={HOLD_F} armB={HOLD_B} holdF={<Rifle11 x={64} y={-318} r={-7} />} /></LitC></g>;
    };
    return (
      <Svg>
        <g transform={`translate(${sk[0]} ${sk[1]})`}>
          <SideCam {...cam}>
            <SetTrench13 f={f} blasts={1.3} />
            <defs><clipPath id="ovclip"><rect x={-2000} y={-3000} width={6000} height={3000 + PARAPET + 14} /></clipPath></defs>
            {/* the men below rush the ladders (seen as helmets rising at the parapet first, drawn behind the sandbag line) */}
            <Over x={210} at={1.2} v={0} />
            <Over x={900} at={1.32} v={1} />
            <Over x={380} at={1.5} v={2} />
            <LitC id="cmdc" s={cam.s}><Commander13 x={LX + rd} y={PARAPET} flip={!turned} face={face} lean={run ? rc.lean : shout ? 6 : 0} legsCustom={legs as never} footRoll={run}
              armF={aF} armB={run ? [[-20, -320], [-40, -258]] : SPEAK_B} holdF={tb > 0.3 ? <Pistol12 x={hand[0] - 4} y={hand[1] + 6} r={pr} /> : undefined} /></LitC>
            <DirtFall t={t} seed={23} x0={0} x1={1080} y0={PARAPET - 20} y1={T_FLOOR} n={14} />
          </SideCam>
          <TrenchLight13 f={f} flash={0.3 * shake(tb, 0.2, 1, 0.5)[0] ** 2} />
          {punch > 0.5 && <rect width={W} height={H} fill="#fff3dc" opacity={0.12 * (1 - seg(tb, UP, UP + 0.2))} />}
        </g>
      </Svg>
    );
  }
  // bar 2: side-on tracking run through no-man's land
  const V = 560, hx = 120 + V * tb, hy = ground13(hx), hrc = runCycle((hx - 120) / runStride(0.95), 0.95);
  const cam: Cam = { s: 0.7, cx: hx + 170, cy: 1086 };
  const men = [[-260, 0, 540, 0.05], [-470, 1, 590, 0.1], [-700, 2, 560, 0], [-900, 0, 600, 0.12], [-1120, 1, 570, 0.04]] as const;
  const blasts = [[1250, 0.35, 0.8], [520, 1.15, 0.7]] as const;
  const bsk = blasts.reduce((a, [, at]) => { const q = shake(tb, at, 7, 0.4); return [a[0] + q[0], a[1] + q[1]] as P; }, [0, 0] as P);
  const gun = NEST13_MUZZLE(NEST13_POS[0], NEST13_POS[1] + 6, 1, 186);
  return (
    <Svg>
      <g transform={`translate(${bsk[0]} ${bsk[1]})`}>
        <SideCam {...cam}>
          <SetField13 f={f} tracers={false} />
          {blasts.map(([x, at, sc], i) => <Blast13 key={i} x={x} y={ground13(x) - 30} k={(tb - at) / 1.5} s={sc} seed={30 + i} id={`cb${i}`} scorch={false} />)}
          {men.map(([dx, v, sp, ph], i) => { const x = 120 + dx + sp * tb, y = ground13(x), rc = runCycle((x + 2000) / runStride(0.9) + ph * 3, 0.9);
            return <g key={i}><Contact x={x} y={y} /><LitC id={`cm${i}`} s={cam.s}><Soldier13 x={x} y={y} v={v} face="charge" lean={rc.lean} legsCustom={rc.legs} footRoll armF={HOLD_F} armB={HOLD_B} holdF={<Rifle11 x={64} y={-318} r={-7} />} /></LitC></g>; })}
          <Contact x={hx} y={hy} />
          <LitC id="cmdr" s={cam.s}><Commander13 x={hx} y={hy} face={vox("advance", t - ADV13_AT) >= 3 ? "shout" : "charge"} lean={hrc.lean} legsCustom={hrc.legs} footRoll armF={POINT_F} armB={[[-20, -320], [-40, -258]]} holdF={<Pistol12 x={POINT_F[1][0] - 4} y={POINT_F[1][1] + 6} r={-18} />} /></LitC>
          <Tracers a={gun} b={[hx + 200, hy - 640]} f={f} n={5} w={7} seed={12} hit="none" />
          <Tracers a={gun} b={[hx - 400, hy - 560]} f={f + 7} n={4} w={7} seed={4} hit="none" />
        </SideCam>
        <FieldLight13 f={f} />
        <Rain13 f={f} o={0.6} />
      </g>
    </Svg>
  );
};

/* ================= shot 4: the hit (20.63-25.55 = 4.92 s; the music is cut, ringing + heartbeat only) =================
   0.00  still charging side-on; 0.12 a shell lands right beside him: white-out + hit-stop
   0.20  slow motion: he's blown back and tumbles through the air (pistol spinning away), slams face-down into the mud
   1.60  his POV, blurred and tilted: his men ahead slow down, stop, and turn to look back at him; a slow blink
   2.60  close on his hand in the mud: it twitches, then claws and grips
   3.30  he pushes himself up onto one knee, bloody, head down, breathing; 4.45 he rises to his feet              */
export const HIT13_S = 4.92;
const HitShot13: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, BOOM = 0.12, FLY0 = 0.2, LAND = 1.45, POV0 = 1.6, HAND0 = 2.6, UP0 = 3.3, KNEE1 = 4.1, STAND0 = 4.45;
  const L = 600, FX = L - 214, gyL = ground13(L), gyF = ground13(FX), hx0 = 900 + 560 * Math.min(t, BOOM), gy0 = ground13(hx0), BX = hx0 + 170;
  const men = [[1050, 0], [1260, 1], [1480, 2]] as const;
  const white = t >= BOOM ? Math.max(0, 1 - Math.max(0, t - BOOM - 0.1) / 0.45) : 0;
  const Man = ({ x0, v, i, s, stop, turnAt }: { x0: number; v: number; i: number; s: number; stop: number; turnAt: number }) => {
    // they run on, slow to a stop by `stop`, then turn back (flip) at turnAt
    const u = Math.max(0, t - POV0), d = Math.min(u, stop - POV0), vel = 520, x = x0 + vel * (d - d * d / (2 * (stop - POV0))), y = ground13(x);
    const rc = runCycle((x + i * 200) / runStride(0.9), 0.9), k = sm(seg(t, stop - 0.3, stop)), turned = t >= turnAt;
    return <g><Contact x={x} y={y} /><LitC id={`hm${i}`} s={s}><Soldier13 x={x} y={y} v={v} flip={turned} face={turned ? (i === 1 ? "fear" : "stern") : "charge"} lean={rc.lean * (1 - k)} legsCustom={ll(rc.legs as Legs, STAND, k) as never} footRoll={k < 1}
      armF={turned ? [[40, -330], [58, -270]] : HOLD_F} armB={HOLD_B} holdF={<Rifle11 x={turned ? 58 : 64} y={turned ? -270 : -318} r={turned ? 60 : -7} />} /></LitC></g>;
  };
  // ---------- A + B: the run, the blast, the throw ----------
  if (t < POV0) {
    const fk = c01((t - FLY0) / (LAND - FLY0)), flying = t >= BOOM, landed = t >= LAND, ad = Math.max(0, t - LAND);
    const hipX = !flying ? hx0 : landed ? L - 14 * sm(c01(ad / 0.15)) : lerp(hx0, L, sm(fk) * 0.4 + fk * 0.6), hipYbase = lerp(gy0 - 214, gyL - 36, fk);
    const hipY = !flying ? gy0 - 214 : landed ? gyL - 36 - 16 * Math.abs(Math.sin(ad * 20)) * Math.max(0, 1 - ad / 0.15) : t < FLY0 ? gy0 - 214 - 40 * seg(t, BOOM, FLY0) : hipYbase - 380 * Math.sin(Math.PI * fk);
    const rot = !flying ? 0 : landed ? 90 : -270 * (1 - (1 - fk) ** 1.6);
    const rc = runCycle((hx0 - 900) / runStride(0.95), 0.95);
    const cam: Cam = !flying ? { s: 0.95, cx: hx0 + 120, cy: gy0 - 320 } : cl({ s: 0.95, cx: hx0 + 120, cy: gy0 - 320 }, { s: 0.88, cx: (hipX + 700) / 2 + 40, cy: gyL - 380 }, sm(seg(t, FLY0, 0.7)));
    const sk = shake(t, BOOM, 30, 0.7), sk2 = shake(t, LAND, 18, 0.35);
    const flail: [Arm, Arm] = [[[44, -400], [70 + 30 * Math.sin(t * 9), -480]], [[-30, -400], [-70, -470 + 30 * Math.cos(t * 8)]]];
    const r = rng(41), clods = Array.from({ length: 16 }, () => [r() - 0.5, r(), r()]);
    return (
      <Svg>
        <g transform={`translate(${sk[0] + sk2[0]} ${sk[1] + sk2[1]})`}>
          <SideCam {...cam}>
            <SetField13 f={f} tracers={false} />
            <Blast13 x={BX} y={ground13(BX)} k={(t - BOOM) / 2.2} s={1.25} seed={51} id="hb" />
            {flying && clods.map(([vx, vy, sz], i) => { const u = (t - BOOM) * 0.55, px = BX + vx * 1500 * u, py = ground13(BX) - (600 + 700 * vy) * u + 1600 * u * u;
              return py < ground13(px) ? <circle key={i} cx={px} cy={py} r={8 + sz * 14} fill="#3b342c" stroke="#121416" strokeWidth={2.5} /> : null; })}
            {/* the pistol spinning away */}
            {flying && (() => { const u = c01((t - BOOM) / 1.2), px = lerp(hx0 + 60, hx0 - 520, u), py = lerp(gy0 - 420, ground13(hx0 - 520) - 10, u) - 260 * Math.sin(Math.PI * u); return <Pistol12 x={px} y={py} r={-900 * u} />; })()}
            <Contact x={hipX - (landed ? 0 : 0)} y={ground13(hipX)} w={landed ? 240 : 90} o={landed ? 0.5 : 0.25} />
            <g transform={`rotate(${rot} ${hipX} ${hipY})`}><LitC id="hcm" s={cam.s}><Commander13 x={hipX} y={hipY + 214} face={flying ? "pain" : vox("advance", t + CHARGE13_S - ADV13_AT) >= 3 ? "shout" : "charge"} blood={flying ? 1 : 0} dirt={flying ? 1 : 0}
              lean={flying ? 0 : rc.lean} legsCustom={(flying ? { F: [[34, -100], [44, 2]], B: [[-6, -104], [12, 0]], off: 0 } : rc.legs) as never} footRoll={!flying}
              armF={flying ? (landed ? [[26, -474], [30, -596]] : flail[0]) : POINT_F} armB={flying ? (landed ? [[16, -468], [18, -588]] : flail[1]) : [[-20, -320], [-40, -258]]}
              holdF={flying ? undefined : <Pistol12 x={POINT_F[1][0] - 4} y={POINT_F[1][1] + 6} r={-18} />} /></LitC></g>
          </SideCam>
          <FieldLight13 f={f} />
          <Rain13 f={f * (flying ? 0.35 : 1)} o={0.6} />
        </g>
        {white > 0 && <rect width={W} height={H} fill="#ffffff" opacity={Math.min(1, white * 1.2)} />}
      </Svg>
    );
  }
  // ---------- C: his POV from the mud, blurred + tilted; the men stop and look back ----------
  if (t < HAND0) {
    const u = t - POV0, blur = lerp(14, 5, sm(u / 1)), cam: Cam = { s: 0.8, cx: 1150, cy: gyL - 120 };
    const lid = u < 0.25 ? 1 - sm(u / 0.25) : t > 2.25 && t < 2.45 ? 0.85 * Math.sin(Math.PI * seg(t, 2.25, 2.45)) : 0;
    return (
      <Svg>
        <defs><filter id="pov13" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={blur} /><feColorMatrix type="saturate" values="0.35" /></filter></defs>
        <g filter="url(#pov13)" transform={`rotate(${-13 + 2 * Math.sin(u * 2)} ${W / 2} ${H / 2}) translate(${W / 2} ${H / 2}) scale(1.4) translate(${-W / 2} ${-H / 2})`}>
          <SideCam {...cam}>
            <SetField13 f={f * 0.5} tracers={false} />
            <Blast13 x={BX} y={ground13(BX)} k={(t - BOOM) / 2.2} s={1.25} seed={51} id="hb2" scorch={false} />
            {men.map(([x0, v], i) => <Man key={i} x0={x0} v={v} i={i} s={cam.s} stop={POV0 + 0.55 + i * 0.12} turnAt={POV0 + 0.65 + i * 0.15} />)}
          </SideCam>
          <FieldLight13 f={f} />
        </g>
        <rect width={W} height={H} fill="#0a0806" opacity={0.25} />
        <Vig13 o={0.85} />
        {lid > 0 && <g fill="#050505"><rect width={W} height={(H / 2) * lid} /><rect y={H - (H / 2) * lid} width={W} height={(H / 2) * lid} /></g>}
      </Svg>
    );
  }
  // ---------- D + E: the hand grips the mud; he gets up ----------
  const top = 1 - sm(seg(t, UP0, KNEE1)), st = sm(seg(t, STAND0, HIT13_S - 0.05));
  const flatLegs: Legs = { F: [[26, -108], [30, 2]], B: [[-2, -106], [-6, 2]], off: 0 };
  const legs = st > 0 ? ll(KNEEL as Legs, STAND, st) : ll(KNEEL as Legs, flatLegs, top);
  const grip = sm(seg(t, 2.95, 3.12)), twitch = t < 2.95 ? 6 * Math.max(0, Math.sin((t - HAND0) * 30)) * (t > 2.75 ? 1 : 0) : 0;
  const OVER_F: Arm = [[26, -474], [30 + twitch, -596 + 20 * grip]], OVER_B: Arm = [[16, -468], [18, -588]];
  const KNEE_F: Arm = [[54, -300], [76, -244]], KNEE_B: Arm = [[30, -310], [60, -250]];
  const push = sm(seg(t, UP0, UP0 + 0.35));
  const armF: Arm = t < UP0 ? OVER_F : top > 0.05 ? [lp(OVER_F[0], PUSHUP_F[0], push), lp(OVER_F[1], PUSHUP_F[1], push)] : st > 0 ? [lp(KNEE_F[0], [30, -320], st), lp(KNEE_F[1], [40, -250], st)] : KNEE_F;
  const armB: Arm = t < UP0 ? OVER_B : top > 0.05 ? [lp(OVER_B[0], [40, -320], push), lp(OVER_B[1], [70, -270], push)] : st > 0 ? [lp(KNEE_B[0], [-20, -320], st), lp(KNEE_B[1], [-30, -250], st)] : KNEE_B;
  const breathe = top < 0.05 && st < 1 ? 4 * Math.sin(t * 9) : 0, hv = vox("said", t - SAID13_AT);
  const rotP = 88 * top, pivX = FX + lerp(0, 72, 1 - top) * (1 - st), lift = -34 * top;
  // the hand's world position when flat (for the close-up framing)
  const handW: P = [FX + 597, gyF - 25];
  const camD: Cam = { s: 3.0, cx: handW[0] - 20, cy: handW[1] - 90 }, camE0: Cam = { s: 1.2, cx: FX + 260, cy: gyF - 340 }, camE1: Cam = { s: 1.5, cx: FX + 120, cy: gyF - 400 };
  let cam: Cam = t < UP0 ? cl(camD, { ...camD, s: 3.2 }, seg(t, HAND0, UP0)) : cl(camE0, camE1, sm(seg(t, UP0, HIT13_S)));
  const sk = shake(t, 2.95, 6, 0.25);
  const ring = 0.25 * (1 - seg(t, HAND0, HIT13_S));
  return (
    <Svg>
      <g transform={`translate(${sk[0]} ${sk[1]})`}>
        <SideCam {...cam}>
          <SetField13 f={f * 0.6} tracers={false} />
          {men.map(([x0, v], i) => <Man key={i} x0={x0} v={v} i={i} s={cam.s} stop={POV0 + 0.55 + i * 0.12} turnAt={POV0 + 0.65 + i * 0.15} />)}
          <Contact x={FX + 200 * top + 40} y={gyF} w={lerp(80, 240, top)} />
          {/* mud squeezing out of his fist as it grips */}
          {grip > 0 && top > 0.9 && [[-26, 8, 10], [20, 10, 9], [0, 16, 12], [32, -2, 7]].map(([dx, dy, rr], i) => <circle key={i} cx={handW[0] + dx} cy={handW[1] + 14 + dy - 6 * grip} r={rr * grip} fill="#3a332b" stroke="#121416" strokeWidth={2} />)}
          <g transform={`translate(0 ${lift}) rotate(${rotP + breathe * 0.3} ${pivX} ${gyF})`}><LitC id="hcm2" s={cam.s}><Commander13 x={FX} y={gyF} face={hv >= 6 ? "fury" : hv >= 3 ? "talk" : st > 0.6 ? "stern" : "pain"} blood={1} dirt={1}
            tilt={top < 0.05 && st < 0.5 ? 18 : 0} lean={top < 0.05 ? 8 * (1 - st) + breathe * 0.5 : 0} legsCustom={legs as never} armF={armF} armB={armB} /></LitC></g>
        </SideCam>
        <FieldLight13 f={f} />
        <Rain13 f={f * 0.6} o={0.6} />
      </g>
      <Vig13 o={0.5 + ring} />
    </Svg>
  );
};
const Vig13: React.FC<{ o: number }> = ({ o }) => <g><defs><radialGradient id="vig13" cx="50%" cy="50%" r="70%"><stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={1} /></radialGradient></defs><rect width={W} height={H} fill="url(#vig13)" opacity={o} /></g>;

/* ================= shot 5: "I SAID ADVANCE..." (25.55-26.48 = 0.93 s; the pre-drop bar comes back) =================
   his face fills the screen, bloody and filthy, the battlefield soft behind him; his fist comes up into frame as he
   snarls the line; the camera creeps in. "GODDAMMIT!!" lands on the drop = the first cut of the montage.            */
export const SAID13_S = 0.93;
const SaidShot13: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, X = 386, gy = ground13(X);
  const up = sm(seg(t, 0.05, 0.42)), FIST: Arm = [[-44, -440], [-66, -548]], LOW: Arm = [[-20, -320], [-30, -250]];
  // mouth follows the real voice: "...AD-VAAANCE" (the line started in the hit shot)
  const v = vox("said", t + HIT13_S - SAID13_AT), face: Face13 = v >= 6 ? "fury" : v >= 3 ? "talk" : "stern";
  const cam: Cam = cl({ s: 4.4, cx: X + 14, cy: gy - 452 }, { s: 5.1, cx: X + 16, cy: gy - 448 }, sm(t / SAID13_S));
  const sk: P = [2.5 * Math.sin(t * 70), 2 * Math.cos(t * 57)];
  return (
    <Svg>
      <g transform={`translate(${sk[0]} ${sk[1]})`}>
        <defs><filter id="said13" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={7} /></filter></defs>
        <g filter="url(#said13)"><SideCam {...cam}><SetField13 f={f * 0.6} tracers={false} /><Blast13 x={X + 700} y={ground13(X + 700) - 40} k={0.6 + t / 3} s={1.2} seed={61} id="sb" scorch={false} /></SideCam></g>
        <SideCam {...cam}>
          <LitC id="scm" s={cam.s}><Commander13 x={X} y={gy} face={face} blood={1} dirt={1} lean={4 * Math.sin(t * 9)} armB={[lp(LOW[0], FIST[0], up), lp(LOW[1], FIST[1], up)]} armF={[[30, -320], [40, -250]]} /></LitC>
        </SideCam>
        <FieldLight13 f={f} />
        <Rain13 f={f * 0.6} o={0.5} />
      </g>
      <Vig13 o={0.55} />
    </Svg>
  );
};

/* ================= shot 6: the victory montage (10 bars = 18.75 s, one hard cut per bar on the heavy part) =================
   1 GODDAMMIT!! - he roars, fist up, his men surge past him     2 he limps on, still out in front
   3 a grenade lobbed into the MG nest, it blows                  4 our tank breaks through the smoke and fires
   5 the line leaps down into the enemy trench                     6 the enemy drop their rifles, hands up, and run
   7 the kid pulls our red flag out of the mud                     8 the charge up the hill
   9 the flag passes hand to hand up to the commander             10 he plants it on the top
   The sky warms bar by bar toward sunrise (dawn 0 -> 0.8).                                                       */
export const MONT13_S = 10 * BAR;
type RunP = { id: string; x: number; y: number; s: number; d: number; v?: number; eff?: number; face?: Face13; kid?: boolean; flip?: boolean; lean?: number; armF?: Arm; armB?: Arm; holdF?: React.ReactNode; holdB?: React.ReactNode; legs?: Legs };
const RunS: React.FC<RunP> = ({ id, x, y, s, d, v = 0, eff = 0.9, face = "charge", kid, flip, lean = 0, armF = HOLD_F, armB = HOLD_B, holdF, holdB, legs }) => {
  const rc = runCycle(d / runStride(eff), eff);
  return <g><Contact x={x} y={y} /><LitC id={id} s={s}><Soldier13 x={x} y={y} v={v} kid={kid} flip={flip} face={face} lean={rc.lean + lean} legsCustom={(legs ?? rc.legs) as never} footRoll={!legs} armF={armF} armB={armB}
    holdF={holdF === undefined && armF === HOLD_F ? <Rifle11 x={64} y={-318} r={-7} /> : holdF} holdB={holdB} /></LitC></g>;
};
const RIFLE = <Rifle11 x={64} y={-318} r={-7} />;
const FIST13: Arm = [[-44, -440], [-66, -548]];
const Mont1: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const X = 386, gy = ground13(X), punch = 1 - sm(seg(t, 0, 0.35));
  const cam: Cam = { s: 1.2 + 0.25 * punch, cx: X + 90, cy: gy - 330 }, sk = shake(t, 0, 30, 0.6);
  const v = vox("said", t + HIT13_S + SAID13_S - SAID13_AT), face: Face13 = v >= 5 ? "roar" : "fury";   // "GODDAMMIT!!" on the drop
  const men = [[-500, 0, 640, 0], [-900, 1, 700, 1], [-300, 2, 600, 0], [-1300, 0, 720, 1], [-1050, 2, 660, 0]] as const;
  const M = (i: number) => { const [x0, v, sp] = men[i], x = X + x0 + sp * t; return <RunS key={i} id={`m1${i}`} x={x} y={ground13(x)} s={cam.s} d={x - x0} v={v} />; };
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} />
        {[0, 2, 4].map(M)}
        <LitC id="m1c" s={cam.s}><Commander13 x={X} y={gy} face={face} blood={1} dirt={1} lean={-4} legsCustom={{ F: [[30, -106], [44, 4]], B: [[-18, -106], [-36, 4]], off: 4 } as never} armB={FIST13} armF={[[30, -320], [40, -250]]} /></LitC>
        {[1, 3].map(M)}
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} /><Rain13 f={f} o={0.5 * (1 - dawn)} />
    </g>
  );
};
const Mont2: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const V = 230, cx0 = 900, x = cx0 + V * t, y = ground13(x), d = V * t, rc = runCycle(d / runStride(0.45), 0.45), limp = Math.max(0, Math.sin((d / runStride(0.45)) * Math.PI * 2));
  const cam: Cam = { s: 0.95, cx: x + 60, cy: y - 330 };
  return (
    <g>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} />
        {[[-300, 1], [-520, 0], [-760, 2]].map(([dx, v], i) => { const mx = x + dx + 20 * Math.sin(t * 2 + i); return <RunS key={i} id={`m2${i}`} x={mx} y={ground13(mx)} s={cam.s} d={mx} v={v} eff={0.55} />; })}
        <Contact x={x} y={y} />
        <LitC id="m2c" s={cam.s}><Commander13 x={x} y={y + 10 * limp} face="fury" blood={1} dirt={1} lean={rc.lean + 10 + 6 * limp} legsCustom={rc.legs as never} footRoll armF={[[46, -330], [20, -320]]} armB={[[-10, -400], [40, -470]]} /></LitC>
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} /><Rain13 f={f} o={0.4 * (1 - dawn)} />
    </g>
  );
};
const Mont3: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const [nx, ny] = NEST13_POS, TX = nx - 620, ty = ground13(TX), THROW = 0.42, LANDG = 1.05, BOOMN = 1.15, boomed = t >= BOOMN;
  const wind = sm(seg(t, 0.05, THROW)), rel = sm(seg(t, THROW, THROW + 0.1));
  const armF: Arm = [lp([20, -380], [-50, -470], wind), lp([-20, -440], [-100, -500], wind)], armThrow: Arm = [[60, -420], [120, -460]];
  const gk = c01((t - THROW) / (LANDG - THROW)), hand: P = [TX + 120, ty - 470];
  const gx = lerp(hand[0], nx - 40, gk), gyv = lerp(hand[1], ny - 80, gk) - 380 * Math.sin(Math.PI * gk);
  const cam: Cam = { s: 0.78, cx: nx - 300, cy: ny - 280 }, sk = shake(t, BOOMN, 26, 0.6);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} nestFire={!boomed} ruined={boomed} tracers={!boomed} />
        <Blast13 x={nx - 40} y={ny} k={(t - BOOMN) / 1.6} s={1.15} seed={71} id="m3b" />
        <Contact x={TX} y={ty} />
        <LitC id="m3s" s={cam.s}><Soldier13 x={TX} y={ty} v={1} face="charge" legsCustom={KNEEL as never} lean={-6 * wind + 14 * rel} armF={t < THROW ? armF : [lp(armF[0], armThrow[0], rel), lp(armF[1], armThrow[1], rel)]} armB={HOLD_B} /></LitC>
        {t >= 0.05 && t < LANDG + 0.1 && <g transform={`translate(${t < THROW ? lerp(TX - 20, TX - 100, wind) : gx} ${t < THROW ? lerp(ty - 440, ty - 500, wind) : gyv}) rotate(${t * 900})`}><ellipse rx={13} ry={16} fill="#4d5440" stroke="#121416" strokeWidth={3} /><rect x={-4} y={-24} width={8} height={9} fill="#2a2d24" stroke="#121416" strokeWidth={2} /></g>}
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} />
      {t >= BOOMN && t < BOOMN + 0.12 && <rect width={W} height={H} fill="#fff1d8" opacity={0.6 * (1 - (t - BOOMN) / 0.12)} />}
    </g>
  );
};
const Mont4: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const tx = 1250 + 260 * t, ty = ground13(tx), FIRE = 1.25, fire = t >= FIRE ? Math.max(0, 1 - (t - FIRE) / 0.25) : 0, recoil = t >= FIRE ? 30 * Math.max(0, 1 - (t - FIRE) / 0.3) : 0;
  const cam: Cam = { s: 0.6, cx: 1900, cy: ty - 330 }, sk = shake(t, FIRE, 20, 0.5);
  const r = rng(81), puffs = Array.from({ length: 22 }, () => [r(), r(), r()]);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} />
        <Tank13 x={tx - recoil} y={ty} s={0.95} f={f} fire={fire} aim={-4} />
        {/* the smoke wall it bursts out of: puffs left of x 1750, thinning and torn as the hull pushes through */}
        {puffs.map(([a, b2, c], i) => { const px = 1080 + a * 640 - 40 * t, py = ty - 60 - b2 * 640, rr = 90 + c * 130, cut = px > tx - 80 ? 0.35 : 1;
          return <circle key={i} cx={px + 30 * Math.sin(t + i)} cy={py - 20 * t} r={rr} fill={i % 2 ? "#5b5b60" : "#4a4a50"} stroke="#121416" strokeWidth={4} opacity={0.92 * cut} />; })}
        {[[2050, 0], [2280, 2]].map(([x0, v], i) => { const x = x0 + 420 * t; return <RunS key={i} id={`m4${i}`} x={x} y={ground13(x)} s={cam.s} d={x} v={v} />; })}
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} />
    </g>
  );
};
const Mont5: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const mid = (EN_T0 + EN_T1) / 2, bot = ground13(mid), cam: Cam = { s: 0.72, cx: mid - 40, cy: bot - 330 };
  const jumps = [[0.25, EN_T0 - 220, EN_T0 + 70, 0], [0.55, EN_T0 - 320, EN_T0 + 170, 1], [0.85, EN_T0 - 260, mid + 40, 2]] as const;
  const ens = [[EN_T0 + 110, 0.62], [EN_T0 + 200, 0.92]] as const;
  const sk = jumps.reduce((a, [at]) => { const q = shake(t, at + 0.42, 8, 0.25); return [a[0] + q[0], a[1] + q[1]] as P; }, [0, 0] as P);
  const TUCK: Legs = { F: [[46, -150], [30, -80]], B: [[10, -140], [-20, -70]], off: 0 };
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} />
        {ens.map(([x, at], i) => { const c = crumple(t, at, 1); return <g key={i}><Contact x={x + 200 * c.k3} y={ground13(x)} w={lerp(70, 170, c.k3)} />
          <g transform={`rotate(${c.on ? c.rot : 0} ${x + 40} ${ground13(x)})`}><LitC id={`m5e${i}`} s={cam.s}><Enemy13 x={x} y={ground13(x)} flip lean={c.on ? c.lean : 0} legsCustom={(c.on ? c.legs : STAND) as never} armF={c.on ? c.arms[0] : HOLD_F} armB={c.on ? c.arms[1] : HOLD_B} holdF={c.on ? undefined : RIFLE} /></LitC></g></g>; })}
        {jumps.map(([at, x0, x1, v], i) => { const u = t - at, run = u < 0, k = c01(u / 0.42), landed = u >= 0.42;
          const x = run ? x0 + 500 * u : landed ? x1 + 60 * Math.min(1, (u - 0.42) * 3) : lerp(x0, x1, k), y = run ? ground13(x) : landed ? ground13(x) : lerp(ground13(x0), ground13(x1), k * k) - 260 * Math.sin(Math.PI * k);
          return <RunS key={i} id={`m5s${i}`} x={x} y={y} s={cam.s} d={x} v={v} legs={run ? undefined : landed ? ll(KNEEL as Legs, STAND, sm(c01((u - 0.42) / 0.35))) : TUCK} armF={[[60, -360], [120, -380]]} holdF={<Rifle11 x={120} y={-380} r={0} />} />; })}
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} />
    </g>
  );
};
const Mont6: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const xs = [3380, 3500, 3640], cam: Cam = { s: 0.78, cx: 3500, cy: ground13(3500) - 330 };
  const drop = sm(seg(t, 0.25, 0.4)), hands = sm(seg(t, 0.4, 0.65)), turn = t >= 0.95, go = Math.max(0, t - 0.95) * 600;
  const UP_F: Arm = [[44, -430], [56, -520]], UP_B: Arm = [[-30, -430], [-40, -520]];
  return (
    <g>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} noNest />
        {xs.map((x0, i) => { const fx = x0 + 60 * i * 0 - 80 * (1 - drop) * 0, gy = ground13(x0);
          const rk = c01((t - 0.25 - i * 0.05) / 0.4), rx = x0 - 70 - 40 * rk, ry = gy - lerp(330, 8, rk * rk);
          return <g key={`r${i}`} transform={`translate(${rx} ${ry}) rotate(${lerp(-7, -170, rk)})`}>{t > 0.25 && <Rifle11 x={0} y={0} />}</g>; })}
        {xs.map((x0, i) => { const x = turn ? x0 + go * (1 + 0.1 * i) : x0, y = ground13(x), rc = runCycle(go / runStride(0.95), 0.95);
          return <g key={i}><Contact x={x} y={y} /><LitC id={`m6e${i}`} s={cam.s}><Enemy13 x={x} y={y} flip={!turn} lean={turn ? rc.lean + 8 : 0} legsCustom={(turn ? rc.legs : STAND) as never} footRoll={turn}
            armF={turn ? [[40, -330], [80, -300]] : t < 0.25 ? HOLD_F : [lp(HOLD_F[0], UP_F[0], hands), lp(HOLD_F[1], UP_F[1], hands)]} armB={turn ? [[-30, -320], [-60, -280]] : t < 0.25 ? HOLD_B : [lp(HOLD_B[0], UP_B[0], hands), lp(HOLD_B[1], UP_B[1], hands)]} holdF={t < 0.25 ? RIFLE : undefined} /></LitC></g>; })}
        {[[2950, 0], [2780, 1]].map(([x0, v], i) => { const x = x0 + 520 * Math.max(0, t - 0.9); return t > 0.9 ? <RunS key={i} id={`m6s${i}`} x={x} y={ground13(x)} s={cam.s} d={x} v={v} /> : null; })}
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} />
    </g>
  );
};
const Mont7: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const FXb = 1150, gy = surface13(FXb), up = sm(seg(t, 0.35, 1.35)), kidUp = sm(seg(t, 0.7, 1.5));
  const r = 88 * (1 - up), flat = 1 - sm(seg(t, 0.35, 0.6)), wind = sm(seg(t, 0.8, 1.6));
  const KX = FXb - 70, armF: Arm = [lp([60, -280], FLAG_F[0], up), lp([110, -200], FLAG_F[1], up)], armB: Arm = [lp([50, -260], FLAG_B[0], up), lp([100, -170], FLAG_B[1], up)];
  const cam: Cam = cl({ s: 1.3, cx: FXb + 120, cy: gy - 220 }, { s: 1.15, cx: FXb + 60, cy: gy - 380 }, sm(seg(t, 0.4, 1.6)));
  return (
    <g>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} />
        <Flag13 x={FXb} y={gy} r={r} t={t * 2} wind={wind} flat={flat} mud={1} />
        <Contact x={KX} y={gy} />
        <LitC id="m7k" s={cam.s}><Soldier13 x={KX} y={gy} kid face={t < 1.1 ? "charge" : "proud"} legsCustom={ll(KNEEL as Legs, STAND, kidUp) as never} lean={16 * (1 - kidUp)} armF={armF} armB={armB} /></LitC>
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} />
    </g>
  );
};
const Mont8: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const lead = 3900 + 300 * t, cam: Cam = { s: 0.72, cx: lead - 120, cy: ground13(lead - 200) - 300 };
  const flagHold = <Flag13 x={86} y={-60} t={t * 2} wind={1} mud={1} />;
  const run = [[0, 2, 1, true], [-160, 0, 0, false], [-330, 1, 0, false], [-520, 2, 0, false], [-700, 0, 0, false]] as const;
  return (
    <g>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} noNest />
        {run.map(([dx, v, isKid, flag], i) => { const x = lead + dx, y = ground13(x); return flag
          ? <RunS key={i} id={`m8k`} x={x} y={y} s={cam.s} d={x} kid face="charge" lean={10} armF={FLAG_F} armB={FLAG_B} holdF={null} holdB={flagHold} />
          : <RunS key={i} id={`m8s${i}`} x={x} y={y} s={cam.s} d={x + i * 90} v={v} lean={10} />; })}
        {(() => { const x = lead - 260, y = ground13(x), rc = runCycle(x / runStride(0.5), 0.5); return <g><Contact x={x} y={y} /><LitC id="m8c" s={cam.s}><Commander13 x={x} y={y} face="fury" blood={1} dirt={1} lean={rc.lean + 14} legsCustom={rc.legs as never} footRoll armF={[[46, -330], [20, -320]]} armB={[[-10, -400], [40, -470]]} /></LitC></g>; })()}
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} />
    </g>
  );
};
const Mont9: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const XK = 4470, XS = 4580, XC = 4700, P1 = [0.45, 0.8], P2 = [1.1, 1.45];
  const k1 = sm(seg(t, P1[0], P1[1])), k2 = sm(seg(t, P2[0], P2[1]));
  const holder = t < P1[1] ? 0 : t < P2[1] ? 1 : 2, px = lerp(lerp(XK + 86, XS + 86, k1), XC + 86, k2), py = ground13(px) - 60;
  const reach: Arm = [[60, -380], [110, -430]];
  const cam: Cam = { s: 0.95, cx: 4600, cy: ground13(4600) - 360 };
  return (
    <g>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} noNest />
        <Flag13 x={px} y={py} r={4 * Math.sin(t * 3)} t={t * 2} wind={1} mud={1} />
        <Contact x={XK} y={ground13(XK)} /><LitC id="m9k" s={cam.s}><Soldier13 x={XK} y={ground13(XK)} kid face="proud" armF={holder === 0 ? FLAG_F : HOLD_F} armB={holder === 0 ? FLAG_B : HOLD_B} /></LitC>
        <Contact x={XS} y={ground13(XS)} /><LitC id="m9s" s={cam.s}><Soldier13 x={XS} y={ground13(XS)} v={1} face="stern" armF={holder === 1 ? FLAG_F : t > P1[0] - 0.25 && holder === 0 ? reach : HOLD_F} armB={holder === 1 ? FLAG_B : HOLD_B} /></LitC>
        <Contact x={XC} y={ground13(XC)} /><LitC id="m9c" s={cam.s}><Commander13 x={XC} y={ground13(XC)} face={holder === 2 ? "proud" : "stern"} blood={1} dirt={1} armF={holder === 2 ? FLAG_F : t > P2[0] - 0.25 ? reach : [[30, -320], [40, -250]]} armB={holder === 2 ? FLAG_B : [[-20, -320], [-30, -250]]} /></LitC>
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} />
    </g>
  );
};
const Mont10: React.FC<{ t: number; f: number; dawn: number }> = ({ t, f, dawn }) => {
  const X = TOP_X - 90, gy = ground13(X), PLANT = 0.85, lift = sm(seg(t, 0, 0.6)), down = t >= PLANT, ad = Math.max(0, t - PLANT);
  const poleX = X + 86, poleY = down ? gy + 30 : gy - 60 - 160 * lift + 220 * sm(seg(t, 0.65, PLANT));
  const UPF: Arm = [[70, -430], [92, -560]], UPB: Arm = [[60, -380], [88, -470]];
  const armF: Arm = down ? [[66, -380], [86, -440]] : [lp(FLAG_F[0], UPF[0], lift), lp(FLAG_F[1], UPF[1], lift)];
  const armB: Arm = down ? [[-20, -320], [-30, -250]] : [lp(FLAG_B[0], UPB[0], lift), lp(FLAG_B[1], UPB[1], lift)];
  const cam: Cam = cl({ s: 0.95, cx: X + 60, cy: gy - 420 }, { s: 0.8, cx: X + 80, cy: gy - 470 }, sm(seg(t, PLANT, BAR)));
  const sk = shake(t, PLANT, 22, 0.45);
  return (
    <g transform={`translate(${sk[0]} ${sk[1]})`}>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} noNest />
        <Flag13 x={poleX} y={poleY} t={t * 2.5} wind={down ? 1 : 0.6} mud={1} />
        {down && ad < 0.5 && [[-50, 0], [-20, 1], [30, 2], [60, 3]].map(([dx, k]) => <circle key={k} cx={poleX + dx * (1 + ad * 3)} cy={gy - 20 - 220 * ad + 900 * ad * ad} r={9} fill="#3a332b" stroke="#121416" strokeWidth={2} />)}
        <Contact x={X} y={gy} />
        <LitC id="m10c" s={cam.s}><Commander13 x={X} y={gy} face={down ? "proud" : "fury"} blood={1} dirt={1} legsCustom={(down ? { F: [[30, -106], [44, 4]], B: [[-18, -106], [-36, 4]], off: 4 } : STAND) as never} armF={armF} armB={armB} /></LitC>
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} />
    </g>
  );
};
const MONT13 = [Mont1, Mont2, Mont3, Mont4, Mont5, Mont6, Mont7, Mont8, Mont9, Mont10];
const MontShot13: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, b = Math.min(9, Math.floor(t / BAR)), tb = t - b * BAR, dawn = Math.min(0.8, (b + tb / BAR) * 0.085);
  const M = MONT13[b];
  return <Svg><M t={tb} f={f} dawn={dawn} /></Svg>;
};

/* ================= shot 7: sunrise (45.23-50.00 = 4.77 s) =================
   wide on the hilltop: the commander, bloodied and alive, stands under our planted flag with the sun coming up behind;
   his men around him cheer and thrust their rifles up; the camera eases back; hold, then fade to black.          */
export const SUN13_S = 4.77;
const SunShot13: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, X = TOP_X - 90, gy = ground13(X), poleX = X + 86, dawn = lerp(0.85, 1, sm(t / SUN13_S));
  const cam: Cam = cl({ s: 0.66, cx: X + 30, cy: gy - 360 }, { s: 0.54, cx: X + 30, cy: gy - 400 }, sm(seg(t, 0, SUN13_S)));
  const fade = sm(seg(t, SUN13_S - 1.1, SUN13_S));
  const UPR: Arm = [[50, -430], [66, -548]], UPB: Arm = [[-30, -430], [-44, -540]];
  const men = [[-740, 0, false, 0.0], [-560, 1, false, 0.3], [-380, 2, false, 0.15], [420, 1, true, 0.2], [600, 0, true, 0.45], [780, 2, true, 0.1]] as const;
  return (
    <Svg>
      <SideCam {...cam}>
        <SetField13 f={f} dawn={dawn} tracers={false} noNest />
        <Flag13 x={poleX} y={gy + 30} t={t * 2} wind={1} mud={1} />
        {men.map(([dx, v, flip, ph], i) => { const x = X + dx, y = ground13(x), cheer = Math.max(0, Math.sin((t + ph) * 5.5)), up = sm(seg(t, 0.1 + ph * 0.4, 0.4 + ph * 0.4));
          return <g key={i}><Contact x={x} y={y} /><LitC id={`sn${i}`} s={cam.s}><Soldier13 x={x} y={y - 18 * cheer * up} v={v} flip={flip} face={cheer > 0.3 ? "shout" : "proud"}
            armF={[lp(HOLD_F[0], UPR[0], up), lp(HOLD_F[1], UPR[1], up)]} armB={i % 2 ? [lp(HOLD_B[0], UPB[0], up), lp(HOLD_B[1], UPB[1], up)] : HOLD_B}
            holdF={<Rifle11 x={lerp(64, 66, up)} y={lerp(-318, -548, up)} r={lerp(-7, -78, up)} />} /></LitC></g>; })}
        {/* the kid beside the flag, looking up at it */}
        <Contact x={X - 200} y={ground13(X - 200)} /><LitC id="snk" s={cam.s}><Soldier13 x={X - 200} y={ground13(X - 200)} kid face="proud" tilt={-14} armF={[[40, -330], [58, -270]]} armB={HOLD_B} holdF={<Rifle11 x={58} y={-270} r={-80} />} /></LitC>
        <Contact x={X} y={gy} />
        <LitC id="snc" s={cam.s}><Commander13 x={X} y={gy} face="proud" blood={1} dirt={1} tilt={-6} lean={2 * Math.sin(t * 2)} armF={[[66, -380], [86, -440]]} armB={[[-20, -320], [-30, -250]]} /></LitC>
      </SideCam>
      <FieldLight13 f={f} dawn={dawn} />
      {fade > 0 && <rect width={W} height={H} fill="#000" opacity={fade} />}
    </Svg>
  );
};

export const D13M: { id: string; frames: number; el: React.FC<{ f: number }> }[] = [
  { id: "hook", frames: Math.round(HOOK13_S * 30), el: HookShot13 },
  { id: "speech", frames: Math.round(SPEECH13_S * 30), el: SpeechShot13 },
  { id: "charge", frames: Math.round(CHARGE13_S * 30), el: ChargeShot13 },
  { id: "hit", frames: Math.round(HIT13_S * 30), el: HitShot13 },
  { id: "said", frames: Math.round(SAID13_S * 30), el: SaidShot13 },
  { id: "montage", frames: Math.round(MONT13_S * 30), el: MontShot13 },
  { id: "sunrise", frames: Math.round(SUN13_S * 30), el: SunShot13 },
];
/* bold on-screen captions (owner: yes), timed to the real voice; shot seconds -> [from, to, lines, shout?]
   lower-middle of the frame, clear of the Shorts title/buttons; shouts are bigger and fire-orange                */
type Cue = [number, number, string[], boolean?, number?];
const CAPS13: Record<string, Cue[]> = {
  speech: [[1.5, 3.55, ["LOOK AT THE MEN", "LYING IN THAT MUD."]], [3.88, 5.75, ["THEY DIDN'T DIE", "SO WE COULD RUN!"]], [6.12, 7.08, ["TODAY..."]], [7.08, 9.3, ["WE FINISH", "WHAT THEY STARTED!"]]],
  charge: [[0.85, CHARGE13_S, ["ADVANCE!!"], true]],
  hit: [[0, 0.12, ["ADVANCE!!"], true], [SAID13_AT, SAID13_AT + 1.0, ["I SAID..."]], [SAID13_AT + 1.0, HIT13_S, ["I SAID", "ADVANCE..."]]],
  said: [[0, SAID13_S, ["I SAID", "ADVANCE..."], false, 1440]],
  montage: [[0, 1.25, ["GODDAMMIT!!"], true]],
};
export const Caps13: React.FC<{ id: string; t: number }> = ({ id, t }) => {
  const c = (CAPS13[id] ?? []).find(([a, b]) => t >= a && t < b); if (!c) return null;
  const [a, , lines, big, yc = 1250] = c, fs = Math.min(big ? 150 : 92, 990 / (0.7 * Math.max(...lines.map((l) => l.length)))), pop = 0.82 + 0.18 * sm((t - a) / 0.09), y0 = yc - ((lines.length - 1) * fs * 1.1) / 2;
  return <AbsoluteFill><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
    <g transform={`translate(540 ${y0}) scale(${pop}) translate(-540 ${-y0})`}>
      {lines.map((s, k) => <text key={k} x={540} y={y0 + k * fs * 1.1} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={fs} letterSpacing={2}
        fill={big ? "#ffb347" : "#fffaf2"} stroke="#0b0806" strokeWidth={big ? 16 : 12} strokeLinejoin="round" paintOrder="stroke">{s}</text>)}
    </g></svg></AbsoluteFill>;
};
export const Day13Motion: React.FC<{ i: number }> = ({ i }) => { const f = useCurrentFrame() / 2; const M = D13M[i]; return <><M.el f={f} /><Caps13 id={M.id} t={f / 30} /></>; };
