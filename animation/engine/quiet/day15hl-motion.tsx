// Day 15 ("HE LIED") motion, one shot at a time (owner approves each). 60 fps comps; f = frame / 2 (30 fps units), t = f / 30.
// Characters on Rig 2 (rig15 poses), sets from day15hl-sets2 (owner's depth rules).
//   0 hook   living room: close on the photo in the son's hands -> pull back (son + dad on the sofa) -> "Dad... who is
//            this guy?" -> slow push into the dad's face -> white flash into the flashback
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { W, H, INK, rng } from "./kit";
import { ink } from "./day01-sets";
import { headPt, type Pt } from "./rig2";
import { DadNow15, Kid15, Photo15, Teddy, DadY15, Enemy15, Rifle15, Friend15, Rpg15, Rocket15, Q_AIM, Q_RPG, Q_SLUMP, Grenade, GLOVE15, rig15, type Q } from "./day15hl-cast";
import { LR_F, DAD_SIT_X, Q_SIT15 } from "./day15hl-sets";
import { Living2, Bunker2, Back15, Ruins2, VIEWS15, Q_DITCH, DAD_DITCH_X, TANK_X15 } from "./day15hl-sets2";
import { PinHole15, PinFront15, PinClip15, Tank15, Jet15, Bomb15, Bunker, BK_F, F15, PIN_X, RIDGE_X, ground15 } from "./day15hl-sets";
import { Blast13 } from "./day13-sets";
import { Flames } from "./day11-sets";

const c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (t: number, a: number, b: number) => sm((t - a) / (b - a));
type Cam = { z: number; x: number; y: number };
const camAt = (keys: [number, Cam][], t: number): Cam => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, a] = keys[i], [t1, b] = keys[i + 1]; if (t <= t1) { const k = sm((t - t0) / (t1 - t0)); return { z: a.z * Math.pow(b.z / a.z, k), x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }; } }
  return keys[keys.length - 1][1];
};
const View: React.FC<{ c: Cam; children: React.ReactNode }> = ({ c, children }) => <g transform={`translate(${W / 2} ${H / 2}) scale(${c.z}) translate(${-c.x} ${-c.y})`}>{children}</g>;
const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision">{children}</svg></AbsoluteFill>;

/* ================= 0 HOOK (v3) =================
 * No gaps, ~5.4 s. A big open box on the floor; the son kneels at it. Each thing comes up IN his hand, he looks at it, tosses
 * it over his shoulder (toy car, old papers) -> third reach, he slowly pulls out the photo -> big punch-in on it -> he holds it
 * up: "Dad... who is this guy?" -> the dad freezes mid-sip, the mug trembles -> push in -> white flash. */
export const HOOK15_S = 5.4;
const KID_X0 = 900, KID_Y0 = LR_F + 50, KID_S = 0.62;
const BOX_X = 745, BOX_Y = LR_F + 70, BOX_W = 210, BOX_H = 120;   // floor box (screen): centre x, base y
const Q_KNEEL: Q = { y: -112, fF: [70, 0], fB: [-112, -4], aFB: 62 };
type K = [number, Pt];
const IN: Pt = [150, 150], UP: Pt = [86, 26], TOSS: Pt = [-30, -128], LOOKP: Pt = [50, -4], SHOW: Pt = [104, -40];
const HF: K[] = [[0, [130, 110]], [0.22, UP], [0.48, UP], [0.62, TOSS], [0.84, IN], [1.04, UP], [1.22, UP], [1.36, TOSS], [1.6, IN], [1.78, [140, 160]], [2.12, LOOKP], [2.9, LOOKP], [3.08, SHOW]];
const HB: K[] = [[0, [118, 96]], [1.5, [118, 96]], [1.7, [128, 140]], [2.12, [64, 0]], [2.9, [64, 0]], [3.08, [96, 0]]];
const path = (ks: K[], t: number): Pt => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) { const [t0, a] = ks[i], [t1, b] = ks[i + 1]; if (t <= t1) { const k = sm((t - t0) / (t1 - t0)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; } } return ks[ks.length - 1][1]; };
const kidQ = (t: number): Q => {
  const hF = path(HF, t), hB = path(HB, t), low = c01(hF[1] / 150), show = ease(t, 2.9, 3.08);
  const wig = t > 1.6 && t < 1.8 ? 6 * Math.sin(t * 40) : 0;
  return { ...Q_KNEEL, hips: 6 + 22 * low, chest: 4 + 22 * low, neck: (hF[1] < 40 ? 22 : 28) - 26 * show, hF: [hF[0] + wig, hF[1]], hB };
};
/** what is in his hand: [from, to(release), kind]  kinds 0 papers, 1 toy car, 2 photo */
const HELD: [number, number, number][] = [[0, 0.6, 1], [0.84, 1.34, 0]];
const LAND: Pt[] = [[1120, LR_F + 64], [1060, LR_F + 70]];
const Junk: React.FC<{ k: number }> = ({ k }) => k === 0
  ? <g><rect x={-30} y={-22} width={60} height={42} rx={3} fill="#e8dcc0" stroke={INK} strokeWidth={3} transform="rotate(-8)" /><rect x={-26} y={-20} width={60} height={42} rx={3} fill="#f2e8d0" stroke={INK} strokeWidth={3} /><path d="M-16,-8 L22,-8 M-16,4 L14,4" stroke="#9a8c70" strokeWidth={3} /></g>
  : <g><rect x={-32} y={-16} width={64} height={22} rx={7} fill="#3a6aa8" stroke={INK} strokeWidth={3} /><rect x={-14} y={-30} width={30} height={16} rx={4} fill="#5a8ac8" stroke={INK} strokeWidth={3} /><circle cx={-17} cy={8} r={9} fill={INK} /><circle cx={17} cy={8} r={9} fill={INK} /></g>;
const handAt = (t: number): Pt => { const r = rig15(kidQ(t)); return [KID_X0 - r.handF[0] * KID_S, KID_Y0 + r.handF[1] * KID_S]; };
/** the floor box: back (dark inside + back flap + stuff poking out), then the front (panel + front flaps) drawn over his hands */
const BoxBack: React.FC = () => { const x0 = BOX_X - BOX_W / 2, x1 = BOX_X + BOX_W / 2, y0 = BOX_Y - BOX_H;
  return <g>
    <path d={`M${x0 + 14},${y0 - 22} L${x1 - 10},${y0 - 22} L${x1},${y0} L${x0},${y0} Z`} fill="#2a1c12" {...ink(4)} />
    <path d={`M${x0 + 14},${y0 - 22} L${x0 + 30},${y0 - 96} L${x1 - 20},${y0 - 100} L${x1 - 10},${y0 - 22} Z`} fill="#b48c5c" {...ink(4)} />
    <rect x={x0 + 40} y={y0 - 44} width={46} height={40} fill="#e8dcc0" stroke={INK} strokeWidth={3} transform={`rotate(-14 ${x0 + 60} ${y0 - 20})`} />
    <rect x={x0 + 104} y={y0 - 36} width={54} height={30} rx={4} fill="#6a5a8a" stroke={INK} strokeWidth={3} transform={`rotate(10 ${x0 + 130} ${y0 - 20})`} />
    <path d={`M${x1 - 60},${y0 - 6} q10,-50 30,-60`} stroke="#8a6a3a" strokeWidth={6} fill="none" />
  </g>; };
const BoxFront: React.FC = () => { const x0 = BOX_X - BOX_W / 2, x1 = BOX_X + BOX_W / 2, y0 = BOX_Y - BOX_H;
  return <g>
    <path d={`M${x0},${y0} L${x1},${y0} L${x1 - 6},${BOX_Y} L${x0 + 6},${BOX_Y} Z`} fill="#a8845a" {...ink(5)} />
    <path d={`M${x0 + 20},${y0 + 46} L${x1 - 20},${y0 + 46}`} stroke="#7a5a3a" strokeWidth={4} opacity={0.6} />
    <path d={`M${x0},${y0} L${x0 - 56},${y0 + 30} L${x0 - 44},${y0 + 4} Z`} fill="#c09a6a" {...ink(4)} />
    <path d={`M${x1},${y0} L${x1 + 50},${y0 + 26} L${x1 + 40},${y0 + 2} Z`} fill="#c09a6a" {...ink(4)} />
    <ellipse cx={BOX_X} cy={BOX_Y + 4} rx={BOX_W * 0.6} ry={12} fill="#000" opacity={0.3} />
  </g>; };
