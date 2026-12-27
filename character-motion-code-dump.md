# Unsaid Stories: character motion code dump

Generated 2026-12-15 from `D:/claude workflow/studio` (git main).

## 4. How characters are rendered

**Pure SVG built in React.** Every character is the `Stick` component in `engine/quiet/day01-cast.tsx`, drawn from SVG primitives: limbs are two-segment `<polyline>`s with an ink outline, the head is a `<circle>`, the hair, clothes, shoes and faces are `<path>`s, and hands are circles.
- **No external images or SVG files:** no `<Img>` or `<image>` is used anywhere in `engine/quiet/`. The only external file a video loads is the optional `<Audio>` track.
- **Rig model:** there are no bones and no inverse kinematics (IK). Each pose is just a set of joint positions in local units, with the hip at (0,-214) and the shoulders at (0,-368):
  - `armF` and `armB` are each [elbow, hand].
  - `legsCustom` is `{B: [knee, foot], F: [knee, foot], off}`, where `off` lowers the body.
  - `lean` rotates the body around the hip, and `tilt` turns the head.
- **Limb lengths:** these are **not enforced**. Helpers like `elb()`, `armTo()` and `reach()` in `day05.tsx` solve a 2-bone elbow for a target hand.
- **Gaits:** `walk()` (people.tsx) and `runCycle()` (day04-cast.tsx) return keyed leg and arm sets.
- **Idle life:** breath and blink live in motion.ts and only run inside `LifeCtx`.
- **Frame rate:** scenes are written in 30 fps units and rendered at 60 fps; the video passes `f = frame / 2`.

Note: `src/` only holds the composition registry and older 3D compositions. The 2D Shorts engine is in `engine/quiet/`, so its tree is listed too.

## 1. Directory tree

```
src/
  Root.tsx
  index.ts
  compositions/
    BlenderShort.tsx
    CharacterSheets.tsx
    FaceCheck.tsx
    FaceSheet.tsx
    GLInfo.tsx
    LookTest.tsx
    Short.tsx
    ShortV2.tsx
    ShotPreview.tsx
    StressTest.tsx
    StyleTest.tsx
    TalkTest.tsx
    ToonCubeTest.tsx
    Video.tsx
    WorldTest.tsx
```

```
  quiet/
    beats.ts
    brand.tsx
    day01-cast.tsx
    day01-sets.tsx
    day01-sets2.tsx
    day01.tsx
    day02-cast.tsx
    day02-props.tsx
    day02-sets.tsx
    day02.tsx
    day03-cast.tsx
    day03-props.tsx
    day03-sets.tsx
    day03.tsx
    day04-cast.tsx
    day04-hook.tsx
    day04-props.tsx
    day04-sets.tsx
    day04.tsx
    day05-beats.ts
    day05-cast.tsx
    day05-props.tsx
    day05-sets.tsx
    day05.tsx
    grandpa.tsx
    kit.tsx
    motion.ts
    people.tsx
    shelf-years-sets.tsx
    shots.tsx
    steps-hero.tsx
    steps.tsx
```

## engine/quiet/day01-cast.tsx
_Character rig: Stick figure (joints, limbs, faces, clothing, holds, breathing/blinking hookup)_

```tsx
// Day 1 cast: simple stickman-style people (big round head, soft dot eyes, thin outlined limbs, plain clothes).
// Same pose API and local coordinates as Fig (people.tsx): side view facing right, ground = 0, shoulder (0,-372),
// hip (0,-212), sit offset 105, arms = [elbow, hand], so shots can swap Fig -> Stick without re-staging.
import React from "react";
import { LifeCtx, blink, breath, seedOf } from "./motion";
import { AbsoluteFill } from "remotion";
import { BOLD, W } from "./kit";
import { LegSet, Look, tone, walk } from "./people";

const INKC = "#121416";
type Pt = [number, number];
type Arm = [Pt, Pt];
const pts = (a: Pt[]) => a.map((p) => p.join(",")).join(" ");

const LEGS: Record<"stand" | "walk" | "sit" | "lounge", LegSet> = {
  stand: { B: [[-12, -108], [-20, 0]], F: [[10, -108], [16, 0]], off: 0 },
  walk: { B: [[-18, -110], [-44, 0]], F: [[26, -112], [40, 0]], off: 0 },
  sit: { B: [[98, -214], [96, -105]], F: [[106, -214], [112, -105]], off: 105 },
  lounge: { B: [[100, -200], [140, -105]], F: [[108, -202], [156, -105]], off: 105 },
};
const SH: Pt = [0, -368], HIP: Pt = [0, -214];
/** Shoe angle that keeps the foot square to the shin (0 when the shin is vertical). */
const roll = (leg: [Pt, Pt], off = 0) => {
  const dx = leg[1][0] - leg[0][0], dy = leg[1][1] - leg[0][1];
  const lift = Math.max(0, Math.min(1, (-(leg[1][1] + off) - 4) / 40));   // flat while on the ground, tips as it lifts
  return ((Math.atan2(-dx, dy) * 180) / Math.PI) * lift;
};

/** Thin outlined limb (two segments). */
/** Ends a leg inside the shoe: pulls the last point back toward the knee so the round cap never shows under the foot. */
const tuck = (b: Pt, c: Pt, d: number): Pt => { const dx = b[0] - c[0], dy = b[1] - c[1], L = Math.hypot(dx, dy) || 1; return [c[0] + dx / L * d, c[1] + dy / L * d]; };
const Limb: React.FC<{ a: Pt; b: Pt; c: Pt; w: number; col: string; ink: number; foot?: boolean }> = ({ a, b, c: c0, w, col, ink, foot }) => {
  const c = foot ? tuck(b, c0, 22) : c0;
  return (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <polyline points={pts([a, b, c])} stroke={INKC} strokeWidth={w + ink * 2} />
    <polyline points={pts([a, b, c])} stroke={col} strokeWidth={w} />
  </g>
  );
};

/** Sleeve / shorts leg drawn ON the limb (the limb keeps its one outline): cloth colour from a toward b
 *  (k = how far along), slightly flared, with a single hem line. No box, no seams. */
const Trunk: React.FC<{ a: Pt; b: Pt; w: number; col: string; ink: number; k?: number; flare?: number }> = ({ a, b, w, col, ink, k = 0.78, flare = 3 }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const e: Pt = [a[0] + dx * k, a[1] + dy * k];
  const h0 = w / 2, h1 = w / 2 + flare;
  const P = (p: Pt, h: number, sgn: number): string => `${p[0] + nx * h * sgn},${p[1] + ny * h * sgn}`;
  const body = `M${P(a, h0, 1)} L${P(e, h1, 1)} L${P(e, h1, -1)} L${P(a, h0, -1)} Z`;
  return (
    <g>
      <path d={body} fill={col} />
      <circle cx={a[0]} cy={a[1]} r={h0} fill={col} />
      <line x1={e[0] + nx * (h1 + ink * 0.5)} y1={e[1] + ny * (h1 + ink * 0.5)} x2={e[0] - nx * (h1 + ink * 0.5)} y2={e[1] - ny * (h1 + ink * 0.5)} stroke={INKC} strokeWidth={ink * 1.1} strokeLinecap="round" />
      <path d={`M${P(a, h0 + ink * 0.6, 1)} L${P(e, h1 + ink * 0.6, 1)} M${P(a, h0 + ink * 0.6, -1)} L${P(e, h1 + ink * 0.6, -1)}`} stroke={INKC} strokeWidth={ink * 1.1} strokeLinecap="round" fill="none" />
    </g>
  );
};

export type Eye = "open" | "soft" | "down" | "shut" | "wide";
export type StickProps = {
  x: number; y: number; s?: number; flip?: boolean; look: Look; legs?: "stand" | "walk" | "sit" | "lounge"; lean?: number; tilt?: number;
  armB?: Arm; armF?: Arm; holdF?: React.ReactNode; holdB?: React.ReactNode; dim?: number; shadow?: boolean; legsCustom?: LegSet;
  eye?: Eye; ink?: number; worn?: boolean;
  /** Eyebrows, only drawn when set: 1 = sad/hurt (inner ends up), -1 = frustrated (inner ends down). */ brow?: number;
  /** One tear sliding down the cheek, 0..1 = its progress. */ tear?: number;
  /** Day 2: 1 = watch on the front wrist, -1 = bare wrist with the strap mark. */ watch?: number;
  /** Day 2: hoodie hood behind the neck + drawstrings. */ hood?: boolean;
  /** Day 2: open cardigan over a light shirt (Dad). */ cardigan?: boolean;
  /** Custom hair path (overrides look.style). */ hairD?: string;
  /** Day 3: work apron over the front of the body. */ apron?: boolean;
  /** Day 3: hair bun at the back of the head (drawn behind the head). */ bun?: boolean;
  /** Day 3: flat cap (old man). */ cap?: boolean;
  /** Day 3: bandage wrapped round the front hand. */ wrap?: boolean;
  /** Day 4: 0..1 round belly (heavier build: belly out front, thicker limbs). */ belly?: number;
  /** Day 4: running shorts (bare lower legs) and a short-sleeved tee (bare forearms). */ shorts?: boolean; tee?: boolean;
  /** Day 4: race bib on the chest; the number shown. */ bib?: string;
  /** Day 4 running: shoes tip with the lower leg (foot stays square to the shin). Off = flat shoes as before. */ footRoll?: boolean;
  /** Day 5: something held between the arms: drawn over the body, under the front arm (a cradled baby). */ holdM?: React.ReactNode;
  /** Day 5: round glasses (old grandpa). */ glasses?: boolean;
  /** Day 5: head shawl in this colour (1956 mother). */ shawl?: string;
  /** Day 5: bridal veil (translucent, behind the head). */ veil?: boolean;
  /** Day 5: dress skirt in this colour, waist to mid-shin. */ skirt?: string;
  /** Day 5: burn scar on the front hand; 0 = none, 1 = scar, >1 = fresh burn with an orange glow (flashback). */ scar?: number;
};

const HAIR: Record<string, string> = {
  short: "M-38,-438 C-40,-478 -6,-492 24,-486 C40,-482 50,-470 50,-458 C34,-468 14,-470 0,-466 C-14,-462 -26,-452 -34,-430 Z",
  messy: "M-40,-432 C-46,-470 -20,-494 8,-490 L14,-500 L22,-488 L34,-494 L36,-480 C46,-476 52,-466 50,-456 C36,-466 18,-468 2,-464 C-12,-460 -24,-448 -32,-428 Z",
  grey: "M-38,-436 C-40,-470 -14,-486 14,-484 C0,-474 -12,-462 -20,-446 C-26,-438 -32,-432 -38,-436 Z",
};

/** Shoe. worn = sole peeling off at the toe with a hole. Origin = heel bottom, pointing right. */
export const Shoe: React.FC<{ x: number; y: number; c: string; worn?: boolean; ink: number; open?: number; r?: number }> = ({ x, y, c, worn, ink, open = 1, r = 0 }) => (
  <g transform={r ? `translate(${x} ${y}) rotate(${r})` : `translate(${x} ${y})`}>
    {worn ? (
      <g>
        <path d={`M-10,-2 L28,-2 L44,${4 + 4 * open} Q50,${8 + 4 * open} 42,${10 + 4 * open} L-12,4 Z`} fill="#2a2d31" stroke={INKC} strokeWidth={ink * 1.6} strokeLinejoin="round" />
        <path d="M-12,-2 C-14,-20 6,-24 22,-20 C34,-16 44,-10 44,-4 L-12,-2 Z" fill={c} stroke={INKC} strokeWidth={ink * 1.6} strokeLinejoin="round" />
        <circle cx={6} cy={-12} r={3.5} fill={INKC} />
        <path d="M14,-20 q6,-10 14,-6" fill="none" stroke={INKC} strokeWidth={2.5} strokeLinecap="round" />
      </g>
    ) : (
      <path d="M-12,0 C-14,-20 6,-24 22,-20 C36,-16 46,-10 46,-2 L46,0 Z" fill={c} stroke={INKC} strokeWidth={ink * 1.6} strokeLinejoin="round" />
    )}
  </g>
);

export const Stick: React.FC<StickProps> = ({ x, y, s = 1, flip, look, legs = "stand", lean = 0, tilt = 0,
  armB = [[-6, -290], [-4, -212]], armF = [[6, -290], [8, -212]], holdF, holdB, dim = 1, shadow = false, legsCustom, eye = "open", ink = 3.2, worn, brow, tear, watch = 0, hood, cardigan, hairD, apron, bun, cap, wrap, belly = 0, shorts, tee, bib, footRoll, holdM, glasses, shawl, veil, skirt, scar = 0 }) => {
  const L = legsCustom ?? LEGS[legs];
  const life = React.useContext(LifeCtx);
  const seed = life.on ? seedOf(x, y) : 0;
  const br = life.on ? breath(life.f, seed) : 0;                     // 0..1, chest rises, head follows a beat later
  const brH = life.on ? breath(life.f - 8, seed) : 0;
  const shut = life.on && eye !== "shut" && !(tear && tear > 0) ? blink(life.f, seed) : 0;
  const LW = 18 + 10 * belly, AW = 15 + 7 * belly;
  const back = (c: string) => tone(c, 0.82 * dim), front = (c: string) => tone(c, dim);
  const st = { stroke: INKC, strokeWidth: ink * 2, strokeLinejoin: "round" as const, paintOrder: "stroke" as const };
  const R = `rotate(${lean} 0 -214)`;
  const hand = (p: Pt, c: string) => <circle cx={p[0]} cy={p[1]} r={11} fill={c} {...st} />;
  const ex = 0, hy = -440;
  const eyes = () => {
    const e1: Pt = [24, hy - 4], e2: Pt = [44, hy - 2];
    const k = brow ?? 0;
    const brows = brow === undefined ? null : (
      <g stroke={INKC} strokeWidth={4.2} strokeLinecap="round" fill="none">
        <path d={`M${e1[0] - 8},${e1[1] - 15 + k * 2} L${e1[0] + 6},${e1[1] - 17 - k * 7}`} />
        <path d={`M${e2[0] - 5},${e2[1] - 17 - k * 7} L${e2[0] + 8},${e2[1] - 15 + k * 2}`} />
      </g>
    );
    const drop = tear && tear > 0 ? (() => { const ty = e1[1] + 10 + tear * 42; return (
      <path d={`M${e1[0]},${ty - 10} Q${e1[0] + 7},${ty + 2} ${e1[0]},${ty + 5} Q${e1[0] - 7},${ty + 2} ${e1[0]},${ty - 10} Z`} fill="#bfe0ff" stroke={INKC} strokeWidth={2} opacity={tear > 0.85 ? (1 - tear) / 0.15 : 1} />); })() : null;
    if (eye === "shut" || shut > 0.8) return <g>{brows}<g fill="none" stroke={INKC} strokeWidth={3.5} strokeLinecap="round"><path d={`M${e1[0] - 6},${e1[1]} q6,5 12,0`} /><path d={`M${e2[0] - 5},${e2[1]} q5,5 10,0`} /></g>{drop}</g>;
    const dy = eye === "down" ? 7 : eye === "soft" ? 3 : 0, ry = (eye === "wide" ? 8 : eye === "down" ? 4.5 : eye === "soft" ? 5.5 : 6.5) * (1 - 0.75 * shut);
    return (
      <g>
        <ellipse cx={e1[0] + ex} cy={e1[1] + dy} rx={4.6} ry={ry} fill={INKC} />
        <ellipse cx={e2[0] + ex} cy={e2[1] + dy} rx={4} ry={ry * 0.92} fill={INKC} />
        {brows}{drop}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {shadow && legs !== "sit" && legs !== "lounge" && <ellipse cx={6} cy={2} rx={46} ry={6} fill="#000" opacity={0.25} />}
      <g transform={`translate(0 ${L.off})`}>
        {/* back leg + shoe */}
        <Limb foot a={HIP} b={L.B[0]} c={L.B[1]} w={LW} col={back(shorts ? look.skin : look.bottom)} ink={ink} />
        {shorts && <Trunk a={HIP} b={L.B[0]} w={LW} col={back(look.bottom)} ink={ink} />}
        <Shoe x={L.B[1][0]} y={L.B[1][1]} c={back(look.shoe)} worn={worn} ink={ink} r={footRoll ? roll(L.B, L.off) : 0} />
        <g transform={`${R} translate(0 ${-2.2 * br})`}>
          {/* back arm */}
          <Limb a={SH} b={armB[0]} c={armB[1]} w={AW} col={back(tee ? look.skin : look.top)} ink={ink} />
          {tee && <Trunk a={SH} b={armB[0]} w={AW} col={back(look.top)} ink={ink} k={0.5} />}
          {hand(armB[1], back(look.skin))}
          {holdB}
          {hood && <path d="M-34,-394 C-52,-372 -42,-338 -12,-346 L-2,-390 Z" fill={back(look.top)} {...st} />}
          {/* neck + body */}
          <line x1={2} y1={-372} x2={4} y2={-404} stroke={INKC} strokeWidth={14 + ink * 2} strokeLinecap="round" />
          <line x1={2} y1={-372} x2={4} y2={-404} stroke={front(look.skin)} strokeWidth={14} strokeLinecap="round" />
          <path d={belly > 0 ? `M${-24 - 6 * belly},-386 Q0,-396 ${26 + 4 * belly},-386 C${28 + 26 * belly},-356 ${30 + 66 * belly},-318 ${28 + 50 * belly},-268 Q${26 + 30 * belly},-236 24,-230 Q0,-224 ${-22 - 12 * belly},-236 Z` : "M-24,-386 Q0,-396 26,-386 L24,-236 Q0,-226 -22,-236 Z"} fill={front(look.top)} {...st} />
          <path d={`M${-22 - 12 * belly},-246 L${24 + 10 * belly},-246 L${24 + 6 * belly},-208 Q0,-200 ${-22 - 12 * belly},-208 Z`} fill={front(look.bottom)} {...st} />
          {bib && <g transform={`translate(${8 + 30 * belly} -318) rotate(${-4 - 20 * belly})`}><rect x={-22} y={-20} width={44} height={38} rx={3} fill="#f6f7f8" stroke={INKC} strokeWidth={2.5} /><rect x={-22} y={-20} width={44} height={8} fill="#2f8cff" /><text x={0} y={12} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={15} fill="#1c5fb8">{bib}</text></g>}
          {cardigan && <g><path d="M8,-390 Q18,-386 26,-386 L24,-238 Q18,-236 12,-236 Z" fill={front("#c9cdd1")} stroke={INKC} strokeWidth={ink * 1.4} strokeLinejoin="round" />
            {[-360, -320, -280].map((k) => <circle key={k} cx={6} cy={k} r={3.5} fill={INKC} />)}</g>}
          {hood && <g stroke={INKC} strokeWidth={3} strokeLinecap="round"><line x1={8} y1={-382} x2={6} y2={-344} /><line x1={18} y1={-382} x2={18} y2={-348} /></g>}
          {apron && <g>
            <path d="M-22,-294 C-38,-306 -42,-284 -24,-290 C-40,-280 -36,-262 -22,-288" fill="none" stroke={INKC} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4,-394 L10,-352 M20,-390 L22,-352" stroke={INKC} strokeWidth={3} strokeLinecap="round" />
            <path d="M0,-354 L26,-354 L30,-190 Q12,-184 -4,-190 Z" fill={front("#d5d9dd")} stroke={INKC} strokeWidth={ink * 1.4} strokeLinejoin="round" />
            <rect x={6} y={-262} width={18} height={20} rx={3} fill="none" stroke={INKC} strokeWidth={2.5} />
            <circle cx={18} cy={-318} r={5} fill="#fff" opacity={0.85} /><circle cx={10} cy={-214} r={4} fill="#fff" opacity={0.8} />
          </g>}
        </g>
        {/* front leg + shoe */}
        <Limb foot a={HIP} b={L.F[0]} c={L.F[1]} w={LW} col={front(shorts ? look.skin : look.bottom)} ink={ink} />
        {shorts && <Trunk a={HIP} b={L.F[0]} w={LW} col={front(look.bottom)} ink={ink} />}
        <Shoe x={L.F[1][0]} y={L.F[1][1]} c={front(look.shoe)} worn={worn} ink={ink} r={footRoll ? roll(L.F, L.off) : 0} />
        {skirt && (() => { const fx = Math.max(L.F[0][0], L.B[0][0]) + 10, bx = Math.min(L.F[0][0], L.B[0][0]) - 10, by = Math.max(L.F[0][1], L.B[0][1]) + 50;
          return <g transform={R}><path d={`M-26,-246 L26,-246 Q${fx + 24},${by - 40} ${fx + 30},${by} Q${(fx + bx) / 2},${by + 14} ${bx - 30},${by} Q${bx - 24},${by - 40} -26,-246 Z`} fill={front(skirt)} {...st} /></g>; })()}
        <g transform={`${R} translate(0 ${-2.2 * br})`}>
          {/* head */}
          <g transform={`rotate(${tilt + 1.2 * (brH - 0.5) * (life.on ? 1 : 0)} 4 -400)`}>
            {veil && <path d="M-20,-482 C-70,-470 -96,-380 -110,-250 L-40,-250 C-52,-340 -40,-420 -4,-478 Z" fill="#f2f4f6" opacity={0.72} stroke={INKC} strokeWidth={ink} strokeOpacity={0.5} />}
            {bun && <circle cx={-44} cy={hy - 24} r={21} fill={front(look.hair)} stroke={INKC} strokeWidth={ink * 1.6} />}
            <circle cx={4} cy={hy} r={46} fill={front(look.skin)} {...st} />
            {(hairD ?? HAIR[look.style]) && <path d={hairD ?? HAIR[look.style]} fill={front(look.hair)} stroke={INKC} strokeWidth={ink * 1.6} strokeLinejoin="round" />}
            {cap && <path d="M-44,-452 C-46,-494 20,-506 44,-474 L72,-468 Q66,-456 44,-460 C14,-470 -20,-468 -44,-452 Z" fill={front("#5c6268")} stroke={INKC} strokeWidth={ink * 1.6} strokeLinejoin="round" />}
            {shawl && <path d="M-56,-420 C-62,-500 30,-516 52,-462 L40,-458 C24,-488 -30,-488 -40,-432 C-42,-404 -36,-386 -24,-372 L-46,-366 C-58,-380 -58,-400 -56,-420 Z" fill={front(shawl)} stroke={INKC} strokeWidth={ink * 1.6} strokeLinejoin="round" />}
            {eyes()}
            {glasses && <g fill="none" stroke={INKC} strokeWidth={3.2}><circle cx={24} cy={hy - 4} r={12} /><circle cx={46} cy={hy - 2} r={11} /><path d="M36,-445 L35,-445 M12,-446 L-24,-452" strokeLinecap="round" /><circle cx={24} cy={hy - 4} r={12} fill="#fff" fillOpacity={0.12} stroke="none" /></g>}
          </g>
          {holdM}
          {/* front arm */}
          <Limb a={SH} b={armF[0]} c={armF[1]} w={AW} col={front(tee ? look.skin : look.top)} ink={ink} />
          {tee && <Trunk a={SH} b={armF[0]} w={AW} col={front(look.top)} ink={ink} k={0.5} />}
          {watch !== 0 && (() => {
            const [e, h] = armF, t = 0.74, wx = e[0] + (h[0] - e[0]) * t, wy = e[1] + (h[1] - e[1]) * t;
            const ang = Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI;
            return <g transform={`translate(${wx} ${wy}) rotate(${ang})`}>
              {watch > 0
                ? <g><rect x={-6} y={-12} width={12} height={24} rx={3} fill="#6b4a3a" stroke={INKC} strokeWidth={2.5} /><circle cx={0} cy={-11} r={8} fill="#f6f7f8" stroke="#8c939a" strokeWidth={3.5} /><circle cx={0} cy={-11} r={8} fill="none" stroke={INKC} strokeWidth={1.5} /></g>
                : <rect x={-6} y={-9.5} width={12} height={19} rx={3} fill="#9aa0a6" opacity={0.55} />}
            </g>;
          })()}
          {hand(armF[1], front(look.skin))}
          {wrap && (() => {
            const [e, h] = armF, ang = Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI;
            return <g transform={`translate(${h[0]} ${h[1]}) rotate(${ang})`}>
              <defs><clipPath id="wrapc"><rect x={-40} y={-14} width={42} height={28} rx={4} /><circle cx={2} cy={0} r={17} /></clipPath></defs>
              <path d="M-30,10 q-4,16 6,26 q4,4 -2,10" fill="none" stroke={INKC} strokeWidth={7} strokeLinecap="round" />
              <path d="M-30,10 q-4,16 6,26 q4,4 -2,10" fill="none" stroke="#f4f4f4" strokeWidth={4} strokeLinecap="round" />
              <rect x={-40} y={-14} width={42} height={28} rx={4} fill="#f4f4f4" stroke={INKC} strokeWidth={3} />
              <circle cx={2} cy={0} r={17} fill="#f4f4f4" stroke={INKC} strokeWidth={3} />
              <g clipPath="url(#wrapc)" stroke="#7a8086" strokeWidth={2.6} strokeLinecap="round">
                {[-34, -24, -14, -4, 6, 16].map((k) => <line key={k} x1={k - 8} y1={-20} x2={k + 8} y2={20} />)}
              </g>
              <rect x={-40} y={-14} width={42} height={28} rx={4} fill="none" stroke={INKC} strokeWidth={3} />
              <circle cx={2} cy={0} r={17} fill="none" stroke={INKC} strokeWidth={3} />
            </g>;
          })()}
          {scar > 0 && <g>
            {scar > 1 && <circle cx={armF[1][0]} cy={armF[1][1]} r={30} fill="#ff7a2e" opacity={0.35 * Math.min(1, scar - 1)} />}
            <path d={`M${armF[1][0] - 9},${armF[1][1] - 5} q8,-8 17,0 q-3,9 -12,9 q-7,-2 -5,-9 Z`} fill={scar > 1 ? "#e8805a" : "#d9b8ae"} stroke={INKC} strokeWidth={1.6} />
          </g>}
          {holdF}
        </g>
      </g>
    </g>
  );
};

/* ---------- character sheet ---------- */
const HERO: Look = { skin: "#ffffff", hair: "#d4d8dc", style: "bald", top: "#ffffff", bottom: "#e4e7ea", shoe: "#c4c9ce" };
const SON: Look = { skin: "#b8bdc2", hair: "#3e4349", style: "messy", top: "#6B7178", bottom: "#4a4f55", shoe: "#8d939a" };
export const CS_W = 2000, CS_H = 900;
export const Day01CastSheet: React.FC = () => {
  const w = walk(1.2, 0.7);
  const cell = (i: number, label: string, el: React.ReactNode) => (
    <g key={i}>
      <rect x={30 + i * 390} y={90} width={360} height={680} rx={16} fill="#2a2e33" />
      <g transform={`translate(${30 + i * 390 + 180} 720)`}>{el}</g>
      <text x={30 + i * 390 + 180} y={810} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={24} fill="#ccc">{label}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "#141418" }}>
      <svg viewBox={`0 0 ${CS_W} ${CS_H}`} width="100%" height="100%">
        <text x={30} y={56} fontFamily={BOLD} fontWeight={800} fontSize={34} fill="#eee">Day 1 cast · stickman style (Dad = white, Son = slate)</text>
        {cell(0, "Dad · standing", <Stick x={-10} y={0} s={1.2} look={HERO} />)}
        {cell(1, "Dad · walking, broken shoes", <Stick x={-20} y={0} s={1.2} look={HERO} legsCustom={w.legs} armF={w.armF} armB={w.armB} worn eye="down" />)}
        {cell(2, "Dad · tired, sitting", <Stick x={-60} y={0} s={1.2} look={HERO} legs="sit" lean={14} tilt={16} eye="shut" armF={[[60, -290], [104, -240]]} />)}
        {cell(3, "Son · head in hands", <Stick x={60} y={0} s={1.2} flip look={SON} legs="sit" lean={22} tilt={24} eye="down" armF={[[86, -316], [40, -404]]} armB={[[78, -320], [30, -412]]} />)}
        {cell(4, "Son · looking up", <Stick x={60} y={0} s={1.2} flip look={SON} legs="sit" lean={4} eye="soft" armF={[[70, -300], [124, -306]]} />)}
      </svg>
    </AbsoluteFill>
  );
};
export const _w = W;
```

