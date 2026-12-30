// Day 14 ("ADVANCE", sword era) cast + props. Same line style and scale as Day 13: a person ~490 px at s = 1 (1 m ~ 280 px).
//   CMD14     Day 13's commander face (scar, stubble), bare head with cropped grey hair, dark steel plate, a dark-olive cape, a sword.
//   Horse14   real size: withers ~1.62 m (455 px), body ~2.5 m. Side view facing right, origin = ground under the girth.
//             Legs are 2-bone IK to hoof targets, so stance hooves stay planted. Poses: stand, gallop(p), rear, plus neck/head angles.
//   KNIGHT14  our men: nasal helmet + mail coif, faces showing, olive surcoat, sword + kite shield. SQUIRE14 = the young, scared one.
//   BLACK14   the enemy: black plate, a closed great helm with a thin visor slit (faceless), spear. No symbols.
//   Banner = Day 13's red flag (Flag13). Red only on the banner and blood.
import React from "react";
import { AbsoluteFill } from "remotion";
import { BOLD, Limb } from "./kit";
import { Stick, type Eye } from "./day01-cast";
import { OnHead, OnBody, Dirt } from "./day08-cast";
import { runCycle } from "./day04-cast";
import { Lit10 } from "./day10-keys";
import { Stubble } from "./day12-cast";
import { FACE, Mouth, Scar, Wound, Hit13, Flag13, type Face13, RAISE_F, KNEEL, PUSHUP_F } from "./day13-cast";