/** the dad: rest at chest -> sip -> back -> freezes; tremble after he sees the photo */
const DAD_CHEST: Pt = [84, 74], DAD_SIP: Pt = [50, -30];
const T_SEE = 3.55;
const dadQ = (t: number, f: number): Q => {
  const sip = ease(t, 0.3, 0.75) * (1 - ease(t, 1.6, 2.1)), see = ease(t, T_SEE - 0.2, T_SEE + 0.1), tr = ease(t, T_SEE + 0.05, T_SEE + 0.6) * (3 + 4 * ease(t, T_SEE + 0.6, 5.2));
  const j = tr * Math.sin(f * 2.9), j2 = tr * Math.cos(f * 2.3);
  return { ...Q_SIT15, neck: 16 - 26 * sip + 8 * see + 0.4 * j2, chest: 10 - 4 * sip + 3 * see,
    hF: [lerp(DAD_CHEST[0], DAD_SIP[0], sip) + j, lerp(DAD_CHEST[1], DAD_SIP[1], sip) + j2], hB: [66, 74] };
};
const Mug: React.FC<{ tilt: number; spill: number; steam: number; f: number }> = ({ tilt, spill, steam, f }) => (
  <g transform={`rotate(${tilt})`}>
    {steam > 0 && [0, 1].map((i) => <path key={i} d={`M${6 + i * 14},-58 q-10,-16 0,-30 q10,-14 0,-30`} stroke="#f4ece0" strokeWidth={5} fill="none" strokeLinecap="round" opacity={steam * (0.35 + 0.2 * Math.sin(f * 0.2 + i * 2))} transform={`translate(0 ${-((f * 0.8 + i * 20) % 20)})`} />)}
    <path d="M30,-38 q22,2 20,20 q-2,16 -20,14" stroke={INK} strokeWidth={9} fill="none" /><path d="M30,-38 q22,2 20,20 q-2,16 -20,14" stroke="#e8e0d4" strokeWidth={4} fill="none" />
    <path d="M-10,-52 L34,-52 L30,6 L-6,6 Z" fill="#e8e0d4" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={12} cy={-52} rx={22} ry={5} fill="#6a3e22" stroke={INK} strokeWidth={3} />
    <path d="M-8,-30 L32,-30" stroke="#c0503a" strokeWidth={6} />
    {spill > 0 && [0, 1, 2].map((i) => { const u = ((f * 0.05 + i / 3) % 1); return <ellipse key={i} cx={-8 - 4 * u} cy={-48 + 70 * u * u} rx={4} ry={6} fill="#7a4a2a" opacity={spill * (1 - u)} />; })}
  </g>
);
const dadRest = rig15(dadQ(5, 0)), DAD_HEAD = headPt(dadRest);
const DAD_FACE: Pt = [DAD_SIT_X + DAD_HEAD[0] + 30, LR_F + DAD_HEAD[1] + 60];
const PH_LOOK: Pt = (() => { const h = handAt(2.5); return [h[0] + 44 * KID_S * 0 - 10, h[1] - 52 * KID_S + 10]; })();
/** "Dad..." (3.12-3.45), "who is this guy?" (3.6-4.35) */
const talk = (t: number) => (t > 3.12 && t < 3.45) || (t > 3.6 && t < 4.35) ? 0.25 + 0.55 * Math.abs(Math.sin(t * 15)) : 0;
export const Hook15: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  const kr = rig15(kidQ(t)), dr = rig15(dadQ(t, f));
  const near: Cam = { z: 2.5, x: 820, y: LR_F - 120 }, two: Cam = { z: 1.5, x: 625, y: LR_F - 240 };
  const cam = camAt([[0, near], [1.75, { ...near, z: 2.7, x: 830 }], [2.1, { z: 9.5, x: PH_LOOK[0], y: PH_LOOK[1] }], [2.9, { z: 10.5, x: PH_LOOK[0], y: PH_LOOK[1] }],
    [3.1, { ...two, z: 1.7 }], [3.9, { ...two, z: 1.56, x: 615 }], [5.05, { z: 3.6, x: DAD_FACE[0], y: DAD_FACE[1] }]], t);
  const tr = ease(t, T_SEE + 0.05, T_SEE + 0.6);
  const shake: Pt = t > T_SEE ? [2.2 * tr * Math.sin(f * 1.7), 1.6 * tr * Math.cos(f * 2.1)] : [0, 0];
  const flash = ease(t, 5.0, 5.4), jitter: Pt = t > 2.9 ? [0.9 * Math.sin(f * 0.9), 0.8 * Math.cos(f * 0.7)] : [0, 0];
  const dadFace = t > T_SEE ? "fear" : "calm", sip = ease(t, 0.3, 0.75) * (1 - ease(t, 1.6, 2.1));
  const held = HELD.find(([a, b]) => t >= a && t < b), photoOn = t >= 1.62;
  const kidFace = t > 1.9 ? "ask" : "calm", kidOpen = t > 1.95 && t < 2.95 ? 0.35 : talk(t);
  return (
    <Frame>
      <g transform={`translate(${shake[0]} ${shake[1]})`}>
      <View c={cam}>
        <Living2 f={f} id="h0" noBox>
          <Back15 id="h0d" s={cam.z} dir={[-1, -0.5]} rim="#ffd59a" lamp>
            <DadNow15 x={DAD_SIT_X} y={LR_F} rig={dr} face={dadFace} eye={t > T_SEE ? undefined : sip > 0.6 ? "shut" : undefined}
              itemF={<Mug tilt={-24 * sip + 3 * tr * Math.sin(f * 3.1)} spill={tr} steam={1 - tr} f={f} />} />
          </Back15>
          <g filter="url(#d15lamp)"><BoxBack /></g>
          {/* tossed things: leave his hand at release, arc back over his shoulder to the floor, then lie there */}
          {HELD.map(([, rel, k], i) => { if (t < rel) return null; const u = c01((t - rel) / 0.5), p0 = handAt(rel), p1 = LAND[i];
            const x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u) - 200 * Math.sin(Math.PI * u);
            return <g key={i} transform={`translate(${x} ${y}) rotate(${(i ? -1 : 1) * 420 * u}) scale(0.62)`} filter="url(#d15lamp)"><Junk k={k} /></g>; })}
          <Back15 id="h0k" s={cam.z} dir={[-1, -0.5]} rim="#ffd59a" lamp>
            <Kid15 x={KID_X0} y={KID_Y0} s={KID_S} flip rig={kr} face={kidFace} open={kidOpen}
              itemF={held ? <g transform="translate(0 -14)"><Junk k={held[2]} /></g> : photoOn ? <g transform={`translate(${jitter[0]} ${jitter[1]}) scale(-1 1)`}><Photo15 x={-44} y={-52} s={0.36} id="h0p" /></g> : undefined} />
          </Back15>
          <g filter="url(#d15lamp)"><BoxFront /></g>
          <g transform={`translate(${KID_X0 + 190} ${LR_F + 70})`} filter="url(#d15lamp)"><Teddy s={0.9} /></g>
        </Living2>
      </View>
      </g>
      <rect width={W} height={H} fill="#fffdf6" opacity={flash} />
    </Frame>
  );
};

/* ================= 1 PINNED =================
 * Out of the white flash: close on the young dad stuck in the ditch, slab + rubble on his legs, shoving at it, it won't move
 * -> the ground shakes (the tank) -> pull out wide: a squad of 8 advancing down the street, the tank behind them ->
 * push toward the tank as its gun lowers onto him -> his terrified face looking up (cut). ~4.8 s */
export const PIN15_S = 4.8;
type Cam2 = { s: number; cx: number; cy: number };
const cam2 = (keys: [number, Cam2][], t: number): Cam2 => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, a] = keys[i], [t1, b] = keys[i + 1]; if (t <= t1) { const k = sm((t - t0) / (t1 - t0)); return { s: a.s * Math.pow(b.s / a.s, k), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) }; } }
  return keys[keys.length - 1][1];
};
/** a slow, planted-foot advance (feet stay put on the ground while the other swings). d = distance walked; returns leg part of Q */
const STRIDE = 64;
const walkLegs = (d: number): Partial<Q> => {
  const foot = (off: number) => { const u = (d + off) / (2 * STRIDE), n = Math.floor(u), fr = u - n;
    const plant = n * 2 * STRIDE - off, sw = c01((fr - 0.5) / 0.5), pos = fr < 0.5 ? plant : lerp(plant, plant + 2 * STRIDE, sm(sw));
    return [pos - d + STRIDE * 0.5, fr < 0.5 ? 0 : -26 * Math.sin(Math.PI * sw)] as Pt; };
  const a = foot(0), b = foot(STRIDE);
  return { fF: a, fB: b, aFF: a[1] < 0 ? 18 : 0, aFB: b[1] < 0 ? 18 : 0 };
};
const SQUAD2: { x: number; lane: number; s: number; ph: number }[] = [
  { x: 2760, lane: 0, s: 1, ph: 0 }, { x: 2960, lane: -34, s: 0.92, ph: 30 }, { x: 3140, lane: 10, s: 1, ph: 50 }, { x: 3320, lane: -46, s: 0.86, ph: 12 },
  { x: 3480, lane: 6, s: 1, ph: 40 }, { x: 2880, lane: -74, s: 0.8, ph: 22 }, { x: 3620, lane: -64, s: 0.84, ph: 6 }, { x: 3220, lane: -86, s: 0.78, ph: 58 },
];
const TANK2_X = 4150;
/** the slab heaves: pushes at 0.25 / 0.95 / 1.55 s, each lifts it a little, then it slams back (dust) */
const HEAVES = [0.2, 0.9, 1.5, 3.3];
const heaveAt = (t: number) => Math.max(0, ...HEAVES.map((h) => { const u = (t - h) / 0.55; return u > 0 && u < 1 ? Math.sin(Math.PI * u) * (u < 0.7 ? 1 : 1) : 0; }));
export const Pinned15: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  const close: Cam2 = { s: 2.3, cx: DAD_DITCH_X + 60, cy: F15 - 150 };
  const wide: Cam2 = { s: 0.29, cx: 2260, cy: F15 - 300 / 0.29 };
  const tank: Cam2 = { s: 0.6, cx: TANK2_X - 420, cy: F15 - 380 };
  const cut = t >= 4.15, c = cut ? { s: 2.6 + 0.4 * ease(t, 4.15, 4.8), cx: DAD_DITCH_X - 10, cy: F15 - 190 }
    : cam2([[0, { ...close, s: 2.5 }], [1.75, close], [2.6, wide], [3.45, { ...wide, s: 0.3, cx: 2330 }], [4.0, tank], [4.15, { ...tank, s: 0.64 }]], t);
  const view = { cam: c, sun: VIEWS15.pin.sun, name: "pin" };
  const rumble = 0.5 + 0.5 * Math.sin(t * 3), shk: Pt = [2.4 * rumble * Math.sin(f * 2.3), 2 * rumble * Math.cos(f * 1.9)];
  const hv = heaveAt(t) * (1 - ease(t, 3.95, 4.15)), look = ease(t, 4.0, 4.15);
  // slam: right after each heave ends, a dust puff where the slab lies on him + a jolt
  const slam = Math.max(0, ...HEAVES.map((h) => { const u = (t - h - 0.55) / 0.5; return u > 0 && u < 1 ? 1 - u : 0; }));
  const jolt: Pt = slam > 0.8 && c.s > 1 ? [0, 6 * (slam - 0.8) * 5 * Math.sin(f * 4)] : [0, 0];
  const qd: Q = { ...Q_DITCH, hips: -22 + 6 * hv, chest: 4 + 16 * hv, neck: -10 + 10 * hv - 20 * look, hF: [150 + 34 * hv, 40 - 24 * hv], hB: [176 + 30 * hv, 30 - 22 * hv] };
  const adv = t * 34;
  const aim = 1 + 8 * ease(t, 3.3, 4.4);
  const flash = 1 - ease(t, 0, 0.3);
  const DUST: Pt = [PIN_X - 10, F15 + 20];
  return (
    <Frame>
      <g transform={`translate(${shk[0] + jolt[0]} ${shk[1] + jolt[1]})`}>
        <Ruins2 v={view} cam={c} f={f} id="p1" fgSeed={2} front={<g>
          <PinFront15 lift={0.17 * hv} />
          {slam > 0 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={DUST[0] - 60 + i * 50 + (i - 2) * 40 * (1 - slam)} cy={DUST[1] - 30 - 50 * (1 - slam)} r={24 + 40 * (1 - slam)} fill="#b8a08a" opacity={0.55 * slam} filter="url(#d15soft)" />)}
        </g>}>
          <PinHole15 />
          <Tank15 x={TANK2_X - t * 26} y={F15 - 40} s={0.82} f={f} aim={aim} />
          {[...SQUAD2].sort((a, b) => a.lane - b.lane).map((m, i) => { const d = adv + m.ph;
            const sweep = 4 * Math.sin(t * 1.3 + i);
            const q: Q = { ...Q_AIM, ...(walkLegs(d) as Q), hips: 8, chest: 6 + 2 * Math.sin(d / STRIDE * Math.PI), neck: sweep };
            return <Back15 key={i} id={`p1s${i}`} s={c.s}><Enemy15 x={m.x - adv} y={F15 + m.lane} s={m.s} flip q={q} itemF={<Rifle15 r={-7 + sweep} />} /></Back15>; })}
          <PinClip15 id="p1clip"><Back15 id="p1d" s={c.s}><DadY15 x={DAD_DITCH_X} y={F15 + 150} q={qd} face={hv > 0.25 && look < 0.5 ? "grit" : "fear"} open={hv > 0.25 ? 0.7 : 0.3} dirt={0.85} t={0.3} /></Back15></PinClip15>
        </Ruins2>
      </g>
      <rect width={W} height={H} fill="#fffdf6" opacity={flash} />
    </Frame>
  );
};