## engine/quiet/people.tsx
_Shared figure types + motion helpers: Look, LegSet, tone, walk(), win/ease/clamp/lerp, useClip_

```tsx
// Quiet v0.2: faceless, natural-proportion, smooth people (no black outlines; posture tells the feeling).
import React from "react";
import { BOLD, rng, W, H } from "./kit";

export type P = [number, number];
const pts = (a: P[]) => a.map((p) => p.join(",")).join(" ");

export function tone(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** Smooth tapered limb: two round-capped strokes (thick near the body). */
const Seg: React.FC<{ a: P; b: P; c: P; w1: number; w2: number; col: string; ink?: number }> = ({ a, b, c, w1, w2, col, ink }) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {ink ? <g stroke={INKC}><polyline points={pts([a, b])} strokeWidth={w1 + ink * 2} /><polyline points={pts([b, c])} strokeWidth={w2 + ink * 2} /></g> : null}
    <polyline points={pts([a, b])} strokeWidth={w1} stroke={col} />
    <polyline points={pts([b, c])} strokeWidth={w2} stroke={col} />
  </g>
);
const INKC = "#121416";

export type Hair = "messy" | "short" | "bun" | "long" | "bald" | "grey" | "side";
export type Look = { skin: string; hair: string; style: Hair; top: string; bottom: string; shoe: string };
export const LOOKS = {
  heroTeen: { skin: "#c99273", hair: "#2b211c", style: "messy", top: "#eceae4", bottom: "#2f3b55", shoe: "#1f1f22" } as Look,
  heroHoodie: { skin: "#c99273", hair: "#2b211c", style: "messy", top: "#c98f3a", bottom: "#3c4658", shoe: "#e6e2da" } as Look,
  heroWork: { skin: "#c99273", hair: "#2b211c", style: "messy", top: "#b7c9dc", bottom: "#4a4f57", shoe: "#2a2420" } as Look,
  heroHome: { skin: "#c99273", hair: "#2b211c", style: "messy", top: "#5d6f86", bottom: "#3a3d45", shoe: "#d9d4ca" } as Look,
  mom: { skin: "#c48a68", hair: "#3a2a22", style: "bun", top: "#9b5b6b", bottom: "#4a4048", shoe: "#2a2420" } as Look,
  dad: { skin: "#b98262", hair: "#9a958c", style: "grey", top: "#5f6d5a", bottom: "#3f3d3a", shoe: "#2a2420" } as Look,
  a: { skin: "#e0b08f", hair: "#6b4a2e", style: "long", top: "#7d8aa0", bottom: "#3b3f4a", shoe: "#2a2420" } as Look,
  b: { skin: "#a8714f", hair: "#1d1815", style: "short", top: "#8c9a7a", bottom: "#41444c", shoe: "#2a2420" } as Look,
  c: { skin: "#d9a07c", hair: "#2a2422", style: "side", top: "#a07c6a", bottom: "#33363d", shoe: "#2a2420" } as Look,
  d: { skin: "#8d5e43", hair: "#151210", style: "bald", top: "#6a6f82", bottom: "#2f3138", shoe: "#2a2420" } as Look,
  boss1: { skin: "#d3a17d", hair: "#4a3a30", style: "side", top: "#3b4252", bottom: "#2c2f36", shoe: "#1a1a1d" } as Look,
  girl: { skin: "#d39b78", hair: "#3a2620", style: "long", top: "#8f7fb8", bottom: "#3d4458", shoe: "#e6e2da" } as Look,
  grandpa: { skin: "#c48c6a", hair: "#dcd8d0", style: "grey", top: "#8a6a4a", bottom: "#5a524a", shoe: "#2a2420" } as Look,
  youngG: { skin: "#c48c6a", hair: "#1d1815", style: "short", top: "#6d6a60", bottom: "#4a4a50", shoe: "#2a2420" } as Look,
  midG: { skin: "#c48c6a", hair: "#b8b2a8", style: "grey", top: "#5d6670", bottom: "#454a52", shoe: "#2a2420" } as Look,
  grandmaYoung: { skin: "#d8a888", hair: "#2a1d18", style: "long", top: "#b07080", bottom: "#b07080", shoe: "#2a2420" } as Look,
  mother62: { skin: "#c99a78", hair: "#3a2a22", style: "bun", top: "#6a5a50", bottom: "#6a5a50", shoe: "#2a2420" } as Look,
  boss2: { skin: "#b07a58", hair: "#2a201a", style: "bun", top: "#6e5a6a", bottom: "#2c2f36", shoe: "#1a1a1d" } as Look,
};

const HAIR: Record<Hair, string> = {
  messy: "M-30,-426 C-36,-462 -8,-482 18,-474 C30,-482 44,-470 40,-458 C46,-452 42,-440 36,-438 C26,-450 8,-452 -4,-446 C-10,-438 -16,-426 -18,-412 C-26,-408 -30,-416 -30,-426 Z",
  short: "M-28,-424 C-34,-458 -6,-472 16,-468 C34,-466 42,-452 36,-442 C24,-452 6,-454 -6,-448 C-12,-440 -16,-428 -18,-416 C-24,-414 -28,-418 -28,-424 Z",
  side: "M-28,-420 C-36,-462 0,-476 22,-466 C38,-460 42,-448 38,-440 C20,-454 2,-452 -8,-446 C-14,-436 -18,-424 -20,-412 C-26,-410 -28,-414 -28,-420 Z",
  bun: "M-30,-414 C-38,-462 -4,-474 18,-468 C36,-462 42,-450 36,-440 C22,-452 2,-452 -8,-444 C-14,-432 -16,-412 -22,-396 C-30,-396 -30,-404 -30,-414 Z M-40,-452 a16,16 0 1,0 1,0 Z",
  long: "M-30,-380 C-40,-430 -28,-470 6,-472 C30,-472 42,-456 38,-440 C22,-452 4,-452 -6,-444 C-12,-430 -14,-410 -12,-380 Z",
  bald: "M-22,-448 C-10,-466 14,-468 28,-458 C14,-462 -6,-458 -22,-448 Z",
  grey: "M-28,-416 C-34,-446 -16,-466 4,-468 C-4,-456 -10,-444 -14,-426 C-18,-418 -24,-412 -28,-416 Z",
};

export type Legs = "stand" | "walk" | "sit" | "jump" | "lounge";
export type LegSet = { B: [P, P]; F: [P, P]; off: number };
const LEGS: Record<Legs, LegSet> = {
  stand: { B: [[-4, -108], [-6, 0]], F: [[6, -108], [8, 0]], off: 0 },
  walk: { B: [[-18, -110], [-44, 0]], F: [[26, -112], [40, 0]], off: 0 },
  jump: { B: [[-12, -112], [-40, -20]], F: [[30, -118], [20, -16]], off: 0 },
  sit: { B: [[98, -214], [96, -105]], F: [[106, -214], [112, -105]], off: 105 },
  lounge: { B: [[100, -200], [140, -105]], F: [[108, -202], [156, -105]], off: 105 },
};

export type Arm = [P, P];
export type FigProps = {
  x: number; y: number; s?: number; flip?: boolean; look: Look; legs?: Legs; lean?: number; tilt?: number;
  armB?: Arm; armF?: Arm; holdF?: React.ReactNode; holdB?: React.ReactNode; tie?: string; gown?: boolean | string; mortar?: boolean;
  dim?: number; shadow?: boolean; legsCustom?: LegSet;
  /** Opt-in (Day 1 look): ink outline width and a simple side-view eye + brow. */
  ink?: number; eye?: "open" | "soft" | "down" | "shut";
};
const SH: P = [0, -372], HIP: P = [0, -212];

/** A faceless person in side view facing right (flip = left). Ground = 0, about 480 units tall. */
export const Fig: React.FC<FigProps> = ({ x, y, s = 1, flip, look, legs = "stand", lean = 0, tilt = 0,
  armB = [[-4, -288], [-2, -206]], armF = [[6, -288], [8, -206]], holdF, holdB, tie, gown, mortar, dim = 1, shadow = true, legsCustom, ink, eye }) => {
  const L = legsCustom ?? LEGS[legs];
  const back = (c: string) => tone(c, 0.8 * dim), front = (c: string) => tone(c, dim);
  const skin = front(look.skin), skinB = back(look.skin);
  const top = gown ? (typeof gown === "string" ? gown : "#24242a") : look.top;
  const shoe = (p: P, c: string) => <g><path d={`M${p[0] - 17},${p[1] - 2} C${p[0] - 18},${p[1] - 22} ${p[0] + 10},${p[1] - 24} ${p[0] + 36},${p[1] - 11} C${p[0] + 46},${p[1] - 6} ${p[0] + 44},${p[1]} ${p[0] + 36},${p[1]} Z`} fill={c} {...(ink ? { stroke: INKC, strokeWidth: ink * 2, paintOrder: "stroke" as const, strokeLinejoin: "round" as const } : {})} /><rect x={p[0] - 17} y={p[1] - 4} width={60} height={4} rx={2} fill="#000" opacity={0.25} /></g>;
  const hand = (p: P, c: string) => <g><ellipse cx={p[0]} cy={p[1]} rx={12} ry={13} fill={c} {...(ink ? { stroke: INKC, strokeWidth: ink * 2, paintOrder: "stroke" as const } : {})} /><ellipse cx={p[0] + 9} cy={p[1] - 7} rx={5} ry={7} fill={c} /></g>;
  const shirt = look.top === LOOKS.heroWork.top || look.top === LOOKS.heroTeen.top;
  const hoodie = look.top === LOOKS.heroHoodie.top;
  const TORSO = "M-14,-394 C-30,-382 -35,-352 -33,-322 C-31,-286 -29,-252 -29,-214 L31,-214 C34,-252 33,-282 31,-302 C35,-334 33,-372 16,-392 Q2,-399 -14,-394 Z";
  const R = `rotate(${lean} 0 -212)`;
  const st = ink ? { stroke: INKC, strokeWidth: ink * 2, paintOrder: "stroke" as const, strokeLinejoin: "round" as const } : {};
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {shadow && legs !== "jump" && <ellipse cx={legs === "sit" ? 60 : 10} cy={0} rx={70} ry={9} fill="#000" opacity={0.18} />}
      {shadow && legs === "jump" && <ellipse cx={10} cy={70} rx={55} ry={8} fill="#000" opacity={0.12} />}
      <g transform={`translate(0 ${L.off})`}>
        {/* back leg + arm */}
        <Seg a={HIP} b={L.B[0]} c={L.B[1]} w1={40} w2={30} col={back(look.bottom)} ink={ink} />
        {shoe(L.B[1], back(look.shoe))}
        <g transform={R}>
          <Seg a={SH} b={armB[0]} c={armB[1]} w1={26} w2={21} col={back(top)} ink={ink} />
          {hand(armB[1], skinB)}
          {holdB}
          {/* neck */}
          <path d="M-9,-410 L11,-410 L13,-380 L-9,-380 Z" fill={skinB} />
          {hoodie && <path d="M-34,-396 C-46,-376 -36,-352 -14,-360 L-6,-392 Z" fill={back(top)} />}
          {/* hips + torso */}
          <ellipse cx={2} cy={-214} rx={34} ry={28} fill={front(look.bottom)} {...st} />
          <path d={TORSO} fill={front(top)} {...st} />
          <path d="M-14,-394 C-30,-382 -35,-352 -33,-322 C-31,-286 -29,-252 -29,-214 L-12,-214 C-14,-262 -16,-330 -4,-396 Z" fill="#000" opacity={0.1} />
          <path d="M14,-390 C30,-372 32,-336 29,-306" fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={6} strokeLinecap="round" />
          {shirt && <rect x={-29} y={-226} width={60} height={9} fill={tone(look.bottom, 0.6)} />}
          {gown && <path d="M-30,-300 C-44,-200 -56,-120 -54,-60 L60,-60 C56,-130 46,-220 32,-300 Z" fill={front(top)} />}
          {shirt && <path d="M2,-396 L20,-394 L12,-376 Z" fill={tone(top, 1.25)} />}
          {tie && <path d="M15,-384 L23,-384 L26,-300 L20,-290 L13,-300 Z" fill={tie} />}
          <g transform={`rotate(${tilt} 2 -398)`}>
            <path d="M-26,-430 C-26,-458 -6,-468 10,-466 C28,-464 36,-450 34,-436 C38,-432 40,-428 36,-424 C38,-414 34,-404 22,-400 C10,-396 -8,-398 -18,-408 C-24,-414 -26,-422 -26,-430 Z" fill={skin} {...st} />
            {!eye && <ellipse cx={-6} cy={-428} rx={6} ry={8} fill={skinB} />}
            <path d={HAIR[look.style]} fill={front(look.hair)} fillRule="evenodd" {...(ink ? { stroke: INKC, strokeWidth: ink * 1.4, paintOrder: "stroke" as const } : {})} />
            {eye === "shut" ? <path d="M14,-432 q7,5 14,0" fill="none" stroke={INKC} strokeWidth={3.5} strokeLinecap="round" />
              : eye ? <g><ellipse cx={22} cy={eye === "down" ? -428 : -432} rx={4.5} ry={eye === "soft" ? 4 : 6} fill={INKC} />
                <line x1={13} y1={eye === "soft" ? -444 : -446} x2={30} y2={eye === "soft" ? -448 : eye === "down" ? -441 : -447} stroke={INKC} strokeWidth={3.5} strokeLinecap="round" /></g> : null}
            {mortar && <g><path d="M-14,-462 L28,-462 L28,-448 L-14,-448 Z" fill="#1d1d22" /><path d="M-42,-466 L8,-484 L58,-466 L8,-450 Z" fill="#26262c" /><path d="M8,-470 L42,-458 L44,-430" fill="none" stroke="#d6b54a" strokeWidth={3} /></g>}
          </g>
        </g>
        {/* front leg */}
        <Seg a={HIP} b={L.F[0]} c={L.F[1]} w1={40} w2={30} col={front(look.bottom)} ink={ink} />
        <circle cx={L.F[0][0]} cy={L.F[0][1]} r={16} fill={front(look.bottom)} />
        {shoe(L.F[1], front(look.shoe))}
        <g transform={R}>
          {gown && <path d="M-20,-240 C-30,-180 -36,-110 -34,-60 L50,-60 C48,-120 40,-190 30,-240 Z" fill={front(top)} opacity={0.98} />}
          <circle cx={SH[0]} cy={SH[1] + 4} r={17} fill={front(top)} />
          <Seg a={SH} b={armF[0]} c={armF[1]} w1={26} w2={21} col={front(top)} ink={ink} />
          <path d={`M${armF[0][0]},${armF[0][1]} L${armF[0][0]},${armF[0][1]}`} stroke="#000" strokeOpacity={0.08} strokeWidth={24} strokeLinecap="round" />
          {hand(armF[1], skin)}
          {holdF}
        </g>
      </g>
    </g>
  );
};

/* ---------------- text ---------------- */
export const Caption: React.FC<{ step?: string; lines: string[]; sub?: string; y?: number; fs?: number }> = ({ step, lines, sub, y = 250, fs = 64 }) => {
  let yy = y;
  return (
    <g fontFamily={BOLD} fontWeight={800} textAnchor="middle">
      {step && <g><rect x={W / 2 - 120} y={yy - 44} width={240} height={58} rx={29} fill="#f3c454" /><text x={W / 2} y={yy - 4} fontSize={34} fill="#1d1d22" letterSpacing={4}>{step}</text></g>}
      {lines.map((t, i) => {
        if (i === 0) yy += step ? fs + 40 : 0;
        else yy += fs * 1.15;
        return <text key={i} x={W / 2} y={yy} fontSize={fs} fill="#fbf8f2" stroke="#000" strokeOpacity={0.45} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{t}</text>;
      })}
      {sub && <text x={W / 2} y={yy + 66} fontSize={38} fill="#e7e1d6" stroke="#000" strokeOpacity={0.4} strokeWidth={8} paintOrder="stroke" strokeLinejoin="round">{sub}</text>}
    </g>
  );
};

export const Bubble2: React.FC<{ x: number; y: number; w: number; lines: string[]; tail: P; fs?: number }> = ({ x, y, w, lines, tail, fs = 52 }) => {
  const h = lines.length * fs * 1.22 + 64;
  const bx = Math.min(Math.max(tail[0], x + 70), x + w - 70);
  return (
    <g>
      <rect x={x + 4} y={y + 12} width={w} height={h} rx={40} fill="#000" opacity={0.2} />
      <path d={`M${bx - 34},${y + h - 2} Q${(bx + tail[0]) / 2},${(y + h + tail[1]) / 2} ${tail[0]},${tail[1]} Q${bx + 6},${y + h + 20} ${bx + 30},${y + h - 2} Z`} fill="#fbf8f2" />
      <rect x={x} y={y} width={w} height={h} rx={40} fill="#fbf8f2" />
      {lines.map((t, i) => <text key={i} x={x + w / 2} y={y + 30 + fs + i * fs * 1.22 - 4} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={fs} fill="#22222a">{t}</text>)}
    </g>
  );
};

/** Soft light pool. */
export const Glow: React.FC<{ id: string; x: number; y: number; r: number; c: string; o: number; rx?: number }> = ({ id, x, y, r, c, o, rx }) => (
  <g>
    <defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={x} cy={y} rx={rx ?? r} ry={r} fill={`url(#${id})`} />
  </g>
);

