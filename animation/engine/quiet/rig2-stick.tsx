// Draws a solved Rig 2 skeleton with exactly the Day 1 Stick artwork (same widths, ink, body outline, shoes, face, draw order).
import React from "react";
import { tone, Look } from "./people";
import { Eye, Shoe } from "./day01-cast";
import { Pt, Solved } from "./rig2";

const INKC = "#121416", RAD = Math.PI / 180;
const HAIR: Record<string, string> = {
  short: "M-38,-438 C-40,-478 -6,-492 24,-486 C40,-482 50,-470 50,-458 C34,-468 14,-470 0,-466 C-14,-462 -26,-452 -34,-430 Z",
  messy: "M-40,-432 C-46,-470 -20,-494 8,-490 L14,-500 L22,-488 L34,-494 L36,-480 C46,-476 52,-466 50,-456 C36,-466 18,-468 2,-464 C-12,-460 -24,-448 -32,-428 Z",
  grey: "M-38,-436 C-40,-470 -14,-486 14,-484 C0,-474 -12,-462 -20,-446 C-26,-438 -32,-432 -38,-436 Z",
};
const Bone2: React.FC<{ a: Pt; b: Pt; c: Pt; w: number; col: string; ink: number; foot?: boolean }> = ({ a, b, c: c0, w, col, ink, foot }) => {
  const dx = b[0] - c0[0], dy = b[1] - c0[1], L = Math.hypot(dx, dy) || 1, c: Pt = foot ? [c0[0] + dx / L * 22, c0[1] + dy / L * 22] : c0;
  const P = [a, b, c].map((p) => p.join(",")).join(" ");
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points={P} stroke={INKC} strokeWidth={w + ink * 2} /><polyline points={P} stroke={col} strokeWidth={w} /></g>;
};
/** Optional slots (Day 15 on): hairD replaces the hair shape (helmet, bandana); head = drawn in the head frame over the face;
 *  torso = in the upper-body frame over the shirt (vest, wound); itemF/itemB = held props, in a frame at the hand (unrotated);
 *  armF = on the front upper arm (armband), in a frame at the shoulder rotated along the upper arm; handC = glove colour. */