/* ================= 2 ENTRY (the RPG) =================
 * His friend slides onto the rubble ridge BEHIND the dad, tube on his shoulder -> FIRE (backblast, punch) -> the camera rides
 * the rocket over the dad's head (he ducks) down the empty street -> hit-stop at the tank -> it blows, the squad is thrown
 * through the air -> slow push on the burning wreck. Positions carry on from shot 2 (squad walked 163, tank at 4025). ~4.6 s */
export const ENTRY15_S = 4.6;
const ADV0 = 163, TANK3_X = 4025, T_FIRE = 1.0, T_HIT = 1.95;
export const Entry15: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  const gy = ground15(RIDGE_X), slide = ease(t, 0, 0.42), fx = lerp(RIDGE_X - 520, RIDGE_X, slide);
  const kick = t > T_FIRE ? Math.exp(-(t - T_FIRE) * 9) : 0;          // recoil
  const fq: Q = { ...Q_RPG, chest: 2 - 8 * kick, x: -18 * kick };
  const fr = rig15(fq);
  const R0: Pt = [RIDGE_X + fr.handF[0] + 270, gy + fr.handF[1] - 40], R1: Pt = [TANK3_X - 60, F15 - 380];
  const fl = c01((t - T_FIRE) / (T_HIT - T_FIRE)), ARC = 420;
  const rpos = (k: number): Pt => [lerp(R0[0], R1[0], k * k * 0.3 + k * 0.7), lerp(R0[1], R1[1], k) - ARC * Math.sin(Math.PI * k)];
  const rkt = rpos(fl), rk2 = rpos(Math.min(1, fl + 0.01)), rAng = Math.atan2(rk2[1] - rkt[1], rk2[0] - rkt[0]) * 180 / Math.PI;
  const flying = t >= T_FIRE && t < T_HIT, hit = t >= T_HIT, stop = t >= T_HIT && t < T_HIT + 0.12;
  const kb = c01((t - T_HIT - 0.12) / 2.5);       // blast progress (after the hit-stop)
  // camera
  const fc: Cam2 = { s: 1.35, cx: RIDGE_X + 140, cy: gy - 230 };
  let c: Cam2;
  if (t < T_FIRE + 0.08) c = { ...fc, s: 1.35 + 0.08 * slide + 0.12 * kick, cx: fc.cx + 30 * (1 - slide) };
  else if (!hit) { const k = c01((t - T_FIRE - 0.08) / 0.25); c = { s: lerp(1.4, 0.72, sm(k)), cx: lerp(fc.cx, rkt[0] - 120, sm(k)), cy: lerp(fc.cy, rkt[1] + 40, sm(k)) }; }
  else c = cam2([[T_HIT, { s: 0.66, cx: R1[0] - 160, cy: R1[1] + 40 }], [T_HIT + 0.35, { s: 0.36, cx: TANK3_X - 900, cy: F15 - 300 / 0.36 * 0.9 }], [ENTRY15_S, { s: 0.4, cx: TANK3_X - 860, cy: F15 - 300 / 0.4 * 0.9 }]], t);
  const view = { cam: c, sun: VIEWS15.pin.sun, name: "entry" };
  const boomShake = hit ? 26 * Math.exp(-(t - T_HIT) * 3) : 0, fireShake = 10 * kick;
  const shk: Pt = [(boomShake + fireShake) * Math.sin(f * 2.7), (boomShake + fireShake) * 0.8 * Math.cos(f * 2.2)];
  const duck = ease(t, T_FIRE + 0.05, T_FIRE + 0.25) * (1 - ease(t, T_HIT + 0.3, T_HIT + 0.8));
  const qd: Q = { ...Q_DITCH, neck: -10 + 34 * duck, chest: 4 + 18 * duck, hF: [150 - 60 * duck, 40 - 40 * duck], hB: [176 - 70 * duck, 30 - 50 * duck] };
  const aimT = 9;
  return (
    <Frame>
      <g transform={`translate(${shk[0]} ${shk[1]})`}>
        <Ruins2 v={view} cam={c} f={stop ? T_HIT * 30 : f} id="e1" fgSeed={2} front={<g>
          <PinFront15 />
          {/* the slide's dust */}
          {t < 0.9 && [0, 1, 2, 3].map((i) => { const u = c01((t - 0.25 - i * 0.04) / 0.6); return u > 0 && u < 1 ? <circle key={i} cx={fx - 60 - i * 50 - 60 * u} cy={gy - 20 - 40 * u} r={30 + 50 * u} fill="#b8a08a" opacity={0.5 * (1 - u)} filter="url(#d15soft)" /> : null; })}
          {/* backblast cloud behind him */}
          {t > T_FIRE && t < T_FIRE + 1.4 && [0, 1, 2, 3, 4].map((i) => { const u = c01((t - T_FIRE) / 1.3); return <circle key={i} cx={RIDGE_X + fr.handF[0] - 220 - 90 * i * (0.4 + u)} cy={gy + fr.handF[1] - 50 + 20 * i - 60 * u} r={50 + 90 * u + 20 * i} fill="#d4ccc2" opacity={0.6 * (1 - u)} filter="url(#d15soft)" />; })}
        </g>}>
          <PinHole15 />
          {/* the tank: whole until the hit, then a black burning wreck */}
          <g style={hit && !stop ? { filter: `brightness(${lerp(0.9, 0.3, c01(kb * 3))})` } : undefined}><Tank15 x={TANK3_X} y={F15 - 40} s={0.82} f={stop ? T_HIT * 30 : f} aim={aimT} /></g>
          {/* the squad: walking until the hit, then thrown away from the blast (nearer = harder) */}
          {[...SQUAD2].sort((a, b) => a.lane - b.lane).map((m, i) => {
            const x0 = m.x - ADV0, dist = TANK3_X - x0, pw = c01(1.25 - dist / 1400);
            if (!hit || stop) { const d = ADV0 + Math.min(t, T_HIT) * 34 + m.ph; const q: Q = { ...Q_AIM, ...(walkLegs(d) as Q), hips: 8, chest: 6 };
              return <Back15 key={i} id={`e1s${i}`} s={c.s}><Enemy15 x={m.x - ADV0 - Math.min(t, T_HIT) * 34} y={F15 + m.lane} s={m.s} flip q={q} itemF={<Rifle15 r={-7} />} /></Back15>; }
            const tt = t - T_HIT - 0.12 - (1 - pw) * 0.08, xs = m.x - ADV0 - T_HIT * 34;
            const vx = -(700 + 900 * pw) * (i % 3 === 1 ? -0.25 : 1), vy = -(900 + 900 * pw), g = 2600;
            const T_LAND = (-2 * vy) / g, u = Math.min(tt, T_LAND), down = tt >= T_LAND;
            const px = xs + vx * Math.max(0, u) * (down ? 1 : 1) + (down ? vx * 0.06 * Math.min(1, (tt - T_LAND) * 3) : 0), py = F15 + m.lane + (tt > 0 ? vy * u + 0.5 * g * u * u : 0);
            const spin = (vx < 0 ? -1 : 1) * (down ? 92 : 360 * 0.62 * Math.max(0, u) / T_LAND * (0.6 + pw));
            const q: Q = down ? { ...Q_SLUMP } : { hips: 30, chest: -14, neck: -20, shF: -150 + 30 * Math.sin(tt * 20), elF: 40, shB: -110, elB: 60 };
            return <Back15 key={i} id={`e1s${i}`} s={c.s}><g transform={`rotate(${down ? (vx < 0 ? -1 : 1) * -6 : spin} ${px} ${py - 200 * m.s})`}><Enemy15 x={px} y={down ? F15 + m.lane : py} s={m.s} flip q={q} /></g></Back15>; })}
          {/* the dad in the ditch, ducking as the rocket goes over */}
          <PinClip15 id="e1clip"><Back15 id="e1d" s={c.s}><DadY15 x={DAD_DITCH_X} y={F15 + 150} q={qd} face={duck > 0.5 ? "pain" : "fear"} dirt={0.85} t={0.3} /></Back15></PinClip15>
          {/* the friend: slides in, kneels, fires */}
          <Back15 id="e1f" s={c.s}><Friend15 x={fx} y={gy} rig={fr} face={t > T_FIRE - 0.3 ? "shout" : "grit"} open={t > T_FIRE - 0.3 && t < T_FIRE + 0.6 ? 0.8 : 0.2} wind={0.8}
            itemF={<Rpg15 fire={t > T_FIRE ? Math.max(0, 1 - (t - T_FIRE) * 6) : 0} loaded={t < T_FIRE} />} /></Back15>
          {flying && <Rocket15 x={rkt[0]} y={rkt[1]} r={rAng} s={1.2} trail={Math.min(1400, (rkt[0] - R0[0]) * 0.9)} />}
          {hit && !stop && <Blast13 x={R1[0] + 40} y={F15 - 160} k={Math.min(0.999, 0.02 + kb)} s={3.2} seed={7} id="e1b" />}
        </Ruins2>
      </g>
      {/* the hit: white frame (hit-stop) then an orange flash fading */}
      <rect width={W} height={H} fill="#fffaf0" opacity={stop ? 0.9 : hit ? 0.5 * Math.exp(-(t - T_HIT - 0.12) * 6) : 0} />
      <rect width={W} height={H} fill="#ff9a40" opacity={hit && !stop ? 0.25 * Math.exp(-(t - T_HIT) * 2) : 0} style={{ mixBlendMode: "screen" }} />
    </Frame>
  );
};

/* ================= 3 CHARGE (the AR) =================
 * He throws the empty tube away, swings the AR up and charges down the ridge to the ditch, firing in bursts. Fresh enemies
 * come round the burning wreck and fire back (rounds kick dirt near him); two of them drop. Wide cut shows the line of fire.
 * He ends dropping to a knee beside the dad, still firing. ~4.6 s */