export const Soft: React.FC<{ id: string; v?: number; seed?: number }> = ({ id, v = 0.5, seed = 4 }) => {
  const r = rng(seed);
  const d = Array.from({ length: 1400 }, () => ({ x: r() * W, y: r() * H, a: 0.02 + r() * 0.035, l: r() > 0.5 }));
  return (
    <g>
      <defs><radialGradient id={`${id}v`} cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={v} /></radialGradient></defs>
      <rect width={W} height={H} fill={`url(#${id}v)`} />
      {d.map((p, i) => <rect key={i} x={p.x} y={p.y} width={3} height={3} fill={p.l ? "#fff" : "#000"} opacity={p.a} />)}
    </g>
  );
};

export const Clock: React.FC<{ x: number; y: number; r: number; h: number; m: number; face?: string }> = ({ x, y, r, h, m, face = "#f2efe8" }) => {
  const a = (deg: number, len: number): P => [x + Math.sin((deg * Math.PI) / 180) * len, y - Math.cos((deg * Math.PI) / 180) * len];
  const hh = a((h % 12) * 30 + m * 0.5, r * 0.5), mm = a(m * 6, r * 0.78);
  return (
    <g>
      <circle cx={x} cy={y} r={r + 8} fill="#3a3a40" /><circle cx={x} cy={y} r={r} fill={face} />
      {Array.from({ length: 12 }).map((_, i) => { const p = a(i * 30, r * 0.86), q = a(i * 30, r * 0.96); return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#3a3a40" strokeWidth={4} />; })}
      <line x1={x} y1={y} x2={hh[0]} y2={hh[1]} stroke="#2a2a30" strokeWidth={8} strokeLinecap="round" />
      <line x1={x} y1={y} x2={mm[0]} y2={mm[1]} stroke="#2a2a30" strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={y} r={6} fill="#c0392b" />
    </g>
  );
};

/** Walk cycle legs (phase in radians) + matching arm swing. */
export function walk(ph: number, stride = 1): { legs: LegSet; armB: Arm; armF: Arm } {
  const leg = (q: number): [P, P] => {
    const a = Math.sin(q) * 0.42 * stride;
    const knee: P = [Math.sin(a) * 108, -212 + Math.cos(a) * 108];
    const bend = Math.max(0, Math.cos(q)) * 0.55;
    const sa = a - bend;
    return [knee, [knee[0] + Math.sin(sa) * 108, knee[1] + Math.cos(sa) * 108]];
  };
  const F = leg(ph), B = leg(ph + Math.PI);
  const low = Math.max(F[1][1], B[1][1]);
  const arm = (q: number): Arm => { const a = -Math.sin(q) * 0.35 * stride; return [[Math.sin(a) * 84, -372 + Math.cos(a) * 84], [Math.sin(a * 1.4) * 164 + 6, -372 + Math.cos(a * 1.4) * 164]]; };
  return { legs: { B, F, off: -low }, armF: arm(ph), armB: arm(ph + Math.PI) };
}

/* ---------------- motion helpers ---------------- */
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (t: number) => { const c = clamp01(t); return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lp = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const la = (a: Arm, b: Arm, t: number): Arm => [lp(a[0], b[0], t), lp(a[1], b[1], t)];
/** 0 before t0, 1 after t1 (eased), in frames. */
export const win = (f: number, t0: number, t1: number) => ease((f - t0) / Math.max(1, t1 - t0));

/** Current clip time. Stills use the defaults (end pose). */
export const ClipCtx = React.createContext<{ f: number; d: number; still: boolean }>({ f: 1000, d: 1000, still: true });
export const useClip = () => React.useContext(ClipCtx);
```

## engine/quiet/motion.ts
_Motion kit: 60 fps timing, spring presets, breath/blink_

```ts
// Unsaid Stories motion kit (owner request 2026-12-14: "smoothness upgrade").
// Scenes are still AUTHORED in 30 fps units (f = 0..N, beats via beatF); the video RENDERS at 60 fps and feeds
// half-frames (f = frame / 2), so every pose, camera move and prop gets real in-between frames.
import React from "react";
import { Easing, spring } from "remotion";

export const OUT_FPS = 60;            // render rate of the Shorts composition
export const AUTHOR_FPS = 30;         // unit used for every frame number written in a scene
export const K = OUT_FPS / AUTHOR_FPS;
/** Author-frame time (may be fractional) for a rendered frame. */
export const authorF = (frame: number) => frame / K;
/** Seconds -> author frames, snapped to the 60 fps grid (beat cuts land within 1/60 s). */
export const secF = (t: number) => Math.round(t * OUT_FPS) / K;

/** The owner's spring: settles with a small, natural overshoot (~2%). */
export const SPRING = { damping: 16, stiffness: 120, mass: 0.85 };
/** 0 -> 1 spring that starts at author frame a and settles by b. Use for limbs, props and entrances (not for fades). */
export const sp = (f: number, a: number, b: number) =>
  f <= a ? 0 : spring({ frame: Math.round((f - a) * K), fps: OUT_FPS, config: SPRING, durationInFrames: Math.max(2, Math.round((b - a) * K)) });
/** Like sp, but with a small pull-back first (anticipation) over `pre` author frames before a: dips to -k, then springs to 1. */
export const antic = (f: number, a: number, b: number, k = 0.12, pre = 4) =>
  f < a - pre ? 0 : f < a ? -k * Math.sin((Math.PI / 2) * ((f - (a - pre)) / pre)) : (() => { const v = sp(f, a, b); return -k * (1 - v) + v; })();
/** Staggered part i of a multi-part action (torso 0 -> head 1 -> arm 2), 2 author frames (4 rendered) apart. */
export const stag = (f: number, a: number, b: number, i: number, gap = 2) => sp(f, a + i * gap, b + i * gap);
/** Camera ease for slow zooms and drifts. */
export const camEase = Easing.bezier(0.25, 0.1, 0.25, 1.0);

/** Idle life for Stick figures. Off unless a video turns it on (finished videos stay exactly as rendered). */
export const LifeCtx = React.createContext<{ on: boolean; f: number }>({ on: false, f: 0 });
const BREATH_P = 105;                 // author frames per breath (~3.5 s)
const BLINK_P = 55;                   // author frames between blinks (110 rendered frames)
/** Per-figure seed from its position so crowds don't breathe or blink in sync. */
export const seedOf = (x: number, y: number) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
/** Breath 0..1..0 (smooth sine). */
export const breath = (f: number, seed: number) => 0.5 - 0.5 * Math.cos(((f / BREATH_P) + seed) * Math.PI * 2);
/** Eye closure 0..1: a 4-rendered-frame blink (open, half, shut, half) every ~110 rendered frames, period varies per figure. */
export const blink = (f: number, seed: number) => {
  const P = BLINK_P + Math.round(seed * 14) - 7;
  const p = (((f + seed * 97) % P) + P) % P;
  return p < 2 ? 1 - Math.abs(p - 1) : 0;
};
```

## engine/quiet/day04-cast.tsx
_Run cycle (runCycle with effort, footRoll)_

```tsx
// Day 4 ("FAST") cast on Day 1's Stick figure.
// The runner = white hero, BLUE shoes (the only colour on him), in five builds from heavy (DAY 1) to lean (DAY 1,095).
// Everyone else is gray: the two spectators (the hook), crowd extras, a volunteer, kids on bikes, club runners.
import React from "react";
import { AbsoluteFill } from "remotion";
import { BOLD } from "./kit";
import { Look, walk } from "./people";
import { Stick } from "./day01-cast";
import { BLUE } from "./day04-sets";
import { KidBike, Pant } from "./day04-props";

type Pt = [number, number];
type Arm = [Pt, Pt];
export const RUNNER: Look = { skin: "#ffffff", hair: "#8c939a", style: "short", top: "#ffffff", bottom: "#e4e7ea", shoe: BLUE };
export const RUNNER_SWEATS: Look = { ...RUNNER, bottom: "#cfd3d7" };
export const SPEC_A: Look = { skin: "#b8bdc2", hair: "#3a3f45", style: "short", top: "#6b7178", bottom: "#4a4f55", shoe: "#8d939a" };
export const SPEC_B: Look = { skin: "#a9aeb3", hair: "#5c6268", style: "messy", top: "#4f565d", bottom: "#3a3f45", shoe: "#7a8086" };
export const VOLUNTEER: Look = { skin: "#9aa0a6", hair: "#4a4f55", style: "short", top: "#7d858c", bottom: "#3f454b", shoe: "#6b7178" };
export const KID: Look = { skin: "#b0b5ba", hair: "#3a3f45", style: "messy", top: "#6b7178", bottom: "#4a4f55", shoe: "#7a8086" };
export const KID2: Look = { skin: "#a3a9ae", hair: "#5c6268", style: "short", top: "#5c6268", bottom: "#3f454b", shoe: "#6b7178" };
export const CLUB: Look[] = [
  { skin: "#a3a9ae", hair: "#4a4f55", style: "short", top: "#6b7178", bottom: "#3f454b", shoe: "#7a8086" },
  { skin: "#9aa0a6", hair: "#6b7178", style: "messy", top: "#5c6268", bottom: "#33383d", shoe: "#6b7178" },
];
export const CROWD: Look[] = [
  { skin: "#9aa0a6", hair: "#4a4f55", style: "short", top: "#5c6268", bottom: "#3f454b", shoe: "#6b7178" },
  { skin: "#a3a9ae", hair: "#6b7178", style: "messy", top: "#6b7178", bottom: "#4a4f55", shoe: "#7a8086" },
  { skin: "#8f969c", hair: "#3a3f45", style: "short", top: "#4a5057", bottom: "#33383d", shoe: "#5c6268" },
];
/** Volunteer vest (light gray, STAFF) drawn over the torso. Pass as holdB-free overlay via `holdF`? No: draw it in the scene behind the front arm. */
/** The five builds across the montage: belly + clothes per stage. */
export type Build = { belly: number; shorts: boolean; tee: boolean; look: Look };
export const BUILDS: Build[] = [
  { belly: 1.0, shorts: false, tee: true, look: RUNNER_SWEATS },    // DAY 1-34
  { belly: 0.75, shorts: false, tee: true, look: RUNNER_SWEATS },   // DAY 70-181
  { belly: 0.5, shorts: true, tee: true, look: RUNNER },            // DAY 300-420
  { belly: 0.25, shorts: true, tee: true, look: RUNNER },           // DAY 600-900
  { belly: 0, shorts: true, tee: true, look: RUNNER },              // DAY 1,000+
];
/** Running pose. ph = phase (radians), effort 0 (easy jog) .. 1 (sprint). Arms bent ~90 degrees, swinging opposite the legs. */
export function run(ph: number, effort = 0.6): { legs: ReturnType<typeof walk>["legs"]; armF: Arm; armB: Arm } {
  const w = walk(ph, 1.1 + 0.6 * effort);
  const arm = (q: number): Arm => {
    const a = Math.sin(q) * (0.5 + 0.4 * effort);
    const e: Pt = [-Math.sin(a) * 70, -368 + Math.cos(a) * 70];
    const fa = a - 1.5;
    return [e, [e[0] - Math.sin(fa) * 74, e[1] + Math.cos(fa) * 74]];
  };
  return { legs: w.legs, armF: arm(ph + Math.PI), armB: arm(ph) };
}
/** The runner. build 0..4; pass pose props as for Stick. */
export const Runner: React.FC<Omit<React.ComponentProps<typeof Stick>, "look"> & { build?: number; shoe?: string }> = ({ build = 4, shoe, ...p }) => {
  const B = BUILDS[Math.max(0, Math.min(4, build))];
  return <Stick look={shoe ? { ...B.look, shoe } : B.look} belly={B.belly} shorts={B.shorts} tee={B.tee} {...p} />;
};
const CROSS: { armF: Arm; armB: Arm } = { armF: [[30, -296], [-14, -318]], armB: [[-26, -298], [22, -326]] };
const POINT: Arm = [[46, -380], [118, -404]];
const CLAP = (k: number): { armF: Arm; armB: Arm } => ({ armF: [[40, -300], [52 - 8 * k, -360]], armB: [[30, -302], [58 + 8 * k, -364]] });

/* ---------- cast sheet ---------- */
export const D4CS_W = 2780, D4CS_H = 1820;
export const Day04CastSheet: React.FC = () => {
  const cell = (col: number, row: number, label: string, el: React.ReactNode, sub?: string) => {
    const x = 30 + col * 340, y = 90 + row * 880;
    return (
      <g key={`${col}-${row}`}>
        <rect x={x} y={y} width={310} height={700} rx={16} fill="#2a2e33" />
        <g transform={`translate(${x + 155} ${y + 650})`}>{el}</g>
        <text x={x + 155} y={y + 744} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={24} fill="#ddd">{label}</text>
        {sub && <text x={x + 155} y={y + 776} textAnchor="middle" fontFamily={BOLD} fontWeight={600} fontSize={19} fill="#999">{sub}</text>}
      </g>
    );
  };
  const r = run(1.2, 0.6);
  const rFast = run(1.2, 1);
  return (
    <AbsoluteFill style={{ background: "#141418" }}>
      <svg viewBox={`0 0 ${D4CS_W} ${D4CS_H}`} width="100%" height="100%">
        <text x={30} y={56} fontFamily={BOLD} fontWeight={800} fontSize={36} fill="#eee">Day 4 · FAST · Step 3 · the cast (runner in 5 builds, blue shoes = the only colour)</text>
        {cell(0, 0, "DAY 1 · heavy", <g><Runner build={0} x={-10} y={0} s={1.15} eye="down" brow={1} /></g>, "sweatpants, new blue shoes")}
        {cell(1, 0, "DAY 1 · out of breath", <g><Runner build={0} x={-30} y={0} s={1.15} lean={24} eye="shut" brow={1} armF={[[40, -300], [70, -232]]} armB={[[30, -300], [56, -228]]} /><Pant x={92} y={-470} s={1.0} k={1} /></g>, "hands on knees (lamp post)")}
        {cell(2, 0, "DAY 70–181", <Runner build={1} x={-10} y={0} s={1.15} legsCustom={r.legs} armF={r.armF} armB={r.armB} lean={8} brow={-0.6} />, "build 2 · running")}
        {cell(3, 0, "DAY 300–420", <Runner build={2} x={-10} y={0} s={1.15} legsCustom={r.legs} armF={r.armF} armB={r.armB} lean={8} brow={-0.6} />, "build 3 · shorts + tee")}
        {cell(4, 0, "DAY 600–900", <Runner build={3} x={-10} y={0} s={1.15} legsCustom={r.legs} armF={r.armF} armB={r.armB} lean={9} brow={-0.8} />, "build 4")}
        {cell(5, 0, "DAY 1,095 · race day", <Runner build={4} x={-10} y={0} s={1.15} legsCustom={rFast.legs} armF={rFast.armF} armB={rFast.armB} lean={10} brow={-1} bib="1095" />, "lean · bib 1095 · sprint")}
        {cell(6, 0, "the finish · arms up", <Runner build={4} x={-10} y={0} s={1.15} bib="1095" eye="shut" tilt={-12} armF={[[56, -424], [100, -496]]} armB={[[-40, -432], [-62, -508]]} />, "breaks the tape")}
        {cell(7, 0, "side by side", <g><Runner build={0} x={-70} y={0} s={0.95} /><Runner build={4} x={70} y={0} s={0.95} bib="1095" /></g>, "DAY 1 vs DAY 1,095")}
        {cell(0, 1, "Spectator A", <Stick x={-30} y={0} s={1.15} look={SPEC_A} eye="open" armF={POINT} />, "\"LOOK AT HIM GO.\" · points")}
        {cell(1, 1, "Spectator B", <Stick x={-10} y={0} s={1.15} look={SPEC_B} eye="soft" tilt={-6} {...CROSS} />, "\"BORN FAST.\" · arms crossed")}
        {cell(2, 1, "Spectator B · end", <Stick x={-10} y={0} s={1.15} look={SPEC_B} eye="open" brow={1} {...CLAP(0.5)} />, "slowly starts to clap")}
        {cell(3, 1, "crowd extras", <g>{CROWD.map((L, i) => <Stick key={i} x={-80 + i * 80} y={0} s={0.8} look={L} dim={0.92} eye={i === 1 ? "soft" : "open"} flip={i === 2} />)}</g>)}
        {cell(4, 1, "volunteer (5K)", <g><Stick x={-10} y={0} s={1.1} look={VOLUNTEER} eye="soft" armF={[[50, -320], [110, -330]]} armB={[[40, -322], [100, -340]]} /></g>, "folding the banner")}
        {cell(5, 1, "kids on bikes", <g><KidBike x={0} y={0} s={1.05} f={3} /><Stick x={-28} y={-63} s={0.55} look={KID} legs="sit" eye="open" tilt={-6} lean={14} armF={[[66, -300], [134, -250]]} armB={[[60, -300], [128, -254]]} /></g>, "pass him easily")}
        {cell(6, 1, "running club", <g>{CLUB.map((L, i) => { const q = run(0.4 + i * 1.7, 0.5); return <Stick key={i} x={-60 + i * 110} y={0} s={0.85} look={L} shorts tee dim={0.92} legsCustom={q.legs} armF={q.armF} armB={q.armB} lean={8} />; })}</g>, "he leads them (DAY 750)")}
      </svg>
    </AbsoluteFill>
  );
};
/** Faces close: the expressions that carry the story. */
export const D4CF_W = 1640, D4CF_H = 460;
export const Day04CastFaces: React.FC = () => {
  const face = (i: number, label: string, el: React.ReactNode) => (
    <g key={i}>
      <rect x={20 + i * 320} y={20} width={300} height={360} rx={14} fill="#2a2e33" />
      <svg x={20 + i * 320} y={20} width={300} height={360} viewBox="-150 -560 300 360">{el}</svg>
      <text x={170 + i * 320} y={420} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={22} fill="#ddd">{label}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "#141418" }}>
      <svg viewBox={`0 0 ${D4CF_W} ${D4CF_H}`} width="100%" height="100%">
        {face(0, "DAY 1 · tired", <Runner build={0} x={-20} y={0} eye="down" brow={1} />)}
        {face(1, "out of breath", <g><Runner build={0} x={-20} y={0} eye="shut" brow={1} /><Pant x={-16} y={-440} k={1} /></g>)}
        {face(2, "race day · focused", <Runner build={4} x={-20} y={0} brow={-1} bib="1095" />)}
        {face(3, "Spectator B · \"born fast\"", <Stick x={-20} y={0} look={SPEC_B} eye="soft" tilt={-6} {...CROSS} />)}
        {face(4, "Spectator B · claps", <Stick x={-20} y={0} look={SPEC_B} eye="open" brow={1} {...CLAP(0.5)} />)}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- real run cycle (owner 2026-12-14: "he looks like he is dragging") ----------
   Side-view sprint/run built from the classic run poses, per leg (t = 0..1 of one full cycle):
   contact (foot lands ahead) -> down (knee absorbs, body lowest) -> toe-off (leg long behind) ->
   flight (both feet off the ground, body highest) -> heel kick (heel up under the hip) -> knee drive -> reach.
   The other leg runs half a cycle later. Smooth periodic Hermite in-betweens, so 60 fps stays fluid. */
type RunKey = [number, number, number];            // [t, thigh angle (deg, + = forward), knee bend (deg)]
const RUN_KEYS: RunKey[] = [
  [0.0, 28, 10],    // contact
  [0.12, 12, 45],   // down
  [0.25, -24, 4],   // toe-off
  [0.38, -32, 66],  // flight, heel rising
  [0.52, -6, 126],  // heel kick under the hip
  [0.7, 44, 108],   // knee drive
  [0.86, 46, 40],   // reach, shin swings out
];
const herm = (keys: RunKey[], t: number, j: 1 | 2) => {
  const n = keys.length, u = ((t % 1) + 1) % 1;
  let i = n - 1;
  for (let q = 0; q < n; q++) if (keys[q][0] <= u) i = q;
  const at = (q: number) => { const m = ((q % n) + n) % n, wrap = Math.floor(q / n); return [keys[m][0] + wrap, keys[m][j]]; };
  const [t0, p0] = at(i), [t1, p1] = at(i + 1), [tm, pm] = at(i - 1), [t2, p2] = at(i + 2);
  const m0 = (p1 - pm) / (t1 - tm), m1 = (p2 - p0) / (t2 - t0), h = t1 - t0, s = (u - t0) / h;
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * h * m0 + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * h * m1;
};
const rad = (d: number) => (d * Math.PI) / 180;
const runLeg = (t: number, e = 1): [Pt, Pt] => {
  const th = rad(herm(RUN_KEYS, t, 1) * (0.5 + 0.5 * e)), be = rad(herm(RUN_KEYS, t, 2) * (0.55 + 0.45 * e));
  const knee: Pt = [Math.sin(th) * 108, -214 + Math.cos(th) * 108];
  return [knee, [knee[0] + Math.sin(th - be) * 108, knee[1] + Math.cos(th - be) * 108]];
};
/** Ground covered per cycle (body units): the planted foot travels this far back between contact and toe-off, x4. */
export const RUN_STRIDE = 745;
/** Ground covered per cycle at a given effort (a heavy jog takes shorter steps). */
export const runStride = (effort = 1) => RUN_STRIDE * (0.5 + 0.5 * effort);
/** Run pose at cycle position t (0..1, no wrap needed). effort 1 = race pace, ~0.3 = heavy DAY 1 jog (short steps, low knees,
 *  little flight). Returns legs (with body bob), pumping arms and lean. */
export function runCycle(t: number, effort = 1): { legs: ReturnType<typeof walk>["legs"]; armF: Arm; armB: Arm; lean: number } {
  const F = runLeg(t, effort), B = runLeg(t + 0.5, effort);
  // body: lowest just after each landing, highest in the flight phase; feet never sink below the ground
  const want = 12 + (2 + 6 * effort) * Math.cos(4 * Math.PI * (t - 0.12));
  const off = Math.min(want, -F[1][1], -B[1][1]);
  // arms: bent ~90 deg, each swings opposite its leg, a bit more bend on the forward swing
  const arm = (legT: number): Arm => {
    const a = -(herm(RUN_KEYS, legT, 1) - 7) * (0.45 + 0.6 * effort);
    const e: Pt = [Math.sin(rad(a)) * 80, -368 + Math.cos(rad(a)) * 80];
    const fa = rad(a + 82 + 0.25 * a);
    return [e, [e[0] + Math.sin(fa) * 74, e[1] + Math.cos(fa) * 74]];
  };
  const lean = 5 + 4 * effort + 2 * Math.cos(4 * Math.PI * (t - 0.2));
  return { legs: { F, B, off }, armF: arm(t + 0.5), armB: arm(t), lean };
}
/** Check sheet: one run cycle as 8 poses on a ground line. */
export const D4RT_W = 2400, D4RT_H = 760;
export const Day04RunTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#2a2e33" }}>
    <svg viewBox={`0 0 ${D4RT_W} ${D4RT_H}`} width="100%" height="100%">
      <line x1={0} y1={660} x2={D4RT_W} y2={660} stroke="#8d939a" strokeWidth={4} />
      {Array.from({ length: 8 }).map((_, i) => { const t = i / 8, r = runCycle(t); return (
        <g key={i}>
          <Runner build={4} x={150 + i * 300} y={660} s={1.1} footRoll legsCustom={r.legs} armF={r.armF} armB={r.armB} lean={r.lean} brow={-1} bib="1095" />
          <text x={150 + i * 300} y={720} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={26} fill="#ddd">{["contact", "down", "push", "toe-off", "flight", "heel kick", "knee drive", "reach"][i]}</text>
        </g>); })}
    </svg>
  </AbsoluteFill>
);
```

## engine/quiet/day05-cast.tsx
_Day 5 cast: looks, SITFLOOR pose, FriendCarry (fireman's carry), CARRY_ARM_

```tsx
// Day 5 ("SCARS") cast on Day 1's Stick figure.
// Grandpa = the white hero at four ages (boy 1956, young worker 1971, father 1979-95, old man now). His LEFT/front hand
// carries the burn from 1971 on (scar prop on Stick). Everyone else is gray.
import React from "react";
import { AbsoluteFill } from "remotion";
import { BOLD } from "./kit";
import { Look, walk } from "./people";
import { Stick } from "./day01-cast";
import { runCycle } from "./day04-cast";
import { Newborn, Bundle, Bouquet, FamilyPhoto, HandSmoke, Phone, Umbrella } from "./day05-props";

type Pt = [number, number];
type Arm = [Pt, Pt];
const HERO = { skin: "#ffffff", top: "#ffffff", bottom: "#e4e7ea", shoe: "#c4c9ce" };
/** Grandpa at four ages. */
export const GP_BOY: Look = { ...HERO, hair: "#8c939a", style: "messy" };                       // 1956, age 10 (draw at s ~0.68)
export const GP_YOUNG: Look = { ...HERO, hair: "#8c939a", style: "short", bottom: "#d4d8dc" };   // 1971, worker (cap)
export const GP_FATHER: Look = { ...HERO, hair: "#9aa0a6", style: "short" };                     // 1979-1995
export const GP_OLD: Look = { ...HERO, hair: "#d4d8dc", style: "grey", top: "#e8eaec" };         // now (cardigan, glasses)
/** The gray world. */
export const TEEN: Look = { skin: "#b0b5ba", hair: "#3a3f45", style: "messy", top: "#5c6268", bottom: "#3f454b", shoe: "#8d939a" };
export const MOTHER56: Look = { skin: "#a9aeb3", hair: "#4a4f55", style: "short", top: "#6b7178", bottom: "#4a4f55", shoe: "#5c6268" };
export const WIFE: Look = { skin: "#b8bdc2", hair: "#4a4f55", style: "short", top: "#7a828a", bottom: "#5c6268", shoe: "#6b7178" };
export const WIFE_OLD: Look = { ...WIFE, hair: "#c4c9ce" };
export const DAUGHTER: Look = { skin: "#b8bdc2", hair: "#3a3f45", style: "short", top: "#c9cdd1", bottom: "#c9cdd1", shoe: "#c9cdd1" };
export const KIDGIRL: Look = { skin: "#b8bdc2", hair: "#3a3f45", style: "short", top: "#8d939a", bottom: "#6b7178", shoe: "#7a8086" };
export const FRIEND: Look = { skin: "#9aa0a6", hair: "#3a3f45", style: "short", top: "#5c6268", bottom: "#3f454b", shoe: "#6b7178" };
export const WORKERS: Look[] = [
  { skin: "#a3a9ae", hair: "#4a4f55", style: "short", top: "#6b7178", bottom: "#3f454b", shoe: "#5c6268" },
  { skin: "#9aa0a6", hair: "#6b7178", style: "messy", top: "#5c6268", bottom: "#33383d", shoe: "#6b7178" },
  { skin: "#8f969c", hair: "#3a3f45", style: "short", top: "#4a5057", bottom: "#33383d", shoe: "#5c6268" },
];
/** Long hair path for the women (behind the head, to the shoulders). */
export const HAIR_LONG = "M-44,-436 C-48,-482 -12,-494 18,-488 C40,-484 52,-470 50,-458 C34,-468 12,-470 -2,-464 C-18,-456 -28,-440 -30,-410 C-32,-392 -36,-380 -44,-372 C-52,-392 -50,-414 -44,-436 Z";

/** Old Grandpa: cardigan, glasses, a slight stoop. Pass Stick pose props. */
export const Grandpa: React.FC<Omit<React.ComponentProps<typeof Stick>, "look"> & { stoop?: number }> = ({ stoop = 6, lean = 0, ...p }) => (
  <Stick look={GP_OLD} cardigan glasses scar={1} lean={lean + stoop} {...p} />
);

/* ---------- poses ---------- */
const CARRY_SHOULDER: { armF: Arm; armB: Arm } = { armF: [[30, -350], [40, -420]], armB: [[-20, -360], [-10, -430]] };
const HOLD_UP: { armF: Arm; armB: Arm } = { armF: [[40, -420], [56, -500]], armB: [[20, -424], [36, -504]] };
const HUG: { armF: Arm; armB: Arm } = { armF: [[56, -330], [96, -350]], armB: [[50, -338], [92, -362]] };
const LOOK_HAND: Arm = [[46, -320], [72, -380]];
/** Sitting on the floor, knees up: hips on the ground, feet flat in front. */
export const SITFLOOR = { B: [[70, -300], [136, -190]] as [Pt, Pt], F: [[82, -304], [150, -192]] as [Pt, Pt], off: 190 };

/** Fireman's carry: the friend lies across the carrier's shoulders, belly on the shoulder, head and arms hanging down
 *  behind, legs hanging down in front. Draw it as the carrier's holdB (carrier local units): it sits behind his head
 *  and his front arm, which hooks over the friend's legs (use CARRY_ARM). */
export const FriendCarry: React.FC<{ droop?: number }> = ({ droop = 1 }) => (
  <g transform="translate(-6 -404) rotate(-90)">
    <Stick x={0} y={214} look={FRIEND} eye="shut" lean={-38 * droop} tilt={-30 * droop} footRoll
      legsCustom={{ F: [[6, -104], [-92, -96]], B: [[-2, -110], [-100, -106]], off: 0 }}
      armF={[[-70, -400], [-140, -436]]} armB={[[-74, -392], [-146, -420]]} />
  </g>
);
/** The carrier's front arm hooked over the friend's thighs, hand holding them on. */
export const CARRY_ARM: [[number, number], [number, number]] = [[62, -352], [86, -414]];

/* ---------- cast sheet ---------- */
export const D5CS_W = 2780, D5CS_H = 1820;
export const Day05CastSheet: React.FC = () => {
  const cell = (col: number, row: number, label: string, el: React.ReactNode, sub?: string) => {
    const x = 30 + col * 340, y = 90 + row * 880;
    return (
      <g key={`${col}-${row}`}>
        <rect x={x} y={y} width={310} height={700} rx={16} fill="#2a2e33" />
        <g transform={`translate(${x + 155} ${y + 650})`}>{el}</g>
        <text x={x + 155} y={y + 744} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={24} fill="#ddd">{label}</text>
        {sub && <text x={x + 155} y={y + 776} textAnchor="middle" fontFamily={BOLD} fontWeight={600} fontSize={19} fill="#999">{sub}</text>}
      </g>
    );
  };
  const w = walk(1.1, 1.0);
  const r = runCycle(0.3, 0.9);
  return (
    <AbsoluteFill style={{ background: "#141418" }}>
      <svg viewBox={`0 0 ${D5CS_W} ${D5CS_H}`} width="100%" height="100%">
        <text x={30} y={56} fontFamily={BOLD} fontWeight={800} fontSize={36} fill="#eee">Day 5 · SCARS · Step 3 · the cast (Grandpa = white hero at 4 ages · everyone else gray)</text>
        {/* row 1: Grandpa through the years */}
        {cell(0, 0, "NOW · Grandpa", <Grandpa x={-30} y={0} s={1.15} eye="soft" brow={0.4} />, "cardigan, glasses, scarred hand")}
        {cell(1, 0, "NOW · sits on the floor", <Grandpa x={-90} y={0} s={1.05} stoop={4} legsCustom={SITFLOOR} eye="soft" armF={[[50, -300], [96, -250]]} />, "the reply")}
        {cell(2, 0, "1956 · the boy (10)", <g><Stick x={-20} y={0} s={0.72} look={GP_BOY} eye="wide" brow={1} armF={[[50, -320], [100, -300]]} /></g>, "grabs his mother in the river")}
        {cell(3, 0, "1971 · young worker", <Stick x={-10} y={0} s={1.15} look={GP_YOUNG} cap legsCustom={r.legs} armF={r.armF} armB={r.armB} lean={r.lean} brow={-1} />, "runs back into the fire")}
        {cell(4, 0, "1971 · carries his friend", <Stick x={0} y={0} s={1.0} look={GP_YOUNG} cap lean={14} eye="down" brow={1} legsCustom={w.legs} armF={CARRY_ARM} armB={[[-6, -330], [10, -280]]} holdB={<FriendCarry />} />, "over his shoulder")}
        {cell(5, 0, "1971 · the burn", <g><Stick x={-20} y={0} s={1.1} look={GP_YOUNG} cap lean={20} eye="wide" brow={1} armF={LOOK_HAND} scar={2} holdF={<HandSmoke x={LOOK_HAND[1][0]} y={LOOK_HAND[1][1] - 12} s={0.45} f={12} />} /></g>, "looks at his smoking hand")}
        {cell(6, 0, "1979 · father, flood", <Stick x={-20} y={0} s={1.15} look={GP_FATHER} eye="wide" brow={1} scar={1} {...HOLD_UP} holdF={<Newborn x={50} y={-530} s={0.42} />} />, "lifts the baby above the water")}
        {cell(7, 0, "1980 · bandaged hand", <Stick x={-10} y={0} s={1.15} look={GP_FATHER} eye="down" brow={0.6} wrap armF={[[20, -300], [30, -226]]} />, "work queue in the snow")}
        {/* row 2: the gray world */}
        {cell(0, 1, "the teen (now)", <Stick x={-80} y={0} s={1.15} look={TEEN} hood legsCustom={SITFLOOR} eye="down" brow={1} armF={[[50, -300], [90, -250]]} holdF={<Phone x={96} y={-262} s={0.5} r={-20} />} />, "\"YOUR LIFE WAS EASY.\"")}
        {cell(1, 1, "1956 · his mother", <Stick x={-10} y={0} s={1.1} look={MOTHER56} shawl="#5c6268" skirt="#5c6268" eye="soft" brow={1} armB={[[-20, -300], [-30, -230]]} holdB={<Bundle x={-34} y={-200} s={0.55} />} />, "shawl, the bundle")}
        {cell(2, 1, "mother + boy · the hug", <g><Stick x={40} y={0} s={1.05} flip look={MOTHER56} shawl="#5c6268" skirt="#5c6268" eye="shut" brow={1} lean={-10} {...HUG} /><Stick x={-40} y={0} s={0.72} look={GP_BOY} eye="soft" tilt={-8} /></g>, "on the far bank")}
        {cell(3, 1, "1971 · his friend", <Stick x={-10} y={0} s={1.15} look={FRIEND} cap eye="soft" />, "the man he carries out")}
        {cell(4, 1, "1979 · his wife", <Stick x={-10} y={0} s={1.15} look={WIFE} hairD={HAIR_LONG} skirt="#6b7178" eye="soft" brow={1} />, "flood · roof")}
        {cell(5, 1, "1995 · daughter, bride", <g><Stick x={40} y={0} s={1.0} look={DAUGHTER} hairD={HAIR_LONG} veil skirt="#d8dcdf" eye="soft" holdF={<Bouquet x={28} y={-220} s={0.7} />} armF={[[40, -300], [26, -226]]} /><Stick x={-60} y={0} s={1.05} look={GP_FATHER} eye="soft" brow={1} armF={[[40, -300], [80, -270]]} scar={1} /></g>, "he walks her down the aisle")}
        {cell(6, 1, "2009 · alone at the grave", <Stick x={-20} y={0} s={1.15} look={{ ...GP_OLD, top: "#3a3f45", bottom: "#2a2e33", shoe: "#2a2e33" }} eye="down" brow={1} lean={8} armF={[[30, -300], [20, -340]]} holdF={<Umbrella x={20} y={-340} s={0.55} />} />, "black coat, umbrella")}
        {cell(7, 1, "workers · extras", <g>{WORKERS.map((L, i) => <Stick key={i} x={-80 + i * 80} y={0} s={0.8} look={L} cap={i !== 1} dim={0.92} eye={i === 1 ? "soft" : "open"} flip={i === 2} />)}</g>, "fire, queue, gate")}
      </svg>
    </AbsoluteFill>
  );
};
/** Faces close: the expressions that carry the story. */
export const D5CF_W = 1960, D5CF_H = 460;
export const Day05CastFaces: React.FC = () => {
  const face = (i: number, label: string, el: React.ReactNode) => (
    <g key={i}>
      <rect x={20 + i * 320} y={20} width={300} height={360} rx={14} fill="#2a2e33" />
      <svg x={20 + i * 320} y={20} width={300} height={360} viewBox="-150 -560 300 360">{el}</svg>
      <text x={170 + i * 320} y={420} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={22} fill="#ddd">{label}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "#141418" }}>
      <svg viewBox={`0 0 ${D5CF_W} ${D5CF_H}`} width="100%" height="100%">
        {face(0, "Grandpa · hears it", <Grandpa x={-20} y={0} eye="soft" brow={0.4} stoop={0} />)}
        {face(1, "Grandpa · gentle", <Grandpa x={-20} y={0} eye="shut" stoop={0} />)}
        {face(2, "teen · hurt", <Stick x={-20} y={0} look={TEEN} hood eye="down" brow={1} tear={0.4} />)}
        {face(3, "teen · sees the scar", <Stick x={-20} y={0} look={TEEN} hood eye="wide" brow={1} />)}
        {face(4, "1971 · resolve", <Stick x={-20} y={0} look={GP_YOUNG} cap brow={-1} />)}
        {face(5, "1979 · dawn, the photo", <Stick x={-20} y={0} look={GP_FATHER} eye="down" brow={1} tear={0.5} />)}
      </svg>
    </AbsoluteFill>
  );
};
export const _d5c = { FamilyPhoto, KIDGIRL, WIFE_OLD };
```

## engine/quiet/day05.tsx
_Scene file: Day 5 SCARS (pose helpers elb/armTo/toL/toW/reach, seat/KNEEL/STAND/lerpLegs; RiverA, RiverGrab, RiverB, FireA, FireB, FireC, FireHand, flood, montage, reply; camera, shot table, video)_

```tsx
// Emotional Shorts · Day 5 ("SCARS") · shots. Pack: D:\shorts\Day05_Scars\1_script\Day05_Scars_ProductionPack.md
// PLACEHOLDER TIMING (38 s). The owner will give the Skyfall lyric moments later; every shot's t0/t1 is in seconds in
// DAY05 below, so re-timing = editing that table only. Authored in 30 fps units, rendered at 60 fps (motion.ts).
import React from "react";
import { AbsoluteFill, Audio, spring, staticFile, useCurrentFrame } from "remotion";
import { BOLD, W, H } from "./kit";
import { INKC } from "./day01-sets";
import { Stick } from "./day01-cast";
import { ClipCtx, useClip, win, clamp01, ease, lerp, walk } from "./people";
import type { LegSet } from "./people";
import { Bubble, Defs, Plate } from "./day01";
import { LifeCtx, OUT_FPS, authorF, camEase, secF } from "./motion";
import { runCycle } from "./day04-cast";
import { F_STR, SetRunStreet } from "./day04-sets";
import { ARM_X, F_LIV, SOFA_X, SetFactoryStreet } from "./shelf-years-sets";
import { BANK_Y, BED_TOP, F_CEM, F_CHURCH, F_FAC5, F_FROOM, F_HROOM, F_MUD, FAC_GATE5, FIRE, GRAVE_X, RIVER_Y, ROOF_Y, SetCemetery, SetChurch, SetFactoryFire, SetFloodRoof, SetFloodRoom, SetHospitalRoom, SetHouseBuild, SetLivingNow, SetMudDawn, SetRiver, Water, floodY } from "./day05-sets";
import { BurnHandClose, Newborn, Bouquet, Brick, EasyCaption, FamilyPhoto, HandSmoke, JobsSign, Phone, ScarHands, SleepCar, Trowel, Umbrella } from "./day05-props";
import { DAUGHTER, FRIEND, CARRY_ARM, FriendCarry, GP_BOY, GP_FATHER, GP_OLD, GP_YOUNG, HAIR_LONG, MOTHER56, SITFLOOR, TEEN, WIFE, WIFE_OLD, WORKERS } from "./day05-cast";

/* ---------- posing helpers (same maths as Day 4) ---------- */
type Pt = [number, number];
type Arm = [Pt, Pt];
const elb = (h: Pt, k = 1): Pt => {
  const S: Pt = [0, -368], dx = h[0] - S[0], dy = h[1] - S[1], L = Math.hypot(dx, dy) || 1;
  const b = Math.sqrt(Math.max(0, 80 * 80 - (L / 2) ** 2)) * k;
  return [(S[0] + h[0]) / 2 - (dy / L) * b, (S[1] + h[1]) / 2 + (dx / L) * b];
};
const armTo = (h: Pt, k = 1): Arm => [elb(h, k), h];
const toL = (x: number, G: number, s: number, flip: boolean, lean: number, w: Pt, off = 0): Pt => {
  const lx = ((w[0] - x) / s) * (flip ? -1 : 1), ly = (w[1] - G) / s - off;
  const a = (-lean * Math.PI) / 180, dx = lx, dy = ly + 214;
  return [dx * Math.cos(a) - dy * Math.sin(a), -214 + dx * Math.sin(a) + dy * Math.cos(a)];
};
const toW = (x: number, G: number, s: number, flip: boolean, lean: number, p: Pt, off = 0): Pt => {
  const a = (lean * Math.PI) / 180, dx = p[0], dy = p[1] + 214;
  const rx = dx * Math.cos(a) - dy * Math.sin(a), ry = -214 + dx * Math.sin(a) + dy * Math.cos(a);
  return [x + (flip ? -1 : 1) * rx * s, G + (ry + off) * s];
};
/** Arm reaching a world point. */
const reach = (x: number, G: number, s: number, flip: boolean, lean: number, w: Pt, k = 0.8, off = 0): Arm => armTo(toL(x, G, s, flip, lean, w, off), k);
const mouthW = (x: number, G: number, s: number, lean = 0, flip = false, off = 0): Pt => toW(x, G, s, flip, lean, [50, -425], off);
const la = (a: Arm, b: Arm, t: number): Arm => [[lerp(a[0][0], b[0][0], t), lerp(a[0][1], b[0][1], t)], [lerp(a[1][0], b[1][0], t), lerp(a[1][1], b[1][1], t)]];
const REST_F: Arm = [[6, -290], [8, -212]], REST_B: Arm = [[-6, -290], [-4, -212]];
/** Sitting on a seat `h` px above the feet (local units). Hip on the seat, shin vertical. */
const seat = (h: number): LegSet => {
  const off = 214 - h, kneeY = -108, kx = Math.sqrt(Math.max(0, 108 * 108 - (h - 108) ** 2)) + 8;
  return { B: [[kx - 6, kneeY - off], [kx - 4, -off]], F: [[kx, kneeY - off], [kx + 4, -off]], off };
};
/** Down on one knee: front foot planted, back knee on the ground. */
const KNEEL: LegSet = { F: [[90, -209], [95, -104]], B: [[20, -114], [-88, -108]], off: 104 };
const lerpLegs = (a: LegSet, b: LegSet, t: number): LegSet => ({
  B: [[lerp(a.B[0][0], b.B[0][0], t), lerp(a.B[0][1], b.B[0][1], t)], [lerp(a.B[1][0], b.B[1][0], t), lerp(a.B[1][1], b.B[1][1], t)]],
  F: [[lerp(a.F[0][0], b.F[0][0], t), lerp(a.F[0][1], b.F[0][1], t)], [lerp(a.F[1][0], b.F[1][0], t), lerp(a.F[1][1], b.F[1][1], t)]],
  off: lerp(a.off, b.off, t),
});
const STAND: LegSet = { B: [[-4, -108], [-6, 0]], F: [[6, -108], [8, 0]], off: 0 };
const HOLD_UP = { armF: [[40, -420], [56, -500]] as Arm, armB: [[20, -424], [36, -504]] as Arm };
/** Cradle hold: far arm under the baby's head, near forearm wrapping round the front of the blanket. Baby goes in holdM. */
const CRADLE2 = { armB: [[18, -292], [58, -300]] as Arm, armF: [[34, -280], [122, -296]] as Arm };
const cradled = (f: number, kind?: "knit" | "hospital") => <Newborn x={88} y={-316} s={0.52} r={27} f={f} kind={kind} />;
const CRADLE = { armF: [[46, -300], [70, -330]] as Arm, armB: [[40, -306], [86, -320]] as Arm };
const GRAVE_LOOK = { ...GP_OLD, top: "#3a3f45", bottom: "#2a2e33", shoe: "#2a2e33" };
/** A figure standing in water: dim under the surface, full above it, a ripple at the waterline. */
const Wading: React.FC<{ id: string; y: number; f: number; x0?: number; x1?: number; children: React.ReactNode }> = ({ id, y, f, x0 = 0, x1 = W, children }) => (
  <g>
    <defs><clipPath id={`${id}up`}><rect x={-200} y={-400} width={W + 400} height={y + 400} /></clipPath><clipPath id={`${id}dn`}><rect x={-200} y={y} width={W + 400} height={H} /></clipPath></defs>
    <g clipPath={`url(#${id}dn)`} opacity={0.1}>{children}</g>
    <g clipPath={`url(#${id}up)`}>{children}</g>
    <path d={`M${x0},${y} q30,-8 60,0 t60,0 t60,0 t60,0`} transform={`translate(${Math.sin(f * 0.2) * 6} 0)`} stroke="#9fb4c4" strokeWidth={4} fill="none" opacity={0.7} />
  </g>
);
/** Gesture spring (owner 2026-12-15 motion standard): 0 -> 1 from author frame d, slight overshoot. */
const spr = (f: number, d = 0) => spring({ frame: f - d, fps: 30, config: { damping: 16, stiffness: 120, mass: 0.85 } });
/** Soft radial light/vignette for depth: bright pool at (cx, cy), dark edges. */
const Depth: React.FC<{ id: string; cx?: number; cy?: number; r?: number; v?: number; warm?: string }> = ({ id, cx = 540, cy = 1100, r = 1100, v = 0.55, warm }) => (
  <g pointerEvents="none">
    <defs><radialGradient id={`${id}dp`} cx={cx} cy={cy} r={r} gradientUnits="userSpaceOnUse"><stop offset="0.35" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={v} /></radialGradient>
      {warm && <radialGradient id={`${id}dw`} cx={cx} cy={cy} r={r * 0.6} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={warm} stopOpacity={0.16} /><stop offset="1" stopColor={warm} stopOpacity={0} /></radialGradient>}</defs>
    {warm && <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}dw)`} />}
    <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}dp)`} />
  </g>
);
/** Drifting embers (screen-space friendly, deterministic). */
const Embers: React.FC<{ f: number; n?: number; x0?: number; x1?: number; y0?: number; y1?: number; o?: number }> = ({ f, n = 18, x0 = 0, x1 = W, y0 = 300, y1 = 1500, o = 1 }) => (
  <g opacity={o}>{Array.from({ length: n }).map((_, i) => {
    const r1 = ((i * 9301 + 49297) % 233280) / 233280, r2 = ((i * 4271 + 1013) % 1000) / 1000;
    const t = ((f * (0.6 + r2 * 0.8) + i * 37) % 120) / 120;
    const x = x0 + r1 * (x1 - x0) + Math.sin(f * 0.07 + i) * 30, y = y1 - t * (y1 - y0);
    return <circle key={i} cx={x} cy={y} r={3 + r2 * 4} fill={i % 3 ? "#ff7a2e" : "#ffcf6a"} opacity={Math.sin(t * Math.PI) * 0.85} />;
  })}</g>
);
const Flash: React.FC<{ o: number; c?: string }> = ({ o, c = "#fff" }) => <rect width={W} height={H} fill={c} opacity={o} />;