export type RigSlots = { hairD?: string; hairC?: string; head?: React.ReactNode; torso?: React.ReactNode; itemF?: React.ReactNode; itemB?: React.ReactNode; itemBehind?: React.ReactNode; armF?: React.ReactNode; handC?: string; dim?: number; /** head size and limb thickness (1 = the normal man) */ headS?: number; fat?: number };
export const StickRig: React.FC<{ x: number; y: number; s?: number; look: Look; rig: Solved; eye?: Eye; brow?: number; ink?: number } & RigSlots> = ({ x, y, s = 1, look, rig: r, eye = "open", brow, ink = 3.2, hairD, hairC, head, torso, itemF, itemB, itemBehind, armF, handC, headS = 1, fat = 1 }) => {
  const back = (c: string) => tone(c, 0.82), front = (c: string) => tone(c, 1);
  const st = { stroke: INKC, strokeWidth: ink * 2, strokeLinejoin: "round" as const, paintOrder: "stroke" as const };
  const hand = (p: Pt, c: string) => <circle cx={p[0]} cy={p[1]} r={(handC ? 13 : 11) * (fat > 1 ? 1 + (fat - 1) * 0.6 : 1)} fill={handC ?? c} {...st} />;
  const upAng = (Math.atan2(r.elbowF[1] - r.shoulder[1], r.elbowF[0] - r.shoulder[0]) * 180) / Math.PI;
  // body outline of the original, carried by the bending spine
  const at = (px: number, py: number) => { const q = r.spine(-214 - py), a = q.a * RAD; return `${(q.p[0] + px * Math.cos(a)).toFixed(2)},${(q.p[1] + px * Math.sin(a)).toFixed(2)}`; };
  const quad = (a: Pt, b: Pt, c: Pt, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return at(u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]); });
  const side = (a: Pt, b: Pt, n = 30) => Array.from({ length: n + 1 }, (_, i) => at(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n));
  const body = "M" + [...quad([-24, -386], [0, -396], [26, -386]), ...side([26, -386], [24, -236]), ...quad([24, -236], [0, -226], [-22, -236]), ...side([-22, -236], [-24, -386])].join(" L") + " Z";
  const lower = `translate(${r.hip[0]} ${r.hip[1]}) rotate(${r.pose.hips}) translate(0 214)`;
  const upper = `translate(${r.shoulder[0]} ${r.shoulder[1]}) rotate(${r.chestAng}) translate(0 368)`;
  const hy = -440, e1: Pt = [24, hy - 4], e2: Pt = [44, hy - 2], k = brow ?? 0;
  const dy = eye === "down" ? 7 : eye === "soft" ? 3 : 0, ry = eye === "wide" ? 8 : eye === "down" ? 4.5 : eye === "soft" ? 5.5 : 6.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Bone2 foot a={r.hip} b={r.kneeB} c={r.footB} w={18 * fat} col={back(look.bottom)} ink={ink} />
      <Shoe x={r.footB[0]} y={r.footB[1]} c={back(look.shoe)} ink={ink} r={r.shoeB} />
      {itemBehind}
      <Bone2 a={r.shoulder} b={r.elbowB} c={r.handB} w={15 * fat} col={back(look.top)} ink={ink} />
      {hand(r.handB, handC ? tone(handC, 0.82) : back(look.skin))}
      {itemB && <g transform={`translate(${r.handB[0]} ${r.handB[1]})`}>{itemB}</g>}
      <g transform={upper} strokeLinecap="round"><line x1={2} y1={-372} x2={4} y2={-404} stroke={INKC} strokeWidth={14 + ink * 2} /><line x1={2} y1={-372} x2={4} y2={-404} stroke={front(look.skin)} strokeWidth={14} /></g>
      <path d={body} fill={front(look.top)} {...st} />
      <g transform={lower}><path d="M-22,-246 L24,-246 L24,-208 Q0,-200 -22,-208 Z" fill={front(look.bottom)} {...st} /></g>
      {torso && <g transform={upper}>{torso}</g>}
      <Bone2 foot a={r.hip} b={r.kneeF} c={r.footF} w={18 * fat} col={front(look.bottom)} ink={ink} />
      <Shoe x={r.footF[0]} y={r.footF[1]} c={front(look.shoe)} ink={ink} r={r.shoeF} />
      <g transform={`${upper} rotate(${r.pose.neck} 4 -400)${headS !== 1 ? ` translate(4 -400) scale(${headS}) translate(-4 400)` : ""}`}>
        <circle cx={4} cy={hy} r={46} fill={front(look.skin)} {...st} />
        {(hairD ?? HAIR[look.style]) && <path d={hairD ?? HAIR[look.style]} fill={front(hairC ?? look.hair)} stroke={INKC} strokeWidth={ink * 1.6} strokeLinejoin="round" />}
        {brow !== undefined && <g stroke={INKC} strokeWidth={4.2} strokeLinecap="round" fill="none">
          <path d={`M${e1[0] - 8},${e1[1] - 15 + k * 2} L${e1[0] + 6},${e1[1] - 17 - k * 7}`} /><path d={`M${e2[0] - 5},${e2[1] - 17 - k * 7} L${e2[0] + 8},${e2[1] - 15 + k * 2}`} /></g>}
        {eye === "shut" ? <g fill="none" stroke={INKC} strokeWidth={3.5} strokeLinecap="round"><path d={`M${e1[0] - 6},${e1[1]} q6,5 12,0`} /><path d={`M${e2[0] - 5},${e2[1]} q5,5 10,0`} /></g>
          : eye !== "none" && <g><ellipse cx={e1[0]} cy={e1[1] + dy} rx={4.6} ry={ry} fill={INKC} /><ellipse cx={e2[0]} cy={e2[1] + dy} rx={4} ry={ry * 0.92} fill={INKC} /></g>}
        {head}
      </g>
      <Bone2 a={r.shoulder} b={r.elbowF} c={r.handF} w={15 * fat} col={front(look.top)} ink={ink} />
      {armF && <g transform={`translate(${r.shoulder[0]} ${r.shoulder[1]}) rotate(${upAng})`}>{armF}</g>}
      {itemF && <g transform={`translate(${r.handF[0]} ${r.handF[1]})`}>{itemF}</g>}
      {hand(r.handF, handC ?? front(look.skin))}
    </g>
  );
};