export const CHARGE15_S = 4.6;
const legsAt = (d: number, stride: number, lift: number): Partial<Q> => {
  const foot = (off: number) => { const u = (d + off) / (2 * stride), n = Math.floor(u), fr = u - n;
    const plant = n * 2 * stride - off, sw = c01((fr - 0.5) / 0.5), pos = fr < 0.5 ? plant : lerp(plant, plant + 2 * stride, sm(sw));
    return [pos - d + stride * 0.5, fr < 0.5 ? 0 : -lift * Math.sin(Math.PI * sw)] as Pt; };
  const a = foot(0), b = foot(stride);
  return { fF: a, fB: b, aFF: a[1] < 0 ? 20 : 0, aFB: b[1] < 0 ? 20 : 0 };
};
const T_RUN0 = 0.75, T_RUN1 = 3.45, FX_END = DAD_DITCH_X - 400;
/** fresh enemies by the wreck: [x, lane, scale, hit time (or 0 = survives), appears] */
const REIN: [number, number, number, number, number][] = [[3440, 0, 1, 1.75, 0.3], [3620, -40, 0.9, 2.05, 0.5], [3760, 8, 1, 0, 0.9], [3560, -70, 0.84, 0, 1.2], [3880, -30, 0.9, 0, 1.6]];
export const Charge15: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  const run = c01((t - T_RUN0) / (T_RUN1 - T_RUN0)), fx = lerp(RIDGE_X, FX_END, run), gy = ground15(fx);
  const runK = t > T_RUN0 && t < T_RUN1 ? 1 : 0, kneel = ease(t, T_RUN1, T_RUN1 + 0.25);
  const grab = ease(t, 0.15, 0.6);
  const burst = (Math.floor(t * 9) % 5 < 3) && t > 0.65;                 // bursts: 3 on, 2 off
  const flash = burst && (f % 3 < 1.2) ? 1 : 0;
  const recoil = flash ? 6 : 0;
  // the friend's pose: standing from the kneel + swinging the AR up, then a crouched charge, then kneel
  const base: Q = t < T_RUN0 ? { ...Q_RPG, y: lerp(-112, -190, grab), fF: [lerp(70, 50, grab), 0], fB: [lerp(-112, -60, grab), lerp(-4, 0, grab)], aFB: lerp(62, 10, grab) }
    : kneel > 0 ? { ...Q_RPG, y: lerp(-180, -112, kneel) } : { y: -186, ...(legsAt((fx - RIDGE_X), 100, 46) as Q) };
  const fq: Q = { ...base, hips: 12 + 6 * runK, chest: 10 + 4 * runK - recoil * 0.3, neck: -6, hF: [64 - recoil, 50], hB: [132 - recoil, 38] };
  const fr = rig15(fq);
  const rifR = -4 + (t < 0.6 ? 60 * (1 - grab) : 0) + (flash ? -3 : 0);
  const muz: Pt = [fx + fr.handF[0] + 206 * Math.cos(rifR * Math.PI / 180) + 13 * Math.sin(rifR * Math.PI / 180), gy + fr.handF[1] + 206 * Math.sin(rifR * Math.PI / 180) - 13];
  // camera: follow him, cut wide for the line of fire, back on him, then the two of them
  const follow: Cam2 = { s: 1.15, cx: fx + 230, cy: gy - 250 };
  const c: Cam2 = t < 1.45 ? { ...follow, s: 1.25 - 0.1 * ease(t, 0.6, 1.4) } : t < 2.35 ? { s: 0.3 + 0.012 * (t - 1.45), cx: 2050, cy: F15 - 300 / 0.3 } : t < T_RUN1 ? follow
    : cam2([[T_RUN1, follow], [CHARGE15_S, { s: 1.4, cx: (fx + DAD_DITCH_X) / 2 + 40, cy: F15 - 230 }]], t);
  const view = { cam: c, sun: VIEWS15.pin.sun, name: "charge" };
  const shk: Pt = flash && c.s > 1 ? [3 * Math.sin(f * 3), 2 * Math.cos(f * 2.6)] : [0, 0];
  // enemy rounds kicking dirt around him
  const kicks = [0.9, 1.25, 2.5, 2.8, 3.1, 3.6, 3.95].map((k, i) => ({ k, x: lerp(RIDGE_X, FX_END, c01((k - T_RUN0) / (T_RUN1 - T_RUN0))) + 120 + ((i * 97) % 200), i }));
  const tube = c01((t - 0.1) / 0.6);
  return (
    <Frame>
      <g transform={`translate(${shk[0]} ${shk[1]})`}>
        <Ruins2 v={view} cam={c} f={f + 138} id="c1" fgSeed={2} front={<g>
          <PinFront15 />
          {kicks.map(({ k, x, i }) => { const u = (t - k) / 0.45; return u > 0 && u < 1 ? <g key={i}><circle cx={x} cy={ground15(x) - 20 - 50 * u} r={14 + 40 * u} fill="#b8a08a" opacity={0.7 * (1 - u)} />{[0, 1, 2].map((j) => <rect key={j} x={x - 6 + (j - 1) * 30 * u} y={ground15(x) - 10 - 110 * u * (1 - u) * (j + 1)} width={10} height={10} fill="#6a4a3a" opacity={1 - u} />)}</g> : null; })}
        </g>}>
          <PinHole15 />
          {/* the burning wreck stays put from shot 3 */}
          <g style={{ filter: "brightness(0.3)" }}><Tank15 x={TANK3_X} y={F15 - 40} s={0.82} f={0} aim={9} /></g>
          <Flames x={TANK3_X - 60} y={F15 - 260} w={420} h={360} f={f} />
          <g filter="url(#d15smoke)">{[0, 1, 2, 3].map((i) => { const u = ((t * 0.25 + i / 4) % 1); return <circle key={i} cx={TANK3_X - 80 - 200 * u} cy={F15 - 420 - 900 * u} r={140 + 260 * u} fill="#1e1a1c" opacity={0.7 * (1 - u)} />; })}</g>
          {/* the thrown squad lying where they landed */}
          {[3020, 3260, 3500, 3700].map((x, i) => <g key={i} transform={`rotate(${i % 2 ? 4 : -6} ${x} ${F15})`}><Enemy15 x={x} y={F15 + (i % 2) * -30} s={0.95} flip q={{ ...Q_SLUMP }} /></g>)}
          {/* fresh enemies, firing back; two are dropped by his bursts */}
          {REIN.map(([x0, lane, sc, th, ap], i) => { if (t < ap) return null; const walk = Math.min(t, th || 99) - ap, x = x0 - 80 * Math.min(walk, 0.7) / 0.7;
            const down = th > 0 && t > th, fk = down ? c01((t - th) / 0.35) : 0;
            const q: Q = down ? { ...Q_AIM, chest: -20, neck: -20, hF: [20, -60], hB: [-20, -40] } : walk < 0.7 ? { ...Q_AIM, ...(legsAt(80 * walk / 0.7, 60, 24) as Q) } : { ...Q_AIM };
            const fire = !down && walk > 0.7 && (Math.floor(t * 7 + i * 2) % 4 === 0) ? 0.8 : 0;
            return <Back15 key={i} id={`c1r${i}`} s={c.s}><g transform={`rotate(${84 * sm(fk)} ${x} ${F15 + lane})`}><Enemy15 x={x} y={F15 + lane} s={sc} flip q={q} itemF={!down ? <Rifle15 r={-6} fire={fire} /> : undefined} /></g></Back15>; })}
          <PinClip15 id="c1clip"><Back15 id="c1d" s={c.s}><DadY15 x={DAD_DITCH_X} y={F15 + 150} q={{ ...Q_DITCH, neck: -10 - 22 * ease(t, 3.2, 3.6), chest: 4 }} face={t > 3.5 ? "ask" : "fear"} dirt={0.85} t={0.3} /></Back15></PinClip15>
          {/* the empty tube he throws away */}
          {tube > 0 && tube < 1 && <g transform={`translate(${RIDGE_X - 60 - 260 * tube} ${ground15(RIDGE_X) - 330 + 400 * tube * tube - 260 * tube}) rotate(${-400 * tube})`}><Rpg15 loaded={false} /></g>}
          {tube >= 1 && <g transform={`translate(${RIDGE_X - 320} ${ground15(RIDGE_X - 320) - 20}) rotate(-8)`}><Rpg15 loaded={false} /></g>}
          {/* the friend */}
          <Back15 id="c1f" s={c.s}><Friend15 x={fx} y={gy} rig={fr} face="shout" open={flash ? 0.9 : 0.5} wind={0.9}
            itemF={t > 0.12 ? <Rifle15 r={rifR} fire={flash ? 0.9 : 0} /> : <Rpg15 loaded={false} />} /></Back15>
          {/* his tracers toward the wreck */}
          {flash ? <path d={`M${muz[0] + 40},${muz[1]} L${muz[0] + 40 + 900},${muz[1] + 900 * Math.tan(rifR * Math.PI / 180) + 40}`} stroke="#ffe08a" strokeWidth={5} opacity={0.85} strokeLinecap="round" /> : null}
        </Ruins2>
      </g>
    </Frame>
  );
};

/* ================= 4 GRENADES =================
 * Kneeling at the ditch rim he throws three grenades, one after another, at the soldiers by the wreck -> whip wide as they land
 * -> three blasts in a row, each throwing the men near it apart -> slow push on the smoke. ~4.4 s */