/* ================= 1 · HOOK (living room, night) ================= */
const G_LIV = 1740, S_LIV = 1.6;
const TEEN_X = 790, GP_X = ARM_X - 6;
const STOOL = 120;                                   // footstool height in front of the armchair
const GP_SEAT = seat((300 - STOOL) / S_LIV);
const Living: React.FC<{ f: number; id: string }> = ({ f, id }) => <Plate dark={0.06}><SetLivingNow f={f} id={id} /></Plate>;
const Hook: React.FC = () => {
  const { f } = useClip();
  const dark = win(f, 18, 26), say = win(f, 34, 44), look = win(f, 106, 122);
  const m = mouthW(TEEN_X, G_LIV, 1.42, 6, true, SITFLOOR.off);
  return (
    <g>
      <Defs /><Living f={f} id="h1" />
      <Grandpa0 f={f} eye={look > 0.5 ? "down" : "soft"} brow={0.3 + 0.7 * look} tilt={6 * look} />
      <Stick x={TEEN_X} y={G_LIV} s={1.42} flip look={TEEN} hood legsCustom={SITFLOOR} lean={6} tilt={-4 + 8 * say} eye={say > 0.4 ? "open" : "down"} brow={1} tear={f > 60 ? clamp01((f - 60) / 70) : 0}
        armF={[[50, -300], [92, -248]]} armB={[[40, -304], [80, -254]]} holdF={<Phone x={96} y={-262} s={0.5} r={-20} on={1 - dark} />} />
      {say > 0 && f < 112 && <g opacity={say * (1 - win(f, 104, 112))}><Bubble x={300} y={560} w={720} lines={["YOU WOULDN'T GET IT,", "GRANDPA.", "YOUR LIFE WAS EASY."]} tail={[m[0] - 10, m[1] - 40]} fs={52} /></g>}
    </g>
  );
};
/** Grandpa in the armchair (hook, montage 2026). Left hand tucked into the sleeve: no scar showing. */
const Grandpa0: React.FC<{ f: number; eye?: any; brow?: number; tilt?: number }> = ({ eye = "soft", brow = 0.3, tilt = 0 }) => (
  <g>
  <g transform={`translate(${GP_X + 150} ${F_LIV + 30})`}><rect x={-90} y={-STOOL - 30} width={180} height={44} rx={16} fill="#6b5a4e" stroke={INKC} strokeWidth={8} />{[-70, 56].map((k) => <rect key={k} x={k} y={-STOOL + 14} width={14} height={STOOL - 14} fill="#2a2420" />)}</g>
  <Stick x={GP_X} y={F_LIV + 30 - STOOL - 30} s={S_LIV} look={GP_OLD} cardigan glasses legsCustom={GP_SEAT} lean={2} tilt={tilt} eye={eye} brow={brow}
    armF={[[40, -296], [96, -250]]} armB={[[30, -300], [86, -254]]} />
  </g>
);