type P = [number, number]; type Arm = [P, P]; type Look = React.ComponentProps<typeof Stick>["look"];
type Legs = React.ComponentProps<typeof Stick>["legsCustom"];
const INK = "#121416";
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const tone = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`; };

/* ---------- looks ---------- */
export const CMD14: Look = { skin: "#ffffff", hair: "#8d918c", style: "bald", top: "#7f8790", bottom: "#5d646c", shoe: "#363b41" };
export const CAPE14 = "#3f4636", GOLD14 = "#c9a640", STEEL14 = "#9aa3ac", BLADE14 = "#e3e9ee";
export const KNIGHT14: Look[] = [
  { skin: "#e9ecee", hair: "#8a9097", style: "bald", top: "#6f7764", bottom: "#7b8087", shoe: "#2f3235" },
  { skin: "#c9ced2", hair: "#7f858c", style: "bald", top: "#636b59", bottom: "#72777e", shoe: "#2a2d30" },
  { skin: "#b6bbc0", hair: "#868c93", style: "bald", top: "#5b634f", bottom: "#6d7279", shoe: "#2c2f32" },
];
export const SQUIRE14: Look = { skin: "#f4f6f7", hair: "#6b4a30", style: "bald", top: "#8a6e50", bottom: "#6b5a46", shoe: "#3a2f26" };
export const BLACK14: Look = { skin: "#2e3034", hair: "#1c1e21", style: "bald", top: "#2b2e32", bottom: "#222528", shoe: "#141618" };

/** cropped grey hair on the bare head (head circle (4,-440) r 46) */
const CROP14 = "M-44,-438 C-46,-476 -16,-492 12,-490 C34,-489 50,-476 51,-462 C40,-470 22,-474 6,-472 C-10,-470 -26,-462 -34,-446 C-38,-440 -42,-436 -44,-438 Z";
/** the nasal helmet: a low steel cone; the nose bar + rivets are drawn on the head */
const NASAL14 = "M-46,-450 C-44,-490 -12,-516 10,-520 C34,-514 54,-490 56,-452 L56,-446 L-46,-446 Z";
const SQUIRE_HAIR = "M-46,-432 C-50,-474 -18,-494 12,-492 C38,-490 54,-472 52,-452 C44,-462 30,-466 16,-462 C4,-472 -16,-468 -30,-452 C-36,-446 -42,-438 -46,-432 Z";

/* ---------- props (origin = the grip, pointing up at r = 0) ---------- */
/** an arming sword: ~0.95 m (blade 230 px), gold cross-guard + pommel */
export const Sword14: React.FC<{ x: number; y: number; r?: number; s?: number; glint?: number; blood?: number }> = ({ x, y, r = 0, s = 1, glint = 0.7, blood = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-7,-24 L7,-24 L5,-250 L0,-268 L-5,-250 Z" fill={BLADE14} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M0,-30 L0,-244" stroke="#9aa6b0" strokeWidth={2.2} />
    {glint > 0 && <path d="M-3,-60 L-3,-200" stroke="#ffffff" strokeWidth={2.4} opacity={glint} strokeLinecap="round" />}
    {blood > 0 && <path d="M-6,-200 L6,-196 L5,-250 L0,-268 L-5,-250 Z" fill="#c41e24" opacity={0.8 * blood} />}
    <rect x={-34} y={-30} width={68} height={10} rx={4} fill={GOLD14} stroke={INK} strokeWidth={2.4} />
    <rect x={-5} y={-22} width={10} height={40} rx={3} fill="#4a3424" stroke={INK} strokeWidth={2.2} />
    <circle cx={0} cy={22} r={8} fill={GOLD14} stroke={INK} strokeWidth={2.2} />
  </g>
);
/** a kite shield ~0.9 m, olive with a pale border, held on the far arm (drawn over the body) */
export const Shield14: React.FC<{ x: number; y: number; r?: number; s?: number; dark?: boolean; arrows?: number }> = ({ x, y, r = 0, s = 1, dark, arrows = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-62,-120 Q0,-138 62,-120 Q64,10 0,130 Q-64,10 -62,-120 Z" fill={dark ? "#26292d" : "#5a6349"} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
    <path d="M-48,-108 Q0,-122 48,-108 Q50,6 0,108 Q-50,6 -48,-108 Z" fill="none" stroke={dark ? "#43474d" : "#b9b08c"} strokeWidth={5} />
    <path d="M-30,-60 Q-10,-80 20,-70" stroke="#ffffff" strokeWidth={4} opacity={0.18} fill="none" strokeLinecap="round" />
    {Array.from({ length: arrows }, (_, k) => <g key={k} transform={`translate(${[-18, 22, 2][k % 3]} ${[-50, -10, 40][k % 3]}) rotate(${[-30, -40, -22][k % 3]})`}><path d="M0,0 L-70,0" stroke="#6b5236" strokeWidth={4} /><path d="M-70,0 l-12,-8 l4,8 l-4,8 Z" fill="#d8d2c4" stroke={INK} strokeWidth={1.4} /></g>)}
  </g>
);
/** a 2.4 m spear (670 px), origin = the front hand */
export const Spear14: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-5} y={-420} width={10} height={650} rx={4} fill="#4a3a2a" stroke={INK} strokeWidth={2.4} />
    <path d="M0,-488 L12,-430 L0,-418 L-12,-430 Z" fill={STEEL14} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
  </g>
);

/* ---------- faces on the head frame ---------- */
const NasalBits: React.FC = () => (
  <g>
    <path d="M-46,-456 L56,-456 L56,-446 L-46,-446 Z" fill="#6c737b" stroke={INK} strokeWidth={2.4} />
    <path d="M30,-450 L38,-450 L37,-418 L31,-418 Z" fill="#7d858e" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
    {[-30, -6, 18, 46].map((xx) => <circle key={xx} cx={xx} cy={-451} r={2.4} fill="#c7ccd1" />)}
    <path d="M-20,-506 Q0,-514 20,-506" stroke="#ffffff" strokeWidth={3} opacity={0.25} fill="none" strokeLinecap="round" />
  </g>
);
/** mail coif round the back of the head and the jaw */
const Coif: React.FC = () => (
  <g fill="none" strokeLinecap="round">
    <path d="M-46,-448 Q-54,-404 -22,-392 Q6,-384 40,-392" stroke={INK} strokeWidth={14} />
    <path d="M-46,-448 Q-54,-404 -22,-392 Q6,-384 40,-392" stroke="#8b9097" strokeWidth={9} />
    <path d="M-46,-448 Q-54,-404 -22,-392 Q6,-384 40,-392" stroke="#5b6066" strokeWidth={9} strokeDasharray="2 5" />
  </g>
);
/** the closed great helm: flat top, a thin visor slit with a faint glow, breathing holes. Faceless. */
const GreatHelm: React.FC<{ glow?: number }> = ({ glow = 0.5 }) => (
  <g>
    <path d="M-46,-484 Q-44,-498 4,-500 Q52,-498 56,-484 L58,-404 Q4,-392 -46,-402 Z" fill="#26292d" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M-46,-484 Q4,-492 56,-484" stroke="#4a4f56" strokeWidth={3} fill="none" />
    <path d="M6,-450 L58,-452" stroke="#0a0b0c" strokeWidth={7} strokeLinecap="round" />
    {glow > 0 && <path d="M12,-450 L54,-452" stroke="#ff7a3a" strokeWidth={2.2} opacity={glow} strokeLinecap="round" />}
    <path d="M30,-476 L30,-406" stroke="#3a3e44" strokeWidth={3} />
    {[-430, -420, -410].map((yy) => <g key={yy}>{[40, 48].map((xx) => <circle key={xx} cx={xx} cy={yy} r={2} fill="#0a0b0c" />)}</g>)}
    <path d="M-30,-490 Q-10,-494 8,-492" stroke="#ffffff" strokeWidth={3} opacity={0.18} fill="none" strokeLinecap="round" />
  </g>
);

/* ---------- figures ---------- */
type FigP = { x: number; y: number; s?: number; flip?: boolean; lean?: number; tilt?: number; face?: Face13; armF?: Arm; armB?: Arm; holdF?: React.ReactNode; holdB?: React.ReactNode; holdM?: React.ReactNode; legsCustom?: Legs; footRoll?: boolean; eye?: Eye; blood?: number; dirt?: number; t?: number };
const offOf = (p: FigP) => (p.legsCustom as { off?: number } | undefined)?.off ?? 0;
const at = (p: FigP) => ({ x: p.x, y: p.y, s: p.s, flip: p.flip, lean: p.lean, tilt: p.tilt, off: offOf(p) });
/** a round steel pauldron on the near shoulder (drawn over the arm) */
const Pauldron: React.FC<{ c?: string }> = ({ c = "#8a929b" }) => <g><path d="M-26,-372 Q-24,-404 6,-404 Q36,-402 36,-370 Q22,-354 4,-354 Q-16,-354 -26,-372 Z" fill={c} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" /><path d="M-18,-366 Q6,-378 30,-366" stroke={INK} strokeWidth={2} fill="none" /><path d="M-10,-394 Q6,-400 22,-394" stroke="#ffffff" strokeWidth={3} opacity={0.3} fill="none" strokeLinecap="round" /></g>;
/** breastplate ridge, a sword belt with a gold buckle, hip plates */
const Plate: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <g>
    <path d="M8,-384 Q14,-330 8,-276" stroke={dark ? "#43474d" : "#c4cbd2"} strokeWidth={3} fill="none" opacity={0.7} />
    <path d="M-24,-262 L26,-262 L26,-250 L-24,-250 Z" fill={dark ? "#141618" : "#4a3424"} stroke={INK} strokeWidth={2.2} />
    {!dark && <rect x={0} y={-264} width={12} height={16} rx={2} fill={GOLD14} stroke={INK} strokeWidth={1.6} />}
    {[-244, -232].map((yy) => <path key={yy} d={`M-24,${yy} L26,${yy} L24,${yy + 12} L-22,${yy + 12} Z`} fill={dark ? "#2b2e32" : "#727a83"} stroke={INK} strokeWidth={2} strokeLinejoin="round" />)}
  </g>
);
/** the cape, behind the body; wind 0 = hanging, 1 = streaming back (gallop) */
export const Cape14: React.FC<FigP & { wind?: number }> = ({ wind = 0, t = 0, ...p }) => {
  const w = wind, f = Math.sin(t * 7) * 8 * w;
  const tip: P = [mix(-46, -230, w), mix(-150, -330, w) + f], mid: P = [mix(-60, -150, w), mix(-260, -330, w) - f * 0.6];
  return <OnBody {...at(p)}><path d={`M-20,-386 Q${mid[0]},${mid[1] - 40} ${tip[0]},${tip[1]} Q${tip[0] + 40},${tip[1] + 30 + 10 * w} ${mix(10, -40, w)},${mix(-150, -280, w)} L22,-380 Z`} fill={CAPE14} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d={`M-8,-370 Q${mid[0] + 10},${mid[1]} ${tip[0] + 20},${tip[1] + 14}`} stroke="#2c3126" strokeWidth={5} fill="none" opacity={0.5} /></OnBody>;
};

export const Commander14: React.FC<FigP & { wind?: number; cape?: boolean }> = ({ face = "calm", blood = 0, dirt = 0, wind = 0, cape = true, ...p }) => {
  const f = FACE[face];
  return (
    <g>
      {cape && <Cape14 {...p} wind={wind} />}
      <Stick {...p} look={CMD14} hairD={CROP14} eye={p.eye ?? f.eye} brow={f.brow}
        holdM={<g><Plate /><Hit13 o={blood} at={[-4, -318]} />{p.holdM}</g>}
        holdF={<g><Pauldron />{p.holdF}</g>} />
      <OnHead {...at(p)}><Stubble /><Scar /><Mouth face={face} /><Wound o={blood} />{dirt > 0 && <Dirt o={dirt} />}</OnHead>
    </g>
  );
};
export const Knight14: React.FC<FigP & { v?: number; squire?: boolean }> = ({ face = "calm", blood = 0, dirt = 0, v = 0, squire, ...p }) => {
  const f = FACE[face], look = squire ? SQUIRE14 : KNIGHT14[v % 3];
  return (
    <g>
      <Stick {...p} look={look} hairD={squire ? SQUIRE_HAIR : NASAL14} eye={p.eye ?? f.eye} brow={f.brow}
        holdM={<g>{squire ? <path d="M-24,-262 L26,-262 L26,-252 L-24,-252 Z" fill="#4a3826" stroke={INK} strokeWidth={2} /> : <path d="M-26,-262 L28,-262 L28,-250 L-26,-250 Z" fill="#3a2e22" stroke={INK} strokeWidth={2} />}<Hit13 o={blood} at={[-4, -318]} />{p.holdM}</g>} />
      <OnHead {...at(p)}>
        <Mouth face={face} />{!squire && <NasalBits />}{dirt > 0 && <Dirt o={dirt} />}
        {squire && face === "fear" && [0, 1].map((k) => { const u = (((p.t ?? 0) * 0.6 + k * 0.5) % 1); return <path key={k} d={`M${-8 + k * 58},${-462 + u * 34} q4,6 0,9 q-4,-3 0,-9 Z`} fill="#cfe4f7" stroke={INK} strokeWidth={1.4} opacity={1 - u} />; })}
      </OnHead>
    </g>
  );
};
export const Black14: React.FC<FigP & { glow?: number }> = ({ blood = 0, glow, ...p }) => (
  <g>
    <Stick {...p} look={BLACK14} hairD={undefined} eye="none" holdM={<g><Plate dark /><Hit13 o={blood} at={[-4, -318]} />{p.holdM}</g>} holdF={<g><Pauldron c="#33373c" />{p.holdF}</g>} />
    <OnHead {...at(p)}><GreatHelm glow={glow} /></OnHead>
  </g>
);

/* ---------- the horse ---------- */
export type HorseCoat = { coat: string; mane: string; hoof: string; sock?: string };
export const GREY14: HorseCoat = { coat: "#dfe2e4", mane: "#5d6166", hoof: "#3a3633", sock: "#c9cdd0" };
export const BAY14: HorseCoat = { coat: "#7a5236", mane: "#231912", hoof: "#2a2420" };
export const BLACKH14: HorseCoat = { coat: "#2c2e31", mane: "#141517", hoof: "#111213" };
export type HorseP = {
  x: number; y: number; s?: number; flip?: boolean; c?: HorseCoat;
  /** gallop phase (strides, any real; one stride per unit) and amount 0..1 */ p?: number; g?: number;
  /** rear 0..1 (front legs up, ~40 deg) */ rear?: number;
  /** neck raise (deg, + = up) and head nod (deg, + = nose down) */ neck?: number; head?: number;
  /** time (s) for mane / tail / kicking */ t?: number;
  tack?: boolean; armor?: boolean; cloth?: string; rider?: React.ReactNode; dim?: number; eye?: "open" | "wide";
  /** knocked down: front / hind half on the ground 0..1 (legs fold under); struggle 0..1 = legs thrash while down */ downF?: number; downH?: number; struggle?: number;
  /** fireball burns: scorched coat + singed cloth 0..1; id for the clip */ scorch?: number; id?: string;
};
/** a tapered limb segment (thick at the body, thin at the joint) with the ink outline */
const Taper: React.FC<{ a: P; b: P; w1: number; w2: number; c: string }> = ({ a, b, w1, w2, c }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  const q = (pt: P, w: number, k: number) => `${pt[0] + nx * w * k / 2},${pt[1] + ny * w * k / 2}`;
  // the top end is hidden in the body: fill it, but ink only the two sides and the joint end (no seam over the flank)
  return <g><path d={`M${q(a, w1, 1)} L${q(b, w2, 1)} A${w2 / 2},${w2 / 2} 0 0 1 ${q(b, w2, -1)} L${q(a, w1, -1)} A${w1 / 2},${w1 / 2} 0 0 1 ${q(a, w1, 1)} Z`} fill={c} />
    <path d={`M${q(a, w1, 1)} L${q(b, w2, 1)} A${w2 / 2},${w2 / 2} 0 0 1 ${q(b, w2, -1)} L${q(a, w1, -1)}`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" /></g>;
};
const ik = (H: P, T: P, l1: number, l2: number, bend: number): [P, P] => {
  const dx = T[0] - H[0], dy = T[1] - H[1], d = Math.hypot(dx, dy) || 1;
  const dm = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 1, d)), ux = dx / d, uy = dy / d;
  const a = (l1 * l1 - l2 * l2 + dm * dm) / (2 * dm), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [[H[0] + ux * a - uy * h * bend, H[1] + uy * a + ux * h * bend], [H[0] + ux * dm, H[1] + uy * dm]];
};
const rot = (q: P, c: P, deg: number): P => { const a = (deg * Math.PI) / 180, x = q[0] - c[0], y = q[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
/** the seat: a rider Stick drawn at (0,0) sits here (in the horse's body frame) */
export const SEAT14: P = [6, -236];
/** a rider's legs on horseback (Stick hip at (0,-214)): knee forward, foot in the stirrup */
export const RIDE14: NonNullable<Legs> = { F: [[58, -132], [34, -36]], B: [[48, -128], [24, -34]], off: 0 };
type LegDef = { hip: P; x0: number; l1: number; l2: number; bend: number; ph: number; front: boolean; far: boolean; w1: number };
const HLEGS: LegDef[] = [
  { hip: [-200, -326], x0: -222, l1: 190, l2: 128, bend: 1, ph: 0.0, front: false, far: true, w1: 84 },
  { hip: [-186, -322], x0: -196, l1: 190, l2: 128, bend: 1, ph: 0.1, front: false, far: false, w1: 84 },
  { hip: [176, -306], x0: 186, l1: 150, l2: 128, bend: -1, ph: 0.3, front: true, far: true, w1: 62 },
  { hip: [192, -302], x0: 210, l1: 150, l2: 128, bend: -1, ph: 0.42, front: true, far: false, w1: 62 },
];
/** pastern: fetlock -> hoof */ const PAST = 38;
/** swing paths of a hoof (x in units of the stance half-length R, y px), q 0..1 from lift-off to touch-down.
 *  front: the hoof flicks up behind, folds high under the chest (knee forward), then reaches out nearly straight and lands;
 *  hind: the hoof kicks up behind (hock flexed), swings forward low under the belly, reaches and lands */
const FRONT_SWING: P[] = [[-1, 0], [-1.1, -80], [-0.35, -150], [0.85, -145], [1.35, -55], [1, 0]];
const HIND_SWING: P[] = [[-1, 0], [-1.15, -100], [-0.55, -130], [0.2, -95], [1.05, -35], [1, 0]];
const crPath = (k: P[], q: number): P => {
  const n = k.length - 1, x = Math.min(n - 1e-6, Math.max(0, q * n)), i = Math.floor(x), t = x - i;
  const p0 = k[Math.max(0, i - 1)], p1 = k[i], p2 = k[i + 1], p3 = k[Math.min(n, i + 2)];
  const c = (a: number, b: number, cc: number, d: number) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t * t + (-a + 3 * b - 3 * cc + d) * t * t * t);
  return [c(p0[0], p1[0], p2[0], p3[0]), Math.min(0, c(p0[1], p1[1], p2[1], p3[1]))];
};
export const Horse14: React.FC<HorseP> = ({ x, y, s = 1, flip, c = GREY14, p = 0, g = 0, rear = 0, neck = 0, head = 0, t = 0, tack = true, armor = false, cloth = CAPE14, rider, dim = 1, eye = "open", downF = 0, downH = 0, struggle = 0, scorch = 0, id = "h14" }) => {
  const TAU = Math.PI * 2;
  const dn = (downF + downH) / 2;
  const bob = -26 * g * Math.cos(TAU * (p - 0.55)) + 38 * rear + 205 * dn, pitch = 6 * g * Math.sin(TAU * (p + 0.1)) + 26 * (downF - downH), rearDeg = 40 * rear;
  const str = 0.04 * g * Math.sin(TAU * (p + 0.3));
  const PIV: P = [-196, -322], CEN: P = [0, -350];
  const tf = (q: P): P => { const q0: P = [CEN[0] + (q[0] - CEN[0]) * (1 + str), q[1]], a = rot(q0, PIV, -rearDeg), b = rot(a, CEN, pitch); return [b[0], b[1] + bob]; };
  const bodyT = `translate(0 ${bob}) rotate(${pitch} ${CEN[0]} ${CEN[1]}) rotate(${-rearDeg} ${PIV[0]} ${PIV[1]}) translate(${CEN[0]} 0) scale(${1 + str} 1) translate(${-CEN[0]} 0)`;
  const coat = (k: number) => tone(c.coat, k * dim), mane = tone(c.mane, dim), hoofC = tone(c.hoof, dim);
  const leg = (L: LegDef) => {
    const u = (((p + L.ph) % 1) + 1) % 1, ST = 0.38, R = 150;
    let gx: number, gy: number, sw = 0;
    if (u < ST) { gx = L.x0 + R * (1 - (2 * u) / ST); gy = 0; } else { const q = (u - ST) / (1 - ST), [sx, sy] = crPath(L.front ? FRONT_SWING : HIND_SWING, q); gx = L.x0 + sx * R; gy = sy; sw = Math.sin(Math.PI * Math.min(1, q * 1.4)); }
    let T: P = [mix(L.x0, gx, g), mix(0, gy, g)]; sw *= g;
    if (rear > 0) {
      if (L.front) { const k = Math.sin(t * 9 + (L.far ? 1.4 : 0)) * 26; T = [mix(T[0], tf([L.hip[0] + 70 + k, L.hip[1] + 196])[0], rear), mix(T[1], tf([L.hip[0] + 70 + k, L.hip[1] + 196])[1], rear)]; sw = Math.max(sw, rear); }
      else T = [mix(T[0], L.x0 + 46, rear), T[1] * (1 - rear)];
    }
    // knocked down: the legs fold under the body (front hooves tucked forward, hind tucked under the belly), thrashing
    const dk = L.front ? downF : downH;
    if (dk > 0) { const th = struggle * Math.sin(t * 13 + L.ph * 9) * 40, fold: P = L.front ? [L.x0 + 110 + th, -4 - Math.max(0, th) * 0.6] : [L.x0 + 170 + th * 0.7, -4];
      T = [mix(T[0], fold[0], dk), mix(T[1], fold[1], dk)]; sw = Math.max(sw, dk * 0.7); }
    // the fetlock sits above the hoof; in the stance it sinks back, in the swing the hoof curls back under it
    const Fk: P = [T[0] + mix(-12, 20, sw), T[1] - PAST + 6 * (1 - sw)];
    const H = tf(L.hip), [K, F] = ik(H, Fk, L.l1, L.l2, L.bend);
    const ha = Math.atan2(T[1] - F[1], T[0] - F[0]) * 180 / Math.PI - 90, ground = T[1] > -6 && dk < 0.3 ? 1 : 0;
    const Hf: P = [F[0] + (T[0] - F[0]) * 0.86, F[1] + (T[1] - F[1]) * 0.86];
    const col = L.far ? coat(0.8) : coat(1);
    return (
      <g key={`${L.front}${L.far}`}>
        <Taper a={H} b={K} w1={L.w1} w2={L.front ? 30 : 32} c={col} />
        <Taper a={K} b={F} w1={L.front ? 28 : 30} w2={22} c={col} />
        {c.sock && !L.far && <Taper a={[mix(K[0], F[0], 0.55), mix(K[1], F[1], 0.55)]} b={F} w1={24} w2={22} c={tone(c.sock, dim)} />}
        <circle cx={F[0]} cy={F[1]} r={10.5} fill={c.sock && !L.far ? tone(c.sock, dim) : col} stroke={INK} strokeWidth={3} />
        <Limb p={[F, Hf]} w={18} c={c.sock && !L.far ? tone(c.sock, dim) : col} o={5} />
        <g transform={`translate(${T[0]} ${T[1]}) rotate(${ground ? 0 : ha})`}><path d="M-17,-16 L13,-16 L19,6 L-19,6 Z" fill={L.far ? tone(c.hoof, 0.8 * dim) : hoofC} stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>
      </g>
    );
  };
  const far = HLEGS.filter((L) => L.far), near = HLEGS.filter((L) => !L.far);
  const tailSw = Math.sin(t * 4) * 10, tailW = Math.min(1, g + rear * 0.6);
  const neckA = neck + 10 * rear + 9 * g * Math.sin(TAU * (p + 0.05)) - 18 * downF + 10 * struggle * Math.sin(t * 5), nod = head + 8 * g * Math.sin(TAU * (p + 0.35));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={300} ry={22} fill="#000" opacity={0.18 * (1 - 0.4 * g)} />
      {far.map(leg)}
      <g transform={bodyT}>
        {/* tail: hangs at rest, streams back at the gallop */}
        <path d={`M-262,-416 Q${mix(-320, -360, tailW)},${mix(-380, -430, tailW) + tailSw} ${mix(-300, -480, tailW)},${mix(-170, -360, tailW) + tailSw * 2} Q${mix(-270, -440, tailW)},${mix(-200, -330, tailW)} ${mix(-250, -300, tailW)},${mix(-330, -380, tailW)} Z`} fill={mane} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
        {/* neck + head (rotated about the withers), drawn before the body so the chest overlaps */}
        <g transform={`rotate(${-neckA} 200 -410) translate(200 -410) scale(0.9) translate(-200 410)`}>
          <path d="M120,-462 C150,-560 240,-668 326,-664 L392,-586 C356,-548 304,-470 280,-326 L180,-320 Z" fill={coat(0.98)} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
          <path d="M112,-468 C138,-574 234,-686 330,-670 L340,-648 C250,-654 168,-560 150,-458 Z" fill={mane} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          {scorch > 0 && <path d="M200,-330 C220,-420 270,-500 330,-560 L370,-560 C330,-500 300,-420 280,-330 Z" fill="#1a120c" opacity={0.45 * scorch} />}
          {[0, 1, 2, 3].map((k) => { const q = 0.16 + k * 0.2, xx = mix(132, 316, q) - 34 * Math.sin(Math.PI * q), yy = mix(-470, -664, q) - 40 * Math.sin(Math.PI * q); return <path key={k} d={`M${xx},${yy} q${-26 - 6 * g},${12 + Math.sin(t * 6 + k) * 6} ${-36 - 14 * g},${34}`} stroke={mane} strokeWidth={9} fill="none" strokeLinecap="round" />; })}
          <g transform={`rotate(${nod} 350 -640)`}>
            <path d="M326,-664 C352,-690 396,-670 416,-636 L486,-552 Q498,-528 480,-512 L444,-502 Q424,-502 410,-514 Q392,-536 380,-552 Q344,-562 330,-596 Q316,-630 326,-664 Z" fill={coat(1)} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
            <path d="M334,-668 L330,-704 L354,-676 Z M350,-672 L352,-706 L368,-670 Z" fill={coat(0.92)} stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
            <path d="M330,-668 Q348,-660 360,-640" stroke={mane} strokeWidth={8} fill="none" strokeLinecap="round" />
            {armor && <g><path d="M362,-668 Q400,-664 424,-626 L476,-560 Q474,-540 458,-544 L404,-600 Q372,-630 362,-668 Z" fill={scorch > 0.5 ? "#5a5653" : "#8f979f"} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" /><path d="M382,-652 Q404,-640 418,-618" stroke="#ffffff" strokeWidth={3} opacity={0.35} fill="none" strokeLinecap="round" /><circle cx={392} cy={-644} r={3} fill={GOLD14} /></g>}
            <ellipse cx={378} cy={-628} rx={eye === "wide" ? 7 : 5.5} ry={eye === "wide" ? 7 : 6} fill={INK} />{eye === "wide" && <circle cx={378} cy={-628} r={10} fill="none" stroke="#ffffff" strokeWidth={2} />}
            <ellipse cx={466} cy={-532} rx={5} ry={3.5} fill={INK} transform="rotate(40 466 -532)" />
            <path d="M448,-512 Q460,-506 470,-510" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
            {tack && <g fill="none" stroke="#2a2018" strokeWidth={5} strokeLinecap="round"><path d="M346,-660 Q356,-600 388,-560 L448,-526" /><path d="M432,-578 L476,-556" /><path d="M340,-666 L360,-676" /><circle cx={452} cy={-524} r={6} stroke={GOLD14} strokeWidth={3} /></g>}
          </g>
          {tack && <path d="M452,-524 Q300,-470 140,-466" stroke="#2a2018" strokeWidth={4} fill="none" strokeLinecap="round" />}
        </g>
        {/* body */}
        <path d="M-272,-398 C-280,-452 -206,-460 -118,-444 C-40,-432 60,-444 150,-462 C220,-470 276,-400 272,-334 C270,-292 240,-272 196,-276 C100,-282 0,-286 -92,-286 C-180,-286 -252,-300 -272,-344 Z" fill={coat(1)} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
        <path d="M-250,-430 C-200,-446 -130,-440 -80,-434" stroke="#ffffff" strokeWidth={6} opacity={0.22} fill="none" strokeLinecap="round" />
        {scorch > 0 && <g opacity={scorch}><defs><clipPath id={`${id}sc`}><path d="M-272,-398 C-280,-452 -206,-460 -118,-444 C-40,-432 60,-444 150,-462 C220,-470 276,-400 272,-334 C270,-292 240,-272 196,-276 C100,-282 0,-286 -92,-286 C-180,-286 -252,-300 -272,-344 Z" /></clipPath>
          <radialGradient id={`${id}sg`}><stop offset="0" stopColor="#2a1d15" stopOpacity={0.55} /><stop offset="0.6" stopColor="#3a2a20" stopOpacity={0.28} /><stop offset="1" stopColor="#2a1c14" stopOpacity={0} /></radialGradient></defs>
          <g clipPath={`url(#${id}sc)`}><ellipse cx={210} cy={-360} rx={120} ry={90} fill={`url(#${id}sg)`} /><ellipse cx={60} cy={-310} rx={130} ry={60} fill={`url(#${id}sg)`} /><ellipse cx={-150} cy={-330} rx={90} ry={60} fill={`url(#${id}sg)`} opacity={0.6} />
            {[[190, -380], [236, -340], [90, -300], [140, -330]].map(([ex, ey], k) => <circle key={k} cx={ex} cy={ey} r={5} fill="#ff8a3a" opacity={0.5 + 0.5 * Math.sin(t * 9 + k * 2)} />)}</g></g>}
        <path d="M-120,-300 C-40,-296 60,-296 150,-292" stroke="#000" strokeWidth={10} opacity={0.08} fill="none" strokeLinecap="round" />
        {tack && <g>
          {/* saddle cloth (caparison) with a gold trim, the saddle, the girth and a stirrup */}
          <path d="M-96,-452 L92,-456 Q100,-380 94,-326 Q0,-314 -96,-326 Q-104,-390 -96,-452 Z" fill={cloth} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M-88,-338 Q0,-326 86,-338" stroke={GOLD14} strokeWidth={5} fill="none" />
          {scorch > 0 && <path d="M-40,-326 L-30,-350 L-14,-334 L4,-362 L20,-336 L44,-356 L60,-330 L94,-326 Q100,-380 94,-420 Q60,-400 40,-430 Q20,-398 -10,-410 Q-30,-380 -40,-326 Z" fill="#17120e" opacity={0.75 * scorch} />}
          <path d="M-64,-458 Q-60,-492 -34,-486 Q0,-470 40,-474 Q66,-494 76,-470 L70,-452 L-60,-450 Z" fill="#4a3424" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M14,-452 L14,-292" stroke="#2a2018" strokeWidth={9} />
          {!rider && <g><path d="M36,-452 L40,-276" stroke="#2a2018" strokeWidth={4} /><path d="M28,-276 L52,-276 L48,-262 L32,-262 Z" fill="#8f979f" stroke={INK} strokeWidth={2.2} /></g>}
        </g>}
        {rider && <g transform={`translate(${SEAT14[0]} ${SEAT14[1]})`}>{rider}</g>}
      </g>
      {near.map(leg)}
    </g>
  );
};