export const NADES15_S = 4.4;
const THROWS = [0.45, 1.05, 1.65], FLIGHT = 1.0, REL = 0.07;
const NADE_T: Pt[] = [[3420, F15 - 10], [3700, F15 - 30], [3900, F15 - 10]];
/** who is near which blast: [x, lane, scale, blast index] */
const LAST: [number, number, number, number][] = [[3300, -50, 0.88, 0], [3480, -70, 0.84, 0], [3680, 0, 1, 1], [3800, -30, 0.9, 2], [3960, 10, 1, 2]];
const FLUNG = (i: number, x0: number, lane: number, sc: number, bi: number, t: number, key: string, cs: number) => {
  const th = THROWS[bi] + REL + FLIGHT, tt = t - th;
  if (tt < 0) { const fire = Math.floor(t * 7 + i * 2) % 4 === 0 ? 0.8 : 0;
    return <Back15 key={key} id={key} s={cs}><Enemy15 x={x0} y={F15 + lane} s={sc} flip q={{ ...Q_AIM }} itemF={<Rifle15 r={-6} fire={fire} />} /></Back15>; }
  const dir = x0 < NADE_T[bi][0] ? -1 : 1, vx = dir * (500 + 300 * (i % 2)), vy = -(1100 + 200 * (i % 3)), g = 2600, TL = -2 * vy / g;
  const u = Math.min(tt, TL), down = tt >= TL, px = x0 + vx * u, py = F15 + lane + vy * u + 0.5 * g * u * u;
  const spin = dir * (down ? 90 : 420 * u / TL);
  return <Back15 key={key} id={key} s={cs}><g transform={`rotate(${down ? dir * 4 : spin} ${px} ${py - 200 * sc})`}>
    <Enemy15 x={px} y={down ? F15 + lane : py} s={sc} flip q={down ? { ...Q_SLUMP } : { hips: 30, chest: -14, neck: -20, shF: -150 + 30 * Math.sin(tt * 20), elF: 40, shB: -110, elB: 60 }} /></g></Back15>;
};
export const Nades15: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  const fx = FX_END, gy = ground15(fx);
  // which throw is in progress: windup 0.28 s before the release, follow-through 0.25 s after
  const ti = THROWS.findIndex((r) => t < r + 0.3), rel = ti >= 0 ? THROWS[ti] : 99;
  const wind = ti >= 0 ? ease(t, rel - 0.3, rel - 0.05) : 0, thr = ti >= 0 ? ease(t, rel - 0.05, rel + 0.12) : 0;
  const hB: Pt = ti >= 0 ? [lerp(lerp(60, -120, wind), 140, thr), lerp(lerp(40, -70, wind), -10, thr)] : [60, 40];
  const fq: Q = { ...Q_RPG, hips: 6 - 10 * wind + 16 * thr, chest: 4 - 12 * wind + 20 * thr, neck: -6, hF: [60, 76], hB };
  const fr = rig15(fq), holding = ti >= 0 && t < rel + REL;
  const hand: Pt = [fx + fr.handB[0], gy + fr.handB[1]];
  // camera
  const near: Cam2 = { s: 1.3, cx: fx + 140, cy: gy - 230 }, wide: Cam2 = { s: 0.42, cx: 3420, cy: F15 - 330 / 0.42 };
  const c = cam2([[0, near], [1.2, { ...near, s: 1.36 }], [1.42, wide], [3.0, { ...wide, s: 0.45 }], [NADES15_S, { ...wide, s: 0.5, cx: 3560 }]], t);
  const view = { cam: c, sun: VIEWS15.pin.sun, name: "nades" };
  const booms = THROWS.map((r) => t - r - REL - FLIGHT), shake = Math.max(0, ...booms.map((b) => (b > 0 ? 22 * Math.exp(-b * 4) : 0)));
  const shk: Pt = [shake * Math.sin(f * 2.7), shake * 0.8 * Math.cos(f * 2.2)];
  const flashW = Math.max(0, ...booms.map((b) => (b > 0 && b < 0.3 ? 0.45 * (1 - b / 0.3) : 0)));
  return (
    <Frame>
      <g transform={`translate(${shk[0]} ${shk[1]})`}>
        <Ruins2 v={view} cam={c} f={f + 276} id="n1" fgSeed={2} front={<PinFront15 />}>
          <PinHole15 />
          <g style={{ filter: "brightness(0.3)" }}><Tank15 x={TANK3_X} y={F15 - 40} s={0.82} f={0} aim={9} /></g>
          <Flames x={TANK3_X - 60} y={F15 - 260} w={420} h={360} f={f} />
          {[3020, 3260].map((x, i) => <g key={i} transform={`rotate(${i % 2 ? 4 : -6} ${x} ${F15})`}><Enemy15 x={x} y={F15 + (i % 2) * -30} s={0.95} flip q={{ ...Q_SLUMP }} /></g>)}
          {[3360, 3540].map((x, i) => <g key={`r${i}`} transform={`rotate(84 ${x} ${F15 - 40 * i})`}><Enemy15 x={x} y={F15 - 40 * i} s={0.95} flip q={{ ...Q_AIM, chest: -20, neck: -20, hF: [20, -60], hB: [-20, -40] }} /></g>)}
          {LAST.map(([x, lane, sc, bi], i) => FLUNG(i, x, lane, sc, bi, t, `n1e${i}`, c.s))}
          <PinClip15 id="n1clip"><Back15 id="n1d" s={c.s}><DadY15 x={DAD_DITCH_X} y={F15 + 150} q={{ ...Q_DITCH, neck: -32, chest: 4 }} face="ask" dirt={0.85} t={0.3} /></Back15></PinClip15>
          <Back15 id="n1f" s={c.s}><Friend15 x={fx} y={gy} rig={fr} face={thr > 0.2 && thr < 1 ? "shout" : "grit"} open={thr > 0.2 && thr < 1 ? 0.9 : 0.2} wind={0.9}
            itemF={<Rifle15 r={70} />} itemB={holding ? <Grenade x={0} y={-6} s={1.1} pin={wind < 0.3} /> : undefined} /></Back15>
          {/* the grenades in flight: release point -> target, high arc, spinning */}
          {THROWS.map((r, i) => { const u = (t - r - REL) / FLIGHT; if (u < 0 || u >= 1) return null; const p0: Pt = [fx + 210, gy - 330], p1 = NADE_T[i];
            const x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u) - 900 * Math.sin(Math.PI * u);
            return <g key={i} transform={`translate(${x} ${y}) rotate(${720 * u}) scale(1.6)`}><Grenade pin={false} /></g>; })}
          {THROWS.map((r, i) => { const k = (t - r - REL - FLIGHT) / 2.4; return k > 0 && k < 1 ? <Blast13 key={i} x={NADE_T[i][0]} y={NADE_T[i][1]} k={k} s={2.1} seed={11 + i} id={`n1b${i}`} /> : null; })}
        </Ruins2>
      </g>
      <rect width={W} height={H} fill="#fff4e0" opacity={flashW} />
    </Frame>
  );
};

/* ================= 5 RESCUE =================
 * The slab is too heavy to lift alone, so he does the real thing: AR slung on his back, he plants his feet on the rim behind
 * the dad, hooks both hands under his armpits and DRAGS him backwards, heave by heave, until his legs slide out from under
 * the slab (it shifts, dust) -> both fall back on the rubble -> he hauls the dad up into a crouch beside him. ~4.8 s */
export const RESCUE15_S = 4.8;
const clampLen = (v: Pt, m: number): Pt => { const l = Math.hypot(v[0], v[1]); return l > m ? [v[0] * m / l, v[1] * m / l] : v; };
export const Rescue15: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  // the drag: 4 heaves from 0.9 to 2.9 s; d 0..1 = how far he is out
  const heaves = [0.9, 1.4, 1.9, 2.4], pulse = (h: number) => sm((t - h) / 0.38);
  const dK = heaves.reduce((acc, h) => acc + pulse(h) * 0.25, 0), hv = Math.max(...heaves.map((h) => { const u = (t - h) / 0.38; return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; }));
  const fallK = ease(t, 2.85, 3.15), upK = ease(t, 3.55, 4.25);
  // the dad: from the ditch (x 750, feet F15+150) dragged left onto the rim, then up to a crouch
  const dx = lerp(DAD_DITCH_X, 520, dK) - 40 * fallK - 70 * upK, gyD = ground15(dx);
  const dy = lerp(F15 + 150, gyD + 8, sm(dK));
  const dq: Q = upK > 0 ? { y: lerp(-40, -170, upK), hips: lerp(-22, 26, upK), chest: lerp(4, 8, upK), neck: lerp(-6, 4, upK), fF: [lerp(200, 70, upK), 0], fB: [lerp(186, -40, upK), 0], aFF: lerp(-46, 0, upK), aFB: lerp(-40, 30, upK), hF: [60, 70], hB: [70, 60] }
    : { ...Q_DITCH, y: lerp(-34, -40, dK), hips: -22 - 8 * hv - 6 * fallK, chest: 4 + 6 * hv, neck: -10 - 14 * hv, hF: [lerp(150, 70, dK), lerp(40, 80, dK)], hB: [lerp(176, 60, dK), lerp(30, 90, dK)] };
  const dr = rig15(dq), dSh: Pt = [dx + dr.shoulder[0], dy + dr.shoulder[1]];
  // the friend: steps to the rim (0-0.55), bends and hooks him (0.55-0.9), drags back with each heave, falls back, gets up
  const walkIn = ease(t, 0, 0.55), back = (DAD_DITCH_X - dx);
  const fx = lerp(FX_END - 80, DAD_DITCH_X - 250, walkIn) - back - 20 * fallK - 40 * upK, gyF = ground15(fx);
  const bend = ease(t, 0.5, 0.85) * (1 - fallK);
  const legsF: Partial<Q> = t < 0.55 ? (legsAt(lerp(0, 130, walkIn), 70, 30) as Q) : t < 2.85 ? (legsAt(-back * 0.9, 60, 18) as Q) : {};
  const fBase: Q = fallK > 0 ? { ...Q_RPG, y: lerp(-112, -70, fallK * (1 - upK)), hips: lerp(-10, 10, upK) } : { y: -200 + 40 * bend, ...(legsF as Q), hips: 10 + 34 * bend - 10 * hv, chest: 8 + 26 * bend - 8 * hv };
  const fS = rig15({ ...fBase, hF: undefined, hB: undefined }).shoulder;
  const grip = bend > 0.5 && t < 2.9;
  const tgt = (dy2: number): Pt => clampLen([dSh[0] - 16 - (fx + fS[0]), dSh[1] + dy2 - (gyF + fS[1])], 152);
  const fq: Q = { ...fBase, neck: -10 + 10 * hv, hF: grip ? tgt(34) : upK > 0 ? tgt(20) : [40, 60], hB: grip ? tgt(26) : upK > 0 ? tgt(10) : [30, 70] };
  const fr = rig15(fq);
  const view = { cam: { s: 1.45, cx: 600, cy: F15 - 210 }, sun: VIEWS15.pin.sun, name: "rescue" };
  const c: Cam2 = cam2([[0, { s: 1.0, cx: 620, cy: F15 - 300 }], [2.9, { s: 1.08, cx: 560, cy: F15 - 300 }], [RESCUE15_S, { s: 1.16, cx: 470, cy: F15 - 320 }]], t);
  const slam = ease(t, 2.6, 2.75) * (1 - ease(t, 2.75, 3.3)), lift = 0.05 * hv;
  const shk: Pt = slam > 0 ? [5 * slam * Math.sin(f * 3), 4 * slam * Math.cos(f * 2.5)] : [1.2 * hv * Math.sin(f * 2), 0];
  const DUST: Pt = [PIN_X - 60, F15 + 30];
  return (
    <Frame>
      <g transform={`translate(${shk[0]} ${shk[1]})`}>
        <Ruins2 v={{ ...view, cam: c }} cam={c} f={f + 540} id="r1" fgSeed={2} front={<g>
          <PinFront15 lift={lift} />
          {(hv > 0.3 || slam > 0) && [0, 1, 2, 3].map((i) => <circle key={i} cx={DUST[0] - 40 + i * 45} cy={DUST[1] - 30 - 40 * (i % 2)} r={20 + 30 * Math.max(hv * 0.5, slam)} fill="#b8a08a" opacity={0.45 * Math.max(hv * 0.6, slam)} filter="url(#d15soft)" />)}
        </g>}>
          <PinHole15 />
          <PinClip15 id="r1clip"><Back15 id="r1d" s={c.s}><DadY15 x={dx} y={dy} rig={dr} face={upK > 0.3 ? "relief" : hv > 0.3 ? "pain" : "grit"} open={hv > 0.3 ? 0.7 : 0.2} dirt={0.9} t={0.3} /></Back15></PinClip15>
          <Back15 id="r1f" s={c.s}><Friend15 x={fx} y={gyF} rig={fr} face={hv > 0.3 ? "grit" : upK > 0.5 ? "grin" : "shout"} open={hv > 0.3 ? 0.3 : upK > 0.5 ? 0.6 : 0.4} wind={0.7}
            itemF={t < 0.45 ? <Rifle15 r={70} /> : undefined} /></Back15>
          {t >= 0.45 && <g transform={`translate(${DAD_DITCH_X - 470} ${ground15(DAD_DITCH_X - 470) - 14}) rotate(-6)`}><Rifle15 r={0} /></g>}
        </Ruins2>
      </g>
    </Frame>
  );
};