/* ================= 2 · 1956 the river ================= */
const G_RIV = 1560;
const RiverA: React.FC = () => {
  const { f: f0 } = useClip();
  const f = f0 + 14;                                  // wide shot: she starts to go under right as we cut in close
  // they wade left -> right; at f 66 she slips under, he grabs her arm (both hands) and pulls her up by f 104
  const x = lerp(260, 560, clamp01(f / 120)), down = win(f, 62, 72), rise = win(f, 92, 112), slip = down * (1 - rise), grab = win(f, 66, 74);
  const mx = x + 170, my = G_RIV + 260 * slip, ml = 34 * slip;
  const wk = walk(f * 0.12, 0.5);
  // her hand comes up out of the water; he grabs the wrist and, as she rises, pulls it in to his chest
  const handLow: Pt = toW(x + 170, G_RIV + 260, 1.3, false, 34, [-60, -440]);
  const grip: Pt = rise > 0 ? [lerp(handLow[0], x + 95, rise), lerp(handLow[1], G_RIV - 290, rise)] : toW(mx, my, 1.3, false, ml, [-60, -440]);
  const hand = grip;
  const herArm: Arm = down > 0.3 ? reach(mx, my, 1.3, false, ml, grip, -0.4) : [[30, -300], [50, -350]];
  return (
    <g>
      <Defs /><Plate dark={0.04}><SetRiver f={f} id="r1" /></Plate>
      <Wading id="r1w" y={RIVER_Y} f={f} x0={x - 120} >
        <Stick x={mx} y={my} s={1.3} look={MOTHER56} shawl="#5c6268" lean={ml} legsCustom={wk.legs} eye={slip > 0.3 ? "shut" : "wide"} brow={1}
          armF={herArm} armB={[[20, -300], [60, -340]]} />
        <Stick x={x} y={G_RIV} s={0.95} look={GP_BOY} lean={10 + 14 * grab} legsCustom={wk.legs} eye="wide" brow={1}
          armF={grab > 0 ? la([[30, -300], [40, -260]], reach(x, G_RIV, 0.95, false, 10 + 14 * grab, hand, 0.6), grab) : [[30, -300], [40, -260]]}
          armB={grab > 0 ? la([[20, -300], [30, -260]], reach(x, G_RIV, 0.95, false, 10 + 14 * grab, [hand[0] - 10, hand[1] + 10], 0.6), grab) : [[20, -300], [30, -260]]} />
      </Wading>
      <Embers f={f} n={14} y0={700} y1={1250} o={0.7} />
      {slip > 0.2 && slip < 0.98 && <g opacity={slip}>{[0, 1, 2].map((i) => <circle key={i} cx={mx - 20 + i * 24} cy={RIVER_Y - 10 - ((f * 3 + i * 17) % 40)} r={6 + i * 2} fill="none" stroke="#cfe0ec" strokeWidth={3} />)}</g>}
    </g>
  );
};
const SURF = 1000;
const armPath = (a: Pt, h: Pt, bend: number): [Pt, Pt, Pt] => {
  const mx = (a[0] + h[0]) / 2, my = (a[1] + h[1]) / 2, dx = h[0] - a[0], dy = h[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [a, [mx - (dy / L) * bend, my + (dx / L) * bend], h];
};
const BigArm: React.FC<{ p: [Pt, Pt, Pt]; sleeve: string; skin: string; w?: number }> = ({ p, sleeve, skin, w = 72 }) => {
  const pl = (q: Pt[]) => q.map((v) => v.join(",")).join(" ");
  const cuff: Pt = [lerp(p[1][0], p[2][0], 0.35), lerp(p[1][1], p[2][1], 0.35)];
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={pl(p)} stroke={INKC} strokeWidth={w + 30} />
      <polyline points={pl([p[1], p[2]])} stroke={skin} strokeWidth={w} />
      <polyline points={pl([p[0], p[1], cuff])} stroke={sleeve} strokeWidth={w} />
      <circle cx={p[2][0]} cy={p[2][1]} r={w * 0.78} fill={skin} stroke={INKC} strokeWidth={15} />
    </g>
  );
};
const RiverGrab: React.FC = () => {
  const { f } = useClip();
  const sink = ease(clamp01((f - 4) / 16)), lunge = spr(f, 10), up = ease(clamp01((f - 44) / 18));
  // her hand: reaching up, slips under (f 4-20), hauled up and out (f 44-62)
  const hx = lerp(lerp(560, 600, sink), 500, up) + Math.sin(f * 1.3) * 6 * (1 - sink), hy = lerp(lerp(800, 1015, sink), 700, up);
  const her = armPath([860, 1900], [hx, hy], 50);
    const rest: Pt = [300, 640];
  const bh: Pt = [lerp(rest[0], hx - 34, lunge), lerp(rest[1], hy - 34, lunge)];          // closes over her hand
  const boy = armPath([60, 300], bh, -40);
  const gripped = f >= 20;
  const ripple = (t0: number, x: number) => f >= t0 && [0, 1, 2].map((k) => { const t = (f - t0 - k * 5) / 26; return t > 0 && t < 1 && <ellipse key={k} cx={x} cy={SURF} rx={60 + t * 300} ry={10 + t * 34} fill="none" stroke="#cfe0ec" strokeWidth={6 * (1 - t)} opacity={1 - t} />; });
  const drops = (t0: number, x: number, y: number, n: number) => f >= t0 && f < t0 + 24 && Array.from({ length: n }).map((_, k) => { const t = (f - t0) / 24, a = -Math.PI / 2 + (k / (n - 1) - 0.5) * 2.2; return <circle key={k} cx={x + Math.cos(a) * 260 * t} cy={y + Math.sin(a) * 320 * t + 520 * t * t} r={14 - 8 * t} fill="#cfe0ec" opacity={1 - t} />; });
  return (
    <g>
      <Defs />
      <defs><linearGradient id="rgsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0c10" /><stop offset="0.45" stopColor="#2a1a14" /><stop offset="0.52" stopColor="#4a2a1c" /><stop offset="0.53" stopColor="#1a2430" /><stop offset="1" stopColor="#0c1218" /></linearGradient>
        <radialGradient id="rgglow" cx="540" cy="760" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff7a2e" stopOpacity={0.42 + 0.06 * Math.sin(f * 0.4)} /><stop offset="1" stopColor="#ff7a2e" stopOpacity={0} /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#rgsky)" />
      <rect width={W} height={SURF} fill="url(#rgglow)" />
      <Embers f={f} n={16} y0={120} y1={SURF - 20} />
      {Array.from({ length: 10 }).map((_, i) => { const y = SURF + 30 + i * 70, w = 520 - i * 30; return <path key={i} d={`M${540 - w / 2 + Math.sin(f * 0.2 + i) * 30},${y} q${w / 8},-10 ${w / 4},0 t${w / 4},0 t${w / 4},0 t${w / 4},0`} stroke={i % 3 ? "#ff7a2e" : "#ffcf6a"} strokeWidth={6} fill="none" strokeDasharray="40 30" strokeDashoffset={-f * 3 - i * 20} opacity={0.5 - i * 0.04} />; })}
      <BigArm p={her} sleeve="#6b7178" skin="#a9aeb3" />
      {/* the river closes over everything below the surface */}
      <rect x={-200} y={SURF} width={W + 400} height={H} fill="#121a22" opacity={0.72} />
      <circle cx={hx} cy={hy} r={56} fill="#a9aeb3" stroke={INKC} strokeWidth={15} opacity={sink > 0.9 && up < 0.2 ? 0.55 : 0} />
      <BigArm p={boy} sleeve="#ffffff" skin="#ffffff" />
      {gripped && <path d={`M${bh[0] + 10},${bh[1] + 50} q40,22 76,-6`} fill="none" stroke={INKC} strokeWidth={10} strokeLinecap="round" />}
      <path d={`M-20,${SURF} ${Array.from({ length: 14 }).map((_, i) => `q40,${i % 2 ? 10 : -10} 80,0`).join(" ")}`} transform={`translate(${Math.sin(f * 0.25) * 20} 0)`} fill="none" stroke="#9fb4c4" strokeWidth={6} opacity={0.75} />
      {ripple(10, 600)}{ripple(20, 580)}{ripple(46, 520)}
      {drops(20, 580, SURF, 7)}{drops(46, 520, SURF, 9)}
      {up > 0.3 && [0, 1, 2].map((k) => <circle key={k} cx={hx - 30 + k * 30} cy={hy + 70 + ((f * 9 + k * 40) % 160)} r={8} fill="#cfe0ec" opacity={0.8} />)}
      <Depth id="rg" cy={900} r={1050} v={0.6} />
    </g>
  );
};
const RiverB: React.FC = () => {
  const { f } = useClip();
  const G = BANK_Y + 40;
  return (
    <g>
      <Defs /><Plate dark={0.04}><SetRiver f={f + 120} id="r2" /></Plate>
      <Embers f={f + 120} n={16} y0={700} y1={1200} />
      <Stick x={490} y={G} s={0.95} look={GP_BOY} legsCustom={KNEEL} lean={12} tilt={-8 - 14 * ease(win(f, 14, 44))} eye="open" brow={1}
        armF={reach(490, G, 0.95, false, 12, [668, G - 330], 0.7, KNEEL.off)} armB={reach(490, G, 0.95, false, 12, [660, G - 280], 0.7, KNEEL.off)} />
      <Stick x={620} y={G} s={1.3} flip look={MOTHER56} shawl="#5c6268" legsCustom={KNEEL} lean={-14} eye="shut" brow={1} armF={[[60, -320], [112, -300]]} armB={[[50, -338], [100, -330]]} />
      <Depth id="rb" cx={560} cy={1300} r={1000} v={0.5} warm="#ff7a2e" />
    </g>
  );
};