/* ---------- poses (body frame, facing right) ---------- */
export const SWORD_UP: Arm = [[58, -430], [86, -520]];                     // sword straight up to the sky
export const SWORD_POINT: Arm = [[62, -400], [124, -432]];                 // sword pointed forward: "ADVANCE!"
export const REINS_B: Arm = [[36, -300], [72, -296]];                      // the far hand on the reins
export const GUARD_F: Arm = [[44, -300], [76, -330]], SHIELD_B: Arm = [[34, -310], [40, -300]];
export const SPEAR_F: Arm = [[40, -300], [70, -316]], SPEAR_B: Arm = [[-10, -300], [10, -300]];
export { RAISE_F, KNEEL, PUSHUP_F };

/* ---------- cast sheet ---------- */
export const D14CS_W = 3600, D14CS_H = 1700;
const FIRE14 = { rim: "#ffae6a", shade: "#1d2738" };
const Head: React.FC<{ x: number; y: number; name: string; id: string; children: React.ReactNode }> = ({ x, y, name, id, children }) => (
  <g transform={`translate(${x} ${y})`}><defs><clipPath id={`hc${id}`}><rect width={280} height={330} rx={16} /></clipPath></defs><rect width={280} height={330} rx={16} fill="#2c3038" />
    <g clipPath={`url(#hc${id})`}><g transform="translate(100 1210) scale(2.3)">{children}</g></g>
    <text x={140} y={372} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={25} fill="#e3e5e8">{name}</text></g>
);
export const Day14CastSheet: React.FC = () => {
  const F = 1540, r = runCycle(0.2, 0.85);
  const L = (id: string, el: React.ReactNode) => <Lit10 id={id} dir={[1, -0.5]} {...FIRE14} u={1} rimS={0.4} shadeO={0.35} bloom={0.14}>{el}</Lit10>;
  const faces: [Face13, string, number][] = [["calm", "Speech", 0], ["shout", "ADVANCE!", 0], ["pain", "Hit", 1], ["roar", "GODDAMMIT!", 1], ["proud", "Sunrise", 0.6]];
  const sword = (a: Arm, rr: number, b = 0) => <Sword14 x={a[1][0]} y={a[1][1]} r={rr} blood={b} />;
  const label = (x: number, name: string) => <text x={x} y={1640} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={26} fill="#e3e5e8">{name}</text>;
  return (
    <AbsoluteFill style={{ background: "#1e222a" }}><svg viewBox={`0 0 ${D14CS_W} ${D14CS_H}`} width="100%" height="100%" shapeRendering="geometricPrecision">
      <defs><linearGradient id="cs14" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141820" /><stop offset="0.7" stopColor="#3a3530" /><stop offset="1" stopColor="#5a4334" /></linearGradient></defs>
      <rect width={D14CS_W} height={F} fill="url(#cs14)" /><rect y={F} width={D14CS_W} height={D14CS_H - F} fill="#2b2620" />
      <text x={40} y={58} fontFamily={BOLD} fontWeight={800} fontSize={36} fill="#f1f3f4">Day 14 · ADVANCE (sword era) · cast (top: faces, close · bottom: real size, a man ≈ 1.75 m)</text>
      {faces.map(([fc, name, b], i) => <Head key={fc} x={40 + i * 300} y={90} id={`h${i}`} name={name}>{L(`hf${i}`, <Commander14 x={0} y={0} face={fc} blood={b} dirt={b > 0 ? 0.8 : 0} cape={false} />)}</Head>)}
      <Head x={1560} y={90} id="hq" name="Squire">{L("hfq", <Knight14 x={0} y={0} squire face="fear" t={0.3} />)}</Head>
      <Head x={1860} y={90} id="hk" name="Knight">{L("hfk", <Knight14 x={0} y={0} v={1} face="charge" />)}</Head>
      <Head x={2160} y={90} id="hb" name="Black knight">{L("hfb", <Black14 x={0} y={0} />)}</Head>
      <Head x={2460} y={90} id="hh" name="His horse">{L("hfh", <g transform="translate(-151 -214) scale(0.4)"><Horse14 x={0} y={0} armor /></g>)}</Head>
      <g transform="translate(2800 90)"><rect width={160} height={330} rx={16} fill="#2c3038" /><g transform="translate(30 316) scale(0.48)"><Flag13 x={0} y={0} t={1.2} /></g>
        <text x={80} y={372} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={25} fill="#e3e5e8">Banner</text></g>

      {/* real size row */}
      {L("b0", <Commander14 x={150} y={F} face="stern" armF={SWORD_UP} holdF={sword(SWORD_UP, 18)} />)}{label(170, "Commander")}
      {L("b1", <Commander14 x={420} y={F} face="pain" blood={1} dirt={0.8} legsCustom={KNEEL} lean={14} armF={PUSHUP_F} />)}{label(450, "Getting up")}
      {L("b2", <Knight14 x={680} y={F} v={1} face="charge" lean={r.lean} legsCustom={r.legs} footRoll armF={GUARD_F} armB={SHIELD_B} holdM={<Shield14 x={34} y={-272} s={0.92} />} holdF={<Sword14 x={GUARD_F[1][0]} y={GUARD_F[1][1]} r={40} />} />)}{label(700, "Knight")}
      {L("b3", <Knight14 x={900} y={F} squire face="fear" t={0.3} armF={[[30, -300], [56, -280]]} />)}{label(920, "Squire")}
      {L("b4", <Black14 x={1140} y={F} flip armF={SPEAR_F} armB={SPEAR_B} holdF={<Spear14 x={70} y={-316} r={6} />} />)}{label(1120, "Black knight")}
      {L("b5", <Horse14 x={1620} y={F} armor t={0.4} rider={<Commander14 x={0} y={0} face="calm" legsCustom={RIDE14} armB={REINS_B} wind={0.15} />} />)}{label(1640, "Speech (standing)")}
      {L("b6", <Horse14 x={2440} y={F} armor rear={1} t={0.3} neck={6} eye="wide" rider={<Commander14 x={0} y={0} face="shout" legsCustom={RIDE14} lean={12} armF={SWORD_UP} armB={REINS_B} holdF={sword(SWORD_UP, 14)} wind={0.6} t={0.3} />} />)}{label(2400, "ADVANCE! (rears)")}
      {L("b7", <Horse14 x={3040} y={F} c={BAY14} g={1} p={0.15} t={0.5} cloth="#5b634f" rider={<Knight14 x={0} y={0} v={2} face="charge" legsCustom={RIDE14} lean={14} armF={SWORD_POINT} armB={REINS_B} holdF={<Sword14 x={SWORD_POINT[1][0]} y={SWORD_POINT[1][1]} r={64} />} />} />)}{label(3060, "Knight at the gallop")}
    </svg></AbsoluteFill>
  );
};