/* ================= 6 TACKLE (the secret bullet) =================
 * They pull back left, away from the street: the dad crouch-runs ahead (his back to the enemy), the friend grabs his AR and
 * covers the rear. In the smoke a wounded enemy pushes up to a knee and aims at the dad -> the friend sees it, yells, turns and
 * dives into the dad, slamming him down: the shot hits the friend in mid-air (hit-stop) while the dad's face is in the dirt
 * -> the friend kneels up and drops the shooter with a burst -> the dad: "You okay?!" -> the friend, hand pressed over the
 * wound, grinning: "I'm fine, keep running!" ~5.6 s */
export const TACKLE15_S = 5.6;
const T_SEE7 = 1.45, T_DIVE = 1.72, T_HIT7 = 1.95, T_LAND = 2.2, T_FIRE7 = 2.6, T_TALK = 3.35;
const SHOOTER_X = 3260;
export const Tackle15: React.FC<{ f: number }> = ({ f }) => {
  const t0 = f / 30, stop = t0 >= T_HIT7 && t0 < T_HIT7 + 0.12, t = stop ? T_HIT7 : t0 >= T_HIT7 + 0.12 ? t0 - 0.12 : t0;
  // ---- the dad: crouch-runs left 410 -> 60, then is slammed down forward (left)
  const dRun = ease(t, 0.05, 1.7), dWalkX = lerp(410, 60, dRun);
  const fallD = ease(t, T_HIT7 - 0.05, T_LAND), dGy = ground15(dWalkX);
  const dq: Q = { y: -176, hips: 24 + 20 * fallD, chest: 12, neck: 6, ...(legsAt(410 - dWalkX, 70, 26) as Q), hF: [70 + 60 * fallD, 50 - 40 * fallD], hB: [80 + 50 * fallD, 40 - 40 * fallD] };
  // ---- the friend: steps to the AR, covers right, sees, dives left onto the dad, kneels up, fires, talks
  const fStep = ease(t, 0, 0.5), dive = c01((t - T_DIVE) / (T_LAND - T_DIVE)), up = ease(t, T_LAND + 0.15, T_FIRE7 - 0.05);
  const fx = t < T_DIVE ? lerp(100, 280, fStep) : t < T_LAND ? lerp(280, 40, sm(dive)) : lerp(40, 150, up);
  const fGy = ground15(fx);
  const diving = t >= T_DIVE && t < T_LAND + 0.15, faceLeft = diving || (t >= T_LAND && t < T_LAND + 0.15) || t >= T_TALK;
  const wound = t >= T_HIT7 ? 1 : 0, talk = t >= T_TALK;
  const fq: Q = diving ? { hips: 10, chest: 6, neck: -10, hF: [140, -10], hB: [130, 10], legs: [-12, 14, 24, 30] }
    : t < T_DIVE ? { y: -200 + 70 * ease(t, 0.3, 0.6), hips: 14, chest: 6, ...(legsAt(fx - 100, 60, 22) as Q), hF: [64, 50], hB: [132, 38] }
    : talk ? { ...Q_RPG, chest: 6, neck: 4, hF: [60, 80], hB: [8, 62] }
    : { ...Q_RPG, y: lerp(-60, -112, up), hF: [64, 50], hB: [132, 38] };
  const fr = rig15(fq);
  const diveRot = -lerp(0, 82, sm(dive)) + (t > T_HIT7 && t < T_HIT7 + 0.2 ? 6 * Math.sin((t - T_HIT7) * 60) : 0);
  const diveY = t >= T_DIVE && t < T_LAND ? -90 * Math.sin(Math.PI * dive) : 0;
  const burst = t > T_FIRE7 && t < T_FIRE7 + 0.45, flash = burst && f % 3 < 1.2 ? 1 : 0;
  // ---- the shooter in the smoke: lying -> pushes up to a knee -> aims -> fires at the hit -> dropped by the burst
  const rise = ease(t, 0.75, 1.25), dead = ease(t, T_FIRE7 + 0.25, T_FIRE7 + 0.6);
  const sq: Q = { ...Q_RPG, hF: [64, 50], hB: [132, 38] };
  // ---- camera: cut list
  const two: Cam2 = { s: 1.0, cx: 220, cy: F15 - 340 }, foe: Cam2 = { s: 0.85, cx: SHOOTER_X - 260, cy: F15 - 330 };
  let c: Cam2;
  if (t < 0.7) c = two;
  else if (t < T_SEE7) c = cam2([[0.7, foe], [T_SEE7, { ...foe, s: 0.95 }]], t);
  else if (t0 < T_HIT7 + 0.12 && t >= T_HIT7) c = { s: 1.7, cx: fx - 20, cy: fGy - 260 };
  else if (t < T_FIRE7 + 0.35) c = { s: 1.05, cx: 120, cy: F15 - 330 };
  else if (t < T_TALK) c = { ...foe, s: 0.95 };
  else c = cam2([[T_TALK, { s: 1.4, cx: 10, cy: F15 - 300 }], [TACKLE15_S, { s: 1.52, cx: 20, cy: F15 - 290 }]], t);
  const view = { cam: c, sun: VIEWS15.pin.sun, name: "tackle" };
  const hitShake = t0 >= T_HIT7 && t0 < T_HIT7 + 0.5 ? 14 * Math.exp(-(t0 - T_HIT7) * 6) : 0, landShake = t > T_LAND && t < T_LAND + 0.3 ? 10 * (1 - (t - T_LAND) / 0.3) : 0;
  const sh = hitShake + landShake + (flash ? 3 : 0), shk: Pt = [sh * Math.sin(f * 2.7), sh * 0.8 * Math.cos(f * 2.2)];
  const fmouth = t > T_SEE7 && t < T_DIVE + 0.1 ? 0.9 : talk && t > 4.25 && t < 5.25 ? 0.25 + 0.5 * Math.abs(Math.sin(t * 15)) : t > T_HIT7 && t < T_HIT7 + 0.3 ? 0.6 : 0.2;
  const dmouth = talk && t > 3.5 && t < 4.05 ? 0.3 + 0.5 * Math.abs(Math.sin(t * 15)) : 0.2;
  // the dad after the cut: kneeling up, facing the friend (right)
  const dTalkQ: Q = { ...Q_RPG, chest: 10, neck: 2, hF: [60, 80], hB: [70, 76] };
  return (
    <Frame>
      <g transform={`translate(${shk[0]} ${shk[1]})`}>
        <Ruins2 v={view} cam={c} f={(stop ? T_HIT7 * 30 : f) + 828} id="t1" fgSeed={2} front={<g>
          <PinFront15 />
          {t > T_LAND && t < T_LAND + 0.6 && [0, 1, 2, 3].map((i) => { const u = (t - T_LAND) / 0.6; return <circle key={i} cx={-60 + i * 70 + (i - 1.5) * 50 * u} cy={ground15(40) - 30 - 40 * u} r={30 + 50 * u} fill="#b8a08a" opacity={0.55 * (1 - u)} filter="url(#d15soft)" />; })}
        </g>}>
          <PinHole15 />
          <g style={{ filter: "brightness(0.3)" }}><Tank15 x={TANK3_X} y={F15 - 40} s={0.82} f={0} aim={9} /></g>
          <Flames x={TANK3_X - 60} y={F15 - 260} w={420} h={360} f={f} />
          <g filter="url(#d15smoke)">{[0, 1, 2, 3, 4].map((i) => { const u = ((t * 0.2 + i / 5) % 1); return <circle key={i} cx={SHOOTER_X + 300 - 500 * u + i * 60} cy={F15 - 200 - 500 * u} r={160 + 220 * u} fill="#2a2426" opacity={0.6 * (1 - u)} />; })}</g>
          {[3020, 3500, 3700, 3880].map((x, i) => <g key={i} transform={`rotate(${i % 2 ? 4 : -6} ${x} ${F15})`}><Enemy15 x={x} y={F15 + (i % 2) * -30} s={0.95} flip q={{ ...Q_SLUMP }} /></g>)}
          <Back15 id="t1s" s={c.s}><g transform={`rotate(${lerp(84, 0, rise) + 80 * dead} ${SHOOTER_X} ${F15})`}><Enemy15 x={SHOOTER_X} y={F15} s={1} flip q={sq}
            itemF={<Rifle15 r={-8} fire={!stop && t0 >= T_HIT7 + 0.12 && t0 < T_HIT7 + 0.2 ? 0.9 : 0} />} /></g></Back15>
          {/* the dad */}
          {!talk ? <Back15 id="t1d" s={c.s}><g transform={`rotate(${-84 * fallD} ${dWalkX} ${dGy})`}><DadY15 x={dWalkX} y={dGy} flip q={dq} face={t > T_DIVE + 0.08 ? "pain" : "fear"} dirt={0.9} t={0.3} /></g></Back15>
            : <Back15 id="t1d" s={c.s}><DadY15 x={-110} y={ground15(-110)} q={dTalkQ} face="ask" open={dmouth} dirt={0.95} t={0.3} /></Back15>}
          {/* the friend */}
          <Back15 id="t1f" s={c.s}><g transform={diving ? `translate(0 ${diveY}) rotate(${diveRot} ${fx} ${fGy - 200})` : undefined}>
            <Friend15 x={fx} y={fGy} flip={faceLeft} rig={fr} wound={wound} face={talk ? (t > 4.2 ? "grin" : "grit") : t > T_HIT7 && t < T_LAND + 0.3 ? "pain" : t > T_SEE7 ? "shout" : "grit"} open={fmouth} wind={0.8}
              itemF={diving || talk ? (talk ? <Rifle15 r={78} /> : undefined) : t < 0.42 ? undefined : <Rifle15 r={t < 0.6 ? 50 : -4} fire={flash ? 0.9 : 0} />} /></g></Back15>
          {t < 0.42 && <g transform={`translate(${DAD_DITCH_X - 470} ${ground15(DAD_DITCH_X - 470) - 14}) rotate(-6)`}><Rifle15 r={0} /></g>}
          {diving && t < T_LAND && <Rifle15 x={fx + 40} y={fGy - 120 + diveY} r={-30 - 200 * dive} />}
          {/* the shot: a tracer from the smoke to the friend's back + a blood puff */}
          {t0 >= T_HIT7 && t0 < T_HIT7 + 0.16 && <path d={`M${SHOOTER_X - 250},${F15 - 300} L${fx + 60},${fGy - 220}`} stroke="#ffe08a" strokeWidth={6} opacity={0.9} />}
          {t >= T_HIT7 && t < T_HIT7 + 0.4 && [0, 1, 2].map((i) => { const u = (t - T_HIT7) / 0.4; return <circle key={i} cx={fx + 30 - 40 * u * (i + 1)} cy={fGy - 230 - 20 * i + 30 * u} r={8 + 6 * i} fill="#8a1c1c" opacity={1 - u} />; })}
        </Ruins2>
      </g>
      {stop && <rect width={W} height={H} fill="#ffffff" opacity={0.25} />}
    </Frame>
  );
};