/* ================= 3 · 1971 the fire ================= */
const S_FAC = 1.05;
/** Dark smoke rolling out of the gate, thickening with `build` (0..1). */
const SmokeRoll: React.FC<{ f: number; build: number; x: number; y: number; id: string }> = ({ f, build, x, y, id }) => (
  <g opacity={build}>
    <defs><filter id={`${id}sb`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={22} /></filter></defs>
    <g filter={`url(#${id}sb)`}>{Array.from({ length: 12 }).map((_, i) => {
      const t = ((f * 1.1 + i * 23) % 90) / 90;
      return <circle key={i} cx={x - t * 420 + Math.sin(i * 2.1) * 60} cy={y - t * 700 - (i % 3) * 40} r={70 + t * 220} fill={i % 2 ? "#1c1816" : "#2a2522"} opacity={0.8 * Math.sin(t * Math.PI)} />;
    })}</g>
  </g>
);
const FireA: React.FC = () => {
  const { f } = useClip();
  // workers pour out of the gate (right -> left); he stands left, counts them, then runs back in at f ~62
  const runIn = clamp01((f - 50) / 34), gx = lerp(250, FAC_GATE5 + 20, camEase(runIn));
  const me = runIn > 0 ? runCycle((f - 50) / 11, 0.85 * Math.min(1, runIn * 4)) : null;
  return (
    <g>
      <Defs /><Plate dark={0.02}><SetFactoryFire f={f} id="fa" /></Plate>
      <SmokeRoll f={f} build={0.35 + 0.65 * ease(win(f, 30, 80))} x={FAC_GATE5 + 40} y={F_FAC5 - 200} id="fas" />
      <Embers f={f} n={10 + Math.round(22 * win(f, 30, 80))} x0={300} x1={1080} y0={500} y1={F_FAC5} />
      <g opacity={1 - win(f, 78, 87)}>
        <Stick x={gx} y={F_FAC5 + 10 + 30 * runIn} s={S_FAC * (0.94 - 0.1 * runIn)} look={GP_YOUNG} cap eye={runIn > 0 ? "open" : "wide"} brow={runIn > 0 ? -1 : 1}
          tilt={runIn > 0 ? 0 : -6 + 6 * Math.sin(f * 0.15) * (1 - win(f, 36, 48))}
          {...(me ? { legsCustom: me.legs, armF: me.armF, armB: me.armB, lean: me.lean } : { armF: la([[40, -320], [90, -360]], [[30, -300], [20, -230]], ease(win(f, 36, 48))) })} />
      </g>
      {[WORKERS[0], WORKERS[2]].map((L, i) => {
        const t = f + 16 - i * 15, wx = FAC_GATE5 - 10 - 12 * (t - 12 * (1 - Math.exp(-t / 12))); if (t < 0 || wx < -150) return null;   // eases up to a steady jog
        const r = runCycle(t / 13 + i * 0.4, 0.6);
        return <Stick key={i} x={wx} y={F_FAC5 + 60} s={S_FAC} flip look={L} cap={i !== 1} dim={0.9} legsCustom={r.legs} armF={r.armF} armB={r.armB} lean={r.lean} eye="wide" />;
      })}
      <defs><radialGradient id="faflare" cx={FAC_GATE5 + 40} cy={F_FAC5 - 160} r={420} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffcf6a" stopOpacity={0.75} /><stop offset="0.4" stopColor="#ff7a2e" stopOpacity={0.45} /><stop offset="1" stopColor="#ff7a2e" stopOpacity={0} /></radialGradient></defs>
      <rect x={FAC_GATE5 - 400} y={F_FAC5 - 600} width={880} height={880} fill="url(#faflare)" opacity={win(f, 72, 84)} />
      <Depth id="fad" cx={FAC_GATE5} cy={F_FAC5 - 200} r={1100} v={0.55} />
    </g>
  );
};
const FireB: React.FC = () => {
  const { f } = useClip();
  const out = camEase(clamp01(f / 39)), ph = f * 0.11, w = walk(ph, 0.45);
  const sag = 10 * Math.abs(Math.sin(ph * Math.PI)) * (1 - win(f, 32, 39));     // weight: the body dips on every footfall
  return (
    <g>
      <Defs /><Plate dark={0.02}><SetFactoryFire f={f + 110} id="fb" /></Plate>
      <SmokeRoll f={f + 90} build={1} x={FAC_GATE5 + 40} y={F_FAC5 - 200} id="fbs" />
      <g opacity={win(f, 2, 12)}>
        <Stick x={lerp(FAC_GATE5 - 20, 620, out)} y={F_FAC5 + 40 + sag} s={S_FAC} flip look={GP_YOUNG} cap lean={16 + sag * 0.3} eye="down" brow={1} legsCustom={w.legs} armF={CARRY_ARM} armB={[[-6, -330], [10, -280]]} holdB={<FriendCarry />} />
      </g>
      <Embers f={f + 90} n={26} x0={300} x1={1080} y0={500} y1={F_FAC5} />
      <rect width={W} height={H} fill="#1a1a1a" opacity={0.35 * (1 - win(f, 0, 16))} />
      <Depth id="fbd" cx={700} cy={F_FAC5 - 300} r={1100} v={0.55} />
    </g>
  );
};
const FireC: React.FC = () => {
  const { f } = useClip();
  const drop = camEase(clamp01(f / 10)), look = win(f, 11, 21);
  const armF: Arm = la([[30, -300], [30, -230]], [[46, -320], [72, -380]], look);
  return (
    <g>
      <Defs /><Plate dark={0.02}><SetFactoryFire f={f + 160} id="fc" /></Plate>
      <SmokeRoll f={f + 140} build={0.8} x={FAC_GATE5 + 40} y={F_FAC5 - 200} id="fcs" />
      <Embers f={f + 140} n={20} x0={200} x1={1080} y0={600} y1={F_FAC5} />
      <Stick x={480} y={F_FAC5 + 60} s={1.15} look={GP_YOUNG} cap legsCustom={lerpLegs(STAND, KNEEL, drop)} lean={4 + 14 * drop} eye="wide" brow={1} armF={armF} armB={[[-10, -300], [-20, -230]]} scar={1 + look}
        holdF={<HandSmoke x={armF[1][0]} y={armF[1][1] - 12} s={0.45} f={f} o={look} />} />
      <Stick x={850} y={F_FAC5 + 50} s={1.0} flip look={FRIEND} cap legs="sit" lean={20} tilt={20} eye="shut" dim={0.9} armF={[[40, -290], [60, -220]]} />
      <Depth id="fcd" cx={520} cy={F_FAC5 - 300} r={1000} v={0.6} />
    </g>
  );
};

const FireHand: React.FC = () => {
  const { f } = useClip();
  return (
    <g>
      <Defs />
      <defs><radialGradient id="fhbg" cx="560" cy="900" r="1100" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4a2414" /><stop offset="0.55" stopColor="#1a0f0b" /><stop offset="1" stopColor="#080605" /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#fhbg)" />
      <SmokeRoll f={f + 200} build={0.7} x={900} y={1500} id="fhs" />
      <Embers f={f + 60} n={22} y0={200} y1={1700} />
      <BurnHandClose x={700} y={1000} s={1.6} f={f} />
      <Depth id="fhd" cx={480} cy={960} r={1000} v={0.6} />
    </g>
  );
};

/* ================= 4 · 1979 the flood ================= */
/** Falling rain over the figures (world space): long thin streaks, slanted, two depths. */
const RainFall: React.FC<{ f: number; n?: number; o?: number; slant?: number; y0?: number; y1?: number; c?: string }> = ({ f, n = 70, o = 0.5, slant = 0.18, y0 = 0, y1 = H, c = "#b8c6d2" }) => (
  <g opacity={o}>{Array.from({ length: n }).map((_, i) => {
    const r1 = ((i * 7919 + 13) % 1000) / 1000, r2 = ((i * 104729 + 7) % 1000) / 1000, near = i % 3 === 0;
    const sp = near ? 62 : 40, len = near ? 90 : 56, span = y1 - y0 + 200;
    const y = y0 - 100 + ((r2 * span + f * sp) % span), x = r1 * (W + 300) - 150 - (y - y0) * slant;
    return <line key={i} x1={x} y1={y} x2={x - len * slant} y2={y + len} stroke={c} strokeWidth={near ? 4 : 2.5} strokeLinecap="round" opacity={near ? 0.8 : 0.5} />;
  })}</g>
);
/** Rings where drops hit a surface at height y. */
const Splashes: React.FC<{ f: number; y: number; n?: number; x0?: number; x1?: number; o?: number }> = ({ f, y, n = 10, x0 = 0, x1 = W, o = 0.6 }) => (
  <g opacity={o}>{Array.from({ length: n }).map((_, i) => {
    const t = ((f + i * 7) % 18) / 18, x = x0 + (((i * 3571) % 1000) / 1000) * (x1 - x0) + Math.floor((f + i * 7) / 18) * 97 % 200;
    return <ellipse key={i} cx={x} cy={y + (i % 4) * 14} rx={6 + t * 34} ry={2 + t * 7} fill="none" stroke="#b8c6d2" strokeWidth={3 * (1 - t)} opacity={1 - t} />;
  })}</g>
);
const FloodA: React.FC = () => {
  const { f, d } = useClip();
  const water = lerp(0.12, 0.72, clamp01(f / d)), wy = floodY(water), lift = win(f, 14, 36);
  return (
    <g>
      <Defs /><Plate dark={0.06}><SetFloodRoom f={f} id="fa1" water={water} /></Plate>
      <Stick x={480} y={F_FROOM} s={1.15} look={WIFE} hairD={HAIR_LONG} eye="wide" brow={1} armF={[[30, -320], [60, -380]]} />
      {(() => {
        // cradled at the chest, then lifted overhead; the baby swings out in front of his face, never across it
        const out = 80 * Math.sin(Math.PI * lift);
        const hF: Pt = [lerp(CRADLE2.armF[1][0], 100, lift) + out, lerp(CRADLE2.armF[1][1], HOLD_UP.armF[1][1], lift)];
        const hB: Pt = [lerp(CRADLE2.armB[1][0], 76, lift) + out, lerp(CRADLE2.armB[1][1], HOLD_UP.armB[1][1], lift)];
        const aF = armTo(hF, 0.7), aB = armTo(hB, 0.7);
        const bx = hF[0] + lerp(-34, -4, lift), by = hF[1] + lerp(-20, -40, lift), br = lerp(27, -4, lift);
        const baby = <Newborn x={bx} y={by} s={0.52} r={br} f={f} />;
        return <Stick x={640} y={F_FROOM} s={1.2} look={GP_FATHER} eye="wide" brow={1} scar={1} armF={aF} armB={aB} holdM={lift < 0.35 ? baby : undefined} holdF={lift >= 0.35 ? baby : undefined} />;
      })()}
      <Water f={f} y={wy} c="#3a4a58" c2="#26323c" o={0.86} />
      {[[150, 0, 120], [860, 1.7, 90]].map(([px, ph, w], k) => <g key={k} transform={`translate(${px + Math.sin(f * 0.05 + ph) * 26} ${wy - 6 + Math.sin(f * 0.13 + ph) * 6}) rotate(${Math.sin(f * 0.09 + ph) * 6})`}><rect x={-w / 2} y={-12} width={w} height={22} rx={5} fill="#6a5644" stroke={INKC} strokeWidth={5} /></g>)}
      {[260, 520, 790].map((dx, k) => { const t = ((f + k * 11) % 26) / 26; return <circle key={k} cx={dx} cy={lerp(560, wy, t)} r={6} fill="#b8c6d2" opacity={0.7 * (1 - t * 0.5)} />; })}
      <Depth id="fad1" cx={560} cy={1100} r={1050} v={0.5} />
      <path d={`M0,${wy} q40,-10 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0`} transform={`translate(${-(f * 3) % 160} 0)`} stroke="#8fa3b3" strokeWidth={5} fill="none" opacity={0.7} />
    </g>
  );
};
const FloodB: React.FC = () => {
  const { f } = useClip();
  const s = 1.15, G = ROOF_Y + 109 * s - 6;
  const bolt = (f % 50 > 30 && f % 50 < 33) ? 0.5 : 0;
  return (
    <g>
      <Defs /><Plate dark={0.04}><SetFloodRoof f={f} id="fo1" /></Plate>
      <Stick x={640} y={G} s={s} flip look={WIFE} hairD={HAIR_LONG} legs="sit" lean={8} tilt={10} eye="shut" brow={1} {...CRADLE2} holdM={cradled(f)} />
      <Stick x={400} y={G} s={s * 1.05} look={GP_FATHER} legs="sit" lean={10} tilt={6} eye="open" brow={1} scar={1} armF={reach(400, G, s * 1.05, false, 10, [636, G - 262 * s], 0.5, 105)} armB={[[20, -300], [50, -240]]} />
      <RainFall f={f} n={90} o={0.6} />
      <Splashes f={f} y={G + 6} n={12} x0={200} x1={900} />
      <Flash o={bolt} c="#dfe8ff" />
      <Depth id="fbd1" cx={540} cy={G - 300} r={1050} v={0.5} />
    </g>
  );
};
const FloodC: React.FC = () => {
  const { f } = useClip();
  const wipe = Math.sin(f * 0.35) * 8 * win(f, 20, 30);
  return (
    <g>
      <Defs /><Plate dark={0.02}><SetMudDawn f={f} id="md1" /></Plate>
      <Stick x={500} y={F_MUD + 80} s={1.25} look={{ ...GP_FATHER, bottom: "#b8ada0", shoe: "#7a6a5a" }} legsCustom={KNEEL} lean={16} tilt={18} eye="down" brow={1} tear={clamp01((f - 24) / 36)} scar={1}
        armF={[[50, -300], [100 + wipe, -330]]} armB={[[40, -306], [96 + wipe, -318]]} holdF={<FamilyPhoto x={112 + wipe} y={-330} s={0.5} r={-8} wet={1 - 0.3 * win(f, 20, 50)} />} />
      <RainFall f={f} n={40} o={0.28} slant={0.1} />
      <Splashes f={f} y={F_MUD + 90} n={8} o={0.45} />
      <Depth id="fcd1" cx={520} cy={F_MUD - 200} r={1000} v={0.45} warm="#ffcf9a" />
    </g>
  );
};

/* ================= 5 · montage (one beat each) ================= */
const M1Car: React.FC = () => { const { f } = useClip(); return <g><Defs /><Plate dark={0.1}><SetRunStreet f={f} id="m1" look="rain" /></Plate><SleepCar x={540} y={F_STR + 40} s={1.4} f={f} /></g>; };
const M2Queue: React.FC = () => {
  const { f } = useClip();
  return (
    <g>
      <Defs /><Plate dark={0.06}><SetRunStreet f={f} id="m2" look="snow" /></Plate>
      <JobsSign x={850} y={1240} s={0.8} />
      {[0, 1, 2].map((i) => <Stick key={i} x={780 - i * 150} y={F_STR + 60} s={1.0} look={WORKERS[i]} cap={i !== 1} dim={0.9} eye="down" lean={4} />)}
      <Stick x={300} y={F_STR + 60} s={1.05} look={GP_FATHER} wrap eye="down" brow={0.6} lean={6} tilt={-4 + 2 * Math.sin(f * 0.2)} armF={[[20, -300], [30, -226]]} />
    </g>
  );
};
const M3Bricks: React.FC = () => {
  const { f } = useClip();
  const lay = win(f, 4, 16);
  return (
    <g>
      <Defs /><Plate dark={0.02}><SetHouseBuild f={f} id="m3" rows={3} /></Plate>
      <Stick x={330} y={1640} s={1.1} look={GP_FATHER} legsCustom={KNEEL} lean={8} tilt={14} eye="down" scar={1} armF={[[60, -300], [lerp(120, 140, lay), lerp(-260, -230, lay)]]} holdF={<Brick x={lerp(130, 150, lay)} y={lerp(-240, -210, lay)} s={0.9} />}
        armB={[[50, -300], [100, -220]]} holdB={<Trowel x={100} y={-220} s={0.8} r={20} mortar />} />
    </g>
  );
};
const M4Shift: React.FC = () => {
  const { f } = useClip();
  const w = walk(f * 0.18, 0.7);
  return <g><Defs /><Plate dark={0.1}><SetFactoryStreet f={f} id="m4" mode="closed" /></Plate>
    <Stick x={520 + f * 4} y={F_FAC5 + 40} s={1.05} look={GP_FATHER} cap legsCustom={w.legs} armF={w.armF} armB={w.armB} lean={8} eye="down" brow={0.6} /></g>;
};
const M5Church: React.FC = () => {
  const { f } = useClip();
  const w = walk(f * 0.12, 0.35);
  return (
    <g>
      <Defs /><Plate dark={0.02}><SetChurch f={f} id="m5" /></Plate>
      <Stick x={420 + f * 1.5} y={F_CHURCH + 60} s={1.1} look={GP_FATHER} legsCustom={w.legs} eye="soft" brow={1} tear={0.4} armF={[[40, -300], [80, -270]]} armB={w.armB} />
      <Stick x={560 + f * 1.5} y={F_CHURCH + 60} s={1.05} look={DAUGHTER} hairD={HAIR_LONG} veil skirt="#d8dcdf" legsCustom={w.legs} eye="soft" armF={[[40, -300], [26, -226]]} holdF={<Bouquet x={28} y={-220} s={0.7} />} />
    </g>
  );
};
/** Wife lying in the hospital bed: head on the pillow (left). */
const InBed: React.FC<{ look: any; eye?: any }> = ({ look, eye = "shut" }) => (
  <g>
    <g transform={`translate(790 ${BED_TOP - 24}) rotate(-90)`}><Stick x={0} y={0} s={1.0} look={look} hairD={HAIR_LONG} eye={eye} armF={[[10, -300], [20, -226]]} /></g>
    <path d={`M420,${BED_TOP - 46} Q600,${BED_TOP - 70} 820,${BED_TOP - 40} L820,${BED_TOP + 10} L420,${BED_TOP + 10} Z`} fill="#dfe4e8" stroke={INKC} strokeWidth={5} />
  </g>
);
const HCHAIR = 150;                                  // visitor chair seat height (real scale for these figures)
const HSEAT = seat(HCHAIR / 1.15);
const M6Hospital: React.FC = () => {
  const { f } = useClip();
  const s = 1.15, G = F_HROOM + 20;
  return (
    <g>
      <Defs /><Plate dark={0.04}><SetHospitalRoom f={f} id="m6" chair={false} /></Plate>
      <g transform={`translate(985 ${F_HROOM + 20})`}>{[-74, 56].map((k) => <rect key={k} x={k} y={-HCHAIR} width={12} height={HCHAIR} fill="#2a2f34" />)}<rect x={56} y={-HCHAIR - 190} width={20} height={200} rx={8} fill="#7a8a94" stroke={INKC} strokeWidth={5} /></g>
      <InBed look={WIFE_OLD} />
      <Stick x={960} y={G} s={s} flip look={{ ...GP_OLD, top: "#d4d8dc" }} legsCustom={HSEAT} lean={6} tilt={16} eye="down" brow={1} scar={1}
        armF={reach(960, G, s, true, 6, [800, BED_TOP - 34], 0.6, HSEAT.off)} armB={[[20, -300], [60, -250]]} />
      <g transform={`translate(985 ${F_HROOM + 20})`}><rect x={-84} y={-HCHAIR - 16} width={170} height={22} rx={8} fill="#7a8a94" stroke={INKC} strokeWidth={5} /></g>
    </g>
  );
};
const M7Grave: React.FC = () => {
  const { f } = useClip();
  return <g><Defs /><Plate dark={0.04}><SetCemetery f={f} id="m7" /></Plate>
    <Stick x={820} y={F_CEM + 80} s={1.1} flip look={GRAVE_LOOK} eye="down" brow={1} lean={8 + 6 * ease(win(f, 6, 36))} tilt={10 * ease(win(f, 6, 36))} armF={[[30, -300], [20, -340]]} holdF={<Umbrella x={20} y={-340} s={0.55} />} />
    <RainFall f={f} n={70} o={0.45} slant={0.08} /><Depth id="m7d" cx={720} cy={F_CEM - 250} r={950} v={0.55} /></g>;
};
const M8Newborn: React.FC = () => {
  const { f } = useClip();
  return <g><Defs /><Plate dark={0.02}><SetHospitalRoom f={f} id="m8" day /></Plate>
    <Stick x={560} y={F_HROOM + 60} s={1.15} look={{ ...GP_OLD, hair: "#b8bdc2" }} eye="soft" lean={4} tilt={14} scar={1} {...CRADLE2} holdM={cradled(f, "hospital")} /></g>;
};
const M9Now: React.FC = () => {
  const { f } = useClip();
  return <g><Defs /><Living f={f + 150} id="m9" /><Grandpa0 f={f} eye="down" brow={1} tilt={6} />
    <Stick x={TEEN_X} y={G_LIV} s={1.42} flip look={TEEN} hood legsCustom={SITFLOOR} lean={6} eye="down" brow={1} tear={0.6} armF={[[50, -300], [92, -248]]} armB={[[40, -304], [80, -254]]} holdF={<Phone x={96} y={-262} s={0.5} r={-20} />} /></g>;
};

/* ================= 6 · reply ================= */
const RX = 430, TX2 = 880;   // where Grandpa sits down, facing the teen
const ReplyA: React.FC = () => {
  const { f } = useClip();
  const down = win(f, 4, 40), take = win(f, 44, 60);
  const s = 1.42, lean = lerp(16, 8, down) + 10 * take;
  const legs = lerpLegs(STAND, SITFLOOR, down);
  const teenHand: Pt = toW(TX2, G_LIV, s, true, 6, [lerp(92, 150, take), lerp(-248, -326, take)], SITFLOOR.off);
  const knee: Arm = [[50, -300], [100, -250]];
  return (
    <g>
      <Defs /><Living f={f + 160} id="ra" />
      <Stick x={TX2} y={G_LIV} s={s} flip look={TEEN} hood legsCustom={SITFLOOR} lean={6} eye="down" brow={1} tear={0.7} armF={[[50, -300], [lerp(92, 150, take), lerp(-248, -326, take)]]} armB={[[40, -304], [80, -254]]} />
      <Stick x={RX - 40 * (1 - down)} y={G_LIV} s={s} look={GP_OLD} cardigan glasses legsCustom={legs} lean={lean} eye="soft" brow={0.4}
        armF={la(la([[30, -300], [60, -250]], knee, down), reach(RX, G_LIV, s, false, lean, teenHand, 0.6, SITFLOOR.off), take)} armB={[[20, -300], [lerp(10, 90, down), lerp(-226, -240, down)]]} />
    </g>
  );
};
const ReplyB: React.FC = () => {
  const { f } = useClip();
  return (
    <g>
      <rect width={W} height={H} fill="#2a2622" />
      <rect width={W} height={H} fill="#d8c08a" opacity={0.06} />
      <ScarHands x={690} y={980} s={1.6} sleeve={win(f, 10, 34)} f={f} />
    </g>
  );
};
const ReplyC: React.FC = () => {
  const { f } = useClip();
  const up = win(f, 4, 14), lean = win(f, 62, 86), s = 1.42;
  const tx = lerp(TX2, TX2 - 70, lean);
  const m = mouthW(RX, G_LIV, s, 8, false, SITFLOOR.off);
  return (
    <g>
      <Defs /><Living f={f + 220} id="rc" />
      <Stick x={RX} y={G_LIV} s={s} look={GP_OLD} cardigan glasses legsCustom={SITFLOOR} lean={18} eye={f > 30 && f < 70 ? "soft" : "shut"} brow={0.3}
        armF={reach(RX, G_LIV, s, false, 18, toW(tx, G_LIV, s, true, lerp(6, 22, lean), [150, -326], SITFLOOR.off), 0.6, SITFLOOR.off)} scar={1} />
      <Stick x={tx} y={G_LIV} s={s} flip look={TEEN} hood legsCustom={SITFLOOR} lean={lerp(6, 22, lean)} tilt={lerp(-10 * up, 16, lean)} eye={lean > 0.5 ? "shut" : up > 0.5 ? "wide" : "down"} brow={1}
        armF={[[60, -310], [150, -326]]} armB={[[40, -304], [80, -254]]} />
      <g opacity={win(f, 16, 26)}><Bubble x={200} y={760} w={640} lines={["MAYBE I WOULDN'T.", "TELL ME ANYWAY.", "I'VE GOT TIME."]} tail={[m[0] + 10, m[1] - 40]} fs={52} /></g>
    </g>
  );
};

/* ================= shot list (PLACEHOLDER seconds) ================= */
type Key = [number, number, number, number];   // [author frame, cam x, cam y, zoom]
type Shot = { el: React.FC; t0: number; t1: number; cam: Key[]; year: string; label: string; tr?: "cut" | "flash" | "dissolve"; shake?: [number, number][]; drift?: number; dis?: number };
export const DAY05: Shot[] = [
  { el: Hook, t0: 0, t1: 5, cam: [[0, 540, 1100, 1.0], [100, 560, 1120, 1.08], [126, 330, 940, 1.9], [150, 330, 940, 2.0]], year: "", label: "HOOK" },
  { el: RiverA, t0: 5, t1: 6.8, cam: [[0, 540, 1180, 1.12], [54, 560, 1200, 1.22]], year: "1956", label: "river · wide, the village burning", tr: "flash" },
  { el: RiverGrab, t0: 6.8, t1: 9, cam: [[0, 560, 980, 1.55], [20, 560, 990, 1.65], [66, 520, 920, 1.7]], year: "1956", label: "her hand slips · he grabs", shake: [[20, 22], [46, 10]] },
  { el: RiverB, t0: 9, t1: 11, cam: [[0, 560, 1420, 1.2], [60, 560, 1460, 1.34]], year: "1956", label: "the bank · holding her" },
  { el: FireA, t0: 11, t1: 13.9, cam: [[0, 560, 1200, 1.1], [56, 600, 1200, 1.14], [87, 780, 1300, 1.32]], year: "1971", label: "the fire · smoke builds · he runs back in" },
  { el: FireB, t0: 13.9, t1: 15.2, cam: [[0, 760, 1280, 1.3], [39, 680, 1260, 1.2]], year: "1971", label: "out of the smoke with his friend" },
  { el: FireC, t0: 15.2, t1: 16.1, cam: [[0, 560, 1300, 1.35], [8, 540, 1300, 1.5], [27, 520, 1270, 1.65]], year: "1971", label: "down on his knees", shake: [[9, 14]] },
  { el: FireHand, t0: 16.1, t1: 17, cam: [[0, 560, 970, 0.96], [27, 520, 940, 1.08]], year: "1971", label: "the burn, smoking", tr: "dissolve" },
  { el: FloodA, t0: 17, t1: 19.5, cam: [[0, 560, 1160, 1.12], [75, 570, 1110, 1.24]], year: "1979", label: "flood · the baby held high", drift: 10 },
  { el: FloodB, t0: 19.5, t1: 22, cam: [[0, 540, 1310, 1.18], [75, 520, 1270, 1.32]], year: "1979", label: "on the roof · rain", tr: "dissolve", dis: 14, drift: 12 },
  { el: FloodC, t0: 22, t1: 24, cam: [[0, 540, 1250, 1.18], [60, 560, 1230, 1.42]], year: "1979", label: "dawn · the soaked photo", tr: "dissolve", dis: 14, drift: 8 },
  { el: M1Car, t0: 24, t1: 24.71, cam: [[0, 540, 1400, 1.24], [22, 540, 1390, 1.34]], year: "1979", label: "asleep in the car", drift: 8 },
  { el: M2Queue, t0: 24.71, t1: 25.43, cam: [[0, 560, 1360, 1.14], [22, 580, 1350, 1.24]], year: "1980", label: "work queue · bandage", drift: 8 },
  { el: M3Bricks, t0: 25.43, t1: 26.14, cam: [[0, 420, 1360, 1.34], [22, 430, 1350, 1.44]], year: "1983", label: "the first bricks", drift: 8 },
  { el: M4Shift, t0: 26.14, t1: 26.85, cam: [[0, 620, 1300, 1.18], [22, 650, 1290, 1.28]], year: "1988", label: "second shift", drift: 8 },
  { el: M5Church, t0: 26.85, t1: 27.56, cam: [[0, 520, 1340, 1.24], [22, 540, 1330, 1.34]], year: "1995", label: "the aisle", drift: 8 },
  { el: M6Hospital, t0: 27.56, t1: 28.28, cam: [[0, 640, 1260, 1.18], [22, 640, 1250, 1.28]], year: "2008", label: "holding her hand", drift: 8 },
  { el: M7Grave, t0: 28.28, t1: 29.58, cam: [[0, 660, 1300, 1.12], [39, 640, 1330, 1.34]], year: "2009", label: "alone · the grave (held longer)", tr: "dissolve", dis: 8, drift: 10 },
  { el: M8Newborn, t0: 29.58, t1: 30.29, cam: [[0, 580, 1240, 1.28], [22, 580, 1220, 1.38]], year: "2010", label: "the newborn (the teen)", drift: 8 },
  { el: M9Now, t0: 30.29, t1: 31, cam: [[0, 540, 1120, 1.0], [22, 540, 1120, 1.05]], year: "2026", label: "back to now" },
  { el: ReplyA, t0: 31, t1: 33.2, cam: [[0, 640, 1260, 1.2], [66, 660, 1300, 1.32]], year: "2026", label: "sits · takes his hand" },
  { el: ReplyB, t0: 33.2, t1: 35, cam: [[0, 540, 960, 1.0], [54, 540, 960, 1.06]], year: "", label: "the scar" },
  { el: ReplyC, t0: 35, t1: 38, cam: [[0, 600, 1220, 1.18], [90, 620, 1240, 1.26]], year: "2026", label: "I'VE GOT TIME" },
];
export const D5_TOTAL = secF(38);
export const D5_FRAMES = Math.round(D5_TOTAL * (OUT_FPS / 30));
const startF = (S: Shot) => secF(S.t0);
export const d5Dur = (i: number) => secF(DAY05[i].t1) - startF(DAY05[i]);
const camAt = (i: number, f: number): [number, number, number] => {
  const K = DAY05[i].cam;
  let k = 0;
  while (k < K.length - 1 && f > K[k + 1][0]) k++;
  const A = K[k], B = K[Math.min(k + 1, K.length - 1)];
  const t = B[0] === A[0] ? 1 : camEase(clamp01((f - A[0]) / (B[0] - A[0])));
  const fast = DAY05[i].t1 - DAY05[i].t0 < 1;
  const punch = i > 0 ? 1 + (fast ? 0.06 : 0.03) * (1 - win(f, 0, 7)) : 1;
  const z = lerp(A[3], B[3], t) * punch;
  const hw = W / (2 * z), hh = H / (2 * z);
  let x = Math.min(W - hw, Math.max(hw, lerp(A[1], B[1], t)));
  let y = Math.min(H - hh, Math.max(hh, lerp(A[2], B[2], t)));
  const dr = DAY05[i].drift ?? 0;                     // slow hand-held drift (px on screen)
  if (dr) { x += (dr * Math.sin(f * 0.045 + i * 1.3)) / z; y += (dr * 0.7 * Math.cos(f * 0.037 + i * 2.1)) / z; }
  for (const [s0, amp] of DAY05[i].shake ?? []) {       // a short jolt that settles (impacts)
    const u = f - s0;
    if (u >= 0 && u < 18) { const k = amp * Math.exp(-u / 5); x += k * Math.sin(u * 2.3) / z; y += k * Math.cos(u * 1.9) / z; }
  }
  return [x, y, z];
};
const camT = (i: number, f: number) => { const [x, y, z] = camAt(i, f); return `translate(${W / 2} ${H / 2}) scale(${z}) translate(${-x} ${-y})`; };
const Overlay: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const S = DAY05[i];
  if (i === 0) return <EasyCaption big o={win(f, 118, 128)} />;
  const pop = 1 + 0.08 * (1 - win(f, 0, 6));
  return <g transform={`translate(540 272) scale(${pop}) translate(-540 -272)`}><EasyCaption year={S.year || undefined} /></g>;
};
const Framed: React.FC<{ i: number; f: number; still?: boolean }> = ({ i, f, still = false }) => {
  const S = DAY05[i];
  return (
    <ClipCtx.Provider value={{ f, d: d5Dur(i), still }}>
      <LifeCtx.Provider value={{ on: true, f }}>
        <g transform={camT(i, f)} style={{ willChange: "transform" }}><S.el /></g><Overlay i={i} f={f} />
      </LifeCtx.Provider>
    </ClipCtx.Provider>
  );
};
export type Day05VideoProps = { audio?: string };
export const Day05Video: React.FC<Day05VideoProps> = ({ audio }) => {
  const frame = authorF(useCurrentFrame());
  let i = 0;
  while (i < DAY05.length - 1 && frame >= secF(DAY05[i].t1)) i++;
  const f = frame - startF(DAY05[i]), S = DAY05[i];
  const fade = win(frame, D5_TOTAL - 24, D5_TOTAL - 1);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision" textRendering="geometricPrecision">
        {S.tr === "dissolve" && f < (S.dis ?? 10) && <Framed i={i - 1} f={d5Dur(i - 1) + f} />}
        <g opacity={S.tr === "dissolve" ? camEase(clamp01(f / (S.dis ?? 10))) : 1}><Framed i={i} f={f} /></g>
        {S.tr === "flash" && <rect width={W} height={H} fill="#fff" opacity={1 - win(f, 0, 14)} />}
        {i === 0 && <rect width={W} height={H} fill="#fff" opacity={win(f, 140, 150)} />}
        <rect width={W} height={H} fill="#000" opacity={fade} />
      </svg>
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export type Day05ShotProps = { shot: number; frame?: number };
export const Day05Shot: React.FC<Day05ShotProps> = ({ shot, frame }) => {
  const i = Math.max(0, Math.min(DAY05.length - 1, shot - 1));
  const f = frame ?? Math.round(d5Dur(i) * 0.6);
  return <AbsoluteFill><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%"><Framed i={i} f={f} still /></svg></AbsoluteFill>;
};
export const D5BW = 2370, D5BH = 1980;
const BOARD_F = [80, 40, 24, 40, 70, 30, 20, 14, 60, 50, 46, 16, 16, 16, 16, 16, 16, 16, 16, 16, 50, 40, 46];
export const Day05Board: React.FC = () => {
  const cw = 300, ch = 533, g = 40;
  return (
    <AbsoluteFill style={{ background: "#141418" }}>
      <svg viewBox={`0 0 ${D5BW} ${D5BH}`} width="100%" height="100%">
        <text x={g} y={52} fontFamily={BOLD} fontWeight={800} fontSize={34} fill="#eee">Day 5 · SCARS · {DAY05.length} shots · stills as framed in the video (timing is a placeholder until the song cues)</text>
        {DAY05.map((S, i) => {
          const x = g + (i % 7) * (cw + 30), y = 80 + Math.floor(i / 7) * (ch + 80);
          return (
            <g key={i}>
              <svg x={x} y={y} width={cw} height={ch} viewBox={`0 0 ${W} ${H}`}><Framed i={i} f={BOARD_F[i]} still /></svg>
              <rect x={x} y={y} width={cw} height={ch} fill="none" stroke="#444" strokeWidth={2} />
              <text x={x} y={y + ch + 30} fontFamily={BOLD} fontWeight={800} fontSize={18} fill="#ccc">{i + 1} · {S.t0.toFixed(1)}s · {S.label}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
export const _d5s = { FIRE, GRAVE_X, SOFA_X, REST_F, REST_B, F_CEM };
```

## engine/quiet/beats.ts
_Scene grammar (SceneBeat, camFor, loadStep, checkBeats)_

```ts
// Unsaid Stories · SceneBeat grammar (owner brief 2026-12-15).
// Every shot is PLANNED as a beat before it is staged: how close we are (framing), how the camera behaves,
// how heavy the motion feels (tempo), what the eye should land on (propFocus), the accent colour and the sound idea.
// Pure TypeScript, no imports: Node runs it directly for the checker (node tools/beats-check.mjs <file>).

export type Framing = "WIDE" | "MED" | "CU";
export type CameraMove = "STATIC_DRIFT" | "SLOW_ZOOM" | "SHAKE_IMPACT";
export type Tempo = "DELIBERATE_SLOW" | "HEAVY_LOAD" | "BRISK_CUT";

export type SceneBeat = {
  id: string;                 // short name, e.g. "river-grab"
  seconds: number;            // planned length on screen
  framing: Framing;
  camera: CameraMove;
  tempo: Tempo;
  propFocus?: string;         // what the eye lands on ("her hand at the waterline", "the burn")
  accentColor?: string;       // hex, e.g. "#ff7a2e" for fire/scar
  audioNote?: string;         // the sound idea for this beat
  key?: boolean;              // an emotional or prop beat the story hinges on
  actions?: number;           // separate things that happen in this shot (default 1)
  impact?: number;            // SHAKE_IMPACT: author frame (30 fps) of the hit
  crowd?: { count: number; pace: "still" | "slow" | "rush" };  // background people in the shot
};

/** Starting zoom for each framing (1 = the whole 1080x1920 set). */
export const FRAMING_ZOOM: Record<Framing, number> = { WIDE: 1.0, MED: 1.2, CU: 1.55 };

/** Motion presets for each tempo. Author frames (30 fps). */
export const TEMPO = {
  DELIBERATE_SLOW: { dissolveIn: 12, walkPhase: 0.08, sag: 0, minSec: 1.2 },
  HEAVY_LOAD: { dissolveIn: 0, walkPhase: 0.11, sag: 10, minSec: 1.2 },  // carrying: slower steps, the body dips on each footfall
  BRISK_CUT: { dissolveIn: 0, walkPhase: 0.16, sag: 0, maxSec: 1.2 },
} as const;

type Key = [number, number, number, number];   // [author frame, cam x, cam y, zoom], as the shot tables use

/** Camera for a beat: keys, hand-held drift, impact shake, dissolve-in. `at` = what the camera looks at (set coords). */
export const camFor = (b: SceneBeat, at: [number, number], durF: number, to?: [number, number]) => {
  const z = FRAMING_ZOOM[b.framing], [x, y] = at, [x2, y2] = to ?? at;
  const t = TEMPO[b.tempo];
  let cam: Key[], drift = 0, shake: [number, number][] | undefined;
  if (b.camera === "SLOW_ZOOM") { cam = [[0, x, y, z], [durF, x2, y2, z * 1.14]]; drift = 6; }
  else if (b.camera === "SHAKE_IMPACT") {
    const hit = b.impact ?? Math.round(durF * 0.3);
    cam = [[0, x, y, z], [hit, x, y, z * 1.1], [durF, x2, y2, z * 1.2]];
    shake = [[hit, b.framing === "CU" ? 22 : 16]];
  } else { cam = [[0, x, y, z], [durF, x2, y2, z * 1.04]]; drift = 10; }
  return { cam, drift, shake, dis: t.dissolveIn || undefined };
};

/** Loaded walking (HEAVY_LOAD): stride phase + how far the body dips this frame. */
export const loadStep = (f: number, tempo: Tempo = "HEAVY_LOAD") => {
  const t = TEMPO[tempo], phase = f * t.walkPhase;
  return { phase, sag: t.sag * Math.abs(Math.sin(phase * Math.PI)) };
};

export type BeatProblem = { id: string; level: "error" | "warn"; msg: string };

/** The owner's staging rules, checked before the storyboard gate. */
export const checkBeats = (beats: SceneBeat[]): BeatProblem[] => {
  const out: BeatProblem[] = [];
  const add = (id: string, level: "error" | "warn", msg: string) => out.push({ id, level, msg });
  for (const b of beats) {
    if (b.crowd) {
      if (b.crowd.count > 2) add(b.id, "error", `crowd of ${b.crowd.count}: leave it out or keep at most 2 figures, so the white hero stays the centre`);
      if (b.crowd.pace === "rush") add(b.id, "error", "rushing crowd: background figures move slow and damped (no sprinting past the hero)");
    }
    if (b.key && b.framing !== "CU") add(b.id, "error", `key beat framed ${b.framing}: show it in a CU`);
    if (b.key && b.camera !== "SLOW_ZOOM" && b.tempo !== "DELIBERATE_SLOW")
      add(b.id, "error", "key beat needs SLOW_ZOOM or DELIBERATE_SLOW pacing");
    if ((b.actions ?? 1) > 2 && b.framing === "WIDE") add(b.id, "error", `${b.actions} actions in one WIDE shot: split into a WIDE + a CU beat`);
    else if ((b.actions ?? 1) > 2) add(b.id, "warn", `${b.actions} actions in one shot: max 2 reads clearly`);
    const t = TEMPO[b.tempo] as { minSec?: number; maxSec?: number };
    if (t.minSec && b.seconds < t.minSec) add(b.id, "warn", `${b.tempo} beat is only ${b.seconds.toFixed(2)} s (plan >= ${t.minSec} s)`);
    if (t.maxSec && b.seconds > t.maxSec) add(b.id, "warn", `BRISK_CUT beat runs ${b.seconds.toFixed(2)} s (plan <= ${t.maxSec} s)`);
    if (b.camera === "SHAKE_IMPACT" && b.impact === undefined) add(b.id, "warn", "SHAKE_IMPACT without an impact frame (defaults to 30% in)");
    if (b.accentColor && !/^#[0-9a-fA-F]{6}$/.test(b.accentColor)) add(b.id, "error", `accentColor "${b.accentColor}" is not a #rrggbb hex`);
  }
  return out;
};
```

## src/Root.tsx
_Composition registry_

```tsx
import { Composition } from "remotion";
import { Expression, FaceVariant, SHEET_H, SHEET_W } from "../engine/characters/face";
import { ActionPose, FaceOption, FaceVariants, Lineup, Turnaround } from "./compositions/CharacterSheets";
import { ResProps, verticalSize } from "../engine/look/units";
import { FaceSheet, FaceSheetProps } from "./compositions/FaceSheet";
import { FaceCheck, FaceCheckProps } from "./compositions/FaceCheck";
import { GLInfo } from "./compositions/GLInfo";
import { LookTest, LookTestProps } from "./compositions/LookTest";
import { calculateShortMetadata, Short, ShortProps } from "./compositions/Short";
import { calculateShortV2Metadata, ShortV2, ShortV2Props } from "./compositions/ShortV2";
import { calculateVideoMetadata, Video, VideoProps } from "./compositions/Video";
import { ShotPreview, ShotPreviewProps } from "./compositions/ShotPreview";
import { BlenderShort, BlenderShortProps, calculateBlenderShortMetadata } from "./compositions/BlenderShort";
import { StressTest } from "./compositions/StressTest";
import { StyleTest, StyleTestProps } from "./compositions/StyleTest";
import { TalkTest, TalkTestProps } from "./compositions/TalkTest";
import { ToonCubeTest } from "./compositions/ToonCubeTest";
import { WorldTest, WorldTestProps } from "./compositions/WorldTest";
import { SceneId, ShipGuyScene } from "../engine/shipguy/scenes";
import { calcShipGuy, ShipGuyBoard, ShipGuyProps, ShipGuyVideo } from "../engine/shipguy/Video";
import { ShipGuyThumb } from "../engine/shipguy/Thumb";
import { ShipLook } from "../engine/shipguy/ships_hd";
import { GuyLab, GuyLabProps, guyLabLength } from "../engine/shipguy/guyLab";
import { calcShipGuyShort, ShipGuyShort, ShortProps as ShipGuyShortProps } from "../engine/shipguy/Short";
import { BackLab, BackLabProps } from "../engine/backwards/lab";
import { HowLab, HowLabProps } from "../engine/howwe/lab";
import { EATING_PLACEHOLDER, HowFrames, HowFramesProps } from "../engine/howwe/frames";
import { calcHowVideo, HowVideo, howVideoLength, HowVideoProps, Scene as HowScene } from "../engine/howwe/video";
import howDemo from "../engine/howwe/demo-scenes.json";
import { BH as QBH, BW as QBW, QuietBoard, QuietShot, QuietShotProps } from "../engine/quiet/shots";
import { SBH, SBW, StepsBoard, StepsShot, StepsShotProps } from "../engine/quiet/steps";
import { G_TOTAL, GBH, GBW, GrandpaBoard, GrandpaShot, GrandpaShotProps, GrandpaVideo, GrandpaVideoProps } from "../engine/quiet/grandpa";
import { D1_TOTAL, D1BH, D1BW, Day01Board, Day01Shot, Day01ShotProps, Day01Video, Day01VideoProps } from "../engine/quiet/day01";
import { CS_H, CS_W, Day01CastSheet } from "../engine/quiet/day01-cast";
import { D2SB_H, D2SB_W, Day02SetFull, Day02SetsBoard } from "../engine/quiet/day02-sets";
import { D3SB_H, D3SB_W, Day03SetFull, Day03SetsBoard } from "../engine/quiet/day03-sets";
import { D4SB_H, D4SB_W, Day04SetFull, Day04SetsBoard } from "../engine/quiet/day04-sets";
import { YSB_H, YSB_W, YearsSetFull, YearsSetsBoard } from "../engine/quiet/shelf-years-sets";
import { D5SB_H, D5SB_W, Day05SetFull, Day05SetsBoard } from "../engine/quiet/day05-sets";
import { D5IB_H, D5IB_W, Day05ItemsBoard } from "../engine/quiet/day05-props";
import { D5BH, D5BW, D5_FRAMES, Day05Board, Day05Shot, Day05Video } from "../engine/quiet/day05";
import { D5CF_H, D5CF_W, D5CS_H, D5CS_W, Day05CastFaces, Day05CastSheet } from "../engine/quiet/day05-cast";
import { D4IB_H, D4IB_W, Day04ItemsBoard } from "../engine/quiet/day04-props";
import { D4CF_H, D4CF_W, D4CS_H, D4CS_W, D4RT_H, D4RT_W, Day04CastFaces, Day04CastSheet, Day04RunTest } from "../engine/quiet/day04-cast";
import { D4BH, D4BW, D4_FRAMES, Day04Board, Day04Shot, Day04Video } from "../engine/quiet/day04";
import { D3IB_H, D3IB_W, Day03ItemsBoard } from "../engine/quiet/day03-props";
import { D3CF_H, D3CF_W, D3CS_H, D3CS_W, Day03CastFaces, Day03CastSheet } from "../engine/quiet/day03-cast";
import { D3BH, D3BW, D3_TOTAL, Day03Board, Day03Shot, Day03Video } from "../engine/quiet/day03";
import { D2_TOTAL, D2BH, D2BW, Day02Board, Day02Shot, Day02ShotProps, Day02Video, Day02VideoProps } from "../engine/quiet/day02";
import { D2CS_H, D2CS_W, Day02CastSheet } from "../engine/quiet/day02-cast";
import { D2IB_H, D2IB_W, Day02ItemsBoard } from "../engine/quiet/day02-props";
import { BH as BrandBH, BW as BrandBW, ChannelBanner, ChannelLogo, ChannelWatermark, LOGO, WM } from "../engine/quiet/brand";
import { Day01ItemsBoard, Day01SetsBoard, IB_H, IB_W, SB_H, SB_W } from "../engine/quiet/day01-sets";

// Vertical compositions take a `res` prop: 720 for previews (default), 1080 for finals.
// Final render: --props=engine/presets/res-1080.json
const vertical = {
  fps: 30,
  width: 720,
  height: 1280,
  defaultProps: { res: 720 } as ResProps,
  calculateMetadata: ({ props }: { props: ResProps }) => verticalSize(props.res),
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="ToonCubeTest" component={ToonCubeTest} durationInFrames={150} {...vertical} />
      <Composition id="StressTest" component={StressTest} durationInFrames={60} {...vertical} />
      <Composition
        id="FaceSheet"
        component={FaceSheet}
        durationInFrames={1}
        fps={30}
        width={SHEET_W}
        height={SHEET_H}
        defaultProps={{ character: "inspector", variant: "A" } as FaceSheetProps}
      />
      <Composition
        id="FaceVariants"
        component={FaceVariants}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ expression: "happy" as Expression, stokerExpression: "worried" as Expression }}
      />
      <Composition
        id="Turnaround"
        component={Turnaround}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ character: "inspector", variant: "D" as FaceVariant }}
      />
      <Composition
        id="StyleTest"
        component={StyleTest}
        durationInFrames={90}
        {...vertical}
        defaultProps={{ res: 720, preset: "day", variant: "D", safeArea: false } as StyleTestProps}
        calculateMetadata={({ props }: { props: StyleTestProps }) => verticalSize(props.res)}
      />
      <Composition
        id="TalkTest"
        component={TalkTest}
        durationInFrames={150}
        {...vertical}
        defaultProps={{ res: 720, variant: "D" } as TalkTestProps}
        calculateMetadata={({ props }: { props: TalkTestProps }) => verticalSize(props.res)}
      />
      <Composition
        id="LookTest"
        component={LookTest}
        durationInFrames={90}
        {...vertical}
        defaultProps={{ res: 720, option: "both", preset: "day", shot: "closeup", expression: "shocked" } as LookTestProps}
        calculateMetadata={({ props }: { props: LookTestProps }) => verticalSize(props.res)}
      />
      <Composition
        id="Short"
        component={Short}
        durationInFrames={300}
        fps={30}
        width={720}
        height={1280}
        defaultProps={{ res: 720, slug: "titanic-lifeboats" } as ShortProps}
        calculateMetadata={calculateShortMetadata}
      />
      <Composition
        id="ShortV2"
        component={ShortV2}
        durationInFrames={300}
        fps={30}
        width={720}
        height={1280}
        defaultProps={{ res: 720, slug: "titanic-lifeboats-v2" } as ShortV2Props}
        calculateMetadata={calculateShortV2Metadata}
      />
      <Composition
        id="BlenderShort"
        component={BlenderShort}
        durationInFrames={300}
        fps={30}
        width={720}
        height={1280}
        defaultProps={{ res: 720, slug: "trench-trap" } as BlenderShortProps}
        calculateMetadata={calculateBlenderShortMetadata}
      />
      <Composition
        id="Lineup"
        component={Lineup}
        durationInFrames={1}
        fps={30}
        width={2400}
        height={1200}
        defaultProps={{ ids: ["inspector", "worker", "perkins", "firefighter", "owner", "judge", "stoker"], crowd: true }}
      />
      <Composition id="ActionPose" component={ActionPose} durationInFrames={48} fps={30} width={400} height={480} defaultProps={{ action: "walk", character: "worker" }} />
      <Composition
        id="WorldTest"
        component={WorldTest}
        durationInFrames={90}
        {...vertical}
        defaultProps={{ res: 720, world: "factory", view: 0, preset: "interior", fire: 0, smoke: 0, people: true } as WorldTestProps}
        calculateMetadata={({ props }: { props: WorldTestProps }) => verticalSize(props.res)}
      />
      <Composition
        id="Video"
        component={Video}
        durationInFrames={300}
        fps={30}
        width={720}
        height={1280}
        defaultProps={{ res: 720, slug: "triangle-fire" } as VideoProps}
        calculateMetadata={calculateVideoMetadata}
      />
      <Composition id="FaceCheck" component={FaceCheck} durationInFrames={1} fps={30} width={2400} height={600} defaultProps={{ preset: "day", hatch: true } as FaceCheckProps} />
      <Composition id="FaceOption" component={FaceOption} durationInFrames={1} fps={30} width={1200} height={900} defaultProps={{ variant: "E" as FaceVariant }} />
      <Composition
        id="ShotPreview"
        component={ShotPreview}
        durationInFrames={90}
        {...vertical}
        defaultProps={{ res: 720, shot: "insp-eyes", preset: "night", face: "shocked" } as ShotPreviewProps}
        calculateMetadata={({ props }: { props: ShotPreviewProps }) => verticalSize(props.res)}
      />
      <Composition id="GLInfo" component={GLInfo} durationInFrames={1} fps={30} width={1600} height={240} />
      <Composition
        id="ShipGuyScene"
        component={ShipGuyScene}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ scene: "attack" as SceneId }}
      />
      <Composition
        id="ShipGuyVideo"
        component={ShipGuyVideo}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ slug: "seawise" } as ShipGuyProps}
        calculateMetadata={calcShipGuy}
      />
      <Composition
        id="ShipGuyShort"
        component={ShipGuyShort}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ slug: "seawise" } as ShipGuyShortProps}
        calculateMetadata={calcShipGuyShort}
      />
      <Composition id="GuyLab" component={GuyLab} durationInFrames={150} fps={30} width={1920} height={1080}
        defaultProps={{ demo: "hello" } as GuyLabProps}
        calculateMetadata={async ({ props }) => ({ durationInFrames: props.sheet || props.demo === "model" ? 1 : guyLabLength(props.demo) })} />
      <Composition id="ShipLook" component={ShipLook} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="BackLab" component={BackLab} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{ view: "sheet" } as BackLabProps} />
      <Composition id="QuietShot" component={QuietShot} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ shot: 1 } as QuietShotProps} />
      <Composition id="QuietBoard" component={QuietBoard} durationInFrames={1} fps={30} width={QBW} height={QBH} />
      <Composition id="StepsShot" component={StepsShot} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ shot: 1 } as StepsShotProps} />
      <Composition id="StepsBoard" component={StepsBoard} durationInFrames={1} fps={30} width={SBW} height={SBH} />
      <Composition id="GrandpaShot" component={GrandpaShot} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ shot: 1 } as GrandpaShotProps} />
      <Composition id="GrandpaVideo" component={GrandpaVideo} durationInFrames={G_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ audio: "" } as GrandpaVideoProps} />
      <Composition id="GrandpaBoard" component={GrandpaBoard} durationInFrames={1} fps={30} width={GBW} height={GBH} />
      <Composition id="Day01Shot" component={Day01Shot} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ shot: 1 } as Day01ShotProps} />
      <Composition id="Day01Video" component={Day01Video} durationInFrames={D1_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ audio: "" } as Day01VideoProps} />
      <Composition id="Day01Board" component={Day01Board} durationInFrames={1} fps={30} width={D1BW} height={D1BH} />
      <Composition id="Day01Sets" component={Day01SetsBoard} durationInFrames={1} fps={30} width={SB_W} height={SB_H} />
      <Composition id="Day01Cast" component={Day01CastSheet} durationInFrames={1} fps={30} width={CS_W} height={CS_H} />
      <Composition id="Day02Sets" component={Day02SetsBoard} durationInFrames={1} fps={30} width={D2SB_W} height={D2SB_H} />
      <Composition id="Day02SetFull" component={Day02SetFull} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ i: 0 }} />
      <Composition id="Day03Sets" component={Day03SetsBoard} durationInFrames={1} fps={30} width={D3SB_W} height={D3SB_H} />
      <Composition id="Day03SetFull" component={Day03SetFull} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ i: 0 }} />
      <Composition id="ShelfYearsSets" component={YearsSetsBoard} durationInFrames={1} fps={30} width={YSB_W} height={YSB_H} />
      <Composition id="ShelfYearsSetFull" component={YearsSetFull} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ i: 0 }} />
      <Composition id="Day05Sets" component={Day05SetsBoard} durationInFrames={1} fps={30} width={D5SB_W} height={D5SB_H} />
      <Composition id="Day05Board" component={Day05Board} durationInFrames={1} fps={30} width={D5BW} height={D5BH} />
      <Composition id="Day05Shot" component={Day05Shot} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ shot: 1 }} />
      <Composition id="Day05Video" component={Day05Video} durationInFrames={D5_FRAMES} fps={60} width={1080} height={1920} defaultProps={{}} />
      <Composition id="Day05Cast" component={Day05CastSheet} durationInFrames={1} fps={30} width={D5CS_W} height={D5CS_H} />
      <Composition id="Day05CastFaces" component={Day05CastFaces} durationInFrames={1} fps={30} width={D5CF_W} height={D5CF_H} />
      <Composition id="Day05Items" component={Day05ItemsBoard} durationInFrames={1} fps={30} width={D5IB_W} height={D5IB_H} />
      <Composition id="Day05SetFull" component={Day05SetFull} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ i: 0 }} />
      <Composition id="Day04Sets" component={Day04SetsBoard} durationInFrames={1} fps={30} width={D4SB_W} height={D4SB_H} />
      <Composition id="Day04SetFull" component={Day04SetFull} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ i: 0 }} />
      <Composition id="Day04Items" component={Day04ItemsBoard} durationInFrames={1} fps={30} width={D4IB_W} height={D4IB_H} />
      <Composition id="Day04Cast" component={Day04CastSheet} durationInFrames={1} fps={30} width={D4CS_W} height={D4CS_H} />
      <Composition id="Day04CastFaces" component={Day04CastFaces} durationInFrames={1} fps={30} width={D4CF_W} height={D4CF_H} />
      <Composition id="Day04RunTest" component={Day04RunTest} durationInFrames={1} fps={30} width={D4RT_W} height={D4RT_H} />
      <Composition id="Day04Video" component={Day04Video} durationInFrames={D4_FRAMES} fps={60} width={1080} height={1920} />
      <Composition id="Day04Shot" component={Day04Shot} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ shot: 1 }} />
      <Composition id="Day04Board" component={Day04Board} durationInFrames={1} fps={30} width={D4BW} height={D4BH} />
      <Composition id="Day03Items" component={Day03ItemsBoard} durationInFrames={1} fps={30} width={D3IB_W} height={D3IB_H} />
      <Composition id="Day03Cast" component={Day03CastSheet} durationInFrames={1} fps={30} width={D3CS_W} height={D3CS_H} />
      <Composition id="Day03CastFaces" component={Day03CastFaces} durationInFrames={1} fps={30} width={D3CF_W} height={D3CF_H} />
      <Composition id="Day03Video" component={Day03Video} durationInFrames={D3_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ audio: "" }} />
      <Composition id="Day03Shot" component={Day03Shot} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ shot: 1 }} />
      <Composition id="Day03Board" component={Day03Board} durationInFrames={1} fps={30} width={D3BW} height={D3BH} />
      <Composition id="Day02Video" component={Day02Video} durationInFrames={D2_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ audio: "" } as Day02VideoProps} />
      <Composition id="Day02Shot" component={Day02Shot} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ shot: 1 } as Day02ShotProps} />
      <Composition id="Day02Board" component={Day02Board} durationInFrames={1} fps={30} width={D2BW} height={D2BH} />
      <Composition id="Day02Cast" component={Day02CastSheet} durationInFrames={1} fps={30} width={D2CS_W} height={D2CS_H} />
      <Composition id="Day02Items" component={Day02ItemsBoard} durationInFrames={1} fps={30} width={D2IB_W} height={D2IB_H} />
      <Composition id="ChannelLogo" component={ChannelLogo} durationInFrames={1} fps={30} width={LOGO} height={LOGO} />
      <Composition id="ChannelBanner" component={ChannelBanner} durationInFrames={1} fps={30} width={BrandBW} height={BrandBH} defaultProps={{ guides: false }} />
      <Composition id="ChannelWatermark" component={ChannelWatermark} durationInFrames={1} fps={30} width={WM} height={WM} />
      <Composition id="Day01Items" component={Day01ItemsBoard} durationInFrames={1} fps={30} width={IB_W} height={IB_H} />
      <Composition id="HowLab" component={HowLab} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ look: "A", view: "board" } as HowLabProps} />
      <Composition id="HowFrames" component={HowFrames} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ view: "board" } as HowFramesProps} />
      <Composition id="HowVideo" component={HowVideo} durationInFrames={30} fps={30} width={1920} height={1080}
        defaultProps={{ scenes: howDemo.scenes as HowScene[], cats: { EATING_PLACEHOLDER }, audio: "howwe/kit-demo/mix.wav" } as HowVideoProps}
        calculateMetadata={async ({ props }) => ({ durationInFrames: howVideoLength(props.scenes) })} />
      <Composition id="HowVideoBuilt" component={HowVideo} durationInFrames={30} fps={30} width={1920} height={1080}
        defaultProps={{ slug: "demo2", scenes: [], cats: { EATING_PLACEHOLDER } } as HowVideoProps}
        calculateMetadata={calcHowVideo} />
      <Composition id="ShipGuyThumb" component={ShipGuyThumb} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ v: "A" }} />
      <Composition
        id="ShipGuyBoard"
        component={ShipGuyBoard}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ slug: "seawise", page: 0 } as ShipGuyProps}
        calculateMetadata={async (a) => ({ ...(await calcShipGuy(a)), durationInFrames: 1 })}
      />
    </>
  );
};
```

## remotion.config.ts
_Remotion config_

```ts
import { Config } from "@remotion/cli/config";

// Hardware-friendly defaults. Override per command with --gl / --concurrency.
// GL mode is chosen in Phase 1 from the WebGL test results (see PROGRESS.md).
Config.setChromiumOpenGlRenderer("angle");
Config.setConcurrency(2);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// heavy shots (many textured props + photo sky) can take longer than the 30 s default on this PC
Config.setDelayRenderTimeoutInMilliseconds(120000);
```

## src/index.ts
_Entry point_

```ts
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
```