/* ================= 7 JETS + RUN =================
 * A roar: the friend looks up -> two enemy jets dive in from the enemy side -> "RUN!" -> they sprint left to a concrete bunker
 * on the open ground; the bombs walk up behind them, each blast closer -> the friend shoves the dad through the doorway and
 * dives in after him as the last bomb hits right behind. ~4.6 s */
export const JETS15_S = 4.6;
const BKX = -1520, DOOR_X = BKX + 300;          // bunker mirrored: its doorway faces right (toward them)
const T_RUN = 1.6, SPD_D = 520, SPD_F = 600;
const EXP: [number, number][] = [[2.2, 480], [2.7, -30], [3.2, -540], [3.82, -1000]];
const jetX = (t: number) => 480 - 1000 * (t - 1.7);
export const Jets15: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  const run = Math.max(0, t - T_RUN);
  // the dad: kneel -> up -> sprint -> shoved into the door (hidden behind the bunker front once x < DOOR_X)
  const dX = t < T_RUN ? -110 : Math.max(DOOR_X - 260, -110 - SPD_D * run - (t > 3.45 ? 260 * ease(t, 3.45, 3.75) : 0));
  const dIn = dX < DOOR_X - 70;
  const dUp = ease(t, 1.3, 1.6);
  const dq: Q = t < T_RUN ? { ...Q_RPG, y: lerp(-112, -200, dUp), neck: -24 * ease(t, 0.3, 0.6) } : { y: -196, hips: 20 + 14 * ease(t, 3.45, 3.6), chest: 8, neck: 4, ...(legsAt(SPD_D * run, 110, 52) as Q), shF: -40 + 50 * Math.sin(run * 9), elF: 80, shB: 40 - 50 * Math.sin(run * 9), elB: 70 };
  // the friend: kneel, looks up, "RUN!", sprints behind him, shoves, dives in
  const fX0 = 150, fRun = t < T_RUN ? fX0 : Math.max(DOOR_X - 150, fX0 - SPD_F * run);
  const dive = ease(t, 3.72, 3.98), fX = fRun - 220 * dive, fIn = fX < DOOR_X - 70;
  const shove = ease(t, 3.4, 3.52) * (1 - ease(t, 3.6, 3.72));
  const fq: Q = t < T_RUN ? { ...Q_RPG, y: lerp(-112, -200, dUp), neck: -30 * ease(t, 0.15, 0.45), hF: t < 1.3 ? [100, -90] : [60, 80], hB: [8, 62] }
    : dive > 0 ? { hips: 20, chest: 10, neck: -6, hF: [140, -10], hB: [130, 10], legs: [-12, 14, 24, 30] }
    : { y: -196, hips: 22, chest: 8, neck: 2, ...(legsAt(SPD_F * run, 120, 54) as Q), ...(shove > 0 ? { hF: [140, -6], hB: [130, 6] } : { shF: -40 + 50 * Math.sin(run * 9 + 1), elF: 80, hB: [8, 62] }) };
  const fr = rig15(fq), dr = rig15(dq);
  // camera
  const two: Cam2 = { s: 1.3, cx: 20, cy: F15 - 300 }, sky: Cam2 = { s: 0.3, cx: 900, cy: F15 - 2100 };
  const runC: Cam2 = { s: 0.42, cx: (t < T_RUN ? -110 : dX) - 260, cy: F15 - 300 / 0.42 * 0.95 };
  const c: Cam2 = t < 0.5 ? two : t < 1.3 ? cam2([[0.5, sky], [1.3, { ...sky, s: 0.33, cx: 700 }]], t) : t < T_RUN ? { ...two, s: 1.2 } : t < 3.6 ? runC
    : cam2([[3.6, runC], [JETS15_S, { s: 0.6, cx: DOOR_X - 60, cy: F15 - 300 / 0.6 * 0.9 }]], t);
  const view = { cam: c, sun: VIEWS15.pin.sun, name: "jets" };
  const blasts = EXP.map(([th, x]) => ({ k: (t - th) / 2.0, x, th }));
  const sh = Math.max(0, ...blasts.map((b) => (b.k > 0 && b.k < 0.25 ? 26 * (1 - b.k / 0.25) : 0))) + (t > 0.3 && t < 2.0 ? 4 : 0);
  const shk: Pt = [sh * Math.sin(f * 2.7), sh * 0.8 * Math.cos(f * 2.2)];
  const lastFlash = t > 3.82 && t < 4.1 ? 0.55 * (1 - (t - 3.82) / 0.28) : 0;
  const JET = (dx: number, dy: number, i: number) => { const x = jetX(t) + dx, y = F15 - 1900 + dy + (t < 1.6 ? -700 * (1.6 - t) : 0);
    return <g key={i} transform={`translate(${2 * x} 0) scale(-1 1)`}><Jet15 x={x} y={y} s={0.42} r={t < 1.6 ? -8 : 0} /></g>; };
  return (
    <Frame>
      <g transform={`translate(${shk[0]} ${shk[1]})`}>
        <Ruins2 v={view} cam={c} f={f + 1164} id="j1" fgSeed={1}>
          {/* the jets + the bombs they drop (each falls 0.5 s onto its blast point) */}
          {JET(0, 0, 0)}{JET(900, 260, 1)}
          {EXP.map(([th, x], i) => { const u = (t - (th - 0.5)) / 0.5; if (u < 0 || u >= 1) return null; return <Bomb15 key={i} x={x + 140 * (1 - u)} y={lerp(F15 - 1900, F15 - 40, u * u)} r={70 + 20 * u} s={0.5} />; })}
          {/* the bunker, its doorway facing right */}
          <g transform={`translate(${2 * BKX} 0) scale(-1 1)`}><Bunker x={BKX} /></g>
          {/* the runners (gone once they are through the door) */}
          {!dIn && <Back15 id="j1d" s={c.s}><g transform={t > 3.45 ? `rotate(${-24 * ease(t, 3.45, 3.7)} ${dX} ${F15})` : undefined}><DadY15 x={dX} y={ground15(dX)} flip rig={dr} face={t < T_RUN ? (t > 0.4 ? "fear" : "ask") : "fear"} open={t > 0.4 ? 0.5 : 0.2} dirt={0.95} t={0.3} /></g></Back15>}
          {!fIn && <Back15 id="j1f" s={c.s}><g transform={dive > 0 ? `rotate(${-70 * dive} ${fX} ${F15 - 200})` : undefined}><Friend15 x={fX} y={ground15(fX) - 80 * Math.sin(Math.PI * dive)} flip rig={fr} wound={1} face={t > 1.25 && t < 1.7 ? "shout" : t < 1.25 && t > 0.2 ? "fear" : "grit"} open={t > 1.25 && t < 1.7 ? 0.9 : 0.3} wind={1}
            itemF={t >= T_RUN || t < 1.3 ? undefined : undefined} /></g></Back15>}
          {blasts.map((b, i) => b.k > 0 && b.k < 1 ? <Blast13 key={i} x={b.x} y={F15 - 10} k={b.k} s={2.6} seed={21 + i} id={`j1b${i}`} /> : null)}
        </Ruins2>
      </g>
      <rect width={W} height={H} fill="#fff0d8" opacity={lastFlash} />
    </Frame>
  );
};

/* ================= 8 THE TWIST (inside the bunker) =================
 * Dust hangs in the doorway light. The dad pushes up, coughing, laughs: "We made it..." and turns: his friend sits slumped against
 * the wall. He crawls over: "Hey..." -> touches him -> his palm comes back red (insert) -> the wound, the pool under him ->
 * "No, no, no..." -> the friend, the same grin as the photo, lifts a shaking thumbs up and whispers "I'm... fine" -> his hand
 * drops, eyes close -> the dad's face. ~7.4 s */
export const TWIST15_S = 7.4;
const FR_X = 300, FR_Y = BK_F + 40, DAD_X0 = 760;
const Thumb: React.FC<{ c: string }> = ({ c }) => <g>
  <path d="M-14,-12 Q-22,-34 -10,-44 Q-2,-46 0,-36 L2,-14 Z" fill={c} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
  <rect x={-14} y={-16} width={30} height={30} rx={8} fill={c} stroke={INK} strokeWidth={3.5} />
  <path d="M-2,-6 L14,-6 M-2,2 L14,2 M-2,10 L12,10" stroke={INK} strokeWidth={2.4} strokeLinecap="round" /></g>;
export const Twist15: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  // the dad: on one knee, hand on the floor coughing -> upright, laughs -> turns left -> knee-walks to him -> holds him
  const push = ease(t, 0.4, 1.3), turn = t > 1.95, crawl = ease(t, 2.3, 2.75) * 0.55 + ease(t, 2.8, 3.1) * 0.45;
  const dX = lerp(DAD_X0, FR_X + 185, crawl), dY = BK_F + 60;
  const cough = t > 0.5 && t < 1.5 ? Math.max(0, Math.sin(t * 14)) : 0;
  const dHead: Pt = [FR_X + 80, FR_Y - 300];
  const hold = ease(t, 3.05, 3.25) * (1 - ease(t, 3.25, 3.4)) + ease(t, 4.05, 4.3);
  const dBase: Q = { ...Q_RPG, chest: lerp(44, 8, push) + 10 * cough + 20 * hold, neck: lerp(-30, 4, push) + 8 * cough - 10 * hold, hips: lerp(30, 6, push) };
  const dS = rig15({ ...dBase }).shoulder;
  const reach = (o: Pt): Pt => clampLen([(dX - (dHead[0] + o[0])) - dS[0] * -1 * 0 - dS[0], (dHead[1] + o[1]) - (dY + dS[1])], 150);
  // flipped (facing left): rig x is mirrored, so a world target to the left is +x in rig space
  const tgt = (o: Pt): Pt => { const wx = dHead[0] + o[0], wy = dHead[1] + o[1]; return clampLen([(dX - dS[0]) - wx > 0 ? (dX - wx) - dS[0] : 0, wy - (dY + dS[1])], 150); };
  const palm = t > 3.4 && t < 4.05;
  const dq: Q = { ...dBase, hF: hold > 0.05 ? [146, 56] : palm ? [70, -40] : push < 0.6 ? [90, 200] : [60, 80], hB: hold > 0.5 ? [136, 84] : push < 0.6 ? [70, 190] : [70, 76] };
  void reach;
  const dr = rig15(dq);
  // the friend: slumped against the wall, pressing the wound; the thumbs up 4.9-6.0, the drop 6.0-6.4
  const thumb = ease(t, 4.85, 5.3) * (1 - ease(t, 6.0, 6.45)), shake = thumb * 5 * Math.sin(f * 1.9);
  const gone = ease(t, 6.05, 6.5);
  const fq: Q = { ...Q_SLUMP, neck: 26 + 18 * gone - 14 * thumb, hF: [lerp(70, 66, thumb) + shake, lerp(230, -26, thumb) + shake * 0.6], hB: [8, 100] };
  const fr = rig15(fq);
  const pool = ease(t, 3.4, 7.2);
  // camera (screen units)
  const dadC: Cam = { z: 1.5, x: DAD_X0 - 40, y: BK_F - 250 };
  const two: Cam = { z: 1.15, x: 520, y: BK_F - 300 };
  const palmP: Pt = [dX - dr.handF[0], dY + dr.handF[1]];
  let c: Cam;
  if (t < 1.85) c = camAt([[0, { ...dadC, z: 1.4 }], [1.85, dadC]], t);
  else if (t < 3.4) c = camAt([[1.85, dadC], [2.35, two], [3.4, { ...two, z: 1.25, x: 480 }]], t);
  else if (t < 4.05) c = camAt([[3.4, { z: 3.6, x: palmP[0], y: palmP[1] }], [4.05, { z: 3.9, x: palmP[0], y: palmP[1] }]], t);
  else if (t < 6.6) c = camAt([[4.05, { z: 1.9, x: (FR_X + dX) / 2 + 10, y: BK_F - 300 }], [4.8, { z: 2.0, x: (FR_X + dX) / 2, y: BK_F - 300 }], [5.3, { z: 2.5, x: FR_X + 40, y: BK_F - 250 }], [6.6, { z: 2.65, x: FR_X + 30, y: BK_F - 250 }]], t);
  else { const h = headPt(dr); c = camAt([[6.6, { z: 2.6, x: dX - h[0] - 10, y: dY + h[1] + 30 }], [TWIST15_S, { z: 3.1, x: dX - h[0] - 10, y: dY + h[1] + 30 }]], t); }
  const dMouth = (t > 1.65 && t < 2.15) || (t > 2.95 && t < 3.1) || (t > 4.3 && t < 4.95) ? 0.3 + 0.5 * Math.abs(Math.sin(t * 14)) : cough > 0.5 ? 0.7 : 0.15;
  const fMouth = t > 5.35 && t < 5.9 ? 0.2 + 0.25 * Math.abs(Math.sin(t * 9)) : 0.1;
  const dFace = t < 1.6 ? "pain" : t < 2.6 ? "grin" : t < 3.4 ? "ask" : t < 4.3 ? "fear" : "sad";
  const dust = 1 - ease(t, 0, 0.9);
  return (
    <Frame>
      <View c={c}>
        <Bunker2 f={f} id="b1">
          {/* the pool of blood spreading under him */}
          <ellipse cx={FR_X + 60} cy={FR_Y + 4} rx={40 + 170 * pool} ry={8 + 22 * pool} fill="#5a0e0e" opacity={0.85} />
          <Back15 id="b1f" s={c.z} dir={[1, -0.3]} rim="#ffc27a"><Friend15 x={FR_X} y={FR_Y} rig={fr} wound={1} face={gone > 0.5 ? "relief" : thumb > 0.3 ? "grin" : "weak"} open={fMouth} dirt={0.9}
            itemF={thumb > 0.15 ? <g transform="scale(1.5)"><Thumb c={GLOVE15} /></g> : undefined} /></Back15>
          <Back15 id="b1d" s={c.z} dir={[1, -0.3]} rim="#ffc27a"><DadY15 x={dX} y={dY} flip={turn} rig={dr} face={dFace} open={dMouth} dirt={0.95}
            itemF={t > 3.3 ? <g><path d="M-20,-6 Q-4,-26 18,-12 Q26,8 10,20 L8,44 Q4,52 0,44 L-2,22 Q-22,18 -20,-6 Z" fill="#8a1c1c" opacity={0.92} /><circle cx={-14} cy={18} r={5} fill="#8a1c1c" /></g> : undefined} /></Back15>
          {/* falling grit in the door light */}
          {Array.from({ length: 40 }).map((_, i) => { const x = 600 + ((i * 137) % 480), y = ((t * (80 + (i % 5) * 30) + i * 97) % 1500) + 250; return <rect key={i} x={x} y={y} width={3} height={6} fill="#e8c8a0" opacity={0.5} />; })}
        </Bunker2>
      </View>
      <rect width={W} height={H} fill="#8a8078" opacity={0.85 * dust} />
    </Frame>
  );
};

/* ================= 9 PUNCHLINE (back home) =================
 * Match cut from the young dad's face to the old dad's face (white flash), a tear, the photo in his hands, the son beside him
 * -> "He told me he was fine." ... "He lied." -> he gives the photo a small, shaking thumbs up (the friend's own gesture)
 * while the son leans on him -> close on the friend's grin in the photo (loops into the hook). ~5.6 s */
export const END15_S = 5.6;
export const End15: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  const thumb = ease(t, 3.75, 4.15), sh = thumb * 4 * Math.sin(f * 1.7);
  const dq: Q = { ...Q_SIT15, neck: 26 - 8 * thumb, chest: 12, hF: [74, 150], hB: [lerp(66, 100, thumb) + sh, lerp(74, -40, thumb) + sh * 0.6] };
  const dr = rig15(dq), eye = headPt(dr, [30, -446]);
  const eyeW: Pt = [DAD_SIT_X + eye[0], LR_F + eye[1]];
  const kid: Q = { neck: -16, hips: 6, chest: 8, hF: [86, 40], hB: [92, 34] };
  const KX = 575;
  const ph: Pt = [DAD_SIT_X + dr.handF[0] - 10, LR_F + dr.handF[1] - 60];
  const face: Cam = { z: 2.9, x: eyeW[0] - 10, y: eyeW[1] + 110 };
  const c: Cam = t < 3.6 ? camAt([[0, face], [3.6, { ...face, z: 3.9 }]], t) : t < 4.55 ? camAt([[3.6, { z: 1.9, x: 470, y: LR_F - 260 }], [4.55, { z: 2.0, x: 470, y: LR_F - 260 }]], t)
    : camAt([[4.55, { z: 8.5, x: ph[0], y: ph[1] }], [END15_S, { z: 9.6, x: ph[0], y: ph[1] }]], t);
  const talk = (t > 0.9 && t < 2.2) || (t > 2.85 && t < 3.35) ? 0.2 + 0.45 * Math.abs(Math.sin(t * 13)) : 0.1;
  const tear = c01((t - 0.3) / 2.5);
  const flash = 1 - ease(t, 0, 0.35);
  return (
    <Frame>
      <View c={c}>
        <Living2 f={f} id="e9" noBox>
          <Back15 id="e9d" s={c.z} dir={[-1, -0.5]} rim="#ffd59a" lamp>
            <DadNow15 x={DAD_SIT_X} y={LR_F} rig={dr} face="sad" open={talk}
              itemF={<Photo15 x={-10} y={-60} s={0.36} id="e9p" />} itemB={thumb > 0.15 ? <Thumb c="#e9d3bd" /> : undefined} />
          </Back15>
          {/* the tear */}
          {tear > 0 && tear < 1 && <path transform={`translate(${eyeW[0] + 2} ${eyeW[1] + 14 + 60 * tear})`} d="M0,-7 Q5,0 4,4 Q0,8 -4,4 Q-5,0 0,-7 Z" fill="#9fd0f0" stroke={INK} strokeWidth={1.4} opacity={0.95} />}
          <Back15 id="e9k" s={c.z} dir={[-1, -0.5]} rim="#ffd59a" lamp><Kid15 x={KX} y={LR_F + 50} s={0.62} flip q={kid} face="sad" /></Back15>
          <g transform={`translate(${KX + 380} ${LR_F + 70})`} filter="url(#d15lamp)"><Teddy s={0.9} /></g>
        </Living2>
      </View>
      <rect width={W} height={H} fill="#fffdf6" opacity={flash} />
    </Frame>
  );
};

/* ================= list ================= */
export const D15M: { id: string; frames: number; el: React.FC<{ f: number }> }[] = [
  { id: "hook", frames: Math.round(HOOK15_S * 60), el: Hook15 },
  { id: "pinned", frames: Math.round(PIN15_S * 60), el: Pinned15 },
  { id: "entry", frames: Math.round(ENTRY15_S * 60), el: Entry15 },
  { id: "charge", frames: Math.round(CHARGE15_S * 60), el: Charge15 },
  { id: "nades", frames: Math.round(NADES15_S * 60), el: Nades15 },
  { id: "rescue", frames: Math.round(RESCUE15_S * 60), el: Rescue15 },
  { id: "tackle", frames: Math.round(TACKLE15_S * 60), el: Tackle15 },
  { id: "jets", frames: Math.round(JETS15_S * 60), el: Jets15 },
  { id: "twist", frames: Math.round(TWIST15_S * 60), el: Twist15 },
  { id: "end", frames: Math.round(END15_S * 60), el: End15 },
];
export const Day15Motion: React.FC<{ i: number }> = ({ i }) => { const f = useCurrentFrame() / 2; const M = D15M[i]; return <M.el f={f} />; };
